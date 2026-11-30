/**
 * MAS291 — chương 3 (bài MỚI đi sâu). SINH bởi ghep.mjs (scratchpad agy-a-MAS291) 2026-11-30T05:59.
 * Soạn: Gemini (Antigravity) theo BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200) · soát kiến thức Claude Sonnet 5.5 (agy).
 * Sửa ở out/ của làn rồi ghép lại — đừng sửa tay. GIỮ slug (seed neo bằng slug).
 */
export default {
  vao: 3,
  lessons: [
    {
      title: "3.3 — Probability mass functions and cumulative distribution functions|||3.3 — Hàm khối xác suất (PMF) và hàm phân phối tích luỹ (CDF)",
      slug: "mas291-d3-3-pmf-cdf",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "PMF f(x) = P(X = x) và hai điều kiện tìm hằng số c, CDF bậc thang, suy PMF từ CDF, P(a < X ≤ b) = F(b) − F(a), bẫy < và ≤, bảng và biểu đồ bằng chữ trong Python.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 3 · Lesson 3.3 · Montgomery sections 3.2–3.3 (PMF, CDF) — FLM Chapter 3 (sessions 9–16)</span>
<h2>The PMF is the table of probabilities for each value, the CDF is the running total of that table — master these two functions and you have mastered Chapter 3</h2>
<p class="lead">Lesson 2.8 gave you the number X. This lesson answers the next question: <em>how likely is each number?</em> There are two forms: the <strong>PMF</strong> f(x) = P(X = x) ("the probability of exactly x") and the <strong>CDF</strong> F(x) = P(X ≤ x) ("the probability of at most x"). By the end you can do by hand: test whether a function is a PMF and find the constant c, build the step-shaped CDF, recover the PMF from a CDF, compute P(a &lt; X ≤ b) = F(b) − F(a) without falling into the &lt; versus ≤ trap, and draw a table and a bar chart with text in Python.</p>
<div class="callout ok"><strong>This part matches:</strong> Montgomery &amp; Runger section <strong>3.2</strong> (Probability Distributions and Probability Mass Functions) and <strong>3.3</strong> (Cumulative Distribution Functions), <strong>FLM Chapter 3 (sessions 9–16)</strong>, CLO3. Some editions number sections one step differently, so identify sections by <em>name</em>. This lesson builds on the random variables and distribution tables of <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-8-bien-ngau-nhien">lesson 2.8</a> and the complement rule of <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-4-quy-tac-cong-bu">lesson 2.4</a>. <strong>Not taught here:</strong> mean and variance (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-4-ky-vong-phuong-sai">lesson 3.4</a>) and the named distributions such as binomial and Poisson (lessons 3.5–3.8). Notation follows Montgomery: the PMF is <strong>f(x)</strong>, the CDF is <strong>F(x)</strong>; other books may write p(x) or p<sub>X</sub>(x) — the exam follows Montgomery.</div>

<h3>0. Read the symbols before the lesson</h3>
<div class="kv-grid">
<div class="kv"><span class="k">f(x)</span><span class="v">probability mass function (PMF). Read "f of x". Put x in, get the probability that X is exactly x.</span></div>
<div class="kv"><span class="k">F(x)</span><span class="v">cumulative distribution function (CDF). Read "capital F of x". Put x in, get the probability that X is at most x. Capital F is the CDF, lowercase f is the PMF — do not mix them up.</span></div>
<div class="kv"><span class="k">x<sub>i</sub></span><span class="v">read "x sub i": the i-th value X can take (x<sub>1</sub> &lt; x<sub>2</sub> &lt; …). The index i is a position number, like an array index in code.</span></div>
<div class="kv"><span class="k">Σ</span><span class="v">read "sigma": <strong>add them all up</strong> over every term that meets the condition written with it. Like a loop calling <code>sum(...)</code>.</span></div>
<div class="kv"><span class="k">P(X ≤ x)</span><span class="v">"the probability that X does not exceed x". ≤ reads "less than or equal to", ≥ reads "greater than or equal to", &lt; is "strictly less than".</span></div>
<div class="kv"><span class="k">Step function</span><span class="v">a function that stays flat for a stretch, then jumps up, like a staircase. The CDF of a discrete variable is a step function.</span></div>
<div class="kv"><span class="k">Support</span><span class="v">the values x<sub>i</sub> where f(x<sub>i</sub>) &gt; 0. Outside this set f(x) = 0.</span></div>
<div class="kv"><span class="k">Constant c</span><span class="v">an unknown number in the question ("determine the value of c"); we find it from the condition that the f values add up to 1.</span></div>
</div>

<h3>1. The PMF: hand out exactly 1 unit of probability across the values</h3>
<p>In lesson 2.8 you built an "x — P(X = x)" table by counting outcomes. That table has an official name: the <strong>probability mass function</strong> (PMF). The word "mass" is deliberate: imagine you have exactly <strong>1 kg of clay</strong> (total probability = 1) and spread it over the points 0, 1, 2, … on a ruler. A point with more clay is "heavier", meaning that value is more likely. f(x) is the mass of clay at point x.</p>
<div class="formula"><span class="lbl">PMF of a discrete random variable (Montgomery 3.2)</span>f(x<sub>i</sub>) = P(X = x<sub>i</sub>)<br>(1) f(x<sub>i</sub>) ≥ 0 for every x<sub>i</sub><br>(2) Σ f(x<sub>i</sub>) = 1 (sum over every value x<sub>i</sub> that X can take)<br>Probability of an event B: P(X ∈ B) = Σ f(x<sub>i</sub>) over the x<sub>i</sub> that lie in B</div>
<ul>
<li><strong>f(x<sub>i</sub>)</strong>: the probability that X takes <em>exactly</em> the value x<sub>i</sub>. Outside the x<sub>i</sub> we treat f(x) = 0.</li>
<li><strong>Condition (1)</strong>: probabilities are never negative — so a negative f at any point rules the function out immediately.</li>
<li><strong>Condition (2)</strong>: the total clay must be exactly 1 kg. Every outcome of the experiment makes X take exactly one value on the list, so the events {X = x<sub>i</sub>} are disjoint and together cover the whole sample space.</li>
<li><strong>P(X ∈ B)</strong>: to find the probability that "X falls in group B", add the masses of the points in the group (the addition rule for mutually exclusive events from lesson 2.4).</li>
<li><strong>When it applies</strong>: only for <em>discrete</em> variables — countable values (0, 1, 2, … or a list). Continuous variables such as waiting time use a PDF, taught in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-4-pdf-cdf-lien-tuc">lesson 4.4</a>.</li>
</ul>
<p><strong>Everyday picture.</strong> A dorm has 100 students and you ask each one "how many coffees did you drink today?", then arrange the answers into a table of proportions: 0 coffees for 35%, 1 coffee for 30%… That table of proportions is the PMF of X = coffees for a randomly chosen student. The proportions must add to 100%, because everyone belongs to exactly one row.</p>
<p><strong>What if…?</strong> If a new value appears and you forget to record it, the total comes out below 1 — that is why condition (2) exists: it catches the "missing value" mistake. If two rows are duplicated, the total exceeds 1.</p>

<h3>2. Is this function a PMF? Finding the constant c</h3>
<p>Exams often give a formula f(x) and ask "is this a PMF?" or "find c so that f is a PMF". Both use only the two conditions above:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">List the values</span><span class="lz-d">Read "x = 0, 1, 2, 3" carefully — add over exactly these values only.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Check f ≥ 0</span><span class="lz-d">Substitute each value; one negative result ends it (not a PMF).</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Add all f</span><span class="lz-d">To find c: solve "total = 1". To just check: is the total exactly 1?</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Re-check</span><span class="lz-d">Each f must lie in [0, 1]; the total with c in place must be exactly 1.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — checking only the total and forgetting the sign.</strong> The function f(x) = (x − 1)/4 for x = 0, 1, 2, 3 has f(0) = −1/4 &lt; 0, so it is <em>not</em> a PMF, even if the numbers look as if they might add to something near 1. Conversely f(x) = x/4 for x = 0..3 is non-negative but adds to 6/4 = 1.5 ≠ 1, so it fails too. Both conditions must hold; missing one is wrong.</p></div>
<p><strong>Infinite sums.</strong> Some PMFs have x running forever: x = 0, 1, 2, … Then use the infinite geometric series: a + a·r + a·r² + … = a / (1 − r) when |r| &lt; 1 (read: "first term divided by one minus the ratio"; |r| is the absolute value of r, meaning r lies between −1 and 1). The sum of the first n + 1 terms (x = 0..n) is a·(1 − r<sup>n+1</sup>) / (1 − r). Both are used in example 3.</p>

<h3>3. The CDF: a running total and its staircase shape</h3>
<p>The PMF answers "exactly x". But exams and real life often ask "<strong>at most</strong> x": at least how many requests succeed, at most how many retries… A question of "at most" adds up from the start to x. That running total is the <strong>cumulative distribution function</strong> (CDF):</p>
<div class="formula"><span class="lbl">CDF of a discrete variable (Montgomery 3.3)</span>F(x) = P(X ≤ x) = Σ f(x<sub>i</sub>) over every x<sub>i</sub> ≤ x<br>Properties: 0 ≤ F(x) ≤ 1; if x ≤ y then F(x) ≤ F(y) (never decreasing)<br>F(x) = 0 when x is below the smallest value; F(x) = 1 when x ≥ the largest value</div>
<ul>
<li><strong>F(x)</strong>: the probability that X ≤ x. <em>x can be any real number</em>, including numbers not on the value list (like x = 2.7) or negative numbers.</li>
<li><strong>"Σ … x<sub>i</sub> ≤ x"</strong>: add f(x<sub>i</sub>) from the smallest value up to x; the ≤ <em>includes</em> the point x<sub>i</sub> = x.</li>
<li><strong>Never decreasing</strong>: adding more non-negative numbers can only raise or keep the total.</li>
<li><strong>When it applies</strong>: the definition F(x) = P(X ≤ x) holds for <em>every</em> kind of variable; the "Σ" formula is for discrete variables only.</li>
</ul>
<p><strong>Intuition — distance already walked.</strong> The PMF is "how long is each step"; the CDF is "how far have we walked in total up to mark x". In code the PMF is the array <code>f</code> and the CDF is the running-total array <code>itertools.accumulate(f)</code>, or <code>SUM(...) OVER (ORDER BY x)</code> in SQL. Each step adds a non-negative number, so the CDF graph only climbs or stays level, never goes down.</p>
<p><strong>Why a staircase?</strong> Between two consecutive values, say between 2 and 3, X takes no value, so as x slides from 2 to 2.999… no clay is added: F stays flat (F(2.7) = F(2)). At x = 3 we add f(3): F jumps up by exactly f(3). At the jump, F takes the value <em>after</em> the jump (because ≤ includes the point x = 3) — so when you write the CDF by intervals, the left end is closed: "0.65 for 1 ≤ x &lt; 2".</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">x below the smallest value</div><div class="lz-nsub">F(x) = 0 — nothing added yet.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">x reaches a value x<sub>i</sub></div><div class="lz-nsub">F jumps up by exactly f(x<sub>i</sub>); the value at x<sub>i</sub> is the value AFTER the jump.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">x between two consecutive values</div><div class="lz-nsub">F stays flat, equal to F of the nearest value on the left.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">x ≥ the largest value</div><div class="lz-nsub">F(x) = 1 and stays there forever.</div></div></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — reading F(x) as if it were f(x).</strong> A CDF table giving F(3) = 0.70 does not mean "the probability that X = 3 is 0.70". F(3) is the probability that X ≤ 3, which already includes X = 0, 1, 2, 3. The probability that X is exactly 3 is the <em>height of the jump</em> at 3, which is F(3) − F(2). Exams often make the distractor exactly F(3).</p></div>

<h3>4. From the CDF back to the PMF: measure the height of the jump</h3>
<p>Adding the PMF up gives the CDF; going the other way, subtracting two consecutive F values returns the PMF. This works because each jump of F is exactly the mass f at that point:</p>
<div class="formula"><span class="lbl">From CDF to PMF (Montgomery 3.3)</span>f(x<sub>i</sub>) = F(x<sub>i</sub>) − F(x<sub>i−1</sub>)<br>(x<sub>i−1</sub> is the value immediately before x<sub>i</sub>; for the first value, F(x<sub>0</sub>) − 0)<br>When X takes consecutive integers: f(x) = F(x) − F(x − 1)</div>
<ul>
<li><strong>F(x<sub>i</sub>)</strong>: the CDF at the value in question (x<sub>i</sub> included).</li>
<li><strong>F(x<sub>i−1</sub>)</strong>: the CDF at the previous value — it contains only values smaller than x<sub>i</sub>.</li>
<li><strong>The difference</strong>: the clay sitting exactly at x<sub>i</sub>.</li>
<li><strong>Condition</strong>: subtract the previous value <em>on the list</em>; do not mechanically subtract F(x − 1) if X takes 0, 2, 5 (not consecutive): then f(5) = F(5) − F(2).</li>
</ul>
<p><strong>What if…?</strong> If the question gives F by intervals ("F(x) = 0.4 for 2 ≤ x &lt; 3"), the fastest method is to underline the points where F changes value: those points are the support, and each jump is f at that point. To check: the jumps must add to 1.</p>

<h3>5. P(a &lt; X ≤ b) = F(b) − F(a), and the &lt; versus ≤ trap</h3>
<p>For a discrete variable, &lt; and ≤ <strong>differ</strong> because there is clay sitting exactly at the endpoints (unlike continuous variables in Chapter 4, where a single point has probability 0). The core formula:</p>
<div class="formula"><span class="lbl">Probability over an interval (Montgomery 3.3)</span>P(a &lt; X ≤ b) = F(b) − F(a)<br>"Up to b minus up to a": keep the part after a, including b</div>
<p><strong>Intuition — two marks on a running track.</strong> F(b) is the distance run from the start to mark b; F(a) is the distance to mark a. Their difference is the stretch between the marks: from just after a through b. Because F(a) already counted the point a, a is subtracted out and b stays in — that is why the two ends are "asymmetric": open at a, closed at b.</p>
<p>Every other form reduces to the formula above by <em>stepping back one value</em> when an endpoint must be "included" or "excluded". For integer X (stepping back one is subtracting 1):</p>
<table>
<thead><tr><th>Exam wording → meaning</th><th>Expression</th><th>Using F</th></tr></thead>
<tbody>
<tr><td>"at most b", "no more than b"</td><td>P(X ≤ b)</td><td>F(b)</td></tr>
<tr><td>"fewer than b", "less than b" (b excluded)</td><td>P(X &lt; b)</td><td>F(b − 1)</td></tr>
<tr><td>"more than a", "greater than a", "exceeds a" (a excluded)</td><td>P(X &gt; a)</td><td>1 − F(a)</td></tr>
<tr><td>"at least a", "a or more" (a included)</td><td>P(X ≥ a)</td><td>1 − F(a − 1)</td></tr>
<tr><td>"more than a but at most b"</td><td>P(a &lt; X ≤ b)</td><td>F(b) − F(a)</td></tr>
<tr><td>"between a and b inclusive" (both ends included)</td><td>P(a ≤ X ≤ b)</td><td>F(b) − F(a − 1)</td></tr>
<tr><td>"at least a but fewer than b"</td><td>P(a ≤ X &lt; b)</td><td>F(b − 1) − F(a − 1)</td></tr>
<tr><td>"strictly between a and b" (both ends excluded, b &gt; a)</td><td>P(a &lt; X &lt; b)</td><td>F(b − 1) − F(a)</td></tr>
</tbody>
</table>
<p>If X is <em>not</em> consecutive integers, "F(a − 1)" must be read as "F at the value immediately before a on the list" (for example X ∈ {0, 2, 5}: P(X ≥ 5) = 1 − F(2), not 1 − F(4)). The whole table is checked by exhaustion with Python in the "Check it with Python" section.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — using F(a) instead of F(a − 1) when the question says "at least a".</strong> P(X ≥ 3) = 1 − F(2), <em>not</em> 1 − F(3). Using 1 − F(3) computes P(X &gt; 3) and loses the point X = 3. Tip: the subtracted F is always taken at the value <em>pushed out</em>, and that value is the one just before the range you want.</p></div>
<div class="callout warn"><strong>Signal words in the question:</strong> "at least / or more / minimum" → ≥; "at most / no more than / maximum" → ≤; "more than / exceeds / greater than" → &gt;; "fewer than / less than / below" → &lt;; "inclusive" → both ends included; "between … and …" without "inclusive" must be settled from the context (Montgomery-style multiple-choice questions usually state it clearly).</div>
<p><strong>Attacker's corner: guessing a PIN.</strong> Let X be the attempt on which an attacker hits a random 4-digit PIN (uniform on 1..10000). The system locks after k wrong tries, so the attacker succeeds only if X ≤ k, with probability F(k) = k / 10000. For k = 3 that is 0.0003. This is why "lock after a few attempts" works: it <em>cuts off the tail</em> of the CDF. With no lockout, F(10000) = 1: trying every case surely succeeds. Check right below (program 11).</p>
<pre><code class="language-python"># Góc kẻ xấu / attacker's corner: đoán PIN, X = lần thử đúng, đều trên 1..N / guessing a PIN, X = attempt that succeeds, uniform on 1..N
for digits in (4, 6):
    N = 10 ** digits
    for k in (3, 5):
        F = k / N                      # F(k) = P(X &lt;= k) = k / N
        print(f"{digits}-digit PIN, {k} attempts allowed: P(X &lt;= {k}) = {F:.6f}")
N = 10 ** 4
print("without a lockout, attacker tries all:", "P(X &lt;= 10000) =", f"{N / N:.4f}")</code></pre>
<div class="out">4-digit PIN, 3 attempts allowed: P(X &lt;= 3) = 0.000300
4-digit PIN, 5 attempts allowed: P(X &lt;= 5) = 0.000500
6-digit PIN, 3 attempts allowed: P(X &lt;= 3) = 0.000003
6-digit PIN, 5 attempts allowed: P(X &lt;= 5) = 0.000005
without a lockout, attacker tries all: P(X &lt;= 10000) = 1.0000</div>

<h3>6. Decision tree: what is given, what is asked, what to do</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Given</span><span class="lz-t">A formula or table f(x)</span><span class="lz-d">Need to test a PMF? → add f, compare with 1. Need "exactly" probability? → read f directly.</span></div>
<div class="lz-step"><span class="lz-k">Given</span><span class="lz-t">A table or graph of F(x)</span><span class="lz-d">Need f(x)? → measure the jump F(x) − F(previous value). Need an interval? → subtract two F.</span></div>
<div class="lz-step"><span class="lz-k">Asked</span><span class="lz-t">"At most" / "at least"</span><span class="lz-d">"At most" → F directly. "At least" → 1 − F(the value just below).</span></div>
<div class="lz-step"><span class="lz-k">Check</span><span class="lz-t">Three glances</span><span class="lz-d">Result in [0, 1]? Total f = 1? F rising and ending at 1?</span></div>
</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Random experiment</span><span class="lz-v">Send 2 requests, roll a die, inspect a batch (lesson 2.3)</span></div>
<div class="lz-layer"><span class="lz-k">Random variable X</span><span class="lz-v">Turns outcomes into numbers: failed requests, number of heads (lesson 2.8)</span></div>
<div class="lz-layer"><span class="lz-k">PMF f(x) = P(X = x)</span><span class="lz-v">Table of "clay" at each point — total 1 (this lesson, sections 1–2)</span></div>
<div class="lz-layer"><span class="lz-k">CDF F(x) = P(X ≤ x)</span><span class="lz-v">Running total of the PMF, staircase shape (this lesson, sections 3–5)</span></div>
<div class="lz-layer"><span class="lz-k">Mean, variance, named distributions</span><span class="lz-v">Use the PMF to summarise (lesson 3.4) and to name the common patterns (lessons 3.5–3.8)</span></div>
</div>

<h3>7. Representations: table, bar chart, step line</h3>
<p>A PMF has three equivalent presentations: a <strong>formula</strong> (f(x) = c(x + 1)²), a <strong>table</strong> (two rows: x and f(x)) and a <strong>bar chart</strong> (one bar per value, height equal to f). The bar heights add up to 1. The CDF is drawn as a <strong>step line</strong>: a staircase that rises with a jump at each value and ends at height 1. Python (program 05 below) draws both with # characters — run it and watch the PMF "grow bars" and the CDF "climb stairs".</p>

<h3>✍ Worked examples by hand</h3>
<p><strong>Example 1 (basic) — find the constant c.</strong> <em>Question:</em> "Let f(x) = c(x + 1)² for x = 0, 1, 2, 3 be the probability mass function of X. Determine the value of c and P(X ≥ 2)." <em>Recognise:</em> "probability mass function" + "determine the value of c" → use Σ f = 1. "≥ 2" → "at least 2".</p>
<div class="formula"><span class="lbl">Choose the formula</span>Σ f(x) = 1 and P(X ≥ 2) = f(2) + f(3)</div>
<ol>
<li>Condition (1): (x + 1)² &gt; 0, so c must be positive (c &gt; 0).</li>
<li>Add: c·(1² + 2² + 3² + 4²) = c·(1 + 4 + 9 + 16) = 30c.</li>
<li>Set 30c = 1 ⇒ c = 1/30 ≈ 0.0333.</li>
<li>f(0) = 1/30, f(1) = 4/30 = 2/15, f(2) = 9/30 = 3/10, f(3) = 16/30 = 8/15; they add to 1 (correct).</li>
<li>P(X ≥ 2) = f(2) + f(3) = 9/30 + 16/30 = 25/30 = 5/6.</li>
</ol>
<p><strong>c = 1/30 ≈ 0.0333; P(X ≥ 2) = 5/6 ≈ 0.8333.</strong> Conclusion: the value 3 is the most likely (more than half of the clay), and there is about an 83% chance that X ≥ 2.</p>
<pre><code class="language-python">from fractions import Fraction

# Ví dụ 1 / Example 1: f(x) = c(x + 1)^2 với x = 0, 1, 2, 3 / for x = 0, 1, 2, 3
xs = [0, 1, 2, 3]
w = [(x + 1) ** 2 for x in xs]            # phần không có c / the part without c
total = sum(w)
print("weights (x+1)^2 =", w, " total =", total)
c = Fraction(1, total)                    # Σ f = 1  =&gt;  c = 1 / total
print("c = 1/" + str(total), "=", round(float(c), 4))
f = {x: c * wi for x, wi in zip(xs, w)}
for x in xs:
    print(f"f({x}) = {f[x]} = {float(f[x]):.4f}")
print("Sum f =", sum(f.values()))
p_ge2 = f[2] + f[3]
print("P(X &gt;= 2) =", p_ge2, "=", round(float(p_ge2), 4))

# Hàm kiểm "có là PMF không" / a checker: is this a PMF?
def is_pmf(table):
    nonneg = all(v &gt;= 0 for v in table.values())
    s = sum(table.values())
    return nonneg, s, nonneg and s == 1

print("--- is it a PMF? ---")
cand = {
    "(2x+1)/25, x=0..4": {x: Fraction(2 * x + 1, 25) for x in range(5)},
    "(x-1)/4, x=0..3": {x: Fraction(x - 1, 4) for x in range(4)},
    "x/4, x=0..3": {x: Fraction(x, 4) for x in range(4)},
}
for name, t in cand.items():
    nn, s, ok = is_pmf(t)
    print(f"{name}: all f&gt;=0? {nn}; sum = {s}; PMF? {ok}")</code></pre>
<div class="out">weights (x+1)^2 = [1, 4, 9, 16]  total = 30
c = 1/30 = 0.0333
f(0) = 1/30 = 0.0333
f(1) = 2/15 = 0.1333
f(2) = 3/10 = 0.3000
f(3) = 8/15 = 0.5333
Sum f = 1
P(X &gt;= 2) = 5/6 = 0.8333
--- is it a PMF? ---
(2x+1)/25, x=0..4: all f&gt;=0? True; sum = 1; PMF? True
(x-1)/4, x=0..3: all f&gt;=0? False; sum = 1/2; PMF? False
x/4, x=0..3: all f&gt;=0? True; sum = 3/2; PMF? False</div>
<p>The last part of the program checks three functions by machine: (2x + 1)/25 on 0..4 is a PMF; (x − 1)/4 on 0..3 violates condition (1) because of a negative value; x/4 on 0..3 violates condition (2) because the total is 3/2.</p>

<p><strong>Example 2 (medium) — build the CDF, read intervals, read backwards.</strong> <em>Question:</em> the number of retries X of a background job has PMF f(0) = 0.35, f(1) = 0.30, f(2) = 0.20, f(3) = 0.10, f(4) = 0.05. Build the CDF. Compute P(1 &lt; X ≤ 3), P(X &lt; 3), P(X ≥ 2), F(2.7), and recover f from the jumps. <em>Recognise:</em> "cumulative distribution function" → running total; "&lt; 3" → fewer than 3 (3 excluded); "≥ 2" → at least 2.</p>
<ol>
<li>Running total: F(0) = 0.35; F(1) = 0.35 + 0.30 = 0.65; F(2) = 0.65 + 0.20 = 0.85; F(3) = 0.85 + 0.10 = 0.95; F(4) = 0.95 + 0.05 = 1.00.</li>
<li>Interval form: F(x) = 0 for x &lt; 0; 0.35 for 0 ≤ x &lt; 1; 0.65 for 1 ≤ x &lt; 2; 0.85 for 2 ≤ x &lt; 3; 0.95 for 3 ≤ x &lt; 4; 1 for x ≥ 4.</li>
<li>P(1 &lt; X ≤ 3) = F(3) − F(1) = 0.95 − 0.65 = <strong>0.30</strong> (check: f(2) + f(3) = 0.20 + 0.10).</li>
<li>P(X &lt; 3) = P(X ≤ 2) = F(2) = <strong>0.85</strong> (3 excluded).</li>
<li>P(X ≥ 2) = 1 − P(X ≤ 1) = 1 − F(1) = 1 − 0.65 = <strong>0.35</strong>.</li>
<li>F(2.7): no value lies between 2 and 3, so F(2.7) = F(2) = <strong>0.85</strong>.</li>
<li>Reading backwards: f(3) = F(3) − F(2) = 0.95 − 0.85 = <strong>0.10</strong>.</li>
</ol>
<p>Conclusion: there is an 85% chance the job retries fewer than 3 times, and only a 35% chance it needs 2 or more retries.</p>
<pre><code class="language-python"># Ví dụ 2 / Example 2: số lần job phải retry / number of retries of a job
f = {0: 0.35, 1: 0.30, 2: 0.20, 3: 0.10, 4: 0.05}

def F(x):
    # F(x) = P(X &lt;= x): cộng f(xi) với mọi xi &lt;= x, x là số thực bất kỳ / x is any real number
    return round(sum(p for xi, p in f.items() if xi &lt;= x), 10)

print("x      F(x)")
for x in [-1, 0, 0.5, 1, 2, 2.7, 3, 4, 10]:
    print(f"{x:&lt;6} {F(x):.2f}")

print("--- PMF back from the jumps of F: f(x) = F(x) - F(x-1) ---")
for x in range(5):
    jump = F(x) - F(x - 1)
    print(f"f({x}) = F({x}) - F({x-1}) = {F(x):.2f} - {F(x-1):.2f} = {jump:.2f}")

print("--- interval probabilities ---")
print("P(1 &lt; X &lt;= 3) = F(3) - F(1) =", f"{F(3) - F(1):.2f}")
print("P(X &lt; 3)      = F(2)        =", f"{F(2):.2f}")
print("P(X &gt;= 2)     = 1 - F(1)    =", f"{1 - F(1):.2f}")
print("P(X = 3)      = F(3) - F(2) =", f"{F(3) - F(2):.2f}")
print("F(2.7) = F(2) =", f"{F(2.7):.2f}", "(no value between 2 and 3, so F stays flat)")
print("check by direct sum: f(2) + f(3) =", f"{f[2] + f[3]:.2f}")</code></pre>
<div class="out">x      F(x)
-1     0.00
0      0.35
0.5    0.35
1      0.65
2      0.85
2.7    0.85
3      0.95
4      1.00
10     1.00
--- PMF back from the jumps of F: f(x) = F(x) - F(x-1) ---
f(0) = F(0) - F(-1) = 0.35 - 0.00 = 0.35
f(1) = F(1) - F(0) = 0.65 - 0.35 = 0.30
f(2) = F(2) - F(1) = 0.85 - 0.65 = 0.20
f(3) = F(3) - F(2) = 0.95 - 0.85 = 0.10
f(4) = F(4) - F(3) = 1.00 - 0.95 = 0.05
--- interval probabilities ---
P(1 &lt; X &lt;= 3) = F(3) - F(1) = 0.30
P(X &lt; 3)      = F(2)        = 0.85
P(X &gt;= 2)     = 1 - F(1)    = 0.35
P(X = 3)      = F(3) - F(2) = 0.10
F(2.7) = F(2) = 0.85 (no value between 2 and 3, so F stays flat)
check by direct sum: f(2) + f(3) = 0.30</div>

<p><strong>Example 3 (hard, FE level) — an infinite PMF, finding F by formula.</strong> <em>Question:</em> "Let f(x) = (2/3)(1/3)<sup>x</sup>, x = 0, 1, 2, … be the PMF of X. Let F(x) be its cumulative distribution function. Find F(2), P(X ≥ 3) and P(1 &lt; X ≤ 4)." Context: X is the number of timed-out requests before the first successful one, each attempt succeeding with probability 2/3 (assumed numbers). <em>Recognise:</em> x runs forever ⇒ use the geometric series; "CUMULATIVE" in capitals ⇒ you must add up.</p>
<ol>
<li>Check the PMF: a = 2/3, r = 1/3, |r| &lt; 1 ⇒ Σ f = a/(1 − r) = (2/3)/(2/3) = 1 (correct, f &gt; 0).</li>
<li>Partial sum: F(n) = Σ<sub>x=0..n</sub> a·r<sup>x</sup> = a·(1 − r<sup>n+1</sup>)/(1 − r) = 1 − (1/3)<sup>n+1</sup> (because a/(1 − r) = 1).</li>
<li>F(2) = 1 − (1/3)³ = 1 − 1/27 = 26/27 ≈ <strong>0.9630</strong>.</li>
<li>P(X ≥ 3) = 1 − F(2) = 1/27 ≈ <strong>0.0370</strong>.</li>
<li>P(1 &lt; X ≤ 4) = F(4) − F(1) = [1 − (1/3)⁵] − [1 − (1/3)²] = 1/9 − 1/243 = 27/243 − 1/243 = 26/243 ≈ <strong>0.1070</strong>.</li>
<li>Direct check: f(2) + f(3) + f(4) = 26/243 (program below).</li>
</ol>
<p>Conclusion: it is very likely (96.30%) that at most 2 timeouts occur; there is under 4% chance of 3 or more. The formula F(n) = 1 − r<sup>n+1</sup> holds only when x starts at 0.</p>
<pre><code class="language-python">from fractions import Fraction

# Ví dụ 3 / Example 3: f(x) = (2/3)(1/3)^x, x = 0, 1, 2, ... (vô hạn / infinite support)
a = Fraction(2, 3)
r = Fraction(1, 3)

def f(x):
    return a * r ** x

# Σ f = a / (1 - r)  (tổng cấp số nhân lùi vô hạn / infinite geometric series, |r| &lt; 1)
print("a/(1-r) =", a / (1 - r))
s = 0.0
for x in range(60):
    s += float(f(x))
print("partial sum of 60 terms =", round(s, 10))

def F(n):
    # F(n) = 1 - (1/3)^(n+1)  (tổng riêng / partial sum)
    return 1 - r ** (n + 1)

print("--- F(n) formula vs direct sum ---")
for n in range(5):
    direct = sum(f(k) for k in range(n + 1))
    print(f"n={n}: direct = {direct}, formula = {F(n)}, equal? {direct == F(n)}")

print("F(2) =", F(2), "=", f"{float(F(2)):.4f}")
print("P(X &gt;= 3) = 1 - F(2) =", 1 - F(2), "=", f"{float(1 - F(2)):.4f}")
p = F(4) - F(1)
print("P(1 &lt; X &lt;= 4) = F(4) - F(1) =", p, "=", f"{float(p):.4f}")
print("check: f(2)+f(3)+f(4) =", f(2) + f(3) + f(4))</code></pre>
<div class="out">a/(1-r) = 1
partial sum of 60 terms = 1.0
--- F(n) formula vs direct sum ---
n=0: direct = 2/3, formula = 2/3, equal? True
n=1: direct = 8/9, formula = 8/9, equal? True
n=2: direct = 26/27, formula = 26/27, equal? True
n=3: direct = 80/81, formula = 80/81, equal? True
n=4: direct = 242/243, formula = 242/243, equal? True
F(2) = 26/27 = 0.9630
P(X &gt;= 3) = 1 - F(2) = 1/27 = 0.0370
P(1 &lt; X &lt;= 4) = F(4) - F(1) = 26/243 = 0.1070
check: f(2)+f(3)+f(4) = 26/243</div>

<p><strong>Example 4 (combined) — from a word problem to the PMF and the CDF.</strong> <em>Question:</em> "Two independent requests are sent. Each fails with probability 0.1. Let X be the number of failed requests. Find the PMF and CDF of X, and the probability that at least one request fails." <em>Recognise:</em> "independent" → multiply probabilities (lesson 2.6); "at least one" → use the complement.</p>
<ol>
<li>Range: X ∈ {0, 1, 2}.</li>
<li>f(0) = 0.9 × 0.9 = 0.81 (both succeed).</li>
<li>f(1) = 2 × 0.1 × 0.9 = 0.18 (two ways: the first fails or the second fails).</li>
<li>f(2) = 0.1 × 0.1 = 0.01. Total 0.81 + 0.18 + 0.01 = 1 (correct).</li>
<li>CDF: F(0) = 0.81; F(1) = 0.99; F(2) = 1.</li>
<li>P(X ≥ 1) = 1 − P(X = 0) = 1 − F(0) = 1 − 0.81 = <strong>0.19</strong> (check: f(1) + f(2) = 0.19).</li>
</ol>
<p>Conclusion: in about 19 of every 100 pairs of requests at least one fails, even though each fails only 10% of the time. The trick "at least one = 1 − none" is from lesson 2.4.</p>
<pre><code class="language-python">from itertools import product
from fractions import Fraction

# Ví dụ 4 / Example 4: gửi 2 request độc lập, mỗi cái lỗi với xác suất 0.1
# send 2 independent requests, each fails with probability 0.1. X = số request lỗi / number of failed requests
p_fail = Fraction(1, 10)
pmf = {}
for outcome in product("FO", repeat=2):          # F = fail, O = ok
    prob = Fraction(1)
    for o in outcome:
        prob *= p_fail if o == "F" else 1 - p_fail
    x = outcome.count("F")
    pmf[x] = pmf.get(x, 0) + prob

print("x  f(x)")
for x in sorted(pmf):
    print(x, " ", float(pmf[x]))
print("sum f =", sum(pmf.values()))

print("x  F(x)")
run = Fraction(0)
cdf = {}
for x in sorted(pmf):
    run += pmf[x]
    cdf[x] = run
    print(x, " ", float(run))

print("P(X &gt;= 1) = 1 - F(0) =", float(1 - cdf[0]))
print("check: f(1) + f(2) =", float(pmf[1] + pmf[2]))</code></pre>
<div class="out">x  f(x)
0   0.81
1   0.18
2   0.01
sum f = 1
x  F(x)
0   0.81
1   0.99
2   1.0
P(X &gt;= 1) = 1 - F(0) = 0.19
check: f(1) + f(2) = 0.19</div>

<h3>🐍 Check it with Python</h3>
<p>Save each snippet as a file (for example <code>05-bieu-do-chu.py</code>) and run <code>python3 05-bieu-do-chu.py</code> (Mac) or <code>py 05-bieu-do-chu.py</code> (Windows). Only the standard library is used.</p>
<p><strong>Program 05 — draw the PMF and CDF tables with text.</strong> Each # stands for a fixed amount of probability; the PMF is bars, the CDF is a staircase whose every jump equals f.</p>
<pre><code class="language-python"># Vẽ PMF và CDF bằng ký tự / draw the PMF and the CDF with text characters
f = {0: 0.35, 1: 0.30, 2: 0.20, 3: 0.10, 4: 0.05}

print("PMF f(x)  (one # = 0.025)")
for x, p in f.items():
    print(f"x={x} | {'#' * round(p / 0.025):&lt;14} {p:.2f}")

print("")
print("CDF F(x)  (one # = 0.05)  - staircase: only goes up")
run = 0.0
for x, p in f.items():
    run += p
    print(f"x={x} | {'#' * round(run / 0.05):&lt;20} {run:.2f}   (jump +{p:.2f})")

print("")
print("CDF as a step line, rows = levels of F, column = x")
levels = [1.00, 0.95, 0.85, 0.65, 0.35]
cum = {}
run = 0.0
for x, p in f.items():
    run += p
    cum[x] = round(run, 2)
for lv in levels:
    row = ""
    for x in range(0, 5):
        row += "  ====" if cum[x] &gt;= lv else "      "
    print(f"{lv:.2f} |{row}")
print("     +" + "".join(f"  x={x} " for x in range(5)))</code></pre>
<div class="out">PMF f(x)  (one # = 0.025)
x=0 | ############## 0.35
x=1 | ############   0.30
x=2 | ########       0.20
x=3 | ####           0.10
x=4 | ##             0.05

CDF F(x)  (one # = 0.05)  - staircase: only goes up
x=0 | #######              0.35   (jump +0.35)
x=1 | #############        0.65   (jump +0.30)
x=2 | #################    0.85   (jump +0.20)
x=3 | ###################  0.95   (jump +0.10)
x=4 | #################### 1.00   (jump +0.05)

CDF as a step line, rows = levels of F, column = x
1.00 |                          ====
0.95 |                    ====  ====
0.85 |              ====  ====  ====
0.65 |        ====  ====  ====  ====
0.35 |  ====  ====  ====  ====  ====
     +  x=0   x=1   x=2   x=3   x=4 </div>
<p>Look at the "jump" column of the CDF: it copies the PMF exactly — that is section 4. The picture at the bottom shows the "stairs": at x = 2 the horizontal line reaches level 0.85 and stays there until x = 3.</p>
<p><strong>Program 06 — simulation: the empirical CDF approaches the true CDF.</strong> We draw random samples from the PMF of example 2 (with <code>random.seed(291)</code> so the result repeats), count the fraction of samples ≤ x (the empirical CDF) and compare with the theoretical F(x). The larger the sample, the closer the two numbers — the law of large numbers seen through the CDF.</p>
<pre><code class="language-python">import random

# Mô phỏng: CDF thực nghiệm tiến về CDF thật / simulation: the empirical CDF approaches the true CDF
random.seed(291)
values = [0, 1, 2, 3, 4]
probs = [0.35, 0.30, 0.20, 0.10, 0.05]

def true_F(x):
    return sum(p for v, p in zip(values, probs) if v &lt;= x)

for n in [20, 200, 20000]:
    sample = random.choices(values, weights=probs, k=n)
    print(f"n = {n}")
    worst = 0.0
    for x in values:
        emp = sum(1 for s in sample if s &lt;= x) / n    # F thực nghiệm = tỉ lệ mẫu &lt;= x / fraction of sample &lt;= x
        gap = abs(emp - true_F(x))
        worst = max(worst, gap)
        print(f"  x={x}: empirical F = {emp:.4f}, true F = {true_F(x):.4f}")
    print(f"  largest gap = {worst:.4f}")</code></pre>
<div class="out">n = 20
  x=0: empirical F = 0.2000, true F = 0.3500
  x=1: empirical F = 0.3500, true F = 0.6500
  x=2: empirical F = 0.7000, true F = 0.8500
  x=3: empirical F = 0.9000, true F = 0.9500
  x=4: empirical F = 1.0000, true F = 1.0000
  largest gap = 0.3000
n = 200
  x=0: empirical F = 0.3900, true F = 0.3500
  x=1: empirical F = 0.6550, true F = 0.6500
  x=2: empirical F = 0.8650, true F = 0.8500
  x=3: empirical F = 0.9350, true F = 0.9500
  x=4: empirical F = 1.0000, true F = 1.0000
  largest gap = 0.0400
n = 20000
  x=0: empirical F = 0.3442, true F = 0.3500
  x=1: empirical F = 0.6452, true F = 0.6500
  x=2: empirical F = 0.8456, true F = 0.8500
  x=3: empirical F = 0.9486, true F = 0.9500
  x=4: empirical F = 1.0000, true F = 1.0000
  largest gap = 0.0058</div>
<p><strong>Program 07 — exhaustive check of the &lt; and ≤ formulas.</strong> For every pair a &lt; b in 0..4 we compare each F formula against directly adding the f values; all agree. The last part prints four intervals that differ only in the endpoint signs: 0.30, 0.60, 0.20, 0.50 — changing one &lt; into ≤ changes the answer.</p>
<pre><code class="language-python"># Vét cạn: kiểm 7 công thức "bẫy &lt; và &lt;=" với X nguyên 0..4 / exhaustive check of the &lt; vs &lt;= formulas
f = {0: 0.35, 1: 0.30, 2: 0.20, 3: 0.10, 4: 0.05}

def F(x):
    return sum(p for v, p in f.items() if v &lt;= x)

def direct(cond):
    return sum(p for v, p in f.items() if cond(v))

ok = True
rules = 0
pairs = 0
for a in range(0, 5):
    for b in range(a + 1, 5):          # b &gt; a: hai đầu khác nhau / the two ends differ
        pairs += 1
        checks = [
            ("P(X &lt;= b)      = F(b)",          direct(lambda v: v &lt;= b),          F(b)),
            ("P(X &lt; b)       = F(b-1)",        direct(lambda v: v &lt; b),           F(b - 1)),
            ("P(X &gt; a)       = 1 - F(a)",      direct(lambda v: v &gt; a),           1 - F(a)),
            ("P(X &gt;= a)      = 1 - F(a-1)",    direct(lambda v: v &gt;= a),          1 - F(a - 1)),
            ("P(a &lt; X &lt;= b)  = F(b) - F(a)",   direct(lambda v: a &lt; v &lt;= b),      F(b) - F(a)),
            ("P(a &lt;= X &lt;= b) = F(b) - F(a-1)", direct(lambda v: a &lt;= v &lt;= b),     F(b) - F(a - 1)),
            ("P(a &lt; X &lt; b)   = F(b-1) - F(a)", direct(lambda v: a &lt; v &lt; b),       F(b - 1) - F(a)),
            ("P(a &lt;= X &lt; b) = F(b-1) - F(a-1)", direct(lambda v: a &lt;= v &lt; b),    F(b - 1) - F(a - 1)),
        ]
        for name, d, formula in checks:
            rules += 1
            if abs(d - formula) &gt; 1e-12:
                ok = False
                print("MISMATCH", name, a, b)
print("pairs (a, b) tested:", pairs, "; formula checks:", rules)
print("all formulas agree with direct sums:", ok)

# Ví dụ cụ thể a = 1, b = 3 / a concrete case a = 1, b = 3
a, b = 1, 3
print("--- a = 1, b = 3 ---")
print("P(1 &lt; X &lt;= 3)  =", f"{F(3) - F(1):.2f}")
print("P(1 &lt;= X &lt;= 3) =", f"{F(3) - F(0):.2f}")
print("P(1 &lt; X &lt; 3)   =", f"{F(2) - F(1):.2f}")
print("P(1 &lt;= X &lt; 3)  =", f"{F(2) - F(0):.2f}")</code></pre>
<div class="out">pairs (a, b) tested: 10 ; formula checks: 80
all formulas agree with direct sums: True
--- a = 1, b = 3 ---
P(1 &lt; X &lt;= 3)  = 0.30
P(1 &lt;= X &lt;= 3) = 0.60
P(1 &lt; X &lt; 3)   = 0.20
P(1 &lt;= X &lt; 3)  = 0.50</div>

<h3>🎯 What the exam asks</h3>
<p><strong>(a) Question types in PT/FE</strong> (drawn from real papers, described qualitatively): (1) a formula f(x) with a constant c, asking for c or for a probability after finding c; (2) a given f(x) with "which statements are true" about P(X = 4), P(2 ≤ X &lt; 4)… (several statements (i), (ii), (iii)); (3) a CDF written by intervals (often with a step graph) asking for f at a point or a probability over an interval such as P(1 &lt; X ≤ 3); (4) an infinite PMF like (4/5)(1/5)<sup>x</sup> asking for F at a point; (5) a word problem giving probabilities for outcomes and asking for the PMF of X (the distractors <em>swap</em> the probabilities between values). Typical distractors: using F instead of f, dropping an endpoint value, taking the complement of the wrong side.</p>
<p><strong>(b) Multiple-choice questions in the real-exam style</strong> (numbers differ from real papers; answers verified in <code>08-de.py</code>):</p>
<p><strong>Question 1.</strong> The function f(x) = c(5 − x), x = 1, 2, 3, 4, is the PMF of X. Find P(X ≤ 2). (A) 0.1  (B) 0.3  (C) 0.7  (D) 0.4</p>
<p><em>Answer: C.</em> Σ = c(4 + 3 + 2 + 1) = 10c = 1 ⇒ c = 0.1. P(X ≤ 2) = f(1) + f(2) = 0.1·(4 + 3) = <strong>0.7</strong>. <em>Distractors:</em> (A) is only c — it forgets to compute the probability; (B) 0.3 is P(X &gt; 2), the complement; (D) 0.4 is f(1), forgetting to add f(2).</p>
<p><strong>Question 2.</strong> The CDF of X is F(x) = 0 for x &lt; 1; 0.15 for 1 ≤ x &lt; 2; 0.40 for 2 ≤ x &lt; 3; 0.70 for 3 ≤ x &lt; 4; 1 for x ≥ 4. Find the probability mass function of X at 3, f(3). (A) 0.70  (B) 0.30  (C) 0.40  (D) 0.25</p>
<p><em>Answer: B.</em> f(3) = F(3) − F(2) = 0.70 − 0.40 = <strong>0.30</strong>. <em>Distractors:</em> (A) 0.70 is F(3) — reading the CDF as the PMF; (C) 0.40 is F(2), taking the wrong stair; (D) 0.25 = F(2) − F(1) is f(2), the wrong point.</p>
<p><strong>Question 3.</strong> With the same CDF as Question 2, find P(2 ≤ X &lt; 4). (A) 0.55  (B) 0.60  (C) 0.30  (D) 0.85</p>
<p><em>Answer: A.</em> "2 ≤ X &lt; 4" contains X = 2 and 3. P = F(3) − F(1) = 0.70 − 0.15 = <strong>0.55</strong> (check: f(2) + f(3) = 0.25 + 0.30). <em>Distractors:</em> (B) 0.60 = F(4) − F(2) is P(2 &lt; X ≤ 4), the interval shifted one step right; (C) 0.30 = F(3) − F(2) is f(3), dropping X = 2; (D) 0.85 = F(4) − F(1) is P(1 &lt; X ≤ 4).</p>
<p><strong>Question 4.</strong> Let f(x) = (3/4)(1/4)<sup>x</sup>, x = 0, 1, 2, … be a PMF. Find F(2), where F is the cumulative distribution function. (A) 0.0469  (B) 0.9375  (C) 0.9844  (D) 0.0156</p>
<p><em>Answer: C.</em> With a = 3/4, r = 1/4: F(n) = 1 − (1/4)<sup>n+1</sup> ⇒ F(2) = 1 − 1/64 = 63/64 ≈ <strong>0.9844</strong>. <em>Distractors:</em> (A) 0.0469 = f(2), confusing the PMF with the CDF; (B) 0.9375 = F(1), a missing term (counting "2 terms" instead of x = 0, 1, 2); (D) 0.0156 = P(X ≥ 3) = 1 − F(2), the complement.</p>
<p><strong>Question 5.</strong> X has f(0) = 0.1, f(1) = 0.3, f(2) = 0.4, f(3) = 0.2. Which value equals P(X ≥ 2) ("at least 2")? (A) 0.6  (B) 0.2  (C) 0.4  (D) 0.9</p>
<p><em>Answer: A.</em> P(X ≥ 2) = 1 − F(1) = 1 − 0.4 = <strong>0.6</strong> (= 0.4 + 0.2). <em>Distractors:</em> (B) 0.2 = 1 − F(2) = P(X &gt; 2), which drops the point 2; (C) 0.4 = F(1), the "at most" side; (D) 0.9 = 1 − f(0), confusing it with "not 0".</p>
<p><strong>Question 6.</strong> After a review, a student project is rated excellent, good or poor with probabilities 0.2, 0.5 and 0.3, and the bonus is 8, 3 and 0 (million VND) respectively. Let X be the bonus. What is the PMF of X? (A) f(8) = 0.3, f(3) = 0.5, f(0) = 0.2  (B) f(8) = 0.2, f(3) = 0.5, f(0) = 0.3  (C) f(8) = 0.5, f(3) = 0.2, f(0) = 0.3  (D) f(8) = 0.2, f(3) = 0.3, f(0) = 0.5</p>
<p><em>Answer: B.</em> Excellent ↔ 8 with 0.2; good ↔ 3 with 0.5; poor ↔ 0 with 0.3. <strong>f(8) = 0.2, f(3) = 0.5, f(0) = 0.3</strong>; total 1. <em>Distractors:</em> the other options also add to exactly 1 but pair the wrong numbers — only a careful reading of each "value ↔ probability" pair catches this; checking the total does not help here.</p>
<p><strong>(c) Quick tips and self-checks.</strong> (1) "At least" → think complement at once: 1 − F(value below). (2) Every probability answer must lie in [0, 1]; P(a &lt; X ≤ b) is never negative (a negative result means you subtracted backwards, F(a) − F(b)). (3) The f values must add to 1 and F must rise and end at 1 — add a quick test. (4) When the question gives a whole table, the fastest answer is usually adding 2–3 numbers; do not build a long formula. (5) Long English questions: underline the signal words ("at least", "fewer than", "inclusive") before computing.</p>
<p><strong>(d) Common traps:</strong> confusing F with f; using F(a) instead of F(a − 1) with "≥"; forgetting that only <em>values in the support</em> are added; applying F(n) = 1 − r<sup>n+1</sup> when x does not start at 0; getting the constant c wrong (it must be positive and make the total 1).</p>
<pre><code class="language-python">from fractions import Fraction

# Câu 1 / Q1: f(x) = c(5 - x), x = 1..4, tìm P(X &lt;= 2) / find P(X &lt;= 2)
w = {x: 5 - x for x in range(1, 5)}
c = Fraction(1, sum(w.values()))
p = sum(c * w[x] for x in (1, 2))
print("Q1: c =", float(c), "; P(X &lt;= 2) =", f"{float(p):.4f}", "; distractors: P(X &gt; 2) =", f"{float(1 - p):.4f}", "; f(1) =", f"{float(c * w[1]):.4f}")

# Câu 2-3 / Q2-Q3: CDF bậc thang / step CDF
Fv = {1: 0.15, 2: 0.40, 3: 0.70, 4: 1.00}
def F(x):
    best = 0.0
    for k in sorted(Fv):
        if k &lt;= x:
            best = Fv[k]
    return best
print("Q2: f(3) = F(3) - F(2) =", f"{F(3) - F(2):.4f}")
print("Q3: P(2 &lt;= X &lt; 4) = F(3) - F(1) =", f"{F(3) - F(1):.4f}", "; F(4) - F(2) =", f"{F(4) - F(2):.4f}", "; F(4) - F(1) =", f"{F(4) - F(1):.4f}", "; F(3) - F(2) =", f"{F(3) - F(2):.4f}")

# Câu 4 / Q4: f(x) = (3/4)(1/4)^x, x = 0,1,2,... tìm F(2) / find F(2)
a, r = Fraction(3, 4), Fraction(1, 4)
F2 = sum(a * r ** k for k in range(3))
print("Q4: sum check =", a / (1 - r), "; F(2) =", F2, "=", f"{float(F2):.4f}", "; F(1) =", f"{float(sum(a * r ** k for k in range(2))):.4f}", "; f(2) =", f"{float(a * r ** 2):.4f}", "; P(X &gt;= 3) =", f"{float(1 - F2):.4f}")

# Câu 5 / Q5: P(X &gt;= 2) với f = 0.1, 0.3, 0.4, 0.2 trên 0..3 / with f = 0.1, 0.3, 0.4, 0.2 on 0..3
f5 = {0: 0.1, 1: 0.3, 2: 0.4, 3: 0.2}
F5 = lambda x: sum(p for v, p in f5.items() if v &lt;= x)
print("Q5: P(X &gt;= 2) = 1 - F(1) =", f"{1 - F5(1):.4f}", "; 1 - F(2) =", f"{1 - F5(2):.4f}", "; F(1) =", f"{F5(1):.4f}", "; 1 - f(0) =", f"{1 - f5[0]:.4f}", "; sum =", f"{sum(f5.values()):.4f}")

# Câu 6 / Q6: thưởng 8, 3, 0 triệu với xác suất 0.2, 0.5, 0.3 / bonus 8, 3, 0 with probabilities 0.2, 0.5, 0.3
f6 = {8: 0.2, 3: 0.5, 0: 0.3}
print("Q6: f(8) =", f6[8], "; f(3) =", f6[3], "; f(0) =", f6[0], "; sum =", round(sum(f6.values()), 4))</code></pre>
<div class="out">Q1: c = 0.1 ; P(X &lt;= 2) = 0.7000 ; distractors: P(X &gt; 2) = 0.3000 ; f(1) = 0.4000
Q2: f(3) = F(3) - F(2) = 0.3000
Q3: P(2 &lt;= X &lt; 4) = F(3) - F(1) = 0.5500 ; F(4) - F(2) = 0.6000 ; F(4) - F(1) = 0.8500 ; F(3) - F(2) = 0.3000
Q4: sum check = 1 ; F(2) = 63/64 = 0.9844 ; F(1) = 0.9375 ; f(2) = 0.0469 ; P(X &gt;= 3) = 0.0156
Q5: P(X &gt;= 2) = 1 - F(1) = 0.6000 ; 1 - F(2) = 0.2000 ; F(1) = 0.4000 ; 1 - f(0) = 0.9000 ; sum = 1.0000
Q6: f(8) = 0.2 ; f(3) = 0.5 ; f(0) = 0.3 ; sum = 1.0</div>

<h3>At work</h3>
<p><strong>Situation.</strong> At FPT Software you maintain a service that calls a payment API; each call may need retries. You take a week of logs and count the retries per transaction: that is X, and the table of relative frequencies from the log is an empirical PMF (assumed numbers). A service goal (SLO — Service Level Objective) is often stated with a CDF: "99% of transactions finish within at most 2 retries" means F(2) ≥ 0.99. In Prometheus, the "buckets" of a histogram carry the label <code>le</code> ("less than or equal") and are running totals: that is exactly a CDF table. Real tools: Excel (<code>COUNTIF</code> then a running total), SQL (<code>COUNT(*) ... GROUP BY x</code> for the PMF, <code>SUM(cnt) OVER (ORDER BY x)</code> for the CDF), Python (<code>collections.Counter</code>, <code>itertools.accumulate</code>). A small trial on cuongthai.com (assumed numbers): store the number of grading retries for each submission, count by x, divide by the total to get f, then accumulate to get F.</p>
<div class="note-ct">A good habit when reading reports: if your table of "proportions" does not add to 100%, the data has missing or duplicated rows — exactly condition (2) of a PMF.</div>

<h3>What interviewers will ask</h3>
<ul>
<li><strong>"How do PMF and CDF differ? When do you use which?"</strong> — The PMF gives the probability at <em>exactly</em> one value, the CDF gives the probability of <em>at most</em> a value (the running total of the PMF). For "what percentage of requests finish in ≤ k retries/seconds" use the CDF; for "what percentage take exactly k" use the PMF.</li>
<li><strong>"How do you find p95 from data?"</strong> — p95 is the smallest x such that F(x) ≥ 0.95: sort, accumulate frequencies, stop when you pass 0.95. (The continuous version comes in Chapter 4.)</li>
<li><strong>"Why can a CDF never decrease?"</strong> — Because F(x) is a sum of non-negative numbers; adding a new value only adds non-negative probability.</li>
</ul>

<h3>★ Going further (beyond the syllabus, not examined)</h3>
<p><strong>Generating random numbers from a PMF using the CDF (inverse transform sampling).</strong> A computer only supplies a <em>uniform</em> random number u ∈ [0, 1). To generate X from a given PMF: build F, then return the first value x<sub>i</sub> with F(x<sub>i</sub>) ≥ u. Reason: the stretch of u that lands on the "stair" of x<sub>i</sub> has length exactly f(x<sub>i</sub>) — so x<sub>i</sub> is chosen with probability f(x<sub>i</sub>). In essence this is how <code>random.choices</code> works. In the program, <code>bisect_left</code> finds that position quickly in the sorted CDF array.</p>
<pre><code class="language-python">import random
from bisect import bisect_left

# Ngoài giáo trình: sinh biến rời rạc từ số ngẫu nhiên đều bằng CDF (inverse transform)
# Beyond the syllabus: generate a discrete variable from a uniform random number via the CDF
random.seed(7)
values = [0, 1, 2, 3, 4]
probs = [0.35, 0.30, 0.20, 0.10, 0.05]
cdf = []
run = 0.0
for p in probs:
    run += p
    cdf.append(run)
cdf[-1] = 1.0                       # tránh sai số làm tròn / avoid rounding drift
print("cdf =", [round(c, 2) for c in cdf])

def draw():
    u = random.random()              # u đều trên [0, 1) / uniform on [0, 1)
    return values[bisect_left(cdf, u)]   # giá trị đầu tiên có F &gt;= u / first value with F &gt;= u

n = 100000
count = {v: 0 for v in values}
for _ in range(n):
    count[draw()] += 1
for v, p in zip(values, probs):
    print(f"x={v}: simulated {count[v] / n:.4f}, f(x) = {p:.2f}")</code></pre>
<div class="out">cdf = [0.35, 0.65, 0.85, 0.95, 1.0]
x=0: simulated 0.3517, f(x) = 0.35
x=1: simulated 0.2993, f(x) = 0.30
x=2: simulated 0.1998, f(x) = 0.20
x=3: simulated 0.0994, f(x) = 0.10
x=4: simulated 0.0499, f(x) = 0.05</div>
<p>Two more ideas beyond the syllabus: (1) the CDF is right-continuous (at a jump, F equals the value after the jump) — which is exactly why the definition uses ≤; (2) for a continuous variable the CDF has no jumps, so "&lt;" and "≤" give the same answer (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-4-pdf-cdf-lien-tuc">lesson 4.4</a>). To see random variables from a machine-learning angle: <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-8-4-bien-ngau-nhien">Math for ML, lesson 8.4</a>.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>The number of bug tickets X found in a sprint has PMF: f(0) = 0.10, f(1) = 0.25, f(2) = 0.30, f(3) = 0.20, f(4) = 0.15. <strong>Work on paper first</strong>: check the total is 1, build the CDF, then compute P(X ≤ 2), P(X &gt; 2), P(1 ≤ X ≤ 3), P(1 &lt; X &lt; 4), P(X ≥ 3).</li>
<li>Write Python that accumulates, then compare with the paper (sample code: program 09).</li>
<li>Change each &lt;, ≤, ≥ in the questions and predict the new answers before re-running.</li>
<li>Invent a question from your own data (failed logins per day in the week for your SWP391 project app — assumed numbers) and build a table and text bar chart.</li>
</ol>
<p><strong>Done when:</strong> program 09 prints <code>F = {0: 0.1, 1: 0.35, 2: 0.65, 3: 0.85, 4: 1.0}</code> and the answers P(X ≤ 2) = 0.65, P(X &gt; 2) = 0.35, P(1 ≤ X ≤ 3) = 0.75, P(1 &lt; X &lt; 4) = 0.5, P(X ≥ 3) = 0.35 — matching your paper work.</p></div>
<pre><code class="language-python"># Thực hành: số ticket lỗi trong một sprint / practice: bugs found in a sprint
f = {0: 0.10, 1: 0.25, 2: 0.30, 3: 0.20, 4: 0.15}
print("sum f =", round(sum(f.values()), 4))
F = {}
run = 0.0
for x in sorted(f):
    run += f[x]
    F[x] = round(run, 4)
print("F =", F)
print("P(X &lt;= 2) =", F[2])
print("P(X &gt; 2)  =", round(1 - F[2], 4))
print("P(1 &lt;= X &lt;= 3) = F(3) - F(0) =", round(F[3] - F[0], 4))
print("P(1 &lt; X &lt; 4)   = F(3) - F(1) =", round(F[3] - F[1], 4))
print("P(X &gt;= 3) = 1 - F(2) =", round(1 - F[2], 4))</code></pre>
<div class="out">sum f = 1.0
F = {0: 0.1, 1: 0.35, 2: 0.65, 3: 0.85, 4: 1.0}
P(X &lt;= 2) = 0.65
P(X &gt; 2)  = 0.35
P(1 &lt;= X &lt;= 3) = F(3) - F(0) = 0.75
P(1 &lt; X &lt; 4)   = F(3) - F(1) = 0.5
P(X &gt;= 3) = 1 - F(2) = 0.35</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Probability mass function (PMF)</span><span class="v">f(x) = P(X = x); f ≥ 0 and the f values add to 1.</span></div>
<div class="kv"><span class="k">Cumulative distribution function (CDF)</span><span class="v">F(x) = P(X ≤ x); never decreasing, from 0 up to 1.</span></div>
<div class="kv"><span class="k">Step function</span><span class="v">the shape of a discrete CDF graph: flat, then a jump.</span></div>
<div class="kv"><span class="k">Support</span><span class="v">the x with f(x) &gt; 0.</span></div>
<div class="kv"><span class="k">At least / at most</span><span class="v">≥ and ≤; "at least" is usually computed through the complement.</span></div>
<div class="kv"><span class="k">Inclusive</span><span class="v">signal word meaning ≤ at both endpoints.</span></div>
<div class="kv"><span class="k">Geometric series</span><span class="v">a + ar + ar² + …; infinite sum a/(1 − r) when |r| &lt; 1.</span></div>
<div class="kv"><span class="k">Empirical CDF</span><span class="v">fraction of the sample ≤ x, approaching F(x) as the sample grows.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>The PMF f(x) = P(X = x) must satisfy two conditions: every f ≥ 0 and the f values add to 1; the second is the tool for finding a constant c.</li>
<li>The CDF F(x) = P(X ≤ x) is the running total of the PMF, defined for every real x, a non-decreasing step shape from 0 up to 1.</li>
<li>From a CDF get the PMF by the height of the jump: f(x<sub>i</sub>) = F(x<sub>i</sub>) − F(previous value).</li>
<li>P(a &lt; X ≤ b) = F(b) − F(a); for discrete variables &lt; and ≤ differ, so "at least a" is 1 − F(the value just below a), not 1 − F(a).</li>
<li>Never read F(x) as f(x): F is the running total "at most x", f is "exactly x".</li>
<li>Always self-check: every probability in [0, 1], f adds to 1, F rises and stops at 1; then re-check with a few lines of Python.</li>
</ul>
<p>📌 Further reading and practice:</p>
<a class="link-card" href="/exam?course=MAS291" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">MAS291 exam room</span><span class="lc-sub">Practise real PT/FE papers; do the PMF and CDF questions and compare them with the types in this lesson.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Probability_mass_function" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Probability mass function (Wikipedia)</span><span class="lc-sub">Definition of the PMF with examples; read it to get used to the English terms in exams.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Cumulative_distribution_function" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Cumulative distribution function (Wikipedia)</span><span class="lc-sub">Properties of the CDF, the staircase of a discrete variable, the empirical CDF.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/itertools.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">itertools — Python docs</span><span class="lc-sub">Look up <code>accumulate</code> (running totals) and <code>product</code> (listing outcomes).</span></span>
</a>
<a class="link-card" href="/courses/math-for-ml/learn?lessonSlug=math-ml-8-4-bien-ngau-nhien" target="_blank" rel="noopener">
  <span class="lc-ico">🧮</span>
  <span class="lc-body"><span class="lc-title">Math for ML — random variables, mean and variance</span><span class="lc-sub">The same foundation taken in a machine-learning direction (lesson 8.4).</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 3 · Bài 3.3 · Montgomery mục 3.2–3.3 (PMF, CDF) — FLM Chương 3 (buổi 9–16)</span>
<h2>PMF là bảng xác suất của từng giá trị, CDF là tổng cộng dồn của bảng đó — nắm hai hàm này là nắm cả Chương 3</h2>
<p class="lead">Bài 2.8 cho bạn con số X. Bài này trả lời câu hỏi kế tiếp: <em>mỗi con số xảy ra với xác suất bao nhiêu?</em> Câu trả lời có hai dạng: <strong>PMF</strong> f(x) = P(X = x) ("xác suất đúng bằng x") và <strong>CDF</strong> F(x) = P(X ≤ x) ("xác suất không vượt quá x"). Học xong bạn làm được tay: kiểm một hàm có phải PMF không và tìm hằng số c, dựng CDF bậc thang, từ CDF suy ngược PMF, tính P(a &lt; X ≤ b) = F(b) − F(a) mà không vấp bẫy &lt; so với ≤, và vẽ bảng + biểu đồ bằng chữ trong Python.</p>
<div class="callout ok"><strong>Phần này ứng với:</strong> Montgomery &amp; Runger mục <strong>3.2</strong> (Probability Distributions and Probability Mass Functions) và <strong>3.3</strong> (Cumulative Distribution Functions), <strong>FLM Chương 3 (buổi 9–16)</strong>, CLO3. Một số bản in đánh số mục lệch một nấc nên hãy nhận mục theo <em>tên</em>. Bài này dùng biến ngẫu nhiên và bảng phân phối của <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-8-bien-ngau-nhien">bài 2.8</a> và quy tắc phần bù của <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-4-quy-tac-cong-bu">bài 2.4</a>. <strong>Chưa dạy ở đây:</strong> kỳ vọng, phương sai (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-4-ky-vong-phuong-sai">bài 3.4</a>) và các phân phối có tên như nhị thức, Poisson (bài 3.5–3.8). Ký hiệu đúng Montgomery: PMF viết <strong>f(x)</strong>, CDF viết <strong>F(x)</strong>; sách khác có thể viết p(x) hay p<sub>X</sub>(x) — đề thi theo Montgomery.</div>

<h3>0. Đọc ký hiệu trước khi vào bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">f(x)</span><span class="v">hàm khối xác suất (PMF). Đọc "f của x". Cho x vào, ra xác suất để X đúng bằng x.</span></div>
<div class="kv"><span class="k">F(x)</span><span class="v">hàm phân phối tích luỹ (CDF). Đọc "F hoa của x". Cho x vào, ra xác suất để X nhỏ hơn hoặc bằng x. Chữ HOA F là CDF, chữ thường f là PMF — đừng lẫn.</span></div>
<div class="kv"><span class="k">x<sub>i</sub></span><span class="v">đọc "x chỉ số i": giá trị thứ i mà X có thể nhận (x<sub>1</sub> &lt; x<sub>2</sub> &lt; …). Chỉ số i là số thứ tự, giống chỉ số mảng trong code.</span></div>
<div class="kv"><span class="k">Σ</span><span class="v">đọc "xích-ma": <strong>cộng hết lại</strong> mọi số hạng thoả điều kiện ghi kèm. Giống vòng lặp <code>sum(...)</code>.</span></div>
<div class="kv"><span class="k">P(X ≤ x)</span><span class="v">"xác suất để X không vượt quá x". Dấu ≤ đọc "nhỏ hơn hoặc bằng", dấu ≥ đọc "lớn hơn hoặc bằng", dấu &lt; là "nhỏ hơn hẳn".</span></div>
<div class="kv"><span class="k">Hàm bậc thang (step function)</span><span class="v">hàm đứng yên một đoạn rồi nhảy lên một bước, như cầu thang. CDF của biến rời rạc là hàm bậc thang.</span></div>
<div class="kv"><span class="k">Support (tập giá trị có xác suất dương)</span><span class="v">các giá trị x<sub>i</sub> mà f(x<sub>i</sub>) &gt; 0. Ngoài tập này, f(x) = 0.</span></div>
<div class="kv"><span class="k">Hằng số c</span><span class="v">một con số chưa biết trong đề ("determine the value of c"); ta tìm nó bằng điều kiện tổng các f bằng 1.</span></div>
</div>

<h3>1. PMF: phân phát đúng 1 đơn vị xác suất lên từng giá trị</h3>
<p>Ở bài 2.8 bạn đã dựng bảng "x — P(X = x)" bằng cách đếm kết cục. Bảng đó có tên chính thức: <strong>hàm khối xác suất</strong> (probability mass function, viết tắt PMF). Tên "khối lượng" là có lý do: hãy hình dung bạn có đúng <strong>1 kg đất sét</strong> (tổng xác suất = 1) và đem chia lên các điểm 0, 1, 2, … trên một cây thước. Điểm nào được nhiều đất hơn thì "nặng" hơn, tức giá trị đó dễ xảy ra hơn. f(x) chính là khối lượng đất tại điểm x.</p>
<div class="formula"><span class="lbl">PMF của biến ngẫu nhiên rời rạc (Montgomery 3.2)</span>f(x<sub>i</sub>) = P(X = x<sub>i</sub>)<br>(1) f(x<sub>i</sub>) ≥ 0 với mọi x<sub>i</sub><br>(2) Σ f(x<sub>i</sub>) = 1 (cộng trên mọi giá trị x<sub>i</sub> mà X có thể nhận)<br>Xác suất của một biến cố B: P(X ∈ B) = Σ f(x<sub>i</sub>) cộng trên các x<sub>i</sub> nằm trong B</div>
<ul>
<li><strong>f(x<sub>i</sub>)</strong>: xác suất để X nhận <em>đúng</em> giá trị x<sub>i</sub>. Ngoài các x<sub>i</sub>, ta coi f(x) = 0.</li>
<li><strong>Điều kiện (1)</strong>: xác suất không bao giờ âm — nên f(x<sub>i</sub>) &lt; 0 ở bất kỳ điểm nào là loại ngay.</li>
<li><strong>Điều kiện (2)</strong>: tổng "đất" phải đúng 1 kg. Kết cục nào của thí nghiệm cũng làm X nhận đúng một giá trị trong danh sách, nên các biến cố {X = x<sub>i</sub>} rời nhau và gộp lại phủ kín không gian mẫu.</li>
<li><strong>P(X ∈ B)</strong>: muốn biết xác suất của "X rơi vào nhóm B", cứ cộng khối lượng của từng điểm trong nhóm (đó là quy tắc cộng cho biến cố xung khắc ở bài 2.4).</li>
<li><strong>Điều kiện áp dụng</strong>: chỉ cho biến <em>rời rạc</em> — giá trị đếm được (0, 1, 2, … hoặc một danh sách). Biến liên tục như thời gian chờ dùng PDF, học ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-4-pdf-cdf-lien-tuc">bài 4.4</a>.</li>
</ul>
<p><strong>Liên tưởng đời thường.</strong> Ký túc xá có 100 sinh viên, bạn hỏi mỗi người "hôm nay bạn uống mấy ly cà phê?" rồi xếp thành bảng tỉ lệ: 0 ly chiếm 35%, 1 ly chiếm 30%… Bảng tỉ lệ đó chính là PMF của X = số ly cà phê của một người chọn ngẫu nhiên. Cộng các tỉ lệ phải ra 100%, vì ai cũng thuộc đúng một hàng.</p>
<p><strong>Nếu… thì sao?</strong> Nếu một giá trị mới xuất hiện mà bạn quên ghi vào bảng, tổng sẽ nhỏ hơn 1 — đó là lý do điều kiện (2) có mặt: nó bắt lỗi "sót giá trị". Nếu hai dòng bị ghi trùng, tổng vượt quá 1.</p>

<h3>2. Kiểm một hàm có phải PMF, và tìm hằng số c</h3>
<p>Đề thi hay cho một công thức f(x) rồi hỏi "hàm này có phải PMF không?" hoặc "tìm c để f là PMF". Cả hai đều chỉ dùng hai điều kiện ở trên:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Liệt kê tập giá trị</span><span class="lz-d">Đọc kỹ "x = 0, 1, 2, 3" — chỉ cộng trên đúng những giá trị này.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Kiểm f ≥ 0</span><span class="lz-d">Thay từng giá trị; một giá trị âm là kết thúc (không phải PMF).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Cộng hết f</span><span class="lz-d">Tìm c: giải "tổng = 1". Chỉ kiểm: tổng có đúng bằng 1 không.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Kiểm lại</span><span class="lz-d">Mỗi f phải nằm trong [0, 1]; tổng sau khi có c phải đúng 1.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chỉ kiểm tổng mà quên dấu.</strong> Hàm f(x) = (x − 1)/4 với x = 0, 1, 2, 3 có f(0) = −1/4 &lt; 0 nên <em>không</em> là PMF, dù người ta có thể chọn số sao cho tổng "trông gần 1". Ngược lại f(x) = x/4 với x = 0..3 không âm nhưng tổng là 6/4 = 1.5 ≠ 1 nên cũng không phải. Cả hai điều kiện phải thoả; thiếu một là sai.</p></div>
<p><strong>Tổng vô hạn.</strong> Có PMF mà x chạy mãi: x = 0, 1, 2, … Khi đó dùng tổng cấp số nhân lùi vô hạn: a + a·r + a·r² + … = a / (1 − r) với |r| &lt; 1 (đọc: "số hạng đầu chia cho 1 trừ công bội"; |r| là giá trị tuyệt đối của r, nghĩa là r nằm giữa −1 và 1). Còn tổng của n + 1 số hạng đầu (x = 0..n) là a·(1 − r<sup>n+1</sup>) / (1 − r). Hai công thức này sẽ dùng ở ví dụ 3.</p>

<h3>3. CDF: tổng cộng dồn và hình bậc thang</h3>
<p>PMF trả lời "đúng bằng x". Nhưng đề thi và đời thật hay hỏi "<strong>không quá</strong> x": ít nhất bao nhiêu request thành công, nhiều nhất bao nhiêu lần retry… Câu hỏi "không quá" cộng dồn từ đầu tới x. Hàm cộng dồn ấy là <strong>hàm phân phối tích luỹ</strong> (cumulative distribution function, CDF):</p>
<div class="formula"><span class="lbl">CDF của biến rời rạc (Montgomery 3.3)</span>F(x) = P(X ≤ x) = Σ f(x<sub>i</sub>) cộng trên mọi x<sub>i</sub> ≤ x<br>Tính chất: 0 ≤ F(x) ≤ 1; nếu x ≤ y thì F(x) ≤ F(y) (không giảm)<br>F(x) = 0 khi x nhỏ hơn giá trị bé nhất; F(x) = 1 khi x ≥ giá trị lớn nhất</div>
<ul>
<li><strong>F(x)</strong>: xác suất để X ≤ x. <em>x có thể là số thực bất kỳ</em>, kể cả số không thuộc danh sách giá trị (như x = 2.7) hoặc số âm.</li>
<li><strong>"Σ … x<sub>i</sub> ≤ x"</strong>: cộng các f(x<sub>i</sub>) từ giá trị bé nhất đến x, dấu ≤ <em>gồm cả</em> điểm x<sub>i</sub> = x.</li>
<li><strong>Không giảm</strong>: cộng thêm số không âm thì tổng chỉ tăng hoặc giữ nguyên.</li>
<li><strong>Điều kiện áp dụng</strong>: định nghĩa F(x) = P(X ≤ x) đúng cho <em>mọi</em> loại biến; công thức "Σ" chỉ cho biến rời rạc.</li>
</ul>
<p><strong>Trực giác — quãng đường đã đi.</strong> PMF là "mỗi bước dài bao nhiêu"; CDF là "đã đi tổng cộng bao xa tính đến mốc x". Trong code, PMF là mảng <code>f</code>, CDF là mảng cộng dồn <code>itertools.accumulate(f)</code> hay <code>SUM(...) OVER (ORDER BY x)</code> trong SQL. Vì mỗi bước cộng thêm một số không âm nên đồ thị CDF chỉ đi lên hoặc đi ngang, không bao giờ đi xuống.</p>
<p><strong>Vì sao có hình bậc thang?</strong> Giữa hai giá trị liên tiếp, ví dụ giữa 2 và 3, không có giá trị nào của X, nên khi x trượt từ 2 đến 2.999… không có "đất" nào được thêm vào: F đứng yên (F(2.7) = F(2)). Tới x = 3 thì cộng thêm f(3): F nhảy lên đúng một đoạn bằng f(3). Ở chỗ nhảy, F lấy giá trị <em>sau</em> khi nhảy (vì dấu ≤ gồm cả điểm x = 3) — nên khi viết CDF dạng từng khoảng, đầu bên trái đóng: "0.65 với 1 ≤ x &lt; 2".</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">x nhỏ hơn giá trị bé nhất</div><div class="lz-nsub">F(x) = 0 — chưa cộng được gì.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">x chạm một giá trị x<sub>i</sub></div><div class="lz-nsub">F nhảy lên một đoạn đúng bằng f(x<sub>i</sub>); giá trị tại x<sub>i</sub> là giá trị SAU khi nhảy.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">x nằm giữa hai giá trị liên tiếp</div><div class="lz-nsub">F đi ngang, bằng F của giá trị bên trái gần nhất.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">x ≥ giá trị lớn nhất</div><div class="lz-nsub">F(x) = 1 và giữ nguyên mãi mãi.</div></div></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đọc F(x) rồi tưởng là f(x).</strong> Bảng CDF cho F(3) = 0.70 không có nghĩa "xác suất X = 3 là 0.70". F(3) là xác suất X ≤ 3, tức đã gồm cả X = 0, 1, 2, 3. Xác suất X đúng bằng 3 là <em>độ cao của bước nhảy</em> tại 3, tức F(3) − F(2). Đề thi hay đặt phương án nhiễu đúng bằng F(3).</p></div>

<h3>4. Từ CDF suy ngược ra PMF: đo độ cao bước nhảy</h3>
<p>PMF cộng dồn thành CDF; ngược lại, trừ hai giá trị F liên tiếp trả về PMF. Vì mỗi bước nhảy của F chính là khối lượng f tại điểm đó:</p>
<div class="formula"><span class="lbl">Từ CDF về PMF (Montgomery 3.3)</span>f(x<sub>i</sub>) = F(x<sub>i</sub>) − F(x<sub>i−1</sub>)<br>(x<sub>i−1</sub> là giá trị đứng ngay trước x<sub>i</sub>; với giá trị đầu tiên, F(x<sub>0</sub>) − 0)<br>Khi X nhận các số nguyên liên tiếp: f(x) = F(x) − F(x − 1)</div>
<ul>
<li><strong>F(x<sub>i</sub>)</strong>: CDF tại giá trị đang xét (đã tính cả x<sub>i</sub>).</li>
<li><strong>F(x<sub>i−1</sub>)</strong>: CDF tại giá trị liền trước — chỉ gồm các giá trị bé hơn x<sub>i</sub>.</li>
<li><strong>Hiệu</strong>: phần "đất" nằm đúng tại x<sub>i</sub>.</li>
<li><strong>Điều kiện</strong>: trừ với giá trị liền trước <em>trong danh sách</em>, không trừ F(x − 1) máy móc nếu X nhận 0, 2, 5 (không liên tiếp): khi đó f(5) = F(5) − F(2).</li>
</ul>
<p><strong>Nếu… thì sao?</strong> Nếu đề cho F dạng khoảng ("F(x) = 0.4 với 2 ≤ x &lt; 3"), cách nhanh nhất là gạch chân các điểm mà F đổi giá trị: những điểm đó chính là support, và mỗi bước nhảy là f tại điểm đó. Muốn kiểm: cộng các bước nhảy phải ra 1.</p>

<h3>5. P(a &lt; X ≤ b) = F(b) − F(a), và cái bẫy &lt; so với ≤</h3>
<p>Với biến rời rạc, dấu &lt; và ≤ <strong>khác nhau</strong> vì có "đất" nằm đúng tại điểm đầu mút (khác biến liên tục ở Chương 4, nơi một điểm có xác suất 0). Công thức cốt lõi:</p>
<div class="formula"><span class="lbl">Xác suất trên một khoảng (Montgomery 3.3)</span>P(a &lt; X ≤ b) = F(b) − F(a)<br>"Đến b trừ đến a": giữ lại phần nằm sau a, tính cả b</div>
<p><strong>Trực giác — hai cột mốc trên đường chạy.</strong> F(b) là quãng đường chạy từ vạch xuất phát đến mốc b; F(a) là quãng đường đến mốc a. Hiệu của chúng là quãng giữa hai mốc: từ ngay sau a tới hết b. Vì F(a) đã tính cả điểm a rồi, nên a bị trừ ra, còn b ở lại — đó là lý do hai đầu "không đối xứng": mở ở a, đóng ở b.</p>
<p>Mọi dạng khác đều đổi về công thức trên bằng cách <em>lùi một giá trị</em> khi đầu mút cần "gồm" hoặc "không gồm". Với X nguyên (lùi một nấc là trừ 1):</p>
<table>
<thead><tr><th>Đề (tiếng Anh) → nghĩa</th><th>Biểu thức</th><th>Tính bằng F</th></tr></thead>
<tbody>
<tr><td>"at most b", "no more than b" → nhiều nhất b</td><td>P(X ≤ b)</td><td>F(b)</td></tr>
<tr><td>"fewer than b", "less than b" → ít hơn b (không gồm b)</td><td>P(X &lt; b)</td><td>F(b − 1)</td></tr>
<tr><td>"more than a", "greater than a", "exceeds a" → nhiều hơn a (không gồm a)</td><td>P(X &gt; a)</td><td>1 − F(a)</td></tr>
<tr><td>"at least a", "a or more" → ít nhất a (gồm a)</td><td>P(X ≥ a)</td><td>1 − F(a − 1)</td></tr>
<tr><td>"more than a but at most b" → trên a, tối đa b</td><td>P(a &lt; X ≤ b)</td><td>F(b) − F(a)</td></tr>
<tr><td>"between a and b inclusive" → từ a đến b, gồm cả hai</td><td>P(a ≤ X ≤ b)</td><td>F(b) − F(a − 1)</td></tr>
<tr><td>"at least a but fewer than b" → từ a, dưới b</td><td>P(a ≤ X &lt; b)</td><td>F(b − 1) − F(a − 1)</td></tr>
<tr><td>"strictly between a and b" → nằm giữa, không gồm hai đầu (b &gt; a)</td><td>P(a &lt; X &lt; b)</td><td>F(b − 1) − F(a)</td></tr>
</tbody>
</table>
<p>Nếu X <em>không</em> là các số nguyên liên tiếp, "F(a − 1)" phải đọc là "F tại giá trị đứng ngay trước a trong danh sách" (ví dụ X ∈ {0, 2, 5}: P(X ≥ 5) = 1 − F(2), không phải 1 − F(4)). Cả bảng trên được kiểm vét cạn bằng Python ở mục "Kiểm bằng Python".</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng F(a) thay F(a − 1) khi đề nói "at least a".</strong> P(X ≥ 3) = 1 − F(2), <em>không phải</em> 1 − F(3). Dùng 1 − F(3) là tính P(X &gt; 3), bỏ mất điểm X = 3. Mẹo: phép "trừ" luôn lấy F của giá trị <em>bị loại ra ngoài</em>, và giá trị bị loại là giá trị đứng ngay trước khoảng cần lấy.</p></div>
<div class="callout warn"><strong>Từ khoá báo hiệu trong đề:</strong> "at least / or more / minimum" → ≥; "at most / no more than / maximum" → ≤; "more than / exceeds / greater than" → &gt;; "fewer than / less than / below" → &lt;; "inclusive" → gồm hai đầu; "between … and …" mà không có "inclusive" thì <em>hỏi lại bằng chính ngữ cảnh</em> (trong trắc nghiệm của Montgomery, đề thường nói rõ). Trong tiếng Việt: "ít nhất" ≥, "nhiều nhất/tối đa" ≤, "nhiều hơn" &gt;, "ít hơn" &lt;.</div>
<p><strong>Góc kẻ xấu: đoán PIN.</strong> Gọi X là lần thử mà kẻ tấn công đoán trúng một PIN 4 chữ số ngẫu nhiên (đều trên 1..10000). Hệ thống khoá sau k lần sai, nên kẻ xấu thành công chỉ khi X ≤ k, xác suất F(k) = k / 10000. Với k = 3 là 0.0003. Đây là lý do "khoá sau vài lần thử" hiệu quả: nó <em>cắt đuôi</em> CDF. Nếu không có khoá, F(10000) = 1: thử đủ mọi trường hợp chắc chắn trúng. Kiểm ngay bên dưới (chương trình 11).</p>
<pre><code class="language-python"># Góc kẻ xấu / attacker's corner: đoán PIN, X = lần thử đúng, đều trên 1..N / guessing a PIN, X = attempt that succeeds, uniform on 1..N
for digits in (4, 6):
    N = 10 ** digits
    for k in (3, 5):
        F = k / N                      # F(k) = P(X &lt;= k) = k / N
        print(f"{digits}-digit PIN, {k} attempts allowed: P(X &lt;= {k}) = {F:.6f}")
N = 10 ** 4
print("without a lockout, attacker tries all:", "P(X &lt;= 10000) =", f"{N / N:.4f}")</code></pre>
<div class="out">4-digit PIN, 3 attempts allowed: P(X &lt;= 3) = 0.000300
4-digit PIN, 5 attempts allowed: P(X &lt;= 5) = 0.000500
6-digit PIN, 3 attempts allowed: P(X &lt;= 3) = 0.000003
6-digit PIN, 5 attempts allowed: P(X &lt;= 5) = 0.000005
without a lockout, attacker tries all: P(X &lt;= 10000) = 1.0000</div>

<h3>6. Cây quyết định: đề cho gì, hỏi gì, làm gì</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Đề cho</span><span class="lz-t">Công thức hay bảng f(x)</span><span class="lz-d">Cần kiểm PMF? → cộng f, so với 1. Cần xác suất "đúng bằng"? → đọc thẳng f.</span></div>
<div class="lz-step"><span class="lz-k">Đề cho</span><span class="lz-t">Bảng/đồ thị F(x)</span><span class="lz-d">Cần f(x)? → đo bước nhảy F(x) − F(x liền trước). Cần khoảng? → trừ hai F.</span></div>
<div class="lz-step"><span class="lz-k">Đề hỏi</span><span class="lz-t">"Không quá" / "ít nhất"</span><span class="lz-d">"Không quá" → F trực tiếp. "Ít nhất" → 1 − F(giá trị ngay dưới).</span></div>
<div class="lz-step"><span class="lz-k">Kiểm</span><span class="lz-t">Ba cú liếc</span><span class="lz-d">Kết quả ∈ [0, 1]? Tổng f = 1? F tăng dần và kết thúc ở 1?</span></div>
</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Thí nghiệm ngẫu nhiên</span><span class="lz-v">Gửi 2 request, tung xúc xắc, kiểm một lô hàng (bài 2.3)</span></div>
<div class="lz-layer"><span class="lz-k">Biến ngẫu nhiên X</span><span class="lz-v">Biến kết cục thành số: số request lỗi, số mặt ngửa (bài 2.8)</span></div>
<div class="lz-layer"><span class="lz-k">PMF f(x) = P(X = x)</span><span class="lz-v">Bảng "đất" tại từng điểm — tổng bằng 1 (bài này, mục 1–2)</span></div>
<div class="lz-layer"><span class="lz-k">CDF F(x) = P(X ≤ x)</span><span class="lz-v">Cộng dồn PMF, hình bậc thang (bài này, mục 3–5)</span></div>
<div class="lz-layer"><span class="lz-k">Kỳ vọng, phương sai, phân phối có tên</span><span class="lz-v">Dùng PMF để tóm tắt (bài 3.4) và để đặt tên cho các mẫu thường gặp (bài 3.5–3.8)</span></div>
</div>

<h3>7. Biểu diễn: bảng, biểu đồ cột, đường bậc thang</h3>
<p>Một PMF có ba cách trình bày tương đương: <strong>công thức</strong> (f(x) = c(x + 1)²), <strong>bảng</strong> (hai hàng: x và f(x)) và <strong>biểu đồ cột</strong> (mỗi giá trị một cột, độ cao bằng f). Tổng độ cao các cột bằng 1. CDF vẽ thành <strong>đường bậc thang</strong>: bậc thang đi lên, bước nhảy tại mỗi giá trị, tận cùng ở độ cao 1. Python (chương trình 05 dưới đây) vẽ cả hai bằng ký tự # — chạy là thấy PMF "mọc cột", CDF "leo thang".</p>

<h3>✍ Ví dụ tính tay</h3>
<p><strong>Ví dụ 1 (cơ bản) — tìm hằng số c.</strong> <em>Đề:</em> "Let f(x) = c(x + 1)² for x = 0, 1, 2, 3 be the probability mass function of X. Determine the value of c and P(X ≥ 2)." (Cho f(x) = c(x + 1)², x = 0, 1, 2, 3 là PMF của X. Tìm c và P(X ≥ 2).) <em>Nhận diện:</em> "probability mass function" + "determine the value of c" → dùng Σ f = 1. "≥ 2" → "ít nhất 2".</p>
<div class="formula"><span class="lbl">Chọn công thức</span>Σ f(x) = 1 và P(X ≥ 2) = f(2) + f(3)</div>
<ol>
<li>Điều kiện (1): (x + 1)² &gt; 0 nên c phải dương (c &gt; 0).</li>
<li>Cộng: c·(1² + 2² + 3² + 4²) = c·(1 + 4 + 9 + 16) = 30c.</li>
<li>Đặt 30c = 1 ⇒ c = 1/30 ≈ 0.0333.</li>
<li>f(0) = 1/30, f(1) = 4/30 = 2/15, f(2) = 9/30 = 3/10, f(3) = 16/30 = 8/15; cộng lại bằng 1 (đúng).</li>
<li>P(X ≥ 2) = f(2) + f(3) = 9/30 + 16/30 = 25/30 = 5/6.</li>
</ol>
<p><strong>c = 1/30 ≈ 0.0333; P(X ≥ 2) = 5/6 ≈ 0.8333.</strong> Kết luận: giá trị 3 là khả dĩ nhất (chiếm hơn một nửa "đất"), và có khoảng 83% khả năng X ≥ 2.</p>
<pre><code class="language-python">from fractions import Fraction

# Ví dụ 1 / Example 1: f(x) = c(x + 1)^2 với x = 0, 1, 2, 3 / for x = 0, 1, 2, 3
xs = [0, 1, 2, 3]
w = [(x + 1) ** 2 for x in xs]            # phần không có c / the part without c
total = sum(w)
print("weights (x+1)^2 =", w, " total =", total)
c = Fraction(1, total)                    # Σ f = 1  =&gt;  c = 1 / total
print("c = 1/" + str(total), "=", round(float(c), 4))
f = {x: c * wi for x, wi in zip(xs, w)}
for x in xs:
    print(f"f({x}) = {f[x]} = {float(f[x]):.4f}")
print("Sum f =", sum(f.values()))
p_ge2 = f[2] + f[3]
print("P(X &gt;= 2) =", p_ge2, "=", round(float(p_ge2), 4))

# Hàm kiểm "có là PMF không" / a checker: is this a PMF?
def is_pmf(table):
    nonneg = all(v &gt;= 0 for v in table.values())
    s = sum(table.values())
    return nonneg, s, nonneg and s == 1

print("--- is it a PMF? ---")
cand = {
    "(2x+1)/25, x=0..4": {x: Fraction(2 * x + 1, 25) for x in range(5)},
    "(x-1)/4, x=0..3": {x: Fraction(x - 1, 4) for x in range(4)},
    "x/4, x=0..3": {x: Fraction(x, 4) for x in range(4)},
}
for name, t in cand.items():
    nn, s, ok = is_pmf(t)
    print(f"{name}: all f&gt;=0? {nn}; sum = {s}; PMF? {ok}")</code></pre>
<div class="out">weights (x+1)^2 = [1, 4, 9, 16]  total = 30
c = 1/30 = 0.0333
f(0) = 1/30 = 0.0333
f(1) = 2/15 = 0.1333
f(2) = 3/10 = 0.3000
f(3) = 8/15 = 0.5333
Sum f = 1
P(X &gt;= 2) = 5/6 = 0.8333
--- is it a PMF? ---
(2x+1)/25, x=0..4: all f&gt;=0? True; sum = 1; PMF? True
(x-1)/4, x=0..3: all f&gt;=0? False; sum = 1/2; PMF? False
x/4, x=0..3: all f&gt;=0? True; sum = 3/2; PMF? False</div>
<p>Phần cuối chương trình kiểm bằng máy ba hàm: (2x + 1)/25 trên 0..4 là PMF; (x − 1)/4 trên 0..3 vi phạm điều kiện (1) vì có số âm; x/4 trên 0..3 vi phạm điều kiện (2) vì tổng 3/2.</p>

<p><strong>Ví dụ 2 (trung bình) — dựng CDF, đọc khoảng, đọc ngược.</strong> <em>Đề:</em> số lần retry X của một job chạy nền có PMF: f(0) = 0.35, f(1) = 0.30, f(2) = 0.20, f(3) = 0.10, f(4) = 0.05. Lập CDF. Tính P(1 &lt; X ≤ 3), P(X &lt; 3), P(X ≥ 2), F(2.7) và dùng bước nhảy kiểm lại f. <em>Nhận diện:</em> "cumulative distribution function" → cộng dồn; "&lt; 3" → ít hơn 3 (không gồm 3); "≥ 2" → ít nhất 2.</p>
<ol>
<li>Cộng dồn: F(0) = 0.35; F(1) = 0.35 + 0.30 = 0.65; F(2) = 0.65 + 0.20 = 0.85; F(3) = 0.85 + 0.10 = 0.95; F(4) = 0.95 + 0.05 = 1.00.</li>
<li>Dạng khoảng: F(x) = 0 với x &lt; 0; 0.35 với 0 ≤ x &lt; 1; 0.65 với 1 ≤ x &lt; 2; 0.85 với 2 ≤ x &lt; 3; 0.95 với 3 ≤ x &lt; 4; 1 với x ≥ 4.</li>
<li>P(1 &lt; X ≤ 3) = F(3) − F(1) = 0.95 − 0.65 = <strong>0.30</strong> (kiểm: f(2) + f(3) = 0.20 + 0.10).</li>
<li>P(X &lt; 3) = P(X ≤ 2) = F(2) = <strong>0.85</strong> (không gồm 3).</li>
<li>P(X ≥ 2) = 1 − P(X ≤ 1) = 1 − F(1) = 1 − 0.65 = <strong>0.35</strong>.</li>
<li>F(2.7): giữa 2 và 3 không có giá trị nào nên F(2.7) = F(2) = <strong>0.85</strong>.</li>
<li>Đọc ngược: f(3) = F(3) − F(2) = 0.95 − 0.85 = <strong>0.10</strong>.</li>
</ol>
<p>Kết luận: có 85% khả năng job retry ít hơn 3 lần, và chỉ 35% khả năng phải retry từ 2 lần trở lên.</p>
<pre><code class="language-python"># Ví dụ 2 / Example 2: số lần job phải retry / number of retries of a job
f = {0: 0.35, 1: 0.30, 2: 0.20, 3: 0.10, 4: 0.05}

def F(x):
    # F(x) = P(X &lt;= x): cộng f(xi) với mọi xi &lt;= x, x là số thực bất kỳ / x is any real number
    return round(sum(p for xi, p in f.items() if xi &lt;= x), 10)

print("x      F(x)")
for x in [-1, 0, 0.5, 1, 2, 2.7, 3, 4, 10]:
    print(f"{x:&lt;6} {F(x):.2f}")

print("--- PMF back from the jumps of F: f(x) = F(x) - F(x-1) ---")
for x in range(5):
    jump = F(x) - F(x - 1)
    print(f"f({x}) = F({x}) - F({x-1}) = {F(x):.2f} - {F(x-1):.2f} = {jump:.2f}")

print("--- interval probabilities ---")
print("P(1 &lt; X &lt;= 3) = F(3) - F(1) =", f"{F(3) - F(1):.2f}")
print("P(X &lt; 3)      = F(2)        =", f"{F(2):.2f}")
print("P(X &gt;= 2)     = 1 - F(1)    =", f"{1 - F(1):.2f}")
print("P(X = 3)      = F(3) - F(2) =", f"{F(3) - F(2):.2f}")
print("F(2.7) = F(2) =", f"{F(2.7):.2f}", "(no value between 2 and 3, so F stays flat)")
print("check by direct sum: f(2) + f(3) =", f"{f[2] + f[3]:.2f}")</code></pre>
<div class="out">x      F(x)
-1     0.00
0      0.35
0.5    0.35
1      0.65
2      0.85
2.7    0.85
3      0.95
4      1.00
10     1.00
--- PMF back from the jumps of F: f(x) = F(x) - F(x-1) ---
f(0) = F(0) - F(-1) = 0.35 - 0.00 = 0.35
f(1) = F(1) - F(0) = 0.65 - 0.35 = 0.30
f(2) = F(2) - F(1) = 0.85 - 0.65 = 0.20
f(3) = F(3) - F(2) = 0.95 - 0.85 = 0.10
f(4) = F(4) - F(3) = 1.00 - 0.95 = 0.05
--- interval probabilities ---
P(1 &lt; X &lt;= 3) = F(3) - F(1) = 0.30
P(X &lt; 3)      = F(2)        = 0.85
P(X &gt;= 2)     = 1 - F(1)    = 0.35
P(X = 3)      = F(3) - F(2) = 0.10
F(2.7) = F(2) = 0.85 (no value between 2 and 3, so F stays flat)
check by direct sum: f(2) + f(3) = 0.30</div>

<p><strong>Ví dụ 3 (khó, ngang đề FE) — PMF vô hạn, tìm F bằng công thức.</strong> <em>Đề:</em> "Let f(x) = (2/3)(1/3)<sup>x</sup>, x = 0, 1, 2, … be the PMF of X. Let F(x) be its cumulative distribution function. Find F(2), P(X ≥ 3) and P(1 &lt; X ≤ 4)." (Với f(x) = (2/3)(1/3)<sup>x</sup>, x = 0, 1, 2, …: tìm F(2), P(X ≥ 3), P(1 &lt; X ≤ 4).) Bối cảnh: X là số request bị timeout trước khi có request thành công đầu tiên, mỗi lần thử thành công với xác suất 2/3 (số giả định). <em>Nhận diện:</em> x chạy vô hạn ⇒ dùng tổng cấp số nhân; "CUMULATIVE" in hoa trong đề ⇒ phải cộng dồn.</p>
<ol>
<li>Kiểm PMF: a = 2/3, r = 1/3, |r| &lt; 1 ⇒ Σ f = a/(1 − r) = (2/3)/(2/3) = 1 (đúng, f &gt; 0).</li>
<li>Tổng riêng: F(n) = Σ<sub>x=0..n</sub> a·r<sup>x</sup> = a·(1 − r<sup>n+1</sup>)/(1 − r) = 1 − (1/3)<sup>n+1</sup> (vì a/(1 − r) = 1).</li>
<li>F(2) = 1 − (1/3)³ = 1 − 1/27 = 26/27 ≈ <strong>0.9630</strong>.</li>
<li>P(X ≥ 3) = 1 − F(2) = 1/27 ≈ <strong>0.0370</strong>.</li>
<li>P(1 &lt; X ≤ 4) = F(4) − F(1) = [1 − (1/3)⁵] − [1 − (1/3)²] = 1/9 − 1/243 = 27/243 − 1/243 = 26/243 ≈ <strong>0.1070</strong>.</li>
<li>Kiểm trực tiếp: f(2) + f(3) + f(4) = 26/243 (chương trình bên dưới).</li>
</ol>
<p>Kết luận: hầu như chắc chắn (96.30%) có tối đa 2 lần timeout; có chưa đến 4% khả năng từ 3 lần trở lên. Công thức F(n) = 1 − r<sup>n+1</sup> chỉ đúng khi x bắt đầu từ 0.</p>
<pre><code class="language-python">from fractions import Fraction

# Ví dụ 3 / Example 3: f(x) = (2/3)(1/3)^x, x = 0, 1, 2, ... (vô hạn / infinite support)
a = Fraction(2, 3)
r = Fraction(1, 3)

def f(x):
    return a * r ** x

# Σ f = a / (1 - r)  (tổng cấp số nhân lùi vô hạn / infinite geometric series, |r| &lt; 1)
print("a/(1-r) =", a / (1 - r))
s = 0.0
for x in range(60):
    s += float(f(x))
print("partial sum of 60 terms =", round(s, 10))

def F(n):
    # F(n) = 1 - (1/3)^(n+1)  (tổng riêng / partial sum)
    return 1 - r ** (n + 1)

print("--- F(n) formula vs direct sum ---")
for n in range(5):
    direct = sum(f(k) for k in range(n + 1))
    print(f"n={n}: direct = {direct}, formula = {F(n)}, equal? {direct == F(n)}")

print("F(2) =", F(2), "=", f"{float(F(2)):.4f}")
print("P(X &gt;= 3) = 1 - F(2) =", 1 - F(2), "=", f"{float(1 - F(2)):.4f}")
p = F(4) - F(1)
print("P(1 &lt; X &lt;= 4) = F(4) - F(1) =", p, "=", f"{float(p):.4f}")
print("check: f(2)+f(3)+f(4) =", f(2) + f(3) + f(4))</code></pre>
<div class="out">a/(1-r) = 1
partial sum of 60 terms = 1.0
--- F(n) formula vs direct sum ---
n=0: direct = 2/3, formula = 2/3, equal? True
n=1: direct = 8/9, formula = 8/9, equal? True
n=2: direct = 26/27, formula = 26/27, equal? True
n=3: direct = 80/81, formula = 80/81, equal? True
n=4: direct = 242/243, formula = 242/243, equal? True
F(2) = 26/27 = 0.9630
P(X &gt;= 3) = 1 - F(2) = 1/27 = 0.0370
P(1 &lt; X &lt;= 4) = F(4) - F(1) = 26/243 = 0.1070
check: f(2)+f(3)+f(4) = 26/243</div>

<p><strong>Ví dụ 4 (tổng hợp) — từ tình huống chữ đến PMF và CDF.</strong> <em>Đề:</em> "Two independent requests are sent. Each fails with probability 0.1. Let X be the number of failed requests. Find the PMF and CDF of X, and the probability that at least one request fails." (Gửi hai request độc lập, mỗi cái lỗi với xác suất 0.1. X là số request lỗi. Tìm PMF, CDF và xác suất có ít nhất một request lỗi.) <em>Nhận diện:</em> "independent" → nhân xác suất (bài 2.6); "at least one" → dùng phần bù.</p>
<ol>
<li>Miền: X ∈ {0, 1, 2}.</li>
<li>f(0) = 0.9 × 0.9 = 0.81 (cả hai thành công).</li>
<li>f(1) = 2 × 0.1 × 0.9 = 0.18 (có 2 cách: cái đầu lỗi hoặc cái sau lỗi).</li>
<li>f(2) = 0.1 × 0.1 = 0.01. Tổng 0.81 + 0.18 + 0.01 = 1 (đúng).</li>
<li>CDF: F(0) = 0.81; F(1) = 0.99; F(2) = 1.</li>
<li>P(X ≥ 1) = 1 − P(X = 0) = 1 − F(0) = 1 − 0.81 = <strong>0.19</strong> (kiểm: f(1) + f(2) = 0.19).</li>
</ol>
<p>Kết luận: cứ khoảng 19 trên 100 lần gửi cặp request thì ít nhất một cái lỗi, dù mỗi cái chỉ lỗi 10%. Mẹo "ít nhất một = 1 − không cái nào" ở bài 2.4.</p>
<pre><code class="language-python">from itertools import product
from fractions import Fraction

# Ví dụ 4 / Example 4: gửi 2 request độc lập, mỗi cái lỗi với xác suất 0.1
# send 2 independent requests, each fails with probability 0.1. X = số request lỗi / number of failed requests
p_fail = Fraction(1, 10)
pmf = {}
for outcome in product("FO", repeat=2):          # F = fail, O = ok
    prob = Fraction(1)
    for o in outcome:
        prob *= p_fail if o == "F" else 1 - p_fail
    x = outcome.count("F")
    pmf[x] = pmf.get(x, 0) + prob

print("x  f(x)")
for x in sorted(pmf):
    print(x, " ", float(pmf[x]))
print("sum f =", sum(pmf.values()))

print("x  F(x)")
run = Fraction(0)
cdf = {}
for x in sorted(pmf):
    run += pmf[x]
    cdf[x] = run
    print(x, " ", float(run))

print("P(X &gt;= 1) = 1 - F(0) =", float(1 - cdf[0]))
print("check: f(1) + f(2) =", float(pmf[1] + pmf[2]))</code></pre>
<div class="out">x  f(x)
0   0.81
1   0.18
2   0.01
sum f = 1
x  F(x)
0   0.81
1   0.99
2   1.0
P(X &gt;= 1) = 1 - F(0) = 0.19
check: f(1) + f(2) = 0.19</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Lưu từng đoạn thành tệp (ví dụ <code>05-bieu-do-chu.py</code>) rồi chạy <code>python3 05-bieu-do-chu.py</code> (Mac) hoặc <code>py 05-bieu-do-chu.py</code> (Windows). Chỉ dùng thư viện chuẩn.</p>
<p><strong>Chương trình 05 — vẽ bảng PMF và CDF bằng chữ.</strong> Mỗi dấu # là một lượng xác suất cố định; PMF là các cột, CDF là bậc thang mà mỗi bước nhảy đúng bằng f.</p>
<pre><code class="language-python"># Vẽ PMF và CDF bằng ký tự / draw the PMF and the CDF with text characters
f = {0: 0.35, 1: 0.30, 2: 0.20, 3: 0.10, 4: 0.05}

print("PMF f(x)  (one # = 0.025)")
for x, p in f.items():
    print(f"x={x} | {'#' * round(p / 0.025):&lt;14} {p:.2f}")

print("")
print("CDF F(x)  (one # = 0.05)  - staircase: only goes up")
run = 0.0
for x, p in f.items():
    run += p
    print(f"x={x} | {'#' * round(run / 0.05):&lt;20} {run:.2f}   (jump +{p:.2f})")

print("")
print("CDF as a step line, rows = levels of F, column = x")
levels = [1.00, 0.95, 0.85, 0.65, 0.35]
cum = {}
run = 0.0
for x, p in f.items():
    run += p
    cum[x] = round(run, 2)
for lv in levels:
    row = ""
    for x in range(0, 5):
        row += "  ====" if cum[x] &gt;= lv else "      "
    print(f"{lv:.2f} |{row}")
print("     +" + "".join(f"  x={x} " for x in range(5)))</code></pre>
<div class="out">PMF f(x)  (one # = 0.025)
x=0 | ############## 0.35
x=1 | ############   0.30
x=2 | ########       0.20
x=3 | ####           0.10
x=4 | ##             0.05

CDF F(x)  (one # = 0.05)  - staircase: only goes up
x=0 | #######              0.35   (jump +0.35)
x=1 | #############        0.65   (jump +0.30)
x=2 | #################    0.85   (jump +0.20)
x=3 | ###################  0.95   (jump +0.10)
x=4 | #################### 1.00   (jump +0.05)

CDF as a step line, rows = levels of F, column = x
1.00 |                          ====
0.95 |                    ====  ====
0.85 |              ====  ====  ====
0.65 |        ====  ====  ====  ====
0.35 |  ====  ====  ====  ====  ====
     +  x=0   x=1   x=2   x=3   x=4 </div>
<p>Nhìn dòng cuối: cột "jump" của CDF chép lại đúng PMF — đó là mục 4. Bảng đồ thị dưới cùng cho thấy các "bậc": ở x = 2 đường ngang chạm mức 0.85 và giữ nguyên tới x = 3.</p>
<p><strong>Chương trình 06 — mô phỏng: CDF thực nghiệm tiến về CDF thật.</strong> Ta lấy mẫu ngẫu nhiên theo PMF của ví dụ 2 (với <code>random.seed(291)</code> để kết quả lặp lại), đếm tỉ lệ mẫu ≤ x (CDF thực nghiệm) rồi so với F(x) lý thuyết. Mẫu càng lớn, hai số càng sát nhau — đó là luật số lớn nhìn qua CDF.</p>
<pre><code class="language-python">import random

# Mô phỏng: CDF thực nghiệm tiến về CDF thật / simulation: the empirical CDF approaches the true CDF
random.seed(291)
values = [0, 1, 2, 3, 4]
probs = [0.35, 0.30, 0.20, 0.10, 0.05]

def true_F(x):
    return sum(p for v, p in zip(values, probs) if v &lt;= x)

for n in [20, 200, 20000]:
    sample = random.choices(values, weights=probs, k=n)
    print(f"n = {n}")
    worst = 0.0
    for x in values:
        emp = sum(1 for s in sample if s &lt;= x) / n    # F thực nghiệm = tỉ lệ mẫu &lt;= x / fraction of sample &lt;= x
        gap = abs(emp - true_F(x))
        worst = max(worst, gap)
        print(f"  x={x}: empirical F = {emp:.4f}, true F = {true_F(x):.4f}")
    print(f"  largest gap = {worst:.4f}")</code></pre>
<div class="out">n = 20
  x=0: empirical F = 0.2000, true F = 0.3500
  x=1: empirical F = 0.3500, true F = 0.6500
  x=2: empirical F = 0.7000, true F = 0.8500
  x=3: empirical F = 0.9000, true F = 0.9500
  x=4: empirical F = 1.0000, true F = 1.0000
  largest gap = 0.3000
n = 200
  x=0: empirical F = 0.3900, true F = 0.3500
  x=1: empirical F = 0.6550, true F = 0.6500
  x=2: empirical F = 0.8650, true F = 0.8500
  x=3: empirical F = 0.9350, true F = 0.9500
  x=4: empirical F = 1.0000, true F = 1.0000
  largest gap = 0.0400
n = 20000
  x=0: empirical F = 0.3442, true F = 0.3500
  x=1: empirical F = 0.6452, true F = 0.6500
  x=2: empirical F = 0.8456, true F = 0.8500
  x=3: empirical F = 0.9486, true F = 0.9500
  x=4: empirical F = 1.0000, true F = 1.0000
  largest gap = 0.0058</div>
<p><strong>Chương trình 07 — vét cạn các công thức &lt; và ≤.</strong> Với mọi cặp a &lt; b trên 0..4, ta so mỗi công thức F với phép cộng trực tiếp các f; tất cả khớp. Phần cuối in bốn khoảng khác nhau chỉ bằng dấu đầu mút: 0.30, 0.60, 0.20, 0.50 — thay một dấu &lt; thành ≤ là đổi cả đáp số.</p>
<pre><code class="language-python"># Vét cạn: kiểm 7 công thức "bẫy &lt; và &lt;=" với X nguyên 0..4 / exhaustive check of the &lt; vs &lt;= formulas
f = {0: 0.35, 1: 0.30, 2: 0.20, 3: 0.10, 4: 0.05}

def F(x):
    return sum(p for v, p in f.items() if v &lt;= x)

def direct(cond):
    return sum(p for v, p in f.items() if cond(v))

ok = True
rules = 0
pairs = 0
for a in range(0, 5):
    for b in range(a + 1, 5):          # b &gt; a: hai đầu khác nhau / the two ends differ
        pairs += 1
        checks = [
            ("P(X &lt;= b)      = F(b)",          direct(lambda v: v &lt;= b),          F(b)),
            ("P(X &lt; b)       = F(b-1)",        direct(lambda v: v &lt; b),           F(b - 1)),
            ("P(X &gt; a)       = 1 - F(a)",      direct(lambda v: v &gt; a),           1 - F(a)),
            ("P(X &gt;= a)      = 1 - F(a-1)",    direct(lambda v: v &gt;= a),          1 - F(a - 1)),
            ("P(a &lt; X &lt;= b)  = F(b) - F(a)",   direct(lambda v: a &lt; v &lt;= b),      F(b) - F(a)),
            ("P(a &lt;= X &lt;= b) = F(b) - F(a-1)", direct(lambda v: a &lt;= v &lt;= b),     F(b) - F(a - 1)),
            ("P(a &lt; X &lt; b)   = F(b-1) - F(a)", direct(lambda v: a &lt; v &lt; b),       F(b - 1) - F(a)),
            ("P(a &lt;= X &lt; b) = F(b-1) - F(a-1)", direct(lambda v: a &lt;= v &lt; b),    F(b - 1) - F(a - 1)),
        ]
        for name, d, formula in checks:
            rules += 1
            if abs(d - formula) &gt; 1e-12:
                ok = False
                print("MISMATCH", name, a, b)
print("pairs (a, b) tested:", pairs, "; formula checks:", rules)
print("all formulas agree with direct sums:", ok)

# Ví dụ cụ thể a = 1, b = 3 / a concrete case a = 1, b = 3
a, b = 1, 3
print("--- a = 1, b = 3 ---")
print("P(1 &lt; X &lt;= 3)  =", f"{F(3) - F(1):.2f}")
print("P(1 &lt;= X &lt;= 3) =", f"{F(3) - F(0):.2f}")
print("P(1 &lt; X &lt; 3)   =", f"{F(2) - F(1):.2f}")
print("P(1 &lt;= X &lt; 3)  =", f"{F(2) - F(0):.2f}")</code></pre>
<div class="out">pairs (a, b) tested: 10 ; formula checks: 80
all formulas agree with direct sums: True
--- a = 1, b = 3 ---
P(1 &lt; X &lt;= 3)  = 0.30
P(1 &lt;= X &lt;= 3) = 0.60
P(1 &lt; X &lt; 3)   = 0.20
P(1 &lt;= X &lt; 3)  = 0.50</div>

<h3>🎯 Đề thi hay hỏi</h3>
<p><strong>(a) Các dạng câu trong PT/FE</strong> (rút từ đề thật, nói định tính): (1) cho công thức f(x) có hằng số c, hỏi c hoặc hỏi một xác suất sau khi tìm c; (2) cho f(x) và hỏi "mệnh đề nào đúng" về P(X = 4), P(2 ≤ X &lt; 4)… (nhiều mệnh đề (i), (ii), (iii)); (3) cho CDF dạng từng khoảng (hay kèm hình bậc thang) và hỏi f tại một điểm hoặc xác suất trên khoảng như P(1 &lt; X ≤ 3); (4) PMF vô hạn kiểu (4/5)(1/5)<sup>x</sup> và hỏi F tại một điểm; (5) bài chữ cho bảng xác suất của các kết cục và hỏi PMF của X (phương án nhiễu là <em>hoán đổi</em> xác suất giữa các giá trị). Phương án nhiễu thường là: dùng F thay f, quên một giá trị đầu mút, lấy phần bù của một phía.</p>
<p><strong>(b) Câu trắc nghiệm kiểu đề thật</strong> (số khác đề thật; đáp số kiểm ở <code>08-de.py</code>):</p>
<p><strong>Câu 1.</strong> The function f(x) = c(5 − x), x = 1, 2, 3, 4, is the PMF of X. Find P(X ≤ 2). (A) 0.1  (B) 0.3  (C) 0.7  (D) 0.4</p>
<p><em>Đáp án: C.</em> Σ = c(4 + 3 + 2 + 1) = 10c = 1 ⇒ c = 0.1. P(X ≤ 2) = f(1) + f(2) = 0.1·(4 + 3) = <strong>0.7</strong>. <em>Nhiễu:</em> (A) chỉ là c — quên tính xác suất; (B) 0.3 là P(X &gt; 2), phần bù; (D) 0.4 là f(1), quên cộng f(2).</p>
<p><strong>Câu 2.</strong> The CDF of X is F(x) = 0 for x &lt; 1; 0.15 for 1 ≤ x &lt; 2; 0.40 for 2 ≤ x &lt; 3; 0.70 for 3 ≤ x &lt; 4; 1 for x ≥ 4. Find the probability mass function of X at 3, f(3). (A) 0.70  (B) 0.30  (C) 0.40  (D) 0.25</p>
<p><em>Đáp án: B.</em> f(3) = F(3) − F(2) = 0.70 − 0.40 = <strong>0.30</strong>. <em>Nhiễu:</em> (A) 0.70 là F(3) — đọc CDF thành PMF; (C) 0.40 là F(2), lấy sai bậc; (D) 0.25 = F(2) − F(1) là f(2), nhầm điểm.</p>
<p><strong>Câu 3.</strong> With the same CDF as Question 2, find P(2 ≤ X &lt; 4). (A) 0.55  (B) 0.60  (C) 0.30  (D) 0.85</p>
<p><em>Đáp án: A.</em> "2 ≤ X &lt; 4" gồm X = 2 và 3. P = F(3) − F(1) = 0.70 − 0.15 = <strong>0.55</strong> (kiểm: f(2) + f(3) = 0.25 + 0.30). <em>Nhiễu:</em> (B) 0.60 = F(4) − F(2) là P(2 &lt; X ≤ 4), dịch khoảng sang phải một nấc; (C) 0.30 = F(3) − F(2) là f(3), bỏ mất X = 2; (D) 0.85 = F(4) − F(1) là P(1 &lt; X ≤ 4).</p>
<p><strong>Câu 4.</strong> Let f(x) = (3/4)(1/4)<sup>x</sup>, x = 0, 1, 2, … be a PMF. Find F(2), where F is the cumulative distribution function. (A) 0.0469  (B) 0.9375  (C) 0.9844  (D) 0.0156</p>
<p><em>Đáp án: C.</em> Với a = 3/4, r = 1/4: F(n) = 1 − (1/4)<sup>n+1</sup> ⇒ F(2) = 1 − 1/64 = 63/64 ≈ <strong>0.9844</strong>. <em>Nhiễu:</em> (A) 0.0469 = f(2), nhầm PMF với CDF; (B) 0.9375 = F(1), cộng thiếu số hạng x = 2 (đếm "2 số hạng" thay vì x = 0, 1, 2); (D) 0.0156 = P(X ≥ 3) = 1 − F(2), lấy phần bù.</p>
<p><strong>Câu 5.</strong> X has f(0) = 0.1, f(1) = 0.3, f(2) = 0.4, f(3) = 0.2. Which value equals P(X ≥ 2) ("at least 2")? (A) 0.6  (B) 0.2  (C) 0.4  (D) 0.9</p>
<p><em>Đáp án: A.</em> P(X ≥ 2) = 1 − F(1) = 1 − 0.4 = <strong>0.6</strong> (= 0.4 + 0.2). <em>Nhiễu:</em> (B) 0.2 = 1 − F(2) = P(X &gt; 2), loại luôn điểm 2; (C) 0.4 = F(1), lấy phía "không quá"; (D) 0.9 = 1 − f(0), nhầm với "khác 0".</p>
<p><strong>Câu 6.</strong> After a review, a student project is rated excellent, good or poor with probabilities 0.2, 0.5 and 0.3, and the bonus is 8, 3 and 0 (million VND) respectively. Let X be the bonus. What is the PMF of X? (A) f(8) = 0.3, f(3) = 0.5, f(0) = 0.2  (B) f(8) = 0.2, f(3) = 0.5, f(0) = 0.3  (C) f(8) = 0.5, f(3) = 0.2, f(0) = 0.3  (D) f(8) = 0.2, f(3) = 0.3, f(0) = 0.5</p>
<p><em>Đáp án: B.</em> Excellent ↔ 8 với 0.2; good ↔ 3 với 0.5; poor ↔ 0 với 0.3. <strong>f(8) = 0.2, f(3) = 0.5, f(0) = 0.3</strong>; tổng 1. <em>Nhiễu:</em> các phương án còn lại có tổng đúng 1 nhưng ghép sai thứ tự — chỉ đọc kỹ ghép cặp "giá trị ↔ xác suất" mới bắt được; kiểm tổng không giúp ở câu này.</p>
<p><strong>(c) Mẹo làm nhanh và tự kiểm.</strong> (1) "ít nhất" → nghĩ ngay tới phần bù: 1 − F(giá trị dưới). (2) Mọi đáp số xác suất phải ∈ [0, 1]; P(a &lt; X ≤ b) phải ≤ 1 và không bao giờ âm (nếu ra âm là bạn đã trừ ngược F(a) − F(b)). (3) Tổng f phải bằng 1 và F phải tăng dần, kết thúc ở 1 — cộng thử nhanh. (4) Khi đề cho cả bảng, đáp án nhanh nhất thường là cộng 2–3 số, đừng lập công thức dài. (5) Đề tiếng Anh dài: gạch chân từ khoá ("at least", "fewer than", "inclusive") trước khi tính.</p>
<p><strong>(d) Bẫy hay sai:</strong> nhầm F với f; dùng F(a) thay F(a − 1) khi có "≥"; quên chỉ có <em>các giá trị trong support</em> mới được cộng; áp công thức F(n) = 1 − r<sup>n+1</sup> khi x không bắt đầu từ 0; nhầm hằng số c (phải dương và làm tổng bằng 1).</p>
<pre><code class="language-python">from fractions import Fraction

# Câu 1 / Q1: f(x) = c(5 - x), x = 1..4, tìm P(X &lt;= 2) / find P(X &lt;= 2)
w = {x: 5 - x for x in range(1, 5)}
c = Fraction(1, sum(w.values()))
p = sum(c * w[x] for x in (1, 2))
print("Q1: c =", float(c), "; P(X &lt;= 2) =", f"{float(p):.4f}", "; distractors: P(X &gt; 2) =", f"{float(1 - p):.4f}", "; f(1) =", f"{float(c * w[1]):.4f}")

# Câu 2-3 / Q2-Q3: CDF bậc thang / step CDF
Fv = {1: 0.15, 2: 0.40, 3: 0.70, 4: 1.00}
def F(x):
    best = 0.0
    for k in sorted(Fv):
        if k &lt;= x:
            best = Fv[k]
    return best
print("Q2: f(3) = F(3) - F(2) =", f"{F(3) - F(2):.4f}")
print("Q3: P(2 &lt;= X &lt; 4) = F(3) - F(1) =", f"{F(3) - F(1):.4f}", "; F(4) - F(2) =", f"{F(4) - F(2):.4f}", "; F(4) - F(1) =", f"{F(4) - F(1):.4f}", "; F(3) - F(2) =", f"{F(3) - F(2):.4f}")

# Câu 4 / Q4: f(x) = (3/4)(1/4)^x, x = 0,1,2,... tìm F(2) / find F(2)
a, r = Fraction(3, 4), Fraction(1, 4)
F2 = sum(a * r ** k for k in range(3))
print("Q4: sum check =", a / (1 - r), "; F(2) =", F2, "=", f"{float(F2):.4f}", "; F(1) =", f"{float(sum(a * r ** k for k in range(2))):.4f}", "; f(2) =", f"{float(a * r ** 2):.4f}", "; P(X &gt;= 3) =", f"{float(1 - F2):.4f}")

# Câu 5 / Q5: P(X &gt;= 2) với f = 0.1, 0.3, 0.4, 0.2 trên 0..3 / with f = 0.1, 0.3, 0.4, 0.2 on 0..3
f5 = {0: 0.1, 1: 0.3, 2: 0.4, 3: 0.2}
F5 = lambda x: sum(p for v, p in f5.items() if v &lt;= x)
print("Q5: P(X &gt;= 2) = 1 - F(1) =", f"{1 - F5(1):.4f}", "; 1 - F(2) =", f"{1 - F5(2):.4f}", "; F(1) =", f"{F5(1):.4f}", "; 1 - f(0) =", f"{1 - f5[0]:.4f}", "; sum =", f"{sum(f5.values()):.4f}")

# Câu 6 / Q6: thưởng 8, 3, 0 triệu với xác suất 0.2, 0.5, 0.3 / bonus 8, 3, 0 with probabilities 0.2, 0.5, 0.3
f6 = {8: 0.2, 3: 0.5, 0: 0.3}
print("Q6: f(8) =", f6[8], "; f(3) =", f6[3], "; f(0) =", f6[0], "; sum =", round(sum(f6.values()), 4))</code></pre>
<div class="out">Q1: c = 0.1 ; P(X &lt;= 2) = 0.7000 ; distractors: P(X &gt; 2) = 0.3000 ; f(1) = 0.4000
Q2: f(3) = F(3) - F(2) = 0.3000
Q3: P(2 &lt;= X &lt; 4) = F(3) - F(1) = 0.5500 ; F(4) - F(2) = 0.6000 ; F(4) - F(1) = 0.8500 ; F(3) - F(2) = 0.3000
Q4: sum check = 1 ; F(2) = 63/64 = 0.9844 ; F(1) = 0.9375 ; f(2) = 0.0469 ; P(X &gt;= 3) = 0.0156
Q5: P(X &gt;= 2) = 1 - F(1) = 0.6000 ; 1 - F(2) = 0.2000 ; F(1) = 0.4000 ; 1 - f(0) = 0.9000 ; sum = 1.0000
Q6: f(8) = 0.2 ; f(3) = 0.5 ; f(0) = 0.3 ; sum = 1.0</div>

<h3>Ở công ty làm thế nào</h3>
<p><strong>Tình huống.</strong> Ở FPT Software bạn làm dịch vụ gọi API thanh toán; mỗi lần gọi có thể phải retry. Bạn lấy log một tuần rồi đếm số lần retry mỗi giao dịch: đó là X, và bảng tần số tương đối của log chính là một PMF thực nghiệm (số liệu giả định). Mục tiêu dịch vụ (SLO — Service Level Objective, mục tiêu chất lượng) thường được phát biểu bằng CDF: "99% giao dịch xong trong tối đa 2 lần retry" nghĩa là F(2) ≥ 0.99. Trong Prometheus, các "bucket" của histogram có nhãn <code>le</code> ("less than or equal" — nhỏ hơn hoặc bằng) và là các số cộng dồn: chính là bảng CDF. Công cụ thật: Excel (<code>COUNTIF</code> rồi cộng dồn), SQL (<code>COUNT(*) ... GROUP BY x</code> cho PMF, <code>SUM(cnt) OVER (ORDER BY x)</code> cho CDF), Python (<code>collections.Counter</code>, <code>itertools.accumulate</code>). Mô phỏng thử trên cuongthai.com (số giả định): lưu số lần chấm bài retry của mỗi nộp bài, đếm theo x, chia cho tổng được f, cộng dồn được F.</p>
<div class="note-ct">Một thói quen tốt khi đọc báo cáo: nếu bảng "tỉ lệ" của bạn cộng lại không ra 100%, dữ liệu bị sót hoặc trùng dòng — đúng điều kiện (2) của PMF.</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"PMF và CDF khác nhau thế nào? Khi nào dùng cái nào?"</strong> — PMF cho xác suất tại <em>đúng</em> một giá trị, CDF cho xác suất <em>không vượt quá</em> một giá trị (cộng dồn PMF). Hỏi "bao nhiêu phần trăm yêu cầu xong trong ≤ k lần/giây" thì dùng CDF; hỏi "bao nhiêu phần trăm đúng k lần" thì dùng PMF.</li>
<li><strong>"Làm sao tìm p95 từ dữ liệu?"</strong> — p95 là giá trị nhỏ nhất x sao cho F(x) ≥ 0.95: sắp xếp, cộng dồn tần suất, dừng khi vượt 0.95. (Dạng liên tục sẽ học ở Chương 4.)</li>
<li><strong>"Vì sao CDF không bao giờ giảm?"</strong> — Vì F(x) là tổng các số không âm, thêm giá trị mới chỉ cộng thêm xác suất không âm.</li>
</ul>

<h3>★ Nâng cao / ngoài giáo trình (không thi)</h3>
<p><strong>Sinh số ngẫu nhiên theo PMF bằng CDF (phương pháp biến đổi nghịch đảo — inverse transform sampling).</strong> Máy chỉ cho số ngẫu nhiên <em>đều</em> u ∈ [0, 1). Để sinh X theo PMF cho trước: dựng F, rồi trả về giá trị đầu tiên x<sub>i</sub> mà F(x<sub>i</sub>) ≥ u. Lý do: đoạn của u rơi vào "bậc" của x<sub>i</sub> có độ dài đúng f(x<sub>i</sub>) — nên x<sub>i</sub> được chọn với xác suất f(x<sub>i</sub>). Đây chính là cách <code>random.choices</code> hoạt động về bản chất. Trong chương trình, <code>bisect_left</code> tìm vị trí đó nhanh trong mảng CDF đã sắp xếp.</p>
<pre><code class="language-python">import random
from bisect import bisect_left

# Ngoài giáo trình: sinh biến rời rạc từ số ngẫu nhiên đều bằng CDF (inverse transform)
# Beyond the syllabus: generate a discrete variable from a uniform random number via the CDF
random.seed(7)
values = [0, 1, 2, 3, 4]
probs = [0.35, 0.30, 0.20, 0.10, 0.05]
cdf = []
run = 0.0
for p in probs:
    run += p
    cdf.append(run)
cdf[-1] = 1.0                       # tránh sai số làm tròn / avoid rounding drift
print("cdf =", [round(c, 2) for c in cdf])

def draw():
    u = random.random()              # u đều trên [0, 1) / uniform on [0, 1)
    return values[bisect_left(cdf, u)]   # giá trị đầu tiên có F &gt;= u / first value with F &gt;= u

n = 100000
count = {v: 0 for v in values}
for _ in range(n):
    count[draw()] += 1
for v, p in zip(values, probs):
    print(f"x={v}: simulated {count[v] / n:.4f}, f(x) = {p:.2f}")</code></pre>
<div class="out">cdf = [0.35, 0.65, 0.85, 0.95, 1.0]
x=0: simulated 0.3517, f(x) = 0.35
x=1: simulated 0.2993, f(x) = 0.30
x=2: simulated 0.1998, f(x) = 0.20
x=3: simulated 0.0994, f(x) = 0.10
x=4: simulated 0.0499, f(x) = 0.05</div>
<p>Hai ý ngoài giáo trình khác: (1) CDF liên tục từ bên phải (F tại điểm nhảy bằng giá trị sau khi nhảy) — chính là lý do dùng ≤ ở định nghĩa; (2) với biến liên tục, CDF không có bước nhảy nên "&lt;" và "≤" cho cùng đáp số (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-4-pdf-cdf-lien-tuc">bài 4.4</a>). Muốn thấy biến ngẫu nhiên từ góc nhìn học máy: <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-8-4-bien-ngau-nhien">Toán cho ML, bài 8.4</a>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Số ticket lỗi X tìm thấy trong một sprint có PMF: f(0) = 0.10, f(1) = 0.25, f(2) = 0.30, f(3) = 0.20, f(4) = 0.15. <strong>Tính tay trên giấy</strong> trước: kiểm tổng bằng 1, lập CDF, rồi tính P(X ≤ 2), P(X &gt; 2), P(1 ≤ X ≤ 3), P(1 &lt; X &lt; 4), P(X ≥ 3).</li>
<li>Viết đoạn Python cộng dồn rồi so sánh với giấy (mã mẫu: chương trình 09).</li>
<li>Đổi từng dấu &lt;, ≤, ≥ trong đề rồi tự dự đoán đáp số mới trước khi chạy lại.</li>
<li>Tự đặt một bài từ chính dữ liệu của bạn (số lần đăng nhập sai mỗi ngày trong tuần của ứng dụng đồ án SWP391 — số giả định) và dựng bảng + biểu đồ bằng chữ.</li>
</ol>
<p><strong>Đạt khi:</strong> chương trình 09 in <code>F = {0: 0.1, 1: 0.35, 2: 0.65, 3: 0.85, 4: 1.0}</code> và các đáp số P(X ≤ 2) = 0.65, P(X &gt; 2) = 0.35, P(1 ≤ X ≤ 3) = 0.75, P(1 &lt; X &lt; 4) = 0.5, P(X ≥ 3) = 0.35 — trùng với phần tính tay của bạn.</p></div>
<pre><code class="language-python"># Thực hành: số ticket lỗi trong một sprint / practice: bugs found in a sprint
f = {0: 0.10, 1: 0.25, 2: 0.30, 3: 0.20, 4: 0.15}
print("sum f =", round(sum(f.values()), 4))
F = {}
run = 0.0
for x in sorted(f):
    run += f[x]
    F[x] = round(run, 4)
print("F =", F)
print("P(X &lt;= 2) =", F[2])
print("P(X &gt; 2)  =", round(1 - F[2], 4))
print("P(1 &lt;= X &lt;= 3) = F(3) - F(0) =", round(F[3] - F[0], 4))
print("P(1 &lt; X &lt; 4)   = F(3) - F(1) =", round(F[3] - F[1], 4))
print("P(X &gt;= 3) = 1 - F(2) =", round(1 - F[2], 4))</code></pre>
<div class="out">sum f = 1.0
F = {0: 0.1, 1: 0.35, 2: 0.65, 3: 0.85, 4: 1.0}
P(X &lt;= 2) = 0.65
P(X &gt; 2)  = 0.35
P(1 &lt;= X &lt;= 3) = F(3) - F(0) = 0.75
P(1 &lt; X &lt; 4)   = F(3) - F(1) = 0.5
P(X &gt;= 3) = 1 - F(2) = 0.35</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Probability mass function — PMF (hàm khối xác suất)</span><span class="v">f(x) = P(X = x); f ≥ 0 và tổng f = 1.</span></div>
<div class="kv"><span class="k">Cumulative distribution function — CDF (hàm phân phối tích luỹ)</span><span class="v">F(x) = P(X ≤ x); không giảm, từ 0 lên 1.</span></div>
<div class="kv"><span class="k">Step function (hàm bậc thang)</span><span class="v">dạng đồ thị CDF của biến rời rạc: ngang rồi nhảy.</span></div>
<div class="kv"><span class="k">Support (tập giá trị có xác suất dương)</span><span class="v">các x mà f(x) &gt; 0.</span></div>
<div class="kv"><span class="k">At least / at most (ít nhất / nhiều nhất)</span><span class="v">≥ và ≤; "ít nhất" thường tính qua phần bù.</span></div>
<div class="kv"><span class="k">Inclusive (gồm cả hai đầu)</span><span class="v">từ khoá báo dấu ≤ ở cả hai đầu mút.</span></div>
<div class="kv"><span class="k">Geometric series (cấp số nhân)</span><span class="v">a + ar + ar² + …; tổng vô hạn a/(1 − r) khi |r| &lt; 1.</span></div>
<div class="kv"><span class="k">Empirical CDF (CDF thực nghiệm)</span><span class="v">tỉ lệ mẫu ≤ x, tiến về F(x) khi mẫu lớn.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>PMF f(x) = P(X = x) phải thoả hai điều kiện: mọi f ≥ 0 và tổng f = 1; điều kiện thứ hai là công cụ tìm hằng số c.</li>
<li>CDF F(x) = P(X ≤ x) là tổng cộng dồn của PMF, xác định với mọi số thực x, có dạng bậc thang không giảm từ 0 lên 1.</li>
<li>Từ CDF suy PMF bằng độ cao bước nhảy: f(x<sub>i</sub>) = F(x<sub>i</sub>) − F(giá trị liền trước).</li>
<li>P(a &lt; X ≤ b) = F(b) − F(a); với biến rời rạc, &lt; và ≤ khác nhau, nên "at least a" là 1 − F(giá trị ngay dưới a), không phải 1 − F(a).</li>
<li>Không bao giờ đọc F(x) như f(x): F là cộng dồn "không quá x", f là "đúng bằng x".</li>
<li>Luôn tự kiểm: mọi xác suất ∈ [0, 1], tổng f = 1, F tăng dần và dừng ở 1; rồi kiểm lại bằng vài dòng Python.</li>
</ul>
<p>📌 Đọc thêm và luyện đề:</p>
<a class="link-card" href="/exam?course=MAS291" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAS291</span><span class="lc-sub">Luyện đề PT/FE thật; làm các câu PMF, CDF và đối chiếu với dạng trong bài này.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Probability_mass_function" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Probability mass function (Wikipedia)</span><span class="lc-sub">Định nghĩa PMF và ví dụ; đọc để quen thuật ngữ tiếng Anh của đề thi.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Cumulative_distribution_function" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Cumulative distribution function (Wikipedia)</span><span class="lc-sub">Tính chất CDF, hình bậc thang của biến rời rạc, CDF thực nghiệm.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/itertools.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">itertools — Python docs</span><span class="lc-sub">Tra <code>accumulate</code> (tổng cộng dồn) và <code>product</code> (liệt kê kết cục).</span></span>
</a>
<a class="link-card" href="/courses/math-for-ml/learn?lessonSlug=math-ml-8-4-bien-ngau-nhien" target="_blank" rel="noopener">
  <span class="lc-ico">🧮</span>
  <span class="lc-body"><span class="lc-title">Toán cho ML — Biến ngẫu nhiên, kỳ vọng và phương sai</span><span class="lc-sub">Cùng nền tảng nhưng đi theo hướng học máy (bài 8.4).</span></span>
</a>
</div>
`,
    },
    {
      title: "3.4 — Mean and variance of a discrete random variable — and why they work|||3.4 — Kỳ vọng và phương sai của biến rời rạc — và vì sao chúng đúng",
      slug: "mas291-d3-4-ky-vong-phuong-sai",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "E(X) = Σ x·f(x) là trọng tâm và trung bình dài hạn, V(X) = E(X²) − μ², E(h(X)), E(aX + b), V(aX + b) = a²V(X), ví dụ trò chơi/bảo hiểm, mô phỏng luật số lớn.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 3 · Lesson 3.4 · Montgomery section 3.4 (mean, variance) — FLM Chapter 3 (sessions 9–16)</span>
<h2>The mean is the balance point of the probability table, the variance is how far it spreads around that point — two numbers that summarise a whole distribution</h2>
<p class="lead">Lesson 3.3 gave you the whole table f(x). A table is long, but real life needs <em>one number</em> to decide: is this game profitable? does this insurance product make money? how long does the API take on average? This lesson teaches those two numbers: the <strong>expected value E(X)</strong> (the long-run average, the balance point) and the <strong>variance V(X)</strong> (how much X fluctuates around the average), plus the transformation rules E(aX + b) and V(aX + b) = a²V(X). When you finish you can compute both by hand from a distribution table, derive the shortcut V(X) = E(X²) − μ² yourself, and see in a simulation that the sample average really does approach E(X).</p>
<div class="callout ok"><strong>This part matches:</strong> Montgomery &amp; Runger section <strong>3.4</strong> (Mean and Variance of a Discrete Random Variable), <strong>FLM Chapter 3 (sessions 9–16)</strong>, CLO3. Some printings number sections one step off, so identify the section by its <em>title</em>. This lesson uses the table f(x) and the "sum equals 1" rule from <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-3-pmf-cdf">lesson 3.3</a>, and the random variable from <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-8-bien-ngau-nhien">lesson 2.8</a>. <strong>Not taught here:</strong> the named distributions (uniform, binomial, Poisson… — <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-5-deu-nhi-thuc">lesson 3.5</a> onward will <em>use</em> this lesson's formulas) and continuous variables (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-5-ky-vong-lien-tuc">lesson 4.5</a>). Notation follows Montgomery: the mean is written <strong>E(X)</strong> or <strong>μ</strong>, the variance <strong>V(X)</strong> or <strong>σ²</strong>; other books write Var(X) — the exam follows Montgomery.</div>

<h3>0. Read the notation first</h3>
<div class="kv-grid">
<div class="kv"><span class="k">E(X), μ</span><span class="v">read "the expected value of X" (also called the mean); μ is read "mu". Two ways to write the same number: the long-run average value of X.</span></div>
<div class="kv"><span class="k">V(X), σ²</span><span class="v">read "the variance of X"; σ is read "sigma", and σ² "sigma squared". It measures how much X fluctuates around μ.</span></div>
<div class="kv"><span class="k">σ</span><span class="v">the standard deviation = √V(X), the square root of the variance. It has the same unit as X.</span></div>
<div class="kv"><span class="k">Σ</span><span class="v">read "sigma" (capital): <strong>add them all up</strong>. Like a loop with <code>total += ...</code> in code.</span></div>
<div class="kv"><span class="k">h(X)</span><span class="v">a function of X, for example h(X) = X², h(X) = 2X + 3, h(X) = 500 − X. Read "h of X". It gives a new random variable.</span></div>
<div class="kv"><span class="k">E(h(X))</span><span class="v">the expected value of the new variable h(X). Read "the expected value of h of X".</span></div>
<div class="kv"><span class="k">a, b</span><span class="v">two constants (fixed numbers, not random) in the transformation aX + b. a is the multiplier, b is the amount added.</span></div>
<div class="kv"><span class="k">f(x)</span><span class="v">the PMF = P(X = x), from lesson 3.3. This lesson always works from a table of x and f(x).</span></div>
</div>

<h3>1. The expected value E(X): a weighted average, and the balance point of the table</h3>
<p>Question: roll a fair die many times — what is the <em>average</em> result? You add 1 + 2 + … + 6 and divide by 6 to get 3.5. That divides equally because all six faces are equally likely. What if the values are <em>not</em> equally likely? Then each value must count in proportion to how often it occurs: a frequent value contributes more. That is exactly the expected value.</p>
<div class="formula"><span class="lbl">Expected value of a discrete variable (Montgomery 3.4)</span>μ = E(X) = Σ x · f(x)<br>(multiply each value x by its probability f(x), then add everything up)</div>
<ul>
<li><strong>x</strong>: a value X can take (0, 1, 2, … or the list given in the problem).</li>
<li><strong>f(x)</strong>: the probability that X equals x exactly (the PMF). It is the "weight" of the value x.</li>
<li><strong>x · f(x)</strong>: the contribution of the value x to the average.</li>
<li><strong>Σ</strong>: add the contributions of <em>every</em> value x of X.</li>
<li><strong>When to use it:</strong> X is discrete and f(x) is a valid PMF (every f ≥ 0, sum of f = 1 — check it with lesson 3.3). If the sum of f is not 1, the problem is wrong or the table is incomplete; do <em>not</em> compute E on an unnormalised table.</li>
</ul>
<p><strong>Intuition 1 — the long-run average.</strong> Suppose you repeat the experiment N times (N very large). The value x appears about N · f(x) times, so the total of all results is about Σ x · N · f(x). Divide by N to get the average per trial: Σ x · f(x). So E(X) <em>is</em> the number that the actual average approaches when you repeat forever — the 🐍 section below shows this in a simulation. In 1713 Jacob Bernoulli (the book <em>Ars Conjectandi</em>) proved the first form of the <strong>law of large numbers</strong>: the more you repeat, the closer the observed average gets to the theoretical value. The "problem of points" in the 1654 Pascal–Fermat letters also leads to the idea of splitting the stakes according to what each side can <em>expect</em> to win.</p>
<p><strong>Intuition 2 — the balance point.</strong> Lay a ruler down and put on each mark x a weight f(x) (like the PMF in lesson 3.3: the total weight is 1). The spot where you put your finger so the ruler stays level is μ = E(X). Why? Balance means "the pull on the left equals the pull on the right", that is Σ (x − μ) · f(x) = 0. Expand: Σ x · f(x) − μ · Σ f(x) = μ − μ · 1 = 0, which matches the definition of μ. The program below (exactly the table of example 1) prints the pull on each side so you can see they are equal.</p>
<pre><code class="language-python"># Trọng tâm và vì sao có bình phương / balance point and why the square
f = {0: 0.1, 1: 0.4, 2: 0.3, 3: 0.2}
mu = sum(x * p for x, p in f.items())
print(f"mu = {mu:.4f}")
for x, p in f.items():
    print(f"x = {x}  " + "#" * round(p * 50) + f"  f = {p:.2f}")
print(f"balance point (centre of mass) mu = {mu:.4f}")
left = sum((mu - x) * p for x, p in f.items() if x &lt; mu)
right = sum((x - mu) * p for x, p in f.items() if x &gt; mu)
print(f"left pull  = sum over x &lt; mu of (mu - x)*f(x) = {left:.4f}")
print(f"right pull = sum over x &gt; mu of (x - mu)*f(x) = {right:.4f}")
print(f"sum (x - mu)*f(x) = {abs(sum((x - mu) * p for x, p in f.items())):.4f}")
print("--- average squared miss if we guess c ---")
print("c      E((X-c)^2)   V + (mu-c)^2")
for c in (0, 1, 1.5, 1.6, 1.7, 2, 3):
    a = sum((x - c) ** 2 * p for x, p in f.items())
    b = 0.84 + (mu - c) ** 2
    print(f"{c:&lt;6} {a:.4f}       {b:.4f}")</code></pre>
<div class="out">mu = 1.6000
x = 0  #####  f = 0.10
x = 1  ####################  f = 0.40
x = 2  ###############  f = 0.30
x = 3  ##########  f = 0.20
balance point (centre of mass) mu = 1.6000
left pull  = sum over x &lt; mu of (mu - x)*f(x) = 0.4000
right pull = sum over x &gt; mu of (x - mu)*f(x) = 0.4000
sum (x - mu)*f(x) = 0.0000
--- average squared miss if we guess c ---
c      E((X-c)^2)   V + (mu-c)^2
0      3.4000       3.4000
1      1.2000       1.2000
1.5    0.8500       0.8500
1.6    0.8400       0.8400
1.7    0.8500       0.8500
2      1.0000       1.0000
3      2.8000       2.8000</div>
<p>To the left of μ = 1.6 are the values 0 and 1 (pulling 0.4 in total), to the right are 2 and 3 (also pulling 0.4): balance. Notice μ = 1.6 is <em>not</em> a value X can take; E(X) is the centre of the whole table, not "the most common value".</p>
<p><strong>Everyday link — credit-weighted GPA.</strong> This semester you have 3 courses: grade 8 (3 credits), grade 7 (3 credits), grade 9 (2 credits). The semester average is not (8 + 7 + 9) / 3 but each grade times its share of credits, added up: 3/8 · 8 + 3/8 · 7 + 2/8 · 9. The "credit share" plays the role of f(x) and the grade plays the role of x. A GPA is an expected value. Python checks it:</p>
<pre><code class="language-python"># Điểm trung bình theo tín chỉ chính là một kỳ vọng / credit-weighted GPA is an expected value
courses = {8.0: 3, 7.0: 3, 9.0: 2}      # điểm: số tín chỉ / grade: credits
total = sum(courses.values())
f = {g: c / total for g, c in courses.items()}   # "xác suất" = tỉ trọng tín chỉ / "probability" = credit share
print("f =", {g: round(p, 4) for g, p in f.items()})
print(f"weighted mean = sum g*f(g) = {sum(g * p for g, p in f.items()):.4f}")
print(f"plain mean (wrong here) = {sum(courses) / len(courses):.4f}")</code></pre>
<div class="out">f = {8.0: 0.375, 7.0: 0.375, 9.0: 0.25}
weighted mean = sum g*f(g) = 7.8750
plain mean (wrong here) = 8.0000</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Check the table f(x)</span><span class="lz-d">Every f ≥ 0 and the sum of f = 1. If not, stop and find the error (lesson 3.3).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Add a column x · f(x)</span><span class="lz-d">Multiply each value by its probability, one product per row.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Add up that column</span><span class="lz-d">The total is E(X) = μ. Check: μ must lie between the smallest and largest value.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Read it correctly</span><span class="lz-d">The long-run average per trial, in the same unit as X; it need not be a value X can take.</span></div>
</div>
<p><strong>What if…?</strong> Move more probability onto large values (and less elsewhere) and the balance point slides right, so E(X) rises. If all the probability sits on one value c, then E(X) = c, "no randomness left". And if you add a very large value with a very small probability, E(X) rises only a little but, as you will see, the variance rises a lot (section 2).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — dividing equally instead of weighting.</strong> For the table x = 0, 1, 2, 3 with f = 0.1, 0.4, 0.3, 0.2, computing (0 + 1 + 2 + 3) / 4 = 1.5 is <em>wrong</em>; the right value is 0 · 0.1 + 1 · 0.4 + 2 · 0.3 + 3 · 0.2 = 1.6. Equal division is right only when all values are equally likely (a uniform table). Tip: if the f(x) column does not appear in your calculation, you are surely wrong.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — thinking E(X) is the most common value, or must be a value X can take.</strong> A die has E(X) = 3.5 but never shows 3.5; example 1 has E(X) = 1.6 but its most frequent value is 1. E(X) is the <em>long-run average</em>, not the result of one play.</p></div>

<h3>2. The variance V(X): measure the spread by the average squared deviation</h3>
<p>Two tables can have the same E(X) and still be very different: table A always gives 5, table B gives 0 or 10 with probability one half each. Both have μ = 5, but B "jumps" a lot. We need one number that measures the jumpiness. The natural way: for each value x, look at the deviation (x − μ) — its distance from the centre — then take a weighted average. But if you take Σ (x − μ) · f(x) directly you get 0 (that is the balance condition above): left and right deviations cancel. To make every deviation count as positive, we <strong>square</strong> the deviation before averaging.</p>
<div class="formula"><span class="lbl">Variance and standard deviation (Montgomery 3.4)</span>σ² = V(X) = E[(X − μ)²] = Σ (x − μ)² · f(x)<br>σ = √V(X)</div>
<ul>
<li><strong>x − μ</strong>: the deviation of the value x from the centre μ (it can be negative).</li>
<li><strong>(x − μ)²</strong>: the squared deviation — always ≥ 0, and big deviations are "punished" harder (deviation 2 costs 4, deviation 3 costs 9).</li>
<li><strong>f(x)</strong>: the weight; frequent values count more.</li>
<li><strong>σ = √V(X)</strong>: brings the unit back to that of X. If X is in milliseconds then V(X) is in milliseconds<sup>2</sup> but σ is again in milliseconds.</li>
<li><strong>When to use it:</strong> a valid PMF; μ must be the mean <em>of that same table</em>. V(X) ≥ 0 always; V(X) = 0 only when X always equals one single value.</li>
</ul>
<p><strong>Why a square and not the absolute value?</strong> Three reasons, from easy to deep: (1) squaring makes every deviation non-negative and punishes large deviations harder; (2) V(X) has a neat shortcut formula and tidy transformation rules (section 4), which the absolute value lacks; (3) squares connect to a lovely fact: if you want to guess a number c for X so that the <em>average squared error</em> is smallest, the best c is exactly μ, and the smallest error equals V(X). Program 04 above goes on to print this table: guess c = 0, 1, 1.5, 1.6, 1.7, 2, 3 and measure E((X − c)²); the smallest value 0.8400 sits exactly at c = 1.6 = μ. The last column shows E((X − c)²) = V(X) + (μ − c)²: whatever you miss μ by is added back as the square of that miss.</p>
<p><strong>Everyday link.</strong> Two cafés near the dormitory both have an average wait of 5 minutes. Café A is always about 5 minutes; café B is sometimes 1 minute, sometimes 20 minutes, yet still averages 5. Same μ, but V(B) is much larger. If you have a 7:30 class, which do you choose? The averages match, but you want a small variance.</p>
<div class="formula"><span class="lbl">Shortcut formula for the variance (Montgomery 3.4)</span>V(X) = E(X²) − μ² = Σ x² · f(x) − μ²<br>(the mean of the squares, minus the square of the mean)</div>
<p><strong>Proof, line by line</strong> (so you know why it is true, not memorising): expand (x − μ)² = x² − 2μx + μ², multiply by f(x) and add up:</p>
<ol>
<li>Σ (x − μ)² f(x) = Σ x² f(x) − 2μ · Σ x f(x) + μ² · Σ f(x).</li>
<li>But Σ x f(x) = μ (definition) and Σ f(x) = 1 (PMF), so the right side = E(X²) − 2μ · μ + μ² · 1.</li>
<li>Combine: E(X²) − 2μ² + μ² = <strong>E(X²) − μ²</strong>. ∎</li>
</ol>
<p>In words: "the mean of the square minus the square of the mean". Since V(X) ≥ 0, E(X²) ≥ μ² always holds; E(X²) equals μ² only when X is not random.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Table f(x)</span><span class="lz-v">Raw material: the values x and their probabilities (lesson 3.3)</span></div>
<div class="lz-layer"><span class="lz-k">E(X) = Σ x f(x)</span><span class="lz-v">Centre / long-run average — "where X is"</span></div>
<div class="lz-layer"><span class="lz-k">E(X²) = Σ x² f(x)</span><span class="lz-v">Helper column: the average of the squares, computed from the table</span></div>
<div class="lz-layer"><span class="lz-k">V(X) = E(X²) − μ²</span><span class="lz-v">Spread — "how much X fluctuates around the centre"</span></div>
<div class="lz-layer"><span class="lz-k">σ = √V(X)</span><span class="lz-v">Same unit as X, used to speak in words ("off by about σ")</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting to subtract μ² (or subtracting μ instead of μ²).</strong> In example 1, E(X²) = 3.4000 but V(X) = 3.4000 − 1.6000² = 0.8400. Exam distractors are often exactly E(X²) = 3.4000, or E(X²) − μ = 1.8000. Rescue rule: a variance is never negative and is usually smaller than E(X²); a negative result is certainly wrong somewhere.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — using Python's or Excel's variance function on a PMF table.</strong> <code>statistics.variance</code> and Excel's VAR.S divide by n − 1 and are made for <em>sample data</em> (lesson 5.3). The V(X) of a PMF is weighted by the <em>probabilities</em> f(x), with no n − 1. For a probability table compute Σ x² f(x) − μ² yourself, as in this lesson.</p></div>
<p><strong>What if…? — the rare but huge event.</strong> In x² every large value is squared, so one very large value, even with a small probability, pushes V(X) up hard. Example 2 (insurance) shows it: a 1% chance of a payout of 10 000 adds only 100 to the mean but adds 1 000 000 to E(Y²). That is why insurance and reliability engineering always look at <em>both</em> μ and σ.</p>

<h3>3. E(h(X)): the expected value of a function of X</h3>
<p>Many problems ask not for E(X) but for the expected value of a quantity <em>derived</em> from X: profit = 500 − X, cost = 120 · X, the square X². Good news: you do not need a new PMF, just replace x by h(x) in the old formula.</p>
<div class="formula"><span class="lbl">Expected value of a function h(X) (Montgomery 3.4)</span>E(h(X)) = Σ h(x) · f(x)<br>Examples: E(X²) = Σ x² · f(x) ; E(1/X) = Σ (1/x) · f(x)</div>
<ul>
<li><strong>h(x)</strong>: the value of the new quantity when X takes x.</li>
<li><strong>f(x)</strong>: still the probability of x (unchanged), because "X = x" and "h(X) = h(x)" happen together.</li>
<li><strong>Condition:</strong> works for <em>every</em> h; but remember E(h(X)) is <strong>in general not equal</strong> to h(E(X)). Only when h is linear (h(x) = ax + b) are the two equal (section 4).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — "moving E inside the function".</strong> E(X²) ≠ (E(X))² (they differ by exactly V(X), see the shortcut formula), and E(1/X) ≠ 1/E(X) (example 3 below gives 1/3 against 3/11). Only linear functions pass "through" E. Tip: when h has a square, a reciprocal, a root or a logarithm, compute Σ h(x) f(x) row by row.</p></div>

<h3>4. Linear transformations: E(aX + b) and V(aX + b) = a²V(X)</h3>
<p>Changing units (thousand VND to VND), subtracting a fixed fee, converting °C to °F — all have the form Y = aX + b with a, b constants. We do not need to rebuild a table for Y, only two rules:</p>
<div class="formula"><span class="lbl">Linear transformation rules (consequence of Montgomery 3.4)</span>E(aX + b) = a · E(X) + b<br>V(aX + b) = a² · V(X)<br>σ<sub>Y</sub> = |a| · σ<sub>X</sub> for Y = aX + b</div>
<ul>
<li><strong>a</strong>: the multiplier (it may be negative or a fraction); <strong>b</strong>: the amount added.</li>
<li><strong>E</strong>: multiply by a and add b, "following" X like an ordinary value.</li>
<li><strong>V</strong>: b <em>disappears</em>; a gets <em>squared</em>. |a| is read "the absolute value of a" (drop the minus sign).</li>
<li><strong>Condition:</strong> a and b must be constants (not random).</li>
</ul>
<p><strong>Proof for E:</strong> E(aX + b) = Σ (ax + b) f(x) = a · Σ x f(x) + b · Σ f(x) = a · μ + b · 1. <strong>Proof for V:</strong> the mean of Y = aX + b is aμ + b, so Y − E(Y) = (aX + b) − (aμ + b) = a(X − μ). Squaring gives a²(X − μ)²; taking the expected value: V(Y) = a² · V(X). The middle line shows why b vanishes: adding b to every value only <em>shifts the whole table</em>, it does not spread it any wider.</p>
<p><strong>Everyday intuition.</strong> Your class's scores differ from each other by some amount; the teacher adds 2 points to everyone (b = 2): the average rises by 2 but the gaps between students do not change. If the teacher multiplies all scores by 1.5 (a = 1.5): the gaps also grow 1.5 times, so the standard deviation is multiplied by 1.5 and the variance by 1.5² = 2.25. Converting °C to °F (F = 1.8C + 32) multiplies the variance by 1.8² = 3.24 and the 32 has no effect.</p>
<table>
<thead><tr><th>Transformation Y</th><th>E(Y)</th><th>V(Y)</th><th>σ<sub>Y</sub></th></tr></thead>
<tbody>
<tr><td>Y = X + b (shift)</td><td>E(X) + b</td><td>V(X)</td><td>σ</td></tr>
<tr><td>Y = aX (scale, a &gt; 0)</td><td>a · E(X)</td><td>a² · V(X)</td><td>a · σ</td></tr>
<tr><td>Y = −X (flip sign)</td><td>−E(X)</td><td>V(X)</td><td>σ</td></tr>
<tr><td>Y = aX + b</td><td>a · E(X) + b</td><td>a² · V(X)</td><td>|a| · σ</td></tr>
<tr><td>Y = b (constant)</td><td>b</td><td>0</td><td>0</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Trap — V(aX + b) = a · V(X) + b.</strong> Wrong in two places: the factor is a² (not a), and b does not appear. With a = −2, b = 5 and V(X) = 3: the right answer is (−2)² · 3 = 12; while −2 · 3 + 5 = −1 is negative — a variance cannot be negative, alarm bells. Exam distractors are very often 2 · 3 = 6 and 5 + 4 · 3 = 17.</p></div>
<div class="callout warn"><strong>Two things not to mix up:</strong> the rule E(aX + b) = aE(X) + b holds for <em>every</em> variable; but E(h(X)) = h(E(X)) is true <em>only</em> when h is linear. If a problem gives "E(X) = 8" and asks for E(X²), you cannot conclude 64; you also need V(X): E(X²) = V(X) + 64.</div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Given a table f(x), asked for E(X)?</div><div class="lz-nsub">Σ x · f(x). Check that the sum of f = 1 first.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Asked for V(X) or σ?</div><div class="lz-nsub">Compute E(X) first, add a column x² · f(x), V = E(X²) − μ². σ = √V.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Asked about Y = aX + b (profit, unit change)?</div><div class="lz-nsub">Use the rules: E(Y) = aE(X) + b, V(Y) = a²V(X). No new table.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Asked for E of another function (X², 1/X, …)?</div><div class="lz-nsub">Σ h(x) · f(x), row by row. Never "move E inside the function".</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Given E(X) and E(X²), asked for V(X)?</div><div class="lz-nsub">V = E(X²) − μ². Read carefully which one is E(X) and which is E(X²).</div></div></div>
</div>

<h3>✍ Worked examples by hand</h3>
<p><strong>Example 1 (basic) — bugs in a pull request.</strong> <em>Problem:</em> "The number of bugs X found by a code reviewer in one pull request has the probability distribution f(0) = 0.1, f(1) = 0.4, f(2) = 0.3, f(3) = 0.2. Find E(X), V(X) and the standard deviation of X." <em>Recognise the type:</em> "find the mean / variance / standard deviation" of a discrete variable given by a table → use E(X) = Σ x f(x) and V(X) = E(X²) − μ². The data are made-up numbers for learning.</p>
<div class="formula"><span class="lbl">Choose the formula</span>μ = Σ x f(x) ; E(X²) = Σ x² f(x) ; V(X) = E(X²) − μ² ; σ = √V(X)</div>
<ol>
<li>Check the sum: 0.1 + 0.4 + 0.3 + 0.2 = 1 (valid).</li>
<li>μ = 0 · 0.1 + 1 · 0.4 + 2 · 0.3 + 3 · 0.2 = 0 + 0.4 + 0.6 + 0.6 = 1.6.</li>
<li>E(X²) = 0² · 0.1 + 1² · 0.4 + 2² · 0.3 + 3² · 0.2 = 0 + 0.4 + 1.2 + 1.8 = 3.4.</li>
<li>V(X) = 3.4 − 1.6² = 3.4 − 2.56 = 0.84.</li>
<li>Check with the definition: (0 − 1.6)² · 0.1 + (1 − 1.6)² · 0.4 + (2 − 1.6)² · 0.3 + (3 − 1.6)² · 0.2 = 0.256 + 0.144 + 0.048 + 0.392 = 0.84.</li>
<li>σ = √0.84 ≈ 0.9165.</li>
</ol>
<p><strong>E(X) = 1.6; V(X) = 0.8400; σ ≈ 0.9165.</strong> Conclusion: a pull request has 1.6 bugs on average, and the bug count typically departs from 1.6 by about 0.92 bugs.</p>
<pre><code class="language-python"># Ví dụ 1 / Example 1: số bug tìm thấy trong một pull request / bugs found in one pull request
f = {0: 0.1, 1: 0.4, 2: 0.3, 3: 0.2}
print("sum f =", f"{sum(f.values()):.4f}")
print("x   f(x)   x*f(x)  (x-mu)^2  (x-mu)^2*f(x)")
mu = sum(x * p for x, p in f.items())          # E(X) = sum x*f(x)
for x, p in f.items():
    print(f"{x}   {p:.2f}   {x * p:.2f}    {(x - mu) ** 2:.2f}      {(x - mu) ** 2 * p:.3f}")
print(f"E(X) = {mu:.4f}")
ex2 = sum(x ** 2 * p for x, p in f.items())    # E(X^2) = sum x^2*f(x)
print(f"E(X^2) = {ex2:.4f}")
print(f"V(X) = E(X^2) - mu^2 = {ex2:.4f} - {mu ** 2:.4f} = {ex2 - mu ** 2:.4f}")
v_def = sum((x - mu) ** 2 * p for x, p in f.items())   # định nghĩa / definition
print(f"V(X) by definition = {v_def:.4f}")
print(f"sigma = sqrt(V(X)) = {v_def ** 0.5:.4f}")</code></pre>
<div class="out">sum f = 1.0000
x   f(x)   x*f(x)  (x-mu)^2  (x-mu)^2*f(x)
0   0.10   0.00    2.56      0.256
1   0.40   0.40    0.36      0.144
2   0.30   0.60    0.16      0.048
3   0.20   0.60    1.96      0.392
E(X) = 1.6000
E(X^2) = 3.4000
V(X) = E(X^2) - mu^2 = 3.4000 - 2.5600 = 0.8400
V(X) by definition = 0.8400
sigma = sqrt(V(X)) = 0.9165</div>
<p><strong>Example 2 (medium) — insurance, E(h(X)) and V(aX + b).</strong> <em>Problem:</em> "An insurer sells a yearly policy for a premium of 500 (thousand VND). The payout Y (thousand VND) is 0 with probability 0.95, 2000 with probability 0.04 and 10000 with probability 0.01. Find the expected profit per policy G = 500 − Y and its standard deviation." <em>Recognise the type:</em> "expected profit" + "standard deviation" of a quantity <em>derived</em> from Y → G has the form aY + b with a = −1, b = 500; use the linear transformation rules. (Made-up numbers, not data of any real company.)</p>
<div class="formula"><span class="lbl">Choose the formula</span>E(G) = −E(Y) + 500 ; V(G) = (−1)² · V(Y) = V(Y)</div>
<ol>
<li>E(Y) = 0 · 0.95 + 2000 · 0.04 + 10000 · 0.01 = 0 + 80 + 100 = 180.</li>
<li>E(G) = 500 − 180 = <strong>320</strong> (thousand VND per policy).</li>
<li>E(Y²) = 0 + 2000² · 0.04 + 10000² · 0.01 = 160 000 + 1 000 000 = 1 160 000.</li>
<li>V(Y) = 1 160 000 − 180² = 1 160 000 − 32 400 = 1 127 600.</li>
<li>V(G) = (−1)² · V(Y) = 1 127 600 (the fixed premium 500 does not change the jumpiness).</li>
<li>σ<sub>G</sub> = √1 127 600 ≈ 1061.8851 (thousand VND).</li>
<li>A loss happens when G &lt; 0, i.e. Y &gt; 500, i.e. Y = 2000 or 10000: P = 0.04 + 0.01 = 0.05.</li>
</ol>
<p><strong>E(G) = 320 thousand VND; σ<sub>G</sub> ≈ 1061.8851 thousand VND.</strong> Conclusion: each policy earns 320 on average, but the jumpiness is more than 3 times the profit (1061.9 against 320), and about 1 policy in 20 makes a loss. Sell 1000 policies and the expected profit is 320 000 thousand VND — thanks to the law of large numbers, this is the figure the insurer really "aims" at.</p>
<pre><code class="language-python"># Ví dụ 2 / Example 2: bảo hiểm: Y = tiền bồi thường (nghìn đồng), phí 500 / insurance: Y = payout (thousand VND), premium 500
f = {0: 0.95, 2000: 0.04, 10000: 0.01}
premium = 500
ey = sum(y * p for y, p in f.items())
ey2 = sum(y ** 2 * p for y, p in f.items())
vy = ey2 - ey ** 2
print(f"E(Y) = {ey:.4f}")
print(f"E(Y^2) = {ey2:.4f}")
print(f"V(Y) = {vy:.4f}   sigma_Y = {vy ** 0.5:.4f}")
# lợi nhuận một hợp đồng: G = h(Y) = 500 - Y / profit of one contract
eg = sum((premium - y) * p for y, p in f.items())      # E(h(Y)) = sum h(y)*f(y)
print(f"E(G) = sum (500 - y)*f(y) = {eg:.4f}")
print(f"check: 500 - E(Y) = {premium - ey:.4f}")
mg = eg
vg = sum(((premium - y) - mg) ** 2 * p for y, p in f.items())
print(f"V(G) by definition = {vg:.4f}   (V(Y) = {vy:.4f}, a = -1 so a^2 = 1)")
loss = sum(p for y, p in f.items() if premium - y &lt; 0)
print(f"P(G &lt; 0) = {loss:.4f}")
print(f"1000 contracts: expected profit = {1000 * eg:.1f} thousand VND")</code></pre>
<div class="out">E(Y) = 180.0000
E(Y^2) = 1160000.0000
V(Y) = 1127600.0000   sigma_Y = 1061.8851
E(G) = sum (500 - y)*f(y) = 320.0000
check: 500 - E(Y) = 320.0000
V(G) by definition = 1127600.0000   (V(Y) = 1127600.0000, a = -1 so a^2 = 1)
P(G &lt; 0) = 0.0500
1000 contracts: expected profit = 320000.0 thousand VND</div>
<p><strong>Example 3 (advanced, FE level) — find the constant c, E, V, a transformation, the function 1/X.</strong> <em>Problem:</em> "Let X have probability mass function f(x) = c · x for x = 1, 2, 3, 4, 5. Find c, E(X), V(X), and then E(4X − 3), V(4X − 3) and E(1/X)." <em>Recognise the type:</em> "probability mass function" + a constant c → use Σ f = 1 first (lesson 3.3); "4X − 3" → the linear rules; "1/X" → not linear, so compute Σ h(x) f(x).</p>
<div class="formula"><span class="lbl">Choose the formula</span>Σ f = 1 ; μ = Σ x f(x) ; V = E(X²) − μ² ; E(aX + b) = aμ + b ; V(aX + b) = a²V ; E(1/X) = Σ (1/x) f(x)</div>
<ol>
<li>Σ f = c(1 + 2 + 3 + 4 + 5) = 15c = 1, so <strong>c = 1/15</strong>.</li>
<li>E(X) = Σ x · x/15 = (1 + 4 + 9 + 16 + 25)/15 = 55/15 = 11/3 ≈ 3.6667.</li>
<li>E(X²) = Σ x² · x/15 = (1 + 8 + 27 + 64 + 125)/15 = 225/15 = 15.</li>
<li>V(X) = 15 − (11/3)² = 15 − 121/9 = (135 − 121)/9 = 14/9 ≈ 1.5556; σ = √(14/9) ≈ 1.2472.</li>
<li>E(4X − 3) = 4 · 11/3 − 3 = 44/3 − 9/3 = 35/3 ≈ 11.6667.</li>
<li>V(4X − 3) = 4² · 14/9 = 16 · 14/9 = 224/9 ≈ 24.8889.</li>
<li>E(1/X) = Σ (1/x) · x/15 = (1 + 1 + 1 + 1 + 1)/15 = 5/15 = 1/3 ≈ 0.3333; whereas 1/E(X) = 3/11 ≈ 0.2727.</li>
</ol>
<p><strong>c = 1/15; E(X) ≈ 3.6667; V(X) ≈ 1.5556; E(4X − 3) ≈ 11.6667; V(4X − 3) ≈ 24.8889; E(1/X) ≈ 0.3333.</strong> Conclusion: large values carry more weight so μ sits toward 5 (3.6667 &gt; 3); the linear rules give the answers without building a new table; and E(1/X) ≠ 1/E(X), so "moving E inside the function" fails at once for a non-linear h.</p>
<pre><code class="language-python">from fractions import Fraction

# Ví dụ 3 / Example 3: f(x) = x/15 với x = 1, 2, 3, 4, 5 / for x = 1..5
f = {x: Fraction(x, 15) for x in range(1, 6)}
print("sum f =", sum(f.values()))
ex = sum(x * p for x, p in f.items())
ex2 = sum(x ** 2 * p for x, p in f.items())
vx = ex2 - ex ** 2
print(f"E(X) = {ex} = {float(ex):.4f}")
print(f"E(X^2) = {ex2} = {float(ex2):.4f}")
print(f"V(X) = {vx} = {float(vx):.4f}")
print(f"sigma = {float(vx) ** 0.5:.4f}")
# Y = 4X - 3
ey = 4 * ex - 3
vy = 16 * vx
print(f"E(4X - 3) = 4*E(X) - 3 = {ey} = {float(ey):.4f}")
print(f"V(4X - 3) = 16*V(X) = {vy} = {float(vy):.4f}")
# kiểm bằng định nghĩa trên Y / check by definition on Y
m = sum((4 * x - 3) * p for x, p in f.items())
v = sum(((4 * x - 3) - m) ** 2 * p for x, p in f.items())
print(f"direct: E(Y) = {float(m):.4f}, V(Y) = {float(v):.4f}")
# h(X) = 1/X không tuyến tính: E(h(X)) khác h(E(X)) / h not linear
e_inv = sum(Fraction(1, x) * p for x, p in f.items())
print(f"E(1/X) = {e_inv} = {float(e_inv):.4f}")
print(f"1/E(X) = {1 / ex} = {float(1 / ex):.4f}  (not equal!)")</code></pre>
<div class="out">sum f = 1
E(X) = 11/3 = 3.6667
E(X^2) = 15 = 15.0000
V(X) = 14/9 = 1.5556
sigma = 1.2472
E(4X - 3) = 4*E(X) - 3 = 35/3 = 11.6667
V(4X - 3) = 16*V(X) = 224/9 = 24.8889
direct: E(Y) = 11.6667, V(Y) = 24.8889
E(1/X) = 1/3 = 0.3333
1/E(X) = 3/11 = 0.2727  (not equal!)</div>

<h3>🐍 Check it with Python</h3>
<p>The two combined programs below do not only check the formulas, they let you <em>see</em> the two core ideas: the transformation rules hold under exhaustive enumeration, and the sample average really approaches E(X). Save each snippet to a file (for example <code>vet_can.py</code>) and run <code>python3 vet_can.py</code> (Mac) or <code>py vet_can.py</code> (Windows). You need Python 3, standard library only.</p>
<p><strong>A. Exhaustive enumeration: two dice.</strong> List all 36 outcomes (each equally likely) and let X be the sum of the two faces. We compute E and V straight from the 36 outcomes, then check the rules E(2X − 3) = 2 · 7 − 3 = 11 and V(2X − 3) = 4 · V(X). You also see that E(X²) = 54.8333 differs from (E(X))² = 49.</p>
<pre><code class="language-python">from itertools import product

# Hai xúc xắc: vét cạn 36 kết cục / two dice: exhaustive 36 outcomes
outs = [a + b for a, b in product(range(1, 7), repeat=2)]    # X = tổng / X = sum
n = len(outs)
print("outcomes:", n)
ex = sum(outs) / n
ex2 = sum(x ** 2 for x in outs) / n
print(f"E(X) = {ex:.4f}")
print(f"E(X^2) = {ex2:.4f}   (E(X))^2 = {ex ** 2:.4f}   different!")
print(f"V(X) = {ex2 - ex ** 2:.4f}   (35/6 = {35 / 6:.4f})")
# Y = 2X - 3
ys = [2 * x - 3 for x in outs]
ey = sum(ys) / n
vy = sum((y - ey) ** 2 for y in ys) / n
print(f"E(2X - 3) direct = {ey:.4f}   formula 2*7 - 3 = {2 * 7 - 3}")
print(f"V(2X - 3) direct = {vy:.4f}   formula 4*V(X) = {4 * (35 / 6):.4f}")
# E(X1 + X2) = E(X1) + E(X2)
e1 = sum(range(1, 7)) / 6
print(f"E(one die) = {e1:.4f}; E(sum) = {2 * e1:.4f}")</code></pre>
<div class="out">outcomes: 36
E(X) = 7.0000
E(X^2) = 54.8333   (E(X))^2 = 49.0000   different!
V(X) = 5.8333   (35/6 = 5.8333)
E(2X - 3) direct = 11.0000   formula 2*7 - 3 = 11
V(2X - 3) direct = 23.3333   formula 4*V(X) = 23.3333
E(one die) = 3.5000; E(sum) = 7.0000</div>
<p><strong>B. Simulation: the law of large numbers.</strong> We use <code>random.seed(291)</code> so the result repeats. Game A: a fair die, E(X) = 3.5. Game B: American roulette (38 pockets: 1–36, 0 and 00), betting on a single number, a win pays 35 to 1 so the gain is +35 with probability 1/38 and −1 with probability 37/38. The expected value is E = 35 · (1/38) + (−1) · (37/38) = −2/38 ≈ −0.0526 per unit staked: keep betting and the house wins. Look at the rows n = 10, 100: the sample mean still jumps around (roulette at n = 100 is still positive at 0.4400!) — that is why a player who is "lucky for one night" thinks they can beat the game. Only at large n do you see −0.05.</p>
<pre><code class="language-python">import random

random.seed(291)

# Luật số lớn: trung bình mẫu tiến về E(X) / law of large numbers
def sample_mean(values, weights, n):
    return sum(random.choices(values, weights, k=n)) / n

print("Game A: fair die, E(X) = 3.5")
print("n        sample mean   |mean - 3.5|")
for n in (10, 100, 1000, 10000, 100000):
    m = sample_mean([1, 2, 3, 4, 5, 6], [1] * 6, n)
    print(f"{n:&lt;8} {m:.4f}        {abs(m - 3.5):.4f}")

# Roulette Mỹ, cược một số: +35 với xác suất 1/38, -1 với xác suất 37/38 / American roulette, one number
vals = [35, -1]
w = [1, 37]
e = (35 * 1 + (-1) * 37) / 38
ex2 = (35 ** 2 * 1 + 1 * 37) / 38
print(f"Game B: roulette, E = {e:.4f}, V = {ex2 - e ** 2:.4f}, sigma = {(ex2 - e ** 2) ** 0.5:.4f}")
print("n        sample mean")
for n in (10, 100, 1000, 10000, 100000, 1000000):
    print(f"{n:&lt;8} {sample_mean(vals, w, n):.4f}")

# Phương sai của 100 000 lần tung (chia n) cũng tiến về V(X) / variance of the rolls (÷n) also approaches V(X)
xs = random.choices([1, 2, 3, 4, 5, 6], k=100000)
m = sum(xs) / len(xs)
v = sum((x - m) ** 2 for x in xs) / len(xs)
print(f"die, n = 100000: variance of the 100 000 rolls (÷n) = {v:.4f}, V(X) = 35/12 = {35 / 12:.4f}")</code></pre>
<div class="out">Game A: fair die, E(X) = 3.5
n        sample mean   |mean - 3.5|
10       4.2000        0.7000
100      3.5200        0.0200
1000     3.5180        0.0180
10000    3.5332        0.0332
100000   3.4978        0.0022
Game B: roulette, E = -0.0526, V = 33.2078, sigma = 5.7626
n        sample mean
10       -1.0000
100      0.4400
1000     0.1880
10000    -0.0028
100000   -0.0496
1000000  -0.0536
die, n = 100000: variance of the 100 000 rolls (÷n) = 2.9128, V(X) = 35/12 = 2.9167</div>
<p>Reading the result: the "sample mean" column moves toward E(X) but not steadily — sometimes a larger n is off by a bit more (the die at n = 10000 is off by 0.0332 while n = 1000 is off by 0.0180). The law of large numbers only promises a <em>trend</em> as n grows, not that every step gets closer. The last line: the variance of the 100 000 rolls (divided by n, not n − 1; at this n the two are practically identical) is close to V(X) = 35/12 ≈ 2.9167.</p>
<p><strong>The attacker's corner / a real-world pattern — computing expected value like an attacker.</strong> Scammers do exactly this calculation: they send mass fake messages (phishing) that cost almost nothing per message; as long as the probability that one person falls for it is even tiny, the expected profit E = p · (money gained) − cost stays positive, so they keep going. Defence targets the same formula: make p smaller (turn on two-factor authentication, learn to spot odd links) and make the attacker's cost or risk larger. The same logic explains why the house always wins in the long run (E &lt; 0 for the player, part B): each spin is random, but the whole night is not.</p>

<h3>🎯 What the exam asks</h3>
<p><strong>(a) The question types for this part in the PT/FE</strong> (from real exams, qualitatively): (1) a table for X is given and you are asked for the <em>variance</em> or standard deviation (one exam gives probabilities for the values 1, 2, 3 and asks for the "variance of the probability distribution"); (2) E(X) and E(X²) are given and you must find V(X) (two numbers, one subtraction); (3) a discrete uniform distribution where you work backwards from the mean to find the parameter b, or ask for a multiple of V(X) such as "3V(X)" (the uniform formulas come in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-5-deu-nhi-thuc">lesson 3.5</a>, but this lesson's rule V(aX) = a²V(X) is used right away); (4) the expected value of a "contract / game" variable with prizes and fees; (5) mean questions for named distributions (binomial, hypergeometric) are just applications of later formulas. Distractors are typically: E(X²) instead of V(X), σ instead of V, forgetting to multiply by a², adding b to the variance, an unweighted average.</p>
<p><strong>Keywords that signal the type:</strong> "expected value / mean of X" → E(X); "variance of X" → V(X); "standard deviation" → σ = √V (do not stop at V); "expected profit / expected gain" → E(h(X)) with h = income − cost; "E(X) = …, E(X²) = …" → the shortcut formula; "find 3V(X)" or "V(2X + 1)" → a²V(X).</p>
<p><strong>(b) Exam-style multiple-choice questions</strong> (numbers differ from real exams; the program <code>08-de.py</code> checks every answer):</p>
<pre><code class="language-python"># Đáp số các câu trong mục Đề thi hay hỏi / answers of the exam-style questions
# Câu 1: phương sai từ bảng / variance from a table
f = {0: 0.2, 1: 0.5, 2: 0.3}
mu = sum(x * p for x, p in f.items())
ex2 = sum(x ** 2 * p for x, p in f.items())
print(f"Q1: E(X) = {mu:.4f}, E(X^2) = {ex2:.4f}, V(X) = {ex2 - mu ** 2:.4f}, sigma = {(ex2 - mu ** 2) ** 0.5:.4f}")
# Câu 2: V(5 - 2X) với V(X) = 3, E(X) = 8
print(f"Q2: V(5 - 2X) = {(-2) ** 2 * 3}; E(5 - 2X) = {5 - 2 * 8}; wrong: 2*3 = {2 * 3}, 5 + 4*3 = {5 + 4 * 3}")
# Câu 3: trò xúc xắc, phí 2 / dice game with fee 2
prize = {10: 1 / 6, 3: 2 / 6, 0: 3 / 6}
e_prize = sum(k * p for k, p in prize.items())
print(f"Q3: E(prize) = {e_prize:.4f}, E(net) = {e_prize - 2:.4f}")
print(f"    wrong: forgot fee {e_prize:.4f}; unweighted mean of prizes minus fee {(10 + 3 + 0) / 3 - 2:.4f}; (10+3)/6 - 2 = {(10 + 3) / 6 - 2:.4f}")
# Câu 4: đều trên 1..9, V(2X)
xs = range(1, 10)
m = sum(xs) / 9
v = sum((x - m) ** 2 for x in xs) / 9
print(f"Q4: E(X) = {m:.4f}, V(X) = {v:.4f}, V(2X) = {4 * v:.4f}, wrong 2V = {2 * v:.4f}, 4*sigma = {4 * v ** 0.5:.4f}")
# Câu 5: sigma từ E(X), E(X^2)
print(f"Q5: V(X) = {109 - 10 ** 2}, sigma = {(109 - 10 ** 2) ** 0.5:.4f}, wrong sqrt(109) = {109 ** 0.5:.4f}")
# Câu 6: E(X^2)
g = {1: 0.2, 2: 0.5, 3: 0.3}
m = sum(x * p for x, p in g.items())
print(f"Q6: E(X) = {m:.4f}, E(X^2) = {sum(x ** 2 * p for x, p in g.items()):.4f}, (E(X))^2 = {m ** 2:.4f}, unweighted = {(1 + 4 + 9) / 3:.4f}")</code></pre>
<div class="out">Q1: E(X) = 1.1000, E(X^2) = 1.7000, V(X) = 0.4900, sigma = 0.7000
Q2: V(5 - 2X) = 12; E(5 - 2X) = -11; wrong: 2*3 = 6, 5 + 4*3 = 17
Q3: E(prize) = 2.6667, E(net) = 0.6667
    wrong: forgot fee 2.6667; unweighted mean of prizes minus fee 2.3333; (10+3)/6 - 2 = 0.1667
Q4: E(X) = 5.0000, V(X) = 6.6667, V(2X) = 26.6667, wrong 2V = 13.3333, 4*sigma = 10.3280
Q5: V(X) = 9, sigma = 3.0000, wrong sqrt(109) = 10.4403
Q6: E(X) = 2.1000, E(X^2) = 4.9000, (E(X))^2 = 4.4100, unweighted = 4.6667</div>
<p><strong>Question 1.</strong> The probability distribution of X is f(0) = 0.2, f(1) = 0.5, f(2) = 0.3. The variance V(X) is: A. 1.7000 · B. 0.4900 · C. 1.2100 · D. 0.7000.<br><strong>Answer: B.</strong> E(X) = 0.5 + 0.6 = 1.1; E(X²) = 0.5 + 1.2 = 1.7; V = 1.7 − 1.1² = 0.4900. <em>Why the distractors tempt:</em> A is E(X²) (forgot to subtract μ²), C is μ² = 1.21, D is σ = 0.7 (the question asks for V, not σ).</p>
<p><strong>Question 2.</strong> E(X) = 8 and V(X) = 3. The variance of 5 − 2X is: A. −12 · B. 6 · C. 12 · D. 17.<br><strong>Answer: C.</strong> V(5 − 2X) = (−2)² · 3 = 12; the 5 has no effect. <em>Distractors:</em> B = 2 · 3 (forgot to square), D = 5 + 4 · 3 (added b to the variance), A = −12 (forgot that (−2)² = 4 is positive; a variance cannot be negative).</p>
<p><strong>Question 3.</strong> A game costs 2 (thousand VND) to play. Roll a fair die: a 6 pays 10; a 4 or 5 pays 3; otherwise nothing. The expected net gain per play is: A. 2.6667 · B. 2.3333 · C. 0.1667 · D. 0.6667.<br><strong>Answer: D.</strong> Expected prize = 10 · 1/6 + 3 · 2/6 = 16/6 ≈ 2.6667; net gain = 2.6667 − 2 = 0.6667. <em>Distractors:</em> A forgot the fee of 2; B used the unweighted mean (0 + 3 + 10)/3 and then subtracted the fee; C counted "4 or 5" as only 1/6 (forgetting it is two faces). The keyword "expected net gain" is a reminder to subtract the fee.</p>
<p><strong>Question 4.</strong> X takes the values 1, 2, …, 9, each with probability 1/9. Then V(2X) equals: A. 26.6667 · B. 13.3333 · C. 6.6667 · D. 10.3280.<br><strong>Answer: A.</strong> E(X) = 5; E(X²) = 285/9 = 31.6667; V(X) = 31.6667 − 25 = 6.6667; V(2X) = 4 · 6.6667 = 26.6667. <em>Distractors:</em> B = 2V (forgot to square the factor), C = V(X) (forgot to multiply), D = 4σ ≈ 10.3280 (applied a² to σ instead of to V).</p>
<p><strong>Question 5.</strong> Given E(X) = 10 and E(X²) = 109, the standard deviation of X is: A. 9.0000 · B. 10.4403 · C. 3.0000 · D. 99.0000.<br><strong>Answer: C.</strong> V = 109 − 10² = 9; σ = √9 = 3. <em>Distractors:</em> A is V (stopped before the root), B = √109 (root of E(X²) directly), D = 109 − 10 (subtracted μ instead of μ²).</p>
<p><strong>Question 6.</strong> X takes the values 1, 2, 3 with probabilities 0.2, 0.5, 0.3. Then E(X²) equals: A. 4.4100 · B. 4.9000 · C. 4.6667 · D. 2.1000.<br><strong>Answer: B.</strong> E(X²) = 1 · 0.2 + 4 · 0.5 + 9 · 0.3 = 0.2 + 2 + 2.7 = 4.9. <em>Distractors:</em> A = (E(X))² = 2.1² (moved E inside the function), C = (1 + 4 + 9)/3 (unweighted), D = E(X) = 2.1.</p>
<p><strong>(c) Quick tips and self-checks.</strong> Always build a table with columns x, f(x), x · f(x), and add a column x² · f(x): exams usually give 3–5 values so it takes under a minute. Self-check: (1) μ lies between the smallest and largest value; (2) V(X) ≥ 0, and V(X) ≤ (largest distance to μ)²; (3) σ is about the "typical width" of the table: a table on 0–3 has σ around 1, not 10; (4) for V(aX + b) the answer must be non-negative and carry the factor a²; (5) every E(h(X)) must go through the column Σ h(x) f(x), never E moved inside the function.</p>
<p><strong>(d) Common traps:</strong> forgetting to subtract μ²; stopping at V when σ is asked; multiplying by a instead of a² for the variance; adding b to the variance; an unweighted average; using VAR.S / <code>statistics.variance</code> on a PMF table; forgetting the fee when asked for "net gain".</p>

<h3>How it is done at a company</h3>
<p>An example on your own website (cuongthai.com, every number is an <strong>assumed number</strong>): let X be the number of times the system retries a request to an outside service, with f(0) = 0.90, f(1) = 0.07, f(2) = 0.02, f(3) = 0.01. Each retry adds 120 ms. The program below computes the expected value and jumpiness of the extra time T = 120X (the rule V(aX) = a²V(X)) and the number of retries per day if there are 100 000 requests (assumed).</p>
<pre><code class="language-python"># Thực chiến / in practice: số lần retry mỗi request (số giả định) / retries per request (assumed numbers)
f = {0: 0.90, 1: 0.07, 2: 0.02, 3: 0.01}
ex = sum(x * p for x, p in f.items())
ex2 = sum(x ** 2 * p for x, p in f.items())
vx = ex2 - ex ** 2
print(f"E(X) = {ex:.4f} retries per request")
print(f"V(X) = {vx:.4f}, sigma = {vx ** 0.5:.4f}")
ms = 120    # mỗi retry thêm 120 ms / each retry adds 120 ms
print(f"extra time T = 120*X: E(T) = {ms * ex:.2f} ms, V(T) = {ms ** 2 * vx:.2f} ms^2, sigma_T = {ms * vx ** 0.5:.2f} ms")
reqs = 100000
print(f"{reqs} requests/day: expected retries = {reqs * ex:.1f}")
print(f"P(X &gt;= 1) = {1 - f[0]:.2f}  but E(X) = {ex:.2f}: rare is not the same as negligible")</code></pre>
<div class="out">E(X) = 0.1400 retries per request
V(X) = 0.2204, sigma = 0.4695
extra time T = 120*X: E(T) = 16.80 ms, V(T) = 3173.76 ms^2, sigma_T = 56.34 ms
100000 requests/day: expected retries = 14000.0
P(X &gt;= 1) = 0.10  but E(X) = 0.14: rare is not the same as negligible</div>
<p>Reading the result: E(T) ≈ 16.8 ms sounds small; but 10% of requests retry at least once, and the standard deviation 56.34 ms is more than 3 times the mean — so <em>the mean hides the long tail</em>. That is why operations teams also report the 95th percentile p95 (95% of requests are faster than that) and not only the average. At work, real data live in logs or tables: in Excel use <code>SUMPRODUCT(x, f)</code> for E(X) and <code>SUMPRODUCT(x, x, f)</code> for E(X²); for a count table already in SQL, <code>SUM(x * cnt) / SUM(cnt)</code> gives the mean. Estimating cost (retries per day × cost per retry) is multiplying E by the volume — thanks to the law of large numbers the total is quite stable even though each request is random.</p>

<h3>What the interviewer will ask</h3>
<ul>
<li><strong>"The API's average response time is 120 ms — are users fine?"</strong> Answer: not necessarily — the average is E(X), which says nothing about the jumpiness. I would also look at the standard deviation and the p95/p99 percentiles, because a few very slow requests ruin the experience yet barely move the mean (the same reason a rare but huge value pushes V(X) up hard).</li>
<li><strong>"A die has expected value 3.5 but never shows 3.5, so what does expected value mean?"</strong> Answer: it is the long-run average over many repetitions (the law of large numbers) and the balance point of the probability table; it need not be a possible value of a single trial.</li>
<li><strong>"Why is the variance a square, and why does V(2X) = 4V(X)?"</strong> Answer: squaring makes every deviation positive and punishes big ones; V(aX) = a²V(X) because the distances between values grow a times so the squared distances grow a² times; adding a constant only shifts and does not change V.</li>
</ul>

<h3>★ Advanced / beyond the textbook (not examined)</h3>
<ul>
<li><strong>The St. Petersburg paradox.</strong> Toss a coin until the first head; if it comes on toss k, the prize is 2<sup>k</sup>. Each term of Σ x f(x) equals 2<sup>k</sup> · (1/2)<sup>k</sup> = 1, and adding forever makes the expected value "infinite" — E(X) does not exist as a finite number. The program below shows that cutting at K tosses gives E = K, and that the sample mean refuses to settle: n = 100 gives 50.60 because of a few large prizes, and larger n is lower. The hidden condition of the law of large numbers is that E(X) is finite; this is a counterexample.</li>
</ul>
<pre><code class="language-python">import random

random.seed(7)

# Nghịch lý St. Petersburg: tung đồng xu tới khi ra mặt ngửa; ngửa ở lần k thì nhận 2^k / toss until first head, first head at toss k pays 2^k
# Mỗi số hạng 2^k * (1/2)^k = 1, nên cộng tới K lần cho K / each term equals 1
for K in (10, 20, 30):
    print(f"E truncated at {K} tosses = {sum(2 ** k * 0.5 ** k for k in range(1, K + 1)):.1f}")

def play():
    k = 1
    while random.random() &lt; 0.5:    # chưa ngửa / tails, toss again
        k += 1
    return 2 ** k

print("n        sample mean")
total = 0
n = 0
for target in (100, 10000, 1000000):
    while n &lt; target:
        total += play()
        n += 1
    print(f"{n:&lt;8} {total / n:.2f}")</code></pre>
<div class="out">E truncated at 10 tosses = 10.0
E truncated at 20 tosses = 20.0
E truncated at 30 tosses = 30.0
n        sample mean
100      50.60
10000    22.69
1000000  19.76</div>
<ul>
<li><strong>Sums of several variables.</strong> For a sum X + Y we always have E(X + Y) = E(X) + E(Y) (checked in program 05: 3.5 + 3.5 = 7). Variances add only when X and Y are <em>independent</em>; Montgomery treats it in Chapter 5 (not in the FLM, so not examined); lesson 3.5 onward uses this idea silently to get μ = np for the binomial.</li>
<li><strong>Chebyshev's inequality (beyond the textbook).</strong> For any X with finite variance, P(|X − μ| ≥ kσ) ≤ 1/k². So σ really controls the spread: very little probability lies many σ away from μ. You will meet the same spirit again in confidence intervals.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>The number of failed logins of one user in your SWP391 project app is X, with f(0) = 0.60, f(1) = 0.25, f(2) = 0.10, f(3) = 0.05 (assumed numbers). <strong>Compute by hand on paper first:</strong> check that the sum of f = 1, then compute E(X), E(X²), V(X), σ.</li>
<li>The system computes a "risk score" Y = 10X + 5. Find E(Y), V(Y), σ<sub>Y</sub> with the transformation rules (no new table).</li>
<li>Write the Python (see the program below) and compare with the paper. Then change f(3) to 0.15 (taking 0.10 away from f(0)): predict whether E and V rise or fall, then run it to check.</li>
<li>Invent a game of your own (entry fee, prize levels, probabilities) and compute the expected gain per play; decide whether to play, including the case E &gt; 0 but σ very large.</li>
</ol>
<p><strong>Done when:</strong> the program prints <code>E(X) = 0.6000, E(X^2) = 1.1000, V(X) = 0.7400, sigma = 0.8602</code> and <code>E(Y) = 11.0000, V(Y) = 74.0000</code>, matching your hand work (E(X) = 0.25 + 0.20 + 0.15 = 0.60; E(X²) = 0.25 + 0.40 + 0.45 = 1.10; V = 1.10 − 0.36 = 0.74; V(Y) = 100 · 0.74 = 74).</p></div>
<pre><code class="language-python"># Thực hành: số lần đăng nhập sai của một người dùng (số giả định) / failed logins per user (assumed)
f = {0: 0.60, 1: 0.25, 2: 0.10, 3: 0.05}
mu = sum(x * p for x, p in f.items())
ex2 = sum(x ** 2 * p for x, p in f.items())
v = ex2 - mu ** 2
print(f"E(X) = {mu:.4f}, E(X^2) = {ex2:.4f}, V(X) = {v:.4f}, sigma = {v ** 0.5:.4f}")
print(f"Y = 10X + 5: E(Y) = {10 * mu + 5:.4f}, V(Y) = {100 * v:.4f}, sigma_Y = {10 * v ** 0.5:.4f}")</code></pre>
<div class="out">E(X) = 0.6000, E(X^2) = 1.1000, V(X) = 0.7400, sigma = 0.8602
Y = 10X + 5: E(Y) = 11.0000, V(Y) = 74.0000, sigma_Y = 8.6023</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Expected value / mean</span><span class="v">μ = E(X) = Σ x f(x); the long-run average, the balance point of the probability table.</span></div>
<div class="kv"><span class="k">Variance</span><span class="v">V(X) = Σ (x − μ)² f(x) = E(X²) − μ²; the jumpiness around the mean, always ≥ 0.</span></div>
<div class="kv"><span class="k">Standard deviation</span><span class="v">σ = √V(X); same unit as X.</span></div>
<div class="kv"><span class="k">Weighted average</span><span class="v">an average where each value counts by its share; a credit-weighted GPA is an example.</span></div>
<div class="kv"><span class="k">Linear transformation</span><span class="v">Y = aX + b; E(Y) = aE(X) + b, V(Y) = a²V(X).</span></div>
<div class="kv"><span class="k">Law of large numbers</span><span class="v">the sample mean approaches E(X) as the number of repetitions grows.</span></div>
<div class="kv"><span class="k">Expected profit / net gain</span><span class="v">E(income − cost); remember to subtract the fee.</span></div>
<div class="kv"><span class="k">Second moment E(X²)</span><span class="v">the expected value of X²; the helper column for computing V(X).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>E(X) = Σ x f(x) is a weighted average, the balance point of the probability table, and the number the actual average approaches when you repeat forever; it need not be a value X can take.</li>
<li>V(X) = Σ (x − μ)² f(x) measures the jumpiness around μ; the shortcut V(X) = E(X²) − μ² (proved by expanding and using Σ f = 1); σ = √V(X) has the same unit as X.</li>
<li>E(h(X)) = Σ h(x) f(x); in general E(h(X)) ≠ h(E(X)) (as E(X²) ≠ μ², E(1/X) ≠ 1/μ); only linear functions pass through E.</li>
<li>E(aX + b) = aE(X) + b; V(aX + b) = a²V(X): the added constant b does not change the variance, the factor a is squared, and σ is multiplied by |a|.</li>
<li>Games and insurance: expected gain = E(income − cost), remember the fee; a positive expected value is not enough, also look at σ, especially when a rare but huge event exists.</li>
<li>Self-check: μ lies between min and max, V ≥ 0, σ is about the width of the table, and confirm with a few lines of Python.</li>
</ul>
<p>📌 Further reading and practice:</p>
<a class="link-card" href="/exam?course=MAS291" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">MAS291 exam room</span><span class="lc-sub">Practise real PT/FE papers; do the expected-value and variance questions and compare with the types in this lesson.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Expected_value" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Expected value (Wikipedia)</span><span class="lc-sub">Definition of expected value, linearity, and the history of the problem of points; read it to get used to the English terms.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Variance" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Variance (Wikipedia)</span><span class="lc-sub">Definition, the shortcut E(X²) − μ² and the property V(aX + b) = a²V(X).</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">statistics — Python docs</span><span class="lc-sub">Tell variance (divides by n − 1, for samples) from pvariance (divides by n, for populations); do not use either on a PMF table.</span></span>
</a>
<a class="link-card" href="/courses/math-for-ml/learn?lessonSlug=math-ml-8-4-bien-ngau-nhien" target="_blank" rel="noopener">
  <span class="lc-ico">🧮</span>
  <span class="lc-body"><span class="lc-title">Math for ML — Random variables, expectation and variance</span><span class="lc-sub">Same foundation but aimed at machine learning (lesson 8.4); go deeper after this course.</span></span>
</a>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-5-deu-nhi-thuc" target="_blank" rel="noopener">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Lesson 3.5 — Discrete uniform and binomial distributions</span><span class="lc-sub">Next lesson: the named distributions, with μ and σ² given by this lesson's formulas.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 3 · Bài 3.4 · Montgomery mục 3.4 (kỳ vọng, phương sai) — FLM Chương 3 (buổi 9–16)</span>
<h2>Kỳ vọng là trọng tâm của bảng xác suất, phương sai là độ "xoè" quanh trọng tâm — hai con số tóm gọn cả một phân phối</h2>
<p class="lead">Bài 3.3 cho bạn cả bảng f(x). Bảng thì dài, mà đời thật cần <em>một con số</em> để quyết định: chơi trò này lời hay lỗ? gói bảo hiểm này có lãi không? API trung bình mất bao lâu? Bài này dạy hai con số đó: <strong>kỳ vọng E(X)</strong> (trung bình dài hạn, trọng tâm) và <strong>phương sai V(X)</strong> (mức dao động quanh trung bình), cùng ba luật biến đổi E(aX + b) và V(aX + b) = a²V(X). Học xong bạn tính tay được cả hai từ một bảng phân phối, tự suy ra công thức tắt V(X) = E(X²) − μ², và thấy bằng mô phỏng rằng trung bình mẫu thật sự tiến về E(X).</p>
<div class="callout ok"><strong>Phần này ứng với:</strong> Montgomery &amp; Runger mục <strong>3.4</strong> (Mean and Variance of a Discrete Random Variable), <strong>FLM Chương 3 (buổi 9–16)</strong>, CLO3. Một số bản in đánh số mục lệch một nấc nên hãy nhận mục theo <em>tên</em>. Bài này dùng bảng f(x) và quy tắc "tổng bằng 1" của <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-3-pmf-cdf">bài 3.3</a>, biến ngẫu nhiên của <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-8-bien-ngau-nhien">bài 2.8</a>. <strong>Chưa dạy ở đây:</strong> các phân phối có tên (đều, nhị thức, Poisson… — <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-5-deu-nhi-thuc">bài 3.5</a> trở đi sẽ <em>dùng</em> công thức của bài này), biến liên tục (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-5-ky-vong-lien-tuc">bài 4.5</a>). Ký hiệu đúng Montgomery: kỳ vọng viết <strong>E(X)</strong> hoặc <strong>μ</strong>, phương sai viết <strong>V(X)</strong> hoặc <strong>σ²</strong>; sách khác viết Var(X) — đề thi theo Montgomery.</div>

<h3>0. Đọc ký hiệu trước khi vào bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">E(X), μ</span><span class="v">đọc "kỳ vọng của X" (expected value / mean), μ đọc "mi". Hai cách viết cùng một con số: giá trị trung bình dài hạn của X.</span></div>
<div class="kv"><span class="k">V(X), σ²</span><span class="v">đọc "phương sai của X" (variance), σ đọc "xích-ma". σ² đọc "xích-ma bình phương". Đo mức dao động của X quanh μ.</span></div>
<div class="kv"><span class="k">σ</span><span class="v">độ lệch chuẩn (standard deviation) = √V(X), tức căn bậc hai của phương sai. Cùng đơn vị với X.</span></div>
<div class="kv"><span class="k">Σ</span><span class="v">đọc "xích-ma" (chữ hoa): <strong>cộng hết lại</strong> mọi số hạng. Giống vòng lặp <code>total += ...</code> trong code.</span></div>
<div class="kv"><span class="k">h(X)</span><span class="v">một hàm của X, ví dụ h(X) = X², h(X) = 2X + 3, h(X) = 500 − X. Đọc "h của X". Ra một biến ngẫu nhiên mới.</span></div>
<div class="kv"><span class="k">E(h(X))</span><span class="v">kỳ vọng của biến mới h(X). Đọc "kỳ vọng của h của X".</span></div>
<div class="kv"><span class="k">a, b</span><span class="v">hai hằng số (số cố định, không ngẫu nhiên) trong biến đổi aX + b. a là hệ số nhân, b là số cộng thêm.</span></div>
<div class="kv"><span class="k">f(x)</span><span class="v">PMF = P(X = x), đã học ở bài 3.3. Bài này luôn dùng bảng x — f(x).</span></div>
</div>

<h3>1. Kỳ vọng E(X): trung bình có trọng số, và là trọng tâm của bảng xác suất</h3>
<p>Hỏi: tung một xúc xắc công bằng nhiều lần, <em>trung bình</em> mỗi lần ra mấy? Bạn cộng 1 + 2 + … + 6 rồi chia 6, ra 3.5. Cách làm đó chia đều vì sáu mặt đều có khả năng như nhau. Nếu các giá trị <em>không</em> đều khả năng thì sao? Khi đó mỗi giá trị phải được "tính" đúng theo tần suất của nó: giá trị hay xảy ra đóng góp nhiều hơn. Đó chính là kỳ vọng.</p>
<div class="formula"><span class="lbl">Kỳ vọng của biến rời rạc (Montgomery 3.4)</span>μ = E(X) = Σ x · f(x)<br>(nhân từng giá trị x với xác suất f(x) của nó, rồi cộng hết lại)</div>
<ul>
<li><strong>x</strong>: một giá trị mà X có thể nhận (0, 1, 2, … hoặc danh sách trong đề).</li>
<li><strong>f(x)</strong>: xác suất X đúng bằng x (PMF). Đây là "trọng số" của giá trị x.</li>
<li><strong>x · f(x)</strong>: phần đóng góp của giá trị x vào trung bình.</li>
<li><strong>Σ</strong>: cộng phần đóng góp của <em>mọi</em> giá trị x của X.</li>
<li><strong>Điều kiện áp dụng:</strong> X rời rạc, và f(x) là một PMF hợp lệ (mọi f ≥ 0, tổng f = 1 — kiểm bằng bài 3.3). Nếu tổng f khác 1 thì đề sai hoặc bảng thiếu giá trị; <em>đừng</em> tính E trên bảng chưa chuẩn.</li>
</ul>
<p><strong>Trực giác 1 — trung bình dài hạn.</strong> Giả sử bạn lặp thí nghiệm N lần (N rất lớn). Giá trị x xuất hiện khoảng N · f(x) lần, nên tổng mọi kết quả là khoảng Σ x · N · f(x). Chia cho N để lấy trung bình mỗi lần: Σ x · f(x). Vậy E(X) <em>là</em> con số mà trung bình thực tế tiến tới khi lặp mãi — mục 🐍 bên dưới sẽ cho bạn thấy điều đó bằng mô phỏng. Từ ý này, vào năm 1713 Jacob Bernoulli (cuốn <em>Ars Conjectandi</em>) chứng minh dạng đầu tiên của <strong>luật số lớn</strong> (law of large numbers): lặp càng nhiều, trung bình thực nghiệm càng sát giá trị lý thuyết. Còn bài toán "chia tiền cược" trong thư Pascal–Fermat năm 1654 cũng dẫn tới ý chia theo phần mà mỗi bên <em>kỳ vọng</em> nhận được.</p>
<p><strong>Trực giác 2 — trọng tâm (điểm cân bằng).</strong> Đặt một cây thước, rồi đặt lên mỗi vạch x một khối nặng f(x) (như PMF ở bài 3.3: tổng khối lượng là 1). Chỗ bạn đặt ngón tay để cây thước nằm thăng bằng chính là μ = E(X). Vì sao? Cân bằng nghĩa là "lực kéo bên trái bằng lực kéo bên phải", tức Σ (x − μ) · f(x) = 0. Khai triển: Σ x · f(x) − μ · Σ f(x) = μ − μ · 1 = 0, đúng với định nghĩa của μ. Chương trình dưới đây (đúng bảng của ví dụ 1) in ra lực kéo hai bên để bạn thấy chúng bằng nhau.</p>
<pre><code class="language-python"># Trọng tâm và vì sao có bình phương / balance point and why the square
f = {0: 0.1, 1: 0.4, 2: 0.3, 3: 0.2}
mu = sum(x * p for x, p in f.items())
print(f"mu = {mu:.4f}")
for x, p in f.items():
    print(f"x = {x}  " + "#" * round(p * 50) + f"  f = {p:.2f}")
print(f"balance point (centre of mass) mu = {mu:.4f}")
left = sum((mu - x) * p for x, p in f.items() if x &lt; mu)
right = sum((x - mu) * p for x, p in f.items() if x &gt; mu)
print(f"left pull  = sum over x &lt; mu of (mu - x)*f(x) = {left:.4f}")
print(f"right pull = sum over x &gt; mu of (x - mu)*f(x) = {right:.4f}")
print(f"sum (x - mu)*f(x) = {abs(sum((x - mu) * p for x, p in f.items())):.4f}")
print("--- average squared miss if we guess c ---")
print("c      E((X-c)^2)   V + (mu-c)^2")
for c in (0, 1, 1.5, 1.6, 1.7, 2, 3):
    a = sum((x - c) ** 2 * p for x, p in f.items())
    b = 0.84 + (mu - c) ** 2
    print(f"{c:&lt;6} {a:.4f}       {b:.4f}")</code></pre>
<div class="out">mu = 1.6000
x = 0  #####  f = 0.10
x = 1  ####################  f = 0.40
x = 2  ###############  f = 0.30
x = 3  ##########  f = 0.20
balance point (centre of mass) mu = 1.6000
left pull  = sum over x &lt; mu of (mu - x)*f(x) = 0.4000
right pull = sum over x &gt; mu of (x - mu)*f(x) = 0.4000
sum (x - mu)*f(x) = 0.0000
--- average squared miss if we guess c ---
c      E((X-c)^2)   V + (mu-c)^2
0      3.4000       3.4000
1      1.2000       1.2000
1.5    0.8500       0.8500
1.6    0.8400       0.8400
1.7    0.8500       0.8500
2      1.0000       1.0000
3      2.8000       2.8000</div>
<p>Bên trái μ = 1.6 là các giá trị 0 và 1 (kéo tổng cộng 0.4), bên phải là 2 và 3 (cũng kéo 0.4): cân bằng. Chú ý μ = 1.6 <em>không phải</em> một giá trị mà X có thể nhận; E(X) là tâm của cả bảng chứ không phải "giá trị hay gặp nhất".</p>
<p><strong>Liên tưởng đời thường — điểm trung bình theo tín chỉ.</strong> Học kỳ này bạn có 3 môn: điểm 8 (3 tín chỉ), điểm 7 (3 tín chỉ), điểm 9 (2 tín chỉ). Điểm trung bình học kỳ không phải (8 + 7 + 9) / 3 mà là tỉ trọng tín chỉ nhân với điểm rồi cộng: 3/8 · 8 + 3/8 · 7 + 2/8 · 9. "Tỉ trọng tín chỉ" đóng vai f(x), điểm đóng vai x. GPA chính là một kỳ vọng. Python kiểm lại:</p>
<pre><code class="language-python"># Điểm trung bình theo tín chỉ chính là một kỳ vọng / credit-weighted GPA is an expected value
courses = {8.0: 3, 7.0: 3, 9.0: 2}      # điểm: số tín chỉ / grade: credits
total = sum(courses.values())
f = {g: c / total for g, c in courses.items()}   # "xác suất" = tỉ trọng tín chỉ / "probability" = credit share
print("f =", {g: round(p, 4) for g, p in f.items()})
print(f"weighted mean = sum g*f(g) = {sum(g * p for g, p in f.items()):.4f}")
print(f"plain mean (wrong here) = {sum(courses) / len(courses):.4f}")</code></pre>
<div class="out">f = {8.0: 0.375, 7.0: 0.375, 9.0: 0.25}
weighted mean = sum g*f(g) = 7.8750
plain mean (wrong here) = 8.0000</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Kiểm bảng f(x)</span><span class="lz-d">Mọi f ≥ 0 và tổng f = 1. Không đúng thì dừng, tìm lỗi (bài 3.3).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Thêm cột x · f(x)</span><span class="lz-d">Nhân từng giá trị với xác suất của nó, mỗi dòng một phép nhân.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Cộng cột đó</span><span class="lz-d">Tổng chính là E(X) = μ. Kiểm: μ phải nằm giữa giá trị bé nhất và lớn nhất.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đọc đúng nghĩa</span><span class="lz-d">Trung bình dài hạn mỗi lần lặp, đơn vị cùng đơn vị với X; không cần là giá trị X nhận được.</span></div>
</div>
<p><strong>Nếu… thì sao?</strong> Dồn thêm xác suất vào giá trị lớn (và bớt ở chỗ khác) thì trọng tâm trượt sang phải, E(X) tăng. Nếu mọi xác suất dồn vào một giá trị duy nhất c thì E(X) = c, "không còn ngẫu nhiên". Và nếu bạn thêm một giá trị rất lớn nhưng xác suất rất nhỏ, E(X) tăng ít nhưng sau này bạn sẽ thấy phương sai tăng rất mạnh (mục 2).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chia đều thay vì nhân trọng số.</strong> Với bảng x = 0, 1, 2, 3 và f = 0.1, 0.4, 0.3, 0.2, tính (0 + 1 + 2 + 3) / 4 = 1.5 là <em>sai</em>; đúng là 0 · 0.1 + 1 · 0.4 + 2 · 0.3 + 3 · 0.2 = 1.6. Chia đều chỉ đúng khi các giá trị đều khả năng như nhau (bảng đều). Mẹo: nếu bạn không dùng cột f(x) trong phép tính thì chắc chắn đang sai.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng E(X) là giá trị hay gặp nhất, hoặc phải là giá trị X nhận được.</strong> Xúc xắc có E(X) = 3.5 nhưng không bao giờ ra 3.5; ví dụ 1 có E(X) = 1.6 nhưng giá trị hay gặp nhất là 1. E(X) là <em>trung bình dài hạn</em>, không phải kết quả của một lần chơi.</p></div>

<h3>2. Phương sai V(X): đo "xoè" bằng bình phương độ lệch trung bình</h3>
<p>Hai bảng có thể cùng E(X) mà rất khác nhau: bảng A luôn ra 5, bảng B ra 0 hoặc 10 mỗi bên một nửa. Cả hai có μ = 5, nhưng B "nảy" mạnh. Ta cần một con số đo độ nảy. Cách tự nhiên: với mỗi giá trị x, xét độ lệch (x − μ) — khoảng cách so với tâm — rồi lấy trung bình có trọng số. Nhưng nếu lấy thẳng Σ (x − μ) · f(x) thì ra 0 (đó chính là điều kiện cân bằng ở trên): lệch trái và lệch phải triệt tiêu nhau. Muốn lệch nào cũng "tính dương", ta <strong>bình phương</strong> độ lệch trước khi lấy trung bình.</p>
<div class="formula"><span class="lbl">Phương sai và độ lệch chuẩn (Montgomery 3.4)</span>σ² = V(X) = E[(X − μ)²] = Σ (x − μ)² · f(x)<br>σ = √V(X)</div>
<ul>
<li><strong>x − μ</strong>: độ lệch của giá trị x so với tâm μ (có thể âm).</li>
<li><strong>(x − μ)²</strong>: bình phương độ lệch — luôn ≥ 0, và lệch xa bị "phạt" nặng hơn (lệch 2 phạt 4, lệch 3 phạt 9).</li>
<li><strong>f(x)</strong>: trọng số; giá trị hay xảy ra tính nhiều hơn.</li>
<li><strong>σ = √V(X)</strong>: đưa đơn vị về như X. Nếu X tính bằng mili-giây thì V(X) tính bằng mili-giây<sup>2</sup> còn σ lại tính bằng mili-giây.</li>
<li><strong>Điều kiện áp dụng:</strong> PMF hợp lệ; μ phải là kỳ vọng <em>của chính bảng đó</em>. V(X) ≥ 0 luôn luôn; V(X) = 0 chỉ khi X luôn bằng đúng một giá trị.</li>
</ul>
<p><strong>Vì sao bình phương mà không phải trị tuyệt đối?</strong> Ba lý do, từ dễ tới sâu: (1) bình phương làm mọi độ lệch không âm, lại phạt lệch xa nặng hơn; (2) V(X) có công thức tắt đẹp và các luật biến đổi gọn (mục 4), trị tuyệt đối thì không; (3) bình phương gắn với một sự thật đẹp: nếu bạn muốn đoán một con số c cho X sao cho <em>sai số bình phương trung bình</em> bé nhất, thì c tốt nhất chính là μ, và sai số nhỏ nhất đó đúng bằng V(X). Chương trình 04 ở trên in tiếp bảng này: đoán c = 0, 1, 1.5, 1.6, 1.7, 2, 3 và đo E((X − c)²); giá trị bé nhất 0.8400 nằm đúng ở c = 1.6 = μ. Cột cuối chứng tỏ E((X − c)²) = V(X) + (μ − c)²: đoán lệch khỏi μ bao nhiêu thì cộng thêm đúng bình phương mức lệch đó.</p>
<p><strong>Liên tưởng đời thường.</strong> Hai quán cà phê gần ký túc xá đều có thời gian chờ trung bình 5 phút. Quán A lúc nào cũng khoảng 5 phút; quán B có hôm 1 phút, có hôm 20 phút, nhưng trung bình vẫn 5 phút. Cùng μ, nhưng V(B) lớn hơn rất nhiều. Bạn có tiết học lúc 7h30 thì chọn quán nào? Trung bình giống nhau, nhưng bạn cần phương sai bé.</p>
<div class="formula"><span class="lbl">Công thức tắt cho phương sai (Montgomery 3.4)</span>V(X) = E(X²) − μ² = Σ x² · f(x) − μ²<br>(bình phương từng giá trị rồi lấy kỳ vọng, trừ đi bình phương của kỳ vọng)</div>
<p><strong>Chứng minh từng dòng</strong> (để biết vì sao đúng, không phải học vẹt): khai triển (x − μ)² = x² − 2μx + μ², nhân với f(x) rồi cộng hết lại:</p>
<ol>
<li>Σ (x − μ)² f(x) = Σ x² f(x) − 2μ · Σ x f(x) + μ² · Σ f(x).</li>
<li>Nhưng Σ x f(x) = μ (định nghĩa) và Σ f(x) = 1 (PMF), nên vế phải = E(X²) − 2μ · μ + μ² · 1.</li>
<li>Gộp lại: E(X²) − 2μ² + μ² = <strong>E(X²) − μ²</strong>. ∎</li>
</ol>
<p>Ghi nhớ bằng lời: "trung bình của bình phương trừ bình phương của trung bình". Vì V(X) ≥ 0 nên E(X²) ≥ μ² luôn đúng; E(X²) chỉ bằng μ² khi X không ngẫu nhiên.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Bảng f(x)</span><span class="lz-v">Nguyên liệu: giá trị x và xác suất (bài 3.3)</span></div>
<div class="lz-layer"><span class="lz-k">E(X) = Σ x f(x)</span><span class="lz-v">Tâm / trung bình dài hạn — "X ở đâu"</span></div>
<div class="lz-layer"><span class="lz-k">E(X²) = Σ x² f(x)</span><span class="lz-v">Cột phụ: trung bình của bình phương, tính bằng bảng</span></div>
<div class="lz-layer"><span class="lz-k">V(X) = E(X²) − μ²</span><span class="lz-v">Độ xoè — "X dao động bao nhiêu quanh tâm"</span></div>
<div class="lz-layer"><span class="lz-k">σ = √V(X)</span><span class="lz-v">Cùng đơn vị với X, dùng để nói bằng lời ("lệch khoảng σ")</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên trừ μ² (hoặc trừ μ thay vì μ²).</strong> Với ví dụ 1, E(X²) = 3.4000 nhưng V(X) = 3.4000 − 1.6000² = 0.8400. Đề thi hay đặt phương án nhiễu đúng bằng E(X²) = 3.4000, hoặc E(X²) − μ = 1.8000. Quy tắc cứu: phương sai không bao giờ âm và thường nhỏ hơn E(X²); nếu ra số âm là chắc chắn sai ở chỗ nào đó.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng hàm variance của Python/Excel cho bảng PMF.</strong> <code>statistics.variance</code> và hàm VAR.S của Excel chia cho n − 1, dành cho <em>dữ liệu mẫu</em> (bài 5.3). V(X) của một PMF chia theo <em>xác suất</em> f(x), không chia n − 1. Với bảng xác suất hãy tự tính Σ x² f(x) − μ² như trong bài này.</p></div>
<p><strong>Nếu… thì sao? — sự kiện hiếm mà khủng.</strong> Trong x² mỗi giá trị lớn được bình phương, nên một giá trị rất lớn dù xác suất nhỏ vẫn đẩy V(X) lên rất mạnh. Ví dụ 2 (bảo hiểm) sẽ cho thấy: 1% vụ bồi thường 10 000 chỉ cộng 100 vào kỳ vọng nhưng cộng 1 000 000 vào E(Y²). Đó là lý do bảo hiểm và kỹ thuật độ tin cậy luôn nhìn <em>cả</em> μ lẫn σ.</p>

<h3>3. E(h(X)): kỳ vọng của một hàm của X</h3>
<p>Nhiều bài hỏi không phải E(X) mà là kỳ vọng của một đại lượng <em>suy ra</em> từ X: lợi nhuận = 500 − X, chi phí = 120 · X, bình phương X². Tin vui: không cần dựng PMF mới, chỉ cần thay x bằng h(x) trong công thức cũ.</p>
<div class="formula"><span class="lbl">Kỳ vọng của hàm h(X) (Montgomery 3.4)</span>E(h(X)) = Σ h(x) · f(x)<br>Ví dụ: E(X²) = Σ x² · f(x) ; E(1/X) = Σ (1/x) · f(x)</div>
<ul>
<li><strong>h(x)</strong>: giá trị của đại lượng mới khi X nhận x.</li>
<li><strong>f(x)</strong>: vẫn là xác suất của x (không đổi), vì "X = x" và "h(X) = h(x)" xảy ra cùng nhau.</li>
<li><strong>Điều kiện:</strong> áp dụng cho <em>mọi</em> h; nhưng nhớ E(h(X)) <strong>nói chung không bằng</strong> h(E(X)). Chỉ khi h là hàm bậc nhất (h(x) = ax + b) thì hai cái bằng nhau (mục 4).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "bỏ E vào trong hàm".</strong> E(X²) ≠ (E(X))² (chênh nhau đúng V(X), xem công thức tắt), và E(1/X) ≠ 1/E(X) (ví dụ 3 dưới đây cho 1/3 so với 3/11). Chỉ riêng hàm bậc nhất mới "đi xuyên" qua E được. Mẹo: thấy h có bình phương, nghịch đảo, căn, logarit thì phải tính Σ h(x) f(x) từng dòng.</p></div>

<h3>4. Biến đổi tuyến tính: E(aX + b) và V(aX + b) = a²V(X)</h3>
<p>Đổi đơn vị (nghìn đồng ra đồng), trừ phí cố định, đổi °C sang °F — tất cả đều có dạng Y = aX + b với a, b là hằng số. Ta không cần dựng lại bảng cho Y, chỉ cần hai luật:</p>
<div class="formula"><span class="lbl">Luật biến đổi tuyến tính (hệ quả của Montgomery 3.4)</span>E(aX + b) = a · E(X) + b<br>V(aX + b) = a² · V(X)<br>σ<sub>Y</sub> = |a| · σ<sub>X</sub> với Y = aX + b</div>
<ul>
<li><strong>a</strong>: hệ số nhân (có thể âm hoặc phân số); <strong>b</strong>: số cộng thêm.</li>
<li><strong>E</strong>: nhân a và cộng b, "đi theo" X như một giá trị bình thường.</li>
<li><strong>V</strong>: b <em>biến mất</em>; a bị <em>bình phương</em>. |a| đọc "giá trị tuyệt đối của a" (bỏ dấu âm).</li>
<li><strong>Điều kiện:</strong> a và b phải là hằng số (không ngẫu nhiên).</li>
</ul>
<p><strong>Chứng minh E:</strong> E(aX + b) = Σ (ax + b) f(x) = a · Σ x f(x) + b · Σ f(x) = a · μ + b · 1. <strong>Chứng minh V:</strong> giá trị trung bình của Y = aX + b là aμ + b, nên Y − E(Y) = (aX + b) − (aμ + b) = a(X − μ). Bình phương ra a²(X − μ)², lấy kỳ vọng: V(Y) = a² · V(X). Dòng giữa cho thấy vì sao b mất: cộng b vào mọi giá trị chỉ <em>dời cả bảng</em>, không làm nó xoè thêm.</p>
<p><strong>Trực giác bằng đời thường.</strong> Cả lớp lệch điểm nhau 1 điểm; thầy cộng thêm 2 điểm cho tất cả (b = 2): điểm trung bình tăng 2 nhưng độ chênh giữa các bạn không đổi. Nếu thầy nhân điểm lên 1.5 lần (a = 1.5): khoảng cách giữa các bạn cũng phóng to 1.5 lần, nên độ lệch chuẩn nhân 1.5 và phương sai nhân 1.5² = 2.25. Đổi °C sang °F (F = 1.8C + 32) thì phương sai nhân 1.8² = 3.24 và số 32 không ảnh hưởng.</p>
<table>
<thead><tr><th>Biến đổi Y</th><th>E(Y)</th><th>V(Y)</th><th>σ<sub>Y</sub></th></tr></thead>
<tbody>
<tr><td>Y = X + b (dời)</td><td>E(X) + b</td><td>V(X)</td><td>σ</td></tr>
<tr><td>Y = aX (co giãn, a &gt; 0)</td><td>a · E(X)</td><td>a² · V(X)</td><td>a · σ</td></tr>
<tr><td>Y = −X (lật dấu)</td><td>−E(X)</td><td>V(X)</td><td>σ</td></tr>
<tr><td>Y = aX + b</td><td>a · E(X) + b</td><td>a² · V(X)</td><td>|a| · σ</td></tr>
<tr><td>Y = b (hằng số)</td><td>b</td><td>0</td><td>0</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — V(aX + b) = a · V(X) + b.</strong> Sai hai chỗ: hệ số là a² (không phải a), và b không xuất hiện. Với a = −2, b = 5 và V(X) = 3: đúng là (−2)² · 3 = 12; còn −2 · 3 + 5 = −1 là số âm — phương sai không thể âm, báo động ngay. Đề thi rất hay đặt phương án nhiễu là 2 · 3 = 6 và 5 + 4 · 3 = 17.</p></div>
<div class="callout warn"><strong>Hai thứ không được lẫn:</strong> luật E(aX + b) = aE(X) + b đúng cho <em>mọi</em> biến; còn E(h(X)) = h(E(X)) <em>chỉ</em> đúng khi h bậc nhất. Khi đề cho "E(X) = 8" rồi hỏi E(X²) thì không thể suy ra 64; cần thêm V(X): E(X²) = V(X) + 64.</div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đề cho bảng f(x) và hỏi E(X)?</div><div class="lz-nsub">Σ x · f(x). Kiểm tổng f = 1 trước.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Hỏi V(X) hoặc σ?</div><div class="lz-nsub">Tính E(X) trước, thêm cột x² · f(x), V = E(X²) − μ². σ = √V.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Hỏi về Y = aX + b (lợi nhuận, đổi đơn vị)?</div><div class="lz-nsub">Dùng luật: E(Y) = aE(X) + b, V(Y) = a²V(X). Không dựng bảng mới.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Hỏi E của hàm khác (X², 1/X, …)?</div><div class="lz-nsub">Σ h(x) · f(x), từng dòng. Không "bỏ E vào trong hàm".</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Cho E(X) và E(X²), hỏi V(X)?</div><div class="lz-nsub">V = E(X²) − μ². Đọc kỹ cái nào là E(X), cái nào là E(X²).</div></div></div>
</div>

<h3>✍ Ví dụ tính tay</h3>
<p><strong>Ví dụ 1 (cơ bản) — số bug trong một pull request.</strong> <em>Đề:</em> "The number of bugs X found by a code reviewer in one pull request has the probability distribution f(0) = 0.1, f(1) = 0.4, f(2) = 0.3, f(3) = 0.2. Find E(X), V(X) and the standard deviation of X." (Số bug X mà reviewer tìm thấy trong một pull request có phân phối như trên. Tìm E(X), V(X), độ lệch chuẩn.) <em>Nhận diện:</em> "find the mean / variance / standard deviation" của biến rời rạc cho bằng bảng → dùng E(X) = Σ x f(x) và V(X) = E(X²) − μ². Ở đây dữ liệu là số giả định để học.</p>
<div class="formula"><span class="lbl">Chọn công thức</span>μ = Σ x f(x) ; E(X²) = Σ x² f(x) ; V(X) = E(X²) − μ² ; σ = √V(X)</div>
<ol>
<li>Kiểm tổng: 0.1 + 0.4 + 0.3 + 0.2 = 1 (hợp lệ).</li>
<li>μ = 0 · 0.1 + 1 · 0.4 + 2 · 0.3 + 3 · 0.2 = 0 + 0.4 + 0.6 + 0.6 = 1.6.</li>
<li>E(X²) = 0² · 0.1 + 1² · 0.4 + 2² · 0.3 + 3² · 0.2 = 0 + 0.4 + 1.2 + 1.8 = 3.4.</li>
<li>V(X) = 3.4 − 1.6² = 3.4 − 2.56 = 0.84.</li>
<li>Kiểm bằng định nghĩa: (0 − 1.6)² · 0.1 + (1 − 1.6)² · 0.4 + (2 − 1.6)² · 0.3 + (3 − 1.6)² · 0.2 = 0.256 + 0.144 + 0.048 + 0.392 = 0.84.</li>
<li>σ = √0.84 ≈ 0.9165.</li>
</ol>
<p><strong>E(X) = 1.6; V(X) = 0.8400; σ ≈ 0.9165.</strong> Kết luận: trung bình mỗi pull request có 1.6 bug, và số bug thường lệch khỏi 1.6 khoảng 0.92 bug.</p>
<pre><code class="language-python"># Ví dụ 1 / Example 1: số bug tìm thấy trong một pull request / bugs found in one pull request
f = {0: 0.1, 1: 0.4, 2: 0.3, 3: 0.2}
print("sum f =", f"{sum(f.values()):.4f}")
print("x   f(x)   x*f(x)  (x-mu)^2  (x-mu)^2*f(x)")
mu = sum(x * p for x, p in f.items())          # E(X) = sum x*f(x)
for x, p in f.items():
    print(f"{x}   {p:.2f}   {x * p:.2f}    {(x - mu) ** 2:.2f}      {(x - mu) ** 2 * p:.3f}")
print(f"E(X) = {mu:.4f}")
ex2 = sum(x ** 2 * p for x, p in f.items())    # E(X^2) = sum x^2*f(x)
print(f"E(X^2) = {ex2:.4f}")
print(f"V(X) = E(X^2) - mu^2 = {ex2:.4f} - {mu ** 2:.4f} = {ex2 - mu ** 2:.4f}")
v_def = sum((x - mu) ** 2 * p for x, p in f.items())   # định nghĩa / definition
print(f"V(X) by definition = {v_def:.4f}")
print(f"sigma = sqrt(V(X)) = {v_def ** 0.5:.4f}")</code></pre>
<div class="out">sum f = 1.0000
x   f(x)   x*f(x)  (x-mu)^2  (x-mu)^2*f(x)
0   0.10   0.00    2.56      0.256
1   0.40   0.40    0.36      0.144
2   0.30   0.60    0.16      0.048
3   0.20   0.60    1.96      0.392
E(X) = 1.6000
E(X^2) = 3.4000
V(X) = E(X^2) - mu^2 = 3.4000 - 2.5600 = 0.8400
V(X) by definition = 0.8400
sigma = sqrt(V(X)) = 0.9165</div>
<p><strong>Ví dụ 2 (trung bình) — bảo hiểm, E(h(X)) và V(aX + b).</strong> <em>Đề:</em> "An insurer sells a yearly policy for a premium of 500 (thousand VND). The payout Y (thousand VND) is 0 with probability 0.95, 2000 with probability 0.04 and 10000 with probability 0.01. Find the expected profit per policy G = 500 − Y and its standard deviation." (Phí 500 nghìn đồng/năm; tiền bồi thường Y nhận 0, 2000, 10000 với xác suất 0.95, 0.04, 0.01. Tìm lợi nhuận kỳ vọng mỗi hợp đồng G = 500 − Y và độ lệch chuẩn.) <em>Nhận diện:</em> "expected profit" + "standard deviation" của một đại lượng <em>suy ra</em> từ Y → G có dạng aY + b với a = −1, b = 500; dùng luật biến đổi tuyến tính. (Số giả định, không phải số liệu của một hãng thật.)</p>
<div class="formula"><span class="lbl">Chọn công thức</span>E(G) = −E(Y) + 500 ; V(G) = (−1)² · V(Y) = V(Y)</div>
<ol>
<li>E(Y) = 0 · 0.95 + 2000 · 0.04 + 10000 · 0.01 = 0 + 80 + 100 = 180.</li>
<li>E(G) = 500 − 180 = <strong>320</strong> (nghìn đồng mỗi hợp đồng).</li>
<li>E(Y²) = 0 + 2000² · 0.04 + 10000² · 0.01 = 160 000 + 1 000 000 = 1 160 000.</li>
<li>V(Y) = 1 160 000 − 180² = 1 160 000 − 32 400 = 1 127 600.</li>
<li>V(G) = (−1)² · V(Y) = 1 127 600 (phí cố định 500 không làm đổi độ nảy).</li>
<li>σ<sub>G</sub> = √1 127 600 ≈ 1061.8851 (nghìn đồng).</li>
<li>Lỗ khi G &lt; 0, tức Y &gt; 500, tức Y = 2000 hoặc 10000: P = 0.04 + 0.01 = 0.05.</li>
</ol>
<p><strong>E(G) = 320 nghìn đồng; σ<sub>G</sub> ≈ 1061.8851 nghìn đồng.</strong> Kết luận: mỗi hợp đồng lãi trung bình 320, nhưng độ nảy gấp hơn 3 lần mức lãi (1061.9 so với 320) và cứ 20 hợp đồng có khoảng 1 hợp đồng lỗ. Bán 1000 hợp đồng, lãi kỳ vọng 320 000 nghìn đồng — nhờ luật số lớn, đây là con số mà công ty bảo hiểm thực sự "nhắm" tới.</p>
<pre><code class="language-python"># Ví dụ 2 / Example 2: bảo hiểm: Y = tiền bồi thường (nghìn đồng), phí 500 / insurance: Y = payout (thousand VND), premium 500
f = {0: 0.95, 2000: 0.04, 10000: 0.01}
premium = 500
ey = sum(y * p for y, p in f.items())
ey2 = sum(y ** 2 * p for y, p in f.items())
vy = ey2 - ey ** 2
print(f"E(Y) = {ey:.4f}")
print(f"E(Y^2) = {ey2:.4f}")
print(f"V(Y) = {vy:.4f}   sigma_Y = {vy ** 0.5:.4f}")
# lợi nhuận một hợp đồng: G = h(Y) = 500 - Y / profit of one contract
eg = sum((premium - y) * p for y, p in f.items())      # E(h(Y)) = sum h(y)*f(y)
print(f"E(G) = sum (500 - y)*f(y) = {eg:.4f}")
print(f"check: 500 - E(Y) = {premium - ey:.4f}")
mg = eg
vg = sum(((premium - y) - mg) ** 2 * p for y, p in f.items())
print(f"V(G) by definition = {vg:.4f}   (V(Y) = {vy:.4f}, a = -1 so a^2 = 1)")
loss = sum(p for y, p in f.items() if premium - y &lt; 0)
print(f"P(G &lt; 0) = {loss:.4f}")
print(f"1000 contracts: expected profit = {1000 * eg:.1f} thousand VND")</code></pre>
<div class="out">E(Y) = 180.0000
E(Y^2) = 1160000.0000
V(Y) = 1127600.0000   sigma_Y = 1061.8851
E(G) = sum (500 - y)*f(y) = 320.0000
check: 500 - E(Y) = 320.0000
V(G) by definition = 1127600.0000   (V(Y) = 1127600.0000, a = -1 so a^2 = 1)
P(G &lt; 0) = 0.0500
1000 contracts: expected profit = 320000.0 thousand VND</div>
<p><strong>Ví dụ 3 (nâng cao, ngang đề FE) — tìm hằng số c, E, V, biến đổi, hàm 1/X.</strong> <em>Đề:</em> "Let X have probability mass function f(x) = c · x for x = 1, 2, 3, 4, 5. Find c, E(X), V(X), and then E(4X − 3), V(4X − 3) and E(1/X)." (X có PMF f(x) = c · x với x = 1..5. Tìm c, E(X), V(X), rồi E(4X − 3), V(4X − 3), E(1/X).) <em>Nhận diện:</em> "probability mass function" + hằng số c → dùng Σ f = 1 trước (bài 3.3); "4X − 3" → luật tuyến tính; "1/X" → không tuyến tính, phải tính Σ h(x) f(x).</p>
<div class="formula"><span class="lbl">Chọn công thức</span>Σ f = 1 ; μ = Σ x f(x) ; V = E(X²) − μ² ; E(aX + b) = aμ + b ; V(aX + b) = a²V ; E(1/X) = Σ (1/x) f(x)</div>
<ol>
<li>Σ f = c(1 + 2 + 3 + 4 + 5) = 15c = 1 nên <strong>c = 1/15</strong>.</li>
<li>E(X) = Σ x · x/15 = (1 + 4 + 9 + 16 + 25)/15 = 55/15 = 11/3 ≈ 3.6667.</li>
<li>E(X²) = Σ x² · x/15 = (1 + 8 + 27 + 64 + 125)/15 = 225/15 = 15.</li>
<li>V(X) = 15 − (11/3)² = 15 − 121/9 = (135 − 121)/9 = 14/9 ≈ 1.5556; σ = √(14/9) ≈ 1.2472.</li>
<li>E(4X − 3) = 4 · 11/3 − 3 = 44/3 − 9/3 = 35/3 ≈ 11.6667.</li>
<li>V(4X − 3) = 4² · 14/9 = 16 · 14/9 = 224/9 ≈ 24.8889.</li>
<li>E(1/X) = Σ (1/x) · x/15 = (1 + 1 + 1 + 1 + 1)/15 = 5/15 = 1/3 ≈ 0.3333; trong khi 1/E(X) = 3/11 ≈ 0.2727.</li>
</ol>
<p><strong>c = 1/15; E(X) ≈ 3.6667; V(X) ≈ 1.5556; E(4X − 3) ≈ 11.6667; V(4X − 3) ≈ 24.8889; E(1/X) ≈ 0.3333.</strong> Kết luận: giá trị lớn có nhiều trọng số hơn nên μ nằm lệch về phía 5 (3.6667 &gt; 3); luật tuyến tính cho đáp số mà không phải dựng bảng mới; và E(1/X) ≠ 1/E(X) nên "bỏ E vào trong hàm" sai ngay với h không tuyến tính.</p>
<pre><code class="language-python">from fractions import Fraction

# Ví dụ 3 / Example 3: f(x) = x/15 với x = 1, 2, 3, 4, 5 / for x = 1..5
f = {x: Fraction(x, 15) for x in range(1, 6)}
print("sum f =", sum(f.values()))
ex = sum(x * p for x, p in f.items())
ex2 = sum(x ** 2 * p for x, p in f.items())
vx = ex2 - ex ** 2
print(f"E(X) = {ex} = {float(ex):.4f}")
print(f"E(X^2) = {ex2} = {float(ex2):.4f}")
print(f"V(X) = {vx} = {float(vx):.4f}")
print(f"sigma = {float(vx) ** 0.5:.4f}")
# Y = 4X - 3
ey = 4 * ex - 3
vy = 16 * vx
print(f"E(4X - 3) = 4*E(X) - 3 = {ey} = {float(ey):.4f}")
print(f"V(4X - 3) = 16*V(X) = {vy} = {float(vy):.4f}")
# kiểm bằng định nghĩa trên Y / check by definition on Y
m = sum((4 * x - 3) * p for x, p in f.items())
v = sum(((4 * x - 3) - m) ** 2 * p for x, p in f.items())
print(f"direct: E(Y) = {float(m):.4f}, V(Y) = {float(v):.4f}")
# h(X) = 1/X không tuyến tính: E(h(X)) khác h(E(X)) / h not linear
e_inv = sum(Fraction(1, x) * p for x, p in f.items())
print(f"E(1/X) = {e_inv} = {float(e_inv):.4f}")
print(f"1/E(X) = {1 / ex} = {float(1 / ex):.4f}  (not equal!)")</code></pre>
<div class="out">sum f = 1
E(X) = 11/3 = 3.6667
E(X^2) = 15 = 15.0000
V(X) = 14/9 = 1.5556
sigma = 1.2472
E(4X - 3) = 4*E(X) - 3 = 35/3 = 11.6667
V(4X - 3) = 16*V(X) = 224/9 = 24.8889
direct: E(Y) = 11.6667, V(Y) = 24.8889
E(1/X) = 1/3 = 0.3333
1/E(X) = 3/11 = 0.2727  (not equal!)</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Hai chương trình tổng hợp dưới đây không chỉ kiểm công thức mà còn cho bạn <em>thấy</em> hai ý cốt lõi: luật biến đổi đúng khi vét cạn, và trung bình mẫu thật sự tiến về E(X). Lưu từng đoạn vào tệp (ví dụ <code>vet_can.py</code>) rồi chạy <code>python3 vet_can.py</code> (Mac) hoặc <code>py vet_can.py</code> (Windows). Cần Python 3, chỉ dùng thư viện chuẩn.</p>
<p><strong>A. Vét cạn: hai xúc xắc.</strong> Liệt kê cả 36 kết cục (mỗi kết cục khả năng như nhau), đặt X = tổng hai mặt. Ta tính E, V trực tiếp từ 36 kết cục rồi kiểm luật E(2X − 3) = 2 · 7 − 3 = 11 và V(2X − 3) = 4 · V(X). Cũng thấy E(X²) = 54.8333 khác (E(X))² = 49.</p>
<pre><code class="language-python">from itertools import product

# Hai xúc xắc: vét cạn 36 kết cục / two dice: exhaustive 36 outcomes
outs = [a + b for a, b in product(range(1, 7), repeat=2)]    # X = tổng / X = sum
n = len(outs)
print("outcomes:", n)
ex = sum(outs) / n
ex2 = sum(x ** 2 for x in outs) / n
print(f"E(X) = {ex:.4f}")
print(f"E(X^2) = {ex2:.4f}   (E(X))^2 = {ex ** 2:.4f}   different!")
print(f"V(X) = {ex2 - ex ** 2:.4f}   (35/6 = {35 / 6:.4f})")
# Y = 2X - 3
ys = [2 * x - 3 for x in outs]
ey = sum(ys) / n
vy = sum((y - ey) ** 2 for y in ys) / n
print(f"E(2X - 3) direct = {ey:.4f}   formula 2*7 - 3 = {2 * 7 - 3}")
print(f"V(2X - 3) direct = {vy:.4f}   formula 4*V(X) = {4 * (35 / 6):.4f}")
# E(X1 + X2) = E(X1) + E(X2)
e1 = sum(range(1, 7)) / 6
print(f"E(one die) = {e1:.4f}; E(sum) = {2 * e1:.4f}")</code></pre>
<div class="out">outcomes: 36
E(X) = 7.0000
E(X^2) = 54.8333   (E(X))^2 = 49.0000   different!
V(X) = 5.8333   (35/6 = 5.8333)
E(2X - 3) direct = 11.0000   formula 2*7 - 3 = 11
V(2X - 3) direct = 23.3333   formula 4*V(X) = 23.3333
E(one die) = 3.5000; E(sum) = 7.0000</div>
<p><strong>B. Mô phỏng: luật số lớn.</strong> Dùng <code>random.seed(291)</code> để kết quả lặp lại. Game A: xúc xắc công bằng, E(X) = 3.5. Game B: roulette Mỹ (38 ô: 1–36, 0 và 00), cược một con số, thắng trả 35 ăn 1 nên lãi +35 với xác suất 1/38, thua −1 với xác suất 37/38. Kỳ vọng E = 35 · (1/38) + (−1) · (37/38) = −2/38 ≈ −0.0526 mỗi 1 đơn vị cược: cược hoài thì nhà cái thắng. Hãy nhìn hàng n = 10, 100: trung bình mẫu còn nhảy lung tung (roulette ở n = 100 còn dương 0.4400!) — đó là lý do người chơi "may mắn một đêm" tưởng mình thắng được. Chỉ tới n lớn mới thấy −0.05.</p>
<pre><code class="language-python">import random

random.seed(291)

# Luật số lớn: trung bình mẫu tiến về E(X) / law of large numbers
def sample_mean(values, weights, n):
    return sum(random.choices(values, weights, k=n)) / n

print("Game A: fair die, E(X) = 3.5")
print("n        sample mean   |mean - 3.5|")
for n in (10, 100, 1000, 10000, 100000):
    m = sample_mean([1, 2, 3, 4, 5, 6], [1] * 6, n)
    print(f"{n:&lt;8} {m:.4f}        {abs(m - 3.5):.4f}")

# Roulette Mỹ, cược một số: +35 với xác suất 1/38, -1 với xác suất 37/38 / American roulette, one number
vals = [35, -1]
w = [1, 37]
e = (35 * 1 + (-1) * 37) / 38
ex2 = (35 ** 2 * 1 + 1 * 37) / 38
print(f"Game B: roulette, E = {e:.4f}, V = {ex2 - e ** 2:.4f}, sigma = {(ex2 - e ** 2) ** 0.5:.4f}")
print("n        sample mean")
for n in (10, 100, 1000, 10000, 100000, 1000000):
    print(f"{n:&lt;8} {sample_mean(vals, w, n):.4f}")

# Phương sai của 100 000 lần tung (chia n) cũng tiến về V(X) / variance of the rolls (÷n) also approaches V(X)
xs = random.choices([1, 2, 3, 4, 5, 6], k=100000)
m = sum(xs) / len(xs)
v = sum((x - m) ** 2 for x in xs) / len(xs)
print(f"die, n = 100000: variance of the 100 000 rolls (÷n) = {v:.4f}, V(X) = 35/12 = {35 / 12:.4f}")</code></pre>
<div class="out">Game A: fair die, E(X) = 3.5
n        sample mean   |mean - 3.5|
10       4.2000        0.7000
100      3.5200        0.0200
1000     3.5180        0.0180
10000    3.5332        0.0332
100000   3.4978        0.0022
Game B: roulette, E = -0.0526, V = 33.2078, sigma = 5.7626
n        sample mean
10       -1.0000
100      0.4400
1000     0.1880
10000    -0.0028
100000   -0.0496
1000000  -0.0536
die, n = 100000: variance of the 100 000 rolls (÷n) = 2.9128, V(X) = 35/12 = 2.9167</div>
<p>Đọc kết quả: cột "sample mean" tiến dần về E(X), nhưng không tiến đều đặn — vẫn có lúc n lớn hơn mà sai lệch lại lớn hơn một chút (xúc xắc ở n = 10000 lệch 0.0332 trong khi n = 1000 lệch 0.0180). Luật số lớn chỉ hứa <em>xu hướng</em> khi n tăng, không hứa mỗi bước đều gần hơn. Dòng cuối: phương sai của 100 000 lần tung (chia n, không phải n − 1; với n lớn thế này hai cách gần như trùng nhau) xấp xỉ V(X) = 35/12 ≈ 2.9167.</p>
<p><strong>Góc kẻ xấu / sự cố thật — tính kỳ vọng như một kẻ tấn công.</strong> Kẻ lừa đảo cũng làm đúng bài này: gửi hàng loạt tin nhắn giả mạo (phishing) tốn gần như 0 đồng mỗi tin; chỉ cần xác suất một người sập bẫy dù rất nhỏ, kỳ vọng lợi nhuận E = p · (số tiền chiếm được) − chi phí vẫn dương, nên chúng làm mãi. Phòng thủ nhắm vào chính công thức đó: làm p nhỏ hơn (bật xác thực hai lớp, quen nhận ra link lạ) và làm chi phí/rủi ro của kẻ xấu lớn hơn. Cùng logic ấy giải thích vì sao nhà cái luôn thắng về dài hạn (E &lt; 0 cho người chơi, mục B): từng ván là ngẫu nhiên, nhưng cả đêm thì không.</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p><strong>(a) Các dạng câu của phần này trong PT/FE</strong> (rút từ đề thật, nói định tính): (1) cho bảng phân phối của X rồi hỏi <em>phương sai</em> hoặc độ lệch chuẩn (có đề cho xác suất 3 giá trị 1, 2, 3 và hỏi "variance of the probability distribution"); (2) cho E(X) và E(X²), hỏi V(X) (đề cho hai con số, trừ đúng một phép); (3) cho phân phối đều rời rạc rồi hỏi kỳ vọng ngược để tìm tham số b, hoặc hỏi một bội của V(X) như "3V(X)" (công thức đều học ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-5-deu-nhi-thuc">bài 3.5</a>, nhưng luật V(aX) = a²V(X) của bài này dùng ngay); (4) hỏi kỳ vọng của biến "hợp đồng / trò chơi" với tiền thưởng và phí; (5) các câu mean của phân phối có tên (nhị thức, siêu bội) chỉ là áp dụng công thức của bài sau. Phương án nhiễu thường là: E(X²) thay cho V(X), σ thay cho V, quên nhân a², cộng thêm b vào phương sai, chia đều không trọng số.</p>
<p><strong>Từ khoá báo hiệu trong đề:</strong> "expected value / mean of X" → E(X); "variance of X" → V(X); "standard deviation" → σ = √V (đừng dừng ở V); "expected profit / expected gain" → E(h(X)) với h = thu − chi; "E(X) = …, E(X²) = …" → công thức tắt; "find 3V(X)" hay "V(2X + 1)" → a²V(X).</p>
<p><strong>(b) Câu trắc nghiệm kiểu đề thật</strong> (số khác đề thật; chương trình <code>08-de.py</code> kiểm mọi đáp số):</p>
<pre><code class="language-python"># Đáp số các câu trong mục Đề thi hay hỏi / answers of the exam-style questions
# Câu 1: phương sai từ bảng / variance from a table
f = {0: 0.2, 1: 0.5, 2: 0.3}
mu = sum(x * p for x, p in f.items())
ex2 = sum(x ** 2 * p for x, p in f.items())
print(f"Q1: E(X) = {mu:.4f}, E(X^2) = {ex2:.4f}, V(X) = {ex2 - mu ** 2:.4f}, sigma = {(ex2 - mu ** 2) ** 0.5:.4f}")
# Câu 2: V(5 - 2X) với V(X) = 3, E(X) = 8
print(f"Q2: V(5 - 2X) = {(-2) ** 2 * 3}; E(5 - 2X) = {5 - 2 * 8}; wrong: 2*3 = {2 * 3}, 5 + 4*3 = {5 + 4 * 3}")
# Câu 3: trò xúc xắc, phí 2 / dice game with fee 2
prize = {10: 1 / 6, 3: 2 / 6, 0: 3 / 6}
e_prize = sum(k * p for k, p in prize.items())
print(f"Q3: E(prize) = {e_prize:.4f}, E(net) = {e_prize - 2:.4f}")
print(f"    wrong: forgot fee {e_prize:.4f}; unweighted mean of prizes minus fee {(10 + 3 + 0) / 3 - 2:.4f}; (10+3)/6 - 2 = {(10 + 3) / 6 - 2:.4f}")
# Câu 4: đều trên 1..9, V(2X)
xs = range(1, 10)
m = sum(xs) / 9
v = sum((x - m) ** 2 for x in xs) / 9
print(f"Q4: E(X) = {m:.4f}, V(X) = {v:.4f}, V(2X) = {4 * v:.4f}, wrong 2V = {2 * v:.4f}, 4*sigma = {4 * v ** 0.5:.4f}")
# Câu 5: sigma từ E(X), E(X^2)
print(f"Q5: V(X) = {109 - 10 ** 2}, sigma = {(109 - 10 ** 2) ** 0.5:.4f}, wrong sqrt(109) = {109 ** 0.5:.4f}")
# Câu 6: E(X^2)
g = {1: 0.2, 2: 0.5, 3: 0.3}
m = sum(x * p for x, p in g.items())
print(f"Q6: E(X) = {m:.4f}, E(X^2) = {sum(x ** 2 * p for x, p in g.items()):.4f}, (E(X))^2 = {m ** 2:.4f}, unweighted = {(1 + 4 + 9) / 3:.4f}")</code></pre>
<div class="out">Q1: E(X) = 1.1000, E(X^2) = 1.7000, V(X) = 0.4900, sigma = 0.7000
Q2: V(5 - 2X) = 12; E(5 - 2X) = -11; wrong: 2*3 = 6, 5 + 4*3 = 17
Q3: E(prize) = 2.6667, E(net) = 0.6667
    wrong: forgot fee 2.6667; unweighted mean of prizes minus fee 2.3333; (10+3)/6 - 2 = 0.1667
Q4: E(X) = 5.0000, V(X) = 6.6667, V(2X) = 26.6667, wrong 2V = 13.3333, 4*sigma = 10.3280
Q5: V(X) = 9, sigma = 3.0000, wrong sqrt(109) = 10.4403
Q6: E(X) = 2.1000, E(X^2) = 4.9000, (E(X))^2 = 4.4100, unweighted = 4.6667</div>
<p><strong>Câu 1.</strong> The probability distribution of X is f(0) = 0.2, f(1) = 0.5, f(2) = 0.3. The variance V(X) is: A. 1.7000 · B. 0.4900 · C. 1.2100 · D. 0.7000.<br><strong>Đáp án: B.</strong> E(X) = 0.5 + 0.6 = 1.1; E(X²) = 0.5 + 1.2 = 1.7; V = 1.7 − 1.1² = 0.4900. <em>Vì sao nhiễu hấp dẫn:</em> A là E(X²) (quên trừ μ²), C là μ² = 1.21, D là σ = 0.7 (đề hỏi V, không phải σ).</p>
<p><strong>Câu 2.</strong> E(X) = 8 and V(X) = 3. The variance of 5 − 2X is: A. −12 · B. 6 · C. 12 · D. 17.<br><strong>Đáp án: C.</strong> V(5 − 2X) = (−2)² · 3 = 12; số 5 không ảnh hưởng. <em>Nhiễu:</em> B = 2 · 3 (quên bình phương), D = 5 + 4 · 3 (cộng b vào phương sai), A = −12 (quên rằng (−2)² = 4 dương; phương sai không thể âm).</p>
<p><strong>Câu 3.</strong> A game costs 2 (thousand VND) to play. Roll a fair die: a 6 pays 10; a 4 or 5 pays 3; otherwise nothing. The expected net gain per play is: A. 2.6667 · B. 2.3333 · C. 0.1667 · D. 0.6667.<br><strong>Đáp án: D.</strong> Thưởng kỳ vọng = 10 · 1/6 + 3 · 2/6 = 16/6 ≈ 2.6667; lãi ròng = 2.6667 − 2 = 0.6667. <em>Nhiễu:</em> A quên trừ phí 2; B lấy trung bình không trọng số (0 + 3 + 10)/3 rồi trừ phí; C tính "4 hoặc 5" chỉ là 1/6 (quên rằng đó là hai mặt). Từ khoá "expected net gain" nhắc trừ phí.</p>
<p><strong>Câu 4.</strong> X takes the values 1, 2, …, 9, each with probability 1/9. Then V(2X) equals: A. 26.6667 · B. 13.3333 · C. 6.6667 · D. 10.3280.<br><strong>Đáp án: A.</strong> E(X) = 5; E(X²) = 285/9 = 31.6667; V(X) = 31.6667 − 25 = 6.6667; V(2X) = 4 · 6.6667 = 26.6667. <em>Nhiễu:</em> B = 2V (quên bình phương hệ số), C = V(X) (quên nhân), D = 4σ ≈ 10.3280 (nhân a² cho σ thay vì a² cho V).</p>
<p><strong>Câu 5.</strong> Given E(X) = 10 and E(X²) = 109, the standard deviation of X is: A. 9.0000 · B. 10.4403 · C. 3.0000 · D. 99.0000.<br><strong>Đáp án: C.</strong> V = 109 − 10² = 9; σ = √9 = 3. <em>Nhiễu:</em> A là V (dừng trước khi lấy căn), B = √109 (căn thẳng E(X²)), D = 109 − 10 (trừ μ thay vì μ²).</p>
<p><strong>Câu 6.</strong> X takes the values 1, 2, 3 with probabilities 0.2, 0.5, 0.3. Then E(X²) equals: A. 4.4100 · B. 4.9000 · C. 4.6667 · D. 2.1000.<br><strong>Đáp án: B.</strong> E(X²) = 1 · 0.2 + 4 · 0.5 + 9 · 0.3 = 0.2 + 2 + 2.7 = 4.9. <em>Nhiễu:</em> A = (E(X))² = 2.1² (bỏ E vào trong hàm), C = (1 + 4 + 9)/3 (không trọng số), D = E(X) = 2.1.</p>
<p><strong>(c) Mẹo làm nhanh và cách tự kiểm.</strong> Luôn lập bảng ba cột x, f(x), x · f(x) rồi thêm cột x² · f(x): đề thường cho 3–5 giá trị nên chưa đến một phút. Tự kiểm: (1) μ nằm giữa giá trị nhỏ nhất và lớn nhất; (2) V(X) ≥ 0, và V(X) ≤ (khoảng cách lớn nhất tới μ)²; (3) σ cùng cỡ với "độ rộng điển hình" của bảng: bảng 0–3 thì σ khoảng 1, không thể là 10; (4) V(aX + b): đáp số phải không âm và có hệ số a²; (5) mọi E(h(X)) phải qua cột Σ h(x) f(x), không bỏ E vào trong hàm.</p>
<p><strong>(d) Bẫy hay sai:</strong> quên trừ μ²; dừng ở V khi đề hỏi σ; nhân a thay vì a² cho phương sai; cộng b vào phương sai; chia đều không trọng số; dùng VAR.S/<code>statistics.variance</code> cho bảng PMF; quên trừ phí khi hỏi "net gain".</p>

<h3>Ở công ty làm thế nào</h3>
<p>Ví dụ trên web của bạn (cuongthai.com, mọi số là <strong>số giả định</strong>): gọi X là số lần hệ thống phải retry một request khi gọi dịch vụ ngoài, với f(0) = 0.90, f(1) = 0.07, f(2) = 0.02, f(3) = 0.01. Mỗi retry thêm 120 ms. Chương trình dưới đây tính kỳ vọng và độ nảy của thời gian thêm T = 120X (luật V(aX) = a²V(X)) và số retry mỗi ngày nếu có 100 000 request (số giả định).</p>
<pre><code class="language-python"># Thực chiến / in practice: số lần retry mỗi request (số giả định) / retries per request (assumed numbers)
f = {0: 0.90, 1: 0.07, 2: 0.02, 3: 0.01}
ex = sum(x * p for x, p in f.items())
ex2 = sum(x ** 2 * p for x, p in f.items())
vx = ex2 - ex ** 2
print(f"E(X) = {ex:.4f} retries per request")
print(f"V(X) = {vx:.4f}, sigma = {vx ** 0.5:.4f}")
ms = 120    # mỗi retry thêm 120 ms / each retry adds 120 ms
print(f"extra time T = 120*X: E(T) = {ms * ex:.2f} ms, V(T) = {ms ** 2 * vx:.2f} ms^2, sigma_T = {ms * vx ** 0.5:.2f} ms")
reqs = 100000
print(f"{reqs} requests/day: expected retries = {reqs * ex:.1f}")
print(f"P(X &gt;= 1) = {1 - f[0]:.2f}  but E(X) = {ex:.2f}: rare is not the same as negligible")</code></pre>
<div class="out">E(X) = 0.1400 retries per request
V(X) = 0.2204, sigma = 0.4695
extra time T = 120*X: E(T) = 16.80 ms, V(T) = 3173.76 ms^2, sigma_T = 56.34 ms
100000 requests/day: expected retries = 14000.0
P(X &gt;= 1) = 0.10  but E(X) = 0.14: rare is not the same as negligible</div>
<p>Đọc kết quả: E(T) ≈ 16.8 ms nghe nhỏ; nhưng 10% request phải retry ít nhất một lần, và độ lệch chuẩn 56.34 ms lớn hơn gấp 3 lần mức trung bình — nghĩa là <em>trung bình che khuất đuôi dài</em>. Vì vậy các đội vận hành báo cáo thêm phân vị p95 (95% request nhanh hơn mức đó) chứ không chỉ trung bình. Tính ở công ty: dữ liệu thật nằm trong log hoặc bảng, bạn dùng Excel <code>SUMPRODUCT(x, f)</code> cho E(X) và <code>SUMPRODUCT(x, x, f)</code> cho E(X²); với bảng thống kê đếm sẵn trong SQL thì <code>SUM(x * cnt) / SUM(cnt)</code> cho trung bình. Ước lượng chi phí (số retry mỗi ngày × chi phí mỗi retry) là phép nhân E với số lượng — nhờ luật số lớn, con số tổng khá ổn định dù từng request thì ngẫu nhiên.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Thời gian phản hồi trung bình của API là 120 ms, vậy người dùng ổn chưa?"</strong> Trả lời: chưa đủ — trung bình là E(X), nó không cho biết độ nảy. Tôi sẽ xem thêm độ lệch chuẩn và phân vị p95/p99, vì vài request rất chậm kéo trải nghiệm xuống nhưng gần như không đổi trung bình (cùng lý do giá trị hiếm mà lớn đẩy V(X) lên mạnh).</li>
<li><strong>"Xúc xắc có kỳ vọng 3.5 nhưng không bao giờ ra 3.5, vậy kỳ vọng nghĩa là gì?"</strong> Trả lời: kỳ vọng là trung bình dài hạn khi lặp lại nhiều lần (luật số lớn), cũng là trọng tâm của bảng xác suất; nó không bắt buộc là một giá trị khả dĩ của một lần.</li>
<li><strong>"Vì sao phương sai dùng bình phương, và tại sao V(2X) = 4V(X)?"</strong> Trả lời: bình phương làm mọi độ lệch dương và phạt lệch xa nặng; tính luật V(aX) = a²V(X) vì khoảng cách giữa các giá trị phóng to a lần nên bình phương khoảng cách phóng to a² lần; cộng hằng số chỉ dời, không đổi V.</li>
</ul>

<h3>★ Nâng cao / ngoài giáo trình (không thi)</h3>
<ul>
<li><strong>Nghịch lý St. Petersburg.</strong> Tung đồng xu tới khi ra mặt ngửa đầu tiên; nếu ở lần tung thứ k thì thưởng 2<sup>k</sup>. Mỗi số hạng trong Σ x f(x) bằng 2<sup>k</sup> · (1/2)<sup>k</sup> = 1, cộng mãi thì kỳ vọng "vô hạn" — E(X) không tồn tại ở dạng số hữu hạn. Chương trình dưới đây cho thấy cắt ở K lần thì E bằng K, và trung bình mẫu không chịu ổn định: n = 100 ra 50.60 do có vài lần trúng thưởng lớn, n lớn hơn lại thấp hơn. Điều kiện ngầm của luật số lớn là E(X) hữu hạn; đây là phản ví dụ.</li>
</ul>
<pre><code class="language-python">import random

random.seed(7)

# Nghịch lý St. Petersburg: tung đồng xu tới khi ra mặt ngửa; ngửa ở lần k thì nhận 2^k / toss until first head, first head at toss k pays 2^k
# Mỗi số hạng 2^k * (1/2)^k = 1, nên cộng tới K lần cho K / each term equals 1
for K in (10, 20, 30):
    print(f"E truncated at {K} tosses = {sum(2 ** k * 0.5 ** k for k in range(1, K + 1)):.1f}")

def play():
    k = 1
    while random.random() &lt; 0.5:    # chưa ngửa / tails, toss again
        k += 1
    return 2 ** k

print("n        sample mean")
total = 0
n = 0
for target in (100, 10000, 1000000):
    while n &lt; target:
        total += play()
        n += 1
    print(f"{n:&lt;8} {total / n:.2f}")</code></pre>
<div class="out">E truncated at 10 tosses = 10.0
E truncated at 20 tosses = 20.0
E truncated at 30 tosses = 30.0
n        sample mean
100      50.60
10000    22.69
1000000  19.76</div>
<ul>
<li><strong>Tổng nhiều biến.</strong> Với tổng X + Y luôn có E(X + Y) = E(X) + E(Y) (kiểm ở chương trình 05: 3.5 + 3.5 = 7). Phương sai thì chỉ cộng được khi X và Y <em>độc lập</em>; Montgomery bàn kỹ ở Chương 5 (không có trong FLM nên không thi); bài 3.5 trở đi dùng ý này một cách ngầm để suy ra μ = np của nhị thức.</li>
<li><strong>Bất đẳng thức Chebyshev (ngoài giáo trình).</strong> Với mọi X có phương sai hữu hạn, P(|X − μ| ≥ kσ) ≤ 1/k². Nghĩa là σ thật sự kiểm soát độ xoè: rất ít xác suất nằm cách μ nhiều σ. Bạn sẽ gặp lại tinh thần này ở khoảng tin cậy.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Số lần đăng nhập sai của một người dùng trong ứng dụng đồ án SWP391 của bạn là X, với f(0) = 0.60, f(1) = 0.25, f(2) = 0.10, f(3) = 0.05 (số giả định). <strong>Tính tay trên giấy trước:</strong> kiểm tổng f = 1, tính E(X), E(X²), V(X), σ.</li>
<li>Hệ thống tính "điểm rủi ro" Y = 10X + 5. Tính E(Y), V(Y), σ<sub>Y</sub> bằng luật biến đổi (không dựng bảng mới).</li>
<li>Viết đoạn Python (tham khảo chương trình dưới đây) và so với giấy. Rồi thử đổi f(3) thành 0.15 (bớt f(0) đi 0.10): đoán trước E và V tăng hay giảm, rồi chạy kiểm.</li>
<li>Tự bịa một trò chơi của bạn (phí vào cửa, các mức thưởng, xác suất) và tính lãi kỳ vọng mỗi lượt; kết luận có nên chơi không, cả khi E &gt; 0 nhưng σ rất lớn.</li>
</ol>
<p><strong>Đạt khi:</strong> chương trình in <code>E(X) = 0.6000, E(X^2) = 1.1000, V(X) = 0.7400, sigma = 0.8602</code> và <code>E(Y) = 11.0000, V(Y) = 74.0000</code> trùng với phần tính tay (E(X) = 0.25 + 0.20 + 0.15 = 0.60; E(X²) = 0.25 + 0.40 + 0.45 = 1.10; V = 1.10 − 0.36 = 0.74; V(Y) = 100 · 0.74 = 74).</p></div>
<pre><code class="language-python"># Thực hành: số lần đăng nhập sai của một người dùng (số giả định) / failed logins per user (assumed)
f = {0: 0.60, 1: 0.25, 2: 0.10, 3: 0.05}
mu = sum(x * p for x, p in f.items())
ex2 = sum(x ** 2 * p for x, p in f.items())
v = ex2 - mu ** 2
print(f"E(X) = {mu:.4f}, E(X^2) = {ex2:.4f}, V(X) = {v:.4f}, sigma = {v ** 0.5:.4f}")
print(f"Y = 10X + 5: E(Y) = {10 * mu + 5:.4f}, V(Y) = {100 * v:.4f}, sigma_Y = {10 * v ** 0.5:.4f}")</code></pre>
<div class="out">E(X) = 0.6000, E(X^2) = 1.1000, V(X) = 0.7400, sigma = 0.8602
Y = 10X + 5: E(Y) = 11.0000, V(Y) = 74.0000, sigma_Y = 8.6023</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Expected value / mean (kỳ vọng, trung bình)</span><span class="v">μ = E(X) = Σ x f(x); trung bình dài hạn, trọng tâm của bảng xác suất.</span></div>
<div class="kv"><span class="k">Variance (phương sai)</span><span class="v">V(X) = Σ (x − μ)² f(x) = E(X²) − μ²; độ nảy quanh trung bình, luôn ≥ 0.</span></div>
<div class="kv"><span class="k">Standard deviation (độ lệch chuẩn)</span><span class="v">σ = √V(X); cùng đơn vị với X.</span></div>
<div class="kv"><span class="k">Weighted average (trung bình có trọng số)</span><span class="v">trung bình mà mỗi giá trị tính theo tỉ trọng; GPA theo tín chỉ là ví dụ.</span></div>
<div class="kv"><span class="k">Linear transformation (biến đổi tuyến tính)</span><span class="v">Y = aX + b; E(Y) = aE(X) + b, V(Y) = a²V(X).</span></div>
<div class="kv"><span class="k">Law of large numbers (luật số lớn)</span><span class="v">trung bình mẫu tiến về E(X) khi số lần lặp tăng.</span></div>
<div class="kv"><span class="k">Expected profit / net gain (lợi nhuận kỳ vọng)</span><span class="v">E(thu − chi); nhớ trừ phí.</span></div>
<div class="kv"><span class="k">Moment E(X²) (mô-men bậc hai)</span><span class="v">kỳ vọng của X²; cột phụ để tính V(X).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>E(X) = Σ x f(x) là trung bình có trọng số, là trọng tâm của bảng xác suất và là số mà trung bình thực tế tiến tới khi lặp mãi; nó không nhất thiết là giá trị X nhận được.</li>
<li>V(X) = Σ (x − μ)² f(x) đo độ nảy quanh μ; công thức tắt V(X) = E(X²) − μ² (chứng minh bằng khai triển và Σ f = 1); σ = √V(X) cùng đơn vị với X.</li>
<li>E(h(X)) = Σ h(x) f(x); nói chung E(h(X)) ≠ h(E(X)) (như E(X²) ≠ μ², E(1/X) ≠ 1/μ), chỉ hàm bậc nhất mới "đi xuyên" qua E.</li>
<li>E(aX + b) = aE(X) + b; V(aX + b) = a²V(X): hằng số cộng b không đổi phương sai, hệ số a bị bình phương, σ nhân |a|.</li>
<li>Trò chơi và bảo hiểm: lãi kỳ vọng = E(thu − chi) nhớ trừ phí; kỳ vọng dương chưa đủ, phải xem cả σ, nhất là khi có sự kiện hiếm mà khủng.</li>
<li>Tự kiểm: μ nằm giữa min và max, V ≥ 0, σ cùng cỡ với độ rộng bảng, và kiểm lại bằng vài dòng Python.</li>
</ul>
<p>📌 Đọc thêm và luyện đề:</p>
<a class="link-card" href="/exam?course=MAS291" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAS291</span><span class="lc-sub">Luyện đề PT/FE thật; làm các câu tính kỳ vọng, phương sai và đối chiếu với dạng trong bài này.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Expected_value" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Expected value (Wikipedia)</span><span class="lc-sub">Định nghĩa kỳ vọng, tính chất tuyến tính, lịch sử bài toán chia tiền cược; đọc để quen thuật ngữ tiếng Anh.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Variance" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Variance (Wikipedia)</span><span class="lc-sub">Định nghĩa, công thức tắt E(X²) − μ² và tính chất V(aX + b) = a²V(X).</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">statistics — Python docs</span><span class="lc-sub">Phân biệt variance (chia n − 1, cho mẫu) với pvariance (chia n, cho tổng thể); đừng dùng cho bảng PMF.</span></span>
</a>
<a class="link-card" href="/courses/math-for-ml/learn?lessonSlug=math-ml-8-4-bien-ngau-nhien" target="_blank" rel="noopener">
  <span class="lc-ico">🧮</span>
  <span class="lc-body"><span class="lc-title">Toán cho ML — Biến ngẫu nhiên, kỳ vọng và phương sai</span><span class="lc-sub">Cùng nền tảng nhưng theo hướng học máy (bài 8.4); học sâu hơn sau môn này.</span></span>
</a>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-5-deu-nhi-thuc" target="_blank" rel="noopener">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Bài 3.5 — Phân phối đều rời rạc và nhị thức</span><span class="lc-sub">Bài kế tiếp: các phân phối có tên, với μ và σ² viết sẵn theo công thức của bài này.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.5 — Discrete uniform and binomial distributions|||3.5 — Phân phối đều rời rạc và phân phối nhị thức",
      slug: "mas291-d3-5-deu-nhi-thuc",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Đều rời rạc a..b (μ, σ²), phép thử Bernoulli, 3 điều kiện và công thức nhị thức, ít nhất/nhiều nhất/từ a đến b bằng CDF, bảng và Excel BINOM.DIST, kiểm bằng Python.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 3 · Lesson 3.5 · Montgomery sections 3.5 (discrete uniform) &amp; 3.6 (binomial) — FLM Chapter 3 (sessions 9–16)</span>
<h2>The binomial counts "successes" in n identical independent trials — the uniform distribution is when every value is equally likely</h2>
<p class="lead">The first two named distributions of the course. The <strong>discrete uniform</strong> distribution: every value a, a + 1, …, b has the same probability — like a die. The <strong>binomial</strong> distribution: count the "successes" in n independent trials, each succeeding with the same probability p — like the number of failed requests among 20. After this lesson you can tell when the binomial applies (3 conditions), compute P(X = x), P(X ≥ k) and P(a ≤ X ≤ b) by hand through the CDF, read "at least / at most / between" in an English exam question, use a table or Excel BINOM.DIST, and check everything with Python.</p>
<div class="callout ok"><strong>This part matches:</strong> Montgomery &amp; Runger sections <strong>3.5</strong> (Discrete Uniform Distribution) and <strong>3.6</strong> (Binomial Distribution) — in the FLM syllabus <strong>Chapter 3, sessions 9–16</strong>, CLO3. Section numbers can shift by one between printings, so go by the <em>title</em>. Needed first: PMF/CDF tables (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-3-pmf-cdf">lesson 3.3</a>), mean and variance and the rule V(aX + b) = a²V(X) (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-4-ky-vong-phuong-sai">lesson 3.4</a>), independent events (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-6-doc-lap">lesson 2.6</a>). <strong>Not taught here:</strong> waiting for the first success (geometric — <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-6-hinh-hoc-nhi-thuc-am">lesson 3.6</a>), sampling without replacement (hypergeometric — <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-7-sieu-boi">lesson 3.7</a>), counting rare events (Poisson — <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-8-poisson">lesson 3.8</a>). Montgomery's notation: <strong>f(x)</strong> is the PMF, <strong>F(x) = P(X ≤ x)</strong> the CDF, <strong>V(X)</strong> the variance.</div>

<h3>0. Read the symbols before the lesson</h3>
<div class="kv-grid">
<div class="kv"><span class="k">n</span><span class="v">the number of trials — or, for the uniform distribution, the number of possible values. The context tells which.</span></div>
<div class="kv"><span class="k">p</span><span class="v">the probability of "success" in ONE trial, 0 ≤ p ≤ 1. Then 1 − p is the probability of failure.</span></div>
<div class="kv"><span class="k">C(n, x)</span><span class="v">read "n choose x" = n! / (x!(n − x)!): the number of ways to choose x positions out of n. The symbol ! is the factorial: 5! = 5·4·3·2·1 = 120, and 0! = 1. Python: <code>math.comb(n, x)</code>.</span></div>
<div class="kv"><span class="k">X ~ Bin(n, p)</span><span class="v">read "X has a binomial distribution with parameters n and p". The tilde ~ means "is distributed as".</span></div>
<div class="kv"><span class="k">p<sup>x</sup></span><span class="v">p to the power x: p multiplied by itself x times. p<sup>0</sup> = 1.</span></div>
<div class="kv"><span class="k">F(x)</span><span class="v">the CDF = P(X ≤ x) (lesson 3.3): add f(0) + f(1) + … + f(x). The main tool for "at least / at most / between".</span></div>
<div class="kv"><span class="k">a, b</span><span class="v">in the uniform distribution: the smallest and largest value (integers, a ≤ b).</span></div>
<div class="kv"><span class="k">Σ</span><span class="v">read "sigma": add them all up, like the loop <code>total += …</code>.</span></div>
</div>

<h3>1. The discrete uniform distribution: all values equally likely</h3>
<p>Roll a die: six faces 1, 2, …, 6, each with probability 1/6. Pick a random roll number in a class of 40: each number has probability 1/40. That is the discrete uniform distribution — "uniform" means <em>no value is favoured</em>. In code, <code>random.randint(a, b)</code> is exactly this.</p>
<div class="formula"><span class="lbl">Discrete uniform on a, a + 1, …, b (Montgomery 3.5)</span>n = b − a + 1 &nbsp;(number of values) &nbsp;&nbsp; f(x) = 1 / n &nbsp;for x = a, a + 1, …, b<br>μ = E(X) = (a + b) / 2<br>σ² = V(X) = ((b − a + 1)² − 1) / 12 = (n² − 1) / 12</div>
<ul>
<li><strong>a, b</strong>: the smallest and largest value; the values are <em>every consecutive integer</em> from a to b.</li>
<li><strong>n = b − a + 1</strong>: count the values. From 5 to 14 there are 14 − 5 + 1 = 10 values (not 9: the classic fence-post error).</li>
<li><strong>μ = (a + b)/2</strong>: the midpoint of the two ends — right because the table is symmetric, so the balance point is in the middle.</li>
<li><strong>When it applies:</strong> values exactly 1 apart and equally likely. If the values are spaced differently (2, 4, 6, 8) do not plug into the formula directly: change variable or list them.</li>
</ul>
<p><strong>Intuition for μ.</strong> The two end values a and b carry equal "weight"; the pair (a + 1, b − 1) too; every pair averages (a + b)/2. The table is symmetric about the middle, so the balance point is the middle.</p>
<p><strong>Intuition for σ² (derived from what you know).</strong> Shift the axis: let Y = X − a + 1, so Y runs 1, 2, …, n. By lesson 3.4, adding a constant does not change the variance, so V(X) = V(Y). For Y: E(Y) = (n + 1)/2 and E(Y²) = (1² + 2² + … + n²)/n = (n + 1)(2n + 1)/6 (using the sum of squares 1² + … + n² = n(n + 1)(2n + 1)/6). Put into the shortcut V = E(Y²) − μ²: (n + 1)(2n + 1)/6 − (n + 1)²/4 = (n + 1)[2(2n + 1) − 3(n + 1)]/12 = (n + 1)(n − 1)/12 = (n² − 1)/12. The program below checks by <em>actually listing</em> many pairs (a, b), and shows the trap: (b − a)²/12 is the formula of the <em>continuous</em> uniform (lesson 4.6) and gives a different number.</p>
<pre><code class="language-python"># Đều rời rạc: kiểm công thức bằng cách liệt kê / discrete uniform: check formulas by listing
def deu(a, b):
    xs = list(range(a, b + 1))
    n = len(xs)
    mu = sum(xs) / n
    v = sum((x - mu) ** 2 for x in xs) / n
    return n, mu, v

print("a   b   n   mu(list)  (a+b)/2   V(list)   ((b-a+1)^2-1)/12")
for a, b in [(1, 6), (0, 9), (5, 14), (3, 12), (1, 15), (10, 10)]:
    n, mu, v = deu(a, b)
    print(f"{a:&lt;3} {b:&lt;3} {n:&lt;3} {mu:&lt;9.4f} {(a + b) / 2:&lt;9.4f} {v:&lt;9.4f} {((b - a + 1) ** 2 - 1) / 12:.4f}")

# Vì sao (n^2 - 1)/12: dịch về 1..n rồi dùng tổng bình phương / why: shift to 1..n and use sum of squares
n = 10
ex2 = sum(k * k for k in range(1, n + 1)) / n
print(f"n = {n}: E(Y^2) = {ex2:.4f} = (n+1)(2n+1)/6 = {(n + 1) * (2 * n + 1) / 6:.4f}")
print(f"V = E(Y^2) - mu^2 = {ex2 - ((n + 1) / 2) ** 2:.4f} = (n^2-1)/12 = {(n * n - 1) / 12:.4f}")
# Cạm bẫy: công thức của biến LIÊN TỤC / trap: the continuous-uniform formula
a, b = 3, 12
print(f"discrete 3..12: {((b - a + 1) ** 2 - 1) / 12:.4f}   continuous (b-a)^2/12: {(b - a) ** 2 / 12:.4f}")</code></pre>
<div class="out">a   b   n   mu(list)  (a+b)/2   V(list)   ((b-a+1)^2-1)/12
1   6   6   3.5000    3.5000    2.9167    2.9167
0   9   10  4.5000    4.5000    8.2500    8.2500
5   14  10  9.5000    9.5000    8.2500    8.2500
3   12  10  7.5000    7.5000    8.2500    8.2500
1   15  15  8.0000    8.0000    18.6667   18.6667
10  10  1   10.0000   10.0000   0.0000    0.0000
n = 10: E(Y^2) = 38.5000 = (n+1)(2n+1)/6 = 38.5000
V = E(Y^2) - mu^2 = 8.2500 = (n^2-1)/12 = 8.2500
discrete 3..12: 8.2500   continuous (b-a)^2/12: 6.7500</div>
<p>The two V columns agree to 4 decimals on every row. Note that only <em>how many values</em> there are (n) matters for the variance — 3..12, 5..14 and 0..9 all have n = 10, hence the same V = 8.25. Where the block sits does not matter, only its width.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Discrete uniform a..b</span><span class="lz-v">n = b − a + 1 values, each 1/n; μ = (a + b)/2; σ² = (n² − 1)/12</span></div>
<div class="lz-layer"><span class="lz-k">Bernoulli(p)</span><span class="lz-v">one trial, 2 outcomes (1 = success, 0 = failure); μ = p; σ² = p(1 − p)</span></div>
<div class="lz-layer"><span class="lz-k">Binomial Bin(n, p)</span><span class="lz-v">add n independent Bernoulli trials with the same p; μ = np; σ² = np(1 − p)</span></div>
<div class="lz-layer"><span class="lz-k">Next lessons</span><span class="lz-v">geometric/negative binomial (wait for success), hypergeometric (no replacement), Poisson (counts in time)</span></div>
</div>
<p><strong>What if…?</strong> If n doubles (the width doubles), σ² grows about 4 times (the n² in the formula) — the standard deviation doubles, as expected when you stretch the table by 2. If n = 1 (a = b), σ² = 0: there is a single value, nothing left to fluctuate. <strong>Everyday:</strong> a load balancer picks 1 of 5 servers at random (numbered 1..5): each has probability 1/5, the "average server number" is 3, σ² = (25 − 1)/12 = 2. <strong>The attacker's view:</strong> wherever a system uses random numbers (tokens, OTP codes, ticket numbers), an attacker only needs to know it is <em>uniform</em> over how many values: a 6-digit OTP is uniform over 1 000 000 values, each guess hits with probability 1/1 000 000 — which is why a system must limit the number of attempts (see the practice section).</p>

<h3>2. Bernoulli trials and the three conditions of the binomial</h3>
<p>A <strong>Bernoulli trial</strong> is one attempt with only <em>two</em> outcomes: success or failure, with P(success) = p. The name comes from Jacob Bernoulli, who proved the law of large numbers for sequences of such trials in <em>Ars Conjectandi</em> (published in 1713). Examples: a request succeeds/fails; a component passes/fails; a user clicks/does not click; a bit is 1/0.</p>
<p>"Success" is just a label for <em>the thing you are counting</em>, not something good: if the question counts defective parts, then "defective" is the "success" and p is the probability of a defect.</p>
<p>The variable X = <strong>the number of successes in n trials</strong> is binomial if three conditions hold (Montgomery) — plus n fixed in advance:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Condition 0</span><span class="lz-t">n is fixed</span><span class="lz-d">You know in advance you do exactly n trials (not "try until…").</span></div>
<div class="lz-step"><span class="lz-k">Condition 1</span><span class="lz-t">Two outcomes</span><span class="lz-d">Each trial is either a success or a failure.</span></div>
<div class="lz-step"><span class="lz-k">Condition 2</span><span class="lz-t">Independent</span><span class="lz-d">One result does not change the probability of another.</span></div>
<div class="lz-step"><span class="lz-k">Condition 3</span><span class="lz-t">p is constant</span><span class="lz-d">Every trial has the same success probability p.</span></div>
<div class="lz-step"><span class="lz-k">Conclusion</span><span class="lz-t">X ~ Bin(n, p)</span><span class="lz-d">If any condition fails ⇒ do not use the binomial.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "without replacement" is not binomial.</strong> Draw 5 cards from a 52-card deck and count hearts: the first card changes the probability of the next (not independent), so it is NOT binomial but hypergeometric (lesson 3.7). The keyword in the exam: <em>"without replacement"</em> is the alarm bell; <em>"with replacement"</em> is independent, use the binomial. Exception: a small sample from a very large population barely changes anything between draws and the binomial is a good approximation (the program in the 🐍 section shows how close the two columns get as the population grows).</p></div>
<p><strong>Everyday:</strong> you open 8 pull requests in your SWP391 project; each passes CI on the first run with probability 0.7 (assumed number), independently: binomial with n = 8, p = 0.7. By contrast, "the number of F5 presses until the page loads" has no fixed n → geometric (lesson 3.6); "the number of 5xx errors per hour" has no clear n → Poisson (lesson 3.8).</p>

<h3>3. The binomial formula — and why it looks like this</h3>
<div class="formula"><span class="lbl">Binomial X ~ Bin(n, p) (Montgomery 3.6)</span>f(x) = P(X = x) = C(n, x) · p<sup>x</sup> · (1 − p)<sup>n−x</sup> &nbsp;for x = 0, 1, …, n<br>C(n, x) = n! / (x! (n − x)!)<br>μ = E(X) = np &nbsp;&nbsp; σ² = V(X) = np(1 − p) &nbsp;&nbsp; σ = √(np(1 − p))</div>
<ul>
<li><strong>x</strong>: the number of successes, from 0 to n.</li>
<li><strong>p<sup>x</sup></strong>: the probability of x successes (independent ⇒ multiply).</li>
<li><strong>(1 − p)<sup>n−x</sup></strong>: the probability that the other n − x trials all fail.</li>
<li><strong>C(n, x)</strong>: how many <em>arrangements</em> place x successes among n positions.</li>
<li><strong>Conditions:</strong> the three conditions of section 2. Note that np(1 − p) is the variance; σ needs a square root: a question asking for the "standard deviation" answered with np(1 − p) is wrong.</li>
</ul>
<p><strong>Intuition — count the sequences.</strong> Take n = 3, p = 0.3. Write all 8 sequences of S (success)/F (failure). The specific sequence SFS has probability 0.3 · 0.7 · 0.3 = 0.3<sup>2</sup> · 0.7 (multiply because independent). <em>Every</em> sequence with exactly 2 S's has the same probability p<sup>2</sup>(1 − p)<sup>1</sup> (order does not change a product). How many such sequences? C(3, 2) = 3 (choose 2 of the 3 positions for the S's). So P(X = 2) = 3 · 0.3<sup>2</sup> · 0.7. That is exactly the formula: <em>(number of sequences) × (probability of each sequence)</em>. The program lists them all so you can see it:</p>
<pre><code class="language-python"># Đếm chuỗi thành công/thất bại: n = 3, p = 0.3 / listing S-F sequences: n = 3, p = 0.3
from itertools import product
from math import comb
n, p = 3, 0.3
tot = {}
print("sequence  x  probability")
for seq in product("SF", repeat=n):
    x = seq.count("S")
    pr = p ** x * (1 - p) ** (n - x)
    tot[x] = tot.get(x, 0) + pr
    print(f"{''.join(seq)}       {x}  {pr:.4f}")
print("x  sequences  P(X = x) by listing  C(n,x) p^x (1-p)^(n-x)")
for x in range(n + 1):
    print(f"{x}  {comb(n, x)}          {tot[x]:.4f}               {comb(n, x) * p ** x * (1 - p) ** (n - x):.4f}")
print(f"sum of P = {sum(tot.values()):.4f}")
# X = tổng n biến Bernoulli: kiểm np và np(1-p) / X = sum of n Bernoulli: check np, np(1-p)
mu = sum(x * q for x, q in tot.items())
v = sum((x - mu) ** 2 * q for x, q in tot.items())
print(f"mu = {mu:.4f} (np = {n * p:.4f}),  V = {v:.4f} (np(1-p) = {n * p * (1 - p):.4f})")
print(f"one Bernoulli: E = p = {p:.4f}, V = p(1-p) = {p * (1 - p):.4f}")</code></pre>
<div class="out">sequence  x  probability
SSS       3  0.0270
SSF       2  0.0630
SFS       2  0.0630
SFF       1  0.1470
FSS       2  0.0630
FSF       1  0.1470
FFS       1  0.1470
FFF       0  0.3430
x  sequences  P(X = x) by listing  C(n,x) p^x (1-p)^(n-x)
0  1          0.3430               0.3430
1  3          0.4410               0.4410
2  3          0.1890               0.1890
3  1          0.0270               0.0270
sum of P = 1.0000
mu = 0.9000 (np = 0.9000),  V = 0.6300 (np(1-p) = 0.6300)
one Bernoulli: E = p = 0.3000, V = p(1-p) = 0.2100</div>
<p>The column "P(X = x) by listing" (add the probabilities of sequences with the same x) matches the formula digit for digit, and sums to 1. The last two lines check μ and V straight from the table: μ = 0.9 = np, V = 0.63 = np(1 − p).</p>
<p><strong>Intuition for μ = np and σ² = np(1 − p).</strong> X is the <em>sum</em> of n Bernoulli variables I<sub>1</sub> + I<sub>2</sub> + … + I<sub>n</sub> (I<sub>k</sub> = 1 if trial k succeeds, 0 if it fails). Each I<sub>k</sub> has E = 1·p + 0·(1 − p) = p and V = E(I²) − p² = p − p² = p(1 − p). The mean of a sum is the sum of the means, so E(X) = n·p; because the trials are independent, variances add too: V(X) = n·p(1 − p) (these two facts about sums are accepted here — Montgomery proves them in the multi-variable chapter, outside the FLM syllabus — and were checked above by listing). In words: flip 100 fair coins, expect 50 heads, variance 100 · 0.5 · 0.5 = 25, σ = 5.</p>
<p><strong>What if…?</strong> (1) <em>Swap p for 1 − p</em>: counting "failures" instead of "successes" gives X' = n − X, the table is mirrored. (2) <em>p = 0.5</em>: the table is symmetric and np(1 − p) is the largest possible for that n (n/4). (3) <em>p near 0 or 1</em>: the table piles up at one end, skewed, small variance (little uncertainty because the outcome is nearly certain). (4) <em>n grows</em>: μ grows like n but σ only like √n, so relative to μ the table gets "sharper" — the seed of the normal approximation (de Moivre 1733, see lesson 4.8). The next program draws three Bin(10, p) tables in characters and checks the mirror property and the variance.</p>
<pre><code class="language-python"># Hình dạng Bin(10, p) / shape of Bin(10, p)
from math import comb
n = 10
def pmf(p):
    return [comb(n, x) * p ** x * (1 - p) ** (n - x) for x in range(n + 1)]
for p in (0.2, 0.5, 0.8):
    print(f"--- n = {n}, p = {p}:  mu = {n * p:.1f}, V = {n * p * (1 - p):.2f}")
    for x, q in enumerate(pmf(p)):
        print(f"{x:&gt;2} " + "#" * round(q * 100) + f" {q:.4f}")
a, b = pmf(0.2), pmf(0.8)
print("mirror check: f(x; p=0.2) = f(10 - x; p=0.8) for all x:", all(abs(a[x] - b[n - x]) &lt; 1e-12 for x in range(n + 1)))
print("p     np(1-p) with n = 10")
for p in (0.1, 0.3, 0.5, 0.7, 0.9):
    print(f"{p:&lt;5} {n * p * (1 - p):.2f}")</code></pre>
<div class="out">--- n = 10, p = 0.2:  mu = 2.0, V = 1.60
 0 ########### 0.1074
 1 ########################### 0.2684
 2 ############################## 0.3020
 3 #################### 0.2013
 4 ######### 0.0881
 5 ### 0.0264
 6 # 0.0055
 7  0.0008
 8  0.0001
 9  0.0000
10  0.0000
--- n = 10, p = 0.5:  mu = 5.0, V = 2.50
 0  0.0010
 1 # 0.0098
 2 #### 0.0439
 3 ############ 0.1172
 4 ##################### 0.2051
 5 ######################### 0.2461
 6 ##################### 0.2051
 7 ############ 0.1172
 8 #### 0.0439
 9 # 0.0098
10  0.0010
--- n = 10, p = 0.8:  mu = 8.0, V = 1.60
 0  0.0000
 1  0.0000
 2  0.0001
 3  0.0008
 4 # 0.0055
 5 ### 0.0264
 6 ######### 0.0881
 7 #################### 0.2013
 8 ############################## 0.3020
 9 ########################### 0.2684
10 ########### 0.1074
mirror check: f(x; p=0.2) = f(10 - x; p=0.8) for all x: True
p     np(1-p) with n = 10
0.1   0.90
0.3   2.10
0.5   2.50
0.7   2.10
0.9   0.90</div>
<p>At p = 0.2 the table is right-skewed (long tail to large x), at p = 0.5 it is symmetric about 5, at p = 0.8 it is the mirror image of p = 0.2 (the line "mirror check: True"). The variance np(1 − p) = 2.50 at p = 0.5 and shrinks on both sides.</p>

<h3>4. "At least", "at most", "between": always turn into the CDF</h3>
<p>The exam rarely asks for exactly P(X = x). It usually asks for a <em>range</em>. The one trick: convert everything to <strong>F(x) = P(X ≤ x)</strong> — because tables and Excel both give F. For integer variables (lesson 3.3): "&lt; k" equals "≤ k − 1", and "&gt; k" equals "≥ k + 1".</p>
<table>
<thead><tr><th>Keyword in the exam</th><th>Meaning</th><th>Notation</th><th>Using F</th></tr></thead>
<tbody>
<tr><td>exactly x</td><td>equal to x</td><td>P(X = x)</td><td>F(x) − F(x − 1), or the formula f(x)</td></tr>
<tr><td>at most k / no more than k / k or fewer</td><td>up to and including k</td><td>P(X ≤ k)</td><td>F(k)</td></tr>
<tr><td>fewer than k / less than k</td><td>strictly below k</td><td>P(X &lt; k)</td><td>F(k − 1)</td></tr>
<tr><td>at least k / no fewer than k / k or more</td><td>k and above</td><td>P(X ≥ k)</td><td>1 − F(k − 1)</td></tr>
<tr><td>more than k / greater than k / exceeds k</td><td>strictly above k</td><td>P(X &gt; k)</td><td>1 − F(k)</td></tr>
<tr><td>between a and b (inclusive)</td><td>from a to b, both ends included</td><td>P(a ≤ X ≤ b)</td><td>F(b) − F(a − 1)</td></tr>
<tr><td>at least one</td><td>one or more</td><td>P(X ≥ 1)</td><td>1 − F(0) = 1 − (1 − p)<sup>n</sup></td></tr>
</tbody>
</table>
<div class="formula"><span class="lbl">Three conversions to memorise</span>P(X ≥ k) = 1 − F(k − 1) &nbsp;&nbsp; P(a ≤ X ≤ b) = F(b) − F(a − 1)<br>P(X = x) = F(x) − F(x − 1) &nbsp;&nbsp; P(X ≥ 1) = 1 − (1 − p)<sup>n</sup></div>
<p><strong>Why 1 − F(k − 1)?</strong> "At least k" and "at most k − 1" are complements covering every outcome; together they sum to 1. Likewise "from a to b" = (everything ≤ b) minus (everything ≤ a − 1) — because we remove, we must subtract F(a − 1), not F(a) (subtracting F(a) throws away the value a itself). This off-by-one slip is a familiar distractor.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Underline the keyword</div><div class="lz-nsub">at least / at most / more than / fewer than / between / exactly / at least one.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Write it in symbols</div><div class="lz-nsub">P(X ≥ 2), P(X ≤ 3), P(1 ≤ X ≤ 3)… then check ≤ versus &lt;.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Pick the short route</div><div class="lz-nsub">Few terms: add f. "At least": take 1 minus the short complement.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Convert to F</div><div class="lz-nsub">Apply the table above; watch F(k − 1) versus F(k).</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Compute, then sanity-check</div><div class="lz-nsub">Result in [0, 1]; "at least" ≥ "exactly"; round to 4 decimals.</div></div></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "&gt;" is not "≥", and "between" may or may not include the ends.</strong> For integer values, P(X &gt; 4) = 1 − F(4) while P(X ≥ 4) = 1 − F(3): they differ by exactly the term f(4). An exam may write "between 2 and 4, inclusive" (both ends included) or just "between"; read carefully and use the answer options as clues to whether the ends are meant.</p></div>

<h3>5. Using a table and Excel BINOM.DIST</h3>
<p>The appendix of the Montgomery textbook (depending on the printing) has a <strong>cumulative binomial table</strong>: for each n, p and x it gives F(x) = P(X ≤ x). Whether you sit the exam by hand or by machine, knowing the table/Excel lets you double-check an answer. The Excel function:</p>
<div class="formula"><span class="lbl">Excel</span>=BINOM.DIST(x, n, p, TRUE) &nbsp;→ F(x) = P(X ≤ x) &nbsp;(cumulative = TRUE: running total)<br>=BINOM.DIST(x, n, p, FALSE) → f(x) = P(X = x) &nbsp;(cumulative = FALSE: exactly equal)</div>
<p>(Older Excel writes <code>BINOMDIST</code>, same arguments.) The arguments in order: number of successes x, number of trials n, probability p, then TRUE/FALSE. In this lesson we use no ready-made function: <code>math.comb</code> is enough, write f(x) in one line and F(x) as a sum. Example 4 below builds the whole F table for Bin(10, 0.3).</p>

<h3>✍ Worked examples by hand</h3>
<h4>Example 1 (easy) — discrete uniform</h4>
<p><strong>Problem.</strong> A system randomly assigns each user to a test group numbered with the integers 5 to 14, all equally likely. Let X be the group number. Find μ, σ², σ, P(X ≥ 12), and E(3X + 2), V(3X + 2).</p>
<p><strong>Recognise:</strong> "all equally likely", consecutive integers ⇒ discrete uniform.</p>
<ol>
<li>n = b − a + 1 = 14 − 5 + 1 = 10; f(x) = 1/10 = 0.1.</li>
<li>μ = (5 + 14)/2 = <strong>9.5</strong>.</li>
<li>σ² = (10² − 1)/12 = 99/12 = <strong>8.25</strong>; σ = √8.25 ≈ <strong>2.8723</strong>.</li>
<li>P(X ≥ 12) = P(X = 12, 13 or 14) = 3/10 = <strong>0.3000</strong>.</li>
<li>E(3X + 2) = 3 · 9.5 + 2 = <strong>30.5</strong>; V(3X + 2) = 3² · 8.25 = <strong>74.25</strong> (rule of lesson 3.4: the added 2 has no effect, the factor 3 is squared).</li>
</ol>
<p><strong>Conclusion:</strong> the average group number is 9.5 with σ ≈ 2.87; 30% of users fall in group 12 or above.</p>
<pre><code class="language-python"># Ví dụ 1: X đều rời rạc trên 5, 6, ..., 14 / Example 1: X discrete uniform on 5..14
a, b = 5, 14
n = b - a + 1
mu = (a + b) / 2
v = ((b - a + 1) ** 2 - 1) / 12
print(f"n = {n}, f(x) = 1/n = {1 / n:.4f}")
print(f"mu = (a+b)/2 = {mu:.4f}")
print(f"V(X) = (n^2 - 1)/12 = {v:.4f}, sigma = {v ** 0.5:.4f}")
print(f"P(X &gt;= 12) = {sum(1 for x in range(a, b + 1) if x &gt;= 12)}/{n} = {sum(1 for x in range(a, b + 1) if x &gt;= 12) / n:.4f}")
print(f"Y = 3X + 2: E(Y) = {3 * mu + 2:.4f}, V(Y) = {9 * v:.4f}")
# kiểm bằng liệt kê / check by listing
xs = list(range(a, b + 1))
m = sum(xs) / n
print(f"check by listing: mu = {m:.4f}, V = {sum((x - m) ** 2 for x in xs) / n:.4f}")</code></pre>
<div class="out">n = 10, f(x) = 1/n = 0.1000
mu = (a+b)/2 = 9.5000
V(X) = (n^2 - 1)/12 = 8.2500, sigma = 2.8723
P(X &gt;= 12) = 3/10 = 0.3000
Y = 3X + 2: E(Y) = 30.5000, V(Y) = 74.2500
check by listing: mu = 9.5000, V = 8.2500</div>

<h4>Example 2 (medium) — binomial, exactly x</h4>
<p><strong>Problem.</strong> An SWP391 team opens 8 pull requests. Each passes CI on the first run with probability 0.7 (assumed number), independently. Let X be the number that pass first time. Find P(X = 6), P(X ≥ 7), μ, σ.</p>
<p><strong>Recognise:</strong> n = 8 fixed, two outcomes (pass/fail), independent, p = 0.7 constant ⇒ X ~ Bin(8, 0.7). "exactly 6" ⇒ use f(6).</p>
<ol>
<li>C(8, 6) = 8!/(6! 2!) = (8·7)/2 = 28.</li>
<li>0.7<sup>6</sup> = 0.117649; (1 − 0.7)<sup>8−6</sup> = 0.3<sup>2</sup> = 0.09.</li>
<li>P(X = 6) = 28 · 0.117649 · 0.09 ≈ <strong>0.2965</strong>.</li>
<li>"At least 7" = 7 or 8: f(7) = C(8, 7) · 0.7<sup>7</sup> · 0.3 = 8 · 0.082354 · 0.3 ≈ 0.1977; f(8) = 0.7<sup>8</sup> ≈ 0.0576. P(X ≥ 7) ≈ 0.1977 + 0.0576 = <strong>0.2553</strong>.</li>
<li>μ = np = 8 · 0.7 = <strong>5.6</strong>; σ² = 8 · 0.7 · 0.3 = 1.68; σ = √1.68 ≈ <strong>1.2961</strong>.</li>
</ol>
<p><strong>Conclusion:</strong> the expected number is 5.6 PRs; the most likely value is not 5.6 (not an integer) but 6 PRs (probability about 0.2965). The sum of f(0..8) = 1 is the self-check.</p>
<pre><code class="language-python"># Ví dụ 2: X ~ Bin(8, 0.7), số PR qua CI ngay lần đầu (số giả định) / passing CI first time (assumed)
from math import comb
n, p = 8, 0.7
def f(x):
    return comb(n, x) * p ** x * (1 - p) ** (n - x)
print(f"C(8,6) = {comb(8, 6)}, 0.7^6 = {0.7 ** 6:.6f}, 0.3^2 = {0.3 ** 2:.2f}")
print(f"P(X = 6) = {f(6):.4f}")
print(f"P(X = 7) = {f(7):.4f}, P(X = 8) = {f(8):.4f}")
print(f"P(X &gt;= 7) = {f(7) + f(8):.4f}")
print(f"mu = np = {n * p:.4f}, V = np(1-p) = {n * p * (1 - p):.4f}, sigma = {(n * p * (1 - p)) ** 0.5:.4f}")
print(f"sum f(x) for x = 0..8 = {sum(f(x) for x in range(n + 1)):.4f}")</code></pre>
<div class="out">C(8,6) = 28, 0.7^6 = 0.117649, 0.3^2 = 0.09
P(X = 6) = 0.2965
P(X = 7) = 0.1977, P(X = 8) = 0.0576
P(X &gt;= 7) = 0.2553
mu = np = 5.6000, V = np(1-p) = 1.6800, sigma = 1.2961
sum f(x) for x = 0..8 = 1.0000</div>

<h4>Example 3 (hard, FE level) — "at least", "between", find n</h4>
<p><strong>Problem.</strong> A batch of chips: each chip is defective independently with probability 0.05 (example). You inspect 15 chips; X is the number of defective chips. (a) P(at least 2 defective). (b) P(from 1 to 3 defective). (c) μ and σ. (d) How many chips must you inspect so that the probability of finding at least one defective chip is 0.90 or more?</p>
<p><strong>Recognise:</strong> X ~ Bin(15, 0.05); "at least 2" ⇒ 1 − F(1); "between 1 and 3" ⇒ F(3) − F(0); (d) "at least one" ⇒ 1 − (1 − p)<sup>m</sup>.</p>
<ol>
<li>f(0) = 0.95<sup>15</sup> ≈ 0.4633; f(1) = 15 · 0.05 · 0.95<sup>14</sup> ≈ 0.3658.</li>
<li>(a) P(X ≥ 2) = 1 − f(0) − f(1) = 1 − 0.4633 − 0.3658 ≈ <strong>0.1710</strong>. (Use the complement: 2 terms instead of 14.)</li>
<li>(b) P(1 ≤ X ≤ 3) = F(3) − F(0) ≈ 0.9945 − 0.4633 = <strong>0.5312</strong>. (Subtract F(0), not F(1).)</li>
<li>(c) μ = 15 · 0.05 = <strong>0.75</strong>; σ = √(15 · 0.05 · 0.95) = √0.7125 ≈ <strong>0.8441</strong>.</li>
<li>(d) Need 1 − 0.95<sup>m</sup> ≥ 0.90 ⇔ 0.95<sup>m</sup> ≤ 0.10 ⇔ m ≥ ln 0.10 / ln 0.95 ≈ 44.89, so <strong>m = 45</strong>. Check: m = 44 gives 0.8953 (not enough), m = 45 gives 0.9006.</li>
</ol>
<p><strong>Conclusion:</strong> 15 chips catch a defect with probability only 0.5367 (1 − 0.95<sup>15</sup>); to be 90% sure you must inspect about 45 chips. Lesson: for rare defects, small samples easily miss them.</p>
<pre><code class="language-python"># Ví dụ 3: n = 15 chip, mỗi chip lỗi với p = 0.05 / 15 chips, each defective with p = 0.05
from math import comb
n, p = 15, 0.05
def f(x):
    return comb(n, x) * p ** x * (1 - p) ** (n - x)
def F(x):
    return sum(f(k) for k in range(0, x + 1))
print(f"f(0) = {f(0):.4f}, f(1) = {f(1):.4f}")
print(f"(a) P(X &gt;= 2) = 1 - f(0) - f(1) = {1 - f(0) - f(1):.4f}")
print(f"(b) P(1 &lt;= X &lt;= 3) = F(3) - F(0) = {F(3):.4f} - {F(0):.4f} = {F(3) - F(0):.4f}")
print(f"(c) mu = {n * p:.4f}, sigma = {(n * p * (1 - p)) ** 0.5:.4f}")
print(f"(d) P(at least one defective in 15) = 1 - 0.95^15 = {1 - 0.95 ** 15:.4f}")
m = 1
while 1 - 0.95 ** m &lt; 0.90:
    m += 1
print(f"    smallest m with 1 - 0.95^m &gt;= 0.90: m = {m}  (m-1 = {m - 1}: {1 - 0.95 ** (m - 1):.4f}, m: {1 - 0.95 ** m:.4f})")</code></pre>
<div class="out">f(0) = 0.4633, f(1) = 0.3658
(a) P(X &gt;= 2) = 1 - f(0) - f(1) = 0.1710
(b) P(1 &lt;= X &lt;= 3) = F(3) - F(0) = 0.9945 - 0.4633 = 0.5312
(c) mu = 0.7500, sigma = 0.8441
(d) P(at least one defective in 15) = 1 - 0.95^15 = 0.5367
    smallest m with 1 - 0.95^m &gt;= 0.90: m = 45  (m-1 = 44: 0.8953, m: 0.9006)</div>

<h4>Example 4 (medium) — using the cumulative table / Excel</h4>
<p><strong>Problem.</strong> X ~ Bin(10, 0.3). Using the F(x) table below (Excel: <code>=BINOM.DIST(x, 10, 0.3, TRUE)</code>), find P(X = 3), P(X ≥ 4), P(2 ≤ X ≤ 5), P(2 &lt; X ≤ 5), P(X &lt; 2).</p>
<ol>
<li>P(X = 3) = F(3) − F(2) = 0.6496 − 0.3828 = <strong>0.2668</strong> (Excel: <code>=BINOM.DIST(3,10,0.3,FALSE)</code>).</li>
<li>P(X ≥ 4) = 1 − F(3) = 1 − 0.6496 = <strong>0.3504</strong>.</li>
<li>P(2 ≤ X ≤ 5) = F(5) − F(1) = 0.9527 − 0.1493 = <strong>0.8034</strong> from the rounded table values; Python keeps more digits and prints <strong>0.8033</strong> — the last-digit difference comes from rounding when reading the table; a multiple-choice exam would pick the closest option, and the standard answer is 0.8033.</li>
<li>P(2 &lt; X ≤ 5) = F(5) − F(2) = <strong>0.5699</strong> (differs from the previous by exactly one term f(2) = 0.2335 — this is the distractor).</li>
<li>P(X &lt; 2) = F(1) = <strong>0.1493</strong>.</li>
</ol>
<pre><code class="language-python"># Ví dụ 4: dùng bảng cộng dồn Bin(10, 0.3) / using a cumulative table, Bin(10, 0.3)
from math import comb
n, p = 10, 0.3
f = [comb(n, x) * p ** x * (1 - p) ** (n - x) for x in range(n + 1)]
F = [sum(f[: x + 1]) for x in range(n + 1)]
print("x   F(x) = P(X &lt;= x)   (Excel: =BINOM.DIST(x, 10, 0.3, TRUE))")
for x in range(n + 1):
    print(f"{x:&lt;3} {F[x]:.4f}")
print(f"P(X = 3)       = F(3) - F(2)  = {F[3]:.4f} - {F[2]:.4f} = {F[3] - F[2]:.4f}   (BINOM.DIST(3,10,0.3,FALSE) = {f[3]:.4f})")
print(f"P(X &gt;= 4)      = 1 - F(3)     = {1 - F[3]:.4f}")
print(f"P(X &gt; 4)       = 1 - F(4)     = {1 - F[4]:.4f}")
print(f"P(2 &lt;= X &lt;= 5) = F(5) - F(1)  = {F[5]:.4f} - {F[1]:.4f} = {F[5] - F[1]:.4f}")
print(f"P(2 &lt; X &lt;= 5)  = F(5) - F(2)  = {F[5] - F[2]:.4f}")
print(f"P(X &lt; 2)       = F(1)         = {F[1]:.4f}")</code></pre>
<div class="out">x   F(x) = P(X &lt;= x)   (Excel: =BINOM.DIST(x, 10, 0.3, TRUE))
0   0.0282
1   0.1493
2   0.3828
3   0.6496
4   0.8497
5   0.9527
6   0.9894
7   0.9984
8   0.9999
9   1.0000
10  1.0000
P(X = 3)       = F(3) - F(2)  = 0.6496 - 0.3828 = 0.2668   (BINOM.DIST(3,10,0.3,FALSE) = 0.2668)
P(X &gt;= 4)      = 1 - F(3)     = 0.3504
P(X &gt; 4)       = 1 - F(4)     = 0.1503
P(2 &lt;= X &lt;= 5) = F(5) - F(1)  = 0.9527 - 0.1493 = 0.8033
P(2 &lt; X &lt;= 5)  = F(5) - F(2)  = 0.5699
P(X &lt; 2)       = F(1)         = 0.1493</div>
<p><strong>Conclusion:</strong> the F table rises to 1; most of the mass sits at x = 1..5 (with μ = 3).</p>

<h3>🐍 Check it with Python</h3>
<p>Save each snippet as a file and run: <code>python3 name.py</code> (Mac) or <code>py name.py</code> (Windows). Two combined programs: a <strong>Monte Carlo simulation</strong> (repeat the experiment 100 000 times to <em>see</em> the probability table appear; <code>random.seed(291)</code> is fixed so rerunning gives the same result) and a <strong>with versus without replacement comparison</strong> (the trap of section 2).</p>
<pre><code class="language-python"># Mô phỏng Bin(10, 0.3) 100000 lần / simulate Bin(10, 0.3) 100000 times
import random
from math import comb
random.seed(291)
n, p, N = 10, 0.3, 100000
count = [0] * (n + 1)
for _ in range(N):
    x = sum(1 for _ in range(n) if random.random() &lt; p)
    count[x] += 1
xs = [x for x in range(n + 1) for _ in range(count[x])]
m = sum(xs) / N
v = sum((x - m) ** 2 for x in xs) / N
print(f"sample mean = {m:.4f}   (np = {n * p:.4f})")
print(f"sample var  = {v:.4f}   (np(1-p) = {n * p * (1 - p):.4f})")
print("x  simulated  exact   bar (simulated)")
for x in range(n + 1):
    ex = comb(n, x) * p ** x * (1 - p) ** (n - x)
    print(f"{x:&lt;2} {count[x] / N:.4f}     {ex:.4f}  " + "#" * round(count[x] / N * 100))
# đều rời rạc: xúc xắc / discrete uniform: a die
rolls = [random.randint(1, 6) for _ in range(N)]
m = sum(rolls) / N
print(f"die: mean = {m:.4f} (3.5), var = {sum((r - m) ** 2 for r in rolls) / N:.4f} (35/12 = {35 / 12:.4f})")</code></pre>
<div class="out">sample mean = 2.9992   (np = 3.0000)
sample var  = 2.0993   (np(1-p) = 2.1000)
x  simulated  exact   bar (simulated)
0  0.0282     0.0282  ###
1  0.1217     0.1211  ############
2  0.2325     0.2335  #######################
3  0.2681     0.2668  ###########################
4  0.1988     0.2001  ####################
5  0.1031     0.1029  ##########
6  0.0373     0.0368  ####
7  0.0088     0.0090  #
8  0.0013     0.0014  
9  0.0002     0.0001  
10 0.0000     0.0000  
die: mean = 3.5010 (3.5), var = 2.9165 (35/12 = 2.9167)</div>
<p>The simulated frequencies match the formula to about 0.001; the sample mean ≈ 3 = np and the sample variance ≈ 2.1 = np(1 − p). The die (discrete uniform 1..6) gives a mean ≈ 3.5 and a variance ≈ 2.9167 = 35/12 = (36 − 1)/12. This is the law of large numbers (lesson 3.4) at work.</p>
<pre><code class="language-python"># Bốc 5 lá từ bộ bài 52, đếm số lá cơ (13 lá cơ): có hoàn lại vs không hoàn lại / 5 cards, count hearts: with vs without replacement
from math import comb
n, p = 5, 13 / 52
print("x  with replacement (binomial)   without replacement (hypergeometric)")
for x in range(n + 1):
    b = comb(n, x) * p ** x * (1 - p) ** (n - x)
    h = comb(13, x) * comb(39, n - x) / comb(52, n)
    print(f"{x}  {b:.4f}                        {h:.4f}")
print(f"variance: binomial {n * p * (1 - p):.4f}, hypergeometric {n * p * (1 - p) * (52 - n) / (52 - 1):.4f}")
# cùng tỉ lệ 25% nhưng quần thể lớn hơn thì hai cột gần nhau hơn / same 25% but bigger population: columns get closer
for N in (52, 520, 5200):
    K = N // 4
    h2 = comb(K, 2) * comb(N - K, 3) / comb(N, 5)
    print(f"N = {N:&lt;5} P(X = 2) hypergeometric = {h2:.4f}   binomial = {comb(5, 2) * 0.25 ** 2 * 0.75 ** 3:.4f}")</code></pre>
<div class="out">x  with replacement (binomial)   without replacement (hypergeometric)
0  0.2373                        0.2215
1  0.3955                        0.4114
2  0.2637                        0.2743
3  0.0879                        0.0815
4  0.0146                        0.0107
5  0.0010                        0.0005
variance: binomial 0.9375, hypergeometric 0.8640
N = 52    P(X = 2) hypergeometric = 0.2743   binomial = 0.2637
N = 520   P(X = 2) hypergeometric = 0.2647   binomial = 0.2637
N = 5200  P(X = 2) hypergeometric = 0.2638   binomial = 0.2637</div>
<p>With the same 25% of hearts, drawing <em>without replacement</em> gives a different table (and a smaller variance: 0.8640 versus 0.9375, exactly the factor (N − n)/(N − 1) = 47/51 of lesson 3.7). As the population grows to 520 and 5200 the two columns come together — the reason the binomial still works for small samples from a very large population.</p>

<h3>🎯 What the exam asks</h3>
<p><strong>(a) Question types for this part in PT/FE</strong> (drawn from real exams, described qualitatively): (1) discrete uniform on consecutive integers followed by E(aX + b), or a multiple of V(X) such as "3V(X)" (given a..b, compute n = b − a + 1 first); (2) the reverse: given E(X) and the values b, b + 1, …, b + k, find b (from μ = b + k/2); (3) binomial "find the probability of at least / at most / exactly" in a manufacturing-defect story; (4) the binomial as a stepping stone to the normal approximation (given a large n such as 200 and p = 0.4, find a probability up to a threshold — lesson 4.8) and to tests of proportions (Chapter 9); (5) concept questions "which situation is binomial".</p>
<p><strong>Keywords that signal the type:</strong> "each … independently" (independence), "n trials / sample of n" (n fixed), "probability of success p" (the parameter), "at least / at most / no more than / fewer than / between … inclusive / exactly" (convert to F), "without replacement" (do not use the binomial), "number of trials until the first …" (not binomial: geometric), "discrete uniform on the integers a … b" (discrete uniform).</p>
<p><strong>(b) Exam-style multiple-choice questions</strong> (numbers differ from the real exams; the program <code>11-de.py</code> checks every answer, shown below).</p>
<p><strong>Question 1.</strong> X has a discrete uniform distribution on the integers 3, 4, …, 12. The variance V(X) is: &nbsp;A. 8.2500 &nbsp; B. 6.7500 &nbsp; C. 8.3333 &nbsp; D. 2.8723.<br><strong>Answer A.</strong> n = 12 − 3 + 1 = 10; V = (10² − 1)/12 = 99/12 = 8.25. <em>Distractors:</em> B = (b − a)²/12 (the <em>continuous</em> uniform formula), C = n²/12 (forgot the "− 1"), D = σ (the question asks for the variance, not the standard deviation).</p>
<p><strong>Question 2.</strong> X is discrete uniform on the integers b, b + 1, …, b + 6, and E(X) = 15. Find b. &nbsp;A. 8 &nbsp; B. 12 &nbsp; C. 9 &nbsp; D. 15.<br><strong>Answer B.</strong> The largest value is b + 6, so μ = (b + b + 6)/2 = b + 3 = 15 ⇒ b = 12. <em>Distractors:</em> A = 15 − 7 (counted 7 values and subtracted all 7), C = 15 − 6 (forgot to halve), D = the mean itself.</p>
<p><strong>Question 3.</strong> A process makes a defective part with probability 0.25, independently. In a sample of 12 parts, what is the probability that exactly 3 are defective? &nbsp;A. 0.6488 &nbsp; B. 0.2581 &nbsp; C. 0.6093 &nbsp; D. 0.0012.<br><strong>Answer B.</strong> X ~ Bin(12, 0.25): C(12, 3) · 0.25<sup>3</sup> · 0.75<sup>9</sup> = 220 · 0.015625 · 0.075085 ≈ 0.2581. <em>Distractors:</em> A = P(X ≤ 3) (cumulative, but the question says "exactly"), C = P(X ≥ 3), D = forgot C(12, 3) = 220.</p>
<p><strong>Question 4.</strong> A batch has 10 independent items, each defective with probability 0.1. P(at least one defective) = ? &nbsp;A. 0.3487 &nbsp; B. 0.3874 &nbsp; C. 0.2639 &nbsp; D. 0.6513.<br><strong>Answer D.</strong> 1 − P(X = 0) = 1 − 0.9<sup>10</sup> = 1 − 0.3487 = 0.6513. <em>Distractors:</em> A = P(X = 0) (forgot the "1 −"), B = P(X = 1) (read "at least one" as "exactly one"), C = P(X ≥ 2) (off by one).</p>
<p><strong>Question 5.</strong> X ~ Bin(10, 0.3). P(2 ≤ X ≤ 4) = ? &nbsp;A. 0.4669 &nbsp; B. 0.8497 &nbsp; C. 0.7004 &nbsp; D. 0.5003.<br><strong>Answer C.</strong> F(4) − F(1) = 0.8497 − 0.1493 = 0.7004. <em>Distractors:</em> A = F(4) − F(2) (drops the value 2: "2 &lt; X ≤ 4"), B = F(4) (forgot to subtract the lower part), D = F(3) − F(1) (drops the value 4).</p>
<p><strong>Question 6.</strong> X ~ Bin(40, 0.15). The standard deviation of X is: &nbsp;A. 5.1000 &nbsp; B. 2.4495 &nbsp; C. 6.0000 &nbsp; D. 2.2583.<br><strong>Answer D.</strong> σ = √(40 · 0.15 · 0.85) = √5.1 ≈ 2.2583. <em>Distractors:</em> A = the variance (forgot the root), B = √(np) = √6 (forgot the "(1 − p)"), C = μ.</p>
<pre><code class="language-python"># Đáp số các câu trong mục Đề thi hay hỏi / answers of the exam-style questions
from math import comb
def f(n, p, x):
    return comb(n, x) * p ** x * (1 - p) ** (n - x)
def F(n, p, x):
    return sum(f(n, p, k) for k in range(0, x + 1))
# Q1: đều rời rạc 3..12, V(X)
a, b = 3, 12
print(f"Q1: V = ((b-a+1)^2-1)/12 = {((b - a + 1) ** 2 - 1) / 12:.4f}; wrong (b-a)^2/12 = {(b - a) ** 2 / 12:.4f}; n^2/12 = {(b - a + 1) ** 2 / 12:.4f}; sigma = {(((b - a + 1) ** 2 - 1) / 12) ** 0.5:.4f}")
# Q2: đều trên b, b+1, ..., b+6 với E(X) = 15
print(f"Q2: mean = b + 3 = 15 -&gt; b = {15 - 3}; wrong: 15 - 7 = {15 - 7}, 15 - 6 = {15 - 6}")
# Q3: P(X = 3), n = 12, p = 0.25
print(f"Q3: P(X = 3) = {f(12, 0.25, 3):.4f}; wrong: P(X &lt;= 3) = {F(12, 0.25, 3):.4f}; P(X &gt;= 3) = {1 - F(12, 0.25, 2):.4f}; forgot C(n, x): {0.25 ** 3 * 0.75 ** 9:.4f}")
# Q4: ít nhất 1 lỗi, n = 10, p = 0.1
print(f"Q4: P(X &gt;= 1) = {1 - f(10, 0.1, 0):.4f}; wrong: P(X = 0) = {f(10, 0.1, 0):.4f}; P(X = 1) = {f(10, 0.1, 1):.4f}; P(X &gt;= 2) = {1 - F(10, 0.1, 1):.4f}")
# Q5: từ 2 đến 4 (gồm 2 và 4), n = 10, p = 0.3
print(f"Q5: P(2 &lt;= X &lt;= 4) = F(4) - F(1) = {F(10, 0.3, 4) - F(10, 0.3, 1):.4f}; wrong F(4) - F(2) = {F(10, 0.3, 4) - F(10, 0.3, 2):.4f}; F(4) = {F(10, 0.3, 4):.4f}; F(3) - F(1) = {F(10, 0.3, 3) - F(10, 0.3, 1):.4f}")
# Q6: độ lệch chuẩn, n = 40, p = 0.15
n, p = 40, 0.15
print(f"Q6: mu = {n * p:.4f}, V = {n * p * (1 - p):.4f}, sigma = {(n * p * (1 - p)) ** 0.5:.4f}; wrong sqrt(np) = {(n * p) ** 0.5:.4f}")</code></pre>
<div class="out">Q1: V = ((b-a+1)^2-1)/12 = 8.2500; wrong (b-a)^2/12 = 6.7500; n^2/12 = 8.3333; sigma = 2.8723
Q2: mean = b + 3 = 15 -&gt; b = 12; wrong: 15 - 7 = 8, 15 - 6 = 9
Q3: P(X = 3) = 0.2581; wrong: P(X &lt;= 3) = 0.6488; P(X &gt;= 3) = 0.6093; forgot C(n, x): 0.0012
Q4: P(X &gt;= 1) = 0.6513; wrong: P(X = 0) = 0.3487; P(X = 1) = 0.3874; P(X &gt;= 2) = 0.2639
Q5: P(2 &lt;= X &lt;= 4) = F(4) - F(1) = 0.7004; wrong F(4) - F(2) = 0.4669; F(4) = 0.8497; F(3) - F(1) = 0.5003
Q6: mu = 6.0000, V = 5.1000, sigma = 2.2583; wrong sqrt(np) = 2.4495</div>
<p><strong>(c) Speed tips and self-checks.</strong> For "at least one" always use 1 − (1 − p)<sup>n</sup>. Pick the short route: for P(X ≥ 2) with large n take 1 − f(0) − f(1). Self-check: every probability in [0, 1]; "at least k" ≥ "exactly k"; μ = np lies in [0, n]; σ² = np(1 − p) ≤ n/4; if p is small, σ² is close to μ. For the discrete uniform: μ lies between a and b, and σ² is positive when n ≥ 2.</p>
<p><strong>(d) Common slips:</strong> forgetting C(n, x); swapping p and 1 − p; confusing "&gt;" with "≥"; subtracting F(a) instead of F(a − 1); using the binomial for draws without replacement; using (b − a)²/12; giving the variance when σ is asked; rounding too early (keep at least 5 digits).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "p" is not always 0.5 or 1/n.</strong> Two outcomes do not mean each has probability ½: a request that succeeds/fails may be 0.999/0.001. Also do not take the p of "error" for the p of "correct": decide what you are counting first, then p is the probability of <em>that exact thing</em>.</p></div>

<h3>How it is done at work</h3>
<p>The binomial shows up whenever you count "how many out of n are bad/good". Three situations (all numbers are <strong>assumed numbers</strong>, cuongthai.com is only the setting):</p>
<ul>
<li><strong>Quality control / SLA.</strong> A batch of 20 requests, each timing out independently with probability 0.02. The chance the whole batch has no timeout, or at least one timeout: compute 1 − 0.98<sup>20</sup>. Tools: Excel <code>BINOM.DIST</code>, Python <code>math.comb</code>, or SQL counting the error rate.</li>
<li><strong>Security.</strong> An attacker guesses passwords, each guess right with 0.001: P(at least one right) = 1 − 0.999<sup>n</sup> climbs fast with the number of attempts n. That is why systems add rate limiting and account lockout: they do not change p but they cap n.</li>
<li><strong>A/B tests.</strong> Each visitor "converts" (signs up) or not — a Bernoulli trial; the number of conversions among n visitors is binomial. Even if the true rate never changes, the count still swings with σ = √(np(1 − p)); so you need enough sample before concluding (details in the statistics course: <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-1-vi-sao-ab">Statistics &amp; Data Science lesson 8.1</a>).</li>
</ul>
<pre><code class="language-python"># Thực chiến (số giả định) / in practice (assumed numbers)
from math import comb
def f(n, p, x):
    return comb(n, x) * p ** x * (1 - p) ** (n - x)
# 1) Lô 20 request, mỗi request timeout độc lập với p = 0.02 / batch of 20 requests, each times out with p = 0.02
n, p = 20, 0.02
print(f"batch of {n}: E(timeouts) = {n * p:.2f}, P(no timeout) = {f(n, p, 0):.4f}, P(at least 1) = {1 - f(n, p, 0):.4f}")
print(f"P(at least 3) = {1 - sum(f(n, p, x) for x in range(3)):.4f}")
# 2) Kẻ tấn công thử mật khẩu, mỗi lần đúng với p = 0.001 / attacker guesses, each right with p = 0.001
p = 0.001
print("attempts n   P(at least one success) = 1 - (1 - p)^n")
for n in (5, 100, 1000, 10000):
    print(f"{n:&lt;12} {1 - (1 - p) ** n:.4f}")
# 3) Retry 3 lần, mỗi lần hỏng độc lập 0.10 / 3 retries, each fails independently with 0.10
print(f"all 3 attempts fail (if independent) = {0.1 ** 3:.4f}  -&gt; success {1 - 0.1 ** 3:.4f}")
print("but if the service is down, failures are NOT independent: the real success chance is far lower")</code></pre>
<div class="out">batch of 20: E(timeouts) = 0.40, P(no timeout) = 0.6676, P(at least 1) = 0.3324
P(at least 3) = 0.0071
attempts n   P(at least one success) = 1 - (1 - p)^n
5            0.0050
100          0.0952
1000         0.6323
10000        1.0000
all 3 attempts fail (if independent) = 0.0010  -&gt; success 0.9990
but if the service is down, failures are NOT independent: the real success chance is far lower</div>
<p>Reading the result: a batch of 20 requests has about a 33% chance of at least one timeout even though each request only has 2% — it multiplies up quickly. For passwords, 5 attempts give only 0.5% but 1000 attempts already reach 63%: capping n is a cheap, effective defence. The last line is a warning: "retry 3 times, each failing 10%" gives 0.001 only if the failures are <em>independent</em>; if the service is fully down every attempt fails — the independence condition is broken and the binomial no longer holds.</p>

<h3>What the interviewer will ask</h3>
<ul>
<li><strong>"Five independent services, each up 99% of the time. Probability all are up? At least one down?"</strong> Answer: binomial with n = 5, p (down) = 0.01. All up = 0.99<sup>5</sup> ≈ 0.9510; at least one down = 1 − 0.9510 = 0.0490. Add: a serial system is worse than each part, and "independent" is often an optimistic assumption (shared infrastructure).</li>
<li><strong>"Flip a fair coin 10 times: probability of exactly 5 heads? At least 8 heads?"</strong> C(10, 5)/2<sup>10</sup> = 252/1024 ≈ 0.2461; at least 8: (45 + 10 + 1)/1024 = 56/1024 ≈ 0.0547. Stress: even "exactly the expected value" happens only about a quarter of the time.</li>
<li><strong>"200 visitors, true conversion rate 5%: what does seeing 5 or fewer conversions mean?"</strong> μ = 10, σ ≈ 3.0822; P(X ≤ 5) ≈ 0.0623 — rare but not impossible (about 1 time in 16). Conclusion: one small count is not enough to claim a problem; you need a hypothesis test (Chapter 9).</li>
</ul>
<pre><code class="language-python"># Phỏng vấn / interview
from math import comb
def f(n, p, x):
    return comb(n, x) * p ** x * (1 - p) ** (n - x)
# 1) 5 dịch vụ độc lập, mỗi cái sống 99% / 5 independent services, each up 99%
print(f"all 5 up = 0.99^5 = {0.99 ** 5:.4f}; at least one down = {1 - 0.99 ** 5:.4f}; E(down) = {5 * 0.01:.2f}")
# 2) Đồng xu công bằng, 10 lần / fair coin, 10 flips
print(f"exactly 5 heads = {comb(10, 5)}/{2 ** 10} = {f(10, 0.5, 5):.4f}")
print(f"at least 8 heads = {sum(comb(10, k) for k in (8, 9, 10))}/{2 ** 10} = {sum(f(10, 0.5, k) for k in (8, 9, 10)):.4f}")
# 3) 200 khách truy cập, tỉ lệ thật 5% / 200 visitors, true rate 5%
n, p = 200, 0.05
print(f"mu = {n * p:.1f}, sigma = {(n * p * (1 - p)) ** 0.5:.4f}")
print(f"P(X &lt;= 5) = {sum(f(n, p, x) for x in range(6)):.4f},  P(X &gt;= 15) = {1 - sum(f(n, p, x) for x in range(15)):.4f}")</code></pre>
<div class="out">all 5 up = 0.99^5 = 0.9510; at least one down = 0.0490; E(down) = 0.05
exactly 5 heads = 252/1024 = 0.2461
at least 8 heads = 56/1024 = 0.0547
mu = 10.0, sigma = 3.0822
P(X &lt;= 5) = 0.0623,  P(X &gt;= 15) = 0.0781</div>

<h3>★ Advanced / beyond the textbook (not examined)</h3>
<p>Three extras for the curious. (1) <strong>A fast recursion:</strong> f(x + 1) = f(x) · ((n − x)/(x + 1)) · (p/(1 − p)), starting from f(0) = (1 − p)<sup>n</sup> — how software computes the whole table without huge factorials. (2) <strong>The most likely value (mode)</strong> is ⌊(n + 1)p⌋ (where the table peaks; two values tie when (n + 1)p is an integer). (3) <strong>Adding two independent binomials with the same p</strong> gives a binomial: Bin(n₁, p) + Bin(n₂, p) = Bin(n₁ + n₂, p) — sensible, since counting successes in n₁ trials and then n₂ more is counting in n₁ + n₂ trials. For large n the binomial table is bell-shaped: de Moivre (1733) approximated it with the normal curve (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-8-xap-xi-chuan-di-sau">lesson 4.8</a>); for large n and very small p, the Poisson approximation applies (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-8-poisson">lesson 3.8</a>).</p>
<pre><code class="language-python"># Nâng cao (ngoài giáo trình): đệ quy f(x+1) = f(x) * (n-x)/(x+1) * p/(1-p), cộng hai nhị thức cùng p, mode
# Advanced (beyond the textbook): recursion, adding two binomials with the same p, mode
from math import comb, floor
n, p = 10, 0.3
f = [(1 - p) ** n]
for x in range(n):
    f.append(f[-1] * (n - x) / (x + 1) * p / (1 - p))
exact = [comb(n, x) * p ** x * (1 - p) ** (n - x) for x in range(n + 1)]
print("recursion matches formula:", all(abs(a - b) &lt; 1e-12 for a, b in zip(f, exact)))
print(f"mode = argmax f(x) = {max(range(n + 1), key=lambda x: f[x])}, floor((n+1)p) = {floor((n + 1) * p)}")
# Bin(4, 0.3) + Bin(6, 0.3) độc lập = Bin(10, 0.3) / independent sum is Bin(10, 0.3)
def pm(m, q):
    return [comb(m, x) * p ** x * (1 - p) ** (m - x) for x in range(m + 1)]
a, b = pm(4, p), pm(6, p)
conv = [sum(a[i] * b[k - i] for i in range(len(a)) if 0 &lt;= k - i &lt; len(b)) for k in range(11)]
print("Bin(4,.3) + Bin(6,.3) = Bin(10,.3):", all(abs(c - e) &lt; 1e-12 for c, e in zip(conv, exact)))</code></pre>
<div class="out">recursion matches formula: True
mode = argmax f(x) = 3, floor((n+1)p) = 3
Bin(4,.3) + Bin(6,.3) = Bin(10,.3): True</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>You submit 12 exercises to a system; each is right on the first try with probability 0.8, independently (assumed numbers). Let X be the number right first time. <strong>Work on paper first:</strong> name the distribution, find μ, σ, then P(X = 10).</li>
<li>Write "at least 10 right" and "at most 8 right" in terms of F; compute them by adding f.</li>
<li>Run the program below and compare with your paper work. Change p to 0.5: predict how μ and σ change, then run to check.</li>
<li>Invent a situation from your own project that has all three binomial conditions, and one that breaks a condition (say which).</li>
</ol>
<p><strong>Done when:</strong> the program prints <code>P(X = 10) = 0.2835</code>, <code>P(X &gt;= 10) = 0.5583</code>, <code>P(X &lt;= 8) = 0.2054</code>, <code>mu = 9.60, sigma = 1.3856</code>, matching your hand work (μ = 12 · 0.8 = 9.6; σ = √(12 · 0.8 · 0.2) = √1.92).</p></div>
<pre><code class="language-python"># Thực hành: 12 bài nộp trên hệ thống, mỗi bài đúng lần đầu với p = 0.8 (số giả định) / 12 submissions, each correct first time with p = 0.8 (assumed)
from math import comb
n, p = 12, 0.8
def f(x):
    return comb(n, x) * p ** x * (1 - p) ** (n - x)
print(f"P(X = 10) = {f(10):.4f}")
print(f"P(X &gt;= 10) = {sum(f(x) for x in range(10, 13)):.4f}")
print(f"P(X &lt;= 8) = {sum(f(x) for x in range(0, 9)):.4f}")
print(f"mu = {n * p:.2f}, sigma = {(n * p * (1 - p)) ** 0.5:.4f}")</code></pre>
<div class="out">P(X = 10) = 0.2835
P(X &gt;= 10) = 0.5583
P(X &lt;= 8) = 0.2054
mu = 9.60, sigma = 1.3856</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Discrete uniform distribution</span><span class="v">n = b − a + 1 consecutive integer values, each 1/n; μ = (a + b)/2, σ² = (n² − 1)/12.</span></div>
<div class="kv"><span class="k">Bernoulli trial</span><span class="v">one attempt with two outcomes, success/failure, P(success) = p.</span></div>
<div class="kv"><span class="k">Binomial distribution</span><span class="v">the number of successes in n independent trials with the same p: f(x) = C(n, x) p<sup>x</sup> (1 − p)<sup>n−x</sup>.</span></div>
<div class="kv"><span class="k">Independent trials</span><span class="v">one result does not change another's probability; broken by drawing without replacement.</span></div>
<div class="kv"><span class="k">At least / at most</span><span class="v">≥ k / ≤ k; convert to F(x) = P(X ≤ x) and compute.</span></div>
<div class="kv"><span class="k">Cumulative distribution function (CDF)</span><span class="v">F(x) = P(X ≤ x); P(a ≤ X ≤ b) = F(b) − F(a − 1).</span></div>
<div class="kv"><span class="k">BINOM.DIST (Excel function)</span><span class="v">=BINOM.DIST(x, n, p, TRUE) gives F(x); FALSE gives f(x).</span></div>
<div class="kv"><span class="k">Without replacement</span><span class="v">draw and do not put back; not independent ⇒ hypergeometric, not binomial.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Discrete uniform on a..b: n = b − a + 1 values, each 1/n, μ = (a + b)/2, σ² = (n² − 1)/12 — depends only on the number of values n; do not use the continuous (b − a)²/12.</li>
<li>The binomial needs a fixed n, two outcomes, independence and a constant p; if any condition fails (especially "without replacement") do not use it.</li>
<li>f(x) = C(n, x) p<sup>x</sup> (1 − p)<sup>n−x</sup> = (number of sequences) × (probability of each); μ = np, σ² = np(1 − p), σ = the square root of σ².</li>
<li>"At least / at most / between" always reduce to F(x): P(X ≥ k) = 1 − F(k − 1); P(a ≤ X ≤ b) = F(b) − F(a − 1); "at least one" = 1 − (1 − p)<sup>n</sup>.</li>
<li>Use the cumulative table or Excel =BINOM.DIST(x, n, p, TRUE/FALSE); verify with Python (math.comb) and simulation.</li>
<li>Self-check: probabilities in [0, 1], total f = 1, μ in [0, n], σ² ≤ n/4, and read ≥ versus &gt; carefully.</li>
</ul>
<p>📌 Further reading and practice:</p>
<a class="link-card" href="/exam?course=MAS291" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">MAS291 exam room</span><span class="lc-sub">Practise real PT/FE questions: the binomial, discrete uniform and "at least / at most" questions of chapter 3.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Binomial_distribution" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Binomial distribution (Wikipedia)</span><span class="lc-sub">Definition, formulas, examples and approximations of the binomial distribution, to compare with this lesson.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/math.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Python math (docs.python.org)</span><span class="lc-sub">Documentation for math.comb and the other math functions used in every program of this lesson.</span></span>
</a>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-6-hinh-hoc-nhi-thuc-am">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Lesson 3.6 — Geometric and negative binomial</span><span class="lc-sub">Next lesson: waiting for the first success (n is not fixed).</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 3 · Bài 3.5 · Montgomery mục 3.5 (đều rời rạc) &amp; 3.6 (nhị thức) — FLM Chương 3 (buổi 9–16)</span>
<h2>Nhị thức đếm số "thành công" trong n lần thử độc lập giống nhau — còn phân phối đều là khi mọi giá trị ngang nhau</h2>
<p class="lead">Hai phân phối có tên đầu tiên của môn. <strong>Đều rời rạc</strong> (discrete uniform): mọi giá trị a, a + 1, …, b có xác suất bằng nhau — như một con xúc xắc. <strong>Nhị thức</strong> (binomial): đếm số lần "thành công" trong n phép thử độc lập, mỗi lần thành công với cùng xác suất p — như số request lỗi trong 20 request. Học xong, bạn nhận ra khi nào được dùng nhị thức (3 điều kiện), tính tay P(X = x), P(X ≥ k), P(a ≤ X ≤ b) bằng CDF, đọc "at least / at most / between" trong đề tiếng Anh, tra bảng hoặc dùng Excel BINOM.DIST, và kiểm tất cả bằng Python.</p>
<div class="callout ok"><strong>Phần này ứng với:</strong> Montgomery &amp; Runger mục <strong>3.5</strong> (Discrete Uniform Distribution) và <strong>3.6</strong> (Binomial Distribution) — FLM gom vào <strong>Chương 3, buổi 9–16</strong>, CLO3. Số mục giữa các bản in có thể lệch một nấc, hãy nhận mục theo <em>tên</em>. Cần biết trước: bảng PMF/CDF (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-3-pmf-cdf">bài 3.3</a>), kỳ vọng và phương sai, luật V(aX + b) = a²V(X) (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-4-ky-vong-phuong-sai">bài 3.4</a>), biến cố độc lập (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-6-doc-lap">bài 2.6</a>). <strong>Chưa dạy ở đây:</strong> chờ đến lần thành công đầu (hình học — <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-6-hinh-hoc-nhi-thuc-am">bài 3.6</a>), lấy mẫu không hoàn lại (siêu bội — <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-7-sieu-boi">bài 3.7</a>), đếm sự kiện hiếm (Poisson — <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-8-poisson">bài 3.8</a>). Ký hiệu đúng Montgomery: <strong>f(x)</strong> là PMF, <strong>F(x) = P(X ≤ x)</strong> là CDF, <strong>V(X)</strong> là phương sai.</div>

<h3>0. Đọc ký hiệu trước khi vào bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">n</span><span class="v">số phép thử (trials) — hoặc, trong phân phối đều, số giá trị có thể có. Ngữ cảnh cho biết nghĩa nào.</span></div>
<div class="kv"><span class="k">p</span><span class="v">xác suất "thành công" (success) trong MỘT lần thử. 0 ≤ p ≤ 1. Còn 1 − p là xác suất thất bại (failure).</span></div>
<div class="kv"><span class="k">C(n, x)</span><span class="v">đọc "tổ hợp chập x của n" (n choose x) = n! / (x!(n − x)!): số cách chọn x vị trí trong n vị trí. Ký hiệu ! là giai thừa: 5! = 5·4·3·2·1 = 120, và 0! = 1. Python: <code>math.comb(n, x)</code>.</span></div>
<div class="kv"><span class="k">X ~ Bin(n, p)</span><span class="v">đọc "X có phân phối nhị thức với tham số n và p". Dấu ~ đọc là "có phân phối".</span></div>
<div class="kv"><span class="k">p<sup>x</sup></span><span class="v">p mũ x: p nhân với chính nó x lần. p<sup>0</sup> = 1.</span></div>
<div class="kv"><span class="k">F(x)</span><span class="v">CDF = P(X ≤ x) (bài 3.3): cộng f(0) + f(1) + … + f(x). Công cụ chính cho "ít nhất / nhiều nhất / từ … đến …".</span></div>
<div class="kv"><span class="k">a, b</span><span class="v">trong phân phối đều: giá trị nhỏ nhất và lớn nhất (đều là số nguyên, a ≤ b).</span></div>
<div class="kv"><span class="k">Σ</span><span class="v">đọc "xích-ma": cộng hết lại, như vòng lặp <code>total += …</code>.</span></div>
</div>

<h3>1. Phân phối đều rời rạc: mọi giá trị ngang nhau</h3>
<p>Tung một xúc xắc: sáu mặt 1, 2, …, 6, mỗi mặt có xác suất 1/6. Rút ngẫu nhiên số báo danh trong lớp 40 người: mỗi số xác suất 1/40. Đó là phân phối đều rời rạc — "đều" nghĩa là <em>không giá trị nào được ưu ái</em>. Trong code, <code>random.randint(a, b)</code> chính là nó.</p>
<div class="formula"><span class="lbl">Phân phối đều rời rạc trên a, a + 1, …, b (Montgomery 3.5)</span>n = b − a + 1 &nbsp;(số giá trị) &nbsp;&nbsp; f(x) = 1 / n &nbsp;với x = a, a + 1, …, b<br>μ = E(X) = (a + b) / 2<br>σ² = V(X) = ((b − a + 1)² − 1) / 12 = (n² − 1) / 12</div>
<ul>
<li><strong>a, b</strong>: giá trị nhỏ nhất và lớn nhất; các giá trị là <em>mọi số nguyên liên tiếp</em> từ a đến b.</li>
<li><strong>n = b − a + 1</strong>: đếm số giá trị. Từ 5 đến 14 có 14 − 5 + 1 = 10 giá trị (không phải 9: lỗi "hàng rào" hay gặp).</li>
<li><strong>μ = (a + b)/2</strong>: trung điểm của hai đầu — đúng vì bảng đối xứng, trọng tâm nằm giữa.</li>
<li><strong>Điều kiện áp dụng:</strong> các giá trị cách đều nhau 1 đơn vị và xác suất bằng nhau. Nếu đề cho giá trị cách nhau khác 1 (2, 4, 6, 8) thì không dùng thẳng công thức: đổi biến hoặc liệt kê.</li>
</ul>
<p><strong>Trực giác cho μ.</strong> Hai giá trị hai đầu a và b có "trọng lượng" bằng nhau; cặp (a + 1, b − 1) cũng thế, mỗi cặp có trung bình (a + b)/2. Bảng đối xứng quanh điểm giữa nên trọng tâm là điểm giữa.</p>
<p><strong>Trực giác cho σ² (suy ra từ cái đã biết).</strong> Dịch trục: đặt Y = X − a + 1, khi đó Y chạy 1, 2, …, n. Theo bài 3.4, cộng một hằng số không đổi phương sai, nên V(X) = V(Y). Với Y: E(Y) = (n + 1)/2 và E(Y²) = (1² + 2² + … + n²)/n = (n + 1)(2n + 1)/6 (dùng tổng bình phương 1² + … + n² = n(n + 1)(2n + 1)/6). Thế vào công thức tắt V = E(Y²) − μ²: (n + 1)(2n + 1)/6 − (n + 1)²/4 = (n + 1)[2(2n + 1) − 3(n + 1)]/12 = (n + 1)(n − 1)/12 = (n² − 1)/12. Chương trình dưới đây kiểm bằng cách <em>liệt kê thật</em> với nhiều cặp (a, b), và chỉ ra cạm bẫy: công thức (b − a)²/12 là của phân phối đều <em>liên tục</em> (bài 4.6), cho kết quả khác.</p>
<pre><code class="language-python"># Đều rời rạc: kiểm công thức bằng cách liệt kê / discrete uniform: check formulas by listing
def deu(a, b):
    xs = list(range(a, b + 1))
    n = len(xs)
    mu = sum(xs) / n
    v = sum((x - mu) ** 2 for x in xs) / n
    return n, mu, v

print("a   b   n   mu(list)  (a+b)/2   V(list)   ((b-a+1)^2-1)/12")
for a, b in [(1, 6), (0, 9), (5, 14), (3, 12), (1, 15), (10, 10)]:
    n, mu, v = deu(a, b)
    print(f"{a:&lt;3} {b:&lt;3} {n:&lt;3} {mu:&lt;9.4f} {(a + b) / 2:&lt;9.4f} {v:&lt;9.4f} {((b - a + 1) ** 2 - 1) / 12:.4f}")

# Vì sao (n^2 - 1)/12: dịch về 1..n rồi dùng tổng bình phương / why: shift to 1..n and use sum of squares
n = 10
ex2 = sum(k * k for k in range(1, n + 1)) / n
print(f"n = {n}: E(Y^2) = {ex2:.4f} = (n+1)(2n+1)/6 = {(n + 1) * (2 * n + 1) / 6:.4f}")
print(f"V = E(Y^2) - mu^2 = {ex2 - ((n + 1) / 2) ** 2:.4f} = (n^2-1)/12 = {(n * n - 1) / 12:.4f}")
# Cạm bẫy: công thức của biến LIÊN TỤC / trap: the continuous-uniform formula
a, b = 3, 12
print(f"discrete 3..12: {((b - a + 1) ** 2 - 1) / 12:.4f}   continuous (b-a)^2/12: {(b - a) ** 2 / 12:.4f}")</code></pre>
<div class="out">a   b   n   mu(list)  (a+b)/2   V(list)   ((b-a+1)^2-1)/12
1   6   6   3.5000    3.5000    2.9167    2.9167
0   9   10  4.5000    4.5000    8.2500    8.2500
5   14  10  9.5000    9.5000    8.2500    8.2500
3   12  10  7.5000    7.5000    8.2500    8.2500
1   15  15  8.0000    8.0000    18.6667   18.6667
10  10  1   10.0000   10.0000   0.0000    0.0000
n = 10: E(Y^2) = 38.5000 = (n+1)(2n+1)/6 = 38.5000
V = E(Y^2) - mu^2 = 8.2500 = (n^2-1)/12 = 8.2500
discrete 3..12: 8.2500   continuous (b-a)^2/12: 6.7500</div>
<p>Hai cột V ở mỗi dòng giống nhau tới 4 chữ số. Chú ý: chỉ cần biết <em>có bao nhiêu giá trị</em> (n) là biết phương sai — 3..12, 5..14 và 0..9 đều có n = 10 nên cùng V = 8.25. Vị trí dịch đi đâu không quan trọng, quan trọng là độ rộng.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Đều rời rạc a..b</span><span class="lz-v">n = b − a + 1 giá trị, mỗi giá trị 1/n; μ = (a + b)/2; σ² = (n² − 1)/12</span></div>
<div class="lz-layer"><span class="lz-k">Bernoulli(p)</span><span class="lz-v">một lần thử, 2 kết cục (1 = thành công, 0 = thất bại); μ = p; σ² = p(1 − p)</span></div>
<div class="lz-layer"><span class="lz-k">Nhị thức Bin(n, p)</span><span class="lz-v">cộng n lần Bernoulli độc lập cùng p; μ = np; σ² = np(1 − p)</span></div>
<div class="lz-layer"><span class="lz-k">Bài sau</span><span class="lz-v">hình học/nhị thức âm (chờ thành công), siêu bội (không hoàn lại), Poisson (đếm theo thời gian)</span></div>
</div>
<p><strong>Nếu… thì sao?</strong> Nếu n tăng gấp đôi (độ rộng gấp đôi), σ² tăng khoảng 4 lần (vì n² trong công thức) — độ lệch chuẩn tăng gấp đôi, đúng như "kéo giãn bảng gấp đôi". Nếu n = 1 (a = b), σ² = 0: chỉ có một giá trị, không còn gì dao động. <strong>Đời thường:</strong> load balancer chọn ngẫu nhiên 1 trong 5 server (số 1..5): mỗi server xác suất 1/5, "số hiệu server trung bình" = 3, σ² = (25 − 1)/12 = 2. <strong>Góc kẻ xấu:</strong> chỗ nào hệ thống dùng số ngẫu nhiên (token, mã OTP, số thứ tự), kẻ tấn công cũng chỉ cần biết nó <em>đều</em> trên bao nhiêu giá trị: OTP 6 chữ số là đều trên 1 000 000 giá trị, mỗi lần đoán trúng với xác suất 1/1 000 000 — vì vậy hệ thống phải giới hạn số lần thử (xem mục thực chiến).</p>

<h3>2. Phép thử Bernoulli và ba điều kiện của nhị thức</h3>
<p><strong>Phép thử Bernoulli</strong> (Bernoulli trial) là một lần thử chỉ có <em>hai</em> kết cục: thành công (success) hoặc thất bại (failure), với P(thành công) = p. Tên lấy từ Jacob Bernoulli, người chứng minh luật số lớn cho dãy phép thử loại này trong cuốn <em>Ars Conjectandi</em> (xuất bản năm 1713). Ví dụ: một request thành công/lỗi; một linh kiện đạt/lỗi; một người dùng bấm/không bấm; một bit là 1/0.</p>
<p>"Thành công" chỉ là cái nhãn cho <em>thứ bạn đang đếm</em>, không phải điều tốt: nếu đề hỏi số linh kiện lỗi thì "lỗi" chính là "thành công" và p là xác suất lỗi.</p>
<p>Biến X = <strong>số lần thành công trong n lần thử</strong> có phân phối nhị thức nếu đủ ba điều kiện (Montgomery) — cộng với n cố định từ đầu:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Điều kiện 0</span><span class="lz-t">n cố định</span><span class="lz-d">Biết trước làm đúng n lần (không phải "thử tới khi được…").</span></div>
<div class="lz-step"><span class="lz-k">Điều kiện 1</span><span class="lz-t">Hai kết cục</span><span class="lz-d">Mỗi lần chỉ có thành công hoặc thất bại.</span></div>
<div class="lz-step"><span class="lz-k">Điều kiện 2</span><span class="lz-t">Độc lập</span><span class="lz-d">Kết quả lần này không ảnh hưởng xác suất lần khác.</span></div>
<div class="lz-step"><span class="lz-k">Điều kiện 3</span><span class="lz-t">p không đổi</span><span class="lz-d">Mọi lần cùng xác suất thành công p.</span></div>
<div class="lz-step"><span class="lz-k">Kết luận</span><span class="lz-t">X ~ Bin(n, p)</span><span class="lz-d">Thiếu một điều kiện ⇒ không dùng nhị thức.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "bốc không hoàn lại" không phải nhị thức.</strong> Bốc 5 lá từ bộ 52 lá rồi đếm lá cơ: lá bốc trước làm đổi xác suất lá sau (không độc lập), nên KHÔNG phải nhị thức mà là siêu bội (bài 3.7). Từ khoá trong đề tiếng Anh: <em>"without replacement"</em> (không hoàn lại) — dấu hiệu báo động. <em>"with replacement"</em> (có hoàn lại) thì độc lập, dùng nhị thức. Ngoại lệ: khi lấy một mẫu nhỏ từ quần thể rất lớn, ảnh hưởng mỗi lần bốc gần như không đáng kể và nhị thức là xấp xỉ tốt (chương trình ở mục 🐍 cho thấy hai cột số gần nhau thế nào khi quần thể lớn lên).</p></div>
<p><strong>Đời thường:</strong> bạn nộp 8 pull request của đồ án SWP391; mỗi PR qua CI ngay lần đầu với xác suất 0.7 (số giả định), độc lập nhau: nhị thức n = 8, p = 0.7. Ngược lại, "số lần bấm F5 tới khi trang tải được" thì n không cố định → hình học (bài 3.6); "số lỗi 5xx mỗi giờ" không có n rõ ràng → Poisson (bài 3.8).</p>

<h3>3. Công thức nhị thức — vì sao lại như thế</h3>
<div class="formula"><span class="lbl">Nhị thức X ~ Bin(n, p) (Montgomery 3.6)</span>f(x) = P(X = x) = C(n, x) · p<sup>x</sup> · (1 − p)<sup>n−x</sup> &nbsp;với x = 0, 1, …, n<br>C(n, x) = n! / (x! (n − x)!)<br>μ = E(X) = np &nbsp;&nbsp; σ² = V(X) = np(1 − p) &nbsp;&nbsp; σ = √(np(1 − p))</div>
<ul>
<li><strong>x</strong>: số lần thành công, chạy từ 0 đến n.</li>
<li><strong>p<sup>x</sup></strong>: xác suất x lần thành công (độc lập ⇒ nhân lại).</li>
<li><strong>(1 − p)<sup>n−x</sup></strong>: xác suất n − x lần còn lại đều thất bại.</li>
<li><strong>C(n, x)</strong>: có bao nhiêu <em>cách xếp</em> x thành công vào n vị trí.</li>
<li><strong>Điều kiện:</strong> đủ ba điều kiện mục 2. Phần "np(1 − p)" là phương sai, còn σ phải lấy căn: câu hỏi "standard deviation" mà trả np(1 − p) là sai.</li>
</ul>
<p><strong>Trực giác — đếm chuỗi.</strong> Lấy n = 3, p = 0.3. Viết hết 8 chuỗi S (thành công)/F (thất bại). Chuỗi cụ thể SFS có xác suất 0.3 · 0.7 · 0.3 = 0.3<sup>2</sup> · 0.7 (nhân vì độc lập). <em>Mọi</em> chuỗi có đúng 2 chữ S đều có xác suất p<sup>2</sup>(1 − p)<sup>1</sup> như nhau (thứ tự không đổi tích). Có bao nhiêu chuỗi như vậy? C(3, 2) = 3 (chọn 2 trong 3 vị trí cho S). Vậy P(X = 2) = 3 · 0.3<sup>2</sup> · 0.7. Đó chính là công thức: <em>(số chuỗi) × (xác suất mỗi chuỗi)</em>. Chương trình liệt kê vét cạn để bạn thấy:</p>
<pre><code class="language-python"># Đếm chuỗi thành công/thất bại: n = 3, p = 0.3 / listing S-F sequences: n = 3, p = 0.3
from itertools import product
from math import comb
n, p = 3, 0.3
tot = {}
print("sequence  x  probability")
for seq in product("SF", repeat=n):
    x = seq.count("S")
    pr = p ** x * (1 - p) ** (n - x)
    tot[x] = tot.get(x, 0) + pr
    print(f"{''.join(seq)}       {x}  {pr:.4f}")
print("x  sequences  P(X = x) by listing  C(n,x) p^x (1-p)^(n-x)")
for x in range(n + 1):
    print(f"{x}  {comb(n, x)}          {tot[x]:.4f}               {comb(n, x) * p ** x * (1 - p) ** (n - x):.4f}")
print(f"sum of P = {sum(tot.values()):.4f}")
# X = tổng n biến Bernoulli: kiểm np và np(1-p) / X = sum of n Bernoulli: check np, np(1-p)
mu = sum(x * q for x, q in tot.items())
v = sum((x - mu) ** 2 * q for x, q in tot.items())
print(f"mu = {mu:.4f} (np = {n * p:.4f}),  V = {v:.4f} (np(1-p) = {n * p * (1 - p):.4f})")
print(f"one Bernoulli: E = p = {p:.4f}, V = p(1-p) = {p * (1 - p):.4f}")</code></pre>
<div class="out">sequence  x  probability
SSS       3  0.0270
SSF       2  0.0630
SFS       2  0.0630
SFF       1  0.1470
FSS       2  0.0630
FSF       1  0.1470
FFS       1  0.1470
FFF       0  0.3430
x  sequences  P(X = x) by listing  C(n,x) p^x (1-p)^(n-x)
0  1          0.3430               0.3430
1  3          0.4410               0.4410
2  3          0.1890               0.1890
3  1          0.0270               0.0270
sum of P = 1.0000
mu = 0.9000 (np = 0.9000),  V = 0.6300 (np(1-p) = 0.6300)
one Bernoulli: E = p = 0.3000, V = p(1-p) = 0.2100</div>
<p>Cột "P(X = x) by listing" (cộng xác suất các chuỗi cùng x) khớp công thức từng chữ số, tổng bằng 1. Hai dòng cuối kiểm μ và V ngay từ bảng: μ = 0.9 = np, V = 0.63 = np(1 − p).</p>
<p><strong>Trực giác cho μ = np và σ² = np(1 − p).</strong> X là <em>tổng</em> của n biến Bernoulli I<sub>1</sub> + I<sub>2</sub> + … + I<sub>n</sub> (I<sub>k</sub> = 1 nếu lần k thành công, 0 nếu thất bại). Mỗi I<sub>k</sub> có E = 1·p + 0·(1 − p) = p và V = E(I²) − p² = p − p² = p(1 − p). Kỳ vọng của tổng bằng tổng các kỳ vọng nên E(X) = n·p; vì các lần độc lập, phương sai cũng cộng được: V(X) = n·p(1 − p) (hai tính chất về tổng này được chấp nhận ở đây — Montgomery chứng minh ở chương biến ngẫu nhiên nhiều chiều, ngoài FLM — và đã kiểm ở trên bằng liệt kê). Đọc thành lời: tung 100 đồng xu công bằng, kỳ vọng 50 mặt ngửa, phương sai 100 · 0.5 · 0.5 = 25, σ = 5.</p>
<p><strong>Nếu… thì sao?</strong> (1) <em>Đổi p thành 1 − p</em>: đếm "thất bại" thay vì "thành công" thì X' = n − X, bảng bị soi gương. (2) <em>p = 0.5</em>: bảng đối xứng, phương sai np(1 − p) lớn nhất với n cho trước (n/4). (3) <em>p gần 0 hoặc 1</em>: bảng dồn về một đầu, lệch, phương sai nhỏ (ít bất định vì gần như chắc chắn). (4) <em>n tăng</em>: μ tăng theo n nhưng σ chỉ tăng theo √n, nên so với μ thì bảng "nhọn dần" — mầm của xấp xỉ chuẩn (de Moivre 1733, xem bài 4.8). Chương trình sau vẽ ba bảng Bin(10, p) bằng ký tự và kiểm hai tính chất soi gương và phương sai.</p>
<pre><code class="language-python"># Hình dạng Bin(10, p) / shape of Bin(10, p)
from math import comb
n = 10
def pmf(p):
    return [comb(n, x) * p ** x * (1 - p) ** (n - x) for x in range(n + 1)]
for p in (0.2, 0.5, 0.8):
    print(f"--- n = {n}, p = {p}:  mu = {n * p:.1f}, V = {n * p * (1 - p):.2f}")
    for x, q in enumerate(pmf(p)):
        print(f"{x:&gt;2} " + "#" * round(q * 100) + f" {q:.4f}")
a, b = pmf(0.2), pmf(0.8)
print("mirror check: f(x; p=0.2) = f(10 - x; p=0.8) for all x:", all(abs(a[x] - b[n - x]) &lt; 1e-12 for x in range(n + 1)))
print("p     np(1-p) with n = 10")
for p in (0.1, 0.3, 0.5, 0.7, 0.9):
    print(f"{p:&lt;5} {n * p * (1 - p):.2f}")</code></pre>
<div class="out">--- n = 10, p = 0.2:  mu = 2.0, V = 1.60
 0 ########### 0.1074
 1 ########################### 0.2684
 2 ############################## 0.3020
 3 #################### 0.2013
 4 ######### 0.0881
 5 ### 0.0264
 6 # 0.0055
 7  0.0008
 8  0.0001
 9  0.0000
10  0.0000
--- n = 10, p = 0.5:  mu = 5.0, V = 2.50
 0  0.0010
 1 # 0.0098
 2 #### 0.0439
 3 ############ 0.1172
 4 ##################### 0.2051
 5 ######################### 0.2461
 6 ##################### 0.2051
 7 ############ 0.1172
 8 #### 0.0439
 9 # 0.0098
10  0.0010
--- n = 10, p = 0.8:  mu = 8.0, V = 1.60
 0  0.0000
 1  0.0000
 2  0.0001
 3  0.0008
 4 # 0.0055
 5 ### 0.0264
 6 ######### 0.0881
 7 #################### 0.2013
 8 ############################## 0.3020
 9 ########################### 0.2684
10 ########### 0.1074
mirror check: f(x; p=0.2) = f(10 - x; p=0.8) for all x: True
p     np(1-p) with n = 10
0.1   0.90
0.3   2.10
0.5   2.50
0.7   2.10
0.9   0.90</div>
<p>Với p = 0.2 bảng lệch phải (đuôi dài về phía x lớn), p = 0.5 đối xứng quanh 5, p = 0.8 là ảnh soi gương của p = 0.2 (dòng "mirror check: True"). Phương sai np(1 − p) = 2.50 ở p = 0.5 và nhỏ dần về hai phía.</p>

<h3>4. "Ít nhất", "nhiều nhất", "từ … đến …": luôn quy về CDF</h3>
<p>Đề hiếm khi hỏi đúng P(X = x). Thường hỏi một <em>khoảng</em>. Mẹo duy nhất: đổi mọi thứ về <strong>F(x) = P(X ≤ x)</strong> — vì bảng tra và Excel đều cho F. Với biến nguyên (bài 3.3): "&lt; k" tương đương "≤ k − 1", "&gt; k" tương đương "≥ k + 1".</p>
<table>
<thead><tr><th>Từ khoá trong đề (EN)</th><th>Nghĩa</th><th>Ký hiệu</th><th>Tính bằng F</th></tr></thead>
<tbody>
<tr><td>exactly x</td><td>đúng x</td><td>P(X = x)</td><td>F(x) − F(x − 1), hoặc công thức f(x)</td></tr>
<tr><td>at most k / no more than k / k or fewer</td><td>nhiều nhất k</td><td>P(X ≤ k)</td><td>F(k)</td></tr>
<tr><td>fewer than k / less than k</td><td>ít hơn k</td><td>P(X &lt; k)</td><td>F(k − 1)</td></tr>
<tr><td>at least k / no fewer than k / k or more</td><td>ít nhất k</td><td>P(X ≥ k)</td><td>1 − F(k − 1)</td></tr>
<tr><td>more than k / greater than k / exceeds k</td><td>nhiều hơn k</td><td>P(X &gt; k)</td><td>1 − F(k)</td></tr>
<tr><td>between a and b (inclusive)</td><td>từ a đến b (gồm cả hai đầu)</td><td>P(a ≤ X ≤ b)</td><td>F(b) − F(a − 1)</td></tr>
<tr><td>at least one</td><td>ít nhất một</td><td>P(X ≥ 1)</td><td>1 − F(0) = 1 − (1 − p)<sup>n</sup></td></tr>
</tbody>
</table>
<div class="formula"><span class="lbl">Ba phép chuyển cần thuộc</span>P(X ≥ k) = 1 − F(k − 1) &nbsp;&nbsp; P(a ≤ X ≤ b) = F(b) − F(a − 1)<br>P(X = x) = F(x) − F(x − 1) &nbsp;&nbsp; P(X ≥ 1) = 1 − (1 − p)<sup>n</sup></div>
<p><strong>Vì sao 1 − F(k − 1)?</strong> "Ít nhất k" và "nhiều nhất k − 1" là hai phần bù nhau của mọi kết cục; cộng lại bằng 1. Tương tự "từ a đến b" = (mọi giá trị ≤ b) bỏ đi (mọi giá trị ≤ a − 1) — vì bỏ đi, nên phải trừ F(a − 1) chứ không phải F(a) (nếu trừ F(a) là bạn đã vứt luôn giá trị a). Lỗi "lệch một nấc" này là phương án nhiễu quen thuộc.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Gạch chân từ khoá</div><div class="lz-nsub">at least / at most / more than / fewer than / between / exactly / at least one.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Viết bằng ký hiệu</div><div class="lz-nsub">P(X ≥ 2), P(X ≤ 3), P(1 ≤ X ≤ 3)… rồi kiểm ≤ hay &lt;.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chọn đường ngắn</div><div class="lz-nsub">Ít số hạng thì cộng f; "ít nhất" thì lấy 1 − (phần ngắn bù).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Đổi sang F</div><div class="lz-nsub">Áp bảng chuyển ở trên, chú ý F(k − 1) so với F(k).</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Tính, rồi tự kiểm</div><div class="lz-nsub">Kết quả trong [0, 1]; "at least" ≥ "exactly"; làm tròn 4 chữ số.</div></div></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "&gt;" khác "≥", và "between" có thể gồm hay không gồm hai đầu.</strong> Với biến nguyên, P(X &gt; 4) = 1 − F(4) còn P(X ≥ 4) = 1 − F(3): khác nhau đúng một số hạng f(4). Đề có thể viết "between 2 and 4, inclusive" (gồm cả hai đầu) hoặc chỉ "between"; hãy đọc kỹ đề, và dùng các phương án làm manh mối xem đề muốn gồm hay không gồm hai đầu.</p></div>

<h3>5. Tra bảng và Excel BINOM.DIST</h3>
<p>Phụ lục của giáo trình Montgomery (tuỳ bản in) có <strong>bảng nhị thức cộng dồn</strong> (cumulative binomial probabilities): với mỗi n, p và x cho sẵn F(x) = P(X ≤ x). Dù thi bằng tay hay bằng máy, biết dùng bảng/Excel giúp bạn kiểm lại đáp số. Hàm Excel:</p>
<div class="formula"><span class="lbl">Excel</span>=BINOM.DIST(x, n, p, TRUE) &nbsp;→ F(x) = P(X ≤ x) &nbsp;(cumulative = TRUE: cộng dồn)<br>=BINOM.DIST(x, n, p, FALSE) → f(x) = P(X = x) &nbsp;(cumulative = FALSE: đúng bằng)</div>
<p>(Excel đời cũ viết <code>BINOMDIST</code>, cùng tham số.) Tham số theo thứ tự: số thành công x, số lần thử n, xác suất p, rồi TRUE/FALSE. Trong bài này ta không dùng hàm dựng sẵn: <code>math.comb</code> là đủ, viết f(x) một dòng, F(x) bằng tổng. Ví dụ 4 dưới đây dựng cả bảng F cho Bin(10, 0.3).</p>

<h3>✍ Ví dụ tính tay</h3>
<h4>Ví dụ 1 (dễ) — đều rời rạc</h4>
<p><strong>Đề.</strong> Hệ thống gán ngẫu nhiên mỗi người dùng một nhóm thử nghiệm đánh số nguyên từ 5 đến 14, mọi số như nhau. Gọi X là số hiệu nhóm. Tính μ, σ², σ, P(X ≥ 12), và E(3X + 2), V(3X + 2).</p>
<p><strong>Nhận diện:</strong> "mọi số như nhau", các số nguyên liên tiếp ⇒ đều rời rạc (discrete uniform).</p>
<ol>
<li>n = b − a + 1 = 14 − 5 + 1 = 10; f(x) = 1/10 = 0.1.</li>
<li>μ = (5 + 14)/2 = <strong>9.5</strong>.</li>
<li>σ² = (10² − 1)/12 = 99/12 = <strong>8.25</strong>; σ = √8.25 ≈ <strong>2.8723</strong>.</li>
<li>P(X ≥ 12) = P(X = 12, 13 hoặc 14) = 3/10 = <strong>0.3000</strong>.</li>
<li>E(3X + 2) = 3 · 9.5 + 2 = <strong>30.5</strong>; V(3X + 2) = 3² · 8.25 = <strong>74.25</strong> (luật bài 3.4: hằng số cộng 2 không ảnh hưởng, hệ số 3 bị bình phương).</li>
</ol>
<p><strong>Kết luận:</strong> số hiệu nhóm trung bình 9.5, dao động σ ≈ 2.87; 30% người dùng rơi vào nhóm 12 trở lên.</p>
<pre><code class="language-python"># Ví dụ 1: X đều rời rạc trên 5, 6, ..., 14 / Example 1: X discrete uniform on 5..14
a, b = 5, 14
n = b - a + 1
mu = (a + b) / 2
v = ((b - a + 1) ** 2 - 1) / 12
print(f"n = {n}, f(x) = 1/n = {1 / n:.4f}")
print(f"mu = (a+b)/2 = {mu:.4f}")
print(f"V(X) = (n^2 - 1)/12 = {v:.4f}, sigma = {v ** 0.5:.4f}")
print(f"P(X &gt;= 12) = {sum(1 for x in range(a, b + 1) if x &gt;= 12)}/{n} = {sum(1 for x in range(a, b + 1) if x &gt;= 12) / n:.4f}")
print(f"Y = 3X + 2: E(Y) = {3 * mu + 2:.4f}, V(Y) = {9 * v:.4f}")
# kiểm bằng liệt kê / check by listing
xs = list(range(a, b + 1))
m = sum(xs) / n
print(f"check by listing: mu = {m:.4f}, V = {sum((x - m) ** 2 for x in xs) / n:.4f}")</code></pre>
<div class="out">n = 10, f(x) = 1/n = 0.1000
mu = (a+b)/2 = 9.5000
V(X) = (n^2 - 1)/12 = 8.2500, sigma = 2.8723
P(X &gt;= 12) = 3/10 = 0.3000
Y = 3X + 2: E(Y) = 30.5000, V(Y) = 74.2500
check by listing: mu = 9.5000, V = 8.2500</div>

<h4>Ví dụ 2 (vừa) — nhị thức đúng x</h4>
<p><strong>Đề.</strong> Nhóm SWP391 mở 8 pull request. Mỗi PR qua CI ngay lần đầu với xác suất 0.7 (số giả định), các PR độc lập. Gọi X là số PR qua CI ngay lần đầu. Tính P(X = 6), P(X ≥ 7), μ, σ.</p>
<p><strong>Nhận diện:</strong> n = 8 cố định, hai kết cục (qua/không), độc lập, p = 0.7 không đổi ⇒ X ~ Bin(8, 0.7). "exactly 6" ⇒ dùng f(6).</p>
<ol>
<li>C(8, 6) = 8!/(6! 2!) = (8·7)/2 = 28.</li>
<li>0.7<sup>6</sup> = 0.117649; (1 − 0.7)<sup>8−6</sup> = 0.3<sup>2</sup> = 0.09.</li>
<li>P(X = 6) = 28 · 0.117649 · 0.09 ≈ <strong>0.2965</strong>.</li>
<li>"At least 7" = 7 hoặc 8: f(7) = C(8, 7) · 0.7<sup>7</sup> · 0.3 = 8 · 0.082354 · 0.3 ≈ 0.1977; f(8) = 0.7<sup>8</sup> ≈ 0.0576. P(X ≥ 7) ≈ 0.1977 + 0.0576 = <strong>0.2553</strong>.</li>
<li>μ = np = 8 · 0.7 = <strong>5.6</strong>; σ² = 8 · 0.7 · 0.3 = 1.68; σ = √1.68 ≈ <strong>1.2961</strong>.</li>
</ol>
<p><strong>Kết luận:</strong> kỳ vọng 5.6 PR qua ngay; giá trị hay gặp nhất không phải 5.6 (không nguyên) mà là 6 PR (xác suất xấp xỉ 0.2965). Tổng f(0..8) = 1 là phép tự kiểm.</p>
<pre><code class="language-python"># Ví dụ 2: X ~ Bin(8, 0.7), số PR qua CI ngay lần đầu (số giả định) / passing CI first time (assumed)
from math import comb
n, p = 8, 0.7
def f(x):
    return comb(n, x) * p ** x * (1 - p) ** (n - x)
print(f"C(8,6) = {comb(8, 6)}, 0.7^6 = {0.7 ** 6:.6f}, 0.3^2 = {0.3 ** 2:.2f}")
print(f"P(X = 6) = {f(6):.4f}")
print(f"P(X = 7) = {f(7):.4f}, P(X = 8) = {f(8):.4f}")
print(f"P(X &gt;= 7) = {f(7) + f(8):.4f}")
print(f"mu = np = {n * p:.4f}, V = np(1-p) = {n * p * (1 - p):.4f}, sigma = {(n * p * (1 - p)) ** 0.5:.4f}")
print(f"sum f(x) for x = 0..8 = {sum(f(x) for x in range(n + 1)):.4f}")</code></pre>
<div class="out">C(8,6) = 28, 0.7^6 = 0.117649, 0.3^2 = 0.09
P(X = 6) = 0.2965
P(X = 7) = 0.1977, P(X = 8) = 0.0576
P(X &gt;= 7) = 0.2553
mu = np = 5.6000, V = np(1-p) = 1.6800, sigma = 1.2961
sum f(x) for x = 0..8 = 1.0000</div>

<h4>Ví dụ 3 (khó, cỡ đề FE) — "at least", "between", tìm n</h4>
<p><strong>Đề.</strong> Một lô chip: mỗi chip lỗi độc lập với xác suất 0.05 (ví dụ). Kiểm 15 chip; X là số chip lỗi. (a) P(ít nhất 2 chip lỗi). (b) P(từ 1 đến 3 chip lỗi). (c) μ và σ. (d) Phải kiểm ít nhất bao nhiêu chip để xác suất gặp ít nhất một chip lỗi đạt từ 0.90 trở lên?</p>
<p><strong>Nhận diện:</strong> X ~ Bin(15, 0.05); "at least 2" ⇒ 1 − F(1); "between 1 and 3" ⇒ F(3) − F(0); (d) "at least one" ⇒ 1 − (1 − p)<sup>m</sup>.</p>
<ol>
<li>f(0) = 0.95<sup>15</sup> ≈ 0.4633; f(1) = 15 · 0.05 · 0.95<sup>14</sup> ≈ 0.3658.</li>
<li>(a) P(X ≥ 2) = 1 − f(0) − f(1) = 1 − 0.4633 − 0.3658 ≈ <strong>0.1710</strong>. (Chọn phần bù vì chỉ có 2 số hạng thay vì 14.)</li>
<li>(b) P(1 ≤ X ≤ 3) = F(3) − F(0) ≈ 0.9945 − 0.4633 = <strong>0.5312</strong>. (Trừ F(0), không phải F(1).)</li>
<li>(c) μ = 15 · 0.05 = <strong>0.75</strong>; σ = √(15 · 0.05 · 0.95) = √0.7125 ≈ <strong>0.8441</strong>.</li>
<li>(d) Cần 1 − 0.95<sup>m</sup> ≥ 0.90 ⇔ 0.95<sup>m</sup> ≤ 0.10 ⇔ m ≥ ln 0.10 / ln 0.95 ≈ 44.89, tức <strong>m = 45</strong>. Thử: m = 44 cho 0.8953 (chưa đủ), m = 45 cho 0.9006.</li>
</ol>
<p><strong>Kết luận:</strong> 15 chip cho xác suất bắt được lỗi chỉ 0.5367 (1 − 0.95<sup>15</sup>); muốn chắc 90% phải kiểm cỡ 45 chip. Bài học: lỗi hiếm thì mẫu nhỏ dễ bỏ sót.</p>
<pre><code class="language-python"># Ví dụ 3: n = 15 chip, mỗi chip lỗi với p = 0.05 / 15 chips, each defective with p = 0.05
from math import comb
n, p = 15, 0.05
def f(x):
    return comb(n, x) * p ** x * (1 - p) ** (n - x)
def F(x):
    return sum(f(k) for k in range(0, x + 1))
print(f"f(0) = {f(0):.4f}, f(1) = {f(1):.4f}")
print(f"(a) P(X &gt;= 2) = 1 - f(0) - f(1) = {1 - f(0) - f(1):.4f}")
print(f"(b) P(1 &lt;= X &lt;= 3) = F(3) - F(0) = {F(3):.4f} - {F(0):.4f} = {F(3) - F(0):.4f}")
print(f"(c) mu = {n * p:.4f}, sigma = {(n * p * (1 - p)) ** 0.5:.4f}")
print(f"(d) P(at least one defective in 15) = 1 - 0.95^15 = {1 - 0.95 ** 15:.4f}")
m = 1
while 1 - 0.95 ** m &lt; 0.90:
    m += 1
print(f"    smallest m with 1 - 0.95^m &gt;= 0.90: m = {m}  (m-1 = {m - 1}: {1 - 0.95 ** (m - 1):.4f}, m: {1 - 0.95 ** m:.4f})")</code></pre>
<div class="out">f(0) = 0.4633, f(1) = 0.3658
(a) P(X &gt;= 2) = 1 - f(0) - f(1) = 0.1710
(b) P(1 &lt;= X &lt;= 3) = F(3) - F(0) = 0.9945 - 0.4633 = 0.5312
(c) mu = 0.7500, sigma = 0.8441
(d) P(at least one defective in 15) = 1 - 0.95^15 = 0.5367
    smallest m with 1 - 0.95^m &gt;= 0.90: m = 45  (m-1 = 44: 0.8953, m: 0.9006)</div>

<h4>Ví dụ 4 (vừa) — tra bảng cộng dồn / Excel</h4>
<p><strong>Đề.</strong> X ~ Bin(10, 0.3). Dùng bảng F(x) bên dưới (Excel: <code>=BINOM.DIST(x, 10, 0.3, TRUE)</code>), tính P(X = 3), P(X ≥ 4), P(2 ≤ X ≤ 5), P(2 &lt; X ≤ 5), P(X &lt; 2).</p>
<ol>
<li>P(X = 3) = F(3) − F(2) = 0.6496 − 0.3828 = <strong>0.2668</strong> (Excel: <code>=BINOM.DIST(3,10,0.3,FALSE)</code>).</li>
<li>P(X ≥ 4) = 1 − F(3) = 1 − 0.6496 = <strong>0.3504</strong>.</li>
<li>P(2 ≤ X ≤ 5) = F(5) − F(1) = 0.9527 − 0.1493 = <strong>0.8034</strong> theo số làm tròn trong bảng; Python giữ nhiều chữ số hơn nên in <strong>0.8033</strong> — lệch chữ số cuối do làm tròn khi tra bảng; đề trắc nghiệm sẽ chọn phương án gần nhất, và đáp án chuẩn là 0.8033.</li>
<li>P(2 &lt; X ≤ 5) = F(5) − F(2) = <strong>0.5699</strong> (khác câu trước đúng một số hạng f(2) = 0.2335 — đây là phương án nhiễu).</li>
<li>P(X &lt; 2) = F(1) = <strong>0.1493</strong>.</li>
</ol>
<pre><code class="language-python"># Ví dụ 4: dùng bảng cộng dồn Bin(10, 0.3) / using a cumulative table, Bin(10, 0.3)
from math import comb
n, p = 10, 0.3
f = [comb(n, x) * p ** x * (1 - p) ** (n - x) for x in range(n + 1)]
F = [sum(f[: x + 1]) for x in range(n + 1)]
print("x   F(x) = P(X &lt;= x)   (Excel: =BINOM.DIST(x, 10, 0.3, TRUE))")
for x in range(n + 1):
    print(f"{x:&lt;3} {F[x]:.4f}")
print(f"P(X = 3)       = F(3) - F(2)  = {F[3]:.4f} - {F[2]:.4f} = {F[3] - F[2]:.4f}   (BINOM.DIST(3,10,0.3,FALSE) = {f[3]:.4f})")
print(f"P(X &gt;= 4)      = 1 - F(3)     = {1 - F[3]:.4f}")
print(f"P(X &gt; 4)       = 1 - F(4)     = {1 - F[4]:.4f}")
print(f"P(2 &lt;= X &lt;= 5) = F(5) - F(1)  = {F[5]:.4f} - {F[1]:.4f} = {F[5] - F[1]:.4f}")
print(f"P(2 &lt; X &lt;= 5)  = F(5) - F(2)  = {F[5] - F[2]:.4f}")
print(f"P(X &lt; 2)       = F(1)         = {F[1]:.4f}")</code></pre>
<div class="out">x   F(x) = P(X &lt;= x)   (Excel: =BINOM.DIST(x, 10, 0.3, TRUE))
0   0.0282
1   0.1493
2   0.3828
3   0.6496
4   0.8497
5   0.9527
6   0.9894
7   0.9984
8   0.9999
9   1.0000
10  1.0000
P(X = 3)       = F(3) - F(2)  = 0.6496 - 0.3828 = 0.2668   (BINOM.DIST(3,10,0.3,FALSE) = 0.2668)
P(X &gt;= 4)      = 1 - F(3)     = 0.3504
P(X &gt; 4)       = 1 - F(4)     = 0.1503
P(2 &lt;= X &lt;= 5) = F(5) - F(1)  = 0.9527 - 0.1493 = 0.8033
P(2 &lt; X &lt;= 5)  = F(5) - F(2)  = 0.5699
P(X &lt; 2)       = F(1)         = 0.1493</div>
<p><strong>Kết luận:</strong> nhìn bảng F thấy ngay: giá trị F tăng dần tới 1; phần lớn khối lượng ở x = 1..5 (với μ = 3).</p>

<h3>🐍 Kiểm bằng Python</h3>
<p>Lưu mỗi đoạn mã thành tệp rồi chạy: <code>python3 ten.py</code> (Mac) hoặc <code>py ten.py</code> (Windows). Hai chương trình tổng hợp: <strong>mô phỏng Monte Carlo</strong> (làm lại thí nghiệm 100 000 lần để <em>thấy</em> bảng xác suất hiện ra; <code>random.seed(291)</code> cố định nên chạy lại cho đúng cùng kết quả) và <strong>so sánh có hoàn lại / không hoàn lại</strong> (bẫy ở mục 2).</p>
<pre><code class="language-python"># Mô phỏng Bin(10, 0.3) 100000 lần / simulate Bin(10, 0.3) 100000 times
import random
from math import comb
random.seed(291)
n, p, N = 10, 0.3, 100000
count = [0] * (n + 1)
for _ in range(N):
    x = sum(1 for _ in range(n) if random.random() &lt; p)
    count[x] += 1
xs = [x for x in range(n + 1) for _ in range(count[x])]
m = sum(xs) / N
v = sum((x - m) ** 2 for x in xs) / N
print(f"sample mean = {m:.4f}   (np = {n * p:.4f})")
print(f"sample var  = {v:.4f}   (np(1-p) = {n * p * (1 - p):.4f})")
print("x  simulated  exact   bar (simulated)")
for x in range(n + 1):
    ex = comb(n, x) * p ** x * (1 - p) ** (n - x)
    print(f"{x:&lt;2} {count[x] / N:.4f}     {ex:.4f}  " + "#" * round(count[x] / N * 100))
# đều rời rạc: xúc xắc / discrete uniform: a die
rolls = [random.randint(1, 6) for _ in range(N)]
m = sum(rolls) / N
print(f"die: mean = {m:.4f} (3.5), var = {sum((r - m) ** 2 for r in rolls) / N:.4f} (35/12 = {35 / 12:.4f})")</code></pre>
<div class="out">sample mean = 2.9992   (np = 3.0000)
sample var  = 2.0993   (np(1-p) = 2.1000)
x  simulated  exact   bar (simulated)
0  0.0282     0.0282  ###
1  0.1217     0.1211  ############
2  0.2325     0.2335  #######################
3  0.2681     0.2668  ###########################
4  0.1988     0.2001  ####################
5  0.1031     0.1029  ##########
6  0.0373     0.0368  ####
7  0.0088     0.0090  #
8  0.0013     0.0014  
9  0.0002     0.0001  
10 0.0000     0.0000  
die: mean = 3.5010 (3.5), var = 2.9165 (35/12 = 2.9167)</div>
<p>Tần suất mô phỏng khớp công thức tới khoảng 0.001; trung bình mẫu ≈ 3 = np và phương sai mẫu ≈ 2.1 = np(1 − p). Xúc xắc (đều rời rạc 1..6) cho trung bình ≈ 3.5 và phương sai ≈ 2.9167 = 35/12 = (36 − 1)/12. Đây là luật số lớn (bài 3.4) đang chạy.</p>
<pre><code class="language-python"># Bốc 5 lá từ bộ bài 52, đếm số lá cơ (13 lá cơ): có hoàn lại vs không hoàn lại / 5 cards, count hearts: with vs without replacement
from math import comb
n, p = 5, 13 / 52
print("x  with replacement (binomial)   without replacement (hypergeometric)")
for x in range(n + 1):
    b = comb(n, x) * p ** x * (1 - p) ** (n - x)
    h = comb(13, x) * comb(39, n - x) / comb(52, n)
    print(f"{x}  {b:.4f}                        {h:.4f}")
print(f"variance: binomial {n * p * (1 - p):.4f}, hypergeometric {n * p * (1 - p) * (52 - n) / (52 - 1):.4f}")
# cùng tỉ lệ 25% nhưng quần thể lớn hơn thì hai cột gần nhau hơn / same 25% but bigger population: columns get closer
for N in (52, 520, 5200):
    K = N // 4
    h2 = comb(K, 2) * comb(N - K, 3) / comb(N, 5)
    print(f"N = {N:&lt;5} P(X = 2) hypergeometric = {h2:.4f}   binomial = {comb(5, 2) * 0.25 ** 2 * 0.75 ** 3:.4f}")</code></pre>
<div class="out">x  with replacement (binomial)   without replacement (hypergeometric)
0  0.2373                        0.2215
1  0.3955                        0.4114
2  0.2637                        0.2743
3  0.0879                        0.0815
4  0.0146                        0.0107
5  0.0010                        0.0005
variance: binomial 0.9375, hypergeometric 0.8640
N = 52    P(X = 2) hypergeometric = 0.2743   binomial = 0.2637
N = 520   P(X = 2) hypergeometric = 0.2647   binomial = 0.2637
N = 5200  P(X = 2) hypergeometric = 0.2638   binomial = 0.2637</div>
<p>Cùng tỉ lệ 25% lá cơ, bốc <em>không hoàn lại</em> cho bảng khác (và phương sai nhỏ hơn: 0.8640 so với 0.9375, đúng hệ số (N − n)/(N − 1) = 47/51 ở bài 3.7). Khi quần thể lên 520 rồi 5200 thì hai cột tiến sát nhau — lý do nhị thức vẫn dùng được khi lấy mẫu nhỏ từ quần thể rất lớn.</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p><strong>(a) Các dạng câu của phần này trong PT/FE</strong> (rút từ đề thật, nói định tính): (1) đều rời rạc trên các số nguyên liên tiếp rồi hỏi E(aX + b), hoặc bội của V(X) như "3V(X)" (đề cho a..b, phải tính n = b − a + 1 trước); (2) ngược: cho E(X) và các giá trị b, b + 1, …, b + k rồi tìm b (từ μ = b + k/2); (3) nhị thức "tìm xác suất ít nhất / nhiều nhất / đúng x" với bối cảnh lỗi sản xuất, trả lời câu hỏi đúng-sai; (4) nhị thức làm bước đệm cho xấp xỉ chuẩn (đề cho n lớn như 200, p = 0.4 rồi hỏi xác suất ≤ một ngưỡng — học ở bài 4.8) và cho kiểm định tỷ lệ (chương 9); (5) câu khái niệm "tình huống nào là nhị thức".</p>
<p><strong>Từ khoá báo hiệu trong đề:</strong> "each … independently" (độc lập), "n trials / sample of n" (n cố định), "probability of success p" (tham số), "at least / at most / no more than / fewer than / between … inclusive / exactly" (đổi sang F), "without replacement" (đừng dùng nhị thức), "number of trials until the first …" (không phải nhị thức: hình học), "discrete uniform on the integers a … b" (đều rời rạc).</p>
<p><strong>(b) Câu trắc nghiệm kiểu đề thật</strong> (số khác đề thật; chương trình <code>11-de.py</code> kiểm mọi đáp số, phần dưới).</p>
<p><strong>Câu 1.</strong> X has a discrete uniform distribution on the integers 3, 4, …, 12. The variance V(X) is: &nbsp;A. 8.2500 &nbsp; B. 6.7500 &nbsp; C. 8.3333 &nbsp; D. 2.8723.<br><strong>Đáp án A.</strong> n = 12 − 3 + 1 = 10; V = (10² − 1)/12 = 99/12 = 8.25. <em>Nhiễu:</em> B = (b − a)²/12 (công thức của đều <em>liên tục</em>), C = n²/12 (quên "− 1"), D = σ (đề hỏi phương sai, không phải độ lệch chuẩn).</p>
<p><strong>Câu 2.</strong> X is discrete uniform on the integers b, b + 1, …, b + 6, and E(X) = 15. Find b. &nbsp;A. 8 &nbsp; B. 12 &nbsp; C. 9 &nbsp; D. 15.<br><strong>Đáp án B.</strong> Giá trị lớn nhất là b + 6 nên μ = (b + b + 6)/2 = b + 3 = 15 ⇒ b = 12. <em>Nhiễu:</em> A = 15 − 7 (đếm 7 giá trị rồi trừ cả 7), C = 15 − 6 (quên chia đôi), D = bằng chính E(X).</p>
<p><strong>Câu 3.</strong> A process makes a defective part with probability 0.25, independently. In a sample of 12 parts, what is the probability that exactly 3 are defective? &nbsp;A. 0.6488 &nbsp; B. 0.2581 &nbsp; C. 0.6093 &nbsp; D. 0.0012.<br><strong>Đáp án B.</strong> X ~ Bin(12, 0.25): C(12, 3) · 0.25<sup>3</sup> · 0.75<sup>9</sup> = 220 · 0.015625 · 0.075085 ≈ 0.2581. <em>Nhiễu:</em> A = P(X ≤ 3) (cộng dồn, nhưng đề hỏi "exactly"), C = P(X ≥ 3), D = quên C(12, 3) = 220.</p>
<p><strong>Câu 4.</strong> A batch has 10 independent items, each defective with probability 0.1. P(at least one defective) = ? &nbsp;A. 0.3487 &nbsp; B. 0.3874 &nbsp; C. 0.2639 &nbsp; D. 0.6513.<br><strong>Đáp án D.</strong> 1 − P(X = 0) = 1 − 0.9<sup>10</sup> = 1 − 0.3487 = 0.6513. <em>Nhiễu:</em> A = P(X = 0) (quên "1 −"), B = P(X = 1) (hiểu "at least one" thành "exactly one"), C = P(X ≥ 2) (lệch nấc).</p>
<p><strong>Câu 5.</strong> X ~ Bin(10, 0.3). P(2 ≤ X ≤ 4) = ? &nbsp;A. 0.4669 &nbsp; B. 0.8497 &nbsp; C. 0.7004 &nbsp; D. 0.5003.<br><strong>Đáp án C.</strong> F(4) − F(1) = 0.8497 − 0.1493 = 0.7004. <em>Nhiễu:</em> A = F(4) − F(2) (loại luôn giá trị 2: "2 &lt; X ≤ 4"), B = F(4) (quên trừ phần dưới), D = F(3) − F(1) (loại giá trị 4).</p>
<p><strong>Câu 6.</strong> X ~ Bin(40, 0.15). The standard deviation of X is: &nbsp;A. 5.1000 &nbsp; B. 2.4495 &nbsp; C. 6.0000 &nbsp; D. 2.2583.<br><strong>Đáp án D.</strong> σ = √(40 · 0.15 · 0.85) = √5.1 ≈ 2.2583. <em>Nhiễu:</em> A = phương sai (quên căn), B = √(np) = √6 (quên "(1 − p)"), C = μ.</p>
<pre><code class="language-python"># Đáp số các câu trong mục Đề thi hay hỏi / answers of the exam-style questions
from math import comb
def f(n, p, x):
    return comb(n, x) * p ** x * (1 - p) ** (n - x)
def F(n, p, x):
    return sum(f(n, p, k) for k in range(0, x + 1))
# Q1: đều rời rạc 3..12, V(X)
a, b = 3, 12
print(f"Q1: V = ((b-a+1)^2-1)/12 = {((b - a + 1) ** 2 - 1) / 12:.4f}; wrong (b-a)^2/12 = {(b - a) ** 2 / 12:.4f}; n^2/12 = {(b - a + 1) ** 2 / 12:.4f}; sigma = {(((b - a + 1) ** 2 - 1) / 12) ** 0.5:.4f}")
# Q2: đều trên b, b+1, ..., b+6 với E(X) = 15
print(f"Q2: mean = b + 3 = 15 -&gt; b = {15 - 3}; wrong: 15 - 7 = {15 - 7}, 15 - 6 = {15 - 6}")
# Q3: P(X = 3), n = 12, p = 0.25
print(f"Q3: P(X = 3) = {f(12, 0.25, 3):.4f}; wrong: P(X &lt;= 3) = {F(12, 0.25, 3):.4f}; P(X &gt;= 3) = {1 - F(12, 0.25, 2):.4f}; forgot C(n, x): {0.25 ** 3 * 0.75 ** 9:.4f}")
# Q4: ít nhất 1 lỗi, n = 10, p = 0.1
print(f"Q4: P(X &gt;= 1) = {1 - f(10, 0.1, 0):.4f}; wrong: P(X = 0) = {f(10, 0.1, 0):.4f}; P(X = 1) = {f(10, 0.1, 1):.4f}; P(X &gt;= 2) = {1 - F(10, 0.1, 1):.4f}")
# Q5: từ 2 đến 4 (gồm 2 và 4), n = 10, p = 0.3
print(f"Q5: P(2 &lt;= X &lt;= 4) = F(4) - F(1) = {F(10, 0.3, 4) - F(10, 0.3, 1):.4f}; wrong F(4) - F(2) = {F(10, 0.3, 4) - F(10, 0.3, 2):.4f}; F(4) = {F(10, 0.3, 4):.4f}; F(3) - F(1) = {F(10, 0.3, 3) - F(10, 0.3, 1):.4f}")
# Q6: độ lệch chuẩn, n = 40, p = 0.15
n, p = 40, 0.15
print(f"Q6: mu = {n * p:.4f}, V = {n * p * (1 - p):.4f}, sigma = {(n * p * (1 - p)) ** 0.5:.4f}; wrong sqrt(np) = {(n * p) ** 0.5:.4f}")</code></pre>
<div class="out">Q1: V = ((b-a+1)^2-1)/12 = 8.2500; wrong (b-a)^2/12 = 6.7500; n^2/12 = 8.3333; sigma = 2.8723
Q2: mean = b + 3 = 15 -&gt; b = 12; wrong: 15 - 7 = 8, 15 - 6 = 9
Q3: P(X = 3) = 0.2581; wrong: P(X &lt;= 3) = 0.6488; P(X &gt;= 3) = 0.6093; forgot C(n, x): 0.0012
Q4: P(X &gt;= 1) = 0.6513; wrong: P(X = 0) = 0.3487; P(X = 1) = 0.3874; P(X &gt;= 2) = 0.2639
Q5: P(2 &lt;= X &lt;= 4) = F(4) - F(1) = 0.7004; wrong F(4) - F(2) = 0.4669; F(4) = 0.8497; F(3) - F(1) = 0.5003
Q6: mu = 6.0000, V = 5.1000, sigma = 2.2583; wrong sqrt(np) = 2.4495</div>
<p><strong>(c) Mẹo làm nhanh và tự kiểm.</strong> Với "at least one" luôn dùng 1 − (1 − p)<sup>n</sup>. Chọn đường ngắn: P(X ≥ 2) với n lớn thì lấy 1 − f(0) − f(1). Tự kiểm: mọi xác suất trong [0, 1]; "at least k" ≥ "exactly k"; μ = np phải nằm trong [0, n]; σ² = np(1 − p) ≤ n/4; nếu p nhỏ, σ² gần μ. Với đều rời rạc: μ nằm giữa a và b, σ² dương khi n ≥ 2.</p>
<p><strong>(d) Bẫy hay sai:</strong> quên C(n, x); đảo p với 1 − p; nhầm "&gt;" với "≥"; trừ nhầm F(a) thay vì F(a − 1); dùng nhị thức khi bốc không hoàn lại; dùng (b − a)²/12; trả phương sai khi đề hỏi σ; làm tròn trung gian quá sớm (giữ ≥ 5 chữ số).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "p" không phải lúc nào cũng là 0.5 hay 1/n.</strong> Hai kết cục không có nghĩa là mỗi kết cục xác suất ½: một request thành công/lỗi có thể 0.999/0.001. Cũng đừng lấy nhầm p của "lỗi" thành p của "đúng": xác định thứ bạn đếm trước, rồi p là xác suất của <em>chính thứ đó</em>.</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Nhị thức xuất hiện mỗi khi bạn đếm "bao nhiêu trong n cái bị/được". Ba tình huống (mọi số là <strong>số giả định</strong>, cuongthai.com chỉ làm bối cảnh):</p>
<ul>
<li><strong>Kiểm soát chất lượng / SLA.</strong> Lô 20 request, mỗi request timeout độc lập với xác suất 0.02. Xác suất cả lô không timeout, hay ít nhất 1 lần timeout: tính bằng 1 − 0.98<sup>20</sup>. Công cụ: Excel <code>BINOM.DIST</code>, Python <code>math.comb</code>, hoặc SQL đếm tỉ lệ lỗi.</li>
<li><strong>Bảo mật.</strong> Kẻ tấn công đoán mật khẩu, mỗi lần đúng 0.001: P(ít nhất một lần đúng) = 1 − 0.999<sup>n</sup> tăng nhanh theo số lần thử n. Vì vậy hệ thống giới hạn số lần thử (rate limiting) và khoá tài khoản: không thay đổi p, nhưng chặn n.</li>
<li><strong>A/B test.</strong> Mỗi khách truy cập "chuyển đổi" (đăng ký) hay không là Bernoulli; số người chuyển đổi trong n người là nhị thức. Ngay cả khi tỉ lệ thật không đổi, số đếm vẫn nảy theo σ = √(np(1 − p)); vì thế phải đủ mẫu mới kết luận (chi tiết ở khoá thống kê: <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-1-vi-sao-ab">Statistics &amp; Data Science bài 8.1</a>).</li>
</ul>
<pre><code class="language-python"># Thực chiến (số giả định) / in practice (assumed numbers)
from math import comb
def f(n, p, x):
    return comb(n, x) * p ** x * (1 - p) ** (n - x)
# 1) Lô 20 request, mỗi request timeout độc lập với p = 0.02 / batch of 20 requests, each times out with p = 0.02
n, p = 20, 0.02
print(f"batch of {n}: E(timeouts) = {n * p:.2f}, P(no timeout) = {f(n, p, 0):.4f}, P(at least 1) = {1 - f(n, p, 0):.4f}")
print(f"P(at least 3) = {1 - sum(f(n, p, x) for x in range(3)):.4f}")
# 2) Kẻ tấn công thử mật khẩu, mỗi lần đúng với p = 0.001 / attacker guesses, each right with p = 0.001
p = 0.001
print("attempts n   P(at least one success) = 1 - (1 - p)^n")
for n in (5, 100, 1000, 10000):
    print(f"{n:&lt;12} {1 - (1 - p) ** n:.4f}")
# 3) Retry 3 lần, mỗi lần hỏng độc lập 0.10 / 3 retries, each fails independently with 0.10
print(f"all 3 attempts fail (if independent) = {0.1 ** 3:.4f}  -&gt; success {1 - 0.1 ** 3:.4f}")
print("but if the service is down, failures are NOT independent: the real success chance is far lower")</code></pre>
<div class="out">batch of 20: E(timeouts) = 0.40, P(no timeout) = 0.6676, P(at least 1) = 0.3324
P(at least 3) = 0.0071
attempts n   P(at least one success) = 1 - (1 - p)^n
5            0.0050
100          0.0952
1000         0.6323
10000        1.0000
all 3 attempts fail (if independent) = 0.0010  -&gt; success 0.9990
but if the service is down, failures are NOT independent: the real success chance is far lower</div>
<p>Đọc kết quả: lô 20 request có tới xấp xỉ 33% khả năng gặp ít nhất một timeout dù mỗi request chỉ 2% — nhân lên rất nhanh. Với mật khẩu, 5 lần thử chỉ cho 0.5% nhưng 1000 lần đã tới 63%: giới hạn n là biện pháp rẻ và hiệu quả. Dòng cuối là cảnh báo: "retry 3 lần, mỗi lần hỏng 10%" cho 0.001 chỉ khi các lần hỏng <em>độc lập</em>; nếu dịch vụ sập hẳn thì lần nào cũng hỏng — điều kiện độc lập bị phá, nhị thức không còn đúng.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Năm dịch vụ độc lập, mỗi cái sống 99%. Xác suất tất cả cùng sống? Ít nhất một cái chết?"</strong> Trả lời: nhị thức n = 5, p (chết) = 0.01. Tất cả sống = 0.99<sup>5</sup> ≈ 0.9510; ít nhất một chết = 1 − 0.9510 = 0.0490. Nói thêm: hệ thống nối tiếp tệ hơn từng phần; và "độc lập" thường là giả định lạc quan (hạ tầng chung).</li>
<li><strong>"Tung đồng xu công bằng 10 lần: xác suất đúng 5 ngửa? Ít nhất 8 ngửa?"</strong> C(10, 5)/2<sup>10</sup> = 252/1024 ≈ 0.2461; ít nhất 8: (45 + 10 + 1)/1024 = 56/1024 ≈ 0.0547. Nhấn mạnh: kết quả "đúng bằng kỳ vọng" cũng chỉ ~25%.</li>
<li><strong>"200 khách, tỉ lệ chuyển đổi thật 5%: thấy 5 người hay ít hơn thì có nghĩa gì?"</strong> μ = 10, σ ≈ 3.0822; P(X ≤ 5) ≈ 0.0623 — hiếm nhưng không phải bất khả thi (khoảng 1 trên 16 lần). Kết luận: một con số đếm nhỏ không đủ để kết luận có vấn đề; cần kiểm định (chương 9).</li>
</ul>
<pre><code class="language-python"># Phỏng vấn / interview
from math import comb
def f(n, p, x):
    return comb(n, x) * p ** x * (1 - p) ** (n - x)
# 1) 5 dịch vụ độc lập, mỗi cái sống 99% / 5 independent services, each up 99%
print(f"all 5 up = 0.99^5 = {0.99 ** 5:.4f}; at least one down = {1 - 0.99 ** 5:.4f}; E(down) = {5 * 0.01:.2f}")
# 2) Đồng xu công bằng, 10 lần / fair coin, 10 flips
print(f"exactly 5 heads = {comb(10, 5)}/{2 ** 10} = {f(10, 0.5, 5):.4f}")
print(f"at least 8 heads = {sum(comb(10, k) for k in (8, 9, 10))}/{2 ** 10} = {sum(f(10, 0.5, k) for k in (8, 9, 10)):.4f}")
# 3) 200 khách truy cập, tỉ lệ thật 5% / 200 visitors, true rate 5%
n, p = 200, 0.05
print(f"mu = {n * p:.1f}, sigma = {(n * p * (1 - p)) ** 0.5:.4f}")
print(f"P(X &lt;= 5) = {sum(f(n, p, x) for x in range(6)):.4f},  P(X &gt;= 15) = {1 - sum(f(n, p, x) for x in range(15)):.4f}")</code></pre>
<div class="out">all 5 up = 0.99^5 = 0.9510; at least one down = 0.0490; E(down) = 0.05
exactly 5 heads = 252/1024 = 0.2461
at least 8 heads = 56/1024 = 0.0547
mu = 10.0, sigma = 3.0822
P(X &lt;= 5) = 0.0623,  P(X &gt;= 15) = 0.0781</div>

<h3>★ Nâng cao / ngoài giáo trình (không thi)</h3>
<p>Ba điều thêm cho người tò mò. (1) <strong>Đệ quy tính nhanh:</strong> f(x + 1) = f(x) · ((n − x)/(x + 1)) · (p/(1 − p)), bắt đầu từ f(0) = (1 − p)<sup>n</sup> — cách phần mềm tính cả bảng mà không cần giai thừa lớn. (2) <strong>Giá trị hay gặp nhất (mode)</strong> là ⌊(n + 1)p⌋ (chỗ bảng đạt đỉnh; có thể hai giá trị khi (n + 1)p là số nguyên). (3) <strong>Cộng hai nhị thức độc lập cùng p</strong> thì được nhị thức: Bin(n₁, p) + Bin(n₂, p) = Bin(n₁ + n₂, p) — hợp lý vì đếm thành công trong n₁ lần rồi thêm n₂ lần là đếm trong n₁ + n₂ lần. Khi n lớn, bảng nhị thức có dạng hình chuông: de Moivre (1733) xấp xỉ nó bằng đường cong chuẩn (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-8-xap-xi-chuan-di-sau">bài 4.8</a>); khi n lớn mà p rất nhỏ, xấp xỉ bằng Poisson (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-8-poisson">bài 3.8</a>).</p>
<pre><code class="language-python"># Nâng cao (ngoài giáo trình): đệ quy f(x+1) = f(x) * (n-x)/(x+1) * p/(1-p), cộng hai nhị thức cùng p, mode
# Advanced (beyond the textbook): recursion, adding two binomials with the same p, mode
from math import comb, floor
n, p = 10, 0.3
f = [(1 - p) ** n]
for x in range(n):
    f.append(f[-1] * (n - x) / (x + 1) * p / (1 - p))
exact = [comb(n, x) * p ** x * (1 - p) ** (n - x) for x in range(n + 1)]
print("recursion matches formula:", all(abs(a - b) &lt; 1e-12 for a, b in zip(f, exact)))
print(f"mode = argmax f(x) = {max(range(n + 1), key=lambda x: f[x])}, floor((n+1)p) = {floor((n + 1) * p)}")
# Bin(4, 0.3) + Bin(6, 0.3) độc lập = Bin(10, 0.3) / independent sum is Bin(10, 0.3)
def pm(m, q):
    return [comb(m, x) * p ** x * (1 - p) ** (m - x) for x in range(m + 1)]
a, b = pm(4, p), pm(6, p)
conv = [sum(a[i] * b[k - i] for i in range(len(a)) if 0 &lt;= k - i &lt; len(b)) for k in range(11)]
print("Bin(4,.3) + Bin(6,.3) = Bin(10,.3):", all(abs(c - e) &lt; 1e-12 for c, e in zip(conv, exact)))</code></pre>
<div class="out">recursion matches formula: True
mode = argmax f(x) = 3, floor((n+1)p) = 3
Bin(4,.3) + Bin(6,.3) = Bin(10,.3): True</div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Bạn nộp 12 bài lên hệ thống; mỗi bài đúng ngay lần đầu với xác suất 0.8, độc lập (số giả định). Gọi X là số bài đúng lần đầu. <strong>Tính tay trên giấy trước:</strong> nhận diện phân phối, μ, σ, rồi P(X = 10).</li>
<li>Viết biểu thức cho "ít nhất 10 bài đúng" và "nhiều nhất 8 bài đúng" bằng F; tính bằng cách cộng f.</li>
<li>Chạy chương trình dưới đây và so với giấy. Đổi p thành 0.5: đoán trước μ, σ thay đổi thế nào, rồi chạy kiểm.</li>
<li>Tự bịa một tình huống trong đồ án của bạn có đủ ba điều kiện nhị thức, và một tình huống phá một điều kiện (giải thích điều kiện nào).</li>
</ol>
<p><strong>Đạt khi:</strong> chương trình in <code>P(X = 10) = 0.2835</code>, <code>P(X &gt;= 10) = 0.5583</code>, <code>P(X &lt;= 8) = 0.2054</code>, <code>mu = 9.60, sigma = 1.3856</code>, khớp với tính tay (μ = 12 · 0.8 = 9.6; σ = √(12 · 0.8 · 0.2) = √1.92).</p></div>
<pre><code class="language-python"># Thực hành: 12 bài nộp trên hệ thống, mỗi bài đúng lần đầu với p = 0.8 (số giả định) / 12 submissions, each correct first time with p = 0.8 (assumed)
from math import comb
n, p = 12, 0.8
def f(x):
    return comb(n, x) * p ** x * (1 - p) ** (n - x)
print(f"P(X = 10) = {f(10):.4f}")
print(f"P(X &gt;= 10) = {sum(f(x) for x in range(10, 13)):.4f}")
print(f"P(X &lt;= 8) = {sum(f(x) for x in range(0, 9)):.4f}")
print(f"mu = {n * p:.2f}, sigma = {(n * p * (1 - p)) ** 0.5:.4f}")</code></pre>
<div class="out">P(X = 10) = 0.2835
P(X &gt;= 10) = 0.5583
P(X &lt;= 8) = 0.2054
mu = 9.60, sigma = 1.3856</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Discrete uniform distribution (phân phối đều rời rạc)</span><span class="v">n = b − a + 1 giá trị nguyên liên tiếp, mỗi giá trị 1/n; μ = (a + b)/2, σ² = (n² − 1)/12.</span></div>
<div class="kv"><span class="k">Bernoulli trial (phép thử Bernoulli)</span><span class="v">một lần thử có hai kết cục thành công/thất bại, P(thành công) = p.</span></div>
<div class="kv"><span class="k">Binomial distribution (phân phối nhị thức)</span><span class="v">số thành công trong n lần thử độc lập cùng p: f(x) = C(n, x) p<sup>x</sup> (1 − p)<sup>n−x</sup>.</span></div>
<div class="kv"><span class="k">Independent trials (các lần thử độc lập)</span><span class="v">kết quả lần này không đổi xác suất lần khác; bị phá khi bốc không hoàn lại.</span></div>
<div class="kv"><span class="k">At least / at most (ít nhất / nhiều nhất)</span><span class="v">≥ k / ≤ k; đổi về F(x) = P(X ≤ x) rồi tính.</span></div>
<div class="kv"><span class="k">Cumulative distribution function (CDF, hàm phân phối tích luỹ)</span><span class="v">F(x) = P(X ≤ x); P(a ≤ X ≤ b) = F(b) − F(a − 1).</span></div>
<div class="kv"><span class="k">BINOM.DIST (hàm Excel)</span><span class="v">=BINOM.DIST(x, n, p, TRUE) ra F(x); FALSE ra f(x).</span></div>
<div class="kv"><span class="k">Without replacement (không hoàn lại)</span><span class="v">bốc rồi không bỏ lại; không độc lập ⇒ siêu bội, không phải nhị thức.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Đều rời rạc trên a..b: n = b − a + 1 giá trị, mỗi giá trị 1/n, μ = (a + b)/2, σ² = (n² − 1)/12 — chỉ phụ thuộc số giá trị n; đừng dùng (b − a)²/12 của biến liên tục.</li>
<li>Nhị thức cần n cố định, hai kết cục, độc lập, p không đổi; thiếu một điều kiện (nhất là "không hoàn lại") thì không dùng.</li>
<li>f(x) = C(n, x) p<sup>x</sup> (1 − p)<sup>n−x</sup> = (số chuỗi) × (xác suất mỗi chuỗi); μ = np, σ² = np(1 − p), σ = căn của σ².</li>
<li>"At least / at most / between" luôn quy về F(x): P(X ≥ k) = 1 − F(k − 1); P(a ≤ X ≤ b) = F(b) − F(a − 1); "at least one" = 1 − (1 − p)<sup>n</sup>.</li>
<li>Tra bảng cộng dồn hoặc Excel =BINOM.DIST(x, n, p, TRUE/FALSE); kiểm lại bằng Python (math.comb) và mô phỏng.</li>
<li>Tự kiểm: xác suất trong [0, 1], tổng f = 1, μ trong [0, n], σ² ≤ n/4, và đọc kỹ ≥ hay &gt;.</li>
</ul>
<p>📌 Đọc thêm và luyện đề:</p>
<a class="link-card" href="/exam?course=MAS291" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAS291</span><span class="lc-sub">Luyện đề PT/FE thật: các câu nhị thức, đều rời rạc và "ít nhất / nhiều nhất" ở chương 3.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Binomial_distribution" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Binomial distribution (Wikipedia)</span><span class="lc-sub">Định nghĩa, công thức, ví dụ và xấp xỉ của phân phối nhị thức, để đối chiếu với bài này.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/math.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Python math (docs.python.org)</span><span class="lc-sub">Tài liệu math.comb và các hàm toán dùng trong mọi chương trình của bài.</span></span>
</a>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-6-hinh-hoc-nhi-thuc-am">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Bài 3.6 — Hình học và nhị thức âm</span><span class="lc-sub">Bài tiếp theo: chờ đến lần thành công đầu tiên (n không cố định).</span></span>
</a>
</div>
`,
    },
    {
      title: "3.6 — Geometric and negative binomial distributions: waiting for success|||3.6 — Phân phối hình học và nhị thức âm: chờ đến lần thành công",
      slug: "mas291-d3-6-hinh-hoc-nhi-thuc-am",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Hình học và nhị thức âm: số lần thử tới thành công đầu / thứ r, tính chất không nhớ, bẫy đếm lần thất bại, ví dụ tính tay và Python.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 3 · Lesson 3.6 · Montgomery section 3.7 (Geometric and Negative Binomial Distributions) — FLM Chapter 3 (sessions 9–16)</span>
<h2>Geometric and negative binomial: when the number of trials is not fixed, we count how long we wait for success</h2>
<p class="lead">In lesson 3.5 the number of trials n was fixed and the number of successes was random. This lesson flips it: <strong>the number of successes is fixed</strong> (1, or r) and <strong>the number of trials is the random quantity</strong> — "how many calls until someone picks up?", "how many passwords until the right one?". After this lesson you can write f(x) of the <strong>geometric</strong> and <strong>negative binomial</strong> distributions from a probability tree instead of memorising, use μ = 1/p, σ² = (1 − p)/p², μ = r/p, σ² = r(1 − p)/p² correctly, understand why they are "memoryless" (lack of memory), and avoid the trap of counting failures instead of trials.</p>
<div class="callout ok"><strong>This part matches:</strong> Montgomery &amp; Runger section <strong>3.7</strong> (Geometric and Negative Binomial Distributions) — in the FLM syllabus <strong>Chapter 3, sessions 9–16</strong>, CLO3. Section numbers can shift by one between printings, so go by the <em>title</em>. Needed first: PMF and CDF (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-3-pmf-cdf">lesson 3.3</a>), mean and variance (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-4-ky-vong-phuong-sai">lesson 3.4</a>), the binomial and C(n, k) (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-5-deu-nhi-thuc">lesson 3.5</a>), independent events (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-6-doc-lap">lesson 2.6</a>). <strong>Not taught here:</strong> sampling without replacement (hypergeometric — <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-7-sieu-boi">lesson 3.7</a>), counting events in an interval of time (Poisson — <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-8-poisson">lesson 3.8</a>). <strong>The exam follows Montgomery:</strong> X is the number of TRIALS (not the number of failures) — see the trap section below.</div>

<h3>0. Read the symbols before the lesson</h3>
<div class="kv-grid">
<div class="kv"><span class="k">X</span><span class="v">this lesson's random variable = the <em>number of trials</em> until the required number of successes is reached. X is a positive integer: 1, 2, 3, …</span></div>
<div class="kv"><span class="k">p</span><span class="v">the probability of success in ONE trial, 0 &lt; p ≤ 1, the same on every trial. 1 − p is the probability of failure.</span></div>
<div class="kv"><span class="k">r</span><span class="v">the number of successes we wait for (r = 1, 2, 3, …). r = 1 is exactly the geometric distribution.</span></div>
<div class="kv"><span class="k">x</span><span class="v">a specific value of X: "exactly x trials". Geometric: x = 1, 2, 3, …; negative binomial: x = r, r + 1, r + 2, …</span></div>
<div class="kv"><span class="k">(1 − p)<sup>x−1</sup></span><span class="v">read "(1 − p) to the power x minus 1": (1 − p) multiplied by itself x − 1 times; x − 1 is the number of failures before the first success. (1 − p)<sup>0</sup> = 1.</span></div>
<div class="kv"><span class="k">C(n, k)</span><span class="v">read "n choose k" = n! / (k!(n − k)!), the number of ways to choose k positions out of n (see lesson 3.5). Python: <code>math.comb(n, k)</code>.</span></div>
<div class="kv"><span class="k">P(X &gt; x)</span><span class="v">the probability that "after x trials there is still NO success". A very short formula: (1 − p)<sup>x</sup>.</span></div>
<div class="kv"><span class="k">Σ</span><span class="v">read "sigma": add all the terms up, like the loop <code>total += …</code>.</span></div>
</div>

<h3>1. From "counting" to "waiting": what is fixed, what is random?</h3>
<p>The three distributions below share one model: a sequence of independent Bernoulli trials, each succeeding with probability p (as in lesson 3.5). They differ only in <em>what we fix and what we count</em>:</p>
<table>
<thead><tr><th>Distribution</th><th>Fixed</th><th>Counted (the random variable)</th><th>Possible values</th></tr></thead>
<tbody>
<tr><td>Binomial</td><td>n trials</td><td>number of successes</td><td>0, 1, …, n</td></tr>
<tr><td>Geometric</td><td>1 success</td><td>number of trials until the first success</td><td>1, 2, 3, … (unbounded)</td></tr>
<tr><td>Negative binomial</td><td>r successes</td><td>number of trials until the r-th success</td><td>r, r + 1, r + 2, … (unbounded)</td></tr>
</tbody>
</table>
<p>Why "negative" binomial? The name comes from the fact that its coefficient can be written as a binomial coefficient with a negative exponent (beyond the syllabus); for this course just remember: it "waits for r successes". When r is an integer it is also called the Pascal distribution. The question "wait for r wins" is also the spirit of the problem of points in the 1654 Pascal–Fermat letters (two players, whoever wins enough rounds first takes the whole stake).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Are the trials independent with constant p?</span><span class="lz-d">If not (sampling without replacement, p changing with history) this lesson does not apply.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Does the question ask for "trials" or "successes"?</span><span class="lz-d">"Number of successes in n trials" ⇒ binomial. "Number of trials until …" ⇒ this lesson.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Waiting for which success?</span><span class="lz-d">The first ⇒ geometric. The r-th (r ≥ 2) ⇒ negative binomial.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Counting trials or failures?</span><span class="lz-d">This course (Montgomery): count TRIALS, including the final successful one.</span></div>
</div>

<h3>2. The geometric distribution: waiting for the first success</h3>
<p><strong>Build the formula from a probability tree.</strong> For "the first success falls exactly on trial x", the outcome sequence is forced: x − 1 failures in a row, then one success. The trials are independent, so we multiply (multiplication rule, lesson 2.6):</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Trial 1</span><span class="lz-t">failure</span><span class="lz-d">probability 1 − p</span></div>
<div class="lz-step"><span class="lz-k">Trial 2</span><span class="lz-t">failure</span><span class="lz-d">probability 1 − p</span></div>
<div class="lz-step"><span class="lz-k">… up to trial x − 1</span><span class="lz-t">failure</span><span class="lz-d">together (1 − p)<sup>x−1</sup></span></div>
<div class="lz-step"><span class="lz-k">Trial x</span><span class="lz-t">success</span><span class="lz-d">probability p, then stop</span></div>
</div>
<div class="formula"><span class="lbl">Geometric distribution (Montgomery 3.7)</span>f(x) = (1 − p)<sup>x−1</sup> · p &nbsp;&nbsp; for x = 1, 2, 3, …<br>P(X &gt; x) = (1 − p)<sup>x</sup> &nbsp;&nbsp; P(X ≤ x) = 1 − (1 − p)<sup>x</sup><br>μ = E(X) = 1 / p &nbsp;&nbsp; σ² = V(X) = (1 − p) / p²</div>
<ul>
<li><strong>x</strong>: the number of trials, counting the final successful one. The smallest value is 1 (success on the first try); there is no upper limit.</li>
<li><strong>p</strong>: success probability per trial; <strong>(1 − p)<sup>x−1</sup></strong>: the x − 1 earlier failures; <strong>p</strong>: the final success. Note that the exponent is <strong>x − 1</strong>, not x.</li>
<li><strong>When it applies:</strong> independent trials, two outcomes, constant p, and we stop at the first success. If p changes from trial to trial (sampling without replacement) it is NOT geometric.</li>
<li><strong>P(X &gt; x) = (1 − p)<sup>x</sup></strong>: "the first x trials all fail" — the most useful shortcut. It gives P(X ≤ x) = 1 − (1 − p)<sup>x</sup> (a closed-form CDF, no term-by-term addition).</li>
</ul>
<p>The program prints the table of f(x) for p = 0.25 (1 success per 4 trials on average), draws the bars in text, and then checks three things: the bars shrink geometrically, the mean is 4, and the variance is 12.</p>
<pre><code class="language-python"># Hình học: bảng PMF và vì sao mean = 1/p / geometric: PMF table and why the mean is 1/p
p = 0.25
q = 1 - p
print("x   f(x) = (1-p)^(x-1) * p   bar")
total = 0.0
for x in range(1, 13):
    fx = q ** (x - 1) * p
    total += fx
    print(f"{x:&lt;3} {fx:&lt;24.4f} {'#' * round(fx * 80)}")
print(f"Tong 12 gia tri dau = {total:.4f}  (phan con lai = (1-p)^12 = {q ** 12:.4f})")
# Mean = tổng x*f(x), cắt ở 400 số hạng / mean = sum of x*f(x), cut at 400 terms
mean = sum(x * q ** (x - 1) * p for x in range(1, 401))
print(f"Tong x*f(x) (400 so hang) = {mean:.4f}   1/p = {1 / p:.4f}")
# Phương pháp bước đầu: E = 1 + (1-p)E  =&gt;  E = 1/p
E = 0.0
for _ in range(200):
    E = 1 + q * E
print(f"Lap E = 1 + (1-p)*E: E = {E:.4f}")
# Phương sai: tổng (x - mean)^2 * f(x) so với (1-p)/p^2 / variance: sum of (x - mean)^2 * f(x) versus (1-p)/p^2
var = sum((x - 1 / p) ** 2 * q ** (x - 1) * p for x in range(1, 401))
print(f"Tong (x-mu)^2*f(x) = {var:.4f}   (1-p)/p^2 = {(1 - p) / p ** 2:.4f}")</code></pre>
<div class="out">x   f(x) = (1-p)^(x-1) * p   bar
1   0.2500                   ####################
2   0.1875                   ###############
3   0.1406                   ###########
4   0.1055                   ########
5   0.0791                   ######
6   0.0593                   #####
7   0.0445                   ####
8   0.0334                   ###
9   0.0250                   ##
10  0.0188                   ##
11  0.0141                   #
12  0.0106                   #
Tong 12 gia tri dau = 0.9683  (phan con lai = (1-p)^12 = 0.0317)
Tong x*f(x) (400 so hang) = 4.0000   1/p = 4.0000
Lap E = 1 + (1-p)*E: E = 4.0000
Tong (x-mu)^2*f(x) = 12.0000   (1-p)/p^2 = 12.0000</div>
<p><strong>Intuition for the shape.</strong> Each step to the right multiplies the bar by (1 − p) = 0.75, so it shrinks steadily: a "geometric progression", hence the name <em>geometric</em>. The <strong>tallest bar is always x = 1</strong> with f(1) = p: success on the very first try is the single most likely outcome, even though on average you wait 4 trials. These do not contradict each other: the long right tail (sometimes you wait very long) pulls the mean above the peak.</p>
<p><strong>Why μ = 1/p?</strong> Picture it: p = 0.25 means that on average 1 trial in 4 succeeds, so on average you wait 4 trials for the first success. A short proof by "first step": let E be the mean number of trials. The first trial costs 1. With probability p you are done; with probability 1 − p you fail and <em>everything starts over</em> (this is the lack-of-memory property, section 3), costing E more on average. So E = 1 + (1 − p)E ⇒ pE = 1 ⇒ <strong>E = 1/p</strong>. The last line of the program iterates exactly this equation and converges to 4.</p>
<p><strong>Why σ² = (1 − p)/p²?</strong> Same method with squares. Let m = E(X²). After the first trial: with probability p, X = 1; with probability 1 − p, X = 1 + X′ where X′ is an independent copy of X. Hence m = p · 1 + (1 − p)(1 + 2E + m) with E = 1/p. Simplify: p·m = p + (1 − p) + 2(1 − p)/p = 1 + 2(1 − p)/p, so m = (2 − p)/p². Finally V(X) = m − E² = (2 − p)/p² − 1/p² = <strong>(1 − p)/p²</strong>. (You do not need to memorise this derivation for the exam; just see that the formula does not fall from the sky, and the line "Sum (x−μ)²·f(x)" in the program confirms the number 12.)</p>
<p><strong>What if…?</strong> A large p gives a short, steady wait: p = 0.9 gives μ ≈ 1.11. A small p gives a long and wildly varying wait, because σ ≈ μ when p is small: with p = 0.02, μ = 50 and σ ≈ 49.5, so "50 trials" is only an average, not a typical value.</p>
<pre><code class="language-python"># Hình dạng phụ thuộc p / how the shape depends on p
print("p      mean=1/p   var       sigma     P(X=1)   P(X &gt; mean)")
for p in [0.9, 0.5, 0.25, 0.1, 0.02]:
    q = 1 - p
    mean = 1 / p
    var = q / p ** 2
    k = round(mean)
    print(f"{p:&lt;6} {mean:&lt;10.4f} {var:&lt;9.4f} {var ** 0.5:&lt;9.4f} {p:&lt;8.4f} {q ** k:.4f}")
print("P(X &gt; mean) = (1-p)^(1/p): voi p nho tien toi e^-1 =", round(2.718281828459045 ** -1, 4))
print("Nghia la: den het so lan thu TRUNG BINH ma van chua thanh cong la chuyen thuong (khoang 37%)")</code></pre>
<div class="out">p      mean=1/p   var       sigma     P(X=1)   P(X &gt; mean)
0.9    1.1111     0.1235    0.3514    0.9000   0.1000
0.5    2.0000     2.0000    1.4142    0.5000   0.2500
0.25   4.0000     12.0000   3.4641    0.2500   0.3164
0.1    10.0000    90.0000   9.4868    0.1000   0.3487
0.02   50.0000    2450.0000 49.4975   0.0200   0.3642
P(X &gt; mean) = (1-p)^(1/p): voi p nho tien toi e^-1 = 0.3679
Nghia la: den het so lan thu TRUNG BINH ma van chua thanh cong la chuyen thuong (khoang 37%)</div>
<p>The last column shows a slightly counter-intuitive fact: having used up the average number of trials 1/p without success is common — about 0.37 when p is small. Do not think "an average of 4 means surely done within 4".</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — the exponent is x − 1, not x.</strong> f(x) = (1 − p)<sup>x−1</sup>p, not (1 − p)<sup>x</sup>p. Quick check: x = 1 must give f(1) = p (success on the first try, no failure at all). Example p = 0.15, x = 4: the answer is 0.85³ · 0.15 = 0.0921, while 0.85⁴ · 0.15 = 0.0783 is the familiar wrong option.</p></div>

<h3>3. The lack-of-memory property</h3>
<p>The geometric distribution has a special property: <strong>the past does not help the future</strong>. If you have already failed s times in a row, the number of trials REMAINING has exactly the same distribution as if you were starting from zero.</p>
<div class="formula"><span class="lbl">Lack of memory of the geometric distribution</span>P(X &gt; s + t | X &gt; s) = P(X &gt; t) = (1 − p)<sup>t</sup></div>
<ul>
<li><strong>s</strong>: the number of trials already made, all failures (known). <strong>t</strong>: the number of further trials we ask about. <strong>|</strong> reads "given that" (lesson 2.4).</li>
<li><strong>One-line proof:</strong> P(X &gt; s + t | X &gt; s) = P(X &gt; s + t) / P(X &gt; s) = (1 − p)<sup>s+t</sup> / (1 − p)<sup>s</sup> = (1 − p)<sup>t</sup>. (Using P(A | B) = P(A ∩ B)/P(B); "X &gt; s + t" already implies "X &gt; s", so the intersection of the two events is just "X &gt; s + t".)</li>
<li><strong>Condition:</strong> true only for independent trials with the same p. It is the only discrete distribution with this property (chapter 4 meets the continuous version: the exponential distribution).</li>
</ul>
<p>Everyday picture: you call a classmate 4 times in a row and the line is busy each time. The 5th call is not "due" to succeed, because every call is a fresh independent trial. In contrast, if a list of phone numbers contains exactly one correct number and you dial them one by one without repeats, then after each wrong one the chance of hitting the next <em>goes up</em> — that is a different model (without replacement), not geometric.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — the gambler's fallacy.</strong> Toss a fair coin: after 10 tails in a row, toss 11 is still tails with probability exactly 0.5, not "heads is due". The run of 10 tails is rare (0.5<sup>10</sup>), but <em>once it has happened</em> it does not influence the next toss. The opposite conclusion is also off-model: "10 tails, so the coin must be biased" is reasoning about p itself, no longer inside the model where p is known.</p></div>

<h3>4. The negative binomial distribution: waiting for the r-th success</h3>
<p><strong>Build the formula.</strong> The r-th success happens exactly on trial x if and only if two things hold: (i) trial x is a success; (ii) among the x − 1 earlier trials there are <em>exactly r − 1</em> successes (the other x − r are failures), in any positions. There are C(x − 1, r − 1) arrangements, each with probability p<sup>r−1</sup>(1 − p)<sup>x−r</sup>, then multiply by p for the last trial.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">first x − 1 trials</span><span class="lz-v">exactly r − 1 successes + x − r failures in any order: C(x − 1, r − 1) arrangements, each p<sup>r−1</sup>(1 − p)<sup>x−r</sup></span></div>
<div class="lz-layer"><span class="lz-k">trial x</span><span class="lz-v">must be a success (the r-th): probability p, then stop</span></div>
<div class="lz-layer"><span class="lz-k">multiply</span><span class="lz-v">f(x) = C(x − 1, r − 1) · p<sup>r−1</sup>(1 − p)<sup>x−r</sup> · p = C(x − 1, r − 1)(1 − p)<sup>x−r</sup>p<sup>r</sup></span></div>
</div>
<div class="formula"><span class="lbl">Negative binomial distribution (Montgomery 3.7)</span>f(x) = C(x − 1, r − 1) · (1 − p)<sup>x−r</sup> · p<sup>r</sup> &nbsp;&nbsp; for x = r, r + 1, r + 2, …<br>μ = E(X) = r / p &nbsp;&nbsp; σ² = V(X) = r(1 − p) / p²</div>
<ul>
<li><strong>r</strong>: the number of successes we wait for; <strong>x</strong>: the number of trials up to the r-th success; x cannot be smaller than r (you need at least r trials to get r successes).</li>
<li><strong>C(x − 1, r − 1)</strong>: choose positions for the r − 1 earlier successes among the first x − 1 trials — note <strong>x − 1 and r − 1</strong>, not C(x, r) (that is the binomial). <strong>(1 − p)<sup>x−r</sup></strong>: the x − r failures. <strong>p<sup>r</sup></strong>: the r successes (including the last).</li>
<li><strong>Check r = 1:</strong> C(x − 1, 0) = 1 so f(x) = (1 − p)<sup>x−1</sup>p, exactly the geometric. μ = 1/p and σ² = (1 − p)/p² match section 2.</li>
<li><strong>Why μ = r/p and σ² = r(1 − p)/p²:</strong> waiting for r successes = wait for the first success, then (starting over, thanks to lack of memory) wait for the next, … r times. So X is the sum of r independent geometric variables. Means add: r · (1/p); variances of independent variables also add: r · (1 − p)/p². (That variances of independent variables add is a standard result of probability; here just remember the result, and the simulation in the 🐍 section confirms it.)</li>
<li><strong>Link with the binomial (lesson 3.5):</strong> "the r-th success appears within the first x trials" is the same as "x trials contain at least r successes". Hence P(X ≤ x) = P(Bin(x, p) ≥ r). Example 4 below checks this identity numerically.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — C(x − 1, r − 1) versus C(x, r).</strong> With C(x, r) you are computing the binomial probability of "exactly r successes in x trials", not "the r-th success lands exactly on trial x". The last trial is <em>locked</em> to be a success, so only the first x − 1 trials are free to be arranged.</p></div>

<h3>5. The definition trap: counting trials or failures?</h3>
<p>Some textbooks and libraries (and Wikipedia, depending on the convention chosen) define the geometric distribution as the <strong>number of FAILURES before the first success</strong>: Y = 0, 1, 2, … with P(Y = y) = (1 − p)<sup>y</sup>p. The negative binomial also has a "count the failures" version: Y = failures before the r-th success, P(Y = y) = C(y + r − 1, r − 1)(1 − p)<sup>y</sup>p<sup>r</sup>. The two counts describe the SAME experiment with different labels: X = Y + r.</p>
<table>
<thead><tr><th></th><th>Count trials X (Montgomery — this course)</th><th>Count failures Y = X − r</th></tr></thead>
<tbody>
<tr><td>Geometric: values</td><td>1, 2, 3, …</td><td>0, 1, 2, …</td></tr>
<tr><td>Geometric: f</td><td>(1 − p)<sup>x−1</sup>p</td><td>(1 − p)<sup>y</sup>p</td></tr>
<tr><td>Geometric: mean</td><td>1 / p</td><td>(1 − p) / p</td></tr>
<tr><td>Negative binomial: mean</td><td>r / p</td><td>r(1 − p) / p</td></tr>
<tr><td>Variance (both)</td><td>(1 − p)/p² or r(1 − p)/p²</td><td>identical (shifting does not change the variance)</td></tr>
</tbody>
</table>
<p>The survival rule: <strong>read exactly what X counts</strong>. The exam in this course follows Montgomery: "the number of trials until the first success" / "the number of trials until the r-th success" ⇒ the formulas of sections 2 and 4. If a question says "the number of failures before the first success", convert: y failures ⇔ x = y + r trials, and use the formula for X. The program below shows that the two counts give the same probability, and what it costs to plug in the wrong one.</p>
<pre><code class="language-python"># Bẫy: đếm SỐ LẦN THỬ (Montgomery) hay SỐ LẦN THẤT BẠI (một số sách) / trap: count TRIALS (Montgomery) or FAILURES (some books)
from math import comb
p = 0.25
q = 1 - p
print("Hinh hoc, p = 0.25")
print("  y = so that bai   P(Y = y) = q^y * p    x = y + 1 (so lan thu)   f(x) = q^(x-1) * p")
for y in range(0, 4):
    print(f"  {y}                  {q ** y * p:.4f}                    {y + 1}                        {q ** y * p:.4f}")
print(f"E(X) so lan thu     = 1/p       = {1 / p:.4f}")
print(f"E(Y) so that bai    = (1-p)/p   = {(1 - p) / p:.4f}")
print(f"V(X) = V(Y)         = (1-p)/p^2 = {(1 - p) / p ** 2:.4f}   (dich chuyen khong doi phuong sai)")
print(f"Neu nhet y = 2 vao cong thuc so lan thu: q^(2-1) * p = {q * p:.4f}  (SAI, dap an dung la {q ** 2 * p:.4f})")
r, p2 = 3, 0.2
q2 = 1 - p2
print("Nhi thuc am r = 3, p = 0.2")
x = 8
y = x - r
f_x = comb(x - 1, r - 1) * q2 ** (x - r) * p2 ** r
f_y = comb(y + r - 1, r - 1) * q2 ** y * p2 ** r
print(f"  X = {x} lan thu  : C({x - 1},{r - 1}) q^{x - r} p^{r} = {f_x:.4f}")
print(f"  Y = {y} that bai : C({y + r - 1},{r - 1}) q^{y} p^{r} = {f_y:.4f}   (cung mot bien co)")
print(f"  E(X) = r/p = {r / p2:.4f};  E(Y) = r(1-p)/p = {r * q2 / p2:.4f};  V = {r * q2 / p2 ** 2:.4f} (ca hai)")</code></pre>
<div class="out">Hinh hoc, p = 0.25
  y = so that bai   P(Y = y) = q^y * p    x = y + 1 (so lan thu)   f(x) = q^(x-1) * p
  0                  0.2500                    1                        0.2500
  1                  0.1875                    2                        0.1875
  2                  0.1406                    3                        0.1406
  3                  0.1055                    4                        0.1055
E(X) so lan thu     = 1/p       = 4.0000
E(Y) so that bai    = (1-p)/p   = 3.0000
V(X) = V(Y)         = (1-p)/p^2 = 12.0000   (dich chuyen khong doi phuong sai)
Neu nhet y = 2 vao cong thuc so lan thu: q^(2-1) * p = 0.1875  (SAI, dap an dung la 0.1406)
Nhi thuc am r = 3, p = 0.2
  X = 8 lan thu  : C(7,2) q^5 p^3 = 0.0551
  Y = 5 that bai : C(7,2) q^5 p^3 = 0.0551   (cung mot bien co)
  E(X) = r/p = 15.0000;  E(Y) = r(1-p)/p = 12.0000;  V = 60.0000 (ca hai)</div>
<p><strong>The set of possible values is also an exam question type.</strong> "The number of trials until the first success" takes the values 1, 2, 3, … <em>with no upper limit</em>, because in theory failures can go on forever. But if you draw <strong>without replacement</strong> from a finite lot, the maximum is finite: a lot of 500 parts with 10 nonconforming, stopping at the first nonconforming one, has largest X = 500 − 10 + 1 = 491 (draw all 490 good parts, then a bad one is certain). That model belongs to lesson 3.7, not the geometric (p changes after each draw):</p>
<pre><code class="language-python"># Tập giá trị: hình học vô hạn, còn bốc KHÔNG hoàn lại thì hữu hạn / support: geometric is infinite, drawing WITHOUT replacement is finite
from math import comb
N, K = 500, 10
def f(x):
    # x - 1 chi tiet dau deu dat (chon tu N-K), roi chi tiet thu x la loi / first x-1 parts good, then a defective one
    return comb(N - K, x - 1) / comb(N, x - 1) * K / (N - (x - 1))
print("Bốc không hoàn lại từ 500 chi tiết có 10 lỗi, dừng khi gặp chi tiết lỗi đầu tiên")
for x in [1, 2, 3, 100]:
    print(f"P(X = {x}) = {f(x):.6f}")
print(f"P(X = 491) = {f(491):.3e}  (rat nho nhung khac 0)")
print(f"Tong P(X = x), x = 1..491 = {sum(f(x) for x in range(1, 492)):.4f}")
print(f"Gia tri lon nhat co the: N - K + 1 = {N - K + 1}")
p = K / N
print(f"Neu (sai) dung hinh hoc p = 0.02: P(X = 491) = {(1 - p) ** 490 * p:.6f} &gt; 0 va X con co the lon hon 491")
print(f"Tong hinh hoc den 491 = {1 - (1 - p) ** 491:.4f} (con phan duoi vo han)")</code></pre>
<div class="out">Bốc không hoàn lại từ 500 chi tiết có 10 lỗi, dừng khi gặp chi tiết lỗi đầu tiên
P(X = 1) = 0.020000
P(X = 2) = 0.019639
P(X = 3) = 0.019284
P(X = 100) = 0.002684
P(X = 491) = 4.068e-21  (rat nho nhung khac 0)
Tong P(X = x), x = 1..491 = 1.0000
Gia tri lon nhat co the: N - K + 1 = 491
Neu (sai) dung hinh hoc p = 0.02: P(X = 491) = 0.000001 &gt; 0 va X con co the lon hon 491
Tong hinh hoc den 491 = 1.0000 (con phan duoi vo han)</div>

<h3>6. Compare to choose the right distribution</h3>
<table>
<thead><tr><th>Signal in the question</th><th>Distribution</th><th>Formula to use</th></tr></thead>
<tbody>
<tr><td>"in a sample of n … how many successes", n fixed</td><td>Binomial</td><td>C(n, x)p<sup>x</sup>(1 − p)<sup>n−x</sup>, μ = np</td></tr>
<tr><td>"number of trials until the first …", "the first success occurs on the x-th trial"</td><td>Geometric</td><td>(1 − p)<sup>x−1</sup>p, μ = 1/p</td></tr>
<tr><td>"until the r-th success" / "the third defective is found on the x-th"</td><td>Negative binomial</td><td>C(x − 1, r − 1)(1 − p)<sup>x−r</sup>p<sup>r</sup>, μ = r/p</td></tr>
<tr><td>"without replacement" from a finite lot</td><td>Hypergeometric (lesson 3.7)</td><td>C(K, x)C(N − K, n − x)/C(N, n)</td></tr>
</tbody>
</table>

<h3>✍ Worked examples by hand</h3>
<h4>Example 1 — Calling until someone answers (geometric, easy)</h4>
<p><strong>Problem.</strong> A club member phones people to invite new members; each call is answered with probability 0.25, calls independent. Let X be the number of calls until the first answer. Find P(X = 3), P(X ≤ 3), P(X &gt; 4), E(X), σ.</p>
<p><strong>Recognise.</strong> Keyword: "<em>number of calls until</em> the first …" ⇒ counting trials up to the FIRST success ⇒ geometric, p = 0.25, 1 − p = 0.75.</p>
<p><strong>Compute:</strong></p>
<ol>
<li>P(X = 3) = (1 − p)<sup>2</sup> · p = 0.75² · 0.25 = 0.5625 · 0.25 = 0.140625 ⇒ <strong>≈ 0.1406</strong>.</li>
<li>P(X ≤ 3) = 1 − (1 − p)<sup>3</sup> = 1 − 0.75³ = 1 − 0.421875 = 0.578125 ⇒ <strong>≈ 0.5781</strong>. (Check: f(1) + f(2) + f(3) = 0.25 + 0.1875 + 0.140625 = 0.578125.)</li>
<li>P(X &gt; 4) = (1 − p)<sup>4</sup> = 0.75⁴ = 0.31640625 ⇒ <strong>≈ 0.3164</strong> ("the first 4 calls all unanswered").</li>
<li>E(X) = 1/p = 1/0.25 = <strong>4</strong>; V(X) = (1 − p)/p² = 0.75/0.0625 = 12; σ = √12 ≈ <strong>3.4641</strong>.</li>
</ol>
<p><strong>Conclusion.</strong> The probability that the first answer comes exactly on call 3 is about 0.14; on average 4 calls are needed but σ is almost 3.5, so some days take far more. Check:</p>
<pre><code class="language-python"># Ví dụ 1: gọi điện tới khi có người nghe, p = 0.25 / Example 1: call until someone answers, p = 0.25
p = 0.25
q = 1 - p
f = lambda x: q ** (x - 1) * p
print(f"P(X = 3)  = (0.75)^2 * 0.25 = {f(3):.4f}")
print(f"P(X &lt;= 3) = 1 - 0.75^3      = {1 - q ** 3:.4f}")
print(f"  kiem bang cach cong: f(1)+f(2)+f(3) = {f(1) + f(2) + f(3):.4f}")
print(f"P(X &gt; 4)  = 0.75^4          = {q ** 4:.4f}")
print(f"P(X &gt;= 2) = 1 - p = {1 - p:.4f}")
print(f"E(X) = 1/p = {1 / p:.4f}")
print(f"V(X) = (1-p)/p^2 = {q / p ** 2:.4f}")
print(f"sigma = {(q / p ** 2) ** 0.5:.4f}")</code></pre>
<div class="out">P(X = 3)  = (0.75)^2 * 0.25 = 0.1406
P(X &lt;= 3) = 1 - 0.75^3      = 0.5781
  kiem bang cach cong: f(1)+f(2)+f(3) = 0.5781
P(X &gt; 4)  = 0.75^4          = 0.3164
P(X &gt;= 2) = 1 - p = 0.7500
E(X) = 1/p = 4.0000
V(X) = (1-p)/p^2 = 12.0000
sigma = 3.4641</div>

<h4>Example 2 — A flaky test and lack of memory (medium)</h4>
<p><strong>Problem.</strong> An automated test in an SWP391 project (assumed numbers) turns "green" on each run with probability 0.3, runs independent. X is the number of runs until the first green. Given that 4 runs have already been red, find the probability that <em>more than 2 further</em> runs are needed, i.e. P(X &gt; 6 | X &gt; 4).</p>
<p><strong>Recognise.</strong> Keyword: "<em>given that / already … failed</em>" ⇒ conditional probability; geometric distribution ⇒ use lack of memory.</p>
<p><strong>Compute (two ways, same answer):</strong></p>
<ol>
<li>Way 1 (definition): P(X &gt; 6 | X &gt; 4) = P(X &gt; 6)/P(X &gt; 4) = 0.7⁶/0.7⁴ = 0.117649/0.2401 = <strong>0.49</strong>.</li>
<li>Way 2 (memoryless): equals P(X &gt; 2) = 0.7² = <strong>0.49</strong>. The first four red runs are "forgotten".</li>
</ol>
<p><strong>Conclusion.</strong> Even after 4 reds, the probability of needing more than 2 extra runs is the same as at the very start. There is no "so many reds, green is coming". The mean number of extra runs is still 1/p = 3.3333. The program checks by simulating 200000 times (approximate, because it is random):</p>
<pre><code class="language-python"># Ví dụ 2: tính chất không nhớ, test chập chờn qua với p = 0.3 / Example 2: lack of memory, flaky test passes with p = 0.3
import random
p = 0.3
q = 1 - p
print(f"P(X &gt; 6)            = 0.7^6 = {q ** 6:.4f}")
print(f"P(X &gt; 4)            = 0.7^4 = {q ** 4:.4f}")
print(f"P(X &gt; 6 | X &gt; 4)    = P(X &gt; 6) / P(X &gt; 4) = {q ** 6 / q ** 4:.4f}")
print(f"P(X &gt; 2)            = 0.7^2 = {q ** 2:.4f}")
# Kiểm bằng mô phỏng / check by simulation
random.seed(291)
def chay_den_khi_qua():
    x = 1
    while random.random() &gt;= p:
        x += 1
    return x
mau = [chay_den_khi_qua() for _ in range(200000)]
da_hong_4 = [x for x in mau if x &gt; 4]
print(f"So lan mo phong: {len(mau)}, trong do X &gt; 4: {len(da_hong_4)}")
print(f"Mo phong P(X &gt; 6 | X &gt; 4) = {sum(1 for x in da_hong_4 if x &gt; 6) / len(da_hong_4):.4f}")
print(f"Mo phong P(X &gt; 2)         = {sum(1 for x in mau if x &gt; 2) / len(mau):.4f}")
tb = sum(x - 4 for x in da_hong_4) / len(da_hong_4)
print(f"Da hong 4 lan, so lan chay them trung binh = {tb:.4f}  (1/p = {1 / p:.4f})")</code></pre>
<div class="out">P(X &gt; 6)            = 0.7^6 = 0.1176
P(X &gt; 4)            = 0.7^4 = 0.2401
P(X &gt; 6 | X &gt; 4)    = P(X &gt; 6) / P(X &gt; 4) = 0.4900
P(X &gt; 2)            = 0.7^2 = 0.4900
So lan mo phong: 200000, trong do X &gt; 4: 48016
Mo phong P(X &gt; 6 | X &gt; 4) = 0.4856
Mo phong P(X &gt; 2)         = 0.4911
Da hong 4 lan, so lan chay them trung binh = 3.3318  (1/p = 3.3333)</div>

<h4>Example 3 — Guessing a password at random: the CDF and "how many tries for 50%?" (fairly hard)</h4>
<p><strong>Problem.</strong> An attacker guesses a 3-digit PIN (000–999, i.e. 1000 possibilities) at random, choosing afresh and independently each time without remembering earlier guesses (with replacement). Let X be the number of guesses until the correct one. (a) E(X) and σ. (b) The system locks the account after 5 wrong guesses: what is the probability the attacker succeeds before the lock-out? (c) What is the smallest number of guesses for the cumulative success probability to reach at least 0.5?</p>
<p><strong>Recognise.</strong> "Number of attempts until correct", each independent, p = 1/1000 = 0.001 ⇒ geometric.</p>
<p><strong>Compute:</strong></p>
<ol>
<li>(a) E(X) = 1/p = <strong>1000</strong> guesses; σ = √((1 − p)/p²) = √(0.999/0.000001) = √999000 ≈ <strong>999.5</strong>.</li>
<li>(b) P(X ≤ 5) = 1 − (1 − p)⁵ = 1 − 0.999⁵ = 1 − 0.995010 = <strong>0.004990</strong> (close to 5p = 0.005).</li>
<li>(c) Need 1 − 0.999<sup>x</sup> ≥ 0.5 ⇔ 0.999<sup>x</sup> ≤ 0.5 ⇔ x ≥ ln 0.5 / ln 0.999 ≈ 692.8 ⇒ <strong>x = 693</strong>. (Check: 1 − 0.999⁶⁹³ = 0.5001, while 692 guesses give only 0.4996.)</li>
</ol>
<p><strong>Conclusion.</strong> On average 1000 guesses are needed, yet about 693 already reach one-half probability: <em>the median is below the mean</em> because the right tail is long (see the last column of the shape table in section 2). With the limit of 5 wrong tries the probability is only about 0.5%. That is why account lock-out and rate limiting work: they cap the number of trials x at a small value. <strong>The attacker's angle:</strong> the model p = 1/1000 with uniform guessing is the <em>best case for the defender</em>; a real attacker does not guess uniformly but tries common passwords first, so p for weak passwords is far larger. Also do not confuse: if the attacker walks through the 1000 codes one by one without repeats, X is uniform on 1..1000 (mean 500.5) and no longer geometric.</p>
<pre><code class="language-python"># Ví dụ 3: đoán mã PIN ngẫu nhiên có hoàn lại, p = 1/1000 / Example 3: random PIN guessing with replacement, p = 1/1000
p = 1 / 1000
q = 1 - p
print(f"E(X) = 1/p = {1 / p:.0f} lan thu")
print(f"sigma = {(q / p ** 2) ** 0.5:.1f}")
print(f"P(thanh cong trong 5 lan) = 1 - 0.999^5 = {1 - q ** 5:.6f}")
print(f"P(X &gt; 5) = 0.999^5 = {q ** 5:.6f}")
x = 1
while 1 - q ** x &lt; 0.5:
    x += 1
print(f"So lan nho nhat de P(X &lt;= x) &gt;= 0.5: x = {x}  (1 - q^x = {1 - q ** x:.4f}; x-1 = {x - 1}: {1 - q ** (x - 1):.4f})")
print(f"Vi mean la 1/p = 1000 nhung trung vi chi {x}: duoi mean vi duoi phai dai")
# Đối chiếu: duyệt lần lượt từng mã (không lặp) thì khác hẳn / compare: enumerating without repeats is NOT geometric
print("Duyet lan luot 1000 ma: X deu tren 1..1000, mean = (1+1000)/2 = 500.5")
print(f"  P(trung trong 5 lan dau) = 5/1000 = {5 / 1000:.6f}")</code></pre>
<div class="out">E(X) = 1/p = 1000 lan thu
sigma = 999.5
P(thanh cong trong 5 lan) = 1 - 0.999^5 = 0.004990
P(X &gt; 5) = 0.999^5 = 0.995010
So lan nho nhat de P(X &lt;= x) &gt;= 0.5: x = 693  (1 - q^x = 0.5001; x-1 = 692: 0.4996)
Vi mean la 1/p = 1000 nhung trung vi chi 693: duoi mean vi duoi phai dai
Duyet lan luot 1000 ma: X deu tren 1..1000, mean = (1+1000)/2 = 500.5
  P(trung trong 5 lan dau) = 5/1000 = 0.005000</div>

<h4>Example 4 — Finding the third bug (negative binomial, FE level)</h4>
<p><strong>Problem.</strong> In a testing round, each test case independently finds a new bug with probability 0.2. The team stops once 3 bugs are found. Let X be the number of test cases run when it stops. Find (a) P(X = 8); (b) P(X ≥ 6); (c) E(X) and σ; (d) check P(X ≤ 8) using the binomial.</p>
<p><strong>Recognise.</strong> "<em>number of test cases until the third</em> bug is found" ⇒ waiting for the r-th success with r = 3 ⇒ negative binomial, r = 3, p = 0.2, 1 − p = 0.8; x ≥ 3.</p>
<p><strong>Compute:</strong></p>
<ol>
<li>(a) f(8) = C(7, 2) · 0.8⁵ · 0.2³ = 21 · 0.32768 · 0.008 = 0.05505024 ⇒ <strong>≈ 0.0551</strong>. (C(7, 2) = 7·6/2 = 21: choose which 2 of the first 7 tests found a bug.)</li>
<li>(b) "X ≥ 6" = "fewer than 3 bugs after 5 tests", so use the complement: P(X ≥ 6) = 1 − P(X ≤ 5). f(3) = 0.008; f(4) = C(3, 2) · 0.8 · 0.008 = 0.0192; f(5) = C(4, 2) · 0.64 · 0.008 = 0.03072; P(X ≤ 5) = 0.05792 ⇒ P(X ≥ 6) = 0.94208 ⇒ <strong>≈ 0.9421</strong>.</li>
<li>(c) E(X) = r/p = 3/0.2 = <strong>15</strong>; V(X) = r(1 − p)/p² = 3 · 0.8/0.04 = 60; σ = √60 ≈ <strong>7.7460</strong>.</li>
<li>(d) P(X ≤ 8) = P(Bin(8, 0.2) ≥ 3) = 1 − P(Bin ≤ 2). Both ways must give the same number (see the output).</li>
</ol>
<p><strong>Conclusion.</strong> It is almost certain (0.94) that 6 or more tests are needed to find 3 bugs; on average 15 tests, give or take about 7.7. Note that answer (a) contains C(7, 2) whereas a geometric answer would not.</p>
<pre><code class="language-python"># Ví dụ 4: nhị thức âm, tìm lỗi thứ r = 3 với p = 0.2 / Example 4: negative binomial, third bug with p = 0.2
from math import comb
r, p = 3, 0.2
q = 1 - p
def f(x):
    return comb(x - 1, r - 1) * q ** (x - r) * p ** r
print(f"P(X = 8) = C(7,2) * 0.8^5 * 0.2^3 = {comb(7, 2)} * {q ** 5:.5f} * {p ** 3:.3f} = {f(8):.4f}")
print("x  f(x)")
for x in range(3, 8):
    print(f"{x}  {f(x):.5f}")
F5 = sum(f(x) for x in range(3, 6))
print(f"P(X &lt;= 5) = {F5:.5f}")
print(f"P(X &gt;= 6) = 1 - P(X &lt;= 5) = {1 - F5:.4f}")
print(f"E(X) = r/p = {r / p:.4f}")
print(f"V(X) = r(1-p)/p^2 = {r * q / p ** 2:.4f}")
print(f"sigma = {(r * q / p ** 2) ** 0.5:.4f}")
# Kiểm bằng nhị thức: P(X &lt;= x) = P(Bin(x, p) &gt;= r) / check with binomial: P(X &lt;= x) = P(Bin(x, p) &gt;= r)
def bin_f(n, k):
    return comb(n, k) * p ** k * q ** (n - k)
x = 8
tren = sum(f(k) for k in range(r, x + 1))
nhithuc = 1 - sum(bin_f(x, k) for k in range(0, r))
print(f"P(X &lt;= 8): cong PMF = {tren:.4f};  1 - P(Bin(8, 0.2) &lt;= 2) = {nhithuc:.4f}")</code></pre>
<div class="out">P(X = 8) = C(7,2) * 0.8^5 * 0.2^3 = 21 * 0.32768 * 0.008 = 0.0551
x  f(x)
3  0.00800
4  0.01920
5  0.03072
6  0.04096
7  0.04915
P(X &lt;= 5) = 0.05792
P(X &gt;= 6) = 1 - P(X &lt;= 5) = 0.9421
E(X) = r/p = 15.0000
V(X) = r(1-p)/p^2 = 60.0000
sigma = 7.7460
P(X &lt;= 8): cong PMF = 0.2031;  1 - P(Bin(8, 0.2) &lt;= 2) = 0.2031</div>

<h3>🐍 Check it with Python</h3>
<p>If the formulas are right, a simulation must agree. The program simulates 100000 runs: (1) geometric with p = 0.25 — checking the mean, the variance and the frequency of each value; (2) negative binomial with r = 3, p = 0.2 built by <em>adding 3 independent geometric variables</em>, checking r/p, r(1 − p)/p² and P(X = 8). It uses a fixed <code>random.seed</code>, so reruns give the same result. Save the file and run <code>python3 name.py</code> (Mac) or <code>py name.py</code> (Windows).</p>
<pre><code class="language-python"># Mô phỏng hình học và nhị thức âm / simulate geometric and negative binomial
import random
from math import comb
random.seed(291)

def hinh_hoc(p):
    x = 1
    while random.random() &gt;= p:
        x += 1
    return x

N = 100000
p = 0.25
mau = [hinh_hoc(p) for _ in range(N)]
tb = sum(mau) / N
pv = sum((x - tb) ** 2 for x in mau) / N
print(f"Hinh hoc p = 0.25, {N} lan mo phong")
print(f"  trung binh mau = {tb:.4f}   ly thuyet 1/p = {1 / p:.4f}")
print(f"  phuong sai mau = {pv:.4f}   ly thuyet (1-p)/p^2 = {(1 - p) / p ** 2:.4f}")
print("  x   tan suat   f(x)")
for x in range(1, 7):
    print(f"  {x}   {mau.count(x) / N:.4f}     {(1 - p) ** (x - 1) * p:.4f}")

# Nhị thức âm = tổng r biến hình học độc lập / negative binomial = sum of r independent geometrics
r, p2 = 3, 0.2
mau2 = [sum(hinh_hoc(p2) for _ in range(r)) for _ in range(N)]
tb2 = sum(mau2) / N
pv2 = sum((x - tb2) ** 2 for x in mau2) / N
print(f"Nhi thuc am r = 3, p = 0.2 (tong 3 bien hinh hoc), {N} lan")
print(f"  trung binh mau = {tb2:.4f}   ly thuyet r/p = {r / p2:.4f}")
print(f"  phuong sai mau = {pv2:.4f}   ly thuyet r(1-p)/p^2 = {r * (1 - p2) / p2 ** 2:.4f}")
fx = lambda x: comb(x - 1, r - 1) * (1 - p2) ** (x - r) * p2 ** r
print(f"  P(X = 8): mo phong {mau2.count(8) / N:.4f}   cong thuc {fx(8):.4f}")</code></pre>
<div class="out">Hinh hoc p = 0.25, 100000 lan mo phong
  trung binh mau = 4.0116   ly thuyet 1/p = 4.0000
  phuong sai mau = 12.1052   ly thuyet (1-p)/p^2 = 12.0000
  x   tan suat   f(x)
  1   0.2503     0.2500
  2   0.1855     0.1875
  3   0.1406     0.1406
  4   0.1051     0.1055
  5   0.0811     0.0791
  6   0.0593     0.0593
Nhi thuc am r = 3, p = 0.2 (tong 3 bien hinh hoc), 100000 lan
  trung binh mau = 14.9870   ly thuyet r/p = 15.0000
  phuong sai mau = 59.6929   ly thuyet r(1-p)/p^2 = 60.0000
  P(X = 8): mo phong 0.0548   cong thuc 0.0551</div>
<p>Sample mean 4.0116 ≈ 4, sample variance 12.1 ≈ 12, and 14.987 ≈ 15, 59.69 ≈ 60: the small gaps are chance and shrink as the number of simulated runs grows (law of large numbers). That "3 geometrics added together" matches the negative binomial formula confirms the reading of μ = r/p in section 4.</p>

<h3>🎯 What the exam asks</h3>
<p><strong>(a) The kinds of question in this topic in PT/FE</strong> (drawn from real exams, stated qualitatively): (1) the <em>set of values</em> question: "number of trials required until the first success — possible values of X" (answer: 1, 2, 3, … unbounded; beware that drawing without replacement from a finite lot gives a finite set); (2) computing P(X = k) in the style "interview applicants one by one until a suitable one is found, with a given success probability each time, what is the probability the k-th applicant is the one hired" (geometric); (3) P(X ≤ k) or P(X &gt; k) via the complement; (4) lack of memory in conditional probability; (5) mean/variance of the geometric and negative binomial; (6) the reverse: find the smallest number of trials for the cumulative success probability to pass a threshold; (7) concept questions: choose which situation is geometric/binomial/hypergeometric.</p>
<p><strong>Signal words in the question:</strong> "until the first" / "the first … occurs on the x-th trial" (geometric), "until the r-th/third/second" (negative binomial), "number of trials required" (X = number of trials), "given that the first k trials failed" (lack of memory), "at least … trials" / "more than x trials" (use P(X &gt; x) = (1 − p)<sup>x</sup>), "without replacement" (not this lesson), "number of failures before" (convert X = Y + r).</p>
<p><strong>(b) Exam-style multiple-choice questions</strong> (numbers differ from the real exams; <code>09-de.py</code> checks every answer, below).</p>
<p><strong>Question 1.</strong> Each applicant is suitable with probability 0.15, independently. X is the number of applicants interviewed until the first suitable one. P(X = 4) = ? &nbsp;A. 0.0783 &nbsp; B. 0.0921 &nbsp; C. 0.4780 &nbsp; D. 0.0029.<br><strong>Answer B.</strong> Geometric: 0.85³ · 0.15 = 0.614125 · 0.15 ≈ 0.0921. <em>Distractors:</em> A = 0.85⁴ · 0.15 (exponent x instead of x − 1), C = P(X ≤ 4) = 1 − 0.85⁴ (cumulative, but the question asks exactly the 4th), D = 0.15³ · 0.85 (p and 1 − p swapped).</p>
<p><strong>Question 2.</strong> X is geometric with p = 0.2 (X = number of trials until the first success). The variance V(X) is: &nbsp;A. 5.0000 &nbsp; B. 4.0000 &nbsp; C. 4.4721 &nbsp; D. 20.0000.<br><strong>Answer D.</strong> V = (1 − p)/p² = 0.8/0.04 = 20. <em>Distractors:</em> A = 1/p = 5 (that is the mean), B = (1 − p)/p = 4 (forgot to square p in the denominator), C = σ = √20 (the question asks for the variance, not the standard deviation).</p>
<p><strong>Question 3.</strong> A request succeeds with probability 0.1 on each independent attempt. Seven attempts have already failed. The probability that more than 10 attempts are needed in total, P(X &gt; 10 | X &gt; 7), is: &nbsp;A. 0.7290 &nbsp; B. 0.3487 &nbsp; C. 0.2710 &nbsp; D. 0.4783.<br><strong>Answer A.</strong> Lack of memory: only 3 more failures are needed, 0.9³ = 0.729. <em>Distractors:</em> B = 0.9¹⁰ (ignores the known 7 failures), C = 1 − 0.9³ (the opposite event: success within the next 3), D = 0.9⁷ (the probability of the part that already happened, not of what remains).</p>
<p><strong>Question 4.</strong> Each trial succeeds with probability 0.4, independently. X is the number of trials until the second success. P(X = 5) = ? &nbsp;A. 0.3456 &nbsp; B. 0.0746 &nbsp; C. 0.1382 &nbsp; D. 0.0922.<br><strong>Answer C.</strong> Negative binomial r = 2: C(4, 1) · 0.6³ · 0.4² = 4 · 0.216 · 0.16 = 0.13824 ≈ 0.1382. <em>Distractors:</em> A = C(5, 2) · 0.6³ · 0.4² (the binomial formula: 2 successes in 5 trials, last trial not locked), B = C(6, 1) · 0.6⁵ · 0.4² (the "count 5 failures" version, a different event), D = C(4, 1) · 0.6² · 0.4³ (exponents of p and 1 − p swapped).</p>
<p><strong>Question 5.</strong> Trials succeed with probability 0.25, independently; X is the number of trials until the 4th success. The expected value E(X) is: &nbsp;A. 12.0000 &nbsp; B. 16.0000 &nbsp; C. 4.0000 &nbsp; D. 1.0000.<br><strong>Answer B.</strong> r/p = 4/0.25 = 16. <em>Distractors:</em> A = r(1 − p)/p = 12 (mean number of FAILURES, the other definition), C = 1/p = 4 (forgot to multiply by r), D = r · p (multiplied instead of divided).</p>
<p><strong>Question 6.</strong> Each independent attempt succeeds with probability 0.05. What is the smallest number n of attempts so that P(at least one success in n attempts) ≥ 0.9? &nbsp;A. 45 &nbsp; B. 44 &nbsp; C. 20 &nbsp; D. 18.<br><strong>Answer A.</strong> 1 − 0.95<sup>n</sup> ≥ 0.9 ⇔ 0.95<sup>n</sup> ≤ 0.1 ⇔ n ≥ ln 0.1 / ln 0.95 ≈ 44.9 ⇒ n = 45 (1 − 0.95⁴⁵ = 0.9006; n = 44 gives only 0.8953 &lt; 0.9). <em>Distractors:</em> B = rounding down to 44 (misses the threshold), C = 1/p = 20 (confuses "mean" with "90% threshold"), D = 0.9/p (wrong linear reasoning).</p>
<pre><code class="language-python"># Đáp số các câu trong mục Đề thi hay hỏi / answers of the exam-style questions
from math import comb, log, ceil
def nb(x, r, p):
    return comb(x - 1, r - 1) * (1 - p) ** (x - r) * p ** r
# Q1: hình học p = 0.15, P(X = 4)
p = 0.15
q = 1 - p
print(f"Q1: P(X = 4) = {q ** 3 * p:.4f}; sai: q^4*p = {q ** 4 * p:.4f}; P(X &lt;= 4) = {1 - q ** 4:.4f}; p^3*q = {p ** 3 * q:.4f}")
# Q2: hình học p = 0.2, V(X)
p = 0.2
q = 1 - p
print(f"Q2: V(X) = (1-p)/p^2 = {q / p ** 2:.4f}; sai: mean = {1 / p:.4f}; (1-p)/p = {q / p:.4f}; sigma = {(q / p ** 2) ** 0.5:.4f}")
# Q3: không nhớ p = 0.1, P(X &gt; 10 | X &gt; 7)
p = 0.1
q = 1 - p
print(f"Q3: P(X &gt; 10 | X &gt; 7) = q^3 = {q ** 3:.4f}; sai: q^10 = {q ** 10:.4f}; 1 - q^3 = {1 - q ** 3:.4f}; q^7 = {q ** 7:.4f}")
# Q4: nhị thức âm r = 2, p = 0.4, P(X = 5)
r, p = 2, 0.4
q = 1 - p
print(f"Q4: P(X = 5) = C(4,1) q^3 p^2 = {nb(5, r, p):.4f}; sai: C(5,2) q^3 p^2 = {comb(5, 2) * q ** 3 * p ** 2:.4f}; "
      f"C(5+1,1) q^5 p^2 (that bai) = {comb(6, 1) * q ** 5 * p ** 2:.4f}; C(4,1) q^2 p^3 = {comb(4, 1) * q ** 2 * p ** 3:.4f}")
# Q5: nhị thức âm r = 4, p = 0.25, E(X)
r, p = 4, 0.25
print(f"Q5: E(X) = r/p = {r / p:.4f}; sai: r(1-p)/p = {r * (1 - p) / p:.4f}; 1/p = {1 / p:.4f}; r*p = {r * p:.4f}")
# Q6: p = 0.05, nhỏ nhất n để P(ít nhất 1 thành công) &gt;= 0.9
p = 0.05
q = 1 - p
n = ceil(log(0.1) / log(q))
print(f"Q6: n nho nhat = {n}: 1 - q^{n} = {1 - q ** n:.4f}; 1 - q^{n - 1} = {1 - q ** (n - 1):.4f}; 1/p = {1 / p:.0f}; 0.9/p = {0.9 / p:.0f}")</code></pre>
<div class="out">Q1: P(X = 4) = 0.0921; sai: q^4*p = 0.0783; P(X &lt;= 4) = 0.4780; p^3*q = 0.0029
Q2: V(X) = (1-p)/p^2 = 20.0000; sai: mean = 5.0000; (1-p)/p = 4.0000; sigma = 4.4721
Q3: P(X &gt; 10 | X &gt; 7) = q^3 = 0.7290; sai: q^10 = 0.3487; 1 - q^3 = 0.2710; q^7 = 0.4783
Q4: P(X = 5) = C(4,1) q^3 p^2 = 0.1382; sai: C(5,2) q^3 p^2 = 0.3456; C(5+1,1) q^5 p^2 (that bai) = 0.0746; C(4,1) q^2 p^3 = 0.0922
Q5: E(X) = r/p = 16.0000; sai: r(1-p)/p = 12.0000; 1/p = 4.0000; r*p = 1.0000
Q6: n nho nhat = 45: 1 - q^45 = 0.9006; 1 - q^44 = 0.8953; 1/p = 20; 0.9/p = 18</div>
<p><strong>(c) Quick tricks and self-checks.</strong> (1) Geometric: write f(x) = (1 − p)<sup>x−1</sup>p at once and test x = 1 ⇒ f(1) = p. (2) "More than x trials / no success after x trials" ⇒ P(X &gt; x) = (1 − p)<sup>x</sup> immediately, no summing. (3) "At least one success in n trials" = 1 − (1 − p)<sup>n</sup> (the same formula as P(X ≤ n)). (4) Probabilities lie in [0, 1]; the geometric P(X = x) decreases as x grows. (5) The mean 1/p is ≥ 1, and r/p ≥ r; an answer below r is wrong. (6) The variance is non-negative and σ² ≈ μ² when p is small (1/p²). (7) A negative binomial answer contains C(x − 1, r − 1): if your option has no such factor and r ≥ 2, recheck.</p>
<p><strong>(d) Common traps:</strong> x instead of x − 1 in the geometric exponent; C(x, r) instead of C(x − 1, r − 1); mixing up "trials" with "failures"; mixing up P(X = x) with P(X ≤ x); forgetting that "more than" is &gt; while "at least" is ≥; believing "many failures so success is due".</p>

<h3>How it works at a company</h3>
<p>Scenario: the cuongthai.com backend (assumed numbers) calls an external API; each call succeeds with probability 0.9 independently; on error it retries, at most 3 calls. The engineer's questions: how many calls on average, and what share of requests fail outright? The geometric model answers in a few lines; real tools: Python, or Excel with the formula <code>=0.1^3</code>. Since the real number of calls is capped at 3, E(min(X, 3)) = 1 + P(X &gt; 1) + P(X &gt; 2) = 1 + 0.1 + 0.01 (every failure streak goes through P(X &gt; k) = 0.1<sup>k</sup>). Mind the independence assumption: if the external API is down, the calls are not independent (all fail) and the model is too optimistic; that is why real systems use growing backoff and a circuit breaker, and why you should measure p from the logs instead of guessing.</p>
<pre><code class="language-python"># Thực chiến: gọi lại API khi lỗi, p = 0.9 mỗi lần (số giả định) / retry an API call, p = 0.9 per attempt (assumed)
p = 0.9
q = 1 - p
print(f"E(so lan goi) neu khong gioi han = 1/p = {1 / p:.4f}")
for k in range(1, 5):
    print(f"P(thanh cong trong {k} lan) = 1 - 0.1^{k} = {1 - q ** k:.4f}")
print(f"P(het 3 lan van loi) = 0.1^3 = {q ** 3:.4f}")
# Nếu tối đa 3 lần: E(min(X, 3)) = P(X&gt;0) + P(X&gt;1) + P(X&gt;2) / with a cap of 3 attempts
E3 = 1 + q + q ** 2
print(f"E(so lan goi thuc te, toi da 3) = 1 + 0.1 + 0.01 = {E3:.4f}")
# Ngược: cần bao nhiêu lần để thất bại cả chuỗi &lt;= 1 phần triệu? / how many attempts so all-fail &lt;= 1e-6
n = 1
while q ** n &gt; 1e-6:
    n += 1
print(f"So lan nho nhat de P(het n lan van loi) &lt;= 0.000001: n = {n}")</code></pre>
<div class="out">E(so lan goi) neu khong gioi han = 1/p = 1.1111
P(thanh cong trong 1 lan) = 1 - 0.1^1 = 0.9000
P(thanh cong trong 2 lan) = 1 - 0.1^2 = 0.9900
P(thanh cong trong 3 lan) = 1 - 0.1^3 = 0.9990
P(thanh cong trong 4 lan) = 1 - 0.1^4 = 0.9999
P(het 3 lan van loi) = 0.1^3 = 0.0010
E(so lan goi thuc te, toi da 3) = 1 + 0.1 + 0.01 = 1.1100
So lan nho nhat de P(het n lan van loi) &lt;= 0.000001: n = 6</div>

<h3>What the interviewer will ask</h3>
<ul>
<li><strong>"Roll a die until a 6 appears: expected value and variance of the number of rolls?"</strong> Geometric with p = 1/6: E = 6, V = (5/6)/(1/36) = 30, σ ≈ 5.4772. Add: remember "6 rolls on average", not "certainly within 6".</li>
<li><strong>"Fair coin: how many tosses at least to be ≥ 99% sure of at least one head?"</strong> 1 − 0.5<sup>n</sup> ≥ 0.99 ⇒ n = 7 (n = 6 gives 0.9844, n = 7 gives 0.9922). The scoring point: use the complement instead of adding many terms.</li>
<li><strong>"10 tails in a row; what about the next toss?"</strong> If the coin is known to be fair it is still 0.5 (lack of memory); if you suspect a biased coin, that is an estimation problem about p, part of inferential statistics (chapters 7–9).</li>
</ul>
<pre><code class="language-python"># Phỏng vấn / interview
# Câu 1: tung xúc xắc tới khi ra mặt 6 / roll a die until the first 6
p = 1 / 6
print(f"Q1: E = 1/p = {1 / p:.1f}; V = (1-p)/p^2 = {(1 - p) / p ** 2:.1f}; sigma = {((1 - p) / p ** 2) ** 0.5:.4f}")
# Câu 2: đồng xu công bằng, cần ít nhất bao nhiêu lần tung để P(có ít nhất một ngửa) &gt;= 0.99 / smallest n with P &gt;= 0.99
n = 1
while 1 - 0.5 ** n &lt; 0.99:
    n += 1
print(f"Q2: n = {n}: P = {1 - 0.5 ** n:.4f}; n - 1 = {n - 1}: P = {1 - 0.5 ** (n - 1):.4f}")
# Câu 3: đã 10 lần sấp liên tiếp, lần sau sấp? / ten tails in a row, next flip tails?
print(f"Q3: P(lan thu 11 la sap | 10 lan dau sap) = {0.5:.4f}  (khong nho)")
print(f"    P(10 lan sap lien tiep) = 0.5^10 = {0.5 ** 10:.6f}")</code></pre>
<div class="out">Q1: E = 1/p = 6.0; V = (1-p)/p^2 = 30.0; sigma = 5.4772
Q2: n = 7: P = 0.9922; n - 1 = 6: P = 0.9844
Q3: P(lan thu 11 la sap | 10 lan dau sap) = 0.5000  (khong nho)
    P(10 lan sap lien tiep) = 0.5^10 = 0.000977</div>

<h3>★ Advanced / beyond the syllabus (not examined)</h3>
<p><strong>The coupon collector.</strong> Roll a die until all 6 faces have appeared: once k faces are seen, the probability of a new face is (6 − k)/6, so the wait for a new face is geometric with p = (6 − k)/6. The expected values add up to 1 + 6/5 + 6/4 + 6/3 + 6/2 + 6/1 = 14.7 rolls. And a <strong>two-player game</strong>: A rolls first, B second, whoever rolls a 6 first wins; A wins if the first success falls on an odd roll: P = p + q²p + q⁴p + … = p/(1 − q²) with q = 1 − p, i.e. 6/11 ≈ 0.5455: going first is an advantage.</p>
<pre><code class="language-python"># Nâng cao: thu thập đủ 6 mặt xúc xắc, và hai người chơi tung lần lượt / coupon collector and a two-player race
import random
random.seed(291)
n = 6
tong = 0.0
print("k = so mat da co   p moi = (n-k)/n   ky vong cho mat moi = 1/p")
for k in range(n):
    p = (n - k) / n
    tong += 1 / p
    print(f"{k}                  {p:.4f}          {1 / p:.4f}")
print(f"Tong ky vong = {tong:.4f}  (= n * (1 + 1/2 + ... + 1/n))")
def so_lan_du():
    thay = set()
    dem = 0
    while len(thay) &lt; n:
        thay.add(random.randint(1, n))
        dem += 1
    return dem
N = 100000
print(f"Mo phong {N} lan: trung binh = {sum(so_lan_du() for _ in range(N)) / N:.4f}")
# A tung trước, B sau, ai ra mặt 6 trước thì thắng / A rolls first, B second, first to roll a 6 wins
p = 1 / 6
q = 1 - p
pa = p / (1 - q * q)
print(f"P(A thang) = p / (1 - q^2) = {pa:.4f}  (= 6/11 = {6 / 11:.4f});  P(B thang) = {1 - pa:.4f}")
thang_a = 0
for _ in range(N):
    luot = 0
    while True:
        luot += 1
        if random.random() &lt; p:
            break
    if luot % 2 == 1:
        thang_a += 1
print(f"Mo phong P(A thang) = {thang_a / N:.4f}")</code></pre>
<div class="out">k = so mat da co   p moi = (n-k)/n   ky vong cho mat moi = 1/p
0                  1.0000          1.0000
1                  0.8333          1.2000
2                  0.6667          1.5000
3                  0.5000          2.0000
4                  0.3333          3.0000
5                  0.1667          6.0000
Tong ky vong = 14.7000  (= n * (1 + 1/2 + ... + 1/n))
Mo phong 100000 lan: trung binh = 14.6955
P(A thang) = p / (1 - q^2) = 0.5455  (= 6/11 = 0.5455);  P(B thang) = 0.4545
Mo phong P(A thang) = 0.5458</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>An automated check in the CI pipeline of your project passes with probability 0.6 on each run (assumed number), independently. X is the number of runs until the first pass. On paper, compute P(X = 3), P(X ≤ 3), E(X), V(X).</li>
<li>Write each answer in both ways (direct formula and complement) when possible, and show the x − 1 in the exponent explicitly.</li>
<li>Write a 5-line program that prints the four numbers, then compare with your hand calculation.</li>
<li>Invent a situation in your own project where X is geometric, and one that breaks the assumptions (p changes from trial to trial); explain why.</li>
</ol>
<p><strong>Done when:</strong> the program prints <code>P(X = 3) = 0.0960</code>, <code>P(X &lt;= 3) = 0.9360</code>, <code>E(X) = 1.6667</code>, <code>V(X) = 1.1111</code>, matching the hand work: 0.4² · 0.6 = 0.096; 1 − 0.4³ = 0.936; 1/0.6; 0.4/0.36.</p></div>
<pre><code class="language-python"># Thực hành: bước kiểm tra tự động của pipeline đạt với p = 0.6 mỗi lần chạy (số giả định) / pipeline check passes with p = 0.6
p = 0.6
q = 1 - p
print(f"P(X = 3)  = {q ** 2 * p:.4f}")
print(f"P(X &lt;= 3) = {1 - q ** 3:.4f}")
print(f"E(X) = {1 / p:.4f}")
print(f"V(X) = {q / p ** 2:.4f}")</code></pre>
<div class="out">P(X = 3)  = 0.0960
P(X &lt;= 3) = 0.9360
E(X) = 1.6667
V(X) = 1.1111</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Geometric distribution</span><span class="v">the number of trials until the first success: f(x) = (1 − p)<sup>x−1</sup>p, μ = 1/p, σ² = (1 − p)/p².</span></div>
<div class="kv"><span class="k">Negative binomial distribution</span><span class="v">the number of trials until the r-th success: f(x) = C(x − 1, r − 1)(1 − p)<sup>x−r</sup>p<sup>r</sup>, μ = r/p.</span></div>
<div class="kv"><span class="k">Trial</span><span class="v">one performance of the experiment; "number of trials" counts the final successful one too.</span></div>
<div class="kv"><span class="k">Lack of memory (memoryless)</span><span class="v">P(X &gt; s + t | X &gt; s) = P(X &gt; t): earlier failures do not make the next trial easier.</span></div>
<div class="kv"><span class="k">Independent trials</span><span class="v">one trial's result does not change another's probability; p does not change with history.</span></div>
<div class="kv"><span class="k">At least / more than</span><span class="v">≥ k / &gt; k. "More than x trials" ⇒ P(X &gt; x) = (1 − p)<sup>x</sup>.</span></div>
<div class="kv"><span class="k">Number of failures</span><span class="v">the alternative definition in some books: Y = X − r. This course counts trials.</span></div>
<div class="kv"><span class="k">Gambler's fallacy</span><span class="v">believing a streak of failures makes success "due"; false for independent trials.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Geometric: the number of trials to the first success, f(x) = (1 − p)<sup>x−1</sup>p, x = 1, 2, …; P(X &gt; x) = (1 − p)<sup>x</sup>; μ = 1/p; σ² = (1 − p)/p².</li>
<li>Lack of memory: P(X &gt; s + t | X &gt; s) = P(X &gt; t) — past failures do not make the next trial easier; "an average of 1/p trials" does not mean certainly done within 1/p trials.</li>
<li>Negative binomial: the number of trials to the r-th success, f(x) = C(x − 1, r − 1)(1 − p)<sup>x−r</sup>p<sup>r</sup>, x ≥ r; μ = r/p; σ² = r(1 − p)/p²; r = 1 returns the geometric; X = sum of r geometrics.</li>
<li>Fix n and count successes ⇒ binomial; fix the number of successes and count trials ⇒ geometric/negative binomial; sampling without replacement ⇒ hypergeometric (lesson 3.7).</li>
<li>Definition trap: this course (Montgomery) counts TRIALS; other books count failures (Y = X − r, mean r lower, identical variance). Always read what X counts.</li>
<li>Self-checks: x = 1 must give f(1) = p; probabilities in [0, 1]; μ ≥ r; a negative binomial (r ≥ 2) must carry the factor C(x − 1, r − 1); read "&gt;" versus "≥" carefully.</li>
</ul>
<p>📌 Further reading and practice:</p>
<a class="link-card" href="/exam?course=MAS291" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">MAS291 exam room</span><span class="lc-sub">Practise real PT/FE questions: "number of trials until the first success" and lack of memory.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Geometric_distribution" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Geometric distribution (Wikipedia)</span><span class="lc-sub">The two conventions (count trials / count failures) and the memoryless property, to compare with this lesson.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Negative_binomial_distribution" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Negative binomial distribution (Wikipedia)</span><span class="lc-sub">Formulas, the different parametrisations and the link with the geometric distribution.</span></span>
</a>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-7-sieu-boi">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Lesson 3.7 — The hypergeometric distribution</span><span class="lc-sub">Next lesson: sampling without replacement, where p changes after every draw.</span></span>
</a>
<a class="link-card" href="/courses/math-for-ml/learn?lessonSlug=math-ml-8-5-phan-phoi">
  <span class="lc-ico">🧮</span>
  <span class="lc-body"><span class="lc-title">Math for ML — 8.5 The distributions ML uses</span><span class="lc-sub">Go deeper: Bernoulli, binomial and other discrete distributions from the machine-learning angle.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 3 · Bài 3.6 · Montgomery mục 3.7 (Geometric and Negative Binomial Distributions) — FLM Chương 3 (buổi 9–16)</span>
<h2>Hình học và nhị thức âm: khi số lần thử không cố định, ta đếm xem phải chờ bao lâu mới thành công</h2>
<p class="lead">Ở bài 3.5, số lần thử n cố định còn số thành công là cái ngẫu nhiên. Bài này đảo lại: <strong>số thành công được cố định</strong> (1 lần, hoặc r lần) còn <strong>số lần thử mới là cái ngẫu nhiên</strong> — "gọi bao nhiêu cuộc tới khi có người nghe?", "thử bao nhiêu mật khẩu tới khi đúng?". Học xong, bạn viết được f(x) của phân phối <strong>hình học</strong> (geometric) và <strong>nhị thức âm</strong> (negative binomial) từ một cây xác suất chứ không học vẹt, dùng đúng μ = 1/p, σ² = (1 − p)/p², μ = r/p, σ² = r(1 − p)/p², hiểu vì sao "không nhớ" (lack of memory), và không sa vào bẫy "đếm lần thất bại thay vì đếm lần thử".</p>
<div class="callout ok"><strong>Phần này ứng với:</strong> Montgomery &amp; Runger mục <strong>3.7</strong> (Geometric and Negative Binomial Distributions) — FLM <strong>Chương 3, buổi 9–16</strong>, CLO3. Số mục giữa các bản in có thể lệch một nấc, hãy nhận mục theo <em>tên</em>. Cần biết trước: PMF và CDF (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-3-pmf-cdf">bài 3.3</a>), kỳ vọng và phương sai (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-4-ky-vong-phuong-sai">bài 3.4</a>), nhị thức và tổ hợp C(n, k) (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-5-deu-nhi-thuc">bài 3.5</a>), biến cố độc lập (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-6-doc-lap">bài 2.6</a>). <strong>Chưa dạy ở đây:</strong> bốc không hoàn lại (siêu bội — <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-7-sieu-boi">bài 3.7</a>), đếm sự kiện trong một khoảng thời gian (Poisson — <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-8-poisson">bài 3.8</a>). <strong>Đề thi theo Montgomery:</strong> X là số lần THỬ (không phải số lần thất bại) — xem mục bẫy bên dưới.</div>

<h3>0. Đọc các ký hiệu trước khi học</h3>
<div class="kv-grid">
<div class="kv"><span class="k">X</span><span class="v">biến ngẫu nhiên của bài này = <em>số lần thử</em> cho tới khi đạt đủ số thành công cần chờ. X là số nguyên dương: 1, 2, 3, …</span></div>
<div class="kv"><span class="k">p</span><span class="v">xác suất thành công ở MỘT lần thử, 0 &lt; p ≤ 1, giống nhau ở mọi lần. 1 − p là xác suất thất bại.</span></div>
<div class="kv"><span class="k">r</span><span class="v">số lần thành công ta chờ (r = 1, 2, 3, …). r = 1 chính là phân phối hình học.</span></div>
<div class="kv"><span class="k">x</span><span class="v">giá trị cụ thể của X: "đúng x lần thử". Hình học: x = 1, 2, 3, …; nhị thức âm: x = r, r + 1, r + 2, …</span></div>
<div class="kv"><span class="k">(1 − p)<sup>x−1</sup></span><span class="v">đọc "(1 − p) mũ x trừ 1": (1 − p) nhân với chính nó x − 1 lần; x − 1 là số lần thất bại đứng trước thành công đầu tiên. (1 − p)<sup>0</sup> = 1.</span></div>
<div class="kv"><span class="k">C(n, k)</span><span class="v">đọc "n chọn k" = n! / (k!(n − k)!), số cách chọn k vị trí trong n vị trí (xem bài 3.5). Python: <code>math.comb(n, k)</code>.</span></div>
<div class="kv"><span class="k">P(X &gt; x)</span><span class="v">xác suất "sau x lần thử vẫn CHƯA thành công". Công thức rất gọn: (1 − p)<sup>x</sup>.</span></div>
<div class="kv"><span class="k">Σ</span><span class="v">đọc "xích-ma": cộng hết các số hạng lại, như vòng lặp <code>total += …</code>.</span></div>
</div>

<h3>1. Từ "đếm" sang "chờ": cái gì cố định, cái gì ngẫu nhiên?</h3>
<p>Cả ba phân phối dưới đây cùng một mô hình: một dãy phép thử Bernoulli độc lập, mỗi lần thành công với xác suất p (như bài 3.5). Chỉ khác ở chỗ <em>ta cố định cái gì và đếm cái gì</em>:</p>
<table>
<thead><tr><th>Phân phối</th><th>Cố định</th><th>Đếm (biến ngẫu nhiên)</th><th>Giá trị có thể</th></tr></thead>
<tbody>
<tr><td>Nhị thức (binomial)</td><td>n lần thử</td><td>số thành công</td><td>0, 1, …, n</td></tr>
<tr><td>Hình học (geometric)</td><td>1 thành công</td><td>số lần thử tới thành công đầu</td><td>1, 2, 3, … (vô hạn)</td></tr>
<tr><td>Nhị thức âm (negative binomial)</td><td>r thành công</td><td>số lần thử tới thành công thứ r</td><td>r, r + 1, r + 2, … (vô hạn)</td></tr>
</tbody>
</table>
<p>Vì sao gọi "nhị thức âm"? Tên bắt nguồn từ việc hệ số của nó viết được như hệ số nhị thức với số mũ âm (chi tiết ngoài giáo trình); với môn này chỉ cần nhớ: nó "chờ r thành công". Khi r là số nguyên người ta còn gọi nó là phân phối Pascal. Câu hỏi "chờ tới r lần thắng" cũng chính là tinh thần của bài toán chia tiền cược trong thư Pascal–Fermat năm 1654 (hai người chơi, ai thắng đủ số ván trước thì lấy cả vốn).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Có "mỗi lần thử độc lập, p không đổi" không?</span><span class="lz-d">Nếu không (bốc không hoàn lại, p đổi theo lịch sử) thì không dùng bài này.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đề hỏi "số lần thử" hay "số thành công"?</span><span class="lz-d">"Số thành công trong n lần" ⇒ nhị thức. "Số lần thử cho tới khi…" ⇒ bài này.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chờ thành công thứ mấy?</span><span class="lz-d">Thứ nhất ⇒ hình học. Thứ r (r ≥ 2) ⇒ nhị thức âm.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đếm lần thử hay lần thất bại?</span><span class="lz-d">Môn này (Montgomery): đếm lần THỬ, kể cả lần thành công cuối.</span></div>
</div>

<h3>2. Phân phối hình học: chờ thành công đầu tiên</h3>
<p><strong>Dựng công thức từ cây xác suất.</strong> Muốn "thành công đầu tiên rơi đúng vào lần thử thứ x", dãy kết quả bắt buộc là: x − 1 lần thất bại liên tiếp, rồi một lần thành công. Các lần thử độc lập nên ta nhân xác suất (quy tắc nhân, bài 2.6):</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Lần 1</span><span class="lz-t">thất bại</span><span class="lz-d">xác suất 1 − p</span></div>
<div class="lz-step"><span class="lz-k">Lần 2</span><span class="lz-t">thất bại</span><span class="lz-d">xác suất 1 − p</span></div>
<div class="lz-step"><span class="lz-k">… đến lần x − 1</span><span class="lz-t">thất bại</span><span class="lz-d">tổng cộng (1 − p)<sup>x−1</sup></span></div>
<div class="lz-step"><span class="lz-k">Lần x</span><span class="lz-t">thành công</span><span class="lz-d">xác suất p, dừng lại</span></div>
</div>
<div class="formula"><span class="lbl">Phân phối hình học (Montgomery 3.7)</span>f(x) = (1 − p)<sup>x−1</sup> · p &nbsp;&nbsp; với x = 1, 2, 3, …<br>P(X &gt; x) = (1 − p)<sup>x</sup> &nbsp;&nbsp; P(X ≤ x) = 1 − (1 − p)<sup>x</sup><br>μ = E(X) = 1 / p &nbsp;&nbsp; σ² = V(X) = (1 − p) / p²</div>
<ul>
<li><strong>x</strong>: số lần thử, tính cả lần thành công cuối. Nhỏ nhất là 1 (thành công ngay lần đầu), không có giới hạn trên.</li>
<li><strong>p</strong>: xác suất thành công mỗi lần; <strong>(1 − p)<sup>x−1</sup></strong>: x − 1 lần thất bại đầu; <strong>p</strong>: lần thành công cuối. Chú ý số mũ là <strong>x − 1</strong>, không phải x.</li>
<li><strong>Điều kiện dùng:</strong> các lần thử độc lập, hai kết cục, p không đổi, và ta dừng ngay ở thành công đầu tiên. Nếu p đổi theo từng lần (bốc không hoàn lại) thì KHÔNG phải hình học.</li>
<li><strong>P(X &gt; x) = (1 − p)<sup>x</sup></strong>: "x lần đầu đều thất bại" — đường tắt hay dùng nhất. Nó suy ra P(X ≤ x) = 1 − (1 − p)<sup>x</sup> (CDF dạng đóng, không cần cộng từng số hạng).</li>
</ul>
<p>Chương trình dưới in bảng f(x) với p = 0.25 (cứ 4 lần thử có 1 lần thành công), vẽ cột bằng chữ, rồi kiểm cả ba điều: các cột rút dần theo cấp số nhân, trung bình là 4 và phương sai là 12.</p>
<pre><code class="language-python"># Hình học: bảng PMF và vì sao mean = 1/p / geometric: PMF table and why the mean is 1/p
p = 0.25
q = 1 - p
print("x   f(x) = (1-p)^(x-1) * p   bar")
total = 0.0
for x in range(1, 13):
    fx = q ** (x - 1) * p
    total += fx
    print(f"{x:&lt;3} {fx:&lt;24.4f} {'#' * round(fx * 80)}")
print(f"Tong 12 gia tri dau = {total:.4f}  (phan con lai = (1-p)^12 = {q ** 12:.4f})")
# Mean = tổng x*f(x), cắt ở 400 số hạng / mean = sum of x*f(x), cut at 400 terms
mean = sum(x * q ** (x - 1) * p for x in range(1, 401))
print(f"Tong x*f(x) (400 so hang) = {mean:.4f}   1/p = {1 / p:.4f}")
# Phương pháp bước đầu: E = 1 + (1-p)E  =&gt;  E = 1/p
E = 0.0
for _ in range(200):
    E = 1 + q * E
print(f"Lap E = 1 + (1-p)*E: E = {E:.4f}")
# Phương sai: tổng (x - mean)^2 * f(x) so với (1-p)/p^2 / variance: sum of (x - mean)^2 * f(x) versus (1-p)/p^2
var = sum((x - 1 / p) ** 2 * q ** (x - 1) * p for x in range(1, 401))
print(f"Tong (x-mu)^2*f(x) = {var:.4f}   (1-p)/p^2 = {(1 - p) / p ** 2:.4f}")</code></pre>
<div class="out">x   f(x) = (1-p)^(x-1) * p   bar
1   0.2500                   ####################
2   0.1875                   ###############
3   0.1406                   ###########
4   0.1055                   ########
5   0.0791                   ######
6   0.0593                   #####
7   0.0445                   ####
8   0.0334                   ###
9   0.0250                   ##
10  0.0188                   ##
11  0.0141                   #
12  0.0106                   #
Tong 12 gia tri dau = 0.9683  (phan con lai = (1-p)^12 = 0.0317)
Tong x*f(x) (400 so hang) = 4.0000   1/p = 4.0000
Lap E = 1 + (1-p)*E: E = 4.0000
Tong (x-mu)^2*f(x) = 12.0000   (1-p)/p^2 = 12.0000</div>
<p><strong>Trực giác về hình dạng.</strong> Mỗi bước sang phải, cột nhân với (1 − p) = 0.75 nên nhỏ dần đều: đó là "cấp số nhân", vì thế cái tên <em>hình học</em>. Cột <strong>cao nhất luôn là x = 1</strong> với f(1) = p: thành công ngay lần đầu là kết cục đơn lẻ có khả năng nhất, dù trung bình phải chờ 4 lần. Hai điều này không mâu thuẫn: đuôi phải kéo dài (có khi chờ rất lâu) nên kéo trung bình lên cao hơn đỉnh.</p>
<p><strong>Vì sao μ = 1/p?</strong> Hình dung: p = 0.25 nghĩa là trung bình cứ 4 lần thử thì có 1 lần thành công, nên trung bình phải chờ 4 lần để có lần đầu. Chứng minh gọn bằng "bước đầu": gọi E là số lần thử trung bình. Lần thử thứ nhất tốn 1 lần. Với xác suất p ta xong; với xác suất 1 − p ta thất bại và <em>mọi thứ lặp lại từ đầu</em> (đây chính là tính chất không nhớ, mục 3), tốn thêm trung bình E lần nữa. Vậy E = 1 + (1 − p)E ⇒ pE = 1 ⇒ <strong>E = 1/p</strong>. Dòng cuối của chương trình trên lặp đúng phương trình này và hội tụ về 4.</p>
<p><strong>Vì sao σ² = (1 − p)/p²?</strong> Làm cùng cách với bình phương. Gọi m = E(X²). Sau lần thử đầu: với xác suất p thì X = 1; với xác suất 1 − p thì X = 1 + X′ với X′ là bản sao độc lập của X. Do đó m = p · 1 + (1 − p)(1 + 2E + m) với E = 1/p. Rút gọn: p·m = p + (1 − p) + 2(1 − p)/p = 1 + 2(1 − p)/p, nên m = (2 − p)/p². Cuối cùng V(X) = m − E² = (2 − p)/p² − 1/p² = <strong>(1 − p)/p²</strong>. (Bạn không phải học thuộc đoạn này để thi; chỉ cần thấy rằng công thức không từ trên trời rơi xuống, và dòng "Tổng (x−μ)²·f(x)" của chương trình xác nhận con số 12.)</p>
<p><strong>Nếu… thì sao?</strong> p lớn thì chờ ngắn và ít dao động: p = 0.9 cho μ ≈ 1.11. p nhỏ thì chờ dài và dao động rất mạnh vì σ ≈ μ khi p nhỏ: với p = 0.02, μ = 50 mà σ ≈ 49.5, tức "50 lần thử" chỉ là con số trung bình chứ không phải con số điển hình.</p>
<pre><code class="language-python"># Hình dạng phụ thuộc p / how the shape depends on p
print("p      mean=1/p   var       sigma     P(X=1)   P(X &gt; mean)")
for p in [0.9, 0.5, 0.25, 0.1, 0.02]:
    q = 1 - p
    mean = 1 / p
    var = q / p ** 2
    k = round(mean)
    print(f"{p:&lt;6} {mean:&lt;10.4f} {var:&lt;9.4f} {var ** 0.5:&lt;9.4f} {p:&lt;8.4f} {q ** k:.4f}")
print("P(X &gt; mean) = (1-p)^(1/p): voi p nho tien toi e^-1 =", round(2.718281828459045 ** -1, 4))
print("Nghia la: den het so lan thu TRUNG BINH ma van chua thanh cong la chuyen thuong (khoang 37%)")</code></pre>
<div class="out">p      mean=1/p   var       sigma     P(X=1)   P(X &gt; mean)
0.9    1.1111     0.1235    0.3514    0.9000   0.1000
0.5    2.0000     2.0000    1.4142    0.5000   0.2500
0.25   4.0000     12.0000   3.4641    0.2500   0.3164
0.1    10.0000    90.0000   9.4868    0.1000   0.3487
0.02   50.0000    2450.0000 49.4975   0.0200   0.3642
P(X &gt; mean) = (1-p)^(1/p): voi p nho tien toi e^-1 = 0.3679
Nghia la: den het so lan thu TRUNG BINH ma van chua thanh cong la chuyen thuong (khoang 37%)</div>
<p>Cột cuối cho thấy một sự thật hơi ngược trực giác: đã thử đủ số lần trung bình 1/p rồi mà vẫn chưa thành công là chuyện thường, xác suất xấp xỉ 0.37 khi p nhỏ. Đừng nghĩ "trung bình 4 lần nghĩa là chắc chắn xong trong 4 lần".</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — số mũ là x − 1, không phải x.</strong> f(x) = (1 − p)<sup>x−1</sup>p chứ không phải (1 − p)<sup>x</sup>p. Kiểm nhanh: x = 1 phải ra f(1) = p (thành công ngay lần đầu, không có lần thất bại nào). Ví dụ p = 0.15, x = 4: đáp án là 0.85³ · 0.15 = 0.0921, còn 0.85⁴ · 0.15 = 0.0783 là đáp án nhiễu quen thuộc.</p></div>

<h3>3. Tính chất không nhớ (lack of memory)</h3>
<p>Phân phối hình học có một tính chất đặc biệt: <strong>quá khứ không giúp gì cho tương lai</strong>. Nếu bạn đã thất bại s lần liên tiếp thì số lần thử CÒN LẠI có đúng cùng phân phối như khi bắt đầu từ số 0.</p>
<div class="formula"><span class="lbl">Tính chất không nhớ của phân phối hình học</span>P(X &gt; s + t | X &gt; s) = P(X &gt; t) = (1 − p)<sup>t</sup></div>
<ul>
<li><strong>s</strong>: số lần đã thử mà vẫn thất bại (đã biết). <strong>t</strong>: số lần thử thêm mà ta hỏi. <strong>|</strong> đọc "với điều kiện" (bài 2.4).</li>
<li><strong>Chứng minh một dòng:</strong> P(X &gt; s + t | X &gt; s) = P(X &gt; s + t) / P(X &gt; s) = (1 − p)<sup>s+t</sup> / (1 − p)<sup>s</sup> = (1 − p)<sup>t</sup>. (Dùng P(A | B) = P(A ∩ B)/P(B); "X &gt; s + t" đã kéo theo "X &gt; s" nên giao của hai biến cố chính là "X &gt; s + t".)</li>
<li><strong>Điều kiện:</strong> chỉ đúng khi các lần thử độc lập với cùng p. Đây là phân phối rời rạc duy nhất có tính chất này (chương 4 sẽ gặp bản liên tục: phân phối mũ).</li>
</ul>
<p>Đời thường: bạn gọi cho một bạn cùng lớp 4 lần liên tiếp mà đều máy bận. Lần thứ 5 không "tới lượt" thành công hơn, vì mỗi cuộc gọi là một lần thử mới, độc lập. Ngược lại, nếu danh sách số điện thoại có một số đúng chắc chắn và bạn gọi lần lượt không lặp, thì sau mỗi lần sai, khả năng trúng lần sau <em>tăng lên</em> — đó là mô hình khác (không hoàn lại), không phải hình học.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "ngụy biện người đánh bạc" (gambler's fallacy).</strong> Tung đồng xu công bằng, đã 10 lần sấp liên tiếp: lần 11 vẫn sấp với xác suất đúng 0.5, không phải "ngửa sắp tới". Chuỗi 10 lần sấp là hiếm (0.5<sup>10</sup>), nhưng <em>khi nó đã xảy ra</em> thì nó không ảnh hưởng lần sau. Chiều ngược lại cũng sai: "10 lần sấp rồi, đồng xu chắc bị lệch" là suy luận về p chứ không còn nằm trong mô hình p đã biết.</p></div>

<h3>4. Phân phối nhị thức âm: chờ thành công thứ r</h3>
<p><strong>Dựng công thức.</strong> Thành công thứ r xảy ra đúng ở lần thử thứ x khi và chỉ khi hai việc cùng đúng: (i) lần thứ x là thành công; (ii) trong x − 1 lần thử trước đó có <em>đúng r − 1</em> thành công (còn lại x − r lần thất bại), vị trí của chúng tuỳ ý. Có C(x − 1, r − 1) cách xếp, mỗi cách có xác suất p<sup>r−1</sup>(1 − p)<sup>x−r</sup>, rồi nhân với p cho lần cuối.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">x − 1 lần thử đầu</span><span class="lz-v">đúng r − 1 thành công + x − r thất bại, xếp tuỳ ý: C(x − 1, r − 1) cách, mỗi cách p<sup>r−1</sup>(1 − p)<sup>x−r</sup></span></div>
<div class="lz-layer"><span class="lz-k">lần thử thứ x</span><span class="lz-v">bắt buộc là thành công (thứ r): xác suất p, rồi dừng</span></div>
<div class="lz-layer"><span class="lz-k">nhân lại</span><span class="lz-v">f(x) = C(x − 1, r − 1) · p<sup>r−1</sup>(1 − p)<sup>x−r</sup> · p = C(x − 1, r − 1)(1 − p)<sup>x−r</sup>p<sup>r</sup></span></div>
</div>
<div class="formula"><span class="lbl">Phân phối nhị thức âm (Montgomery 3.7)</span>f(x) = C(x − 1, r − 1) · (1 − p)<sup>x−r</sup> · p<sup>r</sup> &nbsp;&nbsp; với x = r, r + 1, r + 2, …<br>μ = E(X) = r / p &nbsp;&nbsp; σ² = V(X) = r(1 − p) / p²</div>
<ul>
<li><strong>r</strong>: số thành công cần chờ; <strong>x</strong>: số lần thử tới thành công thứ r; x không thể nhỏ hơn r (cần ít nhất r lần thử để có r thành công).</li>
<li><strong>C(x − 1, r − 1)</strong>: chọn vị trí cho r − 1 thành công "đến trước" trong x − 1 lần đầu — chú ý <strong>x − 1 và r − 1</strong>, không phải C(x, r) (đó là của nhị thức). <strong>(1 − p)<sup>x−r</sup></strong>: x − r lần thất bại. <strong>p<sup>r</sup></strong>: r lần thành công (kể cả lần cuối).</li>
<li><strong>Kiểm r = 1:</strong> C(x − 1, 0) = 1 nên f(x) = (1 − p)<sup>x−1</sup>p, chính là hình học. μ = 1/p và σ² = (1 − p)/p² khớp công thức mục 2.</li>
<li><strong>Vì sao μ = r/p và σ² = r(1 − p)/p²:</strong> chờ r thành công = chờ thành công đầu, rồi (thử lại từ đầu, nhờ tính không nhớ) chờ thành công kế tiếp, … r lần. Vậy X = tổng của r biến hình học độc lập. Kỳ vọng cộng được: r · (1/p); phương sai của các biến độc lập cũng cộng được: r · (1 − p)/p². (Việc phương sai của các biến độc lập cộng lại được là kết quả chuẩn của xác suất; ở đây chỉ cần nhớ kết quả, và chương trình mô phỏng ở mục 🐍 xác nhận.)</li>
<li><strong>Kết nối với nhị thức (bài 3.5):</strong> "thành công thứ r xuất hiện trong x lần đầu" tương đương "trong x lần thử có ít nhất r thành công". Vì vậy P(X ≤ x) = P(Bin(x, p) ≥ r). Ví dụ 4 bên dưới kiểm đẳng thức này bằng số.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhầm C(x − 1, r − 1) với C(x, r).</strong> Nếu dùng C(x, r) bạn đang tính xác suất của nhị thức "đúng r thành công trong x lần", không phải xác suất "thành công thứ r rơi đúng vào lần x". Lần thử cuối <em>bị khoá</em> là thành công nên chỉ x − 1 lần đầu được tự do xếp.</p></div>

<h3>5. Bẫy định nghĩa: đếm lần thử hay lần thất bại?</h3>
<p>Một số giáo trình và thư viện (và Wikipedia, tuỳ cách đặt) định nghĩa phân phối hình học là <strong>số lần THẤT BẠI trước thành công đầu tiên</strong>: Y = 0, 1, 2, … với P(Y = y) = (1 − p)<sup>y</sup>p. Nhị thức âm cũng có bản "đếm thất bại": Y = số thất bại trước thành công thứ r, P(Y = y) = C(y + r − 1, r − 1)(1 − p)<sup>y</sup>p<sup>r</sup>. Hai cách đếm mô tả CÙNG một thí nghiệm, chỉ khác nhãn: X = Y + r.</p>
<table>
<thead><tr><th></th><th>Đếm lần thử X (Montgomery — môn này)</th><th>Đếm lần thất bại Y = X − r</th></tr></thead>
<tbody>
<tr><td>Hình học: giá trị</td><td>1, 2, 3, …</td><td>0, 1, 2, …</td></tr>
<tr><td>Hình học: f</td><td>(1 − p)<sup>x−1</sup>p</td><td>(1 − p)<sup>y</sup>p</td></tr>
<tr><td>Hình học: trung bình</td><td>1 / p</td><td>(1 − p) / p</td></tr>
<tr><td>Nhị thức âm: trung bình</td><td>r / p</td><td>r(1 − p) / p</td></tr>
<tr><td>Phương sai (cả hai)</td><td>(1 − p)/p² hoặc r(1 − p)/p²</td><td>giống hệt (dịch chuyển không đổi phương sai)</td></tr>
</tbody>
</table>
<p>Quy tắc sống còn: <strong>đọc kỹ X đếm cái gì</strong>. Đề thi của môn này theo Montgomery: "the number of trials until the first success" / "the number of trials until the r-th success" ⇒ công thức ở mục 2 và 4. Nếu đề viết "the number of failures before the first success" thì đổi: tìm y thất bại ⇔ x = y + r lần thử, tính bằng công thức của X. Chương trình dưới chứng minh hai cách cho cùng xác suất và cho thấy cái giá của việc nhét nhầm.</p>
<pre><code class="language-python"># Bẫy: đếm SỐ LẦN THỬ (Montgomery) hay SỐ LẦN THẤT BẠI (một số sách) / trap: count TRIALS (Montgomery) or FAILURES (some books)
from math import comb
p = 0.25
q = 1 - p
print("Hinh hoc, p = 0.25")
print("  y = so that bai   P(Y = y) = q^y * p    x = y + 1 (so lan thu)   f(x) = q^(x-1) * p")
for y in range(0, 4):
    print(f"  {y}                  {q ** y * p:.4f}                    {y + 1}                        {q ** y * p:.4f}")
print(f"E(X) so lan thu     = 1/p       = {1 / p:.4f}")
print(f"E(Y) so that bai    = (1-p)/p   = {(1 - p) / p:.4f}")
print(f"V(X) = V(Y)         = (1-p)/p^2 = {(1 - p) / p ** 2:.4f}   (dich chuyen khong doi phuong sai)")
print(f"Neu nhet y = 2 vao cong thuc so lan thu: q^(2-1) * p = {q * p:.4f}  (SAI, dap an dung la {q ** 2 * p:.4f})")
r, p2 = 3, 0.2
q2 = 1 - p2
print("Nhi thuc am r = 3, p = 0.2")
x = 8
y = x - r
f_x = comb(x - 1, r - 1) * q2 ** (x - r) * p2 ** r
f_y = comb(y + r - 1, r - 1) * q2 ** y * p2 ** r
print(f"  X = {x} lan thu  : C({x - 1},{r - 1}) q^{x - r} p^{r} = {f_x:.4f}")
print(f"  Y = {y} that bai : C({y + r - 1},{r - 1}) q^{y} p^{r} = {f_y:.4f}   (cung mot bien co)")
print(f"  E(X) = r/p = {r / p2:.4f};  E(Y) = r(1-p)/p = {r * q2 / p2:.4f};  V = {r * q2 / p2 ** 2:.4f} (ca hai)")</code></pre>
<div class="out">Hinh hoc, p = 0.25
  y = so that bai   P(Y = y) = q^y * p    x = y + 1 (so lan thu)   f(x) = q^(x-1) * p
  0                  0.2500                    1                        0.2500
  1                  0.1875                    2                        0.1875
  2                  0.1406                    3                        0.1406
  3                  0.1055                    4                        0.1055
E(X) so lan thu     = 1/p       = 4.0000
E(Y) so that bai    = (1-p)/p   = 3.0000
V(X) = V(Y)         = (1-p)/p^2 = 12.0000   (dich chuyen khong doi phuong sai)
Neu nhet y = 2 vao cong thuc so lan thu: q^(2-1) * p = 0.1875  (SAI, dap an dung la 0.1406)
Nhi thuc am r = 3, p = 0.2
  X = 8 lan thu  : C(7,2) q^5 p^3 = 0.0551
  Y = 5 that bai : C(7,2) q^5 p^3 = 0.0551   (cung mot bien co)
  E(X) = r/p = 15.0000;  E(Y) = r(1-p)/p = 12.0000;  V = 60.0000 (ca hai)</div>
<p><strong>Tập giá trị cũng là một dạng câu thi.</strong> "Số lần thử cho tới lần thành công đầu" nhận các giá trị 1, 2, 3, … <em>không có giới hạn trên</em>, vì về lý thuyết có thể thất bại mãi. Nhưng nếu bốc <strong>không hoàn lại</strong> từ một lô hữu hạn thì số lần tối đa là hữu hạn: lô 500 chi tiết có 10 lỗi, dừng khi gặp lỗi đầu, thì X lớn nhất là 500 − 10 + 1 = 491 (bốc hết 490 chi tiết tốt rồi chắc chắn gặp lỗi). Mô hình đó là của bài 3.7, không phải hình học (vì p đổi sau mỗi lần bốc):</p>
<pre><code class="language-python"># Tập giá trị: hình học vô hạn, còn bốc KHÔNG hoàn lại thì hữu hạn / support: geometric is infinite, drawing WITHOUT replacement is finite
from math import comb
N, K = 500, 10
def f(x):
    # x - 1 chi tiet dau deu dat (chon tu N-K), roi chi tiet thu x la loi / first x-1 parts good, then a defective one
    return comb(N - K, x - 1) / comb(N, x - 1) * K / (N - (x - 1))
print("Bốc không hoàn lại từ 500 chi tiết có 10 lỗi, dừng khi gặp chi tiết lỗi đầu tiên")
for x in [1, 2, 3, 100]:
    print(f"P(X = {x}) = {f(x):.6f}")
print(f"P(X = 491) = {f(491):.3e}  (rat nho nhung khac 0)")
print(f"Tong P(X = x), x = 1..491 = {sum(f(x) for x in range(1, 492)):.4f}")
print(f"Gia tri lon nhat co the: N - K + 1 = {N - K + 1}")
p = K / N
print(f"Neu (sai) dung hinh hoc p = 0.02: P(X = 491) = {(1 - p) ** 490 * p:.6f} &gt; 0 va X con co the lon hon 491")
print(f"Tong hinh hoc den 491 = {1 - (1 - p) ** 491:.4f} (con phan duoi vo han)")</code></pre>
<div class="out">Bốc không hoàn lại từ 500 chi tiết có 10 lỗi, dừng khi gặp chi tiết lỗi đầu tiên
P(X = 1) = 0.020000
P(X = 2) = 0.019639
P(X = 3) = 0.019284
P(X = 100) = 0.002684
P(X = 491) = 4.068e-21  (rat nho nhung khac 0)
Tong P(X = x), x = 1..491 = 1.0000
Gia tri lon nhat co the: N - K + 1 = 491
Neu (sai) dung hinh hoc p = 0.02: P(X = 491) = 0.000001 &gt; 0 va X con co the lon hon 491
Tong hinh hoc den 491 = 1.0000 (con phan duoi vo han)</div>

<h3>6. So sánh để chọn đúng phân phối</h3>
<table>
<thead><tr><th>Dấu hiệu trong đề (tiếng Anh)</th><th>Phân phối</th><th>Công thức dùng</th></tr></thead>
<tbody>
<tr><td>"in a sample of n … how many successes", n cố định</td><td>Nhị thức</td><td>C(n, x)p<sup>x</sup>(1 − p)<sup>n−x</sup>, μ = np</td></tr>
<tr><td>"number of trials until the first …", "the first success occurs on the x-th trial"</td><td>Hình học</td><td>(1 − p)<sup>x−1</sup>p, μ = 1/p</td></tr>
<tr><td>"until the r-th success" / "the third defective is found on the x-th"</td><td>Nhị thức âm</td><td>C(x − 1, r − 1)(1 − p)<sup>x−r</sup>p<sup>r</sup>, μ = r/p</td></tr>
<tr><td>"without replacement" từ lô hữu hạn</td><td>Siêu bội (bài 3.7)</td><td>C(K, x)C(N − K, n − x)/C(N, n)</td></tr>
</tbody>
</table>

<h3>✍ Ví dụ tính tay</h3>
<h4>Ví dụ 1 — Gọi điện tới khi có người nghe (hình học, mức dễ)</h4>
<p><strong>Đề.</strong> Một bạn trong CLB gọi điện mời thành viên mới; mỗi cuộc gọi có người nghe máy với xác suất 0.25, các cuộc gọi độc lập. Gọi X là số cuộc gọi tới khi có người nghe đầu tiên. Tìm P(X = 3), P(X ≤ 3), P(X &gt; 4), E(X), σ.</p>
<p><strong>Nhận diện.</strong> Từ khoá: "<em>number of calls until</em> the first …" ⇒ đếm số lần thử tới thành công ĐẦU ⇒ hình học, p = 0.25, 1 − p = 0.75.</p>
<p><strong>Tính:</strong></p>
<ol>
<li>P(X = 3) = (1 − p)<sup>2</sup> · p = 0.75² · 0.25 = 0.5625 · 0.25 = 0.140625 ⇒ <strong>≈ 0.1406</strong>.</li>
<li>P(X ≤ 3) = 1 − (1 − p)<sup>3</sup> = 1 − 0.75³ = 1 − 0.421875 = 0.578125 ⇒ <strong>≈ 0.5781</strong>. (Kiểm: f(1) + f(2) + f(3) = 0.25 + 0.1875 + 0.140625 = 0.578125.)</li>
<li>P(X &gt; 4) = (1 − p)<sup>4</sup> = 0.75⁴ = 0.31640625 ⇒ <strong>≈ 0.3164</strong> ("4 cuộc đầu đều không ai nghe").</li>
<li>E(X) = 1/p = 1/0.25 = <strong>4</strong>; V(X) = (1 − p)/p² = 0.75/0.0625 = 12; σ = √12 ≈ <strong>3.4641</strong>.</li>
</ol>
<p><strong>Kết luận.</strong> Xác suất để người đầu tiên nghe máy rơi đúng vào cuộc gọi thứ 3 là khoảng 0.14; trung bình cần 4 cuộc gọi nhưng độ lệch chuẩn gần 3.5 nên có hôm gọi rất nhiều. Kiểm lại:</p>
<pre><code class="language-python"># Ví dụ 1: gọi điện tới khi có người nghe, p = 0.25 / Example 1: call until someone answers, p = 0.25
p = 0.25
q = 1 - p
f = lambda x: q ** (x - 1) * p
print(f"P(X = 3)  = (0.75)^2 * 0.25 = {f(3):.4f}")
print(f"P(X &lt;= 3) = 1 - 0.75^3      = {1 - q ** 3:.4f}")
print(f"  kiem bang cach cong: f(1)+f(2)+f(3) = {f(1) + f(2) + f(3):.4f}")
print(f"P(X &gt; 4)  = 0.75^4          = {q ** 4:.4f}")
print(f"P(X &gt;= 2) = 1 - p = {1 - p:.4f}")
print(f"E(X) = 1/p = {1 / p:.4f}")
print(f"V(X) = (1-p)/p^2 = {q / p ** 2:.4f}")
print(f"sigma = {(q / p ** 2) ** 0.5:.4f}")</code></pre>
<div class="out">P(X = 3)  = (0.75)^2 * 0.25 = 0.1406
P(X &lt;= 3) = 1 - 0.75^3      = 0.5781
  kiem bang cach cong: f(1)+f(2)+f(3) = 0.5781
P(X &gt; 4)  = 0.75^4          = 0.3164
P(X &gt;= 2) = 1 - p = 0.7500
E(X) = 1/p = 4.0000
V(X) = (1-p)/p^2 = 12.0000
sigma = 3.4641</div>

<h4>Ví dụ 2 — Test chập chờn và tính chất không nhớ (mức vừa)</h4>
<p><strong>Đề.</strong> Một test tự động trong đồ án SWP391 (số giả định) mỗi lần chạy đều "xanh" với xác suất 0.3, các lần độc lập. X là số lần chạy cho tới lần xanh đầu tiên. Biết đã chạy 4 lần mà vẫn đỏ. Tính xác suất phải chạy <em>thêm</em> hơn 2 lần nữa, tức P(X &gt; 6 | X &gt; 4).</p>
<p><strong>Nhận diện.</strong> Từ khoá: "<em>given that / already … failed</em>" ⇒ xác suất có điều kiện; phân phối hình học ⇒ dùng tính chất không nhớ.</p>
<p><strong>Tính (hai cách, cùng đáp số):</strong></p>
<ol>
<li>Cách 1 (định nghĩa): P(X &gt; 6 | X &gt; 4) = P(X &gt; 6)/P(X &gt; 4) = 0.7⁶/0.7⁴ = 0.117649/0.2401 = <strong>0.49</strong>.</li>
<li>Cách 2 (không nhớ): bằng P(X &gt; 2) = 0.7² = <strong>0.49</strong>. Bốn lần đỏ đầu bị "quên sạch".</li>
</ol>
<p><strong>Kết luận.</strong> Dù đã đỏ 4 lần, xác suất phải chạy thêm hơn 2 lần vẫn y như lúc mới bắt đầu. Không có chuyện "đỏ nhiều rồi sắp xanh". Số lần chạy thêm trung bình vẫn là 1/p = 3.3333. Chương trình kiểm bằng mô phỏng 200000 lần (xấp xỉ vì ngẫu nhiên):</p>
<pre><code class="language-python"># Ví dụ 2: tính chất không nhớ, test chập chờn qua với p = 0.3 / Example 2: lack of memory, flaky test passes with p = 0.3
import random
p = 0.3
q = 1 - p
print(f"P(X &gt; 6)            = 0.7^6 = {q ** 6:.4f}")
print(f"P(X &gt; 4)            = 0.7^4 = {q ** 4:.4f}")
print(f"P(X &gt; 6 | X &gt; 4)    = P(X &gt; 6) / P(X &gt; 4) = {q ** 6 / q ** 4:.4f}")
print(f"P(X &gt; 2)            = 0.7^2 = {q ** 2:.4f}")
# Kiểm bằng mô phỏng / check by simulation
random.seed(291)
def chay_den_khi_qua():
    x = 1
    while random.random() &gt;= p:
        x += 1
    return x
mau = [chay_den_khi_qua() for _ in range(200000)]
da_hong_4 = [x for x in mau if x &gt; 4]
print(f"So lan mo phong: {len(mau)}, trong do X &gt; 4: {len(da_hong_4)}")
print(f"Mo phong P(X &gt; 6 | X &gt; 4) = {sum(1 for x in da_hong_4 if x &gt; 6) / len(da_hong_4):.4f}")
print(f"Mo phong P(X &gt; 2)         = {sum(1 for x in mau if x &gt; 2) / len(mau):.4f}")
tb = sum(x - 4 for x in da_hong_4) / len(da_hong_4)
print(f"Da hong 4 lan, so lan chay them trung binh = {tb:.4f}  (1/p = {1 / p:.4f})")</code></pre>
<div class="out">P(X &gt; 6)            = 0.7^6 = 0.1176
P(X &gt; 4)            = 0.7^4 = 0.2401
P(X &gt; 6 | X &gt; 4)    = P(X &gt; 6) / P(X &gt; 4) = 0.4900
P(X &gt; 2)            = 0.7^2 = 0.4900
So lan mo phong: 200000, trong do X &gt; 4: 48016
Mo phong P(X &gt; 6 | X &gt; 4) = 0.4856
Mo phong P(X &gt; 2)         = 0.4911
Da hong 4 lan, so lan chay them trung binh = 3.3318  (1/p = 3.3333)</div>

<h4>Ví dụ 3 — Thử mật khẩu ngẫu nhiên: CDF và "bao nhiêu lần mới 50%?" (mức khá)</h4>
<p><strong>Đề.</strong> Một kẻ tấn công đoán ngẫu nhiên mã PIN 3 chữ số (000–999, tức 1000 khả năng), mỗi lần chọn lại độc lập từ đầu, không nhớ mã đã thử (có hoàn lại). Gọi X là số lần thử tới khi đoán đúng. (a) E(X) và σ. (b) Hệ thống khoá tài khoản sau 5 lần sai: xác suất kẻ đó thành công trước khi bị khoá? (c) Cần ít nhất bao nhiêu lần thử để xác suất thành công tích luỹ đạt từ 0.5 trở lên?</p>
<p><strong>Nhận diện.</strong> "Number of attempts until correct", mỗi lần độc lập, p = 1/1000 = 0.001 ⇒ hình học.</p>
<p><strong>Tính:</strong></p>
<ol>
<li>(a) E(X) = 1/p = <strong>1000</strong> lần; σ = √((1 − p)/p²) = √(0.999/0.000001) = √999000 ≈ <strong>999.5</strong>.</li>
<li>(b) P(X ≤ 5) = 1 − (1 − p)⁵ = 1 − 0.999⁵ = 1 − 0.995010 = <strong>0.004990</strong> (gần đúng 5p = 0.005).</li>
<li>(c) Cần 1 − 0.999<sup>x</sup> ≥ 0.5 ⇔ 0.999<sup>x</sup> ≤ 0.5 ⇔ x ≥ ln 0.5 / ln 0.999 ≈ 692.8 ⇒ <strong>x = 693</strong>. (Kiểm: 1 − 0.999⁶⁹³ = 0.5001, còn 692 lần mới được 0.4996.)</li>
</ol>
<p><strong>Kết luận.</strong> Trung bình cần 1000 lần, nhưng chỉ khoảng 693 lần là đã đạt xác suất một nửa: <em>trung vị thấp hơn trung bình</em> vì đuôi phải dài (xem cột cuối bảng hình dạng ở mục 2). Còn với giới hạn 5 lần sai thì xác suất chỉ khoảng 0.5%. Đây là lý do khoá tài khoản và giới hạn tần suất (rate limit) hiệu quả: chúng chặn số lần thử x ở mức nhỏ. <strong>Góc kẻ xấu:</strong> mô hình p = 1/1000 đều là trường hợp <em>tốt nhất cho người phòng thủ</em>; kẻ tấn công thật không đoán đều mà thử các mật khẩu phổ biến trước, nên p của những mật khẩu yếu lớn hơn rất nhiều. Cũng đừng nhầm: nếu kẻ đó duyệt lần lượt 1000 mã không lặp thì X đều trên 1..1000 (trung bình 500.5), không còn là hình học.</p>
<pre><code class="language-python"># Ví dụ 3: đoán mã PIN ngẫu nhiên có hoàn lại, p = 1/1000 / Example 3: random PIN guessing with replacement, p = 1/1000
p = 1 / 1000
q = 1 - p
print(f"E(X) = 1/p = {1 / p:.0f} lan thu")
print(f"sigma = {(q / p ** 2) ** 0.5:.1f}")
print(f"P(thanh cong trong 5 lan) = 1 - 0.999^5 = {1 - q ** 5:.6f}")
print(f"P(X &gt; 5) = 0.999^5 = {q ** 5:.6f}")
x = 1
while 1 - q ** x &lt; 0.5:
    x += 1
print(f"So lan nho nhat de P(X &lt;= x) &gt;= 0.5: x = {x}  (1 - q^x = {1 - q ** x:.4f}; x-1 = {x - 1}: {1 - q ** (x - 1):.4f})")
print(f"Vi mean la 1/p = 1000 nhung trung vi chi {x}: duoi mean vi duoi phai dai")
# Đối chiếu: duyệt lần lượt từng mã (không lặp) thì khác hẳn / compare: enumerating without repeats is NOT geometric
print("Duyet lan luot 1000 ma: X deu tren 1..1000, mean = (1+1000)/2 = 500.5")
print(f"  P(trung trong 5 lan dau) = 5/1000 = {5 / 1000:.6f}")</code></pre>
<div class="out">E(X) = 1/p = 1000 lan thu
sigma = 999.5
P(thanh cong trong 5 lan) = 1 - 0.999^5 = 0.004990
P(X &gt; 5) = 0.999^5 = 0.995010
So lan nho nhat de P(X &lt;= x) &gt;= 0.5: x = 693  (1 - q^x = 0.5001; x-1 = 692: 0.4996)
Vi mean la 1/p = 1000 nhung trung vi chi 693: duoi mean vi duoi phai dai
Duyet lan luot 1000 ma: X deu tren 1..1000, mean = (1+1000)/2 = 500.5
  P(trung trong 5 lan dau) = 5/1000 = 0.005000</div>

<h4>Ví dụ 4 — Tìm lỗi thứ ba (nhị thức âm, mức ngang đề FE)</h4>
<p><strong>Đề.</strong> Trong một đợt kiểm thử, mỗi test case độc lập tìm ra một lỗi mới với xác suất 0.2. Nhóm dừng khi tìm đủ 3 lỗi. Gọi X là số test case đã chạy lúc dừng. Tính (a) P(X = 8); (b) P(X ≥ 6); (c) E(X) và σ; (d) kiểm P(X ≤ 8) bằng nhị thức.</p>
<p><strong>Nhận diện.</strong> "<em>number of test cases until the third</em> bug is found" ⇒ chờ thành công THỨ r = 3 ⇒ nhị thức âm, r = 3, p = 0.2, 1 − p = 0.8; x ≥ 3.</p>
<p><strong>Tính:</strong></p>
<ol>
<li>(a) f(8) = C(7, 2) · 0.8⁵ · 0.2³ = 21 · 0.32768 · 0.008 = 0.05505024 ⇒ <strong>≈ 0.0551</strong>. (C(7, 2) = 7·6/2 = 21: chọn 2 trong 7 lần đầu là lần tìm thấy lỗi.)</li>
<li>(b) "X ≥ 6" = "chưa đủ 3 lỗi sau 5 test" nên dùng phần bù: P(X ≥ 6) = 1 − P(X ≤ 5). f(3) = 0.008; f(4) = C(3, 2) · 0.8 · 0.008 = 0.0192; f(5) = C(4, 2) · 0.64 · 0.008 = 0.03072; P(X ≤ 5) = 0.05792 ⇒ P(X ≥ 6) = 0.94208 ⇒ <strong>≈ 0.9421</strong>.</li>
<li>(c) E(X) = r/p = 3/0.2 = <strong>15</strong>; V(X) = r(1 − p)/p² = 3 · 0.8/0.04 = 60; σ = √60 ≈ <strong>7.7460</strong>.</li>
<li>(d) P(X ≤ 8) = P(Bin(8, 0.2) ≥ 3) = 1 − P(Bin ≤ 2). Hai cách phải ra cùng một số (xem output).</li>
</ol>
<p><strong>Kết luận.</strong> Gần như chắc chắn (0.94) phải chạy từ 6 test trở lên mới tìm đủ 3 lỗi; trung bình 15 test, dao động khoảng ±7.7. Lưu ý đáp số (a) có đủ cả C(7, 2) mà đáp số hình học thì không có.</p>
<pre><code class="language-python"># Ví dụ 4: nhị thức âm, tìm lỗi thứ r = 3 với p = 0.2 / Example 4: negative binomial, third bug with p = 0.2
from math import comb
r, p = 3, 0.2
q = 1 - p
def f(x):
    return comb(x - 1, r - 1) * q ** (x - r) * p ** r
print(f"P(X = 8) = C(7,2) * 0.8^5 * 0.2^3 = {comb(7, 2)} * {q ** 5:.5f} * {p ** 3:.3f} = {f(8):.4f}")
print("x  f(x)")
for x in range(3, 8):
    print(f"{x}  {f(x):.5f}")
F5 = sum(f(x) for x in range(3, 6))
print(f"P(X &lt;= 5) = {F5:.5f}")
print(f"P(X &gt;= 6) = 1 - P(X &lt;= 5) = {1 - F5:.4f}")
print(f"E(X) = r/p = {r / p:.4f}")
print(f"V(X) = r(1-p)/p^2 = {r * q / p ** 2:.4f}")
print(f"sigma = {(r * q / p ** 2) ** 0.5:.4f}")
# Kiểm bằng nhị thức: P(X &lt;= x) = P(Bin(x, p) &gt;= r) / check with binomial: P(X &lt;= x) = P(Bin(x, p) &gt;= r)
def bin_f(n, k):
    return comb(n, k) * p ** k * q ** (n - k)
x = 8
tren = sum(f(k) for k in range(r, x + 1))
nhithuc = 1 - sum(bin_f(x, k) for k in range(0, r))
print(f"P(X &lt;= 8): cong PMF = {tren:.4f};  1 - P(Bin(8, 0.2) &lt;= 2) = {nhithuc:.4f}")</code></pre>
<div class="out">P(X = 8) = C(7,2) * 0.8^5 * 0.2^3 = 21 * 0.32768 * 0.008 = 0.0551
x  f(x)
3  0.00800
4  0.01920
5  0.03072
6  0.04096
7  0.04915
P(X &lt;= 5) = 0.05792
P(X &gt;= 6) = 1 - P(X &lt;= 5) = 0.9421
E(X) = r/p = 15.0000
V(X) = r(1-p)/p^2 = 60.0000
sigma = 7.7460
P(X &lt;= 8): cong PMF = 0.2031;  1 - P(Bin(8, 0.2) &lt;= 2) = 0.2031</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Công thức đúng thì mô phỏng phải khớp. Chương trình dưới mô phỏng 100000 lần: (1) hình học p = 0.25 — kiểm trung bình, phương sai và tần suất từng giá trị; (2) nhị thức âm r = 3, p = 0.2 dựng bằng cách <em>cộng 3 biến hình học độc lập</em>, kiểm r/p, r(1 − p)/p² và P(X = 8). Dùng <code>random.seed</code> cố định nên chạy lại ra cùng kết quả. Lưu tệp, chạy <code>python3 ten.py</code> (Mac) hoặc <code>py ten.py</code> (Windows).</p>
<pre><code class="language-python"># Mô phỏng hình học và nhị thức âm / simulate geometric and negative binomial
import random
from math import comb
random.seed(291)

def hinh_hoc(p):
    x = 1
    while random.random() &gt;= p:
        x += 1
    return x

N = 100000
p = 0.25
mau = [hinh_hoc(p) for _ in range(N)]
tb = sum(mau) / N
pv = sum((x - tb) ** 2 for x in mau) / N
print(f"Hinh hoc p = 0.25, {N} lan mo phong")
print(f"  trung binh mau = {tb:.4f}   ly thuyet 1/p = {1 / p:.4f}")
print(f"  phuong sai mau = {pv:.4f}   ly thuyet (1-p)/p^2 = {(1 - p) / p ** 2:.4f}")
print("  x   tan suat   f(x)")
for x in range(1, 7):
    print(f"  {x}   {mau.count(x) / N:.4f}     {(1 - p) ** (x - 1) * p:.4f}")

# Nhị thức âm = tổng r biến hình học độc lập / negative binomial = sum of r independent geometrics
r, p2 = 3, 0.2
mau2 = [sum(hinh_hoc(p2) for _ in range(r)) for _ in range(N)]
tb2 = sum(mau2) / N
pv2 = sum((x - tb2) ** 2 for x in mau2) / N
print(f"Nhi thuc am r = 3, p = 0.2 (tong 3 bien hinh hoc), {N} lan")
print(f"  trung binh mau = {tb2:.4f}   ly thuyet r/p = {r / p2:.4f}")
print(f"  phuong sai mau = {pv2:.4f}   ly thuyet r(1-p)/p^2 = {r * (1 - p2) / p2 ** 2:.4f}")
fx = lambda x: comb(x - 1, r - 1) * (1 - p2) ** (x - r) * p2 ** r
print(f"  P(X = 8): mo phong {mau2.count(8) / N:.4f}   cong thuc {fx(8):.4f}")</code></pre>
<div class="out">Hinh hoc p = 0.25, 100000 lan mo phong
  trung binh mau = 4.0116   ly thuyet 1/p = 4.0000
  phuong sai mau = 12.1052   ly thuyet (1-p)/p^2 = 12.0000
  x   tan suat   f(x)
  1   0.2503     0.2500
  2   0.1855     0.1875
  3   0.1406     0.1406
  4   0.1051     0.1055
  5   0.0811     0.0791
  6   0.0593     0.0593
Nhi thuc am r = 3, p = 0.2 (tong 3 bien hinh hoc), 100000 lan
  trung binh mau = 14.9870   ly thuyet r/p = 15.0000
  phuong sai mau = 59.6929   ly thuyet r(1-p)/p^2 = 60.0000
  P(X = 8): mo phong 0.0548   cong thuc 0.0551</div>
<p>Trung bình mẫu 4.0116 ≈ 4, phương sai mẫu 12.1 ≈ 12, và 14.987 ≈ 15, 59.69 ≈ 60: sai lệch nhỏ là do ngẫu nhiên và sẽ co lại khi tăng số lần mô phỏng (luật số lớn). Việc "3 biến hình học cộng lại" khớp đúng công thức nhị thức âm xác nhận cách hiểu μ = r/p ở mục 4.</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p><strong>(a) Các dạng câu của phần này trong PT/FE</strong> (rút từ đề thật, nói định tính): (1) câu <em>tập giá trị</em>: "number of trials required until the first success — possible values of X" (đáp: 1, 2, 3, … vô hạn; coi chừng khi bốc không hoàn lại từ lô hữu hạn thì hữu hạn); (2) tính P(X = k) kiểu "phỏng vấn lần lượt từng ứng viên tới khi tìm được người phù hợp, xác suất mỗi lần cho trước, hỏi xác suất người thứ k là người được nhận" (hình học); (3) P(X ≤ k) hoặc P(X &gt; k) bằng phần bù; (4) tính chất không nhớ cho xác suất có điều kiện; (5) trung bình/phương sai hình học và nhị thức âm; (6) giải ngược: tìm số lần thử nhỏ nhất để xác suất thành công tích luỹ vượt ngưỡng; (7) câu khái niệm: chọn tình huống nào là hình học/nhị thức/siêu bội.</p>
<p><strong>Từ khoá báo hiệu trong đề:</strong> "until the first" / "the first … occurs on the x-th trial" (hình học), "until the r-th/third/second" (nhị thức âm), "number of trials required" (X = số lần thử), "given that the first k trials failed" (không nhớ), "at least … trials" / "more than x trials" (dùng P(X &gt; x) = (1 − p)<sup>x</sup>), "without replacement" (đừng dùng bài này), "number of failures before" (đổi X = Y + r).</p>
<p><strong>(b) Câu trắc nghiệm kiểu đề thật</strong> (số khác đề thật; <code>09-de.py</code> kiểm mọi đáp số, phần dưới).</p>
<p><strong>Câu 1.</strong> Each applicant is suitable with probability 0.15, independently. X is the number of applicants interviewed until the first suitable one. P(X = 4) = ? &nbsp;A. 0.0783 &nbsp; B. 0.0921 &nbsp; C. 0.4780 &nbsp; D. 0.0029.<br><strong>Đáp án B.</strong> Hình học: 0.85³ · 0.15 = 0.614125 · 0.15 ≈ 0.0921. <em>Nhiễu:</em> A = 0.85⁴ · 0.15 (số mũ x thay vì x − 1), C = P(X ≤ 4) = 1 − 0.85⁴ (cộng dồn, nhưng đề hỏi đúng lần thứ 4), D = 0.15³ · 0.85 (đảo vai p và 1 − p).</p>
<p><strong>Câu 2.</strong> X is geometric with p = 0.2 (X = number of trials until the first success). The variance V(X) is: &nbsp;A. 5.0000 &nbsp; B. 4.0000 &nbsp; C. 4.4721 &nbsp; D. 20.0000.<br><strong>Đáp án D.</strong> V = (1 − p)/p² = 0.8/0.04 = 20. <em>Nhiễu:</em> A = 1/p = 5 (đó là trung bình), B = (1 − p)/p = 4 (quên bình phương p ở mẫu), C = σ = √20 (đề hỏi phương sai, không phải độ lệch chuẩn).</p>
<p><strong>Câu 3.</strong> A request succeeds with probability 0.1 on each independent attempt. Seven attempts have already failed. The probability that more than 10 attempts are needed in total, P(X &gt; 10 | X &gt; 7), is: &nbsp;A. 0.7290 &nbsp; B. 0.3487 &nbsp; C. 0.2710 &nbsp; D. 0.4783.<br><strong>Đáp án A.</strong> Không nhớ: chỉ còn 3 lần thất bại nữa, 0.9³ = 0.729. <em>Nhiễu:</em> B = 0.9¹⁰ (quên điều kiện đã biết 7 lần thất bại), C = 1 − 0.9³ (xác suất ngược lại: thành công trong 3 lần tới), D = 0.9⁷ (xác suất của phần "đã xảy ra", không phải phần còn lại).</p>
<p><strong>Câu 4.</strong> Each trial succeeds with probability 0.4, independently. X is the number of trials until the second success. P(X = 5) = ? &nbsp;A. 0.3456 &nbsp; B. 0.0746 &nbsp; C. 0.1382 &nbsp; D. 0.0922.<br><strong>Đáp án C.</strong> Nhị thức âm r = 2: C(4, 1) · 0.6³ · 0.4² = 4 · 0.216 · 0.16 = 0.13824 ≈ 0.1382. <em>Nhiễu:</em> A = C(5, 2) · 0.6³ · 0.4² (công thức nhị thức: 2 thành công trong 5 lần, không khoá lần cuối), B = C(6, 1) · 0.6⁵ · 0.4² (bản "đếm 5 thất bại", cho một biến cố khác), D = C(4, 1) · 0.6² · 0.4³ (đảo số mũ của p và 1 − p).</p>
<p><strong>Câu 5.</strong> Trials succeed with probability 0.25, independently; X is the number of trials until the 4th success. The expected value E(X) is: &nbsp;A. 12.0000 &nbsp; B. 16.0000 &nbsp; C. 4.0000 &nbsp; D. 1.0000.<br><strong>Đáp án B.</strong> r/p = 4/0.25 = 16. <em>Nhiễu:</em> A = r(1 − p)/p = 12 (trung bình số lần THẤT BẠI, định nghĩa khác), C = 1/p = 4 (quên nhân r), D = r · p (nhân thay vì chia).</p>
<p><strong>Câu 6.</strong> Each independent attempt succeeds with probability 0.05. What is the smallest number n of attempts so that P(at least one success in n attempts) ≥ 0.9? &nbsp;A. 45 &nbsp; B. 44 &nbsp; C. 20 &nbsp; D. 18.<br><strong>Đáp án A.</strong> 1 − 0.95<sup>n</sup> ≥ 0.9 ⇔ 0.95<sup>n</sup> ≤ 0.1 ⇔ n ≥ ln 0.1 / ln 0.95 ≈ 44.9 ⇒ n = 45 (1 − 0.95⁴⁵ = 0.9006; còn n = 44 chỉ được 0.8953 &lt; 0.9). <em>Nhiễu:</em> B = làm tròn xuống 44 (không đủ ngưỡng), C = 1/p = 20 (nhầm "trung bình" với "ngưỡng 90%"), D = 0.9/p (suy luận tuyến tính sai).</p>
<pre><code class="language-python"># Đáp số các câu trong mục Đề thi hay hỏi / answers of the exam-style questions
from math import comb, log, ceil
def nb(x, r, p):
    return comb(x - 1, r - 1) * (1 - p) ** (x - r) * p ** r
# Q1: hình học p = 0.15, P(X = 4)
p = 0.15
q = 1 - p
print(f"Q1: P(X = 4) = {q ** 3 * p:.4f}; sai: q^4*p = {q ** 4 * p:.4f}; P(X &lt;= 4) = {1 - q ** 4:.4f}; p^3*q = {p ** 3 * q:.4f}")
# Q2: hình học p = 0.2, V(X)
p = 0.2
q = 1 - p
print(f"Q2: V(X) = (1-p)/p^2 = {q / p ** 2:.4f}; sai: mean = {1 / p:.4f}; (1-p)/p = {q / p:.4f}; sigma = {(q / p ** 2) ** 0.5:.4f}")
# Q3: không nhớ p = 0.1, P(X &gt; 10 | X &gt; 7)
p = 0.1
q = 1 - p
print(f"Q3: P(X &gt; 10 | X &gt; 7) = q^3 = {q ** 3:.4f}; sai: q^10 = {q ** 10:.4f}; 1 - q^3 = {1 - q ** 3:.4f}; q^7 = {q ** 7:.4f}")
# Q4: nhị thức âm r = 2, p = 0.4, P(X = 5)
r, p = 2, 0.4
q = 1 - p
print(f"Q4: P(X = 5) = C(4,1) q^3 p^2 = {nb(5, r, p):.4f}; sai: C(5,2) q^3 p^2 = {comb(5, 2) * q ** 3 * p ** 2:.4f}; "
      f"C(5+1,1) q^5 p^2 (that bai) = {comb(6, 1) * q ** 5 * p ** 2:.4f}; C(4,1) q^2 p^3 = {comb(4, 1) * q ** 2 * p ** 3:.4f}")
# Q5: nhị thức âm r = 4, p = 0.25, E(X)
r, p = 4, 0.25
print(f"Q5: E(X) = r/p = {r / p:.4f}; sai: r(1-p)/p = {r * (1 - p) / p:.4f}; 1/p = {1 / p:.4f}; r*p = {r * p:.4f}")
# Q6: p = 0.05, nhỏ nhất n để P(ít nhất 1 thành công) &gt;= 0.9
p = 0.05
q = 1 - p
n = ceil(log(0.1) / log(q))
print(f"Q6: n nho nhat = {n}: 1 - q^{n} = {1 - q ** n:.4f}; 1 - q^{n - 1} = {1 - q ** (n - 1):.4f}; 1/p = {1 / p:.0f}; 0.9/p = {0.9 / p:.0f}")</code></pre>
<div class="out">Q1: P(X = 4) = 0.0921; sai: q^4*p = 0.0783; P(X &lt;= 4) = 0.4780; p^3*q = 0.0029
Q2: V(X) = (1-p)/p^2 = 20.0000; sai: mean = 5.0000; (1-p)/p = 4.0000; sigma = 4.4721
Q3: P(X &gt; 10 | X &gt; 7) = q^3 = 0.7290; sai: q^10 = 0.3487; 1 - q^3 = 0.2710; q^7 = 0.4783
Q4: P(X = 5) = C(4,1) q^3 p^2 = 0.1382; sai: C(5,2) q^3 p^2 = 0.3456; C(5+1,1) q^5 p^2 (that bai) = 0.0746; C(4,1) q^2 p^3 = 0.0922
Q5: E(X) = r/p = 16.0000; sai: r(1-p)/p = 12.0000; 1/p = 4.0000; r*p = 1.0000
Q6: n nho nhat = 45: 1 - q^45 = 0.9006; 1 - q^44 = 0.8953; 1/p = 20; 0.9/p = 18</div>
<p><strong>(c) Mẹo làm nhanh và cách tự kiểm.</strong> (1) Hình học: viết ngay f(x) = (1 − p)<sup>x−1</sup>p và thử x = 1 ⇒ f(1) = p. (2) "Hơn x lần / chưa thành công sau x lần" ⇒ P(X &gt; x) = (1 − p)<sup>x</sup> ngay, khỏi cộng. (3) "Ít nhất một thành công trong n lần thử" = 1 − (1 − p)<sup>n</sup> (cùng công thức với P(X ≤ n)). (4) Xác suất nằm trong [0, 1]; P(X = x) hình học giảm khi x tăng. (5) Trung bình 1/p ≥ 1, và r/p ≥ r; nếu đáp số nhỏ hơn r là sai. (6) Phương sai không âm và σ² ≈ μ² khi p nhỏ (1/p²). (7) Đáp số nhị thức âm có C(x − 1, r − 1): nếu phương án của bạn không có hệ số này mà r ≥ 2 thì kiểm lại.</p>
<p><strong>(d) Bẫy hay sai:</strong> x thay vì x − 1 ở số mũ hình học; C(x, r) thay C(x − 1, r − 1); lẫn "số lần thử" với "số lần thất bại"; lẫn P(X = x) với P(X ≤ x); quên rằng "hơn" là &gt; còn "ít nhất" là ≥; tin rằng "đã thất bại nhiều thì sắp thành công".</p>

<h3>Ở công ty làm thế nào</h3>
<p>Tình huống: dịch vụ backend của cuongthai.com (số giả định) gọi một API ngoài, mỗi lần gọi thành công với xác suất 0.9 và độc lập; nếu lỗi thì tự gọi lại (retry), tối đa 3 lần. Câu hỏi của kỹ sư: tốn trung bình bao nhiêu lần gọi, và bao nhiêu phần yêu cầu thất bại hẳn? Mô hình hình học trả lời bằng vài dòng; công cụ thật: Python, hoặc Excel bằng công thức <code>=0.1^3</code>. Số lần gọi thực tế chặn ở 3 nên E(min(X, 3)) = 1 + P(X &gt; 1) + P(X &gt; 2) = 1 + 0.1 + 0.01 (mọi chuỗi lỗi đều tính qua P(X &gt; k) = 0.1<sup>k</sup>). Lưu ý giả định độc lập: nếu API ngoài đang sập thì các lần gọi không độc lập (đều lỗi), mô hình sẽ lạc quan; đó là lý do thực tế dùng backoff tăng dần và cầu dao ngắt mạch (circuit breaker), và là lúc cần đo p thực từ log thay vì đoán.</p>
<pre><code class="language-python"># Thực chiến: gọi lại API khi lỗi, p = 0.9 mỗi lần (số giả định) / retry an API call, p = 0.9 per attempt (assumed)
p = 0.9
q = 1 - p
print(f"E(so lan goi) neu khong gioi han = 1/p = {1 / p:.4f}")
for k in range(1, 5):
    print(f"P(thanh cong trong {k} lan) = 1 - 0.1^{k} = {1 - q ** k:.4f}")
print(f"P(het 3 lan van loi) = 0.1^3 = {q ** 3:.4f}")
# Nếu tối đa 3 lần: E(min(X, 3)) = P(X&gt;0) + P(X&gt;1) + P(X&gt;2) / with a cap of 3 attempts
E3 = 1 + q + q ** 2
print(f"E(so lan goi thuc te, toi da 3) = 1 + 0.1 + 0.01 = {E3:.4f}")
# Ngược: cần bao nhiêu lần để thất bại cả chuỗi &lt;= 1 phần triệu? / how many attempts so all-fail &lt;= 1e-6
n = 1
while q ** n &gt; 1e-6:
    n += 1
print(f"So lan nho nhat de P(het n lan van loi) &lt;= 0.000001: n = {n}")</code></pre>
<div class="out">E(so lan goi) neu khong gioi han = 1/p = 1.1111
P(thanh cong trong 1 lan) = 1 - 0.1^1 = 0.9000
P(thanh cong trong 2 lan) = 1 - 0.1^2 = 0.9900
P(thanh cong trong 3 lan) = 1 - 0.1^3 = 0.9990
P(thanh cong trong 4 lan) = 1 - 0.1^4 = 0.9999
P(het 3 lan van loi) = 0.1^3 = 0.0010
E(so lan goi thuc te, toi da 3) = 1 + 0.1 + 0.01 = 1.1100
So lan nho nhat de P(het n lan van loi) &lt;= 0.000001: n = 6</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Tung xúc xắc tới khi ra mặt 6: kỳ vọng và phương sai số lần tung?"</strong> Hình học p = 1/6: E = 6, V = (5/6)/(1/36) = 30, σ ≈ 5.4772. Nói thêm: chỉ nên nhớ "trung bình 6 lần" chứ không phải "chắc chắn trong 6 lần".</li>
<li><strong>"Đồng xu công bằng, cần tung ít nhất bao nhiêu lần để chắc ≥ 99% có ít nhất một mặt ngửa?"</strong> 1 − 0.5<sup>n</sup> ≥ 0.99 ⇒ n = 7 (n = 6 chỉ được 0.9844, n = 7 được 0.9922). Chỗ ăn điểm: dùng phần bù thay vì cộng nhiều số hạng.</li>
<li><strong>"10 lần sấp liên tiếp rồi, lần sau thế nào?"</strong> Nếu đồng xu công bằng đã biết thì vẫn 0.5 (tính chất không nhớ); nếu bạn nghi đồng xu lệch thì đó là bài toán ước lượng p, thuộc phần thống kê suy luận (chương 7–9).</li>
</ul>
<pre><code class="language-python"># Phỏng vấn / interview
# Câu 1: tung xúc xắc tới khi ra mặt 6 / roll a die until the first 6
p = 1 / 6
print(f"Q1: E = 1/p = {1 / p:.1f}; V = (1-p)/p^2 = {(1 - p) / p ** 2:.1f}; sigma = {((1 - p) / p ** 2) ** 0.5:.4f}")
# Câu 2: đồng xu công bằng, cần ít nhất bao nhiêu lần tung để P(có ít nhất một ngửa) &gt;= 0.99 / smallest n with P &gt;= 0.99
n = 1
while 1 - 0.5 ** n &lt; 0.99:
    n += 1
print(f"Q2: n = {n}: P = {1 - 0.5 ** n:.4f}; n - 1 = {n - 1}: P = {1 - 0.5 ** (n - 1):.4f}")
# Câu 3: đã 10 lần sấp liên tiếp, lần sau sấp? / ten tails in a row, next flip tails?
print(f"Q3: P(lan thu 11 la sap | 10 lan dau sap) = {0.5:.4f}  (khong nho)")
print(f"    P(10 lan sap lien tiep) = 0.5^10 = {0.5 ** 10:.6f}")</code></pre>
<div class="out">Q1: E = 1/p = 6.0; V = (1-p)/p^2 = 30.0; sigma = 5.4772
Q2: n = 7: P = 0.9922; n - 1 = 6: P = 0.9844
Q3: P(lan thu 11 la sap | 10 lan dau sap) = 0.5000  (khong nho)
    P(10 lan sap lien tiep) = 0.5^10 = 0.000977</div>

<h3>★ Nâng cao / ngoài giáo trình (không thi)</h3>
<p><strong>Thu thập đủ bộ (coupon collector).</strong> Tung xúc xắc tới khi thấy đủ cả 6 mặt: khi đã có k mặt, xác suất ra mặt mới là (6 − k)/6, nên số lần chờ mặt mới là hình học với p = (6 − k)/6. Tổng các kỳ vọng 1 + 6/5 + 6/4 + 6/3 + 6/2 + 6/1 = 14.7 lần. Còn <strong>trò chơi hai người</strong>: A tung trước, B sau, ai ra mặt 6 trước thì thắng; A thắng nếu thành công đầu rơi vào lần lẻ: P = p + q²p + q⁴p + … = p/(1 − q²) với q = 1 − p, tức 6/11 ≈ 0.5455: người đi trước có lợi.</p>
<pre><code class="language-python"># Nâng cao: thu thập đủ 6 mặt xúc xắc, và hai người chơi tung lần lượt / coupon collector and a two-player race
import random
random.seed(291)
n = 6
tong = 0.0
print("k = so mat da co   p moi = (n-k)/n   ky vong cho mat moi = 1/p")
for k in range(n):
    p = (n - k) / n
    tong += 1 / p
    print(f"{k}                  {p:.4f}          {1 / p:.4f}")
print(f"Tong ky vong = {tong:.4f}  (= n * (1 + 1/2 + ... + 1/n))")
def so_lan_du():
    thay = set()
    dem = 0
    while len(thay) &lt; n:
        thay.add(random.randint(1, n))
        dem += 1
    return dem
N = 100000
print(f"Mo phong {N} lan: trung binh = {sum(so_lan_du() for _ in range(N)) / N:.4f}")
# A tung trước, B sau, ai ra mặt 6 trước thì thắng / A rolls first, B second, first to roll a 6 wins
p = 1 / 6
q = 1 - p
pa = p / (1 - q * q)
print(f"P(A thang) = p / (1 - q^2) = {pa:.4f}  (= 6/11 = {6 / 11:.4f});  P(B thang) = {1 - pa:.4f}")
thang_a = 0
for _ in range(N):
    luot = 0
    while True:
        luot += 1
        if random.random() &lt; p:
            break
    if luot % 2 == 1:
        thang_a += 1
print(f"Mo phong P(A thang) = {thang_a / N:.4f}")</code></pre>
<div class="out">k = so mat da co   p moi = (n-k)/n   ky vong cho mat moi = 1/p
0                  1.0000          1.0000
1                  0.8333          1.2000
2                  0.6667          1.5000
3                  0.5000          2.0000
4                  0.3333          3.0000
5                  0.1667          6.0000
Tong ky vong = 14.7000  (= n * (1 + 1/2 + ... + 1/n))
Mo phong 100000 lan: trung binh = 14.6955
P(A thang) = p / (1 - q^2) = 0.5455  (= 6/11 = 0.5455);  P(B thang) = 0.4545
Mo phong P(A thang) = 0.5458</div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Một bước kiểm tra tự động trong pipeline CI của đồ án đạt với xác suất 0.6 mỗi lần chạy (số giả định), độc lập. X là số lần chạy cho tới lần đạt đầu tiên. Trên giấy, tính P(X = 3), P(X ≤ 3), E(X), V(X).</li>
<li>Viết mỗi đáp số bằng cả hai cách (công thức trực tiếp và phần bù) khi có thể, và ghi rõ x − 1 ở số mũ.</li>
<li>Viết chương trình 5 dòng in bốn số, rồi so với tính tay.</li>
<li>Tự đặt một tình huống trong đồ án của bạn mà X là hình học, và một tình huống phá giả định (p thay đổi theo lần thử); giải thích vì sao.</li>
</ol>
<p><strong>Đạt khi:</strong> chương trình in <code>P(X = 3) = 0.0960</code>, <code>P(X &lt;= 3) = 0.9360</code>, <code>E(X) = 1.6667</code>, <code>V(X) = 1.1111</code>, khớp tính tay: 0.4² · 0.6 = 0.096; 1 − 0.4³ = 0.936; 1/0.6; 0.4/0.36.</p></div>
<pre><code class="language-python"># Thực hành: bước kiểm tra tự động của pipeline đạt với p = 0.6 mỗi lần chạy (số giả định) / pipeline check passes with p = 0.6
p = 0.6
q = 1 - p
print(f"P(X = 3)  = {q ** 2 * p:.4f}")
print(f"P(X &lt;= 3) = {1 - q ** 3:.4f}")
print(f"E(X) = {1 / p:.4f}")
print(f"V(X) = {q / p ** 2:.4f}")</code></pre>
<div class="out">P(X = 3)  = 0.0960
P(X &lt;= 3) = 0.9360
E(X) = 1.6667
V(X) = 1.1111</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Geometric distribution (phân phối hình học)</span><span class="v">số lần thử tới thành công đầu tiên: f(x) = (1 − p)<sup>x−1</sup>p, μ = 1/p, σ² = (1 − p)/p².</span></div>
<div class="kv"><span class="k">Negative binomial distribution (phân phối nhị thức âm)</span><span class="v">số lần thử tới thành công thứ r: f(x) = C(x − 1, r − 1)(1 − p)<sup>x−r</sup>p<sup>r</sup>, μ = r/p.</span></div>
<div class="kv"><span class="k">Trial (lần thử)</span><span class="v">một lần thực hiện phép thử; "number of trials" đếm cả lần thành công cuối.</span></div>
<div class="kv"><span class="k">Lack of memory / memoryless (tính chất không nhớ)</span><span class="v">P(X &gt; s + t | X &gt; s) = P(X &gt; t): thất bại trước đó không làm lần sau dễ hơn.</span></div>
<div class="kv"><span class="k">Independent trials (các lần thử độc lập)</span><span class="v">kết quả lần này không đổi xác suất lần khác; p không đổi theo lịch sử.</span></div>
<div class="kv"><span class="k">At least / more than (ít nhất / nhiều hơn)</span><span class="v">≥ k / &gt; k. "More than x trials" ⇒ P(X &gt; x) = (1 − p)<sup>x</sup>.</span></div>
<div class="kv"><span class="k">Number of failures (số lần thất bại)</span><span class="v">định nghĩa khác của một số sách: Y = X − r. Môn này dùng số lần thử.</span></div>
<div class="kv"><span class="k">Gambler's fallacy (ngụy biện người đánh bạc)</span><span class="v">tin rằng chuỗi thất bại làm thành công "sắp tới"; sai với các lần thử độc lập.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Hình học: số lần thử tới thành công đầu, f(x) = (1 − p)<sup>x−1</sup>p, x = 1, 2, …; P(X &gt; x) = (1 − p)<sup>x</sup>; μ = 1/p; σ² = (1 − p)/p².</li>
<li>Không nhớ: P(X &gt; s + t | X &gt; s) = P(X &gt; t) — quá khứ thất bại không làm lần sau dễ hơn; "trung bình 1/p lần" không có nghĩa chắc chắn xong trong 1/p lần.</li>
<li>Nhị thức âm: số lần thử tới thành công thứ r, f(x) = C(x − 1, r − 1)(1 − p)<sup>x−r</sup>p<sup>r</sup>, x ≥ r; μ = r/p; σ² = r(1 − p)/p²; r = 1 trở về hình học; X = tổng r biến hình học.</li>
<li>Cố định n, đếm thành công ⇒ nhị thức; cố định số thành công, đếm lần thử ⇒ hình học/nhị thức âm; bốc không hoàn lại ⇒ siêu bội (bài 3.7).</li>
<li>Bẫy định nghĩa: môn này (Montgomery) đếm lần THỬ; sách khác đếm lần thất bại (Y = X − r, trung bình thấp hơn r, phương sai y hệt). Luôn đọc X đếm cái gì.</li>
<li>Tự kiểm: x = 1 phải ra f(1) = p; xác suất ∈ [0, 1]; μ ≥ r; nhị thức âm (r ≥ 2) phải có hệ số C(x − 1, r − 1); đọc kỹ "&gt;" hay "≥".</li>
</ul>
<p>📌 Đọc thêm và luyện đề:</p>
<a class="link-card" href="/exam?course=MAS291" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAS291</span><span class="lc-sub">Luyện đề PT/FE thật: các câu "number of trials until the first success" và tính chất không nhớ.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Geometric_distribution" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Geometric distribution (Wikipedia)</span><span class="lc-sub">Hai cách định nghĩa (đếm lần thử / lần thất bại) và tính chất không nhớ, để đối chiếu với bài này.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Negative_binomial_distribution" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Negative binomial distribution (Wikipedia)</span><span class="lc-sub">Công thức, các cách tham số hoá khác nhau và liên hệ với phân phối hình học.</span></span>
</a>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-7-sieu-boi">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Bài 3.7 — Phân phối siêu bội</span><span class="lc-sub">Bài tiếp theo: bốc không hoàn lại, khi p đổi sau mỗi lần thử.</span></span>
</a>
<a class="link-card" href="/courses/math-for-ml/learn?lessonSlug=math-ml-8-5-phan-phoi">
  <span class="lc-ico">🧮</span>
  <span class="lc-body"><span class="lc-title">Math for ML — 8.5 Các phân phối ML dùng</span><span class="lc-sub">Muốn học sâu: Bernoulli, nhị thức và các phân phối rời rạc từ góc nhìn học máy.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.7 — The hypergeometric distribution: sampling without replacement|||3.7 — Phân phối siêu bội: lấy mẫu không hoàn lại",
      slug: "mas291-d3-7-sieu-boi",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Siêu bội N, K, n: công thức đếm cách chọn, trung bình và phương sai với hệ số hiệu chỉnh (N − n)/(N − 1), khi nào xấp xỉ nhị thức, ví dụ lô hàng và xổ số, kiểm bằng Python.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 3 · Lesson 3.7 · Montgomery section 3.8 (Hypergeometric Distribution) — FLM Chapter 3 (sessions 9–16)</span>
<h2>Hypergeometric: when you draw without replacement every draw changes the lot — so we count selections instead of multiplying probabilities</h2>
<p class="lead">In lesson 3.5 every trial was a fresh game with the same probability p, which gave the binomial. But when you sample <strong>without replacement</strong> from a finite lot (inspect 5 products from a lot of 20, grade 4 of 12 submissions, pick 6 numbers out of 45), whatever you took out does not go back: the probability of the next draw <em>depends</em> on the previous ones. After this lesson you can write f(x) = C(K, x)·C(N − K, n − x) / C(N, n) by <strong>counting</strong> instead of memorising, compute μ = np and σ² = np(1 − p)(N − n)/(N − 1), understand why the factor (N − n)/(N − 1) is there, and know when you may "approximate by the binomial".</p>
<div class="callout ok"><strong>This part matches:</strong> Montgomery &amp; Runger section <strong>3.8</strong> (Hypergeometric Distribution) — in the FLM syllabus <strong>Chapter 3, sessions 9–16</strong>, CLO3. Section numbers can shift by one between printings, so go by the <em>title</em>. Needed first: PMF/CDF (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-3-pmf-cdf">lesson 3.3</a>), mean and variance (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-4-ky-vong-phuong-sai">lesson 3.4</a>), the binomial and C(n, k) (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-5-deu-nhi-thuc">lesson 3.5</a>), independent events (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-6-doc-lap">lesson 2.6</a>). <strong>Not taught here:</strong> waiting for a success (geometric / negative binomial — <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-6-hinh-hoc-nhi-thuc-am">lesson 3.6</a>), counting events over time (Poisson — <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-8-poisson">lesson 3.8</a>). <strong>The exam follows Montgomery:</strong> the symbols N, K, n, x below.</div>

<h3>0. Read the symbols before the lesson</h3>
<div class="kv-grid">
<div class="kv"><span class="k">N</span><span class="v">the total number of items in the whole lot (the finite population). Example: a lot of N = 20 phones.</span></div>
<div class="kv"><span class="k">K</span><span class="v">the number of items in the lot that belong to the group you care about (for example defective phones). The other N − K items belong to the other group.</span></div>
<div class="kv"><span class="k">n</span><span class="v">the sample size: how many items you draw, <em>without replacement</em>. We need n ≤ N.</span></div>
<div class="kv"><span class="k">X, x</span><span class="v">X is the random variable "number of group-K items in the sample"; x is one specific value of X (x = 0, 1, 2, …).</span></div>
<div class="kv"><span class="k">p = K / N</span><span class="v">read "p equals K over N": the proportion of group K in the <em>lot</em>. It is a proportion of the lot, not a constant per-draw probability.</span></div>
<div class="kv"><span class="k">C(a, b)</span><span class="v">read "a choose b" = a! / (b!(a − b)!) = the number of ways to pick b items from a items, order ignored. Python: <code>math.comb(a, b)</code>. By convention C(a, b) = 0 when b &gt; a.</span></div>
<div class="kv"><span class="k">f(x)</span><span class="v">the probability mass function (PMF) = P(X = x), as in lesson 3.3.</span></div>
<div class="kv"><span class="k">(N − n) / (N − 1)</span><span class="v">the finite population correction factor: a number between 0 and 1 that "shrinks" the variance when the sample is a large part of the lot.</span></div>
</div>
<p><strong>English keywords in the question that signal this lesson:</strong> "<em>without replacement</em>", "<em>a batch / lot of N … contains K …</em>", "<em>a sample of n is selected at random</em>", "<em>nonconforming / defective</em>", "<em>at least one</em>", "<em>exactly</em>". "Without replacement" plus a small lot should immediately suggest the hypergeometric distribution.</p>

<h3>1. Why the binomial no longer works: without replacement the probability changes with every draw</h3>
<p>Take a small lot: <strong>N = 10 products, K = 3 defective</strong>, draw n = 4. First draw: P(defective) = 3/10. But if the first draw was defective, the lot now has 2 defectives among 9 products, so the second draw has P(defective) = 2/9 ≈ 0.2222; if the first was good, the second is 3/9 ≈ 0.3333. The draws are <strong>not independent</strong>, so the binomial condition "p does not change" is broken. This comparison must be memorised:</p>
<table>
<thead><tr><th></th><th>With replacement</th><th>Without replacement</th></tr></thead>
<tbody>
<tr><td>After a draw…</td><td>the item goes back into the lot</td><td>the item stays out</td></tr>
<tr><td>Probability each draw</td><td>always K/N</td><td>changes with what was drawn</td></tr>
<tr><td>The draws</td><td>independent</td><td>dependent</td></tr>
<tr><td>Distribution of X</td><td>binomial (lesson 3.5)</td><td><strong>hypergeometric</strong> (this lesson)</td></tr>
<tr><td>Variance</td><td>np(1 − p)</td><td>np(1 − p)(N − n)/(N − 1) — smaller</td></tr>
</tbody>
</table>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Lot</span><span class="lz-t">10 products, 3 defective</span><span class="lz-d">draw 1: P(defective) = 3/10.</span></div>
<div class="lz-step"><span class="lz-k">If draw 1 defective</span><span class="lz-t">9 products left, 2 defective</span><span class="lz-d">draw 2: P(defective) = 2/9 ≈ 0.2222.</span></div>
<div class="lz-step"><span class="lz-k">If draw 1 good</span><span class="lz-t">9 products left, 3 defective</span><span class="lz-d">draw 2: P(defective) = 3/9 ≈ 0.3333.</span></div>
<div class="lz-step"><span class="lz-k">Consequence</span><span class="lz-t">p changes with history</span><span class="lz-d">no longer a sequence of independent Bernoulli trials ⇒ do not use the binomial.</span></div>
</div>
<p><strong>Everyday picture.</strong> The SWP391 lecturer draws 4 of 12 teams to demo in front of the class: a team already drawn is not drawn again, and each draw makes the "not yet drawn" pool smaller. In a dorm, 12 roommates draw lots for 4 people to fetch lunch: also drawing without replacement.</p>
<p>The program below <strong>enumerates every possible selection</strong> of 4 products out of 10 (C(10, 4) = 210 samples), counts how many defectives each sample has, and compares with the formula you are about to learn. It also lists all 5040 ordered draw sequences to check two things: every draw is defective with probability K/N, yet two draws are <em>not</em> independent. (Labels are printed without accents: <code>sieu boi</code> = hypergeometric, <code>nhi thuc</code> = binomial, <code>hoan lai</code> = with replacement, <code>loi</code> = defective.)</p>
<pre><code class="language-python"># Liet ke vet can: lo N = 10 san pham, K = 3 san pham loi, lay n = 4 khong hoan lai
from itertools import combinations, permutations
from math import comb
N, K, n = 10, 3, 4
loi = {0, 1, 2}  # san pham so 0, 1, 2 la san pham loi
dem = {}
tong = 0
for mau in combinations(range(N), n):
    x = len(loi &amp; set(mau))
    dem[x] = dem.get(x, 0) + 1
    tong += 1
print(f"So mau co the = C({N},{n}) = {comb(N, n)} ; liet ke duoc {tong}")
print("x  so mau   dem/tong   C(K,x)*C(N-K,n-x)/C(N,n)")
for x in sorted(dem):
    cong_thuc = comb(K, x) * comb(N - K, n - x) / comb(N, n)
    print(f"{x}  {dem[x]:&lt;7} {dem[x] / tong:&lt;10.4f} {cong_thuc:.4f}")
print(f"Tong xac suat = {sum(dem.values()) / tong:.4f}")
# Liet ke cac lan boc CO THU TU (10*9*8*7 = 5040 day) de xem tung lan boc
day = list(permutations(range(N), n))
print(f"So day boc co thu tu = {len(day)}")
for lan in range(n):
    so_loi = sum(1 for d in day if d[lan] in loi)
    print(f"P(lan boc thu {lan + 1} la san pham loi) = {so_loi / len(day):.4f}   K/N = {K / N:.4f}")
p1 = sum(1 for d in day if d[0] in loi and d[1] in loi) / len(day)
print(f"P(lan 1 loi VA lan 2 loi) = {p1:.4f}   (K/N)*((K-1)/(N-1)) = {K / N * (K - 1) / (N - 1):.4f}   (K/N)^2 = {(K / N) ** 2:.4f}")
# Cach thu hai: nhan xac suat tung lan boc cho mot day cu the L L T T, roi nhan so cach xep vi tri
p_day = (3 / 10) * (2 / 9) * (7 / 8) * (6 / 7)
print(f"P(day L L T T) = 3/10 * 2/9 * 7/8 * 6/7 = 252/5040 = {p_day:.4f}")
print(f"So cach xep 2 san pham loi vao 4 vi tri = C(4,2) = {comb(4, 2)} ; P(X = 2) = {comb(4, 2) * p_day:.4f}")</code></pre>
<div class="out">So mau co the = C(10,4) = 210 ; liet ke duoc 210
x  so mau   dem/tong   C(K,x)*C(N-K,n-x)/C(N,n)
0  35      0.1667     0.1667
1  105     0.5000     0.5000
2  63      0.3000     0.3000
3  7       0.0333     0.0333
Tong xac suat = 1.0000
So day boc co thu tu = 5040
P(lan boc thu 1 la san pham loi) = 0.3000   K/N = 0.3000
P(lan boc thu 2 la san pham loi) = 0.3000   K/N = 0.3000
P(lan boc thu 3 la san pham loi) = 0.3000   K/N = 0.3000
P(lan boc thu 4 la san pham loi) = 0.3000   K/N = 0.3000
P(lan 1 loi VA lan 2 loi) = 0.0667   (K/N)*((K-1)/(N-1)) = 0.0667   (K/N)^2 = 0.0900
P(day L L T T) = 3/10 * 2/9 * 7/8 * 6/7 = 252/5040 = 0.0500
So cach xep 2 san pham loi vao 4 vi tri = C(4,2) = 6 ; P(X = 2) = 0.3000</div>
<p><strong>Reading the output.</strong> (1) Exhaustive count: 35 samples have 0 defectives, 105 have 1, 63 have 2, 7 have 3; total 210. Dividing by 210 gives exactly the formula column (0.1667, 0.5000, 0.3000, 0.0333). (2) Every draw — even the 4th — is defective with probability 0.3000 = K/N: before you know the other draws, all positions are "equal". That is the key to the mean formula in section 3. (3) But P(draw 1 defective AND draw 2 defective) = 0.0667 = (3/10)(2/9), smaller than the 0.0900 = (3/10)² that the binomial "believes" — evidence that the draws are dependent. (4) A second way: multiply the probabilities draw by draw for one specific sequence (defective, defective, good, good) to get 0.0500, then multiply by C(4, 2) = 6 ways to place 2 defectives among 4 positions, and you get 0.3000 again.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — using the binomial for a small lot drawn without replacement.</strong> If the question says "without replacement" and the lot has only a few dozen items but you still use C(n, x)p<sup>x</sup>(1 − p)<sup>n−x</sup> with p = K/N, the answer is off. Example N = 10, K = 3, n = 4, x = 2: the binomial gives C(4, 2)(0.3)²(0.7)² = 0.2646 but the correct answer is 0.3000. Rule: read "without replacement" and the lot size first, then choose the formula.</p></div>

<h3>2. The hypergeometric formula: count the favourable selections (numerator) over all selections (denominator)</h3>
<p><strong>Build the formula by counting.</strong> Choosing n items at random from N items: there are C(N, n) samples, and <em>every sample is equally likely</em>. A sample with "exactly x items of group K" is built in two independent steps: <strong>choose x items from the K items of group K</strong> (C(K, x) ways) AND <strong>choose the remaining n − x items from the N − K items of the other group</strong> (C(N − K, n − x) ways). The counting multiplication rule (ways of step 1 times ways of step 2) gives C(K, x)·C(N − K, n − x) favourable samples. Probability = favourable samples / all samples:</p>
<div class="formula"><span class="lbl">Hypergeometric distribution (Montgomery 3.8)</span>f(x) = P(X = x) = C(K, x) · C(N − K, n − x) / C(N, n)<br>x = max{0, n + K − N}, …, min{K, n}</div>
<ul>
<li><strong>N</strong>: lot size; <strong>K</strong>: number of items in the group being counted; <strong>n</strong>: sample size (drawn without replacement); <strong>x</strong>: number of group-K items in the sample.</li>
<li><strong>C(K, x)</strong>: choose x of the K group-K items. <strong>C(N − K, n − x)</strong>: choose n − x of the N − K items of the other group. <strong>C(N, n)</strong>: every way to choose n of N.</li>
<li><strong>When it applies:</strong> (1) a finite lot with exactly two groups; (2) n items chosen <em>at random, without replacement</em>; (3) every sample equally likely. If the draw is <em>with replacement</em>, do NOT use this formula.</li>
<li><strong>Range of X:</strong> x cannot exceed K (not enough group-K items) nor n; also n − x cannot exceed N − K, i.e. x ≥ n − (N − K) = n + K − N. So x runs from max{0, n + K − N} to min{K, n}. In any program, <code>math.comb</code> returns 0 when these are violated, so f(x) = 0 automatically.</li>
</ul>
<p><strong>Self-check: "top sum, bottom sum".</strong> In C(K, x)·C(N − K, n − x) / C(N, n) the numbers <em>on top</em> add up: K + (N − K) = N (the top number of the denominator), and the numbers <em>on the bottom</em> add up: x + (n − x) = n (the bottom number of the denominator). A wrongly written formula fails this immediately.</p>
<p><strong>Turn the question into 4 numbers before touching the calculator:</strong></p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Underline N</span><span class="lz-d">"A batch of 20 …" ⇒ N = 20: the whole lot.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Underline K</span><span class="lz-d">"… contains 6 defective" ⇒ K = 6. Make the group X counts the group K.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Underline n</span><span class="lz-d">"a sample of 5 is selected without replacement" ⇒ n = 5.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Turn the question into x</span><span class="lz-d">"exactly 2" ⇒ x = 2; "at least 1" ⇒ P(X ≥ 1) = 1 − f(0); "at most 1" ⇒ f(0) + f(1).</span></div>
</div>
<p><strong>What if…?</strong> If K increases (more defectives) the distribution shifts right: more defectives in the sample. If n increases the sample "sees" more of the lot: X spreads over more values. If K = 0 then X = 0 for sure; if n = N the sample is the whole lot and X = K for sure. If you swap the roles of the groups (count GOOD items instead of DEFECTIVE) just replace K by N − K and x by n − x: the formula keeps its shape.</p>
<p>Use the result of program 01 right away: N = 10, K = 3, n = 4, x = 2 ⇒ C(3, 2)·C(7, 2) = 3·21 = 63 favourable samples out of C(10, 4) = 210, and 63/210 = 0.3000: <em>exactly the number 63 that the exhaustive program found</em>.</p>

<h3>3. Mean and variance: μ = np, and σ² is smaller than the binomial thanks to the factor (N − n)/(N − 1)</h3>
<div class="formula"><span class="lbl">Hypergeometric mean and variance (Montgomery 3.8)</span>p = K / N<br>μ = E(X) = n · p<br>σ² = V(X) = n · p · (1 − p) · (N − n) / (N − 1)</div>
<ul>
<li><strong>p = K/N</strong>: the proportion of group K in the lot. <strong>μ = np</strong>: the average number of group-K items in the sample (same formula as the binomial).</li>
<li><strong>np(1 − p)</strong>: the binomial variance. <strong>(N − n)/(N − 1)</strong>: the finite population correction factor, between 0 and 1, which reflects that drawing without replacement is "less random" than drawing with replacement.</li>
<li><strong>Standard deviation</strong> σ = √σ²: remember the square root at the end if the question asks for σ.</li>
</ul>
<p><strong>Why μ = np?</strong> Program 01 shows every draw is defective with probability K/N = 0.3. Write X = (draw 1 defective?) + (draw 2 defective?) + … + (draw n defective?), each term being 1 if defective and 0 otherwise, each with expectation K/N. The expectation of a sum is the sum of the expectations — <em>no independence needed</em> — so E(X) = n·K/N = np. For the lot of 10 with K = 3, n = 4: μ = 4·0.3 = 1.2, exactly the mean of the 210 samples.</p>
<p><strong>Why is the variance smaller?</strong> If the draws were independent, the variance of the sum would be n·p(1 − p). But drawing without replacement creates <em>negative correlation</em>: if draw 1 already removed a defective item, the lot has fewer defectives, so the next draw is less likely to be defective (2/9 instead of 3/10). The terms "compensate" each other, so the total fluctuates less. The exact figure: the covariance between any two draws is −p(1 − p)/(N − 1), and V(X) = np(1 − p) + n(n − 1)·[−p(1 − p)/(N − 1)] = np(1 − p)·(N − n)/(N − 1). Program 14 checks this by exhaustive counting:</p>
<pre><code class="language-python"># Vi sao phuong sai co he so (N - n)/(N - 1)? Kiem bang liet ke: N = 10, K = 3, n = 4
from itertools import combinations
from math import comb
N, K, n = 10, 3, 4
p = K / N
mau_tat_ca = list(combinations(range(N), n))
loi = {0, 1, 2}
xs = [len(loi &amp; set(m)) for m in mau_tat_ca]
mean = sum(xs) / len(xs)
var = sum((x - mean) ** 2 for x in xs) / len(xs)
print(f"Liet ke {len(xs)} mau: E(X) = {mean:.4f}  V(X) = {var:.4f}")
print(f"Cong thuc: n*p = {n * p:.4f}  n*p*(1-p)*(N-n)/(N-1) = {n * p * (1 - p) * (N - n) / (N - 1):.4f}")
# Hiep phuong sai giua hai lan boc
cov = -p * (1 - p) / (N - 1)
print(f"Hiep phuong sai hai lan boc = -p(1-p)/(N-1) = {cov:.4f}")
print(f"V(X) = n*p*(1-p) + n*(n-1)*cov = {n * p * (1 - p):.4f} + {n * (n - 1) * cov:.4f} = {n * p * (1 - p) + n * (n - 1) * cov:.4f}")</code></pre>
<div class="out">Liet ke 210 mau: E(X) = 1.2000  V(X) = 0.5600
Cong thuc: n*p = 1.2000  n*p*(1-p)*(N-n)/(N-1) = 0.5600
Hiep phuong sai hai lan boc = -p(1-p)/(N-1) = -0.0233
V(X) = n*p*(1-p) + n*(n-1)*cov = 0.8400 + -0.2800 = 0.5600</div>
<p>All three ways (enumeration, formula, covariance) give V(X) = 0.5600. The table below (program 07) shows how the correction factor changes as n grows in a lot of N = 100:</p>
<pre><code class="language-python"># He so hieu chinh tong the huu han (N - n)/(N - 1)
print("N=100: n   (N-n)/(N-1)   sigma^2 = n*p*(1-p)*he so   (p = 0.3)")
N = 100
p = 0.3
for n in [1, 5, 10, 20, 50, 90, 100]:
    fpc = (N - n) / (N - 1)
    print(f"        {n:&lt;4} {fpc:&lt;13.4f} {n * p * (1 - p) * fpc:.4f}")
print("n = 1: bernoulli, sigma^2 = p(1-p) =", round(p * (1 - p), 4))
print("n = N: lay het lo, X = K chac chan, sigma^2 = 0")</code></pre>
<div class="out">N=100: n   (N-n)/(N-1)   sigma^2 = n*p*(1-p)*he so   (p = 0.3)
        1    1.0000        0.2100
        5    0.9596        1.0076
        10   0.9091        1.9091
        20   0.8081        3.3939
        50   0.5051        5.3030
        90   0.1010        1.9091
        100  0.0000        0.0000
n = 1: bernoulli, sigma^2 = p(1-p) = 0.21
n = N: lay het lo, X = K chac chan, sigma^2 = 0</div>
<p><strong>What if…?</strong> (1) n = 1: factor = 1, variance = p(1 − p): a single draw is Bernoulli. (2) n small relative to N (n = 5): factor 0.9596 ≈ 1, almost no difference from the binomial. (3) n = N: factor = 0, σ² = 0 — if you draw the entire lot then X = K for sure, nothing is random. (4) Symmetry: n = 10 and n = 90 give the same 1.9091, because drawing 90 items is the same as choosing the 10 you "leave behind".</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — writing the correction factor wrongly.</strong> The factor is <strong>(N − n)/(N − 1)</strong>, not (N − n)/N and not N/(N − n). Quick check: n = 1 must give factor 1 (correct: (N − 1)/(N − 1) = 1) and n = N must give 0. With (N − n)/N, n = 1 gives (N − 1)/N ≠ 1, which is wrong. For N = 60, K = 15, n = 8 the correct variance is 1.3220, while (N − n)/N gives 1.3000 — a typical distractor among multiple-choice options.</p></div>

<h3>4. When may we approximate by the binomial: when the sample is small relative to the lot (n/N small)</h3>
<p>If the lot is huge compared with the sample, removing a few items hardly changes the remaining proportion: from 1 000 000 products, taking out 10 leaves the defect rate almost untouched. Then the next draw is almost independent of the previous one and the hypergeometric ≈ binomial with <strong>n trials, p = K/N</strong>. The table keeps p = 0.2, n = 10 and lets N grow (last column: the largest difference between the two PMFs over all x):</p>
<pre><code class="language-python"># Khi nao sieu boi xap xi nhi thuc? Co dinh p = 0.2, n = 10, doi N
from math import comb
def sb(x, N, K, n):
    return comb(K, x) * comb(N - K, n - x) / comb(N, n)
def nt(x, n, p):
    return comb(n, x) * p ** x * (1 - p) ** (n - x)
n, p = 10, 0.2
print("N      n/N     P(X=2) sieu boi   P(X=2) nhi thuc   V sieu boi   V nhi thuc   sai lech toi da")
for N in [15, 20, 30, 50, 100, 500, 5000]:
    K = round(N * p)
    gioi_han = range(0, n + 1)
    sai = max(abs(sb(x, N, K, n) - nt(x, n, p)) for x in gioi_han)
    v_sb = n * p * (1 - p) * (N - n) / (N - 1)
    v_nt = n * p * (1 - p)
    print(f"{N:&lt;6} {n / N:&lt;7.3f} {sb(2, N, K, n):&lt;17.4f} {nt(2, n, p):&lt;17.4f} {v_sb:&lt;12.4f} {v_nt:&lt;12.4f} {sai:.4f}")</code></pre>
<div class="out">N      n/N     P(X=2) sieu boi   P(X=2) nhi thuc   V sieu boi   V nhi thuc   sai lech toi da
15     0.667   0.4945            0.3020            0.5714       1.6000       0.1925
20     0.500   0.4180            0.3020            0.8421       1.6000       0.1160
30     0.333   0.3672            0.3020            1.1034       1.6000       0.0652
50     0.200   0.3369            0.3020            1.3061       1.6000       0.0349
100    0.100   0.3182            0.3020            1.4545       1.6000       0.0162
500    0.020   0.3051            0.3020            1.5711       1.6000       0.0031
5000   0.002   0.3023            0.3020            1.5971       1.6000       0.0003</div>
<p><strong>Reading the table.</strong> N = 15 (n/N ≈ 0.667): difference 0.19, the binomial is "badly wrong", true variance 0.5714 versus 1.6000. N = 100 (n/N = 0.1): P(X = 2) is 0.3182 versus 0.3020, a small but visible gap. N = 500 (n/N = 0.02): 0.3051 versus 0.3020, correction factor 0.9820, a good approximation. N = 5000: practically identical.</p>
<p><strong>Practical convention:</strong> many books accept the approximation when n/N ≤ 0.05 (some use 0.1). In an exam, compute the exact hypergeometric if your calculator can handle C(N, n); use the binomial only when the question <em>explicitly</em> says "approximate"/"use the binomial approximation" or gives p and n but no N.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Question 1</span><span class="lz-t">Fixed number of trials n, counting successes?</span><span class="lz-d">If not (waiting for a success) ⇒ geometric / negative binomial (lesson 3.6).</span></div>
<div class="lz-step"><span class="lz-k">Question 2</span><span class="lz-t">Draws with replacement, or an infinite / very large lot?</span><span class="lz-d">Yes ⇒ binomial, p constant (lesson 3.5).</span></div>
<div class="lz-step"><span class="lz-k">Question 3</span><span class="lz-t">Draws without replacement from a finite lot of N with K items in the group being counted?</span><span class="lz-d">Yes ⇒ <strong>hypergeometric</strong> (this lesson).</span></div>
<div class="lz-step"><span class="lz-k">Question 4</span><span class="lz-t">Is n/N small and is the approximation allowed?</span><span class="lz-d">Yes ⇒ binomial (n, p = K/N) gives an approximate answer; otherwise keep the hypergeometric.</span></div>
</div>
<p><strong>Watch it happen in a simulation</strong> (program 08 in the 🐍 section below): draw 100 000 times from a lot of 20 phones with 6 defective, n = 5, once with replacement and once without, and compare with both formulas.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — approximating by the binomial when the lot is too small.</strong> A lot of 15 and a sample of 10 with the binomial is badly wrong (table above: a gap up to 0.19). Rule: compute n/N first; if it is not small (more than 0.1) use the exact hypergeometric. Conversely, if the question does not give N (only p and n) there is no hypergeometric to compute, so use the binomial.</p></div>

<h3>✍ Worked examples by hand</h3>
<p><strong>Example 1 (easy).</strong> Among 12 submissions, 5 have errors. The lecturer grades 4 submissions at random (each at most once). What is the probability that <strong>exactly 2</strong> of the 4 graded submissions have errors?</p>
<ul>
<li><strong>Recognise:</strong> "grades 4 at random", each once ⇒ without replacement; a finite lot with two groups ⇒ hypergeometric. "exactly 2" ⇒ x = 2.</li>
<li><strong>Underline:</strong> N = 12, K = 5, n = 4, x = 2.</li>
<li>f(2) = C(5, 2)·C(7, 2) / C(12, 4).</li>
<li>C(5, 2) = 10; C(7, 2) = 21; C(12, 4) = 12·11·10·9 / (4·3·2·1) = 11880/24 = 495.</li>
<li>f(2) = 10·21/495 = 210/495 = 14/33 ≈ <strong>0.4242</strong>.</li>
<li><strong>Conclusion:</strong> about a 42.42% chance that the graded sample has exactly 2 faulty submissions, which is also the most likely outcome.</li>
</ul>
<pre><code class="language-python"># Vi du 1: 12 bai nop, 5 bai co loi; giang vien cham ngau nhien 4 bai (khong hoan lai)
from math import comb
N, K, n = 12, 5, 4
def f(x):
    return comb(K, x) * comb(N - K, n - x) / comb(N, n)
print(f"C({N},{n}) = {comb(N, n)}")
print(f"C({K},2) = {comb(K, 2)}  C({N - K},{n - 2}) = {comb(N - K, n - 2)}")
print(f"P(X = 2) = {comb(K, 2) * comb(N - K, n - 2)}/{comb(N, n)} = {f(2):.4f}")
print("Ca bang phan phoi:")
for x in range(0, min(K, n) + 1):
    print(f"  P(X = {x}) = {f(x):.4f}")
print(f"Tong = {sum(f(x) for x in range(0, 5)):.4f}")</code></pre>
<div class="out">C(12,4) = 495
C(5,2) = 10  C(7,2) = 21
P(X = 2) = 210/495 = 0.4242
Ca bang phan phoi:
  P(X = 0) = 0.0707
  P(X = 1) = 0.3535
  P(X = 2) = 0.4242
  P(X = 3) = 0.1414
  P(X = 4) = 0.0101
Tong = 1.0000</div>
<p><strong>Example 2 (a lot, "at least").</strong> A lot of 20 phones contains 6 defective ones. 5 phones are inspected at random (without replacement). Find the probability of (a) at least 1 defective phone; (b) at most 1 defective phone.</p>
<ul>
<li><strong>Recognise:</strong> "at least one" ⇒ use the complement P(X ≥ 1) = 1 − f(0). "at most one" ⇒ f(0) + f(1). N = 20, K = 6, n = 5.</li>
<li>C(20, 5) = 15504. f(0) = C(6, 0)·C(14, 5) / 15504 = 2002/15504 ≈ 0.1291.</li>
<li>f(1) = C(6, 1)·C(14, 4) / 15504 = 6·1001/15504 = 6006/15504 ≈ 0.3874.</li>
<li>(a) P(X ≥ 1) = 1 − 0.1291 = <strong>0.8709</strong>.</li>
<li>(b) P(X ≤ 1) = 0.1291 + 0.3874 = <strong>0.5165</strong>.</li>
<li><strong>Conclusion:</strong> inspecting just 5 phones already gives nearly 87% chance of seeing at least one defective phone; but "at most 1 defective" also has probability above 50%, so this lot is not guaranteed to be caught red-handed.</li>
</ul>
<pre><code class="language-python"># Vi du 2: lo 20 dien thoai, 6 chiec loi; kiem tra ngau nhien 5 chiec
from math import comb
N, K, n = 20, 6, 5
def f(x):
    return comb(K, x) * comb(N - K, n - x) / comb(N, n)
tong = comb(N, n)
print(f"C(20,5) = {tong}")
print(f"P(X = 0) = C(14,5)/C(20,5) = {comb(14, 5)}/{tong} = {f(0):.4f}")
print(f"P(X = 1) = C(6,1)*C(14,4)/C(20,5) = {comb(6, 1) * comb(14, 4)}/{tong} = {f(1):.4f}")
print(f"P(X &gt;= 1) = 1 - P(X = 0) = {1 - f(0):.4f}")
print(f"P(X &lt;= 1) = P(0) + P(1) = {f(0) + f(1):.4f}")
print(f"P(X &gt;= 2) = 1 - P(X &lt;= 1) = {1 - f(0) - f(1):.4f}")
print(f"P(1 &lt;= X &lt;= 3) = {f(1) + f(2) + f(3):.4f}")</code></pre>
<div class="out">C(20,5) = 15504
P(X = 0) = C(14,5)/C(20,5) = 2002/15504 = 0.1291
P(X = 1) = C(6,1)*C(14,4)/C(20,5) = 6006/15504 = 0.3874
P(X &gt;= 1) = 1 - P(X = 0) = 0.8709
P(X &lt;= 1) = P(0) + P(1) = 0.5165
P(X &gt;= 2) = 1 - P(X &lt;= 1) = 0.4835
P(1 &lt;= X &lt;= 3) = 0.8569</div>
<p><strong>Example 3 (a lottery).</strong> A lottery of the kind "choose 6 numbers from 45" (an example to compute with; read the organiser's real rules yourself): the machine draws 6 winning numbers at random without replacement and you choose 6 numbers. Find the probability that exactly 3 of your numbers win, at least 3 win, and all 6 win.</p>
<ul>
<li><strong>Recognise:</strong> treat the 45 numbers as the lot N = 45, with K = 6 winning numbers; the "sample" is your 6 numbers, n = 6. Swapping the roles of machine and player gives the same distribution, so it does not matter how you think of it.</li>
<li>C(45, 6) = 8145060.</li>
<li>Exactly 3: f(3) = C(6, 3)·C(39, 3) / C(45, 6) = 20·9139/8145060 = 182780/8145060 ≈ <strong>0.0224</strong>.</li>
<li>At least 3: f(3) + f(4) + f(5) + f(6) ≈ 0.022441 + 0.001365 + 0.000029 + 0.0000001 ≈ <strong>0.0238</strong>.</li>
<li>All 6: f(6) = C(6, 6)·C(39, 0) / C(45, 6) = 1/8145060 ≈ 0.00000012.</li>
<li>Check the mean: μ = n·K/N = 6·6/45 = 0.8 matching numbers.</li>
<li><strong>Conclusion:</strong> matching 3 or more numbers is only about 2.38%, and matching all 6 is 1 in more than 8 million.</li>
</ul>
<pre><code class="language-python"># Vi du 3: xo so chon 6 so trong 45 so; ve cua ban chon 6 so; kho xo ra 6 so thang
from math import comb
N, K, n = 45, 6, 6   # N = 45 so; K = 6 so thang; n = 6 so ban chon
def f(x):
    return comb(K, x) * comb(N - K, n - x) / comb(N, n)
print(f"C(45,6) = {comb(N, n)}")
for x in range(0, 7):
    print(f"P(trung dung {x} so) = C(6,{x})*C(39,{6 - x})/C(45,6) = {comb(K, x) * comb(N - K, n - x)}/{comb(N, n)} = {f(x):.6f}")
print(f"P(trung it nhat 3 so) = {sum(f(x) for x in range(3, 7)):.6f}")
print(f"P(trung it nhat 1 so) = {1 - f(0):.4f}")
print(f"P(trung dung 6 so) = 1/{comb(N, n)}")
print(f"Ky vong so so trung = n*K/N = {n * K / N:.4f}")</code></pre>
<div class="out">C(45,6) = 8145060
P(trung dung 0 so) = C(6,0)*C(39,6)/C(45,6) = 3262623/8145060 = 0.400565
P(trung dung 1 so) = C(6,1)*C(39,5)/C(45,6) = 3454542/8145060 = 0.424127
P(trung dung 2 so) = C(6,2)*C(39,4)/C(45,6) = 1233765/8145060 = 0.151474
P(trung dung 3 so) = C(6,3)*C(39,3)/C(45,6) = 182780/8145060 = 0.022441
P(trung dung 4 so) = C(6,4)*C(39,2)/C(45,6) = 11115/8145060 = 0.001365
P(trung dung 5 so) = C(6,5)*C(39,1)/C(45,6) = 234/8145060 = 0.000029
P(trung dung 6 so) = C(6,6)*C(39,0)/C(45,6) = 1/8145060 = 0.000000
P(trung it nhat 3 so) = 0.023834
P(trung it nhat 1 so) = 0.5994
P(trung dung 6 so) = 1/8145060
Ky vong so so trung = n*K/N = 0.8000</div>
<p><strong>Example 4 (FE level: mean, variance and the binomial comparison).</strong> A lot of N = 200 parts has K = 30 defective parts. n = 12 parts are drawn at random without replacement; X is the number of defective parts in the sample. Find μ, σ², σ, then P(X = 2) and compare with the binomial approximation.</p>
<ul>
<li><strong>Recognise:</strong> "without replacement" ⇒ hypergeometric, N = 200, K = 30, n = 12; p = K/N = 30/200 = 0.15.</li>
<li>μ = np = 12·0.15 = <strong>1.8</strong>.</li>
<li>Correction factor: (N − n)/(N − 1) = 188/199 ≈ 0.9447.</li>
<li>σ² = 12·0.15·0.85·0.9447 = 1.53·0.9447 ≈ <strong>1.4454</strong>. (The binomial would give 1.53.)</li>
<li>σ = √1.4454 ≈ <strong>1.2023</strong>.</li>
<li>P(X = 2) = C(30, 2)·C(170, 10) / C(200, 12) = 435·4241922417794061 / 6107693672247476400 ≈ <strong>0.3021</strong> (big numbers: use a calculator or Python).</li>
<li>Binomial approximation: C(12, 2)(0.15)²(0.85)<sup>10</sup> ≈ 0.2924. The gap is about 0.0097 because n/N = 0.06.</li>
<li><strong>Conclusion:</strong> on average 1.8 defective parts per sample; P(X ≥ 2) = 0.5631 (binomial: 0.5565). With n/N = 0.06 the exam answer will use the hypergeometric when the question says "without replacement".</li>
</ul>
<pre><code class="language-python"># Vi du 4: lo N = 200 chi tiet, K = 30 loi, lay n = 12; so sanh sieu boi va nhi thuc
from math import comb, sqrt
N, K, n = 200, 30, 12
p = K / N
def sb(x):
    return comb(K, x) * comb(N - K, n - x) / comb(N, n)
def nt(x):
    return comb(n, x) * p ** x * (1 - p) ** (n - x)
mu = n * p
fpc = (N - n) / (N - 1)
var = n * p * (1 - p) * fpc
print(f"p = K/N = {p:.4f}")
print(f"C(30,2) = {comb(30, 2)}  C(170,10) = {comb(170, 10)}  C(200,12) = {comb(200, 12)}")
print(f"mu = n*p = {mu:.4f}")
print(f"he so hieu chinh (N-n)/(N-1) = {fpc:.4f}")
print(f"V(X) = n*p*(1-p)*(N-n)/(N-1) = {var:.4f}   sigma = {sqrt(var):.4f}")
print(f"n*p*(1-p) (nhi thuc) = {n * p * (1 - p):.4f}")
print(f"P(X = 2) sieu boi = {sb(2):.4f}   nhi thuc = {nt(2):.4f}")
print(f"P(X &gt;= 2) sieu boi = {1 - sb(0) - sb(1):.4f}   nhi thuc = {1 - nt(0) - nt(1):.4f}")
# Kiem lai trung binh va phuong sai tu dinh nghia
m = sum(x * sb(x) for x in range(0, n + 1))
v = sum((x - m) ** 2 * sb(x) for x in range(0, n + 1))
print(f"Tu dinh nghia: E(X) = {m:.4f}  V(X) = {v:.4f}")</code></pre>
<div class="out">p = K/N = 0.1500
C(30,2) = 435  C(170,10) = 4241922417794061  C(200,12) = 6107693672247476400
mu = n*p = 1.8000
he so hieu chinh (N-n)/(N-1) = 0.9447
V(X) = n*p*(1-p)*(N-n)/(N-1) = 1.4454   sigma = 1.2023
n*p*(1-p) (nhi thuc) = 1.5300
P(X = 2) sieu boi = 0.3021   nhi thuc = 0.2924
P(X &gt;= 2) sieu boi = 0.5631   nhi thuc = 0.5565
Tu dinh nghia: E(X) = 1.8000  V(X) = 1.4454</div>
<p>Rounding note: by hand we round the factor to 0.9447 and multiply 1.53·0.9447 = 1.4454. Python keeps more digits but prints the same 1.4454, so there is no discrepancy.</p>

<h3>🐍 Check it with Python</h3>
<p>The combined program below <em>shows</em> the concept: a lot of 20 phones with 6 defective, draw 5 phones 100 000 times with <code>random.sample</code> (without replacement) and <code>random.choices</code> (with replacement), then compare the frequencies with the hypergeometric and the binomial. <code>random.seed(291)</code> makes the results repeatable. Save it as <code>08-mo-phong.py</code> and run <code>python3 08-mo-phong.py</code> (Mac) or <code>py 08-mo-phong.py</code> (Windows).</p>
<pre><code class="language-python"># Mo phong Monte Carlo: boc co hoan lai (nhi thuc) va khong hoan lai (sieu boi), lo N = 20, K = 6, n = 5
import random
from math import comb
random.seed(291)
N, K, n = 20, 6, 5
lo = [1] * K + [0] * (N - K)   # 1 = loi, 0 = tot
SO_LAN = 100000
dem_khong = [0] * (n + 1)
dem_co = [0] * (n + 1)
for _ in range(SO_LAN):
    dem_khong[sum(random.sample(lo, n))] += 1     # khong hoan lai
    dem_co[sum(random.choices(lo, k=n))] += 1     # co hoan lai
p = K / N
print("x  khong hoan lai  ly thuyet sieu boi   co hoan lai  ly thuyet nhi thuc")
for x in range(n + 1):
    sb = comb(K, x) * comb(N - K, n - x) / comb(N, n)
    nt = comb(n, x) * p ** x * (1 - p) ** (n - x)
    print(f"{x}  {dem_khong[x] / SO_LAN:&lt;16.4f} {sb:&lt;20.4f} {dem_co[x] / SO_LAN:&lt;14.4f} {nt:.4f}")
tb = sum(x * c for x, c in enumerate(dem_khong)) / SO_LAN
pv = sum((x - tb) ** 2 * c for x, c in enumerate(dem_khong)) / SO_LAN
tb2 = sum(x * c for x, c in enumerate(dem_co)) / SO_LAN
pv2 = sum((x - tb2) ** 2 * c for x, c in enumerate(dem_co)) / SO_LAN
print(f"Khong hoan lai: trung binh = {tb:.4f}  phuong sai = {pv:.4f}  ly thuyet: {n * p:.4f} va {n * p * (1 - p) * (N - n) / (N - 1):.4f}")
print(f"Co hoan lai   : trung binh = {tb2:.4f}  phuong sai = {pv2:.4f}  ly thuyet: {n * p:.4f} va {n * p * (1 - p):.4f}")</code></pre>
<div class="out">x  khong hoan lai  ly thuyet sieu boi   co hoan lai  ly thuyet nhi thuc
0  0.1292           0.1291               0.1684         0.1681
1  0.3883           0.3874               0.3602         0.3601
2  0.3522           0.3522               0.3088         0.3087
3  0.1168           0.1174               0.1320         0.1323
4  0.0131           0.0135               0.0280         0.0283
5  0.0004           0.0004               0.0024         0.0024
Khong hoan lai: trung binh = 1.4973  phuong sai = 0.8250  ly thuyet: 1.5000 va 0.8289
Co hoan lai   : trung binh = 1.4982  phuong sai = 1.0481  ly thuyet: 1.5000 va 1.0500</div>
<p><strong>Reading the output:</strong> the "khong hoan lai" (without replacement) column matches the hypergeometric column to three digits (0.3522 and 0.3522, 0.1292 and 0.1291), while the "co hoan lai" (with replacement) column matches the binomial. Both have the same mean 1.5 but <strong>different variances</strong>: 0.8250 ≈ 0.8289 (hypergeometric) versus 1.0481 ≈ 1.0500 (binomial), exactly the factor (N − n)/(N − 1) = 15/19 ≈ 0.7895. Note that simulated values wobble around theory by a few thousandths, normal for 100 000 trials.</p>

<h3>🎯 What the exam asks</h3>
<p><strong>(a) Question types for this part in PT/FE</strong> (taken from real papers, stated qualitatively): (1) the <em>range</em> question: "determine the range of the random variable … in a sample of n selected without replacement from the batch" — the answer is the integers from the smallest to the largest possible value (remember the lower limit can be &gt; 0); (2) <em>exactly x items from each group</em>: a group has a people of blood type O and b of type A, n are chosen at random, find the probability of a given count of each — use C(K, x)C(N − K, n − x)/C(N, n); (3) <em>"at least / at most"</em> by complement or by adding a few terms; (4) mean/variance/standard deviation with the factor (N − n)/(N − 1); (5) choosing the distribution: binomial (with replacement or a large lot) or hypergeometric (without replacement, small lot).</p>
<p><strong>⚠ A variant of the range question that is NOT hypergeometric.</strong> Real paper: "a lot of 500 parts contains 15 defective; parts are chosen one by one without replacement until the first defective one appears; find the range of the number of parts chosen". Here the sample size n is <em>not fixed</em>, so do not plug into max{0, n + K − N} … min{K, n}. This is "wait for the first success, without replacement": the best case is a defective part at the first draw (X = 1); the worst case is drawing all 500 − 15 = 485 good parts first and the defective one on draw 486. So X ∈ {1, 2, …, N − K + 1} = {1, …, 486}. Quick test: if the question fixes n and counts defectives, it is hypergeometric; if it counts draws until the first defective, it is this waiting-time type (checked in <code>15-cho-dau-tien.py</code>: range 1..486, probabilities sum to 1).</p>
<p><strong>Keywords that signal it:</strong> "without replacement", "a batch/lot/box/group of N … contains K …", "selected at random", "sample of n", "exactly", "at least one", "range / possible values".</p>
<p><strong>(b) Multiple-choice questions in the real exam style</strong> (numbers differ from real papers; <code>09-de.py</code> checks every answer, shown below).</p>
<p><strong>Question 1.</strong> A box has 15 chips, of which 4 are defective. A sample of 5 chips is selected at random without replacement. P(exactly 1 defective chip in the sample) = ? &nbsp;A. 0.3856 &nbsp; B. 0.8462 &nbsp; C. 0.4396 &nbsp; D. 0.6154.<br><strong>Answer C.</strong> C(4, 1)·C(11, 4)/C(15, 5) = 4·330/3003 = 1320/3003 ≈ 0.4396. <em>Distractors:</em> A = 0.3856 is the binomial C(5, 1)(4/15)(11/15)⁴, wrong because the question says "without replacement" and the lot is small; B = 0.8462 = P(X ≥ 1), "at least 1" instead of "exactly 1"; D = 0.6154 = C(4, 1)·C(11, 5)/C(15, 5), writing n − x = 5 instead of 4 (the bottom sum 1 + 5 = 6 ≠ n = 5).</p>
<p><strong>Question 2.</strong> In a lot of N = 60 parts, K = 15 are nonconforming. A sample of n = 8 parts is selected without replacement. X is the number of nonconforming parts in the sample. V(X) = ? &nbsp;A. 1.5000 &nbsp; B. 1.3220 &nbsp; C. 1.1498 &nbsp; D. 2.0000.<br><strong>Answer B.</strong> p = 15/60 = 0.25; V = 8·0.25·0.75·(60 − 8)/(60 − 1) = 1.5·52/59 = 1.5·0.8814 ≈ 1.3220. <em>Distractors:</em> A = 1.5000 = np(1 − p), forgetting the correction factor (the binomial); C = 1.1498 = σ, the question asks for the variance not the standard deviation; D = 2.0000 = np, which is the mean.</p>
<p><strong>Question 3.</strong> A lottery has 20 numbers, 4 of which are winning. You choose 4 numbers (all different). The probability that exactly 2 of your numbers are winning is: &nbsp;A. 0.1536 &nbsp; B. 0.1620 &nbsp; C. 0.0248 &nbsp; D. 0.1486.<br><strong>Answer D.</strong> N = 20, K = 4, n = 4, x = 2: C(4, 2)·C(16, 2)/C(20, 4) = 6·120/4845 = 720/4845 ≈ 0.1486. <em>Distractors:</em> A = 0.1536 = C(4, 2)(0.2)²(0.8)², the binomial as if with replacement; B = 0.1620 = P(X ≥ 2) (adds 3 and 4 matches); C = 0.0248 = C(16, 2)/C(20, 4), forgetting to multiply by the C(4, 2) ways to choose the 2 winning numbers.</p>
<p><strong>Question 4.</strong> A bag has 7 red and 5 blue balls. Three balls are drawn at random without replacement. P(at least 2 red) = ? &nbsp;A. 0.6364 &nbsp; B. 0.6238 &nbsp; C. 0.4773 &nbsp; D. 0.1591.<br><strong>Answer A.</strong> N = 12, K = 7 (red), n = 3: f(2) + f(3) = [C(7, 2)·C(5, 1) + C(7, 3)]/C(12, 3) = (105 + 35)/220 = 140/220 ≈ 0.6364. <em>Distractors:</em> B = 0.6238 is the binomial with p = 7/12 (very close, tempting but wrong because there is no replacement); C = 0.4773 = only P(X = 2), forgetting "at least"; D = 0.1591 = only P(X = 3).</p>
<p><strong>Question 5.</strong> A box has 10 devices: 7 good and 3 bad. A sample of 6 devices is selected without replacement. X is the number of good devices in the sample. The range of X is: &nbsp;A. 0 to 6 &nbsp; B. 3 to 6 &nbsp; C. 3 to 7 &nbsp; D. 0 to 3.<br><strong>Answer B.</strong> There are only 3 bad devices, so among the 6 drawn there are at least 6 − 3 = 3 good ones (formula: x ≥ n + K − N = 6 + 7 − 10 = 3), and at most min(7, 6) = 6. <em>Distractors:</em> A = 0 to 6, forgetting that the lower limit can be &gt; 0 (P(X = 2) is really 0); C = 3 to 7, taking K as the upper limit and forgetting n = 6; D = 0 to 3 is the range of the number of <em>bad</em> devices, whereas the question asks for the number of <em>good</em> ones.</p>
<p><strong>Question 6.</strong> In a population of N = 100 items, K = 40 are of type A. A sample of n = 20 is selected without replacement. The standard deviation of X (the number of type-A items in the sample) is: &nbsp;A. 3.8788 &nbsp; B. 2.1909 &nbsp; C. 1.9695 &nbsp; D. 1.9596.<br><strong>Answer C.</strong> p = 0.4; V = 20·0.4·0.6·(80/99) = 4.8·0.8081 ≈ 3.8788; σ = √3.8788 ≈ 1.9695. <em>Distractors:</em> A = 3.8788 = V, square root not taken; B = 2.1909 = √(np(1 − p)), forgetting the correction factor; D = 1.9596 uses (N − n)/N = 0.8 instead of (N − n)/(N − 1) — very close to the right answer so easy to pick by mistake.</p>
<pre><code class="language-python"># Dap so cac cau trong muc De thi hay hoi
from math import comb, sqrt
def sb(x, N, K, n):
    return comb(K, x) * comb(N - K, n - x) / comb(N, n)
# Q1: 15 chip, 4 loi, lay 5; P(X = 1)
N, K, n = 15, 4, 5
p = K / N
print(f"Q1: dung = {sb(1, N, K, n):.4f}; sai: nhi thuc = {comb(n, 1) * p * (1 - p) ** 4:.4f}; P(X&gt;=1) = {1 - sb(0, N, K, n):.4f}; C(4,1)C(11,5)/C(15,5) = {comb(4, 1) * comb(11, 5) / comb(15, 5):.4f}")
# Q2: N = 60, K = 15, n = 8; V(X)
N, K, n = 60, 15, 8
p = K / N
print(f"Q2: V = {n * p * (1 - p) * (N - n) / (N - 1):.4f}; sai: nhi thuc = {n * p * (1 - p):.4f}; E = {n * p:.4f}; sigma = {sqrt(n * p * (1 - p) * (N - n) / (N - 1)):.4f}; dung (N-n)/N: {n * p * (1 - p) * (N - n) / N:.4f}")
# Q3: xo so 20 so, 4 so thang, ban chon 4 so; P(trung dung 2 so)
N, K, n = 20, 4, 4
p = K / N
print(f"Q3: dung = {sb(2, N, K, n):.4f}; sai: nhi thuc = {comb(n, 2) * p ** 2 * (1 - p) ** 2:.4f}; P(X&gt;=2) = {sb(2, N, K, n) + sb(3, N, K, n) + sb(4, N, K, n):.4f}; C(16,2)/C(20,4) = {comb(16, 2) / comb(20, 4):.4f}")
# Q4: 7 do 5 xanh, lay 3; P(it nhat 2 do)
N, K, n = 12, 7, 3
p = K / N
dung = sb(2, N, K, n) + sb(3, N, K, n)
nt = comb(3, 2) * p ** 2 * (1 - p) + p ** 3
print(f"Q4: dung = {dung:.4f}; sai: nhi thuc = {nt:.4f}; P(X=2) = {sb(2, N, K, n):.4f}; P(X=3) = {sb(3, N, K, n):.4f}")
# Q5: tap gia tri: 10 thiet bi, 7 tot, 3 hong, lay 6; X = so thiet bi tot
N, K, n = 10, 7, 6
thap = max(0, n - (N - K))
cao = min(K, n)
print(f"Q5: X nhan {thap}..{cao}; P(X = 2) = {sb(2, N, K, n):.4f}; P(X = 3) = {sb(3, N, K, n):.4f}; tong = {sum(sb(x, N, K, n) for x in range(thap, cao + 1)):.4f}")
# Q6: N = 100, K = 40, n = 20; do lech chuan
N, K, n = 100, 40, 20
p = K / N
v = n * p * (1 - p) * (N - n) / (N - 1)
print(f"Q6: sigma = {sqrt(v):.4f}; V = {v:.4f}; sai: nhi thuc sigma = {sqrt(n * p * (1 - p)):.4f}; dung (N-n)/N: sigma = {sqrt(n * p * (1 - p) * (N - n) / N):.4f}; E = {n * p:.4f}")</code></pre>
<div class="out">Q1: dung = 0.4396; sai: nhi thuc = 0.3856; P(X&gt;=1) = 0.8462; C(4,1)C(11,5)/C(15,5) = 0.6154
Q2: V = 1.3220; sai: nhi thuc = 1.5000; E = 2.0000; sigma = 1.1498; dung (N-n)/N: 1.3000
Q3: dung = 0.1486; sai: nhi thuc = 0.1536; P(X&gt;=2) = 0.1620; C(16,2)/C(20,4) = 0.0248
Q4: dung = 0.6364; sai: nhi thuc = 0.6238; P(X=2) = 0.4773; P(X=3) = 0.1591
Q5: X nhan 3..6; P(X = 2) = 0.0000; P(X = 3) = 0.1667; tong = 1.0000
Q6: sigma = 1.9695; V = 3.8788; sai: nhi thuc sigma = 2.1909; dung (N-n)/N: sigma = 1.9596; E = 8.0000</div>
<p><strong>(c) Quick tips and self-checks.</strong> (1) Underline the 4 numbers N, K, n, x before pressing keys. (2) Check "top sum, bottom sum": K + (N − K) = N and x + (n − x) = n. (3) A probability is in [0, 1]; a numerator larger than the denominator is wrong (for example C(4, 2)·C(16, 2)/C(20, 2) = 720/190 &gt; 1 is wrong because the denominator must be C(20, 4)). (4) "At least 1" ⇒ 1 − f(0). (5) The hypergeometric variance is always ≤ np(1 − p); if you get something larger, you forgot or misplaced the factor. (6) Range: remember x ≥ n + K − N (if the sample is bigger than the other group, it must contain some group-K items). (7) μ = np lies between the smallest and largest values of X.</p>
<p><strong>(d) Common traps:</strong> using the binomial for a small lot without replacement; writing C(N − K, n) instead of C(N − K, n − x); mixing up K and n; using (N − n)/N instead of (N − n)/(N − 1); computing "exactly x" when the question says "at least x"; rounding too early (keep at least 4–5 digits in intermediate steps).</p>

<h3>How it works at a company</h3>
<p><strong>Software testing and QA.</strong> A project's test suite has 200 test cases, 12 of them "flaky" (sometimes green, sometimes red) — assumed numbers. You pick n tests at random to re-run many times and ask: how many tests are needed to catch at least one flaky test with probability ≥ 95%? That is a hypergeometric with N = 200, K = 12: P(catch) = 1 − C(188, n)/C(200, n). It is exactly the idea of "acceptance sampling" in quality control: inspect part of a lot and then decide whether to accept or return it.</p>
<pre><code class="language-python"># Thuc chien: kho 200 test case (so gia dinh), 12 test flaky; chay lai ngau nhien n test, khong hoan lai
from math import comb
N, K = 200, 12
def p_bat_duoc(n):
    return 1 - comb(N - K, n) / comb(N, n)
print("n    P(bat duoc it nhat 1 test flaky)   xap xi nhi thuc 1-(1-K/N)^n")
for n in [5, 10, 15, 20, 30, 40, 50, 60]:
    print(f"{n:&lt;4} {p_bat_duoc(n):&lt;34.4f} {1 - (1 - K / N) ** n:.4f}")
n = 1
while p_bat_duoc(n) &lt; 0.95:
    n += 1
print(f"n nho nhat de P &gt;= 0.95: n = {n}  (P = {p_bat_duoc(n):.4f}; n - 1 cho {p_bat_duoc(n - 1):.4f})")
print(f"Tuy nhien so test flaky that trung binh trong mau n = {n}: {n * K / N:.4f}")</code></pre>
<div class="out">n    P(bat duoc it nhat 1 test flaky)   xap xi nhi thuc 1-(1-K/N)^n
5    0.2685                             0.2661
10   0.4693                             0.4614
15   0.6184                             0.6047
20   0.7282                             0.7099
30   0.8661                             0.8437
40   0.9370                             0.9158
50   0.9718                             0.9547
60   0.9881                             0.9756
n nho nhat de P &gt;= 0.95: n = 43  (P = 0.9502; n - 1 cho 0.9461)
Tuy nhien so test flaky that trung binh trong mau n = 43: 2.5800</div>
<p>Reading the output: n = 43 tests are needed for at least a 95% chance of catching at least one flaky test. The binomial (right column) <em>underestimates</em> the probability (for example n = 40: true 0.9370, binomial 0.9158), because drawing without replacement can never "hit" the same flaky test twice. Real tools: Python <code>random.sample(list, n)</code>; PostgreSQL <code>ORDER BY random() LIMIT n</code>; Excel <code>HYPGEOM.DIST(x, n, K, N, FALSE)</code> for f(x) and <code>TRUE</code> for P(X ≤ x). The same idea applies to checking a sample of data records, auditing a sample of transactions to find errors, or choosing beta users without repeats.</p>
<div class="note-ct">cuongthai.com project (assumed numbers): suppose the <code>users</code> table has 500 registration records and 20 have a badly formatted email; you check 30 random records. The number of bad records you meet in the sample is hypergeometric with N = 500, K = 20, n = 30 and μ = 30·0.04 = 1.2.</div>

<h3>What the interviewer will ask</h3>
<ul>
<li><strong>"3 prizes are drawn from 100 tickets and you hold 5 different tickets: what is the probability you win at least one prize?"</strong> Answer: hypergeometric N = 100, K = 5 (your tickets), n = 3: 1 − C(95, 3)/C(100, 3) ≈ 0.1440. The binomial approximation 1 − 0.95³ ≈ 0.1426 is close because n/N = 0.03.</li>
<li><strong>"Why is the variance smaller when drawing without replacement?"</strong> Answer: the draws are negatively correlated — drawing a "defective" item makes the next draw less likely to be defective — so the total fluctuates less, by the factor (N − n)/(N − 1).</li>
<li><strong>"How do <code>random.sample</code> and <code>random.choices</code> differ?"</strong> Answer: <code>sample</code> draws without replacement (hypergeometric), <code>choices</code> draws with replacement (binomial). Using the wrong one to pick prize winners can let one person win twice.</li>
</ul>
<pre><code class="language-python"># Phong van: bot thuong 3 giai cho 100 ve; ban giu 5 ve (moi ve toi da 1 giai)
from math import comb
import random
N, K, n = 100, 5, 3
print(f"P(trung it nhat 1 giai) = 1 - C(95,3)/C(100,3) = 1 - {comb(95, 3)}/{comb(100, 3)} = {1 - comb(95, 3) / comb(100, 3):.4f}")
print(f"Xap xi nhi thuc: 1 - 0.95^3 = {1 - 0.95 ** 3:.4f}")
print(f"Mot ve don le trung giai: n/N = {n / N:.4f}")
random.seed(7)
vi = list(range(N))
cua_ban = set(range(K))
SO_LAN = 100000
trung = 0
for _ in range(SO_LAN):
    nguoi_thang = random.sample(vi, n)
    if cua_ban &amp; set(nguoi_thang):
        trung += 1
print(f"Mo phong {SO_LAN} lan: {trung / SO_LAN:.4f}")
# Neu boc CO hoan lai (cung mot ve co the trung 2 giai): xac suat khac
trung2 = 0
for _ in range(SO_LAN):
    nguoi_thang = random.choices(vi, k=n)
    if cua_ban &amp; set(nguoi_thang):
        trung2 += 1
print(f"Co hoan lai (ve co the trung nhieu giai): {trung2 / SO_LAN:.4f}  ly thuyet {1 - 0.95 ** 3:.4f}")</code></pre>
<div class="out">P(trung it nhat 1 giai) = 1 - C(95,3)/C(100,3) = 1 - 138415/161700 = 0.1440
Xap xi nhi thuc: 1 - 0.95^3 = 0.1426
Mot ve don le trung giai: n/N = 0.0300
Mo phong 100000 lan: 0.1453
Co hoan lai (ve co the trung nhieu giai): 0.1412  ly thuyet 0.1426</div>

<h3>★ Advanced / beyond the syllabus (not examined)</h3>
<p><strong>Estimating the number of fish in a lake (mark and recapture).</strong> Catch K = 50, mark them, release. Later catch n = 40 and find x = 8 marked. If the lake has N fish, the number of marked fish in the sample is hypergeometric in N. We choose the N that makes the observed result most probable (<em>maximum likelihood</em>): it is close to n·K/x = 250. <strong>Fisher's tea-tasting experiment:</strong> 8 cups, 4 with milk poured first; the taster picks 4 cups as "milk first". If she is guessing, the number of correct cups is hypergeometric with N = 8, K = 4, n = 4. That calculation is the basis of <em>Fisher's exact test</em>, used when a 2×2 table has too little data for a normal approximation.</p>
<pre><code class="language-python"># Nang cao (ngoai giao trinh): (1) danh dau - bat lai uoc luong N; (2) ky thuat Fisher cho thi nghiem tra sua
from math import comb
# (1) Danh dau K = 50 con ca, tha lai, bat n = 40 con thay x = 8 con co danh dau. Uoc luong N?
K, n, x = 50, 40, 8
print("N     P(X = 8 | N)")
for N in range(100, 700, 50):
    pr = comb(K, x) * comb(N - K, n - x) / comb(N, n)
    print(f"{N:&lt;5} {pr:.4f}")
ung_vien = range(K + n - x, 3000)
tot_nhat = max(ung_vien, key=lambda N: comb(K, x) * comb(N - K, n - x) / comb(N, n))
print(f"N lam xac suat lon nhat = {tot_nhat}; uoc luong n*K/x = {n * K / x:.1f}")
for N in (249, 250):
    print(f"P(X = 8 | N = {N}) = {comb(K, x) * comb(N - K, n - x) / comb(N, n):.6f}")
# (2) 8 coc tra sua, 4 coc do sua truoc; nguoi nem chon 4 coc la 'sua truoc'; P(doan dung k coc | doan bua)
print("k   P(doan dung k coc)")
for k in range(0, 5):
    print(f"{k}   {comb(4, k) * comb(4, 4 - k) / comb(8, 4):.4f}")
print(f"P(doan dung it nhat 3 coc) = {(comb(4, 3) * comb(4, 1) + 1) / comb(8, 4):.4f}")
print(f"P(doan dung ca 4 coc) = 1/{comb(8, 4)} = {1 / comb(8, 4):.4f}")</code></pre>
<div class="out">N     P(X = 8 | N)
100   0.0000
150   0.0174
200   0.1214
250   0.1701
300   0.1421
350   0.0974
400   0.0617
450   0.0381
500   0.0235
550   0.0146
600   0.0092
650   0.0059
N lam xac suat lon nhat = 249; uoc luong n*K/x = 250.0
P(X = 8 | N = 249) = 0.170133
P(X = 8 | N = 250) = 0.170133
k   P(doan dung k coc)
0   0.0143
1   0.2286
2   0.5143
3   0.2286
4   0.0143
P(doan dung it nhat 3 coc) = 0.2429
P(doan dung ca 4 coc) = 1/70 = 0.0143</div>
<p>The two estimates N = 249 and N = 250 give the same probability 0.170133 (a tie), so the maximum likelihood can be two adjacent integers. This part is not examined, but it shows the hypergeometric appearing in estimation and testing, not only in counting problems.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>A lot of 25 products has 4 defective ones. Draw 6 at random without replacement. On paper, write N, K, n and compute P(X = 1) and P(X ≥ 1).</li>
<li>Compute μ = np and σ² = np(1 − p)(N − n)/(N − 1) with p = 4/25.</li>
<li>Check the top sum and bottom sum in C(K, x)·C(N − K, n − x)/C(N, n), then judge whether P(X ≥ 1) is reasonable (inside [0, 1], near 1 or near 0?).</li>
<li>Write an 8–10 line program that prints the four numbers above and compare with your hand calculation.</li>
</ol>
<p><strong>Done when:</strong> the program prints <code>P(X = 1) = 0.4596</code>, <code>P(X &gt;= 1) = 0.6936</code>, <code>E(X) = 0.9600</code>, <code>V(X) = 0.6384</code>, matching the hand calculation: 4·C(21, 5)/C(25, 6) = 4·20349/177100; 1 − C(21, 6)/C(25, 6) = 1 − 54264/177100; 6·0.16 = 0.96; 6·0.16·0.84·19/24.</p></div>
<pre><code class="language-python"># Thuc hanh: lo N = 25 san pham, K = 4 loi, lay n = 6 khong hoan lai
from math import comb
N, K, n = 25, 4, 6
def f(x):
    return comb(K, x) * comb(N - K, n - x) / comb(N, n)
p = K / N
print(f"P(X = 1) = {f(1):.4f}")
print(f"P(X &gt;= 1) = {1 - f(0):.4f}")
print(f"E(X) = {n * p:.4f}")
print(f"V(X) = {n * p * (1 - p) * (N - n) / (N - 1):.4f}")</code></pre>
<div class="out">P(X = 1) = 0.4596
P(X &gt;= 1) = 0.6936
E(X) = 0.9600
V(X) = 0.6384</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Hypergeometric distribution</span><span class="v">number of group-K items in a sample of n drawn without replacement from a lot of N: f(x) = C(K, x)C(N − K, n − x)/C(N, n).</span></div>
<div class="kv"><span class="k">Sampling without replacement</span><span class="v">items drawn do not return to the lot, so the draws depend on each other.</span></div>
<div class="kv"><span class="k">Population / lot / batch</span><span class="v">the whole set of N items from which the sample is drawn.</span></div>
<div class="kv"><span class="k">Sample</span><span class="v">the n items drawn from the lot.</span></div>
<div class="kv"><span class="k">Nonconforming / defective</span><span class="v">an item that fails the requirements; usually the group K the question wants counted.</span></div>
<div class="kv"><span class="k">Finite population correction factor</span><span class="v">(N − n)/(N − 1), multiplied into np(1 − p) to get the hypergeometric variance.</span></div>
<div class="kv"><span class="k">Binomial approximation</span><span class="v">when n/N is small, use the binomial (n, p = K/N) instead of the hypergeometric.</span></div>
<div class="kv"><span class="k">At least / at most / exactly</span><span class="v">≥ / ≤ / =; "at least 1" ⇒ 1 − f(0).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Drawing without replacement from a finite lot makes the draws dependent; X (the number of group-K items in the sample) is hypergeometric, not binomial.</li>
<li>f(x) = C(K, x)·C(N − K, n − x)/C(N, n) for x from max{0, n + K − N} to min{K, n}; turn the question into N, K, n, x before calculating.</li>
<li>μ = np with p = K/N; σ² = np(1 − p)(N − n)/(N − 1), smaller than the binomial variance because the correction factor is ≤ 1.</li>
<li>When n/N is small (usually ≤ 0.05) the hypergeometric ≈ binomial (n, p = K/N); for a small lot you must use the hypergeometric.</li>
<li>"At least 1" ⇒ 1 − f(0); answers lie in [0, 1]; the top numbers and bottom numbers of the two C's in the numerator add up to those of the C in the denominator.</li>
<li>Main traps: the binomial for a small lot; forgetting n − x; (N − n)/N instead of (N − n)/(N − 1); forgetting the lower limit of the range.</li>
</ul>
<p>📌 Further reading and practice:</p>
<a class="link-card" href="/exam?course=MAS291" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">MAS291 Exam Room</span><span class="lc-sub">Practise real PT/FE questions: "without replacement", range of X, and counting items of each group.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Hypergeometric_distribution" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Hypergeometric distribution (Wikipedia)</span><span class="lc-sub">PMF, mean, variance and the binomial approximation, to compare with this lesson.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/random.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Python random (docs.python.org)</span><span class="lc-sub">random.sample (without replacement) and random.choices (with replacement), used in the simulation.</span></span>
</a>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-8-poisson">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Lesson 3.8 — The Poisson distribution</span><span class="lc-sub">Next lesson: counting rare events over time, and the Poisson approximation of the binomial for large n, small p.</span></span>
</a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-1-phan-phoi-mau">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Statistics &amp; Data Science — 4.1 Sampling distributions by simulation</span><span class="lc-sub">Go deeper: draw samples from a population and watch the distribution of a sample statistic by simulation.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 3 · Bài 3.7 · Montgomery mục 3.8 (Hypergeometric Distribution) — FLM Chương 3 (buổi 9–16)</span>
<h2>Siêu bội: bốc không hoàn lại thì mỗi lần bốc làm đổi cả lô — nên ta đếm cách chọn thay vì nhân xác suất</h2>
<p class="lead">Ở bài 3.5 mỗi lần thử là một "ván mới" với cùng xác suất p, nên có nhị thức. Nhưng khi bạn lấy mẫu <strong>không hoàn lại</strong> từ một lô hữu hạn (kiểm 5 sản phẩm trong lô 20, chấm 4 bài trong 12 bài nộp, chọn 6 số trong 45), thứ bạn vừa lấy ra không quay lại: xác suất của lần sau <em>phụ thuộc</em> lần trước. Học xong bài này bạn viết được f(x) = C(K, x)·C(N − K, n − x) / C(N, n) bằng cách <strong>đếm</strong> chứ không học vẹt, tính μ = np và σ² = np(1 − p)(N − n)/(N − 1), hiểu vì sao có hệ số (N − n)/(N − 1), và biết lúc nào được phép "xấp xỉ bằng nhị thức".</p>
<div class="callout ok"><strong>Phần này ứng với:</strong> Montgomery &amp; Runger mục <strong>3.8</strong> (Hypergeometric Distribution) — trong đề cương FLM là <strong>Chương 3, buổi 9–16</strong>, CLO3. Số mục có thể lệch 1 giữa các bản in, hãy nhận mục theo <em>tên</em>. Cần biết trước: PMF/CDF (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-3-pmf-cdf">bài 3.3</a>), kỳ vọng và phương sai (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-4-ky-vong-phuong-sai">bài 3.4</a>), nhị thức và C(n, k) (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-5-deu-nhi-thuc">bài 3.5</a>), biến cố độc lập (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-6-doc-lap">bài 2.6</a>). <strong>Không dạy ở đây:</strong> chờ đến lần thành công (hình học/nhị thức âm — <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-6-hinh-hoc-nhi-thuc-am">bài 3.6</a>), đếm sự kiện theo thời gian (Poisson — <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-8-poisson">bài 3.8</a>). <strong>Đề thi theo Montgomery:</strong> ký hiệu N, K, n, x như dưới đây.</div>

<h3>0. Đọc các ký hiệu trước khi học</h3>
<div class="kv-grid">
<div class="kv"><span class="k">N</span><span class="v">tổng số phần tử của cả lô (population / lô hàng / "tổng thể" hữu hạn). Ví dụ lô có N = 20 điện thoại.</span></div>
<div class="kv"><span class="k">K</span><span class="v">số phần tử thuộc nhóm bạn quan tâm trong lô (ví dụ số điện thoại lỗi). Còn N − K phần tử thuộc nhóm kia. Đọc "K" là "ca".</span></div>
<div class="kv"><span class="k">n</span><span class="v">cỡ mẫu (sample size): số phần tử bạn bốc ra, <em>không hoàn lại</em> (without replacement). Phải có n ≤ N.</span></div>
<div class="kv"><span class="k">X, x</span><span class="v">X là biến ngẫu nhiên "số phần tử nhóm K có trong mẫu"; x là một giá trị cụ thể của X (x = 0, 1, 2, …).</span></div>
<div class="kv"><span class="k">p = K / N</span><span class="v">tỷ lệ nhóm K trong lô. Đọc "p bằng K chia N". Chú ý: đây là tỷ lệ của <em>lô</em>, không phải xác suất không đổi mỗi lần bốc.</span></div>
<div class="kv"><span class="k">C(a, b)</span><span class="v">đọc "a chọn b" = a! / (b!(a − b)!) = số cách chọn b phần tử từ a phần tử (không để ý thứ tự). Python: <code>math.comb(a, b)</code>. Quy ước C(a, b) = 0 nếu b &gt; a.</span></div>
<div class="kv"><span class="k">f(x)</span><span class="v">hàm khối xác suất (PMF) = P(X = x), như bài 3.3.</span></div>
<div class="kv"><span class="k">(N − n) / (N − 1)</span><span class="v">hệ số hiệu chỉnh tổng thể hữu hạn (finite population correction factor): số nhỏ hơn hoặc bằng 1, "thu nhỏ" phương sai khi mẫu chiếm phần lớn của lô.</span></div>
</div>
<p><strong>Từ khoá tiếng Anh trong đề báo hiệu bài này:</strong> "<em>without replacement</em>" (không hoàn lại), "<em>a batch / lot of N … contains K …</em>" (một lô N phần tử chứa K phần tử …), "<em>a sample of n is selected at random</em>" (chọn ngẫu nhiên n phần tử), "<em>nonconforming / defective</em>" (không đạt chuẩn / lỗi), "<em>at least one</em>" (ít nhất một), "<em>exactly</em>" (đúng bằng). Thấy "without replacement" + lô nhỏ là nghĩ ngay đến siêu bội.</p>

<h3>1. Vì sao nhị thức không còn đúng: bốc không hoàn lại thì xác suất đổi theo từng lần</h3>
<p>Lấy một lô nhỏ: <strong>N = 10 sản phẩm, K = 3 lỗi</strong>, bốc n = 4 sản phẩm. Lần bốc đầu: xác suất lỗi là 3/10. Nhưng nếu lần đầu trúng sản phẩm lỗi thì trong lô chỉ còn 2 lỗi trong 9 sản phẩm, xác suất lỗi lần hai là 2/9 ≈ 0.2222; nếu lần đầu trúng sản phẩm tốt thì lần hai là 3/9 ≈ 0.3333. Các lần bốc <strong>không độc lập</strong>, nên điều kiện "p không đổi" của nhị thức bị phá. Đây là phép so sánh cần thuộc:</p>
<table>
<thead><tr><th></th><th>Có hoàn lại (with replacement)</th><th>Không hoàn lại (without replacement)</th></tr></thead>
<tbody>
<tr><td>Bốc xong thì…</td><td>trả về lô</td><td>giữ ngoài, không trả</td></tr>
<tr><td>Xác suất mỗi lần</td><td>luôn K/N</td><td>đổi theo những gì đã bốc</td></tr>
<tr><td>Các lần bốc</td><td>độc lập</td><td>phụ thuộc</td></tr>
<tr><td>Phân phối của X</td><td>nhị thức (bài 3.5)</td><td><strong>siêu bội</strong> (bài này)</td></tr>
<tr><td>Phương sai</td><td>np(1 − p)</td><td>np(1 − p)(N − n)/(N − 1) — nhỏ hơn</td></tr>
</tbody>
</table>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Lô</span><span class="lz-t">10 sản phẩm, 3 lỗi</span><span class="lz-d">lần bốc 1: P(lỗi) = 3/10.</span></div>
<div class="lz-step"><span class="lz-k">Nếu lần 1 lỗi</span><span class="lz-t">còn 9 sản phẩm, 2 lỗi</span><span class="lz-d">lần bốc 2: P(lỗi) = 2/9 ≈ 0.2222.</span></div>
<div class="lz-step"><span class="lz-k">Nếu lần 1 tốt</span><span class="lz-t">còn 9 sản phẩm, 3 lỗi</span><span class="lz-d">lần bốc 2: P(lỗi) = 3/9 ≈ 0.3333.</span></div>
<div class="lz-step"><span class="lz-k">Hệ quả</span><span class="lz-t">p đổi theo lịch sử</span><span class="lz-d">không còn là dãy phép thử Bernoulli độc lập ⇒ không dùng nhị thức.</span></div>
</div>
<p><strong>Liên tưởng đời thường.</strong> Giảng viên SWP391 bốc thăm 4 nhóm trong 12 nhóm để demo trước lớp: nhóm đã được bốc thì không bốc lại; mỗi lần bốc, tập "chưa bị bốc" nhỏ đi. Ở ký túc xá, 12 người trong phòng rút thăm 4 người đi lấy cơm: cũng là bốc không hoàn lại.</p>
<p>Chương trình dưới đây <strong>liệt kê vét cạn</strong> mọi cách chọn 4 sản phẩm trong 10 (C(10, 4) = 210 mẫu), đếm xem mỗi mẫu có bao nhiêu sản phẩm lỗi, rồi so với công thức sắp học. Nó cũng liệt kê 5040 dãy bốc có thứ tự để kiểm hai điều: mỗi lần bốc đều lỗi với xác suất K/N, nhưng hai lần bốc <em>không</em> độc lập. (Nhãn in ra viết không dấu: <code>sieu boi</code> = hypergeometric, <code>nhi thuc</code> = binomial, <code>hoan lai</code> = with replacement, <code>loi</code> = defective.)</p>
<pre><code class="language-python"># Liet ke vet can: lo N = 10 san pham, K = 3 san pham loi, lay n = 4 khong hoan lai
from itertools import combinations, permutations
from math import comb
N, K, n = 10, 3, 4
loi = {0, 1, 2}  # san pham so 0, 1, 2 la san pham loi
dem = {}
tong = 0
for mau in combinations(range(N), n):
    x = len(loi &amp; set(mau))
    dem[x] = dem.get(x, 0) + 1
    tong += 1
print(f"So mau co the = C({N},{n}) = {comb(N, n)} ; liet ke duoc {tong}")
print("x  so mau   dem/tong   C(K,x)*C(N-K,n-x)/C(N,n)")
for x in sorted(dem):
    cong_thuc = comb(K, x) * comb(N - K, n - x) / comb(N, n)
    print(f"{x}  {dem[x]:&lt;7} {dem[x] / tong:&lt;10.4f} {cong_thuc:.4f}")
print(f"Tong xac suat = {sum(dem.values()) / tong:.4f}")
# Liet ke cac lan boc CO THU TU (10*9*8*7 = 5040 day) de xem tung lan boc
day = list(permutations(range(N), n))
print(f"So day boc co thu tu = {len(day)}")
for lan in range(n):
    so_loi = sum(1 for d in day if d[lan] in loi)
    print(f"P(lan boc thu {lan + 1} la san pham loi) = {so_loi / len(day):.4f}   K/N = {K / N:.4f}")
p1 = sum(1 for d in day if d[0] in loi and d[1] in loi) / len(day)
print(f"P(lan 1 loi VA lan 2 loi) = {p1:.4f}   (K/N)*((K-1)/(N-1)) = {K / N * (K - 1) / (N - 1):.4f}   (K/N)^2 = {(K / N) ** 2:.4f}")
# Cach thu hai: nhan xac suat tung lan boc cho mot day cu the L L T T, roi nhan so cach xep vi tri
p_day = (3 / 10) * (2 / 9) * (7 / 8) * (6 / 7)
print(f"P(day L L T T) = 3/10 * 2/9 * 7/8 * 6/7 = 252/5040 = {p_day:.4f}")
print(f"So cach xep 2 san pham loi vao 4 vi tri = C(4,2) = {comb(4, 2)} ; P(X = 2) = {comb(4, 2) * p_day:.4f}")</code></pre>
<div class="out">So mau co the = C(10,4) = 210 ; liet ke duoc 210
x  so mau   dem/tong   C(K,x)*C(N-K,n-x)/C(N,n)
0  35      0.1667     0.1667
1  105     0.5000     0.5000
2  63      0.3000     0.3000
3  7       0.0333     0.0333
Tong xac suat = 1.0000
So day boc co thu tu = 5040
P(lan boc thu 1 la san pham loi) = 0.3000   K/N = 0.3000
P(lan boc thu 2 la san pham loi) = 0.3000   K/N = 0.3000
P(lan boc thu 3 la san pham loi) = 0.3000   K/N = 0.3000
P(lan boc thu 4 la san pham loi) = 0.3000   K/N = 0.3000
P(lan 1 loi VA lan 2 loi) = 0.0667   (K/N)*((K-1)/(N-1)) = 0.0667   (K/N)^2 = 0.0900
P(day L L T T) = 3/10 * 2/9 * 7/8 * 6/7 = 252/5040 = 0.0500
So cach xep 2 san pham loi vao 4 vi tri = C(4,2) = 6 ; P(X = 2) = 0.3000</div>
<p><strong>Đọc kết quả.</strong> (1) Đếm vét cạn: 35 mẫu có 0 lỗi, 105 mẫu có 1 lỗi, 63 mẫu có 2 lỗi, 7 mẫu có 3 lỗi; tổng 210. Chia cho 210 ra đúng cột công thức (0.1667, 0.5000, 0.3000, 0.0333). (2) Lần bốc nào, kể cả lần thứ 4, cũng lỗi với xác suất 0.3000 = K/N: trước khi biết kết quả các lần khác, mọi vị trí "ngang hàng" nhau. Đó là chìa khoá cho công thức trung bình ở mục 3. (3) Nhưng P(lần 1 lỗi VÀ lần 2 lỗi) = 0.0667 = (3/10)(2/9), nhỏ hơn 0.0900 = (3/10)² mà nhị thức "tưởng" — bằng chứng các lần bốc phụ thuộc. (4) Cách thứ hai: nhân xác suất từng lần cho một dãy cụ thể (lỗi, lỗi, tốt, tốt) được 0.0500, rồi nhân với C(4, 2) = 6 cách xếp 2 sản phẩm lỗi vào 4 vị trí ra lại 0.3000.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng nhị thức cho lô nhỏ bốc không hoàn lại.</strong> Đề ghi "without replacement" và lô chỉ có vài chục phần tử mà bạn vẫn dùng C(n, x)p<sup>x</sup>(1 − p)<sup>n−x</sup> với p = K/N thì đáp số lệch. Ví dụ N = 10, K = 3, n = 4, x = 2: nhị thức cho C(4, 2)(0.3)²(0.7)² = 0.2646 nhưng đáp số đúng là 0.3000. Quy tắc: nhìn hai chữ "without replacement" và cỡ lô, rồi mới chọn công thức.</p></div>

<h3>2. Công thức siêu bội: đếm cách chọn (tử số) chia đếm mọi cách chọn (mẫu số)</h3>
<p><strong>Dựng công thức từ phép đếm.</strong> Chọn ngẫu nhiên n phần tử từ N phần tử: có C(N, n) mẫu, <em>mọi mẫu khả năng như nhau</em>. Một mẫu thoả "đúng x phần tử nhóm K" được dựng ở hai bước độc lập: <strong>chọn x phần tử từ K phần tử nhóm K</strong> (C(K, x) cách) VÀ <strong>chọn n − x phần tử còn lại từ N − K phần tử nhóm kia</strong> (C(N − K, n − x) cách). Quy tắc đếm nhân (số cách của bước 1 nhân số cách của bước 2) cho C(K, x)·C(N − K, n − x) mẫu thuận lợi. Xác suất = số mẫu thuận lợi / tổng số mẫu:</p>
<div class="formula"><span class="lbl">Phân phối siêu bội (Montgomery 3.8)</span>f(x) = P(X = x) = C(K, x) · C(N − K, n − x) / C(N, n)<br>x = max{0, n + K − N}, …, min{K, n}</div>
<ul>
<li><strong>N</strong>: kích thước lô; <strong>K</strong>: số phần tử nhóm cần đếm; <strong>n</strong>: cỡ mẫu (bốc không hoàn lại); <strong>x</strong>: số phần tử nhóm K có trong mẫu.</li>
<li><strong>C(K, x)</strong>: chọn x trong K phần tử nhóm K. <strong>C(N − K, n − x)</strong>: chọn n − x trong N − K phần tử nhóm kia. <strong>C(N, n)</strong>: mọi cách chọn n trong N.</li>
<li><strong>Điều kiện áp dụng:</strong> (1) lô hữu hạn gồm đúng hai nhóm; (2) chọn n phần tử <em>ngẫu nhiên, không hoàn lại</em>; (3) mọi mẫu khả năng như nhau. Nếu bốc <em>có hoàn lại</em> thì KHÔNG dùng công thức này.</li>
<li><strong>Tập giá trị của X:</strong> x không thể vượt K (không có đủ phần tử nhóm K) và không thể vượt n; đồng thời n − x không thể vượt N − K, tức x ≥ n − (N − K) = n + K − N. Vì vậy x chạy từ max{0, n + K − N} đến min{K, n}. Trong mọi chương trình, <code>math.comb</code> trả 0 khi vi phạm nên f(x) = 0 tự động.</li>
</ul>
<p><strong>Tự kiểm bằng "tổng ở trên, tổng ở dưới".</strong> Trong C(K, x)·C(N − K, n − x) / C(N, n), các số <em>ở trên</em> cộng lại: K + (N − K) = N (bằng số ở trên của mẫu số), các số <em>ở dưới</em> cộng lại: x + (n − x) = n (bằng số ở dưới của mẫu số). Viết sai là tổng không khớp ngay.</p>
<p><strong>Đọc đề thành 4 con số trước khi bấm máy:</strong></p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Gạch N</span><span class="lz-d">"A batch of 20 …" ⇒ N = 20: cả lô.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Gạch K</span><span class="lz-d">"… contains 6 defective" ⇒ K = 6. Chọn nhóm mà X đang đếm làm nhóm K.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Gạch n</span><span class="lz-d">"a sample of 5 is selected without replacement" ⇒ n = 5.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đổi câu hỏi thành x</span><span class="lz-d">"exactly 2" ⇒ x = 2; "at least 1" ⇒ P(X ≥ 1) = 1 − f(0); "at most 1" ⇒ f(0) + f(1).</span></div>
</div>
<p><strong>Nếu… thì sao?</strong> Nếu tăng K (nhiều lỗi hơn) thì phân phối dịch sang phải: mẫu có nhiều lỗi hơn. Nếu tăng n thì mẫu "nhìn" được nhiều lô hơn: X trải ra nhiều giá trị hơn. Nếu K = 0 thì X = 0 chắc chắn; nếu n = N thì mẫu là cả lô và X = K chắc chắn. Nếu bạn đổi vai hai nhóm (đếm số sản phẩm TỐT thay vì LỖI) thì chỉ cần đổi K thành N − K và x thành n − x: công thức giữ nguyên dạng.</p>
<p>Ví dụ dùng ngay kết quả của chương trình 01: N = 10, K = 3, n = 4, x = 2 ⇒ C(3, 2)·C(7, 2) = 3·21 = 63 mẫu thuận lợi trên C(10, 4) = 210 mẫu, 63/210 = 0.3000: <em>chính là con số 63 mà chương trình đếm vét cạn đã tìm ra</em>.</p>

<h3>3. Trung bình và phương sai: μ = np, và σ² nhỏ hơn nhị thức nhờ hệ số (N − n)/(N − 1)</h3>
<div class="formula"><span class="lbl">Trung bình và phương sai siêu bội (Montgomery 3.8)</span>p = K / N<br>μ = E(X) = n · p<br>σ² = V(X) = n · p · (1 − p) · (N − n) / (N − 1)</div>
<ul>
<li><strong>p = K/N</strong>: tỷ lệ nhóm K trong lô. <strong>μ = np</strong>: trung bình số phần tử nhóm K trong mẫu (cùng công thức với nhị thức).</li>
<li><strong>np(1 − p)</strong>: phương sai nhị thức. <strong>(N − n)/(N − 1)</strong>: hệ số hiệu chỉnh tổng thể hữu hạn, nằm trong [0, 1], nhân vào để phản ánh rằng bốc không hoàn lại ít "ngẫu nhiên hơn" bốc có hoàn lại.</li>
<li><strong>Độ lệch chuẩn</strong> σ = √σ², nhớ lấy căn ở bước cuối nếu đề hỏi σ.</li>
</ul>
<p><strong>Vì sao μ = np?</strong> Chương trình 01 cho thấy mỗi lần bốc đều lỗi với xác suất K/N = 0.3. Viết X = (lần 1 lỗi?) + (lần 2 lỗi?) + … + (lần n lỗi?), mỗi số hạng là 1 nếu lỗi, 0 nếu không, và kỳ vọng mỗi số hạng là K/N. Kỳ vọng của một tổng bằng tổng các kỳ vọng — <em>không cần độc lập</em> — nên E(X) = n·K/N = np. Với lô 10, K = 3, n = 4: μ = 4·0.3 = 1.2, đúng trung bình của 210 mẫu.</p>
<p><strong>Vì sao phương sai nhỏ hơn?</strong> Nếu độc lập, phương sai của tổng là n·p(1 − p). Nhưng bốc không hoàn lại tạo <em>tương quan âm</em>: lần 1 đã lấy ra một sản phẩm lỗi thì lô còn ít lỗi hơn, lần sau khó lỗi hơn (2/9 thay vì 3/10). Hai số hạng "bù trừ" nhau nên tổng dao động ít hơn. Con số chính xác: hiệp phương sai giữa hai lần bốc bất kỳ là −p(1 − p)/(N − 1), và V(X) = np(1 − p) + n(n − 1)·[−p(1 − p)/(N − 1)] = np(1 − p)·(N − n)/(N − 1). Chương trình 14 kiểm điều này bằng đếm vét cạn:</p>
<pre><code class="language-python"># Vi sao phuong sai co he so (N - n)/(N - 1)? Kiem bang liet ke: N = 10, K = 3, n = 4
from itertools import combinations
from math import comb
N, K, n = 10, 3, 4
p = K / N
mau_tat_ca = list(combinations(range(N), n))
loi = {0, 1, 2}
xs = [len(loi &amp; set(m)) for m in mau_tat_ca]
mean = sum(xs) / len(xs)
var = sum((x - mean) ** 2 for x in xs) / len(xs)
print(f"Liet ke {len(xs)} mau: E(X) = {mean:.4f}  V(X) = {var:.4f}")
print(f"Cong thuc: n*p = {n * p:.4f}  n*p*(1-p)*(N-n)/(N-1) = {n * p * (1 - p) * (N - n) / (N - 1):.4f}")
# Hiep phuong sai giua hai lan boc
cov = -p * (1 - p) / (N - 1)
print(f"Hiep phuong sai hai lan boc = -p(1-p)/(N-1) = {cov:.4f}")
print(f"V(X) = n*p*(1-p) + n*(n-1)*cov = {n * p * (1 - p):.4f} + {n * (n - 1) * cov:.4f} = {n * p * (1 - p) + n * (n - 1) * cov:.4f}")</code></pre>
<div class="out">Liet ke 210 mau: E(X) = 1.2000  V(X) = 0.5600
Cong thuc: n*p = 1.2000  n*p*(1-p)*(N-n)/(N-1) = 0.5600
Hiep phuong sai hai lan boc = -p(1-p)/(N-1) = -0.0233
V(X) = n*p*(1-p) + n*(n-1)*cov = 0.8400 + -0.2800 = 0.5600</div>
<p>Cả ba cách (liệt kê, công thức, hiệp phương sai) cho V(X) = 0.5600. Bảng dưới (chương trình 07) cho thấy hệ số hiệu chỉnh thay đổi thế nào khi n tăng trong lô N = 100:</p>
<pre><code class="language-python"># He so hieu chinh tong the huu han (N - n)/(N - 1)
print("N=100: n   (N-n)/(N-1)   sigma^2 = n*p*(1-p)*he so   (p = 0.3)")
N = 100
p = 0.3
for n in [1, 5, 10, 20, 50, 90, 100]:
    fpc = (N - n) / (N - 1)
    print(f"        {n:&lt;4} {fpc:&lt;13.4f} {n * p * (1 - p) * fpc:.4f}")
print("n = 1: bernoulli, sigma^2 = p(1-p) =", round(p * (1 - p), 4))
print("n = N: lay het lo, X = K chac chan, sigma^2 = 0")</code></pre>
<div class="out">N=100: n   (N-n)/(N-1)   sigma^2 = n*p*(1-p)*he so   (p = 0.3)
        1    1.0000        0.2100
        5    0.9596        1.0076
        10   0.9091        1.9091
        20   0.8081        3.3939
        50   0.5051        5.3030
        90   0.1010        1.9091
        100  0.0000        0.0000
n = 1: bernoulli, sigma^2 = p(1-p) = 0.21
n = N: lay het lo, X = K chac chan, sigma^2 = 0</div>
<p><strong>Nếu… thì sao?</strong> (1) n = 1: hệ số = 1, phương sai = p(1 − p): chỉ một lần bốc nên là Bernoulli. (2) n nhỏ so với N (n = 5): hệ số 0.9596 ≈ 1, gần như không khác nhị thức. (3) n = N: hệ số = 0, σ² = 0 — bốc hết cả lô thì X = K chắc chắn, không còn gì ngẫu nhiên. (4) Đối xứng: n = 10 và n = 90 cùng cho 1.9091, vì bốc 90 phần tử cũng là chọn 10 phần tử để "để lại".</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — viết sai hệ số hiệu chỉnh.</strong> Hệ số là <strong>(N − n)/(N − 1)</strong>, không phải (N − n)/N hay N/(N − n). Kiểm nhanh: n = 1 phải ra hệ số 1 (đúng: (N − 1)/(N − 1) = 1) và n = N phải ra 0. Với (N − n)/N thì n = 1 cho (N − 1)/N ≠ 1, sai. Với N = 60, K = 15, n = 8: đúng là 1.3220, còn dùng (N − n)/N ra 1.3000 — số nhiễu hay xuất hiện ở phương án trắc nghiệm.</p></div>

<h3>4. Khi nào được xấp xỉ bằng nhị thức: khi mẫu nhỏ so với lô (n/N nhỏ)</h3>
<p>Nếu lô rất lớn so với mẫu thì bốc một vài phần tử gần như không đổi tỷ lệ còn lại: 1 000 000 sản phẩm bỏ đi 10 cái, tỷ lệ lỗi gần như còn nguyên. Khi đó lần bốc sau gần như độc lập với lần trước và siêu bội ≈ nhị thức với <strong>n lần thử, p = K/N</strong>. Bảng dưới giữ p = 0.2, n = 10 và cho N lớn dần (cột cuối: chênh lệch lớn nhất giữa hai PMF trên mọi x):</p>
<pre><code class="language-python"># Khi nao sieu boi xap xi nhi thuc? Co dinh p = 0.2, n = 10, doi N
from math import comb
def sb(x, N, K, n):
    return comb(K, x) * comb(N - K, n - x) / comb(N, n)
def nt(x, n, p):
    return comb(n, x) * p ** x * (1 - p) ** (n - x)
n, p = 10, 0.2
print("N      n/N     P(X=2) sieu boi   P(X=2) nhi thuc   V sieu boi   V nhi thuc   sai lech toi da")
for N in [15, 20, 30, 50, 100, 500, 5000]:
    K = round(N * p)
    gioi_han = range(0, n + 1)
    sai = max(abs(sb(x, N, K, n) - nt(x, n, p)) for x in gioi_han)
    v_sb = n * p * (1 - p) * (N - n) / (N - 1)
    v_nt = n * p * (1 - p)
    print(f"{N:&lt;6} {n / N:&lt;7.3f} {sb(2, N, K, n):&lt;17.4f} {nt(2, n, p):&lt;17.4f} {v_sb:&lt;12.4f} {v_nt:&lt;12.4f} {sai:.4f}")</code></pre>
<div class="out">N      n/N     P(X=2) sieu boi   P(X=2) nhi thuc   V sieu boi   V nhi thuc   sai lech toi da
15     0.667   0.4945            0.3020            0.5714       1.6000       0.1925
20     0.500   0.4180            0.3020            0.8421       1.6000       0.1160
30     0.333   0.3672            0.3020            1.1034       1.6000       0.0652
50     0.200   0.3369            0.3020            1.3061       1.6000       0.0349
100    0.100   0.3182            0.3020            1.4545       1.6000       0.0162
500    0.020   0.3051            0.3020            1.5711       1.6000       0.0031
5000   0.002   0.3023            0.3020            1.5971       1.6000       0.0003</div>
<p><strong>Đọc bảng.</strong> N = 15 (n/N ≈ 0.667): chênh 0.19, nhị thức "sai nặng", phương sai thật 0.5714 so với 1.6000. N = 100 (n/N = 0.1): P(X = 2) là 0.3182 vs 0.3020, chênh lệch nhỏ nhưng vẫn thấy được. N = 500 (n/N = 0.02): 0.3051 vs 0.3020, hệ số hiệu chỉnh 0.9820, xấp xỉ tốt. N = 5000: gần như trùng khớp.</p>
<p><strong>Quy ước thực hành:</strong> nhiều sách coi xấp xỉ chấp nhận được khi n/N ≤ 0.05 (một số sách dùng 0.1). Trong đề thi, hãy tính đúng theo siêu bội nếu máy tính tính nổi C(N, n); chỉ dùng nhị thức khi đề <em>ghi rõ</em> "approximate"/"use the binomial approximation" hoặc cho p và n mà không cho N.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Câu hỏi 1</span><span class="lz-t">Số lần thử n cố định, đếm thành công?</span><span class="lz-d">Nếu không (chờ đến lần thành công) ⇒ hình học / nhị thức âm (bài 3.6).</span></div>
<div class="lz-step"><span class="lz-k">Câu hỏi 2</span><span class="lz-t">Bốc có hoàn lại hoặc lô vô hạn / rất lớn?</span><span class="lz-d">Có ⇒ nhị thức, p không đổi (bài 3.5).</span></div>
<div class="lz-step"><span class="lz-k">Câu hỏi 3</span><span class="lz-t">Bốc không hoàn lại từ lô hữu hạn N, K phần tử nhóm cần đếm?</span><span class="lz-d">Có ⇒ <strong>siêu bội</strong> (bài này).</span></div>
<div class="lz-step"><span class="lz-k">Câu hỏi 4</span><span class="lz-t">n/N nhỏ và đề cho phép xấp xỉ?</span><span class="lz-d">Có ⇒ nhị thức với p = K/N cho kết quả gần đúng; ngược lại giữ siêu bội.</span></div>
</div>
<p><strong>Mô phỏng để thấy tận mắt</strong> (chương trình 08 ở mục 🐍 bên dưới): bốc 100 000 lần lô 20 điện thoại có 6 lỗi, n = 5, một lần có hoàn lại, một lần không hoàn lại, và so với hai công thức.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — xấp xỉ nhị thức khi lô quá nhỏ.</strong> Lô 15 phần tử, mẫu 10 mà dùng nhị thức là sai nặng (bảng trên: chênh tới 0.19). Quy tắc: tính n/N trước; nếu không nhỏ (hơn 0.1) thì dùng đúng siêu bội. Ngược lại, nếu đề không cho N (chỉ cho p và n) thì không có siêu bội để tính, hãy dùng nhị thức.</p></div>

<h3>✍ Ví dụ tính tay</h3>
<p><strong>Ví dụ 1 (dễ).</strong> Trong 12 bài nộp có 5 bài có lỗi. Giảng viên chấm ngẫu nhiên 4 bài (mỗi bài chấm một lần). Xác suất trong 4 bài đó có <strong>đúng 2</strong> bài lỗi?</p>
<ul>
<li><strong>Nhận diện:</strong> "chấm ngẫu nhiên 4 bài", mỗi bài một lần ⇒ không hoàn lại; lô hữu hạn có hai nhóm ⇒ siêu bội. "đúng 2" ⇒ x = 2.</li>
<li><strong>Gạch số:</strong> N = 12, K = 5, n = 4, x = 2.</li>
<li>f(2) = C(5, 2)·C(7, 2) / C(12, 4).</li>
<li>C(5, 2) = 10; C(7, 2) = 21; C(12, 4) = 12·11·10·9 / (4·3·2·1) = 11880/24 = 495.</li>
<li>f(2) = 10·21/495 = 210/495 = 14/33 ≈ <strong>0.4242</strong>.</li>
<li><strong>Kết luận:</strong> khoảng 42.42% khả năng mẫu chấm có đúng 2 bài lỗi, và đây cũng là kết quả có khả năng nhất.</li>
</ul>
<pre><code class="language-python"># Vi du 1: 12 bai nop, 5 bai co loi; giang vien cham ngau nhien 4 bai (khong hoan lai)
from math import comb
N, K, n = 12, 5, 4
def f(x):
    return comb(K, x) * comb(N - K, n - x) / comb(N, n)
print(f"C({N},{n}) = {comb(N, n)}")
print(f"C({K},2) = {comb(K, 2)}  C({N - K},{n - 2}) = {comb(N - K, n - 2)}")
print(f"P(X = 2) = {comb(K, 2) * comb(N - K, n - 2)}/{comb(N, n)} = {f(2):.4f}")
print("Ca bang phan phoi:")
for x in range(0, min(K, n) + 1):
    print(f"  P(X = {x}) = {f(x):.4f}")
print(f"Tong = {sum(f(x) for x in range(0, 5)):.4f}")</code></pre>
<div class="out">C(12,4) = 495
C(5,2) = 10  C(7,2) = 21
P(X = 2) = 210/495 = 0.4242
Ca bang phan phoi:
  P(X = 0) = 0.0707
  P(X = 1) = 0.3535
  P(X = 2) = 0.4242
  P(X = 3) = 0.1414
  P(X = 4) = 0.0101
Tong = 1.0000</div>
<p><strong>Ví dụ 2 (lô hàng, "ít nhất").</strong> Một lô 20 điện thoại có 6 chiếc lỗi. Kiểm tra ngẫu nhiên 5 chiếc (không hoàn lại). Tính xác suất (a) có ít nhất 1 chiếc lỗi; (b) có nhiều nhất 1 chiếc lỗi.</p>
<ul>
<li><strong>Nhận diện:</strong> "at least one" ⇒ dùng phần bù P(X ≥ 1) = 1 − f(0). "at most one" ⇒ f(0) + f(1). N = 20, K = 6, n = 5.</li>
<li>C(20, 5) = 15504. f(0) = C(6, 0)·C(14, 5) / 15504 = 2002/15504 ≈ 0.1291.</li>
<li>f(1) = C(6, 1)·C(14, 4) / 15504 = 6·1001/15504 = 6006/15504 ≈ 0.3874.</li>
<li>(a) P(X ≥ 1) = 1 − 0.1291 = <strong>0.8709</strong>.</li>
<li>(b) P(X ≤ 1) = 0.1291 + 0.3874 = <strong>0.5165</strong>.</li>
<li><strong>Kết luận:</strong> chỉ kiểm 5 chiếc đã gần 87% khả năng thấy ít nhất một chiếc lỗi; nhưng "nhiều nhất 1 chiếc lỗi" cũng có xác suất hơn 50%, nên lô này khó bị bắt "quả tang" chắc chắn.</li>
</ul>
<pre><code class="language-python"># Vi du 2: lo 20 dien thoai, 6 chiec loi; kiem tra ngau nhien 5 chiec
from math import comb
N, K, n = 20, 6, 5
def f(x):
    return comb(K, x) * comb(N - K, n - x) / comb(N, n)
tong = comb(N, n)
print(f"C(20,5) = {tong}")
print(f"P(X = 0) = C(14,5)/C(20,5) = {comb(14, 5)}/{tong} = {f(0):.4f}")
print(f"P(X = 1) = C(6,1)*C(14,4)/C(20,5) = {comb(6, 1) * comb(14, 4)}/{tong} = {f(1):.4f}")
print(f"P(X &gt;= 1) = 1 - P(X = 0) = {1 - f(0):.4f}")
print(f"P(X &lt;= 1) = P(0) + P(1) = {f(0) + f(1):.4f}")
print(f"P(X &gt;= 2) = 1 - P(X &lt;= 1) = {1 - f(0) - f(1):.4f}")
print(f"P(1 &lt;= X &lt;= 3) = {f(1) + f(2) + f(3):.4f}")</code></pre>
<div class="out">C(20,5) = 15504
P(X = 0) = C(14,5)/C(20,5) = 2002/15504 = 0.1291
P(X = 1) = C(6,1)*C(14,4)/C(20,5) = 6006/15504 = 0.3874
P(X &gt;= 1) = 1 - P(X = 0) = 0.8709
P(X &lt;= 1) = P(0) + P(1) = 0.5165
P(X &gt;= 2) = 1 - P(X &lt;= 1) = 0.4835
P(1 &lt;= X &lt;= 3) = 0.8569</div>
<p><strong>Ví dụ 3 (xổ số).</strong> Một trò xổ số kiểu "chọn 6 số trong 45 số" (ví dụ để tính; bạn tự đọc luật của nhà tổ chức): máy rút ngẫu nhiên 6 số thắng, không hoàn lại, bạn chọn 6 số. Tính xác suất bạn trúng đúng 3 số, trúng ít nhất 3 số, và trúng cả 6 số.</p>
<ul>
<li><strong>Nhận diện:</strong> coi 45 số là lô N = 45, trong đó K = 6 số thắng; "mẫu" là 6 số bạn chọn, n = 6. Hoán đổi vai máy/bạn cho cùng phân phối, nên không phụ thuộc cách nghĩ.</li>
<li>C(45, 6) = 8145060.</li>
<li>Đúng 3 số: f(3) = C(6, 3)·C(39, 3) / C(45, 6) = 20·9139/8145060 = 182780/8145060 ≈ <strong>0.0224</strong>.</li>
<li>Ít nhất 3 số: f(3) + f(4) + f(5) + f(6) ≈ 0.022441 + 0.001365 + 0.000029 + 0.0000001 ≈ <strong>0.0238</strong>.</li>
<li>Cả 6 số: f(6) = C(6, 6)·C(39, 0) / C(45, 6) = 1/8145060 ≈ 0.00000012.</li>
<li>Kiểm trung bình: μ = n·K/N = 6·6/45 = 0.8 số trúng.</li>
<li><strong>Kết luận:</strong> trúng 3 số trở lên chỉ khoảng 2.38%, trúng cả 6 số là 1 trên hơn 8 triệu.</li>
</ul>
<pre><code class="language-python"># Vi du 3: xo so chon 6 so trong 45 so; ve cua ban chon 6 so; kho xo ra 6 so thang
from math import comb
N, K, n = 45, 6, 6   # N = 45 so; K = 6 so thang; n = 6 so ban chon
def f(x):
    return comb(K, x) * comb(N - K, n - x) / comb(N, n)
print(f"C(45,6) = {comb(N, n)}")
for x in range(0, 7):
    print(f"P(trung dung {x} so) = C(6,{x})*C(39,{6 - x})/C(45,6) = {comb(K, x) * comb(N - K, n - x)}/{comb(N, n)} = {f(x):.6f}")
print(f"P(trung it nhat 3 so) = {sum(f(x) for x in range(3, 7)):.6f}")
print(f"P(trung it nhat 1 so) = {1 - f(0):.4f}")
print(f"P(trung dung 6 so) = 1/{comb(N, n)}")
print(f"Ky vong so so trung = n*K/N = {n * K / N:.4f}")</code></pre>
<div class="out">C(45,6) = 8145060
P(trung dung 0 so) = C(6,0)*C(39,6)/C(45,6) = 3262623/8145060 = 0.400565
P(trung dung 1 so) = C(6,1)*C(39,5)/C(45,6) = 3454542/8145060 = 0.424127
P(trung dung 2 so) = C(6,2)*C(39,4)/C(45,6) = 1233765/8145060 = 0.151474
P(trung dung 3 so) = C(6,3)*C(39,3)/C(45,6) = 182780/8145060 = 0.022441
P(trung dung 4 so) = C(6,4)*C(39,2)/C(45,6) = 11115/8145060 = 0.001365
P(trung dung 5 so) = C(6,5)*C(39,1)/C(45,6) = 234/8145060 = 0.000029
P(trung dung 6 so) = C(6,6)*C(39,0)/C(45,6) = 1/8145060 = 0.000000
P(trung it nhat 3 so) = 0.023834
P(trung it nhat 1 so) = 0.5994
P(trung dung 6 so) = 1/8145060
Ky vong so so trung = n*K/N = 0.8000</div>
<p><strong>Ví dụ 4 (ngang đề FE: trung bình, phương sai và so sánh nhị thức).</strong> Một lô N = 200 chi tiết có K = 30 chi tiết lỗi. Lấy ngẫu nhiên n = 12 chi tiết không hoàn lại; X là số chi tiết lỗi trong mẫu. Tính μ, σ², σ, rồi P(X = 2) và so với xấp xỉ nhị thức.</p>
<ul>
<li><strong>Nhận diện:</strong> "without replacement" ⇒ siêu bội, N = 200, K = 30, n = 12; p = K/N = 30/200 = 0.15.</li>
<li>μ = np = 12·0.15 = <strong>1.8</strong>.</li>
<li>Hệ số hiệu chỉnh: (N − n)/(N − 1) = 188/199 ≈ 0.9447.</li>
<li>σ² = 12·0.15·0.85·0.9447 = 1.53·0.9447 ≈ <strong>1.4454</strong>. (Nhị thức sẽ cho 1.53.)</li>
<li>σ = √1.4454 ≈ <strong>1.2023</strong>.</li>
<li>P(X = 2) = C(30, 2)·C(170, 10) / C(200, 12) = 435·4241922417794061 / 6107693672247476400 ≈ <strong>0.3021</strong> (số lớn: dùng máy tính hoặc Python).</li>
<li>Xấp xỉ nhị thức: C(12, 2)(0.15)²(0.85)<sup>10</sup> ≈ 0.2924. Chênh khoảng 0.0097 vì n/N = 0.06.</li>
<li><strong>Kết luận:</strong> trung bình 1.8 chi tiết lỗi/mẫu; P(X ≥ 2) = 0.5631 (nhị thức: 0.5565). Với n/N = 0.06 đáp án đề thi sẽ chọn siêu bội nếu đề nói "without replacement".</li>
</ul>
<pre><code class="language-python"># Vi du 4: lo N = 200 chi tiet, K = 30 loi, lay n = 12; so sanh sieu boi va nhi thuc
from math import comb, sqrt
N, K, n = 200, 30, 12
p = K / N
def sb(x):
    return comb(K, x) * comb(N - K, n - x) / comb(N, n)
def nt(x):
    return comb(n, x) * p ** x * (1 - p) ** (n - x)
mu = n * p
fpc = (N - n) / (N - 1)
var = n * p * (1 - p) * fpc
print(f"p = K/N = {p:.4f}")
print(f"C(30,2) = {comb(30, 2)}  C(170,10) = {comb(170, 10)}  C(200,12) = {comb(200, 12)}")
print(f"mu = n*p = {mu:.4f}")
print(f"he so hieu chinh (N-n)/(N-1) = {fpc:.4f}")
print(f"V(X) = n*p*(1-p)*(N-n)/(N-1) = {var:.4f}   sigma = {sqrt(var):.4f}")
print(f"n*p*(1-p) (nhi thuc) = {n * p * (1 - p):.4f}")
print(f"P(X = 2) sieu boi = {sb(2):.4f}   nhi thuc = {nt(2):.4f}")
print(f"P(X &gt;= 2) sieu boi = {1 - sb(0) - sb(1):.4f}   nhi thuc = {1 - nt(0) - nt(1):.4f}")
# Kiem lai trung binh va phuong sai tu dinh nghia
m = sum(x * sb(x) for x in range(0, n + 1))
v = sum((x - m) ** 2 * sb(x) for x in range(0, n + 1))
print(f"Tu dinh nghia: E(X) = {m:.4f}  V(X) = {v:.4f}")</code></pre>
<div class="out">p = K/N = 0.1500
C(30,2) = 435  C(170,10) = 4241922417794061  C(200,12) = 6107693672247476400
mu = n*p = 1.8000
he so hieu chinh (N-n)/(N-1) = 0.9447
V(X) = n*p*(1-p)*(N-n)/(N-1) = 1.4454   sigma = 1.2023
n*p*(1-p) (nhi thuc) = 1.5300
P(X = 2) sieu boi = 0.3021   nhi thuc = 0.2924
P(X &gt;= 2) sieu boi = 0.5631   nhi thuc = 0.5565
Tu dinh nghia: E(X) = 1.8000  V(X) = 1.4454</div>
<p>Lưu ý làm tròn: trong tính tay ta làm tròn hệ số hiệu chỉnh về 0.9447 và nhân 1.53·0.9447 = 1.4454. Python giữ nhiều chữ số hơn nhưng in ra cùng 1.4454, nên không có chênh.</p>

<h3>🐍 Kiểm bằng Python</h3>
<p>Chương trình tổng hợp dưới đây <em>cho thấy</em> khái niệm: lô 20 điện thoại có 6 lỗi, bốc 5 chiếc 100 000 lần bằng <code>random.sample</code> (không hoàn lại) và <code>random.choices</code> (có hoàn lại), rồi so tần suất với siêu bội và nhị thức. <code>random.seed(291)</code> giữ cho kết quả lặp lại. Lưu thành <code>08-mo-phong.py</code>, chạy <code>python3 08-mo-phong.py</code> (Mac) hoặc <code>py 08-mo-phong.py</code> (Windows).</p>
<pre><code class="language-python"># Mo phong Monte Carlo: boc co hoan lai (nhi thuc) va khong hoan lai (sieu boi), lo N = 20, K = 6, n = 5
import random
from math import comb
random.seed(291)
N, K, n = 20, 6, 5
lo = [1] * K + [0] * (N - K)   # 1 = loi, 0 = tot
SO_LAN = 100000
dem_khong = [0] * (n + 1)
dem_co = [0] * (n + 1)
for _ in range(SO_LAN):
    dem_khong[sum(random.sample(lo, n))] += 1     # khong hoan lai
    dem_co[sum(random.choices(lo, k=n))] += 1     # co hoan lai
p = K / N
print("x  khong hoan lai  ly thuyet sieu boi   co hoan lai  ly thuyet nhi thuc")
for x in range(n + 1):
    sb = comb(K, x) * comb(N - K, n - x) / comb(N, n)
    nt = comb(n, x) * p ** x * (1 - p) ** (n - x)
    print(f"{x}  {dem_khong[x] / SO_LAN:&lt;16.4f} {sb:&lt;20.4f} {dem_co[x] / SO_LAN:&lt;14.4f} {nt:.4f}")
tb = sum(x * c for x, c in enumerate(dem_khong)) / SO_LAN
pv = sum((x - tb) ** 2 * c for x, c in enumerate(dem_khong)) / SO_LAN
tb2 = sum(x * c for x, c in enumerate(dem_co)) / SO_LAN
pv2 = sum((x - tb2) ** 2 * c for x, c in enumerate(dem_co)) / SO_LAN
print(f"Khong hoan lai: trung binh = {tb:.4f}  phuong sai = {pv:.4f}  ly thuyet: {n * p:.4f} va {n * p * (1 - p) * (N - n) / (N - 1):.4f}")
print(f"Co hoan lai   : trung binh = {tb2:.4f}  phuong sai = {pv2:.4f}  ly thuyet: {n * p:.4f} va {n * p * (1 - p):.4f}")</code></pre>
<div class="out">x  khong hoan lai  ly thuyet sieu boi   co hoan lai  ly thuyet nhi thuc
0  0.1292           0.1291               0.1684         0.1681
1  0.3883           0.3874               0.3602         0.3601
2  0.3522           0.3522               0.3088         0.3087
3  0.1168           0.1174               0.1320         0.1323
4  0.0131           0.0135               0.0280         0.0283
5  0.0004           0.0004               0.0024         0.0024
Khong hoan lai: trung binh = 1.4973  phuong sai = 0.8250  ly thuyet: 1.5000 va 0.8289
Co hoan lai   : trung binh = 1.4982  phuong sai = 1.0481  ly thuyet: 1.5000 va 1.0500</div>
<p><strong>Đọc kết quả:</strong> cột "không hoàn lại" khớp cột "siêu bội" tới chữ số thứ ba (0.3522 và 0.3522, 0.1292 và 0.1291), còn cột "có hoàn lại" khớp nhị thức. Hai phân phối cùng trung bình 1.5 nhưng <strong>phương sai khác nhau</strong>: 0.8250 ≈ 0.8289 (siêu bội) so với 1.0481 ≈ 1.0500 (nhị thức), đúng hệ số (N − n)/(N − 1) = 15/19 ≈ 0.7895. Chú ý: giá trị mô phỏng dao động quanh lý thuyết vài phần nghìn, bình thường với 100 000 lần.</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p><strong>(a) Các dạng câu của phần này trong PT/FE</strong> (rút từ đề thật, nói định tính): (1) câu <em>tập giá trị</em>: "determine the range of the random variable … in a sample of n selected without replacement from the batch" — đáp là các số nguyên từ giá trị nhỏ nhất đến lớn nhất có thể (nhớ giới hạn dưới có thể &gt; 0); (2) <em>đúng x phần tử mỗi nhóm</em>: một nhóm người có a người nhóm máu O và b người nhóm máu A, chọn ngẫu nhiên n, hỏi xác suất có đúng một số lượng cho trước mỗi loại — dùng C(K, x)C(N − K, n − x)/C(N, n); (3) <em>"ít nhất / nhiều nhất"</em> bằng phần bù hoặc cộng vài số hạng; (4) trung bình/phương sai/độ lệch chuẩn với hệ số (N − n)/(N − 1); (5) chọn phân phối: nhị thức (có hoàn lại hoặc lô lớn) hay siêu bội (không hoàn lại, lô nhỏ).</p>
<p><strong>⚠ Một biến thể của câu tập giá trị KHÔNG phải siêu bội.</strong> Đề thật: "lô 500 chi tiết, 15 hỏng, chọn lần lượt không hoàn lại cho đến khi gặp chi tiết hỏng đầu tiên, tìm miền giá trị của số chi tiết đã chọn". Ở đây cỡ mẫu n <em>không cố định</em>, nên đừng áp công thức max{0, n + K − N} … min{K, n}. Đây là dạng "chờ thành công đầu tiên, không hoàn lại": tốt nhất là chi tiết hỏng ra ngay lần đầu (X = 1); xấu nhất là bốc hết 500 − 15 = 485 chi tiết tốt trước, chi tiết hỏng ra ở lần thứ 486. Vậy X ∈ {1, 2, …, N − K + 1} = {1, …, 486}. Mẹo phân biệt: đề cố định n rồi đếm số hỏng ⇒ siêu bội; đề đếm số lần bốc tới khi gặp hỏng đầu tiên ⇒ dạng thời gian chờ này (kiểm trong <code>15-cho-dau-tien.py</code>: miền 1..486, tổng xác suất bằng 1).</p>
<p><strong>Từ khoá báo hiệu trong đề:</strong> "without replacement", "a batch/lot/box/group of N … contains K …", "selected at random", "sample of n", "exactly", "at least one", "range / possible values".</p>
<p><strong>(b) Câu trắc nghiệm kiểu đề thật</strong> (số khác đề thật; <code>09-de.py</code> kiểm mọi đáp số, phần dưới).</p>
<p><strong>Câu 1.</strong> A box has 15 chips, of which 4 are defective. A sample of 5 chips is selected at random without replacement. P(exactly 1 defective chip in the sample) = ? &nbsp;A. 0.3856 &nbsp; B. 0.8462 &nbsp; C. 0.4396 &nbsp; D. 0.6154.<br><strong>Đáp án C.</strong> C(4, 1)·C(11, 4)/C(15, 5) = 4·330/3003 = 1320/3003 ≈ 0.4396. <em>Nhiễu:</em> A = 0.3856 là nhị thức C(5, 1)(4/15)(11/15)⁴, dùng sai vì đề ghi "without replacement" với lô nhỏ; B = 0.8462 = P(X ≥ 1), tính "ít nhất 1" thay vì "đúng 1"; D = 0.6154 = C(4, 1)·C(11, 5)/C(15, 5), viết nhầm n − x = 5 thay vì 4 (tổng ở dưới 1 + 5 = 6 ≠ n = 5).</p>
<p><strong>Câu 2.</strong> In a lot of N = 60 parts, K = 15 are nonconforming. A sample of n = 8 parts is selected without replacement. X is the number of nonconforming parts in the sample. V(X) = ? &nbsp;A. 1.5000 &nbsp; B. 1.3220 &nbsp; C. 1.1498 &nbsp; D. 2.0000.<br><strong>Đáp án B.</strong> p = 15/60 = 0.25; V = 8·0.25·0.75·(60 − 8)/(60 − 1) = 1.5·52/59 = 1.5·0.8814 ≈ 1.3220. <em>Nhiễu:</em> A = 1.5000 = np(1 − p), quên hệ số hiệu chỉnh (nhị thức); C = 1.1498 = σ, đề hỏi phương sai chứ không phải độ lệch chuẩn; D = 2.0000 = np, đó là trung bình.</p>
<p><strong>Câu 3.</strong> A lottery has 20 numbers, 4 of which are winning. You choose 4 numbers (all different). The probability that exactly 2 of your numbers are winning is: &nbsp;A. 0.1536 &nbsp; B. 0.1620 &nbsp; C. 0.0248 &nbsp; D. 0.1486.<br><strong>Đáp án D.</strong> N = 20, K = 4, n = 4, x = 2: C(4, 2)·C(16, 2)/C(20, 4) = 6·120/4845 = 720/4845 ≈ 0.1486. <em>Nhiễu:</em> A = 0.1536 = C(4, 2)(0.2)²(0.8)², nhị thức coi như có hoàn lại; B = 0.1620 = P(X ≥ 2) (cộng cả 3 và 4 số); C = 0.0248 = C(16, 2)/C(20, 4), quên nhân C(4, 2) cách chọn 2 số thắng.</p>
<p><strong>Câu 4.</strong> A bag has 7 red and 5 blue balls. Three balls are drawn at random without replacement. P(at least 2 red) = ? &nbsp;A. 0.6364 &nbsp; B. 0.6238 &nbsp; C. 0.4773 &nbsp; D. 0.1591.<br><strong>Đáp án A.</strong> N = 12, K = 7 (đỏ), n = 3: f(2) + f(3) = [C(7, 2)·C(5, 1) + C(7, 3)]/C(12, 3) = (105 + 35)/220 = 140/220 ≈ 0.6364. <em>Nhiễu:</em> B = 0.6238 là nhị thức với p = 7/12 (rất gần, hấp dẫn nhưng sai vì không hoàn lại); C = 0.4773 = chỉ P(X = 2), quên "ít nhất"; D = 0.1591 = chỉ P(X = 3).</p>
<p><strong>Câu 5.</strong> A box has 10 devices: 7 good and 3 bad. A sample of 6 devices is selected without replacement. X is the number of good devices in the sample. The range of X is: &nbsp;A. 0 to 6 &nbsp; B. 3 to 6 &nbsp; C. 3 to 7 &nbsp; D. 0 to 3.<br><strong>Đáp án B.</strong> Chỉ có 3 thiết bị hỏng nên trong 6 thiết bị bốc ra ít nhất 6 − 3 = 3 thiết bị tốt (công thức: x ≥ n + K − N = 6 + 7 − 10 = 3), và nhiều nhất min(7, 6) = 6. <em>Nhiễu:</em> A = 0 đến 6, quên giới hạn dưới có thể &gt; 0 (P(X = 2) thật ra bằng 0); C = 3 đến 7, lấy cận trên là K mà quên n = 6; D = 0 đến 3 là tập giá trị của số thiết bị <em>hỏng</em>, trong khi đề hỏi số thiết bị <em>tốt</em>.</p>
<p><strong>Câu 6.</strong> In a population of N = 100 items, K = 40 are of type A. A sample of n = 20 is selected without replacement. The standard deviation of X (the number of type-A items in the sample) is: &nbsp;A. 3.8788 &nbsp; B. 2.1909 &nbsp; C. 1.9695 &nbsp; D. 1.9596.<br><strong>Đáp án C.</strong> p = 0.4; V = 20·0.4·0.6·(80/99) = 4.8·0.8081 ≈ 3.8788; σ = √3.8788 ≈ 1.9695. <em>Nhiễu:</em> A = 3.8788 = V, chưa lấy căn; B = 2.1909 = √(np(1 − p)), quên hệ số hiệu chỉnh; D = 1.9596 dùng (N − n)/N = 0.8 thay vì (N − n)/(N − 1) — rất gần đáp án đúng nên dễ chọn nhầm.</p>
<pre><code class="language-python"># Dap so cac cau trong muc De thi hay hoi
from math import comb, sqrt
def sb(x, N, K, n):
    return comb(K, x) * comb(N - K, n - x) / comb(N, n)
# Q1: 15 chip, 4 loi, lay 5; P(X = 1)
N, K, n = 15, 4, 5
p = K / N
print(f"Q1: dung = {sb(1, N, K, n):.4f}; sai: nhi thuc = {comb(n, 1) * p * (1 - p) ** 4:.4f}; P(X&gt;=1) = {1 - sb(0, N, K, n):.4f}; C(4,1)C(11,5)/C(15,5) = {comb(4, 1) * comb(11, 5) / comb(15, 5):.4f}")
# Q2: N = 60, K = 15, n = 8; V(X)
N, K, n = 60, 15, 8
p = K / N
print(f"Q2: V = {n * p * (1 - p) * (N - n) / (N - 1):.4f}; sai: nhi thuc = {n * p * (1 - p):.4f}; E = {n * p:.4f}; sigma = {sqrt(n * p * (1 - p) * (N - n) / (N - 1)):.4f}; dung (N-n)/N: {n * p * (1 - p) * (N - n) / N:.4f}")
# Q3: xo so 20 so, 4 so thang, ban chon 4 so; P(trung dung 2 so)
N, K, n = 20, 4, 4
p = K / N
print(f"Q3: dung = {sb(2, N, K, n):.4f}; sai: nhi thuc = {comb(n, 2) * p ** 2 * (1 - p) ** 2:.4f}; P(X&gt;=2) = {sb(2, N, K, n) + sb(3, N, K, n) + sb(4, N, K, n):.4f}; C(16,2)/C(20,4) = {comb(16, 2) / comb(20, 4):.4f}")
# Q4: 7 do 5 xanh, lay 3; P(it nhat 2 do)
N, K, n = 12, 7, 3
p = K / N
dung = sb(2, N, K, n) + sb(3, N, K, n)
nt = comb(3, 2) * p ** 2 * (1 - p) + p ** 3
print(f"Q4: dung = {dung:.4f}; sai: nhi thuc = {nt:.4f}; P(X=2) = {sb(2, N, K, n):.4f}; P(X=3) = {sb(3, N, K, n):.4f}")
# Q5: tap gia tri: 10 thiet bi, 7 tot, 3 hong, lay 6; X = so thiet bi tot
N, K, n = 10, 7, 6
thap = max(0, n - (N - K))
cao = min(K, n)
print(f"Q5: X nhan {thap}..{cao}; P(X = 2) = {sb(2, N, K, n):.4f}; P(X = 3) = {sb(3, N, K, n):.4f}; tong = {sum(sb(x, N, K, n) for x in range(thap, cao + 1)):.4f}")
# Q6: N = 100, K = 40, n = 20; do lech chuan
N, K, n = 100, 40, 20
p = K / N
v = n * p * (1 - p) * (N - n) / (N - 1)
print(f"Q6: sigma = {sqrt(v):.4f}; V = {v:.4f}; sai: nhi thuc sigma = {sqrt(n * p * (1 - p)):.4f}; dung (N-n)/N: sigma = {sqrt(n * p * (1 - p) * (N - n) / N):.4f}; E = {n * p:.4f}")</code></pre>
<div class="out">Q1: dung = 0.4396; sai: nhi thuc = 0.3856; P(X&gt;=1) = 0.8462; C(4,1)C(11,5)/C(15,5) = 0.6154
Q2: V = 1.3220; sai: nhi thuc = 1.5000; E = 2.0000; sigma = 1.1498; dung (N-n)/N: 1.3000
Q3: dung = 0.1486; sai: nhi thuc = 0.1536; P(X&gt;=2) = 0.1620; C(16,2)/C(20,4) = 0.0248
Q4: dung = 0.6364; sai: nhi thuc = 0.6238; P(X=2) = 0.4773; P(X=3) = 0.1591
Q5: X nhan 3..6; P(X = 2) = 0.0000; P(X = 3) = 0.1667; tong = 1.0000
Q6: sigma = 1.9695; V = 3.8788; sai: nhi thuc sigma = 2.1909; dung (N-n)/N: sigma = 1.9596; E = 8.0000</div>
<p><strong>(c) Mẹo làm nhanh và cách tự kiểm.</strong> (1) Gạch 4 số N, K, n, x trước khi bấm máy. (2) Kiểm "tổng ở trên, tổng ở dưới": K + (N − K) = N và x + (n − x) = n. (3) Xác suất trong [0, 1]; tử số lớn hơn mẫu số thì sai (ví dụ C(4, 2)·C(16, 2)/C(20, 2) = 720/190 &gt; 1 là sai vì mẫu số phải là C(20, 4)). (4) "Ít nhất 1" ⇒ 1 − f(0). (5) Phương sai siêu bội luôn ≤ np(1 − p), nếu bạn tính ra lớn hơn thì quên hệ số hoặc nhân sai. (6) Tập giá trị: nhớ x ≥ n + K − N (mẫu lớn hơn nhóm kia thì bắt buộc chứa một số phần tử nhóm K). (7) μ = np nằm giữa giá trị nhỏ nhất và lớn nhất của X.</p>
<p><strong>(d) Bẫy hay sai:</strong> dùng nhị thức cho lô nhỏ không hoàn lại; viết C(N − K, n) thay vì C(N − K, n − x); nhầm K với n; dùng (N − n)/N thay (N − n)/(N − 1); đếm "đúng x" nhưng đề hỏi "ít nhất x"; làm tròn giữa chừng quá sớm (giữ ít nhất 4–5 chữ số ở bước trung gian).</p>

<h3>Ở công ty làm thế nào</h3>
<p><strong>Kiểm thử phần mềm và QA.</strong> Bộ kiểm thử của một dự án có 200 test case, trong đó 12 test "flaky" (lúc xanh lúc đỏ) — số giả định. Bạn chọn ngẫu nhiên n test để chạy lại nhiều lần và hỏi: bao nhiêu test thì bắt được ít nhất một test flaky với xác suất ≥ 95%? Đó là siêu bội với N = 200, K = 12: P(bắt được) = 1 − C(188, n)/C(200, n). Đây chính là ý tưởng "lấy mẫu chấp nhận" (acceptance sampling) trong kiểm soát chất lượng: kiểm một phần lô rồi quyết định nhận hay trả lô.</p>
<pre><code class="language-python"># Thuc chien: kho 200 test case (so gia dinh), 12 test flaky; chay lai ngau nhien n test, khong hoan lai
from math import comb
N, K = 200, 12
def p_bat_duoc(n):
    return 1 - comb(N - K, n) / comb(N, n)
print("n    P(bat duoc it nhat 1 test flaky)   xap xi nhi thuc 1-(1-K/N)^n")
for n in [5, 10, 15, 20, 30, 40, 50, 60]:
    print(f"{n:&lt;4} {p_bat_duoc(n):&lt;34.4f} {1 - (1 - K / N) ** n:.4f}")
n = 1
while p_bat_duoc(n) &lt; 0.95:
    n += 1
print(f"n nho nhat de P &gt;= 0.95: n = {n}  (P = {p_bat_duoc(n):.4f}; n - 1 cho {p_bat_duoc(n - 1):.4f})")
print(f"Tuy nhien so test flaky that trung binh trong mau n = {n}: {n * K / N:.4f}")</code></pre>
<div class="out">n    P(bat duoc it nhat 1 test flaky)   xap xi nhi thuc 1-(1-K/N)^n
5    0.2685                             0.2661
10   0.4693                             0.4614
15   0.6184                             0.6047
20   0.7282                             0.7099
30   0.8661                             0.8437
40   0.9370                             0.9158
50   0.9718                             0.9547
60   0.9881                             0.9756
n nho nhat de P &gt;= 0.95: n = 43  (P = 0.9502; n - 1 cho 0.9461)
Tuy nhien so test flaky that trung binh trong mau n = 43: 2.5800</div>
<p>Đọc kết quả: cần n = 43 test để có ít nhất 95% khả năng bắt được ít nhất một test flaky. Nhị thức (bảng cột phải) <em>đánh giá thấp</em> xác suất (ví dụ n = 40: thật 0.9370, nhị thức 0.9158), vì bốc không hoàn lại không bao giờ "trúng lại" cùng một test flaky nhiều lần. Công cụ thật: Python <code>random.sample(danh_sach, n)</code>; SQL PostgreSQL <code>ORDER BY random() LIMIT n</code>; Excel <code>HYPGEOM.DIST(x, n, K, N, FALSE)</code> cho f(x) và <code>TRUE</code> cho P(X ≤ x). Cùng ý tưởng: kiểm tra mẫu bản ghi dữ liệu, rà soát mẫu giao dịch để tìm lỗi, chọn người dùng thử nghiệm không lặp.</p>
<div class="note-ct">Dự án thật cuongthai.com (số giả định): giả sử có 500 bản ghi đăng ký trong bảng <code>users</code> và 20 bản ghi có email sai định dạng; bạn kiểm ngẫu nhiên 30 bản ghi. Số bản ghi sai bạn gặp trong mẫu là siêu bội N = 500, K = 20, n = 30 với μ = 30·0.04 = 1.2.</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Bốc thăm 3 giải từ 100 vé, bạn giữ 5 vé khác nhau, xác suất bạn trúng ít nhất một giải?"</strong> Trả lời: siêu bội N = 100, K = 5 (vé của bạn), n = 3: 1 − C(95, 3)/C(100, 3) ≈ 0.1440. Nhị thức xấp xỉ 1 − 0.95³ ≈ 0.1426 gần đúng vì n/N = 0.03.</li>
<li><strong>"Vì sao phương sai khi bốc không hoàn lại nhỏ hơn?"</strong> Trả lời: các lần bốc tương quan âm — bốc ra một phần tử "lỗi" làm lần sau ít khả năng lỗi — nên dao động tổng nhỏ lại theo hệ số (N − n)/(N − 1).</li>
<li><strong>"<code>random.sample</code> và <code>random.choices</code> khác nhau thế nào?"</strong> Trả lời: <code>sample</code> chọn không hoàn lại (siêu bội), <code>choices</code> chọn có hoàn lại (nhị thức). Dùng nhầm khi chọn người thắng giải sẽ cho một người trúng hai lần.</li>
</ul>
<pre><code class="language-python"># Phong van: bot thuong 3 giai cho 100 ve; ban giu 5 ve (moi ve toi da 1 giai)
from math import comb
import random
N, K, n = 100, 5, 3
print(f"P(trung it nhat 1 giai) = 1 - C(95,3)/C(100,3) = 1 - {comb(95, 3)}/{comb(100, 3)} = {1 - comb(95, 3) / comb(100, 3):.4f}")
print(f"Xap xi nhi thuc: 1 - 0.95^3 = {1 - 0.95 ** 3:.4f}")
print(f"Mot ve don le trung giai: n/N = {n / N:.4f}")
random.seed(7)
vi = list(range(N))
cua_ban = set(range(K))
SO_LAN = 100000
trung = 0
for _ in range(SO_LAN):
    nguoi_thang = random.sample(vi, n)
    if cua_ban &amp; set(nguoi_thang):
        trung += 1
print(f"Mo phong {SO_LAN} lan: {trung / SO_LAN:.4f}")
# Neu boc CO hoan lai (cung mot ve co the trung 2 giai): xac suat khac
trung2 = 0
for _ in range(SO_LAN):
    nguoi_thang = random.choices(vi, k=n)
    if cua_ban &amp; set(nguoi_thang):
        trung2 += 1
print(f"Co hoan lai (ve co the trung nhieu giai): {trung2 / SO_LAN:.4f}  ly thuyet {1 - 0.95 ** 3:.4f}")</code></pre>
<div class="out">P(trung it nhat 1 giai) = 1 - C(95,3)/C(100,3) = 1 - 138415/161700 = 0.1440
Xap xi nhi thuc: 1 - 0.95^3 = 0.1426
Mot ve don le trung giai: n/N = 0.0300
Mo phong 100000 lan: 0.1453
Co hoan lai (ve co the trung nhieu giai): 0.1412  ly thuyet 0.1426</div>

<h3>★ Nâng cao / ngoài giáo trình (không thi)</h3>
<p><strong>Ước lượng số cá trong hồ (đánh dấu – bắt lại).</strong> Bắt K = 50 con, đánh dấu, thả lại. Lần sau bắt n = 40 con, thấy x = 8 con có dấu. Nếu cả hồ có N con thì số con có dấu trong mẫu là siêu bội theo N. Ta tìm N làm xác suất của kết quả quan sát lớn nhất (<em>hợp lý cực đại</em>, maximum likelihood): kết quả gần n·K/x = 250. <strong>Thí nghiệm uống trà của Fisher:</strong> 8 cốc, 4 cốc đổ sữa trước; người nếm chọn 4 cốc "sữa trước". Nếu đoán bừa, số cốc đoán đúng là siêu bội N = 8, K = 4, n = 4. Cách tính xác suất này chính là nền của <em>kiểm định chính xác của Fisher</em> (Fisher's exact test), dùng khi bảng 2×2 quá ít dữ liệu để dùng xấp xỉ chuẩn.</p>
<pre><code class="language-python"># Nang cao (ngoai giao trinh): (1) danh dau - bat lai uoc luong N; (2) ky thuat Fisher cho thi nghiem tra sua
from math import comb
# (1) Danh dau K = 50 con ca, tha lai, bat n = 40 con thay x = 8 con co danh dau. Uoc luong N?
K, n, x = 50, 40, 8
print("N     P(X = 8 | N)")
for N in range(100, 700, 50):
    pr = comb(K, x) * comb(N - K, n - x) / comb(N, n)
    print(f"{N:&lt;5} {pr:.4f}")
ung_vien = range(K + n - x, 3000)
tot_nhat = max(ung_vien, key=lambda N: comb(K, x) * comb(N - K, n - x) / comb(N, n))
print(f"N lam xac suat lon nhat = {tot_nhat}; uoc luong n*K/x = {n * K / x:.1f}")
for N in (249, 250):
    print(f"P(X = 8 | N = {N}) = {comb(K, x) * comb(N - K, n - x) / comb(N, n):.6f}")
# (2) 8 coc tra sua, 4 coc do sua truoc; nguoi nem chon 4 coc la 'sua truoc'; P(doan dung k coc | doan bua)
print("k   P(doan dung k coc)")
for k in range(0, 5):
    print(f"{k}   {comb(4, k) * comb(4, 4 - k) / comb(8, 4):.4f}")
print(f"P(doan dung it nhat 3 coc) = {(comb(4, 3) * comb(4, 1) + 1) / comb(8, 4):.4f}")
print(f"P(doan dung ca 4 coc) = 1/{comb(8, 4)} = {1 / comb(8, 4):.4f}")</code></pre>
<div class="out">N     P(X = 8 | N)
100   0.0000
150   0.0174
200   0.1214
250   0.1701
300   0.1421
350   0.0974
400   0.0617
450   0.0381
500   0.0235
550   0.0146
600   0.0092
650   0.0059
N lam xac suat lon nhat = 249; uoc luong n*K/x = 250.0
P(X = 8 | N = 249) = 0.170133
P(X = 8 | N = 250) = 0.170133
k   P(doan dung k coc)
0   0.0143
1   0.2286
2   0.5143
3   0.2286
4   0.0143
P(doan dung it nhat 3 coc) = 0.2429
P(doan dung ca 4 coc) = 1/70 = 0.0143</div>
<p>Hai ước lượng N = 249 và N = 250 cho cùng xác suất 0.170133 (hòa), nên hợp lý cực đại có thể là hai số nguyên liền kề. Phần này không thi nhưng cho thấy siêu bội xuất hiện ở "ước lượng" và "kiểm định" chứ không chỉ là bài đếm.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Một lô 25 sản phẩm có 4 sản phẩm lỗi. Lấy ngẫu nhiên 6 sản phẩm không hoàn lại. Trên giấy, viết N, K, n rồi tính P(X = 1) và P(X ≥ 1).</li>
<li>Tính μ = np và σ² = np(1 − p)(N − n)/(N − 1) với p = 4/25.</li>
<li>Kiểm tổng ở trên và tổng ở dưới trong công thức C(K, x)·C(N − K, n − x)/C(N, n), rồi nhận xét P(X ≥ 1) có hợp lý không (nằm trong [0, 1], gần 1 hay gần 0?).</li>
<li>Viết chương trình 8–10 dòng in bốn số trên và so với tính tay.</li>
</ol>
<p><strong>Đạt khi:</strong> chương trình in <code>P(X = 1) = 0.4596</code>, <code>P(X &gt;= 1) = 0.6936</code>, <code>E(X) = 0.9600</code>, <code>V(X) = 0.6384</code>, khớp tính tay: 4·C(21, 5)/C(25, 6) = 4·20349/177100; 1 − C(21, 6)/C(25, 6) = 1 − 54264/177100; 6·0.16 = 0.96; 6·0.16·0.84·19/24.</p></div>
<pre><code class="language-python"># Thuc hanh: lo N = 25 san pham, K = 4 loi, lay n = 6 khong hoan lai
from math import comb
N, K, n = 25, 4, 6
def f(x):
    return comb(K, x) * comb(N - K, n - x) / comb(N, n)
p = K / N
print(f"P(X = 1) = {f(1):.4f}")
print(f"P(X &gt;= 1) = {1 - f(0):.4f}")
print(f"E(X) = {n * p:.4f}")
print(f"V(X) = {n * p * (1 - p) * (N - n) / (N - 1):.4f}")</code></pre>
<div class="out">P(X = 1) = 0.4596
P(X &gt;= 1) = 0.6936
E(X) = 0.9600
V(X) = 0.6384</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Hypergeometric distribution (phân phối siêu bội)</span><span class="v">số phần tử nhóm K trong mẫu n bốc không hoàn lại từ lô N: f(x) = C(K, x)C(N − K, n − x)/C(N, n).</span></div>
<div class="kv"><span class="k">Sampling without replacement (lấy mẫu không hoàn lại)</span><span class="v">phần tử đã bốc không quay lại lô, nên các lần bốc phụ thuộc nhau.</span></div>
<div class="kv"><span class="k">Population / lot / batch (tổng thể / lô hàng)</span><span class="v">cả tập N phần tử mà ta bốc mẫu từ đó.</span></div>
<div class="kv"><span class="k">Sample (mẫu)</span><span class="v">n phần tử được bốc ra từ lô.</span></div>
<div class="kv"><span class="k">Nonconforming / defective (không đạt chuẩn / lỗi)</span><span class="v">phần tử không đạt yêu cầu; thường là nhóm K mà đề muốn đếm.</span></div>
<div class="kv"><span class="k">Finite population correction factor (hệ số hiệu chỉnh tổng thể hữu hạn)</span><span class="v">(N − n)/(N − 1), nhân vào np(1 − p) để ra phương sai siêu bội.</span></div>
<div class="kv"><span class="k">Binomial approximation (xấp xỉ nhị thức)</span><span class="v">khi n/N nhỏ, dùng nhị thức (n, p = K/N) thay cho siêu bội.</span></div>
<div class="kv"><span class="k">At least / at most / exactly (ít nhất / nhiều nhất / đúng bằng)</span><span class="v">≥ / ≤ / =; "at least 1" ⇒ 1 − f(0).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Bốc không hoàn lại từ lô hữu hạn: các lần bốc phụ thuộc nhau, X (số phần tử nhóm K trong mẫu) có phân phối siêu bội, không phải nhị thức.</li>
<li>f(x) = C(K, x)·C(N − K, n − x)/C(N, n) với x từ max{0, n + K − N} đến min{K, n}; đọc đề thành N, K, n, x trước khi tính.</li>
<li>μ = np với p = K/N; σ² = np(1 − p)(N − n)/(N − 1), nhỏ hơn phương sai nhị thức vì hệ số hiệu chỉnh ≤ 1.</li>
<li>Khi n/N nhỏ (thường ≤ 0.05) siêu bội ≈ nhị thức (n, p = K/N); lô nhỏ thì phải dùng siêu bội.</li>
<li>"At least 1" ⇒ 1 − f(0); đáp số trong [0, 1]; tổng các số trên và dưới của hai C ở tử số khớp với C ở mẫu số.</li>
<li>Bẫy chính: dùng nhị thức cho lô nhỏ; quên n − x; dùng (N − n)/N thay (N − n)/(N − 1); quên giới hạn dưới của tập giá trị.</li>
</ul>
<p>📌 Đọc thêm và luyện đề:</p>
<a class="link-card" href="/exam?course=MAS291" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAS291</span><span class="lc-sub">Luyện đề PT/FE thật: các câu "without replacement", tập giá trị và đếm số phần tử từng nhóm.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Hypergeometric_distribution" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Hypergeometric distribution (Wikipedia)</span><span class="lc-sub">PMF, trung bình, phương sai và xấp xỉ nhị thức để đối chiếu với bài này.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/random.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Python random (docs.python.org)</span><span class="lc-sub">random.sample (không hoàn lại) và random.choices (có hoàn lại), dùng trong mô phỏng.</span></span>
</a>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-8-poisson">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Bài 3.8 — Phân phối Poisson</span><span class="lc-sub">Bài tiếp theo: đếm sự kiện hiếm theo thời gian, và xấp xỉ nhị thức khi n lớn, p nhỏ.</span></span>
</a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-1-phan-phoi-mau">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Statistics &amp; Data Science — 4.1 Phân phối mẫu bằng mô phỏng</span><span class="lc-sub">Muốn học sâu: lấy mẫu từ một tổng thể và quan sát phân phối của thống kê mẫu bằng mô phỏng.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.8 — The Poisson distribution: counting rare events in time and space|||3.8 — Phân phối Poisson: đếm sự kiện hiếm theo thời gian và không gian",
      slug: "mas291-d3-8-poisson",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Poisson từ ý cắt thời gian thành lát mỏng, μ = σ² = λ, bẫy đổi đơn vị λ, xấp xỉ nhị thức, cây chọn phân phối cả chương 3, ví dụ lỗi 5xx và lỗi đánh máy, kiểm bằng Python.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 3 · Lesson 3.8 · Montgomery section 3.9 (Poisson Distribution) — FLM Chapter 3 (sessions 9–16)</span>
<h2>Poisson counts rare events in a fixed window: one number λ tells you the mean, the variance and every probability — as long as you convert λ to the window you are asked about</h2>
<p class="lead">How many 5xx errors will your server throw in the next hour? How many typos are on one page? There is no "n trials" here, only a <em>rate</em>. After this lesson you can write f(x) = e<sup>−λ</sup>λ<sup>x</sup>/x! from the idea of "slicing time into tiny pieces", say why the mean equals the variance, avoid the number-one trap of the exam (converting λ from per-hour to per-15-minutes), approximate a binomial with large n and small p, and pick the right distribution for the whole chapter.</p>
<div class="callout ok"><strong>This lesson matches:</strong> Montgomery &amp; Runger section <strong>3.9</strong> (Poisson Distribution) — in the FLM syllabus <strong>Chapter 3, sessions 9–16</strong>, CLO3. Section numbers shift by one between editions, so find it by <em>name</em>. You need first: PMF/CDF (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-3-pmf-cdf">lesson 3.3</a>), mean and variance (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-4-ky-vong-phuong-sai">lesson 3.4</a>), the binomial (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-5-deu-nhi-thuc">lesson 3.5</a>), independence (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-6-doc-lap">lesson 2.6</a>) and the complement rule (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-4-quy-tac-cong-bu">lesson 2.4</a>). <strong>Not taught here:</strong> waiting time between events (exponential — <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-9-phan-phoi-mu">lesson 4.9</a>) and the normal approximation to Poisson for a large mean (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-8-xap-xi-chuan-di-sau">lesson 4.8</a>). <strong>The exam follows Montgomery:</strong> the parameter is λ and the PMF is written f(x).</div>

<h3>0. Read the symbols and the exam keywords first</h3>
<div class="kv-grid">
<div class="kv"><span class="k">λ (lambda)</span><span class="v">Greek letter "lambda", read "lam-đa" in Vietnamese. It is the <em>mean number of events in the window you are asking about</em>. Example: 6 errors per hour means λ = 6 for a one-hour window.</span></div>
<div class="kv"><span class="k">X, x</span><span class="v">X is the random variable "number of events in the window"; x is one value it can take: 0, 1, 2, 3, … with no upper limit.</span></div>
<div class="kv"><span class="k">e ≈ 2.71828</span><span class="v">Euler's number, the base of natural logarithms. On a calculator use the e<sup>x</sup> key; in Python <code>math.exp(x)</code>.</span></div>
<div class="kv"><span class="k">x!</span><span class="v">"x factorial" = x·(x − 1)·…·2·1, with 0! = 1. Example: 4! = 24.</span></div>
<div class="kv"><span class="k">f(x)</span><span class="v">the probability mass function, f(x) = P(X = x) (lesson 3.3).</span></div>
<div class="kv"><span class="k">μ, σ², V(X)</span><span class="v">mean (μ = E(X)) and variance (σ² = V(X)); σ is the standard deviation, σ = √V(X).</span></div>
<div class="kv"><span class="k">Σ</span><span class="v">capital sigma, "add them all up": Σ f(x) over every x.</span></div>
</div>
<p><strong>English keywords that signal this lesson:</strong> "<em>on average</em> / <em>mean of</em> … <em>per hour / per page / per month</em>", "<em>randomly distributed</em>" (spread at random), "<em>in a ten-minute interval</em>", "<em>Poisson distributed</em>", "<em>use the Poisson distribution to approximate</em>". Keywords that tell you which inequality to compute: "<em>at least</em>" (≥), "<em>at most / no more than</em>" (≤), "<em>fewer than / less than</em>" (&lt;), "<em>more than</em>" (&gt;), "<em>exactly</em> (=)", "<em>none / no</em>" (= 0).</p>

<h3>1. Where the formula comes from: slice the hour into tiny pieces</h3>
<p>Suppose your server throws 5xx errors (server-side error codes, 500–599) at an average of λ = 3 per hour (assumed numbers). How do we find P(exactly 2 errors in the next hour)? We have no "n" to plug into the binomial of lesson 3.5. The trick: <strong>make one</strong>. Cut the hour into n equal slices — say n = 3600 seconds. If slices are short enough, a slice contains either 0 or 1 error (never 2), and each slice has the same small chance p = λ/n of containing an error, independently of the others. Then the number of errors is binomial with n trials and p = λ/n:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Slice time</span><span class="lz-d">Cut the window into n tiny slices (seconds, milliseconds…).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Each slice is a trial</span><span class="lz-d">An error or not, with p = λ/n, independent of the other slices: binomial B(n, p = λ/n).</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Make slices infinitely thin</span><span class="lz-d">n grows without limit and p shrinks, but n·p = λ stays fixed.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">The limit is Poisson</span><span class="lz-d">P(X = x) → e<sup>−λ</sup>λ<sup>x</sup>/x!</span></div>
</div>
<p>Check it with numbers (program 01): the binomial probability of exactly 2 errors, for slicing finer and finer, settles onto the Poisson value.</p>
<pre><code class="language-python"># Poisson la gioi han cua nhi thuc / Poisson is the limit of the binomial
from math import comb, exp, factorial
lam = 3.0   # trung binh 3 loi 5xx moi gio (so gia dinh) / mean 3 errors per hour
k = 2
print(f"lam = {lam}, k = {k}")
print("Cat 1 gio thanh n lat, moi lat co loi voi xac suat p = lam / n")
for n in (6, 12, 60, 3600, 360000):
    p = lam / n
    pb = comb(n, k) * p**k * (1 - p)**(n - k)
    print(f"n = {n:&gt;6}  p = {p:.6f}  P(X = 2) nhi thuc = {pb:.6f}")
poi = exp(-lam) * lam**k / factorial(k)
print(f"Poisson: P(X = 2) = e^-3 * 3^2 / 2! = {poi:.6f}")</code></pre>
<div class="out">lam = 3.0, k = 2
Cat 1 gio thanh n lat, moi lat co loi voi xac suat p = lam / n
n =      6  p = 0.500000  P(X = 2) nhi thuc = 0.234375
n =     12  p = 0.250000  P(X = 2) nhi thuc = 0.232293
n =     60  p = 0.050000  P(X = 2) nhi thuc = 0.225882
n =   3600  p = 0.000833  P(X = 2) nhi thuc = 0.224073
n = 360000  p = 0.000008  P(X = 2) nhi thuc = 0.224042
Poisson: P(X = 2) = e^-3 * 3^2 / 2! = 0.224042</div>
<p>The binomial values go 0.234375 → 0.232293 → 0.225882 → 0.224073 → 0.224042 and stop moving at 0.224042, which is the Poisson answer. <strong>Why the limit has this shape</strong> (three facts, no calculus drill): in C(n, x)·(λ/n)<sup>x</sup>·(1 − λ/n)<sup>n−x</sup>, (1) n(n − 1)…(n − x + 1)/n<sup>x</sup> → 1 because with huge n each factor is almost n; (2) (1 − λ/n)<sup>n</sup> → e<sup>−λ</sup> (this is where e comes from: "compound decay"); (3) (1 − λ/n)<sup>−x</sup> → 1. What remains is λ<sup>x</sup>/x! · e<sup>−λ</sup>.</p>
<p><strong>Everyday picture.</strong> Raindrops landing on one paving stone during a minute; people walking into the FPTU canteen between 11:00 and 11:05; typos on a page. Each has a huge number of "moments" in which it <em>could</em> happen, a tiny chance at each moment, and you only count the total.</p>
<p><strong>The three conditions of a Poisson process</strong> (Montgomery's definition, in plain words). You may use Poisson only if the window can be cut into small pieces such that:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Condition 1 — no pile-ups</span><span class="lz-v">in a tiny piece, two or more events essentially cannot happen together.</span></div>
<div class="lz-layer"><span class="lz-k">Condition 2 — constant rate</span><span class="lz-v">the chance of one event in a piece is the same for all pieces and proportional to its length (a piece twice as long has twice the chance).</span></div>
<div class="lz-layer"><span class="lz-k">Condition 3 — independence</span><span class="lz-v">what happens in one piece does not change what happens in another piece (no memory).</span></div>
<div class="lz-layer"><span class="lz-k">Result</span><span class="lz-v">the count X in the window is Poisson with λ = rate × length of the window.</span></div>
</div>
<p><strong>What if a condition fails?</strong> If errors come in <em>bursts</em> (one outage causes 30 errors at once), condition 1 or 3 breaks and Poisson is wrong — we measure this in section 3. If traffic is heavier at 9 pm than at 3 am, condition 2 breaks: use Poisson only inside a window where the rate is roughly constant. <strong>Gambler's fallacy:</strong> because of condition 3, "we just had an error, so we are safe for a while" is false — see <a href="https://en.wikipedia.org/wiki/Gambler%27s_fallacy" target="_blank" rel="noopener">Gambler's fallacy</a>.</p>

<h3>2. The Poisson formula, symbol by symbol</h3>
<div class="formula"><span class="lbl">Poisson probability mass function (Montgomery 3.9)</span>f(x) = P(X = x) = e<sup>−λ</sup> · λ<sup>x</sup> / x! , x = 0, 1, 2, …<br>μ = E(X) = λ &nbsp;&nbsp; σ² = V(X) = λ</div>
<ul>
<li><strong>λ</strong> — mean number of events <em>in the window of the question</em>; must satisfy λ &gt; 0.</li>
<li><strong>e<sup>−λ</sup></strong> — "the chance of none, as a baseline": f(0) = e<sup>−λ</sup>. It is also the factor that makes all probabilities add to 1, because e<sup>λ</sup> = 1 + λ + λ²/2! + λ³/3! + … so Σ λ<sup>x</sup>/x! = e<sup>λ</sup> and multiplying by e<sup>−λ</sup> gives 1.</li>
<li><strong>λ<sup>x</sup> / x!</strong> — grows fast at first (λ<sup>x</sup>) and then x! takes over and kills it. That makes the bar chart rise to a peak near λ and fall away: no upper limit on x, but huge counts are very unlikely.</li>
</ul>
<p><strong>Conditions to use it:</strong> a count of events in a window (time, length, area, volume); the three conditions above hold; λ is given or can be computed for <em>exactly that window</em>. <strong>Do not use it</strong> when there is a fixed number n of yes/no trials (binomial), when you wait for the first success (geometric) or when you draw without replacement from a small lot (hypergeometric).</p>
<p><strong>Hand-calculation trick: the recurrence.</strong> Dividing f(x + 1) by f(x) gives f(x + 1) = f(x) · λ/(x + 1). Start from f(0) = e<sup>−λ</sup> (one calculator press) and climb: f(1) = f(0)·λ, f(2) = f(1)·λ/2, f(3) = f(2)·λ/3 … You never compute a big factorial. It also shows where the peak (<em>mode</em>) is: f rises while λ/(x + 1) &gt; 1, i.e. while x + 1 &lt; λ. So the most likely value is the integer part of λ; if λ is a whole number, then x = λ − 1 and x = λ tie (for λ = 6: x = 5 and x = 6).</p>

<h3>3. Mean = variance = λ: a fingerprint you can test</h3>
<p>For a binomial, μ = np and σ² = np(1 − p). Slice the hour: n·p = λ, and 1 − p = 1 − λ/n → 1 when n is huge. So μ = λ and σ² = λ·(1 − λ/n) → λ. <strong>Mean and variance are equal.</strong> This is not just a curiosity: it is a test. Program 06 simulates 5000 hours with λ = 6, 3600 one-second slices each, and compares the counts with the formula.</p>
<pre><code class="language-python"># Mo phong qua trinh Poisson: 1 gio chia 3600 giay / simulate a Poisson process
import random
from math import exp, factorial
random.seed(291)
lam = 6                    # 6 su kien moi gio =&gt; moi giay xac suat 6/3600
p = lam / 3600
gio = 5000                 # mo phong 5000 gio / 5000 simulated hours
dem = []
for _ in range(gio):
    dem.append(sum(1 for _ in range(3600) if random.random() &lt; p))
tb = sum(dem) / gio
pv = sum((c - tb)**2 for c in dem) / gio
print(f"Trung binh mau = {tb:.4f} (ly thuyet {lam})")
print(f"Phuong sai mau = {pv:.4f} (ly thuyet {lam})")
print("  x  tan suat  ly thuyet  bieu do")
for x in range(0, 13):
    tsuat = dem.count(x) / gio
    lt = exp(-lam) * lam**x / factorial(x)
    print(f"{x:&gt;3}   {tsuat:.4f}   {lt:.4f}   " + "#" * round(tsuat * 200))</code></pre>
<div class="out">Trung binh mau = 6.0204 (ly thuyet 6)
Phuong sai mau = 5.7988 (ly thuyet 6)
  x  tan suat  ly thuyet  bieu do
  0   0.0026   0.0025   #
  1   0.0124   0.0149   ##
  2   0.0404   0.0446   ########
  3   0.0844   0.0892   #################
  4   0.1354   0.1339   ###########################
  5   0.1694   0.1606   ##################################
  6   0.1638   0.1606   #################################
  7   0.1374   0.1377   ###########################
  8   0.1066   0.1033   #####################
  9   0.0652   0.0688   #############
 10   0.0400   0.0413   ########
 11   0.0228   0.0225   #####
 12   0.0098   0.0113   ##</div>
<p>The sample mean 6.0204 and the sample variance 5.7988 are both close to 6, and the simulated frequencies track f(x) (bar chart in characters, 200 characters = probability 1). Now the dangerous case (program 07): the same average of 6 errors an hour, but the errors come in <em>clusters</em> — each incident produces exactly 3 errors at once.</p>
<pre><code class="language-python"># Poisson co trung binh = phuong sai; du lieu "don cum" thi khong / Poisson: mean = variance
import random
random.seed(2911)
def poisson_mau(lam):
    # thuat toan Knuth: nhan cac so ngau nhien den khi nho hon e^-lam / Knuth's method
    from math import exp
    nguong, k, tich = exp(-lam), 0, 1.0
    while True:
        tich *= random.random()
        if tich &lt;= nguong:
            return k
        k += 1
def tom_tat(ten, dem):
    n = len(dem)
    tb = sum(dem) / n
    pv = sum((c - tb)**2 for c in dem) / n
    print(f"{ten}: trung binh = {tb:.3f}, phuong sai = {pv:.3f}, phuong sai/trung binh = {pv / tb:.2f}")
gio = 2000
binh_thuong = [poisson_mau(6) for _ in range(gio)]
# don cum: moi su co (Poisson 2 lan/gio) keo theo dung 3 loi cung luc / clustered: each incident = 3 errors
don_cum = [3 * poisson_mau(2) for _ in range(gio)]
tom_tat("Binh thuong (Poisson 6)   ", binh_thuong)
tom_tat("Don cum (3 loi moi su co) ", don_cum)
print("Ly thuyet don cum: trung binh = 3*2 = 6, phuong sai = 9*2 = 18")</code></pre>
<div class="out">Binh thuong (Poisson 6)   : trung binh = 6.016, phuong sai = 6.051, phuong sai/trung binh = 1.01
Don cum (3 loi moi su co) : trung binh = 6.210, phuong sai = 18.640, phuong sai/trung binh = 3.00
Ly thuyet don cum: trung binh = 3*2 = 6, phuong sai = 9*2 = 18</div>
<p>Normal traffic gives variance/mean ≈ 1.01. Clustered traffic gives ≈ 3.00 — same mean, three times the variance. The theory predicts 3·2 = 6 for the mean and 9·2 = 18 for the variance. <strong>Rule of thumb:</strong> if the variance is much larger than the mean, the data are <em>overdispersed</em> (more spread out than Poisson allows) and Poisson underestimates the chance of big spikes.</p>
<div class="callout warn"><strong>Attacker's corner.</strong> A person typing a wrong password produces failed logins that look Poisson-like: isolated and rare. A credential-stuffing bot (it tries thousands of leaked username/password pairs) or a flood of requests produces <em>bursts</em>: the count per minute suddenly has variance far above its mean, and the count in one minute is way beyond the normal baseline. That is exactly how a simple alert works: fit λ on normal days, then raise an alarm when the count is "too unlikely" under Poisson (section "At work"). The bot's defence is to go slow and look Poisson — which is why real systems also look at <em>who</em> sends the requests, not only <em>how many</em>.</div>

<h3>4. Trap number 1: λ must match the window — converting units</h3>
<p>The exam loves this: it gives the rate for one unit and asks about another. <strong>λ is not a property of the server; it is a property of "server + window".</strong> The rule is one line:</p>
<div class="formula"><span class="lbl">Changing the window</span>λ<sub>new</sub> = (mean per unit) × (length of the new window, in the same unit)</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Find the rate</span><span class="lz-d">"6 errors per hour": rate = 6 per 60 minutes.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Find the window asked</span><span class="lz-d">"in a 15-minute period": 15 minutes = 0.25 hour.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Multiply</span><span class="lz-d">λ = 6 × 0.25 = 1.5. Only now plug λ into f(x).</span></div>
</div>
<table>
<thead><tr><th>Given</th><th>Window in the question</th><th>λ to use</th></tr></thead>
<tbody>
<tr><td>6 per hour</td><td>15 minutes</td><td>6 × 15/60 = 1.5</td></tr>
<tr><td>6 per hour</td><td>30 minutes</td><td>6 × 30/60 = 3</td></tr>
<tr><td>6 per hour</td><td>2 hours</td><td>6 × 2 = 12</td></tr>
<tr><td>0.8 typos per page</td><td>5 pages</td><td>0.8 × 5 = 4</td></tr>
<tr><td>360 typos in 300 pages</td><td>1 page</td><td>360/300 = 1.2</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Trap — plugging in the number you were given.</strong> "On average 6 errors per hour; probability of no error in a 15-minute period" — students write e<sup>−6</sup> = 0.0025, but the right λ is 1.5 and the answer is e<sup>−1.5</sup> = 0.2231 (program 03 below). The wrong option is always in the answer list. <strong>Fix:</strong> before writing e<sup>−λ</sup>, say out loud "λ for <em>this</em> window equals …". A sanity check: shorter window ⇒ smaller λ ⇒ "no events" becomes <em>more</em> likely, never less.</p></div>
<p><strong>What if we add windows?</strong> Counts in separate non-overlapping windows are independent Poisson variables, and their sum over a longer window is Poisson with the λ's added (that is exactly why λ grows in proportion to length). Two independent streams with means 2.5 and 3.5 give one stream with mean 6 (checked in the ★ section).</p>

<h3>5. Translating words into inequalities (cumulative probabilities)</h3>
<table>
<thead><tr><th>Words in the question</th><th>Event</th><th>How to compute</th></tr></thead>
<tbody>
<tr><td>exactly k</td><td>X = k</td><td>f(k)</td></tr>
<tr><td>none / no events</td><td>X = 0</td><td>e<sup>−λ</sup></td></tr>
<tr><td>at most k / no more than k</td><td>X ≤ k</td><td>f(0) + f(1) + … + f(k)</td></tr>
<tr><td>fewer than k / less than k</td><td>X ≤ k − 1</td><td>f(0) + … + f(k − 1)</td></tr>
<tr><td>at least k</td><td>X ≥ k</td><td>1 − (f(0) + … + f(k − 1))</td></tr>
<tr><td>more than k</td><td>X ≥ k + 1</td><td>1 − (f(0) + … + f(k))</td></tr>
<tr><td>between a and b, inclusive</td><td>a ≤ X ≤ b</td><td>f(a) + … + f(b)</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Trap — "at least" and "fewer than" are shifted by one.</strong> "At least 3" is 1 − P(X ≤ 2), not 1 − P(X ≤ 3). "Fewer than 2" is P(X ≤ 1), not P(X ≤ 2). With a discrete variable the sign &lt; versus ≤ <em>does</em> matter (unlike continuous variables in Chapter 4). Write the event as a set of integers before you add anything.</p></div>

<h3>6. Poisson as an approximation of the binomial (large n, small p)</h3>
<p>Section 1 already showed it: B(n, p) with n large and p small is nearly Poisson with <strong>λ = np</strong>. This is useful when C(n, x) with n = 2000 is painful by hand, or when the exam says "use the Poisson distribution to approximate".</p>
<div class="formula"><span class="lbl">Poisson approximation of the binomial</span>B(n, p) ≈ Poisson(λ = n·p) &nbsp;&nbsp; for n large, p small<br>binomial variance np(1 − p) ≈ np = λ because 1 − p ≈ 1</div>
<ul>
<li><strong>When it is good:</strong> n large (tens at least, usually hundreds or more), p small, np moderate. A rule of thumb often quoted is n ≥ 20 and p ≤ 0.05, but it is not a hard law and books differ — the exam will tell you to approximate, or give a huge n.</li>
<li><strong>When it is bad:</strong> if p is not small the binomial variance np(1 − p) is clearly less than λ = np. Example: n = 10, p = 0.5 gives binomial variance 2.5 but Poisson (λ = 5) variance 5.</li>
<li><strong>"Randomly distributed" typos</strong> are the same idea in disguise: 200 typos placed at random on 500 pages means each typo lands on a given page with p = 1/500, so the count on one page is B(200, 1/500) ≈ Poisson(0.4).</li>
</ul>

<h3>7. The decision tree for the whole chapter</h3>
<p>You now have six discrete distributions. The exam never says the name; you must decide from the story. Ask these questions in order:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Are all outcomes equally likely?</div><div class="lz-nsub">Fair die, random pick among m items ⇒ <strong>discrete uniform</strong> (lesson 3.5): f(x) = 1/m.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Fixed number n of yes/no trials, each independent with the same p, and you count successes?</div><div class="lz-nsub">⇒ <strong>binomial</strong> (3.5). Huge n and tiny p ⇒ Poisson approximation (this lesson).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Do you repeat trials until the first success (or the r-th success)?</div><div class="lz-nsub">⇒ <strong>geometric</strong> (first) or <strong>negative binomial</strong> (r-th) (lesson 3.6).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Do you draw n items without replacement from a small lot of N containing K special ones?</div><div class="lz-nsub">⇒ <strong>hypergeometric</strong> (lesson 3.7).</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Do you count events in a time/length/area window given an average rate, with no n?</div><div class="lz-nsub">⇒ <strong>Poisson</strong> (this lesson). And the <em>time between</em> the events is exponential (lesson 4.9).</div></div></div>
</div>
<p>Program 08 computes one example of each, so you see that the same kind of question ("exactly x") uses a different formula in each story:</p>
<pre><code class="language-python"># Cay chon phan phoi cho ca chuong 3: moi tinh huong -&gt; mot phan phoi / pick the distribution
from math import comb, exp, factorial
def deu(x, m):             return 1 / m
def nhi_thuc(x, n, p):     return comb(n, x) * p**x * (1 - p)**(n - x)
def hinh_hoc(x, p):        return (1 - p)**(x - 1) * p
def sieu_boi(x, N, K, n):  return comb(K, x) * comb(N - K, n - x) / comb(N, n)
def poisson(x, lam):       return exp(-lam) * lam**x / factorial(x)
bang = [
    ("Tung xuc xac 6 mat, mat 3",            "deu roi rac",        deu(3, 6)),
    ("10 lan dang nhap, moi lan loi p=0.1, dung 2 loi", "nhi thuc", nhi_thuc(2, 10, 0.1)),
    ("Thu den khi thanh cong dau tien, p=0.2, lan thu 3", "hinh hoc", hinh_hoc(3, 0.2)),
    ("Lo 20 may, 6 loi, lay 5 khong hoan lai, dung 1 loi", "sieu boi", sieu_boi(1, 20, 6, 5)),
    ("Trung binh 6 loi 5xx moi gio, dung 4 loi",  "Poisson",       poisson(4, 6)),
]
for mo_ta, ten, xs in bang:
    print(f"{ten:&lt;12} P = {xs:.4f}   &lt;- {mo_ta}")</code></pre>
<div class="out">deu roi rac  P = 0.1667   &lt;- Tung xuc xac 6 mat, mat 3
nhi thuc     P = 0.1937   &lt;- 10 lan dang nhap, moi lan loi p=0.1, dung 2 loi
hinh hoc     P = 0.1280   &lt;- Thu den khi thanh cong dau tien, p=0.2, lan thu 3
sieu boi     P = 0.3874   &lt;- Lo 20 may, 6 loi, lay 5 khong hoan lai, dung 1 loi
Poisson      P = 0.1339   &lt;- Trung binh 6 loi 5xx moi gio, dung 4 loi</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — the story, not the numbers, picks the distribution.</strong> "Mean of 6 per hour" is Poisson; "10 attempts, each fails with probability 0.1" is binomial, even though both ask for "exactly 2". Look for: n trials? λ per window? until the first success? a lot without replacement?</p></div>

<h3>✍ Worked examples by hand</h3>
<p><strong>Example 1 (easy).</strong> The 5xx errors of a web server occur on average 6 times per hour (assumed number). What is the probability of exactly 4 errors in the next hour? At most 2 errors?</p>
<ul>
<li><strong>Recognise:</strong> a count per time window with a given mean ⇒ Poisson. The window asked is one hour = the unit given, so λ = 6. "exactly 4" ⇒ x = 4; "at most 2" ⇒ X ≤ 2.</li>
<li>Formula: f(x) = e<sup>−6</sup>·6<sup>x</sup>/x!, and e<sup>−6</sup> ≈ 0.002479.</li>
<li>f(4) = 0.002479 · 6<sup>4</sup>/4! = 0.002479 · 1296/24 = 0.002479 · 54 ≈ <strong>0.1339</strong>.</li>
<li>P(X ≤ 2) = f(0) + f(1) + f(2) = 0.002479·(1 + 6 + 18) = 0.002479 · 25 ≈ <strong>0.0620</strong> (since 6<sup>2</sup>/2! = 18).</li>
<li>Check by the recurrence: f(1) = f(0)·6 = 0.014873; f(2) = f(1)·6/2 = 0.044618; f(3) = 0.089235; f(4) = 0.133853.</li>
<li><strong>Conclusion:</strong> about 13.39% for exactly 4 errors; only 6.20% for 2 or fewer — a quiet hour is unusual when the average is 6.</li>
</ul>
<pre><code class="language-python"># Vi du 1: loi 5xx trung binh 6 lan moi gio (so gia dinh) / 5xx errors, mean 6 per hour
from math import exp, factorial
lam = 6
def f(x):
    return exp(-lam) * lam**x / factorial(x)
print(f"e^-6 = {exp(-lam):.6f}")
for x in range(0, 5):
    print(f"P(X = {x}) = {f(x):.6f}")
print(f"P(X = 4) = e^-6 * 6^4 / 4! = {exp(-lam) * 6**4 / 24:.4f}")
print(f"P(X &lt;= 2) = {f(0) + f(1) + f(2):.4f}")
print(f"P(X &gt;= 3) = 1 - P(X &lt;= 2) = {1 - f(0) - f(1) - f(2):.4f}")
# truy hoi / recurrence: f(x+1) = f(x) * lam / (x + 1)
g = exp(-lam)
for x in range(0, 4):
    g = g * lam / (x + 1)
print(f"Truy hoi toi x = 4: {g:.6f}")</code></pre>
<div class="out">e^-6 = 0.002479
P(X = 0) = 0.002479
P(X = 1) = 0.014873
P(X = 2) = 0.044618
P(X = 3) = 0.089235
P(X = 4) = 0.133853
P(X = 4) = e^-6 * 6^4 / 4! = 0.1339
P(X &lt;= 2) = 0.0620
P(X &gt;= 3) = 1 - P(X &lt;= 2) = 0.9380
Truy hoi toi x = 4: 0.133853</div>
<p><strong>Example 2 (units conversion).</strong> Same server, 6 errors per hour on average. (a) P(no error in the next 15 minutes)? (b) P(at least 1 error in 15 minutes)? (c) P(at least 2 errors in 30 minutes)?</p>
<ul>
<li><strong>Recognise:</strong> the window (15 or 30 minutes) is different from the unit (hour) ⇒ convert λ first. Keywords: "none", "at least 1" (complement), "at least 2" (= 1 − P(X ≤ 1)).</li>
<li>(a) λ = 6 · 15/60 = 1.5. P(X = 0) = e<sup>−1.5</sup> ≈ <strong>0.2231</strong>.</li>
<li>(b) P(X ≥ 1) = 1 − 0.2231 = <strong>0.7769</strong>.</li>
<li>(c) λ = 6 · 30/60 = 3. P(X ≥ 2) = 1 − [f(0) + f(1)] = 1 − e<sup>−3</sup>(1 + 3) = 1 − 0.049787 · 4 = 1 − 0.19915 ≈ <strong>0.8009</strong>.</li>
<li><strong>The wrong answer you must recognise:</strong> using λ = 6 for 15 minutes gives e<sup>−6</sup> = 0.0025.</li>
<li><strong>Conclusion:</strong> in any 15-minute slot there is a 22.31% chance the server is clean, and in half an hour you will see at least 2 errors with 80.09% probability.</li>
</ul>
<pre><code class="language-python"># Vi du 2: doi don vi, 6 loi moi gio -&gt; khoang 15 phut / unit change: per hour -&gt; 15 minutes
from math import exp, factorial
def f(x, lam):
    return exp(-lam) * lam**x / factorial(x)
rate_gio = 6                      # loi moi gio / errors per hour
for phut in (15, 30, 120):
    lam = rate_gio * phut / 60
    print(f"{phut:&gt;3} phut: lam = {lam}")
lam15 = rate_gio * 15 / 60
print(f"P(X = 0 trong 15 phut) = e^-1.5 = {f(0, lam15):.4f}")
print(f"P(X &gt;= 1 trong 15 phut) = 1 - e^-1.5 = {1 - f(0, lam15):.4f}")
lam30 = rate_gio * 30 / 60
print(f"P(X &gt;= 2 trong 30 phut) = 1 - e^-3 * (1 + 3) = {1 - f(0, lam30) - f(1, lam30):.4f}")
print("SAI (quen doi don vi, dung lam = 6 cho 15 phut):")
print(f"P(X = 0) = e^-6 = {f(0, 6):.4f}")</code></pre>
<div class="out"> 15 phut: lam = 1.5
 30 phut: lam = 3.0
120 phut: lam = 12.0
P(X = 0 trong 15 phut) = e^-1.5 = 0.2231
P(X &gt;= 1 trong 15 phut) = 1 - e^-1.5 = 0.7769
P(X &gt;= 2 trong 30 phut) = 1 - e^-3 * (1 + 3) = 0.8009
SAI (quen doi don vi, dung lam = 6 cho 15 phut):
P(X = 0) = e^-6 = 0.0025</div>
<p><strong>Example 3 (typos per page).</strong> A 300-page report has 360 typos randomly distributed throughout. Find (a) P(a page has exactly 3 typos); (b) P(a page has at most 2 typos); (c) P(a page has at least 1 typo); (d) P(two consecutive pages together have no typo); (e) how many of the 300 pages are expected to have exactly 3 typos.</p>
<ul>
<li><strong>Recognise:</strong> "randomly distributed throughout" ⇒ Poisson per page, with λ = 360/300 = 1.2 typos per page.</li>
<li>e<sup>−1.2</sup> ≈ 0.301194.</li>
<li>(a) f(3) = 0.301194 · 1.2<sup>3</sup>/3! = 0.301194 · 1.728/6 = 0.301194 · 0.288 ≈ <strong>0.0867</strong>.</li>
<li>(b) P(X ≤ 2) = 0.301194·(1 + 1.2 + 0.72) = 0.301194 · 2.92 ≈ <strong>0.8795</strong>.</li>
<li>(c) P(X ≥ 1) = 1 − e<sup>−1.2</sup> = 1 − 0.3012 ≈ <strong>0.6988</strong>.</li>
<li>(d) two pages ⇒ λ = 2 · 1.2 = 2.4; P(X = 0) = e<sup>−2.4</sup> ≈ <strong>0.0907</strong>.</li>
<li>(e) 300 · 0.0867 ≈ <strong>26</strong> pages (expected count = number of pages × probability).</li>
<li><strong>Conclusion:</strong> about 7 pages in 10 have at least one typo, and only 9% of two-page spreads are completely clean.</li>
</ul>
<pre><code class="language-python"># Vi du 3: loi danh may tren moi trang / typing errors per page
from math import exp, factorial
trang, loi = 300, 360              # 360 loi rai ngau nhien tren 300 trang / 360 typos over 300 pages
lam = loi / trang
def f(x, lam):
    return exp(-lam) * lam**x / factorial(x)
print(f"lam = {loi}/{trang} = {lam} loi moi trang")
print(f"P(X = 3) = e^-1.2 * 1.2^3 / 3! = {f(3, lam):.4f}")
print(f"P(X &lt;= 2) = e^-1.2 * (1 + 1.2 + 0.72) = {f(0, lam) + f(1, lam) + f(2, lam):.4f}")
print(f"P(X &gt;= 1) = 1 - e^-1.2 = {1 - f(0, lam):.4f}")
lam2 = 2 * lam
print(f"2 trang: lam = {lam2:.1f}, P(khong loi) = e^-2.4 = {f(0, lam2):.4f}")
print(f"2 trang: P(X &gt;= 1) = {1 - f(0, lam2):.4f}")
print(f"So trang ky vong co dung 3 loi trong 300 trang: {trang * f(3, lam):.1f}")</code></pre>
<div class="out">lam = 360/300 = 1.2 loi moi trang
P(X = 3) = e^-1.2 * 1.2^3 / 3! = 0.0867
P(X &lt;= 2) = e^-1.2 * (1 + 1.2 + 0.72) = 0.8795
P(X &gt;= 1) = 1 - e^-1.2 = 0.6988
2 trang: lam = 2.4, P(khong loi) = e^-2.4 = 0.0907
2 trang: P(X &gt;= 1) = 0.9093
So trang ky vong co dung 3 loi trong 300 trang: 26.0</div>
<p><strong>Example 4 (FE level: binomial approximated by Poisson).</strong> An API gateway handles n = 2000 requests in a minute; each request fails independently with probability p = 0.002 (assumed). Let X be the number of failed requests. (a) Find E(X) and V(X). (b) Use the Poisson distribution to approximate P(X ≥ 6). (c) Approximate P(2 ≤ X ≤ 5). (d) Compare with the exact binomial.</p>
<ul>
<li><strong>Recognise:</strong> exactly n trials with success probability p ⇒ binomial; but n is large and p is tiny, and the question says "use Poisson to approximate" ⇒ λ = np = 2000 · 0.002 = 4.</li>
<li>(a) E(X) = λ = 4; V(X) ≈ λ = 4 (the exact binomial variance is np(1 − p) = 3.992).</li>
<li>(b) P(X ≥ 6) = 1 − P(X ≤ 5). With e<sup>−4</sup> = 0.018316: f(0) = 0.0183, f(1) = 0.0733, f(2) = 0.1465, f(3) = 0.1954, f(4) = 0.1954, f(5) = 0.1563; their sum is about 0.7851 ⇒ P(X ≥ 6) ≈ <strong>0.2149</strong>.</li>
<li>(c) P(2 ≤ X ≤ 5) = 0.1465 + 0.1954 + 0.1954 + 0.1563 ≈ <strong>0.6936</strong>.</li>
<li>(d) Exact binomial: 0.2147 and 0.6939 — the difference is only in the 4th decimal.</li>
<li><strong>Conclusion:</strong> on average 4 requests fail per minute; at least 6 fail with probability about 21.5%. Poisson replaces a monster computation with six short terms.</li>
</ul>
<pre><code class="language-python"># Vi du 4: xap xi nhi thuc bang Poisson / Poisson approximation to the binomial
from math import comb, exp, factorial
n, p = 2000, 0.002        # 2000 request, moi request loi voi xac suat 0.002 (so gia dinh)
lam = n * p
def nt(x):
    return comb(n, x) * p**x * (1 - p)**(n - x)
def po(x):
    return exp(-lam) * lam**x / factorial(x)
print(f"n = {n}, p = {p}, lam = n*p = {lam}")
print(f"E(X) = {n * p}, V(X) nhi thuc = {n * p * (1 - p):.4f}, V(X) Poisson = {lam}")
print("  x   nhi thuc   Poisson")
for x in range(0, 9):
    print(f"{x:&gt;3}   {nt(x):.4f}     {po(x):.4f}")
print(f"P(X &gt;= 6): nhi thuc {1 - sum(nt(x) for x in range(6)):.4f}, Poisson {1 - sum(po(x) for x in range(6)):.4f}")
print(f"P(2 &lt;= X &lt;= 5): nhi thuc {sum(nt(x) for x in range(2, 6)):.4f}, Poisson {sum(po(x) for x in range(2, 6)):.4f}")</code></pre>
<div class="out">n = 2000, p = 0.002, lam = n*p = 4.0
E(X) = 4.0, V(X) nhi thuc = 3.9920, V(X) Poisson = 4.0
  x   nhi thuc   Poisson
  0   0.0182     0.0183
  1   0.0731     0.0733
  2   0.1465     0.1465
  3   0.1955     0.1954
  4   0.1956     0.1954
  5   0.1564     0.1563
  6   0.1042     0.1042
  7   0.0595     0.0595
  8   0.0297     0.0298
P(X &gt;= 6): nhi thuc 0.2147, Poisson 0.2149
P(2 &lt;= X &lt;= 5): nhi thuc 0.6939, Poisson 0.6936</div>
<p>Note: adding the rounded four-decimal terms by hand may differ from Python in the last digit; the exam answer is the one from the full-precision calculation (0.2149 and 0.6936).</p>

<h3>🐍 Check it with Python</h3>
<p>The two programs in section 3 (06 and 07) are the integrated check of this lesson: they confirm the formula by simulation (06), and they show how to <em>test</em> whether real data are Poisson-like through the variance/mean ratio (07). To run any program: save it as a file, for example <code>poisson.py</code>, then type <code>python3 poisson.py</code> (Mac) or <code>py poisson.py</code> (Windows). Only the standard library is needed. Because <code>random.seed(…)</code> is fixed, your output is identical to the one printed here.</p>
<div class="callout ok"><strong>Excel too:</strong> <code>=POISSON.DIST(x, mean, FALSE)</code> gives f(x); with <code>TRUE</code> it gives P(X ≤ x). The <em>mean</em> argument is λ <em>for the window you ask about</em> — the same trap as on paper.</div>

<h3>🎯 What the exam asks</h3>
<p><strong>(a) Question types</strong> (taken from real PT/FE questions, described qualitatively): (1) <em>exact value</em>: "a number of … follows a Poisson distribution with a mean of λ; find the probability of exactly x" (whale sightings per trip, emergency calls per day); (2) <em>cumulative</em>: "at most once next month" ⇒ f(0) + f(1); (3) <em>typos in a book</em>: pages and errors "randomly distributed" ⇒ λ = errors / pages; (4) <em>units</em>: rate per hour, window in minutes; (5) <em>a Poisson with a large mean approximated by a normal</em> (ten-minute interval with mean 25, "no more than 20") — that one belongs to <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-8-xap-xi-chuan-di-sau">lesson 4.8</a> with the continuity correction; (6) <em>concept</em>: the mean and the variance of a Poisson are both λ.</p>
<p><strong>Signal words:</strong> "Poisson distributed", "on average … per …", "randomly distributed", "at most / at least / no more than / fewer than", "in a … -minute interval".</p>
<p><strong>(b) Multiple-choice questions in the style of the real exam</strong> (numbers differ from the real exam; <code>09-de.py</code> below checks every answer):</p>
<p><strong>Question 1.</strong> The number of emergency calls received per day by a campus security desk has a Poisson distribution with a mean of 3.2. The probability of exactly 2 calls in a day is: &nbsp;A. 0.2226 &nbsp; B. 0.3799 &nbsp; C. 0.2087 &nbsp; D. 0.0408.<br><strong>Answer C.</strong> f(2) = e<sup>−3.2</sup>·3.2<sup>2</sup>/2! = 0.040762 · 10.24/2 = 0.040762 · 5.12 ≈ 0.2087. <em>Distractors:</em> A = P(X = 3), the neighbouring value; B = P(X ≤ 2), cumulative instead of "exactly"; D = e<sup>−3.2</sup> alone, forgetting λ<sup>x</sup>/x!.</p>
<p><strong>Question 2.</strong> Calls arrive at a help desk at a mean rate of 12 per hour (Poisson). The probability that no call arrives in a given 10-minute period is: &nbsp;A. 0.1353 &nbsp; B. 0.8647 &nbsp; C. 0.2707 &nbsp; D. 0.8187.<br><strong>Answer A.</strong> λ = 12 · 10/60 = 2; P(X = 0) = e<sup>−2</sup> ≈ 0.1353. <em>Distractors:</em> B = 1 − 0.1353 = P(X ≥ 1), answers the opposite question; C = P(X = 1) with λ = 2, off by one count; D = e<sup>−0.2</sup>, from λ = 12/60 (it converted to one minute, not ten).</p>
<p><strong>Question 3.</strong> A proofreader finds on average 0.8 typing errors per page, randomly distributed. The probability of at least one error in two randomly chosen pages is: &nbsp;A. 0.5507 &nbsp; B. 0.2019 &nbsp; C. 0.3230 &nbsp; D. 0.7981.<br><strong>Answer D.</strong> Two pages ⇒ λ = 1.6; P(X ≥ 1) = 1 − e<sup>−1.6</sup> = 1 − 0.2019 = 0.7981. <em>Distractors:</em> A = 1 − e<sup>−0.8</sup> is the answer for <em>one</em> page (forgot to double λ); B = e<sup>−1.6</sup> = P(X = 0), forgot the complement; C = P(X = 1) for two pages.</p>
<p><strong>Question 4.</strong> Each of 1000 items is defective independently with probability 0.003. Use the Poisson distribution to approximate the probability that at most 2 items are defective: &nbsp;A. 0.1991 &nbsp; B. 0.4232 &nbsp; C. 0.2240 &nbsp; D. 0.6472.<br><strong>Answer B.</strong> λ = np = 3; P(X ≤ 2) = e<sup>−3</sup>(1 + 3 + 4.5) = 0.049787 · 8.5 ≈ 0.4232. <em>Distractors:</em> A = P(X ≤ 1) (treated "at most 2" as "fewer than 2"); C = P(X = 2) only; D = P(X ≤ 3), one term too many.</p>
<p><strong>Question 5.</strong> X is Poisson with mean 4.5. The standard deviation of X is: &nbsp;A. 4.5000 &nbsp; B. 2.2500 &nbsp; C. 2.1213 &nbsp; D. 20.2500.<br><strong>Answer C.</strong> V(X) = λ = 4.5, so σ = √4.5 ≈ 2.1213. <em>Distractors:</em> A = the variance (forgot the square root); B = λ/2, a half-remembered formula; D = λ<sup>2</sup>, mixing up with E(X)<sup>2</sup>.</p>
<p><strong>Question 6.</strong> The number of defects per metre of a cable is Poisson with mean 2.5. The probability that a randomly chosen metre has fewer than 2 defects is: &nbsp;A. 0.2052 &nbsp; B. 0.2873 &nbsp; C. 0.0821 &nbsp; D. 0.5438.<br><strong>Answer B.</strong> "Fewer than 2" ⇒ X ≤ 1: e<sup>−2.5</sup>(1 + 2.5) = 0.082085 · 3.5 ≈ 0.2873. <em>Distractors:</em> A = P(X = 1) only; C = P(X = 0) only; D = P(X ≤ 2), "fewer than" read as "at most".</p>
<pre><code class="language-python"># Kiem dap so 6 cau trac nghiem trong muc "De thi hay hoi" / answers for the exam questions
from math import exp, factorial, comb, sqrt
def f(x, lam):
    return exp(-lam) * lam**x / factorial(x)
def kq(so, dung, nhieu):
    print(f"Cau {so}: dap an dung = {dung:.4f}")
    for ten, v in nhieu:
        print(f"   {ten} = {v:.4f}")
kq(1, f(2, 3.2), [("P(X = 3)", f(3, 3.2)), ("P(X &lt;= 2)", f(0, 3.2) + f(1, 3.2) + f(2, 3.2)), ("e^-3.2", exp(-3.2))])
lam = 12 * 10 / 60
kq(2, f(0, lam), [("P(X &gt;= 1)", 1 - f(0, lam)), ("P(X = 1)", f(1, lam)), ("quen doi don vi: e^-0.2", exp(-0.2))])
lam = 0.8 * 2
kq(3, 1 - f(0, lam), [("1 trang: P(X &gt;= 1)", 1 - f(0, 0.8)), ("P(X = 0) hai trang", f(0, lam)), ("P(X = 1) hai trang", f(1, lam))])
lam = 1000 * 0.003
kq(4, f(0, lam) + f(1, lam) + f(2, lam), [("P(X &lt; 2)", f(0, lam) + f(1, lam)), ("P(X = 2)", f(2, lam)), ("P(X &lt;= 3)", sum(f(x, lam) for x in range(4)))])
kq(5, sqrt(4.5), [("V(X)", 4.5), ("lam / 2", 4.5 / 2), ("lam^2", 4.5**2)])
lam = 2.5
kq(6, f(0, lam) + f(1, lam), [("P(X = 1)", f(1, lam)), ("P(X &lt; 1)", f(0, lam)), ("P(X &lt;= 2)", f(0, lam) + f(1, lam) + f(2, lam))])</code></pre>
<div class="out">Cau 1: dap an dung = 0.2087
   P(X = 3) = 0.2226
   P(X &lt;= 2) = 0.3799
   e^-3.2 = 0.0408
Cau 2: dap an dung = 0.1353
   P(X &gt;= 1) = 0.8647
   P(X = 1) = 0.2707
   quen doi don vi: e^-0.2 = 0.8187
Cau 3: dap an dung = 0.7981
   1 trang: P(X &gt;= 1) = 0.5507
   P(X = 0) hai trang = 0.2019
   P(X = 1) hai trang = 0.3230
Cau 4: dap an dung = 0.4232
   P(X &lt; 2) = 0.1991
   P(X = 2) = 0.2240
   P(X &lt;= 3) = 0.6472
Cau 5: dap an dung = 2.1213
   V(X) = 4.5000
   lam / 2 = 2.2500
   lam^2 = 20.2500
Cau 6: dap an dung = 0.2873
   P(X = 1) = 0.2052
   P(X &lt; 1) = 0.0821
   P(X &lt;= 2) = 0.5438</div>
<p><strong>(c) Quick tips and self-checks.</strong> (1) Write λ for the window first, in a box. (2) A probability must be in [0, 1]; if "at least 1" gives a tiny number, you computed the wrong tail. (3) The most likely value is near λ: if λ = 6 then f(5) = f(6) ≈ 0.16 is the biggest single probability, and no single value can exceed it. (4) For "at least k" with large λ the answer should be close to 1; for small λ, close to 0. (5) Variance never negative, and for Poisson V(X) = E(X).</p>
<p><strong>(d) Frequent errors:</strong> forgetting to change λ with the window; "at least" shifted by one; using the binomial formula when the problem gives only a mean; reading λ as a probability (λ can be 12, a probability cannot); reporting variance as standard deviation.</p>

<h3>At work: how it is done</h3>
<ul>
<li><strong>Error-rate alerts.</strong> From logs (Nginx or your Node.js app) count 5xx per 5-minute window; fit λ on a normal week; set the alarm threshold at the smallest k with P(X ≥ k) ≤ 0.01. Program 10 does it for the baseline of 6 errors per hour (assumed numbers).</li>
<li><strong>Tools.</strong> SQL: <code>GROUP BY date_trunc('hour', created_at)</code> (PostgreSQL) to count events per hour; Excel: <code>POISSON.DIST</code>; Python: the standard library as above. In monitoring systems like Prometheus/Grafana the same idea is an alert rule on an error count over a window.</li>
<li><strong>Capacity planning.</strong> If a queue receives on average λ jobs per second, Poisson tells you how often a second brings, say, 3 times the average, and how many workers to provision so overload is rare.</li>
<li><strong>Quality control.</strong> Defects per metre of cable, bugs per 1000 lines of code, tickets per day for the support desk.</li>
</ul>
<pre><code class="language-python"># Nguong canh bao tu Poisson: bao dong khi dem loi vuot muc "qua hiem" / alert threshold
from math import exp, factorial
def f(x, lam):
    return exp(-lam) * lam**x / factorial(x)
def duoi(k, lam):                       # P(X &gt;= k)
    return 1 - sum(f(x, lam) for x in range(k))
lam_gio = 6                             # nen: 6 loi 5xx moi gio (so gia dinh)
for ten, lam in (("cua so 1 gio", lam_gio), ("cua so 5 phut", lam_gio * 5 / 60)):
    k = 0
    while duoi(k, lam) &gt; 0.01:
        k += 1
    print(f"{ten}: lam = {lam}, nguong nho nhat k de P(X &gt;= k) &lt;= 0.01 la k = {k}, P(X &gt;= {k}) = {duoi(k, lam):.4f}")
    print(f"           P(X &gt;= {k - 1}) = {duoi(k - 1, lam):.4f} (con lon hon 0.01)")
k5 = 4
bao_dong_gia = duoi(k5, lam_gio * 5 / 60)
print(f"Neu bao dong khi &gt;= {k5} loi trong 5 phut: P(bao gia 1 cua so) = {bao_dong_gia:.4f}")
print(f"Moi ngay co 288 cua so 5 phut: so bao gia ky vong = {288 * bao_dong_gia:.2f}")</code></pre>
<div class="out">cua so 1 gio: lam = 6, nguong nho nhat k de P(X &gt;= k) &lt;= 0.01 la k = 13, P(X &gt;= 13) = 0.0088
           P(X &gt;= 12) = 0.0201 (con lon hon 0.01)
cua so 5 phut: lam = 0.5, nguong nho nhat k de P(X &gt;= k) &lt;= 0.01 la k = 4, P(X &gt;= 4) = 0.0018
           P(X &gt;= 3) = 0.0144 (con lon hon 0.01)
Neu bao dong khi &gt;= 4 loi trong 5 phut: P(bao gia 1 cua so) = 0.0018
Moi ngay co 288 cua so 5 phut: so bao gia ky vong = 0.50</div>
<p>Reading it: with an hourly window the alarm threshold is 13 errors (P(X ≥ 13) = 0.0088), but with a 5-minute window it is 4 errors (P(X ≥ 4) = 0.0018). A threshold of 4 means that in a normal day there are only about 0.5 false alarms expected from 288 windows. A threshold of 3 would give P = 0.0144 per window — about 4 false alarms a day. <strong>The trade-off</strong> between false alarms and missed incidents is the idea behind the Type I error of Chapter 8 (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-kiem-dinh-gia-thuyet">lesson 8.1</a>). For the practical side of monitoring a Node.js app on a VPS, see the course <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a>.</p>

<h3>The interviewer will ask</h3>
<ul>
<li><strong>"Server errors average 6 per hour. What is the probability of a 15-minute window with no error?"</strong> Answer: convert λ = 6 · 0.25 = 1.5, then e<sup>−1.5</sup> ≈ 0.2231. Mention that you assumed constant rate and independence.</li>
<li><strong>"When is Poisson a bad model for request counts?"</strong> When the rate changes over the day (not constant), or the events come in bursts (retries, outages, bots), so the variance is much larger than the mean. I would check variance/mean on historical counts.</li>
<li><strong>"What is the difference between Poisson and binomial?"</strong> Binomial: fixed n trials, count successes, variance np(1 − p). Poisson: no n, a rate over a window, variance = mean; it is the limit of the binomial for n large, p small, λ = np.</li>
</ul>

<h3>★ Advanced / beyond the textbook (not on the exam)</h3>
<ul>
<li><strong>Sum:</strong> if X and Y are independent Poisson with means λ<sub>1</sub> and λ<sub>2</sub>, then X + Y is Poisson with mean λ<sub>1</sub> + λ<sub>2</sub> (two gateways, one total).</li>
<li><strong>Thinning:</strong> if each event is independently "critical" with probability 0.2, the count of critical events is Poisson with mean 0.2λ.</li>
<li><strong>History:</strong> named after Siméon Denis Poisson, who published it in 1837; the horse-kick deaths in the Prussian army studied by Ladislaus Bortkiewicz (1898) became the classic data set that fit it well (see the Wikipedia page below).</li>
<li><strong>Next:</strong> regression for counts (Poisson regression) appears in the <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-6-5-glm">Statistics &amp; Data Science course</a>.</li>
</ul>
<pre><code class="language-python"># Nang cao (ngoai giao trinh): tong va "loc" Poisson / sum and thinning of Poisson
from math import comb, exp, factorial
def f(x, lam):
    return exp(-lam) * lam**x / factorial(x)
l1, l2 = 2.5, 3.5
print("Tong hai Poisson doc lap: P(A + B = x) tinh bang tich chap so voi Poisson(6)")
for x in (0, 3, 6, 9):
    tc = sum(f(a, l1) * f(x - a, l2) for a in range(x + 1))
    print(f"x = {x}: tich chap {tc:.6f}   Poisson(6) {f(x, 6):.6f}")
print("Loc: moi loi la nghiem trong voi xac suat 0.2, doc lap; so loi nghiem trong ~ Poisson(1.2)")
for k in (0, 1, 2, 3):
    loc = sum(f(n, 6) * comb(n, k) * 0.2**k * 0.8**(n - k) for n in range(k, 80))
    print(f"k = {k}: tinh tu Poisson(6) {loc:.6f}   Poisson(1.2) {f(k, 1.2):.6f}")
print("Mode = phan nguyen cua lam; lam nguyen (vd 6) thi X = 5 va X = 6 bang nhau va cao nhat")
print(f"f(5) = {f(5, 6):.6f}  f(6) = {f(6, 6):.6f}  f(7) = {f(7, 6):.6f}")</code></pre>
<div class="out">Tong hai Poisson doc lap: P(A + B = x) tinh bang tich chap so voi Poisson(6)
x = 0: tich chap 0.002479   Poisson(6) 0.002479
x = 3: tich chap 0.089235   Poisson(6) 0.089235
x = 6: tich chap 0.160623   Poisson(6) 0.160623
x = 9: tich chap 0.068838   Poisson(6) 0.068838
Loc: moi loi la nghiem trong voi xac suat 0.2, doc lap; so loi nghiem trong ~ Poisson(1.2)
k = 0: tinh tu Poisson(6) 0.301194   Poisson(1.2) 0.301194
k = 1: tinh tu Poisson(6) 0.361433   Poisson(1.2) 0.361433
k = 2: tinh tu Poisson(6) 0.216860   Poisson(1.2) 0.216860
k = 3: tinh tu Poisson(6) 0.086744   Poisson(1.2) 0.086744
Mode = phan nguyen cua lam; lam nguyen (vd 6) thi X = 5 va X = 6 bang nhau va cao nhat
f(5) = 0.160623  f(6) = 0.160623  f(7) = 0.137677</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>The registration form of a website (assumed numbers) fails on average 2.4 times per day. On paper write λ for one day, then compute P(no failure in a day) and P(at least 3 failures in a day).</li>
<li>Convert to a 12-hour window: write λ and compute P(no failure in 12 hours).</li>
<li>Check: are the three answers in [0, 1]? Which should be bigger, P(no failure in a day) or in 12 hours? Why?</li>
<li>Write a 6-line Python program that prints the three numbers.</li>
</ol>
<p><strong>Done when:</strong> the program prints <code>0.0907</code>, <code>0.4303</code> and <code>0.3012</code>, matching your hand work: e<sup>−2.4</sup>; 1 − e<sup>−2.4</sup>(1 + 2.4 + 2.88); e<sup>−1.2</sup>.</p></div>
<pre><code class="language-python"># Thuc hanh: form dang ky loi trung binh 2.4 lan moi ngay (so gia dinh) / practice
from math import exp, factorial
def f(x, lam):
    return exp(-lam) * lam**x / factorial(x)
lam = 2.4
print(f"P(X = 0 trong 1 ngay) = {f(0, lam):.4f}")
print(f"P(X &gt;= 3 trong 1 ngay) = {1 - f(0, lam) - f(1, lam) - f(2, lam):.4f}")
lam12 = lam * 12 / 24
print(f"12 gio: lam = {lam12}, P(khong loi) = {f(0, lam12):.4f}")</code></pre>
<div class="out">P(X = 0 trong 1 ngay) = 0.0907
P(X &gt;= 3 trong 1 ngay) = 0.4303
12 gio: lam = 1.2, P(khong loi) = 0.3012</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Poisson distribution</span><span class="v">distribution of the number of events in a window: f(x) = e<sup>−λ</sup>λ<sup>x</sup>/x!, with mean = variance = λ.</span></div>
<div class="kv"><span class="k">Poisson process</span><span class="v">events with no pile-ups, a constant rate proportional to window length, and independence across non-overlapping pieces.</span></div>
<div class="kv"><span class="k">Rate / mean per unit</span><span class="v">average number of events per unit (per hour, per page); must be rescaled to the window asked.</span></div>
<div class="kv"><span class="k">Interval / window</span><span class="v">the stretch of time, length, area or volume in which events are counted.</span></div>
<div class="kv"><span class="k">Poisson approximation to the binomial</span><span class="v">B(n, p) ≈ Poisson(np) when n is large and p is small.</span></div>
<div class="kv"><span class="k">Overdispersion</span><span class="v">variance larger than the mean, a sign that events are clustered and Poisson does not fit.</span></div>
<div class="kv"><span class="k">At least / at most / fewer than</span><span class="v">X ≥ k, X ≤ k, X ≤ k − 1 — the shift by one is the classic trap.</span></div>
<div class="kv"><span class="k">Randomly distributed</span><span class="v">spread at random with no pattern: the signal to use Poisson with λ = total / number of units.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Poisson counts events in a window when there is a rate but no n; it is the limit of the binomial with n·p = λ fixed.</li>
<li>f(x) = e<sup>−λ</sup>λ<sup>x</sup>/x!, and μ = σ² = λ; the recurrence f(x + 1) = f(x)·λ/(x + 1) avoids big factorials.</li>
<li>λ must be for the window asked: λ<sub>new</sub> = rate × window length — the number-one trap of the exam.</li>
<li>"At least k" is 1 − P(X ≤ k − 1); "fewer than k" is P(X ≤ k − 1); always write the event as integers first.</li>
<li>For n large and p small, B(n, p) ≈ Poisson(np); variance much larger than the mean means Poisson is the wrong model.</li>
<li>Decision tree: equally likely ⇒ uniform; n trials ⇒ binomial; until success ⇒ geometric/negative binomial; lot without replacement ⇒ hypergeometric; rate over a window ⇒ Poisson.</li>
</ul>
<p>📌 Further reading and practice:</p>
<a class="link-card" href="/exam?course=MAS291" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">MAS291 exam room</span><span class="lc-sub">Practise real PT/FE questions: Poisson means per interval, typos per page, "at most" and unit changes.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Poisson_distribution" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Poisson distribution (Wikipedia)</span><span class="lc-sub">PMF, mean and variance, the binomial limit and the historical data sets, to compare with this lesson.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/math.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Python math module (docs.python.org)</span><span class="lc-sub">math.exp, math.factorial and math.comb, used in every program above.</span></span>
</a>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-9-phan-phoi-mu">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Lesson 4.9 — The exponential distribution</span><span class="lc-sub">Next step: the waiting time between Poisson events, and the "no memory" property.</span></span>
</a>
<a class="link-card" href="/courses/math-for-ml/learn?lessonSlug=math-ml-8-5-phan-phoi">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Math for ML — 8.5 Distributions used in ML</span><span class="lc-sub">Go deeper: where Bernoulli, binomial and Poisson appear in machine-learning models.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 3 · Bài 3.8 · Montgomery mục 3.9 (Poisson Distribution) — FLM Chương 3 (buổi 9–16)</span>
<h2>Poisson đếm sự kiện hiếm trong một khoảng cố định: chỉ một số λ cho biết trung bình, phương sai và mọi xác suất — miễn là bạn đổi λ về đúng khoảng mà đề hỏi</h2>
<p class="lead">Máy chủ của bạn sẽ báo bao nhiêu lỗi 5xx trong giờ tới? Một trang có bao nhiêu lỗi đánh máy? Ở đây không có "n phép thử", chỉ có một <em>tốc độ</em>. Học xong bài này bạn tự dựng được f(x) = e<sup>−λ</sup>λ<sup>x</sup>/x! từ ý "cắt thời gian thành những lát rất mỏng", giải thích được vì sao trung bình bằng phương sai, tránh được bẫy số 1 của đề (đổi λ từ "mỗi giờ" sang "mỗi 15 phút"), xấp xỉ được nhị thức khi n lớn và p nhỏ, và chọn đúng phân phối cho cả chương 3.</p>
<div class="callout ok"><strong>Phần này ứng với:</strong> Montgomery &amp; Runger mục <strong>3.9</strong> (Poisson Distribution) — trong đề cương FLM là <strong>Chương 3, buổi 9–16</strong>, CLO3. Số mục lệch 1 giữa các bản in, hãy nhận mục theo <em>tên</em>. Cần biết trước: PMF/CDF (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-3-pmf-cdf">bài 3.3</a>), kỳ vọng và phương sai (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-4-ky-vong-phuong-sai">bài 3.4</a>), nhị thức (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-5-deu-nhi-thuc">bài 3.5</a>), độc lập (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-6-doc-lap">bài 2.6</a>) và quy tắc biến cố bù (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-4-quy-tac-cong-bu">bài 2.4</a>). <strong>Không dạy ở đây:</strong> thời gian chờ giữa hai sự kiện (phân phối mũ — <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-9-phan-phoi-mu">bài 4.9</a>) và xấp xỉ chuẩn cho Poisson khi trung bình lớn (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-8-xap-xi-chuan-di-sau">bài 4.8</a>). <strong>Đề thi theo Montgomery:</strong> tham số là λ, hàm khối viết f(x).</div>

<h3>0. Đọc các ký hiệu và từ khoá trước</h3>
<div class="kv-grid">
<div class="kv"><span class="k">λ (lam-đa)</span><span class="v">chữ cái Hy Lạp "lambda". Là <em>số sự kiện trung bình trong khoảng mà câu hỏi đang hỏi</em>. Ví dụ "6 lỗi mỗi giờ" thì λ = 6 cho khoảng một giờ.</span></div>
<div class="kv"><span class="k">X, x</span><span class="v">X là biến ngẫu nhiên "số sự kiện trong khoảng"; x là một giá trị của nó: 0, 1, 2, 3, … không có chặn trên.</span></div>
<div class="kv"><span class="k">e ≈ 2.71828</span><span class="v">số Euler, cơ số của logarit tự nhiên. Máy tính cầm tay: phím e<sup>x</sup>; Python: <code>math.exp(x)</code>.</span></div>
<div class="kv"><span class="k">x!</span><span class="v">"x giai thừa" = x·(x − 1)·…·2·1, quy ước 0! = 1. Ví dụ 4! = 24.</span></div>
<div class="kv"><span class="k">f(x)</span><span class="v">hàm khối xác suất (PMF), f(x) = P(X = x) (bài 3.3).</span></div>
<div class="kv"><span class="k">μ, σ², V(X)</span><span class="v">kỳ vọng (μ = E(X)) và phương sai (σ² = V(X)); σ là độ lệch chuẩn, σ = √V(X).</span></div>
<div class="kv"><span class="k">Σ</span><span class="v">chữ xích-ma hoa, nghĩa là "cộng hết lại": Σ f(x) là cộng f(x) qua mọi x.</span></div>
</div>
<p><strong>Từ khoá tiếng Anh báo hiệu bài này:</strong> "<em>on average</em> / <em>mean of</em> … <em>per hour / per page / per month</em>" (trung bình … mỗi giờ / mỗi trang / mỗi tháng), "<em>randomly distributed</em>" (rải ngẫu nhiên), "<em>in a ten-minute interval</em>" (trong khoảng mười phút), "<em>Poisson distributed</em>" (có phân phối Poisson), "<em>use the Poisson distribution to approximate</em>" (dùng Poisson để xấp xỉ). Từ khoá cho biết phải tính bất đẳng thức nào: "<em>at least</em>" (ít nhất, ≥), "<em>at most / no more than</em>" (nhiều nhất / không quá, ≤), "<em>fewer than / less than</em>" (ít hơn, &lt;), "<em>more than</em>" (nhiều hơn, &gt;), "<em>exactly</em>" (đúng bằng, =), "<em>none / no</em>" (không có, = 0).</p>

<h3>1. Công thức từ đâu ra: cắt một giờ thành những lát thật mỏng</h3>
<p>Giả sử máy chủ của bạn báo lỗi 5xx (mã lỗi phía máy chủ, 500–599) trung bình λ = 3 lần mỗi giờ (số giả định). Làm sao tính P(đúng 2 lỗi trong giờ tới)? Ta không có "n" để cắm vào nhị thức của bài 3.5. Mẹo: <strong>tự tạo ra một n</strong>. Cắt giờ thành n lát bằng nhau — chẳng hạn n = 3600 giây. Nếu lát đủ ngắn, mỗi lát chứa 0 hoặc 1 lỗi (không bao giờ 2), và mỗi lát có cùng một xác suất nhỏ p = λ/n để có lỗi, độc lập với các lát khác. Khi đó số lỗi là nhị thức với n phép thử và p = λ/n:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Cắt thời gian</span><span class="lz-d">Chia khoảng thành n lát rất ngắn (giây, mili-giây…).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Mỗi lát là một phép thử</span><span class="lz-d">Có lỗi hay không, với p = λ/n, độc lập với các lát khác: nhị thức B(n, p = λ/n).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Cho lát mỏng vô hạn</span><span class="lz-d">n tăng mãi, p giảm dần, nhưng tích n·p = λ giữ nguyên.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Giới hạn là Poisson</span><span class="lz-d">P(X = x) → e<sup>−λ</sup>λ<sup>x</sup>/x!</span></div>
</div>
<p>Kiểm bằng số (chương trình 01): xác suất nhị thức của "đúng 2 lỗi" khi cắt càng mịn thì càng dừng lại ở giá trị Poisson.</p>
<pre><code class="language-python"># Poisson la gioi han cua nhi thuc / Poisson is the limit of the binomial
from math import comb, exp, factorial
lam = 3.0   # trung binh 3 loi 5xx moi gio (so gia dinh) / mean 3 errors per hour
k = 2
print(f"lam = {lam}, k = {k}")
print("Cat 1 gio thanh n lat, moi lat co loi voi xac suat p = lam / n")
for n in (6, 12, 60, 3600, 360000):
    p = lam / n
    pb = comb(n, k) * p**k * (1 - p)**(n - k)
    print(f"n = {n:&gt;6}  p = {p:.6f}  P(X = 2) nhi thuc = {pb:.6f}")
poi = exp(-lam) * lam**k / factorial(k)
print(f"Poisson: P(X = 2) = e^-3 * 3^2 / 2! = {poi:.6f}")</code></pre>
<div class="out">lam = 3.0, k = 2
Cat 1 gio thanh n lat, moi lat co loi voi xac suat p = lam / n
n =      6  p = 0.500000  P(X = 2) nhi thuc = 0.234375
n =     12  p = 0.250000  P(X = 2) nhi thuc = 0.232293
n =     60  p = 0.050000  P(X = 2) nhi thuc = 0.225882
n =   3600  p = 0.000833  P(X = 2) nhi thuc = 0.224073
n = 360000  p = 0.000008  P(X = 2) nhi thuc = 0.224042
Poisson: P(X = 2) = e^-3 * 3^2 / 2! = 0.224042</div>
<p>Giá trị nhị thức đi 0.234375 → 0.232293 → 0.225882 → 0.224073 → 0.224042 rồi đứng yên ở 0.224042, chính là đáp số Poisson. <strong>Vì sao giới hạn có dạng này</strong> (ba sự thật, không cần học giải tích): trong C(n, x)·(λ/n)<sup>x</sup>·(1 − λ/n)<sup>n−x</sup>, (1) n(n − 1)…(n − x + 1)/n<sup>x</sup> → 1 vì n khổng lồ thì mỗi thừa số gần bằng n; (2) (1 − λ/n)<sup>n</sup> → e<sup>−λ</sup> (đây là chỗ số e xuất hiện: "suy giảm liên tục"); (3) (1 − λ/n)<sup>−x</sup> → 1. Phần còn lại là λ<sup>x</sup>/x! · e<sup>−λ</sup>.</p>
<p><strong>Liên tưởng đời thường.</strong> Hạt mưa rơi trúng một viên gạch trong một phút; số người bước vào căng-tin FPTU từ 11:00 đến 11:05; lỗi đánh máy trên một trang. Mỗi thứ đều có vô số "khoảnh khắc" mà sự kiện <em>có thể</em> xảy ra, mỗi khoảnh khắc xác suất rất nhỏ, và bạn chỉ đếm tổng.</p>
<p><strong>Ba điều kiện của quá trình Poisson</strong> (định nghĩa của Montgomery, nói bằng lời thường). Chỉ được dùng Poisson khi khoảng có thể cắt thành các mẩu nhỏ sao cho:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Điều kiện 1 — không dồn cục</span><span class="lz-v">trong một mẩu rất nhỏ, hai sự kiện trở lên gần như không thể cùng xảy ra.</span></div>
<div class="lz-layer"><span class="lz-k">Điều kiện 2 — tốc độ không đổi</span><span class="lz-v">xác suất có một sự kiện trong một mẩu là như nhau cho mọi mẩu và tỉ lệ với độ dài mẩu (mẩu dài gấp đôi thì xác suất gấp đôi).</span></div>
<div class="lz-layer"><span class="lz-k">Điều kiện 3 — độc lập</span><span class="lz-v">chuyện xảy ra ở mẩu này không đổi chuyện xảy ra ở mẩu khác (không có trí nhớ).</span></div>
<div class="lz-layer"><span class="lz-k">Kết quả</span><span class="lz-v">số sự kiện X trong khoảng là Poisson với λ = tốc độ × độ dài khoảng.</span></div>
</div>
<p><strong>Nếu một điều kiện vỡ thì sao?</strong> Nếu lỗi đến theo <em>đợt</em> (một sự cố gây 30 lỗi cùng lúc), điều kiện 1 hoặc 3 vỡ và Poisson sai — ta đo điều này ở mục 3. Nếu 9 giờ tối đông hơn 3 giờ sáng, điều kiện 2 vỡ: chỉ dùng Poisson trong một khoảng mà tốc độ gần như không đổi. <strong>Ngụy biện con bạc:</strong> vì điều kiện 3, câu "vừa có lỗi xong nên chắc yên một lúc" là sai — xem <a href="https://en.wikipedia.org/wiki/Gambler%27s_fallacy" target="_blank" rel="noopener">Gambler's fallacy</a>.</p>

<h3>2. Công thức Poisson, từng ký hiệu một</h3>
<div class="formula"><span class="lbl">Hàm khối xác suất Poisson (Montgomery 3.9)</span>f(x) = P(X = x) = e<sup>−λ</sup> · λ<sup>x</sup> / x! , x = 0, 1, 2, …<br>μ = E(X) = λ &nbsp;&nbsp; σ² = V(X) = λ</div>
<ul>
<li><strong>λ</strong> — số sự kiện trung bình <em>trong khoảng của câu hỏi</em>; phải có λ &gt; 0.</li>
<li><strong>e<sup>−λ</sup></strong> — "xác suất không có gì, làm mốc": f(0) = e<sup>−λ</sup>. Nó cũng là thừa số làm cho tổng mọi xác suất bằng 1, vì e<sup>λ</sup> = 1 + λ + λ²/2! + λ³/3! + … nên Σ λ<sup>x</sup>/x! = e<sup>λ</sup>, nhân với e<sup>−λ</sup> ra 1.</li>
<li><strong>λ<sup>x</sup> / x!</strong> — lúc đầu tăng nhanh (λ<sup>x</sup>) rồi x! lấn át và dập tắt. Vì thế biểu đồ cột dâng lên đỉnh gần λ rồi tụt xuống: x không có chặn trên, nhưng số đếm quá lớn rất hiếm.</li>
</ul>
<p><strong>Điều kiện dùng:</strong> đếm sự kiện trong một khoảng (thời gian, độ dài, diện tích, thể tích); ba điều kiện ở trên đúng; λ cho sẵn hoặc tính được cho <em>đúng khoảng đó</em>. <strong>Không dùng</strong> khi có số phép thử có/không cố định (nhị thức), khi chờ thành công đầu tiên (hình học), hay khi bốc không hoàn lại từ lô nhỏ (siêu bội).</p>
<p><strong>Mẹo tính tay: truy hồi.</strong> Chia f(x + 1) cho f(x) được f(x + 1) = f(x) · λ/(x + 1). Bắt đầu từ f(0) = e<sup>−λ</sup> (bấm máy một lần) rồi leo: f(1) = f(0)·λ, f(2) = f(1)·λ/2, f(3) = f(2)·λ/3 … không bao giờ phải tính giai thừa lớn. Nó còn chỉ ra đỉnh (<em>mode</em>, giá trị khả dĩ nhất): f còn tăng khi λ/(x + 1) &gt; 1, tức khi x + 1 &lt; λ. Vậy giá trị hay gặp nhất là phần nguyên của λ; nếu λ là số nguyên thì x = λ − 1 và x = λ bằng nhau (λ = 6: x = 5 và x = 6).</p>

<h3>3. Trung bình = phương sai = λ: một "dấu vân tay" kiểm tra được</h3>
<p>Với nhị thức, μ = np và σ² = np(1 − p). Cắt giờ thành lát: n·p = λ, còn 1 − p = 1 − λ/n → 1 khi n khổng lồ. Vậy μ = λ và σ² = λ·(1 − λ/n) → λ. <strong>Trung bình và phương sai bằng nhau.</strong> Đây không chỉ là chuyện lạ: nó là một phép thử. Chương trình 06 mô phỏng 5000 giờ với λ = 6, mỗi giờ 3600 lát một giây, rồi so tần suất đếm được với công thức.</p>
<pre><code class="language-python"># Mo phong qua trinh Poisson: 1 gio chia 3600 giay / simulate a Poisson process
import random
from math import exp, factorial
random.seed(291)
lam = 6                    # 6 su kien moi gio =&gt; moi giay xac suat 6/3600
p = lam / 3600
gio = 5000                 # mo phong 5000 gio / 5000 simulated hours
dem = []
for _ in range(gio):
    dem.append(sum(1 for _ in range(3600) if random.random() &lt; p))
tb = sum(dem) / gio
pv = sum((c - tb)**2 for c in dem) / gio
print(f"Trung binh mau = {tb:.4f} (ly thuyet {lam})")
print(f"Phuong sai mau = {pv:.4f} (ly thuyet {lam})")
print("  x  tan suat  ly thuyet  bieu do")
for x in range(0, 13):
    tsuat = dem.count(x) / gio
    lt = exp(-lam) * lam**x / factorial(x)
    print(f"{x:&gt;3}   {tsuat:.4f}   {lt:.4f}   " + "#" * round(tsuat * 200))</code></pre>
<div class="out">Trung binh mau = 6.0204 (ly thuyet 6)
Phuong sai mau = 5.7988 (ly thuyet 6)
  x  tan suat  ly thuyet  bieu do
  0   0.0026   0.0025   #
  1   0.0124   0.0149   ##
  2   0.0404   0.0446   ########
  3   0.0844   0.0892   #################
  4   0.1354   0.1339   ###########################
  5   0.1694   0.1606   ##################################
  6   0.1638   0.1606   #################################
  7   0.1374   0.1377   ###########################
  8   0.1066   0.1033   #####################
  9   0.0652   0.0688   #############
 10   0.0400   0.0413   ########
 11   0.0228   0.0225   #####
 12   0.0098   0.0113   ##</div>
<p>Trung bình mẫu 6.0204 và phương sai mẫu 5.7988 đều gần 6, và tần suất mô phỏng bám sát f(x) (biểu đồ cột bằng ký tự, 200 ký tự ứng với xác suất 1). Giờ đến trường hợp nguy hiểm (chương trình 07): cùng trung bình 6 lỗi mỗi giờ, nhưng lỗi đến theo <em>cụm</em> — mỗi sự cố sinh đúng 3 lỗi cùng lúc.</p>
<pre><code class="language-python"># Poisson co trung binh = phuong sai; du lieu "don cum" thi khong / Poisson: mean = variance
import random
random.seed(2911)
def poisson_mau(lam):
    # thuat toan Knuth: nhan cac so ngau nhien den khi nho hon e^-lam / Knuth's method
    from math import exp
    nguong, k, tich = exp(-lam), 0, 1.0
    while True:
        tich *= random.random()
        if tich &lt;= nguong:
            return k
        k += 1
def tom_tat(ten, dem):
    n = len(dem)
    tb = sum(dem) / n
    pv = sum((c - tb)**2 for c in dem) / n
    print(f"{ten}: trung binh = {tb:.3f}, phuong sai = {pv:.3f}, phuong sai/trung binh = {pv / tb:.2f}")
gio = 2000
binh_thuong = [poisson_mau(6) for _ in range(gio)]
# don cum: moi su co (Poisson 2 lan/gio) keo theo dung 3 loi cung luc / clustered: each incident = 3 errors
don_cum = [3 * poisson_mau(2) for _ in range(gio)]
tom_tat("Binh thuong (Poisson 6)   ", binh_thuong)
tom_tat("Don cum (3 loi moi su co) ", don_cum)
print("Ly thuyet don cum: trung binh = 3*2 = 6, phuong sai = 9*2 = 18")</code></pre>
<div class="out">Binh thuong (Poisson 6)   : trung binh = 6.016, phuong sai = 6.051, phuong sai/trung binh = 1.01
Don cum (3 loi moi su co) : trung binh = 6.210, phuong sai = 18.640, phuong sai/trung binh = 3.00
Ly thuyet don cum: trung binh = 3*2 = 6, phuong sai = 9*2 = 18</div>
<p>Lưu lượng bình thường cho phương sai/trung bình ≈ 1.01. Lưu lượng dồn cụm cho ≈ 3.00 — cùng trung bình mà phương sai gấp ba. Lý thuyết dự đoán 3·2 = 6 cho trung bình và 9·2 = 18 cho phương sai. <strong>Quy tắc ngón tay cái:</strong> nếu phương sai lớn hơn hẳn trung bình thì dữ liệu bị <em>quá phân tán</em> (overdispersion: rải rộng hơn mức Poisson cho phép) và Poisson đánh giá thấp khả năng có đợt tăng vọt.</p>
<div class="callout warn"><strong>Góc kẻ xấu.</strong> Người gõ sai mật khẩu tạo ra các lần đăng nhập thất bại trông giống Poisson: lẻ tẻ và hiếm. Con bot nhồi thông tin đăng nhập (credential stuffing: thử hàng nghìn cặp tên/mật khẩu rò rỉ) hoặc đợt tràn request lại tạo ra <em>đợt</em>: số đếm mỗi phút bỗng có phương sai vượt xa trung bình, và số đếm một phút vượt xa mức nền. Đó chính là cách một cảnh báo đơn giản hoạt động: ước lượng λ vào những ngày bình thường, rồi báo động khi số đếm "quá hiếm" theo Poisson (mục "Ở công ty"). Cách đối phó của bot là chạy chậm cho giống Poisson — nên hệ thống thật còn nhìn vào <em>ai</em> gửi request, chứ không chỉ <em>bao nhiêu</em>.</div>

<h3>4. Bẫy số 1: λ phải khớp với khoảng — đổi đơn vị</h3>
<p>Đề thi rất thích dạng này: cho tốc độ theo một đơn vị, hỏi theo đơn vị khác. <strong>λ không phải thuộc tính của máy chủ; nó là thuộc tính của "máy chủ + khoảng".</strong> Quy tắc gói trong một dòng:</p>
<div class="formula"><span class="lbl">Đổi khoảng</span>λ<sub>mới</sub> = (trung bình mỗi đơn vị) × (độ dài khoảng mới, cùng đơn vị)</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tìm tốc độ</span><span class="lz-d">"6 lỗi mỗi giờ": tốc độ = 6 trên 60 phút.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tìm khoảng được hỏi</span><span class="lz-d">"trong 15 phút": 15 phút = 0.25 giờ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Nhân</span><span class="lz-d">λ = 6 × 0.25 = 1.5. Lúc này mới thay λ vào f(x).</span></div>
</div>
<table>
<thead><tr><th>Đề cho</th><th>Khoảng trong câu hỏi</th><th>λ cần dùng</th></tr></thead>
<tbody>
<tr><td>6 mỗi giờ</td><td>15 phút</td><td>6 × 15/60 = 1.5</td></tr>
<tr><td>6 mỗi giờ</td><td>30 phút</td><td>6 × 30/60 = 3</td></tr>
<tr><td>6 mỗi giờ</td><td>2 giờ</td><td>6 × 2 = 12</td></tr>
<tr><td>0.8 lỗi mỗi trang</td><td>5 trang</td><td>0.8 × 5 = 4</td></tr>
<tr><td>360 lỗi trong 300 trang</td><td>1 trang</td><td>360/300 = 1.2</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — cắm luôn con số đề cho.</strong> "Trung bình 6 lỗi mỗi giờ; xác suất không có lỗi nào trong 15 phút" — nhiều bạn viết e<sup>−6</sup> = 0.0025, nhưng λ đúng là 1.5 và đáp số là e<sup>−1.5</sup> = 0.2231 (chương trình 03 bên dưới). Phương án sai kia luôn nằm sẵn trong danh sách. <strong>Cách tránh:</strong> trước khi viết e<sup>−λ</sup>, hãy nói thành lời "λ cho <em>khoảng này</em> bằng …". Tự kiểm: khoảng ngắn hơn ⇒ λ nhỏ hơn ⇒ "không có sự kiện nào" trở nên <em>dễ</em> xảy ra hơn, không bao giờ khó hơn.</p></div>
<p><strong>Nếu ghép khoảng lại thì sao?</strong> Số đếm ở các khoảng không chồng lên nhau là các biến Poisson độc lập, và tổng trên khoảng dài hơn là Poisson với các λ cộng lại (đó chính là lý do λ tăng tỉ lệ với độ dài). Hai luồng độc lập có trung bình 2.5 và 3.5 ghép thành một luồng trung bình 6 (kiểm ở mục ★).</p>

<h3>5. Dịch lời văn thành bất đẳng thức (xác suất tích luỹ)</h3>
<table>
<thead><tr><th>Lời trong đề</th><th>Biến cố</th><th>Cách tính</th></tr></thead>
<tbody>
<tr><td>exactly k (đúng k)</td><td>X = k</td><td>f(k)</td></tr>
<tr><td>none / no events (không có)</td><td>X = 0</td><td>e<sup>−λ</sup></td></tr>
<tr><td>at most k / no more than k (nhiều nhất k)</td><td>X ≤ k</td><td>f(0) + f(1) + … + f(k)</td></tr>
<tr><td>fewer than k / less than k (ít hơn k)</td><td>X ≤ k − 1</td><td>f(0) + … + f(k − 1)</td></tr>
<tr><td>at least k (ít nhất k)</td><td>X ≥ k</td><td>1 − (f(0) + … + f(k − 1))</td></tr>
<tr><td>more than k (nhiều hơn k)</td><td>X ≥ k + 1</td><td>1 − (f(0) + … + f(k))</td></tr>
<tr><td>between a and b, inclusive (từ a đến b)</td><td>a ≤ X ≤ b</td><td>f(a) + … + f(b)</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "at least" và "fewer than" lệch một đơn vị.</strong> "At least 3" là 1 − P(X ≤ 2), không phải 1 − P(X ≤ 3). "Fewer than 2" là P(X ≤ 1), không phải P(X ≤ 2). Với biến rời rạc, dấu &lt; hay ≤ <em>có</em> khác nhau (không như biến liên tục ở Chương 4). Hãy viết biến cố thành tập các số nguyên rồi mới cộng.</p></div>

<h3>6. Poisson như phép xấp xỉ của nhị thức (n lớn, p nhỏ)</h3>
<p>Mục 1 đã cho thấy: B(n, p) với n lớn và p nhỏ gần như là Poisson với <strong>λ = np</strong>. Điều này hữu ích khi C(n, x) với n = 2000 quá nặng khi tính tay, hoặc khi đề ghi "use the Poisson distribution to approximate".</p>
<div class="formula"><span class="lbl">Xấp xỉ nhị thức bằng Poisson</span>B(n, p) ≈ Poisson(λ = n·p) &nbsp;&nbsp; khi n lớn, p nhỏ<br>phương sai nhị thức np(1 − p) ≈ np = λ vì 1 − p ≈ 1</div>
<ul>
<li><strong>Khi nào tốt:</strong> n lớn (ít nhất vài chục, thường hàng trăm trở lên), p nhỏ, np vừa phải. Quy ước hay gặp là n ≥ 20 và p ≤ 0.05, nhưng đó không phải luật cứng và mỗi sách một khác — đề sẽ bảo bạn xấp xỉ, hoặc cho n rất lớn.</li>
<li><strong>Khi nào tệ:</strong> nếu p không nhỏ thì phương sai nhị thức np(1 − p) rõ ràng nhỏ hơn λ = np. Ví dụ n = 10, p = 0.5: phương sai nhị thức là 2.5 còn Poisson (λ = 5) có phương sai 5.</li>
<li><strong>Lỗi đánh máy "rải ngẫu nhiên"</strong> cũng là ý đó: 200 lỗi rải ngẫu nhiên trên 500 trang nghĩa là mỗi lỗi rơi vào một trang cho trước với p = 1/500, nên số lỗi trên một trang là B(200, 1/500) ≈ Poisson(0.4).</li>
</ul>

<h3>7. Cây chọn phân phối cho cả chương</h3>
<p>Bạn đã có sáu phân phối rời rạc. Đề thi không bao giờ nói tên; bạn phải quyết định từ câu chuyện. Hỏi lần lượt:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Mọi kết cục có khả năng như nhau không?</div><div class="lz-nsub">Xúc xắc đều, chọn ngẫu nhiên trong m mục ⇒ <strong>đều rời rạc</strong> (bài 3.5): f(x) = 1/m.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Có n phép thử có/không cố định, độc lập, cùng p, và bạn đếm số thành công?</div><div class="lz-nsub">⇒ <strong>nhị thức</strong> (3.5). n khổng lồ và p cực nhỏ ⇒ xấp xỉ Poisson (bài này).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bạn lặp phép thử cho đến lần thành công đầu tiên (hoặc thứ r)?</div><div class="lz-nsub">⇒ <strong>hình học</strong> (đầu tiên) hoặc <strong>nhị thức âm</strong> (thứ r) (bài 3.6).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Bạn bốc n phần tử không hoàn lại từ lô nhỏ N phần tử có K phần tử đặc biệt?</div><div class="lz-nsub">⇒ <strong>siêu bội</strong> (bài 3.7).</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Bạn đếm sự kiện trong một khoảng thời gian/độ dài/diện tích, cho tốc độ trung bình, không có n?</div><div class="lz-nsub">⇒ <strong>Poisson</strong> (bài này). Còn <em>thời gian giữa</em> các sự kiện là phân phối mũ (bài 4.9).</div></div></div>
</div>
<p>Chương trình 08 tính một ví dụ cho mỗi loại, để bạn thấy cùng kiểu hỏi "đúng x" mà mỗi câu chuyện dùng một công thức khác:</p>
<pre><code class="language-python"># Cay chon phan phoi cho ca chuong 3: moi tinh huong -&gt; mot phan phoi / pick the distribution
from math import comb, exp, factorial
def deu(x, m):             return 1 / m
def nhi_thuc(x, n, p):     return comb(n, x) * p**x * (1 - p)**(n - x)
def hinh_hoc(x, p):        return (1 - p)**(x - 1) * p
def sieu_boi(x, N, K, n):  return comb(K, x) * comb(N - K, n - x) / comb(N, n)
def poisson(x, lam):       return exp(-lam) * lam**x / factorial(x)
bang = [
    ("Tung xuc xac 6 mat, mat 3",            "deu roi rac",        deu(3, 6)),
    ("10 lan dang nhap, moi lan loi p=0.1, dung 2 loi", "nhi thuc", nhi_thuc(2, 10, 0.1)),
    ("Thu den khi thanh cong dau tien, p=0.2, lan thu 3", "hinh hoc", hinh_hoc(3, 0.2)),
    ("Lo 20 may, 6 loi, lay 5 khong hoan lai, dung 1 loi", "sieu boi", sieu_boi(1, 20, 6, 5)),
    ("Trung binh 6 loi 5xx moi gio, dung 4 loi",  "Poisson",       poisson(4, 6)),
]
for mo_ta, ten, xs in bang:
    print(f"{ten:&lt;12} P = {xs:.4f}   &lt;- {mo_ta}")</code></pre>
<div class="out">deu roi rac  P = 0.1667   &lt;- Tung xuc xac 6 mat, mat 3
nhi thuc     P = 0.1937   &lt;- 10 lan dang nhap, moi lan loi p=0.1, dung 2 loi
hinh hoc     P = 0.1280   &lt;- Thu den khi thanh cong dau tien, p=0.2, lan thu 3
sieu boi     P = 0.3874   &lt;- Lo 20 may, 6 loi, lay 5 khong hoan lai, dung 1 loi
Poisson      P = 0.1339   &lt;- Trung binh 6 loi 5xx moi gio, dung 4 loi</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — câu chuyện, không phải con số, chọn phân phối.</strong> "Trung bình 6 mỗi giờ" là Poisson; "10 lần thử, mỗi lần lỗi với xác suất 0.1" là nhị thức, dù cả hai đều hỏi "đúng 2". Hãy tìm: có n phép thử không? có λ theo khoảng không? có chờ thành công đầu tiên không? có lô không hoàn lại không?</p></div>

<h3>✍ Ví dụ tính tay</h3>
<p><strong>Ví dụ 1 (dễ).</strong> Lỗi 5xx của một máy chủ web xảy ra trung bình 6 lần mỗi giờ (số giả định). Xác suất có đúng 4 lỗi trong giờ tới? Nhiều nhất 2 lỗi?</p>
<ul>
<li><strong>Nhận diện:</strong> đếm số lần trong một khoảng thời gian có trung bình cho trước ⇒ Poisson. Khoảng hỏi là một giờ = đơn vị đề cho, nên λ = 6. "exactly 4" ⇒ x = 4; "at most 2" ⇒ X ≤ 2.</li>
<li>Công thức: f(x) = e<sup>−6</sup>·6<sup>x</sup>/x!, với e<sup>−6</sup> ≈ 0.002479.</li>
<li>f(4) = 0.002479 · 6<sup>4</sup>/4! = 0.002479 · 1296/24 = 0.002479 · 54 ≈ <strong>0.1339</strong>.</li>
<li>P(X ≤ 2) = f(0) + f(1) + f(2) = 0.002479·(1 + 6 + 18) = 0.002479 · 25 ≈ <strong>0.0620</strong> (vì 6<sup>2</sup>/2! = 18).</li>
<li>Kiểm bằng truy hồi: f(1) = f(0)·6 = 0.014873; f(2) = f(1)·6/2 = 0.044618; f(3) = 0.089235; f(4) = 0.133853.</li>
<li><strong>Kết luận:</strong> khoảng 13.39% có đúng 4 lỗi; chỉ 6.20% có 2 lỗi trở xuống — một giờ yên ắng là hiếm khi trung bình là 6.</li>
</ul>
<pre><code class="language-python"># Vi du 1: loi 5xx trung binh 6 lan moi gio (so gia dinh) / 5xx errors, mean 6 per hour
from math import exp, factorial
lam = 6
def f(x):
    return exp(-lam) * lam**x / factorial(x)
print(f"e^-6 = {exp(-lam):.6f}")
for x in range(0, 5):
    print(f"P(X = {x}) = {f(x):.6f}")
print(f"P(X = 4) = e^-6 * 6^4 / 4! = {exp(-lam) * 6**4 / 24:.4f}")
print(f"P(X &lt;= 2) = {f(0) + f(1) + f(2):.4f}")
print(f"P(X &gt;= 3) = 1 - P(X &lt;= 2) = {1 - f(0) - f(1) - f(2):.4f}")
# truy hoi / recurrence: f(x+1) = f(x) * lam / (x + 1)
g = exp(-lam)
for x in range(0, 4):
    g = g * lam / (x + 1)
print(f"Truy hoi toi x = 4: {g:.6f}")</code></pre>
<div class="out">e^-6 = 0.002479
P(X = 0) = 0.002479
P(X = 1) = 0.014873
P(X = 2) = 0.044618
P(X = 3) = 0.089235
P(X = 4) = 0.133853
P(X = 4) = e^-6 * 6^4 / 4! = 0.1339
P(X &lt;= 2) = 0.0620
P(X &gt;= 3) = 1 - P(X &lt;= 2) = 0.9380
Truy hoi toi x = 4: 0.133853</div>
<p><strong>Ví dụ 2 (đổi đơn vị).</strong> Cùng máy chủ, trung bình 6 lỗi mỗi giờ. (a) P(không có lỗi nào trong 15 phút tới)? (b) P(ít nhất 1 lỗi trong 15 phút)? (c) P(ít nhất 2 lỗi trong 30 phút)?</p>
<ul>
<li><strong>Nhận diện:</strong> khoảng hỏi (15 hoặc 30 phút) khác đơn vị đề cho (giờ) ⇒ đổi λ trước. Từ khoá: "none" (không có), "at least 1" (dùng phần bù), "at least 2" (= 1 − P(X ≤ 1)).</li>
<li>(a) λ = 6 · 15/60 = 1.5. P(X = 0) = e<sup>−1.5</sup> ≈ <strong>0.2231</strong>.</li>
<li>(b) P(X ≥ 1) = 1 − 0.2231 = <strong>0.7769</strong>.</li>
<li>(c) λ = 6 · 30/60 = 3. P(X ≥ 2) = 1 − [f(0) + f(1)] = 1 − e<sup>−3</sup>(1 + 3) = 1 − 0.049787 · 4 = 1 − 0.19915 ≈ <strong>0.8009</strong>.</li>
<li><strong>Đáp số sai bạn phải nhận ra:</strong> dùng λ = 6 cho 15 phút ra e<sup>−6</sup> = 0.0025.</li>
<li><strong>Kết luận:</strong> ở mỗi ô 15 phút có 22.31% khả năng máy chủ sạch lỗi, và trong nửa giờ bạn thấy ít nhất 2 lỗi với xác suất 80.09%.</li>
</ul>
<pre><code class="language-python"># Vi du 2: doi don vi, 6 loi moi gio -&gt; khoang 15 phut / unit change: per hour -&gt; 15 minutes
from math import exp, factorial
def f(x, lam):
    return exp(-lam) * lam**x / factorial(x)
rate_gio = 6                      # loi moi gio / errors per hour
for phut in (15, 30, 120):
    lam = rate_gio * phut / 60
    print(f"{phut:&gt;3} phut: lam = {lam}")
lam15 = rate_gio * 15 / 60
print(f"P(X = 0 trong 15 phut) = e^-1.5 = {f(0, lam15):.4f}")
print(f"P(X &gt;= 1 trong 15 phut) = 1 - e^-1.5 = {1 - f(0, lam15):.4f}")
lam30 = rate_gio * 30 / 60
print(f"P(X &gt;= 2 trong 30 phut) = 1 - e^-3 * (1 + 3) = {1 - f(0, lam30) - f(1, lam30):.4f}")
print("SAI (quen doi don vi, dung lam = 6 cho 15 phut):")
print(f"P(X = 0) = e^-6 = {f(0, 6):.4f}")</code></pre>
<div class="out"> 15 phut: lam = 1.5
 30 phut: lam = 3.0
120 phut: lam = 12.0
P(X = 0 trong 15 phut) = e^-1.5 = 0.2231
P(X &gt;= 1 trong 15 phut) = 1 - e^-1.5 = 0.7769
P(X &gt;= 2 trong 30 phut) = 1 - e^-3 * (1 + 3) = 0.8009
SAI (quen doi don vi, dung lam = 6 cho 15 phut):
P(X = 0) = e^-6 = 0.0025</div>
<p><strong>Ví dụ 3 (lỗi đánh máy mỗi trang).</strong> Một báo cáo 300 trang có 360 lỗi đánh máy rải ngẫu nhiên (randomly distributed). Tính (a) P(một trang có đúng 3 lỗi); (b) P(một trang có nhiều nhất 2 lỗi); (c) P(một trang có ít nhất 1 lỗi); (d) P(hai trang liên tiếp cộng lại không có lỗi nào); (e) kỳ vọng số trang có đúng 3 lỗi trong 300 trang.</p>
<ul>
<li><strong>Nhận diện:</strong> "randomly distributed throughout" ⇒ Poisson theo trang, với λ = 360/300 = 1.2 lỗi mỗi trang.</li>
<li>e<sup>−1.2</sup> ≈ 0.301194.</li>
<li>(a) f(3) = 0.301194 · 1.2<sup>3</sup>/3! = 0.301194 · 1.728/6 = 0.301194 · 0.288 ≈ <strong>0.0867</strong>.</li>
<li>(b) P(X ≤ 2) = 0.301194·(1 + 1.2 + 0.72) = 0.301194 · 2.92 ≈ <strong>0.8795</strong>.</li>
<li>(c) P(X ≥ 1) = 1 − e<sup>−1.2</sup> = 1 − 0.3012 ≈ <strong>0.6988</strong>.</li>
<li>(d) hai trang ⇒ λ = 2 · 1.2 = 2.4; P(X = 0) = e<sup>−2.4</sup> ≈ <strong>0.0907</strong>.</li>
<li>(e) 300 · 0.0867 ≈ <strong>26</strong> trang (kỳ vọng số trang = số trang × xác suất).</li>
<li><strong>Kết luận:</strong> khoảng 7 trang trong 10 có ít nhất một lỗi, và chỉ 9% cặp hai trang hoàn toàn sạch.</li>
</ul>
<pre><code class="language-python"># Vi du 3: loi danh may tren moi trang / typing errors per page
from math import exp, factorial
trang, loi = 300, 360              # 360 loi rai ngau nhien tren 300 trang / 360 typos over 300 pages
lam = loi / trang
def f(x, lam):
    return exp(-lam) * lam**x / factorial(x)
print(f"lam = {loi}/{trang} = {lam} loi moi trang")
print(f"P(X = 3) = e^-1.2 * 1.2^3 / 3! = {f(3, lam):.4f}")
print(f"P(X &lt;= 2) = e^-1.2 * (1 + 1.2 + 0.72) = {f(0, lam) + f(1, lam) + f(2, lam):.4f}")
print(f"P(X &gt;= 1) = 1 - e^-1.2 = {1 - f(0, lam):.4f}")
lam2 = 2 * lam
print(f"2 trang: lam = {lam2:.1f}, P(khong loi) = e^-2.4 = {f(0, lam2):.4f}")
print(f"2 trang: P(X &gt;= 1) = {1 - f(0, lam2):.4f}")
print(f"So trang ky vong co dung 3 loi trong 300 trang: {trang * f(3, lam):.1f}")</code></pre>
<div class="out">lam = 360/300 = 1.2 loi moi trang
P(X = 3) = e^-1.2 * 1.2^3 / 3! = 0.0867
P(X &lt;= 2) = e^-1.2 * (1 + 1.2 + 0.72) = 0.8795
P(X &gt;= 1) = 1 - e^-1.2 = 0.6988
2 trang: lam = 2.4, P(khong loi) = e^-2.4 = 0.0907
2 trang: P(X &gt;= 1) = 0.9093
So trang ky vong co dung 3 loi trong 300 trang: 26.0</div>
<p><strong>Ví dụ 4 (ngang đề FE: nhị thức xấp xỉ bằng Poisson).</strong> Một API gateway xử lý n = 2000 request trong một phút; mỗi request lỗi độc lập với xác suất p = 0.002 (số giả định). Gọi X là số request lỗi. (a) Tìm E(X) và V(X). (b) Dùng Poisson xấp xỉ P(X ≥ 6). (c) Xấp xỉ P(2 ≤ X ≤ 5). (d) So với nhị thức chính xác.</p>
<ul>
<li><strong>Nhận diện:</strong> đúng n phép thử với xác suất p ⇒ nhị thức; nhưng n lớn, p rất nhỏ và đề bảo "use Poisson to approximate" ⇒ λ = np = 2000 · 0.002 = 4.</li>
<li>(a) E(X) = λ = 4; V(X) ≈ λ = 4 (phương sai nhị thức chính xác là np(1 − p) = 3.992).</li>
<li>(b) P(X ≥ 6) = 1 − P(X ≤ 5). Với e<sup>−4</sup> = 0.018316: f(0) = 0.0183, f(1) = 0.0733, f(2) = 0.1465, f(3) = 0.1954, f(4) = 0.1954, f(5) = 0.1563; tổng khoảng 0.7851 ⇒ P(X ≥ 6) ≈ <strong>0.2149</strong>.</li>
<li>(c) P(2 ≤ X ≤ 5) = 0.1465 + 0.1954 + 0.1954 + 0.1563 ≈ <strong>0.6936</strong>.</li>
<li>(d) Nhị thức chính xác: 0.2147 và 0.6939 — chỉ khác ở chữ số thập phân thứ tư.</li>
<li><strong>Kết luận:</strong> trung bình 4 request lỗi mỗi phút; xác suất có từ 6 lỗi trở lên khoảng 21.5%. Poisson biến một phép tính khổng lồ thành sáu số hạng ngắn.</li>
</ul>
<pre><code class="language-python"># Vi du 4: xap xi nhi thuc bang Poisson / Poisson approximation to the binomial
from math import comb, exp, factorial
n, p = 2000, 0.002        # 2000 request, moi request loi voi xac suat 0.002 (so gia dinh)
lam = n * p
def nt(x):
    return comb(n, x) * p**x * (1 - p)**(n - x)
def po(x):
    return exp(-lam) * lam**x / factorial(x)
print(f"n = {n}, p = {p}, lam = n*p = {lam}")
print(f"E(X) = {n * p}, V(X) nhi thuc = {n * p * (1 - p):.4f}, V(X) Poisson = {lam}")
print("  x   nhi thuc   Poisson")
for x in range(0, 9):
    print(f"{x:&gt;3}   {nt(x):.4f}     {po(x):.4f}")
print(f"P(X &gt;= 6): nhi thuc {1 - sum(nt(x) for x in range(6)):.4f}, Poisson {1 - sum(po(x) for x in range(6)):.4f}")
print(f"P(2 &lt;= X &lt;= 5): nhi thuc {sum(nt(x) for x in range(2, 6)):.4f}, Poisson {sum(po(x) for x in range(2, 6)):.4f}")</code></pre>
<div class="out">n = 2000, p = 0.002, lam = n*p = 4.0
E(X) = 4.0, V(X) nhi thuc = 3.9920, V(X) Poisson = 4.0
  x   nhi thuc   Poisson
  0   0.0182     0.0183
  1   0.0731     0.0733
  2   0.1465     0.1465
  3   0.1955     0.1954
  4   0.1956     0.1954
  5   0.1564     0.1563
  6   0.1042     0.1042
  7   0.0595     0.0595
  8   0.0297     0.0298
P(X &gt;= 6): nhi thuc 0.2147, Poisson 0.2149
P(2 &lt;= X &lt;= 5): nhi thuc 0.6939, Poisson 0.6936</div>
<p>Lưu ý: cộng tay các số hạng đã làm tròn 4 chữ số có thể lệch Python ở chữ số cuối; đáp án đề thi là kết quả tính đủ chữ số (0.2149 và 0.6936).</p>

<h3>🐍 Kiểm bằng Python</h3>
<p>Hai chương trình ở mục 3 (06 và 07) là phần kiểm tổng hợp của bài: chúng xác nhận công thức bằng mô phỏng (06), và cho thấy cách <em>kiểm tra</em> dữ liệu thật có giống Poisson không qua tỉ số phương sai/trung bình (07). Muốn chạy chương trình nào: lưu thành tệp, ví dụ <code>poisson.py</code>, rồi gõ <code>python3 poisson.py</code> (Mac) hoặc <code>py poisson.py</code> (Windows). Chỉ cần thư viện chuẩn. Vì <code>random.seed(…)</code> được cố định nên output của bạn giống hệt output in ở đây.</p>
<div class="callout ok"><strong>Excel cũng làm được:</strong> <code>=POISSON.DIST(x, mean, FALSE)</code> cho f(x); với <code>TRUE</code> cho P(X ≤ x). Đối số <em>mean</em> là λ <em>của khoảng bạn hỏi</em> — cùng một cái bẫy như trên giấy.</div>

<h3>🎯 Đề thi hay hỏi</h3>
<p><strong>(a) Các dạng câu</strong> (rút từ câu PT/FE thật, nói định tính): (1) <em>giá trị đúng</em>: "số … có phân phối Poisson với trung bình λ; tìm xác suất đúng x" (số cá voi thấy mỗi chuyến, số cuộc gọi khẩn cấp mỗi ngày); (2) <em>tích luỹ</em>: "nhiều nhất một lần trong tháng tới" ⇒ f(0) + f(1); (3) <em>lỗi đánh máy trong sách</em>: số trang và số lỗi "rải ngẫu nhiên" ⇒ λ = số lỗi / số trang; (4) <em>đổi đơn vị</em>: tốc độ theo giờ, khoảng theo phút; (5) <em>Poisson có trung bình lớn xấp xỉ bằng chuẩn</em> (khoảng mười phút trung bình 25, "không quá 20") — dạng này thuộc <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-8-xap-xi-chuan-di-sau">bài 4.8</a> cùng hiệu chỉnh liên tục; (6) <em>khái niệm</em>: trung bình và phương sai của Poisson đều bằng λ.</p>
<p><strong>Từ khoá báo hiệu:</strong> "Poisson distributed", "on average … per …", "randomly distributed", "at most / at least / no more than / fewer than", "in a … -minute interval".</p>
<p><strong>(b) Câu trắc nghiệm kiểu đề thật</strong> (số khác đề thật; <code>09-de.py</code> bên dưới kiểm mọi đáp số):</p>
<p><strong>Câu 1.</strong> The number of emergency calls received per day by a campus security desk has a Poisson distribution with a mean of 3.2. The probability of exactly 2 calls in a day is: &nbsp;A. 0.2226 &nbsp; B. 0.3799 &nbsp; C. 0.2087 &nbsp; D. 0.0408.<br><strong>Đáp án C.</strong> f(2) = e<sup>−3.2</sup>·3.2<sup>2</sup>/2! = 0.040762 · 10.24/2 = 0.040762 · 5.12 ≈ 0.2087. <em>Nhiễu:</em> A = P(X = 3), giá trị bên cạnh; B = P(X ≤ 2), tính tích luỹ thay vì "đúng"; D = chỉ e<sup>−3.2</sup>, quên λ<sup>x</sup>/x!.</p>
<p><strong>Câu 2.</strong> Calls arrive at a help desk at a mean rate of 12 per hour (Poisson). The probability that no call arrives in a given 10-minute period is: &nbsp;A. 0.1353 &nbsp; B. 0.8647 &nbsp; C. 0.2707 &nbsp; D. 0.8187.<br><strong>Đáp án A.</strong> λ = 12 · 10/60 = 2; P(X = 0) = e<sup>−2</sup> ≈ 0.1353. <em>Nhiễu:</em> B = 1 − 0.1353 = P(X ≥ 1), trả lời câu hỏi ngược lại; C = P(X = 1) với λ = 2, lệch một giá trị; D = e<sup>−0.2</sup>, từ λ = 12/60 (đổi ra một phút chứ không phải mười phút).</p>
<p><strong>Câu 3.</strong> A proofreader finds on average 0.8 typing errors per page, randomly distributed. The probability of at least one error in two randomly chosen pages is: &nbsp;A. 0.5507 &nbsp; B. 0.2019 &nbsp; C. 0.3230 &nbsp; D. 0.7981.<br><strong>Đáp án D.</strong> Hai trang ⇒ λ = 1.6; P(X ≥ 1) = 1 − e<sup>−1.6</sup> = 1 − 0.2019 = 0.7981. <em>Nhiễu:</em> A = 1 − e<sup>−0.8</sup> là đáp số cho <em>một</em> trang (quên nhân đôi λ); B = e<sup>−1.6</sup> = P(X = 0), quên lấy phần bù; C = P(X = 1) cho hai trang.</p>
<p><strong>Câu 4.</strong> Each of 1000 items is defective independently with probability 0.003. Use the Poisson distribution to approximate the probability that at most 2 items are defective: &nbsp;A. 0.1991 &nbsp; B. 0.4232 &nbsp; C. 0.2240 &nbsp; D. 0.6472.<br><strong>Đáp án B.</strong> λ = np = 3; P(X ≤ 2) = e<sup>−3</sup>(1 + 3 + 4.5) = 0.049787 · 8.5 ≈ 0.4232. <em>Nhiễu:</em> A = P(X ≤ 1) (đọc "at most 2" thành "fewer than 2"); C = chỉ P(X = 2); D = P(X ≤ 3), thừa một số hạng.</p>
<p><strong>Câu 5.</strong> X is Poisson with mean 4.5. The standard deviation of X is: &nbsp;A. 4.5000 &nbsp; B. 2.2500 &nbsp; C. 2.1213 &nbsp; D. 20.2500.<br><strong>Đáp án C.</strong> V(X) = λ = 4.5, nên σ = √4.5 ≈ 2.1213. <em>Nhiễu:</em> A = phương sai (quên căn); B = λ/2, nhớ nửa vời công thức; D = λ<sup>2</sup>, lẫn với E(X)<sup>2</sup>.</p>
<p><strong>Câu 6.</strong> The number of defects per metre of a cable is Poisson with mean 2.5. The probability that a randomly chosen metre has fewer than 2 defects is: &nbsp;A. 0.2052 &nbsp; B. 0.2873 &nbsp; C. 0.0821 &nbsp; D. 0.5438.<br><strong>Đáp án B.</strong> "Fewer than 2" ⇒ X ≤ 1: e<sup>−2.5</sup>(1 + 2.5) = 0.082085 · 3.5 ≈ 0.2873. <em>Nhiễu:</em> A = chỉ P(X = 1); C = chỉ P(X = 0); D = P(X ≤ 2), đọc "fewer than" thành "at most".</p>
<pre><code class="language-python"># Kiem dap so 6 cau trac nghiem trong muc "De thi hay hoi" / answers for the exam questions
from math import exp, factorial, comb, sqrt
def f(x, lam):
    return exp(-lam) * lam**x / factorial(x)
def kq(so, dung, nhieu):
    print(f"Cau {so}: dap an dung = {dung:.4f}")
    for ten, v in nhieu:
        print(f"   {ten} = {v:.4f}")
kq(1, f(2, 3.2), [("P(X = 3)", f(3, 3.2)), ("P(X &lt;= 2)", f(0, 3.2) + f(1, 3.2) + f(2, 3.2)), ("e^-3.2", exp(-3.2))])
lam = 12 * 10 / 60
kq(2, f(0, lam), [("P(X &gt;= 1)", 1 - f(0, lam)), ("P(X = 1)", f(1, lam)), ("quen doi don vi: e^-0.2", exp(-0.2))])
lam = 0.8 * 2
kq(3, 1 - f(0, lam), [("1 trang: P(X &gt;= 1)", 1 - f(0, 0.8)), ("P(X = 0) hai trang", f(0, lam)), ("P(X = 1) hai trang", f(1, lam))])
lam = 1000 * 0.003
kq(4, f(0, lam) + f(1, lam) + f(2, lam), [("P(X &lt; 2)", f(0, lam) + f(1, lam)), ("P(X = 2)", f(2, lam)), ("P(X &lt;= 3)", sum(f(x, lam) for x in range(4)))])
kq(5, sqrt(4.5), [("V(X)", 4.5), ("lam / 2", 4.5 / 2), ("lam^2", 4.5**2)])
lam = 2.5
kq(6, f(0, lam) + f(1, lam), [("P(X = 1)", f(1, lam)), ("P(X &lt; 1)", f(0, lam)), ("P(X &lt;= 2)", f(0, lam) + f(1, lam) + f(2, lam))])</code></pre>
<div class="out">Cau 1: dap an dung = 0.2087
   P(X = 3) = 0.2226
   P(X &lt;= 2) = 0.3799
   e^-3.2 = 0.0408
Cau 2: dap an dung = 0.1353
   P(X &gt;= 1) = 0.8647
   P(X = 1) = 0.2707
   quen doi don vi: e^-0.2 = 0.8187
Cau 3: dap an dung = 0.7981
   1 trang: P(X &gt;= 1) = 0.5507
   P(X = 0) hai trang = 0.2019
   P(X = 1) hai trang = 0.3230
Cau 4: dap an dung = 0.4232
   P(X &lt; 2) = 0.1991
   P(X = 2) = 0.2240
   P(X &lt;= 3) = 0.6472
Cau 5: dap an dung = 2.1213
   V(X) = 4.5000
   lam / 2 = 2.2500
   lam^2 = 20.2500
Cau 6: dap an dung = 0.2873
   P(X = 1) = 0.2052
   P(X &lt; 1) = 0.0821
   P(X &lt;= 2) = 0.5438</div>
<p><strong>(c) Mẹo làm nhanh và cách tự kiểm.</strong> (1) Viết λ cho đúng khoảng vào một ô riêng trước tiên. (2) Xác suất phải nằm trong [0, 1]; nếu "at least 1" ra số rất nhỏ thì bạn tính nhầm đuôi. (3) Giá trị khả dĩ nhất gần λ: λ = 6 thì f(5) = f(6) ≈ 0.16 là xác suất đơn lẻ lớn nhất, không giá trị nào vượt qua. (4) "At least k" với λ lớn thì đáp số phải gần 1; λ nhỏ thì gần 0. (5) Phương sai không âm, và với Poisson V(X) = E(X).</p>
<p><strong>(d) Lỗi hay gặp:</strong> quên đổi λ theo khoảng; "at least" lệch một đơn vị; dùng công thức nhị thức khi đề chỉ cho trung bình; đọc λ như một xác suất (λ có thể bằng 12, xác suất thì không); ghi phương sai thành độ lệch chuẩn.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Cảnh báo tỉ lệ lỗi.</strong> Từ log (Nginx hoặc app Node.js) đếm số lỗi 5xx mỗi cửa sổ 5 phút; ước lượng λ trên một tuần bình thường; đặt ngưỡng báo động là k nhỏ nhất sao cho P(X ≥ k) ≤ 0.01. Chương trình 10 làm với mức nền 6 lỗi mỗi giờ (số giả định).</li>
<li><strong>Công cụ.</strong> SQL: <code>GROUP BY date_trunc('hour', created_at)</code> (PostgreSQL) để đếm sự kiện mỗi giờ; Excel: <code>POISSON.DIST</code>; Python: thư viện chuẩn như trên. Trong hệ thống giám sát như Prometheus/Grafana, cùng ý tưởng này là một luật cảnh báo trên số lỗi trong một cửa sổ.</li>
<li><strong>Ước lượng dung lượng.</strong> Nếu hàng đợi nhận trung bình λ job mỗi giây, Poisson cho biết bao lâu thì có một giây nhận gấp ba mức trung bình, và cần bao nhiêu worker để quá tải hiếm xảy ra.</li>
<li><strong>Kiểm soát chất lượng.</strong> Lỗi trên mỗi mét cáp, bug trên 1000 dòng mã, số phiếu hỗ trợ mỗi ngày.</li>
</ul>
<pre><code class="language-python"># Nguong canh bao tu Poisson: bao dong khi dem loi vuot muc "qua hiem" / alert threshold
from math import exp, factorial
def f(x, lam):
    return exp(-lam) * lam**x / factorial(x)
def duoi(k, lam):                       # P(X &gt;= k)
    return 1 - sum(f(x, lam) for x in range(k))
lam_gio = 6                             # nen: 6 loi 5xx moi gio (so gia dinh)
for ten, lam in (("cua so 1 gio", lam_gio), ("cua so 5 phut", lam_gio * 5 / 60)):
    k = 0
    while duoi(k, lam) &gt; 0.01:
        k += 1
    print(f"{ten}: lam = {lam}, nguong nho nhat k de P(X &gt;= k) &lt;= 0.01 la k = {k}, P(X &gt;= {k}) = {duoi(k, lam):.4f}")
    print(f"           P(X &gt;= {k - 1}) = {duoi(k - 1, lam):.4f} (con lon hon 0.01)")
k5 = 4
bao_dong_gia = duoi(k5, lam_gio * 5 / 60)
print(f"Neu bao dong khi &gt;= {k5} loi trong 5 phut: P(bao gia 1 cua so) = {bao_dong_gia:.4f}")
print(f"Moi ngay co 288 cua so 5 phut: so bao gia ky vong = {288 * bao_dong_gia:.2f}")</code></pre>
<div class="out">cua so 1 gio: lam = 6, nguong nho nhat k de P(X &gt;= k) &lt;= 0.01 la k = 13, P(X &gt;= 13) = 0.0088
           P(X &gt;= 12) = 0.0201 (con lon hon 0.01)
cua so 5 phut: lam = 0.5, nguong nho nhat k de P(X &gt;= k) &lt;= 0.01 la k = 4, P(X &gt;= 4) = 0.0018
           P(X &gt;= 3) = 0.0144 (con lon hon 0.01)
Neu bao dong khi &gt;= 4 loi trong 5 phut: P(bao gia 1 cua so) = 0.0018
Moi ngay co 288 cua so 5 phut: so bao gia ky vong = 0.50</div>
<p>Đọc kết quả: với cửa sổ một giờ, ngưỡng báo động là 13 lỗi (P(X ≥ 13) = 0.0088), còn với cửa sổ 5 phút là 4 lỗi (P(X ≥ 4) = 0.0018). Ngưỡng 4 nghĩa là một ngày bình thường chỉ kỳ vọng khoảng 0.5 báo động giả trong 288 cửa sổ. Ngưỡng 3 sẽ cho P = 0.0144 mỗi cửa sổ — khoảng 4 báo động giả mỗi ngày. <strong>Sự đánh đổi</strong> giữa báo động giả và bỏ sót sự cố chính là ý tưởng của sai lầm loại I ở Chương 8 (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-kiem-dinh-gia-thuyet">bài 8.1</a>). Phần giám sát thực tế một app Node.js trên VPS có ở khoá <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a>.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Lỗi máy chủ trung bình 6 mỗi giờ. Xác suất một cửa sổ 15 phút không có lỗi nào?"</strong> Trả lời: đổi λ = 6 · 0.25 = 1.5, rồi e<sup>−1.5</sup> ≈ 0.2231. Nhắc rằng bạn giả định tốc độ không đổi và độc lập.</li>
<li><strong>"Khi nào Poisson là mô hình tồi cho số request?"</strong> Khi tốc độ đổi theo giờ trong ngày (không không đổi), hoặc sự kiện đến thành đợt (retry, sự cố, bot) khiến phương sai lớn hơn hẳn trung bình. Tôi sẽ kiểm tỉ số phương sai/trung bình trên số đếm lịch sử.</li>
<li><strong>"Poisson khác nhị thức ở đâu?"</strong> Nhị thức: n phép thử cố định, đếm thành công, phương sai np(1 − p). Poisson: không có n, có tốc độ trên một khoảng, phương sai = trung bình; nó là giới hạn của nhị thức khi n lớn, p nhỏ, λ = np.</li>
</ul>

<h3>★ Nâng cao / ngoài giáo trình (không thi)</h3>
<ul>
<li><strong>Tổng:</strong> nếu X và Y là Poisson độc lập với trung bình λ<sub>1</sub> và λ<sub>2</sub> thì X + Y là Poisson với trung bình λ<sub>1</sub> + λ<sub>2</sub> (hai gateway, một tổng).</li>
<li><strong>Lọc:</strong> nếu mỗi sự kiện độc lập là "nghiêm trọng" với xác suất 0.2 thì số sự kiện nghiêm trọng là Poisson với trung bình 0.2λ.</li>
<li><strong>Lịch sử:</strong> mang tên Siméon Denis Poisson, người công bố nó năm 1837; số lính kỵ binh Phổ chết vì ngựa đá do Ladislaus Bortkiewicz nghiên cứu (1898) trở thành bộ dữ liệu kinh điển khớp tốt với nó (xem trang Wikipedia bên dưới).</li>
<li><strong>Tiếp theo:</strong> hồi quy cho dữ liệu đếm (Poisson regression) có ở <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-6-5-glm">khoá Statistics &amp; Data Science</a>.</li>
</ul>
<pre><code class="language-python"># Nang cao (ngoai giao trinh): tong va "loc" Poisson / sum and thinning of Poisson
from math import comb, exp, factorial
def f(x, lam):
    return exp(-lam) * lam**x / factorial(x)
l1, l2 = 2.5, 3.5
print("Tong hai Poisson doc lap: P(A + B = x) tinh bang tich chap so voi Poisson(6)")
for x in (0, 3, 6, 9):
    tc = sum(f(a, l1) * f(x - a, l2) for a in range(x + 1))
    print(f"x = {x}: tich chap {tc:.6f}   Poisson(6) {f(x, 6):.6f}")
print("Loc: moi loi la nghiem trong voi xac suat 0.2, doc lap; so loi nghiem trong ~ Poisson(1.2)")
for k in (0, 1, 2, 3):
    loc = sum(f(n, 6) * comb(n, k) * 0.2**k * 0.8**(n - k) for n in range(k, 80))
    print(f"k = {k}: tinh tu Poisson(6) {loc:.6f}   Poisson(1.2) {f(k, 1.2):.6f}")
print("Mode = phan nguyen cua lam; lam nguyen (vd 6) thi X = 5 va X = 6 bang nhau va cao nhat")
print(f"f(5) = {f(5, 6):.6f}  f(6) = {f(6, 6):.6f}  f(7) = {f(7, 6):.6f}")</code></pre>
<div class="out">Tong hai Poisson doc lap: P(A + B = x) tinh bang tich chap so voi Poisson(6)
x = 0: tich chap 0.002479   Poisson(6) 0.002479
x = 3: tich chap 0.089235   Poisson(6) 0.089235
x = 6: tich chap 0.160623   Poisson(6) 0.160623
x = 9: tich chap 0.068838   Poisson(6) 0.068838
Loc: moi loi la nghiem trong voi xac suat 0.2, doc lap; so loi nghiem trong ~ Poisson(1.2)
k = 0: tinh tu Poisson(6) 0.301194   Poisson(1.2) 0.301194
k = 1: tinh tu Poisson(6) 0.361433   Poisson(1.2) 0.361433
k = 2: tinh tu Poisson(6) 0.216860   Poisson(1.2) 0.216860
k = 3: tinh tu Poisson(6) 0.086744   Poisson(1.2) 0.086744
Mode = phan nguyen cua lam; lam nguyen (vd 6) thi X = 5 va X = 6 bang nhau va cao nhat
f(5) = 0.160623  f(6) = 0.160623  f(7) = 0.137677</div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Form đăng ký của một website (số giả định) lỗi trung bình 2.4 lần mỗi ngày. Trên giấy, viết λ cho một ngày, rồi tính P(không lỗi nào trong một ngày) và P(ít nhất 3 lỗi trong một ngày).</li>
<li>Đổi sang khoảng 12 giờ: viết λ và tính P(không lỗi nào trong 12 giờ).</li>
<li>Kiểm: cả ba đáp số có nằm trong [0, 1] không? P(không lỗi trong một ngày) hay P(không lỗi trong 12 giờ) lớn hơn? Vì sao?</li>
<li>Viết chương trình Python 6 dòng in ba số đó.</li>
</ol>
<p><strong>Đạt khi:</strong> chương trình in <code>0.0907</code>, <code>0.4303</code> và <code>0.3012</code>, khớp với tính tay: e<sup>−2.4</sup>; 1 − e<sup>−2.4</sup>(1 + 2.4 + 2.88); e<sup>−1.2</sup>.</p></div>
<pre><code class="language-python"># Thuc hanh: form dang ky loi trung binh 2.4 lan moi ngay (so gia dinh) / practice
from math import exp, factorial
def f(x, lam):
    return exp(-lam) * lam**x / factorial(x)
lam = 2.4
print(f"P(X = 0 trong 1 ngay) = {f(0, lam):.4f}")
print(f"P(X &gt;= 3 trong 1 ngay) = {1 - f(0, lam) - f(1, lam) - f(2, lam):.4f}")
lam12 = lam * 12 / 24
print(f"12 gio: lam = {lam12}, P(khong loi) = {f(0, lam12):.4f}")</code></pre>
<div class="out">P(X = 0 trong 1 ngay) = 0.0907
P(X &gt;= 3 trong 1 ngay) = 0.4303
12 gio: lam = 1.2, P(khong loi) = 0.3012</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Poisson distribution (phân phối Poisson)</span><span class="v">phân phối của số sự kiện trong một khoảng: f(x) = e<sup>−λ</sup>λ<sup>x</sup>/x!, trung bình = phương sai = λ.</span></div>
<div class="kv"><span class="k">Poisson process (quá trình Poisson)</span><span class="v">sự kiện không dồn cục, tốc độ không đổi và tỉ lệ với độ dài khoảng, độc lập giữa các mẩu không chồng nhau.</span></div>
<div class="kv"><span class="k">Rate / mean per unit (tốc độ / trung bình mỗi đơn vị)</span><span class="v">số sự kiện trung bình trên một đơn vị (mỗi giờ, mỗi trang); phải nhân lại theo khoảng được hỏi.</span></div>
<div class="kv"><span class="k">Interval / window (khoảng / cửa sổ)</span><span class="v">đoạn thời gian, độ dài, diện tích hay thể tích trong đó ta đếm sự kiện.</span></div>
<div class="kv"><span class="k">Poisson approximation to the binomial (xấp xỉ nhị thức bằng Poisson)</span><span class="v">B(n, p) ≈ Poisson(np) khi n lớn và p nhỏ.</span></div>
<div class="kv"><span class="k">Overdispersion (quá phân tán)</span><span class="v">phương sai lớn hơn trung bình, dấu hiệu sự kiện dồn cụm và Poisson không khớp.</span></div>
<div class="kv"><span class="k">At least / at most / fewer than (ít nhất / nhiều nhất / ít hơn)</span><span class="v">X ≥ k, X ≤ k, X ≤ k − 1 — lệch một đơn vị là cái bẫy kinh điển.</span></div>
<div class="kv"><span class="k">Randomly distributed (rải ngẫu nhiên)</span><span class="v">rải ngẫu nhiên không theo quy luật: dấu hiệu dùng Poisson với λ = tổng / số đơn vị.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Poisson đếm sự kiện trong một khoảng khi có tốc độ mà không có n; nó là giới hạn của nhị thức với n·p = λ cố định.</li>
<li>f(x) = e<sup>−λ</sup>λ<sup>x</sup>/x! và μ = σ² = λ; truy hồi f(x + 1) = f(x)·λ/(x + 1) giúp khỏi tính giai thừa lớn.</li>
<li>λ phải là của khoảng được hỏi: λ<sub>mới</sub> = tốc độ × độ dài khoảng — bẫy số 1 của đề.</li>
<li>"At least k" là 1 − P(X ≤ k − 1); "fewer than k" là P(X ≤ k − 1); luôn viết biến cố thành số nguyên trước.</li>
<li>n lớn, p nhỏ thì B(n, p) ≈ Poisson(np); phương sai lớn hơn hẳn trung bình nghĩa là Poisson là mô hình sai.</li>
<li>Cây chọn: đều khả năng ⇒ đều; n phép thử ⇒ nhị thức; chờ thành công ⇒ hình học/nhị thức âm; lô không hoàn lại ⇒ siêu bội; tốc độ theo khoảng ⇒ Poisson.</li>
</ul>
<p>📌 Đọc thêm và luyện đề:</p>
<a class="link-card" href="/exam?course=MAS291" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAS291</span><span class="lc-sub">Luyện đề PT/FE thật: trung bình theo khoảng, lỗi mỗi trang, "at most" và đổi đơn vị.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Poisson_distribution" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Poisson distribution (Wikipedia)</span><span class="lc-sub">PMF, trung bình và phương sai, giới hạn nhị thức và các bộ dữ liệu lịch sử để đối chiếu với bài này.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/math.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Python math (docs.python.org)</span><span class="lc-sub">math.exp, math.factorial và math.comb, dùng trong mọi chương trình ở trên.</span></span>
</a>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-9-phan-phoi-mu">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Bài 4.9 — Phân phối mũ</span><span class="lc-sub">Bước tiếp theo: thời gian chờ giữa các sự kiện Poisson và tính "không nhớ".</span></span>
</a>
<a class="link-card" href="/courses/math-for-ml/learn?lessonSlug=math-ml-8-5-phan-phoi">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Math for ML — 8.5 Các phân phối ML dùng</span><span class="lc-sub">Học sâu hơn: Bernoulli, nhị thức và Poisson xuất hiện ở đâu trong các mô hình học máy.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.9 — 🧪 Exercises 3: discrete distributions + 🛠 Project milestone 2|||3.9 — 🧪 Bài tập chương 3: phân phối rời rạc + 🛠 Mốc dự án 2",
      slug: "mas291-d3-9-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Tám bài tập tổng hợp chương 3 (PMF, CDF, kỳ vọng, nhị thức, hình học, siêu bội, Poisson) kèm rubric, lời giải Python và mốc dự án 2 gắn mô hình rời rạc vào dữ liệu thật.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 3 · Lesson 3.9 · 🧪 Chapter 3 exercises + 🛠 Project milestone 2 · Montgomery Sections 3.1–3.9 — FLM sessions 9–16</span>
<h2>Eight exercises that pull Chapter 3 together — and the second project milestone: fitting a discrete model to your count data</h2>
<p class="lead">The six lessons before this one gave you the whole Chapter 3 toolbox: probability mass functions (PMF) and cumulative distribution functions (CDF), mean and variance, and five families — discrete uniform, binomial, geometric / negative binomial, hypergeometric, Poisson. Here you use them all at once, as in a real exam: eight exercises of rising difficulty (one with a long English statement), a marking table, step-by-step solutions with real Python output — and Project milestone 2, where you fit a discrete model to the dataset of your <em>Computer Project</em>.</p>

<div class="callout ok"><strong>This lesson covers:</strong> Montgomery &amp; Runger Sections <strong>3.1–3.9</strong> (discrete random variables, PMF, CDF, mean and variance, discrete uniform, binomial, geometric and negative binomial, hypergeometric, Poisson) — <strong>FLM sessions 9–16</strong>, CLO3. It is practice for <strong>Assignment 1</strong> (Chapters 1–3; the take-home part is at most 50% of the mark, the in-class part at least 50%) and for <strong>Progress Test 1</strong> (15 questions / 30 minutes, taken at the end of Chapter 3). The web lesson numbers are shifted slightly against Montgomery's: web 3.3 = Montgomery 3.2–3.3, 3.4 = 3.4, 3.5 = 3.5–3.6, 3.6 = 3.7, 3.7 = 3.8, 3.8 = 3.9. Notation follows Montgomery: <strong>f(x)</strong>, <strong>F(x)</strong>, <strong>μ = E(X)</strong>, <strong>σ² = V(X)</strong>.</div>

<h3>0. How to attack a discrete-distribution problem — five steps, none skipped</h3>
<p>In Chapter 3 marks are lost less by forgetting a formula than by choosing the wrong family or the wrong parameter. Build a fixed habit: it costs a minute on the first problem and saves five on the tenth.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Underline keywords, name X</span><span class="lz-d">Write in words: "X = the number of … in …". Only when you know what X counts do you know its family.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Choose the family</span><span class="lz-d">Fixed number of trials? Waiting for the first success? Sampling without replacement? Counting in time? (decision map below)</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Write parameters and range</span><span class="lz-d">n, p / p / N, K, n / λ — with the unit of the interval. Say where x starts and ends.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Turn the question into P(X = x) or F(x)</span><span class="lz-d">"at least" → 1 − F(k − 1); "at most" → F(k); "between" → F(b) − F(a − 1).</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Substitute, sanity-check, then run Python</span><span class="lz-d">Probability in [0, 1]? PMF sums to 1? Mean plausible? Only when Python agrees can you relax.</span></div>
</div>

<h3>English keywords in the question — spot them, spot the type</h3>
<p>The MAS291 exams are in English. The table lists the phrases you meet most in Chapter 3; learn the first two columns and you already recognise half the problem types.</p>
<table><thead><tr><th>Keyword in the question</th><th>Plain meaning</th><th>What it signals</th></tr></thead><tbody>
<tr><td>probability mass function (PMF)</td><td>the table or formula giving P(X = x)</td><td>f(x) = P(X = x); check f(x) ≥ 0 and Σ f(x) = 1</td></tr>
<tr><td>cumulative distribution function (CDF)</td><td>running total of probabilities</td><td>F(x) = P(X ≤ x), a staircase; subtract two consecutive values of F to get f</td></tr>
<tr><td>expected value · mean · standard deviation</td><td>long-run average · spread</td><td>μ = Σ x·f(x); σ = √V(X); linear change E(aX + b), V(aX + b)</td></tr>
<tr><td>n independent trials, each with probability p</td><td>a fixed number of repeated tries</td><td>Binomial: X = number of successes in n trials</td></tr>
<tr><td>number of trials until the first success</td><td>how long you wait</td><td>Geometric: f(x) = (1 − p)<sup>x−1</sup>p, x = 1, 2, …</td></tr>
<tr><td>until the r-th success</td><td>wait for several successes</td><td>Negative binomial</td></tr>
<tr><td>without replacement · lot · batch · sample of size n</td><td>drawing from a finite group, no put-back</td><td>Hypergeometric: N, K, n; count with C(K, x)C(N − K, n − x) / C(N, n)</td></tr>
<tr><td>on average … per hour · mean of … per page</td><td>an average rate</td><td>Poisson; if the asked interval differs, MULTIPLY λ to match its length</td></tr>
<tr><td>at least · at most · exactly · between … and …</td><td>≥ · ≤ · = · both ends included</td><td>Convert to F(x) and subtract</td></tr>
<tr><td>use the Poisson distribution to approximate</td><td>replace a binomial with a simpler one</td><td>Binomial with large n, small p: λ = np</td></tr>
<tr><td>defective · flaky · nonconforming</td><td>faulty items</td><td>The question's "success" event (not good/bad in the everyday sense)</td></tr>
</tbody></table>

<h3>One decision map for all of Chapter 3 — and a formula table</h3>
<p>Every Chapter 3 problem starts by answering the questions below in this order.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">A table of values with given probabilities / a custom f(x)?</div><div class="lz-nsub">Use PMF / CDF / mean straight from the definitions (lessons 3.3, 3.4)</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Equally likely values a, a + 1, …, b?</div><div class="lz-nsub">Discrete uniform: μ = (a + b) / 2 (lesson 3.5)</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Fixed number n of independent trials, counting successes?</div><div class="lz-nsub">Binomial Bin(n, p) (lesson 3.5)</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Try until success — X is the number of trials?</div><div class="lz-nsub">First success: geometric. r-th success: negative binomial (lesson 3.6)</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Draw n items WITHOUT replacement from a lot of N with K special items?</div><div class="lz-nsub">Hypergeometric (lesson 3.7)</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Counting random events in time or space at a known average rate?</div><div class="lz-nsub">Poisson, rescale λ to the interval length (lesson 3.8)</div></div></div>
</div>
<div class="formula"><span class="lbl">Chapter 3 formula table (Montgomery 3.2–3.9)</span>PMF: f(x) = P(X = x) ≥ 0, Σ f(x) = 1 &nbsp;&nbsp; CDF: F(x) = P(X ≤ x)<br>μ = E(X) = Σ x·f(x) &nbsp;&nbsp; V(X) = Σ x²·f(x) − μ² &nbsp;&nbsp; E(aX + b) = aμ + b &nbsp;&nbsp; V(aX + b) = a²V(X)<br>Discrete uniform a..b: μ = (a + b) / 2, σ² = ((b − a + 1)² − 1) / 12<br>Binomial: f(x) = C(n, x)p<sup>x</sup>(1 − p)<sup>n−x</sup>, μ = np, σ² = np(1 − p)<br>Geometric: f(x) = (1 − p)<sup>x−1</sup>p, μ = 1 / p, σ² = (1 − p) / p²<br>Negative binomial: f(x) = C(x − 1, r − 1)(1 − p)<sup>x−r</sup>p<sup>r</sup>, μ = r / p, σ² = r(1 − p) / p²<br>Hypergeometric: f(x) = C(K, x)C(N − K, n − x) / C(N, n), μ = np, σ² = np(1 − p)(N − n) / (N − 1), with p = K / N<br>Poisson: f(x) = e<sup>−λ</sup>λ<sup>x</sup> / x!, μ = σ² = λ</div>
<ul>
<li><strong>C(n, x)</strong> is read "n choose x" = n! / (x!(n − x)!): the number of ways to pick x items out of n, order ignored.</li>
<li><strong>Σ</strong> is read "sigma" and means "add them all up" over every value x that X can take.</li>
<li><strong>p</strong> is the probability of "success" on ONE trial; <strong>λ</strong> (lambda) is the average number of events in the interval being asked about; <strong>N, K, n</strong> are the lot size, the number of special items in the lot, and the sample size.</li>
</ul>
<p>Conditions: binomial needs <em>independent</em> trials and a <em>constant</em> p; so do geometric and negative binomial; hypergeometric is for sampling without replacement from a finite lot; Poisson needs events that occur independently at a constant average rate. The exam follows Montgomery's definition: <strong>in the geometric / negative binomial, X is the number of TRIALS</strong> (not the number of failures); other books define it differently and get different formulas.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — knowing the formulas but choosing the wrong family.</strong> "12 endpoints, each fails with probability 0.1" is binomial; "call the endpoint until the first failure" is geometric; "pick 3 of 12 endpoints to test" when you know 5 are faulty is hypergeometric; "on average 3 errors per hour" is Poisson. The same word "error", four families — look at <em>what X counts</em>, not at the topic.</p></div>

<h3>1. Map: which exercise practises which section</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Exercise 1 — PMF, CDF, finding the constant c</div><div class="lz-nsub">Sections 3.2–3.3 · lesson 3.3: checking a PMF, F(x), P(a &lt; X ≤ b), from F back to f</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Exercise 2 — mean, variance, linear change</div><div class="lz-nsub">Section 3.4 · lesson 3.4: μ, V(X), E(aX + b), E(h(X))</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Exercise 3 — binomial and discrete uniform</div><div class="lz-nsub">Sections 3.5–3.6 · lesson 3.5: at least, at most, between</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Exercise 4 — geometric and negative binomial</div><div class="lz-nsub">Section 3.7 · lesson 3.6: waiting for success, memorylessness</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Exercise 5 — hypergeometric</div><div class="lz-nsub">Section 3.8 · lesson 3.7: no replacement, range of values, comparison with binomial</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Exercise 6 — Poisson</div><div class="lz-nsub">Section 3.9 · lesson 3.8: rescaling λ, approximating a binomial</div></div></div>
  <div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Exercise 7 — choose the right distribution (combined)</div><div class="lz-nsub">Sections 3.5–3.9 · lessons 3.5–3.8: four situations, four families</div></div></div>
  <div class="lz-node"><span class="lz-badge">8</span><div class="lz-nbody"><div class="lz-ntitle">Exercise 8 — a long English statement (combined)</div><div class="lz-nsub">Sections 3.4–3.9 · Poisson → binomial → expected cost → geometric → hypergeometric</div></div></div>
  <div class="lz-node"><span class="lz-badge">🛠</span><div class="lz-nbody"><div class="lz-ntitle">Project milestone 2</div><div class="lz-nsub">Fit Poisson / binomial / geometric to the data of your Computer Project</div></div></div>
</div>

<h3>2. Starter code: five PMF functions for every exercise</h3>
<p>The code below writes the five PMF functions exactly as in the formula table and then checks itself: each PMF must sum to 1, and the mean and variance computed by direct summation must match the formulas. Geometric and negative binomial have infinitely many values, so the code sums up to a bound large enough that the tail is negligible. Save it as <code>starter.py</code> and run <code>python3 starter.py</code> (Mac) or <code>py starter.py</code> (Windows).</p>
<pre><code class="language-python">from math import comb, exp, factorial

def binom_pmf(x, n, p):
    return comb(n, x) * p**x * (1 - p)**(n - x)

def geom_pmf(x, p):
    return (1 - p)**(x - 1) * p

def nbin_pmf(x, r, p):
    return comb(x - 1, r - 1) * (1 - p)**(x - r) * p**r

def hyper_pmf(x, N, K, n):
    return comb(K, x) * comb(N - K, n - x) / comb(N, n)

def poisson_pmf(x, lam):
    return exp(-lam) * lam**x / factorial(x)

def mean_var(pmf, values):
    mu = sum(x * pmf(x) for x in values)
    var = sum(x * x * pmf(x) for x in values) - mu**2
    return mu, var

def show(name, pmf, values, mu_formula, var_formula):
    total = sum(pmf(x) for x in values)
    mu, var = mean_var(pmf, values)
    print(name)
    print("   sum f =", round(total, 4), "| mean =", round(mu, 4), "(formula:", round(mu_formula, 4), ") | var =", round(var, 4), "(formula:", round(var_formula, 4), ")")

show("Binomial n=12, p=0.1", lambda x: binom_pmf(x, 12, 0.1), range(0, 13), 12 * 0.1, 12 * 0.1 * 0.9)
show("Geometric p=0.8", lambda x: geom_pmf(x, 0.8), range(1, 200), 1 / 0.8, 0.2 / 0.64)
show("Negative binomial r=3, p=0.8", lambda x: nbin_pmf(x, 3, 0.8), range(3, 300), 3 / 0.8, 3 * 0.2 / 0.64)
show("Hypergeometric N=30, K=6, n=5", lambda x: hyper_pmf(x, 30, 6, 5), range(0, 6), 5 * 6 / 30, 5 * 0.2 * 0.8 * (25 / 29))
show("Poisson lambda=3", lambda x: poisson_pmf(x, 3), range(0, 100), 3, 3)</code></pre>
<div class="out">Binomial n=12, p=0.1
   sum f = 1.0 | mean = 1.2 (formula: 1.2 ) | var = 1.08 (formula: 1.08 )
Geometric p=0.8
   sum f = 1.0 | mean = 1.25 (formula: 1.25 ) | var = 0.3125 (formula: 0.3125 )
Negative binomial r=3, p=0.8
   sum f = 1.0 | mean = 3.75 (formula: 3.75 ) | var = 0.9375 (formula: 0.9375 )
Hypergeometric N=30, K=6, n=5
   sum f = 1.0 | mean = 1.0 (formula: 1.0 ) | var = 0.6897 (formula: 0.6897 )
Poisson lambda=3
   sum f = 1.0 | mean = 3.0 (formula: 3 ) | var = 3.0 (formula: 3 )</div>
<p>If a self-check line disagrees, your PMF function is wrong — fix it before doing the exercises. From here on each solution prints only what the question asks for.</p>

<h3>3. The eight exercises</h3>
<p>Work on paper FIRST, one step per line, stating what X counts and which family it belongs to; only then open the solutions. All numbers in the questions are made up for the exercise; any number attached to cuongthai.com is an assumed number. Round answers to 4 decimals as the exams do.</p>

<h3>Exercise 1 — PMF, CDF and finding the constant c (Montgomery 3.2–3.3 · see lesson 3.3)</h3>
<p>Let X be the number of failed test suites in one CI pipeline run, X ∈ {0, 1, 2, 3, 4}, with f(x) = c·(5 − x).</p>
<ul><li>(a) Find the constant c that makes f a valid PMF.</li><li>(b) Build the table of F(x) = P(X ≤ x).</li><li>(c) Compute P(X ≥ 2), P(1 &lt; X ≤ 3) and P(1 ≤ X ≤ 3).</li><li>(d) Let Y be the number of retries of a request, with CDF F(0) = 0.10, F(1) = 0.35, F(2) = 0.70, F(3) = 1. Find the PMF of Y, then P(Y &gt; 1) and P(Y = 2).</li></ul>
<p><strong>Hint, level 1:</strong> the condition Σ f(x) = 1 gives one equation in c. <strong>Level 2:</strong> "P(1 &lt; X ≤ 3)" excludes x = 1 but includes x = 3 — that is exactly F(3) − F(1). <strong>Level 3:</strong> f(y) = F(y) − F(y − 1); for the first y, F(y − 1) = 0.</p>

<h3>Exercise 2 — Mean, variance and linear change (Montgomery 3.4 · see lesson 3.4)</h3>
<p>The number of retries X of an API call has PMF: f(0) = 0.50, f(1) = 0.30, f(2) = 0.15, f(3) = 0.05.</p>
<ul><li>(a) Compute μ = E(X), E(X²), V(X) and σ.</li><li>(b) The total latency is L = 20X + 50 (ms). Compute E(L), V(L), σ<sub>L</sub>.</li><li>(c) Compute E(1/(X + 1)) and compare it with 1/(μ + 1). Are they equal?</li><li>(d) Compute P(X &gt; μ). Is μ a value that X can take?</li></ul>
<p><strong>Hint, level 1:</strong> μ = the sum of x·f(x); V(X) = E(X²) − μ². <strong>Level 2:</strong> V(aX + b) = a²V(X) — the constant b does not change the spread. <strong>Level 3 (part c):</strong> E(h(X)) = Σ h(x)·f(x), NOT h(E(X)).</p>

<h3>Exercise 3 — Binomial and discrete uniform (Montgomery 3.5–3.6 · see lesson 3.5)</h3>
<p>A health-check tool calls 12 endpoints (once each). The endpoints are independent and each returns a 5xx error with probability 0.1. Let X be the number of endpoints that return an error.</p>
<ul><li>(a) Name the distribution of X and its three conditions.</li><li>(b) Compute P(X = 0).</li><li>(c) Compute P(X ≥ 2) ("<em>at least two</em>").</li><li>(d) Compute P(1 ≤ X ≤ 3) ("<em>between 1 and 3 inclusive</em>").</li><li>(e) Compute μ, σ² and the most likely value.</li><li>(f) A load balancer picks one of 8 servers numbered 1 to 8 at random (discrete uniform). Compute μ, σ² and P(server number greater than 5).</li></ul>
<p><strong>Hint, level 1:</strong> two outcomes (error / no error), 12 fixed trials, independent, constant p → binomial. <strong>Level 2:</strong> "at least 2" = 1 − P(0) − P(1): two numbers instead of eleven. <strong>Level 3:</strong> "between 1 and 3 inclusive" keeps both ends: add f(1) + f(2) + f(3).</p>

<h3>Exercise 4 — Geometric and negative binomial (Montgomery 3.7 · see lesson 3.6)</h3>
<p>Each call to a payment gateway succeeds with probability 0.8, and calls are independent. Let X be the number of calls until the first success.</p>
<ul><li>(a) Name the family and the range of X.</li><li>(b) Compute P(X = 3), P(X ≤ 3), P(X &gt; 4).</li><li>(c) Compute μ and σ².</li><li>(d) Given that the first 2 calls failed, compute P(X &gt; 6 | X &gt; 2). Compare it with P(X &gt; 4).</li><li>(e) Let W be the number of calls until the THIRD success. Compute P(W = 5), P(W ≤ 5), and μ and σ² of W.</li></ul>
<p><strong>Hint, level 1:</strong> "number of trials until the first success" → geometric, x = 1, 2, 3, …. <strong>Level 2:</strong> P(X &gt; x) = (1 − p)<sup>x</sup> — "the first x trials all failed". <strong>Level 3:</strong> part (e): the third success at trial 5 means exactly 2 successes among the first 4 trials (positions chosen in C(4, 2) ways) and a success at trial 5.</p>

<h3>Exercise 5 — Hypergeometric (Montgomery 3.8 · see lesson 3.7)</h3>
<p>An instructor has 30 submissions, 6 of which show signs of copying. The instructor picks 5 at random to read closely, <em>without replacement</em>. Let X be the number of suspicious submissions among the 5 picked.</p>
<ul><li>(a) Name the family and the three parameters N, K, n.</li><li>(b) Compute P(X = 0), P(X ≥ 1), P(X = 2).</li><li>(c) Compute μ and σ².</li><li>(d) If the draws were WITH replacement, what would P(X = 0) and the variance be? What is the correction factor (N − n)/(N − 1)?</li><li>(e) Another lot has N = 14, K = 9; n = 8 are drawn. Determine the range of X, compute μ and P(X = 3).</li></ul>
<p><strong>Hint, level 1:</strong> finite lot, drawing without replacement, known number of "special" items → hypergeometric. <strong>Level 2:</strong> P(X = 0) = C(24, 5) / C(30, 5): all 5 picks come from the clean submissions. <strong>Level 3 (part e):</strong> smallest x = max{0, n + K − N}; if only 5 items are not special, then among 8 drawn from 14 at least 3 must be special.</p>

<h3>Exercise 6 — Poisson and rescaling units (Montgomery 3.9 · see lesson 3.8)</h3>
<p>An API gateway logs on average 3 errors of type 5xx per hour (assumed number), occurring randomly and independently.</p>
<ul><li>(a) Find the probability of no error in 20 minutes.</li><li>(b) Find the probability of at least 2 errors in 1 hour.</li><li>(c) Find the probability of at most 5 errors in 2 hours.</li><li>(d) Among 500 independent requests, each fails with probability 0.004. Compare P(exactly 3 requests fail) computed with the binomial against the Poisson approximation with λ = np.</li></ul>
<p><strong>Hint, level 1:</strong> rescale λ to the interval length: 20 minutes = 1/3 hour. <strong>Level 2:</strong> "at most 5" = f(0) + f(1) + … + f(5) with λ for the 2-hour interval. <strong>Level 3 (part d):</strong> n = 500 is large and p = 0.004 is small → λ = 500 × 0.004 = 2.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — reusing the stated λ for a different interval.</strong> "3 errors per hour" with a question about 20 minutes needs λ = 3 × (20/60) = 1, not 3. This is the number one Poisson mistake in exams; always write "λ for the interval asked = …" on its own line.</p></div>

<h3>Exercise 7 — Choose the right distribution: four situations, four families (Montgomery 3.5–3.9 · see lessons 3.5–3.8) — combined</h3>
<p>For each situation from cuongthai.com (every number is assumed): say what X counts, the family, the parameters, then compute the requested probability.</p>
<ul><li>(a) Of 20 visitors to the page, each independently signs up with probability 0.15. Find P(at least 4 sign up).</li><li>(b) Visitors arrive one after another; each signs up with probability 0.15. Find P(more than 6 visitors are needed before the first sign-up).</li><li>(c) The log records on average 2.5 errors per minute. Find P(no error in 30 seconds).</li><li>(d) A suite has 25 test cases, 6 of them flaky. Four cases are chosen at random without replacement. Find P(exactly 1 flaky case).</li></ul>
<p><strong>Hint, level 1:</strong> for every part, answer "what does X count?" before thinking of a formula. <strong>Level 2:</strong> (b) is geometric because of "until the first"; (c) rescale the unit first. <strong>Level 3:</strong> (d) a known number of special items in a finite lot → hypergeometric.</p>

<h3>Exercise 8 — A long English statement, combined (Montgomery 3.4–3.9 · see lessons 3.4–3.8)</h3>
<p>Read carefully, underline the keywords, then solve. (Vocabulary: <em>soldering defect</em> = a fault in a solder joint; <em>printed circuit board</em> = the green board with chips; <em>classified as</em> = put in the category; <em>batch</em> = a group processed together; <em>tray</em> = a flat holder.)</p>
<blockquote><p>A manufacturer of printed circuit boards finds that the number of soldering defects on a board follows a Poisson distribution with a mean of 0.8 defects per board. A board is classified as defective if it has at least one soldering defect. Boards are inspected independently, in batches of 10.</p><p>(a) Find the probability that a randomly selected board is defective. (b) Let Y be the number of defective boards in a batch. Find P(Y ≥ 8) and P(Y ≤ 3). (c) The cost of handling a batch is C = 30Y + 100 (thousand dong). Find E(C) and the standard deviation of C. (d) Boards are inspected one at a time. Find the probability that the first defective board is the third board inspected or later. (e) A tray holds 12 boards, 5 of which are defective. Three boards are drawn without replacement. Find the probability that exactly two are defective.</p></blockquote>
<p><strong>Hint, level 1:</strong> (a) Poisson for one board; "at least one defect" = 1 − P(no defect). <strong>Level 2:</strong> the p from (a) is the "success" probability for (b) binomial, (c) linear change and (d) geometric. <strong>Level 3:</strong> (d) "third or later" = P(X ≥ 3) = P(X &gt; 2) = (1 − p)²; (e) hypergeometric with N = 12, K = 5, n = 3.</p>

<h3>4. Marking: take-home part + in-class presentation (10 points)</h3>
<p>By the syllabus, each Assignment has a take-home part (at most 50% of the mark) and an in-class part (at least 50%: a presentation, a written piece, or solving a problem in front of the instructor). Use the rubric below to self-mark before submitting, then again for the presentation session.</p>
<table><thead><tr><th>Part</th><th>Criterion</th><th>Points</th></tr></thead><tbody>
<tr><td>Take-home (5.0)</td><td>Correct answers to the 8 exercises (0.375 each)</td><td>3.0</td></tr>
<tr><td>Take-home</td><td>State what X counts, the family and the parameters before substituting (each exercise)</td><td>1.0</td></tr>
<tr><td>Take-home</td><td>Self-check in Python: answers agree, clearly labelled print lines</td><td>0.5</td></tr>
<tr><td>Take-home</td><td>Underline the English keywords in Exercise 8 and name the type of each part</td><td>0.5</td></tr>
<tr><td>In class (5.0)</td><td>Explain one exercise chosen by the instructor: why that family</td><td>2.0</td></tr>
<tr><td>In class</td><td>Answer a "what if…" question (change p, n or the interval unit; how does the result move)</td><td>1.5</td></tr>
<tr><td>In class</td><td>Point out one trap in your own work and how to avoid it</td><td>1.0</td></tr>
<tr><td>In class</td><td>Clear, on-time presentation with an order-of-magnitude check of the answer</td><td>0.5</td></tr>
</tbody></table>

<h3>🛠 Project milestone 2 — fit a discrete model to your count data</h3>
<p class="note-ct">This milestone applies to the <em>Computer Project</em> topic you registered in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d0-3-bat-dau-tai-day">lesson 0.3</a> and used for Milestone 1 in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-9-lab">lesson 2.9</a> (the complete handbook is <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d11-2-computer-project-a-z">lesson A.2</a>). The sample topic below is deliberately NOT one of the six suggested topics: it shows the moves, not the answer for yours; its data are <strong>simulated</strong> (fixed random.seed) for illustration only.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Choose a count variable</span><span class="lz-d">Events per interval (≥ 60 intervals) or successes per group of n trials.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Empirical PMF + x̄, s²</span><span class="lz-d">Relative frequency of each value; sample mean; sample variance with n − 1.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Choose a model, test its assumptions</span><span class="lz-d">Poisson or binomial? Write down which assumption looks doubtful.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Observed vs expected table</span><span class="lz-d">The model's n·f(x) next to the real counts.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Three business probabilities</span><span class="lz-d">at least / at most / between, with one change of interval unit.</span></div>
  <div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Write conclusion + limitation</span><span class="lz-d">docs/milestone-2.md: where the model fits, where it does not, and why.</span></div>
</div>
<h3>✅ Required</h3>
<ol>
<li>Choose one count variable X from your data (reuse Milestone 1), ≥ 60 observations; state what X counts and the unit of the interval.</li>
<li>Build the empirical PMF; compute x̄ and s² (sample variance, divide by n − 1); check that the relative frequencies sum to 1.0000.</li>
<li>Choose ONE model family (Poisson for counts per interval; binomial for successes per group of n trials) with parameters estimated from the data (λ = x̄ or p = proportion of successes); write down that family's assumptions and say which one may fail for your data.</li>
<li>Build a table: value x · observed count · model f(x) · expected count n·f(x) (merge large values into one "x or more" row); report the largest gap between the empirical frequency and f(x).</li>
<li>Use the model for three business probabilities (one "at least", one "at most", one "between a and b"), next to the frequency counted directly from the data; at least one change of interval length (multiply λ).</li>
<li><code>docs/milestone-2.md</code> (one page): the model chosen and why, the observed–expected table, the three probabilities, and <em>one place where the model is off</em> with an explanation (e.g. bursts making the variance larger than the mean).</li>
</ol>
<h3>⭐ Stretch (optional)</h3>
<ul><li>Use the geometric distribution for "the number of observations until the first rare event", or the hypergeometric for audit sampling without replacement from your own dataset; compare with a simulation.</li></ul>
<h3>🧭 What this milestone means for each suggested topic</h3>
<table><thead><tr><th>Topic</th><th>Suggested count variable / model</th><th>Suggested business probabilities</th></tr></thead><tbody>
<tr><td>API response time</td><td>5xx errors per minute (Poisson); slow requests among every 20 requests (binomial)</td><td>P(at least 5 errors in a minute); P(at most 2 slow requests)</td></tr>
<tr><td>Exam scores of a class</td><td>Students failing in each group of 10 (binomial, p = the class failure rate)</td><td>P(at least 3 fail); P(between 1 and 2 fail)</td></tr>
<tr><td>Room or ticket prices</td><td>Pick 6 rooms without replacement from the list, count rooms under a price threshold (hypergeometric)</td><td>P(exactly 2 cheap rooms); P(no cheap room)</td></tr>
<tr><td>Video views</td><td>Videos above a "hit" threshold per week (Poisson); videos posted until the first hit (geometric)</td><td>P(at least 3 hits in a week); P(more than 5 videos needed for the first hit)</td></tr>
<tr><td>Dormitory electricity</td><td>Months over the allowance in 12 months (binomial)</td><td>P(at most 3 months over); P(at least 6 months over)</td></tr>
<tr><td>Bus waiting time</td><td>Buses arriving at the stop per 10 minutes (Poisson)</td><td>P(no bus in 10 minutes); rescale to a 30-minute interval</td></tr>
<tr><td>Self-chosen topic</td><td>A count variable with a clear interval or group; if none fits, write in the README which part practises the same skill</td><td>Three probabilities of the forms "at least / at most / between"</td></tr>
</tbody></table>
<h3>▶️ Minimal working example — sample topic "Support messages of an online shop" (simulated data)</h3>
<p>X = the number of support messages in each 10-minute window; 96 windows (16 hours). The program simulates the data by drawing from Poisson(2.4) (something you would NOT know with real data), then does exactly the steps above. At the end a second dataset with bursts shows what a poorly fitting model looks like. The output is pasted unchanged from a real run.</p>
<pre><code class="language-python">import random
from math import exp, factorial
from statistics import mean, variance

random.seed(2916)

def poisson_draw(lam):
    u = random.random()
    k = 0
    term = exp(-lam)
    cum = term
    while u &gt; cum:
        k += 1
        term *= lam / k
        cum += term
    return k

def pois(x, lam):
    return exp(-lam) * lam**x / factorial(x)

# SIMULATED data: support messages per 10-minute window, 96 windows (16 hours)
data = [poisson_draw(2.4) for _ in range(96)]
n = len(data)
xbar = mean(data)
s2 = variance(data)
print("n =", n, " x-bar =", round(xbar, 4), " s^2 =", round(s2, 4), " s^2 / x-bar =", round(s2 / xbar, 4))

# observed vs expected counts under Poisson(lambda = x-bar)
print("x    observed  f_emp    f_model  expected")
for x in range(0, 7):
    if x &lt; 6:
        c = data.count(x)
        fm = pois(x, xbar)
    else:
        c = sum(1 for v in data if v &gt;= 6)
        fm = 1 - sum(pois(k, xbar) for k in range(6))
    label = str(x) if x &lt; 6 else "6+"
    print(f"{label:&lt;4} {c:&gt;8}  {c / n:.4f}   {fm:.4f}   {n * fm:6.2f}")
print("max |f_emp - f_model| (x = 0..5) =", round(max(abs(data.count(x) / n - pois(x, xbar)) for x in range(6)), 4))

# business probabilities
emp5 = sum(1 for v in data if v &gt;= 5) / n
mod5 = 1 - sum(pois(k, xbar) for k in range(5))
print("P(X &gt;= 5) per 10 min: empirical =", round(emp5, 4), " model =", round(mod5, 4))
lam30 = 3 * xbar
print("30-minute window: lambda =", round(lam30, 4), " P(no message) =", round(exp(-lam30), 4))

# second dataset: with bursts (a mix of two load levels)
data2 = [poisson_draw(1.2) if random.random() &lt; 0.7 else poisson_draw(6.0) for _ in range(96)]
print("burst data: x-bar =", round(mean(data2), 4), " s^2 =", round(variance(data2), 4), " s^2 / x-bar =", round(variance(data2) / mean(data2), 4))</code></pre>
<div class="out">n = 96  x-bar = 2.4375  s^2 = 2.6276  s^2 / x-bar = 1.078
x    observed  f_emp    f_model  expected
0           8  0.0833   0.0874     8.39
1          19  0.1979   0.2130    20.45
2          30  0.3125   0.2596    24.92
3          19  0.1979   0.2109    20.25
4          10  0.1042   0.1285    12.34
5           5  0.0521   0.0627     6.01
6+          5  0.0521   0.0380     3.65
max |f_emp - f_model| (x = 0..5) = 0.0529
P(X &gt;= 5) per 10 min: empirical = 0.1042  model = 0.1006
30-minute window: lambda = 7.3125  P(no message) = 0.0007
burst data: x-bar = 2.6146  s^2 = 7.5657  s^2 / x-bar = 2.8936</div>
<p>Reading the result: x̄ = 2.4375 and s² = 2.6276, ratio s²/x̄ = 1.078 — close to 1, as the Poisson property μ = σ² = λ predicts. The f_emp and f_model columns are close (largest gap 0.0529; with only 96 observations a few counts of random wobble is normal). With the estimated λ = 2.4375: empirical P(X ≥ 5) is 0.1042, the model gives 0.1006. Switching to a 30-minute window gives λ = 3 × 2.4375 = 7.3125 and P(no message) = e<sup>−7.3125</sup> ≈ 0.0007. In the second dataset the ratio s²/x̄ ≈ 2.89 is far from 1: the data are bursty, so the Poisson assumption "constant rate" is violated — exactly the kind of remark that belongs in <code>docs/milestone-2.md</code>. This ratio is a practical rule of thumb of this lesson, not a formal test (formal tests come in Chapter 8).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — seeing columns that look alike and concluding the model is right.</strong> With 96 observations an observed–expected table always shows some gap by chance; conversely a wrong model (rate changing with the rush hour) can still get the mean right. Also compare s² with x̄ and ask whether the family's assumptions fit how the data were produced. Write "is consistent with", not "proves".</p></div>
<h3>📤 Submit</h3>
<ul><li>repository link + commit or tag of Milestone 2, containing the data, the Python file and <code>docs/milestone-2.md</code></li><li>screenshot of the program output (the observed–expected table and the three probabilities)</li></ul>
<div class="callout ok"><p><strong>🎯 Done when</strong></p><ul><li>The empirical PMF sums to 1.0000; x̄ and s² are computed (s² with n − 1) and compared</li><li>The observed–expected table has expected counts adding up to the number of observations n</li><li>Each of the three business probabilities shows both the model value and the directly counted value; at least one change of interval unit is written on its own line</li><li><code>docs/milestone-2.md</code> has exactly one place where the model is off, with an explanation; the README names the data source</li></ul></div>

<h3>✅ Reference solutions (read only after you have tried)</h3>
<p>Each solution has: type → formula → substitution line by line → result in <strong>bold</strong> → a Python block with real output. Answers are rounded to 4 decimals as in exams.</p>

<h3>Solution to Exercise 1</h3>
<p><strong>Type:</strong> checking a PMF, CDF, "P(a &lt; X ≤ b)". <strong>Formulas:</strong> Σ f(x) = 1; F(x) = P(X ≤ x); P(a &lt; X ≤ b) = F(b) − F(a).</p>
<p>(a) Σ (5 − x) for x = 0, …, 4 is 5 + 4 + 3 + 2 + 1 = 15. So 15c = 1, <strong>c = 1/15</strong>. Check: f(x) = 5/15, 4/15, 3/15, 2/15, 1/15 are all ≥ 0 and add up to 1.</p>
<p>(b) Running total: F(0) = 5/15 = <strong>1/3 ≈ 0.3333</strong>; F(1) = 9/15 = <strong>0.6</strong>; F(2) = 12/15 = <strong>0.8</strong>; F(3) = 14/15 ≈ <strong>0.9333</strong>; F(4) = <strong>1</strong>.</p>
<p>(c) P(X ≥ 2) = 1 − F(1) = 1 − 0.6 = <strong>0.4</strong>. P(1 &lt; X ≤ 3) = F(3) − F(1) = 14/15 − 9/15 = 5/15 ≈ <strong>0.3333</strong> (only x = 2, 3). P(1 ≤ X ≤ 3) = F(3) − F(0) = 14/15 − 5/15 = 9/15 = <strong>0.6</strong> (x = 1, 2, 3 — including 1).</p>
<p>(d) f(0) = 0.10; f(1) = 0.35 − 0.10 = <strong>0.25</strong>; f(2) = 0.70 − 0.35 = <strong>0.35</strong>; f(3) = 1 − 0.70 = <strong>0.30</strong>. P(Y &gt; 1) = 1 − F(1) = <strong>0.65</strong>; P(Y = 2) = F(2) − F(1) = <strong>0.35</strong>.</p>
<p><strong>Conclusion:</strong> c = 1/15; the probability of two or more failed suites is 0.4. Note P(1 &lt; X ≤ 3) = 0.3333 differs from P(1 ≤ X ≤ 3) = 0.6 — for a discrete variable, &lt; versus ≤ at the left end changes the answer.</p>
<pre><code class="language-python">from fractions import Fraction

# (a) f(x) = c * (5 - x), x = 0, 1, 2, 3, 4
tong = sum(5 - x for x in range(5))
c = Fraction(1, tong)
print("(a) sum of (5 - x) =", tong, " =&gt; c =", c)
f = {x: c * (5 - x) for x in range(5)}
print("    check: sum f =", sum(f.values()))

# (b) CDF: running total
F = {}
chay = Fraction(0)
for x in range(5):
    chay += f[x]
    F[x] = chay
for x in range(5):
    print("(b) x =", x, " f =", str(f[x]), "=", round(float(f[x]), 4), " F =", str(F[x]), "=", round(float(F[x]), 4))

# (c) probabilities
print("(c) P(X &gt;= 2)     =", round(float(1 - F[1]), 4), " = 1 - F(1)")
print("    P(1 &lt; X &lt;= 3) =", round(float(F[3] - F[1]), 4), " = F(3) - F(1)")
print("    P(1 &lt;= X &lt;= 3)=", round(float(F[3] - F[0]), 4), " = F(3) - F(0)")

# (d) from CDF back to PMF
cdf = {0: 0.10, 1: 0.35, 2: 0.70, 3: 1.00}
truoc = 0.0
for y in range(4):
    print("(d) y =", y, " F =", cdf[y], " f(y) = F(y) - F(y-1) =", round(cdf[y] - truoc, 4))
    truoc = cdf[y]
print("    P(Y &gt; 1) = 1 - F(1) =", round(1 - cdf[1], 4))
print("    P(Y = 2) = F(2) - F(1) =", round(cdf[2] - cdf[1], 4))</code></pre>
<div class="out">(a) sum of (5 - x) = 15  =&gt; c = 1/15
    check: sum f = 1
(b) x = 0  f = 1/3 = 0.3333  F = 1/3 = 0.3333
(b) x = 1  f = 4/15 = 0.2667  F = 3/5 = 0.6
(b) x = 2  f = 1/5 = 0.2  F = 4/5 = 0.8
(b) x = 3  f = 2/15 = 0.1333  F = 14/15 = 0.9333
(b) x = 4  f = 1/15 = 0.0667  F = 1 = 1.0
(c) P(X &gt;= 2)     = 0.4  = 1 - F(1)
    P(1 &lt; X &lt;= 3) = 0.3333  = F(3) - F(1)
    P(1 &lt;= X &lt;= 3)= 0.6  = F(3) - F(0)
(d) y = 0  F = 0.1  f(y) = F(y) - F(y-1) = 0.1
(d) y = 1  F = 0.35  f(y) = F(y) - F(y-1) = 0.25
(d) y = 2  F = 0.7  f(y) = F(y) - F(y-1) = 0.35
(d) y = 3  F = 1.0  f(y) = F(y) - F(y-1) = 0.3
    P(Y &gt; 1) = 1 - F(1) = 0.65
    P(Y = 2) = F(2) - F(1) = 0.35</div>

<h3>Solution to Exercise 2</h3>
<p><strong>Type:</strong> mean, variance, linear change. <strong>Formulas:</strong> μ = Σ x·f(x); V(X) = E(X²) − μ²; E(aX + b) = aμ + b; V(aX + b) = a²V(X).</p>
<p>(a) μ = 0(0.50) + 1(0.30) + 2(0.15) + 3(0.05) = 0.30 + 0.30 + 0.15 = <strong>0.75</strong>. E(X²) = 0 + 1(0.30) + 4(0.15) + 9(0.05) = 0.30 + 0.60 + 0.45 = <strong>1.35</strong>. V(X) = 1.35 − 0.75² = 1.35 − 0.5625 = <strong>0.7875</strong>. σ = √0.7875 ≈ <strong>0.8874</strong>.</p>
<p>(b) E(L) = 20(0.75) + 50 = <strong>65</strong> ms. V(L) = 20² × 0.7875 = 400 × 0.7875 = <strong>315</strong>. σ<sub>L</sub> = 20 × 0.8874 ≈ <strong>17.7482</strong> ms. Adding 50 only shifts the whole distribution and does not change the spread.</p>
<p>(c) E(1/(X + 1)) = 0.50/1 + 0.30/2 + 0.15/3 + 0.05/4 = 0.50 + 0.15 + 0.05 + 0.0125 = <strong>0.7125</strong>; while 1/(μ + 1) = 1/1.75 ≈ 0.5714. The numbers are DIFFERENT: E(h(X)) ≠ h(E(X)) when h is not linear.</p>
<p>(d) The values above 0.75 are x = 1, 2, 3: P = 0.30 + 0.15 + 0.05 = <strong>0.5</strong>. μ = 0.75 is not a value X can take — the mean is the "balance point" of the PMF and need not be a real outcome.</p>
<p><strong>Conclusion:</strong> on average 0.75 retries; the mean latency is 65 ms with a standard deviation of about 17.7 ms.</p>
<pre><code class="language-python">xs = [0, 1, 2, 3]
fs = [0.50, 0.30, 0.15, 0.05]
print("sum f =", round(sum(fs), 4))

# (a) mean, E(X^2), variance, standard deviation
mu = sum(x * f for x, f in zip(xs, fs))
ex2 = sum(x * x * f for x, f in zip(xs, fs))
var = ex2 - mu**2
sigma = var**0.5
print("(a) mu = E(X) =", round(mu, 4))
print("    E(X^2) =", round(ex2, 4))
print("    V(X) = E(X^2) - mu^2 =", round(var, 4))
print("    sigma =", round(sigma, 4))
var_dn = sum((x - mu)**2 * f for x, f in zip(xs, fs))
print("    check by definition: V(X) =", round(var_dn, 4))

# (b) L = 20X + 50
print("(b) E(L) = 20*mu + 50 =", round(20 * mu + 50, 4))
print("    V(L) = 20^2 * V(X) =", round(400 * var, 4))
print("    sigma_L = 20 * sigma =", round(20 * sigma, 4))

# (c) E(1/(X+1))
print("(c) E(1/(X+1)) =", round(sum(f / (x + 1) for x, f in zip(xs, fs)), 4), " vs 1/(mu+1) =", round(1 / (mu + 1), 4))

# (d) P(X &gt; mu)
print("(d) P(X &gt; mu) =", round(sum(f for x, f in zip(xs, fs) if x &gt; mu), 4), " (mu =", mu, "not a value X can take)")</code></pre>
<div class="out">sum f = 1.0
(a) mu = E(X) = 0.75
    E(X^2) = 1.35
    V(X) = E(X^2) - mu^2 = 0.7875
    sigma = 0.8874
    check by definition: V(X) = 0.7875
(b) E(L) = 20*mu + 50 = 65.0
    V(L) = 20^2 * V(X) = 315.0
    sigma_L = 20 * sigma = 17.7482
(c) E(1/(X+1)) = 0.7125  vs 1/(mu+1) = 0.5714
(d) P(X &gt; mu) = 0.5  (mu = 0.75 not a value X can take)</div>

<h3>Solution to Exercise 3</h3>
<p><strong>Type:</strong> binomial (cues: "12 endpoints", "independent", "with probability 0.1"), "at least", "between … inclusive"; and discrete uniform. <strong>Formulas:</strong> f(x) = C(12, x)(0.1)<sup>x</sup>(0.9)<sup>12−x</sup>; μ = np; σ² = np(1 − p).</p>
<p>(a) <strong>X ~ Bin(12, 0.1)</strong>: 12 fixed trials; two outcomes per trial (error / no error); trials are independent and p = 0.1 is constant.</p>
<p>(b) P(X = 0) = 0.9<sup>12</sup> ≈ <strong>0.2824</strong>.</p>
<p>(c) P(X = 1) = 12 × 0.1 × 0.9<sup>11</sup> ≈ 0.3766. P(X ≥ 2) = 1 − 0.2824 − 0.3766 ≈ <strong>0.3410</strong>.</p>
<p>(d) P(2) = 66 × 0.1² × 0.9<sup>10</sup> ≈ 0.2301; P(3) = 220 × 0.1³ × 0.9<sup>9</sup> ≈ 0.0852. P(1 ≤ X ≤ 3) = 0.3766 + 0.2301 + 0.0852 ≈ <strong>0.6919</strong>.</p>
<p>(e) μ = 12 × 0.1 = <strong>1.2</strong>; σ² = 12 × 0.1 × 0.9 = <strong>1.08</strong>; σ ≈ 1.0392. The most likely value is <strong>x = 1</strong> (f = 0.3766, larger than f(0) = 0.2824 and f(2) = 0.2301).</p>
<p>(f) Discrete uniform on 1, …, 8: n = 8 values, μ = (1 + 8)/2 = <strong>4.5</strong>; σ² = (8² − 1)/12 = 63/12 = <strong>5.25</strong>; P(X &gt; 5) = P(6, 7, 8) = <strong>3/8 = 0.375</strong>.</p>
<p><strong>Conclusion:</strong> with 12 endpoints, the chance of two or more errors is about 34.1%; the average number of errors is 1.2.</p>
<pre><code class="language-python">from math import comb

n, p = 12, 0.1

def f(x):
    return comb(n, x) * p**x * (1 - p)**(n - x)

print("(b) P(X = 0) = 0.9^12 =", round(f(0), 4))
print("(c) P(X &gt;= 2) = 1 - P(0) - P(1) =", round(1 - f(0) - f(1), 4), "  [P(1) =", round(f(1), 4), "]")
print("(d) P(1 &lt;= X &lt;= 3) =", round(f(1) + f(2) + f(3), 4))
print("(e) mu = np =", round(n * p, 4), " variance = np(1-p) =", round(n * p * (1 - p), 4), " sigma =", round((n * p * (1 - p))**0.5, 4))
dem = max(range(n + 1), key=f)
print("    most likely value (mode): x =", dem, " f =", round(f(dem), 4))

# (f) discrete uniform on 1..8
a, b = 1, 8
m = b - a + 1
print("(f) discrete uniform 1..8: mu =", (a + b) / 2, " variance =", round((m**2 - 1) / 12, 4))
print("    P(server &gt; 5) =", sum(1 for k in range(a, b + 1) if k &gt; 5), "/", m, "=", round(3 / 8, 4))</code></pre>
<div class="out">(b) P(X = 0) = 0.9^12 = 0.2824
(c) P(X &gt;= 2) = 1 - P(0) - P(1) = 0.341   [P(1) = 0.3766 ]
(d) P(1 &lt;= X &lt;= 3) = 0.6919
(e) mu = np = 1.2  variance = np(1-p) = 1.08  sigma = 1.0392
    most likely value (mode): x = 1  f = 0.3766
(f) discrete uniform 1..8: mu = 4.5  variance = 5.25
    P(server &gt; 5) = 3 / 8 = 0.375</div>

<h3>Solution to Exercise 4</h3>
<p><strong>Type:</strong> geometric ("number of … until the first success") and negative binomial ("until the third success"). <strong>Formulas (Montgomery, X = number of TRIALS):</strong> f(x) = (1 − p)<sup>x−1</sup>p; P(X &gt; x) = (1 − p)<sup>x</sup>; μ = 1/p; σ² = (1 − p)/p²; negative binomial f(x) = C(x − 1, r − 1)(1 − p)<sup>x−r</sup>p<sup>r</sup>, μ = r/p, σ² = r(1 − p)/p².</p>
<p>(a) Geometric with p = 0.8, x = 1, 2, 3, …</p>
<p>(b) P(X = 3) = 0.2² × 0.8 = 0.04 × 0.8 = <strong>0.032</strong>. P(X ≤ 3) = 1 − 0.2³ = 1 − 0.008 = <strong>0.992</strong>. P(X &gt; 4) = 0.2<sup>4</sup> = <strong>0.0016</strong>.</p>
<p>(c) μ = 1/0.8 = <strong>1.25</strong>; σ² = 0.2/0.64 = <strong>0.3125</strong>.</p>
<p>(d) P(X &gt; 6 | X &gt; 2) = P(X &gt; 6) / P(X &gt; 2) = 0.2<sup>6</sup>/0.2² = 0.2<sup>4</sup> = <strong>0.0016</strong> = P(X &gt; 4). Memorylessness: knowing the first 2 calls failed is like starting over.</p>
<p>(e) r = 3: P(W = 5) = C(4, 2) × 0.2² × 0.8³ = 6 × 0.04 × 0.512 = 0.12288 ≈ <strong>0.1229</strong>. P(W ≤ 5) = P(3) + P(4) + P(5) = 0.512 + 0.3072 + 0.12288 = 0.94208 ≈ <strong>0.9421</strong>. μ = 3/0.8 = <strong>3.75</strong>; σ² = 3 × 0.2/0.64 = <strong>0.9375</strong>.</p>
<p><strong>Conclusion:</strong> on average 1.25 calls are needed for the first success; the chance of needing more than 4 calls is only 0.16%.</p>
<pre><code class="language-python">from math import comb

p = 0.8
q = 1 - p
print("(b) P(X = 3) = q^2 * p =", round(q**2 * p, 4))
print("    P(X &lt;= 3) = 1 - q^3 =", round(1 - q**3, 4))
print("    P(X &gt; 4) = q^4 =", round(q**4, 4))
print("(c) mu = 1/p =", round(1 / p, 4), " variance = (1-p)/p^2 =", round(q / p**2, 4))
print("(d) P(X &gt; 6 | X &gt; 2) =", round(q**6 / q**2, 4), " = P(X &gt; 4) =", round(q**4, 4))

r = 3
print("(e) NB r=3: P(X = 5) = C(4,2) * q^2 * p^3 =", round(comb(4, 2) * q**2 * p**3, 4))
print("    mu = r/p =", round(r / p, 4), " variance = r(1-p)/p^2 =", round(r * q / p**2, 4))
tong = sum(comb(x - 1, r - 1) * q**(x - r) * p**r for x in range(r, 6))
print("    P(X &lt;= 5) =", round(tong, 4))</code></pre>
<div class="out">(b) P(X = 3) = q^2 * p = 0.032
    P(X &lt;= 3) = 1 - q^3 = 0.992
    P(X &gt; 4) = q^4 = 0.0016
(c) mu = 1/p = 1.25  variance = (1-p)/p^2 = 0.3125
(d) P(X &gt; 6 | X &gt; 2) = 0.0016  = P(X &gt; 4) = 0.0016
(e) NB r=3: P(X = 5) = C(4,2) * q^2 * p^3 = 0.1229
    mu = r/p = 3.75  variance = r(1-p)/p^2 = 0.9375
    P(X &lt;= 5) = 0.9421</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — the "count the failures" geometric of other books.</strong> Some texts define X = the number of FAILURES before the first success, f(x) = (1 − p)<sup>x</sup>p, x = 0, 1, …, and μ = (1 − p)/p. The MAS291 exam follows Montgomery: X = the number of trials, x starts at 1, μ = 1/p. Read the words "number of trials" in the question.</p></div>

<h3>Solution to Exercise 5</h3>
<p><strong>Type:</strong> hypergeometric (cues: "without replacement", "30 submissions, 6 suspicious", pick 5). <strong>Formulas:</strong> f(x) = C(K, x)C(N − K, n − x) / C(N, n); μ = np; σ² = np(1 − p)(N − n)/(N − 1), p = K/N.</p>
<p>(a) <strong>Hypergeometric, N = 30, K = 6, n = 5.</strong></p>
<p>(b) P(X = 0) = C(24, 5) / C(30, 5) = 42504 / 142506 ≈ <strong>0.2983</strong>. P(X ≥ 1) = 1 − 0.2983 = <strong>0.7017</strong>. P(X = 2) = C(6, 2)C(24, 3) / C(30, 5) = 15 × 2024 / 142506 = 30360 / 142506 ≈ <strong>0.2130</strong>.</p>
<p>(c) p = 6/30 = 0.2; μ = 5 × 0.2 = <strong>1</strong>; σ² = 5 × 0.2 × 0.8 × (25/29) = 0.8 × 0.8621 ≈ <strong>0.6897</strong>.</p>
<p>(d) With replacement it becomes binomial n = 5, p = 0.2: P(X = 0) = 0.8<sup>5</sup> ≈ 0.3277; variance = 5 × 0.2 × 0.8 = 0.8. The correction factor (30 − 5)/(30 − 1) = 25/29 ≈ <strong>0.8621</strong>: not putting items back makes the variance smaller, because each draw "uses up" part of the lot's uncertainty.</p>
<p>(e) N = 14, K = 9, n = 8: smallest x = max{0, 8 + 9 − 14} = <strong>3</strong>; largest x = min{9, 8} = <strong>8</strong>. μ = 8 × 9/14 = 72/14 ≈ <strong>5.1429</strong>. P(X = 3) = C(9, 3)C(5, 5) / C(14, 8) = 84 × 1 / 3003 ≈ <strong>0.0280</strong>.</p>
<p><strong>Conclusion:</strong> the instructor has about a 70% chance of meeting at least one suspicious submission among 5, and on average exactly 1.</p>
<pre><code class="language-python">from math import comb

N, K, n = 30, 6, 5

def f(x):
    return comb(K, x) * comb(N - K, n - x) / comb(N, n)

print("(b) P(X = 0) = C(24,5)/C(30,5) =", comb(24, 5), "/", comb(30, 5), "=", round(f(0), 4))
print("    P(X &gt;= 1) = 1 - P(0) =", round(1 - f(0), 4))
print("    P(X = 2) =", round(f(2), 4))
p = K / N
print("(c) mu = n*K/N =", round(n * p, 4), " variance = n p (1-p) (N-n)/(N-1) =", round(n * p * (1 - p) * (N - n) / (N - 1), 4))
print("(d) with replacement (binomial n=5, p=0.2): P(X = 0) =", round((1 - p)**n, 4), " variance =", round(n * p * (1 - p), 4))
print("    correction factor (N-n)/(N-1) =", round((N - n) / (N - 1), 4))

N2, K2, n2 = 14, 9, 8
lo, hi = max(0, n2 + K2 - N2), min(K2, n2)
print("(e) N=14, K=9, n=8: x from", lo, "to", hi, " mu =", round(n2 * K2 / N2, 4))
print("    P(X = 3) =", round(comb(K2, 3) * comb(N2 - K2, n2 - 3) / comb(N2, n2), 4))</code></pre>
<div class="out">(b) P(X = 0) = C(24,5)/C(30,5) = 42504 / 142506 = 0.2983
    P(X &gt;= 1) = 1 - P(0) = 0.7017
    P(X = 2) = 0.213
(c) mu = n*K/N = 1.0  variance = n p (1-p) (N-n)/(N-1) = 0.6897
(d) with replacement (binomial n=5, p=0.2): P(X = 0) = 0.3277  variance = 0.8
    correction factor (N-n)/(N-1) = 0.8621
(e) N=14, K=9, n=8: x from 3 to 8  mu = 5.1429
    P(X = 3) = 0.028</div>
<p>Note that the line "P(X = 2) = 0.213" is 0.2130 written with all four decimals (Python drops the trailing zero).</p>

<h3>Solution to Exercise 6</h3>
<p><strong>Type:</strong> Poisson with a CHANGE OF UNIT; approximating a binomial. <strong>Formulas:</strong> f(x) = e<sup>−λ</sup>λ<sup>x</sup>/x!; λ<sub>new</sub> = (average per unit) × (length of the new interval).</p>
<p>(a) 20 minutes = 1/3 hour → λ = 3 × 1/3 = 1. P(X = 0) = e<sup>−1</sup> ≈ <strong>0.3679</strong>.</p>
<p>(b) λ = 3: P(X = 0) = e<sup>−3</sup> ≈ 0.0498; P(X = 1) = 3e<sup>−3</sup> ≈ 0.1494. P(X ≥ 2) = 1 − 0.0498 − 0.1494 ≈ <strong>0.8009</strong>.</p>
<p>(c) 2 hours → λ = 6. P(X ≤ 5) = f(0) + … + f(5) ≈ <strong>0.4457</strong> (six terms to add, so use Python or Excel: POISSON.DIST(5, 6, TRUE)).</p>
<p>(d) Binomial n = 500, p = 0.004: P(X = 3) = C(500, 3)(0.004)³(0.996)<sup>497</sup> ≈ <strong>0.1808</strong>. Poisson with λ = np = 2: e<sup>−2</sup>2³/3! ≈ <strong>0.1804</strong>. The two differ only in the third decimal.</p>
<p><strong>Conclusion:</strong> in 20 minutes there is about a 37% chance of silence; in 1 hour there are almost surely at least 2 errors.</p>
<pre><code class="language-python">from math import exp, factorial, comb

def pois(x, lam):
    return exp(-lam) * lam**x / factorial(x)

# (a) 3 errors/hour -&gt; 20 minutes = 1/3 hour
lam = 3 * (20 / 60)
print("(a) lambda for 20 min =", round(lam, 4), " P(X = 0) = e^-1 =", round(pois(0, lam), 4))
# (b) 1 hour
print("(b) lambda = 3: P(X &gt;= 2) = 1 - P(0) - P(1) =", round(1 - pois(0, 3) - pois(1, 3), 4))
# (c) 2 hours
lam2 = 3 * 2
print("(c) lambda for 2 hours =", lam2, " P(X &lt;= 5) =", round(sum(pois(k, lam2) for k in range(6)), 4))
# (d) binomial approximated by Poisson
n, p = 500, 0.004
exact = comb(n, 3) * p**3 * (1 - p)**(n - 3)
print("(d) Binomial(500, 0.004) P(X = 3) =", round(exact, 4), " | Poisson(lambda = np = 2) =", round(pois(3, n * p), 4))
print("    mean = variance = lambda: binomial variance =", round(n * p * (1 - p), 4), "~ 2")</code></pre>
<div class="out">(a) lambda for 20 min = 1.0  P(X = 0) = e^-1 = 0.3679
(b) lambda = 3: P(X &gt;= 2) = 1 - P(0) - P(1) = 0.8009
(c) lambda for 2 hours = 6  P(X &lt;= 5) = 0.4457
(d) Binomial(500, 0.004) P(X = 3) = 0.1808  | Poisson(lambda = np = 2) = 0.1804
    mean = variance = lambda: binomial variance = 1.992 ~ 2</div>

<h3>Solution to Exercise 7</h3>
<p><strong>Type:</strong> recognising the family. Ask "what does X count?" each time.</p>
<table><thead><tr><th>Part</th><th>X counts</th><th>Family + parameters</th><th>Answer</th></tr></thead><tbody>
<tr><td>(a)</td><td>sign-ups among 20 visitors</td><td>Binomial n = 20, p = 0.15</td><td>P(X ≥ 4) = 1 − P(X ≤ 3) = <strong>0.3523</strong></td></tr>
<tr><td>(b)</td><td>visitors until the first sign-up</td><td>Geometric p = 0.15</td><td>P(X &gt; 6) = 0.85<sup>6</sup> = <strong>0.3771</strong></td></tr>
<tr><td>(c)</td><td>errors in 30 seconds</td><td>Poisson λ = 2.5 × 0.5 = 1.25</td><td>P(X = 0) = e<sup>−1.25</sup> = <strong>0.2865</strong></td></tr>
<tr><td>(d)</td><td>flaky cases among the 4 chosen</td><td>Hypergeometric N = 25, K = 6, n = 4</td><td>P(X = 1) = C(6, 1)C(19, 3) / C(25, 4) = 6 × 969 / 12650 = <strong>0.4596</strong></td></tr>
</tbody></table>
<p>Working for (a): P(X ≤ 3) = f(0) + f(1) + f(2) + f(3) ≈ 0.6477, so P(X ≥ 4) ≈ 0.3523. For (b): "more than 6 visitors needed" = the first 6 visitors all fail to sign up. <strong>Conclusion:</strong> for one online shop, four questions use four families simply because X counts something different each time.</p>
<pre><code class="language-python">from math import comb, exp

# (a) 20 visitors, each signs up with p = 0.15
n, p = 20, 0.15
p_le3 = sum(comb(n, x) * p**x * (1 - p)**(n - x) for x in range(4))
print("(a) Binomial(20, 0.15): P(X &gt;= 4) = 1 - P(X &lt;= 3) =", round(1 - p_le3, 4))

# (b) visitors until the first sign-up
print("(b) Geometric(p = 0.15): P(X &gt; 6) = 0.85^6 =", round(0.85**6, 4))

# (c) 2.5 errors per minute -&gt; 30 seconds
lam = 2.5 * 0.5
print("(c) Poisson(lambda = 2.5 * 0.5 =", lam, "): P(X = 0) =", round(exp(-lam), 4))

# (d) pick 4 of 25 test cases, 6 of them flaky
N, K, m = 25, 6, 4
print("(d) Hypergeometric(N=25, K=6, n=4): P(X = 1) =", round(comb(K, 1) * comb(N - K, m - 1) / comb(N, m), 4))</code></pre>
<div class="out">(a) Binomial(20, 0.15): P(X &gt;= 4) = 1 - P(X &lt;= 3) = 0.3523
(b) Geometric(p = 0.15): P(X &gt; 6) = 0.85^6 = 0.3771
(c) Poisson(lambda = 2.5 * 0.5 = 1.25 ): P(X = 0) = 0.2865
(d) Hypergeometric(N=25, K=6, n=4): P(X = 1) = 0.4596</div>

<h3>Solution to Exercise 8</h3>
<p><strong>Type:</strong> combined — Poisson → binomial → linear change → geometric → hypergeometric. Keywords: "Poisson … mean of 0.8", "at least one", "independently, in batches of 10", "one at a time … first defective", "without replacement".</p>
<p>(a) Poisson λ = 0.8. P(defects ≥ 1) = 1 − P(0) = 1 − e<sup>−0.8</sup> = 1 − 0.4493 = <strong>0.5507</strong> =: p.</p>
<p>(b) Y ~ Bin(10, p) because the 10 boards are independent and each is "defective" with probability p. P(Y ≥ 8) = f(8) + f(9) + f(10) ≈ <strong>0.1003</strong>; P(Y ≤ 3) ≈ <strong>0.1012</strong>. (Using the hand-rounded p = 0.5507 gives the same 0.1003 — no discrepancy.)</p>
<p>(c) E(Y) = 10p = 5.5067; V(Y) = 10p(1 − p) = 2.4743. E(C) = 30 × 5.5067 + 100 = <strong>265.2013</strong> thousand dong; σ<sub>C</sub> = 30 × √2.4743 = 30 × 1.5730 ≈ <strong>47.19</strong>. (The constant 100 only shifts the mean; the factor 30 scales the standard deviation.)</p>
<p>(d) Geometric with p = 0.5507: "the first defective board is the 3rd or later" means the first two boards are both good: P(X ≥ 3) = P(X &gt; 2) = (1 − p)² = 0.4493² ≈ <strong>0.2019</strong>.</p>
<p>(e) Hypergeometric N = 12, K = 5, n = 3: P(X = 2) = C(5, 2)C(7, 1) / C(12, 3) = 10 × 7 / 220 ≈ <strong>0.3182</strong>.</p>
<p><strong>Conclusion:</strong> handling one batch costs about 265 thousand dong on average, with a standard deviation of about 47 thousand dong.</p>
<pre><code class="language-python">from math import comb, exp

lam = 0.8
p = 1 - exp(-lam)
print("(a) P(board defective) = 1 - e^-0.8 =", round(p, 4))

n = 10
def fy(y, pp):
    return comb(n, y) * pp**y * (1 - pp)**(n - y)

print("(b) Y ~ Binomial(10, p): P(Y &gt;= 8) =", round(sum(fy(y, p) for y in range(8, 11)), 4), " P(Y &lt;= 3) =", round(sum(fy(y, p) for y in range(4)), 4))
print("    with p rounded to 0.5507 (by hand): P(Y &gt;= 8) =", round(sum(fy(y, 0.5507) for y in range(8, 11)), 4))
mu_y = n * p
var_y = n * p * (1 - p)
print("(c) E(Y) =", round(mu_y, 4), " V(Y) =", round(var_y, 4))
print("    E(C) = 30*E(Y) + 100 =", round(30 * mu_y + 100, 4))
print("    sigma_C = 30*sigma_Y =", round(30 * var_y**0.5, 4))
print("(d) P(first defective at board 3 or later) = (1-p)^2 =", round((1 - p)**2, 4))
print("(e) Hypergeometric(N=12, K=5, n=3): P(X = 2) =", round(comb(5, 2) * comb(7, 1) / comb(12, 3), 4))</code></pre>
<div class="out">(a) P(board defective) = 1 - e^-0.8 = 0.5507
(b) Y ~ Binomial(10, p): P(Y &gt;= 8) = 0.1003  P(Y &lt;= 3) = 0.1012
    with p rounded to 0.5507 (by hand): P(Y &gt;= 8) = 0.1003
(c) E(Y) = 5.5067  V(Y) = 2.4743
    E(C) = 30*E(Y) + 100 = 265.2013
    sigma_C = 30*sigma_Y = 47.19
(d) P(first defective at board 3 or later) = (1-p)^2 = 0.2019
(e) Hypergeometric(N=12, K=5, n=3): P(X = 2) = 0.3182</div>

<h3>🐍 Cross-check by Monte Carlo simulation</h3>
<p>Formulas give exact probabilities; simulation lets us SEE that such a probability is a long-run frequency. The program repeats each experiment 50,000 times with a fixed <code>random.seed(291)</code> (so every run prints exactly these numbers) and compares with the exact answer. A simulation error of a few thousandths is normal: with 50,000 runs and a probability near 0.1, the standard deviation of the frequency is about 0.0013 — so the 0.0021 gap on the Exercise 8(b) line is still within random variation.</p>
<pre><code class="language-python">import random
from math import exp

random.seed(291)
T = 50000

def poisson_draw(lam):
    u = random.random()
    k = 0
    term = exp(-lam)
    cum = term
    while u &gt; cum:
        k += 1
        term *= lam / k
        cum += term
    return k

# Ex 3(c): Binomial(12, 0.1), P(X &gt;= 2)
hit = sum(1 for _ in range(T) if sum(1 for _ in range(12) if random.random() &lt; 0.1) &gt;= 2)
print("Ex 3(c)  simulation P(X &gt;= 2) =", round(hit / T, 4), " | exact 0.3410")

# Ex 4(b): Geometric(0.8), P(X &lt;= 3)
def geom_draw(p):
    k = 1
    while random.random() &gt;= p:
        k += 1
    return k
hit = sum(1 for _ in range(T) if geom_draw(0.8) &lt;= 3)
print("Ex 4(b)  simulation P(X &lt;= 3) =", round(hit / T, 4), " | exact 0.9920")

# Ex 5(b): Hypergeometric(30, 6, 5), P(X = 0): draw 5 of 30 without replacement; the first 6 are the flagged ones
bai = list(range(30))
hit = sum(1 for _ in range(T) if all(b &gt;= 6 for b in random.sample(bai, 5)))
print("Ex 5(b)  simulation P(X = 0) =", round(hit / T, 4), " | exact 0.2983")

# Ex 6(b): Poisson(3), P(X &gt;= 2)
hit = sum(1 for _ in range(T) if poisson_draw(3) &gt;= 2)
print("Ex 6(b)  simulation P(X &gt;= 2) =", round(hit / T, 4), " | exact 0.8009")

# Ex 8(b): batch of 10 boards, each with Poisson(0.8) defects; Y = boards with at least 1 defect; P(Y &gt;= 8)
hit = sum(1 for _ in range(T) if sum(1 for _ in range(10) if poisson_draw(0.8) &gt;= 1) &gt;= 8)
print("Ex 8(b)  simulation P(Y &gt;= 8) =", round(hit / T, 4), " | exact 0.1003")</code></pre>
<div class="out">Ex 3(c)  simulation P(X &gt;= 2) = 0.3406  | exact 0.3410
Ex 4(b)  simulation P(X &lt;= 3) = 0.9918  | exact 0.9920
Ex 5(b)  simulation P(X = 0) = 0.2986  | exact 0.2983
Ex 6(b)  simulation P(X &gt;= 2) = 0.8012  | exact 0.8009
Ex 8(b)  simulation P(Y &gt;= 8) = 0.0982  | exact 0.1003</div>
<p>Exercise 8(b) simulates the whole two-stage chain: each board draws a Poisson(0.8) number of defects, we count boards with at least one defect, then check whether the batch has 8 or more — showing that "Poisson then binomial" really is two experiments chained together.</p>

<h3>🚀 Extra challenge</h3>
<p>(1) <strong>The binomial converges to the Poisson.</strong> Keep λ = np = 2 and increase n: the program prints the binomial P(X = 2) and the largest gap from Poisson(2) over x = 0..15. (2) <strong>★ Beyond the textbook, not examined:</strong> the sum of two independent Poisson variables is again Poisson with the lambdas added — the program checks this by convolution (adding over every split k = i + (k − i)).</p>
<pre><code class="language-python">from math import comb, exp, factorial

def pois(x, lam):
    return exp(-lam) * lam**x / factorial(x)

# (1) binomial -&gt; Poisson when n is large and p = lambda/n is small (lambda = 2)
lam = 2
print("n       P(X = 2) binomial   max |binomial - Poisson| over x = 0..15")
for n in [10, 50, 200, 1000, 10000]:
    p = lam / n
    dif = max(abs(comb(n, x) * p**x * (1 - p)**(n - x) - pois(x, lam)) for x in range(16))
    print(f"{n:&lt;7} {comb(n, 2) * p**2 * (1 - p)**(n - 2):.6f}            {dif:.6f}")
print("Poisson(2) P(X = 2) =", round(pois(2, lam), 6))

# (2) BEYOND THE TEXTBOOK: the sum of two independent Poissons is Poisson (lambdas add)
mx = 0
for k in range(0, 21):
    conv = sum(pois(i, 3) * pois(k - i, 2) for i in range(k + 1))
    mx = max(mx, abs(conv - pois(k, 5)))
print("Poisson(3) + Poisson(2): max difference from Poisson(5) over k = 0..20 =", f"{mx:.2e}")</code></pre>
<div class="out">n       P(X = 2) binomial   max |binomial - Poisson| over x = 0..15
10      0.301990            0.031319
50      0.276233            0.005562
200     0.272033            0.001362
1000    0.270942            0.000271
10000   0.270698            0.000027
Poisson(2) P(X = 2) = 0.270671
Poisson(3) + Poisson(2): max difference from Poisson(5) over k = 0..20 = 2.78e-17</div>
<p>As n grows from 10 to 10,000 the gap shrinks from 0.0313 to 0.000027 — the Poisson is the "limit" of the binomial for very many trials with a very small probability each. In (2) the difference of about 10<sup>−17</sup> is just the machine's rounding error, meaning the two distributions coincide.</p>

<h3>From exercises to the exam room</h3>
<ul>
<li><strong>Common types:</strong> finding c or checking a PMF; from a CDF get P(a &lt; X ≤ b); mean / variance from a table; binomial "at least / at most"; geometric "first success"; hypergeometric for lots; Poisson with a unit change; expected profit E(aX + b). Each family typically yields one or several questions in Progress Test 1 and the Final Exam.</li>
<li><strong>20-second self-check:</strong> probability in [0, 1]; "at least" usually gives more than the "exactly one value" probability; variance not negative; binomial μ = np lies in [0, n]; hypergeometric variance is smaller than the binomial one with the same n, p.</li>
<li><strong>Common traps:</strong> forgetting to rescale λ; mixing &lt; with ≤ when using F; using the binomial for drawing without replacement from a small lot; counting the geometric x from 0; writing V(aX + b) = aV(X) (it is a²).</li>
<li><strong>More practice:</strong> take the Chapter 3 quiz (8 questions) in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-10-quiz">lesson 3.10</a>, then real papers in the <a href="/exam?course=MAS291">MAS291 exam room</a>.</li>
</ul>
<h3>How companies do it</h3>
<p>Errors per minute or tickets per hour are count variables — people estimate λ from the log and then ask "which alert threshold gives the fewest false alarms?" using P(X ≥ k) of a Poisson; the number of retries until success is geometric, so a retry policy is designed from P(X &gt; k) = (1 − p)<sup>k</sup>. Real tools: Excel (POISSON.DIST, BINOM.DIST), Python (<code>math.comb</code>, <code>math.exp</code>), SQL <code>GROUP BY</code> per minute to build the empirical PMF. If s² is much larger than x̄ (bursts), people switch the model or split off the rush hours — exactly the lesson of Project milestone 2.</p>
<h3>What interviewers ask</h3>
<ul>
<li><strong>"On average 3 errors an hour — probability of a quiet 20 minutes?"</strong> — Poisson, rescale to λ = 1, answer e<sup>−1</sup> ≈ 0.368.</li>
<li><strong>"The first two retries failed — is the next one more likely to succeed?"</strong> — if the tries are independent (geometric) it is not: memorylessness; but if the failures come from an outage, the independence assumption is wrong.</li>
<li><strong>"When does a Poisson model fail on real logs?"</strong> — when the rate changes by the hour or events trigger each other (bursts): the variance exceeds the mean.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>On paper, solve Exercise 6(a)–(c) and Exercise 8(d) before running Python.</li><li>Save the starter code as <code>starter.py</code>, run it, and check the lines "sum f = 1.0".</li><li>Edit Exercise 6 so that λ is 5 errors per hour; predict in words whether the probability of a quiet 20 minutes goes up or down, then run it (answer: e<sup>−5/3</sup> ≈ 0.1889).</li><li>With your Milestone 1 data, print x̄ and s² of one count variable and comment on the ratio s²/x̄.</li></ol><p><strong>Done when:</strong> your hand answers for Exercises 6 and 8(d) match Python to 4 decimals (0.3679 · 0.8009 · 0.4457 · 0.2019), and you can say why a ratio s²/x̄ near 1 is consistent with a Poisson model.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">probability mass function (PMF)</span><span class="v">f(x) = P(X = x), adds up to 1</span></div>
<div class="kv"><span class="k">cumulative distribution function (CDF)</span><span class="v">F(x) = P(X ≤ x), non-decreasing, from 0 to 1</span></div>
<div class="kv"><span class="k">expected value</span><span class="v">μ = Σ x·f(x), the long-run average</span></div>
<div class="kv"><span class="k">binomial</span><span class="v">number of successes in n independent trials, probability p</span></div>
<div class="kv"><span class="k">geometric / negative binomial</span><span class="v">number of trials until the first / r-th success</span></div>
<div class="kv"><span class="k">hypergeometric</span><span class="v">counting special items when sampling without replacement</span></div>
<div class="kv"><span class="k">Poisson</span><span class="v">counting random events per interval; μ = σ² = λ</span></div>
<div class="kv"><span class="k">without replacement</span><span class="v">a drawn item is not put back into the lot</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Before writing a formula, say what X counts — that is how you choose the right family.</li>
<li>A PMF adds up to 1; F(b) − F(a) is P(a &lt; X ≤ b), so watch &lt; versus ≤ for discrete variables.</li>
<li>E(aX + b) = aμ + b but V(aX + b) = a²V(X); E(h(X)) differs from h(E(X)).</li>
<li>Binomial: a fixed number of trials; geometric / negative binomial: trials until success; hypergeometric: no replacement; Poisson: counts per interval, and λ must be rescaled to the interval length.</li>
<li>Project milestone 2: put the empirical PMF next to the model, compare x̄ with s², and say plainly where the model is off.</li>
<li>Monte Carlo simulation lets you "see" a probability: the long-run frequency approaches the formula's answer.</li>
</ul>

<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-10-quiz"><span class="lc-ico">📝</span><span class="lc-body"><span class="lc-title">Lesson 3.10 — Chapter 3 quiz</span><span class="lc-sub">8 Progress-Test-style questions; take it after finishing these eight exercises.</span></span></a>
<a class="link-card" href="/exam?course=MAS291"><span class="lc-ico">🎯</span><span class="lc-body"><span class="lc-title">MAS291 exam room</span><span class="lc-sub">Real PT and FE papers to practise the exact question types of Chapter 3.</span></span></a>
<a class="link-card" href="/courses/math-for-ml/learn?lessonSlug=math-ml-8-5-phan-phoi"><span class="lc-ico">🧭</span><span class="lc-body"><span class="lc-title">Math for ML — lesson 8.5: distributions ML uses</span><span class="lc-sub">Go deeper: Bernoulli, binomial, Poisson… from a machine-learning viewpoint.</span></span></a>
<a class="link-card" href="https://docs.python.org/3/library/math.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Python — the math module</span><span class="lc-sub">math.comb, math.exp, math.factorial: three functions are enough for every Chapter 3 PMF.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 3 · Bài 3.9 · 🧪 Bài tập chương 3 + 🛠 Mốc dự án 2 · Montgomery mục 3.1–3.9 — FLM buổi 9–16</span>
<h2>Tám bài tập gom cả chương 3 lại — và mốc dự án thứ hai: gắn mô hình rời rạc vào dữ liệu đếm của bạn</h2>
<p class="lead">Sáu bài dạy trước đã cho bạn trọn bộ đồ nghề của chương 3: hàm khối xác suất (PMF) và hàm phân phối tích luỹ (CDF), kỳ vọng và phương sai, rồi năm họ phân phối — đều rời rạc, nhị thức, hình học / nhị thức âm, siêu bội, Poisson. Bài này bắt bạn dùng chúng cùng lúc như đề thật: tám bài tập tăng dần độ khó (có bài đề tiếng Anh dài), bảng chấm điểm, lời giải từng bước kèm Python chạy thật — và Mốc dự án 2, nơi bạn gắn một mô hình rời rạc vào bộ dữ liệu <em>Computer Project</em> của mình.</p>

<div class="callout ok"><strong>Phần này ứng với:</strong> Montgomery &amp; Runger mục <strong>3.1–3.9</strong> (biến ngẫu nhiên rời rạc, PMF, CDF, kỳ vọng và phương sai, phân phối đều rời rạc, nhị thức, hình học và nhị thức âm, siêu bội, Poisson) — <strong>FLM buổi 9–16</strong>, CLO3. Đây là bài luyện cho <strong>Assignment 1</strong> (Chương 1–3; phần làm ở nhà không quá 50% điểm, phần trên lớp ít nhất 50%) và cho <strong>Progress Test 1</strong> (15 câu / 30 phút, kết thúc Chương 3). Số mục của web lệch một chút so với số mục Montgomery: bài web 3.3 = Montgomery 3.2–3.3, 3.4 = 3.4, 3.5 = 3.5–3.6, 3.6 = 3.7, 3.7 = 3.8, 3.8 = 3.9. Ký hiệu theo Montgomery: <strong>f(x)</strong>, <strong>F(x)</strong>, <strong>μ = E(X)</strong>, <strong>σ² = V(X)</strong>.</div>

<h3>0. Cách làm một bài phân phối rời rạc — năm bước, không bỏ bước nào</h3>
<p>Ở chương 3, mất điểm thường không phải vì quên công thức mà vì chọn nhầm họ phân phối hoặc nhầm tham số. Hãy tập một thói quen cố định: nó chậm hơn một phút ở bài đầu, nhanh hơn năm phút ở bài thứ mười.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Gạch từ khoá, đặt tên X</span><span class="lz-d">Viết bằng lời: "X = số … trong …". Biết X đếm cái gì thì mới biết X thuộc họ nào.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chọn họ phân phối</span><span class="lz-d">Cố định số lần thử? Chờ thành công đầu? Lấy không hoàn lại? Đếm theo thời gian? (cây chọn ở dưới)</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Viết tham số và miền giá trị</span><span class="lz-d">n, p / p / N, K, n / λ — kèm đơn vị của khoảng. Ghi x chạy từ đâu đến đâu.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đổi câu hỏi thành P(X = x) hoặc F(x)</span><span class="lz-d">"at least" → 1 − F(k − 1); "at most" → F(k); "between" → F(b) − F(a − 1).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Thay số, kiểm, rồi chạy Python</span><span class="lz-d">Xác suất trong [0, 1]? Tổng PMF = 1? Kỳ vọng hợp lý? Số khớp Python mới yên tâm.</span></div>
</div>

<h3>Từ khoá tiếng Anh trong đề — gặp là biết dạng bài</h3>
<p>Đề thi MAS291 viết bằng tiếng Anh. Bảng dưới là những cụm hay gặp ở chương 3; học thuộc hai cột đầu thì bạn đã nhận ra một nửa dạng bài.</p>
<table><thead><tr><th>Từ khoá trong đề</th><th>Nghĩa tiếng Việt</th><th>Báo hiệu điều gì</th></tr></thead><tbody>
<tr><td>probability mass function (PMF)</td><td>hàm khối xác suất</td><td>Bảng/công thức f(x) = P(X = x); kiểm f(x) ≥ 0 và Σ f(x) = 1</td></tr>
<tr><td>cumulative distribution function (CDF)</td><td>hàm phân phối tích luỹ</td><td>F(x) = P(X ≤ x), bậc thang; từ F lấy hiệu hai giá trị liên tiếp để về f</td></tr>
<tr><td>expected value · mean · standard deviation</td><td>kỳ vọng · trung bình · độ lệch chuẩn</td><td>μ = Σ x·f(x); σ = √V(X); đổi tuyến tính E(aX + b), V(aX + b)</td></tr>
<tr><td>n independent trials, each with probability p</td><td>n phép thử độc lập, mỗi phép thử xác suất p</td><td>Nhị thức: X = số lần thành công trong n lần</td></tr>
<tr><td>number of trials until the first success</td><td>số lần thử cho tới thành công đầu tiên</td><td>Hình học: f(x) = (1 − p)<sup>x−1</sup>p, x = 1, 2, …</td></tr>
<tr><td>until the r-th success</td><td>cho tới thành công thứ r</td><td>Nhị thức âm</td></tr>
<tr><td>without replacement · lot · batch · sample of size n</td><td>không hoàn lại · lô · mẻ · mẫu cỡ n</td><td>Siêu bội: N, K, n; đếm bằng C(K, x)C(N − K, n − x) / C(N, n)</td></tr>
<tr><td>on average … per hour · mean of … per page</td><td>trung bình … mỗi giờ · mỗi trang</td><td>Poisson; hỏi khoảng khác đơn vị thì NHÂN λ lên cho đúng độ dài</td></tr>
<tr><td>at least · at most · exactly · between … and …</td><td>ít nhất · nhiều nhất · đúng bằng · từ … đến …</td><td>≥ · ≤ · = · hai đầu kể cả; đổi sang F(x) rồi trừ</td></tr>
<tr><td>use the Poisson distribution to approximate</td><td>dùng Poisson để xấp xỉ</td><td>Nhị thức n lớn, p nhỏ: λ = np</td></tr>
<tr><td>defective · flaky · nonconforming</td><td>lỗi · chập chờn · không đạt</td><td>Biến cố "thành công" của đề (đừng nhầm với nghĩa tốt/xấu)</td></tr>
</tbody></table>

<h3>Cây chọn phân phối cho cả chương 3 — và bảng công thức</h3>
<p>Mọi bài chương 3 đều bắt đầu từ việc trả lời lần lượt các câu hỏi dưới đây. Hãy tự hỏi theo đúng thứ tự.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Có bảng giá trị với xác suất cho sẵn / hàm f(x) tự đặt?</div><div class="lz-nsub">Dùng PMF/CDF/kỳ vọng thẳng từ định nghĩa (bài 3.3, 3.4)</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Các giá trị đồng khả năng a, a + 1, …, b?</div><div class="lz-nsub">Đều rời rạc: μ = (a + b) / 2 (bài 3.5)</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Số lần thử cố định n, đếm số thành công, các lần độc lập?</div><div class="lz-nsub">Nhị thức Bin(n, p) (bài 3.5)</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Thử đến khi thành công — X là số lần thử?</div><div class="lz-nsub">Đầu tiên: hình học. Thứ r: nhị thức âm (bài 3.6)</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Lấy n phần tử KHÔNG hoàn lại từ lô N có K phần tử "đặc biệt"?</div><div class="lz-nsub">Siêu bội (bài 3.7)</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Đếm sự kiện ngẫu nhiên theo thời gian / diện tích với tốc độ trung bình đã biết?</div><div class="lz-nsub">Poisson, đổi λ theo độ dài khoảng (bài 3.8)</div></div></div>
</div>
<div class="formula"><span class="lbl">Bảng công thức chương 3 (Montgomery 3.2–3.9)</span>PMF: f(x) = P(X = x) ≥ 0, Σ f(x) = 1 &nbsp;&nbsp; CDF: F(x) = P(X ≤ x)<br>μ = E(X) = Σ x·f(x) &nbsp;&nbsp; V(X) = Σ x²·f(x) − μ² &nbsp;&nbsp; E(aX + b) = aμ + b &nbsp;&nbsp; V(aX + b) = a²V(X)<br>Đều rời rạc a..b: μ = (a + b) / 2, σ² = ((b − a + 1)² − 1) / 12<br>Nhị thức: f(x) = C(n, x)p<sup>x</sup>(1 − p)<sup>n−x</sup>, μ = np, σ² = np(1 − p)<br>Hình học: f(x) = (1 − p)<sup>x−1</sup>p, μ = 1 / p, σ² = (1 − p) / p²<br>Nhị thức âm: f(x) = C(x − 1, r − 1)(1 − p)<sup>x−r</sup>p<sup>r</sup>, μ = r / p, σ² = r(1 − p) / p²<br>Siêu bội: f(x) = C(K, x)C(N − K, n − x) / C(N, n), μ = np, σ² = np(1 − p)(N − n) / (N − 1), với p = K / N<br>Poisson: f(x) = e<sup>−λ</sup>λ<sup>x</sup> / x!, μ = σ² = λ</div>
<ul>
<li><strong>C(n, x)</strong> đọc "tổ hợp chập x của n" = n! / (x!(n − x)!): số cách chọn x phần tử trong n phần tử, không quan tâm thứ tự.</li>
<li><strong>Σ</strong> đọc là xích-ma, nghĩa là "cộng hết lại" trên mọi giá trị x mà X có thể nhận.</li>
<li><strong>p</strong> là xác suất "thành công" của MỘT lần thử; <strong>λ</strong> (lam-đa) là số sự kiện trung bình trong khoảng đang hỏi; <strong>N, K, n</strong> là cỡ lô, số phần tử đặc biệt trong lô, cỡ mẫu.</li>
</ul>
<p>Điều kiện áp dụng: nhị thức cần các lần thử <em>độc lập</em> và p <em>không đổi</em>; hình học / nhị thức âm cũng vậy; siêu bội dùng khi lấy không hoàn lại từ lô hữu hạn; Poisson cần sự kiện xảy ra độc lập với tốc độ trung bình không đổi. Đề thi theo định nghĩa Montgomery: <strong>X trong hình học / nhị thức âm là số LẦN THỬ</strong> (không phải số lần thất bại); sách khác định nghĩa khác thì công thức khác.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thuộc công thức nhưng chọn sai họ.</strong> "Có 12 endpoint, mỗi cái lỗi với xác suất 0.1" là nhị thức; "gọi endpoint cho tới khi gặp lỗi đầu tiên" là hình học; "chọn 3 trong 12 endpoint để kiểm" mà biết trước có 5 cái lỗi là siêu bội; "trung bình 3 lỗi mỗi giờ" là Poisson. Cùng một chữ "lỗi", bốn họ khác nhau — nhìn vào <em>X đếm cái gì</em>, đừng nhìn vào chủ đề.</p></div>

<h3>1. Bản đồ: bài tập nào luyện mục nào</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bài 1 — PMF, CDF, tìm hằng số c</div><div class="lz-nsub">Mục 3.2–3.3 · bài 3.3: kiểm PMF, F(x), P(a &lt; X ≤ b), từ F về f</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bài 2 — kỳ vọng, phương sai, đổi tuyến tính</div><div class="lz-nsub">Mục 3.4 · bài 3.4: μ, V(X), E(aX + b), E(h(X))</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bài 3 — nhị thức và đều rời rạc</div><div class="lz-nsub">Mục 3.5–3.6 · bài 3.5: ít nhất, nhiều nhất, từ a đến b</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Bài 4 — hình học và nhị thức âm</div><div class="lz-nsub">Mục 3.7 · bài 3.6: chờ thành công, không nhớ</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Bài 5 — siêu bội</div><div class="lz-nsub">Mục 3.8 · bài 3.7: không hoàn lại, miền giá trị, so với nhị thức</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Bài 6 — Poisson</div><div class="lz-nsub">Mục 3.9 · bài 3.8: đổi đơn vị λ, xấp xỉ nhị thức</div></div></div>
  <div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Bài 7 — chọn đúng phân phối (tổng hợp)</div><div class="lz-nsub">Mục 3.5–3.9 · bài 3.5–3.8: bốn tình huống, bốn họ</div></div></div>
  <div class="lz-node"><span class="lz-badge">8</span><div class="lz-nbody"><div class="lz-ntitle">Bài 8 — đề tiếng Anh dài (tổng hợp)</div><div class="lz-nsub">Mục 3.4–3.9 · Poisson → nhị thức → kỳ vọng chi phí → hình học → siêu bội</div></div></div>
  <div class="lz-node"><span class="lz-badge">🛠</span><div class="lz-nbody"><div class="lz-ntitle">Mốc dự án 2</div><div class="lz-nsub">Gắn Poisson / nhị thức / hình học vào dữ liệu Computer Project của bạn</div></div></div>
</div>

<h3>2. Mã khởi đầu: năm hàm PMF dùng cho mọi bài</h3>
<p>Đoạn mã dưới viết năm hàm PMF đúng như công thức trong bảng, rồi tự kiểm: tổng PMF bằng 1, trung bình và phương sai tính bằng cách cộng trực tiếp phải khớp công thức. Hình học và nhị thức âm có vô hạn giá trị nên mã cộng đến một mốc đủ lớn (phần đuôi nhỏ không đáng kể). Lưu thành <code>khoi_dau.py</code> rồi chạy <code>python3 khoi_dau.py</code> (Mac) hoặc <code>py khoi_dau.py</code> (Windows).</p>
<pre><code class="language-python">from math import comb, exp, factorial

def binom_pmf(x, n, p):
    return comb(n, x) * p**x * (1 - p)**(n - x)

def geom_pmf(x, p):
    return (1 - p)**(x - 1) * p

def nbin_pmf(x, r, p):
    return comb(x - 1, r - 1) * (1 - p)**(x - r) * p**r

def hyper_pmf(x, N, K, n):
    return comb(K, x) * comb(N - K, n - x) / comb(N, n)

def poisson_pmf(x, lam):
    return exp(-lam) * lam**x / factorial(x)

def mean_var(pmf, values):
    mu = sum(x * pmf(x) for x in values)
    var = sum(x * x * pmf(x) for x in values) - mu**2
    return mu, var

def show(name, pmf, values, mu_formula, var_formula):
    total = sum(pmf(x) for x in values)
    mu, var = mean_var(pmf, values)
    print(name)
    print("   sum f =", round(total, 4), "| mean =", round(mu, 4), "(formula:", round(mu_formula, 4), ") | var =", round(var, 4), "(formula:", round(var_formula, 4), ")")

show("Binomial n=12, p=0.1", lambda x: binom_pmf(x, 12, 0.1), range(0, 13), 12 * 0.1, 12 * 0.1 * 0.9)
show("Geometric p=0.8", lambda x: geom_pmf(x, 0.8), range(1, 200), 1 / 0.8, 0.2 / 0.64)
show("Negative binomial r=3, p=0.8", lambda x: nbin_pmf(x, 3, 0.8), range(3, 300), 3 / 0.8, 3 * 0.2 / 0.64)
show("Hypergeometric N=30, K=6, n=5", lambda x: hyper_pmf(x, 30, 6, 5), range(0, 6), 5 * 6 / 30, 5 * 0.2 * 0.8 * (25 / 29))
show("Poisson lambda=3", lambda x: poisson_pmf(x, 3), range(0, 100), 3, 3)</code></pre>
<div class="out">Binomial n=12, p=0.1
   sum f = 1.0 | mean = 1.2 (formula: 1.2 ) | var = 1.08 (formula: 1.08 )
Geometric p=0.8
   sum f = 1.0 | mean = 1.25 (formula: 1.25 ) | var = 0.3125 (formula: 0.3125 )
Negative binomial r=3, p=0.8
   sum f = 1.0 | mean = 3.75 (formula: 3.75 ) | var = 0.9375 (formula: 0.9375 )
Hypergeometric N=30, K=6, n=5
   sum f = 1.0 | mean = 1.0 (formula: 1.0 ) | var = 0.6897 (formula: 0.6897 )
Poisson lambda=3
   sum f = 1.0 | mean = 3.0 (formula: 3 ) | var = 3.0 (formula: 3 )</div>
<p>Nếu một dòng tự kiểm lệch, hàm PMF của bạn sai — sửa trước khi làm bài. Từ đây mỗi lời giải chỉ in ra đúng số mà đề hỏi.</p>

<h3>3. Tám bài tập</h3>
<p>Làm tay trên giấy TRƯỚC, mỗi bước một dòng, viết rõ X đếm cái gì và họ phân phối nào; chỉ sau đó mới mở phần lời giải. Mọi con số trong đề là số đặt ra cho bài tập; số gắn với cuongthai.com (nếu có) là số giả định. Đáp số làm tròn 4 chữ số thập phân như đề thi.</p>

<h3>Bài 1 — PMF, CDF và tìm hằng số c (Montgomery 3.2–3.3 · xem bài 3.3)</h3>
<p>Gọi X là số bộ kiểm thử (<em>test suite</em>) thất bại trong một lần chạy pipeline CI, X ∈ {0, 1, 2, 3, 4}, với f(x) = c·(5 − x).</p>
<ul><li>(a) Tìm hằng số c để f là PMF hợp lệ.</li><li>(b) Lập bảng F(x) = P(X ≤ x).</li><li>(c) Tính P(X ≥ 2), P(1 &lt; X ≤ 3) và P(1 ≤ X ≤ 3).</li><li>(d) Biến Y là số lần thử lại của một request có CDF: F(0) = 0.10, F(1) = 0.35, F(2) = 0.70, F(3) = 1. Tìm PMF của Y, rồi P(Y &gt; 1) và P(Y = 2).</li></ul>
<p><strong>Gợi ý bậc 1:</strong> điều kiện Σ f(x) = 1 cho một phương trình một ẩn c. <strong>Bậc 2:</strong> "P(1 &lt; X ≤ 3)" không kể x = 1 nhưng kể x = 3 — đó chính là F(3) − F(1). <strong>Bậc 3:</strong> f(y) = F(y) − F(y − 1); với y đầu tiên thì F(y − 1) = 0.</p>

<h3>Bài 2 — Kỳ vọng, phương sai và đổi tuyến tính (Montgomery 3.4 · xem bài 3.4)</h3>
<p>Số lần thử lại X của một lệnh gọi API có PMF: f(0) = 0.50, f(1) = 0.30, f(2) = 0.15, f(3) = 0.05.</p>
<ul><li>(a) Tính μ = E(X), E(X²), V(X) và σ.</li><li>(b) Độ trễ tổng L = 20X + 50 (ms). Tính E(L), V(L), σ<sub>L</sub>.</li><li>(c) Tính E(1/(X + 1)) và so với 1/(μ + 1). Hai số có bằng nhau không?</li><li>(d) Tính P(X &gt; μ). Giá trị μ có phải giá trị X có thể nhận không?</li></ul>
<p><strong>Gợi ý bậc 1:</strong> μ = cộng các x·f(x); V(X) = E(X²) − μ². <strong>Bậc 2:</strong> V(aX + b) = a²V(X) — hằng số b không đổi độ phân tán. <strong>Bậc 3 (câu c):</strong> E(h(X)) = Σ h(x)·f(x), KHÔNG phải h(E(X)).</p>

<h3>Bài 3 — Nhị thức và đều rời rạc (Montgomery 3.5–3.6 · xem bài 3.5)</h3>
<p>Một công cụ kiểm tra sức khoẻ gọi 12 endpoint (mỗi endpoint một lần). Mỗi endpoint độc lập với nhau và trả lỗi 5xx với xác suất 0.1. Gọi X là số endpoint trả lỗi.</p>
<ul><li>(a) Nêu họ phân phối của X và ba điều kiện của nó.</li><li>(b) Tính P(X = 0).</li><li>(c) Tính P(X ≥ 2) ("<em>at least two</em>").</li><li>(d) Tính P(1 ≤ X ≤ 3) ("<em>between 1 and 3 inclusive</em>").</li><li>(e) Tính μ, σ² và giá trị có khả năng nhất.</li><li>(f) Một bộ cân bằng tải chọn ngẫu nhiên một trong 8 máy chủ đánh số 1 đến 8 (đều rời rạc). Tính μ, σ² và P(máy số lớn hơn 5).</li></ul>
<p><strong>Gợi ý bậc 1:</strong> hai kết cục (lỗi / không), 12 lần cố định, độc lập, p không đổi → nhị thức. <strong>Bậc 2:</strong> "at least 2" = 1 − P(0) − P(1), tính 2 số thay vì 11 số. <strong>Bậc 3:</strong> "between 1 and 3 inclusive" kể cả hai đầu: cộng f(1) + f(2) + f(3).</p>

<h3>Bài 4 — Hình học và nhị thức âm (Montgomery 3.7 · xem bài 3.6)</h3>
<p>Mỗi lần gọi cổng thanh toán thành công với xác suất 0.8, các lần độc lập. Gọi X là số lần gọi cho tới khi có lần thành công đầu tiên.</p>
<ul><li>(a) Nêu họ và miền giá trị của X.</li><li>(b) Tính P(X = 3), P(X ≤ 3), P(X &gt; 4).</li><li>(c) Tính μ và σ².</li><li>(d) Biết đã thất bại 2 lần đầu, tính P(X &gt; 6 | X &gt; 2). So với P(X &gt; 4).</li><li>(e) Gọi W là số lần gọi cho tới khi có thành công THỨ BA. Tính P(W = 5), P(W ≤ 5), μ và σ² của W.</li></ul>
<p><strong>Gợi ý bậc 1:</strong> "number of trials until the first success" → hình học, x = 1, 2, 3, …. <strong>Bậc 2:</strong> P(X &gt; x) = (1 − p)<sup>x</sup> — "x lần đầu đều thất bại". <strong>Bậc 3:</strong> câu (e): thành công thứ 3 ở lần 5 nghĩa là trong 4 lần đầu có đúng 2 thành công (chọn vị trí bằng C(4, 2)) và lần 5 thành công.</p>

<h3>Bài 5 — Siêu bội (Montgomery 3.8 · xem bài 3.7)</h3>
<p>Giảng viên có 30 bài nộp, trong đó 6 bài có dấu hiệu sao chép. Thầy chọn ngẫu nhiên 5 bài để đọc kỹ, <em>without replacement</em>. Gọi X là số bài đáng ngờ trong 5 bài được chọn.</p>
<ul><li>(a) Nêu họ và ba tham số N, K, n.</li><li>(b) Tính P(X = 0), P(X ≥ 1), P(X = 2).</li><li>(c) Tính μ và σ².</li><li>(d) Nếu rút CÓ hoàn lại thì P(X = 0) và phương sai là bao nhiêu? Hệ số hiệu chỉnh (N − n)/(N − 1) bằng bao nhiêu?</li><li>(e) Một lô khác có N = 14, K = 9; chọn n = 8. Xác định miền giá trị của X, tính μ và P(X = 3).</li></ul>
<p><strong>Gợi ý bậc 1:</strong> lô hữu hạn, lấy không hoàn lại, biết số phần tử "đặc biệt" → siêu bội. <strong>Bậc 2:</strong> P(X = 0) = C(24, 5) / C(30, 5): chọn 5 bài toàn bài sạch. <strong>Bậc 3 (câu e):</strong> x nhỏ nhất = max{0, n + K − N}; trong 8 bài chọn từ 14 mà chỉ có 5 bài "không đặc biệt" thì ít nhất 3 bài phải là bài đặc biệt.</p>

<h3>Bài 6 — Poisson và đổi đơn vị (Montgomery 3.9 · xem bài 3.8)</h3>
<p>Một API gateway ghi trung bình 3 lỗi 5xx mỗi giờ (số giả định), xuất hiện ngẫu nhiên và độc lập.</p>
<ul><li>(a) Tính xác suất không có lỗi nào trong 20 phút.</li><li>(b) Tính xác suất có ít nhất 2 lỗi trong 1 giờ.</li><li>(c) Tính xác suất có nhiều nhất 5 lỗi trong 2 giờ.</li><li>(d) Trong 500 request độc lập, mỗi request lỗi với xác suất 0.004. So P(đúng 3 request lỗi) tính bằng nhị thức với giá trị xấp xỉ Poisson λ = np.</li></ul>
<p><strong>Gợi ý bậc 1:</strong> đổi λ theo độ dài khoảng: 20 phút = 1/3 giờ. <strong>Bậc 2:</strong> "at most 5" = f(0) + f(1) + … + f(5) với λ của khoảng 2 giờ. <strong>Bậc 3 (câu d):</strong> n = 500 lớn, p = 0.004 nhỏ → λ = 500 × 0.004 = 2.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng nguyên λ của đề cho khoảng khác.</strong> "3 lỗi mỗi giờ" mà hỏi 20 phút thì phải dùng λ = 3 × (20/60) = 1, không phải 3. Đây là lỗi số một của Poisson trong đề thi; luôn viết "λ cho khoảng đang hỏi = …" thành một dòng riêng.</p></div>

<h3>Bài 7 — Chọn đúng phân phối: bốn tình huống, bốn họ (Montgomery 3.5–3.9 · xem bài 3.5–3.8) — bài tổng hợp</h3>
<p>Với mỗi tình huống của cuongthai.com (mọi số là số giả định): nêu X đếm gì, họ phân phối, tham số, rồi tính xác suất hỏi.</p>
<ul><li>(a) Trong 20 khách vào trang, mỗi người độc lập đăng ký tài khoản với xác suất 0.15. Tính P(có ít nhất 4 người đăng ký).</li><li>(b) Khách vào lần lượt; mỗi người đăng ký với xác suất 0.15. Tính P(phải cần hơn 6 khách mới có người đăng ký đầu tiên).</li><li>(c) Log ghi trung bình 2.5 lỗi mỗi phút. Tính P(không có lỗi nào trong 30 giây).</li><li>(d) Bộ test có 25 test case, trong đó 6 case chập chờn (<em>flaky</em>). Chọn ngẫu nhiên 4 case không hoàn lại. Tính P(đúng 1 case chập chờn).</li></ul>
<p><strong>Gợi ý bậc 1:</strong> với mỗi câu hỏi "X đếm gì?" trước khi nghĩ đến công thức. <strong>Bậc 2:</strong> (b) hình học vì "cho tới người đầu tiên"; (c) đổi đơn vị trước. <strong>Bậc 3:</strong> (d) có số phần tử đặc biệt cho sẵn trong lô hữu hạn → siêu bội.</p>

<h3>Bài 8 — Đề tiếng Anh dài, tổng hợp (Montgomery 3.4–3.9 · xem bài 3.4–3.8)</h3>
<p>Đọc kỹ, gạch từ khoá, rồi làm. (Từ mới: <em>soldering defect</em> = lỗi hàn; <em>printed circuit board</em> = bảng mạch in; <em>classified as</em> = được xếp vào loại; <em>batch</em> = mẻ; <em>tray</em> = khay.)</p>
<blockquote><p>A manufacturer of printed circuit boards finds that the number of soldering defects on a board follows a Poisson distribution with a mean of 0.8 defects per board. A board is classified as defective if it has at least one soldering defect. Boards are inspected independently, in batches of 10.</p><p>(a) Find the probability that a randomly selected board is defective. (b) Let Y be the number of defective boards in a batch. Find P(Y ≥ 8) and P(Y ≤ 3). (c) The cost of handling a batch is C = 30Y + 100 (thousand dong). Find E(C) and the standard deviation of C. (d) Boards are inspected one at a time. Find the probability that the first defective board is the third board inspected or later. (e) A tray holds 12 boards, 5 of which are defective. Three boards are drawn without replacement. Find the probability that exactly two are defective.</p></blockquote>
<p><strong>Gợi ý bậc 1:</strong> (a) Poisson cho một bảng mạch; "ít nhất một lỗi" = 1 − P(không lỗi). <strong>Bậc 2:</strong> p của câu (a) là xác suất "thành công" cho cả (b) nhị thức, (c) đổi tuyến tính và (d) hình học. <strong>Bậc 3:</strong> (d) "third or later" = P(X ≥ 3) = P(X &gt; 2) = (1 − p)²; (e) siêu bội với N = 12, K = 5, n = 3.</p>

<h3>4. Chấm điểm: phần làm ở nhà + phần trình bày trên lớp (tổng 10 điểm)</h3>
<p>Theo syllabus, mỗi Assignment có phần làm ở nhà (không quá 50% điểm) và phần trên lớp (ít nhất 50%: thuyết trình, bài viết hoặc giải bài trước giảng viên). Rubric dưới đây dùng để tự chấm trước khi nộp, rồi dùng lại cho buổi trình bày.</p>
<table><thead><tr><th>Phần</th><th>Tiêu chí</th><th>Điểm</th></tr></thead><tbody>
<tr><td>Ở nhà (5.0)</td><td>Đáp số đúng của 8 bài (mỗi bài 0.375)</td><td>3.0</td></tr>
<tr><td>Ở nhà</td><td>Ghi X đếm gì, họ phân phối và tham số trước khi thay số (mỗi bài)</td><td>1.0</td></tr>
<tr><td>Ở nhà</td><td>Tự kiểm bằng Python: đáp số khớp, có dòng in nhãn rõ ràng</td><td>0.5</td></tr>
<tr><td>Ở nhà</td><td>Gạch từ khoá tiếng Anh ở Bài 8 và nêu dạng của từng câu</td><td>0.5</td></tr>
<tr><td>Trên lớp (5.0)</td><td>Giải thích trước lớp một bài do giảng viên chọn: vì sao chọn họ phân phối đó</td><td>2.0</td></tr>
<tr><td>Trên lớp</td><td>Trả lời câu "nếu… thì sao" (đổi p, n hoặc đơn vị khoảng, kết quả đổi thế nào)</td><td>1.5</td></tr>
<tr><td>Trên lớp</td><td>Chỉ ra một bẫy trong bài mình làm và cách tránh</td><td>1.0</td></tr>
<tr><td>Trên lớp</td><td>Trình bày mạch lạc, đúng thời gian, có kiểm độ lớn của đáp số</td><td>0.5</td></tr>
</tbody></table>

<h3>🛠 Mốc dự án 2 — gắn mô hình rời rạc vào dữ liệu đếm của bạn</h3>
<p class="note-ct">Mốc này áp vào đề tài <em>Computer Project</em> bạn đã đăng ký ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d0-3-bat-dau-tai-day">bài 0.3</a> và đã làm Mốc 1 ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-9-lab">bài 2.9</a> (sổ tay trọn gói ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d11-2-computer-project-a-z">bài A.2</a>). Đề tài mẫu bên dưới cố ý KHÔNG nằm trong sáu đề tài gợi ý: nó chỉ cho thấy các động tác, không phải đáp án của bạn; dữ liệu của nó là dữ liệu <strong>mô phỏng</strong> (random.seed cố định) chỉ để minh hoạ.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chọn biến đếm</span><span class="lz-d">Số sự kiện mỗi khoảng (≥ 60 khoảng) hoặc số "thành công" mỗi nhóm n lần thử.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">PMF thực nghiệm + x̄, s²</span><span class="lz-d">Tần suất từng giá trị; trung bình mẫu; phương sai mẫu chia n − 1.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chọn mô hình, kiểm giả định</span><span class="lz-d">Poisson hay nhị thức? Viết ra giả định nào đáng ngờ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Bảng quan sát vs kỳ vọng</span><span class="lz-d">n·f(x) của mô hình cạnh số đếm thật.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Ba xác suất nghiệp vụ</span><span class="lz-d">at least / at most / between, có một lần đổi đơn vị khoảng.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Viết kết luận + hạn chế</span><span class="lz-d">docs/moc-2.md: mô hình khớp ở đâu, lệch ở đâu, vì sao.</span></div>
</div>
<h3>✅ Yêu cầu bắt buộc</h3>
<ol>
<li>Chọn một biến đếm X từ dữ liệu (kế thừa Mốc 1), ≥ 60 quan sát; ghi rõ X đếm gì và đơn vị khoảng.</li>
<li>Lập PMF thực nghiệm; tính x̄ và s² (phương sai mẫu, chia n − 1); kiểm tổng tần suất bằng 1.0000.</li>
<li>Chọn MỘT họ mô hình (Poisson cho đếm theo khoảng; nhị thức cho số thành công trong nhóm n lần thử) với tham số ước lượng từ dữ liệu (λ = x̄ hoặc p = tỉ lệ thành công); viết ra các giả định của họ đó và nói giả định nào có thể sai với dữ liệu của bạn.</li>
<li>Lập bảng: giá trị x · số đếm quan sát · f(x) mô hình · số đếm kỳ vọng n·f(x) (gộp các giá trị lớn vào một dòng "x trở lên"); nêu độ chênh lớn nhất giữa tần suất thực nghiệm và f(x).</li>
<li>Dùng mô hình tính ba xác suất nghiệp vụ (một "ít nhất", một "nhiều nhất", một "từ a đến b"), đặt cạnh tần suất đếm trực tiếp từ dữ liệu; có ít nhất một lần đổi độ dài khoảng (nhân λ).</li>
<li><code>docs/moc-2.md</code> (1 trang): mô hình đã chọn và vì sao, bảng quan sát–kỳ vọng, ba xác suất, và <em>một chỗ mô hình lệch</em> cùng giải thích (vd có đợt bùng phát làm phương sai lớn hơn trung bình).</li>
</ol>
<h3>⭐ Mở rộng (tuỳ chọn)</h3>
<ul><li>Dùng phân phối hình học cho "số lần quan sát cho tới sự kiện hiếm đầu tiên", hoặc siêu bội cho việc lấy mẫu kiểm tra không hoàn lại từ chính bộ dữ liệu; so sánh với mô phỏng.</li></ul>
<h3>🧭 Mốc này nghĩa là gì với từng đề tài gợi ý</h3>
<table><thead><tr><th>Đề tài</th><th>Biến đếm / mô hình gợi ý</th><th>Xác suất nghiệp vụ gợi ý</th></tr></thead><tbody>
<tr><td>Thời gian phản hồi API</td><td>Số lỗi 5xx mỗi phút (Poisson); số request chậm trong mỗi 20 request (nhị thức)</td><td>P(ít nhất 5 lỗi trong một phút); P(không quá 2 request chậm)</td></tr>
<tr><td>Điểm thi một lớp</td><td>Số sinh viên rớt trong mỗi nhóm 10 người (nhị thức, p = tỉ lệ rớt của lớp)</td><td>P(ít nhất 3 rớt); P(từ 1 đến 2 rớt)</td></tr>
<tr><td>Giá phòng trọ / giá vé</td><td>Chọn 6 phòng không hoàn lại từ danh sách, đếm phòng dưới ngưỡng giá (siêu bội)</td><td>P(đúng 2 phòng rẻ); P(không có phòng rẻ)</td></tr>
<tr><td>Lượt xem video</td><td>Số video vượt ngưỡng "nổi bật" mỗi tuần (Poisson); số video đăng cho tới video nổi bật đầu tiên (hình học)</td><td>P(ít nhất 3 video nổi bật trong một tuần); P(phải đăng quá 5 video mới có video nổi bật)</td></tr>
<tr><td>Điện ký túc xá</td><td>Số tháng vượt định mức trong 12 tháng (nhị thức)</td><td>P(không quá 3 tháng vượt); P(ít nhất 6 tháng vượt)</td></tr>
<tr><td>Thời gian chờ xe buýt</td><td>Số xe đến trạm mỗi 10 phút (Poisson)</td><td>P(không xe nào trong 10 phút); đổi sang khoảng 30 phút</td></tr>
<tr><td>Đề tài tự chọn</td><td>Một biến đếm có khoảng/nhóm rõ ràng; nếu không hợp, ghi vào README phần nào luyện kỹ năng tương đương</td><td>Ba xác suất đúng các dạng "at least / at most / between"</td></tr>
</tbody></table>
<h3>▶️ Ví dụ chạy được — đề tài mẫu "Tin nhắn hỗ trợ khách của một shop online" (dữ liệu mô phỏng)</h3>
<p>X = số tin nhắn hỗ trợ trong mỗi khung 10 phút; 96 khung (16 giờ). Chương trình mô phỏng dữ liệu bằng cách rút từ Poisson(2.4) (đây là điều bạn KHÔNG biết với dữ liệu thật), rồi làm đúng các bước ở trên. Ở cuối, bộ dữ liệu thứ hai có các đợt bùng phát để cho thấy mô hình lệch trông như thế nào. Output dán nguyên từ lần chạy thật.</p>
<pre><code class="language-python">import random
from math import exp, factorial
from statistics import mean, variance

random.seed(2916)

def poisson_draw(lam):
    u = random.random()
    k = 0
    term = exp(-lam)
    cum = term
    while u &gt; cum:
        k += 1
        term *= lam / k
        cum += term
    return k

def pois(x, lam):
    return exp(-lam) * lam**x / factorial(x)

# SIMULATED data: support messages per 10-minute window, 96 windows (16 hours)
data = [poisson_draw(2.4) for _ in range(96)]
n = len(data)
xbar = mean(data)
s2 = variance(data)
print("n =", n, " x-bar =", round(xbar, 4), " s^2 =", round(s2, 4), " s^2 / x-bar =", round(s2 / xbar, 4))

# observed vs expected counts under Poisson(lambda = x-bar)
print("x    observed  f_emp    f_model  expected")
for x in range(0, 7):
    if x &lt; 6:
        c = data.count(x)
        fm = pois(x, xbar)
    else:
        c = sum(1 for v in data if v &gt;= 6)
        fm = 1 - sum(pois(k, xbar) for k in range(6))
    label = str(x) if x &lt; 6 else "6+"
    print(f"{label:&lt;4} {c:&gt;8}  {c / n:.4f}   {fm:.4f}   {n * fm:6.2f}")
print("max |f_emp - f_model| (x = 0..5) =", round(max(abs(data.count(x) / n - pois(x, xbar)) for x in range(6)), 4))

# business probabilities
emp5 = sum(1 for v in data if v &gt;= 5) / n
mod5 = 1 - sum(pois(k, xbar) for k in range(5))
print("P(X &gt;= 5) per 10 min: empirical =", round(emp5, 4), " model =", round(mod5, 4))
lam30 = 3 * xbar
print("30-minute window: lambda =", round(lam30, 4), " P(no message) =", round(exp(-lam30), 4))

# second dataset: with bursts (a mix of two load levels)
data2 = [poisson_draw(1.2) if random.random() &lt; 0.7 else poisson_draw(6.0) for _ in range(96)]
print("burst data: x-bar =", round(mean(data2), 4), " s^2 =", round(variance(data2), 4), " s^2 / x-bar =", round(variance(data2) / mean(data2), 4))</code></pre>
<div class="out">n = 96  x-bar = 2.4375  s^2 = 2.6276  s^2 / x-bar = 1.078
x    observed  f_emp    f_model  expected
0           8  0.0833   0.0874     8.39
1          19  0.1979   0.2130    20.45
2          30  0.3125   0.2596    24.92
3          19  0.1979   0.2109    20.25
4          10  0.1042   0.1285    12.34
5           5  0.0521   0.0627     6.01
6+          5  0.0521   0.0380     3.65
max |f_emp - f_model| (x = 0..5) = 0.0529
P(X &gt;= 5) per 10 min: empirical = 0.1042  model = 0.1006
30-minute window: lambda = 7.3125  P(no message) = 0.0007
burst data: x-bar = 2.6146  s^2 = 7.5657  s^2 / x-bar = 2.8936</div>
<p>Đọc kết quả: x̄ = 2.4375 và s² = 2.6276, tỉ số s²/x̄ = 1.078 — gần 1 đúng như tính chất μ = σ² = λ của Poisson. Cột f_emp và f_model sát nhau (chênh lớn nhất 0.0529; đây là mẫu 96 nên dao động vài số đếm là bình thường). Với λ ước lượng 2.4375: P(X ≥ 5) thực nghiệm 0.1042, mô hình 0.1006. Đổi sang khoảng 30 phút thì λ = 3 × 2.4375 = 7.3125 và P(không có tin nào) = e<sup>−7.3125</sup> ≈ 0.0007. Ở bộ thứ hai, tỉ số s²/x̄ ≈ 2.89, rất xa 1: dữ liệu bùng phát, giả định "tốc độ không đổi" của Poisson bị vi phạm — đây là loại nhận xét bạn phải viết vào <code>docs/moc-2.md</code>. Tỉ số này là mẹo thực hành của bài, không phải kiểm định chính thức (kiểm định chính thức học ở Chương 8).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy cột số "na ná nhau" là kết luận mô hình đúng.</strong> Với 96 quan sát, bảng quan sát–kỳ vọng luôn có độ chênh nhất định do ngẫu nhiên; ngược lại, một mô hình sai (tốc độ đổi theo giờ cao điểm) vẫn có thể cho trung bình đúng. Hãy nhìn thêm s² so với x̄ và hỏi giả định của họ phân phối có hợp lý với cách dữ liệu sinh ra không. Viết "phù hợp với" chứ đừng viết "chứng minh là".</p></div>
<h3>📤 Nộp</h3>
<ul><li>Liên kết kho mã (repository) + commit hoặc tag của Mốc 2; trong đó có dữ liệu, tệp Python và <code>docs/moc-2.md</code></li><li>Ảnh chụp output của chương trình (bảng quan sát–kỳ vọng và ba xác suất)</li></ul>
<div class="callout ok"><p><strong>🎯 Đạt khi</strong></p><ul><li>PMF thực nghiệm có tổng bằng 1.0000; x̄ và s² được tính (s² chia n − 1) và so sánh</li><li>Bảng quan sát–kỳ vọng có tổng kỳ vọng bằng số quan sát n</li><li>Ba xác suất nghiệp vụ có cả giá trị mô hình lẫn giá trị đếm trực tiếp; ít nhất một lần đổi đơn vị khoảng được viết thành dòng riêng</li><li><code>docs/moc-2.md</code> có đúng một chỗ mô hình lệch kèm giải thích; README ghi nguồn dữ liệu</li></ul></div>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Mỗi lời giải gồm: dạng bài → công thức → thay số từng dòng → kết quả <strong>in đậm</strong> → khối Python kiểm với output thật. Đáp số làm tròn 4 chữ số thập phân như đề thi.</p>

<h3>Lời giải Bài 1</h3>
<p><strong>Dạng:</strong> kiểm PMF, CDF, "P(a &lt; X ≤ b)". <strong>Công thức:</strong> Σ f(x) = 1; F(x) = P(X ≤ x); P(a &lt; X ≤ b) = F(b) − F(a).</p>
<p>(a) Σ (5 − x) với x = 0, …, 4 là 5 + 4 + 3 + 2 + 1 = 15. Vậy 15c = 1, <strong>c = 1/15</strong>. Kiểm: các f(x) = 5/15, 4/15, 3/15, 2/15, 1/15 đều ≥ 0 và cộng bằng 1.</p>
<p>(b) Cộng dồn: F(0) = 5/15 = <strong>1/3 ≈ 0.3333</strong>; F(1) = 9/15 = <strong>0.6</strong>; F(2) = 12/15 = <strong>0.8</strong>; F(3) = 14/15 ≈ <strong>0.9333</strong>; F(4) = <strong>1</strong>.</p>
<p>(c) P(X ≥ 2) = 1 − F(1) = 1 − 0.6 = <strong>0.4</strong>. P(1 &lt; X ≤ 3) = F(3) − F(1) = 14/15 − 9/15 = 5/15 ≈ <strong>0.3333</strong> (chỉ x = 2, 3). P(1 ≤ X ≤ 3) = F(3) − F(0) = 14/15 − 5/15 = 9/15 = <strong>0.6</strong> (x = 1, 2, 3 — kể cả 1).</p>
<p>(d) f(0) = 0.10; f(1) = 0.35 − 0.10 = <strong>0.25</strong>; f(2) = 0.70 − 0.35 = <strong>0.35</strong>; f(3) = 1 − 0.70 = <strong>0.30</strong>. P(Y &gt; 1) = 1 − F(1) = <strong>0.65</strong>; P(Y = 2) = F(2) − F(1) = <strong>0.35</strong>.</p>
<p><strong>Kết luận:</strong> c = 1/15; xác suất có từ 2 bộ kiểm thử thất bại trở lên là 0.4. Chú ý P(1 &lt; X ≤ 3) = 0.3333 khác P(1 ≤ X ≤ 3) = 0.6 — với biến rời rạc, dấu &lt; hay ≤ ở đầu trái đổi đáp số.</p>
<pre><code class="language-python">from fractions import Fraction

# (a) f(x) = c * (5 - x), x = 0, 1, 2, 3, 4
tong = sum(5 - x for x in range(5))
c = Fraction(1, tong)
print("(a) sum of (5 - x) =", tong, " =&gt; c =", c)
f = {x: c * (5 - x) for x in range(5)}
print("    check: sum f =", sum(f.values()))

# (b) CDF: running total
F = {}
chay = Fraction(0)
for x in range(5):
    chay += f[x]
    F[x] = chay
for x in range(5):
    print("(b) x =", x, " f =", str(f[x]), "=", round(float(f[x]), 4), " F =", str(F[x]), "=", round(float(F[x]), 4))

# (c) probabilities
print("(c) P(X &gt;= 2)     =", round(float(1 - F[1]), 4), " = 1 - F(1)")
print("    P(1 &lt; X &lt;= 3) =", round(float(F[3] - F[1]), 4), " = F(3) - F(1)")
print("    P(1 &lt;= X &lt;= 3)=", round(float(F[3] - F[0]), 4), " = F(3) - F(0)")

# (d) from CDF back to PMF
cdf = {0: 0.10, 1: 0.35, 2: 0.70, 3: 1.00}
truoc = 0.0
for y in range(4):
    print("(d) y =", y, " F =", cdf[y], " f(y) = F(y) - F(y-1) =", round(cdf[y] - truoc, 4))
    truoc = cdf[y]
print("    P(Y &gt; 1) = 1 - F(1) =", round(1 - cdf[1], 4))
print("    P(Y = 2) = F(2) - F(1) =", round(cdf[2] - cdf[1], 4))</code></pre>
<div class="out">(a) sum of (5 - x) = 15  =&gt; c = 1/15
    check: sum f = 1
(b) x = 0  f = 1/3 = 0.3333  F = 1/3 = 0.3333
(b) x = 1  f = 4/15 = 0.2667  F = 3/5 = 0.6
(b) x = 2  f = 1/5 = 0.2  F = 4/5 = 0.8
(b) x = 3  f = 2/15 = 0.1333  F = 14/15 = 0.9333
(b) x = 4  f = 1/15 = 0.0667  F = 1 = 1.0
(c) P(X &gt;= 2)     = 0.4  = 1 - F(1)
    P(1 &lt; X &lt;= 3) = 0.3333  = F(3) - F(1)
    P(1 &lt;= X &lt;= 3)= 0.6  = F(3) - F(0)
(d) y = 0  F = 0.1  f(y) = F(y) - F(y-1) = 0.1
(d) y = 1  F = 0.35  f(y) = F(y) - F(y-1) = 0.25
(d) y = 2  F = 0.7  f(y) = F(y) - F(y-1) = 0.35
(d) y = 3  F = 1.0  f(y) = F(y) - F(y-1) = 0.3
    P(Y &gt; 1) = 1 - F(1) = 0.65
    P(Y = 2) = F(2) - F(1) = 0.35</div>

<h3>Lời giải Bài 2</h3>
<p><strong>Dạng:</strong> kỳ vọng, phương sai, đổi tuyến tính. <strong>Công thức:</strong> μ = Σ x·f(x); V(X) = E(X²) − μ²; E(aX + b) = aμ + b; V(aX + b) = a²V(X).</p>
<p>(a) μ = 0(0.50) + 1(0.30) + 2(0.15) + 3(0.05) = 0.30 + 0.30 + 0.15 = <strong>0.75</strong>. E(X²) = 0 + 1(0.30) + 4(0.15) + 9(0.05) = 0.30 + 0.60 + 0.45 = <strong>1.35</strong>. V(X) = 1.35 − 0.75² = 1.35 − 0.5625 = <strong>0.7875</strong>. σ = √0.7875 ≈ <strong>0.8874</strong>.</p>
<p>(b) E(L) = 20(0.75) + 50 = <strong>65</strong> ms. V(L) = 20² × 0.7875 = 400 × 0.7875 = <strong>315</strong>. σ<sub>L</sub> = 20 × 0.8874 ≈ <strong>17.7482</strong> ms. Cộng 50 chỉ dịch cả phân phối, không đổi độ phân tán.</p>
<p>(c) E(1/(X + 1)) = 0.50/1 + 0.30/2 + 0.15/3 + 0.05/4 = 0.50 + 0.15 + 0.05 + 0.0125 = <strong>0.7125</strong>; còn 1/(μ + 1) = 1/1.75 ≈ 0.5714. Hai số KHÁC nhau: E(h(X)) ≠ h(E(X)) khi h không tuyến tính.</p>
<p>(d) Các giá trị lớn hơn 0.75 là x = 1, 2, 3: P = 0.30 + 0.15 + 0.05 = <strong>0.5</strong>. μ = 0.75 không phải giá trị X có thể nhận — kỳ vọng là "điểm cân bằng" của PMF, không cần là một giá trị có thật.</p>
<p><strong>Kết luận:</strong> trung bình 0.75 lần thử lại, độ trễ trung bình 65 ms với độ lệch chuẩn khoảng 17.7 ms.</p>
<pre><code class="language-python">xs = [0, 1, 2, 3]
fs = [0.50, 0.30, 0.15, 0.05]
print("sum f =", round(sum(fs), 4))

# (a) mean, E(X^2), variance, standard deviation
mu = sum(x * f for x, f in zip(xs, fs))
ex2 = sum(x * x * f for x, f in zip(xs, fs))
var = ex2 - mu**2
sigma = var**0.5
print("(a) mu = E(X) =", round(mu, 4))
print("    E(X^2) =", round(ex2, 4))
print("    V(X) = E(X^2) - mu^2 =", round(var, 4))
print("    sigma =", round(sigma, 4))
var_dn = sum((x - mu)**2 * f for x, f in zip(xs, fs))
print("    check by definition: V(X) =", round(var_dn, 4))

# (b) L = 20X + 50
print("(b) E(L) = 20*mu + 50 =", round(20 * mu + 50, 4))
print("    V(L) = 20^2 * V(X) =", round(400 * var, 4))
print("    sigma_L = 20 * sigma =", round(20 * sigma, 4))

# (c) E(1/(X+1))
print("(c) E(1/(X+1)) =", round(sum(f / (x + 1) for x, f in zip(xs, fs)), 4), " vs 1/(mu+1) =", round(1 / (mu + 1), 4))

# (d) P(X &gt; mu)
print("(d) P(X &gt; mu) =", round(sum(f for x, f in zip(xs, fs) if x &gt; mu), 4), " (mu =", mu, "not a value X can take)")</code></pre>
<div class="out">sum f = 1.0
(a) mu = E(X) = 0.75
    E(X^2) = 1.35
    V(X) = E(X^2) - mu^2 = 0.7875
    sigma = 0.8874
    check by definition: V(X) = 0.7875
(b) E(L) = 20*mu + 50 = 65.0
    V(L) = 20^2 * V(X) = 315.0
    sigma_L = 20 * sigma = 17.7482
(c) E(1/(X+1)) = 0.7125  vs 1/(mu+1) = 0.5714
(d) P(X &gt; mu) = 0.5  (mu = 0.75 not a value X can take)</div>

<h3>Lời giải Bài 3</h3>
<p><strong>Dạng:</strong> nhị thức (khoá: "12 endpoint", "độc lập", "với xác suất 0.1"), "at least", "between … inclusive"; và đều rời rạc. <strong>Công thức:</strong> f(x) = C(12, x)(0.1)<sup>x</sup>(0.9)<sup>12−x</sup>; μ = np; σ² = np(1 − p).</p>
<p>(a) <strong>X ~ Bin(12, 0.1)</strong>: 12 lần thử cố định; mỗi lần hai kết cục (lỗi / không); các lần độc lập và p = 0.1 không đổi.</p>
<p>(b) P(X = 0) = 0.9<sup>12</sup> ≈ <strong>0.2824</strong>.</p>
<p>(c) P(X = 1) = 12 × 0.1 × 0.9<sup>11</sup> ≈ 0.3766. P(X ≥ 2) = 1 − 0.2824 − 0.3766 ≈ <strong>0.3410</strong>.</p>
<p>(d) P(2) = 66 × 0.1² × 0.9<sup>10</sup> ≈ 0.2301; P(3) = 220 × 0.1³ × 0.9<sup>9</sup> ≈ 0.0852. P(1 ≤ X ≤ 3) = 0.3766 + 0.2301 + 0.0852 ≈ <strong>0.6919</strong>.</p>
<p>(e) μ = 12 × 0.1 = <strong>1.2</strong>; σ² = 12 × 0.1 × 0.9 = <strong>1.08</strong>; σ ≈ 1.0392. Giá trị có khả năng nhất là <strong>x = 1</strong> (f = 0.3766, lớn hơn f(0) = 0.2824 và f(2) = 0.2301).</p>
<p>(f) Đều rời rạc trên 1, …, 8: n = 8 giá trị, μ = (1 + 8)/2 = <strong>4.5</strong>; σ² = (8² − 1)/12 = 63/12 = <strong>5.25</strong>; P(X &gt; 5) = P(6, 7, 8) = <strong>3/8 = 0.375</strong>.</p>
<p><strong>Kết luận:</strong> với 12 endpoint, khả năng có từ 2 lỗi trở lên khoảng 34.1%; số lỗi trung bình 1.2.</p>
<pre><code class="language-python">from math import comb

n, p = 12, 0.1

def f(x):
    return comb(n, x) * p**x * (1 - p)**(n - x)

print("(b) P(X = 0) = 0.9^12 =", round(f(0), 4))
print("(c) P(X &gt;= 2) = 1 - P(0) - P(1) =", round(1 - f(0) - f(1), 4), "  [P(1) =", round(f(1), 4), "]")
print("(d) P(1 &lt;= X &lt;= 3) =", round(f(1) + f(2) + f(3), 4))
print("(e) mu = np =", round(n * p, 4), " variance = np(1-p) =", round(n * p * (1 - p), 4), " sigma =", round((n * p * (1 - p))**0.5, 4))
dem = max(range(n + 1), key=f)
print("    most likely value (mode): x =", dem, " f =", round(f(dem), 4))

# (f) discrete uniform on 1..8
a, b = 1, 8
m = b - a + 1
print("(f) discrete uniform 1..8: mu =", (a + b) / 2, " variance =", round((m**2 - 1) / 12, 4))
print("    P(server &gt; 5) =", sum(1 for k in range(a, b + 1) if k &gt; 5), "/", m, "=", round(3 / 8, 4))</code></pre>
<div class="out">(b) P(X = 0) = 0.9^12 = 0.2824
(c) P(X &gt;= 2) = 1 - P(0) - P(1) = 0.341   [P(1) = 0.3766 ]
(d) P(1 &lt;= X &lt;= 3) = 0.6919
(e) mu = np = 1.2  variance = np(1-p) = 1.08  sigma = 1.0392
    most likely value (mode): x = 1  f = 0.3766
(f) discrete uniform 1..8: mu = 4.5  variance = 5.25
    P(server &gt; 5) = 3 / 8 = 0.375</div>

<h3>Lời giải Bài 4</h3>
<p><strong>Dạng:</strong> hình học ("number of … until the first success") và nhị thức âm ("until the third success"). <strong>Công thức (Montgomery, X = số lần THỬ):</strong> f(x) = (1 − p)<sup>x−1</sup>p; P(X &gt; x) = (1 − p)<sup>x</sup>; μ = 1/p; σ² = (1 − p)/p²; nhị thức âm f(x) = C(x − 1, r − 1)(1 − p)<sup>x−r</sup>p<sup>r</sup>, μ = r/p, σ² = r(1 − p)/p².</p>
<p>(a) Hình học với p = 0.8, x = 1, 2, 3, …</p>
<p>(b) P(X = 3) = 0.2² × 0.8 = 0.04 × 0.8 = <strong>0.032</strong>. P(X ≤ 3) = 1 − 0.2³ = 1 − 0.008 = <strong>0.992</strong>. P(X &gt; 4) = 0.2<sup>4</sup> = <strong>0.0016</strong>.</p>
<p>(c) μ = 1/0.8 = <strong>1.25</strong>; σ² = 0.2/0.64 = <strong>0.3125</strong>.</p>
<p>(d) P(X &gt; 6 | X &gt; 2) = P(X &gt; 6) / P(X &gt; 2) = 0.2<sup>6</sup>/0.2² = 0.2<sup>4</sup> = <strong>0.0016</strong> = P(X &gt; 4). Tính chất không nhớ: biết 2 lần đầu đã hỏng thì như làm lại từ đầu.</p>
<p>(e) r = 3: P(W = 5) = C(4, 2) × 0.2² × 0.8³ = 6 × 0.04 × 0.512 = 0.12288 ≈ <strong>0.1229</strong>. P(W ≤ 5) = P(3) + P(4) + P(5) = 0.512 + 0.3072 + 0.12288 = 0.94208 ≈ <strong>0.9421</strong>. μ = 3/0.8 = <strong>3.75</strong>; σ² = 3 × 0.2/0.64 = <strong>0.9375</strong>.</p>
<p><strong>Kết luận:</strong> trung bình cần 1.25 lần gọi cho thành công đầu tiên; xác suất cần hơn 4 lần chỉ 0.16%.</p>
<pre><code class="language-python">from math import comb

p = 0.8
q = 1 - p
print("(b) P(X = 3) = q^2 * p =", round(q**2 * p, 4))
print("    P(X &lt;= 3) = 1 - q^3 =", round(1 - q**3, 4))
print("    P(X &gt; 4) = q^4 =", round(q**4, 4))
print("(c) mu = 1/p =", round(1 / p, 4), " variance = (1-p)/p^2 =", round(q / p**2, 4))
print("(d) P(X &gt; 6 | X &gt; 2) =", round(q**6 / q**2, 4), " = P(X &gt; 4) =", round(q**4, 4))

r = 3
print("(e) NB r=3: P(X = 5) = C(4,2) * q^2 * p^3 =", round(comb(4, 2) * q**2 * p**3, 4))
print("    mu = r/p =", round(r / p, 4), " variance = r(1-p)/p^2 =", round(r * q / p**2, 4))
tong = sum(comb(x - 1, r - 1) * q**(x - r) * p**r for x in range(r, 6))
print("    P(X &lt;= 5) =", round(tong, 4))</code></pre>
<div class="out">(b) P(X = 3) = q^2 * p = 0.032
    P(X &lt;= 3) = 1 - q^3 = 0.992
    P(X &gt; 4) = q^4 = 0.0016
(c) mu = 1/p = 1.25  variance = (1-p)/p^2 = 0.3125
(d) P(X &gt; 6 | X &gt; 2) = 0.0016  = P(X &gt; 4) = 0.0016
(e) NB r=3: P(X = 5) = C(4,2) * q^2 * p^3 = 0.1229
    mu = r/p = 3.75  variance = r(1-p)/p^2 = 0.9375
    P(X &lt;= 5) = 0.9421</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — hình học "đếm thất bại" của sách khác.</strong> Một số tài liệu định nghĩa X = số lần THẤT BẠI trước thành công đầu, f(x) = (1 − p)<sup>x</sup>p, x = 0, 1, …, và μ = (1 − p)/p. Đề thi MAS291 theo Montgomery: X = số lần thử, x bắt đầu từ 1, μ = 1/p. Đọc kỹ chữ "number of trials" trong đề.</p></div>

<h3>Lời giải Bài 5</h3>
<p><strong>Dạng:</strong> siêu bội (khoá: "without replacement", "30 bài, 6 đáng ngờ", chọn 5). <strong>Công thức:</strong> f(x) = C(K, x)C(N − K, n − x) / C(N, n); μ = np; σ² = np(1 − p)(N − n)/(N − 1), p = K/N.</p>
<p>(a) <strong>Siêu bội, N = 30, K = 6, n = 5.</strong></p>
<p>(b) P(X = 0) = C(24, 5) / C(30, 5) = 42504 / 142506 ≈ <strong>0.2983</strong>. P(X ≥ 1) = 1 − 0.2983 = <strong>0.7017</strong>. P(X = 2) = C(6, 2)C(24, 3) / C(30, 5) = 15 × 2024 / 142506 = 30360 / 142506 ≈ <strong>0.2130</strong>.</p>
<p>(c) p = 6/30 = 0.2; μ = 5 × 0.2 = <strong>1</strong>; σ² = 5 × 0.2 × 0.8 × (25/29) = 0.8 × 0.8621 ≈ <strong>0.6897</strong>.</p>
<p>(d) Có hoàn lại thành nhị thức n = 5, p = 0.2: P(X = 0) = 0.8<sup>5</sup> ≈ 0.3277; phương sai = 5 × 0.2 × 0.8 = 0.8. Hệ số hiệu chỉnh (30 − 5)/(30 − 1) = 25/29 ≈ <strong>0.8621</strong>: không hoàn lại làm phương sai nhỏ đi vì mỗi lần rút đều "dùng hết" một phần bất định của lô.</p>
<p>(e) N = 14, K = 9, n = 8: x nhỏ nhất = max{0, 8 + 9 − 14} = <strong>3</strong>; x lớn nhất = min{9, 8} = <strong>8</strong>. μ = 8 × 9/14 = 72/14 ≈ <strong>5.1429</strong>. P(X = 3) = C(9, 3)C(5, 5) / C(14, 8) = 84 × 1 / 3003 ≈ <strong>0.0280</strong>.</p>
<p><strong>Kết luận:</strong> thầy gần như có 70% khả năng bắt gặp ít nhất một bài đáng ngờ khi đọc 5 bài; trung bình đúng 1 bài.</p>
<pre><code class="language-python">from math import comb

N, K, n = 30, 6, 5

def f(x):
    return comb(K, x) * comb(N - K, n - x) / comb(N, n)

print("(b) P(X = 0) = C(24,5)/C(30,5) =", comb(24, 5), "/", comb(30, 5), "=", round(f(0), 4))
print("    P(X &gt;= 1) = 1 - P(0) =", round(1 - f(0), 4))
print("    P(X = 2) =", round(f(2), 4))
p = K / N
print("(c) mu = n*K/N =", round(n * p, 4), " variance = n p (1-p) (N-n)/(N-1) =", round(n * p * (1 - p) * (N - n) / (N - 1), 4))
print("(d) with replacement (binomial n=5, p=0.2): P(X = 0) =", round((1 - p)**n, 4), " variance =", round(n * p * (1 - p), 4))
print("    correction factor (N-n)/(N-1) =", round((N - n) / (N - 1), 4))

N2, K2, n2 = 14, 9, 8
lo, hi = max(0, n2 + K2 - N2), min(K2, n2)
print("(e) N=14, K=9, n=8: x from", lo, "to", hi, " mu =", round(n2 * K2 / N2, 4))
print("    P(X = 3) =", round(comb(K2, 3) * comb(N2 - K2, n2 - 3) / comb(N2, n2), 4))</code></pre>
<div class="out">(b) P(X = 0) = C(24,5)/C(30,5) = 42504 / 142506 = 0.2983
    P(X &gt;= 1) = 1 - P(0) = 0.7017
    P(X = 2) = 0.213
(c) mu = n*K/N = 1.0  variance = n p (1-p) (N-n)/(N-1) = 0.6897
(d) with replacement (binomial n=5, p=0.2): P(X = 0) = 0.3277  variance = 0.8
    correction factor (N-n)/(N-1) = 0.8621
(e) N=14, K=9, n=8: x from 3 to 8  mu = 5.1429
    P(X = 3) = 0.028</div>
<p>Chú ý dòng "P(X = 2) = 0.213" là 0.2130 khi viết đủ 4 chữ số (Python bỏ số 0 cuối).</p>

<h3>Lời giải Bài 6</h3>
<p><strong>Dạng:</strong> Poisson với ĐỔI ĐƠN VỊ; xấp xỉ nhị thức. <strong>Công thức:</strong> f(x) = e<sup>−λ</sup>λ<sup>x</sup>/x!; λ<sub>mới</sub> = (trung bình mỗi đơn vị) × (độ dài khoảng mới).</p>
<p>(a) 20 phút = 1/3 giờ → λ = 3 × 1/3 = 1. P(X = 0) = e<sup>−1</sup> ≈ <strong>0.3679</strong>.</p>
<p>(b) λ = 3: P(X = 0) = e<sup>−3</sup> ≈ 0.0498; P(X = 1) = 3e<sup>−3</sup> ≈ 0.1494. P(X ≥ 2) = 1 − 0.0498 − 0.1494 ≈ <strong>0.8009</strong>.</p>
<p>(c) 2 giờ → λ = 6. P(X ≤ 5) = f(0) + … + f(5) ≈ <strong>0.4457</strong> (cộng sáu số, nên dùng Python hoặc Excel: POISSON.DIST(5, 6, TRUE)).</p>
<p>(d) Nhị thức n = 500, p = 0.004: P(X = 3) = C(500, 3)(0.004)³(0.996)<sup>497</sup> ≈ <strong>0.1808</strong>. Poisson λ = np = 2: e<sup>−2</sup>2³/3! ≈ <strong>0.1804</strong>. Hai số chỉ khác ở chữ số thập phân thứ ba.</p>
<p><strong>Kết luận:</strong> trong 20 phút, khoảng 37% khả năng yên ắng; trong 1 giờ gần như chắc chắn có ít nhất 2 lỗi.</p>
<pre><code class="language-python">from math import exp, factorial, comb

def pois(x, lam):
    return exp(-lam) * lam**x / factorial(x)

# (a) 3 errors/hour -&gt; 20 minutes = 1/3 hour
lam = 3 * (20 / 60)
print("(a) lambda for 20 min =", round(lam, 4), " P(X = 0) = e^-1 =", round(pois(0, lam), 4))
# (b) 1 hour
print("(b) lambda = 3: P(X &gt;= 2) = 1 - P(0) - P(1) =", round(1 - pois(0, 3) - pois(1, 3), 4))
# (c) 2 hours
lam2 = 3 * 2
print("(c) lambda for 2 hours =", lam2, " P(X &lt;= 5) =", round(sum(pois(k, lam2) for k in range(6)), 4))
# (d) binomial approximated by Poisson
n, p = 500, 0.004
exact = comb(n, 3) * p**3 * (1 - p)**(n - 3)
print("(d) Binomial(500, 0.004) P(X = 3) =", round(exact, 4), " | Poisson(lambda = np = 2) =", round(pois(3, n * p), 4))
print("    mean = variance = lambda: binomial variance =", round(n * p * (1 - p), 4), "~ 2")</code></pre>
<div class="out">(a) lambda for 20 min = 1.0  P(X = 0) = e^-1 = 0.3679
(b) lambda = 3: P(X &gt;= 2) = 1 - P(0) - P(1) = 0.8009
(c) lambda for 2 hours = 6  P(X &lt;= 5) = 0.4457
(d) Binomial(500, 0.004) P(X = 3) = 0.1808  | Poisson(lambda = np = 2) = 0.1804
    mean = variance = lambda: binomial variance = 1.992 ~ 2</div>

<h3>Lời giải Bài 7</h3>
<p><strong>Dạng:</strong> nhận diện họ phân phối. Lần lượt hỏi "X đếm gì?".</p>
<table><thead><tr><th>Câu</th><th>X đếm gì</th><th>Họ + tham số</th><th>Đáp số</th></tr></thead><tbody>
<tr><td>(a)</td><td>số người đăng ký trong 20 khách</td><td>Nhị thức n = 20, p = 0.15</td><td>P(X ≥ 4) = 1 − P(X ≤ 3) = <strong>0.3523</strong></td></tr>
<tr><td>(b)</td><td>số khách tới khi có người đăng ký đầu</td><td>Hình học p = 0.15</td><td>P(X &gt; 6) = 0.85<sup>6</sup> = <strong>0.3771</strong></td></tr>
<tr><td>(c)</td><td>số lỗi trong 30 giây</td><td>Poisson λ = 2.5 × 0.5 = 1.25</td><td>P(X = 0) = e<sup>−1.25</sup> = <strong>0.2865</strong></td></tr>
<tr><td>(d)</td><td>số case chập chờn trong 4 case chọn</td><td>Siêu bội N = 25, K = 6, n = 4</td><td>P(X = 1) = C(6, 1)C(19, 3) / C(25, 4) = 6 × 969 / 12650 = <strong>0.4596</strong></td></tr>
</tbody></table>
<p>Tính (a): P(X ≤ 3) = f(0) + f(1) + f(2) + f(3) ≈ 0.6477, nên P(X ≥ 4) ≈ 0.3523. (b): "cần hơn 6 khách" = 6 khách đầu đều không đăng ký. <strong>Kết luận:</strong> cùng một cửa hàng online, bốn câu hỏi dùng bốn họ khác nhau chỉ vì X đếm khác nhau.</p>
<pre><code class="language-python">from math import comb, exp

# (a) 20 visitors, each signs up with p = 0.15
n, p = 20, 0.15
p_le3 = sum(comb(n, x) * p**x * (1 - p)**(n - x) for x in range(4))
print("(a) Binomial(20, 0.15): P(X &gt;= 4) = 1 - P(X &lt;= 3) =", round(1 - p_le3, 4))

# (b) visitors until the first sign-up
print("(b) Geometric(p = 0.15): P(X &gt; 6) = 0.85^6 =", round(0.85**6, 4))

# (c) 2.5 errors per minute -&gt; 30 seconds
lam = 2.5 * 0.5
print("(c) Poisson(lambda = 2.5 * 0.5 =", lam, "): P(X = 0) =", round(exp(-lam), 4))

# (d) pick 4 of 25 test cases, 6 of them flaky
N, K, m = 25, 6, 4
print("(d) Hypergeometric(N=25, K=6, n=4): P(X = 1) =", round(comb(K, 1) * comb(N - K, m - 1) / comb(N, m), 4))</code></pre>
<div class="out">(a) Binomial(20, 0.15): P(X &gt;= 4) = 1 - P(X &lt;= 3) = 0.3523
(b) Geometric(p = 0.15): P(X &gt; 6) = 0.85^6 = 0.3771
(c) Poisson(lambda = 2.5 * 0.5 = 1.25 ): P(X = 0) = 0.2865
(d) Hypergeometric(N=25, K=6, n=4): P(X = 1) = 0.4596</div>

<h3>Lời giải Bài 8</h3>
<p><strong>Dạng:</strong> tổng hợp — Poisson → nhị thức → đổi tuyến tính → hình học → siêu bội. Từ khoá: "Poisson … mean of 0.8", "at least one", "independently, in batches of 10", "one at a time … first defective", "without replacement".</p>
<p>(a) Poisson λ = 0.8. P(lỗi ≥ 1) = 1 − P(0) = 1 − e<sup>−0.8</sup> = 1 − 0.4493 = <strong>0.5507</strong> =: p.</p>
<p>(b) Y ~ Bin(10, p) vì 10 bảng độc lập, mỗi bảng "lỗi" với xác suất p. P(Y ≥ 8) = f(8) + f(9) + f(10) ≈ <strong>0.1003</strong>; P(Y ≤ 3) ≈ <strong>0.1012</strong>. (Dùng p = 0.5507 làm tròn tay cho kết quả 0.1003 — không lệch.)</p>
<p>(c) E(Y) = 10p = 5.5067; V(Y) = 10p(1 − p) = 2.4743. E(C) = 30 × 5.5067 + 100 = <strong>265.2013</strong> nghìn đồng; σ<sub>C</sub> = 30 × √2.4743 = 30 × 1.5730 ≈ <strong>47.19</strong>. (Hằng số 100 chỉ dịch kỳ vọng, hệ số 30 nhân độ lệch chuẩn.)</p>
<p>(d) Hình học với p = 0.5507: "bảng lỗi đầu tiên là bảng thứ 3 trở đi" nghĩa là hai bảng đầu đều tốt: P(X ≥ 3) = P(X &gt; 2) = (1 − p)² = 0.4493² ≈ <strong>0.2019</strong>.</p>
<p>(e) Siêu bội N = 12, K = 5, n = 3: P(X = 2) = C(5, 2)C(7, 1) / C(12, 3) = 10 × 7 / 220 ≈ <strong>0.3182</strong>.</p>
<p><strong>Kết luận:</strong> chi phí xử lý một mẻ trung bình khoảng 265 nghìn đồng, độ lệch chuẩn khoảng 47 nghìn đồng.</p>
<pre><code class="language-python">from math import comb, exp

lam = 0.8
p = 1 - exp(-lam)
print("(a) P(board defective) = 1 - e^-0.8 =", round(p, 4))

n = 10
def fy(y, pp):
    return comb(n, y) * pp**y * (1 - pp)**(n - y)

print("(b) Y ~ Binomial(10, p): P(Y &gt;= 8) =", round(sum(fy(y, p) for y in range(8, 11)), 4), " P(Y &lt;= 3) =", round(sum(fy(y, p) for y in range(4)), 4))
print("    with p rounded to 0.5507 (by hand): P(Y &gt;= 8) =", round(sum(fy(y, 0.5507) for y in range(8, 11)), 4))
mu_y = n * p
var_y = n * p * (1 - p)
print("(c) E(Y) =", round(mu_y, 4), " V(Y) =", round(var_y, 4))
print("    E(C) = 30*E(Y) + 100 =", round(30 * mu_y + 100, 4))
print("    sigma_C = 30*sigma_Y =", round(30 * var_y**0.5, 4))
print("(d) P(first defective at board 3 or later) = (1-p)^2 =", round((1 - p)**2, 4))
print("(e) Hypergeometric(N=12, K=5, n=3): P(X = 2) =", round(comb(5, 2) * comb(7, 1) / comb(12, 3), 4))</code></pre>
<div class="out">(a) P(board defective) = 1 - e^-0.8 = 0.5507
(b) Y ~ Binomial(10, p): P(Y &gt;= 8) = 0.1003  P(Y &lt;= 3) = 0.1012
    with p rounded to 0.5507 (by hand): P(Y &gt;= 8) = 0.1003
(c) E(Y) = 5.5067  V(Y) = 2.4743
    E(C) = 30*E(Y) + 100 = 265.2013
    sigma_C = 30*sigma_Y = 47.19
(d) P(first defective at board 3 or later) = (1-p)^2 = 0.2019
(e) Hypergeometric(N=12, K=5, n=3): P(X = 2) = 0.3182</div>

<h3>🐍 Kiểm chéo bằng mô phỏng Monte Carlo</h3>
<p>Công thức cho xác suất chính xác; mô phỏng cho ta THẤY xác suất ấy là tần suất dài hạn. Chương trình dưới lặp mỗi thí nghiệm 50 000 lần với <code>random.seed(291)</code> cố định (nên lần nào chạy cũng ra đúng số này) và so với đáp số chính xác. Sai số mô phỏng cỡ vài phần nghìn là bình thường: với 50 000 lần và xác suất khoảng 0.1, độ lệch chuẩn của tần suất vào khoảng 0.0013 — vì vậy dòng Bài 8(b) lệch 0.0021 vẫn nằm trong giới hạn ngẫu nhiên.</p>
<pre><code class="language-python">import random
from math import exp

random.seed(291)
T = 50000

def poisson_draw(lam):
    u = random.random()
    k = 0
    term = exp(-lam)
    cum = term
    while u &gt; cum:
        k += 1
        term *= lam / k
        cum += term
    return k

# Ex 3(c): Binomial(12, 0.1), P(X &gt;= 2)
hit = sum(1 for _ in range(T) if sum(1 for _ in range(12) if random.random() &lt; 0.1) &gt;= 2)
print("Ex 3(c)  simulation P(X &gt;= 2) =", round(hit / T, 4), " | exact 0.3410")

# Ex 4(b): Geometric(0.8), P(X &lt;= 3)
def geom_draw(p):
    k = 1
    while random.random() &gt;= p:
        k += 1
    return k
hit = sum(1 for _ in range(T) if geom_draw(0.8) &lt;= 3)
print("Ex 4(b)  simulation P(X &lt;= 3) =", round(hit / T, 4), " | exact 0.9920")

# Ex 5(b): Hypergeometric(30, 6, 5), P(X = 0): draw 5 of 30 without replacement; the first 6 are the flagged ones
bai = list(range(30))
hit = sum(1 for _ in range(T) if all(b &gt;= 6 for b in random.sample(bai, 5)))
print("Ex 5(b)  simulation P(X = 0) =", round(hit / T, 4), " | exact 0.2983")

# Ex 6(b): Poisson(3), P(X &gt;= 2)
hit = sum(1 for _ in range(T) if poisson_draw(3) &gt;= 2)
print("Ex 6(b)  simulation P(X &gt;= 2) =", round(hit / T, 4), " | exact 0.8009")

# Ex 8(b): batch of 10 boards, each with Poisson(0.8) defects; Y = boards with at least 1 defect; P(Y &gt;= 8)
hit = sum(1 for _ in range(T) if sum(1 for _ in range(10) if poisson_draw(0.8) &gt;= 1) &gt;= 8)
print("Ex 8(b)  simulation P(Y &gt;= 8) =", round(hit / T, 4), " | exact 0.1003")</code></pre>
<div class="out">Ex 3(c)  simulation P(X &gt;= 2) = 0.3406  | exact 0.3410
Ex 4(b)  simulation P(X &lt;= 3) = 0.9918  | exact 0.9920
Ex 5(b)  simulation P(X = 0) = 0.2986  | exact 0.2983
Ex 6(b)  simulation P(X &gt;= 2) = 0.8012  | exact 0.8009
Ex 8(b)  simulation P(Y &gt;= 8) = 0.0982  | exact 0.1003</div>
<p>Bài 8(b) mô phỏng cả chuỗi hai tầng: mỗi bảng mạch rút số lỗi Poisson(0.8), đếm bảng có ít nhất một lỗi, rồi xem mẻ có từ 8 bảng lỗi trở lên hay không — cho thấy "Poisson rồi nhị thức" đúng là một thí nghiệm nối nhau.</p>

<h3>🚀 Thử thách thêm</h3>
<p>(1) <strong>Nhị thức hội tụ về Poisson.</strong> Giữ λ = np = 2 và tăng n: chương trình in xác suất nhị thức P(X = 2) cùng độ lệch lớn nhất so với Poisson(2) trên x = 0..15. (2) <strong>★ Ngoài giáo trình, không thi:</strong> tổng hai biến Poisson độc lập cũng là Poisson, với λ cộng lại — chương trình kiểm bằng phép tích chập (cộng mọi cách chia k = i + (k − i)).</p>
<pre><code class="language-python">from math import comb, exp, factorial

def pois(x, lam):
    return exp(-lam) * lam**x / factorial(x)

# (1) binomial -&gt; Poisson when n is large and p = lambda/n is small (lambda = 2)
lam = 2
print("n       P(X = 2) binomial   max |binomial - Poisson| over x = 0..15")
for n in [10, 50, 200, 1000, 10000]:
    p = lam / n
    dif = max(abs(comb(n, x) * p**x * (1 - p)**(n - x) - pois(x, lam)) for x in range(16))
    print(f"{n:&lt;7} {comb(n, 2) * p**2 * (1 - p)**(n - 2):.6f}            {dif:.6f}")
print("Poisson(2) P(X = 2) =", round(pois(2, lam), 6))

# (2) BEYOND THE TEXTBOOK: the sum of two independent Poissons is Poisson (lambdas add)
mx = 0
for k in range(0, 21):
    conv = sum(pois(i, 3) * pois(k - i, 2) for i in range(k + 1))
    mx = max(mx, abs(conv - pois(k, 5)))
print("Poisson(3) + Poisson(2): max difference from Poisson(5) over k = 0..20 =", f"{mx:.2e}")</code></pre>
<div class="out">n       P(X = 2) binomial   max |binomial - Poisson| over x = 0..15
10      0.301990            0.031319
50      0.276233            0.005562
200     0.272033            0.001362
1000    0.270942            0.000271
10000   0.270698            0.000027
Poisson(2) P(X = 2) = 0.270671
Poisson(3) + Poisson(2): max difference from Poisson(5) over k = 0..20 = 2.78e-17</div>
<p>Khi n tăng từ 10 đến 10 000, độ lệch co từ 0.0313 xuống 0.000027 — Poisson là "giới hạn" của nhị thức khi thử rất nhiều lần với xác suất rất nhỏ. Kết quả (2): chênh lệch cỡ 10<sup>−17</sup> chính là sai số làm tròn của máy, tức hai phân phối trùng nhau.</p>

<h3>Từ bài tập đến phòng thi</h3>
<ul>
<li><strong>Dạng hay gặp:</strong> tìm c hoặc kiểm PMF; từ CDF lấy P(a &lt; X ≤ b); kỳ vọng / phương sai từ bảng; nhị thức "at least / at most"; "first success" hình học; siêu bội cho lô hàng; Poisson có đổi đơn vị; bài kỳ vọng dạng lợi nhuận E(aX + b). Mỗi họ thường có một đến vài câu trong Progress Test 1 và Final Exam.</li>
<li><strong>Tự kiểm 20 giây:</strong> xác suất trong [0, 1]; "at least" thì đáp số thường lớn hơn P(đúng một giá trị); phương sai không âm; μ nhị thức = np nằm trong [0, n]; siêu bội có phương sai nhỏ hơn nhị thức cùng n, p.</li>
<li><strong>Bẫy hay gặp:</strong> quên đổi λ; nhầm &lt; với ≤ khi dùng F; dùng nhị thức cho lấy không hoàn lại từ lô nhỏ; hình học tính x từ 0; nhầm V(aX + b) = aV(X) (phải a²).</li>
<li><strong>Luyện thêm:</strong> làm Kiểm tra Chương 3 (8 câu) ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-10-quiz">bài 3.10</a>, rồi đề thật ở <a href="/exam?course=MAS291">Phòng thi MAS291</a>.</li>
</ul>
<h3>Ở công ty làm thế nào</h3>
<p>Số lỗi 5xx mỗi phút hay số ticket mỗi giờ là biến đếm — người ta ước lượng λ từ log rồi hỏi "ngưỡng cảnh báo nào ít báo động giả?" bằng P(X ≥ k) của Poisson; số lần retry cho tới khi thành công là hình học nên thiết kế chính sách retry dựa trên P(X &gt; k) = (1 − p)<sup>k</sup>. Công cụ thật: Excel (POISSON.DIST, BINOM.DIST), Python (<code>math.comb</code>, <code>math.exp</code>), SQL <code>GROUP BY</code> theo phút để lập PMF thực nghiệm. Nếu s² lớn hơn nhiều x̄ (bùng phát), người ta đổi mô hình hoặc tách giờ cao điểm — đúng bài học Mốc dự án 2.</p>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Trung bình 3 lỗi mỗi giờ, xác suất yên ắng 20 phút?"</strong> — Poisson, đổi λ = 1, đáp e<sup>−1</sup> ≈ 0.368.</li>
<li><strong>"Hai lần retry đầu đã hỏng, lần tiếp theo có dễ thành công hơn không?"</strong> — nếu các lần độc lập (hình học) thì không: tính chất không nhớ; còn nếu lỗi do hệ thống đang sập thì giả định độc lập sai.</li>
<li><strong>"Khi nào Poisson sai với log thực?"</strong> — khi tốc độ đổi theo giờ hoặc sự kiện kéo theo nhau (bùng phát): phương sai lớn hơn trung bình.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Trên giấy, giải Bài 6(a)–(c) và Bài 8(d) trước khi chạy Python.</li><li>Lưu mã khởi đầu thành <code>khoi_dau.py</code>, chạy, kiểm các dòng "sum f = 1.0".</li><li>Sửa Bài 6 để λ là 5 lỗi mỗi giờ; dự đoán bằng lời xác suất yên ắng 20 phút tăng hay giảm, rồi chạy kiểm (đáp: e<sup>−5/3</sup> ≈ 0.1889).</li><li>Với dữ liệu Mốc 1 của bạn, in x̄ và s² của một biến đếm và nhận xét tỉ số s²/x̄.</li></ol><p><strong>Đạt khi:</strong> đáp số tay của Bài 6 và 8(d) khớp Python tới 4 chữ số (0.3679 · 0.8009 · 0.4457 · 0.2019), và bạn nêu được vì sao tỉ số s²/x̄ gần 1 là dấu hiệu hợp với Poisson.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">probability mass function — PMF (hàm khối xác suất)</span><span class="v">f(x) = P(X = x), cộng lại bằng 1</span></div>
<div class="kv"><span class="k">cumulative distribution function — CDF (hàm phân phối tích luỹ)</span><span class="v">F(x) = P(X ≤ x), không giảm, từ 0 đến 1</span></div>
<div class="kv"><span class="k">expected value (kỳ vọng)</span><span class="v">μ = Σ x·f(x), trung bình dài hạn</span></div>
<div class="kv"><span class="k">binomial (nhị thức)</span><span class="v">số thành công trong n lần thử độc lập, xác suất p</span></div>
<div class="kv"><span class="k">geometric / negative binomial (hình học / nhị thức âm)</span><span class="v">số lần thử tới thành công đầu / thứ r</span></div>
<div class="kv"><span class="k">hypergeometric (siêu bội)</span><span class="v">đếm phần tử đặc biệt khi lấy mẫu không hoàn lại</span></div>
<div class="kv"><span class="k">Poisson (Poa-xông)</span><span class="v">đếm sự kiện ngẫu nhiên theo khoảng; μ = σ² = λ</span></div>
<div class="kv"><span class="k">without replacement (không hoàn lại)</span><span class="v">phần tử đã lấy không bỏ trở lại lô</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Trước khi viết công thức, hãy nói X đếm gì — đó là cách chọn họ phân phối đúng.</li>
<li>PMF cộng bằng 1; F(b) − F(a) là P(a &lt; X ≤ b), nên chú ý dấu &lt; và ≤ với biến rời rạc.</li>
<li>E(aX + b) = aμ + b còn V(aX + b) = a²V(X); E(h(X)) khác h(E(X)).</li>
<li>Nhị thức: số lần thử cố định; hình học / nhị thức âm: số lần thử tới thành công; siêu bội: không hoàn lại; Poisson: đếm theo khoảng và phải đổi λ theo độ dài khoảng.</li>
<li>Mốc dự án 2: đặt PMF thực nghiệm cạnh mô hình, so x̄ với s², và viết rõ chỗ mô hình lệch.</li>
<li>Mô phỏng Monte Carlo là cách "thấy" xác suất: tần suất dài hạn tiến về đáp số công thức.</li>
</ul>

<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-10-quiz"><span class="lc-ico">📝</span><span class="lc-body"><span class="lc-title">Bài 3.10 — Kiểm tra Chương 3</span><span class="lc-sub">8 câu kiểu Progress Test; làm sau khi giải xong tám bài tập này.</span></span></a>
<a class="link-card" href="/exam?course=MAS291"><span class="lc-ico">🎯</span><span class="lc-body"><span class="lc-title">Phòng thi MAS291</span><span class="lc-sub">Đề PT và FE thật để luyện đúng dạng câu của chương 3.</span></span></a>
<a class="link-card" href="/courses/math-for-ml/learn?lessonSlug=math-ml-8-5-phan-phoi"><span class="lc-ico">🧭</span><span class="lc-body"><span class="lc-title">Toán cho ML — bài 8.5: các phân phối ML dùng</span><span class="lc-sub">Muốn học sâu: Bernoulli, nhị thức, Poisson… dưới góc nhìn học máy.</span></span></a>
<a class="link-card" href="https://docs.python.org/3/library/math.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Python — mô-đun math</span><span class="lc-sub">math.comb, math.exp, math.factorial: ba hàm đủ cho mọi PMF chương 3.</span></span></a>
</div>
`,
    },
    {
      title: "3.10 — Chapter 3 quiz|||3.10 — Kiểm tra Chương 3",
      slug: "mas291-d3-10-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu trắc nghiệm ôn chương 3: PMF, kỳ vọng/phương sai, nhị thức, hình học và nhị thức âm, siêu bội, Poisson.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 3 · Lesson 3.10 · Quiz — Montgomery Chapter 3 (FLM sessions 9–16)</span>
<h2>Eight questions that show whether Chapter 3 really stuck</h2>
<p class="lead">The questions follow the lesson order (3.3 → 3.8) and look like Progress Test items: numeric problems, answers to 4 decimal places. Work each one on paper first, then pick an option. Progress Test 1 comes right after this chapter.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can check that a PMF sums to 1, find the constant c, and tell P(X &gt; a) from P(X ≥ a).</li>
<li>I can compute E(X), V(X) = E(X²) − μ², and V(aX + b) = a²V(X).</li>
<li>I can use the binomial formula C(n, x)p<sup>x</sup>(1 − p)<sup>n−x</sup> and turn "at least" into 1 − P(X ≤ a − 1).</li>
<li>I can tell geometric (first success) from negative binomial (r-th success), and I know X counts trials.</li>
<li>I can tell hypergeometric (without replacement) from binomial, and use C(K, x)C(N − K, n − x)/C(N, n).</li>
<li>I can rescale the Poisson mean λ to the interval in the question and use λ = np to approximate a binomial.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — the most-missed question: Poisson (question 7).</strong> The rate is "12 per hour" but the window is 20 minutes. If you plug λ = 12 straight into the formula you get a tiny number (0.0005) that looks plausible. Always rewrite λ for the window in the question first: λ = 12 · 20/60 = 4.</p></div>
<h3>The chapter in one line</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">3.3</span><span class="lz-t">PMF / CDF</span><span class="lz-d">Check Σf = 1, find c, P(a &lt; X ≤ b) = F(b) − F(a).</span></div>
<div class="lz-step"><span class="lz-k">3.4</span><span class="lz-t">Mean, variance</span><span class="lz-d">E(X) = Σ x·f(x); V(aX + b) = a²V(X).</span></div>
<div class="lz-step"><span class="lz-k">3.5</span><span class="lz-t">Binomial</span><span class="lz-d">Fixed n, independent trials, count successes.</span></div>
<div class="lz-step"><span class="lz-k">3.6</span><span class="lz-t">Geometric / negative binomial</span><span class="lz-d">Wait for the 1st / r-th success; the last trial is a success.</span></div>
<div class="lz-step"><span class="lz-k">3.7</span><span class="lz-t">Hypergeometric</span><span class="lz-d">Sampling without replacement from a finite lot.</span></div>
<div class="lz-step"><span class="lz-k">3.8</span><span class="lz-t">Poisson</span><span class="lz-d">Count events per interval; convert λ to the window.</span></div>
</div>
<h3>Keywords that tell you which model</h3>
<table><thead><tr><th>Keyword in the question</th><th>What it signals</th></tr></thead><tbody><tr><td>at least / at most / more than</td><td>P(X ≥ a) = 1 − P(X ≤ a − 1); read ≥ and &gt; carefully.</td></tr><tr><td>without replacement</td><td>hypergeometric, not binomial.</td></tr><tr><td>first … occurs on trial x / r-th success on trial x</td><td>geometric / negative binomial.</td></tr><tr><td>per hour … in 20 minutes</td><td>Poisson: rescale λ to the window first.</td></tr></tbody></table>
<p>Every answer in this quiz was verified with Python (see <code>01-quiz.py</code> in the lesson materials). Stuck on a question? Re-read the lesson named in the flow above.</p>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-9-lab"><span class="lc-ico">🧪</span><span class="lc-body"><span class="lc-title">Lesson 3.9 — Chapter 3 exercises</span><span class="lc-sub">Longer problems with full worked solutions, if the quiz showed a weak spot.</span></span></a>
<a class="link-card" href="/exam?course=MAS291"><span class="lc-ico">📝</span><span class="lc-body"><span class="lc-title">Practice exams for MAS291</span><span class="lc-sub">More real-style Progress Test and Final Exam questions.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 3 · Bài 3.10 · Kiểm tra — Montgomery Chương 3 (FLM buổi 9–16)</span>
<h2>Tám câu cho thấy Chương 3 đã thật sự đọng lại chưa</h2>
<p class="lead">Các câu theo thứ tự bài (3.3 → 3.8) và giống câu Progress Test: bài toán có số, đáp số 4 chữ số thập phân. Hãy làm từng câu ra giấy trước rồi mới chọn phương án. Progress Test 1 diễn ra ngay sau chương này.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi kiểm được PMF (hàm khối xác suất) có tổng bằng 1, tìm được hằng số c, và phân biệt P(X &gt; a) với P(X ≥ a).</li>
<li>Tôi tính được E(X) (kỳ vọng), V(X) = E(X²) − μ² (phương sai) và V(aX + b) = a²V(X).</li>
<li>Tôi dùng được công thức nhị thức C(n, x)p<sup>x</sup>(1 − p)<sup>n−x</sup> và đổi "at least" (ít nhất) thành 1 − P(X ≤ a − 1).</li>
<li>Tôi phân biệt được hình học (thành công đầu tiên) với nhị thức âm (thành công thứ r), và biết X đếm số lần THỬ.</li>
<li>Tôi phân biệt được siêu bội (without replacement — không hoàn lại) với nhị thức, và dùng C(K, x)C(N − K, n − x)/C(N, n).</li>
<li>Tôi đổi được trung bình Poisson λ theo khoảng của đề và dùng λ = np để xấp xỉ nhị thức.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — câu hay sai nhất: Poisson (câu 7).</strong> Tốc độ là "12 mỗi giờ" nhưng cửa sổ là 20 phút. Nếu thay thẳng λ = 12 vào công thức, bạn được một số rất nhỏ (0.0005) trông vẫn hợp lý. Luôn viết lại λ cho đúng cửa sổ của đề trước: λ = 12 · 20/60 = 4.</p></div>
<h3>Mạch chương 3 trong một dòng</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">3.3</span><span class="lz-t">PMF / CDF</span><span class="lz-d">Kiểm Σf = 1, tìm c, P(a &lt; X ≤ b) = F(b) − F(a).</span></div>
<div class="lz-step"><span class="lz-k">3.4</span><span class="lz-t">Kỳ vọng, phương sai</span><span class="lz-d">E(X) = Σ x·f(x); V(aX + b) = a²V(X).</span></div>
<div class="lz-step"><span class="lz-k">3.5</span><span class="lz-t">Nhị thức</span><span class="lz-d">n cố định, các lần thử độc lập, đếm số thành công.</span></div>
<div class="lz-step"><span class="lz-k">3.6</span><span class="lz-t">Hình học / nhị thức âm</span><span class="lz-d">Chờ thành công thứ 1 / thứ r; lần cuối là thành công.</span></div>
<div class="lz-step"><span class="lz-k">3.7</span><span class="lz-t">Siêu bội</span><span class="lz-d">Lấy mẫu không hoàn lại từ lô hữu hạn.</span></div>
<div class="lz-step"><span class="lz-k">3.8</span><span class="lz-t">Poisson</span><span class="lz-d">Đếm sự kiện theo khoảng; đổi λ theo cửa sổ.</span></div>
</div>
<h3>Từ khoá báo hiệu mô hình</h3>
<table><thead><tr><th>Từ khoá trong đề</th><th>Báo hiệu</th></tr></thead><tbody><tr><td>at least / at most / more than</td><td>P(X ≥ a) = 1 − P(X ≤ a − 1); đọc kỹ ≥ và &gt;.</td></tr><tr><td>without replacement</td><td>siêu bội, không phải nhị thức.</td></tr><tr><td>first … occurs on trial x / r-th success on trial x</td><td>hình học / nhị thức âm.</td></tr><tr><td>per hour … in 20 minutes</td><td>Poisson: đổi λ theo cửa sổ trước.</td></tr></tbody></table>
<p>Mọi đáp án của bài kiểm tra này đã được kiểm bằng Python (tệp <code>01-quiz.py</code> trong tài liệu bài). Kẹt ở câu nào thì đọc lại bài tương ứng trong mạch trên.</p>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-9-lab"><span class="lc-ico">🧪</span><span class="lc-body"><span class="lc-title">Bài 3.9 — Bài tập chương 3</span><span class="lc-sub">Bài dài hơn có lời giải từng bước, nếu quiz lộ ra chỗ yếu.</span></span></a>
<a class="link-card" href="/exam?course=MAS291"><span class="lc-ico">📝</span><span class="lc-body"><span class="lc-title">Phòng thi MAS291</span><span class="lc-sub">Thêm câu Progress Test và Final Exam kiểu đề thật.</span></span></a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A discrete random variable X takes values 0, 1, 2, 3 with f(x) = c(x + 2). What is P(X > 1)?|||Biến ngẫu nhiên rời rạc X nhận giá trị 0, 1, 2, 3 với f(x) = c(x + 2). Xác suất P(X > 1) là bao nhiêu?",
            "options": [
              "0.8571|||0.8571",
              "0.6429|||0.6429",
              "0.3571|||0.3571",
              "0.2857|||0.2857"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: The weights 2, 3, 4, 5 sum to 14, so c = 1/14. P(X > 1) = f(2) + f(3) = (4 + 5)/14 = 0.6429. 0.8571 is P(X ≥ 1) (the strict > was read as ≥); 0.3571 is the complement P(X ≤ 1).|||VI: Các trọng số 2, 3, 4, 5 cộng bằng 14 nên c = 1/14. P(X > 1) = f(2) + f(3) = (4 + 5)/14 = 0.6429. 0.8571 là P(X ≥ 1) (đọc > thành ≥); 0.3571 là phần bù P(X ≤ 1)."
          },
          {
            "question": "X takes values 0, 1, 2, 3 with probabilities 0.1, 0.4, 0.3, 0.2. What is V(3X − 2)?|||X nhận giá trị 0, 1, 2, 3 với xác suất 0.1, 0.4, 0.3, 0.2. V(3X − 2) bằng bao nhiêu?",
            "options": [
              "0.8400|||0.8400",
              "2.5200|||2.5200",
              "30.6000|||30.6000",
              "7.5600|||7.5600"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: E(X) = 1.6, E(X²) = 3.4, V(X) = 3.4 − 1.6² = 0.84. V(aX + b) = a²V(X) = 9 · 0.84 = 7.56 (the shift −2 does not matter). 2.52 uses a instead of a²; 0.84 forgets the scaling; 30.6 = 9·E(X²) forgets to subtract μ².|||VI: E(X) = 1.6, E(X²) = 3.4, V(X) = 3.4 − 1.6² = 0.84. V(aX + b) = a²V(X) = 9 · 0.84 = 7.56 (phép dời −2 không ảnh hưởng). 2.52 dùng a thay vì a²; 0.84 quên hệ số; 30.6 = 9·E(X²) quên trừ μ²."
          },
          {
            "question": "Each of 12 independent log lines is an error with probability 0.3. What is the probability that at least 3 lines are errors?|||Mỗi dòng trong 12 dòng log độc lập là lỗi với xác suất 0.3. Xác suất có ít nhất 3 dòng lỗi (at least 3) là bao nhiêu?",
            "options": [
              "0.7472|||0.7472",
              "0.5075|||0.5075",
              "0.4925|||0.4925",
              "0.2397|||0.2397"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: X ~ Binomial(12, 0.3). P(X ≥ 3) = 1 − P(X ≤ 2) = 0.7472. 0.5075 is P(X > 3) (off by one: it drops X = 3); 0.4925 is P(X ≤ 3); 0.2397 is only P(X = 3).|||VI: X ~ Nhị thức(12, 0.3). P(X ≥ 3) = 1 − P(X ≤ 2) = 0.7472. 0.5075 là P(X > 3) (lệch một giá trị, bỏ X = 3); 0.4925 là P(X ≤ 3); 0.2397 chỉ là P(X = 3)."
          },
          {
            "question": "A request fails with probability 0.08, independently. What is the probability that the first failure happens on the 4th request?|||Mỗi request thất bại với xác suất 0.08, độc lập. Xác suất lần thất bại ĐẦU TIÊN xảy ra ở request thứ 4 là bao nhiêu?",
            "options": [
              "0.2492|||0.2492",
              "0.7787|||0.7787",
              "0.0623|||0.0623",
              "0.0573|||0.0573"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: Geometric with p = 0.08: P(X = 4) = (1 − p)³ p = 0.92³ · 0.08 = 0.0623. 0.2492 is the binomial P(exactly 1 failure in 4), which does not force the failure to be last; 0.0573 uses the exponent 4 instead of x − 1 = 3.|||VI: Hình học với p = 0.08: P(X = 4) = (1 − p)³ p = 0.92³ · 0.08 = 0.0623. 0.2492 là nhị thức P(đúng 1 lỗi trong 4), không ép lỗi nằm ở lần cuối; 0.0573 dùng số mũ 4 thay vì x − 1 = 3."
          },
          {
            "question": "Trials succeed independently with probability 0.25. What is the probability that the 3rd success occurs exactly on trial 7?|||Mỗi lần thử thành công độc lập với xác suất 0.25. Xác suất thành công thứ 3 xảy ra đúng ở lần thử thứ 7 là bao nhiêu?",
            "options": [
              "0.0742|||0.0742",
              "0.1730|||0.1730",
              "0.0989|||0.0989",
              "0.0156|||0.0156"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: Negative binomial (r = 3, p = 0.25): P(X = 7) = C(6, 2) · 0.75⁴ · 0.25³ = 0.0742. The last trial must be a success, so choose positions of the other 2 successes among the first 6. 0.1730 is the binomial P(3 successes in 7); 0.0989 uses C(6, 3).|||VI: Nhị thức âm (r = 3, p = 0.25): P(X = 7) = C(6, 2) · 0.75⁴ · 0.25³ = 0.0742. Lần thử cuối phải thành công, nên chọn vị trí 2 thành công còn lại trong 6 lần đầu. 0.1730 là nhị thức P(3 thành công trong 7); 0.0989 dùng C(6, 3)."
          },
          {
            "question": "A lot has N = 20 servers, 6 of them faulty. A sample of n = 5 is taken without replacement. What is P(exactly 2 faulty)?|||Một lô có N = 20 máy chủ, trong đó 6 máy lỗi. Lấy mẫu n = 5 máy không hoàn lại (without replacement). P(đúng 2 máy lỗi) bằng bao nhiêu?",
            "options": [
              "0.3087|||0.3087",
              "0.8687|||0.8687",
              "0.1174|||0.1174",
              "0.3522|||0.3522"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: Hypergeometric: C(6, 2) · C(14, 3) / C(20, 5) = 15 · 364 / 15504 = 0.3522. 0.3087 is the binomial answer (with replacement, p = 0.3); 0.8687 is P(X ≤ 2); 0.1174 is P(X = 3).|||VI: Siêu bội: C(6, 2) · C(14, 3) / C(20, 5) = 15 · 364 / 15504 = 0.3522. 0.3087 là đáp số nhị thức (có hoàn lại, p = 0.3); 0.8687 là P(X ≤ 2); 0.1174 là P(X = 3)."
          },
          {
            "question": "Errors arrive as a Poisson process at 12 per hour. What is the probability of at most 2 errors in a 20-minute window?|||Lỗi đến theo quá trình Poisson, 12 lỗi mỗi giờ. Xác suất có nhiều nhất 2 lỗi (at most 2) trong khoảng 20 phút là bao nhiêu?",
            "options": [
              "0.0916|||0.0916",
              "0.2381|||0.2381",
              "0.1465|||0.1465",
              "0.0005|||0.0005"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: In 20 minutes λ = 12 · 20/60 = 4. P(X ≤ 2) = e⁻⁴(1 + 4 + 8) = 0.2381. 0.0005 forgets to convert the unit (λ = 12); 0.1465 is only P(X = 2); 0.0916 is P(X ≤ 1).|||VI: Trong 20 phút λ = 12 · 20/60 = 4. P(X ≤ 2) = e⁻⁴(1 + 4 + 8) = 0.2381. 0.0005 quên đổi đơn vị (λ = 12); 0.1465 chỉ là P(X = 2); 0.0916 là P(X ≤ 1)."
          },
          {
            "question": "X is binomial with n = 500 and p = 0.004. Use the Poisson approximation to find P(X ≤ 1).|||X là nhị thức với n = 500, p = 0.004. Dùng xấp xỉ Poisson để tính P(X ≤ 1).",
            "options": [
              "0.1353|||0.1353",
              "0.2707|||0.2707",
              "0.4060|||0.4060",
              "0.5940|||0.5940"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: n is large and p small, so λ = np = 2. P(X ≤ 1) = e⁻²(1 + 2) = 0.4060 (exact binomial: 0.4055). 0.1353 is P(X = 0); 0.2707 is P(X = 1); 0.5940 is P(X ≥ 2).|||VI: n lớn, p nhỏ nên λ = np = 2. P(X ≤ 1) = e⁻²(1 + 2) = 0.4060 (nhị thức chính xác: 0.4055). 0.1353 là P(X = 0); 0.2707 là P(X = 1); 0.5940 là P(X ≥ 2)."
          }
        ]
      },
    },
  ],
};
