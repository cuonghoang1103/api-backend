/**
 * MAS291 — chương 6 (bài MỚI đi sâu). SINH bởi ghep.mjs (scratchpad agy-a-MAS291) 2026-11-30T12:22.
 * Soạn: Gemini (Antigravity) theo BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200) · soát kiến thức Claude Sonnet 5.5 (agy).
 * Sửa ở out/ của làn rồi ghép lại — đừng sửa tay. GIỮ slug (seed neo bằng slug).
 */
export default {
  vao: 6,
  lessons: [
    {
      title: "6.3 — Point estimation: statistics as estimators, bias and standard error|||6.3 — Ước lượng điểm: thống kê làm ước lượng, độ chệch và sai số chuẩn",
      slug: "mas291-d6-3-uoc-luong-diem",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "x̄, s², p̂ làm ước lượng điểm; kiểm không chệch (s² chia n − 1 so với chia n, có mô phỏng), sai số chuẩn σ/√n, MSE nhập môn và dạng đề \"ước lượng điểm của… là\".",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 6 · Lesson 6.3 · Montgomery chapter 7 — Point Estimation of parameters</span>
<h2>One number to stand for a whole population: x̄, s² and p̂ as estimators — and the two questions to ask: "is it biased?" and "what is its standard error?"</h2>
<p class="lead">You cannot measure every request that hits cuongthai.com. You measure a sample and use <em>one number</em> to guess the true number for the whole population. This lesson teaches three things: (1) telling a <strong>parameter</strong> (the true, unknown number) from an <strong>estimate</strong> (the guess computed from a sample); (2) checking whether an estimator is <strong>unbiased</strong>, and why s² with n − 1 is unbiased while dividing by n is biased (you will see it by simulation); (3) measuring how trustworthy the guess is with the <strong>standard error</strong> SE(x̄) = σ/√n and the <strong>MSE</strong>. Afterwards every "the point estimate of … is" and "the standard error of the sample mean is" question takes about a minute.</p>
<div class="callout ok"><strong>This lesson matches:</strong> Montgomery &amp; Runger chapter 7 "Point Estimation of Parameters and Sampling Distributions" — section <strong>7.1 Point Estimation</strong> and the general-concepts part of the same chapter (unbiasedness, variance, standard error, MSE); sub-section numbers differ between editions. FLM <strong>sessions 31–32</strong>, CLO6. On the web this chapter is numbered Chapter 6. Prerequisites: n − 1 and the sample variance in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-3-tom-tat-so">lesson 5.3</a>; expectation E( ) and variance V( ) in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-4-ky-vong-phuong-sai">lesson 3.4</a>; the binomial in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-5-deu-nhi-thuc">lesson 3.5</a>. A quick refresher on the standard error and z for x̄ is in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-clt">lesson 6.1</a>. Next: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-4-clt-di-sau">6.4 — the CLT in depth</a> (the shape of the distribution of x̄). This lesson only uses the <em>mean and variance</em> of x̄, not the bell shape.</div>

<h3>0. Read the notation and the keywords before the lesson</h3>
<p>Every symbol is just shorthand for an ordinary sentence. Read each line aloud once.</p>
<div class="kv-grid">
<div class="kv"><span class="k">θ (read "theta")</span><span class="v">any parameter of the population: it may be μ, σ², p… It is a <em>fixed but unknown</em> number.</span></div>
<div class="kv"><span class="k">θ̂ (read "theta hat")</span><span class="v">the hat means "estimate of". θ̂ is the guess for θ computed from the sample. In Montgomery a capital Θ̂ is the <em>formula / random variable</em>, a lower-case θ̂ is the <em>specific number</em>.</span></div>
<div class="kv"><span class="k">statistic</span><span class="v">any number computed from a sample: x̄, s², s, p̂, the median… It changes when the sample changes.</span></div>
<div class="kv"><span class="k">estimator</span><span class="v">the <em>formula</em> that turns a sample into a number, e.g. "add everything and divide by n". Because the sample is random, an estimator is a <em>random variable</em>.</span></div>
<div class="kv"><span class="k">estimate / point estimate</span><span class="v">the specific number from one specific sample, e.g. x̄ = 134.33. "Point" means a single number, as opposed to an interval.</span></div>
<div class="kv"><span class="k">bias = E(θ̂) − θ</span><span class="v">how far the average of the estimator (over all possible samples) is from the true value. If it is 0 the estimator is <strong>unbiased</strong>.</span></div>
<div class="kv"><span class="k">standard error, SE</span><span class="v">the standard deviation of the <em>estimator itself</em>: how much it wobbles from sample to sample. For x̄ it is σ/√n.</span></div>
<div class="kv"><span class="k">MSE (mean squared error)</span><span class="v">E[(θ̂ − θ)²]: measures bias and wobble together.</span></div>
<div class="kv"><span class="k">E( ), V( ), Σ</span><span class="v">E = expected value ("long-run average"), V = variance, Σ is read "sigma" and means "add them all up".</span></div>
</div>
<p><strong>English keywords in the question that tell you the type:</strong> "<em>point estimate</em> of the mean / variance / proportion" (one number: use x̄, s², p̂) · "<em>unbiased</em> estimator" (check E(θ̂) = θ) · "<em>bias</em>" (compute E(θ̂) − θ) · "<em>standard error</em> of the sample mean" (σ/√n) · "<em>estimated</em> standard error" (σ unknown, replaced by s) · "<em>mean squared error</em>" (V + bias²) · "<em>how large must the sample be</em> …" (solve n back from SE) · "<em>random sample</em> of size n" (n independent observations with the same distribution).</p>

<h3>1. Parameter, statistic, estimate: who is who</h3>
<p>Every inference problem tells the same story. There is a <strong>population</strong> and you want one characteristic of it, but you cannot measure everything. That true characteristic is the <strong>parameter</strong>, written θ in general. You draw a <strong>random sample</strong> of size n, compute a number from it called a <strong>statistic</strong>, and use it to <em>guess</em> θ. A statistic used for guessing is called an <strong>estimator</strong>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Population</span><span class="lz-d">Has a fixed unknown parameter θ (for example the true mean response time of all requests).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Random sample</span><span class="lz-d">X₁, X₂, …, X<sub>n</sub>: n numbers, and a different set each time you sample.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Estimator (formula)</span><span class="lz-d">For example x̄ = (X₁ + … + X<sub>n</sub>) / n. Since the X are random, x̄ is random too.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Estimate (number)</span><span class="lz-d">Plug in the real data: θ̂ = 134.33. This is the point estimate of θ.</span></div>
</div>
<p><strong>A programmer's picture.</strong> An estimator is like a function <code>double estimate(List&lt;Double&gt; sample)</code>; the estimate is the <em>return value</em> of one call with specific data. Draw a different sample and the function returns a different value, so the return value is a random variable. The parameter θ is like a constant in a server configuration you cannot read; you can only guess it from logs.</p>
<table>
<thead><tr><th>You want (parameter θ)</th><th>Estimator (statistic)</th><th>Formula</th><th>Note</th></tr></thead>
<tbody>
<tr><td>population mean μ</td><td>sample mean x̄</td><td>x̄ = Σx<sub>i</sub> / n</td><td>unbiased</td></tr>
<tr><td>population variance σ²</td><td>sample variance s²</td><td>s² = Σ(x<sub>i</sub> − x̄)² / (n − 1)</td><td>unbiased; dividing by n is biased</td></tr>
<tr><td>population standard deviation σ</td><td>sample standard deviation s</td><td>s = √s²</td><td>slightly biased low (★ section)</td></tr>
<tr><td>population proportion p</td><td>sample proportion p̂</td><td>p̂ = X / n (X = number of "successes")</td><td>unbiased</td></tr>
</tbody>
</table>
<p>Lettering rule: <strong>Greek letters (μ, σ, p) are parameters of the population</strong>; Latin letters with a bar or hat (x̄, s, p̂) are statistics of the sample. Exams love "<em>the point estimate of the population mean is</em>": the answer is x̄, one number. Confidence intervals (a range instead of a point) come in Chapter 7, starting at <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-3-ci-biet-sigma">lesson 7.3</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — confusing the estimate with the parameter.</strong> "The sample mean is 134.33" does not mean the true mean is 134.33. x̄ is only the <em>best single guess</em> from one sample; another sample gives another number. Do not write μ = 134.33 in your answer, write μ̂ = x̄ = 134.33.</p></div>

<h3>2. Two kinds of error in an estimator: systematic lean and random wobble</h3>
<p>An estimator run many times gives many numbers. Picture them as shots at a target whose centre is the true θ. There are <em>two</em> completely different reasons to miss:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bias: aiming off in a systematic way</div><div class="lz-nsub">Like a scale that always reads 3 kg too heavy: however many times you weigh, you are off on the same side. Increasing n does NOT fix it.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Variance: a shaky hand</div><div class="lz-nsub">Like a scale that is right "on average" but jumps around on each reading. Increasing n reduces it (section 4).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Best: unbiased and low variance</div><div class="lz-nsub">The shots are tightly grouped and centred on the target. That is what we want from an estimator.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Worst: biased and high variance</div><div class="lz-nsub">The group is off-centre and also spread out. The MSE (section 6) puts both kinds of error into one number.</div></div></div>
</div>
<table>
<thead><tr><th></th><th>Low variance</th><th>High variance</th></tr></thead>
<tbody>
<tr><td><strong>Unbiased</strong></td><td>x̄ (an accurate scale, average of many readings)</td><td>using only one observation X₁ to estimate μ</td></tr>
<tr><td><strong>Biased</strong></td><td>x̄ + 3 (a scale 3 kg off but steady)</td><td>X₁ + 3</td></tr>
</tbody>
</table>
<p>The first program in the 🐍 section (<code>09-ban-bia.py</code>) simulates exactly these four estimators of μ = 50, and you will see it directly: x̄ and X₁ both average ≈ 50 (unbiased), but X₁ wobbles three times as much as x̄; both "+ 3" estimators are off by 3 units.</p>

<h3>3. Unbiased: the definition and two familiar estimators</h3>
<div class="formula"><span class="lbl">Bias and unbiased estimator</span>bias(θ̂) = E(θ̂) − θ<br>θ̂ is unbiased ⇔ E(θ̂) = θ ⇔ bias = 0</div>
<ul>
<li><strong>θ̂</strong>: the estimator (a random variable that changes with the sample). <strong>θ</strong>: the true value (a constant, unknown).</li>
<li><strong>E(θ̂)</strong>: the average of θ̂ if you repeated the sampling infinitely many times. It is not the result of one sample.</li>
<li><strong>Condition:</strong> "unbiased" is a property of the <em>formula</em> (right in the long-run average); it does not guarantee that every sample is right. An unbiased estimator can still be far off for one particular sample.</li>
</ul>
<p><strong>x̄ is unbiased.</strong> A random sample X₁, …, X<sub>n</sub> has the same distribution each time, with E(X<sub>i</sub>) = μ. Expectation is linear (E of a sum = sum of the E's, constants come out):</p>
<div class="formula"><span class="lbl">E(x̄) = μ</span>E(x̄) = E[(X₁ + X₂ + … + X<sub>n</sub>) / n] = (1/n) · (μ + μ + … + μ) = (1/n) · nμ = μ</div>
<p>No normality and no large n needed: <strong>for any population and any n</strong>, x̄ is unbiased for μ.</p>
<p><strong>p̂ is unbiased.</strong> Let X be the number of "successes" in n independent trials with success probability p, so X is binomial with E(X) = np (lesson 3.5). Then:</p>
<div class="formula"><span class="lbl">E(p̂) = p</span>p̂ = X / n ⇒ E(p̂) = E(X) / n = np / n = p</div>
<p>Example: the true error rate is p = 0.05; take many samples of 500 requests, each sample's p̂ hovers around 0.05, and its long-run average is exactly 0.05.</p>
<p><strong>See it by exhaustive counting.</strong> The program <code>08-vet-can.py</code> (🐍 section) takes a tiny population of just 4 values {1, 3, 5, 11}, lists all 16 samples of size 2 and computes E(x̄) and E(p̂) with exact fractions: you get exactly μ and exactly p, with no simulation error.</p>
<p><strong>What if…?</strong> If you use "(X₁ + X₂ + X₃)/4" to guess μ then E = 3μ/4: biased low, because you add 3 numbers but divide by 4. With "(X₁ + X₂ + X₃ + X₄)/3" you get E = 4μ/3: biased high. A quick test for a linear-combination estimator: <strong>the coefficients must add up to 1</strong> (for example (2X₁ + X₂ + X₄)/4 has 2/4 + 1/4 + 1/4 = 1, so it is unbiased).</p>

<h3>4. Standard error: how much the estimator wobbles</h3>
<p>Unbiasedness is only half the story. Two unbiased estimators (x̄ and X₁) differ in which one is steadier. The measure of steadiness is the <strong>standard deviation of the estimator itself</strong>, called the <strong>standard error</strong> (SE).</p>
<p><strong>Deriving V(x̄).</strong> Use two variance rules (lesson 3.4): V(aX) = a²V(X), and for <em>independent</em> variables V(sum) = sum of V. A random sample is n independent variables, each with V(X<sub>i</sub>) = σ²:</p>
<div class="formula"><span class="lbl">Variance and standard error of the sample mean</span>V(x̄) = V[(X₁ + … + X<sub>n</sub>) / n] = (1/n²) · (σ² + … + σ²) = (1/n²) · nσ² = σ² / n<br>SE(x̄) = σ<sub>x̄</sub> = σ / √n</div>
<ul>
<li><strong>σ</strong>: standard deviation of a <em>single</em> observation (of the population). <strong>n</strong>: sample size. <strong>σ/√n</strong>: standard deviation of the <em>average</em> of n observations.</li>
<li><strong>Condition:</strong> independent observations (random sampling with replacement, or a population very large compared with n). The formula holds for any population shape, normal or not.</li>
<li><strong>Units:</strong> SE has the units of the data (ms data gives SE in ms).</li>
</ul>
<p><strong>Intuition:</strong> when you average, one observation's positive error partly cancels another's negative error, so the average is steadier than any single observation. But the cancelling goes only like √n, not n: to cut the SE in <strong>half</strong> you need <strong>four times</strong> as many observations. Doubling the data only shrinks the SE to about 0.707 of its size. That is why 10 000 measurements at cuongthai.com are only about three times as precise as 1 000, not ten times. The program <code>07-se-giam-theo-can-n.py</code> draws character bars to show it.</p>
<table>
<thead><tr><th>Quantity</th><th>Formula</th><th>It is the standard deviation of…</th></tr></thead>
<tbody>
<tr><td>σ</td><td>σ² = Σ(x − μ)² / N</td><td>ONE observation of the population (usually unknown)</td></tr>
<tr><td>s</td><td>s = √[Σ(x − x̄)² / (n − 1)]</td><td>the sample data; an estimate of σ</td></tr>
<tr><td>σ/√n</td><td>SE when σ is known</td><td>the MEAN x̄ (true value, since σ is known)</td></tr>
<tr><td>s/√n</td><td>se(x̄) = s / √n</td><td>the MEAN x̄ (estimated, since σ is unknown). Montgomery calls it the <em>estimated standard error</em></td></tr>
</tbody>
</table>
<p>In practice σ is almost never known, so the number you report is <strong>se(x̄) = s/√n</strong> (σ replaced by its estimate s). Proportions work the same way: the true standard deviation of p̂ is √(p(1 − p)/n); p is unknown so you report <strong>se(p̂) = √(p̂(1 − p̂)/n)</strong>.</p>
<div class="formula"><span class="lbl">Three standard-error formulas to memorise</span>σ<sub>x̄</sub> = σ / √n (σ known)<br>se(x̄) = s / √n (σ unknown)<br>se(p̂) = √[p̂(1 − p̂) / n]<br>Sample size for a target SE: n = (σ / SE)², rounded UP</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — using σ instead of σ/√n, or σ² instead of σ.</strong> If asked for "the standard error of the sample mean" and you answer σ, that is wrong (it is the standard deviation of one observation). If the question gives the <em>variance</em> σ² = 20, take the root first: SE = √(20/n), not 20/√n. Remember: SE is smaller than σ by exactly √n, so SE ≤ σ always.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — rounding n down.</strong> If n = (σ/SE)² comes out as 19.75 choose n = 20, not 19: with n = 19 the error is still larger than wanted (see example 4). Sample sizes are always rounded <em>up</em>.</p></div>

<h3>5. s² is unbiased, and dividing by n is biased</h3>
<p>In <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-3-tom-tat-so">lesson 5.3</a> you saw the reason for n − 1 by exhaustive counting. Now we say it in the language of estimation: <strong>s² is an unbiased estimator of σ², while Σ(x − x̄)²/n is biased low</strong>. Here is a short proof using V(x̄) = σ²/n from section 4. Expand x<sub>i</sub> − μ = (x<sub>i</sub> − x̄) + (x̄ − μ), square and add (the cross term is 0 because Σ(x<sub>i</sub> − x̄) = 0):</p>
<div class="formula"><span class="lbl">Key identity and its consequence</span>Σ(x<sub>i</sub> − μ)² = Σ(x<sub>i</sub> − x̄)² + n(x̄ − μ)²<br>⇒ E[Σ(x<sub>i</sub> − x̄)²] = nσ² − n · (σ²/n) = (n − 1)σ²</div>
<p>Take expectations: the left side gives nσ² (n terms, each with E = σ²); the term n(x̄ − μ)² has E = n · V(x̄) = n · σ²/n = σ². Subtracting leaves (n − 1)σ². Therefore:</p>
<div class="formula"><span class="lbl">Divide by n − 1 for unbiased, by n for biased low</span>E(s²) = E[Σ(x<sub>i</sub> − x̄)² / (n − 1)] = σ²  (unbiased)<br>E[Σ(x<sub>i</sub> − x̄)² / n] = ((n − 1)/n) · σ²<br>bias of the divide-by-n version = ((n − 1)/n)σ² − σ² = −σ² / n</div>
<ul>
<li>Dividing by n <strong>always underestimates</strong> σ², by σ²/n. The smaller n is, the worse it is: for n = 2 you lose half; for n = 30 only about 3.3%.</li>
<li>For large n the two divisors nearly coincide, so n − 1 matters most for small samples (a dozen observations), exactly the kind of sample that exams give.</li>
<li>The program <code>05-mo-phong-chech.py</code> (🐍 section) draws 100 000 samples for each n from a normal population with σ² = 100: the average of s² is always ≈ 100, while the divide-by-n average is ≈ 50, 80, 90, 96.7 as (n − 1)/n · 100 predicts.</li>
</ul>
<p><strong>And s?</strong> s² is unbiased but s = √s² is slightly biased low relative to σ (taking a root bends the average down; see ★). Montgomery still uses s as the estimate of σ because the bias is small, and so do you. If an exam asks for "the point estimate of the standard deviation", answer s = √s².</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — using a divide-by-n function and believing it estimates σ².</strong> <code>statistics.pvariance</code> (Python), <code>STDEV.P</code> (Excel), <code>STDDEV_POP</code> (SQL) divide by N: they are for when you have the <em>whole population</em>. With a sample use <code>variance</code>, <code>STDEV.S</code>, <code>STDDEV_SAMP</code> (divide by n − 1). Careful: <code>STDDEV</code> in MySQL is the divide-by-N version, in PostgreSQL it is the divide-by-(n − 1) version; <code>numpy.std</code> divides by n by default while <code>pandas.Series.std</code> divides by n − 1 by default.</p></div>

<h3>6. MSE, a first look: bias and wobble together</h3>
<p>When one estimator is slightly biased but steady and another is unbiased but shaky, which do you pick? You need one common yardstick. Montgomery uses the <strong>mean squared error</strong>:</p>
<div class="formula"><span class="lbl">MSE of an estimator</span>MSE(θ̂) = E[(θ̂ − θ)²] = V(θ̂) + [bias(θ̂)]²</div>
<ul>
<li><strong>E[(θ̂ − θ)²]</strong>: the average squared distance from the estimator to the true value.</li>
<li><strong>V(θ̂)</strong>: the "wobble" part (variance of the estimator). <strong>[bias]²</strong>: the "lean" part, <em>squared</em>.</li>
<li>If <strong>unbiased</strong> then bias = 0 and MSE = V(θ̂) (add nothing else).</li>
</ul>
<p><strong>Why it has this shape:</strong> insert E(θ̂) in the middle: θ̂ − θ = [θ̂ − E(θ̂)] + [E(θ̂) − θ]. Square and take expectations; the cross term vanishes (since E[θ̂ − E(θ̂)] = 0), leaving variance plus squared bias. The program <code>09-ban-bia.py</code> checks this: x̄ has V = 36/9 = 4 so MSE ≈ 4; x̄ + 3 has the same V and bias 3, so MSE ≈ 4 + 9 = 13.</p>
<p><strong>What if…?</strong> A surprise: a biased estimator can still win on MSE. For a normal population with n = 5, σ² = 100, the program <code>06-mse-ba-cach-chia.py</code> gives: divide by n − 1 (unbiased) has MSE = 5000, divide by n has MSE = 3600, divide by n + 1 only 3333.3. "Best" depends on the criterion. The textbook and the exam prefer <strong>unbiased</strong>, so s² with n − 1 stays the standard answer. The idea "accept a little bias to cut variance" is the heart of many machine-learning techniques (see ★).</p>

<h3>7. Decision tree: given the question, do this</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Asked</span><span class="lz-t">"point estimate of the mean"</span><span class="lz-d">Answer x̄ = Σx / n (one number).</span></div>
<div class="lz-step"><span class="lz-k">Asked</span><span class="lz-t">"…of the variance" / "…of σ"</span><span class="lz-d">s² = Σ(x − x̄)² / (n − 1); s = √s². Divide by n − 1, not n.</span></div>
<div class="lz-step"><span class="lz-k">Asked</span><span class="lz-t">"…of the proportion"</span><span class="lz-d">p̂ = X / n, lies in [0, 1].</span></div>
<div class="lz-step"><span class="lz-k">Asked</span><span class="lz-t">"standard error of the sample mean"</span><span class="lz-d">σ (or σ²) given: σ/√n. Only data: s/√n. For p̂: √(p̂(1 − p̂)/n).</span></div>
<div class="lz-step"><span class="lz-k">Asked</span><span class="lz-t">"unbiased?" / "bias" / "MSE"</span><span class="lz-d">Compute E(θ̂). Equal to θ means unbiased; bias = E − θ; MSE = V + bias².</span></div>
<div class="lz-step"><span class="lz-k">Asked</span><span class="lz-t">"how large must n be"</span><span class="lz-d">n = (σ/SE)², round up.</span></div>
</div>

<h3>✍ Worked examples by hand</h3>
<p><strong>Example 1 — Point estimates of μ, σ², σ and the standard error.</strong></p>
<p><em>Problem:</em> Response times (ms) of 6 random requests (made-up numbers): 120, 135, 128, 150, 142, 131. Find the point estimates of μ, of σ², of σ and the estimated standard error of x̄.</p>
<p><em>Recognise:</em> the phrase "<em>point estimate</em>" → use x̄, s², s; "<em>standard error</em>" with σ unknown → se(x̄) = s/√n.</p>
<p>Step 1: n = 6, Σx = 120 + 135 + 128 + 150 + 142 + 131 = 806.</p>
<p>Step 2: x̄ = 806 / 6 = <strong>134.3333</strong> (estimate of μ).</p>
<p>Step 3: deviations x − x̄ are −14.3333, 0.6667, −6.3333, 15.6667, 7.6667, −3.3333; square and add: Σ(x − x̄)² = 561.3333.</p>
<p>Step 4: s² = 561.3333 / (6 − 1) = <strong>112.2667</strong> (estimate of σ²).</p>
<p>Step 5: s = √112.2667 = <strong>10.5956</strong> (estimate of σ).</p>
<p>Step 6: se(x̄) = s/√n = 10.5956 / √6 = 10.5956 / 2.4495 = <strong>4.3256</strong>.</p>
<p><em>Conclusion:</em> we guess the true mean response time is about 134.33 ms, and this guess wobbles by about 4.33 ms from sample to sample. Dividing by 6 (pvariance) would give 93.5556, which is <em>wrong</em> because the question asks for an estimate of σ² from a sample.</p>
<pre><code class="language-python">import math
from statistics import mean, variance, stdev, pvariance

# Response times (ms) of n = 6 requests (made-up numbers)
x = [120, 135, 128, 150, 142, 131]
n = len(x)
tong = sum(x)
xbar = tong / n
print("n =", n, " tổng =", tong)
print("Ước lượng điểm của μ:  x̄ = tổng / n =", round(xbar, 4))

ss = sum((v - xbar) ** 2 for v in x)
print("Σ(x − x̄)² =", round(ss, 4))
s2 = ss / (n - 1)
s = math.sqrt(s2)
print("Ước lượng điểm của σ²: s² = Σ(x − x̄)² / (n − 1) =", round(s2, 4))
print("Ước lượng điểm của σ:  s = √s² =", round(s, 4))
se = s / math.sqrt(n)
print("Sai số chuẩn ước lượng: se(x̄) = s / √n =", round(se, 4))

# Cross-check with the library and with the divide-by-n trap
print("Kiểm: statistics.variance =", round(variance(x), 4), " stdev =", round(stdev(x), 4))
print("Bẫy chia n: pvariance =", round(pvariance(x), 4), " (không phải ước lượng không chệch của σ²)")</code></pre>
<div class="out">n = 6  tổng = 806
Ước lượng điểm của μ:  x̄ = tổng / n = 134.3333
Σ(x − x̄)² = 561.3333
Ước lượng điểm của σ²: s² = Σ(x − x̄)² / (n − 1) = 112.2667
Ước lượng điểm của σ:  s = √s² = 10.5956
Sai số chuẩn ước lượng: se(x̄) = s / √n = 4.3256
Kiểm: statistics.variance = 112.2667  stdev = 10.5956
Bẫy chia n: pvariance = 93.5556  (không phải ước lượng không chệch của σ²)</div>

<p><strong>Example 2 — Estimating a proportion and the standard error of p̂.</strong></p>
<p><em>Problem:</em> Among 500 random requests (made-up numbers), 23 returned a 5xx error. Find the point estimate of the error rate p and the estimated standard error of p̂.</p>
<p><em>Recognise:</em> "<em>proportion</em>" with count data → p̂ = X/n; "<em>standard error</em> of p̂" → √(p̂(1 − p̂)/n).</p>
<p>Step 1: p̂ = 23 / 500 = <strong>0.046</strong>. Step 2: 1 − p̂ = 0.954. Step 3: p̂(1 − p̂) = 0.046 × 0.954 = 0.043884. Step 4: divide by n: 0.043884 / 500 = 0.00008777. Step 5: se(p̂) = √0.00008777 = <strong>0.0094</strong>.</p>
<p><em>Conclusion:</em> the error rate is estimated at about 4.6%, with a standard error of about 0.94 percentage points. With 20 000 requests a day we would expect around 920 errors. The "Trap" line in the output shows that dividing by n instead of √n makes the SE more than twenty times too small.</p>
<pre><code class="language-python">import math

# 500 requests, 23 of them returned a 5xx error (made-up numbers)
n = 500
X = 23
p_hat = X / n
q_hat = 1 - p_hat
print("p̂ = X / n =", X, "/", n, "=", round(p_hat, 4))
print("1 − p̂ =", round(q_hat, 4))
print("p̂(1 − p̂) =", round(p_hat * q_hat, 6))
print("p̂(1 − p̂) / n =", round(p_hat * q_hat / n, 8))
se = math.sqrt(p_hat * q_hat / n)
print("se(p̂) = √(p̂(1 − p̂) / n) =", round(se, 4))
print("Ước lượng số lỗi trong 20000 request:", round(p_hat * 20000))
# Trap: dividing sqrt(p̂(1 − p̂)) by n instead of by sqrt(n)
sai = math.sqrt(p_hat * q_hat) / n
print("Bẫy: √(p̂(1 − p̂)) / n =", round(sai, 4), " (sai: phải chia cho √n)")</code></pre>
<div class="out">p̂ = X / n = 23 / 500 = 0.046
1 − p̂ = 0.954
p̂(1 − p̂) = 0.043884
p̂(1 − p̂) / n = 8.777e-05
se(p̂) = √(p̂(1 − p̂) / n) = 0.0094
Ước lượng số lỗi trong 20000 request: 920
Bẫy: √(p̂(1 − p̂)) / n = 0.0004  (sai: phải chia cho √n)</div>

<p><strong>Example 3 — Which estimators are unbiased, and which is best? (Montgomery-style question)</strong></p>
<p><em>Problem:</em> X₁, …, X₅ is a random sample from a population with E(X) = μ = 10 and V(X) = σ² = 4. Consider four estimators of μ: A = x̄; B = (X₁ + 2X₂ + 3X₃)/6; C = (X₁ + X₅)/2; D = (X₁ + X₂ + X₃)/2. For each find the bias, the variance and the MSE, then pick the best estimator.</p>
<p><em>Recognise:</em> "<em>unbiased</em>", "<em>variance</em>", "<em>MSE</em>" for a linear combination c₁X₁ + c₂X₂ + …: use E = μ · Σc, V = σ² · Σc² (the X are independent), bias = E − μ, MSE = V + bias².</p>
<p>A: Σc = 5 × 1/5 = 1 so E = 10, bias 0; Σc² = 5 × 1/25 = 1/5 so V = 4 × 1/5 = <strong>0.8</strong>; MSE = 0.8.</p>
<p>B: Σc = (1 + 2 + 3)/6 = 1 so E = 10, bias 0; Σc² = (1 + 4 + 9)/36 = 14/36 so V = 4 × 14/36 = <strong>1.5556</strong>; MSE = 1.5556.</p>
<p>C: Σc = 1/2 + 1/2 = 1 so E = 10, bias 0; Σc² = 1/4 + 1/4 = 1/2 so V = <strong>2</strong>; MSE = 2.</p>
<p>D: Σc = 3/2 so E = 15, bias = 15 − 10 = <strong>5</strong>; Σc² = 3/4 so V = 3; MSE = 3 + 5² = <strong>28</strong>.</p>
<p><em>Conclusion:</em> A, B and C are unbiased, D is biased high by 5 units. Among the three unbiased estimators, A (all five observations, equal weights) has the smallest variance (0.8), so A is best; D is worst (MSE 28). A simulation of 100 000 samples matches these numbers.</p>
<pre><code class="language-python">import random
from fractions import Fraction as F

# Random sample X1..X5 from a population with μ = 10, σ² = 4 (chosen by us)
mu = F(10)
sigma2 = F(4)

# Each estimator is a linear combination c1·X1 + … + c5·X5
uoc_luong = {
    "A = x̄ = (X1+X2+X3+X4+X5)/5": [F(1, 5)] * 5,
    "B = (X1 + 2·X2 + 3·X3)/6": [F(1, 6), F(2, 6), F(3, 6), 0, 0],
    "C = (X1 + X5)/2": [F(1, 2), 0, 0, 0, F(1, 2)],
    "D = (X1 + X2 + X3)/2": [F(1, 2), F(1, 2), F(1, 2), 0, 0],
}
print("E(Θ̂) = μ · Σc ;  V(Θ̂) = σ² · Σc² ;  chệch = E − μ ;  MSE = V + chệch²")
for ten, c in uoc_luong.items():
    E = mu * sum(c)
    V = sigma2 * sum(ci * ci for ci in c)
    b = E - mu
    mse = V + b * b
    print(ten, "| E =", float(E), "| chệch =", float(b), "| V =", round(float(V), 4), "| MSE =", round(float(mse), 4))

# Check by simulation (fixed seed)
random.seed(63)
N = 100000
tong = {k: 0.0 for k in uoc_luong}
tong2 = {k: 0.0 for k in uoc_luong}
for _ in range(N):
    X = [random.gauss(10, 2) for _ in range(5)]
    for ten, c in uoc_luong.items():
        v = sum(float(ci) * xi for ci, xi in zip(c, X))
        tong[ten] += v
        tong2[ten] += v * v
print("Mô phỏng", N, "mẫu:")
for ten in uoc_luong:
    m = tong[ten] / N
    var = tong2[ten] / N - m * m
    print(ten[0], ": trung bình các ước lượng =", round(m, 3), " phương sai =", round(var, 3))</code></pre>
<div class="out">E(Θ̂) = μ · Σc ;  V(Θ̂) = σ² · Σc² ;  chệch = E − μ ;  MSE = V + chệch²
A = x̄ = (X1+X2+X3+X4+X5)/5 | E = 10.0 | chệch = 0.0 | V = 0.8 | MSE = 0.8
B = (X1 + 2·X2 + 3·X3)/6 | E = 10.0 | chệch = 0.0 | V = 1.5556 | MSE = 1.5556
C = (X1 + X5)/2 | E = 10.0 | chệch = 0.0 | V = 2.0 | MSE = 2.0
D = (X1 + X2 + X3)/2 | E = 15.0 | chệch = 5.0 | V = 3.0 | MSE = 28.0
Mô phỏng 100000 mẫu:
A : trung bình các ước lượng = 10.003  phương sai = 0.793
B : trung bình các ước lượng = 10.006  phương sai = 1.561
C : trung bình các ước lượng = 9.998  phương sai = 1.991
D : trung bình các ước lượng = 15.007  phương sai = 3.009</div>

<p><strong>Example 4 — How many observations do we need? (FE level)</strong></p>
<p><em>Problem:</em> A population has variance σ² = 16. What sample size makes the standard error of the sample mean at most 0.9? If we currently have n = 25 and want the SE halved, how many observations do we need? For an unknown proportion p, what n gives se(p̂) ≤ 0.01 in the worst case?</p>
<p><em>Recognise:</em> "<em>how large must the sample be</em>" → solve SE = σ/√n backwards. Note the question gives the <em>variance</em> 16, so σ = 4.</p>
<p>Step 1: SE = σ/√n ⇒ √n = σ/SE ⇒ n = (σ/SE)². Step 2: n = (4/0.9)² = 19.7531. Step 3: round up: <strong>n = 20</strong>. Check: n = 19 gives SE = 0.9177 (too big), n = 20 gives SE = 0.8944 (passes).</p>
<p>Halving the SE: n must be ×4, from 25 to <strong>100</strong> (SE from 0.8 down to 0.4).</p>
<p>Proportion: p(1 − p) is largest, 0.25, at p = 0.5, so n = 0.25/0.01² = <strong>2500</strong> (SE = √(0.25/2500) = 0.01).</p>
<p><em>Conclusion:</em> precision costs data quadratically; "twice as accurate" already means four times the data.</p>
<pre><code class="language-python">import math

# Population variance σ² = 16 (σ = 4). We want the standard error of x̄ to be at most 0.9.
sigma = 4
muc_tieu = 0.9
n_tho = (sigma / muc_tieu) ** 2
print("(σ / SE)² =", round(n_tho, 4))
n = math.ceil(n_tho)
print("Làm tròn LÊN: n =", n)
print("SE khi n = 19:", round(sigma / math.sqrt(19), 4), "(vẫn lớn hơn 0.9, chưa đạt)")
print("SE khi n = 20:", round(sigma / math.sqrt(20), 4), "(đạt)")

# To halve the SE, how many times must n grow?
print("Giảm nửa SE:")
for n0 in (25, 100):
    print("  n =", n0, " SE =", sigma / math.sqrt(n0), "|  n =", 4 * n0, " SE =", sigma / math.sqrt(4 * n0))

# Proportion: want se(p̂) ≤ 0.01, p unknown, take the worst case p = 0.5
n_p = 0.5 * 0.5 / 0.01 ** 2
print("Tỷ lệ, p = 0.5: n = p(1 − p) / SE² =", round(n_p), " | SE =", round(math.sqrt(0.25 / n_p), 4))</code></pre>
<div class="out">(σ / SE)² = 19.7531
Làm tròn LÊN: n = 20
SE khi n = 19: 0.9177 (vẫn lớn hơn 0.9, chưa đạt)
SE khi n = 20: 0.8944 (đạt)
Giảm nửa SE:
  n = 25  SE = 0.8 |  n = 100  SE = 0.4
  n = 100  SE = 0.4 |  n = 400  SE = 0.2
Tỷ lệ, p = 0.5: n = p(1 − p) / SE² = 2500  | SE = 0.01</div>

<h3>🐍 Check it with Python</h3>
<p>This part lets you <em>see</em> the concepts, not just compute them. Save each program as a file and run <code>python3 name.py</code> (Mac) or <code>py name.py</code> (Windows); the random programs all use <code>random.seed</code>, so a rerun prints exactly these numbers.</p>
<p><strong>(1) Four estimators of μ = 50: how bias and wobble differ.</strong> Each estimator is computed on 20 000 samples of size 9 from a normal population with σ = 6. The "standard deviation" column is the empirical standard error; x̄ has SE = 6/√9 = 2, while X₁ has SE = 6. The character ruler: <code>*</code> is the average of the estimates, <code>|</code> is the true value 50, <code>#</code> means the two coincide, <code>[ ]</code> mark the average ± 1 standard deviation.</p>
<pre><code class="language-python">import random
import math

random.seed(11)
mu, sigma, n = 50, 6, 9
N = 20000
# Four estimators of μ
ten = ["A: x̄", "B: x̄ + 3", "C: X1", "D: X1 + 3"]
kq = [[], [], [], []]
for _ in range(N):
    x = [random.gauss(mu, sigma) for _ in range(n)]
    xb = sum(x) / n
    kq[0].append(xb)
    kq[1].append(xb + 3)
    kq[2].append(x[0])
    kq[3].append(x[0] + 3)

print("μ thật = 50, σ = 6, n = 9, mô phỏng", N, "mẫu")
print("ước lượng | TB   | chệch | độ lệch chuẩn | MSE")
for t, v in zip(ten, kq):
    tb = sum(v) / N
    sd = math.sqrt(sum((a - tb) ** 2 for a in v) / (N - 1))
    mse = sum((a - mu) ** 2 for a in v) / N
    print(f"{t:9s} | {tb:5.2f} | {tb - mu:5.2f} | {sd:13.3f} | {mse:6.2f}")

# Ruler from 35 to 65: [ ] is mean ± 1 standard deviation, * is the mean, | is the true μ
print("Thước 35..65 ('|' = μ thật, '*' = TB, '#' = TB trùng μ thật, [ ] = TB ± 1 độ lệch chuẩn)")
for t, v in zip(ten, kq):
    tb = sum(v) / N
    sd = math.sqrt(sum((a - tb) ** 2 for a in v) / (N - 1))
    dong = [" "] * 61
    for pos, ch in ((tb - sd, "["), (tb + sd, "]"), (mu, "|"), (tb, "*")):
        i = round((pos - 35) * 2)
        if 0 &lt;= i &lt; 61:
            dong[i] = "#" if (ch in "|*" and dong[i] in "|*#") else ch
    print(f"{t:9s} {''.join(dong)}")</code></pre>
<div class="out">μ thật = 50, σ = 6, n = 9, mô phỏng 20000 mẫu
ước lượng | TB   | chệch | độ lệch chuẩn | MSE
A: x̄     | 50.01 |  0.01 |         2.010 |   4.04
B: x̄ + 3 | 53.01 |  3.01 |         2.010 |  13.10
C: X1     | 50.06 |  0.06 |         6.010 |  36.12
D: X1 + 3 | 53.06 |  3.06 |         6.010 |  45.48
Thước 35..65 ('|' = μ thật, '*' = TB, '#' = TB trùng μ thật, [ ] = TB ± 1 độ lệch chuẩn)
A: x̄                               [   #   ]                          
B: x̄ + 3                               | [   *   ]                    
C: X1                       [           #           ]                  
D: X1 + 3                         [     |     *           ]            </div>
<p>Reading the output: A and C average ≈ 50 (unbiased) but C is three times as wide as A. B and D are pushed right by exactly 3 units (biased). MSE: A ≈ 4, B ≈ 13 (= 4 + 3²), C ≈ 36, D ≈ 45 (= 36 + 9): exactly V + bias².</p>

<p><strong>(2) Exhaustive counting: E(x̄), E(s²), E(p̂) exactly, with fractions.</strong> A tiny population {1, 3, 5, 11}, all 16 samples of size 2 with replacement. The last line shows what happens when you sample <em>without replacement</em> (see ★).</p>
<pre><code class="language-python">import math
from fractions import Fraction as F
from itertools import product, permutations

# A tiny population: N = 4 values. Samples of size n = 2 with replacement: 4 × 4 = 16 samples.
tt = [1, 3, 5, 11]
N = len(tt)
mu = F(sum(tt), N)
sigma2 = sum((F(v) - mu) ** 2 for v in tt) / N
print("Tổng thể", tt, " μ =", mu, " σ² =", sigma2, " σ =", round(math.sqrt(sigma2), 4))

mau = list(product(tt, repeat=2))
xb = [F(a + b, 2) for a, b in mau]
s2 = [(F(a) - F(a + b, 2)) ** 2 + (F(b) - F(a + b, 2)) ** 2 for a, b in mau]  # divide by n−1 = 1
E_xb = sum(xb) / len(mau)
V_xb = sum((v - E_xb) ** 2 for v in xb) / len(mau)
E_s2 = sum(s2) / len(mau)
E_chia_n = sum(v / 2 for v in s2) / len(mau)
E_s = sum(math.sqrt(v) for v in s2) / len(mau)
print("Số mẫu:", len(mau))
print("E(x̄) =", E_xb, " (bằng μ: không chệch)")
print("V(x̄) =", V_xb, " (σ²/n =", sigma2 / 2, ")")
print("E(s²) =", E_s2, " (bằng σ²: không chệch)")
print("E(chia n) =", E_chia_n, " (bằng (n−1)/n · σ² =", sigma2 / 2, "): chệch")
print("E(s) =", round(E_s, 4), " &lt; σ =", round(math.sqrt(sigma2), 4), ": s chệch thấp dù s² không chệch")

# Proportion: 3 of the 4 elements are "successes" (1), p = 3/4
tt01 = [1, 1, 1, 0]
p = F(sum(tt01), N)
ph = [F(a + b, 2) for a, b in product(tt01, repeat=2)]
E_ph = sum(ph) / len(ph)
V_ph = sum((v - E_ph) ** 2 for v in ph) / len(ph)
print("p =", p, " E(p̂) =", E_ph, " V(p̂) =", V_ph, " p(1 − p)/n =", p * (1 - p) / 2)

# Without replacement (no repeated element): the variance of x̄ is smaller than σ²/n
kl = list(permutations(tt, 2))
xb2 = [F(a + b, 2) for a, b in kl]
E2 = sum(xb2) / len(kl)
V2 = sum((v - E2) ** 2 for v in xb2) / len(kl)
print("Không hoàn lại:", len(kl), "mẫu, E(x̄) =", E2, " V(x̄) =", V2, " &lt; σ²/n =", sigma2 / 2)</code></pre>
<div class="out">Tổng thể [1, 3, 5, 11]  μ = 5  σ² = 14  σ = 3.7417
Số mẫu: 16
E(x̄) = 5  (bằng μ: không chệch)
V(x̄) = 7  (σ²/n = 7 )
E(s²) = 14  (bằng σ²: không chệch)
E(chia n) = 7  (bằng (n−1)/n · σ² = 7 ): chệch
E(s) = 2.8284  &lt; σ = 3.7417 : s chệch thấp dù s² không chệch
p = 3/4  E(p̂) = 3/4  V(p̂) = 3/32  p(1 − p)/n = 3/32
Không hoàn lại: 12 mẫu, E(x̄) = 5  V(x̄) = 14/3  &lt; σ²/n = 7</div>
<p>Reading the output: E(x̄) = 5 = μ; E(s²) = 14 = σ²; E(divide by n) = 7 = (n − 1)/n · σ² = σ²/2; E(p̂) = 3/4 = p and V(p̂) = 3/32 = p(1 − p)/n. But E(s) = 2.8284 &lt; σ = 3.7417: s² is unbiased while s is biased low.</p>

<p><strong>(3) Simulating 100 000 samples: s² with n − 1 is unbiased, with n it has bias −σ²/n.</strong></p>
<pre><code class="language-python">import random
import math

random.seed(291)
mu, sigma = 50, 10          # σ² = 100
N = 100000                  # number of simulated samples for each n
print("Tổng thể chuẩn μ = 50, σ² = 100. Mỗi dòng: ", N, "mẫu cỡ n.")
print("  n | TB của s² (chia n−1) | TB của chia n | lý thuyết (n−1)/n·σ² | chệch | TB của s | σ")
for n in (2, 5, 10, 30):
    t1 = t2 = ts = 0.0
    for _ in range(N):
        x = [random.gauss(mu, sigma) for _ in range(n)]
        xb = sum(x) / n
        ss = sum((v - xb) ** 2 for v in x)
        t1 += ss / (n - 1)
        t2 += ss / n
        ts += math.sqrt(ss / (n - 1))
    ly_thuyet = (n - 1) / n * sigma ** 2
    print(f"{n:3d} | {t1 / N:20.2f} | {t2 / N:13.2f} | {ly_thuyet:20.2f} | {t2 / N - sigma ** 2:6.2f} | {ts / N:8.3f} | {sigma}")</code></pre>
<div class="out">Tổng thể chuẩn μ = 50, σ² = 100. Mỗi dòng:  100000 mẫu cỡ n.
  n | TB của s² (chia n−1) | TB của chia n | lý thuyết (n−1)/n·σ² | chệch | TB của s | σ
  2 |               100.05 |         50.02 |                50.00 | -49.98 |    7.974 | 10
  5 |               100.49 |         80.39 |                80.00 | -19.61 |    9.425 | 10
 10 |                99.97 |         89.98 |                90.00 | -10.02 |    9.724 | 10
 30 |               100.08 |         96.74 |                96.67 |  -3.26 |    9.918 | 10</div>
<p>Reading the output: the divide-by-(n − 1) column is always ≈ 100 (a few tenths of wobble around 100 is just simulation noise). The divide-by-n column follows the theory column 50, 80, 90, 96.67, and the bias −49.98, −19.61, −10.02, −3.26 ≈ −σ²/n = −50, −20, −10, −3.33. The last-but-one column (the average of s) is always below 10: s is biased low, only mildly for large n.</p>

<p><strong>(4) MSE of three divisors for the same normal population.</strong> Theory used in the program: the estimator Σ(x − x̄)²/d has V = 2(n − 1)σ⁴/d² and bias ((n − 1)/d − 1)σ² for a normal population (a result outside the textbook).</p>
<pre><code class="language-python">import random

random.seed(2024)
sigma2 = 100.0
n = 5
N = 60000
chia = {"n − 1": n - 1, "n": n, "n + 1": n + 1}
tong = {k: 0.0 for k in chia}
tong2 = {k: 0.0 for k in chia}
for _ in range(N):
    x = [random.gauss(0, 10) for _ in range(n)]
    xb = sum(x) / n
    ss = sum((v - xb) ** 2 for v in x)
    for k, d in chia.items():
        e = ss / d
        tong[k] += e
        tong2[k] += (e - sigma2) ** 2

# Theory for a normal population: V = 2(n−1)σ⁴/d², bias = ((n−1)/d − 1)σ²
print("n =", n, " σ² =", sigma2, " số mẫu mô phỏng =", N)
for k, d in chia.items():
    tb = tong[k] / N
    mse_mp = tong2[k] / N
    chech_lt = ((n - 1) / d - 1) * sigma2
    var_lt = 2 * (n - 1) * sigma2 ** 2 / d ** 2
    mse_lt = var_lt + chech_lt ** 2
    print(f"chia {k:5s}: TB = {tb:7.2f} | chệch lý thuyết = {chech_lt:7.2f} | MSE lý thuyết = {mse_lt:8.1f} | MSE mô phỏng = {mse_mp:8.1f}")</code></pre>
<div class="out">n = 5  σ² = 100.0  số mẫu mô phỏng = 60000
chia n − 1: TB =  100.19 | chệch lý thuyết =    0.00 | MSE lý thuyết =   5000.0 | MSE mô phỏng =   5009.6
chia n    : TB =   80.15 | chệch lý thuyết =  -20.00 | MSE lý thuyết =   3600.0 | MSE mô phỏng =   3600.0
chia n + 1: TB =   66.80 | chệch lý thuyết =  -33.33 | MSE lý thuyết =   3333.3 | MSE mô phỏng =   3329.0</div>
<p>Reading the output: dividing by n − 1 is unbiased but has the largest MSE (5000); dividing by n + 1 has bias −33.33 but an MSE of only 3333.3. The simulation (last column) matches theory. The exam still picks n − 1 because it asks for the <em>unbiased</em> estimator.</p>

<p><strong>(5) The standard error shrinks like √n.</strong> For each n we draw 4000 samples; the <code>#</code> bar is proportional to the standard deviation of x̄.</p>
<pre><code class="language-python">import random
import math

random.seed(7)
mu, sigma = 50, 10
M = 4000     # number of samples for each n
print("Tổng thể chuẩn μ = 50, σ = 10. Với mỗi n lấy", M, "mẫu, tính x̄ từng mẫu.")
print("    n | σ/√n lý thuyết | độ lệch chuẩn của các x̄ | TB của các x̄")
for n in (1, 4, 16, 64, 256):
    xs = []
    for _ in range(M):
        xs.append(sum(random.gauss(mu, sigma) for _ in range(n)) / n)
    tb = sum(xs) / M
    sd = math.sqrt(sum((v - tb) ** 2 for v in xs) / (M - 1))
    thanh = "#" * round(sd * 4)
    print(f"{n:5d} | {sigma / math.sqrt(n):14.3f} | {sd:24.3f} | {tb:12.3f}  {thanh}")</code></pre>
<div class="out">Tổng thể chuẩn μ = 50, σ = 10. Với mỗi n lấy 4000 mẫu, tính x̄ từng mẫu.
    n | σ/√n lý thuyết | độ lệch chuẩn của các x̄ | TB của các x̄
    1 |         10.000 |                   10.044 |       49.998  ########################################
    4 |          5.000 |                    4.880 |       50.058  ####################
   16 |          2.500 |                    2.486 |       50.001  ##########
   64 |          1.250 |                    1.258 |       50.025  #####
  256 |          0.625 |                    0.616 |       49.995  ##</div>
<p>Reading the output: each time n grows ×4 (1 → 4 → 16 → 64 → 256) the standard deviation of x̄ halves (10 → 5 → 2.5 → 1.25 → 0.625). The average of the x̄ column stays ≈ 50: a bigger n does not move the centre, it only narrows the spread. Note that for n = 1 the mean is a single observation, so SE = σ.</p>

<h3>🎯 What the exam asks</h3>
<p><strong>(a) The question types of this topic in PT/FE</strong> (drawn from real papers, described qualitatively):</p>
<ul>
<li><strong>Standard error of the sample mean</strong> given μ and σ or σ² and n. Questions often give the <em>variance</em> to test whether you take the root; the distractors are the variance σ²/n, an unreduced σ, or a wrongly divided value.</li>
<li><strong>Solving for the sample size</strong>: "how large must the sample be if the standard error is …" with the population variance; the answer is an integer rounded up.</li>
<li><strong>True/false statements about the sampling distribution of x̄</strong>: its mean is always μ, its standard deviation is σ/√n (not σ), its shape is approximately normal only for large n or a normal population (lesson 6.4). Statements like "mean = μ" are usually the correct ones, "SD = σ" is the distractor.</li>
<li><strong>Point estimate of a parameter</strong> from a few numbers: the mean, the variance (distractor: divide by n), the standard deviation (distractor: forgetting the root), the proportion.</li>
<li><strong>The concept of an "unbiased estimator"</strong>, including in the regression chapter (the least-squares slope and intercept are unbiased): an option saying "E(estimator) = parameter" is correct.</li>
<li>Probability questions such as P(x̄ &gt; a) or "above what value do 2.5% of sample means fall": all standardise with SE = σ/√n (details in lessons 6.1 and 6.4).</li>
</ul>
<p><strong>(b) Six exam-style multiple-choice questions</strong> (numbers differ from the real papers; every answer is checked by <code>10-de.py</code>):</p>
<p><strong>Question 1.</strong> A random sample of n = 5 battery lifetimes (hours): 41, 38, 44, 40, 47. A point estimate of the population variance σ² is: A. 10 · B. 3.5355 · C. 12.5 · D. 42.</p>
<p><strong>Question 2.</strong> In a random sample of 120 users, 18 clicked the new button. The point estimate of the population proportion that click is: A. 0.1765 · B. 0.15 · C. 0.85 · D. 6.6667.</p>
<p><strong>Question 3.</strong> A population has variance 20. For a random sample of n = 80, the standard error of the sample mean is: A. 0.0559 · B. 4.4721 · C. 0.25 · D. 0.5.</p>
<p><strong>Question 4.</strong> A population has variance 30. How large must the random sample be so that the standard error of the sample mean is 1.2 (round up to an integer)? A. 20 · B. 21 · C. 25 · D. 5.</p>
<p><strong>Question 5.</strong> X₁, X₂, X₃, X₄ is a random sample with E(X<sub>i</sub>) = μ. Which is an unbiased estimator of μ? A. (2X₁ + X₂ + X₄)/4 · B. (X₁ + X₂ + X₃)/4 · C. (X₁ + X₂ + X₃ + X₄)/3 · D. X₁ + X₂.</p>
<p><strong>Question 6.</strong> An estimator has bias 1.5 and variance 4. Its mean squared error is: A. 5.5 · B. 4 · C. 2.25 · D. 6.25.</p>
<pre><code class="language-python">import math
from statistics import mean, variance, stdev, pvariance
from math import sqrt, ceil

print("Câu 1: điểm ước lượng của σ²")
x = [41, 38, 44, 40, 47]
print("  n =", len(x), " x̄ =", mean(x), " Σ(x − x̄)² =", sum((v - mean(x)) ** 2 for v in x))
print("  s² =", variance(x), " | chia n:", pvariance(x), " | s =", round(stdev(x), 4), " | x̄ =", mean(x))

print("Câu 2: điểm ước lượng của p")
print("  p̂ = 18/120 =", round(18 / 120, 4), " | 18/102 =", round(18 / 102, 4), " | 1 − p̂ =", round(1 - 18 / 120, 4), " | 120/18 =", round(120 / 18, 4))

print("Câu 3: sai số chuẩn của x̄, σ² = 20, n = 80")
print("  σ/√n =", round(sqrt(20 / 80), 4), " | σ²/n =", round(20 / 80, 4), " | σ =", round(sqrt(20), 4), " | √20/80 =", round(sqrt(20) / 80, 4))

print("Câu 4: cỡ mẫu, σ² = 30, SE = 1.2")
t = 30 / 1.2 ** 2
print("  σ²/SE² =", round(t, 4), " → n =", ceil(t), " | làm tròn xuống:", int(t), " | σ²/SE =", 30 / 1.2, " | √σ²/SE =", round(sqrt(30) / 1.2, 4))
print("  SE tại n = 21:", round(sqrt(30 / 21), 4), " tại n = 20:", round(sqrt(30 / 20), 4))

print("Câu 5: ước lượng không chệch của μ, E(Xi) = μ")
for ten, c, d in (("A (2X1+X2+X4)/4", [2, 1, 0, 1], 4), ("B (X1+X2+X3)/4", [1, 1, 1, 0], 4), ("C (X1+X2+X3+X4)/3", [1, 1, 1, 1], 3), ("D X1+X2", [1, 1, 0, 0], 1)):
    print("  ", ten, ": E = μ ×", round(sum(c) / d, 4))

print("Câu 6: MSE, chệch 1.5, phương sai 4")
print("  V + chệch² =", 4 + 1.5 ** 2, " | V + chệch =", 4 + 1.5, " | V =", 4, " | chệch² =", 1.5 ** 2)</code></pre>
<div class="out">Câu 1: điểm ước lượng của σ²
  n = 5  x̄ = 42  Σ(x − x̄)² = 50
  s² = 12.5  | chia n: 10  | s = 3.5355  | x̄ = 42
Câu 2: điểm ước lượng của p
  p̂ = 18/120 = 0.15  | 18/102 = 0.1765  | 1 − p̂ = 0.85  | 120/18 = 6.6667
Câu 3: sai số chuẩn của x̄, σ² = 20, n = 80
  σ/√n = 0.5  | σ²/n = 0.25  | σ = 4.4721  | √20/80 = 0.0559
Câu 4: cỡ mẫu, σ² = 30, SE = 1.2
  σ²/SE² = 20.8333  → n = 21  | làm tròn xuống: 20  | σ²/SE = 25.0  | √σ²/SE = 4.5644
  SE tại n = 21: 1.1952  tại n = 20: 1.2247
Câu 5: ước lượng không chệch của μ, E(Xi) = μ
   A (2X1+X2+X4)/4 : E = μ × 1.0
   B (X1+X2+X3)/4 : E = μ × 0.75
   C (X1+X2+X3+X4)/3 : E = μ × 1.3333
   D X1+X2 : E = μ × 2.0
Câu 6: MSE, chệch 1.5, phương sai 4
  V + chệch² = 6.25  | V + chệch = 5.5  | V = 4  | chệch² = 2.25</div>
<table>
<thead><tr><th>Q</th><th>Answer</th><th>Short solution</th><th>Why the tempting distractors are wrong</th></tr></thead>
<tbody>
<tr><td>1</td><td><strong>C. 12.5</strong></td><td>x̄ = 42; Σ(x − x̄)² = 50; s² = 50/(5 − 1) = 12.5.</td><td>A (10) divides by n = 5. B (3.5355) is s, but the question asks for the variance. D is x̄.</td></tr>
<tr><td>2</td><td><strong>B. 0.15</strong></td><td>p̂ = 18/120 = 0.15.</td><td>A = 18/102 is the ratio of clickers to non-clickers (the odds), not a proportion. C = 1 − p̂ (those who did not click). D = 120/18 is inverted.</td></tr>
<tr><td>3</td><td><strong>D. 0.5</strong></td><td>SE = √(σ²/n) = √(20/80) = √0.25 = 0.5.</td><td>C (0.25) is σ²/n, root forgotten. B (4.4721) is σ not yet divided by √n. A (0.0559) takes the root of the numerator but divides by the whole n.</td></tr>
<tr><td>4</td><td><strong>B. 21</strong></td><td>n = σ²/SE² = 30/1.44 = 20.83, rounded up to 21 (n = 20 gives SE = 1.2247 &gt; 1.2; n = 21 gives 1.1952).</td><td>A (20) rounds down, the SE still exceeds the target. C (25) = σ²/SE forgets to square the SE. D (5) = σ/SE = 4.56 rounded, forgets to square.</td></tr>
<tr><td>5</td><td><strong>A</strong></td><td>E = μ(2 + 1 + 1)/4 = μ. Coefficients adding to 1 means unbiased.</td><td>B has coefficient sum 3/4; C has 4/3; D has 2. All three look familiar because they are sums of the X's.</td></tr>
<tr><td>6</td><td><strong>D. 6.25</strong></td><td>MSE = V + bias² = 4 + 1.5² = 6.25.</td><td>A (5.5) adds the bias without squaring. B (4) ignores the bias. C (2.25) squares the bias but forgets the variance.</td></tr>
</tbody>
</table>
<p><strong>(c) Speed tips and self-checks:</strong> (1) SE must be <em>smaller</em> than σ (or s); an answer larger than σ means you forgot to divide by √n. (2) SE has the units of the data; a variance has squared units. (3) p̂ must lie in [0, 1]; s² ≥ 0. (4) Finding n: put n back into SE = σ/√n and check it is ≤ the target. (5) Unbiased linear combination: add the coefficients, 1 means unbiased. (6) If the question says "variance", take the root at once to get σ before doing anything else.</p>
<p><strong>(d) Common traps:</strong> σ versus σ/√n; σ² versus σ; dividing by n versus n − 1 for the sample variance; rounding n down; forgetting to square the bias in the MSE; confusing p̂ with the odds p̂/(1 − p̂) or with 1 − p̂.</p>

<h3>How it is done at work</h3>
<p>In a real project a point estimate always travels with its standard error: one number without an SE is like reporting "the API is fast" without saying how fast or how sure you are. Example for cuongthai.com (made-up numbers): the team wants the mean response time of an endpoint and tries the first 100, 400 and 1600 requests of the log (simulated, true mean 180 ms, σ = 40 ms):</p>
<pre><code class="language-python">import random
import math

random.seed(2911)
# Simulated API response-time log of cuongthai.com (made-up numbers): mean 180 ms, σ = 40 ms
log = [random.gauss(180, 40) for _ in range(1600)]
print("Ước lượng thời gian phản hồi trung bình, lấy đầu log để thử các cỡ mẫu khác nhau")
print("    n |   x̄ (ms) |  s (ms) | se(x̄) = s/√n")
for n in (100, 400, 1600):
    m = log[:n]
    xb = sum(m) / n
    s = math.sqrt(sum((v - xb) ** 2 for v in m) / (n - 1))
    print(f"{n:5d} | {xb:8.2f} | {s:7.2f} | {s / math.sqrt(n):8.3f}")

# 5xx error rate: 31 errors in 1600 requests
X, n = 31, 1600
ph = X / n
print("Tỷ lệ lỗi: p̂ =", X, "/", n, "=", round(ph, 5), " se(p̂) =", round(math.sqrt(ph * (1 - ph) / n), 5))</code></pre>
<div class="out">Ước lượng thời gian phản hồi trung bình, lấy đầu log để thử các cỡ mẫu khác nhau
    n |   x̄ (ms) |  s (ms) | se(x̄) = s/√n
  100 |   187.58 |   43.56 |    4.356
  400 |   182.15 |   43.16 |    2.158
 1600 |   180.07 |   41.18 |    1.029
Tỷ lệ lỗi: p̂ = 31 / 1600 = 0.01937  se(p̂) = 0.00345</div>
<p>Reading the output: every time n grows ×4 the se(x̄) roughly halves (4.356 → 2.158 → 1.029), the √n law; x̄ closes in on 180. The 5xx error rate 31/1600 ≈ 1.94% comes with se ≈ 0.345 percentage points. Real tools: Excel <code>=AVERAGE(...)</code>, <code>=STDEV.S(...)</code>, <code>=STDEV.S(...)/SQRT(COUNT(...))</code>; SQL <code>AVG(x)</code>, <code>STDDEV_SAMP(x)</code>; Python <code>statistics.mean</code>, <code>statistics.stdev</code>. In an A/B test every metric (conversion rate, load time) is reported as a point estimate plus its SE; for more, see the statistics course in /courses: <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-1-phan-phoi-mau">lesson 4.1 — sampling distributions by simulation</a>.</p>
<div class="note-ct"><strong>Field experience:</strong> when a log contains a few extremely slow hung requests, x̄ and s are dragged hard (see <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-3-tom-tat-so">lesson 5.3</a>), so people usually also report the median and p95. The best point estimate of a "typical level" depends on the goal; x̄ is the textbook standard because it is unbiased and its SE has a compact formula.</div>

<h3>The interviewer will ask</h3>
<ul>
<li><strong>"Why is the sample variance divided by n − 1?"</strong> Answer: x̄ sits closer to the data than μ does, so Σ(x − x̄)² is smaller than Σ(x − μ)² on average by exactly one σ²; indeed E[Σ(x − x̄)²] = (n − 1)σ², so dividing by n − 1 makes it unbiased. Adding "dividing by n is biased by −σ²/n" earns extra credit.</li>
<li><strong>"If I double the data, how much does the error shrink?"</strong> Answer: SE = σ/√n, so it only drops to 1/√2 ≈ 0.71; halving the error needs four times the data, so returns diminish.</li>
<li><strong>"Is an unbiased estimator always better than a biased one?"</strong> Answer: no. The overall criterion is MSE = variance + bias²; sometimes a little bias is accepted to cut a lot of variance (the bias–variance trade-off in machine learning).</li>
</ul>

<h3>★ Advanced / outside the textbook (not examined)</h3>
<ul>
<li><strong>s is biased low although s² is unbiased.</strong> The square root is a concave function, so E(√s²) &lt; √E(s²) = σ (Jensen's inequality). The program <code>08-vet-can.py</code> gives E(s) = 2.8284 &lt; σ = 3.7417. There is no general formula for an "unbiased estimator of σ"; for a normal population there is a specific correction factor, but in practice everyone still uses s.</li>
<li><strong>Sampling without replacement from a finite population.</strong> When you take n different elements out of N, the observations are not independent and V(x̄) = (σ²/n) · (N − n)/(N − 1), smaller than σ²/n. The last line of <code>08-vet-can.py</code>: V(x̄) = 14/3 versus σ²/n = 7 (matching 7 · 2/3). When N is huge compared with n the factor is ≈ 1, so the textbook ignores it. The exam keyword "without replacement" hints at this, but FE questions rarely require the correction.</li>
<li><strong>Relative efficiency.</strong> For a normal population the sample median is also an unbiased estimator of μ but worse than x̄. The program <code>13-nang-cao-trung-vi.py</code> gives a variance ratio of 1.535, heading towards π/2 ≈ 1.571 for large n. Among unbiased estimators of μ for a normal population, x̄ has the smallest variance (MVUE, minimum variance unbiased estimator).</li>
<li><strong>Consistency.</strong> An estimator is "consistent" if it converges to θ as n → ∞ (SE → 0 and bias → 0). x̄, p̂ and s² are all consistent; that is why more data is more trustworthy. This is the law of large numbers (Bernoulli, "Ars Conjectandi", printed in 1713).</li>
<li><strong>Why small samples need the t distribution.</strong> When n is small, s is an uncertain estimate of σ, so the ratio (x̄ − μ)/(s/√n) is no longer normal. William Sealy Gosset, who worked at the Guinness brewery, published the t distribution in 1908 under the pen name "Student". You meet it in Chapter 7.</li>
<li><strong>What if there is no formula for the SE?</strong> For complicated statistics (the median, p95) people estimate the SE with the bootstrap: <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-3-bootstrap">lesson 4.3 of the Statistics &amp; Data Science course</a> (outside MAS291).</li>
</ul>
<p>A program for the relative efficiency of the median versus the mean (previous section):</p>
<pre><code class="language-python">import random
import math

random.seed(5)
n = 25
M = 20000
mu, sigma = 0, 10
tb_xb = []
tb_med = []
for _ in range(M):
    x = sorted(random.gauss(mu, sigma) for _ in range(n))
    tb_xb.append(sum(x) / n)
    tb_med.append(x[n // 2])      # n = 25 is odd: the median is the middle element

def pvar(v):
    m = sum(v) / len(v)
    return sum((a - m) ** 2 for a in v) / len(v)

print("Tổng thể chuẩn μ = 0, σ = 10, n = 25, mô phỏng", M, "mẫu")
print("TB các x̄ =", round(sum(tb_xb) / M, 3), " V(x̄) mô phỏng =", round(pvar(tb_xb), 3), " σ²/n =", sigma ** 2 / n)
print("TB các trung vị =", round(sum(tb_med) / M, 3), " V(trung vị) mô phỏng =", round(pvar(tb_med), 3))
print("Tỉ số V(trung vị)/V(x̄) =", round(pvar(tb_med) / pvar(tb_xb), 3), " (khi n lớn tiến tới π/2 =", round(math.pi / 2, 3), ")")</code></pre>
<div class="out">Tổng thể chuẩn μ = 0, σ = 10, n = 25, mô phỏng 20000 mẫu
TB các x̄ = 0.012  V(x̄) mô phỏng = 3.984  σ²/n = 4.0
TB các trung vị = 0.01  V(trung vị) mô phỏng = 6.114
Tỉ số V(trung vị)/V(x̄) = 1.535  (khi n lớn tiến tới π/2 = 1.571 )</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>A page loads in 3.2, 2.8, 3.5, 3.0, 3.1 seconds (made-up numbers). <strong>On paper</strong>: compute n, x̄, then Σ(x − x̄)², s², s.</li>
<li>Compute se(x̄) = s/√n. Then suppose σ = 0.25 seconds is known: what is the true SE?</li>
<li>Compute the divide-by-n variance and compare it with s²; write down the gap.</li>
<li>What n gives SE = 0.05 if σ = 0.25?</li>
<li>Run <code>12-thuc-hanh.py</code> to check.</li>
</ol>
<p><strong>Done when:</strong> you have x̄ = 3.12, Σ(x − x̄)² = 0.268, s² = 0.067, s ≈ 0.2588, se ≈ 0.1158; with σ = 0.25 the SE ≈ 0.1118; the divide-by-n value 0.0536 (smaller than 0.067); and n = 25. The program prints exactly these numbers.</p></div>
<pre><code class="language-python">import math
from statistics import mean, variance, stdev, pvariance

# Page load times (seconds): 3.2, 2.8, 3.5, 3.0, 3.1 (chosen by us)
x = [3.2, 2.8, 3.5, 3.0, 3.1]
n = len(x)
print("Bước 1: n =", n, " x̄ =", round(mean(x), 4))
ss = sum((v - mean(x)) ** 2 for v in x)
print("Bước 2: Σ(x − x̄)² =", round(ss, 4), " s² =", round(ss / (n - 1), 4), " s =", round(stdev(x), 4))
print("Bước 3: se(x̄) = s/√n =", round(stdev(x) / math.sqrt(n), 4))
print("Bước 4: chia n cho", round(pvariance(x), 4), " nhỏ hơn s² =", round(variance(x), 4))
print("Bước 5: nếu σ = 0.25 đã biết thì SE = σ/√n =", round(0.25 / math.sqrt(n), 4))
print("Bước 6: muốn SE = 0.05 với σ = 0.25 cần n =", math.ceil((0.25 / 0.05) ** 2))</code></pre>
<div class="out">Bước 1: n = 5  x̄ = 3.12
Bước 2: Σ(x − x̄)² = 0.268  s² = 0.067  s = 0.2588
Bước 3: se(x̄) = s/√n = 0.1158
Bước 4: chia n cho 0.0536  nhỏ hơn s² = 0.067
Bước 5: nếu σ = 0.25 đã biết thì SE = σ/√n = 0.1118
Bước 6: muốn SE = 0.05 với σ = 0.25 cần n = 25</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">parameter, θ</span><span class="v">the true number of the population, fixed and unknown (μ, σ², p).</span></div>
<div class="kv"><span class="k">statistic</span><span class="v">a number computed from a sample (x̄, s², p̂); random.</span></div>
<div class="kv"><span class="k">estimator / estimate</span><span class="v">the formula that turns a sample into a number / the specific number from one sample.</span></div>
<div class="kv"><span class="k">point estimate</span><span class="v">a single number used to guess a parameter.</span></div>
<div class="kv"><span class="k">bias / unbiased</span><span class="v">bias = E(θ̂) − θ; unbiased when it equals 0.</span></div>
<div class="kv"><span class="k">standard error</span><span class="v">the standard deviation of an estimator; SE(x̄) = σ/√n, estimated by s/√n.</span></div>
<div class="kv"><span class="k">MSE (mean squared error)</span><span class="v">E[(θ̂ − θ)²] = V(θ̂) + bias².</span></div>
<div class="kv"><span class="k">random sample</span><span class="v">n independent observations with the same distribution as the population.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>The parameter θ is fixed but unknown; the estimator θ̂ is computed from the sample and is a random variable. Usual pairs: μ ↔ x̄, σ² ↔ s², σ ↔ s, p ↔ p̂ = X/n.</li>
<li>Unbiased means E(θ̂) = θ. x̄, p̂ and s² (divide by n − 1) are all unbiased; dividing by n makes the variance estimate biased low by σ²/n.</li>
<li>SE(x̄) = σ/√n (σ known) or s/√n (σ unknown); SE(p̂) = √(p̂(1 − p̂)/n). To halve the SE you need four times the data.</li>
<li>Sample size for a target SE: n = (σ/SE)², always round up; remember to take the root when the question gives a variance.</li>
<li>MSE = V(θ̂) + bias². For an unbiased estimator the MSE is just the variance.</li>
<li>Quick test for a linear estimator: coefficients adding to 1 means unbiased; V = σ² · Σc².</li>
</ul>
<p>Next: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-4-clt-di-sau">lesson 6.4 — the Central Limit Theorem in depth</a>. Practise exams: <a href="/exam?course=MAS291">the MAS291 exam room</a>.</p>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Python — statistics module</span><span class="lc-sub">Official documentation of mean, variance (sample) and pvariance (population).</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Bias_of_an_estimator" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Bias of an estimator (Wikipedia)</span><span class="lc-sub">Definition of bias, the s² and s examples, with proofs.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Standard_error" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Standard error (Wikipedia)</span><span class="lc-sub">Standard error of the mean, when to use s instead of σ, numeric examples.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Mean_squared_error" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Mean squared error (Wikipedia)</span><span class="lc-sub">MSE of an estimator and its split into variance plus squared bias.</span></span>
</a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-2-clt">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Statistics &amp; Data Science course — lesson 4.2</span><span class="lc-sub">The CLT and the standard error by simulation, a deeper look at this topic.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 6 · Bài 6.3 · Montgomery chương 7 — Point Estimation (ước lượng điểm của tham số)</span>
<h2>Một con số đại diện cho cả tổng thể: x̄, s², p̂ làm ước lượng — và hai câu hỏi phải hỏi: "có chệch không?" và "sai số bao nhiêu?"</h2>
<p class="lead">Bạn không thể đo hết mọi request của cuongthai.com, chỉ đo một mẫu rồi dùng <em>một con số</em> để đoán con số thật của cả tổng thể. Bài này dạy ba việc: (1) phân biệt <strong>tham số</strong> (con số thật, không biết) với <strong>ước lượng</strong> (con số đoán, tính từ mẫu); (2) kiểm một ước lượng có <strong>không chệch</strong> (unbiased) không, và vì sao s² chia cho n − 1 thì không chệch còn chia cho n thì chệch (xem tận mắt bằng mô phỏng); (3) đo độ tin cậy của con số đoán bằng <strong>sai số chuẩn</strong> SE(x̄) = σ/√n và <strong>MSE</strong>. Học xong, mọi câu "điểm ước lượng của … là" và "sai số chuẩn của trung bình mẫu là" bạn tính được trong một phút.</p>
<div class="callout ok"><strong>Phần này ứng với:</strong> Montgomery &amp; Runger chương 7 "Point Estimation of Parameters and Sampling Distributions" — mục <strong>7.1 Point Estimation</strong> và phần khái niệm chung về ước lượng điểm (không chệch, phương sai, sai số chuẩn, MSE) của chính chương đó (số mục con thay đổi theo bản in). FLM <strong>buổi 31–32</strong>, CLO6. Trên web chương này đánh số là Chương 6. Bài nối tiếp: n − 1 và phương sai mẫu ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-3-tom-tat-so">bài 5.3</a>; kỳ vọng E( ) và phương sai V( ) ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-4-ky-vong-phuong-sai">bài 3.4</a>; nhị thức ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-5-deu-nhi-thuc">bài 3.5</a>. Ôn nhanh sai số chuẩn và z cho x̄ ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-clt">bài 6.1</a>. Bài kế tiếp: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-4-clt-di-sau">6.4 — CLT đi sâu</a> (hình dạng phân phối của x̄). Bài này mới chỉ dùng <em>kỳ vọng và phương sai</em> của x̄, chưa cần hình chuông.</div>

<h3>0. Đọc ký hiệu và từ khoá trước khi vào bài</h3>
<p>Mỗi ký hiệu chỉ là viết tắt của một câu tiếng Việt thường. Đọc to từng dòng một lần.</p>
<div class="kv-grid">
<div class="kv"><span class="k">θ (đọc "thê-ta")</span><span class="v">một tham số bất kỳ của tổng thể: có thể là μ, σ², p… Là con số <em>cố định nhưng không biết</em>.</span></div>
<div class="kv"><span class="k">θ̂ (đọc "thê-ta mũ")</span><span class="v">cái mũ nghĩa là "ước lượng của". θ̂ là con số đoán cho θ, tính từ mẫu. Với Montgomery: chữ hoa Θ̂ là <em>công thức/biến ngẫu nhiên</em>, chữ thường θ̂ là <em>con số cụ thể</em>.</span></div>
<div class="kv"><span class="k">statistic (thống kê)</span><span class="v">mọi con số tính từ mẫu: x̄, s², s, p̂, trung vị… Đổi mẫu thì đổi giá trị.</span></div>
<div class="kv"><span class="k">estimator (công thức ước lượng)</span><span class="v">cái <em>công thức</em> biến mẫu thành con số, ví dụ "cộng hết rồi chia n". Vì mẫu ngẫu nhiên nên estimator là một <em>biến ngẫu nhiên</em>.</span></div>
<div class="kv"><span class="k">estimate / point estimate (giá trị ước lượng, ước lượng điểm)</span><span class="v">con số cụ thể ra từ một mẫu cụ thể, ví dụ x̄ = 134.33. "Điểm" = một con số duy nhất, khác với "khoảng".</span></div>
<div class="kv"><span class="k">bias (độ chệch) = E(θ̂) − θ</span><span class="v">trung bình của ước lượng (qua mọi mẫu có thể) lệch khỏi giá trị thật bao nhiêu. Bằng 0 thì gọi là <strong>unbiased (không chệch)</strong>.</span></div>
<div class="kv"><span class="k">standard error (sai số chuẩn), SE</span><span class="v">độ lệch chuẩn của <em>chính ước lượng</em>: nó dao động bao nhiêu từ mẫu này sang mẫu khác. Với x̄: σ/√n.</span></div>
<div class="kv"><span class="k">MSE (mean squared error, sai số bình phương trung bình)</span><span class="v">E[(θ̂ − θ)²]: đo chung cả độ chệch lẫn độ dao động.</span></div>
<div class="kv"><span class="k">E( ), V( ), Σ</span><span class="v">E = kỳ vọng ("trung bình dài hạn"), V = phương sai, Σ đọc là xích-ma, nghĩa là "cộng hết lại".</span></div>
</div>
<p><strong>Từ khoá tiếng Anh trong đề báo hiệu dạng bài:</strong> "<em>point estimate</em> of the mean / variance / proportion" (một con số: dùng x̄, s², p̂) · "<em>unbiased</em> estimator" (kiểm E(θ̂) = θ) · "<em>bias</em>" (tính E(θ̂) − θ) · "<em>standard error</em> of the sample mean" (σ/√n) · "<em>estimated</em> standard error" (σ chưa biết, thay bằng s) · "<em>mean squared error</em>" (V + chệch²) · "<em>how large must the sample be</em> …" (giải ngược n từ SE) · "<em>random sample</em> of size n" (n quan sát độc lập, cùng phân phối).</p>

<h3>1. Tham số, thống kê, ước lượng: ai là cái gì</h3>
<p>Mọi bài suy luận thống kê đều có cùng một câu chuyện: có một <strong>tổng thể</strong> (population) mà ta muốn biết một đặc điểm của nó, nhưng không thể đo hết. Đặc điểm thật đó gọi là <strong>tham số</strong> (parameter), ký hiệu chung θ. Ta lấy một <strong>mẫu ngẫu nhiên</strong> (random sample) cỡ n, tính một con số từ mẫu gọi là <strong>thống kê</strong> (statistic), và dùng nó để <em>đoán</em> θ. Thống kê dùng với mục đích đoán gọi là <strong>ước lượng</strong>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tổng thể</span><span class="lz-d">Có tham số θ cố định, không biết (ví dụ thời gian phản hồi trung bình thật của mọi request).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Lấy mẫu ngẫu nhiên</span><span class="lz-d">X₁, X₂, …, X<sub>n</sub>: n con số, mỗi lần lấy ra một bộ khác nhau.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Estimator (công thức)</span><span class="lz-d">Ví dụ x̄ = (X₁ + … + X<sub>n</sub>) / n. Vì X ngẫu nhiên nên x̄ cũng ngẫu nhiên.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Estimate (con số)</span><span class="lz-d">Thay dữ liệu thật vào: θ̂ = 134.33. Đây là điểm ước lượng của θ.</span></div>
</div>
<p><strong>Liên tưởng cho dân lập trình.</strong> Estimator giống một hàm <code>double estimate(List&lt;Double&gt; sample)</code>; estimate là <em>giá trị trả về</em> cho một lần gọi với dữ liệu cụ thể. Mỗi lần bạn lấy mẫu khác, hàm trả về giá trị khác, nên "giá trị trả về" là biến ngẫu nhiên. Tham số θ giống một hằng số trong cấu hình máy chủ mà bạn không đọc được; bạn chỉ đoán nó qua log.</p>
<table>
<thead><tr><th>Muốn biết (tham số θ)</th><th>Estimator (thống kê)</th><th>Công thức</th><th>Ghi chú</th></tr></thead>
<tbody>
<tr><td>trung bình tổng thể μ</td><td>trung bình mẫu x̄</td><td>x̄ = Σx<sub>i</sub> / n</td><td>không chệch</td></tr>
<tr><td>phương sai tổng thể σ²</td><td>phương sai mẫu s²</td><td>s² = Σ(x<sub>i</sub> − x̄)² / (n − 1)</td><td>không chệch; chia n thì chệch</td></tr>
<tr><td>độ lệch chuẩn tổng thể σ</td><td>độ lệch chuẩn mẫu s</td><td>s = √s²</td><td>hơi chệch thấp (mục ★)</td></tr>
<tr><td>tỷ lệ tổng thể p</td><td>tỷ lệ mẫu p̂</td><td>p̂ = X / n (X = số "thành công")</td><td>không chệch</td></tr>
</tbody>
</table>
<p>Quy ước chữ: <strong>chữ Hy Lạp (μ, σ, p) là tham số của tổng thể</strong>, chữ Latin có gạch/mũ (x̄, s, p̂) là thống kê của mẫu. Đề thi hay hỏi thẳng "<em>the point estimate of the population mean is</em>": câu trả lời là x̄, một con số. Khoảng tin cậy (một đoạn thay vì một điểm) học ở Chương 7, bắt đầu từ <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-3-ci-biet-sigma">bài 7.3</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhầm ước lượng với tham số.</strong> "Trung bình của mẫu là 134.33" không có nghĩa trung bình thật là 134.33. x̄ chỉ là <em>cú đoán tốt nhất</em> từ một mẫu; lấy mẫu khác sẽ ra số khác. Đừng viết μ = 134.33 trong bài làm, hãy viết μ̂ = x̄ = 134.33.</p></div>

<h3>2. Hai kiểu sai của một ước lượng: lệch có hệ thống và rung ngẫu nhiên</h3>
<p>Một ước lượng chạy nhiều lần sẽ cho nhiều con số. Hình dung đó là các phát bắn vào bia, tâm bia là θ thật. Có <em>hai</em> lý do bắn trượt, hoàn toàn khác nhau:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chệch (bias): ngắm lệch có hệ thống</div><div class="lz-nsub">Như chiếc cân luôn hiển thị nặng hơn 3 kg: đo bao nhiêu lần cũng lệch cùng một phía. Tăng n KHÔNG sửa được.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Dao động (variance): tay run</div><div class="lz-nsub">Như chiếc cân đúng "trung bình" nhưng mỗi lần đọc nhảy lung tung. Tăng n làm giảm được (mục 4).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tốt nhất: không chệch và ít dao động</div><div class="lz-nsub">Các phát bắn cụm sát nhau và cụm ngay giữa tâm. Đó là điều ta muốn ở một ước lượng.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Xấu nhất: chệch và dao động mạnh</div><div class="lz-nsub">Cụm lệch khỏi tâm và còn rải rộng. MSE (mục 6) gộp cả hai kiểu sai vào một con số.</div></div></div>
</div>
<table>
<thead><tr><th></th><th>Dao động ít</th><th>Dao động nhiều</th></tr></thead>
<tbody>
<tr><td><strong>Không chệch</strong></td><td>x̄ (cân chuẩn, đọc nhiều lần lấy trung bình)</td><td>chỉ lấy một quan sát X₁ làm ước lượng của μ</td></tr>
<tr><td><strong>Chệch</strong></td><td>x̄ + 3 (cân lệch 3 kg nhưng ổn định)</td><td>X₁ + 3</td></tr>
</tbody>
</table>
<p>Chương trình đầu tiên ở mục 🐍 (<code>09-ban-bia.py</code>) mô phỏng đúng bốn ước lượng này của μ = 50, bạn sẽ thấy tận mắt: x̄ và X₁ đều trung bình ≈ 50 (không chệch) nhưng X₁ dao động gấp ba x̄; hai ước lượng "+ 3" đều lệch 3 đơn vị.</p>

<h3>3. Không chệch (unbiased): định nghĩa và hai ước lượng quen thuộc</h3>
<div class="formula"><span class="lbl">Độ chệch và ước lượng không chệch</span>bias(θ̂) = E(θ̂) − θ<br>θ̂ không chệch ⇔ E(θ̂) = θ ⇔ bias = 0</div>
<ul>
<li><strong>θ̂</strong>: ước lượng (biến ngẫu nhiên, thay đổi theo mẫu). <strong>θ</strong>: giá trị thật (hằng số, không biết).</li>
<li><strong>E(θ̂)</strong>: trung bình của θ̂ nếu bạn lặp lại việc lấy mẫu vô số lần. Không phải kết quả của một mẫu.</li>
<li><strong>Điều kiện:</strong> "không chệch" là tính chất của <em>công thức</em> (đúng trung bình dài hạn), không bảo đảm mỗi mẫu đều đúng. Một ước lượng không chệch vẫn có thể sai nhiều ở một mẫu cụ thể.</li>
</ul>
<p><strong>x̄ không chệch.</strong> Mẫu ngẫu nhiên gồm X₁, …, X<sub>n</sub> cùng phân phối, mỗi X<sub>i</sub> có E(X<sub>i</sub>) = μ. Kỳ vọng là tuyến tính (E của tổng = tổng các E, hằng số kéo ra ngoài):</p>
<div class="formula"><span class="lbl">E(x̄) = μ</span>E(x̄) = E[(X₁ + X₂ + … + X<sub>n</sub>) / n] = (1/n) · (μ + μ + … + μ) = (1/n) · nμ = μ</div>
<p>Không cần tổng thể chuẩn, không cần n lớn: <strong>với mọi tổng thể và mọi n</strong>, x̄ không chệch cho μ.</p>
<p><strong>p̂ không chệch.</strong> Gọi X là số lần "thành công" trong n phép thử độc lập, mỗi lần xác suất p, tức X ~ nhị thức (binomial) với E(X) = np (bài 3.5). Khi đó:</p>
<div class="formula"><span class="lbl">E(p̂) = p</span>p̂ = X / n ⇒ E(p̂) = E(X) / n = np / n = p</div>
<p>Ví dụ: tỷ lệ request lỗi thật là p = 0.05; lấy nhiều mẫu 500 request, p̂ của từng mẫu quanh quanh 0.05, trung bình dài hạn đúng 0.05.</p>
<p><strong>Xem bằng đếm vét cạn.</strong> Chương trình <code>08-vet-can.py</code> (mục 🐍) lấy một tổng thể nhỏ chỉ có 4 giá trị {1, 3, 5, 11}, liệt kê cả 16 mẫu cỡ 2 và tính E(x̄), E(p̂) bằng phân số chính xác: ra đúng μ và đúng p, không có sai số mô phỏng nào.</p>
<p><strong>Nếu… thì sao?</strong> Nếu bạn dùng "(X₁ + X₂ + X₃)/4" để đoán μ thì E = 3μ/4: chệch thấp, vì cộng 3 số mà chia cho 4. Nếu dùng "(X₁ + X₂ + X₃ + X₄)/3" thì E = 4μ/3: chệch cao. Mẹo kiểm nhanh một ước lượng dạng tổ hợp tuyến tính: <strong>các hệ số cộng lại phải bằng 1</strong> (ví dụ (2X₁ + X₂ + X₄)/4 có hệ số 2/4 + 1/4 + 1/4 = 1 nên không chệch).</p>

<h3>4. Sai số chuẩn: ước lượng dao động bao nhiêu</h3>
<p>Không chệch mới là một nửa chuyện. Hai ước lượng cùng không chệch (x̄ và X₁) khác nhau ở chỗ ai ổn định hơn. Thước đo ổn định là <strong>độ lệch chuẩn của chính ước lượng</strong>, gọi là <strong>sai số chuẩn</strong> (standard error, SE).</p>
<p><strong>Suy ra V(x̄).</strong> Dùng hai luật của phương sai (bài 3.4): V(aX) = a²V(X), và với các biến <em>độc lập</em> thì V(tổng) = tổng V. Mẫu ngẫu nhiên là n biến độc lập, mỗi biến có V(X<sub>i</sub>) = σ²:</p>
<div class="formula"><span class="lbl">Phương sai và sai số chuẩn của trung bình mẫu</span>V(x̄) = V[(X₁ + … + X<sub>n</sub>) / n] = (1/n²) · (σ² + … + σ²) = (1/n²) · nσ² = σ² / n<br>SE(x̄) = σ<sub>x̄</sub> = σ / √n</div>
<ul>
<li><strong>σ</strong>: độ lệch chuẩn của <em>một</em> quan sát (của tổng thể). <strong>n</strong>: cỡ mẫu. <strong>σ/√n</strong>: độ lệch chuẩn của <em>trung bình</em> của n quan sát.</li>
<li><strong>Điều kiện:</strong> các quan sát độc lập (lấy mẫu ngẫu nhiên có hoàn lại, hoặc tổng thể rất lớn so với n). Công thức đúng cho mọi hình dạng tổng thể, không cần chuẩn.</li>
<li><strong>Đơn vị:</strong> SE cùng đơn vị với dữ liệu (ms thì SE tính bằng ms).</li>
</ul>
<p><strong>Trực giác:</strong> khi lấy trung bình, sai lệch dương của quan sát này bù một phần cho sai lệch âm của quan sát kia, nên trung bình ổn định hơn từng quan sát. Nhưng bù chỉ theo √n chứ không theo n: muốn SE giảm <strong>một nửa</strong> phải tăng n lên <strong>bốn lần</strong>. Gấp đôi dữ liệu chỉ giảm SE còn khoảng 0.707 lần. Đây là lý do cuongthai.com thu 10 000 lượt đo chỉ chính xác hơn 1 000 lượt đo chừng ba lần, không phải mười lần. Chương trình <code>07-se-giam-theo-can-n.py</code> vẽ thanh ký tự minh hoạ.</p>
<table>
<thead><tr><th>Đại lượng</th><th>Công thức</th><th>Nó là độ lệch chuẩn của…</th></tr></thead>
<tbody>
<tr><td>σ</td><td>σ² = Σ(x − μ)² / N</td><td>MỘT quan sát của tổng thể (thường không biết)</td></tr>
<tr><td>s</td><td>s = √[Σ(x − x̄)² / (n − 1)]</td><td>dữ liệu của mẫu; là ước lượng của σ</td></tr>
<tr><td>σ/√n</td><td>SE khi biết σ</td><td>TRUNG BÌNH x̄ (thật, vì biết σ)</td></tr>
<tr><td>s/√n</td><td>se(x̄) = s / √n</td><td>TRUNG BÌNH x̄ (ước lượng, vì σ chưa biết). Montgomery gọi là <em>estimated standard error</em></td></tr>
</tbody>
</table>
<p>Thực tế σ hầu như không biết, nên con số bạn báo cáo là <strong>se(x̄) = s/√n</strong> (thay σ bằng ước lượng s của nó). Với tỷ lệ cũng tương tự: độ lệch chuẩn thật của p̂ là √(p(1 − p)/n); p chưa biết nên báo cáo <strong>se(p̂) = √(p̂(1 − p̂)/n)</strong>.</p>
<div class="formula"><span class="lbl">Ba công thức sai số chuẩn cần thuộc</span>σ<sub>x̄</sub> = σ / √n (biết σ)<br>se(x̄) = s / √n (chưa biết σ)<br>se(p̂) = √[p̂(1 − p̂) / n]<br>Cỡ mẫu cần cho SE mong muốn: n = (σ / SE)², làm tròn LÊN</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng σ thay cho σ/√n, hoặc σ² thay cho σ.</strong> Hỏi "sai số chuẩn của trung bình mẫu" mà trả lời σ là sai (đó là độ lệch chuẩn của một quan sát). Đề cho <em>phương sai</em> σ² = 20 thì phải khai căn trước: SE = √(20/n), không phải 20/√n. Nhớ: SE nhỏ hơn σ đúng √n lần, nên SE luôn ≤ σ.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tìm n mà làm tròn xuống.</strong> n = (σ/SE)² ra 19.75 thì chọn n = 20, không phải 19: với n = 19 sai số vẫn lớn hơn mong muốn (ví dụ 4). Cỡ mẫu luôn làm tròn <em>lên</em>.</p></div>

<h3>5. s² không chệch, còn chia n thì chệch</h3>
<p>Ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-3-tom-tat-so">bài 5.3</a> bạn đã thấy lý do chia n − 1 bằng đếm vét cạn. Giờ ta nói đúng ngôn ngữ ước lượng: <strong>s² là ước lượng không chệch của σ², còn Σ(x − x̄)²/n thì chệch thấp</strong>. Chứng minh gọn, dùng V(x̄) = σ²/n vừa có ở mục 4. Khai triển x<sub>i</sub> − μ = (x<sub>i</sub> − x̄) + (x̄ − μ), bình phương rồi cộng (số hạng chéo bằng 0 vì Σ(x<sub>i</sub> − x̄) = 0):</p>
<div class="formula"><span class="lbl">Đẳng thức then chốt và hệ quả</span>Σ(x<sub>i</sub> − μ)² = Σ(x<sub>i</sub> − x̄)² + n(x̄ − μ)²<br>⇒ E[Σ(x<sub>i</sub> − x̄)²] = nσ² − n · (σ²/n) = (n − 1)σ²</div>
<p>Lấy kỳ vọng: vế trái cho nσ² (n số hạng, mỗi số hạng có E = σ²); số hạng n(x̄ − μ)² có E = n · V(x̄) = n · σ²/n = σ². Trừ ra được (n − 1)σ². Từ đó:</p>
<div class="formula"><span class="lbl">Chia n − 1 thì không chệch, chia n thì chệch thấp</span>E(s²) = E[Σ(x<sub>i</sub> − x̄)² / (n − 1)] = σ²  (không chệch)<br>E[Σ(x<sub>i</sub> − x̄)² / n] = ((n − 1)/n) · σ²<br>bias của phép chia n = ((n − 1)/n)σ² − σ² = −σ² / n</div>
<ul>
<li>Phép chia n <strong>luôn đoán thấp</strong> σ² một lượng σ²/n. n càng nhỏ, đoán thấp càng nhiều: n = 2 thì mất hẳn một nửa; n = 30 chỉ mất khoảng 3.3%.</li>
<li>n lớn thì hai cách chia gần như trùng nhau, nên n − 1 quan trọng nhất ở mẫu nhỏ (cỡ chục quan sát), đúng loại mẫu mà đề thi cho.</li>
<li>Chương trình <code>05-mo-phong-chech.py</code> (mục 🐍) lấy 100 000 mẫu mỗi cỡ n từ tổng thể chuẩn có σ² = 100 và thấy: trung bình các s² luôn ≈ 100, còn trung bình phép chia n ≈ 50, 80, 90, 96.7 đúng theo (n − 1)/n · 100.</li>
</ul>
<p><strong>Còn s thì sao?</strong> s² không chệch nhưng s = √s² lại hơi chệch thấp so với σ (căn bậc hai làm cong trung bình xuống; xem ★). Dù vậy Montgomery vẫn dùng s làm ước lượng σ vì sai lệch nhỏ, và bạn cũng làm như thế. Đề thi hỏi "ước lượng điểm của độ lệch chuẩn" thì trả lời s = √s².</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng hàm chia n mà tưởng là ước lượng của σ².</strong> <code>statistics.pvariance</code> (Python), <code>STDEV.P</code> (Excel), <code>STDDEV_POP</code> (SQL) chia cho N: dành cho khi bạn có <em>cả tổng thể</em>. Có mẫu thì dùng <code>variance</code>, <code>STDEV.S</code>, <code>STDDEV_SAMP</code> (chia n − 1). Cẩn thận: <code>STDDEV</code> trong MySQL là bản chia N, trong PostgreSQL là bản chia n − 1; <code>numpy.std</code> mặc định chia n còn <code>pandas.Series.std</code> mặc định chia n − 1.</p></div>

<h3>6. MSE nhập môn: gộp độ chệch và độ dao động</h3>
<p>Khi một ước lượng chệch ít nhưng ổn định, còn ước lượng kia không chệch nhưng rung mạnh, chọn cái nào? Cần một thước đo chung. Montgomery dùng <strong>sai số bình phương trung bình</strong> (mean squared error):</p>
<div class="formula"><span class="lbl">MSE của ước lượng</span>MSE(θ̂) = E[(θ̂ − θ)²] = V(θ̂) + [bias(θ̂)]²</div>
<ul>
<li><strong>E[(θ̂ − θ)²]</strong>: trung bình của bình phương khoảng cách từ ước lượng đến giá trị thật.</li>
<li><strong>V(θ̂)</strong>: phần "rung" (phương sai của ước lượng). <strong>[bias]²</strong>: phần "lệch", đã <em>bình phương</em>.</li>
<li><strong>Không chệch</strong> thì bias = 0 và MSE = V(θ̂) (đừng cộng thêm gì).</li>
</ul>
<p><strong>Vì sao có dạng đó:</strong> chèn E(θ̂) vào giữa: θ̂ − θ = [θ̂ − E(θ̂)] + [E(θ̂) − θ]. Bình phương rồi lấy kỳ vọng, số hạng chéo mất đi (vì E[θ̂ − E(θ̂)] = 0), còn lại phương sai cộng bình phương độ chệch. Chương trình <code>09-ban-bia.py</code> kiểm điều này: x̄ có V = 36/9 = 4 nên MSE ≈ 4; x̄ + 3 có V như cũ và bias 3 nên MSE ≈ 4 + 9 = 13.</p>
<p><strong>Nếu… thì sao?</strong> Hơi ngạc nhiên: một ước lượng chệch vẫn có thể thắng về MSE. Với tổng thể chuẩn, n = 5, σ² = 100, chương trình <code>06-mse-ba-cach-chia.py</code> cho: chia n − 1 (không chệch) có MSE = 5000, chia n có MSE = 3600, chia n + 1 chỉ 3333.3. Ước lượng "tốt nhất" tuỳ tiêu chí. Giáo trình và đề thi ưu tiên <strong>không chệch</strong>, nên s² chia n − 1 vẫn là đáp án chuẩn. Ý tưởng "chấp nhận chệch một ít để giảm dao động" chính là tư tưởng của nhiều kỹ thuật học máy (xem ★).</p>

<h3>7. Cây quyết định: đề hỏi gì thì làm gì</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Hỏi</span><span class="lz-t">"point estimate of the mean"</span><span class="lz-d">Trả lời x̄ = Σx / n (một con số).</span></div>
<div class="lz-step"><span class="lz-k">Hỏi</span><span class="lz-t">"…of the variance" / "…of σ"</span><span class="lz-d">s² = Σ(x − x̄)² / (n − 1); s = √s². Chia n − 1, không chia n.</span></div>
<div class="lz-step"><span class="lz-k">Hỏi</span><span class="lz-t">"…of the proportion"</span><span class="lz-d">p̂ = X / n, nằm trong [0, 1].</span></div>
<div class="lz-step"><span class="lz-k">Hỏi</span><span class="lz-t">"standard error of the sample mean"</span><span class="lz-d">Biết σ (hoặc σ²): σ/√n. Chỉ có dữ liệu: s/√n. Với p̂: √(p̂(1 − p̂)/n).</span></div>
<div class="lz-step"><span class="lz-k">Hỏi</span><span class="lz-t">"unbiased?" / "bias" / "MSE"</span><span class="lz-d">Tính E(θ̂). Bằng θ thì không chệch; bias = E − θ; MSE = V + bias².</span></div>
<div class="lz-step"><span class="lz-k">Hỏi</span><span class="lz-t">"how large must n be"</span><span class="lz-d">n = (σ/SE)², làm tròn lên.</span></div>
</div>

<h3>✍ Ví dụ tính tay</h3>
<p><strong>Ví dụ 1 — Điểm ước lượng của μ, σ², σ và sai số chuẩn.</strong></p>
<p><em>Đề:</em> Đo thời gian phản hồi (ms) của 6 request ngẫu nhiên (số giả định): 120, 135, 128, 150, 142, 131. Hãy tìm điểm ước lượng của μ, của σ², của σ và sai số chuẩn ước lượng của x̄.</p>
<p><em>Nhận diện:</em> cụm "<em>point estimate</em>" → dùng x̄, s², s; "<em>standard error</em>" mà σ chưa biết → se(x̄) = s/√n.</p>
<p>Bước 1: n = 6, Σx = 120 + 135 + 128 + 150 + 142 + 131 = 806.</p>
<p>Bước 2: x̄ = 806 / 6 = <strong>134.3333</strong> (ước lượng của μ).</p>
<p>Bước 3: độ lệch x − x̄ lần lượt −14.3333, 0.6667, −6.3333, 15.6667, 7.6667, −3.3333; bình phương rồi cộng: Σ(x − x̄)² = 561.3333.</p>
<p>Bước 4: s² = 561.3333 / (6 − 1) = <strong>112.2667</strong> (ước lượng của σ²).</p>
<p>Bước 5: s = √112.2667 = <strong>10.5956</strong> (ước lượng của σ).</p>
<p>Bước 6: se(x̄) = s/√n = 10.5956 / √6 = 10.5956 / 2.4495 = <strong>4.3256</strong>.</p>
<p><em>Kết luận:</em> ta đoán thời gian phản hồi trung bình thật vào khoảng 134.33 ms, và con số đoán này dao động cỡ 4.33 ms từ mẫu này sang mẫu khác. Nếu chia cho 6 (pvariance) sẽ ra 93.5556, <em>sai</em> vì đề hỏi ước lượng của σ² từ một mẫu.</p>
<pre><code class="language-python">import math
from statistics import mean, variance, stdev, pvariance

# Thời gian phản hồi (ms) của n = 6 request (số giả định)
x = [120, 135, 128, 150, 142, 131]
n = len(x)
tong = sum(x)
xbar = tong / n
print("n =", n, " tổng =", tong)
print("Ước lượng điểm của μ:  x̄ = tổng / n =", round(xbar, 4))

ss = sum((v - xbar) ** 2 for v in x)
print("Σ(x − x̄)² =", round(ss, 4))
s2 = ss / (n - 1)
s = math.sqrt(s2)
print("Ước lượng điểm của σ²: s² = Σ(x − x̄)² / (n − 1) =", round(s2, 4))
print("Ước lượng điểm của σ:  s = √s² =", round(s, 4))
se = s / math.sqrt(n)
print("Sai số chuẩn ước lượng: se(x̄) = s / √n =", round(se, 4))

# Đối chiếu với thư viện và với cái bẫy chia n
print("Kiểm: statistics.variance =", round(variance(x), 4), " stdev =", round(stdev(x), 4))
print("Bẫy chia n: pvariance =", round(pvariance(x), 4), " (không phải ước lượng không chệch của σ²)")</code></pre>
<div class="out">n = 6  tổng = 806
Ước lượng điểm của μ:  x̄ = tổng / n = 134.3333
Σ(x − x̄)² = 561.3333
Ước lượng điểm của σ²: s² = Σ(x − x̄)² / (n − 1) = 112.2667
Ước lượng điểm của σ:  s = √s² = 10.5956
Sai số chuẩn ước lượng: se(x̄) = s / √n = 4.3256
Kiểm: statistics.variance = 112.2667  stdev = 10.5956
Bẫy chia n: pvariance = 93.5556  (không phải ước lượng không chệch của σ²)</div>

<p><strong>Ví dụ 2 — Ước lượng tỷ lệ và sai số chuẩn của p̂.</strong></p>
<p><em>Đề:</em> Trong 500 request ngẫu nhiên (số giả định), 23 request trả lỗi 5xx. Tìm điểm ước lượng của tỷ lệ lỗi p và sai số chuẩn ước lượng của p̂.</p>
<p><em>Nhận diện:</em> "<em>proportion</em>" + dữ liệu đếm → p̂ = X/n; "<em>standard error</em> of p̂" → √(p̂(1 − p̂)/n).</p>
<p>Bước 1: p̂ = 23 / 500 = <strong>0.046</strong>. Bước 2: 1 − p̂ = 0.954. Bước 3: p̂(1 − p̂) = 0.046 × 0.954 = 0.043884. Bước 4: chia n: 0.043884 / 500 = 0.00008777. Bước 5: se(p̂) = √0.00008777 = <strong>0.0094</strong>.</p>
<p><em>Kết luận:</em> ước lượng tỷ lệ lỗi khoảng 4.6%, sai số chuẩn khoảng 0.94 điểm phần trăm. Với 20 000 request mỗi ngày, ta đoán khoảng 920 lỗi. Dòng "Bẫy" trong output cho thấy lỗi chia n thay vì √n làm SE bé đi hơn hai chục lần.</p>
<pre><code class="language-python">import math

# 500 request, có 23 request trả lỗi 5xx (số giả định)
n = 500
X = 23
p_hat = X / n
q_hat = 1 - p_hat
print("p̂ = X / n =", X, "/", n, "=", round(p_hat, 4))
print("1 − p̂ =", round(q_hat, 4))
print("p̂(1 − p̂) =", round(p_hat * q_hat, 6))
print("p̂(1 − p̂) / n =", round(p_hat * q_hat / n, 8))
se = math.sqrt(p_hat * q_hat / n)
print("se(p̂) = √(p̂(1 − p̂) / n) =", round(se, 4))
print("Ước lượng số lỗi trong 20000 request:", round(p_hat * 20000))
# Bẫy: đem √(p̂(1 − p̂)) chia n thay vì chia √n
sai = math.sqrt(p_hat * q_hat) / n
print("Bẫy: √(p̂(1 − p̂)) / n =", round(sai, 4), " (sai: phải chia cho √n)")</code></pre>
<div class="out">p̂ = X / n = 23 / 500 = 0.046
1 − p̂ = 0.954
p̂(1 − p̂) = 0.043884
p̂(1 − p̂) / n = 8.777e-05
se(p̂) = √(p̂(1 − p̂) / n) = 0.0094
Ước lượng số lỗi trong 20000 request: 920
Bẫy: √(p̂(1 − p̂)) / n = 0.0004  (sai: phải chia cho √n)</div>

<p><strong>Ví dụ 3 — Ước lượng nào không chệch, ước lượng nào tốt hơn? (dạng đề Montgomery)</strong></p>
<p><em>Đề:</em> X₁, …, X₅ là mẫu ngẫu nhiên từ tổng thể có E(X) = μ = 10 và V(X) = σ² = 4. Xét bốn ước lượng của μ: A = x̄; B = (X₁ + 2X₂ + 3X₃)/6; C = (X₁ + X₅)/2; D = (X₁ + X₂ + X₃)/2. Với mỗi ước lượng tìm độ chệch, phương sai, MSE, rồi chọn ước lượng tốt nhất.</p>
<p><em>Nhận diện:</em> "<em>unbiased</em>", "<em>variance</em>", "<em>MSE</em>" cho một tổ hợp tuyến tính c₁X₁ + c₂X₂ + …: dùng E = μ · Σc, V = σ² · Σc² (các X độc lập), chệch = E − μ, MSE = V + chệch².</p>
<p>A: Σc = 5 × 1/5 = 1 nên E = 10, chệch 0; Σc² = 5 × 1/25 = 1/5 nên V = 4 × 1/5 = <strong>0.8</strong>; MSE = 0.8.</p>
<p>B: Σc = (1 + 2 + 3)/6 = 1 nên E = 10, chệch 0; Σc² = (1 + 4 + 9)/36 = 14/36 nên V = 4 × 14/36 = <strong>1.5556</strong>; MSE = 1.5556.</p>
<p>C: Σc = 1/2 + 1/2 = 1 nên E = 10, chệch 0; Σc² = 1/4 + 1/4 = 1/2 nên V = <strong>2</strong>; MSE = 2.</p>
<p>D: Σc = 3/2 nên E = 15, chệch = 15 − 10 = <strong>5</strong>; Σc² = 3/4 nên V = 3; MSE = 3 + 5² = <strong>28</strong>.</p>
<p><em>Kết luận:</em> A, B, C đều không chệch, D chệch cao 5 đơn vị. Trong ba ước lượng không chệch, A (dùng cả năm quan sát, trọng số bằng nhau) có phương sai nhỏ nhất (0.8), nên A tốt nhất; D tệ nhất (MSE 28). Mô phỏng 100 000 mẫu khớp đúng các số này.</p>
<pre><code class="language-python">import random
from fractions import Fraction as F

# Mẫu ngẫu nhiên X1..X5, tổng thể có μ = 10, σ² = 4 (số tự đặt)
mu = F(10)
sigma2 = F(4)

# Mỗi ước lượng là tổ hợp tuyến tính c1·X1 + … + c5·X5
uoc_luong = {
    "A = x̄ = (X1+X2+X3+X4+X5)/5": [F(1, 5)] * 5,
    "B = (X1 + 2·X2 + 3·X3)/6": [F(1, 6), F(2, 6), F(3, 6), 0, 0],
    "C = (X1 + X5)/2": [F(1, 2), 0, 0, 0, F(1, 2)],
    "D = (X1 + X2 + X3)/2": [F(1, 2), F(1, 2), F(1, 2), 0, 0],
}
print("E(Θ̂) = μ · Σc ;  V(Θ̂) = σ² · Σc² ;  chệch = E − μ ;  MSE = V + chệch²")
for ten, c in uoc_luong.items():
    E = mu * sum(c)
    V = sigma2 * sum(ci * ci for ci in c)
    b = E - mu
    mse = V + b * b
    print(ten, "| E =", float(E), "| chệch =", float(b), "| V =", round(float(V), 4), "| MSE =", round(float(mse), 4))

# Kiểm bằng mô phỏng (có seed)
random.seed(63)
N = 100000
tong = {k: 0.0 for k in uoc_luong}
tong2 = {k: 0.0 for k in uoc_luong}
for _ in range(N):
    X = [random.gauss(10, 2) for _ in range(5)]
    for ten, c in uoc_luong.items():
        v = sum(float(ci) * xi for ci, xi in zip(c, X))
        tong[ten] += v
        tong2[ten] += v * v
print("Mô phỏng", N, "mẫu:")
for ten in uoc_luong:
    m = tong[ten] / N
    var = tong2[ten] / N - m * m
    print(ten[0], ": trung bình các ước lượng =", round(m, 3), " phương sai =", round(var, 3))</code></pre>
<div class="out">E(Θ̂) = μ · Σc ;  V(Θ̂) = σ² · Σc² ;  chệch = E − μ ;  MSE = V + chệch²
A = x̄ = (X1+X2+X3+X4+X5)/5 | E = 10.0 | chệch = 0.0 | V = 0.8 | MSE = 0.8
B = (X1 + 2·X2 + 3·X3)/6 | E = 10.0 | chệch = 0.0 | V = 1.5556 | MSE = 1.5556
C = (X1 + X5)/2 | E = 10.0 | chệch = 0.0 | V = 2.0 | MSE = 2.0
D = (X1 + X2 + X3)/2 | E = 15.0 | chệch = 5.0 | V = 3.0 | MSE = 28.0
Mô phỏng 100000 mẫu:
A : trung bình các ước lượng = 10.003  phương sai = 0.793
B : trung bình các ước lượng = 10.006  phương sai = 1.561
C : trung bình các ước lượng = 9.998  phương sai = 1.991
D : trung bình các ước lượng = 15.007  phương sai = 3.009</div>

<p><strong>Ví dụ 4 — Cần bao nhiêu quan sát? (ngang đề FE)</strong></p>
<p><em>Đề:</em> Một tổng thể có phương sai σ² = 16. Cần lấy mẫu cỡ bao nhiêu để sai số chuẩn của trung bình mẫu không vượt quá 0.9? Nếu hiện có n = 25 và muốn SE giảm một nửa thì cần bao nhiêu quan sát? Với tỷ lệ chưa biết p, cần n bao nhiêu để se(p̂) ≤ 0.01 trong trường hợp xấu nhất?</p>
<p><em>Nhận diện:</em> "<em>how large must the sample be</em>" → giải ngược SE = σ/√n. Chú ý đề cho <em>phương sai</em> 16 nên σ = 4.</p>
<p>Bước 1: SE = σ/√n ⇒ √n = σ/SE ⇒ n = (σ/SE)². Bước 2: n = (4/0.9)² = 19.7531. Bước 3: làm tròn lên: <strong>n = 20</strong>. Kiểm: n = 19 cho SE = 0.9177 (vượt), n = 20 cho SE = 0.8944 (đạt).</p>
<p>Giảm một nửa SE: n phải ×4, từ 25 lên <strong>100</strong> (SE từ 0.8 xuống 0.4).</p>
<p>Tỷ lệ: p(1 − p) lớn nhất bằng 0.25 khi p = 0.5, nên n = 0.25/0.01² = <strong>2500</strong> (SE = √(0.25/2500) = 0.01).</p>
<p><em>Kết luận:</em> tăng độ chính xác tốn dữ liệu theo bình phương; chỉ cần "chính xác hơn gấp đôi" là đã phải thu gấp bốn.</p>
<pre><code class="language-python">import math

# Tổng thể có σ² = 16 (σ = 4). Muốn sai số chuẩn của x̄ không quá 0.9.
sigma = 4
muc_tieu = 0.9
n_tho = (sigma / muc_tieu) ** 2
print("(σ / SE)² =", round(n_tho, 4))
n = math.ceil(n_tho)
print("Làm tròn LÊN: n =", n)
print("SE khi n = 19:", round(sigma / math.sqrt(19), 4), "(vẫn lớn hơn 0.9, chưa đạt)")
print("SE khi n = 20:", round(sigma / math.sqrt(20), 4), "(đạt)")

# Muốn SE giảm một nửa thì n tăng mấy lần?
print("Giảm nửa SE:")
for n0 in (25, 100):
    print("  n =", n0, " SE =", sigma / math.sqrt(n0), "|  n =", 4 * n0, " SE =", sigma / math.sqrt(4 * n0))

# Tỷ lệ: muốn se(p̂) ≤ 0.01, chưa biết p, xét trường hợp xấu nhất p = 0.5
n_p = 0.5 * 0.5 / 0.01 ** 2
print("Tỷ lệ, p = 0.5: n = p(1 − p) / SE² =", round(n_p), " | SE =", round(math.sqrt(0.25 / n_p), 4))</code></pre>
<div class="out">(σ / SE)² = 19.7531
Làm tròn LÊN: n = 20
SE khi n = 19: 0.9177 (vẫn lớn hơn 0.9, chưa đạt)
SE khi n = 20: 0.8944 (đạt)
Giảm nửa SE:
  n = 25  SE = 0.8 |  n = 100  SE = 0.4
  n = 100  SE = 0.4 |  n = 400  SE = 0.2
Tỷ lệ, p = 0.5: n = p(1 − p) / SE² = 2500  | SE = 0.01</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Phần này cho bạn <em>thấy</em> các khái niệm, không chỉ tính. Lưu mỗi chương trình thành một tệp rồi chạy <code>python3 ten.py</code> (Mac) hoặc <code>py ten.py</code> (Windows); các chương trình ngẫu nhiên đều có <code>random.seed</code> nên chạy lại ra đúng số này.</p>
<p><strong>(1) Bốn ước lượng của μ = 50: chệch và dao động khác nhau thế nào.</strong> Mỗi ước lượng được tính trên 20 000 mẫu cỡ 9 từ tổng thể chuẩn σ = 6. Cột "độ lệch chuẩn" chính là sai số chuẩn thực nghiệm; x̄ có SE = 6/√9 = 2, còn X₁ có SE = 6. Thước ký tự: <code>*</code> là trung bình các ước lượng, <code>|</code> là giá trị thật 50, <code>#</code> là hai cái trùng nhau, <code>[ ]</code> là trung bình ± 1 độ lệch chuẩn.</p>
<pre><code class="language-python">import random
import math

random.seed(11)
mu, sigma, n = 50, 6, 9
N = 20000
# Bốn ước lượng của μ
ten = ["A: x̄", "B: x̄ + 3", "C: X1", "D: X1 + 3"]
kq = [[], [], [], []]
for _ in range(N):
    x = [random.gauss(mu, sigma) for _ in range(n)]
    xb = sum(x) / n
    kq[0].append(xb)
    kq[1].append(xb + 3)
    kq[2].append(x[0])
    kq[3].append(x[0] + 3)

print("μ thật = 50, σ = 6, n = 9, mô phỏng", N, "mẫu")
print("ước lượng | TB   | chệch | độ lệch chuẩn | MSE")
for t, v in zip(ten, kq):
    tb = sum(v) / N
    sd = math.sqrt(sum((a - tb) ** 2 for a in v) / (N - 1))
    mse = sum((a - mu) ** 2 for a in v) / N
    print(f"{t:9s} | {tb:5.2f} | {tb - mu:5.2f} | {sd:13.3f} | {mse:6.2f}")

# Thước đo từ 35 đến 65: [ ] là TB ± 1 độ lệch chuẩn, * là TB, | là μ thật
print("Thước 35..65 ('|' = μ thật, '*' = TB, '#' = TB trùng μ thật, [ ] = TB ± 1 độ lệch chuẩn)")
for t, v in zip(ten, kq):
    tb = sum(v) / N
    sd = math.sqrt(sum((a - tb) ** 2 for a in v) / (N - 1))
    dong = [" "] * 61
    for pos, ch in ((tb - sd, "["), (tb + sd, "]"), (mu, "|"), (tb, "*")):
        i = round((pos - 35) * 2)
        if 0 &lt;= i &lt; 61:
            dong[i] = "#" if (ch in "|*" and dong[i] in "|*#") else ch
    print(f"{t:9s} {''.join(dong)}")</code></pre>
<div class="out">μ thật = 50, σ = 6, n = 9, mô phỏng 20000 mẫu
ước lượng | TB   | chệch | độ lệch chuẩn | MSE
A: x̄     | 50.01 |  0.01 |         2.010 |   4.04
B: x̄ + 3 | 53.01 |  3.01 |         2.010 |  13.10
C: X1     | 50.06 |  0.06 |         6.010 |  36.12
D: X1 + 3 | 53.06 |  3.06 |         6.010 |  45.48
Thước 35..65 ('|' = μ thật, '*' = TB, '#' = TB trùng μ thật, [ ] = TB ± 1 độ lệch chuẩn)
A: x̄                               [   #   ]                          
B: x̄ + 3                               | [   *   ]                    
C: X1                       [           #           ]                  
D: X1 + 3                         [     |     *           ]            </div>
<p>Đọc kết quả: A và C có trung bình ≈ 50 (không chệch) nhưng C rộng gấp ba A. B và D bị đẩy sang phải đúng 3 đơn vị (chệch). MSE: A ≈ 4, B ≈ 13 (= 4 + 3²), C ≈ 36, D ≈ 45 (= 36 + 9): đúng V + chệch².</p>

<p><strong>(2) Đếm vét cạn: E(x̄), E(s²), E(p̂) chính xác bằng phân số.</strong> Tổng thể bé {1, 3, 5, 11}, cả 16 mẫu cỡ 2 có hoàn lại. Dòng cuối cho thấy điều gì xảy ra khi lấy <em>không hoàn lại</em> (xem ★).</p>
<pre><code class="language-python">import math
from fractions import Fraction as F
from itertools import product, permutations

# Tổng thể bé: N = 4 giá trị. Mẫu cỡ n = 2 có hoàn lại: 4 × 4 = 16 mẫu.
tt = [1, 3, 5, 11]
N = len(tt)
mu = F(sum(tt), N)
sigma2 = sum((F(v) - mu) ** 2 for v in tt) / N
print("Tổng thể", tt, " μ =", mu, " σ² =", sigma2, " σ =", round(math.sqrt(sigma2), 4))

mau = list(product(tt, repeat=2))
xb = [F(a + b, 2) for a, b in mau]
s2 = [(F(a) - F(a + b, 2)) ** 2 + (F(b) - F(a + b, 2)) ** 2 for a, b in mau]  # chia n−1 = 1
E_xb = sum(xb) / len(mau)
V_xb = sum((v - E_xb) ** 2 for v in xb) / len(mau)
E_s2 = sum(s2) / len(mau)
E_chia_n = sum(v / 2 for v in s2) / len(mau)
E_s = sum(math.sqrt(v) for v in s2) / len(mau)
print("Số mẫu:", len(mau))
print("E(x̄) =", E_xb, " (bằng μ: không chệch)")
print("V(x̄) =", V_xb, " (σ²/n =", sigma2 / 2, ")")
print("E(s²) =", E_s2, " (bằng σ²: không chệch)")
print("E(chia n) =", E_chia_n, " (bằng (n−1)/n · σ² =", sigma2 / 2, "): chệch")
print("E(s) =", round(E_s, 4), " &lt; σ =", round(math.sqrt(sigma2), 4), ": s chệch thấp dù s² không chệch")

# Tỷ lệ: 3 trong 4 phần tử là "thành công" (1), p = 3/4
tt01 = [1, 1, 1, 0]
p = F(sum(tt01), N)
ph = [F(a + b, 2) for a, b in product(tt01, repeat=2)]
E_ph = sum(ph) / len(ph)
V_ph = sum((v - E_ph) ** 2 for v in ph) / len(ph)
print("p =", p, " E(p̂) =", E_ph, " V(p̂) =", V_ph, " p(1 − p)/n =", p * (1 - p) / 2)

# Không hoàn lại (không lặp phần tử): phương sai của x̄ nhỏ hơn σ²/n
kl = list(permutations(tt, 2))
xb2 = [F(a + b, 2) for a, b in kl]
E2 = sum(xb2) / len(kl)
V2 = sum((v - E2) ** 2 for v in xb2) / len(kl)
print("Không hoàn lại:", len(kl), "mẫu, E(x̄) =", E2, " V(x̄) =", V2, " &lt; σ²/n =", sigma2 / 2)</code></pre>
<div class="out">Tổng thể [1, 3, 5, 11]  μ = 5  σ² = 14  σ = 3.7417
Số mẫu: 16
E(x̄) = 5  (bằng μ: không chệch)
V(x̄) = 7  (σ²/n = 7 )
E(s²) = 14  (bằng σ²: không chệch)
E(chia n) = 7  (bằng (n−1)/n · σ² = 7 ): chệch
E(s) = 2.8284  &lt; σ = 3.7417 : s chệch thấp dù s² không chệch
p = 3/4  E(p̂) = 3/4  V(p̂) = 3/32  p(1 − p)/n = 3/32
Không hoàn lại: 12 mẫu, E(x̄) = 5  V(x̄) = 14/3  &lt; σ²/n = 7</div>
<p>Đọc kết quả: E(x̄) = 5 = μ; E(s²) = 14 = σ²; E(chia n) = 7 = (n − 1)/n · σ² = σ²/2; E(p̂) = 3/4 = p và V(p̂) = 3/32 = p(1 − p)/n. Nhưng E(s) = 2.8284 &lt; σ = 3.7417: s² không chệch mà s chệch thấp.</p>

<p><strong>(3) Mô phỏng 100 000 mẫu: s² chia n − 1 không chệch, chia n chệch −σ²/n.</strong></p>
<pre><code class="language-python">import random
import math

random.seed(291)
mu, sigma = 50, 10          # σ² = 100
N = 100000                  # số mẫu mô phỏng cho mỗi n
print("Tổng thể chuẩn μ = 50, σ² = 100. Mỗi dòng: ", N, "mẫu cỡ n.")
print("  n | TB của s² (chia n−1) | TB của chia n | lý thuyết (n−1)/n·σ² | chệch | TB của s | σ")
for n in (2, 5, 10, 30):
    t1 = t2 = ts = 0.0
    for _ in range(N):
        x = [random.gauss(mu, sigma) for _ in range(n)]
        xb = sum(x) / n
        ss = sum((v - xb) ** 2 for v in x)
        t1 += ss / (n - 1)
        t2 += ss / n
        ts += math.sqrt(ss / (n - 1))
    ly_thuyet = (n - 1) / n * sigma ** 2
    print(f"{n:3d} | {t1 / N:20.2f} | {t2 / N:13.2f} | {ly_thuyet:20.2f} | {t2 / N - sigma ** 2:6.2f} | {ts / N:8.3f} | {sigma}")</code></pre>
<div class="out">Tổng thể chuẩn μ = 50, σ² = 100. Mỗi dòng:  100000 mẫu cỡ n.
  n | TB của s² (chia n−1) | TB của chia n | lý thuyết (n−1)/n·σ² | chệch | TB của s | σ
  2 |               100.05 |         50.02 |                50.00 | -49.98 |    7.974 | 10
  5 |               100.49 |         80.39 |                80.00 | -19.61 |    9.425 | 10
 10 |                99.97 |         89.98 |                90.00 | -10.02 |    9.724 | 10
 30 |               100.08 |         96.74 |                96.67 |  -3.26 |    9.918 | 10</div>
<p>Đọc kết quả: cột "chia n−1" luôn ≈ 100 (dao động quanh 100 vài phần mười là sai số ngẫu nhiên của mô phỏng). Cột chia n bám theo cột lý thuyết 50, 80, 90, 96.67, và độ chệch −49.98, −19.61, −10.02, −3.26 ≈ −σ²/n = −50, −20, −10, −3.33. Cột "TB của s" luôn nhỏ hơn 10: s chệch thấp, nhẹ khi n lớn.</p>

<p><strong>(4) MSE của ba cách chia cho cùng một tổng thể chuẩn.</strong> Công thức lý thuyết trong chương trình: ước lượng Σ(x − x̄)²/d có V = 2(n − 1)σ⁴/d² và chệch ((n − 1)/d − 1)σ² khi tổng thể chuẩn (kết quả ngoài giáo trình).</p>
<pre><code class="language-python">import random

random.seed(2024)
sigma2 = 100.0
n = 5
N = 60000
chia = {"n − 1": n - 1, "n": n, "n + 1": n + 1}
tong = {k: 0.0 for k in chia}
tong2 = {k: 0.0 for k in chia}
for _ in range(N):
    x = [random.gauss(0, 10) for _ in range(n)]
    xb = sum(x) / n
    ss = sum((v - xb) ** 2 for v in x)
    for k, d in chia.items():
        e = ss / d
        tong[k] += e
        tong2[k] += (e - sigma2) ** 2

# Công thức lý thuyết cho tổng thể chuẩn: V = 2(n−1)σ⁴/d², chệch = ((n−1)/d − 1)σ²
print("n =", n, " σ² =", sigma2, " số mẫu mô phỏng =", N)
for k, d in chia.items():
    tb = tong[k] / N
    mse_mp = tong2[k] / N
    chech_lt = ((n - 1) / d - 1) * sigma2
    var_lt = 2 * (n - 1) * sigma2 ** 2 / d ** 2
    mse_lt = var_lt + chech_lt ** 2
    print(f"chia {k:5s}: TB = {tb:7.2f} | chệch lý thuyết = {chech_lt:7.2f} | MSE lý thuyết = {mse_lt:8.1f} | MSE mô phỏng = {mse_mp:8.1f}")</code></pre>
<div class="out">n = 5  σ² = 100.0  số mẫu mô phỏng = 60000
chia n − 1: TB =  100.19 | chệch lý thuyết =    0.00 | MSE lý thuyết =   5000.0 | MSE mô phỏng =   5009.6
chia n    : TB =   80.15 | chệch lý thuyết =  -20.00 | MSE lý thuyết =   3600.0 | MSE mô phỏng =   3600.0
chia n + 1: TB =   66.80 | chệch lý thuyết =  -33.33 | MSE lý thuyết =   3333.3 | MSE mô phỏng =   3329.0</div>
<p>Đọc kết quả: chia n − 1 không chệch nhưng MSE lớn nhất (5000); chia n + 1 chệch −33.33 nhưng MSE chỉ 3333.3. Mô phỏng (cột cuối) khớp lý thuyết. Đề thi vẫn chọn n − 1 vì đề hỏi ước lượng <em>không chệch</em>.</p>

<p><strong>(5) Sai số chuẩn co lại theo √n.</strong> Mỗi n lấy 4000 mẫu; thanh <code>#</code> dài tỉ lệ với độ lệch chuẩn của x̄.</p>
<pre><code class="language-python">import random
import math

random.seed(7)
mu, sigma = 50, 10
M = 4000     # số mẫu cho mỗi n
print("Tổng thể chuẩn μ = 50, σ = 10. Với mỗi n lấy", M, "mẫu, tính x̄ từng mẫu.")
print("    n | σ/√n lý thuyết | độ lệch chuẩn của các x̄ | TB của các x̄")
for n in (1, 4, 16, 64, 256):
    xs = []
    for _ in range(M):
        xs.append(sum(random.gauss(mu, sigma) for _ in range(n)) / n)
    tb = sum(xs) / M
    sd = math.sqrt(sum((v - tb) ** 2 for v in xs) / (M - 1))
    thanh = "#" * round(sd * 4)
    print(f"{n:5d} | {sigma / math.sqrt(n):14.3f} | {sd:24.3f} | {tb:12.3f}  {thanh}")</code></pre>
<div class="out">Tổng thể chuẩn μ = 50, σ = 10. Với mỗi n lấy 4000 mẫu, tính x̄ từng mẫu.
    n | σ/√n lý thuyết | độ lệch chuẩn của các x̄ | TB của các x̄
    1 |         10.000 |                   10.044 |       49.998  ########################################
    4 |          5.000 |                    4.880 |       50.058  ####################
   16 |          2.500 |                    2.486 |       50.001  ##########
   64 |          1.250 |                    1.258 |       50.025  #####
  256 |          0.625 |                    0.616 |       49.995  ##</div>
<p>Đọc kết quả: n tăng ×4 (1 → 4 → 16 → 64 → 256) thì độ lệch chuẩn của x̄ giảm một nửa mỗi bậc (10 → 5 → 2.5 → 1.25 → 0.625). Cột trung bình các x̄ luôn ≈ 50: tăng n không đổi tâm, chỉ thu hẹp độ rộng. Lưu ý n = 1 thì x̄ chính là một quan sát nên SE = σ.</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p><strong>(a) Các dạng câu của phần này trong PT/FE</strong> (rút từ đề thật, nói định tính):</p>
<ul>
<li><strong>Tính sai số chuẩn của trung bình mẫu</strong> khi cho μ và σ hoặc σ² và n. Đề hay cho <em>phương sai</em> để thử xem bạn có khai căn không; phương án nhiễu là phương sai σ²/n, hoặc σ chưa chia, hoặc chia nhầm bậc.</li>
<li><strong>Giải ngược cỡ mẫu</strong>: "how large must the sample be if the standard error is …" kèm phương sai tổng thể; đáp án là số nguyên làm tròn lên.</li>
<li><strong>Câu đúng/sai về phân phối mẫu của x̄</strong>: trung bình của x̄ luôn là μ, độ lệch chuẩn là σ/√n (không phải σ), hình dạng xấp xỉ chuẩn chỉ khi n đủ lớn hoặc tổng thể chuẩn (bài 6.4). Câu kiểu "mean = μ" thường là đáp án đúng, "SD = σ" là nhiễu.</li>
<li><strong>Điểm ước lượng của một tham số</strong> từ vài số liệu: trung bình, phương sai (nhiễu: chia n), độ lệch chuẩn (nhiễu: quên căn), tỷ lệ.</li>
<li><strong>Khái niệm "unbiased estimator"</strong>, kể cả ở chương hồi quy (hệ số góc, hệ số chặn ước lượng bằng bình phương tối thiểu là không chệch): đáp án nói "E(ước lượng) = tham số" là đúng.</li>
<li>Câu tính xác suất P(x̄ &gt; a) hoặc "trên giá trị nào thì 2.5% các x̄ rơi vào": đều chuẩn hoá bằng SE = σ/√n (chi tiết ở bài 6.1 và 6.4).</li>
</ul>
<p><strong>(b) Sáu câu trắc nghiệm kiểu đề thật</strong> (số khác đề thật; mọi đáp số kiểm bằng <code>10-de.py</code>):</p>
<p><strong>Câu 1.</strong> A random sample of n = 5 battery lifetimes (hours): 41, 38, 44, 40, 47. A point estimate of the population variance σ² is: A. 10 · B. 3.5355 · C. 12.5 · D. 42. <em>(Dịch: mẫu 5 viên pin, tuổi thọ tính bằng giờ; điểm ước lượng của phương sai tổng thể là?)</em></p>
<p><strong>Câu 2.</strong> In a random sample of 120 users, 18 clicked the new button. The point estimate of the population proportion that click is: A. 0.1765 · B. 0.15 · C. 0.85 · D. 6.6667. <em>(Dịch: mẫu ngẫu nhiên 120 người dùng, 18 người bấm nút mới; điểm ước lượng của tỷ lệ bấm trong tổng thể là?)</em></p>
<p><strong>Câu 3.</strong> A population has variance 20. For a random sample of n = 80, the standard error of the sample mean is: A. 0.0559 · B. 4.4721 · C. 0.25 · D. 0.5. <em>(Dịch: tổng thể có phương sai 20, mẫu n = 80; sai số chuẩn của trung bình mẫu là?)</em></p>
<p><strong>Câu 4.</strong> A population has variance 30. How large must the random sample be so that the standard error of the sample mean is 1.2 (round up to an integer)? A. 20 · B. 21 · C. 25 · D. 5. <em>(Dịch: phương sai tổng thể 30; mẫu phải cỡ bao nhiêu để sai số chuẩn của trung bình mẫu bằng 1.2, làm tròn lên?)</em></p>
<p><strong>Câu 5.</strong> X₁, X₂, X₃, X₄ is a random sample with E(X<sub>i</sub>) = μ. Which is an unbiased estimator of μ? A. (2X₁ + X₂ + X₄)/4 · B. (X₁ + X₂ + X₃)/4 · C. (X₁ + X₂ + X₃ + X₄)/3 · D. X₁ + X₂. <em>(Dịch: mẫu ngẫu nhiên có E(X<sub>i</sub>) = μ; ước lượng nào là ước lượng không chệch của μ?)</em></p>
<p><strong>Câu 6.</strong> An estimator has bias 1.5 and variance 4. Its mean squared error is: A. 5.5 · B. 4 · C. 2.25 · D. 6.25. <em>(Dịch: ước lượng có độ chệch 1.5 và phương sai 4; sai số bình phương trung bình là?)</em></p>
<pre><code class="language-python">import math
from statistics import mean, variance, stdev, pvariance
from math import sqrt, ceil

print("Câu 1: điểm ước lượng của σ²")
x = [41, 38, 44, 40, 47]
print("  n =", len(x), " x̄ =", mean(x), " Σ(x − x̄)² =", sum((v - mean(x)) ** 2 for v in x))
print("  s² =", variance(x), " | chia n:", pvariance(x), " | s =", round(stdev(x), 4), " | x̄ =", mean(x))

print("Câu 2: điểm ước lượng của p")
print("  p̂ = 18/120 =", round(18 / 120, 4), " | 18/102 =", round(18 / 102, 4), " | 1 − p̂ =", round(1 - 18 / 120, 4), " | 120/18 =", round(120 / 18, 4))

print("Câu 3: sai số chuẩn của x̄, σ² = 20, n = 80")
print("  σ/√n =", round(sqrt(20 / 80), 4), " | σ²/n =", round(20 / 80, 4), " | σ =", round(sqrt(20), 4), " | √20/80 =", round(sqrt(20) / 80, 4))

print("Câu 4: cỡ mẫu, σ² = 30, SE = 1.2")
t = 30 / 1.2 ** 2
print("  σ²/SE² =", round(t, 4), " → n =", ceil(t), " | làm tròn xuống:", int(t), " | σ²/SE =", 30 / 1.2, " | √σ²/SE =", round(sqrt(30) / 1.2, 4))
print("  SE tại n = 21:", round(sqrt(30 / 21), 4), " tại n = 20:", round(sqrt(30 / 20), 4))

print("Câu 5: ước lượng không chệch của μ, E(Xi) = μ")
for ten, c, d in (("A (2X1+X2+X4)/4", [2, 1, 0, 1], 4), ("B (X1+X2+X3)/4", [1, 1, 1, 0], 4), ("C (X1+X2+X3+X4)/3", [1, 1, 1, 1], 3), ("D X1+X2", [1, 1, 0, 0], 1)):
    print("  ", ten, ": E = μ ×", round(sum(c) / d, 4))

print("Câu 6: MSE, chệch 1.5, phương sai 4")
print("  V + chệch² =", 4 + 1.5 ** 2, " | V + chệch =", 4 + 1.5, " | V =", 4, " | chệch² =", 1.5 ** 2)</code></pre>
<div class="out">Câu 1: điểm ước lượng của σ²
  n = 5  x̄ = 42  Σ(x − x̄)² = 50
  s² = 12.5  | chia n: 10  | s = 3.5355  | x̄ = 42
Câu 2: điểm ước lượng của p
  p̂ = 18/120 = 0.15  | 18/102 = 0.1765  | 1 − p̂ = 0.85  | 120/18 = 6.6667
Câu 3: sai số chuẩn của x̄, σ² = 20, n = 80
  σ/√n = 0.5  | σ²/n = 0.25  | σ = 4.4721  | √20/80 = 0.0559
Câu 4: cỡ mẫu, σ² = 30, SE = 1.2
  σ²/SE² = 20.8333  → n = 21  | làm tròn xuống: 20  | σ²/SE = 25.0  | √σ²/SE = 4.5644
  SE tại n = 21: 1.1952  tại n = 20: 1.2247
Câu 5: ước lượng không chệch của μ, E(Xi) = μ
   A (2X1+X2+X4)/4 : E = μ × 1.0
   B (X1+X2+X3)/4 : E = μ × 0.75
   C (X1+X2+X3+X4)/3 : E = μ × 1.3333
   D X1+X2 : E = μ × 2.0
Câu 6: MSE, chệch 1.5, phương sai 4
  V + chệch² = 6.25  | V + chệch = 5.5  | V = 4  | chệch² = 2.25</div>
<table>
<thead><tr><th>Câu</th><th>Đáp án</th><th>Lời giải ngắn</th><th>Vì sao phương án nhiễu hấp dẫn mà sai</th></tr></thead>
<tbody>
<tr><td>1</td><td><strong>C. 12.5</strong></td><td>x̄ = 42; Σ(x − x̄)² = 50; s² = 50/(5 − 1) = 12.5.</td><td>A (10) là chia n = 5. B (3.5355) là s, đề hỏi variance. D là x̄.</td></tr>
<tr><td>2</td><td><strong>B. 0.15</strong></td><td>p̂ = 18/120 = 0.15.</td><td>A = 18/102 là tỷ số "bấm trên không bấm" (odds), không phải tỷ lệ. C = 1 − p̂ (người không bấm). D = 120/18 chia ngược.</td></tr>
<tr><td>3</td><td><strong>D. 0.5</strong></td><td>SE = √(σ²/n) = √(20/80) = √0.25 = 0.5.</td><td>C (0.25) là σ²/n, quên khai căn. B (4.4721) là σ chưa chia √n. A (0.0559) khai căn tử mà chia nguyên n.</td></tr>
<tr><td>4</td><td><strong>B. 21</strong></td><td>n = σ²/SE² = 30/1.44 = 20.83, làm tròn lên 21 (n = 20 cho SE = 1.2247 &gt; 1.2; n = 21 cho 1.1952).</td><td>A (20) là làm tròn xuống, SE vẫn vượt. C (25) = σ²/SE quên bình phương SE. D (5) = σ/SE quên bình phương.</td></tr>
<tr><td>5</td><td><strong>A</strong></td><td>E = μ(2 + 1 + 1)/4 = μ. Hệ số cộng bằng 1 thì không chệch.</td><td>B có hệ số tổng 3/4; C có 4/3; D có 2. Cả ba nhìn "quen" vì đều là tổng các X.</td></tr>
<tr><td>6</td><td><strong>D. 6.25</strong></td><td>MSE = V + bias² = 4 + 1.5² = 6.25.</td><td>A (5.5) cộng độ chệch không bình phương. B (4) quên độ chệch. C (2.25) chỉ bình phương độ chệch, quên phương sai.</td></tr>
</tbody>
</table>
<p><strong>(c) Mẹo làm nhanh và cách tự kiểm:</strong> (1) SE phải <em>nhỏ hơn</em> σ (hoặc s); nếu đáp số lớn hơn σ là bạn quên chia √n. (2) Đơn vị của SE trùng đơn vị dữ liệu; phương sai thì là đơn vị bình phương. (3) p̂ phải nằm trong [0, 1]; s² ≥ 0. (4) Tìm n: thử lại bằng cách đặt n vào SE = σ/√n xem có ≤ mục tiêu không. (5) Ước lượng không chệch dạng tổ hợp: cộng hệ số, bằng 1 là không chệch. (6) Đề cho "variance" thì khai căn ngay để có σ trước khi làm gì khác.</p>
<p><strong>(d) Bẫy hay sai:</strong> σ so với σ/√n; σ² so với σ; chia n so với n − 1 cho phương sai mẫu; làm tròn n xuống; quên bình phương độ chệch trong MSE; nhầm p̂ với odds p̂/(1 − p̂) hoặc với 1 − p̂.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Trong dự án thật, ước lượng điểm luôn đi kèm sai số chuẩn: một con số không kèm SE giống báo cáo "API nhanh" mà không nói nhanh bao nhiêu và tin được đến đâu. Ví dụ cuongthai.com (số giả định): đội muốn biết thời gian phản hồi trung bình của một endpoint, và thử với 100, 400, 1600 request đầu của log (mô phỏng, trung bình thật 180 ms, σ = 40 ms):</p>
<pre><code class="language-python">import random
import math

random.seed(2911)
# Giả lập log thời gian phản hồi API của cuongthai.com (số giả định): trung bình 180 ms, σ = 40 ms
log = [random.gauss(180, 40) for _ in range(1600)]
print("Ước lượng thời gian phản hồi trung bình, lấy đầu log để thử các cỡ mẫu khác nhau")
print("    n |   x̄ (ms) |  s (ms) | se(x̄) = s/√n")
for n in (100, 400, 1600):
    m = log[:n]
    xb = sum(m) / n
    s = math.sqrt(sum((v - xb) ** 2 for v in m) / (n - 1))
    print(f"{n:5d} | {xb:8.2f} | {s:7.2f} | {s / math.sqrt(n):8.3f}")

# Tỷ lệ lỗi 5xx: 31 lỗi trong 1600 request
X, n = 31, 1600
ph = X / n
print("Tỷ lệ lỗi: p̂ =", X, "/", n, "=", round(ph, 5), " se(p̂) =", round(math.sqrt(ph * (1 - ph) / n), 5))</code></pre>
<div class="out">Ước lượng thời gian phản hồi trung bình, lấy đầu log để thử các cỡ mẫu khác nhau
    n |   x̄ (ms) |  s (ms) | se(x̄) = s/√n
  100 |   187.58 |   43.56 |    4.356
  400 |   182.15 |   43.16 |    2.158
 1600 |   180.07 |   41.18 |    1.029
Tỷ lệ lỗi: p̂ = 31 / 1600 = 0.01937  se(p̂) = 0.00345</div>
<p>Đọc kết quả: n tăng ×4 thì se(x̄) giảm xấp xỉ một nửa (4.356 → 2.158 → 1.029), đúng luật √n; x̄ tiến dần về 180. Tỷ lệ lỗi 5xx 31/1600 ≈ 1.94% kèm se ≈ 0.345 điểm phần trăm. Công cụ thật: Excel <code>=AVERAGE(...)</code>, <code>=STDEV.S(...)</code>, <code>=STDEV.S(...)/SQRT(COUNT(...))</code>; SQL <code>AVG(x)</code>, <code>STDDEV_SAMP(x)</code>; Python <code>statistics.mean</code>, <code>statistics.stdev</code>. Trong A/B test, mọi chỉ số (tỷ lệ chuyển đổi, thời gian tải) đều được báo cáo là ước lượng điểm cộng SE; chỗ này nối sang khoá thống kê ở /courses: <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-1-phan-phoi-mau">bài 4.1 — phân phối mẫu bằng mô phỏng</a>.</p>
<div class="note-ct"><strong>Kinh nghiệm:</strong> khi log chứa vài request treo cực chậm, x̄ và s bị kéo mạnh (xem <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-3-tom-tat-so">bài 5.3</a>), nên người ta thường báo cáo thêm trung vị và p95. Ước lượng điểm tốt nhất cho "mức đại diện" còn tuỳ mục tiêu; x̄ là chuẩn của giáo trình vì nó không chệch và có SE tính bằng công thức gọn.</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Vì sao phương sai mẫu chia cho n − 1?"</strong> Trả lời: vì x̄ nằm gần dữ liệu hơn μ nên Σ(x − x̄)² nhỏ hơn Σ(x − μ)² trung bình đúng một σ²; có E[Σ(x − x̄)²] = (n − 1)σ², nên chia n − 1 mới không chệch. Nêu được "chia n chệch −σ²/n" là điểm cộng.</li>
<li><strong>"Tăng gấp đôi dữ liệu thì sai số giảm bao nhiêu?"</strong> Trả lời: SE = σ/√n nên chỉ giảm còn 1/√2 ≈ 0.71; muốn giảm một nửa cần gấp bốn dữ liệu, có "lợi suất giảm dần".</li>
<li><strong>"Ước lượng không chệch có luôn tốt hơn ước lượng chệch không?"</strong> Trả lời: không. Tiêu chí tổng hợp là MSE = phương sai + bias²; đôi khi chấp nhận chệch một ít để giảm phương sai nhiều (đánh đổi bias–variance trong học máy).</li>
</ul>

<h3>★ Nâng cao / ngoài giáo trình (không thi)</h3>
<ul>
<li><strong>s chệch thấp dù s² không chệch.</strong> Hàm căn bậc hai là hàm lõm (concave) nên E(√s²) &lt; √E(s²) = σ (bất đẳng thức Jensen). Chương trình <code>08-vet-can.py</code> cho E(s) = 2.8284 &lt; σ = 3.7417. Không có công thức chung cho "ước lượng không chệch của σ"; với tổng thể chuẩn có hệ số hiệu chỉnh riêng, nhưng thực hành vẫn dùng s.</li>
<li><strong>Lấy mẫu không hoàn lại từ tổng thể hữu hạn.</strong> Khi lấy n phần tử khác nhau từ N phần tử, các quan sát không độc lập và V(x̄) = (σ²/n) · (N − n)/(N − 1), nhỏ hơn σ²/n. Dòng cuối của <code>08-vet-can.py</code>: V(x̄) = 14/3 so với σ²/n = 7 (khớp 7 · 2/3). Khi N rất lớn so với n, hệ số này ≈ 1 nên giáo trình bỏ qua. Từ khoá đề thi "without replacement" báo hiệu chỗ này, nhưng đề FE ít khi đòi hiệu chỉnh.</li>
<li><strong>Hiệu quả tương đối (efficiency).</strong> Với tổng thể chuẩn, trung vị mẫu cũng là ước lượng không chệch của μ nhưng kém hơn x̄. Chương trình <code>13-nang-cao-trung-vi.py</code> cho tỉ số phương sai 1.535, tiến tới π/2 ≈ 1.571 khi n lớn. Trong các ước lượng không chệch của μ với tổng thể chuẩn, x̄ có phương sai nhỏ nhất (MVUE, minimum variance unbiased estimator).</li>
<li><strong>Nhất quán (consistency).</strong> Ước lượng "nhất quán" khi n → ∞ thì nó hội tụ về θ (SE → 0 và chệch → 0). x̄, p̂, s² đều nhất quán; đó là lý do dữ liệu nhiều thì đáng tin hơn. Đây là luật số lớn (Bernoulli, "Ars Conjectandi", in năm 1713).</li>
<li><strong>Vì sao mẫu nhỏ cần phân phối t.</strong> Khi n nhỏ, s là ước lượng thiếu chắc chắn của σ, nên tỉ số (x̄ − μ)/(s/√n) không còn chuẩn. William Sealy Gosset, làm ở nhà máy bia Guinness, công bố phân phối t năm 1908 dưới bút danh "Student". Bạn học phân phối t ở Chương 7.</li>
<li><strong>Không có công thức SE thì sao?</strong> Với thống kê phức tạp (trung vị, p95), người ta ước lượng SE bằng bootstrap: <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-3-bootstrap">bài 4.3 khoá Thống kê &amp; Khoa học dữ liệu</a> (ngoài giáo trình MAS291).</li>
</ul>
<p>Chương trình kiểm hiệu quả tương đối của trung vị và trung bình (mục trên):</p>
<pre><code class="language-python">import random
import math

random.seed(5)
n = 25
M = 20000
mu, sigma = 0, 10
tb_xb = []
tb_med = []
for _ in range(M):
    x = sorted(random.gauss(mu, sigma) for _ in range(n))
    tb_xb.append(sum(x) / n)
    tb_med.append(x[n // 2])      # n = 25 lẻ: trung vị là phần tử giữa

def pvar(v):
    m = sum(v) / len(v)
    return sum((a - m) ** 2 for a in v) / len(v)

print("Tổng thể chuẩn μ = 0, σ = 10, n = 25, mô phỏng", M, "mẫu")
print("TB các x̄ =", round(sum(tb_xb) / M, 3), " V(x̄) mô phỏng =", round(pvar(tb_xb), 3), " σ²/n =", sigma ** 2 / n)
print("TB các trung vị =", round(sum(tb_med) / M, 3), " V(trung vị) mô phỏng =", round(pvar(tb_med), 3))
print("Tỉ số V(trung vị)/V(x̄) =", round(pvar(tb_med) / pvar(tb_xb), 3), " (khi n lớn tiến tới π/2 =", round(math.pi / 2, 3), ")")</code></pre>
<div class="out">Tổng thể chuẩn μ = 0, σ = 10, n = 25, mô phỏng 20000 mẫu
TB các x̄ = 0.012  V(x̄) mô phỏng = 3.984  σ²/n = 4.0
TB các trung vị = 0.01  V(trung vị) mô phỏng = 6.114
Tỉ số V(trung vị)/V(x̄) = 1.535  (khi n lớn tiến tới π/2 = 1.571 )</div>


<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Một trang tải trong 3.2, 2.8, 3.5, 3.0, 3.1 giây (số tự đặt). <strong>Trên giấy</strong>: tính n, x̄, rồi Σ(x − x̄)², s², s.</li>
<li>Tính se(x̄) = s/√n. Rồi giả sử đã biết σ = 0.25 giây: SE thật là bao nhiêu?</li>
<li>Tính phương sai chia n và so với s²; ghi lại độ chênh.</li>
<li>Cần n bao nhiêu để SE = 0.05 nếu σ = 0.25?</li>
<li>Chạy <code>12-thuc-hanh.py</code> kiểm lại.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn có x̄ = 3.12, Σ(x − x̄)² = 0.268, s² = 0.067, s ≈ 0.2588, se ≈ 0.1158; với σ = 0.25 thì SE ≈ 0.1118; phép chia n cho 0.0536 (nhỏ hơn 0.067); và n = 25. Chương trình in đúng các số này.</p></div>
<pre><code class="language-python">import math
from statistics import mean, variance, stdev, pvariance

# Thời gian tải trang (giây): 3.2, 2.8, 3.5, 3.0, 3.1 (số tự đặt)
x = [3.2, 2.8, 3.5, 3.0, 3.1]
n = len(x)
print("Bước 1: n =", n, " x̄ =", round(mean(x), 4))
ss = sum((v - mean(x)) ** 2 for v in x)
print("Bước 2: Σ(x − x̄)² =", round(ss, 4), " s² =", round(ss / (n - 1), 4), " s =", round(stdev(x), 4))
print("Bước 3: se(x̄) = s/√n =", round(stdev(x) / math.sqrt(n), 4))
print("Bước 4: chia n cho", round(pvariance(x), 4), " nhỏ hơn s² =", round(variance(x), 4))
print("Bước 5: nếu σ = 0.25 đã biết thì SE = σ/√n =", round(0.25 / math.sqrt(n), 4))
print("Bước 6: muốn SE = 0.05 với σ = 0.25 cần n =", math.ceil((0.25 / 0.05) ** 2))</code></pre>
<div class="out">Bước 1: n = 5  x̄ = 3.12
Bước 2: Σ(x − x̄)² = 0.268  s² = 0.067  s = 0.2588
Bước 3: se(x̄) = s/√n = 0.1158
Bước 4: chia n cho 0.0536  nhỏ hơn s² = 0.067
Bước 5: nếu σ = 0.25 đã biết thì SE = σ/√n = 0.1118
Bước 6: muốn SE = 0.05 với σ = 0.25 cần n = 25</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">parameter (tham số), θ</span><span class="v">con số thật của tổng thể, cố định, không biết (μ, σ², p).</span></div>
<div class="kv"><span class="k">statistic (thống kê)</span><span class="v">con số tính từ mẫu (x̄, s², p̂); ngẫu nhiên.</span></div>
<div class="kv"><span class="k">estimator / estimate (công thức ước lượng / giá trị ước lượng)</span><span class="v">công thức biến mẫu thành số / con số cụ thể ra từ một mẫu.</span></div>
<div class="kv"><span class="k">point estimate (ước lượng điểm)</span><span class="v">một con số duy nhất dùng để đoán tham số.</span></div>
<div class="kv"><span class="k">bias / unbiased (độ chệch / không chệch)</span><span class="v">bias = E(θ̂) − θ; không chệch khi bằng 0.</span></div>
<div class="kv"><span class="k">standard error (sai số chuẩn)</span><span class="v">độ lệch chuẩn của ước lượng; SE(x̄) = σ/√n, ước lượng bằng s/√n.</span></div>
<div class="kv"><span class="k">MSE (sai số bình phương trung bình)</span><span class="v">E[(θ̂ − θ)²] = V(θ̂) + bias².</span></div>
<div class="kv"><span class="k">random sample (mẫu ngẫu nhiên)</span><span class="v">n quan sát độc lập, cùng phân phối với tổng thể.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Tham số θ cố định nhưng không biết; ước lượng θ̂ tính từ mẫu và là biến ngẫu nhiên. Cặp thường gặp: μ ↔ x̄, σ² ↔ s², σ ↔ s, p ↔ p̂ = X/n.</li>
<li>Không chệch nghĩa E(θ̂) = θ. x̄, p̂ và s² (chia n − 1) đều không chệch; phép chia n làm chệch thấp một lượng σ²/n.</li>
<li>SE(x̄) = σ/√n (biết σ) hoặc s/√n (chưa biết); SE(p̂) = √(p̂(1 − p̂)/n). Muốn SE giảm một nửa cần gấp bốn dữ liệu.</li>
<li>Cỡ mẫu cần cho SE mong muốn: n = (σ/SE)², luôn làm tròn lên; nhớ khai căn khi đề cho phương sai.</li>
<li>MSE = V(θ̂) + bias². Ước lượng không chệch thì MSE chính là phương sai.</li>
<li>Kiểm nhanh ước lượng tuyến tính: tổng hệ số = 1 thì không chệch; V = σ² · Σc².</li>
</ul>
<p>Tiếp theo: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-4-clt-di-sau">bài 6.4 — Định lý giới hạn trung tâm đi sâu</a>. Luyện đề: <a href="/exam?course=MAS291">Phòng thi MAS291</a>.</p>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Python — module statistics</span><span class="lc-sub">Tài liệu chính thức của mean, variance (mẫu) và pvariance (tổng thể).</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Bias_of_an_estimator" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Bias of an estimator (Wikipedia)</span><span class="lc-sub">Định nghĩa độ chệch, ví dụ s² và s, có phần chứng minh.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Standard_error" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Standard error (Wikipedia)</span><span class="lc-sub">Sai số chuẩn của trung bình, khi nào dùng s thay σ, ví dụ số.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Mean_squared_error" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Mean squared error (Wikipedia)</span><span class="lc-sub">MSE của ước lượng và phân tích thành phương sai cộng bình phương độ chệch.</span></span>
</a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-2-clt">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Khoá Thống kê &amp; Khoa học dữ liệu — bài 4.2</span><span class="lc-sub">CLT và sai số chuẩn bằng mô phỏng, học sâu hơn phần này.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.4 — The Central Limit Theorem in depth: why averages become normal|||6.4 — Định lý giới hạn trung tâm đi sâu: vì sao trung bình thành phân phối chuẩn",
      slug: "mas291-d6-4-clt-di-sau",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Phân phối mẫu của X̄ (μ, σ²/n), CLT phát biểu đúng, mô phỏng xúc xắc và phân phối mũ, Z cho trung bình mẫu, P(X̄ > a), hiệu hai trung bình mẫu và bẫy σ thay σ/√n.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 6 · Lesson 6.4 · Montgomery section 7.2 — Sampling Distributions and the Central Limit Theorem</span>
<h2>The mean of many observations is bell-shaped: X̄ ≈ N(μ, σ²/n) — why, when it holds, and how to compute P(X̄ &gt; a)</h2>
<p class="lead">Take a sample, compute the mean, get one number. Take another sample, get another number. So <em>the sample mean is itself a random variable</em> — it has its own distribution, and that distribution is bell-shaped no matter how ugly the raw data are. This lesson explains why (with dice and exponential simulations you can watch), when you may trust the bell shape, and then teaches the whole skill set the exam asks for: computing P(X̄ &gt; a), finding the value that 5% of sample means exceed, finding the sample size, and the distribution of the <em>difference of two sample means</em>. Afterwards the trap "using σ instead of σ/√n" will no longer catch you.</p>
<div class="callout ok"><strong>This lesson matches:</strong> Montgomery &amp; Runger chapter 7 "Point Estimation of Parameters and Sampling Distributions" — section <strong>7.2 Sampling Distributions and the Central Limit Theorem</strong> (the CLT and the "approximate sampling distribution of a difference in sample means"; theorem and sub-section numbers vary slightly between editions). FLM <strong>sessions 31–32</strong>, CLO6; on the web this chapter is numbered Chapter 6. Needed beforehand: expectation E( ) and variance V( ) in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-4-ky-vong-phuong-sai">lesson 3.4</a>; standardising to z and table lookup in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-7-chuan-di-sau">lesson 4.7</a>; the exponential distribution in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-9-phan-phoi-mu">lesson 4.9</a>; the standard error σ/√n in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-3-uoc-luong-diem">lesson 6.3</a> (used here, not re-taught from scratch). A quick recap of the older summary is in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-clt">lesson 6.1</a>. Next comes the chapter exercises, <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-5-lab">lesson 6.5</a>.</div>

<h3>0. Read the notation and the keywords before the lesson</h3>
<p>Every symbol is shorthand for an ordinary sentence. Read each line aloud once.</p>
<div class="kv-grid">
<div class="kv"><span class="k">X̄ (read "x-bar", sample mean)</span><span class="v">add n observations and divide by n. Capital X̄ is a <em>random variable</em> (before sampling); lower-case x̄ is the <em>specific number</em> after the sample has been taken.</span></div>
<div class="kv"><span class="k">μ (read "mu"), σ (read "sigma")</span><span class="v">the mean and standard deviation of the <em>population</em> — fixed, usually unknown. σ² is the population variance.</span></div>
<div class="kv"><span class="k">n</span><span class="v">sample size: the number of observations in EACH sample (not the number of samples).</span></div>
<div class="kv"><span class="k">sampling distribution</span><span class="v">the distribution of a statistic (here X̄) when you repeat the sampling of size n again and again. It answers: "where does X̄ usually land, and how much does it wobble?"</span></div>
<div class="kv"><span class="k">standard error, SE</span><span class="v">the standard deviation of X̄ = σ/√n. It measures the wobble of the <em>sample mean</em>, unlike σ, which measures the wobble of <em>single observations</em>.</span></div>
<div class="kv"><span class="k">N(μ, σ²) (normal distribution)</span><span class="v">in Montgomery the second parameter is the <strong>variance</strong> σ². But Python's <code>NormalDist(mu, sigma)</code> takes the <strong>standard deviation</strong>. The exam follows Montgomery.</span></div>
<div class="kv"><span class="k">Z, Φ(z)</span><span class="v">Z is the standard normal N(0, 1); Φ(z) = P(Z ≤ z) is the area to the left of z (the table).</span></div>
<div class="kv"><span class="k">≈ (approximately), → (tends to)</span><span class="v">"nearly equal"; "looks more and more like it as n grows".</span></div>
<div class="kv"><span class="k">Σ (capital sigma)</span><span class="v">add them all up: Σx<sub>i</sub> = x<sub>1</sub> + x<sub>2</sub> + … + x<sub>n</sub>.</span></div>
</div>
<p><strong>English keywords in the question that tell you the type:</strong> "<em>sample mean</em> / <em>mean of a random sample of size n</em> / <em>average of n</em>" (asks about the sample mean ⇒ use σ/√n) · "<em>a randomly selected</em> item / an individual" (asks about ONE observation ⇒ use σ) · "<em>standard error of the sample mean</em>" (σ/√n) · "<em>sampling distribution</em>" (asks about the shape, mean or spread of X̄) · "<em>approximately normal</em>" · "<em>regardless of the shape of the population</em>" (the signature of the CLT) · "<em>exceeds</em>, <em>more than</em>, <em>at least</em>" (right tail: P(X̄ &gt; a)) · "<em>below</em>, <em>less than</em>, <em>at most</em>" (left tail) · "<em>above what value do 2.5% of the sample means fall</em>" (reverse problem: find the value) · "<em>difference between the sample means</em>" · "<em>independent samples</em>" (so variances add) · "<em>how large must the sample be</em>" (solve for n).</p>

<h3>1. The sampling distribution of X̄: mean and variance</h3>
<p>Picture measuring the response time of 36 requests on cuongthai.com (made-up numbers) and taking the average. Tomorrow you measure 36 other requests and the average is a little different. Repeat that thousands of times, pile the averages into a histogram, and that picture is the <strong>sampling distribution of X̄</strong>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Population</span><span class="lz-d">Has mean μ and standard deviation σ, any shape (skewed, many peaks…).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Draw a sample of size n</span><span class="lz-d">n independent observations X<sub>1</sub>, …, X<sub>n</sub> (a random sample).</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Compute X̄</span><span class="lz-d">X̄ = (X<sub>1</sub> + … + X<sub>n</sub>) / n: one number.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Repeat many times</span><span class="lz-d">Pile all the X̄ into a histogram: that is the sampling distribution. It is narrower than the population and bell-shaped.</span></div>
</div>
<div class="formula"><span class="lbl">Mean and variance of X̄ (true for EVERY n and EVERY population shape)</span>E(X̄) = μ<br>V(X̄) = σ² / n<br>SE = SD(X̄) = σ / √n</div>
<div class="kv-grid">
<div class="kv"><span class="k">E(X̄) = μ</span><span class="v">the average of the sample means is the population mean: X̄ is unbiased (see <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-3-uoc-luong-diem">lesson 6.3</a>).</span></div>
<div class="kv"><span class="k">V(X̄) = σ²/n</span><span class="v">the variance of the sample mean is the population variance divided by n.</span></div>
<div class="kv"><span class="k">σ / √n</span><span class="v">the standard deviation of X̄ (the standard error). Condition: the observations are <em>independent</em> (a random sample).</span></div>
</div>
<p><strong>Why it looks like this (intuition).</strong> X̄ = (X<sub>1</sub> + … + X<sub>n</sub>) / n. Expectations add: E(sum) = nμ, divided by n gives μ. For <em>independent</em> variables, variances add too: V(sum) = nσ². But dividing by n shrinks the variance by n² (because V(cX) = c²V(X)), so V(X̄) = nσ² / n² = σ²/n. Everyday picture: the average grade of a class of 36 students changes less from term to term than the grade of <em>one</em> student, because high and low scores cancel each other. The more cancelling (the bigger n), the steadier the average.</p>
<p><strong>The square-root law.</strong> Since SE = σ/√n, to <em>halve</em> the SE you must make n <em>four times</em> bigger; to cut it tenfold you need a hundred times the data. With σ = 60 ms (made-up):</p>
<table>
<thead><tr><th>n</th><th>1</th><th>4</th><th>9</th><th>36</th><th>144</th></tr></thead>
<tbody><tr><td>SE = 60/√n (ms)</td><td>60</td><td>30</td><td>20</td><td>10</td><td>5</td></tr></tbody>
</table>
<p><strong>A special case to remember: a normal population.</strong> If every X<sub>i</sub> is already normal, X̄ is <em>exactly</em> normal, N(μ, σ²/n), for <em>every</em> n, even n = 2 (a sum of independent normal variables is normal). Then you need neither "large n" nor the CLT.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "E(X̄) = μ and V(X̄) = σ²/n hold for every n" is not the same as "X̄ is bell-shaped for every n".</strong> The first two are algebra and always true (for a random sample). The bell shape is a different matter: exactly true only for a normal population, otherwise only <em>approximate</em> and improving as n grows. The FE asks exactly this (see the 🎯 section).</p></div>

<h3>2. The Central Limit Theorem (CLT): the correct statement</h3>
<p>The natural question: if the population is <em>not</em> normal (queueing times that are exponential, right-skewed salaries…), what shape does X̄ have? The astonishing answer is the CLT: almost always the same bell.</p>
<div class="formula"><span class="lbl">Central Limit Theorem (Montgomery, section 7.2)</span>X<sub>1</sub>, …, X<sub>n</sub> is a random sample from any population with mean μ and finite variance σ². When n is large:<br>X̄ ≈ N(μ, σ² / n)<br>Z = (X̄ − μ) / (σ / √n) ≈ N(0, 1)</div>
<div class="kv-grid">
<div class="kv"><span class="k">"any population"</span><span class="v">discrete or continuous, symmetric or skewed — only μ and σ² need to be finite.</span></div>
<div class="kv"><span class="k">"n large"</span><span class="v">Montgomery's rule of thumb: <strong>n ≥ 30</strong> is usually enough for any shape; below 30 it still works well if the population is not far from normal (roughly symmetric, one peak).</span></div>
<div class="kv"><span class="k">Z = (X̄ − μ)/(σ/√n)</span><span class="v">converts X̄ to the standard scale: subtract its mean (μ), divide by its standard deviation (σ/√n).</span></div>
</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Normal population</span><span class="lz-v">X̄ is EXACTLY normal for every n (even n = 1, 2). No CLT needed.</span></div>
<div class="lz-layer"><span class="lz-k">Symmetric, one peak (uniform, dice…)</span><span class="lz-v">a small n (a handful) already looks close to normal — see program 13.</span></div>
<div class="lz-layer"><span class="lz-k">Moderately skewed</span><span class="lz-v">n ≈ 30 and above is the working rule.</span></div>
<div class="lz-layer"><span class="lz-k">Very skewed / very long tail</span><span class="lz-v">needs n far beyond 30 (the exponential in section 3 is still skewed at n = 30).</span></div>
<div class="lz-layer"><span class="lz-k">μ or σ² does not exist (e.g. Cauchy)</span><span class="lz-v">the CLT does not apply (★ section).</span></div>
</div>
<p><strong>Why a bell? (intuition).</strong> A sum of many small independent pieces "cancels itself out". Take two dice: an average of 1.0 can happen in only <em>one</em> way (1, 1) out of 36, probability 1/36 ≈ 2.8%; an average of 3.5 (sum 7) can happen in <em>six</em> ways, probability 6/36 ≈ 16.7%. Middle values always have more ways to occur than edge values, and the bigger n is, the more lopsided that count becomes — that is the bell. It is also why the normal approximation to the binomial (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-8-xap-xi-chuan-di-sau">lesson 4.8</a>) works: a binomial is a <em>sum</em> of n zero/one variables, so the CLT applies to it. Abraham de Moivre approximated the binomial with the normal curve as early as 1733 — historically the first special case of the CLT.</p>
<p><strong>What the CLT says and does NOT say.</strong></p>
<ul>
<li>The CLT is about the distribution of the <strong>sample mean</strong> (or sum), not of the individual observations. The raw data stay as skewed as ever; only the <em>averages</em> become bell-shaped.</li>
<li>"Normal" is an approximation that improves as n grows; at finite n there is always a small error.</li>
<li>n ≥ 30 is a <em>working rule</em>, not a theorem. The simulation in section 3 shows that a strongly skewed population is still not quite normal at n = 30.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — "n ≥ 30 makes the data normal".</strong> Wrong. n ≥ 30 only guarantees that the <em>sample mean</em> is approximately normal. A histogram of 30 observations is skewed just like the population. The statement "the sampling distribution of the sample mean is always approximately normal" (<em>always</em>, with no condition on n or shape) is FALSE on the exam.</p></div>

<h3>3. Simulation: rolling dice and the exponential distribution</h3>
<p>Do not take it on faith, look at the numbers. The program below uses an <em>exact</em> computation (no randomness): it convolves the distribution of n dice rolls and standardises to z = (x̄ − μ)/SE. The "thật %" column is the percentage probability falling in that z-cell; the "chuẩn %" column is the percentage the standard normal bell gives. Save it as <code>05-mo-phong-xuc-xac.py</code> and run <code>python3 05-mo-phong-xuc-xac.py</code> (Mac) or <code>py 05-mo-phong-xuc-xac.py</code> (Windows).</p>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()
mu = 3.5
sigma = math.sqrt(35 / 12)

def pmf_sum(n):
    p = {0: 1.0}
    for _ in range(n):
        q = {}
        for s, pr in p.items():
            for face in range(1, 7):
                q[s + face] = q.get(s + face, 0) + pr / 6
        p = q
    return p

print("Xúc xắc: mu = 3.5, sigma =", round(sigma, 4))
print("  n | E(x̄)  | SD(x̄) thật | sigma/√n | lệch lớn nhất giữa CDF thật và CDF chuẩn")
for n in (1, 2, 5, 10, 30):
    p = pmf_sum(n)
    mean = sum(s * pr for s, pr in p.items()) / n
    var = sum((s / n - mean) ** 2 * pr for s, pr in p.items())
    se = sigma / math.sqrt(n)
    cum = 0.0
    gap = 0.0
    for s in sorted(p):
        cum += p[s]
        approx = Z.cdf(((s + 0.5) / n - mu) / se)
        gap = max(gap, abs(cum - approx))
    print(f"{n:3d} | {mean:.4f} | {math.sqrt(var):11.4f} | {se:8.4f} | {gap:.4f}")

for n in (1, 5, 30):
    p = pmf_sum(n)
    se = sigma / math.sqrt(n)
    bins = {}
    for s, pr in p.items():
        z = (s / n - mu) / se
        b = round(z * 2) / 2
        bins[b] = bins.get(b, 0) + pr
    print()
    print("Phân phối của x̄ (đã chuẩn hoá z), n =", n, "   cột: z | thật % | chuẩn %")
    k = -3.0
    while k &lt;= 3.0:
        real = bins.get(k, 0.0)
        norm = Z.cdf(k + 0.25) - Z.cdf(k - 0.25)
        print(f"{k:5.1f} | {real * 100:5.1f} | {norm * 100:5.1f} | " + "#" * round(real * 100))
        k += 0.5</code></pre>
<div class="out">Xúc xắc: mu = 3.5, sigma = 1.7078
  n | E(x̄)  | SD(x̄) thật | sigma/√n | lệch lớn nhất giữa CDF thật và CDF chuẩn
  1 | 3.5000 |      1.7078 |   1.7078 | 0.0542
  2 | 3.5000 |      1.2076 |   1.2076 | 0.0164
  5 | 3.5000 |      0.7638 |   0.7638 | 0.0054
 10 | 3.5000 |      0.5401 |   0.5401 | 0.0026
 30 | 3.5000 |      0.3118 |   0.3118 | 0.0009

Phân phối của x̄ (đã chuẩn hoá z), n = 1    cột: z | thật % | chuẩn %
 -3.0 |   0.0 |   0.2 | 
 -2.5 |   0.0 |   0.9 | 
 -2.0 |   0.0 |   2.8 | 
 -1.5 |  16.7 |   6.6 | #################
 -1.0 |  16.7 |  12.1 | #################
 -0.5 |  16.7 |  17.5 | #################
  0.0 |   0.0 |  19.7 | 
  0.5 |  16.7 |  17.5 | #################
  1.0 |  16.7 |  12.1 | #################
  1.5 |  16.7 |   6.6 | #################
  2.0 |   0.0 |   2.8 | 
  2.5 |   0.0 |   0.9 | 
  3.0 |   0.0 |   0.2 | 

Phân phối của x̄ (đã chuẩn hoá z), n = 5    cột: z | thật % | chuẩn %
 -3.0 |   0.1 |   0.2 | 
 -2.5 |   0.6 |   0.9 | #
 -2.0 |   2.5 |   2.8 | ###
 -1.5 |   6.6 |   6.6 | #######
 -1.0 |  12.3 |  12.1 | ############
 -0.5 |  17.8 |  17.5 | ##################
  0.0 |  20.1 |  19.7 | ####################
  0.5 |  17.8 |  17.5 | ##################
  1.0 |  12.3 |  12.1 | ############
  1.5 |   6.6 |   6.6 | #######
  2.0 |   2.5 |   2.8 | ###
  2.5 |   0.6 |   0.9 | #
  3.0 |   0.1 |   0.2 | 

Phân phối của x̄ (đã chuẩn hoá z), n = 30    cột: z | thật % | chuẩn %
 -3.0 |   0.3 |   0.2 | 
 -2.5 |   0.7 |   0.9 | #
 -2.0 |   2.8 |   2.8 | ###
 -1.5 |   7.1 |   6.6 | #######
 -1.0 |  10.2 |  12.1 | ##########
 -0.5 |  18.3 |  17.5 | ##################
  0.0 |  21.0 |  19.7 | #####################
  0.5 |  18.3 |  17.5 | ##################
  1.0 |  10.2 |  12.1 | ##########
  1.5 |   7.1 |   6.6 | #######
  2.0 |   2.8 |   2.8 | ###
  2.5 |   0.7 |   0.9 | #
  3.0 |   0.3 |   0.2 | </div>
<p>Reading the result. One die (n = 1) is a <em>uniform</em> distribution on six values — nothing bell-shaped (six equal bars with a gap in the middle). But the first table shows: the true standard deviation of X̄ is always exactly σ/√n (1.7078, 1.2076, 0.7638, 0.5401, 0.3118), and the "largest gap between the true CDF and the normal CDF" falls from 0.0542 (n = 1) to 0.0054 (n = 5) and 0.0009 (n = 30). At n = 5 the "thật" and "chuẩn" columns differ by less than half a percentage point; at n = 30 the bell is unmistakable. Now try a <em>strongly skewed</em> population: the exponential with μ = σ = 1.</p>
<pre><code class="language-python">import math
import random

random.seed(2024)
M = 20000
print("Tổng thể mũ mu = sigma = 1 (lệch phải mạnh). Mỗi n lấy", M, "mẫu.")
print("  n | TB x̄  | SD x̄  | 1/√n  | độ lệch | % z &lt; -1.96 | % z &gt; 1.96")
chart = {}
for n in (1, 5, 30, 100):
    xs = [sum(random.expovariate(1.0) for _ in range(n)) / n for _ in range(M)]
    m = sum(xs) / M
    sd = math.sqrt(sum((v - m) ** 2 for v in xs) / (M - 1))
    skew = sum(((v - m) / sd) ** 3 for v in xs) / M
    zs = [(v - 1.0) * math.sqrt(n) for v in xs]
    lo = sum(1 for z in zs if z &lt; -1.96) / M * 100
    hi = sum(1 for z in zs if z &gt; 1.96) / M * 100
    print(f"{n:3d} | {m:.4f} | {sd:.4f} | {1 / math.sqrt(n):.4f} | {skew:7.3f} | {lo:11.2f} | {hi:9.2f}")
    chart[n] = zs
print("Chuẩn lý tưởng: độ lệch 0, mỗi đuôi 2.50%")

for n in (1, 30):
    print()
    print("Biểu đồ z = (x̄ - 1)/(1/√n), n =", n, " (mỗi # = 1% số mẫu)")
    zs = chart[n]
    k = -3.0
    while k &lt;= 3.0:
        c = sum(1 for z in zs if k - 0.25 &lt;= z &lt; k + 0.25) / M * 100
        print(f"{k:5.1f} | " + "#" * round(c))
        k += 0.5

print()
print("Tổng thể CHUẨN, n = 2 (CLT không cần, đúng chính xác):")
zs = []
for _ in range(M):
    xb = (random.gauss(0, 1) + random.gauss(0, 1)) / 2
    zs.append(xb * math.sqrt(2))
lo = sum(1 for z in zs if z &lt; -1.96) / M * 100
hi = sum(1 for z in zs if z &gt; 1.96) / M * 100
print(f"% z &lt; -1.96 = {lo:.2f}   % z &gt; 1.96 = {hi:.2f}")</code></pre>
<div class="out">Tổng thể mũ mu = sigma = 1 (lệch phải mạnh). Mỗi n lấy 20000 mẫu.
  n | TB x̄  | SD x̄  | 1/√n  | độ lệch | % z &lt; -1.96 | % z &gt; 1.96
  1 | 1.0148 | 1.0202 | 1.0000 |   2.025 |        0.00 |      5.49
  5 | 1.0022 | 0.4492 | 0.4472 |   0.921 |        0.03 |      4.42
 30 | 0.9985 | 0.1822 | 0.1826 |   0.374 |        1.46 |      3.29
100 | 0.9993 | 0.0994 | 0.1000 |   0.177 |        1.94 |      2.96
Chuẩn lý tưởng: độ lệch 0, mỗi đuôi 2.50%

Biểu đồ z = (x̄ - 1)/(1/√n), n = 1  (mỗi # = 1% số mẫu)
 -3.0 | 
 -2.5 | 
 -2.0 | 
 -1.5 | 
 -1.0 | ######################
 -0.5 | ###############################
  0.0 | ##################
  0.5 | ###########
  1.0 | #######
  1.5 | ####
  2.0 | ###
  2.5 | ##
  3.0 | #

Biểu đồ z = (x̄ - 1)/(1/√n), n = 30  (mỗi # = 1% số mẫu)
 -3.0 | 
 -2.5 | 
 -2.0 | ##
 -1.5 | #######
 -1.0 | ##############
 -0.5 | ###################
  0.0 | ####################
  0.5 | ################
  1.0 | ###########
  1.5 | ######
  2.0 | ###
  2.5 | #
  3.0 | 

Tổng thể CHUẨN, n = 2 (CLT không cần, đúng chính xác):
% z &lt; -1.96 = 2.36   % z &gt; 1.96 = 2.61</div>
<p>Three things to take from the table:</p>
<ol>
<li>The "SD x̄" column always matches "1/√n" (1.0202 vs 1.0000; 0.4492 vs 0.4472; 0.1822 vs 0.1826; 0.0994 vs 0.1000). The formula σ/√n holds for every shape; the differences are just simulation noise.</li>
<li>The skewness of X̄ falls as n grows: 2.025 → 0.921 → 0.374 → 0.177. In theory the skewness of X̄ is the population's skewness divided by √n; the exponential has skewness 2, so n = 100 gives about 0.2. The bell "arrives" gradually, not at a switch at n = 30.</li>
<li>At n = 30 the tails are still unbalanced (1.46% on the left, 3.29% on the right, versus 2.50% each for an ideal bell). At n = 100 they are closer (1.94% and 2.96%). So "n ≥ 30" is an acceptable convention, not an absolute guarantee; the more skewed the population, the larger the n you need.</li>
</ol>
<p>The last lines of the program: for a <em>normal</em> population with only n = 2, the two tails are 2.36% and 2.61% (≈ 2.5%, off only by chance): no large n is needed when the population is already normal.</p>

<h3>4. Z = (X̄ − μ)/(σ/√n) and the problem P(X̄ &gt; a)</h3>
<p>Every "probability for a sample mean" problem follows the same routine; the only difference is the choice of σ or σ/√n.</p>
<div class="formula"><span class="lbl">Standardising a sample mean</span>Z = (X̄ − μ) / (σ / √n)<br>P(X̄ &gt; a) = 1 − Φ( (a − μ) / (σ / √n) )<br>P(X̄ &lt; a) = Φ( (a − μ) / (σ / √n) )</div>
<div class="kv-grid">
<div class="kv"><span class="k">a</span><span class="v">the threshold for the <em>sample mean</em> given in the question (same units as the data).</span></div>
<div class="kv"><span class="k">σ/√n</span><span class="v">the standard error — the denominator of Z. This is where the exam sets its trap.</span></div>
<div class="kv"><span class="k">1 − Φ(z)</span><span class="v">the right-tail area (the Montgomery table gives Φ(z) = P(Z ≤ z), so take 1 minus).</span></div>
</div>
<p><strong>Conditions:</strong> a random (independent) sample; a normal population <em>or</em> a large enough n (≥ 30 by convention); σ known. If σ is unknown you must use s and the t distribution — that belongs to Chapter 7 (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-3-ci-biet-sigma">lesson 7.3</a> and lesson 7.4). Because the variable is continuous, P(X̄ ≥ a) = P(X̄ &gt; a): the "=" does not change the probability.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">What does the question ask about: ONE observation, the sample MEAN, or the SUM?</div><div class="lz-nsub">"a randomly selected …", "an individual" ⇒ one observation, use σ. "sample mean", "average of n" ⇒ sample mean. "total", "sum" ⇒ sum.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">One observation: z = (x − μ) / σ</div><div class="lz-nsub">Needs a normal population. That is lesson 4.7, not this lesson.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Sample mean: z = (x̄ − μ) / (σ/√n)</div><div class="lz-nsub">Needs a normal population or n ≥ 30. Compute SE = σ/√n FIRST, then substitute.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Sum T: T ≈ N(nμ, nσ²)</div><div class="lz-nsub">Convert to a mean: T &gt; t ⇔ X̄ &gt; t/n; both routes give the same probability (program 08).</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Look up the table, then sanity-check</div><div class="lz-nsub">If a &gt; μ then P(X̄ &gt; a) must be &lt; 0.5; SE must be smaller than σ (when n &gt; 1).</div></div></div>
</div>
<p><strong>What if…?</strong></p>
<ul>
<li><em>If n is multiplied by 4</em>: SE halves, z doubles, the tail shrinks very fast (example 1 below: from 0.0668 down to 0.0013).</li>
<li><em>If a is closer to μ</em>: z is small and the probability is near 0.5 (half the sample means exceed μ, half fall short).</li>
<li><em>If the population is skewed and n is small</em>: the formula gives an approximate, not exact, number (program 13).</li>
<li><em>If σ is unknown</em>: use s and t (Chapter 7). Do not plug s into the z of this lesson and call it exact when n is small.</li>
</ul>

<h3>✍ Worked examples by hand</h3>
<p><strong>Example 1 (basic): API response time.</strong> The response time of an endpoint has μ = 200 ms, σ = 60 ms (made-up numbers), normally distributed. You measure n = 36 requests. Find P(X̄ &gt; 215).</p>
<p>Recognise the type: "sample mean … exceeds" ⇒ sample mean, right tail ⇒ use σ/√n.</p>
<ol>
<li>SE = σ/√n = 60/√36 = 60/6 = 10.</li>
<li>z = (215 − 200)/10 = 1.5.</li>
<li>Φ(1.5) = 0.9332 ⇒ P(X̄ &gt; 215) = 1 − 0.9332 = <strong>0.0668</strong>.</li>
</ol>
<p>Compare with ONE request: z = 15/60 = 0.25, P(X &gt; 215) = 1 − 0.5987 = 0.4013. With n = 144: SE = 5, z = 3, P = 1 − 0.99865 ≈ 0.0013. In words: a single request slower than 215 ms is routine (40%), but the <em>average</em> of 36 requests exceeding 215 ms is rare (about 6.7%), and with 144 requests it essentially does not happen if the system is healthy — which is why averages make good alert signals.</p>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()
mu, sigma, n, a = 200, 60, 36, 215
se = sigma / math.sqrt(n)
z = (a - mu) / se
print("Bước 1: SE = sigma/sqrt(n) =", round(se, 4))
print("Bước 2: z = (a - mu)/SE =", round(z, 4))
print("Bước 3: P(X̄ &gt; 215) = 1 - Φ(z) =", round(1 - Z.cdf(z), 4))
z1 = (a - mu) / sigma
print("So sánh: một request đơn lẻ z =", round(z1, 4), " P(X &gt; 215) =", round(1 - Z.cdf(z1), 4))
n2 = 144
se2 = sigma / math.sqrt(n2)
print("Nếu n = 144: SE =", round(se2, 4), " z =", round((a - mu) / se2, 4), " P(X̄ &gt; 215) =", round(1 - Z.cdf((a - mu) / se2), 4))</code></pre>
<div class="out">Bước 1: SE = sigma/sqrt(n) = 10.0
Bước 2: z = (a - mu)/SE = 1.5
Bước 3: P(X̄ &gt; 215) = 1 - Φ(z) = 0.0668
So sánh: một request đơn lẻ z = 0.25  P(X &gt; 215) = 0.4013
Nếu n = 144: SE = 5.0  z = 3.0  P(X̄ &gt; 215) = 0.0013</div>
<p><strong>Example 2 (intermediate): a population that is NOT normal, n = 100.</strong> Waiting time at a dorm canteen is exponential with mean 10 minutes (made-up), so σ = 10 (for an exponential, the standard deviation equals the mean; see <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-9-phan-phoi-mu">lesson 4.9</a>). A sample of n = 100 waits is taken. Find P(X̄ &gt; 12) with the CLT, then compare with the exact answer.</p>
<p>Recognise the type: skewed population (exponential) but n = 100 ≥ 30 ⇒ use the CLT.</p>
<ol>
<li>SE = 10/√100 = 1.</li>
<li>z = (12 − 10)/1 = 2.</li>
<li>P = 1 − Φ(2) = 1 − 0.9772 = <strong>0.0228</strong> (the exam answer).</li>
</ol>
<p>The <em>exact</em> answer: a sum of 100 independent exponentials is a Gamma distribution, and its tail probability reduces to a Poisson probability (see the program). It gives 0.0279, so the CLT slightly underestimates the right tail (the population is right-skewed, consistent with the skewness table in section 3). The 0.005 gap is small; on the exam you still choose 0.0228.</p>
<pre><code class="language-python">import math
import random
from statistics import NormalDist

Z = NormalDist()
mean_wait = 10.0
sigma = 10.0
n = 100
a = 12.0
se = sigma / math.sqrt(n)
z = (a - mean_wait) / se
print("Tổng thể mũ: mu = sigma = 10 phút, n = 100, tính P(X̄ &gt; 12)")
print("SE =", se, " z =", z, " P theo CLT =", round(1 - Z.cdf(z), 4))

rate = 1 / mean_wait
t = n * a
m = rate * t
p_exact = 0.0
for k in range(n):
    p_exact += math.exp(-m + k * math.log(m) - math.lgamma(k + 1))
print("Đáp số CHÍNH XÁC (tổng 100 biến mũ là Gamma, quy về Poisson):", round(p_exact, 4))

random.seed(12)
M = 40000
dem = 0
for _ in range(M):
    xb = sum(random.expovariate(rate) for _ in range(n)) / n
    if xb &gt; a:
        dem += 1
print("Mô phỏng", M, "mẫu: tỉ lệ x̄ &gt; 12 =", round(dem / M, 4))</code></pre>
<div class="out">Tổng thể mũ: mu = sigma = 10 phút, n = 100, tính P(X̄ &gt; 12)
SE = 1.0  z = 2.0  P theo CLT = 0.0228
Đáp số CHÍNH XÁC (tổng 100 biến mũ là Gamma, quy về Poisson): 0.0279
Mô phỏng 40000 mẫu: tỉ lệ x̄ &gt; 12 = 0.0292</div>
<p><strong>Example 3 (advanced): difference of two sample means.</strong> First the formula.</p>
<div class="formula"><span class="lbl">Distribution of the difference of two sample means (two INDEPENDENT samples)</span>X̄<sub>1</sub> − X̄<sub>2</sub> ≈ N( μ<sub>1</sub> − μ<sub>2</sub> , σ<sub>1</sub>² / n<sub>1</sub> + σ<sub>2</sub>² / n<sub>2</sub> )<br>Z = [ (X̄<sub>1</sub> − X̄<sub>2</sub>) − (μ<sub>1</sub> − μ<sub>2</sub>) ] / √( σ<sub>1</sub>² / n<sub>1</sub> + σ<sub>2</sub>² / n<sub>2</sub> )</div>
<div class="kv-grid">
<div class="kv"><span class="k">μ<sub>1</sub> − μ<sub>2</sub></span><span class="v">the expectation of the difference = the difference of the expectations.</span></div>
<div class="kv"><span class="k">σ<sub>1</sub>²/n<sub>1</sub> + σ<sub>2</sub>²/n<sub>2</sub></span><span class="v">the variance of the difference: the two variances of the means are ADDED even though the operation is a SUBTRACTION.</span></div>
<div class="kv"><span class="k">Conditions</span><span class="v">independent samples; each population normal or each n<sub>i</sub> ≥ 30.</span></div>
</div>
<p><strong>Why variances add (intuition).</strong> Each sample mean carries its own random error. Taking the difference stacks two independent sources of noise, so the difference <em>wobbles more</em> than either mean; the noise does not cancel. In formulas: V(A − B) = V(A) + (−1)²V(B) = V(A) + V(B) for independent A, B. Like two scales that are each slightly off: the difference of their readings is worse than either reading. It is the variances that add, not the standard deviations: never add the two SEs.</p>
<p>Problem: the response time of a Node.js backend has μ<sub>1</sub> = 125 ms, σ<sub>1</sub> = 24 ms; that of a Spring Boot backend has μ<sub>2</sub> = 110 ms, σ<sub>2</sub> = 18 ms (made-up, two independent sets of requests). You measure n<sub>1</sub> = 36 and n<sub>2</sub> = 36 requests. Find P(X̄<sub>1</sub> − X̄<sub>2</sub> &gt; 20).</p>
<p>Recognise the type: "difference between the sample means", independent samples ⇒ the difference formula.</p>
<ol>
<li>E(X̄<sub>1</sub> − X̄<sub>2</sub>) = 125 − 110 = 15.</li>
<li>V = 24²/36 + 18²/36 = 576/36 + 324/36 = 16 + 9 = 25.</li>
<li>SD = √25 = 5.</li>
<li>z = (20 − 15)/5 = 1.</li>
<li>P = 1 − Φ(1) = 1 − 0.8413 = <strong>0.1587</strong>.</li>
</ol>
<p>Conclusion: even though the true means differ by only 15 ms, there is about a 15.9% chance that the samples show Node.js slower than Spring Boot by 20 ms or more — purely by luck. Two common WRONG routes: subtracting variances (16 − 9 = 7, SD = 2.6458) or adding the two SEs (4 + 3 = 7, z = 0.7143, P = 0.2375).</p>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()
mu1, s1, n1 = 125, 24, 36
mu2, s2, n2 = 110, 18, 36
mean_d = mu1 - mu2
var_d = s1 ** 2 / n1 + s2 ** 2 / n2
sd_d = math.sqrt(var_d)
print("Bước 1: E(X̄1 - X̄2) =", mean_d)
print("Bước 2: V(X̄1 - X̄2) = s1^2/n1 + s2^2/n2 =", s1 ** 2 / n1, "+", s2 ** 2 / n2, "=", var_d)
print("Bước 3: SD =", round(sd_d, 4))
z = (20 - mean_d) / sd_d
print("Bước 4: z = (20 - 15)/SD =", round(z, 4))
print("Bước 5: P(X̄1 - X̄2 &gt; 20) =", round(1 - Z.cdf(z), 4))
print("Sai nếu TRỪ phương sai: V =", s1 ** 2 / n1 - s2 ** 2 / n2, "-&gt; SD =", round(math.sqrt(s1 ** 2 / n1 - s2 ** 2 / n2), 4))
print("Sai nếu cộng SE: SD =", round(s1 / math.sqrt(n1) + s2 / math.sqrt(n2), 4), " P =", round(1 - Z.cdf(5 / (s1 / math.sqrt(n1) + s2 / math.sqrt(n2))), 4))</code></pre>
<div class="out">Bước 1: E(X̄1 - X̄2) = 15
Bước 2: V(X̄1 - X̄2) = s1^2/n1 + s2^2/n2 = 16.0 + 9.0 = 25.0
Bước 3: SD = 5.0
Bước 4: z = (20 - 15)/SD = 1.0
Bước 5: P(X̄1 - X̄2 &gt; 20) = 0.1587
Sai nếu TRỪ phương sai: V = 7.0 -&gt; SD = 2.6458
Sai nếu cộng SE: SD = 7.0  P = 0.2375</div>
<p><strong>Example 4 (FE level): an interval, a reverse value and a sample size.</strong> Page load time is normally distributed with μ = 2.4 s and σ = 0.9 s (made-up). Take n = 36 loads. (a) Find P(2.1 &lt; X̄ &lt; 2.7). (b) Find c such that 5% of sample means exceed c ("above what value do 5% of the sample means fall"). (c) Compare with a single load falling in the same interval (2.1; 2.7).</p>
<p>Recognise the type: (a) sample mean, two-sided ⇒ Φ(z<sub>2</sub>) − Φ(z<sub>1</sub>); (b) reverse problem, 5% in the right tail ⇒ z<sub>0.05</sub> = 1.645 in Montgomery's notation.</p>
<ol>
<li>SE = 0.9/√36 = 0.9/6 = 0.15.</li>
<li>(a) z<sub>1</sub> = (2.1 − 2.4)/0.15 = −2, z<sub>2</sub> = (2.7 − 2.4)/0.15 = 2. P = Φ(2) − Φ(−2) = 0.9772 − 0.0228 = <strong>0.9544</strong>.</li>
<li>(b) c = μ + z<sub>0.05</sub> · SE = 2.4 + 1.645 × 0.15 = 2.4 + 0.24675 ≈ <strong>2.647</strong> s.</li>
<li>(c) One load: z = ±(0.3/0.9) = ±0.3333, P = 2Φ(0.3333) − 1 ≈ <strong>0.2611</strong>.</li>
</ol>
<p>Difference due to table rounding: Python prints 0.9545 for (a) because it uses the exact Φ(2) = 0.97725; the 4-digit table gives 0.9544 — the exam will have the answer closest to the table value. Conclusion: 95% of averages of 36 loads fall within ±0.3 s of μ, but only 26% of single loads fall in that interval: averages are far steadier than single measurements. The last line of the program precomputes the sample size n = (1.96 × 0.9/0.1)² = 311.17 for P(|X̄ − μ| &lt; 0.1) = 0.95, rounded <em>up</em> to 312 — a topic for Chapter 7.</p>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()
mu, sigma, n = 2.4, 0.9, 36
se = sigma / math.sqrt(n)
print("SE =", se)
za = (2.1 - mu) / se
zb = (2.7 - mu) / se
print("z1 =", round(za, 4), " z2 =", round(zb, 4))
print("P(2.1 &lt; X̄ &lt; 2.7) = Φ(z2) - Φ(z1) =", round(Z.cdf(zb) - Z.cdf(za), 4))
z05 = Z.inv_cdf(0.95)
print("z_0.05 =", round(z05, 4), " (bảng: 1.645)")
print("c sao cho P(X̄ &gt; c) = 0.05: c = mu + 1.645*SE =", round(mu + 1.645 * se, 3))
print("Một request đơn lẻ trong khoảng 2.1 đến 2.7:", round(Z.cdf((2.7 - mu) / sigma) - Z.cdf((2.1 - mu) / sigma), 4))
n_can = math.ceil((1.96 * sigma / 0.1) ** 2)
print("Muốn P(|X̄ - mu| &lt; 0.1) = 0.95 cần n &gt;=", (1.96 * sigma / 0.1) ** 2, "-&gt; làm tròn lên", n_can)</code></pre>
<div class="out">SE = 0.15
z1 = -2.0  z2 = 2.0
P(2.1 &lt; X̄ &lt; 2.7) = Φ(z2) - Φ(z1) = 0.9545
z_0.05 = 1.6449  (bảng: 1.645)
c sao cho P(X̄ &gt; c) = 0.05: c = mu + 1.645*SE = 2.647
Một request đơn lẻ trong khoảng 2.1 đến 2.7: 0.2611
Muốn P(|X̄ - mu| &lt; 0.1) = 0.95 cần n &gt;= 311.1696 -&gt; làm tròn lên 312</div>

<h3>5. The trap of using σ instead of σ/√n (and its sibling traps)</h3>
<p>This is error number one on this topic, because the question hands you σ and your hand is used to "dividing by σ". The program below solves the same problem (μ = 100, σ = 15, n = 25, a = 106) four ways so you can see how far each mistake lands.</p>
<pre><code class="language-python">import math
import random
from statistics import NormalDist

Z = NormalDist()
mu, sigma, n, a = 100, 15, 25, 106
print("mu = 100, sigma = 15, n = 25, tính P(X̄ &gt; 106)")
cach = [
    ("ĐÚNG: SE = sigma/√n = 3", sigma / math.sqrt(n)),
    ("SAI 1: dùng sigma = 15", sigma),
    ("SAI 2: dùng sigma²/n = 9", sigma ** 2 / n),
    ("SAI 3: dùng sigma/n = 0.6", sigma / n),
]
for ten, s in cach:
    z = (a - mu) / s
    print(f"{ten:28s} z = {z:7.4f}  P = {1 - Z.cdf(z):.4f}")

random.seed(99)
M = 40000
dem = 0
for _ in range(M):
    xb = sum(random.gauss(mu, sigma) for _ in range(n)) / n
    if xb &gt; a:
        dem += 1
print("Mô phỏng", M, "mẫu n = 25: tỉ lệ x̄ &gt; 106 =", round(dem / M, 4))</code></pre>
<div class="out">mu = 100, sigma = 15, n = 25, tính P(X̄ &gt; 106)
ĐÚNG: SE = sigma/√n = 3      z =  2.0000  P = 0.0228
SAI 1: dùng sigma = 15       z =  0.4000  P = 0.3446
SAI 2: dùng sigma²/n = 9     z =  0.6667  P = 0.2525
SAI 3: dùng sigma/n = 0.6    z = 10.0000  P = 0.0000
Mô phỏng 40000 mẫu n = 25: tỉ lệ x̄ &gt; 106 = 0.0232</div>
<p>The correct way gives z = 2.0, probability 0.0228 (simulation: 0.0232, in agreement). Using σ gives 0.3446: fifteen times the true answer. Forgetting the square root (σ²/n = 9) gives 0.2525. Dividing by σ/n gives z = 10, probability near 0. Each mistake supplies a distractor option on the exam — and why the distractors tempt: every one is a "plausible" computation with numbers that appear in the question.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — using σ instead of σ/√n when the question is about the sample MEAN.</strong> How to avoid it: read the subject of the question. "X̄", "sample mean", "average of n" ⇒ write SE = σ/√n on paper BEFORE touching z. Self-check: SE must be smaller than σ; if the denominator of your z equals σ, stop.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — confusing a "sum" with a "mean".</strong> For a sum T = X<sub>1</sub> + … + X<sub>n</sub>, E(T) = nμ and V(T) = nσ² (standard deviation σ√n, not σ/√n). A typical question: "the sum of 36 dice rolls exceeds 135": converting to the mean 135/36 = 3.75 gives the same probability — the program below confirms it.</p></div>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()
mu, sigma, n = 3.5, math.sqrt(35 / 12), 36
print("36 lần tung xúc xắc, tổng T = X1 + ... + X36")
print("E(T) = n*mu =", n * mu, "  V(T) = n*sigma² =", round(n * sigma ** 2, 4), "  SD(T) =", round(math.sqrt(n) * sigma, 4))
print("P(T &gt; 135) theo CLT (tổng ~ N(126, 105)) =", round(1 - Z.cdf((135 - n * mu) / (math.sqrt(n) * sigma)), 4))
print("Cùng việc theo trung bình: P(X̄ &gt; 135/36) =", round(1 - Z.cdf((135 / n - mu) / (sigma / math.sqrt(n))), 4))</code></pre>
<div class="out">36 lần tung xúc xắc, tổng T = X1 + ... + X36
E(T) = n*mu = 126.0   V(T) = n*sigma² = 105.0   SD(T) = 10.247
P(T &gt; 135) theo CLT (tổng ~ N(126, 105)) = 0.1899
Cùng việc theo trung bình: P(X̄ &gt; 135/36) = 0.1899</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — adding/subtracting wrongly for a difference of means.</strong> Variances ADD (σ<sub>1</sub>²/n<sub>1</sub> + σ<sub>2</sub>²/n<sub>2</sub>) and only then take the square root. Do not subtract variances, do not add the two SEs, do not use σ<sub>1</sub> + σ<sub>2</sub>.</p></div>

<h3>🐍 Check it with Python</h3>
<p>A final combined program: write a function for P(X̄ &gt; a) by the CLT, then compare it with simulation on three populations (normal, uniform, exponential) at sample sizes n = 2, 4, 16, 36. Each row sets a = μ + 1.5 · σ/√n so the CLT always gives 0.0668 — any difference in the simulation column is exactly the "approximation error". Save it as <code>13-tong-hop.py</code> and run <code>python3 13-tong-hop.py</code> (Mac) or <code>py 13-tong-hop.py</code> (Windows).</p>
<pre><code class="language-python">import math
import random
from statistics import NormalDist

Z = NormalDist()

def clt_greater(mu, sigma, n, a):
    se = sigma / math.sqrt(n)
    return 1 - Z.cdf((a - mu) / se)

random.seed(2026)
M = 20000
populations = [
    ("Chuẩn(50, 10)", lambda: random.gauss(50, 10), 50, 10),
    ("Đều(0, 100)", lambda: random.uniform(0, 100), 50, 100 / math.sqrt(12)),
    ("Mũ trung bình 50", lambda: random.expovariate(1 / 50), 50, 50),
]
print("Với mỗi tổng thể và n: a = mu + 1.5*sigma/√n nên CLT luôn cho P = 0.0668")
print("tổng thể            |   n | CLT    | mô phỏng")
for ten, draw, mu, sigma in populations:
    for n in (2, 4, 16, 36):
        a = mu + 1.5 * sigma / math.sqrt(n)
        dem = 0
        for _ in range(M):
            xb = sum(draw() for _ in range(n)) / n
            if xb &gt; a:
                dem += 1
        print(f"{ten:19s} | {n:3d} | {clt_greater(mu, sigma, n, a):.4f} | {dem / M:.4f}")</code></pre>
<div class="out">Với mỗi tổng thể và n: a = mu + 1.5*sigma/√n nên CLT luôn cho P = 0.0668
tổng thể            |   n | CLT    | mô phỏng
Chuẩn(50, 10)       |   2 | 0.0668 | 0.0673
Chuẩn(50, 10)       |   4 | 0.0668 | 0.0680
Chuẩn(50, 10)       |  16 | 0.0668 | 0.0665
Chuẩn(50, 10)       |  36 | 0.0668 | 0.0694
Đều(0, 100)         |   2 | 0.0668 | 0.0755
Đều(0, 100)         |   4 | 0.0668 | 0.0707
Đều(0, 100)         |  16 | 0.0668 | 0.0663
Đều(0, 100)         |  36 | 0.0668 | 0.0662
Mũ trung bình 50    |   2 | 0.0668 | 0.0859
Mũ trung bình 50    |   4 | 0.0668 | 0.0828
Mũ trung bình 50    |  16 | 0.0668 | 0.0792
Mũ trung bình 50    |  36 | 0.0668 | 0.0737</div>
<p>Normal population: the simulation hovers around 0.0668 at every n, even n = 2 (the 0.0665–0.0694 wobble is simulation noise). Uniform population (symmetric): n = 2 is already close (0.0755), n = 16 nearly coincides. Exponential population (right-skewed): n = 2 gives 0.0859 and n = 36 still gives 0.0737 — the CLT converges more slowly but in the right direction. Lesson for the exam: use the CLT when the question gives a large n or says the population is normal; when n is small and the population is strange, the exam usually does not ask.</p>

<h3>🎯 What the exam asks</h3>
<p><strong>(a) The question types for this topic in the PT/FE</strong> (drawn from real papers, different numbers):</p>
<ul>
<li><strong>Standard error of the sample mean</strong>: given σ (or the variance σ² — take the square root!) and n, find SD of X̄. A variant solves for n when the SE is given.</li>
<li><strong>P(X̄ &lt; c) or P(X̄ &gt; c)</strong> for a normal population: standardise with σ/√n and read the table. The question often supplies a few values of P(Z &gt; z) as anchors; choose the closest option.</li>
<li><strong>Reverse problem</strong>: "above what value do 2.5% of the sample means fall" ⇒ c = μ + z<sub>0.025</sub> · σ/√n.</li>
<li><strong>Difference of two sample means</strong>: P(X̄ − Ȳ &gt; d) or "at least d more"; variances add.</li>
<li><strong>Concepts about the sampling distribution</strong>: the question lists (i) the mean of the sampling distribution is always μ, (ii) its standard deviation is always σ, (iii) its shape is always approximately normal, and asks which are true — only (i); or "with sample sizes above 40 the sampling distribution of the mean is approximately normal ___" — fill in "regardless of the shape of the population". The cut-off 30 or 40 varies with the paper; the phrase "regardless of the shape" is the real point.</li>
</ul>
<p><strong>(b) Six multiple-choice questions in the style of the real exam</strong> (answers checked by <code>09-de.py</code>):</p>
<p><strong>Question 1.</strong> A population has mean 40 and variance σ² = 144. For a random sample of size n = 16, what is the standard deviation of the sample mean?</p>
<ul><li>A. 12</li><li>B. 3</li><li>C. 9</li><li>D. 0.75</li></ul>
<p><strong>Answer: B.</strong> SD = σ/√n = √144/√16 = 12/4 = 3. A is σ (forgot to divide by √n). C = σ²/n = 144/16 = 9 (forgot the square root — the most tempting, because the question gives the <em>variance</em>). D = σ/n.</p>
<p><strong>Question 2.</strong> Scores are normally distributed with mean 75 and standard deviation 12. A random sample of 36 scores is taken. What is the probability that the sample mean is less than 73?</p>
<ul><li>A. 0.8413</li><li>B. 0.4338</li><li>C. 0.1587</li><li>D. 0.3085</li></ul>
<p><strong>Answer: C.</strong> SE = 12/6 = 2, z = (73 − 75)/2 = −1, P = Φ(−1) = 0.1587. A is P(X̄ &gt; 73), the wrong direction. B uses σ = 12: z = −0.17 (the σ trap). D uses σ²/n = 4: z = −0.5.</p>
<p><strong>Question 3.</strong> A normal population has mean 50 and standard deviation 8. A sample of n = 16 is taken. Above what value do 5% of the sample means fall? (z<sub>0.05</sub> = 1.645, z<sub>0.025</sub> = 1.96)</p>
<ul><li>A. 63.16</li><li>B. 53.29</li><li>C. 53.92</li><li>D. 46.71</li></ul>
<p><strong>Answer: B.</strong> c = 50 + 1.645 × (8/4) = 50 + 3.29 = 53.29. A = 50 + 1.645 × 8 (used σ). C used 1.96 (mistook "5% in the right tail" for 5% split over two tails). D = 50 − 3.29 (wrong side).</p>
<p><strong>Question 4.</strong> Let X̄ be the mean of a random sample of n = 25 from a population with mean μ and variance 50, and Ȳ the mean of an independent random sample of 16 from a population with the same mean μ and variance 32. Find P(X̄ − Ȳ &gt; 3).</p>
<ul><li>A. 0.9332</li><li>B. 0.2266</li><li>C. 0.1444</li><li>D. 0.0668</li></ul>
<p><strong>Answer: D.</strong> V = 50/25 + 32/16 = 2 + 2 = 4, SD = 2, z = 3/2 = 1.5, P = 1 − 0.9332 = 0.0668. A is P(X̄ − Ȳ &lt; 3). B treated V = 4 as the standard deviation (z = 0.75). C added the two SEs (√2 + √2 = 2.8284, z = 1.06).</p>
<p><strong>Question 5.</strong> A population has variance 36. How large must the random sample be if we want the standard error of the sample mean to be 1.5?</p>
<ul><li>A. 4</li><li>B. 24</li><li>C. 16</li><li>D. 576</li></ul>
<p><strong>Answer: C.</strong> SE = σ/√n ⇒ n = (σ/SE)² = (6/1.5)² = 16. A forgot to square (6/1.5). B = 36/1.5. D = (36/1.5)², using σ² in place of σ.</p>
<p><strong>Question 6.</strong> A population is strongly skewed to the right with mean 10 and standard deviation 4. A random sample of n = 50 is taken. Which statement is correct about X̄?</p>
<ul>
<li>A. Its distribution is skewed to the right like the population, with mean 10 and standard deviation 4.</li>
<li>B. It is approximately normal with mean 10 and standard deviation 4/√50 ≈ 0.57.</li>
<li>C. It is exactly normal with mean 10 and standard deviation 0.57.</li>
<li>D. It is approximately normal with mean 10 and standard deviation 4.</li>
</ul>
<p><strong>Answer: B.</strong> n = 50 ≥ 30, so the CLT gives an approximate normal; SD = 4/√50 = 0.5657. A confuses the CLT with the raw data. C is wrong on the word "exactly" (true only for a normal population). D has the right shape but forgot σ/√n — the most tempting.</p>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()
def p(x):
    return round(x, 4)

print("Câu 1: SD(x̄) với sigma² = 144, n = 16")
print("  đúng sqrt(144)/sqrt(16) =", math.sqrt(144) / math.sqrt(16), "| quên căn 144/16 =", 144 / 16, "| dùng sigma =", 12, "| sigma/n =", 12 / 16)

mu, sigma, n = 75, 12, 36
se = sigma / math.sqrt(n)
print("Câu 2: mu = 75, sigma = 12, n = 36, P(x̄ &lt; 73)")
print("  đúng SE =", se, " P =", p(Z.cdf((73 - mu) / se)))
print("  bù (nhầm chiều) =", p(1 - Z.cdf((73 - mu) / se)))
print("  dùng sigma: P =", p(Z.cdf((73 - mu) / sigma)))
print("  dùng sigma²/n = 4: P =", p(Z.cdf((73 - mu) / (sigma ** 2 / n))))

mu, sigma, n = 50, 8, 16
se = sigma / math.sqrt(n)
print("Câu 3: mu = 50, sigma = 8, n = 16, 5% trung bình mẫu vượt giá trị c")
print("  đúng c = mu + 1.645*SE =", round(mu + 1.645 * se, 2), " (SE =", se, ")")
print("  dùng sigma: c =", round(mu + 1.645 * sigma, 2))
print("  dùng 1.96: c =", round(mu + 1.96 * se, 2))
print("  nhầm dấu: c =", round(mu - 1.645 * se, 2))

v1, n1, v2, n2 = 50, 25, 32, 16
var = v1 / n1 + v2 / n2
sd = math.sqrt(var)
print("Câu 4: P(x̄ - ȳ &gt; 3), cùng mu, V1 = 50 (n=25), V2 = 32 (n=16)")
print("  đúng V =", var, " SD =", sd, " z =", 3 / sd, " P =", p(1 - Z.cdf(3 / sd)))
print("  bù =", p(Z.cdf(3 / sd)))
print("  nhầm V là SD: z =", 3 / var, " P =", p(1 - Z.cdf(3 / var)))
s2 = math.sqrt(v1 / n1) + math.sqrt(v2 / n2)
print("  cộng hai SE =", round(s2, 4), " P =", p(1 - Z.cdf(3 / s2)))

print("Câu 5: sigma² = 36, SE = 1.5, cần n")
print("  đúng (6/1.5)² =", (6 / 1.5) ** 2, "| không bình phương =", 6 / 1.5, "| 36/1.5 =", 36 / 1.5, "| (36/1.5)² =", (36 / 1.5) ** 2)

print("Câu 6: tổng thể lệch phải mu = 10, sigma = 4, n = 50")
print("  E(x̄) =", 10, " SD(x̄) = 4/√50 =", round(4 / math.sqrt(50), 4))</code></pre>
<div class="out">Câu 1: SD(x̄) với sigma² = 144, n = 16
  đúng sqrt(144)/sqrt(16) = 3.0 | quên căn 144/16 = 9.0 | dùng sigma = 12 | sigma/n = 0.75
Câu 2: mu = 75, sigma = 12, n = 36, P(x̄ &lt; 73)
  đúng SE = 2.0  P = 0.1587
  bù (nhầm chiều) = 0.8413
  dùng sigma: P = 0.4338
  dùng sigma²/n = 4: P = 0.3085
Câu 3: mu = 50, sigma = 8, n = 16, 5% trung bình mẫu vượt giá trị c
  đúng c = mu + 1.645*SE = 53.29  (SE = 2.0 )
  dùng sigma: c = 63.16
  dùng 1.96: c = 53.92
  nhầm dấu: c = 46.71
Câu 4: P(x̄ - ȳ &gt; 3), cùng mu, V1 = 50 (n=25), V2 = 32 (n=16)
  đúng V = 4.0  SD = 2.0  z = 1.5  P = 0.0668
  bù = 0.9332
  nhầm V là SD: z = 0.75  P = 0.2266
  cộng hai SE = 2.8284  P = 0.1444
Câu 5: sigma² = 36, SE = 1.5, cần n
  đúng (6/1.5)² = 16.0 | không bình phương = 4.0 | 36/1.5 = 24.0 | (36/1.5)² = 576.0
Câu 6: tổng thể lệch phải mu = 10, sigma = 4, n = 50
  E(x̄) = 10  SD(x̄) = 4/√50 = 0.5657</div>
<p><strong>(c) Quick tips and self-checks.</strong> (1) Every "sample mean" phrase ⇒ write SE = σ/√n at once. (2) Estimate the size: if a lies above μ, then P(X̄ &gt; a) &lt; 0.5, and it is smaller than the P(X &gt; a) of a single observation. (3) z above 3 ⇒ probability near 0. (4) The answer must lie in [0, 1]; variances are non-negative; SE &lt; σ when n &gt; 1. (5) If the question gives a variance ⇒ take the square root first. (6) If two options add up to 1 (0.1587 and 0.8413), choose the correct side by asking "is a above or below μ?".</p>
<p><strong>(d) Common mistakes:</strong> σ instead of σ/√n; forgetting the square root of a variance; wrong tail (right vs left); subtracting variances in a difference; treating "n ≥ 30" as making the data normal; turning "regardless of shape" into "only if the population is normal" (that statement is only needed for small n).</p>

<h3>On the job: how it is used</h3>
<p>Example: monitoring API latency (made-up numbers). Per-request latency is right-skewed with mean 180 ms and σ ≈ 118 ms. Single requests jump around, so the alert dashboard works on the <em>per-minute average</em> of n = 64 requests. To get about a 1% false-alarm rate, set the threshold c = μ + 2.326 · σ/√n. The program below simulates how many false alarms really happen.</p>
<pre><code class="language-python">import math
import random
from statistics import NormalDist

Z = NormalDist()
s = 0.6
m = math.log(180) - s ** 2 / 2
mean = math.exp(m + s ** 2 / 2)
sigma = math.sqrt((math.exp(s ** 2) - 1) * math.exp(2 * m + s ** 2))
n = 64
print("Độ trễ API lệch phải (số giả định): mu =", round(mean, 2), "ms, sigma =", round(sigma, 2), "ms")
se = sigma / math.sqrt(n)
c = mean + Z.inv_cdf(0.99) * se
print("Cảnh báo khi trung bình", n, "request &gt; c. SE =", round(se, 3), " c = mu + 2.326*SE =", round(c, 2), "ms")
random.seed(31)
M = 20000
dem = 0
for _ in range(M):
    xb = sum(random.lognormvariate(m, s) for _ in range(n)) / n
    if xb &gt; c:
        dem += 1
print("Mong muốn báo động giả 1%. Mô phỏng", M, "phút: thực tế", round(dem / M * 100, 2), "%")
n2 = 256
se2 = sigma / math.sqrt(n2)
c2 = mean + Z.inv_cdf(0.99) * se2
dem = 0
for _ in range(M):
    xb = sum(random.lognormvariate(m, s) for _ in range(n2)) / n2
    if xb &gt; c2:
        dem += 1
print("Với n =", n2, ": c =", round(c2, 2), "ms, báo động giả thực tế", round(dem / M * 100, 2), "%")</code></pre>
<div class="out">Độ trễ API lệch phải (số giả định): mu = 180.0 ms, sigma = 118.49 ms
Cảnh báo khi trung bình 64 request &gt; c. SE = 14.811  c = mu + 2.326*SE = 214.46 ms
Mong muốn báo động giả 1%. Mô phỏng 20000 phút: thực tế 1.46 %
Với n = 256 : c = 197.23 ms, báo động giả thực tế 1.19 %</div>
<p>The threshold c = 214.46 ms gives a real false-alarm rate of 1.46% (above the 1% you wanted, because latency is right-skewed); with n = 256 the threshold is 197.23 ms and the rate 1.19% — closer to 1%, as the rule "larger n makes the CLT more accurate" predicts. Real tools: Excel (<code>AVERAGE</code>, <code>STDEV.S</code>, <code>NORM.S.DIST</code>), SQL (<code>AVG</code>, <code>STDDEV_SAMP</code> grouped by minute), Python <code>statistics</code>. Note: the CLT protects the <em>mean</em>; p95 or the median has no simple σ/√n formula and needs the bootstrap — see <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-3-bootstrap">lesson 4.3 of the Statistics &amp; Data Science course</a>. This CLT groundwork also appears in <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-2-clt">lesson 4.2 of the same course</a>.</p>
<div class="note-ct">The same logic powers A/B tests: comparing page A with page B means comparing X̄<sub>A</sub> − X̄<sub>B</sub>, whose distribution is exactly example 3 of section 4. During your OJT at FPT Software, when someone says "run the benchmark 30 times and average", that is SE = σ/√30 at work.</div>

<h3>The interviewer will ask</h3>
<ul>
<li><strong>"Why run a benchmark many times and average?"</strong> — Each run has noise; the mean of n runs has standard error σ/√n, which is √n times smaller. To halve the error, run four times as many.</li>
<li><strong>"Latency data are right-skewed — can you still use a normal distribution for the mean?"</strong> — Yes if n is large enough, thanks to the CLT, but with heavy skew you need n well above 30; check by simulation or bootstrap. And the CLT is about the mean, not about p95.</li>
<li><strong>"What does the CLT say?"</strong> — For a random sample with finite μ and σ², the sample mean tends to N(μ, σ²/n) as n grows, whatever the population shape; it does not say that the data become normal.</li>
</ul>

<h3>★ Advanced / beyond the textbook (not examined)</h3>
<ul>
<li><strong>When the CLT collapses: the Cauchy distribution.</strong> The Cauchy has no finite mean, so X̄ does not shrink: the mean of n Cauchy variables has <em>exactly</em> the original Cauchy distribution. The program <code>12-nang-cao-cauchy.py</code> below shows the median size of |X̄| staying around 0.9–1.0 even at n = 10000, while for a normal population it falls from 0.7606 to 0.0070.</li>
</ul>
<pre><code class="language-python">import math
import random

random.seed(8)
M = 400
print("Mỗi n: lấy", M, "trung bình mẫu, in độ lớn |x̄| ở vị trí trung vị")
print("      n | chuẩn(0,1): trung vị |x̄| | Cauchy: trung vị |x̄|")
for n in (1, 10, 100, 10000):
    a = []
    b = []
    for _ in range(M):
        a.append(abs(sum(random.gauss(0, 1) for _ in range(n)) / n))
        b.append(abs(sum(math.tan(math.pi * (random.random() - 0.5)) for _ in range(n)) / n))
    a.sort()
    b.sort()
    print(f"{n:7d} | {a[M // 2]:24.4f} | {b[M // 2]:20.4f}")</code></pre>
<div class="out">Mỗi n: lấy 400 trung bình mẫu, in độ lớn |x̄| ở vị trí trung vị
      n | chuẩn(0,1): trung vị |x̄| | Cauchy: trung vị |x̄|
      1 |                   0.7606 |               0.9250
     10 |                   0.2182 |               0.9089
    100 |                   0.0679 |               0.8994
  10000 |                   0.0070 |               1.0038</div>
<ul>
<li><strong>Speed of convergence.</strong> The gap between the true distribution of X̄ and the normal shrinks like 1/√n and is larger for more skewed populations (the Berry–Esseen theorem) — consistent with the skewness table in section 3.</li>
<li><strong>Finite populations, sampling "without replacement".</strong> The observations are not independent and V(X̄) = (σ²/n) · (N − n)/(N − 1), smaller than σ²/n; when n is tiny compared with N it can be ignored. The FE rarely requires this correction.</li>
<li><strong>To go deeper</strong>: <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-1-phan-phoi-mau">lesson 4.1 of the Statistics &amp; Data Science course</a> (sampling distributions by simulation).</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>One CI build takes on average μ = 8.0 minutes with σ = 2.4 minutes (your own numbers, roughly normal). Take n = 36 builds. <strong>On paper</strong>: compute the SE.</li>
<li>Compute P(X̄ &gt; 8.6) and P(X̄ &lt; 7.5).</li>
<li>Find c such that 2.5% of sample means exceed c (use z<sub>0.025</sub> = 1.96).</li>
<li>What n gives SE = 0.2?</li>
<li>Run <code>11-thuc-hanh.py</code> to check.</li>
</ol>
<p><strong>Done when:</strong> you have SE = 0.4; P(X̄ &gt; 8.6) = 0.0668 (z = 1.5); P(X̄ &lt; 7.5) = 0.1056 (z = −1.25); c = 8 + 1.96 × 0.4 = 8.784; n = (2.4/0.2)² = 144. The program prints exactly these numbers.</p></div>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()
mu, sigma, n = 8.0, 2.4, 36
se = sigma / math.sqrt(n)
print("Bước 1: SE =", round(se, 4))
print("Bước 2: P(x̄ &gt; 8.6): z =", round((8.6 - mu) / se, 4), " P =", round(1 - Z.cdf((8.6 - mu) / se), 4))
print("Bước 3: P(x̄ &lt; 7.5): z =", round((7.5 - mu) / se, 4), " P =", round(Z.cdf((7.5 - mu) / se), 4))
print("Bước 4: c với 2.5% trung bình vượt c: c = mu + 1.96*SE =", round(mu + 1.96 * se, 3))
print("Bước 5: SE = 0.2 cần n =", round((sigma / 0.2) ** 2))</code></pre>
<div class="out">Bước 1: SE = 0.4
Bước 2: P(x̄ &gt; 8.6): z = 1.5  P = 0.0668
Bước 3: P(x̄ &lt; 7.5): z = -1.25  P = 0.1056
Bước 4: c với 2.5% trung bình vượt c: c = mu + 1.96*SE = 8.784
Bước 5: SE = 0.2 cần n = 144</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">sampling distribution</span><span class="v">the distribution of a statistic (such as X̄) when sampling is repeated.</span></div>
<div class="kv"><span class="k">sample mean, X̄</span><span class="v">add n observations and divide by n; E(X̄) = μ, V(X̄) = σ²/n.</span></div>
<div class="kv"><span class="k">standard error</span><span class="v">the standard deviation of X̄, equal to σ/√n.</span></div>
<div class="kv"><span class="k">Central Limit Theorem, CLT</span><span class="v">the sample mean is approximately normal for large n, whatever the population shape.</span></div>
<div class="kv"><span class="k">approximately normal</span><span class="v">close to normal, improving as n grows; not exactly normal.</span></div>
<div class="kv"><span class="k">random sample</span><span class="v">n independent observations with the same distribution.</span></div>
<div class="kv"><span class="k">difference of sample means</span><span class="v">X̄<sub>1</sub> − X̄<sub>2</sub> has variance σ<sub>1</sub>²/n<sub>1</sub> + σ<sub>2</sub>²/n<sub>2</sub>.</span></div>
<div class="kv"><span class="k">skewness</span><span class="v">a measure of asymmetry; for X̄ it falls like 1/√n.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>X̄ is a random variable: E(X̄) = μ, V(X̄) = σ²/n, SD = σ/√n, for every n and every population shape (random sample).</li>
<li>Normal population ⇒ X̄ is exactly normal for every n; any population ⇒ X̄ is approximately normal for large n (rule of thumb n ≥ 30), and heavy skew needs a larger n.</li>
<li>About a sample mean: Z = (X̄ − μ)/(σ/√n); about one observation: Z = (X − μ)/σ. Error number one: σ in place of σ/√n.</li>
<li>Reverse problem: c = μ + z · σ/√n; sample size from the SE: n = (σ/SE)², and take the square root when given a variance.</li>
<li>Difference of independent sample means: mean μ<sub>1</sub> − μ<sub>2</sub>, variance σ<sub>1</sub>²/n<sub>1</sub> + σ<sub>2</sub>²/n<sub>2</sub> — the variances ADD.</li>
<li>The CLT is about means (and sums), not about the raw data becoming normal; it needs finite μ and σ².</li>
</ul>
<p>Next: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-5-lab">lesson 6.5 — chapter 6 exercises</a> and <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-6-quiz">lesson 6.6 — chapter quiz</a>. Practise past papers in the <a href="/exam?course=MAS291">MAS291 exam room</a>.</p>
<a class="link-card" href="https://en.wikipedia.org/wiki/Central_limit_theorem" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Central limit theorem (Wikipedia)</span><span class="lc-sub">The precise statement, the conditions, examples and the generalisations of the CLT.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Sampling_distribution" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Sampling distribution (Wikipedia)</span><span class="lc-sub">The sampling distribution of the sample mean and the standard error.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Python — statistics module</span><span class="lc-sub">NormalDist (cdf, inv_cdf), mean, stdev: the tools behind every program in this lesson.</span></span>
</a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-2-clt">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Statistics &amp; Data Science course — lesson 4.2</span><span class="lc-sub">The CLT and the standard error by simulation, going further than this lesson.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 6 · Bài 6.4 · Montgomery mục 7.2 — Sampling Distributions and the Central Limit Theorem (phân phối mẫu và định lý giới hạn trung tâm)</span>
<h2>Trung bình của nhiều quan sát luôn có hình chuông: X̄ ≈ N(μ, σ²/n) — vì sao, khi nào đúng, và cách tính P(X̄ &gt; a)</h2>
<p class="lead">Lấy một mẫu, tính trung bình, được một con số. Lấy mẫu khác, được con số khác. Vậy <em>bản thân trung bình mẫu là một biến ngẫu nhiên</em> — nó có phân phối riêng, và phân phối đó có hình chuông dù dữ liệu gốc xấu đến đâu. Bài này giảng vì sao (có mô phỏng xúc xắc và phân phối mũ để bạn tự thấy), khi nào được tin vào hình chuông, rồi dạy trọn bộ kỹ năng đề thi hay hỏi: tính P(X̄ &gt; a), tìm giá trị mà 5% trung bình mẫu vượt qua, tính cỡ mẫu, và phân phối của <em>hiệu hai trung bình mẫu</em>. Học xong, cái bẫy "dùng σ thay vì σ/√n" sẽ không còn lừa được bạn.</p>
<div class="callout ok"><strong>Phần này ứng với:</strong> Montgomery &amp; Runger chương 7 "Point Estimation of Parameters and Sampling Distributions" — mục <strong>7.2 Sampling Distributions and the Central Limit Theorem</strong> (định lý giới hạn trung tâm và phần "phân phối mẫu xấp xỉ của hiệu hai trung bình mẫu"; số định lý và mục con khác nhau chút giữa các bản in). FLM <strong>buổi 31–32</strong>, CLO6; trên web chương này đánh số là Chương 6. Cần nhớ từ trước: kỳ vọng E( ), phương sai V( ) ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-4-ky-vong-phuong-sai">bài 3.4</a>; chuẩn hoá z và tra bảng ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-7-chuan-di-sau">bài 4.7</a>; phân phối mũ ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-9-phan-phoi-mu">bài 4.9</a>; sai số chuẩn σ/√n ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-3-uoc-luong-diem">bài 6.3</a> (bài này dùng nó, không dạy lại từ đầu). Ôn nhanh bản tóm tắt cũ ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-clt">bài 6.1</a>. Bài tiếp theo là bài tập chương <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-5-lab">6.5</a>.</div>

<h3>0. Đọc ký hiệu và từ khoá trước khi vào bài</h3>
<p>Mỗi ký hiệu chỉ là viết tắt của một câu thường. Đọc to từng dòng một lần.</p>
<div class="kv-grid">
<div class="kv"><span class="k">X̄ (đọc "x-bar", sample mean — trung bình mẫu)</span><span class="v">cộng n quan sát rồi chia n. Chữ hoa X̄ là <em>biến ngẫu nhiên</em> (trước khi lấy mẫu); chữ thường x̄ là <em>con số cụ thể</em> sau khi đã lấy mẫu.</span></div>
<div class="kv"><span class="k">μ (đọc "mu"), σ (đọc "xích-ma")</span><span class="v">trung bình và độ lệch chuẩn của <em>tổng thể</em> — cố định, thường không biết. σ² là phương sai tổng thể.</span></div>
<div class="kv"><span class="k">n</span><span class="v">cỡ mẫu: số quan sát trong MỖI mẫu (không phải số mẫu).</span></div>
<div class="kv"><span class="k">sampling distribution (phân phối mẫu)</span><span class="v">phân phối của một thống kê (ở đây là X̄) khi ta lặp đi lặp lại việc lấy mẫu cỡ n. Nó trả lời: "X̄ thường rơi ở đâu, dao động bao nhiêu?"</span></div>
<div class="kv"><span class="k">standard error, SE (sai số chuẩn)</span><span class="v">độ lệch chuẩn của X̄ = σ/√n. Nó đo độ dao động của <em>trung bình mẫu</em>, khác với σ đo độ dao động của <em>từng quan sát</em>.</span></div>
<div class="kv"><span class="k">N(μ, σ²) (phân phối chuẩn)</span><span class="v">theo Montgomery, tham số thứ hai là <strong>phương sai</strong> σ². Nhưng hàm Python <code>NormalDist(mu, sigma)</code> nhận <strong>độ lệch chuẩn</strong>. Đề thi theo Montgomery.</span></div>
<div class="kv"><span class="k">Z, Φ(z)</span><span class="v">Z là biến chuẩn tắc N(0, 1); Φ(z) = P(Z ≤ z) là diện tích bên trái z (bảng tra).</span></div>
<div class="kv"><span class="k">≈ (xấp xỉ), → (tiến tới)</span><span class="v">"gần bằng"; "càng ngày càng giống khi n tăng".</span></div>
<div class="kv"><span class="k">Σ (đọc "xích-ma" hoa)</span><span class="v">cộng hết lại: Σx<sub>i</sub> = x<sub>1</sub> + x<sub>2</sub> + … + x<sub>n</sub>.</span></div>
</div>
<p><strong>Từ khoá tiếng Anh trong đề báo hiệu dạng bài:</strong> "<em>sample mean</em> / <em>mean of a random sample of size n</em> / <em>average of n</em>" (hỏi về trung bình mẫu ⇒ dùng σ/√n) · "<em>a randomly selected</em> item / an individual" (hỏi về MỘT quan sát ⇒ dùng σ) · "<em>standard error of the sample mean</em>" (σ/√n) · "<em>sampling distribution</em>" (đề hỏi hình dạng, trung bình, độ lệch của X̄) · "<em>approximately normal</em>" · "<em>regardless of the shape of the population</em>" (bất kể hình dạng tổng thể — dấu hiệu của CLT) · "<em>exceeds</em>, <em>more than</em>, <em>at least</em>" (đuôi phải: P(X̄ &gt; a)) · "<em>below</em>, <em>less than</em>, <em>at most</em>" (đuôi trái) · "<em>above what value do 2.5% of the sample means fall</em>" (bài ngược: tìm giá trị) · "<em>difference between the sample means</em>" (hiệu hai trung bình mẫu) · "<em>independent samples</em>" (hai mẫu độc lập ⇒ phương sai cộng được) · "<em>how large must the sample be</em>" (giải ngược n).</p>

<h3>1. Phân phối mẫu của X̄: trung bình và phương sai</h3>
<p>Hãy hình dung bạn đo thời gian phản hồi của 36 request (số giả định) trên cuongthai.com rồi tính trung bình. Hôm sau đo lại 36 request khác, trung bình lại hơi khác. Nếu lặp việc đó hàng nghìn lần và xếp các trung bình thành một biểu đồ cột (histogram), hình đó chính là <strong>phân phối mẫu của X̄</strong>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tổng thể</span><span class="lz-d">Có trung bình μ và độ lệch chuẩn σ, hình dạng bất kỳ (lệch, nhiều đỉnh…).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Lấy mẫu cỡ n</span><span class="lz-d">n quan sát độc lập X<sub>1</sub>, …, X<sub>n</sub> (random sample — mẫu ngẫu nhiên).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Tính X̄</span><span class="lz-d">X̄ = (X<sub>1</sub> + … + X<sub>n</sub>) / n: ra một con số.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Lặp thật nhiều lần</span><span class="lz-d">Xếp mọi X̄ thành histogram: đó là phân phối mẫu. Nó hẹp hơn tổng thể và có hình chuông.</span></div>
</div>
<div class="formula"><span class="lbl">Trung bình và phương sai của X̄ (đúng với MỌI n và MỌI hình dạng tổng thể)</span>E(X̄) = μ<br>V(X̄) = σ² / n<br>SE = SD(X̄) = σ / √n</div>
<div class="kv-grid">
<div class="kv"><span class="k">E(X̄) = μ</span><span class="v">trung bình của các trung bình mẫu chính là trung bình tổng thể: X̄ không chệch (đã học ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-3-uoc-luong-diem">bài 6.3</a>).</span></div>
<div class="kv"><span class="k">V(X̄) = σ²/n</span><span class="v">phương sai của trung bình mẫu bằng phương sai tổng thể chia n.</span></div>
<div class="kv"><span class="k">σ / √n</span><span class="v">độ lệch chuẩn của X̄ (sai số chuẩn). Điều kiện: các quan sát <em>độc lập</em> (mẫu ngẫu nhiên).</span></div>
</div>
<p><strong>Vì sao có dạng này (trực giác).</strong> X̄ = (X<sub>1</sub> + … + X<sub>n</sub>) / n. Kỳ vọng cộng được: E(tổng) = nμ, chia n ra μ. Với các biến <em>độc lập</em>, phương sai cũng cộng: V(tổng) = nσ². Nhưng chia cho n làm phương sai nhỏ đi n² lần (vì V(cX) = c²V(X)), nên V(X̄) = nσ² / n² = σ²/n. Hình dung đời thường: điểm trung bình của lớp 36 sinh viên ít thay đổi giữa các kỳ hơn điểm của <em>một</em> sinh viên, vì người cao điểm và người thấp điểm "bù trừ" nhau. Bù trừ càng nhiều (n lớn) thì trung bình càng ổn định.</p>
<p><strong>Luật căn bậc hai.</strong> Vì SE = σ/√n, muốn SE <em>giảm một nửa</em> phải tăng n lên <em>bốn lần</em>; muốn giảm mười lần phải tăng một trăm lần dữ liệu. Với σ = 60 ms (số giả định):</p>
<table>
<thead><tr><th>n</th><th>1</th><th>4</th><th>9</th><th>36</th><th>144</th></tr></thead>
<tbody><tr><td>SE = 60/√n (ms)</td><td>60</td><td>30</td><td>20</td><td>10</td><td>5</td></tr></tbody>
</table>
<p><strong>Trường hợp đặc biệt cần nhớ: tổng thể chuẩn.</strong> Nếu mỗi X<sub>i</sub> đã có phân phối chuẩn thì X̄ có phân phối chuẩn <em>chính xác</em> N(μ, σ²/n) với <em>mọi</em> n, kể cả n = 2 (tổng của các biến chuẩn độc lập vẫn là biến chuẩn). Khi đó không cần "n lớn" và không cần CLT.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "E(X̄) = μ và V(X̄) = σ²/n đúng với mọi n" khác với "X̄ có hình chuông với mọi n".</strong> Hai ý đầu là đại số, luôn đúng (khi mẫu ngẫu nhiên). Hình chuông là chuyện khác: chỉ đúng chính xác khi tổng thể chuẩn, còn lại chỉ <em>xấp xỉ</em> và tốt dần khi n tăng. Đề FE hỏi đúng chỗ này (xem mục 🎯).</p></div>

<h3>2. Định lý giới hạn trung tâm (Central Limit Theorem, CLT): phát biểu đúng</h3>
<p>Câu hỏi tự nhiên: nếu tổng thể <em>không</em> chuẩn (thời gian chờ phân phối mũ, tiền lương lệch phải…), hình dạng của X̄ là gì? Câu trả lời đáng kinh ngạc là CLT: hầu như cùng một hình chuông.</p>
<div class="formula"><span class="lbl">Định lý giới hạn trung tâm (Montgomery, mục 7.2)</span>X<sub>1</sub>, …, X<sub>n</sub> là mẫu ngẫu nhiên từ tổng thể bất kỳ có trung bình μ và phương sai σ² hữu hạn. Khi n lớn:<br>X̄ ≈ N(μ, σ² / n)<br>Z = (X̄ − μ) / (σ / √n) ≈ N(0, 1)</div>
<div class="kv-grid">
<div class="kv"><span class="k">"tổng thể bất kỳ"</span><span class="v">rời rạc hay liên tục, đối xứng hay lệch — chỉ cần μ và σ² hữu hạn.</span></div>
<div class="kv"><span class="k">"n lớn"</span><span class="v">quy ước của Montgomery: <strong>n ≥ 30</strong> thường đủ cho mọi hình dạng; n nhỏ hơn 30 vẫn tốt nếu tổng thể không quá khác phân phối chuẩn (gần đối xứng, một đỉnh).</span></div>
<div class="kv"><span class="k">Z = (X̄ − μ)/(σ/√n)</span><span class="v">đổi X̄ về thang chuẩn tắc: trừ trung bình của nó (μ), chia độ lệch chuẩn của nó (σ/√n).</span></div>
</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tổng thể chuẩn</span><span class="lz-v">X̄ chuẩn CHÍNH XÁC với mọi n (kể cả n = 1, 2). Không cần CLT.</span></div>
<div class="lz-layer"><span class="lz-k">Đối xứng, một đỉnh (đều, xúc xắc…)</span><span class="lz-v">n nhỏ (chừng vài đơn vị) đã khá giống chuẩn — xem chương trình 13.</span></div>
<div class="lz-layer"><span class="lz-k">Lệch vừa phải</span><span class="lz-v">n ≈ 30 trở lên là quy ước dùng được.</span></div>
<div class="lz-layer"><span class="lz-k">Lệch rất nặng / đuôi rất dài</span><span class="lz-v">cần n lớn hơn nhiều 30 (phân phối mũ ở mục 3 vẫn còn lệch ở n = 30).</span></div>
<div class="lz-layer"><span class="lz-k">μ hoặc σ² không tồn tại (vd Cauchy)</span><span class="lz-v">CLT không áp dụng (mục ★).</span></div>
</div>
<p><strong>Vì sao lại là hình chuông? (trực giác).</strong> Tổng của nhiều thành phần nhỏ, độc lập đều "bù trừ" nhau. Lấy hai con xúc xắc: trung bình bằng 1.0 chỉ có <em>một</em> cách (1, 1) trong 36 cách, xác suất 1/36 ≈ 2.8%; còn trung bình 3.5 (tổng 7) có <em>sáu</em> cách, xác suất 6/36 ≈ 16.7%. Giá trị ở giữa luôn có nhiều cách xảy ra hơn giá trị ở rìa, và n càng lớn thì khoảng cách "nhiều cách hơn" càng rõ — đó là hình chuông. Đây cũng chính là lý do xấp xỉ chuẩn cho nhị thức (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-8-xap-xi-chuan-di-sau">bài 4.8</a>) hoạt động: nhị thức là <em>tổng</em> của n biến 0/1, nên CLT áp dụng cho nó. Abraham de Moivre đã xấp xỉ nhị thức bằng đường cong chuẩn từ năm 1733 — chính là ca đặc biệt đầu tiên của CLT.</p>
<p><strong>CLT nói gì và KHÔNG nói gì.</strong></p>
<ul>
<li>CLT nói về phân phối của <strong>trung bình mẫu</strong> (hoặc tổng), không phải của từng quan sát. Dữ liệu gốc vẫn lệch như cũ; chỉ có các <em>trung bình</em> mới thành chuông.</li>
<li>"Chuẩn" là xấp xỉ, tốt dần khi n tăng; ở n hữu hạn luôn còn sai lệch nhỏ.</li>
<li>n ≥ 30 là <em>quy ước thực hành</em> chứ không phải định lý. Mô phỏng ở mục 3 cho thấy tổng thể lệch nặng ở n = 30 vẫn chưa chuẩn lắm.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "n ≥ 30 thì dữ liệu thành chuẩn".</strong> Sai. n ≥ 30 chỉ bảo đảm <em>trung bình mẫu</em> xấp xỉ chuẩn. Biểu đồ của 30 quan sát vẫn lệch y như tổng thể. Câu "the sampling distribution of the sample mean is always approximately normal" (<em>luôn</em> xấp xỉ chuẩn, không kèm điều kiện về n hay hình dạng) là câu SAI trong đề.</p></div>

<h3>3. Mô phỏng: tung xúc xắc và phân phối mũ</h3>
<p>Đừng tin lời, hãy nhìn số. Chương trình dưới đây dùng phép tính <em>chính xác</em> (không ngẫu nhiên): cộng chập phân phối của n lần tung xúc xắc rồi chuẩn hoá về z = (x̄ − μ)/SE. Cột "thật %" là phần trăm xác suất rơi vào ô z; cột "chuẩn %" là phần trăm mà đường chuông chuẩn tắc cho. Lưu thành <code>05-mo-phong-xuc-xac.py</code> rồi chạy <code>python3 05-mo-phong-xuc-xac.py</code> (Mac) hoặc <code>py 05-mo-phong-xuc-xac.py</code> (Windows).</p>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()
mu = 3.5
sigma = math.sqrt(35 / 12)

def pmf_sum(n):
    p = {0: 1.0}
    for _ in range(n):
        q = {}
        for s, pr in p.items():
            for face in range(1, 7):
                q[s + face] = q.get(s + face, 0) + pr / 6
        p = q
    return p

print("Xúc xắc: mu = 3.5, sigma =", round(sigma, 4))
print("  n | E(x̄)  | SD(x̄) thật | sigma/√n | lệch lớn nhất giữa CDF thật và CDF chuẩn")
for n in (1, 2, 5, 10, 30):
    p = pmf_sum(n)
    mean = sum(s * pr for s, pr in p.items()) / n
    var = sum((s / n - mean) ** 2 * pr for s, pr in p.items())
    se = sigma / math.sqrt(n)
    cum = 0.0
    gap = 0.0
    for s in sorted(p):
        cum += p[s]
        approx = Z.cdf(((s + 0.5) / n - mu) / se)
        gap = max(gap, abs(cum - approx))
    print(f"{n:3d} | {mean:.4f} | {math.sqrt(var):11.4f} | {se:8.4f} | {gap:.4f}")

for n in (1, 5, 30):
    p = pmf_sum(n)
    se = sigma / math.sqrt(n)
    bins = {}
    for s, pr in p.items():
        z = (s / n - mu) / se
        b = round(z * 2) / 2
        bins[b] = bins.get(b, 0) + pr
    print()
    print("Phân phối của x̄ (đã chuẩn hoá z), n =", n, "   cột: z | thật % | chuẩn %")
    k = -3.0
    while k &lt;= 3.0:
        real = bins.get(k, 0.0)
        norm = Z.cdf(k + 0.25) - Z.cdf(k - 0.25)
        print(f"{k:5.1f} | {real * 100:5.1f} | {norm * 100:5.1f} | " + "#" * round(real * 100))
        k += 0.5</code></pre>
<div class="out">Xúc xắc: mu = 3.5, sigma = 1.7078
  n | E(x̄)  | SD(x̄) thật | sigma/√n | lệch lớn nhất giữa CDF thật và CDF chuẩn
  1 | 3.5000 |      1.7078 |   1.7078 | 0.0542
  2 | 3.5000 |      1.2076 |   1.2076 | 0.0164
  5 | 3.5000 |      0.7638 |   0.7638 | 0.0054
 10 | 3.5000 |      0.5401 |   0.5401 | 0.0026
 30 | 3.5000 |      0.3118 |   0.3118 | 0.0009

Phân phối của x̄ (đã chuẩn hoá z), n = 1    cột: z | thật % | chuẩn %
 -3.0 |   0.0 |   0.2 | 
 -2.5 |   0.0 |   0.9 | 
 -2.0 |   0.0 |   2.8 | 
 -1.5 |  16.7 |   6.6 | #################
 -1.0 |  16.7 |  12.1 | #################
 -0.5 |  16.7 |  17.5 | #################
  0.0 |   0.0 |  19.7 | 
  0.5 |  16.7 |  17.5 | #################
  1.0 |  16.7 |  12.1 | #################
  1.5 |  16.7 |   6.6 | #################
  2.0 |   0.0 |   2.8 | 
  2.5 |   0.0 |   0.9 | 
  3.0 |   0.0 |   0.2 | 

Phân phối của x̄ (đã chuẩn hoá z), n = 5    cột: z | thật % | chuẩn %
 -3.0 |   0.1 |   0.2 | 
 -2.5 |   0.6 |   0.9 | #
 -2.0 |   2.5 |   2.8 | ###
 -1.5 |   6.6 |   6.6 | #######
 -1.0 |  12.3 |  12.1 | ############
 -0.5 |  17.8 |  17.5 | ##################
  0.0 |  20.1 |  19.7 | ####################
  0.5 |  17.8 |  17.5 | ##################
  1.0 |  12.3 |  12.1 | ############
  1.5 |   6.6 |   6.6 | #######
  2.0 |   2.5 |   2.8 | ###
  2.5 |   0.6 |   0.9 | #
  3.0 |   0.1 |   0.2 | 

Phân phối của x̄ (đã chuẩn hoá z), n = 30    cột: z | thật % | chuẩn %
 -3.0 |   0.3 |   0.2 | 
 -2.5 |   0.7 |   0.9 | #
 -2.0 |   2.8 |   2.8 | ###
 -1.5 |   7.1 |   6.6 | #######
 -1.0 |  10.2 |  12.1 | ##########
 -0.5 |  18.3 |  17.5 | ##################
  0.0 |  21.0 |  19.7 | #####################
  0.5 |  18.3 |  17.5 | ##################
  1.0 |  10.2 |  12.1 | ##########
  1.5 |   7.1 |   6.6 | #######
  2.0 |   2.8 |   2.8 | ###
  2.5 |   0.7 |   0.9 | #
  3.0 |   0.3 |   0.2 | </div>
<p>Đọc kết quả. Một con xúc xắc (n = 1) là phân phối <em>đều</em> trên sáu giá trị — không có chút hình chuông nào (sáu cột bằng nhau, khoảng trống ở giữa). Nhưng bảng đầu cho thấy: độ lệch chuẩn thật của X̄ luôn đúng bằng σ/√n (1.7078, 1.2076, 0.7638, 0.5401, 0.3118), và "độ lệch lớn nhất giữa CDF thật và CDF chuẩn" giảm từ 0.0542 (n = 1) còn 0.0054 (n = 5) và 0.0009 (n = 30). Với n = 5, các cột "thật" và "chuẩn" lệch nhau dưới nửa điểm phần trăm; với n = 30 hình chuông đã rõ. Giờ thử tổng thể <em>lệch nặng</em>: phân phối mũ với μ = σ = 1.</p>
<pre><code class="language-python">import math
import random

random.seed(2024)
M = 20000
print("Tổng thể mũ mu = sigma = 1 (lệch phải mạnh). Mỗi n lấy", M, "mẫu.")
print("  n | TB x̄  | SD x̄  | 1/√n  | độ lệch | % z &lt; -1.96 | % z &gt; 1.96")
chart = {}
for n in (1, 5, 30, 100):
    xs = [sum(random.expovariate(1.0) for _ in range(n)) / n for _ in range(M)]
    m = sum(xs) / M
    sd = math.sqrt(sum((v - m) ** 2 for v in xs) / (M - 1))
    skew = sum(((v - m) / sd) ** 3 for v in xs) / M
    zs = [(v - 1.0) * math.sqrt(n) for v in xs]
    lo = sum(1 for z in zs if z &lt; -1.96) / M * 100
    hi = sum(1 for z in zs if z &gt; 1.96) / M * 100
    print(f"{n:3d} | {m:.4f} | {sd:.4f} | {1 / math.sqrt(n):.4f} | {skew:7.3f} | {lo:11.2f} | {hi:9.2f}")
    chart[n] = zs
print("Chuẩn lý tưởng: độ lệch 0, mỗi đuôi 2.50%")

for n in (1, 30):
    print()
    print("Biểu đồ z = (x̄ - 1)/(1/√n), n =", n, " (mỗi # = 1% số mẫu)")
    zs = chart[n]
    k = -3.0
    while k &lt;= 3.0:
        c = sum(1 for z in zs if k - 0.25 &lt;= z &lt; k + 0.25) / M * 100
        print(f"{k:5.1f} | " + "#" * round(c))
        k += 0.5

print()
print("Tổng thể CHUẨN, n = 2 (CLT không cần, đúng chính xác):")
zs = []
for _ in range(M):
    xb = (random.gauss(0, 1) + random.gauss(0, 1)) / 2
    zs.append(xb * math.sqrt(2))
lo = sum(1 for z in zs if z &lt; -1.96) / M * 100
hi = sum(1 for z in zs if z &gt; 1.96) / M * 100
print(f"% z &lt; -1.96 = {lo:.2f}   % z &gt; 1.96 = {hi:.2f}")</code></pre>
<div class="out">Tổng thể mũ mu = sigma = 1 (lệch phải mạnh). Mỗi n lấy 20000 mẫu.
  n | TB x̄  | SD x̄  | 1/√n  | độ lệch | % z &lt; -1.96 | % z &gt; 1.96
  1 | 1.0148 | 1.0202 | 1.0000 |   2.025 |        0.00 |      5.49
  5 | 1.0022 | 0.4492 | 0.4472 |   0.921 |        0.03 |      4.42
 30 | 0.9985 | 0.1822 | 0.1826 |   0.374 |        1.46 |      3.29
100 | 0.9993 | 0.0994 | 0.1000 |   0.177 |        1.94 |      2.96
Chuẩn lý tưởng: độ lệch 0, mỗi đuôi 2.50%

Biểu đồ z = (x̄ - 1)/(1/√n), n = 1  (mỗi # = 1% số mẫu)
 -3.0 | 
 -2.5 | 
 -2.0 | 
 -1.5 | 
 -1.0 | ######################
 -0.5 | ###############################
  0.0 | ##################
  0.5 | ###########
  1.0 | #######
  1.5 | ####
  2.0 | ###
  2.5 | ##
  3.0 | #

Biểu đồ z = (x̄ - 1)/(1/√n), n = 30  (mỗi # = 1% số mẫu)
 -3.0 | 
 -2.5 | 
 -2.0 | ##
 -1.5 | #######
 -1.0 | ##############
 -0.5 | ###################
  0.0 | ####################
  0.5 | ################
  1.0 | ###########
  1.5 | ######
  2.0 | ###
  2.5 | #
  3.0 | 

Tổng thể CHUẨN, n = 2 (CLT không cần, đúng chính xác):
% z &lt; -1.96 = 2.36   % z &gt; 1.96 = 2.61</div>
<p>Ba điều rút ra từ bảng:</p>
<ol>
<li>Cột "SD x̄" luôn khớp "1/√n" (1.0202 so với 1.0000; 0.4492 so với 0.4472; 0.1822 so với 0.1826; 0.0994 so với 0.1000). Công thức σ/√n đúng với mọi hình dạng; sai khác chỉ là dao động ngẫu nhiên của mô phỏng.</li>
<li>Độ lệch (skewness) của X̄ giảm khi n tăng: 2.025 → 0.921 → 0.374 → 0.177. Lý thuyết: độ lệch của X̄ bằng độ lệch của tổng thể chia √n; phân phối mũ có độ lệch 2, nên n = 100 cho khoảng 0.2. Hình chuông "đến" từ từ chứ không bật công tắc ở n = 30.</li>
<li>Ở n = 30 các đuôi vẫn chưa cân (1.46% bên trái, 3.29% bên phải, so với 2.50% mỗi bên của chuông lý tưởng). Với n = 100 đã gần hơn (1.94% và 2.96%). Vì vậy "n ≥ 30" là quy ước chấp nhận được, không phải đảm bảo tuyệt đối; tổng thể càng lệch thì càng cần n lớn.</li>
</ol>
<p>Dòng cuối của chương trình: với tổng thể <em>chuẩn</em> và chỉ n = 2, hai đuôi là 2.36% và 2.61% (≈ 2.5%, chỉ lệch do ngẫu nhiên): không cần n lớn khi tổng thể đã chuẩn.</p>

<h3>4. Z = (X̄ − μ)/(σ/√n) và bài toán P(X̄ &gt; a)</h3>
<p>Mọi bài "tính xác suất cho trung bình mẫu" chạy cùng một quy trình, chỉ khác bước chọn σ hay σ/√n.</p>
<div class="formula"><span class="lbl">Chuẩn hoá trung bình mẫu</span>Z = (X̄ − μ) / (σ / √n)<br>P(X̄ &gt; a) = 1 − Φ( (a − μ) / (σ / √n) )<br>P(X̄ &lt; a) = Φ( (a − μ) / (σ / √n) )</div>
<div class="kv-grid">
<div class="kv"><span class="k">a</span><span class="v">mốc của <em>trung bình mẫu</em> mà đề cho (cùng đơn vị với dữ liệu).</span></div>
<div class="kv"><span class="k">σ/√n</span><span class="v">sai số chuẩn — mẫu số của Z. Đây là chỗ đề bẫy.</span></div>
<div class="kv"><span class="k">1 − Φ(z)</span><span class="v">diện tích đuôi phải (bảng Montgomery cho Φ(z) = P(Z ≤ z), nên phải lấy 1 trừ).</span></div>
</div>
<p><strong>Điều kiện áp dụng:</strong> mẫu ngẫu nhiên (độc lập); tổng thể chuẩn <em>hoặc</em> n đủ lớn (≥ 30 theo quy ước); σ đã biết. Nếu σ chưa biết phải dùng s và phân phối t — đó là chuyện của Chương 7 (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-3-ci-biet-sigma">bài 7.3</a> và bài 7.4). Vì là biến liên tục nên P(X̄ ≥ a) = P(X̄ &gt; a): dấu "=" không đổi xác suất.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đề hỏi về cái gì: MỘT quan sát, TRUNG BÌNH mẫu, hay TỔNG?</div><div class="lz-nsub">"a randomly selected …", "an individual" ⇒ một quan sát, dùng σ. "sample mean", "average of n" ⇒ trung bình mẫu. "total", "sum" ⇒ tổng.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Một quan sát: z = (x − μ) / σ</div><div class="lz-nsub">Cần tổng thể chuẩn. Đây là bài 4.7, không phải bài này.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Trung bình mẫu: z = (x̄ − μ) / (σ/√n)</div><div class="lz-nsub">Cần tổng thể chuẩn hoặc n ≥ 30. Tính SE = σ/√n TRƯỚC, rồi mới thay.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Tổng T: T ≈ N(nμ, nσ²)</div><div class="lz-nsub">Đổi sang trung bình: T &gt; t ⇔ X̄ &gt; t/n; hai cách cho cùng xác suất (chương trình 08).</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Tra bảng, rồi tự kiểm</div><div class="lz-nsub">Nếu a &gt; μ thì P(X̄ &gt; a) phải &lt; 0.5; SE phải nhỏ hơn σ (khi n &gt; 1).</div></div></div>
</div>
<p><strong>Nếu… thì sao?</strong></p>
<ul>
<li><em>Nếu n tăng gấp 4</em>: SE giảm một nửa, z tăng gấp đôi, đuôi co lại rất nhanh (ví dụ 1 bên dưới: từ 0.0668 xuống 0.0013).</li>
<li><em>Nếu a gần μ hơn</em>: z nhỏ, xác suất gần 0.5 (nửa trung bình mẫu vượt μ, nửa kém μ).</li>
<li><em>Nếu tổng thể lệch và n nhỏ</em>: công thức cho số gần đúng, không chính xác (chương trình 13).</li>
<li><em>Nếu σ chưa biết</em>: dùng s và t (Chương 7). Không điền s vào z ở bài này rồi coi là chính xác khi n nhỏ.</li>
</ul>

<h3>✍ Ví dụ tính tay</h3>
<p><strong>Ví dụ 1 (cơ bản): thời gian phản hồi API.</strong> Thời gian phản hồi một endpoint có μ = 200 ms, σ = 60 ms (số giả định), phân phối chuẩn. Đo n = 36 request. Tính P(X̄ &gt; 215).</p>
<p>Nhận diện: "sample mean … exceeds" ⇒ trung bình mẫu, đuôi phải ⇒ dùng σ/√n.</p>
<ol>
<li>SE = σ/√n = 60/√36 = 60/6 = 10.</li>
<li>z = (215 − 200)/10 = 1.5.</li>
<li>Φ(1.5) = 0.9332 ⇒ P(X̄ &gt; 215) = 1 − 0.9332 = <strong>0.0668</strong>.</li>
</ol>
<p>So sánh với MỘT request: z = 15/60 = 0.25, P(X &gt; 215) = 1 − 0.5987 = 0.4013. Nếu n = 144: SE = 5, z = 3, P = 1 − 0.99865 ≈ 0.0013. Kết luận bằng lời: một request chậm hơn 215 ms là chuyện thường (40%), nhưng <em>trung bình</em> của 36 request vượt 215 ms thì hiếm (khoảng 6.7%), và với 144 request gần như không xảy ra nếu hệ thống bình thường — đó là cơ sở để dùng trung bình làm tín hiệu cảnh báo.</p>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()
mu, sigma, n, a = 200, 60, 36, 215
se = sigma / math.sqrt(n)
z = (a - mu) / se
print("Bước 1: SE = sigma/sqrt(n) =", round(se, 4))
print("Bước 2: z = (a - mu)/SE =", round(z, 4))
print("Bước 3: P(X̄ &gt; 215) = 1 - Φ(z) =", round(1 - Z.cdf(z), 4))
z1 = (a - mu) / sigma
print("So sánh: một request đơn lẻ z =", round(z1, 4), " P(X &gt; 215) =", round(1 - Z.cdf(z1), 4))
n2 = 144
se2 = sigma / math.sqrt(n2)
print("Nếu n = 144: SE =", round(se2, 4), " z =", round((a - mu) / se2, 4), " P(X̄ &gt; 215) =", round(1 - Z.cdf((a - mu) / se2), 4))</code></pre>
<div class="out">Bước 1: SE = sigma/sqrt(n) = 10.0
Bước 2: z = (a - mu)/SE = 1.5
Bước 3: P(X̄ &gt; 215) = 1 - Φ(z) = 0.0668
So sánh: một request đơn lẻ z = 0.25  P(X &gt; 215) = 0.4013
Nếu n = 144: SE = 5.0  z = 3.0  P(X̄ &gt; 215) = 0.0013</div>
<p><strong>Ví dụ 2 (trung bình): tổng thể KHÔNG chuẩn, n = 100.</strong> Thời gian chờ ở căng-tin ký túc xá có phân phối mũ với trung bình 10 phút (số giả định), nên σ = 10 (với phân phối mũ, độ lệch chuẩn bằng trung bình; xem <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-9-phan-phoi-mu">bài 4.9</a>). Một mẫu n = 100 lượt chờ. Tính P(X̄ &gt; 12) bằng CLT, rồi so với đáp số chính xác.</p>
<p>Nhận diện: tổng thể lệch (mũ) nhưng n = 100 ≥ 30 ⇒ dùng CLT.</p>
<ol>
<li>SE = 10/√100 = 1.</li>
<li>z = (12 − 10)/1 = 2.</li>
<li>P = 1 − Φ(2) = 1 − 0.9772 = <strong>0.0228</strong> (đáp số của đề thi).</li>
</ol>
<p>Đáp số <em>chính xác</em>: tổng của 100 biến mũ độc lập là phân phối Gamma, và xác suất đuôi của nó quy về phân phối Poisson (xem chương trình). Nó cho 0.0279, nên CLT hơi đánh giá thấp đuôi phải (vì tổng thể lệch phải, nhất quán với bảng độ lệch ở mục 3). Sai khác 0.005 là nhỏ; ở bài thi bạn vẫn chọn 0.0228.</p>
<pre><code class="language-python">import math
import random
from statistics import NormalDist

Z = NormalDist()
mean_wait = 10.0
sigma = 10.0
n = 100
a = 12.0
se = sigma / math.sqrt(n)
z = (a - mean_wait) / se
print("Tổng thể mũ: mu = sigma = 10 phút, n = 100, tính P(X̄ &gt; 12)")
print("SE =", se, " z =", z, " P theo CLT =", round(1 - Z.cdf(z), 4))

rate = 1 / mean_wait
t = n * a
m = rate * t
p_exact = 0.0
for k in range(n):
    p_exact += math.exp(-m + k * math.log(m) - math.lgamma(k + 1))
print("Đáp số CHÍNH XÁC (tổng 100 biến mũ là Gamma, quy về Poisson):", round(p_exact, 4))

random.seed(12)
M = 40000
dem = 0
for _ in range(M):
    xb = sum(random.expovariate(rate) for _ in range(n)) / n
    if xb &gt; a:
        dem += 1
print("Mô phỏng", M, "mẫu: tỉ lệ x̄ &gt; 12 =", round(dem / M, 4))</code></pre>
<div class="out">Tổng thể mũ: mu = sigma = 10 phút, n = 100, tính P(X̄ &gt; 12)
SE = 1.0  z = 2.0  P theo CLT = 0.0228
Đáp số CHÍNH XÁC (tổng 100 biến mũ là Gamma, quy về Poisson): 0.0279
Mô phỏng 40000 mẫu: tỉ lệ x̄ &gt; 12 = 0.0292</div>
<p><strong>Ví dụ 3 (nâng cao): hiệu hai trung bình mẫu.</strong> Trước hết nắm công thức.</p>
<div class="formula"><span class="lbl">Phân phối của hiệu hai trung bình mẫu (hai mẫu ĐỘC LẬP)</span>X̄<sub>1</sub> − X̄<sub>2</sub> ≈ N( μ<sub>1</sub> − μ<sub>2</sub> , σ<sub>1</sub>² / n<sub>1</sub> + σ<sub>2</sub>² / n<sub>2</sub> )<br>Z = [ (X̄<sub>1</sub> − X̄<sub>2</sub>) − (μ<sub>1</sub> − μ<sub>2</sub>) ] / √( σ<sub>1</sub>² / n<sub>1</sub> + σ<sub>2</sub>² / n<sub>2</sub> )</div>
<div class="kv-grid">
<div class="kv"><span class="k">μ<sub>1</sub> − μ<sub>2</sub></span><span class="v">kỳ vọng của hiệu = hiệu hai kỳ vọng.</span></div>
<div class="kv"><span class="k">σ<sub>1</sub>²/n<sub>1</sub> + σ<sub>2</sub>²/n<sub>2</sub></span><span class="v">phương sai của hiệu: CỘNG hai phương sai của hai trung bình, dù phép toán là TRỪ.</span></div>
<div class="kv"><span class="k">Điều kiện</span><span class="v">hai mẫu độc lập; mỗi tổng thể chuẩn hoặc mỗi n<sub>i</sub> ≥ 30.</span></div>
</div>
<p><strong>Trực giác vì sao phương sai cộng.</strong> Mỗi trung bình mẫu mang sai số ngẫu nhiên riêng. Khi lấy hiệu, hai nguồn nhiễu độc lập chồng lên nhau và làm hiệu <em>dao động nhiều hơn</em> mỗi trung bình, chứ không triệt tiêu. Về công thức: V(A − B) = V(A) + (−1)²V(B) = V(A) + V(B) khi A, B độc lập. Giống hai cái cân đều sai số: lấy hiệu hai số đọc được thì sai số tệ hơn từng số. Chính phương sai cộng, không phải độ lệch chuẩn: không được cộng hai SE.</p>
<p>Đề: thời gian phản hồi của backend Node.js có μ<sub>1</sub> = 125 ms, σ<sub>1</sub> = 24 ms; của backend Spring Boot có μ<sub>2</sub> = 110 ms, σ<sub>2</sub> = 18 ms (số giả định, hai tập request độc lập). Đo n<sub>1</sub> = 36 và n<sub>2</sub> = 36 request. Tính P(X̄<sub>1</sub> − X̄<sub>2</sub> &gt; 20).</p>
<p>Nhận diện: "difference between the sample means", hai mẫu độc lập ⇒ công thức hiệu.</p>
<ol>
<li>E(X̄<sub>1</sub> − X̄<sub>2</sub>) = 125 − 110 = 15.</li>
<li>V = 24²/36 + 18²/36 = 576/36 + 324/36 = 16 + 9 = 25.</li>
<li>SD = √25 = 5.</li>
<li>z = (20 − 15)/5 = 1.</li>
<li>P = 1 − Φ(1) = 1 − 0.8413 = <strong>0.1587</strong>.</li>
</ol>
<p>Kết luận: dù trung bình thật chỉ chênh 15 ms, vẫn có khoảng 15.9% khả năng mẫu cho thấy Node.js chậm hơn Spring Boot từ 20 ms trở lên — chỉ vì ngẫu nhiên. Hai cách làm SAI hay gặp: trừ phương sai (16 − 9 = 7, SD = 2.6458) hoặc cộng hai SE (4 + 3 = 7, z = 0.7143, P = 0.2375).</p>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()
mu1, s1, n1 = 125, 24, 36
mu2, s2, n2 = 110, 18, 36
mean_d = mu1 - mu2
var_d = s1 ** 2 / n1 + s2 ** 2 / n2
sd_d = math.sqrt(var_d)
print("Bước 1: E(X̄1 - X̄2) =", mean_d)
print("Bước 2: V(X̄1 - X̄2) = s1^2/n1 + s2^2/n2 =", s1 ** 2 / n1, "+", s2 ** 2 / n2, "=", var_d)
print("Bước 3: SD =", round(sd_d, 4))
z = (20 - mean_d) / sd_d
print("Bước 4: z = (20 - 15)/SD =", round(z, 4))
print("Bước 5: P(X̄1 - X̄2 &gt; 20) =", round(1 - Z.cdf(z), 4))
print("Sai nếu TRỪ phương sai: V =", s1 ** 2 / n1 - s2 ** 2 / n2, "-&gt; SD =", round(math.sqrt(s1 ** 2 / n1 - s2 ** 2 / n2), 4))
print("Sai nếu cộng SE: SD =", round(s1 / math.sqrt(n1) + s2 / math.sqrt(n2), 4), " P =", round(1 - Z.cdf(5 / (s1 / math.sqrt(n1) + s2 / math.sqrt(n2))), 4))</code></pre>
<div class="out">Bước 1: E(X̄1 - X̄2) = 15
Bước 2: V(X̄1 - X̄2) = s1^2/n1 + s2^2/n2 = 16.0 + 9.0 = 25.0
Bước 3: SD = 5.0
Bước 4: z = (20 - 15)/SD = 1.0
Bước 5: P(X̄1 - X̄2 &gt; 20) = 0.1587
Sai nếu TRỪ phương sai: V = 7.0 -&gt; SD = 2.6458
Sai nếu cộng SE: SD = 7.0  P = 0.2375</div>
<p><strong>Ví dụ 4 (cỡ đề FE): khoảng, giá trị ngược và cỡ mẫu.</strong> Thời gian tải trang có phân phối chuẩn, μ = 2.4 s, σ = 0.9 s (số giả định). Lấy n = 36 lần tải. (a) Tính P(2.1 &lt; X̄ &lt; 2.7). (b) Tìm c sao cho 5% trung bình mẫu vượt c ("above what value do 5% of the sample means fall"). (c) So với một lần tải đơn lẻ nằm trong cùng khoảng (2.1; 2.7).</p>
<p>Nhận diện: (a) trung bình mẫu, hai phía ⇒ Φ(z<sub>2</sub>) − Φ(z<sub>1</sub>); (b) bài ngược, đuôi phải 5% ⇒ z<sub>0.05</sub> = 1.645 theo Montgomery.</p>
<ol>
<li>SE = 0.9/√36 = 0.9/6 = 0.15.</li>
<li>(a) z<sub>1</sub> = (2.1 − 2.4)/0.15 = −2, z<sub>2</sub> = (2.7 − 2.4)/0.15 = 2. P = Φ(2) − Φ(−2) = 0.9772 − 0.0228 = <strong>0.9544</strong>.</li>
<li>(b) c = μ + z<sub>0.05</sub> · SE = 2.4 + 1.645 × 0.15 = 2.4 + 0.24675 ≈ <strong>2.647</strong> s.</li>
<li>(c) Một lần tải: z = ±(0.3/0.9) = ±0.3333, P = 2Φ(0.3333) − 1 ≈ <strong>0.2611</strong>.</li>
</ol>
<p>Lệch do làm tròn khi tra bảng: Python in 0.9545 cho (a) vì dùng Φ(2) chính xác 0.97725; bảng 4 chữ số cho 0.9544 — đề thi sẽ chọn đáp án gần số tra bảng. Kết luận: 95% trung bình của 36 lần đo nằm trong ±0.3 s quanh μ, nhưng chỉ 26% các lần tải đơn lẻ nằm trong khoảng đó: trung bình ổn định hơn từng lần đo rất nhiều. Dòng cuối chương trình tính trước cỡ mẫu n = (1.96 × 0.9/0.1)² = 311.17 để P(|X̄ − μ| &lt; 0.1) = 0.95, làm tròn <em>lên</em> 312 — chủ đề của Chương 7.</p>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()
mu, sigma, n = 2.4, 0.9, 36
se = sigma / math.sqrt(n)
print("SE =", se)
za = (2.1 - mu) / se
zb = (2.7 - mu) / se
print("z1 =", round(za, 4), " z2 =", round(zb, 4))
print("P(2.1 &lt; X̄ &lt; 2.7) = Φ(z2) - Φ(z1) =", round(Z.cdf(zb) - Z.cdf(za), 4))
z05 = Z.inv_cdf(0.95)
print("z_0.05 =", round(z05, 4), " (bảng: 1.645)")
print("c sao cho P(X̄ &gt; c) = 0.05: c = mu + 1.645*SE =", round(mu + 1.645 * se, 3))
print("Một request đơn lẻ trong khoảng 2.1 đến 2.7:", round(Z.cdf((2.7 - mu) / sigma) - Z.cdf((2.1 - mu) / sigma), 4))
n_can = math.ceil((1.96 * sigma / 0.1) ** 2)
print("Muốn P(|X̄ - mu| &lt; 0.1) = 0.95 cần n &gt;=", (1.96 * sigma / 0.1) ** 2, "-&gt; làm tròn lên", n_can)</code></pre>
<div class="out">SE = 0.15
z1 = -2.0  z2 = 2.0
P(2.1 &lt; X̄ &lt; 2.7) = Φ(z2) - Φ(z1) = 0.9545
z_0.05 = 1.6449  (bảng: 1.645)
c sao cho P(X̄ &gt; c) = 0.05: c = mu + 1.645*SE = 2.647
Một request đơn lẻ trong khoảng 2.1 đến 2.7: 0.2611
Muốn P(|X̄ - mu| &lt; 0.1) = 0.95 cần n &gt;= 311.1696 -&gt; làm tròn lên 312</div>

<h3>5. Bẫy dùng σ thay vì σ/√n (và các bẫy anh em)</h3>
<p>Đây là lỗi số một ở chủ đề này, vì đề cho σ ngay trong câu và tay quen "chia cho σ". Chương trình dưới tính cùng một bài (μ = 100, σ = 15, n = 25, a = 106) theo bốn cách để bạn thấy mỗi lỗi lệch bao nhiêu.</p>
<pre><code class="language-python">import math
import random
from statistics import NormalDist

Z = NormalDist()
mu, sigma, n, a = 100, 15, 25, 106
print("mu = 100, sigma = 15, n = 25, tính P(X̄ &gt; 106)")
cach = [
    ("ĐÚNG: SE = sigma/√n = 3", sigma / math.sqrt(n)),
    ("SAI 1: dùng sigma = 15", sigma),
    ("SAI 2: dùng sigma²/n = 9", sigma ** 2 / n),
    ("SAI 3: dùng sigma/n = 0.6", sigma / n),
]
for ten, s in cach:
    z = (a - mu) / s
    print(f"{ten:28s} z = {z:7.4f}  P = {1 - Z.cdf(z):.4f}")

random.seed(99)
M = 40000
dem = 0
for _ in range(M):
    xb = sum(random.gauss(mu, sigma) for _ in range(n)) / n
    if xb &gt; a:
        dem += 1
print("Mô phỏng", M, "mẫu n = 25: tỉ lệ x̄ &gt; 106 =", round(dem / M, 4))</code></pre>
<div class="out">mu = 100, sigma = 15, n = 25, tính P(X̄ &gt; 106)
ĐÚNG: SE = sigma/√n = 3      z =  2.0000  P = 0.0228
SAI 1: dùng sigma = 15       z =  0.4000  P = 0.3446
SAI 2: dùng sigma²/n = 9     z =  0.6667  P = 0.2525
SAI 3: dùng sigma/n = 0.6    z = 10.0000  P = 0.0000
Mô phỏng 40000 mẫu n = 25: tỉ lệ x̄ &gt; 106 = 0.0232</div>
<p>Cách đúng cho z = 2.0, xác suất 0.0228 (mô phỏng cho 0.0232, khớp). Dùng σ cho 0.3446: gấp mười lăm lần đáp số thật. Quên khai căn (σ²/n = 9) cho 0.2525. Chia nhầm σ/n cho z = 10, xác suất gần 0. Mỗi lỗi cho một đáp án nhiễu trong đề — và vì sao nhiễu hấp dẫn: tất cả đều là phép tính "trông hợp lý" với các số có trong đề.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng σ thay vì σ/√n khi hỏi về TRUNG BÌNH mẫu.</strong> Cách tránh: đọc chủ ngữ của câu hỏi. "X̄", "sample mean", "average of n" ⇒ viết SE = σ/√n ra giấy TRƯỚC khi đụng đến z. Tự kiểm: SE phải nhỏ hơn σ; nếu mẫu số z của bạn bằng σ thì dừng lại.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhầm "tổng" với "trung bình".</strong> Với tổng T = X<sub>1</sub> + … + X<sub>n</sub> thì E(T) = nμ, V(T) = nσ² (độ lệch chuẩn σ√n, không phải σ/√n). Bài thường cho "tổng của 36 lần tung xúc xắc vượt 135": đổi sang trung bình 135/36 = 3.75 thì cho cùng xác suất — chương trình dưới xác nhận.</p></div>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()
mu, sigma, n = 3.5, math.sqrt(35 / 12), 36
print("36 lần tung xúc xắc, tổng T = X1 + ... + X36")
print("E(T) = n*mu =", n * mu, "  V(T) = n*sigma² =", round(n * sigma ** 2, 4), "  SD(T) =", round(math.sqrt(n) * sigma, 4))
print("P(T &gt; 135) theo CLT (tổng ~ N(126, 105)) =", round(1 - Z.cdf((135 - n * mu) / (math.sqrt(n) * sigma)), 4))
print("Cùng việc theo trung bình: P(X̄ &gt; 135/36) =", round(1 - Z.cdf((135 / n - mu) / (sigma / math.sqrt(n))), 4))</code></pre>
<div class="out">36 lần tung xúc xắc, tổng T = X1 + ... + X36
E(T) = n*mu = 126.0   V(T) = n*sigma² = 105.0   SD(T) = 10.247
P(T &gt; 135) theo CLT (tổng ~ N(126, 105)) = 0.1899
Cùng việc theo trung bình: P(X̄ &gt; 135/36) = 0.1899</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — cộng/trừ sai ở hiệu hai trung bình.</strong> Phương sai CỘNG (σ<sub>1</sub>²/n<sub>1</sub> + σ<sub>2</sub>²/n<sub>2</sub>), rồi mới khai căn. Không trừ phương sai, không cộng hai SE, không dùng σ<sub>1</sub> + σ<sub>2</sub>.</p></div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Chương trình tổng hợp cuối: viết hàm tính P(X̄ &gt; a) bằng CLT, rồi so với mô phỏng trên ba tổng thể (chuẩn, đều, mũ) ở các cỡ mẫu n = 2, 4, 16, 36. Mỗi dòng đặt a = μ + 1.5 · σ/√n để CLT luôn cho 0.0668 — nếu mô phỏng khác thì chính là phần "sai lệch xấp xỉ". Lưu thành <code>13-tong-hop.py</code> và chạy bằng <code>python3 13-tong-hop.py</code> (Mac) hoặc <code>py 13-tong-hop.py</code> (Windows).</p>
<pre><code class="language-python">import math
import random
from statistics import NormalDist

Z = NormalDist()

def clt_greater(mu, sigma, n, a):
    se = sigma / math.sqrt(n)
    return 1 - Z.cdf((a - mu) / se)

random.seed(2026)
M = 20000
populations = [
    ("Chuẩn(50, 10)", lambda: random.gauss(50, 10), 50, 10),
    ("Đều(0, 100)", lambda: random.uniform(0, 100), 50, 100 / math.sqrt(12)),
    ("Mũ trung bình 50", lambda: random.expovariate(1 / 50), 50, 50),
]
print("Với mỗi tổng thể và n: a = mu + 1.5*sigma/√n nên CLT luôn cho P = 0.0668")
print("tổng thể            |   n | CLT    | mô phỏng")
for ten, draw, mu, sigma in populations:
    for n in (2, 4, 16, 36):
        a = mu + 1.5 * sigma / math.sqrt(n)
        dem = 0
        for _ in range(M):
            xb = sum(draw() for _ in range(n)) / n
            if xb &gt; a:
                dem += 1
        print(f"{ten:19s} | {n:3d} | {clt_greater(mu, sigma, n, a):.4f} | {dem / M:.4f}")</code></pre>
<div class="out">Với mỗi tổng thể và n: a = mu + 1.5*sigma/√n nên CLT luôn cho P = 0.0668
tổng thể            |   n | CLT    | mô phỏng
Chuẩn(50, 10)       |   2 | 0.0668 | 0.0673
Chuẩn(50, 10)       |   4 | 0.0668 | 0.0680
Chuẩn(50, 10)       |  16 | 0.0668 | 0.0665
Chuẩn(50, 10)       |  36 | 0.0668 | 0.0694
Đều(0, 100)         |   2 | 0.0668 | 0.0755
Đều(0, 100)         |   4 | 0.0668 | 0.0707
Đều(0, 100)         |  16 | 0.0668 | 0.0663
Đều(0, 100)         |  36 | 0.0668 | 0.0662
Mũ trung bình 50    |   2 | 0.0668 | 0.0859
Mũ trung bình 50    |   4 | 0.0668 | 0.0828
Mũ trung bình 50    |  16 | 0.0668 | 0.0792
Mũ trung bình 50    |  36 | 0.0668 | 0.0737</div>
<p>Tổng thể chuẩn: mô phỏng quanh 0.0668 ở mọi n, kể cả n = 2 (dao động 0.0665–0.0694 là nhiễu ngẫu nhiên của mô phỏng). Tổng thể đều (đối xứng): n = 2 đã gần (0.0755), n = 16 gần như trùng. Tổng thể mũ (lệch phải): n = 2 cho 0.0859, n = 36 vẫn còn 0.0737 — CLT hội tụ chậm hơn nhưng đúng hướng. Bài học cho đề thi: dùng CLT khi đề cho n lớn hoặc nói rõ tổng thể chuẩn; khi n nhỏ và tổng thể lạ, đề thi thường không hỏi.</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p><strong>(a) Các dạng câu của phần này trong PT/FE</strong> (rút từ đề thật, số khác):</p>
<ul>
<li><strong>Sai số chuẩn của trung bình mẫu</strong>: cho σ (hoặc phương sai σ² — phải khai căn!) và n, hỏi SD của X̄. Có biến thể giải ngược n khi cho trước SE.</li>
<li><strong>P(X̄ &lt; c) hoặc P(X̄ &gt; c)</strong> với tổng thể chuẩn: chuẩn hoá bằng σ/√n, tra bảng. Đề thường cho sẵn vài giá trị P(Z &gt; z) làm mốc, chọn đáp án gần nhất.</li>
<li><strong>Bài ngược</strong>: "above what value do 2.5% of the sample means fall" ⇒ c = μ + z<sub>0.025</sub> · σ/√n.</li>
<li><strong>Hiệu hai trung bình mẫu</strong>: P(X̄ − Ȳ &gt; d) hoặc "at least d more"; phương sai cộng.</li>
<li><strong>Khái niệm về phân phối mẫu</strong>: đề liệt kê (i) trung bình của phân phối mẫu luôn bằng μ, (ii) độ lệch chuẩn luôn bằng σ, (iii) hình dạng luôn xấp xỉ chuẩn, hỏi câu nào đúng — chỉ (i) đúng; hoặc "with sample sizes above 40 the sampling distribution of the mean is approximately normal ___" — điền "regardless of the shape of the population". Ngưỡng 30 hay 40 tuỳ đề; vế "bất kể hình dạng" mới là ý chính.</li>
</ul>
<p><strong>(b) Sáu câu trắc nghiệm kiểu đề thật</strong> (đáp số kiểm bằng <code>09-de.py</code>):</p>
<p><strong>Câu 1.</strong> A population has mean 40 and variance σ² = 144. For a random sample of size n = 16, what is the standard deviation of the sample mean?</p>
<ul><li>A. 12</li><li>B. 3</li><li>C. 9</li><li>D. 0.75</li></ul>
<p><strong>Đáp án: B.</strong> SD = σ/√n = √144/√16 = 12/4 = 3. A là σ (quên chia √n). C = σ²/n = 144/16 = 9 (quên khai căn — hấp dẫn nhất vì đề cho <em>phương sai</em>). D = σ/n.</p>
<p><strong>Câu 2.</strong> Scores are normally distributed with mean 75 and standard deviation 12. A random sample of 36 scores is taken. What is the probability that the sample mean is less than 73?</p>
<ul><li>A. 0.8413</li><li>B. 0.4338</li><li>C. 0.1587</li><li>D. 0.3085</li></ul>
<p><strong>Đáp án: C.</strong> SE = 12/6 = 2, z = (73 − 75)/2 = −1, P = Φ(−1) = 0.1587. A là P(X̄ &gt; 73), nhầm chiều. B dùng σ = 12: z = −0.17 (bẫy σ). D dùng σ²/n = 4: z = −0.5.</p>
<p><strong>Câu 3.</strong> A normal population has mean 50 and standard deviation 8. A sample of n = 16 is taken. Above what value do 5% of the sample means fall? (z<sub>0.05</sub> = 1.645, z<sub>0.025</sub> = 1.96)</p>
<ul><li>A. 63.16</li><li>B. 53.29</li><li>C. 53.92</li><li>D. 46.71</li></ul>
<p><strong>Đáp án: B.</strong> c = 50 + 1.645 × (8/4) = 50 + 3.29 = 53.29. A = 50 + 1.645 × 8 (dùng σ). C dùng 1.96 (nhầm "5% đuôi phải" thành hai phía 5%). D = 50 − 3.29 (nhầm phía).</p>
<p><strong>Câu 4.</strong> Let X̄ be the mean of a random sample of n = 25 from a population with mean μ and variance 50, and Ȳ the mean of an independent random sample of 16 from a population with the same mean μ and variance 32. Find P(X̄ − Ȳ &gt; 3).</p>
<ul><li>A. 0.9332</li><li>B. 0.2266</li><li>C. 0.1444</li><li>D. 0.0668</li></ul>
<p><strong>Đáp án: D.</strong> V = 50/25 + 32/16 = 2 + 2 = 4, SD = 2, z = 3/2 = 1.5, P = 1 − 0.9332 = 0.0668. A là P(X̄ − Ȳ &lt; 3). B coi V = 4 là độ lệch chuẩn (z = 0.75). C cộng hai SE (√2 + √2 = 2.8284, z = 1.06).</p>
<p><strong>Câu 5.</strong> A population has variance 36. How large must the random sample be if we want the standard error of the sample mean to be 1.5?</p>
<ul><li>A. 4</li><li>B. 24</li><li>C. 16</li><li>D. 576</li></ul>
<p><strong>Đáp án: C.</strong> SE = σ/√n ⇒ n = (σ/SE)² = (6/1.5)² = 16. A quên bình phương (6/1.5). B = 36/1.5. D = (36/1.5)², lấy nhầm σ² thay σ.</p>
<p><strong>Câu 6.</strong> A population is strongly skewed to the right with mean 10 and standard deviation 4. A random sample of n = 50 is taken. Which statement is correct about X̄?</p>
<ul>
<li>A. Its distribution is skewed to the right like the population, with mean 10 and standard deviation 4.</li>
<li>B. It is approximately normal with mean 10 and standard deviation 4/√50 ≈ 0.57.</li>
<li>C. It is exactly normal with mean 10 and standard deviation 0.57.</li>
<li>D. It is approximately normal with mean 10 and standard deviation 4.</li>
</ul>
<p><strong>Đáp án: B.</strong> n = 50 ≥ 30 nên CLT cho xấp xỉ chuẩn; SD = 4/√50 = 0.5657. A nhầm CLT với dữ liệu gốc. C sai chữ "exactly" (chỉ đúng khi tổng thể chuẩn). D đúng hình dạng nhưng quên σ/√n — hấp dẫn nhất.</p>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()
def p(x):
    return round(x, 4)

print("Câu 1: SD(x̄) với sigma² = 144, n = 16")
print("  đúng sqrt(144)/sqrt(16) =", math.sqrt(144) / math.sqrt(16), "| quên căn 144/16 =", 144 / 16, "| dùng sigma =", 12, "| sigma/n =", 12 / 16)

mu, sigma, n = 75, 12, 36
se = sigma / math.sqrt(n)
print("Câu 2: mu = 75, sigma = 12, n = 36, P(x̄ &lt; 73)")
print("  đúng SE =", se, " P =", p(Z.cdf((73 - mu) / se)))
print("  bù (nhầm chiều) =", p(1 - Z.cdf((73 - mu) / se)))
print("  dùng sigma: P =", p(Z.cdf((73 - mu) / sigma)))
print("  dùng sigma²/n = 4: P =", p(Z.cdf((73 - mu) / (sigma ** 2 / n))))

mu, sigma, n = 50, 8, 16
se = sigma / math.sqrt(n)
print("Câu 3: mu = 50, sigma = 8, n = 16, 5% trung bình mẫu vượt giá trị c")
print("  đúng c = mu + 1.645*SE =", round(mu + 1.645 * se, 2), " (SE =", se, ")")
print("  dùng sigma: c =", round(mu + 1.645 * sigma, 2))
print("  dùng 1.96: c =", round(mu + 1.96 * se, 2))
print("  nhầm dấu: c =", round(mu - 1.645 * se, 2))

v1, n1, v2, n2 = 50, 25, 32, 16
var = v1 / n1 + v2 / n2
sd = math.sqrt(var)
print("Câu 4: P(x̄ - ȳ &gt; 3), cùng mu, V1 = 50 (n=25), V2 = 32 (n=16)")
print("  đúng V =", var, " SD =", sd, " z =", 3 / sd, " P =", p(1 - Z.cdf(3 / sd)))
print("  bù =", p(Z.cdf(3 / sd)))
print("  nhầm V là SD: z =", 3 / var, " P =", p(1 - Z.cdf(3 / var)))
s2 = math.sqrt(v1 / n1) + math.sqrt(v2 / n2)
print("  cộng hai SE =", round(s2, 4), " P =", p(1 - Z.cdf(3 / s2)))

print("Câu 5: sigma² = 36, SE = 1.5, cần n")
print("  đúng (6/1.5)² =", (6 / 1.5) ** 2, "| không bình phương =", 6 / 1.5, "| 36/1.5 =", 36 / 1.5, "| (36/1.5)² =", (36 / 1.5) ** 2)

print("Câu 6: tổng thể lệch phải mu = 10, sigma = 4, n = 50")
print("  E(x̄) =", 10, " SD(x̄) = 4/√50 =", round(4 / math.sqrt(50), 4))</code></pre>
<div class="out">Câu 1: SD(x̄) với sigma² = 144, n = 16
  đúng sqrt(144)/sqrt(16) = 3.0 | quên căn 144/16 = 9.0 | dùng sigma = 12 | sigma/n = 0.75
Câu 2: mu = 75, sigma = 12, n = 36, P(x̄ &lt; 73)
  đúng SE = 2.0  P = 0.1587
  bù (nhầm chiều) = 0.8413
  dùng sigma: P = 0.4338
  dùng sigma²/n = 4: P = 0.3085
Câu 3: mu = 50, sigma = 8, n = 16, 5% trung bình mẫu vượt giá trị c
  đúng c = mu + 1.645*SE = 53.29  (SE = 2.0 )
  dùng sigma: c = 63.16
  dùng 1.96: c = 53.92
  nhầm dấu: c = 46.71
Câu 4: P(x̄ - ȳ &gt; 3), cùng mu, V1 = 50 (n=25), V2 = 32 (n=16)
  đúng V = 4.0  SD = 2.0  z = 1.5  P = 0.0668
  bù = 0.9332
  nhầm V là SD: z = 0.75  P = 0.2266
  cộng hai SE = 2.8284  P = 0.1444
Câu 5: sigma² = 36, SE = 1.5, cần n
  đúng (6/1.5)² = 16.0 | không bình phương = 4.0 | 36/1.5 = 24.0 | (36/1.5)² = 576.0
Câu 6: tổng thể lệch phải mu = 10, sigma = 4, n = 50
  E(x̄) = 10  SD(x̄) = 4/√50 = 0.5657</div>
<p><strong>(c) Mẹo làm nhanh và tự kiểm.</strong> (1) Mọi ý "trung bình mẫu" ⇒ viết SE = σ/√n ngay. (2) Ước lượng độ lớn: nếu a nằm trên μ thì P(X̄ &gt; a) &lt; 0.5, và nhỏ hơn P(X &gt; a) của một quan sát đơn lẻ. (3) z lớn hơn 3 ⇒ xác suất gần 0. (4) Đáp số phải nằm trong [0, 1]; phương sai không âm; SE &lt; σ khi n &gt; 1. (5) Đề cho phương sai ⇒ khai căn trước. (6) Nếu hai phương án cộng lại bằng 1 (0.1587 và 0.8413) thì chọn đúng phía bằng cách tự hỏi "a ở trên hay dưới μ".</p>
<p><strong>(d) Bẫy hay sai:</strong> σ thay σ/√n; quên khai căn phương sai; nhầm phía (đuôi phải/đuôi trái); trừ phương sai trong hiệu; coi "n ≥ 30" làm dữ liệu thành chuẩn; chọn "regardless of shape" sai thành "only if the population is normal" (câu đó chỉ đúng với n nhỏ).</p>

<h3>Ở công ty làm thế nào</h3>
<p>Ví dụ giám sát độ trễ API (số giả định). Độ trễ từng request lệch phải, trung bình 180 ms và σ ≈ 118 ms. Đo từng request sẽ nhảy loạn, nên dashboard cảnh báo theo <em>trung bình mỗi phút</em> của n = 64 request. Muốn báo động giả khoảng 1% thì đặt ngưỡng c = μ + 2.326 · σ/√n. Chương trình dưới mô phỏng để xem thực tế báo động giả bao nhiêu.</p>
<pre><code class="language-python">import math
import random
from statistics import NormalDist

Z = NormalDist()
s = 0.6
m = math.log(180) - s ** 2 / 2
mean = math.exp(m + s ** 2 / 2)
sigma = math.sqrt((math.exp(s ** 2) - 1) * math.exp(2 * m + s ** 2))
n = 64
print("Độ trễ API lệch phải (số giả định): mu =", round(mean, 2), "ms, sigma =", round(sigma, 2), "ms")
se = sigma / math.sqrt(n)
c = mean + Z.inv_cdf(0.99) * se
print("Cảnh báo khi trung bình", n, "request &gt; c. SE =", round(se, 3), " c = mu + 2.326*SE =", round(c, 2), "ms")
random.seed(31)
M = 20000
dem = 0
for _ in range(M):
    xb = sum(random.lognormvariate(m, s) for _ in range(n)) / n
    if xb &gt; c:
        dem += 1
print("Mong muốn báo động giả 1%. Mô phỏng", M, "phút: thực tế", round(dem / M * 100, 2), "%")
n2 = 256
se2 = sigma / math.sqrt(n2)
c2 = mean + Z.inv_cdf(0.99) * se2
dem = 0
for _ in range(M):
    xb = sum(random.lognormvariate(m, s) for _ in range(n2)) / n2
    if xb &gt; c2:
        dem += 1
print("Với n =", n2, ": c =", round(c2, 2), "ms, báo động giả thực tế", round(dem / M * 100, 2), "%")</code></pre>
<div class="out">Độ trễ API lệch phải (số giả định): mu = 180.0 ms, sigma = 118.49 ms
Cảnh báo khi trung bình 64 request &gt; c. SE = 14.811  c = mu + 2.326*SE = 214.46 ms
Mong muốn báo động giả 1%. Mô phỏng 20000 phút: thực tế 1.46 %
Với n = 256 : c = 197.23 ms, báo động giả thực tế 1.19 %</div>
<p>Ngưỡng c = 214.46 ms cho báo động giả thực tế 1.46% (cao hơn 1% mong muốn vì độ trễ lệch phải); với n = 256 ngưỡng là 197.23 ms và tỉ lệ 1.19% — gần 1% hơn, đúng với quy luật "n lớn thì CLT chính xác hơn". Công cụ thật: Excel (<code>AVERAGE</code>, <code>STDEV.S</code>, <code>NORM.S.DIST</code>), SQL (<code>AVG</code>, <code>STDDEV_SAMP</code> nhóm theo phút), Python <code>statistics</code>. Lưu ý: CLT bảo vệ cho <em>trung bình</em>; còn p95 hay trung vị không có công thức σ/√n đơn giản, phải dùng bootstrap — xem <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-3-bootstrap">bài 4.3 khoá Thống kê &amp; Khoa học dữ liệu</a>. Phần nền CLT này cũng có ở <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-2-clt">bài 4.2 cùng khoá</a>.</p>
<div class="note-ct">Cùng logic dùng ở A/B test: so hai trang A và B nghĩa là so X̄<sub>A</sub> − X̄<sub>B</sub>, mà phân phối của hiệu chính là mục 4 ví dụ 3. Khi OJT ở FPT Software, nếu ai đó nói "benchmark chạy 30 lần lấy trung bình", đó là SE = σ/√30 làm việc.</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Vì sao benchmark phải chạy nhiều lần rồi lấy trung bình?"</strong> — Mỗi lần chạy có nhiễu; trung bình n lần có sai số chuẩn σ/√n nhỏ hơn √n lần. Muốn sai số một nửa thì chạy gấp bốn lần.</li>
<li><strong>"Dữ liệu độ trễ lệch phải thì còn dùng phân phối chuẩn cho trung bình được không?"</strong> — Được nếu n đủ lớn nhờ CLT, nhưng lệch nặng thì cần n lớn hơn 30; nên kiểm bằng mô phỏng hoặc bootstrap. Và CLT chỉ nói về trung bình, không về p95.</li>
<li><strong>"CLT nói gì?"</strong> — Với mẫu ngẫu nhiên và μ, σ² hữu hạn, trung bình mẫu tiến tới N(μ, σ²/n) khi n lớn, bất kể hình dạng tổng thể; không nói dữ liệu thành chuẩn.</li>
</ul>

<h3>★ Nâng cao / ngoài giáo trình (không thi)</h3>
<ul>
<li><strong>Khi CLT sụp đổ: phân phối Cauchy.</strong> Cauchy không có trung bình hữu hạn, nên X̄ không thu hẹp: trung bình của n biến Cauchy lại có <em>đúng</em> phân phối Cauchy ban đầu. Chương trình <code>12-nang-cao-cauchy.py</code> bên dưới cho thấy độ lớn |X̄| ở vị trí trung vị vẫn quanh 0.9–1.0 dù n = 10000, trong khi với tổng thể chuẩn nó co từ 0.7606 xuống 0.0070.</li>
</ul>
<pre><code class="language-python">import math
import random

random.seed(8)
M = 400
print("Mỗi n: lấy", M, "trung bình mẫu, in độ lớn |x̄| ở vị trí trung vị")
print("      n | chuẩn(0,1): trung vị |x̄| | Cauchy: trung vị |x̄|")
for n in (1, 10, 100, 10000):
    a = []
    b = []
    for _ in range(M):
        a.append(abs(sum(random.gauss(0, 1) for _ in range(n)) / n))
        b.append(abs(sum(math.tan(math.pi * (random.random() - 0.5)) for _ in range(n)) / n))
    a.sort()
    b.sort()
    print(f"{n:7d} | {a[M // 2]:24.4f} | {b[M // 2]:20.4f}")</code></pre>
<div class="out">Mỗi n: lấy 400 trung bình mẫu, in độ lớn |x̄| ở vị trí trung vị
      n | chuẩn(0,1): trung vị |x̄| | Cauchy: trung vị |x̄|
      1 |                   0.7606 |               0.9250
     10 |                   0.2182 |               0.9089
    100 |                   0.0679 |               0.8994
  10000 |                   0.0070 |               1.0038</div>
<ul>
<li><strong>Tốc độ hội tụ.</strong> Sai lệch giữa phân phối thật của X̄ và chuẩn giảm cỡ 1/√n và lớn hơn khi tổng thể lệch nhiều (định lý Berry–Esseen) — khớp với bảng độ lệch ở mục 3.</li>
<li><strong>Tổng thể hữu hạn, lấy không hoàn lại ("without replacement").</strong> Các quan sát không độc lập, V(X̄) = (σ²/n) · (N − n)/(N − 1) nhỏ hơn σ²/n; khi n rất nhỏ so với N có thể bỏ qua. Đề FE hiếm khi đòi hiệu chỉnh này.</li>
<li><strong>Muốn học sâu hơn</strong>: <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-1-phan-phoi-mau">bài 4.1 khoá Thống kê &amp; Khoa học dữ liệu</a> (phân phối mẫu bằng mô phỏng).</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Thời gian chạy một lần build CI có μ = 8.0 phút, σ = 2.4 phút (số tự đặt, tổng thể xấp xỉ chuẩn). Lấy n = 36 lần build. <strong>Trên giấy</strong>: tính SE.</li>
<li>Tính P(X̄ &gt; 8.6) và P(X̄ &lt; 7.5).</li>
<li>Tìm c sao cho 2.5% trung bình mẫu vượt c (dùng z<sub>0.025</sub> = 1.96).</li>
<li>Cần n bao nhiêu để SE = 0.2?</li>
<li>Chạy <code>11-thuc-hanh.py</code> kiểm lại.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn có SE = 0.4; P(X̄ &gt; 8.6) = 0.0668 (z = 1.5); P(X̄ &lt; 7.5) = 0.1056 (z = −1.25); c = 8 + 1.96 × 0.4 = 8.784; n = (2.4/0.2)² = 144. Chương trình in đúng các số này.</p></div>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()
mu, sigma, n = 8.0, 2.4, 36
se = sigma / math.sqrt(n)
print("Bước 1: SE =", round(se, 4))
print("Bước 2: P(x̄ &gt; 8.6): z =", round((8.6 - mu) / se, 4), " P =", round(1 - Z.cdf((8.6 - mu) / se), 4))
print("Bước 3: P(x̄ &lt; 7.5): z =", round((7.5 - mu) / se, 4), " P =", round(Z.cdf((7.5 - mu) / se), 4))
print("Bước 4: c với 2.5% trung bình vượt c: c = mu + 1.96*SE =", round(mu + 1.96 * se, 3))
print("Bước 5: SE = 0.2 cần n =", round((sigma / 0.2) ** 2))</code></pre>
<div class="out">Bước 1: SE = 0.4
Bước 2: P(x̄ &gt; 8.6): z = 1.5  P = 0.0668
Bước 3: P(x̄ &lt; 7.5): z = -1.25  P = 0.1056
Bước 4: c với 2.5% trung bình vượt c: c = mu + 1.96*SE = 8.784
Bước 5: SE = 0.2 cần n = 144</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">sampling distribution (phân phối mẫu)</span><span class="v">phân phối của một thống kê (như X̄) khi lặp lại việc lấy mẫu.</span></div>
<div class="kv"><span class="k">sample mean (trung bình mẫu), X̄</span><span class="v">cộng n quan sát rồi chia n; E(X̄) = μ, V(X̄) = σ²/n.</span></div>
<div class="kv"><span class="k">standard error (sai số chuẩn)</span><span class="v">độ lệch chuẩn của X̄, bằng σ/√n.</span></div>
<div class="kv"><span class="k">Central Limit Theorem, CLT (định lý giới hạn trung tâm)</span><span class="v">trung bình mẫu xấp xỉ chuẩn khi n lớn, bất kể hình dạng tổng thể.</span></div>
<div class="kv"><span class="k">approximately normal (xấp xỉ chuẩn)</span><span class="v">gần chuẩn, tốt dần khi n tăng; không phải chuẩn chính xác.</span></div>
<div class="kv"><span class="k">random sample (mẫu ngẫu nhiên)</span><span class="v">n quan sát độc lập, cùng phân phối.</span></div>
<div class="kv"><span class="k">difference of sample means (hiệu hai trung bình mẫu)</span><span class="v">X̄<sub>1</sub> − X̄<sub>2</sub> có phương sai σ<sub>1</sub>²/n<sub>1</sub> + σ<sub>2</sub>²/n<sub>2</sub>.</span></div>
<div class="kv"><span class="k">skewness (độ lệch)</span><span class="v">đo mức bất đối xứng của phân phối; giảm theo √n với X̄.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>X̄ là biến ngẫu nhiên: E(X̄) = μ, V(X̄) = σ²/n, SD = σ/√n, đúng với mọi n và mọi hình dạng tổng thể (mẫu ngẫu nhiên).</li>
<li>Tổng thể chuẩn ⇒ X̄ chuẩn chính xác với mọi n; tổng thể bất kỳ ⇒ X̄ xấp xỉ chuẩn khi n lớn (quy ước n ≥ 30), lệch nặng thì cần n lớn hơn.</li>
<li>Hỏi về trung bình mẫu: Z = (X̄ − μ)/(σ/√n); hỏi về một quan sát: Z = (X − μ)/σ. Lỗi số một: dùng σ thay σ/√n.</li>
<li>Bài ngược: c = μ + z · σ/√n; cỡ mẫu từ SE: n = (σ/SE)², nhớ khai căn khi đề cho phương sai.</li>
<li>Hiệu hai trung bình mẫu độc lập: trung bình μ<sub>1</sub> − μ<sub>2</sub>, phương sai σ<sub>1</sub>²/n<sub>1</sub> + σ<sub>2</sub>²/n<sub>2</sub> — phương sai CỘNG.</li>
<li>CLT nói về trung bình (và tổng), không nói dữ liệu gốc thành chuẩn; nó cần μ, σ² hữu hạn.</li>
</ul>
<p>Tiếp theo: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-5-lab">bài 6.5 — bài tập chương 6</a> và <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-6-quiz">bài 6.6 — kiểm tra chương</a>. Luyện đề: <a href="/exam?course=MAS291">Phòng thi MAS291</a>.</p>
<a class="link-card" href="https://en.wikipedia.org/wiki/Central_limit_theorem" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Central limit theorem (Wikipedia)</span><span class="lc-sub">Phát biểu chính xác, các điều kiện, ví dụ và các dạng tổng quát của CLT.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Sampling_distribution" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Sampling distribution (Wikipedia)</span><span class="lc-sub">Phân phối mẫu của trung bình mẫu và sai số chuẩn.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Python — module statistics</span><span class="lc-sub">NormalDist (cdf, inv_cdf), mean, stdev: dụng cụ của mọi chương trình trong bài.</span></span>
</a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-2-clt">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Khoá Thống kê &amp; Khoa học dữ liệu — bài 4.2</span><span class="lc-sub">CLT và sai số chuẩn bằng mô phỏng, đi xa hơn bài này.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.5 — 🧪 Exercises 6: sampling distributions, the CLT and a project milestone|||6.5 — 🧪 Bài tập chương 6 + 🛠 Mốc dự án 5: phân phối mẫu & CLT",
      slug: "mas291-d6-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Tám bài tập tổng hợp chương 6 (ước lượng điểm, sai số chuẩn, CLT, hiệu hai trung bình mẫu) kèm lời giải Python chạy thật và Mốc dự án 5.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 6 · Lesson 6.5 · 🧪 Exercises + 🛠 Project milestone 5 · Montgomery sections 7.1–7.2 — FLM sessions 31–32</span>
<h2>Eight exercises that pull Chapter 6 together — and the fifth project milestone: treat your dataset as a sample, and measure how much your numbers wobble</h2>
<p class="lead">The two previous lessons gave you three tools: <strong>point estimation</strong> (x̄, s², p̂ and bias), the <strong>standard error</strong> (σ/√n) and the <strong>CLT</strong> (the sample mean is approximately normal). This lesson makes you use them TOGETHER, the way a real exam does: eight exercises of rising difficulty (one of them a long English problem), a marking table, step-by-step solutions with Python that really ran — and then Project milestone 5, where you test whether your own Computer Project dataset "obeys" the formula σ/√n.</p>
<div class="callout ok"><strong>This lesson matches:</strong> Montgomery &amp; Runger chapter 7 "Point Estimation of Parameters and Sampling Distributions" — section <strong>7.1</strong> (point estimation, unbiasedness, standard error, MSE) and section <strong>7.2</strong> (sampling distributions and the Central Limit Theorem, the distribution of a difference of two sample means). FLM <strong>sessions 31–32</strong>, CLO6; on the web this chapter is numbered Chapter 6 (web 6 = Montgomery 7). It pulls together <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-3-uoc-luong-diem">lesson 6.3</a> (point estimation), <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-4-clt-di-sau">lesson 6.4</a> (the CLT in depth) and the two older lessons <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-clt">6.1</a> and <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-phan-phoi-mau-ty-le-hieu">6.2</a> (the sample proportion p̂ and differences). It is practice for Assignment 2 (the take-home part is at most 50% of the marks, the in-class part at least 50%) and for Progress Test 2 (session 34, web chapters 4, 5, 6). Next: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-6-quiz">6.6 — Chapter 6 quiz</a>.</div>

<h3>0. How to attack a Chapter 6 problem — five steps, none skipped</h3>
<p>Every problem in this chapter (even the hardest) runs down the same assembly line. Mistakes almost always happen at step 1 and step 3.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Read the SUBJECT of the question</span><span class="lz-d">Is it about ONE observation, the sample MEAN, a SUM, a sample PROPORTION or a DIFFERENCE of two means? Each has a different "standard deviation".</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Write μ, σ, n on paper</span><span class="lz-d">If the problem gives the variance σ², take the root at once to get σ. Keep the units next to every number.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Write the RIGHT KIND of SE before touching z</span><span class="lz-d">Mean: σ/√n. Sum: σ√n. Proportion: √(p(1 − p)/n). Difference: √(σ₁²/n₁ + σ₂²/n₂).</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Standardise, look up Φ, pick the RIGHT tail</span><span class="lz-d">z = (value − mean) / SE. "Exceeds" = right tail = 1 − Φ(z); "below" = left tail = Φ(z).</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Self-check</span><span class="lz-d">SE must be smaller than σ when n &gt; 1; a probability lies in [0, 1]; a variance is never negative; the sign of z matches the side of the inequality.</span></div>
</div>
<h3>English keywords in the exam — spot the problem type</h3>
<div class="kv-grid">
<div class="kv"><span class="k">point estimate</span><span class="v">the question wants ONE number computed from the sample: mean → x̄; variance → s² (divide by n − 1); standard deviation → s; proportion → p̂ = X/n.</span></div>
<div class="kv"><span class="k">unbiased / bias</span><span class="v">compute E(estimator). Equal to the parameter means unbiased; bias = E(θ̂) − θ. For a linear combination: add the coefficients, 1 means unbiased.</span></div>
<div class="kv"><span class="k">standard error of the sample mean</span><span class="v">σ/√n. If the problem has only data and says <em>estimated</em> standard error, use s/√n.</span></div>
<div class="kv"><span class="k">mean squared error, MSE</span><span class="v">MSE = V(θ̂) + bias². For an unbiased estimator MSE = V(θ̂).</span></div>
<div class="kv"><span class="k">a randomly selected … / an individual</span><span class="v">asks about ONE observation ⇒ use σ (needs a normal population). This is the lure that makes you use σ for a mean by mistake.</span></div>
<div class="kv"><span class="k">sample mean / the mean of a random sample of size n</span><span class="v">asks about the sample mean ⇒ use SE = σ/√n.</span></div>
<div class="kv"><span class="k">exceeds, more than, at least / below, less than, at most</span><span class="v">right tail / left tail. The variable is continuous, so P(X̄ &gt; a) = P(X̄ ≥ a).</span></div>
<div class="kv"><span class="k">above what value do 2.5% of the sample means fall</span><span class="v">reverse problem: given a probability, find the value. c = μ + z<sub>0.025</sub> · SE with z<sub>0.025</sub> = 1.96.</span></div>
<div class="kv"><span class="k">regardless of the shape of the population</span><span class="v">the signature of the CLT: any population shape is fine, provided n is large (rule of thumb n ≥ 30).</span></div>
<div class="kv"><span class="k">difference between the sample means / independent samples</span><span class="v">difference of two sample means; independent samples, so the VARIANCES add: σ₁²/n₁ + σ₂²/n₂.</span></div>
<div class="kv"><span class="k">how large must the sample be</span><span class="v">solve for n from SE: n = (σ/SE)², rounded UP.</span></div>
<div class="kv"><span class="k">total, sum / proportion</span><span class="v">the total T: N(nμ, nσ²). The proportion p̂: N(p, p(1 − p)/n) when np ≥ 5 and n(1 − p) ≥ 5.</span></div>
</div>
<h3>A decision tree: what the problem gives, what you do</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Does it ask for a "point estimate", "unbiased", "MSE"?</div><div class="lz-nsub">Lesson 6.3: x̄, s², s, p̂; check E(θ̂) = θ; MSE = V + bias². No z, no table.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Does it ask for a "standard error" or a sample size?</div><div class="lz-nsub">SE = σ/√n (or s/√n when only data are given); n = (σ/SE)², rounded up. Still no table.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Does it ask for a PROBABILITY about a sample quantity?</div><div class="lz-nsub">Pick the right "standard deviation": mean σ/√n · sum σ√n · proportion √(p(1 − p)/n) · difference √(σ₁²/n₁ + σ₂²/n₂). Then z and Φ.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Check the conditions for "normal"</div><div class="lz-nsub">Normal population ⇒ true for every n. Otherwise you need n ≥ 30 (more if very skewed). Proportion ⇒ np ≥ 5 and n(1 − p) ≥ 5.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">True/false about the sampling distribution?</div><div class="lz-nsub">E(X̄) = μ and SD(X̄) = σ/√n are always true; the "bell shape" is only approximate, and only for large n or a normal population.</div></div></div>
</div>

<h3>Formula sheet for the whole chapter — each with its conditions</h3>
<div class="formula"><span class="lbl">Point estimates, bias, MSE (Montgomery 7.1)</span>x̄ = Σx<sub>i</sub> / n  ·  s² = Σ(x<sub>i</sub> − x̄)² / (n − 1)  ·  p̂ = X / n<br>bias(θ̂) = E(θ̂) − θ  ·  MSE(θ̂) = V(θ̂) + [bias(θ̂)]²</div>
<div class="formula"><span class="lbl">Sampling distribution of the mean and the CLT (Montgomery 7.2)</span>E(X̄) = μ  ·  V(X̄) = σ² / n  ·  SE = σ / √n<br>Z = (X̄ − μ) / (σ / √n) ≈ N(0, 1)  (normal population: true for every n; otherwise: n large, rule of thumb n ≥ 30)</div>
<div class="formula"><span class="lbl">Difference of two independent sample means (Montgomery 7.2)</span>X̄<sub>1</sub> − X̄<sub>2</sub> ≈ N( μ<sub>1</sub> − μ<sub>2</sub> , σ<sub>1</sub>² / n<sub>1</sub> + σ<sub>2</sub>² / n<sub>2</sub> )</div>
<table>
<thead><tr><th>Quantity</th><th>Mean</th><th>Standard deviation (what you divide by in z)</th><th>Conditions</th></tr></thead>
<tbody>
<tr><td>one observation X</td><td>μ</td><td>σ</td><td>normal population</td></tr>
<tr><td>sample mean X̄</td><td>μ</td><td>σ/√n</td><td>random sample; normal population or large n</td></tr>
<tr><td>total T = X₁ + … + X<sub>n</sub></td><td>nμ</td><td>σ√n</td><td>as above</td></tr>
<tr><td>sample proportion p̂</td><td>p</td><td>√(p(1 − p)/n)</td><td>np ≥ 5 and n(1 − p) ≥ 5</td></tr>
<tr><td>difference X̄₁ − X̄₂</td><td>μ₁ − μ₂</td><td>√(σ₁²/n₁ + σ₂²/n₂)</td><td>two independent samples; each normal or large n</td></tr>
<tr><td>estimated standard error</td><td>—</td><td>se(x̄) = s/√n; se(p̂) = √(p̂(1 − p̂)/n)</td><td>σ, p unknown</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Trap — "SE" and "σ" both appear in the problem.</strong> Real exams often give σ (or σ²) and n and then ask for the "standard error of the sample mean". The number σ sits right there and your hand may simply write σ as the answer. Rule: the SE of a mean is smaller than σ by exactly a factor of √n; if your answer equals σ or exceeds it, you forgot to divide by √n.</p></div>

<h3>1. Map: which exercise trains which section</h3>
<table>
<thead><tr><th>Exercise</th><th>Topic</th><th>Matches</th><th>Level</th></tr></thead>
<tbody>
<tr><td>1</td><td>Point estimates from data: x̄, s², s, se(x̄), p̂</td><td>Montgomery 7.1 · lesson 6.3</td><td>★</td></tr>
<tr><td>2</td><td>Unbiasedness, variance, MSE of three estimators</td><td>Montgomery 7.1 · lesson 6.3</td><td>★★</td></tr>
<tr><td>3</td><td>Standard error, sample size, "how many times more data"</td><td>Montgomery 7.1–7.2 · lessons 6.3, 6.4</td><td>★★</td></tr>
<tr><td>4</td><td>P(X̄ &gt; a), an interval, a reverse value — normal population</td><td>Montgomery 7.2 · lesson 6.4</td><td>★★</td></tr>
<tr><td>5</td><td>The CLT with an exponential population, versus the exact answer, true/false</td><td>Montgomery 7.2 · lesson 6.4</td><td>★★★</td></tr>
<tr><td>6</td><td>A total and a sample proportion</td><td>Montgomery 7.2 · lessons 6.4, 6.2</td><td>★★★</td></tr>
<tr><td>7</td><td>A difference of two sample means</td><td>Montgomery 7.2 · lesson 6.4</td><td>★★★</td></tr>
<tr><td>8</td><td>Synthesis, long English problem</td><td>Montgomery 7.1–7.2 · lessons 6.3, 6.4</td><td>★★★★</td></tr>
</tbody>
</table>

<h3>2. Starter code: the toolkit for every exercise</h3>
<p>Save it as <code>01-khoi-dau.py</code> and run <code>python3 01-khoi-dau.py</code> (Mac) or <code>py 01-khoi-dau.py</code> (Windows). Standard library only: <code>statistics.NormalDist</code> replaces the Φ table. Note that <code>NormalDist(mu, sigma)</code> takes the <strong>standard deviation</strong>, whereas Montgomery writes N(μ, σ²) with the <strong>variance</strong>.</p>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()

def se_mean(sigma, n):
    return sigma / math.sqrt(n)

def p_greater(mu, sigma, n, a):
    return 1 - Z.cdf((a - mu) / se_mean(sigma, n))

def p_less(mu, sigma, n, a):
    return Z.cdf((a - mu) / se_mean(sigma, n))

def p_between(mu, sigma, n, a, b):
    se = se_mean(sigma, n)
    return Z.cdf((b - mu) / se) - Z.cdf((a - mu) / se)

def se_diff(s1, n1, s2, n2):
    return math.sqrt(s1 ** 2 / n1 + s2 ** 2 / n2)

def n_for_se(sigma, se_target):
    return math.ceil((sigma / se_target) ** 2)

print("Bộ đồ nghề chạy thử với: RAM của một dịch vụ, mu = 512 MB, sigma = 40 MB")
print("SE khi n = 16:", se_mean(40, 16))
print("P(X̄ &gt; 520), n = 16:", round(p_greater(512, 40, 16, 520), 4))
print("P(X̄ &lt; 505), n = 16:", round(p_less(512, 40, 16, 505), 4))
print("P(500 &lt; X̄ &lt; 530), n = 16:", round(p_between(512, 40, 16, 500, 530), 4))
print("SE của hiệu (sigma1 = 6, n1 = 9; sigma2 = 10, n2 = 20):", se_diff(6, 9, 10, 20))
print("Cỡ mẫu để SE &lt;= 2 khi sigma = 40:", n_for_se(40, 2))</code></pre>
<div class="out">Bộ đồ nghề chạy thử với: RAM của một dịch vụ, mu = 512 MB, sigma = 40 MB
SE khi n = 16: 10.0
P(X̄ &gt; 520), n = 16: 0.2119
P(X̄ &lt; 505), n = 16: 0.242
P(500 &lt; X̄ &lt; 530), n = 16: 0.849
SE của hiệu (sigma1 = 6, n1 = 9; sigma2 = 10, n2 = 20): 3.0
Cỡ mẫu để SE &lt;= 2 khi sigma = 40: 400</div>
<p>These five functions are the whole "calculator" you need: <code>se_mean</code> (σ/√n), three probability functions for the sample mean, <code>se_diff</code> for a difference and <code>n_for_se</code> for the sample size (already rounded up). Work by hand first and use the code to check, never the other way round.</p>

<h3>3. The eight exercises</h3>
<p>Do them by hand on paper FIRST (one step per line: recognise the type, formula, substitute, conclude in words), then run Python to check. Every number in the problems is a made-up example. Round answers to 4 decimal places like the exam; look up z to two decimals (if the last digit differs from Python, write "difference due to rounding when reading the table").</p>

<h3>Exercise 1 — Point estimates from a small sample (Montgomery 7.1 · see lesson 6.3)</h3>
<p>The load times of a web page (seconds) in 8 random measurements are 2.1, 2.4, 1.9, 2.8, 2.2, 2.5, 2.0, 2.3. (a) Find the <em>point estimate</em> of the population mean μ. (b) Find the point estimate of the variance σ² and of the standard deviation σ. (c) Find the <em>estimated standard error</em> of x̄. (d) Find the point estimate of the proportion of loads slower than 2.3 seconds.</p>

<h3>Exercise 2 — Unbiasedness, variance, MSE (Montgomery 7.1 · see lesson 6.3)</h3>
<p>X₁, X₂, X₃ is a random sample from a population with E(X) = μ and V(X) = σ². Consider three estimators of μ: Θ̂₁ = (X₁ + X₂ + X₃)/3, Θ̂₂ = (X₁ + 2X₂ + X₃)/4, Θ̂₃ = (X₁ + X₂ + X₃)/4. (a) Which estimators are <em>unbiased</em>? (b) Find V of each in terms of σ²; among the unbiased ones, which is better? (c) With μ = 10 and σ² = 12, compute the bias, V and MSE of each. (d) Θ̂₃ has the smallest variance but the largest MSE — why?</p>

<h3>Exercise 3 — Standard error and sample size (Montgomery 7.1–7.2 · see lessons 6.3, 6.4)</h3>
<p>A population has <em>variance</em> 49. (a) For a random sample of n = 25, what is the standard error of the sample mean? (b) <em>How large must the sample be</em> for the standard error not to exceed 0.6? (c) If you currently have n = 49, what sample size makes the standard error exactly half as big? (d) A sample of n = 40 has s = 6.8; compute the estimated standard error of x̄.</p>

<h3>Exercise 4 — P(X̄ &gt; a), an interval and a reverse value, normal population (Montgomery 7.2 · see lesson 6.4)</h3>
<p>The memory (RAM) used by a service is normally distributed with μ = 512 MB and σ = 40 MB (made-up numbers). n = 16 measurement times are chosen at random. (a) Find P(X̄ &gt; 520). (b) Find P(500 &lt; X̄ &lt; 530). (c) <em>Above what value do 2.5% of the sample means fall?</em> (d) Compare (a) with the probability that ONE single measurement exceeds 520 MB.</p>

<h3>Exercise 5 — The CLT with a non-normal population (Montgomery 7.2 · see lesson 6.4)</h3>
<p>The waiting time at a dormitory canteen is exponentially distributed with mean 8 minutes (made-up), so σ = 8 (for an exponential distribution the standard deviation equals the mean — see <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-9-phan-phoi-mu">lesson 4.9</a>). A random sample of n = 64 waits is taken. (a) Use the CLT to find P(X̄ &gt; 9.5). (b) Find P(X̄ &lt; 7). (c) Find the probability that ONE wait exceeds 9.5 minutes. (d) True or false: (i) the 64 waits in the sample are approximately bell-shaped; (ii) X̄ is approximately normal; (iii) E(X̄) = 8; (iv) the standard deviation of X̄ is 8. (e) Would the CLT still be trustworthy for n = 5?</p>

<h3>Exercise 6 — A total and a sample proportion (Montgomery 7.2 · see lesson 6.4 and lesson 6.2)</h3>
<p>(a) The size of each upload by a user has μ = 3 MB and σ = 2 MB (not normal, made-up). For 100 independent uploads, find the probability that the <em>total</em> exceeds 320 MB, then restate the question in terms of the sample mean. (b) The proportion of visitors who register an account is p = 0.2 (made-up). For n = 100 visitors, find P(p̂ &gt; 0.27) with the normal approximation; check the conditions; compare with the exact binomial answer.</p>

<h3>Exercise 7 — A difference of two sample means (Montgomery 7.2 · see lesson 6.4)</h3>
<p>The battery lifetime (hours) of supplier A has σ<sub>A</sub> = 6 and that of supplier B has σ<sub>B</sub> = 10; both are normal (made-up). Two <em>independent</em> samples are taken: n<sub>A</sub> = 9 and n<sub>B</sub> = 20. (a) If μ<sub>A</sub> − μ<sub>B</sub> = 1.5, find the mean and standard deviation of X̄<sub>A</sub> − X̄<sub>B</sub>. (b) Find P(X̄<sub>A</sub> − X̄<sub>B</sub> &gt; 4.5). (c) If the two suppliers are in fact IDENTICAL (μ<sub>A</sub> = μ<sub>B</sub>), what is the probability that the two samples show an absolute gap of more than 4.5 hours by luck alone? And P(|X̄<sub>A</sub> − X̄<sub>B</sub>| &lt; 4.5)? (d) Point out three common WRONG methods and why one of them gives itself away.</p>

<h3>Exercise 8 — A long English problem, integrated (Montgomery 7.1–7.2 · see lessons 6.3, 6.4)</h3>
<p>Read carefully, then solve. The keywords were listed in the table at the start of the lesson.</p>
<blockquote><p>A software team compares two backends. The response time of the Node.js service (a right-skewed distribution) has mean 180 ms and standard deviation 36 ms; the response time of the Spring Boot service has mean 172 ms and standard deviation 27 ms (made-up numbers). Two independent random samples of n = 36 requests are taken, one from each service; X̄<sub>N</sub> and X̄<sub>S</sub> denote the sample means. (a) What is the standard error of X̄<sub>N</sub> and of X̄<sub>S</sub>? (b) What is the probability that the sample mean of the Node.js service exceeds 192 ms? (c) How large must the sample from the Node.js service be if we want the standard error of its sample mean to be at most 3 ms? (d) Find P(X̄<sub>N</sub> − X̄<sub>S</sub> &gt; 15.5). (e) Above what value do 2.5% of the differences X̄<sub>N</sub> − X̄<sub>S</sub> fall? (f) If both samples must have the same size n and the standard deviation of X̄<sub>N</sub> − X̄<sub>S</sub> must be at most 5 ms, what is the smallest n?</p></blockquote>
<p><strong>Keyword decoder:</strong> <em>right-skewed</em> = not normal, so you need n ≥ 30 to use the CLT (here n = 36 is enough); <em>standard error</em> = σ/√n; <em>exceeds</em> = right tail; <em>independent</em> = variances add; <em>at most</em> = "≤"; <em>smallest n</em> = round UP; <em>differences</em> = differences of two sample means.</p>

<h3>Hints — three levels, try first and open later</h3>
<p>Try on your own first. Only when stuck read level 1, then 2, then 3 (level 3 is close to the solution).</p>
<table><thead><tr><th>Exercise</th><th>Level 1 — direction</th><th>Level 2 — tool</th><th>Level 3 — near the solution</th></tr></thead><tbody>
<tr><td>2</td><td>Every estimator here is a sum of "coefficient times X"</td><td>E = μ · (sum of coefficients); V = σ² · (sum of squared coefficients)</td><td>Θ̂₃: coefficient sum 3/4, bias = −μ/4 = −2.5; MSE = V + bias²</td></tr>
<tr><td>3</td><td>The problem gives a variance, not a standard deviation</td><td>σ = √49 = 7; n = (σ/SE)²</td><td>(b) 7/0.6 = 11.67, squared gives 136.11, then round up</td></tr>
<tr><td>4</td><td>The subject is the sample MEAN, not one measurement</td><td>SE = 40/√16 = 10; z = (value − 512)/10</td><td>(c) c = 512 + 1.96 × 10; (d) use σ = 40 as the denominator</td></tr>
<tr><td>5</td><td>Exponential: σ = μ = 8</td><td>SE = 8/√64 = 1; z = 1.5 and −1</td><td>(d) E(X̄) and SD(X̄) are always right; the "bell shape" belongs to X̄, not to single observations</td></tr>
<tr><td>6</td><td>A total and a mean are the same event said two ways</td><td>T &gt; 320 ⇔ X̄ &gt; 3.2; SD(T) = σ√n = 20; for p̂: SE = √(0.2 × 0.8/100)</td><td>(a) z = (320 − 300)/20 = 1; (b) z = (0.27 − 0.2)/0.04 = 1.75</td></tr>
<tr><td>7</td><td>Add the variances of the two MEANS, not the σ's</td><td>V = 36/9 + 100/20; SD = √V</td><td>V = 9, SD = 3; (b) z = (4.5 − 1.5)/3; (c) z = 4.5/3 = 1.5, two tails</td></tr>
<tr><td>8</td><td>Do parts a–f one at a time, write units in ms</td><td>(d) V = 36²/36 + 27²/36; (f) V = (36² + 27²)/n</td><td>(d) SD = √56.25 = 7.5, E = 8, z = 1; (f) 2025/n ≤ 25</td></tr>
</tbody></table>

<h3>4. Marking: take-home part + in-class presentation (total 10 marks)</h3>
<p>The syllabus requires the in-class part of an Assignment to be at least 50% of the marks. The table follows that spirit: 4 marks at home, 6 marks in class.</p>
<table><thead><tr><th>Part</th><th>Criterion</th><th>Marks</th></tr></thead><tbody>
<tr><td>At home (4)</td><td>Correct answers, correct units and correct rounding in the 8 exercises</td><td>2.0</td></tr>
<tr><td>At home</td><td>One step per line: identify the subject, write the right SE, substitute, conclude in words</td><td>1.0</td></tr>
<tr><td>At home</td><td>Python check, output matches the hand calculation (or explains a rounding difference)</td><td>1.0</td></tr>
<tr><td>In class (6)</td><td>Explain the intuition of one exercise of your choice in your own words (why √n and not n, why variances add for a difference, why n − 1)</td><td>2.0</td></tr>
<tr><td>In class</td><td>Answer two "what if …" questions from the teacher (n times 4, a skewed population, a difference turned into a sum)</td><td>2.0</td></tr>
<tr><td>In class</td><td>Read the English problem (Exercise 8): point out the keywords that signal the type and the distractor options</td><td>1.0</td></tr>
<tr><td>In class</td><td>Spot a trap or an error in a classmate's work and correct it</td><td>1.0</td></tr>
</tbody></table>

<h3>🛠 Project milestone 5 — a "wire check" of the SE for your dataset</h3>
<p>This milestone applies to the Computer Project topic you registered in lesson 0.3 and to Milestones 1–4 (see <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-6-lab">lesson 5.6</a>). The idea: you have ONE dataset, but this chapter's theory is about what you would see if you sampled REPEATEDLY. To see it with your own eyes, treat your whole dataset as the "population" and draw many sub-samples from it. If the formula σ/√n is right, the standard deviation of the sample means must match it. The sample topic below is deliberately NOT one of the six suggested topics: it only shows the moves; its data are simulated (fixed random.seed).</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Choose the variable</span><span class="lz-d">Keep the variable X of Milestone 4; you need N ≥ 200 observations to call it a "population" (with fewer, sample WITH replacement and say so).</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">The "true" parameters</span><span class="lz-d">μ = mean, σ = population standard deviation (divide by N) of the whole dataset, and its skewness.</span></div><div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Repeated sampling</span><span class="lz-d">Three sizes n (for example 5, 20, 50), at least M = 1000 samples each; record the mean of the x̄, the SD of the x̄, compare with σ/√n.</span></div><div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Picture and probability</span><span class="lz-d">A "#" histogram of x̄ for the largest n; pick a threshold a and compare P(X̄ &gt; a) by the CLT with the counted fraction.</span></div><div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">One real sample + report</span><span class="lz-d">One sample n = 40: x̄, s, se(x̄). Write docs/milestone-5.md.</span></div></div>
<h3>✅ Required</h3>
<ol>
<li>Choose ONE variable X from your dataset (inherited from Milestone 4), N ≥ 200; state what X measures, the unit and the source. Compute μ, σ (divide by N, because this is the whole "population") and the skewness of X.</li>
<li>For three different sample sizes n (including one n ≥ 30), draw M ≥ 1000 random samples (<code>random.sample</code> each time, fixed <code>random.seed</code>). Tabulate: n, the mean of the x̄, the standard deviation of the x̄, σ/√n, the skewness of x̄. Explain in one sentence why column 2 is close to μ and why column 3 is close to column 4.</li>
<li>If n/N is not small (above roughly 5%), column 3 will be slightly SMALLER than σ/√n. Add a corrected column σ/√n · √((N − n)/(N − 1)) and say why it fits better.</li>
<li>Draw a "#" histogram of the x̄ for the largest n; compare the skewness of x̄ with that of X; say in words whether it is "close to normal yet".</li>
<li>Pick a threshold a (for example μ plus 1.5 SE) and compare P(X̄ &gt; a) by the CLT with the fraction of x̄ you counted above a.</li>
<li>Take ONE sample of size n = 40: report x̄, s, se(x̄) = s/√n and how far x̄ lies from the true μ (compared with se).</li>
<li>docs/milestone-5.md (1 page): the table from items 2–3, the picture from item 4, and ONE paragraph answering "does the formula σ/√n hold for my data, and from which n is x̄ close enough to normal?".</li>
</ol>
<h3>⭐ Stretch (optional)</h3>
<ul><li>Split the data into two natural groups (two weeks, two rooms, two types), sample repeatedly from each and check the formula SD(X̄₁ − X̄₂) = √(σ₁²/n₁ + σ₂²/n₂) by counting.</li><li>Replace "mean" by "median" and look at the SD of the sample median against σ/√n: does that formula still hold?</li></ul>
<h3>🧭 What this milestone means for each suggested topic</h3>
<table><thead><tr><th>Topic</th><th>Variable and "population" to use</th><th>What to watch for in repeated sampling</th></tr></thead><tbody>
<tr><td>API response time</td><td>Time (ms) of ≥ 200 requests in the log; "population" = the log of a whole day</td><td>Strongly right-skewed: see from which n the x̄ looks normal; consecutive requests may not be independent</td></tr>
<tr><td>Exam scores of a class</td><td>Scores of the whole course/cohort (≥ 200 students)</td><td>Often close to normal, so x̄ is normal from a small n; a ceiling or floor on marks can skew it</td></tr>
<tr><td>Rental room / ticket prices</td><td>Price (thousand VND) of ≥ 200 listings</td><td>Right-skewed by a few expensive rooms; compare the skewness of x̄ across n</td></tr>
<tr><td>Video views</td><td>Views of ≥ 200 videos</td><td>Extremely skewed: n = 50 may still not be enough; this is the most interesting case</td></tr>
<tr><td>Dormitory electricity</td><td>kWh per month of ≥ 200 rooms (or room × month)</td><td>Hot and cool months differ: beware of mixing two groups into a two-peaked "population"</td></tr>
<tr><td>Bus waiting time</td><td>Minutes waited, ≥ 200 trips</td><td>Close to exponential like Exercise 5; compare the real SE with σ/√n</td></tr>
<tr><td>Self-chosen topic</td><td>One variable with a unit, N ≥ 200</td><td>If N is too small, write in the README which part trains the equivalent skill</td></tr>
</tbody></table>
<h3>▶️ Minimal working example — sample topic "Delivery time of a small bubble-tea shop" (simulated data)</h3>
<p>X = delivery time (minutes) of 400 orders in one month; the program creates the right-skewed data itself (which you will NOT know for real data), treats all 400 orders as the "population", then does exactly the steps above. The output is pasted from the real run.</p>
<pre><code class="language-python">import math
import random
from statistics import mean, pstdev, stdev, NormalDist

Z = NormalDist()
random.seed(5602)

def skew(v):
    m = mean(v)
    s = pstdev(v)
    return sum(((x - m) / s) ** 3 for x in v) / len(v)

# SIMULATED data: delivery time (minutes) of 400 orders of a small bubble-tea shop in one month
orders = [round(12 + random.lognormvariate(2.0, 0.55), 1) for _ in range(400)]
N = len(orders)
mu = mean(orders)
sigma = pstdev(orders)
print("Quán trà sữa (dữ liệu mô phỏng): N =", N, "đơn, coi cả tháng là 'tổng thể'")
print("mu =", round(mu, 3), " sigma =", round(sigma, 3), " độ lệch (skew) =", round(skew(orders), 3))
print("--- bước 3: lấy lại mẫu nhiều lần, M = 2000 mẫu mỗi cỡ n ---")
print("  n | TB của x̄ | SD của x̄ | sigma/√n | có hiệu chỉnh hữu hạn | độ lệch của x̄")
M = 2000
means = {}
for n in (5, 20, 50):
    xs = [mean(random.sample(orders, n)) for _ in range(M)]
    means[n] = xs
    fpc = math.sqrt((N - n) / (N - 1))
    print(f"{n:3d} | {mean(xs):9.3f} | {stdev(xs):9.3f} | {sigma / math.sqrt(n):8.3f} | {sigma / math.sqrt(n) * fpc:21.3f} | {skew(xs):7.3f}")
print("--- histogram của x̄ khi n = 50 (mỗi # = 1% số mẫu), lớp rộng 1 phút ---")
lo = int(min(means[50]))
for a in range(lo, lo + 9):
    c = sum(1 for v in means[50] if a &lt;= v &lt; a + 1) / M * 100
    print(f"[{a:2d}, {a + 1:2d}) {c:5.1f}% " + "#" * round(c))
n = 50
a = mu + 1.5
se = sigma / math.sqrt(n)
print("--- bước 4: P(x̄ &gt; mu + 1.5) khi n = 50 ---")
print("CLT:", round(1 - Z.cdf((a - mu) / se), 4), " | thực nghiệm:", round(sum(1 for v in means[50] if v &gt; a) / M, 4))
print("--- bước 5: MỘT mẫu cụ thể n = 40 ---")
one = random.sample(orders, 40)
print("x̄ =", round(mean(one), 3), " s =", round(stdev(one), 3), " se(x̄) = s/√n =", round(stdev(one) / math.sqrt(40), 3))
print("x̄ lệch khỏi mu thật:", round(mean(one) - mu, 3), "phút")</code></pre>
<div class="out">Quán trà sữa (dữ liệu mô phỏng): N = 400 đơn, coi cả tháng là 'tổng thể'
mu = 20.924  sigma = 5.353  độ lệch (skew) = 2.215
--- bước 3: lấy lại mẫu nhiều lần, M = 2000 mẫu mỗi cỡ n ---
  n | TB của x̄ | SD của x̄ | sigma/√n | có hiệu chỉnh hữu hạn | độ lệch của x̄
  5 |    20.972 |     2.423 |    2.394 |                 2.382 |   0.992
 20 |    20.956 |     1.175 |    1.197 |                 1.168 |   0.451
 50 |    20.913 |     0.711 |    0.757 |                 0.709 |   0.305
--- histogram của x̄ khi n = 50 (mỗi # = 1% số mẫu), lớp rộng 1 phút ---
[18, 19)   0.1% 
[19, 20)  10.0% ##########
[20, 21)  46.9% ###############################################
[21, 22)  36.2% ####################################
[22, 23)   6.5% ######
[23, 24)   0.4% 
[24, 25)   0.0% 
[25, 26)   0.0% 
[26, 27)   0.0% 
--- bước 4: P(x̄ &gt; mu + 1.5) khi n = 50 ---
CLT: 0.0238  | thực nghiệm: 0.0235
--- bước 5: MỘT mẫu cụ thể n = 40 ---
x̄ = 20.803  s = 4.692  se(x̄) = s/√n = 0.742
x̄ lệch khỏi mu thật: -0.122 phút</div>
<p>Reading the result. (1) The data are clearly right-skewed (skewness 2.215). (2) The mean of the x̄ stays around 20.9 (μ = 20.924): x̄ is unbiased even though the population is skewed. (3) The "SD of x̄" column is close to σ/√n at n = 5 (2.423 versus 2.394) but at n = 50 it is 0.711, below σ/√n = 0.757; the corrected column, 0.709, fits. Reason: we draw 50 orders WITHOUT replacement from only 400 (n/N = 12.5%), so samples overlap more and x̄ wobbles less than the formula for independent observations. The real population of cuongthai.com is practically infinite, so no correction is needed there. (4) The skewness of x̄ falls 0.992 → 0.451 → 0.305 with n, and the histogram for n = 50 is already nearly symmetric. (5) The CLT gives P(X̄ &gt; μ + 1.5) = 0.0238, the count gives 0.0235: very close. (6) One concrete sample n = 40 gives x̄ = 20.803, off the true μ by −0.122 minutes, far smaller than se = 0.742: normal.</p>
<div class="callout ok"><p><strong>🎯 Done when</strong></p><ul><li>The table in step 3 has three values of n (one with n ≥ 30) and you can explain in words why the SD of x̄ is close to σ/√n.</li><li>You state clearly whether N/n is large enough to ignore the finite-population correction, and if not, that the corrected column fits better.</li><li>There is at least ONE picture (the histogram of x̄) with a sentence comparing its shape with the shape of X.</li><li>The report has ONE real sample with x̄, s, se(x̄) and a sentence on how far that x̄ can be trusted.</li></ul></div>
<h3>📤 Submit</h3>
<ul><li>repository link + commit/tag of this milestone (with the Python file and docs/milestone-5.md)</li><li>screenshot (or paste) of the table comparing the SD of x̄ with σ/√n, the histogram of x̄ and the CLT probability comparison</li></ul>
<p>Paste the repository link (and the commit or tag that completes this milestone) into the submission box below this lesson, tick the "Done when" items, then mark the milestone as done.</p>

<h3>✅ Reference solutions (read only after you have tried)</h3>
<p>Every solution follows the same mould: recognise the type → formula → substitute step by step → <strong>bold</strong> result → conclusion in words. After each exercise comes the Python code that really ran, and its output.</p>

<h3>Solution to Exercise 1</h3>
<p><strong>Recognise:</strong> "point estimate of the mean / variance" ⇒ x̄ and s² (divide by n − 1); "estimated standard error" ⇒ s/√n; a proportion ⇒ p̂ = X/n.</p>
<ol>
<li>Sum = 2.1 + 2.4 + 1.9 + 2.8 + 2.2 + 2.5 + 2.0 + 2.3 = 18.2. (a) x̄ = 18.2/8 = <strong>2.275 seconds</strong>.</li>
<li>Deviations x<sub>i</sub> − x̄: −0.175, 0.125, −0.375, 0.525, −0.075, 0.225, −0.275, 0.025 (they add to 0, a free self-check).</li>
<li>Σ(x<sub>i</sub> − x̄)² = 0.030625 + 0.015625 + 0.140625 + 0.275625 + 0.005625 + 0.050625 + 0.075625 + 0.000625 = 0.595.</li>
<li>(b) s² = 0.595/(8 − 1) = 0.595/7 = <strong>0.085 seconds²</strong>; s = √0.085 ≈ <strong>0.2915 seconds</strong>.</li>
<li>(c) se(x̄) = s/√n = 0.2915/√8 = 0.2915/2.8284 ≈ <strong>0.1031 seconds</strong>.</li>
<li>(d) Loads slower than 2.3 seconds: 2.4, 2.8, 2.5, that is 3 loads ⇒ p̂ = 3/8 = <strong>0.375</strong>. (A value exactly equal to 2.3 does not count as "slower".)</li>
</ol>
<p>Conclusion: a sample of 8 measurements gives the point estimate μ̂ = 2.275 s with a standard error of about 0.103 s, meaning another sample would give an x̄ off by about a tenth of a second. Common mistakes: dividing by n instead of n − 1 for s² (gives 0.0744, a familiar distractor); reporting s = 0.2915 as the "standard error" (that is the standard deviation of the data, not yet divided by √n).</p>
<pre><code class="language-python">import math
from statistics import mean, variance, stdev, pvariance

t = [2.1, 2.4, 1.9, 2.8, 2.2, 2.5, 2.0, 2.3]
n = len(t)
xbar = mean(t)
print("n =", n, " tổng =", round(sum(t), 4))
print("(a) x̄ =", round(xbar, 4))
print("    độ lệch từng giá trị:", [round(v - xbar, 3) for v in t])
ss = sum((v - xbar) ** 2 for v in t)
print("(b) Σ(x − x̄)² =", round(ss, 4))
print("    s² = Σ(x − x̄)² / (n − 1) =", round(ss / (n - 1), 4))
print("    kiểm bằng statistics.variance:", round(variance(t), 4))
print("    s =", round(stdev(t), 4))
print("    SAI nếu chia n: s² =", round(pvariance(t), 4))
print("(c) se(x̄) = s / √n =", round(stdev(t) / math.sqrt(n), 4))
dem = sum(1 for v in t if v &gt; 2.3)
print("(d) số lần tải &gt; 2.3 s:", dem, " p̂ =", dem / n)</code></pre>
<div class="out">n = 8  tổng = 18.2
(a) x̄ = 2.275
    độ lệch từng giá trị: [-0.175, 0.125, -0.375, 0.525, -0.075, 0.225, -0.275, 0.025]
(b) Σ(x − x̄)² = 0.595
    s² = Σ(x − x̄)² / (n − 1) = 0.085
    kiểm bằng statistics.variance: 0.085
    s = 0.2915
    SAI nếu chia n: s² = 0.0744
(c) se(x̄) = s / √n = 0.1031
(d) số lần tải &gt; 2.3 s: 3  p̂ = 0.375</div>

<h3>Solution to Exercise 2</h3>
<p><strong>Recognise:</strong> "unbiased", "MSE", estimators that are linear combinations of the X<sub>i</sub> ⇒ use the rule: if Θ̂ = Σc<sub>i</sub>X<sub>i</sub> then E(Θ̂) = μ · Σc<sub>i</sub> and V(Θ̂) = σ² · Σc<sub>i</sub>² (the X are independent).</p>
<ol>
<li>(a) Coefficient sums: Θ̂₁ has 1/3 + 1/3 + 1/3 = 1; Θ̂₂ has 1/4 + 2/4 + 1/4 = 1; Θ̂₃ has 1/4 + 1/4 + 1/4 = 3/4. <strong>Θ̂₁ and Θ̂₂ are unbiased</strong>; Θ̂₃ has E = 3μ/4, so it is biased downward.</li>
<li>(b) Σc²: Θ̂₁: 3 × (1/9) = 1/3 ⇒ V = σ²/3. Θ̂₂: 1/16 + 4/16 + 1/16 = 6/16 ⇒ V = 0.375σ². Θ̂₃: 3/16 ⇒ V = 0.1875σ². Between the two unbiased estimators, <strong>Θ̂₁ is better</strong> because V(Θ̂₁) = 0.3333σ² &lt; 0.375σ² = V(Θ̂₂).</li>
<li>(c) μ = 10, σ² = 12: Θ̂₁: bias 0, V = 4, MSE = <strong>4</strong>. Θ̂₂: bias 0, V = 4.5, MSE = <strong>4.5</strong>. Θ̂₃: E = 7.5 ⇒ bias = 7.5 − 10 = −2.5; V = 0.1875 × 12 = 2.25; MSE = 2.25 + (−2.5)² = 2.25 + 6.25 = <strong>8.5</strong>.</li>
<li>(d) Θ̂₃ wobbles least (V = 2.25) but leans by −2.5, and the bias is SQUARED (6.25), which swamps the variance part. The bias does not shrink when you take more observations, and the bias of Θ̂₃ is −μ/4, so it grows with μ.</li>
</ol>
<p><em>What if …?</em> If μ were only 2, the bias would be −0.5, and the MSE of Θ̂₃ would be 2.25 + 0.25 = 2.5, lower than the 4 of Θ̂₁: the biased estimator wins! But μ is exactly what we do not know, so you cannot choose an estimator based on it — that is why the textbook prefers "unbiased". A simulation of 100 000 samples confirms the three MSEs (4, 4.5, 8.5).</p>
<pre><code class="language-python">import random
from fractions import Fraction as F

mu, var = 10, 12
est = {
    "T1 = (X1 + X2 + X3) / 3": [F(1, 3), F(1, 3), F(1, 3)],
    "T2 = (X1 + 2*X2 + X3) / 4": [F(1, 4), F(2, 4), F(1, 4)],
    "T3 = (X1 + X2 + X3) / 4": [F(1, 4), F(1, 4), F(1, 4)],
}
print("mu =", mu, " sigma² =", var)
print("quy tắc: E = mu * (tổng hệ số);  V = sigma² * (tổng bình phương hệ số)")
rows = {}
for ten, c in est.items():
    tong = sum(c)
    e = mu * tong
    v = var * sum(x * x for x in c)
    bias = e - mu
    mse = v + bias ** 2
    rows[ten] = (c, e, v, bias, mse)
    print(ten)
    print("   tổng hệ số =", tong, " E =", float(e), " bias =", float(bias), " V =", float(v), " MSE =", float(mse))

random.seed(2)
M = 100000
print("--- mô phỏng", M, "mẫu N(10, 12) để kiểm MSE ---")
sd = var ** 0.5
tot = {k: 0.0 for k in est}
for _ in range(M):
    x = [random.gauss(mu, sd) for _ in range(3)]
    for ten, (c, e, v, b, m) in rows.items():
        val = sum(float(ci) * xi for ci, xi in zip(c, x))
        tot[ten] += (val - mu) ** 2
for ten in est:
    print(ten, " MSE mô phỏng =", round(tot[ten] / M, 3), " lý thuyết =", float(rows[ten][4]))
print("--- nếu μ nhỏ hơn thì cái chệch bớt thiệt: μ = 2 ---")
c3 = est["T3 = (X1 + X2 + X3) / 4"]
bias2 = 2 * sum(c3) - 2
v3 = var * sum(x * x for x in c3)
print("T3 với μ = 2: bias =", float(bias2), " MSE =", float(v3 + bias2 ** 2), " (so với T1: 4.0)")</code></pre>
<div class="out">mu = 10  sigma² = 12
quy tắc: E = mu * (tổng hệ số);  V = sigma² * (tổng bình phương hệ số)
T1 = (X1 + X2 + X3) / 3
   tổng hệ số = 1  E = 10.0  bias = 0.0  V = 4.0  MSE = 4.0
T2 = (X1 + 2*X2 + X3) / 4
   tổng hệ số = 1  E = 10.0  bias = 0.0  V = 4.5  MSE = 4.5
T3 = (X1 + X2 + X3) / 4
   tổng hệ số = 3/4  E = 7.5  bias = -2.5  V = 2.25  MSE = 8.5
--- mô phỏng 100000 mẫu N(10, 12) để kiểm MSE ---
T1 = (X1 + X2 + X3) / 3  MSE mô phỏng = 3.996  lý thuyết = 4.0
T2 = (X1 + 2*X2 + X3) / 4  MSE mô phỏng = 4.496  lý thuyết = 4.5
T3 = (X1 + X2 + X3) / 4  MSE mô phỏng = 8.527  lý thuyết = 8.5
--- nếu μ nhỏ hơn thì cái chệch bớt thiệt: μ = 2 ---
T3 với μ = 2: bias = -0.5  MSE = 2.5  (so với T1: 4.0)</div>

<h3>Solution to Exercise 3</h3>
<p><strong>Recognise:</strong> "variance 49" ⇒ σ = √49 = 7; "standard error of the sample mean" ⇒ σ/√n; "how large must the sample be" ⇒ n = (σ/SE)², rounded up.</p>
<ol>
<li>(a) SE = 7/√25 = 7/5 = <strong>1.4</strong>.</li>
<li>(b) n ≥ (7/0.6)² = (11.6667)² = 136.11 ⇒ <strong>n = 137</strong>. Check: n = 136 gives SE = 0.6002 &gt; 0.6 (not enough); n = 137 gives 0.5981 ≤ 0.6.</li>
<li>(c) n = 49 gives SE = 7/7 = 1. Half of that is 0.5 ⇒ n = (7/0.5)² = 14² = <strong>196</strong>, which is 4 times 49.</li>
<li>(d) se(x̄) = s/√n = 6.8/√40 = 6.8/6.3246 ≈ <strong>1.0752</strong>.</li>
</ol>
<p>Conclusion: SE falls like √n, so halving the SE needs four times the data (the table at the end of the program: n = 49 → 196 takes SE from 1.0 to 0.5). Common mistakes: 49/√25 = 9.8 (forgetting to take the root of the variance), rounding n down to 136, or 6.8/40 = 0.17 (forgetting the root of n).</p>
<pre><code class="language-python">import math

sigma2 = 49
sigma = math.sqrt(sigma2)
print("(a) σ² = 49 ⇒ σ =", sigma)
print("    n = 25: SE = σ/√n =", round(sigma / math.sqrt(25), 4))
x = (sigma / 0.6) ** 2
print("(b) SE ≤ 0.6: n ≥ (σ/SE)² =", round(x, 4), " ⇒ n =", math.ceil(x))
for n in (136, 137):
    print("    kiểm n =", n, ": SE =", round(sigma / math.sqrt(n), 4))
print("(c) n = 49 ⇒ SE =", sigma / 7, ";  muốn SE giảm một nửa (", sigma / 7 / 2, ") cần n =", (sigma / (sigma / 7 / 2)) ** 2)
print("(d) s = 6.8, n = 40: se(x̄) = s/√n =", round(6.8 / math.sqrt(40), 4))
print("    SAI nếu quên căn (6.8/40):", round(6.8 / 40, 4), "; SAI nếu lấy σ²/√n khi n = 25:", round(49 / math.sqrt(25), 4))
print("--- SE theo n ---")
for n in (1, 4, 16, 25, 49, 100, 196, 400):
    print(f"n = {n:3d}  SE = {sigma / math.sqrt(n):.4f}")</code></pre>
<div class="out">(a) σ² = 49 ⇒ σ = 7.0
    n = 25: SE = σ/√n = 1.4
(b) SE ≤ 0.6: n ≥ (σ/SE)² = 136.1111  ⇒ n = 137
    kiểm n = 136 : SE = 0.6002
    kiểm n = 137 : SE = 0.5981
(c) n = 49 ⇒ SE = 1.0 ;  muốn SE giảm một nửa ( 0.5 ) cần n = 196.0
(d) s = 6.8, n = 40: se(x̄) = s/√n = 1.0752
    SAI nếu quên căn (6.8/40): 0.17 ; SAI nếu lấy σ²/√n khi n = 25: 9.8
--- SE theo n ---
n =   1  SE = 7.0000
n =   4  SE = 3.5000
n =  16  SE = 1.7500
n =  25  SE = 1.4000
n =  49  SE = 1.0000
n = 100  SE = 0.7000
n = 196  SE = 0.5000
n = 400  SE = 0.3500</div>

<h3>Solution to Exercise 4</h3>
<p><strong>Recognise:</strong> "n = 16 … sample mean … exceeds" ⇒ sample mean, normal population so valid for every n, right tail; SE = σ/√n = 40/√16 = 10.</p>
<ol>
<li>(a) z = (520 − 512)/10 = 0.8; Φ(0.8) = 0.7881 ⇒ P(X̄ &gt; 520) = 1 − 0.7881 = <strong>0.2119</strong>.</li>
<li>(b) z₁ = (500 − 512)/10 = −1.2; z₂ = (530 − 512)/10 = 1.8. Φ(1.8) = 0.9641, Φ(−1.2) = 0.1151 ⇒ P = 0.9641 − 0.1151 = <strong>0.8490</strong>.</li>
<li>(c) 2.5% in the right tail ⇒ z<sub>0.025</sub> = 1.96 ⇒ c = 512 + 1.96 × 10 = <strong>531.6 MB</strong>.</li>
<li>(d) One measurement: z = (520 − 512)/40 = 0.2; P(X &gt; 520) = 1 − 0.5793 = <strong>0.4207</strong>.</li>
</ol>
<p>Conclusion: one measurement exceeding 520 MB is ordinary (42%), but the MEAN of 16 measurements exceeding 520 MB is only about 21%, and with n = 64 only 0.0548 (SE = 5, z = 1.6). An average is steadier than a single measurement. Common mistake in (a): using σ = 40 instead of 10, which gives exactly 0.4207, the answer of (d).</p>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()
mu, sigma, n = 512, 40, 16
se = sigma / math.sqrt(n)
print("SE = σ/√n =", se)
z = (520 - mu) / se
print("(a) z = (520 − 512)/10 =", z, " P(X̄ &gt; 520) = 1 − Φ(0.8) =", round(1 - Z.cdf(z), 4))
z1, z2 = (500 - mu) / se, (530 - mu) / se
print("(b) z1 =", z1, " z2 =", z2)
print("    Φ(z2) =", round(Z.cdf(z2), 5), " Φ(z1) =", round(Z.cdf(z1), 5))
print("    P(500 &lt; X̄ &lt; 530) =", round(Z.cdf(z2) - Z.cdf(z1), 4))
print("(c) z_0.025 =", round(Z.inv_cdf(0.975), 4), " c = μ + 1.96·SE =", round(mu + 1.96 * se, 2))
print("(d) MỘT quan sát: z = (520 − 512)/40 =", (520 - mu) / sigma, " P(X &gt; 520) =", round(1 - Z.cdf((520 - mu) / sigma), 4))
print("    SAI (dùng σ thay σ/√n cho trung bình): P =", round(1 - Z.cdf((520 - mu) / sigma), 4), "thay vì", round(1 - Z.cdf(z), 4))
print("    P(X̄ &gt; 520) nếu n = 64: SE =", sigma / 8, " P =", round(1 - Z.cdf((520 - mu) / (sigma / 8)), 4))</code></pre>
<div class="out">SE = σ/√n = 10.0
(a) z = (520 − 512)/10 = 0.8  P(X̄ &gt; 520) = 1 − Φ(0.8) = 0.2119
(b) z1 = -1.2  z2 = 1.8
    Φ(z2) = 0.96407  Φ(z1) = 0.11507
    P(500 &lt; X̄ &lt; 530) = 0.849
(c) z_0.025 = 1.96  c = μ + 1.96·SE = 531.6
(d) MỘT quan sát: z = (520 − 512)/40 = 0.2  P(X &gt; 520) = 0.4207
    SAI (dùng σ thay σ/√n cho trung bình): P = 0.4207 thay vì 0.2119
    P(X̄ &gt; 520) nếu n = 64: SE = 5.0  P = 0.0548</div>

<h3>Solution to Exercise 5</h3>
<p><strong>Recognise:</strong> exponential population (right-skewed), n = 64 ≥ 30, a question about the sample mean ⇒ the CLT with SE = σ/√n = 8/√64 = 1.</p>
<ol>
<li>(a) z = (9.5 − 8)/1 = 1.5 ⇒ P(X̄ &gt; 9.5) = 1 − 0.9332 = <strong>0.0668</strong> (the answer the exam picks).</li>
<li>(b) z = (7 − 8)/1 = −1 ⇒ P(X̄ &lt; 7) = Φ(−1) = <strong>0.1587</strong>.</li>
<li>(c) One wait: for an exponential distribution P(X &gt; x) = e<sup>−x/8</sup> (lesson 4.9) ⇒ P(X &gt; 9.5) = e<sup>−1.1875</sup> = <strong>0.3050</strong>. (We do not use the normal here because a single wait is NOT normal.)</li>
<li>(d) (i) <strong>False</strong>: the 64 individual waits are still right-skewed like the exponential population; the CLT is about X̄. (ii) <strong>True</strong> (approximately). (iii) <strong>True</strong>: E(X̄) = μ = 8 always holds. (iv) <strong>False</strong>: SD(X̄) = σ/√n = 1, not 8.</li>
<li>(e) With n = 5 an exponential population is still strongly skewed: the table at the end of the program gives CLT 0.3375 against exact 0.2935 — off by about four percentage points; n = 5 is below 30, do not trust it. The exact answer for n = 64 is 0.0726 (a sum of 64 exponentials is a Gamma distribution, reduced to a Poisson probability, see lesson 6.4): the CLT slightly UNDERestimates the right tail, in line with the right skew of the population.</li>
</ol>
<p>Conclusion: at n = 64 the CLT formula differs from the exact answer by about 0.006; the exam still picks 0.0668. If a problem says "normal population" or "large n" you do not need to know this exact answer, but knowing it tells you how far to trust the CLT.</p>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()

def exact_greater(mean_wait, n, a):
    lam_t = n * a / mean_wait
    return sum(math.exp(-lam_t + k * math.log(lam_t) - math.lgamma(k + 1)) for k in range(n))

def exact_less(mean_wait, n, a):
    return 1 - exact_greater(mean_wait, n, a)

mu = sigma = 8
n = 64
se = sigma / math.sqrt(n)
print("Tổng thể mũ, trung bình 8 phút ⇒ σ = 8; n = 64 ⇒ SE =", se)
z = (9.5 - mu) / se
print("(a) z =", z, " CLT: P(X̄ &gt; 9.5) =", round(1 - Z.cdf(z), 4), " | chính xác:", round(exact_greater(8, 64, 9.5), 4))
z = (7 - mu) / se
print("(b) z =", z, " CLT: P(X̄ &lt; 7) =", round(Z.cdf(z), 4), " | chính xác:", round(exact_less(8, 64, 7), 4))
print("--- cùng bài nhưng n nhỏ ---")
for m in (5, 16, 64, 256):
    s = sigma / math.sqrt(m)
    print(f"n = {m:3d}: CLT P(X̄ &gt; 9.5) = {1 - Z.cdf((9.5 - mu) / s):.4f}   chính xác = {exact_greater(8, m, 9.5):.4f}")
print("(c) MỘT lần chờ: P(X &gt; 9.5) = e^(−9.5/8) =", round(math.exp(-9.5 / 8), 4))</code></pre>
<div class="out">Tổng thể mũ, trung bình 8 phút ⇒ σ = 8; n = 64 ⇒ SE = 1.0
(a) z = 1.5  CLT: P(X̄ &gt; 9.5) = 0.0668  | chính xác: 0.0726
(b) z = -1.0  CLT: P(X̄ &lt; 7) = 0.1587  | chính xác: 0.158
--- cùng bài nhưng n nhỏ ---
n =   5: CLT P(X̄ &gt; 9.5) = 0.3375   chính xác = 0.2935
n =  16: CLT P(X̄ &gt; 9.5) = 0.2266   chính xác = 0.2148
n =  64: CLT P(X̄ &gt; 9.5) = 0.0668   chính xác = 0.0726
n = 256: CLT P(X̄ &gt; 9.5) = 0.0013   chính xác = 0.0022
(c) MỘT lần chờ: P(X &gt; 9.5) = e^(−9.5/8) = 0.305</div>

<h3>Solution to Exercise 6</h3>
<p><strong>Recognise:</strong> (a) "total" ⇒ T = X₁ + … + X<sub>100</sub>, n = 100 ≥ 30 so T is approximately normal; (b) "proportion" ⇒ p̂, SE = √(p(1 − p)/n).</p>
<ol>
<li>(a) E(T) = nμ = 100 × 3 = 300; V(T) = nσ² = 100 × 4 = 400 ⇒ SD(T) = σ√n = 20. z = (320 − 300)/20 = 1 ⇒ P(T &gt; 320) = 1 − 0.8413 = <strong>0.1587</strong>.</li>
<li>In terms of the mean: T &gt; 320 ⇔ X̄ &gt; 3.2; SE = 2/√100 = 0.2; z = (3.2 − 3)/0.2 = 1 ⇒ the same result <strong>0.1587</strong>.</li>
<li>(b) Conditions: np = 100 × 0.2 = 20 ≥ 5 and n(1 − p) = 80 ≥ 5 (satisfied). SE(p̂) = √(0.2 × 0.8/100) = √0.0016 = 0.04.</li>
<li>z = (0.27 − 0.2)/0.04 = 1.75 ⇒ P(p̂ &gt; 0.27) = 1 − Φ(1.75) = 1 − 0.9599 = <strong>0.0401</strong>.</li>
<li>The exact binomial answer: p̂ &gt; 0.27 ⇔ X ≥ 28 (28/100 = 0.28 &gt; 0.27 while 27/100 = 0.27 is not greater) ⇒ P(X ≥ 28) = 0.0342. With a continuity correction (using 27.5/100) you get 0.0304.</li>
</ol>
<p>Conclusion: a total and a mean are the same event said two ways and give the same probability; for the proportion, the normal approximation 0.0401 is a little higher than the exact 0.0342 because p̂ only takes the discrete values 0.27, 0.28, …. When the problem only asks for the "sampling distribution of p̂" (like the old lesson 6.2) and does not mention a continuity correction, the answer you should choose is 0.0401; use the continuity correction only when the problem says so (see <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-8-xap-xi-chuan-di-sau">lesson 4.8</a>). Common mistakes: using √(p/n) = 0.0447, or forgetting the root (0.0016).</p>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()
print("(a) tổng 100 lần upload: μ = 3, σ = 2")
mu, sigma, n = 3, 2, 100
print("    E(T) = nμ =", n * mu, " V(T) = nσ² =", n * sigma ** 2, " SD(T) = σ√n =", sigma * math.sqrt(n))
print("    P(T &gt; 320) =", round(1 - Z.cdf((320 - n * mu) / (sigma * math.sqrt(n))), 4))
print("    cùng việc theo trung bình: P(X̄ &gt; 3.2) =", round(1 - Z.cdf((3.2 - mu) / (sigma / math.sqrt(n))), 4))
print("(b) tỷ lệ đăng ký: p = 0.2, n = 100")
p, n = 0.2, 100
print("    np =", n * p, " n(1 − p) =", n * (1 - p), " (cả hai ≥ 5)")
se = math.sqrt(p * (1 - p) / n)
print("    SE(p̂) =", se)
z = (0.27 - p) / se
print("    z =", round(z, 4), " P(p̂ &gt; 0.27) ≈", round(1 - Z.cdf(z), 4))
exact = sum(math.comb(n, k) * p ** k * (1 - p) ** (n - k) for k in range(28, n + 1))
print("    chính xác (nhị thức, p̂ &gt; 0.27 ⇔ X ≥ 28):", round(exact, 4))
print("    có hiệu chỉnh liên tục (x = 27.5):", round(1 - Z.cdf((27.5 / n - p) / se), 4))
print("    SAI: dùng √(p/n) hay p(1−p)/n không căn:", round(math.sqrt(p / n), 4), round(p * (1 - p) / n, 4))</code></pre>
<div class="out">(a) tổng 100 lần upload: μ = 3, σ = 2
    E(T) = nμ = 300  V(T) = nσ² = 400  SD(T) = σ√n = 20.0
    P(T &gt; 320) = 0.1587
    cùng việc theo trung bình: P(X̄ &gt; 3.2) = 0.1587
(b) tỷ lệ đăng ký: p = 0.2, n = 100
    np = 20.0  n(1 − p) = 80.0  (cả hai ≥ 5)
    SE(p̂) = 0.04
    z = 1.75  P(p̂ &gt; 0.27) ≈ 0.0401
    chính xác (nhị thức, p̂ &gt; 0.27 ⇔ X ≥ 28): 0.0342
    có hiệu chỉnh liên tục (x = 27.5): 0.0304
    SAI: dùng √(p/n) hay p(1−p)/n không căn: 0.0447 0.0016</div>

<h3>Solution to Exercise 7</h3>
<p><strong>Recognise:</strong> "difference between the sample means", "independent" ⇒ X̄<sub>A</sub> − X̄<sub>B</sub> ≈ N(μ<sub>A</sub> − μ<sub>B</sub>, σ<sub>A</sub>²/n<sub>A</sub> + σ<sub>B</sub>²/n<sub>B</sub>); both battery populations are normal, so it holds for every n.</p>
<ol>
<li>V(X̄<sub>A</sub>) = 6²/9 = 36/9 = 4; V(X̄<sub>B</sub>) = 10²/20 = 100/20 = 5.</li>
<li>(a) E(X̄<sub>A</sub> − X̄<sub>B</sub>) = <strong>1.5</strong>; V = 4 + 5 = 9 ⇒ SD = <strong>3</strong> hours.</li>
<li>(b) z = (4.5 − 1.5)/3 = 1 ⇒ P = 1 − 0.8413 = <strong>0.1587</strong>.</li>
<li>(c) μ<sub>A</sub> = μ<sub>B</sub> ⇒ the mean of the difference is 0; z = 4.5/3 = 1.5. P(difference &gt; 4.5) = 1 − 0.9332 = 0.0668; two-sided: P(|difference| &gt; 4.5) = 2 × 0.0668 = <strong>0.1336</strong>; P(|difference| &lt; 4.5) = 1 − 0.1336 = <strong>0.8664</strong>.</li>
<li>(d) Three wrong methods: (1) SUBTRACT the variances: 4 − 5 = −1, a negative variance, absurd, so it gives itself away (check "a variance is not negative"); (2) ADD the two SEs: 2 + 2.2361 = 4.2361 gives z = 0.7082, P = 0.2394 (a tempting but wrong distractor: adding standard deviations is wrong, you must add VARIANCES); (3) forget to divide by n: √(36 + 100) = 11.6619, P = 0.3985.</li>
</ol>
<p>Conclusion: even two IDENTICAL suppliers have a 13.4% chance that two samples differ by more than 4.5 hours purely by luck — do not rush to "A is better than B" from one sample (that is why Chapter 8 of the web course (Montgomery Ch. 9) has hypothesis tests). As in lesson 6.4, variances add because two sources of noise pile up.</p>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()
s1, n1, s2, n2 = 6, 9, 10, 20
v1, v2 = s1 ** 2 / n1, s2 ** 2 / n2
print("V(X̄A) = 36/9 =", v1, " V(X̄B) = 100/20 =", v2)
var = v1 + v2
sd = math.sqrt(var)
print("(a) E(X̄A − X̄B) = 1.5;  V =", var, " SD =", sd)
print("(b) z = (4.5 − 1.5)/3 =", (4.5 - 1.5) / sd, " P(X̄A − X̄B &gt; 4.5) =", round(1 - Z.cdf((4.5 - 1.5) / sd), 4))
print("(c) nếu μA = μB: P(|X̄A − X̄B| &gt; 4.5) = 2·(1 − Φ(1.5)) =", round(2 * (1 - Z.cdf(4.5 / sd)), 4))
print("    P(|X̄A − X̄B| &lt; 4.5) =", round(2 * Z.cdf(4.5 / sd) - 1, 4))
print("(d) các cách SAI:")
print("    trừ phương sai:", v1 - v2, "(âm! phương sai không thể âm)")
print("    cộng hai SE:", round(math.sqrt(v1) + math.sqrt(v2), 4), " ⇒ P =", round(1 - Z.cdf(3 / (math.sqrt(v1) + math.sqrt(v2))), 4))
print("    dùng σ không chia n:", round(math.sqrt(s1 ** 2 + s2 ** 2), 4), " ⇒ P =", round(1 - Z.cdf(3 / math.sqrt(s1 ** 2 + s2 ** 2)), 4))</code></pre>
<div class="out">V(X̄A) = 36/9 = 4.0  V(X̄B) = 100/20 = 5.0
(a) E(X̄A − X̄B) = 1.5;  V = 9.0  SD = 3.0
(b) z = (4.5 − 1.5)/3 = 1.0  P(X̄A − X̄B &gt; 4.5) = 0.1587
(c) nếu μA = μB: P(|X̄A − X̄B| &gt; 4.5) = 2·(1 − Φ(1.5)) = 0.1336
    P(|X̄A − X̄B| &lt; 4.5) = 0.8664
(d) các cách SAI:
    trừ phương sai: -1.0 (âm! phương sai không thể âm)
    cộng hai SE: 4.2361  ⇒ P = 0.2394
    dùng σ không chia n: 11.6619  ⇒ P = 0.3985</div>

<h3>Solution to Exercise 8</h3>
<p><strong>Recognise:</strong> two independent populations, right-skewed but n = 36 ≥ 30 ⇒ use the CLT; (a)–(c) concern each sample mean, (d)–(f) the difference.</p>
<ol>
<li>(a) SE(X̄<sub>N</sub>) = 36/√36 = 36/6 = <strong>6 ms</strong>; SE(X̄<sub>S</sub>) = 27/6 = <strong>4.5 ms</strong>.</li>
<li>(b) z = (192 − 180)/6 = 2 ⇒ P(X̄<sub>N</sub> &gt; 192) = 1 − 0.9772 = <strong>0.0228</strong>.</li>
<li>(c) n ≥ (36/3)² = 12² = <strong>144</strong>.</li>
<li>(d) E(X̄<sub>N</sub> − X̄<sub>S</sub>) = 180 − 172 = 8; V = 36²/36 + 27²/36 = 1296/36 + 729/36 = 36 + 20.25 = 56.25; SD = √56.25 = 7.5. z = (15.5 − 8)/7.5 = 1 ⇒ P = 1 − 0.8413 = <strong>0.1587</strong>.</li>
<li>(e) 2.5% in the right tail ⇒ d = 8 + 1.96 × 7.5 = 8 + 14.7 = <strong>22.7 ms</strong>.</li>
<li>(f) V = (36² + 27²)/n = (1296 + 729)/n = 2025/n; SD ≤ 5 ⇔ 2025/n ≤ 25 ⇔ n ≥ 81 ⇒ <strong>n = 81</strong> (exactly 81, SD = 5.0000).</li>
</ol>
<p>Conclusion: even though the true mean of Node.js is 8 ms slower, there is still about a 16% chance that a pair of samples of 36 requests shows a gap of 15.5 ms or more. To make the measured gap "stable" (SD ≤ 5 ms) you need more than twice the data (81 instead of 36 per group). Part (f) comes out at exactly 81, so no rounding is needed; if it were fractional you would always round UP.</p>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()
muN, sN, muS, sS, n = 180, 36, 172, 27, 36
print("(a) SE(X̄N) = 36/√36 =", sN / math.sqrt(n), " SE(X̄S) = 27/√36 =", sS / math.sqrt(n))
print("(b) P(X̄N &gt; 192) = 1 − Φ(2) =", round(1 - Z.cdf((192 - muN) / (sN / math.sqrt(n))), 4))
print("(c) SE ≤ 3 ⇒ n ≥ (36/3)² =", (sN / 3) ** 2)
var = sN ** 2 / n + sS ** 2 / n
sd = math.sqrt(var)
print("(d) E(X̄N − X̄S) =", muN - muS, " V =", sN ** 2 / n, "+", sS ** 2 / n, "=", var, " SD =", sd)
print("    P(X̄N − X̄S &gt; 15.5) = 1 − Φ((15.5 − 8)/7.5) = 1 − Φ(1) =", round(1 - Z.cdf((15.5 - 8) / sd), 4))
print("(e) giá trị d sao cho 2.5% hiệu số vượt d: 8 + 1.96·7.5 =", round(8 + Z.inv_cdf(0.975) * sd, 2))
print("(f) n bằng nhau cho cả hai nhóm, SD(hiệu) ≤ 5: (1296 + 729)/n ≤ 25 ⇒ n ≥", (sN ** 2 + sS ** 2) / 25)
for m in (80, 81):
    print("    kiểm n =", m, ": SD =", round(math.sqrt((sN ** 2 + sS ** 2) / m), 4))</code></pre>
<div class="out">(a) SE(X̄N) = 36/√36 = 6.0  SE(X̄S) = 27/√36 = 4.5
(b) P(X̄N &gt; 192) = 1 − Φ(2) = 0.0228
(c) SE ≤ 3 ⇒ n ≥ (36/3)² = 144.0
(d) E(X̄N − X̄S) = 8  V = 36.0 + 20.25 = 56.25  SD = 7.5
    P(X̄N − X̄S &gt; 15.5) = 1 − Φ((15.5 − 8)/7.5) = 1 − Φ(1) = 0.1587
(e) giá trị d sao cho 2.5% hiệu số vượt d: 8 + 1.96·7.5 = 22.7
(f) n bằng nhau cho cả hai nhóm, SD(hiệu) ≤ 5: (1296 + 729)/n ≤ 25 ⇒ n ≥ 81.0
    kiểm n = 80 : SD = 5.0312
    kiểm n = 81 : SD = 5.0</div>

<h3>🐍 Cross-check by Monte Carlo simulation</h3>
<p>Every answer above is theory. The program below repeats four of the exercises by drawing tens of thousands of real samples and counting. If the count ≈ the theory, then both the formula and the hand calculation are right. Save it as <code>11-mo-phong-kiem.py</code> and run <code>python3 11-mo-phong-kiem.py</code> (Mac) or <code>py 11-mo-phong-kiem.py</code> (Windows).</p>
<pre><code class="language-python">import math
import random

random.seed(606)
M = 40000
print("Mô phỏng", M, "mẫu để kiểm bốn đáp số của phần lời giải")

n = 16
c = 0
for _ in range(M):
    xb = sum(random.gauss(512, 40) for _ in range(n)) / n
    if xb &gt; 520:
        c += 1
print("Bài 4(a): P(X̄ &gt; 520), N(512, 40²), n = 16:  mô phỏng", round(c / M, 4), " | lý thuyết 0.2119")

n = 64
c = 0
for _ in range(M):
    xb = sum(random.expovariate(1 / 8) for _ in range(n)) / n
    if xb &gt; 9.5:
        c += 1
print("Bài 5(a): P(X̄ &gt; 9.5), mũ trung bình 8, n = 64:  mô phỏng", round(c / M, 4), " | CLT 0.0668 | chính xác 0.0726")

c = 0
for _ in range(M):
    a = sum(random.gauss(0, 6) for _ in range(9)) / 9
    b = sum(random.gauss(0, 10) for _ in range(20)) / 20
    if a - b &gt; 4.5:
        c += 1
print("Bài 7(c): P(X̄A − X̄B &gt; 4.5) khi μA = μB:  mô phỏng", round(c / M, 4), " | lý thuyết", round(1 - 0.9331927987311419, 4))

c = 0
for _ in range(M):
    x = sum(random.gauss(180, 36) for _ in range(36)) / 36
    y = sum(random.gauss(172, 27) for _ in range(36)) / 36
    if x - y &gt; 15.5:
        c += 1
print("Bài 8(d): P(X̄N − X̄S &gt; 15.5):  mô phỏng", round(c / M, 4), " | lý thuyết 0.1587")</code></pre>
<div class="out">Mô phỏng 40000 mẫu để kiểm bốn đáp số của phần lời giải
Bài 4(a): P(X̄ &gt; 520), N(512, 40²), n = 16:  mô phỏng 0.2133  | lý thuyết 0.2119
Bài 5(a): P(X̄ &gt; 9.5), mũ trung bình 8, n = 64:  mô phỏng 0.073  | CLT 0.0668 | chính xác 0.0726
Bài 7(c): P(X̄A − X̄B &gt; 4.5) khi μA = μB:  mô phỏng 0.0671  | lý thuyết 0.0668
Bài 8(d): P(X̄N − X̄S &gt; 15.5):  mô phỏng 0.1609  | lý thuyết 0.1587</div>
<p>The four results agree with the theory within simulation noise (about 0.002–0.003 with 40 000 samples). Notice the Exercise 5(a) line: the simulation 0.073 is closer to the EXACT answer 0.0726 than to the CLT's 0.0668 — just as noted in the solution: the CLT is an approximation, slightly low in the right tail when the population is right-skewed.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a simulation does not "prove" the exam answer.</strong> A simulation only reassures you that your method is right; the exam always has a single answer by formula (0.0668, not 0.0726). Use simulation to CHECK, do not replace the hand solution by it, and remember that only a fixed <code>random.seed</code> makes the results repeatable.</p></div>

<h3>🚀 Stretch challenge</h3>
<p>For those who finish early. Two ideas, both outside the syllabus (not examined) but good for deep understanding.</p>
<ol>
<li><strong>Splitting a measuring budget.</strong> You have exactly 100 measurements to compare two machines; machine 1 has σ = 30, machine 2 has σ = 10. How should you split n₁ + n₂ = 100 so that the SD of the difference √(σ₁²/n₁ + σ₂²/n₂) is smallest? (Guess first, then run.)</li>
<li><strong>When the CLT does not apply.</strong> The Cauchy distribution has no mean (no finite μ). Does its sample mean "settle down" as n grows? Compare with the normal.</li>
</ol>
<pre><code class="language-python">import math
import random
from statistics import mean

print("Thử thách 1: chia 100 phép đo cho hai máy sao cho SD của hiệu nhỏ nhất")
s1, s2 = 30, 10
best = None
for n1 in range(1, 100):
    n2 = 100 - n1
    sd = math.sqrt(s1 ** 2 / n1 + s2 ** 2 / n2)
    if best is None or sd &lt; best[0]:
        best = (sd, n1, n2)
    if n1 in (10, 25, 50, 75, 90):
        print(f"n1 = {n1:2d}, n2 = {n2:2d}: SD(hiệu) = {sd:.4f}")
print("tốt nhất: n1 =", best[1], " n2 =", best[2], " SD =", round(best[0], 4))
print("tỉ lệ n1 : n2 =", best[1], ":", best[2], " | tỉ lệ sigma1 : sigma2 =", s1, ":", s2)

print()
print("Thử thách 2: trung bình của phân phối Cauchy KHÔNG ổn định khi n tăng")
random.seed(13)
def cauchy():
    return math.tan(math.pi * (random.random() - 0.5))
def gauss():
    return random.gauss(0, 1)
for n in (10, 1000, 100000):
    mc = [mean(cauchy() for _ in range(n)) for _ in range(5)]
    mg = [mean(gauss() for _ in range(n)) for _ in range(5)]
    print(f"n = {n:6d}")
    print("   Cauchy x̄:", [round(v, 2) for v in mc])
    print("   Chuẩn  x̄:", [round(v, 4) for v in mg])</code></pre>
<div class="out">Thử thách 1: chia 100 phép đo cho hai máy sao cho SD của hiệu nhỏ nhất
n1 = 10, n2 = 90: SD(hiệu) = 9.5452
n1 = 25, n2 = 75: SD(hiệu) = 6.1101
n1 = 50, n2 = 50: SD(hiệu) = 4.4721
n1 = 75, n2 = 25: SD(hiệu) = 4.0000
n1 = 90, n2 = 10: SD(hiệu) = 4.4721
tốt nhất: n1 = 75  n2 = 25  SD = 4.0
tỉ lệ n1 : n2 = 75 : 25  | tỉ lệ sigma1 : sigma2 = 30 : 10

Thử thách 2: trung bình của phân phối Cauchy KHÔNG ổn định khi n tăng
n =     10
   Cauchy x̄: [-0.49, -2.26, 1.51, 2.19, -0.46]
   Chuẩn  x̄: [0.42, -0.3348, 0.5705, -0.1915, 0.4693]
n =   1000
   Cauchy x̄: [-0.04, 0.24, -1.03, -0.06, 4.12]
   Chuẩn  x̄: [0.0601, 0.0115, -0.0214, -0.0223, -0.0012]
n = 100000
   Cauchy x̄: [3.84, 9.07, 0.24, 0.56, -2.23]
   Chuẩn  x̄: [0.0038, 0.0059, 0.0033, 0.004, 0.0]</div>
<p>Idea 1: the best split is 75 : 25, exactly the ratio σ₁ : σ₂ = 30 : 10; the "noisier" group gets measurements in proportion to σ (SD = 4.0000, better than the even split 4.4721). Idea 2: for the normal, x̄ shrinks toward 0 as n grows (0.0038, 0.0059, … at n = 100 000); for the Cauchy, x̄ at n = 100 000 still jumps around (3.84, 9.07, −2.23, …): the law of large numbers and the CLT need a finite μ and σ².</p>

<h3>🎯 From exercises to the exam room</h3>
<p><strong>(a) The question types of this chapter in PT/FE</strong> (drawn from real papers, described qualitatively):</p>
<ul>
<li><strong>Standard error of the sample mean</strong> given μ, σ or σ², and n. The problem often gives the <em>variance</em> to test whether you take the root; the distractors are σ²/n, an undivided σ, or σ/n.</li>
<li><strong>Finding the sample size</strong> so that the standard error equals a given value ("how large must the random sample be …"); the answer is an integer rounded UP.</li>
<li><strong>True/false about the sampling distribution of the mean</strong>: "the mean is always μ" (true), "the SD is always σ" (false, it is σ/√n), "the shape is always approximately normal" (false without a condition). The CLT fill-in-the-blank: "for sample sizes greater than 40 … approximately normal <em>regardless of the shape of the population</em>".</li>
<li><strong>Probability for a sample mean</strong>: P(X̄ &gt; a) or P(X̄ &lt; a) on a normal population, and the reverse form "above what value do 2.5% of the sample means fall" (use z<sub>0.025</sub> = 1.96).</li>
<li><strong>Difference of two sample means</strong>: two samples of different sizes from two normal populations with given variances, asking for P(X̄ − Ȳ &gt; a); you must add the variances.</li>
<li><strong>Point estimates</strong> of the mean, variance, standard deviation, proportion from a few numbers; and the concept of an unbiased estimator.</li>
</ul>
<p><strong>(b) Six exam-style multiple-choice questions</strong> (numbers differ from the real papers; every answer is checked by <code>12-de.py</code>):</p>
<p><strong>Question 1.</strong> A population has variance 81. For a random sample of n = 36, the standard error of the sample mean is: A. 2.25 · B. 1.5 · C. 9 · D. 0.25.</p>
<p><strong>Question 2.</strong> A random sample of n = 10 is drawn from a strongly right-skewed (exponential) population with mean μ and standard deviation σ. Which are true? (i) E(X̄) = μ. (ii) The standard deviation of X̄ is σ/√n. (iii) X̄ is approximately normal for every n. A. (i) only · B. (iii) only · C. (i) and (ii) only · D. All three.</p>
<p><strong>Question 3.</strong> A normal population has mean 75 and standard deviation 12. For a random sample of n = 36, P(X̄ &lt; 72) equals: A. 0.0668 · B. 0.4013 · C. 0.2266 · D. 0.9332.</p>
<p><strong>Question 4.</strong> A normal population has μ = 40 and σ = 15. A random sample of n = 25 is taken. Above what value do 5% of the sample means fall? (Use z<sub>0.05</sub> = 1.645.) A. 64.675 · B. 45.88 · C. 35.065 · D. 44.935.</p>
<p><strong>Question 5.</strong> X̄ is the mean of a sample of n = 16 from a normal population with variance 64; Ȳ is the mean of an independent sample of n = 25 from a normal population with variance 125; both populations have the same mean. P(X̄ − Ȳ &gt; 6) equals: A. 0.2525 · B. 0.0228 · C. 0.0783 · D. 0.3313.</p>
<p><strong>Question 6.</strong> The population variance is 100. What is the smallest sample size n so that the standard error of the sample mean is at most 1.6 (SE ≤ 1.6)? A. 7 · B. 39 · C. 63 · D. 40.</p>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()

def r(x):
    return round(x, 4)

print("Câu 1: σ² = 81, n = 36, sai số chuẩn của x̄")
sigma = math.sqrt(81)
print("  A 2.25 = σ²/n:", 81 / 36, "| B 1.5 = σ/√n:", sigma / math.sqrt(36), "| C 9 = σ:", sigma, "| D 0.25 = σ/n:", sigma / 36)
print("  đáp án: B")

print("Câu 2: mẫu ngẫu nhiên n = 10 từ tổng thể mũ; (i) E(x̄) = μ  (ii) SD(x̄) = σ/√n  (iii) x̄ xấp xỉ chuẩn với mọi n")
print("  (i) luôn đúng (đại số); (ii) luôn đúng (đại số, các quan sát độc lập); (iii) KHÔNG: n = 10 và tổng thể lệch mạnh")
print("  ví dụ độ lệch của x̄ = 2/√n =", r(2 / math.sqrt(10)), "(chuẩn thì bằng 0)")
print("  đáp án: C (chỉ (i) và (ii))")

print("Câu 3: μ = 75, σ = 12, n = 36, P(x̄ &lt; 72)")
se = 12 / math.sqrt(36)
print("  SE =", se, " z =", (72 - 75) / se)
print("  A 0.0668 = Φ(−1.5):", r(Z.cdf(-1.5)))
print("  B 0.4013 = dùng σ, z = −0.25:", r(Z.cdf((72 - 75) / 12)))
print("  C 0.2266 = dùng σ²/n = 4, z = −0.75:", r(Z.cdf((72 - 75) / (144 / 36))))
print("  D 0.9332 = 1 − Φ(−1.5), nhầm đuôi:", r(1 - Z.cdf(-1.5)))
print("  đáp án: A")

print("Câu 4: μ = 40, σ = 15, n = 25; giá trị c sao cho 5% các x̄ vượt c, z_0.05 = 1.645")
se = 15 / 5
print("  SE =", se)
print("  A 64.675 = 40 + 1.645·σ:", r(40 + 1.645 * 15))
print("  B 45.88 = 40 + 1.96·SE (hai phía):", r(40 + 1.96 * se))
print("  C 35.065 = 40 − 1.645·SE (đuôi trái):", r(40 - 1.645 * se))
print("  D 44.935 = 40 + 1.645·SE:", r(40 + 1.645 * se))
print("  đáp án: D")

print("Câu 5: x̄ (n = 16, σ² = 64) và ȳ (n = 25, σ² = 125), cùng μ, độc lập; P(x̄ − ȳ &gt; 6)")
v = 64 / 16 + 125 / 25
sd = math.sqrt(v)
print("  V =", 64 / 16, "+", 125 / 25, "=", v, " SD =", sd, " z =", 6 / sd)
print("  A 0.2525 = lấy 9 làm SD, z = 0.6667:", r(1 - Z.cdf(6 / v)))
print("  B 0.0228 = đúng:", r(1 - Z.cdf(6 / sd)))
sec = 8 / 4 + math.sqrt(125) / 5
print("  C 0.0783 = cộng hai SE =", r(sec), ":", r(1 - Z.cdf(6 / sec)))
sg = math.sqrt(64 + 125)
print("  D 0.3313 = quên chia n, SD =", r(sg), ":", r(1 - Z.cdf(6 / sg)))
print("  đáp án: B")

print("Câu 6: σ² = 100, cần SE ≤ 1.6, cỡ mẫu nhỏ nhất")
x = 100 / 1.6 ** 2
print("  n = σ²/SE² =", r(x), "⇒", math.ceil(x), "| SE tại 39:", r(10 / math.sqrt(39)), " tại 40:", r(10 / math.sqrt(40)))
print("  A 7 = σ/SE =", 10 / 1.6, "làm tròn lên:", math.ceil(10 / 1.6))
print("  B 39 = làm tròn xuống:", int(x))
print("  C 63 = σ²/SE =", 100 / 1.6, "làm tròn lên:", math.ceil(100 / 1.6))
print("  D 40 = đúng:", math.ceil(x))
print("  đáp án: D")</code></pre>
<div class="out">Câu 1: σ² = 81, n = 36, sai số chuẩn của x̄
  A 2.25 = σ²/n: 2.25 | B 1.5 = σ/√n: 1.5 | C 9 = σ: 9.0 | D 0.25 = σ/n: 0.25
  đáp án: B
Câu 2: mẫu ngẫu nhiên n = 10 từ tổng thể mũ; (i) E(x̄) = μ  (ii) SD(x̄) = σ/√n  (iii) x̄ xấp xỉ chuẩn với mọi n
  (i) luôn đúng (đại số); (ii) luôn đúng (đại số, các quan sát độc lập); (iii) KHÔNG: n = 10 và tổng thể lệch mạnh
  ví dụ độ lệch của x̄ = 2/√n = 0.6325 (chuẩn thì bằng 0)
  đáp án: C (chỉ (i) và (ii))
Câu 3: μ = 75, σ = 12, n = 36, P(x̄ &lt; 72)
  SE = 2.0  z = -1.5
  A 0.0668 = Φ(−1.5): 0.0668
  B 0.4013 = dùng σ, z = −0.25: 0.4013
  C 0.2266 = dùng σ²/n = 4, z = −0.75: 0.2266
  D 0.9332 = 1 − Φ(−1.5), nhầm đuôi: 0.9332
  đáp án: A
Câu 4: μ = 40, σ = 15, n = 25; giá trị c sao cho 5% các x̄ vượt c, z_0.05 = 1.645
  SE = 3.0
  A 64.675 = 40 + 1.645·σ: 64.675
  B 45.88 = 40 + 1.96·SE (hai phía): 45.88
  C 35.065 = 40 − 1.645·SE (đuôi trái): 35.065
  D 44.935 = 40 + 1.645·SE: 44.935
  đáp án: D
Câu 5: x̄ (n = 16, σ² = 64) và ȳ (n = 25, σ² = 125), cùng μ, độc lập; P(x̄ − ȳ &gt; 6)
  V = 4.0 + 5.0 = 9.0  SD = 3.0  z = 2.0
  A 0.2525 = lấy 9 làm SD, z = 0.6667: 0.2525
  B 0.0228 = đúng: 0.0228
  C 0.0783 = cộng hai SE = 4.2361 : 0.0783
  D 0.3313 = quên chia n, SD = 13.7477 : 0.3313
  đáp án: B
Câu 6: σ² = 100, cần SE ≤ 1.6, cỡ mẫu nhỏ nhất
  n = σ²/SE² = 39.0625 ⇒ 40 | SE tại 39: 1.6013  tại 40: 1.5811
  A 7 = σ/SE = 6.25 làm tròn lên: 7
  B 39 = làm tròn xuống: 39
  C 63 = σ²/SE = 62.5 làm tròn lên: 63
  D 40 = đúng: 40
  đáp án: D</div>
<table>
<thead><tr><th>Q</th><th>Answer</th><th>Short solution</th><th>Why the tempting distractors are wrong</th></tr></thead>
<tbody>
<tr><td>1</td><td><strong>B. 1.5</strong></td><td>σ = √81 = 9; SE = 9/√36 = 9/6 = 1.5.</td><td>A (2.25) = σ²/n: the variance was not rooted. C (9) = σ: not divided by √n. D (0.25) = σ/n: divided by n instead of √n.</td></tr>
<tr><td>2</td><td><strong>C. (i) and (ii) only</strong></td><td>(i) and (ii) are algebra, true for every n and every shape. (iii) needs large n: at n = 10 the skewness of X̄ is still 2/√10 = 0.6325 (0 for a normal).</td><td>D (all three) tempts because "CLT" sounds always true. B picks only the false statement. A misses (ii).</td></tr>
<tr><td>3</td><td><strong>A. 0.0668</strong></td><td>SE = 12/√36 = 2; z = (72 − 75)/2 = −1.5; Φ(−1.5) = 0.0668.</td><td>B (0.4013) uses σ = 12: z = −0.25. C (0.2266) uses σ²/n = 4: z = −0.75. D (0.9332) = 1 − 0.0668: wrong tail.</td></tr>
<tr><td>4</td><td><strong>D. 44.935</strong></td><td>SE = 15/√25 = 3; c = 40 + 1.645 × 3 = 44.935.</td><td>A (64.675) = 40 + 1.645 × 15: used σ. B (45.88) uses z<sub>0.025</sub> = 1.96 (two-sided) although the problem says 5% in one tail. C (35.065) is the left tail.</td></tr>
<tr><td>5</td><td><strong>B. 0.0228</strong></td><td>V = 64/16 + 125/25 = 4 + 5 = 9; SD = 3; z = 6/3 = 2; 1 − Φ(2) = 0.0228.</td><td>A (0.2525) takes 9 as the SD (no root). C (0.0783) adds the two SEs (2 + 2.2361 = 4.2361). D (0.3313) forgets to divide by n: √(64 + 125) = 13.7477.</td></tr>
<tr><td>6</td><td><strong>D. 40</strong></td><td>n = σ²/SE² = 100/1.6² = 100/2.56 = 39.0625 ⇒ 40. Check: n = 39 gives SE = 1.6013 &gt; 1.6; n = 40 gives 1.5811.</td><td>B (39) rounds down: SE is still above 1.6. C (63) = σ²/SE = 62.5 rounded: forgot to square the SE. A (7) = σ/SE = 6.25 rounded: forgot to square.</td></tr>
</tbody>
</table>
<p><strong>(c) Speed tips and self-checks:</strong> (1) If the problem gives a variance, take the root IMMEDIATELY to get σ. (2) The SE of a mean is always &lt; σ (when n &gt; 1); an answer ≥ σ is wrong. (3) A probability lies in [0, 1]; if a is above μ then P(X̄ &gt; a) &lt; 0.5. (4) The variance of a difference = the SUM of the two variances, never negative. (5) Finding n: put n back into SE and check it is ≤ the target, then round UP. (6) True/false: E(X̄) = μ and SD(X̄) = σ/√n are always true (random sample); the bell shape needs a condition.</p>
<p><strong>(d) Common traps:</strong> σ versus σ/√n; σ² versus σ; σ/n versus σ/√n; rounding n down; adding SEs instead of variances; left/right tail; using z<sub>0.025</sub> when the problem says 5% in one tail (and the reverse); thinking "n ≥ 30 makes the data normal" (it only makes X̄ nearly normal).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — changing the subject mid-way.</strong> Exercises 4(d) and 5(c) ask about ONE observation right next to a question about the mean. Some students use the formula of the previous part for the next one. Before each part ask yourself: "is this quantity a single measurement, the mean of n measurements, or a total?" — only then choose the denominator of z.</p></div>

<h3>How companies do it</h3>
<p>A very real example for software people: <strong>performance alerts based on the mean of a window of requests</strong>. Suppose (made-up numbers) an endpoint of cuongthai.com has a mean response time of 180 ms, a standard deviation of 120 ms and a strong right skew (most requests fast, a few very slow). Alerting on EVERY request would fire constantly; alerting on the mean of the last 100 requests is far steadier. Setting the threshold at μ + 3·SE applies lesson 6.4 directly.</p>
<pre><code class="language-python">import math
import random
from statistics import NormalDist

Z = NormalDist()
random.seed(1505)

# Latency model (made-up): 60 ms + exponential with mean 120 ms  ⇒ mu = 180 ms, sigma = 120 ms (right-skewed)
mu, sigma, n = 180, 120, 100
se = sigma / math.sqrt(n)
c = mu + 3 * se
print(f"Ngưỡng cảnh báo cho trung bình của {n} request: c = mu + 3·SE = {c} ms (SE = {se})")
print("Tỉ lệ báo động giả theo CLT (chuẩn):", round(1 - Z.cdf(3), 5))
M = 20000
alarm = 0
for _ in range(M):
    xb = sum(60 + random.expovariate(1 / 120) for _ in range(n)) / n
    if xb &gt; c:
        alarm += 1
print("Mô phỏng", M, "cửa sổ (hệ thống KHỎE):", alarm, "lần báo động giả ⇒", round(alarm / M, 5))
one = sum(1 for _ in range(200000) if 60 + random.expovariate(1 / 120) &gt; c) / 200000
print("Nếu báo động theo TỪNG request vượt", c, "ms: tỉ lệ vượt =", round(one, 4))
print("n nên chọn thế nào: SE theo n")
for m in (25, 100, 400):
    print(f"n = {m:3d}: SE = {sigma / math.sqrt(m):.1f} ms,  ngưỡng mu + 3·SE = {mu + 3 * sigma / math.sqrt(m):.1f} ms")</code></pre>
<div class="out">Ngưỡng cảnh báo cho trung bình của 100 request: c = mu + 3·SE = 216.0 ms (SE = 12.0)
Tỉ lệ báo động giả theo CLT (chuẩn): 0.00135
Mô phỏng 20000 cửa sổ (hệ thống KHỎE): 55 lần báo động giả ⇒ 0.00275
Nếu báo động theo TỪNG request vượt 216.0 ms: tỉ lệ vượt = 0.271
n nên chọn thế nào: SE theo n
n =  25: SE = 24.0 ms,  ngưỡng mu + 3·SE = 252.0 ms
n = 100: SE = 12.0 ms,  ngưỡng mu + 3·SE = 216.0 ms
n = 400: SE = 6.0 ms,  ngưỡng mu + 3·SE = 198.0 ms</div>
<p>Reading the result: SE = 120/√100 = 12 ms and the threshold is 216 ms. By the CLT the false-alarm rate is only about 0.00135 per window; a simulation with right-skewed data gives 0.00275, about twice as much: even at n = 100 the CLT slightly underestimates the right tail of a skewed population (as in lesson 6.4). But alerting on EACH request above 216 ms would flag about 27% of requests (roughly 27 in every 100), so the alert would fire constantly and be useless. Choosing n is a trade-off: a large n gives a small SE, a threshold closer to μ and more sensitivity (n = 400 gives a 198 ms threshold) but you must wait for more requests to get one data point.</p>
<p>Real tools: Excel (<code>AVERAGE</code>, <code>STDEV.S</code>, <code>NORM.S.DIST</code>), Python <code>statistics</code> as in this lesson, and SQL (<code>AVG</code>, <code>STDDEV_SAMP</code>, <code>COUNT</code> over a time window). A small caution: real response times are usually correlated in time (consecutive requests are not fully independent), so the true SE can be larger than σ/√n — check by using windows that are far apart.</p>

<h3>What the interviewer will ask</h3>
<ul>
<li><strong>"What is the difference between standard deviation and standard error?"</strong> — The standard deviation measures the spread of <em>individual observations</em>; the standard error is the standard deviation of <em>a statistic</em> (such as x̄), equal to σ/√n, so it is smaller and falls as n grows.</li>
<li><strong>"How much more data do I need to make the average twice as precise?"</strong> — FOUR times as much, because SE is proportional to 1/√n. That is why collecting more data has "diminishing returns".</li>
<li><strong>"My data are right-skewed; can I still use the mean and the normal formula?"</strong> — For the sample mean, yes when n is large enough thanks to the CLT (n ≥ 30 is a rule of thumb, more if strongly skewed); but say it is an approximation, and for skewed data also report the median or p95 (see lessons 5.3, 5.5).</li>
</ul>

<h3>★ Advanced / beyond the syllabus (not examined)</h3>
<ul>
<li><strong>Finite population correction.</strong> Sampling without replacement from a population of N items gives SD(X̄) = (σ/√n) · √((N − n)/(N − 1)). In Project milestone 5 with n/N = 12.5% you saw the corrected column 0.709 match the observed 0.711, while σ/√n = 0.757 is a little high. When N is huge compared with n this factor is ≈ 1 and is ignored.</li>
<li><strong>Optimal allocation of sample sizes.</strong> With n₁ + n₂ fixed, the SD of the difference is smallest when n₁ : n₂ = σ₁ : σ₂ (Challenge 1: 75 : 25 matches 30 : 10).</li>
<li><strong>When the CLT fails.</strong> If a population has no finite mean or variance (for example the Cauchy), the sample mean converges to nothing (Challenge 2).</li>
<li><strong>Bootstrap.</strong> Instead of relying on σ/√n, you can resample WITH replacement from your own sample to measure the wobble of any statistic — the spirit of Project milestone 5. To go deeper: Statistics &amp; Data Science <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-3-bootstrap">lesson 4.3 — Bootstrap</a>.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>You measure ping (ms) six times: 24, 31, 27, 29, 35, 26. Compute BY HAND (paper + pocket calculator) x̄, s (divide by n − 1) and se(x̄) = s/√n.</li>
<li>Suppose you know σ = 4 ms and μ = 28 ms. With n = 36 measurements, compute SE and then P(X̄ &gt; 29).</li>
<li>What n makes SE ≤ 0.5 when σ = 4?</li>
<li>Two independent groups, σ<sub>1</sub> = 4, n<sub>1</sub> = 36 and σ<sub>2</sub> = 6, n<sub>2</sub> = 36: compute the standard deviation of X̄<sub>1</sub> − X̄<sub>2</sub>.</li>
<li>Run the program below and compare each of your answers.</li>
</ol><p><strong>Done when:</strong> your hand calculation gives x̄ = 28.6667, s = 3.9328, se = 1.6055; SE = 0.6667 and P = 0.0668; n = 64; SD of the difference = 1.2019 — and you can explain in one sentence why in step 4 the variances add instead of subtract.</p></div>
<pre><code class="language-python">import math
from statistics import NormalDist, mean, stdev

Z = NormalDist()
ping = [24, 31, 27, 29, 35, 26]
n = len(ping)
print("Dữ liệu ping (ms):", ping)
print("1. x̄ =", round(mean(ping), 4), " s =", round(stdev(ping), 4), " se(x̄) =", round(stdev(ping) / math.sqrt(n), 4))
print("2. nếu σ = 4 ms (biết), n = 36: SE =", round(4 / 6, 4))
print("   P(x̄ &gt; 29) khi μ = 28:", round(1 - Z.cdf((29 - 28) / (4 / 6)), 4))
print("3. cỡ mẫu để SE ≤ 0.5 khi σ = 4:", math.ceil((4 / 0.5) ** 2))
print("4. hai nhóm: σ1 = 4, n1 = 36; σ2 = 6, n2 = 36 ⇒ SD(hiệu) =", round(math.sqrt(16 / 36 + 36 / 36), 4))</code></pre>
<div class="out">Dữ liệu ping (ms): [24, 31, 27, 29, 35, 26]
1. x̄ = 28.6667  s = 3.9328  se(x̄) = 1.6055
2. nếu σ = 4 ms (biết), n = 36: SE = 0.6667
   P(x̄ &gt; 29) khi μ = 28: 0.0668
3. cỡ mẫu để SE ≤ 0.5 khi σ = 4: 64
4. hai nhóm: σ1 = 4, n1 = 36; σ2 = 6, n2 = 36 ⇒ SD(hiệu) = 1.2019</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">point estimate</span><span class="v">one number computed from the sample to guess a parameter: x̄ guesses μ, s² guesses σ², p̂ guesses p.</span></div>
<div class="kv"><span class="k">unbiased, bias</span><span class="v">E(θ̂) = θ means unbiased; bias = E(θ̂) − θ. It is a "long-run average" property, not a guarantee for each sample.</span></div>
<div class="kv"><span class="k">standard error, SE</span><span class="v">the standard deviation of the estimator itself; for x̄ it is σ/√n (or s/√n when σ is unknown).</span></div>
<div class="kv"><span class="k">MSE (mean squared error)</span><span class="v">V(θ̂) + bias²: combines wobble and lean.</span></div>
<div class="kv"><span class="k">sampling distribution</span><span class="v">the distribution of a statistic when you repeat the sampling of size n many times.</span></div>
<div class="kv"><span class="k">Central Limit Theorem, CLT</span><span class="v">for large n, X̄ ≈ N(μ, σ²/n) whatever the shape of the population (condition: finite μ and σ²).</span></div>
<div class="kv"><span class="k">independent samples</span><span class="v">two samples unrelated to each other; then V(X̄₁ − X̄₂) = σ₁²/n₁ + σ₂²/n₂.</span></div>
<div class="kv"><span class="k">finite population correction</span><span class="v">(★) the factor √((N − n)/(N − 1)) when sampling without replacement from a small population.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Every Chapter 6 problem starts from the subject: one observation (σ), the mean (σ/√n), a total (σ√n), a proportion (√(p(1 − p)/n)) or a difference (√(σ₁²/n₁ + σ₂²/n₂)).</li>
<li>x̄, s² (divide by n − 1) and p̂ are unbiased estimators; MSE = V + bias², and a biased estimator can have a small MSE for some μ, but the textbook chooses "unbiased".</li>
<li>SE = σ/√n: to halve the SE you need FOUR times n; to find n use n = (σ/SE)² and round UP; if the problem gives a variance, take the root first.</li>
<li>E(X̄) = μ and SD(X̄) = σ/√n are always true; X̄ is only APPROXIMATELY normal, when the population is normal (every n) or n is large (CLT, rule of thumb n ≥ 30; more if strongly skewed).</li>
<li>For a difference of two independent sample means the VARIANCES add even though the operation is a subtraction; never add two SEs or subtract two variances.</li>
<li>Project milestone 5: treat the dataset as the population, sample repeatedly and watch the SD of x̄ match σ/√n (with a correction when n/N is large) and the shape of x̄ become more normal as n grows.</li>
</ul>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Python statistics — official documentation</span><span class="lc-sub">NormalDist, mean, variance, stdev, quantiles: every function used in this lesson.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Standard_error" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Standard error — Wikipedia</span><span class="lc-sub">The definition, the formula σ/√n and its variants, to get used to exam vocabulary.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Central_limit_theorem" target="_blank" rel="noopener">
  <span class="lc-ico">🔔</span>
  <span class="lc-body"><span class="lc-title">Central limit theorem — Wikipedia</span><span class="lc-sub">The precise statement, the conditions and illustrations of the CLT.</span></span>
</a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-2-clt">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Statistics &amp; Data Science — lesson 4.2: the CLT and the standard error</span><span class="lc-sub">To go deeper: simulating the CLT and the standard error with data-science tools.</span></span>
</a>
<a class="link-card" href="/exam?course=MAS291">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">MAS291 exam room</span><span class="lc-sub">Practise real PT/FE papers; pick the questions on the standard error and the sampling distribution of the mean.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 6 · Bài 6.5 · 🧪 Bài tập + 🛠 Mốc dự án 5 · Montgomery mục 7.1–7.2 — FLM buổi 31–32</span>
<h2>Tám bài tập gom cả chương 6 lại — và mốc dự án thứ năm: coi dữ liệu của bạn là một mẫu, rồi đo xem con số của bạn "rung" bao nhiêu</h2>
<p class="lead">Hai bài dạy trước cho bạn ba món: <strong>ước lượng điểm</strong> (x̄, s², p̂ và độ chệch), <strong>sai số chuẩn</strong> (σ/√n) và <strong>CLT</strong> (trung bình mẫu xấp xỉ chuẩn). Bài này bắt bạn dùng chúng CÙNG LÚC như đề thật: tám bài tập tăng dần độ khó (có một bài đề tiếng Anh dài), bảng chấm điểm, lời giải từng bước kèm Python chạy thật — rồi Mốc dự án 5, nơi bạn kiểm xem bộ dữ liệu Computer Project của mình có "tuân theo" công thức σ/√n hay không.</p>
<div class="callout ok"><strong>Phần này ứng với:</strong> Montgomery &amp; Runger chương 7 "Point Estimation of Parameters and Sampling Distributions" — mục <strong>7.1</strong> (ước lượng điểm, không chệch, sai số chuẩn, MSE) và mục <strong>7.2</strong> (phân phối mẫu và Định lý giới hạn trung tâm, phân phối của hiệu hai trung bình mẫu). FLM <strong>buổi 31–32</strong>, CLO6; trên web chương này đánh số là Chương 6 (web 6 = Montgomery 7). Tổng hợp từ: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-3-uoc-luong-diem">bài 6.3</a> (ước lượng điểm), <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-4-clt-di-sau">bài 6.4</a> (CLT đi sâu), và hai bài cũ <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-clt">6.1</a>, <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-phan-phoi-mau-ty-le-hieu">6.2</a> (tỷ lệ mẫu p̂ và hiệu). Đây là bài luyện cho Assignment 2 (phần làm ở nhà không quá 50% điểm, phần trên lớp ít nhất 50%) và cho Progress Test 2 (buổi 34, gồm chương web 4, 5, 6). Bài kế tiếp: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-6-quiz">6.6 — Kiểm tra chương 6</a>.</div>

<h3>0. Cách làm một bài chương 6 — năm bước, không bỏ bước nào</h3>
<p>Mọi bài của chương này (kể cả bài khó nhất) chạy cùng một dây chuyền. Sai gần như luôn nằm ở bước 1 và bước 3.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đọc CHỦ NGỮ của câu hỏi</span><span class="lz-d">Hỏi về MỘT quan sát, về TRUNG BÌNH mẫu, về TỔNG, về TỶ LỆ mẫu hay về HIỆU hai trung bình? Mỗi loại có một "độ lệch chuẩn" khác nhau.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Viết μ, σ, n ra giấy</span><span class="lz-d">Đề cho phương sai σ² thì khai căn ngay để có σ. Đơn vị đi kèm từng số.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Viết SE ĐÚNG LOẠI trước khi đụng tới z</span><span class="lz-d">Trung bình: σ/√n. Tổng: σ√n. Tỷ lệ: √(p(1 − p)/n). Hiệu: √(σ₁²/n₁ + σ₂²/n₂).</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chuẩn hoá, tra Φ, chọn ĐÚNG đuôi</span><span class="lz-d">z = (giá trị − trung bình) / SE. "Vượt" = đuôi phải = 1 − Φ(z); "dưới" = đuôi trái = Φ(z).</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Tự kiểm</span><span class="lz-d">SE phải nhỏ hơn σ khi n &gt; 1; xác suất nằm trong [0, 1]; phương sai không âm; dấu của z khớp với phía bất đẳng thức.</span></div>
</div>
<h3>Từ khoá tiếng Anh trong đề — gặp là biết dạng bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">point estimate (ước lượng điểm)</span><span class="v">đề muốn MỘT con số tính từ mẫu: trung bình → x̄; phương sai → s² (chia n − 1); độ lệch chuẩn → s; tỷ lệ → p̂ = X/n.</span></div>
<div class="kv"><span class="k">unbiased / bias (không chệch / độ chệch)</span><span class="v">tính E(ước lượng). Bằng tham số thì không chệch; bias = E(θ̂) − θ. Với tổ hợp tuyến tính: cộng các hệ số, bằng 1 là không chệch.</span></div>
<div class="kv"><span class="k">standard error of the sample mean</span><span class="v">σ/√n. Nếu đề chỉ có dữ liệu và nói <em>estimated</em> standard error thì dùng s/√n.</span></div>
<div class="kv"><span class="k">mean squared error, MSE</span><span class="v">MSE = V(θ̂) + bias². Không chệch thì MSE = V(θ̂).</span></div>
<div class="kv"><span class="k">a randomly selected … / an individual</span><span class="v">hỏi về MỘT quan sát ⇒ dùng σ (cần tổng thể chuẩn). Đây là mồi nhử để bạn dùng nhầm σ cho trung bình.</span></div>
<div class="kv"><span class="k">sample mean / the mean of a random sample of size n</span><span class="v">hỏi về trung bình mẫu ⇒ dùng SE = σ/√n.</span></div>
<div class="kv"><span class="k">exceeds, more than, at least / below, less than, at most</span><span class="v">đuôi phải / đuôi trái. Biến liên tục nên P(X̄ &gt; a) = P(X̄ ≥ a).</span></div>
<div class="kv"><span class="k">above what value do 2.5% of the sample means fall</span><span class="v">bài ngược: cho xác suất, tìm giá trị. c = μ + z<sub>0.025</sub> · SE với z<sub>0.025</sub> = 1.96.</span></div>
<div class="kv"><span class="k">regardless of the shape of the population</span><span class="v">dấu hiệu của CLT: tổng thể dạng gì cũng được, miễn n đủ lớn (quy ước n ≥ 30).</span></div>
<div class="kv"><span class="k">difference between the sample means / independent samples</span><span class="v">hiệu hai trung bình mẫu; mẫu độc lập nên PHƯƠNG SAI cộng: σ₁²/n₁ + σ₂²/n₂.</span></div>
<div class="kv"><span class="k">how large must the sample be</span><span class="v">giải ngược n từ SE: n = (σ/SE)², làm tròn LÊN.</span></div>
<div class="kv"><span class="k">total, sum / proportion</span><span class="v">tổng T: N(nμ, nσ²). Tỷ lệ p̂: N(p, p(1 − p)/n) khi np ≥ 5 và n(1 − p) ≥ 5.</span></div>
</div>
<h3>Cây chọn: đề cho gì thì làm gì</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Hỏi "ước lượng điểm", "không chệch", "MSE"?</div><div class="lz-nsub">Bài 6.3: x̄, s², s, p̂; kiểm E(θ̂) = θ; MSE = V + bias². Không cần z, không cần bảng.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Hỏi "sai số chuẩn" hoặc "cỡ mẫu"?</div><div class="lz-nsub">SE = σ/√n (hoặc s/√n khi chỉ có dữ liệu); n = (σ/SE)², làm tròn lên. Vẫn không cần bảng.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Hỏi XÁC SUẤT về một đại lượng của mẫu?</div><div class="lz-nsub">Chọn đúng "độ lệch chuẩn": trung bình σ/√n · tổng σ√n · tỷ lệ √(p(1 − p)/n) · hiệu √(σ₁²/n₁ + σ₂²/n₂). Rồi z và Φ.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm điều kiện của "chuẩn"</div><div class="lz-nsub">Tổng thể chuẩn ⇒ đúng với mọi n. Không chuẩn ⇒ cần n ≥ 30 (lệch mạnh thì cần hơn). Tỷ lệ ⇒ np ≥ 5 và n(1 − p) ≥ 5.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Hỏi "đúng/sai" về phân phối mẫu?</div><div class="lz-nsub">E(X̄) = μ và SD(X̄) = σ/√n luôn đúng; "hình chuẩn" chỉ xấp xỉ, và chỉ khi n lớn hoặc tổng thể chuẩn.</div></div></div>
</div>

<h3>Bảng công thức cả chương — mỗi công thức kèm điều kiện dùng</h3>
<div class="formula"><span class="lbl">Ước lượng điểm, độ chệch, MSE (Montgomery 7.1)</span>x̄ = Σx<sub>i</sub> / n  ·  s² = Σ(x<sub>i</sub> − x̄)² / (n − 1)  ·  p̂ = X / n<br>bias(θ̂) = E(θ̂) − θ  ·  MSE(θ̂) = V(θ̂) + [bias(θ̂)]²</div>
<div class="formula"><span class="lbl">Phân phối mẫu của trung bình và CLT (Montgomery 7.2)</span>E(X̄) = μ  ·  V(X̄) = σ² / n  ·  SE = σ / √n<br>Z = (X̄ − μ) / (σ / √n) ≈ N(0, 1)  (tổng thể chuẩn: đúng với mọi n; khác: n lớn, quy ước n ≥ 30)</div>
<div class="formula"><span class="lbl">Hiệu hai trung bình mẫu độc lập (Montgomery 7.2)</span>X̄<sub>1</sub> − X̄<sub>2</sub> ≈ N( μ<sub>1</sub> − μ<sub>2</sub> , σ<sub>1</sub>² / n<sub>1</sub> + σ<sub>2</sub>² / n<sub>2</sub> )</div>
<table>
<thead><tr><th>Đại lượng</th><th>Trung bình</th><th>Độ lệch chuẩn (cái để chia trong z)</th><th>Điều kiện</th></tr></thead>
<tbody>
<tr><td>một quan sát X</td><td>μ</td><td>σ</td><td>tổng thể chuẩn</td></tr>
<tr><td>trung bình mẫu X̄</td><td>μ</td><td>σ/√n</td><td>mẫu ngẫu nhiên; tổng thể chuẩn hoặc n lớn</td></tr>
<tr><td>tổng T = X₁ + … + X<sub>n</sub></td><td>nμ</td><td>σ√n</td><td>như trên</td></tr>
<tr><td>tỷ lệ mẫu p̂</td><td>p</td><td>√(p(1 − p)/n)</td><td>np ≥ 5 và n(1 − p) ≥ 5</td></tr>
<tr><td>hiệu X̄₁ − X̄₂</td><td>μ₁ − μ₂</td><td>√(σ₁²/n₁ + σ₂²/n₂)</td><td>hai mẫu độc lập; mỗi nhóm chuẩn hoặc n lớn</td></tr>
<tr><td>sai số chuẩn ước lượng</td><td>—</td><td>se(x̄) = s/√n; se(p̂) = √(p̂(1 − p̂)/n)</td><td>σ, p chưa biết</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "SE" và "σ" cùng có mặt trong đề.</strong> Đề thật hay cho cả σ (hoặc σ²) lẫn n rồi hỏi "standard error of the sample mean". Con số σ nằm sờ sờ đó rất dễ khiến tay bạn viết luôn σ làm đáp án. Luật: SE của trung bình luôn nhỏ hơn σ đúng √n lần; nếu đáp án của bạn bằng σ hoặc lớn hơn σ, bạn quên chia cho √n.</p></div>

<h3>1. Bản đồ: bài tập nào luyện mục nào</h3>
<table>
<thead><tr><th>Bài</th><th>Chủ đề</th><th>Ứng với</th><th>Mức</th></tr></thead>
<tbody>
<tr><td>1</td><td>Ước lượng điểm từ dữ liệu: x̄, s², s, se(x̄), p̂</td><td>Montgomery 7.1 · bài 6.3</td><td>★</td></tr>
<tr><td>2</td><td>Không chệch, phương sai, MSE của ba ước lượng</td><td>Montgomery 7.1 · bài 6.3</td><td>★★</td></tr>
<tr><td>3</td><td>Sai số chuẩn, cỡ mẫu, "gấp mấy lần dữ liệu"</td><td>Montgomery 7.1–7.2 · bài 6.3, 6.4</td><td>★★</td></tr>
<tr><td>4</td><td>P(X̄ &gt; a), khoảng, giá trị ngược — tổng thể chuẩn</td><td>Montgomery 7.2 · bài 6.4</td><td>★★</td></tr>
<tr><td>5</td><td>CLT với tổng thể mũ, so với đáp số chính xác, đúng/sai</td><td>Montgomery 7.2 · bài 6.4</td><td>★★★</td></tr>
<tr><td>6</td><td>Tổng và tỷ lệ mẫu</td><td>Montgomery 7.2 · bài 6.4, 6.2</td><td>★★★</td></tr>
<tr><td>7</td><td>Hiệu hai trung bình mẫu</td><td>Montgomery 7.2 · bài 6.4</td><td>★★★</td></tr>
<tr><td>8</td><td>Tổng hợp, đề tiếng Anh dài</td><td>Montgomery 7.1–7.2 · bài 6.3, 6.4</td><td>★★★★</td></tr>
</tbody>
</table>

<h3>2. Mã khởi đầu: bộ đồ nghề dùng cho mọi bài</h3>
<p>Lưu thành <code>01-khoi-dau.py</code> rồi chạy <code>python3 01-khoi-dau.py</code> (Mac) hoặc <code>py 01-khoi-dau.py</code> (Windows). Chỉ dùng thư viện chuẩn: <code>statistics.NormalDist</code> thay cho bảng Φ. Chú ý <code>NormalDist(mu, sigma)</code> nhận <strong>độ lệch chuẩn</strong>, còn Montgomery viết N(μ, σ²) với <strong>phương sai</strong>.</p>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()

def se_mean(sigma, n):
    return sigma / math.sqrt(n)

def p_greater(mu, sigma, n, a):
    return 1 - Z.cdf((a - mu) / se_mean(sigma, n))

def p_less(mu, sigma, n, a):
    return Z.cdf((a - mu) / se_mean(sigma, n))

def p_between(mu, sigma, n, a, b):
    se = se_mean(sigma, n)
    return Z.cdf((b - mu) / se) - Z.cdf((a - mu) / se)

def se_diff(s1, n1, s2, n2):
    return math.sqrt(s1 ** 2 / n1 + s2 ** 2 / n2)

def n_for_se(sigma, se_target):
    return math.ceil((sigma / se_target) ** 2)

print("Bộ đồ nghề chạy thử với: RAM của một dịch vụ, mu = 512 MB, sigma = 40 MB")
print("SE khi n = 16:", se_mean(40, 16))
print("P(X̄ &gt; 520), n = 16:", round(p_greater(512, 40, 16, 520), 4))
print("P(X̄ &lt; 505), n = 16:", round(p_less(512, 40, 16, 505), 4))
print("P(500 &lt; X̄ &lt; 530), n = 16:", round(p_between(512, 40, 16, 500, 530), 4))
print("SE của hiệu (sigma1 = 6, n1 = 9; sigma2 = 10, n2 = 20):", se_diff(6, 9, 10, 20))
print("Cỡ mẫu để SE &lt;= 2 khi sigma = 40:", n_for_se(40, 2))</code></pre>
<div class="out">Bộ đồ nghề chạy thử với: RAM của một dịch vụ, mu = 512 MB, sigma = 40 MB
SE khi n = 16: 10.0
P(X̄ &gt; 520), n = 16: 0.2119
P(X̄ &lt; 505), n = 16: 0.242
P(500 &lt; X̄ &lt; 530), n = 16: 0.849
SE của hiệu (sigma1 = 6, n1 = 9; sigma2 = 10, n2 = 20): 3.0
Cỡ mẫu để SE &lt;= 2 khi sigma = 40: 400</div>
<p>Năm hàm này là toàn bộ "máy tính" bạn cần: <code>se_mean</code> (σ/√n), ba hàm xác suất cho trung bình mẫu, <code>se_diff</code> cho hiệu và <code>n_for_se</code> cho cỡ mẫu (đã làm tròn lên). Cố tình làm tay trước, dùng mã để kiểm, đừng đảo ngược.</p>

<h3>3. Tám bài tập</h3>
<p>Làm tay trên giấy TRƯỚC (mỗi bước một dòng: nhận diện dạng, công thức, thay số, kết luận bằng lời), rồi chạy Python kiểm. Mọi số trong đề là ví dụ tự đặt. Đáp số làm tròn 4 chữ số thập phân như đề thi; tra bảng z hai chữ số (nếu lệch chữ số cuối so với Python thì ghi chú "lệch do làm tròn khi tra bảng").</p>

<h3>Bài 1 — Ước lượng điểm từ một mẫu nhỏ (Montgomery 7.1 · xem bài 6.3)</h3>
<p>Thời gian tải một trang web (giây) của 8 lần đo ngẫu nhiên là 2.1, 2.4, 1.9, 2.8, 2.2, 2.5, 2.0, 2.3. (a) Tìm <em>point estimate</em> của trung bình tổng thể μ. (b) Tìm point estimate của phương sai σ² và của độ lệch chuẩn σ. (c) Tìm <em>estimated standard error</em> của x̄. (d) Tìm point estimate của tỷ lệ các lần tải chậm hơn 2.3 giây.</p>

<h3>Bài 2 — Không chệch, phương sai, MSE (Montgomery 7.1 · xem bài 6.3)</h3>
<p>X₁, X₂, X₃ là mẫu ngẫu nhiên từ tổng thể có E(X) = μ và V(X) = σ². Xét ba ước lượng của μ: Θ̂₁ = (X₁ + X₂ + X₃)/3, Θ̂₂ = (X₁ + 2X₂ + X₃)/4, Θ̂₃ = (X₁ + X₂ + X₃)/4. (a) Ước lượng nào <em>unbiased</em>? (b) Tìm V của từng ước lượng theo σ²; trong các ước lượng không chệch, cái nào tốt hơn? (c) Với μ = 10 và σ² = 12, tính bias, V và MSE của từng cái. (d) Θ̂₃ có phương sai nhỏ nhất nhưng MSE lớn nhất — vì sao?</p>

<h3>Bài 3 — Sai số chuẩn và cỡ mẫu (Montgomery 7.1–7.2 · xem bài 6.3, 6.4)</h3>
<p>Một tổng thể có <em>variance</em> 49. (a) Với mẫu ngẫu nhiên n = 25, sai số chuẩn của trung bình mẫu là bao nhiêu? (b) <em>How large must the sample be</em> để sai số chuẩn không vượt quá 0.6? (c) Nếu hiện có n = 49, cần cỡ mẫu bao nhiêu để sai số chuẩn giảm đúng một nửa? (d) Một mẫu n = 40 có s = 6.8; tính estimated standard error của x̄.</p>

<h3>Bài 4 — P(X̄ &gt; a), khoảng và giá trị ngược, tổng thể chuẩn (Montgomery 7.2 · xem bài 6.4)</h3>
<p>Bộ nhớ RAM mà một dịch vụ dùng có phân phối chuẩn với μ = 512 MB, σ = 40 MB (số giả định). Lấy ngẫu nhiên n = 16 thời điểm đo. (a) Tính P(X̄ &gt; 520). (b) Tính P(500 &lt; X̄ &lt; 530). (c) <em>Above what value do 2.5% of the sample means fall?</em> (d) So sánh (a) với xác suất để MỘT lần đo đơn lẻ vượt 520 MB.</p>

<h3>Bài 5 — CLT với tổng thể không chuẩn (Montgomery 7.2 · xem bài 6.4)</h3>
<p>Thời gian chờ ở căng-tin ký túc xá có phân phối mũ với trung bình 8 phút (số giả định), nên σ = 8 (với phân phối mũ, độ lệch chuẩn bằng trung bình — xem <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-9-phan-phoi-mu">bài 4.9</a>). Lấy mẫu ngẫu nhiên n = 64 lần chờ. (a) Dùng CLT tính P(X̄ &gt; 9.5). (b) Tính P(X̄ &lt; 7). (c) Xác suất để MỘT lần chờ vượt 9.5 phút. (d) Đúng hay sai: (i) 64 giá trị chờ trong mẫu xấp xỉ có hình chuẩn; (ii) X̄ xấp xỉ chuẩn; (iii) E(X̄) = 8; (iv) độ lệch chuẩn của X̄ là 8. (e) Với n = 5 thì CLT còn đáng tin không?</p>

<h3>Bài 6 — Tổng và tỷ lệ mẫu (Montgomery 7.2 · xem bài 6.4 và bài 6.2)</h3>
<p>(a) Dung lượng mỗi lần upload của người dùng có μ = 3 MB và σ = 2 MB (phân phối không chuẩn, số giả định). Trong 100 lần upload độc lập, tính xác suất <em>total</em> vượt 320 MB, rồi nói lại câu hỏi đó theo trung bình mẫu. (b) Tỷ lệ khách truy cập đăng ký tài khoản là p = 0.2 (số giả định). Với n = 100 khách, tính P(p̂ &gt; 0.27) bằng xấp xỉ chuẩn; kiểm điều kiện; so với đáp số nhị thức chính xác.</p>

<h3>Bài 7 — Hiệu hai trung bình mẫu (Montgomery 7.2 · xem bài 6.4)</h3>
<p>Tuổi thọ pin (giờ) của nhà cung cấp A có σ<sub>A</sub> = 6, của nhà cung cấp B có σ<sub>B</sub> = 10; cả hai chuẩn (số giả định). Lấy hai mẫu <em>independent</em>: n<sub>A</sub> = 9 và n<sub>B</sub> = 20. (a) Nếu μ<sub>A</sub> − μ<sub>B</sub> = 1.5, tìm trung bình và độ lệch chuẩn của X̄<sub>A</sub> − X̄<sub>B</sub>. (b) Tính P(X̄<sub>A</sub> − X̄<sub>B</sub> &gt; 4.5). (c) Nếu thật ra hai nhà cung cấp GIỐNG HỆT nhau (μ<sub>A</sub> = μ<sub>B</sub>), xác suất để hai mẫu cho thấy chênh lệch tuyệt đối vượt 4.5 giờ chỉ do may rủi là bao nhiêu? và P(|X̄<sub>A</sub> − X̄<sub>B</sub>| &lt; 4.5)? (d) Chỉ ra ba cách làm SAI hay gặp và vì sao một trong số chúng tự lộ ra là sai.</p>

<h3>Bài 8 — Đề tiếng Anh dài, tổng hợp (Montgomery 7.1–7.2 · xem bài 6.3, 6.4)</h3>
<p>Đọc kỹ rồi làm. Từ khoá đã gạch ở bảng đầu bài.</p>
<blockquote><p>A software team compares two backends. The response time of the Node.js service (a right-skewed distribution) has mean 180 ms and standard deviation 36 ms; the response time of the Spring Boot service has mean 172 ms and standard deviation 27 ms (made-up numbers). Two independent random samples of n = 36 requests are taken, one from each service; X̄<sub>N</sub> and X̄<sub>S</sub> denote the sample means. (a) What is the standard error of X̄<sub>N</sub> and of X̄<sub>S</sub>? (b) What is the probability that the sample mean of the Node.js service exceeds 192 ms? (c) How large must the sample from the Node.js service be if we want the standard error of its sample mean to be at most 3 ms? (d) Find P(X̄<sub>N</sub> − X̄<sub>S</sub> &gt; 15.5). (e) Above what value do 2.5% of the differences X̄<sub>N</sub> − X̄<sub>S</sub> fall? (f) If both samples must have the same size n and the standard deviation of X̄<sub>N</sub> − X̄<sub>S</sub> must be at most 5 ms, what is the smallest n?</p></blockquote>
<p><strong>Gỡ từ khoá:</strong> <em>right-skewed</em> = lệch phải (không chuẩn, nên cần n ≥ 30 để dùng CLT: ở đây n = 36 đủ); <em>standard error</em> = σ/√n; <em>exceeds</em> = đuôi phải; <em>independent</em> = phương sai cộng; <em>at most</em> = "≤"; <em>smallest n</em> = làm tròn lên; <em>differences</em> = hiệu hai trung bình mẫu.</p>

<h3>Gợi ý — ba bậc, thử trước rồi mới mở</h3>
<p>Tự làm trước. Kẹt mới đọc bậc 1, rồi 2, rồi 3 (bậc 3 gần lời giải).</p>
<table><thead><tr><th>Bài</th><th>Bậc 1 — hướng nghĩ</th><th>Bậc 2 — công cụ</th><th>Bậc 3 — gần lời giải</th></tr></thead><tbody>
<tr><td>2</td><td>Mọi ước lượng ở đây đều là "hệ số nhân X" cộng lại</td><td>E = μ · (tổng hệ số); V = σ² · (tổng bình phương hệ số)</td><td>Θ̂₃: tổng hệ số 3/4, bias = −μ/4 = −2.5; MSE = V + bias²</td></tr>
<tr><td>3</td><td>Đề cho phương sai, không phải độ lệch chuẩn</td><td>σ = √49 = 7; n = (σ/SE)²</td><td>(b) 7/0.6 = 11.67, bình phương ra 136.11, rồi làm tròn lên</td></tr>
<tr><td>4</td><td>Chủ ngữ là TRUNG BÌNH mẫu, không phải một lần đo</td><td>SE = 40/√16 = 10; z = (giá trị − 512)/10</td><td>(c) c = 512 + 1.96 × 10; (d) dùng σ = 40 làm mẫu số</td></tr>
<tr><td>5</td><td>Phân phối mũ: σ = μ = 8</td><td>SE = 8/√64 = 1; z = 1.5 và −1</td><td>(d) E(X̄) và SD(X̄) luôn đúng; "hình chuẩn" chỉ cho X̄, không cho từng quan sát</td></tr>
<tr><td>6</td><td>Tổng và trung bình là cùng một sự kiện nói hai kiểu</td><td>T &gt; 320 ⇔ X̄ &gt; 3.2; SD(T) = σ√n = 20; p̂: SE = √(0.2 × 0.8/100)</td><td>(a) z = (320 − 300)/20 = 1; (b) z = (0.27 − 0.2)/0.04 = 1.75</td></tr>
<tr><td>7</td><td>Cộng phương sai của hai TRUNG BÌNH, không cộng σ</td><td>V = 36/9 + 100/20; SD = √V</td><td>V = 9, SD = 3; (b) z = (4.5 − 1.5)/3; (c) z = 4.5/3 = 1.5, hai đuôi</td></tr>
<tr><td>8</td><td>Làm từng câu a–f, ghi đơn vị ms</td><td>(d) V = 36²/36 + 27²/36; (f) V = (36² + 27²)/n</td><td>(d) SD = √56.25 = 7.5, E = 8, z = 1; (f) 2025/n ≤ 25</td></tr>
</tbody></table>

<h3>4. Chấm điểm: phần làm ở nhà + phần trình bày trên lớp (tổng 10 điểm)</h3>
<p>Theo đề cương, Assignment có phần trên lớp ít nhất 50% điểm. Bảng dưới theo đúng tinh thần đó: phần ở nhà 4 điểm, phần trên lớp 6 điểm.</p>
<table><thead><tr><th>Phần</th><th>Tiêu chí</th><th>Điểm</th></tr></thead><tbody>
<tr><td>Ở nhà (4)</td><td>Đáp số đúng, đúng đơn vị và đúng làm tròn ở 8 bài</td><td>2.0</td></tr>
<tr><td>Ở nhà</td><td>Mỗi bước một dòng: nhận diện chủ ngữ, viết SE đúng loại, thay số, kết luận bằng lời</td><td>1.0</td></tr>
<tr><td>Ở nhà</td><td>Mã Python kiểm lại, output khớp tính tay (hoặc giải thích chỗ lệch do làm tròn)</td><td>1.0</td></tr>
<tr><td>Trên lớp (6)</td><td>Giải thích trực giác một bài tự chọn bằng lời của mình (vì sao √n chứ không phải n, vì sao phương sai cộng khi lấy hiệu, vì sao chia n − 1)</td><td>2.0</td></tr>
<tr><td>Trên lớp</td><td>Trả lời đúng hai câu "nếu … thì sao" thầy cô hỏi (gấp 4 lần n, đổi tổng thể thành lệch, đổi hiệu thành tổng)</td><td>2.0</td></tr>
<tr><td>Trên lớp</td><td>Đọc đề tiếng Anh (Bài 8): chỉ ra từ khoá báo hiệu dạng bài và các phương án nhiễu</td><td>1.0</td></tr>
<tr><td>Trên lớp</td><td>Tự phát hiện một bẫy hoặc lỗi trong bài làm của bạn cùng lớp và sửa</td><td>1.0</td></tr>
</tbody></table>

<h3>🛠 Mốc dự án 5 — "kiểm dây SE" cho bộ dữ liệu của bạn</h3>
<p>Mốc này áp vào đề tài Computer Project bạn đã đăng ký ở bài 0.3 và đã làm Mốc 1–4 (xem <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-6-lab">bài 5.6</a>). Ý tưởng: bạn có MỘT bộ dữ liệu, nhưng lý thuyết chương này nói về cái bạn sẽ thấy nếu lấy mẫu LẶP LẠI nhiều lần. Muốn thấy điều đó bằng mắt, hãy coi cả bộ dữ liệu của bạn là "tổng thể", rồi lấy từ đó rất nhiều mẫu con. Nếu công thức σ/√n đúng, độ lệch chuẩn của các trung bình mẫu phải khớp nó. Đề tài mẫu bên dưới cố ý KHÔNG nằm trong sáu đề tài gợi ý: nó chỉ cho thấy các động tác; dữ liệu của nó là dữ liệu mô phỏng (random.seed cố định).</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chọn biến số</span><span class="lz-d">Giữ biến X của Mốc 4; cần N ≥ 200 quan sát để coi là "tổng thể" (ít hơn thì lấy mẫu CÓ hoàn lại và ghi rõ).</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tham số "thật"</span><span class="lz-d">μ = trung bình, σ = độ lệch chuẩn tổng thể (chia N) của cả bộ dữ liệu, và độ lệch (skew) của nó.</span></div><div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Lấy mẫu lặp</span><span class="lz-d">Ba cỡ n (ví dụ 5, 20, 50), mỗi cỡ M ≥ 1000 mẫu; ghi trung bình của x̄, SD của x̄, so với σ/√n.</span></div><div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Hình và xác suất</span><span class="lz-d">Histogram bằng "#" của x̄ cho n lớn nhất; chọn một ngưỡng a, so P(X̄ &gt; a) theo CLT với tỉ lệ đếm được.</span></div><div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Một mẫu thật + báo cáo</span><span class="lz-d">Một mẫu n = 40: x̄, s, se(x̄). Viết docs/milestone-5.md.</span></div></div>
<h3>✅ Yêu cầu bắt buộc</h3>
<ol>
<li>Chọn MỘT biến số X từ bộ dữ liệu (kế thừa Mốc 4), N ≥ 200; ghi rõ X đo gì, đơn vị, nguồn. Tính μ, σ (chia N, vì đây là cả "tổng thể") và độ lệch (skew) của X.</li>
<li>Với ba cỡ mẫu n khác nhau (có n ≥ 30), lấy M ≥ 1000 mẫu ngẫu nhiên (mỗi lần <code>random.sample</code>, <code>random.seed</code> cố định). Lập bảng: n, trung bình của các x̄, độ lệch chuẩn của các x̄, σ/√n, độ lệch của x̄. Giải thích bằng một câu vì sao cột 2 gần μ và vì sao cột 3 gần cột 4.</li>
<li>Nếu n/N không nhỏ (lớn hơn khoảng 5%), cột 3 sẽ hơi NHỎ hơn σ/√n. Tính thêm cột hiệu chỉnh σ/√n · √((N − n)/(N − 1)) và nói vì sao nó khớp hơn.</li>
<li>Vẽ histogram bằng "#" của các x̄ với n lớn nhất; so độ lệch của x̄ với độ lệch của X; nói bằng lời "đã gần chuẩn chưa".</li>
<li>Chọn một ngưỡng a (ví dụ μ cộng 1.5 lần SE) và so P(X̄ &gt; a) theo CLT với tỉ lệ x̄ vượt a mà bạn đếm được.</li>
<li>Lấy MỘT mẫu cỡ n = 40: báo x̄, s, se(x̄) = s/√n và x̄ lệch khỏi μ thật bao nhiêu (so với se).</li>
<li>docs/milestone-5.md (1 trang): bảng ở mục 2–3, hình ở mục 4, và MỘT đoạn trả lời "công thức σ/√n có đúng với dữ liệu của tôi không, và n bao nhiêu thì x̄ đủ giống chuẩn?".</li>
</ol>
<h3>⭐ Mở rộng (tuỳ chọn)</h3>
<ul><li>Chia dữ liệu thành hai nhóm tự nhiên (hai tuần, hai phòng, hai loại), lấy mẫu lặp từ từng nhóm và kiểm công thức SD(X̄₁ − X̄₂) = √(σ₁²/n₁ + σ₂²/n₂) bằng đếm thực nghiệm.</li><li>Thay "trung bình" bằng "trung vị" và xem SD của trung vị mẫu so với σ/√n: công thức này có còn đúng không?</li></ul>
<h3>🧭 Mốc này nghĩa là gì với từng đề tài gợi ý</h3>
<table><thead><tr><th>Đề tài</th><th>Biến số và "tổng thể" nên dùng</th><th>Điều cần để ý khi lấy mẫu lặp</th></tr></thead><tbody>
<tr><td>Thời gian phản hồi API</td><td>Thời gian (ms) của ≥ 200 request trong log; "tổng thể" = log của cả ngày</td><td>Lệch phải mạnh: xem n nào thì x̄ mới gần chuẩn; request liên tiếp có thể không độc lập</td></tr>
<tr><td>Điểm thi một lớp</td><td>Điểm của cả khoá/khối (≥ 200 sinh viên)</td><td>Thường gần chuẩn nên x̄ chuẩn từ n nhỏ; điểm trần/sàn có thể làm lệch</td></tr>
<tr><td>Giá phòng trọ / giá vé</td><td>Giá (nghìn đồng) của ≥ 200 tin đăng</td><td>Lệch phải do vài phòng đắt; so skew của x̄ qua các n</td></tr>
<tr><td>Lượt xem video</td><td>Lượt xem của ≥ 200 video</td><td>Lệch cực mạnh: n = 50 có thể vẫn chưa đủ; đây là ca thú vị nhất</td></tr>
<tr><td>Điện ký túc xá</td><td>kWh mỗi tháng của ≥ 200 phòng (hoặc phòng × tháng)</td><td>Tháng nóng/lạnh khác nhau: coi chừng trộn hai nhóm làm "tổng thể" hai đỉnh</td></tr>
<tr><td>Thời gian chờ xe buýt</td><td>Phút chờ của ≥ 200 lượt</td><td>Gần phân phối mũ như Bài 5; so SE thật với σ/√n</td></tr>
<tr><td>Đề tài tự chọn</td><td>Một biến số có đơn vị, N ≥ 200</td><td>Nếu không đủ N, ghi vào README phần nào luyện kỹ năng tương đương</td></tr>
</tbody></table>
<h3>▶️ Ví dụ chạy được — đề tài mẫu "Thời gian giao đơn của một quán trà sữa nhỏ" (dữ liệu mô phỏng)</h3>
<p>X = thời gian giao (phút) của 400 đơn trong một tháng; chương trình tự tạo dữ liệu lệch phải (điều bạn KHÔNG biết với dữ liệu thật), coi cả 400 đơn là "tổng thể", rồi làm đúng các bước ở trên. Output dán nguyên từ lần chạy thật.</p>
<pre><code class="language-python">import math
import random
from statistics import mean, pstdev, stdev, NormalDist

Z = NormalDist()
random.seed(5602)

def skew(v):
    m = mean(v)
    s = pstdev(v)
    return sum(((x - m) / s) ** 3 for x in v) / len(v)

# SIMULATED data: delivery time (minutes) of 400 orders of a small bubble-tea shop in one month
orders = [round(12 + random.lognormvariate(2.0, 0.55), 1) for _ in range(400)]
N = len(orders)
mu = mean(orders)
sigma = pstdev(orders)
print("Quán trà sữa (dữ liệu mô phỏng): N =", N, "đơn, coi cả tháng là 'tổng thể'")
print("mu =", round(mu, 3), " sigma =", round(sigma, 3), " độ lệch (skew) =", round(skew(orders), 3))
print("--- bước 3: lấy lại mẫu nhiều lần, M = 2000 mẫu mỗi cỡ n ---")
print("  n | TB của x̄ | SD của x̄ | sigma/√n | có hiệu chỉnh hữu hạn | độ lệch của x̄")
M = 2000
means = {}
for n in (5, 20, 50):
    xs = [mean(random.sample(orders, n)) for _ in range(M)]
    means[n] = xs
    fpc = math.sqrt((N - n) / (N - 1))
    print(f"{n:3d} | {mean(xs):9.3f} | {stdev(xs):9.3f} | {sigma / math.sqrt(n):8.3f} | {sigma / math.sqrt(n) * fpc:21.3f} | {skew(xs):7.3f}")
print("--- histogram của x̄ khi n = 50 (mỗi # = 1% số mẫu), lớp rộng 1 phút ---")
lo = int(min(means[50]))
for a in range(lo, lo + 9):
    c = sum(1 for v in means[50] if a &lt;= v &lt; a + 1) / M * 100
    print(f"[{a:2d}, {a + 1:2d}) {c:5.1f}% " + "#" * round(c))
n = 50
a = mu + 1.5
se = sigma / math.sqrt(n)
print("--- bước 4: P(x̄ &gt; mu + 1.5) khi n = 50 ---")
print("CLT:", round(1 - Z.cdf((a - mu) / se), 4), " | thực nghiệm:", round(sum(1 for v in means[50] if v &gt; a) / M, 4))
print("--- bước 5: MỘT mẫu cụ thể n = 40 ---")
one = random.sample(orders, 40)
print("x̄ =", round(mean(one), 3), " s =", round(stdev(one), 3), " se(x̄) = s/√n =", round(stdev(one) / math.sqrt(40), 3))
print("x̄ lệch khỏi mu thật:", round(mean(one) - mu, 3), "phút")</code></pre>
<div class="out">Quán trà sữa (dữ liệu mô phỏng): N = 400 đơn, coi cả tháng là 'tổng thể'
mu = 20.924  sigma = 5.353  độ lệch (skew) = 2.215
--- bước 3: lấy lại mẫu nhiều lần, M = 2000 mẫu mỗi cỡ n ---
  n | TB của x̄ | SD của x̄ | sigma/√n | có hiệu chỉnh hữu hạn | độ lệch của x̄
  5 |    20.972 |     2.423 |    2.394 |                 2.382 |   0.992
 20 |    20.956 |     1.175 |    1.197 |                 1.168 |   0.451
 50 |    20.913 |     0.711 |    0.757 |                 0.709 |   0.305
--- histogram của x̄ khi n = 50 (mỗi # = 1% số mẫu), lớp rộng 1 phút ---
[18, 19)   0.1% 
[19, 20)  10.0% ##########
[20, 21)  46.9% ###############################################
[21, 22)  36.2% ####################################
[22, 23)   6.5% ######
[23, 24)   0.4% 
[24, 25)   0.0% 
[25, 26)   0.0% 
[26, 27)   0.0% 
--- bước 4: P(x̄ &gt; mu + 1.5) khi n = 50 ---
CLT: 0.0238  | thực nghiệm: 0.0235
--- bước 5: MỘT mẫu cụ thể n = 40 ---
x̄ = 20.803  s = 4.692  se(x̄) = s/√n = 0.742
x̄ lệch khỏi mu thật: -0.122 phút</div>
<p>Đọc kết quả. (1) Dữ liệu lệch phải rõ (độ lệch 2.215). (2) Trung bình của các x̄ luôn quanh 20.9 (μ = 20.924): x̄ không chệch dù tổng thể lệch. (3) Cột "SD của x̄" gần σ/√n ở n = 5 (2.423 so với 2.394) nhưng ở n = 50 là 0.711, thấp hơn σ/√n = 0.757; cột hiệu chỉnh 0.709 khớp. Lý do: ta lấy 50 đơn KHÔNG hoàn lại từ chỉ 400 đơn (n/N = 12.5%), nên các mẫu "trùng nhau" nhiều hơn và x̄ rung ít hơn công thức cho mẫu độc lập. Tổng thể thật của cuongthai.com thì gần như vô hạn nên không cần hiệu chỉnh. (4) Độ lệch của x̄ giảm 0.992 → 0.451 → 0.305 (theo n), histogram của n = 50 đã gần đối xứng. (5) CLT cho P(X̄ &gt; μ + 1.5) = 0.0238, đếm được 0.0235: rất sát. (6) Một mẫu cụ thể n = 40 cho x̄ = 20.803, lệch μ thật −0.122 phút, nhỏ hơn se = 0.742 nhiều: bình thường.</p>
<div class="callout ok"><p><strong>🎯 Đạt khi</strong></p><ul><li>Bảng ở bước 3 có ba cỡ n (có n ≥ 30) và bạn giải thích được bằng lời vì sao SD của x̄ gần σ/√n.</li><li>Bạn nói rõ N/n có đủ lớn để bỏ qua hiệu chỉnh hữu hạn không, và nếu không thì cột hiệu chỉnh khớp hơn.</li><li>Có ít nhất MỘT hình (histogram của x̄) đi kèm một câu nhận xét hình dạng so với hình dạng của X.</li><li>Báo cáo có MỘT mẫu thật với x̄, s, se(x̄) và một câu nói x̄ đó "tin được" tới mức nào.</li></ul></div>
<h3>📤 Nộp</h3>
<ul><li>liên kết repository + commit/tag của mốc này (kèm tệp mã Python và docs/milestone-5.md)</li><li>ảnh chụp (hoặc dán) bảng so SD của x̄ với σ/√n, histogram của x̄ và so sánh xác suất CLT</li></ul>
<p>Dán liên kết repository (và commit hoặc tag hoàn thành mốc) vào ô nộp bài bên dưới bài học, tick các mục "Đạt khi", rồi đánh dấu mốc đã xong.</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Mỗi lời giải theo đúng khuôn: nhận diện dạng → công thức → thay số từng bước → kết quả <strong>in đậm</strong> → kết luận bằng lời. Sau mỗi bài là mã Python chạy thật và output.</p>

<h3>Lời giải Bài 1</h3>
<p><strong>Nhận diện:</strong> "point estimate of the mean / variance" ⇒ x̄ và s² (chia n − 1); "estimated standard error" ⇒ s/√n; tỷ lệ ⇒ p̂ = X/n.</p>
<ol>
<li>Tổng = 2.1 + 2.4 + 1.9 + 2.8 + 2.2 + 2.5 + 2.0 + 2.3 = 18.2. (a) x̄ = 18.2/8 = <strong>2.275 giây</strong>.</li>
<li>Độ lệch x<sub>i</sub> − x̄: −0.175, 0.125, −0.375, 0.525, −0.075, 0.225, −0.275, 0.025 (cộng lại bằng 0, tự kiểm).</li>
<li>Σ(x<sub>i</sub> − x̄)² = 0.030625 + 0.015625 + 0.140625 + 0.275625 + 0.005625 + 0.050625 + 0.075625 + 0.000625 = 0.595.</li>
<li>(b) s² = 0.595/(8 − 1) = 0.595/7 = <strong>0.085 giây²</strong>; s = √0.085 ≈ <strong>0.2915 giây</strong>.</li>
<li>(c) se(x̄) = s/√n = 0.2915/√8 = 0.2915/2.8284 ≈ <strong>0.1031 giây</strong>.</li>
<li>(d) Các lần chậm hơn 2.3 giây: 2.4, 2.8, 2.5, tức 3 lần ⇒ p̂ = 3/8 = <strong>0.375</strong>. (Giá trị đúng bằng 2.3 không tính là "chậm hơn".)</li>
</ol>
<p>Kết luận: một mẫu 8 lần đo cho điểm ước lượng μ̂ = 2.275 s với sai số chuẩn khoảng 0.103 s, nghĩa là mẫu khác sẽ cho x̄ lệch cỡ một phần mười giây. Sai thường gặp: chia n thay vì n − 1 cho s² (ra 0.0744, phương án nhiễu quen thuộc); báo s = 0.2915 làm "sai số chuẩn" (đó là độ lệch chuẩn của dữ liệu, chưa chia √n).</p>
<pre><code class="language-python">import math
from statistics import mean, variance, stdev, pvariance

t = [2.1, 2.4, 1.9, 2.8, 2.2, 2.5, 2.0, 2.3]
n = len(t)
xbar = mean(t)
print("n =", n, " tổng =", round(sum(t), 4))
print("(a) x̄ =", round(xbar, 4))
print("    độ lệch từng giá trị:", [round(v - xbar, 3) for v in t])
ss = sum((v - xbar) ** 2 for v in t)
print("(b) Σ(x − x̄)² =", round(ss, 4))
print("    s² = Σ(x − x̄)² / (n − 1) =", round(ss / (n - 1), 4))
print("    kiểm bằng statistics.variance:", round(variance(t), 4))
print("    s =", round(stdev(t), 4))
print("    SAI nếu chia n: s² =", round(pvariance(t), 4))
print("(c) se(x̄) = s / √n =", round(stdev(t) / math.sqrt(n), 4))
dem = sum(1 for v in t if v &gt; 2.3)
print("(d) số lần tải &gt; 2.3 s:", dem, " p̂ =", dem / n)</code></pre>
<div class="out">n = 8  tổng = 18.2
(a) x̄ = 2.275
    độ lệch từng giá trị: [-0.175, 0.125, -0.375, 0.525, -0.075, 0.225, -0.275, 0.025]
(b) Σ(x − x̄)² = 0.595
    s² = Σ(x − x̄)² / (n − 1) = 0.085
    kiểm bằng statistics.variance: 0.085
    s = 0.2915
    SAI nếu chia n: s² = 0.0744
(c) se(x̄) = s / √n = 0.1031
(d) số lần tải &gt; 2.3 s: 3  p̂ = 0.375</div>

<h3>Lời giải Bài 2</h3>
<p><strong>Nhận diện:</strong> "unbiased", "MSE", ước lượng là tổ hợp tuyến tính của X<sub>i</sub> ⇒ dùng luật: nếu Θ̂ = Σc<sub>i</sub>X<sub>i</sub> thì E(Θ̂) = μ · Σc<sub>i</sub> và V(Θ̂) = σ² · Σc<sub>i</sub>² (các X độc lập).</p>
<ol>
<li>(a) Tổng hệ số: Θ̂₁ có 1/3 + 1/3 + 1/3 = 1; Θ̂₂ có 1/4 + 2/4 + 1/4 = 1; Θ̂₃ có 1/4 + 1/4 + 1/4 = 3/4. <strong>Θ̂₁ và Θ̂₂ không chệch</strong>; Θ̂₃ có E = 3μ/4 nên chệch thấp.</li>
<li>(b) Σc²: Θ̂₁: 3 × (1/9) = 1/3 ⇒ V = σ²/3. Θ̂₂: 1/16 + 4/16 + 1/16 = 6/16 ⇒ V = 0.375σ². Θ̂₃: 3/16 ⇒ V = 0.1875σ². Trong hai ước lượng không chệch, <strong>Θ̂₁ tốt hơn</strong> vì V(Θ̂₁) = 0.3333σ² &lt; 0.375σ² = V(Θ̂₂).</li>
<li>(c) μ = 10, σ² = 12: Θ̂₁: bias 0, V = 4, MSE = <strong>4</strong>. Θ̂₂: bias 0, V = 4.5, MSE = <strong>4.5</strong>. Θ̂₃: E = 7.5 ⇒ bias = 7.5 − 10 = −2.5; V = 0.1875 × 12 = 2.25; MSE = 2.25 + (−2.5)² = 2.25 + 6.25 = <strong>8.5</strong>.</li>
<li>(d) Θ̂₃ rung ít nhất (V = 2.25) nhưng lệch hệ thống −2.5 và độ chệch được BÌNH PHƯƠNG (6.25) nên át phần phương sai. Độ chệch không giảm khi bạn lấy thêm mẫu, còn độ chệch của Θ̂₃ là −μ/4 nên nó càng lớn khi μ càng lớn.</li>
</ol>
<p><em>Nếu … thì sao?</em> Nếu μ chỉ bằng 2 thì bias = −0.5, MSE của Θ̂₃ = 2.25 + 0.25 = 2.5, thấp hơn 4 của Θ̂₁: ước lượng chệch thắng! Nhưng μ là cái chưa biết nên bạn không thể chọn ước lượng dựa vào nó, đó là lý do giáo trình ưu tiên "không chệch". Mô phỏng 100 000 mẫu xác nhận ba MSE (4, 4.5, 8.5).</p>
<pre><code class="language-python">import random
from fractions import Fraction as F

mu, var = 10, 12
est = {
    "T1 = (X1 + X2 + X3) / 3": [F(1, 3), F(1, 3), F(1, 3)],
    "T2 = (X1 + 2*X2 + X3) / 4": [F(1, 4), F(2, 4), F(1, 4)],
    "T3 = (X1 + X2 + X3) / 4": [F(1, 4), F(1, 4), F(1, 4)],
}
print("mu =", mu, " sigma² =", var)
print("quy tắc: E = mu * (tổng hệ số);  V = sigma² * (tổng bình phương hệ số)")
rows = {}
for ten, c in est.items():
    tong = sum(c)
    e = mu * tong
    v = var * sum(x * x for x in c)
    bias = e - mu
    mse = v + bias ** 2
    rows[ten] = (c, e, v, bias, mse)
    print(ten)
    print("   tổng hệ số =", tong, " E =", float(e), " bias =", float(bias), " V =", float(v), " MSE =", float(mse))

random.seed(2)
M = 100000
print("--- mô phỏng", M, "mẫu N(10, 12) để kiểm MSE ---")
sd = var ** 0.5
tot = {k: 0.0 for k in est}
for _ in range(M):
    x = [random.gauss(mu, sd) for _ in range(3)]
    for ten, (c, e, v, b, m) in rows.items():
        val = sum(float(ci) * xi for ci, xi in zip(c, x))
        tot[ten] += (val - mu) ** 2
for ten in est:
    print(ten, " MSE mô phỏng =", round(tot[ten] / M, 3), " lý thuyết =", float(rows[ten][4]))
print("--- nếu μ nhỏ hơn thì cái chệch bớt thiệt: μ = 2 ---")
c3 = est["T3 = (X1 + X2 + X3) / 4"]
bias2 = 2 * sum(c3) - 2
v3 = var * sum(x * x for x in c3)
print("T3 với μ = 2: bias =", float(bias2), " MSE =", float(v3 + bias2 ** 2), " (so với T1: 4.0)")</code></pre>
<div class="out">mu = 10  sigma² = 12
quy tắc: E = mu * (tổng hệ số);  V = sigma² * (tổng bình phương hệ số)
T1 = (X1 + X2 + X3) / 3
   tổng hệ số = 1  E = 10.0  bias = 0.0  V = 4.0  MSE = 4.0
T2 = (X1 + 2*X2 + X3) / 4
   tổng hệ số = 1  E = 10.0  bias = 0.0  V = 4.5  MSE = 4.5
T3 = (X1 + X2 + X3) / 4
   tổng hệ số = 3/4  E = 7.5  bias = -2.5  V = 2.25  MSE = 8.5
--- mô phỏng 100000 mẫu N(10, 12) để kiểm MSE ---
T1 = (X1 + X2 + X3) / 3  MSE mô phỏng = 3.996  lý thuyết = 4.0
T2 = (X1 + 2*X2 + X3) / 4  MSE mô phỏng = 4.496  lý thuyết = 4.5
T3 = (X1 + X2 + X3) / 4  MSE mô phỏng = 8.527  lý thuyết = 8.5
--- nếu μ nhỏ hơn thì cái chệch bớt thiệt: μ = 2 ---
T3 với μ = 2: bias = -0.5  MSE = 2.5  (so với T1: 4.0)</div>

<h3>Lời giải Bài 3</h3>
<p><strong>Nhận diện:</strong> "variance 49" ⇒ σ = √49 = 7; "standard error of the sample mean" ⇒ σ/√n; "how large must the sample be" ⇒ n = (σ/SE)², làm tròn lên.</p>
<ol>
<li>(a) SE = 7/√25 = 7/5 = <strong>1.4</strong>.</li>
<li>(b) n ≥ (7/0.6)² = (11.6667)² = 136.11 ⇒ <strong>n = 137</strong>. Kiểm: n = 136 cho SE = 0.6002 &gt; 0.6 (chưa đạt); n = 137 cho 0.5981 ≤ 0.6.</li>
<li>(c) n = 49 cho SE = 7/7 = 1. SE giảm một nửa là 0.5 ⇒ n = (7/0.5)² = 14² = <strong>196</strong>, tức gấp 4 lần 49.</li>
<li>(d) se(x̄) = s/√n = 6.8/√40 = 6.8/6.3246 ≈ <strong>1.0752</strong>.</li>
</ol>
<p>Kết luận: SE giảm theo √n, nên muốn SE nhỏ đi một nửa phải gấp bốn dữ liệu (bảng cuối chương trình: n = 49 → 196 làm SE từ 1.0 xuống 0.5). Sai thường gặp: lấy 49/√25 = 9.8 (quên khai căn phương sai), làm tròn n xuống 136, hay chia 6.8/40 = 0.17 (quên căn của n).</p>
<pre><code class="language-python">import math

sigma2 = 49
sigma = math.sqrt(sigma2)
print("(a) σ² = 49 ⇒ σ =", sigma)
print("    n = 25: SE = σ/√n =", round(sigma / math.sqrt(25), 4))
x = (sigma / 0.6) ** 2
print("(b) SE ≤ 0.6: n ≥ (σ/SE)² =", round(x, 4), " ⇒ n =", math.ceil(x))
for n in (136, 137):
    print("    kiểm n =", n, ": SE =", round(sigma / math.sqrt(n), 4))
print("(c) n = 49 ⇒ SE =", sigma / 7, ";  muốn SE giảm một nửa (", sigma / 7 / 2, ") cần n =", (sigma / (sigma / 7 / 2)) ** 2)
print("(d) s = 6.8, n = 40: se(x̄) = s/√n =", round(6.8 / math.sqrt(40), 4))
print("    SAI nếu quên căn (6.8/40):", round(6.8 / 40, 4), "; SAI nếu lấy σ²/√n khi n = 25:", round(49 / math.sqrt(25), 4))
print("--- SE theo n ---")
for n in (1, 4, 16, 25, 49, 100, 196, 400):
    print(f"n = {n:3d}  SE = {sigma / math.sqrt(n):.4f}")</code></pre>
<div class="out">(a) σ² = 49 ⇒ σ = 7.0
    n = 25: SE = σ/√n = 1.4
(b) SE ≤ 0.6: n ≥ (σ/SE)² = 136.1111  ⇒ n = 137
    kiểm n = 136 : SE = 0.6002
    kiểm n = 137 : SE = 0.5981
(c) n = 49 ⇒ SE = 1.0 ;  muốn SE giảm một nửa ( 0.5 ) cần n = 196.0
(d) s = 6.8, n = 40: se(x̄) = s/√n = 1.0752
    SAI nếu quên căn (6.8/40): 0.17 ; SAI nếu lấy σ²/√n khi n = 25: 9.8
--- SE theo n ---
n =   1  SE = 7.0000
n =   4  SE = 3.5000
n =  16  SE = 1.7500
n =  25  SE = 1.4000
n =  49  SE = 1.0000
n = 100  SE = 0.7000
n = 196  SE = 0.5000
n = 400  SE = 0.3500</div>

<h3>Lời giải Bài 4</h3>
<p><strong>Nhận diện:</strong> "n = 16 … sample mean … exceeds" ⇒ trung bình mẫu, tổng thể chuẩn nên đúng với mọi n, đuôi phải; SE = σ/√n = 40/√16 = 10.</p>
<ol>
<li>(a) z = (520 − 512)/10 = 0.8; Φ(0.8) = 0.7881 ⇒ P(X̄ &gt; 520) = 1 − 0.7881 = <strong>0.2119</strong>.</li>
<li>(b) z₁ = (500 − 512)/10 = −1.2; z₂ = (530 − 512)/10 = 1.8. Φ(1.8) = 0.9641, Φ(−1.2) = 0.1151 ⇒ P = 0.9641 − 0.1151 = <strong>0.8490</strong>.</li>
<li>(c) 2.5% ở đuôi phải ⇒ z<sub>0.025</sub> = 1.96 ⇒ c = 512 + 1.96 × 10 = <strong>531.6 MB</strong>.</li>
<li>(d) Một lần đo: z = (520 − 512)/40 = 0.2; P(X &gt; 520) = 1 − 0.5793 = <strong>0.4207</strong>.</li>
</ol>
<p>Kết luận: một lần đo vượt 520 MB là chuyện thường (42%), nhưng TRUNG BÌNH của 16 lần đo vượt 520 MB chỉ khoảng 21%, và với n = 64 chỉ còn 0.0548 (SE = 5, z = 1.6). Trung bình đo ổn định hơn một lần đo. Sai thường gặp ở (a): dùng σ = 40 thay cho 10, ra đúng 0.4207, chính là đáp số của (d).</p>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()
mu, sigma, n = 512, 40, 16
se = sigma / math.sqrt(n)
print("SE = σ/√n =", se)
z = (520 - mu) / se
print("(a) z = (520 − 512)/10 =", z, " P(X̄ &gt; 520) = 1 − Φ(0.8) =", round(1 - Z.cdf(z), 4))
z1, z2 = (500 - mu) / se, (530 - mu) / se
print("(b) z1 =", z1, " z2 =", z2)
print("    Φ(z2) =", round(Z.cdf(z2), 5), " Φ(z1) =", round(Z.cdf(z1), 5))
print("    P(500 &lt; X̄ &lt; 530) =", round(Z.cdf(z2) - Z.cdf(z1), 4))
print("(c) z_0.025 =", round(Z.inv_cdf(0.975), 4), " c = μ + 1.96·SE =", round(mu + 1.96 * se, 2))
print("(d) MỘT quan sát: z = (520 − 512)/40 =", (520 - mu) / sigma, " P(X &gt; 520) =", round(1 - Z.cdf((520 - mu) / sigma), 4))
print("    SAI (dùng σ thay σ/√n cho trung bình): P =", round(1 - Z.cdf((520 - mu) / sigma), 4), "thay vì", round(1 - Z.cdf(z), 4))
print("    P(X̄ &gt; 520) nếu n = 64: SE =", sigma / 8, " P =", round(1 - Z.cdf((520 - mu) / (sigma / 8)), 4))</code></pre>
<div class="out">SE = σ/√n = 10.0
(a) z = (520 − 512)/10 = 0.8  P(X̄ &gt; 520) = 1 − Φ(0.8) = 0.2119
(b) z1 = -1.2  z2 = 1.8
    Φ(z2) = 0.96407  Φ(z1) = 0.11507
    P(500 &lt; X̄ &lt; 530) = 0.849
(c) z_0.025 = 1.96  c = μ + 1.96·SE = 531.6
(d) MỘT quan sát: z = (520 − 512)/40 = 0.2  P(X &gt; 520) = 0.4207
    SAI (dùng σ thay σ/√n cho trung bình): P = 0.4207 thay vì 0.2119
    P(X̄ &gt; 520) nếu n = 64: SE = 5.0  P = 0.0548</div>

<h3>Lời giải Bài 5</h3>
<p><strong>Nhận diện:</strong> tổng thể mũ (lệch phải), n = 64 ≥ 30, hỏi về trung bình mẫu ⇒ CLT với SE = σ/√n = 8/√64 = 1.</p>
<ol>
<li>(a) z = (9.5 − 8)/1 = 1.5 ⇒ P(X̄ &gt; 9.5) = 1 − 0.9332 = <strong>0.0668</strong> (đáp số đề thi chọn).</li>
<li>(b) z = (7 − 8)/1 = −1 ⇒ P(X̄ &lt; 7) = Φ(−1) = <strong>0.1587</strong>.</li>
<li>(c) Một lần chờ: với phân phối mũ P(X &gt; x) = e<sup>−x/8</sup> (bài 4.9) ⇒ P(X &gt; 9.5) = e<sup>−1.1875</sup> = <strong>0.3050</strong>. (Không dùng chuẩn vì một lần chờ KHÔNG chuẩn.)</li>
<li>(d) (i) <strong>Sai</strong>: 64 lần chờ riêng lẻ vẫn lệch phải như tổng thể mũ; CLT nói về X̄. (ii) <strong>Đúng</strong> (xấp xỉ). (iii) <strong>Đúng</strong>: E(X̄) = μ = 8 luôn đúng. (iv) <strong>Sai</strong>: SD(X̄) = σ/√n = 1, không phải 8.</li>
<li>(e) Với n = 5 tổng thể mũ vẫn lệch mạnh: bảng cuối chương trình cho CLT 0.3375, chính xác 0.2935 — lệch cả bốn phần trăm; n = 5 dưới 30, đừng tin. Đáp số chính xác cho n = 64 là 0.0726 (tổng 64 biến mũ là phân phối Gamma, quy về Poisson, xem bài 6.4): CLT hơi đánh giá THẤP đuôi phải, đúng chiều lệch phải của tổng thể.</li>
</ol>
<p>Kết luận: ở n = 64 công thức CLT sai khác đáp số chính xác chừng 0.006; đề thi vẫn chọn 0.0668. Còn nếu đề nói "tổng thể chuẩn" hay "n lớn" thì bạn không cần biết đáp số chính xác này, nhưng biết nó giúp bạn tin CLT ở mức nào.</p>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()

def exact_greater(mean_wait, n, a):
    lam_t = n * a / mean_wait
    return sum(math.exp(-lam_t + k * math.log(lam_t) - math.lgamma(k + 1)) for k in range(n))

def exact_less(mean_wait, n, a):
    return 1 - exact_greater(mean_wait, n, a)

mu = sigma = 8
n = 64
se = sigma / math.sqrt(n)
print("Tổng thể mũ, trung bình 8 phút ⇒ σ = 8; n = 64 ⇒ SE =", se)
z = (9.5 - mu) / se
print("(a) z =", z, " CLT: P(X̄ &gt; 9.5) =", round(1 - Z.cdf(z), 4), " | chính xác:", round(exact_greater(8, 64, 9.5), 4))
z = (7 - mu) / se
print("(b) z =", z, " CLT: P(X̄ &lt; 7) =", round(Z.cdf(z), 4), " | chính xác:", round(exact_less(8, 64, 7), 4))
print("--- cùng bài nhưng n nhỏ ---")
for m in (5, 16, 64, 256):
    s = sigma / math.sqrt(m)
    print(f"n = {m:3d}: CLT P(X̄ &gt; 9.5) = {1 - Z.cdf((9.5 - mu) / s):.4f}   chính xác = {exact_greater(8, m, 9.5):.4f}")
print("(c) MỘT lần chờ: P(X &gt; 9.5) = e^(−9.5/8) =", round(math.exp(-9.5 / 8), 4))</code></pre>
<div class="out">Tổng thể mũ, trung bình 8 phút ⇒ σ = 8; n = 64 ⇒ SE = 1.0
(a) z = 1.5  CLT: P(X̄ &gt; 9.5) = 0.0668  | chính xác: 0.0726
(b) z = -1.0  CLT: P(X̄ &lt; 7) = 0.1587  | chính xác: 0.158
--- cùng bài nhưng n nhỏ ---
n =   5: CLT P(X̄ &gt; 9.5) = 0.3375   chính xác = 0.2935
n =  16: CLT P(X̄ &gt; 9.5) = 0.2266   chính xác = 0.2148
n =  64: CLT P(X̄ &gt; 9.5) = 0.0668   chính xác = 0.0726
n = 256: CLT P(X̄ &gt; 9.5) = 0.0013   chính xác = 0.0022
(c) MỘT lần chờ: P(X &gt; 9.5) = e^(−9.5/8) = 0.305</div>

<h3>Lời giải Bài 6</h3>
<p><strong>Nhận diện:</strong> (a) "total" ⇒ tổng T = X₁ + … + X<sub>100</sub>, n = 100 ≥ 30 nên T xấp xỉ chuẩn; (b) "proportion" ⇒ p̂, SE = √(p(1 − p)/n).</p>
<ol>
<li>(a) E(T) = nμ = 100 × 3 = 300; V(T) = nσ² = 100 × 4 = 400 ⇒ SD(T) = σ√n = 20. z = (320 − 300)/20 = 1 ⇒ P(T &gt; 320) = 1 − 0.8413 = <strong>0.1587</strong>.</li>
<li>Theo trung bình: T &gt; 320 ⇔ X̄ &gt; 3.2; SE = 2/√100 = 0.2; z = (3.2 − 3)/0.2 = 1 ⇒ cùng kết quả <strong>0.1587</strong>.</li>
<li>(b) Điều kiện: np = 100 × 0.2 = 20 ≥ 5 và n(1 − p) = 80 ≥ 5 (đủ). SE(p̂) = √(0.2 × 0.8/100) = √0.0016 = 0.04.</li>
<li>z = (0.27 − 0.2)/0.04 = 1.75 ⇒ P(p̂ &gt; 0.27) = 1 − Φ(1.75) = 1 − 0.9599 = <strong>0.0401</strong>.</li>
<li>Đáp số nhị thức chính xác: p̂ &gt; 0.27 ⇔ X ≥ 28 (vì 28/100 = 0.28 &gt; 0.27 còn 27/100 = 0.27 không lớn hơn) ⇒ P(X ≥ 28) = 0.0342. Nếu có hiệu chỉnh liên tục (dùng 27.5/100) thì ra 0.0304.</li>
</ol>
<p>Kết luận: tổng và trung bình là cùng một sự kiện nói hai kiểu, cho cùng xác suất; với tỷ lệ, xấp xỉ chuẩn 0.0401 hơi cao hơn đáp số chính xác 0.0342 vì p̂ chỉ nhận giá trị rời rạc 0.27, 0.28, …. Khi đề chỉ yêu cầu "phân phối mẫu của p̂" (kiểu bài cũ 6.2) mà không nhắc hiệu chỉnh liên tục, đáp số bạn nên chọn là 0.0401; chỉ dùng hiệu chỉnh liên tục khi đề nói rõ (xem <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-8-xap-xi-chuan-di-sau">bài 4.8</a>). Sai thường gặp: dùng √(p/n) = 0.0447 hay quên căn (0.0016).</p>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()
print("(a) tổng 100 lần upload: μ = 3, σ = 2")
mu, sigma, n = 3, 2, 100
print("    E(T) = nμ =", n * mu, " V(T) = nσ² =", n * sigma ** 2, " SD(T) = σ√n =", sigma * math.sqrt(n))
print("    P(T &gt; 320) =", round(1 - Z.cdf((320 - n * mu) / (sigma * math.sqrt(n))), 4))
print("    cùng việc theo trung bình: P(X̄ &gt; 3.2) =", round(1 - Z.cdf((3.2 - mu) / (sigma / math.sqrt(n))), 4))
print("(b) tỷ lệ đăng ký: p = 0.2, n = 100")
p, n = 0.2, 100
print("    np =", n * p, " n(1 − p) =", n * (1 - p), " (cả hai ≥ 5)")
se = math.sqrt(p * (1 - p) / n)
print("    SE(p̂) =", se)
z = (0.27 - p) / se
print("    z =", round(z, 4), " P(p̂ &gt; 0.27) ≈", round(1 - Z.cdf(z), 4))
exact = sum(math.comb(n, k) * p ** k * (1 - p) ** (n - k) for k in range(28, n + 1))
print("    chính xác (nhị thức, p̂ &gt; 0.27 ⇔ X ≥ 28):", round(exact, 4))
print("    có hiệu chỉnh liên tục (x = 27.5):", round(1 - Z.cdf((27.5 / n - p) / se), 4))
print("    SAI: dùng √(p/n) hay p(1−p)/n không căn:", round(math.sqrt(p / n), 4), round(p * (1 - p) / n, 4))</code></pre>
<div class="out">(a) tổng 100 lần upload: μ = 3, σ = 2
    E(T) = nμ = 300  V(T) = nσ² = 400  SD(T) = σ√n = 20.0
    P(T &gt; 320) = 0.1587
    cùng việc theo trung bình: P(X̄ &gt; 3.2) = 0.1587
(b) tỷ lệ đăng ký: p = 0.2, n = 100
    np = 20.0  n(1 − p) = 80.0  (cả hai ≥ 5)
    SE(p̂) = 0.04
    z = 1.75  P(p̂ &gt; 0.27) ≈ 0.0401
    chính xác (nhị thức, p̂ &gt; 0.27 ⇔ X ≥ 28): 0.0342
    có hiệu chỉnh liên tục (x = 27.5): 0.0304
    SAI: dùng √(p/n) hay p(1−p)/n không căn: 0.0447 0.0016</div>

<h3>Lời giải Bài 7</h3>
<p><strong>Nhận diện:</strong> "difference between the sample means", "independent" ⇒ X̄<sub>A</sub> − X̄<sub>B</sub> ≈ N(μ<sub>A</sub> − μ<sub>B</sub>, σ<sub>A</sub>²/n<sub>A</sub> + σ<sub>B</sub>²/n<sub>B</sub>); pin hai nhà cung cấp là chuẩn nên đúng với mọi n.</p>
<ol>
<li>V(X̄<sub>A</sub>) = 6²/9 = 36/9 = 4; V(X̄<sub>B</sub>) = 10²/20 = 100/20 = 5.</li>
<li>(a) E(X̄<sub>A</sub> − X̄<sub>B</sub>) = <strong>1.5</strong>; V = 4 + 5 = 9 ⇒ SD = <strong>3</strong> giờ.</li>
<li>(b) z = (4.5 − 1.5)/3 = 1 ⇒ P = 1 − 0.8413 = <strong>0.1587</strong>.</li>
<li>(c) μ<sub>A</sub> = μ<sub>B</sub> ⇒ trung bình hiệu = 0; z = 4.5/3 = 1.5. P(hiệu &gt; 4.5) = 1 − 0.9332 = 0.0668; hai phía: P(|hiệu| &gt; 4.5) = 2 × 0.0668 = <strong>0.1336</strong>; P(|hiệu| &lt; 4.5) = 1 − 0.1336 = <strong>0.8664</strong>.</li>
<li>(d) Ba cách sai: (1) TRỪ phương sai: 4 − 5 = −1, một phương sai âm, vô lý nên tự lộ (kiểm "phương sai không âm"); (2) CỘNG hai SE: 2 + 2.2361 = 4.2361 ra z = 0.7082, P = 0.2394 (đáp số nhiễu hấp dẫn nhưng sai: cộng độ lệch chuẩn là sai, phải cộng PHƯƠNG SAI); (3) quên chia n: √(36 + 100) = 11.6619, P = 0.3985.</li>
</ol>
<p>Kết luận: hai nhà cung cấp giống hệt nhau vẫn có 13.4% khả năng hai mẫu chênh lệch hơn 4.5 giờ chỉ do may rủi — đừng vội kết luận "A tốt hơn B" từ một mẫu (đó là lý do Chương 8 (Montgomery Ch. 9) có kiểm định). Tương tự bài 6.4, phương sai cộng vì hai nguồn nhiễu chồng lên nhau.</p>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()
s1, n1, s2, n2 = 6, 9, 10, 20
v1, v2 = s1 ** 2 / n1, s2 ** 2 / n2
print("V(X̄A) = 36/9 =", v1, " V(X̄B) = 100/20 =", v2)
var = v1 + v2
sd = math.sqrt(var)
print("(a) E(X̄A − X̄B) = 1.5;  V =", var, " SD =", sd)
print("(b) z = (4.5 − 1.5)/3 =", (4.5 - 1.5) / sd, " P(X̄A − X̄B &gt; 4.5) =", round(1 - Z.cdf((4.5 - 1.5) / sd), 4))
print("(c) nếu μA = μB: P(|X̄A − X̄B| &gt; 4.5) = 2·(1 − Φ(1.5)) =", round(2 * (1 - Z.cdf(4.5 / sd)), 4))
print("    P(|X̄A − X̄B| &lt; 4.5) =", round(2 * Z.cdf(4.5 / sd) - 1, 4))
print("(d) các cách SAI:")
print("    trừ phương sai:", v1 - v2, "(âm! phương sai không thể âm)")
print("    cộng hai SE:", round(math.sqrt(v1) + math.sqrt(v2), 4), " ⇒ P =", round(1 - Z.cdf(3 / (math.sqrt(v1) + math.sqrt(v2))), 4))
print("    dùng σ không chia n:", round(math.sqrt(s1 ** 2 + s2 ** 2), 4), " ⇒ P =", round(1 - Z.cdf(3 / math.sqrt(s1 ** 2 + s2 ** 2)), 4))</code></pre>
<div class="out">V(X̄A) = 36/9 = 4.0  V(X̄B) = 100/20 = 5.0
(a) E(X̄A − X̄B) = 1.5;  V = 9.0  SD = 3.0
(b) z = (4.5 − 1.5)/3 = 1.0  P(X̄A − X̄B &gt; 4.5) = 0.1587
(c) nếu μA = μB: P(|X̄A − X̄B| &gt; 4.5) = 2·(1 − Φ(1.5)) = 0.1336
    P(|X̄A − X̄B| &lt; 4.5) = 0.8664
(d) các cách SAI:
    trừ phương sai: -1.0 (âm! phương sai không thể âm)
    cộng hai SE: 4.2361  ⇒ P = 0.2394
    dùng σ không chia n: 11.6619  ⇒ P = 0.3985</div>

<h3>Lời giải Bài 8</h3>
<p><strong>Nhận diện:</strong> hai tổng thể độc lập, lệch phải nhưng n = 36 ≥ 30 ⇒ dùng CLT; (a)–(c) về từng trung bình mẫu, (d)–(f) về hiệu.</p>
<ol>
<li>(a) SE(X̄<sub>N</sub>) = 36/√36 = 36/6 = <strong>6 ms</strong>; SE(X̄<sub>S</sub>) = 27/6 = <strong>4.5 ms</strong>.</li>
<li>(b) z = (192 − 180)/6 = 2 ⇒ P(X̄<sub>N</sub> &gt; 192) = 1 − 0.9772 = <strong>0.0228</strong>.</li>
<li>(c) n ≥ (36/3)² = 12² = <strong>144</strong>.</li>
<li>(d) E(X̄<sub>N</sub> − X̄<sub>S</sub>) = 180 − 172 = 8; V = 36²/36 + 27²/36 = 1296/36 + 729/36 = 36 + 20.25 = 56.25; SD = √56.25 = 7.5. z = (15.5 − 8)/7.5 = 1 ⇒ P = 1 − 0.8413 = <strong>0.1587</strong>.</li>
<li>(e) 2.5% đuôi phải ⇒ d = 8 + 1.96 × 7.5 = 8 + 14.7 = <strong>22.7 ms</strong>.</li>
<li>(f) V = (36² + 27²)/n = (1296 + 729)/n = 2025/n; SD ≤ 5 ⇔ 2025/n ≤ 25 ⇔ n ≥ 81 ⇒ <strong>n = 81</strong> (đúng bằng 81, SD = 5.0000).</li>
</ol>
<p>Kết luận: dù trung bình thật của Node.js chậm hơn 8 ms, vẫn có khoảng 16% khả năng một cặp mẫu 36 request cho chênh lệch từ 15.5 ms trở lên. Muốn chênh lệch đo được "ổn định" hơn (SD ≤ 5 ms) phải gấp hơn hai lần dữ liệu (81 thay vì 36 mỗi nhóm). Câu (f) khớp đúng 81 nên không có chuyện làm tròn; nếu ra số lẻ thì luôn làm tròn LÊN.</p>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()
muN, sN, muS, sS, n = 180, 36, 172, 27, 36
print("(a) SE(X̄N) = 36/√36 =", sN / math.sqrt(n), " SE(X̄S) = 27/√36 =", sS / math.sqrt(n))
print("(b) P(X̄N &gt; 192) = 1 − Φ(2) =", round(1 - Z.cdf((192 - muN) / (sN / math.sqrt(n))), 4))
print("(c) SE ≤ 3 ⇒ n ≥ (36/3)² =", (sN / 3) ** 2)
var = sN ** 2 / n + sS ** 2 / n
sd = math.sqrt(var)
print("(d) E(X̄N − X̄S) =", muN - muS, " V =", sN ** 2 / n, "+", sS ** 2 / n, "=", var, " SD =", sd)
print("    P(X̄N − X̄S &gt; 15.5) = 1 − Φ((15.5 − 8)/7.5) = 1 − Φ(1) =", round(1 - Z.cdf((15.5 - 8) / sd), 4))
print("(e) giá trị d sao cho 2.5% hiệu số vượt d: 8 + 1.96·7.5 =", round(8 + Z.inv_cdf(0.975) * sd, 2))
print("(f) n bằng nhau cho cả hai nhóm, SD(hiệu) ≤ 5: (1296 + 729)/n ≤ 25 ⇒ n ≥", (sN ** 2 + sS ** 2) / 25)
for m in (80, 81):
    print("    kiểm n =", m, ": SD =", round(math.sqrt((sN ** 2 + sS ** 2) / m), 4))</code></pre>
<div class="out">(a) SE(X̄N) = 36/√36 = 6.0  SE(X̄S) = 27/√36 = 4.5
(b) P(X̄N &gt; 192) = 1 − Φ(2) = 0.0228
(c) SE ≤ 3 ⇒ n ≥ (36/3)² = 144.0
(d) E(X̄N − X̄S) = 8  V = 36.0 + 20.25 = 56.25  SD = 7.5
    P(X̄N − X̄S &gt; 15.5) = 1 − Φ((15.5 − 8)/7.5) = 1 − Φ(1) = 0.1587
(e) giá trị d sao cho 2.5% hiệu số vượt d: 8 + 1.96·7.5 = 22.7
(f) n bằng nhau cho cả hai nhóm, SD(hiệu) ≤ 5: (1296 + 729)/n ≤ 25 ⇒ n ≥ 81.0
    kiểm n = 80 : SD = 5.0312
    kiểm n = 81 : SD = 5.0</div>

<h3>🐍 Kiểm chéo bằng mô phỏng Monte Carlo</h3>
<p>Mỗi đáp số trên là lý thuyết. Chương trình dưới lặp lại bốn bài bằng cách lấy hàng chục nghìn mẫu thật và đếm. Nếu đếm được ≈ lý thuyết thì công thức và cách tính tay đều đúng. Lưu thành <code>11-mo-phong-kiem.py</code>, chạy <code>python3 11-mo-phong-kiem.py</code> (Mac) hoặc <code>py 11-mo-phong-kiem.py</code> (Windows).</p>
<pre><code class="language-python">import math
import random

random.seed(606)
M = 40000
print("Mô phỏng", M, "mẫu để kiểm bốn đáp số của phần lời giải")

n = 16
c = 0
for _ in range(M):
    xb = sum(random.gauss(512, 40) for _ in range(n)) / n
    if xb &gt; 520:
        c += 1
print("Bài 4(a): P(X̄ &gt; 520), N(512, 40²), n = 16:  mô phỏng", round(c / M, 4), " | lý thuyết 0.2119")

n = 64
c = 0
for _ in range(M):
    xb = sum(random.expovariate(1 / 8) for _ in range(n)) / n
    if xb &gt; 9.5:
        c += 1
print("Bài 5(a): P(X̄ &gt; 9.5), mũ trung bình 8, n = 64:  mô phỏng", round(c / M, 4), " | CLT 0.0668 | chính xác 0.0726")

c = 0
for _ in range(M):
    a = sum(random.gauss(0, 6) for _ in range(9)) / 9
    b = sum(random.gauss(0, 10) for _ in range(20)) / 20
    if a - b &gt; 4.5:
        c += 1
print("Bài 7(c): P(X̄A − X̄B &gt; 4.5) khi μA = μB:  mô phỏng", round(c / M, 4), " | lý thuyết", round(1 - 0.9331927987311419, 4))

c = 0
for _ in range(M):
    x = sum(random.gauss(180, 36) for _ in range(36)) / 36
    y = sum(random.gauss(172, 27) for _ in range(36)) / 36
    if x - y &gt; 15.5:
        c += 1
print("Bài 8(d): P(X̄N − X̄S &gt; 15.5):  mô phỏng", round(c / M, 4), " | lý thuyết 0.1587")</code></pre>
<div class="out">Mô phỏng 40000 mẫu để kiểm bốn đáp số của phần lời giải
Bài 4(a): P(X̄ &gt; 520), N(512, 40²), n = 16:  mô phỏng 0.2133  | lý thuyết 0.2119
Bài 5(a): P(X̄ &gt; 9.5), mũ trung bình 8, n = 64:  mô phỏng 0.073  | CLT 0.0668 | chính xác 0.0726
Bài 7(c): P(X̄A − X̄B &gt; 4.5) khi μA = μB:  mô phỏng 0.0671  | lý thuyết 0.0668
Bài 8(d): P(X̄N − X̄S &gt; 15.5):  mô phỏng 0.1609  | lý thuyết 0.1587</div>
<p>Bốn kết quả khớp lý thuyết trong khoảng sai số mô phỏng (cỡ 0.002–0.003 với 40 000 mẫu). Chú ý dòng Bài 5(a): mô phỏng 0.073 gần đáp số CHÍNH XÁC 0.0726 hơn là 0.0668 của CLT — đúng như nhận xét ở lời giải: CLT là xấp xỉ, hơi thấp ở đuôi phải khi tổng thể lệch phải.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — mô phỏng không "chứng minh" gì khi dùng cho đáp số thi.</strong> Mô phỏng chỉ cho bạn sự yên tâm rằng cách làm đúng; đề thi luôn có đáp số duy nhất theo công thức (0.0668, không phải 0.0726). Hãy dùng mô phỏng để KIỂM, đừng thay lời giải tay bằng nó, và nhớ <code>random.seed</code> cố định thì kết quả mới lặp lại được.</p></div>

<h3>🚀 Thử thách thêm</h3>
<p>Dành cho ai làm xong sớm. Hai ý, cả hai đều ra ngoài giáo trình nên không thi, nhưng giúp hiểu sâu.</p>
<ol>
<li><strong>Chia ngân sách đo.</strong> Bạn có đúng 100 phép đo để so hai máy; máy 1 có σ = 30, máy 2 có σ = 10. Chia n₁ + n₂ = 100 thế nào để SD của hiệu √(σ₁²/n₁ + σ₂²/n₂) nhỏ nhất? (Đoán trước, rồi chạy.)</li>
<li><strong>Khi CLT không áp dụng.</strong> Phân phối Cauchy không có trung bình (không có μ hữu hạn). Trung bình mẫu của nó có "ổn định" khi n tăng không? So với chuẩn.</li>
</ol>
<pre><code class="language-python">import math
import random
from statistics import mean

print("Thử thách 1: chia 100 phép đo cho hai máy sao cho SD của hiệu nhỏ nhất")
s1, s2 = 30, 10
best = None
for n1 in range(1, 100):
    n2 = 100 - n1
    sd = math.sqrt(s1 ** 2 / n1 + s2 ** 2 / n2)
    if best is None or sd &lt; best[0]:
        best = (sd, n1, n2)
    if n1 in (10, 25, 50, 75, 90):
        print(f"n1 = {n1:2d}, n2 = {n2:2d}: SD(hiệu) = {sd:.4f}")
print("tốt nhất: n1 =", best[1], " n2 =", best[2], " SD =", round(best[0], 4))
print("tỉ lệ n1 : n2 =", best[1], ":", best[2], " | tỉ lệ sigma1 : sigma2 =", s1, ":", s2)

print()
print("Thử thách 2: trung bình của phân phối Cauchy KHÔNG ổn định khi n tăng")
random.seed(13)
def cauchy():
    return math.tan(math.pi * (random.random() - 0.5))
def gauss():
    return random.gauss(0, 1)
for n in (10, 1000, 100000):
    mc = [mean(cauchy() for _ in range(n)) for _ in range(5)]
    mg = [mean(gauss() for _ in range(n)) for _ in range(5)]
    print(f"n = {n:6d}")
    print("   Cauchy x̄:", [round(v, 2) for v in mc])
    print("   Chuẩn  x̄:", [round(v, 4) for v in mg])</code></pre>
<div class="out">Thử thách 1: chia 100 phép đo cho hai máy sao cho SD của hiệu nhỏ nhất
n1 = 10, n2 = 90: SD(hiệu) = 9.5452
n1 = 25, n2 = 75: SD(hiệu) = 6.1101
n1 = 50, n2 = 50: SD(hiệu) = 4.4721
n1 = 75, n2 = 25: SD(hiệu) = 4.0000
n1 = 90, n2 = 10: SD(hiệu) = 4.4721
tốt nhất: n1 = 75  n2 = 25  SD = 4.0
tỉ lệ n1 : n2 = 75 : 25  | tỉ lệ sigma1 : sigma2 = 30 : 10

Thử thách 2: trung bình của phân phối Cauchy KHÔNG ổn định khi n tăng
n =     10
   Cauchy x̄: [-0.49, -2.26, 1.51, 2.19, -0.46]
   Chuẩn  x̄: [0.42, -0.3348, 0.5705, -0.1915, 0.4693]
n =   1000
   Cauchy x̄: [-0.04, 0.24, -1.03, -0.06, 4.12]
   Chuẩn  x̄: [0.0601, 0.0115, -0.0214, -0.0223, -0.0012]
n = 100000
   Cauchy x̄: [3.84, 9.07, 0.24, 0.56, -2.23]
   Chuẩn  x̄: [0.0038, 0.0059, 0.0033, 0.004, 0.0]</div>
<p>Ý 1: phép chia tốt nhất là 75 : 25, đúng bằng tỉ lệ σ₁ : σ₂ = 30 : 10; nhóm "ồn" hơn nhận nhiều phép đo hơn tỉ lệ thuận với σ (SD = 4.0000, tốt hơn chia đôi 4.4721). Ý 2: với chuẩn, x̄ co về 0 khi n tăng (0.0038, 0.0059, … ở n = 100 000); với Cauchy, x̄ ở n = 100 000 vẫn nhảy lung tung (3.84, 9.07, −2.23, …): luật số lớn và CLT cần μ, σ² hữu hạn.</p>

<h3>🎯 Từ bài tập tới phòng thi</h3>
<p><strong>(a) Các dạng câu của chương này trong PT/FE</strong> (rút từ đề thật, nói định tính):</p>
<ul>
<li><strong>Sai số chuẩn của trung bình mẫu</strong> cho μ, σ hoặc σ² và n. Đề hay cho <em>phương sai</em> để thử bạn có khai căn không; phương án nhiễu là σ²/n, σ chưa chia, hoặc σ/n.</li>
<li><strong>Tìm cỡ mẫu</strong> để sai số chuẩn bằng một giá trị cho trước ("how large must the random sample be …"); đáp số là số nguyên làm tròn LÊN.</li>
<li><strong>Đúng/sai về phân phối mẫu của trung bình</strong>: "mean luôn là μ" (đúng), "SD luôn là σ" (sai, là σ/√n), "hình dạng luôn xấp xỉ chuẩn" (sai nếu không có điều kiện). Câu CLT điền chỗ trống: "for sample sizes greater than 40 … approximately normal <em>regardless of the shape of the population</em>".</li>
<li><strong>Xác suất của trung bình mẫu</strong>: P(X̄ &gt; a) hoặc P(X̄ &lt; a) trên tổng thể chuẩn, và dạng ngược "above what value do 2.5% of the sample means fall" (dùng z<sub>0.025</sub> = 1.96).</li>
<li><strong>Hiệu hai trung bình mẫu</strong>: hai mẫu cỡ khác nhau từ hai tổng thể chuẩn có phương sai cho trước, hỏi P(X̄ − Ȳ &gt; a); cần cộng phương sai.</li>
<li><strong>Điểm ước lượng</strong> của trung bình, phương sai, độ lệch chuẩn, tỷ lệ từ vài con số; và khái niệm ước lượng không chệch.</li>
</ul>
<p><strong>(b) Sáu câu trắc nghiệm kiểu đề thật</strong> (số khác đề thật; mọi đáp số kiểm bằng <code>12-de.py</code>):</p>
<p><strong>Câu 1.</strong> A population has variance 81. For a random sample of n = 36, the standard error of the sample mean is: A. 2.25 · B. 1.5 · C. 9 · D. 0.25.</p>
<p><strong>Câu 2.</strong> A random sample of n = 10 is drawn from a strongly right-skewed (exponential) population with mean μ and standard deviation σ. Which are true? (i) E(X̄) = μ. (ii) The standard deviation of X̄ is σ/√n. (iii) X̄ is approximately normal for every n. A. (i) only · B. (iii) only · C. (i) and (ii) only · D. All three.</p>
<p><strong>Câu 3.</strong> A normal population has mean 75 and standard deviation 12. For a random sample of n = 36, P(X̄ &lt; 72) equals: A. 0.0668 · B. 0.4013 · C. 0.2266 · D. 0.9332.</p>
<p><strong>Câu 4.</strong> A normal population has μ = 40 and σ = 15. A random sample of n = 25 is taken. Above what value do 5% of the sample means fall? (Use z<sub>0.05</sub> = 1.645.) A. 64.675 · B. 45.88 · C. 35.065 · D. 44.935.</p>
<p><strong>Câu 5.</strong> X̄ is the mean of a sample of n = 16 from a normal population with variance 64; Ȳ is the mean of an independent sample of n = 25 from a normal population with variance 125; both populations have the same mean. P(X̄ − Ȳ &gt; 6) equals: A. 0.2525 · B. 0.0228 · C. 0.0783 · D. 0.3313.</p>
<p><strong>Câu 6.</strong> The population variance is 100. What is the smallest sample size n so that the standard error of the sample mean is at most 1.6 (SE ≤ 1.6)? A. 7 · B. 39 · C. 63 · D. 40.</p>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()

def r(x):
    return round(x, 4)

print("Câu 1: σ² = 81, n = 36, sai số chuẩn của x̄")
sigma = math.sqrt(81)
print("  A 2.25 = σ²/n:", 81 / 36, "| B 1.5 = σ/√n:", sigma / math.sqrt(36), "| C 9 = σ:", sigma, "| D 0.25 = σ/n:", sigma / 36)
print("  đáp án: B")

print("Câu 2: mẫu ngẫu nhiên n = 10 từ tổng thể mũ; (i) E(x̄) = μ  (ii) SD(x̄) = σ/√n  (iii) x̄ xấp xỉ chuẩn với mọi n")
print("  (i) luôn đúng (đại số); (ii) luôn đúng (đại số, các quan sát độc lập); (iii) KHÔNG: n = 10 và tổng thể lệch mạnh")
print("  ví dụ độ lệch của x̄ = 2/√n =", r(2 / math.sqrt(10)), "(chuẩn thì bằng 0)")
print("  đáp án: C (chỉ (i) và (ii))")

print("Câu 3: μ = 75, σ = 12, n = 36, P(x̄ &lt; 72)")
se = 12 / math.sqrt(36)
print("  SE =", se, " z =", (72 - 75) / se)
print("  A 0.0668 = Φ(−1.5):", r(Z.cdf(-1.5)))
print("  B 0.4013 = dùng σ, z = −0.25:", r(Z.cdf((72 - 75) / 12)))
print("  C 0.2266 = dùng σ²/n = 4, z = −0.75:", r(Z.cdf((72 - 75) / (144 / 36))))
print("  D 0.9332 = 1 − Φ(−1.5), nhầm đuôi:", r(1 - Z.cdf(-1.5)))
print("  đáp án: A")

print("Câu 4: μ = 40, σ = 15, n = 25; giá trị c sao cho 5% các x̄ vượt c, z_0.05 = 1.645")
se = 15 / 5
print("  SE =", se)
print("  A 64.675 = 40 + 1.645·σ:", r(40 + 1.645 * 15))
print("  B 45.88 = 40 + 1.96·SE (hai phía):", r(40 + 1.96 * se))
print("  C 35.065 = 40 − 1.645·SE (đuôi trái):", r(40 - 1.645 * se))
print("  D 44.935 = 40 + 1.645·SE:", r(40 + 1.645 * se))
print("  đáp án: D")

print("Câu 5: x̄ (n = 16, σ² = 64) và ȳ (n = 25, σ² = 125), cùng μ, độc lập; P(x̄ − ȳ &gt; 6)")
v = 64 / 16 + 125 / 25
sd = math.sqrt(v)
print("  V =", 64 / 16, "+", 125 / 25, "=", v, " SD =", sd, " z =", 6 / sd)
print("  A 0.2525 = lấy 9 làm SD, z = 0.6667:", r(1 - Z.cdf(6 / v)))
print("  B 0.0228 = đúng:", r(1 - Z.cdf(6 / sd)))
sec = 8 / 4 + math.sqrt(125) / 5
print("  C 0.0783 = cộng hai SE =", r(sec), ":", r(1 - Z.cdf(6 / sec)))
sg = math.sqrt(64 + 125)
print("  D 0.3313 = quên chia n, SD =", r(sg), ":", r(1 - Z.cdf(6 / sg)))
print("  đáp án: B")

print("Câu 6: σ² = 100, cần SE ≤ 1.6, cỡ mẫu nhỏ nhất")
x = 100 / 1.6 ** 2
print("  n = σ²/SE² =", r(x), "⇒", math.ceil(x), "| SE tại 39:", r(10 / math.sqrt(39)), " tại 40:", r(10 / math.sqrt(40)))
print("  A 7 = σ/SE =", 10 / 1.6, "làm tròn lên:", math.ceil(10 / 1.6))
print("  B 39 = làm tròn xuống:", int(x))
print("  C 63 = σ²/SE =", 100 / 1.6, "làm tròn lên:", math.ceil(100 / 1.6))
print("  D 40 = đúng:", math.ceil(x))
print("  đáp án: D")</code></pre>
<div class="out">Câu 1: σ² = 81, n = 36, sai số chuẩn của x̄
  A 2.25 = σ²/n: 2.25 | B 1.5 = σ/√n: 1.5 | C 9 = σ: 9.0 | D 0.25 = σ/n: 0.25
  đáp án: B
Câu 2: mẫu ngẫu nhiên n = 10 từ tổng thể mũ; (i) E(x̄) = μ  (ii) SD(x̄) = σ/√n  (iii) x̄ xấp xỉ chuẩn với mọi n
  (i) luôn đúng (đại số); (ii) luôn đúng (đại số, các quan sát độc lập); (iii) KHÔNG: n = 10 và tổng thể lệch mạnh
  ví dụ độ lệch của x̄ = 2/√n = 0.6325 (chuẩn thì bằng 0)
  đáp án: C (chỉ (i) và (ii))
Câu 3: μ = 75, σ = 12, n = 36, P(x̄ &lt; 72)
  SE = 2.0  z = -1.5
  A 0.0668 = Φ(−1.5): 0.0668
  B 0.4013 = dùng σ, z = −0.25: 0.4013
  C 0.2266 = dùng σ²/n = 4, z = −0.75: 0.2266
  D 0.9332 = 1 − Φ(−1.5), nhầm đuôi: 0.9332
  đáp án: A
Câu 4: μ = 40, σ = 15, n = 25; giá trị c sao cho 5% các x̄ vượt c, z_0.05 = 1.645
  SE = 3.0
  A 64.675 = 40 + 1.645·σ: 64.675
  B 45.88 = 40 + 1.96·SE (hai phía): 45.88
  C 35.065 = 40 − 1.645·SE (đuôi trái): 35.065
  D 44.935 = 40 + 1.645·SE: 44.935
  đáp án: D
Câu 5: x̄ (n = 16, σ² = 64) và ȳ (n = 25, σ² = 125), cùng μ, độc lập; P(x̄ − ȳ &gt; 6)
  V = 4.0 + 5.0 = 9.0  SD = 3.0  z = 2.0
  A 0.2525 = lấy 9 làm SD, z = 0.6667: 0.2525
  B 0.0228 = đúng: 0.0228
  C 0.0783 = cộng hai SE = 4.2361 : 0.0783
  D 0.3313 = quên chia n, SD = 13.7477 : 0.3313
  đáp án: B
Câu 6: σ² = 100, cần SE ≤ 1.6, cỡ mẫu nhỏ nhất
  n = σ²/SE² = 39.0625 ⇒ 40 | SE tại 39: 1.6013  tại 40: 1.5811
  A 7 = σ/SE = 6.25 làm tròn lên: 7
  B 39 = làm tròn xuống: 39
  C 63 = σ²/SE = 62.5 làm tròn lên: 63
  D 40 = đúng: 40
  đáp án: D</div>
<table>
<thead><tr><th>Câu</th><th>Đáp án</th><th>Lời giải ngắn</th><th>Vì sao phương án nhiễu hấp dẫn mà sai</th></tr></thead>
<tbody>
<tr><td>1</td><td><strong>B. 1.5</strong></td><td>σ = √81 = 9; SE = 9/√36 = 9/6 = 1.5.</td><td>A (2.25) = σ²/n: quên khai căn phương sai. C (9) = σ: quên chia √n. D (0.25) = σ/n: chia cho n thay vì √n.</td></tr>
<tr><td>2</td><td><strong>C. (i) and (ii) only</strong></td><td>(i) và (ii) là đại số, đúng với mọi n và mọi hình dạng. (iii) cần n lớn: ở n = 10, độ lệch của X̄ vẫn là 2/√10 = 0.6325 (chuẩn thì 0).</td><td>D (cả ba) hấp dẫn vì "CLT" nghe như luôn đúng. B chỉ chọn mệnh đề sai. A bỏ sót (ii).</td></tr>
<tr><td>3</td><td><strong>A. 0.0668</strong></td><td>SE = 12/√36 = 2; z = (72 − 75)/2 = −1.5; Φ(−1.5) = 0.0668.</td><td>B (0.4013) dùng σ = 12: z = −0.25. C (0.2266) dùng σ²/n = 4: z = −0.75. D (0.9332) = 1 − 0.0668: nhầm đuôi.</td></tr>
<tr><td>4</td><td><strong>D. 44.935</strong></td><td>SE = 15/√25 = 3; c = 40 + 1.645 × 3 = 44.935.</td><td>A (64.675) = 40 + 1.645 × 15: dùng σ. B (45.88) dùng z<sub>0.025</sub> = 1.96 (hai phía) trong khi đề nói 5% một phía. C (35.065) là đuôi trái.</td></tr>
<tr><td>5</td><td><strong>B. 0.0228</strong></td><td>V = 64/16 + 125/25 = 4 + 5 = 9; SD = 3; z = 6/3 = 2; 1 − Φ(2) = 0.0228.</td><td>A (0.2525) lấy 9 làm SD (quên căn). C (0.0783) cộng hai SE (2 + 2.2361 = 4.2361). D (0.3313) quên chia n: √(64 + 125) = 13.7477.</td></tr>
<tr><td>6</td><td><strong>D. 40</strong></td><td>n = σ²/SE² = 100/1.6² = 100/2.56 = 39.0625 ⇒ 40. Kiểm: n = 39 cho SE = 1.6013 &gt; 1.6; n = 40 cho 1.5811.</td><td>B (39) làm tròn xuống: SE vẫn lớn hơn 1.6. C (63) = σ²/SE = 62.5 làm tròn: quên bình phương SE. A (7) = σ/SE = 6.25 làm tròn: quên bình phương.</td></tr>
</tbody>
</table>
<p><strong>(c) Mẹo làm nhanh và cách tự kiểm:</strong> (1) Đề cho phương sai thì khai căn NGAY để có σ. (2) SE của trung bình luôn &lt; σ (khi n &gt; 1); đáp án ≥ σ là sai. (3) Xác suất trong [0, 1]; nếu a lớn hơn μ thì P(X̄ &gt; a) &lt; 0.5. (4) Phương sai của hiệu = TỔNG hai phương sai, không bao giờ âm. (5) Tìm n: thay n về SE xem có ≤ mục tiêu không, rồi làm tròn LÊN. (6) Câu đúng/sai: E(X̄) = μ và SD(X̄) = σ/√n luôn đúng (mẫu ngẫu nhiên); hình chuẩn thì cần điều kiện.</p>
<p><strong>(d) Bẫy hay sai:</strong> σ so với σ/√n; σ² so với σ; σ/n so với σ/√n; làm tròn n xuống; cộng SE thay vì cộng phương sai; đuôi trái/phải; dùng z<sub>0.025</sub> khi đề nói 5% một phía (và ngược lại); nghĩ "n ≥ 30 làm dữ liệu thành chuẩn" (chỉ làm X̄ gần chuẩn).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đổi chủ ngữ giữa chừng.</strong> Bài 4(d) và 5(c) hỏi về MỘT quan sát nằm ngay cạnh câu hỏi về trung bình. Một số học sinh dùng nhầm công thức của câu trước cho câu sau. Trước mỗi câu, hỏi: "đại lượng này là một lần đo, là trung bình của n lần đo, hay là tổng?" — rồi mới chọn mẫu số của z.</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Một ví dụ rất thật cho dân phần mềm: <strong>cảnh báo hiệu năng dựa trên trung bình của một cửa sổ request</strong>. Giả sử (số giả định) một endpoint của cuongthai.com có thời gian phản hồi trung bình 180 ms, độ lệch chuẩn 120 ms và lệch phải mạnh (đa số nhanh, thỉnh thoảng rất chậm). Cảnh báo theo TỪNG request sẽ kêu liên tục; cảnh báo theo trung bình của 100 request gần nhất thì ổn định hơn nhiều. Đặt ngưỡng ở μ + 3·SE là áp trực tiếp bài 6.4.</p>
<pre><code class="language-python">import math
import random
from statistics import NormalDist

Z = NormalDist()
random.seed(1505)

# Latency model (made-up): 60 ms + exponential with mean 120 ms  ⇒ mu = 180 ms, sigma = 120 ms (right-skewed)
mu, sigma, n = 180, 120, 100
se = sigma / math.sqrt(n)
c = mu + 3 * se
print(f"Ngưỡng cảnh báo cho trung bình của {n} request: c = mu + 3·SE = {c} ms (SE = {se})")
print("Tỉ lệ báo động giả theo CLT (chuẩn):", round(1 - Z.cdf(3), 5))
M = 20000
alarm = 0
for _ in range(M):
    xb = sum(60 + random.expovariate(1 / 120) for _ in range(n)) / n
    if xb &gt; c:
        alarm += 1
print("Mô phỏng", M, "cửa sổ (hệ thống KHỎE):", alarm, "lần báo động giả ⇒", round(alarm / M, 5))
one = sum(1 for _ in range(200000) if 60 + random.expovariate(1 / 120) &gt; c) / 200000
print("Nếu báo động theo TỪNG request vượt", c, "ms: tỉ lệ vượt =", round(one, 4))
print("n nên chọn thế nào: SE theo n")
for m in (25, 100, 400):
    print(f"n = {m:3d}: SE = {sigma / math.sqrt(m):.1f} ms,  ngưỡng mu + 3·SE = {mu + 3 * sigma / math.sqrt(m):.1f} ms")</code></pre>
<div class="out">Ngưỡng cảnh báo cho trung bình của 100 request: c = mu + 3·SE = 216.0 ms (SE = 12.0)
Tỉ lệ báo động giả theo CLT (chuẩn): 0.00135
Mô phỏng 20000 cửa sổ (hệ thống KHỎE): 55 lần báo động giả ⇒ 0.00275
Nếu báo động theo TỪNG request vượt 216.0 ms: tỉ lệ vượt = 0.271
n nên chọn thế nào: SE theo n
n =  25: SE = 24.0 ms,  ngưỡng mu + 3·SE = 252.0 ms
n = 100: SE = 12.0 ms,  ngưỡng mu + 3·SE = 216.0 ms
n = 400: SE = 6.0 ms,  ngưỡng mu + 3·SE = 198.0 ms</div>
<p>Đọc kết quả: SE = 120/√100 = 12 ms, ngưỡng = 216 ms. Theo CLT, báo động giả chỉ khoảng 0.00135 mỗi cửa sổ; mô phỏng với dữ liệu lệch phải cho 0.00275, gấp khoảng hai lần: CLT với n = 100 vẫn hơi đánh giá thấp đuôi phải của tổng thể lệch (đúng như bài 6.4). Nhưng nếu báo động theo TỪNG request vượt 216 ms thì chừng 27% request (cứ 100 request có khoảng 27 cái) vượt ngưỡng, nghĩa là cảnh báo kêu liên tục và vô dụng. Chọn n là đánh đổi: n lớn thì SE nhỏ, ngưỡng sát μ hơn và nhạy hơn (n = 400 cho ngưỡng 198 ms) nhưng phải chờ nhiều request hơn mới có một điểm dữ liệu.</p>
<p>Công cụ thật: Excel (<code>AVERAGE</code>, <code>STDEV.S</code>, <code>NORM.S.DIST</code>), Python <code>statistics</code> như bài này, và SQL (<code>AVG</code>, <code>STDDEV_SAMP</code>, <code>COUNT</code> theo cửa sổ thời gian). Lưu ý nhỏ: thời gian phản hồi thật thường có tương quan theo thời gian (request liên tiếp không hoàn toàn độc lập), nên SE thật có thể lớn hơn σ/√n — hãy kiểm bằng cách lấy các cửa sổ cách xa nhau.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Độ lệch chuẩn và sai số chuẩn khác nhau chỗ nào?"</strong> — Độ lệch chuẩn đo độ phân tán của <em>từng quan sát</em>; sai số chuẩn là độ lệch chuẩn của <em>một thống kê</em> (như x̄), bằng σ/√n, nên nhỏ hơn và giảm khi n tăng.</li>
<li><strong>"Muốn độ chính xác của số trung bình gấp đôi thì cần thêm bao nhiêu dữ liệu?"</strong> — Gấp BỐN, vì SE tỉ lệ 1/√n. Đây là lý do thu thêm dữ liệu có "lợi suất giảm dần".</li>
<li><strong>"Dữ liệu của em lệch phải, có dùng trung bình và công thức chuẩn được không?"</strong> — Được cho trung bình mẫu khi n đủ lớn nhờ CLT (n ≥ 30 là quy ước, lệch mạnh cần nhiều hơn); nhưng nói rõ là xấp xỉ, và với dữ liệu lệch nên báo thêm trung vị hoặc p95 (xem bài 5.3, 5.5).</li>
</ul>

<h3>★ Nâng cao / ngoài giáo trình (không thi)</h3>
<ul>
<li><strong>Hiệu chỉnh quần thể hữu hạn.</strong> Lấy mẫu không hoàn lại từ tổng thể có N phần tử thì SD(X̄) = (σ/√n) · √((N − n)/(N − 1)). Ở Mốc dự án 5 với n/N = 12.5% bạn đã thấy cột hiệu chỉnh 0.709 khớp con số thật 0.711, còn σ/√n = 0.757 hơi cao. Khi N rất lớn so với n, hệ số này ≈ 1 và bị bỏ qua.</li>
<li><strong>Phân bổ cỡ mẫu tối ưu.</strong> Với tổng n₁ + n₂ cố định, SD của hiệu nhỏ nhất khi n₁ : n₂ = σ₁ : σ₂ (Thử thách 1: 75 : 25 ứng với 30 : 10).</li>
<li><strong>Khi CLT thất bại.</strong> Nếu tổng thể không có trung bình hoặc phương sai hữu hạn (ví dụ Cauchy), trung bình mẫu không co về đâu cả (Thử thách 2).</li>
<li><strong>Bootstrap.</strong> Thay vì dựa vào công thức σ/√n, ta có thể lấy mẫu lặp CÓ hoàn lại từ chính mẫu để đo độ rung của bất kỳ thống kê nào — đúng tinh thần Mốc dự án 5. Học sâu hơn: khoá Statistics &amp; Data Science <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-3-bootstrap">bài 4.3 — Bootstrap</a>.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Bạn đo ping (ms) của 6 lần: 24, 31, 27, 29, 35, 26. Tính TAY (giấy + máy tính cầm tay) x̄, s (chia n − 1) và se(x̄) = s/√n.</li>
<li>Giả sử biết σ = 4 ms, μ = 28 ms. Với n = 36 lần đo, tính SE rồi P(X̄ &gt; 29).</li>
<li>Cần n bao nhiêu để SE ≤ 0.5 khi σ = 4?</li>
<li>Hai nhóm độc lập, σ<sub>1</sub> = 4, n<sub>1</sub> = 36 và σ<sub>2</sub> = 6, n<sub>2</sub> = 36: tính độ lệch chuẩn của X̄<sub>1</sub> − X̄<sub>2</sub>.</li>
<li>Chạy chương trình dưới và đối chiếu từng đáp số của bạn.</li>
</ol><p><strong>Đạt khi:</strong> bạn tính tay ra x̄ = 28.6667, s = 3.9328, se = 1.6055; SE = 0.6667 và P = 0.0668; n = 64; SD của hiệu = 1.2019 — rồi giải thích được bằng một câu vì sao ở bước 4 phương sai cộng chứ không trừ.</p></div>
<pre><code class="language-python">import math
from statistics import NormalDist, mean, stdev

Z = NormalDist()
ping = [24, 31, 27, 29, 35, 26]
n = len(ping)
print("Dữ liệu ping (ms):", ping)
print("1. x̄ =", round(mean(ping), 4), " s =", round(stdev(ping), 4), " se(x̄) =", round(stdev(ping) / math.sqrt(n), 4))
print("2. nếu σ = 4 ms (biết), n = 36: SE =", round(4 / 6, 4))
print("   P(x̄ &gt; 29) khi μ = 28:", round(1 - Z.cdf((29 - 28) / (4 / 6)), 4))
print("3. cỡ mẫu để SE ≤ 0.5 khi σ = 4:", math.ceil((4 / 0.5) ** 2))
print("4. hai nhóm: σ1 = 4, n1 = 36; σ2 = 6, n2 = 36 ⇒ SD(hiệu) =", round(math.sqrt(16 / 36 + 36 / 36), 4))</code></pre>
<div class="out">Dữ liệu ping (ms): [24, 31, 27, 29, 35, 26]
1. x̄ = 28.6667  s = 3.9328  se(x̄) = 1.6055
2. nếu σ = 4 ms (biết), n = 36: SE = 0.6667
   P(x̄ &gt; 29) khi μ = 28: 0.0668
3. cỡ mẫu để SE ≤ 0.5 khi σ = 4: 64
4. hai nhóm: σ1 = 4, n1 = 36; σ2 = 6, n2 = 36 ⇒ SD(hiệu) = 1.2019</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">point estimate (ước lượng điểm)</span><span class="v">một con số tính từ mẫu để đoán tham số: x̄ đoán μ, s² đoán σ², p̂ đoán p.</span></div>
<div class="kv"><span class="k">unbiased, bias (không chệch, độ chệch)</span><span class="v">E(θ̂) = θ thì không chệch; bias = E(θ̂) − θ. Là tính chất "trung bình dài hạn", không bảo đảm từng mẫu.</span></div>
<div class="kv"><span class="k">standard error, SE (sai số chuẩn)</span><span class="v">độ lệch chuẩn của chính ước lượng; với x̄ là σ/√n (hoặc s/√n khi chưa biết σ).</span></div>
<div class="kv"><span class="k">MSE (sai số bình phương trung bình)</span><span class="v">V(θ̂) + bias²: gộp độ rung và độ lệch.</span></div>
<div class="kv"><span class="k">sampling distribution (phân phối mẫu)</span><span class="v">phân phối của một thống kê khi lặp lại việc lấy mẫu cỡ n nhiều lần.</span></div>
<div class="kv"><span class="k">Central Limit Theorem, CLT (Định lý giới hạn trung tâm)</span><span class="v">với n lớn, X̄ ≈ N(μ, σ²/n) bất kể hình dạng tổng thể (điều kiện: μ, σ² hữu hạn).</span></div>
<div class="kv"><span class="k">independent samples (mẫu độc lập)</span><span class="v">hai mẫu không liên quan nhau; khi đó V(X̄₁ − X̄₂) = σ₁²/n₁ + σ₂²/n₂.</span></div>
<div class="kv"><span class="k">finite population correction (hiệu chỉnh quần thể hữu hạn)</span><span class="v">(★) hệ số √((N − n)/(N − 1)) khi lấy mẫu không hoàn lại từ tổng thể nhỏ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Mọi bài chương 6 bắt đầu từ chủ ngữ: một quan sát (σ), trung bình (σ/√n), tổng (σ√n), tỷ lệ (√(p(1 − p)/n)) hay hiệu (√(σ₁²/n₁ + σ₂²/n₂)).</li>
<li>x̄, s² (chia n − 1) và p̂ là ước lượng không chệch; MSE = V + bias², và ước lượng chệch vẫn có thể có MSE nhỏ ở một số μ nhưng giáo trình chọn "không chệch".</li>
<li>SE = σ/√n: muốn SE nhỏ đi một nửa phải gấp BỐN n; tìm n thì n = (σ/SE)² và làm tròn LÊN; đề cho phương sai thì khai căn trước.</li>
<li>E(X̄) = μ và SD(X̄) = σ/√n luôn đúng; X̄ chỉ XẤP XỈ chuẩn khi tổng thể chuẩn (đúng mọi n) hoặc n lớn (CLT, quy ước n ≥ 30; lệch mạnh cần nhiều hơn).</li>
<li>Với hiệu hai trung bình mẫu độc lập, PHƯƠNG SAI cộng dù phép tính là trừ; không bao giờ cộng hai SE hay trừ hai phương sai.</li>
<li>Mốc dự án 5: coi bộ dữ liệu là tổng thể, lấy mẫu lặp và chứng kiến chính SD của x̄ khớp σ/√n (có hiệu chỉnh khi n/N lớn) và hình của x̄ gần chuẩn dần khi n tăng.</li>
</ul>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Python statistics — tài liệu chính thức</span><span class="lc-sub">NormalDist, mean, variance, stdev, quantiles: mọi hàm dùng trong bài này.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Standard_error" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Standard error — Wikipedia</span><span class="lc-sub">Định nghĩa, công thức σ/√n và các biến thể (tiếng Anh) để quen từ vựng đề thi.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Central_limit_theorem" target="_blank" rel="noopener">
  <span class="lc-ico">🔔</span>
  <span class="lc-body"><span class="lc-title">Central limit theorem — Wikipedia</span><span class="lc-sub">Phát biểu chính xác, điều kiện và hình minh hoạ của CLT.</span></span>
</a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-2-clt">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Statistics &amp; Data Science — bài 4.2: CLT và sai số chuẩn</span><span class="lc-sub">Muốn học sâu hơn: mô phỏng CLT và sai số chuẩn bằng công cụ khoa học dữ liệu.</span></span>
</a>
<a class="link-card" href="/exam?course=MAS291">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAS291</span><span class="lc-sub">Luyện đề PT/FE thật; chọn câu về sai số chuẩn và phân phối mẫu của trung bình.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.6 — Chapter 6 quiz|||6.6 — Kiểm tra Chương 6",
      slug: "mas291-d6-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu kiểm tra Chương 6: ước lượng điểm, độ chệch, sai số chuẩn, MSE, phân phối của trung bình mẫu, CLT và hiệu hai trung bình mẫu.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 6 · Lesson 6.6 · Quiz — Montgomery Ch7: point estimation and sampling distributions (FLM sessions 31–32)</span>
<h2>Eight questions that show whether Chapter 6 really stuck</h2>
<p class="lead">Questions 1–4 follow lesson 6.3 (point estimation) and questions 5–8 follow lesson 6.4 (the Central Limit Theorem). They look like Progress Test and Final Exam items. Work each one on paper first, then pick an option. Confidence intervals come next: they are Chapter 7 of the web course (Montgomery Ch8), not Montgomery Ch7.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can compute a point estimate (a number guessed from the sample): p̂ = x/n, x̄, and s² = Σ(xᵢ − x̄)²/(n − 1) (Σ is read "sigma": add them all up).</li>
<li>I know why s² divides by n − 1 (unbiased) and that dividing by n gives a biased estimator.</li>
<li>I can compute the standard error SE(x̄) = σ/√n and find the n that gives a target SE (multiply n by 4 to halve SE).</li>
<li>I can compute MSE = V(Θ̂) + (bias)², where bias = E(Θ̂) − θ.</li>
<li>I can standardise a sample mean, z = (x̄ − μ)/(σ/√n), and also find the value that 10% of sample means exceed.</li>
<li>I can handle the difference of two sample means: variances add, V(x̄₁ − x̄₂) = σ₁²/n₁ + σ₂²/n₂, and I can state what the CLT says about x̄ (not about single values).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — the most-missed question: σ instead of σ/√n (questions 5 and 6).</strong> The standard deviation of one request is σ, but the standard deviation of the average of n requests is σ/√n. Using σ gives z = −0.25 instead of −2, and 0.4013 instead of 0.0228 — and 0.4013 sits right there among the options. Before you look up z, ask: "is this about one value or about x̄?"</p></div>
<h3>The chapter in one line</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">6.3</span><span class="lz-t">Point estimation</span><span class="lz-d">p̂, x̄, s² as estimators; unbiased; SE = σ/√n; MSE = V + bias².</span></div>
<div class="lz-step"><span class="lz-k">6.4</span><span class="lz-t">Distribution of x̄</span><span class="lz-d">mean μ, variance σ²/n; CLT makes it approximately normal for large n.</span></div>
<div class="lz-step"><span class="lz-k">Next</span><span class="lz-t">Web course Chapter 7 — confidence intervals (Montgomery Ch8)</span><span class="lz-d">Use x̄ ± z·σ/√n to build confidence intervals.</span></div>
</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Questions 1–2</span><span class="lz-v">Lesson 6.3 — point estimates p̂ and s² (n − 1).</span></div>
<div class="lz-layer"><span class="lz-k">Questions 3–4</span><span class="lz-v">Lesson 6.3 — sample size for a target standard error; bias and MSE.</span></div>
<div class="lz-layer"><span class="lz-k">Questions 5–6</span><span class="lz-v">Lesson 6.4 — P(x̄ &lt; a) and the value a exceeded by 10% of sample means.</span></div>
<div class="lz-layer"><span class="lz-k">Questions 7–8</span><span class="lz-v">Lesson 6.4 — difference of two sample means; what the CLT really says.</span></div>
</div>
<h3>Keywords that tell you which method</h3>
<table><thead><tr><th>Keyword in the question</th><th>What it signals</th></tr></thead><tbody><tr><td>point estimate / estimator</td><td>one number computed from the sample: p̂ = x/n, x̄, s².</td></tr><tr><td>unbiased sample variance</td><td>divide the sum of squares by n − 1.</td></tr><tr><td>standard error / "at most" with sample size</td><td>SE = σ/√n; solve σ/√n ≤ target for n (square it).</td></tr><tr><td>mean squared error / bias</td><td>MSE = V(Θ̂) + (E(Θ̂) − θ)²; square the bias.</td></tr><tr><td>sample mean … probability</td><td>use σ/√n in z = (x̄ − μ)/(σ/√n), not σ.</td></tr><tr><td>exceeded by 10% of … / above what value</td><td>upper-tail percentile: a = μ + z·σ/√n.</td></tr><tr><td>difference of two sample means</td><td>variances add: σ₁²/n₁ + σ₂²/n₂, then take the square root.</td></tr><tr><td>approximately normal … skewed population</td><td>CLT applies to x̄ for large n, not to individual values.</td></tr><tr><td>population already normal</td><td>x̄ is exactly normal for every n, even a small one; "n ≥ 30" is only a rule of thumb for non-normal populations.</td></tr></tbody></table>
<p>Every answer in this quiz was verified with Python (see <code>01-quiz.py</code> in the lesson materials). Stuck on a question? Re-read the lesson named in the flow above.</p>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-5-lab"><span class="lc-ico">🧪</span><span class="lc-body"><span class="lc-title">Lesson 6.5 — Chapter 6 exercises</span><span class="lc-sub">Longer problems with full worked solutions, if the quiz showed a weak spot.</span></span></a>
<a class="link-card" href="/exam?course=MAS291"><span class="lc-ico">📝</span><span class="lc-body"><span class="lc-title">Practice exams for MAS291</span><span class="lc-sub">More real-style Progress Test and Final Exam questions.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 6 · Bài 6.6 · Kiểm tra — Montgomery Ch7: ước lượng điểm và phân phối mẫu (FLM buổi 31–32)</span>
<h2>Tám câu cho thấy Chương 6 đã thật sự đọng lại chưa</h2>
<p class="lead">Câu 1–4 theo bài 6.3 (ước lượng điểm — point estimation) và câu 5–8 theo bài 6.4 (định lý giới hạn trung tâm — Central Limit Theorem). Các câu giống Progress Test / Final Exam. Hãy làm từng câu ra giấy trước rồi mới chọn phương án. Khoảng tin cậy là phần tiếp theo: đó là Chương 7 của khoá web (Montgomery Ch8), không phải Montgomery Ch7.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi tính được ước lượng điểm (point estimate — con số đoán từ mẫu): p̂ = x/n, x̄ và s² = Σ(xᵢ − x̄)²/(n − 1) (Σ đọc là xích-ma, nghĩa là cộng hết lại).</li>
<li>Tôi biết vì sao s² chia cho n − 1 (không chệch — unbiased) còn chia cho n thì chệch (biased).</li>
<li>Tôi tính được sai số chuẩn (standard error) SE(x̄) = σ/√n và tìm được n để SE đạt mục tiêu (nhân n với 4 thì SE giảm một nửa).</li>
<li>Tôi tính được MSE (sai số bình phương trung bình) = V(Θ̂) + (độ chệch)², với độ chệch = E(Θ̂) − θ.</li>
<li>Tôi chuẩn hoá được trung bình mẫu z = (x̄ − μ)/(σ/√n) và tìm được giá trị mà 10% số trung bình mẫu vượt qua.</li>
<li>Tôi xử lý được hiệu hai trung bình mẫu: phương sai cộng lại, V(x̄₁ − x̄₂) = σ₁²/n₁ + σ₂²/n₂, và nói đúng CLT nói gì về x̄ (không nói về từng giá trị riêng lẻ).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — câu hay sai nhất: dùng σ thay vì σ/√n (câu 5 và 6).</strong> Độ lệch chuẩn của một request là σ, nhưng độ lệch chuẩn của trung bình n request là σ/√n. Dùng σ cho z = −0.25 thay vì −2, tức 0.4013 thay vì 0.0228 — và 0.4013 nằm ngay trong các phương án. Trước khi tra z hãy tự hỏi: "câu này nói về một giá trị hay về x̄?"</p></div>
<h3>Mạch chương 6 trong một dòng</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">6.3</span><span class="lz-t">Ước lượng điểm</span><span class="lz-d">p̂, x̄, s² làm ước lượng; không chệch; SE = σ/√n; MSE = V + độ chệch².</span></div>
<div class="lz-step"><span class="lz-k">6.4</span><span class="lz-t">Phân phối của x̄</span><span class="lz-d">trung bình μ, phương sai σ²/n; CLT làm nó xấp xỉ chuẩn khi n lớn.</span></div>
<div class="lz-step"><span class="lz-k">Tiếp</span><span class="lz-t">Khoá web: Chương 7 — khoảng tin cậy (Montgomery Ch8)</span><span class="lz-d">Dùng x̄ ± z·σ/√n để dựng khoảng tin cậy.</span></div>
</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Câu 1–2</span><span class="lz-v">Bài 6.3 — ước lượng điểm p̂ và s² (n − 1).</span></div>
<div class="lz-layer"><span class="lz-k">Câu 3–4</span><span class="lz-v">Bài 6.3 — cỡ mẫu cho sai số chuẩn mục tiêu; độ chệch và MSE.</span></div>
<div class="lz-layer"><span class="lz-k">Câu 5–6</span><span class="lz-v">Bài 6.4 — P(x̄ &lt; a) và giá trị a mà 10% trung bình mẫu vượt qua.</span></div>
<div class="lz-layer"><span class="lz-k">Câu 7–8</span><span class="lz-v">Bài 6.4 — hiệu hai trung bình mẫu; CLT thực sự nói gì.</span></div>
</div>
<h3>Từ khoá báo hiệu phương pháp</h3>
<table><thead><tr><th>Từ khoá trong đề</th><th>Báo hiệu</th></tr></thead><tbody><tr><td>point estimate / estimator</td><td>ước lượng điểm / ước lượng: một con số tính từ mẫu: p̂ = x/n, x̄, s².</td></tr><tr><td>unbiased sample variance</td><td>phương sai mẫu không chệch: chia tổng bình phương cho n − 1.</td></tr><tr><td>standard error / "at most" với cỡ mẫu</td><td>sai số chuẩn / "tối đa": SE = σ/√n; giải σ/√n ≤ mục tiêu để tìm n (bình phương hai vế).</td></tr><tr><td>mean squared error / bias</td><td>sai số bình phương trung bình / độ chệch: MSE = V(Θ̂) + (E(Θ̂) − θ)²; nhớ bình phương độ chệch.</td></tr><tr><td>sample mean … probability</td><td>trung bình mẫu … xác suất: dùng σ/√n trong z = (x̄ − μ)/(σ/√n), không dùng σ.</td></tr><tr><td>exceeded by 10% of … / above what value</td><td>bị 10% vượt qua / trên giá trị nào: phân vị đuôi trên, a = μ + z·σ/√n.</td></tr><tr><td>difference of two sample means</td><td>hiệu hai trung bình mẫu: phương sai cộng, σ₁²/n₁ + σ₂²/n₂, rồi mới lấy căn.</td></tr><tr><td>approximately normal … skewed population</td><td>xấp xỉ chuẩn … tổng thể lệch: CLT áp cho x̄ khi n lớn, không áp cho từng giá trị.</td></tr><tr><td>population already normal</td><td>tổng thể đã chuẩn: x̄ chuẩn đúng với mọi n, kể cả n nhỏ; "n ≥ 30" chỉ là quy ước cho tổng thể không chuẩn.</td></tr></tbody></table>
<p>Mọi đáp án của bài kiểm tra này đã được kiểm bằng Python (tệp <code>01-quiz.py</code> trong tài liệu bài). Kẹt ở câu nào thì đọc lại bài tương ứng trong mạch trên.</p>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-5-lab"><span class="lc-ico">🧪</span><span class="lc-body"><span class="lc-title">Bài 6.5 — Bài tập chương 6</span><span class="lc-sub">Bài dài hơn có lời giải từng bước, nếu quiz lộ ra chỗ yếu.</span></span></a>
<a class="link-card" href="/exam?course=MAS291"><span class="lc-ico">📝</span><span class="lc-body"><span class="lc-title">Phòng thi MAS291</span><span class="lc-sub">Thêm câu Progress Test và Final Exam kiểu đề thật.</span></span></a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "In a random sample of n = 120 requests to a web server, 18 requests failed. What is the point estimate of the true failure proportion p?|||Trong một mẫu ngẫu nhiên n = 120 request gửi tới một máy chủ web, có 18 request thất bại. Ước lượng điểm của tỉ lệ thất bại thật p là bao nhiêu?",
            "options": [
              "0.1765|||0.1765",
              "6.6667|||6.6667",
              "0.1500|||0.1500",
              "0.8500|||0.8500"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: The point estimate of p is p̂ = x/n = 18/120 = 0.1500. 0.1765 = 18/102 compares failures with successes (odds), not with all requests; 6.6667 = 120/18 is upside down; 0.8500 = 1 − p̂ is the success proportion.|||VI: Ước lượng điểm của p là p̂ = x/n = 18/120 = 0.1500. 0.1765 = 18/102 so thất bại với thành công (odds) chứ không so với tổng số request; 6.6667 = 120/18 bị lộn ngược; 0.8500 = 1 − p̂ là tỉ lệ thành công."
          },
          {
            "question": "A random sample of response times (ms) is 12, 15, 11, 18, 14. What is the point estimate of the population variance σ² (the unbiased sample variance s²)?|||Một mẫu ngẫu nhiên thời gian phản hồi (ms) là 12, 15, 11, 18, 14. Ước lượng điểm không chệch của phương sai tổng thể σ² (phương sai mẫu s²) là bao nhiêu?",
            "options": [
              "7.5000|||7.5000",
              "6.0000|||6.0000",
              "30.0000|||30.0000",
              "2.7386|||2.7386"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: x̄ = 14; Σ(xᵢ − x̄)² = 4 + 1 + 9 + 16 + 0 = 30; s² = 30/(n − 1) = 30/4 = 7.5000. 6.0000 = 30/5 divides by n, which is a biased estimator; 30.0000 is the sum of squares without dividing; 2.7386 is s = √7.5, the standard deviation.|||VI: x̄ = 14; Σ(xᵢ − x̄)² = 4 + 1 + 9 + 16 + 0 = 30; s² = 30/(n − 1) = 30/4 = 7.5000. 6.0000 = 30/5 chia cho n nên là ước lượng chệch; 30.0000 là tổng bình phương chưa chia; 2.7386 là s = √7.5, độ lệch chuẩn chứ không phải phương sai."
          },
          {
            "question": "A sample of n = 25 is drawn from a population with standard deviation σ = 20, so SE(x̄) = 4. What is the smallest sample size n that makes the standard error of x̄ at most 2?|||Một mẫu n = 25 được lấy từ tổng thể có độ lệch chuẩn σ = 20, nên SE(x̄) = 4. Cỡ mẫu n nhỏ nhất để sai số chuẩn của x̄ không vượt quá 2 là bao nhiêu?",
            "options": [
              "50|||50",
              "200|||200",
              "10|||10",
              "100|||100"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: SE = σ/√n ≤ 2 ⇒ √n ≥ 20/2 = 10 ⇒ n ≥ 100. To halve the standard error you must multiply n by 4, not by 2: n = 50 gives SE = 20/√50 = 2.83 > 2, not enough. 200 is more than needed; 10 is √n, not n.|||VI: SE = σ/√n ≤ 2 ⇒ √n ≥ 20/2 = 10 ⇒ n ≥ 100. Muốn giảm một nửa sai số chuẩn phải nhân n với 4 chứ không phải 2: n = 50 cho SE = 20/√50 = 2.83 > 2 nên chưa đủ. 200 thừa; 10 chỉ là √n chứ không phải n."
          },
          {
            "question": "X₁, X₂, X₃ is a random sample from a population with mean μ = 20 and variance σ² = 16. The estimator Θ̂ = (X₁ + X₂ + X₃)/4 is used to estimate μ. What is its mean squared error, MSE(Θ̂) = V(Θ̂) + (bias)²?|||X₁, X₂, X₃ là mẫu ngẫu nhiên từ tổng thể có trung bình μ = 20 và phương sai σ² = 16. Ước lượng Θ̂ = (X₁ + X₂ + X₃)/4 dùng để ước lượng μ. Sai số bình phương trung bình của nó, MSE(Θ̂) = V(Θ̂) + (độ chệch)², là bao nhiêu?",
            "options": [
              "3|||3",
              "28|||28",
              "25|||25",
              "8|||8"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: E(Θ̂) = 3·20/4 = 15, so bias = 15 − 20 = −5. V(Θ̂) = 3·16/4² = 3. MSE = 3 + (−5)² = 28. The answer 3 is the variance only; 25 is the squared bias only; 8 = 3 + 5 adds the bias without squaring it.|||VI: E(Θ̂) = 3·20/4 = 15 nên độ chệch = 15 − 20 = −5. V(Θ̂) = 3·16/4² = 3. MSE = 3 + (−5)² = 28. Đáp số 3 chỉ là phương sai; 25 chỉ là bình phương độ chệch; 8 = 3 + 5 cộng độ chệch mà quên bình phương."
          },
          {
            "question": "API response time has mean μ = 250 ms and standard deviation σ = 40 ms. A random sample of n = 64 requests is taken. Find P(x̄ < 240).|||Thời gian phản hồi của API có trung bình μ = 250 ms và độ lệch chuẩn σ = 40 ms. Lấy mẫu ngẫu nhiên n = 64 request. Tính P(x̄ < 240).",
            "options": [
              "0.4013|||0.4013",
              "0.9772|||0.9772",
              "0.0455|||0.0455",
              "0.0228|||0.0228"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: SE = σ/√n = 40/8 = 5, z = (240 − 250)/5 = −2, P(Z < −2) = 0.0228. 0.4013 divides by σ = 40 instead of σ/√n (z = −0.25); 0.9772 is P(Z > −2), the wrong tail; 0.0455 doubles the probability as if two-sided.|||VI: SE = σ/√n = 40/8 = 5, z = (240 − 250)/5 = −2, P(Z < −2) = 0.0228. 0.4013 chia cho σ = 40 thay vì σ/√n (z = −0.25); 0.9772 là P(Z > −2), sai đuôi; 0.0455 nhân đôi như bài hai phía."
          },
          {
            "question": "Chip sizes have mean μ = 50 and standard deviation σ = 12. For random samples of n = 36, the value a is exceeded by 10% of the sample means: P(x̄ > a) = 0.10. Use z₀.₁₀ = 1.28. Find a.|||Kích thước chip có trung bình μ = 50 và độ lệch chuẩn σ = 12. Với mẫu ngẫu nhiên n = 36, giá trị a bị 10% số trung bình mẫu vượt qua: P(x̄ > a) = 0.10. Dùng z₀.₁₀ = 1.28. Tìm a.",
            "options": [
              "52.56|||52.56",
              "65.36|||65.36",
              "47.44|||47.44",
              "53.29|||53.29"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: SE = 12/√36 = 2; a = μ + z₀.₁₀·SE = 50 + 1.28·2 = 52.56. 65.36 = 50 + 1.28·12 uses σ instead of σ/√n; 47.44 = 50 − 2.56 is the lower tail; 53.29 uses z = 1.645, which cuts off 5%, not 10%.|||VI: SE = 12/√36 = 2; a = μ + z₀.₁₀·SE = 50 + 1.28·2 = 52.56. 65.36 = 50 + 1.28·12 dùng σ thay vì σ/√n; 47.44 = 50 − 2.56 là đuôi dưới; 53.29 dùng z = 1.645, mức cắt 5% chứ không phải 10%."
          },
          {
            "question": "Server A: σ₁² = 36, sample of n₁ = 36 requests. Server B: σ₂² = 64, sample of n₂ = 64 requests. The true mean times satisfy μ₁ − μ₂ = 0.5 ms. Find P(x̄₁ − x̄₂ > 1.5).|||Máy chủ A: σ₁² = 36, mẫu n₁ = 36 request. Máy chủ B: σ₂² = 64, mẫu n₂ = 64 request. Trung bình thật thoả μ₁ − μ₂ = 0.5 ms. Tính P(x̄₁ − x̄₂ > 1.5).",
            "options": [
              "0.3085|||0.3085",
              "0.1444|||0.1444",
              "0.2398|||0.2398",
              "0.7602|||0.7602"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: V(x̄₁ − x̄₂) = 36/36 + 64/64 = 2, sd = √2 = 1.4142; z = (1.5 − 0.5)/1.4142 = 0.7071; P(Z > 0.7071) = 0.2398. 0.3085 adds the standard errors (1 + 1 = 2 as the sd, z = 0.5); 0.1444 forgets the mean difference 0.5 (z = 1.0607); 0.7602 is the wrong tail.|||VI: V(x̄₁ − x̄₂) = 36/36 + 64/64 = 2, sd = √2 = 1.4142; z = (1.5 − 0.5)/1.4142 = 0.7071; P(Z > 0.7071) = 0.2398. 0.3085 cộng các sai số chuẩn (1 + 1 = 2 làm sd, z = 0.5); 0.1444 quên hiệu trung bình 0.5 (z = 1.0607); 0.7602 là đuôi ngược."
          },
          {
            "question": "Response times of a service are strongly right-skewed with μ = 200 ms and σ = 200 ms. A random sample of n = 100 requests is taken. Which statement is correct?|||Thời gian phản hồi của một dịch vụ lệch phải mạnh, có μ = 200 ms và σ = 200 ms. Lấy mẫu ngẫu nhiên n = 100 request. Phát biểu nào đúng?",
            "options": [
              "x̄ is approximately normal with mean 200 and standard deviation 200|||x̄ xấp xỉ chuẩn với trung bình 200 và độ lệch chuẩn 200",
              "x̄ is approximately normal with mean 200 and standard deviation 20|||x̄ xấp xỉ chuẩn với trung bình 200 và độ lệch chuẩn 20",
              "The 100 individual response times are themselves approximately normal|||Bản thân 100 thời gian phản hồi riêng lẻ cũng xấp xỉ chuẩn",
              "x̄ cannot be treated as normal because the population is skewed|||Không thể coi x̄ là chuẩn vì tổng thể lệch"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: By the Central Limit Theorem, x̄ is approximately normal with mean μ = 200 and standard deviation σ/√n = 200/10 = 20 (n = 100 ≥ 30 is large enough). Standard deviation 200 forgets to divide by √n; the individual values stay skewed — only the average becomes bell-shaped; skewness of the population does not block the CLT when n is large. If the population is already normal, x̄ is exactly normal for every n, even a small one; n ≥ 30 is only a rule of thumb for non-normal populations.|||VI: Theo định lý giới hạn trung tâm, x̄ xấp xỉ chuẩn với trung bình μ = 200 và độ lệch chuẩn σ/√n = 200/10 = 20 (n = 100 ≥ 30 là đủ lớn). Độ lệch chuẩn 200 quên chia √n; từng giá trị riêng lẻ vẫn lệch — chỉ trung bình mới thành hình chuông; tổng thể lệch không cản được CLT khi n lớn. Nếu tổng thể đã chuẩn thì x̄ chuẩn đúng với mọi n, kể cả n nhỏ; n ≥ 30 chỉ là quy ước cho tổng thể không chuẩn."
          }
        ]
      },
    },
  ],
};
