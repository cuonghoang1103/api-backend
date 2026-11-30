/**
 * MAS291 — chương 4 (bài MỚI đi sâu). SINH bởi ghep.mjs (scratchpad agy-a-MAS291) 2026-11-30T09:07.
 * Soạn: Gemini (Antigravity) theo BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200) · soát kiến thức Claude Sonnet 5.5 (agy).
 * Sửa ở out/ của làn rồi ghép lại — đừng sửa tay. GIỮ slug (seed neo bằng slug).
 */
export default {
  vao: 4,
  lessons: [
    {
      title: "4.4 — Continuous random variables: density, area and the CDF|||4.4 — Biến ngẫu nhiên liên tục: mật độ, diện tích và CDF",
      slug: "mas291-d4-4-pdf-cdf-lien-tuc",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Vì sao P(X = a) = 0, xác suất là diện tích dưới hàm mật độ, tìm hằng số c, dựng CDF, trung vị và phân vị, kiểm bằng tích phân Simpson tự viết trong Python.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 4 · Lesson 4.4 · Montgomery sections 4.1–4.3 (continuous variables, density, CDF) — FLM Chapter 4 (sessions 19–26)</span>
<h2>For a continuous variable, probability is the area under the density curve, and the CDF is the area accumulated from the left</h2>
<p class="lead">Chapter 3 counted individual values: 0, 1, 2, … But waiting time, length and temperature cannot be counted: between 2.3 seconds and 2.4 seconds there are infinitely many other values. This lesson answers: what is probability for such a variable, why P(X = a) = 0, how to check that a function is a <em>density</em> and find the constant c, how to build the CDF F(x) and compute P(a &lt; X &lt; b) = F(b) − F(a), and how to find the <em>median</em> and <em>percentiles</em> from F. By the end you can do both polynomial and exponential integrals by hand, then write your own Simpson numerical integration in Python to check every answer.</p>
<div class="callout ok"><strong>This lesson matches:</strong> Montgomery &amp; Runger sections <strong>4.1</strong> (Continuous Random Variables), <strong>4.2</strong> (Probability Distributions and Probability Density Functions) and <strong>4.3</strong> (Cumulative Distribution Functions), <strong>FLM Chapter 4 (sessions 19–26)</strong>, CLO4. Some printings number the sections one step differently, so identify them by <em>name</em>. The lesson builds on the discrete PMF/CDF of <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-3-pmf-cdf">lesson 3.3</a> and the complement rule of <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-4-quy-tac-cong-bu">lesson 2.4</a>. <strong>Not taught here:</strong> mean and variance of a continuous variable (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-5-ky-vong-lien-tuc">lesson 4.5</a>), the uniform distribution (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-6-deu-lien-tuc">lesson 4.6</a>), the normal distribution (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-7-chuan-di-sau">lesson 4.7</a>) and the exponential distribution (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-9-phan-phoi-mu">lesson 4.9</a>). Notation follows Montgomery: the density is written <strong>f(x)</strong>, the CDF <strong>F(x)</strong>, the variance V(X). The older lesson 4.2 of this course is a quick summary; this one goes deeper step by step.</div>

<h3>0. Read the notation first</h3>
<div class="kv-grid">
<div class="kv"><span class="k">f(x)</span><span class="v">probability density function (PDF). Read "f of x". For a continuous variable f(x) is <em>not</em> P(X = x); it is the "thickness" of probability around the point x.</span></div>
<div class="kv"><span class="k">F(x)</span><span class="v">the CDF, read "capital F of x": F(x) = P(X ≤ x). The CAPITAL letter is the CDF, the lowercase letter is the density; do not mix them up.</span></div>
<div class="kv"><span class="k">∫ (integral)</span><span class="v">a stretched S, short for "Sum". Read "integral". It <strong>adds up infinitely many thin strips of area</strong>, like Σ but for a continuous quantity.</span></div>
<div class="kv"><span class="k">∫<sub>a</sub><sup>b</sup> f(x) dx</span><span class="v">read "integral of f of x with respect to x, from a to b": the area under the curve y = f(x) between x = a and x = b. The "dx" reminds you that we add along x (the width of a thin strip).</span></div>
<div class="kv"><span class="k">Antiderivative G(x)</span><span class="v">a function G whose derivative is f. Then ∫<sub>a</sub><sup>b</sup> f(x) dx = G(b) − G(a): "value at the upper limit minus value at the lower limit".</span></div>
<div class="kv"><span class="k">F′(x)</span><span class="v">read "F prime of x": the derivative of F, the slope of the graph of F at x. For a continuous CDF, F′(x) = f(x).</span></div>
<div class="kv"><span class="k">−∞, +∞</span><span class="v">"minus infinity", "plus infinity": not numbers, but "going on forever to the left / to the right".</span></div>
<div class="kv"><span class="k">Quantile (percentile) x<sub>p</sub></span><span class="v">the value x with F(x) = p. The median is p = 0.5; the "95th percentile" (p95) is p = 0.95.</span></div>
</div>

<h3>1. Why P(X = a) = 0 for a continuous variable</h3>
<p><strong>Discrete or continuous?</strong> A classification rule for the exam: if you <em>count</em> to get the number (errors, requests, tickets) it is <em>discrete</em>; if you <em>measure</em> (time, mass, length, file size) it is <em>continuous</em>: the value can be any number in a whole interval. Real exams often ask "which of the following is NOT continuous?": the answer is a counted quantity, such as "the number of students in a class".</p>
<p><strong>Intuition: powder spread on a ruler.</strong> In Chapter 3 you had 1 kg of clay placed as a few lumps at the points 0, 1, 2, … (that was a PMF). Now switch to 1 kg of <em>fine powder</em> spread over a stretch of the ruler. Ask "how much powder lies exactly at the point 2.5?" and the answer is <strong>0 kg</strong>: a point has no width, so it cannot hold a single grain. But "how much powder lies between 2.4 and 2.6?" is a positive number of kilograms. Probability of a continuous variable works exactly this way: <strong>only intervals carry probability, points do not</strong>.</p>
<p><strong>Everyday picture.</strong> Measure an API response time with an extremely precise clock: 183.4172… ms. The probability that the next measurement matches 200.0000… ms <em>to infinitely many digits</em> is 0, even though every measurement does produce some specific number. But "the response lies between 190 and 210 ms" has positive probability.</p>
<p><strong>The argument with numbers.</strong> Take a narrow interval of width 2h around a. The probability of landing in it is ≈ (thickness at a) × (width) = f(a) · 2h. As h → 0 (read "h tends to 0": shrink the interval step by step) this product → 0. Try it: draw 1 million random numbers with density f(x) = 2x on [0, 1] (the density grows toward 1) and measure the probability of landing near a = 0.8 as the window shrinks.</p>
<pre><code class="language-python">import random

random.seed(291)
N = 1000000
# X has density f(x) = 2x on [0, 1]: take the square root of a uniform random number
xs = [random.random() ** 0.5 for _ in range(N)]
a = 0.8
print("N =", N, "; f(0.8) = 2 * 0.8 =", 2 * a)
print("h | simulated P(|X - 0.8| &lt;= h) | exact F(0.8+h) - F(0.8-h) | simulated / (2h)")
for h in (0.1, 0.01, 0.001, 0.0001):
    hits = sum(1 for x in xs if abs(x - a) &lt;= h)
    exact = (a + h) ** 2 - (a - h) ** 2
    print(h, "|", round(hits / N, 6), "|", round(exact, 6), "|", round(hits / N / (2 * h), 3))
print("samples exactly equal to 0.8:", sum(1 for x in xs if x == a))</code></pre>
<div class="out">N = 1000000 ; f(0.8) = 2 * 0.8 = 1.6
h | simulated P(|X - 0.8| &lt;= h) | exact F(0.8+h) - F(0.8-h) | simulated / (2h)
0.1 | 0.320003 | 0.32 | 1.6
0.01 | 0.031981 | 0.032 | 1.599
0.001 | 0.003173 | 0.0032 | 1.587
0.0001 | 0.000348 | 0.00032 | 1.74
samples exactly equal to 0.8: 0</div>
<p>Three things to read from the output. (1) The narrower the window, the closer the probability gets to 0. (2) The last column "probability / (2h)" stays around <strong>1.6 = f(0.8)</strong>: that is exactly the meaning of <em>density</em>, probability per unit of width. (The h = 0.0001 row is off by more because the window is so narrow that only a few hundred points land in it; that is simulation noise.) (3) Out of 1 million samples <strong>none equals exactly 0.8</strong>.</p>
<div class="callout warn"><strong>P = 0 does not mean "impossible".</strong> Each time you measure, X still takes <em>one</em> specific value, and that value had probability 0. Infinitely many points of probability 0 still add up to probability 1 across an interval, because we add with an integral (area), not point by point as in Chapter 3.</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — treating f(x) as a probability.</strong> For a continuous variable f(x) is a <em>density</em>, not P(X = x). A density can be <em>greater than 1</em>: for example f(x) = 4 on [0, 0.25] is perfectly valid because the area is 4 × 0.25 = 1. Exams include the statement "f(x) = P(X = x)" for you to mark FALSE. Only <em>area</em> is probability.</p></div>
<p><strong>What if…?</strong> If you round the measurement to 1 decimal place (183.4 ms) the new variable is <em>discrete</em> (it can only be 183.3, 183.4, …) and each value gets positive probability again. "Continuous" is the idealised model for very precise measurement; in practice we still use it for time, mass and so on because the calculations are far easier.</p>

<h3>2. The probability density function (PDF): probability = area</h3>
<div class="formula"><span class="lbl">Probability density function — PDF (Montgomery 4.2)</span>(1) f(x) ≥ 0 for all x<br>(2) ∫<sub>−∞</sub><sup>+∞</sup> f(x) dx = 1 (the total area under the curve is 1)<br>(3) P(a ≤ X ≤ b) = ∫<sub>a</sub><sup>b</sup> f(x) dx (the area between a and b)<br>Consequence: P(X = x) = 0, so P(a &lt; X &lt; b) = P(a ≤ X &lt; b) = P(a &lt; X ≤ b) = P(a ≤ X ≤ b)</div>
<ul>
<li><strong>f(x) ≥ 0</strong>: the curve never dips below the horizontal axis, since negative area would give negative probability.</li>
<li><strong>Total area = 1</strong>: the same as "total mass of powder = 1 kg". This is the tool for finding the constant c.</li>
<li><strong>P(a ≤ X ≤ b)</strong>: to find the probability that X falls in [a, b], shade the area under the curve between a and b.</li>
<li><strong>Outside the possible values</strong> we set f(x) = 0 by convention (for example f(x) = 0 when x &lt; 0 or x &gt; 3).</li>
<li><strong>Conditions of use:</strong> only for continuous variables. For a discrete variable P(X = x) &gt; 0 and &lt; differs from ≤ (see <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-3-pmf-cdf">lesson 3.3</a>).</li>
</ul>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Discrete (Chapter 3)</span><span class="lz-v">PMF f(x) = P(X = x) · probability of an interval = ADD the f(x) · F(x) is a step function · &lt; differs from ≤</span></div>
<div class="lz-layer"><span class="lz-k">Continuous (Chapter 4)</span><span class="lz-v">PDF f(x) = density, P(X = x) = 0 · probability of an interval = AREA (integral) · F(x) is a smooth curve · &lt; and ≤ are the same</span></div>
<div class="lz-layer"><span class="lz-k">The bridge</span><span class="lz-v">Σ (add value by value) ⟷ ∫ (add infinitely many thin strips): the same idea of "add it all up"</span></div>
</div>

<h3>2b. Just enough integration for this course (quick review)</h3>
<p>You do not need advanced calculus. You need three antiderivative rules and one way to "plug in the limits". <strong>An integral is an area</strong>: cut the region under the curve into infinitely many thin strips of width dx and height f(x), then add the areas; antiderivatives are the machinery that does the adding. (For a longer review the Math for ML course has <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-5-5-tich-phan">lesson 5.5 — Integrals as area and expectation</a> and <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-5-2-dao-ham">lesson 5.2 — Derivatives</a>.)</p>
<table>
<thead><tr><th>Function to integrate</th><th>Antiderivative G(x)</th><th>Check by differentiating</th></tr></thead>
<tbody>
<tr><td>constant k</td><td>k·x</td><td>(k·x)′ = k</td></tr>
<tr><td>x<sup>n</sup> (n ≠ −1)</td><td>x<sup>n+1</sup> / (n + 1)</td><td>x²: G = x³/3, G′ = x²</td></tr>
<tr><td>e<sup>−kx</sup> (k &gt; 0)</td><td>−e<sup>−kx</sup> / k</td><td>G′ = e<sup>−kx</sup></td></tr>
</tbody>
</table>
<div class="formula"><span class="lbl">Plugging in the limits (fundamental theorem of calculus)</span>∫<sub>a</sub><sup>b</sup> f(x) dx = G(b) − G(a), where G′(x) = f(x)</div>
<p><strong>Example.</strong> ∫<sub>0</sub><sup>3</sup> x² dx = G(3) − G(0) = 3³/3 − 0³/3 = 9 − 0 = <strong>9</strong>. An integral out to infinity: ∫<sub>0</sub><sup>∞</sup> e<sup>−x/5</sup> dx = G(∞) − G(0) with G(x) = −5e<sup>−x/5</sup>; when x is very large, e<sup>−x/5</sup> tends to 0, so G(∞) = 0, and G(0) = −5. The result is 0 − (−5) = <strong>5</strong>. A constant factor can be pulled out: ∫ c·g(x) dx = c · ∫ g(x) dx.</p>

<h3>3. Checking a density and finding the constant c</h3>
<p>The exam gives a formula f(x) with an unknown constant c, asks "determine the value of c", then asks for a probability. You only need condition (2), "total area = 1":</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Read the range of values</span><span class="lz-d">For example "0 ≤ x ≤ 3". Outside it f = 0, so integrate only over that range.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Integrate the part without c</span><span class="lz-d">Compute ∫ g(x) dx over the range. The constant c stays outside.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Solve c · (integral) = 1</span><span class="lz-d">This gives c. Check c &gt; 0 so that f ≥ 0 on the whole range.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Integrate again for probabilities</span><span class="lz-d">P(a &lt; X &lt; b) = ∫<sub>a</sub><sup>b</sup> f. Or build F and take F(b) − F(a).</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — integrating over the wrong range.</strong> f(x) = c·x² is nonzero only on [0, 3]. If you integrate from 0 to 1, or from −∞ to +∞ forgetting that f = 0 outside the range, c comes out wrong and every later probability is wrong too. Also do not find c by setting f(3) = 1 or f(x) = 1: the condition is always that the <em>area</em> equals 1.</p></div>
<p><strong>What if…?</strong> If c comes out negative, then f(x) &lt; 0 somewhere and the function cannot be a density, even if you solved the equation correctly. If the integral is 0 or infinite, no c can make the function valid.</p>

<h3>4. The CDF of a continuous variable: F(x) = area from −∞ to x</h3>
<div class="formula"><span class="lbl">CDF and its relation to the PDF (Montgomery 4.3)</span>F(x) = P(X ≤ x) = ∫<sub>−∞</sub><sup>x</sup> f(u) du, for every real x<br>f(x) = F′(x) wherever the derivative exists<br>P(a &lt; X &lt; b) = F(b) − F(a)<br>Complement: P(X &gt; a) = 1 − F(a)</div>
<ul>
<li><strong>F(x)</strong>: the probability that X does not exceed x = the area under f from the far left up to x. It accepts <em>every</em> real x, even x outside the range of values.</li>
<li><strong>u</strong>: the "running" variable inside the integral (we do not reuse the letter x because x is already the upper limit). The name u or t does not matter.</li>
<li><strong>f(x) = F′(x)</strong>: f is the slope of F. Think "distance and speed": F is the distance travelled (accumulated probability), f is the speed (how fast probability is building up). Where f is large, F is steep.</li>
<li><strong>Properties:</strong> F never decreases, F(−∞) = 0, F(+∞) = 1, and F is a continuous curve (no jumps like a discrete CDF).</li>
<li><strong>P(a &lt; X &lt; b) = F(b) − F(a)</strong>: the area up to b minus the area up to a leaves the area between a and b.</li>
</ul>
<p><strong>Building F from f (the exam says "determine the cumulative distribution function").</strong> F has three pieces. For a range of values [L, U]: <strong>F(x) = 0</strong> when x &lt; L; <strong>F(x) = ∫<sub>L</sub><sup>x</sup> f(u) du</strong> when L ≤ x ≤ U (integrate from the start of the range, not from 0 if L is not 0); <strong>F(x) = 1</strong> when x &gt; U. If f has several pieces (as in example 4 below), the second piece of F is "F at the end of the previous piece + the area of the next piece".</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">x &lt; L</span><span class="lz-t">F(x) = 0</span><span class="lz-d">Not yet inside the region carrying probability: accumulated area is 0.</span></div>
<div class="lz-step"><span class="lz-k">L ≤ x ≤ U</span><span class="lz-t">F(x) = ∫<sub>L</sub><sup>x</sup> f(u) du</span><span class="lz-d">Area grows from 0 up to 1. Check: F(L) = 0 and F(U) = 1.</span></div>
<div class="lz-step"><span class="lz-k">x &gt; U</span><span class="lz-t">F(x) = 1</span><span class="lz-d">Already past the whole region carrying probability; F stays at 1.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting the "= 1" and "= 0" pieces, or confusing F with f.</strong> The exam gives F(x) = (x² + 2x)/35 on [0, 5] and asks P(X &gt; 7). The correct answer is 0 (because F(7) = 1), not 1 − (49 + 14)/35 = −0.8. Conversely, if it asks "find f(2)" and you give F(2), you used the wrong function: f = F′, so you must <em>differentiate</em> first and only then put x = 2.</p></div>
<p><strong>What if…?</strong> If the graph of F has a single "corner" at one point (like example 4 at x = 2), the derivative does not exist exactly there, but this does not affect any probability: a single point has area 0, so you may assign f(2) any value you like.</p>

<h3>5. &lt; or ≤: no longer matters (and why exams still set traps)</h3>
<table>
<thead><tr><th>Expression</th><th>Discrete variable (Chapter 3)</th><th>Continuous variable (Chapter 4)</th></tr></thead>
<tbody>
<tr><td>P(X ≤ a) and P(X &lt; a)</td><td>different: the gap is P(X = a)</td><td>equal, both F(a)</td></tr>
<tr><td>P(X ≥ a)</td><td>1 − F(value just below a)</td><td>1 − F(a)</td></tr>
<tr><td>P(a ≤ X ≤ b)</td><td>F(b) − F(value just below a)</td><td>F(b) − F(a)</td></tr>
<tr><td>P(X = a)</td><td>f(a) &gt; 0 (possibly)</td><td>0</td></tr>
</tbody>
</table>
<p>Reason: P(X = a) = 0, so adding or removing one endpoint does not change the area. Exams still mix "at least" (≥), "more than" (&gt;) and "between … and …" (interval) because the same wording is used for discrete problems too. For a continuous variable you no longer worry about endpoints; just recognise which side's area the question wants.</p>
<p><strong>English keywords:</strong> "at least a" / "greater than a" / "exceeds a" / "more than a" → 1 − F(a). "at most a" / "less than a" / "no more than a" → F(a). "between a and b" / "from a to b" → F(b) − F(a). "exactly a" → 0 (for a continuous variable).</p>

<h3>6. Median and percentiles: solve F(x) = p</h3>
<p>Above we gave x and found a probability. Exams also go <em>backwards</em>: given a probability, find x. "Find the waiting time at which only 10% of the customers will continue to hold" means find the time so that the area to the right is only 10%, that is, the area to the left is 0.90.</p>
<div class="formula"><span class="lbl">Quantile and median from the CDF</span>x<sub>p</sub> is the solution of F(x<sub>p</sub>) = p, with 0 &lt; p &lt; 1<br>Median m: F(m) = 0.5 · lower quartile Q<sub>1</sub>: F = 0.25 · upper quartile Q<sub>3</sub>: F = 0.75<br>"95th percentile": F(x) = 0.95 (95% chance that X ≤ x, 5% chance that X &gt; x)</div>
<ul>
<li><strong>The median</strong> splits the area into two 50/50 halves: the left half equals the right half.</li>
<li><strong>p</strong> is always the area on the <em>left</em> (accumulated from −∞). "Only 10% will continue" means 10% on the right, so p = 1 − 0.10 = 0.90. This is the most common slip.</li>
<li><strong>Method:</strong> write F(x) → set F(x) = p → solve for x. For polynomials solve the equation; for exponentials take ln of both sides.</li>
<li><strong>Condition:</strong> F is increasing, so the solution is unique; if F has several pieces, pick the piece whose range of F contains p (example 4).</li>
</ul>
<p>When the hand solution is too hard (a cubic equation or worse), a machine can solve it by <strong>bisection</strong>: try the midpoint; if F(mid) &lt; p the solution is on the right, keep the right half; otherwise keep the left half; repeat 100 times. This uses exactly the fact that "F is increasing".</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Choose an interval [lo, hi]</span><span class="lz-d">One that surely contains the solution, e.g. the start and end of the range of values.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Try the midpoint</span><span class="lz-d">mid = (lo + hi)/2, compute F(mid).</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Keep the half with the solution</span><span class="lz-d">If F(mid) &lt; p then lo = mid, otherwise hi = mid.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Repeat</span><span class="lz-d">Each round halves the interval; after a few dozen rounds the answer is accurate to many digits.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — setting f(x) = p instead of F(x) = p.</strong> For F(x) = x³/27 on [0, 3], the median solves x³/27 = 0.5 (m ≈ 2.3811), not the density equation x²/9 = 0.5 (m ≈ 2.1213). Do not guess that the median is the midpoint of the range (1.5) either: that is right only when the density is symmetric.</p></div>

<h3>7. Simpson's rule: a machine check for hand integrals</h3>
<p>In each example below you integrate by hand first, then let the machine check. The machine does not find antiderivatives; it <strong>adds up thin strips of area</strong>. A better scheme than rectangular strips is Simpson's rule: for every 3 consecutive points, approximate the curve by a <em>parabola</em> through all three and compute the exact area under that parabola.</p>
<div class="formula"><span class="lbl">Simpson's rule (numerical integration)</span>∫<sub>a</sub><sup>b</sup> f(x) dx ≈ (h/3) · [ f(x<sub>0</sub>) + 4f(x<sub>1</sub>) + 2f(x<sub>2</sub>) + 4f(x<sub>3</sub>) + … + 2f(x<sub>n−2</sub>) + 4f(x<sub>n−1</sub>) + f(x<sub>n</sub>) ]<br>h = (b − a)/n, x<sub>i</sub> = a + i·h, n is an EVEN number</div>
<ul>
<li><strong>n</strong>: the number of pieces; the larger, the more accurate. It must be even because the pieces are grouped in pairs.</li>
<li><strong>Weights 1, 4, 2, 4, …, 4, 1</strong>: the two end points get 1; odd-numbered points get 4; even-numbered inner points get 2.</li>
<li><strong>Exact</strong> for polynomials of degree ≤ 3, and for smooth functions the error shrinks about 16-fold each time n is doubled (see the output below).</li>
<li><strong>Conditions and limits:</strong> the function should be continuous on the interval. If f has a "corner" in the middle (as in example 4), choose n so that the corner coincides with a grid node. For integrals out to ∞, cut off at a large upper limit.</li>
</ul>
<p>Save the two functions below in a file named <code>ptich.py</code> (exactly this file name), in the same folder as the programs that follow; every program starts with <code>from ptich import …</code>.</p>
<pre><code class="language-python">def simpson(f, a, b, n=1000):
    # Simpson: split [a, b] into n pieces (n must be even); each pair of pieces is fitted by one parabola
    if n % 2 == 1:
        n += 1
    h = (b - a) / n
    total = f(a) + f(b)
    for i in range(1, n):
        total += (4 if i % 2 == 1 else 2) * f(a + i * h)
    return total * h / 3


def solve_quantile(F, p, lo, hi):
    # find x with F(x) = p by halving [lo, hi] (F must be increasing)
    for _ in range(100):
        mid = (lo + hi) / 2
        if F(mid) &lt; p:
            lo = mid
        else:
            hi = mid
    return (lo + hi) / 2</code></pre>
<p>Test Simpson before trusting it: use integrals whose answers you know.</p>
<pre><code class="language-python">from math import exp
from ptich import simpson

# 1) Polynomial of degree ≤ 3: Simpson is exact even with only 2 pieces
print("integral x**2 on [0, 3], n = 2:", simpson(lambda x: x ** 2, 0, 3, 2), "(exact 9)")
print("integral x**3 on [0, 2], n = 2:", simpson(lambda x: x ** 3, 0, 2, 2), "(exact 4)")
# 2) Exponential: the error shrinks very fast as n grows
exact = 1 - exp(-2)
print("exact integral of e**(-x) on [0, 2] =", round(exact, 10))
for n in (2, 4, 8, 16):
    approx = simpson(lambda x: exp(-x), 0, 2, n)
    print("n =", n, "; Simpson =", round(approx, 8), "; error =", f"{abs(approx - exact):.2e}")
# 3) Density check: does f(x) = x**2 / 9 on [0, 3] have area 1?
print("area of x**2 / 9 on [0, 3] =", round(simpson(lambda x: x ** 2 / 9, 0, 3), 6))
# 4) A zero-width interval has area 0
print("area on [2, 2] =", simpson(lambda x: x ** 2 / 9, 2, 2))</code></pre>
<div class="out">integral x**2 on [0, 3], n = 2: 9.0 (exact 9)
integral x**3 on [0, 2], n = 2: 4.0 (exact 4)
exact integral of e**(-x) on [0, 2] = 0.8646647168
n = 2 ; Simpson = 0.86895102 ; error = 4.29e-03
n = 4 ; Simpson = 0.86495624 ; error = 2.92e-04
n = 8 ; Simpson = 0.86468334 ; error = 1.86e-05
n = 16 ; Simpson = 0.86466589 ; error = 1.17e-06
area of x**2 / 9 on [0, 3] = 1.0
area on [2, 2] = 0.0</div>
<p>Simpson gives exactly 9.0 and 4.0 for the polynomials (with just 2 pieces!), the error for e<sup>−x</sup> shrinks ≈ 16-fold each time n doubles, as the theory says, and a zero-width interval gives area 0 (a reminder that P(X = a) = 0).</p>

<h3>✍ Worked examples by hand</h3>
<h4>Example 1 — Polynomial: find c, compute probabilities</h4>
<p><strong>Problem (made-up numbers):</strong> The time X (in hours) until a pull request is reviewed has probability density function f(x) = c·x² for 0 ≤ x ≤ 3 and f(x) = 0 otherwise. (a) Determine c. (b) Find P(1 &lt; X &lt; 2). (c) Find P(X &gt; 2). (d) Find P(X = 2).</p>
<p><strong>Recognise the type:</strong> "probability density function" + "determine c" → use total area = 1. "P(1 &lt; X &lt; 2)" → area between two limits. "greater than" → complement, or integrate from 2 to 3.</p>
<p><strong>Formula:</strong> ∫ f = 1; P(a &lt; X &lt; b) = ∫<sub>a</sub><sup>b</sup> f(x) dx = F(b) − F(a).</p>
<ol>
<li>Integrate the part without c: ∫<sub>0</sub><sup>3</sup> x² dx = 3³/3 − 0³/3 = 9.</li>
<li>Set c · 9 = 1, so <strong>c = 1/9 ≈ 0.1111</strong> (positive, so f ≥ 0).</li>
<li>Build the CDF on [0, 3]: F(x) = ∫<sub>0</sub><sup>x</sup> (1/9)u² du = x³/27. Check: F(0) = 0, F(3) = 27/27 = 1.</li>
<li>(b) P(1 &lt; X &lt; 2) = F(2) − F(1) = 8/27 − 1/27 = 7/27 ≈ <strong>0.2593</strong>.</li>
<li>(c) P(X &gt; 2) = 1 − F(2) = 1 − 8/27 = 19/27 ≈ <strong>0.7037</strong>.</li>
<li>(d) P(X = 2) = <strong>0</strong> (a single point has no area).</li>
</ol>
<p><strong>Conclusion:</strong> about 70% of pull requests wait longer than 2 hours, and because the density grows with x most of the probability piles up toward 3 hours. The value 0.7037 is plausible: the curve rises toward 3, so the area to the right of 2 (one third of the range from the end) is larger than 1/3.</p>
<pre><code class="language-python">from ptich import simpson

area = simpson(lambda x: x ** 2, 0, 3)   # area under x**2 (c not applied yet)
c = 1 / area
f = lambda x: c * x ** 2
print("integral of x**2 on [0, 3] =", round(area, 4), "; c =", round(c, 4), "; 1/9 =", round(1 / 9, 4))
print("total area with c =", round(simpson(f, 0, 3), 4))
print("P(1 &lt; X &lt; 2) =", round(simpson(f, 1, 2), 4), "; exact 7/27 =", round(7 / 27, 4))
print("P(X &gt; 2) =", round(simpson(f, 2, 3), 4), "; exact 19/27 =", round(19 / 27, 4))
print("P(X = 2) =", simpson(f, 2, 2))</code></pre>
<div class="out">integral of x**2 on [0, 3] = 9.0 ; c = 0.1111 ; 1/9 = 0.1111
total area with c = 1.0
P(1 &lt; X &lt; 2) = 0.2593 ; exact 7/27 = 0.2593
P(X &gt; 2) = 0.7037 ; exact 19/27 = 0.7037
P(X = 2) = 0.0</div>

<h4>Example 2 — Given the CDF, find f and probabilities</h4>
<p><strong>Problem (made-up numbers):</strong> The cumulative distribution function of the size X (in MB) of an uploaded file is F(x) = 0 for x &lt; 0; F(x) = (x² + 2x)/35 for 0 ≤ x &lt; 5; F(x) = 1 for x ≥ 5. (a) Find the probability density function f(x). (b) Find P(1 &lt; X &lt; 3). (c) Find P(X &gt; 4). (d) What is f(2), and is it P(X = 2)?</p>
<p><strong>Recognise the type:</strong> the problem gives F and asks for f → <em>differentiate</em>. Probability of an interval → F(b) − F(a) (no integral needed). "greater than 4" → 1 − F(4).</p>
<ol>
<li>Check that F is valid: F(0) = 0, F(5) = (25 + 10)/35 = 1, F is increasing.</li>
<li>(a) f(x) = F′(x) = (2x + 2)/35 for 0 &lt; x &lt; 5, and f = 0 outside. (The derivative of x² is 2x, of 2x is 2.) Check f ≥ 0 ✓.</li>
<li>(b) F(3) = (9 + 6)/35 = 15/35; F(1) = (1 + 2)/35 = 3/35. P(1 &lt; X &lt; 3) = 15/35 − 3/35 = 12/35 ≈ <strong>0.3429</strong>.</li>
<li>(c) F(4) = (16 + 8)/35 = 24/35. P(X &gt; 4) = 1 − 24/35 = 11/35 ≈ <strong>0.3143</strong>.</li>
<li>(d) f(2) = (4 + 2)/35 = 6/35 ≈ <strong>0.1714</strong>. That is the <em>density</em> at 2; P(X = 2) = <strong>0</strong>.</li>
</ol>
<p><strong>Conclusion:</strong> about 34% of files weigh 1–3 MB and about 31% weigh more than 4 MB. The number 0.1714 only says "around 2 MB, each MB of width carries about 0.17 probability", not the chance that a file weighs exactly 2 MB.</p>
<pre><code class="language-python">from ptich import simpson

F = lambda x: 0 if x &lt; 0 else (1 if x &gt; 5 else (x ** 2 + 2 * x) / 35)
f = lambda x: (2 * x + 2) / 35            # f = F' on [0, 5]
print("F(0) =", F(0), "; F(5) =", F(5))
print("f(2) = F'(2) = 6/35 =", round(f(2), 4))
h = 0.0001
print("numeric slope of F at 2 =", round((F(2 + h) - F(2 - h)) / (2 * h), 4))
print("P(1 &lt; X &lt; 3) = F(3) - F(1) =", round(F(3) - F(1), 4), "; 12/35 =", round(12 / 35, 4))
print("P(X &gt; 4) = 1 - F(4) =", round(1 - F(4), 4), "; 11/35 =", round(11 / 35, 4))
print("Simpson check of f on [1, 3] =", round(simpson(f, 1, 3), 4), "; on [0, 5] =", round(simpson(f, 0, 5), 4))
print("P(1 &lt;= X &lt;= 3) = P(1 &lt; X &lt; 3):", round(F(3) - F(1), 4))</code></pre>
<div class="out">F(0) = 0.0 ; F(5) = 1.0
f(2) = F'(2) = 6/35 = 0.1714
numeric slope of F at 2 = 0.1714
P(1 &lt; X &lt; 3) = F(3) - F(1) = 0.3429 ; 12/35 = 0.3429
P(X &gt; 4) = 1 - F(4) = 0.3143 ; 11/35 = 0.3143
Simpson check of f on [1, 3] = 0.3429 ; on [0, 5] = 1.0
P(1 &lt;= X &lt;= 3) = P(1 &lt; X &lt; 3): 0.3429</div>

<h4>Example 3 — Exponential: find c, a probability, the median, a percentile</h4>
<p><strong>Problem (made-up numbers):</strong> The time X (in seconds) between two consecutive requests to a server has density f(x) = c·e<sup>−x/5</sup> for x &gt; 0 and f(x) = 0 otherwise. (a) Determine c. (b) Find P(3 &lt; X &lt; 10). (c) Find the median. (d) Find the time that is exceeded by only 10% of the gaps.</p>
<p><strong>Recognise the type:</strong> infinite range (x &gt; 0) → integrate out to ∞. "median" → F(m) = 0.5. "exceeded by only 10%" → 10% on the right, so F(x) = 0.90.</p>
<ol>
<li>∫<sub>0</sub><sup>∞</sup> e<sup>−x/5</sup> dx = 5 (computed in section 2b). Set c · 5 = 1, so <strong>c = 1/5 = 0.2</strong>.</li>
<li>CDF: F(x) = ∫<sub>0</sub><sup>x</sup> 0.2·e<sup>−u/5</sup> du = [−e<sup>−u/5</sup>] from 0 to x = −e<sup>−x/5</sup> − (−1) = 1 − e<sup>−x/5</sup>, for x ≥ 0.</li>
<li>(b) P(3 &lt; X &lt; 10) = F(10) − F(3) = (1 − e<sup>−2</sup>) − (1 − e<sup>−0.6</sup>) = e<sup>−0.6</sup> − e<sup>−2</sup> = 0.548812 − 0.135335 ≈ <strong>0.4135</strong>.</li>
<li>(c) Median: 1 − e<sup>−m/5</sup> = 0.5 ⇒ e<sup>−m/5</sup> = 0.5 ⇒ −m/5 = ln 0.5 = −0.693147 ⇒ m = 5 · 0.693147 ≈ <strong>3.4657</strong> seconds.</li>
<li>(d) 1 − e<sup>−x/5</sup> = 0.90 ⇒ e<sup>−x/5</sup> = 0.10 ⇒ −x/5 = ln 0.10 = −2.302585 ⇒ x = 5 · 2.302585 ≈ <strong>11.5129</strong> seconds.</li>
</ol>
<p><strong>Conclusion:</strong> half of the gaps between requests are shorter than 3.47 seconds; only 10% are longer than 11.51 seconds. Notice that the median (3.47) is smaller than the number 5 in the formula: the density decreases, so the right tail is long, and half of the samples lie below 3.47 (lesson 4.9 will call 5 the mean of this exponential distribution).</p>
<pre><code class="language-python">from math import exp, log
from ptich import simpson, solve_quantile

area = simpson(lambda x: exp(-x / 5), 0, 100)   # cut the tail at 100: what is left is almost 0
c = 1 / area
f = lambda x: c * exp(-x / 5)
print("integral of e**(-x/5) on [0, 100] =", round(area, 4), "; c =", round(c, 4))
print("P(3 &lt; X &lt; 10) = e**(-0.6) - e**(-2) =", round(exp(-0.6) - exp(-2), 4), "; Simpson =", round(simpson(f, 3, 10), 4))
F = lambda x: 1 - exp(-x / 5)
print("P(X &gt; 10) = 1 - F(10) = e**(-2) =", round(1 - F(10), 4))
print("median: 5 * ln 2 =", round(5 * log(2), 4), "; bisection =", round(solve_quantile(F, 0.5, 0, 100), 4))
print("90th percentile: -5 * ln 0.1 =", round(-5 * log(0.1), 4), "; bisection =", round(solve_quantile(F, 0.9, 0, 100), 4))</code></pre>
<div class="out">integral of e**(-x/5) on [0, 100] = 5.0 ; c = 0.2
P(3 &lt; X &lt; 10) = e**(-0.6) - e**(-2) = 0.4135 ; Simpson = 0.4135
P(X &gt; 10) = 1 - F(10) = e**(-2) = 0.1353
median: 5 * ln 2 = 3.4657 ; bisection = 3.4657
90th percentile: -5 * ln 0.1 = 11.5129 ; bisection = 11.5129</div>

<h4>Example 4 — Two-piece density (exam level): piecewise CDF, median, quartiles</h4>
<p><strong>Problem (made-up numbers):</strong> The time X (in hours) to fix a bug has density f(x) = c·x for 0 ≤ x ≤ 2, f(x) = c·(4 − x) for 2 &lt; x ≤ 4, and f(x) = 0 otherwise. (a) Determine c. (b) Find the CDF F(x). (c) Find P(1 &lt; X &lt; 3). (d) Find the median and the first and third quartiles.</p>
<p><strong>Recognise the type:</strong> f has two formulas, so the integral and F also have two pieces; "quartiles" = the 0.25 and 0.75 quantiles.</p>
<ol>
<li>Area of piece 1: ∫<sub>0</sub><sup>2</sup> x dx = 2²/2 = 2. Area of piece 2: ∫<sub>2</sub><sup>4</sup> (4 − x) dx = [4x − x²/2] from 2 to 4 = (16 − 8) − (8 − 2) = 8 − 6 = 2.</li>
<li>Total: c · (2 + 2) = 1 ⇒ <strong>c = 1/4 = 0.25</strong>. Geometric check: the graph is a triangle with base 4 and peak height f(2) = 0.5, area ½ · 4 · 0.5 = 1 ✓.</li>
<li>(b) Piece 0 ≤ x ≤ 2: F(x) = ∫<sub>0</sub><sup>x</sup> u/4 du = x²/8; F(2) = 4/8 = 0.5. Piece 2 &lt; x ≤ 4: F(x) = 0.5 + ∫<sub>2</sub><sup>x</sup> (4 − u)/4 du = 1 − (4 − x)²/8 (check F(4) = 1 − 0 = 1 ✓). F(x) = 0 for x &lt; 0 and F(x) = 1 for x &gt; 4.</li>
<li>(c) P(1 &lt; X &lt; 3) = F(3) − F(1) = (1 − 1/8) − 1/8 = 0.875 − 0.125 = <strong>0.75</strong>.</li>
<li>(d) Median: F(2) = 0.5, so <strong>m = 2</strong> (the graph is symmetric about 2). Q<sub>1</sub>: F = 0.25 lies in piece 1 (because F(2) = 0.5 &gt; 0.25): x²/8 = 0.25 ⇒ x² = 2 ⇒ <strong>Q<sub>1</sub> = √2 ≈ 1.4142</strong>. Q<sub>3</sub>: F = 0.75 lies in piece 2: 1 − (4 − x)²/8 = 0.75 ⇒ (4 − x)² = 2 ⇒ 4 − x = √2 (take the positive root because x ≤ 4) ⇒ <strong>Q<sub>3</sub> = 4 − √2 ≈ 2.5858</strong>.</li>
</ol>
<p><strong>Conclusion:</strong> 75% of the bugs are fixed within 1–3 hours; half within 2 hours; the gaps Q<sub>3</sub> − 2 = 2 − Q<sub>1</sub> = 0.5858 show the symmetry. When you are unsure which piece to use for F = p, compare p with F at the joining point (here F(2) = 0.5).</p>
<pre><code class="language-python">from math import sqrt
from ptich import simpson, solve_quantile

def f(x):
    if 0 &lt;= x &lt;= 2:
        return x / 4
    if 2 &lt; x &lt;= 4:
        return (4 - x) / 4
    return 0

def F(x):
    if x &lt; 0:
        return 0
    if x &lt;= 2:
        return x ** 2 / 8
    if x &lt;= 4:
        return 1 - (4 - x) ** 2 / 8
    return 1

print("total area =", round(simpson(f, 0, 4), 4))
print("F(2) =", F(2), "; F(4) =", F(4))
print("P(1 &lt; X &lt; 3) = F(3) - F(1) =", round(F(3) - F(1), 4), "; Simpson =", round(simpson(f, 1, 3), 4))
print("median =", round(solve_quantile(F, 0.5, 0, 4), 4))
print("Q1 (25th) =", round(solve_quantile(F, 0.25, 0, 4), 4), "; sqrt(2) =", round(sqrt(2), 4))
print("Q3 (75th) =", round(solve_quantile(F, 0.75, 0, 4), 4), "; 4 - sqrt(2) =", round(4 - sqrt(2), 4))
print("check F(Q1), F(Q3) =", round(F(sqrt(2)), 4), round(F(4 - sqrt(2)), 4))</code></pre>
<div class="out">total area = 1.0
F(2) = 0.5 ; F(4) = 1.0
P(1 &lt; X &lt; 3) = F(3) - F(1) = 0.75 ; Simpson = 0.75
median = 2.0
Q1 (25th) = 1.4142 ; sqrt(2) = 1.4142
Q3 (75th) = 2.5858 ; 4 - sqrt(2) = 2.5858
check F(Q1), F(Q3) = 0.25 0.75</div>

<h3>🐍 Check it with Python</h3>
<p>The combined program below does three things: (1) it computes F(x) by Simpson from f and compares with the formula (showing "CDF = accumulated area"); (2) it simulates the variable of example 4 to show that an interval probability ≈ F(b) − F(a) and that endpoints do not matter; (3) it draws a text bar chart so you can <em>see</em> the triangle of the density. How the simulation works: take U uniform in [0, 1) and "invert F" (find x with F(x) = U); the resulting x values have exactly the density f. Save the file as <code>07-tong-hop.py</code> next to <code>ptich.py</code> and run <code>python3 07-tong-hop.py</code> (Mac) or <code>py 07-tong-hop.py</code> (Windows).</p>
<pre><code class="language-python">import random
from math import sqrt
from statistics import median, quantiles
from ptich import simpson

def f(x):
    return x / 4 if x &lt;= 2 else (4 - x) / 4

def F(x):
    return x ** 2 / 8 if x &lt;= 2 else 1 - (4 - x) ** 2 / 8

# 1) Does F(x) computed by Simpson from f match the formula?
print("x | F by Simpson | F by formula")
for x in (0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4):
    print(x, "|", round(simpson(f, 0, x, 200), 3), "|", round(F(x), 3))

# 2) Simulation: invert F (uniform random U → X with density f)
random.seed(404)
N = 200000
xs = []
for _ in range(N):
    u = random.random()
    xs.append(sqrt(8 * u) if u &lt; 0.5 else 4 - sqrt(8 * (1 - u)))
print("N =", N)
print("simulated P(1 &lt; X &lt; 3) =", round(sum(1 for x in xs if 1 &lt; x &lt; 3) / N, 4), "; exact 0.75")
print("simulated P(1 &lt;= X &lt;= 3) =", round(sum(1 for x in xs if 1 &lt;= x &lt;= 3) / N, 4), "(same: endpoints do not matter)")
q1, q2, q3 = quantiles(xs, n=4)
print("simulated Q1, median, Q3 =", round(q1, 3), round(median(xs), 3), round(q3, 3), "; exact 1.414, 2, 2.586")

# 3) Text bar chart: simulated frequency of each bin of width 0.5
print("bin | simulated | exact | bar")
for k in range(8):
    lo, hi = k * 0.5, k * 0.5 + 0.5
    p_sim = sum(1 for x in xs if lo &lt;= x &lt; hi) / N
    print(f"[{lo:.1f}, {hi:.1f}) | {p_sim:.3f} | {F(hi) - F(lo):.3f} | " + "#" * round(p_sim * 100))</code></pre>
<div class="out">x | F by Simpson | F by formula
0.5 | 0.031 | 0.031
1 | 0.125 | 0.125
1.5 | 0.281 | 0.281
2 | 0.5 | 0.5
2.5 | 0.719 | 0.719
3 | 0.875 | 0.875
3.5 | 0.969 | 0.969
4 | 1.0 | 1.0
N = 200000
simulated P(1 &lt; X &lt; 3) = 0.7498 ; exact 0.75
simulated P(1 &lt;= X &lt;= 3) = 0.7498 (same: endpoints do not matter)
simulated Q1, median, Q3 = 1.412 1.998 2.584 ; exact 1.414, 2, 2.586
bin | simulated | exact | bar
[0.0, 0.5) | 0.031 | 0.031 | ###
[0.5, 1.0) | 0.094 | 0.094 | #########
[1.0, 1.5) | 0.157 | 0.156 | ################
[1.5, 2.0) | 0.219 | 0.219 | ######################
[2.0, 2.5) | 0.219 | 0.219 | ######################
[2.5, 3.0) | 0.155 | 0.156 | ################
[3.0, 3.5) | 0.094 | 0.094 | #########
[3.5, 4.0) | 0.031 | 0.031 | ###</div>
<p>Reading the result: the "F by Simpson" column matches "F by formula" to 3 digits, so accumulated area really is F. The simulated probability 0.7498 is close to the exact 0.75, and "1 &lt; X &lt; 3" gives the same value as "1 ≤ X ≤ 3". The "simulated" and "exact" columns agree, and the "#" bars form the triangle of the density: tallest in the middle (around 2), low at both ends.</p>

<h3>🎯 What the exam asks</h3>
<p><strong>(a) Question types in PT/FE</strong> (drawn from real papers, stated qualitatively): (1) given f(x) with a constant c (a polynomial), find c or a probability such as P(X &gt; a) after finding c; (2) given a multi-piece CDF, find a probability P(X &gt; a) or P(a &lt; X &lt; b), sometimes the value of f; (3) given an exponential F(x) = 1 − e<sup>−kx</sup>, find f (the answer is among candidates (i)–(iv)) or the reverse, given an exponential f find F; (4) true/false statements about the PDF ("f(x) ≥ 0" is true, "f(x) = P(X = x)" is the FALSE statement, "P(a &lt; X &lt; b) = P(a ≤ X ≤ b)" is true); (5) identify a variable as continuous or discrete; (6) word problems about percentiles: "the waiting time at which only 10% of the customers will continue" (needs F(x) = 0.90). The distractors are typically: f used in place of F (or the reverse), P(X &lt; a) in place of P(X &gt; a), guessing with a uniform distribution, and forgetting to turn "only 10% continue" into p = 0.90.</p>
<p><strong>(b) Exam-style multiple choice</strong> (numbers differ from real papers; answers checked in <code>08-de.py</code>):</p>
<p><strong>Question 1.</strong> The probability density function of X is f(x) = c·x² for 0 &lt; x &lt; 2 and 0 otherwise. Find P(X &gt; 1). (A) 0.1250  (B) 0.8750  (C) 0.5000  (D) 0.3750</p>
<p><em>Answer: B.</em> ∫<sub>0</sub><sup>2</sup> x² dx = 8/3, so c = 3/8 = 0.375; F(x) = x³/8; P(X &gt; 1) = 1 − F(1) = 1 − 1/8 = <strong>0.8750</strong>. <em>Distractors:</em> (A) 0.1250 = P(X &lt; 1), the wrong side; (C) 0.5000 is the guess "1 is halfway between 0 and 2" as for a uniform distribution, but the density x² piles up toward 2; (D) 0.3750 is just the value of c.</p>
<p><strong>Question 2.</strong> The CDF of X is F(x) = 0 for x &lt; 1; F(x) = (x − 1)²/4 for 1 ≤ x &lt; 3; F(x) = 1 for x ≥ 3. Find P(X &gt; 2.5). (A) 0.5625  (B) 0.4375  (C) 0.7500  (D) 0.2500</p>
<p><em>Answer: B.</em> P(X &gt; 2.5) = 1 − F(2.5) = 1 − (1.5)²/4 = 1 − 0.5625 = <strong>0.4375</strong>. <em>Distractors:</em> (A) 0.5625 = F(2.5) = P(X ≤ 2.5), forgetting the complement; (C) 0.7500 = f(2.5) = F′(2.5) = (2.5 − 1)/2, the density used as a probability; (D) 0.2500 = (3 − 2.5)/(3 − 1), a uniform-distribution guess.</p>
<p><strong>Question 3.</strong> The CDF of X is F(x) = 1 − e<sup>−0.4x</sup> for x &gt; 0 (and 0 for x ≤ 0). Find the value of the density f at x = 2. (A) 0.1797  (B) 0.4493  (C) 0.5507  (D) 0.4000</p>
<p><em>Answer: A.</em> f(x) = F′(x) = 0.4·e<sup>−0.4x</sup>; f(2) = 0.4·e<sup>−0.8</sup> = 0.4 × 0.449329 = <strong>0.1797</strong>. <em>Distractors:</em> (B) 0.4493 = e<sup>−0.8</sup> = P(X &gt; 2), forgetting to multiply by 0.4; (C) 0.5507 = F(2), reading the wrong function; (D) 0.4000 = f(0), forgetting the factor e<sup>−0.4x</sup>.</p>
<p><strong>Question 4.</strong> The CDF of X is F(x) = x³/27 for 0 ≤ x ≤ 3 (0 below 0, 1 above 3). Find the median of X. (A) 1.5000  (B) 2.1213  (C) 2.3811  (D) 0.3750</p>
<p><em>Answer: C.</em> Solve F(m) = 0.5: m³ = 13.5 ⇒ m = 13.5<sup>1/3</sup> = <strong>2.3811</strong> (also equal to 3 · 0.5<sup>1/3</sup>). <em>Distractors:</em> (A) 1.5 = midpoint of the range, right only for a symmetric density; (B) 2.1213 solves f(m) = x²/9 = 0.5, setting the density equal to 0.5; (D) 0.375 = 3 · 0.5³, the power going the wrong way (you need a cube root, not a cube).</p>
<p><strong>Question 5.</strong> X has density f(x) = 4 for 0 ≤ x ≤ 0.25 and f(x) = 0 otherwise. Which statement is TRUE? (A) f is not a valid density because f(x) &gt; 1.  (B) P(X = 0.1) = 4.  (C) P(X ≤ 0.1) = 0.4.  (D) P(0.1 &lt; X &lt; 0.2) is smaller than P(0.1 ≤ X ≤ 0.2).</p>
<p><em>Answer: C.</em> P(X ≤ 0.1) = 4 × 0.1 = <strong>0.4</strong> (area of a rectangle of height 4 and width 0.1). <em>Distractors:</em> (A) a density may exceed 1; only the total area must equal 1 (4 × 0.25 = 1 ✓); (B) P(X = x) = 0 and 4 is a density; (D) the two probabilities are equal (both 0.4) because endpoints carry no area.</p>
<p><strong>Question 6.</strong> The time T (in minutes) a caller waits on hold has density f(t) = 0.25·e<sup>−0.25t</sup> for t &gt; 0. Find the waiting time exceeded by only 5% of callers. (A) 0.2052  (B) 2.9957  (C) 11.9829  (D) 47.9317</p>
<p><em>Answer: C.</em> F(t) = 1 − e<sup>−0.25t</sup>. "Only 5% exceed" ⇒ F(t) = 0.95 ⇒ e<sup>−0.25t</sup> = 0.05 ⇒ t = −ln(0.05)/0.25 = 2.9957/0.25 = <strong>11.9829</strong>. <em>Distractors:</em> (A) 0.2052 = −ln(0.95)/0.25, putting 0.05 where the right-hand area goes, mixing up left and right; (B) 2.9957 = −ln(0.05), forgetting to divide by 0.25; (D) 47.9317 = 2.9957/0.25², dividing by the square by mistake.</p>
<pre><code class="language-python">from math import exp, log
from ptich import simpson, solve_quantile

# Q1: f(x) = c x**2 on (0, 2); find P(X &gt; 1)
c = 1 / simpson(lambda x: x ** 2, 0, 2)
f1 = lambda x: c * x ** 2
print("Q1: c =", round(c, 4), "; P(X &gt; 1) =", round(simpson(f1, 1, 2), 4), "; distractors: P(X &lt; 1) =", round(simpson(f1, 0, 1), 4), "; uniform guess =", 0.5)

# Q2: F(x) = (x - 1)**2 / 4 on [1, 3); find P(X &gt; 2.5)
F2 = lambda x: 0 if x &lt; 1 else (1 if x &gt;= 3 else (x - 1) ** 2 / 4)
f2 = lambda x: (x - 1) / 2
print("Q2: P(X &gt; 2.5) =", round(1 - F2(2.5), 4), "; distractors: F(2.5) =", round(F2(2.5), 4), "; f(2.5) =", round(f2(2.5), 4), "; uniform guess =", (3 - 2.5) / 2)

# Q3: F(x) = 1 - e**(-0.4x), x &gt; 0; find f(2)
lam = 0.4
print("Q3: f(2) =", round(lam * exp(-lam * 2), 4), "; distractors: P(X &gt; 2) =", round(exp(-lam * 2), 4), "; F(2) =", round(1 - exp(-lam * 2), 4), "; f(0) =", lam)

# Q4: F(x) = x**3 / 27 on [0, 3]; the median m
F4 = lambda x: x ** 3 / 27
print("Q4: median =", round(solve_quantile(F4, 0.5, 0, 3), 4), "; exact 3 * 0.5**(1/3) =", round(3 * 0.5 ** (1 / 3), 4), "; distractors: midpoint =", 1.5, "; solve f(m) = 0.5 -&gt; m =", round((0.5 * 9) ** 0.5, 4), "; 3 * 0.5**3 =", round(3 * 0.5 ** 3, 4))

# Q5: f(x) = 4 on [0, 0.25]
f5 = lambda x: 4
print("Q5: area =", round(simpson(f5, 0, 0.25), 4), "; P(X &lt;= 0.1) =", round(simpson(f5, 0, 0.1), 4), "; P(0.1 &lt; X &lt; 0.2) =", round(simpson(f5, 0.1, 0.2), 4), "; P(X = 0.1) =", simpson(f5, 0.1, 0.1))

# Q6: f(t) = 0.25 e**(-0.25 t), t &gt; 0; the time that only 5% of customers wait longer than
F6 = lambda t: 1 - exp(-0.25 * t)
t95 = -log(0.05) / 0.25
print("Q6: t = -ln(0.05) / 0.25 =", round(t95, 4), "; bisection =", round(solve_quantile(F6, 0.95, 0, 200), 4))
print("Q6: distractors: -ln(0.95) / 0.25 =", round(-log(0.95) / 0.25, 4), "; -ln(0.05) =", round(-log(0.05), 4), "; -ln(0.05) / 0.25**2 =", round(-log(0.05) / 0.25 ** 2, 4))</code></pre>
<div class="out">Q1: c = 0.375 ; P(X &gt; 1) = 0.875 ; distractors: P(X &lt; 1) = 0.125 ; uniform guess = 0.5
Q2: P(X &gt; 2.5) = 0.4375 ; distractors: F(2.5) = 0.5625 ; f(2.5) = 0.75 ; uniform guess = 0.25
Q3: f(2) = 0.1797 ; distractors: P(X &gt; 2) = 0.4493 ; F(2) = 0.5507 ; f(0) = 0.4
Q4: median = 2.3811 ; exact 3 * 0.5**(1/3) = 2.3811 ; distractors: midpoint = 1.5 ; solve f(m) = 0.5 -&gt; m = 2.1213 ; 3 * 0.5**3 = 0.375
Q5: area = 1.0 ; P(X &lt;= 0.1) = 0.4 ; P(0.1 &lt; X &lt; 0.2) = 0.4 ; P(X = 0.1) = 0.0
Q6: t = -ln(0.05) / 0.25 = 11.9829 ; bisection = 11.9829
Q6: distractors: -ln(0.95) / 0.25 = 0.2052 ; -ln(0.05) = 2.9957 ; -ln(0.05) / 0.25**2 = 47.9317</div>
<p><strong>(c) Quick tips and self-checks.</strong> (1) Every probability must lie in [0, 1]; F(x) rises from 0 to 1, so F(b) − F(a) is never negative when b &gt; a. (2) "Greater than / at least / exceeds" → 1 − F(a). (3) Given F and asked for f → differentiate; given f and asked for F → integrate from the start of the range. (4) Finding c: total area = 1; once you have c, integrate once more to confirm 1. (5) Estimate the size: wherever the density piles up, the probability there is larger than the proportional length (question 1). (6) Percentiles: p is the area on the LEFT; "only 10% exceed" ⇒ p = 0.90.</p>
<p><strong>(d) Common traps:</strong> treating f(x) as a probability; using F in place of f (or the reverse); forgetting the pieces F = 0 and F = 1 outside the range; integrating from 0 instead of from the start of the range; forgetting the complement for "at least / greater than"; using uniform-distribution formulas when the density is not uniform; setting f(x) = p instead of F(x) = p; flipping p to the wrong side when the problem says "only … % continue".</p>

<h3>★ Advanced / beyond the textbook (not examined)</h3>
<ul>
<li><strong>Inverting the CDF to simulate.</strong> If U is uniform on [0, 1) then X = F<sup>−1</sup>(U) has exactly the CDF F. Program 07 used this idea; it is how a computer generates random numbers from a given distribution. In program 01, the square root of U gives density 2x because F(x) = x² has the inverse √u.</li>
<li><strong>Mixed distributions.</strong> If an API has a 30-second timeout, there is a positive "lump" of probability at exactly X = 30 (all requests that time out pile up there). Then X is not purely continuous: F has a jump at 30. Most exam questions do not touch this case, but real logs do.</li>
<li><strong>Unbounded densities.</strong> f(x) can be arbitrarily large (even tend to ∞ at one point) while the total area stays 1; the only requirements are f ≥ 0 and area 1.</li>
</ul>

<h3>How it is done at a company</h3>
<p><strong>Measuring API response time (p50/p95/p99).</strong> Response time is a continuous variable, and engineers report it with <em>percentiles</em>, not just the mean: p50 is the median (F = 0.5), p95 is F = 0.95, p99 is F = 0.99. The reason: a few extremely slow requests drag the mean up, but users remember the slow ones. For the cuongthai.com backend, which uses PostgreSQL, you can compute percentiles from response-time logs (assumed numbers) with <code>percentile_cont(0.95) WITHIN GROUP (ORDER BY response_ms)</code>; in Excel use <code>PERCENTILE.INC</code>; in Python use <code>statistics.quantiles(data, n=100)</code> (it returns 99 cut points; p95 is the 95th element, index 94). That is the <em>empirical</em> version of solving F(x) = 0.95, which you just learned: from a data sample instead of from a formula.</p>
<p><strong>The slow tail decides the experience.</strong> When a page calls many services, a single service landing in the slow tail makes the whole page slow; the paper "The Tail at Scale" (Jeffrey Dean and Luiz André Barroso, Communications of the ACM, 2013) discusses exactly this. An SLO such as "95% of requests under 300 ms" (assumed numbers) is the statement P(X ≤ 300) ≥ 0.95, that is, F(300) ≥ 0.95.</p>
<p><strong>Real tools:</strong> Postgres <code>percentile_cont</code>, Excel <code>PERCENTILE.INC</code>, Python <code>statistics.quantiles</code>; dashboards (Grafana…) plot percentiles over time. To refresh derivatives and integrals, see the <a href="/courses/math-for-ml">Math for ML</a> course (chapter 5).</p>

<h3>The interviewer will ask</h3>
<ul>
<li><strong>"For a continuous variable P(X = a) = 0, yet X still takes some value. Explain."</strong> Answer: probability is the area under the density; a point has width 0, so its area is 0. Each point has probability 0 but an interval has positive probability, because we add with an integral, not point by point.</li>
<li><strong>"What is p95 latency? How does it differ from the mean?"</strong> Answer: p95 is the value x that 95% of requests are faster than or equal to, that is, F(x) = 0.95. The mean is skewed by a few extremely slow requests; p95/p99 describe the experience in the tail.</li>
<li><strong>"How do the PDF and CDF differ, and how are they related?"</strong> Answer: the PDF is the density (thickness of probability, can exceed 1), the CDF is the accumulated area P(X ≤ x) rising from 0 to 1; f = F′ and F is the integral of f. For an interval probability use F(b) − F(a).</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>The processing time X (seconds) of a job has density f(x) = c·x(2 − x) for 0 ≤ x ≤ 2 and 0 outside (assumed numbers). <strong>Work on paper first:</strong> find c; build F(x); compute P(0.5 &lt; X &lt; 1.5) and P(X &gt; 1.5); find the median (hint: the graph is symmetric about x = 1).</li>
<li>Run program 09 to check with Simpson, then look at the 90th percentile, which is hard by hand (a cubic equation) and is found by bisection.</li>
<li>Change every &lt; to ≤ in the problem and predict the new answers before re-running (prediction: no change).</li>
<li>Make up a problem from your own data (the build time of your SWP391 project — assumed numbers) and find its median.</li>
</ol>
<p><strong>Done when:</strong> program 09 prints c = 0.75, P(0.5 &lt; X &lt; 1.5) = 0.6875, P(X &gt; 1.5) = 0.15625, median = 1.0, 90th percentile = 1.6084, matching your hand work (c = 0.75; F(x) = 0.75·(x² − x³/3)).</p></div>
<pre><code class="language-python">from ptich import simpson, solve_quantile

area = simpson(lambda x: x * (2 - x), 0, 2)
c = 1 / area
f = lambda x: c * x * (2 - x)
F = lambda x: 0 if x &lt; 0 else (1 if x &gt; 2 else c * (x ** 2 - x ** 3 / 3))
print("integral of x(2 - x) on [0, 2] =", round(area, 4), "; c =", round(c, 4))
print("F(1) =", round(F(1), 4), "; F(2) =", round(F(2), 4))
print("P(0.5 &lt; X &lt; 1.5) = F(1.5) - F(0.5) =", round(F(1.5) - F(0.5), 5), "; Simpson =", round(simpson(f, 0.5, 1.5), 5))
print("P(X &gt; 1.5) =", round(1 - F(1.5), 5))
print("median =", round(solve_quantile(F, 0.5, 0, 2), 4))
print("90th percentile =", round(solve_quantile(F, 0.9, 0, 2), 4))</code></pre>
<div class="out">integral of x(2 - x) on [0, 2] = 1.3333 ; c = 0.75
F(1) = 0.5 ; F(2) = 1.0
P(0.5 &lt; X &lt; 1.5) = F(1.5) - F(0.5) = 0.6875 ; Simpson = 0.6875
P(X &gt; 1.5) = 0.15625
median = 1.0
90th percentile = 1.6084</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Continuous random variable</span><span class="v">a variable taking values in a whole interval of real numbers; usually a measured quantity.</span></div>
<div class="kv"><span class="k">Probability density function — PDF</span><span class="v">f(x) ≥ 0 with total area 1 under f; probability = area.</span></div>
<div class="kv"><span class="k">Cumulative distribution function — CDF</span><span class="v">F(x) = P(X ≤ x), the area accumulated from −∞ to x.</span></div>
<div class="kv"><span class="k">Integral / antiderivative</span><span class="v">adds infinitely many thin strips of area; computed as G(b) − G(a).</span></div>
<div class="kv"><span class="k">Median</span><span class="v">the value m with F(m) = 0.5, splitting the area into two halves.</span></div>
<div class="kv"><span class="k">Percentile / quantile</span><span class="v">x<sub>p</sub> with F(x<sub>p</sub>) = p; p95 means p = 0.95.</span></div>
<div class="kv"><span class="k">Simpson's rule</span><span class="v">numerical integration by fitting parabolas, weights 1, 4, 2, …, 4, 1.</span></div>
<div class="kv"><span class="k">Density</span><span class="v">probability per unit of width; can exceed 1, and is not a probability.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A continuous variable has P(X = a) = 0 for every a; probability exists only on intervals and equals the area under the density f(x), so &lt; versus ≤ no longer matters.</li>
<li>f is a valid density when f(x) ≥ 0 and the total area is 1; the second condition is the tool for finding the constant c.</li>
<li>The CDF F(x) = ∫ f from −∞ to x, built from the pieces "0, formula, 1"; f = F′ and P(a &lt; X &lt; b) = F(b) − F(a).</li>
<li>"At least / greater than" uses the complement 1 − F(a); the density f(x) is the slope of F, not a probability, and can exceed 1.</li>
<li>A quantile x<sub>p</sub> solves F(x) = p (p is the area on the LEFT); the median is p = 0.5, p95 is p = 0.95.</li>
<li>A hand-written Simpson routine checks hand integrals: exact for polynomials of degree ≤ 3, and the error shrinks about 16-fold each time n doubles.</li>
</ul>
<a class="link-card" href="https://en.wikipedia.org/wiki/Probability_density_function" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Wikipedia — Probability density function</span><span class="lc-sub">The definition of density, why it can exceed 1, and why P(X = a) = 0.</span></span></a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Simpson%27s_rule" target="_blank" rel="noopener"><span class="lc-ico">📐</span><span class="lc-body"><span class="lc-title">Wikipedia — Simpson's rule</span><span class="lc-sub">Simpson's rule and its error estimate, to compare with the ptich.py function of this lesson.</span></span></a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener"><span class="lc-ico">🐍</span><span class="lc-body"><span class="lc-title">Python — statistics module</span><span class="lc-sub">quantiles, median and NormalDist, used in the checking programs.</span></span></a>
<a class="link-card" href="/courses/math-for-ml/learn?lessonSlug=math-ml-5-5-tich-phan"><span class="lc-ico">∫</span><span class="lc-body"><span class="lc-title">Math for ML — Integrals as area and expectation</span><span class="lc-sub">Review integration with pictures and code if section 2b feels new.</span></span></a>
<a class="link-card" href="/exam?course=MAS291"><span class="lc-ico">📝</span><span class="lc-body"><span class="lc-title">MAS291 exam room</span><span class="lc-sub">Practise real PT/FE questions on the PDF, CDF and percentiles.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 4 · Bài 4.4 · Montgomery mục 4.1–4.3 (biến liên tục, hàm mật độ, CDF) — FLM Chương 4 (buổi 19–26)</span>
<h2>Với biến liên tục, xác suất là diện tích dưới đường mật độ, và CDF là diện tích cộng dồn từ bên trái</h2>
<p class="lead">Chương 3 đếm được từng giá trị: 0, 1, 2, … Nhưng thời gian chờ, chiều dài, nhiệt độ thì không đếm được: giữa 2.3 giây và 2.4 giây còn vô số giá trị khác. Bài này trả lời: xác suất của biến như vậy là gì, vì sao P(X = a) = 0, làm sao kiểm một hàm có phải <em>hàm mật độ</em> và tìm hằng số c, làm sao dựng CDF F(x) rồi tính P(a &lt; X &lt; b) = F(b) − F(a), và làm sao tìm <em>trung vị</em>, <em>phân vị</em> từ F. Học xong bạn tính tay được cả dạng đa thức lẫn dạng mũ, rồi tự viết tích phân số Simpson bằng Python để kiểm từng đáp số.</p>
<div class="callout ok"><strong>Phần này ứng với:</strong> Montgomery &amp; Runger mục <strong>4.1</strong> (Continuous Random Variables), <strong>4.2</strong> (Probability Distributions and Probability Density Functions) và <strong>4.3</strong> (Cumulative Distribution Functions), <strong>FLM Chương 4 (buổi 19–26)</strong>, CLO4. Một số bản in đánh số mục lệch một nấc, hãy nhận mục theo <em>tên</em>. Bài dựa trên PMF/CDF rời rạc ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-3-pmf-cdf">bài 3.3</a> và quy tắc phần bù ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-4-quy-tac-cong-bu">bài 2.4</a>. <strong>Chưa dạy ở đây:</strong> kỳ vọng và phương sai của biến liên tục (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-5-ky-vong-lien-tuc">bài 4.5</a>), phân phối đều (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-6-deu-lien-tuc">bài 4.6</a>), phân phối chuẩn (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-7-chuan-di-sau">bài 4.7</a>) và phân phối mũ (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-9-phan-phoi-mu">bài 4.9</a>). Ký hiệu đúng Montgomery: hàm mật độ viết <strong>f(x)</strong>, CDF viết <strong>F(x)</strong>, phương sai viết V(X). Bài 4.2 cũ của môn là bản tóm tắt nhanh; bài này đi sâu hơn từng bước.</div>

<h3>0. Đọc ký hiệu trước khi vào bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">f(x)</span><span class="v">hàm mật độ xác suất (PDF). Đọc "f của x". Với biến liên tục, f(x) <em>không phải</em> P(X = x); nó là "độ đậm" của xác suất quanh điểm x.</span></div>
<div class="kv"><span class="k">F(x)</span><span class="v">CDF, đọc "F hoa của x": F(x) = P(X ≤ x). Chữ HOA là CDF, chữ thường là mật độ, đừng lẫn.</span></div>
<div class="kv"><span class="k">∫ (tích phân)</span><span class="v">dấu S kéo dài, viết tắt của "Sum" (cộng). Đọc "tích phân". Nó <strong>cộng vô số dải diện tích mỏng</strong>, giống Σ nhưng cho đại lượng liên tục.</span></div>
<div class="kv"><span class="k">∫<sub>a</sub><sup>b</sup> f(x) dx</span><span class="v">đọc "tích phân của f(x) theo x, từ a đến b": diện tích dưới đường y = f(x) giữa x = a và x = b. Chữ "dx" nhắc rằng ta cộng theo biến x (bề rộng dải mỏng).</span></div>
<div class="kv"><span class="k">Nguyên hàm G(x)</span><span class="v">hàm G có đạo hàm bằng f. Khi đó ∫<sub>a</sub><sup>b</sup> f(x) dx = G(b) − G(a): "giá trị tại cận trên trừ giá trị tại cận dưới".</span></div>
<div class="kv"><span class="k">F′(x)</span><span class="v">đọc "F phẩy của x": đạo hàm của F, tức độ dốc của đồ thị F tại x. Với CDF liên tục, F′(x) = f(x).</span></div>
<div class="kv"><span class="k">−∞, +∞</span><span class="v">"âm vô cực", "dương vô cực": không phải số, mà là "đi mãi về bên trái / bên phải".</span></div>
<div class="kv"><span class="k">Phân vị x<sub>p</sub> (quantile)</span><span class="v">giá trị x sao cho F(x) = p. Trung vị là p = 0.5; "phân vị 95" (p95) là p = 0.95.</span></div>
</div>

<h3>1. Vì sao P(X = a) = 0 với biến liên tục</h3>
<p><strong>Rời rạc hay liên tục?</strong> Quy tắc phân loại cho đề thi: <em>đếm</em> ra số (số lỗi, số request, số ticket) thì <em>rời rạc</em>; <em>đo</em> ra số (thời gian, khối lượng, chiều dài, dung lượng) thì <em>liên tục</em> (continuous random variable, biến ngẫu nhiên liên tục): giá trị có thể là bất kỳ số nào trong cả một khoảng. Đề thật hay hỏi "which of the following is NOT continuous?": đáp án là biến đếm, ví dụ "số sinh viên trong một lớp".</p>
<p><strong>Trực giác — bột trải trên cây thước.</strong> Ở Chương 3 bạn có 1 kg đất sét đặt thành vài cục tại các điểm 0, 1, 2, … (đó là PMF). Giờ đổi sang 1 kg <em>bột mịn</em> rải đều khắp một đoạn thước. Hỏi "bao nhiêu bột nằm đúng tại điểm 2.5?" thì câu trả lời là <strong>0 kg</strong>: một điểm không có bề rộng nên không chứa nổi hạt bột nào. Nhưng "bao nhiêu bột nằm giữa 2.4 và 2.6?" thì có số kg dương. Xác suất của biến liên tục hoạt động y như vậy: <strong>chỉ khoảng mới có xác suất, điểm thì không</strong>.</p>
<p><strong>Liên tưởng đời thường.</strong> Đo thời gian phản hồi của một API bằng đồng hồ cực chính xác: 183.4172… ms. Xác suất để lần đo kế tiếp khớp <em>đúng đến vô hạn chữ số</em> với 200.0000… ms là 0, dù lần đo nào cũng ra một con số cụ thể nào đó. Còn "phản hồi nằm trong 190–210 ms" thì có xác suất dương.</p>
<p><strong>Lập luận bằng số.</strong> Lấy một khoảng hẹp bề rộng 2h quanh a. Xác suất nằm trong khoảng ≈ (độ đậm tại a) × (bề rộng) = f(a) · 2h. Khi h → 0 (đọc "h tiến về 0", nghĩa là thu nhỏ khoảng dần dần), tích đó → 0. Chạy thử: lấy 1 triệu số ngẫu nhiên có mật độ f(x) = 2x trên [0, 1] (mật độ lớn dần về phía 1) và đo xác suất rơi vào khoảng quanh a = 0.8, thu hẹp dần.</p>
<pre><code class="language-python">import random

random.seed(291)
N = 1000000
# X có mật độ f(x) = 2x trên [0, 1]: lấy căn bậc hai của số ngẫu nhiên đều
xs = [random.random() ** 0.5 for _ in range(N)]
a = 0.8
print("N =", N, "; f(0.8) = 2 * 0.8 =", 2 * a)
print("h | simulated P(|X - 0.8| &lt;= h) | exact F(0.8+h) - F(0.8-h) | simulated / (2h)")
for h in (0.1, 0.01, 0.001, 0.0001):
    hits = sum(1 for x in xs if abs(x - a) &lt;= h)
    exact = (a + h) ** 2 - (a - h) ** 2
    print(h, "|", round(hits / N, 6), "|", round(exact, 6), "|", round(hits / N / (2 * h), 3))
print("samples exactly equal to 0.8:", sum(1 for x in xs if x == a))</code></pre>
<div class="out">N = 1000000 ; f(0.8) = 2 * 0.8 = 1.6
h | simulated P(|X - 0.8| &lt;= h) | exact F(0.8+h) - F(0.8-h) | simulated / (2h)
0.1 | 0.320003 | 0.32 | 1.6
0.01 | 0.031981 | 0.032 | 1.599
0.001 | 0.003173 | 0.0032 | 1.587
0.0001 | 0.000348 | 0.00032 | 1.74
samples exactly equal to 0.8: 0</div>
<p>Ba điều đọc ra từ output. (1) Khoảng càng hẹp, xác suất càng nhỏ dần về 0. (2) Cột cuối "xác suất / (2h)" luôn quanh <strong>1.6 = f(0.8)</strong>: đây chính là ý nghĩa của <em>mật độ</em>, tức xác suất trên mỗi đơn vị bề rộng. (Dòng h = 0.0001 lệch nhiều hơn vì khoảng quá hẹp nên chỉ có vài trăm điểm rơi vào; đó là nhiễu của mô phỏng.) (3) Trong 1 triệu mẫu <strong>không mẫu nào bằng đúng 0.8</strong>.</p>
<div class="callout warn"><strong>P = 0 không có nghĩa "không thể xảy ra".</strong> Mỗi lần đo, X vẫn ra <em>một</em> giá trị cụ thể, và giá trị đó vừa có xác suất 0. Vô số điểm mỗi điểm 0 vẫn gộp thành xác suất 1 khi trải trên cả khoảng, vì ta cộng bằng tích phân (diện tích), không cộng từng điểm như ở Chương 3.</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — coi f(x) là xác suất.</strong> Với biến liên tục, f(x) là <em>mật độ</em>, không phải P(X = x). Mật độ có thể <em>lớn hơn 1</em>: ví dụ f(x) = 4 trên đoạn [0, 0.25] vẫn hợp lệ vì diện tích = 4 × 0.25 = 1. Đề FE có mệnh đề "f(x) = P(X = x)" để bạn đánh dấu SAI. Chỉ <em>diện tích</em> mới là xác suất.</p></div>
<p><strong>Nếu… thì sao?</strong> Nếu bạn làm tròn kết quả đo về 1 chữ số thập phân (183.4 ms) thì biến mới là <em>rời rạc</em> (chỉ nhận 183.3, 183.4, …) và từng giá trị lại có xác suất dương. Liên tục là mô hình lý tưởng cho đo lường có độ chính xác rất cao; thực tế ta vẫn dùng nó cho thời gian, khối lượng, v.v. vì tính toán dễ hơn nhiều.</p>

<h3>2. Hàm mật độ xác suất (PDF): xác suất = diện tích</h3>
<div class="formula"><span class="lbl">Hàm mật độ xác suất — PDF (Montgomery 4.2)</span>(1) f(x) ≥ 0 với mọi x<br>(2) ∫<sub>−∞</sub><sup>+∞</sup> f(x) dx = 1 (tổng diện tích dưới đường cong bằng 1)<br>(3) P(a ≤ X ≤ b) = ∫<sub>a</sub><sup>b</sup> f(x) dx (diện tích giữa a và b)<br>Hệ quả: P(X = x) = 0, nên P(a &lt; X &lt; b) = P(a ≤ X &lt; b) = P(a &lt; X ≤ b) = P(a ≤ X ≤ b)</div>
<ul>
<li><strong>f(x) ≥ 0</strong>: đường cong không bao giờ chui xuống dưới trục hoành, vì diện tích âm sẽ cho xác suất âm.</li>
<li><strong>Tổng diện tích = 1</strong>: tương đương "tổng khối lượng bột = 1 kg". Đây là công cụ tìm hằng số c.</li>
<li><strong>P(a ≤ X ≤ b)</strong>: muốn biết xác suất X rơi vào [a, b], tô màu phần diện tích dưới đường cong giữa a và b.</li>
<li><strong>Ngoài khoảng giá trị có thể có</strong>, ta quy ước f(x) = 0 (ví dụ f(x) = 0 khi x &lt; 0 hoặc x &gt; 3).</li>
<li><strong>Điều kiện áp dụng:</strong> chỉ cho biến liên tục. Với biến rời rạc, P(X = x) &gt; 0 và &lt; khác ≤ (xem <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-3-pmf-cdf">bài 3.3</a>).</li>
</ul>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Rời rạc (Chương 3)</span><span class="lz-v">PMF f(x) = P(X = x) · xác suất của khoảng = CỘNG các f(x) · F(x) là hàm bậc thang · &lt; khác ≤</span></div>
<div class="lz-layer"><span class="lz-k">Liên tục (Chương 4)</span><span class="lz-v">PDF f(x) = mật độ, P(X = x) = 0 · xác suất của khoảng = DIỆN TÍCH (tích phân) · F(x) là đường cong liền · &lt; và ≤ như nhau</span></div>
<div class="lz-layer"><span class="lz-k">Cầu nối</span><span class="lz-v">Σ (cộng từng giá trị) ⟷ ∫ (cộng vô số dải mỏng): cùng ý "cộng hết lại"</span></div>
</div>

<h3>2b. Tích phân đủ dùng cho môn này (ôn nhanh)</h3>
<p>Bạn không cần giải tích nâng cao. Chỉ cần ba quy tắc nguyên hàm và một cách "thay cận". <strong>Tích phân là diện tích</strong>: chia vùng dưới đường cong thành vô số dải mỏng rộng dx, cao f(x), rồi cộng diện tích từng dải; máy móc làm việc đó bằng nguyên hàm. (Muốn ôn kỹ hơn: khoá Toán cho ML có <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-5-5-tich-phan">bài 5.5 — Tích phân như diện tích và kỳ vọng</a>, và <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-5-2-dao-ham">bài 5.2 — Đạo hàm</a>.)</p>
<table>
<thead><tr><th>Hàm cần tích phân</th><th>Nguyên hàm G(x)</th><th>Kiểm bằng đạo hàm</th></tr></thead>
<tbody>
<tr><td>hằng số k</td><td>k·x</td><td>(k·x)′ = k</td></tr>
<tr><td>x<sup>n</sup> (n ≠ −1)</td><td>x<sup>n+1</sup> / (n + 1)</td><td>x²: G = x³/3, G′ = x²</td></tr>
<tr><td>e<sup>−kx</sup> (k &gt; 0)</td><td>−e<sup>−kx</sup> / k</td><td>G′ = e<sup>−kx</sup></td></tr>
</tbody>
</table>
<div class="formula"><span class="lbl">Thay cận (định lý cơ bản của tích phân)</span>∫<sub>a</sub><sup>b</sup> f(x) dx = G(b) − G(a), với G′(x) = f(x)</div>
<p><strong>Ví dụ.</strong> ∫<sub>0</sub><sup>3</sup> x² dx = G(3) − G(0) = 3³/3 − 0³/3 = 9 − 0 = <strong>9</strong>. Còn tích phân đến vô cực: ∫<sub>0</sub><sup>∞</sup> e<sup>−x/5</sup> dx = G(∞) − G(0) với G(x) = −5e<sup>−x/5</sup>; khi x rất lớn, e<sup>−x/5</sup> tiến về 0 nên G(∞) = 0, và G(0) = −5. Vậy kết quả là 0 − (−5) = <strong>5</strong>. Hằng số nhân đứng ngoài được: ∫ c·g(x) dx = c · ∫ g(x) dx.</p>

<h3>3. Kiểm một hàm có phải mật độ, và tìm hằng số c</h3>
<p>Đề thi cho công thức f(x) có hằng số c chưa biết, hỏi "determine the value of c" rồi hỏi tiếp một xác suất. Chỉ cần điều kiện (2) "tổng diện tích = 1":</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đọc khoảng giá trị</span><span class="lz-d">Ví dụ "0 ≤ x ≤ 3". Ngoài khoảng này f = 0, nên chỉ lấy tích phân trên khoảng ấy.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tích phân phần không có c</span><span class="lz-d">Tính ∫ g(x) dx trên khoảng. Hằng số c đưa ra ngoài.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Giải c · (tích phân) = 1</span><span class="lz-d">Ra c. Kiểm c &gt; 0 sao cho f ≥ 0 trên cả khoảng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Tích phân tiếp cho xác suất</span><span class="lz-d">P(a &lt; X &lt; b) = ∫<sub>a</sub><sup>b</sup> f. Hoặc dựng F rồi lấy F(b) − F(a).</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — lấy tích phân trên khoảng sai.</strong> f(x) = c·x² chỉ khác 0 trên [0, 3]. Nếu bạn tích phân từ 0 đến 1 hoặc từ −∞ đến +∞ mà quên f = 0 ngoài khoảng, c sẽ sai và mọi xác suất sau đó sai theo. Cũng đừng tìm c bằng cách đặt f(3) = 1 hay f(x) = 1: điều kiện luôn là <em>diện tích</em> bằng 1.</p></div>
<p><strong>Nếu… thì sao?</strong> Nếu c ra âm thì f(x) &lt; 0 ở đâu đó, hàm không thể là mật độ, kể cả khi bạn giải đúng phương trình. Nếu tích phân ra 0 hoặc vô hạn thì không có c nào làm hàm hợp lệ.</p>

<h3>4. CDF của biến liên tục: F(x) = diện tích từ −∞ đến x</h3>
<div class="formula"><span class="lbl">CDF và quan hệ với PDF (Montgomery 4.3)</span>F(x) = P(X ≤ x) = ∫<sub>−∞</sub><sup>x</sup> f(u) du, với mọi số thực x<br>f(x) = F′(x) tại những x mà đạo hàm tồn tại<br>P(a &lt; X &lt; b) = F(b) − F(a)<br>Phần bù: P(X &gt; a) = 1 − F(a)</div>
<ul>
<li><strong>F(x)</strong>: xác suất để X không vượt quá x = diện tích dưới f tính từ tận cùng bên trái tới x. Nó nhận <em>mọi</em> số thực x, kể cả x nằm ngoài khoảng giá trị.</li>
<li><strong>u</strong>: biến "chạy" bên trong tích phân (người ta không dùng lại chữ x vì x đã là cận trên). Tên u hay t đều được.</li>
<li><strong>f(x) = F′(x)</strong>: f là độ dốc của F. Trực giác "quãng đường và vận tốc": F là quãng đường đã đi (xác suất tích luỹ), f là vận tốc (xác suất đang tăng nhanh cỡ nào). Chỗ f lớn thì F dốc.</li>
<li><strong>Tính chất:</strong> F không giảm, F(−∞) = 0, F(+∞) = 1, và F là đường liền (không có bậc nhảy như CDF rời rạc).</li>
<li><strong>P(a &lt; X &lt; b) = F(b) − F(a)</strong>: diện tích đến b trừ diện tích đến a, phần còn lại là diện tích giữa a và b.</li>
</ul>
<p><strong>Dựng F từ f (đề thi gọi là "determine the cumulative distribution function").</strong> F gồm ba mảnh. Với khoảng giá trị [L, U]: <strong>F(x) = 0</strong> khi x &lt; L; <strong>F(x) = ∫<sub>L</sub><sup>x</sup> f(u) du</strong> khi L ≤ x ≤ U (tích phân từ đầu khoảng, không phải từ 0 nếu L khác 0); <strong>F(x) = 1</strong> khi x &gt; U. Nếu f có nhiều mảnh (như ví dụ 4 bên dưới) thì mảnh thứ hai của F là "F tại cuối mảnh trước + diện tích mảnh sau".</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">x &lt; L</span><span class="lz-t">F(x) = 0</span><span class="lz-d">Chưa đi vào vùng có xác suất: diện tích tích luỹ bằng 0.</span></div>
<div class="lz-step"><span class="lz-k">L ≤ x ≤ U</span><span class="lz-t">F(x) = ∫<sub>L</sub><sup>x</sup> f(u) du</span><span class="lz-d">Diện tích tăng dần từ 0 lên 1. Kiểm: F(L) = 0 và F(U) = 1.</span></div>
<div class="lz-step"><span class="lz-k">x &gt; U</span><span class="lz-t">F(x) = 1</span><span class="lz-d">Đã đi qua toàn bộ vùng có xác suất, F giữ nguyên ở 1.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên mảnh "= 1" và mảnh "= 0", hoặc nhầm F với f.</strong> Đề cho F(x) = (x² + 2x)/35 trên [0, 5]; hỏi P(X &gt; 7). Đáp án đúng là 0 (vì F(7) = 1), chứ không phải 1 − (49 + 14)/35 = −0.8. Ngược lại, hỏi "tìm f(2)" mà bạn đưa F(2) là nhầm hàm: f = F′, phải <em>lấy đạo hàm</em> rồi mới thay x = 2.</p></div>
<p><strong>Nếu… thì sao?</strong> Nếu F chỉ có một "góc nhọn" tại một điểm (như đồ thị ví dụ 4 tại x = 2) thì đạo hàm không tồn tại đúng ở điểm đó, nhưng điều này không ảnh hưởng xác suất: một điểm có diện tích 0, bạn muốn gán f(2) bằng giá trị nào cũng được.</p>

<h3>5. Dấu &lt; hay ≤: không còn quan trọng (và vì sao đề thi vẫn gài)</h3>
<table>
<thead><tr><th>Biểu thức</th><th>Biến rời rạc (Chương 3)</th><th>Biến liên tục (Chương 4)</th></tr></thead>
<tbody>
<tr><td>P(X ≤ a) và P(X &lt; a)</td><td>khác nhau: hiệu là P(X = a)</td><td>bằng nhau, cùng bằng F(a)</td></tr>
<tr><td>P(X ≥ a)</td><td>1 − F(giá trị ngay dưới a)</td><td>1 − F(a)</td></tr>
<tr><td>P(a ≤ X ≤ b)</td><td>F(b) − F(giá trị ngay dưới a)</td><td>F(b) − F(a)</td></tr>
<tr><td>P(X = a)</td><td>f(a) &gt; 0 (có thể)</td><td>0</td></tr>
</tbody>
</table>
<p>Lý do: P(X = a) = 0 nên thêm hay bớt một đầu mút không đổi diện tích. Đề thi vẫn viết lẫn "at least" (≥), "more than" (&gt;), "between … and …" (khoảng) vì cùng đề đó có khi ở bên rời rạc. Gặp biến liên tục, bạn không cần lo đầu mút nữa; chỉ cần nhận ra đề đang hỏi diện tích phía nào.</p>
<p><strong>Từ khoá tiếng Anh:</strong> "at least a" / "greater than a" / "exceeds a" / "more than a" → 1 − F(a). "at most a" / "less than a" / "no more than a" → F(a). "between a and b" / "from a to b" → F(b) − F(a). "exactly a" → 0 (với biến liên tục).</p>

<h3>6. Trung vị và phân vị: giải F(x) = p</h3>
<p>Ở trên ta cho x tìm xác suất. Đề cũng hay làm <em>ngược</em>: cho xác suất tìm x. "Find the waiting time at which only 10% of the customers will continue to hold" nghĩa là tìm mốc thời gian mà phần diện tích bên phải chỉ còn 10%, tức diện tích bên trái là 0.90.</p>
<div class="formula"><span class="lbl">Phân vị (quantile) và trung vị từ CDF</span>x<sub>p</sub> là nghiệm của F(x<sub>p</sub>) = p, với 0 &lt; p &lt; 1<br>Trung vị m: F(m) = 0.5 · tứ phân vị dưới Q<sub>1</sub>: F = 0.25 · tứ phân vị trên Q<sub>3</sub>: F = 0.75<br>"Phân vị 95": F(x) = 0.95 (95% khả năng X ≤ x, 5% khả năng X &gt; x)</div>
<ul>
<li><strong>Trung vị</strong> chia diện tích làm hai nửa 50/50: nửa bên trái bằng nửa bên phải.</li>
<li><strong>p</strong> luôn là diện tích bên <em>trái</em> (cộng dồn từ −∞). Đề nói "only 10% will continue" là phần bên phải 10%, nên p = 1 − 0.10 = 0.90. Đây là chỗ hay sai nhất.</li>
<li><strong>Cách làm:</strong> viết F(x) → đặt F(x) = p → giải x. Với hàm đa thức thì giải phương trình; với hàm mũ thì lấy ln hai vế.</li>
<li><strong>Điều kiện:</strong> F phải tăng dần nên nghiệm duy nhất; nếu F nhiều mảnh, chọn mảnh có khoảng giá trị F chứa p (ví dụ 4).</li>
</ul>
<p>Khi giải bằng tay quá khó (phương trình bậc ba trở lên), có thể giải bằng máy theo cách <strong>chia đôi</strong>: thử điểm giữa; nếu F(giữa) &lt; p thì nghiệm nằm bên phải, giữ nửa phải; ngược lại giữ nửa trái; lặp lại 100 lần. Cách này dùng ngay tính "F tăng dần".</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chọn khoảng [lo, hi]</span><span class="lz-d">Khoảng chắc chắn chứa nghiệm, ví dụ đầu và cuối của khoảng giá trị.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Thử điểm giữa</span><span class="lz-d">mid = (lo + hi)/2, tính F(mid).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Giữ nửa chứa nghiệm</span><span class="lz-d">F(mid) &lt; p thì lo = mid, ngược lại hi = mid.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Lặp</span><span class="lz-d">Mỗi vòng khoảng nhỏ đi một nửa; sau vài chục vòng thì chính xác tới nhiều chữ số.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đặt f(x) = p thay vì F(x) = p.</strong> Với F(x) = x³/27 trên [0, 3], trung vị là nghiệm của x³/27 = 0.5 (m ≈ 2.3811), không phải của mật độ x²/9 = 0.5 (m ≈ 2.1213). Cũng đừng đoán trung vị là điểm giữa của khoảng (1.5): chỉ đúng khi mật độ đối xứng.</p></div>

<h3>7. Tích phân số Simpson: máy kiểm bài tích phân tay</h3>
<p>Mỗi ví dụ ở dưới bạn tính tích phân tay trước, rồi để máy kiểm. Máy không giải nguyên hàm; nó <strong>cộng diện tích các dải mỏng</strong>. Cách tốt hơn dải chữ nhật là quy tắc Simpson: cứ mỗi 3 điểm liền nhau, xấp xỉ đường cong bằng một <em>parabol</em> đi qua cả ba điểm rồi tính diện tích chính xác dưới parabol đó.</p>
<div class="formula"><span class="lbl">Quy tắc Simpson (tích phân số)</span>∫<sub>a</sub><sup>b</sup> f(x) dx ≈ (h/3) · [ f(x<sub>0</sub>) + 4f(x<sub>1</sub>) + 2f(x<sub>2</sub>) + 4f(x<sub>3</sub>) + … + 2f(x<sub>n−2</sub>) + 4f(x<sub>n−1</sub>) + f(x<sub>n</sub>) ]<br>h = (b − a)/n, x<sub>i</sub> = a + i·h, n là số CHẴN</div>
<ul>
<li><strong>n</strong>: số đoạn chia; càng lớn càng chính xác. Phải chẵn vì các đoạn ghép thành từng cặp.</li>
<li><strong>Hệ số 1, 4, 2, 4, …, 4, 1</strong>: hai đầu mút nhân 1; điểm số lẻ nhân 4; điểm số chẵn bên trong nhân 2.</li>
<li><strong>Chính xác tuyệt đối</strong> với đa thức bậc ≤ 3, và với hàm trơn thì sai số giảm cỡ 16 lần mỗi khi gấp đôi n (quan sát ở output bên dưới).</li>
<li><strong>Điều kiện và hạn chế:</strong> hàm nên liên tục trên khoảng. Nếu f có "góc nhọn" ở giữa (như ví dụ 4), hãy chọn n để điểm góc trùng một nút lưới. Tích phân đến ∞ thì cắt ở một cận lớn.</li>
</ul>
<p>Lưu hai hàm sau vào tệp <code>ptich.py</code> (tên tệp đúng như vậy), đặt cùng thư mục với các chương trình bên dưới; chương trình nào cũng bắt đầu bằng <code>from ptich import …</code>.</p>
<pre><code class="language-python">def simpson(f, a, b, n=1000):
    # Simpson: chia [a, b] thành n đoạn (n phải chẵn), mỗi cặp đoạn xấp xỉ bằng một parabol
    if n % 2 == 1:
        n += 1
    h = (b - a) / n
    total = f(a) + f(b)
    for i in range(1, n):
        total += (4 if i % 2 == 1 else 2) * f(a + i * h)
    return total * h / 3


def solve_quantile(F, p, lo, hi):
    # tìm x sao cho F(x) = p bằng cách chia đôi khoảng [lo, hi] (F phải tăng dần)
    for _ in range(100):
        mid = (lo + hi) / 2
        if F(mid) &lt; p:
            lo = mid
        else:
            hi = mid
    return (lo + hi) / 2</code></pre>
<p>Kiểm Simpson trước khi tin nó: dùng các tích phân mà bạn biết đáp số.</p>
<pre><code class="language-python">from math import exp
from ptich import simpson

# 1) Đa thức bậc ≤ 3: Simpson chính xác dù chỉ dùng 2 đoạn
print("integral x**2 on [0, 3], n = 2:", simpson(lambda x: x ** 2, 0, 3, 2), "(exact 9)")
print("integral x**3 on [0, 2], n = 2:", simpson(lambda x: x ** 3, 0, 2, 2), "(exact 4)")
# 2) Hàm mũ: sai số giảm rất nhanh khi n tăng
exact = 1 - exp(-2)
print("exact integral of e**(-x) on [0, 2] =", round(exact, 10))
for n in (2, 4, 8, 16):
    approx = simpson(lambda x: exp(-x), 0, 2, n)
    print("n =", n, "; Simpson =", round(approx, 8), "; error =", f"{abs(approx - exact):.2e}")
# 3) Kiểm mật độ: f(x) = x**2 / 9 trên [0, 3] có diện tích 1 không?
print("area of x**2 / 9 on [0, 3] =", round(simpson(lambda x: x ** 2 / 9, 0, 3), 6))
# 4) Khoảng rộng 0 có diện tích 0
print("area on [2, 2] =", simpson(lambda x: x ** 2 / 9, 2, 2))</code></pre>
<div class="out">integral x**2 on [0, 3], n = 2: 9.0 (exact 9)
integral x**3 on [0, 2], n = 2: 4.0 (exact 4)
exact integral of e**(-x) on [0, 2] = 0.8646647168
n = 2 ; Simpson = 0.86895102 ; error = 4.29e-03
n = 4 ; Simpson = 0.86495624 ; error = 2.92e-04
n = 8 ; Simpson = 0.86468334 ; error = 1.86e-05
n = 16 ; Simpson = 0.86466589 ; error = 1.17e-06
area of x**2 / 9 on [0, 3] = 1.0
area on [2, 2] = 0.0</div>
<p>Simpson ra đúng 9.0 và 4.0 với đa thức (chỉ 2 đoạn!), sai số với e<sup>−x</sup> giảm ≈ 16 lần mỗi lần gấp đôi n, đúng như lý thuyết, và khoảng rộng 0 cho diện tích 0 (nhắc lại P(X = a) = 0).</p>

<h3>✍ Ví dụ tính tay</h3>
<h4>Ví dụ 1 — Đa thức: tìm c, tính xác suất</h4>
<p><strong>Đề (số tự đặt):</strong> The time X (in hours) until a pull request is reviewed has probability density function f(x) = c·x² for 0 ≤ x ≤ 3 and f(x) = 0 otherwise. (a) Determine c. (b) Find P(1 &lt; X &lt; 2). (c) Find P(X &gt; 2). (d) Find P(X = 2).</p>
<p><strong>Nhận diện:</strong> "probability density function" + "determine c" → dùng điều kiện tổng diện tích = 1. "P(1 &lt; X &lt; 2)" → diện tích giữa hai cận. "greater than" → phần bù hoặc tích phân từ 2 đến 3.</p>
<p><strong>Công thức:</strong> ∫ f = 1; P(a &lt; X &lt; b) = ∫<sub>a</sub><sup>b</sup> f(x) dx = F(b) − F(a).</p>
<ol>
<li>Tích phân phần không có c: ∫<sub>0</sub><sup>3</sup> x² dx = 3³/3 − 0³/3 = 9.</li>
<li>Đặt c · 9 = 1, suy ra <strong>c = 1/9 ≈ 0.1111</strong> (dương, nên f ≥ 0).</li>
<li>Dựng CDF trên [0, 3]: F(x) = ∫<sub>0</sub><sup>x</sup> (1/9)u² du = x³/27. Kiểm: F(0) = 0, F(3) = 27/27 = 1.</li>
<li>(b) P(1 &lt; X &lt; 2) = F(2) − F(1) = 8/27 − 1/27 = 7/27 ≈ <strong>0.2593</strong>.</li>
<li>(c) P(X &gt; 2) = 1 − F(2) = 1 − 8/27 = 19/27 ≈ <strong>0.7037</strong>.</li>
<li>(d) P(X = 2) = <strong>0</strong> (một điểm không có diện tích).</li>
</ol>
<p><strong>Kết luận:</strong> khoảng 70% pull request chờ review lâu hơn 2 giờ, và vì mật độ tăng theo x nên phần lớn xác suất dồn về phía 3 giờ. Con số 0.7037 hợp lý: đường cong cao dần về phía 3 nên diện tích bên phải điểm 2 (cách đuôi 1/3 đoạn) lớn hơn 1/3.</p>
<pre><code class="language-python">from ptich import simpson

area = simpson(lambda x: x ** 2, 0, 3)   # diện tích dưới x**2 (chưa có c)
c = 1 / area
f = lambda x: c * x ** 2
print("integral of x**2 on [0, 3] =", round(area, 4), "; c =", round(c, 4), "; 1/9 =", round(1 / 9, 4))
print("total area with c =", round(simpson(f, 0, 3), 4))
print("P(1 &lt; X &lt; 2) =", round(simpson(f, 1, 2), 4), "; exact 7/27 =", round(7 / 27, 4))
print("P(X &gt; 2) =", round(simpson(f, 2, 3), 4), "; exact 19/27 =", round(19 / 27, 4))
print("P(X = 2) =", simpson(f, 2, 2))</code></pre>
<div class="out">integral of x**2 on [0, 3] = 9.0 ; c = 0.1111 ; 1/9 = 0.1111
total area with c = 1.0
P(1 &lt; X &lt; 2) = 0.2593 ; exact 7/27 = 0.2593
P(X &gt; 2) = 0.7037 ; exact 19/27 = 0.7037
P(X = 2) = 0.0</div>

<h4>Ví dụ 2 — Cho CDF, tìm f và các xác suất</h4>
<p><strong>Đề (số tự đặt):</strong> The cumulative distribution function of the size X (in MB) of an uploaded file is F(x) = 0 for x &lt; 0; F(x) = (x² + 2x)/35 for 0 ≤ x &lt; 5; F(x) = 1 for x ≥ 5. (a) Find the probability density function f(x). (b) Find P(1 &lt; X &lt; 3). (c) Find P(X &gt; 4). (d) What is f(2), and is it P(X = 2)?</p>
<p><strong>Nhận diện:</strong> đề cho F, hỏi f → <em>đạo hàm</em>. Hỏi xác suất khoảng → F(b) − F(a) (không cần tích phân). "greater than 4" → 1 − F(4).</p>
<ol>
<li>Kiểm F hợp lệ: F(0) = 0, F(5) = (25 + 10)/35 = 1, F tăng.</li>
<li>(a) f(x) = F′(x) = (2x + 2)/35 cho 0 &lt; x &lt; 5, và f = 0 ngoài khoảng. (Đạo hàm của x² là 2x, của 2x là 2.) Kiểm f ≥ 0 ✓.</li>
<li>(b) F(3) = (9 + 6)/35 = 15/35; F(1) = (1 + 2)/35 = 3/35. P(1 &lt; X &lt; 3) = 15/35 − 3/35 = 12/35 ≈ <strong>0.3429</strong>.</li>
<li>(c) F(4) = (16 + 8)/35 = 24/35. P(X &gt; 4) = 1 − 24/35 = 11/35 ≈ <strong>0.3143</strong>.</li>
<li>(d) f(2) = (4 + 2)/35 = 6/35 ≈ <strong>0.1714</strong>. Đó là <em>mật độ</em> tại 2; còn P(X = 2) = <strong>0</strong>.</li>
</ol>
<p><strong>Kết luận:</strong> cỡ 34% file nặng 1–3 MB và cỡ 31% nặng trên 4 MB. Con số 0.1714 chỉ nói "quanh 2 MB, cứ mỗi MB bề rộng có khoảng 0.17 xác suất", chứ không phải khả năng file nặng đúng 2 MB.</p>
<pre><code class="language-python">from ptich import simpson

F = lambda x: 0 if x &lt; 0 else (1 if x &gt; 5 else (x ** 2 + 2 * x) / 35)
f = lambda x: (2 * x + 2) / 35            # f = F' trên [0, 5]
print("F(0) =", F(0), "; F(5) =", F(5))
print("f(2) = F'(2) = 6/35 =", round(f(2), 4))
h = 0.0001
print("numeric slope of F at 2 =", round((F(2 + h) - F(2 - h)) / (2 * h), 4))
print("P(1 &lt; X &lt; 3) = F(3) - F(1) =", round(F(3) - F(1), 4), "; 12/35 =", round(12 / 35, 4))
print("P(X &gt; 4) = 1 - F(4) =", round(1 - F(4), 4), "; 11/35 =", round(11 / 35, 4))
print("Simpson check of f on [1, 3] =", round(simpson(f, 1, 3), 4), "; on [0, 5] =", round(simpson(f, 0, 5), 4))
print("P(1 &lt;= X &lt;= 3) = P(1 &lt; X &lt; 3):", round(F(3) - F(1), 4))</code></pre>
<div class="out">F(0) = 0.0 ; F(5) = 1.0
f(2) = F'(2) = 6/35 = 0.1714
numeric slope of F at 2 = 0.1714
P(1 &lt; X &lt; 3) = F(3) - F(1) = 0.3429 ; 12/35 = 0.3429
P(X &gt; 4) = 1 - F(4) = 0.3143 ; 11/35 = 0.3143
Simpson check of f on [1, 3] = 0.3429 ; on [0, 5] = 1.0
P(1 &lt;= X &lt;= 3) = P(1 &lt; X &lt; 3): 0.3429</div>

<h4>Ví dụ 3 — Hàm mũ: tìm c, xác suất, trung vị, phân vị</h4>
<p><strong>Đề (số tự đặt):</strong> The time X (in seconds) between two consecutive requests to a server has density f(x) = c·e<sup>−x/5</sup> for x &gt; 0 and f(x) = 0 otherwise. (a) Determine c. (b) Find P(3 &lt; X &lt; 10). (c) Find the median. (d) Find the time that is exceeded by only 10% of the gaps.</p>
<p><strong>Nhận diện:</strong> khoảng giá trị vô hạn (x &gt; 0) → tích phân đến ∞. "median" → F(m) = 0.5. "exceeded by only 10%" → phần bên phải 10%, nên F(x) = 0.90.</p>
<ol>
<li>∫<sub>0</sub><sup>∞</sup> e<sup>−x/5</sup> dx = 5 (đã tính ở mục 2b). Đặt c · 5 = 1, nên <strong>c = 1/5 = 0.2</strong>.</li>
<li>CDF: F(x) = ∫<sub>0</sub><sup>x</sup> 0.2·e<sup>−u/5</sup> du = [−e<sup>−u/5</sup>] từ 0 đến x = −e<sup>−x/5</sup> − (−1) = 1 − e<sup>−x/5</sup>, với x ≥ 0.</li>
<li>(b) P(3 &lt; X &lt; 10) = F(10) − F(3) = (1 − e<sup>−2</sup>) − (1 − e<sup>−0.6</sup>) = e<sup>−0.6</sup> − e<sup>−2</sup> = 0.548812 − 0.135335 ≈ <strong>0.4135</strong>.</li>
<li>(c) Trung vị: 1 − e<sup>−m/5</sup> = 0.5 ⇒ e<sup>−m/5</sup> = 0.5 ⇒ −m/5 = ln 0.5 = −0.693147 ⇒ m = 5 · 0.693147 ≈ <strong>3.4657</strong> giây.</li>
<li>(d) 1 − e<sup>−x/5</sup> = 0.90 ⇒ e<sup>−x/5</sup> = 0.10 ⇒ −x/5 = ln 0.10 = −2.302585 ⇒ x = 5 · 2.302585 ≈ <strong>11.5129</strong> giây.</li>
</ol>
<p><strong>Kết luận:</strong> một nửa số khoảng cách giữa hai request ngắn hơn 3.47 giây; chỉ 10% dài hơn 11.51 giây. Để ý trung vị (3.47) nhỏ hơn con số 5 trong công thức: mật độ giảm dần nên đuôi phải kéo dài, và nửa số mẫu nằm dưới mức 3.47 (bài 4.9 sẽ gọi 5 là giá trị trung bình của phân phối mũ).</p>
<pre><code class="language-python">from math import exp, log
from ptich import simpson, solve_quantile

area = simpson(lambda x: exp(-x / 5), 0, 100)   # cắt đuôi ở 100: phần còn lại gần như 0
c = 1 / area
f = lambda x: c * exp(-x / 5)
print("integral of e**(-x/5) on [0, 100] =", round(area, 4), "; c =", round(c, 4))
print("P(3 &lt; X &lt; 10) = e**(-0.6) - e**(-2) =", round(exp(-0.6) - exp(-2), 4), "; Simpson =", round(simpson(f, 3, 10), 4))
F = lambda x: 1 - exp(-x / 5)
print("P(X &gt; 10) = 1 - F(10) = e**(-2) =", round(1 - F(10), 4))
print("median: 5 * ln 2 =", round(5 * log(2), 4), "; bisection =", round(solve_quantile(F, 0.5, 0, 100), 4))
print("90th percentile: -5 * ln 0.1 =", round(-5 * log(0.1), 4), "; bisection =", round(solve_quantile(F, 0.9, 0, 100), 4))</code></pre>
<div class="out">integral of e**(-x/5) on [0, 100] = 5.0 ; c = 0.2
P(3 &lt; X &lt; 10) = e**(-0.6) - e**(-2) = 0.4135 ; Simpson = 0.4135
P(X &gt; 10) = 1 - F(10) = e**(-2) = 0.1353
median: 5 * ln 2 = 3.4657 ; bisection = 3.4657
90th percentile: -5 * ln 0.1 = 11.5129 ; bisection = 11.5129</div>

<h4>Ví dụ 4 — Mật độ hai mảnh (mức đề FE): CDF từng đoạn, trung vị, tứ phân vị</h4>
<p><strong>Đề (số tự đặt):</strong> The time X (in hours) to fix a bug has density f(x) = c·x for 0 ≤ x ≤ 2, f(x) = c·(4 − x) for 2 &lt; x ≤ 4, and f(x) = 0 otherwise. (a) Determine c. (b) Find the CDF F(x). (c) Find P(1 &lt; X &lt; 3). (d) Find the median and the first and third quartiles.</p>
<p><strong>Nhận diện:</strong> f có hai công thức nên tích phân và F cũng có hai mảnh; "quartiles" = phân vị 0.25 và 0.75.</p>
<ol>
<li>Diện tích mảnh 1: ∫<sub>0</sub><sup>2</sup> x dx = 2²/2 = 2. Diện tích mảnh 2: ∫<sub>2</sub><sup>4</sup> (4 − x) dx = [4x − x²/2] từ 2 đến 4 = (16 − 8) − (8 − 2) = 8 − 6 = 2.</li>
<li>Tổng: c · (2 + 2) = 1 ⇒ <strong>c = 1/4 = 0.25</strong>. Kiểm hình học: đồ thị là tam giác đáy 4, đỉnh cao f(2) = 0.5, diện tích ½ · 4 · 0.5 = 1 ✓.</li>
<li>(b) Mảnh 0 ≤ x ≤ 2: F(x) = ∫<sub>0</sub><sup>x</sup> u/4 du = x²/8; F(2) = 4/8 = 0.5. Mảnh 2 &lt; x ≤ 4: F(x) = 0.5 + ∫<sub>2</sub><sup>x</sup> (4 − u)/4 du = 1 − (4 − x)²/8 (kiểm F(4) = 1 − 0 = 1 ✓). F(x) = 0 khi x &lt; 0 và F(x) = 1 khi x &gt; 4.</li>
<li>(c) P(1 &lt; X &lt; 3) = F(3) − F(1) = (1 − 1/8) − 1/8 = 0.875 − 0.125 = <strong>0.75</strong>.</li>
<li>(d) Trung vị: F(2) = 0.5 nên <strong>m = 2</strong> (đồ thị đối xứng quanh 2). Q<sub>1</sub>: F = 0.25 nằm ở mảnh 1 (vì F(2) = 0.5 &gt; 0.25): x²/8 = 0.25 ⇒ x² = 2 ⇒ <strong>Q<sub>1</sub> = √2 ≈ 1.4142</strong>. Q<sub>3</sub>: F = 0.75 nằm ở mảnh 2: 1 − (4 − x)²/8 = 0.75 ⇒ (4 − x)² = 2 ⇒ 4 − x = √2 (lấy nghiệm dương vì x ≤ 4) ⇒ <strong>Q<sub>3</sub> = 4 − √2 ≈ 2.5858</strong>.</li>
</ol>
<p><strong>Kết luận:</strong> 75% lỗi được sửa trong 1–3 giờ; một nửa trong 2 giờ; chênh lệch Q<sub>3</sub> − 2 = 2 − Q<sub>1</sub> = 0.5858 cho thấy đối xứng. Khi bạn không chắc nên chọn mảnh nào để giải F = p, hãy so p với F tại điểm nối (ở đây F(2) = 0.5).</p>
<pre><code class="language-python">from math import sqrt
from ptich import simpson, solve_quantile

def f(x):
    if 0 &lt;= x &lt;= 2:
        return x / 4
    if 2 &lt; x &lt;= 4:
        return (4 - x) / 4
    return 0

def F(x):
    if x &lt; 0:
        return 0
    if x &lt;= 2:
        return x ** 2 / 8
    if x &lt;= 4:
        return 1 - (4 - x) ** 2 / 8
    return 1

print("total area =", round(simpson(f, 0, 4), 4))
print("F(2) =", F(2), "; F(4) =", F(4))
print("P(1 &lt; X &lt; 3) = F(3) - F(1) =", round(F(3) - F(1), 4), "; Simpson =", round(simpson(f, 1, 3), 4))
print("median =", round(solve_quantile(F, 0.5, 0, 4), 4))
print("Q1 (25th) =", round(solve_quantile(F, 0.25, 0, 4), 4), "; sqrt(2) =", round(sqrt(2), 4))
print("Q3 (75th) =", round(solve_quantile(F, 0.75, 0, 4), 4), "; 4 - sqrt(2) =", round(4 - sqrt(2), 4))
print("check F(Q1), F(Q3) =", round(F(sqrt(2)), 4), round(F(4 - sqrt(2)), 4))</code></pre>
<div class="out">total area = 1.0
F(2) = 0.5 ; F(4) = 1.0
P(1 &lt; X &lt; 3) = F(3) - F(1) = 0.75 ; Simpson = 0.75
median = 2.0
Q1 (25th) = 1.4142 ; sqrt(2) = 1.4142
Q3 (75th) = 2.5858 ; 4 - sqrt(2) = 2.5858
check F(Q1), F(Q3) = 0.25 0.75</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Chương trình tổng hợp dưới đây làm ba việc: (1) tính F(x) bằng Simpson từ f rồi so với công thức (cho thấy "CDF = diện tích cộng dồn"); (2) mô phỏng biến của ví dụ 4 để thấy xác suất khoảng ≈ F(b) − F(a) và đầu mút không quan trọng; (3) vẽ biểu đồ cột bằng ký tự để <em>thấy</em> hình tam giác của mật độ. Cách mô phỏng: lấy U ngẫu nhiên đều trong [0, 1) rồi "đảo ngược F" (tìm x với F(x) = U); các x thu được có đúng mật độ f. Lưu tệp <code>07-tong-hop.py</code> cạnh <code>ptich.py</code>, chạy <code>python3 07-tong-hop.py</code> (Mac) hoặc <code>py 07-tong-hop.py</code> (Windows).</p>
<pre><code class="language-python">import random
from math import sqrt
from statistics import median, quantiles
from ptich import simpson

def f(x):
    return x / 4 if x &lt;= 2 else (4 - x) / 4

def F(x):
    return x ** 2 / 8 if x &lt;= 2 else 1 - (4 - x) ** 2 / 8

# 1) F(x) tính bằng Simpson từ f có khớp công thức không?
print("x | F by Simpson | F by formula")
for x in (0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4):
    print(x, "|", round(simpson(f, 0, x, 200), 3), "|", round(F(x), 3))

# 2) Mô phỏng: đảo ngược F (U ngẫu nhiên đều → X có mật độ f)
random.seed(404)
N = 200000
xs = []
for _ in range(N):
    u = random.random()
    xs.append(sqrt(8 * u) if u &lt; 0.5 else 4 - sqrt(8 * (1 - u)))
print("N =", N)
print("simulated P(1 &lt; X &lt; 3) =", round(sum(1 for x in xs if 1 &lt; x &lt; 3) / N, 4), "; exact 0.75")
print("simulated P(1 &lt;= X &lt;= 3) =", round(sum(1 for x in xs if 1 &lt;= x &lt;= 3) / N, 4), "(same: endpoints do not matter)")
q1, q2, q3 = quantiles(xs, n=4)
print("simulated Q1, median, Q3 =", round(q1, 3), round(median(xs), 3), round(q3, 3), "; exact 1.414, 2, 2.586")

# 3) Biểu đồ cột bằng ký tự: tần suất mô phỏng từng khoảng rộng 0.5
print("bin | simulated | exact | bar")
for k in range(8):
    lo, hi = k * 0.5, k * 0.5 + 0.5
    p_sim = sum(1 for x in xs if lo &lt;= x &lt; hi) / N
    print(f"[{lo:.1f}, {hi:.1f}) | {p_sim:.3f} | {F(hi) - F(lo):.3f} | " + "#" * round(p_sim * 100))</code></pre>
<div class="out">x | F by Simpson | F by formula
0.5 | 0.031 | 0.031
1 | 0.125 | 0.125
1.5 | 0.281 | 0.281
2 | 0.5 | 0.5
2.5 | 0.719 | 0.719
3 | 0.875 | 0.875
3.5 | 0.969 | 0.969
4 | 1.0 | 1.0
N = 200000
simulated P(1 &lt; X &lt; 3) = 0.7498 ; exact 0.75
simulated P(1 &lt;= X &lt;= 3) = 0.7498 (same: endpoints do not matter)
simulated Q1, median, Q3 = 1.412 1.998 2.584 ; exact 1.414, 2, 2.586
bin | simulated | exact | bar
[0.0, 0.5) | 0.031 | 0.031 | ###
[0.5, 1.0) | 0.094 | 0.094 | #########
[1.0, 1.5) | 0.157 | 0.156 | ################
[1.5, 2.0) | 0.219 | 0.219 | ######################
[2.0, 2.5) | 0.219 | 0.219 | ######################
[2.5, 3.0) | 0.155 | 0.156 | ################
[3.0, 3.5) | 0.094 | 0.094 | #########
[3.5, 4.0) | 0.031 | 0.031 | ###</div>
<p>Đọc kết quả: cột "F by Simpson" khớp "F by formula" tới 3 chữ số, tức diện tích cộng dồn đúng là F. Xác suất mô phỏng 0.7498 gần giá trị chính xác 0.75, và "1 &lt; X &lt; 3" cho cùng kết quả với "1 ≤ X ≤ 3". Các cột "simulated" và "exact" khớp, còn hình "#" là tam giác của mật độ: cao nhất giữa (quanh 2), thấp ở hai đầu.</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p><strong>(a) Các dạng câu trong PT/FE</strong> (rút từ đề thật, nói định tính): (1) cho f(x) có hằng số c (đa thức), hỏi c hoặc hỏi một xác suất như P(X &gt; a) sau khi tìm c; (2) cho CDF dạng nhiều khoảng và hỏi một xác suất P(X &gt; a) hoặc P(a &lt; X &lt; b), có khi hỏi giá trị f; (3) cho F dạng mũ F(x) = 1 − e<sup>−kx</sup> và hỏi f (đáp án nằm trong các ứng viên (i)–(iv)) hoặc ngược lại cho f dạng mũ và hỏi F; (4) mệnh đề đúng/sai về PDF ("f(x) ≥ 0", "f(x) = P(X = x)" là mệnh đề SAI, "P(a &lt; X &lt; b) = P(a ≤ X ≤ b)" đúng); (5) nhận diện biến liên tục / rời rạc; (6) bài chữ về phân vị: "the waiting time at which only 10% of the customers will continue" (cần F(x) = 0.90). Phương án nhiễu thường là: giá trị f thay cho F (hoặc ngược lại), P(X &lt; a) thay cho P(X &gt; a), đoán theo phân phối đều, và quên đổi "only 10% continue" thành p = 0.90.</p>
<p><strong>(b) Câu trắc nghiệm kiểu đề thật</strong> (số khác đề thật; đáp số kiểm ở <code>08-de.py</code>):</p>
<p><strong>Câu 1.</strong> The probability density function of X is f(x) = c·x² for 0 &lt; x &lt; 2 and 0 otherwise. Find P(X &gt; 1). (A) 0.1250  (B) 0.8750  (C) 0.5000  (D) 0.3750</p>
<p><em>Đáp án: B.</em> ∫<sub>0</sub><sup>2</sup> x² dx = 8/3 nên c = 3/8 = 0.375; F(x) = x³/8; P(X &gt; 1) = 1 − F(1) = 1 − 1/8 = <strong>0.8750</strong>. <em>Nhiễu:</em> (A) 0.1250 = P(X &lt; 1), lấy phía sai; (C) 0.5000 là đoán "1 nằm giữa 0 và 2" như phân phối đều, nhưng mật độ x² dồn về phía 2; (D) 0.3750 chỉ là giá trị c.</p>
<p><strong>Câu 2.</strong> The CDF of X is F(x) = 0 for x &lt; 1; F(x) = (x − 1)²/4 for 1 ≤ x &lt; 3; F(x) = 1 for x ≥ 3. Find P(X &gt; 2.5). (A) 0.5625  (B) 0.4375  (C) 0.7500  (D) 0.2500</p>
<p><em>Đáp án: B.</em> P(X &gt; 2.5) = 1 − F(2.5) = 1 − (1.5)²/4 = 1 − 0.5625 = <strong>0.4375</strong>. <em>Nhiễu:</em> (A) 0.5625 = F(2.5) = P(X ≤ 2.5), quên lấy phần bù; (C) 0.7500 = f(2.5) = F′(2.5) = (2.5 − 1)/2, lấy mật độ thay cho xác suất; (D) 0.2500 = (3 − 2.5)/(3 − 1), đoán phân phối đều.</p>
<p><strong>Câu 3.</strong> The CDF of X is F(x) = 1 − e<sup>−0.4x</sup> for x &gt; 0 (and 0 for x ≤ 0). Find the value of the density f at x = 2. (A) 0.1797  (B) 0.4493  (C) 0.5507  (D) 0.4000</p>
<p><em>Đáp án: A.</em> f(x) = F′(x) = 0.4·e<sup>−0.4x</sup>; f(2) = 0.4·e<sup>−0.8</sup> = 0.4 × 0.449329 = <strong>0.1797</strong>. <em>Nhiễu:</em> (B) 0.4493 = e<sup>−0.8</sup> = P(X &gt; 2), quên nhân 0.4; (C) 0.5507 = F(2), đọc nhầm hàm; (D) 0.4000 = f(0), quên thừa số e<sup>−0.4x</sup>.</p>
<p><strong>Câu 4.</strong> The CDF of X is F(x) = x³/27 for 0 ≤ x ≤ 3 (0 below 0, 1 above 3). Find the median of X. (A) 1.5000  (B) 2.1213  (C) 2.3811  (D) 0.3750</p>
<p><em>Đáp án: C.</em> Giải F(m) = 0.5: m³ = 13.5 ⇒ m = 13.5<sup>1/3</sup> = <strong>2.3811</strong> (cũng bằng 3 · 0.5<sup>1/3</sup>). <em>Nhiễu:</em> (A) 1.5 = điểm giữa khoảng, chỉ đúng khi đối xứng; (B) 2.1213 nghiệm của f(m) = x²/9 = 0.5, đặt mật độ bằng 0.5; (D) 0.375 = 3 · 0.5³, luỹ thừa sai chiều (cần căn bậc ba, không phải lập phương).</p>
<p><strong>Câu 5.</strong> X has density f(x) = 4 for 0 ≤ x ≤ 0.25 and f(x) = 0 otherwise. Which statement is TRUE? (A) f is not a valid density because f(x) &gt; 1.  (B) P(X = 0.1) = 4.  (C) P(X ≤ 0.1) = 0.4.  (D) P(0.1 &lt; X &lt; 0.2) is smaller than P(0.1 ≤ X ≤ 0.2).</p>
<p><em>Đáp án: C.</em> P(X ≤ 0.1) = 4 × 0.1 = <strong>0.4</strong> (diện tích hình chữ nhật cao 4, rộng 0.1). <em>Nhiễu:</em> (A) mật độ được phép &gt; 1, chỉ diện tích toàn phần phải bằng 1 (4 × 0.25 = 1 ✓); (B) P(X = x) = 0 và 4 là mật độ; (D) hai xác suất bằng nhau (đều 0.4) vì đầu mút không có diện tích.</p>
<p><strong>Câu 6.</strong> The time T (in minutes) a caller waits on hold has density f(t) = 0.25·e<sup>−0.25t</sup> for t &gt; 0. Find the waiting time exceeded by only 5% of callers. (A) 0.2052  (B) 2.9957  (C) 11.9829  (D) 47.9317</p>
<p><em>Đáp án: C.</em> F(t) = 1 − e<sup>−0.25t</sup>. "Only 5% exceed" ⇒ F(t) = 0.95 ⇒ e<sup>−0.25t</sup> = 0.05 ⇒ t = −ln(0.05)/0.25 = 2.9957/0.25 = <strong>11.9829</strong>. <em>Nhiễu:</em> (A) 0.2052 = −ln(0.95)/0.25, đặt p = 0.05 vào chỗ diện tích bên phải, lẫn phía trái/phải; (B) 2.9957 = −ln(0.05), quên chia 0.25; (D) 47.9317 = 2.9957/0.25², chia nhầm cho bình phương.</p>
<pre><code class="language-python">from math import exp, log
from ptich import simpson, solve_quantile

# Q1: f(x) = c x**2 trên (0, 2); tìm P(X &gt; 1)
c = 1 / simpson(lambda x: x ** 2, 0, 2)
f1 = lambda x: c * x ** 2
print("Q1: c =", round(c, 4), "; P(X &gt; 1) =", round(simpson(f1, 1, 2), 4), "; distractors: P(X &lt; 1) =", round(simpson(f1, 0, 1), 4), "; uniform guess =", 0.5)

# Q2: F(x) = (x - 1)**2 / 4 trên [1, 3); tìm P(X &gt; 2.5)
F2 = lambda x: 0 if x &lt; 1 else (1 if x &gt;= 3 else (x - 1) ** 2 / 4)
f2 = lambda x: (x - 1) / 2
print("Q2: P(X &gt; 2.5) =", round(1 - F2(2.5), 4), "; distractors: F(2.5) =", round(F2(2.5), 4), "; f(2.5) =", round(f2(2.5), 4), "; uniform guess =", (3 - 2.5) / 2)

# Q3: F(x) = 1 - e**(-0.4x), x &gt; 0; tìm f(2)
lam = 0.4
print("Q3: f(2) =", round(lam * exp(-lam * 2), 4), "; distractors: P(X &gt; 2) =", round(exp(-lam * 2), 4), "; F(2) =", round(1 - exp(-lam * 2), 4), "; f(0) =", lam)

# Q4: F(x) = x**3 / 27 trên [0, 3]; trung vị m
F4 = lambda x: x ** 3 / 27
print("Q4: median =", round(solve_quantile(F4, 0.5, 0, 3), 4), "; exact 3 * 0.5**(1/3) =", round(3 * 0.5 ** (1 / 3), 4), "; distractors: midpoint =", 1.5, "; solve f(m) = 0.5 -&gt; m =", round((0.5 * 9) ** 0.5, 4), "; 3 * 0.5**3 =", round(3 * 0.5 ** 3, 4))

# Q5: f(x) = 4 trên [0, 0.25]
f5 = lambda x: 4
print("Q5: area =", round(simpson(f5, 0, 0.25), 4), "; P(X &lt;= 0.1) =", round(simpson(f5, 0, 0.1), 4), "; P(0.1 &lt; X &lt; 0.2) =", round(simpson(f5, 0.1, 0.2), 4), "; P(X = 0.1) =", simpson(f5, 0.1, 0.1))

# Q6: f(t) = 0.25 e**(-0.25 t), t &gt; 0; mốc t mà chỉ 5% khách chờ lâu hơn
F6 = lambda t: 1 - exp(-0.25 * t)
t95 = -log(0.05) / 0.25
print("Q6: t = -ln(0.05) / 0.25 =", round(t95, 4), "; bisection =", round(solve_quantile(F6, 0.95, 0, 200), 4))
print("Q6: distractors: -ln(0.95) / 0.25 =", round(-log(0.95) / 0.25, 4), "; -ln(0.05) =", round(-log(0.05), 4), "; -ln(0.05) / 0.25**2 =", round(-log(0.05) / 0.25 ** 2, 4))</code></pre>
<div class="out">Q1: c = 0.375 ; P(X &gt; 1) = 0.875 ; distractors: P(X &lt; 1) = 0.125 ; uniform guess = 0.5
Q2: P(X &gt; 2.5) = 0.4375 ; distractors: F(2.5) = 0.5625 ; f(2.5) = 0.75 ; uniform guess = 0.25
Q3: f(2) = 0.1797 ; distractors: P(X &gt; 2) = 0.4493 ; F(2) = 0.5507 ; f(0) = 0.4
Q4: median = 2.3811 ; exact 3 * 0.5**(1/3) = 2.3811 ; distractors: midpoint = 1.5 ; solve f(m) = 0.5 -&gt; m = 2.1213 ; 3 * 0.5**3 = 0.375
Q5: area = 1.0 ; P(X &lt;= 0.1) = 0.4 ; P(0.1 &lt; X &lt; 0.2) = 0.4 ; P(X = 0.1) = 0.0
Q6: t = -ln(0.05) / 0.25 = 11.9829 ; bisection = 11.9829
Q6: distractors: -ln(0.95) / 0.25 = 0.2052 ; -ln(0.05) = 2.9957 ; -ln(0.05) / 0.25**2 = 47.9317</div>
<p><strong>(c) Mẹo làm nhanh và tự kiểm.</strong> (1) Mọi xác suất phải nằm trong [0, 1]; F(x) tăng dần từ 0 tới 1, nên F(b) − F(a) không bao giờ âm khi b &gt; a. (2) "Greater than / at least / exceeds" → 1 − F(a). (3) Cho F mà hỏi f → đạo hàm; cho f mà hỏi F → tích phân từ đầu khoảng. (4) Tìm c: tổng diện tích = 1; sau khi có c, kiểm lại bằng cách tích phân một lần nữa ra 1. (5) Ước lượng độ lớn: mật độ dồn về phía nào thì xác suất ở phía đó lớn hơn tỉ lệ độ dài (câu 1). (6) Phân vị: p là diện tích bên TRÁI; "only 10% exceed" ⇒ p = 0.90.</p>
<p><strong>(d) Bẫy hay sai:</strong> coi f(x) là xác suất; lấy F thay cho f (hoặc ngược lại); quên mảnh F = 0 và F = 1 ngoài khoảng; tích phân từ 0 thay vì từ đầu khoảng; quên phần bù cho "at least / greater than"; dùng công thức phân phối đều khi mật độ không đều; đặt f(x) = p thay vì F(x) = p; đổi p ngược phía khi đề nói "only … % continue".</p>

<h3>★ Nâng cao / ngoài giáo trình (không thi)</h3>
<ul>
<li><strong>Đảo ngược CDF để mô phỏng.</strong> Nếu U đều trong [0, 1) thì X = F<sup>−1</sup>(U) có đúng CDF F. Chương trình 07 đã dùng ý này; đây là cách máy sinh số ngẫu nhiên theo phân phối cho trước. Ở chương trình 01, lấy căn bậc hai của U cho mật độ 2x vì F(x) = x² có nghịch đảo √u.</li>
<li><strong>Phân phối hỗn hợp.</strong> Nếu API bị giới hạn timeout 30 giây thì có "cục" xác suất dương tại đúng X = 30 (mọi request quá hạn dồn về đó). Khi đó X không thuần liên tục: F có một bậc nhảy tại 30. Phần lớn đề thi không đụng tới trường hợp này, nhưng log thật thì có.</li>
<li><strong>Mật độ không bị chặn.</strong> f(x) có thể lớn tuỳ ý (thậm chí tiến về ∞ ở một điểm) mà tổng diện tích vẫn bằng 1; điều bắt buộc chỉ là f ≥ 0 và diện tích bằng 1.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<p><strong>Đo thời gian phản hồi API (p50/p95/p99).</strong> Thời gian phản hồi là biến liên tục, và dân kỹ thuật báo cáo nó bằng <em>phân vị</em> chứ không chỉ trung bình: p50 là trung vị (F = 0.5), p95 là F = 0.95, p99 là F = 0.99. Lý do: vài request cực chậm kéo trung bình lên nhưng người dùng chỉ nhớ lần chậm. Với backend cuongthai.com dùng PostgreSQL, bạn có thể tính phân vị từ log thời gian phản hồi (số giả định) bằng <code>percentile_cont(0.95) WITHIN GROUP (ORDER BY response_ms)</code>; trong Excel dùng <code>PERCENTILE.INC</code>; trong Python dùng <code>statistics.quantiles(data, n=100)</code> (trả 99 mốc cắt; p95 là phần tử thứ 95, chỉ số 94). Đó là phiên bản <em>thực nghiệm</em> của phép giải F(x) = 0.95 bạn vừa học: từ mẫu dữ liệu thay vì từ công thức.</p>
<p><strong>Đuôi chậm quyết định trải nghiệm.</strong> Khi một trang gọi nhiều dịch vụ, chỉ cần một dịch vụ rơi vào đuôi chậm là cả trang chậm; bài báo "The Tail at Scale" (Jeffrey Dean và Luiz André Barroso, Communications of the ACM, 2013) bàn đúng vấn đề này. SLO kiểu "95% request dưới 300 ms" (số giả định) chính là phát biểu P(X ≤ 300) ≥ 0.95, tức F(300) ≥ 0.95.</p>
<p><strong>Công cụ thật:</strong> Postgres <code>percentile_cont</code>, Excel <code>PERCENTILE.INC</code>, Python <code>statistics.quantiles</code>; dashboard (Grafana…) vẽ biểu đồ phân vị theo thời gian. Muốn ôn lại đạo hàm và tích phân cho vững, xem khoá <a href="/courses/math-for-ml">Toán cho ML</a> (chương 5).</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Với biến liên tục, P(X = a) = 0 nhưng X vẫn nhận giá trị a nào đó. Giải thích."</strong> Trả lời: xác suất là diện tích dưới mật độ; một điểm có bề rộng 0 nên diện tích 0. Từng điểm có xác suất 0 nhưng cả khoảng thì dương, vì ta cộng bằng tích phân, không cộng từng điểm.</li>
<li><strong>"p95 latency là gì? Khác trung bình thế nào?"</strong> Trả lời: p95 là giá trị x mà 95% request nhanh hơn hoặc bằng, tức F(x) = 0.95. Trung bình bị vài request cực chậm kéo lệch; p95/p99 mô tả trải nghiệm của đuôi.</li>
<li><strong>"PDF và CDF khác nhau, liên hệ thế nào?"</strong> Trả lời: PDF là mật độ (độ đậm xác suất, có thể &gt; 1), CDF là diện tích cộng dồn P(X ≤ x) từ 0 lên 1; f = F′ và F là tích phân của f. Muốn xác suất khoảng thì dùng F(b) − F(a).</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Thời gian xử lý X (giây) một job có mật độ f(x) = c·x(2 − x) với 0 ≤ x ≤ 2 và 0 ngoài khoảng (số giả định). <strong>Tính tay trên giấy trước:</strong> tìm c; dựng F(x); tính P(0.5 &lt; X &lt; 1.5) và P(X &gt; 1.5); tìm trung vị (gợi ý: đồ thị đối xứng quanh x = 1).</li>
<li>Chạy chương trình 09 để kiểm bằng Simpson, rồi xem phân vị 90 mà tay khó giải (phương trình bậc ba) được tìm bằng cách chia đôi.</li>
<li>Đổi mọi dấu &lt; thành ≤ trong đề rồi dự đoán đáp số mới trước khi chạy lại (dự đoán: không đổi).</li>
<li>Tự đặt một bài từ dữ liệu của chính bạn (thời gian build của đồ án SWP391 — số giả định) và tìm trung vị của nó.</li>
</ol>
<p><strong>Đạt khi:</strong> chương trình 09 in c = 0.75, P(0.5 &lt; X &lt; 1.5) = 0.6875, P(X &gt; 1.5) = 0.15625, trung vị = 1.0, phân vị 90 = 1.6084, khớp với phần tính tay của bạn (c = 0.75; F(x) = 0.75·(x² − x³/3)).</p></div>
<pre><code class="language-python">from ptich import simpson, solve_quantile

area = simpson(lambda x: x * (2 - x), 0, 2)
c = 1 / area
f = lambda x: c * x * (2 - x)
F = lambda x: 0 if x &lt; 0 else (1 if x &gt; 2 else c * (x ** 2 - x ** 3 / 3))
print("integral of x(2 - x) on [0, 2] =", round(area, 4), "; c =", round(c, 4))
print("F(1) =", round(F(1), 4), "; F(2) =", round(F(2), 4))
print("P(0.5 &lt; X &lt; 1.5) = F(1.5) - F(0.5) =", round(F(1.5) - F(0.5), 5), "; Simpson =", round(simpson(f, 0.5, 1.5), 5))
print("P(X &gt; 1.5) =", round(1 - F(1.5), 5))
print("median =", round(solve_quantile(F, 0.5, 0, 2), 4))
print("90th percentile =", round(solve_quantile(F, 0.9, 0, 2), 4))</code></pre>
<div class="out">integral of x(2 - x) on [0, 2] = 1.3333 ; c = 0.75
F(1) = 0.5 ; F(2) = 1.0
P(0.5 &lt; X &lt; 1.5) = F(1.5) - F(0.5) = 0.6875 ; Simpson = 0.6875
P(X &gt; 1.5) = 0.15625
median = 1.0
90th percentile = 1.6084</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Continuous random variable (biến ngẫu nhiên liên tục)</span><span class="v">biến nhận giá trị trong cả một khoảng số thực; thường là đại lượng đo được.</span></div>
<div class="kv"><span class="k">Probability density function — PDF (hàm mật độ xác suất)</span><span class="v">f(x) ≥ 0, diện tích dưới f bằng 1; xác suất = diện tích.</span></div>
<div class="kv"><span class="k">Cumulative distribution function — CDF (hàm phân phối tích luỹ)</span><span class="v">F(x) = P(X ≤ x), diện tích cộng dồn từ −∞ đến x.</span></div>
<div class="kv"><span class="k">Integral (tích phân) / antiderivative (nguyên hàm)</span><span class="v">cộng vô số dải diện tích mỏng; tính bằng G(b) − G(a).</span></div>
<div class="kv"><span class="k">Median (trung vị)</span><span class="v">m sao cho F(m) = 0.5, chia diện tích làm hai nửa.</span></div>
<div class="kv"><span class="k">Percentile / quantile (phân vị)</span><span class="v">x<sub>p</sub> sao cho F(x<sub>p</sub>) = p; p95 là p = 0.95.</span></div>
<div class="kv"><span class="k">Simpson's rule (quy tắc Simpson)</span><span class="v">tích phân số bằng cách ghép các parabol, hệ số 1, 4, 2, …, 4, 1.</span></div>
<div class="kv"><span class="k">Density (mật độ)</span><span class="v">xác suất trên mỗi đơn vị bề rộng; có thể lớn hơn 1, không phải xác suất.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Biến liên tục có P(X = a) = 0 với mọi a; xác suất chỉ tồn tại trên khoảng và bằng diện tích dưới mật độ f(x), nên dấu &lt; hay ≤ không còn quan trọng.</li>
<li>f là mật độ hợp lệ khi f(x) ≥ 0 và tổng diện tích bằng 1; điều kiện thứ hai là công cụ tìm hằng số c.</li>
<li>CDF F(x) = ∫ f từ −∞ đến x, gồm các mảnh "0, công thức, 1"; f = F′ và P(a &lt; X &lt; b) = F(b) − F(a).</li>
<li>"At least / greater than" dùng phần bù 1 − F(a); mật độ f(x) là độ dốc của F, không phải xác suất và có thể lớn hơn 1.</li>
<li>Phân vị x<sub>p</sub> giải F(x) = p (p là diện tích bên TRÁI); trung vị p = 0.5, p95 là p = 0.95.</li>
<li>Simpson tự viết là công cụ kiểm tích phân tay: chính xác với đa thức bậc ≤ 3 và sai số giảm ≈ 16 lần mỗi khi gấp đôi n.</li>
</ul>
<a class="link-card" href="https://en.wikipedia.org/wiki/Probability_density_function" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Wikipedia — Probability density function</span><span class="lc-sub">Định nghĩa mật độ, vì sao mật độ có thể lớn hơn 1 và P(X = a) = 0.</span></span></a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Simpson%27s_rule" target="_blank" rel="noopener"><span class="lc-ico">📐</span><span class="lc-body"><span class="lc-title">Wikipedia — Simpson's rule</span><span class="lc-sub">Quy tắc Simpson và đánh giá sai số, đối chiếu với hàm ptich.py của bài.</span></span></a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener"><span class="lc-ico">🐍</span><span class="lc-body"><span class="lc-title">Python — module statistics</span><span class="lc-sub">quantiles, median và NormalDist dùng ở các chương trình kiểm.</span></span></a>
<a class="link-card" href="/courses/math-for-ml/learn?lessonSlug=math-ml-5-5-tich-phan"><span class="lc-ico">∫</span><span class="lc-body"><span class="lc-title">Toán cho ML — Tích phân như diện tích và kỳ vọng</span><span class="lc-sub">Ôn tích phân bằng hình và code nếu mục 2b còn lạ.</span></span></a>
<a class="link-card" href="/exam?course=MAS291"><span class="lc-ico">📝</span><span class="lc-body"><span class="lc-title">Phòng thi MAS291</span><span class="lc-sub">Luyện đề PT/FE thật về PDF, CDF và phân vị.</span></span></a>
</div>
`,
    },
    {
      title: "4.5 — Mean and variance of a continuous random variable|||4.5 — Kỳ vọng và phương sai của biến liên tục",
      slug: "mas291-d4-5-ky-vong-lien-tuc",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Tính E(X), V(X) và E(h(X)) của biến liên tục bằng tích phân, hiểu vì sao đó là phép 'tổng' của Chương 3 đổi thành ∫, kiểm bằng Python.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 4 · Lesson 4.5 · Montgomery section 4.4 (mean and variance of a continuous random variable) — FLM Chapter 4 (sessions 19–26)</span>
<h2>The mean is the balance point of the density curve, the variance is the spread around it, and both are just Chapter 3's sums turned into integrals</h2>
<p class="lead">In Chapter 3 you computed an average by multiplying each value by its probability and adding up. A continuous variable has infinitely many values, but the idea is identical: multiply each value by its "density" f(x) and add, except that the adding is written as an integral. This lesson answers: how to compute E(X) and V(X) for a continuous variable, why the shortcut V(X) = E(X²) − μ² is true, how E(h(X)) (the expected value of a function of X) works, and how to check every answer with Python. By the end you can solve the exam type "given f(x), find the mean and standard deviation" without rote memorising.</p>
<div class="callout ok"><strong>This lesson covers:</strong> Montgomery &amp; Runger section <strong>4.4</strong> (Mean and Variance of a Continuous Random Variable), FLM item 4.4, <strong>Chapter 4 (sessions 19–26)</strong>, CLO4. Numbering note: on this website the lesson is numbered 4.5 (because web lesson 4.4 merges textbook sections 4.1–4.3); identify textbook sections by <em>title</em>. It builds on the discrete mean and variance in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-4-ky-vong-phuong-sai">lesson 3.4</a> and on density and CDF in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-4-pdf-cdf-lien-tuc">lesson 4.4</a> (revisit it if you forget how to check "total area = 1" and how to integrate). <strong>Not taught here:</strong> the continuous uniform distribution (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-6-deu-lien-tuc">lesson 4.6</a>), the normal distribution (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-7-chuan-di-sau">lesson 4.7</a>) and the exponential distribution (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-9-phan-phoi-mu">lesson 4.9</a>); there E(X) and V(X) come as ready-made formulas, and this lesson explains where they come from. Montgomery's notation: variance is written <strong>V(X)</strong>, standard deviation σ.</div>

<h3>0. Read the notation first</h3>
<div class="kv-grid">
<div class="kv"><span class="k">μ (read "mu")</span><span class="v">the Greek letter for the theoretical mean of X: μ = E(X). When an exam says "mean of X" it asks for μ.</span></div>
<div class="kv"><span class="k">E(X) (read "the expected value of X")</span><span class="v">the long-run average of X. E stands for Expected. In Montgomery, E(X) and μ are the same thing.</span></div>
<div class="kv"><span class="k">V(X) (read "the variance of X")</span><span class="v">measures the spread of X around μ. Its unit is the square of X's unit (X in ms gives V(X) in ms²).</span></div>
<div class="kv"><span class="k">σ (read "sigma", lowercase)</span><span class="v">the standard deviation, σ = √V(X): the square root of the variance, in the same unit as X. And σ² ("sigma squared") is exactly V(X).</span></div>
<div class="kv"><span class="k">∫ x f(x) dx</span><span class="v">read "the integral of x times f(x) with respect to x": add infinitely many thin slices, each being (value x) × (probability of a slice of width dx ≈ f(x)·dx). Like Σ x f(x) in Chapter 3.</span></div>
<div class="kv"><span class="k">h(X) (read "h of X")</span><span class="v">any function of X, e.g. h(X) = X², h(X) = 1/X, h(X) = 40 + 25X. E(h(X)) is the expected value of that new quantity.</span></div>
<div class="kv"><span class="k">x ∈ [a, b] and f(x) = 0 outside</span><span class="v">X takes values in the segment from a to b; outside it the density is 0, so the integral only runs from a to b.</span></div>
</div>

<h3>1. The mean E(X): from the sum Σ to the integral ∫</h3>
<p><strong>Recall Chapter 3.</strong> For a discrete variable, μ = Σ x · f(x): each value x contributes "x times its probability" (Σ, capital sigma, means add them all up). For a continuous variable P(X = x) = 0 (lesson 4.4), so there is no "probability of each single value" to multiply by. What replaces it is the <strong>probability of a thin slice</strong>: a slice of width dx around x has probability about f(x) · dx. Do the same thing as before: multiply the value x by the probability of its slice and add all the slices. Adding infinitely many thin slices is exactly what an integral does.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Cut the range into n bins</span><span class="lz-d">Each bin is represented by one value x (its midpoint) and has probability p = F(b) − F(a).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Treat it as discrete</span><span class="lz-d">Compute μ ≈ Σ x · p as in Chapter 3. Few bins is rough, many bins is smooth.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Let n → ∞</span><span class="lz-d">Bins shrink to dx, p becomes f(x)·dx, and the sum Σ becomes the integral ∫.</span></div>
<div class="lz-step"><span class="lz-k">Result</span><span class="lz-t">μ = ∫ x f(x) dx</span><span class="lz-d">The same "weighted average" idea, only the adding tool changes.</span></div>
</div>
<p>Watch it happen. Take the density f(x) = x/2 on the interval [0, 2] (CDF F(x) = x²/4; check: total area = 2 · 1 / 2 = 1, a triangle with base 2 and height 1). The program cuts [0, 2] into n bins and computes the mean, E(X²) and the variance as if the variable were <em>discrete</em>:</p>
<pre><code class="language-python"># Từ tổng Σ (rời rạc) sang tích phân ∫ (liên tục) / from the sum Σ to the integral ∫
# Mật độ f(x) = x/2 trên [0, 2]; CDF F(x) = x^2/4 / density f(x) = x/2 on [0, 2]; CDF F(x) = x^2/4
def F(x):
    return x * x / 4

print("Cut [0, 2] into n equal bins, treat X as DISCRETE at the bin midpoint")
print("n      E(X)     E(X^2)   V(X)")
for n in (2, 4, 10, 100, 1000):
    w = 2 / n
    e1 = e2 = 0.0
    for i in range(n):
        a, b = i * w, (i + 1) * w
        mid = (a + b) / 2
        p = F(b) - F(a)          # xác suất của ngăn / probability of the bin
        e1 += mid * p             # Σ x · f(x), đúng công thức rời rạc / the discrete formula
        e2 += mid * mid * p
    print(f"{n:&lt;6} {e1:.4f}   {e2:.4f}   {e2 - e1 * e1:.4f}")
print("exact: E(X) = 4/3 =", round(4 / 3, 4), "; E(X^2) = 2 ; V(X) = 2/9 =", round(2 / 9, 4))</code></pre>
<div class="out">Cut [0, 2] into n equal bins, treat X as DISCRETE at the bin midpoint
n      E(X)     E(X^2)   V(X)
2      1.2500   1.7500   0.1875
4      1.3125   1.9375   0.2148
10     1.3300   1.9900   0.2211
100    1.3333   1.9999   0.2222
1000   1.3333   2.0000   0.2222
exact: E(X) = 4/3 = 1.3333 ; E(X^2) = 2 ; V(X) = 2/9 = 0.2222</div>
<p>With n = 2 we get 1.2500, with n = 100 already 1.3333, and larger n sticks to 4/3 = 1.3333. That is exactly the value the integral will give below. The E(X²) and V(X) columns also converge to 2 and 2/9 = 0.2222: the variance is just the average of another quantity, so the same mechanism applies.</p>
<div class="formula"><span class="lbl">Mean of a continuous variable (Montgomery 4.4)</span>μ = E(X) = ∫<sub>−∞</sub><sup>+∞</sup> x · f(x) dx<br>(in practice integrate only over the segment [a, b] where f(x) &gt; 0)</div>
<ul>
<li><strong>x</strong>: a value X can take (a point on the horizontal axis).</li>
<li><strong>f(x)</strong>: the density (PDF) of X: nonnegative, total area 1. It plays the role of the "weight", like f(x) in Chapter 3.</li>
<li><strong>x · f(x) dx</strong>: the contribution of the thin slice around x to the average.</li>
<li><strong>∫ from −∞ to +∞</strong>: add every slice; since f = 0 outside [a, b], only ∫ from a to b remains.</li>
<li><strong>Conditions:</strong> f(x) must be a valid density (if the exam has a constant c, find c first from "total area = 1" as in lesson 4.4), and the integral must converge (give a finite number; see ★ at the end).</li>
</ul>
<p><strong>Intuition 1 — balance point.</strong> Picture a ruler of length 2 covered in fine powder, thickness f(x) = x/2 at position x (the further right, the thicker). Where must your finger go for the ruler to balance? Not in the middle (x = 1), because the right side is heavier; the finger shifts right, to exactly μ = 4/3. Balance means "left moment equals right moment": ∫ (x − μ) · f(x) dx = 0. The 🐍 section below prints both sides equal.</p>
<p><strong>Intuition 2 — long-run average.</strong> Measure X many times and average the results: the average approaches μ (the law of large numbers, as in lesson 3.4); the simulation below shows it.</p>
<p><strong>Everyday analogy.</strong> The time you wait for the dorm elevator, or the response time of an API on cuongthai.com (assumed numbers): every measurement gives a different number. The "average" a dashboard shows estimates E(X); E(X) is the number the dashboard would settle on if you measured forever.</p>
<p><strong>What if…?</strong> (1) Shift the whole distribution right by 10 and μ also increases by 10. (2) If f is symmetric about a point, μ sits exactly at that point (examples 2 and 4 use this). (3) μ is <em>not</em> necessarily the "most common value" (the peak of f), nor the median: for f(x) = x/2 the median is √2 = 1.4142 while μ = 1.3333, because the tail stretching to the left pulls μ to the left of the median. (4) μ always lies inside [a, b], being an average of values in the segment: if you compute a μ outside the segment, it is certainly wrong.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — using the midpoint as the mean.</strong> For the segment [0, 2], many students answer μ = 1 (the midpoint) at once. That is correct only when f is <em>symmetric</em> (like the uniform distribution of lesson 4.6). A density that slopes upward like f(x) = x/2 pulls μ toward the thicker side. FE questions often give a sloping f to catch this, and the distractor is usually the midpoint itself.</p></div>

<h3>2. The variance V(X): "average squared deviation" and the shortcut</h3>
<p><strong>The idea.</strong> The mean alone is not enough: two APIs both average 200 ms, one always responds in 195–205 ms, the other sometimes in 20 ms and sometimes in 900 ms. We need one number that measures "how spread out". The natural attempt: take the deviation (X − μ) and average it; but left and right deviations cancel (the average of X − μ is always 0, exactly the "balance" above). So we <strong>square first</strong>: (X − μ)² is nonnegative and punishes values far away. The variance is the expected value of that quantity.</p>
<div class="formula"><span class="lbl">Variance and standard deviation (Montgomery 4.4)</span>definition: V(X) = σ² = ∫ (x − μ)² · f(x) dx<br>shortcut: V(X) = ∫ x² · f(x) dx − μ² = E(X²) − μ²<br>standard deviation: σ = √V(X)</div>
<ul>
<li><strong>(x − μ)²</strong>: the squared distance from x to the mean; always ≥ 0.</li>
<li><strong>E(X²) = ∫ x² f(x) dx</strong>: the "average of the squares" (not the square of the average). This is the quantity you actually integrate.</li>
<li><strong>μ²</strong>: the square of the mean, i.e. [E(X)]². The numbers E(X²) and [E(X)]² are <em>different</em>, and their difference is exactly V(X).</li>
<li><strong>σ</strong>: brings the variance back to X's own unit so it can be interpreted ("typical deviation").</li>
<li><strong>Conditions:</strong> f valid and the integrals convergent. The shortcut is always true when E(X) and E(X²) exist.</li>
</ul>
<p><strong>Why the shortcut is true</strong> (derived step by step, not memorised). Expand (x − μ)² = x² − 2μx + μ², integrate each term against f(x), and remember μ is a constant and ∫ f(x) dx = 1:</p>
<div class="formula"><span class="lbl">Deriving the shortcut</span>V(X) = ∫ x² f dx − 2μ · ∫ x f dx + μ² · ∫ f dx<br>= E(X²) − 2μ · μ + μ² · 1<br>= E(X²) − 2μ² + μ² = E(X²) − μ²</div>
<p>A useful consequence for self-checking: since V(X) ≥ 0 (it is an average of nonnegative numbers), <strong>E(X²) ≥ μ² always</strong>. If you compute an E(X²) smaller than μ², there is definitely a mistake. And V(X) = 0 only when X is almost always exactly μ (no "spread" left).</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Discrete (lesson 3.4)</span><span class="lz-v">μ = Σ x f(x) · V(X) = Σ (x − μ)² f(x) = Σ x² f(x) − μ² · f(x) is the probability of each value</span></div>
<div class="lz-layer"><span class="lz-k">Continuous (this lesson)</span><span class="lz-v">μ = ∫ x f(x) dx · V(X) = ∫ (x − μ)² f(x) dx = ∫ x² f(x) dx − μ² · f(x) is a density, f(x)·dx is the probability of a thin slice</span></div>
<div class="lz-layer"><span class="lz-k">Translation rule</span><span class="lz-v">Σ ⟷ ∫ · f(x) ⟷ f(x) dx · every property (linearity of E, V ≥ 0, the shortcut) carries over unchanged</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting to square μ, or confusing E(X²) with μ².</strong> Three common mistakes: (1) V = E(X²) − μ (subtracting μ instead of μ²); (2) V = E(X²) (forgetting to subtract); (3) treating E(X²) = [E(X)]². Example: given E(X) = 7 and E(X²) = 50, find V(X): the correct value is 50 − 7² = 1; 43 (= 50 − 7) is mistake (1), 50 is mistake (2), 0 is mistake (3). Always write V = E(X²) − μ², and <em>remember to square</em> μ.</p></div>

<h3>3. E(h(X)): the expected value of a function of X, and linear transformations</h3>
<p>Often you need: "the cost of a job is C = 40 + 25X", "the magnitude |X|", "the reciprocal 1/X". You want the average of h(X), not h(the average of X). Conveniently, <strong>you do not need the distribution of h(X)</strong>; just insert h(x) into the integral:</p>
<div class="formula"><span class="lbl">Expected value of a function h(X) (Montgomery 4.4)</span>E(h(X)) = ∫ h(x) · f(x) dx</div>
<ul>
<li><strong>h(x)</strong>: the rule turning x into a new value (square, reciprocal, cost…).</li>
<li><strong>f(x)</strong>: still the density of X (unchanged!). The weight is still the probability of x; only the thing being averaged is h(x).</li>
<li>Two cases you have already met: h(x) = x gives μ; h(x) = x² gives E(X²) (that is why E(X²) is computed as ∫ x² f dx).</li>
<li><strong>Conditions:</strong> the integral converges; and if h has a "kink" like |x|, split the integral at the kink (example 4).</li>
</ul>
<p>For linear h there are two shortcut rules (they follow from the properties of the integral; true for discrete and continuous alike):</p>
<div class="formula"><span class="lbl">Linear transformation (a, b are constants)</span>E(aX + b) = a · E(X) + b<br>V(aX + b) = a² · V(X)</div>
<ul>
<li><strong>b (shift)</strong>: adding b to every value shifts the mean by b but leaves the spread unchanged, so b does not appear in V.</li>
<li><strong>a (scaling)</strong>: multiplying by a multiplies the mean by a; the deviation is multiplied by |a| so the variance is multiplied by a² (V is a square). Changing the unit from seconds to ms (a = 1000) multiplies V by 1,000,000.</li>
<li><strong>Only for h(x) = ax + b.</strong> For nonlinear h there is <em>no</em> shortcut: E(X²) ≠ [E(X)]² and E(1/X) ≠ 1/E(X) (example 3 gives concrete numbers).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — moving the function outside the expectation.</strong> E(h(X)) = h(E(X)) is true only for linear h (h(x) = ax + b). For X², 1/X, √X, |X|… it is false. The opposite slip: V(3X − 2) = 3V(X) − 2 is wrong; the correct value is 9V(X) (drop the −2, square the 3).</p></div>
<p><strong>Symmetry shortcut.</strong> If f(x) is symmetric about a point c (the graph mirrors across x = c) then μ = c with no integration. For example f(x) = c·x(4 − x) on [0, 4] is symmetric about 2, so μ = 2. On a symmetric interval [−L, L], x · f(x) is an odd function so its integral is 0; <em>but</em> x² · f(x) is even so E(X²) does not vanish. Hence E(X) = 0 with V(X) &gt; 0 is perfectly normal (example 4).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Check f is valid</span><span class="lz-d">f ≥ 0 and area = 1; if there is a c, solve for c first.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">μ = ∫ x f dx</span><span class="lz-d">Or use symmetry. Check μ lies in [a, b].</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">E(X²) = ∫ x² f dx</span><span class="lz-d">One more integral, same limits.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">V = E(X²) − μ²</span><span class="lz-d">Must be ≥ 0. Then σ = √V if the question asks for the standard deviation.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">A function of X?</span><span class="lz-d">Linear: use a·μ + b and a²V. Nonlinear: integrate h(x)·f(x).</span></div>
</div>

<h3>✍ Worked examples by hand</h3>
<p><strong>Integration tip that is enough:</strong> ∫ x<sup>n</sup> dx = x<sup>n+1</sup>/(n + 1), then upper limit minus lower limit (revised in lesson 4.4, section 2b; for deeper revision: the Math for ML course <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-5-5-tich-phan">lesson 5.5 — Integrals as area and expectation</a>).</p>

<h4>Example 1 — upward-sloping density (easy)</h4>
<p><strong>Problem:</strong> X has density f(x) = x/2 for 0 ≤ x ≤ 2 and f(x) = 0 elsewhere. Find E(X), V(X), σ. <em>Keywords in the question:</em> "mean" / "expected value" = E(X); "variance" = V(X); "standard deviation" = σ.</p>
<p><strong>Recognise:</strong> f is given, asking for the mean and spread ⇒ use μ = ∫ x f dx and V = E(X²) − μ².</p>
<ul>
<li>Check f is valid: ∫<sub>0</sub><sup>2</sup> x/2 dx = [x²/4]<sub>0</sub><sup>2</sup> = 4/4 − 0 = 1 ✓</li>
<li>μ = ∫<sub>0</sub><sup>2</sup> x · (x/2) dx = ∫<sub>0</sub><sup>2</sup> x²/2 dx = [x³/6]<sub>0</sub><sup>2</sup> = 8/6 = 4/3 ≈ <strong>1.3333</strong></li>
<li>E(X²) = ∫<sub>0</sub><sup>2</sup> x² · (x/2) dx = ∫<sub>0</sub><sup>2</sup> x³/2 dx = [x⁴/8]<sub>0</sub><sup>2</sup> = 16/8 = <strong>2</strong></li>
<li>V(X) = E(X²) − μ² = 2 − (4/3)² = 2 − 16/9 = 2/9 ≈ <strong>0.2222</strong></li>
<li>σ = √(2/9) ≈ <strong>0.4714</strong></li>
</ul>
<p><strong>Conclusion:</strong> X averages 1.3333 with a typical deviation of 0.4714. Since μ = 1.3333 &lt; 1.4142 (the median), P(X &gt; μ) = 1 − F(4/3) = 1 − (4/3)²/4 = 1 − 4/9 = 5/9 ≈ 0.5556, more than half (matching the intuition that the mass piles up on the right). Check with the hand-written Simpson rule and exact fractions:</p>
<pre><code class="language-python">from fractions import Fraction as Fr
import math

def simpson(g, a, b, n=1000):
    # tích phân số Simpson, n chẵn / Simpson's rule, n even
    h = (b - a) / n
    s = g(a) + g(b)
    for i in range(1, n):
        s += g(a + i * h) * (4 if i % 2 else 2)
    return s * h / 3

f = lambda x: x / 2          # mật độ trên [0, 2] / density on [0, 2]
print("area  =", round(simpson(f, 0, 2), 4))
mu = simpson(lambda x: x * f(x), 0, 2)
ex2 = simpson(lambda x: x * x * f(x), 0, 2)
var = ex2 - mu ** 2
print("E(X)   =", round(mu, 4))
print("E(X^2) =", round(ex2, 4))
print("V(X)   =", round(var, 4))
print("sigma  =", round(math.sqrt(var), 4))
# kiểm bằng phân số đúng: ∫ x^2/2 dx = x^3/6 ; ∫ x^3/2 dx = x^4/8 / exact fractions
e1 = Fr(2 ** 3, 6)
e2 = Fr(2 ** 4, 8)
print("exact E(X) =", e1, " E(X^2) =", e2, " V(X) =", e2 - e1 ** 2)
print("P(X &gt; mu) =", round(1 - mu ** 2 / 4, 4))</code></pre>
<div class="out">area  = 1.0
E(X)   = 1.3333
E(X^2) = 2.0
V(X)   = 0.2222
sigma  = 0.4714
exact E(X) = 4/3  E(X^2) = 2  V(X) = 2/9
P(X &gt; mu) = 0.5556</div>

<h4>Example 2 — find the constant c, then E and V (medium)</h4>
<p><strong>Problem:</strong> X has density f(x) = c · x(4 − x) for 0 ≤ x ≤ 4 and 0 elsewhere. Determine c, then find E(X), V(X), σ and P(|X − μ| &lt; σ) (the probability that X is within one standard deviation of μ).</p>
<p><strong>Recognise:</strong> "determine the value of c" ⇒ use "area = 1" (lesson 4.4); then E and V as in example 1.</p>
<ul>
<li>∫<sub>0</sub><sup>4</sup> x(4 − x) dx = [2x² − x³/3]<sub>0</sub><sup>4</sup> = 32 − 64/3 = 32/3. Set c · 32/3 = 1 ⇒ c = 3/32 ≈ 0.0938 (positive so f ≥ 0 ✓)</li>
<li>μ: f is symmetric about x = 2 ⇒ μ = <strong>2</strong>. Check by integral: (3/32) · ∫(4x² − x³) dx = (3/32) · [4x³/3 − x⁴/4]<sub>0</sub><sup>4</sup> = (3/32) · (256/3 − 64) = (3/32) · (64/3) = 2 ✓</li>
<li>E(X²) = (3/32) · ∫<sub>0</sub><sup>4</sup> (4x³ − x⁴) dx = (3/32) · [x⁴ − x⁵/5]<sub>0</sub><sup>4</sup> = (3/32) · (256 − 204.8) = (3/32) · 51.2 = <strong>4.8</strong></li>
<li>V(X) = 4.8 − 2² = <strong>0.8</strong>, σ = √0.8 ≈ <strong>0.8944</strong></li>
<li>μ − σ = 1.1056 and μ + σ = 2.8944. With F(x) = (3/32)(2x² − x³/3): F(2.8944) − F(1.1056) ≈ 0.8130 − 0.1870 ≈ <strong>0.6261</strong></li>
</ul>
<p><strong>Conclusion:</strong> c = 3/32, μ = 2, V = 0.8, σ = 0.8944; about 62.61% of the values lie within μ ± σ. Run the check:</p>
<pre><code class="language-python">import math

def simpson(g, a, b, n=2000):
    h = (b - a) / n
    s = g(a) + g(b)
    for i in range(1, n):
        s += g(a + i * h) * (4 if i % 2 else 2)
    return s * h / 3

# f(x) = c·x(4 - x) trên [0, 4]; bước 1: tìm c / step 1: find c
area = simpson(lambda x: x * (4 - x), 0, 4)
c = 1 / area
print("integral of x(4-x) on [0,4] =", round(area, 4), "= 32/3")
print("c =", round(c, 4), "= 3/32 =", round(3 / 32, 4))
f = lambda x: c * x * (4 - x)
mu = simpson(lambda x: x * f(x), 0, 4)
ex2 = simpson(lambda x: x * x * f(x), 0, 4)
var = ex2 - mu ** 2
sd = math.sqrt(var)
print("E(X) =", round(mu, 4), "(midpoint of [0,4], f is symmetric)")
print("E(X^2) =", round(ex2, 4))
print("V(X) =", round(var, 4))
print("sigma =", round(sd, 4))
# CDF: F(x) = c·(2x^2 - x^3/3)
F = lambda x: c * (2 * x ** 2 - x ** 3 / 3)
lo, hi = mu - sd, mu + sd
print("mu - sigma =", round(lo, 4), "; mu + sigma =", round(hi, 4))
print("P(|X - mu| &lt; sigma) =", round(F(hi) - F(lo), 4))</code></pre>
<div class="out">integral of x(4-x) on [0,4] = 10.6667 = 32/3
c = 0.0938 = 3/32 = 0.0938
E(X) = 2.0 (midpoint of [0,4], f is symmetric)
E(X^2) = 4.8
V(X) = 0.8
sigma = 0.8944
mu - sigma = 1.1056 ; mu + sigma = 2.8944
P(|X - mu| &lt; sigma) = 0.6261</div>
<p>(The number 0.6261 is a reference point for when you study the normal distribution in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-7-chuan-di-sau">lesson 4.7</a>: every distribution has its own "percentage within ±σ".)</p>

<h4>Example 3 — E(h(X)): square, reciprocal and cost (harder)</h4>
<p><strong>Problem:</strong> The running time of a job (minutes) has density f(x) = 3x²/8 for 0 ≤ x ≤ 2 (made-up numbers for the example). Find E(X), V(X), E(1/X). The running cost is C = 40 + 25X (thousand VND). Find E(C), V(C), σ<sub>C</sub>. <em>Keyword:</em> "expected cost" = E(h(X)).</p>
<ul>
<li>Check: ∫<sub>0</sub><sup>2</sup> 3x²/8 dx = [x³/8]<sub>0</sub><sup>2</sup> = 1 ✓</li>
<li>μ = ∫ x · 3x²/8 dx = (3/8) · [x⁴/4]<sub>0</sub><sup>2</sup> = (3/8) · 4 = <strong>1.5</strong></li>
<li>E(X²) = (3/8) · ∫ x⁴ dx = (3/8) · [x⁵/5]<sub>0</sub><sup>2</sup> = (3/8) · 32/5 = 12/5 = <strong>2.4</strong>; V = 2.4 − 1.5² = 2.4 − 2.25 = <strong>0.15</strong></li>
<li>E(1/X) = ∫ (1/x) · 3x²/8 dx = ∫ 3x/8 dx = [3x²/16]<sub>0</sub><sup>2</sup> = 12/16 = <strong>0.75</strong>. Simplify (1/x) · x² = x before integrating. Compare: 1/E(X) = 1/1.5 ≈ 0.6667 ≠ 0.75</li>
<li>Linear: E(C) = 40 + 25 · 1.5 = <strong>77.5</strong>; V(C) = 25² · 0.15 = 625 · 0.15 = <strong>93.75</strong>; σ<sub>C</sub> = 25 · √0.15 ≈ <strong>9.6825</strong> (the standard deviation is multiplied by |a| = 25; the 40 has no effect)</li>
</ul>
<p><strong>Conclusion:</strong> each job costs 77.5 thousand VND on average, with a standard deviation of 9.6825. Remember: E(1/X) = 0.75, not 0.6667; a nonlinear function cannot "pass through" the expectation. Python computes the cost both ways (direct integral and the shortcut rules) so you see them agree:</p>
<pre><code class="language-python">def simpson(g, a, b, n=2000):
    h = (b - a) / n
    s = g(a) + g(b)
    for i in range(1, n):
        s += g(a + i * h) * (4 if i % 2 else 2)
    return s * h / 3

f = lambda x: 3 * x * x / 8      # mật độ trên [0, 2] / density on [0, 2]
E = lambda h: simpson(lambda x: h(x) * f(x), 0, 2)   # E(h(X)) = ∫ h(x) f(x) dx
mu = E(lambda x: x)
ex2 = E(lambda x: x * x)
var = ex2 - mu ** 2
print("E(X) =", round(mu, 4), " E(X^2) =", round(ex2, 4), " V(X) =", round(var, 4))
print("[E(X)]^2 =", round(mu ** 2, 4), " (NOT equal to E(X^2))")
# (1/x) · 3x^2/8 = 3x/8: rút gọn trước để không chia cho 0 tại x = 0 / simplify first to avoid 1/0 at x = 0
print("E(1/X) =", round(simpson(lambda x: 3 * x / 8, 0, 2), 4), " but 1/E(X) =", round(1 / mu, 4))
print("--- cost C = 40 + 25X ---")
ec = E(lambda x: 40 + 25 * x)
print("E(C) by integral =", round(ec, 4), "; by rule 40 + 25*E(X) =", round(40 + 25 * mu, 4))
vc = E(lambda x: (40 + 25 * x - ec) ** 2)
print("V(C) by integral =", round(vc, 4), "; by rule 25^2*V(X) =", round(625 * var, 4))
print("sd(C) =", round(vc ** 0.5, 4), "; 25*sigma =", round(25 * var ** 0.5, 4))</code></pre>
<div class="out">E(X) = 1.5  E(X^2) = 2.4  V(X) = 0.15
[E(X)]^2 = 2.25  (NOT equal to E(X^2))
E(1/X) = 0.75  but 1/E(X) = 0.6667
--- cost C = 40 + 25X ---
E(C) by integral = 77.5 ; by rule 40 + 25*E(X) = 77.5
V(C) by integral = 93.75 ; by rule 25^2*V(X) = 93.75
sd(C) = 9.6825 ; 25*sigma = 9.6825</div>

<h4>Example 4 — symmetric interval, E(X) = 0 but V(X) &gt; 0, and E(|X|) (FE level)</h4>
<p><strong>Problem:</strong> X has density f(x) = 1.5x² for −1 ≤ x ≤ 1. Find E(X), V(X) and E(|X|).</p>
<ul>
<li>Check: ∫<sub>−1</sub><sup>1</sup> 1.5x² dx = [0.5x³]<sub>−1</sub><sup>1</sup> = 0.5 − (−0.5) = 1 ✓</li>
<li>μ = ∫<sub>−1</sub><sup>1</sup> 1.5x³ dx = [0.375x⁴]<sub>−1</sub><sup>1</sup> = 0.375 − 0.375 = <strong>0</strong> (x · f(x) is an odd function on a symmetric interval; the two halves cancel)</li>
<li>E(X²) = ∫<sub>−1</sub><sup>1</sup> 1.5x⁴ dx = [0.3x⁵]<sub>−1</sub><sup>1</sup> = 0.3 − (−0.3) = <strong>0.6</strong></li>
<li>V(X) = E(X²) − μ² = 0.6 − 0 = <strong>0.6</strong> (nonzero even though μ = 0)</li>
<li>E(|X|): |x| = −x when x &lt; 0 and = x when x ≥ 0, so split at 0: E(|X|) = ∫<sub>−1</sub><sup>0</sup> (−x) · 1.5x² dx + ∫<sub>0</sub><sup>1</sup> x · 1.5x² dx = 0.375 + 0.375 = <strong>0.75</strong></li>
</ul>
<p><strong>Conclusion:</strong> the mean is 0 but X is typically about 0.75 away from 0. If you integrate x f(x) over [0, 1] only you get 0.375 (half the answer); the common trap is dropping the left half. A simulation of 200000 samples (inverse CDF) shows a mean ≈ 0.0006 and a variance ≈ 0.5999:</p>
<pre><code class="language-python">import random

def simpson(g, a, b, n=2000):
    h = (b - a) / n
    s = g(a) + g(b)
    for i in range(1, n):
        s += g(a + i * h) * (4 if i % 2 else 2)
    return s * h / 3

f = lambda x: 1.5 * x * x        # mật độ trên [-1, 1] / density on [-1, 1]
print("area =", round(simpson(f, -1, 1), 4))
mu = simpson(lambda x: x * f(x), -1, 1)
ex2 = simpson(lambda x: x * x * f(x), -1, 1)
print("E(X) =", round(mu, 4), " E(X^2) =", round(ex2, 4), " V(X) =", round(ex2 - mu ** 2, 4))
# E(|X|): tách thành hai nửa / split into two halves
eabs = simpson(lambda x: -x * f(x), -1, 0) + simpson(lambda x: x * f(x), 0, 1)
print("E(|X|) =", round(eabs, 4), "(must split at 0)")
print("integral of x f(x) over [0,1] only =", round(simpson(lambda x: x * f(x), 0, 1), 4))
# mô phỏng: nghịch đảo CDF F(x) = (x^3 + 1)/2 =&gt; x = cuberoot(2u - 1)
random.seed(291)
xs = []
for _ in range(200000):
    t = 2 * random.random() - 1
    xs.append(t ** (1 / 3) if t &gt;= 0 else -((-t) ** (1 / 3)))
m = sum(xs) / len(xs)
v = sum((x - m) ** 2 for x in xs) / len(xs)
print("simulated mean =", round(m, 4), " variance =", round(v, 4))</code></pre>
<div class="out">area = 1.0
E(X) = 0.0  E(X^2) = 0.6  V(X) = 0.6
E(|X|) = 0.75 (must split at 0)
integral of x f(x) over [0,1] only = 0.375
simulated mean = 0.0006  variance = 0.5999</div>
<div class="callout ok"><strong>Quick check for densities of the form c·x<sup>k</sup> on [0, b]:</strong> μ = b · (k + 1)/(k + 2) and E(X²) = b² · (k + 1)/(k + 3). Test: f = x/2 on [0, 2] (k = 1, b = 2): μ = 2 · 2/3 = 4/3, E(X²) = 4 · 2/4 = 2 ✓. f = 3x²/8 (k = 2, b = 2): μ = 2 · 3/4 = 1.5, E(X²) = 4 · 3/5 = 2.4 ✓. It works only for this form; otherwise integrate.</div>

<h3>🐍 Check it with Python</h3>
<p>The program below gathers what you need to <em>see</em>: (A) the balance point, (B) the sample mean and sample variance approaching the theory as the number of measurements grows, (C) a character histogram of 100000 samples against the exact probability F(b) − F(a), (D) a right-skewed density (a waiting time with mean 5) to see that the mean, the median and p95 are three different things. Save it as <code>tong_hop.py</code> and run <code>python3 tong_hop.py</code> (Mac) or <code>py tong_hop.py</code> (Windows).</p>
<pre><code class="language-python">import math
import random

def simpson(g, a, b, n=2000):
    h = (b - a) / n
    s = g(a) + g(b)
    for i in range(1, n):
        s += g(a + i * h) * (4 if i % 2 else 2)
    return s * h / 3

print("=== A. Balance point: f(x) = x/2 on [0, 2] ===")
f = lambda x: x / 2
mu = simpson(lambda x: x * f(x), 0, 2)
left = simpson(lambda x: (mu - x) * f(x), 0, mu)    # kéo bên trái μ / pull left of mu
right = simpson(lambda x: (x - mu) * f(x), mu, 2)   # kéo bên phải μ / pull right of mu
print("mu =", round(mu, 4), " left pull =", round(left, 4), " right pull =", round(right, 4))
print("median is not mu: F(m) = m^2/4 = 0.5 -&gt; m =", round(math.sqrt(2), 4))

print("=== B. Law of large numbers (X = 2*sqrt(U) has density x/2) ===")
random.seed(291)
total = 0.0
total2 = 0.0
marks = (10, 100, 10000, 1000000)
for i in range(1, 1000001):
    x = 2 * math.sqrt(random.random())
    total += x
    total2 += x * x
    if i in marks:
        m = total / i
        print(f"n = {i:&lt;8} sample mean = {m:.4f}   sample variance = {total2 / i - m * m:.4f}")
print("theory: mean = 1.3333, variance = 0.2222")

print("=== C. Histogram of 100000 samples, | marks the mean ===")
random.seed(7)
N = 100000
counts = [0] * 10
for _ in range(N):
    x = 2 * math.sqrt(random.random())
    counts[min(int(x / 0.2), 9)] += 1
for k in range(10):
    a, b = 0.2 * k, 0.2 * (k + 1)
    exact = (b * b - a * a) / 4      # P(a &lt; X &lt; b) = F(b) - F(a)
    bar = "#" * round(counts[k] / N * 100)
    tag = " | mean 1.3333" if a &lt;= 4 / 3 &lt; b else ""
    print(f"{a:.1f}-{b:.1f}  {counts[k] / N:.4f} (exact {exact:.4f}) {bar}{tag}")

print("=== D. Right-skewed waiting time f(x) = (1/5)e^(-x/5), x &gt; 0 ===")
g = lambda x: math.exp(-x / 5) / 5
print("area  =", round(simpson(g, 0, 200, 20000), 4))
print("mean  =", round(simpson(lambda x: x * g(x), 0, 200, 20000), 4))
print("median = 5 ln 2  =", round(5 * math.log(2), 4))
print("p95    = 5 ln 20 =", round(5 * math.log(20), 4))
print("P(X &lt; mean) = 1 - e^-1 =", round(1 - math.exp(-1), 4))</code></pre>
<div class="out">=== A. Balance point: f(x) = x/2 on [0, 2] ===
mu = 1.3333  left pull = 0.1975  right pull = 0.1975
median is not mu: F(m) = m^2/4 = 0.5 -&gt; m = 1.4142
=== B. Law of large numbers (X = 2*sqrt(U) has density x/2) ===
n = 10       sample mean = 1.5922   sample variance = 0.0741
n = 100      sample mean = 1.3926   sample variance = 0.1959
n = 10000    sample mean = 1.3415   sample variance = 0.2220
n = 1000000  sample mean = 1.3339   sample variance = 0.2222
theory: mean = 1.3333, variance = 0.2222
=== C. Histogram of 100000 samples, | marks the mean ===
0.0-0.2  0.0102 (exact 0.0100) #
0.2-0.4  0.0302 (exact 0.0300) ###
0.4-0.6  0.0492 (exact 0.0500) #####
0.6-0.8  0.0712 (exact 0.0700) #######
0.8-1.0  0.0903 (exact 0.0900) #########
1.0-1.2  0.1106 (exact 0.1100) ###########
1.2-1.4  0.1285 (exact 0.1300) ############# | mean 1.3333
1.4-1.6  0.1509 (exact 0.1500) ###############
1.6-1.8  0.1700 (exact 0.1700) #################
1.8-2.0  0.1888 (exact 0.1900) ###################
=== D. Right-skewed waiting time f(x) = (1/5)e^(-x/5), x &gt; 0 ===
area  = 1.0
mean  = 5.0
median = 5 ln 2  = 3.4657
p95    = 5 ln 20 = 14.9787
P(X &lt; mean) = 1 - e^-1 = 0.6321</div>
<p><strong>Reading the output.</strong> (A) Both sides pull 0.1975: the ruler balances at μ = 1.3333, while the median is 1.4142, different from μ. (B) At n = 10 the sample mean 1.5922 is still far off, at n = 1,000,000 it is 1.3339, very close to 1.3333; the sample variance also goes to 0.2222 (this is the law of large numbers). (C) The right-hand bars are taller than the left-hand ones and the simulation is off from the exact probability by at most 0.002; the "mean" mark is in the bin 1.2–1.4, to the right of the midpoint 1.0 of [0, 2], just as the "balance point leans toward the thicker density" intuition says. (D) For the same variable the mean is 5.0, the median only 3.4657 and p95 reaches 14.9787: for a right-skewed variable the "mean" can mislead (see lesson <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-9-phan-phoi-mu">4.9</a> on the exponential distribution); about 63.21% of the measurements are faster than the mean.</p>

<h3>🎯 What the exam asks</h3>
<p><strong>(a) The question types for this topic in PT/FE.</strong></p>
<ul>
<li><strong>Given f(x) on a segment, find the "mean/expected value" or "variance/standard deviation"</strong>: compute ∫ x f dx, ∫ x² f dx, then V = E(X²) − μ². Keywords: "mean", "expected value", "average value of X".</li>
<li><strong>Given E(X) and E(X²), find V(X)</strong> (a very quick question): V = E(X²) − [E(X)]². Distractors: not squaring μ, forgetting to subtract, confusing with σ. A real exam once gave two numbers that make V exactly 0; this is "easy yet often wrong".</li>
<li><strong>With a constant c</strong>: solve c from "area = 1" before computing μ (see lesson 4.4).</li>
<li><strong>Linear transformation</strong>: "Find V(3X − 2)", "E(5X + 3)" ⇒ use a·μ + b and a²·V.</li>
<li><strong>True/false statements</strong>: "which statement is FALSE / NOT TRUE": statements about E(X²) ≠ [E(X)]², V ≥ 0, f(x) ≠ P(X = x).</li>
<li><strong>Named distributions (lessons 4.6, 4.9)</strong>: the exam gives the "mean/standard deviation" of a uniform or exponential; the ready-made formulas all come from the integrals of this lesson.</li>
</ul>
<p><strong>(b) 6 multiple-choice questions in the real-exam style</strong> (numbers differ from the real exam; answers checked by the Python below). Questions 1–4 share: X has density f(x) = x/8 for 0 ≤ x ≤ 4 and 0 elsewhere.</p>
<p><strong>Question 1.</strong> Find E(X). &nbsp; A. 2.0000 &nbsp; B. 2.6667 &nbsp; C. 8.0000 &nbsp; D. 0.9428</p>
<p><strong>Question 2.</strong> Find V(X). &nbsp; A. 8.0000 &nbsp; B. 5.3333 &nbsp; C. 0.8889 &nbsp; D. 0.9428</p>
<p><strong>Question 3.</strong> A continuous random variable X has E(X) = 6 and E(X²) = 40. Find V(X). &nbsp; A. 34 &nbsp; B. 4 &nbsp; C. 2 &nbsp; D. 28</p>
<p><strong>Question 4.</strong> With X from questions 1–2, let Y = 3X − 2. Find V(Y). &nbsp; A. 2.6667 &nbsp; B. 6.0000 &nbsp; C. 8.0000 &nbsp; D. 0.6667</p>
<p><strong>Question 5.</strong> X has density f(x) = c · x² for 0 ≤ x ≤ 3 and 0 elsewhere. Find E(X). &nbsp; A. 1.5000 &nbsp; B. 5.4000 &nbsp; C. 20.2500 &nbsp; D. 2.2500</p>
<p><strong>Question 6.</strong> Which statement is FALSE? &nbsp; (i) V(X) = E(X²) − [E(X)]² &nbsp; (ii) E(5X + 3) = 5E(X) + 3 &nbsp; (iii) E(X²) = [E(X)]² &nbsp; (iv) V(5X + 3) = 25V(X)</p>
<p><strong>Answers and short solutions:</strong></p>
<ul>
<li><strong>Question 1 — B (2.6667).</strong> Check ∫<sub>0</sub><sup>4</sup> x/8 dx = [x²/16] = 1 ✓. μ = ∫ x²/8 dx = [x³/24]<sub>0</sub><sup>4</sup> = 64/24 = 8/3 ≈ 2.6667. <em>Wrong A (2.0000)</em>: the midpoint of [0, 4], correct only when f is symmetric; this density slopes upward so μ is to the right of the midpoint. <em>Wrong C (8.0000)</em>: that is E(X²), one x too many in the integral. <em>Wrong D</em>: that is σ.</li>
<li><strong>Question 2 — C (0.8889).</strong> E(X²) = ∫ x³/8 dx = [x⁴/32]<sub>0</sub><sup>4</sup> = 256/32 = 8; V = 8 − (8/3)² = 8 − 64/9 = 8/9 ≈ 0.8889. <em>Wrong A</em>: forgot to subtract μ². <em>Wrong B (5.3333)</em>: subtracted μ instead of μ² (8 − 2.6667). <em>Wrong D</em>: σ = √0.8889 = 0.9428; the question asks for V, not the standard deviation.</li>
<li><strong>Question 3 — B (4).</strong> V = 40 − 6² = 40 − 36 = 4. <em>Wrong A (34)</em>: 40 − 6 (no squaring). <em>Wrong C (2)</em>: that is σ = √4. <em>Wrong D (28)</em>: 40 − 2 · 6, confused with the expansion of (x − μ)².</li>
<li><strong>Question 4 — C (8.0000).</strong> V(3X − 2) = 3² · V(X) = 9 · 8/9 = 8. <em>Wrong A (2.6667)</em>: multiplied by 3 instead of 3². <em>Wrong B (6.0000)</em>: 9V − 2, thinking the constant −2 also "goes into" the variance. <em>Wrong D (0.6667)</em>: 3V − 2, both mistakes at once.</li>
<li><strong>Question 5 — D (2.2500).</strong> ∫<sub>0</sub><sup>3</sup> x² dx = 9 ⇒ c = 1/9. μ = (1/9) ∫ x³ dx = (1/9) · 81/4 = 2.25. (Or the shortcut: k = 2, b = 3 ⇒ 3 · 3/4 = 2.25.) <em>Wrong A</em>: the midpoint 1.5. <em>Wrong B (5.4)</em>: that is E(X²). <em>Wrong C (20.25)</em>: forgot to find c (computing ∫ x · x² dx = 81/4).</li>
<li><strong>Question 6 — (iii).</strong> E(X²) = [E(X)]² is false (their difference is V(X) &gt; 0; in questions 1–2, E(X²) = 8 while [E(X)]² = 7.1111). Statements (i), (ii), (iv) are all true. <em>Why the distractor is tempting:</em> many students believe V(5X + 3) = 5V(X) + 3 and so think (iv) is the false one; in fact (iv) is true because V squares the coefficient and drops the constant.</li>
</ul>
<pre><code class="language-python">import math

def simpson(g, a, b, n=2000):
    h = (b - a) / n
    s = g(a) + g(b)
    for i in range(1, n):
        s += g(a + i * h) * (4 if i % 2 else 2)
    return s * h / 3

# Câu 1-4: f(x) = x/8 trên [0, 4] / Q1-Q4: f(x) = x/8 on [0, 4]
f = lambda x: x / 8
mu = simpson(lambda x: x * f(x), 0, 4)
ex2 = simpson(lambda x: x * x * f(x), 0, 4)
var = ex2 - mu ** 2
print("area =", round(simpson(f, 0, 4), 4))
print("Q1: E(X) =", round(mu, 4), "| distractors: midpoint", 4 / 2, "; E(X^2) =", round(ex2, 4), "; sigma =", round(math.sqrt(var), 4))
print("Q2: V(X) =", round(var, 4), "| distractors: E(X^2) =", round(ex2, 4), "; E(X^2) - mu =", round(ex2 - mu, 4), "; sigma =", round(math.sqrt(var), 4))
print("Q3: V = 40 - 6^2 =", 40 - 6 ** 2, "| distractors: 40 - 6 =", 40 - 6, "; sigma =", math.sqrt(40 - 36), "; 40 - 2*6 =", 40 - 12)
print("Q4: V(3X - 2) =", round(9 * var, 4), "| distractors: 3V =", round(3 * var, 4), "; 9V - 2 =", round(9 * var - 2, 4), "; 3V - 2 =", round(3 * var - 2, 4))
# Câu 5: f(x) = c x^2 trên [0, 3] / Q5: f(x) = c x^2 on [0, 3]
c = 1 / simpson(lambda x: x * x, 0, 3)
mu5 = simpson(lambda x: x * c * x * x, 0, 3)
e2 = simpson(lambda x: x * x * c * x * x, 0, 3)
print("Q5: c =", round(c, 4), "(=1/9) ; E(X) =", round(mu5, 4), "| distractors: midpoint", 1.5, "; E(X^2) =", round(e2, 4), "; without c:", round(simpson(lambda x: x ** 3, 0, 3), 4))
# Câu 6: E(X^2) khác [E(X)]^2 / Q6: E(X^2) differs from [E(X)]^2
print("Q6: E(X^2) =", round(ex2, 4), " [E(X)]^2 =", round(mu ** 2, 4), " -&gt; statement (iii) is FALSE")
# Ví dụ trong khung bẫy: E(X) = 7, E(X^2) = 50 / the example in the trap box
print("Trap box: V = 50 - 7^2 =", 50 - 7 ** 2, "| mistakes: 50 - 7 =", 50 - 7, "; 50 ; 7^2 - 7^2 =", 7 ** 2 - 7 ** 2)</code></pre>
<div class="out">area = 1.0
Q1: E(X) = 2.6667 | distractors: midpoint 2.0 ; E(X^2) = 8.0 ; sigma = 0.9428
Q2: V(X) = 0.8889 | distractors: E(X^2) = 8.0 ; E(X^2) - mu = 5.3333 ; sigma = 0.9428
Q3: V = 40 - 6^2 = 4 | distractors: 40 - 6 = 34 ; sigma = 2.0 ; 40 - 2*6 = 28
Q4: V(3X - 2) = 8.0 | distractors: 3V = 2.6667 ; 9V - 2 = 6.0 ; 3V - 2 = 0.6667
Q5: c = 0.1111 (=1/9) ; E(X) = 2.25 | distractors: midpoint 1.5 ; E(X^2) = 5.4 ; without c: 20.25
Q6: E(X^2) = 8.0  [E(X)]^2 = 7.1111  -&gt; statement (iii) is FALSE
Trap box: V = 50 - 7^2 = 1 | mistakes: 50 - 7 = 43 ; 50 ; 7^2 - 7^2 = 0</div>
<p><strong>(c) Speed tips and self-checks.</strong></p>
<ul>
<li>μ must lie inside [a, b]. A density sloping upward (f growing) ⇒ μ above the midpoint; sloping downward ⇒ below; symmetric ⇒ exactly the centre.</li>
<li>V(X) ≥ 0 and E(X²) ≥ μ²: a negative variance is certainly wrong. σ has the same unit as X, V has the squared unit.</li>
<li>With a c ⇒ do c first. Polynomials ⇒ ∫ x<sup>n</sup> = x<sup>n+1</sup>/(n + 1). Form c·x<sup>k</sup> on [0, b] ⇒ use the shortcut μ = b(k + 1)/(k + 2).</li>
<li>A question giving E(X) and E(X²) ⇒ a single subtraction, no more integrating. The four options usually match four familiar mistakes, so read carefully whether the question asks for V, σ or E(X²).</li>
</ul>
<p><strong>(d) Common traps.</strong> Not squaring μ; confusing V with σ; using the midpoint as μ; E(h(X)) ≠ h(E(X)) for nonlinear h; not splitting the integral at a kink (|x|); forgetting to find c; wrong limits (the exam gives f only on [0, 2] and you integrate over [0, ∞)).</p>

<h3>How it works at a company</h3>
<p><strong>API response time.</strong> Monitoring dashboards (Grafana, CloudWatch, Datadog…) often show "average latency". That estimates E(X). But response times are right-skewed (part D above): a few very slow requests pull the average up, while a typical user sees something faster than the average. That is why professionals also look at <strong>p95/p99</strong> (the 95th/99th percentile) and the deviation σ: for example an average of 120 ms with σ = 40 ms (assumed numbers) shows the fluctuation; a p99 of 800 ms shows the ugly tail. To compute them: Excel <code>=AVERAGE()</code>, <code>=STDEV.S()</code>, <code>=PERCENTILE.INC()</code>; SQL <code>AVG()</code>, <code>STDDEV()</code>, <code>PERCENTILE_CONT(0.95) WITHIN GROUP (ORDER BY ms)</code> (PostgreSQL); Python <code>statistics.mean/stdev/quantiles</code>.</p>
<p><strong>Estimating cloud cost.</strong> If a job runs X minutes and is billed C = 40 + 25X (a start-up fee plus a per-minute fee; assumed numbers, as in example 3), then the average cost per job is E(C) = 40 + 25μ and its variability is 25σ. Being linear, it can be computed with the shortcut; if the fee grows with X² (nonlinear) you must integrate h(x)·f(x) or simulate.</p>
<p><strong>Attacker's angle / a real incident.</strong> The "average" performance of a data structure can be pushed to the worst case by an attacker. In December 2011, at the 28th Chaos Communication Congress (28C3), Alexander Klink and Julian Wälde presented a denial-of-service attack by "hash collisions" against many web platforms: a hash table inserts elements very fast <em>on average</em>, but the attacker sends keys chosen to land in the same bucket, so each request costs enormous time. The lesson for you: an "average" describes ordinary users and does not protect you from inputs chosen by an adversary. Limits on body size, timeouts and rate limits are ways to defend.</p>
<p><strong>A look at cuongthai.com (assumed numbers):</strong> suppose a lesson page loads in 300 ms on average with σ = 120 ms. If you compress images so that every load is 50 ms faster, E(X) drops by 50 while σ stays the same (V(X − 50) = V(X)); if you switch the unit to seconds (a = 0.001) then σ is multiplied by 0.001 and V by 0.000001.</p>
<h3>What the interviewer will ask</h3>
<ul>
<li><strong>"The dashboard shows a good average latency yet users complain; why?"</strong> Answer: the average is E(X) and does not describe the tail; the distribution is right-skewed so a few very slow requests barely move the mean but hurt those users. Look at p95/p99 and the variance.</li>
<li><strong>"Explain V(X) = E(X²) − μ²."</strong> Answer: expand (X − μ)² = X² − 2μX + μ², take the expectation of each term, E(X) = μ so what remains is E(X²) − 2μ² + μ² = E(X²) − μ². A consequence is E(X²) ≥ μ².</li>
<li><strong>"Is E(1/X) equal to 1/E(X)?"</strong> No, that holds only for linear functions. Example: f(x) = 3x²/8 on [0, 2] gives E(1/X) = 0.75 while 1/E(X) ≈ 0.6667. To compute it you integrate (1/x)·f(x).</li>
</ul>

<h3>★ Advanced / beyond the textbook (not examined)</h3>
<ul>
<li><strong>Not every variable has a mean.</strong> The Cauchy distribution, f(x) = 1 / (π(1 + x²)), has tails so heavy that ∫ x f(x) dx does not converge, so there is no μ. Consequence: the sample mean is <em>not</em> stable as n grows (the law of large numbers does not apply). Run it and compare with part B above (where the sample mean settles down):
<pre><code class="language-python">import math
import random

# Cauchy: f(x) = 1 / (pi (1 + x^2)); ∫ x f(x) dx không hội tụ / the integral for E(X) does not converge
random.seed(5)
total = 0.0
print("n          sample mean")
for i in range(1, 1000001):
    total += math.tan(math.pi * (random.random() - 0.5))
    if i in (10, 100, 1000, 10000, 100000, 1000000):
        print(f"{i:&lt;10} {total / i:.4f}")
print("Compare: the sample mean of a distribution WITH a mean settles down as n grows.")</code></pre>
<div class="out">n          sample mean
10         0.8128
100        -2.1893
1000       -1.0063
10000      -5.7588
100000     2.0056
1000000    -0.2187
Compare: the sample mean of a distribution WITH a mean settles down as n grows.</div>
Every line jumps around, and 1,000,000 samples do not help. In practice some "very heavy-tailed" data (some file sizes, processing times) can behave a bit like this; that is why engineers trust percentiles more than the mean.</li>
<li><strong>Formula through the CDF.</strong> For X ≥ 0: E(X) = ∫<sub>0</sub><sup>∞</sup> (1 − F(x)) dx, i.e. the area of the "survival part" P(X &gt; x). Test: f(x) = x/2 on [0, 2] has P(X &gt; x) = 1 − x²/4, and ∫<sub>0</sub><sup>2</sup> (1 − x²/4) dx = 2 − 2/3 = 4/3 ✓.</li>
<li><strong>Jensen's inequality.</strong> For convex h (a "bowl-shaped" curve), E(h(X)) ≥ h(E(X)). E(X²) ≥ μ² is the case h(x) = x² (that is just V ≥ 0); E(1/X) = 0.75 ≥ 0.6667 is h(x) = 1/x on x &gt; 0.</li>
<li><strong>Integration by parts for the exponential distribution</strong> (you will meet it in lesson 4.9): f(x) = (1/5) e<sup>−x/5</sup>, x &gt; 0 gives E(X) = ∫ x · f dx = [−x e<sup>−x/5</sup>]<sub>0</sub><sup>∞</sup> + ∫<sub>0</sub><sup>∞</sup> e<sup>−x/5</sup> dx = 0 + 5 = 5, matching "mean = 5.0" in part D (and then E(X²) = 50 and V(X) = 25).</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Let f(x) = 3(1 − x)² for 0 ≤ x ≤ 1 (0 elsewhere). On paper, check the area is 1, then compute E(X), E(X²), V(X) and σ. Hint: expand (1 − x)² = 1 − 2x + x².</li>
<li>Compute E(100X + 20) and V(100X + 20) with the linear rules (no re-integrating). Compute P(X &lt; μ) using F(x) = 1 − (1 − x)³.</li>
<li>Predict first: is μ close to 0 or close to 1? (Where is f thick?) Then run the program below to compare; change the code to another density (for example f(x) = 2x) and check again with the shortcut b(k + 1)/(k + 2).</li>
</ol><pre><code class="language-python">def simpson(g, a, b, n=2000):
    h = (b - a) / n
    s = g(a) + g(b)
    for i in range(1, n):
        s += g(a + i * h) * (4 if i % 2 else 2)
    return s * h / 3

f = lambda x: 3 * (1 - x) ** 2          # mật độ trên [0, 1] / density on [0, 1]
print("area =", round(simpson(f, 0, 1), 4))
mu = simpson(lambda x: x * f(x), 0, 1)
ex2 = simpson(lambda x: x * x * f(x), 0, 1)
var = ex2 - mu ** 2
print("E(X) =", round(mu, 4), " E(X^2) =", round(ex2, 4), " V(X) =", round(var, 4))
print("E(100X + 20) =", round(100 * mu + 20, 4), " V(100X + 20) =", round(100 ** 2 * var, 4))
print("P(X &lt; mu) = 1 - (1 - mu)^3 =", round(1 - (1 - mu) ** 3, 4))</code></pre>
<div class="out">area = 1.0
E(X) = 0.25  E(X^2) = 0.1  V(X) = 0.0375
E(100X + 20) = 45.0  V(100X + 20) = 375.0
P(X &lt; mu) = 1 - (1 - mu)^3 = 0.5781</div>
<p><strong>Done when:</strong> your paper gives E(X) = 0.25, E(X²) = 0.1, V(X) = 0.0375 (σ ≈ 0.1936), E(100X + 20) = 45, V(100X + 20) = 375, P(X &lt; μ) ≈ 0.5781, matching the Python output.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">expected value / mean E(X), μ</span><span class="v">∫ x f(x) dx; the balance point of the density.</span></div>
<div class="kv"><span class="k">variance V(X), σ²</span><span class="v">∫ (x − μ)² f(x) dx = E(X²) − μ²; the spread around μ.</span></div>
<div class="kv"><span class="k">standard deviation σ</span><span class="v">σ = √V(X), in the same unit as X.</span></div>
<div class="kv"><span class="k">probability density function — PDF</span><span class="v">f(x) ≥ 0, area = 1; the weight inside the expectation integral.</span></div>
<div class="kv"><span class="k">function of a random variable h(X)</span><span class="v">E(h(X)) = ∫ h(x) f(x) dx, with no need for the distribution of h(X).</span></div>
<div class="kv"><span class="k">linear transformation</span><span class="v">E(aX + b) = aE(X) + b; V(aX + b) = a²V(X).</span></div>
<div class="kv"><span class="k">symmetric density</span><span class="v">a graph that mirrors across x = c has μ = c.</span></div>
<div class="kv"><span class="k">median / percentile</span><span class="v">the x with F(x) = 0.5 (median) or 0.95 (p95); differs from μ when skewed.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>E(X) = ∫ x f(x) dx: the same idea as Σ x f(x) in Chapter 3 with the sum turned into an integral; it is the balance point of the density and always lies in [a, b].</li>
<li>V(X) = ∫ (x − μ)² f(x) dx = E(X²) − μ², with E(X²) = ∫ x² f(x) dx; V(X) ≥ 0 and σ = √V(X).</li>
<li>E(h(X)) = ∫ h(x) f(x) dx; only h(x) = ax + b has the shortcuts E(aX + b) = aE(X) + b and V(aX + b) = a²V(X).</li>
<li>With a constant c, solve c first (area = 1); with symmetry μ is the centre, but V does not vanish when μ = 0.</li>
<li>Traps: midpoint ≠ μ when f slopes, E(X²) ≠ [E(X)]², forgetting to square μ, confusing V with σ, not splitting the integral at a kink.</li>
<li>Every hand answer can be checked with a hand-written Simpson rule and simulation in Python; in practice look at percentiles, not only the mean.</li>
</ul>
<a class="link-card" href="/exam?course=MAS291" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">MAS291 exam room</span><span class="lc-sub">Practise PT/FE-style multiple-choice questions to test the mean and variance material.</span></span>
</a>
<a class="link-card" href="/courses/math-for-ml/learn?lessonSlug=math-ml-8-4-bien-ngau-nhien" target="_blank" rel="noopener">
  <span class="lc-ico">🧮</span>
  <span class="lc-body"><span class="lc-title">Math for ML — lesson 8.4: Random variables, expectation and variance</span><span class="lc-sub">To go deeper: the same topic seen from the data and machine learning angle.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Python — the statistics module</span><span class="lc-sub">mean, pstdev, quantiles: functions for the average, deviation and percentiles of real data.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Expected_value" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Wikipedia — Expected value</span><span class="lc-sub">The definition of expectation for discrete and continuous variables, with properties and examples.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 4 · Bài 4.5 · Montgomery mục 4.4 (kỳ vọng và phương sai của biến liên tục) — FLM Chương 4 (buổi 19–26)</span>
<h2>Kỳ vọng là điểm cân bằng của đường mật độ, phương sai là độ xoè quanh điểm đó, và cả hai chỉ là "tổng" của Chương 3 đổi thành tích phân</h2>
<p class="lead">Ở Chương 3 bạn tính trung bình bằng cách nhân từng giá trị với xác suất rồi cộng lại. Biến liên tục có vô số giá trị, nhưng ý tưởng vẫn y hệt: nhân giá trị với "độ đậm" f(x) rồi cộng, chỉ khác là phép cộng đó viết bằng dấu tích phân. Bài này trả lời: E(X) và V(X) của biến liên tục tính thế nào, vì sao công thức tắt V(X) = E(X²) − μ² đúng, E(h(X)) (kỳ vọng của một hàm của X) tính ra sao, và làm sao tự kiểm đáp số bằng Python. Học xong bạn giải được dạng "cho f(x), tìm trung bình và độ lệch chuẩn" của đề thi mà không học vẹt.</p>
<div class="callout ok"><strong>Phần này ứng với:</strong> Montgomery &amp; Runger mục <strong>4.4</strong> (Mean and Variance of a Continuous Random Variable), FLM mục 4.4, <strong>Chương 4 (buổi 19–26)</strong>, CLO4. Lưu ý đánh số: trên web bài này mang số 4.5 (vì bài 4.4 của web gộp các mục 4.1–4.3 của giáo trình); bạn nhận mục giáo trình theo <em>tên</em>. Bài dựa trên kỳ vọng/phương sai rời rạc ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-4-ky-vong-phuong-sai">bài 3.4</a> và hàm mật độ, CDF ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-4-pdf-cdf-lien-tuc">bài 4.4</a> (xem lại nếu quên cách kiểm "tổng diện tích = 1" và cách tính tích phân). <strong>Chưa dạy ở đây:</strong> phân phối đều liên tục (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-6-deu-lien-tuc">bài 4.6</a>), phân phối chuẩn (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-7-chuan-di-sau">bài 4.7</a>), phân phối mũ (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-9-phan-phoi-mu">bài 4.9</a>); ở đó E(X) và V(X) có công thức làm sẵn, và bài này giải thích chúng đến từ đâu. Ký hiệu đúng Montgomery: phương sai viết <strong>V(X)</strong>, độ lệch chuẩn σ.</div>

<h3>0. Đọc ký hiệu trước khi vào bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">μ (đọc "muy")</span><span class="v">chữ cái Hy Lạp dùng cho giá trị trung bình lý thuyết của X: μ = E(X). Đề thi viết "mean of X" là đang hỏi μ.</span></div>
<div class="kv"><span class="k">E(X) (đọc "kỳ vọng của X", expected value)</span><span class="v">trung bình dài hạn của X. E đứng cho Expected (kỳ vọng). Với Montgomery, E(X) và μ là một.</span></div>
<div class="kv"><span class="k">V(X) (đọc "phương sai của X", variance)</span><span class="v">đo độ xoè của X quanh μ. Đơn vị là đơn vị của X bình phương (X tính bằng ms thì V(X) tính bằng ms²).</span></div>
<div class="kv"><span class="k">σ (đọc "xích-ma thường")</span><span class="v">độ lệch chuẩn (standard deviation) σ = √V(X): căn bậc hai của phương sai, cùng đơn vị với X. Còn σ² (xích-ma bình phương) chính là V(X).</span></div>
<div class="kv"><span class="k">∫ x f(x) dx</span><span class="v">đọc "tích phân của x nhân f(x) theo x": cộng vô số dải mỏng, mỗi dải là (giá trị x) × (xác suất của dải rộng dx ≈ f(x)·dx). Giống Σ x f(x) của Chương 3.</span></div>
<div class="kv"><span class="k">h(X) (đọc "hát của X")</span><span class="v">một hàm bất kỳ của X, ví dụ h(X) = X², h(X) = 1/X, h(X) = 40 + 25X. E(h(X)) là kỳ vọng của đại lượng mới đó.</span></div>
<div class="kv"><span class="k">x ∈ [a, b] và f(x) = 0 ngoài khoảng</span><span class="v">miền giá trị của X là đoạn từ a đến b; ngoài đoạn mật độ bằng 0, nên tích phân chỉ lấy từ a đến b.</span></div>
</div>

<h3>1. Kỳ vọng E(X): từ tổng Σ sang tích phân ∫</h3>
<p><strong>Nhắc lại Chương 3.</strong> Với biến rời rạc, μ = Σ x · f(x): mỗi giá trị x đóng góp "x nhân xác suất của nó" (Σ đọc là xích-ma lớn, nghĩa là cộng hết lại). Biến liên tục thì P(X = x) = 0 (bài 4.4), nên không còn "xác suất của từng giá trị" để nhân. Cái thay thế là <strong>xác suất của một dải mỏng</strong>: dải rộng dx quanh x có xác suất khoảng f(x) · dx. Cứ làm như cũ, nhân giá trị x với xác suất của dải rồi cộng hết các dải. Phép cộng vô số dải mỏng chính là tích phân.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Cắt khoảng thành n ngăn</span><span class="lz-d">Mỗi ngăn đại diện bằng một giá trị x (điểm giữa) và có xác suất p = F(b) − F(a).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Coi như biến rời rạc</span><span class="lz-d">Tính μ ≈ Σ x · p như Chương 3. Ít ngăn thì thô, nhiều ngăn thì mịn.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Cho n → ∞</span><span class="lz-d">Ngăn mỏng dần thành dx, p thành f(x)·dx, tổng Σ thành tích phân ∫.</span></div>
<div class="lz-step"><span class="lz-k">Kết quả</span><span class="lz-t">μ = ∫ x f(x) dx</span><span class="lz-d">Cùng ý "trung bình có trọng số", chỉ đổi dụng cụ cộng.</span></div>
</div>
<p>Hãy xem điều đó xảy ra thật. Lấy mật độ f(x) = x/2 trên đoạn [0, 2] (CDF là F(x) = x²/4; kiểm: tổng diện tích = 2 · 1 / 2 = 1, một tam giác đáy 2, cao 1). Chương trình cắt [0, 2] thành n ngăn rồi tính trung bình, E(X²) và phương sai như biến <em>rời rạc</em>:</p>
<pre><code class="language-python"># Từ tổng Σ (rời rạc) sang tích phân ∫ (liên tục) / from the sum Σ to the integral ∫
# Mật độ f(x) = x/2 trên [0, 2]; CDF F(x) = x^2/4 / density f(x) = x/2 on [0, 2]; CDF F(x) = x^2/4
def F(x):
    return x * x / 4

print("Cut [0, 2] into n equal bins, treat X as DISCRETE at the bin midpoint")
print("n      E(X)     E(X^2)   V(X)")
for n in (2, 4, 10, 100, 1000):
    w = 2 / n
    e1 = e2 = 0.0
    for i in range(n):
        a, b = i * w, (i + 1) * w
        mid = (a + b) / 2
        p = F(b) - F(a)          # xác suất của ngăn / probability of the bin
        e1 += mid * p             # Σ x · f(x), đúng công thức rời rạc / the discrete formula
        e2 += mid * mid * p
    print(f"{n:&lt;6} {e1:.4f}   {e2:.4f}   {e2 - e1 * e1:.4f}")
print("exact: E(X) = 4/3 =", round(4 / 3, 4), "; E(X^2) = 2 ; V(X) = 2/9 =", round(2 / 9, 4))</code></pre>
<div class="out">Cut [0, 2] into n equal bins, treat X as DISCRETE at the bin midpoint
n      E(X)     E(X^2)   V(X)
2      1.2500   1.7500   0.1875
4      1.3125   1.9375   0.2148
10     1.3300   1.9900   0.2211
100    1.3333   1.9999   0.2222
1000   1.3333   2.0000   0.2222
exact: E(X) = 4/3 = 1.3333 ; E(X^2) = 2 ; V(X) = 2/9 = 0.2222</div>
<p>Với n = 2 ta được 1.2500, với n = 100 đã là 1.3333, và n càng lớn càng dính vào 4/3 = 1.3333. Đó chính là giá trị tích phân sẽ cho ở mục dưới. Cột E(X²) và V(X) cũng hội tụ về 2 và 2/9 = 0.2222: phương sai chỉ là trung bình của một đại lượng khác, nên cùng cơ chế.</p>
<div class="formula"><span class="lbl">Kỳ vọng của biến liên tục (Montgomery 4.4)</span>μ = E(X) = ∫<sub>−∞</sub><sup>+∞</sup> x · f(x) dx<br>(trên thực tế chỉ lấy tích phân trên đoạn [a, b] mà f(x) &gt; 0)</div>
<ul>
<li><strong>x</strong>: giá trị mà X có thể nhận (một điểm trên trục hoành).</li>
<li><strong>f(x)</strong>: hàm mật độ (PDF) của X: không âm, tổng diện tích = 1. Nó đóng vai "trọng số" như f(x) ở Chương 3.</li>
<li><strong>x · f(x) dx</strong>: phần đóng góp của dải mỏng quanh x vào giá trị trung bình.</li>
<li><strong>∫ từ −∞ đến +∞</strong>: cộng mọi dải; vì f = 0 ngoài [a, b] nên chỉ còn ∫ từ a đến b.</li>
<li><strong>Điều kiện áp dụng:</strong> f(x) phải là mật độ hợp lệ (nếu đề có hằng số c thì tìm c trước bằng "tổng diện tích = 1" như bài 4.4), và tích phân phải hội tụ (ra một số hữu hạn; xem ★ cuối bài).</li>
</ul>
<p><strong>Trực giác 1 — điểm cân bằng.</strong> Hình dung cây thước dài 2 có lớp bột mịn, chỗ x dày f(x) = x/2 (càng về phải càng dày). Ngón tay bạn phải đặt ở đâu để thước thăng bằng? Không phải ở giữa (x = 1), vì bên phải nặng hơn; ngón tay phải dịch sang phải, đúng chỗ μ = 4/3. Cân bằng nghĩa là "mô-men bên trái bằng bên phải": ∫ (x − μ) · f(x) dx = 0. Phần 🐍 bên dưới sẽ in ra hai bên bằng nhau.</p>
<p><strong>Trực giác 2 — trung bình dài hạn.</strong> Đo X rất nhiều lần rồi lấy trung bình cộng thì nó tiến dần tới μ (luật số lớn như bài 3.4); mô phỏng bên dưới cho bạn thấy.</p>
<p><strong>Liên tưởng đời thường.</strong> Thời gian bạn chờ thang máy ở ký túc xá, thời gian phản hồi của một API trên cuongthai.com (số giả định): mỗi lần đo ra một số khác. "Trung bình" mà dashboard hiện ra chính là ước lượng của E(X); còn E(X) là con số mà dashboard sẽ tiến tới nếu bạn đo mãi.</p>
<p><strong>Nếu… thì sao?</strong> (1) Dịch toàn bộ phân phối sang phải 10 đơn vị thì μ cũng tăng 10. (2) Nếu f đối xứng quanh một điểm thì μ nằm đúng điểm đó (ví dụ 2 và 4 dùng điều này). (3) μ <em>không</em> nhất thiết là giá trị "hay gặp nhất" (đỉnh f), cũng không nhất thiết là trung vị: với f(x) = x/2 trung vị là √2 = 1.4142, còn μ = 1.3333. Vì đuôi kéo dài về bên trái nên μ bị kéo sang trái so với trung vị. (4) μ luôn nằm trong đoạn [a, b] vì là trung bình của các giá trị trong đoạn: nếu bạn tính ra μ nằm ngoài đoạn thì chắc chắn sai.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — lấy trung điểm làm kỳ vọng.</strong> Với đoạn [0, 2], nhiều bạn trả lời ngay μ = 1 (trung điểm). Chỉ đúng khi f <em>đối xứng</em> (như phân phối đều ở bài 4.6). Mật độ dốc lên như f(x) = x/2 thì μ lệch về phía mật độ dày hơn. Đề FE hay cho f dốc lên để bắt lỗi này, và phương án nhiễu hay là chính trung điểm.</p></div>

<h3>2. Phương sai V(X): "bình phương độ lệch trung bình" và công thức tắt</h3>
<p><strong>Ý tưởng.</strong> Chỉ biết trung bình thì chưa đủ: hai API đều trung bình 200 ms, một cái luôn 195–205 ms, cái kia lúc 20 ms lúc 900 ms. Cần một con số đo "xoè bao nhiêu". Cách tự nhiên: lấy độ lệch (X − μ) rồi lấy trung bình; nhưng độ lệch trái và phải triệt tiêu nhau (trung bình của X − μ luôn bằng 0, đúng điều "cân bằng" ở trên). Nên ta <strong>bình phương trước</strong>: (X − μ)² không âm, phạt mạnh các giá trị xa. Phương sai là kỳ vọng của đại lượng này.</p>
<div class="formula"><span class="lbl">Phương sai và độ lệch chuẩn (Montgomery 4.4)</span>định nghĩa: V(X) = σ² = ∫ (x − μ)² · f(x) dx<br>công thức tắt: V(X) = ∫ x² · f(x) dx − μ² = E(X²) − μ²<br>độ lệch chuẩn: σ = √V(X)</div>
<ul>
<li><strong>(x − μ)²</strong>: bình phương khoảng cách từ x tới trung bình; luôn ≥ 0.</li>
<li><strong>E(X²) = ∫ x² f(x) dx</strong>: "trung bình của bình phương" (không phải bình phương của trung bình). Đây là đại lượng bạn phải tích phân.</li>
<li><strong>μ²</strong>: bình phương của kỳ vọng, tức [E(X)]². Hai con số E(X²) và [E(X)]² <em>khác nhau</em>, và hiệu của chúng chính là V(X).</li>
<li><strong>σ</strong>: đưa phương sai về đúng đơn vị của X để diễn giải ("độ lệch điển hình").</li>
<li><strong>Điều kiện áp dụng:</strong> f hợp lệ và tích phân hội tụ. Công thức tắt luôn đúng nếu E(X) và E(X²) tồn tại.</li>
</ul>
<p><strong>Vì sao công thức tắt đúng</strong> (suy ra từng bước, không phải học thuộc). Khai triển (x − μ)² = x² − 2μx + μ², rồi tích phân từng hạng tử với f(x), nhớ rằng μ là hằng số và ∫ f(x) dx = 1:</p>
<div class="formula"><span class="lbl">Suy ra công thức tắt</span>V(X) = ∫ x² f dx − 2μ · ∫ x f dx + μ² · ∫ f dx<br>= E(X²) − 2μ · μ + μ² · 1<br>= E(X²) − 2μ² + μ² = E(X²) − μ²</div>
<p>Hệ quả hữu ích để tự kiểm: vì V(X) ≥ 0 (nó là trung bình của số không âm) nên <strong>E(X²) ≥ μ² luôn luôn</strong>. Nếu bạn tính ra E(X²) nhỏ hơn μ², chắc chắn có lỗi tính. Còn V(X) = 0 chỉ khi X gần như luôn bằng đúng μ (không còn "xoè").</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Rời rạc (bài 3.4)</span><span class="lz-v">μ = Σ x f(x) · V(X) = Σ (x − μ)² f(x) = Σ x² f(x) − μ² · f(x) là xác suất của từng giá trị</span></div>
<div class="lz-layer"><span class="lz-k">Liên tục (bài này)</span><span class="lz-v">μ = ∫ x f(x) dx · V(X) = ∫ (x − μ)² f(x) dx = ∫ x² f(x) dx − μ² · f(x) là mật độ, f(x)·dx là xác suất của dải mỏng</span></div>
<div class="lz-layer"><span class="lz-k">Quy tắc dịch</span><span class="lz-v">Σ ⟷ ∫ · f(x) ⟷ f(x) dx · mọi tính chất (kỳ vọng tuyến tính, V ≥ 0, công thức tắt) giữ nguyên</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên bình phương μ, hoặc nhầm E(X²) với μ².</strong> Ba lỗi hay gặp: (1) V = E(X²) − μ (trừ μ thay vì μ²); (2) V = E(X²) (quên trừ); (3) coi E(X²) = [E(X)]². Ví dụ: cho E(X) = 7 và E(X²) = 50 rồi hỏi V(X): đúng là 50 − 7² = 1; còn 43 (= 50 − 7) là lỗi (1), 50 là lỗi (2), 0 là lỗi (3). Luôn viết: V = E(X²) − μ², và <em>nhớ bình phương</em> μ.</p></div>

<h3>3. E(h(X)): kỳ vọng của một hàm của X, và biến đổi tuyến tính</h3>
<p>Hay gặp: "chi phí chạy một job là C = 40 + 25X", "độ lớn |X|", "nghịch đảo 1/X". Cần trung bình của h(X), không phải h(trung bình của X). Rất tiện: <strong>không cần tìm phân phối của h(X)</strong>, chỉ cần chèn h(x) vào tích phân:</p>
<div class="formula"><span class="lbl">Kỳ vọng của hàm h(X) (Montgomery 4.4)</span>E(h(X)) = ∫ h(x) · f(x) dx</div>
<ul>
<li><strong>h(x)</strong>: quy tắc biến x thành giá trị mới (bình phương, nghịch đảo, chi phí…).</li>
<li><strong>f(x)</strong>: vẫn là mật độ của X (không đổi!). Trọng số vẫn là xác suất của x; chỉ cái đem đi lấy trung bình là h(x).</li>
<li>Hai trường hợp đã gặp: h(x) = x cho μ; h(x) = x² cho E(X²) (đó là lý do E(X²) được tính bằng ∫ x² f dx).</li>
<li><strong>Điều kiện:</strong> tích phân hội tụ; và nếu h có "điểm gãy" như |x| thì tách tích phân tại điểm gãy (ví dụ 4).</li>
</ul>
<p>Với h tuyến tính có hai quy tắc làm tắt (suy từ tính chất của tích phân; đúng cho cả rời rạc lẫn liên tục):</p>
<div class="formula"><span class="lbl">Biến đổi tuyến tính (a, b là hằng số)</span>E(aX + b) = a · E(X) + b<br>V(aX + b) = a² · V(X)</div>
<ul>
<li><strong>b (dịch)</strong>: cộng b vào mọi giá trị thì trung bình dịch b nhưng độ xoè không đổi, nên V không có b.</li>
<li><strong>a (co giãn)</strong>: nhân a thì trung bình nhân a; độ lệch nhân |a| nên phương sai nhân a² (V là bình phương). Đổi đơn vị từ giây sang ms (a = 1000) thì V nhân 1,000,000.</li>
<li><strong>Chỉ dùng cho h(x) = ax + b.</strong> Với h phi tuyến thì <em>không</em> có quy tắc tắt: E(X²) ≠ [E(X)]² và E(1/X) ≠ 1/E(X) (ví dụ 3 sẽ cho số cụ thể).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đưa hàm ra ngoài kỳ vọng.</strong> E(h(X)) = h(E(X)) chỉ đúng với h tuyến tính (h(x) = ax + b). Với X², 1/X, √X, |X|… thì sai. Ngược lại, quên bình phương: V(3X − 2) = 3V(X) − 2 là sai; đúng là 9V(X) (bỏ −2, bình phương 3).</p></div>
<p><strong>Mẹo đối xứng.</strong> Nếu f(x) đối xứng quanh một điểm c (đồ thị soi gương qua x = c) thì μ = c, khỏi tích phân. Ví dụ f(x) = c·x(4 − x) trên [0, 4] đối xứng quanh 2, nên μ = 2. Trên đoạn đối xứng [−L, L], x · f(x) là hàm lẻ nên tích phân của nó = 0; <em>nhưng</em> x² · f(x) là hàm chẵn nên E(X²) không biến mất. Vì thế E(X) = 0 mà V(X) &gt; 0 là chuyện bình thường (ví dụ 4).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Kiểm f hợp lệ</span><span class="lz-d">f ≥ 0 và diện tích = 1; nếu có c thì giải c trước.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">μ = ∫ x f dx</span><span class="lz-d">Hoặc dùng đối xứng. Kiểm μ nằm trong [a, b].</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">E(X²) = ∫ x² f dx</span><span class="lz-d">Một tích phân nữa, cùng cận.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">V = E(X²) − μ²</span><span class="lz-d">Phải ≥ 0. Rồi σ = √V nếu đề hỏi độ lệch chuẩn.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Hàm của X?</span><span class="lz-d">Tuyến tính: dùng a·μ + b và a²V. Phi tuyến: tích phân h(x)·f(x).</span></div>
</div>

<h3>✍ Ví dụ tính tay</h3>
<p><strong>Mẹo tích phân đủ dùng:</strong> ∫ x<sup>n</sup> dx = x<sup>n+1</sup>/(n + 1), rồi thay cận trên trừ cận dưới (ôn ở bài 4.4, mục 2b; muốn ôn sâu hơn: khoá Toán cho ML <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-5-5-tich-phan">bài 5.5 — Tích phân như diện tích và kỳ vọng</a>).</p>

<h4>Ví dụ 1 — mật độ dốc lên (dễ)</h4>
<p><strong>Đề:</strong> X có hàm mật độ f(x) = x/2 với 0 ≤ x ≤ 2 và f(x) = 0 ở ngoài. Tìm E(X), V(X), σ. <em>Từ khoá trong đề:</em> "mean" / "expected value" = E(X); "variance" = V(X); "standard deviation" = σ.</p>
<p><strong>Nhận diện:</strong> cho sẵn f, hỏi μ và độ xoè ⇒ dùng μ = ∫ x f dx và V = E(X²) − μ².</p>
<ul>
<li>Kiểm f hợp lệ: ∫<sub>0</sub><sup>2</sup> x/2 dx = [x²/4]<sub>0</sub><sup>2</sup> = 4/4 − 0 = 1 ✓</li>
<li>μ = ∫<sub>0</sub><sup>2</sup> x · (x/2) dx = ∫<sub>0</sub><sup>2</sup> x²/2 dx = [x³/6]<sub>0</sub><sup>2</sup> = 8/6 = 4/3 ≈ <strong>1.3333</strong></li>
<li>E(X²) = ∫<sub>0</sub><sup>2</sup> x² · (x/2) dx = ∫<sub>0</sub><sup>2</sup> x³/2 dx = [x⁴/8]<sub>0</sub><sup>2</sup> = 16/8 = <strong>2</strong></li>
<li>V(X) = E(X²) − μ² = 2 − (4/3)² = 2 − 16/9 = 2/9 ≈ <strong>0.2222</strong></li>
<li>σ = √(2/9) ≈ <strong>0.4714</strong></li>
</ul>
<p><strong>Kết luận:</strong> X trung bình 1.3333, lệch điển hình 0.4714. μ = 1.3333 &lt; 1.4142 (trung vị) nên P(X &gt; μ) = 1 − F(4/3) = 1 − (4/3)²/4 = 1 − 4/9 = 5/9 ≈ 0.5556, hơn một nửa (khớp trực giác: khối lượng dồn bên phải). Kiểm bằng Simpson tự viết và phân số đúng:</p>
<pre><code class="language-python">from fractions import Fraction as Fr
import math

def simpson(g, a, b, n=1000):
    # tích phân số Simpson, n chẵn / Simpson's rule, n even
    h = (b - a) / n
    s = g(a) + g(b)
    for i in range(1, n):
        s += g(a + i * h) * (4 if i % 2 else 2)
    return s * h / 3

f = lambda x: x / 2          # mật độ trên [0, 2] / density on [0, 2]
print("area  =", round(simpson(f, 0, 2), 4))
mu = simpson(lambda x: x * f(x), 0, 2)
ex2 = simpson(lambda x: x * x * f(x), 0, 2)
var = ex2 - mu ** 2
print("E(X)   =", round(mu, 4))
print("E(X^2) =", round(ex2, 4))
print("V(X)   =", round(var, 4))
print("sigma  =", round(math.sqrt(var), 4))
# kiểm bằng phân số đúng: ∫ x^2/2 dx = x^3/6 ; ∫ x^3/2 dx = x^4/8 / exact fractions
e1 = Fr(2 ** 3, 6)
e2 = Fr(2 ** 4, 8)
print("exact E(X) =", e1, " E(X^2) =", e2, " V(X) =", e2 - e1 ** 2)
print("P(X &gt; mu) =", round(1 - mu ** 2 / 4, 4))</code></pre>
<div class="out">area  = 1.0
E(X)   = 1.3333
E(X^2) = 2.0
V(X)   = 0.2222
sigma  = 0.4714
exact E(X) = 4/3  E(X^2) = 2  V(X) = 2/9
P(X &gt; mu) = 0.5556</div>

<h4>Ví dụ 2 — tìm hằng số c rồi E, V (trung bình)</h4>
<p><strong>Đề:</strong> X có mật độ f(x) = c · x(4 − x) với 0 ≤ x ≤ 4, bằng 0 ngoài khoảng. Determine c, rồi tìm E(X), V(X), σ và P(|X − μ| &lt; σ) (xác suất X cách μ chưa tới một độ lệch chuẩn).</p>
<p><strong>Nhận diện:</strong> "determine the value of c" ⇒ dùng "diện tích = 1" (bài 4.4); sau đó E, V như ví dụ 1.</p>
<ul>
<li>∫<sub>0</sub><sup>4</sup> x(4 − x) dx = [2x² − x³/3]<sub>0</sub><sup>4</sup> = 32 − 64/3 = 32/3. Đặt c · 32/3 = 1 ⇒ c = 3/32 ≈ 0.0938 (dương nên f ≥ 0 ✓)</li>
<li>μ: f đối xứng quanh x = 2 ⇒ μ = <strong>2</strong>. Kiểm bằng tích phân: (3/32) · ∫(4x² − x³) dx = (3/32) · [4x³/3 − x⁴/4]<sub>0</sub><sup>4</sup> = (3/32) · (256/3 − 64) = (3/32) · (64/3) = 2 ✓</li>
<li>E(X²) = (3/32) · ∫<sub>0</sub><sup>4</sup> (4x³ − x⁴) dx = (3/32) · [x⁴ − x⁵/5]<sub>0</sub><sup>4</sup> = (3/32) · (256 − 204.8) = (3/32) · 51.2 = <strong>4.8</strong></li>
<li>V(X) = 4.8 − 2² = <strong>0.8</strong>, σ = √0.8 ≈ <strong>0.8944</strong></li>
<li>μ − σ = 1.1056 và μ + σ = 2.8944. Với F(x) = (3/32)(2x² − x³/3): F(2.8944) − F(1.1056) ≈ 0.8130 − 0.1870 ≈ <strong>0.6261</strong></li>
</ul>
<p><strong>Kết luận:</strong> c = 3/32, μ = 2, V = 0.8, σ = 0.8944; khoảng 62.61% giá trị nằm trong khoảng μ ± σ. Chạy kiểm:</p>
<pre><code class="language-python">import math

def simpson(g, a, b, n=2000):
    h = (b - a) / n
    s = g(a) + g(b)
    for i in range(1, n):
        s += g(a + i * h) * (4 if i % 2 else 2)
    return s * h / 3

# f(x) = c·x(4 - x) trên [0, 4]; bước 1: tìm c / step 1: find c
area = simpson(lambda x: x * (4 - x), 0, 4)
c = 1 / area
print("integral of x(4-x) on [0,4] =", round(area, 4), "= 32/3")
print("c =", round(c, 4), "= 3/32 =", round(3 / 32, 4))
f = lambda x: c * x * (4 - x)
mu = simpson(lambda x: x * f(x), 0, 4)
ex2 = simpson(lambda x: x * x * f(x), 0, 4)
var = ex2 - mu ** 2
sd = math.sqrt(var)
print("E(X) =", round(mu, 4), "(midpoint of [0,4], f is symmetric)")
print("E(X^2) =", round(ex2, 4))
print("V(X) =", round(var, 4))
print("sigma =", round(sd, 4))
# CDF: F(x) = c·(2x^2 - x^3/3)
F = lambda x: c * (2 * x ** 2 - x ** 3 / 3)
lo, hi = mu - sd, mu + sd
print("mu - sigma =", round(lo, 4), "; mu + sigma =", round(hi, 4))
print("P(|X - mu| &lt; sigma) =", round(F(hi) - F(lo), 4))</code></pre>
<div class="out">integral of x(4-x) on [0,4] = 10.6667 = 32/3
c = 0.0938 = 3/32 = 0.0938
E(X) = 2.0 (midpoint of [0,4], f is symmetric)
E(X^2) = 4.8
V(X) = 0.8
sigma = 0.8944
mu - sigma = 1.1056 ; mu + sigma = 2.8944
P(|X - mu| &lt; sigma) = 0.6261</div>
<p>(Con số 0.6261 là một mốc để bạn so sánh khi học phân phối chuẩn ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-7-chuan-di-sau">bài 4.7</a>: mỗi phân phối có "phần trăm nằm trong ±σ" riêng.)</p>

<h4>Ví dụ 3 — E(h(X)): bình phương, nghịch đảo và chi phí (khá)</h4>
<p><strong>Đề:</strong> Thời gian chạy của một job (phút) có mật độ f(x) = 3x²/8 với 0 ≤ x ≤ 2 (số trong ví dụ, tự đặt). Tìm E(X), V(X), E(1/X). Chi phí chạy là C = 40 + 25X (nghìn đồng). Tìm E(C), V(C), σ<sub>C</sub>. <em>Từ khoá:</em> "expected cost" = E(h(X)).</p>
<ul>
<li>Kiểm: ∫<sub>0</sub><sup>2</sup> 3x²/8 dx = [x³/8]<sub>0</sub><sup>2</sup> = 1 ✓</li>
<li>μ = ∫ x · 3x²/8 dx = (3/8) · [x⁴/4]<sub>0</sub><sup>2</sup> = (3/8) · 4 = <strong>1.5</strong></li>
<li>E(X²) = (3/8) · ∫ x⁴ dx = (3/8) · [x⁵/5]<sub>0</sub><sup>2</sup> = (3/8) · 32/5 = 12/5 = <strong>2.4</strong>; V = 2.4 − 1.5² = 2.4 − 2.25 = <strong>0.15</strong></li>
<li>E(1/X) = ∫ (1/x) · 3x²/8 dx = ∫ 3x/8 dx = [3x²/16]<sub>0</sub><sup>2</sup> = 12/16 = <strong>0.75</strong>. Rút gọn (1/x) · x² = x trước khi tích phân. So sánh: 1/E(X) = 1/1.5 ≈ 0.6667 ≠ 0.75</li>
<li>Tuyến tính: E(C) = 40 + 25 · 1.5 = <strong>77.5</strong>; V(C) = 25² · 0.15 = 625 · 0.15 = <strong>93.75</strong>; σ<sub>C</sub> = 25 · √0.15 ≈ <strong>9.6825</strong> (độ lệch chuẩn nhân |a| = 25; phần 40 không ảnh hưởng)</li>
</ul>
<p><strong>Kết luận:</strong> trung bình mỗi job tốn 77.5 nghìn đồng, độ lệch chuẩn 9.6825. Nhớ: E(1/X) = 0.75 chứ không phải 0.6667, hàm phi tuyến không "đi qua" kỳ vọng được. Python tính chi phí hai cách (tích phân trực tiếp và quy tắc tắt) để thấy chúng khớp:</p>
<pre><code class="language-python">def simpson(g, a, b, n=2000):
    h = (b - a) / n
    s = g(a) + g(b)
    for i in range(1, n):
        s += g(a + i * h) * (4 if i % 2 else 2)
    return s * h / 3

f = lambda x: 3 * x * x / 8      # mật độ trên [0, 2] / density on [0, 2]
E = lambda h: simpson(lambda x: h(x) * f(x), 0, 2)   # E(h(X)) = ∫ h(x) f(x) dx
mu = E(lambda x: x)
ex2 = E(lambda x: x * x)
var = ex2 - mu ** 2
print("E(X) =", round(mu, 4), " E(X^2) =", round(ex2, 4), " V(X) =", round(var, 4))
print("[E(X)]^2 =", round(mu ** 2, 4), " (NOT equal to E(X^2))")
# (1/x) · 3x^2/8 = 3x/8: rút gọn trước để không chia cho 0 tại x = 0 / simplify first to avoid 1/0 at x = 0
print("E(1/X) =", round(simpson(lambda x: 3 * x / 8, 0, 2), 4), " but 1/E(X) =", round(1 / mu, 4))
print("--- cost C = 40 + 25X ---")
ec = E(lambda x: 40 + 25 * x)
print("E(C) by integral =", round(ec, 4), "; by rule 40 + 25*E(X) =", round(40 + 25 * mu, 4))
vc = E(lambda x: (40 + 25 * x - ec) ** 2)
print("V(C) by integral =", round(vc, 4), "; by rule 25^2*V(X) =", round(625 * var, 4))
print("sd(C) =", round(vc ** 0.5, 4), "; 25*sigma =", round(25 * var ** 0.5, 4))</code></pre>
<div class="out">E(X) = 1.5  E(X^2) = 2.4  V(X) = 0.15
[E(X)]^2 = 2.25  (NOT equal to E(X^2))
E(1/X) = 0.75  but 1/E(X) = 0.6667
--- cost C = 40 + 25X ---
E(C) by integral = 77.5 ; by rule 40 + 25*E(X) = 77.5
V(C) by integral = 93.75 ; by rule 25^2*V(X) = 93.75
sd(C) = 9.6825 ; 25*sigma = 9.6825</div>

<h4>Ví dụ 4 — đoạn đối xứng, E(X) = 0 nhưng V(X) &gt; 0, và E(|X|) (ngang đề FE)</h4>
<p><strong>Đề:</strong> X có mật độ f(x) = 1.5x² với −1 ≤ x ≤ 1. Find E(X), V(X) và E(|X|).</p>
<ul>
<li>Kiểm: ∫<sub>−1</sub><sup>1</sup> 1.5x² dx = [0.5x³]<sub>−1</sub><sup>1</sup> = 0.5 − (−0.5) = 1 ✓</li>
<li>μ = ∫<sub>−1</sub><sup>1</sup> 1.5x³ dx = [0.375x⁴]<sub>−1</sub><sup>1</sup> = 0.375 − 0.375 = <strong>0</strong> (x · f(x) là hàm lẻ trên đoạn đối xứng, hai nửa triệt tiêu nhau)</li>
<li>E(X²) = ∫<sub>−1</sub><sup>1</sup> 1.5x⁴ dx = [0.3x⁵]<sub>−1</sub><sup>1</sup> = 0.3 − (−0.3) = <strong>0.6</strong></li>
<li>V(X) = E(X²) − μ² = 0.6 − 0 = <strong>0.6</strong> (khác 0 dù μ = 0)</li>
<li>E(|X|): |x| = −x khi x &lt; 0 và = x khi x ≥ 0, nên tách tại 0: E(|X|) = ∫<sub>−1</sub><sup>0</sup> (−x) · 1.5x² dx + ∫<sub>0</sub><sup>1</sup> x · 1.5x² dx = 0.375 + 0.375 = <strong>0.75</strong></li>
</ul>
<p><strong>Kết luận:</strong> trung bình 0 nhưng X thường nằm cách 0 cỡ 0.75. Nếu bạn chỉ tích phân x f(x) trên [0, 1] sẽ ra 0.375 (nửa đúng); bẫy hay gặp là bỏ nửa trái. Mô phỏng 200000 mẫu (đảo CDF) thấy mean ≈ 0.0006 và variance ≈ 0.5999:</p>
<pre><code class="language-python">import random

def simpson(g, a, b, n=2000):
    h = (b - a) / n
    s = g(a) + g(b)
    for i in range(1, n):
        s += g(a + i * h) * (4 if i % 2 else 2)
    return s * h / 3

f = lambda x: 1.5 * x * x        # mật độ trên [-1, 1] / density on [-1, 1]
print("area =", round(simpson(f, -1, 1), 4))
mu = simpson(lambda x: x * f(x), -1, 1)
ex2 = simpson(lambda x: x * x * f(x), -1, 1)
print("E(X) =", round(mu, 4), " E(X^2) =", round(ex2, 4), " V(X) =", round(ex2 - mu ** 2, 4))
# E(|X|): tách thành hai nửa / split into two halves
eabs = simpson(lambda x: -x * f(x), -1, 0) + simpson(lambda x: x * f(x), 0, 1)
print("E(|X|) =", round(eabs, 4), "(must split at 0)")
print("integral of x f(x) over [0,1] only =", round(simpson(lambda x: x * f(x), 0, 1), 4))
# mô phỏng: nghịch đảo CDF F(x) = (x^3 + 1)/2 =&gt; x = cuberoot(2u - 1)
random.seed(291)
xs = []
for _ in range(200000):
    t = 2 * random.random() - 1
    xs.append(t ** (1 / 3) if t &gt;= 0 else -((-t) ** (1 / 3)))
m = sum(xs) / len(xs)
v = sum((x - m) ** 2 for x in xs) / len(xs)
print("simulated mean =", round(m, 4), " variance =", round(v, 4))</code></pre>
<div class="out">area = 1.0
E(X) = 0.0  E(X^2) = 0.6  V(X) = 0.6
E(|X|) = 0.75 (must split at 0)
integral of x f(x) over [0,1] only = 0.375
simulated mean = 0.0006  variance = 0.5999</div>
<div class="callout ok"><strong>Mẹo kiểm nhanh cho mật độ dạng c·x<sup>k</sup> trên [0, b]:</strong> μ = b · (k + 1)/(k + 2) và E(X²) = b² · (k + 1)/(k + 3). Thử: f = x/2 trên [0, 2] (k = 1, b = 2): μ = 2 · 2/3 = 4/3, E(X²) = 4 · 2/4 = 2 ✓. f = 3x²/8 (k = 2, b = 2): μ = 2 · 3/4 = 1.5, E(X²) = 4 · 3/5 = 2.4 ✓. Chỉ dùng được cho dạng này; còn lại tính tích phân.</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Chương trình dưới đây gom lại điều cần <em>thấy</em>: (A) điểm cân bằng, (B) trung bình mẫu và phương sai mẫu tiến về lý thuyết khi số lần đo tăng, (C) biểu đồ bằng ký tự của 100000 mẫu so với xác suất đúng F(b) − F(a), (D) mật độ lệch phải (thời gian chờ có trung bình 5) để thấy trung bình, trung vị và p95 là ba chuyện khác nhau. Lưu thành <code>tong_hop.py</code>, chạy <code>python3 tong_hop.py</code> (Mac) hoặc <code>py tong_hop.py</code> (Windows).</p>
<pre><code class="language-python">import math
import random

def simpson(g, a, b, n=2000):
    h = (b - a) / n
    s = g(a) + g(b)
    for i in range(1, n):
        s += g(a + i * h) * (4 if i % 2 else 2)
    return s * h / 3

print("=== A. Balance point: f(x) = x/2 on [0, 2] ===")
f = lambda x: x / 2
mu = simpson(lambda x: x * f(x), 0, 2)
left = simpson(lambda x: (mu - x) * f(x), 0, mu)    # kéo bên trái μ / pull left of mu
right = simpson(lambda x: (x - mu) * f(x), mu, 2)   # kéo bên phải μ / pull right of mu
print("mu =", round(mu, 4), " left pull =", round(left, 4), " right pull =", round(right, 4))
print("median is not mu: F(m) = m^2/4 = 0.5 -&gt; m =", round(math.sqrt(2), 4))

print("=== B. Law of large numbers (X = 2*sqrt(U) has density x/2) ===")
random.seed(291)
total = 0.0
total2 = 0.0
marks = (10, 100, 10000, 1000000)
for i in range(1, 1000001):
    x = 2 * math.sqrt(random.random())
    total += x
    total2 += x * x
    if i in marks:
        m = total / i
        print(f"n = {i:&lt;8} sample mean = {m:.4f}   sample variance = {total2 / i - m * m:.4f}")
print("theory: mean = 1.3333, variance = 0.2222")

print("=== C. Histogram of 100000 samples, | marks the mean ===")
random.seed(7)
N = 100000
counts = [0] * 10
for _ in range(N):
    x = 2 * math.sqrt(random.random())
    counts[min(int(x / 0.2), 9)] += 1
for k in range(10):
    a, b = 0.2 * k, 0.2 * (k + 1)
    exact = (b * b - a * a) / 4      # P(a &lt; X &lt; b) = F(b) - F(a)
    bar = "#" * round(counts[k] / N * 100)
    tag = " | mean 1.3333" if a &lt;= 4 / 3 &lt; b else ""
    print(f"{a:.1f}-{b:.1f}  {counts[k] / N:.4f} (exact {exact:.4f}) {bar}{tag}")

print("=== D. Right-skewed waiting time f(x) = (1/5)e^(-x/5), x &gt; 0 ===")
g = lambda x: math.exp(-x / 5) / 5
print("area  =", round(simpson(g, 0, 200, 20000), 4))
print("mean  =", round(simpson(lambda x: x * g(x), 0, 200, 20000), 4))
print("median = 5 ln 2  =", round(5 * math.log(2), 4))
print("p95    = 5 ln 20 =", round(5 * math.log(20), 4))
print("P(X &lt; mean) = 1 - e^-1 =", round(1 - math.exp(-1), 4))</code></pre>
<div class="out">=== A. Balance point: f(x) = x/2 on [0, 2] ===
mu = 1.3333  left pull = 0.1975  right pull = 0.1975
median is not mu: F(m) = m^2/4 = 0.5 -&gt; m = 1.4142
=== B. Law of large numbers (X = 2*sqrt(U) has density x/2) ===
n = 10       sample mean = 1.5922   sample variance = 0.0741
n = 100      sample mean = 1.3926   sample variance = 0.1959
n = 10000    sample mean = 1.3415   sample variance = 0.2220
n = 1000000  sample mean = 1.3339   sample variance = 0.2222
theory: mean = 1.3333, variance = 0.2222
=== C. Histogram of 100000 samples, | marks the mean ===
0.0-0.2  0.0102 (exact 0.0100) #
0.2-0.4  0.0302 (exact 0.0300) ###
0.4-0.6  0.0492 (exact 0.0500) #####
0.6-0.8  0.0712 (exact 0.0700) #######
0.8-1.0  0.0903 (exact 0.0900) #########
1.0-1.2  0.1106 (exact 0.1100) ###########
1.2-1.4  0.1285 (exact 0.1300) ############# | mean 1.3333
1.4-1.6  0.1509 (exact 0.1500) ###############
1.6-1.8  0.1700 (exact 0.1700) #################
1.8-2.0  0.1888 (exact 0.1900) ###################
=== D. Right-skewed waiting time f(x) = (1/5)e^(-x/5), x &gt; 0 ===
area  = 1.0
mean  = 5.0
median = 5 ln 2  = 3.4657
p95    = 5 ln 20 = 14.9787
P(X &lt; mean) = 1 - e^-1 = 0.6321</div>
<p><strong>Đọc output.</strong> (A) Hai bên đều kéo 0.1975: thước cân bằng tại μ = 1.3333, còn trung vị là 1.4142, khác μ. (B) Ở n = 10 trung bình mẫu 1.5922 còn xa, n = 1,000,000 thì 1.3339, rất sát 1.3333; phương sai mẫu cũng về 0.2222 (đây là luật số lớn). (C) Cột bên phải cao hơn bên trái và mô phỏng lệch xác suất đúng không quá 0.002; dấu "mean" nằm ở ngăn 1.2–1.4, tức bên phải trung điểm 1.0 của đoạn [0, 2], đúng như trực giác "điểm cân bằng nghiêng về phía mật độ dày". (D) Cùng một biến mà trung bình = 5.0, trung vị chỉ 3.4657, p95 tới 14.9787: một biến lệch phải thì "trung bình" dễ gây ảo giác (xem bài <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-9-phan-phoi-mu">4.9</a> về phân phối mũ); khoảng 63.21% lần đo nhanh hơn trung bình.</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p><strong>(a) Các dạng câu của phần này trong PT/FE.</strong></p>
<ul>
<li><strong>Cho f(x) trên một đoạn, tìm "mean/expected value" hoặc "variance/standard deviation"</strong>: tính ∫ x f dx, ∫ x² f dx, rồi V = E(X²) − μ². Từ khoá: "mean", "expected value", "average value of X".</li>
<li><strong>Cho E(X) và E(X²), tìm V(X)</strong> (câu rất nhanh): V = E(X²) − [E(X)]². Phương án nhiễu: bỏ bình phương μ, quên trừ, nhầm với σ. Đề thật từng cho hai số khiến V ra đúng 0; đây là điểm "dễ mà hay sai".</li>
<li><strong>Có hằng số c</strong>: giải c từ "diện tích = 1" rồi mới tính μ (xem bài 4.4).</li>
<li><strong>Biến đổi tuyến tính</strong>: "Find V(3X − 2)", "E(5X + 3)" ⇒ dùng a·μ + b và a²·V.</li>
<li><strong>Mệnh đề đúng/sai</strong>: "which statement is FALSE / NOT TRUE": các mệnh đề về E(X²) ≠ [E(X)]², V ≥ 0, f(x) ≠ P(X = x).</li>
<li><strong>Phân phối có tên (bài 4.6, 4.9)</strong>: đề cho "mean/standard deviation" của đều hoặc mũ; công thức làm sẵn đều bắt nguồn từ tích phân ở bài này.</li>
</ul>
<p><strong>(b) 6 câu trắc nghiệm kiểu đề thật</strong> (số khác đề thật; đáp số kiểm bằng Python bên dưới). Câu 1–4 dùng chung: X có hàm mật độ f(x) = x/8 với 0 ≤ x ≤ 4, bằng 0 ngoài khoảng.</p>
<p><strong>Câu 1.</strong> Find E(X). &nbsp; A. 2.0000 &nbsp; B. 2.6667 &nbsp; C. 8.0000 &nbsp; D. 0.9428</p>
<p><strong>Câu 2.</strong> Find V(X). &nbsp; A. 8.0000 &nbsp; B. 5.3333 &nbsp; C. 0.8889 &nbsp; D. 0.9428</p>
<p><strong>Câu 3.</strong> A continuous random variable X has E(X) = 6 and E(X²) = 40. Find V(X). &nbsp; A. 34 &nbsp; B. 4 &nbsp; C. 2 &nbsp; D. 28</p>
<p><strong>Câu 4.</strong> With X from questions 1–2, let Y = 3X − 2. Find V(Y). &nbsp; A. 2.6667 &nbsp; B. 6.0000 &nbsp; C. 8.0000 &nbsp; D. 0.6667</p>
<p><strong>Câu 5.</strong> X has density f(x) = c · x² for 0 ≤ x ≤ 3 and 0 elsewhere. Find E(X). &nbsp; A. 1.5000 &nbsp; B. 5.4000 &nbsp; C. 20.2500 &nbsp; D. 2.2500</p>
<p><strong>Câu 6.</strong> Which statement is FALSE? &nbsp; (i) V(X) = E(X²) − [E(X)]² &nbsp; (ii) E(5X + 3) = 5E(X) + 3 &nbsp; (iii) E(X²) = [E(X)]² &nbsp; (iv) V(5X + 3) = 25V(X)</p>
<p><strong>Đáp án và lời giải ngắn:</strong></p>
<ul>
<li><strong>Câu 1 — B (2.6667).</strong> Kiểm ∫<sub>0</sub><sup>4</sup> x/8 dx = [x²/16] = 1 ✓. μ = ∫ x²/8 dx = [x³/24]<sub>0</sub><sup>4</sup> = 64/24 = 8/3 ≈ 2.6667. <em>Sai A (2.0000)</em>: trung điểm của [0, 4], chỉ đúng khi f đối xứng; mật độ dốc lên nên μ nằm bên phải trung điểm. <em>Sai C (8.0000)</em>: đó là E(X²), tích phân thừa một x. <em>Sai D</em>: đó là σ.</li>
<li><strong>Câu 2 — C (0.8889).</strong> E(X²) = ∫ x³/8 dx = [x⁴/32]<sub>0</sub><sup>4</sup> = 256/32 = 8; V = 8 − (8/3)² = 8 − 64/9 = 8/9 ≈ 0.8889. <em>Sai A</em>: quên trừ μ². <em>Sai B (5.3333)</em>: trừ μ thay vì μ² (8 − 2.6667). <em>Sai D</em>: σ = √0.8889 = 0.9428, đề hỏi V chứ không phải độ lệch chuẩn.</li>
<li><strong>Câu 3 — B (4).</strong> V = 40 − 6² = 40 − 36 = 4. <em>Sai A (34)</em>: 40 − 6 (không bình phương). <em>Sai C (2)</em>: đó là σ = √4. <em>Sai D (28)</em>: 40 − 2 · 6, nhầm với khai triển (x − μ)².</li>
<li><strong>Câu 4 — C (8.0000).</strong> V(3X − 2) = 3² · V(X) = 9 · 8/9 = 8. <em>Sai A (2.6667)</em>: nhân 3 thay vì 3². <em>Sai B (6.0000)</em>: 9V − 2, nhầm hằng số −2 cũng "đi vào" phương sai. <em>Sai D (0.6667)</em>: 3V − 2, mắc cả hai lỗi.</li>
<li><strong>Câu 5 — D (2.2500).</strong> ∫<sub>0</sub><sup>3</sup> x² dx = 9 ⇒ c = 1/9. μ = (1/9) ∫ x³ dx = (1/9) · 81/4 = 2.25. (Hoặc mẹo: k = 2, b = 3 ⇒ 3 · 3/4 = 2.25.) <em>Sai A</em>: trung điểm 1.5. <em>Sai B (5.4)</em>: đó là E(X²). <em>Sai C (20.25)</em>: quên tìm c (tính ∫ x · x² dx = 81/4).</li>
<li><strong>Câu 6 — (iii).</strong> E(X²) = [E(X)]² là sai (hiệu của chúng là V(X) &gt; 0; ở câu 1–2, E(X²) = 8 còn [E(X)]² = 7.1111). Còn (i), (ii), (iv) đều đúng. <em>Vì sao phương án nhiễu hấp dẫn:</em> nhiều bạn tin V(5X + 3) = 5V(X) + 3 nên tưởng (iv) mới là mệnh đề sai; thực ra (iv) đúng vì V bình phương hệ số và bỏ hằng số.</li>
</ul>
<pre><code class="language-python">import math

def simpson(g, a, b, n=2000):
    h = (b - a) / n
    s = g(a) + g(b)
    for i in range(1, n):
        s += g(a + i * h) * (4 if i % 2 else 2)
    return s * h / 3

# Câu 1-4: f(x) = x/8 trên [0, 4] / Q1-Q4: f(x) = x/8 on [0, 4]
f = lambda x: x / 8
mu = simpson(lambda x: x * f(x), 0, 4)
ex2 = simpson(lambda x: x * x * f(x), 0, 4)
var = ex2 - mu ** 2
print("area =", round(simpson(f, 0, 4), 4))
print("Q1: E(X) =", round(mu, 4), "| distractors: midpoint", 4 / 2, "; E(X^2) =", round(ex2, 4), "; sigma =", round(math.sqrt(var), 4))
print("Q2: V(X) =", round(var, 4), "| distractors: E(X^2) =", round(ex2, 4), "; E(X^2) - mu =", round(ex2 - mu, 4), "; sigma =", round(math.sqrt(var), 4))
print("Q3: V = 40 - 6^2 =", 40 - 6 ** 2, "| distractors: 40 - 6 =", 40 - 6, "; sigma =", math.sqrt(40 - 36), "; 40 - 2*6 =", 40 - 12)
print("Q4: V(3X - 2) =", round(9 * var, 4), "| distractors: 3V =", round(3 * var, 4), "; 9V - 2 =", round(9 * var - 2, 4), "; 3V - 2 =", round(3 * var - 2, 4))
# Câu 5: f(x) = c x^2 trên [0, 3] / Q5: f(x) = c x^2 on [0, 3]
c = 1 / simpson(lambda x: x * x, 0, 3)
mu5 = simpson(lambda x: x * c * x * x, 0, 3)
e2 = simpson(lambda x: x * x * c * x * x, 0, 3)
print("Q5: c =", round(c, 4), "(=1/9) ; E(X) =", round(mu5, 4), "| distractors: midpoint", 1.5, "; E(X^2) =", round(e2, 4), "; without c:", round(simpson(lambda x: x ** 3, 0, 3), 4))
# Câu 6: E(X^2) khác [E(X)]^2 / Q6: E(X^2) differs from [E(X)]^2
print("Q6: E(X^2) =", round(ex2, 4), " [E(X)]^2 =", round(mu ** 2, 4), " -&gt; statement (iii) is FALSE")
# Ví dụ trong khung bẫy: E(X) = 7, E(X^2) = 50 / the example in the trap box
print("Trap box: V = 50 - 7^2 =", 50 - 7 ** 2, "| mistakes: 50 - 7 =", 50 - 7, "; 50 ; 7^2 - 7^2 =", 7 ** 2 - 7 ** 2)</code></pre>
<div class="out">area = 1.0
Q1: E(X) = 2.6667 | distractors: midpoint 2.0 ; E(X^2) = 8.0 ; sigma = 0.9428
Q2: V(X) = 0.8889 | distractors: E(X^2) = 8.0 ; E(X^2) - mu = 5.3333 ; sigma = 0.9428
Q3: V = 40 - 6^2 = 4 | distractors: 40 - 6 = 34 ; sigma = 2.0 ; 40 - 2*6 = 28
Q4: V(3X - 2) = 8.0 | distractors: 3V = 2.6667 ; 9V - 2 = 6.0 ; 3V - 2 = 0.6667
Q5: c = 0.1111 (=1/9) ; E(X) = 2.25 | distractors: midpoint 1.5 ; E(X^2) = 5.4 ; without c: 20.25
Q6: E(X^2) = 8.0  [E(X)]^2 = 7.1111  -&gt; statement (iii) is FALSE
Trap box: V = 50 - 7^2 = 1 | mistakes: 50 - 7 = 43 ; 50 ; 7^2 - 7^2 = 0</div>
<p><strong>(c) Mẹo làm nhanh và tự kiểm.</strong></p>
<ul>
<li>μ phải nằm trong đoạn [a, b]. Mật độ dốc lên (f lớn dần) ⇒ μ lớn hơn trung điểm; dốc xuống ⇒ nhỏ hơn; đối xứng ⇒ đúng bằng tâm.</li>
<li>V(X) ≥ 0 và E(X²) ≥ μ²: ra phương sai âm là chắc chắn sai. σ cùng đơn vị với X, V thì bình phương đơn vị.</li>
<li>Có c ⇒ làm c trước. Đa thức ⇒ ∫ x<sup>n</sup> = x<sup>n+1</sup>/(n + 1). Dạng c·x<sup>k</sup> trên [0, b] ⇒ dùng mẹo μ = b(k + 1)/(k + 2).</li>
<li>Câu cho E(X) và E(X²) ⇒ chỉ một phép trừ, đừng tích phân gì thêm. Bốn phương án thường ứng với bốn lỗi quen, nên đọc kỹ đề hỏi V, σ hay E(X²).</li>
</ul>
<p><strong>(d) Bẫy hay sai.</strong> Quên bình phương μ; nhầm V với σ; lấy trung điểm làm μ; E(h(X)) ≠ h(E(X)) cho h phi tuyến; quên tách tích phân tại điểm gãy (|x|); quên tìm c; tích phân sai cận (đề cho f chỉ trên [0, 2] mà bạn lấy [0, ∞)).</p>

<h3>Ở công ty làm thế nào</h3>
<p><strong>Thời gian phản hồi API.</strong> Dashboard giám sát (Grafana, CloudWatch, Datadog…) thường hiện "average latency". Đó là ước lượng của E(X). Nhưng thời gian phản hồi lệch phải (phần D ở trên): vài request cực chậm kéo trung bình lên, còn người dùng bình thường lại thấy nhanh hơn trung bình. Vì vậy đi làm người ta xem thêm <strong>p95/p99</strong> (phân vị 95/99) và độ lệch σ: ví dụ trung bình 120 ms, σ = 40 ms (số giả định) cho thấy mức dao động; p99 = 800 ms cho thấy đuôi xấu. Muốn tính: Excel <code>=AVERAGE()</code>, <code>=STDEV.S()</code>, <code>=PERCENTILE.INC()</code>; SQL <code>AVG()</code>, <code>STDDEV()</code>, <code>PERCENTILE_CONT(0.95) WITHIN GROUP (ORDER BY ms)</code> (PostgreSQL); Python <code>statistics.mean/stdev/quantiles</code>.</p>
<p><strong>Ước lượng chi phí cloud.</strong> Nếu job chạy X phút và tính phí C = 40 + 25X (phí khởi động + phí theo phút; số giả định, như ví dụ 3), thì chi phí trung bình mỗi job là E(C) = 40 + 25μ và độ biến động là 25σ. Tuyến tính nên tính tắt được, còn nếu phí tăng theo X² (phi tuyến) thì phải tích phân h(x)·f(x) hoặc mô phỏng.</p>
<p><strong>Góc kẻ xấu / sự cố thật.</strong> Hiệu năng "trung bình" của cấu trúc dữ liệu có thể bị kẻ tấn công đẩy về trường hợp xấu. Tháng 12 năm 2011, tại hội nghị Chaos Communication Congress lần 28 (28C3), Alexander Klink và Julian Wälde trình bày kiểu tấn công từ chối dịch vụ bằng "va chạm băm" (hash collision) lên nhiều nền tảng web: bảng băm vốn thêm phần tử rất nhanh <em>trung bình</em>, nhưng kẻ tấn công gửi các khoá được chọn để cùng rơi vào một ngăn, khiến mỗi request tốn thời gian rất lớn. Bài học cho bạn: một con số "trung bình" mô tả người dùng bình thường chứ không bảo vệ bạn trước đầu vào do kẻ xấu chọn. Giới hạn kích thước body, timeout và rate limit là các cách phòng.</p>
<p><strong>Thử nhìn ở cuongthai.com (số giả định):</strong> giả sử thời gian tải một trang bài học trung bình 300 ms, σ = 120 ms. Nếu bạn nén ảnh làm mọi lần tải nhanh hơn 50 ms thì E(X) giảm 50 còn σ giữ nguyên (V(X − 50) = V(X)); nếu đổi đơn vị sang giây (a = 0.001) thì σ nhân 0.001 và V nhân 0.000001.</p>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Dashboard hiện latency trung bình tốt mà người dùng vẫn phàn nàn, vì sao?"</strong> Trả lời: trung bình là E(X), không mô tả đuôi; phân phối lệch phải nên một ít request rất chậm không làm trung bình tăng nhiều nhưng ảnh hưởng người dùng đó. Hãy xem p95/p99 và phương sai.</li>
<li><strong>"Giải thích V(X) = E(X²) − μ²."</strong> Trả lời: khai triển (X − μ)² = X² − 2μX + μ², lấy kỳ vọng từng hạng tử, E(X) = μ nên còn E(X²) − 2μ² + μ² = E(X²) − μ². Hệ quả E(X²) ≥ μ².</li>
<li><strong>"E(1/X) có bằng 1/E(X) không?"</strong> Không, chỉ đúng với hàm tuyến tính. Ví dụ: f(x) = 3x²/8 trên [0, 2] cho E(1/X) = 0.75 còn 1/E(X) ≈ 0.6667. Muốn tính phải tích phân (1/x)·f(x).</li>
</ul>

<h3>★ Nâng cao / ngoài giáo trình (không thi)</h3>
<ul>
<li><strong>Không phải biến nào cũng có kỳ vọng.</strong> Phân phối Cauchy, f(x) = 1 / (π(1 + x²)), có đuôi dày đến mức ∫ x f(x) dx không hội tụ, nên không có μ. Hậu quả: trung bình mẫu <em>không</em> ổn định khi n tăng (luật số lớn không áp dụng). Chạy thử và so với phần B ở trên (nơi trung bình mẫu ổn định dần):
<pre><code class="language-python">import math
import random

# Cauchy: f(x) = 1 / (pi (1 + x^2)); ∫ x f(x) dx không hội tụ / the integral for E(X) does not converge
random.seed(5)
total = 0.0
print("n          sample mean")
for i in range(1, 1000001):
    total += math.tan(math.pi * (random.random() - 0.5))
    if i in (10, 100, 1000, 10000, 100000, 1000000):
        print(f"{i:&lt;10} {total / i:.4f}")
print("Compare: the sample mean of a distribution WITH a mean settles down as n grows.")</code></pre>
<div class="out">n          sample mean
10         0.8128
100        -2.1893
1000       -1.0063
10000      -5.7588
100000     2.0056
1000000    -0.2187
Compare: the sample mean of a distribution WITH a mean settles down as n grows.</div>
Mỗi dòng nhảy lung tung, 1,000,000 mẫu cũng không giúp. Trong thực tế tải dữ liệu "đuôi rất dày" (một số kích thước file, thời gian xử lý) có thể gần giống thế; đây là lý do kỹ sư tin vào phân vị hơn trung bình.</li>
<li><strong>Công thức qua CDF.</strong> Với X ≥ 0: E(X) = ∫<sub>0</sub><sup>∞</sup> (1 − F(x)) dx, tức diện tích "phần còn lại P(X &gt; x)". Thử: f(x) = x/2 trên [0, 2] có P(X &gt; x) = 1 − x²/4, ∫<sub>0</sub><sup>2</sup> (1 − x²/4) dx = 2 − 2/3 = 4/3 ✓.</li>
<li><strong>Bất đẳng thức Jensen.</strong> Với h lồi (đường cong "hình bát"), E(h(X)) ≥ h(E(X)). E(X²) ≥ μ² là trường hợp h(x) = x² (đó chính là V ≥ 0); E(1/X) = 0.75 ≥ 0.6667 là h(x) = 1/x trên x &gt; 0.</li>
<li><strong>Tích phân từng phần cho phân phối mũ</strong> (sẽ gặp ở bài 4.9): f(x) = (1/5) e<sup>−x/5</sup>, x &gt; 0 cho E(X) = ∫ x · f dx = [−x e<sup>−x/5</sup>]<sub>0</sub><sup>∞</sup> + ∫<sub>0</sub><sup>∞</sup> e<sup>−x/5</sup> dx = 0 + 5 = 5, khớp "mean = 5.0" ở phần D (khi đó E(X²) = 50 và V(X) = 25).</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Cho f(x) = 3(1 − x)² với 0 ≤ x ≤ 1 (bằng 0 ngoài khoảng). Trên giấy, kiểm diện tích = 1, rồi tính E(X), E(X²), V(X) và σ. Gợi ý: khai triển (1 − x)² = 1 − 2x + x².</li>
<li>Tính E(100X + 20) và V(100X + 20) bằng quy tắc tuyến tính (không tích phân lại). Tính P(X &lt; μ) bằng F(x) = 1 − (1 − x)³.</li>
<li>Dự đoán trước: μ nằm gần 0 hay gần 1? (Đồ thị f dày ở đâu?) Rồi chạy chương trình dưới để đối chiếu; sửa mã sang mật độ khác (ví dụ f(x) = 2x) và dùng mẹo b(k + 1)/(k + 2) kiểm lại.</li>
</ol><pre><code class="language-python">def simpson(g, a, b, n=2000):
    h = (b - a) / n
    s = g(a) + g(b)
    for i in range(1, n):
        s += g(a + i * h) * (4 if i % 2 else 2)
    return s * h / 3

f = lambda x: 3 * (1 - x) ** 2          # mật độ trên [0, 1] / density on [0, 1]
print("area =", round(simpson(f, 0, 1), 4))
mu = simpson(lambda x: x * f(x), 0, 1)
ex2 = simpson(lambda x: x * x * f(x), 0, 1)
var = ex2 - mu ** 2
print("E(X) =", round(mu, 4), " E(X^2) =", round(ex2, 4), " V(X) =", round(var, 4))
print("E(100X + 20) =", round(100 * mu + 20, 4), " V(100X + 20) =", round(100 ** 2 * var, 4))
print("P(X &lt; mu) = 1 - (1 - mu)^3 =", round(1 - (1 - mu) ** 3, 4))</code></pre>
<div class="out">area = 1.0
E(X) = 0.25  E(X^2) = 0.1  V(X) = 0.0375
E(100X + 20) = 45.0  V(100X + 20) = 375.0
P(X &lt; mu) = 1 - (1 - mu)^3 = 0.5781</div>
<p><strong>Đạt khi:</strong> giấy của bạn ra E(X) = 0.25, E(X²) = 0.1, V(X) = 0.0375 (σ ≈ 0.1936), E(100X + 20) = 45, V(100X + 20) = 375, P(X &lt; μ) ≈ 0.5781, đúng với output Python.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">expected value / mean (kỳ vọng / trung bình) E(X), μ</span><span class="v">∫ x f(x) dx; điểm cân bằng của mật độ.</span></div>
<div class="kv"><span class="k">variance (phương sai) V(X), σ²</span><span class="v">∫ (x − μ)² f(x) dx = E(X²) − μ²; độ xoè quanh μ.</span></div>
<div class="kv"><span class="k">standard deviation (độ lệch chuẩn) σ</span><span class="v">σ = √V(X), cùng đơn vị với X.</span></div>
<div class="kv"><span class="k">probability density function — PDF (hàm mật độ xác suất)</span><span class="v">f(x) ≥ 0, diện tích = 1; trọng số trong tích phân kỳ vọng.</span></div>
<div class="kv"><span class="k">function of a random variable (hàm của biến ngẫu nhiên) h(X)</span><span class="v">E(h(X)) = ∫ h(x) f(x) dx, không cần tìm phân phối của h(X).</span></div>
<div class="kv"><span class="k">linear transformation (biến đổi tuyến tính)</span><span class="v">E(aX + b) = aE(X) + b; V(aX + b) = a²V(X).</span></div>
<div class="kv"><span class="k">symmetric density (mật độ đối xứng)</span><span class="v">đồ thị soi gương qua x = c thì μ = c.</span></div>
<div class="kv"><span class="k">median / percentile (trung vị / phân vị)</span><span class="v">giá trị x có F(x) = 0.5 (trung vị), hoặc 0.95 (p95); khác μ khi lệch.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>E(X) = ∫ x f(x) dx: cùng ý Σ x f(x) của Chương 3, chỉ đổi tổng thành tích phân; là điểm cân bằng của mật độ, luôn nằm trong [a, b].</li>
<li>V(X) = ∫ (x − μ)² f(x) dx = E(X²) − μ², với E(X²) = ∫ x² f(x) dx; V(X) ≥ 0 và σ = √V(X).</li>
<li>E(h(X)) = ∫ h(x) f(x) dx; chỉ riêng h(x) = ax + b mới có quy tắc tắt E(aX + b) = aE(X) + b và V(aX + b) = a²V(X).</li>
<li>Có hằng số c thì giải c trước (diện tích = 1); đối xứng thì μ là tâm, nhưng V không biến mất khi μ = 0.</li>
<li>Bẫy: trung điểm ≠ μ khi f dốc, E(X²) ≠ [E(X)]², quên bình phương μ, nhầm V với σ, quên tách tích phân tại điểm gãy.</li>
<li>Mọi đáp số tính tay đều có thể kiểm bằng Simpson tự viết bằng Python và mô phỏng; trên thực tế hãy xem thêm phân vị chứ đừng chỉ nhìn trung bình.</li>
</ul>
<a class="link-card" href="/exam?course=MAS291" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAS291</span><span class="lc-sub">Luyện đề trắc nghiệm theo kiểu PT/FE để kiểm tra phần kỳ vọng và phương sai.</span></span>
</a>
<a class="link-card" href="/courses/math-for-ml/learn?lessonSlug=math-ml-8-4-bien-ngau-nhien" target="_blank" rel="noopener">
  <span class="lc-ico">🧮</span>
  <span class="lc-body"><span class="lc-title">Toán cho ML — bài 8.4: Biến ngẫu nhiên, kỳ vọng và phương sai</span><span class="lc-sub">Muốn học sâu hơn: cùng chủ đề nhưng nhìn theo góc dữ liệu và học máy.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Python — mô-đun statistics</span><span class="lc-sub">mean, pstdev, quantiles: các hàm tính trung bình, độ lệch và phân vị trên dữ liệu thật.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Expected_value" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Wikipedia — Expected value</span><span class="lc-sub">Định nghĩa kỳ vọng cho biến rời rạc và liên tục, tính chất và ví dụ (tiếng Anh).</span></span>
</a>
</div>
`,
    },
    {
      title: "4.6 — The continuous uniform distribution|||4.6 — Phân phối đều liên tục",
      slug: "mas291-d4-6-deu-lien-tuc",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Hiểu vì sao mật độ đều là 1/(b − a), xác suất là tỉ lệ độ dài, μ = (a + b)/2 và σ² = (b − a)²/12, rồi kiểm bằng random.uniform.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 4 · Lesson 4.6 · Montgomery section 4.5 (continuous uniform distribution) — FLM Chapter 4 (sessions 19–26)</span>
<h2>The continuous uniform distribution: when every point of [a, b] is equally "fair", probability is just a ratio of lengths</h2>
<p class="lead">You walk to a bus stop without checking the timetable, and buses run exactly every 15 minutes: how long will you wait? This is the simplest continuous distribution: the density is flat like a board, so every calculation is one length divided by another. This lesson answers: where f(x) = 1/(b − a) comes from, what the CDF F(x) looks like, why μ = (a + b)/2 and σ² = (b − a)²/12, how to read the keywords in an English exam question, and how to self-check with <code>random.uniform</code> simulation. Afterwards you can solve every "uniform" question of the PT/FE in a few lines, without memorising blindly.</p>
<div class="callout ok"><strong>This corresponds to:</strong> Montgomery &amp; Runger section <strong>4.5</strong> (Continuous Uniform Distribution), FLM section 4.5, <strong>Chapter 4 (sessions 19–26)</strong>, CLO4. Numbering note: on this website the lesson is 4.6 because web lesson 4.4 merges textbook sections 4.1–4.3 and web lesson 4.5 is textbook section 4.4; match the textbook section by <em>name</em>. The lesson builds on density and CDF in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-4-pdf-cdf-lien-tuc">lesson 4.4</a> (probability = area) and on the integral formulas for mean and variance in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-5-ky-vong-lien-tuc">lesson 4.5</a>; here we apply them to the easiest case. <strong>Not taught here:</strong> the normal distribution (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-7-chuan-di-sau">lesson 4.7</a>) and the exponential distribution (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-9-phan-phoi-mu">lesson 4.9</a>). Notation follows Montgomery: variance is written <strong>V(X)</strong> or σ².</div>

<h3>0. Read the notation and keywords before the lesson</h3>
<div class="kv-grid">
<div class="kv"><span class="k">X ~ U(a, b)</span><span class="v">read "X is uniformly distributed on the interval from a to b". The tilde ~ is read "has the distribution"; U stands for Uniform. The two numbers a &lt; b are the endpoints.</span></div>
<div class="kv"><span class="k">a, b</span><span class="v">a is the smallest value X can take, b is the largest. Outside [a, b], X never lands.</span></div>
<div class="kv"><span class="k">f(x) and F(x)</span><span class="v">f(x) is the density (PDF — how thickly probability sits at x), F(x) = P(X ≤ x) is the cumulative distribution function (CDF — probability accumulated from the left up to x). Both from lesson 4.4.</span></div>
<div class="kv"><span class="k">μ (read "mu"), σ (read "sigma"), σ²</span><span class="v">μ is the theoretical mean of X, σ the standard deviation, σ² the variance, written V(X).</span></div>
<div class="kv"><span class="k">√12</span><span class="v">read "square root of 12", equal to 3.4641 (rounded to 4 decimals). It appears in the standard deviation of the uniform distribution.</span></div>
<div class="kv"><span class="k">P(c ≤ X ≤ d)</span><span class="v">read "the probability that X lies from c to d". For a continuous variable, ≤ versus &lt; changes nothing (lesson 4.4).</span></div>
<div class="kv"><span class="k">P(A | B)</span><span class="v">read "the probability of A, given that B has happened". The bar | is read "given that" (lesson 2.4).</span></div>
</div>
<p><strong>Keywords in the exam question that signal this type:</strong></p>
<table>
<thead><tr><th>Keyword in the question</th><th>Meaning</th><th>What to do</th></tr></thead>
<tbody>
<tr><td>"uniform distribution over the interval 4 to 9", "uniformly distributed on [a, b]"</td><td>X is uniform between 4 and 9</td><td>X ~ U(4, 9): a = 4, b = 9</td></tr>
<tr><td>"at random", "randomly selected", "equally likely"</td><td>chosen without preference</td><td>suspect a uniform; check that the question really says "uniform"</td></tr>
<tr><td>"between c and d"</td><td>lies between c and d</td><td>P(c &lt; X &lt; d) = (d − c)/(b − a)</td></tr>
<tr><td>"greater than c", "exceeds c", "more than c"</td><td>larger than c</td><td>P(X &gt; c) = (b − c)/(b − a)</td></tr>
<tr><td>"at least c", "at most c", "no more than c"</td><td>≥ c, ≤ c</td><td>P(X ≥ c) and P(X ≤ c): same numbers as "greater/less" for a continuous variable</td></tr>
<tr><td>"given that", "has already waited"</td><td>a condition is known</td><td>conditional probability: the range shrinks to [c, b]</td></tr>
<tr><td>"mean", "expected", "average" · "standard deviation" · "variance"</td><td>μ · σ · V(X)</td><td>μ = (a + b)/2 · σ = (b − a)/√12 · V = (b − a)²/12</td></tr>
<tr><td>"percentile", "exceeded by only 10%"</td><td>a cut-off value for a given share</td><td>work backwards: x = a + p(b − a)</td></tr>
</tbody>
</table>

<h3>1. A flat density: f(x) = 1/(b − a)</h3>
<p><strong>The idea.</strong> "Uniform" means no place is favoured: every point of [a, b] carries the same "probability thickness". So the graph of f is a horizontal line over [a, b] and zero elsewhere: a <strong>rectangle</strong>. Lesson 4.4 taught that the total area under f must equal 1. The rectangle has base (b − a) and height f, so base × height = 1 gives the height at once.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">"Fair" = flat</span><span class="lz-d">No point is favoured, so the density f takes the same value h at every x in [a, b].</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">A rectangle</span><span class="lz-d">Base is the width b − a, height is h; outside the interval f = 0.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Area = 1</span><span class="lz-d">Base × height = (b − a) · h = 1, hence h = 1/(b − a).</span></div>
<div class="lz-step"><span class="lz-k">Result</span><span class="lz-t">f(x) = 1/(b − a)</span><span class="lz-d">Every probability afterwards is just the area of a smaller rectangle.</span></div>
</div>
<div class="formula"><span class="lbl">Continuous uniform distribution — density (Montgomery 4.5)</span>X ~ U(a, b):&nbsp; f(x) = 1/(b − a) &nbsp;for a ≤ x ≤ b, &nbsp;and f(x) = 0 outside that interval</div>
<ul>
<li><strong>a</strong>: left endpoint (smallest value of X). <strong>b</strong>: right endpoint (largest value), b &gt; a.</li>
<li><strong>b − a</strong>: width (length) of the interval, in the unit of X (minutes, mm, ohms…).</li>
<li><strong>f(x)</strong>: the constant 1/(b − a) on [a, b]. Its unit is "1 per unit of X" (e.g. 1/minute), because f is a <em>density</em>, not a probability.</li>
<li><strong>When it applies:</strong> only when the question says X is uniform (or "all values in the interval are equally likely"). If the density has another shape (x/2, e<sup>−x</sup>…) this is NOT a uniform distribution.</li>
</ul>
<p><strong>Everyday picture.</strong> The dormitory elevator cycles regularly, and you press the button at a moment that is equally likely anywhere in the cycle: the wait is uniform. Or a bus exactly every 15 minutes and you arrive without looking at the timetable: the wait X ~ U(0, 15) minutes. But if you check the timetable first, the wait is no longer uniform; "uniform" is an <em>assumption about how you arrive</em>, not a law of buses.</p>
<p><strong>What if…?</strong></p>
<ul>
<li><strong>The interval is twice as long:</strong> the density halves (the same total probability 1 is spread over a longer stretch). The table below shows it.</li>
<li><strong>The interval is shifted</strong> 100 units to the right: the shape is identical; only a and b change, b − a does not.</li>
<li><strong>A very short interval:</strong> a very high density. U(0, 0.5) has f = 2, bigger than 1. That is perfectly normal because f is not a probability (see the trap right below).</li>
</ul>
<pre><code class="language-python"># Hình chữ nhật của phân phối đều / the rectangle of the uniform distribution
# f(x) = 1/(b - a) trên [a, b]; diện tích = đáy x cao = 1 / area = width x height = 1
print("a      b      width   f(x)=1/(b-a)   area=width*f")
for a, b in [(0, 1), (0, 15), (10, 70), (2.4, 5.2), (0, 0.5), (0, 0.1)]:
    w = b - a
    h = 1 / w
    print(f"{a:&lt;6} {b:&lt;6} {w:&lt;7.2f} {h:&lt;14.4f} {w * h:.4f}")
print()
print("Density is NOT a probability: for U(0, 0.5), f(x) = 2 &gt; 1, yet P(0 &lt;= X &lt;= 0.5) = 1")
print("Doubling the width halves the height:")
for w in (5, 10, 20, 40):
    print(f"width {w:&lt;3} -&gt; height {1 / w:.4f}")</code></pre>
<div class="out">a      b      width   f(x)=1/(b-a)   area=width*f
0      1      1.00    1.0000         1.0000
0      15     15.00   0.0667         1.0000
10     70     60.00   0.0167         1.0000
2.4    5.2    2.80    0.3571         1.0000
0      0.5    0.50    2.0000         1.0000
0      0.1    0.10    10.0000        1.0000

Density is NOT a probability: for U(0, 0.5), f(x) = 2 &gt; 1, yet P(0 &lt;= X &lt;= 0.5) = 1
Doubling the width halves the height:
width 5   -&gt; height 0.2000
width 10  -&gt; height 0.1000
width 20  -&gt; height 0.0500
width 40  -&gt; height 0.0250</div>
<p>The last column is always 1.0000: whatever the height, base × height is 1. For U(0, 0.1) the height is 10.0000, yet the probability that X falls in the whole interval [0, 0.1] is still only 1.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — using f(x) as a probability.</strong> For X ~ U(2, 10), f(x) = 1/8 = 0.125. Do not answer "P(X &gt; 6) = 0.125". A probability is an <em>area</em> = height × length of the interval of interest = 0.125 × 4 = 0.5. Two signs of this mistake: (1) for a continuous variable P(X = c) = 0, not f(c); (2) f can exceed 1 (like U(0, 0.5)), while a probability never does. The distractor "0.0500" in question 1 of the 🎯 section is exactly this mistake.</p></div>

<h3>2. Probability = ratio of lengths, and the CDF</h3>
<p><strong>Intuition.</strong> Probability is area under f (lesson 4.4). Under f over a sub-interval [c, d] sits a rectangle of height 1/(b − a) and base (d − c), whose area is (d − c)/(b − a). In words: <em>probability = (length of the part you care about) ÷ (length of the whole interval)</em>. Like a dart thrown evenly onto a plank: the chance of hitting a stretch equals that stretch's share of the length.</p>
<div class="formula"><span class="lbl">Probability for the uniform distribution (ratio of lengths)</span>P(c ≤ X ≤ d) = (d − c) / (b − a) &nbsp;for a ≤ c ≤ d ≤ b<br>P(X &gt; c) = (b − c) / (b − a) &nbsp;·&nbsp; P(X &lt; d) = (d − a) / (b − a)</div>
<ul>
<li><strong>c, d</strong>: the two ends of the sub-interval you care about (read from the question: "between c and d").</li>
<li><strong>d − c</strong>: length of the sub-interval; <strong>b − a</strong>: length of the whole interval.</li>
<li><strong>Clipping rule:</strong> if c or d lies outside [a, b], clip it to a or b before computing (see the trap). &lt; versus ≤ does not matter for a continuous variable.</li>
</ul>
<p>The cumulative distribution function F(x) = P(X ≤ x) is the area accumulated from a up to x, so it rises <em>evenly</em>, as a straight line from 0 to 1:</p>
<div class="formula"><span class="lbl">CDF of the uniform distribution (Montgomery 4.5)</span>F(x) = 0 &nbsp;if x &lt; a<br>F(x) = (x − a) / (b − a) &nbsp;if a ≤ x &lt; b<br>F(x) = 1 &nbsp;if x ≥ b</div>
<p>Example with U(0, 15) (the bus):</p>
<table>
<thead><tr><th>x (minutes)</th><th>0</th><th>3.75</th><th>7.5</th><th>11.25</th><th>15</th></tr></thead>
<tbody><tr><td>F(x) = x/15</td><td>0</td><td>0.25</td><td>0.5</td><td>0.75</td><td>1</td></tr></tbody>
</table>
<p>Points 3.75 minutes apart give four equal steps of 0.25: that is what "uniform" means. From here comes the <strong>percentile</strong> (the value below which p of the observations lie): solve F(x) = p to get x<sub>p</sub> = a + p(b − a). The median (p = 0.5) is a + 0.5(b − a) = (a + b)/2.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Given</span><span class="lz-v">X ~ U(a, b) and a question in words ("between", "exceeds", "given that"…)</span></div>
<div class="lz-layer"><span class="lz-k">Draw</span><span class="lz-v">A rectangle over [a, b]; shade the part the question asks about; if the shading sticks out of [a, b], clip it</span></div>
<div class="lz-layer"><span class="lz-k">Measure</span><span class="lz-v">length of the shaded part = d − c (no integral, no table)</span></div>
<div class="lz-layer"><span class="lz-k">Divide</span><span class="lz-v">P = (d − c) / (b − a); check: 0 ≤ P ≤ 1</span></div>
</div>
<p><strong>Conditional probability: the cut-down range is still uniform.</strong> Suppose you have already waited c minutes and no bus has come, i.e. you know X &gt; c. What remains possible is [c, b], still flat, so for c ≤ d ≤ b:</p>
<div class="formula"><span class="lbl">Conditional (uses the definition P(A | B) = P(A ∩ B) / P(B) from lesson 2.4)</span>P(X &gt; d | X &gt; c) = P(X &gt; d) / P(X &gt; c) = (b − d) / (b − c) &nbsp;for a ≤ c ≤ d ≤ b</div>
<p>Because X &gt; d implies X &gt; c, the intersection of the two events is just X &gt; d. A remarkable consequence: the uniform distribution <strong>HAS memory</strong> (it is NOT memoryless): knowing you have already waited 10 minutes changes the probability. For U(0, 15), after waiting 10 minutes, P(waiting more than 2 further minutes) = (15 − 12)/(15 − 10) = 0.6, far below P(X &gt; 2) = 0.8667 of a newcomer. The longer you wait, the sooner the bus must arrive; this is the opposite of the exponential distribution (lesson 4.9), the only continuous distribution that is truly memoryless.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — an interval sticking out of [a, b], and forgetting to clip.</strong> X ~ U(95, 105) and the question asks P(X &gt; 110)? The answer is 0 (X cannot exceed b), not (105 − 110)/10 = −0.5. Likewise P(X &lt; 90) = 0, and P(90 &lt; X &lt; 100) only counts the part from 95 to 100, i.e. 0.5. Self-check rule: a negative answer or one larger than 1 is certainly wrong; before dividing, replace c by max(c, a) and d by min(d, b).</p></div>

<h3>3. Mean μ and variance σ²</h3>
<div class="formula"><span class="lbl">Mean and variance (Montgomery 4.5)</span>μ = E(X) = (a + b) / 2<br>σ² = V(X) = (b − a)² / 12 &nbsp;&nbsp;·&nbsp;&nbsp; σ = (b − a) / √12 ≈ 0.2887 · (b − a)</div>
<ul>
<li><strong>μ</strong>: the midpoint of the interval. <strong>σ²</strong>: the variance, whose unit is the square of X's unit (minutes² if X is in minutes). <strong>σ</strong>: the standard deviation, in the same unit as X.</li>
<li>The square sits on the width (b − a)², NOT on b and a separately, and 12 is a fixed constant (independent of a and b).</li>
<li><strong>Condition:</strong> true only for U(a, b). Other distributions (x/2 on [0, 2], exponential…) have their own formulas or need integration as in lesson 4.5.</li>
</ul>
<p><strong>Intuition for μ.</strong> The rectangle is symmetric about its midpoint, so its balance point is exactly the middle: μ = (a + b)/2, which is also the median. No integral is needed, but we prove it anyway (four steps below), using the formulas of lesson 4.5.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Mean: E(X) = ∫ x/(b − a) dx</div><div class="lz-nsub">The integral from a to b gives (b² − a²) / (2(b − a)). Since b² − a² = (b − a)(b + a), it simplifies to μ = (a + b)/2.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Second moment: E(X²) = ∫ x²/(b − a) dx</div><div class="lz-nsub">Gives (b³ − a³) / (3(b − a)). Since b³ − a³ = (b − a)(a² + ab + b²), we get E(X²) = (a² + ab + b²) / 3.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Variance: V(X) = E(X²) − μ²</div><div class="lz-nsub">(a² + ab + b²)/3 − (a + b)²/4 = [4(a² + ab + b²) − 3(a + b)²] / 12 = (a² − 2ab + b²) / 12.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Result: V(X) = (b − a)² / 12</div><div class="lz-nsub">Because a² − 2ab + b² = (b − a)². The Python section 🐍 checks it by numeric integration for five pairs (a, b).</div></div></div>
</div>
<p><strong>Intuition for the number 12.</strong> Move the origin to the midpoint: with width w = b − a, X deviates from μ by an amount spread evenly from −w/2 to +w/2. Variance is the average of (deviation)², and ∫ y² dy carries a factor 1/3: the average of y² over [−w/2, w/2] is (w/2)²/3 = w²/12. So "12" is 4 (from the half-width squared) times 3 (from ∫ y² = y³/3). Hence σ = (w/2)/√3 ≈ 0.577 · (half-width): the standard deviation is about 29% of the whole width (0.2887 · w).</p>
<p><strong>What if…?</strong> The table below (from program 06 in the Python section) shows: <em>shifting</em> the interval does not change V; <em>doubling</em> the width doubles σ and quadruples V.</p>
<table>
<thead><tr><th>interval</th><th>width</th><th>V(X) = (b − a)²/12</th><th>σ = (b − a)/√12</th></tr></thead>
<tbody>
<tr><td>[0, 6]</td><td>6</td><td>3.0000</td><td>1.7321</td></tr>
<tr><td>[0, 12]</td><td>12</td><td>12.0000</td><td>3.4641</td></tr>
<tr><td>[0, 24]</td><td>24</td><td>48.0000</td><td>6.9282</td></tr>
<tr><td>[100, 106]</td><td>6</td><td>3.0000</td><td>1.7321</td></tr>
</tbody>
</table>
<p><strong>Working backwards (very common in exams).</strong> Given μ and V(X), find a and b: from V = (b − a)²/12 we get b − a = √(12 V); from μ = (a + b)/2 we get a + b = 2μ. Solve the pair: a = μ − (b − a)/2 and b = μ + (b − a)/2. Example 3 below does it in full.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — writing the wrong variance formula.</strong> For U(0, 9) the correct answer is V = 81/12 = 6.75 (and σ = 2.5981). Four familiar mistakes: (1) (b − a)/12 = 0.75, forgetting the square; (2) (b − a)²/6 = 13.5, using 6 instead of 12; (3) (b − a)/2 = 4.5, which is the half-width (and the mean when a = 0), not the variance; (4) giving V when the question asks for σ (or the reverse). Read carefully whether the question says "variance" or "standard deviation", since real exams like to put both numbers side by side as options.</p></div>

<h3>✍ Worked examples by hand</h3>
<p><strong>Example 1 (easy) — waiting at a bus stop.</strong> A bus runs every 15 minutes and you arrive at random without looking at the timetable, so the wait is X ~ U(0, 15) minutes. Find (a) P(X &lt; 5), (b) P(X ≥ 12), (c) P(4 ≤ X ≤ 9), (d) μ, V(X), σ, (e) given that you have already waited 10 minutes with no bus, the probability of waiting more than 2 further minutes.</p>
<ul>
<li><strong>Recognise:</strong> "uniformly/at random" + range 0 to 15 ⇒ a = 0, b = 15, width b − a = 15, f = 1/15 = 0.0667.</li>
<li>(a) P(X &lt; 5) = (5 − 0)/15 = 5/15 = <strong>0.3333</strong>.</li>
<li>(b) P(X ≥ 12) = (15 − 12)/15 = 3/15 = <strong>0.2000</strong>.</li>
<li>(c) P(4 ≤ X ≤ 9) = (9 − 4)/15 = 5/15 = <strong>0.3333</strong>.</li>
<li>(d) μ = (0 + 15)/2 = <strong>7.5</strong>; V(X) = 15²/12 = 225/12 = <strong>18.75</strong>; σ = √18.75 = <strong>4.3301</strong>.</li>
<li>(e) Given X &gt; 10, what remains is [10, 15] (length 5). "Wait more than 2 further minutes" means X &gt; 12: P(X &gt; 12 | X &gt; 10) = (15 − 12)/(15 − 10) = 3/5 = <strong>0.6000</strong>. Compare P(X &gt; 2) = 13/15 = 0.8667 for a newcomer.</li>
<li><strong>Conclusion:</strong> the average wait is 7.5 minutes (exactly half the cycle), and about one third of waits are under 5 minutes. Python checks it, with a simulation of 200000 arrivals:</li>
</ul>
<pre><code class="language-python">import math
import random

# Ví dụ 1: xe buýt 15 phút một chuyến, X ~ U(0, 15) / Example 1: a bus every 15 min, X ~ U(0, 15)
a, b = 0, 15

def prob(c, d):
    # P(c &lt;= X &lt;= d): cắt khoảng [c, d] cho vừa [a, b] rồi lấy độ dài / clip [c, d] to [a, b], take the length
    lo, hi = max(c, a), min(d, b)
    return max(0, hi - lo) / (b - a)

print("f(x) =", round(1 / (b - a), 4))
print("P(X &lt; 5)        =", round(prob(a, 5), 4))
print("P(X &gt;= 12)      =", round(prob(12, b), 4))
print("P(4 &lt;= X &lt;= 9)  =", round(prob(4, 9), 4))
print("P(X &gt; 20)       =", round(prob(20, 30), 4), " (outside [0, 15])")
mu = (a + b) / 2
var = (b - a) ** 2 / 12
print("mean mu         =", round(mu, 4))
print("variance V(X)   =", round(var, 4))
print("sigma           =", round(math.sqrt(var), 4))

# Mô phỏng 200000 lần đến trạm / simulate 200000 arrivals
random.seed(291)
n = 200000
w = [random.uniform(a, b) for _ in range(n)]
print("simulation:")
print("  P(X &lt; 5)       ~", round(sum(x &lt; 5 for x in w) / n, 4))
print("  P(X &gt;= 12)     ~", round(sum(x &gt;= 12 for x in w) / n, 4))
print("  P(4 &lt;= X &lt;= 9) ~", round(sum(4 &lt;= x &lt;= 9 for x in w) / n, 4))
print("  mean           ~", round(sum(w) / n, 4))

# Có điều kiện: đã chờ 10 phút rồi, còn phải chờ thêm hơn 2 phút? / conditional: already waited 10 min
print("P(X &gt; 12 | X &gt; 10) =", round(prob(12, b) / prob(10, b), 4), " = (15-12)/(15-10)")
print("P(X &gt; 2)           =", round(prob(2, b), 4), " (uniform HAS memory: 0.6 ≠ 0.8667)")</code></pre>
<div class="out">f(x) = 0.0667
P(X &lt; 5)        = 0.3333
P(X &gt;= 12)      = 0.2
P(4 &lt;= X &lt;= 9)  = 0.3333
P(X &gt; 20)       = 0.0  (outside [0, 15])
mean mu         = 7.5
variance V(X)   = 18.75
sigma           = 4.3301
simulation:
  P(X &lt; 5)       ~ 0.3339
  P(X &gt;= 12)     ~ 0.1995
  P(4 &lt;= X &lt;= 9) ~ 0.3332
  mean           ~ 7.4992
P(X &gt; 12 | X &gt; 10) = 0.6  = (15-12)/(15-10)
P(X &gt; 2)           = 0.8667  (uniform HAS memory: 0.6 ≠ 0.8667)</div>
<p>The simulation (0.3339, 0.1995, 0.3332, 7.4992) is close to theory (0.3333, 0.2, 0.3333, 7.5); the small gaps appear because there are only 200000 runs. The last two lines show 0.6 versus 0.8667.</p>

<p><strong>Example 2 (medium) — resistors in a batch.</strong> The measured resistance of a batch of components is uniformly distributed between 95 and 105 ohms (an invented example). Find (a) P(X &gt; 102.5), (b) P(97 &lt; X &lt; 103), (c) P(X &gt; 110), (d) the value c exceeded by only 10% of components, (e) μ, σ, and the probability that X is within one σ of μ.</p>
<ul>
<li><strong>Recognise:</strong> "uniform over the interval 95 to 105" ⇒ a = 95, b = 105, b − a = 10, f = 0.1.</li>
<li>(a) "greater than" ⇒ P(X &gt; 102.5) = (105 − 102.5)/10 = 2.5/10 = <strong>0.2500</strong>.</li>
<li>(b) "between" ⇒ P(97 &lt; X &lt; 103) = (103 − 97)/10 = <strong>0.6000</strong>.</li>
<li>(c) 110 lies outside [95, 105] ⇒ P(X &gt; 110) = <strong>0</strong> (not a negative number).</li>
<li>(d) "only 10% exceed c" means P(X &gt; c) = 0.10 ⇒ (105 − c)/10 = 0.10 ⇒ 105 − c = 1 ⇒ c = <strong>104</strong>. (Same as the 90th percentile: a + 0.9 · 10 = 104.)</li>
<li>(e) μ = (95 + 105)/2 = <strong>100</strong>; σ = 10/√12 = 10/3.4641 = <strong>2.8868</strong>. The interval (μ − σ, μ + σ) = (97.1132, 102.8868) has length 2σ = 5.7735, so P = 5.7735/10 = <strong>0.5774</strong>.</li>
<li><strong>Conclusion:</strong> 25% of components exceed 102.5 ohms. And only about 57.7% of values lie within one σ of μ, lower than the 68.27% of the bell curve (lesson 4.7): the uniform distribution is "flat", so it has no long tails but does not pile up in the middle either.</li>
</ul>
<pre><code class="language-python">import math

# Ví dụ 2: điện trở X ~ U(95, 105) ohm / Example 2: resistor X ~ U(95, 105) ohm
a, b = 95, 105

def prob(c, d):
    lo, hi = max(c, a), min(d, b)
    return max(0, hi - lo) / (b - a)

mu = (a + b) / 2
sigma = (b - a) / math.sqrt(12)
print("mu =", mu, " sigma =", round(sigma, 4))
print("P(X &gt; 102.5)         =", round(prob(102.5, b), 4))
print("P(97 &lt; X &lt; 103)      =", round(prob(97, 103), 4))
print("P(X &gt; 110)           =", round(prob(110, 200), 4))
print("P(X &lt; 90)            =", round(prob(0, 90), 4))
# Tính ngược: P(X &gt; c) = 0.10  =&gt;  c = b - 0.10 (b - a) / reverse problem
c = b - 0.10 * (b - a)
print("c with P(X &gt; c) = 0.10 :", round(c, 4))
# Phân vị p: x_p = a + p (b - a) / percentile p
for p in (0.25, 0.50, 0.90):
    print(f"percentile {int(p * 100)}: x = {a + p * (b - a):.4f}")
# Trong vòng 1 sigma quanh mu / within 1 sigma of mu
print("P(|X - mu| &lt; sigma)  =", round(prob(mu - sigma, mu + sigma), 4), " (normal curve would give 0.6827)")</code></pre>
<div class="out">mu = 100.0  sigma = 2.8868
P(X &gt; 102.5)         = 0.25
P(97 &lt; X &lt; 103)      = 0.6
P(X &gt; 110)           = 0.0
P(X &lt; 90)            = 0.0
c with P(X &gt; c) = 0.10 : 104.0
percentile 25: x = 97.5000
percentile 50: x = 100.0000
percentile 90: x = 104.0000
P(|X - mu| &lt; sigma)  = 0.5774  (normal curve would give 0.6827)</div>

<p><strong>Example 3 (hard, FE level) — given μ and V(X), find a, b, then a conditional probability.</strong> X ~ U(a, b) has mean 25 and variance 12 (an invented example). Find a and b; find P(X &lt; 23.5); find P(X &gt; 29 | X &gt; 22).</p>
<ul>
<li><strong>Recognise:</strong> the "mean" and "variance" of a uniform distribution are given ⇒ use the two formulas backwards to find a, b.</li>
<li>From V = (b − a)²/12 = 12 ⇒ (b − a)² = 144 ⇒ b − a = 12 (a width is positive).</li>
<li>From μ = (a + b)/2 = 25 ⇒ a + b = 50.</li>
<li>Add the two equations: 2b = 62 ⇒ <strong>b = 31</strong>; a = 50 − 31 = <strong>19</strong>. Check: (19 + 31)/2 = 25 ✓; 12²/12 = 12 ✓.</li>
<li>P(X &lt; 23.5) = (23.5 − 19)/12 = 4.5/12 = <strong>0.3750</strong>.</li>
<li>P(X &gt; 29 | X &gt; 22) = (31 − 29)/(31 − 22) = 2/9 = <strong>0.2222</strong>. (Long way: P(X &gt; 29) = 2/12 and P(X &gt; 22) = 9/12, dividing gives 2/9.)</li>
<li><strong>Conclusion:</strong> X runs from 19 to 31; among the cases that already exceed 22, only 22.2% go on to exceed 29. The program solves backwards, computes the probabilities, then checks the condition by filtering simulated samples:</li>
</ul>
<pre><code class="language-python">import math
import random

# Ví dụ 3: biết mean = 25, V(X) = 12, tìm a, b / Example 3: mean = 25, V(X) = 12, find a, b
mu, var = 25, 12
width = math.sqrt(12 * var)     # (b - a)^2 / 12 = V  =&gt;  b - a = sqrt(12 V)
a = mu - width / 2              # a + b = 2 mu  và  b - a = width
b = mu + width / 2
print("b - a =", round(width, 4), " a =", round(a, 4), " b =", round(b, 4))
print("check mean:", (a + b) / 2, " check variance:", round((b - a) ** 2 / 12, 4))

def prob(c, d):
    lo, hi = max(c, a), min(d, b)
    return max(0, hi - lo) / (b - a)

print("P(X &lt; 23.5)           =", round(prob(a, 23.5), 4))
print("P(X &gt; 27)             =", round(prob(27, b), 4))
# Có điều kiện: P(X &gt; 29 | X &gt; 22) = P(X &gt; 29) / P(X &gt; 22) / conditional probability
num = prob(29, b)
den = prob(22, b)
print("P(X &gt; 29 | X &gt; 22)    =", round(num / den, 4), " = (b-29)/(b-22) =", round((b - 29) / (b - 22), 4))
# Kiểm bằng cách lọc mẫu mô phỏng / check by filtering simulated samples
random.seed(291)
s = [random.uniform(a, b) for _ in range(300000)]
kept = [x for x in s if x &gt; 22]
print("simulation: kept", len(kept), "of", len(s))
print("simulation: P(X &gt; 29 | X &gt; 22) ~", round(sum(x &gt; 29 for x in kept) / len(kept), 4))</code></pre>
<div class="out">b - a = 12.0  a = 19.0  b = 31.0
check mean: 25.0  check variance: 12.0
P(X &lt; 23.5)           = 0.375
P(X &gt; 27)             = 0.3333
P(X &gt; 29 | X &gt; 22)    = 0.2222  = (b-29)/(b-22) = 0.2222
simulation: kept 225192 of 300000
simulation: P(X &gt; 29 | X &gt; 22) ~ 0.2217</div>
<p>The simulation kept 225192 of 300000 samples (those &gt; 22, a share of 0.7506 ≈ 9/12) and among them 0.2217 exceed 29, close to 2/9 = 0.2222.</p>

<p><strong>Example 4 (application) — rounding error.</strong> A ruler is read and rounded to the nearest millimetre. If the true length has an "arbitrary" fractional part, the error E = (reading) − (truth) lies in (−0.5, 0.5) mm and can be treated as E ~ U(−0.5, 0.5). Find μ, σ, P(|E| &gt; 0.4) and compare with an experiment.</p>
<ul>
<li><strong>Recognise:</strong> a = −0.5, b = 0.5, width 1; f = 1.</li>
<li>μ = (−0.5 + 0.5)/2 = <strong>0</strong> (rounding favours neither direction).</li>
<li>V = 1²/12 = 0.0833; σ = 1/√12 = <strong>0.2887</strong> mm.</li>
<li>"|E| &gt; 0.4" means E &lt; −0.4 or E &gt; 0.4: two tails, each of length 0.1 ⇒ P = 0.1 + 0.1 = <strong>0.2000</strong>. (Or 1 − [0.4 − (−0.4)]/1 = 1 − 0.8 = 0.2.)</li>
<li>Rounding to 0.01 (two-decimal money) gives width 0.01, so σ = 0.01/√12 = <strong>0.002887</strong>.</li>
<li><strong>Conclusion:</strong> one rounding error is small and unbiased; its standard deviation is always about 0.29 times the rounding unit. Run it to see:</li>
</ul>
<pre><code class="language-python">import math
import random
import statistics

# Ví dụ 4: sai số làm tròn tới mm, E ~ U(-0.5, 0.5) / Example 4: rounding error to the nearest mm
a, b = -0.5, 0.5
print("mean =", (a + b) / 2, " V =", round((b - a) ** 2 / 12, 4), " sigma =", round(math.sqrt((b - a) ** 2 / 12), 4))
print("P(|E| &gt; 0.4) =", round(1 - (0.4 - (-0.4)) / (b - a), 4))
print("P(E in [0.1, 0.3]) =", round((0.3 - 0.1) / (b - a), 4))

# Thực nghiệm: đo 200000 chiều dài thật, đọc làm tròn tới mm / experiment: round 200000 true lengths
random.seed(291)
errs = []
for _ in range(200000):
    true_len = random.uniform(0, 300)      # chiều dài thật (mm) / true length
    errs.append(round(true_len) - true_len)  # sai số = đọc được - thật / reading minus truth
print("measured: mean error  =", round(statistics.mean(errs), 4))
print("measured: sigma       =", round(statistics.pstdev(errs), 4))
print("measured: P(|E| &gt; 0.4) =", round(sum(abs(e) &gt; 0.4 for e in errs) / len(errs), 4))
print("min / max error:", round(min(errs), 4), "/", round(max(errs), 4))

# Làm tròn tới 0.01 (xu): khoảng rộng 0.01 / rounding to 0.01: width 0.01
print("round to 0.01: sigma =", round(0.01 / math.sqrt(12), 6))</code></pre>
<div class="out">mean = 0.0  V = 0.0833  sigma = 0.2887
P(|E| &gt; 0.4) = 0.2
P(E in [0.1, 0.3]) = 0.2
measured: mean error  = -0.0012
measured: sigma       = 0.2883
measured: P(|E| &gt; 0.4) = 0.1996
min / max error: -0.5 / 0.5
round to 0.01: sigma = 0.002887</div>
<p>The experiment on 200000 measurements gives σ = 0.2883 and P(|E| &gt; 0.4) = 0.1996, with the smallest and largest errors hugging −0.5 and 0.5: in line with theory.</p>

<h3>🐍 Check it with Python</h3>
<p>How to run: save each program as a .py file (e.g. <code>06-kiem-cong-thuc.py</code>), open a terminal and type <code>python3 06-kiem-cong-thuc.py</code> (Mac/Linux) or <code>py 06-kiem-cong-thuc.py</code> (Windows). Only the standard library is needed; nothing to install.</p>
<p><strong>A. Check the formulas for μ and V by numeric integration.</strong> The program computes ∫ x f(x) dx and ∫ x² f(x) dx with Simpson's rule (cut the interval into many thin strips and add, as in lesson 4.4) and compares with (a + b)/2 and (b − a)²/12:</p>
<pre><code class="language-python">import math

# Kiểm mu = (a+b)/2 và V = (b-a)^2/12 bằng tích phân số (Simpson) / check with numeric integration
def simpson(g, a, b, n=2000):
    h = (b - a) / n
    s = g(a) + g(b)
    for i in range(1, n):
        s += g(a + i * h) * (4 if i % 2 else 2)
    return s * h / 3

print("a      b      mu(int)   mu(formula)  V(int)     V(formula)")
for a, b in [(0, 1), (2, 6), (10, 70), (-0.5, 0.5), (3.5, 9.5)]:
    f = lambda x: 1 / (b - a)
    mu = simpson(lambda x: x * f(x), a, b)
    ex2 = simpson(lambda x: x * x * f(x), a, b)
    var = ex2 - mu ** 2
    print(f"{a:&lt;6} {b:&lt;6} {mu:&lt;9.4f} {(a + b) / 2:&lt;12.4f} {var:&lt;10.4f} {(b - a) ** 2 / 12:.4f}")

print()
print("E(X^2) = (a^2 + ab + b^2)/3 for U(2, 6):", round((4 + 12 + 36) / 3, 4), "vs integral", round(simpson(lambda x: x * x / 4, 2, 6), 4))
print()
print("Scaling and shifting (sigma = (b-a)/sqrt(12)):")
print("interval       width  V(X)     sigma")
for a, b in [(0, 6), (0, 12), (0, 24), (100, 106), (-3, 3)]:
    print(f"[{a}, {b}]".ljust(14), f"{b - a:&lt;6} {(b - a) ** 2 / 12:&lt;8.4f} {(b - a) / math.sqrt(12):.4f}")
print("1/sqrt(12) =", round(1 / math.sqrt(12), 4), " so sigma is about 0.2887 x width")</code></pre>
<div class="out">a      b      mu(int)   mu(formula)  V(int)     V(formula)
0      1      0.5000    0.5000       0.0833     0.0833
2      6      4.0000    4.0000       1.3333     1.3333
10     70     40.0000   40.0000      300.0000   300.0000
-0.5   0.5    0.0000    0.0000       0.0833     0.0833
3.5    9.5    6.5000    6.5000       3.0000     3.0000

E(X^2) = (a^2 + ab + b^2)/3 for U(2, 6): 17.3333 vs integral 17.3333

Scaling and shifting (sigma = (b-a)/sqrt(12)):
interval       width  V(X)     sigma
[0, 6]         6      3.0000   1.7321
[0, 12]        12     12.0000  3.4641
[0, 24]        24     48.0000  6.9282
[100, 106]     6      3.0000   1.7321
[-3, 3]        6      3.0000   1.7321
1/sqrt(12) = 0.2887  so sigma is about 0.2887 x width</div>
<p>The "int" (numeric integral) and "formula" columns coincide for all five pairs (a, b), including an interval with negative numbers and an interval far from the origin. That is numerical evidence that the formulas are right, and E(X²) = (a² + ab + b²)/3 matches too (17.3333 for U(2, 6)).</p>
<p><strong>B. <code>random.uniform</code> and the law of large numbers.</strong> Python's <code>random.uniform(a, b)</code> is really just a + (b − a) · <code>random()</code>, where <code>random()</code> gives a number in [0, 1). That is, you "stretch" an even number on [0, 1) into an even number on [a, b]. (The Python docs add: the endpoint b may or may not appear because of floating-point rounding.) The simulation shows that as the sample grows, the mean, σ and the share P(X &lt; 5) approach theory, and the histogram is flat:</p>
<pre><code class="language-python">import random
import statistics

# random.uniform(a, b) = a + (b - a) * random() / the definition of random.uniform
random.seed(1)
u = [random.random() for _ in range(3)]
random.seed(1)
v = [random.uniform(2, 10) for _ in range(3)]
print("random()          :", [round(x, 4) for x in u])
print("2 + 8 * random()  :", [round(2 + 8 * x, 4) for x in u])
print("uniform(2, 10)    :", [round(x, 4) for x in v])
print("identical:", [2 + 8 * x for x in u] == v)

# Luật số lớn: mẫu càng lớn càng gần lý thuyết / law of large numbers, X ~ U(0, 15)
random.seed(291)
a, b = 0, 15
print()
print("n          mean     sigma    P(X&lt;5)")
s = s2 = k = 0
for i in range(1, 1000001):
    x = random.uniform(a, b)
    s += x
    s2 += x * x
    k += x &lt; 5
    if i in (10, 100, 1000, 10000, 100000, 1000000):
        m = s / i
        sd = (s2 / i - m * m) ** 0.5
        print(f"{i:&lt;10} {m:&lt;8.4f} {sd:&lt;8.4f} {k / i:.4f}")
print("theory     7.5000   4.3301   0.3333")

# Biểu đồ cột bằng ký tự: 100000 mẫu, 10 ngăn / ASCII histogram: 100000 samples, 10 bins
random.seed(7)
bins = [0] * 10
for _ in range(100000):
    bins[int(random.uniform(0, 15) / 1.5)] += 1
print()
print("bin          count   (each # = 500)")
for i, c in enumerate(bins):
    print(f"[{i * 1.5:&gt;4.1f},{(i + 1) * 1.5:&gt;4.1f})  {c:&lt;7} {'#' * round(c / 500)}")
print("expected count per bin: 10000")</code></pre>
<div class="out">random()          : [0.1344, 0.8474, 0.7638]
2 + 8 * random()  : [3.0749, 8.7795, 8.1102]
uniform(2, 10)    : [3.0749, 8.7795, 8.1102]
identical: True

n          mean     sigma    P(X&lt;5)
10         9.7846   3.0634   0.1000
100        8.0071   4.2993   0.3100
1000       7.5417   4.3939   0.3290
10000      7.5809   4.3459   0.3278
100000     7.5073   4.3332   0.3325
1000000    7.5058   4.3314   0.3332
theory     7.5000   4.3301   0.3333

bin          count   (each # = 500)
[ 0.0, 1.5)  9963    ####################
[ 1.5, 3.0)  10099   ####################
[ 3.0, 4.5)  10094   ####################
[ 4.5, 6.0)  10035   ####################
[ 6.0, 7.5)  9848    ####################
[ 7.5, 9.0)  10120   ####################
[ 9.0,10.5)  9967    ####################
[10.5,12.0)  9963    ####################
[12.0,13.5)  10006   ####################
[13.5,15.0)  9905    ####################
expected count per bin: 10000</div>
<p>The line "identical: True" shows that <code>uniform(2, 10)</code> and 2 + 8 · <code>random()</code> produce exactly the same numbers under the same <code>seed</code> (the starting value that makes results repeatable). The table shows that for n = 10 the mean 9.7846 is far from 7.5, while for n = 1,000,000 it is just 7.5058. The histogram has ten equal bins with about 10000 samples each: a flat plane, true to the meaning of "uniform". With another <code>seed</code> each number shifts slightly but the pattern stays.</p>

<h3>🎯 What the exam asks</h3>
<p><strong>(a) The question types for this topic in the PT/FE.</strong></p>
<ul>
<li><strong>"between" or "greater than" probability</strong> on a given interval: the most frequent type. Given the interval and two marks, compute length over length; plausible distractors are f(x) = 1/(b − a) (forgetting to multiply by the length), the complement, or dividing by the wrong length.</li>
<li><strong>"Find the mean and standard deviation"</strong> of U(a, b): real exams put two numbers side by side, with the <em>variance</em> as a distractor instead of the standard deviation and an option with the decimal point slipped in the mean; "None of the others" is often an option too.</li>
<li><strong>Working backwards</strong> (given μ, σ² find a, b, or find a percentile): rarer, but it separates those who understand from those who memorise.</li>
<li><strong>Conditional</strong> ("given that", "has already waited"): less common; the distractor is forgetting the condition.</li>
<li><strong>Concept:</strong> true/false statements about f(x), P(X = c) = 0, F(x) rising linearly, V(X); "which statement is TRUE" style.</li>
</ul>
<p><strong>(b) 6 multiple-choice questions in the style of the real exam</strong> (numbers differ from the real exam; answers checked by the Python below).</p>
<p><strong>Question 1.</strong> A filling machine delivers an amount of liquid that is uniformly distributed between 490 and 510 millilitres. Find the probability that a randomly chosen bottle contains between 495 and 502 millilitres. &nbsp; A. 0.0500 &nbsp; B. 0.3500 &nbsp; C. 0.6500 &nbsp; D. 0.4667</p>
<p><strong>Question 2.</strong> Let X be a continuous uniform random variable over [3.5, 9.5]. Find the mean and the standard deviation of X. &nbsp; A. 6.5 and 1.7321 &nbsp; B. 6.5 and 3.0000 &nbsp; C. 6.5 and 0.5000 &nbsp; D. 3.0 and 1.7321</p>
<p><strong>Question 3.</strong> X is uniformly distributed over [a, b] with mean 20 and variance 3. Find b. &nbsp; A. 21.7321 &nbsp; B. 23 &nbsp; C. 26 &nbsp; D. 38</p>
<p><strong>Question 4.</strong> The access time of a cache is uniformly distributed over [2, 10] milliseconds. Find the 90th percentile, i.e. the time exceeded by only 10% of accesses. &nbsp; A. 7.2 &nbsp; B. 9.0 &nbsp; C. 9.2 &nbsp; D. 2.8</p>
<p><strong>Question 5.</strong> The waiting time for an elevator is uniform over [0, 60] seconds. Given that you have already waited 20 seconds, find the probability that the total wait exceeds 35 seconds. &nbsp; A. 0.4167 &nbsp; B. 0.6250 &nbsp; C. 0.7500 &nbsp; D. 0.3750</p>
<p><strong>Question 6.</strong> Let X ~ U(a, b). Which statement is TRUE? &nbsp; A. P(X = c) = 1/(b − a) for every c in [a, b]. &nbsp; B. V(X) = (b − a)/12. &nbsp; C. The density f(x) = 1/(b − a) can be larger than 1. &nbsp; D. E(X) = (b − a)/2.</p>
<p><strong>Answers and short solutions:</strong></p>
<ul>
<li><strong>Question 1 — B (0.3500).</strong> "between" type ⇒ (502 − 495)/(510 − 490) = 7/20 = 0.35. <em>Wrong A (0.0500)</em>: that is f(x) = 1/20, a height and not an area. <em>Wrong C (0.6500)</em>: the complement 1 − 0.35. <em>Wrong D (0.4667)</em>: 7/15, dividing by the length from 495 to 510 instead of the whole interval.</li>
<li><strong>Question 2 — A.</strong> μ = (3.5 + 9.5)/2 = 6.5; σ = (9.5 − 3.5)/√12 = 6/3.4641 = 1.7321. <em>Wrong B</em>: 3.0 is V(X), but the question asks for the standard deviation. <em>Wrong C</em>: 6/12 = 0.5, forgetting both the root and the square. <em>Wrong D</em>: 3.0 is the half-width (b − a)/2, mistaken for the mean.</li>
<li><strong>Question 3 — B (23).</strong> V = 3 ⇒ (b − a)² = 36 ⇒ b − a = 6; a + b = 40 ⇒ b = (40 + 6)/2 = 23 (a = 17). <em>Wrong A (21.7321)</em>: μ + σ, thinking σ is the half-width. <em>Wrong C (26)</em>: μ + (b − a), adding the whole width instead of half. <em>Wrong D (38)</em>: using b − a = 12V = 36 (forgetting the root, wrong direction of the 12) and then μ + 18.</li>
<li><strong>Question 4 — C (9.2).</strong> The 90th percentile is x with F(x) = 0.9: x = 2 + 0.9 · 8 = 9.2. (Same idea: P(X &gt; x) = 0.10 ⇒ 10 − x = 0.8.) <em>Wrong A (7.2)</em>: 0.9 · 8 forgetting to add a. <em>Wrong B (9.0)</em>: 0.9 · b = 0.9 · 10, forgetting the interval starts at 2. <em>Wrong D (2.8)</em>: that is the 10th percentile, wrong side.</li>
<li><strong>Question 5 — B (0.6250).</strong> "Given that… already waited 20" ⇒ the condition X &gt; 20; we need P(X &gt; 35 | X &gt; 20) = (60 − 35)/(60 − 20) = 25/40 = 0.625. <em>Wrong A (0.4167)</em>: P(X &gt; 35) = 25/60, forgetting the condition. <em>Wrong C (0.7500)</em>: P(X &gt; 15) = 45/60, treating "15 more seconds" as a fresh start from 0 (forgetting at most 40 seconds remain). <em>Wrong D (0.3750)</em>: 15/40, the opposite part.</li>
<li><strong>Question 6 — C.</strong> For example U(0, 0.5) has f = 1/0.5 = 2 &gt; 1. A is false because P(X = c) = 0 for a continuous variable (1/(b − a) is a density). B is false: V = (b − a)²/12 (for U(0, 6): 3, not 0.5). D is false: μ = (a + b)/2 (for U(10, 20): 15, not 5). <em>Why A is tempting:</em> many students treat f(x) as the probability of the point x, which is right in the discrete chapter but wrong in the continuous one.</li>
</ul>
<pre><code class="language-python">import math

# Câu 1: U[490, 510] ml, P(495 &lt; X &lt; 502) / Q1
a, b = 490, 510
print("Q1: P(495 &lt; X &lt; 502) =", round((502 - 495) / (b - a), 4), "| distractors: f(x) =", round(1 / (b - a), 4),
      "; complement =", round(1 - 7 / 20, 4), "; 7/(b-495) =", round(7 / (b - 495), 4))
# Câu 2: U[3.5, 9.5], mean và sigma / Q2
a, b = 3.5, 9.5
print("Q2: mean =", (a + b) / 2, " sigma =", round((b - a) / math.sqrt(12), 4),
      "| distractors: V =", round((b - a) ** 2 / 12, 4), "; (b-a)/12 =", round((b - a) / 12, 4), "; (b-a)/2 =", (b - a) / 2)
# Câu 3: mean 20, V = 3, tìm b / Q3
mu, v = 20, 3
w = math.sqrt(12 * v)
print("Q3: b - a =", round(w, 4), " b =", round(mu + w / 2, 4), " a =", round(mu - w / 2, 4),
      "| distractors: mu + (b-a) =", mu + w, "; mu + 12V/2 =", mu + 12 * v / 2, "; mu + sigma =", round(mu + math.sqrt(v), 4))
# Câu 4: phân vị 90 của U(2, 10) / Q4
a, b = 2, 10
print("Q4: 90th percentile =", round(a + 0.9 * (b - a), 4),
      "| distractors: 0.9 b =", 0.9 * b, "; 0.9 (b-a) =", round(0.9 * (b - a), 4), "; 10th percentile =", round(a + 0.1 * (b - a), 4))
# Câu 5: U(0, 60), P(X &gt; 35 | X &gt; 20) / Q5
a, b = 0, 60
print("Q5: P(X &gt; 35 | X &gt; 20) =", round((b - 35) / (b - 20), 4),
      "| distractors: P(X &gt; 35) =", round((b - 35) / (b - a), 4), "; P(X &gt; 15) =", round((b - 15) / (b - a), 4), "; 15/40 =", round(15 / 40, 4))
# Câu 6: khẳng định đúng về U(a, b) / Q6
print("Q6: U(0, 0.5): f(x) =", 1 / 0.5, "&gt; 1  -&gt; statement C is TRUE")
print("    B check, U(0, 6): V =", 6 ** 2 / 12, "but (b-a)/12 =", 6 / 12, " -&gt; B false")
print("    D check, U(10, 20): mean =", (10 + 20) / 2, "but (b-a)/2 =", (20 - 10) / 2, " -&gt; D false")
print("    A check, U(0, 4): P(X = 1) = 0 but 1/(b-a) =", 1 / 4, " -&gt; A false")
# Hộp bẫy: U(0, 9) / trap box: U(0, 9)
import math as _m
print("Trap box U(0, 9): V =", 9 ** 2 / 12, " sigma =", round(_m.sqrt(9 ** 2 / 12), 4),
      "| mistakes: 9/12 =", 9 / 12, "; 81/6 =", 81 / 6, "; 9/2 =", 9 / 2)</code></pre>
<div class="out">Q1: P(495 &lt; X &lt; 502) = 0.35 | distractors: f(x) = 0.05 ; complement = 0.65 ; 7/(b-495) = 0.4667
Q2: mean = 6.5  sigma = 1.7321 | distractors: V = 3.0 ; (b-a)/12 = 0.5 ; (b-a)/2 = 3.0
Q3: b - a = 6.0  b = 23.0  a = 17.0 | distractors: mu + (b-a) = 26.0 ; mu + 12V/2 = 38.0 ; mu + sigma = 21.7321
Q4: 90th percentile = 9.2 | distractors: 0.9 b = 9.0 ; 0.9 (b-a) = 7.2 ; 10th percentile = 2.8
Q5: P(X &gt; 35 | X &gt; 20) = 0.625 | distractors: P(X &gt; 35) = 0.4167 ; P(X &gt; 15) = 0.75 ; 15/40 = 0.375
Q6: U(0, 0.5): f(x) = 2.0 &gt; 1  -&gt; statement C is TRUE
    B check, U(0, 6): V = 3.0 but (b-a)/12 = 0.5  -&gt; B false
    D check, U(10, 20): mean = 15.0 but (b-a)/2 = 5.0  -&gt; D false
    A check, U(0, 4): P(X = 1) = 0 but 1/(b-a) = 0.25  -&gt; A false
Trap box U(0, 9): V = 6.75  sigma = 2.5981 | mistakes: 9/12 = 0.75 ; 81/6 = 13.5 ; 9/2 = 4.5</div>
<p><strong>(c) Quick tips and self-checks.</strong></p>
<ul>
<li>Immediately draw a line segment a → b, mark c and d, then measure: probability = length of the part you care about ÷ length of the whole. The result is always in [0, 1]; negative or above 1 is wrong.</li>
<li>μ must sit exactly midway between a and b. σ ≈ 0.29 × (b − a): quick mental estimate, e.g. width 6 ⇒ σ ≈ 1.7. A σ bigger than half the width is wrong.</li>
<li>Percentile: x<sub>p</sub> = a + p(b − a). The 90th percentile is 90% of the way from a to b; do not forget to add a.</li>
<li>With "given that" ⇒ shrink the range to [c, b]; the denominator is (b − c), not (b − a).</li>
<li>For "mean and standard deviation" questions: spot which option is V (σ²) and discard it; σ is always smaller than half the width.</li>
</ul>
<p><strong>(d) Frequent traps.</strong> (1) Using f(x) as a probability. (2) Forgetting to clip an interval that sticks out of [a, b]. (3) Writing (b − a)/12 or (b − a)²/6 instead of (b − a)²/12. (4) Confusing V and σ. (5) Using (b − a)/2 as the mean. (6) A conditional question but still dividing by (b − a). (7) Treating every "randomly" as uniform: use U(a, b) only when the question clearly says uniform/equally likely over an interval.</p>

<h3>How it works at a company</h3>
<p><strong>A/B bucketing by hashing the user id.</strong> To show 10% of cuongthai.com users (assumed numbers) a new interface, you hash the user id into a number u in [0, 1) and put u &lt; 0.10 into the test group. With a good hash, u is nearly U(0, 1), so exactly 10% of users fall in the test group, and the chance of joining equals the "length of the segment" 0.10, just as this lesson teaches. Program 11 (A) checks this with 100000 ids: the share comes out near 10%. In practice this check is called a sample-ratio mismatch (SRM) check; to go deeper see the Statistics &amp; Data Science course <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-3-bay-ab">lesson 8.3 (traps of A/B tests)</a>.</p>
<p><strong>Retry with jitter (random delay).</strong> When a server fails, if 1000 clients all wait exactly 2 seconds and retry together, the server receives all 1000 requests at once. The cure: each client waits a random time <code>random.uniform(0, 2)</code> seconds. Part B of the program below shows the peak dropping from 1000 to about 61 requests per 0.1-second slot (theoretical average 1000 · 0.1/2 = 50). The technique is called exponential backoff with jitter; the AWS architecture blog has an article about it (2015).</p>
<pre><code class="language-python">import hashlib
import random

# A. Chia nhóm A/B bằng băm id người dùng / A/B bucketing by hashing the user id
def bucket(user_id):
    h = hashlib.md5(user_id.encode()).hexdigest()
    return int(h[:8], 16) / 16 ** 8          # số trong [0, 1), mong đợi "đều" / a number in [0, 1), expected uniform

N = 100000
u = [bucket(f"user-{i}") for i in range(N)]
print("A. hash bucketing, N =", N)
print("   mean of u         ~", round(sum(u) / N, 4), " (uniform: 0.5000)")
print("   share with u&lt;0.10 ~", round(sum(x &lt; 0.10 for x in u) / N, 4), " (target 0.1000)")
print("   share with u&lt;0.50 ~", round(sum(x &lt; 0.50 for x in u) / N, 4), " (target 0.5000)")

# B. Retry có jitter: 1000 client thử lại trong 2 giây / retry with jitter, 1000 clients, 2 seconds
random.seed(291)
clients = 1000
fixed = [2.0] * clients
jitter = [random.uniform(0, 2.0) for _ in range(clients)]
def peak(times):
    slots = {}
    for t in times:
        k = int(t * 10)                      # ô 0.1 giây / 0.1-second slot
        slots[k] = slots.get(k, 0) + 1
    return max(slots.values())
print("B. requests in the busiest 0.1 s slot, 1000 clients:")
print("   fixed delay 2 s   :", peak(fixed))
print("   uniform(0, 2) s   :", peak(jitter), " (average per slot = 1000 x 0.1 / 2 = 50)")</code></pre>
<div class="out">A. hash bucketing, N = 100000
   mean of u         ~ 0.5007  (uniform: 0.5000)
   share with u&lt;0.10 ~ 0.0987  (target 0.1000)
   share with u&lt;0.50 ~ 0.4984  (target 0.5000)
B. requests in the busiest 0.1 s slot, 1000 clients:
   fixed delay 2 s   : 1000
   uniform(0, 2) s   : 61  (average per slot = 1000 x 0.1 / 2 = 50)</div>
<p><strong>Tools.</strong> Python <code>random.uniform(a, b)</code>; Node.js <code>Math.random()</code> (uniform on [0, 1), multiply by (b − a) and add a); Java/Spring <code>ThreadLocalRandom.current().nextDouble(a, b)</code>; Excel <code>=RAND()</code> for U(0, 1) and <code>=a+(b-a)*RAND()</code> for U(a, b); uniform integers (discrete) use <code>random.randint</code> or <code>=RANDBETWEEN()</code> (see lesson <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-5-deu-nhi-thuc">3.5</a>). Background on random numbers and <code>seed</code> is in the Machine Learning course <a href="/courses/machine-learning/learn?lessonSlug=ml-3-4-random-seed">lesson 3.4</a>; to see "uniform" in the picture of distributions that ML uses, see Math for ML <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-8-5-phan-phoi">lesson 8.5</a>.</p>
<p><strong>The attacker's angle / a real incident.</strong> "Uniformly random" for simulation is very different from "unpredictable" for security. The MDN documentation states plainly that <code>Math.random()</code> does not provide cryptographically secure random numbers; for tokens, OTP codes and keys you must use <code>crypto.randomBytes</code>/<code>crypto.randomInt</code> (Node.js) or <code>SecureRandom</code> (Java). A real incident: in May 2008 it was discovered that the OpenSSL package shipped in Debian (CVE-2008-0166) had a change that left its random number generator with almost no "seed" entropy, so the SSH/SSL keys it generated fell within a set of only some tens of thousands of possibilities, which an attacker could enumerate. Lesson: choosing "uniformly" from a set that is too small lets an attacker try them all; safety comes from the size of the space and real entropy, not from a function named "random".</p>
<h3>The interviewer will ask</h3>
<ul>
<li><strong>"What distribution does <code>Math.random()</code> return? How do you get an integer from 1 to 6?"</strong> Answer: approximately uniform on [0, 1). Use <code>Math.floor(Math.random() * 6) + 1</code>: stretch to uniform on [0, 6), take the integer part to get 0 to 5 (discrete uniform), add 1. Remember not to use it for passwords or tokens.</li>
<li><strong>"Why does retry need jitter?"</strong> Answer: if every client waits the same fixed time, they retry together and create a new burst (a thundering herd); adding a uniform random delay U(0, T) spreads the requests out, leaving a peak of about (total count) × (slot width)/T.</li>
<li><strong>"How do you assign 10% of users to an A/B test by id, and what must you check?"</strong> Answer: hash the id, convert to a number u in [0, 1), the test group is u &lt; 0.1 so each person always lands in the same group. Check that the actual share is close to 10% (SRM) and that the hash is really uniform.</li>
</ul>

<h3>★ Advanced / beyond the textbook (not examined)</h3>
<ul>
<li><strong>Waiting time when buses are not punctual.</strong> Example 1 gives an average wait of 7.5 minutes because buses are regular. If buses arrive haphazardly (random gaps between buses, still averaging 15 minutes), a person arriving at random waits about 15 minutes on average: double. The reason: you are more likely to land in the longer gaps. The gap distribution used here is the exponential distribution (lesson 4.9).</li>
<li><strong>Sums of uniforms turn bell-shaped.</strong> Each U(0, 1) has V = 1/12, so the sum of 12 of them minus 6 has mean 0 and variance 12 · (1/12) = 1; its shape is already close to normal. This is the first step towards the Central Limit Theorem (Chapter 6).</li>
<li><strong>Making other distributions from uniform numbers.</strong> With U ~ U(0, 1), the variable −15 · ln(1 − U) has an exponential distribution with mean 15 (the "inverse transform" technique: invert the CDF). Computers generate every distribution from a uniform generator.</li>
</ul>
<pre><code class="language-python">import bisect
import math
import random

# A. Tổng 12 số U(0,1) trừ 6: mean 0, V = 12 x (1/12) = 1 / sum of 12 uniforms minus 6
random.seed(11)
n = 200000
z = [sum(random.random() for _ in range(12)) - 6 for _ in range(n)]
m = sum(z) / n
sd = (sum(x * x for x in z) / n - m * m) ** 0.5
print("A. sum of 12 U(0,1) minus 6:")
print("   mean  ~", round(m, 4), " (theory 0)")
print("   sigma ~", round(sd, 4), " (theory", round(math.sqrt(12 / 12), 4), ")")
print("   P(-1 &lt; S &lt; 1) ~", round(sum(-1 &lt; x &lt; 1 for x in z) / n, 4), " (bell curve: 0.6827)")
print("   P(S &gt; 1.96)   ~", round(sum(x &gt; 1.96 for x in z) / n, 4), " (bell curve: 0.0250)")

# B. Nghịch lý thời gian chờ / waiting-time paradox: same mean gap 15 min
random.seed(5)
T = 15 * 100000
bus = []
t = 0.0
while t &lt; T:
    t += random.expovariate(1 / 15)          # khoảng cách ngẫu nhiên, trung bình 15 / random gaps, mean 15
    bus.append(t)
waits = []
for _ in range(100000):
    p = random.uniform(0, T - 1000)           # hành khách đến ngẫu nhiên đều / passenger arrives uniformly
    waits.append(bus[bisect.bisect_left(bus, p)] - p)
print("B. buses with RANDOM gaps (mean 15): mean wait ~", round(sum(waits) / len(waits), 4))
even = [(-random.uniform(0, T)) % 15 for _ in range(100000)]
print("   buses EXACTLY every 15 min:       mean wait ~", round(sum(even) / len(even), 4))

# C. Biến đổi nghịch đảo: U(0,1) -&gt; phân phối mũ trung bình 15 / inverse transform
random.seed(3)
x = [-15 * math.log(1 - random.random()) for _ in range(200000)]
print("C. -15 ln(1 - U): mean ~", round(sum(x) / len(x), 4), " P(X &lt; 5) ~", round(sum(v &lt; 5 for v in x) / len(x), 4),
      " (exact", round(1 - math.exp(-5 / 15), 4), ")")</code></pre>
<div class="out">A. sum of 12 U(0,1) minus 6:
   mean  ~ -0.0011  (theory 0)
   sigma ~ 1.001  (theory 1.0 )
   P(-1 &lt; S &lt; 1) ~ 0.6781  (bell curve: 0.6827)
   P(S &gt; 1.96)   ~ 0.025  (bell curve: 0.0250)
B. buses with RANDOM gaps (mean 15): mean wait ~ 15.0912
   buses EXACTLY every 15 min:       mean wait ~ 7.5064
C. -15 ln(1 - U): mean ~ 14.9963  P(X &lt; 5) ~ 0.2815  (exact 0.2835 )</div>
<p>Part A: σ = 1.001 is close to 1 and P(−1 &lt; S &lt; 1) = 0.6781 is close to the bell curve's 0.6827. Part B: 15.0912 versus 7.5064. Part C: 14.9963 is close to 15, and P(X &lt; 5) = 0.2815 is close to 0.2835 (1 − e<sup>−1/3</sup>). The discrete uniform distribution (lesson 3.5, e.g. a die) has a different variance formula: for the integers 1 to n, V = (n² − 1)/12; do not confuse it with the continuous (b − a)²/12.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>The delay before a client retries is X ~ U(1, 5) seconds (assumed numbers). On paper, find f(x), P(X &gt; 4), P(2.2 &lt; X &lt; 3.4).</li>
<li>Find μ and σ, then find c such that P(X &lt; c) = 0.8.</li>
<li>Predict first: is σ larger or smaller than half the width? Why? Then run the program to compare; change a, b to U(10, 14) and check whether σ changes.</li>
</ol>
<pre><code class="language-python">import math

# Thực hành: thời gian chờ retry X ~ U(1, 5) giây (số giả định) / practice: retry delay X ~ U(1, 5) seconds
a, b = 1, 5
def prob(c, d):
    lo, hi = max(c, a), min(d, b)
    return max(0, hi - lo) / (b - a)

print("f(x)               =", round(1 / (b - a), 4))
print("P(X &gt; 4)           =", round(prob(4, b), 4))
print("P(2.2 &lt; X &lt; 3.4)   =", round(prob(2.2, 3.4), 4))
print("mean               =", (a + b) / 2)
print("sigma              =", round((b - a) / math.sqrt(12), 4))
print("c with P(X &lt; c)=0.8 =", round(a + 0.8 * (b - a), 4))</code></pre>
<div class="out">f(x)               = 0.25
P(X &gt; 4)           = 0.25
P(2.2 &lt; X &lt; 3.4)   = 0.3
mean               = 3.0
sigma              = 1.1547
c with P(X &lt; c)=0.8 = 4.2</div>
<p><strong>Done when:</strong> your paper gives f = 0.25, P(X &gt; 4) = 0.25, P(2.2 &lt; X &lt; 3.4) = 0.3, μ = 3, σ ≈ 1.1547, c = 4.2, matching the Python output; and with U(10, 14) you see σ is still 1.1547 (shifting the interval does not change σ).</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">continuous uniform distribution U(a, b)</span><span class="v">flat density 1/(b − a) on [a, b]; probability = ratio of lengths.</span></div>
<div class="kv"><span class="k">interval</span><span class="v">the set of values from a to b; length b − a.</span></div>
<div class="kv"><span class="k">density f(x)</span><span class="v">the height of the rectangle, not a probability; can exceed 1.</span></div>
<div class="kv"><span class="k">cumulative distribution function — CDF F(x)</span><span class="v">(x − a)/(b − a) within [a, b]; rises straight from 0 to 1.</span></div>
<div class="kv"><span class="k">mean / variance / standard deviation</span><span class="v">(a + b)/2 · (b − a)²/12 · (b − a)/√12.</span></div>
<div class="kv"><span class="k">percentile</span><span class="v">x<sub>p</sub> = a + p(b − a): the value below which p of the observations lie.</span></div>
<div class="kv"><span class="k">given that</span><span class="v">a condition: shrink to [c, b], still uniform; the denominator is b − c.</span></div>
<div class="kv"><span class="k">seed</span><span class="v">the starting value of a random number generator; the same seed gives the same sequence.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>X ~ U(a, b): a flat density f(x) = 1/(b − a) on [a, b], zero outside; the height comes from "area = 1", and f can exceed 1 because it is not a probability.</li>
<li>Probability = length of the part of interest ÷ (b − a): P(c ≤ X ≤ d) = (d − c)/(b − a); clip intervals that stick out of [a, b]; ≤ versus &lt; makes no difference.</li>
<li>F(x) = (x − a)/(b − a) within [a, b] (a straight line from 0 to 1); percentile x<sub>p</sub> = a + p(b − a); a condition X &gt; c shrinks the range to [c, b].</li>
<li>μ = (a + b)/2 (the midpoint, also the median); V(X) = (b − a)²/12; σ = (b − a)/√12 ≈ 0.2887 (b − a); σ is unchanged by shifting and doubles when the width doubles.</li>
<li>Keywords: "uniform over the interval", "between", "exceeds", "given that", "mean/standard deviation"; traps: f used as a probability, forgetting to clip, confusing V and σ, forgetting the square.</li>
<li>Every answer can be checked with a <code>random.uniform</code> simulation and numeric integration; at work "uniform" hides behind A/B bucketing, retry jitter and rounding error, but it is not for security.</li>
</ul>
<a class="link-card" href="/exam?course=MAS291" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">MAS291 exam room</span><span class="lc-sub">Practise PT/FE-style multiple-choice questions to test the "uniform" types of this lesson.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/random.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Python docs — random</span><span class="lc-sub">Describes random(), uniform(a, b), seed() and the note about the endpoint b.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Continuous_uniform_distribution" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Wikipedia — Continuous uniform distribution</span><span class="lc-sub">A summary of the formulas, characteristic function and other properties for further reading.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 4 · Bài 4.6 · Montgomery mục 4.5 (phân phối đều liên tục) — FLM Chương 4 (buổi 19–26)</span>
<h2>Phân phối đều liên tục: khi mọi điểm trong đoạn [a, b] đều "công bằng" như nhau, xác suất chỉ là tỉ lệ độ dài</h2>
<p class="lead">Bạn ra trạm xe buýt mà không xem lịch, xe cứ 15 phút một chuyến: bạn sẽ chờ bao lâu? Đây là phân phối liên tục đơn giản nhất: mật độ phẳng như một tấm ván, nên mọi phép tính chỉ là chia độ dài cho độ dài. Bài này trả lời: hàm mật độ f(x) = 1/(b − a) đến từ đâu, CDF F(x) trông thế nào, vì sao μ = (a + b)/2 và σ² = (b − a)²/12, cách đọc từ khoá tiếng Anh trong đề, và cách tự kiểm bằng mô phỏng <code>random.uniform</code>. Học xong bạn giải được mọi câu "uniform" của PT/FE trong vài dòng mà không học vẹt.</p>
<div class="callout ok"><strong>Phần này ứng với:</strong> Montgomery &amp; Runger mục <strong>4.5</strong> (Continuous Uniform Distribution — phân phối đều liên tục), FLM mục 4.5, <strong>Chương 4 (buổi 19–26)</strong>, CLO4. Lưu ý đánh số: trên web bài này mang số 4.6 vì bài 4.4 của web gộp các mục 4.1–4.3 của giáo trình và bài 4.5 là mục 4.4 của giáo trình; bạn nhận mục giáo trình theo <em>tên</em>. Bài dựa trên hàm mật độ và CDF ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-4-pdf-cdf-lien-tuc">bài 4.4</a> (xác suất = diện tích) và công thức kỳ vọng, phương sai bằng tích phân ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-5-ky-vong-lien-tuc">bài 4.5</a>; ở đây ta áp chúng vào trường hợp dễ nhất. <strong>Chưa dạy ở đây:</strong> phân phối chuẩn (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-7-chuan-di-sau">bài 4.7</a>) và phân phối mũ (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-9-phan-phoi-mu">bài 4.9</a>). Ký hiệu đúng Montgomery: phương sai viết <strong>V(X)</strong> hoặc σ².</div>

<h3>0. Đọc ký hiệu và từ khoá trước khi vào bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">X ~ U(a, b)</span><span class="v">đọc "X có phân phối đều trên đoạn từ a đến b". Dấu ~ (gạch lượn) đọc là "có phân phối"; U đứng cho Uniform (đều). Hai số a &lt; b là hai đầu mút của đoạn.</span></div>
<div class="kv"><span class="k">a, b</span><span class="v">a là giá trị nhỏ nhất X có thể nhận, b là giá trị lớn nhất. Ngoài đoạn [a, b] thì X không bao giờ rơi vào.</span></div>
<div class="kv"><span class="k">f(x) và F(x)</span><span class="v">f(x) là hàm mật độ (PDF — độ "dày" xác suất tại x), F(x) = P(X ≤ x) là hàm phân phối tích lũy (CDF — cumulative, xác suất dồn từ trái tới x). Đã học ở bài 4.4.</span></div>
<div class="kv"><span class="k">μ (đọc "muy"), σ (đọc "xích-ma thường"), σ²</span><span class="v">μ là trung bình lý thuyết của X, σ là độ lệch chuẩn, σ² là phương sai, viết V(X). Đề tiếng Anh: mean = μ, standard deviation = σ, variance = V(X).</span></div>
<div class="kv"><span class="k">√12</span><span class="v">đọc "căn bậc hai của 12", bằng 3.4641 (làm tròn 4 chữ số thập phân). Số này xuất hiện trong độ lệch chuẩn của phân phối đều.</span></div>
<div class="kv"><span class="k">P(c ≤ X ≤ d)</span><span class="v">đọc "xác suất để X nằm từ c đến d". Với biến liên tục, ≤ hay &lt; không đổi kết quả (bài 4.4).</span></div>
<div class="kv"><span class="k">P(A | B)</span><span class="v">đọc "xác suất của A, biết rằng B đã xảy ra". Dấu | đọc là "biết rằng" (xem bài 2.4).</span></div>
</div>
<p><strong>Từ khoá tiếng Anh trong đề báo hiệu dạng bài này:</strong></p>
<table>
<thead><tr><th>Từ khoá trong đề</th><th>Nghĩa Việt</th><th>Việc cần làm</th></tr></thead>
<tbody>
<tr><td>"uniform distribution over the interval 4 to 9", "uniformly distributed on [a, b]"</td><td>phân phối đều trên khoảng từ 4 đến 9</td><td>X ~ U(4, 9): a = 4, b = 9</td></tr>
<tr><td>"at random", "randomly selected", "equally likely"</td><td>chọn ngẫu nhiên, đồng khả năng</td><td>nghi ngờ phân phối đều; xem đề có nói "đều" không</td></tr>
<tr><td>"between c and d"</td><td>nằm giữa c và d</td><td>P(c &lt; X &lt; d) = (d − c)/(b − a)</td></tr>
<tr><td>"greater than c", "exceeds c", "more than c"</td><td>lớn hơn c, vượt quá c</td><td>P(X &gt; c) = (b − c)/(b − a)</td></tr>
<tr><td>"at least c", "at most c", "no more than c"</td><td>ít nhất c, nhiều nhất c</td><td>P(X ≥ c) và P(X ≤ c): cùng con số với "greater" và "less" vì biến liên tục</td></tr>
<tr><td>"given that", "has already waited"</td><td>biết rằng, đã chờ rồi</td><td>xác suất có điều kiện: đoạn bị cắt còn [c, b]</td></tr>
<tr><td>"mean", "expected", "average" · "standard deviation" · "variance"</td><td>trung bình · độ lệch chuẩn · phương sai</td><td>μ = (a + b)/2 · σ = (b − a)/√12 · V = (b − a)²/12</td></tr>
<tr><td>"percentile", "exceeded by only 10%"</td><td>phân vị, chỉ 10% vượt quá</td><td>tính ngược: x = a + p(b − a)</td></tr>
</tbody>
</table>

<h3>1. Mật độ phẳng: f(x) = 1/(b − a)</h3>
<p><strong>Ý tưởng.</strong> "Đều" nghĩa là không có chỗ nào được ưu tiên: mọi điểm trong [a, b] "dày xác suất" như nhau. Vậy đồ thị của f là một đường nằm ngang trên đoạn [a, b] và bằng 0 ở ngoài: một <strong>hình chữ nhật</strong>. Bài 4.4 dạy rằng tổng diện tích dưới f phải bằng 1. Hình chữ nhật có đáy là (b − a) và cao là f, nên đáy × cao = 1 cho ra ngay chiều cao.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">"Công bằng" = phẳng</span><span class="lz-d">Không điểm nào được ưu tiên, nên mật độ f có cùng một giá trị h ở mọi x thuộc [a, b].</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Hình chữ nhật</span><span class="lz-d">Đáy là độ rộng b − a, cao là h; ngoài đoạn thì f = 0.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Diện tích = 1</span><span class="lz-d">Đáy × cao = (b − a) · h = 1, suy ra h = 1/(b − a).</span></div>
<div class="lz-step"><span class="lz-k">Kết quả</span><span class="lz-t">f(x) = 1/(b − a)</span><span class="lz-d">Mọi xác suất sau đó chỉ là diện tích của hình chữ nhật con.</span></div>
</div>
<div class="formula"><span class="lbl">Phân phối đều liên tục — hàm mật độ (Montgomery 4.5)</span>X ~ U(a, b):&nbsp; f(x) = 1/(b − a) &nbsp;với a ≤ x ≤ b, &nbsp;và f(x) = 0 ở ngoài đoạn đó</div>
<ul>
<li><strong>a</strong>: đầu mút trái (giá trị nhỏ nhất của X). <strong>b</strong>: đầu mút phải (giá trị lớn nhất), b &gt; a.</li>
<li><strong>b − a</strong>: độ rộng (độ dài) của đoạn, cùng đơn vị với X (phút, mm, ohm…).</li>
<li><strong>f(x)</strong>: giá trị hằng 1/(b − a) trên [a, b]. Đơn vị là "1 trên đơn vị của X" (ví dụ 1/phút), vì f là <em>mật độ</em> chứ không phải xác suất.</li>
<li><strong>Điều kiện áp dụng:</strong> chỉ dùng khi đề nói X phân phối đều (hoặc "mọi giá trị trong khoảng đồng khả năng"). Nếu đề cho mật độ dạng khác (x/2, e<sup>−x</sup>…) thì đây KHÔNG phải phân phối đều.</li>
</ul>
<p><strong>Liên tưởng đời thường.</strong> Thang máy ký túc xá chạy đều đặn vòng quanh, bạn đến bấm nút lúc nào cũng có khả năng như nhau trong chu kỳ: thời gian chờ là đều. Hoặc xe buýt đúng 15 phút một chuyến mà bạn đến trạm không xem lịch: thời gian chờ X ~ U(0, 15) phút. Nhưng nếu bạn xem lịch rồi mới ra trạm thì thời gian chờ không còn đều nữa; "đều" là một <em>giả định về cách bạn đến</em>, không phải định luật của xe buýt.</p>
<p><strong>Nếu… thì sao?</strong></p>
<ul>
<li><strong>Đoạn dài gấp đôi</strong> thì mật độ thấp đi một nửa (xác suất phải "rải" lên đoạn dài hơn nhưng tổng vẫn là 1). Bảng bên dưới cho thấy điều này.</li>
<li><strong>Dịch đoạn</strong> sang phải 100 đơn vị thì hình dạng y nguyên; chỉ a và b đổi, b − a không đổi.</li>
<li><strong>Đoạn rất ngắn</strong> thì mật độ rất cao. U(0, 0.5) có f = 2, lớn hơn 1. Điều đó hoàn toàn bình thường vì f không phải xác suất (xem bẫy ngay dưới).</li>
</ul>
<pre><code class="language-python"># Hình chữ nhật của phân phối đều / the rectangle of the uniform distribution
# f(x) = 1/(b - a) trên [a, b]; diện tích = đáy x cao = 1 / area = width x height = 1
print("a      b      width   f(x)=1/(b-a)   area=width*f")
for a, b in [(0, 1), (0, 15), (10, 70), (2.4, 5.2), (0, 0.5), (0, 0.1)]:
    w = b - a
    h = 1 / w
    print(f"{a:&lt;6} {b:&lt;6} {w:&lt;7.2f} {h:&lt;14.4f} {w * h:.4f}")
print()
print("Density is NOT a probability: for U(0, 0.5), f(x) = 2 &gt; 1, yet P(0 &lt;= X &lt;= 0.5) = 1")
print("Doubling the width halves the height:")
for w in (5, 10, 20, 40):
    print(f"width {w:&lt;3} -&gt; height {1 / w:.4f}")</code></pre>
<div class="out">a      b      width   f(x)=1/(b-a)   area=width*f
0      1      1.00    1.0000         1.0000
0      15     15.00   0.0667         1.0000
10     70     60.00   0.0167         1.0000
2.4    5.2    2.80    0.3571         1.0000
0      0.5    0.50    2.0000         1.0000
0      0.1    0.10    10.0000        1.0000

Density is NOT a probability: for U(0, 0.5), f(x) = 2 &gt; 1, yet P(0 &lt;= X &lt;= 0.5) = 1
Doubling the width halves the height:
width 5   -&gt; height 0.2000
width 10  -&gt; height 0.1000
width 20  -&gt; height 0.0500
width 40  -&gt; height 0.0250</div>
<p>Cột cuối luôn là 1.0000: dù chiều cao đổi, đáy × cao luôn bằng 1. Với U(0, 0.1), chiều cao là 10.0000 nhưng xác suất để X rơi vào cả đoạn [0, 0.1] vẫn chỉ là 1.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — lấy f(x) làm xác suất.</strong> Với X ~ U(2, 10), f(x) = 1/8 = 0.125. Đừng trả lời "P(X &gt; 6) = 0.125". Xác suất là <em>diện tích</em> = chiều cao × độ dài đoạn quan tâm = 0.125 × 4 = 0.5. Hai dấu hiệu nhận ra lỗi: (1) với biến liên tục P(X = c) = 0 chứ không bằng f(c); (2) f có thể lớn hơn 1 (như U(0, 0.5)), còn xác suất thì không bao giờ vượt 1. Phương án nhiễu "0.0500" ở câu 1 của phần 🎯 chính là lỗi này.</p></div>

<h3>2. Xác suất = tỉ lệ độ dài, và CDF</h3>
<p><strong>Trực giác.</strong> Xác suất là diện tích dưới f (bài 4.4). Phần dưới f trên một đoạn con [c, d] là hình chữ nhật cao 1/(b − a), đáy (d − c), nên diện tích là (d − c)/(b − a). Nói bằng lời: <em>xác suất = (độ dài phần bạn quan tâm) ÷ (độ dài cả đoạn)</em>. Giống như phi tiêu ném đều lên một thanh: xác suất trúng đoạn nào bằng tỉ lệ độ dài của đoạn đó.</p>
<div class="formula"><span class="lbl">Xác suất của phân phối đều (tỉ lệ độ dài)</span>P(c ≤ X ≤ d) = (d − c) / (b − a) &nbsp;với a ≤ c ≤ d ≤ b<br>P(X &gt; c) = (b − c) / (b − a) &nbsp;·&nbsp; P(X &lt; d) = (d − a) / (b − a)</div>
<ul>
<li><strong>c, d</strong>: hai đầu của đoạn con bạn quan tâm (đọc từ đề: "between c and d").</li>
<li><strong>d − c</strong>: độ dài đoạn con; <strong>b − a</strong>: độ dài đoạn toàn bộ.</li>
<li><strong>Quy tắc cắt:</strong> nếu c hoặc d nằm ngoài [a, b] thì cắt về a hoặc b trước khi tính (xem bẫy). Dấu &lt; hay ≤ không quan trọng với biến liên tục.</li>
</ul>
<p>Hàm phân phối tích lũy F(x) = P(X ≤ x) là phần diện tích dồn từ a đến x, nên nó tăng <em>đều</em> như một đường thẳng từ 0 lên 1:</p>
<div class="formula"><span class="lbl">CDF của phân phối đều (Montgomery 4.5)</span>F(x) = 0 &nbsp;nếu x &lt; a<br>F(x) = (x − a) / (b − a) &nbsp;nếu a ≤ x &lt; b<br>F(x) = 1 &nbsp;nếu x ≥ b</div>
<p>Ví dụ với U(0, 15) (xe buýt):</p>
<table>
<thead><tr><th>x (phút)</th><th>0</th><th>3.75</th><th>7.5</th><th>11.25</th><th>15</th></tr></thead>
<tbody><tr><td>F(x) = x/15</td><td>0</td><td>0.25</td><td>0.5</td><td>0.75</td><td>1</td></tr></tbody>
</table>
<p>Bốn điểm cách đều nhau 3.75 phút ứng với bốn mức 0.25 đều nhau: đúng nghĩa "đều". Từ đây suy ra <strong>phân vị</strong> (percentile — giá trị mà p phần trăm quan sát nằm dưới): giải F(x) = p cho ra x<sub>p</sub> = a + p(b − a). Trung vị (p = 0.5) chính là a + 0.5(b − a) = (a + b)/2.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Đề cho</span><span class="lz-v">X ~ U(a, b) và một câu hỏi bằng lời ("between", "exceeds", "given that"…)</span></div>
<div class="lz-layer"><span class="lz-k">Vẽ hình</span><span class="lz-v">Hình chữ nhật trên [a, b]; tô phần mà đề hỏi; nếu phần tô vượt ngoài [a, b] thì cắt lại</span></div>
<div class="lz-layer"><span class="lz-k">Đo độ dài</span><span class="lz-v">độ dài phần tô = d − c (không cần tích phân, không cần bảng)</span></div>
<div class="lz-layer"><span class="lz-k">Chia</span><span class="lz-v">P = (d − c) / (b − a); kiểm: 0 ≤ P ≤ 1</span></div>
</div>
<p><strong>Xác suất có điều kiện: đoạn bị cắt vẫn đều.</strong> Giả sử bạn đã chờ c phút mà xe chưa tới, tức đã biết X &gt; c. Phần còn lại của khả năng là [c, b], vẫn phẳng, nên với c ≤ d ≤ b:</p>
<div class="formula"><span class="lbl">Có điều kiện (dùng định nghĩa P(A | B) = P(A ∩ B) / P(B) của bài 2.4)</span>P(X &gt; d | X &gt; c) = P(X &gt; d) / P(X &gt; c) = (b − d) / (b − c) &nbsp;với a ≤ c ≤ d ≤ b</div>
<p>Vì X &gt; d kéo theo X &gt; c nên giao của hai biến cố chính là X &gt; d. Hệ quả đáng nhớ: phân phối đều <strong>CÓ nhớ</strong> (nó KHÔNG phải phân phối không-nhớ): biết đã chờ 10 phút thì xác suất chờ thêm hơn 2 phút là 0.6, không còn là 0.8667. Với U(0, 15), đã chờ 10 phút thì P(chờ thêm hơn 2 phút) = (15 − 12)/(15 − 10) = 0.6, thấp hơn nhiều so với P(X &gt; 2) = 0.8667 của người mới đến. Chờ càng lâu thì xe càng sắp tới; tính chất này khác hẳn phân phối mũ (bài 4.9), phân phối liên tục duy nhất thật sự không nhớ.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — khoảng vượt ngoài [a, b] và quên cắt.</strong> X ~ U(95, 105) mà đề hỏi P(X &gt; 110)? Đáp án là 0 (không thể vượt b), không phải (105 − 110)/10 = −0.5. Tương tự P(X &lt; 90) = 0, và P(90 &lt; X &lt; 100) chỉ tính phần từ 95 đến 100, tức 0.5. Quy tắc tự kiểm: đáp số âm hoặc lớn hơn 1 là chắc chắn sai; trước khi chia hãy thay c bằng max(c, a) và d bằng min(d, b).</p></div>

<h3>3. Kỳ vọng μ và phương sai σ²</h3>
<div class="formula"><span class="lbl">Trung bình và phương sai (Montgomery 4.5)</span>μ = E(X) = (a + b) / 2<br>σ² = V(X) = (b − a)² / 12 &nbsp;&nbsp;·&nbsp;&nbsp; σ = (b − a) / √12 ≈ 0.2887 · (b − a)</div>
<ul>
<li><strong>μ</strong>: trung điểm của đoạn. <strong>σ²</strong>: phương sai, đơn vị là bình phương đơn vị của X (X tính bằng phút thì σ² tính bằng phút²). <strong>σ</strong>: độ lệch chuẩn, cùng đơn vị với X.</li>
<li>Bình phương nằm ở độ rộng (b − a)², KHÔNG nằm ở b rồi a riêng lẻ, và 12 là hằng số cố định (không phụ thuộc a, b).</li>
<li><strong>Điều kiện:</strong> chỉ đúng cho U(a, b). Phân phối khác (x/2 trên [0, 2], mũ…) có công thức riêng hoặc phải tích phân như bài 4.5.</li>
</ul>
<p><strong>Trực giác cho μ.</strong> Hình chữ nhật đối xứng qua trung điểm, nên điểm cân bằng của nó nằm đúng giữa: μ = (a + b)/2, trùng luôn với trung vị. Không cần tích phân, nhưng ta vẫn chứng minh để thấy đúng đắn (bốn bước dưới), dùng công thức của bài 4.5.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Kỳ vọng: E(X) = ∫ x/(b − a) dx</div><div class="lz-nsub">Tích phân từ a đến b cho (b² − a²) / (2(b − a)). Vì b² − a² = (b − a)(b + a), rút gọn được μ = (a + b)/2.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Mô-men bậc hai: E(X²) = ∫ x²/(b − a) dx</div><div class="lz-nsub">Cho (b³ − a³) / (3(b − a)). Vì b³ − a³ = (b − a)(a² + ab + b²), được E(X²) = (a² + ab + b²) / 3.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Phương sai: V(X) = E(X²) − μ²</div><div class="lz-nsub">(a² + ab + b²)/3 − (a + b)²/4 = [4(a² + ab + b²) − 3(a + b)²] / 12 = (a² − 2ab + b²) / 12.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Kết quả: V(X) = (b − a)² / 12</div><div class="lz-nsub">Vì a² − 2ab + b² = (b − a)². Python ở phần 🐍 kiểm lại bằng tích phân số cho năm cặp (a, b).</div></div></div>
</div>
<p><strong>Trực giác cho số 12.</strong> Dời gốc về trung điểm: gọi độ rộng w = b − a, thì X lệch khỏi μ một khoảng đều từ −w/2 đến +w/2. Phương sai là trung bình của (độ lệch)², và ∫ y² dy cho ra một số có thừa số 1/3: trung bình của y² trên [−w/2, w/2] là (w/2)²/3 = w²/12. Vậy "12" là 4 (do nửa độ rộng bình phương) nhân 3 (do ∫ y² = y³/3). Từ đó σ = (w/2)/√3 ≈ 0.577 · (nửa độ rộng): độ lệch chuẩn bằng khoảng 29% độ rộng cả đoạn (0.2887 · w).</p>
<p><strong>Nếu… thì sao?</strong> Bảng dưới (từ chương trình 06 ở phần 🐍) cho thấy: <em>dịch</em> đoạn không đổi V; <em>nhân đôi</em> độ rộng thì σ nhân đôi và V nhân bốn.</p>
<table>
<thead><tr><th>đoạn</th><th>độ rộng</th><th>V(X) = (b − a)²/12</th><th>σ = (b − a)/√12</th></tr></thead>
<tbody>
<tr><td>[0, 6]</td><td>6</td><td>3.0000</td><td>1.7321</td></tr>
<tr><td>[0, 12]</td><td>12</td><td>12.0000</td><td>3.4641</td></tr>
<tr><td>[0, 24]</td><td>24</td><td>48.0000</td><td>6.9282</td></tr>
<tr><td>[100, 106]</td><td>6</td><td>3.0000</td><td>1.7321</td></tr>
</tbody>
</table>
<p><strong>Tính ngược (rất hay ra đề).</strong> Biết μ và V(X), tìm a và b: từ V = (b − a)²/12 suy ra b − a = √(12 V); từ μ = (a + b)/2 suy ra a + b = 2μ. Giải hệ: a = μ − (b − a)/2 và b = μ + (b − a)/2. Ví dụ 3 bên dưới làm trọn vẹn.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — viết sai công thức phương sai.</strong> Với U(0, 9), đáp số đúng là V = 81/12 = 6.75 (và σ = 2.5981). Bốn lỗi quen thuộc: (1) (b − a)/12 = 0.75, quên bình phương; (2) (b − a)²/6 = 13.5, dùng 6 thay 12; (3) (b − a)/2 = 4.5, đó là nửa độ rộng (cũng là trung bình khi a = 0), không phải phương sai; (4) đưa V khi đề hỏi σ (hoặc ngược lại). Hãy đọc kỹ đề hỏi "variance" hay "standard deviation", vì đề thật hay đặt hai số này cạnh nhau làm phương án.</p></div>

<h3>✍ Ví dụ tính tay</h3>
<p><strong>Ví dụ 1 (dễ) — xe buýt chờ ở trạm.</strong> Xe buýt cứ 15 phút một chuyến, bạn đến trạm ngẫu nhiên không xem lịch, nên thời gian chờ X ~ U(0, 15) phút. Tìm (a) P(X &lt; 5), (b) P(X ≥ 12), (c) P(4 ≤ X ≤ 9), (d) μ, V(X), σ, (e) biết bạn đã chờ 10 phút mà xe chưa tới, xác suất chờ thêm hơn 2 phút.</p>
<ul>
<li><strong>Nhận diện:</strong> "uniformly/at random" + khoảng 0 đến 15 ⇒ a = 0, b = 15, độ rộng b − a = 15, f = 1/15 = 0.0667.</li>
<li>(a) P(X &lt; 5) = (5 − 0)/15 = 5/15 = <strong>0.3333</strong>.</li>
<li>(b) P(X ≥ 12) = (15 − 12)/15 = 3/15 = <strong>0.2000</strong>.</li>
<li>(c) P(4 ≤ X ≤ 9) = (9 − 4)/15 = 5/15 = <strong>0.3333</strong>.</li>
<li>(d) μ = (0 + 15)/2 = <strong>7.5</strong>; V(X) = 15²/12 = 225/12 = <strong>18.75</strong>; σ = √18.75 = <strong>4.3301</strong>.</li>
<li>(e) Biết X &gt; 10 thì phần còn lại là [10, 15] (độ dài 5). "Chờ thêm hơn 2 phút" nghĩa là X &gt; 12: P(X &gt; 12 | X &gt; 10) = (15 − 12)/(15 − 10) = 3/5 = <strong>0.6000</strong>. So với P(X &gt; 2) = 13/15 = 0.8667 của người mới đến.</li>
<li><strong>Kết luận:</strong> trung bình phải chờ 7.5 phút (đúng nửa chu kỳ), và khoảng một phần ba số lần chờ dưới 5 phút. Python kiểm lại, kèm mô phỏng 200000 lần đến trạm:</li>
</ul>
<pre><code class="language-python">import math
import random

# Ví dụ 1: xe buýt 15 phút một chuyến, X ~ U(0, 15) / Example 1: a bus every 15 min, X ~ U(0, 15)
a, b = 0, 15

def prob(c, d):
    # P(c &lt;= X &lt;= d): cắt khoảng [c, d] cho vừa [a, b] rồi lấy độ dài / clip [c, d] to [a, b], take the length
    lo, hi = max(c, a), min(d, b)
    return max(0, hi - lo) / (b - a)

print("f(x) =", round(1 / (b - a), 4))
print("P(X &lt; 5)        =", round(prob(a, 5), 4))
print("P(X &gt;= 12)      =", round(prob(12, b), 4))
print("P(4 &lt;= X &lt;= 9)  =", round(prob(4, 9), 4))
print("P(X &gt; 20)       =", round(prob(20, 30), 4), " (outside [0, 15])")
mu = (a + b) / 2
var = (b - a) ** 2 / 12
print("mean mu         =", round(mu, 4))
print("variance V(X)   =", round(var, 4))
print("sigma           =", round(math.sqrt(var), 4))

# Mô phỏng 200000 lần đến trạm / simulate 200000 arrivals
random.seed(291)
n = 200000
w = [random.uniform(a, b) for _ in range(n)]
print("simulation:")
print("  P(X &lt; 5)       ~", round(sum(x &lt; 5 for x in w) / n, 4))
print("  P(X &gt;= 12)     ~", round(sum(x &gt;= 12 for x in w) / n, 4))
print("  P(4 &lt;= X &lt;= 9) ~", round(sum(4 &lt;= x &lt;= 9 for x in w) / n, 4))
print("  mean           ~", round(sum(w) / n, 4))

# Có điều kiện: đã chờ 10 phút rồi, còn phải chờ thêm hơn 2 phút? / conditional: already waited 10 min
print("P(X &gt; 12 | X &gt; 10) =", round(prob(12, b) / prob(10, b), 4), " = (15-12)/(15-10)")
print("P(X &gt; 2)           =", round(prob(2, b), 4), " (uniform HAS memory: 0.6 ≠ 0.8667)")</code></pre>
<div class="out">f(x) = 0.0667
P(X &lt; 5)        = 0.3333
P(X &gt;= 12)      = 0.2
P(4 &lt;= X &lt;= 9)  = 0.3333
P(X &gt; 20)       = 0.0  (outside [0, 15])
mean mu         = 7.5
variance V(X)   = 18.75
sigma           = 4.3301
simulation:
  P(X &lt; 5)       ~ 0.3339
  P(X &gt;= 12)     ~ 0.1995
  P(4 &lt;= X &lt;= 9) ~ 0.3332
  mean           ~ 7.4992
P(X &gt; 12 | X &gt; 10) = 0.6  = (15-12)/(15-10)
P(X &gt; 2)           = 0.8667  (uniform HAS memory: 0.6 ≠ 0.8667)</div>
<p>Mô phỏng (0.3339, 0.1995, 0.3332, 7.4992) sát với giá trị lý thuyết (0.3333, 0.2, 0.3333, 7.5): sai lệch nhỏ vì chỉ có 200000 lần. Hai dòng cuối chứng tỏ 0.6 so với 0.8667.</p>

<p><strong>Ví dụ 2 (trung bình) — điện trở trong lô linh kiện.</strong> Điện trở đo được của một lô linh kiện phân phối đều trên khoảng 95 đến 105 ohm (ví dụ tự đặt). Tìm (a) P(X &gt; 102.5), (b) P(97 &lt; X &lt; 103), (c) P(X &gt; 110), (d) c sao cho chỉ 10% linh kiện có điện trở vượt c, (e) μ, σ và xác suất X cách μ không quá một σ.</p>
<ul>
<li><strong>Nhận diện:</strong> "uniform over the interval 95 to 105" ⇒ a = 95, b = 105, b − a = 10, f = 0.1.</li>
<li>(a) "greater than" ⇒ P(X &gt; 102.5) = (105 − 102.5)/10 = 2.5/10 = <strong>0.2500</strong>.</li>
<li>(b) "between" ⇒ P(97 &lt; X &lt; 103) = (103 − 97)/10 = <strong>0.6000</strong>.</li>
<li>(c) 110 nằm ngoài [95, 105] ⇒ P(X &gt; 110) = <strong>0</strong> (không phải số âm).</li>
<li>(d) "only 10% exceed c" nghĩa là P(X &gt; c) = 0.10 ⇒ (105 − c)/10 = 0.10 ⇒ 105 − c = 1 ⇒ c = <strong>104</strong>. (Cùng kết quả với phân vị thứ 90: a + 0.9 · 10 = 104.)</li>
<li>(e) μ = (95 + 105)/2 = <strong>100</strong>; σ = 10/√12 = 10/3.4641 = <strong>2.8868</strong>. Khoảng (μ − σ, μ + σ) = (97.1132, 102.8868) có độ dài 2σ = 5.7735, nên P = 5.7735/10 = <strong>0.5774</strong>.</li>
<li><strong>Kết luận:</strong> 25% linh kiện có điện trở trên 102.5 ohm. Và chỉ khoảng 57.7% giá trị cách μ trong vòng một σ, thấp hơn 68.27% của đường cong chuẩn (bài 4.7): phân phối đều "dẹt" nên rất ít khi đuôi kéo ra xa, nhưng cũng không gom về giữa.</li>
</ul>
<pre><code class="language-python">import math

# Ví dụ 2: điện trở X ~ U(95, 105) ohm / Example 2: resistor X ~ U(95, 105) ohm
a, b = 95, 105

def prob(c, d):
    lo, hi = max(c, a), min(d, b)
    return max(0, hi - lo) / (b - a)

mu = (a + b) / 2
sigma = (b - a) / math.sqrt(12)
print("mu =", mu, " sigma =", round(sigma, 4))
print("P(X &gt; 102.5)         =", round(prob(102.5, b), 4))
print("P(97 &lt; X &lt; 103)      =", round(prob(97, 103), 4))
print("P(X &gt; 110)           =", round(prob(110, 200), 4))
print("P(X &lt; 90)            =", round(prob(0, 90), 4))
# Tính ngược: P(X &gt; c) = 0.10  =&gt;  c = b - 0.10 (b - a) / reverse problem
c = b - 0.10 * (b - a)
print("c with P(X &gt; c) = 0.10 :", round(c, 4))
# Phân vị p: x_p = a + p (b - a) / percentile p
for p in (0.25, 0.50, 0.90):
    print(f"percentile {int(p * 100)}: x = {a + p * (b - a):.4f}")
# Trong vòng 1 sigma quanh mu / within 1 sigma of mu
print("P(|X - mu| &lt; sigma)  =", round(prob(mu - sigma, mu + sigma), 4), " (normal curve would give 0.6827)")</code></pre>
<div class="out">mu = 100.0  sigma = 2.8868
P(X &gt; 102.5)         = 0.25
P(97 &lt; X &lt; 103)      = 0.6
P(X &gt; 110)           = 0.0
P(X &lt; 90)            = 0.0
c with P(X &gt; c) = 0.10 : 104.0
percentile 25: x = 97.5000
percentile 50: x = 100.0000
percentile 90: x = 104.0000
P(|X - mu| &lt; sigma)  = 0.5774  (normal curve would give 0.6827)</div>

<p><strong>Ví dụ 3 (khó, ngang đề FE) — biết μ và V(X), tìm a, b, rồi tính xác suất có điều kiện.</strong> X ~ U(a, b) có trung bình 25 và phương sai 12 (ví dụ tự đặt). Tìm a, b; tìm P(X &lt; 23.5); tìm P(X &gt; 29 | X &gt; 22).</p>
<ul>
<li><strong>Nhận diện:</strong> cho "mean" và "variance" của phân phối đều ⇒ dùng hai công thức ngược để tìm a, b.</li>
<li>Từ V = (b − a)²/12 = 12 ⇒ (b − a)² = 144 ⇒ b − a = 12 (độ rộng dương).</li>
<li>Từ μ = (a + b)/2 = 25 ⇒ a + b = 50.</li>
<li>Cộng hai phương trình: 2b = 62 ⇒ <strong>b = 31</strong>; a = 50 − 31 = <strong>19</strong>. Kiểm: (19 + 31)/2 = 25 ✓; 12²/12 = 12 ✓.</li>
<li>P(X &lt; 23.5) = (23.5 − 19)/12 = 4.5/12 = <strong>0.3750</strong>.</li>
<li>P(X &gt; 29 | X &gt; 22) = (31 − 29)/(31 − 22) = 2/9 = <strong>0.2222</strong>. (Cách dài: P(X &gt; 29) = 2/12 và P(X &gt; 22) = 9/12, chia ra 2/9.)</li>
<li><strong>Kết luận:</strong> X chạy từ 19 đến 31; trong những trường hợp đã vượt 22, chỉ 22.2% vượt tiếp 29. Chương trình dưới giải ngược, tính xác suất rồi kiểm điều kiện bằng cách lọc mẫu mô phỏng:</li>
</ul>
<pre><code class="language-python">import math
import random

# Ví dụ 3: biết mean = 25, V(X) = 12, tìm a, b / Example 3: mean = 25, V(X) = 12, find a, b
mu, var = 25, 12
width = math.sqrt(12 * var)     # (b - a)^2 / 12 = V  =&gt;  b - a = sqrt(12 V)
a = mu - width / 2              # a + b = 2 mu  và  b - a = width
b = mu + width / 2
print("b - a =", round(width, 4), " a =", round(a, 4), " b =", round(b, 4))
print("check mean:", (a + b) / 2, " check variance:", round((b - a) ** 2 / 12, 4))

def prob(c, d):
    lo, hi = max(c, a), min(d, b)
    return max(0, hi - lo) / (b - a)

print("P(X &lt; 23.5)           =", round(prob(a, 23.5), 4))
print("P(X &gt; 27)             =", round(prob(27, b), 4))
# Có điều kiện: P(X &gt; 29 | X &gt; 22) = P(X &gt; 29) / P(X &gt; 22) / conditional probability
num = prob(29, b)
den = prob(22, b)
print("P(X &gt; 29 | X &gt; 22)    =", round(num / den, 4), " = (b-29)/(b-22) =", round((b - 29) / (b - 22), 4))
# Kiểm bằng cách lọc mẫu mô phỏng / check by filtering simulated samples
random.seed(291)
s = [random.uniform(a, b) for _ in range(300000)]
kept = [x for x in s if x &gt; 22]
print("simulation: kept", len(kept), "of", len(s))
print("simulation: P(X &gt; 29 | X &gt; 22) ~", round(sum(x &gt; 29 for x in kept) / len(kept), 4))</code></pre>
<div class="out">b - a = 12.0  a = 19.0  b = 31.0
check mean: 25.0  check variance: 12.0
P(X &lt; 23.5)           = 0.375
P(X &gt; 27)             = 0.3333
P(X &gt; 29 | X &gt; 22)    = 0.2222  = (b-29)/(b-22) = 0.2222
simulation: kept 225192 of 300000
simulation: P(X &gt; 29 | X &gt; 22) ~ 0.2217</div>
<p>Mô phỏng giữ lại 225192 trong 300000 mẫu (những mẫu &gt; 22, tỉ lệ 0.7506 ≈ 9/12) và trong số đó 0.2217 vượt 29, gần 2/9 = 0.2222.</p>

<p><strong>Ví dụ 4 (ứng dụng) — sai số làm tròn.</strong> Một thước đọc chiều dài và làm tròn tới milimét gần nhất. Nếu chiều dài thật có phần lẻ "lung tung" thì sai số E = (số đọc) − (số thật) nằm trong (−0.5, 0.5) mm và có thể coi E ~ U(−0.5, 0.5). Tìm μ, σ, P(|E| &gt; 0.4) và so với thực nghiệm.</p>
<ul>
<li><strong>Nhận diện:</strong> a = −0.5, b = 0.5, độ rộng 1; f = 1.</li>
<li>μ = (−0.5 + 0.5)/2 = <strong>0</strong> (làm tròn không lệch về phía nào).</li>
<li>V = 1²/12 = 0.0833; σ = 1/√12 = <strong>0.2887</strong> mm.</li>
<li>"|E| &gt; 0.4" nghĩa là E &lt; −0.4 hoặc E &gt; 0.4: hai đuôi, mỗi đuôi dài 0.1 ⇒ P = 0.1 + 0.1 = <strong>0.2000</strong>. (Hoặc 1 − [0.4 − (−0.4)]/1 = 1 − 0.8 = 0.2.)</li>
<li>Nếu làm tròn tới 0.01 (tiền lẻ hai chữ số) thì độ rộng là 0.01, σ = 0.01/√12 = <strong>0.002887</strong>.</li>
<li><strong>Kết luận:</strong> sai số làm tròn một lần nhỏ và không lệch; độ lệch chuẩn luôn khoảng 0.29 lần đơn vị làm tròn. Chạy thật để thấy:</li>
</ul>
<pre><code class="language-python">import math
import random
import statistics

# Ví dụ 4: sai số làm tròn tới mm, E ~ U(-0.5, 0.5) / Example 4: rounding error to the nearest mm
a, b = -0.5, 0.5
print("mean =", (a + b) / 2, " V =", round((b - a) ** 2 / 12, 4), " sigma =", round(math.sqrt((b - a) ** 2 / 12), 4))
print("P(|E| &gt; 0.4) =", round(1 - (0.4 - (-0.4)) / (b - a), 4))
print("P(E in [0.1, 0.3]) =", round((0.3 - 0.1) / (b - a), 4))

# Thực nghiệm: đo 200000 chiều dài thật, đọc làm tròn tới mm / experiment: round 200000 true lengths
random.seed(291)
errs = []
for _ in range(200000):
    true_len = random.uniform(0, 300)      # chiều dài thật (mm) / true length
    errs.append(round(true_len) - true_len)  # sai số = đọc được - thật / reading minus truth
print("measured: mean error  =", round(statistics.mean(errs), 4))
print("measured: sigma       =", round(statistics.pstdev(errs), 4))
print("measured: P(|E| &gt; 0.4) =", round(sum(abs(e) &gt; 0.4 for e in errs) / len(errs), 4))
print("min / max error:", round(min(errs), 4), "/", round(max(errs), 4))

# Làm tròn tới 0.01 (xu): khoảng rộng 0.01 / rounding to 0.01: width 0.01
print("round to 0.01: sigma =", round(0.01 / math.sqrt(12), 6))</code></pre>
<div class="out">mean = 0.0  V = 0.0833  sigma = 0.2887
P(|E| &gt; 0.4) = 0.2
P(E in [0.1, 0.3]) = 0.2
measured: mean error  = -0.0012
measured: sigma       = 0.2883
measured: P(|E| &gt; 0.4) = 0.1996
min / max error: -0.5 / 0.5
round to 0.01: sigma = 0.002887</div>
<p>Thực nghiệm trên 200000 phép đo cho σ = 0.2883, P(|E| &gt; 0.4) = 0.1996, sai số nhỏ nhất và lớn nhất đúng sát −0.5 và 0.5: khớp lý thuyết.</p>

<h3>🐍 Kiểm bằng Python</h3>
<p>Cách chạy: lưu mỗi chương trình thành tệp .py (ví dụ <code>06-kiem-cong-thuc.py</code>), mở terminal rồi gõ <code>python3 06-kiem-cong-thuc.py</code> (Mac/Linux) hoặc <code>py 06-kiem-cong-thuc.py</code> (Windows). Chỉ cần thư viện chuẩn, không cần cài gì.</p>
<p><strong>A. Kiểm công thức μ, V bằng tích phân số.</strong> Chương trình tính ∫ x f(x) dx và ∫ x² f(x) dx bằng quy tắc Simpson (chia đoạn thành nhiều dải mỏng và cộng, như bài 4.4) rồi so với (a + b)/2 và (b − a)²/12:</p>
<pre><code class="language-python">import math

# Kiểm mu = (a+b)/2 và V = (b-a)^2/12 bằng tích phân số (Simpson) / check with numeric integration
def simpson(g, a, b, n=2000):
    h = (b - a) / n
    s = g(a) + g(b)
    for i in range(1, n):
        s += g(a + i * h) * (4 if i % 2 else 2)
    return s * h / 3

print("a      b      mu(int)   mu(formula)  V(int)     V(formula)")
for a, b in [(0, 1), (2, 6), (10, 70), (-0.5, 0.5), (3.5, 9.5)]:
    f = lambda x: 1 / (b - a)
    mu = simpson(lambda x: x * f(x), a, b)
    ex2 = simpson(lambda x: x * x * f(x), a, b)
    var = ex2 - mu ** 2
    print(f"{a:&lt;6} {b:&lt;6} {mu:&lt;9.4f} {(a + b) / 2:&lt;12.4f} {var:&lt;10.4f} {(b - a) ** 2 / 12:.4f}")

print()
print("E(X^2) = (a^2 + ab + b^2)/3 for U(2, 6):", round((4 + 12 + 36) / 3, 4), "vs integral", round(simpson(lambda x: x * x / 4, 2, 6), 4))
print()
print("Scaling and shifting (sigma = (b-a)/sqrt(12)):")
print("interval       width  V(X)     sigma")
for a, b in [(0, 6), (0, 12), (0, 24), (100, 106), (-3, 3)]:
    print(f"[{a}, {b}]".ljust(14), f"{b - a:&lt;6} {(b - a) ** 2 / 12:&lt;8.4f} {(b - a) / math.sqrt(12):.4f}")
print("1/sqrt(12) =", round(1 / math.sqrt(12), 4), " so sigma is about 0.2887 x width")</code></pre>
<div class="out">a      b      mu(int)   mu(formula)  V(int)     V(formula)
0      1      0.5000    0.5000       0.0833     0.0833
2      6      4.0000    4.0000       1.3333     1.3333
10     70     40.0000   40.0000      300.0000   300.0000
-0.5   0.5    0.0000    0.0000       0.0833     0.0833
3.5    9.5    6.5000    6.5000       3.0000     3.0000

E(X^2) = (a^2 + ab + b^2)/3 for U(2, 6): 17.3333 vs integral 17.3333

Scaling and shifting (sigma = (b-a)/sqrt(12)):
interval       width  V(X)     sigma
[0, 6]         6      3.0000   1.7321
[0, 12]        12     12.0000  3.4641
[0, 24]        24     48.0000  6.9282
[100, 106]     6      3.0000   1.7321
[-3, 3]        6      3.0000   1.7321
1/sqrt(12) = 0.2887  so sigma is about 0.2887 x width</div>
<p>Cột "int" (tích phân số) và "formula" (công thức) trùng nhau ở cả năm cặp (a, b), kể cả đoạn có số âm và đoạn lệch xa gốc. Đó là bằng chứng bằng số rằng công thức đúng, và E(X²) = (a² + ab + b²)/3 cũng khớp (17.3333 cho U(2, 6)).</p>
<p><strong>B. <code>random.uniform</code> và luật số lớn.</strong> <code>random.uniform(a, b)</code> của Python thực chất chỉ là a + (b − a) · <code>random()</code>, với <code>random()</code> cho số trong [0, 1). Tức là bạn "kéo giãn" số đều trên [0, 1) thành đều trên [a, b]. (Tài liệu Python ghi thêm: điểm cuối b có thể có hoặc không xuất hiện do sai số làm tròn số thực.) Mô phỏng cho thấy mẫu càng lớn thì trung bình, σ và tỉ lệ P(X &lt; 5) càng sát lý thuyết, và biểu đồ cột phẳng:</p>
<pre><code class="language-python">import random
import statistics

# random.uniform(a, b) = a + (b - a) * random() / the definition of random.uniform
random.seed(1)
u = [random.random() for _ in range(3)]
random.seed(1)
v = [random.uniform(2, 10) for _ in range(3)]
print("random()          :", [round(x, 4) for x in u])
print("2 + 8 * random()  :", [round(2 + 8 * x, 4) for x in u])
print("uniform(2, 10)    :", [round(x, 4) for x in v])
print("identical:", [2 + 8 * x for x in u] == v)

# Luật số lớn: mẫu càng lớn càng gần lý thuyết / law of large numbers, X ~ U(0, 15)
random.seed(291)
a, b = 0, 15
print()
print("n          mean     sigma    P(X&lt;5)")
s = s2 = k = 0
for i in range(1, 1000001):
    x = random.uniform(a, b)
    s += x
    s2 += x * x
    k += x &lt; 5
    if i in (10, 100, 1000, 10000, 100000, 1000000):
        m = s / i
        sd = (s2 / i - m * m) ** 0.5
        print(f"{i:&lt;10} {m:&lt;8.4f} {sd:&lt;8.4f} {k / i:.4f}")
print("theory     7.5000   4.3301   0.3333")

# Biểu đồ cột bằng ký tự: 100000 mẫu, 10 ngăn / ASCII histogram: 100000 samples, 10 bins
random.seed(7)
bins = [0] * 10
for _ in range(100000):
    bins[int(random.uniform(0, 15) / 1.5)] += 1
print()
print("bin          count   (each # = 500)")
for i, c in enumerate(bins):
    print(f"[{i * 1.5:&gt;4.1f},{(i + 1) * 1.5:&gt;4.1f})  {c:&lt;7} {'#' * round(c / 500)}")
print("expected count per bin: 10000")</code></pre>
<div class="out">random()          : [0.1344, 0.8474, 0.7638]
2 + 8 * random()  : [3.0749, 8.7795, 8.1102]
uniform(2, 10)    : [3.0749, 8.7795, 8.1102]
identical: True

n          mean     sigma    P(X&lt;5)
10         9.7846   3.0634   0.1000
100        8.0071   4.2993   0.3100
1000       7.5417   4.3939   0.3290
10000      7.5809   4.3459   0.3278
100000     7.5073   4.3332   0.3325
1000000    7.5058   4.3314   0.3332
theory     7.5000   4.3301   0.3333

bin          count   (each # = 500)
[ 0.0, 1.5)  9963    ####################
[ 1.5, 3.0)  10099   ####################
[ 3.0, 4.5)  10094   ####################
[ 4.5, 6.0)  10035   ####################
[ 6.0, 7.5)  9848    ####################
[ 7.5, 9.0)  10120   ####################
[ 9.0,10.5)  9967    ####################
[10.5,12.0)  9963    ####################
[12.0,13.5)  10006   ####################
[13.5,15.0)  9905    ####################
expected count per bin: 10000</div>
<p>Dòng "identical: True" cho thấy <code>uniform(2, 10)</code> và 2 + 8 · <code>random()</code> sinh đúng cùng số khi dùng chung <code>seed</code> (hạt giống, giá trị khởi tạo để kết quả lặp lại được). Bảng cho thấy với n = 10 trung bình 9.7846 lệch xa 7.5, còn n = 1,000,000 chỉ còn 7.5058. Biểu đồ cột có mười ngăn đều nhau, mỗi ngăn khoảng 10000 mẫu: một mặt phẳng, đúng nghĩa "đều". Nếu chạy lại với <code>seed</code> khác, từng con số sẽ đổi nhẹ nhưng xu hướng vẫn vậy.</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p><strong>(a) Các dạng câu của phần này trong PT/FE.</strong></p>
<ul>
<li><strong>Xác suất "between" hoặc "greater than"</strong> trên khoảng cho trước: dạng nhiều nhất. Cho đoạn và hai mốc, tính độ dài/độ dài; phương án nhiễu hợp lý là f(x) = 1/(b − a) (quên nhân độ dài), phần bù, hoặc chia cho sai độ dài.</li>
<li><strong>"Find the mean and standard deviation"</strong> của U(a, b): đề thật có hai số ghép cạnh nhau, với phương án nhiễu là <em>phương sai</em> thay cho độ lệch chuẩn và một phương án lệch dấu phẩy của trung bình; ngoài ra thường có phương án "None of the others".</li>
<li><strong>Tính ngược</strong> (biết μ, σ² tìm a, b hoặc tìm phân vị): ít hơn nhưng phân biệt người hiểu và người học vẹt.</li>
<li><strong>Có điều kiện</strong> ("given that", "has already waited"): ít gặp hơn; phương án nhiễu là quên điều kiện.</li>
<li><strong>Khái niệm:</strong> câu đúng/sai về f(x), P(X = c) = 0, F(x) tăng tuyến tính, V(X); mệnh đề kiểu "which statement is TRUE".</li>
</ul>
<p><strong>(b) 6 câu trắc nghiệm kiểu đề thật</strong> (số khác đề thật; đáp số kiểm bằng Python bên dưới).</p>
<p><strong>Câu 1.</strong> A filling machine delivers an amount of liquid that is uniformly distributed between 490 and 510 millilitres. Find the probability that a randomly chosen bottle contains between 495 and 502 millilitres. &nbsp; A. 0.0500 &nbsp; B. 0.3500 &nbsp; C. 0.6500 &nbsp; D. 0.4667</p>
<p><strong>Câu 2.</strong> Let X be a continuous uniform random variable over [3.5, 9.5]. Find the mean and the standard deviation of X. &nbsp; A. 6.5 and 1.7321 &nbsp; B. 6.5 and 3.0000 &nbsp; C. 6.5 and 0.5000 &nbsp; D. 3.0 and 1.7321</p>
<p><strong>Câu 3.</strong> X is uniformly distributed over [a, b] with mean 20 and variance 3. Find b. &nbsp; A. 21.7321 &nbsp; B. 23 &nbsp; C. 26 &nbsp; D. 38</p>
<p><strong>Câu 4.</strong> The access time of a cache is uniformly distributed over [2, 10] milliseconds. Find the 90th percentile, i.e. the time exceeded by only 10% of accesses. &nbsp; A. 7.2 &nbsp; B. 9.0 &nbsp; C. 9.2 &nbsp; D. 2.8</p>
<p><strong>Câu 5.</strong> The waiting time for an elevator is uniform over [0, 60] seconds. Given that you have already waited 20 seconds, find the probability that the total wait exceeds 35 seconds. &nbsp; A. 0.4167 &nbsp; B. 0.6250 &nbsp; C. 0.7500 &nbsp; D. 0.3750</p>
<p><strong>Câu 6.</strong> Let X ~ U(a, b). Which statement is TRUE? &nbsp; A. P(X = c) = 1/(b − a) for every c in [a, b]. &nbsp; B. V(X) = (b − a)/12. &nbsp; C. The density f(x) = 1/(b − a) can be larger than 1. &nbsp; D. E(X) = (b − a)/2.</p>
<p><strong>Đáp án và lời giải ngắn:</strong></p>
<ul>
<li><strong>Câu 1 — B (0.3500).</strong> Dạng "between" ⇒ (502 − 495)/(510 − 490) = 7/20 = 0.35. <em>Sai A (0.0500)</em>: đó là f(x) = 1/20, chiều cao chứ không phải diện tích. <em>Sai C (0.6500)</em>: phần bù 1 − 0.35. <em>Sai D (0.4667)</em>: 7/15, chia cho độ dài từ 495 đến 510 thay vì cả đoạn.</li>
<li><strong>Câu 2 — A.</strong> μ = (3.5 + 9.5)/2 = 6.5; σ = (9.5 − 3.5)/√12 = 6/3.4641 = 1.7321. <em>Sai B</em>: 3.0 là V(X), đề hỏi độ lệch chuẩn. <em>Sai C</em>: 6/12 = 0.5, quên căn và quên bình phương. <em>Sai D</em>: 3.0 là nửa độ rộng (b − a)/2, nhầm làm trung bình.</li>
<li><strong>Câu 3 — B (23).</strong> V = 3 ⇒ (b − a)² = 36 ⇒ b − a = 6; a + b = 40 ⇒ b = (40 + 6)/2 = 23 (a = 17). <em>Sai A (21.7321)</em>: μ + σ, tưởng σ là nửa độ rộng. <em>Sai C (26)</em>: μ + (b − a), cộng cả độ rộng thay vì nửa độ rộng. <em>Sai D (38)</em>: dùng b − a = 12V = 36 (quên căn và chia 12 sai chiều) rồi μ + 18.</li>
<li><strong>Câu 4 — C (9.2).</strong> Phân vị thứ 90 là x với F(x) = 0.9: x = 2 + 0.9 · 8 = 9.2. (Cùng ý: P(X &gt; x) = 0.10 ⇒ 10 − x = 0.8.) <em>Sai A (7.2)</em>: 0.9 · 8 quên cộng a. <em>Sai B (9.0)</em>: 0.9 · b = 0.9 · 10, quên đoạn bắt đầu từ 2. <em>Sai D (2.8)</em>: đó là phân vị thứ 10, nhầm phía.</li>
<li><strong>Câu 5 — B (0.6250).</strong> "Given that… already waited 20" ⇒ có điều kiện X &gt; 20; cần P(X &gt; 35 | X &gt; 20) = (60 − 35)/(60 − 20) = 25/40 = 0.625. <em>Sai A (0.4167)</em>: P(X &gt; 35) = 25/60, quên điều kiện. <em>Sai C (0.7500)</em>: P(X &gt; 15) = 45/60, hiểu "thêm 15 giây" như bắt đầu lại từ 0 (quên là chỉ còn 40 giây tối đa). <em>Sai D (0.3750)</em>: 15/40, tính phần ngược lại.</li>
<li><strong>Câu 6 — C.</strong> Ví dụ U(0, 0.5) có f = 1/0.5 = 2 &gt; 1. Còn A sai vì P(X = c) = 0 với biến liên tục (1/(b − a) là mật độ). B sai: V = (b − a)²/12 (với U(0, 6): 3 chứ không phải 0.5). D sai: μ = (a + b)/2 (với U(10, 20): 15 chứ không phải 5). <em>Vì sao A hấp dẫn:</em> nhiều bạn coi f(x) là xác suất của điểm x, đúng ở bài rời rạc nhưng sai ở bài liên tục.</li>
</ul>
<pre><code class="language-python">import math

# Câu 1: U[490, 510] ml, P(495 &lt; X &lt; 502) / Q1
a, b = 490, 510
print("Q1: P(495 &lt; X &lt; 502) =", round((502 - 495) / (b - a), 4), "| distractors: f(x) =", round(1 / (b - a), 4),
      "; complement =", round(1 - 7 / 20, 4), "; 7/(b-495) =", round(7 / (b - 495), 4))
# Câu 2: U[3.5, 9.5], mean và sigma / Q2
a, b = 3.5, 9.5
print("Q2: mean =", (a + b) / 2, " sigma =", round((b - a) / math.sqrt(12), 4),
      "| distractors: V =", round((b - a) ** 2 / 12, 4), "; (b-a)/12 =", round((b - a) / 12, 4), "; (b-a)/2 =", (b - a) / 2)
# Câu 3: mean 20, V = 3, tìm b / Q3
mu, v = 20, 3
w = math.sqrt(12 * v)
print("Q3: b - a =", round(w, 4), " b =", round(mu + w / 2, 4), " a =", round(mu - w / 2, 4),
      "| distractors: mu + (b-a) =", mu + w, "; mu + 12V/2 =", mu + 12 * v / 2, "; mu + sigma =", round(mu + math.sqrt(v), 4))
# Câu 4: phân vị 90 của U(2, 10) / Q4
a, b = 2, 10
print("Q4: 90th percentile =", round(a + 0.9 * (b - a), 4),
      "| distractors: 0.9 b =", 0.9 * b, "; 0.9 (b-a) =", round(0.9 * (b - a), 4), "; 10th percentile =", round(a + 0.1 * (b - a), 4))
# Câu 5: U(0, 60), P(X &gt; 35 | X &gt; 20) / Q5
a, b = 0, 60
print("Q5: P(X &gt; 35 | X &gt; 20) =", round((b - 35) / (b - 20), 4),
      "| distractors: P(X &gt; 35) =", round((b - 35) / (b - a), 4), "; P(X &gt; 15) =", round((b - 15) / (b - a), 4), "; 15/40 =", round(15 / 40, 4))
# Câu 6: khẳng định đúng về U(a, b) / Q6
print("Q6: U(0, 0.5): f(x) =", 1 / 0.5, "&gt; 1  -&gt; statement C is TRUE")
print("    B check, U(0, 6): V =", 6 ** 2 / 12, "but (b-a)/12 =", 6 / 12, " -&gt; B false")
print("    D check, U(10, 20): mean =", (10 + 20) / 2, "but (b-a)/2 =", (20 - 10) / 2, " -&gt; D false")
print("    A check, U(0, 4): P(X = 1) = 0 but 1/(b-a) =", 1 / 4, " -&gt; A false")
# Hộp bẫy: U(0, 9) / trap box: U(0, 9)
import math as _m
print("Trap box U(0, 9): V =", 9 ** 2 / 12, " sigma =", round(_m.sqrt(9 ** 2 / 12), 4),
      "| mistakes: 9/12 =", 9 / 12, "; 81/6 =", 81 / 6, "; 9/2 =", 9 / 2)</code></pre>
<div class="out">Q1: P(495 &lt; X &lt; 502) = 0.35 | distractors: f(x) = 0.05 ; complement = 0.65 ; 7/(b-495) = 0.4667
Q2: mean = 6.5  sigma = 1.7321 | distractors: V = 3.0 ; (b-a)/12 = 0.5 ; (b-a)/2 = 3.0
Q3: b - a = 6.0  b = 23.0  a = 17.0 | distractors: mu + (b-a) = 26.0 ; mu + 12V/2 = 38.0 ; mu + sigma = 21.7321
Q4: 90th percentile = 9.2 | distractors: 0.9 b = 9.0 ; 0.9 (b-a) = 7.2 ; 10th percentile = 2.8
Q5: P(X &gt; 35 | X &gt; 20) = 0.625 | distractors: P(X &gt; 35) = 0.4167 ; P(X &gt; 15) = 0.75 ; 15/40 = 0.375
Q6: U(0, 0.5): f(x) = 2.0 &gt; 1  -&gt; statement C is TRUE
    B check, U(0, 6): V = 3.0 but (b-a)/12 = 0.5  -&gt; B false
    D check, U(10, 20): mean = 15.0 but (b-a)/2 = 5.0  -&gt; D false
    A check, U(0, 4): P(X = 1) = 0 but 1/(b-a) = 0.25  -&gt; A false
Trap box U(0, 9): V = 6.75  sigma = 2.5981 | mistakes: 9/12 = 0.75 ; 81/6 = 13.5 ; 9/2 = 4.5</div>
<p><strong>(c) Mẹo làm nhanh và tự kiểm.</strong></p>
<ul>
<li>Vẽ ngay một đoạn thẳng a → b, đánh dấu c, d, rồi đo: xác suất = độ dài phần quan tâm ÷ độ dài cả đoạn. Kết quả luôn trong [0, 1]; ra âm hoặc lớn hơn 1 là sai.</li>
<li>μ phải nằm đúng giữa a và b. σ ≈ 0.29 × (b − a): nhẩm nhanh, ví dụ độ rộng 6 ⇒ σ ≈ 1.7. Thấy σ lớn hơn nửa độ rộng là sai.</li>
<li>Phân vị: x<sub>p</sub> = a + p(b − a). Phân vị 90 nằm ở 90% quãng đường từ a đến b, đừng quên cộng a.</li>
<li>Có "given that" ⇒ thu đoạn về [c, b]; mẫu số là (b − c) chứ không phải (b − a).</li>
<li>Câu "mean và standard deviation": nhìn xem phương án nào là V (σ²) rồi loại; σ luôn nhỏ hơn nửa độ rộng.</li>
</ul>
<p><strong>(d) Bẫy hay sai.</strong> (1) Lấy f(x) làm xác suất. (2) Quên cắt khoảng ra ngoài [a, b]. (3) Viết (b − a)/12 hay (b − a)²/6 thay cho (b − a)²/12. (4) Nhầm V với σ. (5) Dùng (b − a)/2 cho trung bình. (6) Có điều kiện mà vẫn chia cho (b − a). (7) Thấy "randomly" là mặc định đều: chỉ khi đề nói rõ đều/đồng khả năng trên một khoảng mới dùng U(a, b).</p>

<h3>Ở công ty làm thế nào</h3>
<p><strong>Chia nhóm A/B bằng băm id người dùng.</strong> Muốn cho 10% người dùng cuongthai.com (số giả định) thấy giao diện mới, người ta băm user id thành một số u trong [0, 1) rồi cho u &lt; 0.10 vào nhóm thử. Nếu hàm băm tốt thì u gần như U(0, 1), nên đúng 10% người rơi vào nhóm thử, và xác suất vào nhóm bằng đúng "độ dài đoạn" 0.10 như bài này dạy. Chương trình 11 (A) kiểm điều đó với 100000 id: tỉ lệ ra gần 10%. Trong thực tế bước kiểm này tên là kiểm tra lệch tỉ lệ mẫu (SRM); muốn học sâu xem khoá Statistics &amp; Data Science <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-3-bay-ab">bài 8.3 (các bẫy của A/B test)</a>.</p>
<p><strong>Thử lại có jitter (độ trễ ngẫu nhiên).</strong> Khi máy chủ lỗi, nếu 1000 client cùng đợi đúng 2 giây rồi cùng thử lại, máy chủ nhận cả 1000 request cùng lúc. Cách chữa: mỗi client đợi một thời gian ngẫu nhiên <code>random.uniform(0, 2)</code> giây. Phần B của chương trình dưới cho thấy đỉnh giảm từ 1000 xuống khoảng 61 request mỗi ô 0.1 giây (trung bình lý thuyết 1000 · 0.1/2 = 50). Kỹ thuật này gọi là exponential backoff with jitter (giãn cách thử lại tăng dần, cộng độ trễ ngẫu nhiên); có bài viết về nó trên blog kiến trúc của AWS (2015).</p>
<pre><code class="language-python">import hashlib
import random

# A. Chia nhóm A/B bằng băm id người dùng / A/B bucketing by hashing the user id
def bucket(user_id):
    h = hashlib.md5(user_id.encode()).hexdigest()
    return int(h[:8], 16) / 16 ** 8          # số trong [0, 1), mong đợi "đều" / a number in [0, 1), expected uniform

N = 100000
u = [bucket(f"user-{i}") for i in range(N)]
print("A. hash bucketing, N =", N)
print("   mean of u         ~", round(sum(u) / N, 4), " (uniform: 0.5000)")
print("   share with u&lt;0.10 ~", round(sum(x &lt; 0.10 for x in u) / N, 4), " (target 0.1000)")
print("   share with u&lt;0.50 ~", round(sum(x &lt; 0.50 for x in u) / N, 4), " (target 0.5000)")

# B. Retry có jitter: 1000 client thử lại trong 2 giây / retry with jitter, 1000 clients, 2 seconds
random.seed(291)
clients = 1000
fixed = [2.0] * clients
jitter = [random.uniform(0, 2.0) for _ in range(clients)]
def peak(times):
    slots = {}
    for t in times:
        k = int(t * 10)                      # ô 0.1 giây / 0.1-second slot
        slots[k] = slots.get(k, 0) + 1
    return max(slots.values())
print("B. requests in the busiest 0.1 s slot, 1000 clients:")
print("   fixed delay 2 s   :", peak(fixed))
print("   uniform(0, 2) s   :", peak(jitter), " (average per slot = 1000 x 0.1 / 2 = 50)")</code></pre>
<div class="out">A. hash bucketing, N = 100000
   mean of u         ~ 0.5007  (uniform: 0.5000)
   share with u&lt;0.10 ~ 0.0987  (target 0.1000)
   share with u&lt;0.50 ~ 0.4984  (target 0.5000)
B. requests in the busiest 0.1 s slot, 1000 clients:
   fixed delay 2 s   : 1000
   uniform(0, 2) s   : 61  (average per slot = 1000 x 0.1 / 2 = 50)</div>
<p><strong>Công cụ.</strong> Python <code>random.uniform(a, b)</code>; Node.js <code>Math.random()</code> (đều trên [0, 1), nhân với (b − a) rồi cộng a); Java/Spring <code>ThreadLocalRandom.current().nextDouble(a, b)</code>; Excel <code>=RAND()</code> cho U(0, 1) và <code>=a+(b-a)*RAND()</code> cho U(a, b); số nguyên đều (rời rạc) dùng <code>random.randint</code> hoặc <code>=RANDBETWEEN()</code> (xem bài <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-5-deu-nhi-thuc">3.5</a>). Phần nền về số ngẫu nhiên và <code>seed</code> có ở khoá Machine Learning <a href="/courses/machine-learning/learn?lessonSlug=ml-3-4-random-seed">bài 3.4</a>; muốn thấy "đều" trong bức tranh các phân phối ML dùng, xem Math for ML <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-8-5-phan-phoi">bài 8.5</a>.</p>
<p><strong>Góc kẻ xấu / sự cố thật.</strong> "Ngẫu nhiên đều" cho mô phỏng khác hẳn "không đoán được" cho bảo mật. Tài liệu MDN ghi rõ <code>Math.random()</code> không cung cấp số ngẫu nhiên an toàn mật mã; dùng cho token, mã OTP (mật khẩu dùng một lần), khoá thì phải dùng <code>crypto.randomBytes</code>/<code>crypto.randomInt</code> (Node.js) hay <code>SecureRandom</code> (Java). Sự cố thật: tháng 5 năm 2008, người ta phát hiện bản OpenSSL đóng gói trong Debian (mã CVE-2008-0166) bị một thay đổi làm bộ sinh số ngẫu nhiên gần như mất nguồn "hạt giống", nên khoá SSH/SSL sinh ra chỉ nằm trong một tập chỉ cỡ vài chục nghìn khả năng và kẻ tấn công có thể liệt kê hết. Bài học: chọn "đều" trên một tập quá nhỏ thì kẻ xấu dò hết được; độ an toàn đến từ kích thước không gian và nguồn entropy thật (độ ngẫu nhiên thật từ phần cứng/hệ điều hành), không phải từ việc hàm tên là "random".</p>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"<code>Math.random()</code> trả về phân phối gì? Làm sao lấy số nguyên từ 1 đến 6?"</strong> Trả lời: xấp xỉ phân phối đều trên [0, 1). Lấy <code>Math.floor(Math.random() * 6) + 1</code>: kéo giãn thành đều trên [0, 6), lấy phần nguyên được 0 đến 5 (đều rời rạc), cộng 1. Nhớ là không dùng nó cho mật khẩu hay token.</li>
<li><strong>"Vì sao retry cần jitter?"</strong> Trả lời: nếu mọi client chờ cùng một thời gian cố định, họ thử lại đồng loạt và tạo đợt tải mới (thundering herd); cộng thêm thời gian ngẫu nhiên đều U(0, T) rải các request ra, đỉnh tải còn khoảng (tổng số) × (độ rộng ô)/T.</li>
<li><strong>"Cách chia 10% người dùng cho A/B test bằng id, và phải kiểm gì?"</strong> Trả lời: băm id, đổi thành số u trong [0, 1), nhóm thử là u &lt; 0.1 để mỗi người luôn vào cùng nhóm. Phải kiểm tỉ lệ thực tế có sát 10% không (SRM) và kiểm hàm băm có đều thật không.</li>
</ul>

<h3>★ Nâng cao / ngoài giáo trình (không thi)</h3>
<ul>
<li><strong>Thời gian chờ khi xe buýt không đúng giờ.</strong> Ví dụ 1 cho trung bình chờ 7.5 phút vì xe đều đặn. Nếu xe đến lộn xộn (khoảng cách giữa các xe ngẫu nhiên, trung bình vẫn 15 phút), người đến ngẫu nhiên lại chờ trung bình khoảng 15 phút: gấp đôi. Lý do: bạn dễ rơi vào những khoảng cách dài hơn. Kiểu phân phối khoảng cách ở đây là phân phối mũ (bài 4.9).</li>
<li><strong>Tổng của nhiều số đều thành hình chuông.</strong> Mỗi U(0, 1) có V = 1/12, nên tổng 12 số trừ 6 có trung bình 0 và phương sai 12 · (1/12) = 1; hình dáng đã gần chuẩn. Đây là bước đầu của Định lý giới hạn trung tâm (Chương 6).</li>
<li><strong>Từ số đều tạo ra phân phối khác.</strong> Với U ~ U(0, 1), biến −15 · ln(1 − U) có phân phối mũ trung bình 15 (kỹ thuật "biến đổi nghịch đảo": nghịch đảo của CDF). Máy tính sinh mọi phân phối từ bộ sinh số đều.</li>
</ul>
<pre><code class="language-python">import bisect
import math
import random

# A. Tổng 12 số U(0,1) trừ 6: mean 0, V = 12 x (1/12) = 1 / sum of 12 uniforms minus 6
random.seed(11)
n = 200000
z = [sum(random.random() for _ in range(12)) - 6 for _ in range(n)]
m = sum(z) / n
sd = (sum(x * x for x in z) / n - m * m) ** 0.5
print("A. sum of 12 U(0,1) minus 6:")
print("   mean  ~", round(m, 4), " (theory 0)")
print("   sigma ~", round(sd, 4), " (theory", round(math.sqrt(12 / 12), 4), ")")
print("   P(-1 &lt; S &lt; 1) ~", round(sum(-1 &lt; x &lt; 1 for x in z) / n, 4), " (bell curve: 0.6827)")
print("   P(S &gt; 1.96)   ~", round(sum(x &gt; 1.96 for x in z) / n, 4), " (bell curve: 0.0250)")

# B. Nghịch lý thời gian chờ / waiting-time paradox: same mean gap 15 min
random.seed(5)
T = 15 * 100000
bus = []
t = 0.0
while t &lt; T:
    t += random.expovariate(1 / 15)          # khoảng cách ngẫu nhiên, trung bình 15 / random gaps, mean 15
    bus.append(t)
waits = []
for _ in range(100000):
    p = random.uniform(0, T - 1000)           # hành khách đến ngẫu nhiên đều / passenger arrives uniformly
    waits.append(bus[bisect.bisect_left(bus, p)] - p)
print("B. buses with RANDOM gaps (mean 15): mean wait ~", round(sum(waits) / len(waits), 4))
even = [(-random.uniform(0, T)) % 15 for _ in range(100000)]
print("   buses EXACTLY every 15 min:       mean wait ~", round(sum(even) / len(even), 4))

# C. Biến đổi nghịch đảo: U(0,1) -&gt; phân phối mũ trung bình 15 / inverse transform
random.seed(3)
x = [-15 * math.log(1 - random.random()) for _ in range(200000)]
print("C. -15 ln(1 - U): mean ~", round(sum(x) / len(x), 4), " P(X &lt; 5) ~", round(sum(v &lt; 5 for v in x) / len(x), 4),
      " (exact", round(1 - math.exp(-5 / 15), 4), ")")</code></pre>
<div class="out">A. sum of 12 U(0,1) minus 6:
   mean  ~ -0.0011  (theory 0)
   sigma ~ 1.001  (theory 1.0 )
   P(-1 &lt; S &lt; 1) ~ 0.6781  (bell curve: 0.6827)
   P(S &gt; 1.96)   ~ 0.025  (bell curve: 0.0250)
B. buses with RANDOM gaps (mean 15): mean wait ~ 15.0912
   buses EXACTLY every 15 min:       mean wait ~ 7.5064
C. -15 ln(1 - U): mean ~ 14.9963  P(X &lt; 5) ~ 0.2815  (exact 0.2835 )</div>
<p>Phần A: σ = 1.001 gần 1 và P(−1 &lt; S &lt; 1) = 0.6781 sát 0.6827 của đường cong chuẩn. Phần B: 15.0912 so với 7.5064. Phần C: 14.9963 sát 15, và P(X &lt; 5) = 0.2815 sát 0.2835 (1 − e<sup>−1/3</sup>). Phân phối đều rời rạc (bài 3.5, ví dụ xúc xắc) có công thức phương sai khác: với các số nguyên 1 đến n, V = (n² − 1)/12; đừng nhầm với (b − a)²/12 của liên tục.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Thời gian chờ trước khi một client thử lại X ~ U(1, 5) giây (số giả định). Trên giấy, tìm f(x), P(X &gt; 4), P(2.2 &lt; X &lt; 3.4).</li>
<li>Tìm μ và σ, rồi tìm c sao cho P(X &lt; c) = 0.8.</li>
<li>Dự đoán trước: σ lớn hay nhỏ hơn nửa độ rộng? Vì sao? Rồi chạy chương trình để đối chiếu; sửa a, b sang U(10, 14) và kiểm σ có đổi không.</li>
</ol>
<pre><code class="language-python">import math

# Thực hành: thời gian chờ retry X ~ U(1, 5) giây (số giả định) / practice: retry delay X ~ U(1, 5) seconds
a, b = 1, 5
def prob(c, d):
    lo, hi = max(c, a), min(d, b)
    return max(0, hi - lo) / (b - a)

print("f(x)               =", round(1 / (b - a), 4))
print("P(X &gt; 4)           =", round(prob(4, b), 4))
print("P(2.2 &lt; X &lt; 3.4)   =", round(prob(2.2, 3.4), 4))
print("mean               =", (a + b) / 2)
print("sigma              =", round((b - a) / math.sqrt(12), 4))
print("c with P(X &lt; c)=0.8 =", round(a + 0.8 * (b - a), 4))</code></pre>
<div class="out">f(x)               = 0.25
P(X &gt; 4)           = 0.25
P(2.2 &lt; X &lt; 3.4)   = 0.3
mean               = 3.0
sigma              = 1.1547
c with P(X &lt; c)=0.8 = 4.2</div>
<p><strong>Đạt khi:</strong> giấy của bạn ra f = 0.25, P(X &gt; 4) = 0.25, P(2.2 &lt; X &lt; 3.4) = 0.3, μ = 3, σ ≈ 1.1547, c = 4.2, đúng với output Python; và với U(10, 14) bạn thấy σ vẫn là 1.1547 (dịch đoạn không đổi σ).</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">continuous uniform distribution (phân phối đều liên tục) U(a, b)</span><span class="v">mật độ phẳng 1/(b − a) trên [a, b]; xác suất = tỉ lệ độ dài.</span></div>
<div class="kv"><span class="k">interval (khoảng, đoạn)</span><span class="v">tập các giá trị từ a đến b; độ dài b − a.</span></div>
<div class="kv"><span class="k">density (mật độ) f(x)</span><span class="v">chiều cao của hình chữ nhật, không phải xác suất; có thể lớn hơn 1.</span></div>
<div class="kv"><span class="k">cumulative distribution function — CDF (hàm phân phối tích lũy) F(x)</span><span class="v">(x − a)/(b − a) trong [a, b]; tăng thẳng từ 0 lên 1.</span></div>
<div class="kv"><span class="k">mean / variance / standard deviation (trung bình / phương sai / độ lệch chuẩn)</span><span class="v">(a + b)/2 · (b − a)²/12 · (b − a)/√12.</span></div>
<div class="kv"><span class="k">percentile (phân vị)</span><span class="v">x<sub>p</sub> = a + p(b − a): giá trị mà p phần trăm quan sát nằm dưới.</span></div>
<div class="kv"><span class="k">given that (biết rằng)</span><span class="v">điều kiện: cắt đoạn còn [c, b], vẫn đều; mẫu số là b − c.</span></div>
<div class="kv"><span class="k">seed (hạt giống)</span><span class="v">giá trị khởi tạo bộ sinh số ngẫu nhiên; cùng seed thì cùng dãy số.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>X ~ U(a, b): mật độ phẳng f(x) = 1/(b − a) trên [a, b], bằng 0 ở ngoài; chiều cao là kết quả của "diện tích = 1", và f có thể lớn hơn 1 vì không phải xác suất.</li>
<li>Xác suất = độ dài phần quan tâm ÷ (b − a): P(c ≤ X ≤ d) = (d − c)/(b − a); khoảng ngoài [a, b] phải cắt lại; ≤ hay &lt; không khác nhau.</li>
<li>F(x) = (x − a)/(b − a) trong [a, b] (đường thẳng từ 0 lên 1); phân vị x<sub>p</sub> = a + p(b − a); có điều kiện X &gt; c thì thu về [c, b].</li>
<li>μ = (a + b)/2 (trung điểm, cũng là trung vị); V(X) = (b − a)²/12; σ = (b − a)/√12 ≈ 0.2887 (b − a); σ không đổi khi dịch đoạn, nhân đôi khi nhân đôi độ rộng.</li>
<li>Từ khoá: "uniform over the interval", "between", "exceeds", "given that", "mean/standard deviation"; bẫy: dùng f làm xác suất, quên cắt, nhầm V và σ, quên bình phương.</li>
<li>Mọi đáp số có thể kiểm bằng <code>random.uniform</code> mô phỏng và tích phân số; đi làm, "đều" nằm sau chia nhóm A/B, jitter khi retry và sai số làm tròn, nhưng không dùng cho bảo mật.</li>
</ul>
<a class="link-card" href="/exam?course=MAS291" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAS291</span><span class="lc-sub">Luyện đề trắc nghiệm theo kiểu PT/FE để kiểm tra lại các dạng "uniform" ở bài này.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/random.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Python docs — random</span><span class="lc-sub">Mô tả random(), uniform(a, b), seed() và lưu ý về điểm cuối b.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Continuous_uniform_distribution" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Wikipedia — Continuous uniform distribution</span><span class="lc-sub">Tóm tắt công thức, hàm đặc trưng và các tính chất khác để đọc thêm.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.7 — The normal distribution in depth: standardising, tables, and working backwards|||4.7 — Phân phối chuẩn đi sâu: chuẩn hoá, tra bảng và tính ngược",
      slug: "mas291-d4-7-chuan-di-sau",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Hiểu hình chuông, quy tắc 68–95–99.7, chuẩn hoá z, tra bảng Φ(z) xuôi và ngược, rồi kiểm bằng Excel NORM.DIST/NORM.INV và Python NormalDist.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 4 · Lesson 4.7 · Montgomery section 4.6 — The normal distribution</span>
<h2>The normal distribution: turn every bell into one common ruler (z), then use the table forwards and backwards</h2>
<p class="lead">Exam scores, light-bulb lifetimes, machined part lengths — many things "cluster around the middle and thin out on both sides". This lesson answers: what the bell curve is and how μ and σ change it; why ONE table is enough to solve every normal problem; how to compute forwards (value → probability) and BACKWARDS (probability → value). Afterwards you can solve every "normal distribution" question of the Progress Test and Final Exam by hand and check it with Excel or Python.</p>
<div class="callout ok"><strong>This corresponds to:</strong> Montgomery &amp; Runger section <strong>4.6</strong> (Normal Distribution) — FLM Chapter 4 (sessions 19–26; the normal distribution gets two sessions), CLO4. Numbering note: on this website the lesson is 4.7 because web lesson 4.4 merges textbook sections 4.1–4.3; match the textbook section by <em>name</em>. It builds on density and CDF in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-4-pdf-cdf-lien-tuc">lesson 4.4</a> (probability = area) and on mean and variance in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-5-ky-vong-lien-tuc">lesson 4.5</a>. The older video lesson <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-phan-phoi-chuan">4.1 — Normal distribution &amp; z-scores</a> is a summary; this lesson goes deeper. <strong>Not taught here:</strong> normal approximation to the binomial and Poisson (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-8-xap-xi-chuan-di-sau">lesson 4.8</a>), the exponential distribution (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-9-phan-phoi-mu">lesson 4.9</a>), the sample mean (Chapter 6). Notation follows Montgomery: X ~ N(μ, σ²) — the second number in the brackets is the <strong>variance</strong>.</div>

<h3>0. Read the notation and keywords before the lesson</h3>
<div class="kv-grid">
<div class="kv"><span class="k">X ~ N(μ, σ²)</span><span class="v">read "X is normally distributed with mean μ and variance σ²". The tilde ~ is read "has the distribution"; N stands for Normal. Careful: Montgomery writes the variance σ² inside the brackets, so N(20, 16) means σ = 4.</span></div>
<div class="kv"><span class="k">μ (read "mu"), σ (read "sigma")</span><span class="v">μ is the theoretical mean — the centre of the bell; σ is the standard deviation — how wide the bell is, in the same unit as X.</span></div>
<div class="kv"><span class="k">Z ~ N(0, 1)</span><span class="v">the standard normal distribution: mean 0, standard deviation 1. Capital Z is the random variable, lowercase z is one particular value.</span></div>
<div class="kv"><span class="k">Φ(z) (capital Greek phi)</span><span class="v">Φ(z) = P(Z ≤ z): the area under the standard bell from the far left up to z. The table in the Montgomery appendix prints exactly this value.</span></div>
<div class="kv"><span class="k">Φ<sup>−1</sup>(p) (read "phi inverse of p")</span><span class="v">the opposite direction: given the left area p, find z. Excel calls it NORM.S.INV, Python calls it <code>inv_cdf</code>. The −1 is NOT a power; it means "inverse function".</span></div>
<div class="kv"><span class="k">z-score</span><span class="v">z = (x − μ)/σ: how many standard deviations x lies from the centre; positive on the right, negative on the left.</span></div>
<div class="kv"><span class="k">percentile</span><span class="v">the 90th percentile is the value below which 90% of the data lie.</span></div>
<div class="kv"><span class="k">√ and π</span><span class="v">√ is read "square root"; π ≈ 3.14159 (read "pi"); e ≈ 2.71828 is the base of the exponential function. These constants appear only in the density formula; you never compute them by hand.</span></div>
</div>
<p><strong>Keywords in the exam question that signal this type:</strong></p>
<table>
<thead><tr><th>Keyword in the question</th><th>Meaning</th><th>What to do</th></tr></thead>
<tbody>
<tr><td>"normally distributed with a mean of … and a standard deviation of …"</td><td>normal, with mean … and standard deviation …</td><td>X ~ N(μ, σ²); read μ and σ from the question</td></tr>
<tr><td>"variance of …", "N(50, 9)"</td><td>the variance is …</td><td>σ = square root of that number (σ = 3, not 9)</td></tr>
<tr><td>"less than", "below", "at most"</td><td>smaller than</td><td>P(X &lt; a) = Φ(z)</td></tr>
<tr><td>"greater than", "exceeds", "at least", "more than"</td><td>larger than</td><td>P(X &gt; a) = 1 − Φ(z)</td></tr>
<tr><td>"between … and …"</td><td>lies in the interval</td><td>Φ(z<sub>b</sub>) − Φ(z<sub>a</sub>)</td></tr>
<tr><td>"percentage", "proportion", "fraction"</td><td>a share of the population</td><td>it is a probability; 0.39 ≡ 39%</td></tr>
<tr><td>"find the value exceeded by 90%", "top 10%", "the 67th percentile"</td><td>find the value from a probability</td><td>WORK BACKWARDS: Φ<sup>−1</sup>, then x = μ + zσ</td></tr>
<tr><td>"Let P(Z ≤ 1.5) = 0.9332 …" (given in the question)</td><td>the exam supplies table values</td><td>use EXACTLY those numbers, not exact values from a calculator</td></tr>
<tr><td>"None of the other choices is correct"</td><td>no listed option is right</td><td>choose it only after recomputing twice and still not matching</td></tr>
</tbody>
</table>

<h3>1. The bell: the density and the two knobs μ and σ</h3>
<p><strong>The idea.</strong> Measure the height of 1 000 students: most are near the average, the farther away the rarer, and both sides are mirror images. A histogram looks like a bell. The normal (Gaussian) distribution is the idealised curve of that bell. By lesson 4.4, probability is <em>area</em> under the density, so the total area under this curve must be 1.</p>
<div class="formula"><span class="lbl">Normal density (Montgomery 4.6)</span>f(x) = [ 1 / (σ · √(2π)) ] · e<sup>−(x − μ)² / (2σ²)</sup> &nbsp;&nbsp;for −∞ &lt; x &lt; ∞</div>
<ul>
<li>x: any real number; f(x): the height of the curve at x (not a probability).</li>
<li>μ: where the peak sits; σ &gt; 0: how wide it is; e<sup>…</sup>: the exponential function with base e.</li>
<li>Condition: σ &gt; 0. You do NOT use the density to compute probabilities by hand — you use the Φ table (section 4). What you need is to understand its <em>shape</em>.</li>
</ul>
<p><strong>Reading the formula intuitively.</strong> In the exponent −(x − μ)² / (2σ²), the square (x − μ)² is the squared distance to the centre, so the farther from the centre the more negative the exponent and the smaller f — the bell sinks towards both sides, and because of the square the two sides are symmetric. Dividing by 2σ² means "far" is measured in units of σ: a deviation of 1σ always gives exponent −½ whatever σ is — the seed of the standardising step in section 3. The factor 1/(σ√(2π)) only makes the area exactly 1: bigger σ → wider bell so it must be lower; smaller σ → narrower so it must be taller.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Knob 1</span><span class="lz-t">μ: slide the whole bell</span><span class="lz-d">Changing μ slides the bell left or right; its shape and height stay the same.</span></div>
<div class="lz-step"><span class="lz-k">Knob 2</span><span class="lz-t">σ: squeeze or stretch</span><span class="lz-d">Small σ → tall and narrow; large σ → low and wide. The area is always 1.</span></div>
<div class="lz-step"><span class="lz-k">Fixed</span><span class="lz-t">Symmetric about μ</span><span class="lz-d">Mean = median = peak = μ; the two inflection points sit at μ − σ and μ + σ.</span></div>
</div>
<p>The program below prints the peak height of three bells and draws them with characters (each # is one height level). To run: save as <code>bell.py</code>, then <code>python3 bell.py</code> (Mac) or <code>py bell.py</code> (Windows).</p>
<pre><code class="language-python">import math
from statistics import NormalDist

def pdf(x, mu, sigma):
    return math.exp(-((x - mu) ** 2) / (2 * sigma ** 2)) / (sigma * math.sqrt(2 * math.pi))

cases = [(0, 1), (0, 2), (3, 1)]
for mu, sigma in cases:
    peak = pdf(mu, mu, sigma)
    lib = NormalDist(mu, sigma).pdf(mu)
    print("N(mu=%s, sigma=%s): peak f(mu) = %.4f (library: %.4f)" % (mu, sigma, peak, lib))
print("f(mu + sigma) / f(mu) = %.4f  (= e^-0.5)" % (pdf(1, 0, 1) / pdf(0, 0, 1)))
print()
print("  x |N(0,1)              |N(0,2)              |N(3,1)")
for x in range(-4, 8):
    row = "%3d |" % x
    for mu, sigma in cases:
        n = round(pdf(x, mu, sigma) / 0.4 * 20)
        row += ("#" * n).ljust(20) + "|"
    print(row.rstrip("|"))</code></pre>
<div class="out">N(mu=0, sigma=1): peak f(mu) = 0.3989 (library: 0.3989)
N(mu=0, sigma=2): peak f(mu) = 0.1995 (library: 0.1995)
N(mu=3, sigma=1): peak f(mu) = 0.3989 (library: 0.3989)
f(mu + sigma) / f(mu) = 0.6065  (= e^-0.5)

  x |N(0,1)              |N(0,2)              |N(3,1)
 -4 |                    |#                   |                    
 -3 |                    |###                 |                    
 -2 |###                 |######              |                    
 -1 |############        |#########           |                    
  0 |####################|##########          |                    
  1 |############        |#########           |###                 
  2 |###                 |######              |############        
  3 |                    |###                 |####################
  4 |                    |#                   |############        
  5 |                    |                    |###                 
  6 |                    |                    |                    
  7 |                    |                    |                    </div>
<p>Look at the three columns: N(0, 1) has height 0.3989 at x = 0; N(0, 2) has the same centre but is only 0.1995 high (exactly half, since σ doubled) and twice as wide; N(3, 1) is identical to N(0, 1) but shifted 3 units to the right. The peak height is always 0.3989/σ, where 0.3989 = 1/√(2π).</p>
<table>
<thead><tr><th>What if…</th><th>How the bell changes</th><th>Everyday picture</th></tr></thead>
<tbody>
<tr><td>μ increases, σ stays</td><td>slides right, same shape</td><td>everyone gets +5 points: the average rises, the spread is unchanged</td></tr>
<tr><td>σ increases, μ stays</td><td>lower and wider</td><td>an exam that separates students more: the scores stretch out</td></tr>
<tr><td>σ decreases</td><td>taller and narrower</td><td>a better lathe: the parts come out almost identical</td></tr>
<tr><td>change unit (m → cm)</td><td>μ and σ both multiply by 100, shape unchanged</td><td>seconds → milliseconds</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Trap — N(μ, σ²) in Montgomery holds the VARIANCE, but Python's <code>NormalDist(mu, sigma)</code> and Excel's NORM.DIST take the STANDARD DEVIATION.</strong> If the question writes "X ~ N(20, 16)" it means σ² = 16, σ = 4; if you plug 16 straight into Python/Excel or into z = (x − μ)/σ, every z is wrong. How to avoid it: on the first line of your solution write "μ = …, σ = …", and if the question gives a variance, take the square root right there.</p></div>

<h3>2. The 68–95–99.7 rule: count in "σ steps"</h3>
<p>One set of numbers rescues you again and again in the exam (for estimating your answer): for <em>any</em> normal distribution, the share within 1, 2, 3 standard deviations of the mean is fixed.</p>
<div class="formula"><span class="lbl">The 68–95–99.7 rule (empirical rule)</span>P(μ − σ &lt; X &lt; μ + σ) ≈ 0.68 &nbsp;·&nbsp; P(μ − 2σ &lt; X &lt; μ + 2σ) ≈ 0.95 &nbsp;·&nbsp; P(μ − 3σ &lt; X &lt; μ + 3σ) ≈ 0.997</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">μ ± 3σ</span><span class="lz-v">about 99.7% — only about 3 in a thousand lie outside ("almost everything")</span></div>
<div class="lz-layer"><span class="lz-k">μ ± 2σ</span><span class="lz-v">about 95% — about 2.5% left in each tail</span></div>
<div class="lz-layer"><span class="lz-k">μ ± 1σ</span><span class="lz-v">about 68% — more than two thirds sit here</span></div>
</div>
<p>The exact values, computed with Python (0.68/0.95/0.997 are only roundings). Run similarly: <code>python3 rule.py</code>.</p>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
print("k   P(-k &lt; Z &lt; k)   outside both tails")
for k in (1, 2, 3):
    inside = Z.cdf(k) - Z.cdf(-k)
    print("%d   %.4f          %.4f" % (k, inside, 1 - inside))
print()
for k in (1.645, 1.96, 2.576):
    print("k = %.3f   P(-k &lt; Z &lt; k) = %.4f   right tail = %.4f" % (k, Z.cdf(k) - Z.cdf(-k), 1 - Z.cdf(k)))
print()
iq = NormalDist(100, 15)
print("IQ ~ N(100, 15): P(85 &lt; X &lt; 115) = %.4f, P(70 &lt; X &lt; 130) = %.4f" % (iq.cdf(115) - iq.cdf(85), iq.cdf(130) - iq.cdf(70)))
print("same numbers for any mu, sigma: the rule counts sigmas, not units")</code></pre>
<div class="out">k   P(-k &lt; Z &lt; k)   outside both tails
1   0.6827          0.3173
2   0.9545          0.0455
3   0.9973          0.0027

k = 1.645   P(-k &lt; Z &lt; k) = 0.9000   right tail = 0.0500
k = 1.960   P(-k &lt; Z &lt; k) = 0.9500   right tail = 0.0250
k = 2.576   P(-k &lt; Z &lt; k) = 0.9900   right tail = 0.0050

IQ ~ N(100, 15): P(85 &lt; X &lt; 115) = 0.6827, P(70 &lt; X &lt; 130) = 0.9545
same numbers for any mu, sigma: the rule counts sigmas, not units</div>
<p>Two take-aways: (1) the same result for IQ ~ N(100, 15) — the rule counts "number of σ", independent of the unit; (2) three numbers you will meet again in confidence intervals: ±1.645 leaves 5% in each tail, ±1.96 leaves 2.5%, ±2.576 leaves 0.5% — you will see them in Chapters 7 and 8 (z<sub>0.05</sub>, z<sub>0.025</sub>, z<sub>0.005</sub> in Montgomery's notation mean the point with area α in the <em>right tail</em>).</p>
<p><strong>Everyday picture.</strong> A class of 40 with a midterm μ = 70, σ = 10: about 27 students lie in 60–80, and almost nobody is below 40 or above 100. A score of 100 is "more than 3σ above the mean" — very rare, worth noticing.</p>

<h3>3. Standardising Z = (X − μ)/σ: one common ruler for every bell</h3>
<p><strong>The problem.</strong> There are infinitely many normal distributions (one per pair μ, σ), and the area under a bell has no neat closed formula to compute by hand — so people computed it once for the standard bell N(0, 1) and printed a table. To use that table for every bell, we need a conversion.</p>
<div class="formula"><span class="lbl">Standardising — Montgomery 4.6</span>Z = (X − μ) / σ &nbsp;&nbsp;⟹&nbsp;&nbsp; Z ~ N(0, 1) &nbsp;&nbsp;&nbsp;·&nbsp;&nbsp;&nbsp; the reverse: X = μ + Zσ</div>
<ul>
<li>X: any normal variable N(μ, σ²); μ, σ: the mean and standard deviation of X itself.</li>
<li>Z: the number of standard deviations from the centre: Z = 2 means X is 2σ above the mean; Z = −1.5 means 1.5σ below.</li>
<li>Condition: X must really be normal (or the question says it is approximately normal). Subtracting μ moves the centre to 0, dividing by σ rescales so the new σ is 1.</li>
</ul>
<p><strong>Intuition.</strong> It is like currency exchange: 85 points on an exam with μ = 70, σ = 10 and 85 kg of body weight cannot be compared, but "1.5 standard deviations above average" can be compared with anything. Z is the "common currency", the Φ table is the price list.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Write μ, σ</span><span class="lz-d">If the question gives a variance, take the square root to get σ.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Convert limits to z</span><span class="lz-d">z = (limit − μ)/σ, rounded to 2 decimals because the table has only 2.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Look up Φ(z)</span><span class="lz-d">Row = integer part + first decimal; column = second decimal.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Combine by question type</span><span class="lz-d">&lt; a: Φ(z); &gt; a: 1 − Φ(z); between: difference of two Φ.</span></div>
</div>
<p><strong>A fair comparison.</strong> You scored 78 in subject A (μ = 70, σ = 4) and 85 in subject B (μ = 75, σ = 10). Raw, 85 &gt; 78, but z<sub>A</sub> = (78 − 70)/4 = 2.0 while z<sub>B</sub> = (85 − 75)/10 = 1.0: you stand out far more in subject A. Standardising is exactly this "common unit" comparison (Python: <code>NormalDist(70, 4).zscore(78)</code>).</p>

<h3>4. Looking up Φ(z) and assembling probabilities</h3>
<div class="formula"><span class="lbl">Standard normal CDF and its symmetry</span>Φ(z) = P(Z ≤ z) &nbsp;&nbsp;·&nbsp;&nbsp; Φ(−z) = 1 − Φ(z) &nbsp;&nbsp;·&nbsp;&nbsp; Φ(0) = 0.5</div>
<ul>
<li>Φ(z): the area to the left of z; always between 0 and 1 and increasing in z.</li>
<li>Symmetry: the area left of −z equals the area right of +z, so a table only needs positive z, or both signs like the Montgomery table.</li>
</ul>
<p>Below is a corner of the table, printed by Python so you can practise reading it. The row is z to one decimal, the column is the second decimal:</p>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
print("Phi(z) = P(Z &lt;= z)   row = z to 1 decimal, column = 2nd decimal")
print("z    " + "  ".join("%.2f" % (c / 100) for c in range(10)))
for r in (1.3, 1.4, 1.5):
    print("%.1f  " % r + "  ".join("%.4f" % Z.cdf(r + c / 100) for c in range(10))[0:])
print()
print("lookup z = 1.43 -&gt; row 1.4, column 0.03 -&gt; %.4f" % Z.cdf(1.43))
print("lookup z = -1.43 -&gt; 1 - Phi(1.43) = %.4f" % (1 - Z.cdf(1.43)))
print()
print("Excel / Python side by side (X ~ N(70, 10)):")
X = NormalDist(70, 10)
print("=NORM.DIST(85, 70, 10, TRUE)  -&gt; %.4f   X.cdf(85)" % X.cdf(85))
print("=NORM.S.DIST(1.5, TRUE)       -&gt; %.4f   Z.cdf(1.5)" % Z.cdf(1.5))
print("=NORM.INV(0.9, 70, 10)        -&gt; %.4f   X.inv_cdf(0.9)" % X.inv_cdf(0.9))
print("=NORM.S.INV(0.975)            -&gt; %.4f   Z.inv_cdf(0.975)" % Z.inv_cdf(0.975))
print("=NORM.DIST(70, 70, 10, FALSE) -&gt; %.4f   X.pdf(70)" % X.pdf(70))</code></pre>
<div class="out">Phi(z) = P(Z &lt;= z)   row = z to 1 decimal, column = 2nd decimal
z    0.00  0.01  0.02  0.03  0.04  0.05  0.06  0.07  0.08  0.09
1.3  0.9032  0.9049  0.9066  0.9082  0.9099  0.9115  0.9131  0.9147  0.9162  0.9177
1.4  0.9192  0.9207  0.9222  0.9236  0.9251  0.9265  0.9279  0.9292  0.9306  0.9319
1.5  0.9332  0.9345  0.9357  0.9370  0.9382  0.9394  0.9406  0.9418  0.9429  0.9441

lookup z = 1.43 -&gt; row 1.4, column 0.03 -&gt; 0.9236
lookup z = -1.43 -&gt; 1 - Phi(1.43) = 0.0764

Excel / Python side by side (X ~ N(70, 10)):
=NORM.DIST(85, 70, 10, TRUE)  -&gt; 0.9332   X.cdf(85)
=NORM.S.DIST(1.5, TRUE)       -&gt; 0.9332   Z.cdf(1.5)
=NORM.INV(0.9, 70, 10)        -&gt; 82.8155   X.inv_cdf(0.9)
=NORM.S.INV(0.975)            -&gt; 1.9600   Z.inv_cdf(0.975)
=NORM.DIST(70, 70, 10, FALSE) -&gt; 0.0399   X.pdf(70)</div>
<p>Look up z = 1.43: row 1.4, column 0.03 → 0.9236. For negative z, either use the negative half of the Montgomery table or use symmetry: Φ(−1.43) = 1 − 0.9236 = 0.0764. The end of the output shows the matching Excel formulas — Excel has no "right-tail" function, so P(X &gt; a) is always written <code>=1-NORM.DIST(a, μ, σ, TRUE)</code>.</p>
<table>
<thead><tr><th>The question asks</th><th>Formula with z</th><th>Picture (shaded part)</th></tr></thead>
<tbody>
<tr><td>P(X &lt; a) or P(X ≤ a)</td><td>Φ(z<sub>a</sub>)</td><td>everything left of a</td></tr>
<tr><td>P(X &gt; a) or P(X ≥ a)</td><td>1 − Φ(z<sub>a</sub>) = Φ(−z<sub>a</sub>)</td><td>right of a</td></tr>
<tr><td>P(a &lt; X &lt; b)</td><td>Φ(z<sub>b</sub>) − Φ(z<sub>a</sub>)</td><td>take "left of b", then cut off "left of a"</td></tr>
<tr><td>P(|X − μ| &lt; c)</td><td>2Φ(c/σ) − 1</td><td>symmetric about the centre</td></tr>
<tr><td>P(X = a)</td><td>0</td><td>a single point has no area (lesson 4.4); &lt; versus ≤ changes nothing</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting "1 −" for the right side, or forgetting to subtract for "between".</strong> The table only gives area to the LEFT. If "P(X &gt; 85)" and you answer 0.9332, that is the answer to P(X &lt; 85). The distractors in the exam always include this complement. How to avoid it: before looking up, sketch the bell and shade what is asked, then ask "is the shaded part to the left of the point?"; after computing, check the size — P(X &gt; a) with a above the mean must be &lt; 0.5.</p></div>

<h3>5. Working backwards: from a probability to a value</h3>
<p>Questions like "the minimum score to be in the top 10%", "how many hours of warranty so that only 5% of bulbs fail before it", "the weight at the 67th percentile". You go against the table's direction: find the probability <em>inside</em> the table and read z from the margins.</p>
<div class="formula"><span class="lbl">Working backwards (percentile / quantile)</span>P(X ≤ x) = p &nbsp;⟹&nbsp; z = Φ<sup>−1</sup>(p) &nbsp;⟹&nbsp; x = μ + z · σ</div>
<ul>
<li>p: the area to the LEFT of x, 0 &lt; p &lt; 1. If the question gives the right-hand area q then p = 1 − q.</li>
<li>z: find the entry in the body of the table closest to p, then read row + column; p &lt; 0.5 gives negative z, p &gt; 0.5 positive z.</li>
<li>x = μ + zσ is just standardising run backwards (section 3).</li>
</ul>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Turn the question into a "LEFT area"</div><div class="lz-nsub">"top 10%" → p = 0.90; "exceeded by 90% of people" → p = 0.10; "67th percentile" → p = 0.67.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Find p in the body of the table</div><div class="lz-nsub">Pick the entry nearest to p and read z from the row and column margins; p &lt; 0.5 ⇒ z negative.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Compute x = μ + zσ</div><div class="lz-nsub">Substitute, keep the question's unit.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Self-check by estimating</div><div class="lz-nsub">p &gt; 0.5 means x must be &gt; μ; "top 10%" means x is about μ + 1.3σ.</div></div></div>
</div>
<p>The z values most used backwards — the exam usually provides them in the "Let P(Z ≤ …) = …" line; if not, you must find the nearest entry in the table:</p>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
print("left-tail area p   z = inv_cdf(p)   table value used in exams")
rows = [(0.90, 1.28), (0.95, 1.645), (0.975, 1.96), (0.99, 2.33), (0.995, 2.58), (0.80, 0.84), (0.75, 0.67)]
for p, t in rows:
    print("%.3f              %.4f           %s" % (p, Z.inv_cdf(p), t))
print("lower tails are the mirror image: Phi^-1(0.10) = %.4f, Phi^-1(0.05) = %.4f" % (Z.inv_cdf(0.10), Z.inv_cdf(0.05)))
print("zscore helper: NormalDist(70, 10).zscore(85) = %.2f" % NormalDist(70, 10).zscore(85))</code></pre>
<div class="out">left-tail area p   z = inv_cdf(p)   table value used in exams
0.900              1.2816           1.28
0.950              1.6449           1.645
0.975              1.9600           1.96
0.990              2.3263           2.33
0.995              2.5758           2.58
0.800              0.8416           0.84
0.750              0.6745           0.67
lower tails are the mirror image: Phi^-1(0.10) = -1.2816, Phi^-1(0.05) = -1.6449
zscore helper: NormalDist(70, 10).zscore(85) = 1.50</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — using the wrong side when the question says "exceeded by" / "top".</strong> "The value that 90% exceed" means only 10% lie below it: p = 0.10, z negative, x &lt; μ. Many students take z = +1.28 here and get x &gt; μ — the most tempting wrong option. Always ask "is x left or right of μ?" before you commit.</p></div>

<h3>✍ Worked examples by hand</h3>
<p><strong>Example 1 — exam scores (forwards).</strong> Final-exam scores for a cohort are normally distributed with mean 70 and standard deviation 10. Find (a) P(X &gt; 85), (b) P(62 &lt; X &lt; 80), (c) P(X &lt; 55).</p>
<p>Recognise: "normally distributed… mean, standard deviation" ⇒ normal, μ = 70, σ = 10. "greater than" ⇒ right side; "between" ⇒ difference; "less than" ⇒ left side.</p>
<p>(a) z = (85 − 70)/10 = 1.50 → Φ(1.50) = 0.9332 → P = 1 − 0.9332 = <strong>0.0668</strong>.<br>
(b) z<sub>a</sub> = (62 − 70)/10 = −0.80 → Φ(−0.80) = 0.2119; z<sub>b</sub> = (80 − 70)/10 = 1.00 → Φ(1.00) = 0.8413. P = 0.8413 − 0.2119 = <strong>0.6294</strong>.<br>
(c) z = (55 − 70)/10 = −1.50 → Φ(−1.50) = <strong>0.0668</strong> (equal to (a) because 85 and 55 are both 15 points from μ — symmetry).</p>
<p>Conclusion: about 6.68% of candidates score above 85 and also about 6.68% below 55; about 62.94% lie between 62 and 80. Python check (the "exact" part uses the full formula, with no rounding of z):</p>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
def phi(z):
    # table lookup: z rounded to 2 decimals, value to 4 decimals
    return round(Z.cdf(round(z, 2)), 4)

mu, sigma = 70, 10
X = NormalDist(mu, sigma)

z = (85 - mu) / sigma
print("(a) P(X &gt; 85): z = %.2f, Phi(z) = %.4f" % (z, phi(z)))
print("    P = 1 - %.4f = %.4f   (exact %.4f)" % (phi(z), 1 - phi(z), 1 - X.cdf(85)))

za, zb = (62 - mu) / sigma, (80 - mu) / sigma
print("(b) P(62 &lt; X &lt; 80): za = %.2f, zb = %.2f" % (za, zb))
print("    Phi(zb) = %.4f, Phi(za) = %.4f" % (phi(zb), phi(za)))
print("    P = %.4f - %.4f = %.4f   (exact %.4f)" % (phi(zb), phi(za), phi(zb) - phi(za), X.cdf(80) - X.cdf(62)))

z = (55 - mu) / sigma
print("(c) P(X &lt; 55): z = %.2f, P = %.4f   (exact %.4f)" % (z, phi(z), X.cdf(55)))
print("symmetry: Phi(-1.5) + Phi(1.5) = %.4f" % (phi(-1.5) + phi(1.5)))</code></pre>
<div class="out">(a) P(X &gt; 85): z = 1.50, Phi(z) = 0.9332
    P = 1 - 0.9332 = 0.0668   (exact 0.0668)
(b) P(62 &lt; X &lt; 80): za = -0.80, zb = 1.00
    Phi(zb) = 0.8413, Phi(za) = 0.2119
    P = 0.8413 - 0.2119 = 0.6294   (exact 0.6295)
(c) P(X &lt; 55): z = -1.50, P = 0.0668   (exact 0.0668)
symmetry: Phi(-1.5) + Phi(1.5) = 1.0000</div>
<p>Note (b): the table gives 0.6294, exact Python gives 0.6295 — the last digit differs because of rounding inside the table (each Φ is rounded to 4 decimals). The exam uses table numbers, so the exam's answer is 0.6294.</p>

<p><strong>Example 2 — light-bulb lifetime (several parts, with z-rounding mismatch).</strong> The lifetime of an LED bulb is normally distributed with mean 1500 hours and standard deviation 150 hours. Find (a) the probability a bulb fails before 1200 hours, (b) the probability the lifetime is between 1350 and 1800 hours, (c) the probability a bulb lasts at least 1700 hours, (d) the maker wants a warranty so that only 5% of bulbs fail within it — how many hours of warranty?</p>
<p>(a) z = (1200 − 1500)/150 = −2.00 → Φ(−2.00) = <strong>0.0228</strong>.<br>
(b) z<sub>a</sub> = (1350 − 1500)/150 = −1.00 → 0.1587; z<sub>b</sub> = (1800 − 1500)/150 = 2.00 → 0.9772. P = 0.9772 − 0.1587 = <strong>0.8185</strong>.<br>
(c) "at least 1700" ⇒ right side: z = (1700 − 1500)/150 = 1.3333 ≈ 1.33 → Φ(1.33) = 0.9082 → P = 1 − 0.9082 = <strong>0.0918</strong>.<br>
(d) backwards: P(X ≤ x) = 0.05 → z = −1.645 (halfway between z = −1.64 and −1.65 in the table) → x = 1500 + (−1.645)(150) = <strong>1253.25</strong> hours.</p>
<p>Conclusion: about 2.28% of bulbs fail before 1200 hours; a warranty of about 1253 hours means only 5% need replacing. Python check:</p>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
def phi(z):
    return round(Z.cdf(round(z, 2)), 4)

mu, sigma = 1500, 150
X = NormalDist(mu, sigma)

z = (1200 - mu) / sigma
print("(a) P(X &lt; 1200): z = %.2f, P = %.4f (exact %.4f)" % (z, phi(z), X.cdf(1200)))

za, zb = (1350 - mu) / sigma, (1800 - mu) / sigma
print("(b) P(1350 &lt; X &lt; 1800): z = %.2f and %.2f" % (za, zb))
print("    P = %.4f - %.4f = %.4f (exact %.4f)" % (phi(zb), phi(za), phi(zb) - phi(za), X.cdf(1800) - X.cdf(1350)))

z = (1700 - mu) / sigma
print("(c) P(X &gt;= 1700): z = %.4f -&gt; table row z = %.2f" % (z, round(z, 2)))
print("    P = 1 - %.4f = %.4f (exact %.4f)" % (phi(z), 1 - phi(z), 1 - X.cdf(1700)))

zq = Z.inv_cdf(0.05)
print("(d) warranty: 5%% fail before x. z = %.4f (table: -1.645)" % zq)
print("    x = %d + (-1.645)(%d) = %.3f hours (exact %.3f)" % (mu, sigma, mu - 1.645 * sigma, X.inv_cdf(0.05)))</code></pre>
<div class="out">(a) P(X &lt; 1200): z = -2.00, P = 0.0228 (exact 0.0228)
(b) P(1350 &lt; X &lt; 1800): z = -1.00 and 2.00
    P = 0.9772 - 0.1587 = 0.8185 (exact 0.8186)
(c) P(X &gt;= 1700): z = 1.3333 -&gt; table row z = 1.33
    P = 1 - 0.9082 = 0.0918 (exact 0.0912)
(d) warranty: 5% fail before x. z = -1.6449 (table: -1.645)
    x = 1500 + (-1.645)(150) = 1253.250 hours (exact 1253.272)</div>
<p>In (c) the table gives 0.0918 while Python gives 0.0912: the difference comes from rounding z = 1.3333 down to 1.33 when using the table. The exam supplies P(Z ≤ 1.33), so the exam's answer is 0.0918. (b) also differs in the last digit (0.8185 versus 0.8186) for the same reason.</p>

<p><strong>Example 3 — working backwards on the exam scores.</strong> With scores X ~ N(70, 10) as in example 1: (a) the minimum score to be in the top 10%; (b) the score that cuts off the lowest 25%; (c) the value that 90% of candidates exceed.</p>
<p>(a) top 10% ⇒ p = 0.90. In the table: Φ(1.28) = 0.8997, Φ(1.29) = 0.9015; 0.8997 is closer to 0.9000 ⇒ z = 1.28 → x = 70 + 1.28 × 10 = <strong>82.8</strong>.<br>
(b) p = 0.25: Φ(−0.67) = 0.2514 (nearest; Φ(−0.68) = 0.2483) ⇒ z = −0.67 → x = 70 − 0.67 × 10 = <strong>63.3</strong>.<br>
(c) "exceeded by 90%" ⇒ only 10% lie below: p = 0.10 ⇒ z = −1.28 → x = 70 − 12.8 = <strong>57.2</strong>.</p>
<p>Conclusion: you need about 82.8 to be in the top 10%; about 63.3 to stay out of the bottom 25%; 90% of candidates score above 57.2. Python check (<code>inv_cdf</code> gives the exact z):</p>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
mu, sigma = 70, 10
X = NormalDist(mu, sigma)

print("table neighbours of 0.9000: Phi(1.28) = %.4f, Phi(1.29) = %.4f" % (round(Z.cdf(1.28), 4), round(Z.cdf(1.29), 4)))
print("(a) top 10%%: P(Z &lt;= z) = 0.90 -&gt; z = 1.28 (exact %.4f)" % Z.inv_cdf(0.90))
print("    x = %d + 1.28 * %d = %.1f   (exact %.2f)" % (mu, sigma, mu + 1.28 * sigma, X.inv_cdf(0.90)))

print("table neighbours of 0.2500: Phi(-0.67) = %.4f, Phi(-0.68) = %.4f" % (round(Z.cdf(-0.67), 4), round(Z.cdf(-0.68), 4)))
print("(b) bottom 25%%: z = -0.67 (exact %.4f)" % Z.inv_cdf(0.25))
print("    x = %d - 0.67 * %d = %.1f   (exact %.2f)" % (mu, sigma, mu - 0.67 * sigma, X.inv_cdf(0.25)))

print("(c) exceeded by 90%: P(X &gt; x) = 0.90 -&gt; P(X &lt;= x) = 0.10 -&gt; z = -1.28")
print("    x = %d - 1.28 * %d = %.1f   (exact %.2f)" % (mu, sigma, mu - 1.28 * sigma, X.inv_cdf(0.10)))

print("round trip: P(X &lt;= %.2f) = %.4f" % (X.inv_cdf(0.90), X.cdf(X.inv_cdf(0.90))))</code></pre>
<div class="out">table neighbours of 0.9000: Phi(1.28) = 0.8997, Phi(1.29) = 0.9015
(a) top 10%: P(Z &lt;= z) = 0.90 -&gt; z = 1.28 (exact 1.2816)
    x = 70 + 1.28 * 10 = 82.8   (exact 82.82)
table neighbours of 0.2500: Phi(-0.67) = 0.2514, Phi(-0.68) = 0.2483
(b) bottom 25%: z = -0.67 (exact -0.6745)
    x = 70 - 0.67 * 10 = 63.3   (exact 63.26)
(c) exceeded by 90%: P(X &gt; x) = 0.90 -&gt; P(X &lt;= x) = 0.10 -&gt; z = -1.28
    x = 70 - 1.28 * 10 = 57.2   (exact 57.18)
round trip: P(X &lt;= 82.82) = 0.9000</div>
<p>The "exact" part differs slightly because the table has only two decimals for z (1.28 instead of 1.2816; −0.67 instead of −0.6745). Both are "right" in their own context; the exam picks the option closest to the table-lookup method.</p>

<p><strong>Example 3b — two "awkward p" forms from real papers (no clean 0.90 / 0.25).</strong> (1) Find a such that the standard-normal area to the left of a is 0.1611 (no μ, σ given). (2) Waiting time X ~ N(3.5, 1) minutes; 75.8% of waits exceed x. Find x.</p>
<p><strong>Form 1 — read the table backwards.</strong> There is no μ or σ, so the answer IS z. Search the BODY of the table for 0.1611: it sits in row −0.9, column 0.09, so Φ(−0.99) = 0.1611 (neighbour: Φ(−1.00) = 0.1587). Hence a = <strong>−0.99</strong>. It is negative because 0.1611 &lt; 0.5. If the exact value is not in the table, take the nearest cell, as in example 3.</p>
<p><strong>Form 2 — the area is on the RIGHT, so flip it first.</strong> The table only gives left areas: P(X &gt; x) = 0.758 ⇒ p = P(X ≤ x) = 1 − 0.758 = 0.242. Search for 0.242: Φ(−0.70) = 0.2420 ⇒ z = −0.70. Then x = 3.5 + (−0.70) × 1 = <strong>2.8 minutes</strong>. Sanity check: 75.8% of the waits are to the right of x, i.e. most of the mass lies above it, so x must be BELOW μ = 3.5 — it is (2.8 &lt; 3.5).</p>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()

print("Form 1: area to the left of a is 0.1611 (no mu, sigma)")
print("table neighbours: Phi(-0.99) = %.4f, Phi(-1.00) = %.4f" % (round(Z.cdf(-0.99), 4), round(Z.cdf(-1.00), 4)))
print("a = -0.99 (exact %.4f)" % Z.inv_cdf(0.1611))

print("Form 2: X ~ N(3.5, 1), 75.8 percent exceed x")
mu, sigma = 3.5, 1
p = round(1 - 0.758, 3)
print("p = P(X &lt;= x) = 1 - 0.758 = %.3f" % p)
print("table neighbours: Phi(-0.70) = %.4f, Phi(-0.71) = %.4f" % (round(Z.cdf(-0.70), 4), round(Z.cdf(-0.71), 4)))
print("z = -0.70 (exact %.4f)" % Z.inv_cdf(p))
print("x = %.1f - 0.70 * %d = %.2f minutes (exact %.2f)" % (mu, sigma, mu - 0.70 * sigma, NormalDist(mu, sigma).inv_cdf(p)))
print("check: P(X &gt; 2.8) = %.4f" % (1 - NormalDist(mu, sigma).cdf(2.8)))</code></pre>
<div class="out">Form 1: area to the left of a is 0.1611 (no mu, sigma)
table neighbours: Phi(-0.99) = 0.1611, Phi(-1.00) = 0.1587
a = -0.99 (exact -0.9899)
Form 2: X ~ N(3.5, 1), 75.8 percent exceed x
p = P(X &lt;= x) = 1 - 0.758 = 0.242
table neighbours: Phi(-0.70) = 0.2420, Phi(-0.71) = 0.2389
z = -0.70 (exact -0.6999)
x = 3.5 - 0.70 * 1 = 2.80 minutes (exact 2.80)
check: P(X &gt; 2.8) = 0.7580</div>
<p>Conclusion: a = −0.99; x = 2.8 minutes. Recipe for any odd p: (i) turn the wording into a LEFT area (right area q ⇒ p = 1 − q); (ii) find p in the body of the table; (iii) read z from the margins; (iv) x = μ + zσ, and check that x is below μ exactly when p &lt; 0.5.</p>

<p><strong>Example 4 — length of a machined part (quality control, "what if…").</strong> A cutting machine makes rods with mean length 50.00 mm and σ = 0.20 mm. A rod passes when its length is between 49.60 and 50.40 mm. (a) What fraction is defective? (b) If the machine drifts so the mean becomes 50.05 mm, what fraction passes? (c) To keep defectives at most 1% when the machine is centred at 50.00, what is the largest σ?</p>
<p>(a) z = (49.6 − 50)/0.2 = −2.00 and z = (50.4 − 50)/0.2 = +2.00. P(pass) = 0.9772 − 0.0228 = <strong>0.9544</strong> ⇒ defective = 1 − 0.9544 = <strong>0.0456</strong>.<br>
(b) z = (49.6 − 50.05)/0.2 = −2.25 → 0.0122; z = (50.4 − 50.05)/0.2 = 1.75 → 0.9599. P(pass) = 0.9599 − 0.0122 = <strong>0.9477</strong>. A drift of only 0.05 mm (¼ σ) already drops the pass rate from 0.9544 to 0.9477.<br>
(c) defectives ≤ 1% split over two tails, 0.5% each: P(X &lt; 49.6) = 0.005 ⇒ z = −2.58 (z<sub>0.005</sub>) ⇒ (49.6 − 50)/σ = −2.58 ⇒ σ = 0.4/2.58 = <strong>0.1550</strong> mm. To get fewer defectives you must reduce σ (a more precise machine), not move μ.</p>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
def phi(z):
    return round(Z.cdf(round(z, 2)), 4)

lo, hi = 49.6, 50.4
mu, sigma = 50.0, 0.2
X = NormalDist(mu, sigma)
za, zb = (lo - mu) / sigma, (hi - mu) / sigma
ok = phi(zb) - phi(za)
print("(a) centred: z = %.2f and %.2f" % (za, zb))
print("    P(in spec) = %.4f - %.4f = %.4f (exact %.4f)" % (phi(zb), phi(za), ok, X.cdf(hi) - X.cdf(lo)))
print("    P(defective) = %.4f" % (1 - ok))

mu2 = 50.05
X2 = NormalDist(mu2, sigma)
za, zb = (lo - mu2) / sigma, (hi - mu2) / sigma
ok2 = phi(zb) - phi(za)
print("(b) mean drifts to %.2f: z = %.2f and %.2f" % (mu2, za, zb))
print("    P(in spec) = %.4f - %.4f = %.4f (exact %.4f)" % (phi(zb), phi(za), ok2, X2.cdf(hi) - X2.cdf(lo)))

print("(c) want P(defective) &lt;= 1%, centred at 50: need P(Z &lt; -z0) = 0.005 each side")
z0 = 2.58
print("    z0 = %.3f (table 2.58), sigma &lt;= 0.4 / %.2f = %.4f" % (Z.inv_cdf(0.995), z0, 0.4 / z0))
s = 0.4 / Z.inv_cdf(0.995)
print("    check with sigma = %.4f: P(defective) = %.4f" % (s, 2 * NormalDist(50, s).cdf(49.6)))</code></pre>
<div class="out">(a) centred: z = -2.00 and 2.00
    P(in spec) = 0.9772 - 0.0228 = 0.9544 (exact 0.9545)
    P(defective) = 0.0456
(b) mean drifts to 50.05: z = -2.25 and 1.75
    P(in spec) = 0.9599 - 0.0122 = 0.9477 (exact 0.9477)
(c) want P(defective) &lt;= 1%, centred at 50: need P(Z &lt; -z0) = 0.005 each side
    z0 = 2.576 (table 2.58), sigma &lt;= 0.4 / 2.58 = 0.1550
    check with sigma = 0.1553: P(defective) = 0.0100</div>
<p>The last line double-checks: with σ = 0.1553 (from the exact z of 2.576) the defect rate is exactly 0.0100. Using z = 2.58 gives σ = 0.1550 — slightly smaller, hence slightly safer.</p>

<p><strong>Example 5 — find both μ and σ (hard FE level).</strong> X is normal with P(X &lt; 40) = 0.0228 and P(X &gt; 70) = 0.1587. Find μ and σ.</p>
<p>Turn each probability into z: Φ(z<sub>1</sub>) = 0.0228 ⇒ z<sub>1</sub> = −2.00; P(X &gt; 70) = 0.1587 ⇒ P(X ≤ 70) = 0.8413 ⇒ z<sub>2</sub> = 1.00. Each z gives one linear equation in μ and σ (from x = μ + zσ):<br>
40 = μ − 2σ<br>
70 = μ + 1σ<br>
Subtract: 30 = 3σ ⇒ <strong>σ = 10</strong>; substitute back: μ = 70 − 10 = <strong>60</strong>.</p>
<p>Conclusion: X ~ N(60, 10²), i.e. the variance is 100. Python check:</p>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
# P(X &lt; 40) = 0.0228 and P(X &gt; 70) = 0.1587, X ~ N(mu, sigma)
z1 = Z.inv_cdf(0.0228)
z2 = Z.inv_cdf(1 - 0.1587)
print("z1 = %.2f  (Phi(z1) = 0.0228)" % z1)
print("z2 = %.2f  (Phi(z2) = 0.8413)" % z2)
# 40 = mu + z1 * sigma ; 70 = mu + z2 * sigma
sigma = (70 - 40) / (z2 - z1)
mu = 40 - z1 * sigma
print("sigma = (70 - 40) / (z2 - z1) = %.2f" % sigma)
print("mu = 40 - z1 * sigma = %.2f" % mu)
X = NormalDist(mu, sigma)
print("check: P(X &lt; 40) = %.4f, P(X &gt; 70) = %.4f" % (X.cdf(40), 1 - X.cdf(70)))</code></pre>
<div class="out">z1 = -2.00  (Phi(z1) = 0.0228)
z2 = 1.00  (Phi(z2) = 0.8413)
sigma = (70 - 40) / (z2 - z1) = 10.00
mu = 40 - z1 * sigma = 60.00
check: P(X &lt; 40) = 0.0228, P(X &gt; 70) = 0.1587</div>

<h3>🐍 Check it with Python</h3>
<p>The snippets above check each hand calculation. The one below checks the "concept" too: draw 200 000 random values from N(70, 10) (fixed seed so every run gives the same result), count the frequencies and compare them with the theoretical probabilities. The 68–95–99.7 rule appears by honest counting, and the standardised variable has mean ≈ 0 and standard deviation ≈ 1. To run: save as <code>simulate.py</code>, then <code>python3 simulate.py</code> (Mac) or <code>py simulate.py</code> (Windows).</p>
<pre><code class="language-python">import random
from statistics import NormalDist, mean, pstdev

random.seed(291)
mu, sigma, n = 70, 10, 200000
data = [random.gauss(mu, sigma) for _ in range(n)]
X = NormalDist(mu, sigma)

def freq(cond):
    return sum(1 for x in data if cond(x)) / n

print("n = %d draws from N(70, 10)" % n)
print("P(X &gt; 85)       simulated %.4f   exact %.4f" % (freq(lambda x: x &gt; 85), 1 - X.cdf(85)))
print("P(62 &lt; X &lt; 80)  simulated %.4f   exact %.4f" % (freq(lambda x: 62 &lt; x &lt; 80), X.cdf(80) - X.cdf(62)))
for k in (1, 2, 3):
    print("within %d sigma: simulated %.4f" % (k, freq(lambda x: abs(x - mu) &lt; k * sigma)))
zs = [(x - mu) / sigma for x in data]
print("standardised: mean = %.3f, sd = %.3f" % (mean(zs), pstdev(zs)))
print("90th percentile: simulated %.2f, exact %.2f" % (sorted(data)[int(0.9 * n)], X.inv_cdf(0.9)))</code></pre>
<div class="out">n = 200000 draws from N(70, 10)
P(X &gt; 85)       simulated 0.0669   exact 0.0668
P(62 &lt; X &lt; 80)  simulated 0.6290   exact 0.6295
within 1 sigma: simulated 0.6815
within 2 sigma: simulated 0.9537
within 3 sigma: simulated 0.9971
standardised: mean = -0.001, sd = 1.003
90th percentile: simulated 82.81, exact 82.82</div>
<p>The simulated frequencies match theory to about 3 decimals (the small gaps are random noise that shrinks as you draw more — the law of large numbers). The "standardised" line shows that standardising does its job. Two consequences to remember: (1) by-hand table work and a calculator agree to the last digit except for z-rounding differences; (2) when you doubt a calculation, simulation is a way to self-check without any table.</p>
<div class="callout ok"><strong>Excel and Python side by side.</strong> Excel: <code>=NORM.DIST(x, μ, σ, TRUE)</code> gives P(X ≤ x); changing <code>TRUE</code> to <code>FALSE</code> gives the density height f(x) (not a probability); <code>=NORM.S.DIST(z, TRUE)</code> gives Φ(z); <code>=NORM.INV(p, μ, σ)</code> works backwards for x; <code>=NORM.S.INV(p)</code> gives z. (The old names NORMDIST, NORMSDIST, NORMINV, NORMSINV still work.) Python: <code>NormalDist(mu, sigma).cdf(x)</code>, <code>.inv_cdf(p)</code>, <code>.pdf(x)</code>, <code>.zscore(x)</code>. Note: Excel's arguments are (x, mean, standard deviation, cumulative) — use σ, not σ².</div>

<h3>🎯 What the exam asks</h3>
<p><strong>(a) Question types in the PT/FE.</strong> Taken from the latest real papers of this course: (1) one-sided forwards — "P(X &gt; a)", "less than", "at least" with everyday data (pregnancy length, lost suitcases, exam scores); (2) "between a and b" — often phrased "what percentage of …", so the answer is a decimal like 0.39 rather than 39%; (3) backwards "find the value / the point / the k-th percentile" — both the "75.8% exceed" (right side; worked in example 3b) and the "67th percentile" (left side) versions; (4) find the value a given the area to the left ("the standard normal curve area to the left of a is …") — read the table backwards, worked in example 3b; (5) questions with the line "Let P(Z ≤ …) = …" giving table numbers, with the option "None of the other choices is correct". The numbers in the six questions below differ from the real papers.</p>
<p><strong>(b) Six practice questions</strong> (answers checked by Python, file <code>10-de.py</code>):</p>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
def phi(z):
    return round(Z.cdf(round(z, 2)), 4)

print("Q1: bag N(25.0, sd 0.4), P(24.2 &lt; X &lt; 25.6)")
za, zb = (24.2 - 25.0) / 0.4, (25.6 - 25.0) / 0.4
print("  z = %.2f, %.2f -&gt; %.4f - %.4f = %.4f" % (za, zb, phi(zb), phi(za), phi(zb) - phi(za)))
print("  distractors: outside %.4f | wrong lower z=-1.5: %.4f | Phi(2) - Phi(1.5): %.4f" % (phi(za) + 1 - phi(zb), phi(1.5) - phi(-1.5), phi(2) - phi(1.5)))

print("Q2: N(40, sd 5), value exceeded by 90 percent")
print("  z = -1.28 -&gt; x = %.1f" % (40 - 1.28 * 5))
print("  distractors: upper 10 percent %.1f | z=-0.1: %.1f | one sigma below: %.1f" % (40 + 1.28 * 5, 40 - 0.1 * 5, 40 - 5))

print("Q3: N(20, sd 4), P(16 &lt; X &lt; 26)")
za, zb = (16 - 20) / 4, (26 - 20) / 4
ans = phi(zb) - phi(za)
print("  z = %.2f, %.2f -&gt; %.4f - %.4f = %.4f" % (za, zb, phi(zb), phi(za), ans))
print("  distractors: forgot lower %.4f | wrong sign %.4f | complement %.4f" % (phi(zb), phi(1.5) - phi(1.0), 1 - ans))

print("Q4: X ~ N(mu, 16), P(X &lt; 50) = 0.0668, find mu")
z = round(Z.inv_cdf(0.0668), 2)
print("  z = %.2f, sigma = 4 -&gt; mu = 50 - (%.2f)(4) = %.1f" % (z, z, 50 - z * 4))
print("  distractors: sign %.1f | sigma = 16: %.1f | mu = 50 itself" % (50 + z * 4, 50 - z * 16))

print("Q5: N(900, 50), P(800 &lt; X &lt; 1000) by 68-95-99.7")
print("  800 = mu - 2 sigma, 1000 = mu + 2 sigma -&gt; about 0.95 (exact %.4f)" % (NormalDist(900, 50).cdf(1000) - NormalDist(900, 50).cdf(800)))
print("  other options: 0.68 (1 sigma), 0.997 (3 sigma), 0.475 (one side only)")

print("Q6: z-scores of the two exams")
za, zb = (78 - 70) / 4, (85 - 75) / 10
print("  A: z = %.1f, B: z = %.1f -&gt; A is relatively better" % (za, zb))</code></pre>
<div class="out">Q1: bag N(25.0, sd 0.4), P(24.2 &lt; X &lt; 25.6)
  z = -2.00, 1.50 -&gt; 0.9332 - 0.0228 = 0.9104
  distractors: outside 0.0896 | wrong lower z=-1.5: 0.8664 | Phi(2) - Phi(1.5): 0.0440
Q2: N(40, sd 5), value exceeded by 90 percent
  z = -1.28 -&gt; x = 33.6
  distractors: upper 10 percent 46.4 | z=-0.1: 39.5 | one sigma below: 35.0
Q3: N(20, sd 4), P(16 &lt; X &lt; 26)
  z = -1.00, 1.50 -&gt; 0.9332 - 0.1587 = 0.7745
  distractors: forgot lower 0.9332 | wrong sign 0.0919 | complement 0.2255
Q4: X ~ N(mu, 16), P(X &lt; 50) = 0.0668, find mu
  z = -1.50, sigma = 4 -&gt; mu = 50 - (-1.50)(4) = 56.0
  distractors: sign 44.0 | sigma = 16: 74.0 | mu = 50 itself
Q5: N(900, 50), P(800 &lt; X &lt; 1000) by 68-95-99.7
  800 = mu - 2 sigma, 1000 = mu + 2 sigma -&gt; about 0.95 (exact 0.9545)
  other options: 0.68 (1 sigma), 0.997 (3 sigma), 0.475 (one side only)
Q6: z-scores of the two exams
  A: z = 2.0, B: z = 1.0 -&gt; A is relatively better</div>
<p><strong>Question 1.</strong> The mass of a bag of rice is normally distributed with mean 25.0 kg and standard deviation 0.4 kg. P(24.2 &lt; X &lt; 25.6) = ?<br>
A. 0.0896 &nbsp; B. 0.9104 &nbsp; C. 0.8664 &nbsp; D. 0.0440<br>
<strong>Answer B.</strong> z = −2.00 and 1.50 → 0.9332 − 0.0228 = 0.9104. A is the "outside" part (1 − 0.9104): tempting if you forget the question asks for the middle. C takes the same |z| = 1.5 for both limits, D looks up both positive z (dropping the minus of −2.00) and subtracts.</p>
<p><strong>Question 2.</strong> The walking time from a dormitory to the lecture hall is ~ N(40, 5²) (minutes). The value that 90% of trips exceed (i.e. 90% of trips take longer than it) is:<br>
A. 46.4 &nbsp; B. 39.5 &nbsp; C. 33.6 &nbsp; D. 35.0<br>
<strong>Answer C.</strong> "exceeded by 90%" ⇒ 10% lie below ⇒ z = −1.28 ⇒ x = 40 − 6.4 = 33.6. A (46.4) is the top 10% — wrong side. B uses z = −0.1 (putting the probability 0.10 straight into z). D takes "one σ below the centre".</p>
<p><strong>Question 3.</strong> A part's diameter is normally distributed with mean 20 and standard deviation 4. P(16 &lt; X &lt; 26) = ?<br>
A. 0.7745 &nbsp; B. 0.9332 &nbsp; C. 0.0919 &nbsp; D. 0.2255<br>
<strong>Answer A.</strong> z = −1.00 and 1.50 → 0.9332 − 0.1587 = 0.7745. B forgets to subtract the area left of 16; C turns the lower z into +1.0; D is the complement.</p>
<p><strong>Question 4.</strong> X ~ N(μ, 16). Given P(X &lt; 50) = 0.0668, find μ.<br>
A. 44 &nbsp; B. 74 &nbsp; C. 56 &nbsp; D. 50<br>
<strong>Answer C.</strong> σ² = 16 ⇒ σ = 4; Φ(z) = 0.0668 ⇒ z = −1.50; 50 = μ − 1.5 × 4 ⇒ μ = 56. A flips the sign (μ must be LARGER than 50 because the probability left of 50 is tiny). B uses σ = 16 (confusing variance). D treats 50 as the mean.</p>
<p><strong>Question 5.</strong> The lifetime of a battery type is normally distributed with mean 900 hours and standard deviation 50 hours. By the 68–95–99.7 rule, the share of batteries lasting between 800 and 1000 hours is approximately:<br>
A. 0.68 &nbsp; B. 0.95 &nbsp; C. 0.997 &nbsp; D. 0.475<br>
<strong>Answer B.</strong> 800 = μ − 2σ and 1000 = μ + 2σ ⇒ ≈ 0.95 (exactly 0.9545). A is ±1σ, C is ±3σ, D is only one half (one side).</p>
<p><strong>Question 6.</strong> Nam scored 78 on test A (mean 70, standard deviation 4) and 85 on test B (mean 75, standard deviation 10). Which statement is correct?<br>
A. Test B is better because 85 &gt; 78 &nbsp; B. Test A is relatively better: z = 2.0 versus z = 1.0 &nbsp; C. Test B is better because he is 10 points above the mean &nbsp; D. The two are equal<br>
<strong>Answer B.</strong> Compare by z: A is +2σ, B is +1σ. A and C use raw scores and raw distances and ignore σ.</p>
<p><strong>(c) Quick tips and self-checks.</strong> (1) Always sketch the bell and shade what is asked. (2) A probability lies in [0, 1]; the right side of a point above the mean is always &lt; 0.5. (3) Estimate with the 68–95–99.7 rule: z = 1 ⇒ tail ≈ 0.16, z = 2 ⇒ tail ≈ 0.025 — if the table gives something far off, you read the wrong row. (4) Backwards: if p &gt; 0.5 then x &gt; μ, otherwise x &lt; μ. (5) If the question supplies Φ values, use only those numbers, not values from a calculator, and match your answer to the table-lookup way. (6) Choose "None of the other choices is correct" only after recomputing.</p>
<p><strong>(d) Common traps:</strong> σ² instead of σ; missing "1 −" on the right side; the wrong side when the question says "exceeded by"; looking up negative z as if positive; stopping at z and forgetting to convert back to x in a backwards problem; rounding z to one decimal.</p>

<h3>How it works at a company</h3>
<p><strong>Quality control.</strong> A factory measures part lengths, computes the mean and σ, and draws a control chart; "outside μ ± 3σ" (probability about 0.27%) is a signal that the machine has a problem. Example 4 is exactly this "defect rate" calculation, usually done in Excel with <code>NORM.DIST</code>.</p>
<p><strong>API response time (assumed numbers).</strong> For cuongthai.com we measure the processing time of a request: suppose the mean is 166 ms and σ ≈ 89 ms (assumed numbers). If you pretend it is normal and compute p95 = μ + 1.645σ ≈ 314 ms, you will report lower than the real 334 ms. The reason: latencies are usually right-skewed (long tail), not symmetric like a bell. The program below simulates this with a lognormal distribution with a fixed seed; it also shows a "bad actor" demo: an attacker deliberately pollutes the log data to raise σ, so the z-score of the abnormal batch slips under the threshold of 3 (the masking effect).</p>
<pre><code class="language-python">import random
from statistics import NormalDist, mean, stdev

random.seed(2911)
# response times (ms), skewed: lognormal, NOT normal
data = [random.lognormvariate(5.0, 0.5) for _ in range(5000)]
m, s = mean(data), stdev(data)
data_sorted = sorted(data)
print("mean = %.1f ms, sd = %.1f ms, median = %.1f ms" % (m, s, data_sorted[2500]))
print("p95 if we assume normal: mean + 1.645 sd = %.1f ms" % (m + 1.645 * s))
print("p95 really observed:                    %.1f ms" % data_sorted[int(0.95 * 5000)])
print("share of requests above mean + 3 sd: %.4f (normal would give %.4f)" % (sum(1 for x in data if x &gt; m + 3 * s) / 5000, 1 - NormalDist().cdf(3)))
print()
# masking: an attacker floods the log with slow values; z-scores computed on the polluted data
clean = [random.gauss(200, 20) for _ in range(500)]
polluted = clean + [900] * 100
for name, d in (("clean", clean), ("polluted", polluted)):
    mm, ss = mean(d), stdev(d)
    print("%-9s mean = %.1f, sd = %.1f, z of 900 ms = %.2f -&gt; flagged: %s" % (name, mm, ss, (900 - mm) / ss, (900 - mm) / ss &gt; 3))</code></pre>
<div class="out">mean = 166.4 ms, sd = 89.5 ms, median = 147.2 ms
p95 if we assume normal: mean + 1.645 sd = 313.7 ms
p95 really observed:                    333.9 ms
share of requests above mean + 3 sd: 0.0138 (normal would give 0.0013)

clean     mean = 198.7, sd = 20.1, z of 900 ms = 34.94 -&gt; flagged: True
polluted  mean = 315.6, sd = 262.2, z of 900 ms = 2.23 -&gt; flagged: False</div>
<p>Practical lessons: (1) use empirical percentiles of the data for latency; do not assume a normal when the tail is long; (2) if you use z-scores to detect anomalies, compute the mean and σ with outlier-resistant statistics (median, MAD — see the statistics-for-data-science course, <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-2-2-phan-phoi-ngoai-le">lesson 2.2</a>); (3) the normal distribution is truly right for things that are "the sum of many small effects", like measurement error (see ★ below).</p>

<h3>The interviewer will ask</h3>
<ul>
<li><strong>"Explain a z-score to someone who has not studied statistics."</strong> — "It tells you how many standard deviations a value is from the average. z = 2 means two steps above the average, where one step is the typical width of the data. That lets you compare things with different units and look up probabilities."</li>
<li><strong>"Why should API response time not be treated as normal?"</strong> — "It is never negative, skewed to the right, with a long tail (some requests are abnormally slow), while the normal is symmetric and gives positive probability to negative values. For an SLA I use empirical percentiles, p95/p99."</li>
<li><strong>"What is the weakness of the 3σ alert rule?"</strong> — "If the data are not normal, the 3σ threshold is no longer 0.27%; and outliers inflate σ, masking themselves. I switch to median/MAD or percentiles."</li>
</ul>

<h3>★ Advanced / beyond the textbook (not examined)</h3>
<p><strong>The area of the bell and the true formula for Φ.</strong> There is no closed algebraic formula for Φ, but it can be written with the error function: Φ(z) = ½ [1 + erf(z/√2)], with <code>math.erf</code> built into Python. The printed table is really just the result of numerical integration, like the program below (a hand-written Simpson integration, see lesson 4.4), plus the very far tails:</p>
<pre><code class="language-python">import math
from statistics import NormalDist

def pdf(x):
    return math.exp(-x * x / 2) / math.sqrt(2 * math.pi)

def simpson(f, a, b, n=2000):
    h = (b - a) / n
    s = f(a) + f(b)
    for i in range(1, n):
        s += (4 if i % 2 else 2) * f(a + i * h)
    return s * h / 3

print("area of the whole bell (-8, 8): %.6f" % simpson(pdf, -8, 8))
print("Phi(1.96) by Simpson from -8:  %.6f" % simpson(pdf, -8, 1.96))
print("Phi(1.96) library:             %.6f" % NormalDist().cdf(1.96))
for z in (1.0, 1.96, -1.5):
    print("z = %5.2f   0.5*(1+erf(z/sqrt2)) = %.6f" % (z, 0.5 * (1 + math.erf(z / math.sqrt(2)))))
print()
print("Beyond k sigma (two tails), as 1 in N:")
for k in (3, 4, 5, 6):
    p = 2 * (1 - NormalDist().cdf(k))
    print("k = %d   probability %.2e   about 1 in %d" % (k, p, round(1 / p)))</code></pre>
<div class="out">area of the whole bell (-8, 8): 1.000000
Phi(1.96) by Simpson from -8:  0.975002
Phi(1.96) library:             0.975002
z =  1.00   0.5*(1+erf(z/sqrt2)) = 0.841345
z =  1.96   0.5*(1+erf(z/sqrt2)) = 0.975002
z = -1.50   0.5*(1+erf(z/sqrt2)) = 0.066807

Beyond k sigma (two tails), as 1 in N:
k = 3   probability 2.70e-03   about 1 in 370
k = 4   probability 6.33e-05   about 1 in 15787
k = 5   probability 5.73e-07   about 1 in 1744278
k = 6   probability 1.97e-09   about 1 in 506797317</div>
<p>The tails shrink very fast: a deviation of 6σ or more happens roughly once in five hundred million observations if the data were truly normal — if an alert system for 6σ keeps firing, the data are NOT normal (the tails are heavier).</p>
<p><strong>History, and why the normal is everywhere.</strong> Abraham de Moivre in 1733 used this curve to approximate the binomial for large n (the content of <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-8-xap-xi-chuan-di-sau">lesson 4.8</a>); Gauss in 1809 used it to describe measurement errors when presenting least squares, hence the name Gaussian distribution. The reason it shows up everywhere is the central limit theorem (Chapter 6): the sum or average of many independent pieces tends towards a bell shape. To learn it by simulation: the statistics-for-data-science course <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-2-clt">lesson 4.2 (CLT)</a>; the multivariate normal in ML: <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-8-5-phan-phoi">Math for ML lesson 8.5</a>.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>The walking time from a dormitory to the lecture hall is normally distributed with mean 12 minutes and standard deviation 3 minutes (assumed numbers for the exercise). Compute by hand on paper: (a) P(trip takes more than 15 minutes); (b) how early to leave so that 95% of days you are on time (95th percentile); (c) P(9 &lt; X &lt; 18).</li>
<li>Sketch the bell, shade the part to compute and write the z of each limit.</li>
<li>Run the program below and compare.</li>
<li>Change σ to 4 and predict beforehand: does (a) rise or fall? Then edit the code to check.</li>
</ol>
<p><strong>Done when:</strong> your hand answers are (a) 0.1587, (b) 16.935 minutes (≈ 16.94), (c) 0.8185 — matching the output below (exact Python for (c) is 0.8186, a difference from table rounding), and your prediction was right: when σ grows, (a) grows.</p></div>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
def phi(z):
    return round(Z.cdf(round(z, 2)), 4)

mu, sigma = 12, 3
X = NormalDist(mu, sigma)
z = (15 - mu) / sigma
print("(a) P(X &gt; 15): z = %.2f, P = 1 - %.4f = %.4f" % (z, phi(z), 1 - phi(z)))
print("(b) leave early enough that 95%% arrive on time: x = %d + 1.645 * %d = %.3f minutes" % (mu, sigma, mu + 1.645 * sigma))
za, zb = (9 - mu) / sigma, (18 - mu) / sigma
print("(c) P(9 &lt; X &lt; 18): z = %.2f, %.2f -&gt; %.4f - %.4f = %.4f" % (za, zb, phi(zb), phi(za), phi(zb) - phi(za)))
print("exact: (a) %.4f  (b) %.3f  (c) %.4f" % (1 - X.cdf(15), X.inv_cdf(0.95), X.cdf(18) - X.cdf(9)))</code></pre>
<div class="out">(a) P(X &gt; 15): z = 1.00, P = 1 - 0.8413 = 0.1587
(b) leave early enough that 95% arrive on time: x = 12 + 1.645 * 3 = 16.935 minutes
(c) P(9 &lt; X &lt; 18): z = -1.00, 2.00 -&gt; 0.9772 - 0.1587 = 0.8185
exact: (a) 0.1587  (b) 16.935  (c) 0.8186</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">normal distribution</span><span class="v">the symmetric bell-shaped distribution determined by μ and σ.</span></div>
<div class="kv"><span class="k">standard normal</span><span class="v">Z ~ N(0, 1); the Φ table is pre-computed only for this bell.</span></div>
<div class="kv"><span class="k">standardise / z-score</span><span class="v">z = (x − μ)/σ: the number of standard deviations from the centre.</span></div>
<div class="kv"><span class="k">cumulative probability Φ(z)</span><span class="v">P(Z ≤ z): the area to the left of z.</span></div>
<div class="kv"><span class="k">percentile / quantile</span><span class="v">the value x with P(X ≤ x) = p; computed as x = μ + Φ<sup>−1</sup>(p)σ.</span></div>
<div class="kv"><span class="k">empirical rule (68–95–99.7)</span><span class="v">±1σ, ±2σ, ±3σ contain about 68%, 95%, 99.7%.</span></div>
<div class="kv"><span class="k">symmetry</span><span class="v">Φ(−z) = 1 − Φ(z): the two tails are equal.</span></div>
<div class="kv"><span class="k">tail</span><span class="v">the area at the two ends of the bell, far from the centre.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>X ~ N(μ, σ²): a bell symmetric about μ; μ slides the bell, σ squeezes or stretches it; Montgomery writes the variance σ² inside the brackets, while Python/Excel take σ.</li>
<li>The 68–95–99.7 rule (exactly 0.6827, 0.9545, 0.9973): count "number of σ", valid for every μ, σ — use it to self-check your answers.</li>
<li>Standardising z = (x − μ)/σ turns every problem into the table Φ(z) = P(Z ≤ z); x = μ + zσ is the way back.</li>
<li>Forwards: P(X &lt; a) = Φ(z); P(X &gt; a) = 1 − Φ(z); P(a &lt; X &lt; b) = Φ(z<sub>b</sub>) − Φ(z<sub>a</sub>); Φ(−z) = 1 − Φ(z).</li>
<li>Backwards: turn the question into the LEFT area p, find z in the body of the table, x = μ + zσ; "exceeded by 90%" means p = 0.10.</li>
<li>The exam uses table numbers, so your answer may differ from a calculator in the last digit because z is rounded; always use the values given, and self-check by estimating the size, with Excel <code>NORM.DIST/NORM.INV</code> or <code>NormalDist</code>.</li>
</ul>
<a class="link-card" href="/exam?course=MAS291" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">MAS291 exam room</span><span class="lc-sub">Practise PT/FE-style multiple-choice questions with real normal-distribution items.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Python docs — statistics (NormalDist)</span><span class="lc-sub">Describes cdf, inv_cdf, pdf and zscore of the NormalDist class used in this lesson.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/68%E2%80%9395%E2%80%9399.7_rule" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Wikipedia — 68–95–99.7 rule</span><span class="lc-sub">The empirical rule, a table of values and more examples to read further.</span></span>
</a>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-8-xap-xi-chuan-di-sau">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Lesson 4.8 — Normal approximation</span><span class="lc-sub">Use the same table technique to approximate the binomial and Poisson.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 4 · Bài 4.7 · Montgomery mục 4.6 — Phân phối chuẩn</span>
<h2>Phân phối chuẩn: đổi mọi hình chuông về một thước đo chung (z), rồi tra bảng xuôi và ngược</h2>
<p class="lead">Điểm thi, tuổi thọ bóng đèn, chiều dài chi tiết máy — thứ gì cũng "tụ quanh giá trị giữa, thưa dần về hai phía". Bài này trả lời: hình chuông là gì và μ, σ làm nó đổi thế nào; vì sao chỉ cần MỘT bảng tra là giải được mọi bài chuẩn; làm sao tính xuôi (biết giá trị → tìm xác suất) và tính NGƯỢC (biết xác suất → tìm giá trị). Học xong bạn tự giải được mọi câu "normal distribution" của Progress Test và Final Exam, và biết dùng Excel/Python để kiểm.</p>
<div class="callout ok"><strong>Phần này ứng với:</strong> giáo trình Montgomery &amp; Runger mục <strong>4.6</strong> (Normal Distribution) — FLM Chương 4 (buổi 19–26; phân phối chuẩn được dạy 2 buổi), CLO4. Lưu ý đánh số: trên web bài này là 4.7 vì bài web 4.4 gộp các mục 4.1–4.3 của giáo trình; hãy đối chiếu mục giáo trình theo <em>tên</em>. Bài dựa trên mật độ/CDF ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-4-pdf-cdf-lien-tuc">bài 4.4</a> (xác suất = diện tích) và kỳ vọng/phương sai ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-5-ky-vong-lien-tuc">bài 4.5</a>. Bài video cũ <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-phan-phoi-chuan">4.1 — Phân phối chuẩn &amp; điểm z</a> là bản tóm tắt; bài này đi sâu hơn. <strong>Không dạy ở đây:</strong> xấp xỉ chuẩn cho nhị thức/Poisson (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-8-xap-xi-chuan-di-sau">bài 4.8</a>), phân phối mũ (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-9-phan-phoi-mu">bài 4.9</a>), trung bình mẫu (Chương 6). Ký hiệu theo Montgomery: X ~ N(μ, σ²) — số thứ hai trong ngoặc là <strong>phương sai</strong>.</div>

<h3>0. Đọc ký hiệu và từ khoá trước khi vào bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">X ~ N(μ, σ²)</span><span class="v">đọc "X có phân phối chuẩn với trung bình μ và phương sai σ²". Dấu ~ đọc là "có phân phối"; N là chữ đầu của Normal (chuẩn). Chú ý: Montgomery viết phương sai σ² trong ngoặc, nên N(20, 16) nghĩa là σ = 4.</span></div>
<div class="kv"><span class="k">μ (đọc "mu"), σ (đọc "xích-ma")</span><span class="v">μ là trung bình lý thuyết — tâm của hình chuông; σ là độ lệch chuẩn — đo độ "bè" của chuông, đơn vị giống X.</span></div>
<div class="kv"><span class="k">Z ~ N(0, 1)</span><span class="v">phân phối chuẩn tắc (standard normal): trung bình 0, độ lệch chuẩn 1. Chữ Z viết hoa là biến ngẫu nhiên, z viết thường là một giá trị cụ thể.</span></div>
<div class="kv"><span class="k">Φ(z) (Φ viết hoa, đọc "phi")</span><span class="v">Φ(z) = P(Z ≤ z): diện tích dưới đường chuông chuẩn tắc, tính từ tận cùng bên trái tới z. Bảng tra của Montgomery (Phụ lục) in đúng giá trị này.</span></div>
<div class="kv"><span class="k">Φ<sup>−1</sup>(p) (đọc "phi nghịch đảo của p")</span><span class="v">chiều ngược lại: biết diện tích p bên trái, tìm z. Excel gọi là NORM.S.INV, Python gọi là <code>inv_cdf</code>. Số −1 ở trên KHÔNG phải luỹ thừa mà nghĩa là "hàm ngược".</span></div>
<div class="kv"><span class="k">z-score (điểm z)</span><span class="v">z = (x − μ)/σ: x cách tâm bao nhiêu "độ lệch chuẩn", dương nếu ở phải, âm nếu ở trái.</span></div>
<div class="kv"><span class="k">percentile (phân vị)</span><span class="v">phân vị thứ 90 là giá trị mà 90% dữ liệu nằm dưới nó.</span></div>
<div class="kv"><span class="k">√ và π</span><span class="v">√ đọc "căn bậc hai"; π ≈ 3.14159 (đọc "pi"); e ≈ 2.71828 là cơ số của hàm mũ. Ba hằng số này chỉ nằm trong công thức mật độ, bạn không phải tính tay.</span></div>
</div>
<p><strong>Từ khoá trong đề tiếng Anh báo hiệu dạng bài:</strong></p>
<table>
<thead><tr><th>Từ khoá trong đề</th><th>Nghĩa</th><th>Việc cần làm</th></tr></thead>
<tbody>
<tr><td>"normally distributed with a mean of … and a standard deviation of …"</td><td>có phân phối chuẩn, trung bình …, độ lệch chuẩn …</td><td>X ~ N(μ, σ²); lấy μ và σ từ đề</td></tr>
<tr><td>"variance of …", "N(50, 9)"</td><td>phương sai …</td><td>σ = căn bậc hai của số đó (σ = 3, không phải 9)</td></tr>
<tr><td>"less than", "below", "at most"</td><td>nhỏ hơn / không quá</td><td>P(X &lt; a) = Φ(z)</td></tr>
<tr><td>"greater than", "exceeds", "at least", "more than"</td><td>lớn hơn / ít nhất</td><td>P(X &gt; a) = 1 − Φ(z)</td></tr>
<tr><td>"between … and …"</td><td>nằm giữa</td><td>Φ(z<sub>b</sub>) − Φ(z<sub>a</sub>)</td></tr>
<tr><td>"percentage", "proportion", "fraction"</td><td>phần trăm / tỉ lệ</td><td>cũng là xác suất; 0.39 ≡ 39%</td></tr>
<tr><td>"find the value exceeded by 90%", "top 10%", "the 67th percentile"</td><td>tìm giá trị khi biết xác suất</td><td>TÍNH NGƯỢC: Φ<sup>−1</sup> rồi x = μ + zσ</td></tr>
<tr><td>"Let P(Z ≤ 1.5) = 0.9332 …" (đề cho sẵn)</td><td>đề cung cấp giá trị bảng</td><td>dùng ĐÚNG các số đó, không dùng giá trị chính xác từ máy tính</td></tr>
<tr><td>"None of the other choices is correct"</td><td>không phương án nào đúng</td><td>chỉ chọn khi đã tính lại hai lần mà vẫn không khớp</td></tr>
</tbody>
</table>

<h3>1. Hình chuông: mật độ và hai nút chỉnh μ, σ</h3>
<p><strong>Ý tưởng.</strong> Đo chiều cao của 1 000 sinh viên: đa số quanh mức trung bình, càng xa càng hiếm, và hai phía đối xứng. Vẽ histogram sẽ ra một "cái chuông". Phân phối chuẩn (normal distribution, còn gọi Gauss) là đường cong lý tưởng hoá của cái chuông đó. Theo bài 4.4, xác suất là <em>diện tích</em> dưới đường mật độ, nên đường cong này phải có tổng diện tích 1.</p>
<div class="formula"><span class="lbl">Hàm mật độ chuẩn (Montgomery 4.6)</span>f(x) = [ 1 / (σ · √(2π)) ] · e<sup>−(x − μ)² / (2σ²)</sup> &nbsp;&nbsp;với −∞ &lt; x &lt; ∞</div>
<ul>
<li>x: giá trị bất kỳ trên trục số thực; f(x): độ cao của đường cong tại x (không phải xác suất).</li>
<li>μ: vị trí của đỉnh; σ &gt; 0: độ bè; e<sup>…</sup>: hàm mũ cơ số e.</li>
<li>Điều kiện: σ &gt; 0. Công thức mật độ KHÔNG được dùng để tính xác suất tay — ta dùng bảng Φ (mục 4). Bạn cần hiểu <em>hình dạng</em> của nó.</li>
</ul>
<p><strong>Đọc công thức bằng trực giác.</strong> Phần mũ −(x − μ)² / (2σ²): (x − μ)² là bình phương khoảng cách tới tâm, nên càng xa tâm thì mũ càng âm, f càng nhỏ — chuông thấp dần về hai phía, và vì bình phương nên hai phía đối xứng. Chia cho 2σ² nghĩa là "xa" được đo bằng đơn vị σ: lệch 1σ thì mũ luôn là −½, bất kể σ lớn hay nhỏ — đó là mầm của phép chuẩn hoá ở mục 3. Phần 1/(σ√(2π)) chỉ là hệ số để diện tích vừa đúng bằng 1: σ lớn → chuông bè ra nên phải thấp xuống, σ nhỏ → chuông hẹp nên phải cao lên.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nút 1</span><span class="lz-t">μ: trượt cả chuông</span><span class="lz-d">Đổi μ thì chuông trượt sang trái/phải, hình dạng và độ cao giữ nguyên.</span></div>
<div class="lz-step"><span class="lz-k">Nút 2</span><span class="lz-t">σ: bóp hoặc phình</span><span class="lz-d">σ nhỏ → chuông cao, hẹp; σ lớn → thấp, bè. Diện tích luôn bằng 1.</span></div>
<div class="lz-step"><span class="lz-k">Cố định</span><span class="lz-t">Đối xứng quanh μ</span><span class="lz-d">Trung bình = trung vị = đỉnh = μ; hai điểm uốn nằm ở μ − σ và μ + σ.</span></div>
</div>
<p>Chương trình dưới in độ cao đỉnh của ba chuông và vẽ chúng bằng ký tự (mỗi # là một mức cao). Chạy: lưu thành <code>hinh_chuong.py</code>, gõ <code>python3 hinh_chuong.py</code> (Mac) hoặc <code>py hinh_chuong.py</code> (Windows).</p>
<pre><code class="language-python">import math
from statistics import NormalDist

def pdf(x, mu, sigma):
    return math.exp(-((x - mu) ** 2) / (2 * sigma ** 2)) / (sigma * math.sqrt(2 * math.pi))

cases = [(0, 1), (0, 2), (3, 1)]
for mu, sigma in cases:
    peak = pdf(mu, mu, sigma)
    lib = NormalDist(mu, sigma).pdf(mu)
    print("N(mu=%s, sigma=%s): peak f(mu) = %.4f (library: %.4f)" % (mu, sigma, peak, lib))
print("f(mu + sigma) / f(mu) = %.4f  (= e^-0.5)" % (pdf(1, 0, 1) / pdf(0, 0, 1)))
print()
print("  x |N(0,1)              |N(0,2)              |N(3,1)")
for x in range(-4, 8):
    row = "%3d |" % x
    for mu, sigma in cases:
        n = round(pdf(x, mu, sigma) / 0.4 * 20)
        row += ("#" * n).ljust(20) + "|"
    print(row.rstrip("|"))</code></pre>
<div class="out">N(mu=0, sigma=1): peak f(mu) = 0.3989 (library: 0.3989)
N(mu=0, sigma=2): peak f(mu) = 0.1995 (library: 0.1995)
N(mu=3, sigma=1): peak f(mu) = 0.3989 (library: 0.3989)
f(mu + sigma) / f(mu) = 0.6065  (= e^-0.5)

  x |N(0,1)              |N(0,2)              |N(3,1)
 -4 |                    |#                   |                    
 -3 |                    |###                 |                    
 -2 |###                 |######              |                    
 -1 |############        |#########           |                    
  0 |####################|##########          |                    
  1 |############        |#########           |###                 
  2 |###                 |######              |############        
  3 |                    |###                 |####################
  4 |                    |#                   |############        
  5 |                    |                    |###                 
  6 |                    |                    |                    
  7 |                    |                    |                    </div>
<p>Nhìn ba cột: N(0, 1) cao 0.3989 ở x = 0; N(0, 2) có cùng tâm nhưng chỉ cao 0.1995 (đúng một nửa, vì σ gấp đôi) và rộng gấp đôi; N(3, 1) giống hệt N(0, 1) nhưng dời sang phải 3 đơn vị. Chiều cao đỉnh luôn là 0.3989/σ, với 0.3989 = 1/√(2π).</p>
<table>
<thead><tr><th>Nếu… thì sao</th><th>Hình chuông đổi thế nào</th><th>Liên tưởng đời thường</th></tr></thead>
<tbody>
<tr><td>μ tăng, σ giữ nguyên</td><td>trượt sang phải, không đổi hình</td><td>cả lớp được cộng 5 điểm: điểm trung bình tăng, độ phân tán không đổi</td></tr>
<tr><td>σ tăng, μ giữ nguyên</td><td>thấp xuống, bè ra</td><td>đề thi dễ hơn với người giỏi nhưng khó hơn với người yếu: điểm kéo giãn</td></tr>
<tr><td>σ giảm</td><td>cao lên, hẹp lại</td><td>máy tiện tốt hơn: chi tiết ra gần giống nhau</td></tr>
<tr><td>đổi đơn vị (m → cm)</td><td>μ và σ đều nhân 100, hình dạng giữ nguyên</td><td>đổi thời gian từ giây sang mili-giây</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — N(μ, σ²) trong Montgomery là PHƯƠNG SAI, còn <code>NormalDist(mu, sigma)</code> của Python và NORM.DIST của Excel nhận ĐỘ LỆCH CHUẨN.</strong> Đề viết "X ~ N(20, 16)" nghĩa là σ² = 16, σ = 4; nếu bạn thay thẳng 16 vào Python/Excel hoặc vào z = (x − μ)/σ thì mọi z đều sai. Cách tránh: ngay dòng đầu bài giải viết "μ = …, σ = …" và nếu đề cho phương sai thì lấy căn bậc hai tại chỗ.</p></div>

<h3>2. Quy tắc 68–95–99.7: đếm bằng "bước σ"</h3>
<p>Một con số cứu bạn nhiều lần trong phòng thi (tự ước lượng đáp số): với <em>bất kỳ</em> phân phối chuẩn, tỉ lệ nằm trong 1, 2, 3 độ lệch chuẩn quanh trung bình luôn cố định.</p>
<div class="formula"><span class="lbl">Quy tắc 68–95–99.7 (empirical rule)</span>P(μ − σ &lt; X &lt; μ + σ) ≈ 0.68 &nbsp;·&nbsp; P(μ − 2σ &lt; X &lt; μ + 2σ) ≈ 0.95 &nbsp;·&nbsp; P(μ − 3σ &lt; X &lt; μ + 3σ) ≈ 0.997</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">μ ± 3σ</span><span class="lz-v">khoảng 99.7% — chỉ khoảng 3 phần nghìn nằm ngoài (ước chừng "gần như tất cả")</span></div>
<div class="lz-layer"><span class="lz-k">μ ± 2σ</span><span class="lz-v">khoảng 95% — mỗi đuôi còn khoảng 2.5%</span></div>
<div class="lz-layer"><span class="lz-k">μ ± 1σ</span><span class="lz-v">khoảng 68% — hơn hai phần ba nằm ở đây</span></div>
</div>
<p>Giá trị chính xác tính bằng Python (số 0.68/0.95/0.997 chỉ là làm tròn). Chạy tương tự: <code>python3 quy_tac.py</code>.</p>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
print("k   P(-k &lt; Z &lt; k)   outside both tails")
for k in (1, 2, 3):
    inside = Z.cdf(k) - Z.cdf(-k)
    print("%d   %.4f          %.4f" % (k, inside, 1 - inside))
print()
for k in (1.645, 1.96, 2.576):
    print("k = %.3f   P(-k &lt; Z &lt; k) = %.4f   right tail = %.4f" % (k, Z.cdf(k) - Z.cdf(-k), 1 - Z.cdf(k)))
print()
iq = NormalDist(100, 15)
print("IQ ~ N(100, 15): P(85 &lt; X &lt; 115) = %.4f, P(70 &lt; X &lt; 130) = %.4f" % (iq.cdf(115) - iq.cdf(85), iq.cdf(130) - iq.cdf(70)))
print("same numbers for any mu, sigma: the rule counts sigmas, not units")</code></pre>
<div class="out">k   P(-k &lt; Z &lt; k)   outside both tails
1   0.6827          0.3173
2   0.9545          0.0455
3   0.9973          0.0027

k = 1.645   P(-k &lt; Z &lt; k) = 0.9000   right tail = 0.0500
k = 1.960   P(-k &lt; Z &lt; k) = 0.9500   right tail = 0.0250
k = 2.576   P(-k &lt; Z &lt; k) = 0.9900   right tail = 0.0050

IQ ~ N(100, 15): P(85 &lt; X &lt; 115) = 0.6827, P(70 &lt; X &lt; 130) = 0.9545
same numbers for any mu, sigma: the rule counts sigmas, not units</div>
<p>Hai điều rút ra: (1) cùng kết quả cho IQ ~ N(100, 15) — quy tắc đếm "số σ", không phụ thuộc đơn vị; (2) ba con số hay gặp ở mục khoảng tin cậy: ±1.645 chừa 5% ở mỗi đuôi, ±1.96 chừa 2.5%, ±2.576 chừa 0.5% — bạn sẽ gặp lại chúng ở Chương 7 và 8 (z<sub>0.05</sub>, z<sub>0.025</sub>, z<sub>0.005</sub> theo Montgomery là điểm có diện tích α ở <em>đuôi phải</em>).</p>
<p><strong>Liên tưởng.</strong> Điểm giữa kỳ một lớp 40 người có μ = 70, σ = 10: khoảng 27 bạn nằm trong 60–80, hầu như không ai dưới 40 hoặc trên 100. Nếu bạn thấy một bạn đạt 100 điểm thì đó là "hơn 3σ trên trung bình" — rất hiếm, đáng chú ý.</p>

<h3>3. Chuẩn hoá Z = (X − μ)/σ: một thước đo chung cho mọi chuông</h3>
<p><strong>Vấn đề.</strong> Có vô số phân phối chuẩn (mỗi cặp μ, σ một cái), nhưng diện tích dưới chuông không có công thức tính tay đẹp — người ta tính sẵn một lần cho chuông chuẩn tắc N(0, 1) và in thành bảng. Muốn dùng bảng cho mọi chuông, ta cần một phép đổi.</p>
<div class="formula"><span class="lbl">Chuẩn hoá (standardising) — Montgomery 4.6</span>Z = (X − μ) / σ &nbsp;&nbsp;⟹&nbsp;&nbsp; Z ~ N(0, 1) &nbsp;&nbsp;&nbsp;·&nbsp;&nbsp;&nbsp; ngược lại: X = μ + Zσ</div>
<ul>
<li>X: biến chuẩn bất kỳ N(μ, σ²); μ, σ: trung bình và độ lệch chuẩn của chính X.</li>
<li>Z: số "độ lệch chuẩn tính từ tâm": Z = 2 nghĩa là X ở trên trung bình 2σ; Z = −1.5 nghĩa là ở dưới 1.5σ.</li>
<li>Điều kiện: X phải thật sự chuẩn (hoặc được đề cho là xấp xỉ chuẩn). Phép trừ μ dời tâm về 0, phép chia σ co giãn để σ mới thành 1.</li>
</ul>
<p><strong>Trực giác.</strong> Giống đổi tiền: 85 điểm ở kỳ thi có μ = 70, σ = 10 và 85 kg cân nặng là hai thứ không so được, nhưng "cao hơn trung bình 1.5 lần độ lệch chuẩn" thì so được với bất cứ gì. Z là "đơn vị tiền chung", bảng Φ là bảng giá.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Ghi μ, σ</span><span class="lz-d">Nếu đề cho phương sai thì lấy căn để ra σ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đổi biên sang z</span><span class="lz-d">z = (biên − μ)/σ, làm tròn 2 chữ số thập phân vì bảng chỉ có 2 chữ số.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Tra Φ(z)</span><span class="lz-d">Hàng = số nguyên + chữ số thập phân thứ nhất; cột = chữ số thứ hai.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Ghép theo dạng đề</span><span class="lz-d">&lt; a: Φ(z); &gt; a: 1 − Φ(z); giữa: hiệu hai Φ.</span></div>
</div>
<p><strong>Ví dụ so sánh công bằng.</strong> Bạn được 78 ở môn A (μ = 70, σ = 4) và 85 ở môn B (μ = 75, σ = 10). Thô thì 85 &gt; 78, nhưng z<sub>A</sub> = (78 − 70)/4 = 2.0 còn z<sub>B</sub> = (85 − 75)/10 = 1.0: bạn nổi bật hơn hẳn ở môn A. Chuẩn hoá chính là phép so sánh có "đơn vị chung" này (Python: <code>NormalDist(70, 4).zscore(78)</code>).</p>

<h3>4. Tra bảng Φ(z) và ghép thành xác suất</h3>
<div class="formula"><span class="lbl">Hàm phân phối chuẩn tắc và tính đối xứng</span>Φ(z) = P(Z ≤ z) &nbsp;&nbsp;·&nbsp;&nbsp; Φ(−z) = 1 − Φ(z) &nbsp;&nbsp;·&nbsp;&nbsp; Φ(0) = 0.5</div>
<ul>
<li>Φ(z): diện tích bên trái điểm z; luôn trong khoảng 0 đến 1 và tăng theo z.</li>
<li>Đối xứng: diện tích bên trái −z bằng diện tích bên phải +z, nên bảng chỉ cần in đủ cho z dương, hoặc cả hai dấu như bảng Montgomery.</li>
</ul>
<p>Đây là một góc của bảng, in bằng Python để bạn tập đọc. Hàng là z đến một chữ số thập phân, cột là chữ số thập phân thứ hai:</p>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
print("Phi(z) = P(Z &lt;= z)   row = z to 1 decimal, column = 2nd decimal")
print("z    " + "  ".join("%.2f" % (c / 100) for c in range(10)))
for r in (1.3, 1.4, 1.5):
    print("%.1f  " % r + "  ".join("%.4f" % Z.cdf(r + c / 100) for c in range(10))[0:])
print()
print("lookup z = 1.43 -&gt; row 1.4, column 0.03 -&gt; %.4f" % Z.cdf(1.43))
print("lookup z = -1.43 -&gt; 1 - Phi(1.43) = %.4f" % (1 - Z.cdf(1.43)))
print()
print("Excel / Python side by side (X ~ N(70, 10)):")
X = NormalDist(70, 10)
print("=NORM.DIST(85, 70, 10, TRUE)  -&gt; %.4f   X.cdf(85)" % X.cdf(85))
print("=NORM.S.DIST(1.5, TRUE)       -&gt; %.4f   Z.cdf(1.5)" % Z.cdf(1.5))
print("=NORM.INV(0.9, 70, 10)        -&gt; %.4f   X.inv_cdf(0.9)" % X.inv_cdf(0.9))
print("=NORM.S.INV(0.975)            -&gt; %.4f   Z.inv_cdf(0.975)" % Z.inv_cdf(0.975))
print("=NORM.DIST(70, 70, 10, FALSE) -&gt; %.4f   X.pdf(70)" % X.pdf(70))</code></pre>
<div class="out">Phi(z) = P(Z &lt;= z)   row = z to 1 decimal, column = 2nd decimal
z    0.00  0.01  0.02  0.03  0.04  0.05  0.06  0.07  0.08  0.09
1.3  0.9032  0.9049  0.9066  0.9082  0.9099  0.9115  0.9131  0.9147  0.9162  0.9177
1.4  0.9192  0.9207  0.9222  0.9236  0.9251  0.9265  0.9279  0.9292  0.9306  0.9319
1.5  0.9332  0.9345  0.9357  0.9370  0.9382  0.9394  0.9406  0.9418  0.9429  0.9441

lookup z = 1.43 -&gt; row 1.4, column 0.03 -&gt; 0.9236
lookup z = -1.43 -&gt; 1 - Phi(1.43) = 0.0764

Excel / Python side by side (X ~ N(70, 10)):
=NORM.DIST(85, 70, 10, TRUE)  -&gt; 0.9332   X.cdf(85)
=NORM.S.DIST(1.5, TRUE)       -&gt; 0.9332   Z.cdf(1.5)
=NORM.INV(0.9, 70, 10)        -&gt; 82.8155   X.inv_cdf(0.9)
=NORM.S.INV(0.975)            -&gt; 1.9600   Z.inv_cdf(0.975)
=NORM.DIST(70, 70, 10, FALSE) -&gt; 0.0399   X.pdf(70)</div>
<p>Tra z = 1.43: hàng 1.4, cột 0.03 → 0.9236. Với z âm, hoặc dùng cột âm của bảng Montgomery, hoặc dùng đối xứng: Φ(−1.43) = 1 − 0.9236 = 0.0764. Phần cuối output cho công thức Excel tương ứng — Excel không có hàm "đuôi phải", nên P(X &gt; a) luôn viết <code>=1-NORM.DIST(a, μ, σ, TRUE)</code>.</p>
<table>
<thead><tr><th>Đề hỏi</th><th>Công thức với z</th><th>Hình dung (phần tô)</th></tr></thead>
<tbody>
<tr><td>P(X &lt; a) hoặc P(X ≤ a)</td><td>Φ(z<sub>a</sub>)</td><td>toàn bộ bên trái a</td></tr>
<tr><td>P(X &gt; a) hoặc P(X ≥ a)</td><td>1 − Φ(z<sub>a</sub>) = Φ(−z<sub>a</sub>)</td><td>bên phải a</td></tr>
<tr><td>P(a &lt; X &lt; b)</td><td>Φ(z<sub>b</sub>) − Φ(z<sub>a</sub>)</td><td>lấy "bên trái b" rồi cắt bỏ "bên trái a"</td></tr>
<tr><td>P(|X − μ| &lt; c)</td><td>2Φ(c/σ) − 1</td><td>đối xứng quanh tâm</td></tr>
<tr><td>P(X = a)</td><td>0</td><td>một điểm không có diện tích (bài 4.4); dấu &lt; hay ≤ không đổi kết quả</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên "1 −" khi đề hỏi phía phải, hoặc quên cắt khi hỏi "giữa".</strong> Bảng chỉ cho diện tích bên TRÁI. "P(X &gt; 85)" mà bạn trả lời luôn 0.9332 là đáp số của P(X &lt; 85). Phương án nhiễu trong đề luôn có sẵn con số bù này. Cách tránh: trước khi tra, vẽ chuông, gạch đúng phần đề hỏi, rồi tự hỏi "phần gạch có nằm bên trái điểm không?"; sau khi tính, nhìn độ lớn — P(X &gt; a) với a nằm trên trung bình phải &lt; 0.5.</p></div>

<h3>5. Tính ngược: biết xác suất, tìm giá trị</h3>
<p>Câu hỏi kiểu "điểm tối thiểu để vào top 10%", "bảo hành bao nhiêu giờ để chỉ 5% bóng hỏng trước đó", "trọng lượng ở phân vị thứ 67". Đi ngược chiều bảng: tìm xác suất <em>bên trong</em> bảng rồi đọc z ở lề.</p>
<div class="formula"><span class="lbl">Tính ngược (percentile / quantile)</span>P(X ≤ x) = p &nbsp;⟹&nbsp; z = Φ<sup>−1</sup>(p) &nbsp;⟹&nbsp; x = μ + z · σ</div>
<ul>
<li>p: diện tích bên TRÁI x, 0 &lt; p &lt; 1. Nếu đề cho diện tích bên phải q thì p = 1 − q.</li>
<li>z: tìm trong thân bảng số gần p nhất rồi đọc hàng + cột; p &lt; 0.5 thì z âm, p &gt; 0.5 thì z dương.</li>
<li>x = μ + zσ chính là phép chuẩn hoá chạy ngược (mục 3).</li>
</ul>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đổi đề thành "diện tích bên TRÁI"</div><div class="lz-nsub">"top 10%" → p = 0.90; "bị vượt bởi 90% người" → p = 0.10; "phân vị 67" → p = 0.67.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tìm p trong thân bảng</div><div class="lz-nsub">Chọn ô gần p nhất, đọc z từ lề hàng và lề cột; p &lt; 0.5 ⇒ z âm.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tính x = μ + zσ</div><div class="lz-nsub">Thay số, giữ đơn vị của đề.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Tự kiểm bằng ước lượng</div><div class="lz-nsub">p &gt; 0.5 thì x phải &gt; μ; "top 10%" thì x quanh μ + 1.3σ.</div></div></div>
</div>
<p>Các z hay dùng ở dạng "ngược" — đề thường cho sẵn trong dòng "Let P(Z ≤ …) = …"; nếu không, bạn phải tìm ô gần nhất trong bảng:</p>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
print("left-tail area p   z = inv_cdf(p)   table value used in exams")
rows = [(0.90, 1.28), (0.95, 1.645), (0.975, 1.96), (0.99, 2.33), (0.995, 2.58), (0.80, 0.84), (0.75, 0.67)]
for p, t in rows:
    print("%.3f              %.4f           %s" % (p, Z.inv_cdf(p), t))
print("lower tails are the mirror image: Phi^-1(0.10) = %.4f, Phi^-1(0.05) = %.4f" % (Z.inv_cdf(0.10), Z.inv_cdf(0.05)))
print("zscore helper: NormalDist(70, 10).zscore(85) = %.2f" % NormalDist(70, 10).zscore(85))</code></pre>
<div class="out">left-tail area p   z = inv_cdf(p)   table value used in exams
0.900              1.2816           1.28
0.950              1.6449           1.645
0.975              1.9600           1.96
0.990              2.3263           2.33
0.995              2.5758           2.58
0.800              0.8416           0.84
0.750              0.6745           0.67
lower tails are the mirror image: Phi^-1(0.10) = -1.2816, Phi^-1(0.05) = -1.6449
zscore helper: NormalDist(70, 10).zscore(85) = 1.50</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng sai phía khi đề nói "exceeded by" / "top".</strong> "Giá trị mà 90% vượt qua" nghĩa là chỉ 10% nằm dưới nó: p = 0.10, z âm, x &lt; μ. Nhiều bạn lấy z = +1.28 cho câu này và ra x &gt; μ — đáp án nhiễu hấp dẫn nhất. Luôn tự hỏi "x nằm bên trái hay bên phải μ?" trước khi chốt.</p></div>

<h3>✍ Ví dụ tính tay</h3>
<p><strong>Ví dụ 1 — điểm thi (tính xuôi).</strong> Điểm thi cuối kỳ của một khối lớp có phân phối chuẩn với trung bình 70 và độ lệch chuẩn 10. Tìm (a) P(X &gt; 85), (b) P(62 &lt; X &lt; 80), (c) P(X &lt; 55).</p>
<p>Nhận diện: "normally distributed… mean, standard deviation" ⇒ chuẩn, μ = 70, σ = 10. "greater than" ⇒ phía phải; "between" ⇒ hiệu; "less than" ⇒ phía trái.</p>
<p>(a) z = (85 − 70)/10 = 1.50 → Φ(1.50) = 0.9332 → P = 1 − 0.9332 = <strong>0.0668</strong>.<br>
(b) z<sub>a</sub> = (62 − 70)/10 = −0.80 → Φ(−0.80) = 0.2119; z<sub>b</sub> = (80 − 70)/10 = 1.00 → Φ(1.00) = 0.8413. P = 0.8413 − 0.2119 = <strong>0.6294</strong>.<br>
(c) z = (55 − 70)/10 = −1.50 → Φ(−1.50) = <strong>0.0668</strong> (bằng (a) vì 85 và 55 cách μ cùng 15 điểm — tính đối xứng).</p>
<p>Kết luận: khoảng 6.68% thí sinh trên 85 điểm và cũng khoảng 6.68% dưới 55; khoảng 62.94% nằm trong 62–80. Python kiểm lại (phần "exact" dùng công thức đầy đủ, không làm tròn z):</p>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
def phi(z):
    # table lookup: z rounded to 2 decimals, value to 4 decimals
    return round(Z.cdf(round(z, 2)), 4)

mu, sigma = 70, 10
X = NormalDist(mu, sigma)

z = (85 - mu) / sigma
print("(a) P(X &gt; 85): z = %.2f, Phi(z) = %.4f" % (z, phi(z)))
print("    P = 1 - %.4f = %.4f   (exact %.4f)" % (phi(z), 1 - phi(z), 1 - X.cdf(85)))

za, zb = (62 - mu) / sigma, (80 - mu) / sigma
print("(b) P(62 &lt; X &lt; 80): za = %.2f, zb = %.2f" % (za, zb))
print("    Phi(zb) = %.4f, Phi(za) = %.4f" % (phi(zb), phi(za)))
print("    P = %.4f - %.4f = %.4f   (exact %.4f)" % (phi(zb), phi(za), phi(zb) - phi(za), X.cdf(80) - X.cdf(62)))

z = (55 - mu) / sigma
print("(c) P(X &lt; 55): z = %.2f, P = %.4f   (exact %.4f)" % (z, phi(z), X.cdf(55)))
print("symmetry: Phi(-1.5) + Phi(1.5) = %.4f" % (phi(-1.5) + phi(1.5)))</code></pre>
<div class="out">(a) P(X &gt; 85): z = 1.50, Phi(z) = 0.9332
    P = 1 - 0.9332 = 0.0668   (exact 0.0668)
(b) P(62 &lt; X &lt; 80): za = -0.80, zb = 1.00
    Phi(zb) = 0.8413, Phi(za) = 0.2119
    P = 0.8413 - 0.2119 = 0.6294   (exact 0.6295)
(c) P(X &lt; 55): z = -1.50, P = 0.0668   (exact 0.0668)
symmetry: Phi(-1.5) + Phi(1.5) = 1.0000</div>
<p>Lưu ý (b): tra bảng ra 0.6294, Python chính xác ra 0.6295 — lệch chữ số cuối do làm tròn trong bảng (mỗi Φ làm tròn 4 chữ số). Đề thi dùng số trong bảng nên đáp án đề sẽ là 0.6294.</p>

<p><strong>Ví dụ 2 — tuổi thọ bóng đèn (nhiều ý, có lệch làm tròn z).</strong> Tuổi thọ bóng đèn LED có phân phối chuẩn, trung bình 1500 giờ, độ lệch chuẩn 150 giờ. Tìm (a) xác suất bóng hỏng trước 1200 giờ, (b) xác suất tuổi thọ từ 1350 đến 1800 giờ, (c) xác suất bóng dùng được ít nhất 1700 giờ, (d) nhà sản xuất muốn bảo hành sao cho chỉ 5% bóng hỏng trong thời gian bảo hành — bảo hành bao nhiêu giờ?</p>
<p>(a) z = (1200 − 1500)/150 = −2.00 → Φ(−2.00) = <strong>0.0228</strong>.<br>
(b) z<sub>a</sub> = (1350 − 1500)/150 = −1.00 → 0.1587; z<sub>b</sub> = (1800 − 1500)/150 = 2.00 → 0.9772. P = 0.9772 − 0.1587 = <strong>0.8185</strong>.<br>
(c) "at least 1700" ⇒ phía phải: z = (1700 − 1500)/150 = 1.3333 ≈ 1.33 → Φ(1.33) = 0.9082 → P = 1 − 0.9082 = <strong>0.0918</strong>.<br>
(d) ngược: P(X ≤ x) = 0.05 → z = −1.645 (nằm giữa z = −1.64 và −1.65 trong bảng) → x = 1500 + (−1.645)(150) = <strong>1253.25</strong> giờ.</p>
<p>Kết luận: khoảng 2.28% bóng hỏng trước 1200 giờ; bảo hành khoảng 1253 giờ thì chỉ 5% phải đổi. Python kiểm:</p>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
def phi(z):
    return round(Z.cdf(round(z, 2)), 4)

mu, sigma = 1500, 150
X = NormalDist(mu, sigma)

z = (1200 - mu) / sigma
print("(a) P(X &lt; 1200): z = %.2f, P = %.4f (exact %.4f)" % (z, phi(z), X.cdf(1200)))

za, zb = (1350 - mu) / sigma, (1800 - mu) / sigma
print("(b) P(1350 &lt; X &lt; 1800): z = %.2f and %.2f" % (za, zb))
print("    P = %.4f - %.4f = %.4f (exact %.4f)" % (phi(zb), phi(za), phi(zb) - phi(za), X.cdf(1800) - X.cdf(1350)))

z = (1700 - mu) / sigma
print("(c) P(X &gt;= 1700): z = %.4f -&gt; table row z = %.2f" % (z, round(z, 2)))
print("    P = 1 - %.4f = %.4f (exact %.4f)" % (phi(z), 1 - phi(z), 1 - X.cdf(1700)))

zq = Z.inv_cdf(0.05)
print("(d) warranty: 5%% fail before x. z = %.4f (table: -1.645)" % zq)
print("    x = %d + (-1.645)(%d) = %.3f hours (exact %.3f)" % (mu, sigma, mu - 1.645 * sigma, X.inv_cdf(0.05)))</code></pre>
<div class="out">(a) P(X &lt; 1200): z = -2.00, P = 0.0228 (exact 0.0228)
(b) P(1350 &lt; X &lt; 1800): z = -1.00 and 2.00
    P = 0.9772 - 0.1587 = 0.8185 (exact 0.8186)
(c) P(X &gt;= 1700): z = 1.3333 -&gt; table row z = 1.33
    P = 1 - 0.9082 = 0.0918 (exact 0.0912)
(d) warranty: 5% fail before x. z = -1.6449 (table: -1.645)
    x = 1500 + (-1.645)(150) = 1253.250 hours (exact 1253.272)</div>
<p>Ở (c) tra bảng ra 0.0918 còn Python ra 0.0912: lệch do làm tròn z = 1.3333 xuống 1.33 khi tra bảng. Đề thi cho sẵn P(Z ≤ 1.33) nên đáp án đề chọn là 0.0918. Ở (b) cũng lệch chữ số cuối (0.8185 so với 0.8186) vì cùng lý do.</p>

<p><strong>Ví dụ 3 — tính ngược trên điểm thi.</strong> Với điểm thi X ~ N(70, 10) như ví dụ 1: (a) điểm tối thiểu để thuộc top 10%; (b) điểm chia 25% thấp nhất; (c) giá trị mà 90% thí sinh đạt trên mức đó.</p>
<p>(a) top 10% ⇒ p = 0.90. Trong bảng: Φ(1.28) = 0.8997, Φ(1.29) = 0.9015; 0.8997 gần 0.9000 hơn ⇒ z = 1.28 → x = 70 + 1.28 × 10 = <strong>82.8</strong>.<br>
(b) p = 0.25: Φ(−0.67) = 0.2514 (gần nhất; Φ(−0.68) = 0.2483) ⇒ z = −0.67 → x = 70 − 0.67 × 10 = <strong>63.3</strong>.<br>
(c) "90% vượt qua" ⇒ chỉ 10% nằm dưới: p = 0.10 ⇒ z = −1.28 → x = 70 − 12.8 = <strong>57.2</strong>.</p>
<p>Kết luận: cần khoảng 82.8 điểm để vào top 10%; khoảng 63.3 để khỏi nằm trong 25% đáy; 90% thí sinh đạt trên 57.2. Python kiểm (hàm <code>inv_cdf</code> cho z chính xác):</p>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
mu, sigma = 70, 10
X = NormalDist(mu, sigma)

print("table neighbours of 0.9000: Phi(1.28) = %.4f, Phi(1.29) = %.4f" % (round(Z.cdf(1.28), 4), round(Z.cdf(1.29), 4)))
print("(a) top 10%%: P(Z &lt;= z) = 0.90 -&gt; z = 1.28 (exact %.4f)" % Z.inv_cdf(0.90))
print("    x = %d + 1.28 * %d = %.1f   (exact %.2f)" % (mu, sigma, mu + 1.28 * sigma, X.inv_cdf(0.90)))

print("table neighbours of 0.2500: Phi(-0.67) = %.4f, Phi(-0.68) = %.4f" % (round(Z.cdf(-0.67), 4), round(Z.cdf(-0.68), 4)))
print("(b) bottom 25%%: z = -0.67 (exact %.4f)" % Z.inv_cdf(0.25))
print("    x = %d - 0.67 * %d = %.1f   (exact %.2f)" % (mu, sigma, mu - 0.67 * sigma, X.inv_cdf(0.25)))

print("(c) exceeded by 90%: P(X &gt; x) = 0.90 -&gt; P(X &lt;= x) = 0.10 -&gt; z = -1.28")
print("    x = %d - 1.28 * %d = %.1f   (exact %.2f)" % (mu, sigma, mu - 1.28 * sigma, X.inv_cdf(0.10)))

print("round trip: P(X &lt;= %.2f) = %.4f" % (X.inv_cdf(0.90), X.cdf(X.inv_cdf(0.90))))</code></pre>
<div class="out">table neighbours of 0.9000: Phi(1.28) = 0.8997, Phi(1.29) = 0.9015
(a) top 10%: P(Z &lt;= z) = 0.90 -&gt; z = 1.28 (exact 1.2816)
    x = 70 + 1.28 * 10 = 82.8   (exact 82.82)
table neighbours of 0.2500: Phi(-0.67) = 0.2514, Phi(-0.68) = 0.2483
(b) bottom 25%: z = -0.67 (exact -0.6745)
    x = 70 - 0.67 * 10 = 63.3   (exact 63.26)
(c) exceeded by 90%: P(X &gt; x) = 0.90 -&gt; P(X &lt;= x) = 0.10 -&gt; z = -1.28
    x = 70 - 1.28 * 10 = 57.2   (exact 57.18)
round trip: P(X &lt;= 82.82) = 0.9000</div>
<p>Phần "exact" khác nhẹ vì bảng chỉ có hai chữ số cho z (1.28 thay cho 1.2816; −0.67 thay cho −0.6745). Cả hai là đáp số "đúng" trong ngữ cảnh của mình; đề thi chọn phương án gần nhất với cách tra bảng.</p>

<p><strong>Ví dụ 3b — hai dạng "p lẻ" trong đề thật (không phải 0.90 / 0.25 tròn).</strong> (1) Tìm a sao cho diện tích dưới chuẩn tắc bên trái a là 0.1611 (đề không cho μ, σ). (2) Thời gian chờ X ~ N(3.5, 1) phút; 75.8% lượt chờ vượt quá x. Tìm x.</p>
<p><strong>Dạng 1 — đọc bảng ngược.</strong> Không có μ, σ nên đáp số CHÍNH LÀ z. Tìm 0.1611 trong THÂN bảng: nằm ở hàng −0.9, cột 0.09, tức Φ(−0.99) = 0.1611 (ô bên cạnh: Φ(−1.00) = 0.1587). Vậy a = <strong>−0.99</strong>. Âm vì 0.1611 &lt; 0.5. Nếu giá trị đúng không có trong bảng thì lấy ô gần nhất, như ví dụ 3.</p>
<p><strong>Dạng 2 — diện tích nằm bên PHẢI, phải lật trước.</strong> Bảng chỉ cho diện tích bên trái: P(X &gt; x) = 0.758 ⇒ p = P(X ≤ x) = 1 − 0.758 = 0.242. Tìm 0.242: Φ(−0.70) = 0.2420 ⇒ z = −0.70. Rồi x = 3.5 + (−0.70) × 1 = <strong>2.8 phút</strong>. Kiểm nhanh: 75.8% lượt chờ nằm bên phải x, tức phần lớn khối lượng ở trên x, nên x phải NHỎ HƠN μ = 3.5 — đúng (2.8 &lt; 3.5).</p>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()

print("Form 1: area to the left of a is 0.1611 (no mu, sigma)")
print("table neighbours: Phi(-0.99) = %.4f, Phi(-1.00) = %.4f" % (round(Z.cdf(-0.99), 4), round(Z.cdf(-1.00), 4)))
print("a = -0.99 (exact %.4f)" % Z.inv_cdf(0.1611))

print("Form 2: X ~ N(3.5, 1), 75.8 percent exceed x")
mu, sigma = 3.5, 1
p = round(1 - 0.758, 3)
print("p = P(X &lt;= x) = 1 - 0.758 = %.3f" % p)
print("table neighbours: Phi(-0.70) = %.4f, Phi(-0.71) = %.4f" % (round(Z.cdf(-0.70), 4), round(Z.cdf(-0.71), 4)))
print("z = -0.70 (exact %.4f)" % Z.inv_cdf(p))
print("x = %.1f - 0.70 * %d = %.2f minutes (exact %.2f)" % (mu, sigma, mu - 0.70 * sigma, NormalDist(mu, sigma).inv_cdf(p)))
print("check: P(X &gt; 2.8) = %.4f" % (1 - NormalDist(mu, sigma).cdf(2.8)))</code></pre>
<div class="out">Form 1: area to the left of a is 0.1611 (no mu, sigma)
table neighbours: Phi(-0.99) = 0.1611, Phi(-1.00) = 0.1587
a = -0.99 (exact -0.9899)
Form 2: X ~ N(3.5, 1), 75.8 percent exceed x
p = P(X &lt;= x) = 1 - 0.758 = 0.242
table neighbours: Phi(-0.70) = 0.2420, Phi(-0.71) = 0.2389
z = -0.70 (exact -0.6999)
x = 3.5 - 0.70 * 1 = 2.80 minutes (exact 2.80)
check: P(X &gt; 2.8) = 0.7580</div>
<p>Kết luận: a = −0.99; x = 2.8 phút. Quy trình cho mọi p lẻ: (i) đổi lời đề thành diện tích bên TRÁI (diện tích phải q ⇒ p = 1 − q); (ii) tìm p trong thân bảng; (iii) đọc z ở hai lề; (iv) x = μ + zσ, và kiểm: x nhỏ hơn μ đúng khi p &lt; 0.5.</p>

<p><strong>Ví dụ 4 — chiều dài chi tiết máy (kiểm soát chất lượng, "nếu… thì sao").</strong> Một máy cắt tạo thanh có chiều dài chuẩn, trung bình 50.00 mm, σ = 0.20 mm. Thanh đạt chuẩn khi dài từ 49.60 đến 50.40 mm. (a) Tỉ lệ phế phẩm? (b) Nếu máy bị lệch tâm, trung bình thành 50.05 mm, tỉ lệ đạt chuẩn là bao nhiêu? (c) Muốn tỉ lệ phế phẩm không quá 1% khi máy đặt đúng tâm 50.00 thì σ tối đa là bao nhiêu?</p>
<p>(a) z = (49.6 − 50)/0.2 = −2.00 và z = (50.4 − 50)/0.2 = +2.00. P(đạt) = 0.9772 − 0.0228 = <strong>0.9544</strong> ⇒ phế phẩm = 1 − 0.9544 = <strong>0.0456</strong>.<br>
(b) z = (49.6 − 50.05)/0.2 = −2.25 → 0.0122; z = (50.4 − 50.05)/0.2 = 1.75 → 0.9599. P(đạt) = 0.9599 − 0.0122 = <strong>0.9477</strong>. Chỉ lệch tâm 0.05 mm (¼ σ) mà tỉ lệ đạt đã tụt từ 0.9544 xuống 0.9477.<br>
(c) phế phẩm ≤ 1% chia hai đuôi, mỗi đuôi 0.5%: P(X &lt; 49.6) = 0.005 ⇒ z = −2.58 (z<sub>0.005</sub>) ⇒ (49.6 − 50)/σ = −2.58 ⇒ σ = 0.4/2.58 = <strong>0.1550</strong> mm. Muốn ít phế phẩm hơn phải giảm σ (máy chính xác hơn), không phải dời μ.</p>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
def phi(z):
    return round(Z.cdf(round(z, 2)), 4)

lo, hi = 49.6, 50.4
mu, sigma = 50.0, 0.2
X = NormalDist(mu, sigma)
za, zb = (lo - mu) / sigma, (hi - mu) / sigma
ok = phi(zb) - phi(za)
print("(a) centred: z = %.2f and %.2f" % (za, zb))
print("    P(in spec) = %.4f - %.4f = %.4f (exact %.4f)" % (phi(zb), phi(za), ok, X.cdf(hi) - X.cdf(lo)))
print("    P(defective) = %.4f" % (1 - ok))

mu2 = 50.05
X2 = NormalDist(mu2, sigma)
za, zb = (lo - mu2) / sigma, (hi - mu2) / sigma
ok2 = phi(zb) - phi(za)
print("(b) mean drifts to %.2f: z = %.2f and %.2f" % (mu2, za, zb))
print("    P(in spec) = %.4f - %.4f = %.4f (exact %.4f)" % (phi(zb), phi(za), ok2, X2.cdf(hi) - X2.cdf(lo)))

print("(c) want P(defective) &lt;= 1%, centred at 50: need P(Z &lt; -z0) = 0.005 each side")
z0 = 2.58
print("    z0 = %.3f (table 2.58), sigma &lt;= 0.4 / %.2f = %.4f" % (Z.inv_cdf(0.995), z0, 0.4 / z0))
s = 0.4 / Z.inv_cdf(0.995)
print("    check with sigma = %.4f: P(defective) = %.4f" % (s, 2 * NormalDist(50, s).cdf(49.6)))</code></pre>
<div class="out">(a) centred: z = -2.00 and 2.00
    P(in spec) = 0.9772 - 0.0228 = 0.9544 (exact 0.9545)
    P(defective) = 0.0456
(b) mean drifts to 50.05: z = -2.25 and 1.75
    P(in spec) = 0.9599 - 0.0122 = 0.9477 (exact 0.9477)
(c) want P(defective) &lt;= 1%, centred at 50: need P(Z &lt; -z0) = 0.005 each side
    z0 = 2.576 (table 2.58), sigma &lt;= 0.4 / 2.58 = 0.1550
    check with sigma = 0.1553: P(defective) = 0.0100</div>
<p>Dòng cuối kiểm lại: dùng σ = 0.1553 (từ z chính xác 2.576) thì phế phẩm đúng 0.0100. Dùng z = 2.58 ra σ = 0.1550 — nhỏ hơn một chút nên an toàn hơn.</p>

<p><strong>Ví dụ 5 — tìm cả μ lẫn σ (mức FE khó).</strong> Biết X có phân phối chuẩn, P(X &lt; 40) = 0.0228 và P(X &gt; 70) = 0.1587. Tìm μ và σ.</p>
<p>Đổi mỗi xác suất thành z: Φ(z<sub>1</sub>) = 0.0228 ⇒ z<sub>1</sub> = −2.00; P(X &gt; 70) = 0.1587 ⇒ P(X ≤ 70) = 0.8413 ⇒ z<sub>2</sub> = 1.00. Mỗi z cho một phương trình bậc nhất theo μ, σ (từ x = μ + zσ):<br>
40 = μ − 2σ<br>
70 = μ + 1σ<br>
Trừ vế: 30 = 3σ ⇒ <strong>σ = 10</strong>; thay lại: μ = 70 − 10 = <strong>60</strong>.</p>
<p>Kết luận: X ~ N(60, 10²), tức phương sai là 100. Kiểm bằng Python:</p>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
# P(X &lt; 40) = 0.0228 and P(X &gt; 70) = 0.1587, X ~ N(mu, sigma)
z1 = Z.inv_cdf(0.0228)
z2 = Z.inv_cdf(1 - 0.1587)
print("z1 = %.2f  (Phi(z1) = 0.0228)" % z1)
print("z2 = %.2f  (Phi(z2) = 0.8413)" % z2)
# 40 = mu + z1 * sigma ; 70 = mu + z2 * sigma
sigma = (70 - 40) / (z2 - z1)
mu = 40 - z1 * sigma
print("sigma = (70 - 40) / (z2 - z1) = %.2f" % sigma)
print("mu = 40 - z1 * sigma = %.2f" % mu)
X = NormalDist(mu, sigma)
print("check: P(X &lt; 40) = %.4f, P(X &gt; 70) = %.4f" % (X.cdf(40), 1 - X.cdf(70)))</code></pre>
<div class="out">z1 = -2.00  (Phi(z1) = 0.0228)
z2 = 1.00  (Phi(z2) = 0.8413)
sigma = (70 - 40) / (z2 - z1) = 10.00
mu = 40 - z1 * sigma = 60.00
check: P(X &lt; 40) = 0.0228, P(X &gt; 70) = 0.1587</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Các đoạn trên kiểm từng bài tính tay. Đoạn dưới kiểm cả "khái niệm": bốc ngẫu nhiên 200 000 giá trị từ N(70, 10) (hạt giống cố định để lần nào chạy cũng ra cùng kết quả), đếm tần suất và so với xác suất lý thuyết. Quy tắc 68–95–99.7 hiện ra bằng cách đếm thật, và biến đã chuẩn hoá có trung bình ≈ 0, độ lệch chuẩn ≈ 1. Chạy: lưu thành <code>mo_phong.py</code>, gõ <code>python3 mo_phong.py</code> (Mac) hoặc <code>py mo_phong.py</code> (Windows).</p>
<pre><code class="language-python">import random
from statistics import NormalDist, mean, pstdev

random.seed(291)
mu, sigma, n = 70, 10, 200000
data = [random.gauss(mu, sigma) for _ in range(n)]
X = NormalDist(mu, sigma)

def freq(cond):
    return sum(1 for x in data if cond(x)) / n

print("n = %d draws from N(70, 10)" % n)
print("P(X &gt; 85)       simulated %.4f   exact %.4f" % (freq(lambda x: x &gt; 85), 1 - X.cdf(85)))
print("P(62 &lt; X &lt; 80)  simulated %.4f   exact %.4f" % (freq(lambda x: 62 &lt; x &lt; 80), X.cdf(80) - X.cdf(62)))
for k in (1, 2, 3):
    print("within %d sigma: simulated %.4f" % (k, freq(lambda x: abs(x - mu) &lt; k * sigma)))
zs = [(x - mu) / sigma for x in data]
print("standardised: mean = %.3f, sd = %.3f" % (mean(zs), pstdev(zs)))
print("90th percentile: simulated %.2f, exact %.2f" % (sorted(data)[int(0.9 * n)], X.inv_cdf(0.9)))</code></pre>
<div class="out">n = 200000 draws from N(70, 10)
P(X &gt; 85)       simulated 0.0669   exact 0.0668
P(62 &lt; X &lt; 80)  simulated 0.6290   exact 0.6295
within 1 sigma: simulated 0.6815
within 2 sigma: simulated 0.9537
within 3 sigma: simulated 0.9971
standardised: mean = -0.001, sd = 1.003
90th percentile: simulated 82.81, exact 82.82</div>
<p>Tần suất mô phỏng xấp xỉ lý thuyết tới khoảng 3 chữ số thập phân (sai lệch nhỏ là do ngẫu nhiên, giảm khi tăng số lần bốc — luật số lớn). Hàng "standardised" cho thấy phép chuẩn hoá làm đúng việc của nó. Hai hệ quả để nhớ: (1) tính tay bằng bảng và máy tính cho đáp số trùng tới chữ số cuối, trừ sai lệch do làm tròn z; (2) khi nghi ngờ phép tính, mô phỏng là cách tự kiểm không cần bảng.</p>
<div class="callout ok"><strong>Excel và Python song song.</strong> Excel: <code>=NORM.DIST(x, μ, σ, TRUE)</code> cho P(X ≤ x); đổi <code>TRUE</code> thành <code>FALSE</code> thì ra độ cao mật độ f(x) (không phải xác suất); <code>=NORM.S.DIST(z, TRUE)</code> cho Φ(z); <code>=NORM.INV(p, μ, σ)</code> tính ngược x; <code>=NORM.S.INV(p)</code> cho z. (Tên cũ NORMDIST, NORMSDIST, NORMINV, NORMSINV vẫn dùng được.) Python: <code>NormalDist(mu, sigma).cdf(x)</code>, <code>.inv_cdf(p)</code>, <code>.pdf(x)</code>, <code>.zscore(x)</code>. Chú ý: thứ tự và ý nghĩa tham số của Excel là (x, trung bình, độ lệch chuẩn, cumulative) — dùng σ, không phải σ².</div>

<h3>🎯 Đề thi hay hỏi</h3>
<p><strong>(a) Các dạng câu trong PT/FE.</strong> Rút từ đề thật gần nhất của môn: (1) tính xuôi một phía — "P(X &gt; a)", "less than", "at least" với số liệu đời thường (độ dài thai kỳ, số vali thất lạc, điểm thi); (2) tính "giữa a và b" — thường hỏi "what percentage of …" nên đáp số là số thập phân 0.39 thay cho 39%; (3) tính ngược "find the value / the point / the k-th percentile" — có cả phiên bản "75.8% exceed" (phía phải; giải mẫu ở ví dụ 3b) và "67th percentile" (phía trái); (4) tìm giá trị a khi biết diện tích bên trái ("standard normal curve area to the left of a is …") — đọc ngược bảng, giải mẫu ở ví dụ 3b; (5) các câu có dòng "Let P(Z ≤ …) = …" cho sẵn số của bảng, kèm phương án "None of the other choices is correct". Số liệu trong 6 câu dưới là số khác đề thật.</p>
<p><strong>(b) Sáu câu luyện</strong> (đáp số đã kiểm bằng Python, tệp <code>10-de.py</code>):</p>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
def phi(z):
    return round(Z.cdf(round(z, 2)), 4)

print("Q1: bag N(25.0, sd 0.4), P(24.2 &lt; X &lt; 25.6)")
za, zb = (24.2 - 25.0) / 0.4, (25.6 - 25.0) / 0.4
print("  z = %.2f, %.2f -&gt; %.4f - %.4f = %.4f" % (za, zb, phi(zb), phi(za), phi(zb) - phi(za)))
print("  distractors: outside %.4f | wrong lower z=-1.5: %.4f | Phi(2) - Phi(1.5): %.4f" % (phi(za) + 1 - phi(zb), phi(1.5) - phi(-1.5), phi(2) - phi(1.5)))

print("Q2: N(40, sd 5), value exceeded by 90 percent")
print("  z = -1.28 -&gt; x = %.1f" % (40 - 1.28 * 5))
print("  distractors: upper 10 percent %.1f | z=-0.1: %.1f | one sigma below: %.1f" % (40 + 1.28 * 5, 40 - 0.1 * 5, 40 - 5))

print("Q3: N(20, sd 4), P(16 &lt; X &lt; 26)")
za, zb = (16 - 20) / 4, (26 - 20) / 4
ans = phi(zb) - phi(za)
print("  z = %.2f, %.2f -&gt; %.4f - %.4f = %.4f" % (za, zb, phi(zb), phi(za), ans))
print("  distractors: forgot lower %.4f | wrong sign %.4f | complement %.4f" % (phi(zb), phi(1.5) - phi(1.0), 1 - ans))

print("Q4: X ~ N(mu, 16), P(X &lt; 50) = 0.0668, find mu")
z = round(Z.inv_cdf(0.0668), 2)
print("  z = %.2f, sigma = 4 -&gt; mu = 50 - (%.2f)(4) = %.1f" % (z, z, 50 - z * 4))
print("  distractors: sign %.1f | sigma = 16: %.1f | mu = 50 itself" % (50 + z * 4, 50 - z * 16))

print("Q5: N(900, 50), P(800 &lt; X &lt; 1000) by 68-95-99.7")
print("  800 = mu - 2 sigma, 1000 = mu + 2 sigma -&gt; about 0.95 (exact %.4f)" % (NormalDist(900, 50).cdf(1000) - NormalDist(900, 50).cdf(800)))
print("  other options: 0.68 (1 sigma), 0.997 (3 sigma), 0.475 (one side only)")

print("Q6: z-scores of the two exams")
za, zb = (78 - 70) / 4, (85 - 75) / 10
print("  A: z = %.1f, B: z = %.1f -&gt; A is relatively better" % (za, zb))</code></pre>
<div class="out">Q1: bag N(25.0, sd 0.4), P(24.2 &lt; X &lt; 25.6)
  z = -2.00, 1.50 -&gt; 0.9332 - 0.0228 = 0.9104
  distractors: outside 0.0896 | wrong lower z=-1.5: 0.8664 | Phi(2) - Phi(1.5): 0.0440
Q2: N(40, sd 5), value exceeded by 90 percent
  z = -1.28 -&gt; x = 33.6
  distractors: upper 10 percent 46.4 | z=-0.1: 39.5 | one sigma below: 35.0
Q3: N(20, sd 4), P(16 &lt; X &lt; 26)
  z = -1.00, 1.50 -&gt; 0.9332 - 0.1587 = 0.7745
  distractors: forgot lower 0.9332 | wrong sign 0.0919 | complement 0.2255
Q4: X ~ N(mu, 16), P(X &lt; 50) = 0.0668, find mu
  z = -1.50, sigma = 4 -&gt; mu = 50 - (-1.50)(4) = 56.0
  distractors: sign 44.0 | sigma = 16: 74.0 | mu = 50 itself
Q5: N(900, 50), P(800 &lt; X &lt; 1000) by 68-95-99.7
  800 = mu - 2 sigma, 1000 = mu + 2 sigma -&gt; about 0.95 (exact 0.9545)
  other options: 0.68 (1 sigma), 0.997 (3 sigma), 0.475 (one side only)
Q6: z-scores of the two exams
  A: z = 2.0, B: z = 1.0 -&gt; A is relatively better</div>
<p><strong>Câu 1.</strong> Khối lượng một túi gạo ~ chuẩn, trung bình 25.0 kg, độ lệch chuẩn 0.4 kg. P(24.2 &lt; X &lt; 25.6) = ?<br>
A. 0.0896 &nbsp; B. 0.9104 &nbsp; C. 0.8664 &nbsp; D. 0.0440<br>
<strong>Đáp án B.</strong> z = −2.00 và 1.50 → 0.9332 − 0.0228 = 0.9104. A là phần "ngoài" (1 − 0.9104): hấp dẫn nếu quên rằng đề hỏi phần giữa. C lấy cùng |z| = 1.5 cho cả hai biên, D tra hai z dương (bỏ dấu âm của −2.00) rồi trừ nhau.</p>
<p><strong>Câu 2.</strong> Thời gian đi từ ký túc xá tới giảng đường ~ N(40, 5²) (phút). Giá trị mà 90% chuyến đi vượt quá (tức 90% chuyến đi dài hơn nó) là:<br>
A. 46.4 &nbsp; B. 39.5 &nbsp; C. 33.6 &nbsp; D. 35.0<br>
<strong>Đáp án C.</strong> "exceeded by 90%" ⇒ 10% nằm dưới ⇒ z = −1.28 ⇒ x = 40 − 6.4 = 33.6. A (46.4) là top 10% — nhầm phía. B dùng z = −0.1 (đưa xác suất 0.10 thẳng vào z). D lấy "một σ dưới tâm".</p>
<p><strong>Câu 3.</strong> Đường kính chi tiết ~ chuẩn, trung bình 20, độ lệch chuẩn 4. P(16 &lt; X &lt; 26) = ?<br>
A. 0.7745 &nbsp; B. 0.9332 &nbsp; C. 0.0919 &nbsp; D. 0.2255<br>
<strong>Đáp án A.</strong> z = −1.00 và 1.50 → 0.9332 − 0.1587 = 0.7745. B quên trừ phần bên trái 16; C đổi dấu z thấp thành +1.0; D là phần bù.</p>
<p><strong>Câu 4.</strong> X ~ N(μ, 16). Biết P(X &lt; 50) = 0.0668. Tìm μ.<br>
A. 44 &nbsp; B. 74 &nbsp; C. 56 &nbsp; D. 50<br>
<strong>Đáp án C.</strong> σ² = 16 ⇒ σ = 4; Φ(z) = 0.0668 ⇒ z = −1.50; 50 = μ − 1.5 × 4 ⇒ μ = 56. A đổi dấu (μ phải LỚN hơn 50 vì xác suất bên trái 50 rất nhỏ). B dùng σ = 16 (nhầm phương sai). D coi 50 là trung bình.</p>
<p><strong>Câu 5.</strong> Tuổi thọ một loại pin ~ chuẩn, trung bình 900 giờ, độ lệch chuẩn 50 giờ. Theo quy tắc 68–95–99.7, tỉ lệ pin có tuổi thọ từ 800 đến 1000 giờ xấp xỉ:<br>
A. 0.68 &nbsp; B. 0.95 &nbsp; C. 0.997 &nbsp; D. 0.475<br>
<strong>Đáp án B.</strong> 800 = μ − 2σ và 1000 = μ + 2σ ⇒ ≈ 0.95 (chính xác 0.9545). A là ±1σ, C là ±3σ, D chỉ là một nửa (một phía).</p>
<p><strong>Câu 6.</strong> Nam được 78 điểm bài kiểm tra A (trung bình 70, độ lệch chuẩn 4) và 85 điểm bài B (trung bình 75, độ lệch chuẩn 10). Nhận xét đúng:<br>
A. Bài B tốt hơn vì 85 &gt; 78 &nbsp; B. Bài A tốt hơn tương đối: z = 2.0 so với z = 1.0 &nbsp; C. Bài B tốt hơn vì hơn trung bình 10 điểm &nbsp; D. Hai bài như nhau<br>
<strong>Đáp án B.</strong> So sánh bằng z: A lệch +2σ, B lệch +1σ. A và C dùng điểm thô và khoảng cách thô, bỏ qua σ.</p>
<p><strong>(c) Mẹo làm nhanh và tự kiểm.</strong> (1) Luôn vẽ chuông, gạch phần đề hỏi. (2) Xác suất ∈ [0, 1]; phía phải của điểm trên trung bình luôn &lt; 0.5. (3) Ước lượng bằng quy tắc 68–95–99.7: z = 1 ⇒ đuôi ≈ 0.16, z = 2 ⇒ đuôi ≈ 0.025 — nếu bảng cho khác xa thì nhìn nhầm hàng. (4) Phép tính ngược: nếu p &gt; 0.5 thì x &gt; μ, ngược lại thì x &lt; μ. (5) Đề cho sẵn các giá trị Φ: chỉ dùng các số ấy, đừng lấy từ máy tính, và ghép đáp số theo cách tra bảng. (6) Chỉ chọn "None of the other choices is correct" sau khi tính lại.</p>
<p><strong>(d) Bẫy hay sai:</strong> σ² thay σ; thiếu "1 −" ở phía phải; chọn phía sai khi đề nói "exceeded by"; tra z âm như z dương; dừng ở z mà quên đổi về x trong bài ngược; làm tròn z còn 1 chữ số.</p>

<h3>Ở công ty làm thế nào</h3>
<p><strong>Kiểm soát chất lượng.</strong> Nhà máy đo chiều dài chi tiết, tính trung bình và σ, vẽ biểu đồ kiểm soát; "ngoài μ ± 3σ" (xác suất chừng 0.27%) là tín hiệu máy có chuyện. Bài toán ví dụ 4 chính là phép tính "tỉ lệ phế phẩm" đó, thường làm bằng Excel <code>NORM.DIST</code>.</p>
<p><strong>Thời gian phản hồi API (số giả định).</strong> Với cuongthai.com, ta đo thời gian xử lý một request: giả sử trung bình 166 ms, σ ≈ 89 ms (số giả định). Nếu tưởng nó chuẩn và tính p95 = μ + 1.645σ ≈ 314 ms, bạn sẽ báo thấp hơn thực tế 334 ms. Lý do: độ trễ thường lệch phải (đuôi dài), không đối xứng như chuông. Chương trình dưới mô phỏng điều đó bằng phân phối lognormal có seed cố định; cùng đó là demo "góc kẻ xấu": kẻ tấn công cố tình làm bẩn dữ liệu log để nâng σ lên, khiến điểm z của đợt bất thường lọt dưới ngưỡng 3 (hiện tượng masking: che khuất).</p>
<pre><code class="language-python">import random
from statistics import NormalDist, mean, stdev

random.seed(2911)
# response times (ms), skewed: lognormal, NOT normal
data = [random.lognormvariate(5.0, 0.5) for _ in range(5000)]
m, s = mean(data), stdev(data)
data_sorted = sorted(data)
print("mean = %.1f ms, sd = %.1f ms, median = %.1f ms" % (m, s, data_sorted[2500]))
print("p95 if we assume normal: mean + 1.645 sd = %.1f ms" % (m + 1.645 * s))
print("p95 really observed:                    %.1f ms" % data_sorted[int(0.95 * 5000)])
print("share of requests above mean + 3 sd: %.4f (normal would give %.4f)" % (sum(1 for x in data if x &gt; m + 3 * s) / 5000, 1 - NormalDist().cdf(3)))
print()
# masking: an attacker floods the log with slow values; z-scores computed on the polluted data
clean = [random.gauss(200, 20) for _ in range(500)]
polluted = clean + [900] * 100
for name, d in (("clean", clean), ("polluted", polluted)):
    mm, ss = mean(d), stdev(d)
    print("%-9s mean = %.1f, sd = %.1f, z of 900 ms = %.2f -&gt; flagged: %s" % (name, mm, ss, (900 - mm) / ss, (900 - mm) / ss &gt; 3))</code></pre>
<div class="out">mean = 166.4 ms, sd = 89.5 ms, median = 147.2 ms
p95 if we assume normal: mean + 1.645 sd = 313.7 ms
p95 really observed:                    333.9 ms
share of requests above mean + 3 sd: 0.0138 (normal would give 0.0013)

clean     mean = 198.7, sd = 20.1, z of 900 ms = 34.94 -&gt; flagged: True
polluted  mean = 315.6, sd = 262.2, z of 900 ms = 2.23 -&gt; flagged: False</div>
<p>Bài học thực chiến: (1) dùng phân vị thực nghiệm (percentile của dữ liệu) cho độ trễ, đừng giả định chuẩn khi đuôi dài; (2) nếu dùng z-score để phát hiện bất thường, tính trung bình và σ bằng thống kê chịu được ngoại lệ (median, MAD — xem khoá thống kê cho khoa học dữ liệu, <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-2-2-phan-phoi-ngoai-le">bài 2.2</a>); (3) phân phối chuẩn thực sự đúng cho những thứ là "tổng của nhiều tác động nhỏ" như sai số đo (xem ★ bên dưới).</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Giải thích z-score cho người không học thống kê."</strong> — "Nó cho biết một giá trị cách trung bình bao nhiêu độ lệch chuẩn. z = 2 là cao hơn trung bình hai bước, mà một bước là độ rộng điển hình của dữ liệu. Nhờ vậy so sánh được hai thứ khác đơn vị, và tra được xác suất."</li>
<li><strong>"Tại sao thời gian phản hồi API không nên coi là phân phối chuẩn?"</strong> — "Nó không âm, lệch phải và có đuôi dài (một số request chậm bất thường), trong khi chuẩn đối xứng và cho xác suất dương ở giá trị âm. Với SLA, tôi dùng phân vị thực nghiệm p95/p99."</li>
<li><strong>"Quy tắc 3σ để cảnh báo có điểm yếu gì?"</strong> — "Dữ liệu chưa chuẩn thì ngưỡng 3σ không còn là 0.27%; và ngoại lệ làm tăng σ nên che chính nó. Tôi thay bằng median/MAD hoặc phân vị."</li>
</ul>

<h3>★ Nâng cao / ngoài giáo trình (không thi)</h3>
<p><strong>Diện tích của chuông và công thức đúng của Φ.</strong> Không có công thức đại số đóng cho Φ, nhưng có thể tính bằng hàm sai số: Φ(z) = ½ [1 + erf(z/√2)], với <code>math.erf</code> sẵn trong Python. Bảng phân phối thực chất chỉ là kết quả của tích phân số như chương trình sau (tích phân Simpson tự viết, xem bài 4.4), kèm đuôi cực xa:</p>
<pre><code class="language-python">import math
from statistics import NormalDist

def pdf(x):
    return math.exp(-x * x / 2) / math.sqrt(2 * math.pi)

def simpson(f, a, b, n=2000):
    h = (b - a) / n
    s = f(a) + f(b)
    for i in range(1, n):
        s += (4 if i % 2 else 2) * f(a + i * h)
    return s * h / 3

print("area of the whole bell (-8, 8): %.6f" % simpson(pdf, -8, 8))
print("Phi(1.96) by Simpson from -8:  %.6f" % simpson(pdf, -8, 1.96))
print("Phi(1.96) library:             %.6f" % NormalDist().cdf(1.96))
for z in (1.0, 1.96, -1.5):
    print("z = %5.2f   0.5*(1+erf(z/sqrt2)) = %.6f" % (z, 0.5 * (1 + math.erf(z / math.sqrt(2)))))
print()
print("Beyond k sigma (two tails), as 1 in N:")
for k in (3, 4, 5, 6):
    p = 2 * (1 - NormalDist().cdf(k))
    print("k = %d   probability %.2e   about 1 in %d" % (k, p, round(1 / p)))</code></pre>
<div class="out">area of the whole bell (-8, 8): 1.000000
Phi(1.96) by Simpson from -8:  0.975002
Phi(1.96) library:             0.975002
z =  1.00   0.5*(1+erf(z/sqrt2)) = 0.841345
z =  1.96   0.5*(1+erf(z/sqrt2)) = 0.975002
z = -1.50   0.5*(1+erf(z/sqrt2)) = 0.066807

Beyond k sigma (two tails), as 1 in N:
k = 3   probability 2.70e-03   about 1 in 370
k = 4   probability 6.33e-05   about 1 in 15787
k = 5   probability 5.73e-07   about 1 in 1744278
k = 6   probability 1.97e-09   about 1 in 506797317</div>
<p>Đuôi giảm rất nhanh: sự kiện lệch ≥ 6σ chỉ xảy ra chừng một lần trong năm trăm triệu quan sát nếu thật sự chuẩn — nếu một hệ thống cảnh báo 6σ nổ liên tục thì dữ liệu KHÔNG chuẩn (đuôi dày hơn).</p>
<p><strong>Lịch sử và vì sao chuẩn ở khắp nơi.</strong> Abraham de Moivre năm 1733 dùng đường cong này để xấp xỉ nhị thức khi n lớn (chính là nội dung <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-8-xap-xi-chuan-di-sau">bài 4.8</a>); Gauss năm 1809 dùng nó mô tả sai số đo khi trình bày bình phương tối thiểu, nên còn gọi là phân phối Gauss. Lý do nó xuất hiện khắp nơi là định lý giới hạn trung tâm (Chương 6): tổng/trung bình của nhiều thành phần độc lập có xu hướng hình chuông. Muốn học bằng mô phỏng: khoá thống kê cho khoa học dữ liệu <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-2-clt">bài 4.2 (CLT)</a>; phân phối chuẩn nhiều chiều trong ML: <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-8-5-phan-phoi">Math for ML bài 8.5</a>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Thời gian đi từ ký túc xá tới giảng đường ~ chuẩn, trung bình 12 phút, độ lệch chuẩn 3 phút (số giả định cho bài tập). Tính tay trên giấy: (a) P(đi quá 15 phút); (b) cần xuất phát sớm bao nhiêu phút để 95% các ngày kịp (phân vị 95); (c) P(9 &lt; X &lt; 18).</li>
<li>Vẽ chuông, gạch phần cần tính và viết z mỗi biên.</li>
<li>Chạy chương trình dưới đây và đối chiếu.</li>
<li>Đổi σ thành 4 và dự đoán trước: (a) tăng hay giảm? Sau đó sửa mã kiểm tra.</li>
</ol>
<p><strong>Đạt khi:</strong> tính tay ra (a) 0.1587, (b) 16.935 phút (≈ 16.94), (c) 0.8185 — trùng output bên dưới (Python chính xác cho (c) là 0.8186, lệch do làm tròn bảng), và dự đoán đúng: σ tăng thì (a) tăng.</p></div>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
def phi(z):
    return round(Z.cdf(round(z, 2)), 4)

mu, sigma = 12, 3
X = NormalDist(mu, sigma)
z = (15 - mu) / sigma
print("(a) P(X &gt; 15): z = %.2f, P = 1 - %.4f = %.4f" % (z, phi(z), 1 - phi(z)))
print("(b) leave early enough that 95%% arrive on time: x = %d + 1.645 * %d = %.3f minutes" % (mu, sigma, mu + 1.645 * sigma))
za, zb = (9 - mu) / sigma, (18 - mu) / sigma
print("(c) P(9 &lt; X &lt; 18): z = %.2f, %.2f -&gt; %.4f - %.4f = %.4f" % (za, zb, phi(zb), phi(za), phi(zb) - phi(za)))
print("exact: (a) %.4f  (b) %.3f  (c) %.4f" % (1 - X.cdf(15), X.inv_cdf(0.95), X.cdf(18) - X.cdf(9)))</code></pre>
<div class="out">(a) P(X &gt; 15): z = 1.00, P = 1 - 0.8413 = 0.1587
(b) leave early enough that 95% arrive on time: x = 12 + 1.645 * 3 = 16.935 minutes
(c) P(9 &lt; X &lt; 18): z = -1.00, 2.00 -&gt; 0.9772 - 0.1587 = 0.8185
exact: (a) 0.1587  (b) 16.935  (c) 0.8186</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">normal distribution (phân phối chuẩn)</span><span class="v">phân phối hình chuông đối xứng, xác định bởi μ và σ.</span></div>
<div class="kv"><span class="k">standard normal (chuẩn tắc)</span><span class="v">Z ~ N(0, 1); bảng Φ chỉ tính sẵn cho chuông này.</span></div>
<div class="kv"><span class="k">standardise / z-score (chuẩn hoá / điểm z)</span><span class="v">z = (x − μ)/σ: số độ lệch chuẩn tính từ tâm.</span></div>
<div class="kv"><span class="k">cumulative probability Φ(z) (xác suất tích luỹ)</span><span class="v">P(Z ≤ z): diện tích bên trái z.</span></div>
<div class="kv"><span class="k">percentile / quantile (phân vị)</span><span class="v">giá trị x mà P(X ≤ x) = p cho trước; tính bằng x = μ + Φ<sup>−1</sup>(p)σ.</span></div>
<div class="kv"><span class="k">empirical rule (quy tắc 68–95–99.7)</span><span class="v">±1σ, ±2σ, ±3σ chứa khoảng 68%, 95%, 99.7%.</span></div>
<div class="kv"><span class="k">symmetry (đối xứng)</span><span class="v">Φ(−z) = 1 − Φ(z): hai đuôi bằng nhau.</span></div>
<div class="kv"><span class="k">tail (đuôi)</span><span class="v">phần diện tích ở hai đầu chuông, xa tâm.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>X ~ N(μ, σ²): chuông đối xứng quanh μ; μ trượt chuông, σ bóp/phình chuông; Montgomery viết phương sai σ² trong ngoặc, còn Python/Excel nhận σ.</li>
<li>Quy tắc 68–95–99.7 (chính xác 0.6827, 0.9545, 0.9973): đếm "số σ", đúng cho mọi μ, σ — dùng để tự kiểm đáp số.</li>
<li>Chuẩn hoá z = (x − μ)/σ đưa mọi bài về bảng Φ(z) = P(Z ≤ z); x = μ + zσ là chiều ngược lại.</li>
<li>Xuôi: P(X &lt; a) = Φ(z); P(X &gt; a) = 1 − Φ(z); P(a &lt; X &lt; b) = Φ(z<sub>b</sub>) − Φ(z<sub>a</sub>); Φ(−z) = 1 − Φ(z).</li>
<li>Ngược: đổi đề về diện tích bên TRÁI p, tìm z trong thân bảng, x = μ + zσ; "exceeded by 90%" nghĩa là p = 0.10.</li>
<li>Đề dùng số trong bảng nên đáp số có thể lệch chữ số cuối so với máy tính do làm tròn z; luôn dùng giá trị đề cho và tự kiểm bằng ước lượng độ lớn, Excel <code>NORM.DIST/NORM.INV</code> hoặc <code>NormalDist</code>.</li>
</ul>
<a class="link-card" href="/exam?course=MAS291" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAS291</span><span class="lc-sub">Luyện đề trắc nghiệm kiểu PT/FE với các câu phân phối chuẩn thật.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Python docs — statistics (NormalDist)</span><span class="lc-sub">Mô tả cdf, inv_cdf, pdf, zscore của lớp NormalDist dùng trong bài.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/68%E2%80%9395%E2%80%9399.7_rule" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Wikipedia — 68–95–99.7 rule</span><span class="lc-sub">Quy tắc thực nghiệm, bảng giá trị và các ví dụ để đọc thêm.</span></span>
</a>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-8-xap-xi-chuan-di-sau">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Bài 4.8 — Xấp xỉ chuẩn</span><span class="lc-sub">Dùng đúng kỹ thuật tra bảng ở bài này để xấp xỉ nhị thức và Poisson.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.8 — Normal approximation to the binomial and Poisson, with continuity correction|||4.8 — Xấp xỉ chuẩn cho nhị thức và Poisson, có hiệu chỉnh liên tục",
      slug: "mas291-d4-8-xap-xi-chuan-di-sau",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Vì sao nhị thức và Poisson với n lớn có hình chuông, điều kiện np > 5, hiệu chỉnh liên tục ±0.5, bảng chuyển đổi P(X ≤ k), P(X < k), P(X ≥ k), P(X = k) và các bẫy trong đề thi.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 4 · Lesson 4.8 · Montgomery section 4.7 — Normal approximation to the binomial and Poisson</span>
<h2>Normal approximation: for large n, the binomial and Poisson "wear a bell-shaped coat" — but you must remember to add or subtract 0.5</h2>
<p class="lead">Computing P(X ≤ 90) for X ~ Bin(200, 0.4) with the binomial formula means adding 91 terms with huge C(200, k) values — nobody does that by hand in an exam room. This lesson answers: why the binomial (and Poisson) with many trials looks like a bell, when you may use the approximation, and <strong>why you must apply the "continuity correction" of ±0.5</strong> — exactly the spot where the distractor options in the exam aim. Afterwards you can solve every "use the normal distribution to approximate…" question by hand and check it with Python.</p>
<div class="callout ok"><strong>This corresponds to:</strong> Montgomery &amp; Runger section <strong>4.7</strong> (Normal Approximation to the Binomial and Poisson Distributions; the section title is the same in editions 5–7 — if your edition numbers it one off, search by <em>name</em>) — FLM Chapter 4 (sessions 19–26), CLO4. On this website the lesson is numbered 4.8 because web lesson 4.4 merges textbook sections 4.1–4.3. It builds on the binomial and Poisson distributions in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-5-deu-nhi-thuc">lesson 3.5</a> and <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-8-poisson">lesson 3.8</a>, and on the normal distribution, standardising and the Φ table in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-7-chuan-di-sau">lesson 4.7</a> (read it first). The older video lesson <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-xap-xi-chuan">4.3 — Normal approximation &amp; continuity correction</a> is a summary; this lesson goes deeper. <strong>Not taught here:</strong> the exponential distribution (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-9-phan-phoi-mu">lesson 4.9</a>) and the central limit theorem for sample means (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-4-clt-di-sau">lesson 6.4</a>). The exam follows Montgomery: the condition for using the approximation is np &gt; 5 and n(1 − p) &gt; 5 (some other books demand ≥ 10 — the exam still follows Montgomery).</div>

<h3>0. Read the notation and keywords before the lesson</h3>
<div class="kv-grid">
<div class="kv"><span class="k">X ~ Bin(n, p)</span><span class="v">read "X has a binomial distribution with n trials and success probability p on each trial". X counts the successes, so it only takes the whole numbers 0, 1, …, n. Mean E(X) = np, variance V(X) = np(1 − p).</span></div>
<div class="kv"><span class="k">X ~ Poisson(λ)</span><span class="v">read "X has a Poisson distribution with mean λ" (λ is "lambda"). X counts events in a fixed interval of time or space and takes 0, 1, 2, …; E(X) = λ and V(X) = λ.</span></div>
<div class="kv"><span class="k">discrete / continuous</span><span class="v">a discrete variable takes countable values (0, 1, 2…), so P(X = k) can be &gt; 0. A continuous variable takes any value in an interval, P(X = a) is always 0, and only areas are probabilities.</span></div>
<div class="kv"><span class="k">approximate</span><span class="v">"nearly equal", never exactly equal. When the question says "use the normal distribution to approximate", you must use the approximation — do not compute the exact binomial.</span></div>
<div class="kv"><span class="k">continuity correction</span><span class="v">adding or subtracting 0.5 to k before standardising, so a discrete variable can "borrow" a continuous distribution. It is the main topic of this lesson.</span></div>
<div class="kv"><span class="k">Φ(z) (capital phi)</span><span class="v">Φ(z) = P(Z ≤ z) for Z ~ N(0, 1): the area to the left of z, exactly the number printed in the table (see lesson 4.7).</span></div>
<div class="kv"><span class="k">√ (square root)</span><span class="v">√(np(1 − p)) is read "square root of n times p times one-minus-p"; it is the standard deviation σ of the binomial. The variance is np(1 − p), WITHOUT the root.</span></div>
</div>
<p><strong>Keywords in the exam question that signal this type — and how to turn them into symbols:</strong></p>
<table>
<thead><tr><th>Keyword in the question</th><th>Meaning</th><th>Write it as</th></tr></thead>
<tbody>
<tr><td>"use the normal distribution to approximate"</td><td>use the normal distribution as an approximation</td><td>check np and n(1 − p), then use this lesson</td></tr>
<tr><td>"at most k", "no more than k", "k or fewer"</td><td>k or smaller</td><td>P(X ≤ k)</td></tr>
<tr><td>"fewer than k", "less than k"</td><td>smaller than k (k excluded)</td><td>P(X &lt; k) = P(X ≤ k − 1)</td></tr>
<tr><td>"at least k", "k or more", "no fewer than k"</td><td>k or larger</td><td>P(X ≥ k)</td></tr>
<tr><td>"more than k", "greater than k", "exceeds k"</td><td>larger than k (k excluded)</td><td>P(X &gt; k) = P(X ≥ k + 1)</td></tr>
<tr><td>"exactly k", "equal to k"</td><td>equal to k</td><td>P(X = k)</td></tr>
<tr><td>"greater than a and smaller than b"</td><td>between a and b, both ends EXCLUDED</td><td>P(a &lt; X &lt; b) = P(a + 1 ≤ X ≤ b − 1)</td></tr>
<tr><td>"Let P(Z ≤ 1.5) = 0.9332 …"</td><td>the exam supplies table values</td><td>use exactly those numbers, not calculator values</td></tr>
<tr><td>"None of the other choices is correct"</td><td>no listed option is right</td><td>choose it only after recomputing twice and still not matching</td></tr>
</tbody>
</table>

<h3>1. Why the binomial with large n looks like a bell</h3>
<p><strong>The idea.</strong> A binomial variable X ~ Bin(n, p) is just the <em>sum</em> of n small independent trials: X = X<sub>1</sub> + X<sub>2</sub> + … + X<sub>n</sub>, where X<sub>i</sub> equals 1 if trial i succeeds and 0 if it fails (see lesson 3.5). When you add many small independent pieces, the "pushes up" and "pushes down" cancel out nearly everywhere, so the total often lands near the middle and rarely far away — that is the bell shape. Picture a Galton board: each ball passes many rows of pins, each row nudges it left or right; the final position is the sum of the nudges, and thousands of balls pile up in a bell-shaped hill.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Many Bernoulli trials</span><span class="lz-v">each one can only be 0 or 1 — a "two-bar" shape, nothing like a bell</span></div>
<div class="lz-layer"><span class="lz-k">Add n of them: X = X<sub>1</sub> + … + X<sub>n</sub></span><span class="lz-v">the centre sits at np, the width is about √(np(1 − p)) — the larger n is, the smoother the hill</span></div>
<div class="lz-layer"><span class="lz-k">Normal distribution N(np, np(1 − p))</span><span class="lz-v">same centre, same width as the binomial — used as a "coat" so areas can be found from the Φ table</span></div>
</div>
<p>History: Abraham de Moivre showed in 1733 that the binomial with large n approaches a bell-shaped curve (the result later called the de Moivre–Laplace theorem; Laplace extended it). Run the program below (save it as <code>bell.py</code>, run <code>python3 bell.py</code> on Mac or <code>py bell.py</code> on Windows): it prints P(X = k) and draws bars of # characters for three binomials.</p>
<pre><code class="language-python">import math

def pmf(n, p, k):
    return math.comb(n, k) * p ** k * (1 - p) ** (n - k)

for n, p, kmax in [(10, 0.5, 10), (10, 0.1, 10), (100, 0.1, 22)]:
    mu = n * p
    sd = math.sqrt(n * p * (1 - p))
    skew = (1 - 2 * p) / sd
    print("X ~ Bin(n=%d, p=%s): mean np = %.1f, sd = %.3f, skewness = %.3f" % (n, p, mu, sd, skew))
    for k in range(0, kmax + 1):
        print("%3d %.4f %s" % (k, pmf(n, p, k), "#" * round(pmf(n, p, k) * 100)))
    print()</code></pre>
<div class="out">X ~ Bin(n=10, p=0.5): mean np = 5.0, sd = 1.581, skewness = 0.000
  0 0.0010 
  1 0.0098 #
  2 0.0439 ####
  3 0.1172 ############
  4 0.2051 #####################
  5 0.2461 #########################
  6 0.2051 #####################
  7 0.1172 ############
  8 0.0439 ####
  9 0.0098 #
 10 0.0010 

X ~ Bin(n=10, p=0.1): mean np = 1.0, sd = 0.949, skewness = 0.843
  0 0.3487 ###################################
  1 0.3874 #######################################
  2 0.1937 ###################
  3 0.0574 ######
  4 0.0112 #
  5 0.0015 
  6 0.0001 
  7 0.0000 
  8 0.0000 
  9 0.0000 
 10 0.0000 

X ~ Bin(n=100, p=0.1): mean np = 10.0, sd = 3.000, skewness = 0.267
  0 0.0000 
  1 0.0003 
  2 0.0016 
  3 0.0059 #
  4 0.0159 ##
  5 0.0339 ###
  6 0.0596 ######
  7 0.0889 #########
  8 0.1148 ###########
  9 0.1304 #############
 10 0.1319 #############
 11 0.1199 ############
 12 0.0988 ##########
 13 0.0743 #######
 14 0.0513 #####
 15 0.0327 ###
 16 0.0193 ##
 17 0.0106 #
 18 0.0054 #
 19 0.0026 
 20 0.0012 
 21 0.0005 
 22 0.0002 </div>
<p>Reading the output: (1) Bin(10, 0.5) is symmetric, its skewness (a number measuring how "lopsided" the shape is) is 0 — already close to a bell even though n is only 10. (2) Bin(10, 0.1) is very lopsided: the tallest bars are at k = 0 and k = 1, the tail stretches to the right, skewness 0.843 — nobody would call it a bell; here np = 1, far below 5. (3) Bin(100, 0.1) has np = 10, the peak at k = 10 (0.1319), almost perfectly symmetric, skewness down to 0.267. Lesson: it is not just n that must be large but <em>np</em> and <em>n(1 − p)</em> — the bell needs room on both sides between the centre and the borders 0 and n.</p>
<table>
<thead><tr><th>What if…</th><th>How the binomial shape changes</th><th>Everyday picture</th></tr></thead>
<tbody>
<tr><td>n grows, p fixed</td><td>the centre np slides right, the hill widens (about √n) but gets smoother and more symmetric</td><td>the more visitors a web page gets, the more the number of "buy" clicks forms a bell around its mean</td></tr>
<tr><td>p = 0.5</td><td>perfectly symmetric, the best fit for a bell</td><td>flipping a fair coin</td></tr>
<tr><td>p near 0 (or near 1) with moderate n</td><td>lopsided, piled against the border 0 (or n)</td><td>a tiny defect rate: most batches have 0–2 defective items</td></tr>
<tr><td>p lopsided but n large enough (np &gt; 5 and n(1 − p) &gt; 5)</td><td>still a bell, slightly skewed</td><td>200 requests, each failing with probability 0.1 (example): the number of failures sits around 20</td></tr>
</tbody>
</table>

<h3>2. The approximation formula and when you may use it</h3>
<p>All we need is to combine two facts we already have: the binomial has mean np and variance np(1 − p) (lesson 3.5); standardising is z = (x − μ)/σ (lesson 4.7). Build a bell with the same centre and the same width, then standardise.</p>
<div class="formula"><span class="lbl">Normal approximation to the binomial (Montgomery 4.7)</span>If X ~ Bin(n, p) then Z = (X − np) / √(np(1 − p)) is approximately N(0, 1)<br>Condition: np &gt; 5 and n(1 − p) &gt; 5</div>
<ul>
<li>X: the number of successes (a whole number from 0 to n); n: number of trials; p: success probability per trial.</li>
<li>np: the centre of the bell (mean μ); np(1 − p): the variance σ²; √(np(1 − p)): the standard deviation σ — remember the root.</li>
<li>Z: the standardised variable, looked up in the Φ table as in lesson 4.7. "Approximately" means close, never exact.</li>
<li>The condition is a <em>rule of thumb</em>, not a theorem: Montgomery uses np &gt; 5 and n(1 − p) &gt; 5, and BOTH must hold. You must NOT use it when either fails (for example n = 50, p = 0.04: np = 2).</li>
</ul>
<p>Why both conditions? np is the "room" between the centre and the border 0; n(1 − p) is the room between the centre and the border n. A bell spreads a few σ on each side; if the centre is too close to a border, the bell is cut off and the binomial piles up there, lopsided (like Bin(10, 0.1) above). The next program checks 7 pairs (n, p): the last column is the largest error |exact P(X ≤ k) − corrected approximation| over all k.</p>
<pre><code class="language-python">import math
from statistics import NormalDist

def pmf(n, p, k):
    return math.comb(n, k) * p ** k * (1 - p) ** (n - k)

print("   n     p    np  n(1-p)  np&gt;5 and n(1-p)&gt;5?  max |exact - normal(corrected)|")
for n, p in [(20, 0.5), (30, 0.15), (60, 0.12), (100, 0.04), (200, 0.4), (400, 0.05), (50, 0.04)]:
    mu, sd = n * p, math.sqrt(n * p * (1 - p))
    ok = (n * p &gt; 5) and (n * (1 - p) &gt; 5)
    Z = NormalDist(mu, sd)
    cum, worst = 0.0, 0.0
    for k in range(0, n + 1):
        cum += pmf(n, p, k)
        worst = max(worst, abs(cum - Z.cdf(k + 0.5)))
    print("%4d %5.2f %5.1f %7.1f  %-20s %.4f" % (n, p, mu, n * (1 - p), "YES" if ok else "no", worst))</code></pre>
<div class="out">   n     p    np  n(1-p)  np&gt;5 and n(1-p)&gt;5?  max |exact - normal(corrected)|
  20  0.50  10.0    10.0  YES                  0.0014
  30  0.15   4.5    25.5  no                   0.0245
  60  0.12   7.2    52.8  YES                  0.0197
 100  0.04   4.0    96.0  no                   0.0302
 200  0.40  80.0   120.0  YES                  0.0019
 400  0.05  20.0   380.0  YES                  0.0136
  50  0.04   2.0    48.0  no                   0.0414</div>
<p>The pairs that satisfy the condition — (20, 0.5), (60, 0.12), (200, 0.4), (400, 0.05) — have a largest error between 0.0014 and 0.0197; the three pairs that fail — (30, 0.15), (100, 0.04), (50, 0.04) — err by 0.0245 to 0.0414. The error grows smoothly as np shrinks (np = 7.2, 4.5, 4.0 give 0.0197, 0.0245, 0.0302), so the threshold is soft, not a cliff; but in the exam follow it: np &gt; 5 and n(1 − p) &gt; 5.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting the square root, or using np instead of np(1 − p).</strong> With n = 200, p = 0.1: variance = 200 × 0.1 × 0.9 = 18, standard deviation = √18 ≈ 4.2426. Many students divide by 18 (forgetting the root) or by np = 20 (forgetting the (1 − p)); both give a wrong z and are ready-made among the distractor options. How to avoid it: the first line of your solution always reads "μ = np = …; σ² = np(1 − p) = …; σ = √… = …".</p></div>

<h3>3. The continuity correction: why ±0.5, and the conversion table</h3>
<p><strong>The problem.</strong> A binomial X only takes whole numbers, so P(X = k) can be positive, while the bell (a continuous variable) has P(Z = a) = 0 for every a. If you plug k straight into the z formula, "P(X = 35)" becomes 0 and "P(X &lt; 35)" becomes equal to "P(X ≤ 35)" — absurd, because for the binomial those two differ by exactly P(X = 35).</p>
<p><strong>The right way to think: draw the bar chart.</strong> The binomial histogram consists of bars 1 unit wide. The bar for the value k stretches from k − 0.5 to k + 0.5 (centred on k), and its area equals height × 1 = P(X = k). So:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Bar k = an area</span><span class="lz-d">P(X = k) is the area of the bar from k − 0.5 to k + 0.5, exactly 1 wide.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Add the bars</span><span class="lz-d">P(X ≤ k) is the sum of the bars 0, 1, …, k; the right edge of the last bar is at k + 0.5.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Take the bell's area</span><span class="lz-d">The area under the bell up to exactly the edge k + 0.5 is about the sum of those bars; it equals Φ((k + 0.5 − μ)/σ).</span></div>
</div>
<p>If you use k instead of k + 0.5, you stop in the middle of a bar: you lose half of the last bar. That is why an uncorrected P(X ≤ k) is always <em>too low</em> by half a bar (you will see 0.8624 versus the exact 0.8839 in the example below).</p>
<div class="formula"><span class="lbl">Continuity correction (Montgomery 4.7), with Z ~ N(0, 1), μ = np, σ = √(np(1 − p))</span>P(X ≤ k) ≈ Φ((k + 0.5 − μ) / σ)<br>P(X ≥ k) ≈ 1 − Φ((k − 0.5 − μ) / σ)<br>P(X = k) ≈ Φ((k + 0.5 − μ) / σ) − Φ((k − 0.5 − μ) / σ)</div>
<p><strong>The full conversion table</strong> (k, a, b are whole numbers). Memory rule: <em>first turn every &lt; and &gt; into ≤ and ≥ by ±1</em>; then "≤ k" uses k + 0.5 and "≥ k" uses k − 0.5 — always widen towards the side that <em>includes</em> the boundary bar.</p>
<table>
<thead><tr><th>Event (discrete)</th><th>Rewrite with ≤ / ≥</th><th>Corrected approximation</th></tr></thead>
<tbody>
<tr><td>P(X ≤ k)</td><td>unchanged</td><td>Φ((k + 0.5 − μ)/σ)</td></tr>
<tr><td>P(X &lt; k)</td><td>P(X ≤ k − 1)</td><td>Φ((k − 0.5 − μ)/σ)</td></tr>
<tr><td>P(X ≥ k)</td><td>unchanged</td><td>1 − Φ((k − 0.5 − μ)/σ)</td></tr>
<tr><td>P(X &gt; k)</td><td>P(X ≥ k + 1)</td><td>1 − Φ((k + 0.5 − μ)/σ)</td></tr>
<tr><td>P(X = k)</td><td>P(k ≤ X ≤ k)</td><td>Φ((k + 0.5 − μ)/σ) − Φ((k − 0.5 − μ)/σ)</td></tr>
<tr><td>P(a ≤ X ≤ b)</td><td>unchanged</td><td>Φ((b + 0.5 − μ)/σ) − Φ((a − 0.5 − μ)/σ)</td></tr>
<tr><td>P(a &lt; X &lt; b)</td><td>P(a + 1 ≤ X ≤ b − 1)</td><td>Φ((b − 0.5 − μ)/σ) − Φ((a + 0.5 − μ)/σ)</td></tr>
</tbody>
</table>
<p>The next program checks the first five rows for X ~ Bin(100, 0.3), k = 35: the exact answer, the corrected and the uncorrected approximation side by side.</p>
<pre><code class="language-python">import math
from statistics import NormalDist

def pmf(n, p, k):
    return math.comb(n, k) * p ** k * (1 - p) ** (n - k)

n, p, k = 100, 0.3, 35
mu = n * p
sd = math.sqrt(n * p * (1 - p))
N = NormalDist(mu, sd)
print("X ~ Bin(%d, %s): mean %.0f, sd %.4f, k = %d" % (n, p, mu, sd, k))
rows = [
    ("P(X &lt;= k)", sum(pmf(n, p, j) for j in range(0, k + 1)), N.cdf(k + 0.5), N.cdf(k)),
    ("P(X &lt;  k)", sum(pmf(n, p, j) for j in range(0, k)), N.cdf(k - 0.5), N.cdf(k)),
    ("P(X &gt;= k)", sum(pmf(n, p, j) for j in range(k, n + 1)), 1 - N.cdf(k - 0.5), 1 - N.cdf(k)),
    ("P(X &gt;  k)", sum(pmf(n, p, j) for j in range(k + 1, n + 1)), 1 - N.cdf(k + 0.5), 1 - N.cdf(k)),
    ("P(X =  k)", pmf(n, p, k), N.cdf(k + 0.5) - N.cdf(k - 0.5), 0.0),
]
print("event       exact    corrected  uncorrected")
for name, ex, cc, nc in rows:
    print("%s  %.4f   %.4f     %.4f" % (name, ex, cc, nc))</code></pre>
<div class="out">X ~ Bin(100, 0.3): mean 30, sd 4.5826, k = 35
event       exact    corrected  uncorrected
P(X &lt;= k)  0.8839   0.8850     0.8624
P(X &lt;  k)  0.8371   0.8369     0.8624
P(X &gt;= k)  0.1629   0.1631     0.1376
P(X &gt;  k)  0.1161   0.1150     0.1376
P(X =  k)  0.0468   0.0480     0.0000</div>
<p>Reading the output: the "corrected" column is always very close to the "exact" one (largest gap 0.0012, in the row P(X = k)); the "uncorrected" column is far off and shows two typical failures: P(X &lt; k) and P(X ≤ k) give the same number 0.8624 (the sign is no longer distinguished), and P(X = k) = 0.0000. Those two are exactly where the exam sets its traps.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — skipping the correction, or adding 0.5 on the wrong side.</strong> For "X ≤ 25" use 25.5 (not 25 or 24.5); for "X &gt; 26" first rewrite it as X ≥ 27 and use 26.5 (not 27.5, and not 26). The no-correction and wrong-side errors produce the two most tempting distractors in the exam. How to avoid it: before looking up the table, always write "P(…) = P(a ≤ X ≤ b)" with whole numbers, only then take a − 0.5 and b + 0.5 — remember "widen outwards".</p></div>
<div class="callout warn"><strong>Quick self-check:</strong> after converting to whole numbers, the correction widens the interval by half a bar at each end that HAS an equals sign. So for "≤ k" or "≥ k", the corrected answer is always larger than the uncorrected one. If you get a smaller number, suspect at once that you added 0.5 on the wrong side.</div>

<h3>4. The normal approximation to the Poisson</h3>
<p>The Poisson counts events (requests reaching a server, error lines in a log, cars through a toll booth). When λ is large the counts are "thick" enough to form a bell: a Poisson with large λ can be viewed as a sum of many small independent Poissons (the sum of two independent Poissons is again Poisson, with the λ's added), so it is again the sum of many small pieces as in section 1. The difference from the binomial: the centre and the variance coincide — both equal λ.</p>
<div class="formula"><span class="lbl">Normal approximation to the Poisson (Montgomery 4.7)</span>If X ~ Poisson(λ) then Z = (X − λ) / √λ is approximately N(0, 1)<br>Condition: λ &gt; 5</div>
<ul>
<li>λ: the average number of events in the interval under study; E(X) = λ, V(X) = λ, so the standard deviation is √λ — not λ.</li>
<li>The ±0.5 correction works exactly as for the binomial (X also takes only whole numbers): P(X ≤ k) ≈ Φ((k + 0.5 − λ)/√λ), P(X ≥ k) ≈ 1 − Φ((k − 0.5 − λ)/√λ), and the whole conversion table in section 3 applies unchanged with μ = λ and σ = √λ.</li>
</ul>
<table>
<thead><tr><th>What if…</th><th>Result</th><th>Everyday picture</th></tr></thead>
<tbody>
<tr><td>λ changes because the interval length changes</td><td>λ is proportional to the interval length: if λ = 25 per 10 minutes then it is 50 per 20 minutes; convert λ <em>before</em> approximating</td><td>on average 25 cars through a toll booth per 10 minutes (assumed number)</td></tr>
<tr><td>λ ≤ 5 (e.g. λ = 2)</td><td>the Poisson is strongly lopsided, the bell is cut off at 0 — do NOT use the approximation, compute the Poisson directly</td><td>rare errors: on average 2 errors per hour</td></tr>
<tr><td>λ grows (e.g. 100)</td><td>an almost perfect bell; the width √λ = 10 is tiny next to the centre 100</td><td>100 requests per second</td></tr>
</tbody>
</table>
<p>A complete Poisson example (λ = 36, find P(30 ≤ X ≤ 40)) is Example 3 in the "✍ Worked examples by hand" section below.</p>

<h3>5. How good is the approximation? Exact versus approximate</h3>
<p>Two natural questions: is the correction really worth the trouble, and how does the error shrink as n grows? The next program scans every k, takes the largest error of P(X ≤ k) between the exact method and the approximation (with and without the correction), once with p = 0.3 and increasing n, once with n = 100 and decreasing p.</p>
<pre><code class="language-python">import math
from statistics import NormalDist

def worst_errors(n, p):
    mu, sd = n * p, math.sqrt(n * p * (1 - p))
    N = NormalDist(mu, sd)
    cum, w1, w0 = 0.0, 0.0, 0.0
    for k in range(0, n + 1):
        cum += math.exp(math.lgamma(n + 1) - math.lgamma(k + 1) - math.lgamma(n - k + 1) + k * math.log(p) + (n - k) * math.log(1 - p))
        w1 = max(w1, abs(cum - N.cdf(k + 0.5)))
        w0 = max(w0, abs(cum - N.cdf(k)))
    return w1, w0

print("p = 0.3: largest error of P(X &lt;= k) over all k")
print("   n    with correction   without correction")
for n in (10, 20, 50, 100, 400, 1600):
    w1, w0 = worst_errors(n, 0.3)
    print("%4d       %.4f             %.4f" % (n, w1, w0))
print()
print("n = 100: how p matters")
print("   p    np    with correction   without correction")
for p in (0.5, 0.3, 0.1, 0.05, 0.02):
    w1, w0 = worst_errors(100, p)
    print("%5.2f %5.1f      %.4f             %.4f" % (p, 100 * p, w1, w0))</code></pre>
<div class="out">p = 0.3: largest error of P(X &lt;= k) over all k
   n    with correction   without correction
  10       0.0177             0.1496
  20       0.0127             0.1080
  50       0.0081             0.0692
 100       0.0058             0.0491
 400       0.0029             0.0246
1600       0.0015             0.0123

n = 100: how p matters
   p    np    with correction   without correction
 0.50  50.0      0.0003             0.0398
 0.30  30.0      0.0058             0.0491
 0.10  10.0      0.0175             0.0832
 0.05   5.0      0.0267             0.1160
 0.02   2.0      0.0428             0.1767</div>
<p>Conclusions: (1) the correction reduces the error by at least about 4 times in every row (about 8–9 times at p = 0.3; n = 100: 0.0058 versus 0.0491); (2) when n grows 4 times, the corrected error roughly halves (0.0058 → 0.0029 → 0.0015), the 1/√n rhythm; (3) when p shrinks, np shrinks with it and the error jumps (p = 0.02, np = 2: 0.0428 even with the correction) — consistent with the condition np &gt; 5. Also, the normal approximation is usually good in the body of the bell and worse in the far tails, so do not use it to estimate extremely small probabilities.</p>
<p>Finally, a check "by eye": simulate the real binomial 20 000 times and count the frequencies (Monte Carlo — repeating a random experiment many times to see a probability; <code>random.seed(291)</code> is fixed so anyone running it gets exactly these numbers). We compare the frequencies with the exact answer and the two kinds of approximation.</p>
<pre><code class="language-python">import math
import random
from statistics import NormalDist

random.seed(291)
n, p, trials = 100, 0.3, 20000
counts = {}
for _ in range(trials):
    x = 0
    for _ in range(n):
        if random.random() &lt; p:
            x += 1
    counts[x] = counts.get(x, 0) + 1

def pmf(k):
    return math.comb(n, k) * p ** k * (1 - p) ** (n - k)

N = NormalDist(n * p, math.sqrt(n * p * (1 - p)))
ge35 = sum(c for x, c in counts.items() if x &gt;= 35) / trials
eq30 = counts.get(30, 0) / trials
print("trials = %d, each trial = %d Bernoulli(%.1f) draws" % (trials, n, p))
print("P(X &gt;= 35): simulated %.4f | exact %.4f | normal corrected %.4f | normal uncorrected %.4f"
      % (ge35, sum(pmf(k) for k in range(35, n + 1)), 1 - N.cdf(34.5), 1 - N.cdf(35)))
print("P(X = 30):  simulated %.4f | exact %.4f | normal corrected %.4f | normal uncorrected %.4f"
      % (eq30, pmf(30), N.cdf(30.5) - N.cdf(29.5), 0.0))
print("simulated mean = %.3f (theory 30), simulated sd = %.3f (theory %.3f)" % (
    sum(x * c for x, c in counts.items()) / trials,
    math.sqrt(sum((x - 30) ** 2 * c for x, c in counts.items()) / trials),
    N.stdev))</code></pre>
<div class="out">trials = 20000, each trial = 100 Bernoulli(0.3) draws
P(X &gt;= 35): simulated 0.1641 | exact 0.1629 | normal corrected 0.1631 | normal uncorrected 0.1376
P(X = 30):  simulated 0.0861 | exact 0.0868 | normal corrected 0.0869 | normal uncorrected 0.0000
simulated mean = 30.034 (theory 30), simulated sd = 4.607 (theory 4.583)</div>
<p>The simulated frequencies 0.1641 and 0.0861 are close to the exact values (0.1629 and 0.0868) and to the corrected approximation (0.1631 and 0.0869); the uncorrected approximation gives 0.1376 and 0 — visibly wrong. That is why you must remember ±0.5.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Identify</span><span class="lz-d">Bin(n, p) or Poisson(λ)? The word "approximate" means use the normal.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Check the condition</span><span class="lz-d">np &gt; 5 and n(1 − p) &gt; 5 (binomial); λ &gt; 5 (Poisson).</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Centre and width</span><span class="lz-d">μ = np, σ = √(np(1 − p)); or μ = λ, σ = √λ.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Whole numbers, ±0.5</span><span class="lz-d">Turn &lt; &gt; into ≤ ≥, then take k + 0.5 (for ≤) or k − 0.5 (for ≥).</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Standardise and look up Φ</span><span class="lz-d">z = (value − μ)/σ, round to 2 digits, read the table, combine the probabilities.</span></div>
</div>

<h3>✍ Worked examples by hand</h3>
<p><strong>Example 1 (easy: "at most").</strong> A system sends 200 independent requests; each fails with probability 0.1 (example numbers). Use the normal approximation for the probability that at most 25 requests fail.</p>
<ol>
<li>Recognise: "at most 25" means ≤ 25; X ~ Bin(n = 200, p = 0.1); "approximate" means use the normal.</li>
<li>Check the condition: np = 200 × 0.1 = 20 &gt; 5 and n(1 − p) = 180 &gt; 5 ✓.</li>
<li>μ = np = 20; σ² = np(1 − p) = 200 × 0.1 × 0.9 = 18; σ = √18 ≈ 4.2426.</li>
<li>Correction: P(X ≤ 25) → use 25 + 0.5 = 25.5.</li>
<li>z = (25.5 − 20) / 4.2426 = 1.2964 ≈ 1.30.</li>
<li>Table: Φ(1.30) = 0.9032. Result: <strong>P(X ≤ 25) ≈ 0.9032</strong>.</li>
</ol>
<p>In words: about 90% of the time, a batch of 200 requests has no more than 25 failures. Check with Python — it also prints the no-correction mistake and the exact answer:</p>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()
n, p, k = 200, 0.1, 25
mu = n * p
var = n * p * (1 - p)
sd = math.sqrt(var)
print("np = %.1f, n(1-p) = %.1f, variance = %.1f, sd = %.4f" % (mu, n * (1 - p), var, sd))
z = (k + 0.5 - mu) / sd
print("corrected:   z = (%.1f - %.1f) / %.4f = %.4f -&gt; table z = %.2f -&gt; %.4f" % (k + 0.5, mu, sd, z, round(z, 2), Z.cdf(round(z, 2))))
z0 = (k - mu) / sd
print("uncorrected: z = (%d - %.1f) / %.4f = %.4f -&gt; table z = %.2f -&gt; %.4f" % (k, mu, sd, z0, round(z0, 2), Z.cdf(round(z0, 2))))
exact = sum(math.comb(n, j) * p ** j * (1 - p) ** (n - j) for j in range(0, k + 1))
print("exact binomial P(X &lt;= %d) = %.4f" % (k, exact))
print("corrected, no table rounding = %.4f" % Z.cdf(z))</code></pre>
<div class="out">np = 20.0, n(1-p) = 180.0, variance = 18.0, sd = 4.2426
corrected:   z = (25.5 - 20.0) / 4.2426 = 1.2964 -&gt; table z = 1.30 -&gt; 0.9032
uncorrected: z = (25 - 20.0) / 4.2426 = 1.1785 -&gt; table z = 1.18 -&gt; 0.8810
exact binomial P(X &lt;= 25) = 0.8995
corrected, no table rounding = 0.9026</div>
<p>The approximation read from the table is 0.9032; without rounding z it is 0.9026 (the gap comes from rounding when reading the table; the exam will choose 0.9032 because the table only has two-digit z). The exact answer is 0.8995; with no correction 0.8810. The question says "approximate", so the answer is 0.9032.</p>

<p><strong>Example 2 (medium: "at least" and "exactly").</strong> Among 150 submissions (example numbers), each is flagged by CI with probability 0.4, independently. Use the normal approximation to find (a) the probability of at least 70 flagged submissions, (b) the probability of exactly 60 flagged submissions.</p>
<ol>
<li>Recognise: X ~ Bin(150, 0.4); np = 60 &gt; 5, n(1 − p) = 90 &gt; 5 ✓.</li>
<li>μ = 60; σ² = 150 × 0.4 × 0.6 = 36; σ = 6.</li>
<li>(a) "at least 70" means ≥ 70 → use 70 − 0.5 = 69.5; z = (69.5 − 60)/6 = 1.5833 ≈ 1.58; P = 1 − Φ(1.58) = 1 − 0.9429 = <strong>0.0571</strong>.</li>
<li>(b) "exactly 60" means X = 60 → squeeze between 59.5 and 60.5: z from (59.5 − 60)/6 = −0.0833 ≈ −0.08 to (60.5 − 60)/6 = 0.0833 ≈ 0.08; P = Φ(0.08) − Φ(−0.08) = 0.5319 − 0.4681 = <strong>0.0638</strong>.</li>
</ol>
<p>In words: about 5.7% of the time there are 70 or more flagged submissions; and only about 6.4% of the time exactly 60, even though 60 is the expected value — many other values sit close to the peak. Check:</p>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()

def pmf(n, p, k):
    return math.comb(n, k) * p ** k * (1 - p) ** (n - k)

n, p = 150, 0.4
mu = n * p
sd = math.sqrt(n * p * (1 - p))
print("np = %.0f, n(1-p) = %.0f, sd = %.4f" % (mu, n * (1 - p), sd))
k = 70
z = (k - 0.5 - mu) / sd
print("(a) P(X &gt;= %d): z = (%.1f - %.0f) / %.0f = %.4f -&gt; z = %.2f" % (k, k - 0.5, mu, sd, z, round(z, 2)))
print("    table: 1 - %.4f = %.4f" % (Z.cdf(round(z, 2)), 1 - Z.cdf(round(z, 2))))
print("    exact: %.4f" % sum(pmf(n, p, j) for j in range(k, n + 1)))
k = 60
za = (k - 0.5 - mu) / sd
zb = (k + 0.5 - mu) / sd
print("(b) P(X = %d): z from %.4f to %.4f -&gt; %.2f to %.2f" % (k, za, zb, round(za, 2), round(zb, 2)))
print("    table: %.4f - %.4f = %.4f" % (Z.cdf(round(zb, 2)), Z.cdf(round(za, 2)), Z.cdf(round(zb, 2)) - Z.cdf(round(za, 2))))
print("    exact: %.4f" % pmf(n, p, k))
print("    same z without rounding to 2 digits: %.4f" % (Z.cdf(zb) - Z.cdf(za)))
print("    without correction the width is 0, so P = 0 (nonsense)")</code></pre>
<div class="out">np = 60, n(1-p) = 90, sd = 6.0000
(a) P(X &gt;= 70): z = (69.5 - 60) / 6 = 1.5833 -&gt; z = 1.58
    table: 1 - 0.9429 = 0.0571
    exact: 0.0575
(b) P(X = 60): z from -0.0833 to 0.0833 -&gt; -0.08 to 0.08
    table: 0.5319 - 0.4681 = 0.0638
    exact: 0.0664
    same z without rounding to 2 digits: 0.0664
    without correction the width is 0, so P = 0 (nonsense)</div>
<p>(a) matches: 0.0571 versus exact 0.0575. (b) the table gives 0.0638 and the exact value is 0.0664: the gap comes from rounding z to 0.08 when reading the table; without rounding z the approximation equals 0.0664. In the exam you choose the option closest to 0.0638 (often the question supplies the Φ values).</p>

<p><strong>Example 3 (Poisson: "between … inclusive").</strong> The number of error lines in a service's log per hour has a Poisson distribution with mean 36 (example number). Use the normal approximation to find the probability that an hour has from 30 to 40 error lines (both ends included).</p>
<ol>
<li>Recognise: X ~ Poisson(36); λ = 36 &gt; 5 ✓. μ = 36; σ = √36 = 6.</li>
<li>"from 30 to 40" (both ends) → P(30 ≤ X ≤ 40) → squeeze from 29.5 to 40.5.</li>
<li>z<sub>lower</sub> = (29.5 − 36)/6 = −1.0833 ≈ −1.08; z<sub>upper</sub> = (40.5 − 36)/6 = 0.75.</li>
<li>P = Φ(0.75) − Φ(−1.08) = 0.7734 − 0.1401 = <strong>0.6333</strong>.</li>
</ol>
<p>In words: about 63% of hours have between 30 and 40 error lines. Check:</p>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()

def pois(lam, k):
    return math.exp(-lam + k * math.log(lam) - math.lgamma(k + 1))

lam = 36
sd = math.sqrt(lam)
print("lambda = %d &gt; 5 -&gt; use normal with mean %d and sd %.0f" % (lam, lam, sd))
a, b = 30, 40
za = (a - 0.5 - lam) / sd
zb = (b + 0.5 - lam) / sd
print("P(%d &lt;= X &lt;= %d): z from %.4f to %.4f -&gt; %.2f to %.2f" % (a, b, za, zb, round(za, 2), round(zb, 2)))
print("table: %.4f - %.4f = %.4f" % (Z.cdf(round(zb, 2)), Z.cdf(round(za, 2)), Z.cdf(round(zb, 2)) - Z.cdf(round(za, 2))))
print("exact Poisson: %.4f" % sum(pois(lam, k) for k in range(a, b + 1)))
print("uncorrected (%d to %d): %.4f" % (a, b, Z.cdf((b - lam) / sd) - Z.cdf((a - lam) / sd)))</code></pre>
<div class="out">lambda = 36 &gt; 5 -&gt; use normal with mean 36 and sd 6
P(30 &lt;= X &lt;= 40): z from -1.0833 to 0.7500 -&gt; -1.08 to 0.75
table: 0.7734 - 0.1401 = 0.6333
exact Poisson: 0.6392
uncorrected (30 to 40): 0.5889</div>
<p>The approximation is 0.6333, the exact Poisson answer 0.6392 (the gap comes mostly from the approximation itself: without rounding z you get 0.6340, and only about 0.0007 is due to rounding z in the table), uncorrected 0.5889 — much lower because it loses one bar at each end.</p>

<p><strong>Example 4 (hard, FE style: strict inequalities on both sides).</strong> A factory records 5% defective components (example number). 400 components are chosen at random. Use the normal approximation for the probability that the number of defective components is greater than 15 and smaller than 25.</p>
<ol>
<li>Recognise: X ~ Bin(400, 0.05); np = 20 &gt; 5; n(1 − p) = 380 &gt; 5 ✓. "greater than 15 and smaller than 25" = strict at both ends: P(15 &lt; X &lt; 25).</li>
<li>Convert to whole numbers: 15 &lt; X &lt; 25 ⇔ 16 ≤ X ≤ 24. Correction: squeeze from 15.5 to 24.5 (not 14.5 and 25.5).</li>
<li>μ = 20; σ² = 400 × 0.05 × 0.95 = 19; σ = √19 ≈ 4.3589.</li>
<li>z = (24.5 − 20)/4.3589 = 1.0324 ≈ 1.03, and the lower end is symmetric: (15.5 − 20)/4.3589 = −1.0324 ≈ −1.03.</li>
<li>P = Φ(1.03) − Φ(−1.03) = 0.8485 − 0.1515 = <strong>0.6970</strong>.</li>
</ol>
<p>In words: about 70% of the time a batch of 400 components has between 16 and 24 defective ones. Check, with two typical distractors:</p>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()

def pmf(n, p, k):
    return math.comb(n, k) * p ** k * (1 - p) ** (n - k)

n, p = 400, 0.05
mu = n * p
sd = math.sqrt(n * p * (1 - p))
print("np = %.0f, n(1-p) = %.0f, variance = %.0f, sd = %.4f" % (mu, n * (1 - p), n * p * (1 - p), sd))
print("P(15 &lt; X &lt; 25) = P(16 &lt;= X &lt;= 24)")
z = (24.5 - mu) / sd
print("z = +-(24.5 - 20) / %.4f = +-%.4f -&gt; +-%.2f" % (sd, z, round(z, 2)))
t = Z.cdf(round(z, 2))
print("table: %.4f - %.4f = %.4f" % (t, 1 - t, 2 * t - 1))
print("exact: %.4f" % sum(pmf(n, p, k) for k in range(16, 25)))
print("no correction (15 and 25): %.4f" % (Z.cdf(5 / sd) - Z.cdf(-5 / sd)))
print("wrong direction (14.5 and 25.5, i.e. 15..25 inclusive): %.4f" % (Z.cdf(5.5 / sd) - Z.cdf(-5.5 / sd)))</code></pre>
<div class="out">np = 20, n(1-p) = 380, variance = 19, sd = 4.3589
P(15 &lt; X &lt; 25) = P(16 &lt;= X &lt;= 24)
z = +-(24.5 - 20) / 4.3589 = +-1.0324 -&gt; +-1.03
table: 0.8485 - 0.1515 = 0.6970
exact: 0.6990
no correction (15 and 25): 0.7487
wrong direction (14.5 and 25.5, i.e. 15..25 inclusive): 0.7930</div>
<p>The correct answer is 0.6970 (exact 0.6990). Two tempting distractors: 0.7487 (no correction: using 15 and 25 directly) and 0.7930 (reading "greater than 15, smaller than 25" as 15 ≤ X ≤ 25 and then widening to 14.5 and 25.5). Both are wrong but look plausible because they differ only by a few percent — that is exactly the trap.</p>
<div class="callout ok"><strong>Real exam shapes (taken from PT/FE papers):</strong> the question gives a process with a defect rate of a few percent, picks a few hundred items and asks for the probability that the number of defective items is "greater than a and smaller than b" — exactly the shape of Example 4. Two other real shapes: a Poisson with a mean of about twenty and "no more than" a number just below the mean (the corrected and uncorrected answers differ), and a binomial with n of a few hundred and p = 0.4 with "less than or equal to".</div>

<h3>🐍 Check it with Python</h3>
<p>Besides the programs already run above, the following one shows the other side of the approximation: when it has to step aside. To run: save it as a <code>.py</code> file, <code>python3 name.py</code> (Mac) / <code>py name.py</code> (Windows).</p>
<p><strong>(a) When the condition FAILS — use the Poisson or the exact value, not the normal.</strong> X ~ Bin(50, 0.04) has np = 2. We compare the exact P(X ≤ k) with two approximations: Poisson(np) (a binomial with small p is close to a Poisson with λ = np) and the corrected normal.</p>
<pre><code class="language-python">import math
from statistics import NormalDist

def pmf(n, p, k):
    return math.comb(n, k) * p ** k * (1 - p) ** (n - k)

def pois(lam, k):
    return math.exp(-lam + k * math.log(lam) - math.lgamma(k + 1))

n, p = 50, 0.04
lam = n * p
N = NormalDist(lam, math.sqrt(n * p * (1 - p)))
print("X ~ Bin(%d, %s): np = %.1f (rule fails)" % (n, p, lam))
print(" k   exact  Poisson  normal(corrected)")
ce = cp = 0.0
for k in range(0, 7):
    ce += pmf(n, p, k)
    cp += pois(lam, k)
    print("%2d  %.4f  %.4f   %.4f" % (k, ce, cp, N.cdf(k + 0.5)))
print("normal gives P(X &lt;= -1) = %.4f, which should be 0" % N.cdf(-0.5))</code></pre>
<div class="out">X ~ Bin(50, 0.04): np = 2.0 (rule fails)
 k   exact  Poisson  normal(corrected)
 0  0.1299  0.1353   0.1395
 1  0.4005  0.4060   0.3591
 2  0.6767  0.6767   0.6409
 3  0.8609  0.8571   0.8605
 4  0.9510  0.9473   0.9644
 5  0.9856  0.9834   0.9942
 6  0.9964  0.9955   0.9994
normal gives P(X &lt;= -1) = 0.0356, which should be 0</div>
<p>The Poisson column hugs the exact one (0.1353 versus 0.1299, 0.4060 versus 0.4005), while the normal column is off by as much as 0.0414 (k = 1: 0.3591 versus 0.4005) and even reports "P(X ≤ −1) = 0.0356" — a positive probability for an impossible value. That is the sign of a bell cut off at the border.</p>
<p><strong>(b) Application: choosing a capacity.</strong> See "How it works at a company" below.</p>

<h3>🎯 What the exam asks</h3>
<p><strong>(a) The question types of this topic in PT/FE.</strong> The real exam gives a large number of trials n and a probability p (or a mean λ), then asks for a probability of the type "less than or equal to", "no more than", "greater than … and smaller than …". It is almost always a numeric question whose options contain the right value and the values of the familiar mistakes: (1) forgetting the correction; (2) adding 0.5 on the wrong side (especially with strict "greater than" and "less than"); (3) taking the complement 1 − P; (4) forgetting the root or using np instead of σ; (5) sometimes the option "None of the other choices". Occasionally there is a concept question: which condition allows the approximation. The question often supplies Φ values (for example "Let P(Z ≤ 1.5) = 0.9332") — use exactly those numbers.</p>
<p><strong>(b) Six multiple-choice questions in the real exam style</strong> (numbers differ from the real exam; answers checked in <code>chay/mas291-d4-8-xap-xi-chuan-di-sau/10-de.py</code>). That program prints all numbers below:</p>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()

def t(z):
    return Z.cdf(round(z, 2))

# Q1: X ~ Bin(250, 0.4), P(X &lt;= 110)
n, p = 250, 0.4
mu, sd = n * p, math.sqrt(n * p * (1 - p))
print("Q1 mu=%.0f sd=%.4f  correct %.4f | no correction %.4f | wrong sign %.4f | complement %.4f" % (
    mu, sd, t((110.5 - mu) / sd), t((110 - mu) / sd), t((109.5 - mu) / sd), 1 - t((110.5 - mu) / sd)))
# Q2: X ~ Bin(80, 0.5), P(X &gt;= 48)
n, p = 80, 0.5
mu, sd = n * p, math.sqrt(n * p * (1 - p))
print("Q2 mu=%.0f sd=%.4f  correct %.4f | no correction %.4f | wrong sign %.4f | complement %.4f" % (
    mu, sd, 1 - t((47.5 - mu) / sd), 1 - t((48 - mu) / sd), 1 - t((48.5 - mu) / sd), t((47.5 - mu) / sd)))
# Q3: X ~ Bin(500, 0.06), 25 &lt; X &lt; 35
n, p = 500, 0.06
mu, sd = n * p, math.sqrt(n * p * (1 - p))
def mid(a, b):
    return t((b - mu) / sd) - t((a - mu) / sd)
print("Q3 mu=%.0f sd=%.4f  correct %.4f | no correction %.4f | inclusive ends %.4f | complement %.4f" % (mu, sd, mid(25.5, 34.5), mid(25, 35), mid(24.5, 35.5), 1 - mid(25.5, 34.5)))
# Q4: Poisson lambda = 20, P(X &gt; 26)
lam = 20
sd = math.sqrt(lam)
print("Q4 sd=%.4f  correct %.4f | no correction %.4f | wrong sign %.4f | complement %.4f" % (
    sd, 1 - t((26.5 - lam) / sd), 1 - t((26 - lam) / sd), 1 - t((27.5 - lam) / sd), t((26.5 - lam) / sd)))
# Q5: which case satisfies np &gt; 5 and n(1-p) &gt; 5
for n, p in [(100, 0.04), (30, 0.15), (200, 0.02), (60, 0.12)]:
    print("Q5 n=%d p=%.2f np=%.1f n(1-p)=%.1f ok=%s" % (n, p, n * p, n * (1 - p), n * p &gt; 5 and n * (1 - p) &gt; 5))
# Q6: X ~ Bin(100, 0.5), P(X = 55)
n, p = 100, 0.5
mu, sd = n * p, math.sqrt(n * p * (1 - p))
print("Q6 sd=%.0f  correct %.4f | no correction %.4f | exact %.4f | one-sided P(X&lt;=55) %.4f" % (
    sd, t((55.5 - mu) / sd) - t((54.5 - mu) / sd), 0.0, math.comb(n, 55) * 0.5 ** n, t((55.5 - mu) / sd)))
print("Q6 distractor: 55.5 only (P(X&lt;=55)) =", round(t(1.1), 4), "; z=1.1 minus z=1.0 =", round(t(1.1) - t(1.0), 4))</code></pre>
<div class="out">Q1 mu=100 sd=7.7460  correct 0.9131 | no correction 0.9015 | wrong sign 0.8907 | complement 0.0869
Q2 mu=40 sd=4.4721  correct 0.0465 | no correction 0.0367 | wrong sign 0.0287 | complement 0.9535
Q3 mu=30 sd=5.3104  correct 0.6047 | no correction 0.6528 | inclusive ends 0.7017 | complement 0.3953
Q4 sd=4.4721  correct 0.0735 | no correction 0.0901 | wrong sign 0.0465 | complement 0.9265
Q5 n=100 p=0.04 np=4.0 n(1-p)=96.0 ok=False
Q5 n=30 p=0.15 np=4.5 n(1-p)=25.5 ok=False
Q5 n=200 p=0.02 np=4.0 n(1-p)=196.0 ok=False
Q5 n=60 p=0.12 np=7.2 n(1-p)=52.8 ok=True
Q6 sd=5  correct 0.0484 | no correction 0.0000 | exact 0.0485 | one-sided P(X&lt;=55) 0.8643
Q6 distractor: 55.5 only (P(X&lt;=55)) = 0.8643 ; z=1.1 minus z=1.0 = 0.023</div>
<p><strong>Question 1.</strong> X ~ Bin(250, 0.4). Using the normal approximation, P(X ≤ 110) is about: A. 0.9015 &nbsp; B. <strong>0.9131</strong> &nbsp; C. 0.8907 &nbsp; D. 0.0869.<br><strong>Answer B.</strong> μ = 100, σ = √60 = 7.7460; "≤ 110" → 110.5; z = 10.5/7.746 = 1.3555 ≈ 1.36; Φ(1.36) = 0.9131. A is the missing correction (z = 1.29); C adds on the wrong side (109.5); D is the complement 1 − 0.9131 — tempting if you mistake "≤" for a right tail, but 110 &gt; μ = 100 so the probability must exceed 0.5, which rules D out at once.</p>
<p><strong>Question 2.</strong> X ~ Bin(80, 0.5). The approximation of P(X ≥ 48): A. 0.0367 &nbsp; B. 0.9535 &nbsp; C. <strong>0.0465</strong> &nbsp; D. 0.0287.<br><strong>Answer C.</strong> μ = 40, σ = √20 = 4.4721; "≥ 48" → 47.5; z = 7.5/4.4721 = 1.6771 ≈ 1.68; 1 − Φ(1.68) = 1 − 0.9535 = 0.0465. A: no correction (z = 1.79). B: forgot the complement, it is exactly P(X ≤ 47) — absurd, since 48 &gt; μ means "≥ 48" must be below 0.5. D: used 48.5 (added instead of subtracting).</p>
<p><strong>Question 3.</strong> X ~ Bin(500, 0.06). The approximate probability that the number of successes is greater than 25 and smaller than 35: A. 0.6528 &nbsp; B. 0.7017 &nbsp; C. 0.3953 &nbsp; D. <strong>0.6047</strong>.<br><strong>Answer D.</strong> μ = 30, σ = √28.2 = 5.3104; 25 &lt; X &lt; 35 ⇔ 26 ≤ X ≤ 34 → squeeze 25.5 to 34.5; z = ±4.5/5.3104 = ±0.8475 ≈ ±0.85; P = Φ(0.85) − Φ(−0.85) = 2Φ(0.85) − 1 = 0.6047 (a 4-digit table with Φ(0.85) = 0.8023 gives 0.6046, off by 0.0001 from rounding). A: no correction (25 and 35). B: treated it as 25 ≤ X ≤ 35 and widened to 24.5 and 35.5. C: the complement 1 − 0.6047 (the outer tails).</p>
<p><strong>Question 4.</strong> The number of requests per minute is Poisson with mean 20 (example number). The normal approximation of P(X &gt; 26): A. 0.0901 &nbsp; B. 0.9265 &nbsp; C. 0.0465 &nbsp; D. <strong>0.0735</strong>.<br><strong>Answer D.</strong> μ = 20, σ = √20 = 4.4721; "&gt; 26" ⇔ X ≥ 27 → 26.5; z = 6.5/4.4721 = 1.4535 ≈ 1.45; 1 − Φ(1.45) = 1 − 0.9265 = 0.0735. A: no correction (z = 1.34). B: forgot the complement. C: used 27.5 (turned "&gt; 26" into 27 and then added another 0.5).</p>
<p><strong>Question 5 (concept).</strong> In which case may the normal approximation of the binomial be used according to Montgomery? A. n = 100, p = 0.04 &nbsp; B. n = 30, p = 0.15 &nbsp; C. n = 200, p = 0.02 &nbsp; D. <strong>n = 60, p = 0.12</strong>.<br><strong>Answer D.</strong> D: np = 7.2 &gt; 5 and n(1 − p) = 52.8 &gt; 5 ✓. A: np = 4; B: np = 4.5; C: np = 4 — none satisfies np &gt; 5. Option C is tempting because n = 200 is "very large", but large n is not enough; p is too small.</p>
<p><strong>Question 6.</strong> X ~ Bin(100, 0.5). The approximation of P(X = 55): A. 0.8643 &nbsp; B. <strong>0.0484</strong> &nbsp; C. 0 &nbsp; D. 0.0230.<br><strong>Answer B.</strong> μ = 50, σ = 5; squeeze 54.5 to 55.5; z from 0.9 to 1.1; Φ(1.1) − Φ(0.9) = 0.8643 − 0.8159 = 0.0484 (exact 0.0485). A: only one end, Φ(1.1) = P(X ≤ 55). C: no correction, the width is 0. D: Φ(1.1) − Φ(1.0) — both ends are off.</p>
<p><strong>(c) Quick tips and self-checks.</strong> (1) Compare the value with the centre μ first: if the value is above μ then P(X ≤ …) &gt; 0.5 and P(X ≥ …) &lt; 0.5 — this removes half the options at once. (2) A probability must lie in [0, 1], and "between two ends symmetric about μ" is always positive. (3) A correct solution has a clear line "squeeze k − 0.5 … k + 0.5"; without that line it is usually wrong. (4) If two options are close (0.0465 and 0.0367), ask: which option did the ±0.5 step on the right side? Only one did. (5) Rounding z to 2 digits in the table makes the 4th digit differ a little — that is normal.</p>
<p><strong>(d) Frequent traps:</strong> forgetting ±0.5; adding 0.5 on the wrong side with strict "&gt;" and "&lt;"; using the variance instead of the standard deviation; forgetting the complement for "≥"/"&gt;"; not checking np and n(1 − p); for the Poisson, forgetting to rescale λ when the time interval changes.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "approximate" even though the exact value could be computed.</strong> If the question says "use the normal distribution to approximate", the answer is the corrected approximate number, even if exact Python gives another value (like 0.8995 versus 0.9032 in Example 1). If the question just asks to "find the probability" for a binomial with small n, compute it exactly. How to avoid it: read the word "approximate" carefully and choose the option closest to the corrected approximation.</p></div>

<h3>How it works at a company</h3>
<p><strong>Choosing a capacity.</strong> A service has 1 000 users, each connected at the same time with probability 0.2, independently (assumption). We want to provision k connections so that the overload probability P(X &gt; k) ≤ 0.01. With X ~ Bin(1000, 0.2): μ = 200, σ = 12.6491; z<sub>0.01</sub> = 2.3263. We need k + 0.5 ≥ μ + 2.3263σ. The program computes both the approximation and the exact answer by summing binomial terms in a loop:</p>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()
n, p = 1000, 0.2
mu = n * p
sd = math.sqrt(n * p * (1 - p))
print("mean %.0f, sd %.4f" % (mu, sd))
zc = Z.inv_cdf(0.99)
print("z for 99%% = %.4f" % zc)
bound = mu + zc * sd
k_norm = math.ceil(bound - 0.5)
print("normal: need k + 0.5 &gt;= %.3f, so k = %d" % (bound, k_norm))

cum = 0.0
k_exact = None
for k in range(0, n + 1):
    cum += math.exp(math.lgamma(n + 1) - math.lgamma(k + 1) - math.lgamma(n - k + 1) + k * math.log(p) + (n - k) * math.log(1 - p))
    if 1 - cum &lt;= 0.01:
        k_exact = k
        break
print("exact binomial: smallest k with P(X &gt; k) &lt;= 0.01 is k = %d" % k_exact)
for k in (k_norm - 1, k_norm):
    print("k = %d: normal P(X &gt; k) = %.4f" % (k, 1 - Z.cdf((k + 0.5 - mu) / sd)))</code></pre>
<div class="out">mean 200, sd 12.6491
z for 99% = 2.3263
normal: need k + 0.5 &gt;= 229.426, so k = 229
exact binomial: smallest k with P(X &gt; k) &lt;= 0.01 is k = 230
k = 228: normal P(X &gt; k) = 0.0121
k = 229: normal P(X &gt; k) = 0.0098</div>
<p>The approximation gives k = 229 (P(X &gt; 229) ≈ 0.0098), but the exact answer is k = 230: off by one. Practical lesson: the normal approximation gets the right size, but when you need a tight threshold (SLA, capacity), add a few spare connections or compute exactly by machine (Excel has <code>BINOM.DIST(k, n, p, TRUE)</code> for P(X ≤ k), Python a loop as above). The normal approximation is still useful for quick mental estimates and for understanding the system.</p>
<p><strong>A/B testing.</strong> When comparing the click rate of two interfaces (assumed numbers), the number of clicks among n views is binomial, and the proportion tests of later chapters (Montgomery 9.5, 10.6) are in fact built on the normal approximation of this lesson (the sample proportion p̂ = X/n has centre p and standard deviation √(p(1 − p)/n)). The foundation is also in the course <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-2-clt">Statistics &amp; Data Science lesson 4.2 — The central limit theorem</a>; to go deeper into experiment design: <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-2-thiet-ke">lesson 8.2 — Designing experiments</a>.</p>
<p><strong>Error alerts.</strong> The number of errors per minute of a service is often modelled as Poisson (assumption, valid only when errors are independent). Setting the alert threshold at λ + 3√λ is a fast way, thanks to the normal approximation. Real tools: Excel (<code>NORM.DIST</code>, <code>POISSON.DIST</code>), Python (<code>statistics.NormalDist</code>), or a SQL query counting per minute and then computing λ.</p>

<h3>The interviewer will ask</h3>
<ul>
<li><strong>"Why add 0.5 when approximating the binomial by the normal?"</strong> Answer: the binomial is discrete; its histogram has bars 1 wide from k − 0.5 to k + 0.5; P(X ≤ k) is the area up to the edge k + 0.5, not up to k. Without the correction you lose half a bar at each end.</li>
<li><strong>"When do you NOT use the normal approximation of the binomial?"</strong> Answer: when np or n(1 − p) is not above 5 (Montgomery): the bell is cut off and the shape is lopsided; use the exact binomial, or a Poisson when p is small.</li>
<li><strong>"Out of 10 000 page views, how do you estimate the probability that purchases exceed a threshold?"</strong> Answer: a binomial with n = 10 000; since np is large, use the normal (with the correction) for a quick estimate, or compute exactly by machine when you need a tight answer.</li>
</ul>

<h3>★ Advanced / beyond the textbook (not examined)</h3>
<ul>
<li>The normal approximation is a special case of the central limit theorem: a sum of many independent variables has a bell shape. It is treated fully in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-4-clt-di-sau">lesson 6.4</a>; the error of the approximation shrinks at the 1/√n rhythm (the "Berry–Esseen theorem"), matching the table in section 5.</li>
<li>The sample proportion p̂ = X/n also has a normal approximation N(p, p(1 − p)/n); that leads to confidence intervals and tests for proportions in later chapters.</li>
<li>When p is very small and n very large, the binomial is close to Poisson(np) (example in 🐍 (a)); when λ is large, the Poisson is close to the normal — the two approximations form a chain: binomial → Poisson → normal.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Situation (assumed numbers): 400 devices are connected to the dormitory Wi-Fi; each device is transmitting with probability 0.3, independently. On paper, compute the probability that more than 130 devices are transmitting (X &gt; 130) using the normal approximation: write μ and σ, convert to ≥, take 130.5, compute z, look it up.</li>
<li>Check np and n(1 − p) before computing.</li>
<li>Run the program below and compare with your hand answer; also look at the exact answer and the no-correction answer.</li>
<li>Change p to 0.01 and say which condition breaks.</li>
</ol>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()
n, p = 400, 0.3
mu = n * p
sd = math.sqrt(n * p * (1 - p))
print("mean %.0f, variance %.0f, sd %.4f" % (mu, n * p * (1 - p), sd))
z = (130.5 - mu) / sd
print("P(X &gt; 130) = P(X &gt;= 131): z = (130.5 - %.0f) / %.4f = %.4f -&gt; %.2f" % (mu, sd, z, round(z, 2)))
print("table: 1 - %.4f = %.4f" % (Z.cdf(round(z, 2)), 1 - Z.cdf(round(z, 2))))
exact = sum(math.comb(n, k) * p ** k * (1 - p) ** (n - k) for k in range(131, n + 1))
print("exact: %.4f" % exact)
print("without correction: %.4f" % (1 - Z.cdf(round((130 - mu) / sd, 2))))</code></pre>
<div class="out">mean 120, variance 84, sd 9.1652
P(X &gt; 130) = P(X &gt;= 131): z = (130.5 - 120) / 9.1652 = 1.1456 -&gt; 1.15
table: 1 - 0.8749 = 0.1251
exact: 0.1264
without correction: 0.1379</div>
<p><strong>Done when:</strong> your hand answer is close to 0.1251 (z = 1.1456 ≈ 1.15, Φ(1.15) = 0.8749); the exact answer is 0.1264; the no-correction answer is 0.1379; and you can explain why p = 0.01 (np = 4) does not allow the approximation.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">normal approximation</span><span class="v">using the normal distribution to find approximate probabilities of a binomial or Poisson.</span></div>
<div class="kv"><span class="k">continuity correction</span><span class="v">adding/subtracting 0.5 to k so a discrete distribution becomes a continuous interval.</span></div>
<div class="kv"><span class="k">binomial</span><span class="v">Bin(n, p): the number of successes in n independent trials; μ = np, σ² = np(1 − p).</span></div>
<div class="kv"><span class="k">Poisson</span><span class="v">counts events with mean λ; μ = σ² = λ.</span></div>
<div class="kv"><span class="k">rule of thumb</span><span class="v">the condition np &gt; 5 and n(1 − p) &gt; 5 (binomial), λ &gt; 5 (Poisson); an approximate threshold.</span></div>
<div class="kv"><span class="k">standardise</span><span class="v">z = (value − μ)/σ, then look up Φ.</span></div>
<div class="kv"><span class="k">exact</span><span class="v">computed exactly with the binomial/Poisson formula, to compare with the approximation.</span></div>
<div class="kv"><span class="k">Monte Carlo</span><span class="v">repeating a random experiment many times to estimate a probability by a frequency.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Bin(n, p) is a sum of n small trials, so when np &gt; 5 and n(1 − p) &gt; 5 it has a bell shape: Z = (X − np)/√(np(1 − p)) is approximately N(0, 1); for a Poisson with λ &gt; 5, Z = (X − λ)/√λ.</li>
<li>Remember the root: σ = √(np(1 − p)) or √λ — the variance is not yet the standard deviation.</li>
<li>Continuity correction: a discrete variable has bars 1 wide, so P(X ≤ k) uses k + 0.5, P(X ≥ k) uses k − 0.5, and P(X = k) squeezes k ± 0.5.</li>
<li>First turn every "&lt;", "&gt;" into "≤", "≥" with ±1 (P(X &gt; k) = P(X ≥ k + 1)), then apply ±0.5 — widening towards the side that includes the boundary bar.</li>
<li>Without the correction the answer is visibly off (half a bar lost at each end): this is the classic distractor in the exam.</li>
<li>The approximation is only approximate: if the exam says "approximate", choose the corrected approximate number; when you need a tight threshold in real life, compute exactly by machine.</li>
</ul>

<a class="link-card" href="https://en.wikipedia.org/wiki/Continuity_correction" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Wikipedia — Continuity correction</span><span class="lc-sub">Explains the continuity correction and the ±0.5 formulas in English, with a binomial example.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/De_Moivre%E2%80%93Laplace_theorem" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Wikipedia — De Moivre–Laplace theorem</span><span class="lc-sub">The historical theorem saying the binomial with large n approaches the normal curve; read the statement and the illustration.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Python — statistics (NormalDist)</span><span class="lc-sub">The official documentation of the NormalDist class (cdf, inv_cdf) used in every example of this lesson.</span></span>
</a>
<a class="link-card" href="/exam?course=MAS291">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">MAS291 exam room</span><span class="lc-sub">Practise real PT/FE papers; look for "use the normal distribution to approximate" questions and apply the continuity correction.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 4 · Bài 4.8 · Montgomery mục 4.7 — Xấp xỉ chuẩn cho nhị thức và Poisson</span>
<h2>Xấp xỉ chuẩn: khi n lớn, nhị thức và Poisson "mặc áo hình chuông" — nhưng phải nhớ cộng/trừ 0.5</h2>
<p class="lead">Tính P(X ≤ 90) cho X ~ Bin(200; 0.4) bằng công thức nhị thức nghĩa là cộng 91 số hạng với C(200, k) khổng lồ — không ai làm bằng tay trong phòng thi. Bài này trả lời: vì sao nhị thức (và Poisson) với số lần lớn lại có hình chuông, khi nào được dùng xấp xỉ, và <strong>vì sao phải "hiệu chỉnh liên tục" ±0.5</strong> — chỗ mà phương án nhiễu trong đề thi nhắm vào. Học xong bạn giải được mọi câu "use the normal distribution to approximate…" bằng tay và kiểm lại bằng Python.</p>
<div class="callout ok"><strong>Phần này ứng với:</strong> Montgomery &amp; Runger mục <strong>4.7</strong> (Normal Approximation to the Binomial and Poisson Distributions; tên mục giống nhau ở các bản 5–7, nếu bản của bạn đánh số lệch một đơn vị thì cứ tìm theo <em>tên</em> mục) — FLM Chương 4 (buổi 19–26), CLO4. Trên web bài này mang số 4.8 vì bài 4.4 gộp các mục 4.1–4.3 của giáo trình. Bài dựa trên: nhị thức và Poisson ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-5-deu-nhi-thuc">bài 3.5</a> và <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-8-poisson">bài 3.8</a>; phân phối chuẩn, chuẩn hoá z và tra bảng Φ ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-7-chuan-di-sau">bài 4.7</a> (nên đọc trước). Bài video cũ <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-xap-xi-chuan">4.3 — Xấp xỉ chuẩn &amp; hiệu chỉnh liên tục</a> là bản tóm tắt; bài này đi sâu hơn. <strong>Không dạy ở đây:</strong> phân phối mũ (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-9-phan-phoi-mu">bài 4.9</a>), định lý giới hạn trung tâm cho trung bình mẫu (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-4-clt-di-sau">bài 6.4</a>). Đề thi theo Montgomery: điều kiện dùng xấp xỉ là np &gt; 5 và n(1 − p) &gt; 5 (một số sách khác đòi ≥ 10 — khi đó đề vẫn theo Montgomery).</div>

<h3>0. Đọc ký hiệu và từ khoá trước khi vào bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">X ~ Bin(n, p)</span><span class="v">đọc "X có phân phối nhị thức với n lần thử, xác suất thành công mỗi lần là p". X đếm số lần thành công, nên chỉ nhận số nguyên 0, 1, …, n. Kỳ vọng E(X) = np, phương sai V(X) = np(1 − p).</span></div>
<div class="kv"><span class="k">X ~ Poisson(λ)</span><span class="v">đọc "X có phân phối Poisson với trung bình λ" (λ đọc là lam-đa). X đếm số sự kiện trong một khoảng thời gian/không gian cố định, nhận số nguyên 0, 1, 2, …; E(X) = λ và V(X) = λ.</span></div>
<div class="kv"><span class="k">discrete / continuous (rời rạc / liên tục)</span><span class="v">biến rời rạc nhận các giá trị đếm được (0, 1, 2…), P(X = k) có thể &gt; 0. Biến liên tục nhận mọi giá trị trong khoảng, P(X = a) luôn bằng 0, chỉ có diện tích mới là xác suất.</span></div>
<div class="kv"><span class="k">approximate (xấp xỉ)</span><span class="v">"gần đúng", không phải bằng tuyệt đối. Đề ghi "use the normal distribution to approximate" nghĩa là bắt buộc dùng cách xấp xỉ, đừng tính nhị thức chính xác.</span></div>
<div class="kv"><span class="k">continuity correction (hiệu chỉnh liên tục)</span><span class="v">cộng hoặc trừ 0.5 vào giá trị k trước khi chuẩn hoá, để một biến rời rạc "mượn" được phân phối liên tục. Là chủ đề chính của bài.</span></div>
<div class="kv"><span class="k">Φ(z) (phi hoa)</span><span class="v">Φ(z) = P(Z ≤ z) với Z ~ N(0, 1): diện tích bên trái z, đúng số in trong bảng tra (xem bài 4.7).</span></div>
<div class="kv"><span class="k">√ (căn bậc hai)</span><span class="v">√(np(1 − p)) đọc "căn của n nhân p nhân một-trừ-p"; đây là độ lệch chuẩn σ của nhị thức. Phương sai là np(1 − p), CHƯA có căn.</span></div>
</div>
<p><strong>Từ khoá trong đề báo hiệu dạng bài này — và cách đổi sang ký hiệu:</strong></p>
<table>
<thead><tr><th>Từ khoá trong đề</th><th>Nghĩa</th><th>Viết thành</th></tr></thead>
<tbody>
<tr><td>"use the normal distribution to approximate"</td><td>dùng phân phối chuẩn để xấp xỉ</td><td>kiểm np, n(1 − p) rồi dùng bài này</td></tr>
<tr><td>"at most k", "no more than k", "k or fewer"</td><td>nhiều nhất k</td><td>P(X ≤ k)</td></tr>
<tr><td>"fewer than k", "less than k"</td><td>ít hơn k (không gồm k)</td><td>P(X &lt; k) = P(X ≤ k − 1)</td></tr>
<tr><td>"at least k", "k or more", "no fewer than k"</td><td>ít nhất k</td><td>P(X ≥ k)</td></tr>
<tr><td>"more than k", "greater than k", "exceeds k"</td><td>nhiều hơn k (không gồm k)</td><td>P(X &gt; k) = P(X ≥ k + 1)</td></tr>
<tr><td>"exactly k", "equal to k"</td><td>đúng bằng k</td><td>P(X = k)</td></tr>
<tr><td>"greater than a and smaller than b"</td><td>nằm giữa a và b, KHÔNG gồm hai đầu</td><td>P(a &lt; X &lt; b) = P(a + 1 ≤ X ≤ b − 1)</td></tr>
<tr><td>"Let P(Z ≤ 1.5) = 0.9332 …"</td><td>đề cho sẵn giá trị bảng</td><td>dùng đúng các số đó, đừng dùng số máy tính</td></tr>
<tr><td>"None of the other choices is correct"</td><td>không phương án nào đúng</td><td>chỉ chọn sau khi tính lại hai lần mà vẫn lệch</td></tr>
</tbody>
</table>

<h3>1. Vì sao nhị thức với n lớn lại có hình chuông</h3>
<p><strong>Ý tưởng.</strong> Một biến nhị thức X ~ Bin(n, p) chẳng qua là <em>tổng</em> của n phép thử nhỏ độc lập: X = X<sub>1</sub> + X<sub>2</sub> + … + X<sub>n</sub>, trong đó mỗi X<sub>i</sub> bằng 1 nếu lần thứ i thành công và bằng 0 nếu thất bại (xem bài 3.5). Cộng nhiều mảnh nhỏ độc lập thì các lệch "trội lên" và "tụt xuống" triệt tiêu nhau gần hết, nên tổng hay rơi gần giữa, ít rơi xa — đó chính là hình chuông. Hình dung bảng đinh Galton: mỗi viên bi qua nhiều hàng đinh, mỗi hàng đẩy bi sang trái hoặc phải; vị trí cuối là tổng các cú đẩy, và hàng nghìn viên bi xếp thành một ngọn đồi hình chuông.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Nhiều phép thử Bernoulli</span><span class="lz-v">mỗi lần chỉ có thể 0 hoặc 1 — hình dạng "hai cột", chẳng giống chuông chút nào</span></div>
<div class="lz-layer"><span class="lz-k">Cộng n lần: X = X<sub>1</sub> + … + X<sub>n</sub></span><span class="lz-v">tâm đứng ở np, độ rộng cỡ √(np(1 − p)) — n càng lớn thì ngọn đồi càng mượt</span></div>
<div class="lz-layer"><span class="lz-k">Phân phối chuẩn N(np, np(1 − p))</span><span class="lz-v">cùng tâm, cùng độ rộng với nhị thức — dùng làm "áo" để tính diện tích bằng bảng Φ</span></div>
</div>
<p>Lịch sử: Abraham de Moivre năm 1733 đã chỉ ra nhị thức với n lớn tiến về một đường cong hình chuông (kết quả sau này gọi là định lý de Moivre–Laplace; Laplace mở rộng). Chạy chương trình dưới đây (lưu tệp <code>chuong.py</code>, chạy <code>python3 chuong.py</code> trên Mac hoặc <code>py chuong.py</code> trên Windows): nó in xác suất P(X = k) và vẽ cột bằng ký tự # cho ba nhị thức.</p>
<pre><code class="language-python">import math

def pmf(n, p, k):
    return math.comb(n, k) * p ** k * (1 - p) ** (n - k)

for n, p, kmax in [(10, 0.5, 10), (10, 0.1, 10), (100, 0.1, 22)]:
    mu = n * p
    sd = math.sqrt(n * p * (1 - p))
    skew = (1 - 2 * p) / sd
    print("X ~ Bin(n=%d, p=%s): mean np = %.1f, sd = %.3f, skewness = %.3f" % (n, p, mu, sd, skew))
    for k in range(0, kmax + 1):
        print("%3d %.4f %s" % (k, pmf(n, p, k), "#" * round(pmf(n, p, k) * 100)))
    print()</code></pre>
<div class="out">X ~ Bin(n=10, p=0.5): mean np = 5.0, sd = 1.581, skewness = 0.000
  0 0.0010 
  1 0.0098 #
  2 0.0439 ####
  3 0.1172 ############
  4 0.2051 #####################
  5 0.2461 #########################
  6 0.2051 #####################
  7 0.1172 ############
  8 0.0439 ####
  9 0.0098 #
 10 0.0010 

X ~ Bin(n=10, p=0.1): mean np = 1.0, sd = 0.949, skewness = 0.843
  0 0.3487 ###################################
  1 0.3874 #######################################
  2 0.1937 ###################
  3 0.0574 ######
  4 0.0112 #
  5 0.0015 
  6 0.0001 
  7 0.0000 
  8 0.0000 
  9 0.0000 
 10 0.0000 

X ~ Bin(n=100, p=0.1): mean np = 10.0, sd = 3.000, skewness = 0.267
  0 0.0000 
  1 0.0003 
  2 0.0016 
  3 0.0059 #
  4 0.0159 ##
  5 0.0339 ###
  6 0.0596 ######
  7 0.0889 #########
  8 0.1148 ###########
  9 0.1304 #############
 10 0.1319 #############
 11 0.1199 ############
 12 0.0988 ##########
 13 0.0743 #######
 14 0.0513 #####
 15 0.0327 ###
 16 0.0193 ##
 17 0.0106 #
 18 0.0054 #
 19 0.0026 
 20 0.0012 
 21 0.0005 
 22 0.0002 </div>
<p>Đọc kết quả: (1) Bin(10; 0.5) đối xứng, hệ số lệch (skewness, đo độ "vẹo" của hình dạng) bằng 0 — đã gần chuông dù n chỉ 10. (2) Bin(10; 0.1) rất vẹo: cột cao nhất ở k = 0 và k = 1, đuôi kéo dài sang phải, hệ số lệch 0.843 — chẳng ai gọi đó là hình chuông; ở đây np = 1, còn xa mức 5. (3) Bin(100; 0.1) có np = 10, cột đỉnh ở k = 10 (0.1319), đối xứng gần như hoàn toàn, hệ số lệch giảm còn 0.267. Bài học: không chỉ n lớn mà <em>np</em> và <em>n(1 − p)</em> đều phải đủ lớn — chuông cần đủ chỗ ở cả hai phía của giá trị 0 và n.</p>
<table>
<thead><tr><th>Nếu… thì sao</th><th>Hình nhị thức đổi thế nào</th><th>Liên tưởng đời thường</th></tr></thead>
<tbody>
<tr><td>n tăng, p giữ nguyên</td><td>tâm np trượt sang phải, ngọn rộng ra (cỡ √n) nhưng mượt và cân đối hơn</td><td>càng nhiều lượt người vào web, số người bấm "mua" càng có dạng chuông quanh mức trung bình</td></tr>
<tr><td>p = 0.5</td><td>đối xứng hoàn toàn, hợp chuông nhất</td><td>tung đồng xu công bằng</td></tr>
<tr><td>p gần 0 (hoặc gần 1) với n vừa</td><td>vẹo, chất đống sát biên 0 (hoặc n)</td><td>tỉ lệ lỗi rất nhỏ: phần lớn lô hàng có 0–2 sản phẩm lỗi</td></tr>
<tr><td>p lệch nhưng n đủ lớn (np &gt; 5 và n(1 − p) &gt; 5)</td><td>vẫn thành chuông, hơi vẹo nhẹ</td><td>200 request, mỗi cái hỏng với xác suất 0.1 (ví dụ): số request hỏng quanh 20</td></tr>
</tbody>
</table>

<h3>2. Công thức xấp xỉ và điều kiện được dùng</h3>
<p>Cái ta cần chỉ là ghép hai thông tin có sẵn: nhị thức có kỳ vọng np và phương sai np(1 − p) (bài 3.5); chuẩn hoá z = (x − μ)/σ (bài 4.7). Cho chuông mới cùng tâm cùng độ rộng, rồi chuẩn hoá.</p>
<div class="formula"><span class="lbl">Xấp xỉ chuẩn cho nhị thức (Montgomery 4.7)</span>Nếu X ~ Bin(n, p) thì Z = (X − np) / √(np(1 − p)) xấp xỉ có phân phối N(0, 1)<br>Điều kiện: np &gt; 5 và n(1 − p) &gt; 5</div>
<ul>
<li>X: số lần thành công (số nguyên từ 0 đến n); n: số lần thử; p: xác suất thành công mỗi lần.</li>
<li>np: tâm của chuông (kỳ vọng μ); np(1 − p): phương sai σ²; √(np(1 − p)): độ lệch chuẩn σ — nhớ lấy căn.</li>
<li>Z: biến đã chuẩn hoá, tra bằng bảng Φ như bài 4.7. "Xấp xỉ" là gần đúng, không bao giờ chính xác.</li>
<li>Điều kiện là <em>quy tắc ngón tay cái</em> (rule of thumb), không phải định lý: Montgomery dùng np &gt; 5 và n(1 − p) &gt; 5, và cả hai phải thoả. KHÔNG được dùng khi một trong hai không thoả (vd n = 50, p = 0.04: np = 2).</li>
</ul>
<p>Vì sao đòi cả hai điều kiện? np là "khoảng trống" giữa tâm và biên 0; n(1 − p) là khoảng trống giữa tâm và biên n. Chuông trải ra cỡ vài σ mỗi bên; nếu tâm quá sát một biên, chuông bị cắt cụt và nhị thức chất đống, hình dạng vẹo (như Bin(10; 0.1) ở trên). Chương trình sau kiểm 7 cặp (n, p): cột cuối là sai số lớn nhất |P(X ≤ k) chính xác − xấp xỉ có hiệu chỉnh| trên mọi k.</p>
<pre><code class="language-python">import math
from statistics import NormalDist

def pmf(n, p, k):
    return math.comb(n, k) * p ** k * (1 - p) ** (n - k)

print("   n     p    np  n(1-p)  np&gt;5 and n(1-p)&gt;5?  max |exact - normal(corrected)|")
for n, p in [(20, 0.5), (30, 0.15), (60, 0.12), (100, 0.04), (200, 0.4), (400, 0.05), (50, 0.04)]:
    mu, sd = n * p, math.sqrt(n * p * (1 - p))
    ok = (n * p &gt; 5) and (n * (1 - p) &gt; 5)
    Z = NormalDist(mu, sd)
    cum, worst = 0.0, 0.0
    for k in range(0, n + 1):
        cum += pmf(n, p, k)
        worst = max(worst, abs(cum - Z.cdf(k + 0.5)))
    print("%4d %5.2f %5.1f %7.1f  %-20s %.4f" % (n, p, mu, n * (1 - p), "YES" if ok else "no", worst))</code></pre>
<div class="out">   n     p    np  n(1-p)  np&gt;5 and n(1-p)&gt;5?  max |exact - normal(corrected)|
  20  0.50  10.0    10.0  YES                  0.0014
  30  0.15   4.5    25.5  no                   0.0245
  60  0.12   7.2    52.8  YES                  0.0197
 100  0.04   4.0    96.0  no                   0.0302
 200  0.40  80.0   120.0  YES                  0.0019
 400  0.05  20.0   380.0  YES                  0.0136
  50  0.04   2.0    48.0  no                   0.0414</div>
<p>Cặp thoả điều kiện (20; 0.5), (60; 0.12), (200; 0.4), (400; 0.05) có sai số lớn nhất từ 0.0014 đến 0.0197; ba cặp không thoả điều kiện — (30; 0.15), (100; 0.04), (50; 0.04) — sai lên 0.0245 đến 0.0414. Sai số tăng dần và mượt khi np giảm (np = 7.2, 4.5, 4.0 cho 0.0197, 0.0245, 0.0302), nên đây là ngưỡng tương đối, không phải vách đá; nhưng thi thì cứ theo ngưỡng: np &gt; 5 và n(1 − p) &gt; 5.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên căn, hoặc dùng np thay cho np(1 − p).</strong> Với n = 200, p = 0.1: phương sai = 200 × 0.1 × 0.9 = 18, độ lệch chuẩn = √18 ≈ 4.2426. Nhiều bạn chia cho 18 (quên căn) hoặc chia cho np = 20 (quên (1 − p)); cả hai đều cho z sai và nằm sẵn trong phương án nhiễu. Cách tránh: dòng đầu của lời giải luôn viết "μ = np = …; σ² = np(1 − p) = …; σ = √… = …".</p></div>

<h3>3. Hiệu chỉnh liên tục: vì sao ±0.5, và bảng chuyển đổi</h3>
<p><strong>Vấn đề.</strong> X nhị thức chỉ nhận số nguyên nên P(X = k) có thể lớn hơn 0, còn chuông (biến liên tục) có P(Z = a) = 0 với mọi a. Nếu bê nguyên k vào công thức z, "P(X = 35)" thành 0 và "P(X &lt; 35)" thành bằng "P(X ≤ 35)" — vô lý, vì với nhị thức hai xác suất đó khác nhau đúng bằng P(X = 35).</p>
<p><strong>Cách nghĩ đúng: vẽ biểu đồ cột.</strong> Biểu đồ của nhị thức là các cột rộng 1 đơn vị. Cột của giá trị k nằm trải từ k − 0.5 đến k + 0.5 (tâm tại k), diện tích cột bằng chiều cao × 1 = P(X = k). Vậy:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Cột k = diện tích</span><span class="lz-d">P(X = k) là diện tích cột trải từ k − 0.5 đến k + 0.5, rộng đúng 1.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Cộng các cột</span><span class="lz-d">P(X ≤ k) là tổng các cột 0, 1, …, k; mép phải của cột cuối nằm ở k + 0.5.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Lấy diện tích chuông</span><span class="lz-d">Diện tích dưới đường chuông tới đúng mép k + 0.5 gần bằng tổng cột đó; đó là Φ((k + 0.5 − μ)/σ).</span></div>
</div>
<p>Nếu dùng k thay cho k + 0.5, ta dừng giữa chừng một cột: bỏ mất nửa cột cuối. Đó là lý do P(X ≤ k) không hiệu chỉnh luôn bị <em>thấp</em> đi nửa cột (bạn sẽ thấy 0.8624 so với 0.8839 chính xác trong ví dụ phía dưới).</p>
<div class="formula"><span class="lbl">Hiệu chỉnh liên tục (Montgomery 4.7), với Z ~ N(0, 1), μ = np, σ = √(np(1 − p))</span>P(X ≤ k) ≈ Φ((k + 0.5 − μ) / σ)<br>P(X ≥ k) ≈ 1 − Φ((k − 0.5 − μ) / σ)<br>P(X = k) ≈ Φ((k + 0.5 − μ) / σ) − Φ((k − 0.5 − μ) / σ)</div>
<p><strong>Bảng chuyển đổi đầy đủ</strong> (k, a, b là số nguyên). Quy tắc nhớ: <em>trước hết đổi mọi dấu &lt;, &gt; thành ≤, ≥ bằng cách ±1</em>; sau đó cứ "≤ k" thì lấy k + 0.5, "≥ k" thì lấy k − 0.5 — luôn nới ra phía <em>có gồm</em> cột biên.</p>
<table>
<thead><tr><th>Sự kiện (rời rạc)</th><th>Viết lại với dấu ≤ / ≥</th><th>Công thức xấp xỉ có hiệu chỉnh</th></tr></thead>
<tbody>
<tr><td>P(X ≤ k)</td><td>giữ nguyên</td><td>Φ((k + 0.5 − μ)/σ)</td></tr>
<tr><td>P(X &lt; k)</td><td>P(X ≤ k − 1)</td><td>Φ((k − 0.5 − μ)/σ)</td></tr>
<tr><td>P(X ≥ k)</td><td>giữ nguyên</td><td>1 − Φ((k − 0.5 − μ)/σ)</td></tr>
<tr><td>P(X &gt; k)</td><td>P(X ≥ k + 1)</td><td>1 − Φ((k + 0.5 − μ)/σ)</td></tr>
<tr><td>P(X = k)</td><td>P(k ≤ X ≤ k)</td><td>Φ((k + 0.5 − μ)/σ) − Φ((k − 0.5 − μ)/σ)</td></tr>
<tr><td>P(a ≤ X ≤ b)</td><td>giữ nguyên</td><td>Φ((b + 0.5 − μ)/σ) − Φ((a − 0.5 − μ)/σ)</td></tr>
<tr><td>P(a &lt; X &lt; b)</td><td>P(a + 1 ≤ X ≤ b − 1)</td><td>Φ((b − 0.5 − μ)/σ) − Φ((a + 0.5 − μ)/σ)</td></tr>
</tbody>
</table>
<p>Chương trình sau kiểm cả năm dòng đầu cho X ~ Bin(100; 0.3), k = 35: so sánh đáp số chính xác, có hiệu chỉnh và không hiệu chỉnh.</p>
<pre><code class="language-python">import math
from statistics import NormalDist

def pmf(n, p, k):
    return math.comb(n, k) * p ** k * (1 - p) ** (n - k)

n, p, k = 100, 0.3, 35
mu = n * p
sd = math.sqrt(n * p * (1 - p))
N = NormalDist(mu, sd)
print("X ~ Bin(%d, %s): mean %.0f, sd %.4f, k = %d" % (n, p, mu, sd, k))
rows = [
    ("P(X &lt;= k)", sum(pmf(n, p, j) for j in range(0, k + 1)), N.cdf(k + 0.5), N.cdf(k)),
    ("P(X &lt;  k)", sum(pmf(n, p, j) for j in range(0, k)), N.cdf(k - 0.5), N.cdf(k)),
    ("P(X &gt;= k)", sum(pmf(n, p, j) for j in range(k, n + 1)), 1 - N.cdf(k - 0.5), 1 - N.cdf(k)),
    ("P(X &gt;  k)", sum(pmf(n, p, j) for j in range(k + 1, n + 1)), 1 - N.cdf(k + 0.5), 1 - N.cdf(k)),
    ("P(X =  k)", pmf(n, p, k), N.cdf(k + 0.5) - N.cdf(k - 0.5), 0.0),
]
print("event       exact    corrected  uncorrected")
for name, ex, cc, nc in rows:
    print("%s  %.4f   %.4f     %.4f" % (name, ex, cc, nc))</code></pre>
<div class="out">X ~ Bin(100, 0.3): mean 30, sd 4.5826, k = 35
event       exact    corrected  uncorrected
P(X &lt;= k)  0.8839   0.8850     0.8624
P(X &lt;  k)  0.8371   0.8369     0.8624
P(X &gt;= k)  0.1629   0.1631     0.1376
P(X &gt;  k)  0.1161   0.1150     0.1376
P(X =  k)  0.0468   0.0480     0.0000</div>
<p>Đọc kết quả: cột "corrected" luôn rất sát cột "exact" (lệch tối đa 0.0012 ở dòng P(X = k)); cột "uncorrected" lệch xa và có hai lỗi đặc trưng: P(X &lt; k) và P(X ≤ k) cho cùng một số 0.8624 (mất khả năng phân biệt dấu), và P(X = k) = 0.0000. Hai câu đó đúng là những chỗ đề thi đặt bẫy.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên hiệu chỉnh, hoặc cộng 0.5 sai phía.</strong> Với "X ≤ 25" lấy 25.5 (không phải 25 hay 24.5); với "X &gt; 26" phải đổi thành X ≥ 27 rồi lấy 26.5 (không phải 27.5, và không phải 26). Hai lỗi cộng-sai-phía và quên-hiệu-chỉnh sinh ra hai phương án nhiễu hấp dẫn nhất trong đề. Cách tránh: trước khi tra bảng, luôn viết "P(…) = P(a ≤ X ≤ b)" với số nguyên, rồi mới lấy a − 0.5 và b + 0.5 — nhớ "nới ra ngoài".</p></div>
<div class="callout warn"><strong>Mẹo kiểm nhanh:</strong> sau khi đã đổi về số nguyên, hiệu chỉnh nới khoảng thêm nửa cột ở mỗi đầu CÓ dấu bằng. Vì vậy với "≤ k" hoặc "≥ k", đáp số có hiệu chỉnh luôn lớn hơn đáp số không hiệu chỉnh. Nếu bạn tính ra con số nhỏ hơn thì nghi ngờ ngay là đã cộng 0.5 sai phía.</div>

<h3>4. Xấp xỉ chuẩn cho Poisson</h3>
<p>Poisson đếm sự kiện (số request đến server, số lỗi trong log, số xe qua trạm). Khi λ lớn, số đếm đủ "dày" để hình thành chuông: Poisson với λ lớn có thể xem như tổng nhiều Poisson nhỏ độc lập (tổng hai Poisson độc lập cũng là Poisson, λ cộng lại), nên lại là cộng nhiều mảnh nhỏ như ở mục 1. Điểm khác nhị thức: tâm và phương sai trùng nhau — cùng bằng λ.</p>
<div class="formula"><span class="lbl">Xấp xỉ chuẩn cho Poisson (Montgomery 4.7)</span>Nếu X ~ Poisson(λ) thì Z = (X − λ) / √λ xấp xỉ có phân phối N(0, 1)<br>Điều kiện: λ &gt; 5</div>
<ul>
<li>λ: số sự kiện trung bình trong khoảng đang xét; E(X) = λ, V(X) = λ, nên độ lệch chuẩn là √λ — không phải λ.</li>
<li>Hiệu chỉnh ±0.5 làm y hệt nhị thức (X cũng chỉ nhận số nguyên): P(X ≤ k) ≈ Φ((k + 0.5 − λ)/√λ), P(X ≥ k) ≈ 1 − Φ((k − 0.5 − λ)/√λ), và cả bảng chuyển đổi ở mục 3 áp dụng nguyên xi với μ = λ, σ = √λ.</li>
</ul>
<table>
<thead><tr><th>Nếu… thì sao</th><th>Kết quả</th><th>Liên tưởng đời thường</th></tr></thead>
<tbody>
<tr><td>λ đổi vì đổi độ dài khoảng thời gian</td><td>λ tỉ lệ với độ dài khoảng: λ trong 10 phút = 25 thì trong 20 phút là 50; phải đổi λ <em>trước khi</em> xấp xỉ</td><td>trung bình 25 xe qua trạm mỗi 10 phút (số giả định)</td></tr>
<tr><td>λ ≤ 5 (vd λ = 2)</td><td>Poisson vẹo mạnh, chuông cắt cụt ở 0 — KHÔNG dùng xấp xỉ, tính Poisson trực tiếp</td><td>lỗi hiếm: trung bình 2 lỗi mỗi giờ</td></tr>
<tr><td>λ tăng (vd 100)</td><td>chuông gần hoàn hảo; độ rộng √λ = 10 rất nhỏ so với tâm 100</td><td>100 request mỗi giây</td></tr>
</tbody>
</table>
<p>Ví dụ Poisson đầy đủ (λ = 36, tính P(30 ≤ X ≤ 40)) nằm ở Ví dụ 3 trong mục "✍ Ví dụ tính tay" bên dưới.</p>

<h3>5. Xấp xỉ tốt đến đâu? So đáp số chính xác với xấp xỉ</h3>
<p>Hai câu hỏi tự nhiên: hiệu chỉnh có thật sự đáng công không, và sai số co lại thế nào khi n tăng? Chương trình sau quét mọi k, lấy sai số lớn nhất của P(X ≤ k) giữa cách chính xác và xấp xỉ (có và không có hiệu chỉnh), một lần với p = 0.3 và n tăng dần, một lần với n = 100 và p giảm dần.</p>
<pre><code class="language-python">import math
from statistics import NormalDist

def worst_errors(n, p):
    mu, sd = n * p, math.sqrt(n * p * (1 - p))
    N = NormalDist(mu, sd)
    cum, w1, w0 = 0.0, 0.0, 0.0
    for k in range(0, n + 1):
        cum += math.exp(math.lgamma(n + 1) - math.lgamma(k + 1) - math.lgamma(n - k + 1) + k * math.log(p) + (n - k) * math.log(1 - p))
        w1 = max(w1, abs(cum - N.cdf(k + 0.5)))
        w0 = max(w0, abs(cum - N.cdf(k)))
    return w1, w0

print("p = 0.3: largest error of P(X &lt;= k) over all k")
print("   n    with correction   without correction")
for n in (10, 20, 50, 100, 400, 1600):
    w1, w0 = worst_errors(n, 0.3)
    print("%4d       %.4f             %.4f" % (n, w1, w0))
print()
print("n = 100: how p matters")
print("   p    np    with correction   without correction")
for p in (0.5, 0.3, 0.1, 0.05, 0.02):
    w1, w0 = worst_errors(100, p)
    print("%5.2f %5.1f      %.4f             %.4f" % (p, 100 * p, w1, w0))</code></pre>
<div class="out">p = 0.3: largest error of P(X &lt;= k) over all k
   n    with correction   without correction
  10       0.0177             0.1496
  20       0.0127             0.1080
  50       0.0081             0.0692
 100       0.0058             0.0491
 400       0.0029             0.0246
1600       0.0015             0.0123

n = 100: how p matters
   p    np    with correction   without correction
 0.50  50.0      0.0003             0.0398
 0.30  30.0      0.0058             0.0491
 0.10  10.0      0.0175             0.0832
 0.05   5.0      0.0267             0.1160
 0.02   2.0      0.0428             0.1767</div>
<p>Rút ra: (1) hiệu chỉnh giảm sai số ít nhất khoảng 4 lần ở mọi dòng (ở p = 0.3 khoảng 8–9 lần; n = 100: 0.0058 so với 0.0491); (2) khi n tăng 4 lần thì sai số có hiệu chỉnh giảm khoảng một nửa (0.0058 → 0.0029 → 0.0015), đúng nhịp 1/√n; (3) khi p co lại thì np co theo và sai số tăng vọt (p = 0.02, np = 2: 0.0428 với hiệu chỉnh) — khớp với điều kiện np &gt; 5. Ngoài ra xấp xỉ chuẩn thường tốt ở phần thân chuông và kém hơn ở đuôi xa, nên đừng dùng nó để ước lượng những xác suất cực nhỏ.</p>
<p>Cuối cùng, một cách kiểm "bằng mắt": mô phỏng nhị thức thật 20 000 lần rồi đếm tần suất (Monte Carlo — lặp thí nghiệm ngẫu nhiên nhiều lần để thấy xác suất; <code>random.seed(291)</code> cố định để ai chạy cũng ra đúng số này). Ta so tần suất với đáp số chính xác và hai kiểu xấp xỉ.</p>
<pre><code class="language-python">import math
import random
from statistics import NormalDist

random.seed(291)
n, p, trials = 100, 0.3, 20000
counts = {}
for _ in range(trials):
    x = 0
    for _ in range(n):
        if random.random() &lt; p:
            x += 1
    counts[x] = counts.get(x, 0) + 1

def pmf(k):
    return math.comb(n, k) * p ** k * (1 - p) ** (n - k)

N = NormalDist(n * p, math.sqrt(n * p * (1 - p)))
ge35 = sum(c for x, c in counts.items() if x &gt;= 35) / trials
eq30 = counts.get(30, 0) / trials
print("trials = %d, each trial = %d Bernoulli(%.1f) draws" % (trials, n, p))
print("P(X &gt;= 35): simulated %.4f | exact %.4f | normal corrected %.4f | normal uncorrected %.4f"
      % (ge35, sum(pmf(k) for k in range(35, n + 1)), 1 - N.cdf(34.5), 1 - N.cdf(35)))
print("P(X = 30):  simulated %.4f | exact %.4f | normal corrected %.4f | normal uncorrected %.4f"
      % (eq30, pmf(30), N.cdf(30.5) - N.cdf(29.5), 0.0))
print("simulated mean = %.3f (theory 30), simulated sd = %.3f (theory %.3f)" % (
    sum(x * c for x, c in counts.items()) / trials,
    math.sqrt(sum((x - 30) ** 2 * c for x, c in counts.items()) / trials),
    N.stdev))</code></pre>
<div class="out">trials = 20000, each trial = 100 Bernoulli(0.3) draws
P(X &gt;= 35): simulated 0.1641 | exact 0.1629 | normal corrected 0.1631 | normal uncorrected 0.1376
P(X = 30):  simulated 0.0861 | exact 0.0868 | normal corrected 0.0869 | normal uncorrected 0.0000
simulated mean = 30.034 (theory 30), simulated sd = 4.607 (theory 4.583)</div>
<p>Tần suất mô phỏng 0.1641 và 0.0861 gần với chính xác (0.1629 và 0.0868) và với xấp xỉ có hiệu chỉnh (0.1631 và 0.0869); còn xấp xỉ không hiệu chỉnh cho 0.1376 và 0 — sai nhìn thấy ngay. Đây là lý do phải nhớ ±0.5.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Nhận dạng</span><span class="lz-d">Bin(n, p) hay Poisson(λ)? Đề ghi "approximate" nghĩa là dùng chuẩn.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Kiểm điều kiện</span><span class="lz-d">np &gt; 5 và n(1 − p) &gt; 5 (nhị thức); λ &gt; 5 (Poisson).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Tâm và độ rộng</span><span class="lz-d">μ = np, σ = √(np(1 − p)); hoặc μ = λ, σ = √λ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đổi về số nguyên, ±0.5</span><span class="lz-d">Đổi &lt; &gt; thành ≤ ≥, rồi lấy k + 0.5 (cho ≤) hoặc k − 0.5 (cho ≥).</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Chuẩn hoá và tra Φ</span><span class="lz-d">z = (giá trị − μ)/σ, làm tròn 2 chữ số, tra bảng, ghép xác suất.</span></div>
</div>

<h3>✍ Ví dụ tính tay</h3>
<p><strong>Ví dụ 1 (dễ: "at most").</strong> Một hệ thống gửi 200 request độc lập; mỗi request thất bại với xác suất 0.1 (số ví dụ). Dùng phân phối chuẩn xấp xỉ xác suất có nhiều nhất 25 request thất bại.</p>
<ol>
<li>Nhận dạng: "at most 25" nghĩa ≤ 25; X ~ Bin(n = 200, p = 0.1); "approximate" nghĩa dùng chuẩn.</li>
<li>Kiểm điều kiện: np = 200 × 0.1 = 20 &gt; 5 và n(1 − p) = 180 &gt; 5 ✓.</li>
<li>μ = np = 20; σ² = np(1 − p) = 200 × 0.1 × 0.9 = 18; σ = √18 ≈ 4.2426.</li>
<li>Hiệu chỉnh: P(X ≤ 25) → dùng 25 + 0.5 = 25.5.</li>
<li>z = (25.5 − 20) / 4.2426 = 1.2964 ≈ 1.30.</li>
<li>Tra bảng: Φ(1.30) = 0.9032. Kết quả: <strong>P(X ≤ 25) ≈ 0.9032</strong>.</li>
</ol>
<p>Nghĩa là: khoảng 90% số lần, một đợt 200 request sẽ có không quá 25 request hỏng. Chạy Python kiểm — cũng in kết quả của lỗi quên hiệu chỉnh và đáp số chính xác:</p>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()
n, p, k = 200, 0.1, 25
mu = n * p
var = n * p * (1 - p)
sd = math.sqrt(var)
print("np = %.1f, n(1-p) = %.1f, variance = %.1f, sd = %.4f" % (mu, n * (1 - p), var, sd))
z = (k + 0.5 - mu) / sd
print("corrected:   z = (%.1f - %.1f) / %.4f = %.4f -&gt; table z = %.2f -&gt; %.4f" % (k + 0.5, mu, sd, z, round(z, 2), Z.cdf(round(z, 2))))
z0 = (k - mu) / sd
print("uncorrected: z = (%d - %.1f) / %.4f = %.4f -&gt; table z = %.2f -&gt; %.4f" % (k, mu, sd, z0, round(z0, 2), Z.cdf(round(z0, 2))))
exact = sum(math.comb(n, j) * p ** j * (1 - p) ** (n - j) for j in range(0, k + 1))
print("exact binomial P(X &lt;= %d) = %.4f" % (k, exact))
print("corrected, no table rounding = %.4f" % Z.cdf(z))</code></pre>
<div class="out">np = 20.0, n(1-p) = 180.0, variance = 18.0, sd = 4.2426
corrected:   z = (25.5 - 20.0) / 4.2426 = 1.2964 -&gt; table z = 1.30 -&gt; 0.9032
uncorrected: z = (25 - 20.0) / 4.2426 = 1.1785 -&gt; table z = 1.18 -&gt; 0.8810
exact binomial P(X &lt;= 25) = 0.8995
corrected, no table rounding = 0.9026</div>
<p>Đáp số xấp xỉ tra bảng 0.9032; nếu không làm tròn z thì 0.9026 (lệch do làm tròn khi tra bảng; đề thi sẽ chọn 0.9032 vì bảng chỉ có z hai chữ số). Đáp số chính xác 0.8995; không hiệu chỉnh cho 0.8810. Đề ghi "approximate" nên đáp án là 0.9032.</p>

<p><strong>Ví dụ 2 (vừa: "at least" và "exactly").</strong> Trong 150 lượt nộp bài (số ví dụ), mỗi lượt bị CI báo lỗi với xác suất 0.4, độc lập nhau. Dùng xấp xỉ chuẩn tính (a) xác suất có ít nhất 70 lượt lỗi, (b) xác suất có đúng 60 lượt lỗi.</p>
<ol>
<li>Nhận dạng: X ~ Bin(150; 0.4); np = 60 &gt; 5, n(1 − p) = 90 &gt; 5 ✓.</li>
<li>μ = 60; σ² = 150 × 0.4 × 0.6 = 36; σ = 6.</li>
<li>(a) "at least 70" nghĩa ≥ 70 → dùng 70 − 0.5 = 69.5; z = (69.5 − 60)/6 = 1.5833 ≈ 1.58; P = 1 − Φ(1.58) = 1 − 0.9429 = <strong>0.0571</strong>.</li>
<li>(b) "exactly 60" nghĩa X = 60 → kẹp giữa 59.5 và 60.5: z từ (59.5 − 60)/6 = −0.0833 ≈ −0.08 đến (60.5 − 60)/6 = 0.0833 ≈ 0.08; P = Φ(0.08) − Φ(−0.08) = 0.5319 − 0.4681 = <strong>0.0638</strong>.</li>
</ol>
<p>Nghĩa là: khoảng 5.7% số lần có từ 70 lượt lỗi trở lên; và chỉ khoảng 6.4% số lần đúng 60 lượt lỗi dù 60 là giá trị kỳ vọng — vì có nhiều giá trị khác cũng "gần" đỉnh. Kiểm:</p>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()

def pmf(n, p, k):
    return math.comb(n, k) * p ** k * (1 - p) ** (n - k)

n, p = 150, 0.4
mu = n * p
sd = math.sqrt(n * p * (1 - p))
print("np = %.0f, n(1-p) = %.0f, sd = %.4f" % (mu, n * (1 - p), sd))
k = 70
z = (k - 0.5 - mu) / sd
print("(a) P(X &gt;= %d): z = (%.1f - %.0f) / %.0f = %.4f -&gt; z = %.2f" % (k, k - 0.5, mu, sd, z, round(z, 2)))
print("    table: 1 - %.4f = %.4f" % (Z.cdf(round(z, 2)), 1 - Z.cdf(round(z, 2))))
print("    exact: %.4f" % sum(pmf(n, p, j) for j in range(k, n + 1)))
k = 60
za = (k - 0.5 - mu) / sd
zb = (k + 0.5 - mu) / sd
print("(b) P(X = %d): z from %.4f to %.4f -&gt; %.2f to %.2f" % (k, za, zb, round(za, 2), round(zb, 2)))
print("    table: %.4f - %.4f = %.4f" % (Z.cdf(round(zb, 2)), Z.cdf(round(za, 2)), Z.cdf(round(zb, 2)) - Z.cdf(round(za, 2))))
print("    exact: %.4f" % pmf(n, p, k))
print("    same z without rounding to 2 digits: %.4f" % (Z.cdf(zb) - Z.cdf(za)))
print("    without correction the width is 0, so P = 0 (nonsense)")</code></pre>
<div class="out">np = 60, n(1-p) = 90, sd = 6.0000
(a) P(X &gt;= 70): z = (69.5 - 60) / 6 = 1.5833 -&gt; z = 1.58
    table: 1 - 0.9429 = 0.0571
    exact: 0.0575
(b) P(X = 60): z from -0.0833 to 0.0833 -&gt; -0.08 to 0.08
    table: 0.5319 - 0.4681 = 0.0638
    exact: 0.0664
    same z without rounding to 2 digits: 0.0664
    without correction the width is 0, so P = 0 (nonsense)</div>
<p>(a) khớp: 0.0571 so với chính xác 0.0575. (b) tra bảng ra 0.0638 và chính xác 0.0664: lệch do làm tròn z về 0.08 khi tra bảng; không làm tròn z thì đáp số xấp xỉ đúng 0.0664. Trong đề thi bạn chọn phương án gần 0.0638 nhất (nhiều khi đề cho sẵn các giá trị Φ).</p>

<p><strong>Ví dụ 3 (Poisson: "between … inclusive").</strong> Số dòng lỗi (error) trong log của một dịch vụ mỗi giờ có phân phối Poisson với trung bình 36 (số ví dụ). Dùng xấp xỉ chuẩn tính xác suất trong một giờ có từ 30 đến 40 dòng lỗi (cả hai đầu).</p>
<ol>
<li>Nhận dạng: X ~ Poisson(36); λ = 36 &gt; 5 ✓. μ = 36; σ = √36 = 6.</li>
<li>"từ 30 đến 40" (cả hai đầu) → P(30 ≤ X ≤ 40) → kẹp từ 29.5 đến 40.5.</li>
<li>z<sub>dưới</sub> = (29.5 − 36)/6 = −1.0833 ≈ −1.08; z<sub>trên</sub> = (40.5 − 36)/6 = 0.75.</li>
<li>P = Φ(0.75) − Φ(−1.08) = 0.7734 − 0.1401 = <strong>0.6333</strong>.</li>
</ol>
<p>Nghĩa là: khoảng 63% số giờ có từ 30 đến 40 dòng lỗi. Kiểm:</p>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()

def pois(lam, k):
    return math.exp(-lam + k * math.log(lam) - math.lgamma(k + 1))

lam = 36
sd = math.sqrt(lam)
print("lambda = %d &gt; 5 -&gt; use normal with mean %d and sd %.0f" % (lam, lam, sd))
a, b = 30, 40
za = (a - 0.5 - lam) / sd
zb = (b + 0.5 - lam) / sd
print("P(%d &lt;= X &lt;= %d): z from %.4f to %.4f -&gt; %.2f to %.2f" % (a, b, za, zb, round(za, 2), round(zb, 2)))
print("table: %.4f - %.4f = %.4f" % (Z.cdf(round(zb, 2)), Z.cdf(round(za, 2)), Z.cdf(round(zb, 2)) - Z.cdf(round(za, 2))))
print("exact Poisson: %.4f" % sum(pois(lam, k) for k in range(a, b + 1)))
print("uncorrected (%d to %d): %.4f" % (a, b, Z.cdf((b - lam) / sd) - Z.cdf((a - lam) / sd)))</code></pre>
<div class="out">lambda = 36 &gt; 5 -&gt; use normal with mean 36 and sd 6
P(30 &lt;= X &lt;= 40): z from -1.0833 to 0.7500 -&gt; -1.08 to 0.75
table: 0.7734 - 0.1401 = 0.6333
exact Poisson: 0.6392
uncorrected (30 to 40): 0.5889</div>
<p>Xấp xỉ 0.6333, chính xác theo Poisson 0.6392 (lệch chủ yếu do bản thân phép xấp xỉ: không làm tròn z thì được 0.6340, chỉ khoảng 0.0007 là do làm tròn z khi tra bảng), không hiệu chỉnh 0.5889 — thấp hơn nhiều vì bỏ mất một cột ở mỗi đầu.</p>

<p><strong>Ví dụ 4 (khó, kiểu FE: bất đẳng thức ngặt hai phía).</strong> Một nhà máy ghi nhận 5% linh kiện lỗi (số ví dụ). Chọn ngẫu nhiên 400 linh kiện. Dùng xấp xỉ chuẩn tính xác suất số linh kiện lỗi lớn hơn 15 và nhỏ hơn 25.</p>
<ol>
<li>Nhận dạng: X ~ Bin(400; 0.05); np = 20 &gt; 5; n(1 − p) = 380 &gt; 5 ✓. "greater than 15 and smaller than 25" = ngặt cả hai đầu: P(15 &lt; X &lt; 25).</li>
<li>Đổi về số nguyên: 15 &lt; X &lt; 25 ⇔ 16 ≤ X ≤ 24. Hiệu chỉnh: kẹp từ 15.5 đến 24.5 (không phải 14.5 và 25.5).</li>
<li>μ = 20; σ² = 400 × 0.05 × 0.95 = 19; σ = √19 ≈ 4.3589.</li>
<li>z = (24.5 − 20)/4.3589 = 1.0324 ≈ 1.03, và đầu dưới đối xứng: (15.5 − 20)/4.3589 = −1.0324 ≈ −1.03.</li>
<li>P = Φ(1.03) − Φ(−1.03) = 0.8485 − 0.1515 = <strong>0.6970</strong>.</li>
</ol>
<p>Nghĩa là: khoảng 70% số lần lô 400 linh kiện có từ 16 đến 24 chiếc lỗi. Kiểm, kèm hai phương án nhiễu điển hình:</p>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()

def pmf(n, p, k):
    return math.comb(n, k) * p ** k * (1 - p) ** (n - k)

n, p = 400, 0.05
mu = n * p
sd = math.sqrt(n * p * (1 - p))
print("np = %.0f, n(1-p) = %.0f, variance = %.0f, sd = %.4f" % (mu, n * (1 - p), n * p * (1 - p), sd))
print("P(15 &lt; X &lt; 25) = P(16 &lt;= X &lt;= 24)")
z = (24.5 - mu) / sd
print("z = +-(24.5 - 20) / %.4f = +-%.4f -&gt; +-%.2f" % (sd, z, round(z, 2)))
t = Z.cdf(round(z, 2))
print("table: %.4f - %.4f = %.4f" % (t, 1 - t, 2 * t - 1))
print("exact: %.4f" % sum(pmf(n, p, k) for k in range(16, 25)))
print("no correction (15 and 25): %.4f" % (Z.cdf(5 / sd) - Z.cdf(-5 / sd)))
print("wrong direction (14.5 and 25.5, i.e. 15..25 inclusive): %.4f" % (Z.cdf(5.5 / sd) - Z.cdf(-5.5 / sd)))</code></pre>
<div class="out">np = 20, n(1-p) = 380, variance = 19, sd = 4.3589
P(15 &lt; X &lt; 25) = P(16 &lt;= X &lt;= 24)
z = +-(24.5 - 20) / 4.3589 = +-1.0324 -&gt; +-1.03
table: 0.8485 - 0.1515 = 0.6970
exact: 0.6990
no correction (15 and 25): 0.7487
wrong direction (14.5 and 25.5, i.e. 15..25 inclusive): 0.7930</div>
<p>Đáp án đúng 0.6970 (chính xác 0.6990). Hai phương án nhiễu hấp dẫn: 0.7487 (không hiệu chỉnh: lấy 15 và 25 thẳng) và 0.7930 (hiểu "lớn hơn 15, nhỏ hơn 25" thành 15 ≤ X ≤ 25 rồi nới ra 14.5 và 25.5). Cả hai đều sai nhưng nhìn "có lý" vì chỉ lệch vài phần trăm — đó chính là cái bẫy.</p>
<div class="callout ok"><strong>Dạng đề thật (rút từ đề PT/FE):</strong> đề cho một quy trình có tỉ lệ lỗi vài phần trăm, chọn vài trăm sản phẩm, hỏi xác suất số sản phẩm lỗi "greater than a and smaller than b" — đúng dạng Ví dụ 4. Hai dạng thật khác: Poisson trung bình hai chục với "no more than" một số cận dưới trung bình (đáp án có hiệu chỉnh khác đáp án không hiệu chỉnh), và nhị thức n vài trăm, p = 0.4 với "less than or equal to".</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Ngoài các chương trình đã chạy ở trên, chương trình sau cho thấy mặt còn lại của xấp xỉ: khi nào nó phải nhường chỗ. Cách chạy: lưu thành tệp <code>.py</code>, <code>python3 ten.py</code> (Mac) / <code>py ten.py</code> (Windows).</p>
<p><strong>(a) Khi điều kiện KHÔNG thoả — dùng Poisson hoặc chính xác, không dùng chuẩn.</strong> X ~ Bin(50; 0.04) có np = 2. Ta so P(X ≤ k) chính xác với hai xấp xỉ: Poisson(np) (nhị thức với p nhỏ gần giống Poisson, dùng λ = np) và chuẩn có hiệu chỉnh.</p>
<pre><code class="language-python">import math
from statistics import NormalDist

def pmf(n, p, k):
    return math.comb(n, k) * p ** k * (1 - p) ** (n - k)

def pois(lam, k):
    return math.exp(-lam + k * math.log(lam) - math.lgamma(k + 1))

n, p = 50, 0.04
lam = n * p
N = NormalDist(lam, math.sqrt(n * p * (1 - p)))
print("X ~ Bin(%d, %s): np = %.1f (rule fails)" % (n, p, lam))
print(" k   exact  Poisson  normal(corrected)")
ce = cp = 0.0
for k in range(0, 7):
    ce += pmf(n, p, k)
    cp += pois(lam, k)
    print("%2d  %.4f  %.4f   %.4f" % (k, ce, cp, N.cdf(k + 0.5)))
print("normal gives P(X &lt;= -1) = %.4f, which should be 0" % N.cdf(-0.5))</code></pre>
<div class="out">X ~ Bin(50, 0.04): np = 2.0 (rule fails)
 k   exact  Poisson  normal(corrected)
 0  0.1299  0.1353   0.1395
 1  0.4005  0.4060   0.3591
 2  0.6767  0.6767   0.6409
 3  0.8609  0.8571   0.8605
 4  0.9510  0.9473   0.9644
 5  0.9856  0.9834   0.9942
 6  0.9964  0.9955   0.9994
normal gives P(X &lt;= -1) = 0.0356, which should be 0</div>
<p>Cột Poisson bám chính xác rất sát (0.1353 so với 0.1299, 0.4060 so với 0.4005), còn cột chuẩn lệch lên đến 0.0414 (k = 1: 0.3591 so với 0.4005) và còn cho "P(X ≤ −1) = 0.0356" — một xác suất dương cho giá trị không thể có. Đó là dấu hiệu chuông bị cắt cụt.</p>
<p><strong>(b) Ứng dụng: chọn sức chứa.</strong> Ở phần "Ở công ty làm thế nào" bên dưới.</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p><strong>(a) Các dạng câu của phần này trong PT/FE.</strong> Đề thật cho: số lần thử n lớn và xác suất p (hoặc trung bình λ), rồi hỏi một xác suất dạng "less than or equal to", "no more than", "greater than … and smaller than …". Gần như luôn là câu có số, phương án gồm đáp số đúng và các đáp số của lỗi quen thuộc: (1) quên hiệu chỉnh; (2) cộng 0.5 sai phía (đặc biệt với "greater than" và "less than" ngặt); (3) lấy bù 1 − P; (4) quên căn hoặc dùng np thay σ; (5) đôi khi phương án "None of the other choices". Thỉnh thoảng có câu khái niệm: điều kiện nào cho phép dùng xấp xỉ. Đề thường cho kèm các giá trị Φ (ví dụ "Let P(Z ≤ 1.5) = 0.9332") — dùng đúng các số đó.</p>
<p><strong>(b) Sáu câu trắc nghiệm kiểu đề thật</strong> (số khác đề thật; đáp số kiểm ở <code>chay/mas291-d4-8-xap-xi-chuan-di-sau/10-de.py</code>). Chương trình đó in đủ các số dưới đây:</p>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()

def t(z):
    return Z.cdf(round(z, 2))

# Q1: X ~ Bin(250, 0.4), P(X &lt;= 110)
n, p = 250, 0.4
mu, sd = n * p, math.sqrt(n * p * (1 - p))
print("Q1 mu=%.0f sd=%.4f  correct %.4f | no correction %.4f | wrong sign %.4f | complement %.4f" % (
    mu, sd, t((110.5 - mu) / sd), t((110 - mu) / sd), t((109.5 - mu) / sd), 1 - t((110.5 - mu) / sd)))
# Q2: X ~ Bin(80, 0.5), P(X &gt;= 48)
n, p = 80, 0.5
mu, sd = n * p, math.sqrt(n * p * (1 - p))
print("Q2 mu=%.0f sd=%.4f  correct %.4f | no correction %.4f | wrong sign %.4f | complement %.4f" % (
    mu, sd, 1 - t((47.5 - mu) / sd), 1 - t((48 - mu) / sd), 1 - t((48.5 - mu) / sd), t((47.5 - mu) / sd)))
# Q3: X ~ Bin(500, 0.06), 25 &lt; X &lt; 35
n, p = 500, 0.06
mu, sd = n * p, math.sqrt(n * p * (1 - p))
def mid(a, b):
    return t((b - mu) / sd) - t((a - mu) / sd)
print("Q3 mu=%.0f sd=%.4f  correct %.4f | no correction %.4f | inclusive ends %.4f | complement %.4f" % (mu, sd, mid(25.5, 34.5), mid(25, 35), mid(24.5, 35.5), 1 - mid(25.5, 34.5)))
# Q4: Poisson lambda = 20, P(X &gt; 26)
lam = 20
sd = math.sqrt(lam)
print("Q4 sd=%.4f  correct %.4f | no correction %.4f | wrong sign %.4f | complement %.4f" % (
    sd, 1 - t((26.5 - lam) / sd), 1 - t((26 - lam) / sd), 1 - t((27.5 - lam) / sd), t((26.5 - lam) / sd)))
# Q5: which case satisfies np &gt; 5 and n(1-p) &gt; 5
for n, p in [(100, 0.04), (30, 0.15), (200, 0.02), (60, 0.12)]:
    print("Q5 n=%d p=%.2f np=%.1f n(1-p)=%.1f ok=%s" % (n, p, n * p, n * (1 - p), n * p &gt; 5 and n * (1 - p) &gt; 5))
# Q6: X ~ Bin(100, 0.5), P(X = 55)
n, p = 100, 0.5
mu, sd = n * p, math.sqrt(n * p * (1 - p))
print("Q6 sd=%.0f  correct %.4f | no correction %.4f | exact %.4f | one-sided P(X&lt;=55) %.4f" % (
    sd, t((55.5 - mu) / sd) - t((54.5 - mu) / sd), 0.0, math.comb(n, 55) * 0.5 ** n, t((55.5 - mu) / sd)))
print("Q6 distractor: 55.5 only (P(X&lt;=55)) =", round(t(1.1), 4), "; z=1.1 minus z=1.0 =", round(t(1.1) - t(1.0), 4))</code></pre>
<div class="out">Q1 mu=100 sd=7.7460  correct 0.9131 | no correction 0.9015 | wrong sign 0.8907 | complement 0.0869
Q2 mu=40 sd=4.4721  correct 0.0465 | no correction 0.0367 | wrong sign 0.0287 | complement 0.9535
Q3 mu=30 sd=5.3104  correct 0.6047 | no correction 0.6528 | inclusive ends 0.7017 | complement 0.3953
Q4 sd=4.4721  correct 0.0735 | no correction 0.0901 | wrong sign 0.0465 | complement 0.9265
Q5 n=100 p=0.04 np=4.0 n(1-p)=96.0 ok=False
Q5 n=30 p=0.15 np=4.5 n(1-p)=25.5 ok=False
Q5 n=200 p=0.02 np=4.0 n(1-p)=196.0 ok=False
Q5 n=60 p=0.12 np=7.2 n(1-p)=52.8 ok=True
Q6 sd=5  correct 0.0484 | no correction 0.0000 | exact 0.0485 | one-sided P(X&lt;=55) 0.8643
Q6 distractor: 55.5 only (P(X&lt;=55)) = 0.8643 ; z=1.1 minus z=1.0 = 0.023</div>
<p><strong>Câu 1.</strong> X ~ Bin(250; 0.4). Dùng xấp xỉ chuẩn, P(X ≤ 110) xấp xỉ bằng: A. 0.9015 &nbsp; B. <strong>0.9131</strong> &nbsp; C. 0.8907 &nbsp; D. 0.0869.<br><strong>Đáp án B.</strong> μ = 100, σ = √60 = 7.7460; "≤ 110" → 110.5; z = 10.5/7.746 = 1.3555 ≈ 1.36; Φ(1.36) = 0.9131. A là quên hiệu chỉnh (z = 1.29); C là cộng nhầm phía (109.5); D là lấy bù 1 − 0.9131 — hấp dẫn nếu nhầm "≤" thành "đuôi phải", nhưng 110 &gt; μ = 100 nên xác suất phải lớn hơn 0.5, loại D ngay.</p>
<p><strong>Câu 2.</strong> X ~ Bin(80; 0.5). Xấp xỉ P(X ≥ 48): A. 0.0367 &nbsp; B. 0.9535 &nbsp; C. <strong>0.0465</strong> &nbsp; D. 0.0287.<br><strong>Đáp án C.</strong> μ = 40, σ = √20 = 4.4721; "≥ 48" → 47.5; z = 7.5/4.4721 = 1.6771 ≈ 1.68; 1 − Φ(1.68) = 1 − 0.9535 = 0.0465. A: không hiệu chỉnh (z = 1.79). B: quên lấy phần bù, đúng xác suất P(X ≤ 47) — vô lý vì 48 &gt; μ nên "≥ 48" phải nhỏ hơn 0.5. D: nhầm thành 48.5 (cộng thay vì trừ).</p>
<p><strong>Câu 3.</strong> X ~ Bin(500; 0.06). Xấp xỉ xác suất số lần thành công lớn hơn 25 và nhỏ hơn 35: A. 0.6528 &nbsp; B. 0.7017 &nbsp; C. 0.3953 &nbsp; D. <strong>0.6047</strong>.<br><strong>Đáp án D.</strong> μ = 30, σ = √28.2 = 5.3104; 25 &lt; X &lt; 35 ⇔ 26 ≤ X ≤ 34 → kẹp 25.5 đến 34.5; z = ±4.5/5.3104 = ±0.8475 ≈ ±0.85; P = Φ(0.85) − Φ(−0.85) = 2Φ(0.85) − 1 = 0.6047 (bảng 4 chữ số Φ(0.85) = 0.8023 cho 0.6046, lệch 0.0001 do làm tròn). A: không hiệu chỉnh (25 và 35). B: coi là 25 ≤ X ≤ 35 rồi nới 24.5 và 35.5. C: lấy bù 1 − 0.6047 (đuôi ngoài).</p>
<p><strong>Câu 4.</strong> Số request đến mỗi phút là Poisson với trung bình 20 (số ví dụ). Xấp xỉ chuẩn cho P(X &gt; 26): A. 0.0901 &nbsp; B. 0.9265 &nbsp; C. 0.0465 &nbsp; D. <strong>0.0735</strong>.<br><strong>Đáp án D.</strong> μ = 20, σ = √20 = 4.4721; "&gt; 26" ⇔ X ≥ 27 → 26.5; z = 6.5/4.4721 = 1.4535 ≈ 1.45; 1 − Φ(1.45) = 1 − 0.9265 = 0.0735. A: không hiệu chỉnh (z = 1.34). B: quên phần bù. C: dùng 27.5 (nhầm "&gt;" vừa đổi thành 27 rồi lại cộng thêm 0.5).</p>
<p><strong>Câu 5 (khái niệm).</strong> Trường hợp nào dùng được xấp xỉ chuẩn cho nhị thức theo Montgomery? A. n = 100, p = 0.04 &nbsp; B. n = 30, p = 0.15 &nbsp; C. n = 200, p = 0.02 &nbsp; D. <strong>n = 60, p = 0.12</strong>.<br><strong>Đáp án D.</strong> D: np = 7.2 &gt; 5 và n(1 − p) = 52.8 &gt; 5 ✓. A: np = 4; B: np = 4.5; C: np = 4 — đều không đạt np &gt; 5. Phương án C hấp dẫn vì n = 200 "rất lớn" nhưng n lớn chưa đủ, p quá nhỏ.</p>
<p><strong>Câu 6.</strong> X ~ Bin(100; 0.5). Xấp xỉ P(X = 55): A. 0.8643 &nbsp; B. <strong>0.0484</strong> &nbsp; C. 0 &nbsp; D. 0.0230.<br><strong>Đáp án B.</strong> μ = 50, σ = 5; kẹp 54.5 đến 55.5; z từ 0.9 đến 1.1; Φ(1.1) − Φ(0.9) = 0.8643 − 0.8159 = 0.0484 (chính xác 0.0485). A: chỉ lấy một đầu Φ(1.1) = P(X ≤ 55). C: không hiệu chỉnh, độ rộng bằng 0. D: lấy Φ(1.1) − Φ(1.0) — lệch cả hai đầu.</p>
<p><strong>(c) Mẹo làm nhanh và tự kiểm.</strong> (1) So giá trị với tâm μ trước: nếu giá trị lớn hơn μ thì P(X ≤ …) &gt; 0.5 và P(X ≥ …) &lt; 0.5 — loại ngay nửa số phương án. (2) Xác suất phải nằm trong [0, 1] và "giữa hai đầu đối xứng quanh μ" luôn dương. (3) Một lời giải đúng có dòng "kẹp k − 0.5 … k + 0.5" rõ ràng; thiếu dòng đó thường là sai. (4) Nếu hai phương án gần nhau (0.0465 và 0.0367), hỏi: phương án nào đã làm bước ±0.5 đúng phía? Chỉ đúng một phương án có bước đó. (5) Tra bảng làm tròn z về 2 chữ số, chênh ở chữ số thứ 4 là bình thường.</p>
<p><strong>(d) Bẫy hay sai:</strong> quên ±0.5; cộng 0.5 sai phía với "&gt;" và "&lt;" ngặt; dùng phương sai thay độ lệch chuẩn; quên phần bù cho "≥"/"&gt;"; không kiểm np và n(1 − p); với Poisson, quên đổi λ khi đổi khoảng thời gian.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "xấp xỉ" nhưng đề lại cho phép tính chính xác.</strong> Nếu đề ghi rõ "use the normal distribution to approximate", đáp án là số xấp xỉ có hiệu chỉnh, kể cả khi bạn tính nhị thức chính xác bằng Python ra con số khác (như 0.8995 so với 0.9032 ở Ví dụ 1). Nếu đề chỉ hỏi "find the probability" cho nhị thức và n nhỏ, tính chính xác. Cách tránh: đọc kỹ từ "approximate" và chọn phương án gần với số xấp xỉ có hiệu chỉnh.</p></div>

<h3>Ở công ty làm thế nào</h3>
<p><strong>Chọn sức chứa.</strong> Một dịch vụ có 1 000 người dùng, mỗi người đang kết nối đồng thời với xác suất 0.2, độc lập (giả định). Muốn cấp k kết nối sao cho xác suất bị quá tải P(X &gt; k) ≤ 0.01. Với X ~ Bin(1000; 0.2): μ = 200, σ = 12.6491; z<sub>0.01</sub> = 2.3263. Cần k + 0.5 ≥ μ + 2.3263σ. Chương trình tính cả xấp xỉ lẫn đáp số chính xác bằng vòng cộng nhị thức:</p>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()
n, p = 1000, 0.2
mu = n * p
sd = math.sqrt(n * p * (1 - p))
print("mean %.0f, sd %.4f" % (mu, sd))
zc = Z.inv_cdf(0.99)
print("z for 99%% = %.4f" % zc)
bound = mu + zc * sd
k_norm = math.ceil(bound - 0.5)
print("normal: need k + 0.5 &gt;= %.3f, so k = %d" % (bound, k_norm))

cum = 0.0
k_exact = None
for k in range(0, n + 1):
    cum += math.exp(math.lgamma(n + 1) - math.lgamma(k + 1) - math.lgamma(n - k + 1) + k * math.log(p) + (n - k) * math.log(1 - p))
    if 1 - cum &lt;= 0.01:
        k_exact = k
        break
print("exact binomial: smallest k with P(X &gt; k) &lt;= 0.01 is k = %d" % k_exact)
for k in (k_norm - 1, k_norm):
    print("k = %d: normal P(X &gt; k) = %.4f" % (k, 1 - Z.cdf((k + 0.5 - mu) / sd)))</code></pre>
<div class="out">mean 200, sd 12.6491
z for 99% = 2.3263
normal: need k + 0.5 &gt;= 229.426, so k = 229
exact binomial: smallest k with P(X &gt; k) &lt;= 0.01 is k = 230
k = 228: normal P(X &gt; k) = 0.0121
k = 229: normal P(X &gt; k) = 0.0098</div>
<p>Xấp xỉ cho k = 229 (P(X &gt; 229) xấp xỉ 0.0098), còn đáp số chính xác là k = 230: lệch một đơn vị. Bài học thực chiến: xấp xỉ chuẩn cho "cỡ" đúng, nhưng khi cần ngưỡng chặt (SLA, dung lượng), hãy cộng thêm vài kết nối dự phòng hoặc tính chính xác bằng máy (Excel có <code>BINOM.DIST(k, n, p, TRUE)</code> cho P(X ≤ k), Python vòng lặp như trên). Xấp xỉ chuẩn vẫn hữu ích để nhẩm nhanh và để hiểu hệ thống.</p>
<p><strong>Kiểm thử A/B.</strong> Khi so tỉ lệ bấm nút của hai giao diện (số giả định), số người bấm trong n lượt xem là nhị thức, và phép kiểm định tỉ lệ ở chương sau (Montgomery 9.5, 10.6) thực chất dùng xấp xỉ chuẩn của bài này (tỉ lệ mẫu p̂ = X/n có tâm p và độ lệch chuẩn √(p(1 − p)/n)). Phần nền có ở khoá <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-2-clt">Statistics &amp; Data Science bài 4.2 — Định lý giới hạn trung tâm</a>; muốn học sâu về thiết kế thí nghiệm: <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-2-thiet-ke">bài 8.2 — Thiết kế thí nghiệm</a>.</p>
<p><strong>Cảnh báo lỗi.</strong> Số lỗi mỗi phút trên một dịch vụ thường coi là Poisson (giả định, chỉ khi các lỗi độc lập). Đặt ngưỡng báo động ở λ + 3√λ là cách nhanh nhờ xấp xỉ chuẩn. Công cụ thật: Excel (<code>NORM.DIST</code>, <code>POISSON.DIST</code>), Python (<code>statistics.NormalDist</code>), hoặc truy vấn SQL đếm theo phút rồi tính λ.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Vì sao phải cộng 0.5 khi xấp xỉ nhị thức bằng chuẩn?"</strong> Trả lời: nhị thức rời rạc, biểu đồ là các cột rộng 1 trải từ k − 0.5 đến k + 0.5; P(X ≤ k) là diện tích tới mép k + 0.5, chứ không tới k. Không hiệu chỉnh thì mất nửa cột ở mỗi đầu.</li>
<li><strong>"Khi nào không dùng xấp xỉ chuẩn cho nhị thức?"</strong> Trả lời: khi np hoặc n(1 − p) không lớn hơn 5 (Montgomery): chuông bị cắt cụt, hình vẹo; dùng nhị thức chính xác, hoặc Poisson khi p nhỏ.</li>
<li><strong>"Số lượt mua trong 10 000 lượt xem trang: dùng phân phối nào để ước lượng xác suất vượt ngưỡng?"</strong> Trả lời: nhị thức với n = 10 000; vì np lớn nên dùng chuẩn (có hiệu chỉnh) để nhẩm, hoặc tính chính xác bằng máy khi cần độ chặt.</li>
</ul>

<h3>★ Nâng cao / ngoài giáo trình (không thi)</h3>
<ul>
<li>Xấp xỉ chuẩn là trường hợp riêng của định lý giới hạn trung tâm (central limit theorem): tổng của nhiều biến độc lập có hình chuông. Sẽ học đầy đủ ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-4-clt-di-sau">bài 6.4</a>; sai số của xấp xỉ co lại theo nhịp 1/√n (tên "định lý Berry–Esseen"), khớp với bảng ở mục 5.</li>
<li>Tỉ lệ mẫu p̂ = X/n cũng có xấp xỉ chuẩn N(p, p(1 − p)/n); từ đó ra khoảng tin cậy và kiểm định cho tỉ lệ ở các chương sau.</li>
<li>Khi p rất nhỏ và n rất lớn, nhị thức gần Poisson(np) (ví dụ ở mục 🐍(a)); khi λ lớn, Poisson gần chuẩn — hai xấp xỉ nối thành một chuỗi: nhị thức → Poisson → chuẩn.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tình huống (số giả định): 400 thiết bị kết nối Wi-Fi ký túc xá; mỗi thiết bị đang truyền dữ liệu với xác suất 0.3, độc lập. Tính tay trên giấy xác suất có nhiều hơn 130 thiết bị đang truyền (X &gt; 130), bằng xấp xỉ chuẩn: ghi μ, σ, đổi về dạng ≥, lấy 130.5, tính z, tra bảng.</li>
<li>Kiểm điều kiện np và n(1 − p) trước khi tính.</li>
<li>Chạy chương trình dưới đây và so với đáp số tay của bạn; nhìn thêm đáp số chính xác và đáp số quên hiệu chỉnh.</li>
<li>Đổi p thành 0.01 và nói điều kiện nào bị phá.</li>
</ol>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()
n, p = 400, 0.3
mu = n * p
sd = math.sqrt(n * p * (1 - p))
print("mean %.0f, variance %.0f, sd %.4f" % (mu, n * p * (1 - p), sd))
z = (130.5 - mu) / sd
print("P(X &gt; 130) = P(X &gt;= 131): z = (130.5 - %.0f) / %.4f = %.4f -&gt; %.2f" % (mu, sd, z, round(z, 2)))
print("table: 1 - %.4f = %.4f" % (Z.cdf(round(z, 2)), 1 - Z.cdf(round(z, 2))))
exact = sum(math.comb(n, k) * p ** k * (1 - p) ** (n - k) for k in range(131, n + 1))
print("exact: %.4f" % exact)
print("without correction: %.4f" % (1 - Z.cdf(round((130 - mu) / sd, 2))))</code></pre>
<div class="out">mean 120, variance 84, sd 9.1652
P(X &gt; 130) = P(X &gt;= 131): z = (130.5 - 120) / 9.1652 = 1.1456 -&gt; 1.15
table: 1 - 0.8749 = 0.1251
exact: 0.1264
without correction: 0.1379</div>
<p><strong>Đạt khi:</strong> đáp số tay của bạn gần 0.1251 (z = 1.1456 ≈ 1.15, Φ(1.15) = 0.8749); đáp số chính xác 0.1264; đáp số quên hiệu chỉnh 0.1379; và bạn giải thích được vì sao p = 0.01 (np = 4) không dùng được xấp xỉ.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">normal approximation (xấp xỉ chuẩn)</span><span class="v">dùng phân phối chuẩn để tính gần đúng xác suất của nhị thức hoặc Poisson.</span></div>
<div class="kv"><span class="k">continuity correction (hiệu chỉnh liên tục)</span><span class="v">cộng/trừ 0.5 vào k để biến phân phối rời rạc thành khoảng liên tục.</span></div>
<div class="kv"><span class="k">binomial (nhị thức)</span><span class="v">Bin(n, p): số lần thành công trong n lần thử độc lập; μ = np, σ² = np(1 − p).</span></div>
<div class="kv"><span class="k">Poisson</span><span class="v">đếm sự kiện với trung bình λ; μ = σ² = λ.</span></div>
<div class="kv"><span class="k">rule of thumb (quy tắc ngón tay cái)</span><span class="v">điều kiện np &gt; 5 và n(1 − p) &gt; 5 (nhị thức), λ &gt; 5 (Poisson); là ngưỡng gần đúng.</span></div>
<div class="kv"><span class="k">standardise (chuẩn hoá)</span><span class="v">z = (giá trị − μ)/σ rồi tra bảng Φ.</span></div>
<div class="kv"><span class="k">exact (chính xác)</span><span class="v">tính đúng bằng công thức nhị thức/Poisson, để đối chiếu với xấp xỉ.</span></div>
<div class="kv"><span class="k">Monte Carlo</span><span class="v">lặp thí nghiệm ngẫu nhiên nhiều lần để ước lượng xác suất bằng tần suất.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Bin(n, p) là tổng của n phép thử nhỏ, nên khi np &gt; 5 và n(1 − p) &gt; 5 nó có hình chuông: Z = (X − np)/√(np(1 − p)) xấp xỉ N(0, 1); Poisson với λ &gt; 5 thì Z = (X − λ)/√λ.</li>
<li>Nhớ lấy căn: σ = √(np(1 − p)) hoặc √λ — phương sai chưa phải độ lệch chuẩn.</li>
<li>Hiệu chỉnh liên tục: biến rời rạc có cột rộng 1, nên P(X ≤ k) dùng k + 0.5, P(X ≥ k) dùng k − 0.5, P(X = k) kẹp k ± 0.5.</li>
<li>Trước hết đổi mọi "&lt;", "&gt;" thành "≤", "≥" bằng ±1 (P(X &gt; k) = P(X ≥ k + 1)), rồi mới ±0.5 — nới ra phía có gồm cột biên.</li>
<li>Không hiệu chỉnh thì sai rõ (mất nửa cột mỗi đầu): đây là phương án nhiễu quen thuộc trong đề.</li>
<li>Xấp xỉ chỉ là gần đúng: nếu đề đòi "approximate" thì chọn số xấp xỉ có hiệu chỉnh; khi cần ngưỡng chặt ngoài đời, tính chính xác bằng máy.</li>
</ul>

<a class="link-card" href="https://en.wikipedia.org/wiki/Continuity_correction" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Wikipedia — Continuity correction</span><span class="lc-sub">Giải thích hiệu chỉnh liên tục và các công thức ±0.5 bằng tiếng Anh, kèm ví dụ nhị thức.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/De_Moivre%E2%80%93Laplace_theorem" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Wikipedia — De Moivre–Laplace theorem</span><span class="lc-sub">Định lý lịch sử nói nhị thức với n lớn tiến về đường chuẩn; đọc phần phát biểu và hình minh hoạ.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Python — statistics (NormalDist)</span><span class="lc-sub">Tài liệu chính thức của lớp NormalDist (cdf, inv_cdf) dùng trong mọi ví dụ của bài.</span></span>
</a>
<a class="link-card" href="/exam?course=MAS291">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAS291</span><span class="lc-sub">Luyện đề PT/FE thật; tìm các câu "use the normal distribution to approximate" và thử hiệu chỉnh liên tục.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.9 — The exponential distribution: time between events, and memorylessness|||4.9 — Phân phối mũ: thời gian giữa các sự kiện, và tính không nhớ",
      slug: "mas291-d4-9-phan-phoi-mu",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Hiểu vì sao phân phối mũ có F(x) = 1 − exp(−λx) và μ = 1/λ, đơn vị của λ, cầu nối Poisson–mũ và tính không nhớ, rồi kiểm bằng Python.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 4 · Lesson 4.9 · Montgomery section 4.8 — The Exponential Distribution</span>
<h2>The exponential distribution: the waiting time between random events — and why it "forgets" how long you have already waited</h2>
<p class="lead">You open an API log and see two consecutive requests 0.3 seconds apart, then 4 seconds, then 0.1 seconds: the gaps jump around. Is there a law for such gaps? Yes: if requests arrive "randomly and independently", the gaps follow the exponential distribution, and every probability needs just one number, λ. This lesson answers four questions: where f(x) = λe<sup>−λx</sup> and F(x) = 1 − e<sup>−λx</sup> come from, why μ = 1/λ and σ² = 1/λ², <strong>what the unit of λ is and why confusing λ with the mean is the number-one trap in exams</strong>, and what memorylessness means (with a three-line proof). After it you can solve every "exponential" question of the PT/FE with a pocket calculator and check it with Python.</p>
<div class="callout ok"><strong>This lesson matches:</strong> Montgomery &amp; Runger section <strong>4.8</strong> (Exponential Distribution; if your edition numbers it one off, search by the section <em>name</em>), FLM <strong>Chapter 4 (sessions 19–26)</strong>, CLO4. On the web it is numbered 4.9 because web lesson 4.4 merges textbook sections 4.1–4.3. It builds on: probability as area and the CDF in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-4-pdf-cdf-lien-tuc">lesson 4.4</a>, mean and variance by integrals in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-5-ky-vong-lien-tuc">lesson 4.5</a>, and the Poisson distribution in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-8-poisson">lesson 3.8</a> (read 3.8 first: exponential and Poisson are two faces of one coin). You have seen a short exponential part in the video <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-pdf-cdf-deu-mu">lesson 4.2 (PDF, CDF, uniform and exponential)</a>; this lesson goes deeper: intuition, proofs, units, worked examples and exam patterns. <strong>Not taught here:</strong> the Erlang/gamma distributions (textbook 4.9) and Weibull (4.10) — mentioned only in the ★ part because they are outside the FLM. Notation follows Montgomery: variance is written <strong>V(X)</strong> or σ².</div>

<h3>0. Read the notation and the keywords before the lesson</h3>
<div class="kv-grid">
<div class="kv"><span class="k">X ~ Exp(λ)</span><span class="v">read "X has an exponential distribution with parameter λ". The tilde ~ means "has the distribution"; Exp stands for exponential. Exams usually say it in words: "X is exponentially distributed with mean …".</span></div>
<div class="kv"><span class="k">λ (read "lambda")</span><span class="v">the rate: on average how many events happen in ONE unit of time. Example: λ = 0.5 requests per second. The unit of λ is "1 per time".</span></div>
<div class="kv"><span class="k">e and e<sup>−λx</sup></span><span class="v">e ≈ 2.71828 is Euler's constant. e<sup>−λx</sup> is read "e to the minus lambda x". It equals 1 at x = 0 and shrinks toward 0 as x grows. On a calculator press the e<sup>x</sup> (or exp) key and enter a negative number.</span></div>
<div class="kv"><span class="k">ln (read "natural log")</span><span class="v">the inverse of e<sup>x</sup>: ln(e<sup>a</sup>) = a. Used when you must work BACKWARDS (known probability, find the time). Example: ln(20) ≈ 2.9957.</span></div>
<div class="kv"><span class="k">f(x), F(x), S(x)</span><span class="v">f(x) is the density (PDF), F(x) = P(X ≤ x) is the CDF, and S(x) = P(X &gt; x) = 1 − F(x) is the survival function (the probability that the event has still not happened after time x). For the exponential S(x) is the nicest, so every lesson uses it.</span></div>
<div class="kv"><span class="k">μ, σ, σ² = V(X)</span><span class="v">the mean, standard deviation and variance of X. For the exponential: μ = 1/λ, σ = 1/λ, V(X) = 1/λ².</span></div>
<div class="kv"><span class="k">P(A | B)</span><span class="v">read "the probability of A, given that B has happened" (lesson 2.4). The bar | reads "given that". Memorylessness is about P(X &gt; s + t | X &gt; s).</span></div>
<div class="kv"><span class="k">Poisson process</span><span class="v">a stream of events arriving randomly and independently, with a constant average rate λ per unit of time (lesson 3.8). The number of events in an interval of length t is Poisson with mean λt; the gap between two events is exponential.</span></div>
</div>
<p><strong>English keywords in the question that signal this type:</strong></p>
<table>
<thead><tr><th>Keyword in the exam</th><th>Meaning</th><th>What to do</th></tr></thead>
<tbody>
<tr><td>"exponentially distributed", "exponential distribution"</td><td>has an exponential distribution</td><td>use f(x) = λe<sup>−λx</sup>, x ≥ 0</td></tr>
<tr><td>"with mean …", "average time", "mean time to failure"</td><td>the average time until the event</td><td>this is μ = 1/λ, so λ = 1/μ (<strong>not</strong> λ = that number)</td></tr>
<tr><td>"at a rate of … per hour", "on average … per minute", "Poisson process"</td><td>events per unit of time</td><td>this is λ; check that its time unit matches the question</td></tr>
<tr><td>"time between", "waiting time", "interarrival time", "lifetime", "time to failure"</td><td>time between events / until the event</td><td>a continuous variable ≥ 0 ⇒ think exponential</td></tr>
<tr><td>"more than", "exceeds", "at least", "still functioning", "survives beyond"</td><td>greater than / still alive after</td><td>P(X &gt; x) = e<sup>−λx</sup> (one step, no "1 − …")</td></tr>
<tr><td>"less than", "within", "fails before", "at most"</td><td>smaller than / by that time</td><td>P(X ≤ x) = 1 − e<sup>−λx</sup></td></tr>
<tr><td>"between a and b"</td><td>lying between a and b</td><td>e<sup>−λa</sup> − e<sup>−λb</sup></td></tr>
<tr><td>"given that", "has already worked", "has already waited"</td><td>conditioning on the past</td><td>memorylessness: drop the past</td></tr>
<tr><td>"percentile", "only 10% … exceed", "warranty"</td><td>a time that matches a probability</td><td>work backwards: x = −ln(remaining fraction) / λ</td></tr>
</tbody>
</table>

<h3>1. Poisson counts, the exponential measures: one stream of events, two ways to look at it</h3>
<p><strong>The idea.</strong> Picture the requests reaching a website's API as dots dropped at random on a time axis. You can ask two questions: (1) "How many dots in 1 minute?" — a <em>counting</em> question, answered by the Poisson distribution (lesson 3.8). (2) "From now, how long until the next dot?" — a <em>waiting-time</em> question, answered by the exponential distribution. It is the same stream of events, so their formulas are linked by a very short argument.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Count in an interval t</span><span class="lz-d">Rate λ events per unit of time ⇒ the number of events N in an interval of length t is Poisson with mean λt.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Waiting longer than t = nothing in t</span><span class="lz-d">"The next event comes after time t" means "no event at all in [0, t]": X &gt; t ⇔ N = 0.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Plug into the Poisson formula</span><span class="lz-d">P(N = 0) = e<sup>−λt</sup>(λt)<sup>0</sup>/0! = e<sup>−λt</sup>, because (λt)<sup>0</sup> = 1 and 0! = 1.</span></div>
<div class="lz-step"><span class="lz-k">Result</span><span class="lz-t">P(X &gt; t) = e<sup>−λt</sup></span><span class="lz-d">Hence F(t) = 1 − e<sup>−λt</sup>, and differentiating gives f(t) = λe<sup>−λt</sup>.</span></div>
</div>
<div class="formula"><span class="lbl">Poisson ↔ exponential bridge (Montgomery 4.8)</span>N ~ Poisson(λt) ⇒ P(N = 0) = e<sup>−λt</sup> &nbsp;⇒&nbsp; P(X &gt; t) = e<sup>−λt</sup> &nbsp;⇒&nbsp; F(t) = 1 − e<sup>−λt</sup> &nbsp;⇒&nbsp; f(t) = λe<sup>−λt</sup></div>
<ul>
<li><strong>N</strong>: the number of events in an interval of length t (0, 1, 2, … — a discrete variable). <strong>X</strong>: the time from now to the next event, or between two consecutive events (a continuous variable, X ≥ 0).</li>
<li><strong>λ</strong>: the average number of events per ONE unit of time; <strong>t</strong>: the length of the interval, <strong>in the same time unit as λ</strong>. The product λt is the average number of events in t (it has no unit).</li>
<li><strong>When it applies:</strong> the stream is a Poisson process: events arrive independently, the average rate is constant, no two events at exactly the same instant. If the exam just says "exponential", use the formula; if you are given real data you must check the assumptions (section "How it is done at work").</li>
<li><strong>Both directions work:</strong> a Poisson question can be solved with the exponential and vice versa; example 2 below does both.</li>
</ul>
<p><strong>Everyday picture.</strong> Zalo messages reach your phone while the class group is busy: on average 3 per minute. Counting the messages in one minute is Poisson (sometimes 0, sometimes 7). The wait until the next message is mostly short (a few seconds) with the occasional long silence. That is the shape of the exponential distribution: <strong>many short gaps, few very long gaps</strong>. The surprise for beginners: even when the rate is steady, random events still arrive in "clumps" followed by "quiet spells", not evenly like a clock.</p>
<p><strong>What if…?</strong></p>
<ul>
<li><strong>The rate doubles</strong> (λ → 2λ): the mean gap halves, and P(X &gt; t) becomes the square of the old value, since e<sup>−2λt</sup> = (e<sup>−λt</sup>)².</li>
<li><strong>You change the unit from minutes to seconds</strong>: λ is divided by 60, the mean is multiplied by 60, but the probability of the same event does not change (section 4).</li>
<li><strong>Events stop being independent</strong> (say an attack makes requests pile up): the gaps are shorter and more clustered than the exponential model predicts; the exponential formula will underestimate the probability of surges.</li>
</ul>
<p>Program 02 in the section <strong>🐍 Check it with Python</strong> below simulates exactly this stream: it generates exponential gaps, then counts events per minute and compares with Poisson. The two tables agree, so "counting" and "measuring" really are one thing.</p>

<h3>2. Density, CDF and survival function: three functions from one number λ</h3>
<p><strong>The idea.</strong> From step 1 the exponential needs only <strong>one</strong> parameter λ. The survival function S(x) = P(X &gt; x) = e<sup>−λx</sup> is the easiest to remember: it starts at 1 (you surely still have to wait) and falls toward 0. Everything else follows: F = 1 − S, and f is the derivative of F (lesson 4.4: f = F'), so f(x) = λe<sup>−λx</sup>.</p>
<div class="formula"><span class="lbl">Exponential distribution — density, CDF, survival (Montgomery 4.8)</span>f(x) = λ · e<sup>−λx</sup> &nbsp;for x ≥ 0 (and f(x) = 0 for x &lt; 0)<br>F(x) = P(X ≤ x) = 1 − e<sup>−λx</sup> &nbsp;for x ≥ 0<br>S(x) = P(X &gt; x) = e<sup>−λx</sup> &nbsp;for x ≥ 0<br>P(a &lt; X &lt; b) = e<sup>−λa</sup> − e<sup>−λb</sup> &nbsp;for 0 ≤ a &lt; b</div>
<ul>
<li><strong>λ &gt; 0</strong>: the rate, with unit "1 per time unit" (per minute, per hour…).</li>
<li><strong>x</strong>: the waiting time or lifetime, in the same time unit as 1/λ. <strong>e<sup>−λx</sup></strong>: the product λ · x has no unit; if the units do not cancel you have made a mistake.</li>
<li><strong>f(x)</strong>: the density, unit 1/time; f(0) = λ may exceed 1 (for example λ = 2 per minute) with no problem, because f is not a probability (lessons 4.4 and 4.6).</li>
<li><strong>P(a &lt; X &lt; b)</strong> = F(b) − F(a) = (1 − e<sup>−λb</sup>) − (1 − e<sup>−λa</sup>) = e<sup>−λa</sup> − e<sup>−λb</sup>: the larger number (e<sup>−λa</sup>) comes first so the result is positive. P(X = x) = 0 for every x (continuous variable), so &lt; or ≤ makes no difference.</li>
<li><strong>When it applies:</strong> only when the exam says exponential (or Poisson process). For any other distribution e<sup>−λx</sup> is not a probability.</li>
</ul>
<p><strong>Intuition for the shape.</strong> The graph of f starts highest at x = 0 (value λ) and slides down, never touching 0. Why highest at 0? Because "the next event comes right away" is the most likely outcome when the rate is steady. The table below (λ = 0.5 per minute, i.e. a mean of 2 minutes) shows that 39.35% of the gaps are shorter than 1 minute, yet 13.53% are still longer than 4 minutes. These numbers are printed by program 01 in the 🐍 section.</p>
<table>
<thead><tr><th>x (minutes)</th><th>f(x)</th><th>F(x) = P(X ≤ x)</th><th>S(x) = P(X &gt; x)</th></tr></thead>
<tbody>
<tr><td>0</td><td>0.5000</td><td>0.0000</td><td>1.0000</td></tr>
<tr><td>1</td><td>0.3033</td><td>0.3935</td><td>0.6065</td></tr>
<tr><td>2 (= the mean)</td><td>0.1839</td><td>0.6321</td><td>0.3679</td></tr>
<tr><td>4</td><td>0.0677</td><td>0.8647</td><td>0.1353</td></tr>
<tr><td>6</td><td>0.0249</td><td>0.9502</td><td>0.0498</td></tr>
<tr><td>8</td><td>0.0092</td><td>0.9817</td><td>0.0183</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the probability of exceeding the mean is 50%".</strong> True for the normal distribution, false for the exponential: P(X &gt; μ) = e<sup>−λμ</sup> = e<sup>−1</sup> = 0.3679, so only about 36.8% of the gaps are longer than the mean and 63.2% are shorter. The reason: the graph is skewed to the right, and a few very long gaps pull the mean above the median (median = ln 2/λ ≈ 0.6931 · μ). How to avoid it: never guess P(X &gt; μ) = 0.5; compute e<sup>−λx</sup>. If you notice x = μ, the result is always 0.3679.</p></div>

<h3>3. The mean μ = 1/λ and the variance σ² = 1/λ²</h3>
<p><strong>Intuition before the formula.</strong> λ is "how many events per unit of time". If there are 0.5 events per minute, then on average one event every 1/0.5 = 2 minutes: the average time per event is the inverse of the rate, just as "30 km/h" means "2 minutes per km". The formulas below are only the integral confirming this.</p>
<div class="formula"><span class="lbl">Mean and variance of the exponential distribution (Montgomery 4.8)</span>μ = E(X) = 1/λ<br>σ² = V(X) = 1/λ²<br>σ = 1/λ = μ &nbsp;(the standard deviation EQUALS the mean)</div>
<ul>
<li><strong>μ</strong>: the average waiting time between two events, in time units. <strong>σ²</strong>: the variance, in (time units)²; <strong>σ</strong>: the standard deviation, in time units.</li>
<li>Since σ = μ, the exponential is very spread out relative to its mean: "mean 2 minutes" still produces gaps of 6 minutes (probability 4.98%, table in section 2).</li>
<li><strong>When it applies:</strong> these formulas are for the exponential only; do not carry them to the Poisson (Poisson has μ = σ² = λ, a different lesson).</li>
</ul>
<p><strong>Proof by integration by parts</strong> (for the curious; the exam does not ask for proofs). From lesson 4.5, E(X) = ∫ x f(x) dx with x running from 0 to ∞. Integrating by parts with u = x and dv = λe<sup>−λx</sup>dx:</p>
<ul>
<li>E(X) = [−x · e<sup>−λx</sup>] (from 0 to ∞) + ∫ e<sup>−λx</sup> dx = 0 + 1/λ. The first term is 0 at both ends (at ∞ because e<sup>−λx</sup> goes to 0 faster than x grows; at 0 because x = 0).</li>
<li>E(X²) = ∫ x² λe<sup>−λx</sup> dx = [−x² e<sup>−λx</sup>] + ∫ 2x e<sup>−λx</sup> dx = 0 + (2/λ) · ∫ x λe<sup>−λx</sup> dx = (2/λ) · (1/λ) = 2/λ².</li>
<li>V(X) = E(X²) − μ² = 2/λ² − 1/λ² = 1/λ² (the variance formula of lesson 4.5).</li>
</ul>
<p>Program 01 in the 🐍 section checks this with numeric integration (Simpson): for λ = 0.5 it gives area 1.0, mean 2.0 and variance 4.0, exactly 1/λ and 1/λ².</p>
<p><strong>Percentiles (working backwards).</strong> To find the time x<sub>p</sub> with P(X ≤ x<sub>p</sub>) = p, solve 1 − e<sup>−λx</sup> = p ⇒ e<sup>−λx</sup> = 1 − p ⇒ x = −ln(1 − p)/λ = −μ · ln(1 − p). For example the median (p = 0.5): x = ln 2/λ ≈ 0.6931 μ. The 95th percentile: x = −ln(0.05) · μ ≈ 2.9957 μ, i.e. "p95 ≈ 3 times the mean". Lesson 4.7 (normal) goes backwards with a z table; here you go backwards with ln, no table needed.</p>
<div class="callout ok"><strong>Quick check:</strong> if μ = 1/λ, then at x = μ you always get S = 0.3679, at x = 2μ you get S = 0.1353, at x = 3μ you get S = 0.0498. These three numbers, plus e<sup>−0.5</sup> = 0.6065, let you estimate an answer before touching the calculator.</div>

<h3>4. The unit of λ and the trap of confusing λ with the mean</h3>
<p>This is where exams catch the most people, because one sentence can give a "mean" or a "rate" and the two are <strong>reciprocals</strong> of each other.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Does the exam give a "mean/average time"?</span><span class="lz-d">That is μ, in time units (minutes, years). Set λ = 1/μ. Do not use μ as λ.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Does it give a "rate/per hour/Poisson process"?</span><span class="lz-d">That is λ, unit 1/time. The mean wait is 1/λ.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Match the units with the question</span><span class="lz-d">If λ is per hour but the question asks about 10 minutes: convert 10 minutes = 1/6 hour, or convert λ to per minute. Pick ONE unit system and stay in it.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Check with an estimate</span><span class="lz-d">The product λ · x has no unit. If λ · x is huge (tens) while the question sounds "likely", suspect a unit mix-up.</span></div>
</div>
<table>
<thead><tr><th>Wording in the exam</th><th>Quantity</th><th>λ</th></tr></thead>
<tbody>
<tr><td>"mean of 4 minutes between arrivals"</td><td>mean μ = 4 minutes</td><td>λ = 1/4 = 0.25 per minute (= 15 per hour)</td></tr>
<tr><td>"arrivals at a rate of 15 per hour"</td><td>rate λ = 15 per hour</td><td>λ = 15 per hour (= 0.25 per minute), mean 4 minutes</td></tr>
<tr><td>"mean time to failure is 5 years"</td><td>μ = 5 years</td><td>λ = 0.2 per year</td></tr>
<tr><td>"failure rate of 0.002 per hour"</td><td>λ = 0.002 per hour</td><td>μ = 1/0.002 = 500 hours</td></tr>
</tbody>
</table>
<pre><code class="language-python">import math
import random

# Đơn vị của lam, và bẫy nhầm lam với trung bình / units of lam, and the lam-vs-mean trap
print("Mean gap 4 minutes means rate lam = 1/4:")
print("  per minute :", 1 / 4)
print("  per hour   :", 1 / 4 * 60)
print("  per second :", round(1 / 4 / 60, 6))

print()
print("P(wait &gt; 2 minutes) in three unit systems:")
print("  minutes: e^(-0.25 * 2)       =", round(math.exp(-0.25 * 2), 4))
print("  hours  : e^(-15 * (2/60))    =", round(math.exp(-15 * (2 / 60)), 4))
print("  seconds: e^(-(1/240) * 120)  =", round(math.exp(-(1 / 240) * 120), 4))

print()
print("Trap: 'mean of 4 minutes' used as lam = 4")
print("  wrong e^(-4 * 2) =", round(math.exp(-4 * 2), 4), "  right e^(-2/4) =", round(math.exp(-2 / 4), 4))

# random.expovariate nhận lam (tốc độ), KHÔNG phải trung bình / random.expovariate takes lam (the rate), NOT the mean
random.seed(291)
n = 200000
right = sum(random.expovariate(1 / 4) for _ in range(n)) / n
wrong = sum(random.expovariate(4) for _ in range(n)) / n
print()
print("random.expovariate(1/4): sample mean =", round(right, 4), "(mean 4 minutes, correct)")
print("random.expovariate(4)  : sample mean =", round(wrong, 4), "(mean 0.25 minutes, WRONG for 'mean 4')")

# Đơn vị của f(x): 1/phút; xác suất không có đơn vị / unit of f(x): 1/minute; a probability has no unit
lam = 2.0   # mỗi phút / per minute
print()
print("lam = 2 per minute: f(0) =", lam, "(per minute) can exceed 1; P(X &lt;= 0.5) =", round(1 - math.exp(-lam * 0.5), 4))</code></pre>
<div class="out">Mean gap 4 minutes means rate lam = 1/4:
  per minute : 0.25
  per hour   : 15.0
  per second : 0.004167

P(wait &gt; 2 minutes) in three unit systems:
  minutes: e^(-0.25 * 2)       = 0.6065
  hours  : e^(-15 * (2/60))    = 0.6065
  seconds: e^(-(1/240) * 120)  = 0.6065

Trap: 'mean of 4 minutes' used as lam = 4
  wrong e^(-4 * 2) = 0.0003   right e^(-2/4) = 0.6065

random.expovariate(1/4): sample mean = 4.0036 (mean 4 minutes, correct)
random.expovariate(4)  : sample mean = 0.2512 (mean 0.25 minutes, WRONG for 'mean 4')

lam = 2 per minute: f(0) = 2.0 (per minute) can exceed 1; P(X &lt;= 0.5) = 0.6321</div>
<p>The three unit systems (minutes, hours, seconds) all give 0.6065: probability does not depend on the unit as long as λ and x are converted together. Using "mean 4" as λ = 4 gives 0.0003, about two thousand times too small. The last lines show the library trap: <code>random.expovariate</code> takes <strong>λ (the rate)</strong>, not the mean; Excel is the same, <code>=EXPON.DIST(x, lambda, TRUE)</code> gives F(x) and FALSE gives f(x), with the second argument being λ, not the mean.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — confusing λ with the mean (and forgetting to convert units).</strong> Exam: "mean of 4 minutes" ⇒ many students write e<sup>−4x</sup>. The correct form is e<sup>−x/4</sup>. Exam: "18 events per hour, find P(no event in 10 minutes)" ⇒ many write e<sup>−18 · 10</sup> (mismatched units) or e<sup>−18/10</sup> (dividing instead of multiplying). Correct: λ = 18/60 = 0.3 per minute, λt = 3, answer e<sup>−3</sup> = 0.0498. How to avoid it: before substituting, always write "λ = … per …" with its unit; if the exam gives a mean, write "λ = 1/mean = …" as its own line.</p></div>
<div class="callout warn"><strong>Two different "exponentials".</strong> "Exponential distribution" is a probability distribution. "Exponential backoff" is a retry technique where the wait grows 1 second, 2 seconds, 4 seconds, 8 seconds… The names coincide but the two are different things (some systems combine them by adding random jitter to the backoff time), and the MAS291 exam asks only about the distribution.</div>

<h3>5. Memorylessness: proof and meaning</h3>
<p><strong>Statement.</strong> If X is exponential, then for all s, t ≥ 0: <strong>P(X &gt; s + t | X &gt; s) = P(X &gt; t)</strong>. In words: knowing that you have already waited s and the event has not come, the probability of waiting AT LEAST t more is exactly what it was when you started waiting. Montgomery calls it the "lack of memory property" and writes P(X &lt; t<sub>1</sub> + t<sub>2</sub> | X &gt; t<sub>1</sub>) = P(X &lt; t<sub>2</sub>), the same idea.</p>
<div class="formula"><span class="lbl">Proof of memorylessness (three lines)</span>P(X &gt; s + t | X &gt; s) = P(X &gt; s + t and X &gt; s) / P(X &gt; s) = P(X &gt; s + t) / P(X &gt; s)<br>= e<sup>−λ(s+t)</sup> / e<sup>−λs</sup> = e<sup>−λt</sup> = P(X &gt; t)</div>
<ul>
<li>Line 1: the definition of conditional probability P(A | B) = P(A and B)/P(B) (lesson 2.4); "X &gt; s + t and X &gt; s" is just "X &gt; s + t", because exceeding s + t surely exceeds s.</li>
<li>Line 2: substitute S(x) = e<sup>−λx</sup>. Dividing powers of the same base e subtracts exponents: −λ(s + t) − (−λs) = −λt. The number s <strong>disappears</strong>; that is the whole magic.</li>
</ul>
<p><strong>Intuition.</strong> Events in a Poisson process are independent and the rate is constant, so from any moment on, the future looks exactly like the start, whatever the past held, events or "quiet". If you wait at a stop for a bus that arrives in Poisson fashion, then after 20 minutes of waiting the remaining wait still has exactly the same average as when you arrived. Program 06 below shows it with a table (independent of s) and with a simulation: take all components still alive at time s, and their remaining life still averages about 5, the original mean.</p>
<pre><code class="language-python">import math
import random

# Tính không nhớ: P(X &gt; s + t | X &gt; s) = P(X &gt; t) / memorylessness
mean, t = 5.0, 2.0
lam = 1 / mean
print("Exponential, mean 5, t = 2:  P(X &gt; t) =", round(math.exp(-lam * t), 4))
print("s     P(X &gt; s+t | X &gt; s) = S(s+t)/S(s)")
for s in [0, 1, 2, 5, 10, 20]:
    ratio = math.exp(-lam * (s + t)) / math.exp(-lam * s)
    print(f"{s:&lt;5} {ratio:.4f}")

# Đối chứng 1: phân phối đều U(0, 10) KHÔNG không nhớ / contrast 1: uniform U(0, 10) is NOT memoryless
print()
print("Uniform U(0, 10): P(X &gt; s+2 | X &gt; s) = (8 - s)/(10 - s)")
for s in [0, 1, 2, 5, 7]:
    print(f"{s:&lt;5} {(10 - 2 - s) / (10 - s):.4f}")

# Đối chứng 2: linh kiện MÒN (Weibull dạng 2, scale 5): S(x) = exp(-(x/5)^2) / contrast 2: a part that WEARS OUT (Weibull shape 2, scale 5): S(x) = exp(-(x/5)^2)
print()
print("Wearing-out part, S(x) = exp(-(x/5)^2): P(X &gt; s+2 | X &gt; s)")
def S(x):
    return math.exp(-((x / 5) ** 2))
for s in [0, 1, 2, 5, 7]:
    print(f"{s:&lt;5} {S(s + 2) / S(s):.4f}")

# Mô phỏng: chỉ giữ các linh kiện đã sống quá s, xem phần còn lại / simulation: keep only parts alive at s, look at what remains
random.seed(291)
xs = [random.expovariate(lam) for _ in range(600000)]
print()
print("Simulation, exponential mean 5: among those alive at s, fraction that lasts 2 more")
for s in [0, 3, 8]:
    alive = [x for x in xs if x &gt; s]
    print(f"s = {s}: alive = {len(alive):&lt;7} fraction = {sum(x &gt; s + 2 for x in alive) / len(alive):.4f}")
    print(f"        mean remaining life = {sum(x - s for x in alive) / len(alive):.4f}")</code></pre>
<div class="out">Exponential, mean 5, t = 2:  P(X &gt; t) = 0.6703
s     P(X &gt; s+t | X &gt; s) = S(s+t)/S(s)
0     0.6703
1     0.6703
2     0.6703
5     0.6703
10    0.6703
20    0.6703

Uniform U(0, 10): P(X &gt; s+2 | X &gt; s) = (8 - s)/(10 - s)
0     0.8000
1     0.7778
2     0.7500
5     0.6000
7     0.3333

Wearing-out part, S(x) = exp(-(x/5)^2): P(X &gt; s+2 | X &gt; s)
0     0.8521
1     0.7261
2     0.6188
5     0.3829
7     0.2780

Simulation, exponential mean 5: among those alive at s, fraction that lasts 2 more
s = 0: alive = 600000  fraction = 0.6706
        mean remaining life = 5.0131
s = 3: alive = 329632  fraction = 0.6709
        mean remaining life = 5.0165
s = 8: alive = 121396  fraction = 0.6701
        mean remaining life = 5.0303</div>
<p>Reading the output: the first table shows 0.6703 for every s (exponential). The uniform distribution U(0, 10) is <em>not</em> memoryless: the probability of lasting 2 more falls (0.8000 → 0.3333), since the remaining interval shrinks. The "wearing-out" part (Weibull of shape 2, outside the textbook) also has NO memorylessness: the older it is, the lower its chance of lasting 2 more (0.8521 → 0.2780). The simulation at the end: at s = 0, 3, 8 the fraction "lasts 2 more" is ≈ 0.67 each time, and the average remaining life is ≈ 5 each time.</p>
<p><strong>Meaning and everyday pictures.</strong></p>
<ul>
<li><strong>Components do not "age":</strong> with an exponential lifetime, a bulb that has shone for 10 years has the same chance of burning out next year as a brand-new bulb. This model fits failures caused by random outside accidents (a lightning strike, someone pulling the wrong cable, a flipped bit), not failures caused by wear (spinning hard drives, brake pads). Real mechanical parts usually wear, so the exponential is only an approximation, typically used for electronic parts in mid-life or for random system faults.</li>
<li><strong>Waiting for a bus:</strong> if buses arrive in Poisson fashion (randomly, no timetable), "having waited 20 minutes" does not make the bus "due". If buses run on a timetable it is entirely different: the longer you wait the closer the bus is, and the right model is the uniform (lesson 4.6), not the exponential.</li>
<li><strong>The discrete twin:</strong> the geometric distribution (lesson 3.6, waiting for the first success) is also memoryless: after 10 tosses with no head, the next toss is still 50%. The exponential is the continuous version of that idea.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — misreading memorylessness in two directions.</strong> (1) "I have waited so long it must be about to come" is the gambler's fallacy: for the exponential, waiting longer does not make the event more imminent. (2) The opposite "I have waited so long it will probably never come" is also wrong, because the past has no effect. Exams like "a component has already run 6 hours; find the probability it runs at least 4 more hours", and the tempting wrong options are e<sup>−λ·10</sup> (adding 6 + 4) or e<sup>−λ·6</sup> (mix-up). How to avoid it: see "has already" + exponential ⇒ <strong>erase the past</strong>, compute only e<sup>−λt</sup> with t the ADDITIONAL time.</p></div>

<h3>6. Decision tree: given this, do that</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Find λ</div><div class="lz-nsub">The exam gives a mean μ ⇒ λ = 1/μ. It gives a rate ⇒ λ = rate. Convert units so they match x in the question.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Is there "given that / has already"?</div><div class="lz-nsub">Yes ⇒ drop the past (memorylessness), keep only the ADDITIONAL time. No ⇒ go to step 3.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Identify the type of probability</div><div class="lz-nsub">"more than / exceeds / still working" ⇒ e<sup>−λx</sup> · "less than / within / fails by" ⇒ 1 − e<sup>−λx</sup> · "between a and b" ⇒ e<sup>−λa</sup> − e<sup>−λb</sup>.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Is it asked backwards (time for a probability)?</div><div class="lz-nsub">P(X ≤ x) = p ⇒ x = −ln(1 − p)/λ. P(X &gt; x) = q ⇒ x = −ln(q)/λ.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Is it asked for a number of events in an interval?</div><div class="lz-nsub">That is Poisson with mean λt (lesson 3.8), not exponential. Several independent units ⇒ combine with the binomial (example 3).</div></div></div>
</div>

<h3>✍ Worked examples by hand</h3>
<p><strong>Example 1 (basic) — time between two requests.</strong> <em>The time between two successive requests to an API is exponentially distributed with a mean of 2 seconds. Find (a) P(X &gt; 3), (b) P(X ≤ 1), (c) P(1 &lt; X &lt; 4).</em> (assumed numbers)</p>
<ul>
<li><strong>Recognise:</strong> "exponentially distributed with a mean of 2" ⇒ μ = 2 is the <em>mean</em>, so λ = 1/μ = 1/2 = 0.5 per second. "more than" ⇒ survival; "≤" ⇒ F; "between" ⇒ a difference of two numbers.</li>
<li>(a) P(X &gt; 3) = e<sup>−λ·3</sup> = e<sup>−0.5 · 3</sup> = e<sup>−1.5</sup> = 0.2231.</li>
<li>(b) P(X ≤ 1) = 1 − e<sup>−0.5 · 1</sup> = 1 − e<sup>−0.5</sup> = 1 − 0.6065 = 0.3935.</li>
<li>(c) P(1 &lt; X &lt; 4) = e<sup>−0.5 · 1</sup> − e<sup>−0.5 · 4</sup> = e<sup>−0.5</sup> − e<sup>−2</sup> = 0.6065 − 0.1353 = 0.4712.</li>
<li>Result: <strong>(a) 0.2231 · (b) 0.3935 · (c) 0.4712</strong>. In words: about 22.3% of the gaps are longer than 3 seconds; about 39.4% are as short as 1 second or less. And P(X &gt; mean) = e<sup>−1</sup> = 0.3679, not 0.5.</li>
</ul>
<pre><code class="language-python">import math
import random

# Ví dụ 1: thời gian giữa hai request, trung bình 2 giây (số giả định) / Example 1: time between two requests, mean 2 s (assumed numbers)
mean = 2.0
lam = 1 / mean          # = 0.5 request mỗi giây / = 0.5 requests per second
print("lam =", lam, "per second")
p_gt3 = math.exp(-lam * 3)                       # P(X &gt; 3) = e^(-3 lam)
p_le1 = 1 - math.exp(-lam * 1)                   # P(X &lt;= 1) = 1 - e^(-lam)
p_1_4 = math.exp(-lam * 1) - math.exp(-lam * 4)  # P(1 &lt; X &lt; 4) = F(4) - F(1)
print("P(X &gt; 3)     =", round(p_gt3, 4))
print("P(X &lt;= 1)    =", round(p_le1, 4))
print("P(1 &lt; X &lt; 4) =", round(p_1_4, 4))
print("mean =", mean, " sigma =", 1 / lam)
print("P(X &gt; mean)  =", round(math.exp(-1), 4), "(not 0.5!)")

# Kiểm bằng mô phỏng Monte Carlo / check by Monte Carlo simulation
random.seed(291)
xs = [random.expovariate(lam) for _ in range(400000)]
n = len(xs)
print()
print("Monte Carlo with", n, "gaps:")
print("P(X &gt; 3)     ~", round(sum(x &gt; 3 for x in xs) / n, 4))
print("P(X &lt;= 1)    ~", round(sum(x &lt;= 1 for x in xs) / n, 4))
print("P(1 &lt; X &lt; 4) ~", round(sum(1 &lt; x &lt; 4 for x in xs) / n, 4))
print("P(X &gt; mean)  ~", round(sum(x &gt; mean for x in xs) / n, 4))</code></pre>
<div class="out">lam = 0.5 per second
P(X &gt; 3)     = 0.2231
P(X &lt;= 1)    = 0.3935
P(1 &lt; X &lt; 4) = 0.4712
mean = 2.0  sigma = 2.0
P(X &gt; mean)  = 0.3679 (not 0.5!)

Monte Carlo with 400000 gaps:
P(X &gt; 3)     ~ 0.2234
P(X &lt;= 1)    ~ 0.3926
P(1 &lt; X &lt; 4) ~ 0.4719
P(X &gt; mean)  ~ 0.3683</div>
<p><strong>Example 2 (medium) — units and the Poisson bridge.</strong> <em>Log-ons to a system occur as a Poisson process with a mean of 30 per hour. (a) What is the probability of no log-on in a 4-minute interval? (b) At least one? (c) What is the probability that the time until the next log-on is between 1 and 3 minutes? (d) Find the time t such that the probability of waiting longer than t is 0.05.</em> (assumed numbers)</p>
<ul>
<li><strong>Recognise:</strong> "Poisson process with a mean of 30 per hour" ⇒ 30 is a <em>rate</em> per hour. The question is in minutes, so convert: λ = 30/60 = 0.5 per minute. "no log-on in 4 minutes" ⇔ the waiting time X &gt; 4.</li>
<li>(a) <strong>Exponential way:</strong> P(X &gt; 4) = e<sup>−0.5 · 4</sup> = e<sup>−2</sup> = 0.1353. <strong>Poisson way:</strong> the number of log-ons N in 4 minutes has mean λt = 0.5 · 4 = 2, P(N = 0) = e<sup>−2</sup> · 2<sup>0</sup>/0! = e<sup>−2</sup> = 0.1353. The two ways agree, as in section 1.</li>
<li>(b) "At least one" is the complement: 1 − 0.1353 = 0.8647.</li>
<li>(c) P(1 &lt; X &lt; 3) = e<sup>−0.5</sup> − e<sup>−1.5</sup> = 0.6065 − 0.2231 = 0.3834.</li>
<li>(d) P(X &gt; t) = 0.05 ⇒ e<sup>−0.5t</sup> = 0.05 ⇒ −0.5t = ln(0.05) = −2.9957 ⇒ t = 2.9957/0.5 = 5.9915 minutes.</li>
<li>Result: <strong>(a) 0.1353 · (b) 0.8647 · (c) 0.3834 · (d) ≈ 5.9915 minutes</strong>. In words: in 4 minutes it is almost certain (86.5%) that at least one log-on occurs; and only 5% of the waits exceed about 6 minutes. If you wrongly use λ = 30 with minutes, the answer collapses to 0 (the WRONG line in the output).</li>
</ul>
<pre><code class="language-python">import math

# Ví dụ 2: đăng nhập ~ quá trình Poisson, 30 lần mỗi giờ (số giả định) / Example 2: log-ons ~ Poisson process, 30 per hour (assumed numbers)
rate_per_hour = 30
rate_per_min = rate_per_hour / 60        # đổi đơn vị: 0.5 lần mỗi phút / convert units: 0.5 per minute
print("lam =", rate_per_min, "per minute  (mean gap =", 1 / rate_per_min, "minutes)")

t = 4                                    # khoảng 4 phút / a 4-minute interval
p_none = math.exp(-rate_per_min * t)     # P(X &gt; 4)
print("P(no log-on in 4 min)      =", round(p_none, 4))
print("P(at least one in 4 min)   =", round(1 - p_none, 4))

# Cách Poisson: N ~ Poisson(lam * t = 2), P(N = 0) / the Poisson way: N ~ Poisson(lam * t = 2), P(N = 0)
mu = rate_per_min * t
print("Poisson check: mu =", mu, " P(N=0) =", round(math.exp(-mu) * mu ** 0 / math.factorial(0), 4))

print("P(next gap &lt; 1 min)        =", round(1 - math.exp(-rate_per_min * 1), 4))
print("P(1 &lt; gap &lt; 3 min)         =", round(math.exp(-rate_per_min * 1) - math.exp(-rate_per_min * 3), 4))

# Tính ngược: thời điểm t để P(X &gt; t) = 0.05 / working backwards: time t with P(X &gt; t) = 0.05
t95 = -math.log(0.05) / rate_per_min
print("t with P(X &gt; t) = 0.05     =", round(t95, 4), "minutes")

# Lỗi đơn vị hay gặp: dùng lam = 30 với t = 4 phút / common unit mistake: lam = 30 with t = 4 minutes
print()
print("WRONG (lam = 30 with t in minutes): e^(-30*4) =", round(math.exp(-30 * 4), 4))
print("WRONG (forgot t): e^(-0.5)          =", round(math.exp(-0.5), 4))</code></pre>
<div class="out">lam = 0.5 per minute  (mean gap = 2.0 minutes)
P(no log-on in 4 min)      = 0.1353
P(at least one in 4 min)   = 0.8647
Poisson check: mu = 2.0  P(N=0) = 0.1353
P(next gap &lt; 1 min)        = 0.3935
P(1 &lt; gap &lt; 3 min)         = 0.3834
t with P(X &gt; t) = 0.05     = 5.9915 minutes

WRONG (lam = 30 with t in minutes): e^(-30*4) = 0.0
WRONG (forgot t): e^(-0.5)          = 0.6065</div>
<p><strong>Example 3 (hard, FE level) — lifetime, memorylessness and the binomial.</strong> <em>The lifetime T (in years) of a component is exponentially distributed with mean 4 years. (a) Find P(T &gt; 6). (b) The component has already worked 3 years; find the probability that it lasts beyond 9 years. (c) Five such components work independently. Find the probability that at least 2 of them last beyond 6 years. (d) A device works only while both a component with mean 4 years and an independent component with mean 12 years work (a series system). Find the probability that the device survives 3 years.</em> (assumed numbers)</p>
<ul>
<li><strong>Recognise:</strong> "mean 4 years" ⇒ λ = 1/4 = 0.25 per year. (a) is survival. (b) has "already worked" ⇒ memorylessness. (c) "five … independently … at least 2" ⇒ binomial n = 5 with p = P(T &gt; 6) (lesson 3.5). (d) "both" ⇒ for independent events multiply the probabilities (lesson 2.6).</li>
<li>(a) P(T &gt; 6) = e<sup>−0.25 · 6</sup> = e<sup>−1.5</sup> = 0.2231.</li>
<li>(b) P(T &gt; 9 | T &gt; 3) = P(T &gt; 9 − 3) = P(T &gt; 6) = e<sup>−1.5</sup> = 0.2231. Check from the definition: e<sup>−2.25</sup>/e<sup>−0.75</sup> = e<sup>−1.5</sup>. The usual wrong option is P(T &gt; 9) = e<sup>−2.25</sup> = 0.1054 (forgetting the condition).</li>
<li>(c) Let Y be the number of the 5 components lasting beyond 6 years, Y ~ Bin(5; p) with p = 0.22313 (keep 5 digits to avoid a last-digit slip). P(Y = 0) = (1 − p)<sup>5</sup> = 0.77687<sup>5</sup> = 0.28297. P(Y = 1) = 5 · p · (1 − p)<sup>4</sup> = 5 · 0.22313 · 0.36425 = 0.40637. P(Y ≥ 2) = 1 − 0.28297 − 0.40637 = 0.31066 ≈ 0.3107. (If you round intermediates to 4 digits you get 0.3106: the difference is due to rounding; Python and the exam answer choose 0.3107.)</li>
<li>(d) The device survives 3 years when both survive 3 years: e<sup>−3/4</sup> · e<sup>−3/12</sup> = e<sup>−0.75 − 0.25</sup> = e<sup>−1</sup> = 0.3679.</li>
<li>Result: <strong>(a) 0.2231 · (b) 0.2231 · (c) 0.3107 · (d) 0.3679</strong>. In words: a component that has lived 3 years still has only a 22.3% chance of lasting 6 more, exactly like a new one; and in a batch of 5, about 31% is the chance that at least 2 hold out beyond 6 years.</li>
</ul>
<pre><code class="language-python">import math
import random

# Ví dụ 3: tuổi thọ linh kiện ~ mũ, trung bình 4 năm (số giả định) / Example 3: component lifetime ~ exponential, mean 4 years (assumed numbers)
mean = 4.0
lam = 1 / mean
p6 = math.exp(-lam * 6)
print("lam =", lam, "per year")
print("(a) P(T &gt; 6)             =", round(p6, 4))

# (b) không nhớ: biết đã sống 3 năm, P(T &gt; 9 | T &gt; 3) = P(T &gt; 6) / (b) memoryless: alive at 3 years, P(T &gt; 9 | T &gt; 3) = P(T &gt; 6)
cond = math.exp(-lam * 9) / math.exp(-lam * 3)
print("(b) P(T &gt; 9 | T &gt; 3)     =", round(cond, 4), " (same as (a))")

# (c) 5 linh kiện độc lập, ít nhất 2 cái sống quá 6 năm: nhị thức n=5, p=P(T&gt;6) / (c) 5 independent parts, at least 2 last beyond 6 years: binomial n=5, p=P(T&gt;6)
n, p = 5, p6
def binom(k):
    return math.comb(n, k) * p ** k * (1 - p) ** (n - k)
print("(c) p = P(T &gt; 6)         =", round(p, 4))
print("    P(X = 0)             =", round(binom(0), 4))
print("    P(X = 1)             =", round(binom(1), 4))
print("    P(X &gt;= 2) = 1-P0-P1  =", round(1 - binom(0) - binom(1), 4))

# (d) hệ nối tiếp: hỏng khi MỘT trong hai linh kiện hỏng (độc lập, mean 4 và 12 năm) / (d) series system: fails when EITHER part fails (independent, means 4 and 12 years)
l1, l2 = 1 / 4, 1 / 12
print("(d) both survive 3 years =", round(math.exp(-l1 * 3) * math.exp(-l2 * 3), 4))

# Kiểm Monte Carlo cho (a), (b), (c) / Monte Carlo check for (a), (b), (c)
random.seed(291)
ts = [random.expovariate(lam) for _ in range(500000)]
a = sum(t &gt; 6 for t in ts) / len(ts)
alive3 = [t for t in ts if t &gt; 3]
b = sum(t &gt; 9 for t in alive3) / len(alive3)
hits = 0
trials = 100000
for _ in range(trials):
    survivors = sum(random.expovariate(lam) &gt; 6 for _ in range(5))
    hits += survivors &gt;= 2
print()
print("Monte Carlo (a) ~", round(a, 4))
print("Monte Carlo (b) ~", round(b, 4), " (units that survived 3 years:", len(alive3), ")")
print("Monte Carlo (c) ~", round(hits / trials, 4))</code></pre>
<div class="out">lam = 0.25 per year
(a) P(T &gt; 6)             = 0.2231
(b) P(T &gt; 9 | T &gt; 3)     = 0.2231  (same as (a))
(c) p = P(T &gt; 6)         = 0.2231
    P(X = 0)             = 0.283
    P(X = 1)             = 0.4064
    P(X &gt;= 2) = 1-P0-P1  = 0.3107
(d) both survive 3 years = 0.3679

Monte Carlo (a) ~ 0.2238
Monte Carlo (b) ~ 0.2229  (units that survived 3 years: 236758 )
Monte Carlo (c) ~ 0.3119</div>

<h3>🐍 Check it with Python</h3>
<p>Save each program as a file and run it: <code>python3 name.py</code> (Mac/Linux) or <code>py name.py</code> (Windows). You only need Python 3, nothing to install. Program 01 checks the formulas by numeric integration and shows the shape; program 02 is the simulation behind the "Poisson counts, exponential measures" argument of section 1; programs 03–07 already appear in the sections above.</p>
<p><strong>Program 01 — the functions, a value table, a text chart and Simpson integration.</strong> The last three lines of the first block show that area 1, mean 2 and variance 4 match 1, 1/λ, 1/λ² for λ = 0.5. The last table shows that a larger λ means a smaller mean and a larger F(1).</p>
<pre><code class="language-python">import math

# Hàm mật độ f, CDF F và hàm sống sót S của phân phối mũ / density, CDF and survival of the exponential
def f(x, lam):
    return lam * math.exp(-lam * x) if x &gt;= 0 else 0.0

def F(x, lam):
    return 1 - math.exp(-lam * x) if x &gt;= 0 else 0.0

lam = 0.5   # 0.5 sự kiện mỗi phút =&gt; trung bình 1/0.5 = 2 phút giữa hai sự kiện / 0.5 events per minute =&gt; mean gap 1/0.5 = 2 minutes
print("lam = 0.5 per minute, so mean = 1/lam =", 1 / lam, "minutes")
print("x(min)   f(x)      F(x)=P(X&lt;=x)   S(x)=P(X&gt;x)")
for x in [0, 0.5, 1, 2, 3, 4, 6, 8]:
    print(f"{x:&lt;8} {f(x, lam):&lt;9.4f} {F(x, lam):&lt;14.4f} {1 - F(x, lam):.4f}")

# Biểu đồ ký tự của f(x) / text chart of f(x)
print()
print("f(x) as bars (each # = 0.02):")
for x in [0, 1, 2, 3, 4, 6, 8, 10]:
    print(f"x={x:&lt;3} " + "#" * round(f(x, lam) / 0.02) + f"  {f(x, lam):.4f}")

# Tích phân số (Simpson) kiểm: diện tích = 1, trung bình = 1/lam, phương sai = 1/lam^2 / numeric Simpson check: area = 1, mean = 1/lam, variance = 1/lam^2
def simpson(g, a, b, n=60000):
    h = (b - a) / n
    s = g(a) + g(b)
    for i in range(1, n):
        s += g(a + i * h) * (4 if i % 2 else 2)
    return s * h / 3

top = 80.0
area = simpson(lambda x: f(x, lam), 0, top)
mean = simpson(lambda x: x * f(x, lam), 0, top)
second = simpson(lambda x: x * x * f(x, lam), 0, top)
print()
print("area under f      =", round(area, 4))
print("mean   (integral) =", round(mean, 4), " theory 1/lam   =", 1 / lam)
print("V(X)   (integral) =", round(second - mean ** 2, 4), " theory 1/lam^2 =", 1 / lam ** 2)

# Đổi lam: f(0) = lam, trung bình = 1/lam / vary lam: f(0) = lam, mean = 1/lam
print()
print("lam    f(0)=lam   mean=1/lam   V=1/lam^2   P(X&lt;=1)")
for L in [0.25, 0.5, 1, 2, 4]:
    print(f"{L:&lt;6} {f(0, L):&lt;10.4f} {1 / L:&lt;11.4f} {1 / L ** 2:&lt;11.4f} {F(1, L):.4f}")</code></pre>
<div class="out">lam = 0.5 per minute, so mean = 1/lam = 2.0 minutes
x(min)   f(x)      F(x)=P(X&lt;=x)   S(x)=P(X&gt;x)
0        0.5000    0.0000         1.0000
0.5      0.3894    0.2212         0.7788
1        0.3033    0.3935         0.6065
2        0.1839    0.6321         0.3679
3        0.1116    0.7769         0.2231
4        0.0677    0.8647         0.1353
6        0.0249    0.9502         0.0498
8        0.0092    0.9817         0.0183

f(x) as bars (each # = 0.02):
x=0   #########################  0.5000
x=1   ###############  0.3033
x=2   #########  0.1839
x=3   ######  0.1116
x=4   ###  0.0677
x=6   #  0.0249
x=8     0.0092
x=10    0.0034

area under f      = 1.0
mean   (integral) = 2.0  theory 1/lam   = 2.0
V(X)   (integral) = 4.0  theory 1/lam^2 = 4.0

lam    f(0)=lam   mean=1/lam   V=1/lam^2   P(X&lt;=1)
0.25   0.2500     4.0000      16.0000     0.2212
0.5    0.5000     2.0000      4.0000      0.3935
1      1.0000     1.0000      1.0000      0.6321
2      2.0000     0.5000      0.2500      0.8647
4      4.0000     0.2500      0.0625      0.9817</div>
<p><strong>Program 02 — simulating the event stream.</strong> We generate exponential gaps with λ = 3 events per minute and add them up into event times. Two tables: the number of events per minute matches Poisson(3), and the fraction of gaps longer than t matches e<sup>−3t</sup>. Small differences in the third or fourth decimal are the random error of the simulation (change the seed and you will see mild fluctuation).</p>
<pre><code class="language-python">import math
import random

# Poisson đếm, mũ đo khoảng cách: cùng một quá trình / Poisson counts, exponential measures gaps
random.seed(3)
lam = 3.0            # 3 sự kiện mỗi phút / 3 events per minute
T = 20000            # mô phỏng 20000 phút / simulate 20000 minutes

times = []
t = 0.0
while True:
    t += random.expovariate(lam)     # khoảng cách giữa hai sự kiện ~ mũ(lam) / gap between two events ~ exponential(lam)
    if t &gt;= T:
        break
    times.append(t)
gaps = [times[0]] + [times[i] - times[i - 1] for i in range(1, len(times))]

print("lam =", lam, "events per minute; simulated minutes =", T)
print("events generated      =", len(times))
print("mean gap (simulated)  =", round(sum(gaps) / len(gaps), 4), " theory 1/lam =", round(1 / lam, 4))

# Đếm số sự kiện trong mỗi phút, so với Poisson(lam) / count events per minute, compare with Poisson(lam)
counts = [0] * T
for x in times:
    counts[int(x)] += 1
print()
print("k   fraction of minutes with k events   Poisson P(N=k)")
for k in range(0, 9):
    sim = counts.count(k) / T
    th = math.exp(-lam) * lam ** k / math.factorial(k)
    print(f"{k:&lt;3} {sim:&lt;35.4f} {th:.4f}")

# Cầu nối: P(khoảng cách &gt; t) = P(không có sự kiện trong t) = e^(-lam t) / bridge: P(gap &gt; t) = P(no event in t) = e^(-lam t)
print()
print("t      P(gap &gt; t) simulated   e^(-lam t)")
for t0 in [0.1, 0.25, 0.5, 1.0]:
    sim = sum(1 for g in gaps if g &gt; t0) / len(gaps)
    print(f"{t0:&lt;6} {sim:&lt;22.4f} {math.exp(-lam * t0):.4f}")</code></pre>
<div class="out">lam = 3.0 events per minute; simulated minutes = 20000
events generated      = 59719
mean gap (simulated)  = 0.3349  theory 1/lam = 0.3333

k   fraction of minutes with k events   Poisson P(N=k)
0   0.0489                              0.0498
1   0.1508                              0.1494
2   0.2275                              0.2240
3   0.2223                              0.2240
4   0.1693                              0.1680
5   0.0997                              0.1008
6   0.0491                              0.0504
7   0.0209                              0.0216
8   0.0077                              0.0081

t      P(gap &gt; t) simulated   e^(-lam t)
0.1    0.7429                 0.7408
0.25   0.4736                 0.4724
0.5    0.2264                 0.2231
1.0    0.0500                 0.0498</div>
<div class="callout ok"><strong>How to read a simulation result.</strong> Monte Carlo gives only "approximately right with random error" (a few thousandths with hundreds of thousands of samples). The exam answer is still the exact formula; the simulation is for believing and seeing. If a simulation is far from the formula (say 0.0003 against 0.6065), the cause is almost certainly confusing λ with the mean.</div>

<h3>🎯 What the exam asks</h3>
<p><strong>(a) The question types of this part in PT/FE.</strong></p>
<ul>
<li><strong>Survival "still functioning / more than"</strong> with a given mean: the most common type. The exam gives a mean (lifetime, waiting time, parking time…) and asks P(X &gt; x). Distractors: using 1 − e<sup>−x/μ</sup> (the complement), using λ = μ, or inverting the ratio μ/x.</li>
<li><strong>"Between a and b"</strong> (for example parking time between 2 and 12 minutes): compute e<sup>−λa</sup> − e<sup>−λb</sup>; distractors are usually a single term or the two terms swapped.</li>
<li><strong>Backwards / percentile</strong> ("only 10% of customers still hold", "time by which 90% …"): solve with ln; the most tempting distractor comes from using the wrong percentage (0.9 instead of 0.1) or a linear approximation.</li>
<li><strong>Unit conversion</strong> when the rate is per hour and the question is in minutes; it also appears in the Poisson questions of lesson 3.8.</li>
<li><strong>The "memoryless" concept</strong>: a "which statement is TRUE" question, or one containing "has already".</li>
</ul>
<p><strong>(b) 6 multiple-choice questions in the style of the real exam</strong> (numbers differ from the real exam; answers checked by program 08 below).</p>
<p><strong>Question 1.</strong> The time between arrivals of customers at a service desk is exponentially distributed with a mean of 12 minutes. What is the probability that the time until the next arrival exceeds 20 minutes? &nbsp; A. 0.8111 &nbsp; B. 0.1889 &nbsp; C. 0.0000 &nbsp; D. 0.5488</p>
<p><strong>Question 2.</strong> Server errors occur as a Poisson process at a rate of 18 per hour. What is the probability that no error occurs in the next 10 minutes? &nbsp; A. 0.0498 &nbsp; B. 0.9502 &nbsp; C. 0.1653 &nbsp; D. 0.7408</p>
<p><strong>Question 3.</strong> The lifetime of a device is exponentially distributed with a mean of 2500 hours. A manufacturer wants at most 2% of devices to fail within the warranty period. Find the longest warranty period (in hours). &nbsp; A. 50.0 &nbsp; B. 50.5 &nbsp; C. 2450.0 &nbsp; D. 9780.1</p>
<p><strong>Question 4.</strong> A machine's lifetime is exponentially distributed with a mean of 10 hours. It has already run for 6 hours. What is the probability that it runs at least 4 more hours? &nbsp; A. 0.3679 &nbsp; B. 0.5488 &nbsp; C. 0.6703 &nbsp; D. 0.3297</p>
<p><strong>Question 5.</strong> X is exponentially distributed with a mean of 5 minutes. What is the variance of X? &nbsp; A. 5 &nbsp; B. 25 &nbsp; C. 0.04 &nbsp; D. 0.2</p>
<p><strong>Question 6.</strong> Which statement is TRUE? &nbsp; A. For an exponential random variable the mean equals the median. &nbsp; B. If X is exponential with mean 6, then P(X &gt; 6) = 0.5. &nbsp; C. If a component's lifetime is exponential, a component that has already worked 3 years has the same probability of lasting 2 more years as a new component. &nbsp; D. If events occur at a rate of λ = 3 per hour, the mean time between events is 3 hours.</p>
<pre><code class="language-python">import math

# Đáp số các câu trắc nghiệm trong mục "Đề thi hay hỏi" / answers of the exam-style questions
def S(x, mean):          # P(X &gt; x) khi trung bình = mean / P(X &gt; x) when the mean equals mean
    return math.exp(-x / mean)

print("Cau 1: mean 12 min, P(X &gt; 20)")
print("  correct  e^(-20/12)  =", round(S(20, 12), 4))
print("  trap F   1 - that    =", round(1 - S(20, 12), 4))
print("  trap lam=12          =", round(math.exp(-12 * 20), 4))
print("  trap inverted ratio  =", round(math.exp(-12 / 20), 4))

print("Cau 2: 18 events/hour, P(no event in 10 min)")
lam = 18 / 60
print("  correct  e^(-0.3*10) =", round(math.exp(-lam * 10), 4))
print("  trap complement      =", round(1 - math.exp(-lam * 10), 4))
print("  trap lam/t           =", round(math.exp(-18 / 10), 4))
print("  trap forgot t        =", round(math.exp(-lam), 4))

print("Cau 3: mean life 2500 h, P(X &lt;= t) = 0.02")
print("  correct  -2500 ln(0.98) =", round(-2500 * math.log(0.98), 1))
print("  trap linear 2500*0.02   =", 2500 * 0.02)
print("  trap 2500*0.98          =", 2500 * 0.98)
print("  trap -2500 ln(0.02)     =", round(-2500 * math.log(0.02), 1))

print("Cau 4: mean 10 h, ran 6 h, P(lasts &gt;= 4 more h)")
print("  correct  e^(-4/10)   =", round(math.exp(-0.4), 4))
print("  trap total 10h       =", round(math.exp(-1.0), 4))
print("  trap e^(-6/10)       =", round(math.exp(-0.6), 4))
print("  trap complement      =", round(1 - math.exp(-0.4), 4))

print("Cau 5: mean 5, variance")
lam = 1 / 5
print("  correct  1/lam^2 =", round(1 / lam ** 2, 4))
print("  trap mean        =", 1 / lam)
print("  trap lam^2       =", round(lam ** 2, 4))
print("  trap lam         =", lam)

print("Cau 6: statements")
print("  median / mean            =", round(math.log(2), 4), "(so mean != median)")
print("  P(X &gt; mean)              =", round(math.exp(-1), 4))
print("  S(s+t)/S(s) - S(t) at lam=0.5, s=3, t=2 =", round(math.exp(-0.5 * 5) / math.exp(-0.5 * 3) - math.exp(-0.5 * 2), 12))</code></pre>
<div class="out">Cau 1: mean 12 min, P(X &gt; 20)
  correct  e^(-20/12)  = 0.1889
  trap F   1 - that    = 0.8111
  trap lam=12          = 0.0
  trap inverted ratio  = 0.5488
Cau 2: 18 events/hour, P(no event in 10 min)
  correct  e^(-0.3*10) = 0.0498
  trap complement      = 0.9502
  trap lam/t           = 0.1653
  trap forgot t        = 0.7408
Cau 3: mean life 2500 h, P(X &lt;= t) = 0.02
  correct  -2500 ln(0.98) = 50.5
  trap linear 2500*0.02   = 50.0
  trap 2500*0.98          = 2450.0
  trap -2500 ln(0.02)     = 9780.1
Cau 4: mean 10 h, ran 6 h, P(lasts &gt;= 4 more h)
  correct  e^(-4/10)   = 0.6703
  trap total 10h       = 0.3679
  trap e^(-6/10)       = 0.5488
  trap complement      = 0.3297
Cau 5: mean 5, variance
  correct  1/lam^2 = 25.0
  trap mean        = 5.0
  trap lam^2       = 0.04
  trap lam         = 0.2
Cau 6: statements
  median / mean            = 0.6931 (so mean != median)
  P(X &gt; mean)              = 0.3679
  S(s+t)/S(s) - S(t) at lam=0.5, s=3, t=2 = 0.0</div>
<p><strong>Answers and short solutions:</strong></p>
<ul>
<li><strong>Question 1 — B (0.1889).</strong> "exceeds" ⇒ survival; λ = 1/12; P = e<sup>−20/12</sup> = e<sup>−1.6667</sup> = 0.1889. <em>Wrong A (0.8111)</em>: that is P(X ≤ 20), using F by mistake. <em>Wrong C (0.0000)</em>: setting λ = 12 (using the mean as the rate). <em>Wrong D (0.5488)</em>: inverting the ratio, e<sup>−12/20</sup>.</li>
<li><strong>Question 2 — A (0.0498).</strong> λ = 18/60 = 0.3 per minute; λt = 3; P(X &gt; 10) = e<sup>−3</sup> = 0.0498. <em>Wrong B (0.9502)</em>: the complement, i.e. "at least one error". <em>Wrong C (0.1653)</em>: e<sup>−18/10</sup>, dividing instead of converting units and multiplying. <em>Wrong D (0.7408)</em>: e<sup>−0.3</sup>, forgetting to multiply by 10 minutes.</li>
<li><strong>Question 3 — B (50.5).</strong> "At most 2% fail" ⇒ F(t) = 0.02 ⇒ 1 − e<sup>−t/2500</sup> = 0.02 ⇒ e<sup>−t/2500</sup> = 0.98 ⇒ t = −2500 · ln(0.98) = 50.5. <em>Wrong A (50.0)</em>: the linear approximation 2500 · 0.02, close but not exact (e<sup>−x</sup> ≈ 1 − x only holds for small x); the exam asks for the exact value. <em>Wrong C (2450.0)</em>: 2500 · 0.98, mixing up the role of 0.98. <em>Wrong D (9780.1)</em>: −2500 · ln(0.02), using 0.02 as the survival probability.</li>
<li><strong>Question 4 — C (0.6703).</strong> "has already run" ⇒ memorylessness, compute only the extra time: e<sup>−4/10</sup> = e<sup>−0.4</sup> = 0.6703. <em>Wrong A (0.3679)</em>: e<sup>−10/10</sup>, adding 6 + 4 (forgetting the condition). <em>Wrong B (0.5488)</em>: e<sup>−6/10</sup>, using the time already run. <em>Wrong D (0.3297)</em>: 1 − 0.6703, confusing "at least" with "less than".</li>
<li><strong>Question 5 — B (25).</strong> μ = 5 ⇒ λ = 0.2 ⇒ V(X) = 1/λ² = 25 (also equal to μ²). <em>Wrong A (5)</em>: that is the mean, and also σ. <em>Wrong C (0.04)</em>: λ², forgetting to invert. <em>Wrong D (0.2)</em>: that is λ.</li>
<li><strong>Question 6 — C.</strong> That is exactly memorylessness. <em>Wrong A</em>: the median = 0.6931 μ is smaller than the mean. <em>Wrong B</em>: P(X &gt; μ) = e<sup>−1</sup> = 0.3679. <em>Wrong D</em>: λ = 3 per hour ⇒ mean 1/3 hour = 20 minutes; "3 hours" mixes up rate and mean.</li>
</ul>
<p><strong>(c) Quick tips + how to self-check.</strong></p>
<ul>
<li>Memorise three numbers: e<sup>−1</sup> = 0.3679, e<sup>−2</sup> = 0.1353, e<sup>−3</sup> = 0.0498. When the ratio x/μ is a whole number the answer is right there.</li>
<li>Self-check by magnitude: if x is larger than μ then P(X &gt; x) must be smaller than 0.3679; if x is smaller than μ it must be larger. The distractor "0.8111" for x = 20 &gt; μ = 12 is absurd at once.</li>
<li>A probability must lie in [0, 1]; "at least one" = 1 − P(none); a percentile must be positive, and for "only q% survive" it must exceed the mean when q &lt; 36.8%.</li>
<li>Always write one line "λ = … per …" before substituting numbers.</li>
</ul>
<p><strong>(d) Common traps:</strong> confusing λ with the mean, forgetting to convert units, thinking P(X &gt; μ) = 0.5, forgetting to "erase the past" at "has already", mixing P(X ≤ x) with P(X &gt; x), using a linear approximation in a backwards question.</p>

<h3>How it is done at work</h3>
<p>When the website cuongthai.com (assumed numbers below) runs for real, you usually have a request log with timestamps. From it:</p>
<ul>
<li><strong>Estimate the rate:</strong> compute the time difference between two consecutive log lines (SQL: <code>LAG()</code> over time; Python: subtract adjacent elements; Excel: a difference column), take the mean x̄, then λ ≈ 1/x̄ (program 11, simulated data: 2000 gaps with mean 0.5126 seconds, so λ ≈ 1.951 requests per second).</li>
<li><strong>Check the exponential assumption:</strong> in the exponential model σ = μ, so the coefficient of variation σ/μ ≈ 1. If you measure σ/μ well above 1 the traffic is bursty and the exponential formula will underestimate the surges. Real web traffic often has peak hours, so "constant rate" holds only within short windows.</li>
<li><strong>Measure p95, not just the mean:</strong> for the exponential, p95 ≈ 3 times the mean (section 3); program 11 compares empirical p50/p95/p99 with theory. API response-time reports to customers usually use p95 because the mean hides the long tail.</li>
<li><strong>Capacity:</strong> requests per second ≈ Poisson(λ); from it compute the probability that one second sees more than 5 requests, then decide on queue size or rate limit.</li>
<li><strong>The attacker's angle:</strong> real users' requests arrive randomly (coefficient of variation near 1), but a bot that fires "like a clock" (every 1 second ± 0.05 second) has a coefficient of variation near 0 (program 10 in the ★ part: 1.028 against 0.029). It is a signal for spotting bots when you compare the time gaps of each IP address; only a signal, not proof, since a legitimate cron job is just as regular.</li>
</ul>
<pre><code class="language-python">import math
import random

# Ở công ty: ước lượng lam từ log, rồi tính p50/p95/p99 của khoảng cách giữa request (số giả định) / At work: estimate lam from a log, then p50/p95/p99 of the request gaps (assumed numbers)
random.seed(291)
true_mean = 0.5                       # giây, "sự thật" ẩn trong mô phỏng / seconds, the hidden "truth" of the simulation
gaps = [random.expovariate(1 / true_mean) for _ in range(2000)]   # 2000 khoảng cách đo được từ log / 2000 gaps measured from the log

xbar = sum(gaps) / len(gaps)
lam_hat = 1 / xbar                    # ước lượng lam = 1 / trung bình mẫu / estimate lam = 1 / sample mean
print("n gaps       =", len(gaps))
print("sample mean  =", round(xbar, 4), "seconds")
print("lam_hat      =", round(lam_hat, 4), "requests per second")

gs = sorted(gaps)
def pct(p):
    return gs[int(p * len(gs)) - 1]
print()
print("percentile   empirical   theory -ln(1-p)/lam_hat")
for p in (0.50, 0.95, 0.99):
    th = -math.log(1 - p) / lam_hat
    print(f"p{int(p * 100):&lt;11} {pct(p):&lt;11.4f} {th:.4f}")

# Dung lượng: số request mỗi giây ~ Poisson(lam_hat); P(hơn 5 request trong 1 giây) / Capacity: requests per second ~ Poisson(lam_hat); P(more than 5 in one second)
mu = lam_hat
p_gt5 = 1 - sum(math.exp(-mu) * mu ** k / math.factorial(k) for k in range(6))
print()
print("requests per second ~ Poisson(", round(mu, 4), ")")
print("P(more than 5 requests in one second) =", round(p_gt5, 4))
print("P(gap &lt; 10 ms) =", round(1 - math.exp(-lam_hat * 0.01), 4))</code></pre>
<div class="out">n gaps       = 2000
sample mean  = 0.5126 seconds
lam_hat      = 1.951 requests per second

percentile   empirical   theory -ln(1-p)/lam_hat
p50          0.3568      0.3553
p95          1.4696      1.5355
p99          2.4298      2.3605

requests per second ~ Poisson( 1.951 )
P(more than 5 requests in one second) = 0.0149
P(gap &lt; 10 ms) = 0.0193</div>
<p>Reading the output: the empirical p50 and p95 are near theory but not equal, because an estimate from 2000 samples has error; the empirical p95 is 1.4696 while the formula −ln(0.05)/λ̂ gives 1.5355 (about 4% apart). That is why a report says "measured p95" rather than "p95 derived from λ" when real data exist. Real tools: Excel <code>=EXPON.DIST(x, lambda, TRUE)</code>; Python <code>math.exp</code> or <code>random.expovariate</code>; SQL <code>LAG(time_column)</code>.</p>
<div class="note-ct"><strong>Link to the real project.</strong> At cuongthai.com you can measure the gap between two calls to an API (assumed number: mean 0.8 seconds at peak hour), estimate λ, then use the exponential and Poisson to choose a sensible rate limit. Link to the course: choose your project's log data as the topic of the Chapter 4 project milestone.</div>

<h3>The interviewer will ask</h3>
<ul>
<li><strong>"Requests arrive as a Poisson process at 100 per second. How are the gaps between two requests distributed, and what is the mean?"</strong> — Exponential with λ = 100 per second, mean 1/100 second = 10 ms; the probability that a gap is longer than 10 ms is e<sup>−1</sup> = 0.3679.</li>
<li><strong>"A server has run 1000 hours without a fault. What is the probability it fails in the next hour?"</strong> — If faults are random and follow the exponential model, it is like a new server (memorylessness), probability 1 − e<sup>−λ</sup> with λ the fault rate per hour. But add: worn hardware breaks the exponential assumption, and you need a model whose failure rate rises with age (Weibull).</li>
<li><strong>"Why report p95 instead of the mean?"</strong> — Time distributions are right-skewed; for the exponential, σ = μ and p95 ≈ 3μ, so the mean hides a group of customers who wait very long.</li>
</ul>

<h3>★ Advanced / outside the textbook (not examined)</h3>
<ul>
<li><strong>Constant hazard rate.</strong> The instantaneous failure rate h(x) = f(x)/S(x) = λ for every x (the output of program 10 below: always 0.2500). That is "memoryless" seen as a single number; a wearing part has h rising with time, and the Weibull distribution (Montgomery 4.10) describes that.</li>
<li><strong>Only the exponential is memoryless</strong> among continuous non-negative distributions (a theorem proved in higher probability books); the discrete version is the geometric distribution.</li>
<li><strong>Series systems:</strong> for two independent components failing as Exp(λ<sub>1</sub>) and Exp(λ<sub>2</sub>), the time until the first failure of the system is Exp(λ<sub>1</sub> + λ<sub>2</sub>) (the rates add). Example 3(d) is a special case.</li>
<li><strong>Waiting for the r-th event:</strong> the sum of r independent exponential gaps is the Erlang distribution (textbook 4.9, outside the FLM; more generally the gamma), with mean r/λ.</li>
<li><strong>Estimating λ:</strong> λ̂ = 1/x̄ is the maximum-likelihood estimate; point estimation in Chapter 6 and confidence intervals in Chapter 7 will give you tools to judge the error.</li>
</ul>
<pre><code class="language-python">import math
import random

random.seed(7)
n = 300000

# 1. Tỉ lệ hỏng (hazard) h(x) = f(x)/S(x) = lam, hằng số / constant failure rate
lam = 0.25
print("hazard h(x) = f(x)/S(x), lam = 0.25:")
for x in [0.5, 2, 8, 20]:
    f = lam * math.exp(-lam * x)
    S = math.exp(-lam * x)
    print(f"  x = {x:&lt;5} h = {f / S:.4f}")

# 2. Nối tiếp: min của hai mũ độc lập là mũ với lam1 + lam2 / 2. In series: the min of two independent exponentials is exponential with lam1 + lam2
l1, l2 = 0.2, 0.3
mins = [min(random.expovariate(l1), random.expovariate(l2)) for _ in range(n)]
print()
print("min of Exp(0.2) and Exp(0.3): sample mean =", round(sum(mins) / n, 4), " theory 1/(0.2+0.3) =", round(1 / (l1 + l2), 4))

# 3. Tổng của hai khoảng cách (chờ sự kiện thứ hai): trung bình 2/lam (Erlang, mục 4.9 giáo trình) / 3. Sum of two gaps (waiting for the 2nd event): mean 2/lam (Erlang, textbook 4.9)
sums = [random.expovariate(lam) + random.expovariate(lam) for _ in range(n)]
print("sum of 2 gaps (lam 0.25): sample mean =", round(sum(sums) / n, 4), " theory 2/lam =", 2 / lam)

# 4. Trung vị = ln 2 / lam, nhỏ hơn trung bình / 4. Median = ln 2 / lam, smaller than the mean
xs = sorted(random.expovariate(lam) for _ in range(n))
print()
print("median: sample =", round(xs[n // 2], 4), " theory ln2/lam =", round(math.log(2) / lam, 4), " mean =", 1 / lam)

# 5. Hệ số biến thiên sigma/mean = 1 với mũ; bot "đều như đồng hồ" gần 0 / 5. Coefficient of variation sigma/mean = 1 for exponential; a clockwork bot is near 0
def cv(v):
    m = sum(v) / len(v)
    s = math.sqrt(sum((x - m) ** 2 for x in v) / (len(v) - 1))
    return s / m
human = [random.expovariate(1.0) for _ in range(5000)]
bot = [1.0 + random.uniform(-0.05, 0.05) for _ in range(5000)]
print()
print("coefficient of variation sigma/mean:")
print("  exponential gaps (random arrivals) =", round(cv(human), 3))
print("  clockwork bot (1 s +/- 0.05 s)     =", round(cv(bot), 3))</code></pre>
<div class="out">hazard h(x) = f(x)/S(x), lam = 0.25:
  x = 0.5   h = 0.2500
  x = 2     h = 0.2500
  x = 8     h = 0.2500
  x = 20    h = 0.2500

min of Exp(0.2) and Exp(0.3): sample mean = 1.9985  theory 1/(0.2+0.3) = 2.0
sum of 2 gaps (lam 0.25): sample mean = 8.0084  theory 2/lam = 8.0

median: sample = 2.7672  theory ln2/lam = 2.7726  mean = 4.0

coefficient of variation sigma/mean:
  exponential gaps (random arrivals) = 1.028
  clockwork bot (1 s +/- 0.05 s)     = 0.029</div>
<p><strong>Want to go deeper:</strong> the base on e<sup>x</sup> and ln is in the Math for ML course <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-1-3-mu-log">lesson 1.3 — Exponentials and logarithms</a>; reading skewed distributions, long tails and outliers is in the Statistics &amp; Data Science course <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-2-2-phan-phoi-ngoai-le">lesson 2.2</a>; measuring p95 and alerting in practice is in the <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a> course. The next lessons of the chapter: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-10-lab">lesson 4.10 (Chapter 4 lab)</a> and <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-11-quiz">lesson 4.11 (Chapter 4 quiz)</a>.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>The gap between two requests to an API has a mean of 0.8 seconds and an exponential distribution (assumed numbers). On paper, write λ with its unit, then compute P(X &gt; 2), P(X &lt; 0.5) and P(0.5 &lt; X &lt; 2).</li>
<li>Find the 95th percentile and the median of the gap (use x = −μ · ln(1 − p)). Predict first: about how many times larger than the mean is p95?</li>
<li>The number of requests in 10 seconds is Poisson with what mean? What is the probability of no request at all in 10 seconds?</li>
<li>Run the program below to compare; then change 0.8 to 0.4 (double the rate) and see how P(X &gt; 2) becomes the square of its old value.</li>
</ol>
<pre><code class="language-python">import math

# Thực hành: khoảng cách giữa hai request tới API trung bình 0.8 giây (số giả định) / Practice: gap between two API requests, mean 0.8 s (assumed numbers)
mean = 0.8
lam = 1 / mean
print("lam =", lam, "requests per second")
print("P(gap &gt; 2 s)       =", round(math.exp(-lam * 2), 4))
print("P(gap &lt; 0.5 s)     =", round(1 - math.exp(-lam * 0.5), 4))
print("P(0.5 &lt; gap &lt; 2)   =", round(math.exp(-lam * 0.5) - math.exp(-lam * 2), 4))
print("95th percentile    =", round(-mean * math.log(0.05), 4), "seconds")
print("median             =", round(mean * math.log(2), 4), "seconds")
mu = lam * 10
print("requests in 10 s   : Poisson mean =", mu, " P(none in 10 s) =", f"{math.exp(-mu):.6f}")</code></pre>
<div class="out">lam = 1.25 requests per second
P(gap &gt; 2 s)       = 0.0821
P(gap &lt; 0.5 s)     = 0.4647
P(0.5 &lt; gap &lt; 2)   = 0.4532
95th percentile    = 2.3966 seconds
median             = 0.5545 seconds
requests in 10 s   : Poisson mean = 12.5  P(none in 10 s) = 0.000004</div>
<p><strong>Done when:</strong> your paper gives λ = 1.25 per second; P(X &gt; 2) = 0.0821; P(X &lt; 0.5) = 0.4647; P(0.5 &lt; X &lt; 2) = 0.4532; p95 = 2.3966 seconds (≈ 3 times the mean 0.8); median 0.5545 seconds; Poisson mean 12.5 and P(no request) = 0.000004, matching the Python output.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">exponential distribution</span><span class="v">the distribution of the waiting time between two Poisson events; f(x) = λe<sup>−λx</sup>, x ≥ 0.</span></div>
<div class="kv"><span class="k">rate λ</span><span class="v">average number of events per unit of time; unit 1/time; the mean wait is 1/λ.</span></div>
<div class="kv"><span class="k">mean time between events / mean time to failure</span><span class="v">μ = 1/λ; if the exam gives a "mean", then λ = 1/mean.</span></div>
<div class="kv"><span class="k">survival function S(x)</span><span class="v">P(X &gt; x) = e<sup>−λx</sup>: the probability of still being "alive", or still waiting, after time x.</span></div>
<div class="kv"><span class="k">Poisson process</span><span class="v">a random, independent stream of events with constant rate; counts are Poisson, the time between events is exponential.</span></div>
<div class="kv"><span class="k">memoryless property</span><span class="v">P(X &gt; s + t | X &gt; s) = P(X &gt; t): the past does not affect the additional waiting time.</span></div>
<div class="kv"><span class="k">percentile / quantile</span><span class="v">x<sub>p</sub> = −ln(1 − p)/λ: the time below which p percent of the gaps fall.</span></div>
<div class="kv"><span class="k">median</span><span class="v">ln 2/λ ≈ 0.6931/λ, smaller than the mean 1/λ because the distribution is skewed right.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>The exponential distribution describes the waiting time between two Poisson events: f(x) = λe<sup>−λx</sup>, F(x) = 1 − e<sup>−λx</sup>, S(x) = P(X &gt; x) = e<sup>−λx</sup>, and P(a &lt; X &lt; b) = e<sup>−λa</sup> − e<sup>−λb</sup>.</li>
<li>The Poisson ↔ exponential bridge: "waiting longer than t" means "no event in t", so P(X &gt; t) = P(N = 0) = e<sup>−λt</sup> with N ~ Poisson(λt).</li>
<li>μ = 1/λ, σ² = 1/λ², σ = μ; P(X &gt; μ) = 0.3679 (not 0.5), median = ln 2/λ, p95 ≈ 3μ; backwards: x = −ln(remaining fraction)/λ.</li>
<li>λ has unit 1/time; if the exam gives a mean then λ = 1/mean, if it gives a rate convert units to match x; confusing λ with the mean is the number-one trap.</li>
<li>Memorylessness: P(X &gt; s + t | X &gt; s) = e<sup>−λ(s+t)</sup>/e<sup>−λs</sup> = e<sup>−λt</sup>; see "has already" and erase the past; true for random faults, false for wearing parts.</li>
<li>Every answer can be checked in Python (<code>math.exp</code>, <code>random.expovariate(λ)</code> takes the rate, not the mean); at work you estimate λ = 1/x̄ from a log and remember to report p95, not just the mean.</li>
</ul>
<a class="link-card" href="/exam?course=MAS291" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">MAS291 exam room</span><span class="lc-sub">Practise PT/FE-style multiple choice to try this lesson's "exponential" questions with other numbers.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Exponential_distribution" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Wikipedia — Exponential distribution</span><span class="lc-sub">A summary of the formulas, memorylessness and the link with the Poisson process, for extra reading in English.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/random.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Python docs — random</span><span class="lc-sub">Describes random.expovariate(lambd): the parameter is 1.0 divided by the desired mean.</span></span>
</a>
<a class="link-card" href="https://www.itl.nist.gov/div898/handbook/eda/section3/eda3667.htm" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">NIST e-Handbook — Exponential distribution</span><span class="lc-sub">NIST reference page: formulas, plots and the properties of the exponential distribution.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 4 · Bài 4.9 · Montgomery mục 4.8 — Phân phối mũ (Exponential Distribution)</span>
<h2>Phân phối mũ: thời gian chờ giữa hai sự kiện ngẫu nhiên — và vì sao nó "không nhớ" bạn đã chờ bao lâu</h2>
<p class="lead">Bạn mở log của một API và thấy hai request liên tiếp cách nhau 0.3 giây, rồi 4 giây, rồi 0.1 giây: khoảng cách cứ nhảy lung tung. Có luật nào cho những khoảng cách đó không? Có: nếu các request đến "ngẫu nhiên, độc lập", khoảng cách giữa chúng tuân theo phân phối mũ, và mọi xác suất chỉ cần đúng một con số λ. Bài này trả lời bốn câu: công thức f(x) = λe<sup>−λx</sup> và F(x) = 1 − e<sup>−λx</sup> đến từ đâu, vì sao μ = 1/λ và σ² = 1/λ², <strong>đơn vị của λ là gì và vì sao nhầm λ với trung bình là bẫy số 1 của đề</strong>, và tính không nhớ nghĩa là gì (kèm chứng minh ba dòng). Học xong bạn làm được mọi câu "exponential" của PT/FE bằng máy tính cầm tay và tự kiểm bằng Python.</p>
<div class="callout ok"><strong>Phần này ứng với:</strong> Montgomery &amp; Runger mục <strong>4.8</strong> (Exponential Distribution — phân phối mũ; nếu bản giáo trình của bạn đánh số lệch một đơn vị thì cứ tìm theo <em>tên</em> mục), FLM <strong>Chương 4 (buổi 19–26)</strong>, CLO4. Trên web bài này mang số 4.9 vì bài 4.4 gộp các mục 4.1–4.3 của giáo trình. Bài dựa trên: xác suất là diện tích và CDF ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-4-pdf-cdf-lien-tuc">bài 4.4</a>, kỳ vọng và phương sai bằng tích phân ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-5-ky-vong-lien-tuc">bài 4.5</a>, và phân phối Poisson ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-8-poisson">bài 3.8</a> (bạn nên đọc bài 3.8 trước, vì mũ và Poisson là hai mặt của một đồng xu). Bạn đã xem phần mũ ngắn trong video <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-pdf-cdf-deu-mu">bài 4.2 (PDF, CDF, đều và mũ)</a>; bài này đi sâu hơn: trực giác, chứng minh, đơn vị, ví dụ tính tay và đề thi. <strong>Chưa dạy ở đây:</strong> phân phối Erlang/gamma (mục 4.9 của giáo trình) và Weibull (4.10) — chỉ nhắc ở phần ★ vì không thuộc FLM. Ký hiệu đúng Montgomery: phương sai viết <strong>V(X)</strong> hoặc σ².</div>

<h3>0. Đọc ký hiệu và từ khoá trước khi vào bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">X ~ Exp(λ)</span><span class="v">đọc "X có phân phối mũ với tham số λ". Dấu ~ đọc là "có phân phối"; Exp là Exponential (mũ). Đề thi thường không viết ký hiệu này mà nói bằng lời: "X is exponentially distributed with mean …".</span></div>
<div class="kv"><span class="k">λ (đọc "lam-đa")</span><span class="v">tốc độ (rate): trung bình có bao nhiêu sự kiện xảy ra trong MỘT đơn vị thời gian. Ví dụ λ = 0.5 request mỗi giây. Đơn vị của λ là "1 trên thời gian".</span></div>
<div class="kv"><span class="k">e và e<sup>−λx</sup></span><span class="v">e ≈ 2.71828 là hằng số Euler. e<sup>−λx</sup> đọc "e mũ trừ lam-đa x". Nó bằng 1 khi x = 0 và nhỏ dần về 0 khi x lớn. Trên máy tính cầm tay bấm phím e<sup>x</sup> (hoặc exp) rồi nhập số âm.</span></div>
<div class="kv"><span class="k">ln (đọc "lốc tự nhiên")</span><span class="v">hàm ngược của e<sup>x</sup>: ln(e<sup>a</sup>) = a. Dùng khi phải tính NGƯỢC (biết xác suất, tìm thời gian). Ví dụ ln(20) ≈ 2.9957.</span></div>
<div class="kv"><span class="k">f(x), F(x), S(x)</span><span class="v">f(x) là hàm mật độ (PDF), F(x) = P(X ≤ x) là CDF, và S(x) = P(X &gt; x) = 1 − F(x) là hàm "sống sót" (survival: xác suất còn chưa xảy ra sau thời gian x). Với phân phối mũ S(x) đẹp nhất nên mọi bài đều dùng nó.</span></div>
<div class="kv"><span class="k">μ, σ, σ² = V(X)</span><span class="v">trung bình, độ lệch chuẩn và phương sai của X. Với phân phối mũ: μ = 1/λ, σ = 1/λ, V(X) = 1/λ². Đề thi tiếng Anh: mean, standard deviation, variance.</span></div>
<div class="kv"><span class="k">P(A | B)</span><span class="v">đọc "xác suất của A, biết rằng B đã xảy ra" (bài 2.4). Dấu | đọc là "biết rằng". Tính không nhớ nói về P(X &gt; s + t | X &gt; s).</span></div>
<div class="kv"><span class="k">Poisson process (quá trình Poisson)</span><span class="v">dòng sự kiện đến ngẫu nhiên, độc lập với nhau, với tốc độ trung bình không đổi λ trên mỗi đơn vị thời gian (bài 3.8). Số sự kiện trong khoảng dài t là Poisson với trung bình λt; khoảng cách giữa hai sự kiện là mũ.</span></div>
</div>
<p><strong>Từ khoá tiếng Anh trong đề báo hiệu dạng bài này:</strong></p>
<table>
<thead><tr><th>Từ khoá trong đề</th><th>Nghĩa Việt</th><th>Việc cần làm</th></tr></thead>
<tbody>
<tr><td>"exponentially distributed", "exponential distribution"</td><td>có phân phối mũ</td><td>dùng f(x) = λe<sup>−λx</sup>, x ≥ 0</td></tr>
<tr><td>"with mean …", "average time", "mean time to failure"</td><td>có trung bình …, thời gian trung bình tới khi hỏng</td><td>đây là μ = 1/λ, nên λ = 1/μ (<strong>không</strong> đặt λ = số đó)</td></tr>
<tr><td>"at a rate of … per hour", "on average … per minute", "Poisson process"</td><td>với tốc độ … mỗi giờ, trung bình … mỗi phút</td><td>đây mới là λ; kiểm đơn vị khớp với đơn vị thời gian trong câu hỏi</td></tr>
<tr><td>"time between", "waiting time", "interarrival time", "lifetime", "time to failure"</td><td>thời gian giữa hai lần, thời gian chờ, tuổi thọ, thời gian tới khi hỏng</td><td>biến liên tục ≥ 0 ⇒ nghĩ ngay tới phân phối mũ</td></tr>
<tr><td>"more than", "exceeds", "at least", "still functioning", "survives beyond"</td><td>lớn hơn, vượt quá, ít nhất, còn hoạt động, sống quá</td><td>P(X &gt; x) = e<sup>−λx</sup> (một bước, không cần 1 − …)</td></tr>
<tr><td>"less than", "within", "fails before", "at most"</td><td>nhỏ hơn, trong vòng, hỏng trước, nhiều nhất</td><td>P(X ≤ x) = 1 − e<sup>−λx</sup></td></tr>
<tr><td>"between a and b"</td><td>nằm giữa a và b</td><td>e<sup>−λa</sup> − e<sup>−λb</sup></td></tr>
<tr><td>"given that", "has already worked", "has already waited"</td><td>biết rằng, đã chạy rồi, đã chờ rồi</td><td>tính không nhớ: bỏ phần quá khứ đi</td></tr>
<tr><td>"percentile", "only 10% … exceed", "warranty"</td><td>phân vị, chỉ 10% vượt quá, thời hạn bảo hành</td><td>tính ngược: x = −ln(phần còn lại) / λ</td></tr>
</tbody>
</table>

<h3>1. Poisson đếm, phân phối mũ đo: cùng một dòng sự kiện, hai cách nhìn</h3>
<p><strong>Ý tưởng.</strong> Hãy hình dung các request đến API của một website như những chấm rơi ngẫu nhiên trên một trục thời gian. Bạn có hai cách hỏi: (1) "Trong 1 phút có bao nhiêu chấm?" — câu hỏi <em>đếm</em>, trả lời bằng phân phối Poisson (bài 3.8). (2) "Từ lúc này, bao lâu nữa chấm tiếp theo mới xuất hiện?" — câu hỏi <em>đo thời gian chờ</em>, trả lời bằng phân phối mũ. Hai câu hỏi cùng một dòng sự kiện, nên công thức của chúng nối với nhau bằng một phép suy luận rất ngắn.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đếm trong khoảng t</span><span class="lz-d">Tốc độ λ sự kiện mỗi đơn vị thời gian ⇒ số sự kiện N trong khoảng dài t là Poisson với trung bình λt.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chờ lâu hơn t = không có gì trong t</span><span class="lz-d">"Sự kiện kế tiếp đến sau thời điểm t" nghĩa là "trong khoảng [0, t] không có sự kiện nào": X &gt; t ⇔ N = 0.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Thay vào công thức Poisson</span><span class="lz-d">P(N = 0) = e<sup>−λt</sup>(λt)<sup>0</sup>/0! = e<sup>−λt</sup>, vì (λt)<sup>0</sup> = 1 và 0! = 1.</span></div>
<div class="lz-step"><span class="lz-k">Kết quả</span><span class="lz-t">P(X &gt; t) = e<sup>−λt</sup></span><span class="lz-d">Suy ra F(t) = 1 − e<sup>−λt</sup>, và đạo hàm cho f(t) = λe<sup>−λt</sup>.</span></div>
</div>
<div class="formula"><span class="lbl">Cầu nối Poisson ↔ mũ (Montgomery 4.8)</span>N ~ Poisson(λt) ⇒ P(N = 0) = e<sup>−λt</sup> &nbsp;⇒&nbsp; P(X &gt; t) = e<sup>−λt</sup> &nbsp;⇒&nbsp; F(t) = 1 − e<sup>−λt</sup> &nbsp;⇒&nbsp; f(t) = λe<sup>−λt</sup></div>
<ul>
<li><strong>N</strong>: số sự kiện trong khoảng dài t (0, 1, 2, … — biến rời rạc). <strong>X</strong>: thời gian từ bây giờ tới sự kiện kế tiếp, hoặc giữa hai sự kiện liên tiếp (biến liên tục, X ≥ 0).</li>
<li><strong>λ</strong>: số sự kiện trung bình trên MỘT đơn vị thời gian; <strong>t</strong>: độ dài khoảng đang xét, <strong>cùng đơn vị thời gian với λ</strong>. Tích λt là số sự kiện trung bình trong khoảng t (không có đơn vị).</li>
<li><strong>Điều kiện áp dụng:</strong> dòng sự kiện là quá trình Poisson: sự kiện đến độc lập với nhau, tốc độ trung bình không đổi, không hai sự kiện trùng đúng một lúc. Nếu đề không nói gì mà chỉ cho "exponential" thì cứ dùng công thức; nếu đề cho dữ liệu thật thì phải kiểm giả định (mục "Ở công ty làm thế nào").</li>
<li><strong>Dùng được cả hai chiều:</strong> đề cho Poisson thì có thể giải bằng mũ và ngược lại; ví dụ 2 bên dưới làm cả hai cách.</li>
</ul>
<p><strong>Liên tưởng đời thường.</strong> Tin nhắn Zalo đến điện thoại bạn lúc nhóm lớp đang sôi nổi: trung bình 3 tin mỗi phút. Đếm tin trong một phút là Poisson (đôi khi 0 tin, đôi khi 7 tin). Còn thời gian chờ tới tin kế tiếp thì hầu hết là ngắn (vài giây), thỉnh thoảng có khoảng lặng dài. Đó chính là hình dạng của phân phối mũ: <strong>nhiều khoảng ngắn, ít khoảng rất dài</strong>. Điều bất ngờ với người mới: ngay cả khi tốc độ đều, các sự kiện ngẫu nhiên vẫn "đi thành cụm" rồi "vắng lặng", chứ không đều như đồng hồ.</p>
<p><strong>Nếu… thì sao?</strong></p>
<ul>
<li><strong>Tốc độ tăng gấp đôi</strong> (λ → 2λ): khoảng cách trung bình giảm một nửa, và P(X &gt; t) trở thành bình phương của giá trị cũ, vì e<sup>−2λt</sup> = (e<sup>−λt</sup>)².</li>
<li><strong>Đổi đơn vị từ phút sang giây</strong>: λ chia cho 60, trung bình nhân 60, nhưng xác suất của cùng một sự việc không đổi (mục 4).</li>
<li><strong>Sự kiện không còn độc lập</strong> (ví dụ một đợt tấn công làm request dồn cục): các khoảng cách ngắn hơn và dồn nhiều hơn mô hình mũ dự đoán; công thức mũ sẽ đánh giá thấp xác suất của những đợt tăng vọt.</li>
</ul>
<p>Chương trình 02 ở mục <strong>🐍 Kiểm bằng Python</strong> bên dưới mô phỏng đúng dòng sự kiện này: nó sinh các khoảng cách mũ, rồi đếm số sự kiện mỗi phút và so với Poisson. Hai bảng khớp nhau, tức là "đếm" và "đo" thật sự là một.</p>

<h3>2. Mật độ, CDF và hàm sống sót: ba hàm từ một con số λ</h3>
<p><strong>Ý tưởng.</strong> Từ bước 1, phân phối mũ chỉ cần <strong>một</strong> tham số λ. Hàm "sống sót" S(x) = P(X &gt; x) = e<sup>−λx</sup> là hàm dễ nhớ nhất: nó bắt đầu ở 1 (chắc chắn còn phải chờ) và giảm dần về 0. Từ S suy ra mọi thứ khác: F = 1 − S, và f là đạo hàm của F (bài 4.4: f = F'), nên f(x) = λe<sup>−λx</sup>.</p>
<div class="formula"><span class="lbl">Phân phối mũ — mật độ, CDF, sống sót (Montgomery 4.8)</span>f(x) = λ · e<sup>−λx</sup> &nbsp;với x ≥ 0 (và f(x) = 0 với x &lt; 0)<br>F(x) = P(X ≤ x) = 1 − e<sup>−λx</sup> &nbsp;với x ≥ 0<br>S(x) = P(X &gt; x) = e<sup>−λx</sup> &nbsp;với x ≥ 0<br>P(a &lt; X &lt; b) = e<sup>−λa</sup> − e<sup>−λb</sup> &nbsp;với 0 ≤ a &lt; b</div>
<ul>
<li><strong>λ &gt; 0</strong>: tốc độ, đơn vị "1 trên đơn vị thời gian" (mỗi phút, mỗi giờ…).</li>
<li><strong>x</strong>: thời gian chờ hoặc tuổi thọ, cùng đơn vị thời gian với 1/λ. <strong>e<sup>−λx</sup></strong>: tích λ · x không có đơn vị; nếu bạn thấy đơn vị không khử nhau thì đã nhầm.</li>
<li><strong>f(x)</strong>: mật độ, đơn vị 1/thời gian; f(0) = λ có thể lớn hơn 1 (ví dụ λ = 2 mỗi phút) mà không sao, vì f không phải xác suất (bài 4.4 và 4.6).</li>
<li><strong>P(a &lt; X &lt; b)</strong> = F(b) − F(a) = (1 − e<sup>−λb</sup>) − (1 − e<sup>−λa</sup>) = e<sup>−λa</sup> − e<sup>−λb</sup>: số lớn hơn (e<sup>−λa</sup>) đứng trước, nên kết quả dương. P(X = x) = 0 với mọi x (biến liên tục), nên &lt; hay ≤ không khác nhau.</li>
<li><strong>Điều kiện áp dụng:</strong> chỉ khi đề nói phân phối mũ (hoặc quá trình Poisson). Với phân phối khác, e<sup>−λx</sup> không phải xác suất.</li>
</ul>
<p><strong>Trực giác về hình dạng.</strong> Đồ thị f bắt đầu cao nhất ở x = 0 (giá trị λ) rồi giảm dần như dốc trượt, không bao giờ chạm 0. Vì sao cao nhất ở 0? Vì "sự kiện kế tiếp đến ngay lập tức" là kết quả dễ xảy ra nhất khi tốc độ đều. Bảng dưới (λ = 0.5 mỗi phút, tức trung bình 2 phút) cho thấy: 39.35% khoảng cách ngắn hơn 1 phút, nhưng vẫn có 13.53% dài hơn 4 phút. Các số này là chương trình 01 ở mục 🐍 in ra.</p>
<table>
<thead><tr><th>x (phút)</th><th>f(x)</th><th>F(x) = P(X ≤ x)</th><th>S(x) = P(X &gt; x)</th></tr></thead>
<tbody>
<tr><td>0</td><td>0.5000</td><td>0.0000</td><td>1.0000</td></tr>
<tr><td>1</td><td>0.3033</td><td>0.3935</td><td>0.6065</td></tr>
<tr><td>2 (= trung bình)</td><td>0.1839</td><td>0.6321</td><td>0.3679</td></tr>
<tr><td>4</td><td>0.0677</td><td>0.8647</td><td>0.1353</td></tr>
<tr><td>6</td><td>0.0249</td><td>0.9502</td><td>0.0498</td></tr>
<tr><td>8</td><td>0.0092</td><td>0.9817</td><td>0.0183</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "xác suất vượt quá trung bình là 50%".</strong> Với phân phối chuẩn thì đúng, với phân phối mũ thì sai: P(X &gt; μ) = e<sup>−λμ</sup> = e<sup>−1</sup> = 0.3679, tức chỉ khoảng 36.8% khoảng cách dài hơn trung bình, và 63.2% ngắn hơn. Lý do: đồ thị lệch phải, một vài khoảng rất dài kéo trung bình lên cao hơn trung vị (trung vị = ln 2/λ ≈ 0.6931 · μ). Cách tránh: đừng bao giờ đoán P(X &gt; μ) = 0.5 mà hãy tính e<sup>−λx</sup>. Nếu bạn nhận ra x = μ, kết quả luôn là 0.3679.</p></div>

<h3>3. Trung bình μ = 1/λ và phương sai σ² = 1/λ²</h3>
<p><strong>Trực giác trước công thức.</strong> λ là "mấy sự kiện mỗi đơn vị thời gian". Nếu mỗi phút có 0.5 sự kiện thì cứ trung bình 1/0.5 = 2 phút mới có một sự kiện: thời gian trung bình cho mỗi sự kiện là nghịch đảo của tốc độ, giống như "30 km/giờ" nghĩa là "2 phút mỗi km". Công thức dưới đây chỉ là cách tích phân xác nhận lại điều đó.</p>
<div class="formula"><span class="lbl">Trung bình và phương sai của phân phối mũ (Montgomery 4.8)</span>μ = E(X) = 1/λ<br>σ² = V(X) = 1/λ²<br>σ = 1/λ = μ &nbsp;(độ lệch chuẩn BẰNG trung bình)</div>
<ul>
<li><strong>μ</strong>: thời gian chờ trung bình giữa hai sự kiện, đơn vị thời gian. <strong>σ²</strong>: phương sai, đơn vị là (thời gian)²; <strong>σ</strong>: độ lệch chuẩn, đơn vị thời gian.</li>
<li>Vì σ = μ, phân phối mũ có độ phân tán rất lớn so với trung bình: "trung bình 2 phút" vẫn cho khoảng cách 6 phút (xác suất 4.98%, bảng ở mục 2).</li>
<li><strong>Điều kiện áp dụng:</strong> các công thức này chỉ dùng cho phân phối mũ; không suy sang Poisson (Poisson có μ = σ² = λ, hai bài khác nhau).</li>
</ul>
<p><strong>Chứng minh bằng tích phân từng phần</strong> (cho bạn tò mò; thi không bắt chứng minh). Từ bài 4.5, E(X) = ∫ x f(x) dx với x chạy từ 0 tới ∞. Tích phân từng phần với u = x và dv = λe<sup>−λx</sup>dx:</p>
<ul>
<li>E(X) = [−x · e<sup>−λx</sup>] (từ 0 tới ∞) + ∫ e<sup>−λx</sup> dx = 0 + 1/λ. Số hạng thứ nhất bằng 0 ở cả hai đầu mút (ở ∞ vì e<sup>−λx</sup> giảm về 0 nhanh hơn x tăng; ở 0 vì x = 0).</li>
<li>E(X²) = ∫ x² λe<sup>−λx</sup> dx = [−x² e<sup>−λx</sup>] + ∫ 2x e<sup>−λx</sup> dx = 0 + (2/λ) · ∫ x λe<sup>−λx</sup> dx = (2/λ) · (1/λ) = 2/λ².</li>
<li>V(X) = E(X²) − μ² = 2/λ² − 1/λ² = 1/λ² (công thức phương sai ở bài 4.5).</li>
</ul>
<p>Chương trình 01 ở mục 🐍 kiểm lại bằng tích phân số (Simpson): với λ = 0.5 nó ra diện tích 1.0, trung bình 2.0 và phương sai 4.0, đúng 1/λ và 1/λ².</p>
<p><strong>Phân vị (tính ngược).</strong> Muốn tìm thời gian x<sub>p</sub> sao cho P(X ≤ x<sub>p</sub>) = p, giải 1 − e<sup>−λx</sup> = p ⇒ e<sup>−λx</sup> = 1 − p ⇒ x = −ln(1 − p)/λ = −μ · ln(1 − p). Ví dụ trung vị (p = 0.5): x = ln 2/λ ≈ 0.6931 μ. Phân vị 95%: x = −ln(0.05) · μ ≈ 2.9957 μ, tức "p95 ≈ 3 lần trung bình". Bài 4.7 (chuẩn) tính ngược bằng bảng z; ở đây tính ngược bằng ln, không cần bảng.</p>
<div class="callout ok"><strong>Mẹo kiểm nhanh:</strong> nếu μ = 1/λ, thì với x = μ luôn có S = 0.3679, với x = 2μ có S = 0.1353, với x = 3μ có S = 0.0498. Ba số này cùng với e<sup>−0.5</sup> = 0.6065 giúp bạn ước lượng đáp số trước khi bấm máy.</div>

<h3>4. Đơn vị của λ và bẫy nhầm λ với trung bình</h3>
<p>Đây là chỗ đề thi bắt nhiều người nhất, vì cùng một câu có thể cho "mean" hoặc cho "rate" và hai thứ này là <strong>nghịch đảo</strong> của nhau.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đề cho "mean/average time"?</span><span class="lz-d">Đó là μ, đơn vị thời gian (phút, năm). Đặt λ = 1/μ. Đừng dùng μ làm λ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đề cho "rate/per hour/Poisson process"?</span><span class="lz-d">Đó là λ, đơn vị 1/thời gian. Trung bình chờ là 1/λ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đồng bộ đơn vị với câu hỏi</span><span class="lz-d">Nếu λ tính theo giờ mà câu hỏi hỏi 10 phút: đổi 10 phút = 1/6 giờ, hoặc đổi λ sang mỗi phút. Chọn MỘT hệ đơn vị rồi giữ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Kiểm bằng ước lượng</span><span class="lz-d">Tích λ · x phải không đơn vị. Nếu λ · x rất lớn (hàng chục) mà đề hỏi "khả năng cao hay thấp?" thì nghi ngờ đã nhầm đơn vị.</span></div>
</div>
<table>
<thead><tr><th>Cách nói trong đề</th><th>Đại lượng</th><th>λ</th></tr></thead>
<tbody>
<tr><td>"mean of 4 minutes between arrivals"</td><td>trung bình μ = 4 phút</td><td>λ = 1/4 = 0.25 mỗi phút (= 15 mỗi giờ)</td></tr>
<tr><td>"arrivals at a rate of 15 per hour"</td><td>tốc độ λ = 15 mỗi giờ</td><td>λ = 15 mỗi giờ (= 0.25 mỗi phút), trung bình 4 phút</td></tr>
<tr><td>"mean time to failure is 5 years"</td><td>μ = 5 năm</td><td>λ = 0.2 mỗi năm</td></tr>
<tr><td>"failure rate of 0.002 per hour"</td><td>λ = 0.002 mỗi giờ</td><td>μ = 1/0.002 = 500 giờ</td></tr>
</tbody>
</table>
<pre><code class="language-python">import math
import random

# Đơn vị của lam, và bẫy nhầm lam với trung bình / units of lam, and the lam-vs-mean trap
print("Mean gap 4 minutes means rate lam = 1/4:")
print("  per minute :", 1 / 4)
print("  per hour   :", 1 / 4 * 60)
print("  per second :", round(1 / 4 / 60, 6))

print()
print("P(wait &gt; 2 minutes) in three unit systems:")
print("  minutes: e^(-0.25 * 2)       =", round(math.exp(-0.25 * 2), 4))
print("  hours  : e^(-15 * (2/60))    =", round(math.exp(-15 * (2 / 60)), 4))
print("  seconds: e^(-(1/240) * 120)  =", round(math.exp(-(1 / 240) * 120), 4))

print()
print("Trap: 'mean of 4 minutes' used as lam = 4")
print("  wrong e^(-4 * 2) =", round(math.exp(-4 * 2), 4), "  right e^(-2/4) =", round(math.exp(-2 / 4), 4))

# random.expovariate nhận lam (tốc độ), KHÔNG phải trung bình / random.expovariate takes lam (the rate), NOT the mean
random.seed(291)
n = 200000
right = sum(random.expovariate(1 / 4) for _ in range(n)) / n
wrong = sum(random.expovariate(4) for _ in range(n)) / n
print()
print("random.expovariate(1/4): sample mean =", round(right, 4), "(mean 4 minutes, correct)")
print("random.expovariate(4)  : sample mean =", round(wrong, 4), "(mean 0.25 minutes, WRONG for 'mean 4')")

# Đơn vị của f(x): 1/phút; xác suất không có đơn vị / unit of f(x): 1/minute; a probability has no unit
lam = 2.0   # mỗi phút / per minute
print()
print("lam = 2 per minute: f(0) =", lam, "(per minute) can exceed 1; P(X &lt;= 0.5) =", round(1 - math.exp(-lam * 0.5), 4))</code></pre>
<div class="out">Mean gap 4 minutes means rate lam = 1/4:
  per minute : 0.25
  per hour   : 15.0
  per second : 0.004167

P(wait &gt; 2 minutes) in three unit systems:
  minutes: e^(-0.25 * 2)       = 0.6065
  hours  : e^(-15 * (2/60))    = 0.6065
  seconds: e^(-(1/240) * 120)  = 0.6065

Trap: 'mean of 4 minutes' used as lam = 4
  wrong e^(-4 * 2) = 0.0003   right e^(-2/4) = 0.6065

random.expovariate(1/4): sample mean = 4.0036 (mean 4 minutes, correct)
random.expovariate(4)  : sample mean = 0.2512 (mean 0.25 minutes, WRONG for 'mean 4')

lam = 2 per minute: f(0) = 2.0 (per minute) can exceed 1; P(X &lt;= 0.5) = 0.6321</div>
<p>Ba hệ đơn vị (phút, giờ, giây) cùng cho 0.6065: chứng tỏ xác suất không phụ thuộc đơn vị, miễn là λ và x được đổi cùng nhau. Còn dùng "mean 4" làm λ = 4 cho ra 0.0003, nhỏ hơn giá trị đúng khoảng hai nghìn lần. Dòng cuối cho thấy cái bẫy của thư viện: <code>random.expovariate</code> nhận <strong>λ (tốc độ)</strong>, không phải trung bình; Excel cũng vậy, <code>=EXPON.DIST(x, lambda, TRUE)</code> cho F(x) và FALSE cho f(x), với tham số thứ hai là λ chứ không phải trung bình.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhầm λ với trung bình (và quên đổi đơn vị).</strong> Đề: "mean of 4 minutes" ⇒ nhiều bạn viết e<sup>−4x</sup>. Đúng phải là e<sup>−x/4</sup>. Đề: "18 events per hour, find P(no event in 10 minutes)" ⇒ nhiều bạn viết e<sup>−18 · 10</sup> (đơn vị lệch nhau) hoặc e<sup>−18/10</sup> (chia thay vì nhân). Đúng: λ = 18/60 = 0.3 mỗi phút, λt = 3, đáp số e<sup>−3</sup> = 0.0498. Cách tránh: trước khi thay số, luôn viết ra "λ = … trên … " cả đơn vị; đề cho mean thì viết "λ = 1/mean = …" thành một dòng riêng.</p></div>
<div class="callout warn"><strong>Hai chữ "mũ" khác nhau.</strong> "Exponential distribution" (phân phối mũ) là một phân phối xác suất. "Exponential backoff" (lùi theo cấp số nhân) là kỹ thuật retry mà thời gian chờ tăng 1 giây, 2 giây, 4 giây, 8 giây… Hai thứ trùng tên nhưng khác bản chất; có chỗ trộn hai thứ (thêm nhiễu ngẫu nhiên vào thời gian lùi), nhưng đề thi MAS291 chỉ hỏi phân phối.</div>

<h3>5. Tính không nhớ (memoryless): chứng minh và ý nghĩa</h3>
<p><strong>Phát biểu.</strong> Nếu X là phân phối mũ, thì với mọi s, t ≥ 0: <strong>P(X &gt; s + t | X &gt; s) = P(X &gt; t)</strong>. Bằng lời: biết rằng bạn đã chờ s rồi mà sự kiện chưa đến, xác suất phải chờ THÊM ít nhất t nữa y hệt như lúc mới bắt đầu chờ. Giáo trình Montgomery gọi là "lack of memory property" (tính chất mất trí nhớ), viết dạng P(X &lt; t<sub>1</sub> + t<sub>2</sub> | X &gt; t<sub>1</sub>) = P(X &lt; t<sub>2</sub>), cùng một ý.</p>
<div class="formula"><span class="lbl">Chứng minh tính không nhớ (ba dòng)</span>P(X &gt; s + t | X &gt; s) = P(X &gt; s + t và X &gt; s) / P(X &gt; s) = P(X &gt; s + t) / P(X &gt; s)<br>= e<sup>−λ(s+t)</sup> / e<sup>−λs</sup> = e<sup>−λt</sup> = P(X &gt; t)</div>
<ul>
<li>Dòng 1: định nghĩa xác suất có điều kiện P(A | B) = P(A và B)/P(B) (bài 2.4); "X &gt; s + t và X &gt; s" chính là "X &gt; s + t" vì đã vượt s + t thì chắc chắn vượt s.</li>
<li>Dòng 2: thay S(x) = e<sup>−λx</sup>. Khi chia hai luỹ thừa cùng cơ số e thì trừ số mũ: −λ(s + t) − (−λs) = −λt. Số s <strong>biến mất</strong>, đó là toàn bộ phép màu.</li>
</ul>
<p><strong>Trực giác.</strong> Các sự kiện trong quá trình Poisson độc lập với nhau và tốc độ không đổi, nên từ thời điểm bất kỳ trở đi, tương lai trông y hệt như lúc bắt đầu, bất kể quá khứ có sự kiện hay "vắng lặng". Nếu bạn đứng ở trạm chờ một chuyến mà chuyến đến theo kiểu Poisson, thì sau 20 phút chờ, thời gian chờ còn lại vẫn có trung bình đúng bằng lúc vừa tới. Chương trình 06 dưới đây cho thấy bằng bảng (không phụ thuộc s) và bằng mô phỏng: lấy tất cả linh kiện còn sống tại thời điểm s, phần đời còn lại của chúng vẫn có trung bình xấp xỉ 5, bằng đúng trung bình ban đầu.</p>
<pre><code class="language-python">import math
import random

# Tính không nhớ: P(X &gt; s + t | X &gt; s) = P(X &gt; t) / memorylessness
mean, t = 5.0, 2.0
lam = 1 / mean
print("Exponential, mean 5, t = 2:  P(X &gt; t) =", round(math.exp(-lam * t), 4))
print("s     P(X &gt; s+t | X &gt; s) = S(s+t)/S(s)")
for s in [0, 1, 2, 5, 10, 20]:
    ratio = math.exp(-lam * (s + t)) / math.exp(-lam * s)
    print(f"{s:&lt;5} {ratio:.4f}")

# Đối chứng 1: phân phối đều U(0, 10) KHÔNG không nhớ / contrast 1: uniform U(0, 10) is NOT memoryless
print()
print("Uniform U(0, 10): P(X &gt; s+2 | X &gt; s) = (8 - s)/(10 - s)")
for s in [0, 1, 2, 5, 7]:
    print(f"{s:&lt;5} {(10 - 2 - s) / (10 - s):.4f}")

# Đối chứng 2: linh kiện MÒN (Weibull dạng 2, scale 5): S(x) = exp(-(x/5)^2) / contrast 2: a part that WEARS OUT (Weibull shape 2, scale 5): S(x) = exp(-(x/5)^2)
print()
print("Wearing-out part, S(x) = exp(-(x/5)^2): P(X &gt; s+2 | X &gt; s)")
def S(x):
    return math.exp(-((x / 5) ** 2))
for s in [0, 1, 2, 5, 7]:
    print(f"{s:&lt;5} {S(s + 2) / S(s):.4f}")

# Mô phỏng: chỉ giữ các linh kiện đã sống quá s, xem phần còn lại / simulation: keep only parts alive at s, look at what remains
random.seed(291)
xs = [random.expovariate(lam) for _ in range(600000)]
print()
print("Simulation, exponential mean 5: among those alive at s, fraction that lasts 2 more")
for s in [0, 3, 8]:
    alive = [x for x in xs if x &gt; s]
    print(f"s = {s}: alive = {len(alive):&lt;7} fraction = {sum(x &gt; s + 2 for x in alive) / len(alive):.4f}")
    print(f"        mean remaining life = {sum(x - s for x in alive) / len(alive):.4f}")</code></pre>
<div class="out">Exponential, mean 5, t = 2:  P(X &gt; t) = 0.6703
s     P(X &gt; s+t | X &gt; s) = S(s+t)/S(s)
0     0.6703
1     0.6703
2     0.6703
5     0.6703
10    0.6703
20    0.6703

Uniform U(0, 10): P(X &gt; s+2 | X &gt; s) = (8 - s)/(10 - s)
0     0.8000
1     0.7778
2     0.7500
5     0.6000
7     0.3333

Wearing-out part, S(x) = exp(-(x/5)^2): P(X &gt; s+2 | X &gt; s)
0     0.8521
1     0.7261
2     0.6188
5     0.3829
7     0.2780

Simulation, exponential mean 5: among those alive at s, fraction that lasts 2 more
s = 0: alive = 600000  fraction = 0.6706
        mean remaining life = 5.0131
s = 3: alive = 329632  fraction = 0.6709
        mean remaining life = 5.0165
s = 8: alive = 121396  fraction = 0.6701
        mean remaining life = 5.0303</div>
<p>Đọc output: hàng đầu cho thấy 0.6703 ở mọi s (mũ). Phân phối đều U(0, 10) <em>không phải</em> phân phối không nhớ: xác suất sống thêm 2 giảm dần (0.8000 → 0.3333), vì đoạn còn lại ngắn dần. Linh kiện "mòn" (Weibull dạng 2, ngoài giáo trình) cũng KHÔNG có tính không nhớ: càng già, khả năng sống thêm 2 càng thấp (0.8521 → 0.2780). Mô phỏng ở cuối: ở s = 0, 3, 8 phần trăm "sống thêm 2" đều ≈ 0.67 và tuổi thọ còn lại trung bình đều ≈ 5.</p>
<p><strong>Ý nghĩa và liên tưởng.</strong></p>
<ul>
<li><strong>Linh kiện không "già":</strong> với tuổi thọ mũ, một bóng đèn đã sáng 10 năm có cùng xác suất cháy trong năm tới như bóng vừa lắp. Mô hình này hợp với lỗi xảy ra do sự cố ngẫu nhiên từ bên ngoài (sét đánh, ai đó rút nhầm dây, một bit bị lật), không hợp với hỏng do mòn (ổ cứng quay, má phanh). Thực tế các phần cơ khí thường mòn nên mũ chỉ là xấp xỉ, thường dùng cho linh kiện điện tử ở giữa đời hoặc lỗi ngẫu nhiên của hệ thống.</li>
<li><strong>Chờ xe buýt:</strong> nếu xe đến theo kiểu Poisson (ngẫu nhiên, không theo lịch), việc "đã chờ 20 phút" không làm xe "sắp đến" hơn. Nếu xe chạy đúng lịch thì khác hẳn: chờ càng lâu càng gần giờ xe đến, và mô hình đúng là phân phối đều (bài 4.6), không phải mũ.</li>
<li><strong>Tương tự rời rạc:</strong> phân phối hình học (bài 3.6, chờ tới lần thành công đầu tiên) cũng không nhớ: đã tung 10 lần mà chưa ra mặt ngửa thì lần tới vẫn 50%. Phân phối mũ là "bản liên tục" của ý đó.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — hiểu sai tính không nhớ theo hai hướng.</strong> (1) "Đã chờ lâu rồi thì sắp tới" là ngụ biện "người đánh bạc" (gambler's fallacy): với mũ, chờ lâu không làm sự kiện sắp đến hơn. (2) Ngược lại "đã chờ lâu rồi nên chắc không đến nữa" cũng sai, vì quá khứ không ảnh hưởng. Đề thi hay cho câu "linh kiện đã chạy 6 giờ, tính xác suất chạy thêm ≥ 4 giờ", phương án nhiễu hấp dẫn là e<sup>−λ·10</sup> (cộng 6 + 4) hoặc e<sup>−λ·6</sup> (nhầm). Cách tránh: thấy "has already" + mũ thì <strong>xoá quá khứ</strong>, chỉ tính e<sup>−λt</sup> với t là phần THÊM.</p></div>

<h3>6. Cây chọn công thức: đề cho gì thì làm gì</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tìm λ</div><div class="lz-nsub">Đề cho mean μ ⇒ λ = 1/μ. Đề cho rate ⇒ λ = rate. Đổi đơn vị sao cho khớp với x trong câu hỏi.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Có "given that / has already" không?</div><div class="lz-nsub">Có ⇒ bỏ quá khứ (tính không nhớ), chỉ giữ phần thời gian THÊM. Không ⇒ bước 3.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Xác định loại xác suất</div><div class="lz-nsub">"more than / exceeds / still working" ⇒ e<sup>−λx</sup> · "less than / within / fails by" ⇒ 1 − e<sup>−λx</sup> · "between a and b" ⇒ e<sup>−λa</sup> − e<sup>−λb</sup>.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Đề hỏi ngược (thời gian ứng với xác suất)?</div><div class="lz-nsub">P(X ≤ x) = p ⇒ x = −ln(1 − p)/λ. P(X &gt; x) = q ⇒ x = −ln(q)/λ.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Đề hỏi số sự kiện trong khoảng?</div><div class="lz-nsub">Đó là Poisson với trung bình λt (bài 3.8), không phải mũ. Nhiều lô độc lập ⇒ kết hợp với nhị thức (ví dụ 3).</div></div></div>
</div>

<h3>✍ Ví dụ tính tay</h3>
<p><strong>Ví dụ 1 (cơ bản) — thời gian giữa hai request.</strong> <em>The time between two successive requests to an API is exponentially distributed with a mean of 2 seconds. Find (a) P(X &gt; 3), (b) P(X ≤ 1), (c) P(1 &lt; X &lt; 4).</em> (số giả định)</p>
<ul>
<li><strong>Nhận diện:</strong> "exponentially distributed with a mean of 2" ⇒ μ = 2 là <em>trung bình</em>, nên λ = 1/μ = 1/2 = 0.5 mỗi giây. "more than" ⇒ sống sót; "≤" ⇒ F; "between" ⇒ hiệu hai số.</li>
<li>(a) P(X &gt; 3) = e<sup>−λ·3</sup> = e<sup>−0.5 · 3</sup> = e<sup>−1.5</sup> = 0.2231.</li>
<li>(b) P(X ≤ 1) = 1 − e<sup>−0.5 · 1</sup> = 1 − e<sup>−0.5</sup> = 1 − 0.6065 = 0.3935.</li>
<li>(c) P(1 &lt; X &lt; 4) = e<sup>−0.5 · 1</sup> − e<sup>−0.5 · 4</sup> = e<sup>−0.5</sup> − e<sup>−2</sup> = 0.6065 − 0.1353 = 0.4712.</li>
<li>Kết quả: <strong>(a) 0.2231 · (b) 0.3935 · (c) 0.4712</strong>. Kết luận bằng lời: khoảng 22.3% khoảng cách dài hơn 3 giây; khoảng 39.4% ngắn tới mức ≤ 1 giây. Và P(X &gt; mean) = e<sup>−1</sup> = 0.3679, không phải 0.5.</li>
</ul>
<pre><code class="language-python">import math
import random

# Ví dụ 1: thời gian giữa hai request, trung bình 2 giây (số giả định) / Example 1: time between two requests, mean 2 s (assumed numbers)
mean = 2.0
lam = 1 / mean          # = 0.5 request mỗi giây / = 0.5 requests per second
print("lam =", lam, "per second")
p_gt3 = math.exp(-lam * 3)                       # P(X &gt; 3) = e^(-3 lam)
p_le1 = 1 - math.exp(-lam * 1)                   # P(X &lt;= 1) = 1 - e^(-lam)
p_1_4 = math.exp(-lam * 1) - math.exp(-lam * 4)  # P(1 &lt; X &lt; 4) = F(4) - F(1)
print("P(X &gt; 3)     =", round(p_gt3, 4))
print("P(X &lt;= 1)    =", round(p_le1, 4))
print("P(1 &lt; X &lt; 4) =", round(p_1_4, 4))
print("mean =", mean, " sigma =", 1 / lam)
print("P(X &gt; mean)  =", round(math.exp(-1), 4), "(not 0.5!)")

# Kiểm bằng mô phỏng Monte Carlo / check by Monte Carlo simulation
random.seed(291)
xs = [random.expovariate(lam) for _ in range(400000)]
n = len(xs)
print()
print("Monte Carlo with", n, "gaps:")
print("P(X &gt; 3)     ~", round(sum(x &gt; 3 for x in xs) / n, 4))
print("P(X &lt;= 1)    ~", round(sum(x &lt;= 1 for x in xs) / n, 4))
print("P(1 &lt; X &lt; 4) ~", round(sum(1 &lt; x &lt; 4 for x in xs) / n, 4))
print("P(X &gt; mean)  ~", round(sum(x &gt; mean for x in xs) / n, 4))</code></pre>
<div class="out">lam = 0.5 per second
P(X &gt; 3)     = 0.2231
P(X &lt;= 1)    = 0.3935
P(1 &lt; X &lt; 4) = 0.4712
mean = 2.0  sigma = 2.0
P(X &gt; mean)  = 0.3679 (not 0.5!)

Monte Carlo with 400000 gaps:
P(X &gt; 3)     ~ 0.2234
P(X &lt;= 1)    ~ 0.3926
P(1 &lt; X &lt; 4) ~ 0.4719
P(X &gt; mean)  ~ 0.3683</div>
<p><strong>Ví dụ 2 (trung bình) — đơn vị và cầu nối Poisson.</strong> <em>Log-ons to a system occur as a Poisson process with a mean of 30 per hour. (a) What is the probability of no log-on in a 4-minute interval? (b) At least one? (c) What is the probability that the time until the next log-on is between 1 and 3 minutes? (d) Find the time t such that the probability of waiting longer than t is 0.05.</em> (số giả định)</p>
<ul>
<li><strong>Nhận diện:</strong> "Poisson process with a mean of 30 per hour" ⇒ 30 là <em>tốc độ</em> theo giờ. Câu hỏi tính theo phút, nên đổi: λ = 30/60 = 0.5 mỗi phút. "no log-on in 4 minutes" ⇔ thời gian chờ X &gt; 4.</li>
<li>(a) <strong>Cách mũ:</strong> P(X &gt; 4) = e<sup>−0.5 · 4</sup> = e<sup>−2</sup> = 0.1353. <strong>Cách Poisson:</strong> số log-on N trong 4 phút có trung bình λt = 0.5 · 4 = 2, P(N = 0) = e<sup>−2</sup> · 2<sup>0</sup>/0! = e<sup>−2</sup> = 0.1353. Hai cách trùng nhau, đúng như mục 1.</li>
<li>(b) "At least one" là phần bù: 1 − 0.1353 = 0.8647.</li>
<li>(c) P(1 &lt; X &lt; 3) = e<sup>−0.5</sup> − e<sup>−1.5</sup> = 0.6065 − 0.2231 = 0.3834.</li>
<li>(d) P(X &gt; t) = 0.05 ⇒ e<sup>−0.5t</sup> = 0.05 ⇒ −0.5t = ln(0.05) = −2.9957 ⇒ t = 2.9957/0.5 = 5.9915 phút.</li>
<li>Kết quả: <strong>(a) 0.1353 · (b) 0.8647 · (c) 0.3834 · (d) ≈ 5.9915 phút</strong>. Kết luận: trong 4 phút gần như chắc chắn (86.5%) có ít nhất một lượt đăng nhập; và chỉ 5% khoảng chờ vượt quá khoảng 6 phút. Nếu dùng nhầm λ = 30 với đơn vị phút, đáp số rơi về 0 (dòng WRONG trong output).</li>
</ul>
<pre><code class="language-python">import math

# Ví dụ 2: đăng nhập ~ quá trình Poisson, 30 lần mỗi giờ (số giả định) / Example 2: log-ons ~ Poisson process, 30 per hour (assumed numbers)
rate_per_hour = 30
rate_per_min = rate_per_hour / 60        # đổi đơn vị: 0.5 lần mỗi phút / convert units: 0.5 per minute
print("lam =", rate_per_min, "per minute  (mean gap =", 1 / rate_per_min, "minutes)")

t = 4                                    # khoảng 4 phút / a 4-minute interval
p_none = math.exp(-rate_per_min * t)     # P(X &gt; 4)
print("P(no log-on in 4 min)      =", round(p_none, 4))
print("P(at least one in 4 min)   =", round(1 - p_none, 4))

# Cách Poisson: N ~ Poisson(lam * t = 2), P(N = 0) / the Poisson way: N ~ Poisson(lam * t = 2), P(N = 0)
mu = rate_per_min * t
print("Poisson check: mu =", mu, " P(N=0) =", round(math.exp(-mu) * mu ** 0 / math.factorial(0), 4))

print("P(next gap &lt; 1 min)        =", round(1 - math.exp(-rate_per_min * 1), 4))
print("P(1 &lt; gap &lt; 3 min)         =", round(math.exp(-rate_per_min * 1) - math.exp(-rate_per_min * 3), 4))

# Tính ngược: thời điểm t để P(X &gt; t) = 0.05 / working backwards: time t with P(X &gt; t) = 0.05
t95 = -math.log(0.05) / rate_per_min
print("t with P(X &gt; t) = 0.05     =", round(t95, 4), "minutes")

# Lỗi đơn vị hay gặp: dùng lam = 30 với t = 4 phút / common unit mistake: lam = 30 with t = 4 minutes
print()
print("WRONG (lam = 30 with t in minutes): e^(-30*4) =", round(math.exp(-30 * 4), 4))
print("WRONG (forgot t): e^(-0.5)          =", round(math.exp(-0.5), 4))</code></pre>
<div class="out">lam = 0.5 per minute  (mean gap = 2.0 minutes)
P(no log-on in 4 min)      = 0.1353
P(at least one in 4 min)   = 0.8647
Poisson check: mu = 2.0  P(N=0) = 0.1353
P(next gap &lt; 1 min)        = 0.3935
P(1 &lt; gap &lt; 3 min)         = 0.3834
t with P(X &gt; t) = 0.05     = 5.9915 minutes

WRONG (lam = 30 with t in minutes): e^(-30*4) = 0.0
WRONG (forgot t): e^(-0.5)          = 0.6065</div>
<p><strong>Ví dụ 3 (khó, ngang đề FE) — tuổi thọ, tính không nhớ và nhị thức.</strong> <em>The lifetime T (in years) of a component is exponentially distributed with mean 4 years. (a) Find P(T &gt; 6). (b) The component has already worked 3 years; find the probability that it lasts beyond 9 years. (c) Five such components work independently. Find the probability that at least 2 of them last beyond 6 years. (d) A device works only while both a component with mean 4 years and an independent component with mean 12 years work (a series system). Find the probability that the device survives 3 years.</em> (số giả định)</p>
<ul>
<li><strong>Nhận diện:</strong> "mean 4 years" ⇒ λ = 1/4 = 0.25 mỗi năm. (a) là sống sót. (b) có "already worked" ⇒ không nhớ. (c) "five … independently … at least 2" ⇒ nhị thức n = 5 với p = P(T &gt; 6) (bài 3.5). (d) "both" ⇒ độc lập thì nhân xác suất (bài 2.6).</li>
<li>(a) P(T &gt; 6) = e<sup>−0.25 · 6</sup> = e<sup>−1.5</sup> = 0.2231.</li>
<li>(b) P(T &gt; 9 | T &gt; 3) = P(T &gt; 9 − 3) = P(T &gt; 6) = e<sup>−1.5</sup> = 0.2231. Kiểm theo định nghĩa: e<sup>−2.25</sup>/e<sup>−0.75</sup> = e<sup>−1.5</sup>. Phương án nhiễu hay là P(T &gt; 9) = e<sup>−2.25</sup> = 0.1054 (quên điều kiện).</li>
<li>(c) Gọi Y là số linh kiện trong 5 cái sống quá 6 năm, Y ~ Bin(5; p) với p = 0.22313 (lấy 5 chữ số để tránh lệch cuối). P(Y = 0) = (1 − p)<sup>5</sup> = 0.77687<sup>5</sup> = 0.28297. P(Y = 1) = 5 · p · (1 − p)<sup>4</sup> = 5 · 0.22313 · 0.36425 = 0.40637. P(Y ≥ 2) = 1 − 0.28297 − 0.40637 = 0.31066 ≈ 0.3107. (Nếu làm tròn trung gian còn 4 chữ số bạn sẽ ra 0.3106: lệch do làm tròn; Python và đáp án đề chọn 0.3107.)</li>
<li>(d) Hệ sống tới 3 năm khi cả hai sống tới 3 năm: e<sup>−3/4</sup> · e<sup>−3/12</sup> = e<sup>−0.75 − 0.25</sup> = e<sup>−1</sup> = 0.3679.</li>
<li>Kết quả: <strong>(a) 0.2231 · (b) 0.2231 · (c) 0.3107 · (d) 0.3679</strong>. Kết luận: một linh kiện đã sống 3 năm vẫn chỉ có 22.3% sống thêm 6 năm, đúng bằng linh kiện mới; và trong lô 5 cái, khoảng 31% khả năng có ít nhất 2 cái trụ qua 6 năm.</li>
</ul>
<pre><code class="language-python">import math
import random

# Ví dụ 3: tuổi thọ linh kiện ~ mũ, trung bình 4 năm (số giả định) / Example 3: component lifetime ~ exponential, mean 4 years (assumed numbers)
mean = 4.0
lam = 1 / mean
p6 = math.exp(-lam * 6)
print("lam =", lam, "per year")
print("(a) P(T &gt; 6)             =", round(p6, 4))

# (b) không nhớ: biết đã sống 3 năm, P(T &gt; 9 | T &gt; 3) = P(T &gt; 6) / (b) memoryless: alive at 3 years, P(T &gt; 9 | T &gt; 3) = P(T &gt; 6)
cond = math.exp(-lam * 9) / math.exp(-lam * 3)
print("(b) P(T &gt; 9 | T &gt; 3)     =", round(cond, 4), " (same as (a))")

# (c) 5 linh kiện độc lập, ít nhất 2 cái sống quá 6 năm: nhị thức n=5, p=P(T&gt;6) / (c) 5 independent parts, at least 2 last beyond 6 years: binomial n=5, p=P(T&gt;6)
n, p = 5, p6
def binom(k):
    return math.comb(n, k) * p ** k * (1 - p) ** (n - k)
print("(c) p = P(T &gt; 6)         =", round(p, 4))
print("    P(X = 0)             =", round(binom(0), 4))
print("    P(X = 1)             =", round(binom(1), 4))
print("    P(X &gt;= 2) = 1-P0-P1  =", round(1 - binom(0) - binom(1), 4))

# (d) hệ nối tiếp: hỏng khi MỘT trong hai linh kiện hỏng (độc lập, mean 4 và 12 năm) / (d) series system: fails when EITHER part fails (independent, means 4 and 12 years)
l1, l2 = 1 / 4, 1 / 12
print("(d) both survive 3 years =", round(math.exp(-l1 * 3) * math.exp(-l2 * 3), 4))

# Kiểm Monte Carlo cho (a), (b), (c) / Monte Carlo check for (a), (b), (c)
random.seed(291)
ts = [random.expovariate(lam) for _ in range(500000)]
a = sum(t &gt; 6 for t in ts) / len(ts)
alive3 = [t for t in ts if t &gt; 3]
b = sum(t &gt; 9 for t in alive3) / len(alive3)
hits = 0
trials = 100000
for _ in range(trials):
    survivors = sum(random.expovariate(lam) &gt; 6 for _ in range(5))
    hits += survivors &gt;= 2
print()
print("Monte Carlo (a) ~", round(a, 4))
print("Monte Carlo (b) ~", round(b, 4), " (units that survived 3 years:", len(alive3), ")")
print("Monte Carlo (c) ~", round(hits / trials, 4))</code></pre>
<div class="out">lam = 0.25 per year
(a) P(T &gt; 6)             = 0.2231
(b) P(T &gt; 9 | T &gt; 3)     = 0.2231  (same as (a))
(c) p = P(T &gt; 6)         = 0.2231
    P(X = 0)             = 0.283
    P(X = 1)             = 0.4064
    P(X &gt;= 2) = 1-P0-P1  = 0.3107
(d) both survive 3 years = 0.3679

Monte Carlo (a) ~ 0.2238
Monte Carlo (b) ~ 0.2229  (units that survived 3 years: 236758 )
Monte Carlo (c) ~ 0.3119</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Lưu mỗi chương trình thành một tệp rồi chạy: <code>python3 ten.py</code> (Mac/Linux) hoặc <code>py ten.py</code> (Windows). Chỉ cần Python 3, không cần cài thêm gì. Chương trình 01 kiểm công thức bằng tích phân số và cho thấy hình dạng; chương trình 02 là mô phỏng chứng minh "Poisson đếm, mũ đo" của mục 1; các chương trình 03–07 đã ở các mục trên.</p>
<p><strong>Chương trình 01 — dạng hàm, bảng giá trị, biểu đồ ký tự và tích phân Simpson.</strong> Ba dòng cuối khối đầu cho thấy diện tích 1, trung bình 2 và phương sai 4 khớp 1, 1/λ, 1/λ² với λ = 0.5. Bảng cuối cho thấy λ lớn thì trung bình nhỏ và F(1) lớn.</p>
<pre><code class="language-python">import math

# Hàm mật độ f, CDF F và hàm sống sót S của phân phối mũ / density, CDF and survival of the exponential
def f(x, lam):
    return lam * math.exp(-lam * x) if x &gt;= 0 else 0.0

def F(x, lam):
    return 1 - math.exp(-lam * x) if x &gt;= 0 else 0.0

lam = 0.5   # 0.5 sự kiện mỗi phút =&gt; trung bình 1/0.5 = 2 phút giữa hai sự kiện / 0.5 events per minute =&gt; mean gap 1/0.5 = 2 minutes
print("lam = 0.5 per minute, so mean = 1/lam =", 1 / lam, "minutes")
print("x(min)   f(x)      F(x)=P(X&lt;=x)   S(x)=P(X&gt;x)")
for x in [0, 0.5, 1, 2, 3, 4, 6, 8]:
    print(f"{x:&lt;8} {f(x, lam):&lt;9.4f} {F(x, lam):&lt;14.4f} {1 - F(x, lam):.4f}")

# Biểu đồ ký tự của f(x) / text chart of f(x)
print()
print("f(x) as bars (each # = 0.02):")
for x in [0, 1, 2, 3, 4, 6, 8, 10]:
    print(f"x={x:&lt;3} " + "#" * round(f(x, lam) / 0.02) + f"  {f(x, lam):.4f}")

# Tích phân số (Simpson) kiểm: diện tích = 1, trung bình = 1/lam, phương sai = 1/lam^2 / numeric Simpson check: area = 1, mean = 1/lam, variance = 1/lam^2
def simpson(g, a, b, n=60000):
    h = (b - a) / n
    s = g(a) + g(b)
    for i in range(1, n):
        s += g(a + i * h) * (4 if i % 2 else 2)
    return s * h / 3

top = 80.0
area = simpson(lambda x: f(x, lam), 0, top)
mean = simpson(lambda x: x * f(x, lam), 0, top)
second = simpson(lambda x: x * x * f(x, lam), 0, top)
print()
print("area under f      =", round(area, 4))
print("mean   (integral) =", round(mean, 4), " theory 1/lam   =", 1 / lam)
print("V(X)   (integral) =", round(second - mean ** 2, 4), " theory 1/lam^2 =", 1 / lam ** 2)

# Đổi lam: f(0) = lam, trung bình = 1/lam / vary lam: f(0) = lam, mean = 1/lam
print()
print("lam    f(0)=lam   mean=1/lam   V=1/lam^2   P(X&lt;=1)")
for L in [0.25, 0.5, 1, 2, 4]:
    print(f"{L:&lt;6} {f(0, L):&lt;10.4f} {1 / L:&lt;11.4f} {1 / L ** 2:&lt;11.4f} {F(1, L):.4f}")</code></pre>
<div class="out">lam = 0.5 per minute, so mean = 1/lam = 2.0 minutes
x(min)   f(x)      F(x)=P(X&lt;=x)   S(x)=P(X&gt;x)
0        0.5000    0.0000         1.0000
0.5      0.3894    0.2212         0.7788
1        0.3033    0.3935         0.6065
2        0.1839    0.6321         0.3679
3        0.1116    0.7769         0.2231
4        0.0677    0.8647         0.1353
6        0.0249    0.9502         0.0498
8        0.0092    0.9817         0.0183

f(x) as bars (each # = 0.02):
x=0   #########################  0.5000
x=1   ###############  0.3033
x=2   #########  0.1839
x=3   ######  0.1116
x=4   ###  0.0677
x=6   #  0.0249
x=8     0.0092
x=10    0.0034

area under f      = 1.0
mean   (integral) = 2.0  theory 1/lam   = 2.0
V(X)   (integral) = 4.0  theory 1/lam^2 = 4.0

lam    f(0)=lam   mean=1/lam   V=1/lam^2   P(X&lt;=1)
0.25   0.2500     4.0000      16.0000     0.2212
0.5    0.5000     2.0000      4.0000      0.3935
1      1.0000     1.0000      1.0000      0.6321
2      2.0000     0.5000      0.2500      0.8647
4      4.0000     0.2500      0.0625      0.9817</div>
<p><strong>Chương trình 02 — mô phỏng dòng sự kiện.</strong> Ta sinh các khoảng cách mũ với λ = 3 sự kiện mỗi phút rồi cộng dồn thành thời điểm. Hai bảng: số sự kiện mỗi phút khớp Poisson(3), và tỉ lệ khoảng cách dài hơn t khớp e<sup>−3t</sup>. Sai lệch nhỏ ở hàng thứ ba hay thứ tư là sai số ngẫu nhiên của mô phỏng (đổi seed sẽ thấy dao động nhẹ).</p>
<pre><code class="language-python">import math
import random

# Poisson đếm, mũ đo khoảng cách: cùng một quá trình / Poisson counts, exponential measures gaps
random.seed(3)
lam = 3.0            # 3 sự kiện mỗi phút / 3 events per minute
T = 20000            # mô phỏng 20000 phút / simulate 20000 minutes

times = []
t = 0.0
while True:
    t += random.expovariate(lam)     # khoảng cách giữa hai sự kiện ~ mũ(lam) / gap between two events ~ exponential(lam)
    if t &gt;= T:
        break
    times.append(t)
gaps = [times[0]] + [times[i] - times[i - 1] for i in range(1, len(times))]

print("lam =", lam, "events per minute; simulated minutes =", T)
print("events generated      =", len(times))
print("mean gap (simulated)  =", round(sum(gaps) / len(gaps), 4), " theory 1/lam =", round(1 / lam, 4))

# Đếm số sự kiện trong mỗi phút, so với Poisson(lam) / count events per minute, compare with Poisson(lam)
counts = [0] * T
for x in times:
    counts[int(x)] += 1
print()
print("k   fraction of minutes with k events   Poisson P(N=k)")
for k in range(0, 9):
    sim = counts.count(k) / T
    th = math.exp(-lam) * lam ** k / math.factorial(k)
    print(f"{k:&lt;3} {sim:&lt;35.4f} {th:.4f}")

# Cầu nối: P(khoảng cách &gt; t) = P(không có sự kiện trong t) = e^(-lam t) / bridge: P(gap &gt; t) = P(no event in t) = e^(-lam t)
print()
print("t      P(gap &gt; t) simulated   e^(-lam t)")
for t0 in [0.1, 0.25, 0.5, 1.0]:
    sim = sum(1 for g in gaps if g &gt; t0) / len(gaps)
    print(f"{t0:&lt;6} {sim:&lt;22.4f} {math.exp(-lam * t0):.4f}")</code></pre>
<div class="out">lam = 3.0 events per minute; simulated minutes = 20000
events generated      = 59719
mean gap (simulated)  = 0.3349  theory 1/lam = 0.3333

k   fraction of minutes with k events   Poisson P(N=k)
0   0.0489                              0.0498
1   0.1508                              0.1494
2   0.2275                              0.2240
3   0.2223                              0.2240
4   0.1693                              0.1680
5   0.0997                              0.1008
6   0.0491                              0.0504
7   0.0209                              0.0216
8   0.0077                              0.0081

t      P(gap &gt; t) simulated   e^(-lam t)
0.1    0.7429                 0.7408
0.25   0.4736                 0.4724
0.5    0.2264                 0.2231
1.0    0.0500                 0.0498</div>
<div class="callout ok"><strong>Cách đọc kết quả mô phỏng.</strong> Monte Carlo chỉ cho kết quả "gần đúng với sai số ngẫu nhiên" (khoảng vài phần nghìn với hàng trăm nghìn mẫu). Đáp số thi vẫn là công thức đúng; mô phỏng chỉ là cách để bạn tin và thấy. Nếu mô phỏng lệch hẳn công thức (ví dụ 0.0003 so với 0.6065), nguyên nhân gần như chắc là nhầm λ với trung bình.</div>

<h3>🎯 Đề thi hay hỏi</h3>
<p><strong>(a) Các dạng câu của phần này trong PT/FE.</strong></p>
<ul>
<li><strong>Sống sót "still functioning / more than"</strong> với trung bình cho trước: dạng nhiều nhất. Đề cho mean (tuổi thọ, thời gian chờ, thời gian đỗ xe…), hỏi P(X &gt; x). Phương án nhiễu: dùng 1 − e<sup>−x/μ</sup> (phần bù), dùng λ = μ, hoặc đảo tỉ số μ/x.</li>
<li><strong>"Between a and b"</strong> (ví dụ thời gian đỗ xe giữa 2 và 12 phút): tính e<sup>−λa</sup> − e<sup>−λb</sup>; phương án nhiễu thường là chỉ một số hạng hoặc đảo thứ tự hai số hạng.</li>
<li><strong>Tính ngược / phân vị</strong> ("only 10% of customers still hold", "time by which 90% …"): giải bằng ln; phương án nhiễu hấp dẫn nhất là đáp số của việc dùng nhầm phần trăm (0.9 thay vì 0.1) hoặc xấp xỉ tuyến tính.</li>
<li><strong>Đổi đơn vị</strong> khi đề cho rate theo giờ và hỏi theo phút; xuất hiện cả trong câu Poisson ở bài 3.8.</li>
<li><strong>Khái niệm "memoryless"</strong>: câu "which statement is TRUE", hoặc có "has already".</li>
</ul>
<p><strong>(b) 6 câu trắc nghiệm kiểu đề thật</strong> (số khác đề thật; đáp số kiểm bằng chương trình 08 bên dưới).</p>
<p><strong>Câu 1.</strong> The time between arrivals of customers at a service desk is exponentially distributed with a mean of 12 minutes. What is the probability that the time until the next arrival exceeds 20 minutes? &nbsp; A. 0.8111 &nbsp; B. 0.1889 &nbsp; C. 0.0000 &nbsp; D. 0.5488</p>
<p><strong>Câu 2.</strong> Server errors occur as a Poisson process at a rate of 18 per hour. What is the probability that no error occurs in the next 10 minutes? &nbsp; A. 0.0498 &nbsp; B. 0.9502 &nbsp; C. 0.1653 &nbsp; D. 0.7408</p>
<p><strong>Câu 3.</strong> The lifetime of a device is exponentially distributed with a mean of 2500 hours. A manufacturer wants at most 2% of devices to fail within the warranty period. Find the longest warranty period (in hours). &nbsp; A. 50.0 &nbsp; B. 50.5 &nbsp; C. 2450.0 &nbsp; D. 9780.1</p>
<p><strong>Câu 4.</strong> A machine's lifetime is exponentially distributed with a mean of 10 hours. It has already run for 6 hours. What is the probability that it runs at least 4 more hours? &nbsp; A. 0.3679 &nbsp; B. 0.5488 &nbsp; C. 0.6703 &nbsp; D. 0.3297</p>
<p><strong>Câu 5.</strong> X is exponentially distributed with a mean of 5 minutes. What is the variance of X? &nbsp; A. 5 &nbsp; B. 25 &nbsp; C. 0.04 &nbsp; D. 0.2</p>
<p><strong>Câu 6.</strong> Which statement is TRUE? &nbsp; A. For an exponential random variable the mean equals the median. &nbsp; B. If X is exponential with mean 6, then P(X &gt; 6) = 0.5. &nbsp; C. If a component's lifetime is exponential, a component that has already worked 3 years has the same probability of lasting 2 more years as a new component. &nbsp; D. If events occur at a rate of λ = 3 per hour, the mean time between events is 3 hours.</p>
<pre><code class="language-python">import math

# Đáp số các câu trắc nghiệm trong mục "Đề thi hay hỏi" / answers of the exam-style questions
def S(x, mean):          # P(X &gt; x) khi trung bình = mean / P(X &gt; x) when the mean equals mean
    return math.exp(-x / mean)

print("Cau 1: mean 12 min, P(X &gt; 20)")
print("  correct  e^(-20/12)  =", round(S(20, 12), 4))
print("  trap F   1 - that    =", round(1 - S(20, 12), 4))
print("  trap lam=12          =", round(math.exp(-12 * 20), 4))
print("  trap inverted ratio  =", round(math.exp(-12 / 20), 4))

print("Cau 2: 18 events/hour, P(no event in 10 min)")
lam = 18 / 60
print("  correct  e^(-0.3*10) =", round(math.exp(-lam * 10), 4))
print("  trap complement      =", round(1 - math.exp(-lam * 10), 4))
print("  trap lam/t           =", round(math.exp(-18 / 10), 4))
print("  trap forgot t        =", round(math.exp(-lam), 4))

print("Cau 3: mean life 2500 h, P(X &lt;= t) = 0.02")
print("  correct  -2500 ln(0.98) =", round(-2500 * math.log(0.98), 1))
print("  trap linear 2500*0.02   =", 2500 * 0.02)
print("  trap 2500*0.98          =", 2500 * 0.98)
print("  trap -2500 ln(0.02)     =", round(-2500 * math.log(0.02), 1))

print("Cau 4: mean 10 h, ran 6 h, P(lasts &gt;= 4 more h)")
print("  correct  e^(-4/10)   =", round(math.exp(-0.4), 4))
print("  trap total 10h       =", round(math.exp(-1.0), 4))
print("  trap e^(-6/10)       =", round(math.exp(-0.6), 4))
print("  trap complement      =", round(1 - math.exp(-0.4), 4))

print("Cau 5: mean 5, variance")
lam = 1 / 5
print("  correct  1/lam^2 =", round(1 / lam ** 2, 4))
print("  trap mean        =", 1 / lam)
print("  trap lam^2       =", round(lam ** 2, 4))
print("  trap lam         =", lam)

print("Cau 6: statements")
print("  median / mean            =", round(math.log(2), 4), "(so mean != median)")
print("  P(X &gt; mean)              =", round(math.exp(-1), 4))
print("  S(s+t)/S(s) - S(t) at lam=0.5, s=3, t=2 =", round(math.exp(-0.5 * 5) / math.exp(-0.5 * 3) - math.exp(-0.5 * 2), 12))</code></pre>
<div class="out">Cau 1: mean 12 min, P(X &gt; 20)
  correct  e^(-20/12)  = 0.1889
  trap F   1 - that    = 0.8111
  trap lam=12          = 0.0
  trap inverted ratio  = 0.5488
Cau 2: 18 events/hour, P(no event in 10 min)
  correct  e^(-0.3*10) = 0.0498
  trap complement      = 0.9502
  trap lam/t           = 0.1653
  trap forgot t        = 0.7408
Cau 3: mean life 2500 h, P(X &lt;= t) = 0.02
  correct  -2500 ln(0.98) = 50.5
  trap linear 2500*0.02   = 50.0
  trap 2500*0.98          = 2450.0
  trap -2500 ln(0.02)     = 9780.1
Cau 4: mean 10 h, ran 6 h, P(lasts &gt;= 4 more h)
  correct  e^(-4/10)   = 0.6703
  trap total 10h       = 0.3679
  trap e^(-6/10)       = 0.5488
  trap complement      = 0.3297
Cau 5: mean 5, variance
  correct  1/lam^2 = 25.0
  trap mean        = 5.0
  trap lam^2       = 0.04
  trap lam         = 0.2
Cau 6: statements
  median / mean            = 0.6931 (so mean != median)
  P(X &gt; mean)              = 0.3679
  S(s+t)/S(s) - S(t) at lam=0.5, s=3, t=2 = 0.0</div>
<p><strong>Đáp án và lời giải ngắn:</strong></p>
<ul>
<li><strong>Câu 1 — B (0.1889).</strong> "exceeds" ⇒ sống sót; λ = 1/12; P = e<sup>−20/12</sup> = e<sup>−1.6667</sup> = 0.1889. <em>Sai A (0.8111)</em>: đó là P(X ≤ 20), dùng nhầm F. <em>Sai C (0.0000)</em>: đặt λ = 12 (lấy mean làm rate). <em>Sai D (0.5488)</em>: đảo tỉ số, e<sup>−12/20</sup>.</li>
<li><strong>Câu 2 — A (0.0498).</strong> λ = 18/60 = 0.3 mỗi phút; λt = 3; P(X &gt; 10) = e<sup>−3</sup> = 0.0498. <em>Sai B (0.9502)</em>: phần bù, tức "có ít nhất một lỗi". <em>Sai C (0.1653)</em>: e<sup>−18/10</sup>, chia thay vì đổi đơn vị rồi nhân. <em>Sai D (0.7408)</em>: e<sup>−0.3</sup>, quên nhân với 10 phút.</li>
<li><strong>Câu 3 — B (50.5).</strong> "At most 2% fail" ⇒ F(t) = 0.02 ⇒ 1 − e<sup>−t/2500</sup> = 0.02 ⇒ e<sup>−t/2500</sup> = 0.98 ⇒ t = −2500 · ln(0.98) = 50.5. <em>Sai A (50.0)</em>: xấp xỉ tuyến tính 2500 · 0.02, gần đúng nhưng không chính xác (e<sup>−x</sup> ≈ 1 − x chỉ đúng khi x nhỏ); đề thi yêu cầu giá trị chính xác. <em>Sai C (2450.0)</em>: 2500 · 0.98, nhầm vai trò của 0.98. <em>Sai D (9780.1)</em>: −2500 · ln(0.02), dùng 0.02 làm xác suất sống sót.</li>
<li><strong>Câu 4 — C (0.6703).</strong> "has already run" ⇒ không nhớ, chỉ tính phần thêm: e<sup>−4/10</sup> = e<sup>−0.4</sup> = 0.6703. <em>Sai A (0.3679)</em>: e<sup>−10/10</sup>, cộng 6 + 4 (quên điều kiện). <em>Sai B (0.5488)</em>: e<sup>−6/10</sup>, dùng thời gian đã chạy. <em>Sai D (0.3297)</em>: 1 − 0.6703, nhầm "ít nhất" với "dưới".</li>
<li><strong>Câu 5 — B (25).</strong> μ = 5 ⇒ λ = 0.2 ⇒ V(X) = 1/λ² = 25 (cũng bằng μ²). <em>Sai A (5)</em>: đó là trung bình và cũng là σ. <em>Sai C (0.04)</em>: λ², quên lấy nghịch đảo. <em>Sai D (0.2)</em>: đó là λ.</li>
<li><strong>Câu 6 — C.</strong> Đó chính là tính không nhớ. <em>Sai A</em>: trung vị = 0.6931 μ nhỏ hơn trung bình. <em>Sai B</em>: P(X &gt; μ) = e<sup>−1</sup> = 0.3679. <em>Sai D</em>: λ = 3 mỗi giờ ⇒ trung bình 1/3 giờ = 20 phút; "3 giờ" là trộn rate với mean.</li>
</ul>
<p><strong>(c) Mẹo làm nhanh + cách tự kiểm.</strong></p>
<ul>
<li>Thuộc ba số: e<sup>−1</sup> = 0.3679, e<sup>−2</sup> = 0.1353, e<sup>−3</sup> = 0.0498. Khi tỉ số x/μ là số nguyên thì đáp số nằm ngay trong ba số này.</li>
<li>Tự kiểm bằng ước lượng độ lớn: nếu x lớn hơn μ thì P(X &gt; x) phải nhỏ hơn 0.3679; nếu x nhỏ hơn μ thì phải lớn hơn 0.3679. Đáp số nhiễu "0.8111" cho x = 20 &gt; μ = 12 là vô lý ngay.</li>
<li>Xác suất phải trong [0, 1]; "at least one" = 1 − P(không có); phân vị phải dương và với "chỉ q% còn sống" phải lớn hơn trung bình khi q &lt; 36.8%.</li>
<li>Luôn viết một dòng "λ = … mỗi …" trước khi thay số.</li>
</ul>
<p><strong>(d) Bẫy hay sai:</strong> nhầm λ với trung bình, quên đổi đơn vị, tưởng P(X &gt; μ) = 0.5, quên "xoá quá khứ" khi có "has already", dùng nhầm P(X ≤ x) với P(X &gt; x), xấp xỉ tuyến tính ở câu tính ngược.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Khi trang web cuongthai.com (số giả định bên dưới) chạy thật, bạn thường có log request với dấu thời gian. Từ đó:</p>
<ul>
<li><strong>Ước lượng tốc độ:</strong> tính hiệu thời gian giữa hai dòng log liên tiếp (SQL: <code>LAG()</code> theo thời gian; Python: trừ hai phần tử kề nhau; Excel: cột hiệu), lấy trung bình x̄, rồi λ ≈ 1/x̄ (chương trình 11, dữ liệu mô phỏng: 2000 khoảng cách có trung bình 0.5126 giây, nên λ ≈ 1.951 request mỗi giây).</li>
<li><strong>Kiểm giả định mũ:</strong> trong mô hình mũ, σ = μ nên hệ số biến thiên σ/μ ≈ 1. Nếu bạn đo được σ/μ lớn hơn 1 nhiều thì lưu lượng "đi thành đợt" (bursty) và công thức mũ sẽ đánh giá thấp các đợt tăng vọt. Giao thông thực của web thường có đợt cao điểm theo giờ, nên giả định "tốc độ không đổi" chỉ đúng trong từng khoảng ngắn.</li>
<li><strong>Đo p95, không chỉ trung bình:</strong> với mũ, p95 ≈ 3 lần trung bình (mục 3); chương trình 11 so p50/p95/p99 thực nghiệm với lý thuyết. Báo cáo thời gian phản hồi API cho khách thường dùng p95 vì trung bình che mất đuôi dài.</li>
<li><strong>Dung lượng:</strong> số request mỗi giây ≈ Poisson(λ); từ đó tính xác suất một giây có hơn 5 request, rồi quyết định kích thước hàng đợi hoặc giới hạn tốc độ (rate limit).</li>
<li><strong>Góc kẻ xấu:</strong> request của người dùng thật đến ngẫu nhiên (hệ số biến thiên gần 1) nhưng một con bot gửi "đều như đồng hồ" (mỗi 1 giây ± 0.05 giây) có hệ số biến thiên gần 0 (chương trình 10 ở phần ★: 1.028 so với 0.029). Đây là một tín hiệu để phát hiện bot khi bạn so khoảng cách thời gian của từng địa chỉ IP; chỉ là một tín hiệu, không phải bằng chứng, vì cron job hợp lệ cũng đều như vậy.</li>
</ul>
<pre><code class="language-python">import math
import random

# Ở công ty: ước lượng lam từ log, rồi tính p50/p95/p99 của khoảng cách giữa request (số giả định) / At work: estimate lam from a log, then p50/p95/p99 of the request gaps (assumed numbers)
random.seed(291)
true_mean = 0.5                       # giây, "sự thật" ẩn trong mô phỏng / seconds, the hidden "truth" of the simulation
gaps = [random.expovariate(1 / true_mean) for _ in range(2000)]   # 2000 khoảng cách đo được từ log / 2000 gaps measured from the log

xbar = sum(gaps) / len(gaps)
lam_hat = 1 / xbar                    # ước lượng lam = 1 / trung bình mẫu / estimate lam = 1 / sample mean
print("n gaps       =", len(gaps))
print("sample mean  =", round(xbar, 4), "seconds")
print("lam_hat      =", round(lam_hat, 4), "requests per second")

gs = sorted(gaps)
def pct(p):
    return gs[int(p * len(gs)) - 1]
print()
print("percentile   empirical   theory -ln(1-p)/lam_hat")
for p in (0.50, 0.95, 0.99):
    th = -math.log(1 - p) / lam_hat
    print(f"p{int(p * 100):&lt;11} {pct(p):&lt;11.4f} {th:.4f}")

# Dung lượng: số request mỗi giây ~ Poisson(lam_hat); P(hơn 5 request trong 1 giây) / Capacity: requests per second ~ Poisson(lam_hat); P(more than 5 in one second)
mu = lam_hat
p_gt5 = 1 - sum(math.exp(-mu) * mu ** k / math.factorial(k) for k in range(6))
print()
print("requests per second ~ Poisson(", round(mu, 4), ")")
print("P(more than 5 requests in one second) =", round(p_gt5, 4))
print("P(gap &lt; 10 ms) =", round(1 - math.exp(-lam_hat * 0.01), 4))</code></pre>
<div class="out">n gaps       = 2000
sample mean  = 0.5126 seconds
lam_hat      = 1.951 requests per second

percentile   empirical   theory -ln(1-p)/lam_hat
p50          0.3568      0.3553
p95          1.4696      1.5355
p99          2.4298      2.3605

requests per second ~ Poisson( 1.951 )
P(more than 5 requests in one second) = 0.0149
P(gap &lt; 10 ms) = 0.0193</div>
<p>Đọc output: p50 và p95 thực nghiệm gần lý thuyết nhưng không trùng, vì ước lượng từ 2000 mẫu có sai số; p95 thực nghiệm là 1.4696 trong khi công thức −ln(0.05)/λ̂ cho 1.5355 (lệch khoảng 4%). Đó là lý do báo cáo ghi "p95 đo được" thay vì "p95 suy từ λ" khi có dữ liệu thật. Công cụ thật: Excel <code>=EXPON.DIST(x, lambda, TRUE)</code>; Python <code>math.exp</code> hoặc <code>random.expovariate</code>; SQL <code>LAG(thoi_gian)</code>.</p>
<div class="note-ct"><strong>Nối với dự án thật.</strong> Ở cuongthai.com, bạn có thể đo khoảng cách giữa hai lần gọi một API (số giả định: trung bình 0.8 giây trong giờ cao điểm), ước lượng λ, rồi dùng phân phối mũ và Poisson để chọn giới hạn rate limit hợp lý. Nối với khoá: chọn dữ liệu log của dự án xuyên suốt làm đề tài cho Mốc dự án chương 4.</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Request đến theo Poisson 100 mỗi giây thì khoảng cách giữa hai request phân phối thế nào, trung bình bao nhiêu?"</strong> — Mũ với λ = 100 mỗi giây, trung bình 1/100 giây = 10 ms; xác suất khoảng cách dài hơn 10 ms là e<sup>−1</sup> = 0.3679.</li>
<li><strong>"Server đã chạy 1000 giờ không lỗi, xác suất hỏng trong giờ tới là bao nhiêu?"</strong> — Nếu lỗi ngẫu nhiên theo mô hình mũ thì như một server mới (tính không nhớ), xác suất là 1 − e<sup>−λ</sup> với λ là tốc độ lỗi mỗi giờ. Nhưng hãy nói thêm: phần cứng mòn thì mũ không còn đúng, cần mô hình có tỉ lệ hỏng tăng theo tuổi (Weibull).</li>
<li><strong>"Vì sao báo cáo p95 thay vì trung bình?"</strong> — Phân phối thời gian lệch phải; với mũ, σ = μ và p95 ≈ 3μ, nên trung bình che mất một nhóm khách chờ rất lâu.</li>
</ul>

<h3>★ Nâng cao / ngoài giáo trình (không thi)</h3>
<ul>
<li><strong>Tỉ lệ hỏng (hazard) không đổi.</strong> Tỉ lệ hỏng tức thời h(x) = f(x)/S(x) = λ với mọi x (output chương trình 10 dưới đây: luôn 0.2500). Đó chính là "không nhớ" nhìn bằng một con số; linh kiện mòn có h tăng theo thời gian, và phân phối Weibull (Montgomery 4.10) mô tả được điều đó.</li>
<li><strong>Chỉ phân phối mũ có tính không nhớ</strong> trong các phân phối liên tục không âm (một định lý có chứng minh trong các giáo trình xác suất cao hơn); bản rời rạc là phân phối hình học.</li>
<li><strong>Hệ nối tiếp:</strong> cho hai linh kiện độc lập hỏng theo Exp(λ<sub>1</sub>) và Exp(λ<sub>2</sub>), thời gian tới khi hệ đầu tiên hỏng là Exp(λ<sub>1</sub> + λ<sub>2</sub>) (tốc độ cộng lại). Ví dụ 3(d) là trường hợp riêng.</li>
<li><strong>Chờ sự kiện thứ r:</strong> tổng của r khoảng cách mũ độc lập là phân phối Erlang (mục 4.9 của giáo trình, ngoài FLM; tổng quát hơn là gamma), có trung bình r/λ.</li>
<li><strong>Ước lượng λ:</strong> λ̂ = 1/x̄ là ước lượng hợp lý cực đại; ước lượng điểm ở chương 6 và khoảng tin cậy ở chương 7 sẽ cho bạn công cụ đánh giá sai số.</li>
</ul>
<pre><code class="language-python">import math
import random

random.seed(7)
n = 300000

# 1. Tỉ lệ hỏng (hazard) h(x) = f(x)/S(x) = lam, hằng số / constant failure rate
lam = 0.25
print("hazard h(x) = f(x)/S(x), lam = 0.25:")
for x in [0.5, 2, 8, 20]:
    f = lam * math.exp(-lam * x)
    S = math.exp(-lam * x)
    print(f"  x = {x:&lt;5} h = {f / S:.4f}")

# 2. Nối tiếp: min của hai mũ độc lập là mũ với lam1 + lam2 / 2. In series: the min of two independent exponentials is exponential with lam1 + lam2
l1, l2 = 0.2, 0.3
mins = [min(random.expovariate(l1), random.expovariate(l2)) for _ in range(n)]
print()
print("min of Exp(0.2) and Exp(0.3): sample mean =", round(sum(mins) / n, 4), " theory 1/(0.2+0.3) =", round(1 / (l1 + l2), 4))

# 3. Tổng của hai khoảng cách (chờ sự kiện thứ hai): trung bình 2/lam (Erlang, mục 4.9 giáo trình) / 3. Sum of two gaps (waiting for the 2nd event): mean 2/lam (Erlang, textbook 4.9)
sums = [random.expovariate(lam) + random.expovariate(lam) for _ in range(n)]
print("sum of 2 gaps (lam 0.25): sample mean =", round(sum(sums) / n, 4), " theory 2/lam =", 2 / lam)

# 4. Trung vị = ln 2 / lam, nhỏ hơn trung bình / 4. Median = ln 2 / lam, smaller than the mean
xs = sorted(random.expovariate(lam) for _ in range(n))
print()
print("median: sample =", round(xs[n // 2], 4), " theory ln2/lam =", round(math.log(2) / lam, 4), " mean =", 1 / lam)

# 5. Hệ số biến thiên sigma/mean = 1 với mũ; bot "đều như đồng hồ" gần 0 / 5. Coefficient of variation sigma/mean = 1 for exponential; a clockwork bot is near 0
def cv(v):
    m = sum(v) / len(v)
    s = math.sqrt(sum((x - m) ** 2 for x in v) / (len(v) - 1))
    return s / m
human = [random.expovariate(1.0) for _ in range(5000)]
bot = [1.0 + random.uniform(-0.05, 0.05) for _ in range(5000)]
print()
print("coefficient of variation sigma/mean:")
print("  exponential gaps (random arrivals) =", round(cv(human), 3))
print("  clockwork bot (1 s +/- 0.05 s)     =", round(cv(bot), 3))</code></pre>
<div class="out">hazard h(x) = f(x)/S(x), lam = 0.25:
  x = 0.5   h = 0.2500
  x = 2     h = 0.2500
  x = 8     h = 0.2500
  x = 20    h = 0.2500

min of Exp(0.2) and Exp(0.3): sample mean = 1.9985  theory 1/(0.2+0.3) = 2.0
sum of 2 gaps (lam 0.25): sample mean = 8.0084  theory 2/lam = 8.0

median: sample = 2.7672  theory ln2/lam = 2.7726  mean = 4.0

coefficient of variation sigma/mean:
  exponential gaps (random arrivals) = 1.028
  clockwork bot (1 s +/- 0.05 s)     = 0.029</div>
<p><strong>Muốn học sâu:</strong> phần nền về e<sup>x</sup> và ln có ở khoá Toán cho ML <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-1-3-mu-log">bài 1.3 — Mũ và logarit</a>; đọc phân phối lệch, đuôi dài và ngoại lệ ở khoá Thống kê &amp; Khoa học dữ liệu <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-2-2-phan-phoi-ngoai-le">bài 2.2</a>; đo p95 và cảnh báo trong thực tế ở khoá <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a>. Các bài tiếp theo của chương: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-10-lab">bài 4.10 (Lab chương 4)</a> và <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-11-quiz">bài 4.11 (Kiểm tra chương 4)</a>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Khoảng cách giữa hai request tới một API có trung bình 0.8 giây và phân phối mũ (số giả định). Trên giấy, viết λ kèm đơn vị, rồi tính P(X &gt; 2), P(X &lt; 0.5) và P(0.5 &lt; X &lt; 2).</li>
<li>Tìm phân vị 95% và trung vị của khoảng cách (dùng x = −μ · ln(1 − p)). Dự đoán trước: p95 lớn hơn trung bình khoảng mấy lần?</li>
<li>Số request trong 10 giây là Poisson với trung bình bao nhiêu? Xác suất không có request nào trong 10 giây là bao nhiêu?</li>
<li>Chạy chương trình bên dưới để đối chiếu; rồi đổi 0.8 thành 0.4 (tốc độ gấp đôi) và xem P(X &gt; 2) trở thành bình phương của giá trị cũ ra sao.</li>
</ol>
<pre><code class="language-python">import math

# Thực hành: khoảng cách giữa hai request tới API trung bình 0.8 giây (số giả định) / Practice: gap between two API requests, mean 0.8 s (assumed numbers)
mean = 0.8
lam = 1 / mean
print("lam =", lam, "requests per second")
print("P(gap &gt; 2 s)       =", round(math.exp(-lam * 2), 4))
print("P(gap &lt; 0.5 s)     =", round(1 - math.exp(-lam * 0.5), 4))
print("P(0.5 &lt; gap &lt; 2)   =", round(math.exp(-lam * 0.5) - math.exp(-lam * 2), 4))
print("95th percentile    =", round(-mean * math.log(0.05), 4), "seconds")
print("median             =", round(mean * math.log(2), 4), "seconds")
mu = lam * 10
print("requests in 10 s   : Poisson mean =", mu, " P(none in 10 s) =", f"{math.exp(-mu):.6f}")</code></pre>
<div class="out">lam = 1.25 requests per second
P(gap &gt; 2 s)       = 0.0821
P(gap &lt; 0.5 s)     = 0.4647
P(0.5 &lt; gap &lt; 2)   = 0.4532
95th percentile    = 2.3966 seconds
median             = 0.5545 seconds
requests in 10 s   : Poisson mean = 12.5  P(none in 10 s) = 0.000004</div>
<p><strong>Đạt khi:</strong> giấy của bạn ra λ = 1.25 mỗi giây; P(X &gt; 2) = 0.0821; P(X &lt; 0.5) = 0.4647; P(0.5 &lt; X &lt; 2) = 0.4532; p95 = 2.3966 giây (≈ 3 lần trung bình 0.8); trung vị 0.5545 giây; Poisson trung bình 12.5 và P(không có request nào) = 0.000004, khớp output Python.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">exponential distribution (phân phối mũ)</span><span class="v">phân phối của thời gian chờ giữa hai sự kiện Poisson; f(x) = λe<sup>−λx</sup>, x ≥ 0.</span></div>
<div class="kv"><span class="k">rate λ (tốc độ)</span><span class="v">số sự kiện trung bình mỗi đơn vị thời gian; đơn vị 1/thời gian; trung bình chờ là 1/λ.</span></div>
<div class="kv"><span class="k">mean time between events / mean time to failure (trung bình giữa hai sự kiện / tới khi hỏng)</span><span class="v">μ = 1/λ; đề cho "mean" thì λ = 1/mean.</span></div>
<div class="kv"><span class="k">survival function (hàm sống sót) S(x)</span><span class="v">P(X &gt; x) = e<sup>−λx</sup>: xác suất còn "sống" hoặc còn phải chờ sau thời gian x.</span></div>
<div class="kv"><span class="k">Poisson process (quá trình Poisson)</span><span class="v">dòng sự kiện ngẫu nhiên, độc lập, tốc độ không đổi; đếm là Poisson, thời gian giữa hai sự kiện là mũ.</span></div>
<div class="kv"><span class="k">memoryless property (tính không nhớ)</span><span class="v">P(X &gt; s + t | X &gt; s) = P(X &gt; t): quá khứ không ảnh hưởng thời gian chờ thêm.</span></div>
<div class="kv"><span class="k">percentile / quantile (phân vị)</span><span class="v">x<sub>p</sub> = −ln(1 − p)/λ: thời gian mà p phần trăm khoảng cách ngắn hơn.</span></div>
<div class="kv"><span class="k">median (trung vị)</span><span class="v">ln 2/λ ≈ 0.6931/λ, nhỏ hơn trung bình 1/λ vì phân phối lệch phải.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Phân phối mũ mô tả thời gian chờ giữa hai sự kiện Poisson: f(x) = λe<sup>−λx</sup>, F(x) = 1 − e<sup>−λx</sup>, S(x) = P(X &gt; x) = e<sup>−λx</sup>, và P(a &lt; X &lt; b) = e<sup>−λa</sup> − e<sup>−λb</sup>.</li>
<li>Cầu nối Poisson ↔ mũ: "chờ lâu hơn t" nghĩa là "không có sự kiện nào trong t", nên P(X &gt; t) = P(N = 0) = e<sup>−λt</sup> với N ~ Poisson(λt).</li>
<li>μ = 1/λ, σ² = 1/λ², σ = μ; P(X &gt; μ) = 0.3679 (không phải 0.5), trung vị = ln 2/λ, p95 ≈ 3μ; tính ngược x = −ln(phần còn lại)/λ.</li>
<li>λ có đơn vị 1/thời gian; đề cho mean thì λ = 1/mean, đề cho rate thì đổi đơn vị cho khớp x; nhầm λ với trung bình là bẫy số 1.</li>
<li>Tính không nhớ: P(X &gt; s + t | X &gt; s) = e<sup>−λ(s+t)</sup>/e<sup>−λs</sup> = e<sup>−λt</sup>; thấy "has already" thì xoá quá khứ; đúng cho lỗi ngẫu nhiên, không đúng cho linh kiện mòn.</li>
<li>Mọi đáp số kiểm bằng Python (<code>math.exp</code>, <code>random.expovariate(λ)</code> nhận tốc độ chứ không phải trung bình); đi làm, bạn ước lượng λ = 1/x̄ từ log và nhớ báo p95 thay vì chỉ trung bình.</li>
</ul>
<a class="link-card" href="/exam?course=MAS291" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAS291</span><span class="lc-sub">Luyện đề trắc nghiệm kiểu PT/FE để thử các câu "exponential" ở bài này với số khác.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Exponential_distribution" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Wikipedia — Exponential distribution</span><span class="lc-sub">Tóm tắt công thức, tính không nhớ và liên hệ với quá trình Poisson, để đọc thêm bằng tiếng Anh.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/random.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Python docs — random</span><span class="lc-sub">Mô tả random.expovariate(lambd): tham số là 1.0 chia cho trung bình mong muốn.</span></span>
</a>
<a class="link-card" href="https://www.itl.nist.gov/div898/handbook/eda/section3/eda3667.htm" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">NIST e-Handbook — Exponential distribution</span><span class="lc-sub">Trang tham khảo của NIST: công thức, đồ thị và các đại lượng của phân phối mũ.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.10 — 🧪 Exercises 4: continuous distributions + 🛠 Project milestone 3|||4.10 — 🧪 Bài tập chương 4: phân phối liên tục + 🛠 Mốc dự án 3",
      slug: "mas291-d4-10-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Tám bài tập tổng hợp chương 4 (PDF, CDF, kỳ vọng, đều, chuẩn, xấp xỉ chuẩn, mũ) kèm rubric, lời giải Python và mốc dự án 3 gắn mô hình liên tục vào dữ liệu đo thật.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 4 · Lesson 4.10 · 🧪 Exercises 4 + 🛠 Project milestone 3 · Montgomery sections 4.1–4.8 — FLM sessions 19–26</span>
<h2>Eight exercises that pull Chapter 4 together — and the third project milestone: fit a continuous model to your own measurements</h2>
<p class="lead">The six lessons before this one gave you the Chapter 4 toolkit: the probability density function (PDF) and cumulative distribution function (CDF) of a continuous variable, mean and variance by integration, then three familiar families — continuous uniform, normal, exponential — plus the normal approximation to the binomial and Poisson. This lesson makes you use them all at once, like the real exam: eight exercises of rising difficulty (one with a long English statement), a marking scheme, step-by-step solutions checked with real Python — and Project milestone 3, where you attach a continuous model to your own <em>Computer Project</em> dataset.</p>

<div class="callout ok"><strong>This lesson matches:</strong> Montgomery &amp; Runger sections <strong>4.1–4.8</strong> (continuous random variables, PDF, CDF, mean and variance, continuous uniform, normal, normal approximation to the binomial and Poisson, exponential) — <strong>FLM sessions 19–26</strong>, CLO4. It is practice for <strong>Assignment 2</strong> (Chapters 4, 6, 7; the take-home part is at most 50% of the mark, the in-class part at least 50%) and for <strong>Progress Test 2</strong> (15 questions / 30 minutes). The web numbering is slightly different from Montgomery: web lesson 4.4 = Montgomery 4.1–4.3, 4.5 = 4.4, 4.6 = 4.5, 4.7 = 4.6, 4.8 = 4.7, 4.9 = 4.8 (if your edition numbers a section one off, search by section NAME). Notation follows Montgomery: <strong>f(x)</strong>, <strong>F(x)</strong>, <strong>μ = E(X)</strong>, <strong>σ² = V(X)</strong>.</div>

<h3>0. How to attack a continuous problem — five steps, none skipped</h3>
<p>In Chapter 4 the marks that disappear rarely go because of a forgotten integral; they go for three reasons: reading "standard deviation" as "variance", forgetting to turn the mean into λ, and forgetting the continuity correction. Build a fixed habit — one minute slower on the first problem, five minutes faster on the tenth.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Underline keywords, name X</span><span class="lz-d">Say in words: "X = the time / length / number of …". Once you know what X measures or counts, you know its family.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Pick the family + write parameters</span><span class="lz-d">Uniform (a, b) · normal (μ, σ) · exponential (λ = 1 / mean) · or a given f(x). Write the UNIT too.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Turn the question into an area</span><span class="lz-d">"more than" → right tail; "between" → difference of two CDF values; "above what value" → work BACKWARDS.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Standardise or substitute into F(x)</span><span class="lz-d">Normal: Z = (X − μ)/σ then look up Φ. Exponential: e<sup>−λx</sup>. Uniform: ratio of lengths. Discrete count: ±0.5.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Sanity-check the size, then run Python</span><span class="lz-d">Probability in [0, 1]? Tail sensible? Variance not negative? Match with Python before you relax.</span></div>
</div>

<h3>English keywords in the exam — spot the problem type</h3>
<p>MAS291 exams are in English. Learn the first two columns of this table and you already recognise half of the Chapter 4 problem types.</p>
<table><thead><tr><th>Keyword in the question</th><th>Plain meaning</th><th>What it signals</th></tr></thead><tbody>
<tr><td>probability density function (PDF)</td><td>the curve whose AREA gives probability</td><td>f(x) ≥ 0 and total area 1; probability = area, NOT height</td></tr>
<tr><td>cumulative distribution function (CDF)</td><td>running total of probability up to x</td><td>F(x) = P(X ≤ x); its derivative is f(x); P(a &lt; X &lt; b) = F(b) − F(a)</td></tr>
<tr><td>uniformly distributed over the interval</td><td>flat density on [a, b]</td><td>density 1/(b − a); probability = ratio of lengths</td></tr>
<tr><td>normally distributed with mean … and standard deviation …</td><td>bell curve with centre μ and spread σ</td><td>σ is given directly; if the question says "variance", take its square root first</td></tr>
<tr><td>at least / at most / more than / less than</td><td>≥ / ≤ / &gt; / &lt;</td><td>for a continuous variable "at least" and "more than" give the same answer; for a normal approximation of a COUNT they differ (±0.5 correction)</td></tr>
<tr><td>between … and …</td><td>an interval</td><td>Φ(z<sub>b</sub>) − Φ(z<sub>a</sub>) (normal) or e<sup>−λa</sup> − e<sup>−λb</sup> (exponential)</td></tr>
<tr><td>above what value do 5% fall / the 90th percentile</td><td>a cut-off with a given tail</td><td>work BACKWARDS: known probability, find x (Φ<sup>−1</sup>, or solve e<sup>−λx</sup> = 0.10)</td></tr>
<tr><td>use the normal distribution to approximate</td><td>replace a count by a bell curve</td><td>binomial/Poisson variable: check np &gt; 5 and n(1 − p) &gt; 5 (or λ &gt; 5), then apply the continuity correction</td></tr>
<tr><td>exponentially distributed with a mean of …</td><td>waiting-time model</td><td>λ = 1/mean — never plug the mean straight into λ</td></tr>
<tr><td>given that … / has already waited</td><td>a condition</td><td>conditional probability; for the exponential use memorylessness</td></tr>
</tbody></table>

<h3>A decision tree for all of Chapter 4</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Is a formula for f(x) or F(x) given?</div><div class="lz-nsub">Check f ≥ 0 and total area = 1 to find the constant c; area = probability; μ = ∫ x f(x) dx. See <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-4-pdf-cdf-lien-tuc">lesson 4.4</a> and <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-5-ky-vong-lien-tuc">lesson 4.5</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">"All values in [a, b] equally likely" → continuous uniform</div><div class="lz-nsub">Flat density, probability = ratio of lengths. See <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-6-deu-lien-tuc">lesson 4.6</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Symmetric bell shape, μ and σ given → normal</div><div class="lz-nsub">Standardise to Z, look up Φ; work backwards for percentiles. See <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-7-chuan-di-sau">lesson 4.7</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">A COUNT (binomial / Poisson) with large n or λ → normal approximation</div><div class="lz-nsub">Conditions np &gt; 5, n(1 − p) &gt; 5 or λ &gt; 5; always apply ±0.5. See <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-8-xap-xi-chuan-di-sau">lesson 4.8</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Waiting time for the next random event, mean given → exponential</div><div class="lz-nsub">λ = 1/mean; P(X &gt; x) = e<sup>−λx</sup>; memoryless. See <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-9-phan-phoi-mu">lesson 4.9</a>.</div></div></div>
</div>

<h3>Formula sheet for the whole chapter — each with its conditions</h3>
<div class="kv-grid">
<div class="kv"><span class="k">∫ (read: "integral")</span><span class="v">add up the area under the graph between a lower and an upper limit — the continuous cousin of "Σ"</span></div>
<div class="kv"><span class="k">Φ(z) (read: "phi of z")</span><span class="v">P(Z ≤ z) for a standard normal Z; the Montgomery table gives exactly this value</span></div>
<div class="kv"><span class="k">μ, σ (read: "mu", "sigma")</span><span class="v">the mean and the standard deviation; σ² is the variance</span></div>
<div class="kv"><span class="k">λ (read: "lambda")</span><span class="v">event rate, with unit "1/time"; for the exponential distribution λ = 1/mean</span></div>
<div class="kv"><span class="k">X ~ N(μ, σ²) (read: "X is normally distributed")</span><span class="v">the tilde ~ means "has the distribution"; Montgomery writes the SECOND NUMBER AS THE VARIANCE σ²</span></div>
</div>
<div class="formula"><span class="lbl">PDF, CDF, mean, variance (Montgomery 4.2–4.4)</span>f(x) ≥ 0 and ∫ f(x) dx = 1 (from −∞ to +∞)<br>F(x) = P(X ≤ x) = ∫ f(u) du (from −∞ to x) · f(x) = F′(x)<br>P(a &lt; X &lt; b) = F(b) − F(a) · P(X = a) = 0<br>μ = ∫ x·f(x) dx · V(X) = ∫ x²·f(x) dx − μ² · σ = √V(X)<br>E(aX + b) = aμ + b · V(aX + b) = a²·V(X)</div>
<div class="formula"><span class="lbl">Continuous uniform on [a, b] (4.5)</span>f(x) = 1/(b − a) · P(c &lt; X &lt; d) = (d − c)/(b − a) (c, d inside [a, b])<br>μ = (a + b)/2 · σ² = (b − a)²/12</div>
<div class="formula"><span class="lbl">Normal (4.6): standardise and work backwards</span>Z = (X − μ)/σ · P(X ≤ x) = Φ((x − μ)/σ) · P(a &lt; X &lt; b) = Φ(z<sub>b</sub>) − Φ(z<sub>a</sub>)<br>Backwards: x = μ + z·σ, with z looked up from the given probability (z<sub>0.05</sub> = 1.645, z<sub>0.025</sub> = 1.96)</div>
<div class="formula"><span class="lbl">Normal approximation (4.7) — only when the conditions hold</span>Binomial: Z = (X − np)/√(np(1 − p)) when np &gt; 5 and n(1 − p) &gt; 5<br>Poisson: Z = (X − λ)/√λ when λ &gt; 5<br>Continuity correction: P(X ≤ k) ≈ Φ((k + 0.5 − μ)/σ) · P(X ≥ k) ≈ 1 − Φ((k − 0.5 − μ)/σ)</div>
<div class="formula"><span class="lbl">Exponential (4.8)</span>f(x) = λe<sup>−λx</sup> · F(x) = 1 − e<sup>−λx</sup> (x ≥ 0) · P(X &gt; x) = e<sup>−λx</sup><br>μ = 1/λ · σ² = 1/λ² · P(X &gt; s + t | X &gt; s) = P(X &gt; t) (memoryless)</div>
<p>Cut-off table for the continuity correction (X is an integer count, k an integer): P(X ≤ k) → use k + 0.5 · P(X &lt; k) → k − 0.5 · P(X ≥ k) → k − 0.5 · P(X &gt; k) → k + 0.5 · P(a ≤ X ≤ b) → from a − 0.5 to b + 0.5 · P(X = k) → from k − 0.5 to k + 0.5.</p>

<h3>1. Map: which exercise trains which section</h3>
<table><thead><tr><th>No.</th><th>Topic</th><th>Montgomery</th><th>Web lesson</th></tr></thead><tbody>
<tr><td>1</td><td>Find c, CDF, probabilities, median; from CDF to PDF</td><td>4.1–4.3</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-4-pdf-cdf-lien-tuc">4.4</a></td></tr>
<tr><td>2</td><td>Mean, variance, E(h(X)), linear change</td><td>4.4</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-5-ky-vong-lien-tuc">4.5</a></td></tr>
<tr><td>3</td><td>Continuous uniform, conditional probability, percentile</td><td>4.5</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-6-deu-lien-tuc">4.6</a></td></tr>
<tr><td>4</td><td>Normal: standardising, intervals, working backwards for μ and σ</td><td>4.6</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-7-chuan-di-sau">4.7</a></td></tr>
<tr><td>5</td><td>Normal approximation to binomial and Poisson</td><td>4.7</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-8-xap-xi-chuan-di-sau">4.8</a></td></tr>
<tr><td>6</td><td>Exponential: tails, intervals, percentile, memorylessness</td><td>4.8</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-9-phan-phoi-mu">4.9</a></td></tr>
<tr><td>7</td><td>Synthesis: Poisson ↔ exponential ↔ normal approximation in one system</td><td>3.8, 4.7, 4.8</td><td>3.8, 4.8, 4.9</td></tr>
<tr><td>8</td><td>Long English problem: normal + approximation + percentile + exponential</td><td>4.6–4.8</td><td>4.7, 4.8, 4.9</td></tr>
</tbody></table>

<h3>2. Starter code: the toolkit for every exercise</h3>
<p>Save it as <code>starter.py</code> and run it (<code>python3 starter.py</code> on Mac, <code>py starter.py</code> on Windows). Standard library only: <code>statistics.NormalDist</code> for the normal distribution, <code>math.exp</code> for the exponential, and a hand-written <code>simpson</code> function for numerical integration (exact for polynomials up to degree 3, extremely close for other smooth functions) — used to double-check integrals you did by hand.</p>
<pre><code class="language-python">from math import exp, sqrt
from statistics import NormalDist

# Starter toolkit for every chapter-4 exercise
def simpson(f, a, b, n=2000):
    # numerical integral, n must be even
    h = (b - a) / n
    s = f(a) + f(b)
    for i in range(1, n):
        s += (4 if i % 2 else 2) * f(a + i * h)
    return s * h / 3

def phi(z):
    # Phi(z) = P(Z &lt;= z), the standard normal CDF (Montgomery table)
    return NormalDist().cdf(z)

def norm_p(x, mu, sigma):
    return NormalDist(mu, sigma).cdf(x)

def exp_cdf(x, lam):
    return 1 - exp(-lam * x) if x &gt; 0 else 0.0

def unif_cdf(x, a, b):
    return 0.0 if x &lt; a else 1.0 if x &gt; b else (x - a) / (b - a)

# Self-test of the toolkit
print("integral of (2x+1)/6 over [0, 2] =", round(simpson(lambda x: (2 * x + 1) / 6, 0, 2), 4))
print("Phi(1.96) =", round(phi(1.96), 4), "  Phi(-1.2) =", round(phi(-1.2), 4))
print("P(N(180, 25) &gt; 220) =", round(1 - norm_p(220, 180, 25), 4))
print("exponential mean 12: P(T &gt; 20) =", round(1 - exp_cdf(20, 1 / 12), 4))
print("uniform(100, 500): P(X &lt;= 200) =", round(unif_cdf(200, 100, 500), 4))</code></pre>
<div class="out">integral of (2x+1)/6 over [0, 2] = 1.0
Phi(1.96) = 0.975   Phi(-1.2) = 0.1151
P(N(180, 25) &gt; 220) = 0.0548
exponential mean 12: P(T &gt; 20) = 0.1889
uniform(100, 500): P(X &lt;= 200) = 0.25</div>
<p>The first line prints 1.0: the function (2x + 1)/6 on [0, 2] has total area exactly 1, so it is a valid density — you will meet it again in Exercise 1.</p>

<h3>3. The eight exercises</h3>
<p>Work by hand on paper FIRST, one step per line, stating what X measures and which family it belongs to; only then open the solutions. All numbers in the statements are made up for the exercises; any number tied to cuongthai.com is an assumed figure. Round answers to 4 decimal places like the exam.</p>

<h3>Exercise 1 — PDF, CDF, finding c, the median (Montgomery 4.1–4.3 · see lesson 4.4)</h3>
<p>Let X be the time (seconds) a small query takes to finish, with density f(x) = c·(2x + 1) for 0 ≤ x ≤ 2 and f(x) = 0 elsewhere.</p>
<ul><li>(a) Find the constant c that makes f a valid density.</li><li>(b) Find the CDF F(x) and compute F(0.5), F(1), F(1.5).</li><li>(c) Compute P(X &gt; 1), P(0.5 &lt; X &lt; 1.5) and P(X = 1).</li><li>(d) Find the median m (the value with P(X ≤ m) = 0.5).</li><li>(e) The variable Y has CDF: F(y) = 0 for y &lt; 0; F(y) = y³/27 for 0 ≤ y ≤ 3; F(y) = 1 for y &gt; 3. Find the density of Y, then compute P(1 &lt; Y &lt; 2) and P(Y &gt; 2).</li></ul>
<p><strong>Hint 1:</strong> total area equal to 1 gives one equation in c — the integral of 2x + 1 is x² + x. <strong>Hint 2:</strong> F(x) is the area from 0 to x; for a continuous variable &lt; versus ≤ no longer matters. <strong>Hint 3:</strong> the median solves F(m) = 0.5 — a quadratic; keep the root inside [0, 2]; part (e): f(y) = F′(y).</p>

<h3>Exercise 2 — Mean, variance, E(h(X)) (Montgomery 4.4 · see lesson 4.5)</h3>
<p>Use the variable Y of Exercise 1(e) — the time (seconds) a service takes to respond, density f(y) = y²/9 for 0 ≤ y ≤ 3.</p>
<ul><li>(a) Compute μ = E(Y), E(Y²), V(Y) and σ.</li><li>(b) The computing cost is C = 100 + 40Y (units made up for the exercise). Compute E(C), V(C), σ<sub>C</sub>.</li><li>(c) Compute E(1/Y) and compare it with 1/μ. Are the two equal?</li><li>(d) Compute P(Y &gt; μ). Is it exactly one half?</li></ul>
<p><strong>Hint 1:</strong> μ = ∫ y·f(y) dy; V(Y) = E(Y²) − μ². <strong>Hint 2:</strong> V(aY + b) = a²V(Y) — the constant 100 does not change the spread. <strong>Hint 3 (part c):</strong> E(h(Y)) = ∫ h(y)·f(y) dy, NOT h(E(Y)); part (d) uses F(y) = y³/27.</p>

<h3>Exercise 3 — The continuous uniform distribution (Montgomery 4.5 · see lesson 4.6)</h3>
<p>A client waits a random time (jitter) before retrying a request; the wait X (milliseconds) is uniformly distributed over the interval from 100 to 500.</p>
<ul><li>(a) Write f(x).</li><li>(b) Compute P(200 &lt; X &lt; 350).</li><li>(c) Compute μ, σ² and σ.</li><li>(d) Given that the client has already waited more than 200 ms, find the probability it waits more than 400 ms: P(X &gt; 400 | X &gt; 200).</li><li>(e) Find x such that P(X &gt; x) = 0.10.</li><li>(f) Compute P(μ − σ &lt; X &lt; μ + σ) and compare with the normal figure 0.6827.</li></ul>
<p><strong>Hint 1:</strong> the density is flat, so probability = length of the interval of interest divided by the total length (b − a). <strong>Hint 2:</strong> (d) is a conditional probability — the sample space shrinks to the interval from 200 to 500. <strong>Hint 3:</strong> (e) a 10% tail has length 0.10 × 400 = 40, measured from the right end.</p>

<h3>Exercise 4 — The normal distribution: standardise, intervals, work backwards (Montgomery 4.6 · see lesson 4.7)</h3>
<p>The response time T (ms) of an API is approximately normal with mean 180 and standard deviation 25 (assumed numbers).</p>
<ul><li>(a) Compute P(T &gt; 220).</li><li>(b) Compute P(150 &lt; T &lt; 200) (use the Φ table).</li><li>(c) Find p95 — the value that 95% of requests beat (use z<sub>0.05</sub> = 1.645).</li><li>(d) Keeping σ = 25, what must the mean μ be so that P(T &gt; 200) = 0.05?</li><li>(e) Keeping μ = 180, what must the standard deviation σ be so that P(T &lt; 150) = 0.10?</li><li>(f) Find the share inside μ ± 1σ, μ ± 2σ, μ ± 3σ.</li></ul>
<p><strong>Hint 1:</strong> always standardise z = (x − μ)/σ before looking at the table. <strong>Hint 2:</strong> "P(T &gt; a)" = 1 − Φ(z). <strong>Hint 3 (parts d, e):</strong> work BACKWARDS — z is fixed by the probability, then solve μ = x − zσ or σ = (x − μ)/z (z is negative for a left tail).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — does N(180, 25) mean standard deviation or variance?</strong> Montgomery writes X ~ N(μ, σ²): the second number is the VARIANCE. Exam statements, however, usually spell it out: "standard deviation = 25". When you meet "variance = 25", σ = √25 = 5, not 25. Ask yourself every time: is this number σ or σ²?</p></div>

<h3>Exercise 5 — Normal approximation to the binomial and Poisson (Montgomery 4.7 · see lesson 4.8)</h3>
<p>A newsletter sign-up page has 300 independent visitors; each signs up with probability 0.35 (assumed). Let X be the number of sign-ups.</p>
<ul><li>(a) Check the conditions for the normal approximation; compute μ and σ of X.</li><li>(b) Use the normal approximation to find P(X ≥ 120); compare with the exact answer and with the version WITHOUT correction.</li><li>(c) Find P(X ≤ 100) by the normal approximation.</li><li>(d) Find P(95 ≤ X ≤ 110) ("<em>between 95 and 110 inclusive</em>").</li><li>(e) The number of downloads of a file per hour is Poisson with mean 36. Use the normal approximation to find P(X ≤ 30).</li><li>(f) With n = 50, p = 0.05, may you use the normal approximation? Why?</li></ul>
<p><strong>Hint 1:</strong> μ = np, σ = √(np(1 − p)); conditions np &gt; 5 and n(1 − p) &gt; 5. <strong>Hint 2:</strong> "P(X ≥ 120)" → use 119.5; "P(X ≤ 100)" → use 100.5. <strong>Hint 3:</strong> (d) both ends included → limits from 94.5 to 110.5; (e) Poisson has σ = √λ.</p>

<h3>Exercise 6 — The exponential distribution (Montgomery 4.8 · see lesson 4.9)</h3>
<p>The time T (minutes) between two consecutive failed logins on a system is exponentially distributed with a mean of 12 minutes (assumed).</p>
<ul><li>(a) Compute λ (with its unit) and P(T &gt; 20).</li><li>(b) Compute P(5 &lt; T &lt; 15).</li><li>(c) Compute P(T ≤ 3).</li><li>(d) Given that 10 minutes have passed with no failure, compute P(T &gt; 25 | T &gt; 10).</li><li>(e) Find the 90th percentile: the value t with P(T ≤ t) = 0.90.</li><li>(f) The number of failed logins in 1 hour is Poisson with λ = 5. Compute P(no failure in 1 hour) and compare it with P(T &gt; 60).</li><li>(g) Compare the mean and the standard deviation of T.</li></ul>
<p><strong>Hint 1:</strong> a mean of 12 minutes means λ = 1/12 per minute. <strong>Hint 2:</strong> P(T &gt; x) = e<sup>−λx</sup>; "between" is a difference of two tails. <strong>Hint 3:</strong> (d) memorylessness — the time already waited drops out of the formula; (e) solve e<sup>−λt</sup> = 0.10 with the natural logarithm.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — plugging "mean = 12" straight into λ.</strong> For the exponential distribution the mean is 1/λ, so λ = 1/12 ≈ 0.0833. With λ = 12 part (a) would give e<sup>−240</sup> — an absurdly tiny number, and your size check must catch it: waiting 20 minutes when the mean is 12 minutes cannot be almost impossible.</p></div>

<h3>Exercise 7 — Synthesis: one system, three views (Montgomery 3.8, 4.7, 4.8 — integrated problem)</h3>
<p>A server receives requests as a Poisson process, on average 6 requests per minute (assumed).</p>
<ul><li>(a) Which family describes the time T (seconds) between two consecutive requests? Compute P(T &gt; 30).</li><li>(b) Let N be the number of requests in 30 seconds. Which family? Compute P(N = 0) and compare with (a).</li><li>(c) Let M be the number of requests in 10 minutes. Use the normal approximation to find P(M &gt; 70); compare with the exact Poisson answer.</li><li>(d) Compute P(T &lt; 5).</li><li>(e) Compute the mean and the standard deviation of M.</li></ul>
<p><strong>Hint 1:</strong> 6 requests per minute = 0.1 requests per second; the gap between requests is exponential, the count in an interval is Poisson. <strong>Hint 2:</strong> "no request in 30 seconds" and "the gap exceeds 30 seconds" are the SAME event. <strong>Hint 3:</strong> (c) λ = 60 &gt; 5; "M &gt; 70" means M ≥ 71, so use 70.5.</p>

<h3>Exercise 8 — A long English problem, integrated (Montgomery 4.6–4.8 · see lessons 4.7, 4.8, 4.9)</h3>
<p><em>An online store promises delivery within 60 hours. The delivery time D (in hours) is normally distributed with a mean of 48 hours and a standard deviation of 6 hours. (a) Find the probability that a randomly chosen order is late, that is, D &gt; 60. (b) The store ships 400 independent orders in one day. Using the probability from part (a) rounded to four decimal places, use the normal approximation to the binomial distribution to find the probability that at least 15 orders are late. (c) The store wants to advertise a delivery time such that only 5% of orders take longer than it. What time should it advertise? (d) Customer complaints arrive at random; the time between complaints is exponentially distributed with a mean of 3 hours. Given that no complaint has arrived in the last 2 hours, find the probability that the next complaint arrives within the next hour.</em></p>
<p><strong>Hint 1:</strong> underline keywords — "normally distributed" (normal, σ = 6 is the standard deviation), "normal approximation to the binomial" (n = 400 and p from part a), "only 5% … longer" (the 95th percentile), "exponentially distributed … mean of 3 hours … given that" (exponential, memoryless). <strong>Hint 2:</strong> the answer to (a) is the p of (b). <strong>Hint 3:</strong> check np before approximating; the answer to (d) does not depend on the "2 hours".</p>

<h3>4. Marking: take-home part + in-class presentation (total 10 marks)</h3>
<p>By the syllabus each Assignment has a take-home part (at most 50% of the mark) and an in-class part (at least 50%: presentation, written work or solving in front of the lecturer). Use the rubric below to self-mark before submitting, then reuse it for the presentation session.</p>
<table><thead><tr><th>Part</th><th>Criterion</th><th>Marks</th></tr></thead><tbody>
<tr><td>Take-home (5.0)</td><td>Correct answers to the 8 exercises (0.375 each)</td><td>3.0</td></tr>
<tr><td>Take-home</td><td>State what X measures, the family and parameters (with units) before substituting — per exercise</td><td>1.0</td></tr>
<tr><td>Take-home</td><td>Self-check with Python: answers match, clearly labelled print lines</td><td>0.5</td></tr>
<tr><td>Take-home</td><td>Underline the English keywords in Exercise 8 and name the type of each part</td><td>0.5</td></tr>
<tr><td>In class (5.0)</td><td>Explain to the class one exercise chosen by the lecturer: why that family</td><td>2.0</td></tr>
<tr><td>In class</td><td>Answer a "what if" question (change μ, σ, λ or n — how does the result change)</td><td>1.5</td></tr>
<tr><td>In class</td><td>Point out one trap in your own work and how to avoid it</td><td>1.0</td></tr>
<tr><td>In class</td><td>Clear, on-time presentation with a size check of the answer</td><td>0.5</td></tr>
</tbody></table>

<h3>🛠 Project milestone 3 — attach a continuous model to your measurements</h3>
<p class="note-ct">This milestone applies to the <em>Computer Project</em> topic you registered in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d0-3-bat-dau-tai-day">lesson 0.3</a> and already worked on in Milestones 1 and 2 (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-9-lab">lesson 2.9</a> and <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-9-lab">lesson 3.9</a>; the all-in-one handbook is <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d11-2-computer-project-a-z">lesson A.2</a>). The sample topic below is deliberately NOT one of the six suggested topics: it only shows the moves, not the answer for yours; its data are <strong>simulated</strong> (fixed random.seed) purely for illustration.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Choose a continuous variable</span><span class="lz-d">A MEASURED variable (time, price, score, kWh…), ≥ 60 observations, with a unit.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Summary + text chart</span><span class="lz-d">n, x̄, s (divide by n − 1), median, min, max; a histogram of ≥ 6 bars drawn with characters.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Choose a model, check assumptions</span><span class="lz-d">Normal (symmetric? 68–95–99.7?), exponential (s ≈ x̄?), uniform (flat?). Write which assumption looks doubtful.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Observed vs model</span><span class="lz-d">Three business probabilities and one percentile: direct count next to the model value.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Write the conclusion + limits</span><span class="lz-d">docs/milestone-3.md: where the model fits, where it fails, and why.</span></div>
</div>
<h3>✅ Required</h3>
<ol>
<li>Choose ONE continuous variable X from your data (carried over from Milestones 1–2), ≥ 60 observations; state what X measures and its unit.</li>
<li>Compute n, x̄, s (sample standard deviation, divide by n − 1), median, minimum and maximum; draw a histogram of ≥ 6 bars in characters (<code>"#" * count</code>).</li>
<li>Choose ONE model family (normal, exponential or uniform) with parameters estimated from the data (μ = x̄, σ = s; or λ = 1/x̄; or a, b = min, max); write down the assumptions of that family and say which one could be wrong for your data.</li>
<li>Test the model with at least one quantitative check: for the normal — the share inside x̄ ± 1s, 2s, 3s against 0.6827, 0.9545, 0.9973; for the exponential — whether the ratio s/x̄ is near 1, and the memoryless check P(X &gt; 2a | X &gt; a) against P(X &gt; a); for the uniform — whether the histogram bars are roughly equal.</li>
<li>Compute three business probabilities (one upper tail "more than", one interval "between", one "less than") with the model and by direct counting; add ONE percentile (e.g. p90) from the model and from the data.</li>
<li><code>docs/milestone-3.md</code> (one page): the chosen model and why, the observed–model table, and <em>one place where the model fails</em> with an explanation (e.g. skewed data, so the normal puts positive probability on negative values).</li>
</ol>
<h3>⭐ Stretch (optional)</h3>
<ul><li>If your data contain a count variable (large n), use the normal approximation with continuity correction and compare it with the exact answer from Milestone 2; or try two models on the same variable and say which fits better, and why.</li></ul>
<h3>🧭 What this milestone means for each suggested topic</h3>
<table><thead><tr><th>Topic</th><th>Suggested continuous variable / model</th><th>Suggested business probabilities</th></tr></thead><tbody>
<tr><td>API response time</td><td>Response time (ms) is usually right-skewed — try the normal and see where it fails; the gap between requests: exponential</td><td>P(response &gt; 300 ms); model p95 against the p95 counted from the data</td></tr>
<tr><td>Exam scores of one class</td><td>Score: normal (check 68–95–99.7)</td><td>P(score &lt; 5); P(between 6.5 and 8); the minimum score of the top 10%</td></tr>
<tr><td>Boarding-house rent / ticket prices</td><td>Price (thousand dong): usually right-skewed — try the normal, then discuss why it fits poorly</td><td>P(price &gt; budget limit); P(between two levels)</td></tr>
<tr><td>Video views</td><td>Views are strongly right-skewed: try the exponential and comment on the fit</td><td>P(above the "featured" threshold); the 90th percentile</td></tr>
<tr><td>Dormitory electricity</td><td>kWh per month of a room: normal</td><td>P(above quota); P(between two levels); the level that 5% of rooms exceed</td></tr>
<tr><td>Bus waiting time</td><td>Waiting when you arrive at a random moment (fixed timetable): uniform; the gap between buses if they arrive at random: exponential</td><td>P(wait &gt; 10 minutes); P(wait between 3 and 8 minutes)</td></tr>
<tr><td>Self-chosen topic</td><td>One continuous measured variable with a unit; if it does not fit, write in the README which part practises the same skill</td><td>Three probabilities "more than / between / less than" and one percentile</td></tr>
</tbody></table>
<h3>▶️ Minimal working example — sample topic "Deliveries of a bubble-tea shop near campus" (simulated data)</h3>
<p>Two variables: D = delivery time (minutes), G = gap (minutes) between two consecutive orders, 90 observations each. The program simulates the data (which you would NOT know with real data), then does exactly the steps above; finally it adds a right-skewed dataset to show what a failing normal model looks like. The output is pasted unchanged from a real run.</p>
<pre><code class="language-python">import random
from math import exp, log, sqrt
from statistics import NormalDist, mean, median, stdev, quantiles

random.seed(2933)
# SIMULATED data (you will NOT know the true model with real data)
# D = delivery time in minutes of a milk-tea shop near campus, 90 orders
D = [round(random.gauss(25, 4), 1) for _ in range(90)]
# G = gap in minutes between two consecutive orders, 90 gaps
G = [round(random.expovariate(1 / 6), 1) for _ in range(90)]

print("--- Variable D: delivery time (minutes) ---")
xb, s = mean(D), stdev(D)
print("n =", len(D), " mean =", round(xb, 3), " sd =", round(s, 3), " median =", median(D), " min =", min(D), " max =", max(D))
a = 14
while a &lt; 38:
    c = sum(1 for v in D if a &lt;= v &lt; a + 3)
    print(f"[{a:&gt;2}, {a + 3:&gt;2}) {c:&gt;3} " + "#" * c)
    a += 3

# 68-95-99.7 check against the normal model
for k, target in ((1, 0.6827), (2, 0.9545), (3, 0.9973)):
    inside = sum(1 for v in D if abs(v - xb) &lt;= k * s) / len(D)
    print(f"within {k} sd: observed {inside:.4f}   normal says {target:.4f}")

M = NormalDist(xb, s)
emp30 = sum(1 for v in D if v &gt; 30) / len(D)
print("P(D &gt; 30): empirical =", round(emp30, 4), " model =", round(1 - M.cdf(30), 4))
print("90th percentile: empirical =", round(quantiles(D, n=10)[8], 2), " model =", round(M.inv_cdf(0.90), 2))

print("--- Variable G: gap between orders (minutes) ---")
gb, gs = mean(G), stdev(G)
print("n =", len(G), " mean =", round(gb, 3), " sd =", round(gs, 3), " sd/mean =", round(gs / gb, 3), " (exponential: close to 1)")
lam = 1 / gb
emp10 = sum(1 for v in G if v &gt; 10) / len(G)
print("P(G &gt; 10): empirical =", round(emp10, 4), " model exp(-10/mean) =", round(exp(-lam * 10), 4))
g5 = [v for v in G if v &gt; 5]
print("memoryless check: P(G &gt; 5) =", round(len(g5) / len(G), 4), " P(G &gt; 10 | G &gt; 5) =", round(sum(1 for v in g5 if v &gt; 10) / len(g5), 4))

print("--- Counter-example: right-skewed data (rush-hour delivery, lognormal) ---")
R = [random.lognormvariate(3.0, 0.6) for _ in range(90)]
rb, rs = mean(R), stdev(R)
print("mean =", round(rb, 2), " sd =", round(rs, 2), " median =", round(median(R), 2), " max =", round(max(R), 2))
print("normal model says P(R &lt; 0) =", round(NormalDist(rb, rs).cdf(0), 4), "  -&gt; a negative time is impossible")
print("share above mean + 2 sd: observed", round(sum(1 for v in R if v &gt; rb + 2 * rs) / len(R), 4), " normal says 0.0228")</code></pre>
<div class="out">--- Variable D: delivery time (minutes) ---
n = 90  mean = 24.816  sd = 4.169  median = 24.9  min = 14.7  max = 35.8
[14, 17)   2 ##
[17, 20)   9 #########
[20, 23)  20 ####################
[23, 26)  25 #########################
[26, 29)  20 ####################
[29, 32)  11 ###########
[32, 35)   2 ##
[35, 38)   1 #
within 1 sd: observed 0.6778   normal says 0.6827
within 2 sd: observed 0.9556   normal says 0.9545
within 3 sd: observed 1.0000   normal says 0.9973
P(D &gt; 30): empirical = 0.1111  model = 0.1068
90th percentile: empirical = 30.37  model = 30.16
--- Variable G: gap between orders (minutes) ---
n = 90  mean = 5.551  sd = 5.377  sd/mean = 0.969  (exponential: close to 1)
P(G &gt; 10): empirical = 0.1778  model exp(-10/mean) = 0.1651
memoryless check: P(G &gt; 5) = 0.4444  P(G &gt; 10 | G &gt; 5) = 0.4
--- Counter-example: right-skewed data (rush-hour delivery, lognormal) ---
mean = 24.9  sd = 13.94  median = 22.39  max = 75.76
normal model says P(R &lt; 0) = 0.037   -&gt; a negative time is impossible
share above mean + 2 sd: observed 0.0444  normal says 0.0228</div>
<p><em>Note on the percentile line:</em> a sample percentile can be computed in several ways and the results differ slightly; Python's <code>statistics.quantiles</code> uses the "exclusive" method by default (hand counting with another interpolation gives roughly 30.4–30.5, not necessarily 30.37). Use it only to compare with the model, not as an exam answer.</p>
<p>Reading the result: for D the shares inside ±1s, ±2s, ±3s are 0.6778 · 0.9556 · 1.0000 — close to 0.6827 · 0.9545 · 0.9973, and the histogram is symmetric around 25 minutes, so the normal is a reasonable model; the counted P(D &gt; 30) is 0.1111 against 0.1068 from the model. For G: s/x̄ = 0.969 is near 1, and P(G &gt; 10 | G &gt; 5) = 0.4 is close to P(G &gt; 5) = 0.4444 — exactly what memorylessness predicts (the two numbers are similar); both signs fit the exponential model. With 90 observations these numbers wobble by a few percent, so do not demand perfect agreement. For the right-skewed data it is the opposite: the median 22.39 is below the mean 24.9, the normal model gives probability 0.037 to a NEGATIVE time, and the share above x̄ + 2s is 0.0444 instead of 0.0228 — conclusion: do not use the normal for this variable.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — forcing every dataset into a bell curve.</strong> Times, prices and view counts are almost never negative and often have a long right tail; the normal forces them to be symmetric and gives positive probability to absurd values. Always draw the histogram first, run the 68–95–99.7 check next, and only then trust the model — and if it fails, write that in the report instead of hiding it: graders reward recognising the limits of a model.</p></div>
<h3>📤 Submit</h3>
<ul><li>the file <code>docs/milestone-3.md</code> (one page) and the Python code that produces the numbers</li><li>a screenshot of the output showing: summary, text histogram, observed–model table</li></ul>
<div class="callout ok"><p><strong>🎯 Done when</strong></p><ul><li>n, x̄, s, median and a histogram of ≥ 6 bars exist for your chosen variable.</li><li>There is at least one quantitative check of the model (68–95–99.7, or s/x̄ and memorylessness, or flatness).</li><li>Three business probabilities and one percentile are computed two ways (model and counting) and shown side by side.</li><li>The report names one place where the model fails and the reason.</li></ul></div>

<h3>✅ Reference solutions (read only after you have tried)</h3>
<p>Each solution is worked by hand step by step, then a Python program checks it with numerical integration or built-in functions. Wherever a hand calculation rounds in the middle (a two-digit z table) and differs from Python in the last digit, the text says so.</p>

<h3>Solution to Exercise 1</h3>
<p><strong>Recognise:</strong> f(x) is given with an unknown constant → check the density (lesson 4.4).</p>
<p><strong>(a)</strong> The total area must be 1: ∫ c(2x + 1) dx from 0 to 2 = c·[x² + x] from 0 to 2 = c·(4 + 2 − 0) = 6c. Setting 6c = 1 gives <strong>c = 1/6 ≈ 0.1667</strong>. (f ≥ 0 on [0, 2] because 2x + 1 &gt; 0.)</p>
<p><strong>(b)</strong> For 0 ≤ x ≤ 2: F(x) = ∫ (2u + 1)/6 du from 0 to x = (x² + x)/6. So F(x) = 0 for x &lt; 0, F(x) = (x² + x)/6 for 0 ≤ x ≤ 2, F(x) = 1 for x &gt; 2. F(0.5) = (0.25 + 0.5)/6 = <strong>0.1250</strong>; F(1) = 2/6 = <strong>0.3333</strong>; F(1.5) = (2.25 + 1.5)/6 = <strong>0.6250</strong>.</p>
<p><strong>(c)</strong> P(X &gt; 1) = 1 − F(1) = 1 − 1/3 = <strong>0.6667</strong>. P(0.5 &lt; X &lt; 1.5) = F(1.5) − F(0.5) = 0.6250 − 0.1250 = <strong>0.5000</strong>. P(X = 1) = <strong>0</strong>: a single point has zero area.</p>
<p><strong>(d)</strong> F(m) = 0.5 ⇔ (m² + m)/6 = 0.5 ⇔ m² + m − 3 = 0 ⇔ m = (−1 + √13)/2 (drop the negative root). √13 ≈ 3.6056, so <strong>m ≈ 1.3028</strong>. The median is above 1 (the midpoint of the interval) because the density rises — the mass is pushed to the right.</p>
<p><strong>(e)</strong> f(y) = F′(y) = 3y²/27 = <strong>y²/9</strong> for 0 ≤ y ≤ 3. P(1 &lt; Y &lt; 2) = F(2) − F(1) = 8/27 − 1/27 = 7/27 = <strong>0.2593</strong>. P(Y &gt; 2) = 1 − F(2) = 1 − 8/27 = 19/27 = <strong>0.7037</strong>.</p>
<pre><code class="language-python">from math import sqrt

def simpson(f, a, b, n=2000):
    h = (b - a) / n
    s = f(a) + f(b)
    for i in range(1, n):
        s += (4 if i % 2 else 2) * f(a + i * h)
    return s * h / 3

# (a) f(x) = c(2x + 1) on [0, 2]: find c from total area = 1
area = simpson(lambda x: 2 * x + 1, 0, 2)
c = 1 / area
print("(a) integral of (2x+1) over [0,2] =", round(area, 4), " c =", round(c, 4), " [1/6 = " + str(round(1 / 6, 4)) + "]")

f = lambda x: c * (2 * x + 1)
F = lambda x: (x * x + x) / 6          # CDF derived by hand
print("(b) F(2) =", round(F(2), 4), " F(1) =", round(F(1), 4), " F(0.5) =", round(F(0.5), 4), " F(1.5) =", round(F(1.5), 4))
print("(c) P(X &gt; 1) =", round(1 - F(1), 4), "  by Simpson:", round(simpson(f, 1, 2), 4))
print("    P(0.5 &lt; X &lt; 1.5) =", round(F(1.5) - F(0.5), 4), "  by Simpson:", round(simpson(f, 0.5, 1.5), 4))
print("    P(X = 1) = 0 (a single point has zero area)")
m = (-1 + sqrt(13)) / 2
print("(d) median m solves m^2 + m = 3: m =", round(m, 4), " check F(m) =", round(F(m), 4))

# (e) CDF F(y) = y^3 / 27 on [0, 3]  -&gt;  density and probabilities
G = lambda y: y ** 3 / 27
g = lambda y: y * y / 9                # derivative of G
print("(e) f(y) = y^2/9; integral over [0,3] =", round(simpson(g, 0, 3), 4))
print("    P(1 &lt; Y &lt; 2) = G(2) - G(1) =", round(G(2) - G(1), 4), " [7/27 = " + str(round(7 / 27, 4)) + "]")
print("    P(Y &gt; 2) = 1 - G(2) =", round(1 - G(2), 4))</code></pre>
<div class="out">(a) integral of (2x+1) over [0,2] = 6.0  c = 0.1667  [1/6 = 0.1667]
(b) F(2) = 1.0  F(1) = 0.3333  F(0.5) = 0.125  F(1.5) = 0.625
(c) P(X &gt; 1) = 0.6667   by Simpson: 0.6667
    P(0.5 &lt; X &lt; 1.5) = 0.5   by Simpson: 0.5
    P(X = 1) = 0 (a single point has zero area)
(d) median m solves m^2 + m = 3: m = 1.3028  check F(m) = 0.5
(e) f(y) = y^2/9; integral over [0,3] = 1.0
    P(1 &lt; Y &lt; 2) = G(2) - G(1) = 0.2593  [7/27 = 0.2593]
    P(Y &gt; 2) = 1 - G(2) = 0.7037</div>

<h3>Solution to Exercise 2</h3>
<p><strong>Recognise:</strong> mean and variance of a continuous variable given by its density → integrals (lesson 4.5).</p>
<p><strong>(a)</strong> μ = ∫ y·(y²/9) dy from 0 to 3 = (1/9)·[y⁴/4] = (1/9)·(81/4) = 81/36 = <strong>2.25</strong>. E(Y²) = ∫ y²·(y²/9) dy = (1/9)·[y⁵/5] = (1/9)·(243/5) = 243/45 = <strong>5.4</strong>. V(Y) = E(Y²) − μ² = 5.4 − 2.25² = 5.4 − 5.0625 = <strong>0.3375</strong>. σ = √0.3375 ≈ <strong>0.5809</strong>.</p>
<p><strong>(b)</strong> E(C) = 100 + 40 × 2.25 = <strong>190</strong>. V(C) = 40² × V(Y) = 1600 × 0.3375 = <strong>540</strong>. σ<sub>C</sub> = √540 = 40σ ≈ <strong>23.2379</strong>. The constant 100 only shifts the mean; it does not change the spread.</p>
<p><strong>(c)</strong> E(1/Y) = ∫ (1/y)·(y²/9) dy = ∫ y/9 dy = (1/9)·(9/2) = <strong>0.5</strong>. But 1/μ = 1/2.25 ≈ <strong>0.4444</strong>. They are NOT equal: E(h(Y)) ≠ h(E(Y)) when h is not linear (here h(y) = 1/y is convex, so E(1/Y) is the larger).</p>
<p><strong>(d)</strong> F(y) = y³/27, so P(Y &gt; μ) = 1 − 2.25³/27 = 1 − 11.390625/27 = 1 − 0.421875 = 0.578125 ≈ <strong>0.5781</strong>. Not one half: the density y²/9 rises, so mass piles up near y = 3 and the long tail points left; the median solves y³/27 = 0.5, giving y = 3 × 0.5<sup>1/3</sup> ≈ 2.3811, which is LARGER than μ = 2.25, hence P(Y &gt; μ) &gt; 0.5.</p>
<pre><code class="language-python">from math import sqrt

def simpson(f, a, b, n=2000):
    h = (b - a) / n
    s = f(a) + f(b)
    for i in range(1, n):
        s += (4 if i % 2 else 2) * f(a + i * h)
    return s * h / 3

# Y has density f(y) = y^2 / 9 on [0, 3]
f = lambda y: y * y / 9
mu = simpson(lambda y: y * f(y), 0, 3)
ey2 = simpson(lambda y: y * y * f(y), 0, 3)
var = ey2 - mu ** 2
print("(a) E(Y) =", round(mu, 4), " E(Y^2) =", round(ey2, 4), " V(Y) =", round(var, 4), " sigma =", round(sqrt(var), 4))

# (b) C = 100 + 40 Y
print("(b) E(C) =", round(100 + 40 * mu, 4), " V(C) =", round(40 ** 2 * var, 4), " sigma_C =", round(40 * sqrt(var), 4))

# (c) E(1/Y) versus 1/E(Y)
e_inv = simpson(lambda y: (1 / y) * f(y) if y &gt; 0 else 0.0, 0, 3)
print("(c) E(1/Y) =", round(e_inv, 4), "  1/E(Y) =", round(1 / mu, 4), "  equal?", abs(e_inv - 1 / mu) &lt; 1e-9)

# (d) P(Y &gt; mu), F(y) = y^3 / 27
print("(d) P(Y &gt; mu) = 1 - mu^3/27 =", round(1 - mu ** 3 / 27, 4))
print("    median of Y = 3 * 0.5 ** (1/3) =", round(3 * 0.5 ** (1 / 3), 4), " (larger than mu, so P(Y &gt; mu) &gt; 0.5)")</code></pre>
<div class="out">(a) E(Y) = 2.25  E(Y^2) = 5.4  V(Y) = 0.3375  sigma = 0.5809
(b) E(C) = 190.0  V(C) = 540.0  sigma_C = 23.2379
(c) E(1/Y) = 0.5   1/E(Y) = 0.4444   equal? False
(d) P(Y &gt; mu) = 1 - mu^3/27 = 0.5781
    median of Y = 3 * 0.5 ** (1/3) = 2.3811  (larger than mu, so P(Y &gt; mu) &gt; 0.5)</div>

<h3>Solution to Exercise 3</h3>
<p><strong>Recognise:</strong> "uniformly distributed over the interval" → continuous uniform with a = 100, b = 500 (lesson 4.6).</p>
<p><strong>(a)</strong> f(x) = 1/(500 − 100) = 1/400 = <strong>0.0025</strong> on [100, 500].</p>
<p><strong>(b)</strong> P(200 &lt; X &lt; 350) = (350 − 200)/400 = 150/400 = <strong>0.3750</strong>.</p>
<p><strong>(c)</strong> μ = (100 + 500)/2 = <strong>300</strong>. σ² = (500 − 100)²/12 = 160000/12 ≈ <strong>13333.3333</strong>. σ = 400/√12 ≈ <strong>115.4701</strong>.</p>
<p><strong>(d)</strong> The sample space shrinks to (200, 500], length 300; the part "more than 400" has length 100: P(X &gt; 400 | X &gt; 200) = 100/300 = <strong>0.3333</strong>. (Same as P(A | B) = P(A ∩ B)/P(B) = (100/400)/(300/400).)</p>
<p><strong>(e)</strong> P(X &gt; x) = (500 − x)/400 = 0.10 ⇒ 500 − x = 40 ⇒ <strong>x = 460</strong>.</p>
<p><strong>(f)</strong> μ ± σ = 300 ± 115.4701 has width 2σ = 230.9401; probability = 230.9401/400 = <strong>0.5774</strong> (exactly 1/√3). Smaller than the normal 0.6827: the uniform has no tails, its mass is spread flat, so "one standard deviation" holds less. Each family has its own "ruler" σ — never apply 68–95–99.7 to a non-normal distribution.</p>
<pre><code class="language-python">from math import sqrt

a, b = 100, 500
print("(a) f(x) = 1/(b - a) =", round(1 / (b - a), 4))
print("(b) P(200 &lt; X &lt; 350) =", round((350 - 200) / (b - a), 4))
mu = (a + b) / 2
var = (b - a) ** 2 / 12
print("(c) mu =", mu, " variance =", round(var, 4), " sigma =", round(sqrt(var), 4))
print("(d) P(X &gt; 400 | X &gt; 200) =", round((b - 400) / (b - 200), 4), " [100/300]")
x90 = b - 0.10 * (b - a)
print("(e) x with P(X &gt; x) = 0.10:", x90)
print("(f) P(mu - sigma &lt; X &lt; mu + sigma) =", round(2 * sqrt(var) / (b - a), 4))</code></pre>
<div class="out">(a) f(x) = 1/(b - a) = 0.0025
(b) P(200 &lt; X &lt; 350) = 0.375
(c) mu = 300.0  variance = 13333.3333  sigma = 115.4701
(d) P(X &gt; 400 | X &gt; 200) = 0.3333  [100/300]
(e) x with P(X &gt; x) = 0.10: 460.0
(f) P(mu - sigma &lt; X &lt; mu + sigma) = 0.5774</div>

<h3>Solution to Exercise 4</h3>
<p><strong>Recognise:</strong> "approximately normal, mean 180, standard deviation 25" → normal, σ = 25 (lesson 4.7).</p>
<p><strong>(a)</strong> z = (220 − 180)/25 = 1.60. P(T &gt; 220) = 1 − Φ(1.60) = 1 − 0.9452 = <strong>0.0548</strong>.</p>
<p><strong>(b)</strong> z<sub>a</sub> = (150 − 180)/25 = −1.20; z<sub>b</sub> = (200 − 180)/25 = 0.80. Φ(0.80) = 0.7881; Φ(−1.20) = 0.1151. P = 0.7881 − 0.1151 = <strong>0.6730</strong> from the table. Python (without table rounding) gives 0.6731 — the last digit differs because of rounding when reading the table; in the exam, pick the option nearest to your table value.</p>
<p><strong>(c)</strong> p95: P(T ≤ t) = 0.95 ⇒ z = 1.645 ⇒ t = 180 + 1.645 × 25 = 221.125 ≈ <strong>221.1 ms</strong> (Python prints 221.12 because it rounds the float 221.125 and uses the exact z; the two agree to one decimal). Meaning: 95% of requests are faster than about 221 ms — exactly the "p95" figure that SLAs are written around.</p>
<p><strong>(d)</strong> P(T &gt; 200) = 0.05 ⇒ (200 − μ)/25 = 1.645 ⇒ μ = 200 − 41.125 = 158.875 ≈ <strong>158.88</strong>. So the mean must drop to about 158.9 ms for only 5% of requests to exceed 200 ms.</p>
<p><strong>(e)</strong> P(T &lt; 150) = 0.10 ⇒ z = −1.2816 (table: −1.28) ⇒ (150 − 180)/σ = −1.2816 ⇒ σ = 30/1.2816 ≈ <strong>23.41</strong> (using z = 1.28 gives 23.44 — a table-rounding difference).</p>
<p><strong>(f)</strong> Exactly: <strong>0.6827 · 0.9545 · 0.9973</strong> — the 68–95–99.7 rule, true for EVERY normal distribution whatever μ and σ.</p>
<pre><code class="language-python">from statistics import NormalDist

T = NormalDist(180, 25)
print("(a) P(T &gt; 220) =", round(1 - T.cdf(220), 4), "  z =", (220 - 180) / 25)
print("(b) P(150 &lt; T &lt; 200) =", round(T.cdf(200) - T.cdf(150), 4))
print("    table version: Phi(0.80) - Phi(-1.20) =", round(0.7881 - 0.1151, 4))
z95 = 1.645
print("(c) p95 with z = 1.645:", round(180 + z95 * 25, 2), "  exact inv_cdf:", round(T.inv_cdf(0.95), 2))
mu_new = 200 - z95 * 25
print("(d) mu so that P(T &gt; 200) = 0.05 (sigma = 25): table", round(mu_new, 2), " exact", round(200 - NormalDist().inv_cdf(0.95) * 25, 2))
z10 = NormalDist().inv_cdf(0.10)
print("(e) z for lower 10% =", round(z10, 4), " sigma =", round(30 / -z10, 2))
print("(f) share inside mu +/- 1, 2, 3 sigma:", [round(T.cdf(180 + k * 25) - T.cdf(180 - k * 25), 4) for k in (1, 2, 3)])</code></pre>
<div class="out">(a) P(T &gt; 220) = 0.0548   z = 1.6
(b) P(150 &lt; T &lt; 200) = 0.6731
    table version: Phi(0.80) - Phi(-1.20) = 0.673
(c) p95 with z = 1.645: 221.12   exact inv_cdf: 221.12
(d) mu so that P(T &gt; 200) = 0.05 (sigma = 25): table 158.88  exact 158.88
(e) z for lower 10% = -1.2816  sigma = 23.41
(f) share inside mu +/- 1, 2, 3 sigma: [0.6827, 0.9545, 0.9973]</div>

<h3>Solution to Exercise 5</h3>
<p><strong>Recognise:</strong> binomial n = 300, p = 0.35 and "use the normal approximation" → normal approximation with continuity correction (lesson 4.8).</p>
<p><strong>(a)</strong> np = 300 × 0.35 = 105 &gt; 5; n(1 − p) = 195 &gt; 5 → allowed. μ = <strong>105</strong>; σ² = np(1 − p) = 105 × 0.65 = 68.25; σ = √68.25 ≈ <strong>8.2614</strong>.</p>
<p><strong>(b)</strong> P(X ≥ 120) ≈ P(Z ≥ (119.5 − 105)/8.2614) = P(Z ≥ 1.7552) = 1 − Φ(1.7552) ≈ <strong>0.0396</strong> (table with z rounded to 1.76: 1 − 0.9608 = 0.0392 — a difference caused by rounding z). The exact binomial answer is 0.0406. If you FORGET the correction: z = (120 − 105)/8.2614 = 1.8157 → 0.0347 — further from the truth, and the typical distractor option in exams.</p>
<p><strong>(c)</strong> P(X ≤ 100) ≈ P(Z ≤ (100.5 − 105)/8.2614) = P(Z ≤ −0.5447) ≈ <strong>0.2930</strong> (exact 0.2945).</p>
<p><strong>(d)</strong> P(95 ≤ X ≤ 110) ≈ P((94.5 − 105)/8.2614 ≤ Z ≤ (110.5 − 105)/8.2614) = Φ(0.6658) − Φ(−1.2710) ≈ <strong>0.6453</strong> (exact 0.6471).</p>
<p><strong>(e)</strong> Poisson λ = 36 &gt; 5, σ = √36 = 6. P(X ≤ 30) ≈ P(Z ≤ (30.5 − 36)/6) = P(Z ≤ −0.9167) ≈ <strong>0.1797</strong> (exact 0.1806).</p>
<p><strong>(f)</strong> np = 50 × 0.05 = 2.5 &lt; 5 → the condition FAILS, do <strong>not</strong> use the normal approximation (the shape is skewed to the right and the normal gives poor probabilities); use the binomial formula or a Poisson approximation with λ = 2.5.</p>
<pre><code class="language-python">from math import comb, sqrt
from statistics import NormalDist

n, p = 300, 0.35
Z = NormalDist()
mu, sd = n * p, sqrt(n * p * (1 - p))
print("(a) np =", round(n * p, 2), " n(1-p) =", round(n * (1 - p), 2), " mu =", mu, " sigma =", round(sd, 4))

def pmf(x):
    return comb(n, x) * p ** x * (1 - p) ** (n - x)

def cdf(k):
    return sum(pmf(x) for x in range(0, k + 1))

# (b) P(X &gt;= 120)
z = (119.5 - mu) / sd
print("(b) P(X &gt;= 120): z =", round(z, 4), " normal =", round(1 - Z.cdf(z), 4), " exact =", round(1 - cdf(119), 4))
z0 = (120 - mu) / sd
print("    without continuity correction: z =", round(z0, 4), " value =", round(1 - Z.cdf(z0), 4))
# (c) P(X &lt;= 100)
z = (100.5 - mu) / sd
print("(c) P(X &lt;= 100): z =", round(z, 4), " normal =", round(Z.cdf(z), 4), " exact =", round(cdf(100), 4))
# (d) P(95 &lt;= X &lt;= 110)
za, zb = (94.5 - mu) / sd, (110.5 - mu) / sd
print("(d) P(95 &lt;= X &lt;= 110): z =", round(za, 4), round(zb, 4), " normal =", round(Z.cdf(zb) - Z.cdf(za), 4), " exact =", round(cdf(110) - cdf(94), 4))
# (e) Poisson lambda = 36 per hour, P(X &lt;= 30)
from math import exp, factorial
lam = 36
ze = (30.5 - lam) / sqrt(lam)
exact = sum(exp(-lam) * lam ** x / factorial(x) for x in range(0, 31))
print("(e) Poisson 36: z =", round(ze, 4), " normal =", round(Z.cdf(ze), 4), " exact =", round(exact, 4))
# (f) when the rule fails
print("(f) n = 50, p = 0.05: np =", 50 * 0.05, "-&gt; rule np &gt; 5 fails, do not use the normal approximation")</code></pre>
<div class="out">(a) np = 105.0  n(1-p) = 195.0  mu = 105.0  sigma = 8.2614
(b) P(X &gt;= 120): z = 1.7552  normal = 0.0396  exact = 0.0406
    without continuity correction: z = 1.8157  value = 0.0347
(c) P(X &lt;= 100): z = -0.5447  normal = 0.293  exact = 0.2945
(d) P(95 &lt;= X &lt;= 110): z = -1.271 0.6658  normal = 0.6453  exact = 0.6471
(e) Poisson 36: z = -0.9167  normal = 0.1797  exact = 0.1806
(f) n = 50, p = 0.05: np = 2.5 -&gt; rule np &gt; 5 fails, do not use the normal approximation</div>

<h3>Solution to Exercise 6</h3>
<p><strong>Recognise:</strong> "exponentially distributed … mean 12 minutes" → exponential, λ = 1/12 (lesson 4.9).</p>
<p><strong>(a)</strong> λ = 1/12 ≈ <strong>0.0833 per minute</strong>. P(T &gt; 20) = e<sup>−20/12</sup> = e<sup>−1.6667</sup> ≈ <strong>0.1889</strong>.</p>
<p><strong>(b)</strong> P(5 &lt; T &lt; 15) = e<sup>−5/12</sup> − e<sup>−15/12</sup> = 0.6592 − 0.2865 = <strong>0.3727</strong>.</p>
<p><strong>(c)</strong> P(T ≤ 3) = 1 − e<sup>−3/12</sup> = 1 − e<sup>−0.25</sup> = 1 − 0.7788 = <strong>0.2212</strong>.</p>
<p><strong>(d)</strong> Memorylessness: P(T &gt; 25 | T &gt; 10) = P(T &gt; 15) = e<sup>−15/12</sup> = <strong>0.2865</strong>. Check by the definition: e<sup>−25/12</sup> / e<sup>−10/12</sup> = e<sup>−15/12</sup>. The ten minutes already waited give no advantage.</p>
<p><strong>(e)</strong> e<sup>−t/12</sup> = 0.10 ⇒ t = −12·ln(0.10) = 12 × 2.3026 ≈ <strong>27.63 minutes</strong>.</p>
<p><strong>(f)</strong> P(N = 0) = e<sup>−5</sup> ≈ <strong>0.0067</strong>; P(T &gt; 60) = e<sup>−60/12</sup> = e<sup>−5</sup> ≈ <strong>0.0067</strong> — the same event seen from two sides: "no failure in 60 minutes" = "the gap exceeds 60 minutes".</p>
<p><strong>(g)</strong> μ = 1/λ = 12 and σ = 1/λ = 12: <strong>the mean equals the standard deviation</strong> — the fingerprint of the exponential on real data (Project milestone 3 uses it).</p>
<pre><code class="language-python">from math import exp, log

mean = 12
lam = 1 / mean
print("lambda =", round(lam, 4), "per minute")
print("(a) P(T &gt; 20) =", round(exp(-lam * 20), 4))
print("(b) P(5 &lt; T &lt; 15) =", round(exp(-lam * 5) - exp(-lam * 15), 4), "  [e^(-5/12) = " + str(round(exp(-5 / 12), 4)) + ", e^(-15/12) = " + str(round(exp(-15 / 12), 4)) + "]")
print("(c) P(T &lt;= 3) =", round(1 - exp(-lam * 3), 4))
print("(d) P(T &gt; 25 | T &gt; 10) =", round(exp(-lam * 25) / exp(-lam * 10), 4), "  = P(T &gt; 15) =", round(exp(-lam * 15), 4))
print("(e) 90th percentile t = -12 ln(0.10) =", round(-mean * log(0.10), 4))
print("(f) failures per hour ~ Poisson(5): P(N = 0) = e^-5 =", round(exp(-5), 4), "  P(T &gt; 60) =", round(exp(-lam * 60), 4))
print("(g) mean =", mean, " sigma = 1/lambda =", mean, " -&gt; mean equals sigma")</code></pre>
<div class="out">lambda = 0.0833 per minute
(a) P(T &gt; 20) = 0.1889
(b) P(5 &lt; T &lt; 15) = 0.3727   [e^(-5/12) = 0.6592, e^(-15/12) = 0.2865]
(c) P(T &lt;= 3) = 0.2212
(d) P(T &gt; 25 | T &gt; 10) = 0.2865   = P(T &gt; 15) = 0.2865
(e) 90th percentile t = -12 ln(0.10) = 27.631
(f) failures per hour ~ Poisson(5): P(N = 0) = e^-5 = 0.0067   P(T &gt; 60) = 0.0067
(g) mean = 12  sigma = 1/lambda = 12  -&gt; mean equals sigma</div>

<h3>Solution to Exercise 7</h3>
<p><strong>(a)</strong> A Poisson process ⇒ the gap between consecutive requests is <strong>exponential</strong>. 6 requests/minute = 0.1 requests/second ⇒ λ = 0.1 per second, mean 10 seconds. P(T &gt; 30) = e<sup>−0.1×30</sup> = e<sup>−3</sup> ≈ <strong>0.0498</strong>.</p>
<p><strong>(b)</strong> The number of requests in 30 seconds is <strong>Poisson</strong> with λ = 6 × 0.5 = 3. P(N = 0) = e<sup>−3</sup> ≈ <strong>0.0498</strong> — equal to (a), because the two events are the same: no request in 30 seconds means the next request arrives after more than 30 seconds.</p>
<p><strong>(c)</strong> M ~ Poisson(60), λ = 60 &gt; 5 → normal approximation with μ = 60, σ = √60 ≈ 7.746. "M &gt; 70" ⇔ M ≥ 71 ⇒ use 70.5: z = (70.5 − 60)/7.746 = 1.3555 ⇒ <strong>0.0876</strong>. The exact Poisson answer is 0.0902; without correction (z = 1.291) you get 0.0984 — further away. The remaining gap of 0.0026 exists because the Poisson is slightly right-skewed.</p>
<p><strong>(d)</strong> P(T &lt; 5) = 1 − e<sup>−0.1×5</sup> = 1 − e<sup>−0.5</sup> ≈ <strong>0.3935</strong>. (About 39% of the gaps are shorter than 5 seconds even though the mean is 10 seconds — the exponential piles its mass near 0.)</p>
<p><strong>(e)</strong> E(M) = V(M) = λ = <strong>60</strong>; σ = √60 ≈ <strong>7.746</strong>.</p>
<pre><code class="language-python">from math import exp, sqrt, factorial
from statistics import NormalDist

rate = 6                      # requests per minute (assumed number)
lam_s = rate / 60             # per second
print("(a) gap T ~ Exp(0.1 per second, mean 10 s): P(T &gt; 30) =", round(exp(-lam_s * 30), 4))
print("(b) N in 30 s ~ Poisson(3): P(N = 0) =", round(exp(-3), 4))

lam = rate * 10               # 10 minutes
z = (70.5 - lam) / sqrt(lam)
approx = 1 - NormalDist().cdf(z)
exact = 1 - sum(exp(-lam) * lam ** x / factorial(x) for x in range(0, 71))
print("(c) M in 10 min ~ Poisson(60): z =", round(z, 4), " P(M &gt; 70) normal =", round(approx, 4), " exact =", round(exact, 4))
z0 = (70 - lam) / sqrt(lam)
print("    no correction: z =", round(z0, 4), " value =", round(1 - NormalDist().cdf(z0), 4))
print("(d) P(T &lt; 5) =", round(1 - exp(-lam_s * 5), 4))
print("(e) mean of M =", lam, " sigma =", round(sqrt(lam), 4))</code></pre>
<div class="out">(a) gap T ~ Exp(0.1 per second, mean 10 s): P(T &gt; 30) = 0.0498
(b) N in 30 s ~ Poisson(3): P(N = 0) = 0.0498
(c) M in 10 min ~ Poisson(60): z = 1.3555  P(M &gt; 70) normal = 0.0876  exact = 0.0902
    no correction: z = 1.291  value = 0.0984
(d) P(T &lt; 5) = 0.3935
(e) mean of M = 60  sigma = 7.746</div>

<h3>Solution to Exercise 8</h3>
<p><strong>Reading it in plain terms:</strong> the store promises delivery within 60 hours; delivery time D is normal with mean 48 hours and standard deviation 6 hours. (a) the probability of being late; (b) 400 independent orders, normal approximation to the binomial with p from (a) rounded to 4 decimals, probability that at least 15 are late; (c) the delivery time to advertise so that only 5% of orders take longer; (d) complaints arrive at random, the gap between them is exponential with mean 3 hours; given no complaint in the last 2 hours, the probability the next one arrives within the next hour.</p>
<p><strong>(a)</strong> z = (60 − 48)/6 = 2.00. P(D &gt; 60) = 1 − Φ(2.00) = 1 − 0.9772 = <strong>0.0228</strong>.</p>
<p><strong>(b)</strong> L ~ binomial with n = 400, p = 0.0228. np = 9.12 &gt; 5 and n(1 − p) = 390.88 &gt; 5 ⇒ allowed (np only just clears 5, so do not expect high accuracy). σ = √(400 × 0.0228 × 0.9772) ≈ 2.9853. "At least 15" ⇒ P(L ≥ 15) ≈ P(Z ≥ (14.5 − 9.12)/2.9853) = P(Z ≥ 1.8022) ≈ <strong>0.0358</strong>. The exact binomial answer is 0.0436 — a bigger gap than in earlier exercises because np is small and the binomial is still right-skewed; in the exam, since the statement says "use the normal approximation", the keyed answer is 0.0358.</p>
<p><strong>(c)</strong> Only 5% longer than t ⇔ P(D ≤ t) = 0.95 ⇒ z = 1.645 ⇒ t = 48 + 1.645 × 6 = 57.87 ⇒ <strong>about 57.87 hours</strong>. Note that 57.87 &lt; 60 — the 60-hour promise (2.28% late) is stricter than the 5% level in the question.</p>
<p><strong>(d)</strong> Let T be the gap between complaints (λ = 1/3 per hour). The question asks: 2 hours have passed, the complaint arrives within one more hour, i.e. P(T ≤ 3 | T &gt; 2). The exponential is memoryless, so the two silent hours change nothing: P(T ≤ 3 | T &gt; 2) = P(T ≤ 1) = 1 − e<sup>−1/3</sup> ≈ <strong>0.2835</strong>.</p>
<pre><code class="language-python">from math import comb, exp, sqrt
from statistics import NormalDist

Z = NormalDist()
D = NormalDist(48, 6)
p_late = 1 - D.cdf(60)
print("(a) P(D &gt; 60) = 1 - Phi(2) =", round(p_late, 4))

n, p = 400, 0.0228            # p rounded to 4 decimals as the problem says
mu, sd = n * p, sqrt(n * p * (1 - p))
print("(b) np =", round(mu, 2), " n(1-p) =", round(n * (1 - p), 2), " sigma =", round(sd, 4))
z = (14.5 - mu) / sd
print("    P(L &gt;= 15): z =", round(z, 4), " normal =", round(1 - Z.cdf(z), 4))
exact = 1 - sum(comb(n, x) * p ** x * (1 - p) ** (n - x) for x in range(0, 15))
print("    exact binomial =", round(exact, 4))
print("(c) promise t with P(D &gt; t) = 0.05: 48 + 1.645 * 6 =", round(48 + 1.645 * 6, 2), " exact:", round(D.inv_cdf(0.95), 2))
print("(d) memoryless: P(T &lt;= 1 | T &gt; 2) = P(T &lt;= 1) =", round(1 - exp(-1 / 3), 4))</code></pre>
<div class="out">(a) P(D &gt; 60) = 1 - Phi(2) = 0.0228
(b) np = 9.12  n(1-p) = 390.88  sigma = 2.9853
    P(L &gt;= 15): z = 1.8022  normal = 0.0358
    exact binomial = 0.0436
(c) promise t with P(D &gt; t) = 0.05: 48 + 1.645 * 6 = 57.87  exact: 57.87
(d) memoryless: P(T &lt;= 1 | T &gt; 2) = P(T &lt;= 1) = 0.2835</div>

<h3>🐍 Cross-check by Monte Carlo simulation</h3>
<p>The formula says P(X &gt; 1) = 2/3 in Exercise 1; a simulation lets you <em>see</em> it: draw 200 000 values from the distribution itself and count frequencies. For Exercise 1 we must draw from the density (2x + 1)/6; by inverting the CDF, solve u = (x² + x)/6 to get x = (−1 + √(1 + 24u))/2 with u uniform on [0, 1] (this trick is only for checking; it is not examined). The other exercises use <code>random.uniform</code>, <code>random.gauss</code>, <code>random.expovariate</code>, and count "successes" for the two normal-approximation exercises (the benchmark is the EXACT binomial answer — not the approximation).</p>
<pre><code class="language-python">import random
from math import sqrt
from statistics import mean, pstdev

random.seed(4101)
N = 200000

def show(label, est, theory):
    print(f"{label:&lt;34} simulated {est:.4f}   theory {theory:.4f}")

# Problem 1: f(x) = (2x + 1)/6 on [0, 2]; inverse CDF: x = (-1 + sqrt(1 + 24u)) / 2
xs = [(-1 + sqrt(1 + 24 * random.random())) / 2 for _ in range(N)]
show("P1  P(X &gt; 1)", sum(1 for x in xs if x &gt; 1) / N, 2 / 3)
show("P1  P(0.5 &lt; X &lt; 1.5)", sum(1 for x in xs if 0.5 &lt; x &lt; 1.5) / N, 0.5)

# Problem 3: uniform(100, 500)
us = [random.uniform(100, 500) for _ in range(N)]
show("P3  P(200 &lt; X &lt; 350)", sum(1 for x in us if 200 &lt; x &lt; 350) / N, 0.375)
print(f"{'P3  mean and sd':&lt;34} simulated {mean(us):.2f} and {pstdev(us):.2f}   theory 300.00 and 115.47")

# Problem 4: normal(180, 25)
ts = [random.gauss(180, 25) for _ in range(N)]
show("P4  P(T &gt; 220)", sum(1 for t in ts if t &gt; 220) / N, 0.0548)
show("P4  P(150 &lt; T &lt; 200)", sum(1 for t in ts if 150 &lt; t &lt; 200) / N, 0.6731)

# Problem 6: exponential with mean 12
es = [random.expovariate(1 / 12) for _ in range(N)]
show("P6  P(T &gt; 20)", sum(1 for t in es if t &gt; 20) / N, 0.1889)
over10 = [t for t in es if t &gt; 10]
show("P6  P(T &gt; 25 | T &gt; 10)", sum(1 for t in over10 if t &gt; 25) / len(over10), 0.2865)

# Problem 5: binomial(300, 0.35), P(X &gt;= 120) -- exact value 0.0406 (normal approximation 0.0396)
reps = 20000
hits = 0
for _ in range(reps):
    x = sum(1 for _ in range(300) if random.random() &lt; 0.35)
    if x &gt;= 120:
        hits += 1
show("P5  P(X &gt;= 120)", hits / reps, 0.0406)

# Problem 8(b): binomial(400, 0.0228), P(L &gt;= 15) -- exact 0.0436 (normal approximation 0.0358)
hits = 0
for _ in range(reps):
    x = sum(1 for _ in range(400) if random.random() &lt; 0.0228)
    if x &gt;= 15:
        hits += 1
show("P8b P(L &gt;= 15)", hits / reps, 0.0436)</code></pre>
<div class="out">P1  P(X &gt; 1)                       simulated 0.6661   theory 0.6667
P1  P(0.5 &lt; X &lt; 1.5)               simulated 0.4998   theory 0.5000
P3  P(200 &lt; X &lt; 350)               simulated 0.3749   theory 0.3750
P3  mean and sd                    simulated 300.13 and 115.45   theory 300.00 and 115.47
P4  P(T &gt; 220)                     simulated 0.0551   theory 0.0548
P4  P(150 &lt; T &lt; 200)               simulated 0.6732   theory 0.6731
P6  P(T &gt; 20)                      simulated 0.1892   theory 0.1889
P6  P(T &gt; 25 | T &gt; 10)             simulated 0.2859   theory 0.2865
P5  P(X &gt;= 120)                    simulated 0.0415   theory 0.0406
P8b P(L &gt;= 15)                     simulated 0.0415   theory 0.0436</div>
<p>The "simulated" column tracks the "theory" column (differences below 0.001 on the lines with 200 000 draws); the last two lines (only 20 000 draws, so the random error is larger, a few thousandths) show the simulation matching the EXACT binomial answers (0.0406 and 0.0436), while the normal approximations (0.0396 and 0.0358) are only close — as discussed in the solutions to Exercises 5 and 8.</p>

<h3>🚀 Stretch challenge</h3>
<p>Three questions for those who want to go further (beyond the syllabus, not examined): (1) five independent components, each with an exponential lifetime of mean 10 years — the lifetime of the whole series system (it fails when the first component fails) is again exponential with mean 2 years (the rates add: 5 × 0.1 = 0.5); (2) add 12 uniform random numbers on [0, 1] and subtract 6 to get a number that is approximately standard normal — an illustration of the central limit theorem, which comes in Chapter 6; (3) the uniform distribution is NOT memoryless — among continuous distributions only the exponential has the memoryless property (the geometric distribution is its discrete counterpart).</p>
<pre><code class="language-python">import random
from math import exp
from statistics import mean

random.seed(77)
N = 100000

# 1) Minimum of 5 independent exponential lifetimes, each with mean 10 years: Exp with mean 2
mins = [min(random.expovariate(1 / 10) for _ in range(5)) for _ in range(N)]
print("1) mean of the minimum =", round(mean(mins), 3), " (theory 2)   P(min &gt; 3) =", round(sum(1 for m in mins if m &gt; 3) / N, 4), " (theory e^-1.5 = " + str(round(exp(-1.5), 4)) + ")")

# 2) Sum of 12 uniform(0, 1) minus 6 looks standard normal
S = [sum(random.random() for _ in range(12)) - 6 for _ in range(N)]
print("2) mean =", round(mean(S), 3), " P(S &gt; 1.96) =", round(sum(1 for v in S if v &gt; 1.96) / N, 4), " (normal says 0.0250)")
for lo in range(-4, 4):
    c = sum(1 for v in S if lo &lt;= v &lt; lo + 1)
    print(f"[{lo:&gt;2}, {lo + 1:&gt;2}) {c:&gt;6} " + "#" * (c // 1500))

# 3) The uniform distribution is NOT memoryless
X = [random.uniform(0, 10) for _ in range(N)]
over4 = [x for x in X if x &gt; 4]
print("3) uniform(0, 10): P(X &gt; 7 | X &gt; 4) =", round(sum(1 for x in over4 if x &gt; 7) / len(over4), 4), " but P(X &gt; 3) =", round(sum(1 for x in X if x &gt; 3) / N, 4))</code></pre>
<div class="out">1) mean of the minimum = 2.008  (theory 2)   P(min &gt; 3) = 0.2244  (theory e^-1.5 = 0.2231)
2) mean = -0.003  P(S &gt; 1.96) = 0.0251  (normal says 0.0250)
[-4, -3)     93 
[-3, -2)   2166 #
[-2, -1)  13866 #########
[-1,  0)  33950 ######################
[ 0,  1)  33973 ######################
[ 1,  2)  13691 #########
[ 2,  3)   2165 #
[ 3,  4)     96 
3) uniform(0, 10): P(X &gt; 7 | X &gt; 4) = 0.4982  but P(X &gt; 3) = 0.7013</div>

<h3>From exercises to the exam room</h3>
<ul>
<li><strong>Common types:</strong> check a density and find c; from a CDF get f, or from f get probabilities; mean/variance by integration; continuous uniform (probability = ratio of lengths); standardising and "above what value" backwards problems; normal approximation of binomial/Poisson with continuity correction; exponential with "mean = …" and memorylessness. Each family usually has one to several questions in Progress Test 2 and the Final Exam.</li>
<li><strong>20-second self-check:</strong> probability in [0, 1]; a normal tail 2σ from the mean must be small; exponential: mean = standard deviation; uniform: μ is exactly midway between a and b; normal: P(X &lt; μ) = 0.5.</li>
<li><strong>Frequent traps:</strong> σ confused with σ²; λ confused with the mean; forgetting ±0.5; forgetting to convert time units (minutes ↔ hours); reading "more than" as "at least" for a count.</li>
</ul>
<p>The five questions below have the exact shape of real exam items but with different numbers (all checked in Python; the program is at the end of this section). Try them before reading the answers.</p>
<p><strong>Question 1.</strong> The density of X is f(x) = c(3 − x) for 0 ≤ x ≤ 3 and 0 elsewhere. Find P(X &gt; 1). A. 0.5556 · B. 0.4444 · C. 0.2222 · D. 0.6667.<br><strong>Answer: B.</strong> The triangle area = ∫ (3 − x) dx from 0 to 3 = 4.5 ⇒ c = 2/9. P(X &gt; 1) = (2/9)·[3x − x²/2] from 1 to 3 = (2/9)(4.5 − 2.5) = 4/9 = 0.4444. <em>Why A is tempting:</em> 0.5556 = P(X &lt; 1), the wrong region. <em>C:</em> stopping at c = 0.2222. <em>D:</em> using c = 1/3 after a wrong area.</p>
<p><strong>Question 2.</strong> The diameter of a part is normally distributed with mean 10.00 and standard deviation 0.05. A part is accepted when it lies between 9.90 and 10.10. What is the probability that a part is accepted? A. 0.6827 · B. 0.9772 · C. 0.0455 · D. 0.9545.<br><strong>Answer: D.</strong> z = ±(0.10/0.05) = ±2: Φ(2) − Φ(−2) = 0.9772 − 0.0228 = 0.9545. <em>B is tempting:</em> only Φ(2), forgetting to subtract the left tail. <em>A:</em> using ±1σ. <em>C:</em> that is the probability of REJECTION.</p>
<p><strong>Question 3.</strong> X is binomial with n = 500, p = 0.2. Use the normal approximation to find P(X &gt; 110). A. 0.1202 · B. 0.1318 · C. 0.1441 · D. 0.1094.<br><strong>Answer: A.</strong> μ = 100, σ = √80 = 8.9443. "X &gt; 110" = X ≥ 111 ⇒ use 110.5: z = 1.1739 ⇒ 0.1202. <em>B is tempting:</em> no correction (z = 1.118). <em>C:</em> correction in the wrong direction (109.5). <em>D:</em> plain 111.</p>
<p><strong>Question 4.</strong> The time between calls arriving at a call centre is exponential with a mean of 8 minutes. Given that 4 minutes have passed with no call, what is the probability that the gap exceeds 10 minutes in total (6 more minutes)? A. 0.2865 · B. 0.5276 · C. 0.4724 · D. 0.6065.<br><strong>Answer: C.</strong> Memorylessness: P(T &gt; 10 | T &gt; 4) = P(T &gt; 6) = e<sup>−6/8</sup> = 0.4724. <em>A is tempting:</em> the unconditional P(T &gt; 10). <em>B:</em> 1 − 0.4724, wrong tail. <em>D:</em> P(T &gt; 4).</p>
<p><strong>Question 5.</strong> X is continuous uniform on [3, 9]. What is the standard deviation of X? A. 3.0000 · B. 1.7321 · C. 0.5000 · D. 0.7071.<br><strong>Answer: B.</strong> σ = (9 − 3)/√12 = 6/3.4641 = 1.7321. <em>A is tempting:</em> 3.0 is the VARIANCE (36/12). <em>C:</em> (b − a)/12. <em>D:</em> √((b − a)/12).</p>
<pre><code class="language-python">from math import exp, sqrt
from statistics import NormalDist

Z = NormalDist()

# Q1: f(x) = c(3 - x) on [0, 3]; P(X &gt; 1)
c = 1 / (3 * 3 - 3 * 3 / 2)            # area = 3*3 - 9/2 = 4.5
q1 = c * ((3 * 3 - 9 / 2) - (3 * 1 - 1 / 2))
print("Q1: c =", round(c, 4), " P(X &gt; 1) =", round(q1, 4), " | P(X &lt; 1) =", round(1 - q1, 4), " | wrong c = 1/3 gives", round(2 / 3, 4))

# Q2: diameter N(10, 0.05), specification 9.90 to 10.10
M = NormalDist(10, 0.05)
q2 = M.cdf(10.10) - M.cdf(9.90)
print("Q2: P(9.90 &lt; X &lt; 10.10) =", round(q2, 4), " | Phi(2) =", round(Z.cdf(2), 4), " | z = 1 version =", round(Z.cdf(1) - Z.cdf(-1), 4), " | outside =", round(1 - q2, 4))

# Q3: Bin(500, 0.2), P(X &gt; 110) = P(X &gt;= 111)
n, p = 500, 0.2
mu, sd = n * p, sqrt(n * p * (1 - p))
for lab, x in (("correct 110.5", 110.5), ("no correction 110", 110), ("wrong direction 109.5", 109.5), ("no correction 111", 111)):
    print(f"Q3: {lab:&lt;24} z = {(x - mu) / sd:.4f}  P(Z &gt; z) = {1 - Z.cdf((x - mu) / sd):.4f}")

# Q4: exponential, mean 8 minutes
print("Q4: P(T &gt; 10 | T &gt; 4) = P(T &gt; 6) =", round(exp(-6 / 8), 4), " | P(T &gt; 10) =", round(exp(-10 / 8), 4), " | 1 - P(T &gt; 6) =", round(1 - exp(-6 / 8), 4), " | P(T &gt; 4) =", round(exp(-4 / 8), 4))

# Q5: uniform(3, 9), standard deviation
a, b = 3, 9
print("Q5: sigma =", round((b - a) / sqrt(12), 4), " | variance =", (b - a) ** 2 / 12, " | (b - a)/12 =", round((b - a) / 12, 4), " | sqrt((b - a)/12) =", round(sqrt((b - a) / 12), 4))</code></pre>
<div class="out">Q1: c = 0.2222  P(X &gt; 1) = 0.4444  | P(X &lt; 1) = 0.5556  | wrong c = 1/3 gives 0.6667
Q2: P(9.90 &lt; X &lt; 10.10) = 0.9545  | Phi(2) = 0.9772  | z = 1 version = 0.6827  | outside = 0.0455
Q3: correct 110.5            z = 1.1739  P(Z &gt; z) = 0.1202
Q3: no correction 110        z = 1.1180  P(Z &gt; z) = 0.1318
Q3: wrong direction 109.5    z = 1.0621  P(Z &gt; z) = 0.1441
Q3: no correction 111        z = 1.2298  P(Z &gt; z) = 0.1094
Q4: P(T &gt; 10 | T &gt; 4) = P(T &gt; 6) = 0.4724  | P(T &gt; 10) = 0.2865  | 1 - P(T &gt; 6) = 0.5276  | P(T &gt; 4) = 0.6065
Q5: sigma = 1.7321  | variance = 3.0  | (b - a)/12 = 0.5  | sqrt((b - a)/12) = 0.7071</div>

<h3>How companies do it</h3>
<p>API response time, job processing time and time between failures are all continuous variables: people do not read the mean, they read <strong>percentiles</strong> (p50, p95, p99) — exactly the backwards calculation of Exercise 4. A service-level agreement (SLA) is often phrased like "95% of requests under 300 ms", which is a condition on a percentile. Real time data are usually right-skewed, so the normal is only approximate; engineers check with a histogram and compare the p95 counted from data with the model's p95 (exactly Project milestone 3). The gap between random events (failed logins, errors, requests) is commonly modelled as exponential; the count per minute is Poisson, and for large λ people use the normal approximation to set alert thresholds (e.g. alarm when errors per minute exceed μ + 3σ). Real tools: Excel (<code>NORM.DIST</code>, <code>NORM.INV</code>, <code>EXPON.DIST</code>), Python (<code>statistics.NormalDist</code>, <code>statistics.quantiles</code>), SQL <code>percentile_cont</code> in PostgreSQL.</p>
<h3>What the interviewer will ask</h3>
<ul>
<li><strong>"Why report p95 and not just the mean response time?"</strong> — the mean is pulled by a long tail and hides the experience of the slowest group of users; p95 says how long 95% of users wait at most.</li>
<li><strong>"The gap between requests is exponential and you have already waited 5 seconds — should you wait longer?"</strong> — memorylessness: the probability of waiting t more seconds does not depend on how long you have waited; if real data show "the longer the wait, the sooner the arrival", the exponential model is wrong.</li>
<li><strong>"When must you not approximate a binomial by a normal?"</strong> — when np or n(1 − p) does not exceed 5 (the shape is still skewed); and always apply the ±0.5 continuity correction when approximating an integer variable by a continuous one.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>Suppose the waiting time W (minutes) of an order is normal with mean 15 and standard deviation 3 (a made-up example). On paper, compute P(W &gt; 20) and the 90th percentile of W.</li><li>Among 100 independent orders, X is the number waiting more than 20 minutes, with p taken from step 1 rounded to 4 decimals. Check the condition np &gt; 5: may you use the normal approximation?</li><li>Save the program below as <code>practice.py</code>, run it and compare.</li><li>With your Milestone 3 data, print x̄, s, and the shares inside ±1s, ±2s, ±3s.</li></ol><p><strong>Done when:</strong> your hand answers match Python to 4 digits — P(W &gt; 20) = 0.0478, 90th percentile ≈ 18.84 — and you can conclude: np = 4.78 &lt; 5, so the normal approximation is NOT allowed in step 2 (the exact answer is P(X ≥ 5) = 0.5234).</p></div>
<pre><code class="language-python">from math import comb
from statistics import NormalDist

W = NormalDist(15, 3)                  # waiting time in minutes (example)
print("1) P(W &gt; 20) =", round(1 - W.cdf(20), 4))
print("2) 90th percentile =", round(W.inv_cdf(0.90), 2))
p = 1 - W.cdf(20)
n = 100
exact = 1 - sum(comb(n, x) * p ** x * (1 - p) ** (n - x) for x in range(0, 5))
print("3) p rounded =", round(p, 4), " np =", round(n * p, 2), " -&gt; need np &gt; 5 for the normal approximation; exact P(X &gt;= 5) =", round(exact, 4))</code></pre>
<div class="out">1) P(W &gt; 20) = 0.0478
2) 90th percentile = 18.84
3) p rounded = 0.0478  np = 4.78  -&gt; need np &gt; 5 for the normal approximation; exact P(X &gt;= 5) = 0.5234</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">probability density function — PDF</span><span class="v">f(x) ≥ 0, total area under the graph is 1; probability is area</span></div>
<div class="kv"><span class="k">cumulative distribution function — CDF</span><span class="v">F(x) = P(X ≤ x); f(x) = F′(x)</span></div>
<div class="kv"><span class="k">median / percentile</span><span class="v">the value with 50% / p% of the probability to its left; solve F(x) = p</span></div>
<div class="kv"><span class="k">continuous uniform</span><span class="v">flat density 1/(b − a); μ = (a + b)/2, σ² = (b − a)²/12</span></div>
<div class="kv"><span class="k">standardise — z-score</span><span class="v">Z = (X − μ)/σ, how many standard deviations x lies from the mean</span></div>
<div class="kv"><span class="k">continuity correction</span><span class="v">add/subtract 0.5 when approximating an integer variable by a normal</span></div>
<div class="kv"><span class="k">exponential</span><span class="v">waiting time; λ = 1/mean; μ = σ = 1/λ</span></div>
<div class="kv"><span class="k">memoryless</span><span class="v">P(X &gt; s + t | X &gt; s) = P(X &gt; t) — among continuous distributions only the exponential has it (the geometric is the discrete counterpart)</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>For a continuous variable, probability is area under the density: P(X = a) = 0, &lt; versus ≤ does not change the answer, and every question reduces to F(b) − F(a).</li>
<li>A density needs f ≥ 0 and total area 1 — that is how you find the constant c; μ and V(X) are integrals, and E(h(X)) differs from h(E(X)).</li>
<li>Know three families cold: uniform (ratio of lengths), normal (standardise to Z, look up Φ, work backwards for percentiles), exponential (λ = 1/mean, tail e<sup>−λx</sup>, memoryless).</li>
<li>The normal approximation for counts only works when np &gt; 5 and n(1 − p) &gt; 5 (or λ &gt; 5), and it ALWAYS comes with the ±0.5 correction.</li>
<li>Project milestone 3: test the model with 68–95–99.7 (normal) or s ≈ x̄ (exponential), put model probabilities beside counted frequencies, and state clearly where the model fails.</li>
<li>Monte Carlo simulation lets you "see" a probability: long-run frequency converges to the formula's answer.</li>
</ul>

<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-11-quiz"><span class="lc-ico">📝</span><span class="lc-body"><span class="lc-title">Lesson 4.11 — Chapter 4 quiz</span><span class="lc-sub">Eight Progress-Test-style questions; take it after finishing these eight exercises.</span></span></a>
<a class="link-card" href="/exam?course=MAS291"><span class="lc-ico">🎯</span><span class="lc-body"><span class="lc-title">MAS291 exam room</span><span class="lc-sub">Real PT and FE papers to practise the exact question shapes of Chapter 4.</span></span></a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-2-2-phan-phoi-ngoai-le"><span class="lc-ico">🧭</span><span class="lc-body"><span class="lc-title">Statistics &amp; Data Science — lesson 2.2: distributions, skew and outliers</span><span class="lc-sub">Go deeper: why real data are right-skewed and how to handle long tails.</span></span></a>
<a class="link-card" href="/courses/math-for-ml/learn?lessonSlug=math-ml-8-5-phan-phoi"><span class="lc-ico">🧭</span><span class="lc-body"><span class="lc-title">Math for ML — lesson 8.5: the distributions ML uses</span><span class="lc-sub">Go deeper: uniform, normal, Poisson… from a machine-learning point of view.</span></span></a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Python — the statistics module</span><span class="lc-sub">NormalDist (cdf, inv_cdf), mean, stdev, quantiles: enough for every normal calculation of the chapter.</span></span></a>
<a class="link-card" href="https://www.itl.nist.gov/div898/handbook/eda/section3/eda3667.htm" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">NIST e-Handbook — the exponential distribution</span><span class="lc-sub">Graphs, formulas and examples of the exponential distribution from the engineering statistics handbook.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 4 · Bài 4.10 · 🧪 Bài tập chương 4 + 🛠 Mốc dự án 3 · Montgomery mục 4.1–4.8 — FLM buổi 19–26</span>
<h2>Tám bài tập gom cả chương 4 lại — và mốc dự án thứ ba: gắn mô hình liên tục vào dữ liệu đo của bạn</h2>
<p class="lead">Sáu bài dạy trước đã cho bạn đồ nghề của chương 4: hàm mật độ (PDF) và hàm phân phối tích luỹ (CDF) của biến liên tục, kỳ vọng và phương sai bằng tích phân, rồi ba họ phân phối quen thuộc — đều liên tục, chuẩn, mũ — cùng phép xấp xỉ chuẩn cho nhị thức và Poisson. Bài này bắt bạn dùng chúng cùng lúc như đề thật: tám bài tập tăng dần độ khó (có bài đề tiếng Anh dài), bảng chấm điểm, lời giải từng bước kèm Python chạy thật — và Mốc dự án 3, nơi bạn gắn một mô hình liên tục vào bộ dữ liệu <em>Computer Project</em> của mình.</p>

<div class="callout ok"><strong>Phần này ứng với:</strong> Montgomery &amp; Runger mục <strong>4.1–4.8</strong> (biến ngẫu nhiên liên tục, PDF, CDF, kỳ vọng và phương sai, phân phối đều liên tục, phân phối chuẩn, xấp xỉ chuẩn cho nhị thức và Poisson, phân phối mũ) — <strong>FLM buổi 19–26</strong>, CLO4. Đây là bài luyện cho <strong>Assignment 2</strong> (Chương 4, 6, 7; phần làm ở nhà không quá 50% điểm, phần trên lớp ít nhất 50%) và cho <strong>Progress Test 2</strong> (15 câu / 30 phút). Số mục của web lệch một chút so với Montgomery: bài web 4.4 = Montgomery 4.1–4.3, 4.5 = 4.4, 4.6 = 4.5, 4.7 = 4.6, 4.8 = 4.7, 4.9 = 4.8 (nếu bản giáo trình của bạn đánh số lệch một mục, hãy tìm theo TÊN mục). Ký hiệu theo Montgomery: <strong>f(x)</strong>, <strong>F(x)</strong>, <strong>μ = E(X)</strong>, <strong>σ² = V(X)</strong>.</div>

<h3>0. Cách làm một bài liên tục — năm bước, không bỏ bước nào</h3>
<p>Ở chương 4, điểm mất đi thường không vì quên tích phân mà vì ba chuyện: đọc nhầm "độ lệch chuẩn" thành "phương sai", quên đổi trung bình thành λ, và quên hiệu chỉnh liên tục. Hãy tập một thói quen cố định — chậm hơn một phút ở bài đầu, nhanh hơn năm phút ở bài thứ mười.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Gạch từ khoá, đặt tên X</span><span class="lz-d">Viết bằng lời: "X = thời gian / độ dài / số … ". Biết X đo hay đếm gì thì mới biết nó thuộc họ nào.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chọn họ + viết tham số</span><span class="lz-d">Đều (a, b) · chuẩn (μ, σ) · mũ (λ = 1 / trung bình) · hay f(x) cho sẵn. Ghi cả ĐƠN VỊ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đổi câu hỏi thành diện tích</span><span class="lz-d">"more than" → phần đuôi phải; "between" → hiệu hai CDF; "above what value" → tính NGƯỢC.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chuẩn hoá hoặc thay vào F(x)</span><span class="lz-d">Chuẩn: Z = (X − μ)/σ rồi tra Φ. Mũ: e<sup>−λx</sup>. Đều: tỉ lệ độ dài. Rời rạc xấp xỉ: ±0.5.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Kiểm độ lớn, rồi chạy Python</span><span class="lz-d">Xác suất trong [0, 1]? Phần đuôi hợp lý? Phương sai không âm? Số khớp Python mới yên tâm.</span></div>
</div>

<h3>Từ khoá tiếng Anh trong đề — gặp là biết dạng bài</h3>
<p>Đề thi MAS291 viết bằng tiếng Anh. Học thuộc hai cột đầu của bảng này là bạn đã nhận ra một nửa dạng bài chương 4.</p>
<table><thead><tr><th>Từ khoá trong đề</th><th>Nghĩa tiếng Việt</th><th>Báo hiệu điều gì</th></tr></thead><tbody>
<tr><td>probability density function (PDF)</td><td>hàm mật độ xác suất</td><td>f(x) ≥ 0 và diện tích dưới đồ thị bằng 1; xác suất = diện tích, KHÔNG phải chiều cao</td></tr>
<tr><td>cumulative distribution function (CDF)</td><td>hàm phân phối tích luỹ</td><td>F(x) = P(X ≤ x); đạo hàm của nó là f(x); P(a &lt; X &lt; b) = F(b) − F(a)</td></tr>
<tr><td>uniformly distributed over the interval</td><td>phân phối đều trên đoạn</td><td>mật độ phẳng 1/(b − a); xác suất = tỉ lệ độ dài</td></tr>
<tr><td>normally distributed with mean … and standard deviation …</td><td>chuẩn với trung bình … và ĐỘ LỆCH CHUẨN …</td><td>σ là số cho sẵn; nếu đề cho "variance" (phương sai) thì phải lấy căn bậc hai</td></tr>
<tr><td>at least / at most / more than / less than</td><td>ít nhất / nhiều nhất / nhiều hơn / ít hơn</td><td>với biến liên tục: "at least" và "more than" cho cùng một đáp số; với xấp xỉ chuẩn của biến đếm thì KHÁC nhau (hiệu chỉnh ±0.5)</td></tr>
<tr><td>between … and …</td><td>giữa … và …</td><td>Φ(z<sub>b</sub>) − Φ(z<sub>a</sub>) (chuẩn) hoặc e<sup>−λa</sup> − e<sup>−λb</sup> (mũ)</td></tr>
<tr><td>above what value do 5% fall / the 90th percentile</td><td>trên giá trị nào thì còn 5% / phân vị thứ 90</td><td>tính NGƯỢC: biết xác suất, tìm x (Φ<sup>−1</sup>, hoặc giải e<sup>−λx</sup> = 0.10)</td></tr>
<tr><td>use the normal distribution to approximate</td><td>dùng phân phối chuẩn để xấp xỉ</td><td>biến nhị thức/Poisson: kiểm np &gt; 5 và n(1 − p) &gt; 5 (hoặc λ &gt; 5), rồi hiệu chỉnh liên tục</td></tr>
<tr><td>exponentially distributed with a mean of …</td><td>phân phối mũ với trung bình …</td><td>λ = 1/trung bình — đừng điền thẳng trung bình vào λ</td></tr>
<tr><td>given that … / has already waited</td><td>biết rằng … / đã chờ được</td><td>xác suất có điều kiện; với phân phối mũ dùng tính không nhớ</td></tr>
</tbody></table>

<h3>Cây chọn mô hình cho cả chương 4</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đề cho sẵn công thức f(x) hoặc F(x)?</div><div class="lz-nsub">Kiểm f ≥ 0, tích phân = 1 để tìm hằng số c; diện tích = xác suất; μ = ∫ x f(x) dx. Xem <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-4-pdf-cdf-lien-tuc">bài 4.4</a> và <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-5-ky-vong-lien-tuc">bài 4.5</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">"Mọi giá trị trong [a, b] ngang nhau" → đều liên tục</div><div class="lz-nsub">Mật độ phẳng, xác suất = tỉ lệ độ dài. Xem <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-6-deu-lien-tuc">bài 4.6</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Hình chuông đối xứng, cho μ và σ → chuẩn</div><div class="lz-nsub">Chuẩn hoá Z rồi tra Φ; tính ngược cho phân vị. Xem <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-7-chuan-di-sau">bài 4.7</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Biến ĐẾM (nhị thức / Poisson) với n hoặc λ lớn → xấp xỉ chuẩn</div><div class="lz-nsub">Điều kiện np &gt; 5, n(1 − p) &gt; 5 hoặc λ &gt; 5; luôn hiệu chỉnh ±0.5. Xem <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-8-xap-xi-chuan-di-sau">bài 4.8</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Thời gian chờ sự kiện ngẫu nhiên kế tiếp, cho trung bình → mũ</div><div class="lz-nsub">λ = 1/trung bình; P(X &gt; x) = e<sup>−λx</sup>; không nhớ. Xem <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-9-phan-phoi-mu">bài 4.9</a>.</div></div></div>
</div>

<h3>Bảng công thức cả chương — mỗi công thức kèm điều kiện dùng</h3>
<div class="kv-grid">
<div class="kv"><span class="k">∫ (đọc: "tích phân")</span><span class="v">cộng diện tích dưới đồ thị, từ cận dưới đến cận trên — là "Σ" của biến liên tục</span></div>
<div class="kv"><span class="k">Φ(z) (đọc: "phi của z")</span><span class="v">P(Z ≤ z) với Z chuẩn tắc; bảng Montgomery cho đúng giá trị này</span></div>
<div class="kv"><span class="k">μ, σ (đọc: "muy", "xích-ma nhỏ")</span><span class="v">trung bình và độ lệch chuẩn; σ² là phương sai</span></div>
<div class="kv"><span class="k">λ (đọc: "lam-đa")</span><span class="v">tốc độ sự kiện, đơn vị "1/thời gian"; với phân phối mũ λ = 1/trung bình</span></div>
<div class="kv"><span class="k">X ~ N(μ, σ²) (đọc: "X có phân phối chuẩn")</span><span class="v">dấu ~ nghĩa là "có phân phối"; Montgomery viết SỐ THỨ HAI LÀ PHƯƠNG SAI σ²</span></div>
</div>
<div class="formula"><span class="lbl">PDF, CDF, kỳ vọng, phương sai (Montgomery 4.2–4.4)</span>f(x) ≥ 0 và ∫ f(x) dx = 1 (từ −∞ đến +∞)<br>F(x) = P(X ≤ x) = ∫ f(u) du (từ −∞ đến x) · f(x) = F′(x)<br>P(a &lt; X &lt; b) = F(b) − F(a) · P(X = a) = 0<br>μ = ∫ x·f(x) dx · V(X) = ∫ x²·f(x) dx − μ² · σ = √V(X)<br>E(aX + b) = aμ + b · V(aX + b) = a²·V(X)</div>
<div class="formula"><span class="lbl">Đều liên tục trên [a, b] (4.5)</span>f(x) = 1/(b − a) · P(c &lt; X &lt; d) = (d − c)/(b − a) (c, d trong [a, b])<br>μ = (a + b)/2 · σ² = (b − a)²/12</div>
<div class="formula"><span class="lbl">Chuẩn (4.6): chuẩn hoá và tính ngược</span>Z = (X − μ)/σ · P(X ≤ x) = Φ((x − μ)/σ) · P(a &lt; X &lt; b) = Φ(z<sub>b</sub>) − Φ(z<sub>a</sub>)<br>Tính ngược: x = μ + z·σ, với z tra từ xác suất đã cho (z<sub>0.05</sub> = 1.645, z<sub>0.025</sub> = 1.96)</div>
<div class="formula"><span class="lbl">Xấp xỉ chuẩn (4.7) — chỉ khi thoả điều kiện</span>Nhị thức: Z = (X − np)/√(np(1 − p)) khi np &gt; 5 và n(1 − p) &gt; 5<br>Poisson: Z = (X − λ)/√λ khi λ &gt; 5<br>Hiệu chỉnh liên tục: P(X ≤ k) ≈ Φ((k + 0.5 − μ)/σ) · P(X ≥ k) ≈ 1 − Φ((k − 0.5 − μ)/σ)</div>
<div class="formula"><span class="lbl">Mũ (4.8)</span>f(x) = λe<sup>−λx</sup> · F(x) = 1 − e<sup>−λx</sup> (x ≥ 0) · P(X &gt; x) = e<sup>−λx</sup><br>μ = 1/λ · σ² = 1/λ² · P(X &gt; s + t | X &gt; s) = P(X &gt; t) (không nhớ)</div>
<p>Bảng chuyển dấu cho hiệu chỉnh liên tục (X là biến đếm nguyên, k là số nguyên): P(X ≤ k) → dùng k + 0.5 · P(X &lt; k) → k − 0.5 · P(X ≥ k) → k − 0.5 · P(X &gt; k) → k + 0.5 · P(a ≤ X ≤ b) → từ a − 0.5 đến b + 0.5 · P(X = k) → từ k − 0.5 đến k + 0.5.</p>

<h3>1. Bản đồ: bài tập nào luyện mục nào</h3>
<table><thead><tr><th>Bài</th><th>Chủ đề</th><th>Montgomery</th><th>Bài dạy trên web</th></tr></thead><tbody>
<tr><td>1</td><td>Tìm c, CDF, xác suất, trung vị; từ CDF suy PDF</td><td>4.1–4.3</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-4-pdf-cdf-lien-tuc">4.4</a></td></tr>
<tr><td>2</td><td>Kỳ vọng, phương sai, E(h(X)), đổi tuyến tính</td><td>4.4</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-5-ky-vong-lien-tuc">4.5</a></td></tr>
<tr><td>3</td><td>Đều liên tục, xác suất có điều kiện, phân vị</td><td>4.5</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-6-deu-lien-tuc">4.6</a></td></tr>
<tr><td>4</td><td>Chuẩn: chuẩn hoá, khoảng, tính ngược μ và σ</td><td>4.6</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-7-chuan-di-sau">4.7</a></td></tr>
<tr><td>5</td><td>Xấp xỉ chuẩn cho nhị thức và Poisson</td><td>4.7</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-8-xap-xi-chuan-di-sau">4.8</a></td></tr>
<tr><td>6</td><td>Mũ: đuôi, khoảng, phân vị, không nhớ</td><td>4.8</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-9-phan-phoi-mu">4.9</a></td></tr>
<tr><td>7</td><td>Tổng hợp: Poisson ↔ mũ ↔ xấp xỉ chuẩn cùng một hệ thống</td><td>3.8, 4.7, 4.8</td><td>3.8, 4.8, 4.9</td></tr>
<tr><td>8</td><td>Đề tiếng Anh dài: chuẩn + xấp xỉ + phân vị + mũ</td><td>4.6–4.8</td><td>4.7, 4.8, 4.9</td></tr>
</tbody></table>

<h3>2. Mã khởi đầu: bộ đồ nghề dùng cho mọi bài</h3>
<p>Lưu thành <code>khoi_dau.py</code> rồi chạy (<code>python3 khoi_dau.py</code> trên Mac, <code>py khoi_dau.py</code> trên Windows). Chỉ dùng thư viện chuẩn: <code>statistics.NormalDist</code> cho phân phối chuẩn, <code>math.exp</code> cho phân phối mũ, và hàm <code>simpson</code> tự viết để lấy tích phân số (chính xác tuyệt đối với đa thức bậc ≤ 3, rất gần với các hàm trơn khác) — dùng để kiểm lại tích phân tính tay.</p>
<pre><code class="language-python">from math import exp, sqrt
from statistics import NormalDist

# Starter toolkit for every chapter-4 exercise
def simpson(f, a, b, n=2000):
    # numerical integral, n must be even
    h = (b - a) / n
    s = f(a) + f(b)
    for i in range(1, n):
        s += (4 if i % 2 else 2) * f(a + i * h)
    return s * h / 3

def phi(z):
    # Phi(z) = P(Z &lt;= z), the standard normal CDF (Montgomery table)
    return NormalDist().cdf(z)

def norm_p(x, mu, sigma):
    return NormalDist(mu, sigma).cdf(x)

def exp_cdf(x, lam):
    return 1 - exp(-lam * x) if x &gt; 0 else 0.0

def unif_cdf(x, a, b):
    return 0.0 if x &lt; a else 1.0 if x &gt; b else (x - a) / (b - a)

# Self-test of the toolkit
print("integral of (2x+1)/6 over [0, 2] =", round(simpson(lambda x: (2 * x + 1) / 6, 0, 2), 4))
print("Phi(1.96) =", round(phi(1.96), 4), "  Phi(-1.2) =", round(phi(-1.2), 4))
print("P(N(180, 25) &gt; 220) =", round(1 - norm_p(220, 180, 25), 4))
print("exponential mean 12: P(T &gt; 20) =", round(1 - exp_cdf(20, 1 / 12), 4))
print("uniform(100, 500): P(X &lt;= 200) =", round(unif_cdf(200, 100, 500), 4))</code></pre>
<div class="out">integral of (2x+1)/6 over [0, 2] = 1.0
Phi(1.96) = 0.975   Phi(-1.2) = 0.1151
P(N(180, 25) &gt; 220) = 0.0548
exponential mean 12: P(T &gt; 20) = 0.1889
uniform(100, 500): P(X &lt;= 200) = 0.25</div>
<p>Dòng đầu cho 1.0: hàm (2x + 1)/6 trên [0, 2] có diện tích dưới đồ thị đúng bằng 1, nên nó là một mật độ hợp lệ — bạn sẽ gặp lại nó ở Bài 1.</p>

<h3>3. Tám bài tập</h3>
<p>Làm tay trên giấy TRƯỚC, mỗi bước một dòng, viết rõ X đo gì và họ phân phối nào; chỉ sau đó mới mở phần lời giải. Mọi số trong đề là số đặt ra cho bài tập; số gắn với cuongthai.com (nếu có) là số giả định. Đáp số làm tròn 4 chữ số thập phân như đề thi.</p>

<h3>Bài 1 — PDF, CDF, tìm hằng số c, trung vị (Montgomery 4.1–4.3 · xem bài 4.4)</h3>
<p>Gọi X là thời gian (giây) để một truy vấn nhỏ chạy xong, có mật độ f(x) = c·(2x + 1) với 0 ≤ x ≤ 2 và f(x) = 0 ở ngoài đoạn đó.</p>
<ul><li>(a) Tìm hằng số c để f là hàm mật độ hợp lệ.</li><li>(b) Tìm CDF F(x) và tính F(0.5), F(1), F(1.5).</li><li>(c) Tính P(X &gt; 1), P(0.5 &lt; X &lt; 1.5) và P(X = 1).</li><li>(d) Tìm trung vị m (giá trị có P(X ≤ m) = 0.5).</li><li>(e) Biến Y có CDF: F(y) = 0 khi y &lt; 0; F(y) = y³/27 khi 0 ≤ y ≤ 3; F(y) = 1 khi y &gt; 3. Tìm mật độ của Y rồi tính P(1 &lt; Y &lt; 2) và P(Y &gt; 2).</li></ul>
<p><strong>Gợi ý bậc 1:</strong> diện tích toàn phần bằng 1 cho một phương trình một ẩn c — tích phân của 2x + 1 là x² + x. <strong>Bậc 2:</strong> F(x) là diện tích từ 0 đến x; với biến liên tục dấu &lt; hay ≤ không còn quan trọng. <strong>Bậc 3:</strong> trung vị giải F(m) = 0.5 — ra phương trình bậc hai, lấy nghiệm nằm trong [0, 2]; câu (e): f(y) = F′(y).</p>

<h3>Bài 2 — Kỳ vọng, phương sai, E(h(X)) (Montgomery 4.4 · xem bài 4.5)</h3>
<p>Dùng biến Y ở Bài 1(e) — thời gian (giây) một dịch vụ phản hồi, mật độ f(y) = y²/9 với 0 ≤ y ≤ 3.</p>
<ul><li>(a) Tính μ = E(Y), E(Y²), V(Y) và σ.</li><li>(b) Chi phí tính toán C = 100 + 40Y (đơn vị đặt ra cho bài tập). Tính E(C), V(C), σ<sub>C</sub>.</li><li>(c) Tính E(1/Y) và so với 1/μ. Hai số có bằng nhau không?</li><li>(d) Tính P(Y &gt; μ). Có phải đúng một nửa không?</li></ul>
<p><strong>Gợi ý bậc 1:</strong> μ = ∫ y·f(y) dy; V(Y) = E(Y²) − μ². <strong>Bậc 2:</strong> V(aY + b) = a²V(Y) — hằng số 100 không đổi độ phân tán. <strong>Bậc 3 (câu c):</strong> E(h(Y)) = ∫ h(y)·f(y) dy, KHÔNG phải h(E(Y)); câu (d) dùng F(y) = y³/27.</p>

<h3>Bài 3 — Phân phối đều liên tục (Montgomery 4.5 · xem bài 4.6)</h3>
<p>Một client chờ ngẫu nhiên (jitter) trước khi thử lại một request; thời gian chờ X (mili-giây) phân phối đều trên đoạn từ 100 đến 500.</p>
<ul><li>(a) Viết f(x).</li><li>(b) Tính P(200 &lt; X &lt; 350).</li><li>(c) Tính μ, σ² và σ.</li><li>(d) Biết client đã chờ quá 200 ms, tính xác suất nó chờ quá 400 ms: P(X &gt; 400 | X &gt; 200).</li><li>(e) Tìm x sao cho P(X &gt; x) = 0.10.</li><li>(f) Tính P(μ − σ &lt; X &lt; μ + σ) và so với con số 0.6827 của phân phối chuẩn.</li></ul>
<p><strong>Gợi ý bậc 1:</strong> mật độ phẳng nên xác suất = độ dài đoạn quan tâm chia cho độ dài cả đoạn (b − a). <strong>Bậc 2:</strong> (d) là xác suất có điều kiện — không gian mẫu thu về đoạn từ 200 đến 500. <strong>Bậc 3:</strong> (e) phần đuôi 10% dài 0.10 × 400 = 40, tính từ đầu mút phải.</p>

<h3>Bài 4 — Phân phối chuẩn: chuẩn hoá, khoảng, tính ngược (Montgomery 4.6 · xem bài 4.7)</h3>
<p>Thời gian phản hồi T (ms) của một API xấp xỉ chuẩn với trung bình 180 và độ lệch chuẩn 25 (số giả định).</p>
<ul><li>(a) Tính P(T &gt; 220).</li><li>(b) Tính P(150 &lt; T &lt; 200) (tra bảng Φ).</li><li>(c) Tìm p95 — giá trị mà 95% request nhanh hơn nó (dùng z<sub>0.05</sub> = 1.645).</li><li>(d) Giữ σ = 25, trung bình μ phải bằng bao nhiêu để P(T &gt; 200) = 0.05?</li><li>(e) Giữ μ = 180, độ lệch chuẩn σ phải bằng bao nhiêu để P(T &lt; 150) = 0.10?</li><li>(f) Tính tỉ lệ nằm trong μ ± 1σ, μ ± 2σ, μ ± 3σ.</li></ul>
<p><strong>Gợi ý bậc 1:</strong> luôn chuẩn hoá z = (x − μ)/σ rồi mới tra bảng. <strong>Bậc 2:</strong> "P(T &gt; a)" = 1 − Φ(z). <strong>Bậc 3 (câu d, e):</strong> tính NGƯỢC — z cho trước từ xác suất, rồi giải μ = x − zσ hoặc σ = (x − μ)/z (chú ý z âm cho phần đuôi trái).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — N(180, 25) nghĩa là độ lệch chuẩn hay phương sai?</strong> Montgomery viết X ~ N(μ, σ²): số thứ hai là PHƯƠNG SAI. Nhưng đề thi bằng chữ thường nói rõ "standard deviation = 25". Gặp "variance = 25" thì σ = √25 = 5, không phải 25. Tự hỏi mỗi lần: số này là σ hay σ²?</p></div>

<h3>Bài 5 — Xấp xỉ chuẩn cho nhị thức và Poisson (Montgomery 4.7 · xem bài 4.8)</h3>
<p>Một trang đăng ký bản tin có 300 người truy cập độc lập; mỗi người đăng ký với xác suất 0.35 (số giả định). Gọi X là số người đăng ký.</p>
<ul><li>(a) Kiểm điều kiện xấp xỉ chuẩn; tính μ và σ của X.</li><li>(b) Dùng xấp xỉ chuẩn tính P(X ≥ 120); so với đáp số chính xác và với bản KHÔNG hiệu chỉnh.</li><li>(c) Tính P(X ≤ 100) bằng xấp xỉ chuẩn.</li><li>(d) Tính P(95 ≤ X ≤ 110) ("<em>between 95 and 110 inclusive</em>").</li><li>(e) Số lượt tải mỗi giờ của một tệp là Poisson với trung bình 36. Dùng xấp xỉ chuẩn tính P(X ≤ 30).</li><li>(f) Với n = 50, p = 0.05, có được dùng xấp xỉ chuẩn không? Vì sao?</li></ul>
<p><strong>Gợi ý bậc 1:</strong> μ = np, σ = √(np(1 − p)); điều kiện np &gt; 5 và n(1 − p) &gt; 5. <strong>Bậc 2:</strong> "P(X ≥ 120)" → dùng 119.5; "P(X ≤ 100)" → dùng 100.5. <strong>Bậc 3:</strong> (d) kể cả hai đầu → cận từ 94.5 đến 110.5; (e) Poisson có σ = √λ.</p>

<h3>Bài 6 — Phân phối mũ (Montgomery 4.8 · xem bài 4.9)</h3>
<p>Thời gian T (phút) giữa hai lần đăng nhập sai liên tiếp trên một hệ thống có phân phối mũ với trung bình 12 phút (số giả định).</p>
<ul><li>(a) Tính λ (kèm đơn vị) và P(T &gt; 20).</li><li>(b) Tính P(5 &lt; T &lt; 15).</li><li>(c) Tính P(T ≤ 3).</li><li>(d) Biết đã 10 phút không có lần sai nào, tính P(T &gt; 25 | T &gt; 10).</li><li>(e) Tìm phân vị thứ 90: giá trị t sao cho P(T ≤ t) = 0.90.</li><li>(f) Số lần đăng nhập sai trong 1 giờ là Poisson với λ = 5. Tính P(không lần nào trong 1 giờ) và so với P(T &gt; 60).</li><li>(g) So sánh trung bình và độ lệch chuẩn của T.</li></ul>
<p><strong>Gợi ý bậc 1:</strong> trung bình 12 phút → λ = 1/12 mỗi phút. <strong>Bậc 2:</strong> P(T &gt; x) = e<sup>−λx</sup>; "between" là hiệu hai đuôi. <strong>Bậc 3:</strong> (d) tính không nhớ — thời gian đã chờ biến mất khỏi công thức; (e) giải e<sup>−λt</sup> = 0.10 bằng logarit tự nhiên.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — điền thẳng "mean = 12" vào λ.</strong> Với phân phối mũ, trung bình = 1/λ nên λ = 1/12 ≈ 0.0833. Điền λ = 12 sẽ cho e<sup>−240</sup> ở câu (a) — con số nhỏ phi lý, bạn phải nhận ra ngay bằng bước kiểm độ lớn: chờ 20 phút khi trung bình là 12 phút không thể gần như không bao giờ xảy ra.</p></div>

<h3>Bài 7 — Tổng hợp: một hệ thống, ba cách nhìn (Montgomery 3.8, 4.7, 4.8 — bài tổng hợp)</h3>
<p>Một máy chủ nhận request theo quá trình Poisson, trung bình 6 request mỗi phút (số giả định).</p>
<ul><li>(a) Khoảng thời gian T (giây) giữa hai request liên tiếp có họ phân phối nào? Tính P(T &gt; 30).</li><li>(b) Gọi N là số request trong 30 giây. Họ phân phối nào? Tính P(N = 0) và so với (a).</li><li>(c) Gọi M là số request trong 10 phút. Dùng xấp xỉ chuẩn tính P(M &gt; 70); so với đáp số chính xác của Poisson.</li><li>(d) Tính P(T &lt; 5).</li><li>(e) Tính trung bình và độ lệch chuẩn của M.</li></ul>
<p><strong>Gợi ý bậc 1:</strong> 6 request mỗi phút = 0.1 request mỗi giây; khoảng giữa hai request là mũ, số request trong một khoảng là Poisson. <strong>Bậc 2:</strong> "không có request nào trong 30 giây" và "khoảng chờ lớn hơn 30 giây" là CÙNG một biến cố. <strong>Bậc 3:</strong> (c) λ = 60 &gt; 5; "M &gt; 70" nghĩa là M ≥ 71 nên dùng 70.5.</p>

<h3>Bài 8 — Đề tiếng Anh dài, tổng hợp (Montgomery 4.6–4.8 · xem bài 4.7, 4.8, 4.9)</h3>
<p><em>An online store promises delivery within 60 hours. The delivery time D (in hours) is normally distributed with a mean of 48 hours and a standard deviation of 6 hours. (a) Find the probability that a randomly chosen order is late, that is, D &gt; 60. (b) The store ships 400 independent orders in one day. Using the probability from part (a) rounded to four decimal places, use the normal approximation to the binomial distribution to find the probability that at least 15 orders are late. (c) The store wants to advertise a delivery time such that only 5% of orders take longer than it. What time should it advertise? (d) Customer complaints arrive at random; the time between complaints is exponentially distributed with a mean of 3 hours. Given that no complaint has arrived in the last 2 hours, find the probability that the next complaint arrives within the next hour.</em></p>
<p><strong>Gợi ý bậc 1:</strong> gạch từ khoá — "normally distributed" (chuẩn, σ = 6 là độ lệch chuẩn), "normal approximation to the binomial" (n = 400 và p từ câu a), "only 5% … longer" (phân vị 95%), "exponentially distributed … mean of 3 hours … given that" (mũ, không nhớ). <strong>Bậc 2:</strong> kết quả câu (a) là p của câu (b). <strong>Bậc 3:</strong> kiểm np trước khi xấp xỉ; câu (d) đáp số không phụ thuộc vào "2 hours".</p>

<h3>4. Chấm điểm: phần làm ở nhà + phần trình bày trên lớp (tổng 10 điểm)</h3>
<p>Theo syllabus, mỗi Assignment có phần làm ở nhà (không quá 50% điểm) và phần trên lớp (ít nhất 50%: thuyết trình, bài viết hoặc giải bài trước giảng viên). Rubric dưới đây dùng để tự chấm trước khi nộp, rồi dùng lại cho buổi trình bày.</p>
<table><thead><tr><th>Phần</th><th>Tiêu chí</th><th>Điểm</th></tr></thead><tbody>
<tr><td>Ở nhà (5.0)</td><td>Đáp số đúng của 8 bài (mỗi bài 0.375)</td><td>3.0</td></tr>
<tr><td>Ở nhà</td><td>Ghi X đo gì, họ phân phối và tham số (kèm đơn vị) trước khi thay số — mỗi bài</td><td>1.0</td></tr>
<tr><td>Ở nhà</td><td>Tự kiểm bằng Python: đáp số khớp, có dòng in nhãn rõ ràng</td><td>0.5</td></tr>
<tr><td>Ở nhà</td><td>Gạch từ khoá tiếng Anh ở Bài 8 và nêu dạng của từng câu</td><td>0.5</td></tr>
<tr><td>Trên lớp (5.0)</td><td>Giải thích trước lớp một bài do giảng viên chọn: vì sao chọn họ phân phối đó</td><td>2.0</td></tr>
<tr><td>Trên lớp</td><td>Trả lời câu "nếu… thì sao" (đổi μ, σ, λ hoặc n, kết quả đổi thế nào)</td><td>1.5</td></tr>
<tr><td>Trên lớp</td><td>Chỉ ra một bẫy trong bài mình làm và cách tránh</td><td>1.0</td></tr>
<tr><td>Trên lớp</td><td>Trình bày mạch lạc, đúng thời gian, có kiểm độ lớn của đáp số</td><td>0.5</td></tr>
</tbody></table>

<h3>🛠 Mốc dự án 3 — gắn mô hình liên tục vào dữ liệu đo của bạn</h3>
<p class="note-ct">Mốc này áp vào đề tài <em>Computer Project</em> bạn đã đăng ký ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d0-3-bat-dau-tai-day">bài 0.3</a> và đã làm Mốc 1, Mốc 2 ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-9-lab">bài 2.9</a> và <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-9-lab">bài 3.9</a> (sổ tay trọn gói ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d11-2-computer-project-a-z">bài A.2</a>). Đề tài mẫu bên dưới cố ý KHÔNG nằm trong sáu đề tài gợi ý: nó chỉ cho thấy các động tác, không phải đáp án của bạn; dữ liệu của nó là dữ liệu <strong>mô phỏng</strong> (random.seed cố định) chỉ để minh hoạ.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chọn biến liên tục</span><span class="lz-d">Một biến ĐO (thời gian, giá, điểm, kWh…), ≥ 60 quan sát, có đơn vị.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tóm tắt + biểu đồ chữ</span><span class="lz-d">n, x̄, s (chia n − 1), trung vị, nhỏ nhất, lớn nhất; histogram ≥ 6 cột bằng ký tự.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chọn mô hình, kiểm giả định</span><span class="lz-d">Chuẩn (đối xứng? 68–95–99.7?), mũ (s ≈ x̄?), đều (phẳng?). Viết giả định nào đáng ngờ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Quan sát vs mô hình</span><span class="lz-d">Ba xác suất nghiệp vụ và một phân vị: tần suất đếm trực tiếp cạnh giá trị mô hình.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Viết kết luận + hạn chế</span><span class="lz-d">docs/moc-3.md: mô hình khớp ở đâu, lệch ở đâu, vì sao.</span></div>
</div>
<h3>✅ Yêu cầu bắt buộc</h3>
<ol>
<li>Chọn MỘT biến liên tục X từ dữ liệu (kế thừa Mốc 1, 2), ≥ 60 quan sát; ghi rõ X đo gì và đơn vị.</li>
<li>Tính n, x̄, s (độ lệch chuẩn mẫu, chia n − 1), trung vị, giá trị nhỏ nhất và lớn nhất; vẽ histogram ≥ 6 cột bằng ký tự (<code>"#" * đếm</code>).</li>
<li>Chọn MỘT họ mô hình (chuẩn, mũ hoặc đều) với tham số ước lượng từ dữ liệu (μ = x̄, σ = s; hoặc λ = 1/x̄; hoặc a, b = min, max); viết ra các giả định của họ đó và nói giả định nào có thể sai với dữ liệu của bạn.</li>
<li>Kiểm mô hình bằng ít nhất một phép thử định lượng: với chuẩn — tỉ lệ nằm trong x̄ ± 1s, 2s, 3s so với 0.6827, 0.9545, 0.9973; với mũ — tỉ số s/x̄ có gần 1 không và kiểm tính không nhớ P(X &gt; 2a | X &gt; a) so với P(X &gt; a); với đều — các cột histogram có xấp xỉ bằng nhau không.</li>
<li>Tính ba xác suất nghiệp vụ (một phần đuôi "more than", một khoảng "between", một "less than") bằng mô hình và bằng tần suất đếm trực tiếp; kèm MỘT phân vị (vd p90) từ mô hình và từ dữ liệu.</li>
<li><code>docs/moc-3.md</code> (1 trang): mô hình đã chọn và vì sao, bảng quan sát–mô hình, và <em>một chỗ mô hình lệch</em> cùng giải thích (vd dữ liệu lệch phải nên mô hình chuẩn cho xác suất dương ở giá trị âm).</li>
</ol>
<h3>⭐ Mở rộng (tuỳ chọn)</h3>
<ul><li>Nếu có biến đếm trong dữ liệu (n lớn), dùng xấp xỉ chuẩn có hiệu chỉnh liên tục và so với đáp số chính xác của Mốc 2; hoặc thử hai mô hình cho cùng một biến và nói mô hình nào khớp hơn, vì sao.</li></ul>
<h3>🧭 Mốc này nghĩa là gì với từng đề tài gợi ý</h3>
<table><thead><tr><th>Đề tài</th><th>Biến liên tục / mô hình gợi ý</th><th>Xác suất nghiệp vụ gợi ý</th></tr></thead><tbody>
<tr><td>Thời gian phản hồi API</td><td>Thời gian phản hồi (ms) thường lệch phải — thử chuẩn và thấy nó lệch ở đâu; khoảng cách giữa hai request: mũ</td><td>P(phản hồi &gt; 300 ms); p95 của mô hình so với p95 đếm từ dữ liệu</td></tr>
<tr><td>Điểm thi một lớp</td><td>Điểm: chuẩn (kiểm 68–95–99.7)</td><td>P(điểm &lt; 5); P(từ 6.5 đến 8); điểm tối thiểu của top 10%</td></tr>
<tr><td>Giá phòng trọ / giá vé</td><td>Giá (nghìn đồng): thường lệch phải, thử chuẩn rồi bàn vì sao khớp kém</td><td>P(giá &gt; ngưỡng ngân sách); P(giữa hai mức)</td></tr>
<tr><td>Lượt xem video</td><td>Lượt xem rất lệch phải: thử mũ và nhận xét độ khớp</td><td>P(vượt ngưỡng nổi bật); phân vị thứ 90</td></tr>
<tr><td>Điện ký túc xá</td><td>kWh mỗi tháng của phòng: chuẩn</td><td>P(vượt định mức); P(giữa hai mức); mức mà 5% phòng vượt</td></tr>
<tr><td>Thời gian chờ xe buýt</td><td>Chờ khi đến ngẫu nhiên (lịch cố định): đều; khoảng giữa hai xe nếu xe đến ngẫu nhiên: mũ</td><td>P(chờ &gt; 10 phút); P(chờ giữa 3 và 8 phút)</td></tr>
<tr><td>Đề tài tự chọn</td><td>Một biến đo liên tục có đơn vị; nếu không hợp, ghi vào README phần nào luyện kỹ năng tương đương</td><td>Ba xác suất "more than / between / less than" và một phân vị</td></tr>
</tbody></table>
<h3>▶️ Ví dụ chạy được — đề tài mẫu "Giao đơn của một quán trà sữa gần trường" (dữ liệu mô phỏng)</h3>
<p>Hai biến: D = thời gian giao đơn (phút), G = khoảng cách (phút) giữa hai đơn liên tiếp, mỗi biến 90 quan sát. Chương trình mô phỏng dữ liệu (điều bạn KHÔNG biết với dữ liệu thật) rồi làm đúng các bước ở trên; cuối cùng thêm một bộ dữ liệu lệch phải để cho thấy mô hình chuẩn hỏng trông như thế nào. Output dán nguyên từ lần chạy thật.</p>
<pre><code class="language-python">import random
from math import exp, log, sqrt
from statistics import NormalDist, mean, median, stdev, quantiles

random.seed(2933)
# SIMULATED data (you will NOT know the true model with real data)
# D = delivery time in minutes of a milk-tea shop near campus, 90 orders
D = [round(random.gauss(25, 4), 1) for _ in range(90)]
# G = gap in minutes between two consecutive orders, 90 gaps
G = [round(random.expovariate(1 / 6), 1) for _ in range(90)]

print("--- Variable D: delivery time (minutes) ---")
xb, s = mean(D), stdev(D)
print("n =", len(D), " mean =", round(xb, 3), " sd =", round(s, 3), " median =", median(D), " min =", min(D), " max =", max(D))
a = 14
while a &lt; 38:
    c = sum(1 for v in D if a &lt;= v &lt; a + 3)
    print(f"[{a:&gt;2}, {a + 3:&gt;2}) {c:&gt;3} " + "#" * c)
    a += 3

# 68-95-99.7 check against the normal model
for k, target in ((1, 0.6827), (2, 0.9545), (3, 0.9973)):
    inside = sum(1 for v in D if abs(v - xb) &lt;= k * s) / len(D)
    print(f"within {k} sd: observed {inside:.4f}   normal says {target:.4f}")

M = NormalDist(xb, s)
emp30 = sum(1 for v in D if v &gt; 30) / len(D)
print("P(D &gt; 30): empirical =", round(emp30, 4), " model =", round(1 - M.cdf(30), 4))
print("90th percentile: empirical =", round(quantiles(D, n=10)[8], 2), " model =", round(M.inv_cdf(0.90), 2))

print("--- Variable G: gap between orders (minutes) ---")
gb, gs = mean(G), stdev(G)
print("n =", len(G), " mean =", round(gb, 3), " sd =", round(gs, 3), " sd/mean =", round(gs / gb, 3), " (exponential: close to 1)")
lam = 1 / gb
emp10 = sum(1 for v in G if v &gt; 10) / len(G)
print("P(G &gt; 10): empirical =", round(emp10, 4), " model exp(-10/mean) =", round(exp(-lam * 10), 4))
g5 = [v for v in G if v &gt; 5]
print("memoryless check: P(G &gt; 5) =", round(len(g5) / len(G), 4), " P(G &gt; 10 | G &gt; 5) =", round(sum(1 for v in g5 if v &gt; 10) / len(g5), 4))

print("--- Counter-example: right-skewed data (rush-hour delivery, lognormal) ---")
R = [random.lognormvariate(3.0, 0.6) for _ in range(90)]
rb, rs = mean(R), stdev(R)
print("mean =", round(rb, 2), " sd =", round(rs, 2), " median =", round(median(R), 2), " max =", round(max(R), 2))
print("normal model says P(R &lt; 0) =", round(NormalDist(rb, rs).cdf(0), 4), "  -&gt; a negative time is impossible")
print("share above mean + 2 sd: observed", round(sum(1 for v in R if v &gt; rb + 2 * rs) / len(R), 4), " normal says 0.0228")</code></pre>
<div class="out">--- Variable D: delivery time (minutes) ---
n = 90  mean = 24.816  sd = 4.169  median = 24.9  min = 14.7  max = 35.8
[14, 17)   2 ##
[17, 20)   9 #########
[20, 23)  20 ####################
[23, 26)  25 #########################
[26, 29)  20 ####################
[29, 32)  11 ###########
[32, 35)   2 ##
[35, 38)   1 #
within 1 sd: observed 0.6778   normal says 0.6827
within 2 sd: observed 0.9556   normal says 0.9545
within 3 sd: observed 1.0000   normal says 0.9973
P(D &gt; 30): empirical = 0.1111  model = 0.1068
90th percentile: empirical = 30.37  model = 30.16
--- Variable G: gap between orders (minutes) ---
n = 90  mean = 5.551  sd = 5.377  sd/mean = 0.969  (exponential: close to 1)
P(G &gt; 10): empirical = 0.1778  model exp(-10/mean) = 0.1651
memoryless check: P(G &gt; 5) = 0.4444  P(G &gt; 10 | G &gt; 5) = 0.4
--- Counter-example: right-skewed data (rush-hour delivery, lognormal) ---
mean = 24.9  sd = 13.94  median = 22.39  max = 75.76
normal model says P(R &lt; 0) = 0.037   -&gt; a negative time is impossible
share above mean + 2 sd: observed 0.0444  normal says 0.0228</div>
<p><em>Lưu ý về dòng phân vị:</em> phân vị mẫu có vài cách tính, kết quả lệch nhẹ; Python (<code>statistics.quantiles</code>) mặc định phương pháp "exclusive" (tự đếm tay với cách nội suy khác sẽ ra khoảng 30.4–30.5, không nhất thiết đúng 30.37). Chỉ dùng để so với mô hình, không phải đáp án thi.</p>
<p>Đọc kết quả: với D, tỉ lệ trong ±1s, ±2s, ±3s là 0.6778 · 0.9556 · 1.0000 — sát 0.6827 · 0.9545 · 0.9973, histogram đối xứng quanh 25 phút, nên chuẩn là mô hình hợp lý; P(D &gt; 30) đếm được 0.1111 và mô hình cho 0.1068. Với G: s/x̄ = 0.969 gần 1, và P(G &gt; 10 | G &gt; 5) = 0.4 gần với P(G &gt; 5) = 0.4444 — đúng điều tính không nhớ dự đoán (hai số xấp xỉ nhau); cả hai dấu hiệu đều hợp với mô hình mũ. Với 90 quan sát các số này dao động vài phần trăm, đừng đòi khớp tuyệt đối. Với dữ liệu lệch phải thì ngược lại: trung vị 22.39 thấp hơn trung bình 24.9, mô hình chuẩn gán xác suất 0.037 cho thời gian ÂM, và tỉ lệ vượt x̄ + 2s là 0.0444 chứ không phải 0.0228 — kết luận: đừng dùng chuẩn cho biến này.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — ép mọi dữ liệu vào hình chuông.</strong> Thời gian, giá và lượt xem hầu như không bao giờ âm và hay có đuôi dài bên phải; chuẩn ép chúng đối xứng và cho xác suất dương ở giá trị phi lý. Luôn vẽ histogram trước, kiểm 68–95–99.7 sau, rồi mới tin mô hình — và nếu nó lệch, hãy viết điều đó vào báo cáo thay vì giấu đi: người chấm đánh giá cao việc nhận ra giới hạn của mô hình.</p></div>
<h3>📤 Nộp</h3>
<ul><li>tệp <code>docs/moc-3.md</code> (1 trang) và mã Python tạo ra các con số</li><li>ảnh chụp output gồm: tóm tắt, histogram chữ, bảng quan sát–mô hình</li></ul>
<div class="callout ok"><p><strong>🎯 Đạt khi</strong></p><ul><li>Có đủ n, x̄, s, trung vị và histogram ≥ 6 cột của biến bạn chọn.</li><li>Có ít nhất một phép kiểm định lượng của mô hình (68–95–99.7, hoặc s/x̄ và tính không nhớ, hoặc độ phẳng).</li><li>Ba xác suất nghiệp vụ và một phân vị được tính hai cách (mô hình và đếm) và đặt cạnh nhau.</li><li>Báo cáo nêu rõ một chỗ mô hình lệch và lý do.</li></ul></div>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Mỗi lời giải tính tay từng bước, rồi một chương trình Python kiểm lại bằng tích phân số hoặc hàm có sẵn. Chỗ nào tính tay làm tròn trung gian (tra bảng z hai chữ số) mà lệch chữ số cuối so với Python, bài sẽ nói rõ.</p>

<h3>Lời giải Bài 1</h3>
<p><strong>Nhận diện:</strong> cho sẵn f(x) với hằng số chưa biết → kiểm hàm mật độ (bài 4.4).</p>
<p><strong>(a)</strong> Diện tích toàn phần phải bằng 1: ∫ c(2x + 1) dx từ 0 đến 2 = c·[x² + x] từ 0 đến 2 = c·(4 + 2 − 0) = 6c. Cho 6c = 1 nên <strong>c = 1/6 ≈ 0.1667</strong>. (f ≥ 0 trên [0, 2] vì 2x + 1 &gt; 0.)</p>
<p><strong>(b)</strong> Với 0 ≤ x ≤ 2: F(x) = ∫ (2u + 1)/6 du từ 0 đến x = (x² + x)/6. Vậy F(x) = 0 khi x &lt; 0, F(x) = (x² + x)/6 khi 0 ≤ x ≤ 2, F(x) = 1 khi x &gt; 2. F(0.5) = (0.25 + 0.5)/6 = <strong>0.1250</strong>; F(1) = 2/6 = <strong>0.3333</strong>; F(1.5) = (2.25 + 1.5)/6 = <strong>0.6250</strong>.</p>
<p><strong>(c)</strong> P(X &gt; 1) = 1 − F(1) = 1 − 1/3 = <strong>0.6667</strong>. P(0.5 &lt; X &lt; 1.5) = F(1.5) − F(0.5) = 0.6250 − 0.1250 = <strong>0.5000</strong>. P(X = 1) = <strong>0</strong>: một điểm có diện tích bằng 0.</p>
<p><strong>(d)</strong> F(m) = 0.5 ⇔ (m² + m)/6 = 0.5 ⇔ m² + m − 3 = 0 ⇔ m = (−1 + √13)/2 (loại nghiệm âm). √13 ≈ 3.6056 nên <strong>m ≈ 1.3028</strong>. Trung vị lớn hơn 1 (điểm giữa của đoạn) vì mật độ tăng dần — phần khối lượng dồn về bên phải.</p>
<p><strong>(e)</strong> f(y) = F′(y) = 3y²/27 = <strong>y²/9</strong> với 0 ≤ y ≤ 3. P(1 &lt; Y &lt; 2) = F(2) − F(1) = 8/27 − 1/27 = 7/27 = <strong>0.2593</strong>. P(Y &gt; 2) = 1 − F(2) = 1 − 8/27 = 19/27 = <strong>0.7037</strong>.</p>
<pre><code class="language-python">from math import sqrt

def simpson(f, a, b, n=2000):
    h = (b - a) / n
    s = f(a) + f(b)
    for i in range(1, n):
        s += (4 if i % 2 else 2) * f(a + i * h)
    return s * h / 3

# (a) f(x) = c(2x + 1) on [0, 2]: find c from total area = 1
area = simpson(lambda x: 2 * x + 1, 0, 2)
c = 1 / area
print("(a) integral of (2x+1) over [0,2] =", round(area, 4), " c =", round(c, 4), " [1/6 = " + str(round(1 / 6, 4)) + "]")

f = lambda x: c * (2 * x + 1)
F = lambda x: (x * x + x) / 6          # CDF derived by hand
print("(b) F(2) =", round(F(2), 4), " F(1) =", round(F(1), 4), " F(0.5) =", round(F(0.5), 4), " F(1.5) =", round(F(1.5), 4))
print("(c) P(X &gt; 1) =", round(1 - F(1), 4), "  by Simpson:", round(simpson(f, 1, 2), 4))
print("    P(0.5 &lt; X &lt; 1.5) =", round(F(1.5) - F(0.5), 4), "  by Simpson:", round(simpson(f, 0.5, 1.5), 4))
print("    P(X = 1) = 0 (a single point has zero area)")
m = (-1 + sqrt(13)) / 2
print("(d) median m solves m^2 + m = 3: m =", round(m, 4), " check F(m) =", round(F(m), 4))

# (e) CDF F(y) = y^3 / 27 on [0, 3]  -&gt;  density and probabilities
G = lambda y: y ** 3 / 27
g = lambda y: y * y / 9                # derivative of G
print("(e) f(y) = y^2/9; integral over [0,3] =", round(simpson(g, 0, 3), 4))
print("    P(1 &lt; Y &lt; 2) = G(2) - G(1) =", round(G(2) - G(1), 4), " [7/27 = " + str(round(7 / 27, 4)) + "]")
print("    P(Y &gt; 2) = 1 - G(2) =", round(1 - G(2), 4))</code></pre>
<div class="out">(a) integral of (2x+1) over [0,2] = 6.0  c = 0.1667  [1/6 = 0.1667]
(b) F(2) = 1.0  F(1) = 0.3333  F(0.5) = 0.125  F(1.5) = 0.625
(c) P(X &gt; 1) = 0.6667   by Simpson: 0.6667
    P(0.5 &lt; X &lt; 1.5) = 0.5   by Simpson: 0.5
    P(X = 1) = 0 (a single point has zero area)
(d) median m solves m^2 + m = 3: m = 1.3028  check F(m) = 0.5
(e) f(y) = y^2/9; integral over [0,3] = 1.0
    P(1 &lt; Y &lt; 2) = G(2) - G(1) = 0.2593  [7/27 = 0.2593]
    P(Y &gt; 2) = 1 - G(2) = 0.7037</div>

<h3>Lời giải Bài 2</h3>
<p><strong>Nhận diện:</strong> kỳ vọng, phương sai của biến liên tục cho bằng mật độ → tích phân (bài 4.5).</p>
<p><strong>(a)</strong> μ = ∫ y·(y²/9) dy từ 0 đến 3 = (1/9)·[y⁴/4] = (1/9)·(81/4) = 81/36 = <strong>2.25</strong>. E(Y²) = ∫ y²·(y²/9) dy = (1/9)·[y⁵/5] = (1/9)·(243/5) = 243/45 = <strong>5.4</strong>. V(Y) = E(Y²) − μ² = 5.4 − 2.25² = 5.4 − 5.0625 = <strong>0.3375</strong>. σ = √0.3375 ≈ <strong>0.5809</strong>.</p>
<p><strong>(b)</strong> E(C) = 100 + 40·2.25 = <strong>190</strong>. V(C) = 40²·V(Y) = 1600 × 0.3375 = <strong>540</strong>. σ<sub>C</sub> = √540 = 40σ ≈ <strong>23.2379</strong>. Hằng số 100 chỉ dịch chuyển trung bình, không đổi độ phân tán.</p>
<p><strong>(c)</strong> E(1/Y) = ∫ (1/y)·(y²/9) dy = ∫ y/9 dy = (1/9)·(9/2) = <strong>0.5</strong>. Còn 1/μ = 1/2.25 ≈ <strong>0.4444</strong>. Hai số KHÔNG bằng nhau: E(h(Y)) ≠ h(E(Y)) khi h không tuyến tính (ở đây h(y) = 1/y là hàm lồi nên E(1/Y) lớn hơn).</p>
<p><strong>(d)</strong> F(y) = y³/27 nên P(Y &gt; μ) = 1 − 2.25³/27 = 1 − 11.390625/27 = 1 − 0.421875 = 0.578125 ≈ <strong>0.5781</strong>. Không phải một nửa: mật độ y²/9 tăng dần nên khối lượng dồn về phía y = 3 và đuôi dài kéo sang bên trái; trung vị giải y³/27 = 0.5 cho y = 3 × 0.5<sup>1/3</sup> ≈ 2.3811, LỚN hơn μ = 2.25, nên P(Y &gt; μ) &gt; 0.5.</p>
<pre><code class="language-python">from math import sqrt

def simpson(f, a, b, n=2000):
    h = (b - a) / n
    s = f(a) + f(b)
    for i in range(1, n):
        s += (4 if i % 2 else 2) * f(a + i * h)
    return s * h / 3

# Y has density f(y) = y^2 / 9 on [0, 3]
f = lambda y: y * y / 9
mu = simpson(lambda y: y * f(y), 0, 3)
ey2 = simpson(lambda y: y * y * f(y), 0, 3)
var = ey2 - mu ** 2
print("(a) E(Y) =", round(mu, 4), " E(Y^2) =", round(ey2, 4), " V(Y) =", round(var, 4), " sigma =", round(sqrt(var), 4))

# (b) C = 100 + 40 Y
print("(b) E(C) =", round(100 + 40 * mu, 4), " V(C) =", round(40 ** 2 * var, 4), " sigma_C =", round(40 * sqrt(var), 4))

# (c) E(1/Y) versus 1/E(Y)
e_inv = simpson(lambda y: (1 / y) * f(y) if y &gt; 0 else 0.0, 0, 3)
print("(c) E(1/Y) =", round(e_inv, 4), "  1/E(Y) =", round(1 / mu, 4), "  equal?", abs(e_inv - 1 / mu) &lt; 1e-9)

# (d) P(Y &gt; mu), F(y) = y^3 / 27
print("(d) P(Y &gt; mu) = 1 - mu^3/27 =", round(1 - mu ** 3 / 27, 4))
print("    median of Y = 3 * 0.5 ** (1/3) =", round(3 * 0.5 ** (1 / 3), 4), " (larger than mu, so P(Y &gt; mu) &gt; 0.5)")</code></pre>
<div class="out">(a) E(Y) = 2.25  E(Y^2) = 5.4  V(Y) = 0.3375  sigma = 0.5809
(b) E(C) = 190.0  V(C) = 540.0  sigma_C = 23.2379
(c) E(1/Y) = 0.5   1/E(Y) = 0.4444   equal? False
(d) P(Y &gt; mu) = 1 - mu^3/27 = 0.5781
    median of Y = 3 * 0.5 ** (1/3) = 2.3811  (larger than mu, so P(Y &gt; mu) &gt; 0.5)</div>

<h3>Lời giải Bài 3</h3>
<p><strong>Nhận diện:</strong> "uniformly distributed over the interval" → đều liên tục với a = 100, b = 500 (bài 4.6).</p>
<p><strong>(a)</strong> f(x) = 1/(500 − 100) = 1/400 = <strong>0.0025</strong> trên [100, 500].</p>
<p><strong>(b)</strong> P(200 &lt; X &lt; 350) = (350 − 200)/400 = 150/400 = <strong>0.3750</strong>.</p>
<p><strong>(c)</strong> μ = (100 + 500)/2 = <strong>300</strong>. σ² = (500 − 100)²/12 = 160000/12 ≈ <strong>13333.3333</strong>. σ = 400/√12 ≈ <strong>115.4701</strong>.</p>
<p><strong>(d)</strong> Thu không gian mẫu về đoạn (200, 500] dài 300; phần "quá 400" dài 100: P(X &gt; 400 | X &gt; 200) = 100/300 = <strong>0.3333</strong>. (Cũng là công thức P(A | B) = P(A ∩ B)/P(B) = (100/400)/(300/400).)</p>
<p><strong>(e)</strong> P(X &gt; x) = (500 − x)/400 = 0.10 ⇒ 500 − x = 40 ⇒ <strong>x = 460</strong>.</p>
<p><strong>(f)</strong> μ ± σ = 300 ± 115.4701 rộng 2σ = 230.9401; xác suất = 230.9401/400 = <strong>0.5774</strong> (đúng bằng 1/√3). Nhỏ hơn 0.6827 của chuẩn: đều không có đuôi, khối lượng trải phẳng nên "một độ lệch chuẩn" chứa ít hơn. Mỗi họ có "thước đo σ" riêng — đừng áp 68–95–99.7 cho phân phối không chuẩn.</p>
<pre><code class="language-python">from math import sqrt

a, b = 100, 500
print("(a) f(x) = 1/(b - a) =", round(1 / (b - a), 4))
print("(b) P(200 &lt; X &lt; 350) =", round((350 - 200) / (b - a), 4))
mu = (a + b) / 2
var = (b - a) ** 2 / 12
print("(c) mu =", mu, " variance =", round(var, 4), " sigma =", round(sqrt(var), 4))
print("(d) P(X &gt; 400 | X &gt; 200) =", round((b - 400) / (b - 200), 4), " [100/300]")
x90 = b - 0.10 * (b - a)
print("(e) x with P(X &gt; x) = 0.10:", x90)
print("(f) P(mu - sigma &lt; X &lt; mu + sigma) =", round(2 * sqrt(var) / (b - a), 4))</code></pre>
<div class="out">(a) f(x) = 1/(b - a) = 0.0025
(b) P(200 &lt; X &lt; 350) = 0.375
(c) mu = 300.0  variance = 13333.3333  sigma = 115.4701
(d) P(X &gt; 400 | X &gt; 200) = 0.3333  [100/300]
(e) x with P(X &gt; x) = 0.10: 460.0
(f) P(mu - sigma &lt; X &lt; mu + sigma) = 0.5774</div>

<h3>Lời giải Bài 4</h3>
<p><strong>Nhận diện:</strong> "approximately normal, mean 180, standard deviation 25" → chuẩn, σ = 25 (bài 4.7).</p>
<p><strong>(a)</strong> z = (220 − 180)/25 = 1.60. P(T &gt; 220) = 1 − Φ(1.60) = 1 − 0.9452 = <strong>0.0548</strong>.</p>
<p><strong>(b)</strong> z<sub>a</sub> = (150 − 180)/25 = −1.20; z<sub>b</sub> = (200 − 180)/25 = 0.80. Φ(0.80) = 0.7881; Φ(−1.20) = 0.1151. P = 0.7881 − 0.1151 = <strong>0.6730</strong> theo bảng. Python (không làm tròn bảng) cho 0.6731 — lệch ở chữ số cuối do làm tròn khi tra bảng; trong đề thi, hãy chọn phương án gần nhất với số bạn tra.</p>
<p><strong>(c)</strong> p95: P(T ≤ t) = 0.95 ⇒ z = 1.645 ⇒ t = 180 + 1.645 × 25 = 221.125 ≈ <strong>221.1 ms</strong> (Python in 221.12 vì làm tròn số thực của 221.125 và dùng z chính xác; đồng ý tới một chữ số thập phân). Ý nghĩa: 95% request nhanh hơn khoảng 221 ms — đây chính là con số "p95" người ta đặt SLA.</p>
<p><strong>(d)</strong> P(T &gt; 200) = 0.05 ⇒ (200 − μ)/25 = 1.645 ⇒ μ = 200 − 41.125 = 158.875 ≈ <strong>158.88</strong>. Nghĩa là trung bình phải hạ xuống còn khoảng 158.9 ms để chỉ 5% request vượt 200 ms.</p>
<p><strong>(e)</strong> P(T &lt; 150) = 0.10 ⇒ z = −1.2816 (bảng: −1.28) ⇒ (150 − 180)/σ = −1.2816 ⇒ σ = 30/1.2816 ≈ <strong>23.41</strong> (dùng z = 1.28 sẽ ra 23.44 — lệch do làm tròn bảng).</p>
<p><strong>(f)</strong> Chính xác: <strong>0.6827 · 0.9545 · 0.9973</strong> — quy tắc 68–95–99.7, đúng với MỌI phân phối chuẩn, bất kể μ và σ.</p>
<pre><code class="language-python">from statistics import NormalDist

T = NormalDist(180, 25)
print("(a) P(T &gt; 220) =", round(1 - T.cdf(220), 4), "  z =", (220 - 180) / 25)
print("(b) P(150 &lt; T &lt; 200) =", round(T.cdf(200) - T.cdf(150), 4))
print("    table version: Phi(0.80) - Phi(-1.20) =", round(0.7881 - 0.1151, 4))
z95 = 1.645
print("(c) p95 with z = 1.645:", round(180 + z95 * 25, 2), "  exact inv_cdf:", round(T.inv_cdf(0.95), 2))
mu_new = 200 - z95 * 25
print("(d) mu so that P(T &gt; 200) = 0.05 (sigma = 25): table", round(mu_new, 2), " exact", round(200 - NormalDist().inv_cdf(0.95) * 25, 2))
z10 = NormalDist().inv_cdf(0.10)
print("(e) z for lower 10% =", round(z10, 4), " sigma =", round(30 / -z10, 2))
print("(f) share inside mu +/- 1, 2, 3 sigma:", [round(T.cdf(180 + k * 25) - T.cdf(180 - k * 25), 4) for k in (1, 2, 3)])</code></pre>
<div class="out">(a) P(T &gt; 220) = 0.0548   z = 1.6
(b) P(150 &lt; T &lt; 200) = 0.6731
    table version: Phi(0.80) - Phi(-1.20) = 0.673
(c) p95 with z = 1.645: 221.12   exact inv_cdf: 221.12
(d) mu so that P(T &gt; 200) = 0.05 (sigma = 25): table 158.88  exact 158.88
(e) z for lower 10% = -1.2816  sigma = 23.41
(f) share inside mu +/- 1, 2, 3 sigma: [0.6827, 0.9545, 0.9973]</div>

<h3>Lời giải Bài 5</h3>
<p><strong>Nhận diện:</strong> nhị thức n = 300, p = 0.35 và "use the normal approximation" → xấp xỉ chuẩn có hiệu chỉnh liên tục (bài 4.8).</p>
<p><strong>(a)</strong> np = 300 × 0.35 = 105 &gt; 5; n(1 − p) = 195 &gt; 5 → được dùng. μ = <strong>105</strong>; σ² = np(1 − p) = 105 × 0.65 = 68.25; σ = √68.25 ≈ <strong>8.2614</strong>.</p>
<p><strong>(b)</strong> P(X ≥ 120) ≈ P(Z ≥ (119.5 − 105)/8.2614) = P(Z ≥ 1.7552) = 1 − Φ(1.7552) ≈ <strong>0.0396</strong> (tra bảng với z làm tròn 1.76: 1 − 0.9608 = 0.0392 — lệch do làm tròn z). Đáp số chính xác của nhị thức: 0.0406. Nếu QUÊN hiệu chỉnh: z = (120 − 105)/8.2614 = 1.8157 → 0.0347 — xa đáp số thật hơn, và đó là phương án nhiễu điển hình của đề.</p>
<p><strong>(c)</strong> P(X ≤ 100) ≈ P(Z ≤ (100.5 − 105)/8.2614) = P(Z ≤ −0.5447) ≈ <strong>0.2930</strong> (chính xác 0.2945).</p>
<p><strong>(d)</strong> P(95 ≤ X ≤ 110) ≈ P((94.5 − 105)/8.2614 ≤ Z ≤ (110.5 − 105)/8.2614) = Φ(0.6658) − Φ(−1.2710) ≈ <strong>0.6453</strong> (chính xác 0.6471).</p>
<p><strong>(e)</strong> Poisson λ = 36 &gt; 5, σ = √36 = 6. P(X ≤ 30) ≈ P(Z ≤ (30.5 − 36)/6) = P(Z ≤ −0.9167) ≈ <strong>0.1797</strong> (chính xác 0.1806).</p>
<p><strong>(f)</strong> np = 50 × 0.05 = 2.5 &lt; 5 → điều kiện KHÔNG thoả, <strong>không</strong> dùng xấp xỉ chuẩn (hình dạng lệch phải, chuẩn cho xác suất xấu); dùng công thức nhị thức hoặc xấp xỉ Poisson với λ = 2.5.</p>
<pre><code class="language-python">from math import comb, sqrt
from statistics import NormalDist

n, p = 300, 0.35
Z = NormalDist()
mu, sd = n * p, sqrt(n * p * (1 - p))
print("(a) np =", round(n * p, 2), " n(1-p) =", round(n * (1 - p), 2), " mu =", mu, " sigma =", round(sd, 4))

def pmf(x):
    return comb(n, x) * p ** x * (1 - p) ** (n - x)

def cdf(k):
    return sum(pmf(x) for x in range(0, k + 1))

# (b) P(X &gt;= 120)
z = (119.5 - mu) / sd
print("(b) P(X &gt;= 120): z =", round(z, 4), " normal =", round(1 - Z.cdf(z), 4), " exact =", round(1 - cdf(119), 4))
z0 = (120 - mu) / sd
print("    without continuity correction: z =", round(z0, 4), " value =", round(1 - Z.cdf(z0), 4))
# (c) P(X &lt;= 100)
z = (100.5 - mu) / sd
print("(c) P(X &lt;= 100): z =", round(z, 4), " normal =", round(Z.cdf(z), 4), " exact =", round(cdf(100), 4))
# (d) P(95 &lt;= X &lt;= 110)
za, zb = (94.5 - mu) / sd, (110.5 - mu) / sd
print("(d) P(95 &lt;= X &lt;= 110): z =", round(za, 4), round(zb, 4), " normal =", round(Z.cdf(zb) - Z.cdf(za), 4), " exact =", round(cdf(110) - cdf(94), 4))
# (e) Poisson lambda = 36 per hour, P(X &lt;= 30)
from math import exp, factorial
lam = 36
ze = (30.5 - lam) / sqrt(lam)
exact = sum(exp(-lam) * lam ** x / factorial(x) for x in range(0, 31))
print("(e) Poisson 36: z =", round(ze, 4), " normal =", round(Z.cdf(ze), 4), " exact =", round(exact, 4))
# (f) when the rule fails
print("(f) n = 50, p = 0.05: np =", 50 * 0.05, "-&gt; rule np &gt; 5 fails, do not use the normal approximation")</code></pre>
<div class="out">(a) np = 105.0  n(1-p) = 195.0  mu = 105.0  sigma = 8.2614
(b) P(X &gt;= 120): z = 1.7552  normal = 0.0396  exact = 0.0406
    without continuity correction: z = 1.8157  value = 0.0347
(c) P(X &lt;= 100): z = -0.5447  normal = 0.293  exact = 0.2945
(d) P(95 &lt;= X &lt;= 110): z = -1.271 0.6658  normal = 0.6453  exact = 0.6471
(e) Poisson 36: z = -0.9167  normal = 0.1797  exact = 0.1806
(f) n = 50, p = 0.05: np = 2.5 -&gt; rule np &gt; 5 fails, do not use the normal approximation</div>

<h3>Lời giải Bài 6</h3>
<p><strong>Nhận diện:</strong> "exponentially distributed … mean 12 minutes" → mũ, λ = 1/12 (bài 4.9).</p>
<p><strong>(a)</strong> λ = 1/12 ≈ <strong>0.0833 mỗi phút</strong>. P(T &gt; 20) = e<sup>−20/12</sup> = e<sup>−1.6667</sup> ≈ <strong>0.1889</strong>.</p>
<p><strong>(b)</strong> P(5 &lt; T &lt; 15) = e<sup>−5/12</sup> − e<sup>−15/12</sup> = 0.6592 − 0.2865 = <strong>0.3727</strong>.</p>
<p><strong>(c)</strong> P(T ≤ 3) = 1 − e<sup>−3/12</sup> = 1 − e<sup>−0.25</sup> = 1 − 0.7788 = <strong>0.2212</strong>.</p>
<p><strong>(d)</strong> Tính không nhớ: P(T &gt; 25 | T &gt; 10) = P(T &gt; 15) = e<sup>−15/12</sup> = <strong>0.2865</strong>. Kiểm bằng định nghĩa: e<sup>−25/12</sup> / e<sup>−10/12</sup> = e<sup>−15/12</sup>. Mười phút chờ đã qua không "tích luỹ" thành lợi thế nào.</p>
<p><strong>(e)</strong> e<sup>−t/12</sup> = 0.10 ⇒ t = −12·ln(0.10) = 12 × 2.3026 ≈ <strong>27.63 phút</strong>.</p>
<p><strong>(f)</strong> P(N = 0) = e<sup>−5</sup> ≈ <strong>0.0067</strong>; P(T &gt; 60) = e<sup>−60/12</sup> = e<sup>−5</sup> ≈ <strong>0.0067</strong> — cùng một biến cố nhìn từ hai phía: "không có lần sai nào trong 60 phút" = "khoảng chờ vượt 60 phút".</p>
<p><strong>(g)</strong> μ = 1/λ = 12 và σ = 1/λ = 12: <strong>trung bình bằng độ lệch chuẩn</strong> — dấu hiệu nhận diện phân phối mũ trên dữ liệu thật (Mốc dự án 3 dùng điều này).</p>
<pre><code class="language-python">from math import exp, log

mean = 12
lam = 1 / mean
print("lambda =", round(lam, 4), "per minute")
print("(a) P(T &gt; 20) =", round(exp(-lam * 20), 4))
print("(b) P(5 &lt; T &lt; 15) =", round(exp(-lam * 5) - exp(-lam * 15), 4), "  [e^(-5/12) = " + str(round(exp(-5 / 12), 4)) + ", e^(-15/12) = " + str(round(exp(-15 / 12), 4)) + "]")
print("(c) P(T &lt;= 3) =", round(1 - exp(-lam * 3), 4))
print("(d) P(T &gt; 25 | T &gt; 10) =", round(exp(-lam * 25) / exp(-lam * 10), 4), "  = P(T &gt; 15) =", round(exp(-lam * 15), 4))
print("(e) 90th percentile t = -12 ln(0.10) =", round(-mean * log(0.10), 4))
print("(f) failures per hour ~ Poisson(5): P(N = 0) = e^-5 =", round(exp(-5), 4), "  P(T &gt; 60) =", round(exp(-lam * 60), 4))
print("(g) mean =", mean, " sigma = 1/lambda =", mean, " -&gt; mean equals sigma")</code></pre>
<div class="out">lambda = 0.0833 per minute
(a) P(T &gt; 20) = 0.1889
(b) P(5 &lt; T &lt; 15) = 0.3727   [e^(-5/12) = 0.6592, e^(-15/12) = 0.2865]
(c) P(T &lt;= 3) = 0.2212
(d) P(T &gt; 25 | T &gt; 10) = 0.2865   = P(T &gt; 15) = 0.2865
(e) 90th percentile t = -12 ln(0.10) = 27.631
(f) failures per hour ~ Poisson(5): P(N = 0) = e^-5 = 0.0067   P(T &gt; 60) = 0.0067
(g) mean = 12  sigma = 1/lambda = 12  -&gt; mean equals sigma</div>

<h3>Lời giải Bài 7</h3>
<p><strong>(a)</strong> Quá trình Poisson ⇒ khoảng giữa hai request liên tiếp là <strong>mũ</strong>. 6 request/phút = 0.1 request/giây ⇒ λ = 0.1 mỗi giây, trung bình 10 giây. P(T &gt; 30) = e<sup>−0.1×30</sup> = e<sup>−3</sup> ≈ <strong>0.0498</strong>.</p>
<p><strong>(b)</strong> Số request trong 30 giây là <strong>Poisson</strong> với λ = 6 × 0.5 = 3. P(N = 0) = e<sup>−3</sup> ≈ <strong>0.0498</strong> — bằng (a), vì hai biến cố này là một: không có request nào trong 30 giây đồng nghĩa với việc request kế tiếp đến sau hơn 30 giây.</p>
<p><strong>(c)</strong> M ~ Poisson(60), λ = 60 &gt; 5 → xấp xỉ chuẩn với μ = 60, σ = √60 ≈ 7.746. "M &gt; 70" ⇔ M ≥ 71 ⇒ dùng 70.5: z = (70.5 − 60)/7.746 = 1.3555 ⇒ <strong>0.0876</strong>. Đáp số chính xác của Poisson: 0.0902; bản không hiệu chỉnh (z = 1.291) cho 0.0984 — xa hơn. Sai lệch còn 0.0026 vì Poisson hơi lệch phải.</p>
<p><strong>(d)</strong> P(T &lt; 5) = 1 − e<sup>−0.1×5</sup> = 1 − e<sup>−0.5</sup> ≈ <strong>0.3935</strong>. (Khoảng 39% các khoảng chờ ngắn hơn 5 giây, dù trung bình là 10 giây — phân phối mũ dồn khối lượng về gần 0.)</p>
<p><strong>(e)</strong> E(M) = V(M) = λ = <strong>60</strong>; σ = √60 ≈ <strong>7.746</strong>.</p>
<pre><code class="language-python">from math import exp, sqrt, factorial
from statistics import NormalDist

rate = 6                      # requests per minute (assumed number)
lam_s = rate / 60             # per second
print("(a) gap T ~ Exp(0.1 per second, mean 10 s): P(T &gt; 30) =", round(exp(-lam_s * 30), 4))
print("(b) N in 30 s ~ Poisson(3): P(N = 0) =", round(exp(-3), 4))

lam = rate * 10               # 10 minutes
z = (70.5 - lam) / sqrt(lam)
approx = 1 - NormalDist().cdf(z)
exact = 1 - sum(exp(-lam) * lam ** x / factorial(x) for x in range(0, 71))
print("(c) M in 10 min ~ Poisson(60): z =", round(z, 4), " P(M &gt; 70) normal =", round(approx, 4), " exact =", round(exact, 4))
z0 = (70 - lam) / sqrt(lam)
print("    no correction: z =", round(z0, 4), " value =", round(1 - NormalDist().cdf(z0), 4))
print("(d) P(T &lt; 5) =", round(1 - exp(-lam_s * 5), 4))
print("(e) mean of M =", lam, " sigma =", round(sqrt(lam), 4))</code></pre>
<div class="out">(a) gap T ~ Exp(0.1 per second, mean 10 s): P(T &gt; 30) = 0.0498
(b) N in 30 s ~ Poisson(3): P(N = 0) = 0.0498
(c) M in 10 min ~ Poisson(60): z = 1.3555  P(M &gt; 70) normal = 0.0876  exact = 0.0902
    no correction: z = 1.291  value = 0.0984
(d) P(T &lt; 5) = 0.3935
(e) mean of M = 60  sigma = 7.746</div>

<h3>Lời giải Bài 8</h3>
<p><strong>Dịch đề:</strong> cửa hàng hứa giao trong 60 giờ; thời gian giao D chuẩn, trung bình 48 giờ, độ lệch chuẩn 6 giờ. (a) xác suất trễ; (b) 400 đơn độc lập, xấp xỉ chuẩn cho nhị thức với p từ (a) làm tròn 4 chữ số, xác suất có ít nhất 15 đơn trễ; (c) thời gian nên quảng cáo để chỉ 5% đơn lâu hơn; (d) khiếu nại đến ngẫu nhiên, khoảng giữa hai khiếu nại mũ trung bình 3 giờ; biết 2 giờ vừa qua không có khiếu nại, xác suất khiếu nại kế đến xuất hiện trong giờ tới.</p>
<p><strong>(a)</strong> z = (60 − 48)/6 = 2.00. P(D &gt; 60) = 1 − Φ(2.00) = 1 − 0.9772 = <strong>0.0228</strong>.</p>
<p><strong>(b)</strong> L ~ nhị thức n = 400, p = 0.0228. np = 9.12 &gt; 5 và n(1 − p) = 390.88 &gt; 5 ⇒ được dùng (np chỉ vừa qua ngưỡng 5, nên đừng kỳ vọng độ chính xác cao). σ = √(400 × 0.0228 × 0.9772) ≈ 2.9853. "At least 15" ⇒ P(L ≥ 15) ≈ P(Z ≥ (14.5 − 9.12)/2.9853) = P(Z ≥ 1.8022) ≈ <strong>0.0358</strong>. Đáp số chính xác của nhị thức là 0.0436 — sai lệch lớn hơn các bài trước vì np nhỏ và nhị thức còn lệch phải; trong đề thi, đề đã dặn "use the normal approximation" thì đáp án đề chọn là 0.0358.</p>
<p><strong>(c)</strong> Chỉ 5% lâu hơn t ⇔ P(D ≤ t) = 0.95 ⇒ z = 1.645 ⇒ t = 48 + 1.645 × 6 = 57.87 ⇒ <strong>khoảng 57.87 giờ</strong>. Lưu ý: 57.87 &lt; 60 — lời hứa 60 giờ (trễ 2.28%) còn chặt hơn mức 5% mà đề đặt ra.</p>
<p><strong>(d)</strong> Gọi T là khoảng giữa hai khiếu nại (λ = 1/3 mỗi giờ). Đề hỏi: đã qua 2 giờ, khiếu nại tới trong 1 giờ nữa, tức P(T ≤ 3 | T &gt; 2). Mũ có tính không nhớ nên hai giờ im lặng không đổi gì: P(T ≤ 3 | T &gt; 2) = P(T ≤ 1) = 1 − e<sup>−1/3</sup> ≈ <strong>0.2835</strong>.</p>
<pre><code class="language-python">from math import comb, exp, sqrt
from statistics import NormalDist

Z = NormalDist()
D = NormalDist(48, 6)
p_late = 1 - D.cdf(60)
print("(a) P(D &gt; 60) = 1 - Phi(2) =", round(p_late, 4))

n, p = 400, 0.0228            # p rounded to 4 decimals as the problem says
mu, sd = n * p, sqrt(n * p * (1 - p))
print("(b) np =", round(mu, 2), " n(1-p) =", round(n * (1 - p), 2), " sigma =", round(sd, 4))
z = (14.5 - mu) / sd
print("    P(L &gt;= 15): z =", round(z, 4), " normal =", round(1 - Z.cdf(z), 4))
exact = 1 - sum(comb(n, x) * p ** x * (1 - p) ** (n - x) for x in range(0, 15))
print("    exact binomial =", round(exact, 4))
print("(c) promise t with P(D &gt; t) = 0.05: 48 + 1.645 * 6 =", round(48 + 1.645 * 6, 2), " exact:", round(D.inv_cdf(0.95), 2))
print("(d) memoryless: P(T &lt;= 1 | T &gt; 2) = P(T &lt;= 1) =", round(1 - exp(-1 / 3), 4))</code></pre>
<div class="out">(a) P(D &gt; 60) = 1 - Phi(2) = 0.0228
(b) np = 9.12  n(1-p) = 390.88  sigma = 2.9853
    P(L &gt;= 15): z = 1.8022  normal = 0.0358
    exact binomial = 0.0436
(c) promise t with P(D &gt; t) = 0.05: 48 + 1.645 * 6 = 57.87  exact: 57.87
(d) memoryless: P(T &lt;= 1 | T &gt; 2) = P(T &lt;= 1) = 0.2835</div>

<h3>🐍 Kiểm chéo bằng mô phỏng Monte Carlo</h3>
<p>Công thức nói P(X &gt; 1) = 2/3 ở Bài 1; mô phỏng cho bạn <em>thấy</em> điều đó: rút 200 000 giá trị từ chính phân phối, đếm tần suất. Với Bài 1 ta cần rút từ mật độ (2x + 1)/6; bằng phương pháp nghịch đảo CDF: giải u = (x² + x)/6 để được x = (−1 + √(1 + 24u))/2 với u là số ngẫu nhiên đều trong [0, 1] (phương pháp này chỉ để kiểm; không thi). Các bài còn lại dùng <code>random.uniform</code>, <code>random.gauss</code>, <code>random.expovariate</code>, và đếm số "thành công" cho hai bài xấp xỉ chuẩn (đáp số chính xác của nhị thức — không phải của xấp xỉ).</p>
<pre><code class="language-python">import random
from math import sqrt
from statistics import mean, pstdev

random.seed(4101)
N = 200000

def show(label, est, theory):
    print(f"{label:&lt;34} simulated {est:.4f}   theory {theory:.4f}")

# Problem 1: f(x) = (2x + 1)/6 on [0, 2]; inverse CDF: x = (-1 + sqrt(1 + 24u)) / 2
xs = [(-1 + sqrt(1 + 24 * random.random())) / 2 for _ in range(N)]
show("P1  P(X &gt; 1)", sum(1 for x in xs if x &gt; 1) / N, 2 / 3)
show("P1  P(0.5 &lt; X &lt; 1.5)", sum(1 for x in xs if 0.5 &lt; x &lt; 1.5) / N, 0.5)

# Problem 3: uniform(100, 500)
us = [random.uniform(100, 500) for _ in range(N)]
show("P3  P(200 &lt; X &lt; 350)", sum(1 for x in us if 200 &lt; x &lt; 350) / N, 0.375)
print(f"{'P3  mean and sd':&lt;34} simulated {mean(us):.2f} and {pstdev(us):.2f}   theory 300.00 and 115.47")

# Problem 4: normal(180, 25)
ts = [random.gauss(180, 25) for _ in range(N)]
show("P4  P(T &gt; 220)", sum(1 for t in ts if t &gt; 220) / N, 0.0548)
show("P4  P(150 &lt; T &lt; 200)", sum(1 for t in ts if 150 &lt; t &lt; 200) / N, 0.6731)

# Problem 6: exponential with mean 12
es = [random.expovariate(1 / 12) for _ in range(N)]
show("P6  P(T &gt; 20)", sum(1 for t in es if t &gt; 20) / N, 0.1889)
over10 = [t for t in es if t &gt; 10]
show("P6  P(T &gt; 25 | T &gt; 10)", sum(1 for t in over10 if t &gt; 25) / len(over10), 0.2865)

# Problem 5: binomial(300, 0.35), P(X &gt;= 120) -- exact value 0.0406 (normal approximation 0.0396)
reps = 20000
hits = 0
for _ in range(reps):
    x = sum(1 for _ in range(300) if random.random() &lt; 0.35)
    if x &gt;= 120:
        hits += 1
show("P5  P(X &gt;= 120)", hits / reps, 0.0406)

# Problem 8(b): binomial(400, 0.0228), P(L &gt;= 15) -- exact 0.0436 (normal approximation 0.0358)
hits = 0
for _ in range(reps):
    x = sum(1 for _ in range(400) if random.random() &lt; 0.0228)
    if x &gt;= 15:
        hits += 1
show("P8b P(L &gt;= 15)", hits / reps, 0.0436)</code></pre>
<div class="out">P1  P(X &gt; 1)                       simulated 0.6661   theory 0.6667
P1  P(0.5 &lt; X &lt; 1.5)               simulated 0.4998   theory 0.5000
P3  P(200 &lt; X &lt; 350)               simulated 0.3749   theory 0.3750
P3  mean and sd                    simulated 300.13 and 115.45   theory 300.00 and 115.47
P4  P(T &gt; 220)                     simulated 0.0551   theory 0.0548
P4  P(150 &lt; T &lt; 200)               simulated 0.6732   theory 0.6731
P6  P(T &gt; 20)                      simulated 0.1892   theory 0.1889
P6  P(T &gt; 25 | T &gt; 10)             simulated 0.2859   theory 0.2865
P5  P(X &gt;= 120)                    simulated 0.0415   theory 0.0406
P8b P(L &gt;= 15)                     simulated 0.0415   theory 0.0436</div>
<p>Cột "simulated" bám cột "theory" (lệch dưới 0.001 ở các dòng rút 200 000 lần); hai dòng cuối (chỉ rút 20 000 lần nên sai số ngẫu nhiên lớn hơn, vài phần nghìn) cho thấy mô phỏng khớp ĐÁP SỐ CHÍNH XÁC của nhị thức (0.0406 và 0.0436), còn xấp xỉ chuẩn (0.0396 và 0.0358) chỉ gần — đúng như đã bàn ở lời giải Bài 5 và Bài 8.</p>

<h3>🚀 Thử thách thêm</h3>
<p>Ba câu cho ai muốn đi xa (ngoài giáo trình, không thi): (1) năm linh kiện độc lập, mỗi cái tuổi thọ mũ trung bình 10 năm — tuổi thọ của cả hệ thống nối tiếp (hỏng khi cái đầu tiên hỏng) lại là mũ với trung bình 2 năm (tốc độ cộng lại: 5 × 0.1 = 0.5); (2) cộng 12 số ngẫu nhiên đều trong [0, 1] rồi trừ 6 cho ra một số xấp xỉ chuẩn tắc — một minh hoạ cho định lý giới hạn trung tâm, sẽ học ở chương 6; (3) phân phối đều KHÔNG có tính không nhớ — trong các phân phối liên tục chỉ phân phối mũ có tính không nhớ (phân phối hình học là bản rời rạc tương ứng).</p>
<pre><code class="language-python">import random
from math import exp
from statistics import mean

random.seed(77)
N = 100000

# 1) Minimum of 5 independent exponential lifetimes, each with mean 10 years: Exp with mean 2
mins = [min(random.expovariate(1 / 10) for _ in range(5)) for _ in range(N)]
print("1) mean of the minimum =", round(mean(mins), 3), " (theory 2)   P(min &gt; 3) =", round(sum(1 for m in mins if m &gt; 3) / N, 4), " (theory e^-1.5 = " + str(round(exp(-1.5), 4)) + ")")

# 2) Sum of 12 uniform(0, 1) minus 6 looks standard normal
S = [sum(random.random() for _ in range(12)) - 6 for _ in range(N)]
print("2) mean =", round(mean(S), 3), " P(S &gt; 1.96) =", round(sum(1 for v in S if v &gt; 1.96) / N, 4), " (normal says 0.0250)")
for lo in range(-4, 4):
    c = sum(1 for v in S if lo &lt;= v &lt; lo + 1)
    print(f"[{lo:&gt;2}, {lo + 1:&gt;2}) {c:&gt;6} " + "#" * (c // 1500))

# 3) The uniform distribution is NOT memoryless
X = [random.uniform(0, 10) for _ in range(N)]
over4 = [x for x in X if x &gt; 4]
print("3) uniform(0, 10): P(X &gt; 7 | X &gt; 4) =", round(sum(1 for x in over4 if x &gt; 7) / len(over4), 4), " but P(X &gt; 3) =", round(sum(1 for x in X if x &gt; 3) / N, 4))</code></pre>
<div class="out">1) mean of the minimum = 2.008  (theory 2)   P(min &gt; 3) = 0.2244  (theory e^-1.5 = 0.2231)
2) mean = -0.003  P(S &gt; 1.96) = 0.0251  (normal says 0.0250)
[-4, -3)     93 
[-3, -2)   2166 #
[-2, -1)  13866 #########
[-1,  0)  33950 ######################
[ 0,  1)  33973 ######################
[ 1,  2)  13691 #########
[ 2,  3)   2165 #
[ 3,  4)     96 
3) uniform(0, 10): P(X &gt; 7 | X &gt; 4) = 0.4982  but P(X &gt; 3) = 0.7013</div>

<h3>Từ bài tập đến phòng thi</h3>
<ul>
<li><strong>Dạng hay gặp:</strong> kiểm mật độ và tìm c; từ CDF suy f hoặc từ f suy xác suất; kỳ vọng/phương sai bằng tích phân; đều liên tục (xác suất = tỉ lệ độ dài); chuẩn hoá và tính ngược "above what value"; xấp xỉ chuẩn cho nhị thức/Poisson có hiệu chỉnh liên tục; mũ với "mean = …" và tính không nhớ. Mỗi họ thường có một đến vài câu trong Progress Test 2 và Final Exam.</li>
<li><strong>Tự kiểm 20 giây:</strong> xác suất trong [0, 1]; phần đuôi chuẩn cách xa trung bình 2σ phải rất nhỏ; mũ: trung bình = độ lệch chuẩn; đều: μ nằm chính giữa a và b; chuẩn: P(X &lt; μ) = 0.5.</li>
<li><strong>Bẫy hay gặp:</strong> σ nhầm với σ²; λ nhầm với trung bình; quên ±0.5; quên đổi đơn vị thời gian (phút ↔ giờ); đọc "more than" thành "at least" với biến đếm.</li>
</ul>
<p>Năm câu dưới đây đúng dạng đề thật nhưng số khác (đã kiểm bằng Python; chương trình ở cuối mục). Tự làm trước khi đọc đáp án.</p>
<p><strong>Câu 1.</strong> Mật độ của X là f(x) = c(3 − x) với 0 ≤ x ≤ 3, bằng 0 ngoài đoạn đó. Tính P(X &gt; 1). A. 0.5556 · B. 0.4444 · C. 0.2222 · D. 0.6667.<br><strong>Đáp án: B.</strong> Diện tích tam giác = ∫ (3 − x) dx từ 0 đến 3 = 4.5 ⇒ c = 2/9. P(X &gt; 1) = (2/9)·[3x − x²/2] từ 1 đến 3 = (2/9)(4.5 − 2.5) = 4/9 = 0.4444. <em>Vì sao A hấp dẫn:</em> 0.5556 = P(X &lt; 1), đọc nhầm phần cần tính. <em>C:</em> dừng lại ở c = 0.2222. <em>D:</em> lấy c = 1/3 do tính sai diện tích.</p>
<p><strong>Câu 2.</strong> Đường kính một chi tiết có phân phối chuẩn với trung bình 10.00 và độ lệch chuẩn 0.05. Tiêu chuẩn chấp nhận là từ 9.90 đến 10.10. Xác suất một chi tiết đạt tiêu chuẩn? A. 0.6827 · B. 0.9772 · C. 0.0455 · D. 0.9545.<br><strong>Đáp án: D.</strong> z = ±(0.10/0.05) = ±2: Φ(2) − Φ(−2) = 0.9772 − 0.0228 = 0.9545. <em>B hấp dẫn:</em> chỉ lấy Φ(2), quên trừ phần đuôi trái. <em>A:</em> dùng ±1σ. <em>C:</em> đó là xác suất KHÔNG đạt.</p>
<p><strong>Câu 3.</strong> X là nhị thức n = 500, p = 0.2. Dùng xấp xỉ chuẩn tính P(X &gt; 110). A. 0.1202 · B. 0.1318 · C. 0.1441 · D. 0.1094.<br><strong>Đáp án: A.</strong> μ = 100, σ = √80 = 8.9443. "X &gt; 110" = X ≥ 111 ⇒ dùng 110.5: z = 1.1739 ⇒ 0.1202. <em>B hấp dẫn:</em> không hiệu chỉnh (z = 1.118). <em>C:</em> hiệu chỉnh nhầm hướng (109.5). <em>D:</em> dùng 111 trần.</p>
<p><strong>Câu 4.</strong> Thời gian giữa hai cuộc gọi đến tổng đài là mũ với trung bình 8 phút. Biết đã 4 phút không có cuộc gọi, xác suất phải chờ thêm hơn 6 phút nữa (tức tổng cộng hơn 10 phút)? A. 0.2865 · B. 0.5276 · C. 0.4724 · D. 0.6065.<br><strong>Đáp án: C.</strong> Không nhớ: P(T &gt; 10 | T &gt; 4) = P(T &gt; 6) = e<sup>−6/8</sup> = 0.4724. <em>A hấp dẫn:</em> P(T &gt; 10) không điều kiện. <em>B:</em> 1 − 0.4724, nhầm đuôi. <em>D:</em> P(T &gt; 4).</p>
<p><strong>Câu 5.</strong> X phân phối đều liên tục trên [3, 9]. Độ lệch chuẩn của X? A. 3.0000 · B. 1.7321 · C. 0.5000 · D. 0.7071.<br><strong>Đáp án: B.</strong> σ = (9 − 3)/√12 = 6/3.4641 = 1.7321. <em>A hấp dẫn:</em> 3.0 là PHƯƠNG SAI (36/12). <em>C:</em> (b − a)/12. <em>D:</em> √((b − a)/12).</p>
<pre><code class="language-python">from math import exp, sqrt
from statistics import NormalDist

Z = NormalDist()

# Q1: f(x) = c(3 - x) on [0, 3]; P(X &gt; 1)
c = 1 / (3 * 3 - 3 * 3 / 2)            # area = 3*3 - 9/2 = 4.5
q1 = c * ((3 * 3 - 9 / 2) - (3 * 1 - 1 / 2))
print("Q1: c =", round(c, 4), " P(X &gt; 1) =", round(q1, 4), " | P(X &lt; 1) =", round(1 - q1, 4), " | wrong c = 1/3 gives", round(2 / 3, 4))

# Q2: diameter N(10, 0.05), specification 9.90 to 10.10
M = NormalDist(10, 0.05)
q2 = M.cdf(10.10) - M.cdf(9.90)
print("Q2: P(9.90 &lt; X &lt; 10.10) =", round(q2, 4), " | Phi(2) =", round(Z.cdf(2), 4), " | z = 1 version =", round(Z.cdf(1) - Z.cdf(-1), 4), " | outside =", round(1 - q2, 4))

# Q3: Bin(500, 0.2), P(X &gt; 110) = P(X &gt;= 111)
n, p = 500, 0.2
mu, sd = n * p, sqrt(n * p * (1 - p))
for lab, x in (("correct 110.5", 110.5), ("no correction 110", 110), ("wrong direction 109.5", 109.5), ("no correction 111", 111)):
    print(f"Q3: {lab:&lt;24} z = {(x - mu) / sd:.4f}  P(Z &gt; z) = {1 - Z.cdf((x - mu) / sd):.4f}")

# Q4: exponential, mean 8 minutes
print("Q4: P(T &gt; 10 | T &gt; 4) = P(T &gt; 6) =", round(exp(-6 / 8), 4), " | P(T &gt; 10) =", round(exp(-10 / 8), 4), " | 1 - P(T &gt; 6) =", round(1 - exp(-6 / 8), 4), " | P(T &gt; 4) =", round(exp(-4 / 8), 4))

# Q5: uniform(3, 9), standard deviation
a, b = 3, 9
print("Q5: sigma =", round((b - a) / sqrt(12), 4), " | variance =", (b - a) ** 2 / 12, " | (b - a)/12 =", round((b - a) / 12, 4), " | sqrt((b - a)/12) =", round(sqrt((b - a) / 12), 4))</code></pre>
<div class="out">Q1: c = 0.2222  P(X &gt; 1) = 0.4444  | P(X &lt; 1) = 0.5556  | wrong c = 1/3 gives 0.6667
Q2: P(9.90 &lt; X &lt; 10.10) = 0.9545  | Phi(2) = 0.9772  | z = 1 version = 0.6827  | outside = 0.0455
Q3: correct 110.5            z = 1.1739  P(Z &gt; z) = 0.1202
Q3: no correction 110        z = 1.1180  P(Z &gt; z) = 0.1318
Q3: wrong direction 109.5    z = 1.0621  P(Z &gt; z) = 0.1441
Q3: no correction 111        z = 1.2298  P(Z &gt; z) = 0.1094
Q4: P(T &gt; 10 | T &gt; 4) = P(T &gt; 6) = 0.4724  | P(T &gt; 10) = 0.2865  | 1 - P(T &gt; 6) = 0.5276  | P(T &gt; 4) = 0.6065
Q5: sigma = 1.7321  | variance = 3.0  | (b - a)/12 = 0.5  | sqrt((b - a)/12) = 0.7071</div>

<h3>Ở công ty làm thế nào</h3>
<p>Thời gian phản hồi API, thời gian xử lý job, thời gian giữa hai lần lỗi đều là biến liên tục: người ta không đọc trung bình mà đọc <strong>phân vị</strong> (p50, p95, p99) — đúng phép tính ngược của Bài 4. Hợp đồng chất lượng dịch vụ (SLA) thường phát biểu như "95% request dưới 300 ms", tức là một điều kiện trên phân vị. Dữ liệu thời gian thật thường lệch phải nên chuẩn chỉ đúng gần đúng; kỹ sư kiểm bằng histogram và so p95 đếm trực tiếp với p95 của mô hình (làm đúng Mốc dự án 3). Khoảng giữa hai sự kiện ngẫu nhiên (đăng nhập sai, lỗi, request) thường mô hình bằng phân phối mũ; còn số sự kiện mỗi phút là Poisson, và với λ lớn người ta dùng xấp xỉ chuẩn để đặt ngưỡng cảnh báo (vd báo động khi số lỗi mỗi phút vượt μ + 3σ). Công cụ thật: Excel (<code>NORM.DIST</code>, <code>NORM.INV</code>, <code>EXPON.DIST</code>), Python (<code>statistics.NormalDist</code>, <code>statistics.quantiles</code>), SQL <code>percentile_cont</code> trong PostgreSQL.</p>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Vì sao báo cáo p95 chứ không chỉ trung bình thời gian phản hồi?"</strong> — trung bình bị kéo bởi đuôi dài và che mất trải nghiệm của nhóm người dùng chậm nhất; p95 cho biết 95% người dùng được phục vụ trong bao lâu.</li>
<li><strong>"Thời gian giữa hai request là mũ, bạn đã đợi 5 giây rồi — có nên đợi thêm không?"</strong> — tính không nhớ: xác suất chờ thêm t giây không phụ thuộc đã chờ bao lâu; nếu dữ liệu thật cho thấy "chờ càng lâu càng dễ sắp tới" thì mô hình mũ sai.</li>
<li><strong>"Khi nào không được xấp xỉ nhị thức bằng chuẩn?"</strong> — khi np hoặc n(1 − p) không vượt 5 (phân phối còn lệch); và luôn phải hiệu chỉnh liên tục ±0.5 khi xấp xỉ biến nguyên bằng biến liên tục.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Giả sử thời gian chờ của một đơn W (phút) là chuẩn với trung bình 15 và độ lệch chuẩn 3 (ví dụ đặt ra). Trên giấy, tính P(W &gt; 20) và phân vị thứ 90 của W.</li><li>Trong 100 đơn độc lập, X là số đơn chờ quá 20 phút, với p lấy từ câu 1 làm tròn 4 chữ số. Kiểm điều kiện np &gt; 5: có được dùng xấp xỉ chuẩn không?</li><li>Lưu chương trình dưới thành <code>thuc_hanh.py</code>, chạy và đối chiếu.</li><li>Với dữ liệu Mốc 3 của bạn, in x̄, s, và tỉ lệ trong ±1s, ±2s, ±3s.</li></ol><p><strong>Đạt khi:</strong> đáp số tay khớp Python tới 4 chữ số — P(W &gt; 20) = 0.0478, phân vị thứ 90 ≈ 18.84 — và bạn kết luận được: np = 4.78 &lt; 5 nên KHÔNG dùng xấp xỉ chuẩn ở câu 2 (đáp số chính xác P(X ≥ 5) = 0.5234).</p></div>
<pre><code class="language-python">from math import comb
from statistics import NormalDist

W = NormalDist(15, 3)                  # waiting time in minutes (example)
print("1) P(W &gt; 20) =", round(1 - W.cdf(20), 4))
print("2) 90th percentile =", round(W.inv_cdf(0.90), 2))
p = 1 - W.cdf(20)
n = 100
exact = 1 - sum(comb(n, x) * p ** x * (1 - p) ** (n - x) for x in range(0, 5))
print("3) p rounded =", round(p, 4), " np =", round(n * p, 2), " -&gt; need np &gt; 5 for the normal approximation; exact P(X &gt;= 5) =", round(exact, 4))</code></pre>
<div class="out">1) P(W &gt; 20) = 0.0478
2) 90th percentile = 18.84
3) p rounded = 0.0478  np = 4.78  -&gt; need np &gt; 5 for the normal approximation; exact P(X &gt;= 5) = 0.5234</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">probability density function — PDF (hàm mật độ xác suất)</span><span class="v">f(x) ≥ 0, diện tích dưới đồ thị bằng 1; xác suất là diện tích</span></div>
<div class="kv"><span class="k">cumulative distribution function — CDF (hàm phân phối tích luỹ)</span><span class="v">F(x) = P(X ≤ x); f(x) = F′(x)</span></div>
<div class="kv"><span class="k">median / percentile (trung vị / phân vị)</span><span class="v">giá trị có 50% / p% xác suất nằm bên trái; giải F(x) = p</span></div>
<div class="kv"><span class="k">continuous uniform (đều liên tục)</span><span class="v">mật độ phẳng 1/(b − a); μ = (a + b)/2, σ² = (b − a)²/12</span></div>
<div class="kv"><span class="k">standardise — z-score (chuẩn hoá — điểm z)</span><span class="v">Z = (X − μ)/σ, cho biết x cách trung bình mấy độ lệch chuẩn</span></div>
<div class="kv"><span class="k">continuity correction (hiệu chỉnh liên tục)</span><span class="v">cộng/trừ 0.5 khi xấp xỉ biến nguyên bằng chuẩn</span></div>
<div class="kv"><span class="k">exponential (phân phối mũ)</span><span class="v">thời gian chờ; λ = 1/trung bình; μ = σ = 1/λ</span></div>
<div class="kv"><span class="k">memoryless (không nhớ)</span><span class="v">P(X &gt; s + t | X &gt; s) = P(X &gt; t) — trong các phân phối liên tục chỉ phân phối mũ có tính này (phân phối hình học là bản rời rạc tương ứng)</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Với biến liên tục, xác suất là diện tích dưới mật độ: P(X = a) = 0, dấu &lt; hay ≤ không đổi đáp số, và mọi câu có thể quy về F(b) − F(a).</li>
<li>Mật độ phải có f ≥ 0 và diện tích bằng 1 — đó là cách tìm hằng số c; μ và V(X) lấy bằng tích phân, và E(h(X)) khác h(E(X)).</li>
<li>Ba họ phải thuộc: đều (tỉ lệ độ dài), chuẩn (chuẩn hoá Z rồi tra Φ, tính ngược cho phân vị), mũ (λ = 1/trung bình, đuôi e<sup>−λx</sup>, không nhớ).</li>
<li>Xấp xỉ chuẩn cho biến đếm chỉ khi np &gt; 5 và n(1 − p) &gt; 5 (hoặc λ &gt; 5), và LUÔN kèm hiệu chỉnh ±0.5.</li>
<li>Mốc dự án 3: kiểm mô hình bằng 68–95–99.7 (chuẩn) hoặc s ≈ x̄ (mũ), đặt xác suất mô hình cạnh tần suất đếm, và viết rõ chỗ mô hình lệch.</li>
<li>Mô phỏng Monte Carlo là cách "thấy" xác suất: tần suất dài hạn tiến về đáp số của công thức.</li>
</ul>

<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-11-quiz"><span class="lc-ico">📝</span><span class="lc-body"><span class="lc-title">Bài 4.11 — Kiểm tra Chương 4</span><span class="lc-sub">8 câu kiểu Progress Test; làm sau khi giải xong tám bài tập này.</span></span></a>
<a class="link-card" href="/exam?course=MAS291"><span class="lc-ico">🎯</span><span class="lc-body"><span class="lc-title">Phòng thi MAS291</span><span class="lc-sub">Đề PT và FE thật để luyện đúng dạng câu của chương 4.</span></span></a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-2-2-phan-phoi-ngoai-le"><span class="lc-ico">🧭</span><span class="lc-body"><span class="lc-title">Thống kê &amp; Khoa học dữ liệu — bài 2.2: phân phối, độ lệch và ngoại lệ</span><span class="lc-sub">Muốn học sâu: vì sao dữ liệu thật lệch phải, và xử lý đuôi dài thế nào.</span></span></a>
<a class="link-card" href="/courses/math-for-ml/learn?lessonSlug=math-ml-8-5-phan-phoi"><span class="lc-ico">🧭</span><span class="lc-body"><span class="lc-title">Toán cho ML — bài 8.5: các phân phối ML dùng</span><span class="lc-sub">Muốn học sâu: đều, chuẩn, Poisson… dưới góc nhìn học máy.</span></span></a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Python — mô-đun statistics</span><span class="lc-sub">NormalDist (cdf, inv_cdf), mean, stdev, quantiles: đủ cho mọi phép tính chuẩn của chương.</span></span></a>
<a class="link-card" href="https://www.itl.nist.gov/div898/handbook/eda/section3/eda3667.htm" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">NIST e-Handbook — phân phối mũ</span><span class="lc-sub">Đồ thị, công thức và ví dụ về phân phối mũ từ sổ tay thống kê kỹ thuật.</span></span></a>
</div>
`,
    },
    {
      title: "4.11 — Chapter 4 quiz|||4.11 — Kiểm tra Chương 4",
      slug: "mas291-d4-11-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu trắc nghiệm ôn chương 4: hàm mật độ, kỳ vọng/phương sai liên tục, phân phối đều, chuẩn (xuôi và ngược), xấp xỉ chuẩn có hiệu chỉnh liên tục, phân phối mũ.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 4 · Lesson 4.11 · Quiz — Montgomery Chapter 4 (FLM sessions 19–26)</span>
<h2>Eight questions that show whether Chapter 4 really stuck</h2>
<p class="lead">The questions follow the lesson order (4.4 → 4.9) and look like Progress Test and Final Exam items: numeric problems with answers to 4 decimal places. Work each one on paper first, then pick an option. Chapter 4 is the last probability chapter before descriptive statistics (Chapter 5).</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can find the constant c from ∫ f(x) dx = 1 and compute P(a &lt; X &lt; b) as an area (an integral), knowing P(X = a) = 0.</li>
<li>I can compute E(X) = ∫ x f(x) dx and V(X) = E(X²) − μ² for a density on an interval.</li>
<li>I know the continuous uniform formulas μ = (a + b)/2 and σ² = (b − a)²/12, and that σ is the square root.</li>
<li>I can standardise Z = (X − μ)/σ, use the table for P(a &lt; X &lt; b), and work backwards with x = μ + zσ.</li>
<li>I can approximate a binomial by a normal (np &gt; 5, n(1 − p) &gt; 5) and apply the ±0.5 continuity correction in the right direction.</li>
<li>I can turn "mean" into λ = 1/mean for the exponential, and use memorylessness P(T &gt; s + t | T &gt; s) = P(T &gt; t).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — the most-missed question: continuity correction (question 6).</strong> "Less than 57" for a count means X ≤ 56, so the boundary is 56.5, not 57 and not 57.5. Skipping the correction gives z = 1.4 and 0.9192, which looks perfectly reasonable. Ask yourself: which integers are included? Then put the boundary halfway to the next excluded integer.</p></div>
<h3>The chapter in one line</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">4.4</span><span class="lz-t">Density and CDF</span><span class="lz-d">Probability = area; ∫ f = 1 finds c; P(a &lt; X &lt; b) = F(b) − F(a).</span></div>
<div class="lz-step"><span class="lz-k">4.5</span><span class="lz-t">Mean, variance</span><span class="lz-d">E(X) = ∫ x f(x) dx; V(X) = E(X²) − μ².</span></div>
<div class="lz-step"><span class="lz-k">4.6</span><span class="lz-t">Continuous uniform</span><span class="lz-d">Flat density; μ = (a + b)/2, σ² = (b − a)²/12.</span></div>
<div class="lz-step"><span class="lz-k">4.7</span><span class="lz-t">Normal</span><span class="lz-d">Z = (X − μ)/σ forwards; x = μ + zσ backwards.</span></div>
<div class="lz-step"><span class="lz-k">4.8</span><span class="lz-t">Normal approximation</span><span class="lz-d">Binomial / Poisson → normal with ±0.5 correction.</span></div>
<div class="lz-step"><span class="lz-k">4.9</span><span class="lz-t">Exponential</span><span class="lz-d">λ = 1/mean; P(X &gt; x) = e<sup>−λx</sup>; memoryless.</span></div>
</div>
<h3>Keywords that tell you which model</h3>
<table><thead><tr><th>Keyword in the question</th><th>What it signals</th></tr></thead><tbody><tr><td>probability density function f(x), find c</td><td>∫ f(x) dx = 1; P(X = a) = 0 so &lt; and ≤ give the same answer.</td></tr><tr><td>uniformly distributed over [a, b]</td><td>continuous uniform: μ = (a + b)/2, σ² = (b − a)²/12.</td></tr><tr><td>is normally distributed … find the value / percentile / top 5%</td><td>normal; "find the value" means work backwards x = μ + zσ.</td></tr><tr><td>use the normal approximation … less than / at most</td><td>continuity correction: X &lt; k → k − 0.5, X ≤ k → k + 0.5.</td></tr><tr><td>exponential with mean … / given that it has already …</td><td>λ = 1/mean; memoryless property.</td></tr></tbody></table>
<p>Every answer in this quiz was verified with Python (see <code>01-quiz.py</code> in the lesson materials). Stuck on a question? Re-read the lesson named in the flow above.</p>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-10-lab"><span class="lc-ico">🧪</span><span class="lc-body"><span class="lc-title">Lesson 4.10 — Chapter 4 exercises</span><span class="lc-sub">Longer problems with full worked solutions, if the quiz showed a weak spot.</span></span></a>
<a class="link-card" href="/exam?course=MAS291"><span class="lc-ico">📝</span><span class="lc-body"><span class="lc-title">Practice exams for MAS291</span><span class="lc-sub">More real-style Progress Test and Final Exam questions.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 4 · Bài 4.11 · Kiểm tra — Montgomery Chương 4 (FLM buổi 19–26)</span>
<h2>Tám câu cho thấy Chương 4 đã thật sự đọng lại chưa</h2>
<p class="lead">Các câu theo thứ tự bài (4.4 → 4.9) và giống câu Progress Test / Final Exam: bài toán có số, đáp số 4 chữ số thập phân. Hãy làm từng câu ra giấy trước rồi mới chọn phương án. Chương 4 là chương xác suất cuối cùng trước phần thống kê mô tả (Chương 5).</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi tìm được hằng số c từ ∫ f(x) dx = 1 (hàm mật độ — density) và tính P(a &lt; X &lt; b) như một diện tích (tích phân), biết P(X = a) = 0.</li>
<li>Tôi tính được E(X) = ∫ x f(x) dx (∫ đọc là "tích phân", nghĩa là cộng liên tục) và V(X) = E(X²) − μ² cho mật độ trên một đoạn.</li>
<li>Tôi nhớ công thức phân phối đều liên tục (continuous uniform) μ = (a + b)/2, σ² = (b − a)²/12 và σ là căn bậc hai của phương sai.</li>
<li>Tôi chuẩn hoá được Z = (X − μ)/σ, tra bảng cho P(a &lt; X &lt; b), và tính ngược x = μ + zσ.</li>
<li>Tôi xấp xỉ được nhị thức bằng chuẩn (np &gt; 5, n(1 − p) &gt; 5) và áp hiệu chỉnh liên tục (continuity correction) ±0.5 đúng chiều.</li>
<li>Tôi đổi "trung bình" thành λ = 1/trung bình cho phân phối mũ (exponential), và dùng tính không nhớ (memoryless) P(T &gt; s + t | T &gt; s) = P(T &gt; t).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — câu hay sai nhất: hiệu chỉnh liên tục (câu 6).</strong> "Less than 57" (nhỏ hơn 57) với một số đếm nghĩa là X ≤ 56, nên cận là 56.5 — không phải 57, cũng không phải 57.5. Bỏ hiệu chỉnh cho z = 1.4 và 0.9192, trông vẫn rất hợp lý. Hãy tự hỏi: những số nguyên nào được tính? Rồi đặt cận ở giữa số cuối được tính và số đầu bị loại.</p></div>
<h3>Mạch chương 4 trong một dòng</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">4.4</span><span class="lz-t">Mật độ và CDF</span><span class="lz-d">Xác suất = diện tích; ∫ f = 1 tìm c; P(a &lt; X &lt; b) = F(b) − F(a).</span></div>
<div class="lz-step"><span class="lz-k">4.5</span><span class="lz-t">Kỳ vọng, phương sai</span><span class="lz-d">E(X) = ∫ x f(x) dx; V(X) = E(X²) − μ².</span></div>
<div class="lz-step"><span class="lz-k">4.6</span><span class="lz-t">Đều liên tục</span><span class="lz-d">Mật độ phẳng; μ = (a + b)/2, σ² = (b − a)²/12.</span></div>
<div class="lz-step"><span class="lz-k">4.7</span><span class="lz-t">Chuẩn</span><span class="lz-d">Z = (X − μ)/σ xuôi; x = μ + zσ ngược.</span></div>
<div class="lz-step"><span class="lz-k">4.8</span><span class="lz-t">Xấp xỉ chuẩn</span><span class="lz-d">Nhị thức / Poisson → chuẩn, hiệu chỉnh ±0.5.</span></div>
<div class="lz-step"><span class="lz-k">4.9</span><span class="lz-t">Mũ</span><span class="lz-d">λ = 1/trung bình; P(X &gt; x) = e<sup>−λx</sup>; không nhớ.</span></div>
</div>
<h3>Từ khoá báo hiệu mô hình</h3>
<table><thead><tr><th>Từ khoá trong đề</th><th>Báo hiệu</th></tr></thead><tbody><tr><td>probability density function f(x), find c</td><td>∫ f(x) dx = 1; P(X = a) = 0 nên &lt; và ≤ cho cùng đáp số.</td></tr><tr><td>uniformly distributed over [a, b]</td><td>đều liên tục: μ = (a + b)/2, σ² = (b − a)²/12.</td></tr><tr><td>is normally distributed … find the value / percentile / top 5%</td><td>chuẩn; "find the value" (tìm giá trị) là tính ngược x = μ + zσ.</td></tr><tr><td>use the normal approximation … less than / at most</td><td>hiệu chỉnh liên tục: X &lt; k → k − 0.5, X ≤ k → k + 0.5.</td></tr><tr><td>exponential with mean … / given that it has already …</td><td>λ = 1/trung bình; tính không nhớ.</td></tr></tbody></table>
<p>Mọi đáp án của bài kiểm tra này đã được kiểm bằng Python (tệp <code>01-quiz.py</code> trong tài liệu bài). Kẹt ở câu nào thì đọc lại bài tương ứng trong mạch trên.</p>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-10-lab"><span class="lc-ico">🧪</span><span class="lc-body"><span class="lc-title">Bài 4.10 — Bài tập chương 4</span><span class="lc-sub">Bài dài hơn có lời giải từng bước, nếu quiz lộ ra chỗ yếu.</span></span></a>
<a class="link-card" href="/exam?course=MAS291"><span class="lc-ico">📝</span><span class="lc-body"><span class="lc-title">Phòng thi MAS291</span><span class="lc-sub">Thêm câu Progress Test và Final Exam kiểu đề thật.</span></span></a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A continuous random variable X has density f(x) = c·x² for 0 ≤ x ≤ 2 and f(x) = 0 elsewhere. What is P(X > 1.5)?|||Biến ngẫu nhiên liên tục X có hàm mật độ f(x) = c·x² với 0 ≤ x ≤ 2 và f(x) = 0 ở ngoài. Xác suất P(X > 1.5) là bao nhiêu?",
            "options": [
              "0.4219|||0.4219",
              "0.7500|||0.7500",
              "0.5781|||0.5781",
              "0.2500|||0.2500"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: ∫₀² c·x² dx = 8c/3 = 1 nên c = 3/8 = 0.375. P(X > 1.5) = 1 − (1.5³/8) = 1 − 0.4219 = 0.5781. 0.4219 is the complement P(X < 1.5); 0.7500 and 0.2500 treat X as uniform (a length ratio), but the density is not flat.|||VI: ∫₀² c·x² dx = 8c/3 = 1 nên c = 3/8 = 0.375. P(X > 1.5) = 1 − (1.5³/8) = 1 − 0.4219 = 0.5781. 0.4219 là phần bù P(X < 1.5); 0.7500 và 0.2500 coi X là đều (tỉ lệ độ dài), nhưng mật độ không phẳng."
          },
          {
            "question": "A continuous random variable X has density f(x) = 0.5x for 0 ≤ x ≤ 2 and 0 elsewhere. Find V(X).|||Biến ngẫu nhiên liên tục X có mật độ f(x) = 0.5x với 0 ≤ x ≤ 2 và 0 ở ngoài. Tính V(X).",
            "options": [
              "0.2222|||0.2222",
              "0.6667|||0.6667",
              "1.3333|||1.3333",
              "2.0000|||2.0000"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: E(X) = ∫ x·0.5x dx = 4/3 = 1.3333; E(X²) = ∫ x²·0.5x dx = 2. V(X) = E(X²) − μ² = 2 − 1.7778 = 0.2222. 2.0000 is E(X²) (forgot to subtract μ²); 1.3333 is the mean; 0.6667 = E(X²) − μ (forgot to square μ).|||VI: E(X) = ∫ x·0.5x dx = 4/3 = 1.3333; E(X²) = ∫ x²·0.5x dx = 2. V(X) = E(X²) − μ² = 2 − 1.7778 = 0.2222. 2.0000 là E(X²) (quên trừ μ²); 1.3333 là kỳ vọng; 0.6667 = E(X²) − μ (quên bình phương μ)."
          },
          {
            "question": "The waiting time X of a job in a queue is continuous uniform on [4, 10] minutes. What is the standard deviation of X?|||Thời gian chờ X của một job trong hàng đợi là phân phối đều liên tục trên [4, 10] phút. Độ lệch chuẩn của X là bao nhiêu?",
            "options": [
              "3.0000|||3.0000",
              "0.5000|||0.5000",
              "1.5000|||1.5000",
              "1.7321|||1.7321"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: σ² = (b − a)²/12 = 36/12 = 3, so σ = √3 = 1.7321. 3.0000 is the variance (forgot the square root); 0.5000 = (b − a)/12 and 1.5000 = (b − a)/4 come from half-remembering the formula.|||VI: σ² = (b − a)²/12 = 36/12 = 3, nên σ = √3 = 1.7321. 3.0000 là phương sai (quên căn); 0.5000 = (b − a)/12 và 1.5000 = (b − a)/4 là do nhớ nửa vời công thức."
          },
          {
            "question": "API response time is normally distributed with mean 120 ms and standard deviation 10 ms. Find P(105 < X < 130). Let P(Z < 1) = 0.8413, P(Z < 1.5) = 0.9332.|||Thời gian phản hồi API có phân phối chuẩn, trung bình 120 ms, độ lệch chuẩn 10 ms. Tính P(105 < X < 130). Cho P(Z < 1) = 0.8413, P(Z < 1.5) = 0.9332.",
            "options": [
              "0.9082|||0.9082",
              "0.7745|||0.7745",
              "0.0918|||0.0918",
              "0.8413|||0.8413"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: z = (105 − 120)/10 = −1.5 and z = (130 − 120)/10 = 1. P = Φ(1) − Φ(−1.5) = 0.8413 − (1 − 0.9332) = 0.7745. 0.9082 adds the two instead of subtracting; 0.0918 = Φ(1.5) − Φ(1) uses the wrong interval; 0.8413 forgets the lower end.|||VI: z = (105 − 120)/10 = −1.5 và z = (130 − 120)/10 = 1. P = Φ(1) − Φ(−1.5) = 0.8413 − (1 − 0.9332) = 0.7745. 0.9082 là cộng thay vì trừ; 0.0918 = Φ(1.5) − Φ(1) là sai đoạn; 0.8413 quên cận dưới."
          },
          {
            "question": "Exam scores are normal with mean 70 and standard deviation 8. A student needs a score that only the top 5% reach. What is the minimum score? Let z0.05 = 1.645.|||Điểm thi có phân phối chuẩn, trung bình 70, độ lệch chuẩn 8. Cần điểm tối thiểu mà chỉ 5% cao nhất đạt được. Điểm đó là bao nhiêu? Cho z0.05 = 1.645.",
            "options": [
              "56.8400|||56.8400",
              "71.6450|||71.6450",
              "13.1600|||13.1600",
              "83.1600|||83.1600"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: Working backwards: x = μ + zσ = 70 + 1.645 · 8 = 83.16. 56.84 is the bottom 5% (wrong sign); 71.645 forgets to multiply by σ; 13.16 is only zσ without adding μ.|||VI: Tính ngược: x = μ + zσ = 70 + 1.645 · 8 = 83.16. 56.84 là 5% thấp nhất (sai dấu); 71.645 quên nhân σ; 13.16 chỉ là zσ, chưa cộng μ."
          },
          {
            "question": "A cache serves each of 100 independent requests as a hit with probability 0.5. Use the normal approximation with continuity correction to find P(X < 57), where X is the number of hits. Let P(Z < 1.3) = 0.9032, P(Z < 1.4) = 0.9192, P(Z < 1.5) = 0.9332.|||Bộ nhớ đệm trả về 'hit' cho mỗi trong 100 request độc lập với xác suất 0.5. Dùng xấp xỉ chuẩn có hiệu chỉnh liên tục tính P(X < 57), X là số hit. Cho P(Z < 1.3) = 0.9032, P(Z < 1.4) = 0.9192, P(Z < 1.5) = 0.9332.",
            "options": [
              "0.9032|||0.9032",
              "0.9192|||0.9192",
              "0.9332|||0.9332",
              "0.0968|||0.0968"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: X < 57 means X ≤ 56, so use 56.5: z = (56.5 − 50)/5 = 1.3, P = 0.9032. 0.9332 uses 57.5 (that is P(X ≤ 57)); 0.9192 skips the correction (z = 1.4); 0.0968 is the complement.|||VI: X < 57 nghĩa là X ≤ 56, nên dùng 56.5: z = (56.5 − 50)/5 = 1.3, P = 0.9032. 0.9332 dùng 57.5 (đó là P(X ≤ 57)); 0.9192 bỏ hiệu chỉnh (z = 1.4); 0.0968 là phần bù."
          },
          {
            "question": "The time between two requests to a server is exponential with mean 2 seconds. What is the probability that the gap is between 1 and 4 seconds?|||Thời gian giữa hai request tới máy chủ có phân phối mũ với trung bình 2 giây. Xác suất khoảng cách nằm giữa 1 và 4 giây là bao nhiêu?",
            "options": [
              "0.1350|||0.1350",
              "0.4712|||0.4712",
              "0.5288|||0.5288",
              "0.6065|||0.6065"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: λ = 1/mean = 0.5 per second. P(1 < X < 4) = e^(−0.5) − e^(−2) = 0.6065 − 0.1353 = 0.4712. 0.6065 is just P(X > 1); 0.5288 is the complement; 0.1350 comes from using λ = 2 (the mean) instead of 1/2.|||VI: λ = 1/trung bình = 0.5 mỗi giây. P(1 < X < 4) = e^(−0.5) − e^(−2) = 0.6065 − 0.1353 = 0.4712. 0.6065 chỉ là P(X > 1); 0.5288 là phần bù; 0.1350 do dùng λ = 2 (chính là trung bình) thay vì 1/2."
          },
          {
            "question": "A component's lifetime T (years) is exponential with mean 5. It has already worked 2 years. What is the probability it works at least 6 years in total, i.e. P(T > 6 | T > 2)?|||Tuổi thọ T (năm) của một linh kiện có phân phối mũ với trung bình 5. Nó đã chạy được 2 năm. Xác suất nó chạy tổng cộng ít nhất 6 năm, tức P(T > 6 | T > 2), là bao nhiêu?",
            "options": [
              "0.3012|||0.3012",
              "0.5507|||0.5507",
              "0.4493|||0.4493",
              "0.0183|||0.0183"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: Memoryless: P(T > 6 | T > 2) = P(T > 4) = e^(−4/5) = 0.4493. 0.3012 = P(T > 6) ignores the 2 years already survived; 0.5507 is the complement P(T ≤ 4); 0.0183 = e^(−4) forgets λ = 1/5.|||VI: Tính không nhớ: P(T > 6 | T > 2) = P(T > 4) = e^(−4/5) = 0.4493. 0.3012 = P(T > 6) bỏ qua 2 năm đã sống; 0.5507 là phần bù P(T ≤ 4); 0.0183 = e^(−4) quên λ = 1/5."
          }
        ]
      },
    },
  ],
};
