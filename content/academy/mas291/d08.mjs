/**
 * MAS291 — chương 8 (bài MỚI đi sâu). SINH bởi ghep.mjs (scratchpad agy-a-MAS291) 2026-12-01T06:53.
 * Soạn: Gemini (Antigravity) theo BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200) · soát kiến thức Claude Sonnet 5.5 (agy).
 * Sửa ở out/ của làn rồi ghép lại — đừng sửa tay. GIỮ slug (seed neo bằng slug).
 */
export default {
  vao: 8,
  lessons: [
    {
      title: "8.2 — The logic of hypothesis testing: H₀ and H₁, type I and II errors, α, β and power|||8.2 — Logic của kiểm định: H₀ và H₁, sai lầm loại I và II, α, β và lực kiểm định",
      slug: "mas291-d8-2-nen-kiem-dinh",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Kiểm định giả thuyết như một phiên toà: đặt H₀/H₁ từ câu chữ đề, miền bác bỏ, sai lầm loại I/II, tính α, β và lực, tác dụng của n.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 8 · Lesson 8.2 · Montgomery section 9.1 — Tests of Hypotheses · FLM sessions 41–42</span>
<h2>Hypothesis testing works like a trial: set up H₀ and H₁, understand the two kinds of error, then compute α, β and power</h2>
<p class="lead">You measure x̄ = 212 ms while the API promises 200 ms. Is it really slower, or is that just the luck of the sample? Hypothesis testing is the rulebook for answering that without fooling yourself. This lesson teaches the "logic" before the calculations of lesson 8.3: how to write H₀/H₁ from the wording of a question, the rejection region, the two kinds of error, α, β, power 1 − β, what happens when n grows, and why "fail to reject" never means "H₀ is true".</p>
<div class="callout ok"><strong>This lesson corresponds to:</strong> Montgomery &amp; Runger section <strong>9.1 Hypothesis Testing</strong> (stating hypotheses, tests, one- and two-sided, type I/II errors; sub-section numbers differ slightly between editions). FLM <strong>sessions 41–42</strong>, CLO8; on this website the chapter is numbered Chapter 8. Needed from before: the distribution of x̄ and the CLT in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-4-clt-di-sau">lesson 6.4</a>, reading normal areas in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-7-chuan-di-sau">lesson 4.7</a>, confidence intervals in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-3-ci-biet-sigma">lesson 7.3</a>. Older summary: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-kiem-dinh-gia-thuyet">lesson 8.1 (the testing procedure)</a>. Next lesson: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-3-kiem-dinh-z">8.3 — test statistic, critical value and P-value</a> (this lesson does NOT teach the P-value yet, only the logic).</div>

<h3>0. Read the symbols and keywords before the lesson</h3>
<p>Each symbol is an ordinary sentence. Read each line aloud once.</p>
<div class="kv-grid">
<div class="kv"><span class="k">H₀ (read "H-naught"), null hypothesis</span><span class="v">what we provisionally believe: "nothing changed", "exactly as promised". Always written with an equals sign, e.g. H₀: μ = 200.</span></div>
<div class="kv"><span class="k">H₁ (read "H-one"), alternative hypothesis</span><span class="v">what we suspect and want to prove. Uses one of three signs: ≠ (two-sided), &gt; (right), &lt; (left). H₁ never contains =.</span></div>
<div class="kv"><span class="k">μ₀ (read "mu-naught")</span><span class="v">the value H₀ claims for μ (the number in the promise, e.g. 200 ms).</span></div>
<div class="kv"><span class="k">x̄ (read "x-bar"), σ, n</span><span class="v">sample mean, population standard deviation (known in this lesson), sample size. σ/√n is the standard error of x̄: how much x̄ wobbles around μ.</span></div>
<div class="kv"><span class="k">α (read "alpha"), significance level</span><span class="v">the probability we accept of wrongly rejecting a true H₀. CHOSEN in advance by the tester (often 0.05).</span></div>
<div class="kv"><span class="k">β (read "beta")</span><span class="v">the probability of a miss: H₀ is false yet we fail to reject it. Not freely chosen: it is determined by the true μ, n, α and σ.</span></div>
<div class="kv"><span class="k">1 − β, power</span><span class="v">the probability of correctly detecting that H₀ is false.</span></div>
<div class="kv"><span class="k">δ (read "delta")</span><span class="v">the true shift: δ = μ − μ₀, the gap between the true value and the value H₀ states.</span></div>
<div class="kv"><span class="k">Φ(z) (read "phi of z"), z<sub>α</sub></span><span class="v">Φ(z) = P(Z ≤ z), the area left of z under the standard normal curve (the normal table). z<sub>α</sub> is the point with area α in the RIGHT tail (z<sub>0.05</sub> = 1.645).</span></div>
<div class="kv"><span class="k">reject H₀ / fail to reject H₀</span><span class="v">Montgomery and the exams use exactly "fail to reject", NEVER "accept".</span></div>
</div>
<p>English keywords in a question that signal H₁ (you will use this table in section 3):</p>
<table>
<thead><tr><th>Keyword in the question</th><th>Meaning</th><th>H₁ is</th></tr></thead>
<tbody>
<tr><td>differs from, has changed, is not equal to, "is it 65%?"</td><td>different, changed</td><td>μ ≠ μ₀ (two-sided)</td></tr>
<tr><td>exceeds, more than, greater, higher, increase, longer</td><td>above, larger, increase</td><td>μ &gt; μ₀ (right side)</td></tr>
<tr><td>does not exceed, at most, no more than</td><td>a promise of ≤</td><td>μ &gt; μ₀ (we test whether the promise is broken)</td></tr>
<tr><td>less than, fewer, smaller, lower, decrease, shorter</td><td>below, smaller, decrease</td><td>μ &lt; μ₀ (left side)</td></tr>
<tr><td>at least, no fewer than, not less than</td><td>a promise of ≥</td><td>μ &lt; μ₀ (we test whether the promise is broken)</td></tr>
</tbody>
</table>

<h3>1. The courtroom picture: innocent until proven guilty</h3>
<p>In a criminal trial the defendant is presumed <strong>innocent</strong>. The prosecutor must bring evidence strong enough ("beyond reasonable doubt") before the court declares guilt. If the evidence is weak, the verdict is "not guilty / insufficient evidence", NOT "the defendant is surely innocent". Hypothesis testing has exactly that structure.</p>
<table>
<thead><tr><th>Courtroom</th><th>Hypothesis test</th></tr></thead>
<tbody>
<tr><td>Defendant is innocent (default)</td><td>H₀ is true (default): the API meets its 200 ms promise</td></tr>
<tr><td>Prosecutor wants to prove guilt</td><td>H₁: the API is slower than 200 ms (what we suspect)</td></tr>
<tr><td>Evidence</td><td>the sample data (x̄)</td></tr>
<tr><td>"Beyond reasonable doubt"</td><td>x̄ lands in the rejection region (so far from μ₀ that H₀ can hardly explain it)</td></tr>
<tr><td>Declare guilty</td><td>reject H₀</td></tr>
<tr><td>Declare insufficient evidence</td><td>fail to reject H₀</td></tr>
<tr><td>Convict an innocent person</td><td>type I error (probability α)</td></tr>
<tr><td>Free a guilty person</td><td>type II error (probability β)</td></tr>
</tbody>
</table>
<p><strong>Why is "innocent" the H₀?</strong> Because society treats convicting the innocent as worse than freeing the guilty, so the burden of proof sits with the accuser. Statistics does the same: we announce "there is an effect" only when the data are strong enough, and the probability of announcing it wrongly is capped at the small α we choose. What we want to prove always goes into H₁.</p>
<p><strong>What if…?</strong> If a court convicted on mere "slight suspicion", wrongful convictions would be frequent (large α) but few guilty people would walk free (small β). If it demanded near-absolute proof, wrongful convictions would be rare (small α) but many guilty people would walk free (large β). The two errors move like a seesaw; section 7 gives you the numbers.</p>
<p><strong>Everyday example at FPTU.</strong> Your SWP391 project runs CI. A green test suite means "no bug found yet", not "certainly no bugs left". Tests that fail to catch a bug (fail to reject H₀: "the code is correct") do not prove the code is correct. That is exactly section 8.</p>

<h3>2. Why we need a test: x̄ always wobbles</h3>
<p>Suppose the cuongthai.com backend promises a mean response time of 200 ms for one endpoint, with known standard deviation σ = 40 ms (assumed numbers). You time 16 requests and get x̄ = 212 ms. Is it really slower? Recall from lesson 6.4: even if μ is exactly 200, the x̄ of 16 requests still wobbles around 200 with standard error σ/√n = 40/√16 = 10 ms. A 12 ms gap is only a bit more than one standard error: it could easily be luck. But if you had measured x̄ = 240, that is 4 standard errors away, far too strange if μ = 200.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Assume H₀ is true</span><span class="lz-d">Provisionally believe μ = μ₀ (the defendant is innocent).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Ask "is this x̄ strange?"</span><span class="lz-d">If H₀ is true, x̄ is spread around μ₀ with wobble σ/√n. Measure how many wobbles x̄ is from μ₀.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Strange beyond the cutoff: reject</span><span class="lz-d">The cutoff is set by α: strange enough that it would happen only with probability α if H₀ were true.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">State the conclusion</span><span class="lz-d">Reject H₀ ⇒ evidence for H₁. Fail to reject ⇒ insufficient evidence (not "H₀ is true").</span></div>
</div>

<h3>3. Writing H₀ and H₁ from the wording (the most frequent exam question)</h3>
<p>Exams do not hand you H₀/H₁; you translate a sentence into symbols. Use three rules:</p>
<div class="callout ok"><ol>
<li><strong>H₀ always has an equals sign</strong> (Montgomery: H₀: μ = μ₀), even when the wording says "at least" or "at most". An option with H₀ of the form "μ &gt; …" or "μ ≠ …" is a wrong option.</li>
<li><strong>H₁ is what the question wants to check or prove,</strong> written with exactly one of ≠, &gt;, &lt;. It is "everything else" when the promise is broken.</li>
<li><strong>Choose the side from the WORDS, not from the data.</strong> If you see x̄ below μ₀ and only then choose H₁: μ &lt; μ₀, you picked the hypothesis after looking at the evidence, which is cheating (your real α becomes larger than the one you claim).</li>
</ol></div>
<table>
<thead><tr><th>Wording in the question</th><th>H₀</th><th>H₁</th><th>Type</th></tr></thead>
<tbody>
<tr><td>"The average age of men is higher than that of women" (μ₁ versus μ₂)</td><td>μ₁ = μ₂</td><td>μ₁ &gt; μ₂</td><td>right-sided</td></tr>
<tr><td>"claims the average saturated fat does not exceed 1.6 g" (promise ≤ 1.6)</td><td>μ = 1.6</td><td>μ &gt; 1.6</td><td>right-sided</td></tr>
<tr><td>"claims the product will increase output by at least 20 kWh" (promise ≥ 20)</td><td>μ = 20</td><td>μ &lt; 20</td><td>left-sided</td></tr>
<tr><td>"fewer than 12 in ten thousand are unable to produce light" (p = proportion)</td><td>p = 0.0012</td><td>p &lt; 0.0012</td><td>left-sided</td></tr>
<tr><td>"claims that 65% of residences are 3-bedroom" (check whether it is true)</td><td>p = 0.65</td><td>p ≠ 0.65</td><td>two-sided</td></tr>
<tr><td>"is there evidence the mean weight differs from last year?"</td><td>μ = 15.4</td><td>μ ≠ 15.4</td><td>two-sided</td></tr>
</tbody>
</table>
<p>Watch the phrase "fewer than 12 in ten thousand": 12 in ten thousand is 12/10000 = 0.0012, not 0.12 or 0.012. A wrong unit conversion is a hidden trap.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Underline the number in the sentence</div><div class="lz-nsub">The number attached to the promise or comparison is μ₀ (or p₀). Convert percentages to decimals.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Write H₀: parameter = μ₀</div><div class="lz-nsub">Always an equals sign. The parameter is μ (mean) or p (proportion) depending on "average" or "proportion".</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Find the keyword that picks H₁'s sign</div><div class="lz-nsub">Use the table in section 0: higher/exceeds ⇒ &gt;; fewer/lower ⇒ &lt;; differs/changed ⇒ ≠; "at most" ⇒ &gt;; "at least" ⇒ &lt;.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Read it back in words</div><div class="lz-nsub">"I reject H₀ only when the data support H₁ strongly." If that sentence sounds absurd, you picked the wrong side.</div></div></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — choosing H₁ from the sample number, or putting = into H₁.</strong> With "at least 20 kWh, the sample mean is 19", many people choose H₁: μ &lt; 20 because 19 &lt; 20. The answer is right but the reasoning is wrong; choose it from "at least" (a promise of ≥, so we test whether it is broken ⇒ &lt;). And H₁: μ = 20 or H₀: μ ≠ 20 is always wrong: the equals sign belongs to H₀.</p></div>

<h3>4. Rejection region and critical value</h3>
<p>When H₀ is true, x̄ is normal around μ₀ with wobble σ/√n (true if the population is normal, or if n is large by the CLT). Standardise to see how many "wobbles" x̄ is from μ₀:</p>
<div class="formula"><span class="lbl">Test statistic z (σ known)</span>z<sub>0</sub> = (x̄ − μ<sub>0</sub>) / (σ / √n)</div>
<ul>
<li><strong>z<sub>0</sub> (read "z-naught")</strong>: the number of standard errors by which x̄ lies from μ₀ (signed: positive means x̄ is above μ₀).</li>
<li><strong>x̄</strong>: the observed sample mean. <strong>μ<sub>0</sub></strong>: the value H₀ states. <strong>σ</strong>: the known population standard deviation. <strong>n</strong>: sample size.</li>
<li><strong>Conditions:</strong> σ known, and (a normal population or large n). If σ is unknown you must use t (lesson 8.4).</li>
</ul>
<p>If H₀ is true then z<sub>0</sub> ~ N(0, 1). The rejection region (critical region) is the set of z<sub>0</sub> values so "strange" that the probability of landing there when H₀ is true is exactly α. The boundary point is the critical value.</p>
<table>
<thead><tr><th>H₁</th><th>Rejection region (in z<sub>0</sub>)</th><th>Area α sits in</th></tr></thead>
<tbody>
<tr><td>μ &gt; μ₀ (right)</td><td>z<sub>0</sub> &gt; z<sub>α</sub></td><td>the right tail, all of α</td></tr>
<tr><td>μ &lt; μ₀ (left)</td><td>z<sub>0</sub> &lt; −z<sub>α</sub></td><td>the left tail, all of α</td></tr>
<tr><td>μ ≠ μ₀ (two-sided)</td><td>z<sub>0</sub> &gt; z<sub>α/2</sub> or z<sub>0</sub> &lt; −z<sub>α/2</sub></td><td>both tails, α/2 each</td></tr>
</tbody>
</table>
<p><strong>Intuition.</strong> Because a two-sided test splits α between two tails, its critical value is larger than the one-sided value for the same α (1.96 versus 1.645 at α = 0.05). Think of α = 0.05 as a "false-alarm budget": a one-sided test spends all 5% in one tail, so the cutoff is closer to the centre; a two-sided test spends 2.5% per tail, so the cutoffs sit farther out. In return, the two-sided test catches a shift in either direction, while a one-sided test is "deaf" to the opposite direction.</p>
<p>The same rule can be written directly on x̄: reject if x̄ exceeds c = μ₀ + z<sub>α</sub>·σ/√n (right-sided). This form is very convenient for computing β. Frequently used z values, computed by Python with NormalDist so that you can compare with the table:</p>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
print("Bảng z tới hạn (diện tích α ở đuôi phải):")
for a in [0.10, 0.05, 0.025, 0.01, 0.005]:
    print("z_" + str(a), "=", round(Z.inv_cdf(1 - a), 4))

mu0, sigma, n, alpha = 100, 15, 25, 0.05
se = sigma / n ** 0.5
k = lambda mu: (mu - mu0) * n ** 0.5 / sigma

# H1: μ &gt; μ0, true μ = 106
c = mu0 + Z.inv_cdf(1 - alpha) * se
print("H1: μ &gt; μ0 | trực tiếp:", round(Z.cdf((c - 106) / se), 4), "| công thức:", round(Z.cdf(Z.inv_cdf(1 - alpha) - k(106)), 4))

# H1: μ &lt; μ0, true μ = 94
c = mu0 - Z.inv_cdf(1 - alpha) * se
print("H1: μ &lt; μ0 | trực tiếp:", round(1 - Z.cdf((c - 94) / se), 4), "| công thức:", round(1 - Z.cdf(-Z.inv_cdf(1 - alpha) - k(94)), 4))

# H1: μ ≠ μ0, true μ = 106
za2 = Z.inv_cdf(1 - alpha / 2)
lo, hi = mu0 - za2 * se, mu0 + za2 * se
print("H1: μ ≠ μ0 | trực tiếp:", round(Z.cdf((hi - 106) / se) - Z.cdf((lo - 106) / se), 4), "| công thức:", round(Z.cdf(za2 - k(106)) - Z.cdf(-za2 - k(106)), 4))</code></pre>
<div class="out">Bảng z tới hạn (diện tích α ở đuôi phải):
z_0.1 = 1.2816
z_0.05 = 1.6449
z_0.025 = 1.96
z_0.01 = 2.3263
z_0.005 = 2.5758
H1: μ &gt; μ0 | trực tiếp: 0.3612 | công thức: 0.3612
H1: μ &lt; μ0 | trực tiếp: 0.3612 | công thức: 0.3612
H1: μ ≠ μ0 | trực tiếp: 0.484 | công thức: 0.484</div>
<p>The values z<sub>0.10</sub> = 1.2816, z<sub>0.05</sub> = 1.6449, z<sub>0.025</sub> = 1.96, z<sub>0.01</sub> = 2.33 and z<sub>0.005</sub> = 2.576 are worth memorising. Exams usually supply "Let z<sub>0.05</sub> = 1.645". The last three lines of the output check the β formulas of section 6; leave them for now and they will make sense there.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting the sign of a left-sided critical value.</strong> For H₁: μ &lt; μ₀ the critical value is <strong>−z<sub>α</sub></strong> (negative). Picking +2.05 for a "less than" question is wrong. Also note that Montgomery's z<sub>α</sub> is the point with area α in the RIGHT tail; two-sided tests use z<sub>α/2</sub>, not z<sub>α</sub>.</p></div>

<h3>5. The two kinds of error: the 2×2 table</h3>
<p>Your decision has only two outcomes (reject or not) and the truth has two possibilities (H₀ true or false) ⇒ four cells. Two cells are correct decisions, two are errors.</p>
<table>
<thead><tr><th></th><th>Truth: H₀ is true</th><th>Truth: H₀ is false</th></tr></thead>
<tbody>
<tr><td><strong>Reject H₀</strong></td><td>Type I error. Probability α. "False alarm", convicting the innocent.</td><td>Correct decision. Probability 1 − β = power.</td></tr>
<tr><td><strong>Fail to reject H₀</strong></td><td>Correct decision. Probability 1 − α.</td><td>Type II error. Probability β. "A miss", freeing the guilty.</td></tr>
</tbody>
</table>
<div class="formula"><span class="lbl">Definitions of α, β and power (Montgomery 9.1)</span>α = P(reject H<sub>0</sub> | H<sub>0</sub> true)<br>β = P(fail to reject H<sub>0</sub> | H<sub>0</sub> false)<br>power = 1 − β = P(reject H<sub>0</sub> | H<sub>0</sub> false)</div>
<ul>
<li><strong>The bar | is read "given that"</strong>: P(A | B) is the probability of A in the world where B has happened (lesson 2.5). The two errors live in TWO different worlds: α is computed in the world where H₀ is true, β in the world where H₀ is false.</li>
<li><strong>You choose α.</strong> Choose it before looking at the data; commonly 0.05, 0.01 or 0.10.</li>
<li><strong>You cannot choose β directly.</strong> It depends on "how H₀ is false": a true μ of 205 or of 240 gives very different β (section 6). "H₀ is false" is a whole set of values, so to compute β you must fix one specific true value.</li>
</ul>
<p><strong>Link to confidence intervals (lesson 7.3):</strong> 1 − α = P(fail to reject | H₀ true) is the confidence level. α = 0.05 matches a 95% confidence interval. The same 0.05, two views.</p>
<p><strong>Think of an alerting system.</strong> You set an alert "page the on-call engineer when p95 exceeds the threshold". A type I error is a pager ringing at night while the system is fine (the engineer gets tired and starts ignoring it). A type II error is a broken system while the pager stays silent (an incident drags on unnoticed). When type II consequences are worse (aircraft, medical devices, phishing filters) people accept a larger α to reduce β; when type I is costlier (stopping a production line, recalling a product) they tighten α. Attacker's angle: a phishing sender deliberately makes a message look like ordinary mail, in other words tries to push the filter's β up.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — thinking α + β = 1 or β = 1 − α.</strong> Wrong. α and β are conditional probabilities in TWO different worlds, so they are not complements. The complementary pairs are α with 1 − α (same world, H₀ true), and β with 1 − β = power (same world, H₀ false). Also do not confuse "power = 1 − α".</p></div>

<h3>6. Computing β for a specific true value (z-test)</h3>
<p>Picture two bell curves: one centred at μ₀ (the H₀ world), one centred at the true μ (the H₁ world). The rejection cutoff c is a vertical line. α is the part of the H₀ bell on the "reject" side. β is the part of the true bell on the "do not reject" side. The more the bells overlap (true μ close to μ₀), the larger β: the data can hardly tell the two worlds apart.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">From α find the cutoff c in x̄ units</div><div class="lz-nsub">Right-sided: c = μ₀ + z<sub>α</sub>·σ/√n. Two-sided: two cutoffs μ₀ ± z<sub>α/2</sub>·σ/√n.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Move into the true world</div><div class="lz-nsub">In the true-μ world, x̄ ~ N(true μ, σ²/n): standardise (c − true μ)/(σ/√n).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">β = the area on the "do not reject" side</div><div class="lz-nsub">Right-sided: β = P(x̄ ≤ c). Two-sided: β = P(low ≤ x̄ ≤ high).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Power = 1 − β</div><div class="lz-nsub">Check: β ∈ [0, 1], and when the true μ = μ₀ the power must equal exactly α.</div></div></div>
</div>
<div class="formula"><span class="lbl">β by formula (Montgomery 9.1, σ known; δ = μ − μ₀)</span>H<sub>1</sub>: μ &gt; μ<sub>0</sub>: β = Φ(z<sub>α</sub> − δ√n / σ)<br>H<sub>1</sub>: μ &lt; μ<sub>0</sub>: β = 1 − Φ(−z<sub>α</sub> − δ√n / σ)<br>H<sub>1</sub>: μ ≠ μ<sub>0</sub>: β = Φ(z<sub>α/2</sub> − δ√n / σ) − Φ(−z<sub>α/2</sub> − δ√n / σ)</div>
<ul>
<li><strong>δ√n/σ</strong> is how far the true bell is shifted from the H₀ bell, in standard errors. The larger it is, the smaller β.</li>
<li>Conditions: z-test (σ known), normal population or large n. For a left-sided H₁, δ is negative.</li>
<li>Recommendation: <strong>do not memorise the three lines; follow the four steps in the diagram above</strong> (build the cutoff c, then take an area). The formulas are only for cross-checking; the last three lines of the output in section 4 show that both ways give the same number.</li>
</ul>
<p><strong>What if…?</strong> If the true μ = μ₀ then δ = 0 and the "power" is exactly α (the probability of rejecting when nothing differs). If the true μ is extremely far away, power tends to 1. The power curve over true μ appears in Example 2 and in the ★ section.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — using σ instead of σ/√n when standardising, or computing the probability in the H₀ world instead of the true world.</strong> To compute β you must standardise around the TRUE μ, not around μ₀. Standardising around μ₀ gives α (or something close to it), not β.</p></div>

<h3>7. Larger n, different α: how α and β change</h3>
<p>The standard error σ/√n shrinks as n grows: the two bells get thinner and overlap less. If you KEEP α fixed (the cutoff c is recomputed for the new n) then: <strong>α does not change (you chose it), β decreases, power increases.</strong> Example 4 below shows n = 16 → β = 0.4840 and n = 100 → β = 0.0012. The shift δ√n/σ grows with the square root of the increase in n: four times the sample size doubles the shift.</p>
<p>Watch a common misunderstanding: if the question fixes the cutoff on x̄ (like "reject if x̄ &gt; 12.4") and then increases n, both α and β decrease because the standard error shrinks. In Montgomery's standard setting (α fixed, then find the cutoff) only β decreases.</p>
<p><strong>Changing α at the same n</strong> — the program below keeps n = 16 and the true μ = 220 and changes only α:</p>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
mu0, sigma, n, mu = 200, 40, 16, 220
se = sigma / n ** 0.5
print("α     | ngưỡng c | β      | lực")
for alpha in [0.10, 0.05, 0.01, 0.001]:
    c = mu0 + Z.inv_cdf(1 - alpha) * se
    beta = Z.cdf((c - mu) / se)
    print(alpha, "|", round(c, 2), "|", round(beta, 4), "|", round(1 - beta, 4))</code></pre>
<div class="out">α     | ngưỡng c | β      | lực
0.1 | 212.82 | 0.2362 | 0.7638
0.05 | 216.45 | 0.3612 | 0.6388
0.01 | 223.26 | 0.6279 | 0.3721
0.001 | 230.9 | 0.8622 | 0.1378</div>
<p>Tightening α from 0.10 to 0.001 inflates β from 0.2362 to 0.8622 and deflates power from 0.7638 to 0.1378. That is the seesaw: with fixed data you can only trade one error for the other. <strong>The only way to reduce both</strong> is more data (larger n) or more precise measurement (smaller σ).</p>
<div class="callout warn">Making n huge has a side effect: with enormous n, even a gap too small to matter technically (1 ms) gets rejected. "Statistically significant" is not the same as "practically significant". Always ask: what is the smallest shift worth caring about?</div>

<h3>8. "Fail to reject" is not "accept H₀"</h3>
<p>When the data are not strong enough you "fail to reject H₀". Never write "accept H₀" or "H₀ is true". The reason: β may be very large. If your experiment is small (small n), you will often fail to reject even when H₀ is false. It is like a court that lacks witnesses and releases a suspect for lack of evidence, not because innocence was confirmed. The simulation below sets the truth to "H₀ is FALSE" (μ = 504 while H₀: μ = 500) and repeats the experiment:</p>
<pre><code class="language-python">import random
from statistics import NormalDist, mean

random.seed(7)
Z = NormalDist()
mu0, sigma, mu_that = 500, 8, 504
za2 = Z.inv_cdf(0.975)

def bac_bo(n):
    xb = mean(random.gauss(mu_that, sigma) for _ in range(n))
    z0 = (xb - mu0) / (sigma / n ** 0.5)
    return xb, z0, abs(z0) &gt; za2

print("Sự thật: μ = 504, H0 (μ = 500) SAI. Làm 8 thí nghiệm với n = 4:")
for i in range(1, 9):
    xb, z0, kq = bac_bo(4)
    print("Lần", i, "| x̄ =", round(xb, 2), "| z0 =", round(z0, 3), "|", "bác bỏ H0" if kq else "không bác bỏ H0")

N = 20000
for n in [4, 16, 64]:
    dem = sum(bac_bo(n)[2] for _ in range(N))
    print("n =", n, "→ tỉ lệ KHÔNG bác bỏ dù H0 sai:", round(1 - dem / N, 4))</code></pre>
<div class="out">Sự thật: μ = 504, H0 (μ = 500) SAI. Làm 8 thí nghiệm với n = 4:
Lần 1 | x̄ = 503.43 | z0 = 0.857 | không bác bỏ H0
Lần 2 | x̄ = 504.79 | z0 = 1.196 | không bác bỏ H0
Lần 3 | x̄ = 507.73 | z0 = 1.933 | không bác bỏ H0
Lần 4 | x̄ = 504.39 | z0 = 1.097 | không bác bỏ H0
Lần 5 | x̄ = 494.41 | z0 = -1.397 | không bác bỏ H0
Lần 6 | x̄ = 504.28 | z0 = 1.069 | không bác bỏ H0
Lần 7 | x̄ = 507.52 | z0 = 1.88 | không bác bỏ H0
Lần 8 | x̄ = 504.79 | z0 = 1.197 | không bác bỏ H0
n = 4 → tỉ lệ KHÔNG bác bỏ dù H0 sai: 0.8313
n = 16 → tỉ lệ KHÔNG bác bỏ dù H0 sai: 0.477
n = 64 → tỉ lệ KHÔNG bác bỏ dù H0 sai: 0.0208</div>
<p>With n = 4, all of the first 8 experiments "fail to reject", and over 20000 experiments about 83% (0.8313) fail to reject even though H₀ is false (matching the theoretical β = 0.8299 in Example 4). With n = 64 only about 2% (0.0208) remain. For the same truth, what "fail to reject" means depends entirely on n.</p>
<table>
<thead><tr><th>Outcome</th><th>Correct wording</th><th>WRONG wording</th></tr></thead>
<tbody>
<tr><td>z₀ falls in the rejection region</td><td>"Reject H₀ at level α. There is sufficient evidence that μ &gt; 200."</td><td>"We proved μ &gt; 200 for certain."</td></tr>
<tr><td>z₀ does not fall in the rejection region</td><td>"Fail to reject H₀. There is insufficient evidence that μ &gt; 200."</td><td>"Accept H₀; μ = 200."</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the result is not significant so H₀ is true".</strong> Failing to reject only says this data set was not strong enough. To claim "as promised" you need enough power and a narrow confidence interval around μ₀ (lesson 7.3). In a multiple-choice exam the correct answer for this outcome is "Fail to reject H₀", not "Accept H₀".</p></div>

<h3>9. Decision tree: from wording to β</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Translate the wording</span><span class="lz-d">Pick the parameter (μ or p), μ₀, and H₁ by keyword (section 3).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Choose α, find the rejection region</span><span class="lz-d">One-sided: z<sub>α</sub>. Two-sided: z<sub>α/2</sub>. Convert to an x̄ cutoff if the region is given in x̄.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Asked for α?</span><span class="lz-d">Compute it in the H₀ world: standardise around μ₀ with σ/√n.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Asked for β or power?</span><span class="lz-d">You need one specific TRUE μ: standardise around the true μ, take the area on the "do not reject" side. Power = 1 − β.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Read the conclusion</span><span class="lz-d">Reject ⇒ "there is evidence". Fail to reject ⇒ "insufficient evidence", never "H₀ is true".</span></div>
</div>

<h3>✍ Worked examples by hand</h3>
<p>Common setting (assumed numbers): an endpoint of cuongthai.com promises a mean response time of 200 ms; σ = 40 ms is known from months of logs; each check times n = 16 requests.</p>

<p><strong>Example 1 — write H₀/H₁ and build the rejection region.</strong> Question: "We suspect the endpoint is slower than the 200 ms promise. Use α = 0.05. Write H₀, H₁ and the rejection region in terms of x̄. How would the region change if the question were 'is it different from 200 ms?'"</p>
<p><em>Recognise:</em> the keyword "slower than" (= larger) ⇒ right-sided; σ known ⇒ use z.</p>
<ol>
<li>H₀: μ = 200; H₁: μ &gt; 200.</li>
<li>Standard error σ/√n = 40/√16 = 40/4 = 10.</li>
<li>Right-sided, α = 0.05 ⇒ z<sub>0.05</sub> = 1.645.</li>
<li>Cutoff c = 200 + 1.645 × 10 = 200 + 16.45 = <strong>216.45</strong>. Reject if x̄ &gt; 216.45.</li>
<li>If two-sided: z<sub>0.025</sub> = 1.96 ⇒ 200 ± 1.96 × 10 = 200 ± 19.6 ⇒ reject if <strong>x̄ &lt; 180.40 or x̄ &gt; 219.60</strong>.</li>
</ol>
<p><strong>Conclusion:</strong> at the same α = 0.05, the two-sided test needs a "stranger" x̄ before rejecting (219.60 versus 216.45), because each tail keeps only 2.5%. Check with Python:</p>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
mu0, sigma, n, alpha = 200, 40, 16, 0.05
se = sigma / n ** 0.5
print("sai số chuẩn σ/√n =", se)

# One-sided: H1: μ &gt; 200
z_a = Z.inv_cdf(1 - alpha)
c = mu0 + z_a * se
print("z_0.05 =", round(z_a, 3))
print("Một phía phải: bác bỏ H0 nếu x̄ &gt;", round(c, 2))
print("Kiểm lại α = P(x̄ &gt; c | μ = 200) =", round(1 - Z.cdf((c - mu0) / se), 4))

# Two-sided: H1: μ ≠ 200
z_a2 = Z.inv_cdf(1 - alpha / 2)
lo, hi = mu0 - z_a2 * se, mu0 + z_a2 * se
print("z_0.025 =", round(z_a2, 3))
print("Hai phía: bác bỏ H0 nếu x̄ &lt;", round(lo, 2), "hoặc x̄ &gt;", round(hi, 2))
print("Kiểm lại α =", round(Z.cdf((lo - mu0) / se) + 1 - Z.cdf((hi - mu0) / se), 4))</code></pre>
<div class="out">sai số chuẩn σ/√n = 10.0
z_0.05 = 1.645
Một phía phải: bác bỏ H0 nếu x̄ &gt; 216.45
Kiểm lại α = P(x̄ &gt; c | μ = 200) = 0.05
z_0.025 = 1.96
Hai phía: bác bỏ H0 nếu x̄ &lt; 180.4 hoặc x̄ &gt; 219.6
Kiểm lại α = 0.05</div>
<p>Python prints "216.45", "180.4" and "219.6" (trailing zero dropped), matching the hand calculation. The α re-check line after each region gives exactly 0.05 in both cases, which means the cutoffs were built correctly. By hand we used z = 1.645 while Python uses the exact 1.644854; rounded to two decimals they agree.</p>

<p><strong>Example 2 — β and power for one true value (one-sided).</strong> Question: "Same test as Example 1 (H₁: μ &gt; 200, α = 0.05, n = 16, σ = 40). If the true μ is actually 220 ms, what is the probability of a type II error? What is the power?"</p>
<p><em>Recognise:</em> "type II error" and "true μ = 220" ⇒ compute β in the world μ = 220.</p>
<ol>
<li>Rejection cutoff c = 216.45 (from Example 1).</li>
<li>β = P(fail to reject | μ = 220) = P(x̄ ≤ 216.45 | μ = 220).</li>
<li>Standardise around the true μ: z = (216.45 − 220) / 10 = −0.355.</li>
<li>β = Φ(−0.355) ≈ <strong>0.3612</strong> (table: Φ(−0.36) = 0.3594 and Φ(−0.35) = 0.3632; z = −0.355 lies between, giving about 0.361).</li>
<li>Power = 1 − 0.3612 = <strong>0.6388</strong>.</li>
</ol>
<p><strong>Conclusion:</strong> if the true μ is 220 ms (20 ms slower than the promise), this procedure detects it only about 64% of the time; 36% of the time we miss it. A last-digit difference between table-lookup methods comes from rounding during lookup; the exam would pick the nearest option. Check with Python and see how power changes with the true μ:</p>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
mu0, sigma, n, alpha = 200, 40, 16, 0.05
se = sigma / n ** 0.5
c = mu0 + Z.inv_cdf(1 - alpha) * se
print("Ngưỡng c =", round(c, 4))

mu_that = 220
beta = Z.cdf((c - mu_that) / se)
print("β tại μ = 220:", round(beta, 4))
print("Lực = 1 - β =", round(1 - beta, 4))

# Montgomery's formula for H1: μ &gt; μ0:  β = Φ(z_α − δ√n/σ), δ = μ − μ0
delta = mu_that - mu0
print("Theo công thức:", round(Z.cdf(Z.inv_cdf(1 - alpha) - delta * n ** 0.5 / sigma), 4))

print("μ thật | β      | lực")
for mu in [200, 205, 210, 215, 220, 225, 230, 240]:
    b = Z.cdf((c - mu) / se)
    print(mu, "   |", round(b, 4), "|", round(1 - b, 4))</code></pre>
<div class="out">Ngưỡng c = 216.4485
β tại μ = 220: 0.3612
Lực = 1 - β = 0.6388
Theo công thức: 0.3612
μ thật | β      | lực
200    | 0.95 | 0.05
205    | 0.8739 | 0.1261
210    | 0.7405 | 0.2595
215    | 0.5576 | 0.4424
220    | 0.3612 | 0.6388
225    | 0.1962 | 0.8038
230    | 0.0877 | 0.9123
240    | 0.0093 | 0.9907</div>
<p>The row μ = 200 gives power 0.05 = α, exactly the "what if…" remark in section 6. The farther the true μ, the larger the power: at 240 it is nearly certain (0.9907). At 205 it is nearly hopeless (0.1261): a 5 ms shift is hard to see with only 16 requests.</p>

<p><strong>Example 3 — region given, compute α and β (exam style).</strong> Question: "A CI pipeline used to run in 30 minutes on average, σ = 6 minutes. A sample of n = 9 runs is taken. The rule: fail to reject H₀: μ = 30 if 26 ≤ x̄ ≤ 34, otherwise reject (H₁: μ ≠ 30). (a) Find α. (b) Find β when the true μ is 33, 36, 38."</p>
<p><em>Recognise:</em> the region is given in x̄, two-sided; σ known ⇒ standardise with σ/√n.</p>
<ol>
<li>σ/√n = 6/√9 = 6/3 = 2.</li>
<li>(a) α = P(x̄ &lt; 26 or x̄ &gt; 34 | μ = 30) = Φ((26 − 30)/2) + 1 − Φ((34 − 30)/2) = Φ(−2) + 1 − Φ(2) = 2 × 0.02275 = <strong>0.0455</strong> (rounding Φ(−2) to 0.0228 before doubling would give 0.0456: a rounding difference from table lookup).</li>
<li>(b) β(μ) = Φ((34 − μ)/2) − Φ((26 − μ)/2).</li>
<li>μ = 33: Φ(0.5) − Φ(−3.5) = 0.6915 − 0.0002 = <strong>0.6913</strong>.</li>
<li>μ = 36: Φ(−1) − Φ(−5) = 0.1587 − 0 = <strong>0.1587</strong>.</li>
<li>μ = 38: Φ(−2) − Φ(−6) = 0.0228 − 0 = <strong>0.0228</strong>.</li>
</ol>
<p><strong>Conclusion:</strong> the false-alarm probability is about 4.55%. A pipeline that became 3 minutes slower (μ = 33) is almost never detected (β ≈ 0.69), but one that became 8 minutes slower (μ = 38) is almost always caught (power about 0.98). Python:</p>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
mu0, sigma, n = 30, 6, 9
se = sigma / n ** 0.5
lo, hi = 26, 34
print("σ/√n =", se)
alpha = Z.cdf((lo - mu0) / se) + 1 - Z.cdf((hi - mu0) / se)
print("α =", round(alpha, 4))
for mu in [33, 36, 38]:
    beta = Z.cdf((hi - mu) / se) - Z.cdf((lo - mu) / se)
    print("μ thật =", mu, "-&gt; β =", round(beta, 4), "| lực =", round(1 - beta, 4))</code></pre>
<div class="out">σ/√n = 2.0
α = 0.0455
μ thật = 33 -&gt; β = 0.6912 | lực = 0.3088
μ thật = 36 -&gt; β = 0.1587 | lực = 0.8413
μ thật = 38 -&gt; β = 0.0228 | lực = 0.9772</div>
<p>Python gives β(33) = 0.6912 while the hand calculation gives 0.6913: a difference of 0.0001 from rounding Φ(0.5) and Φ(−3.5) in the table. Both are within rounding error; pick the nearest option.</p>

<p><strong>Example 4 — two-sided, larger n (final-exam level).</strong> Question: "A bottling machine must fill 500 ml on average, with known σ = 8 ml. Test H₀: μ = 500 against H₁: μ ≠ 500 at α = 0.05. If the true μ is 504 ml, compute β for n = 16, then comment on n = 36, 64, 100."</p>
<p><em>Recognise:</em> "true μ = 504" + "β" ⇒ two-sided β at one true value; "larger n" ⇒ α stays 0.05 and the cutoffs are recomputed.</p>
<ol>
<li>n = 16: σ/√n = 8/4 = 2; z<sub>0.025</sub> = 1.96 ⇒ fail to reject when 500 ± 1.96 × 2 = 500 ± 3.92 ⇒ 496.08 ≤ x̄ ≤ 503.92.</li>
<li>β = P(496.08 ≤ x̄ ≤ 503.92 | μ = 504) = Φ((503.92 − 504)/2) − Φ((496.08 − 504)/2) = Φ(−0.04) − Φ(−3.96).</li>
<li>Φ(−0.04) = 0.4840; Φ(−3.96) ≈ 0.00004 (rounds to 0.0000). β = <strong>0.4840</strong>, power = <strong>0.5160</strong>.</li>
<li>Cross-check by formula: δ√n/σ = 4 × 4/8 = 2 ⇒ β = Φ(1.96 − 2) − Φ(−1.96 − 2) = Φ(−0.04) − Φ(−3.96): the same number.</li>
<li>n = 36: δ√n/σ = 4 × 6/8 = 3 ⇒ β = Φ(1.96 − 3) − Φ(−1.96 − 3) = Φ(−1.04) − Φ(−4.96) = <strong>0.1492</strong>.</li>
<li>n = 64: shift 4 ⇒ β = Φ(−2.04) = <strong>0.0207</strong>. n = 100: shift 5 ⇒ β = Φ(−3.04) = <strong>0.0012</strong>.</li>
</ol>
<p><strong>Conclusion:</strong> with n = 16 a machine that is off by 4 ml is missed about half the time; with n = 64 it is missed only about 2% of the time; α stays at 0.05 throughout. Python:</p>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
mu0, sigma, alpha, mu = 500, 8, 0.05, 504
za2 = Z.inv_cdf(1 - alpha / 2)
delta = mu - mu0
print("n   | khoảng không bác bỏ của x̄ | β      | lực    | β theo công thức")
for n in [4, 16, 36, 64, 100]:
    se = sigma / n ** 0.5
    lo, hi = mu0 - za2 * se, mu0 + za2 * se
    beta = Z.cdf((hi - mu) / se) - Z.cdf((lo - mu) / se)
    k = delta * n ** 0.5 / sigma
    ct = Z.cdf(za2 - k) - Z.cdf(-za2 - k)
    print(n, "|", round(lo, 2), "đến", round(hi, 2), "|", round(beta, 4), "|", round(1 - beta, 4), "|", round(ct, 4))</code></pre>
<div class="out">n   | khoảng không bác bỏ của x̄ | β      | lực    | β theo công thức
4 | 492.16 đến 507.84 | 0.8299 | 0.1701 | 0.8299
16 | 496.08 đến 503.92 | 0.484 | 0.516 | 0.484
36 | 497.39 đến 502.61 | 0.1492 | 0.8508 | 0.1492
64 | 498.04 đến 501.96 | 0.0207 | 0.9793 | 0.0207
100 | 498.43 đến 501.57 | 0.0012 | 0.9988 | 0.0012</div>
<p>The last column (β by formula) equals the directly computed β column for every n. Note that n = 4 gives β = 0.8299: you almost always "fail to reject" although the machine is off. That is the reason for section 8.</p>

<h3>🐍 Check it with Python</h3>
<p>The next program lets you SEE α and β by running the experiment tens of thousands of times. Save it as <code>mophong.py</code> and run <code>python3 mophong.py</code> (Mac) or <code>py mophong.py</code> (Windows). Each column is 20000 runs of the test in one "world": the left column has H₀ true (μ = 200), the right column has H₀ false (μ = 220); the rule is always "reject if x̄ &gt; the cutoff".</p>
<pre><code class="language-python">import random
from statistics import NormalDist, mean

random.seed(291)
Z = NormalDist()
mu0, sigma, n, alpha = 200, 40, 16, 0.05
se = sigma / n ** 0.5
c = mu0 + Z.inv_cdf(1 - alpha) * se
print("Quy tắc: bác bỏ H0 nếu x̄ &gt;", round(c, 2), "(ms)")

def mot_lan_kiem_dinh(mu_that):
    mau = [random.gauss(mu_that, sigma) for _ in range(n)]
    return mean(mau) &gt; c

N = 20000
so_bac_bo_khi_H0_dung = sum(mot_lan_kiem_dinh(200) for _ in range(N))
so_bac_bo_khi_H0_sai = sum(mot_lan_kiem_dinh(220) for _ in range(N))

print("Bảng 2×2 (mỗi cột là 20000 lần làm thí nghiệm):")
print("                     | H0 đúng (μ = 200) | H0 sai (μ = 220)")
print("Bác bỏ H0            |", so_bac_bo_khi_H0_dung, "(loại I)  |", so_bac_bo_khi_H0_sai, "(đúng)")
print("Không bác bỏ H0      |", N - so_bac_bo_khi_H0_dung, "(đúng)    |", N - so_bac_bo_khi_H0_sai, "(loại II)")
print("α mô phỏng =", round(so_bac_bo_khi_H0_dung / N, 4), "| α lý thuyết =", round(1 - Z.cdf((c - 200) / se), 4))
beta_lt = Z.cdf((c - 220) / se)
print("β mô phỏng =", round(1 - so_bac_bo_khi_H0_sai / N, 4), "| β lý thuyết =", round(beta_lt, 4))
print("Lực mô phỏng =", round(so_bac_bo_khi_H0_sai / N, 4), "| lực lý thuyết =", round(1 - beta_lt, 4))</code></pre>
<div class="out">Quy tắc: bác bỏ H0 nếu x̄ &gt; 216.45 (ms)
Bảng 2×2 (mỗi cột là 20000 lần làm thí nghiệm):
                     | H0 đúng (μ = 200) | H0 sai (μ = 220)
Bác bỏ H0            | 966 (loại I)  | 12753 (đúng)
Không bác bỏ H0      | 19034 (đúng)    | 7247 (loại II)
α mô phỏng = 0.0483 | α lý thuyết = 0.05
β mô phỏng = 0.3623 | β lý thuyết = 0.3612
Lực mô phỏng = 0.6377 | lực lý thuyết = 0.6388</div>
<p>Reading the table: in the left column the rejection rate (type I) is about 966/20000 = 0.0483, around α = 0.05. In the right column the fail-to-reject rate (type II) is about 7247/20000 = 0.3623, around β = 0.3612. The two columns do not add up to 100% because they belong to two different worlds. The small gap between simulation and theory is random fluctuation (the seed is fixed, so rerunning gives these same numbers). Compare with the worked examples: the theoretical β = 0.3612 matches Example 2.</p>

<h3>🎯 What the exam asks</h3>
<p><strong>The TYPES of questions on this topic in the Progress Test and Final Exam</strong> (qualitatively):</p>
<ul>
<li><strong>Translate wording into hypotheses:</strong> given a promise or suspicion, choose the correct H₀, H₁ pair among four options. Distractors: H₀ with a sign other than =, H₁ with =, the wrong side, H₀ and H₁ swapped. Proportion versions also occur (convert "12 in ten thousand" to 0.0012).</li>
<li><strong>Recognise two-sided:</strong> "Which is a two-sided alternative?" pick the pair H₀: parameter = p₀, H₁: parameter ≠ p₀.</li>
<li><strong>Critical value:</strong> given α and the side (with the z<sub>α</sub> values supplied), choose the critical value; remember the negative sign when H₁ is "less than", and z<sub>α</sub> versus z<sub>α/2</sub>.</li>
<li><strong>Concepts:</strong> "The critical value defines the cutoff beyond which H₀ is rejected"; type I/II errors in context; the effect of n; what "fail to reject" means.</li>
<li><strong>Compute α or β</strong> for a given region (this appears in longer problems).</li>
</ul>
<p><strong>Six practice questions</strong> (numbers differ from the real exams). The answers are checked with Python below.</p>
<p><strong>Question 1.</strong> A coffee shop advertises that its average waiting time "does not exceed 5 minutes". An inspector wants to test whether the advertisement is broken. Which pair of hypotheses is correct? A. H₀: μ = 5, H₁: μ ≠ 5. B. H₀: μ = 5, H₁: μ &lt; 5. C. H₀: μ = 5, H₁: μ &gt; 5. D. H₀: μ &gt; 5, H₁: μ = 5.</p>
<p><strong>Question 2.</strong> A DevOps team tests H₀: p = 0.03 against H₁: p &gt; 0.03 (p is the error rate of requests after a release) to decide whether to roll back. What is a type II error? A. Rolling back although the true error rate is still 3%. B. Not rolling back (failing to reject H₀) although the true error rate is above 3%. C. Concluding with certainty that the error rate equals 3%. D. Its probability equals 1 − α.</p>
<p><strong>Question 3.</strong> Test H₀: μ = μ₀ against H₁: μ &lt; μ₀ with σ known and α = 0.01. Given z<sub>0.01</sub> = 2.33 and z<sub>0.005</sub> = 2.58. The critical value of z<sub>0</sub> is: A. 2.33. B. −2.33. C. ±2.58. D. −1.645.</p>
<p><strong>Question 4.</strong> H₀: μ = 12 against H₁: μ &gt; 12, σ = 0.6, n = 9. Rule: reject H₀ if x̄ &gt; 12.4. The value of α is: A. 0.0228. B. 0.0455. C. 0.2525. D. 0.9772.</p>
<p><strong>Question 5.</strong> Same test as Question 4. If the true μ is 12.5, then β is approximately: A. 0.0228. B. 0.3085. C. 0.4338. D. 0.6915.</p>
<p><strong>Question 6.</strong> A bottling machine (σ = 8, H₀: μ = 500, H₁: μ ≠ 500, α = 0.05). Keep α = 0.05 and increase n from 16 to 64 while the true μ stays 504. Which statement is true? A. α stays 0.05 and β decreases. B. α decreases and β decreases. C. α increases and β decreases. D. β is unchanged because the true μ is unchanged.</p>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
print("Câu 1: H0: μ = 5, H1: μ &gt; 5 (đề nói 'không vượt quá 5')")
print("Câu 2: loại II = không bác bỏ H0 khi tỉ lệ lỗi thật đã cao hơn 3%")
print("Câu 3: z_0.01 =", round(Z.inv_cdf(0.99), 4), "| z_0.005 =", round(Z.inv_cdf(0.995), 4), "| z_0.05 =", round(Z.inv_cdf(0.95), 4))
print("        H1: μ &lt; μ0, α = 0.01 → giá trị tới hạn = -2.33")

se = 0.6 / 9 ** 0.5
z = (12.4 - 12) / se
alpha = 1 - Z.cdf(z)
print("Câu 4: σ/√n =", round(se, 4), "| z =", round(z, 4), "| α =", round(alpha, 4))
print("        nếu lỡ nhân đôi (hai phía):", round(2 * alpha, 4), "| nếu lỡ dùng σ thay σ/√n:", round(1 - Z.cdf((12.4 - 12) / 0.6), 4))

beta = Z.cdf((12.4 - 12.5) / se)
print("Câu 5: β =", round(beta, 4), "| lực =", round(1 - beta, 4), "| lỡ dùng σ:", round(Z.cdf((12.4 - 12.5) / 0.6), 4))

# Question 6: keep two-sided α = 0.05, true μ = 504, σ = 8, increase n
za2 = Z.inv_cdf(0.975)
for n in [16, 64]:
    k = 4 * n ** 0.5 / 8
    print("Câu 6: n =", n, "→ α = 0.05 (giữ nguyên), β =", round(Z.cdf(za2 - k) - Z.cdf(-za2 - k), 4))</code></pre>
<div class="out">Câu 1: H0: μ = 5, H1: μ &gt; 5 (đề nói 'không vượt quá 5')
Câu 2: loại II = không bác bỏ H0 khi tỉ lệ lỗi thật đã cao hơn 3%
Câu 3: z_0.01 = 2.3263 | z_0.005 = 2.5758 | z_0.05 = 1.6449
        H1: μ &lt; μ0, α = 0.01 → giá trị tới hạn = -2.33
Câu 4: σ/√n = 0.2 | z = 2.0 | α = 0.0228
        nếu lỡ nhân đôi (hai phía): 0.0455 | nếu lỡ dùng σ thay σ/√n: 0.2525
Câu 5: β = 0.3085 | lực = 0.6915 | lỡ dùng σ: 0.4338
Câu 6: n = 16 → α = 0.05 (giữ nguyên), β = 0.484
Câu 6: n = 64 → α = 0.05 (giữ nguyên), β = 0.0207</div>
<p><strong>Answers and short solutions.</strong></p>
<ul>
<li><strong>Question 1: C.</strong> The promise "does not exceed 5" (≤ 5), so testing whether it is broken means μ &gt; 5; H₀ always has the equals sign. <em>Tempting distractors:</em> B (wrong direction because of the word "not"), A (seeing "test" and thinking two-sided), D (putting &gt; into H₀).</li>
<li><strong>Question 2: B.</strong> Type II = H₀ is false but we do not reject: the errors go unnoticed. <em>Distractors:</em> A is type I (an unnecessary rollback); C is wrong because failing to reject is never "certain"; D is a wrong complement (1 − α is the probability of not rejecting when H₀ is true).</li>
<li><strong>Question 3: B (−2.33).</strong> Left side ⇒ −z<sub>α</sub> = −z<sub>0.01</sub>. <em>Distractors:</em> A forgets the minus sign; C is two-sided (α/2 = 0.005); D uses α = 0.05.</li>
<li><strong>Question 4: A (0.0228).</strong> σ/√n = 0.6/3 = 0.2; z = (12.4 − 12)/0.2 = 2; α = 1 − Φ(2) = 0.0228. <em>Distractors:</em> B doubles it as if two-sided (it is one-sided); C uses σ instead of σ/√n (z = 0.667); D = Φ(2), the area on the wrong side.</li>
<li><strong>Question 5: B (0.3085).</strong> β = P(x̄ ≤ 12.4 | μ = 12.5) = Φ((12.4 − 12.5)/0.2) = Φ(−0.5) = 0.3085. <em>Distractors:</em> D = 0.6915 is the power (1 − β); C uses σ instead of σ/√n (Φ(−0.1/0.6)); A is the α of the previous question.</li>
<li><strong>Question 6: A.</strong> α is set by you so it stays 0.05; the true μ is fixed but the shift δ√n/σ grows from 2 to 4, so β decreases. <em>Distractors:</em> B is true only if the x̄ CUTOFF is held fixed; D forgets that β depends on n through the standard error.</li>
</ul>
<p><strong>Quick tips.</strong> (1) H₀ is always the line with the equals sign; cross out any option whose H₀ does not use =. (2) Let the keywords (section 0) pick the side, not the sample numbers. (3) For α standardise with μ₀; for β standardise with the true μ. (4) For concept-only questions remember: "α is the type I probability and we choose it; larger n lowers β; fail to reject ≠ accept".</p>
<p><strong>Self-check of answers.</strong> Every probability must lie in [0, 1]; α + (1 − α) = 1 and β + power = 1 but α + β does not; β is large when the true μ is close to μ₀; power ≥ α always holds (at the true μ = μ₀ the power equals α and it grows as the true μ moves away); if you obtain a β larger than 1 − α you almost surely used the wrong side.</p>
<div class="pitfall co-tieu-de"><p><strong>Common exam traps.</strong> (a) Confusing type I with type II when the context is a long sentence (reduce it to "what is H₀ really, and what did we do?"). (b) Using z<sub>α</sub> instead of z<sub>α/2</sub> for two-sided tests. (c) Computing β in the H₀ world. (d) Choosing "accept H₀" instead of "fail to reject". (e) When a percentage is given, forgetting to convert to a decimal (0.0012, not 12).</p></div>

<h3>How it works at a company</h3>
<p>Every "is the change better?" decision at a software company is a hypothesis test in disguise.</p>
<ul>
<li><strong>A/B testing a UI.</strong> H₀: the sign-up rate of the new version equals the old one; H₁: it differs. A type I error ships a new button that looks good but does nothing; a type II error discards a real improvement. Deciding the sample size before the experiment is exactly choosing the power. Tools: Python (statsmodels), Excel, SQL to pull the numbers.</li>
<li><strong>Monitoring alerts.</strong> A p95 latency alert threshold over the SLA is a rejection region. A threshold that is too sensitive: large α ⇒ false alarms, tired engineers who start ignoring it. A threshold that is too slow: large β ⇒ incidents drag on before anyone knows. Illustration (assumed numbers): run 20 parallel tests at α = 0.05 on cuongthai.com (one per endpoint) while everything is normal:</li>
</ul>
<pre><code class="language-python">import random
from statistics import NormalDist

random.seed(2026)
Z = NormalDist()
za2 = Z.inv_cdf(0.975)
k = 20
print("Xác suất ít nhất 1 báo động giả khi chạy", k, "kiểm định (α = 0.05):", round(1 - 0.95 ** k, 4))

N = 5000
dem = 0
for _ in range(N):
    # H0 is true for all 20 metrics, each z0 ~ N(0, 1)
    if any(abs(random.gauss(0, 1)) &gt; za2 for _ in range(k)):
        dem += 1
print("Mô phỏng", N, "lần:", round(dem / N, 4))

a = 0.05 / k
print("Hạ α mỗi kiểm định xuống", a, "→ xác suất ít nhất 1 báo động giả =", round(1 - (1 - a) ** k, 4))</code></pre>
<div class="out">Xác suất ít nhất 1 báo động giả khi chạy 20 kiểm định (α = 0.05): 0.6415
Mô phỏng 5000 lần: 0.642
Hạ α mỗi kiểm định xuống 0.0025 → xác suất ít nhất 1 báo động giả = 0.0488</div>
<p>The probability of at least one false alarm is about 0.6415 (1 − 0.95<sup>20</sup>): monitor 20 metrics each at α = 0.05 and nearly every week some alarm rings for nothing. Lowering α per test to 0.0025 (dividing by 20, known as the Bonferroni correction, covered in depth in the Statistics &amp; Data Science course) brings the probability back to 0.0488. This is also the mechanism of "p-hacking": try many things and report only the one that came out significant.</p>
<ul>
<li><strong>Manufacturing / hardware quality control.</strong> A bottling line (Example 4) needs enough power to catch a drifting machine early; the cost of type II (under-filled bottles) versus type I (stopping the machine to inspect) decides α.</li>
</ul>
<div class="note-ct">This foundation also appears in the Statistics &amp; Data Science course, lesson <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-1-logic-kiem-dinh">5.1 — The logic of testing</a>. To go deeper on power and sample size: <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-4-luc-co-mau">5.4 — Power and sample size</a>; on repeated testing: <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-5-kiem-dinh-boi">5.5 — Multiple testing</a>; on the traps of real A/B tests: <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-3-bay-ab">8.3 — A/B test traps</a>.</div>

<h3>What the interviewer will ask</h3>
<ul>
<li><strong>"What are type I and type II errors? Give a software example."</strong> Type I: rejecting H₀ when H₀ is true (a false alarm, e.g. needlessly rolling back a good release); type II: failing to reject when H₀ is false (a miss, e.g. letting a faulty release through). State that α is the type I probability and that β depends on the true effect size.</li>
<li><strong>"How do you reduce both kinds of error?"</strong> Only more data (larger n) or less noise (smaller σ). Changing α only trades one error for the other.</li>
<li><strong>"An A/B test is not significant. Does that mean the two versions are the same?"</strong> No: "fail to reject" is not "accept H₀". The sample may be too small (low power). A good answer mentions checking the power and the confidence interval of the difference.</li>
</ul>

<h3>★ Advanced / beyond the syllabus (not examined)</h3>
<p><strong>The power curve.</strong> For a two-sided test, plotting power against the true μ gives a U shape whose floor equals α at μ₀. The program below prints that shape with characters and finds the smallest n that reaches power 0.80 (a common convention) by trying values in turn; the sample-size formula for a target β is introduced in lesson 8.3.</p>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
mu0, sigma, alpha = 500, 8, 0.05
za2 = Z.inv_cdf(1 - alpha / 2)

def luc(mu, n):
    se = sigma / n ** 0.5
    lo, hi = mu0 - za2 * se, mu0 + za2 * se
    return 1 - (Z.cdf((hi - mu) / se) - Z.cdf((lo - mu) / se))

print("Đường cong lực (n = 16, hai phía, α = 0.05); mỗi # ≈ 0.025")
for mu in range(496, 505):
    p = luc(mu, 16)
    print(mu, "|", "#" * round(p / 0.025), round(p, 4))

print("n nhỏ nhất để lực ≥ 0.80 khi μ thật lệch khỏi 500 một đoạn δ:")
for delta in [8, 4, 2, 1]:
    n = 1
    while luc(mu0 + delta, n) &lt; 0.80:
        n += 1
    print("δ =", delta, "→ n =", n)</code></pre>
<div class="out">Đường cong lực (n = 16, hai phía, α = 0.05); mỗi # ≈ 0.025
496 | ##################### 0.516
497 | ############# 0.323
498 | ####### 0.1701
499 | ### 0.0791
500 | ## 0.05
501 | ### 0.0791
502 | ####### 0.1701
503 | ############# 0.323
504 | ##################### 0.516
n nhỏ nhất để lực ≥ 0.80 khi μ thật lệch khỏi 500 một đoạn δ:
δ = 8 → n = 8
δ = 4 → n = 32
δ = 2 → n = 126
δ = 1 → n = 503</div>
<p>The U is symmetric and its floor at 500 is exactly 0.05. A shift of 1 ml needs n = 503 to reach power 0.80; a shift of 2 ml needs 126 (about 4 times fewer); a shift of 4 ml needs 32. The pattern: halve the shift and n grows about fourfold, because the shift δ√n/σ is proportional to √n.</p>
<p><strong>Historical note.</strong> The framework of "two kinds of error, α, β, power" is the testing theory published by Neyman and Pearson in 1933 (the Neyman–Pearson lemma). Earlier, in 1925, R. A. Fisher's book <em>Statistical Methods for Research Workers</em> popularised testing methods among working researchers. The exam for this lesson only needs the "logic" above.</p>
<p><strong>What comes next.</strong> The P-value (the probability of data this extreme if H₀ were true) is in lesson 8.3; the t-test in lesson 8.4; the test for a proportion in lesson 8.5. Every later test uses the same logic of H₀, H₁, α, β and power that you just learned.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Situation (assumed numbers): the cuongthai.com home page promises a mean load time of 2.0 seconds; σ = 0.5 seconds is known; you want to detect a page slower than the promise. Write H₀, H₁ (right-sided) and choose α = 0.05.</li>
<li>With n = 16: compute the standard error and the cutoff c = 2.0 + 1.645 × σ/√n by hand.</li>
<li>If the true μ is actually 2.3 seconds, compute β and power (standardise around 2.3). Repeat with n = 64.</li>
<li>Write one sentence in words: what does raising n from 16 to 64 do to α and β?</li>
<li>Run <code>python3 10-thuc-hanh.py</code> (in this lesson's program folder) to compare.</li>
</ol>
<p><strong>Done when:</strong> you have σ/√n = 0.125 and 0.0625, c = 2.2056 and 2.1028, β = 0.2251 (n = 16) and 0.0008 (n = 64), and the sentence "α stays 0.05, β drops sharply".</p></div>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
mu0, sigma, mu_that, alpha = 2.0, 0.5, 2.3, 0.05
for n in [16, 64]:
    se = sigma / n ** 0.5
    c = mu0 + Z.inv_cdf(1 - alpha) * se
    beta = Z.cdf((c - mu_that) / se)
    print("n =", n, "| σ/√n =", se, "| c =", round(c, 4), "| β =", round(beta, 4), "| lực =", round(1 - beta, 4))</code></pre>
<div class="out">n = 16 | σ/√n = 0.125 | c = 2.2056 | β = 0.2251 | lực = 0.7749
n = 64 | σ/√n = 0.0625 | c = 2.1028 | β = 0.0008 | lực = 0.9992</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">null hypothesis H₀</span><span class="v">what we provisionally believe; always written with an equals sign.</span></div>
<div class="kv"><span class="k">alternative hypothesis H₁</span><span class="v">what we want to prove; uses ≠, &gt; or &lt;.</span></div>
<div class="kv"><span class="k">critical region / critical value</span><span class="v">the region and boundary of z₀ (or x̄) where H₀ is rejected.</span></div>
<div class="kv"><span class="k">Type I error, α</span><span class="v">rejecting H₀ when H₀ is true; probability α, chosen by us.</span></div>
<div class="kv"><span class="k">Type II error, β</span><span class="v">failing to reject H₀ when H₀ is false; probability β, depends on the true μ.</span></div>
<div class="kv"><span class="k">power = 1 − β</span><span class="v">the probability of correctly detecting a real effect.</span></div>
<div class="kv"><span class="k">one-sided / two-sided test</span><span class="v">H₁ points one way (&gt; or &lt;) or both ways (≠).</span></div>
<div class="kv"><span class="k">fail to reject H₀</span><span class="v">the data gave insufficient evidence; NOT "accept H₀".</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Testing is like a trial: H₀ (innocent) is the default and is rejected only when the evidence is strong enough.</li>
<li>H₀ always has an equals sign; H₁ (≠, &gt;, &lt;) is what must be proven, and the side is chosen from keywords in the wording, not from the data.</li>
<li>The rejection region is built from α: one-sided uses z<sub>α</sub>, two-sided uses z<sub>α/2</sub>; the left side takes a minus sign.</li>
<li>α = P(reject | H₀ true) is chosen by us; β = P(fail to reject | H₀ false) depends on the true μ; power = 1 − β; α + β is not 1.</li>
<li>Computing β: build the cutoff c from α, standardise around the TRUE μ, take the area on the "do not reject" side.</li>
<li>Keep α and raise n ⇒ β falls, power rises; tighten α ⇒ β balloons. "Fail to reject" never means "H₀ is true".</li>
</ul>
<a class="link-card" href="https://en.wikipedia.org/wiki/Type_I_and_type_II_errors" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Type I and type II errors (Wikipedia)</span><span class="lc-sub">The 2×2 table and many everyday examples of false alarms and misses.</span></span></a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Statistical_power" target="_blank" rel="noopener"><span class="lc-ico">⚡</span><span class="lc-body"><span class="lc-title">Statistical power (Wikipedia)</span><span class="lc-sub">How power depends on effect size, n, α and noise.</span></span></a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener"><span class="lc-ico">🐍</span><span class="lc-body"><span class="lc-title">Python statistics.NormalDist</span><span class="lc-sub">The cdf and inv_cdf functions used in every program of this lesson.</span></span></a>
<a class="link-card" href="/exam?course=MAS291"><span class="lc-ico">📝</span><span class="lc-body"><span class="lc-title">Practise MAS291 papers in the Exam Room</span><span class="lc-sub">Do real PT/FE questions on testing, with answers and solutions.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 8 · Bài 8.2 · Montgomery mục 9.1 — Tests of Hypotheses (kiểm định giả thuyết) · FLM buổi 41–42</span>
<h2>Kiểm định giả thuyết giống một phiên toà: đặt H₀ và H₁, hiểu hai loại sai lầm, rồi tính α, β và lực kiểm định</h2>
<p class="lead">Bạn đo được x̄ = 212 ms trong khi API cam kết 200 ms. Đó là chậm thật, hay chỉ là dao động may rủi của mẫu? Kiểm định giả thuyết (hypothesis testing) là bộ luật để trả lời câu đó mà không tự lừa mình. Bài này dạy phần "logic" trước khi bạn học tính toán ở bài 8.3: cách đặt H₀/H₁ từ câu chữ của đề, miền bác bỏ, hai loại sai lầm, α, β, lực 1 − β, tác dụng của việc tăng n, và vì sao "không bác bỏ" tuyệt đối không có nghĩa là "H₀ đúng".</p>
<div class="callout ok"><strong>Phần này ứng với:</strong> Montgomery &amp; Runger mục <strong>9.1 Hypothesis Testing</strong> (phát biểu giả thuyết, kiểm định, một phía/hai phía, sai lầm loại I/II; số mục con khác nhau chút giữa các bản in). FLM <strong>buổi 41–42</strong>, CLO8; trên web chương này đánh số là Chương 8. Cần nhớ từ trước: phân phối của x̄ và CLT ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-4-clt-di-sau">bài 6.4</a>, đọc diện tích chuẩn ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-7-chuan-di-sau">bài 4.7</a>, khoảng tin cậy ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-3-ci-biet-sigma">bài 7.3</a>. Bản tóm tắt cũ: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-kiem-dinh-gia-thuyet">bài 8.1 (quy trình kiểm định)</a>. Bài kế tiếp: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-3-kiem-dinh-z">8.3 — thống kê kiểm định, giá trị tới hạn và P-value</a> (bài này CHƯA dạy P-value, chỉ dạy logic).</div>

<h3>0. Đọc ký hiệu và từ khoá trước khi vào bài</h3>
<p>Mỗi ký hiệu là một câu nói thường. Đọc to từng dòng một lần.</p>
<div class="kv-grid">
<div class="kv"><span class="k">H₀ (đọc "H không"), null hypothesis (giả thuyết không)</span><span class="v">điều ta tạm tin là đúng: "không có gì thay đổi", "đúng như cam kết". Luôn viết với dấu =, ví dụ H₀: μ = 200.</span></div>
<div class="kv"><span class="k">H₁ (đọc "H một"), alternative hypothesis (giả thuyết đối)</span><span class="v">điều ta nghi ngờ và muốn chứng minh. Dùng một trong ba dấu: ≠ (hai phía), &gt; (phải), &lt; (trái). H₁ không bao giờ có dấu =.</span></div>
<div class="kv"><span class="k">μ₀ (đọc "mi không")</span><span class="v">giá trị mà H₀ khẳng định cho μ (con số trong câu cam kết, vd 200 ms).</span></div>
<div class="kv"><span class="k">x̄ (đọc "x-bar"), σ, n</span><span class="v">trung bình mẫu, độ lệch chuẩn tổng thể (trong bài này đã biết), cỡ mẫu. σ/√n là sai số chuẩn (standard error) của x̄: x̄ lắc quanh μ khoảng chừng đó.</span></div>
<div class="kv"><span class="k">α (đọc "an-pha"), significance level (mức ý nghĩa)</span><span class="v">xác suất ta chấp nhận để bác bỏ oan một H₀ đúng. Do người làm kiểm định CHỌN trước (thường 0.05).</span></div>
<div class="kv"><span class="k">β (đọc "bê-ta")</span><span class="v">xác suất bỏ sót: H₀ sai mà ta vẫn không bác bỏ được. Không phải chọn tuỳ ý: nó bị quyết định bởi μ thật, n, α, σ.</span></div>
<div class="kv"><span class="k">1 − β, power (lực kiểm định)</span><span class="v">xác suất phát hiện đúng khi H₀ thật sự sai.</span></div>
<div class="kv"><span class="k">δ (đọc "đen-ta")</span><span class="v">độ lệch thật: δ = μ − μ₀, khoảng cách giữa giá trị thật và giá trị H₀ nói.</span></div>
<div class="kv"><span class="k">Φ(z) (đọc "phi của z"), z<sub>α</sub></span><span class="v">Φ(z) = P(Z ≤ z), diện tích bên trái z của phân phối chuẩn tắc (bảng chuẩn). z<sub>α</sub> là điểm có diện tích α ở đuôi PHẢI (z<sub>0.05</sub> = 1.645).</span></div>
<div class="kv"><span class="k">reject H₀ / fail to reject H₀</span><span class="v">bác bỏ H₀ / không bác bỏ được H₀. Montgomery và đề thi dùng đúng cụm "fail to reject", KHÔNG dùng "accept" (chấp nhận).</span></div>
</div>
<p>Từ khoá tiếng Anh trong đề báo hiệu H₁ (bạn sẽ dùng bảng này ở mục 3):</p>
<table>
<thead><tr><th>Từ khoá trong đề</th><th>Nghĩa</th><th>H₁ là</th></tr></thead>
<tbody>
<tr><td>differs from, has changed, is not equal to, "is it 65%?"</td><td>khác, thay đổi</td><td>μ ≠ μ₀ (hai phía)</td></tr>
<tr><td>exceeds, more than, greater, higher, increase, longer</td><td>vượt, lớn hơn, tăng</td><td>μ &gt; μ₀ (phía phải)</td></tr>
<tr><td>does not exceed, at most, no more than</td><td>không vượt quá (lời cam kết ≤)</td><td>μ &gt; μ₀ (đi kiểm tra cam kết bị phá)</td></tr>
<tr><td>less than, fewer, smaller, lower, decrease, shorter</td><td>nhỏ hơn, giảm</td><td>μ &lt; μ₀ (phía trái)</td></tr>
<tr><td>at least, no fewer than, not less than</td><td>ít nhất (lời cam kết ≥)</td><td>μ &lt; μ₀ (đi kiểm tra cam kết bị phá)</td></tr>
</tbody>
</table>

<h3>1. Liên tưởng phiên toà: vô tội cho tới khi có bằng chứng</h3>
<p>Trong phiên toà hình sự, bị cáo mặc định <strong>vô tội</strong>. Công tố viên phải đưa bằng chứng đủ mạnh ("vượt qua nghi ngờ hợp lý") thì toà mới tuyên có tội. Nếu bằng chứng yếu, toà tuyên "không đủ chứng cứ kết tội" (not guilty), chứ KHÔNG tuyên "bị cáo chắc chắn vô tội". Kiểm định giả thuyết là đúng cấu trúc đó.</p>
<table>
<thead><tr><th>Phiên toà</th><th>Kiểm định giả thuyết</th></tr></thead>
<tbody>
<tr><td>Bị cáo vô tội (mặc định)</td><td>H₀ đúng (mặc định): API đúng cam kết 200 ms</td></tr>
<tr><td>Công tố viên muốn chứng minh có tội</td><td>H₁: API chậm hơn 200 ms (điều ta nghi ngờ)</td></tr>
<tr><td>Bằng chứng</td><td>dữ liệu mẫu (x̄)</td></tr>
<tr><td>"Vượt qua nghi ngờ hợp lý"</td><td>x̄ rơi vào miền bác bỏ (xa μ₀ đến mức H₀ khó giải thích nổi)</td></tr>
<tr><td>Tuyên có tội</td><td>bác bỏ H₀ (reject H₀)</td></tr>
<tr><td>Tuyên không đủ chứng cứ</td><td>không bác bỏ được H₀ (fail to reject H₀)</td></tr>
<tr><td>Kết tội oan người vô tội</td><td>sai lầm loại I (xác suất α)</td></tr>
<tr><td>Thả kẻ có tội</td><td>sai lầm loại II (xác suất β)</td></tr>
</tbody>
</table>
<p><strong>Vì sao đặt "bị cáo vô tội" làm H₀?</strong> Vì xã hội coi kết tội oan là sai lầm nặng hơn thả nhầm, nên gánh nặng chứng minh nằm ở bên buộc tội. Thống kê cũng vậy: ta chỉ tuyên bố "có hiệu ứng" khi dữ liệu đủ mạnh, và xác suất tuyên bố oan bị khoá ở mức α nhỏ do ta chọn. Điều ta muốn chứng minh luôn đặt ở H₁.</p>
<p><strong>Nếu… thì sao?</strong> Nếu tòa chỉ cần "hơi nghi ngờ" là kết tội thì kết tội oan sẽ nhiều (α lớn) nhưng ít thả kẻ có tội (β nhỏ). Nếu đòi bằng chứng gần như tuyệt đối thì ít oan sai (α nhỏ) nhưng thả nhầm nhiều (β lớn). Hai sai lầm kéo nhau như bập bênh; mục 7 sẽ cho bạn thấy con số.</p>
<p><strong>Đời thường ở FPTU.</strong> Đồ án SWP391 chạy CI, bộ test xanh nghĩa là "chưa tìm thấy lỗi", không phải "chắc chắn không còn lỗi". Test không bắt được lỗi (không bác bỏ H₀: "code đúng") không chứng minh code đúng. Đó chính là mục 8.</p>

<h3>2. Vì sao phải kiểm định: x̄ luôn dao động</h3>
<p>Giả sử đội backend của cuongthai.com cam kết thời gian phản hồi trung bình của một endpoint là 200 ms, độ lệch chuẩn đã biết σ = 40 ms (số giả định). Bạn đo 16 request và được x̄ = 212 ms. Chậm thật không? Nhắc lại từ bài 6.4: dù μ đúng bằng 200, x̄ của 16 request vẫn lắc quanh 200 với sai số chuẩn σ/√n = 40/√16 = 10 ms. Lệch 12 ms chỉ hơn 1 sai số chuẩn: hoàn toàn có thể là may rủi. Còn nếu đo được x̄ = 240 thì lệch 4 sai số chuẩn, quá lạ nếu μ = 200.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Giả sử H₀ đúng</span><span class="lz-d">Tạm tin μ = μ₀ (như bị cáo vô tội).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Hỏi "x̄ này có lạ không?"</span><span class="lz-d">Nếu H₀ đúng thì x̄ phân phối quanh μ₀ với độ lắc σ/√n. Đo x̄ cách μ₀ bao nhiêu độ lắc.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Lạ quá ngưỡng thì bác bỏ</span><span class="lz-d">Ngưỡng do α quyết định: lạ đến mức chỉ có xác suất α xảy ra khi H₀ đúng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Phát biểu kết luận</span><span class="lz-d">Bác bỏ H₀ ⇒ có bằng chứng cho H₁. Không bác bỏ ⇒ chưa đủ bằng chứng (không phải H₀ đúng).</span></div>
</div>

<h3>3. Đặt H₀ và H₁ từ câu chữ của đề (đề hay hỏi nhất)</h3>
<p>Đề thi không viết sẵn H₀/H₁; bạn phải dịch câu văn thành ký hiệu. Dùng ba luật:</p>
<div class="callout ok"><ol>
<li><strong>H₀ luôn có dấu =</strong> (theo Montgomery: H₀: μ = μ₀), kể cả khi lời đề nói "at least" hay "at most". Đáp án đề thi có H₀ dạng "μ &gt; …" hoặc "μ ≠ …" là phương án sai.</li>
<li><strong>H₁ là điều đề muốn kiểm tra/chứng minh,</strong> viết bằng đúng một trong ba dấu ≠, &gt;, &lt;. Nó là "phần còn lại" khi cam kết bị phá.</li>
<li><strong>Chọn phía từ CÂU CHỮ, không từ số liệu.</strong> Nếu bạn thấy x̄ nhỏ hơn μ₀ rồi mới chọn H₁: μ &lt; μ₀ thì bạn đã chọn giả thuyết sau khi nhìn bằng chứng, tương đương gian lận (α thật sẽ lớn hơn mức bạn khai).</li>
</ol></div>
<table>
<thead><tr><th>Câu chữ trong đề</th><th>H₀</th><th>H₁</th><th>Loại</th></tr></thead>
<tbody>
<tr><td>"The average age of men is higher than that of women" (μ₁ so μ₂)</td><td>μ₁ = μ₂</td><td>μ₁ &gt; μ₂</td><td>một phía phải</td></tr>
<tr><td>"claims the average saturated fat does not exceed 1.6 g" (cam kết ≤ 1.6)</td><td>μ = 1.6</td><td>μ &gt; 1.6</td><td>một phía phải</td></tr>
<tr><td>"claims the product will increase output by at least 20 kWh" (cam kết ≥ 20)</td><td>μ = 20</td><td>μ &lt; 20</td><td>một phía trái</td></tr>
<tr><td>"fewer than 12 in ten thousand are unable to produce light" (p = tỉ lệ)</td><td>p = 0.0012</td><td>p &lt; 0.0012</td><td>một phía trái</td></tr>
<tr><td>"claims that 65% of residences are 3-bedroom" (kiểm tra có đúng không)</td><td>p = 0.65</td><td>p ≠ 0.65</td><td>hai phía</td></tr>
<tr><td>"is there evidence the mean weight differs from last year?"</td><td>μ = 15.4</td><td>μ ≠ 15.4</td><td>hai phía</td></tr>
</tbody>
</table>
<p>Với câu "fewer than 12 in ten thousand" cần chú ý: 12 trên mười nghìn là 12/10000 = 0.0012, không phải 0.12 hay 0.012. Đổi đơn vị sai là bẫy ngầm.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Gạch chân con số trong câu</div><div class="lz-nsub">Con số đi cùng giá trị cam kết/so sánh chính là μ₀ (hoặc p₀). Đổi % về số thập phân.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Viết H₀: tham số = μ₀</div><div class="lz-nsub">Luôn dấu =. Tham số là μ (trung bình) hay p (tỉ lệ) tuỳ đề nói "average" hay "proportion".</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tìm từ khoá chọn dấu của H₁</div><div class="lz-nsub">Dùng bảng ở mục 0: higher/exceeds ⇒ &gt;; fewer/lower ⇒ &lt;; differs/changed ⇒ ≠; "at most" ⇒ &gt;; "at least" ⇒ &lt;.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Đọc lại bằng lời</div><div class="lz-nsub">"Tôi chỉ bác bỏ H₀ khi dữ liệu ủng hộ H₁ đủ mạnh." Nếu câu đó vô lý thì sai phía.</div></div></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đặt H₁ theo con số của mẫu, hoặc cho dấu = vào H₁.</strong> Ví dụ "at least 20 kWh, mẫu cho trung bình 19" khiến nhiều người chọn H₁: μ &lt; 20 vì thấy 19 &lt; 20. Kết quả đúng nhưng lập luận sai; hãy chọn từ "at least" (cam kết ≥ ⇒ nghi ngờ nó bị phá ⇒ &lt;). Và H₁: μ = 20 hay H₀: μ ≠ 20 luôn sai: dấu = thuộc về H₀.</p></div>

<h3>4. Miền bác bỏ và giá trị tới hạn</h3>
<p>Khi H₀ đúng, x̄ phân phối chuẩn quanh μ₀ với độ lắc σ/√n (đúng khi tổng thể chuẩn, hoặc n đủ lớn theo CLT). Chuẩn hoá để biết x̄ cách μ₀ bao nhiêu "độ lắc":</p>
<div class="formula"><span class="lbl">Thống kê kiểm định z (khi biết σ)</span>z<sub>0</sub> = (x̄ − μ<sub>0</sub>) / (σ / √n)</div>
<ul>
<li><strong>z<sub>0</sub> (đọc "z không")</strong>: số sai số chuẩn mà x̄ nằm cách μ₀ (có dấu: dương là x̄ lớn hơn μ₀).</li>
<li><strong>x̄</strong>: trung bình mẫu quan sát được. <strong>μ<sub>0</sub></strong>: giá trị H₀ khẳng định. <strong>σ</strong>: độ lệch chuẩn tổng thể đã biết. <strong>n</strong>: cỡ mẫu.</li>
<li><strong>Điều kiện:</strong> σ đã biết, và (tổng thể chuẩn hoặc n lớn). Nếu chưa biết σ phải dùng t (bài 8.4).</li>
</ul>
<p>Nếu H₀ đúng thì z<sub>0</sub> ~ N(0, 1). Miền bác bỏ (critical region, rejection region) là vùng giá trị z<sub>0</sub> "lạ" đến mức xác suất rơi vào đó khi H₀ đúng chỉ bằng α. Điểm ranh giới là giá trị tới hạn (critical value).</p>
<table>
<thead><tr><th>H₁</th><th>Miền bác bỏ (theo z<sub>0</sub>)</th><th>Diện tích α nằm ở</th></tr></thead>
<tbody>
<tr><td>μ &gt; μ₀ (phải)</td><td>z<sub>0</sub> &gt; z<sub>α</sub></td><td>đuôi phải, toàn bộ α</td></tr>
<tr><td>μ &lt; μ₀ (trái)</td><td>z<sub>0</sub> &lt; −z<sub>α</sub></td><td>đuôi trái, toàn bộ α</td></tr>
<tr><td>μ ≠ μ₀ (hai phía)</td><td>z<sub>0</sub> &gt; z<sub>α/2</sub> hoặc z<sub>0</sub> &lt; −z<sub>α/2</sub></td><td>hai đuôi, mỗi đuôi α/2</td></tr>
</tbody>
</table>
<p><strong>Trực giác.</strong> Vì hai phía phải chia đôi α cho hai đuôi, giá trị tới hạn hai phía lớn hơn giá trị một phía cùng α (1.96 so với 1.645 khi α = 0.05). Tưởng tượng α = 0.05 là "ngân sách báo động giả": một phía dồn cả 5% về một đuôi nên ngưỡng gần tâm hơn; hai phía chia 2.5% cho mỗi đuôi nên phải đi xa hơn. Ngược lại, hai phía bắt được lệch cả hai hướng còn một phía thì "điếc" với hướng ngược lại.</p>
<p>Cùng quy tắc có thể viết thẳng trên x̄: bác bỏ nếu x̄ vượt ngưỡng c = μ₀ + z<sub>α</sub>·σ/√n (một phía phải). Dạng này cực kỳ tiện khi tính β. Giá trị z hay dùng, Python tính bằng NormalDist rồi bạn đối chiếu bảng:</p>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
print("Bảng z tới hạn (diện tích α ở đuôi phải):")
for a in [0.10, 0.05, 0.025, 0.01, 0.005]:
    print("z_" + str(a), "=", round(Z.inv_cdf(1 - a), 4))

mu0, sigma, n, alpha = 100, 15, 25, 0.05
se = sigma / n ** 0.5
k = lambda mu: (mu - mu0) * n ** 0.5 / sigma

# H1: μ &gt; μ0, μ thật = 106
c = mu0 + Z.inv_cdf(1 - alpha) * se
print("H1: μ &gt; μ0 | trực tiếp:", round(Z.cdf((c - 106) / se), 4), "| công thức:", round(Z.cdf(Z.inv_cdf(1 - alpha) - k(106)), 4))

# H1: μ &lt; μ0, μ thật = 94
c = mu0 - Z.inv_cdf(1 - alpha) * se
print("H1: μ &lt; μ0 | trực tiếp:", round(1 - Z.cdf((c - 94) / se), 4), "| công thức:", round(1 - Z.cdf(-Z.inv_cdf(1 - alpha) - k(94)), 4))

# H1: μ ≠ μ0, μ thật = 106
za2 = Z.inv_cdf(1 - alpha / 2)
lo, hi = mu0 - za2 * se, mu0 + za2 * se
print("H1: μ ≠ μ0 | trực tiếp:", round(Z.cdf((hi - 106) / se) - Z.cdf((lo - 106) / se), 4), "| công thức:", round(Z.cdf(za2 - k(106)) - Z.cdf(-za2 - k(106)), 4))</code></pre>
<div class="out">Bảng z tới hạn (diện tích α ở đuôi phải):
z_0.1 = 1.2816
z_0.05 = 1.6449
z_0.025 = 1.96
z_0.01 = 2.3263
z_0.005 = 2.5758
H1: μ &gt; μ0 | trực tiếp: 0.3612 | công thức: 0.3612
H1: μ &lt; μ0 | trực tiếp: 0.3612 | công thức: 0.3612
H1: μ ≠ μ0 | trực tiếp: 0.484 | công thức: 0.484</div>
<p>Hai dòng đầu của bảng (z<sub>0.10</sub> = 1.2816, z<sub>0.05</sub> = 1.6449) và z<sub>0.025</sub> = 1.96, z<sub>0.01</sub> = 2.33, z<sub>0.005</sub> = 2.576 là những số bạn nên thuộc. Đề thường cho sẵn "Let z<sub>0.05</sub> = 1.645" để dùng. Ba dòng cuối của output là kiểm công thức β ở mục 6; cứ để đó, đến mục 6 bạn sẽ hiểu.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên dấu của giá trị tới hạn phía trái.</strong> H₁: μ &lt; μ₀ thì giá trị tới hạn là <strong>−z<sub>α</sub></strong> (âm). Câu "critical value" với H₁ là "nhỏ hơn" mà chọn +2.05 là sai. Đồng thời z<sub>α</sub> theo Montgomery là điểm có diện tích α ở đuôi PHẢI; hai phía dùng z<sub>α/2</sub>, không phải z<sub>α</sub>.</p></div>

<h3>5. Hai loại sai lầm: bảng 2×2</h3>
<p>Quyết định của bạn chỉ có hai kết cục (bác bỏ hoặc không bác bỏ), sự thật cũng chỉ có hai khả năng (H₀ đúng hoặc sai) ⇒ bốn ô. Hai ô là quyết định đúng, hai ô là sai lầm.</p>
<table>
<thead><tr><th></th><th>Sự thật: H₀ đúng</th><th>Sự thật: H₀ sai</th></tr></thead>
<tbody>
<tr><td><strong>Bác bỏ H₀</strong></td><td>Sai lầm loại I (Type I error). Xác suất α. "Báo động giả", kết tội oan.</td><td>Quyết định đúng. Xác suất 1 − β = lực (power).</td></tr>
<tr><td><strong>Không bác bỏ H₀</strong></td><td>Quyết định đúng. Xác suất 1 − α.</td><td>Sai lầm loại II (Type II error). Xác suất β. "Bỏ sót", thả kẻ có tội.</td></tr>
</tbody>
</table>
<div class="formula"><span class="lbl">Định nghĩa α, β và lực (Montgomery 9.1)</span>α = P(bác bỏ H<sub>0</sub> | H<sub>0</sub> đúng)<br>β = P(không bác bỏ H<sub>0</sub> | H<sub>0</sub> sai)<br>lực = 1 − β = P(bác bỏ H<sub>0</sub> | H<sub>0</sub> sai)</div>
<ul>
<li><strong>Dấu | đọc là "với điều kiện"</strong>: P(A | B) là xác suất của A trong thế giới mà B đã xảy ra (bài 2.5). Hai sai lầm sống ở HAI thế giới khác nhau: α tính trong thế giới H₀ đúng, β tính trong thế giới H₀ sai.</li>
<li><strong>α do bạn chọn.</strong> Chọn trước khi nhìn dữ liệu; thường 0.05, 0.01 hoặc 0.10.</li>
<li><strong>β không chọn được trực tiếp.</strong> Nó phụ thuộc vào "H₀ sai kiểu nào": μ thật là 205 hay 240 cho β rất khác nhau (mục 6). "H₀ sai" là cả một tập hợp giá trị, nên muốn tính β phải chốt một giá trị thật cụ thể.</li>
</ul>
<p><strong>Liên hệ với khoảng tin cậy (bài 7.3):</strong> 1 − α = P(không bác bỏ | H₀ đúng) chính là mức tin cậy. α = 0.05 ứng với khoảng tin cậy 95%. Cùng một số 0.05, hai cách nhìn.</p>
<p><strong>Nghĩ theo hệ thống cảnh báo.</strong> Bạn cài cảnh báo "p95 vượt ngưỡng thì gọi người trực". Loại I là chuông reo giữa đêm dù hệ thống ổn (người trực mệt, dần phớt lờ chuông). Loại II là hệ thống hỏng mà chuông im (sự cố kéo dài không ai biết). Khi hậu quả loại II nặng hơn (máy bay, thiết bị y tế, bộ lọc thư lừa đảo) người ta chấp nhận α lớn hơn để giảm β; khi loại I tốn kém hơn (đình chỉ dây chuyền sản xuất, thu hồi sản phẩm) người ta siết α nhỏ lại. Góc kẻ xấu: kẻ gửi thư lừa đảo cố ý chỉnh nội dung cho giống thư thường, tức là cố đẩy β của bộ lọc lên.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nghĩ α + β = 1 hoặc β = 1 − α.</strong> Sai. α và β là xác suất có điều kiện của HAI thế giới khác nhau, không bù nhau. Cặp bù nhau là α với 1 − α (cùng thế giới H₀ đúng), và β với 1 − β = lực (cùng thế giới H₀ sai). Cũng đừng nhầm "lực = 1 − α".</p></div>

<h3>6. Tính β cho một giá trị thật cụ thể (kiểm định z)</h3>
<p>Trực giác bằng hình dung hai quả chuông: một quả tâm tại μ₀ (thế giới H₀), một quả tâm tại μ thật (thế giới H₁). Ngưỡng bác bỏ c là một vạch dọc. α là phần diện tích quả chuông H₀ nằm ở phía "bác bỏ". β là phần diện tích quả chuông H₁ nằm ở phía "không bác bỏ". Hai quả chuông càng chồng lên nhau (μ thật gần μ₀) thì β càng lớn: dữ liệu khó phân biệt hai thế giới.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Từ α tìm ngưỡng c theo đơn vị x̄</div><div class="lz-nsub">Một phía phải: c = μ₀ + z<sub>α</sub>·σ/√n. Hai phía: hai ngưỡng μ₀ ± z<sub>α/2</sub>·σ/√n.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Đổi sang thế giới thật</div><div class="lz-nsub">Trong thế giới μ thật, x̄ ~ N(μ thật, σ²/n): chuẩn hoá (c − μ thật)/(σ/√n).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">β = diện tích phía "không bác bỏ"</div><div class="lz-nsub">Một phía phải: β = P(x̄ ≤ c). Hai phía: β = P(thấp ≤ x̄ ≤ cao).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Lực = 1 − β</div><div class="lz-nsub">Kiểm tra: β ∈ [0, 1], và khi μ thật = μ₀ thì lực phải bằng đúng α.</div></div></div>
</div>
<div class="formula"><span class="lbl">β theo công thức (Montgomery 9.1, σ biết; δ = μ − μ₀)</span>H<sub>1</sub>: μ &gt; μ<sub>0</sub>: β = Φ(z<sub>α</sub> − δ√n / σ)<br>H<sub>1</sub>: μ &lt; μ<sub>0</sub>: β = 1 − Φ(−z<sub>α</sub> − δ√n / σ)<br>H<sub>1</sub>: μ ≠ μ<sub>0</sub>: β = Φ(z<sub>α/2</sub> − δ√n / σ) − Φ(−z<sub>α/2</sub> − δ√n / σ)</div>
<ul>
<li><strong>δ√n/σ</strong> là "độ dịch" của quả chuông thật so với quả chuông H₀, tính bằng số sai số chuẩn. Càng lớn thì β càng nhỏ.</li>
<li>Điều kiện: kiểm định z (σ biết), tổng thể chuẩn hoặc n lớn. Với H₁ trái δ âm.</li>
<li>Khuyến nghị: <strong>đừng học thuộc ba dòng, hãy làm theo bốn bước ở sơ đồ trên</strong> (dựng ngưỡng c rồi lấy diện tích). Công thức chỉ để đối chiếu; ba dòng cuối output ở mục 4 cho thấy hai cách cho cùng một số.</li>
</ul>
<p><strong>Nếu… thì sao?</strong> Nếu μ thật = μ₀ thì δ = 0 và "lực" chính là α (xác suất bác bỏ khi chẳng có gì khác). Nếu μ thật cực xa thì lực tiến tới 1. Đường cong lực theo μ thật xem ở Ví dụ 2 và mục ★.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng σ thay cho σ/√n khi chuẩn hoá, hoặc tính xác suất trong thế giới H₀ thay vì thế giới thật.</strong> Khi tính β phải chuẩn hoá quanh μ THẬT, không phải quanh μ₀. Chuẩn hoá quanh μ₀ cho ra α (hoặc xấp xỉ nó), không phải β.</p></div>

<h3>7. Tăng n, đổi α: α và β thay đổi thế nào</h3>
<p>Sai số chuẩn σ/√n co lại khi n tăng: hai quả chuông gầy đi và ít chồng nhau. Nếu bạn GIỮ α cố định (ngưỡng c được tính lại theo n mới) thì: <strong>α không đổi (vì do bạn chọn), β giảm, lực tăng.</strong> Ví dụ bên dưới (Ví dụ 4) cho thấy n = 16 → β = 0.4840, n = 100 → β = 0.0012. Hệ số dịch δ√n/σ nhân với √ của tỉ lệ tăng n: gấp 4 lần n thì độ dịch gấp đôi.</p>
<p>Chú ý lệch hiểu lầm thường gặp: nếu đề cho sẵn ngưỡng x̄ cố định (như "bác bỏ nếu x̄ &gt; 12.4") rồi tăng n, thì cả α lẫn β đều giảm vì sai số chuẩn co lại. Còn trong tình huống chuẩn của Montgomery (α được ấn định rồi tìm ngưỡng) thì chỉ β giảm.</p>
<p><strong>Đổi α ở cùng n</strong> thì sao? Chương trình dưới giữ n = 16, μ thật = 220 và chỉ đổi α:</p>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
mu0, sigma, n, mu = 200, 40, 16, 220
se = sigma / n ** 0.5
print("α     | ngưỡng c | β      | lực")
for alpha in [0.10, 0.05, 0.01, 0.001]:
    c = mu0 + Z.inv_cdf(1 - alpha) * se
    beta = Z.cdf((c - mu) / se)
    print(alpha, "|", round(c, 2), "|", round(beta, 4), "|", round(1 - beta, 4))</code></pre>
<div class="out">α     | ngưỡng c | β      | lực
0.1 | 212.82 | 0.2362 | 0.7638
0.05 | 216.45 | 0.3612 | 0.6388
0.01 | 223.26 | 0.6279 | 0.3721
0.001 | 230.9 | 0.8622 | 0.1378</div>
<p>Siết α từ 0.10 xuống 0.001 làm β phình từ 0.2362 lên 0.8622, lực xẹp từ 0.7638 xuống 0.1378. Đó là bập bênh: với dữ liệu cố định, chỉ có thể đổi chỗ giữa hai sai lầm. <strong>Cách duy nhất giảm cả hai</strong> là thêm dữ liệu (tăng n) hoặc đo chính xác hơn (giảm σ).</p>
<div class="callout warn">Tăng n quá tay có tác dụng phụ: với n cực lớn, chênh lệch nhỏ đến mức vô nghĩa về mặt kỹ thuật (1 ms) cũng bị bác bỏ. Kết luận "có ý nghĩa thống kê" khác với "có ý nghĩa thực tế". Luôn hỏi: độ lệch tối thiểu có giá trị là bao nhiêu?</div>

<h3>8. "Không bác bỏ" khác "chấp nhận H₀"</h3>
<p>Khi dữ liệu không đủ mạnh, bạn "fail to reject H₀". Đừng viết "chấp nhận H₀" hay "H₀ đúng". Lý do: β có thể rất lớn. Nếu thí nghiệm của bạn bé (n nhỏ) thì dù H₀ sai, bạn vẫn thường xuyên không bác bỏ được. Giống toà án thiếu nhân chứng thả người vì thiếu bằng chứng, chứ không phải vì xác nhận vô tội. Mô phỏng sau đặt sự thật là H₀ SAI (μ = 504, trong khi H₀: μ = 500), rồi lặp thí nghiệm:</p>
<pre><code class="language-python">import random
from statistics import NormalDist, mean

random.seed(7)
Z = NormalDist()
mu0, sigma, mu_that = 500, 8, 504
za2 = Z.inv_cdf(0.975)

def bac_bo(n):
    xb = mean(random.gauss(mu_that, sigma) for _ in range(n))
    z0 = (xb - mu0) / (sigma / n ** 0.5)
    return xb, z0, abs(z0) &gt; za2

print("Sự thật: μ = 504, H0 (μ = 500) SAI. Làm 8 thí nghiệm với n = 4:")
for i in range(1, 9):
    xb, z0, kq = bac_bo(4)
    print("Lần", i, "| x̄ =", round(xb, 2), "| z0 =", round(z0, 3), "|", "bác bỏ H0" if kq else "không bác bỏ H0")

N = 20000
for n in [4, 16, 64]:
    dem = sum(bac_bo(n)[2] for _ in range(N))
    print("n =", n, "→ tỉ lệ KHÔNG bác bỏ dù H0 sai:", round(1 - dem / N, 4))</code></pre>
<div class="out">Sự thật: μ = 504, H0 (μ = 500) SAI. Làm 8 thí nghiệm với n = 4:
Lần 1 | x̄ = 503.43 | z0 = 0.857 | không bác bỏ H0
Lần 2 | x̄ = 504.79 | z0 = 1.196 | không bác bỏ H0
Lần 3 | x̄ = 507.73 | z0 = 1.933 | không bác bỏ H0
Lần 4 | x̄ = 504.39 | z0 = 1.097 | không bác bỏ H0
Lần 5 | x̄ = 494.41 | z0 = -1.397 | không bác bỏ H0
Lần 6 | x̄ = 504.28 | z0 = 1.069 | không bác bỏ H0
Lần 7 | x̄ = 507.52 | z0 = 1.88 | không bác bỏ H0
Lần 8 | x̄ = 504.79 | z0 = 1.197 | không bác bỏ H0
n = 4 → tỉ lệ KHÔNG bác bỏ dù H0 sai: 0.8313
n = 16 → tỉ lệ KHÔNG bác bỏ dù H0 sai: 0.477
n = 64 → tỉ lệ KHÔNG bác bỏ dù H0 sai: 0.0208</div>
<p>Với n = 4, cả 8 lần đầu đều "không bác bỏ", và trong 20000 lần thì khoảng 83% số lần (0.8313) là không bác bỏ dù H₀ sai (khớp β lý thuyết 0.8299 ở Ví dụ 4). Với n = 64 chỉ còn khoảng 2% (0.0208). Cùng một sự thật, kết luận "không bác bỏ" nghĩa là gì phụ thuộc hoàn toàn vào n.</p>
<table>
<thead><tr><th>Kết quả</th><th>Cách viết đúng</th><th>Cách viết SAI</th></tr></thead>
<tbody>
<tr><td>z₀ rơi vào miền bác bỏ</td><td>"Bác bỏ H₀ ở mức α. Có đủ bằng chứng cho thấy μ &gt; 200."</td><td>"Chứng minh được μ &gt; 200 chắc chắn."</td></tr>
<tr><td>z₀ không rơi vào miền bác bỏ</td><td>"Không bác bỏ được H₀ (fail to reject H₀). Chưa đủ bằng chứng cho thấy μ &gt; 200."</td><td>"Chấp nhận H₀; μ = 200."</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "p lớn nên H₀ đúng".</strong> Không bác bỏ chỉ nói dữ liệu này chưa đủ sức. Muốn nói "đúng như cam kết" phải có lực đủ lớn và một khoảng tin cậy hẹp quanh μ₀ (bài 7.3). Trong đề trắc nghiệm, đáp án đúng cho kết quả này là "Fail to reject H₀", không phải "Accept H₀".</p></div>

<h3>9. Cây quyết định: từ câu chữ tới β</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Dịch câu chữ</span><span class="lz-d">Chọn tham số (μ hay p), μ₀, và H₁ theo từ khoá (mục 3).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chọn α, xác định miền bác bỏ</span><span class="lz-d">Một phía: z<sub>α</sub>. Hai phía: z<sub>α/2</sub>. Đổi sang ngưỡng x̄ nếu đề cho miền theo x̄.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đề hỏi α?</span><span class="lz-d">Tính trong thế giới H₀: chuẩn hoá quanh μ₀ bằng σ/√n.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đề hỏi β hoặc lực?</span><span class="lz-d">Cần một μ THẬT cụ thể: chuẩn hoá quanh μ thật, lấy diện tích phía "không bác bỏ". Lực = 1 − β.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Đọc kết luận</span><span class="lz-d">Bác bỏ ⇒ "có bằng chứng". Không bác bỏ ⇒ "chưa đủ bằng chứng", không bao giờ "H₀ đúng".</span></div>
</div>

<h3>✍ Ví dụ tính tay</h3>
<p>Bối cảnh chung (số giả định): endpoint của cuongthai.com cam kết thời gian phản hồi trung bình 200 ms; σ = 40 ms đã biết từ nhiều tháng log; mỗi lần kiểm tra đo n = 16 request.</p>

<p><strong>Ví dụ 1 — đặt H₀/H₁ rồi dựng miền bác bỏ.</strong> Đề: "Nghi ngờ endpoint chậm hơn cam kết 200 ms. Dùng α = 0.05. Viết H₀, H₁ và miền bác bỏ theo x̄. Nếu đổi sang bài toán 'có khác 200 ms không' thì miền thay đổi thế nào?"</p>
<p><em>Nhận diện:</em> từ khoá "slower than" (chậm hơn = lớn hơn) ⇒ một phía phải; σ biết ⇒ dùng z.</p>
<ol>
<li>H₀: μ = 200; H₁: μ &gt; 200.</li>
<li>Sai số chuẩn σ/√n = 40/√16 = 40/4 = 10.</li>
<li>Một phía phải, α = 0.05 ⇒ z<sub>0.05</sub> = 1.645.</li>
<li>Ngưỡng c = 200 + 1.645 × 10 = 200 + 16.45 = <strong>216.45</strong>. Bác bỏ nếu x̄ &gt; 216.45.</li>
<li>Nếu là hai phía: z<sub>0.025</sub> = 1.96 ⇒ 200 ± 1.96 × 10 = 200 ± 19.6 ⇒ bác bỏ nếu <strong>x̄ &lt; 180.40 hoặc x̄ &gt; 219.60</strong>.</li>
</ol>
<p><strong>Kết luận:</strong> cùng α = 0.05, hai phía phải "lạ hơn" mới bác bỏ (219.60 so với 216.45) vì mỗi đuôi chỉ giữ 2.5%. Kiểm bằng Python:</p>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
mu0, sigma, n, alpha = 200, 40, 16, 0.05
se = sigma / n ** 0.5
print("sai số chuẩn σ/√n =", se)

# Một phía: H1: μ &gt; 200
z_a = Z.inv_cdf(1 - alpha)
c = mu0 + z_a * se
print("z_0.05 =", round(z_a, 3))
print("Một phía phải: bác bỏ H0 nếu x̄ &gt;", round(c, 2))
print("Kiểm lại α = P(x̄ &gt; c | μ = 200) =", round(1 - Z.cdf((c - mu0) / se), 4))

# Hai phía: H1: μ ≠ 200
z_a2 = Z.inv_cdf(1 - alpha / 2)
lo, hi = mu0 - z_a2 * se, mu0 + z_a2 * se
print("z_0.025 =", round(z_a2, 3))
print("Hai phía: bác bỏ H0 nếu x̄ &lt;", round(lo, 2), "hoặc x̄ &gt;", round(hi, 2))
print("Kiểm lại α =", round(Z.cdf((lo - mu0) / se) + 1 - Z.cdf((hi - mu0) / se), 4))</code></pre>
<div class="out">sai số chuẩn σ/√n = 10.0
z_0.05 = 1.645
Một phía phải: bác bỏ H0 nếu x̄ &gt; 216.45
Kiểm lại α = P(x̄ &gt; c | μ = 200) = 0.05
z_0.025 = 1.96
Hai phía: bác bỏ H0 nếu x̄ &lt; 180.4 hoặc x̄ &gt; 219.6
Kiểm lại α = 0.05</div>
<p>Python in "216.45" và "180.4", "219.6" (bỏ số 0 cuối), khớp tính tay. Dòng "Kiểm lại α" cho đúng 0.05 ở cả hai trường hợp, nghĩa là các ngưỡng dựng đúng. Trong tính tay ta dùng z = 1.645, còn Python dùng z chính xác 1.644854; làm tròn hai chữ số thì trùng.</p>

<p><strong>Ví dụ 2 — tính β và lực cho một giá trị thật (một phía).</strong> Đề: "Cùng bài kiểm định ở Ví dụ 1 (H₁: μ &gt; 200, α = 0.05, n = 16, σ = 40). Nếu thật sự μ = 220 ms thì xác suất mắc sai lầm loại II là bao nhiêu? Lực bằng bao nhiêu?"</p>
<p><em>Nhận diện:</em> "sai lầm loại II" và "μ thật = 220" ⇒ tính β trong thế giới μ = 220.</p>
<ol>
<li>Ngưỡng bác bỏ c = 216.45 (từ Ví dụ 1).</li>
<li>β = P(không bác bỏ | μ = 220) = P(x̄ ≤ 216.45 | μ = 220).</li>
<li>Chuẩn hoá quanh μ thật: z = (216.45 − 220) / 10 = −0.355.</li>
<li>β = Φ(−0.355) ≈ <strong>0.3612</strong> (tra bảng: Φ(−0.36) = 0.3594 và Φ(−0.35) = 0.3632, z = −0.355 nằm giữa nên ra khoảng 0.361).</li>
<li>Lực = 1 − 0.3612 = <strong>0.6388</strong>.</li>
</ol>
<p><strong>Kết luận:</strong> nếu μ thật là 220 ms (chậm hơn cam kết 20 ms), quy trình này chỉ phát hiện được khoảng 64% số lần; 36% số lần ta bỏ sót. Lệch ở chữ số cuối giữa các cách tra bảng là do làm tròn khi tra; đề thi sẽ chọn phương án gần nhất. Kiểm bằng Python và xem lực thay đổi thế nào theo μ thật:</p>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
mu0, sigma, n, alpha = 200, 40, 16, 0.05
se = sigma / n ** 0.5
c = mu0 + Z.inv_cdf(1 - alpha) * se
print("Ngưỡng c =", round(c, 4))

mu_that = 220
beta = Z.cdf((c - mu_that) / se)
print("β tại μ = 220:", round(beta, 4))
print("Lực = 1 - β =", round(1 - beta, 4))

# Công thức Montgomery cho H1: μ &gt; μ0:  β = Φ(z_α − δ√n/σ), δ = μ − μ0
delta = mu_that - mu0
print("Theo công thức:", round(Z.cdf(Z.inv_cdf(1 - alpha) - delta * n ** 0.5 / sigma), 4))

print("μ thật | β      | lực")
for mu in [200, 205, 210, 215, 220, 225, 230, 240]:
    b = Z.cdf((c - mu) / se)
    print(mu, "   |", round(b, 4), "|", round(1 - b, 4))</code></pre>
<div class="out">Ngưỡng c = 216.4485
β tại μ = 220: 0.3612
Lực = 1 - β = 0.6388
Theo công thức: 0.3612
μ thật | β      | lực
200    | 0.95 | 0.05
205    | 0.8739 | 0.1261
210    | 0.7405 | 0.2595
215    | 0.5576 | 0.4424
220    | 0.3612 | 0.6388
225    | 0.1962 | 0.8038
230    | 0.0877 | 0.9123
240    | 0.0093 | 0.9907</div>
<p>Hàng μ = 200 cho lực 0.05 = α, đúng như phần "nếu… thì sao" ở mục 6. μ lệch càng xa thì lực càng lớn: ở 240 gần như chắc chắn (0.9907). Ở 205 gần như vô vọng (0.1261): lệch 5 ms mà chỉ dùng 16 request thì khó mà thấy.</p>

<p><strong>Ví dụ 3 — đề cho sẵn miền, tính α và β (kiểu đề thi).</strong> Đề: "Thời gian chạy một pipeline CI trước đây trung bình 30 phút, độ lệch chuẩn σ = 6 phút. Một mẫu n = 9 lần chạy. Ta quyết định: không bác bỏ H₀: μ = 30 nếu 26 ≤ x̄ ≤ 34, ngược lại bác bỏ (H₁: μ ≠ 30). (a) Tính α. (b) Tính β khi μ thật là 33, 36, 38."</p>
<p><em>Nhận diện:</em> miền cho sẵn theo x̄, hai phía; σ biết ⇒ chuẩn hoá bằng σ/√n.</p>
<ol>
<li>σ/√n = 6/√9 = 6/3 = 2.</li>
<li>(a) α = P(x̄ &lt; 26 hoặc x̄ &gt; 34 | μ = 30) = Φ((26 − 30)/2) + 1 − Φ((34 − 30)/2) = Φ(−2) + 1 − Φ(2) = 2 × 0.02275 = <strong>0.0455</strong> (nếu làm tròn Φ(−2) = 0.0228 rồi mới nhân đôi thì ra 0.0456: lệch do làm tròn khi tra bảng).</li>
<li>(b) β(μ) = Φ((34 − μ)/2) − Φ((26 − μ)/2).</li>
<li>μ = 33: Φ(0.5) − Φ(−3.5) = 0.6915 − 0.0002 = <strong>0.6913</strong>.</li>
<li>μ = 36: Φ(−1) − Φ(−5) = 0.1587 − 0 = <strong>0.1587</strong>.</li>
<li>μ = 38: Φ(−2) − Φ(−6) = 0.0228 − 0 = <strong>0.0228</strong>.</li>
</ol>
<p><strong>Kết luận:</strong> xác suất báo động giả khoảng 4.55%. Pipeline chậm thêm 3 phút (μ = 33) hầu như không bị phát hiện (β ≈ 0.69), nhưng chậm thêm 8 phút (μ = 38) gần như luôn bị bắt (lực khoảng 0.98). Python:</p>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
mu0, sigma, n = 30, 6, 9
se = sigma / n ** 0.5
lo, hi = 26, 34
print("σ/√n =", se)
alpha = Z.cdf((lo - mu0) / se) + 1 - Z.cdf((hi - mu0) / se)
print("α =", round(alpha, 4))
for mu in [33, 36, 38]:
    beta = Z.cdf((hi - mu) / se) - Z.cdf((lo - mu) / se)
    print("μ thật =", mu, "-&gt; β =", round(beta, 4), "| lực =", round(1 - beta, 4))</code></pre>
<div class="out">σ/√n = 2.0
α = 0.0455
μ thật = 33 -&gt; β = 0.6912 | lực = 0.3088
μ thật = 36 -&gt; β = 0.1587 | lực = 0.8413
μ thật = 38 -&gt; β = 0.0228 | lực = 0.9772</div>
<p>Python cho β(33) = 0.6912, tính tay cho 0.6913: lệch 0.0001 do làm tròn khi tra bảng Φ(0.5) và Φ(−3.5). Hai đáp án đều nằm trong sai số làm tròn; chọn phương án gần nhất.</p>

<p><strong>Ví dụ 4 — hai phía, tăng n (mức đề FE).</strong> Đề: "Máy rót chai nước nhà máy phải rót trung bình 500 ml, σ = 8 ml đã biết. Kiểm định H₀: μ = 500 so với H₁: μ ≠ 500 ở α = 0.05. Nếu thật sự μ = 504 ml, tính β khi n = 16, rồi nhận xét khi n tăng lên 36, 64, 100."</p>
<p><em>Nhận diện:</em> "μ thật = 504" + "β" ⇒ tính β hai phía ở một giá trị thật; "n tăng" ⇒ α giữ nguyên 0.05, ngưỡng tính lại.</p>
<ol>
<li>n = 16: σ/√n = 8/4 = 2; z<sub>0.025</sub> = 1.96 ⇒ không bác bỏ khi 500 ± 1.96 × 2 = 500 ± 3.92 ⇒ 496.08 ≤ x̄ ≤ 503.92.</li>
<li>β = P(496.08 ≤ x̄ ≤ 503.92 | μ = 504) = Φ((503.92 − 504)/2) − Φ((496.08 − 504)/2) = Φ(−0.04) − Φ(−3.96).</li>
<li>Φ(−0.04) = 0.4840; Φ(−3.96) ≈ 0.00004 (làm tròn 0.0000). β = <strong>0.4840</strong>, lực = <strong>0.5160</strong>.</li>
<li>Đối chiếu công thức: δ√n/σ = 4 × 4/8 = 2 ⇒ β = Φ(1.96 − 2) − Φ(−1.96 − 2) = Φ(−0.04) − Φ(−3.96): cùng số.</li>
<li>n = 36: δ√n/σ = 4 × 6/8 = 3 ⇒ β = Φ(1.96 − 3) − Φ(−1.96 − 3) = Φ(−1.04) − Φ(−4.96) = <strong>0.1492</strong>.</li>
<li>n = 64: độ dịch 4 ⇒ β = Φ(−2.04) = <strong>0.0207</strong>. n = 100: độ dịch 5 ⇒ β = Φ(−3.04) = <strong>0.0012</strong>.</li>
</ol>
<p><strong>Kết luận:</strong> với n = 16 máy lệch 4 ml bị bỏ sót khoảng nửa số lần; n = 64 thì bỏ sót chỉ khoảng 2%; α luôn giữ 0.05. Python:</p>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
mu0, sigma, alpha, mu = 500, 8, 0.05, 504
za2 = Z.inv_cdf(1 - alpha / 2)
delta = mu - mu0
print("n   | khoảng không bác bỏ của x̄ | β      | lực    | β theo công thức")
for n in [4, 16, 36, 64, 100]:
    se = sigma / n ** 0.5
    lo, hi = mu0 - za2 * se, mu0 + za2 * se
    beta = Z.cdf((hi - mu) / se) - Z.cdf((lo - mu) / se)
    k = delta * n ** 0.5 / sigma
    ct = Z.cdf(za2 - k) - Z.cdf(-za2 - k)
    print(n, "|", round(lo, 2), "đến", round(hi, 2), "|", round(beta, 4), "|", round(1 - beta, 4), "|", round(ct, 4))</code></pre>
<div class="out">n   | khoảng không bác bỏ của x̄ | β      | lực    | β theo công thức
4 | 492.16 đến 507.84 | 0.8299 | 0.1701 | 0.8299
16 | 496.08 đến 503.92 | 0.484 | 0.516 | 0.484
36 | 497.39 đến 502.61 | 0.1492 | 0.8508 | 0.1492
64 | 498.04 đến 501.96 | 0.0207 | 0.9793 | 0.0207
100 | 498.43 đến 501.57 | 0.0012 | 0.9988 | 0.0012</div>
<p>Cột "β theo công thức" trùng cột β tính trực tiếp ở mọi n. Chú ý n = 4 cho β = 0.8299: gần như luôn "không bác bỏ", dù máy đã lệch. Đây là lý do mục 8.</p>

<h3>🐍 Kiểm bằng Python</h3>
<p>Chương trình sau cho bạn THẤY α và β bằng cách làm thí nghiệm hàng chục nghìn lần. Lưu thành <code>mophong.py</code>, chạy <code>python3 mophong.py</code> (Mac) hoặc <code>py mophong.py</code> (Windows). Mỗi cột là 20000 lần làm kiểm định ở một "thế giới": cột trái H₀ đúng (μ = 200), cột phải H₀ sai (μ = 220); quy tắc luôn là "bác bỏ nếu x̄ &gt; ngưỡng".</p>
<pre><code class="language-python">import random
from statistics import NormalDist, mean

random.seed(291)
Z = NormalDist()
mu0, sigma, n, alpha = 200, 40, 16, 0.05
se = sigma / n ** 0.5
c = mu0 + Z.inv_cdf(1 - alpha) * se
print("Quy tắc: bác bỏ H0 nếu x̄ &gt;", round(c, 2), "(ms)")

def mot_lan_kiem_dinh(mu_that):
    mau = [random.gauss(mu_that, sigma) for _ in range(n)]
    return mean(mau) &gt; c

N = 20000
so_bac_bo_khi_H0_dung = sum(mot_lan_kiem_dinh(200) for _ in range(N))
so_bac_bo_khi_H0_sai = sum(mot_lan_kiem_dinh(220) for _ in range(N))

print("Bảng 2×2 (mỗi cột là 20000 lần làm thí nghiệm):")
print("                     | H0 đúng (μ = 200) | H0 sai (μ = 220)")
print("Bác bỏ H0            |", so_bac_bo_khi_H0_dung, "(loại I)  |", so_bac_bo_khi_H0_sai, "(đúng)")
print("Không bác bỏ H0      |", N - so_bac_bo_khi_H0_dung, "(đúng)    |", N - so_bac_bo_khi_H0_sai, "(loại II)")
print("α mô phỏng =", round(so_bac_bo_khi_H0_dung / N, 4), "| α lý thuyết =", round(1 - Z.cdf((c - 200) / se), 4))
beta_lt = Z.cdf((c - 220) / se)
print("β mô phỏng =", round(1 - so_bac_bo_khi_H0_sai / N, 4), "| β lý thuyết =", round(beta_lt, 4))
print("Lực mô phỏng =", round(so_bac_bo_khi_H0_sai / N, 4), "| lực lý thuyết =", round(1 - beta_lt, 4))</code></pre>
<div class="out">Quy tắc: bác bỏ H0 nếu x̄ &gt; 216.45 (ms)
Bảng 2×2 (mỗi cột là 20000 lần làm thí nghiệm):
                     | H0 đúng (μ = 200) | H0 sai (μ = 220)
Bác bỏ H0            | 966 (loại I)  | 12753 (đúng)
Không bác bỏ H0      | 19034 (đúng)    | 7247 (loại II)
α mô phỏng = 0.0483 | α lý thuyết = 0.05
β mô phỏng = 0.3623 | β lý thuyết = 0.3612
Lực mô phỏng = 0.6377 | lực lý thuyết = 0.6388</div>
<p>Đọc bảng: ở cột trái, tỉ lệ bác bỏ (loại I) khoảng 966/20000 = 0.0483, quanh α = 0.05. Ở cột phải, tỉ lệ không bác bỏ (loại II) khoảng 7247/20000 = 0.3623, quanh β = 0.3612. Hai cột không cộng thành 100% vì thuộc hai thế giới khác nhau. Sai khác nhỏ giữa mô phỏng và lý thuyết là dao động ngẫu nhiên (seed cố định nên chạy lại ra đúng số này). Đối chiếu phần ví dụ: β lý thuyết 0.3612 khớp Ví dụ 2.</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p><strong>Các DẠNG câu của phần này trong Progress Test và Final Exam</strong> (nói định tính):</p>
<ul>
<li><strong>Dịch đề thành giả thuyết:</strong> cho một câu cam kết/nghi ngờ, chọn cặp H₀, H₁ đúng trong bốn phương án. Phương án nhiễu: H₀ có dấu khác =, H₁ có dấu =, sai phía, đổi chỗ H₀ với H₁. Có cả câu hỏi tỉ lệ (đổi "12 in ten thousand" sang 0.0012).</li>
<li><strong>Nhận diện hai phía:</strong> "Which is a two-sided alternative?" chọn cặp H₀: tham số = p₀, H₁: tham số ≠ p₀.</li>
<li><strong>Giá trị tới hạn:</strong> cho α và phía (kèm z<sub>α</sub> cho sẵn), chọn giá trị tới hạn, nhớ dấu âm khi H₁ là "nhỏ hơn", và z<sub>α</sub> hay z<sub>α/2</sub>.</li>
<li><strong>Khái niệm:</strong> "The critical value defines the cutoff beyond which H₀ is rejected"; sai lầm loại I/II trong ngữ cảnh; ảnh hưởng của n; "fail to reject" nghĩa là gì.</li>
<li><strong>Tính α hoặc β</strong> cho miền cho sẵn (mức này gặp ở bài toán dài hơn).</li>
</ul>
<p><strong>Sáu câu tự luyện</strong> (số khác đề thật). Đáp số kiểm bằng Python bên dưới.</p>
<p><strong>Câu 1.</strong> Một quán cà phê quảng cáo rằng thời gian chờ trung bình "không vượt quá 5 phút". Nhân viên kiểm tra muốn thử xem lời quảng cáo có bị phá không. Cặp giả thuyết nào đúng? A. H₀: μ = 5, H₁: μ ≠ 5. B. H₀: μ = 5, H₁: μ &lt; 5. C. H₀: μ = 5, H₁: μ &gt; 5. D. H₀: μ &gt; 5, H₁: μ = 5.</p>
<p><strong>Câu 2.</strong> Đội DevOps kiểm định H₀: p = 0.03 so với H₁: p &gt; 0.03 (p là tỉ lệ request lỗi sau bản phát hành) để quyết định có rollback không. Sai lầm loại II là gì? A. Rollback dù tỉ lệ lỗi thật vẫn là 3%. B. Không rollback (không bác bỏ H₀) dù tỉ lệ lỗi thật đã cao hơn 3%. C. Kết luận chắc chắn rằng tỉ lệ lỗi đúng bằng 3%. D. Xác suất của nó bằng 1 − α.</p>
<p><strong>Câu 3.</strong> Kiểm định H₀: μ = μ₀ so với H₁: μ &lt; μ₀ với σ biết, α = 0.01. Cho z<sub>0.01</sub> = 2.33, z<sub>0.005</sub> = 2.58. Giá trị tới hạn của z<sub>0</sub> là: A. 2.33. B. −2.33. C. ±2.58. D. −1.645.</p>
<p><strong>Câu 4.</strong> H₀: μ = 12 so với H₁: μ &gt; 12, σ = 0.6, n = 9. Quy tắc: bác bỏ H₀ nếu x̄ &gt; 12.4. Giá trị α là: A. 0.0228. B. 0.0455. C. 0.2525. D. 0.9772.</p>
<p><strong>Câu 5.</strong> Cùng kiểm định ở Câu 4. Nếu thực tế μ = 12.5 thì β xấp xỉ: A. 0.0228. B. 0.3085. C. 0.4338. D. 0.6915.</p>
<p><strong>Câu 6.</strong> Máy rót chai (σ = 8, H₀: μ = 500, H₁: μ ≠ 500, α = 0.05). Giữ α = 0.05 và tăng n từ 16 lên 64, trong khi μ thật vẫn là 504. Điều nào đúng? A. α vẫn 0.05 và β giảm. B. α giảm và β giảm. C. α tăng, β giảm. D. β không đổi vì μ thật không đổi.</p>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
print("Câu 1: H0: μ = 5, H1: μ &gt; 5 (đề nói 'không vượt quá 5')")
print("Câu 2: loại II = không bác bỏ H0 khi tỉ lệ lỗi thật đã cao hơn 3%")
print("Câu 3: z_0.01 =", round(Z.inv_cdf(0.99), 4), "| z_0.005 =", round(Z.inv_cdf(0.995), 4), "| z_0.05 =", round(Z.inv_cdf(0.95), 4))
print("        H1: μ &lt; μ0, α = 0.01 → giá trị tới hạn = -2.33")

se = 0.6 / 9 ** 0.5
z = (12.4 - 12) / se
alpha = 1 - Z.cdf(z)
print("Câu 4: σ/√n =", round(se, 4), "| z =", round(z, 4), "| α =", round(alpha, 4))
print("        nếu lỡ nhân đôi (hai phía):", round(2 * alpha, 4), "| nếu lỡ dùng σ thay σ/√n:", round(1 - Z.cdf((12.4 - 12) / 0.6), 4))

beta = Z.cdf((12.4 - 12.5) / se)
print("Câu 5: β =", round(beta, 4), "| lực =", round(1 - beta, 4), "| lỡ dùng σ:", round(Z.cdf((12.4 - 12.5) / 0.6), 4))

# Câu 6: giữ α = 0.05 hai phía, μ thật = 504, σ = 8, tăng n
za2 = Z.inv_cdf(0.975)
for n in [16, 64]:
    k = 4 * n ** 0.5 / 8
    print("Câu 6: n =", n, "→ α = 0.05 (giữ nguyên), β =", round(Z.cdf(za2 - k) - Z.cdf(-za2 - k), 4))</code></pre>
<div class="out">Câu 1: H0: μ = 5, H1: μ &gt; 5 (đề nói 'không vượt quá 5')
Câu 2: loại II = không bác bỏ H0 khi tỉ lệ lỗi thật đã cao hơn 3%
Câu 3: z_0.01 = 2.3263 | z_0.005 = 2.5758 | z_0.05 = 1.6449
        H1: μ &lt; μ0, α = 0.01 → giá trị tới hạn = -2.33
Câu 4: σ/√n = 0.2 | z = 2.0 | α = 0.0228
        nếu lỡ nhân đôi (hai phía): 0.0455 | nếu lỡ dùng σ thay σ/√n: 0.2525
Câu 5: β = 0.3085 | lực = 0.6915 | lỡ dùng σ: 0.4338
Câu 6: n = 16 → α = 0.05 (giữ nguyên), β = 0.484
Câu 6: n = 64 → α = 0.05 (giữ nguyên), β = 0.0207</div>
<p><strong>Đáp án và lời giải ngắn.</strong></p>
<ul>
<li><strong>Câu 1: C.</strong> Cam kết "không vượt quá 5" (≤ 5), nên kiểm tra nó bị phá nghĩa là μ &gt; 5; H₀ luôn có dấu =. <em>Nhiễu hấp dẫn:</em> B (nhầm hướng vì thấy chữ "không"), A (thấy "kiểm tra" là nghĩ hai phía), D (đưa dấu &gt; vào H₀).</li>
<li><strong>Câu 2: B.</strong> Loại II = H₀ sai mà không bác bỏ: lỗi vẫn bị bỏ qua. <em>Nhiễu:</em> A là loại I (rollback oan); C sai vì không bác bỏ không bao giờ là "chắc chắn"; D là cặp bù sai (1 − α là xác suất không bác bỏ khi H₀ đúng).</li>
<li><strong>Câu 3: B (−2.33).</strong> Phía trái ⇒ −z<sub>α</sub> = −z<sub>0.01</sub>. <em>Nhiễu:</em> A quên dấu âm; C là hai phía (α/2 = 0.005); D lấy α = 0.05.</li>
<li><strong>Câu 4: A (0.0228).</strong> σ/√n = 0.6/3 = 0.2; z = (12.4 − 12)/0.2 = 2; α = 1 − Φ(2) = 0.0228. <em>Nhiễu:</em> B nhân đôi vì tưởng hai phía (một phía thôi); C dùng σ thay σ/√n (z = 0.667); D = Φ(2), diện tích sai bên.</li>
<li><strong>Câu 5: B (0.3085).</strong> β = P(x̄ ≤ 12.4 | μ = 12.5) = Φ((12.4 − 12.5)/0.2) = Φ(−0.5) = 0.3085. <em>Nhiễu:</em> D = 0.6915 là lực (1 − β); C dùng σ thay σ/√n (Φ(−0.1/0.6)); A là α của câu trước.</li>
<li><strong>Câu 6: A.</strong> α do bạn ấn định nên giữ 0.05; μ thật cố định nhưng độ dịch δ√n/σ tăng từ 2 lên 4 nên β giảm. <em>Nhiễu:</em> B đúng chỉ khi giữ NGƯỠNG x̄ cố định; D quên rằng β phụ thuộc n qua sai số chuẩn.</li>
</ul>
<p><strong>Mẹo làm nhanh.</strong> (1) H₀ luôn là dòng có dấu =; gạch ngay phương án có H₀ không dùng dấu =. (2) Từ khoá hướng dẫn phía (mục 0), không nhìn số mẫu. (3) α: chuẩn hoá bằng μ₀; β: chuẩn hoá bằng μ thật. (4) Câu hỏi chỉ khái niệm: nhớ "α là xác suất loại I và do ta chọn; tăng n làm β giảm; không bác bỏ ≠ chấp nhận".</p>
<p><strong>Tự kiểm đáp số.</strong> Mọi xác suất phải trong [0, 1]; α + (1 − α) = 1 và β + lực = 1 nhưng α + β thì không; β lớn khi μ thật gần μ₀; lực ≥ α luôn đúng (vì khi μ thật = μ₀ lực = α và lực tăng khi μ thật rời xa); nếu bạn nhận được β lớn hơn 1 − α thì hầu như chắc đã tính sai phía.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy hay sai trong đề.</strong> (a) Nhầm sai lầm loại I với loại II khi ngữ cảnh viết dài (hãy quy về "H₀ thật là gì, ta đã làm gì"). (b) Dùng z<sub>α</sub> thay z<sub>α/2</sub> cho hai phía. (c) Tính β trong thế giới H₀. (d) Chọn "chấp nhận H₀" thay vì "fail to reject". (e) Khi đề cho %, quên đổi ra số thập phân (0.0012, không phải 12).</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Mọi quyết định "đổi cái này có tốt hơn không" ở công ty phần mềm đều là kiểm định giả thuyết trá hình.</p>
<ul>
<li><strong>A/B test giao diện.</strong> H₀: tỉ lệ đăng ký của bản mới bằng bản cũ; H₁: khác. Loại I là tung ra nút mới trông có vẻ tốt nhưng không có tác dụng thật; loại II là bỏ rơi một cải tiến thật. Việc quyết định cỡ mẫu trước thí nghiệm chính là chọn lực. Công cụ: Python (statsmodels), Excel, SQL để lấy số liệu.</li>
<li><strong>Cảnh báo giám sát.</strong> Ngưỡng cảnh báo p95 độ trễ vượt SLA chính là một miền bác bỏ. Ngưỡng quá nhạy: α lớn ⇒ báo động giả, kỹ sư mệt mỏi và phớt lờ. Ngưỡng quá chậm: β lớn ⇒ sự cố kéo dài mới có người biết. Số liệu minh hoạ (số giả định): chạy 20 kiểm định song song ở α = 0.05 trên cuongthai.com (mỗi kiểm định cho một endpoint) khi tất cả đều bình thường:</li>
</ul>
<pre><code class="language-python">import random
from statistics import NormalDist

random.seed(2026)
Z = NormalDist()
za2 = Z.inv_cdf(0.975)
k = 20
print("Xác suất ít nhất 1 báo động giả khi chạy", k, "kiểm định (α = 0.05):", round(1 - 0.95 ** k, 4))

N = 5000
dem = 0
for _ in range(N):
    # H0 đúng ở cả 20 chỉ số, mỗi z0 ~ N(0, 1)
    if any(abs(random.gauss(0, 1)) &gt; za2 for _ in range(k)):
        dem += 1
print("Mô phỏng", N, "lần:", round(dem / N, 4))

a = 0.05 / k
print("Hạ α mỗi kiểm định xuống", a, "→ xác suất ít nhất 1 báo động giả =", round(1 - (1 - a) ** k, 4))</code></pre>
<div class="out">Xác suất ít nhất 1 báo động giả khi chạy 20 kiểm định (α = 0.05): 0.6415
Mô phỏng 5000 lần: 0.642
Hạ α mỗi kiểm định xuống 0.0025 → xác suất ít nhất 1 báo động giả = 0.0488</div>
<p>Xác suất ít nhất một báo động giả khoảng 0.6415 (1 − 0.95<sup>20</sup>): theo dõi 20 chỉ số mà mỗi chỉ số dùng α = 0.05 thì gần như tuần nào cũng có chuông reo oan. Hạ α mỗi kiểm định xuống 0.0025 (chia cho 20, tên là hiệu chỉnh Bonferroni, đi sâu ở khoá Statistics &amp; Data Science) kéo xác suất về 0.0488. Đây cũng là cơ chế của "p-hacking": thử nhiều thứ rồi chỉ báo cáo thứ có ý nghĩa.</p>
<ul>
<li><strong>Kiểm soát chất lượng sản xuất / phần cứng.</strong> Dây chuyền rót chai (Ví dụ 4) cần lực đủ cao để phát hiện máy lệch sớm; chi phí loại II (chai thiếu nước) so với loại I (dừng máy kiểm tra) quyết định α.</li>
</ul>
<div class="note-ct">Phần nền này có ở khoá Statistics &amp; Data Science bài <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-1-logic-kiem-dinh">5.1 — Logic của kiểm định</a>. Muốn học sâu về lực và cỡ mẫu: <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-4-luc-co-mau">5.4 — Lực kiểm định và cỡ mẫu</a>; về kiểm định nhiều lần: <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-5-kiem-dinh-boi">5.5 — Kiểm định bội</a>; về bẫy khi chạy A/B thật: <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-3-bay-ab">8.3 — Các bẫy của A/B test</a>.</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Sai lầm loại I và II là gì? Cho ví dụ bên phần mềm."</strong> Loại I: bác bỏ H₀ khi H₀ đúng (báo động giả, vd rollback oan một bản phát hành tốt); loại II: không bác bỏ khi H₀ sai (bỏ sót, vd để lọt bản phát hành lỗi). Nêu α là xác suất loại I và nêu rằng β phụ thuộc cỡ hiệu ứng thật.</li>
<li><strong>"Làm sao giảm cả hai loại sai lầm?"</strong> Chỉ có thêm dữ liệu (tăng n) hoặc giảm nhiễu (σ nhỏ hơn). Đổi α chỉ đổi chỗ giữa hai loại.</li>
<li><strong>"A/B test không cho kết quả có ý nghĩa, có nghĩa là hai bản giống nhau không?"</strong> Không: "không bác bỏ" khác "chấp nhận H₀". Có thể mẫu quá nhỏ (lực thấp). Trả lời nên nhắc kiểm tra lực và khoảng tin cậy của hiệu.</li>
</ul>

<h3>★ Nâng cao / ngoài giáo trình (không thi)</h3>
<p><strong>Đường cong lực.</strong> Với một kiểm định hai phía, vẽ lực theo μ thật cho thấy hình chữ U có đáy bằng α tại μ₀. Chương trình dưới in hình đó bằng ký tự và tìm n nhỏ nhất để đạt lực 0.80 (mức quy ước thường dùng) bằng cách thử lần lượt; công thức cỡ mẫu để đạt β cho trước sẽ được giới thiệu ở bài 8.3.</p>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
mu0, sigma, alpha = 500, 8, 0.05
za2 = Z.inv_cdf(1 - alpha / 2)

def luc(mu, n):
    se = sigma / n ** 0.5
    lo, hi = mu0 - za2 * se, mu0 + za2 * se
    return 1 - (Z.cdf((hi - mu) / se) - Z.cdf((lo - mu) / se))

print("Đường cong lực (n = 16, hai phía, α = 0.05); mỗi # ≈ 0.025")
for mu in range(496, 505):
    p = luc(mu, 16)
    print(mu, "|", "#" * round(p / 0.025), round(p, 4))

print("n nhỏ nhất để lực ≥ 0.80 khi μ thật lệch khỏi 500 một đoạn δ:")
for delta in [8, 4, 2, 1]:
    n = 1
    while luc(mu0 + delta, n) &lt; 0.80:
        n += 1
    print("δ =", delta, "→ n =", n)</code></pre>
<div class="out">Đường cong lực (n = 16, hai phía, α = 0.05); mỗi # ≈ 0.025
496 | ##################### 0.516
497 | ############# 0.323
498 | ####### 0.1701
499 | ### 0.0791
500 | ## 0.05
501 | ### 0.0791
502 | ####### 0.1701
503 | ############# 0.323
504 | ##################### 0.516
n nhỏ nhất để lực ≥ 0.80 khi μ thật lệch khỏi 500 một đoạn δ:
δ = 8 → n = 8
δ = 4 → n = 32
δ = 2 → n = 126
δ = 1 → n = 503</div>
<p>Hình chữ U đối xứng, đáy tại 500 bằng đúng 0.05. Lệch 1 ml cần n = 503 mới đạt lực 0.80; lệch 2 ml cần 126 (ít hơn khoảng 4 lần); lệch 4 ml cần 32. Quy luật: độ lệch nhỏ đi một nửa thì n tăng khoảng gấp bốn, vì độ dịch δ√n/σ tỉ lệ với √n.</p>
<p><strong>Mốc lịch sử.</strong> Khung "hai loại sai lầm, α, β, lực" là lý thuyết kiểm định do Neyman và Pearson công bố năm 1933 (bổ đề Neyman–Pearson). Trước đó, năm 1925, cuốn <em>Statistical Methods for Research Workers</em> của R. A. Fisher đã phổ biến các phương pháp kiểm định cho người làm nghiên cứu. Đề thi bài này chỉ cần phần "logic" ở trên.</p>
<p><strong>Hướng tiếp theo.</strong> P-value (xác suất thấy dữ liệu cực đoan như vậy khi H₀ đúng) ở bài 8.3; kiểm định t ở bài 8.4; kiểm định tỉ lệ ở bài 8.5. Mọi kiểm định sau này dùng cùng logic H₀, H₁, α, β, lực mà bạn vừa học.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tình huống (số giả định): trang chủ cuongthai.com cam kết tải trung bình 2.0 giây; σ = 0.5 giây đã biết; bạn muốn phát hiện trang chậm hơn cam kết. Viết H₀, H₁ (một phía phải), chọn α = 0.05.</li>
<li>Với n = 16: tính sai số chuẩn, ngưỡng c = 2.0 + 1.645 × σ/√n bằng tay.</li>
<li>Nếu thực tế μ = 2.3 giây, tính β và lực (chuẩn hoá quanh 2.3). Làm lại với n = 64.</li>
<li>Viết một câu kết luận bằng lời: tăng n từ 16 lên 64 làm gì với α và β?</li>
<li>Chạy <code>python3 10-thuc-hanh.py</code> (trong thư mục chương trình của bài) để đối chiếu.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn có σ/√n = 0.125 và 0.0625, c = 2.2056 và 2.1028, β = 0.2251 (n = 16) và 0.0008 (n = 64), và câu kết luận "α giữ 0.05, β giảm mạnh".</p></div>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
mu0, sigma, mu_that, alpha = 2.0, 0.5, 2.3, 0.05
for n in [16, 64]:
    se = sigma / n ** 0.5
    c = mu0 + Z.inv_cdf(1 - alpha) * se
    beta = Z.cdf((c - mu_that) / se)
    print("n =", n, "| σ/√n =", se, "| c =", round(c, 4), "| β =", round(beta, 4), "| lực =", round(1 - beta, 4))</code></pre>
<div class="out">n = 16 | σ/√n = 0.125 | c = 2.2056 | β = 0.2251 | lực = 0.7749
n = 64 | σ/√n = 0.0625 | c = 2.1028 | β = 0.0008 | lực = 0.9992</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">null hypothesis H₀ (giả thuyết không)</span><span class="v">điều tạm tin là đúng; luôn viết với dấu =.</span></div>
<div class="kv"><span class="k">alternative hypothesis H₁ (giả thuyết đối)</span><span class="v">điều muốn chứng minh; dùng ≠, &gt; hoặc &lt;.</span></div>
<div class="kv"><span class="k">critical region / critical value (miền bác bỏ / giá trị tới hạn)</span><span class="v">vùng và ranh giới của z₀ (hoặc x̄) mà rơi vào đó thì bác bỏ H₀.</span></div>
<div class="kv"><span class="k">Type I error (sai lầm loại I), α</span><span class="v">bác bỏ H₀ khi H₀ đúng; xác suất α, do ta chọn.</span></div>
<div class="kv"><span class="k">Type II error (sai lầm loại II), β</span><span class="v">không bác bỏ H₀ khi H₀ sai; xác suất β, phụ thuộc μ thật.</span></div>
<div class="kv"><span class="k">power (lực kiểm định) = 1 − β</span><span class="v">xác suất phát hiện đúng một hiệu ứng thật.</span></div>
<div class="kv"><span class="k">one-sided / two-sided test (kiểm định một phía / hai phía)</span><span class="v">H₁ có một hướng (&gt; hoặc &lt;) hoặc hai hướng (≠).</span></div>
<div class="kv"><span class="k">fail to reject H₀ (không bác bỏ được H₀)</span><span class="v">dữ liệu chưa đủ bằng chứng; KHÔNG phải "chấp nhận H₀".</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Kiểm định giống phiên toà: H₀ (vô tội) là mặc định, chỉ bác bỏ khi bằng chứng đủ mạnh.</li>
<li>H₀ luôn có dấu =; H₁ (≠, &gt;, &lt;) là điều cần chứng minh, chọn phía từ từ khoá trong câu chữ chứ không từ số liệu.</li>
<li>Miền bác bỏ dựng từ α: một phía dùng z<sub>α</sub>, hai phía dùng z<sub>α/2</sub>; phía trái lấy dấu âm.</li>
<li>α = P(bác bỏ | H₀ đúng) do ta chọn; β = P(không bác bỏ | H₀ sai) phụ thuộc μ thật; lực = 1 − β; α + β không bằng 1.</li>
<li>Tính β: dựng ngưỡng c từ α, chuẩn hoá quanh μ THẬT, lấy diện tích phía "không bác bỏ".</li>
<li>Giữ α, tăng n ⇒ β giảm, lực tăng; siết α ⇒ β phình ra. "Không bác bỏ" tuyệt đối không phải "H₀ đúng".</li>
</ul>
<a class="link-card" href="https://en.wikipedia.org/wiki/Type_I_and_type_II_errors" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Type I and type II errors (Wikipedia)</span><span class="lc-sub">Bảng 2×2 và nhiều ví dụ đời thường về báo động giả và bỏ sót.</span></span></a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Statistical_power" target="_blank" rel="noopener"><span class="lc-ico">⚡</span><span class="lc-body"><span class="lc-title">Statistical power (Wikipedia)</span><span class="lc-sub">Lực kiểm định phụ thuộc cỡ hiệu ứng, n, α và độ nhiễu thế nào.</span></span></a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener"><span class="lc-ico">🐍</span><span class="lc-body"><span class="lc-title">Python statistics.NormalDist</span><span class="lc-sub">Hàm cdf và inv_cdf dùng trong mọi chương trình của bài.</span></span></a>
<a class="link-card" href="/exam?course=MAS291"><span class="lc-ico">📝</span><span class="lc-body"><span class="lc-title">Luyện đề MAS291 trong Phòng thi</span><span class="lc-sub">Làm đề PT/FE thật phần kiểm định, có đáp án và lời giải.</span></span></a>
</div>
`,
    },
    {
      title: "8.3 — Testing a mean with σ known: test statistic, critical value and P-value|||8.3 — Kiểm định trung bình khi biết σ: thống kê kiểm định, giá trị tới hạn và P-value",
      slug: "mas291-d8-3-kiem-dinh-z",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Kiểm định z cho trung bình khi biết σ: tính z₀, quy trình 7 bước, so giá trị tới hạn hoặc P-value, liên hệ khoảng tin cậy và cỡ mẫu cho β.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 8 · Lesson 8.3 · Montgomery section 9.2 — Tests on the Mean of a Normal Distribution, Variance Known · FLM sessions 41–46</span>
<h2>The z-test: turn x̄ into one number z₀, then decide by critical value or by P-value (the two ways always agree)</h2>
<p class="lead">In lesson 8.2 you learned the rules of the game: set H₀/H₁, choose α, understand the two kinds of error. This lesson is the COMPUTING part: from the sample mean x̄ you compute the test statistic z₀, compare it with the critical value or compute the P-value and compare it with α, and walk through Montgomery's 7-step procedure. You will also see why the P-value is absolutely NOT the probability that "H₀ is true", why a two-sided test and a confidence interval are two faces of one coin, and how to compute the sample size for a given β.</p>
<div class="callout ok"><strong>This part matches:</strong> Montgomery &amp; Runger section <strong>9.2 Tests on the Mean of a Normal Distribution, Variance Known</strong> (plus section 9.1 for P-values and the general procedure; sub-section numbers differ slightly between printings). FLM <strong>sessions 41–46</strong> (Montgomery Chapter 9, CLO8); on the website this is Chapter 8. Needed from before: the logic of H₀/H₁, α, β in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-2-nen-kiem-dinh">lesson 8.2</a>; the distribution of x̄ in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-4-clt-di-sau">lesson 6.4</a>; reading normal areas in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-7-chuan-di-sau">lesson 4.7</a>; confidence intervals in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-3-ci-biet-sigma">lesson 7.3</a>. Next: when σ is unknown ⇒ <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-4-kiem-dinh-t">lesson 8.4 (t-test)</a>; tests for a proportion ⇒ <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-5-kiem-dinh-ty-le">lesson 8.5</a>. Older summary: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-kiem-dinh-gia-thuyet">lesson 8.1</a>.</div>

<h3>0. Read the symbols and keywords before the lesson</h3>
<p>Every symbol is just a sentence in plain words. Read each line aloud once.</p>
<div class="kv-grid">
<div class="kv"><span class="k">z₀ (read "z naught"), test statistic</span><span class="v">a number computed from the sample that measures how many "steps" x̄ is from μ₀ (one step has length σ/√n). This lesson has exactly one formula for it.</span></div>
<div class="kv"><span class="k">μ₀ (read "mu naught"), σ, n, x̄</span><span class="v">the value H₀ claims for μ; the population standard deviation (KNOWN in this lesson); the sample size; the sample mean.</span></div>
<div class="kv"><span class="k">σ/√n, standard error</span><span class="v">how much x̄ wobbles around μ across repeated samples (lesson 6.4). Read: sigma over root n.</span></div>
<div class="kv"><span class="k">Φ(z) (read "phi of z")</span><span class="v">the area under the standard normal curve from −∞ up to z, that is P(Z ≤ z). It is exactly what the z-table gives you.</span></div>
<div class="kv"><span class="k">z<sub>α</sub> (read "z alpha"), critical value</span><span class="v">the point with area α in the RIGHT tail. For example z<sub>0.05</sub> = 1.645, z<sub>0.025</sub> = 1.96. It is the "fence" of the rejection region.</span></div>
<div class="kv"><span class="k">P-value</span><span class="v">the smallest significance level at which these data would still lead to rejecting H₀. It is a tail area computed from z₀ (section 4).</span></div>
<div class="kv"><span class="k">upper-tailed / lower-tailed / two-tailed</span><span class="v">right-sided (H₁: μ &gt; μ₀) / left-sided (H₁: μ &lt; μ₀) / two-sided (H₁: μ ≠ μ₀). "Tail" is the tail of the bell curve.</span></div>
<div class="kv"><span class="k">reject H₀ / fail to reject H₀</span><span class="v">the exam never uses "accept".</span></div>
<div class="kv"><span class="k">δ (read "delta") = μ − μ₀</span><span class="v">the TRUE gap between μ and the H₀ value (used in the sample-size section).</span></div>
</div>
<p>English keywords in a question that signal the type of problem:</p>
<table>
<thead><tr><th>Keyword in the question</th><th>Meaning</th><th>What to do</th></tr></thead>
<tbody>
<tr><td>variance known / σ is known / "assume σ = …"</td><td>population standard deviation is given</td><td>use z (this lesson), NOT t</td></tr>
<tr><td>sample standard deviation s</td><td>standard deviation of the sample</td><td>σ unknown ⇒ use t in lesson 8.4</td></tr>
<tr><td>test statistic / "compute the value of the test statistic"</td><td>compute z₀</td><td>one calculation (x̄ − μ₀)/(σ/√n)</td></tr>
<tr><td>P-value / "find the P-value"</td><td>compute the P-value</td><td>look up the tail area from z₀ according to H₁</td></tr>
<tr><td>critical value / "rejection region"</td><td>the fence / the region where we reject</td><td>look up z<sub>α</sub> or z<sub>α/2</sub></td></tr>
<tr><td>"is there sufficient evidence", "can we conclude", "is it reasonable to conclude"</td><td>is the evidence strong enough?</td><td>it is asking: reject H₀ or not</td></tr>
<tr><td>at the 0.05 level of significance</td><td>with α = 0.05</td><td>α is given, you do not choose it</td></tr>
</tbody>
</table>

<h3>1. Intuition: z₀ is "how many steps x̄ is from μ₀"</h3>
<p>Recall from lesson 6.4: if μ really equals μ₀, then x̄ for a sample of size n wobbles around μ₀ with wobble (standard error) σ/√n, and (for a normal population, or for large n by the CLT) x̄ is normally distributed. Standardising, subtracting the mean and dividing by the standard deviation, gives exactly the standard normal Z. That is the whole reason for this formula:</p>
<div class="formula"><span class="lbl">Test statistic z₀ (Montgomery, section 9.2)</span>z₀ = (x̄ − μ₀) / (σ / √n)</div>
<ul>
<li><strong>Numerator x̄ − μ₀:</strong> how far the sample is from the H₀ value (signed: positive means x̄ is above μ₀, negative below).</li>
<li><strong>Denominator σ/√n:</strong> one normal "step" of x̄ if H₀ is true.</li>
<li><strong>z₀:</strong> the number of steps. If H₀ is true, z₀ has the standard normal distribution N(0, 1) ⇒ just use the z-table.</li>
<li><strong>Conditions:</strong> random sample; σ KNOWN; population approximately normal, or n large (rule of thumb n ≥ 30). If you only have the sample standard deviation s and not σ, use t (lesson 8.4).</li>
</ul>
<p><strong>Everyday picture.</strong> You walk around the coffee shop in front of the FPTU gate, each step is 1 "unit" long. Someone 1.2 steps from the counter is nothing unusual; 2.5 steps is a bit unusual; 4 steps is probably not a regular customer. The z-test asks the same thing of x̄: "How many steps is this x̄ from μ₀? If H₀ were true, how rare is it to be this far?"</p>
<p><strong>What if…?</strong> (a) Same x̄ − μ₀ but n four times larger ⇒ √n doubles ⇒ the step halves ⇒ z₀ doubles: a big sample "sees" small gaps more clearly. (b) Large σ (noisy data) ⇒ longer step ⇒ small z₀: hard to conclude. (c) x̄ below μ₀ ⇒ z₀ negative; the sign is only direction, the "strangeness" lives in |z₀|.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Assume H₀ is true</span><span class="lz-d">Then x̄ is roughly normal around μ₀ with wobble σ/√n.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Turn x̄ into z₀</span><span class="lz-d">z₀ = (x̄ − μ₀)/(σ/√n): the number of steps from μ₀.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Ask "how strange is this z₀?"</span><span class="lz-d">Use the standard normal table: the tail area from z₀ outward.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Decide</span><span class="lz-d">Stranger than α allows ⇒ reject H₀; not strange enough ⇒ fail to reject.</span></div>
</div>

<h3>2. Montgomery's 7-step procedure</h3>
<p>Montgomery packs every hypothesis test into 7 steps. Both written and multiple-choice exams follow this skeleton (skip the steps the question has already done for you). Remember: <strong>steps 4–6 "set the rules" BEFORE you look at numbers</strong>; only step 7 computes.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Parameter of interest</div><div class="lz-nsub">Say what μ is and its unit (e.g. μ = mean response time, ms).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Null hypothesis — H₀: μ = μ₀</div><div class="lz-nsub">Always an equals sign; μ₀ is the number in the claim.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Alternative hypothesis — H₁</div><div class="lz-nsub">μ ≠ μ₀, μ &gt; μ₀ or μ &lt; μ₀: chosen from the WORDING (lesson 8.2, section 3).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Significance level — choose α</div><div class="lz-nsub">Given by the question (usually 0.05, 0.01, 0.10).</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Test statistic — z₀ = (x̄ − μ₀)/(σ/√n)</div><div class="lz-nsub">Write the formula, do not substitute yet.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Reject H₀ if… — the decision rule</div><div class="lz-nsub">Way 1: z₀ &gt; z<sub>α</sub> (upper), z₀ &lt; −z<sub>α</sub> (lower), |z₀| &gt; z<sub>α/2</sub> (two-sided). Way 2: P-value ≤ α.</div></div></div>
<div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Computations and conclusions</div><div class="lz-nsub">Compute x̄, z₀ (and P), compare, then write the conclusion IN WORDS in the context of the problem.</div></div></div>
</div>
<p><strong>Why is step 6 written before step 7?</strong> If you look at x̄ and only then pick the side or α, you are bending the rules to fit the result, and your real α is no longer the α you claimed. That is why questions always give α and the wording first, the data second.</p>

<h3>3. Way 1 — compare z₀ with the critical value</h3>
<p>The rejection region sits in the tails of the standard normal curve, and the tail areas add up to α. You built it in lesson 8.2; here is the full version in terms of z₀:</p>
<div class="formula"><span class="lbl">Decision rule with critical values (Montgomery, section 9.2)</span>H₁: μ &gt; μ₀ (upper): reject H₀ if z₀ &gt; z<sub>α</sub><br>H₁: μ &lt; μ₀ (lower): reject H₀ if z₀ &lt; −z<sub>α</sub><br>H₁: μ ≠ μ₀ (two-sided): reject H₀ if |z₀| &gt; z<sub>α/2</sub></div>
<table>
<thead><tr><th>α</th><th>z<sub>α</sub> (one-sided)</th><th>z<sub>α/2</sub> (two-sided)</th></tr></thead>
<tbody>
<tr><td>0.10</td><td>1.282</td><td>1.645</td></tr>
<tr><td>0.05</td><td>1.645</td><td>1.960</td></tr>
<tr><td>0.025</td><td>1.960</td><td>2.241</td></tr>
<tr><td>0.01</td><td>2.326</td><td>2.576</td></tr>
</tbody>
</table>
<p>How to read the table: two-sided with α = 0.05 puts α/2 = 0.025 in each tail ⇒ z<sub>0.025</sub> = 1.96. Two-sided with α = 0.01 uses z<sub>0.005</sub> = 2.576. Python prints 2.3263 for z<sub>0.01</sub> and 2.5758 for z<sub>0.005</sub>; the printed table rounds them to 2.33 and 2.58 (exam answers use the table's numbers).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — using z<sub>α</sub> for a two-sided test.</strong> A two-sided test with α = 0.05 must compare |z₀| with <strong>1.96</strong>, not 1.645. Each tail only keeps α/2 = 0.025. Using 1.645 rejects too easily (the real α is then 0.10). Memory rule: <em>see the sign ≠ ⇒ split α in half</em>.</p></div>

<h3>4. Way 2 — compute the P-value and compare it with α</h3>
<p>Way 1 answers "does z₀ cross the fence?", which is only yes/no. Way 2 adds a measure of degree: the P-value. <strong>Definition (Montgomery):</strong> the P-value is the smallest level of significance at which the observed data would lead to rejecting H₀. An equivalent, easier-to-picture phrasing: <em>if H₀ is true, what is the probability of getting a test statistic at least as extreme as the observed z₀ (in the direction of H₁)?</em> It is the tail area from z₀ outward:</p>
<div class="formula"><span class="lbl">P-value of the z-test (Montgomery, sections 9.1–9.2)</span>H₁: μ &gt; μ₀ (upper): P = 1 − Φ(z₀)<br>H₁: μ &lt; μ₀ (lower): P = Φ(z₀)<br>H₁: μ ≠ μ₀ (two-sided): P = 2 × [1 − Φ(|z₀|)]<br>Rule: P ≤ α ⇒ reject H₀; P &gt; α ⇒ fail to reject H₀</div>
<ul>
<li><strong>Φ(z₀):</strong> read directly from the standard normal table (area to the left of z₀). 1 − Φ(z₀) is the area to the right.</li>
<li><strong>|z₀|:</strong> absolute value, sign dropped. The two-sided case is symmetric, so take one tail and double it.</li>
<li><strong>≤ or &lt;:</strong> many books and exams write P &lt; α. A P-value exactly equal to α almost never happens; if it does, by the definition "smallest level that still rejects" you reject.</li>
</ul>
<p><strong>Intuition.</strong> A small P means: in the world where H₀ is true, seeing an x̄ like this is very rare ⇒ we doubt H₀. P = 0.0548 reads: if H₀ is true, out of about 100 repeated measurements, roughly 5.5 give an x̄ this large by chance alone. It does NOT say how likely H₀ is to be true or false (section 5).</p>
<p><strong>Why do the two ways always agree?</strong> Tail area shrinks as you move outward. "z₀ crosses the fence z<sub>α</sub>" and "the tail area from z₀ is smaller than the tail area from z<sub>α</sub>, which is α" are the same sentence in two languages. Two-sided too: |z₀| &gt; z<sub>α/2</sub> ⇔ 2 × [1 − Φ(|z₀|)] &lt; α. Program 05 in the Python section tries 20000 samples and counts how often the two ways disagree: exactly 0.</p>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
print("z0   | phải 1-Φ(z0) | trái Φ(z0) | hai phía 2(1-Φ(|z0|))")
for z0 in [-2.58, -1.96, -1.645, -1.0, 0.0, 1.0, 1.28, 1.645, 1.96, 2.33, 2.58, 3.0]:
    phai = 1 - Z.cdf(z0)
    trai = Z.cdf(z0)
    hai = 2 * (1 - Z.cdf(abs(z0)))
    print(f"{z0:5.2f} | {phai:12.4f} | {trai:10.4f} | {hai:10.4f}")
print("Giá trị tới hạn thường dùng:")
for a in [0.10, 0.05, 0.025, 0.01, 0.005]:
    print("z_", a, "=", round(Z.inv_cdf(1 - a), 4))</code></pre>
<div class="out">z0   | phải 1-Φ(z0) | trái Φ(z0) | hai phía 2(1-Φ(|z0|))
-2.58 |       0.9951 |     0.0049 |     0.0099
-1.96 |       0.9750 |     0.0250 |     0.0500
-1.65 |       0.9500 |     0.0500 |     0.1000
-1.00 |       0.8413 |     0.1587 |     0.3173
 0.00 |       0.5000 |     0.5000 |     1.0000
 1.00 |       0.1587 |     0.8413 |     0.3173
 1.28 |       0.1003 |     0.8997 |     0.2005
 1.65 |       0.0500 |     0.9500 |     0.1000
 1.96 |       0.0250 |     0.9750 |     0.0500
 2.33 |       0.0099 |     0.9901 |     0.0198
 2.58 |       0.0049 |     0.9951 |     0.0099
 3.00 |       0.0013 |     0.9987 |     0.0027
Giá trị tới hạn thường dùng:
z_ 0.1 = 1.2816
z_ 0.05 = 1.6449
z_ 0.025 = 1.96
z_ 0.01 = 2.3263
z_ 0.005 = 2.5758</div>
<p>The table above (from program 08) is the quick view: the "upper" and "lower" columns are the two tails of the same curve, the "two-sided" column is always twice the smaller tail. Notice that z₀ = 1.96 gives two-sided P = 0.0500 and z₀ = 1.645 gives one-sided P = 0.0500: precisely the two critical values for α = 0.05.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting to double for a two-sided test.</strong> With H₁: μ ≠ μ₀ the P-value is <strong>2 × one tail</strong>. Example z₀ = −1.75: one tail 0.0401 but P = 0.0802 (≈ 0.0801 by Python). Forget the doubling and 0.0401 &lt; 0.05 ⇒ reject WRONGLY; do it right, 0.0801 &gt; 0.05 ⇒ fail to reject. The exam puts exactly "one tail" among the wrong options.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — wrong tail when x̄ lies against H₁.</strong> If H₁: μ &gt; μ₀ but x̄ &lt; μ₀ (z₀ negative) then P = 1 − Φ(z₀) is larger than 0.5, for example z₀ = −1.2 gives P = 0.8849. There is no "evidence for H₁" here, quite the opposite. Do not take |z₀| and look up the small tail to be quick: only the two-sided case uses |z₀|.</p></div>

<h3>5. The P-value is NOT the probability that H₀ is true</h3>
<p>This is misunderstanding number one about P-values. The P-value is computed ENTIRELY in the world "assume H₀ is true": it is the probability of the data (this extreme) given H₀, a conditional probability P(data | H₀). The "probability that H₀ is true given the data", P(H₀ | data), goes the other direction. They differ exactly like P(A | B) differs from P(B | A) in the Bayes lesson (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-7-bayes-di-sau">lesson 2.7</a>); to reverse them you need the prior probability of H₀, which the z-test does not use.</p>
<table>
<thead><tr><th>Statement about "P = 0.03"</th><th>True or false</th></tr></thead>
<tbody>
<tr><td>"The probability that H₀ is true is 3%."</td><td>FALSE. P is not the probability of a hypothesis.</td></tr>
<tr><td>"The probability that H₁ is true is 97%."</td><td>FALSE, same mistake.</td></tr>
<tr><td>"If H₀ is true, the probability of a z₀ at least this extreme is 3%."</td><td>TRUE. This is the definition.</td></tr>
<tr><td>"There is a 97% chance this result will repeat if we rerun the experiment."</td><td>FALSE. P does not measure replicability.</td></tr>
<tr><td>"Small P means the effect is large and important."</td><td>FALSE. A small P can come just from a very large n (see ★ at the end).</td></tr>
</tbody>
</table>
<p>Program 06 lets you SEE this by simulation, with a scenario set up as an example: of 10000 code changes, 90% do not slow the system down (H₀ true) and 10% truly do. Even though every test uses α = 0.05, among the runs with P &lt; 0.05 more than 30% still have H₀ true (false alarms), far from 5%. Reason: H₀ is true very often, and 5% of a lot is still a lot. The result depends on the assumed scenario, but the general lesson is: the probability that H₀ is true after seeing P &lt; α depends on how often H₀ was true to begin with, and the P-value does not know that.</p>
<p>When H₀ is true the P-value is spread evenly over [0, 1] (the last table in program 06): each interval of width 0.1 holds about 10% of the runs. So "P &lt; 0.05" happens exactly 5% of the time when H₀ is true: that is the type I error, α.</p>
<p><strong>A real-world note.</strong> In 2016 the American Statistical Association (ASA) published an official statement on statistical significance and P-values, stressing among its principles that a P-value does not measure the probability that the studied hypothesis is true, and that scientific conclusions should not rest only on whether P crosses a threshold such as 0.05. To go deeper: the Statistics &amp; Data Science course, lesson <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-2-p-value-dung-sai">5.2 (what a p-value is and is not)</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — reading "P = 0.03" as "H₀ is true with probability 3%".</strong> In multiple-choice exams the most tempting wrong option is often exactly this sentence. Look for the option containing "if H₀ is true" or "assuming H₀": the correct option always talks about data in the H₀ world, never about the probability of H₀.</p></div>
<pre><code class="language-python">import random
from statistics import NormalDist

Z = NormalDist()
random.seed(291)
mu0, sigma, n, alpha = 200, 40, 16, 0.05
se = sigma / n ** 0.5

# EXAMPLE assumption: of 10000 code changes, 90% do NOT slow things down (μ = 200), 10% truly do (μ = 230)
N = 10000
h0_dung_va_p_nho = 0     # H0 true but P &lt; α  (false alarm)
h0_sai_va_p_nho = 0      # H0 false and P &lt; α   (correct detection)
tong_h0_dung = 0
tong_h0_sai = 0
for _ in range(N):
    that_cham = random.random() &lt; 0.10
    mu = 230 if that_cham else 200
    xbar = random.gauss(mu, se)
    p = 1 - Z.cdf((xbar - mu0) / se)
    if that_cham:
        tong_h0_sai += 1
        h0_sai_va_p_nho += p &lt; alpha
    else:
        tong_h0_dung += 1
        h0_dung_va_p_nho += p &lt; alpha

print("Số lần H0 đúng:", tong_h0_dung, "| số lần H0 sai:", tong_h0_sai)
print("Trong H0 đúng, tỉ lệ P &lt; 0.05 =", round(h0_dung_va_p_nho / tong_h0_dung, 4), "(≈ α)")
print("Trong H0 sai, tỉ lệ P &lt; 0.05 (lực) =", round(h0_sai_va_p_nho / tong_h0_sai, 4))
tong_p_nho = h0_dung_va_p_nho + h0_sai_va_p_nho
print("Số lần P &lt; 0.05:", tong_p_nho)
print("Trong các lần P &lt; 0.05, tỉ lệ H0 vẫn ĐÚNG =", round(h0_dung_va_p_nho / tong_p_nho, 4))
print("=&gt; P &lt; 0.05 KHÔNG có nghĩa là xác suất H0 đúng &lt; 0.05")

# When H0 is true, the P-value is spread evenly over [0, 1]
random.seed(7)
dem = [0] * 10
for _ in range(20000):
    xbar = random.gauss(mu0, se)
    p = 1 - Z.cdf((xbar - mu0) / se)
    dem[min(int(p * 10), 9)] += 1
print("Khi H0 đúng, P-value rơi vào 10 khoảng bằng nhau:")
for i, c in enumerate(dem):
    print(round(i / 10, 1), "-", round((i + 1) / 10, 1), ":", c)</code></pre>
<div class="out">Số lần H0 đúng: 8986 | số lần H0 sai: 1014
Trong H0 đúng, tỉ lệ P &lt; 0.05 = 0.0485 (≈ α)
Trong H0 sai, tỉ lệ P &lt; 0.05 (lực) = 0.9231
Số lần P &lt; 0.05: 1372
Trong các lần P &lt; 0.05, tỉ lệ H0 vẫn ĐÚNG = 0.3178
=&gt; P &lt; 0.05 KHÔNG có nghĩa là xác suất H0 đúng &lt; 0.05
Khi H0 đúng, P-value rơi vào 10 khoảng bằng nhau:
0.0 - 0.1 : 2011
0.1 - 0.2 : 2018
0.2 - 0.3 : 1979
0.3 - 0.4 : 2008
0.4 - 0.5 : 2010
0.5 - 0.6 : 2023
0.6 - 0.7 : 2027
0.7 - 0.8 : 1997
0.8 - 0.9 : 1941
0.9 - 1.0 : 1986</div>

<h3>6. A confidence interval and a two-sided test are two faces of one coin</h3>
<p>In lesson 7.3 you have the 100(1 − α)% confidence interval for μ with σ known: x̄ ± z<sub>α/2</sub>·σ/√n. Now look at the two-sided rejection rule: reject H₀ when |x̄ − μ₀|/(σ/√n) &gt; z<sub>α/2</sub>, that is when |x̄ − μ₀| &gt; z<sub>α/2</sub>·σ/√n. That inequality says exactly one thing: μ₀ is farther from x̄ than half the width of the interval, i.e. <strong>μ₀ lies outside the confidence interval</strong>.</p>
<div class="formula"><span class="lbl">Confidence interval ↔ two-sided test</span>Reject H₀: μ = μ₀ at level α (two-sided) ⇔ μ₀ lies OUTSIDE the 100(1 − α)% confidence interval for μ<br>Confidence interval: x̄ ± z<sub>α/2</sub> · σ/√n</div>
<ul>
<li><strong>Same α:</strong> the 95% interval goes with the two-sided test at α = 0.05; the 99% interval with α = 0.01.</li>
<li><strong>The confidence interval = the set of all μ₀ that the two-sided test does NOT reject.</strong> Try as many μ₀ as you like; program 07 does exactly this with x̄ = 49.3.</li>
<li><strong>Two-sided only.</strong> A one-sided test corresponds to a one-sided confidence bound (lesson 7.2), not to the two-sided interval.</li>
</ul>
<p><strong>Intuition.</strong> The confidence interval is "the values of μ that the data consider acceptable". The test asks: "is μ₀ among the acceptable values?" The two questions are one. The interval also tells you more about the size of μ, so many people use it instead of looking only at "reject / fail to reject".</p>
<p><strong>What if…?</strong> If the H₀ value sits right at the edge of the interval, the P-value will sit right at α (for example μ₀ = 50.1 and x̄ = 49.3 give z₀ = −2.0, P = 0.0455: just outside the edge). If you switch to a 99% interval (wider), μ₀ falls inside more easily, i.e. it is harder to reject, matching α dropping from 0.05 to 0.01.</p>
<pre><code class="language-python">import random
from statistics import NormalDist

Z = NormalDist()
random.seed(8)
mu0, sigma, n, alpha = 50.0, 2.0, 25, 0.05
se = sigma / n ** 0.5
zh = Z.inv_cdf(1 - alpha / 2)

khac = 0
bac_bo = 0
N = 20000
for _ in range(N):
    xbar = random.gauss(random.choice([50.0, 50.4, 51.0]), se)
    lo, hi = xbar - zh * se, xbar + zh * se
    bac_bo_kd = abs((xbar - mu0) / se) &gt; zh
    ngoai_kd = not (lo &lt;= mu0 &lt;= hi)
    khac += bac_bo_kd != ngoai_kd
    bac_bo += bac_bo_kd
print("Số mẫu:", N, "| số lần bác bỏ H0:", bac_bo)
print("Số lần 'bác bỏ' khác 'μ0 nằm ngoài KTC 95%':", khac)

# One specific sample: try many μ0 with x̄ = 49.3
xbar = 49.3
lo, hi = xbar - zh * se, xbar + zh * se
print("KTC 95% quanh x̄ = 49.3:", round(lo, 3), "đến", round(hi, 3))
for m0 in [48.0, 48.5, 49.0, 50.0, 50.1, 51.0]:
    z0 = (xbar - m0) / se
    p = 2 * (1 - Z.cdf(abs(z0)))
    print("μ0 =", m0, "| z0 =", round(z0, 3), "| P =", round(p, 4),
          "| bác bỏ ở 0.05 ?", p &lt; alpha, "| μ0 trong KTC ?", lo &lt;= m0 &lt;= hi)</code></pre>
<div class="out">Số mẫu: 20000 | số lần bác bỏ H0: 6163
Số lần 'bác bỏ' khác 'μ0 nằm ngoài KTC 95%': 0
KTC 95% quanh x̄ = 49.3: 48.516 đến 50.084
μ0 = 48.0 | z0 = 3.25 | P = 0.0012 | bác bỏ ở 0.05 ? True | μ0 trong KTC ? False
μ0 = 48.5 | z0 = 2.0 | P = 0.0455 | bác bỏ ở 0.05 ? True | μ0 trong KTC ? False
μ0 = 49.0 | z0 = 0.75 | P = 0.4533 | bác bỏ ở 0.05 ? False | μ0 trong KTC ? True
μ0 = 50.0 | z0 = -1.75 | P = 0.0801 | bác bỏ ở 0.05 ? False | μ0 trong KTC ? True
μ0 = 50.1 | z0 = -2.0 | P = 0.0455 | bác bỏ ở 0.05 ? True | μ0 trong KTC ? False
μ0 = 51.0 | z0 = -4.25 | P = 0.0 | bác bỏ ở 0.05 ? True | μ0 trong KTC ? False</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — using the two-sided interval to conclude a one-sided test.</strong> The 95% two-sided interval corresponds to two-sided α = 0.05 (0.025 per tail), not to one-sided α = 0.05. If the question has H₁: μ &gt; μ₀, use the one-sided lower bound x̄ − z<sub>α</sub>σ/√n (lesson 7.2) or compute z₀ directly.</p></div>

<h3>7. Sample size for a given β (introduction)</h3>
<p>Lesson 8.2 gave n and computed β. In practice it goes the other way: you want "if μ is off from μ₀ by an amount δ the test must detect it with probability 1 − β", and ask how many observations that takes. The formula follows from what you already know, so we build it (upper-tailed test, H₁: μ &gt; μ₀, δ &gt; 0):</p>
<ol>
<li>The rejection threshold for x̄ is c = μ₀ + z<sub>α</sub>·σ/√n (lesson 8.2).</li>
<li>When the true μ = μ₀ + δ we want P(x̄ ≤ c) = β, i.e. c sits z<sub>β</sub> steps below μ: c = μ₀ + δ − z<sub>β</sub>·σ/√n.</li>
<li>Set the two expressions for c equal: z<sub>α</sub>·σ/√n = δ − z<sub>β</sub>·σ/√n, so (z<sub>α</sub> + z<sub>β</sub>)·σ/√n = δ.</li>
<li>Solve for n: √n = (z<sub>α</sub> + z<sub>β</sub>)·σ/δ, then square both sides.</li>
</ol>
<div class="formula"><span class="lbl">Sample size, one-sided (Montgomery, section 9.2)</span>n = (z<sub>α</sub> + z<sub>β</sub>)² · σ² / δ²<br>Two-sided (approximate): n ≈ (z<sub>α/2</sub> + z<sub>β</sub>)² · σ² / δ²<br>Always ROUND UP to a whole number</div>
<ul>
<li><strong>z<sub>β</sub>:</strong> the point with right-tail area β (β = 0.10 ⇒ z<sub>β</sub> = 1.28; β = 0.05 ⇒ 1.645).</li>
<li><strong>δ = |μ − μ₀|:</strong> the smallest shift you still care to detect (given by the question).</li>
<li><strong>Two-sided "approximate":</strong> because it ignores the tiny remaining tail on the other side; the difference is negligible for realistic δ. Exams use this formula.</li>
</ul>
<p><strong>What if…?</strong> n is proportional to σ² and to 1/δ²: to detect a shift HALF as big you need <strong>4 times</strong> the sample (program 04: from 61 to 244); data twice as noisy (σ doubled) also needs 4 times n; demanding more power (smaller β) makes z<sub>β</sub> larger, so n grows. A hand example is in the "✍" section and type 5 in the exam corner. To go deeper on power and sample size: Statistics &amp; Data Science course, lesson <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-4-luc-co-mau">5.4</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — rounding the sample size down.</strong> n = 76.97 means 77, not 76. With 76, β is slightly above the target (0.0522 versus 0.05). Sample size always rounds UP.</p></div>

<h3>8. Decision tree: from wording to conclusion</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Ask 1</span><span class="lz-t">Is σ known?</span><span class="lz-d">Known (or "σ = …" given) ⇒ this lesson, use z. Only s ⇒ lesson 8.4 (t). A problem about proportions ⇒ lesson 8.5.</span></div>
<div class="lz-step"><span class="lz-k">Ask 2</span><span class="lz-t">Which side is H₁?</span><span class="lz-d">"differs/changed" ⇒ ≠ (two-sided); "exceeds/more" ⇒ &gt;; "less/fewer" ⇒ &lt;.</span></div>
<div class="lz-step"><span class="lz-k">Ask 3</span><span class="lz-t">What is asked?</span><span class="lz-d">z₀ ⇒ one calculation; critical value ⇒ z<sub>α</sub> or z<sub>α/2</sub>; P-value ⇒ tail area (double for two-sided); "n needed" ⇒ the section 7 formula.</span></div>
<div class="lz-step"><span class="lz-k">Ask 4</span><span class="lz-t">Conclusion</span><span class="lz-d">Reject when z₀ crosses the fence OR P ≤ α. Write it in words in context; "fail to reject", never "accept".</span></div>
</div>

<h3>✍ Worked examples by hand</h3>
<p>Common setting (assumed numbers, used as examples): an endpoint of cuongthai.com promises a mean response time of 200 ms; σ = 40 ms is known from months of logs; each check measures n = 16 requests.</p>

<p><strong>Example 1 — one-sided upper, comparing both ways.</strong> Question: "We suspect the endpoint is slower than the promised 200 ms. 16 requests give x̄ = 212 ms. With α = 0.05, is there sufficient evidence that the endpoint is slower than promised? Use both the critical value and the P-value."</p>
<p><em>Recognise:</em> "slower than" (more than) ⇒ H₁ upper; "σ = 40 known" ⇒ use z; "sufficient evidence" ⇒ asking whether to reject H₀.</p>
<ol>
<li>Steps 1–3: μ = mean response time (ms). H₀: μ = 200; H₁: μ &gt; 200. Step 4: α = 0.05.</li>
<li>Standard error: σ/√n = 40/√16 = 40/4 = 10.</li>
<li>z₀ = (212 − 200)/10 = 12/10 = <strong>1.2</strong>.</li>
<li>Way 1: z<sub>0.05</sub> = 1.645. Since 1.2 &lt; 1.645, fail to reject.</li>
<li>Way 2: P = 1 − Φ(1.2) = 1 − 0.8849 = <strong>0.1151</strong>. Since 0.1151 &gt; 0.05, fail to reject.</li>
<li>Threshold in terms of x̄: reject if x̄ &gt; 200 + 1.645 × 10 = 216.45 (212 does not reach it).</li>
</ol>
<p><strong>Conclusion:</strong> there is not enough evidence that the endpoint is slower than 200 ms (fail to reject H₀). A 12 ms gap is only 1.2 steps. Both ways agree. Check with Python (the program ends with a table of other x̄ values so you can see the threshold lies between 216 and 217):</p>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
# Montgomery's 7 steps for: H0: μ = 200, H1: μ &gt; 200
mu0, sigma, n, alpha = 200, 40, 16, 0.05
xbar = 212
se = sigma / n ** 0.5
z0 = (xbar - mu0) / se
print("sai số chuẩn σ/√n =", se)
print("z0 = (x̄ - μ0)/(σ/√n) =", round(z0, 4))

# Way 1: critical value
z_alpha = Z.inv_cdf(1 - alpha)
print("z_0.05 =", round(z_alpha, 4))
print("Cách 1: z0 &gt; z_0.05 ?", z0 &gt; z_alpha)

# Way 2: P-value (upper tail) = 1 - Φ(z0)
p = 1 - Z.cdf(z0)
print("P-value = 1 - Φ(z0) =", round(p, 4))
print("Cách 2: P-value &lt; α ?", p &lt; alpha)

# Vary x̄ to see that both ways always agree
print("x̄ | z0 | P-value | cách 1 | cách 2")
for xb in [200, 205, 212, 216, 217, 220, 225]:
    z = (xb - mu0) / se
    pv = 1 - Z.cdf(z)
    print(xb, "|", round(z, 2), "|", round(pv, 4), "|",
          "bác bỏ" if z &gt; z_alpha else "không", "|",
          "bác bỏ" if pv &lt; alpha else "không")</code></pre>
<div class="out">sai số chuẩn σ/√n = 10.0
z0 = (x̄ - μ0)/(σ/√n) = 1.2
z_0.05 = 1.6449
Cách 1: z0 &gt; z_0.05 ? False
P-value = 1 - Φ(z0) = 0.1151
Cách 2: P-value &lt; α ? False
x̄ | z0 | P-value | cách 1 | cách 2
200 | 0.0 | 0.5 | không | không
205 | 0.5 | 0.3085 | không | không
212 | 1.2 | 0.1151 | không | không
216 | 1.6 | 0.0548 | không | không
217 | 1.7 | 0.0446 | bác bỏ | bác bỏ
220 | 2.0 | 0.0228 | bác bỏ | bác bỏ
225 | 2.5 | 0.0062 | bác bỏ | bác bỏ</div>
<p>By hand we use z<sub>0.05</sub> = 1.645, Python uses 1.6449; the conclusion does not change. The row x̄ = 216 has z₀ = 1.6 and P = 0.0548 (not rejected), the row x̄ = 217 has z₀ = 1.7 and P = 0.0446 (rejected): consistent with the threshold 216.45.</p>

<p><strong>Example 2 — two-sided, and the price of forgetting to double.</strong> Question: "A bottling machine is set to fill a mean of 50.0 ml; the machine's standard deviation is known, σ = 2.0 ml. 25 bottles give x̄ = 49.3 ml. At α = 0.05, does the machine fill a different amount than 50.0 ml? Compute z₀, the P-value, the conclusion, and cross-check with a 95% confidence interval."</p>
<p><em>Recognise:</em> "differ from 50.0" ⇒ two-sided; σ known ⇒ z.</p>
<ol>
<li>H₀: μ = 50.0; H₁: μ ≠ 50.0; α = 0.05.</li>
<li>σ/√n = 2.0/√25 = 2.0/5 = 0.4.</li>
<li>z₀ = (49.3 − 50.0)/0.4 = −0.7/0.4 = <strong>−1.75</strong>.</li>
<li>Way 1: z<sub>0.025</sub> = 1.96; |z₀| = 1.75 &lt; 1.96 ⇒ fail to reject.</li>
<li>Way 2: one tail = 1 − Φ(1.75) = 1 − 0.9599 = 0.0401; two-sided P = 2 × 0.0401 = <strong>0.0802</strong> (table). Since 0.0802 &gt; 0.05 ⇒ fail to reject.</li>
<li>95% confidence interval: 49.3 ± 1.96 × 0.4 = 49.3 ± 0.784 = (48.516, 50.084). The value 50.0 is inside ⇒ fail to reject, matching section 6.</li>
</ol>
<p><strong>Conclusion:</strong> there is not enough evidence that the machine deviates from 50.0 ml. Python gives P = 0.0801; by hand 0.0802: <em>the difference comes from rounding in the table lookup</em> (Φ(1.75) = 0.95994 so one tail 0.04006; doubled 0.08011). The exam picks the closest option; the conclusion is unchanged.</p>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
# Filling machine: H0: μ = 50.0, H1: μ ≠ 50.0 (two-sided), σ = 2.0, n = 25, x̄ = 49.3, α = 0.05
mu0, sigma, n, alpha, xbar = 50.0, 2.0, 25, 0.05, 49.3
se = sigma / n ** 0.5
z0 = (xbar - mu0) / se
print("σ/√n =", se)
print("z0 =", round(z0, 4))

z_half = Z.inv_cdf(1 - alpha / 2)
print("z_0.025 =", round(z_half, 4))
print("Cách 1: |z0| &gt; z_0.025 ?", abs(z0) &gt; z_half)

p_mot_dau_duoi = 1 - Z.cdf(abs(z0))
p_hai_phia = 2 * p_mot_dau_duoi
print("Diện tích MỘT đuôi =", round(p_mot_dau_duoi, 4))
print("P-value hai phía = 2 × một đuôi =", round(p_hai_phia, 4))
print("Cách 2: P-value &lt; α ?", p_hai_phia &lt; alpha)

print("BẪY quên nhân 2: P = 0.0401 &lt; 0.05 sẽ bác bỏ SAI")
print("Nếu H1 là μ &lt; 50 (một phía trái): P =", round(Z.cdf(z0), 4), "&lt; 0.05 ?", Z.cdf(z0) &lt; alpha)

# 95% confidence interval for μ
lo, hi = xbar - z_half * se, xbar + z_half * se
print("KTC 95%: (", round(lo, 3), ",", round(hi, 3), ")")
print("μ0 = 50.0 nằm trong khoảng ?", lo &lt;= mu0 &lt;= hi)</code></pre>
<div class="out">σ/√n = 0.4
z0 = -1.75
z_0.025 = 1.96
Cách 1: |z0| &gt; z_0.025 ? False
Diện tích MỘT đuôi = 0.0401
P-value hai phía = 2 × một đuôi = 0.0801
Cách 2: P-value &lt; α ? False
BẪY quên nhân 2: P = 0.0401 &lt; 0.05 sẽ bác bỏ SAI
Nếu H1 là μ &lt; 50 (một phía trái): P = 0.0401 &lt; 0.05 ? True
KTC 95%: ( 48.516 , 50.084 )
μ0 = 50.0 nằm trong khoảng ? True</div>
<p>The last two lines show the weight of wording: if the question were "the machine fills LESS than 50.0 ml" (H₁: μ &lt; 50) then P = 0.0401 &lt; 0.05 ⇒ REJECT. Same data, different wording of H₁, different conclusion, because a one-sided test pours all of α into one tail and rejects more easily. That is why the side of H₁ must be chosen from the wording BEFORE looking at x̄.</p>

<p><strong>Example 3 — lower side, "at least", changing α.</strong> Question: "A manufacturer claims the mean battery life is at least 1000 hours; the standard deviation is known, σ = 50 hours. A test of 36 batteries gives x̄ = 985 hours. (a) Compute z₀ and the P-value. (b) Conclude at α = 0.10, 0.05 and 0.01."</p>
<p><em>Recognise:</em> "at least" is a claim of ≥; we check whether the claim is broken ⇒ H₀: μ = 1000, H₁: μ &lt; 1000 (lower side) (see the keyword table in lesson 8.2).</p>
<ol>
<li>σ/√n = 50/√36 = 50/6 ≈ 8.3333.</li>
<li>z₀ = (985 − 1000)/8.3333 = −15/8.3333 = <strong>−1.8</strong>.</li>
<li>P (lower side) = Φ(−1.8) = <strong>0.0359</strong>.</li>
<li>α = 0.10: fence −1.282; −1.8 &lt; −1.282 ⇒ reject (also P = 0.0359 &lt; 0.10).</li>
<li>α = 0.05: fence −1.645; −1.8 &lt; −1.645 ⇒ reject (0.0359 &lt; 0.05).</li>
<li>α = 0.01: fence −2.326; −1.8 &gt; −2.326 ⇒ do NOT reject (0.0359 &gt; 0.01).</li>
<li>Threshold in terms of x̄ at α = 0.05: reject if x̄ &lt; 1000 − 1.645 × 8.3333 = 986.29.</li>
</ol>
<p><strong>Conclusion:</strong> the evidence against the claim is strong enough at levels 0.10 and 0.05 but not at 0.01. The P-value shows this in one number: 0.0359 is the smallest α at which we still reject. At the "0.01 level" we would need even stronger evidence.</p>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
# Battery: "mean life is at least 1000 hours" -&gt; H0: μ = 1000, H1: μ &lt; 1000
mu0, sigma, n, xbar = 1000, 50, 36, 985
se = sigma / n ** 0.5
z0 = (xbar - mu0) / se
print("σ/√n =", round(se, 4))
print("z0 =", round(z0, 4))
p = Z.cdf(z0)  # lower tail: P(Z &lt;= z0)
print("P-value (phía trái) = Φ(z0) =", round(p, 4))
for alpha in [0.10, 0.05, 0.01]:
    zc = -Z.inv_cdf(1 - alpha)
    print("α =", alpha, "| giá trị tới hạn -z_α =", round(zc, 4),
          "| z0 &lt; -z_α ?", z0 &lt; zc, "| P &lt; α ?", p &lt; alpha)
# Critical x̄ at α = 0.05
c = mu0 - Z.inv_cdf(0.95) * se
print("Ở α = 0.05 bác bỏ nếu x̄ &lt;", round(c, 2))</code></pre>
<div class="out">σ/√n = 8.3333
z0 = -1.8
P-value (phía trái) = Φ(z0) = 0.0359
α = 0.1 | giá trị tới hạn -z_α = -1.2816 | z0 &lt; -z_α ? True | P &lt; α ? True
α = 0.05 | giá trị tới hạn -z_α = -1.6449 | z0 &lt; -z_α ? True | P &lt; α ? True
α = 0.01 | giá trị tới hạn -z_α = -2.3263 | z0 &lt; -z_α ? False | P &lt; α ? False
Ở α = 0.05 bác bỏ nếu x̄ &lt; 986.29</div>

<p><strong>Example 4 — sample size for a given β (FE level).</strong> Question: "Same test as Example 1 (H₀: μ = 200, H₁: μ &gt; 200, σ = 40, α = 0.05). If the true mean is μ = 215 ms we want the test to detect it with probability at least 0.90. What is the minimum sample size?"</p>
<p><em>Recognise:</em> "detect with probability 0.90" ⇒ power 0.90 ⇒ β = 0.10; asking for "sample size" ⇒ the section 7 formula, one-sided.</p>
<ol>
<li>δ = 215 − 200 = 15. z<sub>α</sub> = z<sub>0.05</sub> = 1.645; z<sub>β</sub> = z<sub>0.10</sub> = 1.28 (1.2816).</li>
<li>n = (1.645 + 1.28)² × 40² / 15² = (2.925)² × 1600 / 225 = 8.5556 × 7.1111.</li>
<li>n ≈ 60.84 (by hand with 1.28); Python with exact z gives 60.8985. Round UP: <strong>n = 61</strong>.</li>
<li>Check: n = 61 ⇒ β = Φ(1.6449 − 15 × √61/40) = 0.0996 (power 0.9004); n = 60 ⇒ β = 0.1039 (not enough).</li>
</ol>
<p><strong>Conclusion:</strong> at least 61 requests are needed to detect a 15 ms slowdown with probability 0.90. The last two lines show the effect of "rounding up": n = 60 is still a bit short. To detect a shift of only 7.5 ms you need 244 (four times as many).</p>
<pre><code class="language-python">from statistics import NormalDist
from math import ceil

Z = NormalDist()
# H0: μ = 200, H1: μ &gt; 200, σ = 40, α = 0.05, want power 0.90 when true μ = 215
mu0, mu1, sigma, alpha, beta = 200, 215, 40, 0.05, 0.10
delta = mu1 - mu0
za, zb = Z.inv_cdf(1 - alpha), Z.inv_cdf(1 - beta)
print("δ = μ - μ0 =", delta)
print("z_α =", round(za, 4), "| z_β =", round(zb, 4))
n_tho = (za + zb) ** 2 * sigma ** 2 / delta ** 2
print("n = (z_α + z_β)² σ² / δ² =", round(n_tho, 4))
n = ceil(n_tho)
print("Làm tròn LÊN: n =", n)

def beta_tai(n):
    return Z.cdf(za - delta * n ** 0.5 / sigma)

print("n = 60: β =", round(beta_tai(60), 4), "| lực =", round(1 - beta_tai(60), 4))
print("n = 61: β =", round(beta_tai(61), 4), "| lực =", round(1 - beta_tai(61), 4))

# Two-sided (Montgomery approximation): replace z_α by z_{α/2}
zh = Z.inv_cdf(1 - alpha / 2)
n2 = (zh + zb) ** 2 * sigma ** 2 / delta ** 2
print("Hai phía: n = (z_α/2 + z_β)² σ² / δ² =", round(n2, 4), "-&gt; n =", ceil(n2))
# Detecting a smaller shift: δ = 7.5 needs 4 times the n
n3 = (za + zb) ** 2 * sigma ** 2 / 7.5 ** 2
print("Giảm δ một nửa (7.5): n =", round(n3, 4), "-&gt; n =", ceil(n3))</code></pre>
<div class="out">δ = μ - μ0 = 15
z_α = 1.6449 | z_β = 1.2816
n = (z_α + z_β)² σ² / δ² = 60.8985
Làm tròn LÊN: n = 61
n = 60: β = 0.1039 | lực = 0.8961
n = 61: β = 0.0996 | lực = 0.9004
Hai phía: n = (z_α/2 + z_β)² σ² / δ² = 74.7195 -&gt; n = 75
Giảm δ một nửa (7.5): n = 243.5939 -&gt; n = 244</div>
<p>Two-sided with the same numbers uses z<sub>0.025</sub> = 1.96 instead of 1.645 and gives n = 74.72 ⇒ 75: a two-sided test always costs slightly more data because each tail keeps only α/2.</p>

<h3>🐍 Check it with Python</h3>
<p>Save each program to a file and run it: <code>python3 name.py</code> (Mac) or <code>py name.py</code> (Windows); you only need Python 3, nothing else to install. The two programs in sections 5 and 6 (06 and 07) already showed you how the P-value and the confidence interval "live". The program below tries both decision ways on 20000 random samples for all three kinds of H₁ and only counts how many times the two ways DISAGREE (theory: 0). <code>random.seed(2026)</code> fixes the random numbers so the result repeats.</p>
<pre><code class="language-python">import random
from statistics import NormalDist

Z = NormalDist()
random.seed(2026)
mu0, sigma, n, alpha = 200, 40, 16, 0.05
se = sigma / n ** 0.5
za, zh = Z.inv_cdf(1 - alpha), Z.inv_cdf(1 - alpha / 2)

lech = {"phải": 0, "trái": 0, "hai phía": 0}
bac_bo = {"phải": 0, "trái": 0, "hai phía": 0}
N = 20000
for _ in range(N):
    xbar = random.gauss(random.choice([200, 210, 220]), se)  # the true μ differs from run to run
    z0 = (xbar - mu0) / se
    # upper
    c1, c2 = z0 &gt; za, (1 - Z.cdf(z0)) &lt; alpha
    lech["phải"] += c1 != c2; bac_bo["phải"] += c1
    # lower
    c1, c2 = z0 &lt; -za, Z.cdf(z0) &lt; alpha
    lech["trái"] += c1 != c2; bac_bo["trái"] += c1
    # two-sided
    c1, c2 = abs(z0) &gt; zh, 2 * (1 - Z.cdf(abs(z0))) &lt; alpha
    lech["hai phía"] += c1 != c2; bac_bo["hai phía"] += c1

print("Số mẫu thử:", N)
for k in lech:
    print(k, "| số lần bác bỏ:", bac_bo[k], "| số lần HAI CÁCH KHÁC KẾT LUẬN:", lech[k])</code></pre>
<div class="out">Số mẫu thử: 20000
phải | số lần bác bỏ: 6267 | số lần HAI CÁCH KHÁC KẾT LUẬN: 0
trái | số lần bác bỏ: 346 | số lần HAI CÁCH KHÁC KẾT LUẬN: 0
hai phía | số lần bác bỏ: 4867 | số lần HAI CÁCH KHÁC KẾT LUẬN: 0</div>
<p>The number of rejections differs among the three kinds (the true μ is set to 200, 210 or 220 at random and each H₁ looks in one direction) but the last column is always 0. The lower side rejects least because every true μ is ≥ 200: there only false alarms can occur.</p>

<h3>🎯 What the exam asks</h3>
<p><strong>(a) Question types for this part in the PT/FE</strong> (taken from recent papers; the numbers change each paper):</p>
<ul>
<li><strong>Compute the P-value for a test of μ with σ known</strong> (one-sided). The question gives H₀, H₁, σ, n, x̄ and often hints at the Φ value to use. Wrong options are wrong tail areas (taking 1 − P, doubling, or giving z₀ as the answer). Some papers give an x̄ lying AGAINST H₁, so P is greater than 0.5.</li>
<li><strong>Statements about the critical value:</strong> a concept question like "which statement is true about the critical value?" Correct: the critical value is the cutoff beyond which H₀ is rejected; it depends on α and on the number of sides (one-sided differs from two-sided).</li>
<li><strong>Set H₀/H₁ then compute z₀ / the test statistic and conclude</strong> (scenario with numbers: "can we reject H₀ at the 0.05 level?"). Wrong options: right value but wrong sign of z₀, or right z₀ but wrong conclusion.</li>
<li><strong>Related two-sample and proportion questions</strong> use the same skeleton (lesson 8.5 and the next chapter).</li>
</ul>
<p><strong>(b) Six multiple-choice questions in exam style</strong> (the numbers are this lesson's own; every answer is checked by program 09):</p>
<p><strong>Question 1.</strong> Test H₀: μ = 120 against H₁: μ &gt; 120 with σ = 15 known. A sample of n = 25 gives x̄ = 116.4. The P-value is closest to: (A) −1.2 &nbsp; (B) 0.1151 &nbsp; (C) 0.8849 &nbsp; (D) 0.2301.</p>
<p><em>Answer: C.</em> z₀ = (116.4 − 120)/(15/5) = −3.6/3 = −1.2; upper side so P = 1 − Φ(−1.2) = Φ(1.2) = 0.8849. <em>Why the wrong options tempt:</em> B = 1 − Φ(1.2) is the P you would get if x̄ were on the SAME side as H₁ (taking |z₀|); D = 2 × B (doubling although there is only one side; table gives 0.2302, Python 0.2301); A is z₀, not P. x̄ is below μ₀ while H₁ says above ⇒ no evidence ⇒ P must be large.</p>
<p><strong>Question 2.</strong> Test H₀: μ = 30 against H₁: μ ≠ 30; σ = 4 known, n = 64, x̄ = 31.1, α = 0.02. Which is correct? (A) z₀ = 2.2, reject H₀ &nbsp; (B) z₀ = 2.2, fail to reject H₀ &nbsp; (C) z₀ = 0.275, fail to reject H₀ &nbsp; (D) z₀ = 17.6, reject H₀.</p>
<p><em>Answer: B.</em> σ/√n = 4/8 = 0.5; z₀ = 1.1/0.5 = 2.2. Two-sided α = 0.02 ⇒ fence z<sub>0.01</sub> = 2.33 (2.3263); 2.2 &lt; 2.33 ⇒ fail to reject. P = 2 × 0.0139 = 0.0278 &gt; 0.02. <em>Wrong options:</em> A uses the one-sided fence z<sub>0.02</sub> = 2.054 (forgot to halve α); C forgot √n (divided by σ = 4); D used σ/n = 4/64 instead of σ/√n.</p>
<p><strong>Question 3.</strong> A manufacturer claims bulbs last at least 500 hours. With σ = 30 known, n = 36, x̄ = 492, test the claim at α = 0.05. (A) P = 0.0548, reject H₀ &nbsp; (B) P = 0.1096, fail to reject H₀ &nbsp; (C) P = 0.0548, fail to reject H₀ &nbsp; (D) P = 0.9452, reject H₀.</p>
<p><em>Answer: C.</em> "At least 500" ⇒ H₀: μ = 500, H₁: μ &lt; 500. σ/√n = 30/6 = 5; z₀ = −8/5 = −1.6; P = Φ(−1.6) = 0.0548 &gt; 0.05; fence −1.645 and −1.6 &gt; −1.645 ⇒ fail to reject. <em>Wrong options:</em> A thinks "0.0548 is close to 0.05 so reject" (the rule has only two outcomes: reject only if P ≤ α); B doubles although H₁ is one-sided; D takes the wrong tail (1 − P).</p>
<p><strong>Question 4.</strong> A 95% confidence interval for μ (σ known) from a sample is (48.2, 51.6). At α = 0.05, two-sided, what happens for H₀: μ = 52 and for H₀: μ = 50? (A) reject H₀: μ = 52, fail to reject H₀: μ = 50 &nbsp; (B) reject both &nbsp; (C) fail to reject both &nbsp; (D) fail to reject μ = 52, reject μ = 50.</p>
<p><em>Answer: A.</em> 52 lies outside the interval ⇒ reject; 50 lies inside ⇒ fail to reject. <em>Wrong options:</em> D reverses the logic ("close to the centre of the interval means reject"); C thinks "52 is only 0.4 from 51.6 so we still accept" (the edge is a hard boundary).</p>
<p><strong>Question 5.</strong> Test H₀: μ = 50 against H₁: μ &gt; 50 with σ = 8 known, α = 0.05. The test must detect a true mean of 53 with probability 0.95. The minimum sample size is: (A) 76 &nbsp; (B) 77 &nbsp; (C) 93 &nbsp; (D) 9.</p>
<p><em>Answer: B.</em> δ = 3; z<sub>0.05</sub> = z<sub>β</sub> = 1.645 (β = 0.05); n = (1.645 + 1.645)² × 64/9 = 10.8241 × 7.1111 ≈ 76.97 (Python: 76.9577) ⇒ round UP to 77. <em>Wrong options:</em> A rounds down (β is then 0.0522 &gt; 0.05); C uses z<sub>α/2</sub> = 1.96 for a one-sided test (92.41 ⇒ 93); D forgets to square ((z<sub>α</sub> + z<sub>β</sub>)σ/δ = 8.77 ⇒ 9).</p>
<p><strong>Question 6.</strong> A z-test gives P-value = 0.03. Which statement is correct? (A) The probability that H₀ is true is 0.03. (B) If H₀ is true, the probability of obtaining a test statistic at least as extreme as the one observed is 0.03. (C) The probability that H₁ is true is 0.97. (D) The result will replicate 97% of the time.</p>
<p><em>Answer: B.</em> This is the definition (section 4). Program 09 simulates 200000 values of Z when H₀ is true: the fraction with Z ≥ 1.8808 (the z₀ matching P = 0.03) is exactly 0.03. <em>Wrong options:</em> A and C read P as the probability of a hypothesis (section 5); D is a misconception about replication.</p>
<pre><code class="language-python">import random
from math import ceil
from statistics import NormalDist

Z = NormalDist()
print("Câu 1: H1: μ &gt; 120, σ = 15, n = 25, x̄ = 116.4")
se = 15 / 25 ** 0.5
z0 = (116.4 - 120) / se
print("  z0 =", round(z0, 4), "| P-value = 1 - Φ(z0) =", round(1 - Z.cdf(z0), 4))
print("  nhiễu: 1 - Φ(|z0|) =", round(1 - Z.cdf(abs(z0)), 4), "| 2 × nó =", round(2 * (1 - Z.cdf(abs(z0))), 4))

print("Câu 2: hai phía, σ = 4, n = 64, μ0 = 30, x̄ = 31.1, α = 0.02")
se = 4 / 64 ** 0.5
z0 = (31.1 - 30) / se
p = 2 * (1 - Z.cdf(abs(z0)))
print("  z0 =", round(z0, 4), "| P hai phía =", round(p, 4))
print("  z_0.01 =", round(Z.inv_cdf(0.99), 4), "| |z0| &gt; z_0.01 ?", abs(z0) &gt; Z.inv_cdf(0.99))
print("  P &lt; α ?", p &lt; 0.02, "=&gt; không bác bỏ")
print("  nhiễu: z_0.02 =", round(Z.inv_cdf(0.98), 4), "(một phía) -&gt; |z0| &gt;", abs(z0) &gt; Z.inv_cdf(0.98), "(sẽ bác bỏ SAI)")
print("  nhiễu: quên √n: z0 =", round((31.1 - 30) / 4, 4), "| dùng σ/n: z0 =", round((31.1 - 30) / (4 / 64), 4))

print("Câu 3: H1: μ &lt; 500, σ = 30, n = 36, x̄ = 492, α = 0.05")
se = 30 / 36 ** 0.5
z0 = (492 - 500) / se
p = Z.cdf(z0)
print("  z0 =", round(z0, 4), "| P phía trái =", round(p, 4), "| P &lt; 0.05 ?", p &lt; 0.05)
print("  nhiễu: 2P =", round(2 * p, 4), "| 1 - P =", round(1 - p, 4))
print("  -z_0.05 =", round(-Z.inv_cdf(0.95), 4), "| z0 &lt; -z_0.05 ?", z0 &lt; -Z.inv_cdf(0.95))

print("Câu 4: KTC 95% (48.2, 51.6)")
for m0 in [52, 50]:
    print("  μ0 =", m0, "trong KTC ?", 48.2 &lt;= m0 &lt;= 51.6, "=&gt; bác bỏ ở 0.05:", not (48.2 &lt;= m0 &lt;= 51.6))

print("Câu 5: cỡ mẫu, σ = 8, δ = 3, α = 0.05 một phía, lực 0.95")
za, zb = Z.inv_cdf(0.95), Z.inv_cdf(0.95)
n = (za + zb) ** 2 * 8 ** 2 / 3 ** 2
print("  n =", round(n, 4), "-&gt; làm tròn lên", ceil(n))
zh = Z.inv_cdf(0.975)
n2 = (zh + zb) ** 2 * 8 ** 2 / 3 ** 2
print("  nhiễu: dùng z_α/2:", round(n2, 4), "-&gt;", ceil(n2))
print("  nhiễu: quên bình phương:", round((za + zb) * 8 / 3, 4), "-&gt;", ceil((za + zb) * 8 / 3))
print("  nhiễu: làm tròn xuống:", int(n))
b77 = Z.cdf(za - 3 * 77 ** 0.5 / 8)
b76 = Z.cdf(za - 3 * 76 ** 0.5 / 8)
print("  β(n=77) =", round(b77, 4), "| β(n=76) =", round(b76, 4))

print("Câu 6: P-value = 0.03 (phía phải) nghĩa là gì?")
z_p = Z.inv_cdf(1 - 0.03)
print("  z0 tương ứng =", round(z_p, 4))
random.seed(5)
N = 200000
dem = sum(random.gauss(0, 1) &gt;= z_p for _ in range(N))
print("  mô phỏng khi H0 đúng: tỉ lệ Z &gt;= z0 =", round(dem / N, 4))</code></pre>
<div class="out">Câu 1: H1: μ &gt; 120, σ = 15, n = 25, x̄ = 116.4
  z0 = -1.2 | P-value = 1 - Φ(z0) = 0.8849
  nhiễu: 1 - Φ(|z0|) = 0.1151 | 2 × nó = 0.2301
Câu 2: hai phía, σ = 4, n = 64, μ0 = 30, x̄ = 31.1, α = 0.02
  z0 = 2.2 | P hai phía = 0.0278
  z_0.01 = 2.3263 | |z0| &gt; z_0.01 ? False
  P &lt; α ? False =&gt; không bác bỏ
  nhiễu: z_0.02 = 2.0537 (một phía) -&gt; |z0| &gt; True (sẽ bác bỏ SAI)
  nhiễu: quên √n: z0 = 0.275 | dùng σ/n: z0 = 17.6
Câu 3: H1: μ &lt; 500, σ = 30, n = 36, x̄ = 492, α = 0.05
  z0 = -1.6 | P phía trái = 0.0548 | P &lt; 0.05 ? False
  nhiễu: 2P = 0.1096 | 1 - P = 0.9452
  -z_0.05 = -1.6449 | z0 &lt; -z_0.05 ? False
Câu 4: KTC 95% (48.2, 51.6)
  μ0 = 52 trong KTC ? False =&gt; bác bỏ ở 0.05: True
  μ0 = 50 trong KTC ? True =&gt; bác bỏ ở 0.05: False
Câu 5: cỡ mẫu, σ = 8, δ = 3, α = 0.05 một phía, lực 0.95
  n = 76.9577 -&gt; làm tròn lên 77
  nhiễu: dùng z_α/2: 92.4068 -&gt; 93
  nhiễu: quên bình phương: 8.7726 -&gt; 9
  nhiễu: làm tròn xuống: 76
  β(n=77) = 0.0499 | β(n=76) = 0.0522
Câu 6: P-value = 0.03 (phía phải) nghĩa là gì?
  z0 tương ứng = 1.8808
  mô phỏng khi H0 đúng: tỉ lệ Z &gt;= z0 = 0.03</div>
<p><strong>(c) Speed tips and self-checks.</strong></p>
<ul>
<li>Work in order: σ/√n first, z₀ second, only then the table. One calculation per line, do not merge.</li>
<li>Sanity check: z₀ is within ±4 in most questions; z₀ = 2.5 gives one-sided P ≈ 0.006. If you get z₀ = 17 you almost certainly forgot √n.</li>
<li>A tail is at most 0.5. If you get P &gt; 0.5 while x̄ is on the same side as H₁, you took the wrong tail.</li>
<li>A P-value must lie in [0, 1]; two-sided = 2 × the smaller tail so it is ≤ 1.</li>
<li>Check that both ways agree: |z₀| beyond the fence ⇔ P &lt; α. If the two ways give different conclusions, one lookup is wrong.</li>
<li>Two-sided with α given: the fence is z<sub>α/2</sub>. See "≠", "differs", "changed" ⇒ halve α.</li>
</ul>
<p><strong>(d) Common traps:</strong> forgetting to double (section 4) · using z<sub>α</sub> instead of z<sub>α/2</sub> (section 3) · taking |z₀| for a one-sided test and reading the small tail (section 4) · reading P as the probability of H₀ (section 5) · rounding n down (section 7) · forgetting √n, or using s in place of σ while still using z (lesson 8.4 is the correct one) · concluding "accept H₀" (write "fail to reject H₀").</p>

<h3>How it works at a company</h3>
<p>At FPT Software, or anywhere with a web service, z/t tests are a daily tool even when hidden behind a dashboard. Example (assumed numbers): the backend team promises a mean response time of 200 ms (SLA) for an endpoint, and months of logs give σ ≈ 40 ms. After a release, take 36 random requests, compute x̄, z₀, P and decide whether to roll back. In Excel use <code>NORM.S.DIST</code> for Φ (upper P = <code>1 − NORM.S.DIST(z0, TRUE)</code>) or the function <code>Z.TEST</code> (returns a one-sided P-value); in Python use <code>statistics.NormalDist</code> as in this lesson's programs; fetch the data with one SQL query using <code>AVG</code> and <code>COUNT</code> on the log table, then plug it into the formula.</p>
<p>Two things matter in real work. First, "σ known" is rarely literally true; people often use a σ estimated from a lot of old data, or use t (lesson 8.4); when n is large t is almost the same as z. Second, testing many things at once produces false alarms naturally: the simulation below has 20 endpoints that ALL meet their promise (H₀ true for all 20), each tested at α = 0.05; on average about 1 endpoint is wrongly flagged "slow" each round, and in more than 60% of rounds at least one false alarm appears. The theoretical value is 1 − 0.95<sup>20</sup> = 0.642. How to handle it (Bonferroni, Holm) is in the Statistics &amp; Data Science course, lesson <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-5-kiem-dinh-boi">5.5</a>; testing for A/B experiments is in lesson <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-1-vi-sao-ab">8.1</a> of that course.</p>
<pre><code class="language-python">import random
from statistics import NormalDist, mean

Z = NormalDist()

def z_test(xs, mu0, sigma, tail):
    n = len(xs)
    z0 = (mean(xs) - mu0) / (sigma / n ** 0.5)
    if tail == "phai":
        p = 1 - Z.cdf(z0)
    elif tail == "trai":
        p = Z.cdf(z0)
    else:
        p = 2 * (1 - Z.cdf(abs(z0)))
    return z0, p

# SIMULATED data: 36 response times (ms) of one endpoint, σ = 40 known from months of logs
random.seed(11)
xs = [random.gauss(215, 40) for _ in range(36)]
z0, p = z_test(xs, 200, 40, "phai")
print("n = 36 | x̄ =", round(mean(xs), 2), "| z0 =", round(z0, 4), "| P =", round(p, 4))
print("Kết luận ở α = 0.05:", "bác bỏ H0 (chậm hơn 200 ms)" if p &lt; 0.05 else "chưa đủ bằng chứng")

# Testing many endpoints at once: all 20 meet the promise (H0 true), α = 0.05
random.seed(2)
bao_dong_gia = []
for lan in range(1000):
    dem = 0
    for _ in range(20):
        mau = [random.gauss(200, 40) for _ in range(16)]
        _, pv = z_test(mau, 200, 40, "phai")
        dem += pv &lt; 0.05
    bao_dong_gia.append(dem)
print("Trung bình số báo động giả mỗi lần kiểm 20 endpoint =", round(mean(bao_dong_gia), 3))
print("Tỉ lệ lần có ÍT NHẤT 1 báo động giả =", round(sum(1 for d in bao_dong_gia if d &gt;= 1) / 1000, 3))
print("Lý thuyết 1 - 0.95^20 =", round(1 - 0.95 ** 20, 3))</code></pre>
<div class="out">n = 36 | x̄ = 213.2 | z0 = 1.9795 | P = 0.0239
Kết luận ở α = 0.05: bác bỏ H0 (chậm hơn 200 ms)
Trung bình số báo động giả mỗi lần kiểm 20 endpoint = 0.99
Tỉ lệ lần có ÍT NHẤT 1 báo động giả = 0.645
Lý thuyết 1 - 0.95^20 = 0.642</div>
<p>The first line shows a concrete "rollback decision": simulated data with n = 36 give x̄ = 213.2, z₀ = 1.9795, P = 0.0239 ⇒ reject H₀ at α = 0.05. The next lines are a warning: one P &lt; 0.05 is not final evidence if you have tested many things.</p>
<div class="note-ct">In a real project such as the SWP391 capstone you can hook a z-test into the CI step: measure the build time n times and check whether it is slower than the promise (assumed numbers in the Practice section below).</div>

<h3>What the interviewer will ask</h3>
<ul>
<li><strong>"What is a P-value? If P = 0.03, how likely is H₀ to be true?"</strong> Answer: the P-value is the probability, ASSUMING H₀ is true, of getting a result at least as extreme as the data seen. It is not the probability that H₀ is true; that needs prior information (Bayes).</li>
<li><strong>"When one-sided and when two-sided?"</strong> Answer: choose from the business question BEFORE looking at the data. If you care "is it slower?" ⇒ one-sided; if you care "is it different?" (better or worse) ⇒ two-sided. Choosing one-sided after seeing the data is cheating because the real α is larger than claimed.</li>
<li><strong>"What do you do to detect a smaller shift?"</strong> Answer: increase n (half the shift needs four times n), or reduce the noise σ; raising α also increases power but pays for it with more false alarms.</li>
</ul>

<h3>★ Advanced / beyond the syllabus (not examined)</h3>
<p><strong>(1) "Statistically significant" is not "practically significant".</strong> With the same gap x̄ − μ₀ = 0.5 (σ = 10) but different n, the P-value collapses (program 12): n = 100 gives P = 0.6171; n = 1600 gives P = 0.0455; n = 10000 gives P ≈ 6×10⁻⁷ (below one in a million). A gap of 0.5 on a scale where σ = 10 is still tiny; a huge sample just lets the test "see" it. So always report the effect size and a confidence interval, not only P.</p>
<p><strong>(2) Peeking at results.</strong> If you re-test after every 10 observations and stop as soon as P &lt; 0.05, the real α is no longer 0.05. Simulation (H₀ TRUE, 2000 experiments): testing once at n = 200 gives a false-alarm rate of about 0.0565, while peeking 20 times gives about 0.249, roughly 4.4 times higher (≈ 4–5×). This is why A/B tests must fix the sample size in advance or use sequential methods; see the Statistics &amp; Data Science course, lesson <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-3-bay-ab">8.3</a>.</p>
<pre><code class="language-python">import random
from statistics import NormalDist

Z = NormalDist()
# (1) Same gap x̄ - μ0 = 0.5 but different n: the P-value collapses
sigma, diff = 10, 0.5
print("n | z0 | P hai phía")
for n in [25, 100, 400, 1600, 10000, 100000]:
    z0 = diff / (sigma / n ** 0.5)
    p = 2 * Z.cdf(-z0)
    print(n, "|", round(z0, 3), "|", round(p, 6) if p &gt;= 1e-4 else format(p, ".2e"))

# (2) Peeking: H0 is TRUE, re-test after every 10 observations, stop as soon as P &lt; 0.05
random.seed(42)
so_thi_nghiem = 2000
bac_bo_som = 0
bac_bo_cuoi = 0
for _ in range(so_thi_nghiem):
    tong, dem, som = 0.0, 0, False
    for lan in range(1, 21):
        for _ in range(10):
            tong += random.gauss(0, 1)
            dem += 1
        z0 = (tong / dem) / (1 / dem ** 0.5)
        p = 2 * (1 - Z.cdf(abs(z0)))
        if p &lt; 0.05:
            som = True
        if lan == 20 and p &lt; 0.05:
            bac_bo_cuoi += 1
    bac_bo_som += som
print("Kiểm MỘT lần ở n = 200: tỉ lệ báo động giả =", round(bac_bo_cuoi / so_thi_nghiem, 4))
print("Ngó 20 lần rồi dừng khi P &lt; 0.05: tỉ lệ báo động giả =", round(bac_bo_som / so_thi_nghiem, 4))</code></pre>
<div class="out">n | z0 | P hai phía
25 | 0.25 | 0.802587
100 | 0.5 | 0.617075
400 | 1.0 | 0.317311
1600 | 2.0 | 0.0455
10000 | 5.0 | 5.73e-07
100000 | 15.811 | 2.60e-56
Kiểm MỘT lần ở n = 200: tỉ lệ báo động giả = 0.0565
Ngó 20 lần rồi dừng khi P &lt; 0.05: tỉ lệ báo động giả = 0.249</div>
<p><strong>(3) Two schools.</strong> Using the P-value as a measure of evidence comes from Fisher; using a fixed α with two kinds of error comes from Neyman and Pearson (lesson 8.2). The Montgomery textbook mixes both (α to decide, the P-value to show how strong): just do what the question asks.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Scenario (assumed numbers): your SWP391 capstone has a CI pipeline promising a mean build time of 8.0 minutes; σ = 1.5 minutes is known from many old builds. You measure 36 builds and get x̄ = 8.4 minutes. Write H₀, H₁ (you suspect the pipeline is slower than promised), choose α = 0.05.</li>
<li>By hand: σ/√n, z₀, the critical value, the one-sided P-value. Conclude.</li>
<li>If the question were "does it differ from 8.0 minutes?" (two-sided), what is the P-value and the conclusion?</li>
<li>Keep x̄ = 8.4 but measure 100 builds: redo it. Write one sentence explaining why the conclusion changes.</li>
<li>Save it as <code>10-thuc-hanh.py</code> and run <code>python3 10-thuc-hanh.py</code> to compare.</li>
</ol>
<p><strong>Done when:</strong> n = 36 has σ/√n = 0.25, z₀ = 1.6, one-sided P = 0.0548 and two-sided P = 0.1096 (both fail to reject at 0.05); n = 100 has σ/√n = 0.15, z₀ = 2.6667, one-sided P = 0.0038 and two-sided 0.0077 (reject); and the sentence "a larger n shortens the step, so the same 0.4-minute gap becomes more suspicious".</p></div>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
# Capstone CI pipeline: promised mean build 8.0 min, σ = 1.5 known, 36 builds, x̄ = 8.4, α = 0.05
mu0, sigma, xbar, alpha = 8.0, 1.5, 8.4, 0.05
for n in [36, 100]:
    se = sigma / n ** 0.5
    z0 = (xbar - mu0) / se
    p_phai = 1 - Z.cdf(z0)
    p_hai = 2 * p_phai
    print("n =", n, "| σ/√n =", round(se, 4), "| z0 =", round(z0, 4))
    print("   P một phía phải =", round(p_phai, 4), "| bác bỏ ở 0.05 ?", p_phai &lt; alpha)
    print("   P hai phía      =", round(p_hai, 4), "| bác bỏ ở 0.05 ?", p_hai &lt; alpha)</code></pre>
<div class="out">n = 36 | σ/√n = 0.25 | z0 = 1.6
   P một phía phải = 0.0548 | bác bỏ ở 0.05 ? False
   P hai phía      = 0.1096 | bác bỏ ở 0.05 ? False
n = 100 | σ/√n = 0.15 | z0 = 2.6667
   P một phía phải = 0.0038 | bác bỏ ở 0.05 ? True
   P hai phía      = 0.0077 | bác bỏ ở 0.05 ? True</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">test statistic z₀</span><span class="v">z₀ = (x̄ − μ₀)/(σ/√n); the number of steps x̄ is from μ₀.</span></div>
<div class="kv"><span class="k">critical value z<sub>α</sub>, z<sub>α/2</sub></span><span class="v">the fence of the rejection region; two-sided uses z<sub>α/2</sub>.</span></div>
<div class="kv"><span class="k">P-value</span><span class="v">tail area from z₀ in the direction of H₁ (two-sided: doubled); reject when P ≤ α.</span></div>
<div class="kv"><span class="k">rejection region</span><span class="v">the values of z₀ in the tails where we reject H₀.</span></div>
<div class="kv"><span class="k">upper / lower / two-tailed test</span><span class="v">the direction of H₁: &gt;, &lt;, ≠.</span></div>
<div class="kv"><span class="k">confidence interval duality</span><span class="v">reject two-sided at α ⇔ μ₀ outside the 100(1 − α)% confidence interval.</span></div>
<div class="kv"><span class="k">sample size for β</span><span class="v">n = (z<sub>α</sub> + z<sub>β</sub>)² σ²/δ², rounded up.</span></div>
<div class="kv"><span class="k">seven-step procedure</span><span class="v">parameter, H₀, H₁, α, statistic, decision rule, computation and conclusion.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>z₀ = (x̄ − μ₀)/(σ/√n) measures how many steps x̄ is from μ₀; if H₀ is true, z₀ is standard normal. Use it when σ is known.</li>
<li>Seven steps: parameter, H₀, H₁, α, statistic, decision rule, computation and a conclusion in words; set the rules BEFORE looking at the numbers.</li>
<li>Way 1: z₀ &gt; z<sub>α</sub> (upper), z₀ &lt; −z<sub>α</sub> (lower), |z₀| &gt; z<sub>α/2</sub> (two-sided). Way 2: P = 1 − Φ(z₀), Φ(z₀), 2[1 − Φ(|z₀|)]; reject when P ≤ α. The two ways always agree.</li>
<li>Big traps: forgetting to double for two-sided, using z<sub>α</sub> for z<sub>α/2</sub>, the wrong tail when x̄ lies against H₁.</li>
<li>The P-value is P(data this extreme | H₀ true), NOT the probability that H₀ is true.</li>
<li>Rejecting two-sided at α ⇔ μ₀ outside the 100(1 − α)% confidence interval; one-sided sample size n = (z<sub>α</sub> + z<sub>β</sub>)²σ²/δ², always rounded up.</li>
</ul>
<a class="link-card" href="https://en.wikipedia.org/wiki/P-value" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">P-value (Wikipedia)</span><span class="lc-sub">Definition, common misinterpretations and worked examples of computing a P-value.</span></span></a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Z-test" target="_blank" rel="noopener"><span class="lc-ico">📈</span><span class="lc-body"><span class="lc-title">Z-test (Wikipedia)</span><span class="lc-sub">The z-test for a mean with σ known, with one-sided and two-sided examples.</span></span></a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener"><span class="lc-ico">🐍</span><span class="lc-body"><span class="lc-title">Python statistics.NormalDist</span><span class="lc-sub">The cdf and inv_cdf functions used in every program in this lesson.</span></span></a>
<a class="link-card" href="/exam?course=MAS291"><span class="lc-ico">📝</span><span class="lc-body"><span class="lc-title">Practise MAS291 papers in the Exam room</span><span class="lc-sub">Real PT/FE hypothesis-testing questions with answers and solutions.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 8 · Bài 8.3 · Montgomery mục 9.2 — Tests on the Mean of a Normal Distribution, Variance Known (kiểm định trung bình khi biết phương sai) · FLM buổi 41–46</span>
<h2>Kiểm định z: biến x̄ thành một con số z₀, rồi quyết định bằng giá trị tới hạn hoặc P-value (hai cách luôn cùng kết luận)</h2>
<p class="lead">Ở bài 8.2 bạn đã biết luật chơi: đặt H₀/H₁, chọn α, hiểu hai loại sai lầm. Bài này là phần TÍNH: từ x̄ của mẫu tính ra thống kê kiểm định z₀, so với giá trị tới hạn (critical value) hoặc tính P-value rồi so với α, và đi hết quy trình 7 bước của Montgomery. Bạn cũng sẽ hiểu vì sao P-value tuyệt đối KHÔNG phải xác suất "H₀ đúng", vì sao kiểm định hai phía và khoảng tin cậy là hai mặt của một đồng xu, và cách tính cỡ mẫu để đạt β cho trước.</p>
<div class="callout ok"><strong>Phần này ứng với:</strong> Montgomery &amp; Runger mục <strong>9.2 Tests on the Mean of a Normal Distribution, Variance Known</strong> (kèm mục 9.1 về P-value và quy trình tổng quát; số mục con khác nhau chút giữa các bản in). FLM <strong>buổi 41–46</strong> (Chương 9 của Montgomery, CLO8); trên web chương này là Chương 8. Cần nhớ từ trước: logic H₀/H₁, α, β ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-2-nen-kiem-dinh">bài 8.2</a>; phân phối của x̄ ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-4-clt-di-sau">bài 6.4</a>; đọc diện tích chuẩn ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-7-chuan-di-sau">bài 4.7</a>; khoảng tin cậy ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-3-ci-biet-sigma">bài 7.3</a>. Bài sau: khi chưa biết σ ⇒ <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-4-kiem-dinh-t">bài 8.4 (kiểm định t)</a>; kiểm định tỷ lệ ⇒ <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-5-kiem-dinh-ty-le">bài 8.5</a>. Bản tóm tắt cũ: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-kiem-dinh-gia-thuyet">bài 8.1</a>.</div>

<h3>0. Đọc ký hiệu và từ khoá trước khi vào bài</h3>
<p>Mỗi ký hiệu là một câu nói thường. Đọc to từng dòng một lần.</p>
<div class="kv-grid">
<div class="kv"><span class="k">z₀ (đọc "z không"), test statistic (thống kê kiểm định)</span><span class="v">con số tính từ mẫu, đo x̄ cách μ₀ bao nhiêu "bước" (mỗi bước dài σ/√n). Bài này có đúng một công thức tính nó.</span></div>
<div class="kv"><span class="k">μ₀ (đọc "mi không"), σ, n, x̄</span><span class="v">giá trị H₀ khẳng định cho μ; độ lệch chuẩn tổng thể (ở bài này ĐÃ BIẾT); cỡ mẫu; trung bình mẫu.</span></div>
<div class="kv"><span class="k">σ/√n, standard error (sai số chuẩn)</span><span class="v">độ "lắc" của x̄ quanh μ khi lấy mẫu lặp lại (bài 6.4). Đọc: xích-ma chia căn n.</span></div>
<div class="kv"><span class="k">Φ(z) (đọc "phi của z")</span><span class="v">diện tích dưới đường chuẩn tắc từ −∞ tới z, tức P(Z ≤ z). Đây là đúng thứ bảng z cho bạn.</span></div>
<div class="kv"><span class="k">z<sub>α</sub> (đọc "z an-pha"), critical value (giá trị tới hạn)</span><span class="v">điểm sao cho diện tích đuôi PHẢI bằng α. Ví dụ z<sub>0.05</sub> = 1.645, z<sub>0.025</sub> = 1.96. Đây là "vạch ranh giới" của miền bác bỏ.</span></div>
<div class="kv"><span class="k">P-value (giá trị P)</span><span class="v">mức ý nghĩa nhỏ nhất mà tại đó dữ liệu này vẫn đủ để bác bỏ H₀. Nó là một diện tích đuôi, tính từ z₀ (mục 4).</span></div>
<div class="kv"><span class="k">upper-tailed / lower-tailed / two-tailed</span><span class="v">kiểm định phía phải (H₁: μ &gt; μ₀) / phía trái (H₁: μ &lt; μ₀) / hai phía (H₁: μ ≠ μ₀). "Tail" nghĩa là cái đuôi của đường cong.</span></div>
<div class="kv"><span class="k">reject H₀ / fail to reject H₀</span><span class="v">bác bỏ H₀ / không bác bỏ được H₀ (đề thi không dùng "accept").</span></div>
<div class="kv"><span class="k">δ (đọc "đen-ta") = μ − μ₀</span><span class="v">độ lệch THẬT giữa μ và giá trị H₀ (dùng ở mục tính cỡ mẫu).</span></div>
</div>
<p>Từ khoá tiếng Anh trong đề báo hiệu dạng bài:</p>
<table>
<thead><tr><th>Từ khoá trong đề</th><th>Nghĩa</th><th>Việc phải làm</th></tr></thead>
<tbody>
<tr><td>variance known / σ is known / "assume σ = …"</td><td>biết phương sai/độ lệch chuẩn tổng thể</td><td>dùng z (bài này), KHÔNG dùng t</td></tr>
<tr><td>sample standard deviation s</td><td>độ lệch chuẩn của mẫu</td><td>σ chưa biết ⇒ dùng t ở bài 8.4</td></tr>
<tr><td>test statistic / "compute the value of the test statistic"</td><td>tính z₀</td><td>một phép tính (x̄ − μ₀)/(σ/√n)</td></tr>
<tr><td>P-value / "find the P-value"</td><td>tính giá trị P</td><td>tra diện tích đuôi từ z₀ theo H₁</td></tr>
<tr><td>critical value / "rejection region"</td><td>giá trị tới hạn / miền bác bỏ</td><td>tra z<sub>α</sub> hoặc z<sub>α/2</sub></td></tr>
<tr><td>"is there sufficient evidence", "can we conclude", "is it reasonable to conclude"</td><td>có đủ bằng chứng để kết luận không?</td><td>đang hỏi: bác bỏ H₀ hay không</td></tr>
<tr><td>at the 0.05 level of significance</td><td>với α = 0.05</td><td>α do đề cho, không tự chọn</td></tr>
</tbody>
</table>

<h3>1. Trực giác: z₀ là "x̄ cách μ₀ bao nhiêu bước chân"</h3>
<p>Nhắc lại từ bài 6.4: nếu μ đúng bằng μ₀ thì x̄ của mẫu cỡ n lắc quanh μ₀ với độ lắc (sai số chuẩn) σ/√n, và (khi tổng thể chuẩn, hoặc n đủ lớn nhờ CLT) x̄ có phân phối chuẩn. Chuẩn hoá bằng cách trừ trung bình và chia độ lệch chuẩn thì ra đúng phân phối chuẩn tắc Z. Đó là toàn bộ lý do của công thức:</p>
<div class="formula"><span class="lbl">Thống kê kiểm định z₀ (Montgomery, mục 9.2)</span>z₀ = (x̄ − μ₀) / (σ / √n)</div>
<ul>
<li><strong>Tử số x̄ − μ₀:</strong> mẫu lệch khỏi giá trị H₀ bao nhiêu (có dấu: dương là x̄ lớn hơn μ₀, âm là nhỏ hơn).</li>
<li><strong>Mẫu số σ/√n:</strong> một "bước chân" bình thường của x̄ nếu H₀ đúng.</li>
<li><strong>z₀:</strong> số bước chân. Nếu H₀ đúng thì z₀ có phân phối chuẩn tắc N(0, 1) ⇒ tra bảng z là xong.</li>
<li><strong>Điều kiện dùng:</strong> mẫu ngẫu nhiên; σ ĐÃ BIẾT; tổng thể xấp xỉ chuẩn hoặc n đủ lớn (quy ước n ≥ 30). Nếu chỉ có độ lệch chuẩn mẫu s mà không biết σ: dùng t (bài 8.4).</li>
</ul>
<p><strong>Liên tưởng đời thường.</strong> Bạn đi bộ quanh quán cà phê trước cổng FPTU, mỗi bước chân dài 1 "đơn vị". Ai cách quầy 1.2 bước thì chẳng lạ; ai cách 2.5 bước thì hơi lạ; cách 4 bước thì chắc không phải khách thường. Kiểm định z hỏi đúng câu đó cho x̄: "x̄ này cách μ₀ bao nhiêu bước? Nếu H₀ đúng thì cách xa như vậy hiếm đến mức nào?"</p>
<p><strong>Nếu… thì sao?</strong> (a) Cùng x̄ − μ₀ nhưng n tăng 4 lần ⇒ √n gấp đôi ⇒ bước chân ngắn một nửa ⇒ z₀ gấp đôi: mẫu lớn "nhìn" rõ hơn lệch nhỏ. (b) σ lớn (dữ liệu nhiễu) ⇒ bước chân dài ⇒ z₀ nhỏ: khó kết luận. (c) x̄ nhỏ hơn μ₀ ⇒ z₀ âm; âm hay dương là vì hướng, độ "lạ" nằm ở |z₀|.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Giả sử H₀ đúng</span><span class="lz-d">Khi đó x̄ ≈ chuẩn quanh μ₀, độ lắc σ/√n.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đổi x̄ thành z₀</span><span class="lz-d">z₀ = (x̄ − μ₀)/(σ/√n): số bước chân cách μ₀.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Hỏi "z₀ này lạ cỡ nào?"</span><span class="lz-d">Dùng bảng chuẩn tắc: diện tích đuôi từ z₀ ra xa.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Quyết định</span><span class="lz-d">Lạ quá mức α cho phép ⇒ bác bỏ H₀; chưa lạ ⇒ không bác bỏ được.</span></div>
</div>

<h3>2. Quy trình 7 bước của Montgomery</h3>
<p>Montgomery gom mọi bài kiểm định thành 7 bước. Đề thi tự luận và đề trắc nghiệm đều chạy đúng khung này (bước nào đề đã làm sẵn thì bạn bỏ qua). Ghi nhớ: <strong>bước 4–6 là "đặt luật chơi" TRƯỚC khi nhìn số</strong>, bước 7 mới tính.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Parameter of interest — tham số quan tâm</div><div class="lz-nsub">Nói rõ μ là gì, đơn vị gì (vd μ = thời gian phản hồi trung bình, ms).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Null hypothesis — H₀: μ = μ₀</div><div class="lz-nsub">Luôn dấu =, μ₀ là con số trong câu cam kết/đề.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Alternative hypothesis — H₁</div><div class="lz-nsub">μ ≠ μ₀, μ &gt; μ₀ hoặc μ &lt; μ₀: chọn từ CÂU CHỮ (bài 8.2, mục 3).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Significance level — chọn α</div><div class="lz-nsub">Đề cho (thường 0.05, 0.01, 0.10).</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Test statistic — z₀ = (x̄ − μ₀)/(σ/√n)</div><div class="lz-nsub">Viết công thức ra, chưa thay số.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Reject H₀ if… — luật bác bỏ</div><div class="lz-nsub">Cách 1: z₀ &gt; z<sub>α</sub> (phải), z₀ &lt; −z<sub>α</sub> (trái), |z₀| &gt; z<sub>α/2</sub> (hai phía). Cách 2: P-value ≤ α.</div></div></div>
<div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Computations and conclusions — tính và kết luận</div><div class="lz-nsub">Tính x̄, z₀ (và P), so, rồi viết kết luận BẰNG LỜI trong ngữ cảnh bài toán.</div></div></div>
</div>
<p><strong>Vì sao bước 6 viết trước bước 7?</strong> Nếu bạn nhìn x̄ rồi mới chọn phía hoặc chọn α thì bạn đang chỉnh luật cho vừa kết quả, và α thật của bạn không còn là α bạn khai. Đây là lý do đề luôn cho α và câu chữ trước, số liệu sau.</p>

<h3>3. Cách 1 — so z₀ với giá trị tới hạn</h3>
<p>Miền bác bỏ nằm ở đuôi của đường chuẩn tắc, tổng diện tích các đuôi bằng α. Bạn đã dựng nó ở bài 8.2; đây là bản đầy đủ theo z₀:</p>
<div class="formula"><span class="lbl">Luật bác bỏ bằng giá trị tới hạn (Montgomery, mục 9.2)</span>H₁: μ &gt; μ₀ (phải): bác bỏ H₀ nếu z₀ &gt; z<sub>α</sub><br>H₁: μ &lt; μ₀ (trái): bác bỏ H₀ nếu z₀ &lt; −z<sub>α</sub><br>H₁: μ ≠ μ₀ (hai phía): bác bỏ H₀ nếu |z₀| &gt; z<sub>α/2</sub></div>
<table>
<thead><tr><th>α</th><th>z<sub>α</sub> (một phía)</th><th>z<sub>α/2</sub> (hai phía)</th></tr></thead>
<tbody>
<tr><td>0.10</td><td>1.282</td><td>1.645</td></tr>
<tr><td>0.05</td><td>1.645</td><td>1.960</td></tr>
<tr><td>0.025</td><td>1.960</td><td>2.241</td></tr>
<tr><td>0.01</td><td>2.326</td><td>2.576</td></tr>
</tbody>
</table>
<p>Ví dụ đọc bảng: hai phía với α = 0.05 thì chia α/2 = 0.025 cho mỗi đuôi ⇒ z<sub>0.025</sub> = 1.96. Hai phía với α = 0.01 thì dùng z<sub>0.005</sub> = 2.576. Python in 2.3263 cho z<sub>0.01</sub> và 2.5758 cho z<sub>0.005</sub>; bảng làm tròn thành 2.33 và 2.58 (đề thi dùng số của bảng).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng z<sub>α</sub> cho hai phía.</strong> Kiểm định hai phía với α = 0.05 phải so |z₀| với <strong>1.96</strong>, không phải 1.645. Mỗi đuôi chỉ giữ α/2 = 0.025. Dùng 1.645 sẽ bác bỏ quá dễ (thực chất α thật là 0.10). Quy tắc nhớ: <em>thấy dấu ≠ ⇒ chia đôi α</em>.</p></div>

<h3>4. Cách 2 — tính P-value rồi so với α</h3>
<p>Cách 1 trả lời "z₀ có vượt vạch không?", chỉ cho kết quả có/không. Cách 2 cho thêm một thước đo mức độ: P-value. <strong>Định nghĩa (Montgomery):</strong> P-value là mức ý nghĩa nhỏ nhất mà tại đó dữ liệu quan sát vẫn dẫn tới bác bỏ H₀. Cách nói tương đương dễ hình dung hơn: <em>nếu H₀ đúng, xác suất để thu được thống kê kiểm định "ít nhất cực đoan như" giá trị z₀ đã quan sát (theo hướng của H₁) là bao nhiêu</em>. Nó là diện tích đuôi từ z₀ ra xa:</p>
<div class="formula"><span class="lbl">P-value của kiểm định z (Montgomery, mục 9.1–9.2)</span>H₁: μ &gt; μ₀ (phải): P = 1 − Φ(z₀)<br>H₁: μ &lt; μ₀ (trái): P = Φ(z₀)<br>H₁: μ ≠ μ₀ (hai phía): P = 2 × [1 − Φ(|z₀|)]<br>Luật: P ≤ α ⇒ bác bỏ H₀; P &gt; α ⇒ không bác bỏ được H₀</div>
<ul>
<li><strong>Φ(z₀):</strong> số tra trực tiếp từ bảng chuẩn tắc (diện tích bên trái z₀). 1 − Φ(z₀) là diện tích bên phải.</li>
<li><strong>|z₀|:</strong> giá trị tuyệt đối, bỏ dấu. Hai phía đối xứng nên chỉ cần một đuôi rồi nhân 2.</li>
<li><strong>Dấu ≤ hay &lt;:</strong> nhiều sách và đề viết P &lt; α. Trường hợp P đúng bằng α gần như không xảy ra; nếu gặp, theo định nghĩa "mức nhỏ nhất vẫn bác bỏ" thì bác bỏ.</li>
</ul>
<p><strong>Trực giác.</strong> P nhỏ nghĩa là: trong thế giới "H₀ đúng", việc thấy x̄ như thế này rất hiếm ⇒ ta nghi H₀. P = 0.0548 đọc là: nếu H₀ đúng, cứ khoảng 100 lần đo thì có khoảng 5.5 lần x̄ lớn đến mức đó chỉ do may rủi. Nó KHÔNG nói H₀ đúng hay sai với xác suất bao nhiêu (mục 5).</p>
<p><strong>Vì sao hai cách luôn cùng kết luận?</strong> Diện tích đuôi giảm dần khi đi ra xa. "z₀ vượt vạch z<sub>α</sub>" và "diện tích đuôi từ z₀ nhỏ hơn diện tích đuôi từ z<sub>α</sub>, tức nhỏ hơn α" là cùng một câu nói bằng hai ngôn ngữ. Hai phía cũng vậy: |z₀| &gt; z<sub>α/2</sub> ⇔ 2 × [1 − Φ(|z₀|)] &lt; α. Chương trình 05 ở phần Python thử 20000 mẫu và đếm số lần hai cách khác kết luận: đúng 0.</p>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
print("z0   | phải 1-Φ(z0) | trái Φ(z0) | hai phía 2(1-Φ(|z0|))")
for z0 in [-2.58, -1.96, -1.645, -1.0, 0.0, 1.0, 1.28, 1.645, 1.96, 2.33, 2.58, 3.0]:
    phai = 1 - Z.cdf(z0)
    trai = Z.cdf(z0)
    hai = 2 * (1 - Z.cdf(abs(z0)))
    print(f"{z0:5.2f} | {phai:12.4f} | {trai:10.4f} | {hai:10.4f}")
print("Giá trị tới hạn thường dùng:")
for a in [0.10, 0.05, 0.025, 0.01, 0.005]:
    print("z_", a, "=", round(Z.inv_cdf(1 - a), 4))</code></pre>
<div class="out">z0   | phải 1-Φ(z0) | trái Φ(z0) | hai phía 2(1-Φ(|z0|))
-2.58 |       0.9951 |     0.0049 |     0.0099
-1.96 |       0.9750 |     0.0250 |     0.0500
-1.65 |       0.9500 |     0.0500 |     0.1000
-1.00 |       0.8413 |     0.1587 |     0.3173
 0.00 |       0.5000 |     0.5000 |     1.0000
 1.00 |       0.1587 |     0.8413 |     0.3173
 1.28 |       0.1003 |     0.8997 |     0.2005
 1.65 |       0.0500 |     0.9500 |     0.1000
 1.96 |       0.0250 |     0.9750 |     0.0500
 2.33 |       0.0099 |     0.9901 |     0.0198
 2.58 |       0.0049 |     0.9951 |     0.0099
 3.00 |       0.0013 |     0.9987 |     0.0027
Giá trị tới hạn thường dùng:
z_ 0.1 = 1.2816
z_ 0.05 = 1.6449
z_ 0.025 = 1.96
z_ 0.01 = 2.3263
z_ 0.005 = 2.5758</div>
<p>Bảng trên (chạy từ chương trình 08) là cách nhìn nhanh: cột "phải" và "trái" là hai đuôi của cùng một đường cong, cột "hai phía" luôn gấp đôi đuôi nhỏ hơn. Chú ý z₀ = 1.96 cho P hai phía = 0.0500 và z₀ = 1.645 cho P một phía = 0.0500: chính là hai giá trị tới hạn của α = 0.05.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên nhân 2 ở kiểm định hai phía.</strong> Với H₁: μ ≠ μ₀, P-value là <strong>2 × một đuôi</strong>. Ví dụ z₀ = −1.75: một đuôi 0.0401 nhưng P = 0.0802 (≈ 0.0801 theo Python). Quên nhân 2 thì 0.0401 &lt; 0.05 ⇒ bác bỏ SAI; làm đúng 0.0801 &gt; 0.05 ⇒ không bác bỏ. Đề thi đặt phương án nhiễu đúng là "một đuôi".</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chọn đuôi sai khi x̄ nằm ngược hướng H₁.</strong> Nếu H₁: μ &gt; μ₀ mà x̄ &lt; μ₀ (z₀ âm) thì P = 1 − Φ(z₀) lớn hơn 0.5, ví dụ z₀ = −1.2 cho P = 0.8849. Không có "bằng chứng cho H₁" ở đây, thậm chí ngược lại. Đừng lấy |z₀| rồi tra diện tích đuôi nhỏ cho nhanh: chỉ hai phía mới dùng |z₀|.</p></div>

<h3>5. P-value KHÔNG phải xác suất H₀ đúng</h3>
<p>Đây là hiểu lầm số một về P-value. P-value được tính HOÀN TOÀN trong thế giới "giả sử H₀ đúng": nó là xác suất của dữ liệu (cực đoan như vầy) khi biết H₀, tức một xác suất có điều kiện P(dữ liệu | H₀). Còn "xác suất H₀ đúng khi đã thấy dữ liệu", tức P(H₀ | dữ liệu), là chiều ngược lại. Hai thứ này khác nhau y như P(A | B) khác P(B | A) ở bài Bayes (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-7-bayes-di-sau">bài 2.7</a>); muốn đảo chiều phải biết xác suất tiên nghiệm của H₀, mà kiểm định z không dùng thông tin đó.</p>
<table>
<thead><tr><th>Câu nói về "P = 0.03"</th><th>Đúng hay sai</th></tr></thead>
<tbody>
<tr><td>"Xác suất H₀ đúng là 3%."</td><td>SAI. P không phải xác suất của giả thuyết.</td></tr>
<tr><td>"Xác suất H₁ đúng là 97%."</td><td>SAI, cùng lỗi.</td></tr>
<tr><td>"Nếu H₀ đúng, xác suất thấy z₀ cực đoan ít nhất như thế này là 3%."</td><td>ĐÚNG. Đây là định nghĩa.</td></tr>
<tr><td>"Có 97% khả năng kết quả này lặp lại nếu làm thí nghiệm lại."</td><td>SAI. P không đo độ lặp lại.</td></tr>
<tr><td>"P nhỏ nên hiệu ứng lớn và quan trọng."</td><td>SAI. P nhỏ có thể chỉ vì n rất lớn (xem ★ cuối bài).</td></tr>
</tbody>
</table>
<p>Chương trình 06 cho bạn THẤY điều này bằng mô phỏng với một kịch bản đặt ra làm ví dụ: trong 10000 lần thay đổi code, 90% không làm chậm hệ thống (H₀ đúng) và 10% làm chậm thật. Ngay cả khi mỗi lần dùng α = 0.05, trong các lần P &lt; 0.05 thì có hơn 30% lần H₀ vẫn đúng (báo động giả), xa con số 5%. Lý do: có rất nhiều lần H₀ đúng, và 5% của nhiều vẫn là nhiều. Kết quả này phụ thuộc kịch bản đã giả định, nhưng bài học chung: xác suất H₀ đúng sau khi thấy P &lt; α phụ thuộc vào việc H₀ vốn dĩ có đúng nhiều hay không, và P-value không biết điều đó.</p>
<p>Khi H₀ đúng thì P-value rải đều trong [0, 1] (đây cũng là bảng cuối của chương trình 06): mỗi khoảng 0.1 chứa khoảng 10% số lần. Vì vậy "P &lt; 0.05" xảy ra đúng 5% số lần khi H₀ đúng: đó chính là sai lầm loại I, α.</p>
<p><strong>Góc sự cố thật.</strong> Năm 2016, Hội Thống kê Mỹ (American Statistical Association, ASA) công bố một tuyên bố chính thức về ý nghĩa thống kê và P-value, nhấn mạnh trong các nguyên tắc rằng P-value không đo xác suất giả thuyết nghiên cứu là đúng, và rằng kết luận khoa học không nên chỉ dựa vào việc P có vượt một ngưỡng như 0.05 hay không. Muốn đào sâu: khoá Thống kê &amp; Khoa học dữ liệu bài <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-2-p-value-dung-sai">5.2 (p-value là gì và không là gì)</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đọc "P = 0.03" thành "H₀ đúng với xác suất 3%".</strong> Trong đề trắc nghiệm, phương án nhiễu hấp dẫn nhất thường chính là câu này. Hãy tìm phương án có chữ "if H₀ is true" hoặc "assuming H₀": phương án đúng luôn nói về dữ liệu trong thế giới H₀, không nói về xác suất của H₀.</p></div>
<pre><code class="language-python">import random
from statistics import NormalDist

Z = NormalDist()
random.seed(291)
mu0, sigma, n, alpha = 200, 40, 16, 0.05
se = sigma / n ** 0.5

# Giả định VÍ DỤ: trong 10000 thay đổi code, 90% KHÔNG làm chậm (μ = 200), 10% làm chậm thật (μ = 230)
N = 10000
h0_dung_va_p_nho = 0     # H0 đúng mà P &lt; α  (báo động giả)
h0_sai_va_p_nho = 0      # H0 sai và P &lt; α   (phát hiện đúng)
tong_h0_dung = 0
tong_h0_sai = 0
for _ in range(N):
    that_cham = random.random() &lt; 0.10
    mu = 230 if that_cham else 200
    xbar = random.gauss(mu, se)
    p = 1 - Z.cdf((xbar - mu0) / se)
    if that_cham:
        tong_h0_sai += 1
        h0_sai_va_p_nho += p &lt; alpha
    else:
        tong_h0_dung += 1
        h0_dung_va_p_nho += p &lt; alpha

print("Số lần H0 đúng:", tong_h0_dung, "| số lần H0 sai:", tong_h0_sai)
print("Trong H0 đúng, tỉ lệ P &lt; 0.05 =", round(h0_dung_va_p_nho / tong_h0_dung, 4), "(≈ α)")
print("Trong H0 sai, tỉ lệ P &lt; 0.05 (lực) =", round(h0_sai_va_p_nho / tong_h0_sai, 4))
tong_p_nho = h0_dung_va_p_nho + h0_sai_va_p_nho
print("Số lần P &lt; 0.05:", tong_p_nho)
print("Trong các lần P &lt; 0.05, tỉ lệ H0 vẫn ĐÚNG =", round(h0_dung_va_p_nho / tong_p_nho, 4))
print("=&gt; P &lt; 0.05 KHÔNG có nghĩa là xác suất H0 đúng &lt; 0.05")

# Khi H0 đúng, P-value rải đều trong [0, 1]
random.seed(7)
dem = [0] * 10
for _ in range(20000):
    xbar = random.gauss(mu0, se)
    p = 1 - Z.cdf((xbar - mu0) / se)
    dem[min(int(p * 10), 9)] += 1
print("Khi H0 đúng, P-value rơi vào 10 khoảng bằng nhau:")
for i, c in enumerate(dem):
    print(round(i / 10, 1), "-", round((i + 1) / 10, 1), ":", c)</code></pre>
<div class="out">Số lần H0 đúng: 8986 | số lần H0 sai: 1014
Trong H0 đúng, tỉ lệ P &lt; 0.05 = 0.0485 (≈ α)
Trong H0 sai, tỉ lệ P &lt; 0.05 (lực) = 0.9231
Số lần P &lt; 0.05: 1372
Trong các lần P &lt; 0.05, tỉ lệ H0 vẫn ĐÚNG = 0.3178
=&gt; P &lt; 0.05 KHÔNG có nghĩa là xác suất H0 đúng &lt; 0.05
Khi H0 đúng, P-value rơi vào 10 khoảng bằng nhau:
0.0 - 0.1 : 2011
0.1 - 0.2 : 2018
0.2 - 0.3 : 1979
0.3 - 0.4 : 2008
0.4 - 0.5 : 2010
0.5 - 0.6 : 2023
0.6 - 0.7 : 2027
0.7 - 0.8 : 1997
0.8 - 0.9 : 1941
0.9 - 1.0 : 1986</div>

<h3>6. Khoảng tin cậy và kiểm định hai phía là hai mặt của một đồng xu</h3>
<p>Ở bài 7.3 bạn có khoảng tin cậy 100(1 − α)% cho μ khi biết σ: x̄ ± z<sub>α/2</sub>·σ/√n. Hãy nhìn luật bác bỏ hai phía: bác bỏ H₀ khi |x̄ − μ₀|/(σ/√n) &gt; z<sub>α/2</sub>, tức khi |x̄ − μ₀| &gt; z<sub>α/2</sub>·σ/√n. Đẳng thức này nói đúng một điều: μ₀ nằm xa x̄ hơn nửa độ rộng của khoảng, tức <strong>μ₀ nằm ngoài khoảng tin cậy</strong>.</p>
<div class="formula"><span class="lbl">Khoảng tin cậy ↔ kiểm định hai phía</span>Bác bỏ H₀: μ = μ₀ ở mức α (hai phía) ⇔ μ₀ nằm NGOÀI khoảng tin cậy 100(1 − α)% cho μ<br>Khoảng tin cậy: x̄ ± z<sub>α/2</sub> · σ/√n</div>
<ul>
<li><strong>Cùng α:</strong> khoảng tin cậy 95% đi với kiểm định hai phía α = 0.05; khoảng 99% đi với α = 0.01.</li>
<li><strong>Khoảng tin cậy = tập hợp mọi μ₀ mà kiểm định hai phía KHÔNG bác bỏ.</strong> Thử bao nhiêu μ₀ cũng được; chương trình 07 làm đúng việc đó với x̄ = 49.3.</li>
<li><strong>Chỉ hai phía.</strong> Kiểm định một phía tương ứng với cận tin cậy một phía (bài 7.2), không phải khoảng hai phía.</li>
</ul>
<p><strong>Trực giác.</strong> Khoảng tin cậy là "những giá trị μ mà dữ liệu coi là chấp nhận được". Kiểm định hỏi: "μ₀ có nằm trong số những giá trị chấp nhận được không?" Hai câu hỏi là một. Khoảng tin cậy còn cho thêm thông tin về độ lớn của μ, nên nhiều người dùng nó thay vì chỉ nhìn "bác bỏ / không bác bỏ".</p>
<p><strong>Nếu… thì sao?</strong> Nếu giá trị H₀ nằm sát mép khoảng thì P-value sẽ sát α (ví dụ μ₀ = 50.1 và x̄ = 49.3 cho z₀ = −2.0, P = 0.0455: ngay ngoài mép). Nếu đổi sang khoảng 99% (rộng hơn) thì μ₀ dễ lọt vào trong hơn, tức khó bác bỏ hơn, đúng với α giảm từ 0.05 xuống 0.01.</p>
<pre><code class="language-python">import random
from statistics import NormalDist

Z = NormalDist()
random.seed(8)
mu0, sigma, n, alpha = 50.0, 2.0, 25, 0.05
se = sigma / n ** 0.5
zh = Z.inv_cdf(1 - alpha / 2)

khac = 0
bac_bo = 0
N = 20000
for _ in range(N):
    xbar = random.gauss(random.choice([50.0, 50.4, 51.0]), se)
    lo, hi = xbar - zh * se, xbar + zh * se
    bac_bo_kd = abs((xbar - mu0) / se) &gt; zh
    ngoai_kd = not (lo &lt;= mu0 &lt;= hi)
    khac += bac_bo_kd != ngoai_kd
    bac_bo += bac_bo_kd
print("Số mẫu:", N, "| số lần bác bỏ H0:", bac_bo)
print("Số lần 'bác bỏ' khác 'μ0 nằm ngoài KTC 95%':", khac)

# Một mẫu cụ thể: thử nhiều μ0 khác nhau với x̄ = 49.3
xbar = 49.3
lo, hi = xbar - zh * se, xbar + zh * se
print("KTC 95% quanh x̄ = 49.3:", round(lo, 3), "đến", round(hi, 3))
for m0 in [48.0, 48.5, 49.0, 50.0, 50.1, 51.0]:
    z0 = (xbar - m0) / se
    p = 2 * (1 - Z.cdf(abs(z0)))
    print("μ0 =", m0, "| z0 =", round(z0, 3), "| P =", round(p, 4),
          "| bác bỏ ở 0.05 ?", p &lt; alpha, "| μ0 trong KTC ?", lo &lt;= m0 &lt;= hi)</code></pre>
<div class="out">Số mẫu: 20000 | số lần bác bỏ H0: 6163
Số lần 'bác bỏ' khác 'μ0 nằm ngoài KTC 95%': 0
KTC 95% quanh x̄ = 49.3: 48.516 đến 50.084
μ0 = 48.0 | z0 = 3.25 | P = 0.0012 | bác bỏ ở 0.05 ? True | μ0 trong KTC ? False
μ0 = 48.5 | z0 = 2.0 | P = 0.0455 | bác bỏ ở 0.05 ? True | μ0 trong KTC ? False
μ0 = 49.0 | z0 = 0.75 | P = 0.4533 | bác bỏ ở 0.05 ? False | μ0 trong KTC ? True
μ0 = 50.0 | z0 = -1.75 | P = 0.0801 | bác bỏ ở 0.05 ? False | μ0 trong KTC ? True
μ0 = 50.1 | z0 = -2.0 | P = 0.0455 | bác bỏ ở 0.05 ? True | μ0 trong KTC ? False
μ0 = 51.0 | z0 = -4.25 | P = 0.0 | bác bỏ ở 0.05 ? True | μ0 trong KTC ? False</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng khoảng hai phía để kết luận kiểm định một phía.</strong> Khoảng tin cậy 95% hai phía tương ứng α = 0.05 hai phía (mỗi đuôi 0.025), không phải α = 0.05 một phía. Nếu đề là H₁: μ &gt; μ₀, hãy dùng cận dưới một phía x̄ − z<sub>α</sub>σ/√n (bài 7.2) hoặc làm z₀ trực tiếp.</p></div>

<h3>7. Cỡ mẫu để đạt β cho trước (giới thiệu)</h3>
<p>Bài 8.2 cho n rồi tính β. Thực tế ngược lại: bạn muốn "nếu μ lệch khỏi μ₀ một lượng δ thì kiểm định phải phát hiện được với xác suất 1 − β" và hỏi cần bao nhiêu quan sát. Công thức suy ra được từ cái bạn đã biết, nên ta dựng nó (kiểm định phía phải, H₁: μ &gt; μ₀, δ &gt; 0):</p>
<ol>
<li>Ngưỡng bác bỏ của x̄ là c = μ₀ + z<sub>α</sub>·σ/√n (bài 8.2).</li>
<li>Khi μ thật = μ₀ + δ, ta muốn P(x̄ ≤ c) = β, tức c nằm dưới μ một khoảng z<sub>β</sub> bước chân: c = μ₀ + δ − z<sub>β</sub>·σ/√n.</li>
<li>Cho hai biểu thức của c bằng nhau: z<sub>α</sub>·σ/√n = δ − z<sub>β</sub>·σ/√n, suy ra (z<sub>α</sub> + z<sub>β</sub>)·σ/√n = δ.</li>
<li>Giải theo n: √n = (z<sub>α</sub> + z<sub>β</sub>)·σ/δ, bình phương hai vế.</li>
</ol>
<div class="formula"><span class="lbl">Cỡ mẫu cho một phía (Montgomery, mục 9.2)</span>n = (z<sub>α</sub> + z<sub>β</sub>)² · σ² / δ²<br>Hai phía (xấp xỉ): n ≈ (z<sub>α/2</sub> + z<sub>β</sub>)² · σ² / δ²<br>Luôn LÀM TRÒN LÊN thành số nguyên</div>
<ul>
<li><strong>z<sub>β</sub>:</strong> điểm có diện tích đuôi phải β (β = 0.10 ⇒ z<sub>β</sub> = 1.28; β = 0.05 ⇒ 1.645).</li>
<li><strong>δ = |μ − μ₀|:</strong> lệch nhỏ nhất bạn còn quan tâm phát hiện (đề cho).</li>
<li><strong>Hai phía "xấp xỉ":</strong> vì bỏ qua đuôi rất nhỏ còn lại ở phía kia; sai khác không đáng kể ở các δ thực tế. Đề thi dùng công thức này.</li>
</ul>
<p><strong>Nếu… thì sao?</strong> n tỉ lệ với σ² và 1/δ²: muốn phát hiện lệch NHỎ HƠN một nửa thì cần n gấp <strong>4</strong> (chương trình 04: từ 61 lên 244); dữ liệu nhiễu gấp đôi (σ gấp đôi) cũng cần n gấp 4; đòi lực cao hơn (β nhỏ hơn) thì z<sub>β</sub> lớn lên, n tăng. Ví dụ tính tay ở mục "✍" và dạng câu 5 ở góc thi. Muốn học sâu hơn về lực và cỡ mẫu: khoá Thống kê &amp; Khoa học dữ liệu bài <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-4-luc-co-mau">5.4</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — làm tròn xuống cỡ mẫu.</strong> n = 76.97 thì phải lấy 77, không phải 76. Lấy 76 thì β nhỉnh hơn mục tiêu (0.0522 so với 0.05). Cỡ mẫu luôn làm tròn LÊN.</p></div>

<h3>8. Cây quyết định: từ câu chữ tới kết luận</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Hỏi 1</span><span class="lz-t">σ có biết không?</span><span class="lz-d">Biết (hoặc đề cho "σ = …") ⇒ bài này, dùng z. Chỉ có s ⇒ bài 8.4 (t). Bài toán về tỷ lệ ⇒ bài 8.5.</span></div>
<div class="lz-step"><span class="lz-k">Hỏi 2</span><span class="lz-t">H₁ là phía nào?</span><span class="lz-d">"differs/changed" ⇒ ≠ (hai phía); "exceeds/more" ⇒ &gt;; "less/fewer" ⇒ &lt;.</span></div>
<div class="lz-step"><span class="lz-k">Hỏi 3</span><span class="lz-t">Đề hỏi gì?</span><span class="lz-d">z₀ ⇒ một phép tính; critical value ⇒ z<sub>α</sub> hoặc z<sub>α/2</sub>; P-value ⇒ diện tích đuôi (hai phía nhân 2); "n cần thiết" ⇒ công thức mục 7.</span></div>
<div class="lz-step"><span class="lz-k">Hỏi 4</span><span class="lz-t">Kết luận</span><span class="lz-d">Bác bỏ khi z₀ vượt vạch HOẶC P ≤ α. Viết thành lời trong ngữ cảnh; "fail to reject" chứ không "accept".</span></div>
</div>

<h3>✍ Ví dụ tính tay</h3>
<p>Bối cảnh chung (số giả định, dùng làm ví dụ): endpoint của cuongthai.com cam kết thời gian phản hồi trung bình 200 ms; σ = 40 ms đã biết từ nhiều tháng log; mỗi lần kiểm tra đo n = 16 request.</p>

<p><strong>Ví dụ 1 — một phía phải, so hai cách.</strong> Đề: "Nghi ngờ endpoint chậm hơn cam kết 200 ms. Đo 16 request được x̄ = 212 ms. Với α = 0.05, có đủ bằng chứng để kết luận endpoint chậm hơn cam kết không? Dùng cả giá trị tới hạn và P-value."</p>
<p><em>Nhận diện:</em> "slower than" (chậm hơn = lớn hơn) ⇒ H₁ phía phải; "σ = 40 known" ⇒ dùng z; "sufficient evidence" ⇒ hỏi có bác bỏ H₀ không.</p>
<ol>
<li>Bước 1–3: μ = thời gian phản hồi trung bình (ms). H₀: μ = 200; H₁: μ &gt; 200. Bước 4: α = 0.05.</li>
<li>Sai số chuẩn: σ/√n = 40/√16 = 40/4 = 10.</li>
<li>z₀ = (212 − 200)/10 = 12/10 = <strong>1.2</strong>.</li>
<li>Cách 1: z<sub>0.05</sub> = 1.645. Vì 1.2 &lt; 1.645 nên không bác bỏ.</li>
<li>Cách 2: P = 1 − Φ(1.2) = 1 − 0.8849 = <strong>0.1151</strong>. Vì 0.1151 &gt; 0.05 nên không bác bỏ.</li>
<li>Ngưỡng theo x̄: bác bỏ nếu x̄ &gt; 200 + 1.645 × 10 = 216.45 (212 chưa tới).</li>
</ol>
<p><strong>Kết luận:</strong> chưa đủ bằng chứng để nói endpoint chậm hơn 200 ms (fail to reject H₀). Lệch 12 ms chỉ bằng 1.2 bước chân. Hai cách cùng kết luận. Kiểm bằng Python (cuối chương trình có bảng nhiều x̄ khác để thấy ngưỡng nằm giữa 216 và 217):</p>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
# Bảy bước Montgomery cho: H0: μ = 200, H1: μ &gt; 200
mu0, sigma, n, alpha = 200, 40, 16, 0.05
xbar = 212
se = sigma / n ** 0.5
z0 = (xbar - mu0) / se
print("sai số chuẩn σ/√n =", se)
print("z0 = (x̄ - μ0)/(σ/√n) =", round(z0, 4))

# Cách 1: giá trị tới hạn
z_alpha = Z.inv_cdf(1 - alpha)
print("z_0.05 =", round(z_alpha, 4))
print("Cách 1: z0 &gt; z_0.05 ?", z0 &gt; z_alpha)

# Cách 2: P-value (phía phải) = 1 - Φ(z0)
p = 1 - Z.cdf(z0)
print("P-value = 1 - Φ(z0) =", round(p, 4))
print("Cách 2: P-value &lt; α ?", p &lt; alpha)

# Đổi x̄ để thấy hai cách luôn cùng kết luận
print("x̄ | z0 | P-value | cách 1 | cách 2")
for xb in [200, 205, 212, 216, 217, 220, 225]:
    z = (xb - mu0) / se
    pv = 1 - Z.cdf(z)
    print(xb, "|", round(z, 2), "|", round(pv, 4), "|",
          "bác bỏ" if z &gt; z_alpha else "không", "|",
          "bác bỏ" if pv &lt; alpha else "không")</code></pre>
<div class="out">sai số chuẩn σ/√n = 10.0
z0 = (x̄ - μ0)/(σ/√n) = 1.2
z_0.05 = 1.6449
Cách 1: z0 &gt; z_0.05 ? False
P-value = 1 - Φ(z0) = 0.1151
Cách 2: P-value &lt; α ? False
x̄ | z0 | P-value | cách 1 | cách 2
200 | 0.0 | 0.5 | không | không
205 | 0.5 | 0.3085 | không | không
212 | 1.2 | 0.1151 | không | không
216 | 1.6 | 0.0548 | không | không
217 | 1.7 | 0.0446 | bác bỏ | bác bỏ
220 | 2.0 | 0.0228 | bác bỏ | bác bỏ
225 | 2.5 | 0.0062 | bác bỏ | bác bỏ</div>
<p>Tính tay dùng z<sub>0.05</sub> = 1.645, Python dùng 1.6449; kết luận không đổi. Dòng x̄ = 216 có z₀ = 1.6 và P = 0.0548 (chưa bác bỏ), x̄ = 217 có z₀ = 1.7 và P = 0.0446 (bác bỏ): đúng với ngưỡng 216.45.</p>

<p><strong>Ví dụ 2 — hai phía, và cái giá của việc quên nhân 2.</strong> Đề: "Máy rót nước đóng chai được chỉnh để rót trung bình 50.0 ml; độ lệch chuẩn của máy đã biết σ = 2.0 ml. Lấy 25 chai được x̄ = 49.3 ml. Với α = 0.05, máy có rót khác 50.0 ml không? Tính z₀, P-value, kết luận, và kiểm lại bằng khoảng tin cậy 95%."</p>
<p><em>Nhận diện:</em> "differ from 50.0" ⇒ hai phía; σ biết ⇒ z.</p>
<ol>
<li>H₀: μ = 50.0; H₁: μ ≠ 50.0; α = 0.05.</li>
<li>σ/√n = 2.0/√25 = 2.0/5 = 0.4.</li>
<li>z₀ = (49.3 − 50.0)/0.4 = −0.7/0.4 = <strong>−1.75</strong>.</li>
<li>Cách 1: z<sub>0.025</sub> = 1.96; |z₀| = 1.75 &lt; 1.96 ⇒ không bác bỏ.</li>
<li>Cách 2: một đuôi = 1 − Φ(1.75) = 1 − 0.9599 = 0.0401; hai phía P = 2 × 0.0401 = <strong>0.0802</strong> (bảng). Vì 0.0802 &gt; 0.05 ⇒ không bác bỏ.</li>
<li>Khoảng tin cậy 95%: 49.3 ± 1.96 × 0.4 = 49.3 ± 0.784 = (48.516, 50.084). Giá trị 50.0 nằm trong ⇒ không bác bỏ, khớp mục 6.</li>
</ol>
<p><strong>Kết luận:</strong> chưa đủ bằng chứng để nói máy rót lệch khỏi 50.0 ml. Python cho P = 0.0801; tính tay 0.0802: <em>lệch do làm tròn khi tra bảng</em> (Φ(1.75) = 0.95994 nên một đuôi 0.04006; nhân đôi 0.08011). Đề thi chọn phương án gần nhất, kết luận không đổi.</p>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
# Máy rót: H0: μ = 50.0, H1: μ ≠ 50.0 (hai phía), σ = 2.0, n = 25, x̄ = 49.3, α = 0.05
mu0, sigma, n, alpha, xbar = 50.0, 2.0, 25, 0.05, 49.3
se = sigma / n ** 0.5
z0 = (xbar - mu0) / se
print("σ/√n =", se)
print("z0 =", round(z0, 4))

z_half = Z.inv_cdf(1 - alpha / 2)
print("z_0.025 =", round(z_half, 4))
print("Cách 1: |z0| &gt; z_0.025 ?", abs(z0) &gt; z_half)

p_mot_dau_duoi = 1 - Z.cdf(abs(z0))
p_hai_phia = 2 * p_mot_dau_duoi
print("Diện tích MỘT đuôi =", round(p_mot_dau_duoi, 4))
print("P-value hai phía = 2 × một đuôi =", round(p_hai_phia, 4))
print("Cách 2: P-value &lt; α ?", p_hai_phia &lt; alpha)

print("BẪY quên nhân 2: P = 0.0401 &lt; 0.05 sẽ bác bỏ SAI")
print("Nếu H1 là μ &lt; 50 (một phía trái): P =", round(Z.cdf(z0), 4), "&lt; 0.05 ?", Z.cdf(z0) &lt; alpha)

# Khoảng tin cậy 95% cho μ
lo, hi = xbar - z_half * se, xbar + z_half * se
print("KTC 95%: (", round(lo, 3), ",", round(hi, 3), ")")
print("μ0 = 50.0 nằm trong khoảng ?", lo &lt;= mu0 &lt;= hi)</code></pre>
<div class="out">σ/√n = 0.4
z0 = -1.75
z_0.025 = 1.96
Cách 1: |z0| &gt; z_0.025 ? False
Diện tích MỘT đuôi = 0.0401
P-value hai phía = 2 × một đuôi = 0.0801
Cách 2: P-value &lt; α ? False
BẪY quên nhân 2: P = 0.0401 &lt; 0.05 sẽ bác bỏ SAI
Nếu H1 là μ &lt; 50 (một phía trái): P = 0.0401 &lt; 0.05 ? True
KTC 95%: ( 48.516 , 50.084 )
μ0 = 50.0 nằm trong khoảng ? True</div>
<p>Hai dòng cuối cho thấy sức nặng của câu chữ: nếu đề là "máy rót ÍT HƠN 50.0 ml" (H₁: μ &lt; 50) thì P = 0.0401 &lt; 0.05 ⇒ BÁC BỎ. Cùng số liệu, đổi câu chữ H₁ thì đổi kết luận, vì kiểm định một phía "dồn" toàn bộ α vào một đuôi nên dễ bác bỏ hơn. Chính vì vậy phía của H₁ phải chọn từ câu chữ TRƯỚC khi nhìn x̄.</p>

<p><strong>Ví dụ 3 — phía trái, "at least", đổi α.</strong> Đề: "Nhà sản xuất khẳng định tuổi thọ trung bình của pin là ít nhất 1000 giờ (at least 1000 hours); độ lệch chuẩn đã biết σ = 50 giờ. Thử 36 pin được x̄ = 985 giờ. (a) Tính z₀ và P-value. (b) Kết luận ở α = 0.10, 0.05 và 0.01."</p>
<p><em>Nhận diện:</em> "at least" là lời cam kết ≥; ta đi kiểm tra cam kết có bị phá không ⇒ H₀: μ = 1000, H₁: μ &lt; 1000 (phía trái) (xem bảng từ khoá bài 8.2).</p>
<ol>
<li>σ/√n = 50/√36 = 50/6 ≈ 8.3333.</li>
<li>z₀ = (985 − 1000)/8.3333 = −15/8.3333 = <strong>−1.8</strong>.</li>
<li>P (phía trái) = Φ(−1.8) = <strong>0.0359</strong>.</li>
<li>α = 0.10: vạch −1.282; −1.8 &lt; −1.282 ⇒ bác bỏ (cũng P = 0.0359 &lt; 0.10).</li>
<li>α = 0.05: vạch −1.645; −1.8 &lt; −1.645 ⇒ bác bỏ (0.0359 &lt; 0.05).</li>
<li>α = 0.01: vạch −2.326; −1.8 &gt; −2.326 ⇒ KHÔNG bác bỏ (0.0359 &gt; 0.01).</li>
<li>Ngưỡng theo x̄ ở α = 0.05: bác bỏ nếu x̄ &lt; 1000 − 1.645 × 8.3333 = 986.29.</li>
</ol>
<p><strong>Kết luận:</strong> bằng chứng chống lại lời cam kết đủ mạnh ở mức 0.10 và 0.05 nhưng không đủ ở mức 0.01. P-value cho bạn thấy điều này trong một con số: 0.0359 là mức α nhỏ nhất mà tại đó ta vẫn bác bỏ. Ở "mức 0.01" ta cần bằng chứng mạnh hơn nữa.</p>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
# Pin: "tuổi thọ trung bình ít nhất 1000 giờ" -&gt; H0: μ = 1000, H1: μ &lt; 1000
mu0, sigma, n, xbar = 1000, 50, 36, 985
se = sigma / n ** 0.5
z0 = (xbar - mu0) / se
print("σ/√n =", round(se, 4))
print("z0 =", round(z0, 4))
p = Z.cdf(z0)  # phía trái: P(Z &lt;= z0)
print("P-value (phía trái) = Φ(z0) =", round(p, 4))
for alpha in [0.10, 0.05, 0.01]:
    zc = -Z.inv_cdf(1 - alpha)
    print("α =", alpha, "| giá trị tới hạn -z_α =", round(zc, 4),
          "| z0 &lt; -z_α ?", z0 &lt; zc, "| P &lt; α ?", p &lt; alpha)
# Giá trị x̄ tới hạn ở α = 0.05
c = mu0 - Z.inv_cdf(0.95) * se
print("Ở α = 0.05 bác bỏ nếu x̄ &lt;", round(c, 2))</code></pre>
<div class="out">σ/√n = 8.3333
z0 = -1.8
P-value (phía trái) = Φ(z0) = 0.0359
α = 0.1 | giá trị tới hạn -z_α = -1.2816 | z0 &lt; -z_α ? True | P &lt; α ? True
α = 0.05 | giá trị tới hạn -z_α = -1.6449 | z0 &lt; -z_α ? True | P &lt; α ? True
α = 0.01 | giá trị tới hạn -z_α = -2.3263 | z0 &lt; -z_α ? False | P &lt; α ? False
Ở α = 0.05 bác bỏ nếu x̄ &lt; 986.29</div>

<p><strong>Ví dụ 4 — cỡ mẫu cho β cho trước (mức đề FE).</strong> Đề: "Cùng bài kiểm định của Ví dụ 1 (H₀: μ = 200, H₁: μ &gt; 200, σ = 40, α = 0.05). Nếu thật sự μ = 215 ms thì ta muốn kiểm định phát hiện được với xác suất ít nhất 0.90. Cần cỡ mẫu tối thiểu bao nhiêu?"</p>
<p><em>Nhận diện:</em> "detect with probability 0.90" ⇒ lực 0.90 ⇒ β = 0.10; hỏi "sample size" ⇒ công thức mục 7, một phía.</p>
<ol>
<li>δ = 215 − 200 = 15. z<sub>α</sub> = z<sub>0.05</sub> = 1.645; z<sub>β</sub> = z<sub>0.10</sub> = 1.28 (1.2816).</li>
<li>n = (1.645 + 1.28)² × 40² / 15² = (2.925)² × 1600 / 225 = 8.5556 × 7.1111.</li>
<li>n ≈ 60.84 (tính tay với 1.28); Python với z chính xác cho 60.8985. Làm tròn LÊN: <strong>n = 61</strong>.</li>
<li>Kiểm lại: n = 61 ⇒ β = Φ(1.6449 − 15 × √61/40) = 0.0996 (lực 0.9004); n = 60 ⇒ β = 0.1039 (chưa đạt).</li>
</ol>
<p><strong>Kết luận:</strong> cần ít nhất 61 request để phát hiện chậm 15 ms với xác suất 0.90. Hai dòng cuối cho thấy hiệu ứng của "làm tròn lên": n = 60 vẫn thiếu một chút. Nếu muốn phát hiện lệch chỉ 7.5 ms thì cần 244 (gấp 4).</p>
<pre><code class="language-python">from statistics import NormalDist
from math import ceil

Z = NormalDist()
# H0: μ = 200, H1: μ &gt; 200, σ = 40, α = 0.05, muốn lực 0.90 khi μ thật = 215
mu0, mu1, sigma, alpha, beta = 200, 215, 40, 0.05, 0.10
delta = mu1 - mu0
za, zb = Z.inv_cdf(1 - alpha), Z.inv_cdf(1 - beta)
print("δ = μ - μ0 =", delta)
print("z_α =", round(za, 4), "| z_β =", round(zb, 4))
n_tho = (za + zb) ** 2 * sigma ** 2 / delta ** 2
print("n = (z_α + z_β)² σ² / δ² =", round(n_tho, 4))
n = ceil(n_tho)
print("Làm tròn LÊN: n =", n)

def beta_tai(n):
    return Z.cdf(za - delta * n ** 0.5 / sigma)

print("n = 60: β =", round(beta_tai(60), 4), "| lực =", round(1 - beta_tai(60), 4))
print("n = 61: β =", round(beta_tai(61), 4), "| lực =", round(1 - beta_tai(61), 4))

# Nếu hai phía (xấp xỉ Montgomery): thay z_α bằng z_{α/2}
zh = Z.inv_cdf(1 - alpha / 2)
n2 = (zh + zb) ** 2 * sigma ** 2 / delta ** 2
print("Hai phía: n = (z_α/2 + z_β)² σ² / δ² =", round(n2, 4), "-&gt; n =", ceil(n2))
# Cần phát hiện lệch nhỏ hơn: δ = 7.5 thì n gấp 4
n3 = (za + zb) ** 2 * sigma ** 2 / 7.5 ** 2
print("Giảm δ một nửa (7.5): n =", round(n3, 4), "-&gt; n =", ceil(n3))</code></pre>
<div class="out">δ = μ - μ0 = 15
z_α = 1.6449 | z_β = 1.2816
n = (z_α + z_β)² σ² / δ² = 60.8985
Làm tròn LÊN: n = 61
n = 60: β = 0.1039 | lực = 0.8961
n = 61: β = 0.0996 | lực = 0.9004
Hai phía: n = (z_α/2 + z_β)² σ² / δ² = 74.7195 -&gt; n = 75
Giảm δ một nửa (7.5): n = 243.5939 -&gt; n = 244</div>
<p>Hai phía với cùng số liệu thì dùng z<sub>0.025</sub> = 1.96 thay cho 1.645, ra n = 74.72 ⇒ 75: kiểm định hai phía luôn tốn mẫu hơn một chút vì mỗi đuôi chỉ giữ α/2.</p>

<h3>🐍 Kiểm bằng Python</h3>
<p>Lưu mỗi chương trình thành một tệp rồi chạy: <code>python3 ten.py</code> (Mac) hoặc <code>py ten.py</code> (Windows); chỉ cần Python 3, không cài thêm gì. Hai chương trình ở mục 5 và 6 (06 và 07) đã cho bạn thấy P-value và khoảng tin cậy "sống" thế nào. Chương trình dưới đây thử hai cách quyết định trên 20000 mẫu ngẫu nhiên cho cả ba loại H₁, chỉ đếm số lần hai cách KHÁC kết luận (lý thuyết: 0). Lệnh <code>random.seed(2026)</code> cố định để kết quả lặp lại được.</p>
<pre><code class="language-python">import random
from statistics import NormalDist

Z = NormalDist()
random.seed(2026)
mu0, sigma, n, alpha = 200, 40, 16, 0.05
se = sigma / n ** 0.5
za, zh = Z.inv_cdf(1 - alpha), Z.inv_cdf(1 - alpha / 2)

lech = {"phải": 0, "trái": 0, "hai phía": 0}
bac_bo = {"phải": 0, "trái": 0, "hai phía": 0}
N = 20000
for _ in range(N):
    xbar = random.gauss(random.choice([200, 210, 220]), se)  # μ thật lúc thế này lúc thế khác
    z0 = (xbar - mu0) / se
    # phải
    c1, c2 = z0 &gt; za, (1 - Z.cdf(z0)) &lt; alpha
    lech["phải"] += c1 != c2; bac_bo["phải"] += c1
    # trái
    c1, c2 = z0 &lt; -za, Z.cdf(z0) &lt; alpha
    lech["trái"] += c1 != c2; bac_bo["trái"] += c1
    # hai phía
    c1, c2 = abs(z0) &gt; zh, 2 * (1 - Z.cdf(abs(z0))) &lt; alpha
    lech["hai phía"] += c1 != c2; bac_bo["hai phía"] += c1

print("Số mẫu thử:", N)
for k in lech:
    print(k, "| số lần bác bỏ:", bac_bo[k], "| số lần HAI CÁCH KHÁC KẾT LUẬN:", lech[k])</code></pre>
<div class="out">Số mẫu thử: 20000
phải | số lần bác bỏ: 6267 | số lần HAI CÁCH KHÁC KẾT LUẬN: 0
trái | số lần bác bỏ: 346 | số lần HAI CÁCH KHÁC KẾT LUẬN: 0
hai phía | số lần bác bỏ: 4867 | số lần HAI CÁCH KHÁC KẾT LUẬN: 0</div>
<p>Số lần bác bỏ khác nhau giữa ba loại (vì μ thật được đặt lúc 200, 210, 220 và mỗi loại H₁ nhìn một hướng) nhưng cột cuối luôn là 0. Phía trái ít bác bỏ nhất vì mọi μ thật đều ≥ 200: ở đó chỉ có báo động giả.</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p><strong>(a) Các dạng câu của phần này trong PT/FE</strong> (rút từ các đề gần nhất, số liệu thay đổi mỗi đề):</p>
<ul>
<li><strong>Tính P-value cho kiểm định μ khi biết σ</strong> (một phía). Đề cho H₀, H₁, σ, n, x̄ và thường gợi ý giá trị Φ cần dùng. Phương án nhiễu là diện tích đuôi sai (lấy 1 − P, nhân 2, hoặc lấy z₀ làm đáp số). Có đề cho x̄ nằm NGƯỢC hướng H₁ nên P lớn hơn 0.5.</li>
<li><strong>Phát biểu về giá trị tới hạn:</strong> câu khái niệm dạng "which statement is true about the critical value?" Đáp án đúng: critical value là điểm cắt mà vượt qua thì bác bỏ H₀; nó phụ thuộc α và số phía (một phía khác hai phía).</li>
<li><strong>Đặt H₀/H₁ rồi tính z₀ / thống kê kiểm định và kết luận</strong> (dạng tình huống có số: "can we reject H₀ at the 0.05 level?"). Phương án nhiễu: đúng giá trị nhưng sai dấu z₀, hoặc đúng z₀ nhưng sai kết luận.</li>
<li><strong>Liên hệ đề hai mẫu, tỷ lệ</strong> dùng cùng khung (bài 8.5 và chương 9).</li>
</ul>
<p><strong>(b) Sáu câu trắc nghiệm kiểu đề thật</strong> (số do bài đặt; mọi đáp số kiểm bằng chương trình 09):</p>
<p><strong>Câu 1.</strong> Test H₀: μ = 120 against H₁: μ &gt; 120 with σ = 15 known. A sample of n = 25 gives x̄ = 116.4. The P-value is closest to: (A) −1.2 &nbsp; (B) 0.1151 &nbsp; (C) 0.8849 &nbsp; (D) 0.2301.</p>
<p><em>Đáp án: C.</em> z₀ = (116.4 − 120)/(15/5) = −3.6/3 = −1.2; phía phải nên P = 1 − Φ(−1.2) = Φ(1.2) = 0.8849. <em>Vì sao nhiễu hấp dẫn:</em> B = 1 − Φ(1.2) là P nếu x̄ nằm CÙNG hướng H₁ (lấy |z₀|); D = 2 × B (nhân 2 dù chỉ có một phía; bảng ra 0.2302, Python 0.2301); A là z₀ chứ không phải P. x̄ nhỏ hơn μ₀ trong khi H₁ nói lớn hơn ⇒ không có bằng chứng ⇒ P phải lớn.</p>
<p><strong>Câu 2.</strong> Test H₀: μ = 30 against H₁: μ ≠ 30; σ = 4 known, n = 64, x̄ = 31.1, α = 0.02. Which is correct? (A) z₀ = 2.2, reject H₀ &nbsp; (B) z₀ = 2.2, fail to reject H₀ &nbsp; (C) z₀ = 0.275, fail to reject H₀ &nbsp; (D) z₀ = 17.6, reject H₀.</p>
<p><em>Đáp án: B.</em> σ/√n = 4/8 = 0.5; z₀ = 1.1/0.5 = 2.2. Hai phía α = 0.02 ⇒ vạch z<sub>0.01</sub> = 2.33 (2.3263); 2.2 &lt; 2.33 ⇒ không bác bỏ. P = 2 × 0.0139 = 0.0278 &gt; 0.02. <em>Nhiễu:</em> A dùng vạch một phía z<sub>0.02</sub> = 2.054 (quên chia đôi α); C quên √n (chia cho σ = 4); D dùng σ/n = 4/64 thay cho σ/√n.</p>
<p><strong>Câu 3.</strong> A manufacturer claims bulbs last at least 500 hours. With σ = 30 known, n = 36, x̄ = 492, test the claim at α = 0.05. (A) P = 0.0548, reject H₀ &nbsp; (B) P = 0.1096, fail to reject H₀ &nbsp; (C) P = 0.0548, fail to reject H₀ &nbsp; (D) P = 0.9452, reject H₀.</p>
<p><em>Đáp án: C.</em> "At least 500" ⇒ H₀: μ = 500, H₁: μ &lt; 500. σ/√n = 30/6 = 5; z₀ = −8/5 = −1.6; P = Φ(−1.6) = 0.0548 &gt; 0.05; vạch −1.645 và −1.6 &gt; −1.645 ⇒ không bác bỏ. <em>Nhiễu:</em> A tưởng "0.0548 gần 0.05 nên bác bỏ" (luật chỉ có hai kết quả: P ≤ α mới bác bỏ); B nhân 2 dù H₁ một phía; D lấy sai đuôi (1 − P).</p>
<p><strong>Câu 4.</strong> A 95% confidence interval for μ (σ known) from a sample is (48.2, 51.6). At α = 0.05, two-sided, what happens for H₀: μ = 52 and for H₀: μ = 50? (A) reject H₀: μ = 52, fail to reject H₀: μ = 50 &nbsp; (B) reject both &nbsp; (C) fail to reject both &nbsp; (D) fail to reject μ = 52, reject μ = 50.</p>
<p><em>Đáp án: A.</em> 52 nằm ngoài khoảng ⇒ bác bỏ; 50 nằm trong khoảng ⇒ không bác bỏ. <em>Nhiễu:</em> D đảo ngược logic ("gần tâm khoảng thì bác bỏ"); C tưởng "52 chỉ cách 51.6 có 0.4 nên vẫn chấp nhận" (mép là ranh giới cứng).</p>
<p><strong>Câu 5.</strong> Test H₀: μ = 50 against H₁: μ &gt; 50 with σ = 8 known, α = 0.05. The test must detect a true mean of 53 with probability 0.95. The minimum sample size is: (A) 76 &nbsp; (B) 77 &nbsp; (C) 93 &nbsp; (D) 9.</p>
<p><em>Đáp án: B.</em> δ = 3; z<sub>0.05</sub> = z<sub>β</sub> = 1.645 (β = 0.05); n = (1.645 + 1.645)² × 64/9 = 10.8241 × 7.1111 ≈ 76.97 (Python: 76.9577) ⇒ làm tròn LÊN 77. <em>Nhiễu:</em> A làm tròn xuống (β lúc đó 0.0522 &gt; 0.05); C dùng z<sub>α/2</sub> = 1.96 cho kiểm định một phía (92.41 ⇒ 93); D quên bình phương ((z<sub>α</sub> + z<sub>β</sub>)σ/δ = 8.77 ⇒ 9).</p>
<p><strong>Câu 6.</strong> A z-test gives P-value = 0.03. Which statement is correct? (A) The probability that H₀ is true is 0.03. (B) If H₀ is true, the probability of obtaining a test statistic at least as extreme as the one observed is 0.03. (C) The probability that H₁ is true is 0.97. (D) The result will replicate 97% of the time.</p>
<p><em>Đáp án: B.</em> Đây là định nghĩa (mục 4). Chương trình 09 mô phỏng 200000 giá trị Z khi H₀ đúng: tỉ lệ Z ≥ 1.8808 (z₀ ứng với P = 0.03) đúng bằng 0.03. <em>Nhiễu:</em> A, C là đọc P thành xác suất giả thuyết (mục 5); D là hiểu lầm về độ lặp lại.</p>
<pre><code class="language-python">import random
from math import ceil
from statistics import NormalDist

Z = NormalDist()
print("Câu 1: H1: μ &gt; 120, σ = 15, n = 25, x̄ = 116.4")
se = 15 / 25 ** 0.5
z0 = (116.4 - 120) / se
print("  z0 =", round(z0, 4), "| P-value = 1 - Φ(z0) =", round(1 - Z.cdf(z0), 4))
print("  nhiễu: 1 - Φ(|z0|) =", round(1 - Z.cdf(abs(z0)), 4), "| 2 × nó =", round(2 * (1 - Z.cdf(abs(z0))), 4))

print("Câu 2: hai phía, σ = 4, n = 64, μ0 = 30, x̄ = 31.1, α = 0.02")
se = 4 / 64 ** 0.5
z0 = (31.1 - 30) / se
p = 2 * (1 - Z.cdf(abs(z0)))
print("  z0 =", round(z0, 4), "| P hai phía =", round(p, 4))
print("  z_0.01 =", round(Z.inv_cdf(0.99), 4), "| |z0| &gt; z_0.01 ?", abs(z0) &gt; Z.inv_cdf(0.99))
print("  P &lt; α ?", p &lt; 0.02, "=&gt; không bác bỏ")
print("  nhiễu: z_0.02 =", round(Z.inv_cdf(0.98), 4), "(một phía) -&gt; |z0| &gt;", abs(z0) &gt; Z.inv_cdf(0.98), "(sẽ bác bỏ SAI)")
print("  nhiễu: quên √n: z0 =", round((31.1 - 30) / 4, 4), "| dùng σ/n: z0 =", round((31.1 - 30) / (4 / 64), 4))

print("Câu 3: H1: μ &lt; 500, σ = 30, n = 36, x̄ = 492, α = 0.05")
se = 30 / 36 ** 0.5
z0 = (492 - 500) / se
p = Z.cdf(z0)
print("  z0 =", round(z0, 4), "| P phía trái =", round(p, 4), "| P &lt; 0.05 ?", p &lt; 0.05)
print("  nhiễu: 2P =", round(2 * p, 4), "| 1 - P =", round(1 - p, 4))
print("  -z_0.05 =", round(-Z.inv_cdf(0.95), 4), "| z0 &lt; -z_0.05 ?", z0 &lt; -Z.inv_cdf(0.95))

print("Câu 4: KTC 95% (48.2, 51.6)")
for m0 in [52, 50]:
    print("  μ0 =", m0, "trong KTC ?", 48.2 &lt;= m0 &lt;= 51.6, "=&gt; bác bỏ ở 0.05:", not (48.2 &lt;= m0 &lt;= 51.6))

print("Câu 5: cỡ mẫu, σ = 8, δ = 3, α = 0.05 một phía, lực 0.95")
za, zb = Z.inv_cdf(0.95), Z.inv_cdf(0.95)
n = (za + zb) ** 2 * 8 ** 2 / 3 ** 2
print("  n =", round(n, 4), "-&gt; làm tròn lên", ceil(n))
zh = Z.inv_cdf(0.975)
n2 = (zh + zb) ** 2 * 8 ** 2 / 3 ** 2
print("  nhiễu: dùng z_α/2:", round(n2, 4), "-&gt;", ceil(n2))
print("  nhiễu: quên bình phương:", round((za + zb) * 8 / 3, 4), "-&gt;", ceil((za + zb) * 8 / 3))
print("  nhiễu: làm tròn xuống:", int(n))
b77 = Z.cdf(za - 3 * 77 ** 0.5 / 8)
b76 = Z.cdf(za - 3 * 76 ** 0.5 / 8)
print("  β(n=77) =", round(b77, 4), "| β(n=76) =", round(b76, 4))

print("Câu 6: P-value = 0.03 (phía phải) nghĩa là gì?")
z_p = Z.inv_cdf(1 - 0.03)
print("  z0 tương ứng =", round(z_p, 4))
random.seed(5)
N = 200000
dem = sum(random.gauss(0, 1) &gt;= z_p for _ in range(N))
print("  mô phỏng khi H0 đúng: tỉ lệ Z &gt;= z0 =", round(dem / N, 4))</code></pre>
<div class="out">Câu 1: H1: μ &gt; 120, σ = 15, n = 25, x̄ = 116.4
  z0 = -1.2 | P-value = 1 - Φ(z0) = 0.8849
  nhiễu: 1 - Φ(|z0|) = 0.1151 | 2 × nó = 0.2301
Câu 2: hai phía, σ = 4, n = 64, μ0 = 30, x̄ = 31.1, α = 0.02
  z0 = 2.2 | P hai phía = 0.0278
  z_0.01 = 2.3263 | |z0| &gt; z_0.01 ? False
  P &lt; α ? False =&gt; không bác bỏ
  nhiễu: z_0.02 = 2.0537 (một phía) -&gt; |z0| &gt; True (sẽ bác bỏ SAI)
  nhiễu: quên √n: z0 = 0.275 | dùng σ/n: z0 = 17.6
Câu 3: H1: μ &lt; 500, σ = 30, n = 36, x̄ = 492, α = 0.05
  z0 = -1.6 | P phía trái = 0.0548 | P &lt; 0.05 ? False
  nhiễu: 2P = 0.1096 | 1 - P = 0.9452
  -z_0.05 = -1.6449 | z0 &lt; -z_0.05 ? False
Câu 4: KTC 95% (48.2, 51.6)
  μ0 = 52 trong KTC ? False =&gt; bác bỏ ở 0.05: True
  μ0 = 50 trong KTC ? True =&gt; bác bỏ ở 0.05: False
Câu 5: cỡ mẫu, σ = 8, δ = 3, α = 0.05 một phía, lực 0.95
  n = 76.9577 -&gt; làm tròn lên 77
  nhiễu: dùng z_α/2: 92.4068 -&gt; 93
  nhiễu: quên bình phương: 8.7726 -&gt; 9
  nhiễu: làm tròn xuống: 76
  β(n=77) = 0.0499 | β(n=76) = 0.0522
Câu 6: P-value = 0.03 (phía phải) nghĩa là gì?
  z0 tương ứng = 1.8808
  mô phỏng khi H0 đúng: tỉ lệ Z &gt;= z0 = 0.03</div>
<p><strong>(c) Mẹo làm nhanh và tự kiểm.</strong></p>
<ul>
<li>Làm theo trình tự: σ/√n trước, z₀ sau, rồi mới tra bảng. Mỗi dòng một phép tính, đừng gộp.</li>
<li>Ước lượng: z₀ nằm trong ±4 trong hầu hết đề; z₀ = 2.5 thì P một phía ≈ 0.006. Nếu ra z₀ = 17 thì gần như chắc bạn quên √n.</li>
<li>Đuôi nhỏ: P một phía của |z₀| &gt; 0 luôn ≤ 0.5. Nếu bạn ra P &gt; 0.5 mà x̄ cùng hướng H₁ thì sai đuôi.</li>
<li>P-value phải nằm trong [0, 1]; hai phía = 2 × đuôi nhỏ nên ≤ 1.</li>
<li>Kiểm hai cách khớp: |z₀| &gt; vạch ⇔ P &lt; α. Nếu hai cách ra hai kết luận khác nhau thì có một chỗ tra sai.</li>
<li>Hai phía + α cho sẵn: vạch là z<sub>α/2</sub>. Thấy "≠", "differs", "changed" ⇒ chia đôi α.</li>
</ul>
<p><strong>(d) Bẫy hay sai:</strong> quên nhân 2 (mục 4) · dùng z<sub>α</sub> thay z<sub>α/2</sub> (mục 3) · lấy |z₀| cho kiểm định một phía rồi tra đuôi nhỏ (mục 4) · đọc P thành xác suất H₀ (mục 5) · làm tròn xuống n (mục 7) · quên √n hoặc dùng s thay σ mà vẫn dùng z (bài 8.4 mới đúng) · kết luận "chấp nhận H₀" (viết "không bác bỏ được H₀").</p>

<h3>Ở công ty làm thế nào</h3>
<p>Ở FPT Software hay bất kỳ nơi nào có dịch vụ web, kiểm định z/t là công cụ hằng ngày dù nhiều khi ẩn sau một dashboard. Ví dụ (số giả định): đội backend cam kết SLA thời gian phản hồi trung bình của một endpoint là 200 ms, và log nhiều tháng cho σ ≈ 40 ms. Sau một lần release, lấy 36 request ngẫu nhiên, tính x̄, z₀, P rồi quyết định có rollback không. Trong Excel dùng <code>NORM.S.DIST</code> cho Φ (P phải = <code>1 − NORM.S.DIST(z0, TRUE)</code>) hoặc hàm <code>Z.TEST</code> (trả P-value một phía); trong Python dùng <code>statistics.NormalDist</code> như các chương trình trong bài; dữ liệu lấy bằng một câu SQL <code>AVG</code>, <code>COUNT</code> trên bảng log rồi đưa vào công thức.</p>
<p>Hai điều quan trọng khi làm thật. Thứ nhất, σ "đã biết" hiếm khi đúng nghĩa đen; người ta thường dùng σ ước lượng từ rất nhiều dữ liệu cũ, hoặc dùng t (bài 8.4); khi n lớn t gần như trùng z. Thứ hai, kiểm nhiều thứ cùng lúc thì báo động giả tự nhiên sẽ xuất hiện: mô phỏng dưới đây cho 20 endpoint đều ĐÚNG cam kết (H₀ đúng cả 20), mỗi cái kiểm ở α = 0.05; trung bình ≈ 1 endpoint bị báo "chậm" oan mỗi lần, và hơn 60% số lần kiểm có ít nhất một báo động giả. Công thức lý thuyết 1 − 0.95<sup>20</sup> = 0.642. Cách xử lý (Bonferroni, Holm) ở khoá Thống kê &amp; Khoa học dữ liệu bài <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-5-kiem-dinh-boi">5.5</a>; kiểm định cho A/B test ở bài <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-1-vi-sao-ab">8.1</a> của khoá đó.</p>
<pre><code class="language-python">import random
from statistics import NormalDist, mean

Z = NormalDist()

def z_test(xs, mu0, sigma, tail):
    n = len(xs)
    z0 = (mean(xs) - mu0) / (sigma / n ** 0.5)
    if tail == "phai":
        p = 1 - Z.cdf(z0)
    elif tail == "trai":
        p = Z.cdf(z0)
    else:
        p = 2 * (1 - Z.cdf(abs(z0)))
    return z0, p

# Dữ liệu GIẢ LẬP: 36 thời gian phản hồi (ms) của một endpoint, σ = 40 đã biết từ log nhiều tháng
random.seed(11)
xs = [random.gauss(215, 40) for _ in range(36)]
z0, p = z_test(xs, 200, 40, "phai")
print("n = 36 | x̄ =", round(mean(xs), 2), "| z0 =", round(z0, 4), "| P =", round(p, 4))
print("Kết luận ở α = 0.05:", "bác bỏ H0 (chậm hơn 200 ms)" if p &lt; 0.05 else "chưa đủ bằng chứng")

# Kiểm nhiều endpoint cùng lúc: cả 20 endpoint đều ĐÚNG cam kết (H0 đúng), α = 0.05
random.seed(2)
bao_dong_gia = []
for lan in range(1000):
    dem = 0
    for _ in range(20):
        mau = [random.gauss(200, 40) for _ in range(16)]
        _, pv = z_test(mau, 200, 40, "phai")
        dem += pv &lt; 0.05
    bao_dong_gia.append(dem)
print("Trung bình số báo động giả mỗi lần kiểm 20 endpoint =", round(mean(bao_dong_gia), 3))
print("Tỉ lệ lần có ÍT NHẤT 1 báo động giả =", round(sum(1 for d in bao_dong_gia if d &gt;= 1) / 1000, 3))
print("Lý thuyết 1 - 0.95^20 =", round(1 - 0.95 ** 20, 3))</code></pre>
<div class="out">n = 36 | x̄ = 213.2 | z0 = 1.9795 | P = 0.0239
Kết luận ở α = 0.05: bác bỏ H0 (chậm hơn 200 ms)
Trung bình số báo động giả mỗi lần kiểm 20 endpoint = 0.99
Tỉ lệ lần có ÍT NHẤT 1 báo động giả = 0.645
Lý thuyết 1 - 0.95^20 = 0.642</div>
<p>Dòng đầu cho thấy một "quyết định rollback" cụ thể: dữ liệu giả lập n = 36 cho x̄ = 213.2, z₀ = 1.9795, P = 0.0239 ⇒ bác bỏ H₀ ở α = 0.05. Hai dòng sau là lời nhắc: P &lt; 0.05 một lần chưa phải bằng chứng cuối cùng nếu bạn đã kiểm nhiều thứ.</p>
<div class="note-ct">Với dự án thật như đồ án SWP391, bạn có thể gắn kiểm định z vào bước CI: đo thời gian build n lần, kiểm xem có chậm hơn cam kết không (số giả định ở phần Thực hành bên dưới).</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"P-value là gì? Nếu P = 0.03 thì H₀ đúng với xác suất bao nhiêu?"</strong> Trả lời: P-value là xác suất, GIẢ SỬ H₀ đúng, thu được kết quả ít nhất cực đoan như dữ liệu đã thấy. Nó không phải xác suất H₀ đúng; muốn có xác suất đó cần thêm thông tin tiên nghiệm (Bayes).</li>
<li><strong>"Khi nào dùng một phía, khi nào hai phía?"</strong> Trả lời: chọn từ câu hỏi nghiệp vụ TRƯỚC khi nhìn dữ liệu. Quan tâm "có chậm hơn không" ⇒ một phía; quan tâm "có khác không" (cả tốt lên lẫn xấu đi) ⇒ hai phía. Chọn một phía sau khi thấy dữ liệu là gian lận vì làm α thật lớn hơn khai.</li>
<li><strong>"Muốn phát hiện lệch nhỏ hơn thì cần làm gì?"</strong> Trả lời: tăng n (lệch nhỏ một nửa cần n gấp 4), hoặc giảm nhiễu σ; tăng α cũng làm lực tăng nhưng đổi bằng nhiều báo động giả hơn.</li>
</ul>

<h3>★ Nâng cao / ngoài giáo trình (không thi)</h3>
<p><strong>(1) "Có ý nghĩa thống kê" khác "có ý nghĩa thực tế".</strong> Cùng chênh lệch x̄ − μ₀ = 0.5 (σ = 10) nhưng n khác nhau, P-value tụt dần (chương trình 12): n = 100 cho P = 0.6171; n = 1600 cho P = 0.0455; n = 10000 cho P ≈ 6×10⁻⁷ (dưới một phần triệu). Chênh lệch 0.5 trên thang σ = 10 vẫn là cực nhỏ, chỉ là kiểm định có mẫu khổng lồ thì "nhìn thấy" được. Vì vậy hãy luôn báo cáo kèm cỡ hiệu ứng và khoảng tin cậy, đừng chỉ báo P.</p>
<p><strong>(2) Nhìn trộm kết quả (peeking).</strong> Nếu bạn kiểm tra lại sau mỗi 10 quan sát và dừng ngay khi P &lt; 0.05, α thật không còn là 0.05. Mô phỏng (H₀ ĐÚNG, 2000 lần thí nghiệm): kiểm một lần ở n = 200 cho tỉ lệ báo động giả ≈ 0.0565, còn nhìn trộm 20 lần cho ≈ 0.249, gấp khoảng 4,4 lần (≈ 4–5 lần). Đây là lý do A/B test phải cố định cỡ mẫu từ đầu hoặc dùng phương pháp tuần tự; xem khoá Thống kê &amp; Khoa học dữ liệu bài <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-3-bay-ab">8.3</a>.</p>
<pre><code class="language-python">import random
from statistics import NormalDist

Z = NormalDist()
# (1) Cùng chênh lệch x̄ - μ0 = 0.5 nhưng n khác nhau: P-value tụt dần
sigma, diff = 10, 0.5
print("n | z0 | P hai phía")
for n in [25, 100, 400, 1600, 10000, 100000]:
    z0 = diff / (sigma / n ** 0.5)
    p = 2 * Z.cdf(-z0)
    print(n, "|", round(z0, 3), "|", round(p, 6) if p &gt;= 1e-4 else format(p, ".2e"))

# (2) Ngó dữ liệu giữa chừng (peeking): H0 ĐÚNG, kiểm lại sau mỗi 10 quan sát, dừng ngay khi P &lt; 0.05
random.seed(42)
so_thi_nghiem = 2000
bac_bo_som = 0
bac_bo_cuoi = 0
for _ in range(so_thi_nghiem):
    tong, dem, som = 0.0, 0, False
    for lan in range(1, 21):
        for _ in range(10):
            tong += random.gauss(0, 1)
            dem += 1
        z0 = (tong / dem) / (1 / dem ** 0.5)
        p = 2 * (1 - Z.cdf(abs(z0)))
        if p &lt; 0.05:
            som = True
        if lan == 20 and p &lt; 0.05:
            bac_bo_cuoi += 1
    bac_bo_som += som
print("Kiểm MỘT lần ở n = 200: tỉ lệ báo động giả =", round(bac_bo_cuoi / so_thi_nghiem, 4))
print("Ngó 20 lần rồi dừng khi P &lt; 0.05: tỉ lệ báo động giả =", round(bac_bo_som / so_thi_nghiem, 4))</code></pre>
<div class="out">n | z0 | P hai phía
25 | 0.25 | 0.802587
100 | 0.5 | 0.617075
400 | 1.0 | 0.317311
1600 | 2.0 | 0.0455
10000 | 5.0 | 5.73e-07
100000 | 15.811 | 2.60e-56
Kiểm MỘT lần ở n = 200: tỉ lệ báo động giả = 0.0565
Ngó 20 lần rồi dừng khi P &lt; 0.05: tỉ lệ báo động giả = 0.249</div>
<p><strong>(3) Hai trường phái.</strong> Cách dùng P-value như thước đo bằng chứng đi từ Fisher; cách dùng mức α cố định và hai loại sai lầm đi từ Neyman và Pearson (bài 8.2). Giáo trình Montgomery trộn cả hai (có α để quyết định, có P-value để cho biết mức mạnh yếu): bạn cứ làm như đề yêu cầu.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tình huống (số giả định): đồ án SWP391 có pipeline CI cam kết thời gian build trung bình 8.0 phút; σ = 1.5 phút đã biết từ nhiều lần build cũ. Bạn đo 36 lần build được x̄ = 8.4 phút. Viết H₀, H₁ (nghi pipeline chậm hơn cam kết), chọn α = 0.05.</li>
<li>Bằng tay: σ/√n, z₀, giá trị tới hạn, P-value một phía. Kết luận.</li>
<li>Nếu đề là "có khác 8.0 phút không?" (hai phía) thì P-value là bao nhiêu và kết luận thế nào?</li>
<li>Giữ x̄ = 8.4 nhưng đo 100 lần: làm lại. Viết một câu giải thích vì sao kết luận đổi.</li>
<li>Lưu thành <code>10-thuc-hanh.py</code> và chạy <code>python3 10-thuc-hanh.py</code> để đối chiếu.</li>
</ol>
<p><strong>Đạt khi:</strong> n = 36 có σ/√n = 0.25, z₀ = 1.6, P một phía = 0.0548 và P hai phía = 0.1096 (đều không bác bỏ ở 0.05); n = 100 có σ/√n = 0.15, z₀ = 2.6667, P một phía = 0.0038 và hai phía = 0.0077 (bác bỏ); và câu giải thích "n lớn hơn làm bước chân ngắn lại, nên cùng lệch 0.4 phút trở nên đáng ngờ hơn".</p></div>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
# CI của đồ án: cam kết build trung bình 8.0 phút, σ = 1.5 đã biết, đo 36 lần, x̄ = 8.4, α = 0.05
mu0, sigma, xbar, alpha = 8.0, 1.5, 8.4, 0.05
for n in [36, 100]:
    se = sigma / n ** 0.5
    z0 = (xbar - mu0) / se
    p_phai = 1 - Z.cdf(z0)
    p_hai = 2 * p_phai
    print("n =", n, "| σ/√n =", round(se, 4), "| z0 =", round(z0, 4))
    print("   P một phía phải =", round(p_phai, 4), "| bác bỏ ở 0.05 ?", p_phai &lt; alpha)
    print("   P hai phía      =", round(p_hai, 4), "| bác bỏ ở 0.05 ?", p_hai &lt; alpha)</code></pre>
<div class="out">n = 36 | σ/√n = 0.25 | z0 = 1.6
   P một phía phải = 0.0548 | bác bỏ ở 0.05 ? False
   P hai phía      = 0.1096 | bác bỏ ở 0.05 ? False
n = 100 | σ/√n = 0.15 | z0 = 2.6667
   P một phía phải = 0.0038 | bác bỏ ở 0.05 ? True
   P hai phía      = 0.0077 | bác bỏ ở 0.05 ? True</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">test statistic z₀ (thống kê kiểm định)</span><span class="v">z₀ = (x̄ − μ₀)/(σ/√n); số bước chân x̄ cách μ₀.</span></div>
<div class="kv"><span class="k">critical value z<sub>α</sub>, z<sub>α/2</sub> (giá trị tới hạn)</span><span class="v">vạch ranh giới của miền bác bỏ; hai phía dùng z<sub>α/2</sub>.</span></div>
<div class="kv"><span class="k">P-value (giá trị P)</span><span class="v">diện tích đuôi từ z₀ theo hướng H₁ (hai phía: nhân 2); bác bỏ khi P ≤ α.</span></div>
<div class="kv"><span class="k">rejection region (miền bác bỏ)</span><span class="v">những giá trị z₀ ở đuôi mà rơi vào đó thì bác bỏ H₀.</span></div>
<div class="kv"><span class="k">upper / lower / two-tailed (phía phải / trái / hai phía)</span><span class="v">hướng của H₁: &gt;, &lt;, ≠.</span></div>
<div class="kv"><span class="k">confidence interval duality (đối ngẫu với khoảng tin cậy)</span><span class="v">bác bỏ hai phía ở α ⇔ μ₀ ngoài khoảng tin cậy 100(1 − α)%.</span></div>
<div class="kv"><span class="k">sample size for β (cỡ mẫu cho β cho trước)</span><span class="v">n = (z<sub>α</sub> + z<sub>β</sub>)² σ²/δ², làm tròn lên.</span></div>
<div class="kv"><span class="k">seven-step procedure (quy trình 7 bước)</span><span class="v">tham số, H₀, H₁, α, thống kê, luật bác bỏ, tính và kết luận.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>z₀ = (x̄ − μ₀)/(σ/√n) đo x̄ cách μ₀ bao nhiêu bước chân; nếu H₀ đúng thì z₀ ~ chuẩn tắc. Dùng khi biết σ.</li>
<li>Quy trình 7 bước: tham số, H₀, H₁, α, thống kê, luật bác bỏ, tính và kết luận bằng lời; luật chơi đặt TRƯỚC khi nhìn số.</li>
<li>Cách 1: z₀ &gt; z<sub>α</sub> (phải), z₀ &lt; −z<sub>α</sub> (trái), |z₀| &gt; z<sub>α/2</sub> (hai phía). Cách 2: P = 1 − Φ(z₀), Φ(z₀), 2[1 − Φ(|z₀|)]; bác bỏ khi P ≤ α. Hai cách luôn cùng kết luận.</li>
<li>Bẫy lớn: quên nhân 2 ở hai phía, dùng z<sub>α</sub> thay z<sub>α/2</sub>, tra sai đuôi khi x̄ ngược hướng H₁.</li>
<li>P-value là P(dữ liệu cực đoan | H₀ đúng), KHÔNG phải xác suất H₀ đúng.</li>
<li>Bác bỏ hai phía ở α ⇔ μ₀ nằm ngoài khoảng tin cậy 100(1 − α)%; cỡ mẫu một phía n = (z<sub>α</sub> + z<sub>β</sub>)²σ²/δ², luôn làm tròn lên.</li>
</ul>
<a class="link-card" href="https://en.wikipedia.org/wiki/P-value" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">P-value (Wikipedia)</span><span class="lc-sub">Định nghĩa, các cách hiểu sai phổ biến và ví dụ tính P-value.</span></span></a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Z-test" target="_blank" rel="noopener"><span class="lc-ico">📈</span><span class="lc-body"><span class="lc-title">Z-test (Wikipedia)</span><span class="lc-sub">Kiểm định z cho trung bình với σ biết, kèm ví dụ một phía và hai phía.</span></span></a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener"><span class="lc-ico">🐍</span><span class="lc-body"><span class="lc-title">Python statistics.NormalDist</span><span class="lc-sub">Hàm cdf và inv_cdf dùng trong mọi chương trình của bài.</span></span></a>
<a class="link-card" href="/exam?course=MAS291"><span class="lc-ico">📝</span><span class="lc-body"><span class="lc-title">Luyện đề MAS291 trong Phòng thi</span><span class="lc-sub">Làm đề PT/FE thật phần kiểm định, có đáp án và lời giải.</span></span></a>
</div>
`,
    },
    {
      title: "8.4 — Testing a mean with σ unknown: the t-test|||8.4 — Kiểm định trung bình khi chưa biết σ: kiểm định t",
      slug: "mas291-d8-4-kiem-dinh-t",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Kiểm định t cho trung bình khi chưa biết σ: t₀ = (x̄ − μ₀)/(s/√n) với n − 1 bậc tự do, giá trị tới hạn, khoảng P-value từ bảng t, Python tính P chính xác và bẫy dùng z khi n nhỏ.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 8 · Lesson 8.4 · Montgomery section 9.3 — Tests on the Mean of a Normal Distribution, Variance Unknown · FLM session 45</span>
<h2>The t-test: replace σ by s and z₀ becomes t₀ with n − 1 degrees of freedom, and the t table gives the P-value only as an interval</h2>
<p class="lead">In lesson 8.3 you tested μ when σ was KNOWN. In real life almost nobody knows σ; you only have a sample and its standard deviation s. This lesson teaches the t-test: t₀ = (x̄ − μ₀)/(s/√n), why you must use the t table with n − 1 degrees of freedom, how to read a P-value from the t table (it only gives an interval such as 0.01 &lt; P &lt; 0.025), how Python computes the exact P, and the biggest trap: using z when n is small and σ is unknown rejects a true H₀ more often than the α you think you have.</p>
<div class="callout ok"><strong>This part matches:</strong> Montgomery &amp; Runger section <strong>9.3 Tests on the Mean of a Normal Distribution, Variance Unknown</strong> (sub-section numbering may differ slightly between printings). FLM <strong>session 45</strong> (inside the sessions 41–46 block of Montgomery Chapter 9, CLO8); on the website this is Chapter 8. Needed from before: the logic of H₀/H₁, α and one-/two-sided tests in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-2-nen-kiem-dinh">lesson 8.2</a>; the 7-step procedure, critical values and P-values of the z-test in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-3-kiem-dinh-z">lesson 8.3</a>; the t distribution, degrees of freedom and reading the t table in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-4-ci-t">lesson 7.4</a>; the distribution of x̄ in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-4-clt-di-sau">lesson 6.4</a>. Next: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-5-kiem-dinh-ty-le">lesson 8.5 (testing a proportion)</a>; comparing two means with t in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-5-hai-trung-binh-t">lesson 9.5</a>.</div>

<h3>0. Read the symbols and keywords before the lesson</h3>
<p>Every symbol is an ordinary sentence. Read each line aloud once.</p>
<div class="kv-grid">
<div class="kv"><span class="k">t₀ (read "t-zero" or "t-naught"), test statistic</span><span class="v">a number computed from the sample that measures how many "steps" x̄ is from μ₀, each step being s/√n long. Like z₀ but with s in place of σ.</span></div>
<div class="kv"><span class="k">s, sample standard deviation</span><span class="v">s = √(Σ(xᵢ − x̄)² / (n − 1)). Σ is read "sigma" and means "add them all up". Divide by n − 1, not n (lesson 5.3).</span></div>
<div class="kv"><span class="k">s/√n, estimated standard error</span><span class="v">the "wobble" of x̄ that you ESTIMATE from the sample. Read: s over root n.</span></div>
<div class="kv"><span class="k">ν (read "nu"), degrees of freedom</span><span class="v">the number that picks the row of the t table. For a test on one mean: ν = n − 1.</span></div>
<div class="kv"><span class="k">t<sub>α,ν</sub> (read "t alpha, nu"), critical value</span><span class="v">the point with right-tail area α under the t curve with ν degrees of freedom. Example: t<sub>0.025,15</sub> = 2.131.</span></div>
<div class="kv"><span class="k">P-value</span><span class="v">the tail area from t₀ outward, in the direction of H₁. The t table gives an INTERVAL for P; Python gives the exact value.</span></div>
<div class="kv"><span class="k">F(t) (read "F of t"), t_cdf</span><span class="v">the area under the t curve from −∞ up to t, that is P(T ≤ t). In tk.py it is the function t_cdf(t, ν).</span></div>
<div class="kv"><span class="k">upper / lower / two-tailed</span><span class="v">right-sided (H₁: μ &gt; μ₀) / left-sided (H₁: μ &lt; μ₀) / two-sided (H₁: μ ≠ μ₀).</span></div>
</div>
<p>English keywords in the exam that signal the type of problem:</p>
<table>
<thead><tr><th>Keyword in the exam</th><th>Meaning</th><th>What to do</th></tr></thead>
<tbody>
<tr><td>sample standard deviation s / "the standard deviation of the sample is…"</td><td>standard deviation of the SAMPLE</td><td>σ unknown ⇒ use t with n − 1 degrees of freedom (this lesson)</td></tr>
<tr><td>population standard deviation σ / "σ is known"</td><td>the POPULATION standard deviation is known</td><td>use z (lesson 8.3), not t</td></tr>
<tr><td>assume the population is normal / approximately normally distributed</td><td>assume a normal population</td><td>the condition for t₀ to follow a t distribution when n is small</td></tr>
<tr><td>degrees of freedom / t<sub>0.025;34</sub> given</td><td>degrees of freedom / a t-table value given by the exam</td><td>if the exam hands you a t value, use t, even if n = 35</td></tr>
<tr><td>at least / no more than / does not exceed / claims that</td><td>wording of a claim</td><td>how to set H₀ and H₁ (lesson 8.2, section 3)</td></tr>
<tr><td>is there sufficient evidence / can we reject H₀ / is it reasonable to conclude</td><td>asks whether the evidence is strong enough</td><td>the question is: reject H₀ or fail to reject</td></tr>
<tr><td>test statistic / P-value / critical value</td><td>the three things you compute or look up</td><td>compute t₀ / tail area / look up t<sub>α,ν</sub></td></tr>
</tbody>
</table>

<h3>1. Intuition: s is also a random number, so the "step length" stretches and shrinks</h3>
<p>In lesson 8.3, if H₀ is true then x̄ wobbles around μ₀ with wobble σ/√n, and z₀ = (x̄ − μ₀)/(σ/√n) follows the standard normal distribution. The denominator σ/√n is a FIXED number that everybody knows. Now you do not know σ. The most natural move is to replace σ by s, computed from the very same sample:</p>
<div class="formula"><span class="lbl">Test statistic t₀ (Montgomery, section 9.3)</span>t₀ = (x̄ − μ₀) / (s / √n)<br>degrees of freedom ν = n − 1</div>
<ul>
<li><strong>x̄ − μ₀ (numerator):</strong> how far the sample is from the H₀ value, with sign (positive: x̄ is above μ₀).</li>
<li><strong>s/√n (denominator):</strong> the ESTIMATED standard error, that is "one step length" guessed from the sample.</li>
<li><strong>n:</strong> the number of observations. ν = n − 1 picks the row of the t table.</li>
<li><strong>Conditions:</strong> random sample; σ NOT known; population approximately normal (Montgomery assumes normality; for large n mild skewness is tolerated, section 7). If H₀ is true and the population is normal then t₀ has a t distribution with n − 1 degrees of freedom. When σ is known do NOT use this formula; use z₀ (lesson 8.3).</li>
</ul>
<p>The subtle point: s is NOT a constant. Every sample gives a different s. With n = 5, s can be half of the true σ or one and a half times it. When s happens to be small, the denominator s/√n is small, t₀ blows up, and it looks like "strong evidence" even though H₀ is still true. Both numerator and denominator fluctuate, so t₀ is more likely than z₀ to take large values: the tails of the t distribution are HEAVIER than the normal tails. To keep the type I error probability equal to α, the rejection cut-off must sit farther out: use t<sub>α,n−1</sub> instead of z<sub>α</sub>.</p>
<p><strong>Everyday picture.</strong> You measure your dormitory desk with a ruler. If it is a steel ruler whose accuracy is known (like a known σ), you trust the reading at once. If it is a rubber-band ruler whose stretch you must estimate from your own few readings (like s), you have to be more forgiving: a "strange" result may be just the ruler stretching. The t distribution is that "forgiveness". The more readings you take (large n), the better you know the stretch, and the less forgiveness you need.</p>
<p><strong>What if…?</strong> (a) Large n: s is close to σ, the t tails thin out, and t₀ behaves almost like z₀; at n = 40 the two-sided 5% cut-off is 2.023 versus 1.960 (section 3). (b) Tiny n such as 3: ν = 2 and the two-sided 5% cut-off is 4.303, far from 1.96: with 3 observations you need a HUGE deviation before you dare to reject. (c) ν = 1 (n = 2): the t curve is the Cauchy distribution, whose tails are so heavy it has no mean; the two-sided 5% cut-off is 12.706. (d) ν → ∞: t becomes the standard normal, and the last row of the t table is the z table.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">σ is not known</span><span class="lz-d">You only have the sample: compute x̄ and s (divide by n − 1).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Replace σ by s</span><span class="lz-d">t₀ = (x̄ − μ₀)/(s/√n): the denominator is a random number too.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Look up t, not z</span><span class="lz-d">t₀ ~ t with ν = n − 1 when H₀ is true: heavier tails than normal.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Decide</span><span class="lz-d">Compare t₀ with t<sub>α,ν</sub>, or compute P and compare it with α.</span></div>
</div>

<h3>2. Montgomery's 7-step procedure, t-test version</h3>
<p>The 7-step frame is identical to lesson 8.3. Only two places change: step 5 (the formula for t₀) and step 6 (look up the t table with ν = n − 1). Steps 4–6 "set the rules of the game" BEFORE you look at the numbers.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Parameter of interest</div><div class="lz-nsub">What μ is and its unit (e.g. μ = mean response time, ms).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Null hypothesis — H₀: μ = μ₀</div><div class="lz-nsub">Always an equals sign; μ₀ is the number in the claim or the exam.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Alternative hypothesis — H₁</div><div class="lz-nsub">μ ≠ μ₀, μ &gt; μ₀ or μ &lt; μ₀, chosen from the WORDING of the problem.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Significance level — α</div><div class="lz-nsub">Given by the exam (0.05, 0.01, 0.10…).</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Test statistic — t₀ = (x̄ − μ₀)/(s/√n)</div><div class="lz-nsub">Write the formula and note ν = n − 1.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Reject H₀ if</div><div class="lz-nsub">t₀ &gt; t<sub>α,n−1</sub> (right), t₀ &lt; −t<sub>α,n−1</sub> (left), |t₀| &gt; t<sub>α/2,n−1</sub> (two-sided); or P &lt; α.</div></div></div>
<div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Computations and conclusion</div><div class="lz-nsub">Plug in, compare, then conclude in WORDS in the context of the problem.</div></div></div>
</div>

<h3>3. Way 1 — compare t₀ with the critical value t<sub>α,n−1</sub> from the t table</h3>
<p>Do exactly what you did for z, but replace the z cut-off by the t cut-off in row ν = n − 1 of the t table:</p>
<div class="formula"><span class="lbl">Rejection rule (Montgomery, section 9.3)</span>H₁: μ &gt; μ₀ ⇒ reject when t₀ &gt; t<sub>α,n−1</sub><br>H₁: μ &lt; μ₀ ⇒ reject when t₀ &lt; −t<sub>α,n−1</sub><br>H₁: μ ≠ μ₀ ⇒ reject when |t₀| &gt; t<sub>α/2,n−1</sub></div>
<ul>
<li><strong>t<sub>α,n−1</sub>:</strong> the number in row ν = n − 1, column α of the t table (α is the RIGHT-tail area).</li>
<li><strong>|t₀|:</strong> the absolute value of t₀, read "mod t-zero" (drop the minus sign).</li>
<li><strong>Two-sided:</strong> α is split in two, each tail α/2, so the column to use is α/2 (α = 0.05 means column 0.025).</li>
<li><strong>Fail to reject</strong> does not mean "accept H₀": it only means the evidence is not strong enough (lesson 8.2).</li>
</ul>
<p>The compact table below is printed by the program (it matches Montgomery's printed t table to 3 decimals). The last row z is the row ν = ∞.</p>
<pre><code class="language-python">from tk import *

alphas = (0.10, 0.05, 0.025, 0.01, 0.005)
print("Bang gia tri toi han t_alpha,nu (cot = alpha o duoi phai, hang = nu = n - 1)")
print("  nu  " + "  ".join(f"a={a:&lt;6}" for a in alphas))
for nu in (4, 7, 8, 9, 11, 15, 19, 24, 29, 39):
    print(f"{nu:4d}  " + "  ".join(f"{t_ppf(1 - a, nu):8.3f}" for a in alphas))
print("   z  " + "  ".join(f"{z_ppf(1 - a):8.3f}" for a in alphas))
print("Ba dang vach bac bo cua kiem dinh t, alpha = 0.05, nu = 15")
print("  H1: mu &gt; mu0 -&gt; bac bo khi t0 &gt;", round(t_ppf(0.95, 15), 3))
print("  H1: mu &lt; mu0 -&gt; bac bo khi t0 &lt;", round(-t_ppf(0.95, 15), 3))
print("  H1: mu != mu0 -&gt; bac bo khi |t0| &gt;", round(t_ppf(0.975, 15), 3))</code></pre>
<div class="out">Bang gia tri toi han t_alpha,nu (cot = alpha o duoi phai, hang = nu = n - 1)
  nu  a=0.1     a=0.05    a=0.025   a=0.01    a=0.005 
   4     1.533     2.132     2.776     3.747     4.604
   7     1.415     1.895     2.365     2.998     3.499
   8     1.397     1.860     2.306     2.896     3.355
   9     1.383     1.833     2.262     2.821     3.250
  11     1.363     1.796     2.201     2.718     3.106
  15     1.341     1.753     2.131     2.602     2.947
  19     1.328     1.729     2.093     2.539     2.861
  24     1.318     1.711     2.064     2.492     2.797
  29     1.311     1.699     2.045     2.462     2.756
  39     1.304     1.685     2.023     2.426     2.708
   z     1.282     1.645     1.960     2.326     2.576
Ba dang vach bac bo cua kiem dinh t, alpha = 0.05, nu = 15
  H1: mu &gt; mu0 -&gt; bac bo khi t0 &gt; 1.753
  H1: mu &lt; mu0 -&gt; bac bo khi t0 &lt; -1.753
  H1: mu != mu0 -&gt; bac bo khi |t0| &gt; 2.131</div>
<p>Reading it: for ν = 15 and α = 0.05 two-sided, column α/2 = 0.025 gives 2.131, larger than the 1.960 of z. For ν = 8 the cut-off is 2.306. In every row, for the same α, t is bigger than z, and the gap shrinks as ν grows (at ν = 39 the 0.025 cut-off is 2.023).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — looking up row n instead of row n − 1.</strong> A sample of 16 observations has ν = 15, NOT 16. Row ν = 16 gives a slightly smaller cut-off (t<sub>0.025,16</sub> = 2.120 versus 2.131), so a t₀ close to the cut-off can be judged the wrong way. Habit: write "ν = n − 1 = …" right under the formula for t₀. Multiple-choice exams often give both numbers as distractors (for example t<sub>0.025;19</sub> and t<sub>0.025;20</sub>).</p></div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">What the exam gives</span><span class="lz-v">x̄, s, n, μ₀, α and the direction of H₁</span></div>
<div class="lz-layer"><span class="lz-k">You compute</span><span class="lz-v">s/√n, t₀ = (x̄ − μ₀)/(s/√n), ν = n − 1</span></div>
<div class="lz-layer"><span class="lz-k">You look up</span><span class="lz-v">t<sub>α,ν</sub> (one-sided) or t<sub>α/2,ν</sub> (two-sided) in row ν</span></div>
<div class="lz-layer"><span class="lz-k">You compare</span><span class="lz-v">t₀ inside the rejection region (tail, in the direction of H₁) ⇒ reject H₀</span></div>
</div>

<h3>4. Way 2 — the P-value from the t table is only an INTERVAL: how to read it</h3>
<p>The z table has thousands of cells, so you can read P almost exactly. The t table is DIFFERENT: each row ν has only about ten columns α (0.10, 0.05, 0.025, 0.01, 0.005, 0.0025, …), because writing everything for every ν would make the table endless. So your t₀ usually falls BETWEEN two neighbouring cells, and all you can conclude is that P lies between those two columns. How to read it:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Pick the row</span><span class="lz-d">ν = n − 1.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Bracket |t₀|</span><span class="lz-d">Find two neighbouring cells in row ν with left cell ≤ |t₀| &lt; right cell.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Read the two α columns</span><span class="lz-d">The left cell has the larger α, the right cell the smaller α: the one-sided P lies between them.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Two-sided: double</span><span class="lz-d">Double BOTH ends of the interval.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Compare with α</span><span class="lz-d">α outside the interval ⇒ a certain conclusion; α inside the interval ⇒ the table is not enough.</span></div>
</div>
<p><strong>Reading example.</strong> n = 16 so ν = 15; this row of the table contains …, 2.131 (column 0.025), 2.602 (column 0.01), … If t₀ = 2.1429 then 2.131 &lt; 2.1429 &lt; 2.602, so the one-sided right-tail P lies between 0.01 and 0.025:</p>
<div class="formula"><span class="lbl">How to write the P interval</span>t<sub>0.025,15</sub> = 2.131 &lt; t₀ = 2.1429 &lt; t<sub>0.01,15</sub> = 2.602 ⇒ 0.01 &lt; P &lt; 0.025</div>
<p>Why does the larger cell go with the smaller α? Because the farther out in the tail you go, the smaller the tail area: a larger t₀ is more "extreme", and rarer. If the exam asks for a two-sided test, double: 0.02 &lt; P &lt; 0.05. For a left-sided test with negative t₀, use |t₀| to look up and take the interval as for the right side (the t curve is symmetric).</p>
<table>
<thead><tr><th>Interval read for P</th><th>α = 0.10</th><th>α = 0.05</th><th>α = 0.01</th></tr></thead>
<tbody>
<tr><td>0.01 &lt; P &lt; 0.025</td><td>reject (P &lt; 0.025 &lt; 0.10)</td><td>reject (P &lt; 0.025 &lt; 0.05)</td><td>fail to reject (P &gt; 0.01)</td></tr>
<tr><td>0.025 &lt; P &lt; 0.05 (one-sided)</td><td>reject</td><td>reject</td><td>fail to reject</td></tr>
<tr><td>0.05 &lt; P &lt; 0.10</td><td>reject</td><td>fail to reject (P &gt; 0.05)</td><td>fail to reject</td></tr>
<tr><td>0.10 &lt; P &lt; 0.25</td><td>fail to reject</td><td>fail to reject</td><td>fail to reject</td></tr>
</tbody>
</table>
<p>When is the table "not enough"? When α lies INSIDE the interval. For example with 0.01 &lt; P &lt; 0.025 and α = 0.02: P could be 0.015 (reject) or 0.024 (fail to reject). Then use Way 1 with the cut-off t<sub>0.02,ν</sub>, or use Python. Multiple-choice exams rarely force you into this situation.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — writing an exact P-value when you only have the table.</strong> From the t table you may NOT write "P = 0.0245". You may only write "0.01 &lt; P &lt; 0.025". Conversely, a question like "in which interval does the P-value lie" has an interval as its answer, and the distractors are usually an interval shifted by one column or an interval wrongly doubled (see 🎯).</p></div>

<h3>5. Python computes the exact P (tk.py)</h3>
<p>Your computer is not limited to a few columns like a paper table. The tk.py library of this lesson has <code>t_cdf(t, ν)</code> (F(t) = P(T ≤ t)) and <code>t_ppf(p, ν)</code> (the reverse: give an area, get the point). The critical value is t<sub>α,ν</sub> = <code>t_ppf(1 − α, ν)</code>.</p>
<div class="formula"><span class="lbl">P-value of the t-test (F = t_cdf with ν = n − 1)</span>H₁: μ &gt; μ₀: P = 1 − F(t₀)<br>H₁: μ &lt; μ₀: P = F(t₀)<br>H₁: μ ≠ μ₀: P = 2 × [1 − F(|t₀|)]</div>
<ul>
<li><strong>F(t₀):</strong> the area under the t curve (ν degrees of freedom) from −∞ up to t₀.</li>
<li><strong>1 − F(t₀):</strong> the right-tail area, from t₀ onward.</li>
<li><strong>Double for two-sided</strong> because there are two symmetric tails of equal area.</li>
<li><strong>Excel:</strong> right P = <code>T.DIST.RT(t₀, ν)</code>; two-sided P = <code>T.DIST.2T(ABS(t₀), ν)</code>; one-sided cut-off = <code>T.INV(1 − α, ν)</code>; two-sided cut-off = <code>T.INV.2T(α, ν)</code>.</li>
</ul>
<p>The program below prints both the interval read from the table and the exact P for five cases, so you can see they agree (the exact P always lies inside the interval):</p>
<pre><code class="language-python">from tk import *

cols = [0.25, 0.10, 0.05, 0.025, 0.01, 0.005, 0.0025, 0.001, 0.0005]

def khoang_p(t0, nu):
    a = abs(t0)
    vach = [t_ppf(1 - c, nu) for c in cols]
    if a &lt; vach[0]:
        return (cols[0], None)
    for i in range(len(cols) - 1):
        if vach[i] &lt;= a &lt; vach[i + 1]:
            return (cols[i + 1], cols[i])
    return (None, cols[-1])

def in_khoang(lo, hi):
    if lo is None:
        return "P &lt; " + str(hi)
    if hi is None:
        return "P &gt; " + str(lo)
    return str(lo) + " &lt; P &lt; " + str(hi)

print("Hang nu = 15 cua bang t (cot = alpha o duoi phai):")
for c in cols:
    print("  alpha =", c, "-&gt; t =", round(t_ppf(1 - c, 15), 3))
print("Doc P tu bang: |t0|, nu, loai kiem dinh -&gt; khoang P (mot phia) | khoang P (hai phia = nhan doi) | P chinh xac")
cases = [(2.1429, 15, "H1: mu &gt; mu0"), (2.0, 8, "H1: mu != mu0"), (-3.2727, 9, "H1: mu &lt; mu0"), (1.20, 20, "H1: mu &gt; mu0"), (3.9, 11, "H1: mu != mu0")]
for t0, nu, loai in cases:
    lo, hi = khoang_p(t0, nu)
    mot = in_khoang(lo, hi)
    hai = in_khoang(None if lo is None else 2 * lo, None if hi is None else 2 * hi)
    if "!=" in loai:
        exact = 2 * (1 - t_cdf(abs(t0), nu))
    elif "&gt;" in loai:
        exact = 1 - t_cdf(t0, nu)
    else:
        exact = t_cdf(t0, nu)
    print("t0 =", t0, "| nu =", nu, "|", loai, "|", mot, "|", hai, "| P =", round(exact, 4))</code></pre>
<div class="out">Hang nu = 15 cua bang t (cot = alpha o duoi phai):
  alpha = 0.25 -&gt; t = 0.691
  alpha = 0.1 -&gt; t = 1.341
  alpha = 0.05 -&gt; t = 1.753
  alpha = 0.025 -&gt; t = 2.131
  alpha = 0.01 -&gt; t = 2.602
  alpha = 0.005 -&gt; t = 2.947
  alpha = 0.0025 -&gt; t = 3.286
  alpha = 0.001 -&gt; t = 3.733
  alpha = 0.0005 -&gt; t = 4.073
Doc P tu bang: |t0|, nu, loai kiem dinh -&gt; khoang P (mot phia) | khoang P (hai phia = nhan doi) | P chinh xac
t0 = 2.1429 | nu = 15 | H1: mu &gt; mu0 | 0.01 &lt; P &lt; 0.025 | 0.02 &lt; P &lt; 0.05 | P = 0.0245
t0 = 2.0 | nu = 8 | H1: mu != mu0 | 0.025 &lt; P &lt; 0.05 | 0.05 &lt; P &lt; 0.1 | P = 0.0805
t0 = -3.2727 | nu = 9 | H1: mu &lt; mu0 | 0.0025 &lt; P &lt; 0.005 | 0.005 &lt; P &lt; 0.01 | P = 0.0048
t0 = 1.2 | nu = 20 | H1: mu &gt; mu0 | 0.1 &lt; P &lt; 0.25 | 0.2 &lt; P &lt; 0.5 | P = 0.1221
t0 = 3.9 | nu = 11 | H1: mu != mu0 | 0.001 &lt; P &lt; 0.0025 | 0.002 &lt; P &lt; 0.005 | P = 0.0025</div>
<p>Line by line: line 1 (t₀ = 2.1429, ν = 15, right side) gives 0.01 &lt; P &lt; 0.025 and P = 0.0245. Line 3 is left-sided so it uses |t₀| = 3.2727: interval 0.0025 &lt; P &lt; 0.005, P = 0.0048. Line 5 is two-sided: the one-sided interval 0.001 &lt; P &lt; 0.0025 doubles to 0.002 &lt; P &lt; 0.005, exact P 0.0025.</p>
<div class="callout ok"><strong>Quick check:</strong> the one-sided P is always half the two-sided P (same t₀). If t₀ goes the OPPOSITE way to H₁ (for example H₁: μ &gt; μ₀ but t₀ is negative) then P &gt; 0.5 and there is no evidence for H₁ at all.</div>

<h3>6. The biggest trap: using z when n is small and σ is unknown</h3>
<p>"It is all standardising, just use z, it is faster" is the classic error. The concrete damage: you think α = 0.05, but you actually reject a true H₀ MORE than 5% of the time. To see it with your own eyes, the 🐍 section simulates 20000 samples with H₀ TRUE (the true μ equals μ₀), for n = 3, 5, 10, 30, 100, using s and two cut-offs: the z cut-off 1.96 (wrong) and the t cut-off (right). Simulation results (after you run program 05):</p>
<table>
<thead><tr><th>n</th><th>false rejections with z (cut-off 1.96)</th><th>false rejections with t</th><th>theory for the z way</th></tr></thead>
<tbody>
<tr><td>3</td><td>0.1880</td><td>0.0467</td><td>0.1891</td></tr>
<tr><td>5</td><td>0.1253</td><td>0.0514</td><td>0.1216</td></tr>
<tr><td>10</td><td>0.0779</td><td>0.0475</td><td>0.0816</td></tr>
<tr><td>30</td><td>0.0614</td><td>0.0511</td><td>0.0597</td></tr>
<tr><td>100</td><td>0.0519</td><td>0.0490</td><td>0.0528</td></tr>
</tbody>
</table>
<p>Reading it: with n = 5, using z makes you "cry wolf" almost 12.5% of the time instead of 5%. Using t keeps the rate around 5% as promised (with small wobble because the simulation has only 20000 samples). At n = 100 the two ways nearly coincide. The theory column is 2 × [1 − F(1.96)] with ν = n − 1, and the simulation matches it: experimental proof that the distribution of t₀ is a t distribution, not a normal one.</p>
<p><strong>The bad-actor angle.</strong> In practice, "using the wrong ruler" often leads to inflated results: a team that needs to "prove" its new feature helps will, by accident or on purpose, test with a cut-off that is too easy. With small samples, using z is the cheapest way to turn random noise into a "statistically significant finding". Lesson: set the cut-off BEFORE you see the data, and make sure it is the right distribution.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — seeing "small n, exam gives s" and still pressing z.</strong> The signal to use t: the exam says "sample standard deviation" or gives s and does not give σ. If the exam also hands you a ready-made t<sub>α;ν</sub> value then it is certainly t. Using z here often produces a conclusion OPPOSITE to the key (see example 2 below: z rejects, t does not).</p></div>

<h3>7. Conditions of the t-test: a normal population, or a large enough n</h3>
<p>The t distribution of t₀ is proved for samples from a NORMAL population. For a non-normal population:</p>
<ul>
<li><strong>Small n, heavily skewed data or big outliers:</strong> the t-test result is not reliable. Look at a histogram or box plot (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-4-than-la-histogram">lesson 5.4</a>, <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-5-tu-phan-vi-box-plot">lesson 5.5</a>) before you trust it.</li>
<li><strong>Large n:</strong> thanks to the CLT (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-4-clt-di-sau">lesson 6.4</a>) x̄ is close to normal, so the t-test tolerates moderate skewness. The "n ≥ 30" mark is only a rough convention, not a law.</li>
<li><strong>Exams:</strong> they usually say "assume the population is normal" or "approximately normally distributed" so that you can use t freely.</li>
</ul>
<p>API response times are usually right-skewed (many fast requests, a few very slow ones). So with a small API sample, compare the mean with the median before relying on the t-test (see "How it works at a company").</p>

<h3>8. Decision tree: z or t?</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Question 1</span><span class="lz-t">Does the exam give σ (population) or s (sample)?</span><span class="lz-d">σ given ⇒ z₀ (lesson 8.3). Only s ⇒ question 2.</span></div>
<div class="lz-step"><span class="lz-k">Question 2</span><span class="lz-t">Normal population, or large n?</span><span class="lz-d">Yes ⇒ t-test with ν = n − 1. No (small n, heavy skew) ⇒ beyond the syllabus.</span></div>
<div class="lz-step"><span class="lz-k">Question 3</span><span class="lz-t">One-sided or two-sided H₁?</span><span class="lz-d">Choose t<sub>α</sub> or t<sub>α/2</sub>; one-sided P or doubled P.</span></div>
<div class="lz-step"><span class="lz-k">Question 4</span><span class="lz-t">How do you check?</span><span class="lz-d">Cut-off from the table (certain), P interval from the table (an interval), or Python (exact P).</span></div>
</div>
<p>Note: an exam may give BOTH σ and s (s as a distractor). When it says explicitly "population standard deviation is known" prefer σ and use z.</p>

<h3>9. A t confidence interval and a two-sided t-test are two faces of one coin</h3>
<p>As in lesson 8.3 section 6: a two-sided test at level α rejects H₀: μ = μ₀ if and only if μ₀ lies OUTSIDE the confidence interval x̄ ± t<sub>α/2,n−1</sub> · s/√n (lesson 7.4). The program of example 2 shows it: the interval (49.357, 59.043) contains 50 and the test fails to reject. This holds only for TWO-sided tests; a one-sided test corresponds to a one-sided interval (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-khoang-tin-cay-mot-phia">older lesson 7.2</a>).</p>

<h3>10. What if…: change n, change s, change the direction</h3>
<ul>
<li><strong>n four times larger</strong> (same x̄, μ₀, s): √n doubles so t₀ DOUBLES (16 → 64 takes t₀ from 1.8 to 3.6), and ν grows so the t cut-off also shrinks. A large sample "sees" small deviations.</li>
<li><strong>s doubles</strong> (noisier data): s/√n doubles, t₀ halves, rejecting becomes harder.</li>
<li><strong>Switch H₁ from one-sided to two-sided:</strong> the cut-off moves out (t<sub>α/2</sub> instead of t<sub>α</sub>), P doubles. The same data can reject one-sided but not two-sided.</li>
<li><strong>Same t₀, change ν:</strong> t₀ = 2.0 two-sided gives P = 0.1161 at ν = 4, 0.0805 at ν = 8, 0.0549 at ν = 29, and 0.0455 with z (program 06).</li>
</ul>

<h3>✍ Worked examples by hand</h3>
<p><strong>Example 1 — does the API meet its promise (one-sided, the t table gives an interval for P).</strong> A backend team promises that the MEAN response time of the endpoint /api/orders is <em>no more than</em> 120 ms. A random sample of 16 requests gives x̄ = 127.5 ms and s = 14.0 ms. Assume the times are approximately normal. At α = 0.05, is there sufficient evidence that the endpoint is SLOWER than promised? (Assumed numbers, for learning only.)</p>
<p><em>Recognise the type:</em> only s is given (no σ), small sample, normal population ⇒ t-test, ν = 15. "Is there sufficient evidence … slower" ⇒ H₁: μ &gt; 120.</p>
<ol>
<li>Parameter: μ = mean response time (ms). H₀: μ = 120; H₁: μ &gt; 120; α = 0.05.</li>
<li>t₀ = (x̄ − μ₀)/(s/√n), ν = n − 1 = 15.</li>
<li>s/√n = 14.0/√16 = 14.0/4 = 3.5.</li>
<li>t₀ = (127.5 − 120)/3.5 = 7.5/3.5 = <strong>2.1429</strong>.</li>
<li>Way 1: t<sub>0.05,15</sub> = 1.753; 2.1429 &gt; 1.753 ⇒ reject H₀.</li>
<li>Way 2: row ν = 15 has 2.131 (column 0.025) and 2.602 (column 0.01); 2.131 &lt; 2.1429 &lt; 2.602 ⇒ <strong>0.01 &lt; P &lt; 0.025</strong>. P &lt; 0.025 &lt; 0.05 ⇒ reject H₀. Python: P = <strong>0.0245</strong>.</li>
</ol>
<p><em>Conclusion in words:</em> at the 5% level there is sufficient evidence that the mean response time is above 120 ms. But t₀ only just passes the 0.025 cut-off 2.131, so at α = 0.01 the evidence is NOT enough (P = 0.0245 &gt; 0.01). Had you used z (wrongly) you would get P = 0.0161, more confident than reality.</p>
<pre><code class="language-python">from tk import *

mu0, n, xbar, s, alpha = 120, 16, 127.5, 14.0, 0.05
se = s / n ** 0.5
t0 = (xbar - mu0) / se
nu = n - 1
print("n =", n, "| bac tu do nu = n - 1 =", nu)
print("sai so chuan s/sqrt(n) =", round(se, 4))
print("t0 = (xbar - mu0)/(s/sqrt(n)) =", round(t0, 4))
print("Cach 1: gia tri toi han")
print("  t_0.05,15 =", round(t_ppf(1 - 0.05, nu), 3), "| t_0.025,15 =", round(t_ppf(1 - 0.025, nu), 3), "| t_0.01,15 =", round(t_ppf(1 - 0.01, nu), 3))
print("  t0 &gt; t_0.05,15 ?", t0 &gt; t_ppf(1 - alpha, nu))
p = 1 - t_cdf(t0, nu)
print("Cach 2: P-value chinh xac (phia phai) =", round(p, 4))
print("  0.01 &lt; P &lt; 0.025 ?", 0.01 &lt; p &lt; 0.025)
print("  P &lt; alpha =", alpha, "?", p &lt; alpha)
print("So voi z (SAI vi sigma chua biet): P =", round(1 - z_cdf(t0), 4))</code></pre>
<div class="out">n = 16 | bac tu do nu = n - 1 = 15
sai so chuan s/sqrt(n) = 3.5
t0 = (xbar - mu0)/(s/sqrt(n)) = 2.1429
Cach 1: gia tri toi han
  t_0.05,15 = 1.753 | t_0.025,15 = 2.131 | t_0.01,15 = 2.602
  t0 &gt; t_0.05,15 ? True
Cach 2: P-value chinh xac (phia phai) = 0.0245
  0.01 &lt; P &lt; 0.025 ? True
  P &lt; alpha = 0.05 ? True
So voi z (SAI vi sigma chua biet): P = 0.0161</div>

<p><strong>Example 2 — two-sided, small sample: z rejects but t does not.</strong> After upgrading the database driver of a Spring Boot service, the query "list the courses" used to take 50 ms on average. After the upgrade you time it 9 times: x̄ = 54.2 ms, s = 6.3 ms. Assume normality. At α = 0.05, is the mean time <em>different</em> from 50 ms? (Assumed numbers.)</p>
<p><em>Recognise the type:</em> "different" ⇒ two-sided; only s is given, n = 9 ⇒ t with ν = 8.</p>
<ol>
<li>H₀: μ = 50; H₁: μ ≠ 50; α = 0.05.</li>
<li>s/√n = 6.3/√9 = 6.3/3 = 2.1.</li>
<li>t₀ = (54.2 − 50)/2.1 = 4.2/2.1 = <strong>2.0</strong>.</li>
<li>Two-sided: the cut-off is t<sub>0.025,8</sub> = 2.306. |t₀| = 2.0 &lt; 2.306 ⇒ fail to reject H₀.</li>
<li>P interval: row ν = 8 has 1.860 (column 0.05) and 2.306 (column 0.025) ⇒ one-sided 0.025 &lt; P &lt; 0.05 ⇒ two-sided <strong>0.05 &lt; P &lt; 0.10</strong>. Python: P = <strong>0.0805</strong>.</li>
<li>Cross-check with the confidence interval: 54.2 ± 2.306 × 2.1 = (49.357, 59.043), which contains 50 ⇒ fail to reject, consistent.</li>
</ol>
<p><em>Conclusion in words:</em> there is not enough evidence that the mean time has changed from 50 ms. <em>If you had used z:</em> the cut-off 1.96 &lt; 2.0 would "reject", with fake P = 0.0455 &lt; 0.05: a WRONG conclusion, exactly the trap of section 6.</p>
<pre><code class="language-python">from tk import *

mu0, n, xbar, s, alpha = 50, 9, 54.2, 6.3, 0.05
se = s / n ** 0.5
t0 = (xbar - mu0) / se
nu = n - 1
print("s/sqrt(n) =", round(se, 4), "| t0 =", round(t0, 4), "| nu =", nu)
t_crit = t_ppf(1 - alpha / 2, nu)
z_crit = z_ppf(1 - alpha / 2)
print("Gia tri toi han hai phia: t_0.025,8 =", round(t_crit, 3), "| z_0.025 =", round(z_crit, 3))
print("Dung t: |t0| &gt; t_0.025,8 ?", abs(t0) &gt; t_crit, "=&gt; khong bac bo H0")
print("Dung z: |t0| &gt; z_0.025 ?", abs(t0) &gt; z_crit, "=&gt; bac bo H0 (KET LUAN SAI)")
p_t = 2 * (1 - t_cdf(abs(t0), nu))
p_z = 2 * (1 - z_cdf(abs(t0)))
print("P hai phia dung t =", round(p_t, 4))
print("P hai phia dung z =", round(p_z, 4))
half = t_crit * se
print("Khoang tin cay t 95%: (", round(xbar - half, 3), ",", round(xbar + half, 3), ")")
print("mu0 = 50 nam trong khoang ?", xbar - half &lt; mu0 &lt; xbar + half)</code></pre>
<div class="out">s/sqrt(n) = 2.1 | t0 = 2.0 | nu = 8
Gia tri toi han hai phia: t_0.025,8 = 2.306 | z_0.025 = 1.96
Dung t: |t0| &gt; t_0.025,8 ? False =&gt; khong bac bo H0
Dung z: |t0| &gt; z_0.025 ? True =&gt; bac bo H0 (KET LUAN SAI)
P hai phia dung t = 0.0805
P hai phia dung z = 0.0455
Khoang tin cay t 95%: ( 49.357 , 59.043 )
mu0 = 50 nam trong khoang ? True</div>

<p><strong>Example 3 — raw data, left-sided, α = 0.01 (final-exam level).</strong> A hosting provider advertises that a server handles <em>at least</em> 500 requests per second. You run the load test 10 times and record (requests per second): 482, 495, 471, 508, 490, 477, 503, 486, 479, 489. Assume approximate normality. At α = 0.01, is there sufficient evidence that the server handles fewer than advertised? (Assumed numbers.)</p>
<p><em>Recognise the type:</em> "at least 500" ⇒ H₀: μ = 500; "handles fewer" ⇒ H₁: μ &lt; 500 (left-sided). Raw data are given, so you must compute x̄ and s yourself.</p>
<ol>
<li>H₀: μ = 500; H₁: μ &lt; 500; α = 0.01; n = 10, ν = 9.</li>
<li>x̄ = (482 + 495 + 471 + 508 + 490 + 477 + 503 + 486 + 479 + 489)/10 = 4880/10 = 488.</li>
<li>Deviations xᵢ − x̄: −6, 7, −17, 20, 2, −11, 15, −2, −9, 1.</li>
<li>Squares: 36, 49, 289, 400, 4, 121, 225, 4, 81, 1; sum Σ(xᵢ − x̄)² = 1210.</li>
<li>s² = 1210/(10 − 1) = 134.4444; s = √134.4444 = 11.595.</li>
<li>s/√n = √(134.4444/10) = √13.4444 = 3.6667.</li>
<li>t₀ = (488 − 500)/3.6667 = −12/3.6667 = <strong>−3.2727</strong>.</li>
<li>Left cut-off: −t<sub>0.01,9</sub> = −2.821; −3.2727 &lt; −2.821 ⇒ reject H₀.</li>
<li>P interval: use |t₀| = 3.2727; row ν = 9 has 3.250 (column 0.005) and 3.690 (column 0.0025) ⇒ <strong>0.0025 &lt; P &lt; 0.005</strong>; P &lt; 0.01 ⇒ reject. Python: P = <strong>0.0048</strong>.</li>
</ol>
<p><em>Conclusion in words:</em> even at the strict 1% level there is evidence that the mean throughput is below the advertised 500 requests per second. Note that t₀ only barely passes 3.250, so the result is not overwhelming either.</p>
<pre><code class="language-python">from statistics import mean, stdev, variance
from tk import *

data = [482, 495, 471, 508, 490, 477, 503, 486, 479, 489]
mu0, alpha = 500, 0.01
n = len(data)
xbar = mean(data)
ss = sum((x - xbar) ** 2 for x in data)
print("n =", n, "| tong =", sum(data), "| xbar =", xbar)
print("Sum (x - xbar)^2 =", round(ss, 4))
print("s^2 = ss/(n-1) =", round(ss / (n - 1), 4), "| s =", round((ss / (n - 1)) ** 0.5, 4))
print("kiem bang statistics: variance =", round(variance(data), 4), "| stdev =", round(stdev(data), 4))
se = stdev(data) / n ** 0.5
t0 = (xbar - mu0) / se
nu = n - 1
print("s/sqrt(n) =", round(se, 4), "| t0 =", round(t0, 4), "| nu =", nu)
print("Mien bac bo (phia trai): t0 &lt; -t_0.01,9 =", round(-t_ppf(1 - alpha, nu), 3))
print("t0 &lt; -t_0.01,9 ?", t0 &lt; -t_ppf(1 - alpha, nu))
print("t_0.005,9 =", round(t_ppf(1 - 0.005, nu), 3), "| t_0.0025,9 =", round(t_ppf(1 - 0.0025, nu), 3))
p = t_cdf(t0, nu)
print("P-value chinh xac (phia trai) =", round(p, 4))
print("P &lt; alpha ?", p &lt; alpha)</code></pre>
<div class="out">n = 10 | tong = 4880 | xbar = 488
Sum (x - xbar)^2 = 1210
s^2 = ss/(n-1) = 134.4444 | s = 11.595
kiem bang statistics: variance = 134.4444 | stdev = 11.595
s/sqrt(n) = 3.6667 | t0 = -3.2727 | nu = 9
Mien bac bo (phia trai): t0 &lt; -t_0.01,9 = -2.821
t0 &lt; -t_0.01,9 ? True
t_0.005,9 = 3.25 | t_0.0025,9 = 3.69
P-value chinh xac (phia trai) = 0.0048
P &lt; alpha ? True</div>

<h3>🐍 Check it with Python</h3>
<p>The two programs below do not compute one example; they let you SEE the concept. Save as <code>05-z-sai-mo-phong.py</code> (needs <code>tk.py</code> in the same folder) and run <code>python3 05-z-sai-mo-phong.py</code> on Mac or <code>py 05-z-sai-mo-phong.py</code> on Windows.</p>
<p><strong>(1) Monte Carlo simulation: if you use z when σ is unknown, how often do you reject wrongly?</strong> With H₀ true, draw 20000 samples of each size n, compute t₀ and compare it with the two cut-offs. <code>random.seed(291)</code> fixes the randomness so everyone gets the same numbers.</p>
<pre><code class="language-python">import random
from statistics import mean, stdev
from tk import *

random.seed(291)
mu0, sigma, alpha, trials = 100, 15, 0.05, 20000
print("H0 DUNG (mu that = 100). Moi hang: lay 20000 mau, tinh t0 = (xbar - 100)/(s/sqrt(n)), kiem dinh hai phia alpha = 0.05.")
print("n | dung z (vach 1.96) bac bo nham | dung t (vach t_0.025,n-1) bac bo nham | ly thuyet cua cach dung z")
for n in (3, 5, 10, 30, 100):
    tc = t_ppf(1 - alpha / 2, n - 1)
    zc = z_ppf(1 - alpha / 2)
    sai_z = sai_t = 0
    for _ in range(trials):
        x = [random.gauss(mu0, sigma) for _ in range(n)]
        t0 = (mean(x) - mu0) / (stdev(x) / n ** 0.5)
        if abs(t0) &gt; zc:
            sai_z += 1
        if abs(t0) &gt; tc:
            sai_t += 1
    ly_thuyet = 2 * (1 - t_cdf(zc, n - 1))
    print(n, "|", round(sai_z / trials, 4), "|", round(sai_t / trials, 4), "|", round(ly_thuyet, 4))</code></pre>
<div class="out">H0 DUNG (mu that = 100). Moi hang: lay 20000 mau, tinh t0 = (xbar - 100)/(s/sqrt(n)), kiem dinh hai phia alpha = 0.05.
n | dung z (vach 1.96) bac bo nham | dung t (vach t_0.025,n-1) bac bo nham | ly thuyet cua cach dung z
3 | 0.188 | 0.0467 | 0.1891
5 | 0.1253 | 0.0514 | 0.1216
10 | 0.0779 | 0.0475 | 0.0816
30 | 0.0614 | 0.0511 | 0.0597
100 | 0.0519 | 0.049 | 0.0528</div>
<p><strong>(2) P converges to the z P-value as ν grows, and four times the sample size doubles t₀.</strong></p>
<pre><code class="language-python">from tk import *

print("Cung t0 = 2.0 (hai phia): P chinh xac thay doi theo bac tu do nu")
for nu in (1, 2, 4, 8, 15, 29, 99, 999):
    print("nu =", nu, "| P hai phia =", round(2 * (1 - t_cdf(2.0, nu)), 4))
print("Chuan z (nu = vo cuc): P hai phia =", round(2 * (1 - z_cdf(2.0)), 4))
print("Cung x_bar - mu0 = 3, s = 6, tang n: t0 = 3/(6/sqrt(n))")
for n in (4, 16, 36, 64):
    t0 = 3 / (6 / n ** 0.5)
    print("n =", n, "| t0 =", round(t0, 4), "| P hai phia =", round(2 * (1 - t_cdf(t0, n - 1)), 4))
print("n tang 4 lan (16 -&gt; 64) thi t0 tang gap:", round((3 / (6 / 64 ** 0.5)) / (3 / (6 / 16 ** 0.5)), 4))</code></pre>
<div class="out">Cung t0 = 2.0 (hai phia): P chinh xac thay doi theo bac tu do nu
nu = 1 | P hai phia = 0.2952
nu = 2 | P hai phia = 0.1835
nu = 4 | P hai phia = 0.1161
nu = 8 | P hai phia = 0.0805
nu = 15 | P hai phia = 0.0639
nu = 29 | P hai phia = 0.0549
nu = 99 | P hai phia = 0.0482
nu = 999 | P hai phia = 0.0458
Chuan z (nu = vo cuc): P hai phia = 0.0455
Cung x_bar - mu0 = 3, s = 6, tang n: t0 = 3/(6/sqrt(n))
n = 4 | t0 = 1.0 | P hai phia = 0.391
n = 16 | t0 = 2.0 | P hai phia = 0.0639
n = 36 | t0 = 3.0 | P hai phia = 0.0049
n = 64 | t0 = 4.0 | P hai phia = 0.0002
n tang 4 lan (16 -&gt; 64) thi t0 tang gap: 2.0</div>
<p>Two takeaways: (a) t₀ = 2.0 gives P = 0.1161 with ν = 4 but 0.0455 with z: the smaller the degrees of freedom, the less impressive the same t₀; (b) going from n = 16 to 64 with the same deviation 3 and s = 6, t₀ goes from 2.0 to 4.0 and the two-sided P from 0.0639 to 0.0002.</p>

<h3>🎯 What the exam asks</h3>
<p><strong>(a) Question types for this topic in PT/FE</strong> (taken from the latest papers; the numbers change every paper):</p>
<ul>
<li><strong>Compute t₀ then conclude with a given t value.</strong> The exam gives μ₀, n, x̄, s (sometimes "assume the sample standard deviation is …"), α and a line "Let t<sub>0.025;34</sub> = …". The four options are typically: the correct t₀ or t₀ with flipped sign, together with "reject" or "fail to reject H₀". Distractors: wrong sign of t₀ (using μ₀ − x̄), the right t₀ but the wrong conclusion when t₀ is close to the cut-off.</li>
<li><strong>Identify the degrees of freedom / critical value:</strong> several t<sub>α;ν</sub> values are given as distractors (ν = n, ν = n − 1, α or α/2) and you must pick the right cut-off.</li>
<li><strong>Read the interval of the P-value from the t table</strong> or compare P with α.</li>
<li><strong>Concepts:</strong> when to use t, how many degrees of freedom, how t changes as n grows.</li>
<li>Two-sample t problems (pooled, σ unknown) and t on regression coefficients use the same idea "estimate ÷ estimated standard error" (see lesson 9.5 and Chapter 10).</li>
</ul>
<p><strong>(b) Six multiple-choice questions in the style of the real exam</strong> (numbers chosen by this lesson; every answer is checked by program 09):</p>
<p><strong>Question 1.</strong> Test H₀: μ = 75 against H₁: μ ≠ 75. A random sample of n = 25 gives x̄ = 71.8 and s = 8. The test statistic and its degrees of freedom are: (A) t₀ = −2.0 with 25 df &nbsp; (B) t₀ = −0.4 with 24 df &nbsp; (C) t₀ = −2.0 with 24 df &nbsp; (D) t₀ = −10 with 24 df.</p>
<p><em>Answer: C.</em> s/√n = 8/5 = 1.6; t₀ = (71.8 − 75)/1.6 = −3.2/1.6 = −2.0; ν = n − 1 = 24. <em>Why the distractors tempt:</em> A has the right t₀ but ν = n; B forgets √n (divides by s = 8: −3.2/8 = −0.4); D uses s/n instead of s/√n (−3.2/0.32 = −10).</p>
<p><strong>Question 2.</strong> For H₁: μ &gt; μ₀ with n = 16, the test statistic is t₀ = 2.30. From a t table the P-value satisfies: (A) 0.01 &lt; P &lt; 0.025 &nbsp; (B) 0.02 &lt; P &lt; 0.05 &nbsp; (C) 0.025 &lt; P &lt; 0.05 &nbsp; (D) 0.005 &lt; P &lt; 0.01.</p>
<p><em>Answer: A.</em> ν = 15; the row has t<sub>0.05</sub> = 1.753, t<sub>0.025</sub> = 2.131, t<sub>0.01</sub> = 2.602, t<sub>0.005</sub> = 2.947. 2.131 &lt; 2.30 &lt; 2.602 ⇒ 0.01 &lt; P &lt; 0.025 (Python: P = 0.0181). <em>Distractors:</em> B is the doubled (two-sided) interval although H₁ is one-sided (the two-sided P = 0.0362 lies in B); C and D are readings shifted one column left/right: C corresponds to 1.753 &lt; t₀ &lt; 2.131, D to 2.602 &lt; t₀ &lt; 2.947.</p>
<p><strong>Question 3.</strong> A sample of n = 16 has s = 6 and x̄ − μ₀ = 3.15. Test H₀: μ = μ₀ against H₁: μ ≠ μ₀ at α = 0.05; given t<sub>0.025;15</sub> = 2.131 and z<sub>0.025</sub> = 1.96. Which is correct? (A) t₀ = 0.525, fail to reject H₀ &nbsp; (B) t₀ = 2.1, fail to reject H₀ &nbsp; (C) t₀ = 2.1, reject H₀ &nbsp; (D) t₀ = 8.4, reject H₀.</p>
<p><em>Answer: B.</em> s/√n = 6/4 = 1.5; t₀ = 3.15/1.5 = 2.1; |t₀| = 2.1 &lt; 2.131 ⇒ fail to reject (two-sided P = 0.0531 &gt; 0.05). <em>Distractors:</em> C compares with z = 1.96 (2.1 &gt; 1.96) and so "rejects": the trap of section 6; A forgets √n (3.15/6 = 0.525); D uses s/n (3.15/(6/16) = 8.4).</p>
<p><strong>Question 4.</strong> A test of H₀: μ = μ₀ is based on n = 12 observations from an approximately normal population. The population standard deviation is unknown. The appropriate procedure is: (A) z-test using standard normal critical values &nbsp; (B) t-test with 12 degrees of freedom &nbsp; (C) chi-square test with 11 degrees of freedom &nbsp; (D) t-test with 11 degrees of freedom.</p>
<p><em>Answer: D.</em> σ unknown ⇒ t; ν = n − 1 = 11 (two-sided 5% cut-off: t<sub>0.025,11</sub> = 2.201). <em>Distractors:</em> A is the trap of section 6 (the cut-off 1.96 is too low); B forgets the "− 1" (t<sub>0.025,12</sub> = 2.179); C: χ² is used for tests about a variance (beyond the syllabus), not about a mean.</p>
<p><strong>Question 5.</strong> Test H₀: μ = 50 against H₁: μ &lt; 50 with n = 10, x̄ = 47.6, s = 3.0, at α = 0.01 (population approximately normal). Which statement is correct? (A) 0.01 &lt; P &lt; 0.025; reject H₀ &nbsp; (B) 0.01 &lt; P &lt; 0.025; fail to reject H₀ &nbsp; (C) 0.02 &lt; P &lt; 0.05; fail to reject H₀ &nbsp; (D) 0.975 &lt; P &lt; 0.99; fail to reject H₀.</p>
<p><em>Answer: B.</em> s/√n = 3/√10 = 0.9487; t₀ = −2.4/0.9487 = −2.5298; ν = 9. Row ν = 9: t<sub>0.025</sub> = 2.262, t<sub>0.01</sub> = 2.821; 2.262 &lt; 2.5298 &lt; 2.821 ⇒ 0.01 &lt; P &lt; 0.025 (Python: P = 0.0161). P &gt; α = 0.01 ⇒ fail to reject. <em>Distractors:</em> A sees "P below 0.025" and rejects (comparing with 0.025 rather than α = 0.01; it would be right if α were 0.05); C is the doubled (two-sided) interval although H₁ is one-sided; D takes the wrong (right) tail (P = 1 − 0.0161 = 0.9839).</p>
<p><strong>Question 6.</strong> With n = 16, x̄ − μ₀ and s fixed, t₀ = 1.8. If the same x̄, μ₀ and s were obtained from a sample of n = 64, the test statistic would be: (A) 0.9 &nbsp; (B) 1.8 &nbsp; (C) 3.6 &nbsp; (D) 7.2.</p>
<p><em>Answer: C.</em> t₀ is proportional to √n: √64/√16 = 8/4 = 2 ⇒ new t₀ = 3.6 (ν grows from 15 to 63; two-sided P drops from 0.0920 to 0.0006). <em>Distractors:</em> D multiplies by 4 (forgets the root); A halves (wrong direction); B thinks t₀ does not depend on n.</p>
<pre><code class="language-python">from tk import *

print("Cau 1: mu0 = 75, n = 25, xbar = 71.8, s = 8")
n, xbar, mu0, s = 25, 71.8, 75, 8
se = s / n ** 0.5
print("  s/sqrt(n) =", round(se, 4), "| t0 =", round((xbar - mu0) / se, 4), "| nu = n - 1 =", n - 1)
print("  nhieu: quen sqrt(n) -&gt; t0 =", round((xbar - mu0) / s, 4), "| dung s/n -&gt; t0 =", round((xbar - mu0) / (s / n), 4), "| nu sai = n =", n)

print("Cau 2: H1: mu &gt; mu0, n = 16, t0 = 2.30 (nu = 15)")
for c in (0.05, 0.025, 0.01, 0.005):
    print("  t_" + str(c) + ",15 =", round(t_ppf(1 - c, 15), 3))
print("  P chinh xac (mot phia) =", round(1 - t_cdf(2.30, 15), 4), "| P hai phia =", round(2 * (1 - t_cdf(2.30, 15)), 4))

print("Cau 3: mu0 = 50 (hai phia), n = 16, s = 6, xbar - mu0 = 3.15, alpha = 0.05")
se = 6 / 16 ** 0.5
t0 = 3.15 / se
print("  s/sqrt(n) =", round(se, 4), "| t0 =", round(t0, 4), "| nhieu: quen sqrt(n) -&gt; ", round(3.15 / 6, 4), "| dung s/n -&gt;", round(3.15 / (6 / 16), 4))
print("  t_0.025,15 =", round(t_ppf(0.975, 15), 3), "| z_0.025 =", round(z_ppf(0.975), 3))
print("  dung t: bac bo ?", abs(t0) &gt; t_ppf(0.975, 15), "| dung z: bac bo ?", abs(t0) &gt; z_ppf(0.975))
print("  P hai phia (t) =", round(2 * (1 - t_cdf(t0, 15)), 4), "| P hai phia (z) =", round(2 * (1 - z_cdf(t0)), 4))

print("Cau 4: sigma chua biet, n = 12, tong the xap xi chuan")
print("  nu = n - 1 =", 12 - 1, "| t_0.025,11 =", round(t_ppf(0.975, 11), 3), "| t_0.025,12 (sai) =", round(t_ppf(0.975, 12), 3), "| z_0.025 =", round(z_ppf(0.975), 3))

print("Cau 5: H0: mu = 50, H1: mu &lt; 50, n = 10, xbar = 47.6, s = 3.0, alpha = 0.01")
se = 3.0 / 10 ** 0.5
t0 = (47.6 - 50) / se
print("  s/sqrt(n) =", round(se, 4), "| t0 =", round(t0, 4), "| nu = 9")
for c in (0.05, 0.025, 0.01, 0.005):
    print("  t_" + str(c) + ",9 =", round(t_ppf(1 - c, 9), 3))
print("  P chinh xac (phia trai) =", round(t_cdf(t0, 9), 4), "| P neu nham duoi phai =", round(1 - t_cdf(t0, 9), 4))
print("  P &lt; 0.01 ?", t_cdf(t0, 9) &lt; 0.01, "| P &lt; 0.05 ?", t_cdf(t0, 9) &lt; 0.05)

print("Cau 6: n = 16 co t0 = 1.8; giu nguyen xbar, mu0, s nhung n = 64")
t_moi = 1.8 * (64 ** 0.5) / (16 ** 0.5)
print("  t0 moi =", round(t_moi, 4), "| nu moi =", 63, "| P hai phia cu =", round(2 * (1 - t_cdf(1.8, 15)), 4), "| P hai phia moi =", round(2 * (1 - t_cdf(t_moi, 63)), 4))</code></pre>
<div class="out">Cau 1: mu0 = 75, n = 25, xbar = 71.8, s = 8
  s/sqrt(n) = 1.6 | t0 = -2.0 | nu = n - 1 = 24
  nhieu: quen sqrt(n) -&gt; t0 = -0.4 | dung s/n -&gt; t0 = -10.0 | nu sai = n = 25
Cau 2: H1: mu &gt; mu0, n = 16, t0 = 2.30 (nu = 15)
  t_0.05,15 = 1.753
  t_0.025,15 = 2.131
  t_0.01,15 = 2.602
  t_0.005,15 = 2.947
  P chinh xac (mot phia) = 0.0181 | P hai phia = 0.0362
Cau 3: mu0 = 50 (hai phia), n = 16, s = 6, xbar - mu0 = 3.15, alpha = 0.05
  s/sqrt(n) = 1.5 | t0 = 2.1 | nhieu: quen sqrt(n) -&gt;  0.525 | dung s/n -&gt; 8.4
  t_0.025,15 = 2.131 | z_0.025 = 1.96
  dung t: bac bo ? False | dung z: bac bo ? True
  P hai phia (t) = 0.0531 | P hai phia (z) = 0.0357
Cau 4: sigma chua biet, n = 12, tong the xap xi chuan
  nu = n - 1 = 11 | t_0.025,11 = 2.201 | t_0.025,12 (sai) = 2.179 | z_0.025 = 1.96
Cau 5: H0: mu = 50, H1: mu &lt; 50, n = 10, xbar = 47.6, s = 3.0, alpha = 0.01
  s/sqrt(n) = 0.9487 | t0 = -2.5298 | nu = 9
  t_0.05,9 = 1.833
  t_0.025,9 = 2.262
  t_0.01,9 = 2.821
  t_0.005,9 = 3.25
  P chinh xac (phia trai) = 0.0161 | P neu nham duoi phai = 0.9839
  P &lt; 0.01 ? False | P &lt; 0.05 ? True
Cau 6: n = 16 co t0 = 1.8; giu nguyen xbar, mu0, s nhung n = 64
  t0 moi = 3.6 | nu moi = 63 | P hai phia cu = 0.092 | P hai phia moi = 0.0006</div>
<p><strong>(c) Quick tips and self-checks.</strong></p>
<ul>
<li>Always write "ν = n − 1 = …" as soon as you compute t₀. Then write the sign of t₀: it follows x̄ − μ₀.</li>
<li>Size estimate: for ν from about 10 to 60 the two-sided 5% cut-off is 2.0 to 2.3, so |t₀| ≈ 2 is "borderline"; |t₀| &lt; 1 almost surely does not reject; |t₀| &gt; 3 almost surely rejects.</li>
<li>One-sided H₁ with t₀ going AGAINST H₁ ⇒ fail to reject, P &gt; 0.5. No lookup needed.</li>
<li>P-value ∈ [0, 1]; one-sided P = ½ two-sided P; when two options differ exactly by "doubling", the answer is usually one of them: decide whether H₁ is one- or two-sided.</li>
<li>Separate three kinds of error: wrong t₀ (forgot √n, used s/n, wrong sign), wrong cut-off (ν = n, α instead of α/2, z instead of t), wrong conclusion (compared the wrong way, turned "reject" into "accept").</li>
</ul>
<p><strong>(d) Common traps:</strong> using z when only s is given; looking up row n instead of n − 1; forgetting to halve α for two-sided tests; wrong tail when t₀ is negative; writing "P = 0.0245" from a table; saying "accept H₀".</p>

<h3>How it works at a company</h3>
<p>Scenario (assumed numbers): a startup's backend team promises customers that "the mean response time of the ordering API is no more than 95 ms". You export the reverse-proxy log (or the output of a load-test tool such as k6 or JMeter) and obtain 40 response times from a trial run. To find out whether "the true mean exceeds 95 ms" you follow exactly the procedure of this lesson.</p>
<ul>
<li><strong>Excel/Google Sheets:</strong> <code>=AVERAGE(A2:A41)</code>, <code>=STDEV.S(A2:A41)</code> (divides by n − 1), <code>=COUNT(A2:A41)</code>; then t₀ = (x̄ − 95)/(s/SQRT(n)) and right-tail P = <code>=T.DIST.RT(t₀, n − 1)</code>.</li>
<li><strong>SQL (PostgreSQL):</strong> <code>SELECT AVG(ms), STDDEV_SAMP(ms), COUNT(*) FROM requests WHERE …</code> then compute t₀ in the application layer.</li>
<li><strong>Plain Python:</strong> program 11 below uses <code>statistics.mean</code>, <code>statistics.stdev</code> and <code>t_cdf</code> from tk.py.</li>
</ul>
<pre><code class="language-python">import random
from statistics import mean, median, stdev
from math import log
from tk import *

random.seed(7)
lat = [random.lognormvariate(4.7, 0.35) for _ in range(40)]
n = len(lat)
print("n =", n, "| trung binh =", round(mean(lat), 2), "ms | trung vi =", round(median(lat), 2), "ms | max =", round(max(lat), 2), "ms | s =", round(stdev(lat), 2))
mu0 = 95
se = stdev(lat) / n ** 0.5
t0 = (mean(lat) - mu0) / se
print("Kiem dinh H0: mu = 95 ms, H1: mu &gt; 95 ms")
print("  t0 =", round(t0, 4), "| nu =", n - 1, "| P =", round(1 - t_cdf(t0, n - 1), 4))
print("Cong thuc Excel tuong ung: T.DIST.RT(t0, nu) cho P mot phia phai")
loglat = [log(x) for x in lat]
m0 = log(mu0)
se2 = stdev(loglat) / n ** 0.5
t2 = (mean(loglat) - m0) / se2
print("Tren thang log: trung binh log =", round(mean(loglat), 4), "| ln(95) =", round(m0, 4))
print("  t0 =", round(t2, 4), "| P =", round(1 - t_cdf(t2, n - 1), 4))</code></pre>
<div class="out">n = 40 | trung binh = 102.56 ms | trung vi = 89.6 ms | max = 197.79 ms | s = 33.31
Kiem dinh H0: mu = 95 ms, H1: mu &gt; 95 ms
  t0 = 1.4358 | nu = 39 | P = 0.0795
Cong thuc Excel tuong ung: T.DIST.RT(t0, nu) cho P mot phia phai
Tren thang log: trung binh log = 4.5809 | ln(95) = 4.5539
  t0 = 0.5374 | P = 0.297</div>
<p>Reading the result: the mean is 102.56 ms but the median is only 89.6 ms and the maximum is almost 198 ms, so the data are right-skewed. The test on the mean gives t₀ = 1.4358, P = 0.0795: at α = 0.05 there is not enough evidence that the mean exceeds 95 ms (the data come from a seeded random generator, only to illustrate). Three real-world lessons:</p>
<ul>
<li><strong>A test on the mean is not a test on p95.</strong> Many real SLAs are written with percentiles (p95, p99), which are much harder to test with a t formula; if the promise is a p95 you need another method (bootstrap, or count the share of slow requests and use lesson 8.5).</li>
<li><strong>Latency data are right-skewed:</strong> with small samples do not trust t₀ blindly; look at a chart and compare the mean with the median. Moving to the log scale changes the question (it compares the geometric mean/median, not the mean; see the last lines of the output).</li>
<li><strong>"Statistically significant" ≠ "important":</strong> with a huge n even a 0.3 ms difference gives a tiny P. Always report the size of the difference (x̄ − μ₀) and the confidence interval.</li>
</ul>
<p>To learn real performance measurement in depth: the course <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>, and <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a> for watching an API in production. The groundwork of t-tests inside A/B tests is in the course <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-3-cac-kiem-dinh">Statistics &amp; Data Science lesson 5.3</a>.</p>

<h3>What the interviewer will ask</h3>
<ul>
<li><strong>"When do you use a t-test and when a z-test?"</strong> Answer: z when the population σ is known (rare); t when you only have s from the sample, with n − 1 degrees of freedom. Because s is random too, the tails are heavier; for large n the two nearly coincide.</li>
<li><strong>"What does p = 0.03 mean?"</strong> Answer: if H₀ is true, the probability of seeing data at least this extreme is 3%. It is not the probability that H₀ is true.</li>
<li><strong>"Response times are right-skewed; can you still use a t-test?"</strong> Answer: with large n the CLT makes x̄ close to normal so it works for a question about the mean; with small n or a p95-type promise use another method such as a bootstrap; always report a confidence interval.</li>
</ul>

<h3>★ Advanced / beyond the syllabus (not examined)</h3>
<ul>
<li><strong>History:</strong> the t distribution was published by William Sealy Gosset in 1908 under the pen name "Student"; he worked at the Guinness brewery and needed to draw inferences from very small samples. The name "Student's t" comes from that (see the Gosset Wikipedia page in the links at the end).</li>
<li><strong>Power:</strong> when σ is unknown the t-test has LOWER power than the "magical" z-test that knows σ, because it pays for estimating s. Program 12 simulates it: with true μ = μ₀ + 0.5σ and n = 5, z reaches about 0.30 and t about 0.24; at n = 40 both are 0.93. The exact formula uses the non-central t distribution, beyond the syllabus.</li>
<li><strong>When data are not normal and n is small:</strong> non-parametric tests (Wilcoxon) or the bootstrap.</li>
</ul>
<pre><code class="language-python">import random
from statistics import mean, stdev
from tk import *

random.seed(2911)
trials, alpha, delta = 20000, 0.05, 0.5
print("Luc kiem dinh (power) khi mu that = mu0 + 0.5 sigma, kiem dinh mot phia alpha = 0.05, sigma = 1")
print("n | luc cua kiem dinh z (biet sigma) | luc cua kiem dinh t (chua biet)")
for n in (5, 10, 20, 40):
    zc = z_ppf(1 - alpha)
    tc = t_ppf(1 - alpha, n - 1)
    dz = dt = 0
    for _ in range(trials):
        x = [random.gauss(delta, 1) for _ in range(n)]
        m = mean(x)
        if m / (1 / n ** 0.5) &gt; zc:
            dz += 1
        if m / (stdev(x) / n ** 0.5) &gt; tc:
            dt += 1
    print(n, "|", round(dz / trials, 4), "|", round(dt / trials, 4))</code></pre>
<div class="out">Luc kiem dinh (power) khi mu that = mu0 + 0.5 sigma, kiem dinh mot phia alpha = 0.05, sigma = 1
n | luc cua kiem dinh z (biet sigma) | luc cua kiem dinh t (chua biet)
5 | 0.3017 | 0.2394
10 | 0.4741 | 0.429
20 | 0.7232 | 0.6978
40 | 0.9349 | 0.9274</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Scenario (assumed numbers): your SWP391 project promises a mean CI build time of 8.0 minutes. You time 8 builds (minutes): 8.6, 8.1, 9.0, 8.4, 8.8, 7.9, 8.7, 8.5. Assume approximate normality. Write H₀ and H₁ (you suspect the pipeline is slower than 8.0 minutes) and choose α = 0.05.</li>
<li>On paper: compute x̄, Σ(xᵢ − x̄)², s, s/√n, t₀ and ν.</li>
<li>Look up row ν = 7: compare t₀ with t<sub>0.05,7</sub> = 1.895, then bracket t₀ between two cells to read the interval for P (use columns 0.005 and 0.001).</li>
<li>Save as <code>10-thuc-hanh.py</code> (same folder as tk.py), run <code>python3 10-thuc-hanh.py</code> to compare: the exact P, and the P you would get by wrongly using z.</li>
<li>Write two conclusions: at α = 0.05; and whether the 99% two-sided confidence interval contains 8.0.</li>
</ol>
<p><strong>Done when:</strong> x̄ = 8.5, s = 0.3625, s/√n = 0.1282, t₀ = 3.9009, ν = 7; t₀ &gt; 1.895 ⇒ reject H₀; by hand 0.001 &lt; P &lt; 0.005 and Python P = 0.0029 (the wrongly used z gives P = 0.00005, far smaller than the true value); the 99% confidence interval is (8.051, 8.949), which does not contain 8.0.</p></div>
<pre><code class="language-python">from statistics import mean, stdev
from tk import *

builds = [8.6, 8.1, 9.0, 8.4, 8.8, 7.9, 8.7, 8.5]
mu0, alpha = 8.0, 0.05
n = len(builds)
xbar = mean(builds)
s = stdev(builds)
se = s / n ** 0.5
t0 = (xbar - mu0) / se
nu = n - 1
print("n =", n, "| xbar =", round(xbar, 4), "| s =", round(s, 4), "| s/sqrt(n) =", round(se, 4))
print("t0 =", round(t0, 4), "| nu =", nu)
print("t_0.05,7 =", round(t_ppf(0.95, nu), 3), "| t0 &gt; t_0.05,7 ?", t0 &gt; t_ppf(0.95, nu))
for c in (0.005, 0.001, 0.0005):
    print("t_" + str(c) + ",7 =", round(t_ppf(1 - c, nu), 3))
p = 1 - t_cdf(t0, nu)
print("P-value chinh xac (phia phai) =", round(p, 4))
print("Neu nham dung z: P =", format(1 - z_cdf(t0), ".5f"), "(nho hon P that cua t:", round(p, 4), ")")
tc = t_ppf(0.995, nu)
print("Khoang tin cay t 99% hai phia: (", round(xbar - tc * se, 3), ",", round(xbar + tc * se, 3), ")")</code></pre>
<div class="out">n = 8 | xbar = 8.5 | s = 0.3625 | s/sqrt(n) = 0.1282
t0 = 3.9009 | nu = 7
t_0.05,7 = 1.895 | t0 &gt; t_0.05,7 ? True
t_0.005,7 = 3.499
t_0.001,7 = 4.785
t_0.0005,7 = 5.408
P-value chinh xac (phia phai) = 0.0029
Neu nham dung z: P = 0.00005 (nho hon P that cua t: 0.0029 )
Khoang tin cay t 99% hai phia: ( 8.051 , 8.949 )</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">t-test</span><span class="v">a test of μ when σ is unknown: t₀ = (x̄ − μ₀)/(s/√n), compared with the t distribution with n − 1 degrees of freedom.</span></div>
<div class="kv"><span class="k">degrees of freedom ν = n − 1</span><span class="v">the row number of the t table; one is lost because x̄ already used one piece of "information" from the sample.</span></div>
<div class="kv"><span class="k">critical value t<sub>α,ν</sub></span><span class="v">the cut-off of the rejection region; two-sided tests use t<sub>α/2,ν</sub>.</span></div>
<div class="kv"><span class="k">P-value interval</span><span class="v">the pair of neighbouring α columns that bracket |t₀| in row ν; double both ends for two-sided.</span></div>
<div class="kv"><span class="k">standard error s/√n</span><span class="v">the wobble of x̄ estimated from the sample.</span></div>
<div class="kv"><span class="k">heavy tails</span><span class="v">the t curve has more area far out than the normal curve; the smaller the sample, the heavier.</span></div>
<div class="kv"><span class="k">type I error rate</span><span class="v">the probability of rejecting H₀ when it is true; using z wrongly pushes it above α.</span></div>
<div class="kv"><span class="k">t_cdf, t_ppf (tk.py)</span><span class="v">F(t) = P(T ≤ t) and its inverse for t<sub>α,ν</sub> = t_ppf(1 − α, ν).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>When σ is unknown use t₀ = (x̄ − μ₀)/(s/√n) with ν = n − 1 degrees of freedom; if H₀ is true and the population is normal then t₀ ~ t(n − 1).</li>
<li>Rejection rule: t₀ &gt; t<sub>α,n−1</sub> (right), t₀ &lt; −t<sub>α,n−1</sub> (left), |t₀| &gt; t<sub>α/2,n−1</sub> (two-sided). Always use row n − 1, not n.</li>
<li>P from the t table is an INTERVAL: bracket |t₀| between two cells of row ν, read the two α columns; double both ends for two-sided; compare α with the interval.</li>
<li>Python gives the exact P: 1 − F(t₀), F(t₀), 2[1 − F(|t₀|)] with F = t_cdf; Excel T.DIST.RT, T.DIST.2T.</li>
<li>Big trap: using z when n is small and σ is unknown pushes the false-rejection rate above α (n = 5: about 0.125 instead of 0.05); if the exam gives s or a t value ⇒ use t.</li>
<li>Always conclude in words in context; "fail to reject" is not "accept H₀"; "statistically significant" is not necessarily important.</li>
</ul>
<a class="link-card" href="https://en.wikipedia.org/wiki/Student%27s_t-distribution" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Student's t-distribution (Wikipedia)</span><span class="lc-sub">Shape, degrees of freedom, why the tails are heavy, and when t is close to normal.</span></span></a>
<a class="link-card" href="https://en.wikipedia.org/wiki/William_Sealy_Gosset" target="_blank" rel="noopener"><span class="lc-ico">🍺</span><span class="lc-body"><span class="lc-title">William Sealy Gosset (Wikipedia)</span><span class="lc-sub">The man behind the t distribution, his pen name "Student" and his work at Guinness.</span></span></a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener"><span class="lc-ico">🐍</span><span class="lc-body"><span class="lc-title">Python statistics</span><span class="lc-sub">mean and stdev (sample version, divides by n − 1) used in every program of the lesson.</span></span></a>
<a class="link-card" href="/exam?course=MAS291"><span class="lc-ico">📝</span><span class="lc-body"><span class="lc-title">Practise MAS291 papers in the Exam Room</span><span class="lc-sub">Practise real PT/FE papers on hypothesis testing, with answers and worked solutions.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 8 · Bài 8.4 · Montgomery mục 9.3 — Tests on the Mean of a Normal Distribution, Variance Unknown (kiểm định trung bình khi chưa biết phương sai) · FLM buổi 45</span>
<h2>Kiểm định t: thay σ bằng s thì z₀ biến thành t₀ với n − 1 bậc tự do, và bảng t chỉ cho P-value dưới dạng một khoảng</h2>
<p class="lead">Ở bài 8.3 bạn kiểm định μ khi BIẾT σ. Đời thật hầu như không ai biết σ, chỉ có mẫu và độ lệch chuẩn mẫu s. Bài này dạy kiểm định t: công thức t₀ = (x̄ − μ₀)/(s/√n), vì sao phải tra bảng t với n − 1 bậc tự do, cách đọc P-value từ bảng t (chỉ ra một khoảng như 0.01 &lt; P &lt; 0.025), cách tính P chính xác bằng Python, và cái bẫy lớn nhất: dùng z khi n nhỏ và σ chưa biết sẽ bác bỏ H₀ nhầm nhiều hơn mức α bạn tưởng.</p>
<div class="callout ok"><strong>Phần này ứng với:</strong> Montgomery &amp; Runger mục <strong>9.3 Tests on the Mean of a Normal Distribution, Variance Unknown</strong> (số mục con có thể lệch chút giữa các bản in). FLM <strong>buổi 45</strong> (nằm trong khối buổi 41–46 của Chương 9 Montgomery, CLO8); trên web chương này là Chương 8. Cần nhớ từ trước: logic H₀/H₁, α, một phía/hai phía ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-2-nen-kiem-dinh">bài 8.2</a>; quy trình 7 bước, giá trị tới hạn và P-value của kiểm định z ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-3-kiem-dinh-z">bài 8.3</a>; phân phối t, bậc tự do và cách tra bảng t ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-4-ci-t">bài 7.4</a>; phân phối của x̄ ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-4-clt-di-sau">bài 6.4</a>. Bài sau: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-5-kiem-dinh-ty-le">bài 8.5 (kiểm định tỷ lệ)</a>; so sánh hai trung bình bằng t ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-5-hai-trung-binh-t">bài 9.5</a>.</div>

<h3>0. Đọc ký hiệu và từ khoá trước khi vào bài</h3>
<p>Mỗi ký hiệu là một câu nói thường. Đọc to từng dòng một lần.</p>
<div class="kv-grid">
<div class="kv"><span class="k">t₀ (đọc "t không"), test statistic (thống kê kiểm định)</span><span class="v">con số tính từ mẫu, đo x̄ cách μ₀ bao nhiêu "bước", mỗi bước dài s/√n. Giống z₀ nhưng dùng s thay cho σ.</span></div>
<div class="kv"><span class="k">s, sample standard deviation (độ lệch chuẩn mẫu)</span><span class="v">s = √(Σ(xᵢ − x̄)² / (n − 1)). Σ đọc là "xích-ma", nghĩa là cộng hết lại. Chia cho n − 1 chứ không chia n (bài 5.3).</span></div>
<div class="kv"><span class="k">s/√n, standard error (sai số chuẩn ước lượng)</span><span class="v">"độ lắc" của x̄ mà bạn ƯỚC LƯỢNG được từ mẫu. Đọc: ét chia căn n.</span></div>
<div class="kv"><span class="k">ν (đọc "nuy"), degrees of freedom (bậc tự do)</span><span class="v">số chỉ "hàng" trong bảng t. Với kiểm định một trung bình: ν = n − 1.</span></div>
<div class="kv"><span class="k">t<sub>α,ν</sub> (đọc "t an-pha, nuy"), critical value (giá trị tới hạn)</span><span class="v">điểm sao cho diện tích đuôi PHẢI của phân phối t với ν bậc tự do bằng α. Ví dụ t<sub>0.025,15</sub> = 2.131.</span></div>
<div class="kv"><span class="k">P-value (giá trị P)</span><span class="v">diện tích đuôi từ t₀ ra xa, theo hướng H₁. Bảng t cho một KHOẢNG của P, Python cho giá trị chính xác.</span></div>
<div class="kv"><span class="k">F(t) (đọc "ép của t"), t_cdf</span><span class="v">diện tích dưới đường t từ −∞ tới t, tức P(T ≤ t). Trong tk.py là hàm t_cdf(t, ν).</span></div>
<div class="kv"><span class="k">upper / lower / two-tailed</span><span class="v">phía phải (H₁: μ &gt; μ₀) / phía trái (H₁: μ &lt; μ₀) / hai phía (H₁: μ ≠ μ₀).</span></div>
</div>
<p>Từ khoá tiếng Anh trong đề báo hiệu dạng bài:</p>
<table>
<thead><tr><th>Từ khoá trong đề</th><th>Nghĩa</th><th>Việc phải làm</th></tr></thead>
<tbody>
<tr><td>sample standard deviation s / "the standard deviation of the sample is…"</td><td>độ lệch chuẩn của MẪU</td><td>σ chưa biết ⇒ dùng t với n − 1 bậc tự do (bài này)</td></tr>
<tr><td>population standard deviation σ / "σ is known"</td><td>độ lệch chuẩn của TỔNG THỂ đã biết</td><td>dùng z (bài 8.3), không dùng t</td></tr>
<tr><td>assume the population is normal / approximately normally distributed</td><td>giả sử tổng thể chuẩn</td><td>điều kiện để t₀ đúng là phân phối t khi n nhỏ</td></tr>
<tr><td>degrees of freedom / t<sub>0.025;34</sub> cho sẵn</td><td>bậc tự do / giá trị tra bảng t đề đã cho</td><td>đề đưa số t thì dùng t, kể cả khi n = 35</td></tr>
<tr><td>at least / no more than / does not exceed / claims that</td><td>ít nhất / không quá / không vượt quá / khẳng định rằng</td><td>cách đặt H₀, H₁ (bài 8.2, mục 3)</td></tr>
<tr><td>is there sufficient evidence / can we reject H₀ / is it reasonable to conclude</td><td>có đủ bằng chứng không / bác bỏ được H₀ không / kết luận vậy có hợp lý không</td><td>đang hỏi: bác bỏ H₀ hay không bác bỏ</td></tr>
<tr><td>test statistic / P-value / critical value</td><td>thống kê kiểm định / giá trị P / giá trị tới hạn</td><td>tính t₀ / diện tích đuôi / tra t<sub>α,ν</sub></td></tr>
</tbody>
</table>

<h3>1. Trực giác: s cũng là một con số ngẫu nhiên, nên "bước chân" bị co giãn</h3>
<p>Ở bài 8.3, nếu H₀ đúng thì x̄ lắc quanh μ₀ với độ lắc σ/√n, và z₀ = (x̄ − μ₀)/(σ/√n) là phân phối chuẩn tắc. Mẫu số σ/√n là một con số CỐ ĐỊNH, ai cũng biết. Bây giờ bạn không biết σ. Cách tự nhiên nhất là thay σ bằng s, tính từ chính mẫu đó:</p>
<div class="formula"><span class="lbl">Thống kê kiểm định t₀ (Montgomery, mục 9.3)</span>t₀ = (x̄ − μ₀) / (s / √n)<br>bậc tự do ν = n − 1</div>
<ul>
<li><strong>x̄ − μ₀ (tử số):</strong> mẫu lệch khỏi giá trị H₀ bao nhiêu, có dấu (dương: x̄ lớn hơn μ₀).</li>
<li><strong>s/√n (mẫu số):</strong> sai số chuẩn ƯỚC LƯỢNG, tức "một bước chân" mà bạn đoán từ mẫu.</li>
<li><strong>n:</strong> số quan sát trong mẫu. ν = n − 1 là số chỉ hàng của bảng t.</li>
<li><strong>Điều kiện dùng:</strong> mẫu ngẫu nhiên; σ CHƯA biết; tổng thể xấp xỉ chuẩn (Montgomery giả định chuẩn; n lớn thì chịu được lệch nhẹ, mục 7). Nếu H₀ đúng và tổng thể chuẩn thì t₀ có phân phối t với n − 1 bậc tự do. Khi σ biết thì KHÔNG dùng công thức này, dùng z₀ (bài 8.3).</li>
</ul>
<p>Chỗ tinh tế: s KHÔNG phải hằng số. Mỗi mẫu cho một s khác nhau. Với n = 5, s có thể chỉ bằng nửa σ thật, hoặc gấp rưỡi. Khi s tình cờ nhỏ, mẫu số s/√n nhỏ, t₀ phình to và trông như "bằng chứng mạnh" dù H₀ vẫn đúng. Tử số và mẫu số đều dao động, nên t₀ có nhiều khả năng cho giá trị lớn hơn z₀: đuôi của phân phối t DÀY hơn đuôi chuẩn. Muốn giữ đúng xác suất sai lầm loại I = α, vạch bác bỏ phải đặt xa hơn: dùng t<sub>α,n−1</sub> thay cho z<sub>α</sub>.</p>
<p><strong>Liên tưởng đời thường.</strong> Bạn đo chiều dài bàn học ở ký túc xá bằng thước. Nếu thước là thước thép, độ chính xác của nó đã biết (như σ đã biết) nên bạn tin ngay phép đo. Nếu thước làm bằng dây chun mà bạn phải tự ước lượng độ giãn của nó bằng chính vài lần đo của mình (như s), thì bạn phải khoan dung hơn: một kết quả "lạ" có thể chỉ do thước giãn. Phân phối t là "mức khoan dung" đó. Càng đo nhiều lần (n lớn), bạn càng biết rõ độ giãn, và mức khoan dung càng giảm.</p>
<p><strong>Nếu… thì sao?</strong> (a) n lớn: s gần σ, đuôi t mỏng dần, t₀ gần như z₀; ở n = 40 vạch hai phía 5% là 2.023 so với 1.960 (mục 3). (b) n nhỏ như 3: ν = 2, vạch hai phía 5% là 4.303, rất xa 1.96: với 3 quan sát bạn cần lệch RẤT nhiều mới dám bác bỏ. (c) ν = 1 (n = 2): đường t là phân phối Cauchy, đuôi dày đến mức không có kỳ vọng; vạch hai phía 5% là 12.706. (d) ν → ∞: t trở thành chuẩn tắc, hàng cuối của bảng t chính là bảng z.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Không biết σ</span><span class="lz-d">Chỉ có mẫu: tính x̄ và s (chia n − 1).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Thay σ bằng s</span><span class="lz-d">t₀ = (x̄ − μ₀)/(s/√n): mẫu số cũng là số ngẫu nhiên.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Tra t chứ không tra z</span><span class="lz-d">t₀ ~ t với ν = n − 1 khi H₀ đúng: đuôi dày hơn chuẩn.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Quyết định</span><span class="lz-d">So t₀ với t<sub>α,ν</sub> hoặc tính P rồi so với α.</span></div>
</div>

<h3>2. Quy trình 7 bước của Montgomery, phiên bản kiểm định t</h3>
<p>Khung 7 bước giống hệt bài 8.3. Chỉ hai chỗ đổi: bước 5 (công thức t₀) và bước 6 (tra bảng t với ν = n − 1). Bước 4–6 là "đặt luật chơi" TRƯỚC khi nhìn số.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Parameter of interest — tham số quan tâm</div><div class="lz-nsub">μ là gì, đơn vị gì (vd μ = thời gian phản hồi trung bình, ms).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Null hypothesis — H₀: μ = μ₀</div><div class="lz-nsub">Luôn dấu =, μ₀ là con số trong cam kết/đề.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Alternative hypothesis — H₁</div><div class="lz-nsub">μ ≠ μ₀, μ &gt; μ₀ hoặc μ &lt; μ₀, chọn từ CÂU CHỮ của đề.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Significance level — α</div><div class="lz-nsub">Đề cho (0.05, 0.01, 0.10…).</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Test statistic — t₀ = (x̄ − μ₀)/(s/√n)</div><div class="lz-nsub">Viết công thức, ghi ν = n − 1.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Reject H₀ if — luật bác bỏ</div><div class="lz-nsub">t₀ &gt; t<sub>α,n−1</sub> (phải), t₀ &lt; −t<sub>α,n−1</sub> (trái), |t₀| &gt; t<sub>α/2,n−1</sub> (hai phía); hoặc P &lt; α.</div></div></div>
<div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Computations &amp; conclusion — tính và kết luận</div><div class="lz-nsub">Thay số, so, rồi kết luận bằng LỜI trong ngữ cảnh bài toán.</div></div></div>
</div>

<h3>3. Cách 1 — so t₀ với giá trị tới hạn t<sub>α,n−1</sub> từ bảng t</h3>
<p>Làm đúng như z, chỉ thay vạch z bằng vạch t ở hàng ν = n − 1 của bảng t:</p>
<div class="formula"><span class="lbl">Luật bác bỏ H₀ (Montgomery, mục 9.3)</span>H₁: μ &gt; μ₀ ⇒ bác bỏ khi t₀ &gt; t<sub>α,n−1</sub><br>H₁: μ &lt; μ₀ ⇒ bác bỏ khi t₀ &lt; −t<sub>α,n−1</sub><br>H₁: μ ≠ μ₀ ⇒ bác bỏ khi |t₀| &gt; t<sub>α/2,n−1</sub></div>
<ul>
<li><strong>t<sub>α,n−1</sub>:</strong> số ở hàng ν = n − 1, cột α của bảng t (α là diện tích đuôi PHẢI).</li>
<li><strong>|t₀|:</strong> giá trị tuyệt đối của t₀, đọc là "mô-đun t không" (bỏ dấu âm).</li>
<li><strong>Hai phía:</strong> chia α làm hai, mỗi đuôi α/2, nên cột tra là α/2 (α = 0.05 thì tra cột 0.025).</li>
<li><strong>Không bác bỏ</strong> không có nghĩa "chấp nhận H₀": chỉ là chưa đủ bằng chứng (bài 8.2).</li>
</ul>
<p>Bảng thu gọn bên dưới (in từ chương trình, khớp bảng tra của Montgomery tới 3 chữ số thập phân). Hàng cuối z là hàng ν = ∞.</p>
<pre><code class="language-python">from tk import *

alphas = (0.10, 0.05, 0.025, 0.01, 0.005)
print("Bang gia tri toi han t_alpha,nu (cot = alpha o duoi phai, hang = nu = n - 1)")
print("  nu  " + "  ".join(f"a={a:&lt;6}" for a in alphas))
for nu in (4, 7, 8, 9, 11, 15, 19, 24, 29, 39):
    print(f"{nu:4d}  " + "  ".join(f"{t_ppf(1 - a, nu):8.3f}" for a in alphas))
print("   z  " + "  ".join(f"{z_ppf(1 - a):8.3f}" for a in alphas))
print("Ba dang vach bac bo cua kiem dinh t, alpha = 0.05, nu = 15")
print("  H1: mu &gt; mu0 -&gt; bac bo khi t0 &gt;", round(t_ppf(0.95, 15), 3))
print("  H1: mu &lt; mu0 -&gt; bac bo khi t0 &lt;", round(-t_ppf(0.95, 15), 3))
print("  H1: mu != mu0 -&gt; bac bo khi |t0| &gt;", round(t_ppf(0.975, 15), 3))</code></pre>
<div class="out">Bang gia tri toi han t_alpha,nu (cot = alpha o duoi phai, hang = nu = n - 1)
  nu  a=0.1     a=0.05    a=0.025   a=0.01    a=0.005 
   4     1.533     2.132     2.776     3.747     4.604
   7     1.415     1.895     2.365     2.998     3.499
   8     1.397     1.860     2.306     2.896     3.355
   9     1.383     1.833     2.262     2.821     3.250
  11     1.363     1.796     2.201     2.718     3.106
  15     1.341     1.753     2.131     2.602     2.947
  19     1.328     1.729     2.093     2.539     2.861
  24     1.318     1.711     2.064     2.492     2.797
  29     1.311     1.699     2.045     2.462     2.756
  39     1.304     1.685     2.023     2.426     2.708
   z     1.282     1.645     1.960     2.326     2.576
Ba dang vach bac bo cua kiem dinh t, alpha = 0.05, nu = 15
  H1: mu &gt; mu0 -&gt; bac bo khi t0 &gt; 1.753
  H1: mu &lt; mu0 -&gt; bac bo khi t0 &lt; -1.753
  H1: mu != mu0 -&gt; bac bo khi |t0| &gt; 2.131</div>
<p>Đọc bảng: với ν = 15 và α = 0.05 hai phía, cột α/2 = 0.025 cho 2.131, lớn hơn 1.960 của z. Với ν = 8, vạch là 2.306. Hàng nào cũng thế: cùng α, t luôn lớn hơn z, và cách biệt co dần khi ν tăng (ở ν = 39 vạch 0.025 là 2.023).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tra hàng n thay vì hàng n − 1.</strong> Mẫu 16 quan sát thì ν = 15, KHÔNG phải 16. Hàng ν = 16 cho vạch nhỏ hơn một chút (t<sub>0.025,16</sub> = 2.120 so với 2.131) nên t₀ nằm sát vạch có thể bị kết luận ngược. Thói quen: viết "ν = n − 1 = …" ngay dưới công thức t₀ để không quên. Đề trắc nghiệm hay cho cả hai số làm nhiễu (ví dụ t<sub>0.025;19</sub> và t<sub>0.025;20</sub>).</p></div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Đề cho gì</span><span class="lz-v">x̄, s, n, μ₀, α và hướng của H₁</span></div>
<div class="lz-layer"><span class="lz-k">Bạn tính</span><span class="lz-v">s/√n, t₀ = (x̄ − μ₀)/(s/√n), ν = n − 1</span></div>
<div class="lz-layer"><span class="lz-k">Bạn tra</span><span class="lz-v">t<sub>α,ν</sub> (một phía) hoặc t<sub>α/2,ν</sub> (hai phía) ở hàng ν</span></div>
<div class="lz-layer"><span class="lz-k">Bạn so</span><span class="lz-v">t₀ nằm trong miền bác bỏ (đuôi, đúng hướng H₁) ⇒ bác bỏ H₀</span></div>
</div>

<h3>4. Cách 2 — P-value từ bảng t chỉ là một KHOẢNG: cách đọc</h3>
<p>Bảng z có hàng nghìn ô nên tra được P gần chính xác. Bảng t thì KHÁC: mỗi hàng ν chỉ có chừng chục cột α (0.10, 0.05, 0.025, 0.01, 0.005, 0.0025, …) vì cho mọi ν mà ghi hết thì bảng dài vô tận. Vì vậy t₀ của bạn thường rơi GIỮA hai ô liền kề, và bạn chỉ kết luận được P nằm giữa hai cột đó. Cách đọc:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chọn hàng</span><span class="lz-d">ν = n − 1.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Kẹp |t₀|</span><span class="lz-d">Tìm hai ô liền nhau trên hàng ν sao cho ô trái ≤ |t₀| &lt; ô phải.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đọc hai cột α</span><span class="lz-d">Ô trái ứng α lớn hơn, ô phải ứng α nhỏ hơn: P một phía nằm giữa hai α đó.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Hai phía thì nhân đôi</span><span class="lz-d">Nhân đôi CẢ HAI đầu của khoảng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">So với α</span><span class="lz-d">α nằm ngoài khoảng ⇒ kết luận chắc chắn; α nằm trong khoảng ⇒ bảng không đủ.</span></div>
</div>
<p><strong>Ví dụ đọc.</strong> n = 16 nên ν = 15; trên hàng này bảng có …, 2.131 (cột 0.025), 2.602 (cột 0.01), … Nếu t₀ = 2.1429 thì 2.131 &lt; 2.1429 &lt; 2.602, nên P một phía phải nằm giữa 0.01 và 0.025:</p>
<div class="formula"><span class="lbl">Cách ghi khoảng P</span>t<sub>0.025,15</sub> = 2.131 &lt; t₀ = 2.1429 &lt; t<sub>0.01,15</sub> = 2.602 ⇒ 0.01 &lt; P &lt; 0.025</div>
<p>Tại sao ô lớn hơn lại ứng với α nhỏ hơn? Vì càng ra xa phía đuôi thì diện tích đuôi càng bé: t₀ lớn hơn thì "cực đoan" hơn, hiếm hơn. Nếu đề hỏi hai phía thì nhân đôi: 0.02 &lt; P &lt; 0.05. Nếu đề là phía trái và t₀ âm, dùng |t₀| để tra rồi lấy khoảng như phía phải (đường t đối xứng).</p>
<table>
<thead><tr><th>Khoảng P đọc được</th><th>α = 0.10</th><th>α = 0.05</th><th>α = 0.01</th></tr></thead>
<tbody>
<tr><td>0.01 &lt; P &lt; 0.025</td><td>bác bỏ (P &lt; 0.025 &lt; 0.10)</td><td>bác bỏ (P &lt; 0.025 &lt; 0.05)</td><td>không bác bỏ (P &gt; 0.01)</td></tr>
<tr><td>0.025 &lt; P &lt; 0.05 (một phía)</td><td>bác bỏ</td><td>bác bỏ</td><td>không bác bỏ</td></tr>
<tr><td>0.05 &lt; P &lt; 0.10</td><td>bác bỏ</td><td>không bác bỏ (P &gt; 0.05)</td><td>không bác bỏ</td></tr>
<tr><td>0.10 &lt; P &lt; 0.25</td><td>không bác bỏ</td><td>không bác bỏ</td><td>không bác bỏ</td></tr>
</tbody>
</table>
<p>Khi nào bảng "không đủ"? Khi α nằm TRONG khoảng. Ví dụ với 0.01 &lt; P &lt; 0.025 mà đề cho α = 0.02: P có thể là 0.015 (bác bỏ) hoặc 0.024 (không bác bỏ). Lúc đó dùng Cách 1 với vạch t<sub>0.02,ν</sub> hoặc dùng Python. Trong đề trắc nghiệm hiếm khi đề ép bạn vào tình huống này.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — viết P-value chính xác khi chỉ có bảng.</strong> Từ bảng t bạn KHÔNG được viết "P = 0.0245". Bạn chỉ được viết "0.01 &lt; P &lt; 0.025". Ngược lại, câu hỏi dạng "P-value nằm trong khoảng nào" có đáp án là một khoảng, và các phương án nhiễu hay là khoảng lệch một cột hoặc khoảng đã bị nhân đôi nhầm (mục 🎯).</p></div>

<h3>5. Python tính P chính xác (tk.py)</h3>
<p>Máy tính của bạn không bị giới hạn mấy cột như bảng giấy. Thư viện tk.py của bài này có <code>t_cdf(t, ν)</code> (F(t) = P(T ≤ t)) và <code>t_ppf(p, ν)</code> (làm ngược lại: cho diện tích, ra điểm). Giá trị tới hạn t<sub>α,ν</sub> = <code>t_ppf(1 − α, ν)</code>.</p>
<div class="formula"><span class="lbl">P-value của kiểm định t (F = t_cdf với ν = n − 1)</span>H₁: μ &gt; μ₀: P = 1 − F(t₀)<br>H₁: μ &lt; μ₀: P = F(t₀)<br>H₁: μ ≠ μ₀: P = 2 × [1 − F(|t₀|)]</div>
<ul>
<li><strong>F(t₀):</strong> diện tích dưới đường t (ν bậc tự do) từ −∞ tới t₀.</li>
<li><strong>1 − F(t₀):</strong> diện tích đuôi phải, tức từ t₀ trở đi.</li>
<li><strong>Nhân 2 ở hai phía</strong> vì có hai đuôi đối xứng, mỗi đuôi bằng nhau.</li>
<li><strong>Excel:</strong> P phải = <code>T.DIST.RT(t₀, ν)</code>; P hai phía = <code>T.DIST.2T(ABS(t₀), ν)</code>; vạch một phía = <code>T.INV(1 − α, ν)</code>; vạch hai phía = <code>T.INV.2T(α, ν)</code>.</li>
</ul>
<p>Chương trình dưới in cả khoảng đọc từ bảng và P chính xác cho năm trường hợp, để bạn thấy chúng khớp nhau (P chính xác luôn nằm trong khoảng):</p>
<pre><code class="language-python">from tk import *

cols = [0.25, 0.10, 0.05, 0.025, 0.01, 0.005, 0.0025, 0.001, 0.0005]

def khoang_p(t0, nu):
    a = abs(t0)
    vach = [t_ppf(1 - c, nu) for c in cols]
    if a &lt; vach[0]:
        return (cols[0], None)
    for i in range(len(cols) - 1):
        if vach[i] &lt;= a &lt; vach[i + 1]:
            return (cols[i + 1], cols[i])
    return (None, cols[-1])

def in_khoang(lo, hi):
    if lo is None:
        return "P &lt; " + str(hi)
    if hi is None:
        return "P &gt; " + str(lo)
    return str(lo) + " &lt; P &lt; " + str(hi)

print("Hang nu = 15 cua bang t (cot = alpha o duoi phai):")
for c in cols:
    print("  alpha =", c, "-&gt; t =", round(t_ppf(1 - c, 15), 3))
print("Doc P tu bang: |t0|, nu, loai kiem dinh -&gt; khoang P (mot phia) | khoang P (hai phia = nhan doi) | P chinh xac")
cases = [(2.1429, 15, "H1: mu &gt; mu0"), (2.0, 8, "H1: mu != mu0"), (-3.2727, 9, "H1: mu &lt; mu0"), (1.20, 20, "H1: mu &gt; mu0"), (3.9, 11, "H1: mu != mu0")]
for t0, nu, loai in cases:
    lo, hi = khoang_p(t0, nu)
    mot = in_khoang(lo, hi)
    hai = in_khoang(None if lo is None else 2 * lo, None if hi is None else 2 * hi)
    if "!=" in loai:
        exact = 2 * (1 - t_cdf(abs(t0), nu))
    elif "&gt;" in loai:
        exact = 1 - t_cdf(t0, nu)
    else:
        exact = t_cdf(t0, nu)
    print("t0 =", t0, "| nu =", nu, "|", loai, "|", mot, "|", hai, "| P =", round(exact, 4))</code></pre>
<div class="out">Hang nu = 15 cua bang t (cot = alpha o duoi phai):
  alpha = 0.25 -&gt; t = 0.691
  alpha = 0.1 -&gt; t = 1.341
  alpha = 0.05 -&gt; t = 1.753
  alpha = 0.025 -&gt; t = 2.131
  alpha = 0.01 -&gt; t = 2.602
  alpha = 0.005 -&gt; t = 2.947
  alpha = 0.0025 -&gt; t = 3.286
  alpha = 0.001 -&gt; t = 3.733
  alpha = 0.0005 -&gt; t = 4.073
Doc P tu bang: |t0|, nu, loai kiem dinh -&gt; khoang P (mot phia) | khoang P (hai phia = nhan doi) | P chinh xac
t0 = 2.1429 | nu = 15 | H1: mu &gt; mu0 | 0.01 &lt; P &lt; 0.025 | 0.02 &lt; P &lt; 0.05 | P = 0.0245
t0 = 2.0 | nu = 8 | H1: mu != mu0 | 0.025 &lt; P &lt; 0.05 | 0.05 &lt; P &lt; 0.1 | P = 0.0805
t0 = -3.2727 | nu = 9 | H1: mu &lt; mu0 | 0.0025 &lt; P &lt; 0.005 | 0.005 &lt; P &lt; 0.01 | P = 0.0048
t0 = 1.2 | nu = 20 | H1: mu &gt; mu0 | 0.1 &lt; P &lt; 0.25 | 0.2 &lt; P &lt; 0.5 | P = 0.1221
t0 = 3.9 | nu = 11 | H1: mu != mu0 | 0.001 &lt; P &lt; 0.0025 | 0.002 &lt; P &lt; 0.005 | P = 0.0025</div>
<p>Soi từng dòng: dòng 1 (t₀ = 2.1429, ν = 15, phía phải) cho 0.01 &lt; P &lt; 0.025 và P = 0.0245. Dòng 3 là phía trái nên dùng |t₀| = 3.2727: khoảng 0.0025 &lt; P &lt; 0.005, P = 0.0048. Dòng 5 là hai phía: khoảng một phía 0.001 &lt; P &lt; 0.0025 nhân đôi thành 0.002 &lt; P &lt; 0.005, P chính xác 0.0025.</p>
<div class="callout ok"><strong>Mẹo kiểm nhanh:</strong> P một phía luôn bằng một nửa P hai phía (cùng t₀). Nếu t₀ đi NGƯỢC hướng H₁ (ví dụ H₁: μ &gt; μ₀ mà t₀ âm) thì P &gt; 0.5, không có bằng chứng nào cho H₁ cả.</div>

<h3>6. Bẫy lớn nhất: dùng z khi n nhỏ và σ chưa biết</h3>
<p>"Cùng là chuẩn hoá, dùng z cho lẹ" là lỗi kinh điển. Thiệt hại cụ thể: bạn tưởng α = 0.05, nhưng thật ra bạn bác bỏ nhầm H₀ NHIỀU hơn 5%. Để thấy bằng mắt, mục 🐍 mô phỏng 20000 mẫu với H₀ ĐÚNG (μ thật bằng μ₀), n lần lượt 3, 5, 10, 30, 100, dùng s và hai vạch: vạch z 1.96 (sai) và vạch t (đúng). Kết quả mô phỏng (sau khi bạn chạy chương trình 05):</p>
<table>
<thead><tr><th>n</th><th>bác bỏ nhầm khi dùng z (vạch 1.96)</th><th>bác bỏ nhầm khi dùng t</th><th>lý thuyết của cách dùng z</th></tr></thead>
<tbody>
<tr><td>3</td><td>0.1880</td><td>0.0467</td><td>0.1891</td></tr>
<tr><td>5</td><td>0.1253</td><td>0.0514</td><td>0.1216</td></tr>
<tr><td>10</td><td>0.0779</td><td>0.0475</td><td>0.0816</td></tr>
<tr><td>30</td><td>0.0614</td><td>0.0511</td><td>0.0597</td></tr>
<tr><td>100</td><td>0.0519</td><td>0.0490</td><td>0.0528</td></tr>
</tbody>
</table>
<p>Đọc bảng: với n = 5, dùng z khiến bạn "la cháy nhà" gần 12.5% số lần chứ không phải 5%. Dùng t thì tỉ lệ ở quanh 5% như đã hứa (dao động nhẹ vì mô phỏng chỉ có 20000 mẫu). Khi n = 100 hai cách gần như trùng nhau. Cột lý thuyết là 2 × [1 − F(1.96)] với ν = n − 1, và mô phỏng khớp nó: đây là bằng chứng bằng thực nghiệm rằng phân phối của t₀ là phân phối t chứ không phải chuẩn.</p>
<p><strong>Góc kẻ xấu / sự cố.</strong> Trong thực tế, "dùng thước đo sai" thường dẫn tới việc tự thổi phồng kết quả: đội nào cần "chứng minh" tính năng mới có ích sẽ vô tình (hoặc cố ý) kiểm định với vạch quá dễ. Với mẫu nhỏ, dùng z là cách rẻ nhất để biến nhiễu ngẫu nhiên thành "phát hiện có ý nghĩa thống kê". Bài học: vạch bác bỏ phải đặt TRƯỚC khi nhìn dữ liệu và phải đúng phân phối.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy "n nhỏ, đề cho s" mà vẫn bấm z.</strong> Tín hiệu để dùng t: đề nói "sample standard deviation" hoặc cho s, không cho σ. Nếu đề còn đưa sẵn số t<sub>α;ν</sub> thì chắc chắn dùng t. Dùng z trong trường hợp này thường ra một kết luận NGƯỢC với đáp án (xem ví dụ 2 bên dưới: z bác bỏ, t không bác bỏ).</p></div>

<h3>7. Điều kiện của kiểm định t: tổng thể chuẩn, hay n đủ lớn</h3>
<p>Phân phối t của t₀ được chứng minh cho mẫu từ tổng thể CHUẨN. Với tổng thể không chuẩn:</p>
<ul>
<li><strong>n nhỏ, dữ liệu lệch nặng hoặc có ngoại lệ lớn:</strong> kết quả kiểm định t không đáng tin. Nên nhìn histogram hoặc box plot (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-4-than-la-histogram">bài 5.4</a>, <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-5-tu-phan-vi-box-plot">bài 5.5</a>) trước khi tin.</li>
<li><strong>n lớn:</strong> nhờ CLT (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-4-clt-di-sau">bài 6.4</a>) x̄ gần chuẩn nên kiểm định t chịu được độ lệch vừa phải. Mốc "n ≥ 30" chỉ là quy ước thô, không phải định luật.</li>
<li><strong>Đề thi:</strong> thường ghi "assume the population is normal" hoặc "approximately normally distributed" để bạn dùng t thoải mái.</li>
</ul>
<p>Thời gian phản hồi của API thường lệch phải (nhiều request nhanh, vài request rất chậm). Vì vậy với mẫu nhỏ về API, hãy nhìn trung bình so với trung vị trước khi dựa vào kiểm định t (mục "Ở công ty làm thế nào").</p>

<h3>8. Cây quyết định: z hay t?</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Câu hỏi 1</span><span class="lz-t">Đề cho σ (tổng thể) hay s (mẫu)?</span><span class="lz-d">σ cho sẵn ⇒ z₀ (bài 8.3). Chỉ có s ⇒ câu hỏi 2.</span></div>
<div class="lz-step"><span class="lz-k">Câu hỏi 2</span><span class="lz-t">Tổng thể chuẩn, hoặc n đủ lớn?</span><span class="lz-d">Có ⇒ kiểm định t với ν = n − 1. Không (n nhỏ, lệch nặng) ⇒ ngoài giáo trình.</span></div>
<div class="lz-step"><span class="lz-k">Câu hỏi 3</span><span class="lz-t">H₁ một phía hay hai phía?</span><span class="lz-d">Chọn t<sub>α</sub> hay t<sub>α/2</sub>; P một phía hay nhân đôi.</span></div>
<div class="lz-step"><span class="lz-k">Câu hỏi 4</span><span class="lz-t">Kiểm bằng cách nào?</span><span class="lz-d">Vạch từ bảng (chắc chắn), khoảng P từ bảng (đọc khoảng), hoặc Python (P chính xác).</span></div>
</div>
<p>Chú ý: đề có thể cho CẢ σ lẫn s (ví dụ s dùng để làm nhiễu). Khi đề nói rõ "population standard deviation is known" thì ưu tiên σ và dùng z.</p>

<h3>9. Khoảng tin cậy t và kiểm định t hai phía là hai mặt của một đồng xu</h3>
<p>Giống bài 8.3 mục 6: kiểm định hai phía mức α bác bỏ H₀: μ = μ₀ khi và chỉ khi μ₀ nằm NGOÀI khoảng tin cậy x̄ ± t<sub>α/2,n−1</sub> · s/√n (bài 7.4). Chương trình ở ví dụ 2 minh hoạ: khoảng (49.357, 59.043) chứa 50 và kiểm định không bác bỏ. Điều này chỉ áp cho kiểm định HAI phía; một phía ứng với khoảng một phía (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-khoang-tin-cay-mot-phia">bài 7.2 cũ</a>).</p>

<h3>10. Nếu… thì sao: đổi n, đổi s, đổi hướng</h3>
<ul>
<li><strong>n tăng 4 lần</strong> (cùng x̄, μ₀, s): √n gấp đôi nên t₀ GẤP ĐÔI (16 → 64 cho t₀ từ 1.8 lên 3.6), và đồng thời ν lớn hơn nên vạch t nhỏ lại. Mẫu lớn "thấy" được lệch nhỏ.</li>
<li><strong>s tăng gấp đôi</strong> (dữ liệu nhiễu hơn): s/√n gấp đôi, t₀ giảm một nửa, khó bác bỏ hơn.</li>
<li><strong>Đổi H₁ từ một phía sang hai phía:</strong> vạch xa hơn (t<sub>α/2</sub> thay t<sub>α</sub>), P gấp đôi. Cùng một dữ liệu có thể bác bỏ ở một phía mà không bác bỏ ở hai phía.</li>
<li><strong>Cùng t₀, đổi ν:</strong> t₀ = 2.0 hai phía cho P = 0.1161 ở ν = 4, 0.0805 ở ν = 8, 0.0549 ở ν = 29, 0.0455 với z (chương trình 06).</li>
</ul>

<h3>✍ Ví dụ tính tay</h3>
<p><strong>Ví dụ 1 — API có đạt cam kết không (một phía, bảng t cho khoảng P).</strong> Đội backend cam kết thời gian phản hồi TRUNG BÌNH của endpoint /api/orders <em>không quá</em> 120 ms. Đo ngẫu nhiên 16 request: x̄ = 127.5 ms, s = 14.0 ms. Giả sử thời gian xấp xỉ chuẩn. Với α = 0.05, có đủ bằng chứng nói endpoint CHẬM hơn cam kết không? (Số giả định, chỉ để học.)</p>
<p><em>Nhận diện dạng:</em> chỉ có s (không cho σ), mẫu nhỏ, tổng thể chuẩn ⇒ kiểm định t, ν = 15. "Is there sufficient evidence … slower" ⇒ H₁: μ &gt; 120.</p>
<ol>
<li>Tham số: μ = thời gian phản hồi trung bình (ms). H₀: μ = 120; H₁: μ &gt; 120; α = 0.05.</li>
<li>t₀ = (x̄ − μ₀)/(s/√n), ν = n − 1 = 15.</li>
<li>s/√n = 14.0/√16 = 14.0/4 = 3.5.</li>
<li>t₀ = (127.5 − 120)/3.5 = 7.5/3.5 = <strong>2.1429</strong>.</li>
<li>Cách 1: t<sub>0.05,15</sub> = 1.753; 2.1429 &gt; 1.753 ⇒ bác bỏ H₀.</li>
<li>Cách 2: hàng ν = 15 có 2.131 (cột 0.025) và 2.602 (cột 0.01); 2.131 &lt; 2.1429 &lt; 2.602 ⇒ <strong>0.01 &lt; P &lt; 0.025</strong>. P &lt; 0.025 &lt; 0.05 ⇒ bác bỏ H₀. Python: P = <strong>0.0245</strong>.</li>
</ol>
<p><em>Kết luận bằng lời:</em> ở mức 5%, có đủ bằng chứng rằng thời gian phản hồi trung bình lớn hơn 120 ms. Nhưng t₀ chỉ vừa vượt vạch 2.131 của 0.025, nên ở α = 0.01 thì KHÔNG đủ (P = 0.0245 &gt; 0.01). Nếu dùng z (sai) bạn sẽ có P = 0.0161, tự tin hơn thực tế.</p>
<pre><code class="language-python">from tk import *

mu0, n, xbar, s, alpha = 120, 16, 127.5, 14.0, 0.05
se = s / n ** 0.5
t0 = (xbar - mu0) / se
nu = n - 1
print("n =", n, "| bac tu do nu = n - 1 =", nu)
print("sai so chuan s/sqrt(n) =", round(se, 4))
print("t0 = (xbar - mu0)/(s/sqrt(n)) =", round(t0, 4))
print("Cach 1: gia tri toi han")
print("  t_0.05,15 =", round(t_ppf(1 - 0.05, nu), 3), "| t_0.025,15 =", round(t_ppf(1 - 0.025, nu), 3), "| t_0.01,15 =", round(t_ppf(1 - 0.01, nu), 3))
print("  t0 &gt; t_0.05,15 ?", t0 &gt; t_ppf(1 - alpha, nu))
p = 1 - t_cdf(t0, nu)
print("Cach 2: P-value chinh xac (phia phai) =", round(p, 4))
print("  0.01 &lt; P &lt; 0.025 ?", 0.01 &lt; p &lt; 0.025)
print("  P &lt; alpha =", alpha, "?", p &lt; alpha)
print("So voi z (SAI vi sigma chua biet): P =", round(1 - z_cdf(t0), 4))</code></pre>
<div class="out">n = 16 | bac tu do nu = n - 1 = 15
sai so chuan s/sqrt(n) = 3.5
t0 = (xbar - mu0)/(s/sqrt(n)) = 2.1429
Cach 1: gia tri toi han
  t_0.05,15 = 1.753 | t_0.025,15 = 2.131 | t_0.01,15 = 2.602
  t0 &gt; t_0.05,15 ? True
Cach 2: P-value chinh xac (phia phai) = 0.0245
  0.01 &lt; P &lt; 0.025 ? True
  P &lt; alpha = 0.05 ? True
So voi z (SAI vi sigma chua biet): P = 0.0161</div>

<p><strong>Ví dụ 2 — hai phía, mẫu nhỏ: z bác bỏ nhưng t thì không.</strong> Sau khi nâng cấp driver kết nối DB của một dịch vụ Spring Boot, truy vấn "lấy danh sách môn học" trước đó có thời gian trung bình 50 ms. Đo 9 lần sau nâng cấp: x̄ = 54.2 ms, s = 6.3 ms. Giả sử chuẩn. Ở α = 0.05, thời gian trung bình có <em>khác</em> 50 ms không? (Số giả định.)</p>
<p><em>Nhận diện dạng:</em> "khác" ⇒ hai phía; chỉ có s, n = 9 ⇒ t với ν = 8.</p>
<ol>
<li>H₀: μ = 50; H₁: μ ≠ 50; α = 0.05.</li>
<li>s/√n = 6.3/√9 = 6.3/3 = 2.1.</li>
<li>t₀ = (54.2 − 50)/2.1 = 4.2/2.1 = <strong>2.0</strong>.</li>
<li>Hai phía: vạch t<sub>0.025,8</sub> = 2.306. |t₀| = 2.0 &lt; 2.306 ⇒ KHÔNG bác bỏ H₀.</li>
<li>Khoảng P: hàng ν = 8 có 1.860 (cột 0.05) và 2.306 (cột 0.025) ⇒ một phía 0.025 &lt; P &lt; 0.05 ⇒ hai phía <strong>0.05 &lt; P &lt; 0.10</strong>. Python: P = <strong>0.0805</strong>.</li>
<li>Đối chiếu khoảng tin cậy: 54.2 ± 2.306 × 2.1 = (49.357, 59.043), chứa 50 ⇒ không bác bỏ, nhất quán.</li>
</ol>
<p><em>Kết luận bằng lời:</em> chưa đủ bằng chứng rằng thời gian trung bình đã khác 50 ms. <em>Nếu lỡ dùng z:</em> vạch 1.96 &lt; 2.0 nên "bác bỏ", P giả = 0.0455 &lt; 0.05: kết luận SAI, đúng ngay cái bẫy của mục 6.</p>
<pre><code class="language-python">from tk import *

mu0, n, xbar, s, alpha = 50, 9, 54.2, 6.3, 0.05
se = s / n ** 0.5
t0 = (xbar - mu0) / se
nu = n - 1
print("s/sqrt(n) =", round(se, 4), "| t0 =", round(t0, 4), "| nu =", nu)
t_crit = t_ppf(1 - alpha / 2, nu)
z_crit = z_ppf(1 - alpha / 2)
print("Gia tri toi han hai phia: t_0.025,8 =", round(t_crit, 3), "| z_0.025 =", round(z_crit, 3))
print("Dung t: |t0| &gt; t_0.025,8 ?", abs(t0) &gt; t_crit, "=&gt; khong bac bo H0")
print("Dung z: |t0| &gt; z_0.025 ?", abs(t0) &gt; z_crit, "=&gt; bac bo H0 (KET LUAN SAI)")
p_t = 2 * (1 - t_cdf(abs(t0), nu))
p_z = 2 * (1 - z_cdf(abs(t0)))
print("P hai phia dung t =", round(p_t, 4))
print("P hai phia dung z =", round(p_z, 4))
half = t_crit * se
print("Khoang tin cay t 95%: (", round(xbar - half, 3), ",", round(xbar + half, 3), ")")
print("mu0 = 50 nam trong khoang ?", xbar - half &lt; mu0 &lt; xbar + half)</code></pre>
<div class="out">s/sqrt(n) = 2.1 | t0 = 2.0 | nu = 8
Gia tri toi han hai phia: t_0.025,8 = 2.306 | z_0.025 = 1.96
Dung t: |t0| &gt; t_0.025,8 ? False =&gt; khong bac bo H0
Dung z: |t0| &gt; z_0.025 ? True =&gt; bac bo H0 (KET LUAN SAI)
P hai phia dung t = 0.0805
P hai phia dung z = 0.0455
Khoang tin cay t 95%: ( 49.357 , 59.043 )
mu0 = 50 nam trong khoang ? True</div>

<p><strong>Ví dụ 3 — dữ liệu thô, phía trái, α = 0.01 (cỡ đề FE).</strong> Nhà cung cấp hosting quảng cáo máy chủ xử lý <em>ít nhất</em> 500 request/giây. Bạn chạy load test 10 lần và đo (request/giây): 482, 495, 471, 508, 490, 477, 503, 486, 479, 489. Giả sử xấp xỉ chuẩn. Ở α = 0.01, có đủ bằng chứng nói máy chủ xử lý ít hơn quảng cáo không? (Số giả định.)</p>
<p><em>Nhận diện dạng:</em> "at least 500" ⇒ H₀: μ = 500; "xử lý ít hơn" ⇒ H₁: μ &lt; 500 (phía trái). Đề cho dữ liệu thô nên phải tự tính x̄ và s.</p>
<ol>
<li>H₀: μ = 500; H₁: μ &lt; 500; α = 0.01; n = 10, ν = 9.</li>
<li>x̄ = (482 + 495 + 471 + 508 + 490 + 477 + 503 + 486 + 479 + 489)/10 = 4880/10 = 488.</li>
<li>Độ lệch xᵢ − x̄: −6, 7, −17, 20, 2, −11, 15, −2, −9, 1.</li>
<li>Bình phương: 36, 49, 289, 400, 4, 121, 225, 4, 81, 1; cộng lại Σ(xᵢ − x̄)² = 1210.</li>
<li>s² = 1210/(10 − 1) = 134.4444; s = √134.4444 = 11.595.</li>
<li>s/√n = √(134.4444/10) = √13.4444 = 3.6667.</li>
<li>t₀ = (488 − 500)/3.6667 = −12/3.6667 = <strong>−3.2727</strong>.</li>
<li>Vạch phía trái: −t<sub>0.01,9</sub> = −2.821; −3.2727 &lt; −2.821 ⇒ bác bỏ H₀.</li>
<li>Khoảng P: dùng |t₀| = 3.2727; hàng ν = 9 có 3.250 (cột 0.005) và 3.690 (cột 0.0025) ⇒ <strong>0.0025 &lt; P &lt; 0.005</strong>; P &lt; 0.01 ⇒ bác bỏ. Python: P = <strong>0.0048</strong>.</li>
</ol>
<p><em>Kết luận bằng lời:</em> ngay cả ở mức nghiêm ngặt 1%, có bằng chứng rằng thông lượng trung bình thấp hơn 500 request/giây quảng cáo. Chú ý t₀ chỉ vượt vạch 3.250 một chút, nên kết quả cũng không "đè bẹp" hoàn toàn.</p>
<pre><code class="language-python">from statistics import mean, stdev, variance
from tk import *

data = [482, 495, 471, 508, 490, 477, 503, 486, 479, 489]
mu0, alpha = 500, 0.01
n = len(data)
xbar = mean(data)
ss = sum((x - xbar) ** 2 for x in data)
print("n =", n, "| tong =", sum(data), "| xbar =", xbar)
print("Sum (x - xbar)^2 =", round(ss, 4))
print("s^2 = ss/(n-1) =", round(ss / (n - 1), 4), "| s =", round((ss / (n - 1)) ** 0.5, 4))
print("kiem bang statistics: variance =", round(variance(data), 4), "| stdev =", round(stdev(data), 4))
se = stdev(data) / n ** 0.5
t0 = (xbar - mu0) / se
nu = n - 1
print("s/sqrt(n) =", round(se, 4), "| t0 =", round(t0, 4), "| nu =", nu)
print("Mien bac bo (phia trai): t0 &lt; -t_0.01,9 =", round(-t_ppf(1 - alpha, nu), 3))
print("t0 &lt; -t_0.01,9 ?", t0 &lt; -t_ppf(1 - alpha, nu))
print("t_0.005,9 =", round(t_ppf(1 - 0.005, nu), 3), "| t_0.0025,9 =", round(t_ppf(1 - 0.0025, nu), 3))
p = t_cdf(t0, nu)
print("P-value chinh xac (phia trai) =", round(p, 4))
print("P &lt; alpha ?", p &lt; alpha)</code></pre>
<div class="out">n = 10 | tong = 4880 | xbar = 488
Sum (x - xbar)^2 = 1210
s^2 = ss/(n-1) = 134.4444 | s = 11.595
kiem bang statistics: variance = 134.4444 | stdev = 11.595
s/sqrt(n) = 3.6667 | t0 = -3.2727 | nu = 9
Mien bac bo (phia trai): t0 &lt; -t_0.01,9 = -2.821
t0 &lt; -t_0.01,9 ? True
t_0.005,9 = 3.25 | t_0.0025,9 = 3.69
P-value chinh xac (phia trai) = 0.0048
P &lt; alpha ? True</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Hai chương trình dưới đây không tính một ví dụ mà cho bạn THẤY khái niệm. Lưu thành tệp <code>05-z-sai-mo-phong.py</code> (cần <code>tk.py</code> cùng thư mục), chạy <code>python3 05-z-sai-mo-phong.py</code> trên Mac hoặc <code>py 05-z-sai-mo-phong.py</code> trên Windows.</p>
<p><strong>(1) Mô phỏng Monte Carlo: dùng z khi σ chưa biết thì bác bỏ nhầm bao nhiêu?</strong> Với H₀ đúng, lấy 20000 mẫu mỗi cỡ n, tính t₀ rồi so với hai vạch. <code>random.seed(291)</code> cố định để ai chạy cũng ra cùng số.</p>
<pre><code class="language-python">import random
from statistics import mean, stdev
from tk import *

random.seed(291)
mu0, sigma, alpha, trials = 100, 15, 0.05, 20000
print("H0 DUNG (mu that = 100). Moi hang: lay 20000 mau, tinh t0 = (xbar - 100)/(s/sqrt(n)), kiem dinh hai phia alpha = 0.05.")
print("n | dung z (vach 1.96) bac bo nham | dung t (vach t_0.025,n-1) bac bo nham | ly thuyet cua cach dung z")
for n in (3, 5, 10, 30, 100):
    tc = t_ppf(1 - alpha / 2, n - 1)
    zc = z_ppf(1 - alpha / 2)
    sai_z = sai_t = 0
    for _ in range(trials):
        x = [random.gauss(mu0, sigma) for _ in range(n)]
        t0 = (mean(x) - mu0) / (stdev(x) / n ** 0.5)
        if abs(t0) &gt; zc:
            sai_z += 1
        if abs(t0) &gt; tc:
            sai_t += 1
    ly_thuyet = 2 * (1 - t_cdf(zc, n - 1))
    print(n, "|", round(sai_z / trials, 4), "|", round(sai_t / trials, 4), "|", round(ly_thuyet, 4))</code></pre>
<div class="out">H0 DUNG (mu that = 100). Moi hang: lay 20000 mau, tinh t0 = (xbar - 100)/(s/sqrt(n)), kiem dinh hai phia alpha = 0.05.
n | dung z (vach 1.96) bac bo nham | dung t (vach t_0.025,n-1) bac bo nham | ly thuyet cua cach dung z
3 | 0.188 | 0.0467 | 0.1891
5 | 0.1253 | 0.0514 | 0.1216
10 | 0.0779 | 0.0475 | 0.0816
30 | 0.0614 | 0.0511 | 0.0597
100 | 0.0519 | 0.049 | 0.0528</div>
<p><strong>(2) P hội tụ về P của z khi ν tăng, và n tăng 4 lần thì t₀ gấp đôi.</strong></p>
<pre><code class="language-python">from tk import *

print("Cung t0 = 2.0 (hai phia): P chinh xac thay doi theo bac tu do nu")
for nu in (1, 2, 4, 8, 15, 29, 99, 999):
    print("nu =", nu, "| P hai phia =", round(2 * (1 - t_cdf(2.0, nu)), 4))
print("Chuan z (nu = vo cuc): P hai phia =", round(2 * (1 - z_cdf(2.0)), 4))
print("Cung x_bar - mu0 = 3, s = 6, tang n: t0 = 3/(6/sqrt(n))")
for n in (4, 16, 36, 64):
    t0 = 3 / (6 / n ** 0.5)
    print("n =", n, "| t0 =", round(t0, 4), "| P hai phia =", round(2 * (1 - t_cdf(t0, n - 1)), 4))
print("n tang 4 lan (16 -&gt; 64) thi t0 tang gap:", round((3 / (6 / 64 ** 0.5)) / (3 / (6 / 16 ** 0.5)), 4))</code></pre>
<div class="out">Cung t0 = 2.0 (hai phia): P chinh xac thay doi theo bac tu do nu
nu = 1 | P hai phia = 0.2952
nu = 2 | P hai phia = 0.1835
nu = 4 | P hai phia = 0.1161
nu = 8 | P hai phia = 0.0805
nu = 15 | P hai phia = 0.0639
nu = 29 | P hai phia = 0.0549
nu = 99 | P hai phia = 0.0482
nu = 999 | P hai phia = 0.0458
Chuan z (nu = vo cuc): P hai phia = 0.0455
Cung x_bar - mu0 = 3, s = 6, tang n: t0 = 3/(6/sqrt(n))
n = 4 | t0 = 1.0 | P hai phia = 0.391
n = 16 | t0 = 2.0 | P hai phia = 0.0639
n = 36 | t0 = 3.0 | P hai phia = 0.0049
n = 64 | t0 = 4.0 | P hai phia = 0.0002
n tang 4 lan (16 -&gt; 64) thi t0 tang gap: 2.0</div>
<p>Hai điều rút ra: (a) t₀ = 2.0 cho P = 0.1161 với ν = 4 nhưng 0.0455 với z: bậc tự do càng nhỏ, cùng t₀ càng ít "ấn tượng"; (b) từ n = 16 lên 64 cùng độ lệch 3 và s = 6, t₀ từ 2.0 lên 4.0, P hai phía từ 0.0639 xuống 0.0002.</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p><strong>(a) Các dạng câu của phần này trong PT/FE</strong> (rút từ các đề gần nhất, số liệu đổi mỗi đề):</p>
<ul>
<li><strong>Tính t₀ rồi kết luận với giá trị t cho sẵn.</strong> Đề cho μ₀, n, x̄, s (có khi nói "assume the sample standard deviation is …"), α và dòng "Let t<sub>0.025;34</sub> = …". Bốn phương án thường là: đúng t₀ hoặc t₀ đổi dấu, kèm "reject" hoặc "fail to reject H₀". Nhiễu: sai dấu của t₀ (lấy μ₀ − x̄), đúng t₀ nhưng sai kết luận khi t₀ gần vạch.</li>
<li><strong>Xác định bậc tự do / giá trị tới hạn:</strong> cho vài số t<sub>α;ν</sub> làm nhiễu (ν = n, ν = n − 1, α hay α/2) và hỏi vạch đúng.</li>
<li><strong>Đọc khoảng của P-value từ bảng t</strong> hoặc so sánh P với α.</li>
<li><strong>Khái niệm:</strong> khi nào dùng t, bậc tự do bằng bao nhiêu, t thay đổi thế nào khi n tăng.</li>
<li>Đề hai mẫu dùng t (pooled, trộn σ chưa biết) và đề t trên hệ số hồi quy dùng cùng ý tưởng "ước lượng ÷ sai số chuẩn ước lượng" (xem bài 9.5 và chương 10).</li>
</ul>
<p><strong>(b) Sáu câu trắc nghiệm kiểu đề thật</strong> (số do bài đặt; mọi đáp số kiểm bằng chương trình 09):</p>
<p><strong>Câu 1.</strong> Test H₀: μ = 75 against H₁: μ ≠ 75. A random sample of n = 25 gives x̄ = 71.8 and s = 8. The test statistic and its degrees of freedom are: (A) t₀ = −2.0 with 25 df &nbsp; (B) t₀ = −0.4 with 24 df &nbsp; (C) t₀ = −2.0 with 24 df &nbsp; (D) t₀ = −10 with 24 df.</p>
<p><em>Đáp án: C.</em> s/√n = 8/5 = 1.6; t₀ = (71.8 − 75)/1.6 = −3.2/1.6 = −2.0; ν = n − 1 = 24. <em>Vì sao nhiễu hấp dẫn:</em> A đúng t₀ nhưng ν = n; B quên √n (chia cho s = 8: −3.2/8 = −0.4); D dùng s/n thay s/√n (−3.2/0.32 = −10).</p>
<p><strong>Câu 2.</strong> For H₁: μ &gt; μ₀ with n = 16, the test statistic is t₀ = 2.30. From a t table the P-value satisfies: (A) 0.01 &lt; P &lt; 0.025 &nbsp; (B) 0.02 &lt; P &lt; 0.05 &nbsp; (C) 0.025 &lt; P &lt; 0.05 &nbsp; (D) 0.005 &lt; P &lt; 0.01.</p>
<p><em>Đáp án: A.</em> ν = 15; hàng có t<sub>0.05</sub> = 1.753, t<sub>0.025</sub> = 2.131, t<sub>0.01</sub> = 2.602, t<sub>0.005</sub> = 2.947. 2.131 &lt; 2.30 &lt; 2.602 ⇒ 0.01 &lt; P &lt; 0.025 (Python: P = 0.0181). <em>Nhiễu:</em> B là khoảng đã nhân đôi (hai phía) dù H₁ một phía (P hai phía = 0.0362 nằm trong B); C và D là đọc lệch một cột sang trái/phải: C ứng với 1.753 &lt; t₀ &lt; 2.131, D ứng với 2.602 &lt; t₀ &lt; 2.947.</p>
<p><strong>Câu 3.</strong> A sample of n = 16 has s = 6 and x̄ − μ₀ = 3.15. Test H₀: μ = μ₀ against H₁: μ ≠ μ₀ at α = 0.05; given t<sub>0.025;15</sub> = 2.131 and z<sub>0.025</sub> = 1.96. Which is correct? (A) t₀ = 0.525, fail to reject H₀ &nbsp; (B) t₀ = 2.1, fail to reject H₀ &nbsp; (C) t₀ = 2.1, reject H₀ &nbsp; (D) t₀ = 8.4, reject H₀.</p>
<p><em>Đáp án: B.</em> s/√n = 6/4 = 1.5; t₀ = 3.15/1.5 = 2.1; |t₀| = 2.1 &lt; 2.131 ⇒ không bác bỏ (P hai phía = 0.0531 &gt; 0.05). <em>Nhiễu:</em> C so với z = 1.96 (2.1 &gt; 1.96) nên "bác bỏ": đúng cái bẫy mục 6; A quên √n (3.15/6 = 0.525); D dùng s/n (3.15/(6/16) = 8.4).</p>
<p><strong>Câu 4.</strong> A test of H₀: μ = μ₀ is based on n = 12 observations from an approximately normal population. The population standard deviation is unknown. The appropriate procedure is: (A) z-test using standard normal critical values &nbsp; (B) t-test with 12 degrees of freedom &nbsp; (C) chi-square test with 11 degrees of freedom &nbsp; (D) t-test with 11 degrees of freedom.</p>
<p><em>Đáp án: D.</em> σ chưa biết ⇒ t; ν = n − 1 = 11 (vạch hai phía 5%: t<sub>0.025,11</sub> = 2.201). <em>Nhiễu:</em> A là bẫy mục 6 (vạch 1.96 quá thấp); B quên "− 1" (t<sub>0.025,12</sub> = 2.179); C: χ² dùng cho kiểm định về phương sai (ngoài giáo trình), không phải cho trung bình.</p>
<p><strong>Câu 5.</strong> Test H₀: μ = 50 against H₁: μ &lt; 50 with n = 10, x̄ = 47.6, s = 3.0, at α = 0.01 (population approximately normal). Which statement is correct? (A) 0.01 &lt; P &lt; 0.025; reject H₀ &nbsp; (B) 0.01 &lt; P &lt; 0.025; fail to reject H₀ &nbsp; (C) 0.02 &lt; P &lt; 0.05; fail to reject H₀ &nbsp; (D) 0.975 &lt; P &lt; 0.99; fail to reject H₀.</p>
<p><em>Đáp án: B.</em> s/√n = 3/√10 = 0.9487; t₀ = −2.4/0.9487 = −2.5298; ν = 9. Hàng ν = 9: t<sub>0.025</sub> = 2.262, t<sub>0.01</sub> = 2.821; 2.262 &lt; 2.5298 &lt; 2.821 ⇒ 0.01 &lt; P &lt; 0.025 (Python: P = 0.0161). P &gt; α = 0.01 ⇒ không bác bỏ. <em>Nhiễu:</em> A thấy "P nhỏ hơn 0.025" rồi bác bỏ (so với 0.025 chứ không phải α = 0.01; nó sẽ đúng nếu α = 0.05); C là khoảng nhân đôi (hai phía) dù H₁ một phía; D lấy nhầm đuôi phải (P = 1 − 0.0161 = 0.9839).</p>
<p><strong>Câu 6.</strong> With n = 16, x̄ − μ₀ and s fixed, t₀ = 1.8. If the same x̄, μ₀ and s were obtained from a sample of n = 64, the test statistic would be: (A) 0.9 &nbsp; (B) 1.8 &nbsp; (C) 3.6 &nbsp; (D) 7.2.</p>
<p><em>Đáp án: C.</em> t₀ tỉ lệ với √n: √64/√16 = 8/4 = 2 ⇒ t₀ mới = 3.6 (ν tăng từ 15 lên 63; P hai phía từ 0.0920 xuống 0.0006). <em>Nhiễu:</em> D nhân 4 (quên căn); A chia đôi (nhầm hướng); B tưởng t₀ không phụ thuộc n.</p>
<pre><code class="language-python">from tk import *

print("Cau 1: mu0 = 75, n = 25, xbar = 71.8, s = 8")
n, xbar, mu0, s = 25, 71.8, 75, 8
se = s / n ** 0.5
print("  s/sqrt(n) =", round(se, 4), "| t0 =", round((xbar - mu0) / se, 4), "| nu = n - 1 =", n - 1)
print("  nhieu: quen sqrt(n) -&gt; t0 =", round((xbar - mu0) / s, 4), "| dung s/n -&gt; t0 =", round((xbar - mu0) / (s / n), 4), "| nu sai = n =", n)

print("Cau 2: H1: mu &gt; mu0, n = 16, t0 = 2.30 (nu = 15)")
for c in (0.05, 0.025, 0.01, 0.005):
    print("  t_" + str(c) + ",15 =", round(t_ppf(1 - c, 15), 3))
print("  P chinh xac (mot phia) =", round(1 - t_cdf(2.30, 15), 4), "| P hai phia =", round(2 * (1 - t_cdf(2.30, 15)), 4))

print("Cau 3: mu0 = 50 (hai phia), n = 16, s = 6, xbar - mu0 = 3.15, alpha = 0.05")
se = 6 / 16 ** 0.5
t0 = 3.15 / se
print("  s/sqrt(n) =", round(se, 4), "| t0 =", round(t0, 4), "| nhieu: quen sqrt(n) -&gt; ", round(3.15 / 6, 4), "| dung s/n -&gt;", round(3.15 / (6 / 16), 4))
print("  t_0.025,15 =", round(t_ppf(0.975, 15), 3), "| z_0.025 =", round(z_ppf(0.975), 3))
print("  dung t: bac bo ?", abs(t0) &gt; t_ppf(0.975, 15), "| dung z: bac bo ?", abs(t0) &gt; z_ppf(0.975))
print("  P hai phia (t) =", round(2 * (1 - t_cdf(t0, 15)), 4), "| P hai phia (z) =", round(2 * (1 - z_cdf(t0)), 4))

print("Cau 4: sigma chua biet, n = 12, tong the xap xi chuan")
print("  nu = n - 1 =", 12 - 1, "| t_0.025,11 =", round(t_ppf(0.975, 11), 3), "| t_0.025,12 (sai) =", round(t_ppf(0.975, 12), 3), "| z_0.025 =", round(z_ppf(0.975), 3))

print("Cau 5: H0: mu = 50, H1: mu &lt; 50, n = 10, xbar = 47.6, s = 3.0, alpha = 0.01")
se = 3.0 / 10 ** 0.5
t0 = (47.6 - 50) / se
print("  s/sqrt(n) =", round(se, 4), "| t0 =", round(t0, 4), "| nu = 9")
for c in (0.05, 0.025, 0.01, 0.005):
    print("  t_" + str(c) + ",9 =", round(t_ppf(1 - c, 9), 3))
print("  P chinh xac (phia trai) =", round(t_cdf(t0, 9), 4), "| P neu nham duoi phai =", round(1 - t_cdf(t0, 9), 4))
print("  P &lt; 0.01 ?", t_cdf(t0, 9) &lt; 0.01, "| P &lt; 0.05 ?", t_cdf(t0, 9) &lt; 0.05)

print("Cau 6: n = 16 co t0 = 1.8; giu nguyen xbar, mu0, s nhung n = 64")
t_moi = 1.8 * (64 ** 0.5) / (16 ** 0.5)
print("  t0 moi =", round(t_moi, 4), "| nu moi =", 63, "| P hai phia cu =", round(2 * (1 - t_cdf(1.8, 15)), 4), "| P hai phia moi =", round(2 * (1 - t_cdf(t_moi, 63)), 4))</code></pre>
<div class="out">Cau 1: mu0 = 75, n = 25, xbar = 71.8, s = 8
  s/sqrt(n) = 1.6 | t0 = -2.0 | nu = n - 1 = 24
  nhieu: quen sqrt(n) -&gt; t0 = -0.4 | dung s/n -&gt; t0 = -10.0 | nu sai = n = 25
Cau 2: H1: mu &gt; mu0, n = 16, t0 = 2.30 (nu = 15)
  t_0.05,15 = 1.753
  t_0.025,15 = 2.131
  t_0.01,15 = 2.602
  t_0.005,15 = 2.947
  P chinh xac (mot phia) = 0.0181 | P hai phia = 0.0362
Cau 3: mu0 = 50 (hai phia), n = 16, s = 6, xbar - mu0 = 3.15, alpha = 0.05
  s/sqrt(n) = 1.5 | t0 = 2.1 | nhieu: quen sqrt(n) -&gt;  0.525 | dung s/n -&gt; 8.4
  t_0.025,15 = 2.131 | z_0.025 = 1.96
  dung t: bac bo ? False | dung z: bac bo ? True
  P hai phia (t) = 0.0531 | P hai phia (z) = 0.0357
Cau 4: sigma chua biet, n = 12, tong the xap xi chuan
  nu = n - 1 = 11 | t_0.025,11 = 2.201 | t_0.025,12 (sai) = 2.179 | z_0.025 = 1.96
Cau 5: H0: mu = 50, H1: mu &lt; 50, n = 10, xbar = 47.6, s = 3.0, alpha = 0.01
  s/sqrt(n) = 0.9487 | t0 = -2.5298 | nu = 9
  t_0.05,9 = 1.833
  t_0.025,9 = 2.262
  t_0.01,9 = 2.821
  t_0.005,9 = 3.25
  P chinh xac (phia trai) = 0.0161 | P neu nham duoi phai = 0.9839
  P &lt; 0.01 ? False | P &lt; 0.05 ? True
Cau 6: n = 16 co t0 = 1.8; giu nguyen xbar, mu0, s nhung n = 64
  t0 moi = 3.6 | nu moi = 63 | P hai phia cu = 0.092 | P hai phia moi = 0.0006</div>
<p><strong>(c) Mẹo làm nhanh và cách tự kiểm.</strong></p>
<ul>
<li>Luôn viết "ν = n − 1 = …" ngay khi tính t₀. Rồi viết dấu của t₀: dấu theo x̄ − μ₀.</li>
<li>Ước lượng độ lớn: với ν từ khoảng 10 đến 60, vạch hai phía 5% là 2.0 đến 2.3, nên |t₀| ≈ 2 là "gần biên"; |t₀| &lt; 1 gần như chắc chắn không bác bỏ; |t₀| &gt; 3 gần như chắc chắn bác bỏ.</li>
<li>H₁ một phía mà t₀ đi ngược hướng H₁ ⇒ không bác bỏ, P &gt; 0.5. Không cần tra.</li>
<li>P-value ∈ [0, 1]; P một phía = ½ P hai phía; hai phương án có khoảng khác nhau đúng bằng "nhân đôi" thì đáp án thường là một trong hai: xem H₁ một phía hay hai phía.</li>
<li>Tách ba lỗi: sai t₀ (quên √n, dùng s/n, sai dấu), sai vạch (ν = n, α thay α/2, dùng z), sai kết luận (so sai chiều, đổi "bác bỏ" thành "chấp nhận").</li>
</ul>
<p><strong>(d) Bẫy hay sai:</strong> dùng z khi chỉ có s; tra hàng n thay vì n − 1; quên chia đôi α ở hai phía; nhầm đuôi khi t₀ âm; ghi "P = 0.0245" từ bảng; nói "chấp nhận H₀".</p>

<h3>Ở công ty làm thế nào</h3>
<p>Tình huống (số giả định): đội backend của một startup cam kết khách hàng "thời gian phản hồi trung bình của API đặt hàng không quá 95 ms". Bạn xuất log của reverse proxy (hoặc kết quả từ công cụ load test như k6 hay JMeter) được 40 thời gian phản hồi của lần đo thử. Muốn biết "trung bình thật có vượt 95 ms không" thì làm đúng quy trình bài này.</p>
<ul>
<li><strong>Excel/Google Sheets:</strong> <code>=AVERAGE(A2:A41)</code>, <code>=STDEV.S(A2:A41)</code> (chia n − 1), <code>=COUNT(A2:A41)</code>; rồi t₀ = (x̄ − 95)/(s/SQRT(n)) và P phải = <code>=T.DIST.RT(t₀, n − 1)</code>.</li>
<li><strong>SQL (PostgreSQL):</strong> <code>SELECT AVG(ms), STDDEV_SAMP(ms), COUNT(*) FROM requests WHERE …</code> rồi tính t₀ ở tầng ứng dụng.</li>
<li><strong>Python thuần:</strong> chương trình 11 dưới đây dùng <code>statistics.mean</code>, <code>statistics.stdev</code> và <code>t_cdf</code> của tk.py.</li>
</ul>
<pre><code class="language-python">import random
from statistics import mean, median, stdev
from math import log
from tk import *

random.seed(7)
lat = [random.lognormvariate(4.7, 0.35) for _ in range(40)]
n = len(lat)
print("n =", n, "| trung binh =", round(mean(lat), 2), "ms | trung vi =", round(median(lat), 2), "ms | max =", round(max(lat), 2), "ms | s =", round(stdev(lat), 2))
mu0 = 95
se = stdev(lat) / n ** 0.5
t0 = (mean(lat) - mu0) / se
print("Kiem dinh H0: mu = 95 ms, H1: mu &gt; 95 ms")
print("  t0 =", round(t0, 4), "| nu =", n - 1, "| P =", round(1 - t_cdf(t0, n - 1), 4))
print("Cong thuc Excel tuong ung: T.DIST.RT(t0, nu) cho P mot phia phai")
loglat = [log(x) for x in lat]
m0 = log(mu0)
se2 = stdev(loglat) / n ** 0.5
t2 = (mean(loglat) - m0) / se2
print("Tren thang log: trung binh log =", round(mean(loglat), 4), "| ln(95) =", round(m0, 4))
print("  t0 =", round(t2, 4), "| P =", round(1 - t_cdf(t2, n - 1), 4))</code></pre>
<div class="out">n = 40 | trung binh = 102.56 ms | trung vi = 89.6 ms | max = 197.79 ms | s = 33.31
Kiem dinh H0: mu = 95 ms, H1: mu &gt; 95 ms
  t0 = 1.4358 | nu = 39 | P = 0.0795
Cong thuc Excel tuong ung: T.DIST.RT(t0, nu) cho P mot phia phai
Tren thang log: trung binh log = 4.5809 | ln(95) = 4.5539
  t0 = 0.5374 | P = 0.297</div>
<p>Đọc kết quả: trung bình 102.56 ms nhưng trung vị chỉ 89.6 ms và max gần 198 ms, tức dữ liệu lệch phải. Kiểm định mean cho t₀ = 1.4358, P = 0.0795: với α = 0.05 chưa đủ bằng chứng nói trung bình vượt 95 ms (số liệu từ bộ sinh ngẫu nhiên có seed cố định, chỉ để minh hoạ). Ba kinh nghiệm thực tế:</p>
<ul>
<li><strong>Kiểm định trung bình không phải kiểm định p95.</strong> Nhiều SLA thật viết theo phân vị (p95, p99), mà phân vị khó kiểm hơn nhiều bằng công thức t; nếu cam kết là p95 thì cần cách khác (bootstrap, đếm tỉ lệ request chậm rồi dùng bài 8.5).</li>
<li><strong>Dữ liệu độ trễ lệch phải:</strong> với mẫu nhỏ đừng tin mù quáng t₀; xem biểu đồ và so trung bình với trung vị. Chuyển sang thang log đổi câu hỏi (so sánh trung bình nhân/trung vị chứ không phải trung bình, xem dòng cuối của output).</li>
<li><strong>"Có ý nghĩa thống kê" ≠ "quan trọng":</strong> n rất lớn làm lệch 0.3 ms cũng ra P rất nhỏ. Luôn nói kèm độ lớn lệch (x̄ − μ₀) và khoảng tin cậy.</li>
</ul>
<p>Muốn học sâu phần đo hiệu năng thật: khoá <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>, và <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a> về theo dõi API khi chạy. Phần nền kiểm định t trong A/B test có ở khoá <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-3-cac-kiem-dinh">Statistics &amp; Data Science bài 5.3</a>.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Khi nào dùng t-test, khi nào dùng z-test?"</strong> Trả lời: z khi biết σ của tổng thể (hiếm); t khi chỉ có s từ mẫu, với n − 1 bậc tự do. Vì s cũng ngẫu nhiên nên đuôi dày hơn; n lớn thì hai cách gần như trùng.</li>
<li><strong>"p = 0.03 nghĩa là gì?"</strong> Trả lời: nếu H₀ đúng thì xác suất thấy dữ liệu cực đoan bằng hoặc hơn là 3%. Không phải xác suất H₀ đúng.</li>
<li><strong>"Thời gian phản hồi lệch phải, t-test còn dùng được không?"</strong> Trả lời: với n lớn thì nhờ CLT x̄ gần chuẩn nên dùng được cho câu hỏi về trung bình; với n nhỏ hoặc cam kết dạng p95, nên dùng cách khác như bootstrap; luôn báo cáo khoảng tin cậy.</li>
</ul>

<h3>★ Nâng cao / ngoài giáo trình (không thi)</h3>
<ul>
<li><strong>Lịch sử:</strong> phân phối t do William Sealy Gosset công bố năm 1908 dưới bút danh "Student"; ông làm việc ở nhà máy bia Guinness và cần suy luận từ những mẫu rất nhỏ. Tên "Student's t" từ đó mà ra (xem trang Wikipedia về Gosset ở link cuối bài).</li>
<li><strong>Lực kiểm định (power):</strong> khi σ chưa biết, kiểm định t có lực THẤP hơn kiểm định z "thần thánh" biết σ, vì phải trả giá cho việc ước lượng s. Chương trình 12 mô phỏng: với μ thật = μ₀ + 0.5σ, n = 5 thì z đạt khoảng 0.30 và t khoảng 0.24; n = 40 thì 0.93 và 0.93. Công thức chính xác dùng phân phối t không tâm, ngoài giáo trình.</li>
<li><strong>Khi dữ liệu không chuẩn, n nhỏ:</strong> kiểm định phi tham số (Wilcoxon) hoặc bootstrap.</li>
</ul>
<pre><code class="language-python">import random
from statistics import mean, stdev
from tk import *

random.seed(2911)
trials, alpha, delta = 20000, 0.05, 0.5
print("Luc kiem dinh (power) khi mu that = mu0 + 0.5 sigma, kiem dinh mot phia alpha = 0.05, sigma = 1")
print("n | luc cua kiem dinh z (biet sigma) | luc cua kiem dinh t (chua biet)")
for n in (5, 10, 20, 40):
    zc = z_ppf(1 - alpha)
    tc = t_ppf(1 - alpha, n - 1)
    dz = dt = 0
    for _ in range(trials):
        x = [random.gauss(delta, 1) for _ in range(n)]
        m = mean(x)
        if m / (1 / n ** 0.5) &gt; zc:
            dz += 1
        if m / (stdev(x) / n ** 0.5) &gt; tc:
            dt += 1
    print(n, "|", round(dz / trials, 4), "|", round(dt / trials, 4))</code></pre>
<div class="out">Luc kiem dinh (power) khi mu that = mu0 + 0.5 sigma, kiem dinh mot phia alpha = 0.05, sigma = 1
n | luc cua kiem dinh z (biet sigma) | luc cua kiem dinh t (chua biet)
5 | 0.3017 | 0.2394
10 | 0.4741 | 0.429
20 | 0.7232 | 0.6978
40 | 0.9349 | 0.9274</div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tình huống (số giả định): đồ án SWP391 cam kết thời gian build CI trung bình 8.0 phút. Bạn đo 8 lần build (phút): 8.6, 8.1, 9.0, 8.4, 8.8, 7.9, 8.7, 8.5. Giả sử xấp xỉ chuẩn. Viết H₀, H₁ (nghi pipeline chậm hơn 8.0 phút), chọn α = 0.05.</li>
<li>Tính tay trên giấy: x̄, Σ(xᵢ − x̄)², s, s/√n, t₀ và ν.</li>
<li>Tra bảng hàng ν = 7: so t₀ với t<sub>0.05,7</sub> = 1.895, rồi kẹp t₀ giữa hai ô để đọc khoảng của P (dùng cột 0.005, 0.001).</li>
<li>Lưu thành <code>10-thuc-hanh.py</code> (cùng thư mục với tk.py), chạy <code>python3 10-thuc-hanh.py</code> để đối chiếu: P chính xác, và P nếu bạn lỡ dùng z.</li>
<li>Viết hai câu kết luận: ở α = 0.05; và liệu khoảng tin cậy 99% hai phía có chứa 8.0 không.</li>
</ol>
<p><strong>Đạt khi:</strong> x̄ = 8.5, s = 0.3625, s/√n = 0.1282, t₀ = 3.9009, ν = 7; t₀ &gt; 1.895 ⇒ bác bỏ H₀; khoảng tay 0.001 &lt; P &lt; 0.005 và Python P = 0.0029 (z lỡ dùng cho P = 0.00005, nhỏ hơn thật rất nhiều); khoảng tin cậy 99% là (8.051, 8.949), không chứa 8.0.</p></div>
<pre><code class="language-python">from statistics import mean, stdev
from tk import *

builds = [8.6, 8.1, 9.0, 8.4, 8.8, 7.9, 8.7, 8.5]
mu0, alpha = 8.0, 0.05
n = len(builds)
xbar = mean(builds)
s = stdev(builds)
se = s / n ** 0.5
t0 = (xbar - mu0) / se
nu = n - 1
print("n =", n, "| xbar =", round(xbar, 4), "| s =", round(s, 4), "| s/sqrt(n) =", round(se, 4))
print("t0 =", round(t0, 4), "| nu =", nu)
print("t_0.05,7 =", round(t_ppf(0.95, nu), 3), "| t0 &gt; t_0.05,7 ?", t0 &gt; t_ppf(0.95, nu))
for c in (0.005, 0.001, 0.0005):
    print("t_" + str(c) + ",7 =", round(t_ppf(1 - c, nu), 3))
p = 1 - t_cdf(t0, nu)
print("P-value chinh xac (phia phai) =", round(p, 4))
print("Neu nham dung z: P =", format(1 - z_cdf(t0), ".5f"), "(nho hon P that cua t:", round(p, 4), ")")
tc = t_ppf(0.995, nu)
print("Khoang tin cay t 99% hai phia: (", round(xbar - tc * se, 3), ",", round(xbar + tc * se, 3), ")")</code></pre>
<div class="out">n = 8 | xbar = 8.5 | s = 0.3625 | s/sqrt(n) = 0.1282
t0 = 3.9009 | nu = 7
t_0.05,7 = 1.895 | t0 &gt; t_0.05,7 ? True
t_0.005,7 = 3.499
t_0.001,7 = 4.785
t_0.0005,7 = 5.408
P-value chinh xac (phia phai) = 0.0029
Neu nham dung z: P = 0.00005 (nho hon P that cua t: 0.0029 )
Khoang tin cay t 99% hai phia: ( 8.051 , 8.949 )</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">t-test (kiểm định t)</span><span class="v">kiểm định μ khi σ chưa biết: t₀ = (x̄ − μ₀)/(s/√n), so với phân phối t với n − 1 bậc tự do.</span></div>
<div class="kv"><span class="k">degrees of freedom ν = n − 1 (bậc tự do)</span><span class="v">số chỉ hàng trong bảng t; bị mất 1 vì x̄ đã dùng một "thông tin" của mẫu.</span></div>
<div class="kv"><span class="k">critical value t<sub>α,ν</sub> (giá trị tới hạn)</span><span class="v">vạch của miền bác bỏ; hai phía dùng t<sub>α/2,ν</sub>.</span></div>
<div class="kv"><span class="k">P-value interval (khoảng P-value)</span><span class="v">cặp hai cột α liền kề kẹp |t₀| trên hàng ν; hai phía nhân đôi hai đầu.</span></div>
<div class="kv"><span class="k">standard error s/√n (sai số chuẩn ước lượng)</span><span class="v">độ lắc của x̄ ước lượng từ mẫu.</span></div>
<div class="kv"><span class="k">heavy tails (đuôi dày)</span><span class="v">đường t có nhiều diện tích ở xa hơn đường chuẩn; mẫu càng nhỏ càng dày.</span></div>
<div class="kv"><span class="k">type I error rate (tỉ lệ sai lầm loại I)</span><span class="v">xác suất bác bỏ H₀ khi H₀ đúng; dùng z sai làm nó vượt α.</span></div>
<div class="kv"><span class="k">t_cdf, t_ppf (tk.py)</span><span class="v">F(t) = P(T ≤ t) và hàm ngược để tra t<sub>α,ν</sub> = t_ppf(1 − α, ν).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Khi σ chưa biết dùng t₀ = (x̄ − μ₀)/(s/√n) với ν = n − 1 bậc tự do; nếu H₀ đúng và tổng thể chuẩn thì t₀ ~ t(n − 1).</li>
<li>Luật bác bỏ: t₀ &gt; t<sub>α,n−1</sub> (phải), t₀ &lt; −t<sub>α,n−1</sub> (trái), |t₀| &gt; t<sub>α/2,n−1</sub> (hai phía). Luôn tra hàng n − 1, không phải n.</li>
<li>P từ bảng t là KHOẢNG: kẹp |t₀| giữa hai ô cùng hàng ν, đọc hai cột α; hai phía nhân đôi hai đầu; so α với khoảng.</li>
<li>Python cho P chính xác: 1 − F(t₀), F(t₀), 2[1 − F(|t₀|)] với F = t_cdf; Excel T.DIST.RT, T.DIST.2T.</li>
<li>Bẫy lớn: dùng z khi n nhỏ và σ chưa biết làm tỉ lệ bác bỏ nhầm vượt α (n = 5: khoảng 0.125 thay vì 0.05); đề cho s hoặc cho số t ⇒ dùng t.</li>
<li>Kết luận luôn bằng lời trong ngữ cảnh; "không bác bỏ" không phải "chấp nhận H₀"; "có ý nghĩa thống kê" chưa chắc quan trọng.</li>
</ul>
<a class="link-card" href="https://en.wikipedia.org/wiki/Student%27s_t-distribution" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Student's t-distribution (Wikipedia)</span><span class="lc-sub">Hình dạng, bậc tự do, vì sao đuôi dày và khi nào t gần chuẩn.</span></span></a>
<a class="link-card" href="https://en.wikipedia.org/wiki/William_Sealy_Gosset" target="_blank" rel="noopener"><span class="lc-ico">🍺</span><span class="lc-body"><span class="lc-title">William Sealy Gosset (Wikipedia)</span><span class="lc-sub">Người đặt nền cho phân phối t, bút danh "Student" và công việc ở Guinness.</span></span></a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener"><span class="lc-ico">🐍</span><span class="lc-body"><span class="lc-title">Python statistics</span><span class="lc-sub">mean, stdev (mẫu, chia n − 1) dùng trong mọi chương trình của bài.</span></span></a>
<a class="link-card" href="/exam?course=MAS291"><span class="lc-ico">📝</span><span class="lc-body"><span class="lc-title">Luyện đề MAS291 trong Phòng thi</span><span class="lc-sub">Làm đề PT/FE thật phần kiểm định, có đáp án và lời giải.</span></span></a>
</div>
`,
    },
    {
      title: "8.5 — Testing a population proportion|||8.5 — Kiểm định tỷ lệ tổng thể",
      slug: "mas291-d8-5-kiem-dinh-ty-le",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Kiểm định H₀: p = p₀ bằng z₀ = (X − np₀)/√(np₀(1 − p₀)), vì sao mẫu số dùng p₀, điều kiện mẫu lớn, P-value và bảng chọn thống kê kiểm định.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 8 · Lesson 8.5 · Montgomery section 9.5 — Tests on a Population Proportion · FLM session 46</span>
<h2>Testing a proportion: turn the count X into z₀ = (X − np₀)/√(np₀(1 − p₀)), and use p₀, not p̂, in the denominator</h2>
<p class="lead">The last two lessons tested a MEAN. But many real questions are about a PROPORTION: what share of products are defective, what share of users are satisfied, what share of requests succeed. This lesson teaches the test of H₀: p = p₀ with the statistic z₀: why it is just the standardised form of a binomial count, why the denominator must use p₀ (unlike the confidence interval), when it may be used (a large enough sample), how to get the P-value, and, at the end, a summary table "which test statistic do I choose".</p>
<div class="callout ok"><strong>This part matches:</strong> Montgomery &amp; Runger section <strong>9.5 Tests on a Population Proportion</strong> (sub-numbering may differ slightly between editions). FLM <strong>session 46</strong> (the last session of the 41–46 block, Montgomery Chapter 9, CLO8); on the web this is Chapter 8. Needed from before: H₀/H₁, α, one-/two-sided in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-2-nen-kiem-dinh">lesson 8.2</a>; the 7-step procedure, critical value and P-value of the z-test in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-3-kiem-dinh-z">lesson 8.3</a>; the t-test in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-4-kiem-dinh-t">lesson 8.4</a>; the binomial distribution in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-5-deu-nhi-thuc">lesson 3.5</a>; the normal approximation to the binomial in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-8-xap-xi-chuan-di-sau">lesson 4.8</a>; the confidence interval for a proportion in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-5-ci-ty-le">lesson 7.5</a>. Next: comparing TWO proportions in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-6-hai-ty-le-di-sau">lesson 9.6</a>.</div>

<h3>0. Read the symbols and keywords before the lesson</h3>
<p>Every symbol is just a sentence in plain words. Read each line aloud once.</p>
<div class="kv-grid">
<div class="kv"><span class="k">p, population proportion</span><span class="v">the TRUE share of the whole population that has the property of interest (defective, satisfied, successful). You do not know it; it is what you test.</span></div>
<div class="kv"><span class="k">p₀ (read "p zero" or "p naught"), hypothesized value</span><span class="v">the number in the claim of the problem, for example "the defect rate is 5%" gives p₀ = 0.05. H₀: p = p₀.</span></div>
<div class="kv"><span class="k">X, the number of "successes" in the sample</span><span class="v">count how many sample items have the property (29 defective out of 400). In lesson 3.5, if trials are independent, X has a binomial distribution B(n, p).</span></div>
<div class="kv"><span class="k">p̂ (read "p hat"), sample proportion</span><span class="v">p̂ = X / n, the share in the sample. Substitute decimals (0.0725), not percentages (7.25%).</span></div>
<div class="kv"><span class="k">z₀ (read "z zero"), test statistic</span><span class="v">a number computed from the sample that measures how many "steps" X (or p̂) is from the H₀ value, one step being a standard deviation computed in the H₀ world.</span></div>
<div class="kv"><span class="k">√(np₀(1 − p₀))</span><span class="v">the standard deviation of X when H₀ is true (lesson 3.5: V(X) = np(1 − p)). Read: square root of n times p zero times one minus p zero.</span></div>
<div class="kv"><span class="k">√(p₀(1 − p₀)/n)</span><span class="v">the standard deviation of p̂ when H₀ is true, i.e. the standard error under H₀.</span></div>
<div class="kv"><span class="k">P-value, critical value</span><span class="v">as in lesson 8.3: the tail area from z₀ outward, and the point z<sub>α</sub> that cuts off a tail of area α.</span></div>
</div>
<p>English keywords in the problem that signal the type:</p>
<table>
<thead><tr><th>Keyword in the problem</th><th>Meaning</th><th>What to do</th></tr></thead>
<tbody>
<tr><td>proportion / percentage / fraction / rate (of defective, of satisfied…)</td><td>the share of items with a property</td><td>the parameter is p ⇒ test of a proportion (this lesson)</td></tr>
<tr><td>"x of n …" / "out of" / "were rejected" / "arrived on time"</td><td>x items among n</td><td>X and n are given ⇒ p̂ = X / n; use the X form or the p̂ form of z₀</td></tr>
<tr><td>large sample / binomial population</td><td>a big enough sample / a yes-no population</td><td>the normal approximation is allowed ⇒ z₀</td></tr>
<tr><td>claims that / at least / no more than / less than</td><td>the wording of a claim</td><td>choose a one- or two-sided H₁ (lesson 8.2, section 3)</td></tr>
<tr><td>significance level / at the 0.02 level</td><td>the chosen α</td><td>α is given; split it in half for two-sided</td></tr>
<tr><td>test statistic / critical value / P-value</td><td>the three standard outputs</td><td>compute z₀ / look up z<sub>α</sub> or z<sub>α/2</sub> / find the tail area</td></tr>
<tr><td>is there sufficient evidence / can we reject H₀</td><td>asks for a decision</td><td>conclude "reject" or "fail to reject" H₀</td></tr>
</tbody>
</table>

<h3>1. Intuition: a proportion is just a binomial count divided by n</h3>
<p>In lesson 8.3 the sample gave x̄, and if H₀ is true then x̄ wobbles around μ₀ with wobble σ/√n. The test of a proportion does exactly the same, only the "number taken from the sample" is different. Step by step:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Count</span><span class="lz-d">Take n items and count X items "with the property". If items are independent with probability p, then X ~ B(n, p) (lesson 3.5).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Assume H₀ is true</span><span class="lz-d">Then p = p₀, so E(X) = np₀ and V(X) = np₀(1 − p₀). This is the "centre" and the "wobble" in the H₀ world.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Standardise</span><span class="lz-d">z₀ = (X − E(X)) / standard deviation = (X − np₀) / √(np₀(1 − p₀)): how many standard deviations X is from the centre.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Normal approximation</span><span class="lz-d">If the sample is large enough, the standard normal bell approximates the distribution of z₀ (lesson 4.8), so the z table works as in lesson 8.3.</span></div>
</div>
<div class="formula"><span class="lbl">Test statistic for a proportion (Montgomery, section 9.5)</span>H₀: p = p₀<br>z₀ = (X − np₀) / √(np₀(1 − p₀))<br>= (p̂ − p₀) / √(p₀(1 − p₀)/n)<br>(the X form and the p̂ form always give the SAME number)</div>
<ul>
<li><strong>X:</strong> the number of items with the property in the sample (an integer count 0, 1, …, n).</li>
<li><strong>n:</strong> sample size. <strong>p₀:</strong> the proportion under H₀ (a decimal, 5% ⇒ 0.05).</li>
<li><strong>np₀:</strong> the number of "successes" you EXPECT if H₀ is true. <strong>X − np₀:</strong> how many items more (positive) or fewer (negative) than expected you saw.</li>
<li><strong>√(np₀(1 − p₀)):</strong> the standard deviation of X when H₀ is true ("one step").</li>
<li><strong>p̂ = X / n:</strong> the sample proportion. The p̂ form comes from dividing BOTH numerator and denominator of the X form by n: (X − np₀)/n = p̂ − p₀ and √(np₀(1 − p₀))/n = √(p₀(1 − p₀)/n). Program 4 checks 2000 random cases: the two forms always agree.</li>
<li><strong>Conditions:</strong> a random sample of independent items; <strong>np₀</strong> and <strong>n(1 − p₀)</strong> large enough (section 4). If they fail, do not use this formula.</li>
</ul>
<p><strong>Everyday picture.</strong> The café under the dorm advertises "40% of customers order bubble tea". If the claim is true, among 250 customers you expect about 100 to order it. Seeing 100, 98 or 104 bothers nobody (a natural wobble of a few people). Seeing 130 makes you suspicious. z₀ is the ruler for that feeling of "how far off is suspicious": the difference in PEOPLE divided by the natural wobble √(250 · 0.4 · 0.6) ≈ 7.7 people.</p>
<p><strong>What if…?</strong> Multiply n by 4 while p̂ stays the same: the numerator p̂ − p₀ is unchanged, the denominator √(p₀(1 − p₀)/n) is halved, so z₀ DOUBLES. The same "small gap", such as 7.25% versus 5%, becomes more convincing as a real gap when the sample is bigger. That is the power of a large sample, and also why you must separate "statistically significant" from "practically significant" (section "How it works at a company").</p>

<h3>2. The biggest trap: the denominator uses p₀, NOT p̂</h3>
<p>Lesson 7.5 (confidence interval) uses √(p̂(1 − p̂)/n) in the denominator. Many students copy it into the test out of habit. That is an error. The reason lies in the question each lesson answers:</p>
<table>
<thead><tr><th></th><th>Confidence interval (lesson 7.5)</th><th>Test (this lesson)</th></tr></thead>
<tbody>
<tr><td>What do you know about p?</td><td>Nothing; you are searching for p</td><td>You are examining one specific claim: p = p₀</td></tr>
<tr><td>Where does the wobble of p̂ come from?</td><td>p must be estimated by p̂ ⇒ √(p̂(1 − p̂)/n)</td><td>Assume H₀ ⇒ p = p₀ ⇒ √(p₀(1 − p₀)/n)</td></tr>
</tbody>
</table>
<p><strong>The courtroom picture (lesson 8.2).</strong> A test is a trial that starts from "assume the defendant is innocent". Every calculation is done INSIDE that assumed world: "if H₀ is true, how much does p̂ wobble?". In that world p is already known to be p₀, so there is no reason to estimate it by p̂. Using p̂ means you secretly trusted the data before the trial.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — using √(p̂(1 − p̂)/n) in a test.</strong> The test of H₀: p = p₀ uses <strong>p₀</strong> in the denominator (or np₀(1 − p₀) in the X form). Example 3 below shows the wrong formula turning z from −2.3842 into −1.9153 and reversing the conclusion (right: reject, wrong: fail to reject). Be careful: the wrong formula does NOT always make the test timid; for p₀ near 0 or 1 it can even inflate the true α (program 5, table 2). How to avoid it: when you see "test" the denominator contains only p₀; use p̂ only when you see "confidence interval".</p></div>

<h3>3. Montgomery's 7-step procedure, proportion version</h3>
<p>Same frame as lesson 8.3; only the parameter and the statistic change. Steps 4–6 "set the rules" BEFORE looking at the numbers.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Parameter of interest</div><div class="lz-nsub">Say which proportion of which population p is (e.g. p = the defect rate of the production line).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Null hypothesis — H₀: p = p₀</div><div class="lz-nsub">Always an equals sign; p₀ is the number in the claim (as a decimal).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Alternative hypothesis — H₁</div><div class="lz-nsub">p ≠ p₀ (two-sided), p &gt; p₀ (upper), p &lt; p₀ (lower): chosen from the WORDING of the problem (lesson 8.2, section 3).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Significance level — choose α</div><div class="lz-nsub">Given in the problem (0.05, 0.01, 0.02, 0.10…).</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Test statistic — z₀ = (X − np₀)/√(np₀(1 − p₀))</div><div class="lz-nsub">Write the formula, do not plug in yet. Check that np₀ and n(1 − p₀) are large enough.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Reject H₀ if… — the rule</div><div class="lz-nsub">Way 1: z₀ &gt; z<sub>α</sub> (upper), z₀ &lt; −z<sub>α</sub> (lower), |z₀| &gt; z<sub>α/2</sub> (two-sided). Way 2: P-value ≤ α.</div></div></div>
<div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Computations and conclusions</div><div class="lz-nsub">Compute p̂ and z₀ (and P), compare with the rule, write the conclusion IN WORDS in the context of the problem.</div></div></div>
</div>
<div class="formula"><span class="lbl">Rejection rule and P-value for a proportion (Montgomery, section 9.5; same mould as section 9.2)</span>H₁: p &gt; p₀ (upper): reject H₀ if z₀ &gt; z<sub>α</sub>; P = 1 − Φ(z₀)<br>H₁: p &lt; p₀ (lower): reject H₀ if z₀ &lt; −z<sub>α</sub>; P = Φ(z₀)<br>H₁: p ≠ p₀ (two-sided): reject H₀ if |z₀| &gt; z<sub>α/2</sub>; P = 2 × [1 − Φ(|z₀|)]<br>General rule: P ≤ α ⇒ reject H₀; P &gt; α ⇒ fail to reject H₀</div>
<ul>
<li><strong>Φ(z₀) (read "phi of z zero"):</strong> the area under the standard normal curve from −∞ to z₀, read from the standard normal table (lesson 4.6). 1 − Φ(z₀) is the area to the right.</li>
<li><strong>z<sub>α</sub>:</strong> the point with area α in the UPPER tail. Quick table: z<sub>0.10</sub> = 1.282, z<sub>0.05</sub> = 1.645, z<sub>0.025</sub> = 1.960, z<sub>0.02</sub> ≈ 2.054 (problems usually give 2.05), z<sub>0.01</sub> = 2.326 (table 2.33), z<sub>0.005</sub> = 2.576.</li>
<li><strong>Two-sided means each tail gets α/2:</strong> at level 0.05 compare |z₀| with 1.96, not 1.645 (see the trap in lesson 8.3).</li>
</ul>
<p>The two ways (compare with the cut-off, compare P) always give the same conclusion, for the reason in lesson 8.3, section 4. The P-value still only says "if H₀ is true, how likely is data this extreme". It is NOT the probability that H₀ is true; and "fail to reject" does NOT mean "H₀ is true" (lesson 8.2).</p>

<h3>4. The large-sample condition: count the expected "successes", do not just look at n</h3>
<p>The z₀ form is valid only through the normal approximation to the binomial (lesson 4.8). The approximation is good when the binomial shape has enough room to become a bell, i.e. when the expected number of successes AND the expected number of failures are both not too small. In a test, "expected" is computed under H₀:</p>
<div class="formula"><span class="lbl">Condition for the normal approximation in a proportion test</span>np₀ &gt; 5 and n(1 − p₀) &gt; 5 (Montgomery's rule for the normal approximation, section 4.7)<br>Safer (many books): np₀ ≥ 10 and n(1 − p₀) ≥ 10</div>
<ul>
<li><strong>Use p₀, not p̂, to check the condition.</strong> For the confidence interval (lesson 7.5) we check np̂; for a test we check np₀, because the whole problem lives in the H₀ world.</li>
<li><strong>A big n is not enough.</strong> p₀ = 0.001, n = 1000 ⇒ np₀ = 1: the binomial piles up against 0, is badly skewed and is not a bell.</li>
<li><strong>Exams:</strong> they usually say "large sample" and give nice numbers; a concept question may ask which sample is usable (count np₀ and n(1 − p₀), see question 4 in section 🎯).</li>
</ul>
<p>Program 5 runs an "exhaustive" experiment: with p₀ = 0.05 and nominal α = 0.05 (upper tail), it computes exactly the probability of a false rejection when H₀ is true (the true type I error) by adding the binomial probabilities of every x that leads to rejection.</p>
<pre><code class="language-python">from math import comb, sqrt
from statistics import NormalDist
Z = NormalDist()

alpha = 0.05
zc = Z.inv_cdf(1 - alpha)

def pmf(n, k, p):
    return comb(n, k) * p ** k * (1 - p) ** (n - k)

def alpha_that(n, p0, phai, mau_so_p0):
    a = 0.0
    for x in range(n + 1):
        ph = x / n
        if mau_so_p0:
            se = sqrt(p0 * (1 - p0) / n)
        else:
            if ph in (0.0, 1.0):
                continue
            se = sqrt(ph * (1 - ph) / n)
        z = (ph - p0) / se
        if (phai and z &gt; zc) or ((not phai) and z &lt; -zc):
            a += pmf(n, x, p0)
    return a

print("Bang 1: dung mau so p0, H1: p &gt; p0 = 0.05")
print("    n   n*p0   alpha that")
for n in [10, 20, 50, 100, 200, 400, 1000]:
    print(f"{n:5d} {n * 0.05:6.1f} {alpha_that(n, 0.05, True, True):10.4f}")
print()
print("Bang 2: n = 400, alpha danh nghia = 0.05")
print(" p0   phia   alpha that (p0)   alpha that (p_hat, SAI)")
for p0, phai in [(0.05, True), (0.05, False), (0.50, True), (0.95, True), (0.95, False)]:
    ten = "phai" if phai else "trai"
    print(f"{p0:4.2f}  {ten}  {alpha_that(400, p0, phai, True):13.4f} {alpha_that(400, p0, phai, False):20.4f}")</code></pre>
<div class="out">Bang 1: dung mau so p0, H1: p &gt; p0 = 0.05
    n   n*p0   alpha that
   10    0.5     0.0861
   20    1.0     0.0755
   50    2.5     0.0378
  100    5.0     0.0631
  200   10.0     0.0444
  400   20.0     0.0480
 1000   50.0     0.0511

Bang 2: n = 400, alpha danh nghia = 0.05
 p0   phia   alpha that (p0)   alpha that (p_hat, SAI)
0.05  phai         0.0480               0.0307
0.05  trai         0.0355               0.0614
0.50  phai         0.0494               0.0494
0.95  phai         0.0355               0.0614
0.95  trai         0.0480               0.0307</div>
<p><strong>Reading table 1.</strong> When np₀ is small (n = 10: np₀ = 0.5) the true α is 0.0861, well above 0.05: you think you raise a false alarm 5% of the time, but it is really more than 8%. As n grows, the true α hovers near 0.05 (0.0480 at n = 400, 0.0511 at n = 1000), still jumping up and down because X takes only integer values. Do not look for a steady rise or fall. <strong>Reading table 2.</strong> The wrong denominator p̂ changes the true α in a direction that depends on the tail: with p₀ = 0.05 in the upper tail it drops to 0.0307 (too cautious, losing power), but in the lower tail it rises to 0.0614 (more false alarms than you declared). At p₀ = 0.50 the two ways nearly coincide (both 0.0494), because p̂(1 − p̂) and p₀(1 − p₀) are both close to 0.25.</p>
<p><strong>What if the sample is too small?</strong> Use the binomial distribution of lesson 3.5 directly: the upper-tail P-value is P(X ≥ x | p = p₀) = Σ C(n, k) p₀<sup>k</sup>(1 − p₀)<sup>n−k</sup> summed from k = x to n (Σ is read "sigma" and means "add them all up"). Program 6 compares the two methods:</p>
<pre><code class="language-python">from math import comb, sqrt
from statistics import NormalDist
Z = NormalDist()

def p_chinh_xac(n, p0, x):
    return sum(comb(n, k) * p0 ** k * (1 - p0) ** (n - k) for k in range(x, n + 1))

p0 = 0.10
for n, x in [(20, 5), (400, 50)]:
    z0 = (x - n * p0) / sqrt(n * p0 * (1 - p0))
    print(f"n = {n}, x = {x}: n*p0 = {n * p0:.1f}")
    print(f"  P chinh xac = P(X &gt;= {x} | p = 0.10) = {p_chinh_xac(n, p0, x):.4f}")
    print(f"  z0 = {z0:.4f} | P xap xi chuan = {1 - Z.cdf(z0):.4f}")</code></pre>
<div class="out">n = 20, x = 5: n*p0 = 2.0
  P chinh xac = P(X &gt;= 5 | p = 0.10) = 0.0432
  z0 = 2.2361 | P xap xi chuan = 0.0127
n = 400, x = 50: n*p0 = 40.0
  P chinh xac = P(X &gt;= 50 | p = 0.10) = 0.0601
  z0 = 1.6667 | P xap xi chuan = 0.0478</div>
<p>For n = 20 (np₀ = 2 &lt; 5) the exact P is 0.0432 while the normal approximation says 0.0127, "overconfident" by more than a factor of 3. For n = 400 (np₀ = 40, comfortably large) the two P-values are close (0.0601 and 0.0478) but still lie on opposite sides of the 0.05 line. That is a matter of integer counts; the ★ section at the end has the "continuity correction" to narrow the gap. Multiple-choice exams in this course always use z₀.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — relaxing because n is big and not counting np₀ and n(1 − p₀).</strong> n = 200 but p₀ = 0.01 gives np₀ = 2 &lt; 5: z₀ may not be used. How to avoid it: ALWAYS compute the two products np₀ and n(1 − p₀) in step 5 and write them down before computing z₀.</p></div>

<h3>5. The confidence interval and the proportion test do not match exactly</h3>
<p>In lesson 8.3 a two-sided test at level α rejects H₀: μ = μ₀ if and only if μ₀ lies outside the 100(1 − α)% confidence interval. For a proportion the two formulas use two different denominators (p̂ for the interval, p₀ for the test), so the agreement is only APPROXIMATE, and sometimes the conclusions differ. Program 7 uses exactly the data of example 3 (n = 300, X = 276, p₀ = 0.95, level 98%):</p>
<pre><code class="language-python">from math import sqrt
from statistics import NormalDist
Z = NormalDist()

n, x, p0, alpha = 300, 276, 0.95, 0.02
p_hat = x / n
zc = Z.inv_cdf(1 - alpha / 2)
print(f"z_0.01 = {zc:.4f}")
se_ci = sqrt(p_hat * (1 - p_hat) / n)
lo, hi = p_hat - zc * se_ci, p_hat + zc * se_ci
print(f"KTC 98% (dung p_hat): ({lo:.4f}, {hi:.4f}) | chua 0.95 ? {lo &lt;= p0 &lt;= hi}")
z0 = (p_hat - p0) / sqrt(p0 * (1 - p0) / n)
print(f"Kiem dinh hai phia (dung p0): z0 = {z0:.4f} | |z0| &gt; z_0.01 ? {abs(z0) &gt; zc}")
print("=&gt; KTC: khong bac bo; kiem dinh: bac bo. Hai cach lech nhau vi mau so khac nhau")</code></pre>
<div class="out">z_0.01 = 2.3263
KTC 98% (dung p_hat): (0.8836, 0.9564) | chua 0.95 ? True
Kiem dinh hai phia (dung p0): z0 = -2.3842 | |z0| &gt; z_0.01 ? True
=&gt; KTC: khong bac bo; kiem dinh: bac bo. Hai cach lech nhau vi mau so khac nhau</div>
<p>The interval (0.8836, 0.9564) contains 0.95 ⇒ "do not reject", yet the z₀ test rejects. Nobody is wrong: they answer slightly different questions. Exam rule: if the problem asks for a "test", use z₀ with p₀; if it asks for a "confidence interval", use p̂. For an interval that TRULY matches the p₀ test there is the Wilson interval (★ section).</p>

<h3>6. Summary table: which test statistic do I choose?</h3>
<p>The three one-sample tests of this chapter share the same 7-step frame; only the statistic differs. Answer the questions in the diagram in order:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Question 1</span><span class="lz-t">What is the problem about?</span><span class="lz-d">"proportion / percentage / x out of n" ⇒ parameter p ⇒ the proportion z₀ (this lesson). "mean / average" ⇒ question 2.</span></div>
<div class="lz-step"><span class="lz-k">Question 2</span><span class="lz-t">Is σ known?</span><span class="lz-d">The population σ is given ⇒ z₀ (lesson 8.3). Only the sample s ⇒ t₀ (lesson 8.4).</span></div>
<div class="lz-step"><span class="lz-k">Question 3</span><span class="lz-t">Are the conditions met?</span><span class="lz-d">Proportion: np₀ and n(1 − p₀) large enough. Mean: a normal population or a large n.</span></div>
<div class="lz-step"><span class="lz-k">Question 4</span><span class="lz-t">One- or two-sided H₁?</span><span class="lz-d">Choose z<sub>α</sub> or z<sub>α/2</sub>; one-sided P or doubled.</span></div>
</div>
<table>
<thead><tr><th>Parameter tested</th><th>Test statistic</th><th>Distribution when H₀ is true</th><th>Lesson</th></tr></thead>
<tbody>
<tr><td>μ, σ known</td><td>z₀ = (x̄ − μ₀) / (σ/√n)</td><td>standard normal N(0, 1)</td><td>8.3</td></tr>
<tr><td>μ, σ unknown</td><td>t₀ = (x̄ − μ₀) / (s/√n)</td><td>t with n − 1 degrees of freedom</td><td>8.4</td></tr>
<tr><td>p (proportion), large sample</td><td>z₀ = (X − np₀) / √(np₀(1 − p₀))</td><td>approximately standard normal N(0, 1)</td><td>8.5 (this lesson)</td></tr>
<tr><td>μ₁ − μ₂ (two samples)</td><td>z₀ or t₀ depending on whether the variances are known</td><td>standard normal or t</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-4-hai-trung-binh-biet-phuong-sai">9.4</a>, <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-5-hai-trung-binh-t">9.5</a></td></tr>
<tr><td>p₁ − p₂ (two proportions)</td><td>z₀ with the pooled p̂</td><td>approximately standard normal</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-6-hai-ty-le-di-sau">9.6</a></td></tr>
</tbody>
</table>
<p>The last two rows give you the big picture (they come in the next chapter). Reading tip: look at the <strong>kind of data</strong>. If each item in the sample is a measured number (time, weight), you test a MEAN. If each item is only "yes/no" (defective/not, satisfied/not), you test a PROPORTION.</p>

<h3>7. What if…: change n, the direction, p₀</h3>
<ul>
<li><strong>Increase n, keep p̂:</strong> z₀ grows with √n (multiply n by 4 and z₀ doubles). Even a small gap becomes "significant" with a big enough sample.</li>
<li><strong>Change H₁ from two-sided to one-sided (in the right direction):</strong> P halves. Example 2 below: two-sided P = 0.1540, one-sided only 0.0770 (never choose the side AFTER seeing the numbers; that is cheating).</li>
<li><strong>The problem gives percentages:</strong> convert to decimals first (5% ⇒ 0.05, "12 in 10 000" ⇒ 0.0012). Typing 5 instead of 0.05 gives a meaningless number.</li>
<li><strong>Move p₀ toward 0.5:</strong> p₀(1 − p₀) is largest at 0.5, so the wobble is largest; for the same absolute gap, z₀ is smaller than for p₀ near 0 or 1.</li>
</ul>

<h3>✍ Worked examples by hand</h3>
<p><strong>Example 1 (one-sided, defect rate).</strong> A factory declares a defect rate of 5%. A random check of 400 products finds 29 defective. At the 0.05 significance level, is there evidence that the true defect rate is <em>higher</em> than declared? (numbers invented for the example)</p>
<ol>
<li>Recognise: the keyword "higher than" ⇒ H₁ upper tail; "proportion of defective" ⇒ a test of a proportion.</li>
<li>Parameter p = the true defect rate. H₀: p = 0.05; H₁: p &gt; 0.05; α = 0.05.</li>
<li>Check conditions: np₀ = 400 × 0.05 = 20, n(1 − p₀) = 400 × 0.95 = 380, both ≥ 10 ⇒ use z₀.</li>
<li>Sample proportion p̂ = 29 / 400 = 0.0725.</li>
<li>Numerator: X − np₀ = 29 − 20 = 9.</li>
<li>Denominator: √(np₀(1 − p₀)) = √(400 × 0.05 × 0.95) = √19 ≈ 4.3589.</li>
<li>z₀ = 9 / 4.3589 ≈ <strong>2.0647</strong>. (Check with the p̂ form: se₀ = √(0.05 × 0.95/400) ≈ 0.0109, z₀ = 0.0225/0.0109 ≈ 2.0647.)</li>
<li>Cut-off: z<sub>0.05</sub> = 1.645. Since 2.0647 &gt; 1.645 ⇒ reject H₀.</li>
<li>P-value (upper) = 1 − Φ(2.0647) ≈ <strong>0.0195</strong>. (The table value Φ(2.06) = 0.9803 gives 0.0197; the last digit differs because the table rounds z to 2 decimals; in an exam pick the nearest option.) P ≤ 0.05 ⇒ reject, the same conclusion.</li>
<li>Conclusion in words: at the 0.05 level there is enough evidence that the true proportion of defective products is higher than 5%.</li>
</ol>
<pre><code class="language-python">from math import sqrt
from statistics import NormalDist
Z = NormalDist()

p0, n, x, alpha = 0.05, 400, 29, 0.05
p_hat = x / n
print(f"p_hat = x/n = {p_hat:.4f}")
print(f"Dieu kien: n*p0 = {n * p0:.1f} | n*(1-p0) = {n * (1 - p0):.1f} (deu &gt;= 10)")
tu = x - n * p0
mau = sqrt(n * p0 * (1 - p0))
z0 = tu / mau
print(f"Dang X: tu so x - n*p0 = {tu:.4f} | mau so sqrt(n*p0*(1-p0)) = {mau:.4f}")
print(f"z0 = {z0:.4f}")
se0 = sqrt(p0 * (1 - p0) / n)
print(f"Dang p_hat: se0 = sqrt(p0(1-p0)/n) = {se0:.4f} | z0 = {(p_hat - p0) / se0:.4f}")
zc = Z.inv_cdf(1 - alpha)
print(f"z_0.05 = {zc:.4f} | z0 &gt; z_0.05 ? {z0 &gt; zc}")
P = 1 - Z.cdf(z0)
print(f"P-value (phia phai) = 1 - Phi(z0) = {P:.4f} | P &lt;= alpha ? {P &lt;= alpha}")</code></pre>
<div class="out">p_hat = x/n = 0.0725
Dieu kien: n*p0 = 20.0 | n*(1-p0) = 380.0 (deu &gt;= 10)
Dang X: tu so x - n*p0 = 9.0000 | mau so sqrt(n*p0*(1-p0)) = 4.3589
z0 = 2.0647
Dang p_hat: se0 = sqrt(p0(1-p0)/n) = 0.0109 | z0 = 2.0647
z_0.05 = 1.6449 | z0 &gt; z_0.05 ? True
P-value (phia phai) = 1 - Phi(z0) = 0.0195 | P &lt;= alpha ? True</div>
<p><strong>Example 2 (two-sided, fail to reject).</strong> The product team claims that 70% of users are satisfied with the app. In a random survey of 150 people, 97 say they are satisfied. At the 0.05 level, do the data show that the satisfaction rate <em>differs</em> from 70%? (invented numbers)</p>
<ol>
<li>Recognise: "differs from" ⇒ two-sided. "Satisfied / not" ⇒ a test of a proportion.</li>
<li>H₀: p = 0.70; H₁: p ≠ 0.70; α = 0.05. p̂ = 97/150 ≈ 0.6467.</li>
<li>Conditions: np₀ = 105, n(1 − p₀) = 45, both large enough.</li>
<li>Numerator: X − np₀ = 97 − 105 = −8.</li>
<li>Denominator: √(150 × 0.7 × 0.3) = √31.5 ≈ 5.6125.</li>
<li>z₀ = −8 / 5.6125 ≈ <strong>−1.4254</strong>.</li>
<li>Two-sided cut-off: z<sub>0.025</sub> = 1.96. |z₀| = 1.4254 &lt; 1.96 ⇒ do NOT reject H₀.</li>
<li>Two-sided P-value = 2 × [1 − Φ(1.4254)] ≈ <strong>0.1540</strong> &gt; 0.05 (the table at z = 1.43 gives about 0.153: a rounding difference).</li>
<li>Conclusion in words: there is not enough evidence to say the satisfaction rate differs from 70%. Note that this is NOT "proved to be exactly 70%"; a sample of 150 is simply not strong enough to reject.</li>
</ol>
<pre><code class="language-python">from math import sqrt
from statistics import NormalDist
Z = NormalDist()

p0, n, x, alpha = 0.70, 150, 97, 0.05
p_hat = x / n
print(f"p_hat = {p_hat:.4f}")
print(f"n*p0 = {n * p0:.1f} | n*(1-p0) = {n * (1 - p0):.1f}")
z0 = (x - n * p0) / sqrt(n * p0 * (1 - p0))
print(f"z0 = (x - n*p0)/sqrt(n*p0*(1-p0)) = {z0:.4f}")
zc = Z.inv_cdf(1 - alpha / 2)
print(f"z_0.025 = {zc:.4f} | |z0| &gt; z_0.025 ? {abs(z0) &gt; zc}")
P = 2 * (1 - Z.cdf(abs(z0)))
print(f"P-value hai phia = 2*(1 - Phi(|z0|)) = {P:.4f}")
print(f"P &lt;= alpha ? {P &lt;= alpha}")
print(f"Mot phia (SAI cho de hai phia): P = {Z.cdf(z0):.4f}")</code></pre>
<div class="out">p_hat = 0.6467
n*p0 = 105.0 | n*(1-p0) = 45.0
z0 = (x - n*p0)/sqrt(n*p0*(1-p0)) = -1.4254
z_0.025 = 1.9600 | |z0| &gt; z_0.025 ? False
P-value hai phia = 2*(1 - Phi(|z0|)) = 0.1540
P &lt;= alpha ? False
Mot phia (SAI cho de hai phia): P = 0.0770</div>
<p>The last line of the program deliberately shows that the one-sided P = 0.0770 is exactly half of 0.1540. Forgetting to double in a two-sided problem is a very common error (see question 2 in section 🎯).</p>
<p><strong>Example 3 (FE level: lower tail, small α, and the p̂ trap).</strong> A payment gateway promises "at least 95% of transactions succeed". A random sample of 300 transactions has 276 successes. At α = 0.01, is there evidence that the true success rate is lower than 95%? (invented numbers)</p>
<ol>
<li>Recognise: "at least 95%" is the promise; we doubt it in the LOWER direction ⇒ H₁: p &lt; 0.95 (lower tail). H₀: p = 0.95; α = 0.01.</li>
<li>Conditions: np₀ = 285, n(1 − p₀) = 15 ≥ 10 (few on the "failure" side but still enough).</li>
<li>p̂ = 276/300 = 0.92. Numerator: X − np₀ = 276 − 285 = −9.</li>
<li>Denominator: √(300 × 0.95 × 0.05) = √14.25 ≈ 3.7749.</li>
<li>z₀ = −9 / 3.7749 ≈ <strong>−2.3842</strong>.</li>
<li>Lower cut-off: −z<sub>0.01</sub> = −2.326 (table −2.33). z₀ = −2.3842 &lt; −2.326 ⇒ reject H₀. P = Φ(−2.3842) ≈ <strong>0.0086</strong> &lt; 0.01 (table Φ(−2.38) = 0.0087).</li>
<li>Conclusion in words: at the 0.01 level there is evidence that the true success rate of transactions is below the promised 95%.</li>
<li><strong>The trap:</strong> if you use the denominator √(p̂(1 − p̂)/n) = √(0.92 × 0.08/300) ≈ 0.0157 then z = −0.03/0.0157 ≈ −1.9153, P ≈ 0.0277 &gt; 0.01 ⇒ "fail to reject". Same data, opposite conclusion, only because of the wrong denominator.</li>
</ol>
<pre><code class="language-python">from math import sqrt
from statistics import NormalDist
Z = NormalDist()

p0, n, x, alpha = 0.95, 300, 276, 0.01
p_hat = x / n
print(f"p_hat = {p_hat:.4f} | n*p0 = {n * p0:.1f} | n*(1-p0) = {n * (1 - p0):.1f}")
se0 = sqrt(p0 * (1 - p0) / n)
z_dung = (p_hat - p0) / se0
print(f"DUNG: se0 = sqrt(p0(1-p0)/n) = {se0:.4f} | z0 = {z_dung:.4f}")
se_sai = sqrt(p_hat * (1 - p_hat) / n)
z_sai = (p_hat - p0) / se_sai
print(f"SAI : se  = sqrt(p_hat(1-p_hat)/n) = {se_sai:.4f} | z = {z_sai:.4f}")
zc = Z.inv_cdf(1 - alpha)
print(f"Vach bac bo: -z_0.01 = {-zc:.4f}")
print(f"Dung: z0 &lt; -z_0.01 ? {z_dung &lt; -zc} | P = {Z.cdf(z_dung):.4f}")
print(f"Sai : z  &lt; -z_0.01 ? {z_sai &lt; -zc} | P = {Z.cdf(z_sai):.4f}")</code></pre>
<div class="out">p_hat = 0.9200 | n*p0 = 285.0 | n*(1-p0) = 15.0
DUNG: se0 = sqrt(p0(1-p0)/n) = 0.0126 | z0 = -2.3842
SAI : se  = sqrt(p_hat(1-p_hat)/n) = 0.0157 | z = -1.9153
Vach bac bo: -z_0.01 = -2.3263
Dung: z0 &lt; -z_0.01 ? True | P = 0.0086
Sai : z  &lt; -z_0.01 ? False | P = 0.0277</div>

<h3>🐍 Check it with Python</h3>
<p>Save each program as a file and run it: <code>python3 name.py</code> (Mac) or <code>py name.py</code> (Windows). Only the standard library is used: <code>statistics.NormalDist</code> for Φ and z<sub>α</sub> (<code>NormalDist().cdf(z)</code>, <code>NormalDist().inv_cdf(p)</code>), <code>math.comb</code> for the binomial. The three programs in the examples above and programs 5–7 earlier were really run. The next two programs check and SHOW the two main ideas of this lesson.</p>
<p><strong>Program 4 — the X form and the p̂ form always agree.</strong> Draw 2000 random triples (n, p₀, X), compute z₀ both ways and count the pairs that are equal (difference below 10<sup>−9</sup>):</p>
<pre><code class="language-python">import random
from math import sqrt, isclose
random.seed(291)

dem = 0
print("   n    x     p0     z0 (dang X)   z0 (dang p_hat)")
for k in range(2000):
    n = random.randint(30, 2000)
    p0 = random.choice([0.02, 0.05, 0.1, 0.3, 0.5, 0.8, 0.95])
    x = random.randint(0, n)
    z_x = (x - n * p0) / sqrt(n * p0 * (1 - p0))
    z_p = (x / n - p0) / sqrt(p0 * (1 - p0) / n)
    if isclose(z_x, z_p, abs_tol=1e-9):
        dem += 1
    if k &lt; 4:
        print(f"{n:5d} {x:5d} {p0:6.2f} {z_x:12.4f} {z_p:16.4f}")
print("So cap bang nhau:", dem, "/ 2000")

n, p0 = 400, 0.05
print("sqrt(n*p0*(1-p0))/n =", round(sqrt(n * p0 * (1 - p0)) / n, 6))
print("sqrt(p0*(1-p0)/n)   =", round(sqrt(p0 * (1 - p0) / n), 6))</code></pre>
<div class="out">   n    x     p0     z0 (dang X)   z0 (dang p_hat)
 1378  1296   0.30      51.8835          51.8835
 1058   187   0.95    -115.4029        -115.4029
  829   674   0.80       0.9377           0.9377
 1147   240   0.30      -6.7075          -6.7075
So cap bang nhau: 2000 / 2000
sqrt(n*p0*(1-p0))/n = 0.010897
sqrt(p0*(1-p0)/n)   = 0.010897</div>
<p>All 2000 pairs agree, and √(np₀(1 − p₀))/n = √(p₀(1 − p₀)/n) (both 0.010897 at n = 400, p₀ = 0.05). So either form works; if the problem gives X use the X form, if it gives p̂ use the p̂ form.</p>
<p><strong>Program 8 — see the P-value and the power by simulation.</strong> Each "experiment" takes 400 items and computes the upper-tail P for H₀: p = 0.05. Repeat 20 000 experiments in three worlds: H₀ true, and the true p equal to 0.07 or 0.09. Count the share of experiments with P ≤ 0.05.</p>
<pre><code class="language-python">import random
from math import sqrt
from statistics import NormalDist
Z = NormalDist()
random.seed(8)

n, p0, alpha = 400, 0.05, 0.05
M = 20000

def mot_thi_nghiem(p_that):
    x = sum(1 for _ in range(n) if random.random() &lt; p_that)
    z0 = (x - n * p0) / sqrt(n * p0 * (1 - p0))
    return 1 - Z.cdf(z0)

for ten, p_that in [("H0 dung (p = 0.05)", 0.05), ("p that = 0.07", 0.07), ("p that = 0.09", 0.09)]:
    ps = [mot_thi_nghiem(p_that) for _ in range(M)]
    ti_le = sum(1 for p in ps if p &lt;= alpha) / M
    print(f"{ten} -&gt; ti le bac bo H0 = {ti_le:.4f}")</code></pre>
<div class="out">H0 dung (p = 0.05) -&gt; ti le bac bo H0 = 0.0466
p that = 0.07 -&gt; ti le bac bo H0 = 0.5259
p that = 0.09 -&gt; ti le bac bo H0 = 0.9371</div>
<p>When H₀ is true, the false-rejection rate is 0.0466, close to the chosen α = 0.05 (exactly the meaning of α: the type I error). When the true p is 0.07, the test rejects H₀ in 0.5259 of the runs (only about half); when the true p is 0.09 it rises to 0.9371. This is the "power" of the test (lesson 8.2): the farther the truth is from H₀, the easier it is to detect. Re-run with n = 100 or n = 1600 to see that a bigger n raises the power.</p>

<h3>🎯 What the exam asks</h3>
<p><strong>(a) The question types of this part in PT/FE</strong> (taken from real exams, described qualitatively):</p>
<ul>
<li><strong>Compute the test statistic z₀</strong> from n, p̂ (or X) and p₀; often phrased "find the observed value of the test statistic". Wrong options are usually the result of the p̂ denominator, a forgotten square root, or a wrong sign.</li>
<li><strong>Find the critical value</strong> for a one-sided test ("the critical value for this hypothesis test", with several z<sub>α</sub> given); you must pick the right α and the right SIGN (lower tail ⇒ negative).</li>
<li><strong>Decide to reject or not</strong> ("Reject / Do not reject the null hypothesis") from the number of items rejected out of the number tested.</li>
<li><strong>Set up H₀ and H₁ from the wording</strong> (for example "fewer than 12 in ten thousand" or "a claim that 65% of …"); remember to convert percentages or "x in n" to decimals.</li>
<li><strong>Recognise a two-sided alternative</strong> ("Which of the following is a two-sided alternative hypothesis?").</li>
</ul>
<p><strong>(b) 6 multiple-choice questions in the real-exam style</strong> (numbers differ from the real exams; every answer is printed by <code>09-de.py</code>):</p>
<p><strong>Question 1.</strong> A sample of 500 observations from a binomial population gives 82 successes. You want to test H₀: p = 0.20 against H₁: p &lt; 0.20. Find the value of the test statistic.<br>
A. −2.1740 &nbsp; B. −0.2250 &nbsp; <strong>C. −2.0125</strong> &nbsp; D. 2.0125</p>
<p><em>Answer C.</em> p̂ = 82/500 = 0.164. z₀ = (82 − 100)/√(500 × 0.2 × 0.8) = −18/√80 = −18/8.9443 ≈ −2.0125. <em>Distractors:</em> A uses p̂ in the denominator (section 2); B forgets the square root of the denominator (−18/80); D has the wrong sign (82 &lt; 100, so z₀ must be negative).</p>
<p><strong>Question 2.</strong> A café claims that 60% of its customers order a drink with milk. In a random sample of 200 customers, 132 order a drink with milk. Test H₀: p = 0.60 against H₁: p ≠ 0.60. The P-value is closest to:<br>
<strong>A. 0.0833</strong> &nbsp; B. 0.0416 &nbsp; C. 0.9584 &nbsp; D. 0.9167</p>
<p><em>Answer A.</em> z₀ = (132 − 120)/√(200 × 0.6 × 0.4) = 12/√48 = 12/6.9282 ≈ 1.7321. Two-sided: P = 2 × [1 − Φ(1.7321)] = 2 × 0.0416 ≈ 0.0833. <em>Distractors:</em> B is the one-sided P (forgot to double); C is Φ(z₀), the area to the LEFT, not a tail; D is 1 − P. Self-check: z₀ ≈ 1.73 is fairly far from the centre, so the two-sided P must be small (below 0.1); an answer near 1 is a left-hand area, not a P-value.</p>
<p><strong>Question 3.</strong> A courier firm says at least 90% of its parcels arrive on time. To test whether the true proportion is less than 0.90, a random sample of 200 parcels is taken and 171 arrive on time. At the 0.02 significance level, what is the critical value and the decision? Let z<sub>0.02</sub> = 2.05, z<sub>0.01</sub> = 2.33, z<sub>0.05</sub> = 1.645.<br>
A. −2.05; fail to reject H₀ &nbsp; B. ±2.33; fail to reject H₀ &nbsp; C. −1.645; reject H₀ &nbsp; <strong>D. −2.05; reject H₀</strong></p>
<p><em>Answer D.</em> H₁: p &lt; 0.90 ⇒ one-sided lower, critical value −z<sub>0.02</sub> = −2.05. z₀ = (171 − 180)/√(200 × 0.9 × 0.1) = −9/√18 = −9/4.2426 ≈ −2.1213 &lt; −2.05 ⇒ reject H₀. <em>Distractors:</em> A uses p̂ in the denominator (z ≈ −1.8074, not beyond −2.05, hence "fail to reject"); B treats it as two-sided (α/2 = 0.01 ⇒ 2.33), and then |z₀| = 2.1213 &lt; 2.33; C wrongly uses α = 0.05.</p>
<p><strong>Question 4.</strong> The null hypothesis is H₀: p = 0.04. For which sample size can the normal approximation to the test statistic be used?<br>
A. n = 60 &nbsp; <strong>B. n = 400</strong> &nbsp; C. n = 100 &nbsp; D. n = 120</p>
<p><em>Answer B.</em> We need np₀ and n(1 − p₀) large enough. With p₀ = 0.04: n = 60 ⇒ np₀ = 2.4; n = 100 ⇒ 4.0; n = 120 ⇒ 4.8 (all below 5); n = 400 ⇒ np₀ = 16, n(1 − p₀) = 384. <em>Distractors:</em> A, C, D have an n that "looks big" but a small expected number of successes; only B passes.</p>
<p><strong>Question 5.</strong> To test H₀: p = 0.30 with n = 500 and p̂ = 0.34, which expression gives the test statistic z₀?<br>
A. 0.0873 &nbsp; B. 1.8881 &nbsp; <strong>C. 1.9518</strong> &nbsp; D. 95.2381</p>
<p><em>Answer C.</em> z₀ = (0.34 − 0.30)/√(0.30 × 0.70/500) = 0.04/0.020494 ≈ 1.9518. <em>Distractors:</em> A forgets to divide by n inside the root (denominator √(0.3 × 0.7)); B puts p̂ inside the root; D forgets the square root. Check by order of magnitude: a gap of 0.04 against a standard error near 0.02 gives z near 2, which removes A and D immediately.</p>
<p><strong>Question 6.</strong> For H₀: p = 0.40 against H₁: p ≠ 0.40, a test gives P-value = 0.0832. At α = 0.05, the correct conclusion is:<br>
<strong>A. Fail to reject H₀: there is not enough evidence that p differs from 0.40</strong> &nbsp; B. Accept H₀: p equals 0.40 exactly &nbsp; C. Reject H₀ because 0.0832 &gt; 0.05 &nbsp; D. The probability that H₀ is true is 0.0832</p>
<p><em>Answer A.</em> P = 0.0832 &gt; α = 0.05 ⇒ fail to reject. <em>Distractors:</em> B ("accept H₀: p is exactly 0.40") is wrong because failing to reject only means not enough evidence; C reverses the rule (reject when P is SMALLER than or equal to α); D misreads the P-value, which is not the probability that H₀ is true.</p>
<p><strong>(c) Speed tips and self-checks.</strong> (1) Estimate the size: z₀ ≈ (p̂ − p₀) divided by about √(p₀(1 − p₀)/n); if the gap is about one standard error, z is about 1. (2) The sign of z₀ must match the direction: p̂ &lt; p₀ ⇒ z₀ negative. (3) A P-value must lie in [0, 1] and equals exactly twice the one-sided P. (4) A huge result (like 95) means a forgotten square root. (5) When finished, check the X form with the p̂ form.</p>
<p><strong>(d) Common traps.</strong> p̂ instead of p₀ in the denominator (section 2); forgetting to double for two-sided; the sign of the critical value in the lower tail; typing a percentage instead of a decimal; concluding "accept H₀"; not counting np₀ and n(1 − p₀).</p>

<h3>How it works at a company</h3>
<p>Scenario (assumed numbers): the checkout page of a small e-commerce site; the old version has a payment-completion rate of 32% (measured on a very large number of visits, so treated as known). The team tries a new layout on 2000 visits and sees 704 completions (p̂ = 0.352). H₀: p = 0.32, H₁: p &gt; 0.32, α = 0.05.</p>
<ul>
<li><strong>Excel/Google Sheets:</strong> <code>=(704-2000*0.32)/SQRT(2000*0.32*0.68)</code> for z₀; <code>=1-NORM.S.DIST(z0,TRUE)</code> for the upper-tail P; <code>=NORM.S.INV(0.95)</code> for z<sub>0.05</sub>.</li>
<li><strong>SQL (PostgreSQL):</strong> <code>SELECT COUNT(*) AS n, COUNT(*) FILTER (WHERE completed) AS x FROM checkout_sessions WHERE variant = 'new'</code> then compute z₀ in the application layer.</li>
<li><strong>Plain Python:</strong> program 11 below uses <code>NormalDist</code>.</li>
</ul>
<pre><code class="language-python">from math import sqrt, ceil
from statistics import NormalDist
Z = NormalDist()

p0, n, x, alpha = 0.32, 2000, 704, 0.05
sd0 = sqrt(n * p0 * (1 - p0))
z0 = (x - n * p0) / sd0
print(f"p_hat = {x / n:.4f} | n*p0 = {n * p0:.1f}")
print(f"z0 = {z0:.4f} | P (phia phai) = {1 - Z.cdf(z0):.6f}")

zc = Z.inv_cdf(1 - alpha)
x_min = ceil(n * p0 + zc * sd0)
print(f"x_min de bac bo = {x_min} (p_hat = {x_min / n:.4f})")
for xx in [x_min - 1, x_min]:
    z = (xx - n * p0) / sd0
    print(f"  x = {xx}: z0 = {z:.4f} | bac bo ? {z &gt; zc}")</code></pre>
<div class="out">p_hat = 0.3520 | n*p0 = 640.0
z0 = 3.0679 | P (phia phai) = 0.001078
x_min de bac bo = 675 (p_hat = 0.3375)
  x = 674: z0 = 1.6298 | bac bo ? False
  x = 675: z0 = 1.6777 | bac bo ? True</div>
<p>z₀ ≈ 3.0679 and P ≈ 0.001078, very small ⇒ reject H₀. The program also computes a "count threshold": at n = 2000 you need only 675 completions (p̂ ≈ 0.3375) to reject at the 0.05 level; 674 is not enough. Engineering teams often use this to set alert thresholds.</p>
<div class="callout warn"><strong>Three things to remember in practice.</strong> (1) <em>Statistically significant is not always practically significant:</em> with a huge n, a gap of 0.1 percentage point can give a tiny P; also ask "how big a gap is worth shipping". (2) <em>Comparing with historical numbers is not a real A/B test:</em> the old and new versions ran in two different periods and may differ because of seasons or promotions. A proper A/B test splits users randomly and simultaneously and compares TWO proportions (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-6-hai-ty-le-di-sau">lesson 9.6</a>). (3) <em>Peeking:</em> opening the dashboard every day and stopping as soon as P &lt; 0.05 pushes the false-alarm rate far above α. The American Statistical Association (ASA) published a statement on the use and misuse of p-values in 2016.</div>
<p>To go deeper on online experiments: the Statistics &amp; Data Science course, lesson <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-1-vi-sao-ab">8.1 (why run experiments)</a> and lesson <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-3-bay-ab">8.3 (traps: sample-ratio mismatch, peeking…)</a>; on right and wrong readings of the p-value: lesson <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-2-p-value-dung-sai">5.2</a>. For measuring and alerting on 5xx errors in a real system: the course <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a>.</p>

<h3>What the interviewer will ask</h3>
<ul>
<li><strong>"Why does the test of a proportion use p₀ in the denominator while the confidence interval uses p̂?"</strong> Answer: the test computes the wobble of p̂ in the world "H₀ is true", so p = p₀; the interval has no hypothesis, p is unknown and must be estimated by p̂.</li>
<li><strong>"The conversion rate went from 3.2% to 3.5%, P-value 0.03. Ship it right away?"</strong> Answer: a small P says the gap is hard to explain by chance, but you must also ask about the size of the effect (is it worth the cost to ship?), the experiment design (random, simultaneous groups?), and whether anyone peeked.</li>
<li><strong>"What does P-value = 0.03 mean?"</strong> Answer: if H₀ is true, the probability of seeing data at least this extreme is 3%. It is not the probability that H₀ is true, and certainly not the probability that the result is luck.</li>
</ul>

<h3>★ Advanced / beyond the syllabus (not examined)</h3>
<p><strong>Continuity correction.</strong> X takes only integer values but the normal curve is continuous. To compute P(X ≥ x) with the normal curve, replace x by x − 0.5 (lesson 4.8). Program 12 applies it to example 1 and compares with the exact binomial P. Exams of this course do NOT use the correction in the z₀ formula of this lesson.</p>
<p><strong>The Wilson interval.</strong> It is the set of ALL values p₀ that the two-sided z-test (denominator with p₀) does not reject, so it matches the p₀ test exactly (unlike the interval in lesson 7.5). It has a closed formula; program 12 computes the 98% Wilson interval for the data of example 3 and checks that at both end points z₀ equals ±z<sub>0.01</sub>.</p>
<pre><code class="language-python">from math import sqrt, comb
from statistics import NormalDist
Z = NormalDist()

n, x, p0 = 400, 29, 0.05
sd0 = sqrt(n * p0 * (1 - p0))
z_thuong = (x - n * p0) / sd0
z_hc = (x - 0.5 - n * p0) / sd0
p_ct = sum(comb(n, k) * p0 ** k * (1 - p0) ** (n - k) for k in range(x, n + 1))
print(f"Khong hieu chinh: z0 = {z_thuong:.4f} | P = {1 - Z.cdf(z_thuong):.4f}")
print(f"Hieu chinh (x - 0.5): z0 = {z_hc:.4f} | P = {1 - Z.cdf(z_hc):.4f}")
print(f"P nhi thuc chinh xac = {p_ct:.4f}")

n, x = 300, 276
ph = x / n
z = Z.inv_cdf(0.99)
tam = (ph + z ** 2 / (2 * n)) / (1 + z ** 2 / n)
nua = z * sqrt(ph * (1 - ph) / n + z ** 2 / (4 * n ** 2)) / (1 + z ** 2 / n)
lo, hi = tam - nua, tam + nua
print(f"Wilson 98%: ({lo:.4f}, {hi:.4f}) | chua 0.95 ? {lo &lt;= 0.95 &lt;= hi}")
for ten, p in [("can duoi", lo), ("can tren", hi)]:
    print(f"  {ten} p = {p:.4f}: z0 = {(ph - p) / sqrt(p * (1 - p) / n):.4f}")</code></pre>
<div class="out">Khong hieu chinh: z0 = 2.0647 | P = 0.0195
Hieu chinh (x - 0.5): z0 = 1.9500 | P = 0.0256
P nhi thuc chinh xac = 0.0307
Wilson 98%: (0.8757, 0.9494) | chua 0.95 ? False
  can duoi p = 0.8757: z0 = 2.3263
  can tren p = 0.9494: z0 = -2.3263</div>
<p>Result: exact P 0.0307, uncorrected 0.0195, corrected 0.0256 (closer to the exact value). The 98% Wilson interval is (0.8757, 0.9494), which excludes 0.95, consistent with the test rejecting (while the interval of lesson 7.5 contains 0.95). Also, for a two-sided test, z₀² has a chi-square distribution with one degree of freedom (chi-square is outside this chapter).</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Scenario (assumed numbers): the drink stall near the school gate says "40% of customers buy bubble tea". You count 250 customers and see 118 buy bubble tea. You want to know whether the true share DIFFERS from 40%, at α = 0.05.</li>
<li>On paper: write H₀ and H₁ (two-sided), check np₀ and n(1 − p₀), compute p̂, then z₀ = (X − np₀)/√(np₀(1 − p₀)).</li>
<li>Compare |z₀| with z<sub>0.025</sub> = 1.96 and write the conclusion in words.</li>
<li>Run program 10 to check, then try changing X to 109 and to 100 and see how the conclusion changes.</li>
</ol>
<p><strong>Done when:</strong> you get z₀ ≈ 2.3238, P ≈ 0.0201, and the conclusion "reject H₀ at the 0.05 level".</p></div>
<pre><code class="language-python">from math import sqrt
from statistics import NormalDist
Z = NormalDist()

p0, n, x, alpha = 0.40, 250, 118, 0.05
print(f"p_hat = {x / n:.4f}")
print(f"n*p0 = {n * p0:.1f} | n*(1-p0) = {n * (1 - p0):.1f}")
z0 = (x - n * p0) / sqrt(n * p0 * (1 - p0))
print(f"z0 = {z0:.4f}")
print(f"vach hai phia: +-{Z.inv_cdf(1 - alpha / 2):.4f}")
P = 2 * (1 - Z.cdf(abs(z0)))
print(f"P-value = {P:.4f} | bac bo H0 ? {P &lt;= alpha}")</code></pre>
<div class="out">p_hat = 0.4720
n*p0 = 100.0 | n*(1-p0) = 150.0
z0 = 2.3238
vach hai phia: +-1.9600
P-value = 0.0201 | bac bo H0 ? True</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">population proportion p</span><span class="v">the true share of the whole population with the property under study.</span></div>
<div class="kv"><span class="k">sample proportion p̂</span><span class="v">p̂ = X / n, the share in the sample.</span></div>
<div class="kv"><span class="k">test statistic z₀</span><span class="v">(X − np₀)/√(np₀(1 − p₀)), the departure from H₀ in standard deviations.</span></div>
<div class="kv"><span class="k">null value p₀</span><span class="v">the number in the claim, used in the denominator of z₀.</span></div>
<div class="kv"><span class="k">large-sample condition</span><span class="v">np₀ and n(1 − p₀) large enough (&gt; 5 in Montgomery, ≥ 10 to be safe).</span></div>
<div class="kv"><span class="k">P-value</span><span class="v">tail area from z₀ in the direction of H₁; P ≤ α means reject H₀.</span></div>
<div class="kv"><span class="k">fail to reject H₀</span><span class="v">not enough evidence against H₀; it does not mean H₀ is true.</span></div>
<div class="kv"><span class="k">exact binomial test</span><span class="v">uses the binomial distribution directly, for small samples.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Test of a proportion: H₀: p = p₀, statistic z₀ = (X − np₀)/√(np₀(1 − p₀)) = (p̂ − p₀)/√(p₀(1 − p₀)/n), approximately standard normal if H₀ is true.</li>
<li>The denominator uses p₀, NOT p̂ (unlike the confidence interval of lesson 7.5): a test computes everything in the world "H₀ is true".</li>
<li>Condition: np₀ and n(1 − p₀) large enough (&gt; 5 in Montgomery, ≥ 10 to be safe); for small samples use the exact binomial.</li>
<li>The 7-step procedure, the cut-offs z<sub>α</sub> / z<sub>α/2</sub> and the P-value (doubled for two-sided) are exactly as in lesson 8.3.</li>
<li>Choosing the statistic: proportion ⇒ the proportion z₀; mean with σ known ⇒ z₀; mean with σ unknown ⇒ t₀.</li>
<li>"Fail to reject" ≠ "H₀ is true"; statistically significant ≠ practically significant.</li>
</ul>

<a class="link-card" href="/exam?course=MAS291" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">MAS291 exam room: practise PT and FE papers</span><span class="lc-sub">Do real papers against the clock and apply the self-check tips of section 🎯.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Z-test" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Wikipedia: Z-test</span><span class="lc-sub">Includes the one-sample test of a proportion, to compare the formula with another source.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Binomial_proportion_confidence_interval" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Wikipedia: Binomial proportion confidence interval</span><span class="lc-sub">The different intervals for a proportion, including the Wilson interval of the ★ section.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Python: the statistics module</span><span class="lc-sub">Documentation of NormalDist (cdf, inv_cdf) used in this lesson's programs.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 8 · Bài 8.5 · Montgomery mục 9.5 — Tests on a Population Proportion (kiểm định tỷ lệ tổng thể) · FLM buổi 46</span>
<h2>Kiểm định tỷ lệ: đổi số đếm X thành z₀ = (X − np₀)/√(np₀(1 − p₀)), và mẫu số dùng p₀ chứ không dùng p̂</h2>
<p class="lead">Hai bài trước kiểm định một TRUNG BÌNH. Nhưng nhiều câu hỏi đời thật là câu hỏi về TỶ LỆ: bao nhiêu phần trăm sản phẩm lỗi, bao nhiêu phần trăm người dùng hài lòng, bao nhiêu phần trăm request thành công. Bài này dạy kiểm định H₀: p = p₀ bằng thống kê z₀, giải thích vì sao nó chính là phép chuẩn hoá của một biến nhị thức, vì sao mẫu số phải dùng p₀ (khác hẳn khoảng tin cậy), khi nào được dùng (mẫu đủ lớn), cách tính P-value, và cuối bài là bảng tổng kết "gặp đề thì chọn thống kê nào".</p>
<div class="callout ok"><strong>Phần này ứng với:</strong> Montgomery &amp; Runger mục <strong>9.5 Tests on a Population Proportion</strong> (số mục con có thể lệch chút giữa các bản in). FLM <strong>buổi 46</strong> (cuối khối buổi 41–46 của Chương 9 Montgomery, CLO8); trên web chương này là Chương 8. Cần nhớ từ trước: H₀/H₁, α, một phía/hai phía ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-2-nen-kiem-dinh">bài 8.2</a>; quy trình 7 bước, giá trị tới hạn và P-value của kiểm định z ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-3-kiem-dinh-z">bài 8.3</a>; kiểm định t ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-4-kiem-dinh-t">bài 8.4</a>; phân phối nhị thức ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-5-deu-nhi-thuc">bài 3.5</a>; xấp xỉ chuẩn cho nhị thức ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-8-xap-xi-chuan-di-sau">bài 4.8</a>; khoảng tin cậy cho tỷ lệ ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-5-ci-ty-le">bài 7.5</a>. Bài sau: so sánh HAI tỷ lệ ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-6-hai-ty-le-di-sau">bài 9.6</a>.</div>

<h3>0. Đọc ký hiệu và từ khoá trước khi vào bài</h3>
<p>Mỗi ký hiệu là một câu nói thường. Đọc to từng dòng một lần.</p>
<div class="kv-grid">
<div class="kv"><span class="k">p, population proportion (tỷ lệ tổng thể)</span><span class="v">tỷ lệ THẬT của cả tổng thể có tính chất đang quan tâm (lỗi, hài lòng, thành công). Bạn không biết nó, đó là thứ cần kiểm.</span></div>
<div class="kv"><span class="k">p₀ (đọc "p không"), hypothesized value (giá trị giả thuyết)</span><span class="v">con số trong câu khẳng định của đề, ví dụ "tỷ lệ lỗi là 5%" thì p₀ = 0.05. H₀: p = p₀.</span></div>
<div class="kv"><span class="k">X, số "thành công" trong mẫu</span><span class="v">đếm số phần tử của mẫu có tính chất đó (29 sản phẩm lỗi trong 400). Ở bài 3.5, nếu mỗi lần độc lập thì X có phân phối nhị thức B(n, p).</span></div>
<div class="kv"><span class="k">p̂ (đọc "p mũ"), sample proportion (tỷ lệ mẫu)</span><span class="v">p̂ = X / n, tỷ lệ trong mẫu. Dùng thập phân (0.0725), không dùng phần trăm (7.25%) khi thay vào công thức.</span></div>
<div class="kv"><span class="k">z₀ (đọc "z không"), test statistic (thống kê kiểm định)</span><span class="v">con số tính từ mẫu, đo X (hoặc p̂) cách giá trị H₀ bao nhiêu "bước", mỗi bước là một độ lệch chuẩn tính trong thế giới H₀.</span></div>
<div class="kv"><span class="k">√(np₀(1 − p₀))</span><span class="v">độ lệch chuẩn của X khi H₀ đúng (bài 3.5: V(X) = np(1 − p)). Đọc: căn của n nhân p không nhân một trừ p không.</span></div>
<div class="kv"><span class="k">√(p₀(1 − p₀)/n)</span><span class="v">độ lệch chuẩn của p̂ khi H₀ đúng, tức sai số chuẩn dưới H₀ (standard error under H₀).</span></div>
<div class="kv"><span class="k">P-value (giá trị P), critical value (giá trị tới hạn)</span><span class="v">giống bài 8.3: diện tích đuôi từ z₀ ra xa, và điểm z<sub>α</sub> chặn đuôi diện tích α.</span></div>
</div>
<p>Từ khoá tiếng Anh trong đề báo hiệu dạng bài:</p>
<table>
<thead><tr><th>Từ khoá trong đề</th><th>Nghĩa</th><th>Việc phải làm</th></tr></thead>
<tbody>
<tr><td>proportion / percentage / fraction / rate (of defective, of satisfied…)</td><td>tỷ lệ / phần trăm / phân số / tỉ lệ (lỗi, hài lòng…)</td><td>tham số là p ⇒ kiểm định tỷ lệ (bài này)</td></tr>
<tr><td>"x of n …" / "out of" / "were rejected" / "arrived on time"</td><td>x trên n … / trong số / bị loại / đến đúng giờ</td><td>có sẵn X và n ⇒ p̂ = X / n; dùng z₀ dạng X hoặc dạng p̂</td></tr>
<tr><td>large sample / binomial population</td><td>mẫu lớn / tổng thể nhị thức</td><td>cho phép dùng xấp xỉ chuẩn ⇒ z₀</td></tr>
<tr><td>claims that / at least / no more than / less than</td><td>khẳng định rằng / ít nhất / không quá / ít hơn</td><td>chọn H₁ một phía hay hai phía (bài 8.2, mục 3)</td></tr>
<tr><td>significance level / at the 0.02 level</td><td>mức ý nghĩa / ở mức 0.02</td><td>α cho sẵn; hai phía thì chia đôi</td></tr>
<tr><td>test statistic / critical value / P-value</td><td>thống kê kiểm định / giá trị tới hạn / giá trị P</td><td>tính z₀ / tra z<sub>α</sub> hoặc z<sub>α/2</sub> / diện tích đuôi</td></tr>
<tr><td>is there sufficient evidence / can we reject H₀</td><td>có đủ bằng chứng không / có bác bỏ được H₀ không</td><td>kết luận "bác bỏ" hoặc "không bác bỏ" H₀</td></tr>
</tbody>
</table>

<h3>1. Trực giác: một tỷ lệ chính là một số đếm nhị thức đã được chia cho n</h3>
<p>Ở bài 8.3, mẫu cho bạn x̄, và nếu H₀ đúng thì x̄ lắc quanh μ₀ với độ lắc σ/√n. Kiểm định tỷ lệ làm đúng một việc tương tự, chỉ khác "con số lấy từ mẫu". Đi theo từng bước:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đếm</span><span class="lz-d">Lấy n phần tử, đếm X phần tử "có tính chất". Nếu mỗi phần tử độc lập và xác suất là p thì X ~ B(n, p) (bài 3.5).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Giả sử H₀ đúng</span><span class="lz-d">Khi đó p = p₀, nên E(X) = np₀ và V(X) = np₀(1 − p₀). Đây là "trung tâm" và "độ lắc" trong thế giới H₀.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chuẩn hoá</span><span class="lz-d">z₀ = (X − E(X)) / độ lệch chuẩn = (X − np₀) / √(np₀(1 − p₀)): X cách tâm bao nhiêu độ lệch chuẩn.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Xấp xỉ chuẩn</span><span class="lz-d">Nếu mẫu đủ lớn, đường chuông chuẩn tắc xấp xỉ phân phối của z₀ (bài 4.8), nên dùng bảng z như bài 8.3.</span></div>
</div>
<div class="formula"><span class="lbl">Thống kê kiểm định tỷ lệ (Montgomery, mục 9.5)</span>H₀: p = p₀<br>z₀ = (X − np₀) / √(np₀(1 − p₀))<br>= (p̂ − p₀) / √(p₀(1 − p₀)/n)<br>(dạng X và dạng p̂ luôn cho CÙNG một con số)</div>
<ul>
<li><strong>X:</strong> số phần tử có tính chất trong mẫu (số đếm nguyên: 0, 1, …, n).</li>
<li><strong>n:</strong> cỡ mẫu. <strong>p₀:</strong> tỷ lệ theo H₀ (dùng thập phân, 5% ⇒ 0.05).</li>
<li><strong>np₀:</strong> số "thành công" bạn KỲ VỌNG thấy nếu H₀ đúng. <strong>X − np₀:</strong> thấy nhiều hơn (dương) hay ít hơn (âm) mức kỳ vọng bao nhiêu phần tử.</li>
<li><strong>√(np₀(1 − p₀)):</strong> độ lệch chuẩn của X khi H₀ đúng ("một bước chân").</li>
<li><strong>p̂ = X / n:</strong> tỷ lệ mẫu. Dạng p̂ có được bằng cách chia CẢ tử lẫn mẫu của dạng X cho n: (X − np₀)/n = p̂ − p₀, và √(np₀(1 − p₀))/n = √(p₀(1 − p₀)/n). Chương trình 4 kiểm 2000 trường hợp ngẫu nhiên: hai dạng luôn bằng nhau.</li>
<li><strong>Điều kiện dùng:</strong> mẫu ngẫu nhiên, các phần tử độc lập; <strong>np₀</strong> và <strong>n(1 − p₀)</strong> đủ lớn (mục 4). Nếu không thoả, đừng dùng công thức này.</li>
</ul>
<p><strong>Liên tưởng đời thường.</strong> Quán cà phê dưới ký túc xá tuyên bố "40% khách gọi trà sữa". Nếu lời tuyên bố đúng, trong 250 khách bạn kỳ vọng khoảng 100 người gọi trà sữa. Thấy 100 hay 98 hay 104 thì chẳng ai nghi ngờ (độ lắc tự nhiên vài người). Thấy 130 thì bạn bắt đầu nghi. z₀ là cái thước đo cho cảm giác "lệch bao nhiêu thì đáng nghi": lệch bao nhiêu NGƯỜI, đem chia cho độ lắc tự nhiên √(250 · 0.4 · 0.6) ≈ 7.7 người.</p>
<p><strong>Nếu… thì sao?</strong> Gấp n lên 4 lần mà p̂ giữ nguyên: tử số p̂ − p₀ không đổi, mẫu số √(p₀(1 − p₀)/n) giảm một nửa, nên z₀ GẤP ĐÔI. Cùng một "độ lệch nhỏ" như 7.25% so với 5%, mẫu càng lớn thì càng đáng tin là lệch thật. Đó là sức mạnh của mẫu lớn, cũng là lý do bạn phải phân biệt "có ý nghĩa thống kê" với "có ý nghĩa thực tế" (mục "Ở công ty làm thế nào").</p>

<h3>2. Bẫy lớn nhất: mẫu số dùng p₀, KHÔNG dùng p̂</h3>
<p>Bài 7.5 (khoảng tin cậy) dùng √(p̂(1 − p̂)/n) ở mẫu số. Rất nhiều bạn quen tay chép sang kiểm định. Đó là lỗi. Lý do nằm ở câu hỏi mỗi bài đang trả lời:</p>
<table>
<thead><tr><th></th><th>Khoảng tin cậy (bài 7.5)</th><th>Kiểm định (bài này)</th></tr></thead>
<tbody>
<tr><td>Bạn biết gì về p?</td><td>Không biết gì, đang đi tìm p</td><td>Đang xét một giả thuyết cụ thể: p = p₀</td></tr>
<tr><td>Độ lắc của p̂ tính từ đâu?</td><td>Phải ước lượng p bằng p̂ ⇒ √(p̂(1 − p̂)/n)</td><td>Giả sử H₀ đúng ⇒ p = p₀ ⇒ √(p₀(1 − p₀)/n)</td></tr>
</tbody>
</table>
<p><strong>Liên tưởng phiên toà (bài 8.2).</strong> Kiểm định là phiên toà bắt đầu bằng "giả sử bị cáo vô tội". Mọi phép tính đều làm TRONG thế giới giả sử đó: "nếu H₀ đúng thì p̂ lắc bao nhiêu?". Trong thế giới ấy p đã được biết là p₀, không có lý do gì đi ước lượng nó bằng p̂. Dùng p̂ nghĩa là bạn đã lén tin vào dữ liệu trước khi xét xử.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng √(p̂(1 − p̂)/n) trong kiểm định.</strong> Kiểm định H₀: p = p₀ dùng <strong>p₀</strong> ở mẫu số (hoặc ở dạng X: np₀(1 − p₀)). Ví dụ 3 dưới đây cho thấy công thức sai làm z đổi từ −2.3842 thành −1.9153 và kết luận bị đảo (đúng: bác bỏ, sai: không bác bỏ). Cẩn thận: công thức sai KHÔNG phải lúc nào cũng làm test "nhát tay"; với p₀ gần 0 hoặc 1 nó có khi làm α thật tăng (chương trình 5, bảng 2). Cách tránh: thấy chữ "test/kiểm định" thì mẫu số chỉ chứa p₀; thấy chữ "confidence interval/khoảng tin cậy" thì mới dùng p̂.</p></div>

<h3>3. Quy trình 7 bước của Montgomery, phiên bản tỷ lệ</h3>
<p>Khung y hệt bài 8.3, chỉ đổi tham số và thống kê. Bước 4–6 là "đặt luật chơi" TRƯỚC khi nhìn số.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Parameter of interest — tham số quan tâm</div><div class="lz-nsub">Nói rõ p là tỷ lệ gì của tổng thể nào (vd p = tỷ lệ sản phẩm lỗi của dây chuyền).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Null hypothesis — H₀: p = p₀</div><div class="lz-nsub">Luôn dấu =, p₀ là con số trong câu khẳng định (thập phân).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Alternative hypothesis — H₁</div><div class="lz-nsub">p ≠ p₀ (hai phía), p &gt; p₀ (phải), p &lt; p₀ (trái): chọn từ CÂU CHỮ của đề (bài 8.2, mục 3).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Significance level — chọn α</div><div class="lz-nsub">Đề cho (0.05, 0.01, 0.02, 0.10…).</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Test statistic — z₀ = (X − np₀)/√(np₀(1 − p₀))</div><div class="lz-nsub">Viết công thức ra, chưa thay số. Kiểm np₀ và n(1 − p₀) đủ lớn.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Reject H₀ if… — luật bác bỏ</div><div class="lz-nsub">Cách 1: z₀ &gt; z<sub>α</sub> (phải), z₀ &lt; −z<sub>α</sub> (trái), |z₀| &gt; z<sub>α/2</sub> (hai phía). Cách 2: P-value ≤ α.</div></div></div>
<div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Computations and conclusions — tính và kết luận</div><div class="lz-nsub">Tính p̂ và z₀ (và P), so với luật, viết kết luận BẰNG LỜI trong ngữ cảnh bài toán.</div></div></div>
</div>
<div class="formula"><span class="lbl">Luật bác bỏ và P-value cho tỷ lệ (Montgomery, mục 9.5; cùng khuôn với mục 9.2)</span>H₁: p &gt; p₀ (phải): bác bỏ H₀ nếu z₀ &gt; z<sub>α</sub>; P = 1 − Φ(z₀)<br>H₁: p &lt; p₀ (trái): bác bỏ H₀ nếu z₀ &lt; −z<sub>α</sub>; P = Φ(z₀)<br>H₁: p ≠ p₀ (hai phía): bác bỏ H₀ nếu |z₀| &gt; z<sub>α/2</sub>; P = 2 × [1 − Φ(|z₀|)]<br>Luật chung: P ≤ α ⇒ bác bỏ H₀; P &gt; α ⇒ không bác bỏ được H₀</div>
<ul>
<li><strong>Φ(z₀) (đọc "phi của z không"):</strong> diện tích dưới đường chuẩn tắc từ −∞ đến z₀, tra từ bảng chuẩn tắc (bài 4.6). 1 − Φ(z₀) là diện tích bên phải.</li>
<li><strong>z<sub>α</sub>:</strong> điểm có diện tích α ở ĐUÔI PHẢI. Bảng nhanh: z<sub>0.10</sub> = 1.282, z<sub>0.05</sub> = 1.645, z<sub>0.025</sub> = 1.960, z<sub>0.02</sub> ≈ 2.054 (đề thường cho 2.05), z<sub>0.01</sub> = 2.326 (bảng 2.33), z<sub>0.005</sub> = 2.576.</li>
<li><strong>Hai phía thì mỗi đuôi α/2:</strong> mức 0.05 ⇒ so |z₀| với 1.96, không phải 1.645 (xem lại bẫy ở bài 8.3).</li>
</ul>
<p>Hai cách (so vạch, so P) luôn cho cùng kết luận, lý do giống bài 8.3, mục 4. P-value vẫn chỉ là "nếu H₀ đúng thì thấy dữ liệu cực đoan cỡ này có xác suất bao nhiêu". Nó KHÔNG phải xác suất H₀ đúng; và "không bác bỏ" KHÔNG có nghĩa "H₀ đúng" (bài 8.2).</p>

<h3>4. Điều kiện mẫu lớn: đếm "thành công" kỳ vọng, không chỉ nhìn n</h3>
<p>Dạng z₀ chỉ đúng nhờ xấp xỉ chuẩn cho nhị thức (bài 4.8). Xấp xỉ này tốt khi đường nhị thức đủ "rộng rãi" để thành hình chuông, tức khi số thành công kỳ vọng VÀ số thất bại kỳ vọng đều không quá nhỏ. Trong kiểm định, "kỳ vọng" tính theo H₀:</p>
<div class="formula"><span class="lbl">Điều kiện dùng xấp xỉ chuẩn cho kiểm định tỷ lệ</span>np₀ &gt; 5 và n(1 − p₀) &gt; 5 (quy tắc Montgomery cho xấp xỉ chuẩn, mục 4.7)<br>An toàn hơn (nhiều sách): np₀ ≥ 10 và n(1 − p₀) ≥ 10</div>
<ul>
<li><strong>Dùng p₀, không dùng p̂, để kiểm điều kiện.</strong> Ở khoảng tin cậy (bài 7.5) ta kiểm np̂; ở kiểm định ta kiểm np₀, vì cả bài toán đang sống trong thế giới H₀.</li>
<li><strong>n lớn chưa đủ.</strong> p₀ = 0.001, n = 1000 ⇒ np₀ = 1: đường nhị thức dồn sát 0, lệch nặng, không phải hình chuông.</li>
<li><strong>Đề thi:</strong> thường ghi "large sample" và cho số đẹp; câu khái niệm có thể hỏi mẫu nào dùng được (đếm np₀ và n(1 − p₀), xem câu 4 phần 🎯).</li>
</ul>
<p>Chương trình 5 làm một thí nghiệm "vét cạn": với p₀ = 0.05, α danh nghĩa 0.05 (phía phải), tính chính xác xác suất bác bỏ nhầm khi H₀ đúng (sai lầm loại I thật) bằng cách cộng xác suất nhị thức của mọi x dẫn tới bác bỏ.</p>
<pre><code class="language-python">from math import comb, sqrt
from statistics import NormalDist
Z = NormalDist()

alpha = 0.05
zc = Z.inv_cdf(1 - alpha)

def pmf(n, k, p):
    return comb(n, k) * p ** k * (1 - p) ** (n - k)

def alpha_that(n, p0, phai, mau_so_p0):
    a = 0.0
    for x in range(n + 1):
        ph = x / n
        if mau_so_p0:
            se = sqrt(p0 * (1 - p0) / n)
        else:
            if ph in (0.0, 1.0):
                continue
            se = sqrt(ph * (1 - ph) / n)
        z = (ph - p0) / se
        if (phai and z &gt; zc) or ((not phai) and z &lt; -zc):
            a += pmf(n, x, p0)
    return a

print("Bang 1: dung mau so p0, H1: p &gt; p0 = 0.05")
print("    n   n*p0   alpha that")
for n in [10, 20, 50, 100, 200, 400, 1000]:
    print(f"{n:5d} {n * 0.05:6.1f} {alpha_that(n, 0.05, True, True):10.4f}")
print()
print("Bang 2: n = 400, alpha danh nghia = 0.05")
print(" p0   phia   alpha that (p0)   alpha that (p_hat, SAI)")
for p0, phai in [(0.05, True), (0.05, False), (0.50, True), (0.95, True), (0.95, False)]:
    ten = "phai" if phai else "trai"
    print(f"{p0:4.2f}  {ten}  {alpha_that(400, p0, phai, True):13.4f} {alpha_that(400, p0, phai, False):20.4f}")</code></pre>
<div class="out">Bang 1: dung mau so p0, H1: p &gt; p0 = 0.05
    n   n*p0   alpha that
   10    0.5     0.0861
   20    1.0     0.0755
   50    2.5     0.0378
  100    5.0     0.0631
  200   10.0     0.0444
  400   20.0     0.0480
 1000   50.0     0.0511

Bang 2: n = 400, alpha danh nghia = 0.05
 p0   phia   alpha that (p0)   alpha that (p_hat, SAI)
0.05  phai         0.0480               0.0307
0.05  trai         0.0355               0.0614
0.50  phai         0.0494               0.0494
0.95  phai         0.0355               0.0614
0.95  trai         0.0480               0.0307</div>
<p><strong>Đọc bảng 1.</strong> Khi np₀ nhỏ (n = 10: np₀ = 0.5) α thật là 0.0861, lớn hơn 0.05 khá nhiều: bạn tưởng chỉ báo nhầm 5% nhưng thật ra báo nhầm hơn 8%. Khi n tăng, α thật quanh quẩn gần 0.05 (0.0480 ở n = 400, 0.0511 ở n = 1000), vẫn nhảy lên xuống vì X chỉ nhận giá trị nguyên. Đừng tìm quy luật tăng/giảm đều. <strong>Đọc bảng 2.</strong> Dùng mẫu số p̂ (sai) làm α thật đổi hướng tuỳ phía: với p₀ = 0.05 phía phải thì còn 0.0307 (quá cẩn thận, mất khả năng phát hiện), nhưng phía trái thì lên 0.0614 (báo nhầm nhiều hơn mức đã khai). Ở p₀ = 0.50 hai cách gần như trùng nhau (cùng 0.0494), vì lúc đó p̂(1 − p̂) và p₀(1 − p₀) đều sát 0.25.</p>
<p><strong>Khi mẫu quá nhỏ thì làm gì?</strong> Dùng thẳng phân phối nhị thức của bài 3.5: P-value phải = P(X ≥ x | p = p₀) = Σ C(n, k) p₀<sup>k</sup>(1 − p₀)<sup>n−k</sup> cộng từ k = x đến n (Σ đọc là "xích-ma", nghĩa là cộng hết lại). Chương trình 6 so sánh hai cách:</p>
<pre><code class="language-python">from math import comb, sqrt
from statistics import NormalDist
Z = NormalDist()

def p_chinh_xac(n, p0, x):
    return sum(comb(n, k) * p0 ** k * (1 - p0) ** (n - k) for k in range(x, n + 1))

p0 = 0.10
for n, x in [(20, 5), (400, 50)]:
    z0 = (x - n * p0) / sqrt(n * p0 * (1 - p0))
    print(f"n = {n}, x = {x}: n*p0 = {n * p0:.1f}")
    print(f"  P chinh xac = P(X &gt;= {x} | p = 0.10) = {p_chinh_xac(n, p0, x):.4f}")
    print(f"  z0 = {z0:.4f} | P xap xi chuan = {1 - Z.cdf(z0):.4f}")</code></pre>
<div class="out">n = 20, x = 5: n*p0 = 2.0
  P chinh xac = P(X &gt;= 5 | p = 0.10) = 0.0432
  z0 = 2.2361 | P xap xi chuan = 0.0127
n = 400, x = 50: n*p0 = 40.0
  P chinh xac = P(X &gt;= 50 | p = 0.10) = 0.0601
  z0 = 1.6667 | P xap xi chuan = 0.0478</div>
<p>Mẫu n = 20 (np₀ = 2 &lt; 5): P chính xác là 0.0432 còn xấp xỉ chuẩn nói 0.0127, tức "quá tự tin" hơn 3 lần. Mẫu n = 400 (np₀ = 40, rất đủ lớn): hai P gần nhau (0.0601 và 0.0478) nhưng vẫn nằm hai bên vạch 0.05. Đó là chuyện của số đếm nguyên; mục ★ cuối bài có "hiệu chỉnh liên tục" để thu hẹp chênh lệch. Đề thi trắc nghiệm của môn này luôn dùng z₀.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy n lớn là yên tâm, không đếm np₀ và n(1 − p₀).</strong> n = 200 nhưng p₀ = 0.01 thì np₀ = 2 &lt; 5: không dùng được z₀. Cách tránh: LUÔN tính hai tích np₀ và n(1 − p₀) ở bước 5, ghi ra giấy trước khi tính z₀.</p></div>

<h3>5. Khoảng tin cậy và kiểm định tỷ lệ không khớp tuyệt đối</h3>
<p>Ở bài 8.3, kiểm định hai phía mức α bác bỏ H₀: μ = μ₀ khi và chỉ khi μ₀ nằm ngoài khoảng tin cậy 100(1 − α)%. Với tỷ lệ, hai công thức dùng hai mẫu số khác nhau (p̂ cho khoảng, p₀ cho kiểm định), nên sự trùng khớp CHỈ gần đúng, và có khi lệch kết luận. Chương trình 7 dùng đúng dữ liệu của ví dụ 3 (n = 300, X = 276, p₀ = 0.95, mức 98%):</p>
<pre><code class="language-python">from math import sqrt
from statistics import NormalDist
Z = NormalDist()

n, x, p0, alpha = 300, 276, 0.95, 0.02
p_hat = x / n
zc = Z.inv_cdf(1 - alpha / 2)
print(f"z_0.01 = {zc:.4f}")
se_ci = sqrt(p_hat * (1 - p_hat) / n)
lo, hi = p_hat - zc * se_ci, p_hat + zc * se_ci
print(f"KTC 98% (dung p_hat): ({lo:.4f}, {hi:.4f}) | chua 0.95 ? {lo &lt;= p0 &lt;= hi}")
z0 = (p_hat - p0) / sqrt(p0 * (1 - p0) / n)
print(f"Kiem dinh hai phia (dung p0): z0 = {z0:.4f} | |z0| &gt; z_0.01 ? {abs(z0) &gt; zc}")
print("=&gt; KTC: khong bac bo; kiem dinh: bac bo. Hai cach lech nhau vi mau so khac nhau")</code></pre>
<div class="out">z_0.01 = 2.3263
KTC 98% (dung p_hat): (0.8836, 0.9564) | chua 0.95 ? True
Kiem dinh hai phia (dung p0): z0 = -2.3842 | |z0| &gt; z_0.01 ? True
=&gt; KTC: khong bac bo; kiem dinh: bac bo. Hai cach lech nhau vi mau so khac nhau</div>
<p>Khoảng (0.8836, 0.9564) chứa 0.95 ⇒ "không bác bỏ", nhưng kiểm định z₀ lại bác bỏ. Không có chuyện ai sai: chúng trả lời hai câu hỏi hơi khác. Quy tắc thi: đề yêu cầu "test" thì dùng z₀ với p₀; đề yêu cầu "confidence interval" thì dùng p̂. Muốn dùng một khoảng THẬT SỰ khớp với kiểm định p₀, người ta có khoảng Wilson (mục ★).</p>

<h3>6. Bảng tổng kết: gặp đề thì chọn thống kê kiểm định nào?</h3>
<p>Ba kiểm định một mẫu của chương này giống nhau ở khung 7 bước, chỉ khác thống kê. Trả lời lần lượt các câu hỏi trong sơ đồ:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Câu hỏi 1</span><span class="lz-t">Đề hỏi về cái gì?</span><span class="lz-d">"tỷ lệ / phần trăm / x trong số n" ⇒ tham số p ⇒ z₀ tỷ lệ (bài này). "trung bình / average / mean" ⇒ câu hỏi 2.</span></div>
<div class="lz-step"><span class="lz-k">Câu hỏi 2</span><span class="lz-t">σ biết hay chưa?</span><span class="lz-d">Đề cho σ của tổng thể ⇒ z₀ (bài 8.3). Chỉ có s của mẫu ⇒ t₀ (bài 8.4).</span></div>
<div class="lz-step"><span class="lz-k">Câu hỏi 3</span><span class="lz-t">Điều kiện có thoả không?</span><span class="lz-d">Tỷ lệ: np₀ và n(1 − p₀) đủ lớn. Trung bình: tổng thể chuẩn hoặc n đủ lớn.</span></div>
<div class="lz-step"><span class="lz-k">Câu hỏi 4</span><span class="lz-t">H₁ một hay hai phía?</span><span class="lz-d">Chọn z<sub>α</sub> hay z<sub>α/2</sub>, P một phía hay nhân đôi.</span></div>
</div>
<table>
<thead><tr><th>Tham số kiểm</th><th>Thống kê kiểm định</th><th>Phân phối khi H₀ đúng</th><th>Bài</th></tr></thead>
<tbody>
<tr><td>μ, biết σ</td><td>z₀ = (x̄ − μ₀) / (σ/√n)</td><td>chuẩn tắc N(0, 1)</td><td>8.3</td></tr>
<tr><td>μ, chưa biết σ</td><td>t₀ = (x̄ − μ₀) / (s/√n)</td><td>t với n − 1 bậc tự do</td><td>8.4</td></tr>
<tr><td>p (tỷ lệ), mẫu lớn</td><td>z₀ = (X − np₀) / √(np₀(1 − p₀))</td><td>xấp xỉ chuẩn tắc N(0, 1)</td><td>8.5 (bài này)</td></tr>
<tr><td>μ₁ − μ₂ (hai mẫu)</td><td>z₀ hoặc t₀ tuỳ biết hay chưa biết phương sai</td><td>chuẩn tắc hoặc t</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-4-hai-trung-binh-biet-phuong-sai">9.4</a>, <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-5-hai-trung-binh-t">9.5</a></td></tr>
<tr><td>p₁ − p₂ (hai tỷ lệ)</td><td>z₀ với p̂ gộp</td><td>xấp xỉ chuẩn tắc</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-6-hai-ty-le-di-sau">9.6</a></td></tr>
</tbody>
</table>
<p>Hai dòng cuối là để bạn thấy bức tranh chung (học ở chương sau). Mẹo đọc đề: nhìn <strong>đơn vị của dữ liệu</strong>. Mỗi phần tử trong mẫu là một con số đo (thời gian, cân nặng) ⇒ bạn kiểm một TRUNG BÌNH. Mỗi phần tử chỉ là "có/không" (lỗi/không lỗi, hài lòng/không) ⇒ bạn kiểm một TỶ LỆ.</p>

<h3>7. Nếu… thì sao: đổi n, đổi hướng, đổi p₀</h3>
<ul>
<li><strong>Tăng n, giữ nguyên p̂:</strong> z₀ tăng theo √n (gấp n lên 4 thì z₀ gấp đôi). Ví dụ nhỏ cũng "có ý nghĩa" nếu mẫu đủ lớn.</li>
<li><strong>Đổi H₁ từ hai phía sang một phía (cùng hướng đúng):</strong> P giảm một nửa. Ví dụ 2 dưới đây: hai phía P = 0.1540, một phía chỉ 0.0770 (đừng chọn phía SAU khi nhìn số, đó là gian lận).</li>
<li><strong>Dữ liệu đề cho là phần trăm:</strong> chuyển thập phân trước (5% ⇒ 0.05, "12 trên 10 000" ⇒ 0.0012). Nhập 5 thay cho 0.05 sẽ ra con số vô nghĩa.</li>
<li><strong>Đổi p₀ về phía 0.5:</strong> p₀(1 − p₀) lớn nhất ở 0.5, nên độ lắc lớn nhất; cùng độ lệch tuyệt đối, z₀ nhỏ hơn so với p₀ gần 0 hoặc 1.</li>
</ul>

<h3>✍ Ví dụ tính tay</h3>
<p><strong>Ví dụ 1 (một phía, tỷ lệ lỗi).</strong> Nhà máy khai báo tỷ lệ sản phẩm lỗi là 5%. Kiểm tra ngẫu nhiên 400 sản phẩm thấy 29 sản phẩm lỗi. Ở mức ý nghĩa 0.05, có bằng chứng rằng tỷ lệ lỗi thực tế <em>cao hơn</em> khai báo không? (số trong ví dụ do bài đặt)</p>
<ol>
<li>Nhận diện: từ khoá "higher than / cao hơn" ⇒ H₁ phía phải; "proportion of defective" ⇒ kiểm định tỷ lệ.</li>
<li>Tham số p = tỷ lệ lỗi thật. H₀: p = 0.05; H₁: p &gt; 0.05; α = 0.05.</li>
<li>Kiểm điều kiện: np₀ = 400 × 0.05 = 20, n(1 − p₀) = 400 × 0.95 = 380, cả hai ≥ 10 ⇒ dùng z₀.</li>
<li>Tỷ lệ mẫu p̂ = 29 / 400 = 0.0725.</li>
<li>Tử số: X − np₀ = 29 − 20 = 9.</li>
<li>Mẫu số: √(np₀(1 − p₀)) = √(400 × 0.05 × 0.95) = √19 ≈ 4.3589.</li>
<li>z₀ = 9 / 4.3589 ≈ <strong>2.0647</strong>. (Kiểm bằng dạng p̂: se₀ = √(0.05 × 0.95/400) ≈ 0.0109, z₀ = 0.0225/0.0109 ≈ 2.0647.)</li>
<li>Vạch: z<sub>0.05</sub> = 1.645. Vì 2.0647 &gt; 1.645 ⇒ bác bỏ H₀.</li>
<li>P-value (phải) = 1 − Φ(2.0647) ≈ <strong>0.0195</strong>. (Tra bảng Φ(2.06) = 0.9803 cho 0.0197; lệch chữ số cuối do làm tròn z còn 2 chữ số khi tra bảng; đề thi chọn đáp án gần nhất.) P ≤ 0.05 ⇒ bác bỏ, cùng kết luận.</li>
<li>Kết luận bằng lời: ở mức 0.05 có đủ bằng chứng rằng tỷ lệ sản phẩm lỗi thực tế cao hơn 5%.</li>
</ol>
<pre><code class="language-python">from math import sqrt
from statistics import NormalDist
Z = NormalDist()

p0, n, x, alpha = 0.05, 400, 29, 0.05
p_hat = x / n
print(f"p_hat = x/n = {p_hat:.4f}")
print(f"Dieu kien: n*p0 = {n * p0:.1f} | n*(1-p0) = {n * (1 - p0):.1f} (deu &gt;= 10)")
tu = x - n * p0
mau = sqrt(n * p0 * (1 - p0))
z0 = tu / mau
print(f"Dang X: tu so x - n*p0 = {tu:.4f} | mau so sqrt(n*p0*(1-p0)) = {mau:.4f}")
print(f"z0 = {z0:.4f}")
se0 = sqrt(p0 * (1 - p0) / n)
print(f"Dang p_hat: se0 = sqrt(p0(1-p0)/n) = {se0:.4f} | z0 = {(p_hat - p0) / se0:.4f}")
zc = Z.inv_cdf(1 - alpha)
print(f"z_0.05 = {zc:.4f} | z0 &gt; z_0.05 ? {z0 &gt; zc}")
P = 1 - Z.cdf(z0)
print(f"P-value (phia phai) = 1 - Phi(z0) = {P:.4f} | P &lt;= alpha ? {P &lt;= alpha}")</code></pre>
<div class="out">p_hat = x/n = 0.0725
Dieu kien: n*p0 = 20.0 | n*(1-p0) = 380.0 (deu &gt;= 10)
Dang X: tu so x - n*p0 = 9.0000 | mau so sqrt(n*p0*(1-p0)) = 4.3589
z0 = 2.0647
Dang p_hat: se0 = sqrt(p0(1-p0)/n) = 0.0109 | z0 = 2.0647
z_0.05 = 1.6449 | z0 &gt; z_0.05 ? True
P-value (phia phai) = 1 - Phi(z0) = 0.0195 | P &lt;= alpha ? True</div>
<p><strong>Ví dụ 2 (hai phía, không bác bỏ).</strong> Nhóm sản phẩm khẳng định 70% người dùng hài lòng với ứng dụng. Khảo sát ngẫu nhiên 150 người, có 97 người nói hài lòng. Ở mức 0.05, dữ liệu có cho thấy tỷ lệ hài lòng <em>khác</em> 70% không? (số giả định)</p>
<ol>
<li>Nhận diện: "khác" (differs from) ⇒ hai phía. Tỷ lệ "hài lòng / không" ⇒ kiểm định tỷ lệ.</li>
<li>H₀: p = 0.70; H₁: p ≠ 0.70; α = 0.05. p̂ = 97/150 ≈ 0.6467.</li>
<li>Điều kiện: np₀ = 105, n(1 − p₀) = 45, đều đủ lớn.</li>
<li>Tử số: X − np₀ = 97 − 105 = −8.</li>
<li>Mẫu số: √(150 × 0.7 × 0.3) = √31.5 ≈ 5.6125.</li>
<li>z₀ = −8 / 5.6125 ≈ <strong>−1.4254</strong>.</li>
<li>Vạch hai phía: z<sub>0.025</sub> = 1.96. |z₀| = 1.4254 &lt; 1.96 ⇒ KHÔNG bác bỏ H₀.</li>
<li>P-value hai phía = 2 × [1 − Φ(1.4254)] ≈ <strong>0.1540</strong> &gt; 0.05 (bảng với z = 1.43 cho khoảng 0.153: lệch do làm tròn).</li>
<li>Kết luận bằng lời: chưa đủ bằng chứng để nói tỷ lệ hài lòng khác 70%. Chú ý đây KHÔNG phải "đã chứng minh đúng 70%"; chỉ là mẫu 150 người chưa đủ mạnh để bác bỏ.</li>
</ol>
<pre><code class="language-python">from math import sqrt
from statistics import NormalDist
Z = NormalDist()

p0, n, x, alpha = 0.70, 150, 97, 0.05
p_hat = x / n
print(f"p_hat = {p_hat:.4f}")
print(f"n*p0 = {n * p0:.1f} | n*(1-p0) = {n * (1 - p0):.1f}")
z0 = (x - n * p0) / sqrt(n * p0 * (1 - p0))
print(f"z0 = (x - n*p0)/sqrt(n*p0*(1-p0)) = {z0:.4f}")
zc = Z.inv_cdf(1 - alpha / 2)
print(f"z_0.025 = {zc:.4f} | |z0| &gt; z_0.025 ? {abs(z0) &gt; zc}")
P = 2 * (1 - Z.cdf(abs(z0)))
print(f"P-value hai phia = 2*(1 - Phi(|z0|)) = {P:.4f}")
print(f"P &lt;= alpha ? {P &lt;= alpha}")
print(f"Mot phia (SAI cho de hai phia): P = {Z.cdf(z0):.4f}")</code></pre>
<div class="out">p_hat = 0.6467
n*p0 = 105.0 | n*(1-p0) = 45.0
z0 = (x - n*p0)/sqrt(n*p0*(1-p0)) = -1.4254
z_0.025 = 1.9600 | |z0| &gt; z_0.025 ? False
P-value hai phia = 2*(1 - Phi(|z0|)) = 0.1540
P &lt;= alpha ? False
Mot phia (SAI cho de hai phia): P = 0.0770</div>
<p>Dòng cuối của chương trình cố ý cho thấy P một phía = 0.0770, bằng đúng một nửa 0.1540. Quên nhân 2 ở đề hai phía là lỗi rất hay gặp (xem câu 2 phần 🎯).</p>
<p><strong>Ví dụ 3 (ngang đề FE: phía trái, α nhỏ, và cái bẫy p̂).</strong> Cổng thanh toán cam kết "ít nhất 95% giao dịch thành công". Lấy mẫu ngẫu nhiên 300 giao dịch, có 276 giao dịch thành công. Ở mức α = 0.01, có bằng chứng rằng tỷ lệ thành công thật thấp hơn 95% không? (số giả định)</p>
<ol>
<li>Nhận diện: "at least 95%" là lời cam kết; nghi ngờ nó sai theo hướng THẤP hơn ⇒ H₁: p &lt; 0.95 (phía trái). H₀: p = 0.95; α = 0.01.</li>
<li>Điều kiện: np₀ = 285, n(1 − p₀) = 15 ≥ 10 (ít bên "thất bại" nhưng vẫn đủ).</li>
<li>p̂ = 276/300 = 0.92. Tử số: X − np₀ = 276 − 285 = −9.</li>
<li>Mẫu số: √(300 × 0.95 × 0.05) = √14.25 ≈ 3.7749.</li>
<li>z₀ = −9 / 3.7749 ≈ <strong>−2.3842</strong>.</li>
<li>Vạch trái: −z<sub>0.01</sub> = −2.326 (bảng −2.33). z₀ = −2.3842 &lt; −2.326 ⇒ bác bỏ H₀. P = Φ(−2.3842) ≈ <strong>0.0086</strong> &lt; 0.01 (bảng Φ(−2.38) = 0.0087).</li>
<li>Kết luận bằng lời: ở mức 0.01 có bằng chứng rằng tỷ lệ giao dịch thành công thấp hơn cam kết 95%.</li>
<li><strong>Cái bẫy:</strong> nếu bạn dùng mẫu số √(p̂(1 − p̂)/n) = √(0.92 × 0.08/300) ≈ 0.0157 thì z = −0.03/0.0157 ≈ −1.9153, P ≈ 0.0277 &gt; 0.01 ⇒ "không bác bỏ". Cùng dữ liệu mà ngược kết luận, chỉ vì chọn sai mẫu số.</li>
</ol>
<pre><code class="language-python">from math import sqrt
from statistics import NormalDist
Z = NormalDist()

p0, n, x, alpha = 0.95, 300, 276, 0.01
p_hat = x / n
print(f"p_hat = {p_hat:.4f} | n*p0 = {n * p0:.1f} | n*(1-p0) = {n * (1 - p0):.1f}")
se0 = sqrt(p0 * (1 - p0) / n)
z_dung = (p_hat - p0) / se0
print(f"DUNG: se0 = sqrt(p0(1-p0)/n) = {se0:.4f} | z0 = {z_dung:.4f}")
se_sai = sqrt(p_hat * (1 - p_hat) / n)
z_sai = (p_hat - p0) / se_sai
print(f"SAI : se  = sqrt(p_hat(1-p_hat)/n) = {se_sai:.4f} | z = {z_sai:.4f}")
zc = Z.inv_cdf(1 - alpha)
print(f"Vach bac bo: -z_0.01 = {-zc:.4f}")
print(f"Dung: z0 &lt; -z_0.01 ? {z_dung &lt; -zc} | P = {Z.cdf(z_dung):.4f}")
print(f"Sai : z  &lt; -z_0.01 ? {z_sai &lt; -zc} | P = {Z.cdf(z_sai):.4f}")</code></pre>
<div class="out">p_hat = 0.9200 | n*p0 = 285.0 | n*(1-p0) = 15.0
DUNG: se0 = sqrt(p0(1-p0)/n) = 0.0126 | z0 = -2.3842
SAI : se  = sqrt(p_hat(1-p_hat)/n) = 0.0157 | z = -1.9153
Vach bac bo: -z_0.01 = -2.3263
Dung: z0 &lt; -z_0.01 ? True | P = 0.0086
Sai : z  &lt; -z_0.01 ? False | P = 0.0277</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Lưu mỗi chương trình thành một tệp rồi chạy: <code>python3 ten.py</code> (Mac) hoặc <code>py ten.py</code> (Windows). Chỉ dùng thư viện chuẩn: <code>statistics.NormalDist</code> cho Φ và z<sub>α</sub> (<code>NormalDist().cdf(z)</code>, <code>NormalDist().inv_cdf(p)</code>), <code>math.comb</code> cho nhị thức. Ba chương trình ở các ví dụ trên và chương trình 5–7 ở phần trước đã chạy thật. Hai chương trình tiếp theo kiểm và cho THẤY hai ý chính của bài.</p>
<p><strong>Chương trình 4 — dạng X và dạng p̂ luôn bằng nhau.</strong> Lấy 2000 bộ (n, p₀, X) ngẫu nhiên, tính z₀ theo hai dạng và đếm số cặp bằng nhau (sai khác dưới 10<sup>−9</sup>):</p>
<pre><code class="language-python">import random
from math import sqrt, isclose
random.seed(291)

dem = 0
print("   n    x     p0     z0 (dang X)   z0 (dang p_hat)")
for k in range(2000):
    n = random.randint(30, 2000)
    p0 = random.choice([0.02, 0.05, 0.1, 0.3, 0.5, 0.8, 0.95])
    x = random.randint(0, n)
    z_x = (x - n * p0) / sqrt(n * p0 * (1 - p0))
    z_p = (x / n - p0) / sqrt(p0 * (1 - p0) / n)
    if isclose(z_x, z_p, abs_tol=1e-9):
        dem += 1
    if k &lt; 4:
        print(f"{n:5d} {x:5d} {p0:6.2f} {z_x:12.4f} {z_p:16.4f}")
print("So cap bang nhau:", dem, "/ 2000")

n, p0 = 400, 0.05
print("sqrt(n*p0*(1-p0))/n =", round(sqrt(n * p0 * (1 - p0)) / n, 6))
print("sqrt(p0*(1-p0)/n)   =", round(sqrt(p0 * (1 - p0) / n), 6))</code></pre>
<div class="out">   n    x     p0     z0 (dang X)   z0 (dang p_hat)
 1378  1296   0.30      51.8835          51.8835
 1058   187   0.95    -115.4029        -115.4029
  829   674   0.80       0.9377           0.9377
 1147   240   0.30      -6.7075          -6.7075
So cap bang nhau: 2000 / 2000
sqrt(n*p0*(1-p0))/n = 0.010897
sqrt(p0*(1-p0)/n)   = 0.010897</div>
<p>Cả 2000 cặp bằng nhau, và √(np₀(1 − p₀))/n = √(p₀(1 − p₀)/n) (cùng 0.010897 ở n = 400, p₀ = 0.05). Vậy dùng dạng nào cũng được; đề cho X thì dùng dạng X, đề cho p̂ thì dùng dạng p̂.</p>
<p><strong>Chương trình 8 — nhìn thấy P-value và lực kiểm định bằng mô phỏng.</strong> Mỗi "thí nghiệm" lấy 400 phần tử, tính P (phía phải) cho H₀: p = 0.05. Lặp 20 000 thí nghiệm ở ba thế giới: H₀ đúng, và p thật là 0.07 hoặc 0.09. Đếm tỷ lệ thí nghiệm có P ≤ 0.05.</p>
<pre><code class="language-python">import random
from math import sqrt
from statistics import NormalDist
Z = NormalDist()
random.seed(8)

n, p0, alpha = 400, 0.05, 0.05
M = 20000

def mot_thi_nghiem(p_that):
    x = sum(1 for _ in range(n) if random.random() &lt; p_that)
    z0 = (x - n * p0) / sqrt(n * p0 * (1 - p0))
    return 1 - Z.cdf(z0)

for ten, p_that in [("H0 dung (p = 0.05)", 0.05), ("p that = 0.07", 0.07), ("p that = 0.09", 0.09)]:
    ps = [mot_thi_nghiem(p_that) for _ in range(M)]
    ti_le = sum(1 for p in ps if p &lt;= alpha) / M
    print(f"{ten} -&gt; ti le bac bo H0 = {ti_le:.4f}")</code></pre>
<div class="out">H0 dung (p = 0.05) -&gt; ti le bac bo H0 = 0.0466
p that = 0.07 -&gt; ti le bac bo H0 = 0.5259
p that = 0.09 -&gt; ti le bac bo H0 = 0.9371</div>
<p>Khi H₀ đúng, tỷ lệ bác bỏ nhầm là 0.0466, sát mức α = 0.05 đã đặt (đúng ý nghĩa của α: sai lầm loại I). Khi p thật là 0.07, kiểm định bác bỏ được H₀ trong 0.5259 số lần (chỉ khoảng một nửa); khi p thật là 0.09 thì lên 0.9371. Đây là "lực kiểm định" (power, bài 8.2): lệch càng xa H₀ thì càng dễ phát hiện. Chạy lại với n = 100 hoặc n = 1600 để thấy n lớn làm lực tăng.</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p><strong>(a) Các dạng câu của phần này trong PT/FE</strong> (rút từ đề thật, nói định tính):</p>
<ul>
<li><strong>Tính thống kê kiểm định z₀</strong> khi đề cho n, p̂ (hoặc X) và p₀; hay hỏi "find the observed value of the test statistic". Phương án nhiễu thường là kết quả của mẫu số p̂, quên căn, hoặc sai dấu.</li>
<li><strong>Tìm giá trị tới hạn</strong> cho kiểm định một phía ("the critical value for this hypothesis test", đề cho sẵn z<sub>α</sub> với nhiều α); phải chọn đúng α và đúng DẤU (phía trái ⇒ âm).</li>
<li><strong>Quyết định bác bỏ hay không</strong> ("Reject / Do not reject the null hypothesis") với số lượng sản phẩm bị loại trên tổng số kiểm tra.</li>
<li><strong>Đặt H₀ và H₁ từ câu chữ</strong> (ví dụ "fewer than 12 in ten thousand" hay "a claim that 65% of …"): chú ý đổi phần trăm hoặc "x trên n" sang số thập phân.</li>
<li><strong>Nhận diện hai phía</strong> ("Which of the following is a two-sided alternative hypothesis?").</li>
</ul>
<p><strong>(b) 6 câu trắc nghiệm kiểu đề thật</strong> (số khác đề thật; mọi đáp số do <code>09-de.py</code> in ra):</p>
<p><strong>Câu 1.</strong> A sample of 500 observations from a binomial population gives 82 successes. You want to test H₀: p = 0.20 against H₁: p &lt; 0.20. Find the value of the test statistic.<br>
A. −2.1740 &nbsp; B. −0.2250 &nbsp; <strong>C. −2.0125</strong> &nbsp; D. 2.0125</p>
<p><em>Đáp án C.</em> p̂ = 82/500 = 0.164. z₀ = (82 − 100)/√(500 × 0.2 × 0.8) = −18/√80 = −18/8.9443 ≈ −2.0125. <em>Nhiễu:</em> A là dùng p̂ trong mẫu số (mục 2); B là quên lấy căn mẫu số (−18/80); D là sai dấu (82 &lt; 100 nên z₀ phải âm).</p>
<p><strong>Câu 2.</strong> A café claims that 60% of its customers order a drink with milk. In a random sample of 200 customers, 132 order a drink with milk. Test H₀: p = 0.60 against H₁: p ≠ 0.60. The P-value is closest to:<br>
<strong>A. 0.0833</strong> &nbsp; B. 0.0416 &nbsp; C. 0.9584 &nbsp; D. 0.9167</p>
<p><em>Đáp án A.</em> z₀ = (132 − 120)/√(200 × 0.6 × 0.4) = 12/√48 = 12/6.9282 ≈ 1.7321. Hai phía: P = 2 × [1 − Φ(1.7321)] = 2 × 0.0416 ≈ 0.0833. <em>Nhiễu:</em> B là P một phía (quên nhân 2); C là Φ(z₀), diện tích bên TRÁI chứ không phải đuôi; D là 1 − P. Mẹo tự kiểm: z₀ ≈ 1.73 là khá xa tâm nên P hai phía phải nhỏ (dưới 0.1); một đáp số gần 1 là diện tích bên trái, không phải P.</p>
<p><strong>Câu 3.</strong> A courier firm says at least 90% of its parcels arrive on time. To test whether the true proportion is less than 0.90, a random sample of 200 parcels is taken and 171 arrive on time. At the 0.02 significance level, what is the critical value and the decision? Let z<sub>0.02</sub> = 2.05, z<sub>0.01</sub> = 2.33, z<sub>0.05</sub> = 1.645.<br>
A. −2.05; fail to reject H₀ &nbsp; B. ±2.33; fail to reject H₀ &nbsp; C. −1.645; reject H₀ &nbsp; <strong>D. −2.05; reject H₀</strong></p>
<p><em>Đáp án D.</em> H₁: p &lt; 0.90 ⇒ một phía trái, giá trị tới hạn −z<sub>0.02</sub> = −2.05. z₀ = (171 − 180)/√(200 × 0.9 × 0.1) = −9/√18 = −9/4.2426 ≈ −2.1213 &lt; −2.05 ⇒ reject H₀. <em>Nhiễu:</em> A là dùng p̂ ở mẫu số (z ≈ −1.8074, không vượt −2.05, nên "fail to reject"); B coi như hai phía (α/2 = 0.01 ⇒ 2.33), khi đó |z₀| = 2.1213 &lt; 2.33; C dùng nhầm α = 0.05.</p>
<p><strong>Câu 4.</strong> The null hypothesis is H₀: p = 0.04. For which sample size can the normal approximation to the test statistic be used?<br>
A. n = 60 &nbsp; <strong>B. n = 400</strong> &nbsp; C. n = 100 &nbsp; D. n = 120</p>
<p><em>Đáp án B.</em> Cần np₀ và n(1 − p₀) đủ lớn. Với p₀ = 0.04: n = 60 ⇒ np₀ = 2.4; n = 100 ⇒ 4.0; n = 120 ⇒ 4.8 (đều dưới 5); n = 400 ⇒ np₀ = 16, n(1 − p₀) = 384. <em>Nhiễu:</em> A, C, D có n "trông to" nhưng số thành công kỳ vọng nhỏ; chỉ B đủ.</p>
<p><strong>Câu 5.</strong> To test H₀: p = 0.30 with n = 500 and p̂ = 0.34, which expression gives the test statistic z₀?<br>
A. 0.0873 &nbsp; B. 1.8881 &nbsp; <strong>C. 1.9518</strong> &nbsp; D. 95.2381</p>
<p><em>Đáp án C.</em> z₀ = (0.34 − 0.30)/√(0.30 × 0.70/500) = 0.04/0.020494 ≈ 1.9518. <em>Nhiễu:</em> A quên chia n trong căn (mẫu số √(0.3 × 0.7)); B dùng p̂ trong căn; D quên lấy căn. Kiểm bằng ước lượng độ lớn: độ lệch 0.04 so với sai số cỡ 0.02 ⇒ z cỡ 2, loại ngay A và D.</p>
<p><strong>Câu 6.</strong> For H₀: p = 0.40 against H₁: p ≠ 0.40, a test gives P-value = 0.0832. At α = 0.05, the correct conclusion is:<br>
<strong>A. Fail to reject H₀: there is not enough evidence that p differs from 0.40</strong> &nbsp; B. Accept H₀: p equals 0.40 exactly &nbsp; C. Reject H₀ because 0.0832 &gt; 0.05 &nbsp; D. The probability that H₀ is true is 0.0832</p>
<p><em>Đáp án A.</em> P = 0.0832 &gt; α = 0.05 ⇒ không bác bỏ. <em>Nhiễu:</em> B ("accept H₀: p đúng bằng 0.40") sai vì không bác bỏ chỉ là chưa đủ bằng chứng; C đảo luật (bác bỏ khi P NHỎ hơn hoặc bằng α); D hiểu sai P-value, vì nó không phải xác suất H₀ đúng.</p>
<p><strong>(c) Mẹo làm nhanh và tự kiểm.</strong> (1) Ước lượng độ lớn: z₀ ≈ (p̂ − p₀) chia cho cỡ √(p₀(1 − p₀)/n); nếu (p̂ − p₀) cỡ 1 sai số thì z cỡ 1. (2) Dấu của z₀ phải khớp hướng: p̂ &lt; p₀ ⇒ z₀ âm. (3) P-value phải nằm trong [0, 1], và bằng đúng 2 lần P một phía. (4) Kết quả quá lớn (như 95) thì chắc quên căn. (5) Làm xong, dùng dạng p̂ kiểm lại dạng X.</p>
<p><strong>(d) Bẫy hay sai.</strong> Mẫu số p̂ thay vì p₀ (mục 2); quên nhân 2 ở hai phía; dấu của giá trị tới hạn ở phía trái; nhập phần trăm thay vì thập phân; kết luận "chấp nhận H₀"; không đếm np₀ và n(1 − p₀).</p>

<h3>Ở công ty làm thế nào</h3>
<p>Tình huống (số giả định): trang thanh toán của một web thương mại điện tử nhỏ, bản cũ có tỷ lệ hoàn tất thanh toán 32% (đã đo trên rất nhiều lượt nên coi như biết chắc). Đội thử một bản giao diện mới trên 2000 lượt, thấy 704 lượt hoàn tất (p̂ = 0.352). H₀: p = 0.32, H₁: p &gt; 0.32, α = 0.05.</p>
<ul>
<li><strong>Excel/Google Sheets:</strong> <code>=(704-2000*0.32)/SQRT(2000*0.32*0.68)</code> cho z₀; <code>=1-NORM.S.DIST(z0,TRUE)</code> cho P phải; <code>=NORM.S.INV(0.95)</code> cho z<sub>0.05</sub>.</li>
<li><strong>SQL (PostgreSQL):</strong> <code>SELECT COUNT(*) AS n, COUNT(*) FILTER (WHERE completed) AS x FROM checkout_sessions WHERE variant = 'new'</code> rồi tính z₀ ở tầng ứng dụng.</li>
<li><strong>Python thuần:</strong> chương trình 11 dưới đây dùng <code>NormalDist</code>.</li>
</ul>
<pre><code class="language-python">from math import sqrt, ceil
from statistics import NormalDist
Z = NormalDist()

p0, n, x, alpha = 0.32, 2000, 704, 0.05
sd0 = sqrt(n * p0 * (1 - p0))
z0 = (x - n * p0) / sd0
print(f"p_hat = {x / n:.4f} | n*p0 = {n * p0:.1f}")
print(f"z0 = {z0:.4f} | P (phia phai) = {1 - Z.cdf(z0):.6f}")

zc = Z.inv_cdf(1 - alpha)
x_min = ceil(n * p0 + zc * sd0)
print(f"x_min de bac bo = {x_min} (p_hat = {x_min / n:.4f})")
for xx in [x_min - 1, x_min]:
    z = (xx - n * p0) / sd0
    print(f"  x = {xx}: z0 = {z:.4f} | bac bo ? {z &gt; zc}")</code></pre>
<div class="out">p_hat = 0.3520 | n*p0 = 640.0
z0 = 3.0679 | P (phia phai) = 0.001078
x_min de bac bo = 675 (p_hat = 0.3375)
  x = 674: z0 = 1.6298 | bac bo ? False
  x = 675: z0 = 1.6777 | bac bo ? True</div>
<p>z₀ ≈ 3.0679 và P ≈ 0.001078, rất nhỏ ⇒ bác bỏ H₀. Chương trình còn tính "ngưỡng đếm": ở n = 2000 chỉ cần từ 675 lượt hoàn tất (p̂ ≈ 0.3375) là đã bác bỏ ở mức 0.05; 674 thì chưa. Đội kỹ thuật hay dùng cách này để đặt ngưỡng cảnh báo.</p>
<div class="callout warn"><strong>Ba điều phải nhớ khi đem vào thực tế.</strong> (1) <em>Có ý nghĩa thống kê không phải lúc nào cũng có ý nghĩa thực tế:</em> với n rất lớn, chênh 0.1 điểm phần trăm cũng cho P rất nhỏ; hãy hỏi thêm "chênh bao nhiêu thì đáng triển khai". (2) <em>So với số liệu lịch sử không phải A/B test thật:</em> bản cũ và bản mới chạy vào hai khoảng thời gian khác nhau có thể bị lệch vì mùa vụ, khuyến mãi. A/B test đúng cách chia ngẫu nhiên đồng thời hai nhóm và so HAI tỷ lệ (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-6-hai-ty-le-di-sau">bài 9.6</a>). (3) <em>Nhìn trộm kết quả:</em> cứ mở bảng số mỗi ngày rồi dừng ngay khi P &lt; 0.05 sẽ làm tỷ lệ báo nhầm vượt xa α. Hiệp hội Thống kê Mỹ (ASA) đã ra tuyên bố về cách dùng và hiểu sai p-value năm 2016.</div>
<p>Muốn học sâu về thí nghiệm trực tuyến: khoá Statistics &amp; Data Science bài <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-1-vi-sao-ab">8.1 (Vì sao phải thí nghiệm)</a> và bài <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-3-bay-ab">8.3 (các bẫy: lệch tỉ lệ mẫu, nhìn trộm kết quả…)</a>; về p-value đúng/sai: bài <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-2-p-value-dung-sai">5.2</a>. Về cách đo và cảnh báo lỗi 5xx trên hệ thống thật: khoá <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a>.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Vì sao kiểm định tỷ lệ dùng p₀ ở mẫu số còn khoảng tin cậy dùng p̂?"</strong> Trả lời: kiểm định tính độ lắc của p̂ trong thế giới "H₀ đúng", nên p = p₀; khoảng tin cậy không có giả thuyết nào, p chưa biết nên phải ước lượng bằng p̂.</li>
<li><strong>"Tỷ lệ chuyển đổi từ 3.2% lên 3.5%, P-value 0.03. Có nên triển khai ngay không?"</strong> Trả lời: P nhỏ cho biết khó giải thích bằng may rủi, nhưng còn phải hỏi độ lớn tác động (có đáng chi phí triển khai?), thiết kế thí nghiệm (có chia ngẫu nhiên đồng thời không?), và có "nhìn trộm" không.</li>
<li><strong>"P-value = 0.03 nghĩa là gì?"</strong> Trả lời: nếu H₀ đúng thì xác suất thấy dữ liệu cực đoan cỡ này hoặc hơn là 3%. Không phải xác suất H₀ đúng, càng không phải xác suất kết quả này là ăn may.</li>
</ul>

<h3>★ Nâng cao / ngoài giáo trình (không thi)</h3>
<p><strong>Hiệu chỉnh liên tục (continuity correction).</strong> X chỉ nhận giá trị nguyên nhưng đường chuẩn liên tục. Khi tính P(X ≥ x) bằng chuẩn, người ta thay x bằng x − 0.5 (bài 4.8). Chương trình 12 áp lên ví dụ 1 và so với P nhị thức chính xác. Đề thi của môn này KHÔNG dùng hiệu chỉnh trong công thức z₀ ở bài này.</p>
<p><strong>Khoảng Wilson.</strong> Là tập MỌI giá trị p₀ mà kiểm định z (mẫu số p₀) hai phía không bác bỏ, nên nó khớp tuyệt đối với kiểm định p₀ (khác khoảng ở bài 7.5). Nó có công thức đóng; chương trình 12 tính khoảng Wilson 98% cho dữ liệu ví dụ 3 và kiểm tại hai đầu mút z₀ đúng bằng ±z<sub>0.01</sub>.</p>
<pre><code class="language-python">from math import sqrt, comb
from statistics import NormalDist
Z = NormalDist()

n, x, p0 = 400, 29, 0.05
sd0 = sqrt(n * p0 * (1 - p0))
z_thuong = (x - n * p0) / sd0
z_hc = (x - 0.5 - n * p0) / sd0
p_ct = sum(comb(n, k) * p0 ** k * (1 - p0) ** (n - k) for k in range(x, n + 1))
print(f"Khong hieu chinh: z0 = {z_thuong:.4f} | P = {1 - Z.cdf(z_thuong):.4f}")
print(f"Hieu chinh (x - 0.5): z0 = {z_hc:.4f} | P = {1 - Z.cdf(z_hc):.4f}")
print(f"P nhi thuc chinh xac = {p_ct:.4f}")

n, x = 300, 276
ph = x / n
z = Z.inv_cdf(0.99)
tam = (ph + z ** 2 / (2 * n)) / (1 + z ** 2 / n)
nua = z * sqrt(ph * (1 - ph) / n + z ** 2 / (4 * n ** 2)) / (1 + z ** 2 / n)
lo, hi = tam - nua, tam + nua
print(f"Wilson 98%: ({lo:.4f}, {hi:.4f}) | chua 0.95 ? {lo &lt;= 0.95 &lt;= hi}")
for ten, p in [("can duoi", lo), ("can tren", hi)]:
    print(f"  {ten} p = {p:.4f}: z0 = {(ph - p) / sqrt(p * (1 - p) / n):.4f}")</code></pre>
<div class="out">Khong hieu chinh: z0 = 2.0647 | P = 0.0195
Hieu chinh (x - 0.5): z0 = 1.9500 | P = 0.0256
P nhi thuc chinh xac = 0.0307
Wilson 98%: (0.8757, 0.9494) | chua 0.95 ? False
  can duoi p = 0.8757: z0 = 2.3263
  can tren p = 0.9494: z0 = -2.3263</div>
<p>Kết quả: P chính xác 0.0307, không hiệu chỉnh cho 0.0195, hiệu chỉnh cho 0.0256 (gần giá trị chính xác hơn). Khoảng Wilson 98% là (0.8757, 0.9494), không chứa 0.95, nhất quán với việc kiểm định bác bỏ (trong khi khoảng ở bài 7.5 chứa 0.95). Ngoài ra, với kiểm định hai phía, z₀² có phân phối χ² một bậc tự do (bài về χ² ngoài chương trình).</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tình huống (số giả định): quán nước gần cổng trường nói "40% khách mua trà sữa". Bạn đếm 250 khách và thấy 118 người mua trà sữa. Muốn biết tỷ lệ thật có KHÁC 40% không, mức α = 0.05.</li>
<li>Trên giấy: viết H₀, H₁ (hai phía), kiểm np₀ và n(1 − p₀), tính p̂, rồi z₀ = (X − np₀)/√(np₀(1 − p₀)).</li>
<li>So |z₀| với z<sub>0.025</sub> = 1.96 và viết kết luận bằng lời.</li>
<li>Chạy chương trình 10 để kiểm, rồi thử đổi X thành 109 và 100 xem kết luận đổi ra sao.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn ra z₀ ≈ 2.3238, P ≈ 0.0201, kết luận "bác bỏ H₀ ở mức 0.05".</p></div>
<pre><code class="language-python">from math import sqrt
from statistics import NormalDist
Z = NormalDist()

p0, n, x, alpha = 0.40, 250, 118, 0.05
print(f"p_hat = {x / n:.4f}")
print(f"n*p0 = {n * p0:.1f} | n*(1-p0) = {n * (1 - p0):.1f}")
z0 = (x - n * p0) / sqrt(n * p0 * (1 - p0))
print(f"z0 = {z0:.4f}")
print(f"vach hai phia: +-{Z.inv_cdf(1 - alpha / 2):.4f}")
P = 2 * (1 - Z.cdf(abs(z0)))
print(f"P-value = {P:.4f} | bac bo H0 ? {P &lt;= alpha}")</code></pre>
<div class="out">p_hat = 0.4720
n*p0 = 100.0 | n*(1-p0) = 150.0
z0 = 2.3238
vach hai phia: +-1.9600
P-value = 0.0201 | bac bo H0 ? True</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">population proportion p (tỷ lệ tổng thể)</span><span class="v">tỷ lệ thật của cả tổng thể có tính chất đang xét.</span></div>
<div class="kv"><span class="k">sample proportion p̂ (tỷ lệ mẫu)</span><span class="v">p̂ = X / n, tỷ lệ trong mẫu.</span></div>
<div class="kv"><span class="k">test statistic z₀ (thống kê kiểm định)</span><span class="v">(X − np₀)/√(np₀(1 − p₀)), đo độ lệch so với H₀ theo đơn vị độ lệch chuẩn.</span></div>
<div class="kv"><span class="k">null value p₀ (giá trị theo H₀)</span><span class="v">con số trong câu khẳng định, dùng ở mẫu số của z₀.</span></div>
<div class="kv"><span class="k">large-sample condition (điều kiện mẫu lớn)</span><span class="v">np₀ và n(1 − p₀) đủ lớn (&gt; 5 theo Montgomery, ≥ 10 cho an toàn).</span></div>
<div class="kv"><span class="k">P-value (giá trị P)</span><span class="v">diện tích đuôi từ z₀ theo hướng H₁; P ≤ α thì bác bỏ H₀.</span></div>
<div class="kv"><span class="k">fail to reject H₀ (không bác bỏ H₀)</span><span class="v">chưa đủ bằng chứng chống H₀; không có nghĩa H₀ đúng.</span></div>
<div class="kv"><span class="k">exact binomial test (kiểm định nhị thức chính xác)</span><span class="v">dùng thẳng phân phối nhị thức, dành cho mẫu nhỏ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Kiểm định tỷ lệ: H₀: p = p₀, thống kê z₀ = (X − np₀)/√(np₀(1 − p₀)) = (p̂ − p₀)/√(p₀(1 − p₀)/n), xấp xỉ chuẩn tắc nếu H₀ đúng.</li>
<li>Mẫu số dùng p₀, KHÔNG dùng p̂ (khác khoảng tin cậy ở bài 7.5): kiểm định tính trong thế giới "H₀ đúng".</li>
<li>Điều kiện: np₀ và n(1 − p₀) đủ lớn (&gt; 5 theo Montgomery, ≥ 10 an toàn); mẫu nhỏ thì dùng nhị thức chính xác.</li>
<li>Quy trình 7 bước, vạch z<sub>α</sub> / z<sub>α/2</sub> và P-value (nhân đôi cho hai phía) y như bài 8.3.</li>
<li>Chọn thống kê: tỷ lệ ⇒ z₀ tỷ lệ; trung bình biết σ ⇒ z₀; trung bình chưa biết σ ⇒ t₀.</li>
<li>"Không bác bỏ" ≠ "H₀ đúng"; có ý nghĩa thống kê ≠ có ý nghĩa thực tế.</li>
</ul>

<a class="link-card" href="/exam?course=MAS291" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAS291: luyện đề PT và FE</span><span class="lc-sub">Làm đề thật có đồng hồ, nhớ áp dụng mẹo tự kiểm ở mục 🎯.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Z-test" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Wikipedia: Z-test</span><span class="lc-sub">Có phần kiểm định tỷ lệ một mẫu để đối chiếu công thức bằng tiếng Anh.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Binomial_proportion_confidence_interval" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Wikipedia: Binomial proportion confidence interval</span><span class="lc-sub">Các loại khoảng cho tỷ lệ, trong đó có khoảng Wilson ở mục ★.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Python: module statistics</span><span class="lc-sub">Tài liệu NormalDist (cdf, inv_cdf) dùng trong các chương trình của bài.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.6 — 🧪 Exercises 8: hypothesis testing + 🛠 Project milestone 7|||8.6 — 🧪 Bài tập chương 8: kiểm định giả thuyết + 🛠 Mốc dự án 7",
      slug: "mas291-d8-6-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Tám bài tập tổng hợp kiểm định (z, t, tỷ lệ, β và cỡ mẫu), lời giải có Python chạy thật, và mốc dự án đếm sai lầm loại I và lực trên bộ dữ liệu của bạn.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 8 · Lesson 8.6 · 🧪 Exercises + 🛠 Project milestone 7 · Montgomery sections 9.1, 9.2, 9.3, 9.5 — FLM sessions 41–46</span>
<h2>Eight exercises that pull the whole hypothesis-testing chapter together — and project milestone 7: test your own dataset, count Type I errors and power</h2>
<p class="lead">The four previous lessons gave you four tools: the logic of testing and the two kinds of error (lesson 8.2), the z-test when <strong>σ is known</strong> (lesson 8.3), the t-test when <strong>σ is unknown</strong> (lesson 8.4) and the test for a <strong>proportion</strong> (lesson 8.5). This lesson makes you use ALL FOUR together, like a real exam: eight exercises of rising difficulty (one long English problem), a marking table, step-by-step solutions with Python that really ran — and then Project milestone 7, where you test your Computer Project dataset and <em>count</em> whether a level α = 0.05 test really raises a false alarm 5% of the time, and how much of a real deviation it can detect.</p>

<h3>0. How to do a Chapter 8 problem — seven steps, none skipped</h3>
<p>Montgomery calls this the standard procedure of hypothesis testing (section 9.1). Almost every mistake in this chapter comes from jumping into z or t before answering: <em>which parameter is tested? is H<sub>1</sub> one-sided or two-sided? does the problem give σ or only s?</em> Practise writing all seven steps on paper.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Which parameter?</span><span class="lz-d">The mean μ (the problem says "mean", "average") or the proportion p ("proportion", "fraction", "percentage")?</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Write H<sub>0</sub></span><span class="lz-d">Always with "=": H<sub>0</sub>: μ = μ<sub>0</sub> (or p = p<sub>0</sub>). The number μ<sub>0</sub> comes from the problem.</span></div><div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Write H<sub>1</sub></span><span class="lz-d">What the problem wants evidence for: "greater than / exceeds" → &gt;; "less than / fewer" → &lt;; "differs / changed" → ≠.</span></div><div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Significance level α</span><span class="lz-d">Given (usually 0.05 or 0.01). Two-sided: α/2 in each tail.</span></div><div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Test statistic</span><span class="lz-d">z<sub>0</sub> when σ is known; t<sub>0</sub> when only s is given (ν = n − 1); the proportion z<sub>0</sub> with p<sub>0</sub> in the denominator.</span></div><div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Rejection rule</span><span class="lz-d">Compare with the critical value, or compute the P-value and compare with α. Both ways always agree.</span></div><div class="lz-step"><span class="lz-k">Step 7</span><span class="lz-t">Substitute and conclude</span><span class="lz-d">Write "reject H<sub>0</sub>" or "fail to reject H<sub>0</sub>", then translate into the real problem. Never write "accept H<sub>0</sub>".</span></div></div>

<h3>English keywords in the problem — recognise the type at once</h3>
<table><thead><tr><th>Phrase in the problem</th><th>Plain meaning</th><th>What it signals</th></tr></thead><tbody>
<tr><td>null hypothesis H<sub>0</sub> / alternative hypothesis H<sub>1</sub></td><td>the "nothing changed" claim / the claim we look for evidence of</td><td>H<sub>0</sub> contains "="; H<sub>1</sub> is what we want evidence for</td></tr>
<tr><td>claims that … at least / at most / does not exceed</td><td>states that … (a lower / upper limit)</td><td>"at least" → usually H<sub>1</sub> is &lt; (we try to catch it out); "does not exceed" → H<sub>1</sub> is &gt;</td></tr>
<tr><td>differs from / has changed / not equal</td><td>is different</td><td>H<sub>1</sub>: ≠, two-sided, use α/2</td></tr>
<tr><td>significance level α = 0.05, "at the 5% level"</td><td>the allowed risk of a false alarm</td><td>α is the largest Type I error probability we accept</td></tr>
<tr><td>test statistic</td><td>the number computed from the sample</td><td>z<sub>0</sub> or t<sub>0</sub></td></tr>
<tr><td>critical value / rejection region</td><td>the cut-off(s) / the region beyond them</td><td>compare z<sub>0</sub> or t<sub>0</sub> with z<sub>α</sub>, z<sub>α/2</sub>, t<sub>α,ν</sub></td></tr>
<tr><td>P-value</td><td>observed significance level</td><td>reject H<sub>0</sub> when P-value ≤ α</td></tr>
<tr><td>reject H<sub>0</sub> / fail to reject H<sub>0</sub></td><td>the only two possible decisions</td><td>"accept H<sub>0</sub>" is the wrong wording</td></tr>
<tr><td>Type I error / Type II error</td><td>false alarm / missed detection</td><td>rejecting a true H<sub>0</sub> (probability α) / not rejecting a false H<sub>0</sub> (probability β)</td></tr>
<tr><td>power of the test</td><td>chance of detecting a real effect</td><td>1 − β</td></tr>
<tr><td>is there evidence that / is it reasonable to conclude / can we reject</td><td>asks for the outcome of a test</td><td>run the seven steps</td></tr>
</tbody></table>

<h3>Decision map: what is given decides what you do</h3>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Is the data a yes/no count (a proportion)?</div><div class="lz-nsub">Yes → proportion test: z<sub>0</sub> = (x − np<sub>0</sub>) / √(np<sub>0</sub>(1 − p<sub>0</sub>)), condition: np<sub>0</sub> and n(1 − p<sub>0</sub>) both ≥ 5 (lesson 8.5). No → go to 2.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Does the problem give σ (known) or only s?</div><div class="lz-nsub">σ known → z<sub>0</sub> (lesson 8.3). Only s → t<sub>0</sub> with ν = n − 1 (lesson 8.4).</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Is H<sub>1</sub> &gt;, &lt; or ≠?</div><div class="lz-nsub">&gt; : rejection region on the right, P = right tail. &lt; : left. ≠ : two-sided, critical value uses α/2 and P is doubled.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">What is asked: decision, P-value, β or sample size?</div><div class="lz-nsub">Decision → seven steps. P-value → the matching tail. β and sample size → formulas of lessons 8.2 and 8.3 (z-test only).</div></div></div></div>

<h3>The chapter's formulas — each with its conditions</h3>
<p>This part matches Montgomery sections 9.1, 9.2, 9.3, 9.5 — FLM sessions 41–46. Symbols read aloud: <strong>x̄</strong> "x-bar", the sample mean; <strong>μ<sub>0</sub></strong> "mu-zero", the value H<sub>0</sub> claims; <strong>p̂</strong> "p-hat", the sample proportion; <strong>Φ(z)</strong> "phi of z", the area to the LEFT of z under the standard normal curve; <strong>√</strong> square root; <strong>|z|</strong> absolute value (drop the minus sign); <strong>ν</strong> "nu", degrees of freedom.</p>
<div class="formula"><span class="lbl">Test statistic for a mean (two cases)</span>σ known: z<sub>0</sub> = (x̄ − μ<sub>0</sub>) / (σ / √n)<br>σ unknown: t<sub>0</sub> = (x̄ − μ<sub>0</sub>) / (s / √n), ν = n − 1</div>
<div class="formula"><span class="lbl">Test statistic for a proportion (large sample)</span>z<sub>0</sub> = (x − n·p<sub>0</sub>) / √( n·p<sub>0</sub>·(1 − p<sub>0</sub>) ) = (p̂ − p<sub>0</sub>) / √( p<sub>0</sub>(1 − p<sub>0</sub>) / n )</div>
<div class="formula"><span class="lbl">Rejection rule for H<sub>0</sub> at level α (for t replace z by t and z<sub>α</sub> by t<sub>α,n−1</sub>)</span>H<sub>1</sub>: μ &gt; μ<sub>0</sub>: reject when z<sub>0</sub> &gt; z<sub>α</sub><br>H<sub>1</sub>: μ &lt; μ<sub>0</sub>: reject when z<sub>0</sub> &lt; −z<sub>α</sub><br>H<sub>1</sub>: μ ≠ μ<sub>0</sub>: reject when |z<sub>0</sub>| &gt; z<sub>α/2</sub></div>
<div class="formula"><span class="lbl">P-value (reject H<sub>0</sub> when P ≤ α)</span>right: P = 1 − Φ(z<sub>0</sub>) &nbsp;|&nbsp; left: P = Φ(z<sub>0</sub>) &nbsp;|&nbsp; two-sided: P = 2 · [1 − Φ(|z<sub>0</sub>|)]<br>for t: use the t distribution function with ν = n − 1 instead of Φ (Python: <code>t_cdf</code> in tk.py)</div>
<div class="formula"><span class="lbl">Type II error β (z-test, true mean μ = μ<sub>0</sub> + δ) and sample size</span>right-tailed: β = Φ( z<sub>α</sub> − δ√n/σ ) &nbsp;|&nbsp; left-tailed: β = 1 − Φ( −z<sub>α</sub> − δ√n/σ )<br>one-sided sample size: n = ( z<sub>α</sub> + z<sub>β</sub> )² · σ² / δ², rounded UP</div>
<div class="kv-grid">
<div class="kv"><span class="k">σ / √n and s / √n</span><span class="v">the standard error of x̄ (lesson 6.3). It is "one step"; z<sub>0</sub> and t<sub>0</sub> count how many steps x̄ is from μ<sub>0</sub>.</span></div>
<div class="kv"><span class="k">p<sub>0</sub> in the denominator</span><span class="v">a test assumes H<sub>0</sub> is true, so use p<sub>0</sub>, NOT p̂ (unlike the confidence interval, which uses p̂).</span></div>
<div class="kv"><span class="k">δ = μ − μ<sub>0</sub></span><span class="v">the real deviation we want to detect; power 1 − β grows with |δ|, n and α.</span></div>
<div class="kv"><span class="k">Conditions</span><span class="v">Mean: normal population, or large n by the CLT. Proportion: np<sub>0</sub> ≥ 5 and n(1 − p<sub>0</sub>) ≥ 5. The β and sample-size formulas above are for z (σ known) only.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "fail to reject" is NOT "accept H<sub>0</sub>", and "reject" is not "H<sub>1</sub> is surely true".</strong> A test only says whether the data are strong enough to doubt H<sub>0</sub>. With a small sample and a small deviation you will often "fail to reject" even though H<sub>0</sub> is false (a Type II error). In Project milestone 7 you will see this with your own eyes. Write the conclusion correctly: "not enough evidence to reject H<sub>0</sub> at level α", never "H<sub>0</sub> is true".</p></div>

<h3>1. Map: which exercise trains which section</h3>
<table><thead><tr><th>Exercise</th><th>Topic</th><th>Montgomery section</th><th>Review lesson</th></tr></thead><tbody>
<tr><td>1</td><td>Read the wording → H<sub>0</sub>, H<sub>1</sub>, one or two sides, rejection region</td><td>9.1</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-2-nen-kiem-dinh">8.2</a></td></tr>
<tr><td>2</td><td>One-sided z-test: critical value and P-value</td><td>9.2</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-3-kiem-dinh-z">8.3</a></td></tr>
<tr><td>3</td><td>Type II error β, power and sample size</td><td>9.1, 9.2</td><td>8.2 and 8.3</td></tr>
<tr><td>4</td><td>Two-sided t-test from raw data; P-value as an interval</td><td>9.3</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-4-kiem-dinh-t">8.4</a></td></tr>
<tr><td>5</td><td>z or t: using z with a small n changes the conclusion</td><td>9.3</td><td>8.4</td></tr>
<tr><td>6</td><td>Proportion test; the p̂-in-the-denominator trap; comparison with the confidence interval</td><td>9.5</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-5-kiem-dinh-ty-le">8.5</a></td></tr>
<tr><td>7</td><td>Concepts with numbers: false alarms over many tests, reading a P-value, interval ↔ test</td><td>9.1, 9.2</td><td>8.2, 8.3</td></tr>
<tr><td>8</td><td>Long English problem (t, proportion, β, sample size, interpretation)</td><td>9.1, 9.3, 9.5</td><td>8.2, 8.4, 8.5</td></tr>
</tbody></table>
<p>You can also revisit the <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-kiem-dinh-gia-thuyet">older lesson 8.1</a> (the full procedure) for a quick summary.</p>

<h3>2. Starter code: the toolbox for every exercise</h3>
<p>Save the file <code>tk.py</code> (the course's standard statistics library) in the same folder as the program below, name it <code>toolbox.py</code>, and run <code>python3 toolbox.py</code> (Mac) or <code>py toolbox.py</code> (Windows). Each step of a test is a function: <code>z0_mean</code>, <code>t0_mean</code>, <code>z0_prop</code> compute the statistic; <code>p_z</code> and <code>p_t</code> compute the P-value for the three kinds of tail; <code>zc</code> and <code>tc</code> return critical values rounded to 3 digits like a table. The last three lines try the functions on three sample data sets so you can see them work before relying on them.</p>
<pre><code class="language-python">import math
from tk import *

# Bộ đồ nghề chương 8: mỗi bước của kiểm định là một hàm.
def zc(a):
    return round(z_ppf(1 - a), 3)        # z_a: diện tích a ở đuôi PHẢI

def tc(a, nu):
    return round(t_ppf(1 - a, nu), 3)    # t_{a,nu}

def z0_mean(xbar, mu0, sigma, n):        # σ đã biết
    return (xbar - mu0) / (sigma / math.sqrt(n))

def t0_mean(xbar, mu0, s, n):            # σ chưa biết
    return (xbar - mu0) / (s / math.sqrt(n))

def z0_prop(x, n, p0):                   # tỷ lệ: mẫu số dùng p0
    return (x - n * p0) / math.sqrt(n * p0 * (1 - p0))

def p_z(z0, side):                       # side: 'right', 'left', 'two'
    if side == 'right':
        return 1 - z_cdf(z0)
    if side == 'left':
        return z_cdf(z0)
    return 2 * (1 - z_cdf(abs(z0)))

def p_t(t0, nu, side):
    if side == 'right':
        return 1 - t_cdf(t0, nu)
    if side == 'left':
        return t_cdf(t0, nu)
    return 2 * (1 - t_cdf(abs(t0), nu))

print("Giá trị tới hạn (làm tròn 3 chữ số):")
print("z_0.05 =", zc(0.05), " z_0.025 =", zc(0.025), " z_0.01 =", zc(0.01), " z_0.005 =", zc(0.005))
print("t_0.05,8 =", tc(0.05, 8), " t_0.025,9 =", tc(0.025, 9), " t_0.05,15 =", tc(0.05, 15))
print("--- thử ba hàm trên ba số liệu mẫu ---")
z0 = z0_mean(48.0, 50, 6, 36)
print("z0 =", round(z0, 4), " P (trái) =", round(p_z(z0, 'left'), 4))
t0 = t0_mean(105, 100, 12, 16)
print("t0 =", round(t0, 4), " P (hai phía) =", round(p_t(t0, 15, 'two'), 4))
z0 = z0_prop(30, 400, 0.05)
print("z0 =", round(z0, 4), " P (phải) =", round(p_z(z0, 'right'), 4))</code></pre>
<div class="out">Giá trị tới hạn (làm tròn 3 chữ số):
z_0.05 = 1.645  z_0.025 = 1.96  z_0.01 = 2.326  z_0.005 = 2.576
t_0.05,8 = 1.86  t_0.025,9 = 2.262  t_0.05,15 = 1.753
--- thử ba hàm trên ba số liệu mẫu ---
z0 = -2.0  P (trái) = 0.0228
t0 = 1.6667  P (hai phía) = 0.1163
z0 = 2.2942  P (phải) = 0.0109</div>
<p>Read the last three lines: on the first, z<sub>0</sub> = −2.0 gives P (left) = 0.0228, below 0.05, so we would reject; on the second, n = 16 (ν = 15) and t<sub>0</sub> = 1.6667 give a two-sided P of 0.1163, above 0.05, so we do not reject yet. Same significance level, two opposite conclusions — your job in this whole lesson is to write the reason in words, not just press buttons.</p>

<h3>3. The eight exercises</h3>
<p>Work on paper first, then run Python. Each exercise lists the textbook section and the lesson to review. Use the critical values given in the problem or in the table at the top (z<sub>0.05</sub> = 1.645, z<sub>0.025</sub> = 1.96, z<sub>0.01</sub> = 2.326).</p>

<h3>Exercise 1 — Reading the wording as hypotheses (Montgomery 9.1 · see lesson 8.2)</h3>
<p>For each sentence below write H<sub>0</sub> and H<sub>1</sub> in symbols, say whether the test is one-sided (right/left) or two-sided, and write the rejection rule at α = 0.05 using the z statistic.</p>
<ol type="a"><li>A solar-panel company advertises that energy output rises by <em>at least</em> 20 kWh per day (μ = true mean increase).</li><li>A cereal maker claims the mean saturated-fat content <em>does not exceed</em> 1.6 g.</li><li>A backend team suspects the mean response time has <em>changed</em> from last month's 65 ms.</li><li>A QA team wants to show the defect rate is <em>lower than</em> 0.03.</li><li>An agent claims the proportion of three-bedroom houses <em>exceeds</em> 0.65.</li><li>Explain in one sentence why H<sub>0</sub> always contains an "=" sign.</li></ol>

<h3>Exercise 2 — One-sided z-test: critical value and P-value (Montgomery 9.2 · see lesson 8.3)</h3>
<p>For months the mean build time of a CI pipeline has been <strong>120 seconds</strong>, with a known standard deviation <strong>σ = 18 seconds</strong> (example numbers). After switching on a cache, <strong>n = 36</strong> builds give <strong>x̄ = 113.4 seconds</strong>. Is there evidence that the cache lowers the mean build time (α = 0.05)?</p>
<ol><li>Write H<sub>0</sub>, H<sub>1</sub> and compute z<sub>0</sub>.</li><li>Conclude using the critical value.</li><li>Compute the P-value and conclude with it. Do the two ways agree?</li><li>If the team had tested TWO-sided, what is the P-value? Does the two-sided 95% confidence interval contain 120?</li></ol>

<h3>Exercise 3 — Type II error β and sample size (Montgomery 9.1, 9.2 · see lessons 8.2, 8.3)</h3>
<p>Use the setting of Exercise 2 (H<sub>1</sub>: μ &lt; 120, σ = 18, n = 36, α = 0.05). Suppose the cache REALLY lowers the mean to μ = 114 seconds.</p>
<ol><li>Compute β: the probability that the test misses this effect. What is the power?</li><li>What is the smallest n that gives β = 0.05 at μ = 114 (use z<sub>0.05</sub> = 1.645 for both z<sub>α</sub> and z<sub>β</sub>)?</li><li>Explain in words why a larger n lowers β without changing α.</li></ol>

<h3>Exercise 4 — Two-sided t-test from raw data (Montgomery 9.3 · see lesson 8.4)</h3>
<p>A small web's frontend team promises "the mean page-load time is <strong>2.0 seconds</strong>" (example numbers). Ten random loads (seconds): 2.35, 1.92, 2.38, 2.05, 2.51, 1.88, 2.30, 2.43, 1.97, 2.21. Assume load times are normally distributed with σ unknown. Test whether the true mean DIFFERS from 2.0 at α = 0.05.</p>
<ol><li>Compute x̄ and s (divide by n − 1).</li><li>Write H<sub>0</sub>, H<sub>1</sub>, compute t<sub>0</sub> and compare with t<sub>0.025,9</sub> = 2.262.</li><li>Use t<sub>0.01,9</sub> = 2.821 as well to bracket the P-value between two numbers (table-style reading), then compute the exact P-value with Python.</li><li>Conclude at α = 0.05 and at α = 0.01. Why do the two levels give different conclusions?</li></ol>

<h3>Exercise 5 — z or t? (Montgomery 9.3 · see lesson 8.4)</h3>
<p>A testing team measures the processing time of a function <strong>n = 9</strong> times (ms) and gets <strong>x̄ = 52.9</strong> and <strong>s = 4.8</strong>. The contract says the mean is 50 ms; the team suspects it is <em>greater</em>. Assume a normal population. Test at α = 0.05.</p>
<ol><li>Write the hypotheses, compute t<sub>0</sub>, compare with t<sub>0.05,8</sub> = 1.860 and conclude.</li><li>A colleague uses z<sub>0.05</sub> = 1.645 and rejects H<sub>0</sub>. Where is the mistake, and what are the correct P-value and the "z" P-value?</li><li>If n = 100 with the same t<sub>0</sub>, is using z still very wrong? Why?</li></ol>

<h3>Exercise 6 — Test for a proportion (Montgomery 9.5 · see lesson 8.5)</h3>
<p>A service claims its transaction-failure rate is <strong>0.04</strong>. A random check of <strong>500</strong> transactions finds <strong>29</strong> failures (example numbers). Is there evidence that the true failure rate is <em>greater than</em> 0.04 (α = 0.05)?</p>
<ol><li>Write the hypotheses, check the large-sample condition, compute z<sub>0</sub> with the count formula (x) and confirm with p̂.</li><li>Compute the P-value; conclude at α = 0.05 and at α = 0.01.</li><li>A colleague computes z<sub>0</sub> with p̂(1 − p̂) in the denominator. What are their z<sub>0</sub> and P-value, and why is it wrong?</li><li>Does the two-sided 95% confidence interval for p contain 0.04? Does that contradict the conclusion of part 2?</li></ol>

<h3>Exercise 7 — Concepts with numbers: false alarms, P-values, interval ↔ test (Montgomery 9.1, 9.2 · see lessons 8.2, 8.3)</h3>
<ol type="a"><li>A team runs 20 INDEPENDENT tests on 20 metrics, each at α = 0.05, and in reality every H<sub>0</sub> is true. Compute the expected number of false alarms and the probability of AT LEAST one false alarm.</li><li>(Extension, beyond the textbook) If each test uses α/20 instead of α, what is the probability of at least one false alarm?</li><li>A test gives P-value = 0.03. What is the conclusion at α = 0.10, 0.05, 0.01?</li><li>A two-sided 95% confidence interval for μ is (47.2; 52.8). For a two-sided test at α = 0.05, are H<sub>0</sub>: μ = 50, μ = 55, μ = 47 rejected?</li><li>True or false: "P-value = 0.03 means the probability that H<sub>0</sub> is true is 3%".</li></ol>

<h3>Exercise 8 — A long English problem, all topics (Montgomery 9.1, 9.3, 9.5 · see lessons 8.2, 8.4, 8.5)</h3>
<p>Read the problem (original English, like the exam); a vocabulary table follows.</p>
<blockquote><p>An e-commerce start-up claims that the mean response time of its checkout API is at most 250 ms. After a new release, the engineers suspect that it has become slower. A random sample of <strong>16</strong> requests gave a sample mean of <strong>268 ms</strong> and a sample standard deviation of <strong>40 ms</strong>. Assume response times are normally distributed. Separately, historical data show that 5% of requests fail; in a random sample of <strong>400</strong> requests after the release, <strong>26</strong> failed. (All numbers are made up for this exercise.)<br>(a) State the hypotheses and test, at the 5% significance level, whether the mean response time has increased. Let t<sub>0.05,15</sub> = 1.753 and t<sub>0.025,15</sub> = 2.131. Give the P-value as an interval from the table, then exactly.<br>(b) Test whether the failure proportion has increased. Let z<sub>0.05</sub> = 1.645. Find the P-value and state the conclusion.<br>(c) Now assume σ = 40 ms is known, so a z-test with n = 16 and α = 0.05 is used for the mean. Find the probability of a Type II error if the true mean is 270 ms, and the power of the test.<br>(d) Under the same assumptions as (c), how many requests are needed so that the Type II error at μ = 270 is at most 0.10? Let z<sub>0.05</sub> = 1.645 and z<sub>0.10</sub> = 1.28.<br>(e) The manager says: "The P-value in (a) is 0.046, so there is a 4.6% chance that the mean is still 250 ms." Is this correct? Explain in one sentence.</p></blockquote>
<div class="kv-grid">
<div class="kv"><span class="k">at most 250 ms</span><span class="v">the claim is μ ≤ 250; the test sets H<sub>0</sub>: μ = 250 and H<sub>1</sub>: μ &gt; 250 because the engineers suspect "slower".</span></div>
<div class="kv"><span class="k">has become slower / increased</span><span class="v">keywords for a right-tailed test (&gt;).</span></div>
<div class="kv"><span class="k">Type II error</span><span class="v">not rejecting H<sub>0</sub> although the true mean is 270: probability β.</span></div>
<div class="kv"><span class="k">at most 0.10</span><span class="v">β ≤ 0.10, i.e. power ≥ 0.90.</span></div>
<div class="kv"><span class="k">release</span><span class="v">the moment a new version goes to the live environment.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — the problem gives s in one part and says "assume σ = 40 is known" in another.</strong> Every part has its own conditions. In (a) only s is available, so use t with ν = 15; in (c) and (d) the problem says to treat σ as known, so use the z formulas for β and sample size. Do not carry the assumption of one part into another.</p></div>

<h3>Hints — three levels, try first and open later</h3>
<p>Work on your own first. When stuck read level 1, then 2, then 3 (level 3 is close to the solution).</p>
<table><thead><tr><th>Ex.</th><th>Level 1 — direction</th><th>Level 2 — tool</th><th>Level 3 — close to the solution</th></tr></thead><tbody>
<tr><td>1</td><td>H<sub>0</sub> is "nothing changed"; H<sub>1</sub> is what we want to show</td><td>"at least 20" is challenged by &lt; 20; "does not exceed" is challenged by &gt;</td><td>(a) μ &lt; 20, left; (b) μ &gt; 1.6, right; (c) ≠, two-sided; (d) p &lt; 0.03; (e) p &gt; 0.65</td></tr>
<tr><td>2</td><td>σ is known so use z; H<sub>1</sub> says "decrease" so the left tail</td><td>z<sub>0</sub> = (x̄ − μ<sub>0</sub>)/(σ/√n); left P = Φ(z<sub>0</sub>)</td><td>σ/√n = 18/6 = 3; z<sub>0</sub> = −6.6/3</td></tr>
<tr><td>3</td><td>β is the probability that x̄ lands in the "do not reject" region when μ = 114</td><td>β = 1 − Φ(−z<sub>α</sub> − δ√n/σ) for the left tail; n = (z<sub>α</sub> + z<sub>β</sub>)²σ²/δ²</td><td>δ = −6; δ√n/σ = −2; (1.645 + 1.645)² × 324 / 36</td></tr>
<tr><td>4</td><td>Raw data: compute x̄ and s first; σ unknown so t, ν = 9</td><td>t<sub>0</sub> = (x̄ − 2.0)/(s/√n); two-sided so P = 2 × tail</td><td>x̄ = 2.2; s ≈ 0.2286; s/√n ≈ 0.0723</td></tr>
<tr><td>5</td><td>n = 9 is small and only s is given: use t, not z</td><td>t<sub>0</sub> = (x̄ − 50)/(s/√n); compare with t<sub>0.05,8</sub>, not z<sub>0.05</sub></td><td>s/√n = 4.8/3 = 1.6; t<sub>0</sub> = 2.9/1.6</td></tr>
<tr><td>6</td><td>Proportion: check np<sub>0</sub> first; the denominator uses p<sub>0</sub></td><td>z<sub>0</sub> = (x − np<sub>0</sub>)/√(np<sub>0</sub>(1 − p<sub>0</sub>)); right P = 1 − Φ(z<sub>0</sub>)</td><td>np<sub>0</sub> = 20; √(500 × 0.04 × 0.96) = √19.2 ≈ 4.382</td></tr>
<tr><td>7</td><td>Each test is independent: the chance of "no false alarm" is 0.95</td><td>P(at least 1) = 1 − (1 − α)<sup>k</sup>; interval contains μ<sub>0</sub> ⇔ do not reject</td><td>1 − 0.95<sup>20</sup>; 50 is inside, 55 and 47 are outside</td></tr>
<tr><td>8</td><td>Do parts a–e one by one, noting t or z and the tail</td><td>(a) t, ν = 15, right; (b) proportion z; (c), (d) right-tailed β formula</td><td>(a) s/√n = 10, t<sub>0</sub> = 18/10; (b) np<sub>0</sub> = 20, x = 26; (c) δ√n/σ = 20 × 4 / 40</td></tr>
</tbody></table>

<h3>4. Marking: home part + in-class presentation (total 10 points)</h3>
<p>By the syllabus, the home part is at most 50% of the mark and the in-class part at least 50%. The table is a sample self-marking scheme for the Chapter 8 exercises.</p>
<table><thead><tr><th>Criterion</th><th>Detail</th><th>Points</th></tr></thead><tbody>
<tr><td><strong>Home</strong> — answers to the 8 exercises</td><td>0.5 each: correct H<sub>0</sub>/H<sub>1</sub> and tail, correct statistic and critical value/P-value, rounded as in the problem</td><td>4.0</td></tr>
<tr><td><strong>Home</strong> — presentation and self-check</td><td>all seven steps; P-value in [0, 1]; both methods (critical value, P-value) agree; Python matches the hand work</td><td>1.0</td></tr>
<tr><td><strong>In class</strong> — solve one drawn problem at the board</td><td>name the type and the English keywords (0.5), choose the right statistic and tail (1.0), compute each step correctly (1.0)</td><td>2.5</td></tr>
<tr><td><strong>In class</strong> — conclusion in words</td><td>say "reject / fail to reject H<sub>0</sub> at level α" then translate to the real problem; never write "accept H<sub>0</sub>", never say "P-value is the probability H<sub>0</sub> is true"</td><td>1.0</td></tr>
<tr><td><strong>In class</strong> — two follow-up questions</td><td>e.g. "why t?", "what happens to β when n grows?", "why p<sub>0</sub> in the denominator?"</td><td>1.5</td></tr>
<tr><td>Total</td><td>Home 5.0 + In class 5.0 (Project milestone 7 is graded separately in the Computer Project)</td><td><strong>10</strong></td></tr>
</tbody></table>

<h3>🛠 Project milestone 7 — "how many false alarms, how many catches?" on your own dataset</h3>
<p>This milestone applies to the Computer Project topic you registered in lesson 0.3 and to which you have already applied Milestones 1–6 (Milestone 6 is in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-6-lab">lesson 7.6</a>). In Milestone 6 you treated the whole dataset as the "population" to know the true μ and counted the coverage of confidence intervals. Milestone 7 reuses that trick for tests: because you know the true μ, you know which H<sub>0</sub> is true and which is false, so you can count two numbers real life never shows: the <strong>false-alarm</strong> rate (Type I error, which should be about α when H<sub>0</sub> is true) and the <strong>power</strong> (the rejection rate when H<sub>0</sub> is false, depending on n and the deviation). The sample topic below is deliberately right-skewed, so you will see that "α = 0.05" is really more than 0.05 for small samples.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">One sample, one test</span><span class="lz-d">Take n = 40, do all seven steps of a t-test for a "claim" about μ; then compare with the true μ: is your conclusion right or wrong, and if wrong, which kind of error?</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Count Type I errors</span><span class="lz-d">Set μ<sub>0</sub> = true μ (H<sub>0</sub> is true), repeat M ≥ 1000 times at three or more values of n, count the rejection rate at α = 0.05.</span></div><div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Count power</span><span class="lz-d">Set μ<sub>0</sub> = true μ minus a deviation δ that matters for your topic; count the rejection rate at several n; find the smallest n with power ≥ 0.8.</span></div><div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Proportion test</span><span class="lz-d">Choose a threshold and a p<sub>0</sub>, sample n = 100, compute z<sub>0</sub> and the P-value, compare with the true p.</span></div><div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Sample-size plan and report</span><span class="lz-d">Use s or σ to compute the n for power 0.9; write docs/milestone-7.md.</span></div></div>
<h3>✅ Required</h3>
<ol>
<li>Keep the variable X and the "population" N ≥ 200 from the earlier milestones; record the true μ and σ (<code>pstdev</code>).</li>
<li>Choose a "claim" μ<sub>0</sub> (a benchmark meaningful for your topic, close to the true μ but NOT equal to it). Take ONE sample of n = 40 and do all seven steps of a two-sided t-test at α = 0.05 by hand (note t<sub>α/2,39</sub> or use <code>tk.py</code>) and then in Python: x̄, s, t<sub>0</sub>, critical value, P-value, conclusion. Compare with the true μ: is the conclusion correct, or a Type II error?</li>
<li>Type I table: set μ<sub>0</sub> = true μ, repeat M ≥ 1000 times (sampling WITH replacement, <code>random.choices</code>, fixed <code>random.seed</code>), at least three values of n (one ≤ 10, one ≥ 40), and record the rejection rate at α = 0.05. Is it close to 0.05? How does it change with n and with the skewness of X?</li>
<li>Power table: set μ<sub>0</sub> = true μ − δ (δ chosen by you, with units, e.g. 0.2σ or 1 unit), at least four values of n, record the rejection rate. Point out the smallest n in the table with power ≥ 0.8.</li>
<li>Proportion test: choose a meaningful threshold (e.g. "waits more than 8 minutes"), a p<sub>0</sub> of your own, sample n = 100, check np<sub>0</sub> ≥ 5, compute z<sub>0</sub> and the two-sided P-value, conclude, then compare with the true proportion p.</li>
<li>Sample size: use n = (z<sub>α</sub> + z<sub>β</sub>)² σ² / δ² (one-sided, α = 0.05, β = 0.10) with the s of the sample in item 2, then with the true σ; compare the two numbers and explain why a pilot sample can underestimate.</li>
<li>docs/milestone-7.md (1–2 pages): the two tables of items 3 and 4, the seven steps of item 2, the conclusion of item 5, the sample size of item 6, and ONE paragraph answering "can my test be trusted, and what n do I need to detect a deviation δ?", using correct language ("fail to reject H<sub>0</sub>", never "accept H<sub>0</sub>").</li>
</ol>
<h3>⭐ Stretch (optional)</h3>
<ul><li>Add a column with the Type I error of the z-test using s instead of σ (wrong) next to the t-test, at small n.</li><li>Use the exact binomial P-value (see the Extra challenge section) for the proportion test and compare it with the z-test.</li></ul>
<h3>🧭 What this milestone means for each suggested topic</h3>
<table><thead><tr><th>Topic</th><th>The "claim" about the mean to test</th><th>Proportion test (suggested threshold and p<sub>0</sub>)</th></tr></thead><tbody>
<tr><td>API response time</td><td>"the mean is X ms" (last week's benchmark); strongly right-skewed, so watch the Type I error at small n</td><td>proportion of requests slower than the SLA threshold vs the promised proportion</td></tr>
<tr><td>Exam scores of a class</td><td>"the class mean is 6.5"; usually near-normal, so the Type I error is near 0.05 even at small n</td><td>proportion of students passing (score ≥ 5) vs last year's proportion</td></tr>
<tr><td>Room rent / ticket price</td><td>"the mean price is … thousand dong"; right-skewed</td><td>proportion of listings below a price level</td></tr>
<tr><td>Video views</td><td>"the mean is … views"; extremely skewed: you may need a very large n for the true α to be near 0.05</td><td>proportion of videos above a view threshold</td></tr>
<tr><td>Dormitory electricity</td><td>"a room-month uses … kWh"</td><td>proportion of rooms above the allowance</td></tr>
<tr><td>Bus waiting time</td><td>"the mean wait is … minutes"; close to exponential</td><td>proportion of waits longer than 10 minutes</td></tr>
<tr><td>Self-chosen topic</td><td>one quantitative variable, N ≥ 200, one claim μ<sub>0</sub></td><td>a yes/no variable you define and a p<sub>0</sub></td></tr>
</tbody></table>
<h3>▶️ A runnable example — sample topic "Waiting time at a canteen at peak hour" (simulated data)</h3>
<p>X = waiting time (minutes) of 400 purchases at a canteen at peak hour; the program generates right-skewed data (this is simulated data; with real data you skip this step), treats all 400 purchases as the "population", then does exactly the five steps above. The output is pasted unchanged from a real run.</p>
<pre><code class="language-python">import math
import random
from statistics import mean, pstdev, stdev
from tk import *

random.seed(8601)
# Dữ liệu MÔ PHỎNG: thời gian chờ (phút) của 400 lượt mua ở căng-tin giờ cao điểm (đề tài mẫu; coi 400 lượt là "tổng thể")
wait = [round(1 + random.lognormvariate(1.3, 0.6), 1) for _ in range(400)]
N = len(wait)
mu = mean(wait)
sigma = pstdev(wait)
print("Căng-tin (mô phỏng): N =", N, " μ thật =", round(mu, 3), " σ thật =", round(sigma, 3))
LONG = 8
p_true = sum(1 for v in wait if v &gt; LONG) / N
print("tỉ lệ lượt chờ &gt; 8 phút thật p =", round(p_true, 4))

def t_stat(sample, mu0):
    n = len(sample)
    return (mean(sample) - mu0) / (stdev(sample) / math.sqrt(n))

print("--- Bước 1: MỘT mẫu n = 40, kiểm định H0: μ = 5, H1: μ ≠ 5 (lời 'trung bình chờ 5 phút'), α = 0.05 ---")
one = random.sample(wait, 40)
t0 = t_stat(one, 5)
tc = t_ppf(0.975, 39)
P = 2 * (1 - t_cdf(abs(t0), 39))
print("x̄ =", round(mean(one), 3), " s =", round(stdev(one), 3), " t0 =", round(t0, 4))
print("t_0.025,39 =", round(tc, 3), " bác bỏ?", abs(t0) &gt; tc, " P-value =", round(P, 4))
print("sự thật (ta biết vì đây là bộ dữ liệu mô phỏng): μ =", round(mu, 3), "≠ 5, nên không bác bỏ ở đây là sai lầm loại II")
M = 2000
CRIT = {n: t_ppf(0.975, n - 1) for n in (10, 20, 40, 80, 160)}
print("(lấy mẫu CÓ hoàn lại để mô phỏng tổng thể rất lớn)")
print("--- Bước 2: H0 ĐÚNG (μ0 = μ thật): lặp", M, "lần, đếm tỉ lệ bác bỏ ở α = 0.05 (hai phía) ---")
print("  n | tỉ lệ bác bỏ | (lý thuyết 0.05)")
for n in (10, 20, 40, 80):
    rej = 0
    for _ in range(M):
        smp = random.choices(wait, k=n)
        if abs(t_stat(smp, mu)) &gt; CRIT[n]:
            rej += 1
    print(f"{n:3d} | {rej / M:12.4f} |")
print("--- Bước 3: H0 SAI (μ0 = μ thật - 1 phút): tỉ lệ bác bỏ chính là LỰC ---")
mu0 = mu - 1
print("  n | lực (tỉ lệ bác bỏ)")
for n in (10, 20, 40, 80, 160):
    rej = 0
    for _ in range(M):
        smp = random.choices(wait, k=n)
        if abs(t_stat(smp, mu0)) &gt; CRIT[n]:
            rej += 1
    print(f"{n:3d} | {rej / M:10.4f}")
print("--- Bước 4: kiểm định TỶ LỆ, n = 100, H0: p = 0.10, H1: p ≠ 0.10 ---")
samp = random.sample(wait, 100)
x = sum(1 for v in samp if v &gt; LONG)
z0 = (x - 100 * 0.10) / math.sqrt(100 * 0.10 * 0.90)
print("x =", x, " p̂ =", x / 100, " n·p0 =", 100 * 0.10, " z0 =", round(z0, 4), " P-value (hai phía) =", round(2 * (1 - z_cdf(abs(z0))), 4))
print("--- Bước 5: cần cỡ mẫu bao nhiêu để lực ≥ 0.90 khi lệch 1 phút? (coi σ ≈ s của mẫu 40, một phía α = 0.05) ---")
s_pilot = stdev(one)
n_need = (z_ppf(0.95) + z_ppf(0.90)) ** 2 * s_pilot ** 2 / 1 ** 2
print("s =", round(s_pilot, 3), " n ≈", round(n_need, 2), "-&gt; làm tròn lên", math.ceil(n_need))
n_true = (z_ppf(0.95) + z_ppf(0.90)) ** 2 * sigma ** 2 / 1 ** 2
print("nếu dùng σ thật =", round(sigma, 3), "thì n ≈", round(n_true, 2), "-&gt; làm tròn lên", math.ceil(n_true), "(mẫu thử 40 có s thấp hơn σ nên đánh giá thiếu)")</code></pre>
<div class="out">Căng-tin (mô phỏng): N = 400  μ thật = 5.3  σ thật = 2.707
tỉ lệ lượt chờ &gt; 8 phút thật p = 0.1225
--- Bước 1: MỘT mẫu n = 40, kiểm định H0: μ = 5, H1: μ ≠ 5 (lời 'trung bình chờ 5 phút'), α = 0.05 ---
x̄ = 4.545  s = 1.887  t0 = -1.5254
t_0.025,39 = 2.023  bác bỏ? False  P-value = 0.1352
sự thật (ta biết vì đây là bộ dữ liệu mô phỏng): μ = 5.3 ≠ 5, nên không bác bỏ ở đây là sai lầm loại II
(lấy mẫu CÓ hoàn lại để mô phỏng tổng thể rất lớn)
--- Bước 2: H0 ĐÚNG (μ0 = μ thật): lặp 2000 lần, đếm tỉ lệ bác bỏ ở α = 0.05 (hai phía) ---
  n | tỉ lệ bác bỏ | (lý thuyết 0.05)
 10 |       0.0870 |
 20 |       0.0765 |
 40 |       0.0755 |
 80 |       0.0550 |
--- Bước 3: H0 SAI (μ0 = μ thật - 1 phút): tỉ lệ bác bỏ chính là LỰC ---
  n | lực (tỉ lệ bác bỏ)
 10 |     0.0925
 20 |     0.2885
 40 |     0.6715
 80 |     0.9600
160 |     0.9995
--- Bước 4: kiểm định TỶ LỆ, n = 100, H0: p = 0.10, H1: p ≠ 0.10 ---
x = 17  p̂ = 0.17  n·p0 = 10.0  z0 = 2.3333  P-value (hai phía) = 0.0196
--- Bước 5: cần cỡ mẫu bao nhiêu để lực ≥ 0.90 khi lệch 1 phút? (coi σ ≈ s của mẫu 40, một phía α = 0.05) ---
s = 1.887  n ≈ 30.48 -&gt; làm tròn lên 31
nếu dùng σ thật = 2.707 thì n ≈ 62.77 -&gt; làm tròn lên 63 (mẫu thử 40 có s thấp hơn σ nên đánh giá thiếu)</div>
<p>Reading the result. (1) The claim "the mean wait is 5 minutes": the n = 40 sample gives x̄ = 4.545, t<sub>0</sub> = −1.5254, P = 0.1352 &gt; 0.05, so we FAIL TO REJECT H<sub>0</sub>. But we know the true μ = 5.3 ≠ 5, so this is a Type II error: H<sub>0</sub> is false and this sample was not strong enough to detect it (the deviation is only 0.3 minutes against a spread of σ = 2.707). (2) Type I table: when H<sub>0</sub> is TRUE the rejection rate should be near 0.05, but we see 0.0870 at n = 10, 0.0765 at n = 20, 0.0755 at n = 40 and 0.0550 at n = 80: right-skewed data make t<sub>0</sub> no longer follow the t distribution at small n, so the "α = 0.05" test raises more false alarms than advertised; as n grows the CLT repairs it (2000 repetitions, so the numbers wobble by about ±0.005). (3) Power table with δ = 1 minute: 0.0925 (n = 10), 0.2885, 0.6715, 0.9600, 0.9995 (n = 160). To catch a 1-minute shift with power ≥ 0.8 you need a few dozen: in the table that is n = 80 (0.9600), while n = 40 (0.6715) is not enough. (4) Proportion test: x = 17 out of 100, z<sub>0</sub> = 2.3333, P = 0.0196 &lt; 0.05, so reject H<sub>0</sub>: p = 0.10; we know the true p = 0.1225 ≠ 0.10, so the decision is correct — but only because the sample leaned high (p̂ = 0.17), since the power to detect a 0.0225 deviation with n = 100 is naturally very low. (5) Sample size: the pilot s = 1.887 gives n = 31, but the true σ is 2.707 and gives n = 63: the pilot had a lower s than σ and underestimated the sample size by almost half — that is why people take a slightly higher σ or a bigger pilot sample.</p>
<div class="callout ok"><p><strong>🎯 Done when</strong></p><ul><li>The Type I table has at least three values of n (one ≤ 10, one ≥ 40), each row with the rejection rate at α = 0.05, and you explain in one sentence why it differs from (or matches) 0.05.</li><li>The power table has at least four values of n, you point out the smallest n with power ≥ 0.8 and compare with the sample-size formula.</li><li>There are two tests for ONE real sample (mean and proportion), each with all seven steps and a comparison with the truth (correct, or a Type I/II error).</li><li>The report never uses the phrase "accept H<sub>0</sub>".</li></ul></div>
<h3>📤 Submit</h3>
<ul><li>repository link + commit/tag of this milestone (with the Python file and docs/milestone-7.md)</li><li>screenshot (or paste) of the two tables (Type I error and power) and the results of the two tests on the real sample</li></ul>
<p>Paste the repository link (and the commit or tag that completes this milestone) into the submission box below this lesson, tick the "Done when" items, then mark the milestone as done.</p>

<h3>✅ Reference solutions (read only after you have tried)</h3>
<p>Each solution follows the seven steps of section 0; results in bold; right after comes a program that re-checks it with real output. Critical values are exactly the ones given in the problem. If your hand result differs in the last digit from Python, the usual cause is intermediate rounding (looking up z to 2 digits).</p>

<h3>Solution to Exercise 1</h3>
<p><strong>Rule:</strong> a claim with an equality part (≥, ≤, =: "at least", "does not exceed") goes into H<sub>0</sub>, which we write simply with "="; what we want evidence for (strict: &gt;, &lt;, ≠: "lower than", "exceeds", "differs") is H<sub>1</sub>.<br>
(a) "at least 20" → H<sub>0</sub>: μ = 20, H<sub>1</sub>: <strong>μ &lt; 20</strong>: left tail; reject H<sub>0</sub> when z<sub>0</sub> &lt; −1.645.<br>
(b) "does not exceed 1.6" → H<sub>0</sub>: μ = 1.6, H<sub>1</sub>: <strong>μ &gt; 1.6</strong>: right tail; reject when z<sub>0</sub> &gt; 1.645.<br>
(c) "changed from 65 ms" → H<sub>0</sub>: μ = 65, H<sub>1</sub>: <strong>μ ≠ 65</strong>: two-sided; reject when |z<sub>0</sub>| &gt; z<sub>0.025</sub> = 1.96.<br>
(d) "lower than 0.03" → H<sub>0</sub>: p = 0.03, H<sub>1</sub>: <strong>p &lt; 0.03</strong>: left; reject when z<sub>0</sub> &lt; −1.645.<br>
(e) "exceeds 0.65" → H<sub>0</sub>: p = 0.65, H<sub>1</sub>: <strong>p &gt; 0.65</strong>: right; reject when z<sub>0</sub> &gt; 1.645.<br>
(f) We compute the probability of the sample IF H<sub>0</sub> is true; to compute any probability H<sub>0</sub> must name ONE specific value (μ = μ<sub>0</sub>), hence it must contain "=".</p>
<pre><code class="language-python">from tk import *

# Bài 1: đọc câu chữ -&gt; H0, H1, loại phía, miền bác bỏ (α = 0.05, z)
alpha = 0.05
za = round(z_ppf(1 - alpha), 3)
za2 = round(z_ppf(1 - alpha / 2), 3)
cases = [
    ("(a) trung bình ít nhất 20 kWh", "μ = 20", "μ &lt; 20", "trái"),
    ("(b) trung bình không vượt quá 1.6 g", "μ = 1.6", "μ &gt; 1.6", "phải"),
    ("(c) trung bình khác 65 ms", "μ = 65", "μ ≠ 65", "hai phía"),
    ("(d) tỷ lệ lỗi thấp hơn 0.03", "p = 0.03", "p &lt; 0.03", "trái"),
    ("(e) tỷ lệ vượt 0.65", "p = 0.65", "p &gt; 0.65", "phải"),
]
for text, h0, h1, side in cases:
    if side == "trái":
        rule = "bác bỏ H0 nếu z0 &lt; " + str(-za)
    elif side == "phải":
        rule = "bác bỏ H0 nếu z0 &gt; " + str(za)
    else:
        rule = "bác bỏ H0 nếu |z0| &gt; " + str(za2)
    print(text, "| H0:", h0, "| H1:", h1, "|", side, "|", rule)</code></pre>
<div class="out">(a) trung bình ít nhất 20 kWh | H0: μ = 20 | H1: μ &lt; 20 | trái | bác bỏ H0 nếu z0 &lt; -1.645
(b) trung bình không vượt quá 1.6 g | H0: μ = 1.6 | H1: μ &gt; 1.6 | phải | bác bỏ H0 nếu z0 &gt; 1.645
(c) trung bình khác 65 ms | H0: μ = 65 | H1: μ ≠ 65 | hai phía | bác bỏ H0 nếu |z0| &gt; 1.96
(d) tỷ lệ lỗi thấp hơn 0.03 | H0: p = 0.03 | H1: p &lt; 0.03 | trái | bác bỏ H0 nếu z0 &lt; -1.645
(e) tỷ lệ vượt 0.65 | H0: p = 0.65 | H1: p &gt; 0.65 | phải | bác bỏ H0 nếu z0 &gt; 1.645</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — putting the company's claim into H<sub>1</sub>.</strong> The company says "at least 20" but the tester wants to challenge it: the evidence to look for is "lower than 20". A frequent mistake in real exams is choosing the option with "H<sub>0</sub>: μ ≠ …" (H<sub>0</sub> never contains ≠) or swapping H<sub>0</sub> and H<sub>1</sub>.</p></div>

<h3>Solution to Exercise 2</h3>
<p><strong>Recognise:</strong> "σ = 18 known" → z; "lowers" → H<sub>1</sub>: μ &lt; 120, left tail.<br>
H<sub>0</sub>: μ = 120; H<sub>1</sub>: μ &lt; 120; α = 0.05<br>
Standard error: σ/√n = 18 / √36 = 18 / 6 = 3<br>
(1) z<sub>0</sub> = (113.4 − 120) / 3 = −6.6 / 3 = <strong>−2.2</strong><br>
(2) Critical: −z<sub>0.05</sub> = −1.645; since −2.2 &lt; −1.645, <strong>reject H<sub>0</sub></strong>.<br>
(3) P = Φ(−2.2) = <strong>0.0139</strong> ≤ 0.05 so reject: both ways agree (they always do).<br>
(4) Two-sided: P = 2 × 0.0139 = <strong>0.0278</strong> (Python 0.0278). The 95% interval: 113.4 ± 1.96 × 3 = 113.4 ± 5.88 = (107.52; 119.28), which does not contain 120 — consistent with the two-sided test at α = 0.05 also rejecting.<br>
<strong>Conclusion:</strong> at the 5% level there is enough evidence that switching on the cache lowers the mean build time below 120 seconds.</p>
<pre><code class="language-python">import math
from tk import *

# Bài 2: kiểm định z, σ đã biết, một phía trái
mu0, sigma, n, xbar, alpha = 120, 18, 36, 113.4, 0.05
se = sigma / math.sqrt(n)
z0 = (xbar - mu0) / se
zc = round(z_ppf(1 - alpha), 3)
print("sai số chuẩn σ/√n =", se)
print("z0 =", round(z0, 4))
print("giá trị tới hạn: -z_0.05 =", -zc, "-&gt; bác bỏ H0?", z0 &lt; -zc)
p_left = z_cdf(z0)
print("P-value (một phía trái) =", round(p_left, 4), "-&gt; bác bỏ H0?", p_left &lt;= alpha)
print("P-value nếu kiểm định HAI phía =", round(2 * p_left, 4))
E = round(z_ppf(0.975), 3) * se
print("khoảng 95% hai phía: (", round(xbar - E, 2), ";", round(xbar + E, 2), ") chứa 120?", xbar - E &lt;= mu0 &lt;= xbar + E)</code></pre>
<div class="out">sai số chuẩn σ/√n = 3.0
z0 = -2.2
giá trị tới hạn: -z_0.05 = -1.645 -&gt; bác bỏ H0? True
P-value (một phía trái) = 0.0139 -&gt; bác bỏ H0? True
P-value nếu kiểm định HAI phía = 0.0278
khoảng 95% hai phía: ( 107.52 ; 119.28 ) chứa 120? False</div>

<h3>Solution to Exercise 3</h3>
<p><strong>Recognise:</strong> "probability of missing" → β; a left-tailed z-test, so use the left-tail β formula.<br>
δ = μ − μ<sub>0</sub> = 114 − 120 = −6; δ√n/σ = −6 × 6 / 18 = −2<br>
(1) β = 1 − Φ(−z<sub>α</sub> − δ√n/σ) = 1 − Φ(−1.645 + 2) = 1 − Φ(0.355) = 1 − 0.6387 = <strong>0.3613</strong> (table); Python <strong>0.3612</strong> (last-digit difference from rounding 1.645 and interpolating the table; the exam would pick the option near 0.361). Power = 1 − β ≈ <strong>0.6388</strong> (Python). Direct check: the test rejects when x̄ &lt; 120 − 1.645 × 3 = 115.065; β = P(x̄ ≥ 115.065 | μ = 114) = 0.3612.<br>
(2) n = (z<sub>α</sub> + z<sub>β</sub>)² σ² / δ² = (1.645 + 1.645)² × 324 / 36 = 3.29² × 9 = 10.8241 × 9 = 97.42 → round UP to <strong>98</strong> (Python 97.4 → 98; re-checking β with n = 98 gives 0.049 ≤ 0.05).<br>
(3) A larger n shrinks the standard error σ/√n, so the two "bells" of x̄ (when μ = 120 and when μ = 114) become narrower and move apart; the overlap region — where we miss the effect — shrinks, while α stays 0.05 because we move the critical value with it. This is why sample size is computed before collecting data.</p>
<pre><code class="language-python">import math
from tk import *

# Bài 3: sai lầm loại II và cỡ mẫu (cùng bối cảnh bài 2: H1: μ &lt; 120, σ = 18, n = 36, α = 0.05)
mu0, sigma, n, alpha = 120, 18, 36, 0.05
za = z_ppf(1 - alpha)
mu_true = 114
delta = mu_true - mu0
d = delta * math.sqrt(n) / sigma
print("δ = μ - μ0 =", delta, " δ√n/σ =", round(d, 4))
beta = 1 - z_cdf(-za - d)
print("β tại μ = 114:", round(beta, 4), " lực 1-β =", round(1 - beta, 4))
# kiểm tra trực tiếp: bác bỏ khi x̄ &lt; xc
xc = mu0 - za * sigma / math.sqrt(n)
print("ngưỡng x̄ tới hạn xc =", round(xc, 3))
beta2 = 1 - NormalDist(mu_true, sigma / math.sqrt(n)).cdf(xc)
print("β tính trực tiếp P(x̄ &gt;= xc | μ = 114) =", round(beta2, 4))
# cỡ mẫu để β = 0.05 tại μ = 114
zb = z_ppf(0.95)
n_need = (za + zb) ** 2 * sigma ** 2 / delta ** 2
print("z_β (β = 0.05) =", round(zb, 4))
print("n = (z_α + z_β)² σ² / δ² =", round(n_need, 3), "-&gt; làm tròn lên", math.ceil(n_need))
d2 = delta * math.sqrt(math.ceil(n_need)) / sigma
print("kiểm lại β với n =", math.ceil(n_need), ":", round(1 - z_cdf(-za - d2), 4))</code></pre>
<div class="out">δ = μ - μ0 = -6  δ√n/σ = -2.0
β tại μ = 114: 0.3612  lực 1-β = 0.6388
ngưỡng x̄ tới hạn xc = 115.065
β tính trực tiếp P(x̄ &gt;= xc | μ = 114) = 0.3612
z_β (β = 0.05) = 1.6449
n = (z_α + z_β)² σ² / δ² = 97.4 -&gt; làm tròn lên 98
kiểm lại β với n = 98 : 0.049</div>

<h3>Solution to Exercise 4</h3>
<p><strong>Recognise:</strong> "assume normal", σ unknown, "differs from 2.0" → two-sided t-test, ν = n − 1 = 9.<br>
(1) Σx = 22.0 → x̄ = 2.2. Σ(x − x̄)² = 0.4702 → s² = 0.4702 / 9 = 0.052244 → <strong>s = 0.2286</strong> (divide by n − 1).<br>
(2) H<sub>0</sub>: μ = 2.0; H<sub>1</sub>: μ ≠ 2.0; α = 0.05. s/√n = 0.2286 / √10 = 0.0723; t<sub>0</sub> = (2.2 − 2.0) / 0.0723 = <strong>2.767</strong>. Critical t<sub>0.025,9</sub> = 2.262; |2.767| &gt; 2.262 so reject.<br>
(3) Table-style: 2.262 &lt; 2.767 &lt; 2.821 means t<sub>0.025,9</sub> &lt; t<sub>0</sub> &lt; t<sub>0.01,9</sub>, so the right tail is between 0.01 and 0.025 and the two-sided P is between 0.02 and 0.05. Python gives P = <strong>0.0219</strong>, inside that interval.<br>
(4) α = 0.05: P = 0.0219 ≤ 0.05 → reject. α = 0.01: 0.0219 &gt; 0.01 → fail to reject. The two levels differ because α is the "strictness" we choose in advance: demanding stronger evidence (smaller α) makes rejection harder. The 95% t interval (2.0365; 2.3635) excludes 2.0, matching the rejection at 0.05.<br>
<strong>Conclusion:</strong> at the 5% level there is enough evidence that the mean load time differs from 2.0 seconds (it is larger), but at the 1% level there is not.</p>
<pre><code class="language-python">import math
from statistics import mean, stdev
from tk import *

# Bài 4: kiểm định t từ dữ liệu thô, hai phía
data = [2.35, 1.92, 2.38, 2.05, 2.51, 1.88, 2.30, 2.43, 1.97, 2.21]
mu0, alpha = 2.0, 0.05
n = len(data)
xbar, s = mean(data), stdev(data)
se = s / math.sqrt(n)
t0 = (xbar - mu0) / se
tc = round(t_ppf(1 - alpha / 2, n - 1), 3)
print("n =", n, " Σx =", round(sum(data), 2))
print("x̄ =", round(xbar, 4), " s =", round(s, 4), " s/√n =", round(se, 4))
print("t0 =", round(t0, 4), " ν =", n - 1)
print("t_0.025,9 =", tc, "-&gt; |t0| &gt; tc?", abs(t0) &gt; tc)
P = 2 * (1 - t_cdf(abs(t0), n - 1))
print("P-value hai phía =", round(P, 4))
print("khoảng t 95%: (", round(xbar - tc * se, 4), ";", round(xbar + tc * se, 4), ")")
print("t_0.01,9 =", round(t_ppf(0.99, 9), 3), " -&gt; với hai phía: 0.01 &lt; P/2 &lt; 0.025 nên 0.02 &lt; P &lt; 0.05")
print("P-value có nhỏ hơn 0.01 không?", P &lt; 0.01, "-&gt; nếu α = 0.01 thì", "bác bỏ" if P &lt; 0.01 else "không bác bỏ")</code></pre>
<div class="out">n = 10  Σx = 22.0
x̄ = 2.2  s = 0.2286  s/√n = 0.0723
t0 = 2.767  ν = 9
t_0.025,9 = 2.262 -&gt; |t0| &gt; tc? True
P-value hai phía = 0.0219
khoảng t 95%: ( 2.0365 ; 2.3635 )
t_0.01,9 = 2.821  -&gt; với hai phía: 0.01 &lt; P/2 &lt; 0.025 nên 0.02 &lt; P &lt; 0.05
P-value có nhỏ hơn 0.01 không? False -&gt; nếu α = 0.01 thì không bác bỏ</div>

<h3>Solution to Exercise 5</h3>
<p><strong>Recognise:</strong> n = 9 is small, only s, "greater" → right-tailed t, ν = 8.<br>
(1) H<sub>0</sub>: μ = 50; H<sub>1</sub>: μ &gt; 50. s/√n = 4.8 / 3 = 1.6; t<sub>0</sub> = (52.9 − 50) / 1.6 = 2.9 / 1.6 = <strong>1.8125</strong>. Critical t<sub>0.05,8</sub> = 1.860; 1.8125 &lt; 1.860 so <strong>fail to reject H<sub>0</sub></strong>.<br>
(2) The colleague used z<sub>0.05</sub> = 1.645 (the tail of the normal curve) although s is only an estimate from 9 points; the t tail is heavier, so a higher threshold (1.860) is needed. The correct P-value (t, ν = 8) is <strong>0.0537</strong> &gt; 0.05; the "z" P-value 0.0350 makes the test reject wrongly.<br>
(3) With n = 100, t<sub>0.05,99</sub> = 1.660 is only slightly above z<sub>0.05</sub> = 1.645, so using z is wrong by very little. The error is largest at small n, exactly where t and z are far apart.<br>
<strong>Conclusion:</strong> with 9 measurements there is not enough evidence (at the 5% level) that the mean processing time exceeds 50 ms. Note the last rows of the output: at α = 0.10 we would reject (1.8125 &gt; 1.397), so the conclusion depends on α.</p>
<pre><code class="language-python">import math
from tk import *

# Bài 5: t hay z? n nhỏ, một phía phải
n, xbar, mu0, s = 9, 52.9, 50.0, 4.8
se = s / math.sqrt(n)
t0 = (xbar - mu0) / se
print("s/√n =", round(se, 4), " t0 =", round(t0, 4), " ν =", n - 1)
tc = round(t_ppf(0.95, n - 1), 3)
zc = round(z_ppf(0.95), 3)
print("t_0.05,8 =", tc, " -&gt; bác bỏ H0 (đúng)?", t0 &gt; tc)
print("z_0.05 =", zc, " -&gt; bác bỏ H0 (SAI cách)?", t0 &gt; zc)
P_t = 1 - t_cdf(t0, n - 1)
P_z = 1 - z_cdf(t0)
print("P-value đúng (t, ν = 8) =", round(P_t, 4))
print("P-value nếu dùng nhầm z =", round(P_z, 4))
print("so với α = 0.05:", "t -&gt; không bác bỏ" if P_t &gt; 0.05 else "t -&gt; bác bỏ", "|", "z -&gt; bác bỏ" if P_z &lt;= 0.05 else "z -&gt; không bác bỏ")
for a in (0.10, 0.05, 0.025):
    print("t_", a, ",8 =", round(t_ppf(1 - a, 8), 3), " t0 &gt; t_a?", t0 &gt; t_ppf(1 - a, 8))</code></pre>
<div class="out">s/√n = 1.6  t0 = 1.8125  ν = 8
t_0.05,8 = 1.86  -&gt; bác bỏ H0 (đúng)? False
z_0.05 = 1.645  -&gt; bác bỏ H0 (SAI cách)? True
P-value đúng (t, ν = 8) = 0.0537
P-value nếu dùng nhầm z = 0.035
so với α = 0.05: t -&gt; không bác bỏ | z -&gt; bác bỏ
t_ 0.1 ,8 = 1.397  t0 &gt; t_a? True
t_ 0.05 ,8 = 1.86  t0 &gt; t_a? False
t_ 0.025 ,8 = 2.306  t0 &gt; t_a? False</div>

<h3>Solution to Exercise 6</h3>
<p><strong>Recognise:</strong> "29 out of 500" → proportion; "greater than" → right tail.<br>
(1) H<sub>0</sub>: p = 0.04; H<sub>1</sub>: p &gt; 0.04. p̂ = 29 / 500 = 0.058. Condition: np<sub>0</sub> = 500 × 0.04 = 20 ≥ 5 and n(1 − p<sub>0</sub>) = 480 ≥ 5: satisfied. z<sub>0</sub> = (29 − 20) / √(500 × 0.04 × 0.96) = 9 / √19.2 = 9 / 4.3818 = <strong>2.054</strong>. With p̂: (0.058 − 0.04) / √(0.04 × 0.96 / 500) = 0.018 / 0.008763 = 2.054: the two forms agree.<br>
(2) P = 1 − Φ(2.054) = <strong>0.0200</strong>. α = 0.05: 0.0200 ≤ 0.05 → reject. α = 0.01: 0.0200 &gt; 0.01 → fail to reject.<br>
(3) With p̂(1 − p̂) in the denominator: z = 0.018 / √(0.058 × 0.942 / 500) = 0.018 / 0.010453 = <strong>1.7219</strong>, P = <strong>0.0425</strong>. Wrong because a test assumes H<sub>0</sub> is true (p = p<sub>0</sub>), so the wobble of p̂ must be computed with p<sub>0</sub>; using p̂ is the confidence-interval formula. At α = 0.05 both reject, but at α = 0.03 the correct way rejects (0.0200 ≤ 0.03) and the wrong way does not (0.0425 &gt; 0.03).<br>
(4) The two-sided 95% interval (0.0375; 0.0785) DOES contain 0.04 while the test rejects — no contradiction, for two reasons: our test is ONE-sided (it corresponds to the two-sided 90% interval (0.0408; 0.0752), which excludes 0.04), and for proportions the interval uses p̂ while the test uses p<sub>0</sub>, so they only "nearly" match (the two-sided P is 0.0400, close to 0.05). This differs from the mean with known σ, where the two-sided interval and the two-sided test match exactly.<br>
<strong>Conclusion:</strong> at the 5% level there is enough evidence that the transaction-failure rate exceeds 0.04; at the 1% level there is not.</p>
<pre><code class="language-python">import math
from tk import *

# Bài 6: kiểm định tỷ lệ, một phía phải, rồi so với khoảng tin cậy
n, x, p0, alpha = 500, 29, 0.04, 0.05
ph = x / n
print("p̂ = x/n =", ph, " n·p0 =", n * p0, " n(1 - p0) =", n * (1 - p0))
z0 = (x - n * p0) / math.sqrt(n * p0 * (1 - p0))
print("z0 = (x - n p0)/√(n p0 (1 - p0)) =", round(z0, 4))
z0b = (ph - p0) / math.sqrt(p0 * (1 - p0) / n)
print("z0 theo p̂ =", round(z0b, 4), "(bằng nhau)")
print("z_0.05 =", round(z_ppf(0.95), 3), "-&gt; bác bỏ ở α = 0.05?", z0 &gt; z_ppf(0.95))
P = 1 - z_cdf(z0)
print(f"P-value = {P:.4f}", " ở α = 0.05:", P &lt;= 0.05, " ở α = 0.01:", P &lt;= 0.01)
print("--- bẫy: dùng p̂ ở mẫu số (kiểu khoảng tin cậy) ---")
z_sai = (ph - p0) / math.sqrt(ph * (1 - ph) / n)
print("z sai =", round(z_sai, 4), " P sai =", round(1 - z_cdf(z_sai), 4))
se_hat = math.sqrt(ph * (1 - ph) / n)
print(f"P-value hai phía = {2 * P:.4f}")
print("khoảng 95% hai phía cho p: (", round(ph - 1.96 * se_hat, 4), ";", round(ph + 1.96 * se_hat, 4), ")")
print("khoảng 90% hai phía cho p: (", round(ph - 1.645 * se_hat, 4), ";", round(ph + 1.645 * se_hat, 4), ")")</code></pre>
<div class="out">p̂ = x/n = 0.058  n·p0 = 20.0  n(1 - p0) = 480.0
z0 = (x - n p0)/√(n p0 (1 - p0)) = 2.054
z0 theo p̂ = 2.054 (bằng nhau)
z_0.05 = 1.645 -&gt; bác bỏ ở α = 0.05? True
P-value = 0.0200  ở α = 0.05: True  ở α = 0.01: False
--- bẫy: dùng p̂ ở mẫu số (kiểu khoảng tin cậy) ---
z sai = 1.7219  P sai = 0.0425
P-value hai phía = 0.0400
khoảng 95% hai phía cho p: ( 0.0375 ; 0.0785 )
khoảng 90% hai phía cho p: ( 0.0408 ; 0.0752 )</div>

<h3>Solution to Exercise 7</h3>
<p>(a) Expected number of false alarms = kα = 20 × 0.05 = <strong>1</strong>. P(at least one) = 1 − (1 − α)<sup>k</sup> = 1 − 0.95<sup>20</sup> = 1 − 0.3585 = <strong>0.6415</strong>. So if you run 20 "5%-safe" tests, more than half of the time you will see at least one "significant" result with nothing real behind it.<br>
(b) Each test at α/20 = 0.0025: 1 − (1 − 0.0025)<sup>20</sup> = <strong>0.0488</strong> ≈ 0.05 (this is the Bonferroni correction, beyond the textbook).<br>
(c) P = 0.03: α = 0.10 → reject; α = 0.05 → reject; α = 0.01 → <strong>fail to reject</strong> (0.03 &gt; 0.01). The P-value is the smallest α at which we would still reject.<br>
(d) H<sub>0</sub>: μ = 50 lies inside (47.2; 52.8) → <strong>fail to reject</strong>; μ = 55 is outside → <strong>reject</strong>; μ = 47 is outside (47 &lt; 47.2) → <strong>reject</strong>.<br>
(e) <strong>False.</strong> The P-value is the probability of seeing data at least this extreme IF H<sub>0</sub> is true; it is not the probability that H<sub>0</sub> is true (H<sub>0</sub> is either true or false; once the data exist there is no "probability" attached to it).</p>
<pre><code class="language-python">import random
from tk import *

# Bài 7 (a): 20 kiểm định độc lập, mọi H0 đều đúng, mỗi cái α = 0.05
alpha, k = 0.05, 20
print("E(số báo động giả) = k·α =", k * alpha)
print("P(ít nhất 1 báo động giả) = 1 - (1 - α)^k =", round(1 - (1 - alpha) ** k, 4))
print("P(đúng 0 báo động giả) =", round((1 - alpha) ** k, 4))
# (b) Bonferroni: mỗi kiểm định dùng α/k
a2 = alpha / k
print("Bonferroni: α/k =", a2, "-&gt; P(ít nhất 1 báo động giả) =", round(1 - (1 - a2) ** k, 4))
# (c) mô phỏng: P-value dưới H0 phân phối đều trên (0, 1)
random.seed(8071)
M = 20000
hit = sum(1 for _ in range(M) if min(random.random() for _ in range(k)) &lt;= alpha)
print("mô phỏng", M, "lần: tỉ lệ có ít nhất 1 P ≤ 0.05 =", round(hit / M, 4))
# (d) cùng một P-value, nhiều mức α
P = 0.03
for a in (0.10, 0.05, 0.01):
    print("P =", P, " α =", a, "-&gt;", "bác bỏ H0" if P &lt;= a else "không bác bỏ H0")
# (e) khoảng tin cậy 95% (47.2; 52.8) -&gt; kiểm định hai phía α = 0.05
lo, hi = 47.2, 52.8
for m0 in (50, 55, 47):
    print("H0: μ =", m0, "-&gt;", "không bác bỏ (nằm trong khoảng)" if lo &lt;= m0 &lt;= hi else "bác bỏ (nằm ngoài khoảng)")</code></pre>
<div class="out">E(số báo động giả) = k·α = 1.0
P(ít nhất 1 báo động giả) = 1 - (1 - α)^k = 0.6415
P(đúng 0 báo động giả) = 0.3585
Bonferroni: α/k = 0.0025 -&gt; P(ít nhất 1 báo động giả) = 0.0488
mô phỏng 20000 lần: tỉ lệ có ít nhất 1 P ≤ 0.05 = 0.6351
P = 0.03  α = 0.1 -&gt; bác bỏ H0
P = 0.03  α = 0.05 -&gt; bác bỏ H0
P = 0.03  α = 0.01 -&gt; không bác bỏ H0
H0: μ = 50 -&gt; không bác bỏ (nằm trong khoảng)
H0: μ = 55 -&gt; bác bỏ (nằm ngoài khoảng)
H0: μ = 47 -&gt; bác bỏ (nằm ngoài khoảng)</div>
<p>The simulation line: 20000 runs, each drawing 20 P-values under H<sub>0</sub> (uniform on 0–1), gives 0.6351, close to 0.6415 — the formula 1 − 0.95<sup>20</sup> holds up.</p>

<h3>Solution to Exercise 8</h3>
<p>(a) <strong>Recognise:</strong> only s, "slower" → t, ν = 15, right tail. H<sub>0</sub>: μ = 250; H<sub>1</sub>: μ &gt; 250; α = 0.05. s/√n = 40 / 4 = 10; t<sub>0</sub> = (268 − 250) / 10 = <strong>1.8</strong>. Critical t<sub>0.05,15</sub> = 1.753; 1.8 &gt; 1.753 so <strong>reject H<sub>0</sub></strong>. Table-style: 1.753 &lt; 1.8 &lt; 2.131 ⇒ 0.025 &lt; P &lt; 0.05; Python P = <strong>0.046</strong>. At α = 0.01 we would not reject.<br>
(b) H<sub>0</sub>: p = 0.05; H<sub>1</sub>: p &gt; 0.05; p̂ = 26/400 = 0.065; np<sub>0</sub> = 20 ≥ 5. z<sub>0</sub> = (26 − 20) / √(400 × 0.05 × 0.95) = 6 / √19 = 6 / 4.3589 = <strong>1.3765</strong>; 1.3765 &lt; 1.645 so <strong>fail to reject</strong>; P = <strong>0.0843</strong> &gt; 0.05. Not enough evidence that the failure rate has increased.<br>
(c) Treat σ = 40 as known: δ = 270 − 250 = 20; δ√n/σ = 20 × 4 / 40 = 2. β = Φ(z<sub>α</sub> − δ√n/σ) = Φ(1.645 − 2) = Φ(−0.355) = <strong>0.3613</strong> (table; Python <strong>0.3612</strong>, rounding difference). Power = 1 − β = <strong>0.6388</strong>.<br>
(d) n = (z<sub>α</sub> + z<sub>β</sub>)² σ² / δ² = (1.645 + 1.28)² × 1600 / 400 = 2.925² × 4 = 8.5556 × 4 = 34.22 → <strong>35</strong> (Python 34.255 → 35; re-checking β with n = 35 gives 0.0946 ≤ 0.10).<br>
(e) <strong>False.</strong> P = 0.046 is the probability of the data IF μ = 250, not the probability that μ = 250. The correct statement: "if μ really were 250, only about 4.6% of samples would give an x̄ this large or larger".<br>
<strong>Overall conclusion:</strong> the mean response time shows signs of increasing (rejected at 5%, close to the threshold), while for the failure rate there is not enough evidence; with n = 16 the power is only about 64% for a deviation of 20 ms.</p>
<pre><code class="language-python">import math
from tk import *

# Bài 8: (a) kiểm định t một phía phải, (b) kiểm định tỷ lệ, (c) β và cỡ mẫu (giả sử σ = 40 đã biết)
n, xbar, s, mu0, alpha = 16, 268, 40, 250, 0.05
se = s / math.sqrt(n)
t0 = (xbar - mu0) / se
tc = round(t_ppf(1 - alpha, n - 1), 3)
P = 1 - t_cdf(t0, n - 1)
print("(a) s/√n =", se, " t0 =", round(t0, 4), " t_0.05,15 =", tc, " bác bỏ?", t0 &gt; tc)
print("    P-value =", round(P, 4), " bác bỏ ở α = 0.05?", P &lt;= alpha, " ở α = 0.01?", P &lt;= 0.01)
print("    khoảng cho P (bảng): t_0.05,15 =", tc, " t_0.025,15 =", round(t_ppf(0.975, 15), 3), " -&gt; 0.025 &lt; P &lt; 0.05")
x, N, p0 = 26, 400, 0.05
z0 = (x - N * p0) / math.sqrt(N * p0 * (1 - p0))
Pp = 1 - z_cdf(z0)
print("(b) p̂ =", x / N, " N·p0 =", N * p0, " z0 =", round(z0, 4), " P-value =", round(Pp, 4), " bác bỏ ở 0.05?", Pp &lt;= 0.05)
za = z_ppf(1 - alpha)
sigma, mu1 = 40, 270
d = (mu1 - mu0) * math.sqrt(n) / sigma
beta = z_cdf(za - d)
print("(c) δ√n/σ =", round(d, 4), " β tại μ = 270:", round(beta, 4), " lực =", round(1 - beta, 4))
zb = z_ppf(0.90)
n_need = (za + zb) ** 2 * sigma ** 2 / (mu1 - mu0) ** 2
print("    n cho β = 0.10:", round(n_need, 3), "-&gt; làm tròn lên", math.ceil(n_need))
print("    kiểm lại β với n =", math.ceil(n_need), ":", round(z_cdf(za - (mu1 - mu0) * math.sqrt(math.ceil(n_need)) / sigma), 4))</code></pre>
<div class="out">(a) s/√n = 10.0  t0 = 1.8  t_0.05,15 = 1.753  bác bỏ? True
    P-value = 0.046  bác bỏ ở α = 0.05? True  ở α = 0.01? False
    khoảng cho P (bảng): t_0.05,15 = 1.753  t_0.025,15 = 2.131  -&gt; 0.025 &lt; P &lt; 0.05
(b) p̂ = 0.065  N·p0 = 20.0  z0 = 1.3765  P-value = 0.0843  bác bỏ ở 0.05? False
(c) δ√n/σ = 2.0  β tại μ = 270: 0.3612  lực = 0.6388
    n cho β = 0.10: 34.255 -&gt; làm tròn lên 35
    kiểm lại β với n = 35 : 0.0946</div>

<h3>🐍 Cross-check by Monte Carlo simulation</h3>
<p>A correct formula must beat counting. The program below creates 20000 samples from a normal population with μ = 50, σ = 10 (H<sub>0</sub>: μ = 50 is TRUE) and runs a two-sided test at α = 0.05 in three ways: (1) z with the true σ (right when σ is known), (2) z with σ replaced by s (wrong), (3) t with s (right). It counts how many times each rejects: the real false-alarm probability. Then it compares the theoretical power 1 − Φ(z<sub>α</sub> − δ√n/σ) with the counted power. Run with <code>python3 simulate.py</code> (Mac) or <code>py simulate.py</code> (Windows); with the seed you get exactly the output below.</p>
<pre><code class="language-python">import math
import random
from statistics import mean, stdev
from tk import *

# Kiểm chéo: α thật của ba cách kiểm định, và lực theo lý thuyết vs mô phỏng
random.seed(8611)
mu0, sigma, M = 50, 10, 20000
zc = z_ppf(0.975)
print("H0 ĐÚNG (μ = 50, tổng thể chuẩn σ = 10), kiểm định hai phía α = 0.05, lặp", M, "lần")
print("  n | z với σ thật | z với s (sai) | t với s (đúng)")
for n in (5, 10, 30):
    tc = t_ppf(0.975, n - 1)
    a = b = c = 0
    for _ in range(M):
        x = [random.gauss(mu0, sigma) for _ in range(n)]
        m, s = mean(x), stdev(x)
        a += abs((m - mu0) / (sigma / math.sqrt(n))) &gt; zc
        b += abs((m - mu0) / (s / math.sqrt(n))) &gt; zc
        c += abs((m - mu0) / (s / math.sqrt(n))) &gt; tc
    print(f"{n:3d} | {a / M:12.4f} | {b / M:13.4f} | {c / M:14.4f}")
print("--- lực: z một phía phải, n = 25, σ = 10, μ thật = 55 (δ = 5), α = 0.05 ---")
n, delta = 25, 5
power_theory = 1 - z_cdf(z_ppf(0.95) - delta * math.sqrt(n) / sigma)
rej = 0
for _ in range(M):
    xbar = mean(random.gauss(mu0 + delta, sigma) for _ in range(n))
    rej += (xbar - mu0) / (sigma / math.sqrt(n)) &gt; z_ppf(0.95)
print("lực theo công thức 1 - Φ(z_α - δ√n/σ) =", round(power_theory, 4), " lực mô phỏng =", round(rej / M, 4))</code></pre>
<div class="out">H0 ĐÚNG (μ = 50, tổng thể chuẩn σ = 10), kiểm định hai phía α = 0.05, lặp 20000 lần
  n | z với σ thật | z với s (sai) | t với s (đúng)
  5 |       0.0525 |        0.1241 |         0.0506
 10 |       0.0503 |        0.0806 |         0.0496
 30 |       0.0511 |        0.0609 |         0.0513
--- lực: z một phía phải, n = 25, σ = 10, μ thật = 55 (δ = 5), α = 0.05 ---
lực theo công thức 1 - Φ(z_α - δ√n/σ) = 0.8038  lực mô phỏng = 0.8014</div>
<p>Reading the result: (1) The column "z with true σ" sits around 0.050–0.053 at every n: exactly α. (2) The column "z with s" pushes false alarms to more than double at n = 5 (0.1241 vs 0.05, about 2.5×), about 1.6× at n = 10 (0.0806), and still 0.0609 at n = 30 — this is why lesson 8.4 insists on t. (3) The column "t with s" always sits around 0.050: t gives back the exact 5%. (4) Theoretical power 0.8038 against the counted 0.8014: they agree within simulation error. The β formulas of lessons 8.2 and 8.3 are correct.</p>

<h3>🚀 Extra challenge</h3>
<p>In lesson 8.5 the large-sample condition is np<sub>0</sub> ≥ 5. When p<sub>0</sub> is small and n moderate, the z P-value can "misbehave". For H<sub>0</sub>: p = 0.02 (a historical failure rate, made-up number) we can compute the EXACT P-value from the binomial distribution: P = P(X ≥ x) = 1 − Σ<sub>k&lt;x</sub> C(n, k) p<sub>0</sub><sup>k</sup>(1 − p<sub>0</sub>)<sup>n−k</sup> (Σ is read "sigma": add up the terms for k from 0 to x − 1). The program compares the exact P with the z P-value and with z using the continuity correction (x − 0.5). This is beyond the textbook (not examined).</p>
<pre><code class="language-python">import math
from tk import *

# ★ Ngoài giáo trình: n nhỏ thì xấp xỉ chuẩn kém; so P-value CHÍNH XÁC (nhị thức) với P-value theo z
p0 = 0.02
print("H0: p = 0.02, H1: p &gt; 0.02, quan sát x lỗi trong n yêu cầu")
print("  n |  x | n·p0 | P chính xác | P theo z | P theo z (hiệu chỉnh x - 0.5)")
for n, x in ((100, 5), (100, 6), (400, 14), (1000, 28)):
    exact = 1 - sum(binom_pmf(k, n, p0) for k in range(0, x))
    z = (x - n * p0) / math.sqrt(n * p0 * (1 - p0))
    zc = (x - 0.5 - n * p0) / math.sqrt(n * p0 * (1 - p0))
    print(f"{n:3d} | {x:2d} | {n * p0:4.0f} | {exact:11.4f} | {1 - z_cdf(z):8.4f} | {1 - z_cdf(zc):8.4f}")</code></pre>
<div class="out">H0: p = 0.02, H1: p &gt; 0.02, quan sát x lỗi trong n yêu cầu
  n |  x | n·p0 | P chính xác | P theo z | P theo z (hiệu chỉnh x - 0.5)
100 |  5 |    2 |      0.0508 |   0.0161 |   0.0371
100 |  6 |    2 |      0.0155 |   0.0021 |   0.0062
400 | 14 |    8 |      0.0327 |   0.0161 |   0.0247
1000 | 28 |   20 |      0.0507 |   0.0354 |   0.0451</div>
<p>At n = 100, x = 5 (np<sub>0</sub> = 2, violating the condition) the exact P is 0.0508 but z gives 0.0161: z wrongly "rejects" at α = 0.05. Even at n = 1000, x = 28 (np<sub>0</sub> = 20, condition satisfied) z gives 0.0354 while the exact value is 0.0507: the decision at α = 0.05 still flips. The x − 0.5 correction is much closer (0.0451). Lesson: np<sub>0</sub> ≥ 5 is only a minimum rule, and when the P-value is close to α you should compute it exactly or ask for more data.</p>

<h3>🎯 What the exam asks</h3>
<p><strong>(a) Question types on this chapter in real PT/FE papers.</strong> (1) Write H<sub>0</sub>/H<sub>1</sub> from wording (distractors: swapped, ≠ placed in H<sub>0</sub>, wrong tail). (2) Compute the test statistic z<sub>0</sub> or t<sub>0</sub> from x̄, σ or s, n. (3) Compute a one- or two-sided P-value and conclude at a given α. (4) "What is the critical value" (the problem prints z<sub>0.05</sub>, z<sub>0.02</sub>, t<sub>α;ν</sub>…): pick α or α/2 and the right ν. (5) A proportion test from "x out of n" (p<sub>0</sub> in the denominator). (6) Type I/II error, β, power, sample size. (7) Concept questions: what a P-value means, what "fail to reject" means, the link between confidence intervals and two-sided tests. Distractors are usually the answers of: forgetting √n, forgetting to double for two-sided, using 1 − P, using p̂ in the denominator, using z instead of t.</p>
<p><strong>(b) Six exam-style questions</strong> (numbers differ from real exams; every answer is checked by the program below). Work by hand first, then run it.</p>
<p><strong>Question 1.</strong> The population standard deviation is σ = 4.2. A sample of n = 49 has x̄ = 31.8. Test H<sub>0</sub>: μ = 30 against H<sub>1</sub>: μ &gt; 30. The test statistic z<sub>0</sub> is?<br>A. 0.4286 &nbsp; B. 3.0000 &nbsp; C. 21.0000 &nbsp; D. 0.7143<br><strong>Answer: B.</strong> z<sub>0</sub> = (31.8 − 30) / (4.2 / √49) = 1.8 / 0.6 = 3.0. A forgets √n (1.8 / 4.2); C divides by σ/n instead of σ/√n (1.8 / (4.2/49)); D uses σ² in place of σ in the standard error (1.8 / (17.64/7) = 0.7143).</p>
<p><strong>Question 2.</strong> Test H<sub>0</sub>: μ = 100 against H<sub>1</sub>: μ ≠ 100; σ = 15, n = 36, x̄ = 96.25. The P-value is? (Let P(Z ≤ 1.5) = 0.9332)<br>A. 0.0668 &nbsp; B. 0.9332 &nbsp; C. 0.1336 &nbsp; D. 0.8664<br><strong>Answer: C.</strong> z<sub>0</sub> = (96.25 − 100) / (15/6) = −3.75 / 2.5 = −1.5; two-sided: P = 2 × (1 − 0.9332) = 0.1336. A forgets to double (one-sided); B is Φ(1.5), not a tail probability; D = 1 − P.</p>
<p><strong>Question 3.</strong> A sample of n = 20 from a normal population has x̄ = 48.2, s = 6. Test H<sub>0</sub>: μ = 45 against H<sub>1</sub>: μ &gt; 45 at α = 0.01. Given t<sub>0.01,19</sub> = 2.539 and z<sub>0.01</sub> = 2.326. The conclusion is?<br>A. t<sub>0</sub> = 2.385, reject H<sub>0</sub> &nbsp; B. t<sub>0</sub> = 10.667, reject H<sub>0</sub> &nbsp; C. t<sub>0</sub> = 2.385, fail to reject H<sub>0</sub> &nbsp; D. t<sub>0</sub> = 0.533, fail to reject H<sub>0</sub><br><strong>Answer: C.</strong> t<sub>0</sub> = 3.2 / (6/√20) = 2.385 &lt; 2.539 so fail to reject. A is the most tempting: it compares with z<sub>0.01</sub> = 2.326 (2.385 &gt; 2.326), which is the error of using z when σ is unknown; B forgets √n (3.2/(6/20)); D divides by s instead of s/√n.</p>
<p><strong>Question 4.</strong> 250 items are checked and 60 are defective. Test H<sub>0</sub>: p = 0.30 against H<sub>1</sub>: p &lt; 0.30. The P-value is approximately? (Let P(Z ≤ −2.07) = 0.0192)<br>A. 0.0384 &nbsp; B. 0.0132 &nbsp; C. 0.9808 &nbsp; D. 0.0192<br><strong>Answer: D.</strong> z<sub>0</sub> = (60 − 75) / √(250 × 0.3 × 0.7) = −15 / 7.2457 = −2.0702; left tail: P = Φ(−2.07) = 0.0192. A doubles although H<sub>1</sub> is one-sided; B uses p̂(1 − p̂) = 0.24 × 0.76 in the denominator (z = −2.2213); C = 1 − P.</p>
<p><strong>Question 5.</strong> Test H<sub>0</sub>: μ = 100 against H<sub>1</sub>: μ &gt; 100; σ = 10, n = 25, α = 0.05 (z<sub>0.05</sub> = 1.645). If the true mean is 105, the probability of a Type II error β is?<br>A. 0.8038 &nbsp; B. 0.2946 &nbsp; C. 0.1962 &nbsp; D. 0.0500<br><strong>Answer: C.</strong> δ√n/σ = 5 × 5 / 10 = 2.5; β = Φ(1.645 − 2.5) = Φ(−0.855) = 0.1962. A is the power 1 − β; B uses the two-sided formula for a one-sided test; D is α (confusing β with α).</p>
<p><strong>Question 6.</strong> A test gives a P-value of 0.04. Which statement is CORRECT?<br>A. The probability that H<sub>0</sub> is true is 0.04. &nbsp; B. If H<sub>0</sub> is true, the probability of getting a sample result at least as extreme as the one observed is 0.04. &nbsp; C. There is a 96% chance that H<sub>1</sub> is true. &nbsp; D. The test is wrong 4% of the time.<br><strong>Answer: B.</strong> That is the definition of a P-value. A is the classic misreading (reversing the condition: P(data | H<sub>0</sub>) ≠ P(H<sub>0</sub> | data)); C is 1 − P misread the same way; D confuses it with α.</p>
<pre><code class="language-python">import math
from tk import *

def Phi(x):
    return z_cdf(x)

# Câu 1: z0, H1: μ &gt; 30, σ = 4.2, n = 49, x̄ = 31.8
sigma, n, xbar, mu0 = 4.2, 49, 31.8, 30
z0 = (xbar - mu0) / (sigma / math.sqrt(n))
print("Câu 1: z0 =", round(z0, 4), "| quên √n:", round((xbar - mu0) / sigma, 4), "| chia n:", round((xbar - mu0) / (sigma / n), 4), "| mẫu số σ²/√n:", round((xbar - mu0) / (sigma ** 2 / math.sqrt(n)), 4))
# Câu 2: P-value hai phía, σ = 15, n = 36, x̄ = 96.25, μ0 = 100
z0 = (96.25 - 100) / (15 / math.sqrt(36))
print("Câu 2: z0 =", round(z0, 4), "| P hai phía =", round(2 * Phi(-abs(z0)), 4), "| một phía =", round(Phi(-abs(z0)), 4), "| Φ(|z0|) =", round(Phi(abs(z0)), 4), "| 1 - P hai phía =", round(1 - 2 * Phi(-abs(z0)), 4))
# Câu 3: t0, n = 20, x̄ = 48.2, s = 6, μ0 = 45, H1: μ &gt; 45, α = 0.01
n, xbar, s, mu0 = 20, 48.2, 6, 45
t0 = (xbar - mu0) / (s / math.sqrt(n))
print("Câu 3: t0 =", round(t0, 4), "| t_0.01,19 =", round(t_ppf(0.99, 19), 3), "-&gt; bác bỏ?", t0 &gt; t_ppf(0.99, 19), "| z_0.01 =", round(z_ppf(0.99), 3), "(nếu dùng nhầm z thì bác bỏ?", t0 &gt; z_ppf(0.99), ") | t0 nếu quên √n:", round((xbar - mu0) / (s / n), 4), "| t0 nếu chia s:", round((xbar - mu0) / s, 4))
# Câu 4: P-value kiểm định tỷ lệ, n = 250, x = 60, p0 = 0.30, H1: p &lt; 0.30
n, x, p0 = 250, 60, 0.30
z0 = (x - n * p0) / math.sqrt(n * p0 * (1 - p0))
ph = x / n
z_sai = (ph - p0) / math.sqrt(ph * (1 - ph) / n)
print("Câu 4: z0 =", round(z0, 4), "| P (trái) =", round(Phi(z0), 4), "| P hai phía =", round(2 * Phi(z0), 4), "| 1 - P =", round(1 - Phi(z0), 4), "| z sai (p̂ ở mẫu số) =", round(z_sai, 4), "-&gt; P =", round(Phi(z_sai), 4))
# Câu 5: β, H1: μ &gt; 100, σ = 10, n = 25, α = 0.05, μ thật = 105
sigma, n, mu0, mu1, alpha = 10, 25, 100, 105, 0.05
d = (mu1 - mu0) * math.sqrt(n) / sigma
beta = Phi(z_ppf(1 - alpha) - d)
za2 = z_ppf(1 - alpha / 2)
beta_hai = Phi(za2 - d) - Phi(-za2 - d)
print("Câu 5: δ√n/σ =", round(d, 4), "| β =", round(beta, 4), "| lực =", round(1 - beta, 4), "| β nếu dùng công thức HAI phía =", round(beta_hai, 4), "| α =", alpha)
# Câu 6: khái niệm P-value = 0.04 (không có phép tính)
print("Câu 6: đáp án B (P-value = P(thống kê ít nhất cực đoan như đã thấy | H0 đúng))")</code></pre>
<div class="out">Câu 1: z0 = 3.0 | quên √n: 0.4286 | chia n: 21.0 | mẫu số σ²/√n: 0.7143
Câu 2: z0 = -1.5 | P hai phía = 0.1336 | một phía = 0.0668 | Φ(|z0|) = 0.9332 | 1 - P hai phía = 0.8664
Câu 3: t0 = 2.3851 | t_0.01,19 = 2.539 -&gt; bác bỏ? False | z_0.01 = 2.326 (nếu dùng nhầm z thì bác bỏ? True ) | t0 nếu quên √n: 10.6667 | t0 nếu chia s: 0.5333
Câu 4: z0 = -2.0702 | P (trái) = 0.0192 | P hai phía = 0.0384 | 1 - P = 0.9808 | z sai (p̂ ở mẫu số) = -2.2213 -&gt; P = 0.0132
Câu 5: δ√n/σ = 2.5 | β = 0.1962 | lực = 0.8038 | β nếu dùng công thức HAI phía = 0.2946 | α = 0.05
Câu 6: đáp án B (P-value = P(thống kê ít nhất cực đoan như đã thấy | H0 đúng))</div>
<p><strong>(c) Quick tricks and self-checks.</strong> A P-value always lies in [0, 1]; a two-sided P is double the one-sided one (but never above 1). If |z<sub>0</sub>| &gt; 3 the P-value is very small (under 0.002 one-sided); if |z<sub>0</sub>| &lt; 1 the one-sided P is above 0.16: estimate before looking up the table. The sign of z<sub>0</sub> must match H<sub>1</sub>: if H<sub>1</sub> is &gt; and z<sub>0</sub> is negative you cannot reject. For t the critical value is larger than for z at the same α (small n). β and power add to 1; a larger n lowers β.</p>
<p><strong>(d) Frequent traps.</strong> Forgetting to double for two-sided; using z<sub>α</sub> instead of z<sub>α/2</sub>; using z instead of t when only s is given; p̂ instead of p<sub>0</sub> in the denominator; writing "accept H<sub>0</sub>"; reading the P-value as the probability that H<sub>0</sub> is true; confusing β with α; rounding a sample size down. Practise more real exams at the <a href="/exam?course=MAS291">MAS291 exam room</a>.</p>

<h3>How it works at a company</h3>
<p>Situation: the backend team deploys a new version as a canary release to a small share of users. The historical 5xx error rate is 2% (made-up number). They must answer: did the new version really raise errors, or is it luck? That is exactly the proportion test H<sub>0</sub>: p = 0.02 against H<sub>1</sub>: p &gt; 0.02. Real workflow: (1) count requests and errors with SQL (<code>SELECT COUNT(*), SUM(CASE WHEN status &gt;= 500 THEN 1 ELSE 0 END) FROM requests WHERE release = 'canary'</code>), (2) compute z<sub>0</sub> and the P-value with Python or Excel (<code>NORM.S.DIST(z, TRUE)</code> for Φ; <code>T.DIST.RT</code> for t), (3) fix α BEFORE looking at the data. The program below shows the effect of the number of requests n (made-up numbers):</p>
<pre><code class="language-python">import math
from tk import *

# Canary release (số giả định): tỉ lệ lỗi 5xx lịch sử p0 = 2%. Bản mới có đáng báo động không?
p0 = 0.02
print("Kiểm định H0: p = 0.02 với H1: p &gt; 0.02 (một phía phải)")
print("Cùng p̂ = 0.026, chỉ đổi số yêu cầu n:")
print("     n |  x | n·p0 |      z0 | P-value")
for n in (200, 500, 2000, 8000):
    x = round(0.026 * n)
    z0 = (x - n * p0) / math.sqrt(n * p0 * (1 - p0))
    P = 1 - z_cdf(z0)
    print(f"{n:6d} | {x:3d} | {n * p0:4.0f} | {z0:7.4f} | {P:.4f}")
print("--- cùng n = 2000, đổi p̂ ---")
for x in (44, 48, 52, 60):
    z0 = (x - 2000 * p0) / math.sqrt(2000 * p0 * (1 - p0))
    print("x =", x, " p̂ =", x / 2000, " z0 =", round(z0, 4), " P =", round(1 - z_cdf(z0), 4))</code></pre>
<div class="out">Kiểm định H0: p = 0.02 với H1: p &gt; 0.02 (một phía phải)
Cùng p̂ = 0.026, chỉ đổi số yêu cầu n:
     n |  x | n·p0 |      z0 | P-value
   200 |   5 |    4 |  0.5051 | 0.3068
   500 |  13 |   10 |  0.9583 | 0.1690
  2000 |  52 |   40 |  1.9166 | 0.0276
  8000 | 208 |  160 |  3.8333 | 0.0001
--- cùng n = 2000, đổi p̂ ---
x = 44  p̂ = 0.022  z0 = 0.6389  P = 0.2615
x = 48  p̂ = 0.024  z0 = 1.2778  P = 0.1007
x = 52  p̂ = 0.026  z0 = 1.9166  P = 0.0276
x = 60  p̂ = 0.03  z0 = 3.1944  P = 0.0007</div>
<p>Reading the result: with the same observed error rate 2.6% (above 2%), n = 200 gives P = 0.3068 (could be pure luck), n = 2000 gives P = 0.0276, and n = 8000 gives P = 0.0001. In the second table, at n = 2000, going from 52 to 60 errors takes P from 0.0276 down to 0.0007. Two lessons. One, "statistically significant" depends on both n and the deviation: with large n even a tiny deviation gives a small P. Two, statistical significance is not practical significance: whether 2.6% versus 2% justifies keeping the old version is a product and cost decision, not the P-value's. Before a canary the team should compute the n needed for power 0.8–0.9 (the formula in this lesson) instead of stopping when "P is small enough" — stopping early like that inflates false alarms.</p>
<p>This groundwork also appears in the Statistics &amp; Data Science course: to understand deeply what a P-value does and does not mean, see <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-2-p-value-dung-sai">lesson 5.2</a>; for power and sample size, see <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-4-luc-co-mau">lesson 5.4</a>.</p>

<h3>The interviewer will ask</h3>
<ul>
<li><strong>"What does a P-value mean? Explain it to someone who has not studied statistics."</strong> — Answer: "Suppose the new version is NOT different from the old one. The P-value is the probability that I would still see a difference as large as (or larger than) the one I saw, just by luck. Small means 'hard to blame on luck', so I doubt the 'no difference' assumption. It is not the probability that the assumption is true."</li>
<li><strong>"You ran 20 metrics and one has P = 0.04. Do you believe it?"</strong> — Answer: "Cautiously. With 20 tests at the 5% level, the chance that at least one is 'significant' by luck is about 64%. I would correct for it (divide α by the number of tests, or recheck on fresh data) before concluding."</li>
<li><strong>"A result is 'not statistically significant' — does that mean the two versions are the same?"</strong> — Answer: "No. It only means there is not enough evidence to say they differ. The sample may be small so the power is low. I would compute the power or the sample size needed to see whether the experiment could detect the deviation I care about."</li>
</ul>

<h3>★ Advanced / beyond the textbook (not examined)</h3>
<ul>
<li><strong>Two schools:</strong> Fisher (1925, <em>Statistical Methods for Research Workers</em>) used the P-value as a measure of evidence; Neyman and Pearson (1933) set up the framework of two errors α, β and the decision "reject / do not reject". Textbooks blend both: you used both in this chapter.</li>
<li><strong>The 2016 statement of the American Statistical Association (ASA)</strong> on P-values stresses that a P-value is not the probability that a hypothesis is true, and that one should not rely on the 0.05 threshold alone. Lesson 5.2 of the Statistics &amp; Data Science course goes deeper.</li>
<li><strong>The exact binomial test</strong> (Extra challenge section) and the continuity correction for proportions when n is small.</li>
<li><strong>Power analysis:</strong> choose n before collecting data for power 0.8–0.9; in Project milestone 7 you counted power by simulation. When H<sub>0</sub> is wrong only a little (small δ) you need a very large n: n grows like 1/δ².</li>
<li>Multiple testing (Bonferroni, false discovery rate) and p-hacking: stopping when P is small enough or trying many ways to split the data both make the true α larger than the nominal α.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Situation: the CI build time of an SWP391 project (made-up numbers) used to be 120 seconds. After an optimisation, 36 builds give x̄ = 114 seconds, s = 18 seconds. On paper, test H<sub>1</sub>: μ &lt; 120 at α = 0.05 (σ unknown so use t, t<sub>0.05,35</sub> = 1.69).</li>
<li>Of 150 builds, 27 failed. The team believes the historical failure rate is 0.15. Test H<sub>1</sub>: p &gt; 0.15 (z<sub>0.05</sub> = 1.645).</li>
<li>Treat σ ≈ 18 as known: how many measurements are needed for a left-tailed test at α = 0.05 to reach power 0.90 when the true mean is 112 (z<sub>0.05</sub> = 1.645, z<sub>0.10</sub> = 1.28)?</li>
<li>Run the program below and check every answer.</li>
</ol><p><strong>Done when:</strong> you get t<sub>0</sub> = −2.0 by hand (critical −1.69 so reject, P ≈ 0.0267); p̂ = 0.18, z<sub>0</sub> = 4.5 / √19.125 = 1.029 and P ≈ 0.1517 (fail to reject); n = (1.645 + 1.28)² × 324 / 64 ≈ 43.31 (Python 43.354) → 44 — and you can explain why in item 3 we round UP and not down to 43.</p></div>
<pre><code class="language-python">import math
from tk import *

# Thực hành: thời gian build CI của đồ án SWP391 (số giả định)
n, xbar, s, mu0 = 36, 114, 18, 120
t0 = (xbar - mu0) / (s / math.sqrt(n))
print("1) t0 =", round(t0, 4), " t_0.05,35 =", round(t_ppf(0.95, 35), 3), " P (trái) =", round(t_cdf(t0, 35), 4))
n, x, p0 = 150, 27, 0.15
z0 = (x - n * p0) / math.sqrt(n * p0 * (1 - p0))
print("2) p̂ =", x / n, " n·p0 =", n * p0, " z0 =", round(z0, 4), " P (phải) =", round(1 - z_cdf(z0), 4))
sigma, delta = 18, 8
nn = (z_ppf(0.95) + z_ppf(0.90)) ** 2 * sigma ** 2 / delta ** 2
print("3) n cho lực 0.90 khi μ thật = 112:", round(nn, 3), "-&gt; làm tròn lên", math.ceil(nn))</code></pre>
<div class="out">1) t0 = -2.0  t_0.05,35 = 1.69  P (trái) = 0.0267
2) p̂ = 0.18  n·p0 = 22.5  z0 = 1.029  P (phải) = 0.1517
3) n cho lực 0.90 khi μ thật = 112: 43.354 -&gt; làm tròn lên 44</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">null / alternative hypothesis</span><span class="v">H<sub>0</sub> contains "="; H<sub>1</sub> is what we seek evidence for; one-sided or two-sided.</span></div>
<div class="kv"><span class="k">test statistic</span><span class="v">z<sub>0</sub> or t<sub>0</sub>: how many standard errors x̄ is from μ<sub>0</sub>.</span></div>
<div class="kv"><span class="k">significance level α</span><span class="v">the largest Type I error probability we accept, chosen before looking at the data.</span></div>
<div class="kv"><span class="k">critical value / rejection region</span><span class="v">z<sub>α</sub>, z<sub>α/2</sub>, t<sub>α,ν</sub>; a statistic in this region means reject H<sub>0</sub>.</span></div>
<div class="kv"><span class="k">P-value</span><span class="v">if H<sub>0</sub> is true, the probability of a result at least as extreme as the one observed; reject when P ≤ α.</span></div>
<div class="kv"><span class="k">Type I / Type II error</span><span class="v">rejecting a true H<sub>0</sub> (probability α) / failing to reject a false H<sub>0</sub> (probability β).</span></div>
<div class="kv"><span class="k">power, 1 − β</span><span class="v">the probability of rejecting H<sub>0</sub> when it is false; grows with n and |δ|.</span></div>
<div class="kv"><span class="k">fail to reject H<sub>0</sub></span><span class="v">not enough evidence; it does NOT mean H<sub>0</sub> is true.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Every Chapter 8 problem goes through seven steps: parameter, H<sub>0</sub>, H<sub>1</sub>, α, test statistic, rejection rule, substitute and conclude in words.</li>
<li>Three statistics: z<sub>0</sub> = (x̄ − μ<sub>0</sub>)/(σ/√n), t<sub>0</sub> = (x̄ − μ<sub>0</sub>)/(s/√n) with ν = n − 1, and the proportion z<sub>0</sub> with p<sub>0</sub> in the denominator; choose by "σ given, only s given, or a proportion".</li>
<li>H<sub>1</sub> decides the tail: &gt; right, &lt; left, ≠ two-sided (critical value uses α/2, P is doubled); reject when the statistic passes the critical value or when P ≤ α — the two ways always agree.</li>
<li>α is the false-alarm probability, β the miss probability, power = 1 − β; a larger n lowers β; running k tests accumulates false alarms: 1 − (1 − α)<sup>k</sup>.</li>
<li>"Fail to reject" is not "accept H<sub>0</sub>", and a P-value is not the probability that H<sub>0</sub> is true; using z instead of t at small n pushes false alarms well above 0.05 (more than double at n = 5, about 1.6× at n = 10).</li>
<li>Project milestone 7: count false alarms and power on your own dataset; skewed data with small samples make the true α higher than 0.05.</li>
</ul>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Python statistics — official documentation</span><span class="lc-sub">NormalDist, mean, stdev: the functions used to run tests in this lesson.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/P-value" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">P-value — Wikipedia</span><span class="lc-sub">The definition of the P-value and common misunderstandings (English, to get used to exam vocabulary).</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Type_I_and_type_II_errors" target="_blank" rel="noopener">
  <span class="lc-ico">⚖️</span>
  <span class="lc-body"><span class="lc-title">Type I and type II errors — Wikipedia</span><span class="lc-sub">The 2×2 table of the two kinds of error with many examples.</span></span>
</a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-4-luc-co-mau">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Statistics &amp; Data Science — lesson 5.4: power and sample size</span><span class="lc-sub">To go deeper: computing power and choosing n before collecting data.</span></span>
</a>
<a class="link-card" href="/exam?course=MAS291">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">MAS291 exam room</span><span class="lc-sub">Practise real PT/FE papers; pick the hypothesis-testing questions.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 8 · Bài 8.6 · 🧪 Bài tập + 🛠 Mốc dự án 7 · Montgomery mục 9.1, 9.2, 9.3, 9.5 — FLM buổi 41–46</span>
<h2>Tám bài tập ghép cả chương kiểm định giả thuyết lại — và mốc dự án 7: kiểm định trên chính bộ dữ liệu của bạn, đếm sai lầm loại I và lực</h2>
<p class="lead">Bốn bài trước cho bạn bốn công cụ: logic của kiểm định và hai loại sai lầm (bài 8.2), kiểm định z khi <strong>biết σ</strong> (bài 8.3), kiểm định t khi <strong>chưa biết σ</strong> (bài 8.4) và kiểm định <strong>tỷ lệ</strong> (bài 8.5). Bài này bắt bạn dùng CẢ BỐN cùng lúc như một đề thật: tám bài tập tăng dần độ khó (có một đề tiếng Anh dài), bảng chấm điểm, lời giải từng bước kèm Python chạy thật — rồi Mốc dự án 7: chính bạn kiểm định trên bộ dữ liệu Computer Project và <em>đếm</em> xem một kiểm định mức α = 0.05 có thật sự "báo động giả" 5% không, và nó phát hiện được độ lệch thật tới đâu.</p>

<h3>0. Cách làm một bài chương 8 — bảy bước, không bỏ bước nào</h3>
<p>Montgomery gọi đây là quy trình chuẩn của kiểm định (mục 9.1). Gần như mọi sai sót ở chương này đến từ việc nhảy vào tính z hay t mà chưa trả lời: <em>đang kiểm định tham số nào? H<sub>1</sub> một phía hay hai phía? đề cho σ hay chỉ cho s?</em> Hãy tập viết đủ bảy bước ra giấy.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tham số nào?</span><span class="lz-d">Trung bình μ (đề nói "mean", "average") hay tỷ lệ p (đề nói "proportion", "fraction", "percentage")?</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Viết H<sub>0</sub></span><span class="lz-d">Luôn có dấu "=": H<sub>0</sub>: μ = μ<sub>0</sub> (hoặc p = p<sub>0</sub>). Con số μ<sub>0</sub> lấy từ đề.</span></div><div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Viết H<sub>1</sub></span><span class="lz-d">Điều đề muốn "chứng minh": "greater than / exceeds" → &gt;; "less than / fewer" → &lt;; "differs / changed" → ≠.</span></div><div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Mức ý nghĩa α</span><span class="lz-d">Đề cho (thường 0.05 hoặc 0.01). Hai phía thì mỗi đuôi α/2.</span></div><div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Thống kê kiểm định</span><span class="lz-d">z<sub>0</sub> khi biết σ; t<sub>0</sub> khi chỉ có s (ν = n − 1); z<sub>0</sub> tỷ lệ với p<sub>0</sub> ở mẫu số.</span></div><div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Luật bác bỏ</span><span class="lz-d">So với giá trị tới hạn, hoặc tính P-value rồi so với α. Hai cách luôn cùng kết luận.</span></div><div class="lz-step"><span class="lz-k">Bước 7</span><span class="lz-t">Thay số và kết luận</span><span class="lz-d">Viết "bác bỏ H<sub>0</sub>" hay "không bác bỏ H<sub>0</sub>", rồi dịch ra lời về bài toán thật. Không viết "chấp nhận H<sub>0</sub>".</span></div></div>

<h3>Từ khoá tiếng Anh trong đề — gặp là biết dạng bài</h3>
<table><thead><tr><th>Cụm trong đề (English)</th><th>Nghĩa tiếng Việt</th><th>Báo hiệu điều gì</th></tr></thead><tbody>
<tr><td>null hypothesis H<sub>0</sub> / alternative hypothesis H<sub>1</sub></td><td>giả thuyết không / giả thuyết đối</td><td>H<sub>0</sub> có dấu "="; H<sub>1</sub> là điều muốn tìm bằng chứng</td></tr>
<tr><td>claims that … at least / at most / does not exceed</td><td>tuyên bố rằng … ít nhất / nhiều nhất / không vượt</td><td>"at least" → thường H<sub>1</sub> là &lt; (muốn bắt bẻ), "does not exceed" → H<sub>1</sub> là &gt;</td></tr>
<tr><td>differs from / has changed / not equal</td><td>khác / đã thay đổi</td><td>H<sub>1</sub>: ≠, hai phía, dùng α/2</td></tr>
<tr><td>significance level α = 0.05, "at the 5% level"</td><td>mức ý nghĩa 5%</td><td>α là xác suất sai lầm loại I tối đa ta chấp nhận</td></tr>
<tr><td>test statistic</td><td>thống kê kiểm định</td><td>z<sub>0</sub> hoặc t<sub>0</sub> tính từ mẫu</td></tr>
<tr><td>critical value / rejection region</td><td>giá trị tới hạn / miền bác bỏ</td><td>so z<sub>0</sub> hay t<sub>0</sub> với z<sub>α</sub>, z<sub>α/2</sub>, t<sub>α,ν</sub></td></tr>
<tr><td>P-value</td><td>giá trị P (mức ý nghĩa quan sát)</td><td>bác bỏ H<sub>0</sub> khi P-value ≤ α</td></tr>
<tr><td>reject H<sub>0</sub> / fail to reject H<sub>0</sub></td><td>bác bỏ / không bác bỏ H<sub>0</sub></td><td>hai đáp án duy nhất; "accept H<sub>0</sub>" là cách nói sai</td></tr>
<tr><td>Type I error / Type II error</td><td>sai lầm loại I / loại II</td><td>bác bỏ H<sub>0</sub> đúng (xác suất α) / không bác bỏ H<sub>0</sub> sai (xác suất β)</td></tr>
<tr><td>power of the test</td><td>lực của kiểm định</td><td>1 − β: xác suất phát hiện đúng khi H<sub>0</sub> sai</td></tr>
<tr><td>is there evidence that / is it reasonable to conclude / can we reject</td><td>có bằng chứng không / có hợp lý để kết luận / có bác bỏ được không</td><td>đề đang hỏi kết quả của một kiểm định</td></tr>
</tbody></table>

<h3>Cây chọn: đề cho gì thì làm gì</h3>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Dữ liệu là đếm "có/không" (tỷ lệ)?</div><div class="lz-nsub">Có → kiểm định tỷ lệ: z<sub>0</sub> = (x − np<sub>0</sub>) / √(np<sub>0</sub>(1 − p<sub>0</sub>)), điều kiện np<sub>0</sub> và n(1 − p<sub>0</sub>) cùng ≥ 5 (bài 8.5). Không → sang 2.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Đề cho σ (đã biết) hay chỉ cho s?</div><div class="lz-nsub">σ đã biết → z<sub>0</sub> (bài 8.3). Chỉ có s → t<sub>0</sub> với ν = n − 1 (bài 8.4).</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">H<sub>1</sub> là &gt;, &lt; hay ≠?</div><div class="lz-nsub">&gt; : miền bác bỏ bên phải, P = đuôi phải. &lt; : bên trái. ≠ : hai phía, giá trị tới hạn dùng α/2 và P nhân 2.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Hỏi gì: quyết định, P-value, β hay cỡ mẫu?</div><div class="lz-nsub">Quyết định → bảy bước. P-value → đuôi tương ứng. β và cỡ mẫu → công thức ở bài 8.2 và 8.3 (chỉ cho kiểm định z).</div></div></div></div>

<h3>Bảng công thức cả chương — mỗi công thức kèm điều kiện dùng</h3>
<p>Phần này ứng với Montgomery mục 9.1, 9.2, 9.3, 9.5 — FLM buổi 41–46. Ký hiệu đọc thành lời: <strong>x̄</strong> đọc "x gạch", trung bình mẫu; <strong>μ<sub>0</sub></strong> đọc "mu không", giá trị mà H<sub>0</sub> khẳng định; <strong>p̂</strong> đọc "p mũ", tỷ lệ mẫu; <strong>Φ(z)</strong> đọc "phi của z", diện tích bên TRÁI z của phân phối chuẩn tắc; <strong>√</strong> là căn bậc hai; <strong>|z|</strong> là giá trị tuyệt đối (bỏ dấu âm); <strong>ν</strong> đọc "nu", bậc tự do.</p>
<div class="formula"><span class="lbl">Thống kê kiểm định cho trung bình (hai trường hợp)</span>σ đã biết: z<sub>0</sub> = (x̄ − μ<sub>0</sub>) / (σ / √n)<br>σ chưa biết: t<sub>0</sub> = (x̄ − μ<sub>0</sub>) / (s / √n), ν = n − 1</div>
<div class="formula"><span class="lbl">Thống kê kiểm định cho tỷ lệ (mẫu lớn)</span>z<sub>0</sub> = (x − n·p<sub>0</sub>) / √( n·p<sub>0</sub>·(1 − p<sub>0</sub>) ) = (p̂ − p<sub>0</sub>) / √( p<sub>0</sub>(1 − p<sub>0</sub>) / n )</div>
<div class="formula"><span class="lbl">Luật bác bỏ H<sub>0</sub> ở mức α (với t thì thay z bằng t và z<sub>α</sub> bằng t<sub>α,n−1</sub>)</span>H<sub>1</sub>: μ &gt; μ<sub>0</sub>: bác bỏ khi z<sub>0</sub> &gt; z<sub>α</sub><br>H<sub>1</sub>: μ &lt; μ<sub>0</sub>: bác bỏ khi z<sub>0</sub> &lt; −z<sub>α</sub><br>H<sub>1</sub>: μ ≠ μ<sub>0</sub>: bác bỏ khi |z<sub>0</sub>| &gt; z<sub>α/2</sub></div>
<div class="formula"><span class="lbl">P-value (bác bỏ H<sub>0</sub> khi P ≤ α)</span>phía phải: P = 1 − Φ(z<sub>0</sub>) &nbsp;|&nbsp; phía trái: P = Φ(z<sub>0</sub>) &nbsp;|&nbsp; hai phía: P = 2 · [1 − Φ(|z<sub>0</sub>|)]<br>với t: dùng hàm phân phối t với ν = n − 1 thay cho Φ (Python: <code>t_cdf</code> trong tk.py)</div>
<div class="formula"><span class="lbl">Sai lầm loại II β (kiểm định z, μ thật = μ<sub>0</sub> + δ) và cỡ mẫu</span>phía phải: β = Φ( z<sub>α</sub> − δ√n/σ ) &nbsp;|&nbsp; phía trái: β = 1 − Φ( −z<sub>α</sub> − δ√n/σ )<br>cỡ mẫu một phía: n = ( z<sub>α</sub> + z<sub>β</sub> )² · σ² / δ², làm tròn LÊN</div>
<div class="kv-grid">
<div class="kv"><span class="k">σ / √n và s / √n</span><span class="v">sai số chuẩn của x̄ (bài 6.3). Là "một bước chân"; z<sub>0</sub> và t<sub>0</sub> đếm xem x̄ cách μ<sub>0</sub> mấy bước.</span></div>
<div class="kv"><span class="k">p<sub>0</sub> ở mẫu số</span><span class="v">kiểm định giả sử H<sub>0</sub> đúng nên dùng p<sub>0</sub>, KHÔNG dùng p̂ (khác khoảng tin cậy dùng p̂).</span></div>
<div class="kv"><span class="k">δ = μ − μ<sub>0</sub></span><span class="v">độ lệch thật mà ta muốn phát hiện; lực 1 − β tăng khi |δ| lớn, n lớn, α lớn.</span></div>
<div class="kv"><span class="k">Điều kiện</span><span class="v">Trung bình: tổng thể chuẩn, hoặc n lớn nhờ CLT. Tỷ lệ: np<sub>0</sub> ≥ 5 và n(1 − p<sub>0</sub>) ≥ 5. β và cỡ mẫu ở trên chỉ dùng cho z (σ đã biết).</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "không bác bỏ" KHÔNG phải "chấp nhận H<sub>0</sub>", và "bác bỏ" không phải "H<sub>1</sub> đúng chắc chắn".</strong> Kiểm định chỉ nói dữ liệu có đủ mạnh để nghi ngờ H<sub>0</sub> hay chưa. Mẫu nhỏ, độ lệch nhỏ thì thường "không bác bỏ" dù H<sub>0</sub> sai (sai lầm loại II). Ở Mốc dự án 7 bạn sẽ chính mắt thấy điều đó. Viết kết luận đúng: "chưa đủ bằng chứng để bác bỏ H<sub>0</sub> ở mức α", không phải "H<sub>0</sub> đúng".</p></div>

<h3>1. Bản đồ: bài tập nào luyện mục nào</h3>
<table><thead><tr><th>Bài</th><th>Chủ đề</th><th>Mục Montgomery</th><th>Xem lại bài</th></tr></thead><tbody>
<tr><td>1</td><td>Đọc câu chữ → H<sub>0</sub>, H<sub>1</sub>, một hay hai phía, miền bác bỏ</td><td>9.1</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-2-nen-kiem-dinh">8.2</a></td></tr>
<tr><td>2</td><td>Kiểm định z một phía: giá trị tới hạn và P-value</td><td>9.2</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-3-kiem-dinh-z">8.3</a></td></tr>
<tr><td>3</td><td>Sai lầm loại II β, lực và cỡ mẫu</td><td>9.1, 9.2</td><td>8.2 và 8.3</td></tr>
<tr><td>4</td><td>Kiểm định t hai phía từ dữ liệu thô; P-value theo khoảng</td><td>9.3</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-4-kiem-dinh-t">8.4</a></td></tr>
<tr><td>5</td><td>z hay t: dùng nhầm z khi n nhỏ làm đổi kết luận</td><td>9.3</td><td>8.4</td></tr>
<tr><td>6</td><td>Kiểm định tỷ lệ; bẫy p̂ ở mẫu số; so với khoảng tin cậy</td><td>9.5</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-5-kiem-dinh-ty-le">8.5</a></td></tr>
<tr><td>7</td><td>Khái niệm có số: báo động giả khi chạy nhiều kiểm định, đọc P-value, khoảng ↔ kiểm định</td><td>9.1, 9.2</td><td>8.2, 8.3</td></tr>
<tr><td>8</td><td>Đề tiếng Anh dài tổng hợp (t, tỷ lệ, β, cỡ mẫu, diễn giải)</td><td>9.1, 9.3, 9.5</td><td>8.2, 8.4, 8.5</td></tr>
</tbody></table>
<p>Bạn cũng có thể xem lại <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-kiem-dinh-gia-thuyet">bài 8.1 cũ</a> (quy trình đầy đủ) khi cần một bản tóm tắt nhanh.</p>

<h3>2. Mã khởi đầu: bộ đồ nghề dùng cho mọi bài</h3>
<p>Lưu tệp <code>tk.py</code> (thư viện thống kê chuẩn do khoá cung cấp) cùng thư mục với chương trình dưới, đặt tên <code>boDoNghe.py</code>, chạy <code>python3 boDoNghe.py</code> (Mac) hoặc <code>py boDoNghe.py</code> (Windows). Mỗi bước của kiểm định là một hàm: <code>z0_mean</code>, <code>t0_mean</code>, <code>z0_prop</code> tính thống kê; <code>p_z</code> và <code>p_t</code> tính P-value theo ba loại phía; <code>zc</code> và <code>tc</code> trả giá trị tới hạn làm tròn 3 chữ số như bảng tra. Ba dòng cuối thử hàm trên ba số liệu mẫu để bạn thấy hàm chạy đúng trước khi dùng.</p>
<pre><code class="language-python">import math
from tk import *

# Bộ đồ nghề chương 8: mỗi bước của kiểm định là một hàm.
def zc(a):
    return round(z_ppf(1 - a), 3)        # z_a: diện tích a ở đuôi PHẢI

def tc(a, nu):
    return round(t_ppf(1 - a, nu), 3)    # t_{a,nu}

def z0_mean(xbar, mu0, sigma, n):        # σ đã biết
    return (xbar - mu0) / (sigma / math.sqrt(n))

def t0_mean(xbar, mu0, s, n):            # σ chưa biết
    return (xbar - mu0) / (s / math.sqrt(n))

def z0_prop(x, n, p0):                   # tỷ lệ: mẫu số dùng p0
    return (x - n * p0) / math.sqrt(n * p0 * (1 - p0))

def p_z(z0, side):                       # side: 'right', 'left', 'two'
    if side == 'right':
        return 1 - z_cdf(z0)
    if side == 'left':
        return z_cdf(z0)
    return 2 * (1 - z_cdf(abs(z0)))

def p_t(t0, nu, side):
    if side == 'right':
        return 1 - t_cdf(t0, nu)
    if side == 'left':
        return t_cdf(t0, nu)
    return 2 * (1 - t_cdf(abs(t0), nu))

print("Giá trị tới hạn (làm tròn 3 chữ số):")
print("z_0.05 =", zc(0.05), " z_0.025 =", zc(0.025), " z_0.01 =", zc(0.01), " z_0.005 =", zc(0.005))
print("t_0.05,8 =", tc(0.05, 8), " t_0.025,9 =", tc(0.025, 9), " t_0.05,15 =", tc(0.05, 15))
print("--- thử ba hàm trên ba số liệu mẫu ---")
z0 = z0_mean(48.0, 50, 6, 36)
print("z0 =", round(z0, 4), " P (trái) =", round(p_z(z0, 'left'), 4))
t0 = t0_mean(105, 100, 12, 16)
print("t0 =", round(t0, 4), " P (hai phía) =", round(p_t(t0, 15, 'two'), 4))
z0 = z0_prop(30, 400, 0.05)
print("z0 =", round(z0, 4), " P (phải) =", round(p_z(z0, 'right'), 4))</code></pre>
<div class="out">Giá trị tới hạn (làm tròn 3 chữ số):
z_0.05 = 1.645  z_0.025 = 1.96  z_0.01 = 2.326  z_0.005 = 2.576
t_0.05,8 = 1.86  t_0.025,9 = 2.262  t_0.05,15 = 1.753
--- thử ba hàm trên ba số liệu mẫu ---
z0 = -2.0  P (trái) = 0.0228
t0 = 1.6667  P (hai phía) = 0.1163
z0 = 2.2942  P (phải) = 0.0109</div>
<p>Đọc ba dòng cuối: ở dòng thứ nhất z<sub>0</sub> = −2.0 cho P (trái) = 0.0228, nhỏ hơn 0.05 nên sẽ bác bỏ; ở dòng thứ hai n = 16 (ν = 15), t<sub>0</sub> = 1.6667 cho P hai phía 0.1163, lớn hơn 0.05 nên chưa bác bỏ. Cùng một mức ý nghĩa nhưng hai kết luận trái ngược nhau — việc của bạn trong cả bài này là viết ra lý do bằng lời, không chỉ bấm máy.</p>

<h3>3. Tám bài tập</h3>
<p>Tự làm trên giấy trước, rồi mới chạy Python. Mỗi bài ghi mục giáo trình và bài cần xem lại. Dùng giá trị tới hạn đề cho hoặc trong bảng ở đầu bài (z<sub>0.05</sub> = 1.645, z<sub>0.025</sub> = 1.96, z<sub>0.01</sub> = 2.326).</p>

<h3>Bài 1 — Đọc câu chữ thành giả thuyết (Montgomery 9.1 · xem bài 8.2)</h3>
<p>Với mỗi câu dưới đây, hãy viết H<sub>0</sub> và H<sub>1</sub> theo ký hiệu, nói đây là kiểm định một phía (phải/trái) hay hai phía, và viết luật bác bỏ ở α = 0.05 dùng thống kê z.</p>
<ol type="a"><li>Một công ty lắp pin mặt trời quảng cáo rằng điện năng tăng <em>ít nhất</em> 20 kWh mỗi ngày (μ = mức tăng trung bình thật).</li><li>Một hãng ngũ cốc tuyên bố hàm lượng chất béo bão hoà trung bình <em>không vượt quá</em> 1.6 g.</li><li>Đội backend nghi thời gian phản hồi trung bình đã <em>khác</em> mức 65 ms của tháng trước.</li><li>Nhóm QA muốn chứng minh tỷ lệ lỗi <em>thấp hơn</em> 0.03.</li><li>Một đại lý tuyên bố tỷ lệ nhà ba phòng ngủ <em>vượt</em> 0.65.</li><li>Giải thích bằng một câu vì sao H<sub>0</sub> luôn chứa dấu "=".</li></ol>

<h3>Bài 2 — Kiểm định z một phía: tới hạn và P-value (Montgomery 9.2 · xem bài 8.3)</h3>
<p>Thời gian build trung bình của một pipeline CI từ nhiều tháng là <strong>120 giây</strong>, với độ lệch chuẩn đã biết <strong>σ = 18 giây</strong> (số ví dụ). Sau khi bật bộ nhớ đệm (cache), đo <strong>n = 36</strong> lần build được <strong>x̄ = 113.4 giây</strong>. Có bằng chứng rằng cache làm giảm thời gian build trung bình không (α = 0.05)?</p>
<ol><li>Viết H<sub>0</sub>, H<sub>1</sub> và tính z<sub>0</sub>.</li><li>Kết luận bằng giá trị tới hạn.</li><li>Tính P-value và kết luận bằng P-value. Hai cách có cùng kết luận không?</li><li>Nếu nhóm kiểm định HAI phía thì P-value là bao nhiêu? Khoảng tin cậy 95% hai phía có chứa 120 không?</li></ol>

<h3>Bài 3 — Sai lầm loại II β và cỡ mẫu (Montgomery 9.1, 9.2 · xem bài 8.2, 8.3)</h3>
<p>Dùng đúng bối cảnh Bài 2 (H<sub>1</sub>: μ &lt; 120, σ = 18, n = 36, α = 0.05). Giả sử cache THỰC SỰ đưa trung bình xuống μ = 114 giây.</p>
<ol><li>Tính β: xác suất kiểm định bỏ sót hiệu quả này. Lực của kiểm định là bao nhiêu?</li><li>Muốn β = 0.05 tại μ = 114 thì cần n tối thiểu bao nhiêu (z<sub>0.05</sub> = 1.645 cho cả z<sub>α</sub> và z<sub>β</sub>)?</li><li>Giải thích bằng lời vì sao tăng n làm β giảm mà không cần đổi α.</li></ol>

<h3>Bài 4 — Kiểm định t hai phía từ dữ liệu thô (Montgomery 9.3 · xem bài 8.4)</h3>
<p>Đội frontend của một web nhỏ (số ví dụ) cam kết "thời gian tải trang trung bình là <strong>2.0 giây</strong>". Đo 10 lần tải ngẫu nhiên (giây): 2.35, 1.92, 2.38, 2.05, 2.51, 1.88, 2.30, 2.43, 1.97, 2.21. Giả sử thời gian tải có phân phối chuẩn, σ chưa biết. Kiểm tra xem trung bình thật có KHÁC 2.0 không ở α = 0.05.</p>
<ol><li>Tính x̄ và s (chia n − 1).</li><li>Viết H<sub>0</sub>, H<sub>1</sub>, tính t<sub>0</sub> và so với t<sub>0.025,9</sub> = 2.262.</li><li>Dùng thêm t<sub>0.01,9</sub> = 2.821 để chặn P-value giữa hai số (đọc kiểu bảng t), rồi tính P-value chính xác bằng Python.</li><li>Kết luận ở α = 0.05 và ở α = 0.01. Vì sao hai mức cho hai kết luận khác nhau?</li></ol>

<h3>Bài 5 — z hay t? (Montgomery 9.3 · xem bài 8.4)</h3>
<p>Một nhóm kiểm thử đo <strong>n = 9</strong> lần thời gian xử lý của một hàm (ms), được <strong>x̄ = 52.9</strong> và <strong>s = 4.8</strong>. Hợp đồng nói trung bình là 50 ms; nhóm nghi nó <em>lớn hơn</em>. Giả sử tổng thể chuẩn. Kiểm định ở α = 0.05.</p>
<ol><li>Viết giả thuyết, tính t<sub>0</sub>, so với t<sub>0.05,8</sub> = 1.860, kết luận.</li><li>Một bạn dùng z<sub>0.05</sub> = 1.645 và bác bỏ H<sub>0</sub>. Bạn ấy sai ở đâu, và P-value đúng so với P-value "z" là bao nhiêu?</li><li>Nếu n = 100 và cùng t<sub>0</sub> thì dùng z có còn sai nhiều không? Vì sao?</li></ol>

<h3>Bài 6 — Kiểm định tỷ lệ (Montgomery 9.5 · xem bài 8.5)</h3>
<p>Một dịch vụ tuyên bố tỷ lệ giao dịch lỗi là <strong>0.04</strong>. Kiểm tra ngẫu nhiên <strong>500</strong> giao dịch thì có <strong>29</strong> giao dịch lỗi (số ví dụ). Có bằng chứng tỷ lệ lỗi thật <em>lớn hơn</em> 0.04 không (α = 0.05)?</p>
<ol><li>Viết giả thuyết, kiểm điều kiện mẫu lớn, tính z<sub>0</sub> theo công thức x (đếm) và kiểm lại bằng p̂.</li><li>Tính P-value; kết luận ở α = 0.05 và ở α = 0.01.</li><li>Một bạn tính z<sub>0</sub> với p̂(1 − p̂) ở mẫu số. Hỏi z<sub>0</sub> và P-value của bạn ấy là bao nhiêu và vì sao sai?</li><li>Khoảng tin cậy 95% hai phía cho p có chứa 0.04 không? Có mâu thuẫn với kết luận câu 2 không?</li></ol>

<h3>Bài 7 — Khái niệm có số: báo động giả, P-value, khoảng ↔ kiểm định (Montgomery 9.1, 9.2 · xem bài 8.2, 8.3)</h3>
<ol type="a"><li>Một đội chạy 20 kiểm định ĐỘC LẬP trên 20 chỉ số, mỗi cái ở α = 0.05, và trong thực tế mọi H<sub>0</sub> đều đúng. Tính số báo động giả kỳ vọng và xác suất có ÍT NHẤT một báo động giả.</li><li>(Mở rộng, ngoài giáo trình) Nếu mỗi kiểm định dùng α/20 thay vì α thì xác suất có ít nhất một báo động giả còn bao nhiêu?</li><li>Một kiểm định cho P-value = 0.03. Kết luận ở α = 0.10, 0.05, 0.01?</li><li>Khoảng tin cậy 95% hai phía cho μ là (47.2; 52.8). Với kiểm định hai phía ở α = 0.05, H<sub>0</sub>: μ = 50, μ = 55, μ = 47 lần lượt bị bác bỏ hay không?</li><li>Đúng hay sai: "P-value = 0.03 nghĩa là xác suất H<sub>0</sub> đúng là 3%".</li></ol>

<h3>Bài 8 — Đề tiếng Anh dài, tổng hợp (Montgomery 9.1, 9.3, 9.5 · xem bài 8.2, 8.4, 8.5)</h3>
<p>Đọc đề (bản gốc bằng tiếng Anh, giống đề thi); bảng từ vựng ngay dưới đề.</p>
<blockquote><p>An e-commerce start-up claims that the mean response time of its checkout API is at most 250 ms. After a new release, the engineers suspect that it has become slower. A random sample of <strong>16</strong> requests gave a sample mean of <strong>268 ms</strong> and a sample standard deviation of <strong>40 ms</strong>. Assume response times are normally distributed. Separately, historical data show that 5% of requests fail; in a random sample of <strong>400</strong> requests after the release, <strong>26</strong> failed. (All numbers are made up for this exercise.)<br>(a) State the hypotheses and test, at the 5% significance level, whether the mean response time has increased. Let t<sub>0.05,15</sub> = 1.753 and t<sub>0.025,15</sub> = 2.131. Give the P-value as an interval from the table, then exactly.<br>(b) Test whether the failure proportion has increased. Let z<sub>0.05</sub> = 1.645. Find the P-value and state the conclusion.<br>(c) Now assume σ = 40 ms is known, so a z-test with n = 16 and α = 0.05 is used for the mean. Find the probability of a Type II error if the true mean is 270 ms, and the power of the test.<br>(d) Under the same assumptions as (c), how many requests are needed so that the Type II error at μ = 270 is at most 0.10? Let z<sub>0.05</sub> = 1.645 and z<sub>0.10</sub> = 1.28.<br>(e) The manager says: "The P-value in (a) is 0.046, so there is a 4.6% chance that the mean is still 250 ms." Is this correct? Explain in one sentence.</p></blockquote>
<div class="kv-grid">
<div class="kv"><span class="k">at most 250 ms (nhiều nhất 250 ms)</span><span class="v">tuyên bố μ ≤ 250; kiểm định đặt H<sub>0</sub>: μ = 250, H<sub>1</sub>: μ &gt; 250 vì kỹ sư nghi "chậm hơn".</span></div>
<div class="kv"><span class="k">has become slower / increased (đã chậm đi / đã tăng)</span><span class="v">từ khoá một phía phải (&gt;).</span></div>
<div class="kv"><span class="k">Type II error (sai lầm loại II)</span><span class="v">không bác bỏ H<sub>0</sub> trong khi μ thật là 270: xác suất β.</span></div>
<div class="kv"><span class="k">at most 0.10 (không quá 0.10)</span><span class="v">β ≤ 0.10, tức lực ≥ 0.90.</span></div>
<div class="kv"><span class="k">release (bản phát hành)</span><span class="v">đợt đưa phiên bản mới lên môi trường thật.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đề vừa cho s vừa nói "assume σ = 40 is known" ở phần khác.</strong> Mỗi phần câu hỏi có điều kiện riêng. Ở (a) chỉ có s nên dùng t với ν = 15; ở (c) và (d) đề nói rõ coi σ đã biết nên dùng công thức z cho β và cỡ mẫu. Đừng "mang" giả thiết của phần này sang phần khác.</p></div>

<h3>Gợi ý — ba bậc, thử trước rồi mới mở</h3>
<p>Tự làm trước. Kẹt mới đọc bậc 1, rồi 2, rồi 3 (bậc 3 gần lời giải).</p>
<table><thead><tr><th>Bài</th><th>Bậc 1 — hướng nghĩ</th><th>Bậc 2 — công cụ</th><th>Bậc 3 — gần lời giải</th></tr></thead><tbody>
<tr><td>1</td><td>H<sub>0</sub> là "không có gì thay đổi"; H<sub>1</sub> là điều muốn chứng minh</td><td>"ít nhất 20" bị bắt bẻ bằng &lt; 20; "không vượt" bị bắt bẻ bằng &gt;</td><td>(a) μ &lt; 20, trái; (b) μ &gt; 1.6, phải; (c) ≠, hai phía; (d) p &lt; 0.03; (e) p &gt; 0.65</td></tr>
<tr><td>2</td><td>σ đã biết nên dùng z; H<sub>1</sub> là "giảm" nên bên trái</td><td>z<sub>0</sub> = (x̄ − μ<sub>0</sub>)/(σ/√n); P trái = Φ(z<sub>0</sub>)</td><td>σ/√n = 18/6 = 3; z<sub>0</sub> = −6.6/3</td></tr>
<tr><td>3</td><td>β là xác suất x̄ rơi vào vùng "không bác bỏ" khi μ thật = 114</td><td>β = 1 − Φ(−z<sub>α</sub> − δ√n/σ) cho phía trái; n = (z<sub>α</sub> + z<sub>β</sub>)²σ²/δ²</td><td>δ = −6; δ√n/σ = −2; (1.645 + 1.645)² × 324 / 36</td></tr>
<tr><td>4</td><td>Dữ liệu thô: tính x̄, s trước; σ chưa biết nên t, ν = 9</td><td>t<sub>0</sub> = (x̄ − 2.0)/(s/√n); hai phía nên P = 2 × đuôi</td><td>x̄ = 2.2; s ≈ 0.2286; s/√n ≈ 0.0723</td></tr>
<tr><td>5</td><td>n = 9 nhỏ, chỉ có s: phải dùng t, không phải z</td><td>t<sub>0</sub> = (x̄ − 50)/(s/√n); so với t<sub>0.05,8</sub> chứ không phải z<sub>0.05</sub></td><td>s/√n = 4.8/3 = 1.6; t<sub>0</sub> = 2.9/1.6</td></tr>
<tr><td>6</td><td>Tỷ lệ: kiểm điều kiện np<sub>0</sub> trước; mẫu số dùng p<sub>0</sub></td><td>z<sub>0</sub> = (x − np<sub>0</sub>)/√(np<sub>0</sub>(1 − p<sub>0</sub>)); P phải = 1 − Φ(z<sub>0</sub>)</td><td>np<sub>0</sub> = 20; √(500 × 0.04 × 0.96) = √19.2 ≈ 4.382</td></tr>
<tr><td>7</td><td>Mỗi kiểm định độc lập: xác suất "không báo động giả" là 0.95</td><td>P(ít nhất 1) = 1 − (1 − α)<sup>k</sup>; khoảng chứa μ<sub>0</sub> ⇔ không bác bỏ</td><td>1 − 0.95<sup>20</sup>; 50 ở trong, 55 và 47 ở ngoài khoảng</td></tr>
<tr><td>8</td><td>Làm từng câu a–e, ghi rõ t hay z, phía nào</td><td>(a) t, ν = 15, phải; (b) z tỷ lệ; (c), (d) công thức β phía phải</td><td>(a) s/√n = 10, t<sub>0</sub> = 18/10; (b) np<sub>0</sub> = 20, x = 26; (c) δ√n/σ = 20 × 4 / 40</td></tr>
</tbody></table>

<h3>4. Chấm điểm: phần làm ở nhà + phần trình bày trên lớp (tổng 10 điểm)</h3>
<p>Theo syllabus, phần làm ở nhà không quá 50% điểm và phần trên lớp tối thiểu 50% điểm. Bảng dưới là cách tự chấm mẫu cho bài tập chương 8.</p>
<table><thead><tr><th>Tiêu chí</th><th>Chi tiết</th><th>Điểm</th></tr></thead><tbody>
<tr><td><strong>Ở nhà</strong> — đáp số 8 bài</td><td>mỗi bài 0.5 điểm: đúng H<sub>0</sub>/H<sub>1</sub> và loại phía, đúng thống kê và giá trị tới hạn/P-value, làm tròn như đề</td><td>4.0</td></tr>
<tr><td><strong>Ở nhà</strong> — trình bày và tự kiểm</td><td>đủ bảy bước; P-value nằm trong [0, 1]; hai cách (tới hạn, P-value) cùng kết luận; chạy Python khớp tay</td><td>1.0</td></tr>
<tr><td><strong>Trên lớp</strong> — giải một bài bốc thăm trên bảng</td><td>nêu dạng bài và từ khoá tiếng Anh (0.5), chọn đúng thống kê và phía (1.0), tính từng bước đúng (1.0)</td><td>2.5</td></tr>
<tr><td><strong>Trên lớp</strong> — kết luận bằng lời</td><td>nói "bác bỏ / không bác bỏ H<sub>0</sub> ở mức α" rồi dịch ra bài toán thật; không viết "chấp nhận H<sub>0</sub>", không nói "P-value là xác suất H<sub>0</sub> đúng"</td><td>1.0</td></tr>
<tr><td><strong>Trên lớp</strong> — trả lời hai câu hỏi thêm</td><td>vd "vì sao dùng t?", "tăng n thì β đổi thế nào?", "vì sao p<sub>0</sub> ở mẫu số?"</td><td>1.5</td></tr>
<tr><td>Tổng</td><td>Ở nhà 5.0 + Trên lớp 5.0 (Mốc dự án 7 tính riêng vào điểm Computer Project)</td><td><strong>10</strong></td></tr>
</tbody></table>

<h3>🛠 Mốc dự án 7 — "kiểm định báo động giả bao nhiêu, bắt được bao nhiêu?" trên bộ dữ liệu của bạn</h3>
<p>Mốc này áp vào đề tài Computer Project bạn đã đăng ký ở bài 0.3 và đã làm Mốc 1–6 (Mốc 6 ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-6-lab">bài 7.6</a>). Ở Mốc 6 bạn coi cả bộ dữ liệu là "tổng thể" để biết μ thật rồi đếm độ phủ của khoảng tin cậy. Mốc 7 dùng lại đúng mẹo đó cho kiểm định: vì ta biết μ thật, ta biết H<sub>0</sub> nào đúng, H<sub>0</sub> nào sai, nên đếm được hai con số mà đời thật không bao giờ thấy: tỉ lệ <strong>báo động giả</strong> (sai lầm loại I, phải xấp xỉ α khi H<sub>0</sub> đúng) và <strong>lực</strong> (tỉ lệ bác bỏ khi H<sub>0</sub> sai, phụ thuộc n và độ lệch). Đề tài mẫu bên dưới cố ý lệch phải, nên bạn sẽ thấy "α = 0.05" thật ra hơn 0.05 ở mẫu nhỏ.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Một mẫu, một kiểm định</span><span class="lz-d">Lấy n = 40, làm đủ bảy bước kiểm định t cho một "lời tuyên bố" về μ; sau đó đối chiếu với μ thật: kết luận của bạn đúng hay sai, và sai thì loại nào?</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đếm sai lầm loại I</span><span class="lz-d">Đặt μ<sub>0</sub> = μ thật (H<sub>0</sub> đúng), lặp M ≥ 1000 lần ở ít nhất ba cỡ n, đếm tỉ lệ bác bỏ ở α = 0.05.</span></div><div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đếm lực</span><span class="lz-d">Đặt μ<sub>0</sub> = μ thật trừ một độ lệch δ có ý nghĩa với đề tài; đếm tỉ lệ bác bỏ ở nhiều cỡ n; tìm n nhỏ nhất cho lực ≥ 0.8.</span></div><div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Kiểm định tỷ lệ</span><span class="lz-d">Chọn một ngưỡng và một p<sub>0</sub>, lấy mẫu n = 100, tính z<sub>0</sub> và P-value, so với p thật.</span></div><div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Kế hoạch cỡ mẫu và báo cáo</span><span class="lz-d">Dùng s hay σ để tính n cho lực 0.9; viết docs/milestone-7.md.</span></div></div>
<h3>✅ Yêu cầu bắt buộc</h3>
<ol>
<li>Giữ biến số X và "tổng thể" N ≥ 200 của các mốc trước; ghi μ thật và σ thật (<code>pstdev</code>).</li>
<li>Chọn một "lời tuyên bố" μ<sub>0</sub> (một benchmark có nghĩa với đề tài, gần μ thật nhưng KHÔNG bằng μ thật). Lấy MỘT mẫu n = 40 và làm đủ bảy bước kiểm định t hai phía ở α = 0.05 bằng tay (ghi t<sub>α/2,39</sub> hoặc dùng <code>tk.py</code>) rồi bằng Python: x̄, s, t<sub>0</sub>, giá trị tới hạn, P-value, kết luận. Đối chiếu với μ thật: kết luận đúng hay là sai lầm loại II?</li>
<li>Bảng sai lầm loại I: đặt μ<sub>0</sub> = μ thật, lặp M ≥ 1000 lần (lấy mẫu CÓ hoàn lại, <code>random.choices</code>, <code>random.seed</code> cố định), ít nhất ba cỡ n (một cỡ ≤ 10, một cỡ ≥ 40), ghi tỉ lệ bác bỏ ở α = 0.05. Tỉ lệ có gần 0.05 không? Nó đổi thế nào theo n và theo độ lệch của X?</li>
<li>Bảng lực: đặt μ<sub>0</sub> = μ thật − δ (δ bạn chọn, có đơn vị, ví dụ 0.2σ hoặc 1 đơn vị), ít nhất bốn cỡ n, ghi tỉ lệ bác bỏ. Chỉ ra n nhỏ nhất trong bảng cho lực ≥ 0.8.</li>
<li>Kiểm định tỷ lệ: chọn một ngưỡng có nghĩa (vd "chờ hơn 8 phút"), một p<sub>0</sub> do bạn đặt, lấy mẫu n = 100, kiểm điều kiện np<sub>0</sub> ≥ 5, tính z<sub>0</sub> và P-value hai phía, kết luận, rồi đối chiếu với tỷ lệ thật p.</li>
<li>Cỡ mẫu: dùng công thức n = (z<sub>α</sub> + z<sub>β</sub>)² σ² / δ² (một phía, α = 0.05, β = 0.10) với s của mẫu ở mục 2, rồi lại với σ thật; so hai con số và nói vì sao mẫu thử có thể đánh giá thiếu.</li>
<li>docs/milestone-7.md (1–2 trang): hai bảng ở mục 3 và 4, bảy bước ở mục 2, kết luận mục 5, cỡ mẫu mục 6, và MỘT đoạn trả lời "kiểm định của tôi có đáng tin không, cần n bao nhiêu để phát hiện độ lệch δ?", dùng đúng ngôn ngữ ("không bác bỏ H<sub>0</sub>", không viết "chấp nhận H<sub>0</sub>").</li>
</ol>
<h3>⭐ Mở rộng (tuỳ chọn)</h3>
<ul><li>Thêm cột sai lầm loại I của kiểm định z dùng s thay σ (sai) cạnh kiểm định t, ở n nhỏ.</li><li>Dùng P-value chính xác của nhị thức (xem mục Thử thách thêm) cho kiểm định tỷ lệ và so với kiểm định z.</li></ul>
<h3>🧭 Mốc này nghĩa là gì với từng đề tài gợi ý</h3>
<table><thead><tr><th>Đề tài</th><th>"Lời tuyên bố" về trung bình để kiểm định</th><th>Kiểm định tỷ lệ (gợi ý ngưỡng và p<sub>0</sub>)</th></tr></thead><tbody>
<tr><td>Thời gian phản hồi API</td><td>"trung bình là X ms" (benchmark của tuần trước); lệch phải mạnh nên xem sai lầm loại I ở n nhỏ</td><td>tỷ lệ request chậm hơn ngưỡng SLA so với tỷ lệ cam kết</td></tr>
<tr><td>Điểm thi một lớp</td><td>"điểm trung bình của lớp là 6.5"; dữ liệu thường gần chuẩn nên sai lầm loại I gần 0.05 ngay n nhỏ</td><td>tỷ lệ sinh viên đạt (điểm ≥ 5) so với tỷ lệ năm trước</td></tr>
<tr><td>Giá phòng trọ / giá vé</td><td>"giá trung bình là … nghìn đồng"; lệch phải</td><td>tỷ lệ tin đăng dưới một mức giá</td></tr>
<tr><td>Lượt xem video</td><td>"trung bình … lượt"; lệch cực mạnh: có thể cần n rất lớn để α thật gần 0.05</td><td>tỷ lệ video vượt một ngưỡng lượt xem</td></tr>
<tr><td>Điện ký túc xá</td><td>"mỗi phòng-tháng dùng … kWh"</td><td>tỷ lệ phòng vượt định mức</td></tr>
<tr><td>Thời gian chờ xe buýt</td><td>"chờ trung bình … phút"; gần dạng mũ</td><td>tỷ lệ lượt chờ quá 10 phút</td></tr>
<tr><td>Đề tài tự chọn</td><td>một biến định lượng, N ≥ 200, một lời tuyên bố μ<sub>0</sub></td><td>một biến đếm có/không tự định nghĩa và một p<sub>0</sub></td></tr>
</tbody></table>
<h3>▶️ Ví dụ chạy được — đề tài mẫu "Thời gian chờ ở căng-tin giờ cao điểm" (dữ liệu mô phỏng)</h3>
<p>X = thời gian chờ (phút) của 400 lượt mua ở một căng-tin giờ cao điểm; chương trình tự tạo dữ liệu lệch phải (đây là dữ liệu mô phỏng, với dữ liệu thật bạn không có bước này), coi cả 400 lượt là "tổng thể", rồi làm đúng năm bước ở trên. Output dán nguyên từ lần chạy thật.</p>
<pre><code class="language-python">import math
import random
from statistics import mean, pstdev, stdev
from tk import *

random.seed(8601)
# Dữ liệu MÔ PHỎNG: thời gian chờ (phút) của 400 lượt mua ở căng-tin giờ cao điểm (đề tài mẫu; coi 400 lượt là "tổng thể")
wait = [round(1 + random.lognormvariate(1.3, 0.6), 1) for _ in range(400)]
N = len(wait)
mu = mean(wait)
sigma = pstdev(wait)
print("Căng-tin (mô phỏng): N =", N, " μ thật =", round(mu, 3), " σ thật =", round(sigma, 3))
LONG = 8
p_true = sum(1 for v in wait if v &gt; LONG) / N
print("tỉ lệ lượt chờ &gt; 8 phút thật p =", round(p_true, 4))

def t_stat(sample, mu0):
    n = len(sample)
    return (mean(sample) - mu0) / (stdev(sample) / math.sqrt(n))

print("--- Bước 1: MỘT mẫu n = 40, kiểm định H0: μ = 5, H1: μ ≠ 5 (lời 'trung bình chờ 5 phút'), α = 0.05 ---")
one = random.sample(wait, 40)
t0 = t_stat(one, 5)
tc = t_ppf(0.975, 39)
P = 2 * (1 - t_cdf(abs(t0), 39))
print("x̄ =", round(mean(one), 3), " s =", round(stdev(one), 3), " t0 =", round(t0, 4))
print("t_0.025,39 =", round(tc, 3), " bác bỏ?", abs(t0) &gt; tc, " P-value =", round(P, 4))
print("sự thật (ta biết vì đây là bộ dữ liệu mô phỏng): μ =", round(mu, 3), "≠ 5, nên không bác bỏ ở đây là sai lầm loại II")
M = 2000
CRIT = {n: t_ppf(0.975, n - 1) for n in (10, 20, 40, 80, 160)}
print("(lấy mẫu CÓ hoàn lại để mô phỏng tổng thể rất lớn)")
print("--- Bước 2: H0 ĐÚNG (μ0 = μ thật): lặp", M, "lần, đếm tỉ lệ bác bỏ ở α = 0.05 (hai phía) ---")
print("  n | tỉ lệ bác bỏ | (lý thuyết 0.05)")
for n in (10, 20, 40, 80):
    rej = 0
    for _ in range(M):
        smp = random.choices(wait, k=n)
        if abs(t_stat(smp, mu)) &gt; CRIT[n]:
            rej += 1
    print(f"{n:3d} | {rej / M:12.4f} |")
print("--- Bước 3: H0 SAI (μ0 = μ thật - 1 phút): tỉ lệ bác bỏ chính là LỰC ---")
mu0 = mu - 1
print("  n | lực (tỉ lệ bác bỏ)")
for n in (10, 20, 40, 80, 160):
    rej = 0
    for _ in range(M):
        smp = random.choices(wait, k=n)
        if abs(t_stat(smp, mu0)) &gt; CRIT[n]:
            rej += 1
    print(f"{n:3d} | {rej / M:10.4f}")
print("--- Bước 4: kiểm định TỶ LỆ, n = 100, H0: p = 0.10, H1: p ≠ 0.10 ---")
samp = random.sample(wait, 100)
x = sum(1 for v in samp if v &gt; LONG)
z0 = (x - 100 * 0.10) / math.sqrt(100 * 0.10 * 0.90)
print("x =", x, " p̂ =", x / 100, " n·p0 =", 100 * 0.10, " z0 =", round(z0, 4), " P-value (hai phía) =", round(2 * (1 - z_cdf(abs(z0))), 4))
print("--- Bước 5: cần cỡ mẫu bao nhiêu để lực ≥ 0.90 khi lệch 1 phút? (coi σ ≈ s của mẫu 40, một phía α = 0.05) ---")
s_pilot = stdev(one)
n_need = (z_ppf(0.95) + z_ppf(0.90)) ** 2 * s_pilot ** 2 / 1 ** 2
print("s =", round(s_pilot, 3), " n ≈", round(n_need, 2), "-&gt; làm tròn lên", math.ceil(n_need))
n_true = (z_ppf(0.95) + z_ppf(0.90)) ** 2 * sigma ** 2 / 1 ** 2
print("nếu dùng σ thật =", round(sigma, 3), "thì n ≈", round(n_true, 2), "-&gt; làm tròn lên", math.ceil(n_true), "(mẫu thử 40 có s thấp hơn σ nên đánh giá thiếu)")</code></pre>
<div class="out">Căng-tin (mô phỏng): N = 400  μ thật = 5.3  σ thật = 2.707
tỉ lệ lượt chờ &gt; 8 phút thật p = 0.1225
--- Bước 1: MỘT mẫu n = 40, kiểm định H0: μ = 5, H1: μ ≠ 5 (lời 'trung bình chờ 5 phút'), α = 0.05 ---
x̄ = 4.545  s = 1.887  t0 = -1.5254
t_0.025,39 = 2.023  bác bỏ? False  P-value = 0.1352
sự thật (ta biết vì đây là bộ dữ liệu mô phỏng): μ = 5.3 ≠ 5, nên không bác bỏ ở đây là sai lầm loại II
(lấy mẫu CÓ hoàn lại để mô phỏng tổng thể rất lớn)
--- Bước 2: H0 ĐÚNG (μ0 = μ thật): lặp 2000 lần, đếm tỉ lệ bác bỏ ở α = 0.05 (hai phía) ---
  n | tỉ lệ bác bỏ | (lý thuyết 0.05)
 10 |       0.0870 |
 20 |       0.0765 |
 40 |       0.0755 |
 80 |       0.0550 |
--- Bước 3: H0 SAI (μ0 = μ thật - 1 phút): tỉ lệ bác bỏ chính là LỰC ---
  n | lực (tỉ lệ bác bỏ)
 10 |     0.0925
 20 |     0.2885
 40 |     0.6715
 80 |     0.9600
160 |     0.9995
--- Bước 4: kiểm định TỶ LỆ, n = 100, H0: p = 0.10, H1: p ≠ 0.10 ---
x = 17  p̂ = 0.17  n·p0 = 10.0  z0 = 2.3333  P-value (hai phía) = 0.0196
--- Bước 5: cần cỡ mẫu bao nhiêu để lực ≥ 0.90 khi lệch 1 phút? (coi σ ≈ s của mẫu 40, một phía α = 0.05) ---
s = 1.887  n ≈ 30.48 -&gt; làm tròn lên 31
nếu dùng σ thật = 2.707 thì n ≈ 62.77 -&gt; làm tròn lên 63 (mẫu thử 40 có s thấp hơn σ nên đánh giá thiếu)</div>
<p>Đọc kết quả. (1) Lời tuyên bố "trung bình chờ 5 phút": mẫu n = 40 cho x̄ = 4.545, t<sub>0</sub> = −1.5254, P = 0.1352 &gt; 0.05 nên KHÔNG bác bỏ H<sub>0</sub>. Nhưng ta biết μ thật = 5.3 ≠ 5, nên đây là sai lầm loại II: H<sub>0</sub> sai mà mẫu này không đủ mạnh để phát hiện (độ lệch chỉ 0.3 phút so với độ rộng σ = 2.707). (2) Bảng sai lầm loại I: khi H<sub>0</sub> ĐÚNG, tỉ lệ bác bỏ lẽ ra gần 0.05, nhưng thấy 0.0870 ở n = 10, 0.0765 ở n = 20, 0.0755 ở n = 40 và 0.0550 ở n = 80: dữ liệu lệch phải làm t<sub>0</sub> không còn đúng phân phối t với mẫu nhỏ, nên "α = 0.05" thật ra phát báo động giả nhiều hơn; n tăng thì CLT sửa dần (mô phỏng 2000 lần nên các số dao động khoảng ±0.005). (3) Bảng lực với δ = 1 phút: 0.0925 (n = 10), 0.2885, 0.6715, 0.9600, 0.9995 (n = 160). Nghĩa là muốn bắt được lệch 1 phút với lực ≥ 0.8 cần cỡ vài chục: trong bảng là n = 80 (0.9600) còn n = 40 (0.6715) thì chưa đủ. (4) Kiểm định tỷ lệ: x = 17 trong 100, z<sub>0</sub> = 2.3333, P = 0.0196 &lt; 0.05 nên bác bỏ H<sub>0</sub>: p = 0.10; ta biết p thật = 0.1225 ≠ 0.10 nên quyết định này đúng — nhưng chỉ nhờ mẫu may mắn nghiêng về phía lớn (p̂ = 0.17), vì lực phát hiện độ lệch 0.0225 ở n = 100 vốn rất thấp. (5) Cỡ mẫu: dùng s = 1.887 của mẫu thử cho n = 31, nhưng σ thật là 2.707 cho n = 63: mẫu thử có s thấp hơn σ nên đánh giá thiếu cỡ mẫu gần một nửa — vì thế người ta thường lấy σ cao hơn một chút hay làm một mẫu thử lớn hơn.</p>
<div class="callout ok"><p><strong>🎯 Đạt khi</strong></p><ul><li>Bảng sai lầm loại I có ít nhất ba cỡ n (một ≤ 10, một ≥ 40), mỗi dòng có tỉ lệ bác bỏ ở α = 0.05, và bạn giải thích bằng một câu vì sao nó lệch (hoặc gần) 0.05.</li><li>Bảng lực có ít nhất bốn cỡ n, bạn chỉ ra n nhỏ nhất cho lực ≥ 0.8 và so với công thức cỡ mẫu.</li><li>Có hai kiểm định cho MỘT mẫu thật (trung bình và tỷ lệ), mỗi cái đủ bảy bước và đối chiếu với sự thật (đúng, hay sai lầm loại I/II).</li><li>Báo cáo không dùng cụm "chấp nhận H<sub>0</sub>".</li></ul></div>
<h3>📤 Nộp</h3>
<ul><li>liên kết repository + commit/tag của mốc này (kèm tệp mã Python và docs/milestone-7.md)</li><li>ảnh chụp (hoặc dán) hai bảng (sai lầm loại I và lực) và kết quả hai kiểm định cho mẫu thật</li></ul>
<p>Dán liên kết repository (và commit hoặc tag hoàn thành mốc) vào ô nộp bài bên dưới bài học, tick các mục "Đạt khi", rồi đánh dấu mốc đã xong.</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Mỗi lời giải theo đúng bảy bước ở mục 0; kết quả in đậm; ngay sau là chương trình kiểm lại với output thật. Giá trị tới hạn dùng đúng số ghi ở đề. Nếu bạn tính tay lệch chữ số cuối so với Python, thường là do làm tròn trung gian (tra bảng z 2 chữ số).</p>

<h3>Lời giải Bài 1</h3>
<p><strong>Quy tắc:</strong> tuyên bố có dấu bằng (≥, ≤, =: "ít nhất", "không vượt quá") đi vào H<sub>0</sub>, ta viết gọn bằng dấu "="; điều ta muốn tìm bằng chứng (chặt: &gt;, &lt;, ≠: "thấp hơn", "vượt", "khác") là H<sub>1</sub>.<br>
(a) "ít nhất 20" → H<sub>0</sub>: μ = 20, H<sub>1</sub>: <strong>μ &lt; 20</strong>: phía trái; bác bỏ H<sub>0</sub> khi z<sub>0</sub> &lt; −1.645.<br>
(b) "không vượt quá 1.6" → H<sub>0</sub>: μ = 1.6, H<sub>1</sub>: <strong>μ &gt; 1.6</strong>: phía phải; bác bỏ khi z<sub>0</sub> &gt; 1.645.<br>
(c) "khác 65 ms" → H<sub>0</sub>: μ = 65, H<sub>1</sub>: <strong>μ ≠ 65</strong>: hai phía; bác bỏ khi |z<sub>0</sub>| &gt; z<sub>0.025</sub> = 1.96.<br>
(d) "thấp hơn 0.03" → H<sub>0</sub>: p = 0.03, H<sub>1</sub>: <strong>p &lt; 0.03</strong>: trái; bác bỏ khi z<sub>0</sub> &lt; −1.645.<br>
(e) "vượt 0.65" → H<sub>0</sub>: p = 0.65, H<sub>1</sub>: <strong>p &gt; 0.65</strong>: phải; bác bỏ khi z<sub>0</sub> &gt; 1.645.<br>
(f) Ta tính xác suất của mẫu NẾU H<sub>0</sub> đúng; muốn tính được một xác suất thì H<sub>0</sub> phải chỉ ra MỘT giá trị cụ thể (μ = μ<sub>0</sub>), nên bắt buộc có dấu "=".</p>
<pre><code class="language-python">from tk import *

# Bài 1: đọc câu chữ -&gt; H0, H1, loại phía, miền bác bỏ (α = 0.05, z)
alpha = 0.05
za = round(z_ppf(1 - alpha), 3)
za2 = round(z_ppf(1 - alpha / 2), 3)
cases = [
    ("(a) trung bình ít nhất 20 kWh", "μ = 20", "μ &lt; 20", "trái"),
    ("(b) trung bình không vượt quá 1.6 g", "μ = 1.6", "μ &gt; 1.6", "phải"),
    ("(c) trung bình khác 65 ms", "μ = 65", "μ ≠ 65", "hai phía"),
    ("(d) tỷ lệ lỗi thấp hơn 0.03", "p = 0.03", "p &lt; 0.03", "trái"),
    ("(e) tỷ lệ vượt 0.65", "p = 0.65", "p &gt; 0.65", "phải"),
]
for text, h0, h1, side in cases:
    if side == "trái":
        rule = "bác bỏ H0 nếu z0 &lt; " + str(-za)
    elif side == "phải":
        rule = "bác bỏ H0 nếu z0 &gt; " + str(za)
    else:
        rule = "bác bỏ H0 nếu |z0| &gt; " + str(za2)
    print(text, "| H0:", h0, "| H1:", h1, "|", side, "|", rule)</code></pre>
<div class="out">(a) trung bình ít nhất 20 kWh | H0: μ = 20 | H1: μ &lt; 20 | trái | bác bỏ H0 nếu z0 &lt; -1.645
(b) trung bình không vượt quá 1.6 g | H0: μ = 1.6 | H1: μ &gt; 1.6 | phải | bác bỏ H0 nếu z0 &gt; 1.645
(c) trung bình khác 65 ms | H0: μ = 65 | H1: μ ≠ 65 | hai phía | bác bỏ H0 nếu |z0| &gt; 1.96
(d) tỷ lệ lỗi thấp hơn 0.03 | H0: p = 0.03 | H1: p &lt; 0.03 | trái | bác bỏ H0 nếu z0 &lt; -1.645
(e) tỷ lệ vượt 0.65 | H0: p = 0.65 | H1: p &gt; 0.65 | phải | bác bỏ H0 nếu z0 &gt; 1.645</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đặt tuyên bố của hãng làm H<sub>1</sub>.</strong> Hãng nói "ít nhất 20" nhưng người kiểm định muốn bắt bẻ: bằng chứng cần tìm là "thấp hơn 20". Lỗi hay gặp trong đề thật là chọn phương án có "H<sub>0</sub>: μ ≠ …" (H<sub>0</sub> không bao giờ có ≠) hoặc đổi chỗ H<sub>0</sub> và H<sub>1</sub>.</p></div>

<h3>Lời giải Bài 2</h3>
<p><strong>Nhận diện:</strong> "σ = 18 đã biết" → z; "giảm" → H<sub>1</sub>: μ &lt; 120, phía trái.<br>
H<sub>0</sub>: μ = 120; H<sub>1</sub>: μ &lt; 120; α = 0.05<br>
Sai số chuẩn: σ/√n = 18 / √36 = 18 / 6 = 3<br>
(1) z<sub>0</sub> = (113.4 − 120) / 3 = −6.6 / 3 = <strong>−2.2</strong><br>
(2) Tới hạn: −z<sub>0.05</sub> = −1.645; vì −2.2 &lt; −1.645 nên <strong>bác bỏ H<sub>0</sub></strong>.<br>
(3) P = Φ(−2.2) = <strong>0.0139</strong> ≤ 0.05 nên bác bỏ: hai cách cùng kết luận (luôn như vậy).<br>
(4) Hai phía: P = 2 × 0.0139 = <strong>0.0278</strong> (Python 0.0278). Khoảng 95%: 113.4 ± 1.96 × 3 = 113.4 ± 5.88 = (107.52; 119.28), không chứa 120 — khớp với việc kiểm định hai phía ở α = 0.05 cũng bác bỏ.<br>
<strong>Kết luận:</strong> ở mức 5%, có đủ bằng chứng rằng bật cache làm giảm thời gian build trung bình xuống dưới 120 giây.</p>
<pre><code class="language-python">import math
from tk import *

# Bài 2: kiểm định z, σ đã biết, một phía trái
mu0, sigma, n, xbar, alpha = 120, 18, 36, 113.4, 0.05
se = sigma / math.sqrt(n)
z0 = (xbar - mu0) / se
zc = round(z_ppf(1 - alpha), 3)
print("sai số chuẩn σ/√n =", se)
print("z0 =", round(z0, 4))
print("giá trị tới hạn: -z_0.05 =", -zc, "-&gt; bác bỏ H0?", z0 &lt; -zc)
p_left = z_cdf(z0)
print("P-value (một phía trái) =", round(p_left, 4), "-&gt; bác bỏ H0?", p_left &lt;= alpha)
print("P-value nếu kiểm định HAI phía =", round(2 * p_left, 4))
E = round(z_ppf(0.975), 3) * se
print("khoảng 95% hai phía: (", round(xbar - E, 2), ";", round(xbar + E, 2), ") chứa 120?", xbar - E &lt;= mu0 &lt;= xbar + E)</code></pre>
<div class="out">sai số chuẩn σ/√n = 3.0
z0 = -2.2
giá trị tới hạn: -z_0.05 = -1.645 -&gt; bác bỏ H0? True
P-value (một phía trái) = 0.0139 -&gt; bác bỏ H0? True
P-value nếu kiểm định HAI phía = 0.0278
khoảng 95% hai phía: ( 107.52 ; 119.28 ) chứa 120? False</div>

<h3>Lời giải Bài 3</h3>
<p><strong>Nhận diện:</strong> "xác suất bỏ sót" → β; kiểm định z phía trái nên dùng công thức β phía trái.<br>
δ = μ − μ<sub>0</sub> = 114 − 120 = −6; δ√n/σ = −6 × 6 / 18 = −2<br>
(1) β = 1 − Φ(−z<sub>α</sub> − δ√n/σ) = 1 − Φ(−1.645 + 2) = 1 − Φ(0.355) = 1 − 0.6387 = <strong>0.3613</strong> (tra bảng); Python <strong>0.3612</strong> (lệch chữ số cuối do làm tròn 1.645 và nội suy bảng; đề thi sẽ chọn phương án gần 0.361). Lực = 1 − β ≈ <strong>0.6388</strong> (Python). Cách kiểm trực tiếp: kiểm định bác bỏ khi x̄ &lt; 120 − 1.645 × 3 = 115.065; β = P(x̄ ≥ 115.065 | μ = 114) = 0.3612.<br>
(2) n = (z<sub>α</sub> + z<sub>β</sub>)² σ² / δ² = (1.645 + 1.645)² × 324 / 36 = 3.29² × 9 = 10.8241 × 9 = 97.42 → làm tròn LÊN <strong>98</strong> (Python 97.4 → 98; kiểm lại β với n = 98 là 0.049 ≤ 0.05).<br>
(3) Tăng n làm sai số chuẩn σ/√n nhỏ đi, hai "quả chuông" của x̄ (khi μ = 120 và khi μ = 114) hẹp lại và tách xa nhau, nên vùng chồng lấn — nơi ta bỏ sót — thu nhỏ; α vẫn giữ 0.05 vì ta dời ngưỡng tới hạn theo. Hiện tượng này là lý do người ta tính cỡ mẫu trước khi thu dữ liệu.</p>
<pre><code class="language-python">import math
from tk import *

# Bài 3: sai lầm loại II và cỡ mẫu (cùng bối cảnh bài 2: H1: μ &lt; 120, σ = 18, n = 36, α = 0.05)
mu0, sigma, n, alpha = 120, 18, 36, 0.05
za = z_ppf(1 - alpha)
mu_true = 114
delta = mu_true - mu0
d = delta * math.sqrt(n) / sigma
print("δ = μ - μ0 =", delta, " δ√n/σ =", round(d, 4))
beta = 1 - z_cdf(-za - d)
print("β tại μ = 114:", round(beta, 4), " lực 1-β =", round(1 - beta, 4))
# kiểm tra trực tiếp: bác bỏ khi x̄ &lt; xc
xc = mu0 - za * sigma / math.sqrt(n)
print("ngưỡng x̄ tới hạn xc =", round(xc, 3))
beta2 = 1 - NormalDist(mu_true, sigma / math.sqrt(n)).cdf(xc)
print("β tính trực tiếp P(x̄ &gt;= xc | μ = 114) =", round(beta2, 4))
# cỡ mẫu để β = 0.05 tại μ = 114
zb = z_ppf(0.95)
n_need = (za + zb) ** 2 * sigma ** 2 / delta ** 2
print("z_β (β = 0.05) =", round(zb, 4))
print("n = (z_α + z_β)² σ² / δ² =", round(n_need, 3), "-&gt; làm tròn lên", math.ceil(n_need))
d2 = delta * math.sqrt(math.ceil(n_need)) / sigma
print("kiểm lại β với n =", math.ceil(n_need), ":", round(1 - z_cdf(-za - d2), 4))</code></pre>
<div class="out">δ = μ - μ0 = -6  δ√n/σ = -2.0
β tại μ = 114: 0.3612  lực 1-β = 0.6388
ngưỡng x̄ tới hạn xc = 115.065
β tính trực tiếp P(x̄ &gt;= xc | μ = 114) = 0.3612
z_β (β = 0.05) = 1.6449
n = (z_α + z_β)² σ² / δ² = 97.4 -&gt; làm tròn lên 98
kiểm lại β với n = 98 : 0.049</div>

<h3>Lời giải Bài 4</h3>
<p><strong>Nhận diện:</strong> "assume normal", σ chưa biết, "khác 2.0" → kiểm định t hai phía, ν = n − 1 = 9.<br>
(1) Σx = 22.0 → x̄ = 2.2. Σ(x − x̄)² = 0.4702 → s² = 0.4702 / 9 = 0.052244 → <strong>s = 0.2286</strong> (chia n − 1).<br>
(2) H<sub>0</sub>: μ = 2.0; H<sub>1</sub>: μ ≠ 2.0; α = 0.05. s/√n = 0.2286 / √10 = 0.0723; t<sub>0</sub> = (2.2 − 2.0) / 0.0723 = <strong>2.767</strong>. Tới hạn t<sub>0.025,9</sub> = 2.262; |2.767| &gt; 2.262 nên bác bỏ.<br>
(3) Đọc kiểu bảng: 2.262 &lt; 2.767 &lt; 2.821 nghĩa là t<sub>0.025,9</sub> &lt; t<sub>0</sub> &lt; t<sub>0.01,9</sub>, tức đuôi phải nằm giữa 0.01 và 0.025, nên P hai phía nằm giữa 0.02 và 0.05. Python cho P = <strong>0.0219</strong>, đúng trong khoảng đó.<br>
(4) α = 0.05: P = 0.0219 ≤ 0.05 → bác bỏ. α = 0.01: 0.0219 &gt; 0.01 → không bác bỏ. Hai mức cho hai kết luận vì α là "độ nghiêm khắc" ta chọn trước: yêu cầu bằng chứng càng mạnh (α nhỏ) thì càng khó bác bỏ. Khoảng t 95% = (2.0365; 2.3635) không chứa 2.0, khớp với bác bỏ ở 0.05.<br>
<strong>Kết luận:</strong> ở mức 5%, có đủ bằng chứng rằng thời gian tải trung bình khác 2.0 giây (cụ thể là lớn hơn), nhưng ở mức 1% thì chưa đủ.</p>
<pre><code class="language-python">import math
from statistics import mean, stdev
from tk import *

# Bài 4: kiểm định t từ dữ liệu thô, hai phía
data = [2.35, 1.92, 2.38, 2.05, 2.51, 1.88, 2.30, 2.43, 1.97, 2.21]
mu0, alpha = 2.0, 0.05
n = len(data)
xbar, s = mean(data), stdev(data)
se = s / math.sqrt(n)
t0 = (xbar - mu0) / se
tc = round(t_ppf(1 - alpha / 2, n - 1), 3)
print("n =", n, " Σx =", round(sum(data), 2))
print("x̄ =", round(xbar, 4), " s =", round(s, 4), " s/√n =", round(se, 4))
print("t0 =", round(t0, 4), " ν =", n - 1)
print("t_0.025,9 =", tc, "-&gt; |t0| &gt; tc?", abs(t0) &gt; tc)
P = 2 * (1 - t_cdf(abs(t0), n - 1))
print("P-value hai phía =", round(P, 4))
print("khoảng t 95%: (", round(xbar - tc * se, 4), ";", round(xbar + tc * se, 4), ")")
print("t_0.01,9 =", round(t_ppf(0.99, 9), 3), " -&gt; với hai phía: 0.01 &lt; P/2 &lt; 0.025 nên 0.02 &lt; P &lt; 0.05")
print("P-value có nhỏ hơn 0.01 không?", P &lt; 0.01, "-&gt; nếu α = 0.01 thì", "bác bỏ" if P &lt; 0.01 else "không bác bỏ")</code></pre>
<div class="out">n = 10  Σx = 22.0
x̄ = 2.2  s = 0.2286  s/√n = 0.0723
t0 = 2.767  ν = 9
t_0.025,9 = 2.262 -&gt; |t0| &gt; tc? True
P-value hai phía = 0.0219
khoảng t 95%: ( 2.0365 ; 2.3635 )
t_0.01,9 = 2.821  -&gt; với hai phía: 0.01 &lt; P/2 &lt; 0.025 nên 0.02 &lt; P &lt; 0.05
P-value có nhỏ hơn 0.01 không? False -&gt; nếu α = 0.01 thì không bác bỏ</div>

<h3>Lời giải Bài 5</h3>
<p><strong>Nhận diện:</strong> n = 9 nhỏ, chỉ có s, "lớn hơn" → t một phía phải, ν = 8.<br>
(1) H<sub>0</sub>: μ = 50; H<sub>1</sub>: μ &gt; 50. s/√n = 4.8 / 3 = 1.6; t<sub>0</sub> = (52.9 − 50) / 1.6 = 2.9 / 1.6 = <strong>1.8125</strong>. Tới hạn t<sub>0.05,8</sub> = 1.860; 1.8125 &lt; 1.860 nên <strong>không bác bỏ H<sub>0</sub></strong>.<br>
(2) Bạn đó dùng z<sub>0.05</sub> = 1.645 (đuôi của phân phối chuẩn) trong khi s chỉ là ước lượng từ 9 điểm; đuôi của t dày hơn nên cần ngưỡng cao hơn (1.860). P-value đúng (t, ν = 8) = <strong>0.0537</strong> &gt; 0.05; P-value "z" = 0.0350 làm nó bác bỏ nhầm.<br>
(3) Với n = 100 thì t<sub>0.05,99</sub> = 1.660 chỉ hơn z<sub>0.05</sub> = 1.645 chút nên dùng z sai rất ít. Sai nhiều nhất ở n nhỏ, vì đó là lúc t và z cách xa nhau.<br>
<strong>Kết luận:</strong> với 9 phép đo, chưa đủ bằng chứng (ở mức 5%) để nói thời gian xử lý trung bình lớn hơn 50 ms. Lưu ý cột cuối của output: ở α = 0.10 thì sẽ bác bỏ (1.8125 &gt; 1.397), nên kết luận phụ thuộc α.</p>
<pre><code class="language-python">import math
from tk import *

# Bài 5: t hay z? n nhỏ, một phía phải
n, xbar, mu0, s = 9, 52.9, 50.0, 4.8
se = s / math.sqrt(n)
t0 = (xbar - mu0) / se
print("s/√n =", round(se, 4), " t0 =", round(t0, 4), " ν =", n - 1)
tc = round(t_ppf(0.95, n - 1), 3)
zc = round(z_ppf(0.95), 3)
print("t_0.05,8 =", tc, " -&gt; bác bỏ H0 (đúng)?", t0 &gt; tc)
print("z_0.05 =", zc, " -&gt; bác bỏ H0 (SAI cách)?", t0 &gt; zc)
P_t = 1 - t_cdf(t0, n - 1)
P_z = 1 - z_cdf(t0)
print("P-value đúng (t, ν = 8) =", round(P_t, 4))
print("P-value nếu dùng nhầm z =", round(P_z, 4))
print("so với α = 0.05:", "t -&gt; không bác bỏ" if P_t &gt; 0.05 else "t -&gt; bác bỏ", "|", "z -&gt; bác bỏ" if P_z &lt;= 0.05 else "z -&gt; không bác bỏ")
for a in (0.10, 0.05, 0.025):
    print("t_", a, ",8 =", round(t_ppf(1 - a, 8), 3), " t0 &gt; t_a?", t0 &gt; t_ppf(1 - a, 8))</code></pre>
<div class="out">s/√n = 1.6  t0 = 1.8125  ν = 8
t_0.05,8 = 1.86  -&gt; bác bỏ H0 (đúng)? False
z_0.05 = 1.645  -&gt; bác bỏ H0 (SAI cách)? True
P-value đúng (t, ν = 8) = 0.0537
P-value nếu dùng nhầm z = 0.035
so với α = 0.05: t -&gt; không bác bỏ | z -&gt; bác bỏ
t_ 0.1 ,8 = 1.397  t0 &gt; t_a? True
t_ 0.05 ,8 = 1.86  t0 &gt; t_a? False
t_ 0.025 ,8 = 2.306  t0 &gt; t_a? False</div>

<h3>Lời giải Bài 6</h3>
<p><strong>Nhận diện:</strong> "29 trong 500" → tỷ lệ; "lớn hơn" → phải.<br>
(1) H<sub>0</sub>: p = 0.04; H<sub>1</sub>: p &gt; 0.04. p̂ = 29 / 500 = 0.058. Điều kiện: np<sub>0</sub> = 500 × 0.04 = 20 ≥ 5 và n(1 − p<sub>0</sub>) = 480 ≥ 5: đạt. z<sub>0</sub> = (29 − 20) / √(500 × 0.04 × 0.96) = 9 / √19.2 = 9 / 4.3818 = <strong>2.054</strong>. Theo p̂: (0.058 − 0.04) / √(0.04 × 0.96 / 500) = 0.018 / 0.008763 = 2.054: hai dạng bằng nhau.<br>
(2) P = 1 − Φ(2.054) = <strong>0.0200</strong>. α = 0.05: 0.0200 ≤ 0.05 → bác bỏ. α = 0.01: 0.0200 &gt; 0.01 → không bác bỏ.<br>
(3) Dùng p̂(1 − p̂) ở mẫu số: z = 0.018 / √(0.058 × 0.942 / 500) = 0.018 / 0.010453 = <strong>1.7219</strong>, P = <strong>0.0425</strong>. Sai vì kiểm định giả sử H<sub>0</sub> đúng (p = p<sub>0</sub>), nên độ rung của p̂ phải tính bằng p<sub>0</sub>; dùng p̂ là công thức của khoảng tin cậy. Ở α = 0.05 cùng bác bỏ, nhưng ở α = 0.03 thì cách đúng bác bỏ (0.0200 ≤ 0.03) còn cách sai không (0.0425 &gt; 0.03).<br>
(4) Khoảng 95% hai phía (0.0375; 0.0785) CÓ chứa 0.04 trong khi kiểm định bác bỏ — không mâu thuẫn vì hai lý do: kiểm định ta làm là MỘT phía (ứng với khoảng hai phía 90% (0.0408; 0.0752), không chứa 0.04), và với tỷ lệ khoảng dùng p̂ còn kiểm định dùng p<sub>0</sub> nên chỉ "gần khớp" (P hai phía = 0.0400 sát 0.05). Đây là điểm khác với trung bình khi biết σ, nơi khoảng hai phía và kiểm định hai phía khớp tuyệt đối.<br>
<strong>Kết luận:</strong> ở mức 5%, có đủ bằng chứng tỷ lệ giao dịch lỗi lớn hơn 0.04; ở mức 1% thì chưa.</p>
<pre><code class="language-python">import math
from tk import *

# Bài 6: kiểm định tỷ lệ, một phía phải, rồi so với khoảng tin cậy
n, x, p0, alpha = 500, 29, 0.04, 0.05
ph = x / n
print("p̂ = x/n =", ph, " n·p0 =", n * p0, " n(1 - p0) =", n * (1 - p0))
z0 = (x - n * p0) / math.sqrt(n * p0 * (1 - p0))
print("z0 = (x - n p0)/√(n p0 (1 - p0)) =", round(z0, 4))
z0b = (ph - p0) / math.sqrt(p0 * (1 - p0) / n)
print("z0 theo p̂ =", round(z0b, 4), "(bằng nhau)")
print("z_0.05 =", round(z_ppf(0.95), 3), "-&gt; bác bỏ ở α = 0.05?", z0 &gt; z_ppf(0.95))
P = 1 - z_cdf(z0)
print(f"P-value = {P:.4f}", " ở α = 0.05:", P &lt;= 0.05, " ở α = 0.01:", P &lt;= 0.01)
print("--- bẫy: dùng p̂ ở mẫu số (kiểu khoảng tin cậy) ---")
z_sai = (ph - p0) / math.sqrt(ph * (1 - ph) / n)
print("z sai =", round(z_sai, 4), " P sai =", round(1 - z_cdf(z_sai), 4))
se_hat = math.sqrt(ph * (1 - ph) / n)
print(f"P-value hai phía = {2 * P:.4f}")
print("khoảng 95% hai phía cho p: (", round(ph - 1.96 * se_hat, 4), ";", round(ph + 1.96 * se_hat, 4), ")")
print("khoảng 90% hai phía cho p: (", round(ph - 1.645 * se_hat, 4), ";", round(ph + 1.645 * se_hat, 4), ")")</code></pre>
<div class="out">p̂ = x/n = 0.058  n·p0 = 20.0  n(1 - p0) = 480.0
z0 = (x - n p0)/√(n p0 (1 - p0)) = 2.054
z0 theo p̂ = 2.054 (bằng nhau)
z_0.05 = 1.645 -&gt; bác bỏ ở α = 0.05? True
P-value = 0.0200  ở α = 0.05: True  ở α = 0.01: False
--- bẫy: dùng p̂ ở mẫu số (kiểu khoảng tin cậy) ---
z sai = 1.7219  P sai = 0.0425
P-value hai phía = 0.0400
khoảng 95% hai phía cho p: ( 0.0375 ; 0.0785 )
khoảng 90% hai phía cho p: ( 0.0408 ; 0.0752 )</div>

<h3>Lời giải Bài 7</h3>
<p>(a) Số báo động giả kỳ vọng = kα = 20 × 0.05 = <strong>1</strong>. P(ít nhất một) = 1 − (1 − α)<sup>k</sup> = 1 − 0.95<sup>20</sup> = 1 − 0.3585 = <strong>0.6415</strong>. Nghĩa là chạy 20 kiểm định "an toàn mức 5%" thì quá nửa số lần bạn sẽ thấy ít nhất một cái "có ý nghĩa" dù không có gì thật.<br>
(b) Mỗi cái dùng α/20 = 0.0025: 1 − (1 − 0.0025)<sup>20</sup> = <strong>0.0488</strong> ≈ 0.05 (cách này gọi là hiệu chỉnh Bonferroni, ngoài giáo trình).<br>
(c) P = 0.03: α = 0.10 → bác bỏ; α = 0.05 → bác bỏ; α = 0.01 → <strong>không bác bỏ</strong> (0.03 &gt; 0.01). P-value là mức α nhỏ nhất mà tại đó vẫn bác bỏ.<br>
(d) H<sub>0</sub>: μ = 50 nằm trong (47.2; 52.8) → <strong>không bác bỏ</strong>; μ = 55 nằm ngoài → <strong>bác bỏ</strong>; μ = 47 nằm ngoài (47 &lt; 47.2) → <strong>bác bỏ</strong>.<br>
(e) <strong>Sai.</strong> P-value là xác suất thấy dữ liệu ít nhất cực đoan như đã thấy NẾU H<sub>0</sub> đúng; nó không phải xác suất H<sub>0</sub> đúng (H<sub>0</sub> hoặc đúng hoặc sai, không có "xác suất" sau khi dữ liệu đã có).</p>
<pre><code class="language-python">import random
from tk import *

# Bài 7 (a): 20 kiểm định độc lập, mọi H0 đều đúng, mỗi cái α = 0.05
alpha, k = 0.05, 20
print("E(số báo động giả) = k·α =", k * alpha)
print("P(ít nhất 1 báo động giả) = 1 - (1 - α)^k =", round(1 - (1 - alpha) ** k, 4))
print("P(đúng 0 báo động giả) =", round((1 - alpha) ** k, 4))
# (b) Bonferroni: mỗi kiểm định dùng α/k
a2 = alpha / k
print("Bonferroni: α/k =", a2, "-&gt; P(ít nhất 1 báo động giả) =", round(1 - (1 - a2) ** k, 4))
# (c) mô phỏng: P-value dưới H0 phân phối đều trên (0, 1)
random.seed(8071)
M = 20000
hit = sum(1 for _ in range(M) if min(random.random() for _ in range(k)) &lt;= alpha)
print("mô phỏng", M, "lần: tỉ lệ có ít nhất 1 P ≤ 0.05 =", round(hit / M, 4))
# (d) cùng một P-value, nhiều mức α
P = 0.03
for a in (0.10, 0.05, 0.01):
    print("P =", P, " α =", a, "-&gt;", "bác bỏ H0" if P &lt;= a else "không bác bỏ H0")
# (e) khoảng tin cậy 95% (47.2; 52.8) -&gt; kiểm định hai phía α = 0.05
lo, hi = 47.2, 52.8
for m0 in (50, 55, 47):
    print("H0: μ =", m0, "-&gt;", "không bác bỏ (nằm trong khoảng)" if lo &lt;= m0 &lt;= hi else "bác bỏ (nằm ngoài khoảng)")</code></pre>
<div class="out">E(số báo động giả) = k·α = 1.0
P(ít nhất 1 báo động giả) = 1 - (1 - α)^k = 0.6415
P(đúng 0 báo động giả) = 0.3585
Bonferroni: α/k = 0.0025 -&gt; P(ít nhất 1 báo động giả) = 0.0488
mô phỏng 20000 lần: tỉ lệ có ít nhất 1 P ≤ 0.05 = 0.6351
P = 0.03  α = 0.1 -&gt; bác bỏ H0
P = 0.03  α = 0.05 -&gt; bác bỏ H0
P = 0.03  α = 0.01 -&gt; không bác bỏ H0
H0: μ = 50 -&gt; không bác bỏ (nằm trong khoảng)
H0: μ = 55 -&gt; bác bỏ (nằm ngoài khoảng)
H0: μ = 47 -&gt; bác bỏ (nằm ngoài khoảng)</div>
<p>Dòng mô phỏng: 20000 lần, mỗi lần 20 P-value dưới H<sub>0</sub> (phân phối đều trên 0–1) cho 0.6351 gần 0.6415 — công thức 1 − 0.95<sup>20</sup> đứng vững.</p>

<h3>Lời giải Bài 8</h3>
<p>(a) <strong>Nhận diện:</strong> chỉ có s, "slower" → t, ν = 15, phía phải. H<sub>0</sub>: μ = 250; H<sub>1</sub>: μ &gt; 250; α = 0.05. s/√n = 40 / 4 = 10; t<sub>0</sub> = (268 − 250) / 10 = <strong>1.8</strong>. Tới hạn t<sub>0.05,15</sub> = 1.753; 1.8 &gt; 1.753 nên <strong>bác bỏ H<sub>0</sub></strong>. Đọc kiểu bảng: 1.753 &lt; 1.8 &lt; 2.131 ⇒ 0.025 &lt; P &lt; 0.05; Python P = <strong>0.046</strong>. Ở α = 0.01 thì không bác bỏ.<br>
(b) H<sub>0</sub>: p = 0.05; H<sub>1</sub>: p &gt; 0.05; p̂ = 26/400 = 0.065; np<sub>0</sub> = 20 ≥ 5. z<sub>0</sub> = (26 − 20) / √(400 × 0.05 × 0.95) = 6 / √19 = 6 / 4.3589 = <strong>1.3765</strong>; 1.3765 &lt; 1.645 nên <strong>không bác bỏ</strong>; P = <strong>0.0843</strong> &gt; 0.05. Chưa đủ bằng chứng rằng tỷ lệ lỗi đã tăng.<br>
(c) Coi σ = 40 biết: δ = 270 − 250 = 20; δ√n/σ = 20 × 4 / 40 = 2. β = Φ(z<sub>α</sub> − δ√n/σ) = Φ(1.645 − 2) = Φ(−0.355) = <strong>0.3613</strong> (tra bảng; Python <strong>0.3612</strong>, lệch do làm tròn). Lực = 1 − β = <strong>0.6388</strong>.<br>
(d) n = (z<sub>α</sub> + z<sub>β</sub>)² σ² / δ² = (1.645 + 1.28)² × 1600 / 400 = 2.925² × 4 = 8.5556 × 4 = 34.22 → <strong>35</strong> (Python 34.255 → 35; kiểm lại β với n = 35 là 0.0946 ≤ 0.10).<br>
(e) <strong>Sai.</strong> P = 0.046 là xác suất của dữ liệu NẾU μ = 250, không phải xác suất μ = 250. Đúng phải nói: "nếu thật sự μ = 250 thì chỉ khoảng 4.6% số lần lấy mẫu cho x̄ lớn như thế này hoặc lớn hơn".<br>
<strong>Kết luận tổng:</strong> thời gian phản hồi trung bình có dấu hiệu tăng (bác bỏ ở 5%, sát ngưỡng), còn tỷ lệ lỗi thì chưa đủ bằng chứng; với n = 16 lực mới chỉ khoảng 64% để bắt độ lệch 20 ms.</p>
<pre><code class="language-python">import math
from tk import *

# Bài 8: (a) kiểm định t một phía phải, (b) kiểm định tỷ lệ, (c) β và cỡ mẫu (giả sử σ = 40 đã biết)
n, xbar, s, mu0, alpha = 16, 268, 40, 250, 0.05
se = s / math.sqrt(n)
t0 = (xbar - mu0) / se
tc = round(t_ppf(1 - alpha, n - 1), 3)
P = 1 - t_cdf(t0, n - 1)
print("(a) s/√n =", se, " t0 =", round(t0, 4), " t_0.05,15 =", tc, " bác bỏ?", t0 &gt; tc)
print("    P-value =", round(P, 4), " bác bỏ ở α = 0.05?", P &lt;= alpha, " ở α = 0.01?", P &lt;= 0.01)
print("    khoảng cho P (bảng): t_0.05,15 =", tc, " t_0.025,15 =", round(t_ppf(0.975, 15), 3), " -&gt; 0.025 &lt; P &lt; 0.05")
x, N, p0 = 26, 400, 0.05
z0 = (x - N * p0) / math.sqrt(N * p0 * (1 - p0))
Pp = 1 - z_cdf(z0)
print("(b) p̂ =", x / N, " N·p0 =", N * p0, " z0 =", round(z0, 4), " P-value =", round(Pp, 4), " bác bỏ ở 0.05?", Pp &lt;= 0.05)
za = z_ppf(1 - alpha)
sigma, mu1 = 40, 270
d = (mu1 - mu0) * math.sqrt(n) / sigma
beta = z_cdf(za - d)
print("(c) δ√n/σ =", round(d, 4), " β tại μ = 270:", round(beta, 4), " lực =", round(1 - beta, 4))
zb = z_ppf(0.90)
n_need = (za + zb) ** 2 * sigma ** 2 / (mu1 - mu0) ** 2
print("    n cho β = 0.10:", round(n_need, 3), "-&gt; làm tròn lên", math.ceil(n_need))
print("    kiểm lại β với n =", math.ceil(n_need), ":", round(z_cdf(za - (mu1 - mu0) * math.sqrt(math.ceil(n_need)) / sigma), 4))</code></pre>
<div class="out">(a) s/√n = 10.0  t0 = 1.8  t_0.05,15 = 1.753  bác bỏ? True
    P-value = 0.046  bác bỏ ở α = 0.05? True  ở α = 0.01? False
    khoảng cho P (bảng): t_0.05,15 = 1.753  t_0.025,15 = 2.131  -&gt; 0.025 &lt; P &lt; 0.05
(b) p̂ = 0.065  N·p0 = 20.0  z0 = 1.3765  P-value = 0.0843  bác bỏ ở 0.05? False
(c) δ√n/σ = 2.0  β tại μ = 270: 0.3612  lực = 0.6388
    n cho β = 0.10: 34.255 -&gt; làm tròn lên 35
    kiểm lại β với n = 35 : 0.0946</div>

<h3>🐍 Kiểm chéo bằng mô phỏng Monte Carlo</h3>
<p>Một công thức đúng phải thắng cả phép đếm. Chương trình dưới tạo 20000 mẫu từ tổng thể chuẩn μ = 50, σ = 10 (H<sub>0</sub>: μ = 50 ĐÚNG) rồi kiểm định hai phía ở α = 0.05 bằng ba cách: (1) z với σ thật (đúng khi biết σ), (2) z nhưng thay σ bằng s (sai), (3) t với s (đúng). Đếm bao nhiêu lần bác bỏ: đó là xác suất báo động giả thật. Rồi so lực lý thuyết 1 − Φ(z<sub>α</sub> − δ√n/σ) với lực đếm được. Chạy bằng <code>python3 moPhong.py</code> (Mac) hoặc <code>py moPhong.py</code> (Windows); có seed nên ra đúng output dưới.</p>
<pre><code class="language-python">import math
import random
from statistics import mean, stdev
from tk import *

# Kiểm chéo: α thật của ba cách kiểm định, và lực theo lý thuyết vs mô phỏng
random.seed(8611)
mu0, sigma, M = 50, 10, 20000
zc = z_ppf(0.975)
print("H0 ĐÚNG (μ = 50, tổng thể chuẩn σ = 10), kiểm định hai phía α = 0.05, lặp", M, "lần")
print("  n | z với σ thật | z với s (sai) | t với s (đúng)")
for n in (5, 10, 30):
    tc = t_ppf(0.975, n - 1)
    a = b = c = 0
    for _ in range(M):
        x = [random.gauss(mu0, sigma) for _ in range(n)]
        m, s = mean(x), stdev(x)
        a += abs((m - mu0) / (sigma / math.sqrt(n))) &gt; zc
        b += abs((m - mu0) / (s / math.sqrt(n))) &gt; zc
        c += abs((m - mu0) / (s / math.sqrt(n))) &gt; tc
    print(f"{n:3d} | {a / M:12.4f} | {b / M:13.4f} | {c / M:14.4f}")
print("--- lực: z một phía phải, n = 25, σ = 10, μ thật = 55 (δ = 5), α = 0.05 ---")
n, delta = 25, 5
power_theory = 1 - z_cdf(z_ppf(0.95) - delta * math.sqrt(n) / sigma)
rej = 0
for _ in range(M):
    xbar = mean(random.gauss(mu0 + delta, sigma) for _ in range(n))
    rej += (xbar - mu0) / (sigma / math.sqrt(n)) &gt; z_ppf(0.95)
print("lực theo công thức 1 - Φ(z_α - δ√n/σ) =", round(power_theory, 4), " lực mô phỏng =", round(rej / M, 4))</code></pre>
<div class="out">H0 ĐÚNG (μ = 50, tổng thể chuẩn σ = 10), kiểm định hai phía α = 0.05, lặp 20000 lần
  n | z với σ thật | z với s (sai) | t với s (đúng)
  5 |       0.0525 |        0.1241 |         0.0506
 10 |       0.0503 |        0.0806 |         0.0496
 30 |       0.0511 |        0.0609 |         0.0513
--- lực: z một phía phải, n = 25, σ = 10, μ thật = 55 (δ = 5), α = 0.05 ---
lực theo công thức 1 - Φ(z_α - δ√n/σ) = 0.8038  lực mô phỏng = 0.8014</div>
<p>Đọc kết quả: (1) Cột "z với σ thật" quanh 0.050–0.053 ở mọi n: đúng α. (2) Cột "z với s" đẩy báo động giả lên hơn gấp đôi ở n = 5 (0.1241 so với 0.05, khoảng 2.5 lần), khoảng 1.6 lần ở n = 10 (0.0806) và vẫn ở 0.0609 tại n = 30 — đây chính là lý do bài 8.4 bắt dùng t. (3) Cột "t với s" luôn quanh 0.050: t trả lại đúng 5%. (4) Lực theo công thức 0.8038 so với đếm được 0.8014: khớp tới sai số mô phỏng. Công thức β của bài 8.2 và 8.3 là đúng.</p>

<h3>🚀 Thử thách thêm</h3>
<p>Ở bài 8.5 điều kiện mẫu lớn là np<sub>0</sub> ≥ 5. Khi p<sub>0</sub> nhỏ và n vừa phải, P-value theo z có thể "vui tính". Với H<sub>0</sub>: p = 0.02 (tỷ lệ lỗi lịch sử, số giả định), ta có thể tính P-value CHÍNH XÁC từ phân phối nhị thức: P = P(X ≥ x) = 1 − Σ<sub>k&lt;x</sub> C(n, k) p<sub>0</sub><sup>k</sup>(1 − p<sub>0</sub>)<sup>n−k</sup> (Σ đọc là xích-ma: cộng hết các số hạng k từ 0 tới x − 1). Chương trình dưới so P chính xác với P theo z và với z có hiệu chỉnh liên tục (x − 0.5). Đây là kiến thức ngoài giáo trình (không thi).</p>
<pre><code class="language-python">import math
from tk import *

# ★ Ngoài giáo trình: n nhỏ thì xấp xỉ chuẩn kém; so P-value CHÍNH XÁC (nhị thức) với P-value theo z
p0 = 0.02
print("H0: p = 0.02, H1: p &gt; 0.02, quan sát x lỗi trong n yêu cầu")
print("  n |  x | n·p0 | P chính xác | P theo z | P theo z (hiệu chỉnh x - 0.5)")
for n, x in ((100, 5), (100, 6), (400, 14), (1000, 28)):
    exact = 1 - sum(binom_pmf(k, n, p0) for k in range(0, x))
    z = (x - n * p0) / math.sqrt(n * p0 * (1 - p0))
    zc = (x - 0.5 - n * p0) / math.sqrt(n * p0 * (1 - p0))
    print(f"{n:3d} | {x:2d} | {n * p0:4.0f} | {exact:11.4f} | {1 - z_cdf(z):8.4f} | {1 - z_cdf(zc):8.4f}")</code></pre>
<div class="out">H0: p = 0.02, H1: p &gt; 0.02, quan sát x lỗi trong n yêu cầu
  n |  x | n·p0 | P chính xác | P theo z | P theo z (hiệu chỉnh x - 0.5)
100 |  5 |    2 |      0.0508 |   0.0161 |   0.0371
100 |  6 |    2 |      0.0155 |   0.0021 |   0.0062
400 | 14 |    8 |      0.0327 |   0.0161 |   0.0247
1000 | 28 |   20 |      0.0507 |   0.0354 |   0.0451</div>
<p>Ở n = 100, x = 5 (np<sub>0</sub> = 2, vi phạm điều kiện) P chính xác là 0.0508 nhưng z cho 0.0161: z "bác bỏ" nhầm ở α = 0.05. Ngay cả n = 1000, x = 28 (np<sub>0</sub> = 20, đã đạt điều kiện) z cho 0.0354 còn chính xác là 0.0507: quyết định ở α = 0.05 vẫn lật. Hiệu chỉnh x − 0.5 gần hơn nhiều (0.0451). Bài học: điều kiện np<sub>0</sub> ≥ 5 chỉ là quy tắc tối thiểu, và khi P-value sát α thì nên tính chính xác hoặc xin thêm dữ liệu.</p>

<h3>🎯 Từ bài tập tới phòng thi</h3>
<p><strong>(a) Các dạng câu về chương này trong PT/FE thật.</strong> (1) Viết H<sub>0</sub>/H<sub>1</sub> từ câu chữ (phương án nhiễu: đổi chỗ, đặt ≠ vào H<sub>0</sub>, nhầm phía). (2) Tính thống kê kiểm định z<sub>0</sub> hoặc t<sub>0</sub> từ x̄, σ hoặc s, n. (3) Tính P-value một phía hoặc hai phía rồi kết luận ở mức α cho trước. (4) "Giá trị tới hạn là bao nhiêu" (đề in sẵn z<sub>0.05</sub>, z<sub>0.02</sub>, t<sub>α;ν</sub>…): chọn đúng α hay α/2, đúng ν. (5) Kiểm định tỷ lệ từ "x trong n" (p<sub>0</sub> ở mẫu số). (6) Sai lầm loại I/II, β, lực, cỡ mẫu. (7) Câu khái niệm: nghĩa của P-value, "không bác bỏ" nghĩa là gì, mối liên hệ khoảng tin cậy và kiểm định hai phía. Phương án nhiễu thường là đáp số của: quên √n, quên nhân 2 cho hai phía, lấy 1 − P, dùng p̂ ở mẫu số, dùng z thay t.</p>
<p><strong>(b) Sáu câu kiểu đề thật</strong> (số khác đề thật; mọi đáp số do chương trình dưới kiểm). Làm tay trước, rồi chạy.</p>
<p><strong>Câu 1.</strong> Độ lệch chuẩn tổng thể σ = 4.2. Một mẫu n = 49 có x̄ = 31.8. Kiểm định H<sub>0</sub>: μ = 30 với H<sub>1</sub>: μ &gt; 30. Giá trị thống kê kiểm định z<sub>0</sub> là?<br>A. 0.4286 &nbsp; B. 3.0000 &nbsp; C. 21.0000 &nbsp; D. 0.7143<br><strong>Đáp án: B.</strong> z<sub>0</sub> = (31.8 − 30) / (4.2 / √49) = 1.8 / 0.6 = 3.0. A quên √n (1.8 / 4.2); C chia cho σ/n thay vì σ/√n (1.8 / (4.2/49)); D lấy σ² thay σ trong sai số chuẩn (1.8 / (17.64/7) = 0.7143).</p>
<p><strong>Câu 2.</strong> Kiểm định H<sub>0</sub>: μ = 100 với H<sub>1</sub>: μ ≠ 100; σ = 15, n = 36, x̄ = 96.25. P-value là? (Let P(Z ≤ 1.5) = 0.9332)<br>A. 0.0668 &nbsp; B. 0.9332 &nbsp; C. 0.1336 &nbsp; D. 0.8664<br><strong>Đáp án: C.</strong> z<sub>0</sub> = (96.25 − 100) / (15/6) = −3.75 / 2.5 = −1.5; hai phía: P = 2 × (1 − 0.9332) = 0.1336. A quên nhân 2 (một phía); B là Φ(1.5), không phải xác suất đuôi; D = 1 − P.</p>
<p><strong>Câu 3.</strong> Mẫu n = 20 từ tổng thể chuẩn có x̄ = 48.2, s = 6. Kiểm định H<sub>0</sub>: μ = 45 với H<sub>1</sub>: μ &gt; 45 ở α = 0.01. Cho t<sub>0.01,19</sub> = 2.539 và z<sub>0.01</sub> = 2.326. Kết luận?<br>A. t<sub>0</sub> = 2.385, bác bỏ H<sub>0</sub> &nbsp; B. t<sub>0</sub> = 10.667, bác bỏ H<sub>0</sub> &nbsp; C. t<sub>0</sub> = 2.385, không bác bỏ H<sub>0</sub> &nbsp; D. t<sub>0</sub> = 0.533, không bác bỏ H<sub>0</sub><br><strong>Đáp án: C.</strong> t<sub>0</sub> = 3.2 / (6/√20) = 2.385 &lt; 2.539 nên không bác bỏ. A hấp dẫn nhất: nó so với z<sub>0.01</sub> = 2.326 (2.385 &gt; 2.326), chính là lỗi dùng z khi σ chưa biết; B quên √n (3.2/(6/20)); D chia cho s thay vì s/√n.</p>
<p><strong>Câu 4.</strong> Kiểm tra 250 mục, có 60 mục lỗi. Kiểm định H<sub>0</sub>: p = 0.30 với H<sub>1</sub>: p &lt; 0.30. P-value xấp xỉ? (Let P(Z ≤ −2.07) = 0.0192)<br>A. 0.0384 &nbsp; B. 0.0132 &nbsp; C. 0.9808 &nbsp; D. 0.0192<br><strong>Đáp án: D.</strong> z<sub>0</sub> = (60 − 75) / √(250 × 0.3 × 0.7) = −15 / 7.2457 = −2.0702; phía trái: P = Φ(−2.07) = 0.0192. A nhân 2 dù H<sub>1</sub> một phía; B dùng p̂(1 − p̂) = 0.24 × 0.76 ở mẫu số (z = −2.2213); C = 1 − P.</p>
<p><strong>Câu 5.</strong> Kiểm định H<sub>0</sub>: μ = 100 với H<sub>1</sub>: μ &gt; 100; σ = 10, n = 25, α = 0.05 (z<sub>0.05</sub> = 1.645). Nếu μ thật là 105 thì xác suất sai lầm loại II β là?<br>A. 0.8038 &nbsp; B. 0.2946 &nbsp; C. 0.1962 &nbsp; D. 0.0500<br><strong>Đáp án: C.</strong> δ√n/σ = 5 × 5 / 10 = 2.5; β = Φ(1.645 − 2.5) = Φ(−0.855) = 0.1962. A là lực 1 − β; B dùng công thức hai phía cho bài một phía; D là α (nhầm β với α).</p>
<p><strong>Câu 6.</strong> Một kiểm định cho P-value = 0.04. Phát biểu nào ĐÚNG?<br>A. Xác suất H<sub>0</sub> đúng là 0.04. &nbsp; B. Nếu H<sub>0</sub> đúng thì xác suất thu được kết quả mẫu ít nhất cực đoan như đã quan sát là 0.04. &nbsp; C. Có 96% khả năng H<sub>1</sub> đúng. &nbsp; D. Kiểm định sai 4% số lần.<br><strong>Đáp án: B.</strong> Đó là định nghĩa của P-value. A là hiểu lầm kinh điển (đảo điều kiện: P(dữ liệu | H<sub>0</sub>) ≠ P(H<sub>0</sub> | dữ liệu)); C là 1 − P hiểu sai cùng kiểu; D nhầm với α.</p>
<pre><code class="language-python">import math
from tk import *

def Phi(x):
    return z_cdf(x)

# Câu 1: z0, H1: μ &gt; 30, σ = 4.2, n = 49, x̄ = 31.8
sigma, n, xbar, mu0 = 4.2, 49, 31.8, 30
z0 = (xbar - mu0) / (sigma / math.sqrt(n))
print("Câu 1: z0 =", round(z0, 4), "| quên √n:", round((xbar - mu0) / sigma, 4), "| chia n:", round((xbar - mu0) / (sigma / n), 4), "| mẫu số σ²/√n:", round((xbar - mu0) / (sigma ** 2 / math.sqrt(n)), 4))
# Câu 2: P-value hai phía, σ = 15, n = 36, x̄ = 96.25, μ0 = 100
z0 = (96.25 - 100) / (15 / math.sqrt(36))
print("Câu 2: z0 =", round(z0, 4), "| P hai phía =", round(2 * Phi(-abs(z0)), 4), "| một phía =", round(Phi(-abs(z0)), 4), "| Φ(|z0|) =", round(Phi(abs(z0)), 4), "| 1 - P hai phía =", round(1 - 2 * Phi(-abs(z0)), 4))
# Câu 3: t0, n = 20, x̄ = 48.2, s = 6, μ0 = 45, H1: μ &gt; 45, α = 0.01
n, xbar, s, mu0 = 20, 48.2, 6, 45
t0 = (xbar - mu0) / (s / math.sqrt(n))
print("Câu 3: t0 =", round(t0, 4), "| t_0.01,19 =", round(t_ppf(0.99, 19), 3), "-&gt; bác bỏ?", t0 &gt; t_ppf(0.99, 19), "| z_0.01 =", round(z_ppf(0.99), 3), "(nếu dùng nhầm z thì bác bỏ?", t0 &gt; z_ppf(0.99), ") | t0 nếu quên √n:", round((xbar - mu0) / (s / n), 4), "| t0 nếu chia s:", round((xbar - mu0) / s, 4))
# Câu 4: P-value kiểm định tỷ lệ, n = 250, x = 60, p0 = 0.30, H1: p &lt; 0.30
n, x, p0 = 250, 60, 0.30
z0 = (x - n * p0) / math.sqrt(n * p0 * (1 - p0))
ph = x / n
z_sai = (ph - p0) / math.sqrt(ph * (1 - ph) / n)
print("Câu 4: z0 =", round(z0, 4), "| P (trái) =", round(Phi(z0), 4), "| P hai phía =", round(2 * Phi(z0), 4), "| 1 - P =", round(1 - Phi(z0), 4), "| z sai (p̂ ở mẫu số) =", round(z_sai, 4), "-&gt; P =", round(Phi(z_sai), 4))
# Câu 5: β, H1: μ &gt; 100, σ = 10, n = 25, α = 0.05, μ thật = 105
sigma, n, mu0, mu1, alpha = 10, 25, 100, 105, 0.05
d = (mu1 - mu0) * math.sqrt(n) / sigma
beta = Phi(z_ppf(1 - alpha) - d)
za2 = z_ppf(1 - alpha / 2)
beta_hai = Phi(za2 - d) - Phi(-za2 - d)
print("Câu 5: δ√n/σ =", round(d, 4), "| β =", round(beta, 4), "| lực =", round(1 - beta, 4), "| β nếu dùng công thức HAI phía =", round(beta_hai, 4), "| α =", alpha)
# Câu 6: khái niệm P-value = 0.04 (không có phép tính)
print("Câu 6: đáp án B (P-value = P(thống kê ít nhất cực đoan như đã thấy | H0 đúng))")</code></pre>
<div class="out">Câu 1: z0 = 3.0 | quên √n: 0.4286 | chia n: 21.0 | mẫu số σ²/√n: 0.7143
Câu 2: z0 = -1.5 | P hai phía = 0.1336 | một phía = 0.0668 | Φ(|z0|) = 0.9332 | 1 - P hai phía = 0.8664
Câu 3: t0 = 2.3851 | t_0.01,19 = 2.539 -&gt; bác bỏ? False | z_0.01 = 2.326 (nếu dùng nhầm z thì bác bỏ? True ) | t0 nếu quên √n: 10.6667 | t0 nếu chia s: 0.5333
Câu 4: z0 = -2.0702 | P (trái) = 0.0192 | P hai phía = 0.0384 | 1 - P = 0.9808 | z sai (p̂ ở mẫu số) = -2.2213 -&gt; P = 0.0132
Câu 5: δ√n/σ = 2.5 | β = 0.1962 | lực = 0.8038 | β nếu dùng công thức HAI phía = 0.2946 | α = 0.05
Câu 6: đáp án B (P-value = P(thống kê ít nhất cực đoan như đã thấy | H0 đúng))</div>
<p><strong>(c) Mẹo làm nhanh và tự kiểm.</strong> P-value luôn nằm trong [0, 1]; P hai phía gấp đôi một phía (nhưng không vượt 1). z<sub>0</sub> mà |z<sub>0</sub>| &gt; 3 thì P rất nhỏ (dưới 0.002 một phía); |z<sub>0</sub>| &lt; 1 thì P một phía trên 0.16: ước lượng nhanh trước khi tra bảng. Dấu của z<sub>0</sub> phải khớp với H<sub>1</sub>: H<sub>1</sub> là &gt; mà z<sub>0</sub> âm thì không thể bác bỏ. Với t thì tới hạn lớn hơn z cùng α (n nhỏ). β và lực cộng lại bằng 1; tăng n thì β giảm.</p>
<p><strong>(d) Bẫy hay sai.</strong> Quên nhân 2 ở hai phía; dùng z<sub>α</sub> thay z<sub>α/2</sub>; dùng z thay t khi chỉ có s; p̂ thay p<sub>0</sub> ở mẫu số; viết "chấp nhận H<sub>0</sub>"; đọc P-value là xác suất H<sub>0</sub> đúng; nhầm β với α; làm tròn cỡ mẫu xuống. Luyện thêm đề thật tại <a href="/exam?course=MAS291">Phòng thi MAS291</a>.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Tình huống: đội backend triển khai thử (canary release) bản mới cho một phần nhỏ người dùng. Tỷ lệ lỗi 5xx lịch sử là 2% (số giả định). Họ phải trả lời: bản mới có làm lỗi tăng thật không, hay chỉ do may rủi? Đó chính là kiểm định tỷ lệ H<sub>0</sub>: p = 0.02 với H<sub>1</sub>: p &gt; 0.02. Quy trình thực tế: (1) đếm số yêu cầu và số lỗi bằng SQL (<code>SELECT COUNT(*), SUM(CASE WHEN status &gt;= 500 THEN 1 ELSE 0 END) FROM requests WHERE release = 'canary'</code>), (2) tính z<sub>0</sub> và P-value bằng Python hoặc Excel (<code>NORM.S.DIST(z, TRUE)</code> cho Φ; <code>T.DIST.RT</code> cho t), (3) đặt α trước rồi mới nhìn dữ liệu. Đoạn dưới cho thấy tác động của số yêu cầu n (số giả định):</p>
<pre><code class="language-python">import math
from tk import *

# Canary release (số giả định): tỉ lệ lỗi 5xx lịch sử p0 = 2%. Bản mới có đáng báo động không?
p0 = 0.02
print("Kiểm định H0: p = 0.02 với H1: p &gt; 0.02 (một phía phải)")
print("Cùng p̂ = 0.026, chỉ đổi số yêu cầu n:")
print("     n |  x | n·p0 |      z0 | P-value")
for n in (200, 500, 2000, 8000):
    x = round(0.026 * n)
    z0 = (x - n * p0) / math.sqrt(n * p0 * (1 - p0))
    P = 1 - z_cdf(z0)
    print(f"{n:6d} | {x:3d} | {n * p0:4.0f} | {z0:7.4f} | {P:.4f}")
print("--- cùng n = 2000, đổi p̂ ---")
for x in (44, 48, 52, 60):
    z0 = (x - 2000 * p0) / math.sqrt(2000 * p0 * (1 - p0))
    print("x =", x, " p̂ =", x / 2000, " z0 =", round(z0, 4), " P =", round(1 - z_cdf(z0), 4))</code></pre>
<div class="out">Kiểm định H0: p = 0.02 với H1: p &gt; 0.02 (một phía phải)
Cùng p̂ = 0.026, chỉ đổi số yêu cầu n:
     n |  x | n·p0 |      z0 | P-value
   200 |   5 |    4 |  0.5051 | 0.3068
   500 |  13 |   10 |  0.9583 | 0.1690
  2000 |  52 |   40 |  1.9166 | 0.0276
  8000 | 208 |  160 |  3.8333 | 0.0001
--- cùng n = 2000, đổi p̂ ---
x = 44  p̂ = 0.022  z0 = 0.6389  P = 0.2615
x = 48  p̂ = 0.024  z0 = 1.2778  P = 0.1007
x = 52  p̂ = 0.026  z0 = 1.9166  P = 0.0276
x = 60  p̂ = 0.03  z0 = 3.1944  P = 0.0007</div>
<p>Đọc kết quả: cùng tỷ lệ lỗi quan sát 2.6% (cao hơn 2%), nhưng với n = 200 thì P = 0.3068 (có thể chỉ may rủi), n = 2000 thì P = 0.0276, và n = 8000 thì P = 0.0001. Bảng thứ hai: ở n = 2000, từ 52 lỗi lên 60 lỗi, P giảm từ 0.0276 xuống 0.0007. Hai bài học. Một, "có ý nghĩa thống kê" phụ thuộc cả n lẫn độ lệch: n lớn thì độ lệch rất nhỏ cũng có P nhỏ. Hai, ý nghĩa thống kê khác ý nghĩa thực tế: 2.6% so với 2% có đáng giữ lại bản cũ hay không là quyết định của sản phẩm và chi phí, không phải của P-value. Trước khi chạy canary, đội nên tính n cần thiết cho lực 0.8–0.9 (công thức ở bài này) thay vì dừng khi "P đủ nhỏ" — dừng sớm theo kiểu đó làm báo động giả tăng lên.</p>
<p>Phần nền này có ở khoá Statistics &amp; Data Science: muốn hiểu sâu P-value đúng và sai thế nào, xem <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-2-p-value-dung-sai">bài 5.2</a>; về lực và cỡ mẫu, xem <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-4-luc-co-mau">bài 5.4</a>.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"P-value nghĩa là gì? Giải thích cho người không học thống kê."</strong> — Trả lời: "Giả sử bản mới KHÔNG khác bản cũ. P-value là xác suất mình vẫn thấy sự khác biệt lớn bằng (hoặc hơn) cái đã thấy chỉ do may rủi. Nhỏ nghĩa là 'khó mà do may rủi', nên mình nghi giả thuyết 'không khác'. Nó không phải xác suất giả thuyết đúng."</li>
<li><strong>"Chạy 20 chỉ số, một cái có P = 0.04. Có tin không?"</strong> — Trả lời: "Dè dặt. Với 20 kiểm định ở mức 5%, xác suất có ít nhất một cái 'có ý nghĩa' do may rủi là khoảng 64%. Mình sẽ hiệu chỉnh (chia α cho số kiểm định, hoặc kiểm tra lại trên dữ liệu mới) trước khi kết luận."</li>
<li><strong>"Kết quả 'không có ý nghĩa thống kê' thì kết luận là hai bản như nhau?"</strong> — Trả lời: "Không. Chỉ là chưa đủ bằng chứng để nói khác. Có thể do mẫu nhỏ nên lực thấp. Mình sẽ tính lực hoặc cỡ mẫu cần thiết để xem thử nghiệm có đủ khả năng phát hiện độ lệch mình quan tâm không."</li>
</ul>

<h3>★ Nâng cao / ngoài giáo trình (không thi)</h3>
<ul>
<li><strong>Hai trường phái:</strong> Fisher (1925, <em>Statistical Methods for Research Workers</em>) dùng P-value như thước đo bằng chứng; Neyman và Pearson (1933) đặt khung hai sai lầm α, β và quyết định "bác bỏ / không bác bỏ". Sách giáo khoa trộn cả hai: bạn đã làm cả hai trong chương này.</li>
<li><strong>Tuyên bố của Hội Thống kê Mỹ (ASA) năm 2016</strong> về P-value nhấn mạnh: P-value không phải xác suất giả thuyết đúng, và không nên chỉ dựa vào ngưỡng 0.05. Bài 5.2 của khoá Statistics &amp; Data Science nói kỹ hơn.</li>
<li><strong>Kiểm định nhị thức chính xác</strong> (mục Thử thách thêm) và hiệu chỉnh liên tục cho tỷ lệ khi n nhỏ.</li>
<li><strong>Phân tích lực:</strong> chọn n trước khi thu dữ liệu cho lực 0.8–0.9; ở Mốc dự án 7 bạn đã đếm lực bằng mô phỏng. Khi H<sub>0</sub> sai chỉ một chút (δ nhỏ) thì cần n rất lớn: n tỉ lệ với 1/δ².</li>
<li>Kiểm định bội (Bonferroni, tỉ lệ phát hiện sai) và p-hacking: dừng khi P đủ nhỏ hay thử nhiều cách chia dữ liệu đều làm α thật lớn hơn α danh nghĩa.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tình huống: thời gian build CI của dự án SWP391 (số giả định) vốn là 120 giây. Sau khi tối ưu, đo 36 lần được x̄ = 114 giây, s = 18 giây. Trên giấy, kiểm định H<sub>1</sub>: μ &lt; 120 ở α = 0.05 (σ chưa biết nên dùng t, t<sub>0.05,35</sub> = 1.69).</li>
<li>Trong 150 build có 27 build thất bại. Nhóm tin tỷ lệ thất bại lịch sử là 0.15. Kiểm định H<sub>1</sub>: p &gt; 0.15 (z<sub>0.05</sub> = 1.645).</li>
<li>Coi σ ≈ 18 là đã biết: cần bao nhiêu lần đo để kiểm định phía trái ở α = 0.05 đạt lực 0.90 khi μ thật là 112 (z<sub>0.05</sub> = 1.645, z<sub>0.10</sub> = 1.28)?</li>
<li>Chạy chương trình dưới và đối chiếu từng đáp số.</li>
</ol><p><strong>Đạt khi:</strong> bạn tính tay ra t<sub>0</sub> = −2.0 (tới hạn −1.69 nên bác bỏ, P ≈ 0.0267); p̂ = 0.18, z<sub>0</sub> = 4.5 / √19.125 = 1.029 và P ≈ 0.1517 (không bác bỏ); n = (1.645 + 1.28)² × 324 / 64 ≈ 43.31 (Python 43.354) → 44 — rồi giải thích được vì sao ở câu 3 ta làm tròn LÊN chứ không về 43.</p></div>
<pre><code class="language-python">import math
from tk import *

# Thực hành: thời gian build CI của đồ án SWP391 (số giả định)
n, xbar, s, mu0 = 36, 114, 18, 120
t0 = (xbar - mu0) / (s / math.sqrt(n))
print("1) t0 =", round(t0, 4), " t_0.05,35 =", round(t_ppf(0.95, 35), 3), " P (trái) =", round(t_cdf(t0, 35), 4))
n, x, p0 = 150, 27, 0.15
z0 = (x - n * p0) / math.sqrt(n * p0 * (1 - p0))
print("2) p̂ =", x / n, " n·p0 =", n * p0, " z0 =", round(z0, 4), " P (phải) =", round(1 - z_cdf(z0), 4))
sigma, delta = 18, 8
nn = (z_ppf(0.95) + z_ppf(0.90)) ** 2 * sigma ** 2 / delta ** 2
print("3) n cho lực 0.90 khi μ thật = 112:", round(nn, 3), "-&gt; làm tròn lên", math.ceil(nn))</code></pre>
<div class="out">1) t0 = -2.0  t_0.05,35 = 1.69  P (trái) = 0.0267
2) p̂ = 0.18  n·p0 = 22.5  z0 = 1.029  P (phải) = 0.1517
3) n cho lực 0.90 khi μ thật = 112: 43.354 -&gt; làm tròn lên 44</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">null / alternative hypothesis (giả thuyết không / giả thuyết đối)</span><span class="v">H<sub>0</sub> có dấu "="; H<sub>1</sub> là điều muốn tìm bằng chứng; một phía hoặc hai phía.</span></div>
<div class="kv"><span class="k">test statistic (thống kê kiểm định)</span><span class="v">z<sub>0</sub> hoặc t<sub>0</sub>: số bước chân x̄ cách μ<sub>0</sub> tính bằng sai số chuẩn.</span></div>
<div class="kv"><span class="k">significance level α (mức ý nghĩa)</span><span class="v">xác suất sai lầm loại I tối đa ta chấp nhận, chọn trước khi nhìn dữ liệu.</span></div>
<div class="kv"><span class="k">critical value / rejection region (giá trị tới hạn / miền bác bỏ)</span><span class="v">z<sub>α</sub>, z<sub>α/2</sub>, t<sub>α,ν</sub>; thống kê rơi vào miền này thì bác bỏ H<sub>0</sub>.</span></div>
<div class="kv"><span class="k">P-value (giá trị P)</span><span class="v">xác suất, nếu H<sub>0</sub> đúng, thấy kết quả ít nhất cực đoan như đã quan sát; bác bỏ khi P ≤ α.</span></div>
<div class="kv"><span class="k">Type I / Type II error (sai lầm loại I / II)</span><span class="v">bác bỏ H<sub>0</sub> đúng (xác suất α) / không bác bỏ H<sub>0</sub> sai (xác suất β).</span></div>
<div class="kv"><span class="k">power, 1 − β (lực)</span><span class="v">xác suất bác bỏ H<sub>0</sub> khi nó sai; tăng theo n và |δ|.</span></div>
<div class="kv"><span class="k">fail to reject H<sub>0</sub> (không bác bỏ H<sub>0</sub>)</span><span class="v">chưa đủ bằng chứng; KHÔNG có nghĩa H<sub>0</sub> đúng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Mọi bài chương 8 đi qua bảy bước: tham số, H<sub>0</sub>, H<sub>1</sub>, α, thống kê kiểm định, luật bác bỏ, thay số và kết luận bằng lời.</li>
<li>Ba thống kê: z<sub>0</sub> = (x̄ − μ<sub>0</sub>)/(σ/√n), t<sub>0</sub> = (x̄ − μ<sub>0</sub>)/(s/√n) với ν = n − 1, và z<sub>0</sub> tỷ lệ với p<sub>0</sub> ở mẫu số; chọn theo "đề cho σ, chỉ cho s, hay là tỷ lệ".</li>
<li>H<sub>1</sub> quyết định phía: &gt; phải, &lt; trái, ≠ hai phía (tới hạn dùng α/2, P nhân 2); bác bỏ khi thống kê vượt tới hạn hoặc khi P ≤ α — hai cách luôn cùng kết luận.</li>
<li>α là xác suất báo động giả, β là xác suất bỏ sót, lực = 1 − β; tăng n làm β giảm; chạy k kiểm định thì báo động giả tích lại: 1 − (1 − α)<sup>k</sup>.</li>
<li>"Không bác bỏ" không phải "chấp nhận H<sub>0</sub>", và P-value không phải xác suất H<sub>0</sub> đúng; dùng z thay t ở n nhỏ đẩy báo động giả lên cao hơn nhiều so với 0.05 (tới hơn gấp đôi ở n = 5, khoảng 1.6 lần ở n = 10).</li>
<li>Mốc dự án 7: đếm báo động giả và lực trên chính bộ dữ liệu của bạn; dữ liệu lệch với mẫu nhỏ làm α thật cao hơn 0.05.</li>
</ul>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Python statistics — tài liệu chính thức</span><span class="lc-sub">NormalDist, mean, stdev: các hàm dùng để làm kiểm định trong bài.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/P-value" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">P-value — Wikipedia</span><span class="lc-sub">Định nghĩa P-value và các hiểu lầm hay gặp (tiếng Anh, để quen từ vựng đề thi).</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Type_I_and_type_II_errors" target="_blank" rel="noopener">
  <span class="lc-ico">⚖️</span>
  <span class="lc-body"><span class="lc-title">Type I and type II errors — Wikipedia</span><span class="lc-sub">Bảng 2×2 của hai loại sai lầm với nhiều ví dụ.</span></span>
</a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-4-luc-co-mau">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Statistics &amp; Data Science — bài 5.4: lực kiểm định và cỡ mẫu</span><span class="lc-sub">Muốn học sâu hơn: tính lực, chọn cỡ mẫu trước khi thu dữ liệu.</span></span>
</a>
<a class="link-card" href="/exam?course=MAS291">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAS291</span><span class="lc-sub">Luyện đề PT/FE thật; chọn các câu về kiểm định giả thuyết.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.7 — Chapter 8 quiz|||8.7 — Kiểm tra Chương 8",
      slug: "mas291-d8-7-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu kiểm tra Chương 8: đặt H₀ và H₁, sai lầm loại I/II và tính β, kiểm định z, P-value, kiểm định t, đọc bảng t và kiểm định tỷ lệ.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 8 · Lesson 8.7 · Quiz — Montgomery Ch9: hypothesis testing (FLM sessions 41–46)</span>
<h2>Eight questions that show whether hypothesis testing really stuck</h2>
<p class="lead">Questions 1–2 follow lesson 8.2 (H₀/H₁, Type I/II errors and β), questions 3–4 follow lesson 8.3 (z-test and P-value), questions 5–6 follow lesson 8.4 (t-test and reading the t table) and questions 7–8 follow lesson 8.5 (proportion tests). They mirror Progress Test and Final Exam items. Work each one on paper first, then pick an option.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can turn English wording into H₀ (always with =) and H₁ (≠, &gt;, or &lt;), and I never put the sample mean x̄ or sample proportion p̂ into a hypothesis.</li>
<li>I can distinguish Type I error (α, rejecting a true H₀) from Type II error (β, failing to reject a false H₀), and compute β = Φ(z<sub>α</sub> − δ√n/σ) and power 1 − β for a one-sided z-test.</li>
<li>I can compute z₀ = (x̄ − μ₀)/(σ/√n), find a one-sided or two-sided P-value (remembering to double the tail for ≠), and compare P-value with α.</li>
<li>I know what a P-value is NOT: it is not P(H₀ is true), and rejecting H₀ at α in a two-sided test is equivalent to μ₀ lying outside the (1 − α) confidence interval.</li>
<li>I can run a t-test when σ is unknown: t₀ = (x̄ − μ₀)/(s/√n) with ν = n − 1 degrees of freedom, and bound the P-value between two columns of the t table.</li>
<li>I can run a large-sample proportion test using p₀ (NOT p̂) in the standard error √(p₀(1 − p₀)/n), and pick z<sub>α</sub> for one-sided tests versus z<sub>α/2</sub> for two-sided tests.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — the most-missed mistakes: putting p̂ in the denominator of a proportion test (questions 7–8) and using z instead of t when σ is unknown (question 5).</strong> A confidence interval does not assume a value of p, so it uses p̂(1 − p̂)/n; a hypothesis test assumes H₀: p = p₀ is true, so it MUST use p₀(1 − p₀)/n. Similarly, when n = 16 and only s is known, comparing |t₀| = 2.05 against z<sub>0.025</sub> = 1.960 flips the conclusion from "fail to reject H₀" to "reject H₀". Before touching a calculator, check: "am I testing under H₀, and is σ actually known?"</p></div>
<h3>The chapter in one line</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">8.2</span><span class="lz-t">Logic, α &amp; β</span><span class="lz-d">Write H₀ (=) and H₁; Type I (α), Type II (β), power 1 − β; "fail to reject" ≠ "accept H₀".</span></div>
<div class="lz-step"><span class="lz-k">8.3</span><span class="lz-t">z-test (σ known)</span><span class="lz-d">z₀ = (x̄ − μ₀)/(σ/√n); critical value or P-value (double for ≠); dual to two-sided CI.</span></div>
<div class="lz-step"><span class="lz-k">8.4</span><span class="lz-t">t-test (σ unknown)</span><span class="lz-d">t₀ = (x̄ − μ₀)/(s/√n), ν = n − 1; read P-value bounds from row n − 1 of the t table.</span></div>
<div class="lz-step"><span class="lz-k">8.5</span><span class="lz-t">Proportion z-test</span><span class="lz-d">z₀ = (p̂ − p₀)/√(p₀(1 − p₀)/n) under np₀ &gt; 5 and n(1 − p₀) &gt; 5; always use p₀ in SE.</span></div>
<div class="lz-step"><span class="lz-k">Next</span><span class="lz-t">Chapter 9 — two-sample inference</span><span class="lz-d">Same test logic, extended to comparing μ₁ − μ₂ and p₁ − p₂ (Montgomery Ch10).</span></div>
</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Questions 1–2</span><span class="lz-v">Lesson 8.2 — setting H₀/H₁ from wording; Type II error β and power.</span></div>
<div class="lz-layer"><span class="lz-k">Questions 3–4</span><span class="lz-v">Lesson 8.3 — two-sided z₀ and P-value; interpreting P-value and CI duality.</span></div>
<div class="lz-layer"><span class="lz-k">Questions 5–6</span><span class="lz-v">Lesson 8.4 — two-sided t-test decision (ν = n − 1); bounding P-value from the t table.</span></div>
<div class="lz-layer"><span class="lz-k">Questions 7–8</span><span class="lz-v">Lesson 8.5 — proportion z₀ with p₀ in SE; one-sided critical value at α = 0.02 and decision.</span></div>
</div>
<h3>Keywords that tell you which method</h3>
<table><thead><tr><th>Keyword in the question</th><th>What it signals</th></tr></thead><tbody><tr><td>differs from / changed / not equal to</td><td>two-sided H₁ (≠): use z<sub>α/2</sub> or t<sub>α/2,n−1</sub>, and double the tail area for P-value.</td></tr><tr><td>exceeds / greater than / longer than / more than</td><td>right-tailed H₁ (&gt;): reject when test statistic &gt; +critical value; P = upper tail.</td></tr><tr><td>fewer than / less than / below / under</td><td>left-tailed H₁ (&lt;): reject when test statistic &lt; −critical value; P = lower tail.</td></tr><tr><td>at most μ₀ (claim) + suspects higher</td><td>H₀: μ = μ₀ vs H₁: μ &gt; μ₀ (H₀ always holds =; never put x̄ in H₀ or H₁).</td></tr><tr><td>known σ / population standard deviation</td><td>z-test for a mean: z₀ = (x̄ − μ₀)/(σ/√n).</td></tr><tr><td>sample standard deviation s / σ unknown, normal</td><td>t-test for a mean: t₀ = (x̄ − μ₀)/(s/√n) with ν = n − 1 degrees of freedom.</td></tr><tr><td>proportion / "X out of n"</td><td>large-sample z-test: z₀ = (p̂ − p₀)/√(p₀(1 − p₀)/n) — p₀ in the denominator.</td></tr><tr><td>Type II error β / power</td><td>β = P(fail to reject H₀ | true μ ≠ μ₀); power = 1 − β.</td></tr></tbody></table>
<p>Every answer in this quiz was verified with Python (see <code>01-quiz.py</code> in the lesson materials). Stuck on a question? Re-read the lesson named in the flow above, or go deeper into applied testing in the Statistics &amp; Data Science course below.</p>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-6-lab"><span class="lc-ico">🧪</span><span class="lc-body"><span class="lc-title">Lesson 8.6 — Chapter 8 exercises</span><span class="lc-sub">Full worked problems and Project Milestone 7 if the quiz exposed a weak spot.</span></span></a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-1-logic-kiem-dinh"><span class="lc-ico">📊</span><span class="lc-body"><span class="lc-title">Statistics &amp; Data Science — Lesson 5.1: Hypothesis testing logic</span><span class="lc-sub">Go deeper on how hypothesis tests, P-values and multiple testing are used on the job.</span></span></a>
<a class="link-card" href="/exam?course=MAS291"><span class="lc-ico">📝</span><span class="lc-body"><span class="lc-title">Practice exams for MAS291</span><span class="lc-sub">More real-style Progress Test 3 and Final Exam questions.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 8 · Bài 8.7 · Kiểm tra — Montgomery Ch9: kiểm định giả thuyết (FLM buổi 41–46)</span>
<h2>Tám câu cho thấy kiểm định giả thuyết đã thật sự đọng lại chưa</h2>
<p class="lead">Câu 1–2 theo bài 8.2 (H₀/H₁, sai lầm loại I/II và β), câu 3–4 theo bài 8.3 (kiểm định z và P-value), câu 5–6 theo bài 8.4 (kiểm định t và đọc bảng t) và câu 7–8 theo bài 8.5 (kiểm định tỷ lệ). Các câu sát dạng Progress Test 3 và Final Exam. Hãy tự tính từng câu ra giấy trước rồi mới chọn phương án.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi chuyển được câu chữ tiếng Anh thành giả thuyết không H₀ (null hypothesis, luôn có dấu =) và giả thuyết đối H₁ (alternative hypothesis, dấu ≠, &gt; hoặc &lt;), và không bao giờ đưa trung bình mẫu x̄ hay tỷ lệ mẫu p̂ vào giả thuyết.</li>
<li>Tôi phân biệt được sai lầm loại I (Type I error, xác suất α — đọc là an-pha: bác bỏ H₀ khi H₀ đúng) với sai lầm loại II (Type II error, xác suất β — đọc là bê-ta: không bác bỏ H₀ khi H₀ sai), và tính được β = Φ(z<sub>α</sub> − δ√n/σ) cùng lực kiểm định (power) 1 − β.</li>
<li>Tôi tính được thống kê kiểm định z₀ = (x̄ − μ₀)/(σ/√n) (μ₀ đọc là muy-không), tính P-value một phía hoặc hai phía (nhớ nhân 2 cho dấu ≠), và so P-value với α.</li>
<li>Tôi hiểu P-value KHÔNG là gì: nó không phải xác suất H₀ đúng; và bác bỏ H₀ ở mức α trong kiểm định hai phía tương đương với việc μ₀ nằm ngoài khoảng tin cậy (1 − α).</li>
<li>Tôi làm được kiểm định t khi chưa biết σ: t₀ = (x̄ − μ₀)/(s/√n) với bậc tự do (degrees of freedom) ν = n − 1 (ν đọc là nuy), và chặn được khoảng P-value từ bảng t.</li>
<li>Tôi làm được kiểm định tỷ lệ mẫu lớn bằng p₀ (KHÔNG dùng p̂) trong sai số chuẩn √(p₀(1 − p₀)/n), và chọn đúng z<sub>α</sub> cho một phía so với z<sub>α/2</sub> cho hai phía.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — hai lỗi hay mất điểm nhất: thay p̂ vào mẫu số khi kiểm định tỷ lệ (câu 7–8) và dùng z thay cho t khi σ chưa biết (câu 5).</strong> Khoảng tin cậy không giả định trước p nên dùng p̂(1 − p̂)/n; còn kiểm định giả sử H₀: p = p₀ đúng nên BẮT BUỘC dùng p₀(1 − p₀)/n. Tương tự, với n = 16 và chỉ có s, so |t₀| = 2.05 với z<sub>0.025</sub> = 1.960 sẽ đảo ngược kết luận từ "không bác bỏ H₀" sang "bác bỏ H₀". Trước khi bấm máy, hãy tự hỏi: "mình đang kiểm định dưới H₀ đúng không, và σ có thật sự đã biết không?"</p></div>
<h3>Mạch chương 8 trong một dòng</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">8.2</span><span class="lz-t">Logic, α &amp; β</span><span class="lz-d">Đặt H₀ (=) và H₁; sai lầm loại I (α), loại II (β), lực 1 − β; "không bác bỏ" ≠ "chấp nhận H₀".</span></div>
<div class="lz-step"><span class="lz-k">8.3</span><span class="lz-t">Kiểm định z (biết σ)</span><span class="lz-d">z₀ = (x̄ − μ₀)/(σ/√n); giá trị tới hạn hoặc P-value (nhân 2 với ≠); đối ngẫu với khoảng tin cậy hai phía.</span></div>
<div class="lz-step"><span class="lz-k">8.4</span><span class="lz-t">Kiểm định t (chưa biết σ)</span><span class="lz-d">t₀ = (x̄ − μ₀)/(s/√n), ν = n − 1; đọc khoảng chặn P-value ở hàng n − 1 của bảng t.</span></div>
<div class="lz-step"><span class="lz-k">8.5</span><span class="lz-t">Kiểm định tỷ lệ</span><span class="lz-d">z₀ = (p̂ − p₀)/√(p₀(1 − p₀)/n) khi np₀ &gt; 5 và n(1 − p₀) &gt; 5; luôn dùng p₀ ở mẫu số.</span></div>
<div class="lz-step"><span class="lz-k">Tiếp</span><span class="lz-t">Chương 9 — suy luận hai mẫu</span><span class="lz-d">Cùng logic kiểm định, mở rộng sang so sánh μ₁ − μ₂ và p₁ − p₂ (Montgomery Ch10).</span></div>
</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Câu 1–2</span><span class="lz-v">Bài 8.2 — đặt H₀/H₁ từ câu chữ đề; sai lầm loại II β và lực kiểm định.</span></div>
<div class="lz-layer"><span class="lz-k">Câu 3–4</span><span class="lz-v">Bài 8.3 — thống kê z₀ và P-value hai phía; diễn giải P-value và đối ngẫu khoảng tin cậy.</span></div>
<div class="lz-layer"><span class="lz-k">Câu 5–6</span><span class="lz-v">Bài 8.4 — quyết định kiểm định t hai phía (ν = n − 1); chặn khoảng P-value từ bảng t.</span></div>
<div class="lz-layer"><span class="lz-k">Câu 7–8</span><span class="lz-v">Bài 8.5 — tính z₀ tỷ lệ dùng p₀ ở mẫu số; giá trị tới hạn một phía ở α = 0.02 và kết luận.</span></div>
</div>
<h3>Từ khoá báo hiệu phương pháp</h3>
<table><thead><tr><th>Từ khoá trong đề</th><th>Báo hiệu</th></tr></thead><tbody><tr><td>differs from / changed / not equal to</td><td>khác với / thay đổi / không bằng: kiểm định hai phía H₁ (≠); dùng z<sub>α/2</sub> hoặc t<sub>α/2,n−1</sub>, nhớ nhân đôi đuôi khi tính P-value.</td></tr><tr><td>exceeds / greater than / longer than / more than</td><td>vượt quá / lớn hơn / lâu hơn: một phía phải H₁ (&gt;); bác bỏ khi thống kê &gt; +giá trị tới hạn; P = đuôi phải.</td></tr><tr><td>fewer than / less than / below / under</td><td>ít hơn / nhỏ hơn / thấp hơn: một phía trái H₁ (&lt;); bác bỏ khi thống kê &lt; −giá trị tới hạn; P = đuôi trái.</td></tr><tr><td>at most μ₀ (quảng cáo) + nghi ngờ cao hơn</td><td>không quá μ₀: H₀: μ = μ₀ đối với H₁: μ &gt; μ₀ (H₀ luôn giữ dấu =; không đưa x̄ vào giả thuyết).</td></tr><tr><td>known σ / population standard deviation</td><td>đã biết σ / độ lệch chuẩn tổng thể: kiểm định z cho trung bình, z₀ = (x̄ − μ₀)/(σ/√n).</td></tr><tr><td>sample standard deviation s / σ unknown, normal</td><td>độ lệch chuẩn mẫu s / chưa biết σ, tổng thể chuẩn: kiểm định t, t₀ = (x̄ − μ₀)/(s/√n), ν = n − 1.</td></tr><tr><td>proportion / "X out of n"</td><td>tỷ lệ / "X trong n": kiểm định z mẫu lớn, z₀ = (p̂ − p₀)/√(p₀(1 − p₀)/n) — dùng p₀ ở mẫu số.</td></tr><tr><td>Type II error β / power</td><td>sai lầm loại II β / lực kiểm định: β = P(không bác bỏ H₀ | μ thật ≠ μ₀); lực = 1 − β.</td></tr></tbody></table>
<p>Mọi đáp án của bài kiểm tra này đã được kiểm bằng Python (tệp <code>01-quiz.py</code> trong tài liệu bài). Kẹt ở câu nào thì đọc lại bài tương ứng trong mạch trên; muốn học sâu hơn cách dùng kiểm định và P-value khi đi làm, xem tiếp khoá Statistics &amp; Data Science bên dưới.</p>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-6-lab"><span class="lc-ico">🧪</span><span class="lc-body"><span class="lc-title">Bài 8.6 — Bài tập chương 8</span><span class="lc-sub">Bài dài hơn có lời giải từng bước và Mốc dự án 7, nếu quiz lộ ra chỗ yếu.</span></span></a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-1-logic-kiem-dinh"><span class="lc-ico">📊</span><span class="lc-body"><span class="lc-title">Statistics &amp; Data Science — Bài 5.1: Logic kiểm định</span><span class="lc-sub">Muốn học sâu: cách dùng kiểm định, P-value và kiểm định bội trong công việc thực tế.</span></span></a>
<a class="link-card" href="/exam?course=MAS291"><span class="lc-ico">📝</span><span class="lc-body"><span class="lc-title">Phòng thi MAS291</span><span class="lc-sub">Thêm câu Progress Test 3 và Final Exam kiểu đề thật.</span></span></a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 900,
        "questions": [
          {
            "question": "A power-bank maker claims its product takes at most 150 minutes on average to reach a full charge. A testing team suspects the true mean charge time is longer and measures 32 units, getting a sample mean x̄ = 156 minutes. Which null and alternative hypotheses match Montgomery's convention?|||Một hãng sạc dự phòng quảng cáo thời gian sạc đầy trung bình không quá 150 phút (at most 150 minutes). Một nhóm kiểm thử nghi ngờ thời gian sạc trung bình thực tế lâu hơn và đo 32 cục sạc thấy trung bình mẫu x̄ = 156 phút. Cặp giả thuyết không (H₀) và giả thuyết đối (H₁) nào đúng theo quy ước Montgomery?",
            "options": [
              "H₀: μ = 150, H₁: μ < 150|||H₀: μ = 150, H₁: μ < 150",
              "H₀: μ = 150, H₁: μ ≠ 150|||H₀: μ = 150, H₁: μ ≠ 150",
              "H₀: μ = 150, H₁: μ > 150|||H₀: μ = 150, H₁: μ > 150",
              "H₀: μ > 150, H₁: μ = 150|||H₀: μ > 150, H₁: μ = 150"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: Under Montgomery's convention (section 9.1), H₀ always carries the equality sign (=), and the claim we want evidence for — that charge time is longer than 150 — goes into H₁: μ > 150. The sample mean x̄ = 156 never enters the hypotheses. Option A flips the direction to <; option B ignores the one-sided wording \"longer\" and uses ≠; option D swaps H₀ and H₁.|||VI: Theo quy ước Montgomery (mục 9.1), H₀ luôn mang dấu bằng (=), còn điều cần tìm bằng chứng — thời gian sạc lâu hơn 150 phút — đặt vào H₁: μ > 150. Trung bình mẫu x̄ = 156 không bao giờ đưa vào giả thuyết. Phương án A đảo ngược chiều sang <; phương án B bỏ qua từ khoá một phía \"lâu hơn\" để dùng ≠; phương án D tráo chỗ H₀ và H₁."
          },
          {
            "question": "A one-sided z-test checks H₀: μ = 80 MPa against H₁: μ > 80 MPa for cable strength, with known σ = 10 MPa, sample size n = 25, and α = 0.025 (z0.025 = 1.96). If the true mean is μ = 85 MPa, what is the Type II error probability β (failing to reject H₀ when μ = 85)? Use Φ(−0.54) = 0.2946 and Φ(1.46) = 0.9279.|||Một kiểm định z một phía kiểm tra H₀: μ = 80 MPa đối với H₁: μ > 80 MPa cho độ bền cáp, biết σ = 10 MPa, cỡ mẫu n = 25 và mức ý nghĩa α = 0.025 (z0.025 = 1.96). Nếu trung bình thật là μ = 85 MPa, xác suất mắc sai lầm loại II (Type II error) β — không bác bỏ H₀ khi μ = 85 — bằng bao nhiêu? Cho Φ(−0.54) = 0.2946 và Φ(1.46) = 0.9279.",
            "options": [
              "0.2946|||0.2946",
              "0.7054|||0.7054",
              "0.9279|||0.9279",
              "0.0250|||0.0250"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: SE = σ/√n = 10/5 = 2 and δ = μ − μ₀ = 85 − 80 = 5. For an upper-tail z-test, β = Φ(zα − δ√n/σ) = Φ(1.96 − 5/2) = Φ(−0.54) = 0.2946. 0.7054 is the most tempting wrong option: it is the power 1 − β, not β; 0.9279 forgets √n and computes Φ(1.96 − 5/10) = Φ(1.46); 0.0250 confuses β with the significance level α.|||VI: SE = σ/√n = 10/5 = 2 và δ = μ − μ₀ = 85 − 80 = 5. Với kiểm định z phía phải, β = Φ(zα − δ√n/σ) = Φ(1.96 − 5/2) = Φ(−0.54) = 0.2946. 0.7054 là phương án hấp dẫn nhất nhưng sai: đó là lực kiểm định (power) 1 − β chứ không phải β; 0.9279 quên √n nên tính Φ(1.96 − 5/10) = Φ(1.46); 0.0250 nhầm β với mức ý nghĩa α."
          },
          {
            "question": "A background job has a design mean runtime of μ₀ = 400 ms with known population standard deviation σ = 24 ms. A random sample of n = 36 runs gives x̄ = 409 ms. For the two-sided test H₀: μ = 400 versus H₁: μ ≠ 400, find the test statistic z₀ and the P-value (Φ(2.25) = 0.9878).|||Một tác vụ nền có thời gian chạy thiết kế trung bình μ₀ = 400 ms với độ lệch chuẩn tổng thể đã biết σ = 24 ms. Mẫu ngẫu nhiên n = 36 lượt chạy cho trung bình x̄ = 409 ms. Với kiểm định hai phía H₀: μ = 400 đối với H₁: μ ≠ 400, tìm thống kê kiểm định z₀ và P-value (cho Φ(2.25) = 0.9878).",
            "options": [
              "z₀ = 2.25, P-value = 0.0122|||z₀ = 2.25, P-value = 0.0122",
              "z₀ = 2.25, P-value = 0.9878|||z₀ = 2.25, P-value = 0.9878",
              "z₀ = 0.375, P-value = 0.7077|||z₀ = 0.375, P-value = 0.7077",
              "z₀ = 2.25, P-value = 0.0244|||z₀ = 2.25, P-value = 0.0244"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: SE = 24/√36 = 4, so z₀ = (409 − 400)/4 = 2.25. Because H₁ is two-sided (≠), P-value = 2·[1 − Φ(2.25)] = 2·(1 − 0.9878) = 0.0244. Option A (0.0122) is the classic trap of forgetting to double the tail area for a two-sided test; option B takes Φ(2.25) instead of the upper tail 1 − Φ(2.25); option C divides by σ instead of σ/√n.|||VI: SE = 24/√36 = 4 nên z₀ = (409 − 400)/4 = 2.25. Vì H₁ là hai phía (≠) nên P-value = 2·[1 − Φ(2.25)] = 2·(1 − 0.9878) = 0.0244. Phương án A (0.0122) là bẫy kinh điển do quên nhân đôi diện tích đuôi ở kiểm định hai phía; phương án B lấy thẳng Φ(2.25) thay vì đuôi phải 1 − Φ(2.25); phương án C chia cho σ thay vì σ/√n."
          },
          {
            "question": "A two-sided test of H₀: μ = 500 against H₁: μ ≠ 500 at α = 0.05 produces P-value = 0.032. Which conclusion and interpretation are correct?|||Một kiểm định hai phía H₀: μ = 500 đối với H₁: μ ≠ 500 ở mức ý nghĩa α = 0.05 cho kết quả P-value = 0.032. Kết luận và diễn giải nào sau đây ĐÚNG?",
            "options": [
              "Reject H₀ at α = 0.05; there is a 0.032 probability that H₀ is true, and the 95% confidence interval for μ may still contain 500.|||Bác bỏ H₀ ở mức α = 0.05; xác suất để H₀ đúng là 0.032, và khoảng tin cậy 95% cho μ vẫn có thể chứa 500.",
              "Reject H₀ at α = 0.05; if H₀ were true, the probability of seeing a result at least this extreme is 0.032, and the 95% two-sided confidence interval for μ does not contain 500.|||Bác bỏ H₀ ở mức α = 0.05; nếu H₀ đúng, xác suất thu được kết quả cực đoan ít nhất bằng mẫu này là 0.032, và khoảng tin cậy hai phía 95% cho μ không chứa 500.",
              "Fail to reject H₀ because 0.032 < 0.05; H₀ is proven true, and the 95% two-sided confidence interval for μ contains 500.|||Không bác bỏ H₀ vì 0.032 < 0.05; H₀ được chứng minh là đúng, và khoảng tin cậy hai phía 95% cho μ chứa 500.",
              "Reject H₀ at α = 0.05; the Type II error probability β is 0.032, and the 95% two-sided confidence interval for μ contains 500.|||Bác bỏ H₀ ở mức α = 0.05; xác suất sai lầm loại II β bằng 0.032, và khoảng tin cậy hai phía 95% cho μ chứa 500."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: Since P-value = 0.032 ≤ α = 0.05, we reject H₀. By definition, P-value assumes H₀ is true and measures how extreme the sample is; equivalently, a two-sided test at α = 0.05 rejects μ₀ = 500 if and only if 500 lies outside the 95% confidence interval. Option A is the most tempting mistake: P-value is NOT P(H₀ is true); option C reverses the decision rule and wrongly claims H₀ can be proven true; option D confuses P-value with β.|||VI: Vì P-value = 0.032 ≤ α = 0.05 nên ta bác bỏ H₀. Theo định nghĩa, P-value giả sử H₀ đúng và đo độ cực đoan của mẫu; đồng thời kiểm định hai phía ở α = 0.05 bác bỏ μ₀ = 500 khi và chỉ khi 500 nằm ngoài khoảng tin cậy 95%. Phương án A là lỗi hấp dẫn nhất: P-value KHÔNG phải P(H₀ đúng); phương án C đảo ngược luật bác bỏ và nói sai rằng chứng minh được H₀ đúng; phương án D nhầm P-value với β."
          },
          {
            "question": "A random sample of n = 16 coffee bags from a normal population has mean weight x̄ = 246.72 g and sample standard deviation s = 6.40 g (σ unknown). Test H₀: μ = 250 g against H₁: μ ≠ 250 g at α = 0.05. Given t0.025,15 = 2.131, t0.05,15 = 1.753, and z0.025 = 1.960, find t₀ and the decision.|||Một mẫu ngẫu nhiên n = 16 gói cà phê từ tổng thể chuẩn có khối lượng trung bình x̄ = 246.72 g và độ lệch chuẩn mẫu s = 6.40 g (σ chưa biết). Kiểm định H₀: μ = 250 g với H₁: μ ≠ 250 g ở mức α = 0.05. Cho t0.025,15 = 2.131, t0.05,15 = 1.753 và z0.025 = 1.960. Tìm t₀ và kết luận.",
            "options": [
              "t₀ = −2.0500, fail to reject H₀|||t₀ = −2.0500, không bác bỏ H₀ (fail to reject H₀)",
              "t₀ = −2.0500, reject H₀|||t₀ = −2.0500, bác bỏ H₀ (reject H₀)",
              "t₀ = 2.0500, reject H₀|||t₀ = 2.0500, bác bỏ H₀ (reject H₀)",
              "t₀ = 2.0500, fail to reject H₀|||t₀ = 2.0500, không bác bỏ H₀ (fail to reject H₀)"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: SE = s/√n = 6.40/4 = 1.60, so t₀ = (246.72 − 250)/1.60 = −2.0500. Because σ is unknown and n = 16, use the two-sided t critical value with ν = n − 1 = 15: t0.025,15 = 2.131. Since |t₀| = 2.0500 < 2.131 (exact P = 0.0583 > 0.05), fail to reject H₀. Option B is the classic trap of comparing |t₀| = 2.05 with z0.025 = 1.960 (or one-sided t0.05,15 = 1.753) and wrongly rejecting H₀; options C and D reverse the numerator to μ₀ − x̄.|||VI: SE = s/√n = 6.40/4 = 1.60 nên t₀ = (246.72 − 250)/1.60 = −2.0500. Do σ chưa biết và n = 16, dùng giá trị tới hạn t hai phía với ν = n − 1 = 15 là t0.025,15 = 2.131. Vì |t₀| = 2.0500 < 2.131 (P chính xác = 0.0583 > 0.05) nên không bác bỏ H₀. Phương án B là bẫy kinh điển do so |t₀| = 2.05 với z0.025 = 1.960 (hoặc t một phía 1.753) rồi bác bỏ H₀ sai; phương án C và D đảo tử số thành μ₀ − x̄."
          },
          {
            "question": "In a left-tailed t-test of H₀: μ = 100 against H₁: μ < 100 on n = 20 observations from a normal population (σ unknown), the test statistic is t₀ = −2.30. On row ν = 19 of the t table, t0.025,19 = 2.093, t0.01,19 = 2.539, and t0.005,19 = 2.861. Which interval bounds the P-value?|||Trong một kiểm định t một phía trái H₀: μ = 100 đối với H₁: μ < 100 trên n = 20 quan sát từ tổng thể chuẩn (σ chưa biết), ta tính được t₀ = −2.30. Trên hàng bậc tự do ν = 19 của bảng t có t0.025,19 = 2.093, t0.01,19 = 2.539 và t0.005,19 = 2.861. Khoảng nào chặn đúng P-value?",
            "options": [
              "0.02 < P-value < 0.05|||0.02 < P-value < 0.05",
              "0.005 < P-value < 0.01|||0.005 < P-value < 0.01",
              "0.01 < P-value < 0.025|||0.01 < P-value < 0.025",
              "0.975 < P-value < 0.99|||0.975 < P-value < 0.99"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: By symmetry of the t distribution with ν = n − 1 = 19, P-value = P(T₁₉ ≤ −2.30) = P(T₁₉ ≥ 2.30). Because 2.093 < 2.30 < 2.539, the single-tail area lies between 0.01 and 0.025 (Python gives 0.0165). Option A doubles the interval as if the test were two-sided; option B reads the tail direction backwards; option D computes 1 − P-value by ignoring the minus sign on t₀.|||VI: Nhờ tính đối xứng của phân phối t với ν = n − 1 = 19, P-value = P(T₁₉ ≤ −2.30) = P(T₁₉ ≥ 2.30). Vì 2.093 < 2.30 < 2.539 nên diện tích một đuôi nằm giữa 0.01 và 0.025 (Python tính chính xác ra 0.0165). Phương án A nhân đôi như kiểm định hai phía; phương án B đọc ngược chiều đuôi; phương án D tính 1 − P-value do bỏ qua dấu âm của t₀."
          },
          {
            "question": "A delivery service promises that at least 80% of orders arrive on time (p₀ = 0.80). In a random sample of n = 200 orders, X = 148 arrive on time (p̂ = 0.74). What is the test statistic z₀ for testing H₀: p = 0.80 against H₁: p < 0.80?|||Một dịch vụ giao hàng cam kết ít nhất 80% đơn hàng đến đúng giờ (p₀ = 0.80). Trong mẫu ngẫu nhiên n = 200 đơn, có X = 148 đơn đúng giờ (p̂ = 0.74). Giá trị thống kê kiểm định z₀ cho H₀: p = 0.80 đối với H₁: p < 0.80 là bao nhiêu?",
            "options": [
              "−1.9345|||−1.9345",
              "−2.1213|||−2.1213",
              "2.1213|||2.1213",
              "−1.6971|||−1.6971"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: A proportion test assumes H₀ is true, so the standard error uses p₀ = 0.80 (not p̂): SE₀ = √(0.80·0.20/200) = 0.02828, and z₀ = (0.74 − 0.80)/0.02828 = −2.1213. −1.9345 is the most tempting wrong option: it plugs p̂ = 0.74 into the denominator (the confidence-interval formula instead of the test formula); 2.1213 flips the sign to p₀ − p̂; −1.6971 plugs p = 0.50 into the denominator.|||VI: Kiểm định tỷ lệ giả sử H₀ đúng nên sai số chuẩn ở mẫu số dùng p₀ = 0.80 (KHÔNG dùng p̂): SE₀ = √(0.80·0.20/200) = 0.02828, và z₀ = (0.74 − 0.80)/0.02828 = −2.1213. −1.9345 là phương án hấp dẫn nhất nhưng sai do thay p̂ = 0.74 vào mẫu số (nhầm sang công thức khoảng tin cậy); 2.1213 đảo dấu thành p₀ − p̂; −1.6971 thay p = 0.50 vào mẫu số."
          },
          {
            "question": "To test whether the proportion of students submitting homework early exceeds 0.60 (H₀: p = 0.60 versus H₁: p > 0.60) at α = 0.02, a random sample of n = 150 students shows X = 102 early submissions (p̂ = 0.68). Given z0.02 = 2.054, z0.01 = 2.326, and z0.05 = 1.645, what are the critical value and the correct decision?|||Để kiểm định xem tỷ lệ sinh viên nộp bài sớm có lớn hơn 0.60 hay không (H₀: p = 0.60 đối với H₁: p > 0.60) ở mức ý nghĩa α = 0.02, một mẫu ngẫu nhiên n = 150 sinh viên có X = 102 em nộp sớm (p̂ = 0.68). Cho z0.02 = 2.054, z0.01 = 2.326 và z0.05 = 1.645. Giá trị tới hạn (critical value) và kết luận đúng là gì?",
            "options": [
              "Critical value = 2.054; reject H₀|||Giá trị tới hạn = 2.054; bác bỏ H₀ (reject H₀)",
              "Critical value = 2.326; fail to reject H₀|||Giá trị tới hạn = 2.326; không bác bỏ H₀ (fail to reject H₀)",
              "Critical value = 1.645; reject H₀|||Giá trị tới hạn = 1.645; bác bỏ H₀ (reject H₀)",
              "Critical value = 2.054; fail to reject H₀|||Giá trị tới hạn = 2.054; không bác bỏ H₀ (fail to reject H₀)"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: Under H₀, SE₀ = √(0.60·0.40/150) = √0.0016 = 0.04, so z₀ = (0.68 − 0.60)/0.04 = 2.0000. This is a right-tailed test at α = 0.02, so the critical value is z0.02 = 2.054. Because z₀ = 2.0000 < 2.054 (P-value = 0.0228 > 0.02), fail to reject H₀. Option A is the tempting trap of using p̂ = 0.68 in the denominator, which gives 2.1004 > 2.054 and flips the decision; option B wrongly halves α to 0.01 for a one-sided test; option C uses the default α = 0.05 instead of 0.02.|||VI: Dưới H₀, SE₀ = √(0.60·0.40/150) = √0.0016 = 0.04 nên z₀ = (0.68 − 0.60)/0.04 = 2.0000. Đây là kiểm định một phía phải ở α = 0.02 nên giá trị tới hạn là z0.02 = 2.054. Vì z₀ = 2.0000 < 2.054 (P-value = 0.0228 > 0.02) nên không bác bỏ H₀. Phương án A là bẫy do dùng p̂ = 0.68 ở mẫu số ra 2.1004 > 2.054 làm đảo ngược kết luận; phương án B chia đôi α thành 0.01 dù là kiểm định một phía; phương án C dùng quen tay α = 0.05 thay vì 0.02."
          }
        ]
      },
    },
  ],
};
