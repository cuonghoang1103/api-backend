/**
 * MAS291 — chương 5 (bài MỚI đi sâu). SINH bởi ghep.mjs (scratchpad agy-a-MAS291) 2026-11-30T11:44.
 * Soạn: Gemini (Antigravity) theo BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200) · soát kiến thức Claude Sonnet 5.5 (agy).
 * Sửa ở out/ của làn rồi ghép lại — đừng sửa tay. GIỮ slug (seed neo bằng slug).
 */
export default {
  vao: 5,
  lessons: [
    {
      title: "5.3 — Numerical summaries by hand: mean, variance, standard deviation — and why n − 1|||5.3 — Tóm tắt số bằng tay: trung bình, phương sai, độ lệch chuẩn — và vì sao chia n − 1",
      slug: "mas291-d5-3-tom-tat-so",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Tính tay x̄, trung vị, mode, s² và s (cả công thức nhanh), hiểu vì sao chia n − 1 bằng đếm vét cạn và mô phỏng, ảnh hưởng của ngoại lai, bẫy variance/pvariance.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 5 · Lesson 5.3 · Montgomery section 6.1 — Numerical Summaries of Data</span>
<h2>Numerical summaries by hand: one long column of numbers boiled down to a few — mean, variance, standard deviation — and why we divide by n − 1</h2>
<p class="lead">You have 200 numbers: the response times of an API. Nobody can read 200 numbers; people ask two questions: "what is it usually?" (the centre) and "does it swing a lot?" (the spread). This lesson answers both by hand, step by step: the mean x̄, the median, the mode, the range, then the variance s² and the standard deviation s. You will see <strong>why s² divides by n − 1 and not n</strong> (and prove it with a simulation), why one outlier drags the mean far away while the median stays put, and the Python trap of <code>variance</code> versus <code>pvariance</code>. After it, every PT/FE question of the type "compute the sample mean / median / mode / variance / standard deviation" takes a few minutes, and you can check it with Python.</p>
<div class="callout ok"><strong>This lesson matches:</strong> Montgomery &amp; Runger section <strong>6.1</strong> "Numerical Summaries of Data" (in every edition it is the first section of the Descriptive Statistics chapter), FLM <strong>textbook Chapter 6 (sessions 27–30)</strong>, CLO5. On the web this chapter is numbered Chapter 5, so the lesson is 5.3. It builds on: populations, samples and the Σ symbol in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-tong-the-mau">lesson 1.1</a>; expected value and variance of a random variable in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-4-ky-vong-phuong-sai">lesson 3.4</a> (careful: there it is the variance of a <em>distribution</em>, here it is the variance of <em>data</em>). You saw the formula summary in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-thong-ke-mo-ta">video 5.1</a>; this lesson goes deeper: intuition, proofs, worked examples, Python and exam patterns. <strong>Not taught here:</strong> stem-and-leaf, frequency tables, histograms (see <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-4-than-la-histogram">lesson 5.4</a>), quartiles, box plots, the 1.5·IQR outlier rule (see <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-5-tu-phan-vi-box-plot">lesson 5.5</a>). Notation follows Montgomery: the sample variance is <strong>s²</strong>, the population variance is <strong>σ²</strong>.</div>

<h3>0. Read the notation and the keywords before the lesson</h3>
<p>Afraid of symbols? Each one below is just shorthand for an ordinary sentence. Read each line aloud once.</p>
<div class="kv-grid">
<div class="kv"><span class="k">x<sub>1</sub>, x<sub>2</sub>, …, x<sub>n</sub> (n observations)</span><span class="v">the n numbers of the sample. "x<sub>i</sub>" is read "x sub i": the i-th number in the list. n is <em>how many numbers</em>.</span></div>
<div class="kv"><span class="k">Σ (sigma)</span><span class="v">"add them all up". Σ x<sub>i</sub> = x<sub>1</sub> + x<sub>2</sub> + … + x<sub>n</sub>. Σ x<sub>i</sub>² = square <em>each</em> number, then add (very different from (Σ x<sub>i</sub>)² = add first, then square).</span></div>
<div class="kv"><span class="k">x̄ (read "x bar")</span><span class="v">the sample mean = Σ x<sub>i</sub> / n.</span></div>
<div class="kv"><span class="k">s², s</span><span class="v">the sample variance and the sample standard deviation, dividing by n − 1.</span></div>
<div class="kv"><span class="k">μ, σ², σ, N</span><span class="v">the same ideas for the <em>whole population</em>: its mean, variance and standard deviation; N is the number of members of the population. Greek letters = population, Latin letters = sample.</span></div>
<div class="kv"><span class="k">x<sub>i</sub> − x̄ (deviation)</span><span class="v">how far the i-th number is from the mean, with its sign: negative if below the mean, positive if above.</span></div>
<div class="kv"><span class="k">median / mode / range</span><span class="v">the middle number / the most frequent number / the largest minus the smallest.</span></div>
<div class="kv"><span class="k">outlier</span><span class="v">a value far away from most of the data (one timed-out request, one mistyped number).</span></div>
</div>
<p><strong>English keywords in the exam that signal the type:</strong> "<em>sample</em> mean / variance / standard deviation" (of a sample: divide by n − 1) · "<em>population</em> variance" or "variance of <em>all</em> …" (of a population: divide by N) · "median" (the middle number AFTER sorting) · "mode" (the most frequent value) · "range" (max − min) · "<em>find the mean and standard deviation of the random variable X</em>" with a probability table P(X = x) (that is lesson 3.4, not this lesson) · "sample mean of these data" followed by a list of numbers (this lesson).</p>

<h3>1. Three "centres": mean, median, mode</h3>
<div class="formula"><span class="lbl">Sample mean</span>x̄ = (x<sub>1</sub> + x<sub>2</sub> + … + x<sub>n</sub>) / n = (Σ x<sub>i</sub>) / n</div>
<ul>
<li><strong>x<sub>i</sub></strong>: the i-th number of the sample; <strong>n</strong>: the number of observations; <strong>Σ</strong>: add from i = 1 to i = n.</li>
<li>Use it when the data are numbers and you want the "share-equally" typical level. No sorting needed.</li>
</ul>
<p><strong>Intuition — the seesaw.</strong> Place n equal weights on a ruler at positions x<sub>1</sub>, …, x<sub>n</sub>. The point where you must put the pivot so the ruler balances is x̄. A weight far from the pivot has a longer lever arm, so one very distant weight pulls the pivot toward it. That is why the mean is sensitive to outliers (section 6). A fact worth remembering: <strong>the deviations around x̄ always add up to 0</strong>, Σ(x<sub>i</sub> − x̄) = 0 — the excess on the left exactly balances the excess on the right.</p>
<p><strong>Everyday picture.</strong> Your desk-mate's average grade for a semester; the average monthly electricity bill of a dorm room. Both are "the total shared equally among everyone".</p>
<div class="formula"><span class="lbl">Sample median</span>Sort ascending: x<sub>(1)</sub> ≤ x<sub>(2)</sub> ≤ … ≤ x<sub>(n)</sub><br>n odd: median = x<sub>((n+1)/2)</sub> (the number in the exact middle)<br>n even: median = (x<sub>(n/2)</sub> + x<sub>(n/2 + 1)</sub>) / 2 (the average of the two middle numbers)</div>
<ul>
<li><strong>x<sub>(k)</sub></strong>: the number in position k <em>after sorting</em> (the brackets around the subscript say "sorted").</li>
<li>Use it for a typical level that outliers cannot drag away. It can be a number that is not in the data (when n is even).</li>
</ul>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Sort</span><span class="lz-d">From smallest to largest. The most often forgotten step.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Count n</span><span class="lz-d">n odd → exactly one middle number; n even → two middle numbers.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Take the middle</span><span class="lz-d">Position (n + 1)/2 if n is odd; positions n/2 and n/2 + 1 if n is even.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">n even: average them</span><span class="lz-d">Add the two middle numbers and divide by 2. The answer may not be in the data.</span></div>
</div>
<p><strong>The mode</strong> is the value that occurs most often; there may be two modes (bimodal), several, or no real mode if every value occurs once. It is the only way to find the "centre" of non-numeric data (shirt colour, the most frequent error type in a log).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — taking the "middle number" of an unsorted list.</strong> Data 9.5, 7.0, 8.0, 12.5, 7.5, 10.0: the two numbers in the middle of the original list are 8.0 and 12.5 (average 10.25), but the true median is 8.75 after sorting. The exam's wrong option is very often exactly the "unsorted" number. Also, in a frequency table, <em>the mode is the value</em> (for example "3 bedrooms"), not the count (140 houses).</p></div>

<h3>2. Measuring spread: from the range to the variance and standard deviation</h3>
<p>Two bubble-tea shops near campus; each shop logged the waiting times of 5 customers (minutes): shop A: 4, 5, 5, 5, 6; shop B: 1, 2, 5, 8, 9. Both have mean 5 minutes and median 5 minutes, yet at shop B you may wait 1 minute or 9. <strong>The centre alone is not enough; we need one more number for the swing.</strong></p>
<div class="formula"><span class="lbl">Sample range</span>r = x<sub>max</sub> − x<sub>min</sub></div>
<p>Simple but crude: it uses only two numbers (largest, smallest), every number in between is ignored, and one outlier inflates it. We want a measure that uses <em>every</em> number. A natural idea: measure how far each number is from the mean and take a "typical distance". But adding the raw deviations gives 0 (the seesaw balances!). There are two ways to stop the cancellation: drop the sign (absolute value) or square. Statistics chooses squaring because it is easy to differentiate, easy to add (the variance of a sum of independent variables is the sum of the variances — lesson 3.4) and it is the basis of regression later.</p>
<div class="formula"><span class="lbl">Sample variance</span>s² = Σ (x<sub>i</sub> − x̄)² / (n − 1)</div>
<div class="formula"><span class="lbl">Sample standard deviation</span>s = √(s²)</div>
<ul>
<li><strong>x<sub>i</sub> − x̄</strong>: the deviation of the i-th number from the mean. <strong>(x<sub>i</sub> − x̄)²</strong>: the squared deviation (always ≥ 0).</li>
<li><strong>Σ (x<sub>i</sub> − x̄)²</strong>: the sum of squared deviations (abbreviated SS, or S<sub>xx</sub> in the later regression chapter).</li>
<li><strong>n − 1</strong>: the degrees of freedom — the reason is in section 4. <strong>s</strong> has the same unit as the data, while s² has a squared unit (ms², minutes²).</li>
<li>Condition: n ≥ 2 (with n = 1 there is no spread to measure; the formula becomes 0/0). s² = 0 if and only if all numbers are equal.</li>
</ul>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Compute x̄</span><span class="lz-d">Add everything and divide by n.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Take each deviation</span><span class="lz-d">x<sub>i</sub> − x̄ for each number. Check: they must add up to 0.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Square, then add</span><span class="lz-d">This gives the sum of squares Σ(x<sub>i</sub> − x̄)².</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Divide by n − 1</span><span class="lz-d">This gives s². (Not by n!)</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Take the square root</span><span class="lz-d">This gives s, in the same unit as the data.</span></div>
</div>
<p>Results for the two bubble-tea shops (program below): same x̄ = 5, same median 5, but shop A has s ≈ 0.7071 minutes and shop B has s ≈ 3.5355 minutes. One number s says what the mean hides. The project topic you pick for the end of the course should also report both centre and spread.</p>
<pre><code class="language-python">import statistics

# Hai quán trà sữa gần trường: thời gian chờ (phút) của 5 khách mỗi quán — ví dụ tự đặt
a = [4, 5, 5, 5, 6]
b = [1, 2, 5, 8, 9]
for ten, d in [("Quán A", a), ("Quán B", b)]:
    print(f"{ten}: x̄ = {statistics.mean(d)}  trung vị = {statistics.median(d)}  range = {max(d) - min(d)}  s² = {statistics.variance(d)}  s = {statistics.stdev(d):.4f}")

# Bộ kiểm máy tính cầm tay: nhập 1, 2, 3, 4, 5 thì máy phải ra đúng các số này
k = [1, 2, 3, 4, 5]
print("Bộ kiểm máy tính 1..5: x̄ =", statistics.mean(k), " s (chia n − 1) =", round(statistics.stdev(k), 4), " σ (chia n) =", round(statistics.pstdev(k), 4))</code></pre>
<div class="out">Quán A: x̄ = 5  trung vị = 5  range = 2  s² = 0.5  s = 0.7071
Quán B: x̄ = 5  trung vị = 5  range = 8  s² = 12.5  s = 3.5355
Bộ kiểm máy tính 1..5: x̄ = 3  s (chia n − 1) = 1.5811  σ (chia n) = 1.4142</div>
<p><strong>What if…?</strong> If you add 100 to every number, x̄ rises by 100 but every deviation stays the same, so s is unchanged. If you multiply every number by 2, every deviation doubles, s doubles and s² quadruples (see the program in section 5). If all numbers are equal, s = 0.</p>

<h3>3. The shortcut formula and why it is true</h3>
<p>Computing x̄ with an awkward value like 7.6667 and then subtracting from each number invites rounding errors. Montgomery gives a formula that needs no x̄ in the middle of the calculation:</p>
<div class="formula"><span class="lbl">Shortcut formula</span>s² = ( Σ x<sub>i</sub>² − (Σ x<sub>i</sub>)² / n ) / (n − 1)</div>
<ul>
<li><strong>Σ x<sub>i</sub>²</strong>: square <em>each</em> number, then add. <strong>(Σ x<sub>i</sub>)²</strong>: add everything first, then square. These two are different!</li>
<li>Condition: valid for any data, the result is exactly the same as the definition. You only need three numbers n, Σx, Σx² — ideal when the exam gives you the sums.</li>
</ul>
<p><strong>Why it is true (three lines).</strong> Expand (x<sub>i</sub> − x̄)² = x<sub>i</sub>² − 2x̄·x<sub>i</sub> + x̄². Add for i = 1…n: Σx<sub>i</sub>² − 2x̄·Σx<sub>i</sub> + n·x̄². Because Σx<sub>i</sub> = n·x̄ the middle term is −2n·x̄², and combining with the last n·x̄² leaves <strong>Σx<sub>i</sub>² − n·x̄²</strong>; and n·x̄² = n·(Σx<sub>i</sub>/n)² = (Σx<sub>i</sub>)²/n. That is the shortcut formula. A bonus: since the left side is a sum of squares, Σx<sub>i</sub>² − n·x̄² is never negative, so <em>a variance is never negative</em> — if you get a negative number, you made a mistake.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — confusing Σx² with (Σx)².</strong> This is the number one mistake with the shortcut formula. Check it by estimating the size: for data ranging from 11 to 20, an s² in the thousands is certainly wrong (the s² of such narrow data is only a few tens). Example 2 below shows the absurd value 1350.</p></div>
<div class="callout ok"><strong>Shrink-the-numbers tip:</strong> subtract the same constant c from every number (for example turn 1013, 1017, 1011 into 13, 17, 11 by subtracting 1000). This does not change s², because every deviation stays the same. Compute s² on the small numbers, but add c back for x̄.</div>

<h3>4. Why divide by n − 1 and not n?</h3>
<p>The population has variance σ² = Σ(x − μ)²/N: it divides by exactly N. So it seems natural for a sample to divide by n. Why does Montgomery divide by n − 1? The complete answer: <strong>if you divide by n, the sample variance comes out smaller than the true σ² on average; dividing by n − 1 makes the average come out right</strong>. We look at three layers of explanation, from intuition to numbers.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Degrees of freedom</div><div class="lz-nsub">Once x̄ is known, the n deviations must add up to 0, so only n − 1 deviations are "free"; the last one is forced. Example n = 3, x̄ = 10, with 8 and 9 already given, the third number must be 13.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">x̄ sits closer to the data than μ does</div><div class="lz-nsub">x̄ is drawn from the sample itself, so it is the point that makes the sum of squared deviations smallest. Measuring around x̄ always gives a smaller total than around the true μ, so we must "compensate".</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Exhaustive count and simulation</div><div class="lz-nsub">Population {1, 2, 3}: list every sample of size 2 and average. Dividing by n gives 1/3, dividing by n − 1 gives 2/3, exactly σ². A simulation of 20000 samples says the same.</div></div></div>
</div>
<p><strong>Layer 2, a short proof.</strong> Let μ be the true population mean. Expand x<sub>i</sub> − μ = (x<sub>i</sub> − x̄) + (x̄ − μ), square and add; the cross term is 2(x̄ − μ)·Σ(x<sub>i</sub> − x̄) = 0, so:</p>
<div class="formula"><span class="lbl">Key identity</span>Σ (x<sub>i</sub> − μ)² = Σ (x<sub>i</sub> − x̄)² + n · (x̄ − μ)²</div>
<p>Take the expected value of both sides. Left side: each (x<sub>i</sub> − μ)² has expectation σ², and there are n of them, giving nσ². On the right, n·(x̄ − μ)² has expectation n · V(x̄) = n · σ²/n = σ² (using in advance the result V(x̄) = σ²/n, proved in Chapter 6 on the sampling distribution of x̄). Therefore E[Σ(x<sub>i</sub> − x̄)²] = nσ² − σ² = <strong>(n − 1)σ²</strong>. To make the average come out as σ², divide the sum by n − 1. This is called <em>Bessel's correction</em>, and in essence it is "unbiased estimation" which you will meet again in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-3-uoc-luong-diem">lesson 6.3 (point estimation)</a>.</p>
<p><strong>Layer 3, see it with your own eyes.</strong> The next program lists all 9 samples of size 2 (with replacement) from the population {1, 2, 3} using exact fractions, no rounding.</p>
<pre><code class="language-python">from fractions import Fraction
from itertools import product

# Tổng thể nhỏ xíu: ba giá trị 1, 2, 3 (N = 3). Mẫu cỡ n = 2, lấy có hoàn lại.
tong_the = [1, 2, 3]
N = len(tong_the)
mu = Fraction(sum(tong_the), N)
sigma2 = sum((Fraction(v) - mu) ** 2 for v in tong_the) / N
print("Tổng thể:", tong_the, " μ =", mu, " σ² = Σ(x − μ)²/N =", sigma2)

mau_list = list(product(tong_the, repeat=2))
print("Số mẫu có thứ tự:", len(mau_list))

tong_chia_n = Fraction(0)
tong_chia_n1 = Fraction(0)
for m in mau_list:
    xb = Fraction(sum(m), 2)
    ss = sum((Fraction(v) - xb) ** 2 for v in m)
    tong_chia_n += ss / 2
    tong_chia_n1 += ss / 1
    print("  mẫu", m, " x̄ =", xb, " Σ(x − x̄)² =", ss, " chia n:", ss / 2, " chia n−1:", ss / 1)

tb_n = tong_chia_n / len(mau_list)
tb_n1 = tong_chia_n1 / len(mau_list)
print("Trung bình của 9 giá trị khi chia n     =", tb_n, "  (so với σ² =", sigma2, ")")
print("Trung bình của 9 giá trị khi chia n − 1 =", tb_n1, "  (so với σ² =", sigma2, ")")
print("Tỉ số chia n / σ² =", tb_n / sigma2, " = (n − 1)/n với n = 2")</code></pre>
<div class="out">Tổng thể: [1, 2, 3]  μ = 2  σ² = Σ(x − μ)²/N = 2/3
Số mẫu có thứ tự: 9
  mẫu (1, 1)  x̄ = 1  Σ(x − x̄)² = 0  chia n: 0  chia n−1: 0
  mẫu (1, 2)  x̄ = 3/2  Σ(x − x̄)² = 1/2  chia n: 1/4  chia n−1: 1/2
  mẫu (1, 3)  x̄ = 2  Σ(x − x̄)² = 2  chia n: 1  chia n−1: 2
  mẫu (2, 1)  x̄ = 3/2  Σ(x − x̄)² = 1/2  chia n: 1/4  chia n−1: 1/2
  mẫu (2, 2)  x̄ = 2  Σ(x − x̄)² = 0  chia n: 0  chia n−1: 0
  mẫu (2, 3)  x̄ = 5/2  Σ(x − x̄)² = 1/2  chia n: 1/4  chia n−1: 1/2
  mẫu (3, 1)  x̄ = 2  Σ(x − x̄)² = 2  chia n: 1  chia n−1: 2
  mẫu (3, 2)  x̄ = 5/2  Σ(x − x̄)² = 1/2  chia n: 1/4  chia n−1: 1/2
  mẫu (3, 3)  x̄ = 3  Σ(x − x̄)² = 0  chia n: 0  chia n−1: 0
Trung bình của 9 giá trị khi chia n     = 1/3   (so với σ² = 2/3 )
Trung bình của 9 giá trị khi chia n − 1 = 2/3   (so với σ² = 2/3 )
Tỉ số chia n / σ² = 1/2  = (n − 1)/n với n = 2</div>
<p>The true σ² = 2/3. Dividing by n = 2 gives an average of 1/3 (just half, exactly (n − 1)/n = 1/2); dividing by n − 1 = 1 gives an average of 2/3, exactly σ². Now try larger samples and a normal population with σ² = 100, simulating 20000 samples for each size n (with a fixed <code>random.seed</code>, so a rerun gives exactly these numbers):</p>
<pre><code class="language-python">import random
import statistics

random.seed(291)
mu, sigma = 50, 10          # tổng thể chuẩn, σ² thật = 100
LAN = 20000

print("Tổng thể: μ = 50, σ = 10, σ² thật = 100.  Mỗi dòng: 20000 mẫu.")
print(" n   TB(chia n)   TB(chia n−1)   (n−1)/n × 100")
for n in [2, 3, 5, 10, 30]:
    tong_n = 0.0
    tong_n1 = 0.0
    for _ in range(LAN):
        m = [random.gauss(mu, sigma) for _ in range(n)]
        xb = sum(m) / n
        ss = sum((v - xb) ** 2 for v in m)
        tong_n += ss / n
        tong_n1 += ss / (n - 1)
    print(f"{n:&gt;2}   {tong_n / LAN:&gt;10.2f}   {tong_n1 / LAN:&gt;12.2f}   {(n - 1) / n * 100:&gt;12.1f}")</code></pre>
<div class="out">Tổng thể: μ = 50, σ = 10, σ² thật = 100.  Mỗi dòng: 20000 mẫu.
 n   TB(chia n)   TB(chia n−1)   (n−1)/n × 100
 2        49.75          99.51           50.0
 3        67.66         101.49           66.7
 5        80.25         100.31           80.0
10        90.87         100.97           90.0
30        96.82         100.16           96.7</div>
<p>Look at the "divide by n" column: n = 2 gives about 50 (half of 100), n = 5 about 80, n = 30 about 97, exactly 100 × (n − 1)/n (last column). The "divide by n − 1" column is always near 100. The small wobble around 100 (99.51; 101.49…) is random simulation error, not bias. <strong>What if…?</strong> The larger n is, the closer n − 1 is to n and the two ways almost coincide (at n = 30 they differ by about 3%); that is why for very large samples the answer is not very sensitive to dividing by n or n − 1. With n = 1 there is no s² (division by 0), and Python's <code>statistics.variance([5])</code> raises an error (see section 7). If you <em>knew</em> the true μ beforehand (rare), then Σ(x<sub>i</sub> − μ)²/n is correct, because you have not "spent" a degree of freedom on x̄.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — dividing by N for sample data.</strong> If the problem says "a sample of …", divide by n − 1. Only when it says clearly that the data are the <em>entire</em> population ("all 8 employees of the company", "population variance") do you divide by N. In the same problem, the wrong option is often the result with the wrong denominator.</p></div>

<h3>5. How to understand the standard deviation</h3>
<p>In essence s is "the typical distance of a number from the mean": the square root of (almost) the average squared deviation. Taking the root brings the unit back to that of the data, so "response time has mean 13 ms and standard deviation 1.58 ms" is easy to picture, while "variance 2.5 ms²" is hard (what is ms²?). That is why reports usually use s, while the formulas inside usually use s².</p>
<p><strong>Quick reading:</strong> if the histogram is bell-shaped (symmetric, one peak), the interval x̄ ± 1s holds about two thirds of the data, x̄ ± 2s about 95%, x̄ ± 3s nearly everything. The exact values for the <em>normal distribution</em> are printed by the program below (0.6827; 0.9545; 0.9973), hence the name 68–95–99.7 rule. It is a rule of thumb for bell-shaped data, not true for every data set. The program also checks changes of unit: adding a constant does not change s; multiplying by a multiplies s by |a| and s² by a².</p>
<div class="formula"><span class="lbl">Linear transformation y = a·x + b</span>ȳ = a·x̄ + b<br>s<sub>y</sub> = |a| · s<sub>x</sub><br>s<sub>y</sub>² = a² · s<sub>x</sub>²</div>
<ul>
<li><strong>a</strong>: the multiplier (change of unit, change of scale); <strong>b</strong>: the constant added (shift of origin). <strong>|a|</strong>: the absolute value of a (s is never negative).</li>
<li>The constant b does <em>not</em> change the spread; only the multiplier a does. A frequent mistake: adding b to s as well.</li>
</ul>
<pre><code class="language-python">import statistics
from statistics import NormalDist

x = [12, 15, 11, 14, 13]            # đơn vị ms
print("Gốc (ms):          x̄ =", statistics.mean(x), " s =", round(statistics.stdev(x), 4), " s² =", statistics.variance(x))

y = [v + 100 for v in x]            # cộng 100 vào mọi số
print("Cộng 100:          x̄ =", statistics.mean(y), " s =", round(statistics.stdev(y), 4), " s² =", statistics.variance(y))

z = [v * 2 for v in x]              # nhân 2
print("Nhân 2:            x̄ =", statistics.mean(z), " s =", round(statistics.stdev(z), 4), " s² =", statistics.variance(z))

w = [2 * v + 10 for v in x]         # nhân 2 rồi cộng 10
print("Nhân 2 cộng 10:    x̄ =", statistics.mean(w), " s =", round(statistics.stdev(w), 4), " s² =", statistics.variance(w))

giay = [v / 1000 for v in x]        # đổi ms sang giây
print("Đổi ra giây:       x̄ =", statistics.mean(giay), " s =", round(statistics.stdev(giay), 6), " s² =", round(statistics.variance(giay), 8))

print("Quy tắc 68–95–99.7 với phân phối chuẩn:")
nd = NormalDist()
for k in [1, 2, 3]:
    print(f"  P(|X − μ| &lt; {k}σ) = {nd.cdf(k) - nd.cdf(-k):.4f}")</code></pre>
<div class="out">Gốc (ms):          x̄ = 13  s = 1.5811  s² = 2.5
Cộng 100:          x̄ = 113  s = 1.5811  s² = 2.5
Nhân 2:            x̄ = 26  s = 3.1623  s² = 10
Nhân 2 cộng 10:    x̄ = 36  s = 3.1623  s² = 10
Đổi ra giây:       x̄ = 0.013  s = 0.001581  s² = 2.5e-06
Quy tắc 68–95–99.7 với phân phối chuẩn:
  P(|X − μ| &lt; 1σ) = 0.6827
  P(|X − μ| &lt; 2σ) = 0.9545
  P(|X − μ| &lt; 3σ) = 0.9973</div>
<p>Converting ms to seconds means dividing by 1000: the mean 13 ms becomes 0.013 s, s goes from 1.5811 ms to 0.001581 s, and s² is divided by 1000² = 1 000 000 (from 2.5 to 2.5e-06, i.e. 0.0000025 — Python prints very small numbers in scientific notation).</p>

<h3>6. Outliers: the mean is dragged, the median stays put</h3>
<p>An outlier is a value far away from the rest. The mean uses the <em>size</em> of every number, so it is dragged; the median uses only the <em>order</em>, so a number, whether it is 3000 or 300000, is still just "the last one in line". Lesson 5.5 teaches how to <em>detect</em> outliers with quartiles; this lesson only shows their effect on the summary numbers.</p>
<table>
<thead><tr><th>Quantity</th><th>What it uses from the data</th><th>Dragged by an outlier?</th></tr></thead>
<tbody>
<tr><td>Mean x̄</td><td>the size of every number</td><td>Yes, possibly very far</td></tr>
<tr><td>Standard deviation s, variance s²</td><td>size (squared deviations)</td><td>Yes, very strongly (squaring amplifies)</td></tr>
<tr><td>Range</td><td>only max and min</td><td>Yes, completely</td></tr>
<tr><td>Median</td><td>only the order</td><td>Almost not</td></tr>
<tr><td>Mode</td><td>the number of repeats</td><td>No</td></tr>
</tbody>
</table>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Clean data</span><span class="lz-v">Mean ≈ median; the two numbers tell the same story.</span></div>
<div class="lz-layer"><span class="lz-k">A few huge values</span><span class="lz-v">The mean is much larger than the median: a sign of right-skewed data (response times, incomes).</span></div>
<div class="lz-layer"><span class="lz-k">Reporting</span><span class="lz-v">Give both, with s or a percentile; a single mean can mislead.</span></div>
<div class="lz-layer"><span class="lz-k">What to do</span><span class="lz-v">Find out whether the outlier is a typing error or a real event (a timeout) before deciding to drop or keep it.</span></div>
</div>
<p><strong>Corner of real-world lessons — summary numbers alone are not enough.</strong> In 1973 the statistician Francis Anscombe published four data sets (now called <em>Anscombe's quartet</em>), each with 11 (x, y) pairs, having the same mean, the same variance (and the same regression line you will meet in Chapter 10), yet graphs that are completely different: one ordinary linear set, one curved, one with an outlier, and one where a single point pulls the whole line. Here is a check of the mean and variance of y:</p>
<pre><code class="language-python">import statistics

# Bộ bốn tập dữ liệu của Anscombe (1973): cùng x̄, cùng s², nhưng hình dạng rất khác nhau
y1 = [8.04, 6.95, 7.58, 8.81, 8.33, 9.96, 7.24, 4.26, 10.84, 4.82, 5.68]
y2 = [9.14, 8.14, 8.74, 8.77, 9.26, 8.10, 6.13, 3.10, 9.13, 7.26, 4.74]
y3 = [7.46, 6.77, 12.74, 7.11, 7.81, 8.84, 6.08, 5.39, 8.15, 6.42, 5.73]
y4 = [6.58, 5.76, 7.71, 8.84, 8.47, 7.04, 5.25, 12.50, 5.56, 7.91, 6.89]
for ten, y in [("I", y1), ("II", y2), ("III", y3), ("IV", y4)]:
    print(f"Tập {ten:&gt;3}: n = {len(y)}  x̄ = {statistics.mean(y):.2f}  s² = {statistics.variance(y):.2f}  s = {statistics.stdev(y):.2f}  trung vị = {statistics.median(y):.2f}")</code></pre>
<div class="out">Tập   I: n = 11  x̄ = 7.50  s² = 4.13  s = 2.03  trung vị = 7.58
Tập  II: n = 11  x̄ = 7.50  s² = 4.13  s = 2.03  trung vị = 8.14
Tập III: n = 11  x̄ = 7.50  s² = 4.12  s = 2.03  trung vị = 7.11
Tập  IV: n = 11  x̄ = 7.50  s² = 4.12  s = 2.03  trung vị = 7.04</div>
<p>All four sets have a mean of y equal to 7.50, s² ≈ 4.12 – 4.13, s ≈ 2.03, but the medians already differ (7.58; 8.14; 7.11; 7.04). The lesson: <strong>numerical summaries must always go together with looking at a graph</strong> (lessons 5.4 and 5.5).</p>

<h3>7. Python, Excel, SQL and the pocket calculator: use the right function, avoid the n versus n − 1 trap</h3>
<p>The standard library <code>statistics</code> has them ready: <code>mean</code>, <code>median</code>, <code>mode</code> (one mode), <code>multimode</code> (all modes), <code>variance</code> and <code>stdev</code> (<strong>sample, divide by n − 1</strong>), <code>pvariance</code> and <code>pstdev</code> (<strong>population, divide by N</strong>; the p stands for population). The name <code>variance</code> sounds like "variance in general" but it is actually the sample variance.</p>
<pre><code class="language-python">import statistics

x = [2, 4, 4, 4, 5, 5, 7, 9]
print("Dữ liệu:", x, " n =", len(x))
print("variance(x)  =", round(statistics.variance(x), 4), "  &lt;- mẫu, chia n − 1 = 7")
print("pvariance(x) =", round(statistics.pvariance(x), 4), "  &lt;- tổng thể, chia N = 8")
print("stdev(x)     =", round(statistics.stdev(x), 4), "  &lt;- mẫu")
print("pstdev(x)    =", round(statistics.pstdev(x), 4), "  &lt;- tổng thể")

print("Tự tay: Σ(x − x̄)² =", sum((v - statistics.mean(x)) ** 2 for v in x))

print("Hai biến thể thường gặp:")
print("  mode:", statistics.mode(x), " median:", statistics.median(x), " mean:", statistics.mean(x))
print("  multimode của [1, 1, 2, 2, 3]:", statistics.multimode([1, 1, 2, 2, 3]))

print("Chỉ có 1 số thì sao?")
try:
    statistics.variance([5])
except statistics.StatisticsError as e:
    print("  variance([5]) báo lỗi:", e)
print("  pvariance([5]) =", statistics.pvariance([5]))</code></pre>
<div class="out">Dữ liệu: [2, 4, 4, 4, 5, 5, 7, 9]  n = 8
variance(x)  = 4.5714   &lt;- mẫu, chia n − 1 = 7
pvariance(x) = 4   &lt;- tổng thể, chia N = 8
stdev(x)     = 2.1381   &lt;- mẫu
pstdev(x)    = 2.0   &lt;- tổng thể
Tự tay: Σ(x − x̄)² = 32
Hai biến thể thường gặp:
  mode: 4  median: 4.5  mean: 5
  multimode của [1, 1, 2, 2, 3]: [1, 2]
Chỉ có 1 số thì sao?
  variance([5]) báo lỗi: variance requires at least two data points
  pvariance([5]) = 0</div>
<p>For the data 2, 4, 4, 4, 5, 5, 7, 9: Σ(x − x̄)² = 32. <code>variance</code> = 32/7 ≈ 4.5714 (sample), <code>pvariance</code> = 32/8 = 4 (population). If the problem says "a sample of 8 values", the answer is 4.5714, not 4.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — using the wrong function.</strong> In Python: <code>variance</code> and <code>stdev</code> are sample; <code>pvariance</code> and <code>pstdev</code> are population. In Excel: <code>VAR.S</code> and <code>STDEV.S</code> (sample), <code>VAR.P</code> and <code>STDEV.P</code> (population); the old names <code>VAR</code>, <code>STDEV</code> are also sample. In SQL (PostgreSQL): <code>VAR_SAMP</code>, <code>STDDEV_SAMP</code> (sample) and <code>VAR_POP</code>, <code>STDDEV_POP</code> (population); the bare <code>VARIANCE</code> and <code>STDDEV</code> are sample. Always test with a small data set whose answer you know, for example 1, 2, 3, 4, 5 (s ≈ 1.5811, σ ≈ 1.4142). In pandas, <code>Series.std()</code> divides by n − 1 by default (ddof=1), while NumPy's <code>np.std</code> divides by n by default (ddof=0) — two libraries, two defaults (checked in the documentation of both libraries; this machine has no numpy, so the lesson does not run that example).</p></div>
<p><strong>Pocket calculator (if the exam room allows one).</strong> Popular Casio models (fx-570ES/VN PLUS, fx-580VN X…): enter one-variable statistics mode (MODE → STAT → 1-VAR), type each number into column X, press AC, then open the results menu (SHIFT 1 → Var, or the matching entry) to read <strong>n, x̄, σx (or xσn: divides by n), sx (or xσn−1: divides by n − 1)</strong>. Key names and menu numbers differ between models, so do it once with 1, 2, 3, 4, 5 to learn the exact keys: x̄ = 3, sx = 1.5811, σx = 1.4142. For the sample variance read <em>sx</em> and square it; do not use σx. Clear the old statistics data before a new problem, otherwise old numbers mix in.</p>

<h3>8. Decision tree: given this, do that</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Given</span><span class="lz-t">A list of sample numbers</span><span class="lz-d">Compute x̄ (add, divide by n); sort then take the median; count the mode; max − min; then s² dividing by n − 1.</span></div>
<div class="lz-step"><span class="lz-k">Given</span><span class="lz-t">Only n, Σx, Σx²</span><span class="lz-d">x̄ = Σx/n; s² = (Σx² − (Σx)²/n)/(n − 1). No raw numbers needed.</span></div>
<div class="lz-step"><span class="lz-k">Given</span><span class="lz-t">A table (value, frequency f)</span><span class="lz-d">n = Σf; Σx = Σ f·x; Σx² = Σ f·x². Mode = the value with the largest f.</span></div>
<div class="lz-step"><span class="lz-k">Given</span><span class="lz-t">A probability table P(X = x)</span><span class="lz-d">That is E(X) and V(X) of chapter 3 (lesson 3.4), no n − 1.</span></div>
<div class="lz-step"><span class="lz-k">Given</span><span class="lz-t">"All members" / "population"</span><span class="lz-d">Divide by N, not n − 1.</span></div>
</div>

<h3>✍ Worked examples by hand</h3>
<p><strong>Example 1 (basic) — five API calls.</strong> An API returns the response time (ms) of 5 calls: 12, 15, 11, 14, 13 (made-up numbers so the arithmetic is tidy). Find the mean, median, mode, range, sample variance and sample standard deviation.</p>
<p><em>Recognise the type:</em> "sample", a list of numbers ⇒ the definition formula, dividing by n − 1.</p>
<p>Step 1: Σx = 12 + 15 + 11 + 14 + 13 = 65, n = 5 ⇒ x̄ = 65/5 = <strong>13</strong>.<br>
Step 2: sort: 11, 12, 13, 14, 15; n = 5 is odd ⇒ the median is number (5 + 1)/2 = 3: <strong>13</strong>.<br>
Step 3: every number occurs once ⇒ no real mode.<br>
Step 4: range = 15 − 11 = <strong>4</strong>.<br>
Step 5: deviations x − x̄: −1, 2, −2, 1, 0 (they add to 0, good); squares: 1, 4, 4, 1, 0 ⇒ Σ(x − x̄)² = 10.<br>
Step 6: s² = 10 / (5 − 1) = 10/4 = <strong>2.5</strong>.<br>
Step 7: s = √2.5 ≈ <strong>1.5811</strong> ms.</p>
<p>Conclusion: a typical call takes about 13 ms, and each call deviates from that level by about 1.58 ms.</p>
<pre><code class="language-python">import statistics

# Thời gian phản hồi (ms) của 5 lần gọi API (ví dụ tự đặt)
x = [12, 15, 11, 14, 13]
n = len(x)

tong = sum(x)
xbar = tong / n
print("n =", n)
print("Tổng Σx =", tong)
print("Trung bình x̄ =", xbar)
print("Dữ liệu đã sắp:", sorted(x))
print("Trung vị =", statistics.median(x))
print("Khoảng biến thiên = max − min =", max(x), "-", min(x), "=", max(x) - min(x))

print("Bảng độ lệch:")
ss = 0
for v in x:
    d = v - xbar
    ss += d * d
    print(f"  x = {v:&gt;2}   x − x̄ = {d:&gt;3.0f}   (x − x̄)² = {d*d:.0f}")
print("Σ(x − x̄)² =", ss)
s2 = ss / (n - 1)
print("s² = Σ(x − x̄)² / (n − 1) =", ss, "/", n - 1, "=", s2)
print("s = √s² =", round(s2 ** 0.5, 4))

print("Kiểm bằng statistics:")
print("  mean     =", statistics.mean(x))
print("  variance =", statistics.variance(x))
print("  stdev    =", round(statistics.stdev(x), 4))
print("  multimode =", statistics.multimode(x), "(mọi giá trị xuất hiện 1 lần: không có mode thật)")</code></pre>
<div class="out">n = 5
Tổng Σx = 65
Trung bình x̄ = 13.0
Dữ liệu đã sắp: [11, 12, 13, 14, 15]
Trung vị = 13
Khoảng biến thiên = max − min = 15 - 11 = 4
Bảng độ lệch:
  x = 12   x − x̄ =  -1   (x − x̄)² = 1
  x = 15   x − x̄ =   2   (x − x̄)² = 4
  x = 11   x − x̄ =  -2   (x − x̄)² = 4
  x = 14   x − x̄ =   1   (x − x̄)² = 1
  x = 13   x − x̄ =   0   (x − x̄)² = 0
Σ(x − x̄)² = 10.0
s² = Σ(x − x̄)² / (n − 1) = 10.0 / 4 = 2.5
s = √s² = 1.5811
Kiểm bằng statistics:
  mean     = 13
  variance = 2.5
  stdev    = 1.5811
  multimode = [12, 15, 11, 14, 13] (mọi giá trị xuất hiện 1 lần: không có mode thật)</div>
<p>Note that <code>multimode</code> returns all five numbers because each occurs exactly once (a tie); an exam would say "no mode" or not ask for a mode on data like this.</p>

<p><strong>Example 2 (shortcut formula) — six numbers, two ways.</strong> The number of bugs per day of an SWP391 team over 6 days: 14, 17, 11, 20, 15, 13 (made-up numbers). Compute s² and s with the shortcut formula, then check with the definition.</p>
<p><em>Recognise the type:</em> "variance of a sample", you want to avoid computing each deviation ⇒ n, Σx, Σx².</p>
<p>Step 1: n = 6; Σx = 14 + 17 + 11 + 20 + 15 + 13 = 90.<br>
Step 2: Σx² = 196 + 289 + 121 + 400 + 225 + 169 = 1400.<br>
Step 3: (Σx)²/n = 90²/6 = 8100/6 = 1350.<br>
Step 4: sum of squared deviations = Σx² − (Σx)²/n = 1400 − 1350 = 50.<br>
Step 5: s² = 50 / (6 − 1) = <strong>10</strong>; s = √10 ≈ <strong>3.1623</strong>.<br>
Check with the definition: x̄ = 90/6 = 15; deviations −1, 2, −4, 5, 0, −2; squares 1, 4, 16, 25, 0, 4 ⇒ total 50. It matches.</p>
<p>Conclusion: each day the number of bugs deviates from the typical level 15 by about 3.16 bugs. Both ways give the same 50, so you can check one way with the other.</p>
<pre><code class="language-python">import statistics

x = [14, 17, 11, 20, 15, 13]
n = len(x)

sx = sum(x)
sx2 = sum(v * v for v in x)
print("n =", n, "  Σx =", sx, "  Σx² =", sx2)
print("(Σx)² =", sx * sx, "  (Σx)²/n =", sx * sx / n)

# Cách 1: định nghĩa
xbar = sx / n
ss_dn = sum((v - xbar) ** 2 for v in x)
print("Cách 1 (định nghĩa): x̄ =", xbar, "  Σ(x − x̄)² =", ss_dn, "  s² =", ss_dn / (n - 1))

# Cách 2: công thức tính nhanh
ss_nhanh = sx2 - sx * sx / n
print("Cách 2 (tính nhanh): Σx² − (Σx)²/n =", ss_nhanh, "  s² =", ss_nhanh / (n - 1))

s2 = ss_nhanh / (n - 1)
print("s =", round(s2 ** 0.5, 4))
print("statistics.variance =", statistics.variance(x), "  stdev =", round(statistics.stdev(x), 4))

# Cái bẫy: nhầm Σx² với (Σx)²
print("Bẫy 1: lấy (Σx)² thay cho Σx² -&gt;", (sx * sx - sx * sx / n) / (n - 1), "(vô lý: dữ liệu chỉ trải từ 11 đến 20)")
print("Bẫy 2: chia cho n thay vì n − 1 -&gt;", round(ss_nhanh / n, 4))</code></pre>
<div class="out">n = 6   Σx = 90   Σx² = 1400
(Σx)² = 8100   (Σx)²/n = 1350.0
Cách 1 (định nghĩa): x̄ = 15.0   Σ(x − x̄)² = 50.0   s² = 10.0
Cách 2 (tính nhanh): Σx² − (Σx)²/n = 50.0   s² = 10.0
s = 3.1623
statistics.variance = 10   stdev = 3.1623
Bẫy 1: lấy (Σx)² thay cho Σx² -&gt; 1350.0 (vô lý: dữ liệu chỉ trải từ 11 đến 20)
Bẫy 2: chia cho n thay vì n − 1 -&gt; 8.3333</div>

<p><strong>Example 3 (given the sums, FE style) — one more observation.</strong> An engineer recorded n = 8 measurements and kept only Σx = 200 and Σx² = 5300 (any unit, made-up numbers). (a) Find x̄, s² and s. (b) One more measurement gives 44. Update x̄, s² and s without having the 8 old numbers.</p>
<p><em>Recognise the type:</em> only the sums are given ⇒ the shortcut formula; "one more observation" ⇒ update n, Σx, Σx².</p>
<p>(a) x̄ = 200/8 = <strong>25</strong>. (Σx)²/n = 40000/8 = 5000. Sum of squared deviations = 5300 − 5000 = 300. s² = 300/7 ≈ <strong>42.8571</strong>; s = √42.8571 ≈ <strong>6.5465</strong>.<br>
(b) Update: n = 9; Σx = 200 + 44 = 244; Σx² = 5300 + 44² = 5300 + 1936 = 7236. x̄ = 244/9 ≈ <strong>27.1111</strong>. (Σx)²/n = 244²/9 = 59536/9 ≈ 6615.1111; sum of squared deviations = 7236 − 6615.1111 = 620.8889. s² = 620.8889/8 ≈ <strong>77.6111</strong>; s ≈ <strong>8.8097</strong>.</p>
<p>Conclusion: one observation of 44, which is 19 units above the old mean, raises s from 6.55 to 8.81, so s is sensitive to outliers (section 6). The last line of the program checks the result with a set of 8 numbers that has exactly Σx = 200 and Σx² = 5300.</p>
<pre><code class="language-python">import statistics

# Đề cho sẵn các tổng: n = 8, Σx = 200, Σx² = 5300
n, sx, sx2 = 8, 200, 5300
xbar = sx / n
ss = sx2 - sx ** 2 / n
s2 = ss / (n - 1)
print("Câu a: x̄ =", xbar)
print("       Σx² − (Σx)²/n =", sx2, "-", sx ** 2 / n, "=", ss)
print("       s² =", ss, "/", n - 1, "=", round(s2, 4))
print("       s  =", round(s2 ** 0.5, 4))

# Câu b: thêm quan sát thứ 9 là x = 44 — chỉ cần cập nhật các tổng
x_moi = 44
n2, sx_2, sx2_2 = n + 1, sx + x_moi, sx2 + x_moi ** 2
print("Câu b: n =", n2, " Σx =", sx_2, " Σx² =", sx2_2)
xbar2 = sx_2 / n2
ss2 = sx2_2 - sx_2 ** 2 / n2
s2_2 = ss2 / (n2 - 1)
print("       x̄ =", round(xbar2, 4))
print("       Σx² − (Σx)²/n =", round(ss2, 4))
print("       s² =", round(s2_2, 4))
print("       s  =", round(s2_2 ** 0.5, 4))

# Kiểm: dựng một bộ dữ liệu có đúng các tổng đó (8 số) rồi gọi statistics
mau = [35, 15, 32, 18, 26, 24, 25, 25]
print("Kiểm: bộ mẫu", mau, " Σx =", sum(mau), " Σx² =", sum(v * v for v in mau))
print("      variance =", round(statistics.variance(mau), 4))</code></pre>
<div class="out">Câu a: x̄ = 25.0
       Σx² − (Σx)²/n = 5300 - 5000.0 = 300.0
       s² = 300.0 / 7 = 42.8571
       s  = 6.5465
Câu b: n = 9  Σx = 244  Σx² = 7236
       x̄ = 27.1111
       Σx² − (Σx)²/n = 620.8889
       s² = 77.6111
       s  = 8.8097
Kiểm: bộ mẫu [35, 15, 32, 18, 26, 24, 25, 25]  Σx = 200  Σx² = 5300
      variance = 42.8571</div>

<p><strong>Example 4 (outlier) — a timeout ruins the report.</strong> Seven normal requests take 210, 220, 230, 240, 250, 260, 270 ms. The eighth request times out at 3000 ms. Compare the summary quantities before and after (assumed numbers, an example for cuongthai.com).</p>
<p><em>Recognise the type:</em> "the effect of one large value" ⇒ compare x̄ with the median.</p>
<p>Before: Σx = 1680, n = 7 ⇒ x̄ = <strong>240</strong>; the median is the 4th number of the sorted list ⇒ <strong>240</strong>; range = 270 − 210 = 60.<br>
After: Σx = 1680 + 3000 = 4680, n = 8 ⇒ x̄ = 4680/8 = <strong>585</strong>. Median: n = 8 is even, the two middle numbers are 240 and 250 ⇒ (240 + 250)/2 = <strong>245</strong>. Range = 3000 − 210 = 2790; s rises from 21.6 to 976.01.</p>
<p>Conclusion: one broken request moves x̄ from 240 to 585 (no normal request takes 585 ms!) while the median moves only from 240 to 245. The table below shows that the bigger the outlier, the farther x̄ goes, while the median stays at 245.</p>
<pre><code class="language-python">import statistics

# Thời gian phản hồi (ms) của 7 request bình thường
tot = [210, 220, 230, 240, 250, 260, 270]
# Thêm một request bị timeout 3000 ms
co_ngoai_lai = tot + [3000]

for ten, d in [("7 request bình thường", tot), ("thêm 1 request timeout 3000 ms", co_ngoai_lai)]:
    print(ten + ":")
    print("  n =", len(d), " đã sắp:", sorted(d))
    print("  trung bình =", round(statistics.mean(d), 2))
    print("  trung vị   =", statistics.median(d))
    print("  khoảng biến thiên =", max(d) - min(d))
    print("  độ lệch chuẩn s   =", round(statistics.stdev(d), 2))

# Điều gì xảy ra nếu ngoại lai càng lớn?
print("Ngoại lai càng lớn:")
for big in [300, 3000, 30000, 300000]:
    d = tot + [big]
    print(f"  timeout = {big:&gt;6}   trung bình = {statistics.mean(d):&gt;9.2f}   trung vị = {statistics.median(d)}")</code></pre>
<div class="out">7 request bình thường:
  n = 7  đã sắp: [210, 220, 230, 240, 250, 260, 270]
  trung bình = 240
  trung vị   = 240
  khoảng biến thiên = 60
  độ lệch chuẩn s   = 21.6
thêm 1 request timeout 3000 ms:
  n = 8  đã sắp: [210, 220, 230, 240, 250, 260, 270, 3000]
  trung bình = 585
  trung vị   = 245.0
  khoảng biến thiên = 2790
  độ lệch chuẩn s   = 976.01
Ngoại lai càng lớn:
  timeout =    300   trung bình =    247.50   trung vị = 245.0
  timeout =   3000   trung bình =    585.00   trung vị = 245.0
  timeout =  30000   trung bình =   3960.00   trung vị = 245.0
  timeout = 300000   trung bình =  37710.00   trung vị = 245.0</div>

<h3>🐍 Check it with Python</h3>
<p>Every example above has its own program; the programs in sections 2, 4, 5, 6 and 7 let you <em>see</em> the ideas (two bubble-tea shops, exhaustive count for n − 1, simulation, the pvariance trap, Anscombe). One more program shows what sections 1 and 6 said in theory: <strong>the mean is the point that makes the sum of squared deviations smallest, the median is the point that makes the sum of absolute deviations smallest</strong>. To run it: save it as a file (for example <code>balance.py</code>), then <code>python3 balance.py</code> (Mac) or <code>py balance.py</code> (Windows).</p>
<pre><code class="language-python">import statistics

x = [12, 15, 11, 14, 13, 40]
xbar = statistics.mean(x)
med = statistics.median(x)
print("Dữ liệu:", x, " x̄ =", round(xbar, 4), " trung vị =", med)

# 1) Tổng độ lệch quanh x̄ luôn bằng 0
tong_lech = sum(v - xbar for v in x)
print("Σ(x − x̄) =", round(tong_lech, 10))

# 2) Thử mọi điểm c từ 10 đến 25, bước 0.5: c nào làm tổng bình phương nhỏ nhất?
tot_nhat_sq = None
tot_nhat_abs = None
c = 10.0
while c &lt;= 25.0:
    sq = sum((v - c) ** 2 for v in x)
    ab = sum(abs(v - c) for v in x)
    if tot_nhat_sq is None or sq &lt; tot_nhat_sq[1]:
        tot_nhat_sq = (c, sq)
    if tot_nhat_abs is None or ab &lt; tot_nhat_abs[1]:
        tot_nhat_abs = (c, ab)
    c += 0.5
print("Điểm c làm Σ(x − c)² nhỏ nhất (lưới 0.5):", tot_nhat_sq[0], "  gần x̄ =", round(xbar, 2))
print("Điểm c làm Σ|x − c| nhỏ nhất (lưới 0.5):", tot_nhat_abs[0], "  nằm trong đoạn giữa hai giá trị 13 và 14 (trung vị 13.5)")

# 3) Σ(x − μ)² = Σ(x − x̄)² + n(x̄ − μ)² với μ bất kỳ (thử μ = 20)
mu = 20
ve_trai = sum((v - mu) ** 2 for v in x)
ve_phai = sum((v - xbar) ** 2 for v in x) + len(x) * (xbar - mu) ** 2
print("Σ(x − 20)² =", round(ve_trai, 4), "   Σ(x − x̄)² + n(x̄ − 20)² =", round(ve_phai, 4))</code></pre>
<div class="out">Dữ liệu: [12, 15, 11, 14, 13, 40]  x̄ = 17.5  trung vị = 13.5
Σ(x − x̄) = 0.0
Điểm c làm Σ(x − c)² nhỏ nhất (lưới 0.5): 17.5   gần x̄ = 17.5
Điểm c làm Σ|x − c| nhỏ nhất (lưới 0.5): 13.0   nằm trong đoạn giữa hai giá trị 13 và 14 (trung vị 13.5)
Σ(x − 20)² = 655    Σ(x − x̄)² + n(x̄ − 20)² = 655.0</div>
<p>The data 12, 15, 11, 14, 13, 40 have x̄ = 17.5 and median 13.5. Scanning the point c: the sum of squares Σ(x − c)² is smallest exactly at c = 17.5 = x̄; the sum of absolute values Σ|x − c| is smallest for c between 13 and 14 (the grid prints the first one, 13.0), which is the zone around the median 13.5. The last line checks the key identity of section 4 with μ = 20: both sides equal 655. This is exactly why the mean is "dragged": it has to balance even the far-away weight 40.</p>

<h3>🎯 What the exam asks</h3>
<p><strong>(a) The question types of this part in PT/FE</strong> (taken from real exams, described qualitatively):</p>
<ul>
<li><strong>Sample median</strong> of a short unsorted list (n odd or even): the wrong options are the middle of the original list, or the mean, or one of the two middle numbers.</li>
<li><strong>Mode</strong> from a list or a frequency table (number of bedrooms, golf scores): the answer is the <em>value</em> that repeats most, the distractor is the frequency.</li>
<li><strong>Sample mean and sample variance</strong> of a few numbers (three to six), with 4–5 options containing the right mean but a wrong variance (divided by n, or the root forgotten, or one square missed).</li>
<li><strong>"Mean and standard deviation"</strong> of a probability table P(X): a chapter 3 type with a different formula (do not divide by n − 1). Tell them apart by whether the problem has a probability column.</li>
<li><strong>Mean and median from a stem-and-leaf diagram or frequency table</strong> (lesson 5.4); <strong>box plots and outliers</strong> (lesson 5.5).</li>
<li>Questions in chapters 6–8 give x̄ and s as data: <em>do not recompute them</em>, just use s with n − 1 degrees of freedom when reading the t table.</li>
<li>Concept questions on the <strong>effect of an outlier</strong> or a <strong>transformation</strong> (multiplying or adding a constant).</li>
</ul>
<p><strong>(b) Six multiple-choice questions in the style of the real exams</strong> (different numbers from the real exams; every answer is checked by <code>12-de.py</code>):</p>
<pre><code class="language-python">import statistics
from statistics import mean, median, variance, stdev, pvariance

print("Câu 1: trung vị")
d1 = [9.5, 7.0, 8.0, 12.5, 7.5, 10.0]
s1 = sorted(d1)
print("  đã sắp:", s1, " trung vị =", median(d1))
print("  hai giá trị giữa:", s1[2], s1[3], " | nếu quên sắp, lấy hai số giữa của dãy gốc:", (d1[2] + d1[3]) / 2, " | trung bình =", round(mean(d1), 4))

print("Câu 2: mode")
d2 = [2, 4, 4, 1, 3, 4, 2, 5]
print("  mode =", statistics.mode(d2), " trung bình =", mean(d2), " trung vị =", median(d2), " giá trị lặp thứ hai =", 2)

print("Câu 3: phương sai mẫu")
d3 = [5, 9, 12, 6, 8]
print("  x̄ =", mean(d3), " Σ(x − x̄)² =", sum((v - mean(d3)) ** 2 for v in d3))
print("  s² =", variance(d3), " σ² (chia N) =", pvariance(d3), " s =", round(stdev(d3), 4))

print("Câu 4: từ các tổng")
n, sx, sx2 = 10, 150, 2400
ss = sx2 - sx ** 2 / n
print("  Σx² − (Σx)²/n =", ss, " s² =", round(ss / (n - 1), 4), " s =", round((ss / (n - 1)) ** 0.5, 4))
print("  nếu chia n: s =", round((ss / n) ** 0.5, 4), " | quên chia, lấy căn SS:", round(ss ** 0.5, 4))

print("Câu 5: biến đổi y = 2x + 10 với x̄ = 50, s = 6")
print("  ȳ =", 2 * 50 + 10, " s_y =", 2 * 6, " s²_y =", (2 * 6) ** 2, " | nếu cộng 10 vào độ lệch: s =", 2 * 6 + 10)

print("Câu 6: Python")
d6 = [2, 4, 4, 4, 5, 5, 7, 9]
print("  variance =", round(variance(d6), 4), " pvariance =", pvariance(d6), " stdev =", round(stdev(d6), 4), " pstdev =", statistics.pstdev(d6))</code></pre>
<div class="out">Câu 1: trung vị
  đã sắp: [7.0, 7.5, 8.0, 9.5, 10.0, 12.5]  trung vị = 8.75
  hai giá trị giữa: 8.0 9.5  | nếu quên sắp, lấy hai số giữa của dãy gốc: 10.25  | trung bình = 9.0833
Câu 2: mode
  mode = 4  trung bình = 3.125  trung vị = 3.5  giá trị lặp thứ hai = 2
Câu 3: phương sai mẫu
  x̄ = 8  Σ(x − x̄)² = 30
  s² = 7.5  σ² (chia N) = 6  s = 2.7386
Câu 4: từ các tổng
  Σx² − (Σx)²/n = 150.0  s² = 16.6667  s = 4.0825
  nếu chia n: s = 3.873  | quên chia, lấy căn SS: 12.2474
Câu 5: biến đổi y = 2x + 10 với x̄ = 50, s = 6
  ȳ = 110  s_y = 12  s²_y = 144  | nếu cộng 10 vào độ lệch: s = 22
Câu 6: Python
  variance = 4.5714  pvariance = 4  stdev = 2.1381  pstdev = 2.0</div>
<p><strong>Question 1.</strong> The load times (seconds) of six pages: 9.5, 7.0, 8.0, 12.5, 7.5, 10.0. The sample median is ______.<br>
A. 8.0 &nbsp; B. 8.75 &nbsp; C. 9.0833 &nbsp; D. 10.25<br>
<strong>Answer B.</strong> Sort: 7.0, 7.5, 8.0, 9.5, 10.0, 12.5; n = 6 is even so average the two middle numbers: (8.0 + 9.5)/2 = 8.75. A is one of the two middle numbers (taking just one). C is the mean (54.5/6), not the median. D is the most tempting because it is (8.0 + 12.5)/2: the two numbers in the middle of the <em>unsorted</em> list.</p>
<p><strong>Question 2.</strong> The number of bugs found over 8 days: 2, 4, 4, 1, 3, 4, 2, 5. Find the mode.<br>
A. 2 &nbsp; B. 3.125 &nbsp; C. 3.5 &nbsp; D. 4<br>
<strong>Answer D.</strong> The number 4 occurs 3 times, the most. B is the mean (25/8), C is the median ((3 + 4)/2), A is the second most repeated value. The distractors tempt because the problem asks for "mode" while we are used to computing the mean first.</p>
<p><strong>Question 3.</strong> A sample consists of 5, 9, 12, 6, 8. The sample variance is ______.<br>
A. 30 &nbsp; B. 7.5 &nbsp; C. 6 &nbsp; D. 2.7386<br>
<strong>Answer B.</strong> x̄ = 40/5 = 8; deviations −3, 1, 4, −2, 0; squares 9, 1, 16, 4, 0 ⇒ 30; s² = 30/(5 − 1) = 7.5. A is the sum of squares (forgot to divide), C = 30/5 is the variance dividing by n (population), D = √7.5 is the standard deviation, not the variance. Keyword "sample variance".</p>
<p><strong>Question 4.</strong> Given n = 10, Σx = 150 and Σx² = 2400. The sample standard deviation is ______ (4 decimal places).<br>
A. 3.8730 &nbsp; B. 4.0825 &nbsp; C. 16.6667 &nbsp; D. 12.2474<br>
<strong>Answer B.</strong> (Σx)²/n = 22500/10 = 2250; sum of squared deviations = 2400 − 2250 = 150; s² = 150/9 = 16.6667; s = √16.6667 ≈ 4.0825. A = √(150/10) divides by n; C is s² (root not taken); D = √150 (forgot to divide).</p>
<p><strong>Question 5.</strong> The data x have x̄ = 50 and s = 6. Let y = 2x + 10. The mean and standard deviation of y are:<br>
A. ȳ = 110, s<sub>y</sub> = 22 &nbsp; B. ȳ = 110, s<sub>y</sub> = 12 &nbsp; C. ȳ = 100, s<sub>y</sub> = 12 &nbsp; D. ȳ = 110, s<sub>y</sub> = 6<br>
<strong>Answer B.</strong> ȳ = 2·50 + 10 = 110; s<sub>y</sub> = |2| · 6 = 12 (the constant 10 does not change the spread). A wrongly adds 10 to s; C forgets to add 10 to the mean; D forgets to multiply s by 2.</p>
<p><strong>Question 6.</strong> Run <code>statistics.variance([2, 4, 4, 4, 5, 5, 7, 9])</code>. The result (4 decimal places) is:<br>
A. 4.0000 &nbsp; B. 2.1381 &nbsp; C. 4.5714 &nbsp; D. 2.0000<br>
<strong>Answer C.</strong> The function <code>variance</code> is the sample variance: 32/7 ≈ 4.5714. A is <code>pvariance</code>; B is <code>stdev</code>; D is <code>pstdev</code>.</p>
<p><strong>(c) Quick tips and how to check yourself.</strong></p>
<ul>
<li>Variance ≥ 0 and standard deviation ≥ 0; a negative result is certainly wrong. s² = 0 only when all numbers are equal.</li>
<li>x̄ must lie between min and max; s is always smaller than the range (if s ≥ range it is certainly wrong). Use these two to catch a wrong digit.</li>
<li>Check that the deviations around x̄ add to 0 before squaring: it catches a wrong x̄ at once.</li>
<li>Big numbers: subtract a constant (section 3) and compute on small numbers.</li>
<li>Median: always write out the sorted list on paper.</li>
</ul>
<p><strong>(d) Frequent traps:</strong> forgetting n − 1 · confusing Σx² with (Σx)² · forgetting the square root when asked for the standard deviation · taking the middle of an unsorted list · giving the frequency as the mode · using <code>pvariance</code> for sample data · adding a constant to the standard deviation.</p>

<h3>How it is done at work</h3>
<p>When a real system gets millions of requests a day, nobody reads each log line; people look at a handful of summary numbers. Suppose cuongthai.com (assumed numbers) logged 200 requests: 180 normal requests around 120 ms and 20 slow requests around 1500 ms. The program below prints the summary numbers. The data are simulated, with a fixed <code>random.seed</code>:</p>
<pre><code class="language-python">import random
import statistics

random.seed(2911)
# 200 request: 180 cái bình thường (~120 ms), 20 cái chậm (~1500 ms) — dữ liệu mô phỏng
log = [random.gauss(120, 15) for _ in range(180)] + [random.gauss(1500, 200) for _ in range(20)]
random.shuffle(log)
p = statistics.quantiles(log, n=100)

print("n =", len(log), "request (mô phỏng)")
print("trung bình =", round(statistics.mean(log), 1), "ms")
print("trung vị   =", round(statistics.median(log), 1), "ms")
print("độ lệch chuẩn s =", round(statistics.stdev(log), 1), "ms")
print("phân vị 95 (p95) ≈", round(p[94], 1), "ms")
print("tỉ lệ request chậm (&gt; 500 ms) =", sum(1 for v in log if v &gt; 500) / len(log))</code></pre>
<div class="out">n = 200 request (mô phỏng)
trung bình = 261.7 ms
trung vị   = 124.0 ms
độ lệch chuẩn s = 423.7 ms
phân vị 95 (p95) ≈ 1525.0 ms
tỉ lệ request chậm (&gt; 500 ms) = 0.1</div>
<p>The median 124 ms says the typical user meets a fast page; the mean 261.7 ms is pulled to double by the 10% slow requests; s ≈ 423.7 ms is larger than the mean: a sign of a heavily skewed distribution. Engineers often also look at <strong>p95</strong> (95% of requests are faster than this; how percentiles are computed is in lesson 5.5), because what worries them is the people who meet a slow page. Real tools: Excel (<code>AVERAGE</code>, <code>MEDIAN</code>, <code>STDEV.S</code>), SQL (<code>AVG</code>, <code>STDDEV_SAMP</code>, <code>percentile_cont</code> in PostgreSQL), Python as above. When you write the function yourself in Node.js, watch the denominator:</p>
<pre><code class="language-javascript">// Hàm "tự viết" hay gặp trong code thật: dễ quên n − 1
const mean = (a) =&gt; a.reduce((s, v) =&gt; s + v, 0) / a.length;
const ss = (a) =&gt; { const m = mean(a); return a.reduce((s, v) =&gt; s + (v - m) ** 2, 0); };
const varianceSample = (a) =&gt; ss(a) / (a.length - 1);   // đúng: biến thể mẫu
const variancePop = (a) =&gt; ss(a) / a.length;            // tổng thể

const x = [12, 15, 11, 14, 13];
console.log("mean            =", mean(x));
console.log("variance (n-1)  =", varianceSample(x));
console.log("variance (N)    =", variancePop(x));
console.log("stdev (n-1)     =", Math.sqrt(varianceSample(x)).toFixed(4));</code></pre>
<div class="out">mean            = 13
variance (n-1)  = 2.5
variance (N)    = 2
stdev (n-1)     = 1.5811</div>
<p>The two functions differ only in one denominator (n − 1 versus N): 2.5 versus 2. In real code give them clear names (<code>varianceSample</code> or <code>variancePop</code>) and test with a data set you know. An example from later chapters: an A/B test comparing two groups uses the s of each group; a wrong denominator here is a wrong conclusion there. To learn more about outlier-resistant statistics (median, MAD, trimmed mean): the course <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-2-1-thong-ke-mo-ta">Statistics for Data Science, lesson 2.1</a>.</p>

<h3>The interviewer will ask</h3>
<ul>
<li><strong>"Why does the sample variance divide by n − 1?"</strong> Short answer: because x̄ is computed from the same sample, the sum of squares around x̄ is smaller than around the true μ; its expected value is (n − 1)σ², so dividing by n − 1 gives an unbiased estimator. You can add: the n deviations around x̄ add to 0, so only n − 1 degrees of freedom remain.</li>
<li><strong>"Mean 585 ms, median 245 ms — which number do you report?"</strong> Both, with a percentile (p95): the median for the typical experience, the mean for the total load, and say clearly that there are outliers/timeouts; check whether the timeouts are errors or the truth.</li>
<li><strong>"What does the library's std divide by?"</strong> You must read the documentation: Python <code>statistics.stdev</code> and pandas <code>std()</code> divide by n − 1, while NumPy <code>np.std</code> divides by n by default (you need <code>ddof=1</code>).</li>
</ul>

<h3>★ Advanced / outside the textbook (not examined)</h3>
<ul>
<li><strong>Rounding error when computing by machine.</strong> The shortcut formula is neat on paper but can fail on a computer when numbers are very large and differ little, because subtracting two large nearly equal numbers wipes out all significant digits. The program below uses the data 10<sup>9</sup> + 4, 10<sup>9</sup> + 7, 10<sup>9</sup> + 13, 10<sup>9</sup> + 16 (the true variance is 30): the shortcut formula in floating point returns 0.0! The Welford algorithm (updating the mean and the sum of squared deviations step by step) gives the right answer, and <code>statistics.variance</code> is also right because it uses exact arithmetic inside.</li>
</ul>
<pre><code class="language-python">import statistics

# Dữ liệu có "giá trị lớn nhưng chênh nhau ít": công thức tính nhanh trên máy tính có thể hỏng
x = [1e9 + 4, 1e9 + 7, 1e9 + 13, 1e9 + 16]
n = len(x)
dung = statistics.variance(x)
nhanh = (sum(v * v for v in x) - sum(x) ** 2 / n) / (n - 1)

# Thuật toán Welford: cập nhật dần, ổn định số
dem, tb, m2 = 0, 0.0, 0.0
for v in x:
    dem += 1
    d = v - tb
    tb += d / dem
    m2 += d * (v - tb)
welford = m2 / (dem - 1)

print("Đáp án đúng = 30 (vì dữ liệu chỉ là 1e9 cộng thêm 4, 7, 13, 16)")
print("statistics.variance        =", dung)
print("Công thức nhanh bằng float =", nhanh)
print("Welford                    =", welford)</code></pre>
<div class="out">Đáp án đúng = 30 (vì dữ liệu chỉ là 1e9 cộng thêm 4, 7, 13, 16)
statistics.variance        = 30.0
Công thức nhanh bằng float = 0.0
Welford                    = 30.0</div>
<ul>
<li><strong>s² is unbiased but s is slightly biased.</strong> The square root is a concave function, so the average of s is a little smaller than σ (Jensen's inequality). For small samples this bias is real but small; the textbook skips it.</li>
<li><strong>Chebyshev's inequality:</strong> for <em>any</em> data (bell-shaped or not), the proportion of numbers within x̄ ± k·s is at least 1 − 1/k² (k &gt; 1); for k = 2 that is at least 75%.</li>
<li><strong>Outlier-resistant statistics:</strong> the trimmed mean, the median absolute deviation (MAD), the IQR — see lesson 5.5 and the course <a href="/courses/statistics-data-science">Statistics for Data Science</a>.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>A web page loads in 8, 6, 10, 7, 9, 8 seconds (made-up numbers). <strong>On paper</strong>: compute n, Σx, x̄, median, mode, range.</li>
<li>Still on paper: the deviation table, Σ(x − x̄)², then s² and s (dividing by n − 1). Check again with the shortcut formula.</li>
<li>Also compute the variance if the six numbers are the <em>entire</em> population (divide by N) and compare with s².</li>
<li>Run <code>statistics.mean/median/mode/variance/stdev/pvariance</code> on the same data to compare.</li>
<li>Add one load that hung for 38 seconds to the data: what are the new x̄, median and s? Which number hardly changes?</li>
</ol>
<p><strong>Done when:</strong> you have x̄ = 8, median = 8, mode = 8, range = 4, s² = 2, s ≈ 1.4142, population variance ≈ 1.6667; after adding 38: x̄ ≈ 12.2857, median = 8, s ≈ 11.4122 (the program <code>13-thuc-hanh.py</code> prints exactly these numbers).</p></div>
<pre><code class="language-python">import statistics
from statistics import mean, median, variance, pvariance, stdev

x = [8, 6, 10, 7, 9, 8]            # thời gian tải trang (giây), ví dụ tự đặt
print("Bước 1 (tay): n =", len(x), " Σx =", sum(x), " x̄ =", mean(x))
print("  đã sắp:", sorted(x), " trung vị =", median(x), " mode =", statistics.mode(x), " range =", max(x) - min(x))
print("  Σ(x − x̄)² =", sum((v - mean(x)) ** 2 for v in x), " s² =", variance(x), " s =", round(stdev(x), 4))
print("Bước 3: pvariance =", round(pvariance(x), 4), " (chia 6, không phải 5)")

y = x + [38]                        # một lần tải bị treo 38 giây
print("Bước 5: thêm 38 -&gt; n =", len(y))
print("  x̄ =", round(mean(y), 4), " trung vị =", median(y), " s =", round(stdev(y), 4))</code></pre>
<div class="out">Bước 1 (tay): n = 6  Σx = 48  x̄ = 8
  đã sắp: [6, 7, 8, 8, 9, 10]  trung vị = 8.0  mode = 8  range = 4
  Σ(x − x̄)² = 10  s² = 2  s = 1.4142
Bước 3: pvariance = 1.6667  (chia 6, không phải 5)
Bước 5: thêm 38 -&gt; n = 7
  x̄ = 12.2857  trung vị = 8  s = 11.4122</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">sample mean, x̄</span><span class="v">Σx<sub>i</sub> / n; the balance point of the data.</span></div>
<div class="kv"><span class="k">median</span><span class="v">the middle number after sorting; for even n, the average of the two middle numbers.</span></div>
<div class="kv"><span class="k">mode</span><span class="v">the value that occurs most often; there may be none or several.</span></div>
<div class="kv"><span class="k">range</span><span class="v">the largest number minus the smallest.</span></div>
<div class="kv"><span class="k">sample variance, s²</span><span class="v">Σ(x<sub>i</sub> − x̄)² / (n − 1).</span></div>
<div class="kv"><span class="k">standard deviation, s</span><span class="v">the square root of the variance; same unit as the data.</span></div>
<div class="kv"><span class="k">degrees of freedom, n − 1</span><span class="v">the number of deviations still "free" after x̄ is fixed.</span></div>
<div class="kv"><span class="k">outlier</span><span class="v">a value far from most of the data; it drags x̄ and s strongly and hardly touches the median.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>x̄ = Σx/n is the balance point; Σ(x − x̄) = 0 always holds. The median needs <strong>sorting first</strong>; for even n take the average of the two middle numbers.</li>
<li>s² = Σ(x − x̄)²/(n − 1) and s = √s²; the quick way: (Σx² − (Σx)²/n)/(n − 1). Do not confuse Σx² with (Σx)².</li>
<li>We divide by n − 1 because x̄ sits closer to the data than μ, so dividing by n runs low; proved by the exhaustive count (1/3 versus 2/3) and by simulation.</li>
<li>Adding a constant does not change s; multiplying by a multiplies s by |a| and s² by a².</li>
<li>An outlier drags x̄, s and the range; the median and mode hardly move. Always look at a graph together with the summary numbers (Anscombe 1973).</li>
<li>Python: <code>variance</code>/<code>stdev</code> are sample, <code>pvariance</code>/<code>pstdev</code> are population; test every tool with the set 1, 2, 3, 4, 5.</li>
</ul>
<p>Next: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-4-than-la-histogram">lesson 5.4 — stem-and-leaf, frequency tables and histograms</a>. Practise exams: <a href="/exam?course=MAS291">the MAS291 exam room</a>.</p>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Python — the statistics module</span><span class="lc-sub">Official documentation of mean, median, mode, variance, pvariance, stdev, pstdev.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Bessel%27s_correction" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Bessel's correction (Wikipedia)</span><span class="lc-sub">Why divide by n − 1: the full proof and several ways to explain it.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Anscombe%27s_quartet" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Anscombe's quartet (Wikipedia)</span><span class="lc-sub">Four data sets with the same summary numbers but very different graphs; look at the pictures.</span></span>
</a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-2-1-thong-ke-mo-ta">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Outlier-resistant descriptive statistics (Statistics for DS course, lesson 2.1)</span><span class="lc-sub">Median, IQR, MAD, trimmed mean: go deeper when the data have outliers.</span></span>
</a>
<a class="link-card" href="/exam?course=MAS291">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">MAS291 exam room</span><span class="lc-sub">Practise real PT and FE papers with answers to compare.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 5 · Bài 5.3 · Montgomery mục 6.1 — Tóm tắt số của dữ liệu (Numerical Summaries of Data)</span>
<h2>Tóm tắt số bằng tay: một cột số dài thu về vài con số — trung bình, phương sai, độ lệch chuẩn — và vì sao chia cho n − 1</h2>
<p class="lead">Bạn có 200 con số thời gian phản hồi của một API. Không ai đọc nổi 200 số; người ta hỏi hai câu: "thường thì bao nhiêu?" (tâm) và "dao động nhiều không?" (độ phân tán). Bài này dạy cách trả lời bằng tay, từng bước: trung bình x̄, trung vị, mode, khoảng biến thiên, rồi phương sai s² và độ lệch chuẩn s. Bạn sẽ hiểu <strong>vì sao s² chia cho n − 1 chứ không phải n</strong> (chứng minh được bằng mô phỏng), vì sao một số ngoại lai kéo trung bình đi xa mà trung vị đứng yên, và cái bẫy <code>variance</code> với <code>pvariance</code> của Python. Học xong, mọi câu "tính sample mean / median / mode / variance / standard deviation" của PT và FE đều làm được trong vài phút và tự kiểm bằng Python.</p>
<div class="callout ok"><strong>Phần này ứng với:</strong> Montgomery &amp; Runger mục <strong>6.1</strong> "Numerical Summaries of Data" (tóm tắt số của dữ liệu — bản nào cũng là mục đầu của chương Descriptive Statistics), FLM <strong>Chương 6 giáo trình (buổi 27–30)</strong>, CLO5. Trên web, chương này đánh số là Chương 5 nên bài là 5.3. Bài nối tiếp: tổng thể và mẫu, ký hiệu Σ ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-tong-the-mau">bài 1.1</a>; kỳ vọng và phương sai của biến ngẫu nhiên ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-4-ky-vong-phuong-sai">bài 3.4</a> (chú ý: ở đó là phương sai của <em>phân phối</em>, ở đây là phương sai của <em>dữ liệu</em>). Bạn đã xem bản tóm tắt công thức ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-thong-ke-mo-ta">video 5.1</a>; bài này đi sâu: trực giác, chứng minh, ví dụ tính tay, Python và dạng đề. <strong>Không dạy ở đây:</strong> thân-lá, bảng tần số, histogram (xem <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-4-than-la-histogram">bài 5.4</a>), tứ phân vị, box plot, quy tắc ngoại lai 1.5·IQR (xem <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-5-tu-phan-vi-box-plot">bài 5.5</a>). Ký hiệu theo Montgomery: biến thể mẫu là <strong>s²</strong>, của tổng thể là <strong>σ²</strong>.</div>

<h3>0. Đọc ký hiệu và từ khoá trước khi vào bài</h3>
<p>Bạn sợ ký hiệu? Mỗi ký hiệu dưới đây chỉ là một cách viết tắt của một câu tiếng Việt thường. Đọc to từng dòng một lần.</p>
<div class="kv-grid">
<div class="kv"><span class="k">x<sub>1</sub>, x<sub>2</sub>, …, x<sub>n</sub> (n quan sát)</span><span class="v">n con số của mẫu. "x<sub>i</sub>" đọc là "x chỉ số i": số thứ i trong danh sách. n là <em>bao nhiêu số</em>.</span></div>
<div class="kv"><span class="k">Σ (xích-ma)</span><span class="v">"cộng hết lại". Σ x<sub>i</sub> = x<sub>1</sub> + x<sub>2</sub> + … + x<sub>n</sub>. Σ x<sub>i</sub>² = bình phương <em>từng</em> số rồi cộng lại (khác hẳn (Σ x<sub>i</sub>)² = cộng rồi mới bình phương).</span></div>
<div class="kv"><span class="k">x̄ (đọc "x gạch")</span><span class="v">trung bình mẫu (sample mean) = Σ x<sub>i</sub> / n.</span></div>
<div class="kv"><span class="k">s², s</span><span class="v">phương sai mẫu (sample variance) và độ lệch chuẩn mẫu (sample standard deviation), chia cho n − 1.</span></div>
<div class="kv"><span class="k">μ, σ², σ, N</span><span class="v">cùng ý nhưng cho <em>cả tổng thể</em> (population): trung bình, phương sai, độ lệch chuẩn của tổng thể, N là số phần tử của tổng thể. Chữ Hy Lạp = tổng thể, chữ Latin = mẫu.</span></div>
<div class="kv"><span class="k">x<sub>i</sub> − x̄ (độ lệch — deviation)</span><span class="v">số i cách trung bình bao xa, có dấu: âm nếu nhỏ hơn trung bình, dương nếu lớn hơn.</span></div>
<div class="kv"><span class="k">median / mode / range</span><span class="v">trung vị (số ở giữa) / mode (số xuất hiện nhiều nhất) / khoảng biến thiên (số lớn nhất trừ số nhỏ nhất).</span></div>
<div class="kv"><span class="k">outlier (ngoại lai)</span><span class="v">giá trị nằm xa hẳn phần lớn dữ liệu (một request timeout, một lần nhập sai số).</span></div>
</div>
<p><strong>Từ khoá tiếng Anh trong đề báo hiệu dạng bài:</strong> "<em>sample</em> mean / variance / standard deviation" (của mẫu: chia n − 1) · "<em>population</em> variance" hoặc "variance of <em>all</em> …" (của tổng thể: chia N) · "median" (số giữa SAU KHI SẮP XẾP) · "mode" (giá trị lặp nhiều nhất) · "range" (max − min) · "<em>find the mean and standard deviation of the random variable X</em>" cho bảng xác suất P(X = x) (đây là bài 3.4, không phải bài này) · "sample mean of these data" kèm một dãy số (bài này).</p>

<h3>1. Ba "tâm": trung bình, trung vị, mode</h3>
<div class="formula"><span class="lbl">Trung bình mẫu (sample mean)</span>x̄ = (x<sub>1</sub> + x<sub>2</sub> + … + x<sub>n</sub>) / n = (Σ x<sub>i</sub>) / n</div>
<ul>
<li><strong>x<sub>i</sub></strong>: số thứ i của mẫu; <strong>n</strong>: số quan sát; <strong>Σ</strong>: cộng từ i = 1 đến i = n.</li>
<li>Dùng khi dữ liệu là số và bạn muốn "mức điển hình theo kiểu chia đều". Không cần sắp xếp.</li>
</ul>
<p><strong>Trực giác — cái bập bênh.</strong> Đặt n quả cân bằng nhau trên một thanh thước tại các vị trí x<sub>1</sub>, …, x<sub>n</sub>. Điểm đặt trụ để thanh nằm thăng bằng chính là x̄. Quả cân nào xa trụ thì "đòn bẩy" dài hơn, nên một quả cân ở rất xa kéo trụ về phía nó. Đó là lý do trung bình nhạy với ngoại lai (mục 6). Hệ quả đáng nhớ: <strong>tổng các độ lệch quanh x̄ luôn bằng 0</strong>, Σ(x<sub>i</sub> − x̄) = 0 — phần lệch phải cân đúng phần lệch trái.</p>
<p><strong>Liên tưởng đời thường.</strong> Điểm trung bình môn của bạn cùng bàn trong học kỳ; tiền điện trung bình một phòng ký túc xá một tháng. Cả hai là "chia đều tổng cho mọi người".</p>
<div class="formula"><span class="lbl">Trung vị mẫu (sample median)</span>Sắp xếp tăng dần: x<sub>(1)</sub> ≤ x<sub>(2)</sub> ≤ … ≤ x<sub>(n)</sub><br>n lẻ: median = x<sub>((n+1)/2)</sub> (số ở chính giữa)<br>n chẵn: median = (x<sub>(n/2)</sub> + x<sub>(n/2 + 1)</sub>) / 2 (trung bình hai số giữa)</div>
<ul>
<li><strong>x<sub>(k)</sub></strong>: số đứng thứ k <em>sau khi đã sắp xếp</em> (dấu ngoặc ở chỉ số báo "đã sắp").</li>
<li>Dùng khi muốn mức điển hình mà không bị ngoại lai kéo lệch. Có thể là một số không hề có trong dữ liệu (khi n chẵn).</li>
</ul>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Sắp xếp</span><span class="lz-d">Từ nhỏ đến lớn. Bước hay bị bỏ quên nhất.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đếm n</span><span class="lz-d">n lẻ → có đúng một số ở giữa; n chẵn → có hai số giữa.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Lấy số giữa</span><span class="lz-d">Vị trí (n + 1)/2 nếu n lẻ; hai vị trí n/2 và n/2 + 1 nếu n chẵn.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">n chẵn: lấy trung bình</span><span class="lz-d">Cộng hai số giữa rồi chia 2. Đáp án có thể không nằm trong dữ liệu.</span></div>
</div>
<p><strong>Mode (yếu vị)</strong> là giá trị xuất hiện nhiều lần nhất; có thể có hai mode (bimodal), nhiều mode, hoặc không có mode thật nếu mọi giá trị chỉ xuất hiện một lần. Nó là cách duy nhất để "tìm tâm" của dữ liệu không phải số (màu áo, loại lỗi hay gặp nhất trong log).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — lấy "số ở giữa" của dãy chưa sắp xếp.</strong> Dữ liệu 9.5, 7.0, 8.0, 12.5, 7.5, 10.0: hai số đứng giữa dãy gốc là 8.0 và 12.5 (trung bình 10.25), nhưng trung vị thật là 8.75 sau khi sắp. Phương án nhiễu của đề thường chính là con số "chưa sắp". Ngoài ra, với bảng tần số, <em>mode là giá trị</em> (ví dụ "3 phòng ngủ"), không phải số lần (140 căn).</p></div>

<h3>2. Đo độ phân tán: từ khoảng biến thiên đến phương sai và độ lệch chuẩn</h3>
<p>Hai quán trà sữa gần trường, mỗi quán ghi thời gian chờ của 5 khách (phút): quán A: 4, 5, 5, 5, 6; quán B: 1, 2, 5, 8, 9. Cả hai có trung bình 5 phút và trung vị 5 phút, nhưng đi quán B bạn có thể chờ 1 phút hoặc 9 phút. <strong>Chỉ cho "tâm" là chưa đủ, cần thêm một con số cho độ dao động.</strong></p>
<div class="formula"><span class="lbl">Khoảng biến thiên mẫu (sample range)</span>r = x<sub>max</sub> − x<sub>min</sub></div>
<p>Đơn giản nhưng thô: chỉ dùng hai số (lớn nhất, nhỏ nhất), mọi số ở giữa bị bỏ qua và một ngoại lai làm nó phình ra. Ta muốn một thước đo dùng <em>mọi</em> số. Ý tự nhiên: đo mỗi số cách trung bình bao xa rồi lấy "mức xa điển hình". Nhưng cộng thẳng các độ lệch thì ra 0 (cân bập bênh!). Có hai cách chống triệt tiêu: bỏ dấu (trị tuyệt đối) hoặc bình phương. Thống kê chọn bình phương vì dễ tính đạo hàm, dễ cộng (phương sai của tổng độc lập bằng tổng phương sai — bài 3.4) và là nền của hồi quy sau này.</p>
<div class="formula"><span class="lbl">Phương sai mẫu (sample variance)</span>s² = Σ (x<sub>i</sub> − x̄)² / (n − 1)</div>
<div class="formula"><span class="lbl">Độ lệch chuẩn mẫu (sample standard deviation)</span>s = √(s²)</div>
<ul>
<li><strong>x<sub>i</sub> − x̄</strong>: độ lệch của số thứ i so với trung bình. <strong>(x<sub>i</sub> − x̄)²</strong>: bình phương độ lệch (luôn ≥ 0).</li>
<li><strong>Σ (x<sub>i</sub> − x̄)²</strong>: tổng bình phương độ lệch (viết tắt SS hay S<sub>xx</sub> ở chương hồi quy sau này).</li>
<li><strong>n − 1</strong>: số bậc tự do (degrees of freedom) — lý do ở mục 4. <strong>s</strong> có cùng đơn vị với dữ liệu, còn s² có đơn vị bình phương (ms², phút²).</li>
<li>Điều kiện: n ≥ 2 (n = 1 thì không có độ phân tán để đo, công thức thành 0/0). s² = 0 khi và chỉ khi mọi số bằng nhau.</li>
</ul>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tính x̄</span><span class="lz-d">Cộng hết rồi chia n.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Lấy từng độ lệch</span><span class="lz-d">x<sub>i</sub> − x̄ cho mỗi số. Kiểm: cộng lại phải ra 0.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Bình phương rồi cộng</span><span class="lz-d">Ra tổng bình phương Σ(x<sub>i</sub> − x̄)².</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chia cho n − 1</span><span class="lz-d">Ra s². (Không chia n!)</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Khai căn</span><span class="lz-d">Ra s, cùng đơn vị với dữ liệu.</span></div>
</div>
<p>Kết quả cho hai quán trà sữa (chương trình dưới đây): cùng x̄ = 5, cùng trung vị 5, nhưng quán A có s ≈ 0.7071 phút còn quán B có s ≈ 3.5355 phút. Một con số s đã nói lên điều mà trung bình che đi. Tập đề tài dự án cuối khoá của bạn cũng nên báo cáo cả tâm lẫn phân tán.</p>
<pre><code class="language-python">import statistics

# Hai quán trà sữa gần trường: thời gian chờ (phút) của 5 khách mỗi quán — ví dụ tự đặt
a = [4, 5, 5, 5, 6]
b = [1, 2, 5, 8, 9]
for ten, d in [("Quán A", a), ("Quán B", b)]:
    print(f"{ten}: x̄ = {statistics.mean(d)}  trung vị = {statistics.median(d)}  range = {max(d) - min(d)}  s² = {statistics.variance(d)}  s = {statistics.stdev(d):.4f}")

# Bộ kiểm máy tính cầm tay: nhập 1, 2, 3, 4, 5 thì máy phải ra đúng các số này
k = [1, 2, 3, 4, 5]
print("Bộ kiểm máy tính 1..5: x̄ =", statistics.mean(k), " s (chia n − 1) =", round(statistics.stdev(k), 4), " σ (chia n) =", round(statistics.pstdev(k), 4))</code></pre>
<div class="out">Quán A: x̄ = 5  trung vị = 5  range = 2  s² = 0.5  s = 0.7071
Quán B: x̄ = 5  trung vị = 5  range = 8  s² = 12.5  s = 3.5355
Bộ kiểm máy tính 1..5: x̄ = 3  s (chia n − 1) = 1.5811  σ (chia n) = 1.4142</div>
<p><strong>Nếu… thì sao?</strong> Nếu cộng thêm 100 vào mọi số thì x̄ tăng 100 nhưng mọi độ lệch giữ nguyên, nên s không đổi. Nếu nhân mọi số với 2 thì mọi độ lệch nhân 2, s nhân 2, s² nhân 4 (xem chương trình ở mục 5). Nếu tất cả số bằng nhau thì s = 0.</p>

<h3>3. Công thức tính nhanh (shortcut) và cách chứng minh</h3>
<p>Tính x̄ với số lẻ như 7.6667 rồi trừ từng số thì dễ sai số làm tròn. Montgomery đưa công thức không cần x̄ ở giữa chừng:</p>
<div class="formula"><span class="lbl">Công thức tính nhanh</span>s² = ( Σ x<sub>i</sub>² − (Σ x<sub>i</sub>)² / n ) / (n − 1)</div>
<ul>
<li><strong>Σ x<sub>i</sub>²</strong>: bình phương <em>từng</em> số rồi cộng. <strong>(Σ x<sub>i</sub>)²</strong>: cộng hết rồi mới bình phương. Hai số này khác nhau!</li>
<li>Điều kiện: dùng được cho mọi dữ liệu, kết quả đúng bằng định nghĩa. Bạn chỉ cần ba con số n, Σx, Σx² — rất hợp khi đề cho sẵn các tổng.</li>
</ul>
<p><strong>Vì sao đúng (ba dòng).</strong> Khai triển (x<sub>i</sub> − x̄)² = x<sub>i</sub>² − 2x̄·x<sub>i</sub> + x̄². Cộng cho i = 1…n: Σx<sub>i</sub>² − 2x̄·Σx<sub>i</sub> + n·x̄². Vì Σx<sub>i</sub> = n·x̄ nên số hạng giữa là −2n·x̄², gộp với n·x̄² còn lại <strong>Σx<sub>i</sub>² − n·x̄²</strong>; và n·x̄² = n·(Σx<sub>i</sub>/n)² = (Σx<sub>i</sub>)²/n. Đó là công thức tính nhanh. Nhìn lại cũng thấy một điều thú vị: Σx<sub>i</sub>² − n·x̄² không bao giờ âm, nên <em>phương sai không bao giờ âm</em> — nếu bạn tính ra số âm thì chắc chắn đã sai.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhầm Σx² với (Σx)².</strong> Đây là lỗi số 1 khi dùng công thức nhanh. Kiểm bằng ước lượng độ lớn: với dữ liệu trải từ 11 đến 20 mà bạn tính ra s² cỡ hàng nghìn là chắc chắn sai (s² của dữ liệu hẹp như thế chỉ cỡ vài chục). Ví dụ 2 bên dưới cho thấy con số vô lý 1350.</p></div>
<div class="callout ok"><strong>Mẹo giảm số:</strong> trừ cùng một hằng số c khỏi mọi số (ví dụ đưa 1013, 1017, 1011 về 13, 17, 11 bằng cách trừ 1000) không làm đổi s², vì mọi độ lệch giữ nguyên. Tính s² trên số nhỏ, nhưng x̄ phải cộng c trở lại.</div>

<h3>4. Vì sao chia cho n − 1 chứ không phải n?</h3>
<p>Tổng thể có phương sai σ² = Σ(x − μ)²/N: chia đúng N. Vậy tự nhiên là mẫu cũng chia n. Sao Montgomery chia n − 1? Câu trả lời đầy đủ: <strong>nếu chia n, phương sai mẫu trung bình ra nhỏ hơn σ² thật; chia n − 1 thì "trung bình ra đúng"</strong>. Ta xem ba lớp giải thích, từ trực giác đến con số.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bậc tự do</div><div class="lz-nsub">Khi đã biết x̄, n độ lệch phải cộng ra 0, nên chỉ n − 1 độ lệch "tự do", độ lệch cuối bị ép. Ví dụ n = 3, x̄ = 10, đã có 8 và 9 thì số thứ ba buộc là 13.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">x̄ nằm gần dữ liệu hơn μ</div><div class="lz-nsub">x̄ được rút ra từ chính mẫu nên là điểm làm tổng bình phương độ lệch nhỏ nhất. Đo quanh x̄ luôn cho tổng nhỏ hơn đo quanh μ thật, nên phải "bù" lại.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Đếm vét cạn và mô phỏng</div><div class="lz-nsub">Tổng thể {1, 2, 3}: liệt kê mọi mẫu cỡ 2 rồi lấy trung bình. Chia n ra 1/3, chia n − 1 ra 2/3 đúng bằng σ². Mô phỏng 20000 mẫu cho cùng kết luận.</div></div></div>
</div>
<p><strong>Lớp 2, chứng minh gọn.</strong> Lấy μ là trung bình thật của tổng thể. Khai triển x<sub>i</sub> − μ = (x<sub>i</sub> − x̄) + (x̄ − μ), bình phương và cộng, số hạng chéo bằng 2(x̄ − μ)·Σ(x<sub>i</sub> − x̄) = 0, nên:</p>
<div class="formula"><span class="lbl">Đẳng thức then chốt</span>Σ (x<sub>i</sub> − μ)² = Σ (x<sub>i</sub> − x̄)² + n · (x̄ − μ)²</div>
<p>Lấy kỳ vọng hai vế. Vế trái: mỗi (x<sub>i</sub> − μ)² có kỳ vọng σ², cộng n số nên được nσ². Ở vế phải, n·(x̄ − μ)² có kỳ vọng n · V(x̄) = n · σ²/n = σ² (dùng sẵn kết quả V(x̄) = σ²/n sẽ chứng minh ở Chương 6, phần phân phối mẫu của x̄). Do đó E[Σ(x<sub>i</sub> − x̄)²] = nσ² − σ² = <strong>(n − 1)σ²</strong>. Muốn trung bình ra đúng σ² thì phải chia tổng cho n − 1. Gọi là <em>hiệu chỉnh Bessel</em>, và bản chất là "ước lượng không chệch" (unbiased) mà bạn sẽ gặp lại ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-3-uoc-luong-diem">bài 6.3 (ước lượng điểm)</a>.</p>
<p><strong>Lớp 3, xem tận mắt.</strong> Chương trình sau liệt kê cả 9 mẫu cỡ 2 (có hoàn lại) từ tổng thể {1, 2, 3} với phân số chính xác, không làm tròn.</p>
<pre><code class="language-python">from fractions import Fraction
from itertools import product

# Tổng thể nhỏ xíu: ba giá trị 1, 2, 3 (N = 3). Mẫu cỡ n = 2, lấy có hoàn lại.
tong_the = [1, 2, 3]
N = len(tong_the)
mu = Fraction(sum(tong_the), N)
sigma2 = sum((Fraction(v) - mu) ** 2 for v in tong_the) / N
print("Tổng thể:", tong_the, " μ =", mu, " σ² = Σ(x − μ)²/N =", sigma2)

mau_list = list(product(tong_the, repeat=2))
print("Số mẫu có thứ tự:", len(mau_list))

tong_chia_n = Fraction(0)
tong_chia_n1 = Fraction(0)
for m in mau_list:
    xb = Fraction(sum(m), 2)
    ss = sum((Fraction(v) - xb) ** 2 for v in m)
    tong_chia_n += ss / 2
    tong_chia_n1 += ss / 1
    print("  mẫu", m, " x̄ =", xb, " Σ(x − x̄)² =", ss, " chia n:", ss / 2, " chia n−1:", ss / 1)

tb_n = tong_chia_n / len(mau_list)
tb_n1 = tong_chia_n1 / len(mau_list)
print("Trung bình của 9 giá trị khi chia n     =", tb_n, "  (so với σ² =", sigma2, ")")
print("Trung bình của 9 giá trị khi chia n − 1 =", tb_n1, "  (so với σ² =", sigma2, ")")
print("Tỉ số chia n / σ² =", tb_n / sigma2, " = (n − 1)/n với n = 2")</code></pre>
<div class="out">Tổng thể: [1, 2, 3]  μ = 2  σ² = Σ(x − μ)²/N = 2/3
Số mẫu có thứ tự: 9
  mẫu (1, 1)  x̄ = 1  Σ(x − x̄)² = 0  chia n: 0  chia n−1: 0
  mẫu (1, 2)  x̄ = 3/2  Σ(x − x̄)² = 1/2  chia n: 1/4  chia n−1: 1/2
  mẫu (1, 3)  x̄ = 2  Σ(x − x̄)² = 2  chia n: 1  chia n−1: 2
  mẫu (2, 1)  x̄ = 3/2  Σ(x − x̄)² = 1/2  chia n: 1/4  chia n−1: 1/2
  mẫu (2, 2)  x̄ = 2  Σ(x − x̄)² = 0  chia n: 0  chia n−1: 0
  mẫu (2, 3)  x̄ = 5/2  Σ(x − x̄)² = 1/2  chia n: 1/4  chia n−1: 1/2
  mẫu (3, 1)  x̄ = 2  Σ(x − x̄)² = 2  chia n: 1  chia n−1: 2
  mẫu (3, 2)  x̄ = 5/2  Σ(x − x̄)² = 1/2  chia n: 1/4  chia n−1: 1/2
  mẫu (3, 3)  x̄ = 3  Σ(x − x̄)² = 0  chia n: 0  chia n−1: 0
Trung bình của 9 giá trị khi chia n     = 1/3   (so với σ² = 2/3 )
Trung bình của 9 giá trị khi chia n − 1 = 2/3   (so với σ² = 2/3 )
Tỉ số chia n / σ² = 1/2  = (n − 1)/n với n = 2</div>
<p>σ² thật = 2/3. Chia cho n = 2 cho trung bình 1/3 (chỉ bằng một nửa, đúng (n − 1)/n = 1/2); chia cho n − 1 = 1 cho trung bình 2/3 đúng bằng σ². Bây giờ thử với mẫu lớn hơn và tổng thể chuẩn có σ² = 100, mô phỏng 20000 mẫu cho mỗi cỡ n (có <code>random.seed</code> cố định nên chạy lại ra đúng số này):</p>
<pre><code class="language-python">import random
import statistics

random.seed(291)
mu, sigma = 50, 10          # tổng thể chuẩn, σ² thật = 100
LAN = 20000

print("Tổng thể: μ = 50, σ = 10, σ² thật = 100.  Mỗi dòng: 20000 mẫu.")
print(" n   TB(chia n)   TB(chia n−1)   (n−1)/n × 100")
for n in [2, 3, 5, 10, 30]:
    tong_n = 0.0
    tong_n1 = 0.0
    for _ in range(LAN):
        m = [random.gauss(mu, sigma) for _ in range(n)]
        xb = sum(m) / n
        ss = sum((v - xb) ** 2 for v in m)
        tong_n += ss / n
        tong_n1 += ss / (n - 1)
    print(f"{n:&gt;2}   {tong_n / LAN:&gt;10.2f}   {tong_n1 / LAN:&gt;12.2f}   {(n - 1) / n * 100:&gt;12.1f}")</code></pre>
<div class="out">Tổng thể: μ = 50, σ = 10, σ² thật = 100.  Mỗi dòng: 20000 mẫu.
 n   TB(chia n)   TB(chia n−1)   (n−1)/n × 100
 2        49.75          99.51           50.0
 3        67.66         101.49           66.7
 5        80.25         100.31           80.0
10        90.87         100.97           90.0
30        96.82         100.16           96.7</div>
<p>Nhìn cột "chia n": n = 2 ra khoảng 50 (một nửa của 100), n = 5 ra khoảng 80, n = 30 ra khoảng 97, đúng bằng 100 × (n − 1)/n (cột cuối). Cột "chia n − 1" lúc nào cũng quanh 100. Dao động nhỏ quanh 100 (99.51; 101.49…) là sai số ngẫu nhiên của mô phỏng, không phải thiên lệch. <strong>Nếu… thì sao?</strong> n càng lớn thì n − 1 ≈ n và hai cách gần như trùng nhau (n = 30 chênh chừng 3%); đó là lý do bài toán có mẫu rất lớn đáp số ít nhạy với việc chia n hay n − 1. Còn n = 1 thì không có s² (chia cho 0), Python <code>statistics.variance([5])</code> báo lỗi (xem mục 7). Nếu bạn <em>biết trước</em> μ thật (hiếm), thì dùng Σ(x<sub>i</sub> − μ)²/n là đúng, vì khi đó không "tiêu" mất một bậc tự do vào x̄.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chia N cho dữ liệu mẫu.</strong> Đề viết "a sample of …" thì chia n − 1. Chỉ khi đề nói rõ dữ liệu là <em>toàn bộ</em> tổng thể ("all 8 employees of the company", "population variance") thì mới chia N. Trong cùng một đề, phương án nhiễu thường là kết quả chia sai mẫu số.</p></div>

<h3>5. Độ lệch chuẩn nên hiểu thế nào?</h3>
<p>Về bản chất, s là "mức lệch điển hình của một số so với trung bình": căn bậc hai của (gần như) trung bình bình phương độ lệch. Khai căn đưa đơn vị về lại như dữ liệu, nên nói "thời gian phản hồi có trung bình 13 ms và độ lệch chuẩn 1.58 ms" thì ai nghe cũng hình dung được; còn "phương sai 2.5 ms²" thì khó hình dung (ms² là gì?). Vì vậy báo cáo thường dùng s, còn các công thức bên trong thường dùng s².</p>
<p><strong>Cách đọc nhanh:</strong> nếu histogram có dạng chuông (đối xứng, một đỉnh), khoảng x̄ ± 1s chứa chừng hai phần ba dữ liệu, x̄ ± 2s chừng 95%, x̄ ± 3s gần như tất cả. Con số chính xác của <em>phân phối chuẩn</em> in ở chương trình dưới (0.6827; 0.9545; 0.9973), nên gọi là quy tắc 68–95–99.7. Đây là quy tắc kinh nghiệm cho dữ liệu hình chuông, không đúng cho mọi dữ liệu. Chương trình cũng kiểm các phép đổi đơn vị: cộng hằng số không đổi s; nhân với a thì s nhân |a|, s² nhân a².</p>
<div class="formula"><span class="lbl">Biến đổi tuyến tính y = a·x + b</span>ȳ = a·x̄ + b<br>s<sub>y</sub> = |a| · s<sub>x</sub><br>s<sub>y</sub>² = a² · s<sub>x</sub>²</div>
<ul>
<li><strong>a</strong>: hệ số nhân (đổi đơn vị, đổi thang); <strong>b</strong>: hằng số cộng thêm (dịch gốc). <strong>|a|</strong>: giá trị tuyệt đối của a (s không âm).</li>
<li>Hằng số b <em>không</em> làm đổi độ phân tán; chỉ hệ số nhân a mới đổi. Lỗi hay gặp: cộng luôn b vào s.</li>
</ul>
<pre><code class="language-python">import statistics
from statistics import NormalDist

x = [12, 15, 11, 14, 13]            # đơn vị ms
print("Gốc (ms):          x̄ =", statistics.mean(x), " s =", round(statistics.stdev(x), 4), " s² =", statistics.variance(x))

y = [v + 100 for v in x]            # cộng 100 vào mọi số
print("Cộng 100:          x̄ =", statistics.mean(y), " s =", round(statistics.stdev(y), 4), " s² =", statistics.variance(y))

z = [v * 2 for v in x]              # nhân 2
print("Nhân 2:            x̄ =", statistics.mean(z), " s =", round(statistics.stdev(z), 4), " s² =", statistics.variance(z))

w = [2 * v + 10 for v in x]         # nhân 2 rồi cộng 10
print("Nhân 2 cộng 10:    x̄ =", statistics.mean(w), " s =", round(statistics.stdev(w), 4), " s² =", statistics.variance(w))

giay = [v / 1000 for v in x]        # đổi ms sang giây
print("Đổi ra giây:       x̄ =", statistics.mean(giay), " s =", round(statistics.stdev(giay), 6), " s² =", round(statistics.variance(giay), 8))

print("Quy tắc 68–95–99.7 với phân phối chuẩn:")
nd = NormalDist()
for k in [1, 2, 3]:
    print(f"  P(|X − μ| &lt; {k}σ) = {nd.cdf(k) - nd.cdf(-k):.4f}")</code></pre>
<div class="out">Gốc (ms):          x̄ = 13  s = 1.5811  s² = 2.5
Cộng 100:          x̄ = 113  s = 1.5811  s² = 2.5
Nhân 2:            x̄ = 26  s = 3.1623  s² = 10
Nhân 2 cộng 10:    x̄ = 36  s = 3.1623  s² = 10
Đổi ra giây:       x̄ = 0.013  s = 0.001581  s² = 2.5e-06
Quy tắc 68–95–99.7 với phân phối chuẩn:
  P(|X − μ| &lt; 1σ) = 0.6827
  P(|X − μ| &lt; 2σ) = 0.9545
  P(|X − μ| &lt; 3σ) = 0.9973</div>
<p>Đổi ms sang giây là chia 1000: trung bình 13 ms thành 0.013 s, s từ 1.5811 ms thành 0.001581 s, s² chia 1000² = 1 000 000 (từ 2.5 thành 2.5e-06, tức 0.0000025 — Python viết số rất nhỏ theo kiểu khoa học).</p>

<h3>6. Ngoại lai: trung bình bị kéo đi, trung vị đứng yên</h3>
<p>Ngoại lai (outlier) là giá trị nằm xa hẳn phần còn lại. Trung bình dùng <em>độ lớn</em> của mọi số nên bị kéo; trung vị chỉ dùng <em>thứ tự</em>, nên một số dù là 3000 hay 300000 thì vẫn chỉ là "số đứng cuối". Bài 5.5 sẽ dạy cách <em>phát hiện</em> ngoại lai bằng tứ phân vị; bài này chỉ chỉ ra hậu quả của nó lên các con số tóm tắt.</p>
<table>
<thead><tr><th>Đại lượng</th><th>Dùng gì của dữ liệu</th><th>Bị ngoại lai kéo?</th></tr></thead>
<tbody>
<tr><td>Trung bình x̄</td><td>độ lớn của mọi số</td><td>Có, có thể kéo đi rất xa</td></tr>
<tr><td>Độ lệch chuẩn s, phương sai s²</td><td>độ lớn (bình phương độ lệch)</td><td>Có, rất mạnh (bình phương phóng đại)</td></tr>
<tr><td>Khoảng biến thiên</td><td>chỉ max và min</td><td>Có, hoàn toàn</td></tr>
<tr><td>Trung vị</td><td>chỉ thứ tự</td><td>Gần như không</td></tr>
<tr><td>Mode</td><td>số lần lặp</td><td>Không</td></tr>
</tbody>
</table>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Dữ liệu sạch</span><span class="lz-v">Trung bình ≈ trung vị, hai số kể cùng một câu chuyện.</span></div>
<div class="lz-layer"><span class="lz-k">Có vài số cực lớn</span><span class="lz-v">Trung bình lớn hơn trung vị nhiều: dấu hiệu dữ liệu lệch phải (thời gian phản hồi, thu nhập).</span></div>
<div class="lz-layer"><span class="lz-k">Báo cáo</span><span class="lz-v">Đưa cả hai, kèm s hoặc phân vị; chỉ một con số trung bình có thể gây hiểu lầm.</span></div>
<div class="lz-layer"><span class="lz-k">Việc phải làm</span><span class="lz-v">Tìm xem ngoại lai là lỗi nhập liệu hay sự kiện thật (timeout) trước khi quyết định bỏ hay giữ.</span></div>
</div>
<p><strong>Góc sự cố — chỉ nhìn số tóm tắt là chưa đủ.</strong> Năm 1973 nhà thống kê Francis Anscombe công bố bốn tập dữ liệu (nay gọi là <em>Anscombe's quartet</em>), mỗi tập 11 cặp (x, y), có cùng trung bình, cùng phương sai (và cùng đường hồi quy bạn sẽ gặp ở chương 10), nhưng đồ thị thì khác hẳn nhau: một tập tuyến tính bình thường, một tập cong, một tập có một ngoại lai, một tập có một điểm kéo cả đường thẳng. Dưới đây là kiểm tra phần trung bình và phương sai của y:</p>
<pre><code class="language-python">import statistics

# Bộ bốn tập dữ liệu của Anscombe (1973): cùng x̄, cùng s², nhưng hình dạng rất khác nhau
y1 = [8.04, 6.95, 7.58, 8.81, 8.33, 9.96, 7.24, 4.26, 10.84, 4.82, 5.68]
y2 = [9.14, 8.14, 8.74, 8.77, 9.26, 8.10, 6.13, 3.10, 9.13, 7.26, 4.74]
y3 = [7.46, 6.77, 12.74, 7.11, 7.81, 8.84, 6.08, 5.39, 8.15, 6.42, 5.73]
y4 = [6.58, 5.76, 7.71, 8.84, 8.47, 7.04, 5.25, 12.50, 5.56, 7.91, 6.89]
for ten, y in [("I", y1), ("II", y2), ("III", y3), ("IV", y4)]:
    print(f"Tập {ten:&gt;3}: n = {len(y)}  x̄ = {statistics.mean(y):.2f}  s² = {statistics.variance(y):.2f}  s = {statistics.stdev(y):.2f}  trung vị = {statistics.median(y):.2f}")</code></pre>
<div class="out">Tập   I: n = 11  x̄ = 7.50  s² = 4.13  s = 2.03  trung vị = 7.58
Tập  II: n = 11  x̄ = 7.50  s² = 4.13  s = 2.03  trung vị = 8.14
Tập III: n = 11  x̄ = 7.50  s² = 4.12  s = 2.03  trung vị = 7.11
Tập  IV: n = 11  x̄ = 7.50  s² = 4.12  s = 2.03  trung vị = 7.04</div>
<p>Cả bốn tập đều có trung bình của y là 7.50, s² ≈ 4.12 – 4.13, s ≈ 2.03, nhưng trung vị đã khác (7.58; 8.14; 7.11; 7.04). Bài học: <strong>tóm tắt số luôn đi cùng việc nhìn đồ thị</strong> (bài 5.4 và 5.5).</p>

<h3>7. Python, Excel, SQL và máy tính cầm tay: dùng đúng hàm, tránh bẫy n hay n − 1</h3>
<p>Thư viện chuẩn <code>statistics</code> có sẵn: <code>mean</code>, <code>median</code>, <code>mode</code> (một mode), <code>multimode</code> (mọi mode), <code>variance</code> và <code>stdev</code> (<strong>của mẫu, chia n − 1</strong>), <code>pvariance</code> và <code>pstdev</code> (<strong>của tổng thể, chia N</strong>; chữ p là population). Tên <code>variance</code> nghe như "phương sai nói chung" nhưng thực ra là phương sai mẫu.</p>
<pre><code class="language-python">import statistics

x = [2, 4, 4, 4, 5, 5, 7, 9]
print("Dữ liệu:", x, " n =", len(x))
print("variance(x)  =", round(statistics.variance(x), 4), "  &lt;- mẫu, chia n − 1 = 7")
print("pvariance(x) =", round(statistics.pvariance(x), 4), "  &lt;- tổng thể, chia N = 8")
print("stdev(x)     =", round(statistics.stdev(x), 4), "  &lt;- mẫu")
print("pstdev(x)    =", round(statistics.pstdev(x), 4), "  &lt;- tổng thể")

print("Tự tay: Σ(x − x̄)² =", sum((v - statistics.mean(x)) ** 2 for v in x))

print("Hai biến thể thường gặp:")
print("  mode:", statistics.mode(x), " median:", statistics.median(x), " mean:", statistics.mean(x))
print("  multimode của [1, 1, 2, 2, 3]:", statistics.multimode([1, 1, 2, 2, 3]))

print("Chỉ có 1 số thì sao?")
try:
    statistics.variance([5])
except statistics.StatisticsError as e:
    print("  variance([5]) báo lỗi:", e)
print("  pvariance([5]) =", statistics.pvariance([5]))</code></pre>
<div class="out">Dữ liệu: [2, 4, 4, 4, 5, 5, 7, 9]  n = 8
variance(x)  = 4.5714   &lt;- mẫu, chia n − 1 = 7
pvariance(x) = 4   &lt;- tổng thể, chia N = 8
stdev(x)     = 2.1381   &lt;- mẫu
pstdev(x)    = 2.0   &lt;- tổng thể
Tự tay: Σ(x − x̄)² = 32
Hai biến thể thường gặp:
  mode: 4  median: 4.5  mean: 5
  multimode của [1, 1, 2, 2, 3]: [1, 2]
Chỉ có 1 số thì sao?
  variance([5]) báo lỗi: variance requires at least two data points
  pvariance([5]) = 0</div>
<p>Với dữ liệu 2, 4, 4, 4, 5, 5, 7, 9: Σ(x − x̄)² = 32. <code>variance</code> = 32/7 ≈ 4.5714 (mẫu), <code>pvariance</code> = 32/8 = 4 (tổng thể). Đề bài "a sample of 8 values" thì đáp số là 4.5714, không phải 4.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng nhầm hàm.</strong> Trong Python: <code>variance</code> và <code>stdev</code> là mẫu; <code>pvariance</code> và <code>pstdev</code> là tổng thể. Ở Excel: <code>VAR.S</code> và <code>STDEV.S</code> (mẫu), <code>VAR.P</code> và <code>STDEV.P</code> (tổng thể); các tên cũ <code>VAR</code>, <code>STDEV</code> cũng là mẫu. Ở SQL (PostgreSQL): <code>VAR_SAMP</code>, <code>STDDEV_SAMP</code> (mẫu) và <code>VAR_POP</code>, <code>STDDEV_POP</code> (tổng thể); <code>VARIANCE</code> và <code>STDDEV</code> trần là mẫu. Luôn kiểm bằng bộ nhỏ có đáp số biết trước, ví dụ 1, 2, 3, 4, 5 (s ≈ 1.5811, σ ≈ 1.4142). Trong pandas, <code>Series.std()</code> mặc định chia n − 1 (ddof=1), còn NumPy <code>np.std</code> mặc định chia n (ddof=0) — hai thư viện, hai mặc định (đã kiểm tài liệu của hai thư viện; máy này không có numpy nên bài không chạy ví dụ đó).</p></div>
<p><strong>Máy tính cầm tay (nếu phòng thi cho phép).</strong> Máy Casio phổ biến (fx-570ES/VN PLUS, fx-580VN X…): vào chế độ thống kê một biến (MODE → STAT → 1-VAR), nhập từng số vào cột X, bấm AC, rồi vào menu kết quả (SHIFT 1 → Var, hoặc mục kết quả tương ứng) để đọc <strong>n, x̄, σx (hoặc xσn: chia n), sx (hoặc xσn−1: chia n − 1)</strong>. Tên phím và số thứ tự mục khác nhau theo đời máy, nên làm một lần với 1, 2, 3, 4, 5 để thuộc đúng nút: x̄ = 3, sx = 1.5811, σx = 1.4142. Với phương sai mẫu, đọc <em>sx</em> rồi bình phương; đừng lấy σx. Trước bài mới nhớ xoá dữ liệu thống kê cũ, nếu không số cũ lẫn vào.</p>

<h3>8. Cây chọn công thức: đề cho gì thì làm gì</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Đề cho</span><span class="lz-t">Một dãy số của mẫu</span><span class="lz-d">Tính x̄ (cộng chia n); sắp rồi lấy median; đếm mode; max − min; rồi s² chia n − 1.</span></div>
<div class="lz-step"><span class="lz-k">Đề cho</span><span class="lz-t">Chỉ n, Σx, Σx²</span><span class="lz-d">x̄ = Σx/n; s² = (Σx² − (Σx)²/n)/(n − 1). Không cần số gốc.</span></div>
<div class="lz-step"><span class="lz-k">Đề cho</span><span class="lz-t">Bảng (giá trị, tần số f)</span><span class="lz-d">n = Σf; Σx = Σ f·x; Σx² = Σ f·x². Mode = giá trị có f lớn nhất.</span></div>
<div class="lz-step"><span class="lz-k">Đề cho</span><span class="lz-t">Bảng xác suất P(X = x)</span><span class="lz-d">Đó là E(X) và V(X) của chương 3 (bài 3.4), không chia n − 1.</span></div>
<div class="lz-step"><span class="lz-k">Đề cho</span><span class="lz-t">"All members" / "population"</span><span class="lz-d">Chia N, không phải n − 1.</span></div>
</div>

<h3>✍ Ví dụ tính tay</h3>
<p><strong>Ví dụ 1 (cơ bản) — năm lần gọi API.</strong> Một API trả về thời gian phản hồi (ms) của 5 lần gọi: 12, 15, 11, 14, 13 (số tự đặt để tính cho tròn). Tìm trung bình, trung vị, mode, khoảng biến thiên, phương sai và độ lệch chuẩn mẫu.</p>
<p><em>Nhận diện:</em> "sample", một dãy số ⇒ công thức định nghĩa, chia n − 1.</p>
<p>Bước 1: Σx = 12 + 15 + 11 + 14 + 13 = 65, n = 5 ⇒ x̄ = 65/5 = <strong>13</strong>.<br>
Bước 2: sắp xếp: 11, 12, 13, 14, 15; n = 5 lẻ ⇒ trung vị là số thứ (5 + 1)/2 = 3: <strong>13</strong>.<br>
Bước 3: mọi số xuất hiện một lần ⇒ không có mode thật.<br>
Bước 4: range = 15 − 11 = <strong>4</strong>.<br>
Bước 5: độ lệch x − x̄: −1, 2, −2, 1, 0 (cộng lại ra 0, đúng); bình phương: 1, 4, 4, 1, 0 ⇒ Σ(x − x̄)² = 10.<br>
Bước 6: s² = 10 / (5 − 1) = 10/4 = <strong>2.5</strong>.<br>
Bước 7: s = √2.5 ≈ <strong>1.5811</strong> ms.</p>
<p>Kết luận: lần gọi điển hình mất khoảng 13 ms, và mỗi lần lệch khỏi mức đó chừng 1.58 ms.</p>
<pre><code class="language-python">import statistics

# Thời gian phản hồi (ms) của 5 lần gọi API (ví dụ tự đặt)
x = [12, 15, 11, 14, 13]
n = len(x)

tong = sum(x)
xbar = tong / n
print("n =", n)
print("Tổng Σx =", tong)
print("Trung bình x̄ =", xbar)
print("Dữ liệu đã sắp:", sorted(x))
print("Trung vị =", statistics.median(x))
print("Khoảng biến thiên = max − min =", max(x), "-", min(x), "=", max(x) - min(x))

print("Bảng độ lệch:")
ss = 0
for v in x:
    d = v - xbar
    ss += d * d
    print(f"  x = {v:&gt;2}   x − x̄ = {d:&gt;3.0f}   (x − x̄)² = {d*d:.0f}")
print("Σ(x − x̄)² =", ss)
s2 = ss / (n - 1)
print("s² = Σ(x − x̄)² / (n − 1) =", ss, "/", n - 1, "=", s2)
print("s = √s² =", round(s2 ** 0.5, 4))

print("Kiểm bằng statistics:")
print("  mean     =", statistics.mean(x))
print("  variance =", statistics.variance(x))
print("  stdev    =", round(statistics.stdev(x), 4))
print("  multimode =", statistics.multimode(x), "(mọi giá trị xuất hiện 1 lần: không có mode thật)")</code></pre>
<div class="out">n = 5
Tổng Σx = 65
Trung bình x̄ = 13.0
Dữ liệu đã sắp: [11, 12, 13, 14, 15]
Trung vị = 13
Khoảng biến thiên = max − min = 15 - 11 = 4
Bảng độ lệch:
  x = 12   x − x̄ =  -1   (x − x̄)² = 1
  x = 15   x − x̄ =   2   (x − x̄)² = 4
  x = 11   x − x̄ =  -2   (x − x̄)² = 4
  x = 14   x − x̄ =   1   (x − x̄)² = 1
  x = 13   x − x̄ =   0   (x − x̄)² = 0
Σ(x − x̄)² = 10.0
s² = Σ(x − x̄)² / (n − 1) = 10.0 / 4 = 2.5
s = √s² = 1.5811
Kiểm bằng statistics:
  mean     = 13
  variance = 2.5
  stdev    = 1.5811
  multimode = [12, 15, 11, 14, 13] (mọi giá trị xuất hiện 1 lần: không có mode thật)</div>
<p>Lưu ý <code>multimode</code> trả về cả năm số vì mỗi số xuất hiện đúng một lần (đồng hạng); đề thi sẽ nói "no mode" hoặc không hỏi mode ở dữ liệu như thế.</p>

<p><strong>Ví dụ 2 (công thức tính nhanh) — sáu số, hai cách.</strong> Số lỗi/ngày của một nhóm SWP391 trong 6 ngày: 14, 17, 11, 20, 15, 13 (số tự đặt). Tính s² và s bằng công thức nhanh rồi kiểm bằng định nghĩa.</p>
<p><em>Nhận diện:</em> "variance of a sample", muốn tránh tính từng độ lệch ⇒ n, Σx, Σx².</p>
<p>Bước 1: n = 6; Σx = 14 + 17 + 11 + 20 + 15 + 13 = 90.<br>
Bước 2: Σx² = 196 + 289 + 121 + 400 + 225 + 169 = 1400.<br>
Bước 3: (Σx)²/n = 90²/6 = 8100/6 = 1350.<br>
Bước 4: tổng bình phương độ lệch = Σx² − (Σx)²/n = 1400 − 1350 = 50.<br>
Bước 5: s² = 50 / (6 − 1) = <strong>10</strong>; s = √10 ≈ <strong>3.1623</strong>.<br>
Kiểm bằng định nghĩa: x̄ = 90/6 = 15; độ lệch −1, 2, −4, 5, 0, −2; bình phương 1, 4, 16, 25, 0, 4 ⇒ tổng 50. Khớp.</p>
<p>Kết luận: mỗi ngày số lỗi lệch khỏi mức điển hình 15 chừng 3.16 lỗi. Hai cách ra cùng 50, nên bạn có thể tự kiểm một cách bằng cách còn lại.</p>
<pre><code class="language-python">import statistics

x = [14, 17, 11, 20, 15, 13]
n = len(x)

sx = sum(x)
sx2 = sum(v * v for v in x)
print("n =", n, "  Σx =", sx, "  Σx² =", sx2)
print("(Σx)² =", sx * sx, "  (Σx)²/n =", sx * sx / n)

# Cách 1: định nghĩa
xbar = sx / n
ss_dn = sum((v - xbar) ** 2 for v in x)
print("Cách 1 (định nghĩa): x̄ =", xbar, "  Σ(x − x̄)² =", ss_dn, "  s² =", ss_dn / (n - 1))

# Cách 2: công thức tính nhanh
ss_nhanh = sx2 - sx * sx / n
print("Cách 2 (tính nhanh): Σx² − (Σx)²/n =", ss_nhanh, "  s² =", ss_nhanh / (n - 1))

s2 = ss_nhanh / (n - 1)
print("s =", round(s2 ** 0.5, 4))
print("statistics.variance =", statistics.variance(x), "  stdev =", round(statistics.stdev(x), 4))

# Cái bẫy: nhầm Σx² với (Σx)²
print("Bẫy 1: lấy (Σx)² thay cho Σx² -&gt;", (sx * sx - sx * sx / n) / (n - 1), "(vô lý: dữ liệu chỉ trải từ 11 đến 20)")
print("Bẫy 2: chia cho n thay vì n − 1 -&gt;", round(ss_nhanh / n, 4))</code></pre>
<div class="out">n = 6   Σx = 90   Σx² = 1400
(Σx)² = 8100   (Σx)²/n = 1350.0
Cách 1 (định nghĩa): x̄ = 15.0   Σ(x − x̄)² = 50.0   s² = 10.0
Cách 2 (tính nhanh): Σx² − (Σx)²/n = 50.0   s² = 10.0
s = 3.1623
statistics.variance = 10   stdev = 3.1623
Bẫy 1: lấy (Σx)² thay cho Σx² -&gt; 1350.0 (vô lý: dữ liệu chỉ trải từ 11 đến 20)
Bẫy 2: chia cho n thay vì n − 1 -&gt; 8.3333</div>

<p><strong>Ví dụ 3 (cho sẵn các tổng, kiểu FE) — thêm một quan sát.</strong> Một kỹ sư ghi n = 8 phép đo, chỉ còn lưu Σx = 200 và Σx² = 5300 (đơn vị bất kỳ, số tự đặt). (a) Tìm x̄, s² và s. (b) Đo thêm một lần được 44. Cập nhật x̄, s² và s mà không cần có 8 số cũ.</p>
<p><em>Nhận diện:</em> đề chỉ cho các tổng ⇒ công thức nhanh; "thêm một quan sát" ⇒ cập nhật n, Σx, Σx².</p>
<p>(a) x̄ = 200/8 = <strong>25</strong>. (Σx)²/n = 40000/8 = 5000. Tổng bình phương độ lệch = 5300 − 5000 = 300. s² = 300/7 ≈ <strong>42.8571</strong>; s = √42.8571 ≈ <strong>6.5465</strong>.<br>
(b) Cập nhật: n = 9; Σx = 200 + 44 = 244; Σx² = 5300 + 44² = 5300 + 1936 = 7236. x̄ = 244/9 ≈ <strong>27.1111</strong>. (Σx)²/n = 244²/9 = 59536/9 ≈ 6615.1111; tổng bình phương độ lệch = 7236 − 6615.1111 = 620.8889. s² = 620.8889/8 ≈ <strong>77.6111</strong>; s ≈ <strong>8.8097</strong>.</p>
<p>Kết luận: một quan sát 44, cách mức trung bình cũ 19 đơn vị, làm s tăng từ 6.55 lên 8.81, tức s nhạy với ngoại lai (mục 6). Dòng cuối chương trình kiểm lại bằng một bộ 8 số có đúng Σx = 200 và Σx² = 5300.</p>
<pre><code class="language-python">import statistics

# Đề cho sẵn các tổng: n = 8, Σx = 200, Σx² = 5300
n, sx, sx2 = 8, 200, 5300
xbar = sx / n
ss = sx2 - sx ** 2 / n
s2 = ss / (n - 1)
print("Câu a: x̄ =", xbar)
print("       Σx² − (Σx)²/n =", sx2, "-", sx ** 2 / n, "=", ss)
print("       s² =", ss, "/", n - 1, "=", round(s2, 4))
print("       s  =", round(s2 ** 0.5, 4))

# Câu b: thêm quan sát thứ 9 là x = 44 — chỉ cần cập nhật các tổng
x_moi = 44
n2, sx_2, sx2_2 = n + 1, sx + x_moi, sx2 + x_moi ** 2
print("Câu b: n =", n2, " Σx =", sx_2, " Σx² =", sx2_2)
xbar2 = sx_2 / n2
ss2 = sx2_2 - sx_2 ** 2 / n2
s2_2 = ss2 / (n2 - 1)
print("       x̄ =", round(xbar2, 4))
print("       Σx² − (Σx)²/n =", round(ss2, 4))
print("       s² =", round(s2_2, 4))
print("       s  =", round(s2_2 ** 0.5, 4))

# Kiểm: dựng một bộ dữ liệu có đúng các tổng đó (8 số) rồi gọi statistics
mau = [35, 15, 32, 18, 26, 24, 25, 25]
print("Kiểm: bộ mẫu", mau, " Σx =", sum(mau), " Σx² =", sum(v * v for v in mau))
print("      variance =", round(statistics.variance(mau), 4))</code></pre>
<div class="out">Câu a: x̄ = 25.0
       Σx² − (Σx)²/n = 5300 - 5000.0 = 300.0
       s² = 300.0 / 7 = 42.8571
       s  = 6.5465
Câu b: n = 9  Σx = 244  Σx² = 7236
       x̄ = 27.1111
       Σx² − (Σx)²/n = 620.8889
       s² = 77.6111
       s  = 8.8097
Kiểm: bộ mẫu [35, 15, 32, 18, 26, 24, 25, 25]  Σx = 200  Σx² = 5300
      variance = 42.8571</div>

<p><strong>Ví dụ 4 (ngoại lai) — timeout làm hỏng bản báo cáo.</strong> Bảy request bình thường mất 210, 220, 230, 240, 250, 260, 270 ms. Request thứ tám bị timeout 3000 ms. So sánh các đại lượng tóm tắt trước và sau (số giả định, ví dụ cho cuongthai.com).</p>
<p><em>Nhận diện:</em> "ảnh hưởng của một giá trị lớn" ⇒ so x̄ với trung vị.</p>
<p>Trước: Σx = 1680, n = 7 ⇒ x̄ = <strong>240</strong>; trung vị là số thứ 4 trong dãy đã sắp ⇒ <strong>240</strong>; range = 270 − 210 = 60.<br>
Sau: Σx = 1680 + 3000 = 4680, n = 8 ⇒ x̄ = 4680/8 = <strong>585</strong>. Trung vị: n = 8 chẵn, hai số giữa là 240 và 250 ⇒ (240 + 250)/2 = <strong>245</strong>. Range = 3000 − 210 = 2790; s tăng từ 21.6 lên 976.01.</p>
<p>Kết luận: một request hỏng đưa x̄ từ 240 lên 585 (không có request bình thường nào mất 585 ms!) trong khi trung vị chỉ nhích từ 240 lên 245. Bảng ở dưới cho thấy ngoại lai càng lớn thì x̄ càng đi xa còn trung vị đứng yên 245.</p>
<pre><code class="language-python">import statistics

# Thời gian phản hồi (ms) của 7 request bình thường
tot = [210, 220, 230, 240, 250, 260, 270]
# Thêm một request bị timeout 3000 ms
co_ngoai_lai = tot + [3000]

for ten, d in [("7 request bình thường", tot), ("thêm 1 request timeout 3000 ms", co_ngoai_lai)]:
    print(ten + ":")
    print("  n =", len(d), " đã sắp:", sorted(d))
    print("  trung bình =", round(statistics.mean(d), 2))
    print("  trung vị   =", statistics.median(d))
    print("  khoảng biến thiên =", max(d) - min(d))
    print("  độ lệch chuẩn s   =", round(statistics.stdev(d), 2))

# Điều gì xảy ra nếu ngoại lai càng lớn?
print("Ngoại lai càng lớn:")
for big in [300, 3000, 30000, 300000]:
    d = tot + [big]
    print(f"  timeout = {big:&gt;6}   trung bình = {statistics.mean(d):&gt;9.2f}   trung vị = {statistics.median(d)}")</code></pre>
<div class="out">7 request bình thường:
  n = 7  đã sắp: [210, 220, 230, 240, 250, 260, 270]
  trung bình = 240
  trung vị   = 240
  khoảng biến thiên = 60
  độ lệch chuẩn s   = 21.6
thêm 1 request timeout 3000 ms:
  n = 8  đã sắp: [210, 220, 230, 240, 250, 260, 270, 3000]
  trung bình = 585
  trung vị   = 245.0
  khoảng biến thiên = 2790
  độ lệch chuẩn s   = 976.01
Ngoại lai càng lớn:
  timeout =    300   trung bình =    247.50   trung vị = 245.0
  timeout =   3000   trung bình =    585.00   trung vị = 245.0
  timeout =  30000   trung bình =   3960.00   trung vị = 245.0
  timeout = 300000   trung bình =  37710.00   trung vị = 245.0</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Mọi ví dụ trên đều có chương trình riêng; các chương trình ở mục 2, 4, 5, 6 và 7 cho bạn <em>thấy</em> khái niệm (hai quán trà sữa, đếm vét cạn n − 1, mô phỏng, bẫy pvariance, Anscombe). Còn một chương trình nữa thể hiện hai điều mục 1 và 6 đã nói bằng lý thuyết: <strong>trung bình là điểm làm tổng bình phương độ lệch nhỏ nhất, trung vị là điểm làm tổng trị tuyệt đối độ lệch nhỏ nhất</strong>. Chạy: lưu thành tệp (ví dụ <code>can_bang.py</code>) rồi <code>python3 can_bang.py</code> (Mac) hoặc <code>py can_bang.py</code> (Windows).</p>
<pre><code class="language-python">import statistics

x = [12, 15, 11, 14, 13, 40]
xbar = statistics.mean(x)
med = statistics.median(x)
print("Dữ liệu:", x, " x̄ =", round(xbar, 4), " trung vị =", med)

# 1) Tổng độ lệch quanh x̄ luôn bằng 0
tong_lech = sum(v - xbar for v in x)
print("Σ(x − x̄) =", round(tong_lech, 10))

# 2) Thử mọi điểm c từ 10 đến 25, bước 0.5: c nào làm tổng bình phương nhỏ nhất?
tot_nhat_sq = None
tot_nhat_abs = None
c = 10.0
while c &lt;= 25.0:
    sq = sum((v - c) ** 2 for v in x)
    ab = sum(abs(v - c) for v in x)
    if tot_nhat_sq is None or sq &lt; tot_nhat_sq[1]:
        tot_nhat_sq = (c, sq)
    if tot_nhat_abs is None or ab &lt; tot_nhat_abs[1]:
        tot_nhat_abs = (c, ab)
    c += 0.5
print("Điểm c làm Σ(x − c)² nhỏ nhất (lưới 0.5):", tot_nhat_sq[0], "  gần x̄ =", round(xbar, 2))
print("Điểm c làm Σ|x − c| nhỏ nhất (lưới 0.5):", tot_nhat_abs[0], "  nằm trong đoạn giữa hai giá trị 13 và 14 (trung vị 13.5)")

# 3) Σ(x − μ)² = Σ(x − x̄)² + n(x̄ − μ)² với μ bất kỳ (thử μ = 20)
mu = 20
ve_trai = sum((v - mu) ** 2 for v in x)
ve_phai = sum((v - xbar) ** 2 for v in x) + len(x) * (xbar - mu) ** 2
print("Σ(x − 20)² =", round(ve_trai, 4), "   Σ(x − x̄)² + n(x̄ − 20)² =", round(ve_phai, 4))</code></pre>
<div class="out">Dữ liệu: [12, 15, 11, 14, 13, 40]  x̄ = 17.5  trung vị = 13.5
Σ(x − x̄) = 0.0
Điểm c làm Σ(x − c)² nhỏ nhất (lưới 0.5): 17.5   gần x̄ = 17.5
Điểm c làm Σ|x − c| nhỏ nhất (lưới 0.5): 13.0   nằm trong đoạn giữa hai giá trị 13 và 14 (trung vị 13.5)
Σ(x − 20)² = 655    Σ(x − x̄)² + n(x̄ − 20)² = 655.0</div>
<p>Dữ liệu 12, 15, 11, 14, 13, 40 có x̄ = 17.5, trung vị 13.5. Quét điểm c: tổng bình phương Σ(x − c)² nhỏ nhất đúng tại c = 17.5 = x̄; tổng trị tuyệt đối Σ|x − c| nhỏ nhất ở c từ 13 đến 14 (lưới in số đầu tiên là 13.0), chính là khoảng quanh trung vị 13.5. Dòng cuối kiểm đẳng thức then chốt ở mục 4 với μ = 20: hai vế cùng bằng 655. Đó chính là lý do trung bình "bị kéo": nó phải cân cả quả cân 40 ở xa.</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p><strong>(a) Các dạng câu của phần này trong PT/FE</strong> (rút từ đề thật, nói định tính):</p>
<ul>
<li><strong>Trung vị mẫu</strong> của một dãy ngắn chưa sắp xếp (n lẻ hoặc chẵn): phương án nhiễu là số giữa của dãy gốc, hoặc trung bình, hoặc một trong hai số giữa.</li>
<li><strong>Mode</strong> từ một dãy hoặc bảng tần số (số phòng ngủ, điểm golf): đáp án là <em>giá trị</em> lặp nhiều nhất, nhiễu là tần số.</li>
<li><strong>Sample mean và sample variance</strong> của vài số (ba đến sáu số), 4–5 phương án chứa trung bình đúng nhưng phương sai sai (chia n, hoặc bỏ căn, hoặc quên một bình phương).</li>
<li><strong>"Mean and standard deviation"</strong> của bảng xác suất P(X): dạng chương 3, công thức khác (đừng chia n − 1). Phân biệt bằng việc đề có cột xác suất hay không.</li>
<li><strong>Mean và median từ thân-lá hoặc bảng tần số</strong> (bài 5.4); <strong>box plot và ngoại lai</strong> (bài 5.5).</li>
<li>Các câu chương 6–8 cho sẵn x̄ và s như dữ kiện: <em>đừng tính lại</em>, chỉ dùng s với n − 1 bậc tự do khi tra t.</li>
<li>Câu khái niệm về <strong>ảnh hưởng của ngoại lai</strong> hoặc <strong>phép biến đổi</strong> (nhân hằng số, cộng hằng số).</li>
</ul>
<p><strong>(b) Sáu câu trắc nghiệm kiểu đề thật</strong> (số khác đề thật; mọi đáp số kiểm bằng <code>12-de.py</code>):</p>
<pre><code class="language-python">import statistics
from statistics import mean, median, variance, stdev, pvariance

print("Câu 1: trung vị")
d1 = [9.5, 7.0, 8.0, 12.5, 7.5, 10.0]
s1 = sorted(d1)
print("  đã sắp:", s1, " trung vị =", median(d1))
print("  hai giá trị giữa:", s1[2], s1[3], " | nếu quên sắp, lấy hai số giữa của dãy gốc:", (d1[2] + d1[3]) / 2, " | trung bình =", round(mean(d1), 4))

print("Câu 2: mode")
d2 = [2, 4, 4, 1, 3, 4, 2, 5]
print("  mode =", statistics.mode(d2), " trung bình =", mean(d2), " trung vị =", median(d2), " giá trị lặp thứ hai =", 2)

print("Câu 3: phương sai mẫu")
d3 = [5, 9, 12, 6, 8]
print("  x̄ =", mean(d3), " Σ(x − x̄)² =", sum((v - mean(d3)) ** 2 for v in d3))
print("  s² =", variance(d3), " σ² (chia N) =", pvariance(d3), " s =", round(stdev(d3), 4))

print("Câu 4: từ các tổng")
n, sx, sx2 = 10, 150, 2400
ss = sx2 - sx ** 2 / n
print("  Σx² − (Σx)²/n =", ss, " s² =", round(ss / (n - 1), 4), " s =", round((ss / (n - 1)) ** 0.5, 4))
print("  nếu chia n: s =", round((ss / n) ** 0.5, 4), " | quên chia, lấy căn SS:", round(ss ** 0.5, 4))

print("Câu 5: biến đổi y = 2x + 10 với x̄ = 50, s = 6")
print("  ȳ =", 2 * 50 + 10, " s_y =", 2 * 6, " s²_y =", (2 * 6) ** 2, " | nếu cộng 10 vào độ lệch: s =", 2 * 6 + 10)

print("Câu 6: Python")
d6 = [2, 4, 4, 4, 5, 5, 7, 9]
print("  variance =", round(variance(d6), 4), " pvariance =", pvariance(d6), " stdev =", round(stdev(d6), 4), " pstdev =", statistics.pstdev(d6))</code></pre>
<div class="out">Câu 1: trung vị
  đã sắp: [7.0, 7.5, 8.0, 9.5, 10.0, 12.5]  trung vị = 8.75
  hai giá trị giữa: 8.0 9.5  | nếu quên sắp, lấy hai số giữa của dãy gốc: 10.25  | trung bình = 9.0833
Câu 2: mode
  mode = 4  trung bình = 3.125  trung vị = 3.5  giá trị lặp thứ hai = 2
Câu 3: phương sai mẫu
  x̄ = 8  Σ(x − x̄)² = 30
  s² = 7.5  σ² (chia N) = 6  s = 2.7386
Câu 4: từ các tổng
  Σx² − (Σx)²/n = 150.0  s² = 16.6667  s = 4.0825
  nếu chia n: s = 3.873  | quên chia, lấy căn SS: 12.2474
Câu 5: biến đổi y = 2x + 10 với x̄ = 50, s = 6
  ȳ = 110  s_y = 12  s²_y = 144  | nếu cộng 10 vào độ lệch: s = 22
Câu 6: Python
  variance = 4.5714  pvariance = 4  stdev = 2.1381  pstdev = 2.0</div>
<p><strong>Câu 1.</strong> Thời gian tải (giây) của sáu trang: 9.5, 7.0, 8.0, 12.5, 7.5, 10.0. The sample median is ______.<br>
A. 8.0 &nbsp; B. 8.75 &nbsp; C. 9.0833 &nbsp; D. 10.25<br>
<strong>Đáp án B.</strong> Sắp: 7.0, 7.5, 8.0, 9.5, 10.0, 12.5; n = 6 chẵn nên lấy trung bình hai số giữa: (8.0 + 9.5)/2 = 8.75. A là một trong hai số giữa (chỉ lấy một). C là trung bình (54.5/6), không phải trung vị. D hấp dẫn nhất vì là (8.0 + 12.5)/2: hai số đứng giữa dãy <em>chưa sắp</em>.</p>
<p><strong>Câu 2.</strong> Số lỗi tìm thấy trong 8 ngày: 2, 4, 4, 1, 3, 4, 2, 5. Find the mode.<br>
A. 2 &nbsp; B. 3.125 &nbsp; C. 3.5 &nbsp; D. 4<br>
<strong>Đáp án D.</strong> Số 4 xuất hiện 3 lần, nhiều nhất. B là trung bình (25/8), C là trung vị ((3 + 4)/2), A là giá trị lặp nhiều thứ hai. Nhiễu hấp dẫn vì đề hỏi "mode" mà ta quen tính trung bình trước.</p>
<p><strong>Câu 3.</strong> Mẫu gồm 5, 9, 12, 6, 8. The sample variance is ______.<br>
A. 30 &nbsp; B. 7.5 &nbsp; C. 6 &nbsp; D. 2.7386<br>
<strong>Đáp án B.</strong> x̄ = 40/5 = 8; độ lệch −3, 1, 4, −2, 0; bình phương 9, 1, 16, 4, 0 ⇒ 30; s² = 30/(5 − 1) = 7.5. A là tổng bình phương (quên chia), C = 30/5 là phương sai chia n (tổng thể), D = √7.5 là độ lệch chuẩn, không phải phương sai. Từ khoá "sample variance".</p>
<p><strong>Câu 4.</strong> Cho n = 10, Σx = 150 và Σx² = 2400. The sample standard deviation is ______ (4 chữ số thập phân).<br>
A. 3.8730 &nbsp; B. 4.0825 &nbsp; C. 16.6667 &nbsp; D. 12.2474<br>
<strong>Đáp án B.</strong> (Σx)²/n = 22500/10 = 2250; tổng bình phương độ lệch = 2400 − 2250 = 150; s² = 150/9 = 16.6667; s = √16.6667 ≈ 4.0825. A = √(150/10) chia n; C là s² (chưa khai căn); D = √150 (quên chia).</p>
<p><strong>Câu 5.</strong> Dữ liệu x có x̄ = 50 và s = 6. Đặt y = 2x + 10. Trung bình và độ lệch chuẩn của y là:<br>
A. ȳ = 110, s<sub>y</sub> = 22 &nbsp; B. ȳ = 110, s<sub>y</sub> = 12 &nbsp; C. ȳ = 100, s<sub>y</sub> = 12 &nbsp; D. ȳ = 110, s<sub>y</sub> = 6<br>
<strong>Đáp án B.</strong> ȳ = 2·50 + 10 = 110; s<sub>y</sub> = |2| · 6 = 12 (hằng số 10 không đổi độ phân tán). A cộng nhầm 10 vào s; C quên cộng 10 vào trung bình; D quên nhân 2 cho s.</p>
<p><strong>Câu 6.</strong> Chạy <code>statistics.variance([2, 4, 4, 4, 5, 5, 7, 9])</code>. Kết quả (4 chữ số thập phân) là:<br>
A. 4.0000 &nbsp; B. 2.1381 &nbsp; C. 4.5714 &nbsp; D. 2.0000<br>
<strong>Đáp án C.</strong> Hàm <code>variance</code> là phương sai mẫu: 32/7 ≈ 4.5714. A là <code>pvariance</code>; B là <code>stdev</code>; D là <code>pstdev</code>.</p>
<p><strong>(c) Mẹo làm nhanh và cách tự kiểm.</strong></p>
<ul>
<li>Phương sai ≥ 0, độ lệch chuẩn ≥ 0; ra số âm là sai chắc chắn. s² = 0 chỉ khi mọi số bằng nhau.</li>
<li>x̄ phải nằm giữa min và max; s luôn nhỏ hơn range (nếu s ≥ range là chắc chắn sai). Dùng hai điều này để phát hiện sai chữ số.</li>
<li>Kiểm tổng độ lệch quanh x̄ bằng 0 trước khi bình phương: phát hiện sai x̄ ngay.</li>
<li>Số liệu lớn: trừ một hằng số (mục 3) để tính trên số nhỏ.</li>
<li>Trung vị: luôn viết lại dãy đã sắp xếp ra giấy.</li>
</ul>
<p><strong>(d) Bẫy hay sai:</strong> quên n − 1 · nhầm Σx² với (Σx)² · quên khai căn khi đề hỏi độ lệch chuẩn · lấy giữa dãy chưa sắp · mode là tần số · dùng <code>pvariance</code> cho dữ liệu mẫu · cộng hằng số vào độ lệch chuẩn.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Khi hệ thống thật có hàng triệu request mỗi ngày, không ai đọc từng dòng log; người ta xem một dãy con số tóm tắt. Giả sử cuongthai.com (số giả định) ghi 200 request: 180 request bình thường quanh 120 ms và 20 request chậm quanh 1500 ms. Chương trình dưới in các số tóm tắt. Dữ liệu là mô phỏng, dùng <code>random.seed</code> cố định:</p>
<pre><code class="language-python">import random
import statistics

random.seed(2911)
# 200 request: 180 cái bình thường (~120 ms), 20 cái chậm (~1500 ms) — dữ liệu mô phỏng
log = [random.gauss(120, 15) for _ in range(180)] + [random.gauss(1500, 200) for _ in range(20)]
random.shuffle(log)
p = statistics.quantiles(log, n=100)

print("n =", len(log), "request (mô phỏng)")
print("trung bình =", round(statistics.mean(log), 1), "ms")
print("trung vị   =", round(statistics.median(log), 1), "ms")
print("độ lệch chuẩn s =", round(statistics.stdev(log), 1), "ms")
print("phân vị 95 (p95) ≈", round(p[94], 1), "ms")
print("tỉ lệ request chậm (&gt; 500 ms) =", sum(1 for v in log if v &gt; 500) / len(log))</code></pre>
<div class="out">n = 200 request (mô phỏng)
trung bình = 261.7 ms
trung vị   = 124.0 ms
độ lệch chuẩn s = 423.7 ms
phân vị 95 (p95) ≈ 1525.0 ms
tỉ lệ request chậm (&gt; 500 ms) = 0.1</div>
<p>Trung vị 124 ms cho biết người dùng điển hình gặp trang nhanh; trung bình 261.7 ms bị 10% request chậm kéo lên gấp đôi; s ≈ 423.7 ms lớn hơn cả trung bình: dấu hiệu phân phối lệch nặng. Kỹ sư thường xem cả <strong>p95</strong> (95% request nhanh hơn mức này; cách tính phân vị ở bài 5.5), vì cái đáng lo là những người gặp trang chậm. Công cụ thật: Excel (<code>AVERAGE</code>, <code>MEDIAN</code>, <code>STDEV.S</code>), SQL (<code>AVG</code>, <code>STDDEV_SAMP</code>, <code>percentile_cont</code> trong PostgreSQL), Python như trên. Khi tự viết hàm trong Node.js, hãy chú ý mẫu số:</p>
<pre><code class="language-javascript">// Hàm "tự viết" hay gặp trong code thật: dễ quên n − 1
const mean = (a) =&gt; a.reduce((s, v) =&gt; s + v, 0) / a.length;
const ss = (a) =&gt; { const m = mean(a); return a.reduce((s, v) =&gt; s + (v - m) ** 2, 0); };
const varianceSample = (a) =&gt; ss(a) / (a.length - 1);   // đúng: biến thể mẫu
const variancePop = (a) =&gt; ss(a) / a.length;            // tổng thể

const x = [12, 15, 11, 14, 13];
console.log("mean            =", mean(x));
console.log("variance (n-1)  =", varianceSample(x));
console.log("variance (N)    =", variancePop(x));
console.log("stdev (n-1)     =", Math.sqrt(varianceSample(x)).toFixed(4));</code></pre>
<div class="out">mean            = 13
variance (n-1)  = 2.5
variance (N)    = 2
stdev (n-1)     = 1.5811</div>
<p>Hai hàm chỉ khác một mẫu số (n − 1 so với N): 2.5 so với 2. Trong mã thật hãy đặt tên rõ ràng (<code>varianceSample</code> hay <code>variancePop</code>) và có test với bộ biết trước. Ví dụ ở chương sau: A/B test so sánh hai nhóm dùng chính s của mỗi nhóm; sai mẫu số ở đây là sai kết luận ở đó. Muốn học sâu hơn về thống kê chịu ngoại lai (trung vị, MAD, trung bình cắt): khoá <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-2-1-thong-ke-mo-ta">Thống kê cho khoa học dữ liệu, bài 2.1</a>.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Vì sao phương sai mẫu chia n − 1?"</strong> Trả lời ngắn: vì x̄ được tính từ chính mẫu nên tổng bình phương quanh x̄ nhỏ hơn quanh μ thật; kỳ vọng của nó là (n − 1)σ², nên chia n − 1 mới cho ước lượng không chệch. Có thể nói thêm: n độ lệch quanh x̄ cộng ra 0, chỉ n − 1 bậc tự do.</li>
<li><strong>"Trung bình 585 ms, trung vị 245 ms, báo cáo con số nào?"</strong> Cả hai kèm phân vị (p95): trung vị cho trải nghiệm điển hình, trung bình cho tải tổng, và nói rõ có ngoại lai/timeout; kiểm xem timeout là lỗi hay sự thật.</li>
<li><strong>"Hàm std của thư viện chia cho gì?"</strong> Phải xem tài liệu: Python <code>statistics.stdev</code> và pandas <code>std()</code> chia n − 1, còn NumPy <code>np.std</code> mặc định chia n (cần <code>ddof=1</code>).</li>
</ul>

<h3>★ Nâng cao / ngoài giáo trình (không thi)</h3>
<ul>
<li><strong>Sai số làm tròn khi tính bằng máy.</strong> Công thức nhanh đẹp trên giấy nhưng có thể hỏng trên máy tính khi các số rất lớn và chênh nhau ít, vì hai số lớn gần nhau trừ nhau làm mất hết chữ số có nghĩa. Chương trình dưới dùng dữ liệu 10<sup>9</sup> + 4, 10<sup>9</sup> + 7, 10<sup>9</sup> + 13, 10<sup>9</sup> + 16 (phương sai thật là 30): công thức nhanh bằng số thực trả về 0.0! Thuật toán Welford (cập nhật dần trung bình và tổng bình phương độ lệch) cho kết quả đúng, và <code>statistics.variance</code> cũng đúng vì dùng tính toán chính xác bên trong.</li>
</ul>
<pre><code class="language-python">import statistics

# Dữ liệu có "giá trị lớn nhưng chênh nhau ít": công thức tính nhanh trên máy tính có thể hỏng
x = [1e9 + 4, 1e9 + 7, 1e9 + 13, 1e9 + 16]
n = len(x)
dung = statistics.variance(x)
nhanh = (sum(v * v for v in x) - sum(x) ** 2 / n) / (n - 1)

# Thuật toán Welford: cập nhật dần, ổn định số
dem, tb, m2 = 0, 0.0, 0.0
for v in x:
    dem += 1
    d = v - tb
    tb += d / dem
    m2 += d * (v - tb)
welford = m2 / (dem - 1)

print("Đáp án đúng = 30 (vì dữ liệu chỉ là 1e9 cộng thêm 4, 7, 13, 16)")
print("statistics.variance        =", dung)
print("Công thức nhanh bằng float =", nhanh)
print("Welford                    =", welford)</code></pre>
<div class="out">Đáp án đúng = 30 (vì dữ liệu chỉ là 1e9 cộng thêm 4, 7, 13, 16)
statistics.variance        = 30.0
Công thức nhanh bằng float = 0.0
Welford                    = 30.0</div>
<ul>
<li><strong>s² không chệch nhưng s thì chệch nhẹ.</strong> Khai căn là phép lõm nên trung bình của s hơi nhỏ hơn σ (bất đẳng thức Jensen). Với mẫu nhỏ độ chệch này có thật nhưng nhỏ; giáo trình bỏ qua.</li>
<li><strong>Bất đẳng thức Chebyshev:</strong> với <em>mọi</em> dữ liệu (không cần hình chuông), tỉ lệ số nằm trong x̄ ± k·s ít nhất là 1 − 1/k² (k &gt; 1); với k = 2 là ít nhất 75%.</li>
<li><strong>Thống kê chịu ngoại lai:</strong> trung bình cắt (trimmed mean), độ lệch tuyệt đối trung vị (MAD), IQR — xem bài 5.5 và khoá <a href="/courses/statistics-data-science">Thống kê cho khoa học dữ liệu</a>.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Một trang web tải trong 8, 6, 10, 7, 9, 8 giây (số tự đặt). <strong>Trên giấy</strong>: tính n, Σx, x̄, trung vị, mode, range.</li>
<li>Vẫn trên giấy: bảng độ lệch, Σ(x − x̄)², rồi s² và s (chia n − 1). Kiểm lại bằng công thức nhanh.</li>
<li>Tính thêm phương sai nếu coi sáu số là <em>toàn bộ</em> tổng thể (chia N) và so với s².</li>
<li>Chạy <code>statistics.mean/median/mode/variance/stdev/pvariance</code> trên cùng dữ liệu để đối chiếu.</li>
<li>Thêm một lần tải bị treo 38 giây vào dữ liệu: x̄, trung vị, s mới là bao nhiêu? Con số nào gần như không đổi?</li>
</ol>
<p><strong>Đạt khi:</strong> bạn có x̄ = 8, trung vị = 8, mode = 8, range = 4, s² = 2, s ≈ 1.4142, phương sai tổng thể ≈ 1.6667; sau khi thêm 38: x̄ ≈ 12.2857, trung vị = 8, s ≈ 11.4122 (chương trình <code>13-thuc-hanh.py</code> in đúng các số này).</p></div>
<pre><code class="language-python">import statistics
from statistics import mean, median, variance, pvariance, stdev

x = [8, 6, 10, 7, 9, 8]            # thời gian tải trang (giây), ví dụ tự đặt
print("Bước 1 (tay): n =", len(x), " Σx =", sum(x), " x̄ =", mean(x))
print("  đã sắp:", sorted(x), " trung vị =", median(x), " mode =", statistics.mode(x), " range =", max(x) - min(x))
print("  Σ(x − x̄)² =", sum((v - mean(x)) ** 2 for v in x), " s² =", variance(x), " s =", round(stdev(x), 4))
print("Bước 3: pvariance =", round(pvariance(x), 4), " (chia 6, không phải 5)")

y = x + [38]                        # một lần tải bị treo 38 giây
print("Bước 5: thêm 38 -&gt; n =", len(y))
print("  x̄ =", round(mean(y), 4), " trung vị =", median(y), " s =", round(stdev(y), 4))</code></pre>
<div class="out">Bước 1 (tay): n = 6  Σx = 48  x̄ = 8
  đã sắp: [6, 7, 8, 8, 9, 10]  trung vị = 8.0  mode = 8  range = 4
  Σ(x − x̄)² = 10  s² = 2  s = 1.4142
Bước 3: pvariance = 1.6667  (chia 6, không phải 5)
Bước 5: thêm 38 -&gt; n = 7
  x̄ = 12.2857  trung vị = 8  s = 11.4122</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">sample mean (trung bình mẫu), x̄</span><span class="v">Σx<sub>i</sub> / n; điểm cân bằng của dữ liệu.</span></div>
<div class="kv"><span class="k">median (trung vị)</span><span class="v">số ở giữa sau khi sắp xếp; n chẵn thì trung bình hai số giữa.</span></div>
<div class="kv"><span class="k">mode (yếu vị)</span><span class="v">giá trị xuất hiện nhiều lần nhất; có thể không có hoặc có nhiều.</span></div>
<div class="kv"><span class="k">range (khoảng biến thiên)</span><span class="v">số lớn nhất trừ số nhỏ nhất.</span></div>
<div class="kv"><span class="k">sample variance (phương sai mẫu), s²</span><span class="v">Σ(x<sub>i</sub> − x̄)² / (n − 1).</span></div>
<div class="kv"><span class="k">standard deviation (độ lệch chuẩn), s</span><span class="v">căn bậc hai của phương sai; cùng đơn vị với dữ liệu.</span></div>
<div class="kv"><span class="k">degrees of freedom (bậc tự do), n − 1</span><span class="v">số độ lệch còn "tự do" sau khi đã cố định x̄.</span></div>
<div class="kv"><span class="k">outlier (giá trị ngoại lai)</span><span class="v">giá trị nằm xa hẳn phần lớn dữ liệu; kéo x̄ và s mạnh, hầu như không động đến trung vị.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>x̄ = Σx/n là điểm cân bằng; Σ(x − x̄) = 0 luôn đúng. Trung vị cần <strong>sắp xếp trước</strong>; n chẵn thì lấy trung bình hai số giữa.</li>
<li>s² = Σ(x − x̄)²/(n − 1) và s = √s²; cách nhanh: (Σx² − (Σx)²/n)/(n − 1). Đừng nhầm Σx² với (Σx)².</li>
<li>Chia n − 1 vì x̄ nằm gần dữ liệu hơn μ nên chia n làm lệch thấp; chứng minh bằng đếm vét cạn (1/3 so với 2/3) và mô phỏng.</li>
<li>Cộng hằng số không đổi s; nhân a thì s nhân |a|, s² nhân a².</li>
<li>Ngoại lai kéo x̄, s và range; trung vị và mode gần như đứng yên. Luôn xem đồ thị cùng số tóm tắt (Anscombe 1973).</li>
<li>Python: <code>variance</code>/<code>stdev</code> là mẫu, <code>pvariance</code>/<code>pstdev</code> là tổng thể; kiểm bằng bộ 1, 2, 3, 4, 5 trên mọi công cụ.</li>
</ul>
<p>Tiếp theo: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-4-than-la-histogram">bài 5.4 — thân-lá, bảng tần số và histogram</a>. Luyện đề: <a href="/exam?course=MAS291">Phòng thi MAS291</a>.</p>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Python — module statistics</span><span class="lc-sub">Tài liệu chính thức của mean, median, mode, variance, pvariance, stdev, pstdev.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Bessel%27s_correction" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Bessel's correction (Wikipedia)</span><span class="lc-sub">Vì sao chia n − 1: bản chứng minh đầy đủ và các cách giải thích.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Anscombe%27s_quartet" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Anscombe's quartet (Wikipedia)</span><span class="lc-sub">Bốn tập dữ liệu cùng số tóm tắt nhưng đồ thị khác hẳn, nhìn hình để hiểu.</span></span>
</a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-2-1-thong-ke-mo-ta">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Thống kê mô tả chịu ngoại lệ (khoá Thống kê cho KHDL, bài 2.1)</span><span class="lc-sub">Trung vị, IQR, MAD, trung bình cắt: học sâu khi dữ liệu có ngoại lai.</span></span>
</a>
<a class="link-card" href="/exam?course=MAS291">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAS291</span><span class="lc-sub">Luyện đề PT và FE thật, có đáp án để đối chiếu.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.4 — Stem-and-leaf, frequency tables, histograms and time-sequence plots|||5.4 — Biểu đồ thân-lá, bảng tần số, histogram và biểu đồ chuỗi thời gian",
      slug: "mas291-d5-4-than-la-histogram",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Dựng và đọc thân-lá, lập bảng tần số tương đối/tích luỹ, chọn số lớp, nhìn hình dạng histogram và mean vs median, dùng biểu đồ chuỗi thời gian để thấy xu hướng; kiểm bằng Python.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 5 · Lesson 5.4 · Montgomery sections 6.2, 6.3, 6.5 — Stem-and-leaf, Frequency tables &amp; Histograms, Time sequence plots</span>
<h2>Look at the data before you compute: a stem-and-leaf keeps every number, a histogram shows the shape, a time sequence plot shows what happened over time</h2>
<p class="lead">Lesson 5.3 squeezed a column of numbers into a few figures (x̄, s). But a few figures can hide the story: is the data lopsided? are two groups mixed together? is it creeping up day by day? This lesson teaches four ways to "see" data: the <strong>stem-and-leaf diagram</strong>, the <strong>frequency table</strong>, the <strong>histogram</strong> and the <strong>time sequence plot</strong>. After it you can read a stem-and-leaf back into data and find its median, build relative and cumulative frequency tables, choose the number of classes, tell from a histogram whether it is skewed left or right and whether the mean is above or below the median, explain why a histogram can miss what a time sequence plot catches, and build all of them as text in Python.</p>
<div class="callout ok"><strong>This lesson covers:</strong> Montgomery &amp; Runger sections <strong>6.2</strong> "Stem-and-Leaf Diagram", <strong>6.3</strong> "Frequency Distributions and Histograms" and <strong>6.5</strong> "Time Sequence Plots"; FLM <strong>textbook Chapter 6, sessions 27–30</strong>, CLO5. On the web this chapter is numbered Chapter 5, hence lesson 5.4. It continues <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-3-tom-tat-so">lesson 5.3</a> (x̄, median, mode, s², s — reused here to read stem-and-leaf displays and to compare mean with median). You may have watched the summary in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-bieu-do-bang-tra">video 5.2</a>; this lesson goes deeper: intuition, worked examples, Python, exam question types. <strong>Not taught here:</strong> quartiles, percentiles, box plots (Montgomery 6.4) and the outlier rule — see <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-5-tu-phan-vi-box-plot">lesson 5.5</a> (which also reuses the "read the k-th value from a stem-and-leaf" skill of section 2).</div>

<h3>0. Read the terms and symbols before the lesson</h3>
<p>Afraid of symbols? Each one below is just shorthand for an ordinary sentence. Read them aloud once.</p>
<div class="kv-grid">
<div class="kv"><span class="k">stem / leaf</span><span class="v">a number is cut in two: the front part is the stem (e.g. the tens digit), the last part is the leaf (e.g. the units digit). 47 → stem 4, leaf 7.</span></div>
<div class="kv"><span class="k">class / bin</span><span class="v">an interval of values, e.g. [120, 135): from 120 up to but not including 135. A histogram splits the number line into adjacent classes.</span></div>
<div class="kv"><span class="k">frequency f<sub>i</sub></span><span class="v">how many observations fall in class i. "f<sub>i</sub>" is read "f sub i". Σ f<sub>i</sub> = n (Σ is read "sigma": add them all up).</span></div>
<div class="kv"><span class="k">relative frequency f<sub>i</sub> / n</span><span class="v">the frequency divided by the total number of observations: the proportion (or %) of observations in the class. All classes add up to 1.</span></div>
<div class="kv"><span class="k">cumulative frequency F<sub>i</sub></span><span class="v">running total from the first class to class i: F<sub>i</sub> = f<sub>1</sub> + f<sub>2</sub> + … + f<sub>i</sub>. It tells you "how many observations are below the right end of class i".</span></div>
<div class="kv"><span class="k">class width w, midpoint m<sub>i</sub></span><span class="v">w = right end − left end; m<sub>i</sub> = (left end + right end) / 2.</span></div>
<div class="kv"><span class="k">skewed · symmetric · bimodal</span><span class="v">kinds of histogram shape, section 4.</span></div>
<div class="kv"><span class="k">time sequence plot</span><span class="v">horizontal axis = time of measurement (in the order collected), vertical axis = value; the points are joined.</span></div>
</div>
<p><strong>English keywords in an exam that signal the question type:</strong> "<em>stem-and-leaf</em> diagram / display" (read back the numbers, compute mean/median/mode/range) · "<em>frequency distribution</em>" / "<em>relative frequency</em>" / "<em>cumulative</em>" (build or pick the right table; "≤" means cumulative, % means relative) · "<em>how many</em> observations are less than…" (add up frequencies) · "<em>skewed to the right</em>" (long tail on the right) · "<em>symmetric</em>" · "<em>bimodal</em>" · "<em>time series / time sequence plot</em>" · "<em>trend</em>" · "<em>mode</em> from a frequency table" (class or value with the largest frequency).</p>

<h3>1. Why DRAW before computing?</h3>
<p>In 1973 the statistician Francis Anscombe published four small data sets (11 points each, in the paper "Graphs in Statistical Analysis") with almost identical mean, variance, correlation and regression line — yet plotted, the four pictures look completely different: a cloud near a straight line, a curve, a line bent by one odd point, a vertical stack of points. The lesson: <strong>summary numbers answer "how much", a picture answers "what does it look like"</strong>; with only one of the two you are half blind. (Lesson 5.3 has an Anscombe program if you want to revisit it.)</p>
<p>For a software engineer: before you report "the API averages 50 ms", look at the distribution. If 70% of requests take 20 ms and 30% take 120 ms, then "average 50 ms" describes no request at all (program 10 shows it). The four tools in this lesson are the cheapest way to look.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Stem-and-leaf (6.2)</span><span class="lz-v">Keeps EVERY number, drawn with digits. Good for small n (a few dozen). Read back the data, read the median.</span></div>
<div class="lz-layer"><span class="lz-k">Frequency table (6.3)</span><span class="lz-v">Groups numbers into classes and counts. Gives frequency, relative and cumulative frequency. Good for large n; the raw material of a histogram.</span></div>
<div class="lz-layer"><span class="lz-k">Histogram (6.3)</span><span class="lz-v">The frequency table drawn as touching bars. Shows the shape: symmetric, skewed, bimodal. It does NOT remember the order of collection.</span></div>
<div class="lz-layer"><span class="lz-k">Time sequence plot (6.5)</span><span class="lz-v">Drawn in collection order. Shows trend, cycles, jumps — everything the other three ignore.</span></div>
</div>

<h3>2. The stem-and-leaf diagram (Montgomery 6.2): build, read back, find the median</h3>
<p><strong>Idea.</strong> Each number is cut in two: the <em>stem</em> is the front part, the <em>leaf</em> is the last digit. Stems form a vertical column; the leaf of each number is written on the same row as its stem. Like lining up by team: each team (stem) is one row, each member (leaf) stands in line; a long row is a big team.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Cut each number</span><span class="lz-d">Stem = leading digits, leaf = last digit. For 47 with tens as the unit: stem 4, leaf 7.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">List the stems</span><span class="lz-d">From smallest to largest, including stems with no leaves (so gaps are not hidden).</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Write the leaves</span><span class="lz-d">Each observation writes its leaf beside its stem. Sort the leaves in increasing order within a row (an ordered display).</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Write the key</span><span class="lz-d">E.g. "4 | 7 means 47". Without a key, 3 | 2 could be 32, 3.2 or 0.32.</span></div>
</div>
<p>The display below is the stem-and-leaf of 14 scores (made-up numbers; stem = tens, leaf = units; key: 4 | 5 means 45):</p>
<pre><code class="language-text">3 | 1 4 4 8
4 | 0 2 5 6 9
5 | 3 6 6
6 | 1 7</code></pre>
<p><strong>Reading back the data.</strong> The row "3 | 1 4 4 8" is the four numbers 31, 34, 34, 38. Just attach the stem to each leaf. A repeated leaf (two 4s) means the number occurs twice. The total number of leaves is n.</p>
<div class="formula"><span class="lbl">Position of the median in sorted data</span>position = (n + 1) / 2<br>n odd: the median is the value at exactly that position<br>n even: the median = the average of the values at positions n/2 and n/2 + 1</div>
<ul>
<li><strong>n</strong>: number of observations = total number of leaves. Condition: the data are sorted in increasing order — with a stem-and-leaf whose leaves are already sorted you only COUNT leaves from the first row.</li>
<li>For n = 14: position (14 + 1)/2 = 7.5, i.e. between the 7th and 8th values. Count leaves: row 3 has 4 leaves (values 1–4), row 4 has 5 leaves (values 5–9), so the 7th and 8th values are both in row 4: its 3rd and 4th leaves are 5 and 6, i.e. 45 and 46, so the median = 45.5.</li>
</ul>
<p><strong>Everyday picture.</strong> A stem-and-leaf is like a grade list pinned outside the classroom, already grouped by score range: no calculator needed, you can see who is in the middle. <strong>Mode</strong>: the number with the most identical leaves in a row (careful: the most frequent <em>leaf</em> is not necessarily the most frequent <em>value</em> — you must reattach the stem; see the trap below). <strong>Range</strong> = largest − smallest = (last stem + last leaf) − (first stem + first leaf).</p>
<p><strong>What if…?</strong> (a) Decimal data (3.2, 4.8): scale up to integers or write the key "3 | 2 = 3.2 seconds"; program 04 does both. (b) Too few stems (all numbers on one or two stems): <strong>split the stems</strong> — the upper line takes leaves 0–4, the lower line leaves 5–9 — like raising the resolution of a photo. (c) Very large n (hundreds): a stem-and-leaf becomes uselessly long, switch to a histogram. (d) Rotate a stem-and-leaf by 90° and the length of each row is the height of a histogram bar whose class is one stem — a stem-and-leaf is a histogram that <em>loses no data</em>. The display was popularised by John Tukey in "Exploratory Data Analysis" (1977), the same book that brought box plots into wide use.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — reading the leaf instead of the number.</strong> In the row "2 | 0 3 3 3 8" the most frequent leaf is 3, but <em>there is no data value 3</em>: the value is 23 (three times). Stem-and-leaf questions often ask "which data value occurs most often?" — always attach the stem, then count. Second trap: forgetting the key (is 3 | 2 equal to 32 or 3.2?). Third trap: n is the number of LEAVES, not the number of stems.</p></div>

<h3>3. Frequency tables, relative and cumulative frequency (Montgomery 6.3)</h3>
<p>With dozens or hundreds of numbers we do not list each one; we group them into <strong>classes</strong> and count — like counting page visits per hour instead of listing every visit.</p>
<div class="formula"><span class="lbl">Quantities of a frequency table (classes i = 1, 2, …, k)</span>frequency: f<sub>i</sub> = number of observations in class i, Σ f<sub>i</sub> = n<br>relative frequency: f<sub>i</sub> / n, Σ (f<sub>i</sub> / n) = 1<br>cumulative frequency: F<sub>i</sub> = f<sub>1</sub> + f<sub>2</sub> + … + f<sub>i</sub>, relative cumulative = F<sub>i</sub> / n<br>midpoint: m<sub>i</sub> = (left end + right end) / 2<br>class width: w ≥ (max − min) / k, then round UP to a tidy number</div>
<ul>
<li><strong>k</strong>: number of classes. Montgomery suggests roughly 5 to 20 classes, and a practical guide is <strong>k ≈ √n</strong> (the square root of n). For n = 40: √40 ≈ 6.32, so 6 or 7 classes.</li>
<li>Classes must be <strong>disjoint</strong>, <strong>cover all the data</strong> and (in the textbook) have <strong>equal width</strong>. End-point convention: class [a, b) contains a but not b — so a number exactly on a boundary falls in the class to its right and is never counted twice. If the exam writes integer classes like "50–51, 52–53, …" these are discrete integer data and both ends belong to the class.</li>
<li>When to use: you have (or are about to draw) a histogram, or the question asks "how many observations are below / above / between". Cumulative frequency answers the "below" type directly instead of re-adding each time.</li>
</ul>
<p><strong>Intuition — why a "moderate" number of classes.</strong> Grouping is like choosing the resolution of a photo. Too few classes (2): a blur, all shape is gone. Too many classes (1–2 observations each): a speckled mess where bars jump up and down by chance rather than by pattern. √n is a sensible middle: with larger n there is enough data to cut finer, but more slowly than n. Program 05 draws the same data with 2, 6 and 15 classes so you can see it.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Find min, max</span><span class="lz-d">Range = max − min.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Choose k ≈ √n</span><span class="lz-d">Within 5–20 classes.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Class width w</span><span class="lz-d">w ≥ (max − min) / k, rounded up to a tidy number (5, 10, 15…).</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Set the first left end</span><span class="lz-d">A tidy number ≤ min so that both min and max fall inside. Classes: [a, a + w), [a + w, a + 2w), …</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Count and check</span><span class="lz-d">Compute f, f/n, F. Check: Σ f = n and the relative frequencies add to 1.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — overlapping or missing classes.</strong> If you write classes "10–20, 20–30", which class does 20 belong to? Fix the convention [a, b). Always check Σ f<sub>i</sub> = n: if you are one short, a number fell into a gap between classes or beyond the last class. A second slip: taking the number of classes = √n <em>and</em> dividing the range by exactly that, ending with an awkward width like 12.5 — not wrong, but hard to read; exams usually hand you the classes.</p></div>

<h3>4. The histogram: shape, mean and median</h3>
<p><strong>How to draw it.</strong> The horizontal axis holds the classes, the vertical axis the frequency (or relative frequency). One bar per class; <strong>the bars touch, with no gaps</strong>, because the horizontal axis is a continuous scale — unlike a bar chart for separate groups such as "Chrome / Safari / Firefox".</p>
<div class="formula"><span class="lbl">Bar height when classes do NOT have equal width</span>height = f<sub>i</sub> / (n · w<sub>i</sub>)<br>bar area = height × w<sub>i</sub> = f<sub>i</sub> / n, total area = 1</div>
<ul>
<li><strong>w<sub>i</sub></strong>: width of class i. When all widths are equal the height is proportional to f<sub>i</sub>, so plotting raw frequency is fine. When widths differ, plotting frequency fools the eye (a wide class looks "fuller"), so plot density: it is the area that stands for the share of observations.</li>
<li>This is the <strong>empirical probability density</strong>: in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-4-pdf-cdf-lien-tuc">lesson 4.4</a> probability = area under the PDF; here the share of observations = bar area. Program 11 puts a density histogram next to the exponential PDF so you can see them agree.</li>
</ul>
<table>
<thead><tr><th>Shape</th><th>Description</th><th>mean vs median</th><th>Everyday example</th></tr></thead>
<tbody>
<tr><td>Symmetric</td><td>The two halves mirror each other around the peak</td><td>mean ≈ median</td><td>Heights of students in one cohort, measurement error</td></tr>
<tr><td>Skewed right</td><td>LONG tail on the right, most data piled on the left</td><td>mean &gt; median</td><td>Salaries, API response times, upload sizes</td></tr>
<tr><td>Skewed left</td><td>LONG tail on the left, most data piled on the right</td><td>mean &lt; median</td><td>Scores on a very easy exam, lifetime of durable machines</td></tr>
<tr><td>Bimodal</td><td>Two separated clusters, often two groups mixed</td><td>the mean often lands in the dip between the peaks</td><td>Cache hit (20 ms) and cache miss (120 ms); strong and weak students in one class</td></tr>
</tbody>
</table>
<p><strong>Intuition — why the mean is pulled toward the tail.</strong> Remember the seesaw of lesson 5.3: x̄ is the pivot that balances the beam, so a weight far away drags the pivot toward it. The median only cares that "half the observations lie to the left of this point", not how far away the others are on the other side. So a long right tail pulls the mean right while the median barely moves: <strong>mean &gt; median</strong>. Program 06 gives numbers: for right-skewed data mean − median ≈ +15.6, left-skewed ≈ −15.6 (mirror image), symmetric ≈ 0.</p>
<p><strong>What if…?</strong> With two peaks the mean ≈ 50 but only a handful of observations lie near 50 — the mean "represents" an empty gap. When you meet a bimodal histogram, do not report a single number; look for the cause that separates the groups (cache hit/miss, two kinds of user, two servers). A rule of thumb: the mode sits on the "body" side of the distribution; for right-skewed data the order is usually mode &lt; median &lt; mean (experience only — exams just ask mean versus median).</p>
<p><strong>Link to chapter 4.</strong> The exponential distribution (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-9-phan-phoi-mu">lesson 4.9</a>) is right-skewed: mean = 1/λ while median = ln 2 / λ ≈ 0.693/λ, so mean &gt; median (program 06 simulates mean 50, theoretical median ≈ 34.7). The normal distribution is symmetric so mean = median.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — what does "skewed right" mean?</strong> Skewed right (positively skewed) means the long tail is on the right, while the main body sits on the LEFT. Many people see the bulk piled on the right and answer "skewed right" — wrong, that is skewed left. Memory aid: the skew points where the tail points, and the mean always follows the tail. Second trap: drawing a bar chart with gaps for continuous data. Third trap: comparing two histograms with different class widths without converting to relative frequency.</p></div>

<h3>5. The time sequence plot (Montgomery 6.5): what the histogram throws away</h3>
<p><strong>How to draw it.</strong> The horizontal axis is time or the order of collection (day 1, 2, 3, …), the vertical axis the measured value; plot each point and join them. What matters: <strong>the order is kept</strong>.</p>
<p><strong>Why it is needed.</strong> Stem-and-leaf, frequency tables, histograms, mean, s — even box plots — only care about "which values occurred", not "which came first". Shuffle the data and all of them stay the same — program 07 confirms that the histogram of the 24 days before and after shuffling is identical. Yet a series that rises day by day and one that jumps around randomly, with the same histogram, tell two very different stories: one is getting worse, the other is stable.</p>
<table>
<thead><tr><th>You want to know</th><th>Use</th><th>What it looks like on the time sequence plot</th></tr></thead>
<tbody>
<tr><td>Is there an upward/downward trend?</td><td>Time sequence plot</td><td>Points drift up or down (e.g. response time rising from 118 ms to 165 ms over 24 days)</td></tr>
<tr><td>Is there a cycle / seasonality?</td><td>Time sequence plot</td><td>The same pattern repeating regularly (e.g. weekends higher, period 7 days)</td></tr>
<tr><td>Is there a sudden jump?</td><td>Time sequence plot</td><td>The level changes after one moment (e.g. after a deploy)</td></tr>
<tr><td>Does the spread change over time?</td><td>Time sequence plot</td><td>Fluctuations growing wider or narrower</td></tr>
<tr><td>The overall shape of the values</td><td>Histogram / stem-and-leaf</td><td>Time is not used</td></tr>
</tbody>
</table>
<p><strong>What if…?</strong> The formulas of later chapters (confidence intervals, tests) assume a <em>random sample</em> — independent observations from the same distribution. If the time sequence plot shows a trend or cycle, that assumption fails, and the x̄ of the whole series no longer describes "the current level" of the system. Plot the time sequence BEFORE reporting an average of data collected over time. To go deeper on trend, seasonality and forecasting: the course <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-10-1-thanh-phan">Statistics &amp; Data Science, lesson 10.1</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the histogram looks nice, so the process is stable".</strong> A bell-shaped histogram does not prove a stable process: a process that is slowly drifting can still produce a bell-shaped histogram. The right answer to "which plot shows a trend over time?" is the time sequence plot, not the histogram, stem-and-leaf or box plot.</p></div>

<h3>6. With tools: Python, Excel, JavaScript</h3>
<p><strong>Python (standard library).</strong> The <code>statistics</code> module has no histogram function; we count with a loop (you will see it takes a few lines). The class of a value v: <code>int((v - start) / width)</code> or count with <code>a &lt;= v &lt; a + width</code>. Stem-and-leaf: <code>divmod(v, 10)</code> gives the pair (stem, leaf). <code>statistics.multimode</code> returns every mode.</p>
<p><strong>Excel.</strong> The Analysis ToolPak → Histogram (give the data range and a "bin" range; note that Excel treats a bin as the RIGHT end of a class: it counts values ≤ the bin); or the <code>COUNTIFS</code> function with two conditions ≥ and &lt;. Time sequence plot: Insert → Line chart on a column that is in time order. <strong>JavaScript/Node.</strong> Same idea: <code>Math.floor((v - start) / width)</code> as the class index, then increment a counter in an array; a charting library only does the drawing, choosing the classes is your job.</p>
<p>A <strong>pocket calculator</strong> cannot build these plots; use it only for x̄ and s as in lesson 5.3. To learn how to choose a chart for the question and how charts can lie: <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-3-2-chon-bieu-do">Statistics &amp; Data Science lesson 3.2</a> and <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-3-3-bieu-do-noi-doi">lesson 3.3</a>; the groundwork on distribution shape and outliers is in <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-2-2-phan-phoi-ngoai-le">lesson 2.2</a>.</p>

<h3>7. Decision map: given this, do that</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">The question gives a stem-and-leaf</div><div class="lz-nsub">Attach stem + leaf to form numbers, count n = number of leaves. Mean = sum / n. Median: position (n + 1)/2. Mode: the most repeated number (attach the whole stem). Range = max − min.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Raw numbers given, asked to form a frequency distribution</div><div class="lz-nsub">Choose classes, count, check Σ f = n. Recognise which table is counts, which is %, which is "≤" (cumulative).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">A frequency table is given, asked "how many below…"</div><div class="lz-nsub">Add up the frequencies of the classes below; divide by n for a proportion. Median class: the first class whose cumulative frequency ≥ n/2.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">A shape is described, asked mean vs median</div><div class="lz-nsub">Find the long tail: right ⇒ mean &gt; median; left ⇒ mean &lt; median; symmetric ⇒ about equal.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Asked which plot shows a trend/cycle over time</div><div class="lz-nsub">The time sequence plot.</div></div></div>
</div>

<h3>✍ Worked examples by hand</h3>
<p><strong>Example 1 — Reading a stem-and-leaf back (basic).</strong> The stem-and-leaf of 14 scores (stem = tens, leaf = units) is as in section 2: row 3 | 1 4 4 8; row 4 | 0 2 5 6 9; row 5 | 3 6 6; row 6 | 1 7. Find n, the mean, the median, the mode and the range.</p>
<p><em>Recognise the type:</em> keyword "stem-and-leaf" ⇒ attach stem + leaf, then use the formulas of lesson 5.3.</p>
<ol>
<li>Data: 31, 34, 34, 38, 40, 42, 45, 46, 49, 53, 56, 56, 61, 67. Leaves: 4 + 5 + 3 + 2 = <strong>n = 14</strong>.</li>
<li>Row sums: 31 + 34 + 34 + 38 = 137; 40 + 42 + 45 + 46 + 49 = 222; 53 + 56 + 56 = 165; 61 + 67 = 128. Total = 137 + 222 + 165 + 128 = 652.</li>
<li>Mean x̄ = 652 / 14 = <strong>46.5714</strong>.</li>
<li>n is even: the median is the average of the 7th and 8th values = (45 + 46) / 2 = <strong>45.5</strong>.</li>
<li>Mode: 34 occurs twice and 56 occurs twice ⇒ the data have <strong>two modes: 34 and 56</strong> (real exam items usually give one most-frequent value).</li>
<li>Range = 67 − 31 = <strong>36</strong>.</li>
</ol>
<p><em>Conclusion in words:</em> a typical score is around 46, half the students are below 45.5; the mean is slightly above the median ⇒ very mildly right-skewed because of a few high scores (61, 67).</p>
<pre><code class="language-python">import statistics

# Thân-lá: thân = chữ số hàng chục, lá = chữ số hàng đơn vị (ví dụ tự đặt)
stems = {3: [1, 4, 4, 8], 4: [0, 2, 5, 6, 9], 5: [3, 6, 6], 6: [1, 7]}

data = []
for stem in stems:
    for leaf in stems[stem]:
        data.append(stem * 10 + leaf)

n = len(data)
print("Đọc ngược ra dữ liệu:", data)
print("n =", n)
print("Số lá mỗi thân:", {s: len(l) for s, l in stems.items()})
print("Tổng Σx =", sum(data))
print("Trung bình x̄ =", round(sum(data) / n, 4))
print("Giá trị thứ", n // 2, "và", n // 2 + 1, "=", data[n // 2 - 1], "và", data[n // 2])
print("Trung vị =", (data[n // 2 - 1] + data[n // 2]) / 2)
print("Mode =", statistics.multimode(data))
print("Khoảng biến thiên =", max(data), "-", min(data), "=", max(data) - min(data))
print("Kiểm bằng statistics: mean =", round(statistics.mean(data), 4), ", median =", statistics.median(data))</code></pre>
<div class="out">Đọc ngược ra dữ liệu: [31, 34, 34, 38, 40, 42, 45, 46, 49, 53, 56, 56, 61, 67]
n = 14
Số lá mỗi thân: {3: 4, 4: 5, 5: 3, 6: 2}
Tổng Σx = 652
Trung bình x̄ = 46.5714
Giá trị thứ 7 và 8 = 45 và 46
Trung vị = 45.5
Mode = [34, 56]
Khoảng biến thiên = 67 - 31 = 36
Kiểm bằng statistics: mean = 46.5714 , median = 45.5</div>

<p><strong>Example 2 — Build a frequency table from 40 raw numbers (medium).</strong> 40 response times (ms) of an API (made-up numbers): 138, 127, 145, 152, 121, 133, 141, 165, 130, 148, 158, 125, 139, 176, 143, 135, 150, 128, 162, 134, 146, 118, 155, 131, 142, 170, 137, 147, 112, 153, 144, 160, 131, 136, 181, 140, 149, 127, 187, 138. Build the frequency, relative frequency and cumulative frequency table.</p>
<p><em>Recognise the type:</em> keywords "frequency distribution", "relative frequency", "cumulative". Follow the 5 steps of section 3.</p>
<ol>
<li>min = 112, max = 187 ⇒ range = 187 − 112 = 75. n = 40.</li>
<li>k ≈ √40 = 6.32 ⇒ choose 6 classes.</li>
<li>w ≥ 75 / 6 = 12.5 ⇒ round up to a tidy number <strong>w = 15</strong>.</li>
<li>First left end: a tidy number ≤ 112 such that 6 classes reach 187: start at 105 ⇒ classes [105, 120), [120, 135), [135, 150), [150, 165), [165, 180), [180, 195).</li>
<li>Count (list the numbers in each class): [105, 120): 112, 118 (2 numbers). [120, 135): 121, 125, 127, 127, 128, 130, 131, 131, 133, 134 (10 numbers). [135, 150): 135 … 149 (16 numbers). [150, 165): 150, 152, 153, 155, 158, 160, 162 (7 numbers). [165, 180): 165, 170, 176 (3 numbers). [180, 195): 181, 187 (2 numbers).</li>
<li>Check: 2 + 10 + 16 + 7 + 3 + 2 = 40 = n ✓. Relative frequencies: 2/40 = 0.050, 10/40 = 0.250, 16/40 = 0.400, 7/40 = 0.175, 3/40 = 0.075, 2/40 = 0.050; sum = 1 ✓. Cumulative: 2, 12, 28, 35, 38, 40.</li>
</ol>
<table>
<thead><tr><th>Class (ms)</th><th>Frequency f</th><th>Relative f/n</th><th>Cumulative F</th><th>Relative cumulative</th></tr></thead>
<tbody>
<tr><td>[105, 120)</td><td>2</td><td>0.050</td><td>2</td><td>0.050</td></tr>
<tr><td>[120, 135)</td><td>10</td><td>0.250</td><td>12</td><td>0.300</td></tr>
<tr><td>[135, 150)</td><td>16</td><td>0.400</td><td>28</td><td>0.700</td></tr>
<tr><td>[150, 165)</td><td>7</td><td>0.175</td><td>35</td><td>0.875</td></tr>
<tr><td>[165, 180)</td><td>3</td><td>0.075</td><td>38</td><td>0.950</td></tr>
<tr><td>[180, 195)</td><td>2</td><td>0.050</td><td>40</td><td>1.000</td></tr>
</tbody>
</table>
<p><em>Conclusion in words:</em> the fullest class is [135, 150) with 40% of the calls; 70% of calls are faster than 150 ms; the tail stretches right (181, 187), so the histogram is slightly right-skewed.</p>
<pre><code class="language-python">import math

# 40 thời gian phản hồi (ms) của một API (số giả định, ví dụ tự đặt)
x = [138, 127, 145, 152, 121, 133, 141, 165, 130, 148,
     158, 125, 139, 176, 143, 135, 150, 128, 162, 134,
     146, 118, 155, 131, 142, 170, 137, 147, 112, 153,
     144, 160, 131, 136, 181, 140, 149, 127, 187, 138]
n = len(x)
lo, hi = min(x), max(x)
print("n =", n, "; min =", lo, "; max =", hi, "; khoảng biến thiên =", hi - lo)
print("√n =", round(math.sqrt(n), 2), "=&gt; khoảng 6 đến 7 lớp")
print("Độ rộng tối thiểu = khoảng biến thiên / 6 =", round((hi - lo) / 6, 2))

start, width, k = 105, 15, 6      # chọn độ rộng 15, bắt đầu 105, 6 lớp
print("Chọn độ rộng", width, ", lớp đầu bắt đầu từ", start, ", số lớp", k)
print("Mỗi lớp gồm đầu trái, KHÔNG gồm đầu phải: [a, b)")
print("Lớp           Tần số  Tương đối  Tích luỹ  Tích luỹ tương đối")
cum = 0
rel_sum = 0.0
for i in range(k):
    a = start + i * width
    b = a + width
    f = sum(1 for v in x if a &lt;= v &lt; b)
    cum += f
    rel_sum += f / n
    print(f"[{a:&gt;3}, {b:&gt;3})   {f:&gt;5}   {f/n:&gt;8.3f}  {cum:&gt;8}  {cum/n:&gt;10.3f}")
print("Tổng tần số =", cum, "; tổng tần số tương đối =", round(rel_sum, 3))</code></pre>
<div class="out">n = 40 ; min = 112 ; max = 187 ; khoảng biến thiên = 75
√n = 6.32 =&gt; khoảng 6 đến 7 lớp
Độ rộng tối thiểu = khoảng biến thiên / 6 = 12.5
Chọn độ rộng 15 , lớp đầu bắt đầu từ 105 , số lớp 6
Mỗi lớp gồm đầu trái, KHÔNG gồm đầu phải: [a, b)
Lớp           Tần số  Tương đối  Tích luỹ  Tích luỹ tương đối
[105, 120)       2      0.050         2       0.050
[120, 135)      10      0.250        12       0.300
[135, 150)      16      0.400        28       0.700
[150, 165)       7      0.175        35       0.875
[165, 180)       3      0.075        38       0.950
[180, 195)       2      0.050        40       1.000
Tổng tần số = 40 ; tổng tần số tương đối = 1.0</div>

<p><strong>Example 3 — Only a grouped table is given: median class, approximate mean and shape (FE level).</strong> A survey of 50 login sessions gives the waiting time (seconds) in the table below (made-up numbers; the individual values are not given):</p>
<table>
<thead><tr><th>Class (seconds)</th><th>[0, 10)</th><th>[10, 20)</th><th>[20, 30)</th><th>[30, 40)</th><th>[40, 50)</th></tr></thead>
<tbody><tr><td>Frequency</td><td>24</td><td>14</td><td>7</td><td>3</td><td>2</td></tr></tbody>
</table>
<p>Find: (a) the relative frequency of [10, 20); (b) the class containing the median; (c) the approximate mean; (d) the shape and mean versus median; (e) the proportion of sessions that waited under 20 seconds.</p>
<p><em>Recognise the type:</em> "grouped data / frequency table"; asked for the median class ⇒ use cumulative frequency; asked for the mean ⇒ replace each class by its midpoint m<sub>i</sub> (every observation in the class is treated as sitting at the midpoint) so the result is only an <strong>approximation</strong>.</p>
<ol>
<li>n = 24 + 14 + 7 + 3 + 2 = 50.</li>
<li>(a) f/n = 14 / 50 = <strong>0.28</strong>.</li>
<li>(b) n/2 = 25. Cumulative: 24, 38, 45, 48, 50. The first class with cumulative ≥ 25 is the second ⇒ the median lies in <strong>[10, 20)</strong>.</li>
<li>(c) Midpoints: 5, 15, 25, 35, 45. Σ f·m = 24·5 + 14·15 + 7·25 + 3·35 + 2·45 = 120 + 210 + 175 + 105 + 90 = 700. x̄ ≈ 700 / 50 = <strong>14.0</strong> seconds.</li>
<li>(d) The tallest bar is the first class and the bars fall away with a long tail on the right ⇒ <strong>skewed right</strong>. The median is inside [10, 20) (estimated ≈ 10.7 if observations are assumed spread evenly inside the class — a ★ technique outside the textbook), while x̄ ≈ 14 is larger ⇒ mean &gt; median, matching the rule.</li>
<li>(e) Under 20 seconds = the first two classes = 24 + 14 = 38 ⇒ 38 / 50 = <strong>0.76</strong>.</li>
</ol>
<p><em>Conclusion in words:</em> 76% of sessions wait under 20 seconds, but a few sessions waiting 40–50 seconds pull the mean up to 14 seconds, above the "typical" wait (median ≈ 10–11 seconds). An SLA report should use the median or a percentile, not only the mean.</p>
<pre><code class="language-python"># Dữ liệu đã gộp nhóm: đề chỉ cho bảng, không cho từng số (ví dụ tự đặt)
classes = [(0, 10), (10, 20), (20, 30), (30, 40), (40, 50)]
freq = [24, 14, 7, 3, 2]
n = sum(freq)
print("n =", n)

cum = 0
median_class = None
total_fm = 0
for (a, b), f in zip(classes, freq):
    cum += f
    mid = (a + b) / 2
    total_fm += f * mid
    if median_class is None and cum &gt;= n / 2:
        median_class = (a, b)
    print(f"[{a:&gt;2}, {b:&gt;2})  f = {f:&gt;2}  tương đối = {f/n:.2f}  tích luỹ = {cum:&gt;2}  điểm giữa = {mid:&gt;4}  f·điểm giữa = {f*mid:&gt;6.1f}")

print("n/2 =", n / 2, "=&gt; lớp chứa trung vị:", median_class)
print("Trung bình xấp xỉ = Σ f·m / n =", total_fm, "/", n, "=", total_fm / n)
a, b = median_class
below = sum(f for (c, d), f in zip(classes, freq) if d &lt;= a)
f_med = freq[classes.index(median_class)]
print("Trung vị ước lượng (nội suy) =", a, "+ (", n / 2, "-", below, ") /", f_med, "*", b - a, "=", round(a + (n / 2 - below) / f_med * (b - a), 2))
print("Số quan sát &lt; 20:", sum(freq[:2]), "=&gt; tỉ lệ", sum(freq[:2]) / n)
print("Trung bình &gt; trung vị: đuôi dài bên phải =&gt; lệch phải")</code></pre>
<div class="out">n = 50
[ 0, 10)  f = 24  tương đối = 0.48  tích luỹ = 24  điểm giữa =  5.0  f·điểm giữa =  120.0
[10, 20)  f = 14  tương đối = 0.28  tích luỹ = 38  điểm giữa = 15.0  f·điểm giữa =  210.0
[20, 30)  f =  7  tương đối = 0.14  tích luỹ = 45  điểm giữa = 25.0  f·điểm giữa =  175.0
[30, 40)  f =  3  tương đối = 0.06  tích luỹ = 48  điểm giữa = 35.0  f·điểm giữa =  105.0
[40, 50)  f =  2  tương đối = 0.04  tích luỹ = 50  điểm giữa = 45.0  f·điểm giữa =   90.0
n/2 = 25.0 =&gt; lớp chứa trung vị: (10, 20)
Trung bình xấp xỉ = Σ f·m / n = 700.0 / 50 = 14.0
Trung vị ước lượng (nội suy) = 10 + ( 25.0 - 24 ) / 14 * 10 = 10.71
Số quan sát &lt; 20: 38 =&gt; tỉ lệ 0.76
Trung bình &gt; trung vị: đuôi dài bên phải =&gt; lệch phải</div>

<h3>🐍 Check it with Python</h3>
<p>Save each snippet as a file (e.g. <code>04.py</code>) and run <code>python3 04.py</code> (Mac) or <code>py 04.py</code> (Windows). Every simulation uses a fixed <code>random.seed(…)</code> so rerunning gives exactly the output below.</p>
<p><strong>(1) A stem-and-leaf builder, split stems and decimal data.</strong> The function takes a list of integers and <code>unit</code> (10 means stem = tens). The number in brackets is the number of leaves in the row; they add up to n.</p>
<pre><code class="language-python"># Hàm dựng thân-lá: unit = giá trị của MỘT đơn vị thân
def stem_and_leaf(values, unit, split=False):
    # values là số nguyên (đã nhân lên nếu có phần thập phân), unit = 10 nghĩa là thân = hàng chục
    rows = {}
    for v in sorted(values):
        stem, leaf = divmod(v, unit)
        rows.setdefault(stem, []).append(leaf)
    lines = []
    for stem in range(min(rows), max(rows) + 1):
        leaves = rows.get(stem, [])
        if not split:
            lines.append(f"{stem:&gt;3} | " + " ".join(str(l) for l in leaves) + f"   ({len(leaves)})")
        else:
            low = [l for l in leaves if l &lt; unit // 2]
            high = [l for l in leaves if l &gt;= unit // 2]
            lines.append(f"{stem:&gt;3} | " + " ".join(str(l) for l in low) + f"   ({len(low)})")
            lines.append(f"{'':&gt;3} | " + " ".join(str(l) for l in high) + f"   ({len(high)})")
    return lines

# 30 điểm thi (số giả định)
scores = [56, 62, 67, 71, 73, 74, 75, 76, 78, 79, 80, 81, 82, 82, 83,
          84, 85, 85, 86, 87, 88, 89, 90, 91, 92, 93, 95, 97, 98, 100]
print("n =", len(scores))
print("Thân = chục, lá = đơn vị (số trong ngoặc là số lá):")
for line in stem_and_leaf(scores, 10):
    print(line)
print("Thân tách đôi (lá 0-4 dòng trên, lá 5-9 dòng dưới):")
for line in stem_and_leaf(scores, 10, split=True):
    print(line)

# Dữ liệu có phần thập phân: nhân 10 rồi dựng, đọc lại "3|2 = 3.2"
times = [3.2, 3.5, 3.9, 4.1, 4.1, 4.4, 4.8, 5.0, 5.2, 5.3, 5.7, 6.4]
print("Có phần thập phân (khoá: 3|2 = 3.2 giây):")
for line in stem_and_leaf([round(t * 10) for t in times], 10):
    print(line)</code></pre>
<div class="out">n = 30
Thân = chục, lá = đơn vị (số trong ngoặc là số lá):
  5 | 6   (1)
  6 | 2 7   (2)
  7 | 1 3 4 5 6 8 9   (7)
  8 | 0 1 2 2 3 4 5 5 6 7 8 9   (12)
  9 | 0 1 2 3 5 7 8   (7)
 10 | 0   (1)
Thân tách đôi (lá 0-4 dòng trên, lá 5-9 dòng dưới):
  5 |    (0)
    | 6   (1)
  6 | 2   (1)
    | 7   (1)
  7 | 1 3 4   (3)
    | 5 6 8 9   (4)
  8 | 0 1 2 2 3 4   (6)
    | 5 5 6 7 8 9   (6)
  9 | 0 1 2 3   (4)
    | 5 7 8   (3)
 10 | 0   (1)
    |    (0)
Có phần thập phân (khoá: 3|2 = 3.2 giây):
  3 | 2 5 9   (3)
  4 | 1 1 4 8   (4)
  5 | 0 2 3 7   (4)
  6 | 4   (1)</div>
<p>Look at the exam-score stem-and-leaf: row 8 is longest ⇒ most scores are 80–89, with a short tail below (56, 62, 67) ⇒ <strong>skewed left</strong>. With split stems, row 7 splits 3 + 4 and row 8 splits 6 + 6, showing the 80–84 and 85–89 ranges are about equal; the plain display hid that detail.</p>
<p><strong>(2) A text histogram: choosing the number of classes, and unequal classes.</strong> The same 40 numbers as in example 2.</p>
<pre><code class="language-python">import math

# Cùng 40 số của ví dụ 2 (thời gian phản hồi, ms)
x = [138, 127, 145, 152, 121, 133, 141, 165, 130, 148,
     158, 125, 139, 176, 143, 135, 150, 128, 162, 134,
     146, 118, 155, 131, 142, 170, 137, 147, 112, 153,
     144, 160, 131, 136, 181, 140, 149, 127, 187, 138]
n = len(x)

def text_hist(data, start, width, k):
    for i in range(k):
        a = start + i * width
        b = a + width
        f = sum(1 for v in data if a &lt;= v &lt; b)
        print(f"[{a:&gt;3},{b:&gt;3}) {f:&gt;2} " + "#" * f)

print("2 lớp (quá ít, mất hình dạng):")
text_hist(x, 105, 45, 2)
print("6 lớp (≈ √40, vừa phải):")
text_hist(x, 105, 15, 6)
print("15 lớp (quá nhiều, răng cưa):")
text_hist(x, 110, 5, 15)

print("Gợi ý số lớp cho n =", n)
print("  quy tắc √n   :", round(math.sqrt(n), 2))
print("  Sturges (★)  :", math.ceil(math.log2(n)) + 1)

# Lớp KHÔNG đều: chiều cao phải là tần số tương đối / độ rộng (mật độ)
edges = [105, 125, 135, 145, 160, 190]
print("Lớp không đều: cột cao = tần số tương đối / độ rộng, diện tích = tần số tương đối")
total_area = 0
for a, b in zip(edges, edges[1:]):
    f = sum(1 for v in x if a &lt;= v &lt; b)
    h = f / n / (b - a)
    total_area += h * (b - a)
    print(f"[{a:&gt;3},{b:&gt;3}) rộng {b-a:&gt;2}  f = {f:&gt;2}  chiều cao = {h:.4f}  diện tích = {h*(b-a):.3f}")
print("Tổng diện tích =", round(total_area, 3))</code></pre>
<div class="out">2 lớp (quá ít, mất hình dạng):
[105,150) 28 ############################
[150,195) 12 ############
6 lớp (≈ √40, vừa phải):
[105,120)  2 ##
[120,135) 10 ##########
[135,150) 16 ################
[150,165)  7 #######
[165,180)  3 ###
[180,195)  2 ##
15 lớp (quá nhiều, răng cưa):
[110,115)  1 #
[115,120)  1 #
[120,125)  1 #
[125,130)  4 ####
[130,135)  5 #####
[135,140)  6 ######
[140,145)  5 #####
[145,150)  5 #####
[150,155)  3 ###
[155,160)  2 ##
[160,165)  2 ##
[165,170)  1 #
[170,175)  1 #
[175,180)  1 #
[180,185)  1 #
Gợi ý số lớp cho n = 40
  quy tắc √n   : 6.32
  Sturges (★)  : 7
Lớp không đều: cột cao = tần số tương đối / độ rộng, diện tích = tần số tương đối
[105,125) rộng 20  f =  3  chiều cao = 0.0037  diện tích = 0.075
[125,135) rộng 10  f =  9  chiều cao = 0.0225  diện tích = 0.225
[135,145) rộng 10  f = 11  chiều cao = 0.0275  diện tích = 0.275
[145,160) rộng 15  f = 10  chiều cao = 0.0167  diện tích = 0.250
[160,190) rộng 30  f =  7  chiều cao = 0.0058  diện tích = 0.175
Tổng diện tích = 1.0</div>
<p>2 classes: you only see "28 versus 12", all shape lost. 15 classes: jagged (bars 6, 5, 5, 3, 2, 2…) and hard to read. 6 classes: the peak at [135, 150) and the right tail are visible. The last part: with class widths 20, 10, 10, 15, 30 the density heights give areas 0.075, 0.225, …, which add up to exactly 1.</p>
<p><strong>(3) Shape and the position of mean vs median by simulation.</strong> 2000 values per shape, <code>seed(291)</code>.</p>
<pre><code class="language-python">import random
import statistics

random.seed(291)
N = 2000

def text_hist(data, k):
    lo, hi = min(data), max(data)
    w = (hi - lo) / k
    counts = [0] * k
    for v in data:
        i = min(int((v - lo) / w), k - 1)
        counts[i] += 1
    for i, c in enumerate(counts):
        print(f"{lo + i * w:&gt;7.1f} {c:&gt;4} " + "#" * (c // 12))

right = [random.expovariate(1 / 50) for _ in range(N)]
left = [max(right) - v for v in right]
sym = [random.gauss(50, 10) for _ in range(N)]
bi = [random.gauss(30, 5) if random.random() &lt; 0.5 else random.gauss(70, 5) for _ in range(N)]

for name, d in [("Lệch phải (đuôi dài bên phải)", right), ("Lệch trái (đuôi dài bên trái)", left),
                ("Đối xứng", sym), ("Hai đỉnh", bi)]:
    m, md = statistics.mean(d), statistics.median(d)
    print("==", name)
    print(f"   mean = {m:.2f}, median = {md:.2f}, mean - median = {m - md:.2f}")
    text_hist(d, 10)

near = sum(1 for v in bi if abs(v - statistics.mean(bi)) &lt;= 5)
print("Hai đỉnh: số quan sát cách mean không quá 5:", near, "trên", N)</code></pre>
<div class="out">== Lệch phải (đuôi dài bên phải)
   mean = 51.26, median = 35.70, mean - median = 15.56
    0.0 1078 #########################################################################################
   40.8  510 ##########################################
   81.7  233 ###################
  122.5  108 #########
  163.3   34 ##
  204.2   17 #
  245.0   11 
  285.8    4 
  326.7    3 
  367.5    2 
== Lệch trái (đuôi dài bên trái)
   mean = 357.06, median = 372.62, mean - median = -15.56
    0.0    2 
   40.8    3 
   81.7    4 
  122.5   11 
  163.3   17 #
  204.2   34 ##
  245.0  108 #########
  285.8  233 ###################
  326.6  510 ##########################################
  367.5 1078 #########################################################################################
== Đối xứng
   mean = 50.20, median = 50.21, mean - median = -0.01
   18.0    8 
   24.5   50 ####
   31.0  152 ############
   37.5  329 ###########################
   44.0  482 ########################################
   50.5  472 #######################################
   57.0  334 ###########################
   63.5  126 ##########
   70.0   40 ###
   76.5    7 
== Hai đỉnh
   mean = 50.22, median = 59.77, mean - median = -9.55
   16.1   98 ########
   23.0  421 ###################################
   29.9  382 ###############################
   36.8   67 #####
   43.7    4 
   50.6   11 
   57.5  137 ###########
   64.4  481 ########################################
   71.3  352 #############################
   78.2   47 ###
Hai đỉnh: số quan sát cách mean không quá 5: 7 trên 2000</div>
<p>Right-skewed: mean 51.26 versus median 35.70 (mean larger by 15.56); left-skewed is the mirror image so the difference is −15.56; symmetric: difference −0.01, near 0; bimodal: mean 50.22 sits in the dip, only 7 of 2000 observations are within 5 of the mean. The right-skewed picture — tallest first bar and a long tail — is the familiar shape of response times.</p>
<p><strong>(4) Time sequence: same histogram, a very different story.</strong></p>
<pre><code class="language-python">import random

# 24 ngày: thời gian phản hồi trung bình mỗi ngày (ms), tăng dần (số giả định)
y = [118, 124, 121, 127, 125, 131, 128, 134, 133, 139, 136, 142,
     141, 146, 144, 150, 149, 153, 152, 158, 156, 161, 160, 165]

def text_hist(data, start, width, k):
    for i in range(k):
        a = start + i * width
        f = sum(1 for v in data if a &lt;= v &lt; a + width)
        print(f"[{a:&gt;3},{a + width:&gt;3}) {f:&gt;2} " + "#" * f)

print("Histogram (bỏ qua thứ tự):")
text_hist(y, 115, 10, 6)

def time_plot(data, lo, hi, cols=40):
    for t, v in enumerate(data, start=1):
        pos = round((v - lo) / (hi - lo) * (cols - 1))
        print(f"ngày {t:&gt;2} |" + " " * pos + "*" + f"  {v}")

print("Biểu đồ chuỗi thời gian (cột = giá trị, dòng = thời điểm):")
time_plot(y, 115, 170)

print("Trung bình 12 ngày đầu =", round(sum(y[:12]) / 12, 2), "; 12 ngày sau =", round(sum(y[12:]) / 12, 2))

random.seed(7)
z = y[:]
random.shuffle(z)
print("Xáo trộn thứ tự: histogram y hệt?", sorted(z) == sorted(y))
print("Trung bình 12 đầu / 12 sau sau khi xáo:", round(sum(z[:12]) / 12, 2), "/", round(sum(z[12:]) / 12, 2))

# 28 ngày có chu kỳ 7 ngày: cuối tuần cao hơn (mô phỏng)
random.seed(11)
w = [100 + (40 if d % 7 in (5, 6) else 0) + random.randint(-6, 6) for d in range(28)]
print("Chuỗi có chu kỳ, histogram hai cụm:")
text_hist(w, 90, 10, 7)
print("Chuỗi thời gian (ngày 6, 7, 13, 14, 20, 21, 27, 28 là cuối tuần):")
time_plot(w, 90, 150)</code></pre>
<div class="out">Histogram (bỏ qua thứ tự):
[115,125)  3 ###
[125,135)  6 ######
[135,145)  5 #####
[145,155)  5 #####
[155,165)  4 ####
[165,175)  1 #
Biểu đồ chuỗi thời gian (cột = giá trị, dòng = thời điểm):
ngày  1 |  *  118
ngày  2 |      *  124
ngày  3 |    *  121
ngày  4 |         *  127
ngày  5 |       *  125
ngày  6 |           *  131
ngày  7 |         *  128
ngày  8 |             *  134
ngày  9 |             *  133
ngày 10 |                 *  139
ngày 11 |               *  136
ngày 12 |                   *  142
ngày 13 |                  *  141
ngày 14 |                      *  146
ngày 15 |                     *  144
ngày 16 |                         *  150
ngày 17 |                        *  149
ngày 18 |                           *  153
ngày 19 |                          *  152
ngày 20 |                              *  158
ngày 21 |                             *  156
ngày 22 |                                 *  161
ngày 23 |                                *  160
ngày 24 |                                   *  165
Trung bình 12 ngày đầu = 129.83 ; 12 ngày sau = 152.92
Xáo trộn thứ tự: histogram y hệt? True
Trung bình 12 đầu / 12 sau sau khi xáo: 148.17 / 134.58
Chuỗi có chu kỳ, histogram hai cụm:
[ 90,100)  6 ######
[100,110) 14 ##############
[110,120)  0 
[120,130)  0 
[130,140)  2 ##
[140,150)  6 ######
[150,160)  0 
Chuỗi thời gian (ngày 6, 7, 13, 14, 20, 21, 27, 28 là cuối tuần):
ngày  1 |       *  101
ngày  2 |        *  102
ngày  3 |          *  106
ngày  4 |       *  101
ngày  5 |       *  101
ngày  6 |                                  *  142
ngày  7 |                                  *  143
ngày  8 |     *  97
ngày  9 |    *  96
ngày 10 |          *  106
ngày 11 |        *  102
ngày 12 |       *  101
ngày 13 |                                   *  144
ngày 14 |                                  *  143
ngày 15 |          *  106
ngày 16 |    *  96
ngày 17 |   *  95
ngày 18 |       *  101
ngày 19 |     *  98
ngày 20 |                              *  136
ngày 21 |                             *  135
ngày 22 |        *  102
ngày 23 |          *  106
ngày 24 |          *  105
ngày 25 |         *  104
ngày 26 |   *  94
ngày 27 |                                  *  143
ngày 28 |                                *  140</div>
<p>The histogram of the 24 days looks "ordinary, spread 115–175", no alarm. The time sequence plot: values drift from 118 up to 165; the mean of the first 12 days is 129.83 and of the last 12 days 152.92. After shuffling, the histogram is identical (<code>True</code>) but the two halves no longer differ systematically. The second series (28 days): its histogram has two clusters (around 100 and around 140) but only the time sequence plot says the high cluster is the weekend days, a 7-day cycle.</p>

<h3>🎯 What the exam asks</h3>
<p><strong>(a) Question types for this part</strong> (drawn from real PT and FE papers, stated qualitatively): (1) given a stem-and-leaf diagram, find the mean and median, or the range, or the most frequent value, or the values on a stem, or the third quartile Q<sub>3</sub> (lesson 5.5); (2) given raw numbers, pick the <em>correct frequency distribution</em> among three tables (one of counts, one of percentages, one cumulative "≤"); (3) compare the frequencies of two intervals from a table of raw data; (4) given a frequency table, find the mode or how many observations are below a threshold; (5) concept items: shape, mean vs median, which plot shows a trend over time. Answers are usually rounded to 4 decimals; wrong options are typically the result of a mistake: reading the leaf instead of the number, taking the 5th value instead of the average of the two middle values, missing or adding one class when accumulating, mixing up "skewed right/left".</p>
<p><strong>(b) Six exam-style questions</strong> (my own numbers; answers checked by <code>08-de.py</code> below).</p>

<p><strong>Question 1.</strong> A stem-and-leaf diagram (stem = tens digit, leaf = units digit) shows: 1 | 3 6; 2 | 0 4 4 9; 3 | 1 5; 5 | 2 8. What are the mean and median of the data?<br>A. Mean = 30.2, Median = 26.5 &nbsp;·&nbsp; B. Mean = 30.2, Median = 24 &nbsp;·&nbsp; C. Mean = 26.5, Median = 30.2 &nbsp;·&nbsp; D. Mean = 30.2, Median = 29</p>
<p><strong>Answer: A.</strong> Data: 13, 16, 20, 24, 24, 29, 31, 35, 52, 58 (n = 10, sum 302) ⇒ mean = 30.2. n is even: median = (5th value + 6th value)/2 = (24 + 29)/2 = 26.5. <em>Why the wrong options tempt:</em> B takes the 5th value (or the mode 24) instead of the average of the two middle values; C swaps the two numbers; D takes only the 6th value.</p>

<p><strong>Question 2.</strong> Waiting times (minutes) of 30 customers were grouped: [0,10): 6, [10,20): 11, [20,30): 9, [30,40): 3, [40,50): 1. What proportion of customers waited less than 30 minutes?<br>A. 0.3000 &nbsp;·&nbsp; B. 0.5667 &nbsp;·&nbsp; C. 0.8667 &nbsp;·&nbsp; D. 0.9667</p>
<p><strong>Answer: C.</strong> "Less than 30" = the first three classes: 6 + 11 + 9 = 26; 26/30 = 0.8667. <em>Wrong options:</em> A takes only the class [20, 30) (9/30); B adds only the first two classes, missing one (17/30); D adds an extra class [30, 40) (29/30) — those values are ≥ 30 so they must not be counted.</p>

<p><strong>Question 3.</strong> A data set has n = 64 observations with range 56. Using the guideline "number of classes ≈ √n", what is the smallest class width you should use?<br>A. 8 &nbsp;·&nbsp; B. 7 &nbsp;·&nbsp; C. 0.875 &nbsp;·&nbsp; D. 14</p>
<p><strong>Answer: B.</strong> k ≈ √64 = 8 classes; w ≥ range / k = 56 / 8 = 7. <em>Wrong options:</em> A is the number of classes k, not the width; C is 56/64 (dividing by n instead of k); D is 56/4 (the wrong number of classes).</p>

<p><strong>Question 4.</strong> The histogram of monthly salaries at a company has a long tail to the right (a few very high salaries). Which statement is most likely true?<br>A. The mean is smaller than the median &nbsp;·&nbsp; B. The mean equals the median because salaries are symmetric &nbsp;·&nbsp; C. The mode is larger than the mean &nbsp;·&nbsp; D. The mean is larger than the median</p>
<p><strong>Answer: D.</strong> The right tail drags the mean to the right ⇒ mean &gt; median. <em>Wrong options:</em> A is the opposite direction (for left skew); B describes a symmetric shape; C: for right skew the mode is usually below the mean, not above.</p>

<p><strong>Question 5.</strong> A server's hourly average response time was recorded for 30 hours. The histogram looks symmetric and bell-shaped, but the time sequence plot rises steadily. What is the best conclusion?<br>A. The process is stable, so the histogram is enough &nbsp;·&nbsp; B. The process mean is drifting upward, so the overall mean does not describe any particular hour &nbsp;·&nbsp; C. The data are bimodal &nbsp;·&nbsp; D. The data contain outliers</p>
<p><strong>Answer: B.</strong> A histogram ignores order; the time sequence plot reveals the trend. <em>Wrong options:</em> A is the classic mistake "bell shape ⇒ stable"; C and D have no support in the description.</p>

<p><strong>Question 6.</strong> Consider the stem-and-leaf display (stem = tens, leaf = units): 1 | 2 2 5 7; 2 | 0 3 3 3 8; 3 | 1 1 4. Which data value occurs most often?<br>A. 23 &nbsp;·&nbsp; B. 3 &nbsp;·&nbsp; C. 12 &nbsp;·&nbsp; D. 31</p>
<p><strong>Answer: A.</strong> The value 23 (stem 2, leaf 3) occurs 3 times; 12 and 31 occur only twice. <em>Wrong option:</em> B is the LEAF 3 (it appears 3 times) but 3 is not a value in the data.</p>
<pre><code class="language-python">import math
import statistics

# Câu 1: thân-lá (thân = chục, lá = đơn vị): 1|3 6  2|0 4 4 9  3|1 5  5|2 8
d1 = [13, 16, 20, 24, 24, 29, 31, 35, 52, 58]
print("Câu 1: n =", len(d1), "; mean =", round(statistics.mean(d1), 4), "; median =", statistics.median(d1), "; mode =", statistics.multimode(d1))
print("   thứ 5 =", sorted(d1)[4], "; thứ 6 =", sorted(d1)[5])

# Câu 2: bảng tần số, tỉ lệ quan sát &lt; 30
freq = [6, 11, 9, 3, 1]
n = sum(freq)
print("Câu 2: n =", n, "; tỉ lệ (&lt; 30) =", round(sum(freq[:3]) / n, 4))
print("   chỉ lớp [20,30):", round(9 / n, 4), "; tới hết lớp [30,40):", round(sum(freq[:4]) / n, 4), "; hai lớp đầu:", round(sum(freq[:2]) / n, 4))

# Câu 3: số lớp và độ rộng
n3, rng = 64, 56
k = round(math.sqrt(n3))
print("Câu 3: √n =", math.sqrt(n3), "=&gt; k =", k, "; độ rộng ≥", rng / k)
print("   nhiễu: k =", k, "; range/n =", rng / n3, "; range/4 =", rng / 4)

# Câu 4: lệch phải =&gt; mean &gt; median (xem mô phỏng ở chương trình 06)
print("Câu 4: đuôi dài bên phải =&gt; mean &gt; median")

# Câu 5: chuỗi thời gian — histogram không giữ thứ tự (xem chương trình 07)
print("Câu 5: biểu đồ chuỗi thời gian cho thấy xu hướng/chu kỳ theo thời gian")

# Câu 6: thân-lá: 1|2 2 5 7  2|0 3 3 3 8  3|1 1 4
d6 = [12, 12, 15, 17, 20, 23, 23, 23, 28, 31, 31, 34]
print("Câu 6: giá trị gặp nhiều nhất:", statistics.multimode(d6), "; lá 3 xuất hiện", sum(1 for v in d6 if v % 10 == 3), "lần; giá trị 12 xuất hiện", d6.count(12), "lần")</code></pre>
<div class="out">Câu 1: n = 10 ; mean = 30.2 ; median = 26.5 ; mode = [24]
   thứ 5 = 24 ; thứ 6 = 29
Câu 2: n = 30 ; tỉ lệ (&lt; 30) = 0.8667
   chỉ lớp [20,30): 0.3 ; tới hết lớp [30,40): 0.9667 ; hai lớp đầu: 0.5667
Câu 3: √n = 8.0 =&gt; k = 8 ; độ rộng ≥ 7.0
   nhiễu: k = 8 ; range/n = 0.875 ; range/4 = 14.0
Câu 4: đuôi dài bên phải =&gt; mean &gt; median
Câu 5: biểu đồ chuỗi thời gian cho thấy xu hướng/chu kỳ theo thời gian
Câu 6: giá trị gặp nhiều nhất: [23] ; lá 3 xuất hiện 3 lần; giá trị 12 xuất hiện 2 lần</div>
<p><strong>(c) Quick tips and self-checks.</strong> Stem-and-leaf: count leaves to get n and to see which row holds the median; you do not need to rewrite all the data. Frequency tables: frequencies add to n, relative frequencies add to 1, the last cumulative value equals n, and cumulative values never decrease. For "below a threshold", stop at the class whose right end equals the threshold. Proportions lie in [0, 1]. Mean versus median: look at the tail, not the peak. For "which plot" questions look for the words "over time / trend / cycle" ⇒ time sequence plot.</p>
<p><strong>(d) Frequent slips:</strong> reading the leaf instead of the value; computing the median as the n/2-th value instead of position (n + 1)/2 or the average of the two middle values; missing or adding one class when accumulating; confusing skewed right with "data piled on the right"; plotting frequency with unequal widths; concluding "stable" from a histogram.</p>

<h3>How it is done at work</h3>
<p>You read an API log with 300 calls (made-up numbers). Reporting "average 50.1 ms" sounds fine. But the histogram (program 10) shows two clusters: one around 20 ms (cache hit) and one around 120 ms (cache miss); the median is only 21.9 ms, the 95th percentile (p95) reaches 133.5 ms, and just 3 of 300 calls lie around the "average". The right decision: raise the cache hit rate or shorten the miss path, not "optimise the 50 ms level". Real tools: Excel (Data Analysis → Histogram, or <code>COUNTIFS</code>), Python + <code>statistics</code> as above, SQL (<code>width_bucket</code> in PostgreSQL, or <code>FLOOR(latency / 10) * 10</code> with <code>GROUP BY</code>), and the latency chart in a monitoring tool. For data over time (5xx errors per hour, RAM per minute) the time sequence plot is the first chart to open: you will see jumps after each deploy or cycles around peak hours.</p>
<pre><code class="language-python">import random
import statistics

random.seed(2026)
# 300 lần gọi API (số giả định): 70% trúng cache (~20 ms), 30% trượt cache (~120 ms)
lat = []
for _ in range(300):
    if random.random() &lt; 0.7:
        lat.append(random.gauss(20, 4))
    else:
        lat.append(random.gauss(120, 15))

print("mean =", round(statistics.mean(lat), 1), "ms")
print("median =", round(statistics.median(lat), 1), "ms")
p95 = statistics.quantiles(lat, n=100, method="inclusive")[94]
print("p95 =", round(p95, 1), "ms")

lo, hi, k = 0, 160, 16
w = (hi - lo) / k
for i in range(k):
    a = lo + i * w
    f = sum(1 for v in lat if a &lt;= v &lt; a + w)
    print(f"[{a:&gt;3.0f},{a + w:&gt;3.0f}) {f:&gt;3} " + "#" * (f // 3))

mid = sum(1 for v in lat if 50 &lt;= v &lt;= 90)
print("Số request có độ trễ 50 đến 90 ms (quanh mean):", mid, "trên", len(lat))</code></pre>
<div class="out">mean = 50.1 ms
median = 21.9 ms
p95 = 133.5 ms
[  0, 10)   0 
[ 10, 20) 112 #####################################
[ 20, 30)  94 ###############################
[ 30, 40)   2 
[ 40, 50)   0 
[ 50, 60)   0 
[ 60, 70)   0 
[ 70, 80)   1 
[ 80, 90)   2 
[ 90,100)   6 ##
[100,110)  15 #####
[110,120)  29 #########
[120,130)  15 #####
[130,140)  18 ######
[140,150)   4 #
[150,160)   2 
Số request có độ trễ 50 đến 90 ms (quanh mean): 3 trên 300</div>
<div class="note-ct">For cuongthai.com (all figures are assumed numbers): if page load time rises from 400 ms to 600 ms over two weeks after a new feature, the histogram of the two weeks combined still looks "one peak, a bit wide"; only the time sequence plot exposes the break on the deploy day.</div>

<h3>The interviewer will ask</h3>
<ul>
<li><strong>"Why not just report the average response time?"</strong> — Because the average is dragged by long tails and hidden groups; two groups at 20 ms and 120 ms give a mean ≈ 50 ms that matches no request. I draw a histogram to see the shape, then report the median and p95 (or p99), with the mean only if needed.</li>
<li><strong>"For right-skewed data, how do mean and median differ, and which do you report?"</strong> — The mean is larger because the right tail pulls it. For skewed data (salaries, latency) I report the median or percentiles; the mean is useful when you need a total (total cost = mean × n).</li>
<li><strong>"How do you know a metric is getting worse over time?"</strong> — Draw a time sequence plot in collection order: the histogram and the mean ignore order so they miss trends and cycles; compare the first half with the second half, and only then use the tests of later chapters.</li>
</ul>

<h3>★ Advanced / outside the textbook (not examined)</h3>
<ul>
<li><strong>Other rules for the number of classes.</strong> Sturges' rule: k = ⌈log<sub>2</sub> n⌉ + 1 (n = 40 gives 7 classes). Freedman–Diaconis rule: width w = 2 · IQR / n<sup>1/3</sup> (IQR is the interquartile range — lesson 5.5). For n = 5000 exponential samples, √n = 70.7 classes, Sturges 14 classes, Freedman–Diaconis gives width 6.25 (≈ 78 classes): each rule is a choice, none is "absolutely right". Exams following Montgomery use √n.</li>
<li><strong>Density histogram and the PDF.</strong> With large n and ever narrower classes, the density histogram approaches the PDF curve (program 11 against the exponential PDF: density 0.0165 versus f = 0.0164, area of the first 8 bars 0.959 matches P(X &lt; 160) = 0.959). This is the bridge from descriptive statistics to probability.</li>
<li><strong>Back-to-back stem-and-leaf.</strong> Two groups share a central stem column, group A's leaves grow to the left and group B's to the right — one picture to compare two distributions, handy when both groups are small.</li>
</ul>
<pre><code class="language-python">import math
import random
import statistics

random.seed(5)
N = 5000
x = [random.expovariate(1 / 50) for _ in range(N)]   # mean 50 =&gt; λ = 1/50

# Histogram mật độ: chiều cao = (số quan sát / N) / độ rộng, diện tích tổng = 1
w = 20
print("Mật độ thực nghiệm so với hàm mật độ mũ f(x) = λ e^(−λx), λ = 0.02")
area = 0
for i in range(8):
    a = i * w
    f = sum(1 for v in x if a &lt;= v &lt; a + w)
    h = f / N / w
    area += h * w
    mid = a + w / 2
    pdf = 0.02 * math.exp(-0.02 * mid)
    print(f"[{a:&gt;3},{a + w:&gt;3}) mật độ = {h:.4f}   f(điểm giữa) = {pdf:.4f}")
print("Diện tích 8 cột đầu =", round(area, 3), "; lý thuyết P(X &lt; 160) =", round(1 - math.exp(-0.02 * 160), 3))

# So sánh ba quy tắc chọn số lớp
n = N
q = statistics.quantiles(x, n=4, method="inclusive")
iqr = q[2] - q[0]
fd = 2 * iqr / n ** (1 / 3)
print("n =", n, "; √n =", round(math.sqrt(n), 1), "; Sturges =", math.ceil(math.log2(n)) + 1)
print("Freedman–Diaconis: độ rộng =", round(fd, 2), "=&gt; số lớp ≈", math.ceil((max(x) - min(x)) / fd))</code></pre>
<div class="out">Mật độ thực nghiệm so với hàm mật độ mũ f(x) = λ e^(−λx), λ = 0.02
[  0, 20) mật độ = 0.0165   f(điểm giữa) = 0.0164
[ 20, 40) mật độ = 0.0111   f(điểm giữa) = 0.0110
[ 40, 60) mật độ = 0.0076   f(điểm giữa) = 0.0074
[ 60, 80) mật độ = 0.0052   f(điểm giữa) = 0.0049
[ 80,100) mật độ = 0.0027   f(điểm giữa) = 0.0033
[100,120) mật độ = 0.0023   f(điểm giữa) = 0.0022
[120,140) mật độ = 0.0016   f(điểm giữa) = 0.0015
[140,160) mật độ = 0.0011   f(điểm giữa) = 0.0010
Diện tích 8 cột đầu = 0.959 ; lý thuyết P(X &lt; 160) = 0.959
n = 5000 ; √n = 70.7 ; Sturges = 14
Freedman–Diaconis: độ rộng = 6.25 =&gt; số lớp ≈ 78</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Bug reports filed per day over 20 days (made-up numbers): 23, 31, 18, 27, 35, 22, 29, 41, 26, 24, 33, 19, 28, 25, 30, 37, 21, 26, 32, 28. <strong>Compute by hand on paper first:</strong> n, √n, range, class width, the stem-and-leaf (stem = tens, leaf = units).</li>
<li>Build the frequency table with width 5 starting at 15: frequency, relative, cumulative. Check Σ f = 20.</li>
<li>Compute the mean and median, compare them, and conclude the shape (right-skewed, left-skewed or nearly symmetric).</li>
<li>Run <code>09-thuc-hanh.py</code> (code below) to compare.</li>
</ol>
<p><strong>Done when:</strong> you have n = 20, √20 ≈ 4.47, range = 23; row 2 of the stem-and-leaf has 11 leaves; the class frequencies [15, 20) … [40, 45) are 2, 4, 7, 4, 2, 1; mean = 27.75, median = 27.5, difference 0.25 ⇒ nearly symmetric.</p></div>
<pre><code class="language-python">import math
import statistics

# 20 ngày, mỗi ngày số báo lỗi (bug report) gửi về (số giả định)
x = [23, 31, 18, 27, 35, 22, 29, 41, 26, 24, 33, 19, 28, 25, 30, 37, 21, 26, 32, 28]
n = len(x)
print("n =", n, "; √n =", round(math.sqrt(n), 2), "; min =", min(x), "; max =", max(x), "; range =", max(x) - min(x))

rows = {}
for v in sorted(x):
    rows.setdefault(v // 10, []).append(v % 10)
print("Thân-lá (thân = chục, lá = đơn vị):")
for s in sorted(rows):
    print(f"{s} | " + " ".join(str(l) for l in rows[s]))

print("Bảng tần số, độ rộng 5, bắt đầu từ 15:")
cum = 0
for a in range(15, 45, 5):
    f = sum(1 for v in x if a &lt;= v &lt; a + 5)
    cum += f
    print(f"[{a},{a + 5}) f = {f}  tương đối = {f / n:.2f}  tích luỹ = {cum}")
print("mean =", statistics.mean(x), "; median =", statistics.median(x))
print("mean - median =", round(statistics.mean(x) - statistics.median(x), 2))</code></pre>
<div class="out">n = 20 ; √n = 4.47 ; min = 18 ; max = 41 ; range = 23
Thân-lá (thân = chục, lá = đơn vị):
1 | 8 9
2 | 1 2 3 4 5 6 6 7 8 8 9
3 | 0 1 2 3 5 7
4 | 1
Bảng tần số, độ rộng 5, bắt đầu từ 15:
[15,20) f = 2  tương đối = 0.10  tích luỹ = 2
[20,25) f = 4  tương đối = 0.20  tích luỹ = 6
[25,30) f = 7  tương đối = 0.35  tích luỹ = 13
[30,35) f = 4  tương đối = 0.20  tích luỹ = 17
[35,40) f = 2  tương đối = 0.10  tích luỹ = 19
[40,45) f = 1  tương đối = 0.05  tích luỹ = 20
mean = 27.75 ; median = 27.5
mean - median = 0.25</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">stem-and-leaf diagram</span><span class="v">a digit display that keeps every observation; the stem is the leading part, the leaf the last digit.</span></div>
<div class="kv"><span class="k">frequency / relative frequency</span><span class="v">number of observations in a class / the proportion f/n.</span></div>
<div class="kv"><span class="k">cumulative frequency</span><span class="v">running total of frequencies from the first class to the class considered.</span></div>
<div class="kv"><span class="k">class width, midpoint</span><span class="v">w = right end − left end; m = (left end + right end)/2.</span></div>
<div class="kv"><span class="k">histogram</span><span class="v">a frequency table drawn as touching bars; bar area is proportional to the share of observations.</span></div>
<div class="kv"><span class="k">skewed right / left</span><span class="v">long tail on the right: mean &gt; median; on the left: mean &lt; median.</span></div>
<div class="kv"><span class="k">bimodal</span><span class="v">a histogram with two clusters, often two groups mixed together.</span></div>
<div class="kv"><span class="k">time sequence plot</span><span class="v">values drawn in collection order; reveals trend, cycles and jumps.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A stem-and-leaf keeps the data: attach stem + leaf to read it back; n = number of leaves; the median is at position (n + 1)/2 — count leaves from the top.</li>
<li>Frequency table: f, f/n, cumulative F; check Σ f = n and Σ f/n = 1; choose k ≈ √n classes (about 5–20), w ≥ (max − min)/k rounded up; classes [a, b) are disjoint with no gaps.</li>
<li>A histogram is the frequency table drawn as touching bars; with unequal classes height = f/(n·w) and area = share of observations — the empirical PDF.</li>
<li>Shape: long right tail ⇒ mean &gt; median; long left tail ⇒ mean &lt; median; symmetric ⇒ mean ≈ median; bimodal ⇒ the mean may fall in the dip, look for two groups.</li>
<li>A time sequence plot keeps the order, so it shows trends and cycles that the histogram, stem-and-leaf and mean ignore; draw it before reporting the average of data collected over time.</li>
<li>Exam favourites: read a stem-and-leaf, pick the right frequency table, accumulate "below", shape and mean vs median, which plot shows a trend. Practise at the <a href="/exam?course=MAS291">MAS291 exam room</a>.</li>
</ul>
<a class="link-card" href="https://www.itl.nist.gov/div898/handbook/eda/section3/histogram.htm" target="_blank" rel="noopener"><span class="lc-ico">📊</span><span class="lc-body"><span class="lc-title">NIST/SEMATECH e-Handbook — Histogram</span><span class="lc-sub">How to read histogram shapes (skewed, bimodal…) with examples from the US standards institute.</span></span></a>
<a class="link-card" href="https://www.itl.nist.gov/div898/handbook/eda/section3/runseqpl.htm" target="_blank" rel="noopener"><span class="lc-ico">📈</span><span class="lc-body"><span class="lc-title">NIST/SEMATECH e-Handbook — Run-sequence plot</span><span class="lc-sub">A plot in collection order (the same idea as a time sequence plot): how to spot trends and jumps.</span></span></a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Stem-and-leaf_display" target="_blank" rel="noopener"><span class="lc-ico">🌿</span><span class="lc-body"><span class="lc-title">Wikipedia — Stem-and-leaf display</span><span class="lc-sub">More examples of building stem-and-leaf displays, split stems and back-to-back displays.</span></span></a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Python — statistics module</span><span class="lc-sub">mean, median, multimode, quantiles used in this lesson's programs.</span></span></a>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-5-tu-phan-vi-box-plot"><span class="lc-ico">▶</span><span class="lc-body"><span class="lc-title">Lesson 5.5 — Quartiles, box plots, outliers</span><span class="lc-sub">The fifth tool for looking at data: the five-number summary and spotting odd values.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 5 · Bài 5.4 · Montgomery mục 6.2, 6.3, 6.5 — Thân-lá, Bảng tần số &amp; Histogram, Biểu đồ chuỗi thời gian</span>
<h2>Nhìn dữ liệu trước khi tính: thân-lá giữ nguyên từng số, histogram cho thấy hình dạng, biểu đồ chuỗi thời gian cho thấy diễn biến theo thời gian</h2>
<p class="lead">Bài 5.3 thu một cột số về vài con số (x̄, s). Nhưng vài con số có thể che mất câu chuyện: dữ liệu lệch về một phía? có hai nhóm trộn lẫn? đang tăng dần theo ngày? Bài này dạy bốn công cụ "nhìn" dữ liệu: <strong>biểu đồ thân-lá</strong> (stem-and-leaf), <strong>bảng tần số</strong> (frequency table), <strong>histogram</strong> và <strong>biểu đồ chuỗi thời gian</strong> (time sequence plot). Học xong bạn đọc ngược thân-lá ra dữ liệu và tìm trung vị, lập bảng tần số tương đối/tích luỹ, chọn số lớp, nhìn histogram nói được lệch trái hay phải và mean lớn hơn hay nhỏ hơn median, hiểu vì sao có chuyện histogram bỏ sót mà biểu đồ chuỗi thời gian bắt được, và tự dựng tất cả bằng chữ trong Python.</p>
<div class="callout ok"><strong>Phần này ứng với:</strong> Montgomery &amp; Runger mục <strong>6.2</strong> "Stem-and-Leaf Diagram" (biểu đồ thân-lá), <strong>6.3</strong> "Frequency Distributions and Histograms" (bảng phân phối tần số và histogram) và <strong>6.5</strong> "Time Sequence Plots" (biểu đồ chuỗi thời gian); FLM <strong>Chương 6 giáo trình, buổi 27–30</strong>, CLO5. Trên web chương này đánh số là Chương 5 nên bài là 5.4. Bài nối tiếp <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-3-tom-tat-so">bài 5.3</a> (x̄, trung vị, mode, s², s — bài này dùng lại chúng để đọc thân-lá và so mean với median). Bạn đã xem bản tóm tắt ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-bieu-do-bang-tra">video 5.2</a>; bài này đi sâu: trực giác, ví dụ tính tay, Python, dạng đề. <strong>Không dạy ở đây:</strong> tứ phân vị, phân vị, box plot (Montgomery 6.4) và quy tắc ngoại lai — xem <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-5-tu-phan-vi-box-plot">bài 5.5</a> (bài 5.5 cũng dùng lại câu "đọc phần tử thứ k từ thân-lá" ở mục 2).</div>

<h3>0. Đọc thuật ngữ và ký hiệu trước khi vào bài</h3>
<p>Bạn sợ ký hiệu? Mỗi ký hiệu dưới đây chỉ là viết tắt của một câu thường. Đọc to một lần.</p>
<div class="kv-grid">
<div class="kv"><span class="k">stem (thân) / leaf (lá)</span><span class="v">một số được cắt làm hai: phần đầu là thân (vd chữ số hàng chục), phần cuối là lá (vd chữ số hàng đơn vị). 47 → thân 4, lá 7.</span></div>
<div class="kv"><span class="k">class / bin (lớp)</span><span class="v">một khoảng giá trị, vd [120, 135): từ 120 đến dưới 135. Histogram chia trục số thành các lớp liền nhau.</span></div>
<div class="kv"><span class="k">frequency f<sub>i</sub> (tần số)</span><span class="v">có bao nhiêu quan sát rơi vào lớp thứ i. "f<sub>i</sub>" đọc là "f chỉ số i". Σ f<sub>i</sub> = n (Σ đọc là xích-ma, nghĩa là cộng hết lại).</span></div>
<div class="kv"><span class="k">relative frequency f<sub>i</sub> / n (tần số tương đối)</span><span class="v">tần số chia cho tổng số quan sát: tỉ lệ (hoặc %) quan sát nằm trong lớp. Cộng mọi lớp = 1.</span></div>
<div class="kv"><span class="k">cumulative frequency F<sub>i</sub> (tần số tích luỹ)</span><span class="v">cộng dồn từ lớp đầu tới lớp i: F<sub>i</sub> = f<sub>1</sub> + f<sub>2</sub> + … + f<sub>i</sub>. Cho biết "có bao nhiêu quan sát nhỏ hơn mút phải của lớp i".</span></div>
<div class="kv"><span class="k">class width w (độ rộng lớp), midpoint m<sub>i</sub> (điểm giữa)</span><span class="v">w = mút phải − mút trái; m<sub>i</sub> = (mút trái + mút phải) / 2.</span></div>
<div class="kv"><span class="k">skewed (lệch) · symmetric (đối xứng) · bimodal (hai đỉnh)</span><span class="v">các kiểu hình dạng của histogram, mục 4.</span></div>
<div class="kv"><span class="k">time sequence plot (biểu đồ chuỗi thời gian)</span><span class="v">trục ngang là thời điểm đo (theo thứ tự thu), trục dọc là giá trị; các điểm nối với nhau.</span></div>
</div>
<p><strong>Từ khoá tiếng Anh trong đề báo hiệu dạng bài:</strong> "<em>stem-and-leaf</em> diagram / display" (đọc ngược ra số, tính mean/median/mode/range) · "<em>frequency distribution</em>" / "<em>relative frequency</em>" / "<em>cumulative</em>" (lập hoặc chọn bảng đúng; "≤" là tích luỹ, % là tương đối) · "<em>how many</em> observations are less than…" (cộng dồn tần số) · "<em>skewed to the right</em>" (đuôi dài bên phải) · "<em>symmetric</em>" · "<em>bimodal</em>" · "<em>time series / time sequence plot</em>" · "<em>trend</em>" (xu hướng) · "<em>mode</em> from a frequency table" (lớp hoặc giá trị có tần số lớn nhất).</p>

<h3>1. Vì sao phải VẼ trước khi tính?</h3>
<p>Năm 1973, nhà thống kê Francis Anscombe công bố bốn tập dữ liệu nhỏ (mỗi tập 11 điểm, bài báo "Graphs in Statistical Analysis") có trung bình, phương sai, hệ số tương quan và đường hồi quy gần như y hệt nhau — nhưng khi vẽ ra thì bốn hình hoàn toàn khác: một đám điểm gần đường thẳng, một đường cong, một đường thẳng bị một điểm lạ kéo lệch, một đám điểm thẳng đứng. Bài học: <strong>con số tóm tắt trả lời "bao nhiêu", hình vẽ trả lời "trông như thế nào"</strong>; thiếu một trong hai là mù một mắt. (Bài 5.3 có chương trình Anscombe nếu bạn muốn xem lại.)</p>
<p>Với kỹ sư phần mềm: trước khi báo "API trung bình 50 ms", hãy xem phân phối. Nếu 70% request chạy 20 ms và 30% chạy 120 ms thì "trung bình 50 ms" không mô tả request nào cả (chương trình 10 sẽ cho bạn thấy). Bốn công cụ trong bài này là cách rẻ nhất để nhìn.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Thân-lá (6.2)</span><span class="lz-v">Giữ NGUYÊN từng số, vẽ bằng chữ số. Hợp n nhỏ (khoảng vài chục). Đọc ngược ra dữ liệu, đọc trung vị.</span></div>
<div class="lz-layer"><span class="lz-k">Bảng tần số (6.3)</span><span class="lz-v">Gộp số vào lớp, đếm. Cho tần số, tương đối, tích luỹ. Hợp n lớn, là nguyên liệu của histogram.</span></div>
<div class="lz-layer"><span class="lz-k">Histogram (6.3)</span><span class="lz-v">Bảng tần số vẽ thành cột liền nhau. Cho thấy hình dạng: đối xứng, lệch, hai đỉnh. KHÔNG nhớ thứ tự thu số.</span></div>
<div class="lz-layer"><span class="lz-k">Chuỗi thời gian (6.5)</span><span class="lz-v">Vẽ theo thứ tự thu. Cho thấy xu hướng, chu kỳ, bước nhảy — thứ mà ba công cụ trên đều bỏ qua.</span></div>
</div>

<h3>2. Biểu đồ thân-lá (Montgomery 6.2): dựng, đọc ngược, tìm trung vị</h3>
<p><strong>Ý tưởng.</strong> Mỗi số được cắt làm hai: <em>thân</em> là phần đầu, <em>lá</em> là chữ số cuối. Các thân xếp thành một cột dọc; lá của từng số viết ngang hàng với thân của nó. Giống như xếp hàng theo tổ: mỗi tổ (thân) là một hàng, mỗi người (lá) đứng nối đuôi; hàng nào dài là tổ đông.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Cắt mỗi số</span><span class="lz-d">Thân = các chữ số đầu, lá = chữ số cuối. Với số 47 và đơn vị chục: thân 4, lá 7.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Liệt kê thân</span><span class="lz-d">Từ thân nhỏ nhất tới lớn nhất, kể cả thân không có lá (để khoảng trống không bị giấu).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Ghi lá</span><span class="lz-d">Mỗi quan sát ghi lá của nó bên cạnh thân. Sắp lá tăng dần trong từng hàng cho dễ đọc (ordered).</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Ghi khoá đọc</span><span class="lz-d">Vd "4 | 7 nghĩa là 47". Không có khoá thì 3 | 2 có thể là 32, 3.2 hay 0.32.</span></div>
</div>
<p>Hình dưới là thân-lá của 14 điểm (số giả định, thân = chục, lá = đơn vị; khoá: 4 | 5 nghĩa là 45):</p>
<pre><code class="language-text">3 | 1 4 4 8
4 | 0 2 5 6 9
5 | 3 6 6
6 | 1 7</code></pre>
<p><strong>Đọc ngược ra dữ liệu.</strong> Hàng "3 | 1 4 4 8" là bốn số 31, 34, 34, 38. Cứ ghép thân với từng lá. Lá lặp (hai chữ 4) nghĩa là số đó xuất hiện hai lần. Số lá toàn bảng = n.</p>
<div class="formula"><span class="lbl">Vị trí của trung vị trong dữ liệu đã sắp</span>vị trí = (n + 1) / 2<br>n lẻ: trung vị là giá trị ở đúng vị trí đó<br>n chẵn: trung vị = trung bình của hai giá trị ở vị trí n/2 và n/2 + 1</div>
<ul>
<li><strong>n</strong>: số quan sát = tổng số lá. Điều kiện: dữ liệu đã sắp tăng dần — thân-lá có lá sắp sẵn thì chỉ cần ĐẾM lá từ đầu hàng thân nhỏ nhất.</li>
<li>Với n = 14: vị trí (14 + 1)/2 = 7,5 nghĩa là giữa giá trị thứ 7 và thứ 8. Đếm lá: hàng 3 có 4 lá (thứ 1–4), hàng 4 có 5 lá (thứ 5–9) nên giá trị thứ 7 và thứ 8 đều nằm ở hàng 4: lá thứ 3 và thứ 4 của hàng đó là 5 và 6, tức 45 và 46, trung vị = 45.5.</li>
</ul>
<p><strong>Liên tưởng.</strong> Thân-lá giống bảng điểm dán ngoài cửa lớp đã được xếp theo khoảng điểm: không cần máy tính, nhìn là biết ai ở giữa. <strong>Mode</strong>: số có nhiều lá giống nhau nhất trong một hàng thân (chú ý: lá "3" nhiều nhất chưa chắc là giá trị nhiều nhất — phải ghép lại thân; xem bẫy bên dưới). <strong>Range</strong> = số lớn nhất − số nhỏ nhất = (thân cuối + lá cuối) − (thân đầu + lá đầu).</p>
<p><strong>Nếu… thì sao?</strong> (a) Dữ liệu có phần thập phân (3.2, 4.8): nhân ra số nguyên hoặc ghi khoá "3 | 2 = 3.2 giây"; chương trình 04 làm cả hai. (b) Quá ít thân (mọi số cùng một hai thân): <strong>tách đôi thân</strong> — dòng trên nhận lá 0–4, dòng dưới nhận lá 5–9 — giống tăng độ phân giải của ảnh. (c) n rất lớn (hàng trăm): thân-lá dài vô ích, chuyển sang histogram. (d) Xoay thân-lá nằm ngang 90° thì độ dài mỗi hàng chính là chiều cao cột histogram với lớp = một thân — thân-lá là histogram mà <em>không mất số liệu</em>. Biểu đồ này do John Tukey phổ biến trong cuốn "Exploratory Data Analysis" (1977), cùng cuốn đã đưa box plot ra rộng rãi.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đọc lá thay vì đọc số.</strong> Với hàng "2 | 0 3 3 3 8", lá xuất hiện nhiều nhất là 3 nhưng <em>không có giá trị 3</em> trong dữ liệu: giá trị là 23 (ba lần). Đề thân-lá hay hỏi "which data value occurs most often?" — luôn ghép thân + lá rồi mới đếm. Bẫy thứ hai: quên khoá đọc (3 | 2 là 32 hay 3.2?). Bẫy thứ ba: quên rằng lá lặp là số lặp, nên n = số LÁ chứ không phải số thân.</p></div>

<h3>3. Bảng tần số, tần số tương đối và tích luỹ (Montgomery 6.3)</h3>
<p>Khi có hàng chục, hàng trăm số, ta không liệt kê từng số mà gộp vào các <strong>lớp</strong> rồi đếm. Giống như thống kê lượt truy cập theo khung giờ chứ không liệt kê từng lượt.</p>
<div class="formula"><span class="lbl">Các đại lượng của bảng tần số (lớp i = 1, 2, …, k)</span>tần số: f<sub>i</sub> = số quan sát trong lớp i, Σ f<sub>i</sub> = n<br>tần số tương đối: f<sub>i</sub> / n, Σ (f<sub>i</sub> / n) = 1<br>tần số tích luỹ: F<sub>i</sub> = f<sub>1</sub> + f<sub>2</sub> + … + f<sub>i</sub>, tích luỹ tương đối = F<sub>i</sub> / n<br>điểm giữa: m<sub>i</sub> = (mút trái + mút phải) / 2<br>độ rộng lớp: w ≥ (max − min) / k, rồi làm tròn LÊN tới số đẹp</div>
<ul>
<li><strong>k</strong>: số lớp. Theo Montgomery nên dùng khoảng 5 đến 20 lớp, và gợi ý thực dụng là <strong>k ≈ √n</strong> (căn bậc hai của n). Với n = 40: √40 ≈ 6.32 nên 6 hoặc 7 lớp.</li>
<li>Các lớp phải <strong>rời nhau</strong>, <strong>phủ hết dữ liệu</strong> và (ở giáo trình) <strong>cùng độ rộng</strong>. Quy ước mút: lớp [a, b) gồm a, không gồm b — để một số nằm đúng ranh giới thì rơi vào lớp bên phải, không bị đếm hai lần. Nếu đề viết lớp nguyên kiểu "50–51, 52–53, …" thì đó là dữ liệu rời rạc nguyên, hai đầu đều thuộc lớp.</li>
<li>Khi nào dùng: đã có (hoặc sắp có) histogram, hoặc đề hỏi "bao nhiêu quan sát nhỏ hơn / lớn hơn / trong khoảng". Tích luỹ trả lời đúng loại câu hỏi "nhỏ hơn" mà không phải cộng lại từng lần.</li>
</ul>
<p><strong>Trực giác — vì sao có số lớp "vừa phải".</strong> Gộp lớp giống chọn độ phân giải của một bức ảnh. Quá ít lớp (2 lớp): ảnh mờ, mọi hình dạng biến mất. Quá nhiều lớp (mỗi lớp 1–2 quan sát): ảnh lấm tấm, mỗi cột nhảy lên xuống theo ngẫu nhiên chứ không theo quy luật. √n là điểm giữa hợp lý: n tăng thì có đủ dữ liệu để chia nhỏ hơn, nhưng chậm hơn n. Chương trình 05 vẽ cùng một bộ dữ liệu với 2, 6 và 15 lớp để bạn thấy.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tìm min, max</span><span class="lz-d">Khoảng biến thiên = max − min.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chọn k ≈ √n</span><span class="lz-d">Trong khoảng 5–20 lớp.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Độ rộng w</span><span class="lz-d">w ≥ (max − min) / k, làm tròn lên số đẹp (5, 10, 15…).</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đặt mút lớp đầu</span><span class="lz-d">Số đẹp ≤ min, để min và max đều lọt vào lớp. Các lớp: [a, a + w), [a + w, a + 2w), …</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Đếm và kiểm tra</span><span class="lz-d">Tính f, f/n, F. Kiểm: Σ f = n và tương đối cộng = 1.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — lớp chồng lấn hoặc bỏ sót.</strong> Viết lớp "10–20, 20–30" thì số 20 thuộc lớp nào? Phải chốt quy ước [a, b). Luôn kiểm Σ f<sub>i</sub> = n: nếu thiếu 1 quan sát tức là một số rơi vào khe giữa hai lớp hoặc nằm ngoài lớp cuối. Nhầm thứ hai: lấy số lớp = √n <em>rồi chia luôn</em> khoảng biến thiên cho đúng số đó và dùng độ rộng lẻ như 12.5 — không sai nhưng khó đọc; đề thường cho sẵn lớp.</p></div>

<h3>4. Histogram: hình dạng, mean và median</h3>
<p><strong>Cách vẽ.</strong> Trục ngang là các lớp, trục dọc là tần số (hoặc tần số tương đối). Mỗi lớp một cột; <strong>các cột liền nhau, không có khe</strong>, vì trục ngang là một thang liên tục — khác biểu đồ cột (bar chart) cho các nhóm rời như "Chrome / Safari / Firefox".</p>
<div class="formula"><span class="lbl">Chiều cao cột khi các lớp KHÔNG cùng độ rộng</span>chiều cao = f<sub>i</sub> / (n · w<sub>i</sub>)<br>diện tích cột = chiều cao × w<sub>i</sub> = f<sub>i</sub> / n, tổng diện tích = 1</div>
<ul>
<li><strong>w<sub>i</sub></strong>: độ rộng của lớp i. Khi mọi lớp cùng độ rộng, chiều cao tỉ lệ với f<sub>i</sub> nên vẽ thẳng tần số cũng được. Khi lớp rộng hẹp khác nhau, vẽ tần số sẽ đánh lừa mắt (lớp rộng trông "nhiều" hơn) nên phải vẽ theo mật độ: diện tích mới là thứ đại diện cho tỉ lệ quan sát.</li>
<li>Đây chính là <strong>hàm mật độ xác suất thực nghiệm</strong>: ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-4-pdf-cdf-lien-tuc">bài 4.4</a> xác suất = diện tích dưới đường PDF; ở đây tỉ lệ quan sát = diện tích cột. Chương trình 11 đặt histogram mật độ bên cạnh PDF mũ để bạn thấy hai thứ khớp.</li>
</ul>
<table>
<thead><tr><th>Hình dạng</th><th>Mô tả</th><th>mean so với median</th><th>Ví dụ đời thường</th></tr></thead>
<tbody>
<tr><td>Đối xứng (symmetric)</td><td>Hai nửa gần như phản chiếu nhau qua đỉnh</td><td>mean ≈ median</td><td>Chiều cao sinh viên cùng khoá, sai số đo</td></tr>
<tr><td>Lệch phải (skewed right)</td><td>Đuôi DÀI bên phải, phần lớn dữ liệu dồn bên trái</td><td>mean &gt; median</td><td>Lương, thời gian phản hồi API, dung lượng tệp upload</td></tr>
<tr><td>Lệch trái (skewed left)</td><td>Đuôi DÀI bên trái, phần lớn dồn bên phải</td><td>mean &lt; median</td><td>Điểm một đề thi quá dễ, tuổi thọ máy móc bền</td></tr>
<tr><td>Hai đỉnh (bimodal)</td><td>Hai cụm tách nhau, thường là hai nhóm bị trộn</td><td>mean thường rơi vào chỗ trũng giữa hai đỉnh</td><td>Cache trúng (20 ms) và trượt (120 ms); điểm lớp học giỏi/yếu</td></tr>
</tbody>
</table>
<p><strong>Trực giác — vì sao mean bị kéo về phía đuôi.</strong> Nhớ cái bập bênh ở bài 5.3: x̄ là điểm tựa để thanh thăng bằng, nên một quả cân ở xa kéo điểm tựa về phía nó. Median chỉ quan tâm "một nửa số quan sát nằm bên trái điểm này", không quan tâm các quan sát bên kia xa tới đâu. Vì thế đuôi dài bên phải kéo mean sang phải còn median gần như đứng yên: <strong>mean &gt; median</strong>. Chương trình 06 cho số liệu: với dữ liệu lệch phải mean − median ≈ +15.6, lệch trái ≈ −15.6 (đối xứng gương), đối xứng ≈ 0.</p>
<p><strong>Nếu… thì sao?</strong> Hai đỉnh thì mean ≈ 50 nhưng chỉ vài quan sát gần 50 — mean "đại diện" cho chỗ trống. Gặp histogram hai đỉnh, đừng báo một con số; hãy tìm nguyên nhân tách hai nhóm (cache trúng/trượt, hai loại người dùng, hai máy chủ). Một quy tắc nhớ: đỉnh (mode) nằm ở phía "thân" của phân phối; với lệch phải thứ tự thường là mode &lt; median &lt; mean (ghi nhận kinh nghiệm — đề thi chỉ đòi mean so với median).</p>
<p><strong>Nối với chương 4.</strong> Phân phối mũ (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-9-phan-phoi-mu">bài 4.9</a>) lệch phải: mean = 1/λ còn median = ln 2 / λ ≈ 0.693/λ nên mean &gt; median (chương trình 06 mô phỏng với mean 50, median lý thuyết ≈ 34.7). Phân phối chuẩn đối xứng nên mean = median.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "lệch phải" nghĩa là gì?</strong> Lệch phải (positively skewed) là đuôi dài nằm bên phải, còn đỉnh/khối chính lại nằm bên TRÁI. Nhiều bạn thấy khối dữ liệu dồn bên phải rồi kết luận "lệch phải" — sai, đó là lệch trái. Cách nhớ: hướng của lệch là hướng cái đuôi, và mean luôn chạy theo cái đuôi. Bẫy thứ hai: vẽ biểu đồ cột có khe cho dữ liệu liên tục; bẫy thứ ba: so sánh hai histogram có số lớp/độ rộng khác nhau mà không đổi về tần số tương đối.</p></div>

<h3>5. Biểu đồ chuỗi thời gian (Montgomery 6.5): thứ mà histogram làm mất</h3>
<p><strong>Cách vẽ.</strong> Trục ngang là thời điểm hoặc thứ tự thu dữ liệu (ngày 1, 2, 3, …), trục dọc là giá trị đo; chấm từng điểm rồi nối lại. Điều quan trọng: <strong>thứ tự được giữ nguyên</strong>.</p>
<p><strong>Vì sao cần.</strong> Thân-lá, bảng tần số, histogram, mean, s, ngay cả box plot đều chỉ quan tâm "có những giá trị nào", không quan tâm "giá trị nào đến trước". Xáo trộn dữ liệu thì mọi thứ đó không đổi — chương trình 07 xác nhận histogram của 24 ngày trước và sau khi xáo trộn là một. Nhưng một chuỗi tăng dần theo ngày và một chuỗi nhảy lung tung có cùng histogram lại kể hai câu chuyện khác hẳn: một cái đang xấu dần, cái kia ổn định.</p>
<table>
<thead><tr><th>Bạn muốn biết</th><th>Dùng</th><th>Dấu hiệu trên biểu đồ chuỗi thời gian</th></tr></thead>
<tbody>
<tr><td>Có xu hướng tăng/giảm không</td><td>Chuỗi thời gian</td><td>Các điểm trôi dần lên hoặc xuống (vd thời gian phản hồi tăng từ 118 ms lên 165 ms trong 24 ngày)</td></tr>
<tr><td>Có chu kỳ / mùa vụ không</td><td>Chuỗi thời gian</td><td>Cùng một hình lặp lại đều đặn (vd cuối tuần cao hơn, chu kỳ 7 ngày)</td></tr>
<tr><td>Có bước nhảy đột ngột không</td><td>Chuỗi thời gian</td><td>Mức trung bình đổi hẳn sau một thời điểm (vd sau lần deploy)</td></tr>
<tr><td>Độ phân tán có đổi theo thời gian không</td><td>Chuỗi thời gian</td><td>Dao động mỗi lúc một rộng hoặc hẹp</td></tr>
<tr><td>Hình dạng tổng thể của giá trị</td><td>Histogram / thân-lá</td><td>Không dùng thời gian</td></tr>
</tbody>
</table>
<p><strong>Nếu… thì sao?</strong> Các công thức ở các chương sau (khoảng tin cậy, kiểm định) giả định mẫu là <em>mẫu ngẫu nhiên</em> — các quan sát độc lập, cùng phân phối. Nếu biểu đồ chuỗi thời gian cho thấy xu hướng hay chu kỳ thì giả định đó sai, và x̄ của cả chuỗi không còn mô tả "mức hiện tại" của hệ thống. Nên vẽ chuỗi thời gian TRƯỚC khi báo trung bình của dữ liệu thu theo thời gian. Muốn học sâu về xu hướng, mùa vụ và dự báo: khoá <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-10-1-thanh-phan">Thống kê &amp; Khoa học dữ liệu, bài 10.1</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "histogram đẹp nên quy trình ổn".</strong> Histogram hình chuông không chứng minh quy trình ổn định: một quy trình đang trôi dần vẫn có thể cho histogram hình chuông. Câu trả lời đúng khi đề hỏi "plot nào cho thấy xu hướng theo thời gian?" là biểu đồ chuỗi thời gian, không phải histogram, thân-lá hay box plot.</p></div>

<h3>6. Làm bằng công cụ: Python, Excel, JavaScript</h3>
<p><strong>Python (thư viện chuẩn).</strong> Module <code>statistics</code> không có hàm vẽ histogram; ta tự đếm bằng vòng lặp (bạn sẽ thấy chỉ vài dòng). Lớp của giá trị v: <code>int((v - start) / width)</code> hoặc đếm bằng <code>a &lt;= v &lt; a + width</code>. Thân-lá: <code>divmod(v, 10)</code> cho cặp (thân, lá). Hàm <code>statistics.multimode</code> cho mọi mode.</p>
<p><strong>Excel.</strong> Add-in Analysis ToolPak → Histogram (nhập vùng dữ liệu và vùng "bin", chú ý Excel coi bin là mút PHẢI của lớp: đếm số ≤ mút); hoặc hàm <code>COUNTIFS</code> với hai điều kiện ≥ và &lt;. Biểu đồ chuỗi thời gian: Insert → Line chart trên cột có thứ tự thời gian. <strong>JavaScript/Node.</strong> Cùng ý: <code>Math.floor((v - start) / width)</code> làm chỉ số lớp rồi tăng bộ đếm trong mảng; thư viện biểu đồ chỉ làm bước vẽ, còn bước chọn lớp là của bạn.</p>
<p><strong>Máy tính cầm tay</strong> không dựng được các biểu đồ này; chỉ dùng để tính x̄, s như bài 5.3. Muốn học cách chọn biểu đồ cho đúng câu hỏi và cách biểu đồ nói dối: <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-3-2-chon-bieu-do">Thống kê &amp; Khoa học dữ liệu bài 3.2</a> và <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-3-3-bieu-do-noi-doi">bài 3.3</a>; phần nền về hình dạng phân phối và ngoại lệ có ở <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-2-2-phan-phoi-ngoai-le">bài 2.2</a>.</p>

<h3>7. Cây chọn: đề cho gì thì làm gì</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đề cho thân-lá</div><div class="lz-nsub">Ghép thân + lá thành số, đếm n = số lá. Mean = tổng / n. Median: vị trí (n + 1)/2. Mode: số lặp nhiều nhất (ghép đủ thân). Range = max − min.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Đề cho dãy số thô và bảo lập phân phối tần số</div><div class="lz-nsub">Chọn lớp, đếm, kiểm Σ f = n. Nhận ra bảng nào là đếm, bảng nào là %, bảng nào là "≤" (tích luỹ).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Đề cho bảng tần số, hỏi "bao nhiêu nhỏ hơn…"</div><div class="lz-nsub">Cộng dồn tần số các lớp phía dưới; chia n nếu hỏi tỉ lệ. Lớp trung vị: lớp đầu tiên mà tích luỹ ≥ n/2.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Đề mô tả hình dạng và hỏi mean vs median</div><div class="lz-nsub">Tìm hướng đuôi dài: phải ⇒ mean &gt; median; trái ⇒ mean &lt; median; đối xứng ⇒ gần bằng.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Đề hỏi plot nào thấy xu hướng/chu kỳ theo thời gian</div><div class="lz-nsub">Biểu đồ chuỗi thời gian (time sequence plot).</div></div></div>
</div>

<h3>✍ Ví dụ tính tay</h3>
<p><strong>Ví dụ 1 — Đọc ngược thân-lá (mức cơ bản).</strong> Cho biểu đồ thân-lá của 14 điểm (thân = chục, lá = đơn vị) như ở mục 2: hàng 3 | 1 4 4 8; hàng 4 | 0 2 5 6 9; hàng 5 | 3 6 6; hàng 6 | 1 7. Tìm n, trung bình, trung vị, mode và khoảng biến thiên.</p>
<p><em>Nhận diện dạng:</em> từ khoá "stem-and-leaf" ⇒ ghép thân + lá, rồi dùng công thức bài 5.3.</p>
<ol>
<li>Dữ liệu: 31, 34, 34, 38, 40, 42, 45, 46, 49, 53, 56, 56, 61, 67. Số lá: 4 + 5 + 3 + 2 = <strong>n = 14</strong>.</li>
<li>Tổng theo hàng: 31 + 34 + 34 + 38 = 137; 40 + 42 + 45 + 46 + 49 = 222; 53 + 56 + 56 = 165; 61 + 67 = 128. Tổng = 137 + 222 + 165 + 128 = 652.</li>
<li>Trung bình x̄ = 652 / 14 = <strong>46.5714</strong>.</li>
<li>n chẵn: trung vị là trung bình của giá trị thứ 7 và thứ 8 = (45 + 46) / 2 = <strong>45.5</strong>.</li>
<li>Mode: 34 xuất hiện hai lần và 56 cũng hai lần ⇒ dữ liệu có <strong>hai mode: 34 và 56</strong> (đề thật thường chỉ cho một giá trị lặp nhiều nhất).</li>
<li>Range = 67 − 31 = <strong>36</strong>.</li>
</ol>
<p><em>Kết luận bằng lời:</em> điểm điển hình quanh 46, nửa số bạn dưới 45.5; mean hơi lớn hơn median ⇒ lệch phải rất nhẹ vì có vài điểm cao (61, 67).</p>
<pre><code class="language-python">import statistics

# Thân-lá: thân = chữ số hàng chục, lá = chữ số hàng đơn vị (ví dụ tự đặt)
stems = {3: [1, 4, 4, 8], 4: [0, 2, 5, 6, 9], 5: [3, 6, 6], 6: [1, 7]}

data = []
for stem in stems:
    for leaf in stems[stem]:
        data.append(stem * 10 + leaf)

n = len(data)
print("Đọc ngược ra dữ liệu:", data)
print("n =", n)
print("Số lá mỗi thân:", {s: len(l) for s, l in stems.items()})
print("Tổng Σx =", sum(data))
print("Trung bình x̄ =", round(sum(data) / n, 4))
print("Giá trị thứ", n // 2, "và", n // 2 + 1, "=", data[n // 2 - 1], "và", data[n // 2])
print("Trung vị =", (data[n // 2 - 1] + data[n // 2]) / 2)
print("Mode =", statistics.multimode(data))
print("Khoảng biến thiên =", max(data), "-", min(data), "=", max(data) - min(data))
print("Kiểm bằng statistics: mean =", round(statistics.mean(data), 4), ", median =", statistics.median(data))</code></pre>
<div class="out">Đọc ngược ra dữ liệu: [31, 34, 34, 38, 40, 42, 45, 46, 49, 53, 56, 56, 61, 67]
n = 14
Số lá mỗi thân: {3: 4, 4: 5, 5: 3, 6: 2}
Tổng Σx = 652
Trung bình x̄ = 46.5714
Giá trị thứ 7 và 8 = 45 và 46
Trung vị = 45.5
Mode = [34, 56]
Khoảng biến thiên = 67 - 31 = 36
Kiểm bằng statistics: mean = 46.5714 , median = 45.5</div>

<p><strong>Ví dụ 2 — Lập bảng tần số từ 40 số thô (mức trung bình).</strong> 40 thời gian phản hồi (ms) của một API (số giả định): 138, 127, 145, 152, 121, 133, 141, 165, 130, 148, 158, 125, 139, 176, 143, 135, 150, 128, 162, 134, 146, 118, 155, 131, 142, 170, 137, 147, 112, 153, 144, 160, 131, 136, 181, 140, 149, 127, 187, 138. Lập bảng tần số, tần số tương đối và tích luỹ.</p>
<p><em>Nhận diện dạng:</em> từ khoá "frequency distribution", "relative frequency", "cumulative". Làm theo 5 bước ở mục 3.</p>
<ol>
<li>min = 112, max = 187 ⇒ khoảng biến thiên = 187 − 112 = 75. n = 40.</li>
<li>k ≈ √40 = 6.32 ⇒ chọn 6 lớp.</li>
<li>w ≥ 75 / 6 = 12.5 ⇒ làm tròn lên số đẹp <strong>w = 15</strong>.</li>
<li>Mút đầu: số đẹp ≤ 112 và sao cho 6 lớp phủ tới 187: bắt đầu 105 ⇒ các lớp [105, 120), [120, 135), [135, 150), [150, 165), [165, 180), [180, 195).</li>
<li>Đếm (liệt kê số rơi vào từng lớp): [105, 120): 112, 118 (2 số). [120, 135): 121, 125, 127, 127, 128, 130, 131, 131, 133, 134 (10 số). [135, 150): 135 … 149 (16 số). [150, 165): 150, 152, 153, 155, 158, 160, 162 (7 số). [165, 180): 165, 170, 176 (3 số). [180, 195): 181, 187 (2 số).</li>
<li>Kiểm tra: 2 + 10 + 16 + 7 + 3 + 2 = 40 = n ✓. Tần số tương đối: 2/40 = 0.050, 10/40 = 0.250, 16/40 = 0.400, 7/40 = 0.175, 3/40 = 0.075, 2/40 = 0.050; tổng = 1 ✓. Tích luỹ: 2, 12, 28, 35, 38, 40.</li>
</ol>
<table>
<thead><tr><th>Lớp (ms)</th><th>Tần số f</th><th>Tương đối f/n</th><th>Tích luỹ F</th><th>Tích luỹ tương đối</th></tr></thead>
<tbody>
<tr><td>[105, 120)</td><td>2</td><td>0.050</td><td>2</td><td>0.050</td></tr>
<tr><td>[120, 135)</td><td>10</td><td>0.250</td><td>12</td><td>0.300</td></tr>
<tr><td>[135, 150)</td><td>16</td><td>0.400</td><td>28</td><td>0.700</td></tr>
<tr><td>[150, 165)</td><td>7</td><td>0.175</td><td>35</td><td>0.875</td></tr>
<tr><td>[165, 180)</td><td>3</td><td>0.075</td><td>38</td><td>0.950</td></tr>
<tr><td>[180, 195)</td><td>2</td><td>0.050</td><td>40</td><td>1.000</td></tr>
</tbody>
</table>
<p><em>Kết luận bằng lời:</em> lớp đông nhất là [135, 150) với 40% số lần gọi; 70% số lần gọi nhanh hơn 150 ms; đuôi kéo dài sang phải (181, 187) nên histogram hơi lệch phải.</p>
<pre><code class="language-python">import math

# 40 thời gian phản hồi (ms) của một API (số giả định, ví dụ tự đặt)
x = [138, 127, 145, 152, 121, 133, 141, 165, 130, 148,
     158, 125, 139, 176, 143, 135, 150, 128, 162, 134,
     146, 118, 155, 131, 142, 170, 137, 147, 112, 153,
     144, 160, 131, 136, 181, 140, 149, 127, 187, 138]
n = len(x)
lo, hi = min(x), max(x)
print("n =", n, "; min =", lo, "; max =", hi, "; khoảng biến thiên =", hi - lo)
print("√n =", round(math.sqrt(n), 2), "=&gt; khoảng 6 đến 7 lớp")
print("Độ rộng tối thiểu = khoảng biến thiên / 6 =", round((hi - lo) / 6, 2))

start, width, k = 105, 15, 6      # chọn độ rộng 15, bắt đầu 105, 6 lớp
print("Chọn độ rộng", width, ", lớp đầu bắt đầu từ", start, ", số lớp", k)
print("Mỗi lớp gồm đầu trái, KHÔNG gồm đầu phải: [a, b)")
print("Lớp           Tần số  Tương đối  Tích luỹ  Tích luỹ tương đối")
cum = 0
rel_sum = 0.0
for i in range(k):
    a = start + i * width
    b = a + width
    f = sum(1 for v in x if a &lt;= v &lt; b)
    cum += f
    rel_sum += f / n
    print(f"[{a:&gt;3}, {b:&gt;3})   {f:&gt;5}   {f/n:&gt;8.3f}  {cum:&gt;8}  {cum/n:&gt;10.3f}")
print("Tổng tần số =", cum, "; tổng tần số tương đối =", round(rel_sum, 3))</code></pre>
<div class="out">n = 40 ; min = 112 ; max = 187 ; khoảng biến thiên = 75
√n = 6.32 =&gt; khoảng 6 đến 7 lớp
Độ rộng tối thiểu = khoảng biến thiên / 6 = 12.5
Chọn độ rộng 15 , lớp đầu bắt đầu từ 105 , số lớp 6
Mỗi lớp gồm đầu trái, KHÔNG gồm đầu phải: [a, b)
Lớp           Tần số  Tương đối  Tích luỹ  Tích luỹ tương đối
[105, 120)       2      0.050         2       0.050
[120, 135)      10      0.250        12       0.300
[135, 150)      16      0.400        28       0.700
[150, 165)       7      0.175        35       0.875
[165, 180)       3      0.075        38       0.950
[180, 195)       2      0.050        40       1.000
Tổng tần số = 40 ; tổng tần số tương đối = 1.0</div>

<p><strong>Ví dụ 3 — Dữ liệu chỉ cho dạng bảng đã gộp lớp, tìm lớp trung vị, mean xấp xỉ và hình dạng (mức FE).</strong> Khảo sát 50 phiên đăng nhập, thời gian chờ (giây) cho ở bảng sau (số giả định, đề không cho từng số):</p>
<table>
<thead><tr><th>Lớp (giây)</th><th>[0, 10)</th><th>[10, 20)</th><th>[20, 30)</th><th>[30, 40)</th><th>[40, 50)</th></tr></thead>
<tbody><tr><td>Tần số</td><td>24</td><td>14</td><td>7</td><td>3</td><td>2</td></tr></tbody>
</table>
<p>Hỏi: (a) tần số tương đối của lớp [10, 20); (b) lớp nào chứa trung vị; (c) trung bình xấp xỉ; (d) hình dạng và so mean với median; (e) tỉ lệ phiên chờ dưới 20 giây.</p>
<p><em>Nhận diện dạng:</em> "grouped data / frequency table", hỏi lớp trung vị ⇒ dùng tích luỹ; hỏi mean ⇒ thay mỗi lớp bằng điểm giữa m<sub>i</sub> (mọi quan sát trong lớp coi như nằm ở điểm giữa) nên kết quả chỉ là <strong>xấp xỉ</strong>.</p>
<ol>
<li>n = 24 + 14 + 7 + 3 + 2 = 50.</li>
<li>(a) f/n = 14 / 50 = <strong>0.28</strong>.</li>
<li>(b) n/2 = 25. Tích luỹ: 24, 38, 45, 48, 50. Lớp đầu tiên có tích luỹ ≥ 25 là lớp thứ hai ⇒ trung vị nằm trong <strong>[10, 20)</strong>.</li>
<li>(c) Điểm giữa: 5, 15, 25, 35, 45. Σ f·m = 24·5 + 14·15 + 7·25 + 3·35 + 2·45 = 120 + 210 + 175 + 105 + 90 = 700. x̄ ≈ 700 / 50 = <strong>14.0</strong> giây.</li>
<li>(d) Cột cao nhất ở lớp đầu rồi thấp dần, đuôi dài sang phải ⇒ <strong>lệch phải</strong>. Median nằm trong [10, 20) (ước lượng ≈ 10.7 khi giả sử các quan sát rải đều trong lớp — kỹ thuật ★ ngoài giáo trình), còn x̄ ≈ 14 lớn hơn ⇒ mean &gt; median, khớp quy tắc.</li>
<li>(e) Dưới 20 giây = hai lớp đầu = 24 + 14 = 38 ⇒ 38 / 50 = <strong>0.76</strong>.</li>
</ol>
<p><em>Kết luận bằng lời:</em> 76% phiên chờ dưới 20 giây nhưng vài phiên chờ 40–50 giây kéo trung bình lên 14 giây, cao hơn mức chờ "điển hình" (median ≈ 10–11 giây). Báo cáo SLA nên dùng median hoặc phân vị, không chỉ mean.</p>
<pre><code class="language-python"># Dữ liệu đã gộp nhóm: đề chỉ cho bảng, không cho từng số (ví dụ tự đặt)
classes = [(0, 10), (10, 20), (20, 30), (30, 40), (40, 50)]
freq = [24, 14, 7, 3, 2]
n = sum(freq)
print("n =", n)

cum = 0
median_class = None
total_fm = 0
for (a, b), f in zip(classes, freq):
    cum += f
    mid = (a + b) / 2
    total_fm += f * mid
    if median_class is None and cum &gt;= n / 2:
        median_class = (a, b)
    print(f"[{a:&gt;2}, {b:&gt;2})  f = {f:&gt;2}  tương đối = {f/n:.2f}  tích luỹ = {cum:&gt;2}  điểm giữa = {mid:&gt;4}  f·điểm giữa = {f*mid:&gt;6.1f}")

print("n/2 =", n / 2, "=&gt; lớp chứa trung vị:", median_class)
print("Trung bình xấp xỉ = Σ f·m / n =", total_fm, "/", n, "=", total_fm / n)
a, b = median_class
below = sum(f for (c, d), f in zip(classes, freq) if d &lt;= a)
f_med = freq[classes.index(median_class)]
print("Trung vị ước lượng (nội suy) =", a, "+ (", n / 2, "-", below, ") /", f_med, "*", b - a, "=", round(a + (n / 2 - below) / f_med * (b - a), 2))
print("Số quan sát &lt; 20:", sum(freq[:2]), "=&gt; tỉ lệ", sum(freq[:2]) / n)
print("Trung bình &gt; trung vị: đuôi dài bên phải =&gt; lệch phải")</code></pre>
<div class="out">n = 50
[ 0, 10)  f = 24  tương đối = 0.48  tích luỹ = 24  điểm giữa =  5.0  f·điểm giữa =  120.0
[10, 20)  f = 14  tương đối = 0.28  tích luỹ = 38  điểm giữa = 15.0  f·điểm giữa =  210.0
[20, 30)  f =  7  tương đối = 0.14  tích luỹ = 45  điểm giữa = 25.0  f·điểm giữa =  175.0
[30, 40)  f =  3  tương đối = 0.06  tích luỹ = 48  điểm giữa = 35.0  f·điểm giữa =  105.0
[40, 50)  f =  2  tương đối = 0.04  tích luỹ = 50  điểm giữa = 45.0  f·điểm giữa =   90.0
n/2 = 25.0 =&gt; lớp chứa trung vị: (10, 20)
Trung bình xấp xỉ = Σ f·m / n = 700.0 / 50 = 14.0
Trung vị ước lượng (nội suy) = 10 + ( 25.0 - 24 ) / 14 * 10 = 10.71
Số quan sát &lt; 20: 38 =&gt; tỉ lệ 0.76
Trung bình &gt; trung vị: đuôi dài bên phải =&gt; lệch phải</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Lưu từng đoạn thành tệp (vd <code>04.py</code>) rồi chạy <code>python3 04.py</code> (Mac) hoặc <code>py 04.py</code> (Windows). Mọi mô phỏng dùng <code>random.seed(…)</code> cố định nên chạy lại ra đúng output dưới đây.</p>
<p><strong>(1) Hàm dựng thân-lá, thân tách đôi và dữ liệu thập phân.</strong> Hàm nhận danh sách số nguyên và <code>unit</code> (10 nghĩa là thân = hàng chục). Số trong ngoặc là số lá của hàng, tổng chúng = n.</p>
<pre><code class="language-python"># Hàm dựng thân-lá: unit = giá trị của MỘT đơn vị thân
def stem_and_leaf(values, unit, split=False):
    # values là số nguyên (đã nhân lên nếu có phần thập phân), unit = 10 nghĩa là thân = hàng chục
    rows = {}
    for v in sorted(values):
        stem, leaf = divmod(v, unit)
        rows.setdefault(stem, []).append(leaf)
    lines = []
    for stem in range(min(rows), max(rows) + 1):
        leaves = rows.get(stem, [])
        if not split:
            lines.append(f"{stem:&gt;3} | " + " ".join(str(l) for l in leaves) + f"   ({len(leaves)})")
        else:
            low = [l for l in leaves if l &lt; unit // 2]
            high = [l for l in leaves if l &gt;= unit // 2]
            lines.append(f"{stem:&gt;3} | " + " ".join(str(l) for l in low) + f"   ({len(low)})")
            lines.append(f"{'':&gt;3} | " + " ".join(str(l) for l in high) + f"   ({len(high)})")
    return lines

# 30 điểm thi (số giả định)
scores = [56, 62, 67, 71, 73, 74, 75, 76, 78, 79, 80, 81, 82, 82, 83,
          84, 85, 85, 86, 87, 88, 89, 90, 91, 92, 93, 95, 97, 98, 100]
print("n =", len(scores))
print("Thân = chục, lá = đơn vị (số trong ngoặc là số lá):")
for line in stem_and_leaf(scores, 10):
    print(line)
print("Thân tách đôi (lá 0-4 dòng trên, lá 5-9 dòng dưới):")
for line in stem_and_leaf(scores, 10, split=True):
    print(line)

# Dữ liệu có phần thập phân: nhân 10 rồi dựng, đọc lại "3|2 = 3.2"
times = [3.2, 3.5, 3.9, 4.1, 4.1, 4.4, 4.8, 5.0, 5.2, 5.3, 5.7, 6.4]
print("Có phần thập phân (khoá: 3|2 = 3.2 giây):")
for line in stem_and_leaf([round(t * 10) for t in times], 10):
    print(line)</code></pre>
<div class="out">n = 30
Thân = chục, lá = đơn vị (số trong ngoặc là số lá):
  5 | 6   (1)
  6 | 2 7   (2)
  7 | 1 3 4 5 6 8 9   (7)
  8 | 0 1 2 2 3 4 5 5 6 7 8 9   (12)
  9 | 0 1 2 3 5 7 8   (7)
 10 | 0   (1)
Thân tách đôi (lá 0-4 dòng trên, lá 5-9 dòng dưới):
  5 |    (0)
    | 6   (1)
  6 | 2   (1)
    | 7   (1)
  7 | 1 3 4   (3)
    | 5 6 8 9   (4)
  8 | 0 1 2 2 3 4   (6)
    | 5 5 6 7 8 9   (6)
  9 | 0 1 2 3   (4)
    | 5 7 8   (3)
 10 | 0   (1)
    |    (0)
Có phần thập phân (khoá: 3|2 = 3.2 giây):
  3 | 2 5 9   (3)
  4 | 1 1 4 8   (4)
  5 | 0 2 3 7   (4)
  6 | 4   (1)</div>
<p>Nhìn thân-lá điểm thi: hàng 8 dài nhất ⇒ phần lớn từ 80 đến 89, đuôi ngắn bên dưới (56, 62, 67) ⇒ <strong>lệch trái</strong>. Khi tách đôi thân, hàng 7 chia 3 + 4 và hàng 8 chia 6 + 6 cho thấy mức 85–89 và 80–84 gần bằng nhau; chi tiết này thân-lá gốc đã che.</p>
<p><strong>(2) Histogram bằng chữ: chọn số lớp, và lớp không đều.</strong> Cùng 40 số của ví dụ 2.</p>
<pre><code class="language-python">import math

# Cùng 40 số của ví dụ 2 (thời gian phản hồi, ms)
x = [138, 127, 145, 152, 121, 133, 141, 165, 130, 148,
     158, 125, 139, 176, 143, 135, 150, 128, 162, 134,
     146, 118, 155, 131, 142, 170, 137, 147, 112, 153,
     144, 160, 131, 136, 181, 140, 149, 127, 187, 138]
n = len(x)

def text_hist(data, start, width, k):
    for i in range(k):
        a = start + i * width
        b = a + width
        f = sum(1 for v in data if a &lt;= v &lt; b)
        print(f"[{a:&gt;3},{b:&gt;3}) {f:&gt;2} " + "#" * f)

print("2 lớp (quá ít, mất hình dạng):")
text_hist(x, 105, 45, 2)
print("6 lớp (≈ √40, vừa phải):")
text_hist(x, 105, 15, 6)
print("15 lớp (quá nhiều, răng cưa):")
text_hist(x, 110, 5, 15)

print("Gợi ý số lớp cho n =", n)
print("  quy tắc √n   :", round(math.sqrt(n), 2))
print("  Sturges (★)  :", math.ceil(math.log2(n)) + 1)

# Lớp KHÔNG đều: chiều cao phải là tần số tương đối / độ rộng (mật độ)
edges = [105, 125, 135, 145, 160, 190]
print("Lớp không đều: cột cao = tần số tương đối / độ rộng, diện tích = tần số tương đối")
total_area = 0
for a, b in zip(edges, edges[1:]):
    f = sum(1 for v in x if a &lt;= v &lt; b)
    h = f / n / (b - a)
    total_area += h * (b - a)
    print(f"[{a:&gt;3},{b:&gt;3}) rộng {b-a:&gt;2}  f = {f:&gt;2}  chiều cao = {h:.4f}  diện tích = {h*(b-a):.3f}")
print("Tổng diện tích =", round(total_area, 3))</code></pre>
<div class="out">2 lớp (quá ít, mất hình dạng):
[105,150) 28 ############################
[150,195) 12 ############
6 lớp (≈ √40, vừa phải):
[105,120)  2 ##
[120,135) 10 ##########
[135,150) 16 ################
[150,165)  7 #######
[165,180)  3 ###
[180,195)  2 ##
15 lớp (quá nhiều, răng cưa):
[110,115)  1 #
[115,120)  1 #
[120,125)  1 #
[125,130)  4 ####
[130,135)  5 #####
[135,140)  6 ######
[140,145)  5 #####
[145,150)  5 #####
[150,155)  3 ###
[155,160)  2 ##
[160,165)  2 ##
[165,170)  1 #
[170,175)  1 #
[175,180)  1 #
[180,185)  1 #
Gợi ý số lớp cho n = 40
  quy tắc √n   : 6.32
  Sturges (★)  : 7
Lớp không đều: cột cao = tần số tương đối / độ rộng, diện tích = tần số tương đối
[105,125) rộng 20  f =  3  chiều cao = 0.0037  diện tích = 0.075
[125,135) rộng 10  f =  9  chiều cao = 0.0225  diện tích = 0.225
[135,145) rộng 10  f = 11  chiều cao = 0.0275  diện tích = 0.275
[145,160) rộng 15  f = 10  chiều cao = 0.0167  diện tích = 0.250
[160,190) rộng 30  f =  7  chiều cao = 0.0058  diện tích = 0.175
Tổng diện tích = 1.0</div>
<p>2 lớp: chỉ thấy "28 so với 12", mất hết hình dạng. 15 lớp: răng cưa (cột 6, 5, 5, 3, 2, 2…) và khó đọc. 6 lớp: thấy đỉnh ở [135, 150) và đuôi phải. Phần cuối: với lớp rộng 20, 10, 10, 15, 30, chiều cao theo mật độ cho diện tích 0.075, 0.225, …, cộng đúng bằng 1.</p>
<p><strong>(3) Hình dạng và vị trí mean vs median bằng mô phỏng.</strong> 2000 giá trị mỗi kiểu, <code>seed(291)</code>.</p>
<pre><code class="language-python">import random
import statistics

random.seed(291)
N = 2000

def text_hist(data, k):
    lo, hi = min(data), max(data)
    w = (hi - lo) / k
    counts = [0] * k
    for v in data:
        i = min(int((v - lo) / w), k - 1)
        counts[i] += 1
    for i, c in enumerate(counts):
        print(f"{lo + i * w:&gt;7.1f} {c:&gt;4} " + "#" * (c // 12))

right = [random.expovariate(1 / 50) for _ in range(N)]
left = [max(right) - v for v in right]
sym = [random.gauss(50, 10) for _ in range(N)]
bi = [random.gauss(30, 5) if random.random() &lt; 0.5 else random.gauss(70, 5) for _ in range(N)]

for name, d in [("Lệch phải (đuôi dài bên phải)", right), ("Lệch trái (đuôi dài bên trái)", left),
                ("Đối xứng", sym), ("Hai đỉnh", bi)]:
    m, md = statistics.mean(d), statistics.median(d)
    print("==", name)
    print(f"   mean = {m:.2f}, median = {md:.2f}, mean - median = {m - md:.2f}")
    text_hist(d, 10)

near = sum(1 for v in bi if abs(v - statistics.mean(bi)) &lt;= 5)
print("Hai đỉnh: số quan sát cách mean không quá 5:", near, "trên", N)</code></pre>
<div class="out">== Lệch phải (đuôi dài bên phải)
   mean = 51.26, median = 35.70, mean - median = 15.56
    0.0 1078 #########################################################################################
   40.8  510 ##########################################
   81.7  233 ###################
  122.5  108 #########
  163.3   34 ##
  204.2   17 #
  245.0   11 
  285.8    4 
  326.7    3 
  367.5    2 
== Lệch trái (đuôi dài bên trái)
   mean = 357.06, median = 372.62, mean - median = -15.56
    0.0    2 
   40.8    3 
   81.7    4 
  122.5   11 
  163.3   17 #
  204.2   34 ##
  245.0  108 #########
  285.8  233 ###################
  326.6  510 ##########################################
  367.5 1078 #########################################################################################
== Đối xứng
   mean = 50.20, median = 50.21, mean - median = -0.01
   18.0    8 
   24.5   50 ####
   31.0  152 ############
   37.5  329 ###########################
   44.0  482 ########################################
   50.5  472 #######################################
   57.0  334 ###########################
   63.5  126 ##########
   70.0   40 ###
   76.5    7 
== Hai đỉnh
   mean = 50.22, median = 59.77, mean - median = -9.55
   16.1   98 ########
   23.0  421 ###################################
   29.9  382 ###############################
   36.8   67 #####
   43.7    4 
   50.6   11 
   57.5  137 ###########
   64.4  481 ########################################
   71.3  352 #############################
   78.2   47 ###
Hai đỉnh: số quan sát cách mean không quá 5: 7 trên 2000</div>
<p>Lệch phải: mean 51.26 so với median 35.70 (mean lớn hơn 15.56); lệch trái là hình gương nên hiệu −15.56; đối xứng: hiệu −0.01 gần 0; hai đỉnh: mean 50.22 nằm ở chỗ trũng, chỉ 7 trong 2000 quan sát cách mean không quá 5. Lệch phải với cột đầu cao nhất và đuôi dài là hình quen thuộc của thời gian phản hồi.</p>
<p><strong>(4) Chuỗi thời gian: cùng histogram, khác hẳn câu chuyện.</strong></p>
<pre><code class="language-python">import random

# 24 ngày: thời gian phản hồi trung bình mỗi ngày (ms), tăng dần (số giả định)
y = [118, 124, 121, 127, 125, 131, 128, 134, 133, 139, 136, 142,
     141, 146, 144, 150, 149, 153, 152, 158, 156, 161, 160, 165]

def text_hist(data, start, width, k):
    for i in range(k):
        a = start + i * width
        f = sum(1 for v in data if a &lt;= v &lt; a + width)
        print(f"[{a:&gt;3},{a + width:&gt;3}) {f:&gt;2} " + "#" * f)

print("Histogram (bỏ qua thứ tự):")
text_hist(y, 115, 10, 6)

def time_plot(data, lo, hi, cols=40):
    for t, v in enumerate(data, start=1):
        pos = round((v - lo) / (hi - lo) * (cols - 1))
        print(f"ngày {t:&gt;2} |" + " " * pos + "*" + f"  {v}")

print("Biểu đồ chuỗi thời gian (cột = giá trị, dòng = thời điểm):")
time_plot(y, 115, 170)

print("Trung bình 12 ngày đầu =", round(sum(y[:12]) / 12, 2), "; 12 ngày sau =", round(sum(y[12:]) / 12, 2))

random.seed(7)
z = y[:]
random.shuffle(z)
print("Xáo trộn thứ tự: histogram y hệt?", sorted(z) == sorted(y))
print("Trung bình 12 đầu / 12 sau sau khi xáo:", round(sum(z[:12]) / 12, 2), "/", round(sum(z[12:]) / 12, 2))

# 28 ngày có chu kỳ 7 ngày: cuối tuần cao hơn (mô phỏng)
random.seed(11)
w = [100 + (40 if d % 7 in (5, 6) else 0) + random.randint(-6, 6) for d in range(28)]
print("Chuỗi có chu kỳ, histogram hai cụm:")
text_hist(w, 90, 10, 7)
print("Chuỗi thời gian (ngày 6, 7, 13, 14, 20, 21, 27, 28 là cuối tuần):")
time_plot(w, 90, 150)</code></pre>
<div class="out">Histogram (bỏ qua thứ tự):
[115,125)  3 ###
[125,135)  6 ######
[135,145)  5 #####
[145,155)  5 #####
[155,165)  4 ####
[165,175)  1 #
Biểu đồ chuỗi thời gian (cột = giá trị, dòng = thời điểm):
ngày  1 |  *  118
ngày  2 |      *  124
ngày  3 |    *  121
ngày  4 |         *  127
ngày  5 |       *  125
ngày  6 |           *  131
ngày  7 |         *  128
ngày  8 |             *  134
ngày  9 |             *  133
ngày 10 |                 *  139
ngày 11 |               *  136
ngày 12 |                   *  142
ngày 13 |                  *  141
ngày 14 |                      *  146
ngày 15 |                     *  144
ngày 16 |                         *  150
ngày 17 |                        *  149
ngày 18 |                           *  153
ngày 19 |                          *  152
ngày 20 |                              *  158
ngày 21 |                             *  156
ngày 22 |                                 *  161
ngày 23 |                                *  160
ngày 24 |                                   *  165
Trung bình 12 ngày đầu = 129.83 ; 12 ngày sau = 152.92
Xáo trộn thứ tự: histogram y hệt? True
Trung bình 12 đầu / 12 sau sau khi xáo: 148.17 / 134.58
Chuỗi có chu kỳ, histogram hai cụm:
[ 90,100)  6 ######
[100,110) 14 ##############
[110,120)  0 
[120,130)  0 
[130,140)  2 ##
[140,150)  6 ######
[150,160)  0 
Chuỗi thời gian (ngày 6, 7, 13, 14, 20, 21, 27, 28 là cuối tuần):
ngày  1 |       *  101
ngày  2 |        *  102
ngày  3 |          *  106
ngày  4 |       *  101
ngày  5 |       *  101
ngày  6 |                                  *  142
ngày  7 |                                  *  143
ngày  8 |     *  97
ngày  9 |    *  96
ngày 10 |          *  106
ngày 11 |        *  102
ngày 12 |       *  101
ngày 13 |                                   *  144
ngày 14 |                                  *  143
ngày 15 |          *  106
ngày 16 |    *  96
ngày 17 |   *  95
ngày 18 |       *  101
ngày 19 |     *  98
ngày 20 |                              *  136
ngày 21 |                             *  135
ngày 22 |        *  102
ngày 23 |          *  106
ngày 24 |          *  105
ngày 25 |         *  104
ngày 26 |   *  94
ngày 27 |                                  *  143
ngày 28 |                                *  140</div>
<p>Histogram 24 ngày trông "bình thường, rộng 115–175", không báo động. Biểu đồ chuỗi thời gian: giá trị trôi từ 118 lên 165; trung bình 12 ngày đầu 129.83 còn 12 ngày sau 152.92. Sau khi xáo trộn thứ tự, histogram y hệt (<code>True</code>) nhưng hai nửa không còn chênh nhau theo quy luật. Chuỗi thứ hai (28 ngày): histogram có hai cụm (khoảng 100 và khoảng 140) nhưng chỉ biểu đồ chuỗi thời gian mới nói cụm cao là các ngày cuối tuần, chu kỳ 7 ngày.</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p><strong>(a) Các dạng câu của phần này</strong> (rút từ đề PT và FE thật, nói định tính): (1) cho biểu đồ thân-lá, hỏi mean và median, hoặc range, hoặc giá trị xuất hiện nhiều nhất, hoặc các giá trị của một thân, hoặc tứ phân vị Q<sub>3</sub> (bài 5.5); (2) cho dãy số thô, chọn <em>bảng phân phối tần số đúng</em> trong ba bảng (một bảng đếm, một bảng %, một bảng tích luỹ "≤"); (3) so sánh tần số của hai khoảng từ bảng số liệu thô; (4) cho bảng tần số, hỏi mode hoặc bao nhiêu quan sát nhỏ hơn một mốc; (5) câu khái niệm: hình dạng, mean vs median, plot nào cho thấy xu hướng theo thời gian. Đáp số thường làm tròn 4 chữ số thập phân; phương án nhiễu thường là kết quả của lỗi: đọc lá thay vì số, lấy phần tử thứ 5 thay vì trung bình hai phần tử giữa, bỏ sót hoặc thừa một lớp khi cộng dồn, nhầm "lệch phải/trái".</p>
<p><strong>(b) Sáu câu kiểu đề thật</strong> (số do mình đặt; đáp số kiểm bằng <code>08-de.py</code> bên dưới).</p>

<p><strong>Câu 1.</strong> A stem-and-leaf diagram (stem = tens digit, leaf = units digit) shows: 1 | 3 6; 2 | 0 4 4 9; 3 | 1 5; 5 | 2 8. What are the mean and median of the data?<br>A. Mean = 30.2, Median = 26.5 &nbsp;·&nbsp; B. Mean = 30.2, Median = 24 &nbsp;·&nbsp; C. Mean = 26.5, Median = 30.2 &nbsp;·&nbsp; D. Mean = 30.2, Median = 29</p>
<p><strong>Đáp án: A.</strong> Dữ liệu: 13, 16, 20, 24, 24, 29, 31, 35, 52, 58 (n = 10, tổng 302) ⇒ mean = 30.2. n chẵn: median = (giá trị thứ 5 + thứ 6)/2 = (24 + 29)/2 = 26.5. <em>Vì sao nhiễu hấp dẫn:</em> B lấy giá trị thứ 5 (hoặc mode 24) thay vì trung bình hai giá trị giữa; C đảo hai số; D chỉ lấy giá trị thứ 6.</p>

<p><strong>Câu 2.</strong> Waiting times (minutes) of 30 customers were grouped: [0,10): 6, [10,20): 11, [20,30): 9, [30,40): 3, [40,50): 1. What proportion of customers waited less than 30 minutes?<br>A. 0.3000 &nbsp;·&nbsp; B. 0.5667 &nbsp;·&nbsp; C. 0.8667 &nbsp;·&nbsp; D. 0.9667</p>
<p><strong>Đáp án: C.</strong> "Less than 30" = ba lớp đầu: 6 + 11 + 9 = 26; 26/30 = 0.8667. <em>Nhiễu:</em> A chỉ lấy lớp [20, 30) (9/30); B chỉ cộng hai lớp đầu, quên một lớp (17/30); D cộng thừa lớp [30, 40) (29/30) — lớp đó có giá trị ≥ 30 nên không được tính.</p>

<p><strong>Câu 3.</strong> A data set has n = 64 observations with range 56. Using the guideline "number of classes ≈ √n", what is the smallest class width you should use?<br>A. 8 &nbsp;·&nbsp; B. 7 &nbsp;·&nbsp; C. 0.875 &nbsp;·&nbsp; D. 14</p>
<p><strong>Đáp án: B.</strong> k ≈ √64 = 8 lớp; w ≥ range / k = 56 / 8 = 7. <em>Nhiễu:</em> A chính là số lớp k, không phải độ rộng; C là 56/64 (chia cho n thay vì k); D là 56/4 (chia nhầm số lớp).</p>

<p><strong>Câu 4.</strong> The histogram of monthly salaries at a company has a long tail to the right (a few very high salaries). Which statement is most likely true?<br>A. The mean is smaller than the median &nbsp;·&nbsp; B. The mean equals the median because salaries are symmetric &nbsp;·&nbsp; C. The mode is larger than the mean &nbsp;·&nbsp; D. The mean is larger than the median</p>
<p><strong>Đáp án: D.</strong> Đuôi phải kéo mean sang phải ⇒ mean &gt; median. <em>Nhiễu:</em> A là chiều ngược (dành cho lệch trái); B là đối xứng; C: với lệch phải mode thường nhỏ hơn mean, không lớn hơn.</p>

<p><strong>Câu 5.</strong> A server's hourly average response time was recorded for 30 hours. The histogram looks symmetric and bell-shaped, but the time sequence plot rises steadily. What is the best conclusion?<br>A. The process is stable, so the histogram is enough &nbsp;·&nbsp; B. The process mean is drifting upward, so the overall mean does not describe any particular hour &nbsp;·&nbsp; C. The data are bimodal &nbsp;·&nbsp; D. The data contain outliers</p>
<p><strong>Đáp án: B.</strong> Histogram bỏ qua thứ tự, chuỗi thời gian lộ xu hướng. <em>Nhiễu:</em> A là sai lầm kinh điển "hình chuông ⇒ ổn định"; C và D không có căn cứ từ mô tả.</p>

<p><strong>Câu 6.</strong> Consider the stem-and-leaf display (stem = tens, leaf = units): 1 | 2 2 5 7; 2 | 0 3 3 3 8; 3 | 1 1 4. Which data value occurs most often?<br>A. 23 &nbsp;·&nbsp; B. 3 &nbsp;·&nbsp; C. 12 &nbsp;·&nbsp; D. 31</p>
<p><strong>Đáp án: A.</strong> Giá trị 23 (thân 2, lá 3) xuất hiện 3 lần; 12 và 31 chỉ hai lần. <em>Nhiễu:</em> B là LÁ 3 (xuất hiện 3 lần) nhưng 3 không phải giá trị trong dữ liệu.</p>
<pre><code class="language-python">import math
import statistics

# Câu 1: thân-lá (thân = chục, lá = đơn vị): 1|3 6  2|0 4 4 9  3|1 5  5|2 8
d1 = [13, 16, 20, 24, 24, 29, 31, 35, 52, 58]
print("Câu 1: n =", len(d1), "; mean =", round(statistics.mean(d1), 4), "; median =", statistics.median(d1), "; mode =", statistics.multimode(d1))
print("   thứ 5 =", sorted(d1)[4], "; thứ 6 =", sorted(d1)[5])

# Câu 2: bảng tần số, tỉ lệ quan sát &lt; 30
freq = [6, 11, 9, 3, 1]
n = sum(freq)
print("Câu 2: n =", n, "; tỉ lệ (&lt; 30) =", round(sum(freq[:3]) / n, 4))
print("   chỉ lớp [20,30):", round(9 / n, 4), "; tới hết lớp [30,40):", round(sum(freq[:4]) / n, 4), "; hai lớp đầu:", round(sum(freq[:2]) / n, 4))

# Câu 3: số lớp và độ rộng
n3, rng = 64, 56
k = round(math.sqrt(n3))
print("Câu 3: √n =", math.sqrt(n3), "=&gt; k =", k, "; độ rộng ≥", rng / k)
print("   nhiễu: k =", k, "; range/n =", rng / n3, "; range/4 =", rng / 4)

# Câu 4: lệch phải =&gt; mean &gt; median (xem mô phỏng ở chương trình 06)
print("Câu 4: đuôi dài bên phải =&gt; mean &gt; median")

# Câu 5: chuỗi thời gian — histogram không giữ thứ tự (xem chương trình 07)
print("Câu 5: biểu đồ chuỗi thời gian cho thấy xu hướng/chu kỳ theo thời gian")

# Câu 6: thân-lá: 1|2 2 5 7  2|0 3 3 3 8  3|1 1 4
d6 = [12, 12, 15, 17, 20, 23, 23, 23, 28, 31, 31, 34]
print("Câu 6: giá trị gặp nhiều nhất:", statistics.multimode(d6), "; lá 3 xuất hiện", sum(1 for v in d6 if v % 10 == 3), "lần; giá trị 12 xuất hiện", d6.count(12), "lần")</code></pre>
<div class="out">Câu 1: n = 10 ; mean = 30.2 ; median = 26.5 ; mode = [24]
   thứ 5 = 24 ; thứ 6 = 29
Câu 2: n = 30 ; tỉ lệ (&lt; 30) = 0.8667
   chỉ lớp [20,30): 0.3 ; tới hết lớp [30,40): 0.9667 ; hai lớp đầu: 0.5667
Câu 3: √n = 8.0 =&gt; k = 8 ; độ rộng ≥ 7.0
   nhiễu: k = 8 ; range/n = 0.875 ; range/4 = 14.0
Câu 4: đuôi dài bên phải =&gt; mean &gt; median
Câu 5: biểu đồ chuỗi thời gian cho thấy xu hướng/chu kỳ theo thời gian
Câu 6: giá trị gặp nhiều nhất: [23] ; lá 3 xuất hiện 3 lần; giá trị 12 xuất hiện 2 lần</div>
<p><strong>(c) Mẹo làm nhanh và tự kiểm.</strong> Thân-lá: đếm lá để biết n và để biết trung vị nằm ở hàng nào, không cần viết lại hết dữ liệu. Bảng tần số: tần số cộng đủ n, tần số tương đối cộng đủ 1, tích luỹ cuối cùng = n, tích luỹ luôn không giảm. Hỏi "nhỏ hơn mốc" thì dừng đúng ở lớp có mút phải bằng mốc. Xác suất/tỉ lệ nằm trong [0, 1]. Mean so với median: nhìn đuôi, không nhìn đỉnh. Câu "plot nào" thì tìm từ khoá "over time / trend / cycle" ⇒ time sequence plot.</p>
<p><strong>(d) Bẫy hay sai:</strong> đọc lá thay vì giá trị; tính trung vị bằng phần tử thứ n/2 thay vì (n + 1)/2 hoặc trung bình hai phần tử giữa; đếm thiếu/thừa một lớp khi cộng dồn; nhầm lệch phải với "dữ liệu dồn bên phải"; dùng độ rộng khác nhau mà vẽ tần số; kết luận "ổn định" từ histogram.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Bạn đọc log của một API lấy được 300 lần gọi (số giả định). Báo cáo "trung bình 50.1 ms" nghe ổn. Nhưng khi vẽ histogram (chương trình 10) ra hai cụm: một cụm quanh 20 ms (cache trúng) và một cụm quanh 120 ms (cache trượt); median chỉ 21.9 ms, phân vị 95 (p95) tới 133.5 ms, và chỉ 3 trong 300 lần gọi nằm quanh "trung bình". Quyết định đúng: tối ưu tỉ lệ cache trúng, hoặc giảm thời gian lúc trượt, chứ không phải "tối ưu mức 50 ms". Công cụ thật: Excel (Data Analysis → Histogram, hoặc <code>COUNTIFS</code>), Python + <code>statistics</code> như trên, SQL (<code>width_bucket</code> trong PostgreSQL hoặc <code>FLOOR(latency / 10) * 10</code> cùng <code>GROUP BY</code>), và biểu đồ latency trong công cụ giám sát. Với dữ liệu theo thời gian (số lỗi 5xx mỗi giờ, RAM mỗi phút) thì biểu đồ chuỗi thời gian là biểu đồ đầu tiên phải mở: bạn sẽ thấy bước nhảy sau mỗi lần deploy hoặc chu kỳ theo giờ cao điểm.</p>
<pre><code class="language-python">import random
import statistics

random.seed(2026)
# 300 lần gọi API (số giả định): 70% trúng cache (~20 ms), 30% trượt cache (~120 ms)
lat = []
for _ in range(300):
    if random.random() &lt; 0.7:
        lat.append(random.gauss(20, 4))
    else:
        lat.append(random.gauss(120, 15))

print("mean =", round(statistics.mean(lat), 1), "ms")
print("median =", round(statistics.median(lat), 1), "ms")
p95 = statistics.quantiles(lat, n=100, method="inclusive")[94]
print("p95 =", round(p95, 1), "ms")

lo, hi, k = 0, 160, 16
w = (hi - lo) / k
for i in range(k):
    a = lo + i * w
    f = sum(1 for v in lat if a &lt;= v &lt; a + w)
    print(f"[{a:&gt;3.0f},{a + w:&gt;3.0f}) {f:&gt;3} " + "#" * (f // 3))

mid = sum(1 for v in lat if 50 &lt;= v &lt;= 90)
print("Số request có độ trễ 50 đến 90 ms (quanh mean):", mid, "trên", len(lat))</code></pre>
<div class="out">mean = 50.1 ms
median = 21.9 ms
p95 = 133.5 ms
[  0, 10)   0 
[ 10, 20) 112 #####################################
[ 20, 30)  94 ###############################
[ 30, 40)   2 
[ 40, 50)   0 
[ 50, 60)   0 
[ 60, 70)   0 
[ 70, 80)   1 
[ 80, 90)   2 
[ 90,100)   6 ##
[100,110)  15 #####
[110,120)  29 #########
[120,130)  15 #####
[130,140)  18 ######
[140,150)   4 #
[150,160)   2 
Số request có độ trễ 50 đến 90 ms (quanh mean): 3 trên 300</div>
<div class="note-ct">Với cuongthai.com (mọi số là số giả định): nếu thời gian tải trang tăng từ 400 ms lên 600 ms trong hai tuần sau khi thêm tính năng mới, histogram của cả hai tuần gộp lại vẫn trông "một đỉnh, hơi rộng", chỉ biểu đồ chuỗi thời gian lộ ra điểm gãy đúng ngày deploy.</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Vì sao không chỉ báo trung bình thời gian phản hồi?"</strong> — Vì trung bình bị đuôi dài và nhóm ẩn kéo đi; hai nhóm 20 ms và 120 ms cho mean ≈ 50 ms mà không request nào như vậy. Tôi vẽ histogram để thấy hình dạng, rồi báo median và p95 (hoặc p99) kèm mean nếu cần.</li>
<li><strong>"Dữ liệu lệch phải thì mean và median khác nhau thế nào, báo cái nào?"</strong> — Mean lớn hơn median vì đuôi phải kéo mean. Với dữ liệu lệch (lương, độ trễ) báo median hoặc phân vị; mean chỉ hữu ích khi cần tổng (tổng chi phí = mean × n).</li>
<li><strong>"Làm sao biết một chỉ số đang xấu dần?"</strong> — Vẽ biểu đồ chuỗi thời gian theo thứ tự thu: histogram và mean bỏ qua thứ tự nên không thấy xu hướng hay chu kỳ; so nửa đầu với nửa sau, rồi mới dùng kiểm định ở các chương sau.</li>
</ul>

<h3>★ Nâng cao / ngoài giáo trình (không thi)</h3>
<ul>
<li><strong>Quy tắc chọn số lớp khác.</strong> Quy tắc Sturges: k = ⌈log<sub>2</sub> n⌉ + 1 (n = 40 cho 7 lớp). Quy tắc Freedman–Diaconis: độ rộng w = 2 · IQR / n<sup>1/3</sup> (IQR là khoảng tứ phân vị — bài 5.5). Với n = 5000 mẫu mũ, √n = 70.7 lớp, Sturges 14 lớp, Freedman–Diaconis cho độ rộng 6.25 (≈ 78 lớp): mỗi quy tắc là một lựa chọn, không có "đúng tuyệt đối". Đề thi theo Montgomery: √n.</li>
<li><strong>Histogram mật độ và PDF.</strong> Với n lớn và lớp hẹp dần, histogram mật độ tiến tới đường PDF (chương trình 11 so với PDF mũ: mật độ 0.0165 so với f = 0.0164, diện tích 8 cột đầu 0.959 khớp P(X &lt; 160) = 0.959). Đây là cầu nối từ thống kê mô tả sang xác suất.</li>
<li><strong>Thân-lá hai phía (back-to-back).</strong> Hai nhóm dùng chung cột thân ở giữa, lá nhóm A mọc sang trái, nhóm B sang phải — so sánh hai phân phối bằng một hình, hay dùng khi n hai nhóm nhỏ.</li>
</ul>
<pre><code class="language-python">import math
import random
import statistics

random.seed(5)
N = 5000
x = [random.expovariate(1 / 50) for _ in range(N)]   # mean 50 =&gt; λ = 1/50

# Histogram mật độ: chiều cao = (số quan sát / N) / độ rộng, diện tích tổng = 1
w = 20
print("Mật độ thực nghiệm so với hàm mật độ mũ f(x) = λ e^(−λx), λ = 0.02")
area = 0
for i in range(8):
    a = i * w
    f = sum(1 for v in x if a &lt;= v &lt; a + w)
    h = f / N / w
    area += h * w
    mid = a + w / 2
    pdf = 0.02 * math.exp(-0.02 * mid)
    print(f"[{a:&gt;3},{a + w:&gt;3}) mật độ = {h:.4f}   f(điểm giữa) = {pdf:.4f}")
print("Diện tích 8 cột đầu =", round(area, 3), "; lý thuyết P(X &lt; 160) =", round(1 - math.exp(-0.02 * 160), 3))

# So sánh ba quy tắc chọn số lớp
n = N
q = statistics.quantiles(x, n=4, method="inclusive")
iqr = q[2] - q[0]
fd = 2 * iqr / n ** (1 / 3)
print("n =", n, "; √n =", round(math.sqrt(n), 1), "; Sturges =", math.ceil(math.log2(n)) + 1)
print("Freedman–Diaconis: độ rộng =", round(fd, 2), "=&gt; số lớp ≈", math.ceil((max(x) - min(x)) / fd))</code></pre>
<div class="out">Mật độ thực nghiệm so với hàm mật độ mũ f(x) = λ e^(−λx), λ = 0.02
[  0, 20) mật độ = 0.0165   f(điểm giữa) = 0.0164
[ 20, 40) mật độ = 0.0111   f(điểm giữa) = 0.0110
[ 40, 60) mật độ = 0.0076   f(điểm giữa) = 0.0074
[ 60, 80) mật độ = 0.0052   f(điểm giữa) = 0.0049
[ 80,100) mật độ = 0.0027   f(điểm giữa) = 0.0033
[100,120) mật độ = 0.0023   f(điểm giữa) = 0.0022
[120,140) mật độ = 0.0016   f(điểm giữa) = 0.0015
[140,160) mật độ = 0.0011   f(điểm giữa) = 0.0010
Diện tích 8 cột đầu = 0.959 ; lý thuyết P(X &lt; 160) = 0.959
n = 5000 ; √n = 70.7 ; Sturges = 14
Freedman–Diaconis: độ rộng = 6.25 =&gt; số lớp ≈ 78</div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Số báo lỗi (bug report) mỗi ngày trong 20 ngày (số giả định): 23, 31, 18, 27, 35, 22, 29, 41, 26, 24, 33, 19, 28, 25, 30, 37, 21, 26, 32, 28. <strong>Tính tay trên giấy trước:</strong> n, √n, khoảng biến thiên, độ rộng lớp, thân-lá (thân = chục, lá = đơn vị).</li>
<li>Lập bảng tần số với độ rộng 5, bắt đầu từ 15: tần số, tương đối, tích luỹ. Kiểm Σ f = 20.</li>
<li>Tính mean và median, so sánh rồi kết luận hình dạng (lệch phải, lệch trái hay gần đối xứng).</li>
<li>Chạy chương trình <code>09-thuc-hanh.py</code> (mã ở dưới) để đối chiếu.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn có n = 20, √20 ≈ 4.47, range = 23; thân-lá hàng 2 có 11 lá; tần số các lớp [15, 20) … [40, 45) lần lượt là 2, 4, 7, 4, 2, 1; mean = 27.75, median = 27.5, hiệu 0.25 ⇒ gần đối xứng.</p></div>
<pre><code class="language-python">import math
import statistics

# 20 ngày, mỗi ngày số báo lỗi (bug report) gửi về (số giả định)
x = [23, 31, 18, 27, 35, 22, 29, 41, 26, 24, 33, 19, 28, 25, 30, 37, 21, 26, 32, 28]
n = len(x)
print("n =", n, "; √n =", round(math.sqrt(n), 2), "; min =", min(x), "; max =", max(x), "; range =", max(x) - min(x))

rows = {}
for v in sorted(x):
    rows.setdefault(v // 10, []).append(v % 10)
print("Thân-lá (thân = chục, lá = đơn vị):")
for s in sorted(rows):
    print(f"{s} | " + " ".join(str(l) for l in rows[s]))

print("Bảng tần số, độ rộng 5, bắt đầu từ 15:")
cum = 0
for a in range(15, 45, 5):
    f = sum(1 for v in x if a &lt;= v &lt; a + 5)
    cum += f
    print(f"[{a},{a + 5}) f = {f}  tương đối = {f / n:.2f}  tích luỹ = {cum}")
print("mean =", statistics.mean(x), "; median =", statistics.median(x))
print("mean - median =", round(statistics.mean(x) - statistics.median(x), 2))</code></pre>
<div class="out">n = 20 ; √n = 4.47 ; min = 18 ; max = 41 ; range = 23
Thân-lá (thân = chục, lá = đơn vị):
1 | 8 9
2 | 1 2 3 4 5 6 6 7 8 8 9
3 | 0 1 2 3 5 7
4 | 1
Bảng tần số, độ rộng 5, bắt đầu từ 15:
[15,20) f = 2  tương đối = 0.10  tích luỹ = 2
[20,25) f = 4  tương đối = 0.20  tích luỹ = 6
[25,30) f = 7  tương đối = 0.35  tích luỹ = 13
[30,35) f = 4  tương đối = 0.20  tích luỹ = 17
[35,40) f = 2  tương đối = 0.10  tích luỹ = 19
[40,45) f = 1  tương đối = 0.05  tích luỹ = 20
mean = 27.75 ; median = 27.5
mean - median = 0.25</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">stem-and-leaf diagram (biểu đồ thân-lá)</span><span class="v">biểu đồ chữ số giữ nguyên từng quan sát; thân là phần đầu, lá là chữ số cuối.</span></div>
<div class="kv"><span class="k">frequency / relative frequency (tần số / tần số tương đối)</span><span class="v">số quan sát trong lớp / tỉ lệ f/n.</span></div>
<div class="kv"><span class="k">cumulative frequency (tần số tích luỹ)</span><span class="v">cộng dồn tần số từ lớp đầu tới lớp đang xét.</span></div>
<div class="kv"><span class="k">class width, midpoint (độ rộng lớp, điểm giữa)</span><span class="v">w = mút phải − mút trái; m = (mút trái + mút phải)/2.</span></div>
<div class="kv"><span class="k">histogram (biểu đồ cột liền theo lớp)</span><span class="v">bảng tần số vẽ thành các cột liền nhau; diện tích cột tỉ lệ với tỉ lệ quan sát.</span></div>
<div class="kv"><span class="k">skewed right / left (lệch phải / lệch trái)</span><span class="v">đuôi dài bên phải: mean &gt; median; bên trái: mean &lt; median.</span></div>
<div class="kv"><span class="k">bimodal (hai đỉnh)</span><span class="v">histogram có hai cụm, thường là hai nhóm trộn lẫn.</span></div>
<div class="kv"><span class="k">time sequence plot (biểu đồ chuỗi thời gian)</span><span class="v">giá trị vẽ theo thứ tự thu; lộ ra xu hướng, chu kỳ, bước nhảy.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Thân-lá giữ nguyên số liệu: ghép thân + lá để đọc ngược; n = số lá; trung vị ở vị trí (n + 1)/2 — đếm lá từ đầu.</li>
<li>Bảng tần số: f, f/n, tích luỹ F; kiểm Σ f = n và Σ f/n = 1; chọn k ≈ √n lớp (khoảng 5–20), w ≥ (max − min)/k làm tròn lên; lớp [a, b) rời nhau, không bỏ sót.</li>
<li>Histogram là bảng tần số vẽ thành cột liền; lớp không đều thì chiều cao = f/(n·w), diện tích = tỉ lệ quan sát — chính là PDF thực nghiệm.</li>
<li>Hình dạng: đuôi dài bên phải ⇒ mean &gt; median; bên trái ⇒ mean &lt; median; đối xứng ⇒ mean ≈ median; hai đỉnh ⇒ mean có thể rơi vào chỗ trũng, hãy tìm hai nhóm.</li>
<li>Biểu đồ chuỗi thời gian giữ thứ tự nên thấy xu hướng/chu kỳ mà histogram, thân-lá và mean bỏ qua; vẽ nó trước khi báo trung bình của dữ liệu thu theo thời gian.</li>
<li>Đề hay hỏi: đọc thân-lá, chọn bảng tần số đúng, cộng dồn "nhỏ hơn", hình dạng và mean vs median, plot nào thấy xu hướng. Luyện đề tại <a href="/exam?course=MAS291">Phòng thi MAS291</a>.</li>
</ul>
<a class="link-card" href="https://www.itl.nist.gov/div898/handbook/eda/section3/histogram.htm" target="_blank" rel="noopener"><span class="lc-ico">📊</span><span class="lc-body"><span class="lc-title">NIST/SEMATECH e-Handbook — Histogram</span><span class="lc-sub">Mô tả histogram và cách đọc các hình dạng (lệch, hai đỉnh…) kèm ví dụ của cơ quan tiêu chuẩn Mỹ.</span></span></a>
<a class="link-card" href="https://www.itl.nist.gov/div898/handbook/eda/section3/runseqpl.htm" target="_blank" rel="noopener"><span class="lc-ico">📈</span><span class="lc-body"><span class="lc-title">NIST/SEMATECH e-Handbook — Run-sequence plot</span><span class="lc-sub">Biểu đồ theo thứ tự thu dữ liệu (bản chất như time sequence plot): cách thấy xu hướng và bước nhảy.</span></span></a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Stem-and-leaf_display" target="_blank" rel="noopener"><span class="lc-ico">🌿</span><span class="lc-body"><span class="lc-title">Wikipedia — Stem-and-leaf display</span><span class="lc-sub">Thêm ví dụ dựng thân-lá, thân tách đôi và thân-lá hai phía.</span></span></a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Python — module statistics</span><span class="lc-sub">mean, median, multimode, quantiles dùng trong các chương trình của bài.</span></span></a>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-5-tu-phan-vi-box-plot"><span class="lc-ico">▶</span><span class="lc-body"><span class="lc-title">Bài 5.5 — Tứ phân vị, box plot, ngoại lai</span><span class="lc-sub">Công cụ thứ năm để nhìn dữ liệu: tóm tắt năm số và phát hiện giá trị lạ.</span></span></a>
</div>
`,
    },
    {
      title: "5.5 — Quartiles, percentiles, box plots and outliers|||5.5 — Tứ phân vị, phân vị, box plot và giá trị ngoại lai",
      slug: "mas291-d5-5-tu-phan-vi-box-plot",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Tính Q1, Q3, phân vị theo Montgomery (vị trí (n + 1)p, nội suy), IQR, rào 1.5·IQR và 3·IQR, đọc box plot và làm dạng đề 'giá trị nào là ngoại lai'; kiểm bằng Python.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 5 · Lesson 5.5 · Montgomery section 6.4 — Box plots (quartiles, percentiles, outliers)</span>
<h2>Cut the data into four equal-count parts: quartiles say where "the middle" is, the IQR says how wide "normal" is, and a box plot draws both in one picture</h2>
<p class="lead">Lesson 5.3 squeezed a column of numbers into a few figures (x̄, s) and lesson 5.4 let you see the shape of the data. But the mean is dragged hard by one odd value, while people want to know "how slow is a typical request, and how slow is the start of the slowest 25%". This lesson teaches <strong>percentiles and quartiles</strong> (Q1, median, Q3), the <strong>interquartile range IQR</strong>, the <strong>1.5·IQR and 3·IQR fence rules</strong> that name outliers, and the <strong>box plot</strong> that shows the whole picture at once. After it you can compute Q1, Q3 and any percentile by hand exactly as Montgomery does (and know why Excel or Python may give slightly different numbers), say which value is an outlier, read and compare two box plots, and answer the PT/FE question type "which value is an outlier?".</p>
<div class="callout ok"><strong>This lesson matches:</strong> Montgomery &amp; Runger section <strong>6.4</strong> "Box Plots" (in the "Descriptive Statistics" chapter; on the web this chapter is numbered 5, hence lesson 5.5), <strong>FLM sessions 27–30</strong>, CLO5. It continues <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-3-tom-tat-so">lesson 5.3</a> (mean, median, s — to see which ones are "sensitive to" or "resistant to" outliers) and <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-4-than-la-histogram">lesson 5.4</a> (reading the k-th value back from a stem-and-leaf, skewed shapes). You saw the formula summary in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-thong-ke-mo-ta">video 5.1</a>; this lesson goes deeper: intuition, worked examples, Python, exam types. Percentiles of the normal distribution (the inverse of Φ) are in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-7-chuan-di-sau">lesson 4.7</a>. After this lesson: the <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-6-lab">chapter 5 lab</a> and the <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-7-quiz">chapter 5 quiz</a>. <strong>The exam follows Montgomery:</strong> the quartile position is p(n + 1) with linear interpolation (section 3 below).</div>

<h3>0. Read the terms and symbols before the lesson</h3>
<p>Afraid of symbols? Each one below is just shorthand for an ordinary sentence. Read them aloud once.</p>
<div class="kv-grid">
<div class="kv"><span class="k">percentile</span><span class="v">a value such that about p% of the data are less than or equal to it. "90th percentile" = 90% of the data ≤ that value.</span></div>
<div class="kv"><span class="k">quartile Q1, Q2, Q3</span><span class="v">three values that cut the data into 4 parts with equal COUNTS: Q1 = 25th percentile, Q2 = 50th, Q3 = 75th.</span></div>
<div class="kv"><span class="k">median</span><span class="v">is exactly Q2 = the 50th percentile: half the data ≤ it. The exam likes "second quartile" = "50th percentile" = "median" — three names, one thing.</span></div>
<div class="kv"><span class="k">x<sub>(i)</sub> (read "x bracket i")</span><span class="v">the i-th SMALLEST value after sorting ascending. x<sub>(1)</sub> = smallest, x<sub>(n)</sub> = largest. The brackets remind you: already sorted.</span></div>
<div class="kv"><span class="k">⌊h⌋ (read "floor of h")</span><span class="v">round DOWN to an integer: ⌊9.75⌋ = 9, ⌊3⌋ = 3.</span></div>
<div class="kv"><span class="k">IQR (interquartile range)</span><span class="v">IQR = Q3 − Q1: the width of the "middle 50%". A spread measure that outliers barely disturb.</span></div>
<div class="kv"><span class="k">five-number summary</span><span class="v">smallest, Q1, median, Q3, largest — enough to draw a box plot.</span></div>
<div class="kv"><span class="k">fence, whisker</span><span class="v">fences = the two limits Q1 − 1.5·IQR and Q3 + 1.5·IQR; a whisker = the line from the box to the furthest data value still INSIDE the fences.</span></div>
<div class="kv"><span class="k">outlier, extreme outlier</span><span class="v">a value outside the 1.5·IQR fences; "extreme" if it is also outside the 3·IQR fences. A way of naming "worth a look", not necessarily an error.</span></div>
</div>

<h3>1. Why quartiles? The mean is not enough</h3>
<p>Picture 11 requests to an API, lined up from fastest to slowest. The median is the request standing in the middle of the line. Q1 stands "a quarter of the way along", Q3 "three quarters of the way". The key point: <strong>quartiles split by the NUMBER OF PEOPLE in the line, not by distance in value.</strong> Each part holds about 25% of the observations, whether that part spans 5 ms or 500 ms.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Sort</span><span class="lz-d">Order the n numbers ascending: x<sub>(1)</sub> ≤ … ≤ x<sub>(n)</sub>. Forgetting this is mistake number 1.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Position h = p(n + 1)</span><span class="lz-d">p = 0.25, 0.5, 0.75 for Q1, Q2, Q3.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Interpolate</span><span class="lz-d">h whole: take x<sub>(h)</sub> directly. h fractional: walk a fraction of the way between two neighbours.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">IQR and fences</span><span class="lz-d">IQR = Q3 − Q1; fences = Q1 − 1.5·IQR and Q3 + 1.5·IQR.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Draw the box plot</span><span class="lz-d">Box Q1…Q3, median line, whiskers, dots for outliers.</span></div>
</div>
<p><strong>Everyday picture:</strong> the final scores of a class. "You are in the top 25%" means your score ≥ the class Q3. "Your score is at the 90th percentile" means about 90% of your classmates scored ≤ you. Scholarships, rankings and "median salary" reports all speak exactly this language.</p>
<p><strong>What if…?</strong> One request stuck for 900 ms in a line of 11 makes the mean jump from ≈ 136 to ≈ 200 (measured for real in program 06 below), while the median barely moves. That is why performance reports use the median and percentiles, not just the mean. Lesson 5.3 showed you that x̄ is "sensitive"; this lesson gives you the "resistant" toolkit.</p>

<h3>2. What exactly is a percentile?</h3>
<p>In Montgomery, the 100p-th percentile (for example p = 0.9 is the 90th percentile) is a data value such that about 100p% of the observations are ≤ it and about 100(1 − p)% are ≥ it. The word "about" is there because with discrete data you rarely get exactly 25.000%. The names to memorise:</p>
<table>
<thead><tr><th>Name</th><th>p</th><th>Meaning</th></tr></thead>
<tbody>
<tr><td>Q1 — first quartile</td><td>0.25</td><td>≈ 25% of the data ≤ Q1, ≈ 75% ≥ Q1</td></tr>
<tr><td>Q2 — median</td><td>0.50</td><td>half below, half above</td></tr>
<tr><td>Q3 — third quartile</td><td>0.75</td><td>≈ 75% ≤ Q3, ≈ 25% ≥ Q3</td></tr>
<tr><td>90th, 95th, 99th percentile</td><td>0.90, 0.95, 0.99</td><td>used a lot for latency ("p95", "p99")</td></tr>
</tbody></table>
<p>If you met the CDF in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-4-pdf-cdf-lien-tuc">lesson 4.4</a>: a CDF goes from a value to a probability (F(x) = P(X ≤ x)); a percentile goes BACKWARDS — you give the probability p and ask for the value x. That is why Python calls it <code>inv_cdf</code> or <code>z_ppf</code>. Here we do the same job for SAMPLE data (real counting) instead of for a curve.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "second quartile", "50th percentile" and "median" are ONE thing.</strong> A real FE question reports a score "at the second quartile" and asks whether (i) she is at the 50th percentile (ii) she is at the median — both are true. Do not look for two different answers for three names of the same thing.</p></div>

<h3>3. Montgomery's way: position p(n + 1), then interpolate</h3>
<div class="formula"><span class="lbl">Position of the 100p-th percentile (Montgomery — the exam uses this)</span>h = p · (n + 1)<br>
If h is a whole number: percentile = x<sub>(h)</sub><br>
If h is not whole: percentile = x<sub>(k)</sub> + (h − k) · ( x<sub>(k+1)</sub> − x<sub>(k)</sub> ),  where k = ⌊h⌋</div>
<div class="kv-grid">
<div class="kv"><span class="k">n</span><span class="v">number of observations (sample size).</span></div>
<div class="kv"><span class="k">p</span><span class="v">the proportion: 0.25 for Q1, 0.5 for the median, 0.75 for Q3, 0.9 for the 90th percentile.</span></div>
<div class="kv"><span class="k">h</span><span class="v">the POSITION in the sorted list (counting from 1, not from 0). It can be fractional, like 9.75.</span></div>
<div class="kv"><span class="k">k = ⌊h⌋ and h − k</span><span class="v">k is how many observations lie wholly to the left; h − k (between 0 and 1) is "how far along the road" from x<sub>(k)</sub> to x<sub>(k+1)</sub>.</span></div>
<div class="kv"><span class="k">Condition</span><span class="v">needs 1 ≤ h ≤ n. If h &lt; 1 or h &gt; n the percentile is NOT meaningful for this sample size (section 4).</span></div>
</div>
<p><strong>Intuition for "n + 1":</strong> n points on a number line cut the line into n + 1 gaps (counting the two end gaps). A 100p% percentile must leave the fraction p of the gaps on its left, i.e. p·(n + 1) gaps — so it sits at position p(n + 1). Check with the median: p = 0.5 gives (n + 1)/2, exactly how you found the median in lesson 5.3 (n = 11 → position 6; n = 10 → position 5.5, the average of the two middle numbers).</p>
<p><strong>Intuition for interpolation:</strong> h = 2.75 means "walk 0.75 of the way from the 2nd number to the 3rd". You stand three-quarters along, closer to the 3rd number. So the formula is x<sub>(2)</sub> + 0.75 · (x<sub>(3)</sub> − x<sub>(2)</sub>). Start point plus a step — nothing mysterious.</p>
<p><strong>Everyday picture:</strong> an escalator with 12 steps and you stand between step 9 and step 10 (9.75 is three-quarters of the way from 9 to 10); your height is the height of step 9 plus three quarters of one step's rise.</p>
<p><strong>What if…?</strong> n even, p = 0.5: h = (n + 1)/2 has fractional part 0.5 → the midpoint of the two middle numbers. n odd: h is whole → exactly the middle number. So the median <em>need not be in the data</em> (when n is even). The same goes for Q1 and Q3: when h is fractional they lie between two observations.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting to sort, or counting positions from 0.</strong> Exam data usually comes shuffled. Sort first, then count. Position h counts from 1: "position 3" is the third number, not <code>x[3]</code> in Python (that is the fourth, because Python counts from 0). In the code below you see <code>x[k − 1]</code> precisely for that reason.</p></div>

<h3>4. Why do Excel, Python and calculators give slightly different numbers? Which one does the exam use?</h3>
<p>There is no single definition of a quartile for finite data — they differ only in where the position is placed. Three ways you will meet:</p>
<table>
<thead><tr><th>Method</th><th>Position of the 100p-th percentile</th><th>Where it is used</th></tr></thead>
<tbody>
<tr><td><strong>Montgomery</strong> ("exclusive")</td><td>h = p(n + 1)</td><td>The MAS291 textbook and PT/FE exams; Excel <code>QUARTILE.EXC</code>, <code>PERCENTILE.EXC</code>; Python <code>statistics.quantiles(d, n=4)</code> (default <code>method='exclusive'</code>)</td></tr>
<tr><td>"inclusive"</td><td>h = 1 + p(n − 1)</td><td>Excel <code>QUARTILE.INC</code> (and the old <code>QUARTILE</code>), <code>PERCENTILE.INC</code>; Python <code>method='inclusive'</code>; NumPy/pandas default; PostgreSQL <code>percentile_cont</code>; R default</td></tr>
<tr><td>Median of halves</td><td>Q1 = median of the lower half, Q3 = median of the upper half (drop the median first if n is odd)</td><td>many school textbooks, some pocket calculators</td></tr>
</tbody></table>
<p>The difference is only "where to put the mark between two observations", so it is at most about a fraction of the gap between two neighbouring numbers — but with exam-sized data that is enough to make you pick the wrong option. The table below (program 04) gives Q1 of the data 1, 2, …, n by the three methods:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">n odd</span><span class="lz-v">Montgomery = median of halves (median dropped). Only "inclusive" differs. Checked on 1395 random odd-n data sets — see 🐍.</span></div>
<div class="lz-layer"><span class="lz-k">n even</span><span class="lz-v">All three usually differ. For n = 4m, Montgomery's Q1 position is m + 0.25 and median-of-halves is m + 0.5.</span></div>
<div class="lz-layer"><span class="lz-k">Exam</span><span class="lz-v">Compute Montgomery first. If it matches one option, pick it. If not, try median-of-halves then inclusive; pick the option CLOSEST to the Montgomery result.</span></div>
</div>
<p><strong>Which does the exam use?</strong> MAS291 follows Montgomery, so (n + 1)p. In the real "pick the right box plot for this data" questions I compared against, the options were usually spaced well apart, and in one the two methods gave exactly the same number; but in another the two methods differ by half a unit and the key sits at the nearest option. So do not panic if your number is slightly off — compute both ways and choose the best-matching option. (When you work with software: know which method it uses, and never mix two methods in one report.)</p>
<p><strong>High percentiles need large n.</strong> With Montgomery's rule the 95th percentile sits at 0.95(n + 1), which must be ≤ n, i.e. n ≥ 19. With n = 10 the position is 10.45 — beyond the largest value. Excel <code>PERCENTILE.EXC</code> then returns <code>#NUM!</code>; Python's <code>statistics.quantiles</code> (the version I ran) instead "extrapolates" 10.45 for the data 1..10 — a number larger than the maximum, meaningless. Rule of thumb: a 99th percentile needs a sample of about 99 or more.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — using n·p instead of (n + 1)·p, or rounding the position.</strong> With n = 20 and the 90th percentile: the right position is h = 0.9 × 21 = 18.9 (interpolate between the 18th and 19th numbers). Two popular wrong options: n·p = 18 (taking x<sub>(18)</sub>) and rounding 18.9 up to 19 (taking x<sub>(19)</sub>). Both are WRONG in Montgomery.</p></div>

<h3>5. IQR, the 1.5·IQR fences and outliers</h3>
<div class="formula"><span class="lbl">Interquartile range and fences</span>IQR = Q3 − Q1<br>
Lower fence = Q1 − 1.5 · IQR    Upper fence = Q3 + 1.5 · IQR<br>
Outlier: a value &lt; lower fence or &gt; upper fence<br>
Extreme outlier: a value &lt; Q1 − 3 · IQR or &gt; Q3 + 3 · IQR</div>
<div class="kv-grid">
<div class="kv"><span class="k">IQR</span><span class="v">the width of the "box" = the distance containing the middle 50% of the data. Always ≥ 0, in the same units as the data.</span></div>
<div class="kv"><span class="k">1.5 and 3</span><span class="v">conventional factors (a convention associated with John Tukey, who popularised box plots in 1977). A naming rule, not a law.</span></div>
<div class="kv"><span class="k">Condition</span><span class="v">for numeric data large enough to have Q1 and Q3; an outlier is unusual <em>relative to the rest of the SAME data set</em>, not against an outside standard.</span></div>
</div>
<p><strong>Intuition:</strong> the box (Q1 to Q3) is the "normal living area". The fences widen the box by 1.5 times its own width on each side. Anyone standing outside is a stranger; anyone very far out (3 times) is a very strange stranger. Because Q1, Q3 and the IQR are barely affected by a few odd values (they live in the middle of the line), the fences are not dragged along by the outliers — unlike rules based on x̄ and s.</p>
<p><strong>What about normal data?</strong> For a normal distribution, Q1 = −0.6745σ, Q3 = +0.6745σ, IQR = 1.349σ, so the upper fence is at 0.6745σ + 1.5 × 1.349σ = 2.698σ (from μ). The probability that a point of normal data crosses a fence (either side) is about 0.007. So 100 perfectly "clean" normal points have, on average, nearly 1 point flagged as an outlier — and nearly half of such samples contain at least one "outlier" (measured for real in program 06). <strong>Outlier ≠ error.</strong> It only says "worth a second look".</p>
<p><strong>What do you do with an outlier?</strong> (1) Check the source: typed 9000 instead of 90? a broken sensor? (2) If it is real, rare data — keep it; it is often the most important part (an unusually slow request is exactly what you need to fix). (3) Report both ways: with and without the point; prefer the median and IQR when outliers exist. Do not delete it just because "it makes the chart ugly".</p>
<p><strong>The attacker's angle:</strong> an alerting system that flags "abnormal" with fences like these can be slipped past by an attacker who raises traffic or the amount of data pulled out very slowly ("low and slow"), keeping every value inside the fences; or who "poisons" the baseline by raising Q3 little by little over time. Defences: use several signals at once, keep a fixed baseline from a clean period, and watch the trend over time (lesson 5.4), not only a threshold.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — the fence is Q ± 1.5·IQR, not Q ± 1.5.</strong> The classic mistake: take Q3 + 1.5 and flag every larger number. You must MULTIPLY 1.5 by the IQR first. Also, a fence is the border of the normal zone: a value exactly ON a fence is NOT an outlier (the exam wording is "more than / beyond"); and an extreme outlier is one beyond the 3·IQR fence (measured from Q1/Q3), not simply "the largest value".</p></div>

<h3>6. The box plot: drawing and reading it</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Compute the five-number summary and the IQR</div><div class="lz-nsub">smallest, Q1, median, Q3, largest; IQR = Q3 − Q1.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Draw the box</div><div class="lz-nsub">box from Q1 to Q3, one vertical line at the median (Q2).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Compute the two fences</div><div class="lz-nsub">Q1 − 1.5·IQR and Q3 + 1.5·IQR (optionally the two 3·IQR fences as well).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Extend whiskers to the furthest DATA value still inside the fences</div><div class="lz-nsub">a whisker stops at a value that really is in the sample; it does not run out to the fence.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Dot the points outside the fences</div><div class="lz-nsub">one dot per outlier (extreme outliers get a different symbol).</div></div></div>
</div>
<p><strong>Reading a box plot — five things:</strong></p>
<ul>
<li><strong>Centre:</strong> the median line. Where is it on the value scale?</li>
<li><strong>Spread:</strong> the length of the box (IQR) and the total length (whiskers). A long box = thinly spread data.</li>
<li><strong>Skewed or symmetric:</strong> median in the middle of the box and equal whiskers means roughly symmetric; median close to Q1 and a long upper whisker (with dots above) means <em>right-skewed</em> (like response times); the opposite is left-skewed.</li>
<li><strong>Outliers:</strong> the separate dots. Which side are they on?</li>
<li><strong>Proportions:</strong> the four pieces (lower whisker, lower half of the box, upper half of the box, upper whisker) each hold about 25% of the data — when there are no outliers.</li>
</ul>
<p><strong>What a box plot does NOT show:</strong> the number of observations n; two peaks (two groups mixed together — the histogram of lesson 5.4 sees them, the box plot does not); time order (use a time sequence plot). Use a box plot together with a histogram, not instead of it.</p>
<p><strong>Comparing two groups — four questions:</strong> (1) which median is lower/higher? (2) whose box is longer (less stable)? (3) are both skewed the same way? (4) which group has outliers, and on which side? Overlapping boxes are a sign of "maybe not different"; to claim a difference for the whole population you need the tests of chapter 9 — a box plot only suggests.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the box holds 25% of the data" or "above Q1 there is 25%"?</strong> The box (Q1 → Q3) holds 50%. <em>Above</em> Q1 there is about 75% of the data (box plus upper whisker). Only above Q3 is there about 25%. Also Q1, Q3 and even the median need NOT be a value present in the data (n even, or h fractional) — the statement "this number must be in the data set" is usually false.</p></div>

<h3>7. With tools</h3>
<table>
<thead><tr><th>Task</th><th>Python (standard library)</th><th>Excel</th></tr></thead>
<tbody>
<tr><td>Q1, Q2, Q3 Montgomery-style</td><td><code>statistics.quantiles(d, n=4)</code> (default 'exclusive')</td><td><code>=QUARTILE.EXC(range, 1)</code>, 2, 3</td></tr>
<tr><td>The "inclusive" way</td><td><code>statistics.quantiles(d, n=4, method='inclusive')</code></td><td><code>=QUARTILE.INC(range, 1)</code> or <code>=QUARTILE(range, 1)</code></td></tr>
<tr><td>90th percentile</td><td><code>statistics.quantiles(d, n=10)[8]</code> (the 9th element)</td><td><code>=PERCENTILE.EXC(range, 0.9)</code></td></tr>
<tr><td>IQR</td><td>Q3 − Q1 from the list you just got</td><td>difference of two cells</td></tr>
</tbody></table>
<p>In SQL (PostgreSQL) the continuous percentile is <code>percentile_cont</code> — it interpolates like the "inclusive" way:</p>
<pre><code class="language-sql">SELECT percentile_cont(ARRAY[0.25, 0.5, 0.75]) WITHIN GROUP (ORDER BY response_ms) AS quartiles
FROM api_log;</code></pre>
<p>(<code>response_ms</code> and <code>api_log</code> are made-up names.) Because the method differs, the numbers may differ from a by-hand answer in Montgomery's way — that is not your mistake.</p>
<div class="callout ok"><strong>Decision map "given this, do that":</strong>
<ol>
<li>Asked for Q1/Q3/a percentile? Sort → h = p(n + 1) → interpolate.</li>
<li>Asked about "outlier"? Compute Q1, Q3, IQR → fences ± 1.5·IQR → test each number. "Extreme" means the 3·IQR fences.</li>
<li>Given a five-number summary or a box plot picture? Read it: the box holds 50%, each piece 25%, IQR = Q3 − Q1.</li>
<li>Given data and four candidate box plots? Compute the five-number summary (Montgomery, then median-of-halves) → match an option.</li>
<li>Asked for a percentile of a normal distribution? That is z backwards (lesson 4.7), no data counting.</li>
</ol></div>

<h3>✍ Worked examples by hand</h3>
<p><strong>Example 1 (easy — whole positions).</strong> API response times (ms, made-up numbers) of 11 requests: 142, 118, 131, 125, 160, 137, 129, 151, 122, 146, 134. Find Q1, the median, Q3, the IQR and the fences.</p>
<p><em>Recognise:</em> "quartile", "interquartile range" → sections 3 and 5.</p>
<ul>
<li>Sort: 118, 122, 125, 129, 131, 134, 137, 142, 146, 151, 160 (n = 11).</li>
<li>Q1: h = 0.25 × (11 + 1) = 3 → x<sub>(3)</sub> = <strong>125</strong>.</li>
<li>Median: h = 0.5 × 12 = 6 → x<sub>(6)</sub> = <strong>134</strong>.</li>
<li>Q3: h = 0.75 × 12 = 9 → x<sub>(9)</sub> = <strong>146</strong>.</li>
<li>IQR = 146 − 125 = <strong>21</strong>.</li>
<li>Fences: 1.5 × 21 = 31.5 → lower fence = 125 − 31.5 = 93.5; upper fence = 146 + 31.5 = 177.5. Every value (118 … 160) is inside → <strong>no outliers</strong>; the whiskers run to 118 and 160.</li>
</ul>
<p>Conclusion: half of the requests fall between 125 and 146 ms; no request is abnormal.</p>
<pre><code class="language-python">import math

def phan_vi(du_lieu, p):
    x = sorted(du_lieu)            # Step 0: ALWAYS sort first
    n = len(x)
    h = p * (n + 1)                # position (counting from 1), Montgomery's rule
    if h &lt;= 1:
        return x[0], h
    if h &gt;= n:
        return x[-1], h
    k = math.floor(h)              # integer part
    f = h - k                      # fractional part
    return x[k - 1] + f * (x[k] - x[k - 1]), h

# API response times (ms) — made-up numbers, unsorted
ms = [142, 118, 131, 125, 160, 137, 129, 151, 122, 146, 134]
print("Sắp xếp:", sorted(ms))
print("n =", len(ms))
for ten, p in [("Q1", 0.25), ("Q2 (trung vị)", 0.50), ("Q3", 0.75)]:
    gia_tri, h = phan_vi(ms, p)
    print(f"{ten}: vị trí h = {p} × ({len(ms)} + 1) = {h} → giá trị {gia_tri}")
q1 = phan_vi(ms, 0.25)[0]
q3 = phan_vi(ms, 0.75)[0]
print("IQR = Q3 − Q1 =", q3 - q1)</code></pre>
<div class="out">Sắp xếp: [118, 122, 125, 129, 131, 134, 137, 142, 146, 151, 160]
n = 11
Q1: vị trí h = 0.25 × (11 + 1) = 3.0 → giá trị 125.0
Q2 (trung vị): vị trí h = 0.5 × (11 + 1) = 6.0 → giá trị 134.0
Q3: vị trí h = 0.75 × (11 + 1) = 9.0 → giá trị 146.0
IQR = Q3 − Q1 = 21.0</div>

<p><strong>Example 2 (fractional positions — three methods, three numbers).</strong> Number of assignments submitted by 10 students (made-up, already sorted): 4, 7, 9, 12, 13, 16, 18, 21, 25, 30. Find Q1 and Q3 by Montgomery, then compare with "inclusive" and "median of halves".</p>
<p><em>Recognise:</em> same type, but n is even so the positions are fractional → interpolation needed.</p>
<ul>
<li>Q1: h = 0.25 × 11 = 2.75 → k = 2, fractional part 0.75: x<sub>(2)</sub> + 0.75 · (x<sub>(3)</sub> − x<sub>(2)</sub>) = 7 + 0.75 × (9 − 7) = <strong>8.5</strong>.</li>
<li>Median: h = 5.5 → (13 + 16)/2 = <strong>14.5</strong>.</li>
<li>Q3: h = 0.75 × 11 = 8.25 → x<sub>(8)</sub> + 0.25 · (x<sub>(9)</sub> − x<sub>(8)</sub>) = 21 + 0.25 × (25 − 21) = <strong>22</strong>.</li>
<li>IQR (Montgomery) = 22 − 8.5 = <strong>13.5</strong>.</li>
<li>"Inclusive": Q1 at position 1 + 0.25 × 9 = 3.25 → 9 + 0.25 × 3 = 9.75; Q3 at position 1 + 0.75 × 9 = 7.75 → 18 + 0.75 × 3 = 20.25.</li>
<li>Median of halves: lower half 4, 7, 9, 12, 13 → Q1 = 9; upper half 16, 18, 21, 25, 30 → Q3 = 21.</li>
</ul>
<p>Conclusion: for the same data the IQR is 13.5 (Montgomery), 10.5 (inclusive), 12 (median of halves). On the exam, follow Montgomery.</p>
<pre><code class="language-python">import math
import statistics

def montgomery(x, p):              # position p(n+1), interpolate
    x = sorted(x); n = len(x); h = p * (n + 1)
    if h &lt;= 1: return x[0]
    if h &gt;= n: return x[-1]
    k = math.floor(h)
    return x[k - 1] + (h - k) * (x[k] - x[k - 1])

def inclusive(x, p):               # position 1 + p(n−1) — like Excel QUARTILE.INC
    x = sorted(x); n = len(x); h = 1 + p * (n - 1)
    k = math.floor(h)
    if k &gt;= n: return x[-1]
    return x[k - 1] + (h - k) * (x[k] - x[k - 1])

def nua_nua(x):                    # median of the lower / upper half (drop the median if n is odd)
    x = sorted(x); n = len(x)
    duoi = x[: n // 2]; tren = x[(n + 1) // 2 :]
    return statistics.median(duoi), statistics.median(tren)

d = [4, 7, 9, 12, 13, 16, 18, 21, 25, 30]      # n = 10, already sorted
print("n =", len(d))
print("Montgomery (n+1)p :", montgomery(d, 0.25), montgomery(d, 0.75))
print("Inclusive (Excel INC):", inclusive(d, 0.25), inclusive(d, 0.75))
print("Nửa-nửa           :", nua_nua(d))
print("Python exclusive  :", statistics.quantiles(d, n=4, method='exclusive'))
print("Python inclusive  :", statistics.quantiles(d, n=4, method='inclusive'))</code></pre>
<div class="out">n = 10
Montgomery (n+1)p : 8.5 22.0
Inclusive (Excel INC): 9.75 20.25
Nửa-nửa           : (9, 21)
Python exclusive  : [8.5, 14.5, 22.0]
Python inclusive  : [9.75, 14.5, 20.25]</div>

<p><strong>Example 3 (FE level — finding outliers).</strong> Minutes taken by 15 bug fixes, made-up and unsorted: 17, 41, 12, 8, 22, 15, 70, 13, 19, 24, 11, 16, 18, 14, 20. Which values are outliers? Is any extreme? Where do the whiskers end? How do the outliers affect the mean?</p>
<p><em>Recognise:</em> keywords "outlier", "extreme" → the 1.5·IQR and 3·IQR fences.</p>
<ul>
<li>Sort: 8, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 22, 24, 41, 70 (n = 15).</li>
<li>Q1: h = 0.25 × 16 = 4 → x<sub>(4)</sub> = <strong>13</strong>. Median: h = 8 → <strong>17</strong>. Q3: h = 12 → x<sub>(12)</sub> = <strong>22</strong>.</li>
<li>IQR = 22 − 13 = <strong>9</strong>; 1.5 × 9 = 13.5; 3 × 9 = 27.</li>
<li>1.5·IQR fences: 13 − 13.5 = −0.5 and 22 + 13.5 = 35.5. 3·IQR fences: 13 − 27 = −14 and 22 + 27 = 49.</li>
<li>41 &gt; 35.5 but 41 ≤ 49 → <strong>(ordinary) outlier</strong>. 70 &gt; 49 → <strong>extreme outlier</strong>. Nothing is &lt; −0.5.</li>
<li>Whiskers: the largest value still inside the fences is 24; the smallest is 8 → whiskers from <strong>8 to 24</strong> (not to 35.5!).</li>
<li>The 15 numbers sum to 320 → x̄ = 320/15 ≈ <strong>21.3333</strong> (above the median 17). Without the two odd points: 209/13 ≈ <strong>16.0769</strong>.</li>
</ul>
<p>Conclusion: the two odd points pull the mean up by about 5 minutes, while the median (17) and the IQR are not disturbed much by them. Check whether 41 and 70 were special cases (environment problem, forgotten time log) before deciding to keep or drop them.</p>
<pre><code class="language-python">import math
import statistics

def phan_vi(x, p):
    x = sorted(x); n = len(x); h = p * (n + 1)
    if h &lt;= 1: return x[0]
    if h &gt;= n: return x[-1]
    k = math.floor(h)
    return x[k - 1] + (h - k) * (x[k] - x[k - 1])

# Bug-fix times (minutes) — made-up numbers, unsorted
d = [17, 41, 12, 8, 22, 15, 70, 13, 19, 24, 11, 16, 18, 14, 20]
x = sorted(d)
n = len(x)
q1, q2, q3 = phan_vi(x, 0.25), phan_vi(x, 0.50), phan_vi(x, 0.75)
iqr = q3 - q1
rao_duoi, rao_tren = q1 - 1.5 * iqr, q3 + 1.5 * iqr
cuc_duoi, cuc_tren = q1 - 3 * iqr, q3 + 3 * iqr
print("Sắp xếp:", x)
print(f"n = {n}, Q1 = {q1}, Q2 = {q2}, Q3 = {q3}, IQR = {iqr}")
print(f"Rào 1.5·IQR: [{rao_duoi}; {rao_tren}]")
print(f"Rào 3·IQR  : [{cuc_duoi}; {cuc_tren}]")
for v in x:
    if v &lt; cuc_duoi or v &gt; cuc_tren:
        print(v, "→ ngoại lai CỰC")
    elif v &lt; rao_duoi or v &gt; rao_tren:
        print(v, "→ ngoại lai")
trong = [v for v in x if rao_duoi &lt;= v &lt;= rao_tren]
print("Râu dưới đến:", min(trong), "| râu trên đến:", max(trong))
print("Trung bình cả mẫu:", round(statistics.mean(x), 4), "| trung vị:", q2)
print("Trung bình bỏ 2 điểm lạ:", round(statistics.mean(trong), 4))</code></pre>
<div class="out">Sắp xếp: [8, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 22, 24, 41, 70]
n = 15, Q1 = 13.0, Q2 = 17.0, Q3 = 22.0, IQR = 9.0
Rào 1.5·IQR: [-0.5; 35.5]
Rào 3·IQR  : [-14.0; 49.0]
41 → ngoại lai
70 → ngoại lai CỰC
Râu dưới đến: 8 | râu trên đến: 24
Trung bình cả mẫu: 21.3333 | trung vị: 17.0
Trung bình bỏ 2 điểm lạ: 16.0769</div>

<p><strong>Example 4 (comparing two groups with box plots).</strong> Two servers A and B (times in ms, made-up). A is the 11 numbers of Example 1; B has 12 numbers: 95, 102, 108, 110, 113, 115, 118, 121, 126, 133, 140, 260. Which is faster, which is steadier, does either have an odd value?</p>
<ul>
<li>A: Q1 = 125, median = 134, Q3 = 146, IQR = 21, whiskers 118–160, no outliers (Example 1).</li>
<li>B (n = 12): Q1: h = 0.25 × 13 = 3.25 → 108 + 0.25 × (110 − 108) = <strong>108.5</strong>. Median: h = 6.5 → (115 + 118)/2 = <strong>116.5</strong>. Q3: h = 9.75 → 126 + 0.75 × (133 − 126) = <strong>131.25</strong>. IQR = 131.25 − 108.5 = <strong>22.75</strong>.</li>
<li>B's upper fence: 131.25 + 1.5 × 22.75 = 165.375; upper 3·IQR fence: 131.25 + 3 × 22.75 = 199.5. Since 260 &gt; 199.5 → <strong>extreme outlier</strong>; B's upper whisker stops at 140.</li>
<li>Comparison: B's median (116.5) is about 17.5 ms lower than A's (134) — even below A's Q1 (125). The boxes have about the same width (22.75 and 21). But B has one 260 ms hang.</li>
</ul>
<p>Conclusion: B is faster "on a normal day" but has a bad tail; which server to pick depends on whether you can live with the hangs. To say "B is faster than A for the whole population" you need a two-sample test (chapter 9) — the box plot only suggests.</p>
<pre><code class="language-python">import math

def phan_vi(x, p):
    x = sorted(x); n = len(x); h = p * (n + 1)
    if h &lt;= 1: return x[0]
    if h &gt;= n: return x[-1]
    k = math.floor(h)
    return x[k - 1] + (h - k) * (x[k] - x[k - 1])

def tom_tat(d):
    x = sorted(d)
    q1, q2, q3 = phan_vi(x, 0.25), phan_vi(x, 0.5), phan_vi(x, 0.75)
    iqr = q3 - q1
    lo, hi = q1 - 1.5 * iqr, q3 + 1.5 * iqr
    trong = [v for v in x if lo &lt;= v &lt;= hi]
    ngoai = [v for v in x if v &lt; lo or v &gt; hi]
    return dict(q1=q1, q2=q2, q3=q3, iqr=iqr, ru_duoi=min(trong), ru_tren=max(trong), ngoai=ngoai)

def ve(s, a, b, rong=60):
    cot = lambda v: round((v - a) / (b - a) * rong)
    dong = [" "] * (rong + 1)
    for c in range(cot(s["ru_duoi"]), cot(s["ru_tren"]) + 1): dong[c] = "-"
    for c in range(cot(s["q1"]), cot(s["q3"]) + 1): dong[c] = "="
    dong[cot(s["q1"])] = "["; dong[cot(s["q3"])] = "]"; dong[cot(s["q2"])] = "|"
    for v in s["ngoai"]: dong[cot(v)] = "o"
    return "".join(dong)

A = [142, 118, 131, 125, 160, 137, 129, 151, 122, 146, 134]
B = [95, 102, 108, 110, 113, 115, 118, 121, 126, 133, 140, 260]
sa, sb = tom_tat(A), tom_tat(B)
for ten, s in [("Máy chủ A", sa), ("Máy chủ B", sb)]:
    print(ten, "→ Q1 =", s["q1"], "| trung vị =", s["q2"], "| Q3 =", s["q3"],
          "| IQR =", s["iqr"], "| râu:", s["ru_duoi"], "đến", s["ru_tren"], "| ngoại lai:", s["ngoai"])
print("Thang: 80 ms ... 270 ms")
print("A", ve(sa, 80, 270))
print("B", ve(sb, 80, 270))</code></pre>
<div class="out">Máy chủ A → Q1 = 125.0 | trung vị = 134.0 | Q3 = 146.0 | IQR = 21.0 | râu: 118 đến 160 | ngoại lai: []
Máy chủ B → Q1 = 108.5 | trung vị = 116.5 | Q3 = 131.25 | IQR = 22.75 | râu: 95 đến 140 | ngoại lai: [260]
Thang: 80 ms ... 270 ms
A             --[==|===]----                                   
B      ----[==|===]---                                     o   </div>

<h3>🐍 Check it with Python</h3>
<p>Save each program as a file (for example <code>04-bang-so-sanh.py</code>) and run <code>python3 04-bang-so-sanh.py</code> (Mac) or <code>py 04-bang-so-sanh.py</code> (Windows). Standard library only.</p>
<p><strong>Program 04 — where the three methods differ, and does my function agree with <code>statistics.quantiles</code>?</strong> The last lines check 3000 random data sets (fixed seed, so every run prints the same).</p>
<pre><code class="language-python">import math
import random
import statistics

def montgomery(x, p):
    x = sorted(x); n = len(x); h = p * (n + 1)
    if h &lt;= 1: return x[0]
    if h &gt;= n: return x[-1]
    k = math.floor(h)
    return x[k - 1] + (h - k) * (x[k] - x[k - 1])

def inclusive(x, p):
    x = sorted(x); n = len(x); h = 1 + p * (n - 1)
    k = math.floor(h)
    if k &gt;= n: return x[-1]
    return x[k - 1] + (h - k) * (x[k] - x[k - 1])

def q1_nua_nua(x):
    x = sorted(x); n = len(x)
    return statistics.median(x[: n // 2])

# Data 1, 2, ..., n — Q1 equals its own "position", so comparing is easy
print(" n | Montgomery | Inclusive | Nửa-nửa | giống nhau?")
for n in range(4, 14):
    x = list(range(1, n + 1))
    a, b, c = montgomery(x, 0.25), inclusive(x, 0.25), q1_nua_nua(x)
    print(f"{n:2d} | {a:10.2f} | {b:9.2f} | {c:7.2f} | {'Montgomery = nửa-nửa' if a == c else ''}")

# Check 3000 random data sets
random.seed(291)
ok_exc = ok_inc = ok_le = bad_le = 0
for _ in range(3000):
    n = random.randint(4, 30)
    x = [random.randint(0, 100) for _ in range(n)]
    ex = statistics.quantiles(x, n=4, method='exclusive')
    inc = statistics.quantiles(x, n=4, method='inclusive')
    m = [montgomery(x, 0.25), montgomery(x, 0.5), montgomery(x, 0.75)]
    i = [inclusive(x, 0.25), inclusive(x, 0.5), inclusive(x, 0.75)]
    ok_exc += all(abs(u - v) &lt; 1e-9 for u, v in zip(m, ex))
    ok_inc += all(abs(u - v) &lt; 1e-9 for u, v in zip(i, inc))
    if n % 2 == 1:
        xs = sorted(x)
        h1 = statistics.median(xs[: n // 2]); h3 = statistics.median(xs[(n + 1) // 2 :])
        ok_le += (abs(h1 - m[0]) &lt; 1e-9 and abs(h3 - m[2]) &lt; 1e-9)
        bad_le += 1
print("Montgomery khớp quantiles(exclusive):", ok_exc, "/ 3000")
print("Inclusive khớp quantiles(inclusive):", ok_inc, "/ 3000")
print("n lẻ: Montgomery = nửa-nửa (bỏ trung vị):", ok_le, "/", bad_le)</code></pre>
<div class="out"> n | Montgomery | Inclusive | Nửa-nửa | giống nhau?
 4 |       1.25 |      1.75 |    1.50 | 
 5 |       1.50 |      2.00 |    1.50 | Montgomery = nửa-nửa
 6 |       1.75 |      2.25 |    2.00 | 
 7 |       2.00 |      2.50 |    2.00 | Montgomery = nửa-nửa
 8 |       2.25 |      2.75 |    2.50 | 
 9 |       2.50 |      3.00 |    2.50 | Montgomery = nửa-nửa
10 |       2.75 |      3.25 |    3.00 | 
11 |       3.00 |      3.50 |    3.00 | Montgomery = nửa-nửa
12 |       3.25 |      3.75 |    3.50 | 
13 |       3.50 |      4.00 |    3.50 | Montgomery = nửa-nửa
Montgomery khớp quantiles(exclusive): 3000 / 3000
Inclusive khớp quantiles(inclusive): 3000 / 3000
n lẻ: Montgomery = nửa-nửa (bỏ trung vị): 1395 / 1395</div>
<p>Reading the result: at n = 5, 7, 9, 11, 13 (odd) the Montgomery and median-of-halves columns coincide; for even n all three differ. My <code>montgomery</code> function agrees 3000/3000 with <code>quantiles(…, 'exclusive')</code>, my <code>inclusive</code> agrees 3000/3000 with <code>'inclusive'</code>. So you can use Python to check every by-hand answer.</p>
<p><strong>Program 06 — "outliers" are more common than you think in clean data, and one odd value bends the mean and s but not the median and IQR.</strong></p>
<pre><code class="language-python">import random
import statistics
from statistics import NormalDist

random.seed(291)
nd = NormalDist()

# (1) Pure normal data: how many points does the 1.5·IQR fence flag as "outliers"?
q1_lt = nd.inv_cdf(0.25); q3_lt = nd.inv_cdf(0.75)
iqr_lt = q3_lt - q1_lt
rao = q3_lt + 1.5 * iqr_lt
print("Chuẩn N(0,1): Q1 =", round(q1_lt, 4), "| Q3 =", round(q3_lt, 4), "| IQR =", round(iqr_lt, 4))
print("Rào trên lý thuyết =", round(rao, 4), "độ lệch chuẩn")
print("P(một điểm vượt rào) =", round(2 * (1 - nd.cdf(rao)), 4))

def q(x, p):
    x = sorted(x); n = len(x); h = p * (n + 1)
    k = int(h)
    if k &lt; 1: return x[0]
    if k &gt;= n: return x[-1]
    return x[k - 1] + (h - k) * (x[k] - x[k - 1])

tong = dem = 0
co_it_nhat_1 = 0
for _ in range(2000):
    x = [random.gauss(0, 1) for _ in range(100)]
    a, b = q(x, 0.25), q(x, 0.75)
    c = sum(1 for v in x if v &lt; a - 1.5 * (b - a) or v &gt; b + 1.5 * (b - a))
    tong += c; dem += 100
    co_it_nhat_1 += (c &gt;= 1)
print("Mô phỏng 2000 mẫu × 100 điểm: tỉ lệ điểm bị gắn nhãn =", round(tong / dem, 4))
print("Trung bình số điểm bị gắn nhãn mỗi mẫu 100 điểm =", round(tong / 2000, 2))
print("Tỉ lệ mẫu có ít nhất 1 điểm bị gắn nhãn =", round(co_it_nhat_1 / 2000, 4))

# (2) What does one odd point do to each measure?
goc = [118, 122, 125, 129, 131, 134, 137, 142, 146, 151, 160]
lan = goc + [900]
for ten, d in [("không có điểm lạ", goc), ("thêm 900", lan)]:
    print(f"{ten}: trung bình = {statistics.mean(d):.2f}, độ lệch chuẩn s = {statistics.stdev(d):.2f},"
          f" trung vị = {statistics.median(d)}, IQR = {q(d, 0.75) - q(d, 0.25)}")</code></pre>
<div class="out">Chuẩn N(0,1): Q1 = -0.6745 | Q3 = 0.6745 | IQR = 1.349
Rào trên lý thuyết = 2.698 độ lệch chuẩn
P(một điểm vượt rào) = 0.007
Mô phỏng 2000 mẫu × 100 điểm: tỉ lệ điểm bị gắn nhãn = 0.0084
Trung bình số điểm bị gắn nhãn mỗi mẫu 100 điểm = 0.84
Tỉ lệ mẫu có ít nhất 1 điểm bị gắn nhãn = 0.4735
không có điểm lạ: trung bình = 135.91, độ lệch chuẩn s = 12.87, trung vị = 134, IQR = 21.0
thêm 900: trung bình = 199.58, độ lệch chuẩn s = 220.92, trung vị = 135.5, IQR = 23.75</div>
<p>Two take-aways: (1) In perfectly ordinary normal data, about 0.7% of points are still flagged by the 1.5·IQR fences — so "flagged" does not mean "wrong". (2) Adding one point, 900, makes x̄ jump 135.91 → 199.58 and s jump 12.87 → 220.92, while the median only moves 134 → 135.5 and the IQR 21 → 23.75. That is "resistant to outliers" that lesson 5.3 foretold.</p>

<h3>🎯 What the exam asks</h3>
<p><strong>(a) Question types for this topic in PT/FE</strong> (drawn from real papers, stated qualitatively): (1) read a stem-and-leaf or a list, then compute <em>Q1, Q3 or a percentile</em>; (2) "<em>second quartile / 50th percentile / median</em>" — pick the correct statements; (3) given a five-number summary or a box plot picture, how many statements are true (about 25% above…, "must be in the data set"); (4) given data and four candidate box plots, choose the right picture; (5) "which value is an outlier" by the 1.5·IQR fence, sometimes "extreme outlier"; (6) percentile of a normal distribution (through z, lesson 4.7).</p>
<p><strong>English keywords that signal the type:</strong></p>
<table>
<thead><tr><th>Keyword in the question</th><th>Meaning / what to do</th></tr></thead>
<tbody>
<tr><td>first / second / third quartile</td><td>Q1 / Q2 = median / Q3</td></tr>
<tr><td>percentile, "scored at the 90th percentile"</td><td>90th percentile: p = 0.9, h = 0.9(n + 1)</td></tr>
<tr><td>interquartile range, IQR</td><td>Q3 − Q1</td></tr>
<tr><td>outlier, "more than 1.5 IQR from the box"</td><td>outside the fences Q1 − 1.5·IQR, Q3 + 1.5·IQR</td></tr>
<tr><td>extreme outlier</td><td>outside the 3·IQR fences</td></tr>
<tr><td>whisker, five-number summary, box plot / boxplot</td><td>whisker; the five numbers; box-and-whisker picture</td></tr>
<tr><td>"about 25% of the data lies above / below"</td><td>compare with Q3 (above) or Q1 (below) — note that above Q1 is 75%</td></tr>
<tr><td>"must be in the data set"</td><td>usually FALSE: Q1, Q3, the median may be interpolated values</td></tr>
</tbody></table>
<p><strong>(b) Five practice questions</strong> (numbers made up by me; answers checked by <code>07-de.py</code> just below):</p>
<p><strong>Question 1.</strong> The number of bugs found in 12 sprints (made-up): 5, 9, 3, 12, 7, 8, 4, 10, 6, 15, 11, 2. In Montgomery's method, the third quartile Q3 is?<br>A. 10.5 &nbsp; B. 10.75 &nbsp; C. 10.25 &nbsp; D. 11<br>
<strong>Answer: B.</strong> Sorted: 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15 (n = 12); h = 0.75 × 13 = 9.75 → x<sub>(9)</sub> + 0.75 × (x<sub>(10)</sub> − x<sub>(9)</sub>) = 10 + 0.75 × 1 = 10.75. <em>Tempting wrong options:</em> A is median of halves (median of the upper half = 10.5), C is "inclusive" (10.25), D rounds position 9.75 up to 10 — each is right in some other book but none is Montgomery.</p>
<p><strong>Question 2.</strong> 11 values (made-up): 28, 12, 20, 52, 16, 23, 18, 26, 15, 24, 21. By the 1.5·IQR rule, which description is right?<br>A. There are no outliers &nbsp; B. 28 and 52 are outliers &nbsp; C. 52 is an extreme outlier &nbsp; D. Only 52 is an outlier (not extreme)<br>
<strong>Answer: D.</strong> Sorted: 12, 15, 16, 18, 20, 21, 23, 24, 26, 28, 52. Q1 = x<sub>(3)</sub> = 16, Q3 = x<sub>(9)</sub> = 26, IQR = 10. Upper fence = 26 + 15 = 41 → 52 &gt; 41 is an outlier; the 3·IQR fence = 26 + 30 = 56 → 52 &lt; 56, so NOT extreme. <em>Wrong options:</em> B comes from computing Q3 + 1.5 = 27.5 instead of Q3 + 1.5·IQR (then 28 "crosses"); C confuses "the largest outlier" with "extreme outlier"; A mistakenly uses the 3·IQR fence for both jobs.</p>
<p><strong>Question 3.</strong> A box plot has smallest 8, Q1 = 14, median = 19, Q3 = 27, largest 40 (no outliers). (i) About 75% of the data is greater than 14. (ii) The number 19 must be in the data set. (iii) The IQR is 13. How many statements are correct?<br>A. 3 &nbsp; B. 2 &nbsp; C. 1 &nbsp; D. 0<br>
<strong>Answer: B.</strong> (i) true: above Q1 there is about 75%. (ii) false: the median can be the average of two middle numbers, so it need not be in the set. (iii) true: 27 − 14 = 13. <em>Wrong options:</em> A comes from believing the median is always an observation; C from thinking "above Q1 there is only 25%" (confusing Q1 with Q3); D is pure noise, matching no mistake above (since (iii) IQR = 13 is always true, the count can never be 0; both mistakes together would still leave (iii) true and give 2, i.e. B).</p>
<p><strong>Question 4.</strong> 20 latency measurements (ms, made-up, already sorted): 85, 90, 92, 95, 98, 100, 102, 105, 108, 110, 112, 115, 118, 120, 125, 130, 140, 150, 170, 240. The 90th percentile by Montgomery is?<br>A. 168 &nbsp; B. 152 &nbsp; C. 150 &nbsp; D. 170<br>
<strong>Answer: A.</strong> h = 0.9 × 21 = 18.9 → x<sub>(18)</sub> + 0.9 × (x<sub>(19)</sub> − x<sub>(18)</sub>) = 150 + 0.9 × 20 = 168. <em>Wrong options:</em> C is n·p = 18 and then x<sub>(18)</sub>; D rounds 18.9 up to 19; B is the "inclusive" way (150 + 0.1 × 20 = 152).</p>
<p><strong>Question 5.</strong> A data set has Q1 = 40 and Q3 = 52. The values 3, 20 and 90 appear in the data. Which description is right?<br>A. 3 outliers, all three extreme &nbsp; B. 2 outliers, both extreme &nbsp; C. 3 outliers, 2 of them extreme &nbsp; D. 3 outliers, 1 of them extreme<br>
<strong>Answer: C.</strong> IQR = 12. 1.5·IQR fences: [22, 70]; 3·IQR fences: [4, 88]. 3 &lt; 4 → extreme; 20 &lt; 22 but ≥ 4 → ordinary outlier; 90 &gt; 88 → extreme. <em>Wrong options:</em> A sees "all three outside the fence" and forgets to separate ordinary from extreme; B uses only the 3·IQR fence (missing 20); D looks at only one side.</p>
<p>Check them all with program 07 (save as <code>07-de.py</code> and run):</p>
<pre><code class="language-python">import math
import statistics

def montgomery(x, p):
    x = sorted(x); n = len(x); h = p * (n + 1)
    if h &lt;= 1: return x[0]
    if h &gt;= n: return x[-1]
    k = math.floor(h)
    return x[k - 1] + (h - k) * (x[k] - x[k - 1])

def inclusive(x, p):
    x = sorted(x); n = len(x); h = 1 + p * (n - 1)
    k = math.floor(h)
    if k &gt;= n: return x[-1]
    return x[k - 1] + (h - k) * (x[k] - x[k - 1])

print("=== Câu 1: Q3 của 12 sprint ===")
bug = [5, 9, 3, 12, 7, 8, 4, 10, 6, 15, 11, 2]
x = sorted(bug)
print("Sắp xếp:", x, "n =", len(x))
print("Q3 Montgomery:", montgomery(x, 0.75), "(vị trí", 0.75 * 13, ")")
print("Q3 nửa-nửa (nhiễu):", statistics.median(x[6:]))
print("Q3 inclusive (nhiễu):", inclusive(x, 0.75))
print("Làm tròn vị trí 9.75 lên 10 (nhiễu):", x[9])

print("=== Câu 2: ngoại lai ===")
d = [28, 12, 20, 52, 16, 23, 18, 26, 15, 24, 21]
x = sorted(d)
q1, q3 = montgomery(x, 0.25), montgomery(x, 0.75)
iqr = q3 - q1
print("Sắp xếp:", x)
print("Q1 =", q1, "Q3 =", q3, "IQR =", iqr)
print("Rào 1.5·IQR: [", q1 - 1.5 * iqr, ",", q3 + 1.5 * iqr, "]")
print("Rào 3·IQR  : [", q1 - 3 * iqr, ",", q3 + 3 * iqr, "]")
print("Ngoại lai:", [v for v in x if v &lt; q1 - 1.5 * iqr or v &gt; q3 + 1.5 * iqr])
print("Ngoại lai cực:", [v for v in x if v &lt; q1 - 3 * iqr or v &gt; q3 + 3 * iqr])
print("Nhiễu: Q3 + 1.5 =", q3 + 1.5, "→ các giá trị lớn hơn:", [v for v in x if v &gt; q3 + 1.5])

print("=== Câu 3: đọc box plot ===")
mn, a, med, b, mx = 8, 14, 19, 27, 40
print("IQR =", b - a, "| Range =", mx - mn)
print("Khoảng Q1 → Q3 chứa khoảng 50% dữ liệu; phía trên Q1 có khoảng 75%")

print("=== Câu 4: phân vị 90 của 20 lần đo ===")
lat = [85, 90, 92, 95, 98, 100, 102, 105, 108, 110, 112, 115, 118, 120, 125, 130, 140, 150, 170, 240]
print("n =", len(lat), "| h = 0.9 × 21 =", round(0.9 * 21, 4))
print("P90 Montgomery:", round(montgomery(lat, 0.9), 4), "= 150 + 0.9 × (170 − 150)")
print("Nhiễu: n·p = 18 → x18 =", lat[17])
print("Nhiễu: inclusive =", round(inclusive(lat, 0.9), 4))
print("Nhiễu: làm tròn vị trí 18.9 → x19 =", lat[18])

print("=== Câu 5: ngoại lai cực ===")
q1, q3 = 40, 52
iqr = q3 - q1
print("IQR =", iqr)
print("Rào 1.5·IQR: [", q1 - 1.5 * iqr, ",", q3 + 1.5 * iqr, "]")
print("Rào 3·IQR  : [", q1 - 3 * iqr, ",", q3 + 3 * iqr, "]")
for v in (3, 20, 90):
    loai = "cực" if v &lt; q1 - 3 * iqr or v &gt; q3 + 3 * iqr else ("ngoại lai" if v &lt; q1 - 1.5 * iqr or v &gt; q3 + 1.5 * iqr else "bình thường")
    print(v, "→", loai)</code></pre>
<div class="out">=== Câu 1: Q3 của 12 sprint ===
Sắp xếp: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15] n = 12
Q3 Montgomery: 10.75 (vị trí 9.75 )
Q3 nửa-nửa (nhiễu): 10.5
Q3 inclusive (nhiễu): 10.25
Làm tròn vị trí 9.75 lên 10 (nhiễu): 11
=== Câu 2: ngoại lai ===
Sắp xếp: [12, 15, 16, 18, 20, 21, 23, 24, 26, 28, 52]
Q1 = 16.0 Q3 = 26.0 IQR = 10.0
Rào 1.5·IQR: [ 1.0 , 41.0 ]
Rào 3·IQR  : [ -14.0 , 56.0 ]
Ngoại lai: [52]
Ngoại lai cực: []
Nhiễu: Q3 + 1.5 = 27.5 → các giá trị lớn hơn: [28, 52]
=== Câu 3: đọc box plot ===
IQR = 13 | Range = 32
Khoảng Q1 → Q3 chứa khoảng 50% dữ liệu; phía trên Q1 có khoảng 75%
=== Câu 4: phân vị 90 của 20 lần đo ===
n = 20 | h = 0.9 × 21 = 18.9
P90 Montgomery: 168.0 = 150 + 0.9 × (170 − 150)
Nhiễu: n·p = 18 → x18 = 150
Nhiễu: inclusive = 152.0
Nhiễu: làm tròn vị trí 18.9 → x19 = 170
=== Câu 5: ngoại lai cực ===
IQR = 12
Rào 1.5·IQR: [ 22.0 , 70.0 ]
Rào 3·IQR  : [ 4 , 88 ]
3 → cực
20 → ngoại lai
90 → cực</div>
<p><strong>(c) Quick tips and self-checks:</strong> (1) write "sorted: …" before anything else; (2) write h before computing; (3) check Q1 ≤ median ≤ Q3, and Q1, Q3 lie between the smallest and the largest; (4) an interpolated result must lie BETWEEN the two neighbouring numbers (Question 4: 168 lies between 150 and 170 ✓.); (5) IQR ≥ 0; (6) for "outliers", write both fences on paper and go through every number, do not do it in your head; (7) if your answer is slightly off every option: try the median-of-halves method.</p>
<p><strong>(d) Frequent traps:</strong> not sorting; counting positions from 0; using n·p; rounding the position instead of interpolating; Q ± 1.5 instead of Q ± 1.5·IQR; whiskers to the fence; "above Q1 there is 25%"; believing the median/Q must be a value in the data; confusing outlier (1.5) with extreme outlier (3); mixing two methods in one problem.</p>

<h3>How it is done at work</h3>
<ul>
<li><strong>Measuring API latency:</strong> report p50 (median), p95, p99, not only the mean. For example, cuongthai.com's login API having p50 around 120 ms but a p99 of a few hundred ms (made-up numbers) means most users see it fast while a small group sees it slow — exactly the group that tends to be ignored. Many monitoring tools (for example Prometheus with its <code>histogram_quantile</code> function) compute percentiles approximately from histograms rather than sorting every request.</li>
<li><strong>Analysing error logs:</strong> a box plot of processing time per endpoint (Python, Excel) shows which endpoint has a "long tail" before you optimise anything. In SQL use <code>percentile_cont</code> as in section 7.</li>
<li><strong>A/B testing a UI:</strong> put two box plots side by side to look first (as in Example 4), and only then run the tests of chapters 8 and 9 to conclude.</li>
<li><strong>Quality control / sensors:</strong> 1.5·IQR fences over a sliding window flag wrong sensor readings — but remember the "low and slow" attacker of section 5.</li>
</ul>
<div class="note-ct">Every number used in this lesson about cuongthai.com is an assumption. In real work you take them from the nginx logs or a metrics table in PostgreSQL and compute p50/p95/p99 per day.</div>

<h3>The interviewer will ask</h3>
<ul>
<li><strong>"Why watch p95/p99 and not only the average?"</strong> — The mean is dragged by a few very slow requests yet still hides the group of slow users; a percentile answers directly "what % of requests are slower than this mark".</li>
<li><strong>"How do you detect outliers in a numeric column?"</strong> — Compute Q1, Q3, IQR; flag values outside [Q1 − 1.5·IQR, Q3 + 1.5·IQR]; look at the source before deleting. Stress that the rule uses outlier-resistant statistics, so the fences are not pulled by the outliers themselves.</li>
<li><strong>"Excel and pandas give different Q1 — why?"</strong> — They define the position differently, (n + 1)p versus 1 + p(n − 1); pick one method and state it in the report.</li>
</ul>

<h3>★ Advanced / outside the textbook (not examined)</h3>
<ul>
<li>R's documentation lists 9 definitions of a sample percentile (types 1–9); the three ways in this lesson are just a few of them. Another popular one is Tukey's "hinges": like median-of-halves but, for odd n, KEEPING the median in both halves.</li>
<li>When data is strongly right-skewed (response times), the 1.5·IQR fence flags many points on the high side; try taking the logarithm before plotting, or use p95/p99.</li>
<li>For a more robust measure of "oddness": MAD (median absolute deviation) and the modified z-score — learn more in <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-2-1-thong-ke-mo-ta">Statistics &amp; Data Science lesson 2.1</a> (outlier-resistant descriptive statistics) and <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-2-2-phan-phoi-ngoai-le">lesson 2.2</a> (outliers: errors or the most important rows?).</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>The commit counts of 9 members of a project team (made-up): 12, 4, 38, 7, 15, 2, 10, 5, 8. On paper: sort, find h for Q1, the median and Q3 (Montgomery).</li>
<li>Compute the IQR and both pairs of fences (1.5·IQR and 3·IQR). Which value is an outlier? Is it extreme? Where does the upper whisker end?</li>
<li>Write the function <code>phan_vi(x, p)</code> like program 01 and print the results; add a comparison with <code>statistics.quantiles(x, n=4)</code>.</li>
<li>Add the four print lines for "with small n the 95th percentile is meaningless" (n = 10, 18, 19, 20) as below.</li>
</ol>
<div class="out">Sắp xếp: [2, 4, 5, 7, 8, 10, 12, 15, 38]
Q1 = 4.5 | trung vị = 8.0 | Q3 = 13.5 | IQR = 9.0
Rào 1.5·IQR: [-9.0, 27.0]
Rào 3·IQR  : [-22.5, 40.5]
Ngoại lai: [38]
Ngoại lai cực: []
n = 10: vị trí của P95 = 0.95 × 11 = 10.45 → vượt x(n)
n = 18: vị trí của P95 = 0.95 × 19 = 18.05 → vượt x(n)
n = 19: vị trí của P95 = 0.95 × 20 = 19.00 → nằm trong dữ liệu
n = 20: vị trí của P95 = 0.95 × 21 = 19.95 → nằm trong dữ liệu
quantiles(1..10, n=100, exclusive) cho P95 = 10.45 (lớn hơn max = 10)</div>
<p><strong>Done when:</strong> you get Q1 = 4.5, median = 8, Q3 = 13.5, IQR = 9, fences [−9, 27] and [−22.5, 40.5] yourself; 38 is an (ordinary) outlier since 38 ≤ 40.5, the upper whisker ends at 15; and your Python function prints the right lines above (the reference block above is real output).</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Quartile</span><span class="v">Q1, Q2, Q3: three marks cutting the data into four equal-count parts.</span></div>
<div class="kv"><span class="k">Percentile</span><span class="v">a value with about p% of the data ≤ it; Montgomery's position h = p(n + 1).</span></div>
<div class="kv"><span class="k">IQR (interquartile range)</span><span class="v">Q3 − Q1; width of the middle 50%.</span></div>
<div class="kv"><span class="k">Fence</span><span class="v">Q1 − 1.5·IQR and Q3 + 1.5·IQR; outside a fence = outlier.</span></div>
<div class="kv"><span class="k">Outlier / extreme outlier</span><span class="v">outside the 1.5·IQR fence / outside the 3·IQR fence.</span></div>
<div class="kv"><span class="k">Whisker</span><span class="v">the line from the box to the furthest data value still inside the fences.</span></div>
<div class="kv"><span class="k">Five-number summary</span><span class="v">smallest, Q1, median, Q3, largest.</span></div>
<div class="kv"><span class="k">Resistant</span><span class="v">hardly moved by a few odd values: median, IQR (unlike x̄, s).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Quartiles split data by COUNT: Q1 = 25th percentile, Q2 = median = 50th percentile, Q3 = 75th percentile.</li>
<li>Montgomery (the exam): sort, h = p(n + 1), linear interpolation between x<sub>(k)</sub> and x<sub>(k+1)</sub>; Excel INC and Python 'inclusive' use 1 + p(n − 1), so they can give other numbers.</li>
<li>IQR = Q3 − Q1; fences = Q1 − 1.5·IQR and Q3 + 1.5·IQR; outside is an outlier, outside the 3·IQR fences an extreme outlier; an outlier is not necessarily an error.</li>
<li>Box plot: box Q1–Q3 (50%), median line, whiskers to the furthest data inside the fences, dots for outliers; each piece ≈ 25%, above Q1 there is ≈ 75%.</li>
<li>Comparing two groups: centre, width, skew, outliers; overlapping boxes are only a hint, a conclusion about the population needs a test.</li>
<li>The median and IQR resist outliers, x̄ and s do not; always sort first, count positions from 1, and check with Python.</li>
</ul>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Python — the statistics module (quantiles)</span><span class="lc-sub">Read the quantiles entry to see the 'exclusive' and 'inclusive' methods exactly as in this lesson.</span></span>
</a>
<a class="link-card" href="https://www.itl.nist.gov/div898/handbook/eda/section3/boxplot.htm" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">NIST e-Handbook — Box plot</span><span class="lc-sub">The standard page on how to draw and read a box plot, with example pictures.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Box_plot" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Wikipedia — Box plot</span><span class="lc-sub">History, whisker variants and outlier conventions.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Quartile" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Wikipedia — Quartile</span><span class="lc-sub">Compares the ways of computing quartiles (why Excel and textbooks disagree).</span></span>
</a>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-6-lab">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Lesson 5.6 — Chapter 5 lab + Project milestone</span><span class="lc-sub">Use quartiles and box plots on your own data set.</span></span>
</a>
<a class="link-card" href="/exam?course=MAS291">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">MAS291 exam room</span><span class="lc-sub">Practise real PT/FE questions on quartiles and box plots.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 5 · Bài 5.5 · Montgomery mục 6.4 — Box plot (tứ phân vị, phân vị, ngoại lai)</span>
<h2>Chia dữ liệu thành bốn phần bằng nhau về số lượng: tứ phân vị cho biết "giữa" ở đâu, IQR cho biết "bình thường" rộng cỡ nào, box plot vẽ cả hai lên một hình</h2>
<p class="lead">Bài 5.3 nén cả cột số thành vài con số (x̄, s) và bài 5.4 cho bạn nhìn hình dạng dữ liệu. Nhưng trung bình bị một giá trị lạ kéo lệch rất mạnh, còn con người thì muốn biết "một request bình thường chậm cỡ nào, request chậm nhất của 25% cuối là bao nhiêu". Bài này dạy <strong>phân vị và tứ phân vị</strong> (Q1, trung vị, Q3), <strong>khoảng tứ phân vị IQR</strong>, <strong>quy tắc rào 1.5·IQR và 3·IQR</strong> để gọi tên giá trị ngoại lai, và <strong>box plot</strong> để đọc cả bức tranh trong một hình. Học xong bạn tính được Q1, Q3, phân vị bất kỳ bằng tay theo đúng cách Montgomery (và biết vì sao Excel hay Python có thể cho số khác một chút), chỉ ra giá trị nào là ngoại lai, đọc và so sánh hai box plot, và làm đúng dạng câu "giá trị nào là ngoại lai?" trong PT/FE.</p>
<div class="callout ok"><strong>Phần này ứng với:</strong> Montgomery &amp; Runger mục <strong>6.4</strong> "Box Plots" (chương "Descriptive Statistics" — thống kê mô tả; trên web đánh số là chương 5, nên bài là 5.5), <strong>FLM buổi 27–30</strong>, CLO5. Nối tiếp <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-3-tom-tat-so">bài 5.3</a> (trung bình, trung vị, s — để thấy chúng "nhạy" hay "chịu được" ngoại lai) và <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-4-than-la-histogram">bài 5.4</a> (đọc ngược thân-lá để lấy giá trị thứ k, hình dạng lệch). Bạn đã xem tóm tắt công thức ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-thong-ke-mo-ta">video 5.1</a>; bài này đi sâu: trực giác, ví dụ tính tay, Python, dạng đề. Phần "phân vị của phân phối chuẩn" (đảo của Φ) đã có ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-7-chuan-di-sau">bài 4.7</a>. Sau bài này: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-6-lab">lab chương 5</a> và <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-7-quiz">quiz chương 5</a>. <strong>Đề thi theo Montgomery:</strong> vị trí tứ phân vị là p(n + 1), nội suy tuyến tính (mục 3 dưới đây).</div>

<h3>0. Đọc thuật ngữ và ký hiệu trước khi vào bài</h3>
<p>Sợ ký hiệu? Mỗi ký hiệu dưới đây chỉ là cách viết tắt của một câu bình thường. Đọc to một lần.</p>
<div class="kv-grid">
<div class="kv"><span class="k">percentile (phân vị)</span><span class="v">giá trị mà khoảng p% dữ liệu nhỏ hơn hoặc bằng nó. "Phân vị 90" = 90% số liệu ≤ giá trị đó.</span></div>
<div class="kv"><span class="k">quartile (tứ phân vị) Q1, Q2, Q3</span><span class="v">ba giá trị chia dữ liệu thành 4 phần có SỐ LƯỢNG bằng nhau: Q1 = phân vị 25, Q2 = phân vị 50, Q3 = phân vị 75.</span></div>
<div class="kv"><span class="k">median (trung vị)</span><span class="v">chính là Q2 = phân vị 50: một nửa dữ liệu ≤ nó. Đề hay hỏi: "tứ phân vị thứ hai" = "phân vị 50" = "trung vị" — ba tên một thứ.</span></div>
<div class="kv"><span class="k">x<sub>(i)</sub> (đọc "x ngoặc i")</span><span class="v">giá trị NHỎ THỨ i sau khi sắp xếp tăng dần. x<sub>(1)</sub> = nhỏ nhất, x<sub>(n)</sub> = lớn nhất. Dấu ngoặc nhắc bạn: đã sắp xếp rồi.</span></div>
<div class="kv"><span class="k">⌊h⌋ (đọc "sàn của h")</span><span class="v">làm tròn XUỐNG về số nguyên: ⌊9.75⌋ = 9, ⌊3⌋ = 3.</span></div>
<div class="kv"><span class="k">IQR (interquartile range, khoảng tứ phân vị)</span><span class="v">IQR = Q3 − Q1: bề rộng của "50% ở giữa". Thước đo độ phân tán ít bị ngoại lai làm lệch.</span></div>
<div class="kv"><span class="k">five-number summary (tóm tắt 5 số)</span><span class="v">nhỏ nhất, Q1, trung vị, Q3, lớn nhất — đủ để vẽ box plot.</span></div>
<div class="kv"><span class="k">fence (rào), whisker (râu)</span><span class="v">rào = hai mốc Q1 − 1.5·IQR và Q3 + 1.5·IQR; râu = đoạn thẳng nối hộp tới dữ liệu xa nhất còn nằm TRONG rào.</span></div>
<div class="kv"><span class="k">outlier (ngoại lai), extreme outlier (ngoại lai cực)</span><span class="v">giá trị nằm ngoài rào 1.5·IQR; "cực" nếu còn nằm ngoài rào 3·IQR. Là cách gọi tên "đáng chú ý", chưa chắc là lỗi.</span></div>
</div>

<h3>1. Vì sao cần tứ phân vị? Trung bình không đủ</h3>
<p>Hình dung 11 request tới API, xếp hàng từ nhanh nhất tới chậm nhất. Trung vị là request đứng giữa hàng. Q1 là request đứng ở "một phần tư hàng", Q3 ở "ba phần tư hàng". Điều quan trọng nhất: <strong>tứ phân vị chia theo SỐ NGƯỜI trong hàng, không chia theo khoảng cách giá trị.</strong> Mỗi đoạn chứa khoảng 25% quan sát, dù đoạn đó dài 5 ms hay 500 ms.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Sắp xếp</span><span class="lz-d">Xếp n số tăng dần: x<sub>(1)</sub> ≤ … ≤ x<sub>(n)</sub>. Quên bước này là lỗi số 1.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Vị trí h = p(n + 1)</span><span class="lz-d">p = 0.25, 0.5, 0.75 cho Q1, Q2, Q3.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Nội suy</span><span class="lz-d">h nguyên: lấy luôn x<sub>(h)</sub>. h lẻ: đi một phần đường giữa hai số kề.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">IQR và rào</span><span class="lz-d">IQR = Q3 − Q1; rào = Q1 − 1.5·IQR và Q3 + 1.5·IQR.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Vẽ box plot</span><span class="lz-d">Hộp Q1…Q3, vạch trung vị, râu, chấm ngoại lai.</span></div>
</div>
<p><strong>Liên tưởng đời thường:</strong> điểm cuối kỳ của một lớp. "Bạn nằm trong top 25%" nghĩa là điểm của bạn ≥ Q3 của lớp. "Điểm bạn ở phân vị 90" nghĩa là khoảng 90% bạn trong lớp có điểm ≤ điểm bạn. Học bổng, xếp hạng, báo cáo lương "median salary" đều dùng đúng ngôn ngữ này.</p>
<p><strong>Nếu… thì sao?</strong> Một request bị treo 900 ms trong hàng 11 request làm trung bình nhảy từ ≈ 136 lên ≈ 200 (đo thật ở chương trình 06 bên dưới), nhưng trung vị gần như đứng yên. Đó là lý do báo cáo hiệu năng dùng trung vị và phân vị, không chỉ trung bình. Bài 5.3 đã cho bạn thấy x̄ "nhạy"; bài này cho bạn bộ thước đo "chịu được".</p>

<h3>2. Phân vị là gì, chính xác?</h3>
<p>Theo Montgomery, phân vị thứ 100p (ví dụ p = 0.9 là phân vị 90) là một giá trị dữ liệu sao cho khoảng 100p% quan sát ≤ nó và khoảng 100(1 − p)% quan sát ≥ nó. Từ "khoảng" có mặt vì dữ liệu rời rạc nên hiếm khi chia đúng 25.000%. Tên gọi cần thuộc:</p>
<table>
<thead><tr><th>Tên</th><th>p</th><th>Nghĩa</th></tr></thead>
<tbody>
<tr><td>Q1 — tứ phân vị thứ nhất (first quartile)</td><td>0.25</td><td>≈ 25% dữ liệu nhỏ hơn hoặc bằng Q1, ≈ 75% lớn hơn hoặc bằng Q1</td></tr>
<tr><td>Q2 — trung vị (median)</td><td>0.50</td><td>một nửa dưới, một nửa trên</td></tr>
<tr><td>Q3 — tứ phân vị thứ ba (third quartile)</td><td>0.75</td><td>≈ 75% ≤ Q3, ≈ 25% ≥ Q3</td></tr>
<tr><td>Phân vị 90, 95, 99</td><td>0.90, 0.95, 0.99</td><td>dùng nhiều khi đo độ trễ ("p95", "p99")</td></tr>
</tbody></table>
<p>Nếu bạn đã học CDF ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-4-pdf-cdf-lien-tuc">bài 4.4</a>: CDF đi từ giá trị ra xác suất (F(x) = P(X ≤ x)), còn phân vị đi NGƯỢC lại — đưa xác suất p, hỏi giá trị x. Đó là lý do trong Python gọi <code>inv_cdf</code> hay <code>z_ppf</code>. Ở đây ta làm cùng việc nhưng cho DỮ LIỆU mẫu (đếm thật) thay vì cho một đường cong.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "tứ phân vị thứ hai", "phân vị 50" và "trung vị" là MỘT thứ.</strong> Đề FE có câu hỏi kiểu: một bạn được báo điểm ở "tứ phân vị thứ hai" thì (i) bạn ở phân vị 50 (ii) bạn ở trung vị — cả hai đều đúng. Đừng tìm hai đáp án khác nhau cho ba cách gọi cùng một thứ.</p></div>

<h3>3. Cách Montgomery tính: vị trí p(n + 1), rồi nội suy</h3>
<div class="formula"><span class="lbl">Vị trí của phân vị 100p (Montgomery — đề thi dùng cách này)</span>h = p · (n + 1)<br>
Nếu h là số nguyên: phân vị = x<sub>(h)</sub><br>
Nếu h không nguyên: phân vị = x<sub>(k)</sub> + (h − k) · ( x<sub>(k+1)</sub> − x<sub>(k)</sub> ),  với k = ⌊h⌋</div>
<div class="kv-grid">
<div class="kv"><span class="k">n</span><span class="v">số quan sát (cỡ mẫu).</span></div>
<div class="kv"><span class="k">p</span><span class="v">tỉ lệ: 0.25 cho Q1, 0.5 cho trung vị, 0.75 cho Q3, 0.9 cho phân vị 90.</span></div>
<div class="kv"><span class="k">h</span><span class="v">VỊ TRÍ trong dãy đã sắp xếp (đếm từ 1, không phải từ 0). Có thể lẻ như 9.75.</span></div>
<div class="kv"><span class="k">k = ⌊h⌋ và h − k</span><span class="v">k là số quan sát nằm hẳn bên trái; h − k (từ 0 đến 1) là "đã đi được bao nhiêu phần đường" từ x<sub>(k)</sub> sang x<sub>(k+1)</sub>.</span></div>
<div class="kv"><span class="k">Điều kiện</span><span class="v">cần 1 ≤ h ≤ n. Nếu h &lt; 1 hay h &gt; n thì phân vị đó KHÔNG có nghĩa với cỡ mẫu này (mục 4).</span></div>
</div>
<p><strong>Trực giác của chữ "n + 1":</strong> n điểm đặt trên trục số chia trục thành n + 1 khoảng (tính cả hai khoảng ở hai đầu). Một phân vị 100p% phải bỏ lại bên trái đúng tỉ lệ p của số khoảng, tức p·(n + 1) khoảng — nên nó nằm ở vị trí p(n + 1). Kiểm lại với trung vị: p = 0.5 cho (n + 1)/2, đúng cách bạn đã tìm trung vị từ bài 5.3 (n = 11 → vị trí 6; n = 10 → vị trí 5.5, tức trung bình hai số giữa).</p>
<p><strong>Trực giác của nội suy:</strong> nếu h = 2.75 nghĩa là "đi 0.75 quãng đường từ số thứ 2 tới số thứ 3". Bạn đứng ở 3/4 đoạn đường, gần số thứ 3 hơn. Bởi vậy công thức là x<sub>(2)</sub> + 0.75 · (x<sub>(3)</sub> − x<sub>(2)</sub>). Cộng "bước đi" vào điểm xuất phát — không có gì thần bí.</p>
<p><strong>Đời thường:</strong> thang cuốn có 12 bậc nhưng bạn đứng giữa bậc 9 và bậc 10 (9.75 là 3/4 đường từ bậc 9 lên bậc 10); chiều cao của bạn so với bậc 9 là chiều cao bậc 9 cộng 3/4 độ cao một bậc.</p>
<p><strong>Nếu… thì sao?</strong> n chẵn, p = 0.5: h = (n + 1)/2 có phần lẻ 0.5 → lấy trung điểm hai số giữa. n lẻ: h nguyên → đúng số giữa. Vì vậy trung vị <em>không nhất thiết có mặt trong dữ liệu</em> (khi n chẵn). Q1 và Q3 cũng thế: khi h lẻ chúng nằm giữa hai quan sát.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên sắp xếp, hoặc đếm vị trí từ 0.</strong> Dữ liệu đề cho thường lộn xộn. Sắp xếp xong mới đếm. Vị trí h đếm từ 1: "vị trí 3" là số thứ ba, không phải <code>x[3]</code> trong Python (đó là số thứ tư, vì Python đếm từ 0). Trong mã dưới đây bạn thấy <code>x[k − 1]</code> chính vì điều đó.</p></div>

<h3>4. Vì sao Excel, Python, máy tính cho số khác một chút? Đề lấy cách nào?</h3>
<p>Không có "một" định nghĩa duy nhất của tứ phân vị cho dữ liệu hữu hạn — chỉ khác nhau ở chỗ đặt vị trí. Ba cách bạn sẽ gặp:</p>
<table>
<thead><tr><th>Cách</th><th>Vị trí của phân vị 100p</th><th>Ở đâu dùng</th></tr></thead>
<tbody>
<tr><td><strong>Montgomery</strong> ("exclusive")</td><td>h = p(n + 1)</td><td>Giáo trình MAS291 và đề PT/FE; Excel <code>QUARTILE.EXC</code>, <code>PERCENTILE.EXC</code>; Python <code>statistics.quantiles(d, n=4)</code> (mặc định <code>method='exclusive'</code>)</td></tr>
<tr><td>"inclusive"</td><td>h = 1 + p(n − 1)</td><td>Excel <code>QUARTILE.INC</code> (và hàm cũ <code>QUARTILE</code>), <code>PERCENTILE.INC</code>; Python <code>method='inclusive'</code>; NumPy/pandas mặc định; PostgreSQL <code>percentile_cont</code>; R mặc định</td></tr>
<tr><td>Nửa-nửa</td><td>Q1 = trung vị của nửa dưới, Q3 = trung vị của nửa trên (n lẻ thì bỏ trung vị ra)</td><td>nhiều sách phổ thông, một số máy tính cầm tay</td></tr>
</tbody></table>
<p>Khác biệt chỉ là "đặt mốc ở đâu giữa hai quan sát", nên lệch tối đa cỡ một phần khoảng cách giữa hai số kề nhau — nhưng với số liệu nhỏ như đề thi, lệch ấy đủ làm bạn chọn sai đáp án. Bảng dưới (chương trình 04) cho Q1 của dữ liệu 1, 2, …, n bằng ba cách:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">n lẻ</span><span class="lz-v">Montgomery = Nửa-nửa (bỏ trung vị). Chỉ "inclusive" khác. Kiểm bằng 1395 bộ dữ liệu ngẫu nhiên n lẻ — xem 🐍.</span></div>
<div class="lz-layer"><span class="lz-k">n chẵn</span><span class="lz-v">Cả ba thường khác nhau. n = 4m: vị trí Montgomery của Q1 là m + 0.25, nửa-nửa là m + 0.5.</span></div>
<div class="lz-layer"><span class="lz-k">Đề thi</span><span class="lz-v">Tính theo Montgomery trước. Khớp một phương án → chọn. Không khớp → thử nửa-nửa rồi inclusive; chọn phương án GẦN nhất kết quả Montgomery.</span></div>
</div>
<p><strong>Đề lấy cách nào?</strong> Đề MAS291 theo giáo trình Montgomery, nên theo (n + 1)p. Trong các câu đề thật dạng "chọn box plot đúng từ dữ liệu" mà mình đối chiếu, các phương án thường được chọn đủ xa nhau, và có câu hai cách ra đúng cùng một số; nhưng cũng có câu hai cách lệch nhau nửa đơn vị và đáp án rơi vào phương án gần nhất. Nên đừng hoảng khi số mình tính lệch chút — tính hai cách rồi chọn phương án khớp nhất. (Khi tự làm việc với phần mềm: biết nó dùng cách nào, đừng trộn hai cách trong cùng một báo cáo.)</p>
<p><strong>Phân vị cao cần n đủ lớn.</strong> Với Montgomery, phân vị 95 có vị trí 0.95(n + 1) và phải ≤ n, tức n ≥ 19. Với n = 10, vị trí là 10.45 — vượt số lớn nhất. Excel <code>PERCENTILE.EXC</code> khi đó trả lỗi <code>#NUM!</code>; còn <code>statistics.quantiles</code> của Python (bản mình chạy) lại "ngoại suy" ra 10.45 cho dữ liệu 1..10 — một con số lớn hơn cả giá trị lớn nhất, vô nghĩa. Quy tắc: p99 cần cỡ mẫu khoảng 99 trở lên.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng n·p thay vì (n + 1)·p, hoặc làm tròn vị trí.</strong> Với n = 20, phân vị 90: đúng là h = 0.9 × 21 = 18.9 (nội suy giữa số thứ 18 và 19). Hai phương án nhiễu hay gặp: n·p = 18 (lấy x<sub>(18)</sub>) và làm tròn 18.9 thành 19 (lấy x<sub>(19)</sub>). Cả hai đều SAI theo Montgomery.</p></div>

<h3>5. IQR, rào 1.5·IQR và ngoại lai</h3>
<div class="formula"><span class="lbl">Khoảng tứ phân vị và các rào</span>IQR = Q3 − Q1<br>
Rào dưới = Q1 − 1.5 · IQR    Rào trên = Q3 + 1.5 · IQR<br>
Ngoại lai: giá trị &lt; rào dưới hoặc &gt; rào trên<br>
Ngoại lai cực: giá trị &lt; Q1 − 3 · IQR hoặc &gt; Q3 + 3 · IQR</div>
<div class="kv-grid">
<div class="kv"><span class="k">IQR</span><span class="v">bề rộng "hộp" = khoảng cách chứa 50% dữ liệu ở giữa. Luôn ≥ 0, cùng đơn vị với dữ liệu.</span></div>
<div class="kv"><span class="k">1.5 và 3</span><span class="v">hệ số quy ước (thông lệ gắn với John Tukey, người phổ biến box plot năm 1977). Là quy tắc đặt tên, không phải định luật.</span></div>
<div class="kv"><span class="k">Điều kiện</span><span class="v">dùng cho dữ liệu số đã đủ lớn để có Q1, Q3; ngoại lai là trường hợp <em>so với phần còn lại của CHÍNH tập dữ liệu</em>, không so với chuẩn bên ngoài.</span></div>
</div>
<p><strong>Trực giác:</strong> hộp (từ Q1 tới Q3) là "vùng sinh hoạt bình thường". Rào là hộp được nới ra mỗi phía thêm 1.5 lần chính bề rộng của nó. Ai đứng ngoài rào là khách lạ; ai đứng quá xa (3 lần) là khách rất lạ. Vì Q1, Q3 và IQR đều ít chịu ảnh hưởng của vài giá trị lạ (chúng nằm ở giữa hàng), chính rào không bị ngoại lai "kéo" theo — ngược với quy tắc dựa vào x̄ và s.</p>
<p><strong>Dữ liệu chuẩn thì sao?</strong> Với phân phối chuẩn, Q1 = −0.6745σ, Q3 = +0.6745σ, IQR = 1.349σ, nên rào trên nằm tại 0.6745σ + 1.5 × 1.349σ = 2.698σ (so với μ). Xác suất một điểm của dữ liệu chuẩn vượt rào hai phía khoảng 0.007. Tức nếu bạn có 100 điểm chuẩn "sạch" thì trung bình gần 1 điểm bị gắn nhãn ngoại lai — và gần một nửa số mẫu như vậy có ít nhất một "ngoại lai" (đo thật ở chương trình 06). <strong>Ngoại lai ≠ lỗi.</strong> Nó chỉ nói: "đáng nhìn lại".</p>
<p><strong>Thấy ngoại lai thì làm gì?</strong> (1) Kiểm tra nguồn: gõ nhầm 9000 thay 90? cảm biến hỏng? (2) Nếu là dữ liệu thật hiếm — giữ lại, nó thường là phần quan trọng nhất (request chậm bất thường chính là cái bạn cần sửa). (3) Báo cáo kèm cả hai: có và không có điểm đó; ưu tiên trung vị, IQR khi có ngoại lai. Đừng xoá chỉ vì "nó làm đồ thị xấu".</p>
<p><strong>Góc kẻ xấu:</strong> hệ thống cảnh báo đánh dấu "bất thường" bằng rào kiểu này sẽ bị qua mặt nếu kẻ tấn công tăng lượng truy cập hay lượng dữ liệu rút ra thật chậm ("low and slow"), để mọi giá trị luôn nằm trong rào; hoặc làm "nhiễm" đường cơ sở bằng cách tăng dần Q3 theo thời gian. Phòng: dùng nhiều tín hiệu cùng lúc, đường cơ sở cố định cho giai đoạn sạch, và xem cả xu hướng chuỗi thời gian (bài 5.4), không chỉ ngưỡng.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — rào là Q ± 1.5·IQR, không phải Q ± 1.5.</strong> Sai kinh điển: lấy Q3 + 1.5 rồi gắn nhãn mọi số lớn hơn là ngoại lai. Phải NHÂN 1.5 với IQR trước. Ngoài ra rào là mốc của vùng bình thường: một giá trị nằm đúng trên rào KHÔNG phải ngoại lai (đề dùng "more than / beyond" = vượt qua); và ngoại lai cực chỉ khi vượt rào 3·IQR (tính từ Q1/Q3), không phải "giá trị lớn nhất".</p></div>

<h3>6. Box plot: vẽ và đọc</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tính tóm tắt 5 số và IQR</div><div class="lz-nsub">nhỏ nhất, Q1, trung vị, Q3, lớn nhất; IQR = Q3 − Q1.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Vẽ hộp</div><div class="lz-nsub">hộp từ Q1 tới Q3, một vạch dọc tại trung vị (Q2).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tính hai rào</div><div class="lz-nsub">Q1 − 1.5·IQR và Q3 + 1.5·IQR (có thể thêm hai rào 3·IQR).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Kéo râu tới DỮ LIỆU xa nhất còn trong rào</div><div class="lz-nsub">râu dừng ở một giá trị có thật trong mẫu, không kéo tận rào.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Chấm các điểm ngoài rào</div><div class="lz-nsub">mỗi ngoại lai một chấm riêng (ngoại lai cực dùng ký hiệu khác).</div></div></div>
</div>
<p><strong>Đọc box plot — năm điều:</strong></p>
<ul>
<li><strong>Tâm:</strong> vạch trung vị. Nó ở đâu trên thang giá trị?</li>
<li><strong>Độ phân tán:</strong> chiều dài hộp (IQR) và chiều dài tổng (râu). Hộp dài = dữ liệu loãng.</li>
<li><strong>Lệch hay đối xứng:</strong> vạch trung vị nằm giữa hộp và hai râu bằng nhau thì xấp xỉ đối xứng; trung vị sát Q1 và râu trên dài (kèm chấm phía trên) là <em>lệch phải</em> (như thời gian phản hồi); ngược lại là lệch trái.</li>
<li><strong>Ngoại lai:</strong> các chấm rời. Chúng nằm phía nào?</li>
<li><strong>Tỉ lệ:</strong> bốn đoạn (râu dưới, nửa dưới của hộp, nửa trên của hộp, râu trên) mỗi đoạn chứa khoảng 25% dữ liệu — khi không có ngoại lai.</li>
</ul>
<p><strong>Điều box plot KHÔNG cho thấy:</strong> số quan sát n; hai đỉnh (dữ liệu hai nhóm trộn lẫn — histogram bài 5.4 thấy, box plot thì không); thứ tự thời gian (xem biểu đồ chuỗi thời gian). Hãy dùng box plot cùng histogram, không thay thế.</p>
<p><strong>So sánh hai nhóm — bốn câu hỏi:</strong> (1) trung vị nhóm nào thấp/cao hơn? (2) hộp nhóm nào dài hơn (ổn định hơn)? (3) hai nhóm lệch cùng phía không? (4) nhóm nào có ngoại lai, ở phía nào? Thấy hộp hai nhóm chồng lên nhau là dấu hiệu "chưa chắc khác nhau"; muốn khẳng định cho cả tổng thể cần kiểm định chương 9 — box plot chỉ gợi ý.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "hộp chứa 25% dữ liệu" hay "trên Q1 có 25%"?</strong> Hộp (Q1 → Q3) chứa 50%. Phía <em>trên</em> Q1 có khoảng 75% dữ liệu (cả hộp lẫn râu trên). Chỉ phía trên Q3 mới có khoảng 25%. Ngoài ra Q1, Q3 và cả trung vị KHÔNG nhất thiết là một giá trị có mặt trong dữ liệu (n chẵn, hoặc h lẻ) — câu "số này phải có trong tập dữ liệu" thường là sai.</p></div>

<h3>7. Làm bằng công cụ</h3>
<table>
<thead><tr><th>Việc</th><th>Python (thư viện chuẩn)</th><th>Excel</th></tr></thead>
<tbody>
<tr><td>Q1, Q2, Q3 kiểu Montgomery</td><td><code>statistics.quantiles(d, n=4)</code> (mặc định 'exclusive')</td><td><code>=QUARTILE.EXC(vùng, 1)</code>, 2, 3</td></tr>
<tr><td>Cách "inclusive"</td><td><code>statistics.quantiles(d, n=4, method='inclusive')</code></td><td><code>=QUARTILE.INC(vùng, 1)</code> hoặc <code>=QUARTILE(vùng, 1)</code></td></tr>
<tr><td>Phân vị 90</td><td><code>statistics.quantiles(d, n=10)[8]</code> (phần tử thứ 9)</td><td><code>=PERCENTILE.EXC(vùng, 0.9)</code></td></tr>
<tr><td>IQR</td><td>Q3 − Q1 từ danh sách vừa lấy</td><td>hiệu hai ô</td></tr>
</tbody></table>
<p>Khi chạy với SQL (PostgreSQL), phân vị liên tục là <code>percentile_cont</code> — nội suy giống cách "inclusive":</p>
<pre><code class="language-sql">SELECT percentile_cont(ARRAY[0.25, 0.5, 0.75]) WITHIN GROUP (ORDER BY response_ms) AS quartiles
FROM api_log;</code></pre>
<p>(<code>response_ms</code> và <code>api_log</code> là tên giả định.) Vì khác cách nên số có thể lệch so với đáp án tính tay theo Montgomery — đó không phải lỗi của bạn.</p>
<div class="callout ok"><strong>Cây chọn "đề cho gì thì làm gì":</strong>
<ol>
<li>Đề hỏi Q1/Q3/phân vị? Sắp xếp → h = p(n + 1) → nội suy.</li>
<li>Đề hỏi "ngoại lai" hay "outlier"? Tính Q1, Q3, IQR → rào ± 1.5·IQR → xét từng số. "Extreme" thì rào 3·IQR.</li>
<li>Đề cho tóm tắt 5 số hay hình box plot? Đọc: hộp chứa 50%, mỗi đoạn 25%, IQR = Q3 − Q1.</li>
<li>Đề cho dữ liệu và bốn box plot ứng viên? Tính tóm tắt 5 số (cách Montgomery, rồi nửa-nửa) → so khớp phương án.</li>
<li>Đề hỏi phân vị của phân phối chuẩn? Đó là z ngược (bài 4.7), không đếm dữ liệu.</li>
</ol></div>

<h3>✍ Ví dụ tính tay</h3>
<p><strong>Ví dụ 1 (dễ — vị trí nguyên).</strong> Thời gian phản hồi API (ms, số ví dụ) của 11 request: 142, 118, 131, 125, 160, 137, 129, 151, 122, 146, 134. Tìm Q1, trung vị, Q3, IQR và các rào.</p>
<p><em>Nhận diện:</em> "quartile", "interquartile range" → mục 3 và 5.</p>
<ul>
<li>Sắp xếp: 118, 122, 125, 129, 131, 134, 137, 142, 146, 151, 160 (n = 11).</li>
<li>Q1: h = 0.25 × (11 + 1) = 3 → x<sub>(3)</sub> = <strong>125</strong>.</li>
<li>Trung vị: h = 0.5 × 12 = 6 → x<sub>(6)</sub> = <strong>134</strong>.</li>
<li>Q3: h = 0.75 × 12 = 9 → x<sub>(9)</sub> = <strong>146</strong>.</li>
<li>IQR = 146 − 125 = <strong>21</strong>.</li>
<li>Rào: 1.5 × 21 = 31.5 → rào dưới = 125 − 31.5 = 93.5; rào trên = 146 + 31.5 = 177.5. Mọi giá trị (118 … 160) nằm trong → <strong>không có ngoại lai</strong>; râu kéo tới 118 và 160.</li>
</ul>
<p>Kết luận: một nửa số request nằm trong khoảng 125–146 ms; không request nào bất thường.</p>
<pre><code class="language-python">import math

def phan_vi(du_lieu, p):
    x = sorted(du_lieu)            # Bước 0: LUÔN sắp xếp trước
    n = len(x)
    h = p * (n + 1)                # vị trí (đếm từ 1) theo Montgomery
    if h &lt;= 1:
        return x[0], h
    if h &gt;= n:
        return x[-1], h
    k = math.floor(h)              # phần nguyên
    f = h - k                      # phần lẻ
    return x[k - 1] + f * (x[k] - x[k - 1]), h

# Thời gian phản hồi API (ms) — số ví dụ, chưa sắp xếp
ms = [142, 118, 131, 125, 160, 137, 129, 151, 122, 146, 134]
print("Sắp xếp:", sorted(ms))
print("n =", len(ms))
for ten, p in [("Q1", 0.25), ("Q2 (trung vị)", 0.50), ("Q3", 0.75)]:
    gia_tri, h = phan_vi(ms, p)
    print(f"{ten}: vị trí h = {p} × ({len(ms)} + 1) = {h} → giá trị {gia_tri}")
q1 = phan_vi(ms, 0.25)[0]
q3 = phan_vi(ms, 0.75)[0]
print("IQR = Q3 − Q1 =", q3 - q1)</code></pre>
<div class="out">Sắp xếp: [118, 122, 125, 129, 131, 134, 137, 142, 146, 151, 160]
n = 11
Q1: vị trí h = 0.25 × (11 + 1) = 3.0 → giá trị 125.0
Q2 (trung vị): vị trí h = 0.5 × (11 + 1) = 6.0 → giá trị 134.0
Q3: vị trí h = 0.75 × (11 + 1) = 9.0 → giá trị 146.0
IQR = Q3 − Q1 = 21.0</div>

<p><strong>Ví dụ 2 (vị trí lẻ — ba cách ra ba số).</strong> Số bài đã nộp của 10 sinh viên (số ví dụ, đã sắp xếp): 4, 7, 9, 12, 13, 16, 18, 21, 25, 30. Tìm Q1 và Q3 theo Montgomery, rồi so với "inclusive" và "nửa-nửa".</p>
<p><em>Nhận diện:</em> cùng dạng, nhưng n chẵn nên vị trí lẻ → cần nội suy.</p>
<ul>
<li>Q1: h = 0.25 × 11 = 2.75 → k = 2, phần lẻ 0.75: x<sub>(2)</sub> + 0.75 · (x<sub>(3)</sub> − x<sub>(2)</sub>) = 7 + 0.75 × (9 − 7) = <strong>8.5</strong>.</li>
<li>Trung vị: h = 5.5 → (13 + 16)/2 = <strong>14.5</strong>.</li>
<li>Q3: h = 0.75 × 11 = 8.25 → x<sub>(8)</sub> + 0.25 · (x<sub>(9)</sub> − x<sub>(8)</sub>) = 21 + 0.25 × (25 − 21) = <strong>22</strong>.</li>
<li>IQR (Montgomery) = 22 − 8.5 = <strong>13.5</strong>.</li>
<li>"Inclusive": Q1 vị trí 1 + 0.25 × 9 = 3.25 → 9 + 0.25 × 3 = 9.75; Q3 vị trí 1 + 0.75 × 9 = 7.75 → 18 + 0.75 × 3 = 20.25.</li>
<li>Nửa-nửa: nửa dưới 4, 7, 9, 12, 13 → Q1 = 9; nửa trên 16, 18, 21, 25, 30 → Q3 = 21.</li>
</ul>
<p>Kết luận: cùng một dữ liệu, IQR là 13.5 (Montgomery), 10.5 (inclusive), 12 (nửa-nửa). Trong bài thi chọn theo Montgomery.</p>
<pre><code class="language-python">import math
import statistics

def montgomery(x, p):              # vị trí p(n+1), nội suy
    x = sorted(x); n = len(x); h = p * (n + 1)
    if h &lt;= 1: return x[0]
    if h &gt;= n: return x[-1]
    k = math.floor(h)
    return x[k - 1] + (h - k) * (x[k] - x[k - 1])

def inclusive(x, p):               # vị trí 1 + p(n−1) — kiểu Excel QUARTILE.INC
    x = sorted(x); n = len(x); h = 1 + p * (n - 1)
    k = math.floor(h)
    if k &gt;= n: return x[-1]
    return x[k - 1] + (h - k) * (x[k] - x[k - 1])

def nua_nua(x):                    # trung vị của nửa dưới / nửa trên (bỏ trung vị nếu n lẻ)
    x = sorted(x); n = len(x)
    duoi = x[: n // 2]; tren = x[(n + 1) // 2 :]
    return statistics.median(duoi), statistics.median(tren)

d = [4, 7, 9, 12, 13, 16, 18, 21, 25, 30]      # n = 10, đã sắp xếp
print("n =", len(d))
print("Montgomery (n+1)p :", montgomery(d, 0.25), montgomery(d, 0.75))
print("Inclusive (Excel INC):", inclusive(d, 0.25), inclusive(d, 0.75))
print("Nửa-nửa           :", nua_nua(d))
print("Python exclusive  :", statistics.quantiles(d, n=4, method='exclusive'))
print("Python inclusive  :", statistics.quantiles(d, n=4, method='inclusive'))</code></pre>
<div class="out">n = 10
Montgomery (n+1)p : 8.5 22.0
Inclusive (Excel INC): 9.75 20.25
Nửa-nửa           : (9, 21)
Python exclusive  : [8.5, 14.5, 22.0]
Python inclusive  : [9.75, 14.5, 20.25]</div>

<p><strong>Ví dụ 3 (ngang đề FE — tìm ngoại lai).</strong> Thời gian (phút) mà 15 lần sửa bug mất, số ví dụ, chưa sắp xếp: 17, 41, 12, 8, 22, 15, 70, 13, 19, 24, 11, 16, 18, 14, 20. Giá trị nào là ngoại lai? Có ngoại lai cực không? Râu kéo tới đâu? Ngoại lai ảnh hưởng thế nào lên trung bình?</p>
<p><em>Nhận diện:</em> từ khoá "outlier", "extreme" → rào 1.5·IQR và 3·IQR.</p>
<ul>
<li>Sắp xếp: 8, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 22, 24, 41, 70 (n = 15).</li>
<li>Q1: h = 0.25 × 16 = 4 → x<sub>(4)</sub> = <strong>13</strong>. Trung vị: h = 8 → <strong>17</strong>. Q3: h = 12 → x<sub>(12)</sub> = <strong>22</strong>.</li>
<li>IQR = 22 − 13 = <strong>9</strong>; 1.5 × 9 = 13.5; 3 × 9 = 27.</li>
<li>Rào 1.5·IQR: 13 − 13.5 = −0.5 và 22 + 13.5 = 35.5. Rào 3·IQR: 13 − 27 = −14 và 22 + 27 = 49.</li>
<li>41 &gt; 35.5 nhưng 41 ≤ 49 → <strong>ngoại lai (thường)</strong>. 70 &gt; 49 → <strong>ngoại lai cực</strong>. Không có giá trị nào &lt; −0.5.</li>
<li>Râu: giá trị lớn nhất còn trong rào là 24; nhỏ nhất là 8 → râu từ <strong>8 tới 24</strong> (không phải tới 35.5!).</li>
<li>Tổng 15 số = 320 → x̄ = 320/15 ≈ <strong>21.3333</strong> (cao hơn trung vị 17). Bỏ hai điểm lạ: 209/13 ≈ <strong>16.0769</strong>.</li>
</ul>
<p>Kết luận: hai điểm lạ kéo trung bình lên ≈ 5 phút, còn trung vị (17) và IQR không bị chúng làm lệch nhiều. Kiểm tra xem 41 và 70 có phải ca sửa đặc biệt (lỗi môi trường, quên ghi giờ) trước khi quyết định giữ hay loại.</p>
<pre><code class="language-python">import math
import statistics

def phan_vi(x, p):
    x = sorted(x); n = len(x); h = p * (n + 1)
    if h &lt;= 1: return x[0]
    if h &gt;= n: return x[-1]
    k = math.floor(h)
    return x[k - 1] + (h - k) * (x[k] - x[k - 1])

# Thời gian sửa bug (phút) — số ví dụ, chưa sắp xếp
d = [17, 41, 12, 8, 22, 15, 70, 13, 19, 24, 11, 16, 18, 14, 20]
x = sorted(d)
n = len(x)
q1, q2, q3 = phan_vi(x, 0.25), phan_vi(x, 0.50), phan_vi(x, 0.75)
iqr = q3 - q1
rao_duoi, rao_tren = q1 - 1.5 * iqr, q3 + 1.5 * iqr
cuc_duoi, cuc_tren = q1 - 3 * iqr, q3 + 3 * iqr
print("Sắp xếp:", x)
print(f"n = {n}, Q1 = {q1}, Q2 = {q2}, Q3 = {q3}, IQR = {iqr}")
print(f"Rào 1.5·IQR: [{rao_duoi}; {rao_tren}]")
print(f"Rào 3·IQR  : [{cuc_duoi}; {cuc_tren}]")
for v in x:
    if v &lt; cuc_duoi or v &gt; cuc_tren:
        print(v, "→ ngoại lai CỰC")
    elif v &lt; rao_duoi or v &gt; rao_tren:
        print(v, "→ ngoại lai")
trong = [v for v in x if rao_duoi &lt;= v &lt;= rao_tren]
print("Râu dưới đến:", min(trong), "| râu trên đến:", max(trong))
print("Trung bình cả mẫu:", round(statistics.mean(x), 4), "| trung vị:", q2)
print("Trung bình bỏ 2 điểm lạ:", round(statistics.mean(trong), 4))</code></pre>
<div class="out">Sắp xếp: [8, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 22, 24, 41, 70]
n = 15, Q1 = 13.0, Q2 = 17.0, Q3 = 22.0, IQR = 9.0
Rào 1.5·IQR: [-0.5; 35.5]
Rào 3·IQR  : [-14.0; 49.0]
41 → ngoại lai
70 → ngoại lai CỰC
Râu dưới đến: 8 | râu trên đến: 24
Trung bình cả mẫu: 21.3333 | trung vị: 17.0
Trung bình bỏ 2 điểm lạ: 16.0769</div>

<p><strong>Ví dụ 4 (so sánh hai nhóm bằng box plot).</strong> Hai máy chủ A và B (thời gian ms, số ví dụ). A là 11 số của Ví dụ 1; B gồm 12 số: 95, 102, 108, 110, 113, 115, 118, 121, 126, 133, 140, 260. Nhóm nào nhanh hơn, ổn định hơn, có giá trị lạ không?</p>
<ul>
<li>A: Q1 = 125, trung vị = 134, Q3 = 146, IQR = 21, râu 118–160, không ngoại lai (Ví dụ 1).</li>
<li>B (n = 12): Q1: h = 0.25 × 13 = 3.25 → 108 + 0.25 × (110 − 108) = <strong>108.5</strong>. Trung vị: h = 6.5 → (115 + 118)/2 = <strong>116.5</strong>. Q3: h = 9.75 → 126 + 0.75 × (133 − 126) = <strong>131.25</strong>. IQR = 131.25 − 108.5 = <strong>22.75</strong>.</li>
<li>Rào trên của B: 131.25 + 1.5 × 22.75 = 165.375; rào 3·IQR trên: 131.25 + 3 × 22.75 = 199.5. Vì 260 &gt; 199.5 → <strong>ngoại lai cực</strong>; râu trên của B dừng ở 140.</li>
<li>So sánh: trung vị B (116.5) thấp hơn A (134) khoảng 17.5 ms — thậm chí thấp hơn Q1 của A (125). Độ rộng hộp xấp xỉ nhau (22.75 và 21). Nhưng B có một lần treo 260 ms.</li>
</ul>
<p>Kết luận: B nhanh hơn "thường ngày" nhưng có đuôi xấu; chọn máy nào tuỳ có chịu được các lần treo hay không. Muốn nói "B nhanh hơn A cho cả tổng thể" cần kiểm định hai mẫu (chương 9) — box plot chỉ gợi ý.</p>
<pre><code class="language-python">import math

def phan_vi(x, p):
    x = sorted(x); n = len(x); h = p * (n + 1)
    if h &lt;= 1: return x[0]
    if h &gt;= n: return x[-1]
    k = math.floor(h)
    return x[k - 1] + (h - k) * (x[k] - x[k - 1])

def tom_tat(d):
    x = sorted(d)
    q1, q2, q3 = phan_vi(x, 0.25), phan_vi(x, 0.5), phan_vi(x, 0.75)
    iqr = q3 - q1
    lo, hi = q1 - 1.5 * iqr, q3 + 1.5 * iqr
    trong = [v for v in x if lo &lt;= v &lt;= hi]
    ngoai = [v for v in x if v &lt; lo or v &gt; hi]
    return dict(q1=q1, q2=q2, q3=q3, iqr=iqr, ru_duoi=min(trong), ru_tren=max(trong), ngoai=ngoai)

def ve(s, a, b, rong=60):
    cot = lambda v: round((v - a) / (b - a) * rong)
    dong = [" "] * (rong + 1)
    for c in range(cot(s["ru_duoi"]), cot(s["ru_tren"]) + 1): dong[c] = "-"
    for c in range(cot(s["q1"]), cot(s["q3"]) + 1): dong[c] = "="
    dong[cot(s["q1"])] = "["; dong[cot(s["q3"])] = "]"; dong[cot(s["q2"])] = "|"
    for v in s["ngoai"]: dong[cot(v)] = "o"
    return "".join(dong)

A = [142, 118, 131, 125, 160, 137, 129, 151, 122, 146, 134]
B = [95, 102, 108, 110, 113, 115, 118, 121, 126, 133, 140, 260]
sa, sb = tom_tat(A), tom_tat(B)
for ten, s in [("Máy chủ A", sa), ("Máy chủ B", sb)]:
    print(ten, "→ Q1 =", s["q1"], "| trung vị =", s["q2"], "| Q3 =", s["q3"],
          "| IQR =", s["iqr"], "| râu:", s["ru_duoi"], "đến", s["ru_tren"], "| ngoại lai:", s["ngoai"])
print("Thang: 80 ms ... 270 ms")
print("A", ve(sa, 80, 270))
print("B", ve(sb, 80, 270))</code></pre>
<div class="out">Máy chủ A → Q1 = 125.0 | trung vị = 134.0 | Q3 = 146.0 | IQR = 21.0 | râu: 118 đến 160 | ngoại lai: []
Máy chủ B → Q1 = 108.5 | trung vị = 116.5 | Q3 = 131.25 | IQR = 22.75 | râu: 95 đến 140 | ngoại lai: [260]
Thang: 80 ms ... 270 ms
A             --[==|===]----                                   
B      ----[==|===]---                                     o   </div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Lưu mỗi chương trình thành tệp (ví dụ <code>04-bang-so-sanh.py</code>), chạy <code>python3 04-bang-so-sanh.py</code> (Mac) hoặc <code>py 04-bang-so-sanh.py</code> (Windows). Chỉ dùng thư viện chuẩn.</p>
<p><strong>Chương trình 04 — ba cách tính khác nhau ở đâu, và hàm mình viết có khớp <code>statistics.quantiles</code> không?</strong> Dòng cuối kiểm 3000 bộ dữ liệu ngẫu nhiên (hạt giống cố định nên lần nào cũng ra cùng kết quả).</p>
<pre><code class="language-python">import math
import random
import statistics

def montgomery(x, p):
    x = sorted(x); n = len(x); h = p * (n + 1)
    if h &lt;= 1: return x[0]
    if h &gt;= n: return x[-1]
    k = math.floor(h)
    return x[k - 1] + (h - k) * (x[k] - x[k - 1])

def inclusive(x, p):
    x = sorted(x); n = len(x); h = 1 + p * (n - 1)
    k = math.floor(h)
    if k &gt;= n: return x[-1]
    return x[k - 1] + (h - k) * (x[k] - x[k - 1])

def q1_nua_nua(x):
    x = sorted(x); n = len(x)
    return statistics.median(x[: n // 2])

# Dữ liệu 1, 2, ..., n — giá trị Q1 chính là "vị trí" nên dễ so sánh
print(" n | Montgomery | Inclusive | Nửa-nửa | giống nhau?")
for n in range(4, 14):
    x = list(range(1, n + 1))
    a, b, c = montgomery(x, 0.25), inclusive(x, 0.25), q1_nua_nua(x)
    print(f"{n:2d} | {a:10.2f} | {b:9.2f} | {c:7.2f} | {'Montgomery = nửa-nửa' if a == c else ''}")

# Kiểm 3000 bộ dữ liệu ngẫu nhiên
random.seed(291)
ok_exc = ok_inc = ok_le = bad_le = 0
for _ in range(3000):
    n = random.randint(4, 30)
    x = [random.randint(0, 100) for _ in range(n)]
    ex = statistics.quantiles(x, n=4, method='exclusive')
    inc = statistics.quantiles(x, n=4, method='inclusive')
    m = [montgomery(x, 0.25), montgomery(x, 0.5), montgomery(x, 0.75)]
    i = [inclusive(x, 0.25), inclusive(x, 0.5), inclusive(x, 0.75)]
    ok_exc += all(abs(u - v) &lt; 1e-9 for u, v in zip(m, ex))
    ok_inc += all(abs(u - v) &lt; 1e-9 for u, v in zip(i, inc))
    if n % 2 == 1:
        xs = sorted(x)
        h1 = statistics.median(xs[: n // 2]); h3 = statistics.median(xs[(n + 1) // 2 :])
        ok_le += (abs(h1 - m[0]) &lt; 1e-9 and abs(h3 - m[2]) &lt; 1e-9)
        bad_le += 1
print("Montgomery khớp quantiles(exclusive):", ok_exc, "/ 3000")
print("Inclusive khớp quantiles(inclusive):", ok_inc, "/ 3000")
print("n lẻ: Montgomery = nửa-nửa (bỏ trung vị):", ok_le, "/", bad_le)</code></pre>
<div class="out"> n | Montgomery | Inclusive | Nửa-nửa | giống nhau?
 4 |       1.25 |      1.75 |    1.50 | 
 5 |       1.50 |      2.00 |    1.50 | Montgomery = nửa-nửa
 6 |       1.75 |      2.25 |    2.00 | 
 7 |       2.00 |      2.50 |    2.00 | Montgomery = nửa-nửa
 8 |       2.25 |      2.75 |    2.50 | 
 9 |       2.50 |      3.00 |    2.50 | Montgomery = nửa-nửa
10 |       2.75 |      3.25 |    3.00 | 
11 |       3.00 |      3.50 |    3.00 | Montgomery = nửa-nửa
12 |       3.25 |      3.75 |    3.50 | 
13 |       3.50 |      4.00 |    3.50 | Montgomery = nửa-nửa
Montgomery khớp quantiles(exclusive): 3000 / 3000
Inclusive khớp quantiles(inclusive): 3000 / 3000
n lẻ: Montgomery = nửa-nửa (bỏ trung vị): 1395 / 1395</div>
<p>Đọc kết quả: ở n = 5, 7, 9, 11, 13 (lẻ) cột Montgomery và nửa-nửa trùng nhau; n chẵn thì ba cột khác. Hàm <code>montgomery</code> của mình khớp 3000/3000 với <code>quantiles(…, 'exclusive')</code>, hàm <code>inclusive</code> khớp 3000/3000 với <code>'inclusive'</code>. Vậy bạn có thể dùng Python để kiểm tra mọi đáp số tính tay.</p>
<p><strong>Chương trình 06 — "ngoại lai" nhiều hơn bạn nghĩ trong dữ liệu sạch, và nó chỉ bẻ cong trung bình/s chứ không bẻ trung vị/IQR.</strong></p>
<pre><code class="language-python">import random
import statistics
from statistics import NormalDist

random.seed(291)
nd = NormalDist()

# (1) Dữ liệu chuẩn thuần: bao nhiêu điểm bị rào 1.5·IQR gắn nhãn "ngoại lai"?
q1_lt = nd.inv_cdf(0.25); q3_lt = nd.inv_cdf(0.75)
iqr_lt = q3_lt - q1_lt
rao = q3_lt + 1.5 * iqr_lt
print("Chuẩn N(0,1): Q1 =", round(q1_lt, 4), "| Q3 =", round(q3_lt, 4), "| IQR =", round(iqr_lt, 4))
print("Rào trên lý thuyết =", round(rao, 4), "độ lệch chuẩn")
print("P(một điểm vượt rào) =", round(2 * (1 - nd.cdf(rao)), 4))

def q(x, p):
    x = sorted(x); n = len(x); h = p * (n + 1)
    k = int(h)
    if k &lt; 1: return x[0]
    if k &gt;= n: return x[-1]
    return x[k - 1] + (h - k) * (x[k] - x[k - 1])

tong = dem = 0
co_it_nhat_1 = 0
for _ in range(2000):
    x = [random.gauss(0, 1) for _ in range(100)]
    a, b = q(x, 0.25), q(x, 0.75)
    c = sum(1 for v in x if v &lt; a - 1.5 * (b - a) or v &gt; b + 1.5 * (b - a))
    tong += c; dem += 100
    co_it_nhat_1 += (c &gt;= 1)
print("Mô phỏng 2000 mẫu × 100 điểm: tỉ lệ điểm bị gắn nhãn =", round(tong / dem, 4))
print("Trung bình số điểm bị gắn nhãn mỗi mẫu 100 điểm =", round(tong / 2000, 2))
print("Tỉ lệ mẫu có ít nhất 1 điểm bị gắn nhãn =", round(co_it_nhat_1 / 2000, 4))

# (2) Một điểm lạ làm gì với từng thước đo?
goc = [118, 122, 125, 129, 131, 134, 137, 142, 146, 151, 160]
lan = goc + [900]
for ten, d in [("không có điểm lạ", goc), ("thêm 900", lan)]:
    print(f"{ten}: trung bình = {statistics.mean(d):.2f}, độ lệch chuẩn s = {statistics.stdev(d):.2f},"
          f" trung vị = {statistics.median(d)}, IQR = {q(d, 0.75) - q(d, 0.25)}")</code></pre>
<div class="out">Chuẩn N(0,1): Q1 = -0.6745 | Q3 = 0.6745 | IQR = 1.349
Rào trên lý thuyết = 2.698 độ lệch chuẩn
P(một điểm vượt rào) = 0.007
Mô phỏng 2000 mẫu × 100 điểm: tỉ lệ điểm bị gắn nhãn = 0.0084
Trung bình số điểm bị gắn nhãn mỗi mẫu 100 điểm = 0.84
Tỉ lệ mẫu có ít nhất 1 điểm bị gắn nhãn = 0.4735
không có điểm lạ: trung bình = 135.91, độ lệch chuẩn s = 12.87, trung vị = 134, IQR = 21.0
thêm 900: trung bình = 199.58, độ lệch chuẩn s = 220.92, trung vị = 135.5, IQR = 23.75</div>
<p>Hai điều rút ra: (1) Trong dữ liệu chuẩn hoàn toàn bình thường vẫn có khoảng 0.7% điểm bị rào 1.5·IQR gắn nhãn — nên "bị gắn nhãn" chưa phải "có lỗi". (2) Thêm một điểm 900 làm x̄ nhảy 135.91 → 199.58 và s nhảy 12.87 → 220.92, còn trung vị chỉ nhích 134 → 135.5 và IQR 21 → 23.75. Đó là "chịu được ngoại lai" (resistant) mà bài 5.3 đã báo trước.</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p><strong>(a) Các dạng câu của phần này trong PT/FE</strong> (rút từ đề thật, nói định tính): (1) đọc thân-lá hoặc danh sách rồi tính <em>Q1, Q3 hoặc phân vị</em>; (2) "<em>tứ phân vị thứ hai / phân vị 50 / trung vị</em>" — chọn các phát biểu đúng; (3) cho tóm tắt 5 số hoặc hình box plot rồi hỏi bao nhiêu phát biểu đúng (about 25% above…, "must be in the data set"); (4) cho dữ liệu và bốn box plot ứng viên, chọn hình đúng; (5) "giá trị nào là outlier" bằng rào 1.5·IQR, đôi khi "extreme outlier"; (6) phân vị của phân phối chuẩn (qua z, bài 4.7).</p>
<p><strong>Từ khoá tiếng Anh báo hiệu dạng bài:</strong></p>
<table>
<thead><tr><th>Từ khoá trong đề</th><th>Nghĩa / việc cần làm</th></tr></thead>
<tbody>
<tr><td>first / second / third quartile</td><td>Q1 / Q2 = trung vị / Q3</td></tr>
<tr><td>percentile, "scored at the 90th percentile"</td><td>phân vị 90: p = 0.9, h = 0.9(n + 1)</td></tr>
<tr><td>interquartile range, IQR</td><td>Q3 − Q1</td></tr>
<tr><td>outlier, "more than 1.5 IQR from the box"</td><td>ngoài rào Q1 − 1.5·IQR, Q3 + 1.5·IQR</td></tr>
<tr><td>extreme outlier</td><td>ngoài rào 3·IQR</td></tr>
<tr><td>whisker, five-number summary, box plot / boxplot</td><td>râu; tóm tắt 5 số; hộp-râu</td></tr>
<tr><td>"about 25% of the data lies above / below"</td><td>so với Q3 (trên) hoặc Q1 (dưới) — chú ý trên Q1 là 75%</td></tr>
<tr><td>"must be in the data set"</td><td>thường SAI: Q1, Q3, trung vị có thể là giá trị nội suy</td></tr>
</tbody></table>
<p><strong>(b) Năm câu luyện tập</strong> (số mình tự đặt, đáp số kiểm bằng <code>07-de.py</code> ngay dưới):</p>
<p><strong>Câu 1.</strong> Số lỗi (bug) tìm được trong 12 sprint (số ví dụ): 5, 9, 3, 12, 7, 8, 4, 10, 6, 15, 11, 2. Theo cách của Montgomery, tứ phân vị thứ ba Q3 bằng bao nhiêu?<br>A. 10.5 &nbsp; B. 10.75 &nbsp; C. 10.25 &nbsp; D. 11<br>
<strong>Đáp án: B.</strong> Sắp xếp được 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15 (n = 12); h = 0.75 × 13 = 9.75 → x<sub>(9)</sub> + 0.75 × (x<sub>(10)</sub> − x<sub>(9)</sub>) = 10 + 0.75 × 1 = 10.75. <em>Nhiễu hấp dẫn:</em> A là cách nửa-nửa (trung vị nửa trên = 10.5), C là "inclusive" (10.25), D là làm tròn vị trí 9.75 lên 10 — mỗi cách đúng ở sách khác nhưng không phải Montgomery.</p>
<p><strong>Câu 2.</strong> 11 giá trị (số ví dụ): 28, 12, 20, 52, 16, 23, 18, 26, 15, 24, 21. Theo quy tắc 1.5·IQR, mô tả nào đúng?<br>A. Không có ngoại lai &nbsp; B. 28 và 52 là ngoại lai &nbsp; C. 52 là ngoại lai cực &nbsp; D. Chỉ 52 là ngoại lai (không cực)<br>
<strong>Đáp án: D.</strong> Sắp xếp: 12, 15, 16, 18, 20, 21, 23, 24, 26, 28, 52. Q1 = x<sub>(3)</sub> = 16, Q3 = x<sub>(9)</sub> = 26, IQR = 10. Rào trên = 26 + 15 = 41 → 52 &gt; 41 là ngoại lai; rào 3·IQR = 26 + 30 = 56 → 52 &lt; 56 nên KHÔNG cực. <em>Nhiễu:</em> B do tính Q3 + 1.5 = 27.5 thay vì Q3 + 1.5·IQR (khi đó 28 "vượt"); C do nhầm "ngoại lai lớn nhất" với "ngoại lai cực"; A do dùng nhầm rào 3·IQR cho cả hai việc.</p>
<p><strong>Câu 3.</strong> Một box plot có nhỏ nhất 8, Q1 = 14, trung vị = 19, Q3 = 27, lớn nhất 40 (không ngoại lai). (i) Khoảng 75% dữ liệu lớn hơn 14. (ii) Số 19 phải có trong tập dữ liệu. (iii) IQR = 13. Bao nhiêu phát biểu đúng?<br>A. 3 &nbsp; B. 2 &nbsp; C. 1 &nbsp; D. 0<br>
<strong>Đáp án: B.</strong> (i) đúng: trên Q1 có khoảng 75%. (ii) sai: trung vị có thể là trung bình hai số giữa nên không buộc phải có trong tập. (iii) đúng: 27 − 14 = 13. <em>Nhiễu:</em> A do tin trung vị luôn là một quan sát; C do nghĩ "trên Q1 chỉ có 25%" (nhầm Q1 với Q3); D là nhiễu thuần, không ứng với sai lầm nào ở trên (vì (iii) IQR = 13 luôn đúng nên không thể ra 0; nếu mắc cả hai sai lầm thì (iii) vẫn đúng, ra 2 phát biểu tức là B).</p>
<p><strong>Câu 4.</strong> 20 lần đo độ trễ (ms, số ví dụ, đã sắp xếp): 85, 90, 92, 95, 98, 100, 102, 105, 108, 110, 112, 115, 118, 120, 125, 130, 140, 150, 170, 240. Phân vị 90 theo Montgomery là?<br>A. 168 &nbsp; B. 152 &nbsp; C. 150 &nbsp; D. 170<br>
<strong>Đáp án: A.</strong> h = 0.9 × 21 = 18.9 → x<sub>(18)</sub> + 0.9 × (x<sub>(19)</sub> − x<sub>(18)</sub>) = 150 + 0.9 × 20 = 168. <em>Nhiễu:</em> C là n·p = 18 rồi lấy x<sub>(18)</sub>; D là làm tròn 18.9 lên 19; B là cách "inclusive" (150 + 0.1 × 20 = 152).</p>
<p><strong>Câu 5.</strong> Một tập có Q1 = 40, Q3 = 52. Trong dữ liệu xuất hiện các giá trị 3, 20 và 90. Mô tả nào đúng?<br>A. 3 ngoại lai, cả ba đều cực &nbsp; B. 2 ngoại lai, cả hai đều cực &nbsp; C. 3 ngoại lai, trong đó 2 cực &nbsp; D. 3 ngoại lai, trong đó 1 cực<br>
<strong>Đáp án: C.</strong> IQR = 12. Rào 1.5·IQR: [22, 70]; rào 3·IQR: [4, 88]. 3 &lt; 4 → cực; 20 &lt; 22 nhưng ≥ 4 → ngoại lai thường; 90 &gt; 88 → cực. <em>Nhiễu:</em> A do thấy "cả ba ngoài rào" mà quên phân biệt thường/cực; B do chỉ dùng rào 3·IQR (bỏ sót 20); D do chỉ để ý một phía.</p>
<p>Kiểm tất cả bằng chương trình 07 (lưu thành <code>07-de.py</code> rồi chạy):</p>
<pre><code class="language-python">import math
import statistics

def montgomery(x, p):
    x = sorted(x); n = len(x); h = p * (n + 1)
    if h &lt;= 1: return x[0]
    if h &gt;= n: return x[-1]
    k = math.floor(h)
    return x[k - 1] + (h - k) * (x[k] - x[k - 1])

def inclusive(x, p):
    x = sorted(x); n = len(x); h = 1 + p * (n - 1)
    k = math.floor(h)
    if k &gt;= n: return x[-1]
    return x[k - 1] + (h - k) * (x[k] - x[k - 1])

print("=== Câu 1: Q3 của 12 sprint ===")
bug = [5, 9, 3, 12, 7, 8, 4, 10, 6, 15, 11, 2]
x = sorted(bug)
print("Sắp xếp:", x, "n =", len(x))
print("Q3 Montgomery:", montgomery(x, 0.75), "(vị trí", 0.75 * 13, ")")
print("Q3 nửa-nửa (nhiễu):", statistics.median(x[6:]))
print("Q3 inclusive (nhiễu):", inclusive(x, 0.75))
print("Làm tròn vị trí 9.75 lên 10 (nhiễu):", x[9])

print("=== Câu 2: ngoại lai ===")
d = [28, 12, 20, 52, 16, 23, 18, 26, 15, 24, 21]
x = sorted(d)
q1, q3 = montgomery(x, 0.25), montgomery(x, 0.75)
iqr = q3 - q1
print("Sắp xếp:", x)
print("Q1 =", q1, "Q3 =", q3, "IQR =", iqr)
print("Rào 1.5·IQR: [", q1 - 1.5 * iqr, ",", q3 + 1.5 * iqr, "]")
print("Rào 3·IQR  : [", q1 - 3 * iqr, ",", q3 + 3 * iqr, "]")
print("Ngoại lai:", [v for v in x if v &lt; q1 - 1.5 * iqr or v &gt; q3 + 1.5 * iqr])
print("Ngoại lai cực:", [v for v in x if v &lt; q1 - 3 * iqr or v &gt; q3 + 3 * iqr])
print("Nhiễu: Q3 + 1.5 =", q3 + 1.5, "→ các giá trị lớn hơn:", [v for v in x if v &gt; q3 + 1.5])

print("=== Câu 3: đọc box plot ===")
mn, a, med, b, mx = 8, 14, 19, 27, 40
print("IQR =", b - a, "| Range =", mx - mn)
print("Khoảng Q1 → Q3 chứa khoảng 50% dữ liệu; phía trên Q1 có khoảng 75%")

print("=== Câu 4: phân vị 90 của 20 lần đo ===")
lat = [85, 90, 92, 95, 98, 100, 102, 105, 108, 110, 112, 115, 118, 120, 125, 130, 140, 150, 170, 240]
print("n =", len(lat), "| h = 0.9 × 21 =", round(0.9 * 21, 4))
print("P90 Montgomery:", round(montgomery(lat, 0.9), 4), "= 150 + 0.9 × (170 − 150)")
print("Nhiễu: n·p = 18 → x18 =", lat[17])
print("Nhiễu: inclusive =", round(inclusive(lat, 0.9), 4))
print("Nhiễu: làm tròn vị trí 18.9 → x19 =", lat[18])

print("=== Câu 5: ngoại lai cực ===")
q1, q3 = 40, 52
iqr = q3 - q1
print("IQR =", iqr)
print("Rào 1.5·IQR: [", q1 - 1.5 * iqr, ",", q3 + 1.5 * iqr, "]")
print("Rào 3·IQR  : [", q1 - 3 * iqr, ",", q3 + 3 * iqr, "]")
for v in (3, 20, 90):
    loai = "cực" if v &lt; q1 - 3 * iqr or v &gt; q3 + 3 * iqr else ("ngoại lai" if v &lt; q1 - 1.5 * iqr or v &gt; q3 + 1.5 * iqr else "bình thường")
    print(v, "→", loai)</code></pre>
<div class="out">=== Câu 1: Q3 của 12 sprint ===
Sắp xếp: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15] n = 12
Q3 Montgomery: 10.75 (vị trí 9.75 )
Q3 nửa-nửa (nhiễu): 10.5
Q3 inclusive (nhiễu): 10.25
Làm tròn vị trí 9.75 lên 10 (nhiễu): 11
=== Câu 2: ngoại lai ===
Sắp xếp: [12, 15, 16, 18, 20, 21, 23, 24, 26, 28, 52]
Q1 = 16.0 Q3 = 26.0 IQR = 10.0
Rào 1.5·IQR: [ 1.0 , 41.0 ]
Rào 3·IQR  : [ -14.0 , 56.0 ]
Ngoại lai: [52]
Ngoại lai cực: []
Nhiễu: Q3 + 1.5 = 27.5 → các giá trị lớn hơn: [28, 52]
=== Câu 3: đọc box plot ===
IQR = 13 | Range = 32
Khoảng Q1 → Q3 chứa khoảng 50% dữ liệu; phía trên Q1 có khoảng 75%
=== Câu 4: phân vị 90 của 20 lần đo ===
n = 20 | h = 0.9 × 21 = 18.9
P90 Montgomery: 168.0 = 150 + 0.9 × (170 − 150)
Nhiễu: n·p = 18 → x18 = 150
Nhiễu: inclusive = 152.0
Nhiễu: làm tròn vị trí 18.9 → x19 = 170
=== Câu 5: ngoại lai cực ===
IQR = 12
Rào 1.5·IQR: [ 22.0 , 70.0 ]
Rào 3·IQR  : [ 4 , 88 ]
3 → cực
20 → ngoại lai
90 → cực</div>
<p><strong>(c) Mẹo làm nhanh và tự kiểm:</strong> (1) viết dòng "đã sắp xếp: …" trước mọi thứ; (2) viết h trước khi tính; (3) kiểm Q1 ≤ trung vị ≤ Q3, và Q1, Q3 luôn nằm giữa nhỏ nhất và lớn nhất; (4) kết quả nội suy phải nằm GIỮA hai số kề (Câu 4: 168 nằm giữa 150 và 170 ✓.); (5) IQR ≥ 0; (6) với "ngoại lai", viết hai rào ra giấy rồi duyệt từng số, đừng nhẩm; (7) nếu đáp số lệch một chút so với mọi phương án: thử cách nửa-nửa.</p>
<p><strong>(d) Bẫy hay sai:</strong> không sắp xếp; đếm vị trí từ 0; dùng n·p; làm tròn vị trí thay vì nội suy; Q ± 1.5 thay vì Q ± 1.5·IQR; râu kéo tới rào; "trên Q1 có 25%"; nghĩ trung vị/Q phải là giá trị có trong dữ liệu; nhầm ngoại lai (1.5) với ngoại lai cực (3); trộn hai cách tính trong cùng một bài.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Đo độ trễ API:</strong> báo cáo p50 (trung vị), p95, p99 chứ không chỉ trung bình. Ví dụ API đăng nhập của cuongthai.com có p50 khoảng 120 ms nhưng p99 vài trăm ms (số giả định) nghĩa là đa số người dùng thấy nhanh còn một nhóm nhỏ thấy chậm — đúng nhóm hay bỏ đi. Nhiều công cụ giám sát (ví dụ Prometheus có hàm <code>histogram_quantile</code>) tính phân vị xấp xỉ từ histogram thay vì sắp xếp từng request.</li>
<li><strong>Phân tích log lỗi:</strong> box plot thời gian xử lý theo từng endpoint (Python, Excel) để thấy endpoint nào có "đuôi dài" trước khi tối ưu. Trong SQL dùng <code>percentile_cont</code> như mục 7.</li>
<li><strong>A/B test giao diện:</strong> đặt hai box plot cạnh nhau để nhìn trước (như Ví dụ 4), rồi mới chạy kiểm định ở chương 9 và chương 8 để kết luận.</li>
<li><strong>Kiểm soát chất lượng/cảm biến:</strong> rào 1.5·IQR trên cửa sổ trượt gắn nhãn đọc sai của cảm biến — nhưng nhớ ví dụ kẻ xấu "low and slow" ở mục 5.</li>
</ul>
<div class="note-ct">Với số liệu thật của cuongthai.com, mọi con số dùng trong bài là giả định. Khi làm thật bạn lấy từ log nginx hoặc bảng metrics trong PostgreSQL, rồi tính p50/p95/p99 theo từng ngày.</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Vì sao theo dõi p95/p99 mà không chỉ trung bình?"</strong> — Trung bình bị vài request cực chậm kéo lệch mà vẫn che mất nhóm người dùng chậm; phân vị trả lời thẳng câu "bao nhiêu % request chậm hơn mốc này".</li>
<li><strong>"Làm sao phát hiện ngoại lai trong một cột số?"</strong> — Tính Q1, Q3, IQR; gắn nhãn giá trị ngoài [Q1 − 1.5·IQR, Q3 + 1.5·IQR]; xem lại nguồn trước khi xoá. Nhấn mạnh quy tắc dùng thống kê chịu được ngoại lai nên rào không bị chính ngoại lai kéo.</li>
<li><strong>"Excel và pandas ra Q1 khác nhau, vì sao?"</strong> — Khác định nghĩa vị trí (n + 1)p hay 1 + p(n − 1); chọn một cách và ghi rõ trong báo cáo.</li>
</ul>

<h3>★ Nâng cao / ngoài giáo trình (không thi)</h3>
<ul>
<li>Tài liệu của R liệt kê 9 kiểu định nghĩa phân vị mẫu (type 1–9); ba cách trong bài chỉ là vài kiểu trong số đó. Một cách nữa hay gặp là "bản lề Tukey" (hinges): như nửa-nửa nhưng với n lẻ GIỮ trung vị trong cả hai nửa.</li>
<li>Khi dữ liệu lệch phải mạnh (thời gian phản hồi), rào 1.5·IQR gắn nhãn nhiều điểm phía trên; thử lấy logarit dữ liệu trước rồi vẽ, hoặc dùng p95/p99.</li>
<li>Muốn đo "độ lạ" bền hơn: MAD (median absolute deviation) và điểm z hiệu chỉnh — học tiếp ở khoá <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-2-1-thong-ke-mo-ta">Statistics &amp; Data Science bài 2.1</a> (thống kê chịu được ngoại lệ) và <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-2-2-phan-phoi-ngoai-le">bài 2.2</a> (ngoại lệ: lỗi hay là những dòng quan trọng nhất?).</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Số commit của 9 bạn trong một nhóm đồ án (số ví dụ): 12, 4, 38, 7, 15, 2, 10, 5, 8. Trên giấy: sắp xếp, tìm h cho Q1, trung vị, Q3 (theo Montgomery).</li>
<li>Tính IQR và hai cặp rào (1.5·IQR và 3·IQR). Giá trị nào là ngoại lai? Có cực không? Râu kéo tới đâu?</li>
<li>Viết hàm <code>phan_vi(x, p)</code> như chương trình 01, in kết quả; thêm so sánh với <code>statistics.quantiles(x, n=4)</code>.</li>
<li>Thêm bốn dòng in kiểm "n nhỏ thì phân vị 95 không có nghĩa" (n = 10, 18, 19, 20) như bên dưới.</li>
</ol>
<div class="out">Sắp xếp: [2, 4, 5, 7, 8, 10, 12, 15, 38]
Q1 = 4.5 | trung vị = 8.0 | Q3 = 13.5 | IQR = 9.0
Rào 1.5·IQR: [-9.0, 27.0]
Rào 3·IQR  : [-22.5, 40.5]
Ngoại lai: [38]
Ngoại lai cực: []
n = 10: vị trí của P95 = 0.95 × 11 = 10.45 → vượt x(n)
n = 18: vị trí của P95 = 0.95 × 19 = 18.05 → vượt x(n)
n = 19: vị trí của P95 = 0.95 × 20 = 19.00 → nằm trong dữ liệu
n = 20: vị trí của P95 = 0.95 × 21 = 19.95 → nằm trong dữ liệu
quantiles(1..10, n=100, exclusive) cho P95 = 10.45 (lớn hơn max = 10)</div>
<p><strong>Đạt khi:</strong> bạn tự ra Q1 = 4.5, trung vị = 8, Q3 = 13.5, IQR = 9, rào [−9, 27] và [−22.5, 40.5]; 38 là ngoại lai (thường, vì 38 ≤ 40.5), râu trên tới 15; và hàm Python của bạn in đúng các dòng trên (khối đối chiếu ở trên là đầu ra thật).</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Quartile (tứ phân vị)</span><span class="v">Q1, Q2, Q3: ba mốc chia dữ liệu thành bốn phần cùng số lượng.</span></div>
<div class="kv"><span class="k">Percentile (phân vị)</span><span class="v">giá trị có khoảng p% dữ liệu ≤ nó; vị trí Montgomery h = p(n + 1).</span></div>
<div class="kv"><span class="k">IQR (khoảng tứ phân vị)</span><span class="v">Q3 − Q1; bề rộng 50% giữa.</span></div>
<div class="kv"><span class="k">Fence (rào)</span><span class="v">Q1 − 1.5·IQR và Q3 + 1.5·IQR; ngoài rào là ngoại lai.</span></div>
<div class="kv"><span class="k">Outlier / extreme outlier (ngoại lai / ngoại lai cực)</span><span class="v">ngoài rào 1.5·IQR / ngoài rào 3·IQR.</span></div>
<div class="kv"><span class="k">Whisker (râu)</span><span class="v">đoạn nối hộp tới dữ liệu xa nhất còn nằm trong rào.</span></div>
<div class="kv"><span class="k">Five-number summary (tóm tắt 5 số)</span><span class="v">nhỏ nhất, Q1, trung vị, Q3, lớn nhất.</span></div>
<div class="kv"><span class="k">Resistant (chịu được ngoại lai)</span><span class="v">đại lượng ít bị vài giá trị lạ làm lệch: trung vị, IQR (khác x̄, s).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Tứ phân vị chia dữ liệu theo SỐ LƯỢNG: Q1 = phân vị 25, Q2 = trung vị = phân vị 50, Q3 = phân vị 75.</li>
<li>Theo Montgomery (đề thi): sắp xếp, h = p(n + 1), nội suy tuyến tính giữa x<sub>(k)</sub> và x<sub>(k+1)</sub>; Excel INC và Python 'inclusive' dùng 1 + p(n − 1) nên có thể ra số khác.</li>
<li>IQR = Q3 − Q1; rào = Q1 − 1.5·IQR và Q3 + 1.5·IQR; ngoài rào là ngoại lai, ngoài rào 3·IQR là ngoại lai cực; ngoại lai chưa chắc là lỗi.</li>
<li>Box plot: hộp Q1–Q3 (50%), vạch trung vị, râu tới dữ liệu xa nhất còn trong rào, chấm ngoại lai; mỗi đoạn ≈ 25%, trên Q1 có ≈ 75%.</li>
<li>So sánh hai nhóm: tâm, độ rộng, độ lệch, ngoại lai; hộp chồng nhau chỉ là gợi ý, kết luận cho tổng thể cần kiểm định.</li>
<li>Trung vị và IQR chịu được ngoại lai, x̄ và s thì không; luôn sắp xếp trước, đếm vị trí từ 1, kiểm bằng Python.</li>
</ul>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Python — mô-đun statistics (hàm quantiles)</span><span class="lc-sub">Đọc phần quantiles để thấy hai method 'exclusive' và 'inclusive' đúng như bài này.</span></span>
</a>
<a class="link-card" href="https://www.itl.nist.gov/div898/handbook/eda/section3/boxplot.htm" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">NIST e-Handbook — Box plot</span><span class="lc-sub">Trang chuẩn về cách vẽ và đọc box plot, kèm các hình ví dụ.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Box_plot" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Wikipedia — Box plot</span><span class="lc-sub">Lịch sử, các biến thể của râu và quy ước ngoại lai.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Quartile" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">Wikipedia — Quartile</span><span class="lc-sub">So sánh các cách tính tứ phân vị (vì sao Excel và sách giáo khoa lệch nhau).</span></span>
</a>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-6-lab">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Bài 5.6 — Lab chương 5 + Mốc dự án</span><span class="lc-sub">Dùng tứ phân vị và box plot trên bộ dữ liệu của bạn.</span></span>
</a>
<a class="link-card" href="/exam?course=MAS291">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAS291</span><span class="lc-sub">Luyện đề PT/FE thật có tứ phân vị và box plot.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.6 — 🧪 Exercises 5: descriptive statistics + 🛠 Project milestone 4|||5.6 — 🧪 Bài tập chương 5: thống kê mô tả + 🛠 Mốc dự án 4",
      slug: "mas291-d5-6-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Tám bài tập tổng hợp chương 5 (tóm tắt số, thân-lá, bảng tần số, tứ phân vị, box plot, chuỗi thời gian) kèm rubric, lời giải Python và mốc dự án 4 khám sức khoẻ bộ dữ liệu.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 5 · Lesson 5.6 · 🧪 Exercises + 🛠 Project milestone 4 · Montgomery sections 6.1–6.5 — FLM sessions 27–30</span>
<h2>Eight exercises that pull Chapter 5 together — and the fourth project milestone: see through your own dataset before you infer anything</h2>
<p class="lead">The three previous lessons gave you the toolkit of descriptive statistics: summarise with numbers, draw with characters, and read a box plot. This lesson makes you use them ALL AT ONCE, the way the real exam does: eight exercises of rising difficulty (one long English problem included), a marking scheme, step-by-step solutions with real Python — and Project milestone 4, where you give your Computer Project dataset a health check.</p>
<p><strong>This part corresponds to:</strong> Montgomery &amp; Runger sections 6.1–6.5 (numerical summaries, stem-and-leaf diagrams, frequency distributions and histograms, box plots, time sequence plots) — FLM sessions 27–30, CLO5. The web numbering is slightly offset from the textbook: web lesson 5.3 = Montgomery 6.1; lesson 5.4 = Montgomery 6.2, 6.3 and 6.5; lesson 5.5 = Montgomery 6.4 (if your copy numbers sections differently, search by section TITLE). This is practice for Assignment 2 (Montgomery Chapters 4, 6, 7; the take-home part is at most 50% of the marks, the in-class part at least 50%) and for Progress Test 2 (15 questions / 30 minutes, session 34). Notation follows Montgomery: x̄ (read "x bar"), s², s, x<sub>(i)</sub> (the i-th number after sorting), Q<sub>1</sub>, Q<sub>3</sub>, IQR.</p>
<p>After this lesson you can: (1) look at a list of numbers and say at once "where is the centre, how wide is it, is any point odd, is there a trend over time"; (2) solve every Chapter 5 question type in the PT and FE correctly and fast; (3) hand in Project milestone 4 with your own dataset.</p>

<h3>0. How to attack a descriptive-statistics problem — five steps, none skipped</h3>
<p>In Chapter 5, marks are not lost on hard arithmetic but on three small things: forgetting to SORT before finding the median or quartiles, dividing by n instead of n − 1, and looking at numbers without looking at a picture. Build a fixed habit:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Underline keywords, write n</span><span class="lz-d">Count the observations n. Does the problem say "sample" or "population"? Does it ask about centre, spread, position or outliers?</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Sort in increasing order</span><span class="lz-d">Everything about position (median, Q<sub>1</sub>, Q<sub>3</sub>, stem-and-leaf) needs the sorted list. Rewrite it and recount n.</span></div><div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Choose the formula</span><span class="lz-d">Centre: x̄ or median. Spread: s (n − 1) or IQR. Position: h = p(n + 1), then interpolate.</span></div><div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Substitute, one line per step</span><span class="lz-d">Round only at the last step (usually 4 decimal places), never in the middle.</span></div><div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Sanity-check, then run Python</span><span class="lz-d">Is x̄ between min and max? s ≥ 0? Q<sub>1</sub> ≤ median ≤ Q<sub>3</sub>? Only when the numbers agree with Python can you relax.</span></div></div>

<h3>English keywords in the exam — spot the problem type</h3>
<p>The MAS291 exam is in English. Learn the first two columns of this table and you will recognise almost every Chapter 5 question type.</p>
<table><thead><tr><th>Keyword in the exam</th><th>Plain-English meaning</th><th>What it signals</th></tr></thead><tbody>
<tr><td>sample mean / sample variance / sample standard deviation</td><td>computed from a sample, not from everyone</td><td>s² divides by n − 1 (statistics.variance, stdev)</td></tr>
<tr><td>population variance</td><td>computed from the whole population</td><td>divide by N (pvariance) — only when the problem says "population" or you really have ALL the data</td></tr>
<tr><td>median / mode / range</td><td>middle value / most frequent value / largest minus smallest</td><td>median: sort, take the middle; mode: the VALUE with the highest frequency (not the frequency itself); range = max − min</td></tr>
<tr><td>stem-and-leaf diagram</td><td>digits split into a stem and leaves</td><td>read it back into data; watch "stem = tens digit" and empty stems in the middle</td></tr>
<tr><td>frequency distribution / relative / cumulative frequency</td><td>counts per class / counts divided by n / running total</td><td>classes [a, b); relative = f/n; cumulative = running sum ("at most" means cumulative)</td></tr>
<tr><td>first / third quartile, percentile, interquartile range (IQR)</td><td>cut points at 25%, 75% / the width of the middle half</td><td>h = p(n + 1), interpolate; "second quartile" = "50th percentile" = median</td></tr>
<tr><td>box plot, five-number summary</td><td>a box-and-whisker picture / min, Q<sub>1</sub>, median, Q<sub>3</sub>, max</td><td>the box holds about 50%, each section about 25%</td></tr>
<tr><td>outlier / extreme outlier</td><td>a value far from the rest / very far from the rest</td><td>beyond the 1.5·IQR fence / beyond the 3·IQR fence, measured from Q<sub>1</sub> and Q<sub>3</sub></td></tr>
<tr><td>time sequence plot / time series</td><td>values drawn in time order</td><td>shows trend and cycles that a histogram hides</td></tr>
<tr><td>skewed to the right / left, symmetric</td><td>the long tail points right / left / both sides alike</td><td>right-skewed data usually have mean larger than median</td></tr>
<tr><td>which of the following must be true</td><td>only statements true in EVERY case count</td><td>"must be in the data set" is usually false for a median or a quartile</td></tr>
</tbody></table>

<h3>A decision tree: what the problem gives, what you do</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Asks about the "centre" → x̄, median or mode</div><div class="lz-nsub">Outliers or strong skew → the median is more trustworthy. Categories or "most common" → mode. See lesson 5.3.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Asks about "spread" → s or IQR</div><div class="lz-nsub">Sample → s divides by n − 1. IQR = Q<sub>3</sub> − Q<sub>1</sub> when outliers are present. Changing units multiplies s by a; shifting leaves s unchanged. See lessons 5.3 and 5.5.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Asks for Q<sub>1</sub>, Q<sub>3</sub>, a percentile → sort, h = p(n + 1), interpolate</div><div class="lz-nsub">Not n·p, and never round the position. See lesson 5.5.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Asks about outliers, or gives a five-number summary → fences Q ± 1.5·IQR</div><div class="lz-nsub">Multiply 1.5 by the IQR first; a value exactly on the fence is NOT an outlier. See lesson 5.5.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Gives a stem-and-leaf diagram, a frequency table, a picture → read it back and count</div><div class="lz-nsub">Stem-and-leaf: keep empty stems, count leaves to get n. Frequency table: Σ f = n, classes [a, b). See lesson 5.4.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Data come in time order → plot against time first</div><div class="lz-nsub">Numerical summaries and box plots do not know the order; only a time sequence plot shows a trend. See lesson 5.4.</div></div></div>
</div>

<h3>Formula sheet for the whole chapter — each with its conditions</h3>
<p>Every symbol read aloud: Σ is "sigma", meaning "add them all up"; x̄ is "x bar", the mean of a sample; |a| is "absolute value of a", dropping the minus sign; ⌊h⌋ is "floor of h", the whole-number part of h (⌊9.75⌋ = 9); √ is the square root.</p>
<div class="formula"><span class="lbl">Centre and spread of a sample (Montgomery 6.1)</span>x̄ = Σ x<sub>i</sub> / n<br>s² = Σ (x<sub>i</sub> − x̄)² / (n − 1)  ·  s = √s²<br>shortcut: s² = ( Σ x<sub>i</sub>² − (Σ x<sub>i</sub>)² / n ) / (n − 1)<br>median: sort, take the value at position (n + 1) / 2 (n even: the mean of the two middle values)</div>
<ul>
<li><strong>n</strong>: number of observations in the SAMPLE; <strong>x<sub>i</sub></strong>: the i-th observation; <strong>n − 1</strong>: degrees of freedom (the number of deviations that are genuinely free, since the deviations x<sub>i</sub> − x̄ always add up to 0).</li>
<li>Condition: for a SAMPLE. If the problem gives the whole population and says "population variance σ²", divide by N.</li>
<li>The shortcut gives the same result as the definition (checked in Exercise 1), but with huge numbers that are very close together the machine can lose digits (see the ★ Challenge).</li>
</ul>
<div class="formula"><span class="lbl">Changing units and shifting: y = a·x + b</span>ȳ = a·x̄ + b<br>s<sub>y</sub> = |a| · s<sub>x</sub><br>s<sub>y</sub>² = a² · s<sub>x</sub>²</div>
<ul>
<li><strong>a</strong>: the multiplier (changing units, e.g. seconds → milliseconds has a = 1000); <strong>b</strong>: the amount added (shifts the whole list by b). b moves the centre but does NOT change the spread; a multiplies both the centre and the width.</li>
</ul>
<div class="formula"><span class="lbl">Percentiles by Montgomery (6.4) and outlier fences</span>h = p · (n + 1)  (p = 0.25 for Q<sub>1</sub>, 0.5 for the median, 0.75 for Q<sub>3</sub>)<br>k = ⌊h⌋  ·  percentile = x<sub>(k)</sub> + (h − k) · ( x<sub>(k+1)</sub> − x<sub>(k)</sub> )<br>IQR = Q<sub>3</sub> − Q<sub>1</sub><br>lower fence = Q<sub>1</sub> − 1.5 · IQR  ·  upper fence = Q<sub>3</sub> + 1.5 · IQR<br>extreme outlier: beyond Q<sub>1</sub> − 3 · IQR or Q<sub>3</sub> + 3 · IQR</div>
<ul>
<li><strong>p</strong>: the percentile fraction; <strong>h</strong>: the POSITION in the sorted list, counted from 1; <strong>x<sub>(k)</sub></strong>: the k-th number after sorting.</li>
<li>Condition: you need 1 ≤ h ≤ n. A high percentile such as p = 0.95 needs n ≥ 19; otherwise that percentile is meaningless (see lesson 5.5).</li>
</ul>
<div class="formula"><span class="lbl">Frequency tables and histograms (Montgomery 6.3)</span>number of classes k ≈ √n  ·  class width w ≥ (max − min) / k<br>relative frequency = f / n  ·  cumulative frequency F = f<sub>1</sub> + f<sub>2</sub> + … + f<sub>i</sub>  ·  Σ f = n<br>approximate mean from the table: x̄ ≈ Σ f<sub>i</sub> · m<sub>i</sub> / n</div>
<ul>
<li><strong>f</strong>: the frequency (count) of a class; <strong>m<sub>i</sub></strong>: the midpoint of class i. Classes are half-open [a, b): a belongs to this class, b to the next. The mean from a table is only an APPROXIMATION because grouping has thrown away the raw values (Exercise 4 shows by how much).</li>
</ul>

<h3>1. Map: which exercise trains which section</h3>
<table><thead><tr><th>Exercise</th><th>Topic</th><th>Montgomery</th><th>Web lesson</th></tr></thead><tbody>
<tr><td>1</td><td>Mean, median, mode, range, s² (definition and shortcut), the effect of one mistyped number</td><td>6.1</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-3-tom-tat-so">5.3</a></td></tr>
<tr><td>2</td><td>n or n − 1, changing units, shifting, finding Σ(x − x̄)² from s²</td><td>6.1</td><td>5.3</td></tr>
<tr><td>3</td><td>Building a stem-and-leaf diagram, reading the median and quartiles, reading it back (empty stem)</td><td>6.2, 6.4</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-4-than-la-histogram">5.4</a></td></tr>
<tr><td>4</td><td>Frequency table, relative and cumulative, a histogram in characters, shape, approximate mean</td><td>6.3</td><td>5.4</td></tr>
<tr><td>5</td><td>Q<sub>1</sub>, median, Q<sub>3</sub>, 90th percentile by h = p(n + 1); IQR, fences, outliers and extreme outliers</td><td>6.4</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-5-tu-phan-vi-box-plot">5.5</a></td></tr>
<tr><td>6</td><td>Reading and comparing two box plots, choosing the right box plot, "must be true" statements</td><td>6.4</td><td>5.5</td></tr>
<tr><td>7</td><td>Synthesis: numerical summary + box plot + time sequence plot for the same data</td><td>6.1, 6.4, 6.5</td><td>5.3, 5.4, 5.5</td></tr>
<tr><td>8</td><td>A long English problem that mixes every section</td><td>6.1–6.4</td><td>5.3, 5.5</td></tr>
</tbody></table>

<h3>2. Starter code: the toolkit for every exercise</h3>
<p>The code below collects the functions you will reuse: <strong>qm</strong> (percentile by Montgomery), <strong>five</strong> (five-number summary), <strong>fences</strong> (the four fences), <strong>stem_leaf</strong> and <strong>freq_table</strong>. Save it as a file and run <code>python3 name.py</code> (Mac) or <code>py name.py</code> (Windows). The self-test at the end uses the data 1, 2, …, 11, whose answers you can see by eye: Q<sub>1</sub> = 3, median = 6, Q<sub>3</sub> = 9 — and compares with the built-in statistics.quantiles (default 'exclusive', which is exactly Montgomery's method).</p>
<pre><code class="language-python">from math import sqrt
from statistics import mean, median, stdev, quantiles

def qm(data, p):
    """Montgomery 6.4: position h = p(n + 1), then interpolate between neighbours."""
    x = sorted(data)
    n = len(x)
    h = p * (n + 1)
    k = int(h)                       # floor of h (counting from 1)
    if h &lt; 1 or h &gt; n:
        return None                  # percentile not defined for this n
    if k == n:
        return x[-1]
    return x[k - 1] + (h - k) * (x[k] - x[k - 1])

def five(data):
    return (min(data), qm(data, 0.25), qm(data, 0.5), qm(data, 0.75), max(data))

def fences(data):
    q1, q3 = qm(data, 0.25), qm(data, 0.75)
    iqr = q3 - q1
    return q1 - 1.5 * iqr, q3 + 1.5 * iqr, q1 - 3 * iqr, q3 + 3 * iqr

def stem_leaf(data, unit=10):
    # stem = value // unit, leaf = value % unit; keep EMPTY stems in between
    x = sorted(data)
    for s in range(x[0] // unit, x[-1] // unit + 1):
        leaves = " ".join(str(v % unit) for v in x if v // unit == s)
        print(f"{s:&gt;3} | {leaves}")

def freq_table(data, start, width, k):
    n = len(data)
    cum = 0
    for i in range(k):
        lo, hi = start + i * width, start + (i + 1) * width
        f = sum(1 for v in data if lo &lt;= v &lt; hi)      # class [lo, hi)
        cum += f
        print(f"[{lo:&gt;3}, {hi:&gt;3})  f={f:&gt;2}  f/n={f / n:.4f}  F={cum:&gt;2}  {'#' * f}")

# self-test on data whose answers you can see: 1..11 and 1..10
a = list(range(1, 12))
b = list(range(1, 11))
print("1..11:", five(a), " check Python:", quantiles(a, n=4))
print("1..10:", five(b), " check Python:", quantiles(b, n=4))
print("fences of 1..11:", fences(a))
stem_leaf([12, 15, 21, 23, 23, 38, 41])
freq_table([1, 2, 2, 3, 5, 6, 8, 9], 0, 3, 4)</code></pre>
<div class="out">1..11: (1, 3.0, 6.0, 9.0, 11)  check Python: [3.0, 6.0, 9.0]
1..10: (1, 2.75, 5.5, 8.25, 10)  check Python: [2.75, 5.5, 8.25]
fences of 1..11: (-6.0, 18.0, -15.0, 27.0)
  1 | 2 5
  2 | 1 3 3
  3 | 8
  4 | 1
[  0,   3)  f= 3  f/n=0.3750  F= 3  ###
[  3,   6)  f= 2  f/n=0.2500  F= 5  ##
[  6,   9)  f= 2  f/n=0.2500  F= 7  ##
[  9,  12)  f= 1  f/n=0.1250  F= 8  #</div>
<p>Two reminders when you work alone: the function counts positions from 1, so you see x[k − 1] in the code (Python counts from 0); and empty stems between stems that have data are STILL printed (a line "3 |" with no leaves) so the scale is not distorted.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — looking at numbers without looking at the picture.</strong> Two completely different datasets can have the same mean and the same s: Francis Anscombe published four such datasets in 1973 (Anscombe's quartet) — only drawing them shows they differ. That is why every exercise below asks for both numbers and pictures (stem-and-leaf, histogram in characters, box plot, time sequence), and Exercise 7 shows the effect with its own data.</p></div>

<h3>3. The eight exercises</h3>
<p>Work on paper FIRST, one line per step, and only then run Python to check. All data are made-up example numbers. Hand answers are rounded to 4 decimal places, as in the exam.</p>

<h3>Exercise 1 — Centre, spread and one mistyped number (Montgomery 6.1 · see lesson 5.3)</h3>
<p>The number of failed CI (automatic check) runs per day of an SWP391 project team over 9 consecutive days: 3, 0, 2, 5, 2, 1, 4, 2, 6.</p>
<ol><li>Find the sample mean x̄, the median, the mode and the range.</li><li>Find s² and s with the shortcut formula (Σx² − (Σx)²/n)/(n − 1).</li><li>Check s² with the definition Σ(x − x̄)²/(n − 1); what do all the deviations (x − x̄) add up to?</li><li>You mistype the last number 6 as 60. Which of the mean, median and mode change? Why is this a reason to prefer the median when typing errors are possible?</li></ol>

<h3>Exercise 2 — n or n − 1, changing units, shifting (Montgomery 6.1 · see lesson 5.3)</h3>
<p>The load times of 6 web pages in seconds: 2.1, 2.4, 1.9, 2.6, 2.2, 2.0.</p>
<ol><li>Find x̄, s² and s of this SAMPLE. What number does the distractor "divide by n" give? (It is also the result of Python's pvariance.)</li><li>Convert to milliseconds (y = 1000x). Find ȳ, s<sub>y</sub> and s<sub>y</sub>².</li><li>Every page becomes 0.5 s slower (z = x + 0.5). Find z̄ and s<sub>z</sub>.</li><li>Another sample has n = 25 and s² = 4.4. Find Σ(x<sub>i</sub> − x̄)².</li></ol>

<h3>Exercise 3 — Stem-and-leaf: build, read the median and quartiles, read it back (Montgomery 6.2, 6.4 · see lesson 5.4)</h3>
<p>(a) The midterm scores of 15 students: 52, 67, 71, 58, 64, 73, 69, 85, 77, 61, 66, 72, 90, 68, 74. Build a stem-and-leaf diagram (stem = tens digit, leaf = units digit), then read off Q<sub>1</sub>, the median and Q<sub>3</sub> by Montgomery's method, and compute x̄.</p>
<p>(b) A stem-and-leaf diagram (stem = tens digit) is given: stem 1 | leaves 3 5; stem 2 | leaves 1 1 4 8; stem 3 | (no leaves); stem 4 | leaves 0 2 5 5 9; stem 5 | leaf 3. Write the values back out and find n, x̄ and the median. Comment: where do x̄ and the median fall relative to the data? What does this say about the shape?</p>

<h3>Exercise 4 — Frequency table and histogram (Montgomery 6.3 · see lesson 5.4)</h3>
<p>The number of orders per day at a snack stall near the dormitory over 30 days (made-up numbers): 34, 41, 28, 52, 45, 38, 47, 31, 55, 43, 36, 49, 40, 58, 33, 44, 39, 62, 42, 37, 46, 51, 35, 48, 41, 29, 53, 44, 40, 38.</p>
<ol><li>Find n, min, max, range and √n. Choose k = 5 classes and an integer width w ≥ (max − min)/k, starting the classes at 28.</li><li>Build the table: class [a, b), frequency f, relative frequency f/n, cumulative frequency F; check that Σ f = n. Draw the histogram with "#".</li><li>Find the approximate x̄ from the table (class midpoints) and compare it with the true x̄ and the median. Which way is the histogram skewed?</li><li>What fraction of the days had fewer than 42 orders?</li></ol>

<h3>Exercise 5 — Percentiles, IQR, fences and outliers (Montgomery 6.4 · see lesson 5.5)</h3>
<p>The API response times (ms) of 12 requests: 131, 215, 124, 139, 118, 127, 163, 122, 135, 129, 126, 133.</p>
<ol><li>Sort. Find Q<sub>1</sub>, the median and Q<sub>3</sub> with h = p(n + 1), and write the value of h for each.</li><li>Find the IQR, the two 1.5·IQR fences and the two 3·IQR fences. Which values are outliers? Which are extreme outliers?</li><li>Where do the whiskers of the box plot end?</li><li>Find the 90th percentile. Why is this number decided almost entirely by an outlier when n is small?</li><li>Find x̄ and the median before and after removing the outliers. Which one changes more?</li></ol>

<h3>Exercise 6 — Reading box plots, comparing two groups, choosing the right box plot (Montgomery 6.4 · see lesson 5.5)</h3>
<p>(a) The scores of two classes have five-number summaries (minimum, Q<sub>1</sub>, median, Q<sub>3</sub>, maximum): class A = (10, 22, 30, 41, 58); class B = (18, 27, 31, 36, 44). Find the IQR and range of each class. Which class is more spread out? Are there outliers? Is each statement true or false? (i) About 25% of the students in class A scored above 41. (ii) The score 30 must be in the data of class A. (iii) About 50% of the students in class A scored between 22 and 41. (iv) Class B is less spread out than class A.</p>
<p>(b) Given the data 14, 22, 19, 22, 31, 17, 22, 28, which five-number summary (minimum, Q<sub>1</sub>, median, Q<sub>3</sub>, maximum) matches the box plot? (i) 14, 17.5, 22, 26.5, 31 · (ii) 14, 18, 22, 25, 31 · (iii) 14, 18.5, 22, 23.5, 31 · (iv) 14, 17, 22, 28, 31. Choose one and say which calculation method produced each wrong option.</p>

<h3>Exercise 7 — Synthesis: one series, three views (Montgomery 6.1, 6.4, 6.5 · see lessons 5.3, 5.4, 5.5)</h3>
<p>The weekly average response time (ms) of an API over 12 consecutive weeks, in time order: 120, 122, 121, 125, 128, 127, 131, 134, 133, 138, 141, 145.</p>
<ol><li>Find x̄, the median, s, Q<sub>1</sub>, Q<sub>3</sub>, the IQR and both fences. Is there an outlier?</li><li>Find the mean of the first 6 weeks and of the last 6 weeks; count how many times the value went up compared with the previous week.</li><li>Shuffle the order of these 12 numbers. Do the mean, median, Q<sub>1</sub> and Q<sub>3</sub> change? So can a numerical summary or a box plot "see" a trend? Which plot can?</li><li>Write 2–3 sentences of conclusion for the team lead: is the system stable or drifting?</li></ol>

<h3>Exercise 8 — A long English problem, integrated (Montgomery 6.1–6.4 · see lessons 5.3, 5.5)</h3>
<p><em>(Read the problem in English and underline the keywords yourself. Hints on meaning: waited = spent time before being served; randomly chosen = picked by chance; rush = the busiest period; remove = take out; recompute = calculate again.)</em></p>
<p>A campus café records how long (in minutes) 15 randomly chosen customers waited for their order during the lunch rush: 3.8, 2.5, 9.5, 4.1, 3.2, 5.6, 3.6, 2.8, 4.4, 3.3, 4.8, 3.1, 3.9, 5.0, 4.2. (a) Find the sample mean and the sample standard deviation. (b) Find the median, the first and third quartiles, and the interquartile range. (c) Using the 1.5 × IQR rule, identify any outlier. Is any value an extreme outlier? (d) The manager removes the outlier and recomputes. By how much do the mean and the median change, and which one changes more? (e) The café's new app reports the waits in seconds. What are the new sample mean and standard deviation? (f) If every customer had waited 2 minutes longer, what would happen to the sample mean and the sample standard deviation?</p>

<h3>Hints — three levels, try first and open later</h3>
<p>Try on your own first. If stuck, read level 1, then 2, then 3 (level 3 is close to the solution).</p>
<table><thead><tr><th>Exercise</th><th>Level 1 — how to think</th><th>Level 2 — tool</th><th>Level 3 — near the solution</th></tr></thead><tbody>
<tr><td>3</td><td>A stem-and-leaf diagram keeps the data; count leaves to get n, then count positions</td><td>Position h = p(n + 1); n = 15 gives whole-number h</td><td>h = 4, 8, 12; in (b) there are 12 leaves, so the median position is 6.5</td></tr>
<tr><td>4</td><td>Choose the classes before counting; each value falls in exactly one class</td><td>w ≥ 34/5 = 6.8 so take w = 7; classes [28, 35), [35, 42), …</td><td>Σ f must equal 30; midpoints 31.5, 38.5, 45.5, 52.5, 59.5</td></tr>
<tr><td>5</td><td>Sort, then compute each position h; never round h</td><td>n + 1 = 13: h = 3.25, 6.5, 9.75; the 90th percentile has h = 11.7</td><td>Q<sub>1</sub> = x<sub>(3)</sub> + 0.25(x<sub>(4)</sub> − x<sub>(3)</sub>); fences = Q ± 1.5·IQR</td></tr>
<tr><td>6</td><td>In (b) compute by Montgomery's method, then compare each option</td><td>n = 8: h = 2.25, 4.5, 6.75</td><td>Q<sub>1</sub> = x<sub>(2)</sub> + 0.25(x<sub>(3)</sub> − x<sub>(2)</sub>); each wrong option is a different method</td></tr>
<tr><td>7</td><td>Ask: does a numerical summary use the order?</td><td>Compare the two halves of time; count the upward steps</td><td>Shuffle and recompute: the summary numbers are identical</td></tr>
<tr><td>8</td><td>Do parts a–f one at a time, write the units</td><td>n = 15: h = 4, 8, 12 are whole numbers; use the transformation rules for (e), (f)</td><td>Upper fence = Q<sub>3</sub> + 1.5·IQR; extreme fence = Q<sub>3</sub> + 3·IQR; compare 9.5 with both</td></tr>
</tbody></table>

<h3>4. Marking: take-home part + in-class presentation (total 10 marks)</h3>
<p>The syllabus gives the in-class part at least 50% of an Assignment. The table follows that spirit: 4 marks at home, 6 marks in class.</p>
<table><thead><tr><th>Part</th><th>Criterion</th><th>Marks</th></tr></thead><tbody>
<tr><td>At home (4)</td><td>Correct answers, units and rounding in all 8 exercises</td><td>2.0</td></tr>
<tr><td>At home</td><td>One line per step: recognise the type, formula, substitution, a sentence of conclusion</td><td>1.0</td></tr>
<tr><td>At home</td><td>Python check; the output matches the hand work (or the gap is explained as rounding)</td><td>1.0</td></tr>
<tr><td>In class (6)</td><td>Explain the intuition of one exercise of your choice in your own words (why n − 1, why h = p(n + 1), why the median survives outliers)</td><td>2.0</td></tr>
<tr><td>In class</td><td>Answer two "what if …" questions from the teacher correctly (change n, add an outlier, change units)</td><td>2.0</td></tr>
<tr><td>In class</td><td>Read the English problem (Exercise 8): point out the keywords that signal the type and the distractor options</td><td>1.0</td></tr>
<tr><td>In class</td><td>Spot a trap or error in a classmate's solution and fix it</td><td>1.0</td></tr>
</tbody></table>

<h3>🛠 Project milestone 4 — a "health check" for your dataset</h3>
<p>This milestone applies to the Computer Project topic you registered in lesson 0.3 and to Milestones 1, 2, 3 from lessons 2.9, 3.9 and <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-10-lab">4.10</a>. The official Computer Project focuses on inference (Montgomery Chapters 8–11); descriptive statistics is the foundation: if the data have not been examined, every confidence interval and test built on top stands on sand. The sample topic below is deliberately NOT one of the six suggested topics: it only shows the moves; its data are simulated (fixed random.seed).</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Choose the variable</span><span class="lz-d">One measured or counted variable, ≥ 60 observations, with a unit; keep the time order if there is a time column.</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Numerical summary</span><span class="lz-d">n, x̄, s (n − 1), median, Q<sub>1</sub>, Q<sub>3</sub>, IQR, minimum, maximum.</span></div><div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Draw with characters</span><span class="lz-d">Frequency table + histogram with ≥ 6 classes; a box plot in characters; a time sequence if there is a time order.</span></div><div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Hunt outliers</span><span class="lz-d">1.5·IQR and 3·IQR fences; look at each point: typing error, special event, or genuinely rare data?</span></div><div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Write one page</span><span class="lz-d">docs/milestone-4.md: what the data say, how you treated outliers, one picture that can mislead.</span></div></div>
<h3>✅ Required</h3>
<ol>
<li>Choose ONE variable X from your dataset (inheriting Milestones 1–3), ≥ 60 observations; state what X measures or counts, its unit and the data source.</li>
<li>Compute n, x̄, s (n − 1), median, Q<sub>1</sub>, Q<sub>3</sub> (Montgomery, h = p(n + 1)), IQR, minimum and maximum. State which quartile method you used; if you compare with Excel, say which Excel function.</li>
<li>Build a frequency table (≥ 6 classes, classes [a, b), columns f, f/n, F) and draw the histogram with "#"; describe the shape (symmetric, right-skewed, left-skewed, two peaks) and compare x̄ with the median.</li>
<li>Draw a box plot in characters; list every outlier by the 1.5·IQR rule (and extreme outliers by 3·IQR) together with its ROW INDEX in the data; for each outlier write whether it is an error, a special event or a genuinely rare value, and whether you keep or remove it.</li>
<li>If the data have a time order: a time sequence plot (or block means) and one sentence about the trend. If not, say why you cannot draw one.</li>
<li>docs/milestone-4.md (1 page): a table of summary numbers, two pictures, your decision on outliers (report both results: with and without them), and ONE place where a numerical summary could mislead the reader.</li>
</ol>
<h3>⭐ Stretch (optional)</h3>
<ul><li>Split the data into two natural groups (two weeks, two rooms, two kinds) and compare the two box plots side by side using the four questions from lesson 5.5.</li><li>Compute Q<sub>1</sub> and Q<sub>3</sub> three ways (Montgomery, inclusive, half-and-half) and say how far apart they are on your data.</li></ul>
<h3>🧭 What this milestone means for each suggested topic</h3>
<table><thead><tr><th>Topic</th><th>Variable / picture to draw</th><th>Typical outliers to ask "why" about</th></tr></thead><tbody>
<tr><td>API response time</td><td>Time (ms): the histogram is usually right-skewed; box plot; series by hour</td><td>An unusually slow request: error, cold start or a real problem?</td></tr>
<tr><td>Exam scores of one class</td><td>Score: stem-and-leaf and histogram; box plot by group</td><td>A very low score: absent, mis-graded, mistyped?</td></tr>
<tr><td>Boarding-house room price / ticket price</td><td>Price (thousand dong): usually right-skewed; compare median with mean</td><td>An unusually expensive room: a different kind (premium) that should be separated?</td></tr>
<tr><td>Video views</td><td>Views: very strongly right-skewed; use the median and percentiles</td><td>A "viral" video: keep it, it is the most interesting part</td></tr>
<tr><td>Dormitory electricity</td><td>kWh per month: histogram; series by month for hot/cool seasons</td><td>A month that jumps: air conditioning, an event, or a faulty meter?</td></tr>
<tr><td>Bus waiting time</td><td>Minutes waited: histogram + box plot; series by hour of the day</td><td>A very long wait: rush hour or a cancelled trip?</td></tr>
<tr><td>Self-chosen topic</td><td>One numeric variable with a unit, ideally with a time order</td><td>If it does not fit, write in the README which part practises the equivalent skill</td></tr>
</tbody></table>
<h3>▶️ Minimal working example — sample topic "Support tickets per day of a small online shop" (simulated data)</h3>
<p>X = the number of support tickets per day over 60 days. The program creates the data itself (something you will NOT know with real data): a slow upward trend, added noise, and two sale days with an added spike. Then it performs exactly the steps above. The output is pasted unchanged from the real run.</p>
<pre><code class="language-python">import random
from statistics import mean, median, stdev

random.seed(5601)

def qm(data, p):
    x = sorted(data)
    h = p * (len(x) + 1)
    k = int(h)
    return x[k - 1] + (h - k) * (x[k] - x[k - 1]) if k &lt; len(x) else x[-1]

# SIMULATED data (with real data you will not know how it was made):
# support tickets per day of a small online shop, 60 days, slow upward trend, two sale days
y = [round(40 + 0.35 * d + random.gauss(0, 5)) for d in range(1, 61)]
y[19] += 38
y[44] += 45
n = len(y)
print("n =", n, " min =", min(y), " max =", max(y))
q1, q2, q3 = qm(y, 0.25), qm(y, 0.5), qm(y, 0.75)
iqr = q3 - q1
print("mean =", round(mean(y), 4), " s =", round(stdev(y), 4), " median =", q2, " Q1 =", q1, " Q3 =", q3, " IQR =", iqr)
lo, hi = q1 - 1.5 * iqr, q3 + 1.5 * iqr
print("fences:", lo, hi, " extreme upper fence:", q3 + 3 * iqr)
print("outliers (value, day):", [(v, i + 1) for i, v in enumerate(y) if v &lt; lo or v &gt; hi])
print("--- frequency table, width 10, classes [a, a + 10) ---")
a = 30
while a &lt;= 110:
    f = sum(1 for v in y if a &lt;= v &lt; a + 10)
    print(f"[{a:&gt;3}, {a + 10:&gt;3}) {f:&gt;2} {'#' * f}")
    a += 10
# text box plot on a scale 30..120, 60 columns
scale = lambda v: round((v - 30) / 90 * 59)
clean = [v for v in y if lo &lt;= v &lt;= hi]
line = [" "] * 60
for c in range(scale(min(clean)), scale(max(clean)) + 1):
    line[c] = "-"
for c in range(scale(q1), scale(q3) + 1):
    line[c] = "="
line[scale(q2)] = "|"
for v in y:
    if v &lt; lo or v &gt; hi:
        line[scale(v)] = "o"
print("".join(line))
print("30" + " " * 26 + "75" + " " * 28 + "120")
print("--- time sequence: mean of each block of 10 days ---")
for b in range(6):
    block = y[10 * b: 10 * b + 10]
    print(f"days {10 * b + 1:&gt;2}-{10 * b + 10:&gt;2}  mean = {mean(block):6.2f}  " + "*" * round(mean(block) / 2))
print("without the 2 outliers: mean =", round(mean(clean), 4), " s =", round(stdev(clean), 4), " median =", median(clean))</code></pre>
<div class="out">n = 60  min = 36  max = 111
mean = 52.05  s = 12.1536  median = 50.5  Q1 = 45.0  Q3 = 55.75  IQR = 10.75
fences: 28.875 71.875  extreme upper fence: 88.0
outliers (value, day): [(97, 20), (111, 45)]
--- frequency table, width 10, classes [a, a + 10) ---
[ 30,  40)  4 ####
[ 40,  50) 21 #####################
[ 50,  60) 25 #########################
[ 60,  70)  8 ########
[ 70,  80)  0 
[ 80,  90)  0 
[ 90, 100)  1 #
[100, 110)  0 
[110, 120)  1 #
    ------===|====------                    o        o      
30                          75                            120
--- time sequence: mean of each block of 10 days ---
days  1-10  mean =  42.10  *********************
days 11-20  mean =  50.40  *************************
days 21-30  mean =  47.60  ************************
days 31-40  mean =  52.60  **************************
days 41-50  mean =  61.00  ******************************
days 51-60  mean =  58.60  *****************************
without the 2 outliers: mean = 50.2586  s = 7.2947  median = 50.0</div>
<p>Reading the result: the mean 52.05 is a little above the median 50.5 because the two spikes (97 on day 20 and 111 on day 45) pull it up; both lie beyond the upper fence 71.875 and even beyond the extreme fence 88.0 — so they are extreme outliers; the histogram shows them as two lonely points and the box plot marks them with an "o". Removing them cuts s sharply from 12.1536 to 7.2947, while the median barely moves (50.5 → 50.0). The block means over 10 days show something that neither the histogram nor the box plot shows: the number of tickets climbs steadily from about 42 to about 59–61. That is exactly the "place where a summary can mislead": reporting only "52 tickets a day on average" hides that the end of the period is much heavier than the start.</p>
<div class="callout ok"><p><strong>🎯 Done when</strong></p><ul><li>The summary table has n, x̄, s, median, Q<sub>1</sub>, Q<sub>3</sub>, IQR, and you can state your quartile method.</li><li>Every outlier has a row index and one sentence of keep/remove reasoning; the report shows results both with and without outliers.</li><li>There is at least ONE picture (histogram, box plot or time sequence) with a sentence explaining what it shows that the numbers do not.</li></ul></div>
<h3>📤 Submit</h3>
<ul><li>repository link + commit/tag of this milestone (with the Python file and docs/milestone-4.md)</li><li>screenshot (or paste) of the histogram, character box plot and summary table output</li></ul>
<p>Paste the repository link (and the commit or tag that completes this milestone) into the submission box below this lesson, tick the "Done when" items, then mark the milestone as done.</p>

<h3>✅ Reference solutions (read only after you have tried)</h3>
<p>Every solution follows the same rhythm: recognise the type (keywords) → formula → substitute line by line → result in <strong>bold</strong> → conclusion in words → Python check.</p>

<h3>Solution to Exercise 1</h3>
<p><strong>Recognise:</strong> "mean, median, mode, range, sample variance" → lesson 5.3.</p>
<p>(a) n = 9; Σx = 3 + 0 + 2 + 5 + 2 + 1 + 4 + 2 + 6 = 25.<br>x̄ = 25 / 9 = <strong>2.7778</strong>.<br>Sorted: 0, 1, 2, 2, 2, 3, 4, 5, 6. Median position (9 + 1)/2 = 5 → the 5th number → median = <strong>2</strong>.<br>The most frequent value is 2 (three times) → mode = <strong>2</strong>. Range = 6 − 0 = <strong>6</strong>.</p>
<p>(b) Σx² = 9 + 0 + 4 + 25 + 4 + 1 + 16 + 4 + 36 = 99.<br>Sum of squared deviations = 99 − 25²/9 = 99 − 625/9 = 99 − 69.4444 = 29.5556.<br>s² = 29.5556 / (9 − 1) = <strong>3.6944</strong>; s = √3.6944 = <strong>1.9221</strong>.</p>
<p>(c) By the definition we get the same 29.5556. The deviations Σ(x − x̄) always add up to 0 — which is why only n − 1 deviations are "free" and the origin of the denominator n − 1.</p>
<p>(d) Replace 6 by 60: the sum becomes 79, x̄ = 79/9 = <strong>8.7778</strong> (a big jump); sorted again 0, 1, 2, 2, 2, 3, 4, 5, 60: the 5th number is still 2 → the median is <strong>unchanged</strong>; the mode is still 2; s jumps to 19.2664. Conclusion: one typing error wrecks the mean and s but the median and mode do not notice — which is why real reports often show the median too.</p>
<pre><code class="language-python">from statistics import mean, median, mode, variance, stdev

# CI failures per day of an SWP391 team, 9 days (made-up numbers)
x = [3, 0, 2, 5, 2, 1, 4, 2, 6]
n = len(x)
xbar = sum(x) / n
print("n =", n, " sum =", sum(x), " sum of squares =", sum(v * v for v in x))
print("mean =", round(xbar, 4), " median =", median(x), " mode =", mode(x), " range =", max(x) - min(x))
ss_def = sum((v - xbar) ** 2 for v in x)
ss_fast = sum(v * v for v in x) - sum(x) ** 2 / n
print("SS by definition =", round(ss_def, 4), "  SS by shortcut =", round(ss_fast, 4))
s2 = ss_def / (n - 1)
print("s^2 =", round(s2, 4), " s =", round(s2 ** 0.5, 4))
print("check: variance =", round(variance(x), 4), " stdev =", round(stdev(x), 4))
print("sum of deviations =", round(sum(v - xbar for v in x), 10) + 0)
y = x[:-1] + [60]          # a typing slip: 60 instead of 6
print("with 60 instead of 6: mean =", round(mean(y), 4), " median =", median(y), " s =", round(stdev(y), 4))</code></pre>
<div class="out">n = 9  sum = 25  sum of squares = 99
mean = 2.7778  median = 2  mode = 2  range = 6
SS by definition = 29.5556   SS by shortcut = 29.5556
s^2 = 3.6944  s = 1.9221
check: variance = 3.6944  stdev = 1.9221
sum of deviations = 0.0
with 60 instead of 6: mean = 8.7778  median = 2  s = 19.2664</div>

<h3>Solution to Exercise 2</h3>
<p><strong>Recognise:</strong> "sample" → divide by n − 1; "change units", "shift" → the rule y = a·x + b.</p>
<p>(a) Σx = 13.2, n = 6 → x̄ = 13.2 / 6 = <strong>2.2</strong>.<br>Deviations: −0.1, 0.2, −0.3, 0.4, 0, −0.2; squared: 0.01, 0.04, 0.09, 0.16, 0, 0.04; total = 0.34.<br>s² = 0.34 / (6 − 1) = <strong>0.068</strong>; s = √0.068 = <strong>0.2608</strong>.<br>The distractor "divide by n": 0.34 / 6 = 0.0567 — exactly what pvariance returns.</p>
<p>(b) y = 1000x (a = 1000, b = 0): ȳ = 1000 × 2.2 = <strong>2200</strong>; s<sub>y</sub> = 1000 × 0.2608 = <strong>260.77</strong>; s<sub>y</sub>² = 1000² × 0.068 = <strong>68000</strong> (the variance is multiplied by a², not a).</p>
<p>(c) z = x + 0.5 (a = 1, b = 0.5): z̄ = 2.2 + 0.5 = <strong>2.7</strong>; s<sub>z</sub> = <strong>0.2608</strong> unchanged — shifting the whole list by a constant does not change its width.</p>
<p>(d) s² = Σ(x − x̄)² / (n − 1) ⇒ Σ(x − x̄)² = (n − 1) · s² = 24 × 4.4 = <strong>105.6</strong>. (The distractor: 25 × 4.4 = 110.)</p>
<pre><code class="language-python">from statistics import mean, variance, stdev, pvariance, pstdev

x = [2.1, 2.4, 1.9, 2.6, 2.2, 2.0]      # page-load times in seconds (made-up)
n = len(x)
xbar = mean(x)
ss = sum((v - xbar) ** 2 for v in x)
print("mean =", round(xbar, 4), " SS =", round(ss, 4))
print("s^2 (n-1) =", round(ss / (n - 1), 4), " s =", round((ss / (n - 1)) ** 0.5, 4))
print("TRAP: divide by n -&gt;", round(ss / n, 4), " (this is pvariance =", round(pvariance(x), 4), ")")
y = [1000 * v for v in x]                # same data in milliseconds
print("in ms: mean =", round(mean(y), 2), " s =", round(stdev(y), 2), " variance =", round(variance(y), 2))
z = [v + 0.5 for v in x]                 # every page 0.5 s slower
print("shifted +0.5: mean =", round(mean(z), 4), " s =", round(stdev(z), 4), " variance =", round(variance(z), 4))
n2, s2 = 25, 4.4
print("sum of squared deviations =", round((n2 - 1) * s2, 2), " (wrong with n:", round(n2 * s2, 2), ")")</code></pre>
<div class="out">mean = 2.2  SS = 0.34
s^2 (n-1) = 0.068  s = 0.2608
TRAP: divide by n -&gt; 0.0567  (this is pvariance = 0.0567 )
in ms: mean = 2200.0  s = 260.77  variance = 68000.0
shifted +0.5: mean = 2.7  s = 0.2608  variance = 0.068
sum of squared deviations = 105.6  (wrong with n: 110.0 )</div>

<h3>Solution to Exercise 3</h3>
<p><strong>Recognise:</strong> "stem-and-leaf" → lesson 5.4; "quartile" → h = p(n + 1).</p>
<p>(a) Sort, then split by tens. Stem 5: leaves 2, 8; stem 6: leaves 1, 4, 6, 7, 8, 9; stem 7: leaves 1, 2, 3, 4, 7; stem 8: leaf 5; stem 9: leaf 0 (see the output). Counting leaves: 2 + 6 + 5 + 1 + 1 = 15 = n ✓.<br>h(Q<sub>1</sub>) = 0.25 × 16 = 4 → x<sub>(4)</sub> = <strong>64</strong>; h(median) = 0.5 × 16 = 8 → x<sub>(8)</sub> = <strong>69</strong>; h(Q<sub>3</sub>) = 0.75 × 16 = 12 → x<sub>(12)</sub> = <strong>74</strong>. Σx = 1047, x̄ = 1047 / 15 = <strong>69.8</strong>.</p>
<p>(b) Reading back: 13, 15, 21, 21, 24, 28, 40, 42, 45, 45, 49, 53. Stem 3 is EMPTY (no leaves) but must still appear, otherwise you would think the data are continuous. n = 2 + 4 + 0 + 5 + 1 = 12. Σx = 396 → x̄ = 396 / 12 = <strong>33</strong>. Median: position (12 + 1)/2 = 6.5 → the mean of the 6th (28) and the 7th (40) = <strong>34</strong>.<br>Comment: x̄ = 33 and the median = 34 fall exactly in the EMPTY gap 29–39 — no observation is anywhere near them. The data form two clusters (13–28 and 40–53): the "centre" describes nobody. That is why you must look at the picture before trusting a centre number.</p>
<pre><code class="language-python">from statistics import mean, median

def qm(data, p):
    x = sorted(data)
    h = p * (len(x) + 1)
    k = int(h)
    return x[k - 1] + (h - k) * (x[k] - x[k - 1]) if k &lt; len(x) else x[-1]

def stem_leaf(data):
    x = sorted(data)
    for s in range(x[0] // 10, x[-1] // 10 + 1):
        print(f"{s:&gt;2} | " + " ".join(str(v % 10) for v in x if v // 10 == s))

scores = [52, 67, 71, 58, 64, 73, 69, 85, 77, 61, 66, 72, 90, 68, 74]
print("n =", len(scores))
stem_leaf(scores)
print("Q1 =", qm(scores, 0.25), " median =", qm(scores, 0.5), " Q3 =", qm(scores, 0.75), " mean =", round(mean(scores), 4))
# part (b): read a diagram back into numbers (note the EMPTY stem 3)
diagram = {1: [3, 5], 2: [1, 1, 4, 8], 4: [0, 2, 5, 5, 9], 5: [3]}
values = [10 * s + leaf for s, leaves in diagram.items() for leaf in leaves]
print("values:", values)
print("n =", len(values), " sum =", sum(values), " mean =", round(mean(values), 4), " median =", median(values))</code></pre>
<div class="out">n = 15
 5 | 2 8
 6 | 1 4 6 7 8 9
 7 | 1 2 3 4 7
 8 | 5
 9 | 0
Q1 = 64.0  median = 69.0  Q3 = 74.0  mean = 69.8
values: [13, 15, 21, 21, 24, 28, 40, 42, 45, 45, 49, 53]
n = 12  sum = 396  mean = 33  median = 34.0</div>

<h3>Solution to Exercise 4</h3>
<p><strong>Recognise:</strong> "frequency distribution", "relative", "cumulative" → lesson 5.4.</p>
<p>(1) n = 30, min = 28, max = 62, range = 34, √30 = 5.477 → choose k = 5. w ≥ 34/5 = 6.8 → w = 7. Classes: [28, 35), [35, 42), [42, 49), [49, 56), [56, 63) (covering up to 62 ✓).</p>
<p>(2) Counting: f = 5, 10, 8, 5, 2; total 30 = n ✓. Relative: 0.1667, 0.3333, 0.2667, 0.1667, 0.0667 (adding to 1.0001 only because of rounding; exactly 1). Cumulative F = 5, 15, 23, 28, 30.</p>
<p>(3) Midpoints m = 31.5, 38.5, 45.5, 52.5, 59.5. x̄ ≈ (5 × 31.5 + 10 × 38.5 + 8 × 45.5 + 5 × 52.5 + 2 × 59.5) / 30 = 1288 / 30 = <strong>42.9333</strong>; the true x̄ = <strong>42.6333</strong>; the median = 41.5. The approximation is off by 0.3 because the table has grouped the data. The peak is in class [35, 42), the tail is longer on the large side and x̄ exceeds the median → slightly right-skewed.</p>
<p>(4) "fewer than 42" is the first two classes: F = 15 → 15 / 30 = <strong>0.5</strong>. For integers "fewer than 42" means "≤ 41".</p>
<pre><code class="language-python">from math import sqrt, ceil
from statistics import mean, median

x = [34, 41, 28, 52, 45, 38, 47, 31, 55, 43, 36, 49, 40, 58, 33, 44, 39, 62, 42, 37, 46, 51, 35, 48, 41, 29, 53, 44, 40, 38]
n = len(x)
print("n =", n, " min =", min(x), " max =", max(x), " range =", max(x) - min(x), " sqrt(n) =", round(sqrt(n), 3))
k = 5
print("k = 5 classes -&gt; width at least", round((max(x) - min(x)) / k, 2), " -&gt; choose width 7, start at 28")
cum = 0
mids = []
freqs = []
for i in range(k):
    lo = 28 + 7 * i
    hi = lo + 7
    f = sum(1 for v in x if lo &lt;= v &lt; hi)          # class [lo, hi)
    cum += f
    mids.append((lo + hi) / 2)
    freqs.append(f)
    print(f"[{lo}, {hi})  f = {f:&gt;2}  f/n = {f / n:.4f}  F = {cum:&gt;2}  F/n = {cum / n:.4f}  " + "#" * f)
print("sum of f =", sum(freqs), " (must equal n)")
gm = sum(f * m for f, m in zip(freqs, mids)) / n
print("grouped mean (approx) =", round(gm, 4), " exact mean =", round(mean(x), 4), " median =", median(x))
print("share below 42 =", round(sum(1 for v in x if v &lt; 42) / n, 4))</code></pre>
<div class="out">n = 30  min = 28  max = 62  range = 34  sqrt(n) = 5.477
k = 5 classes -&gt; width at least 6.8  -&gt; choose width 7, start at 28
[28, 35)  f =  5  f/n = 0.1667  F =  5  F/n = 0.1667  #####
[35, 42)  f = 10  f/n = 0.3333  F = 15  F/n = 0.5000  ##########
[42, 49)  f =  8  f/n = 0.2667  F = 23  F/n = 0.7667  ########
[49, 56)  f =  5  f/n = 0.1667  F = 28  F/n = 0.9333  #####
[56, 63)  f =  2  f/n = 0.0667  F = 30  F/n = 1.0000  ##
sum of f = 30  (must equal n)
grouped mean (approx) = 42.9333  exact mean = 42.6333  median = 41.5
share below 42 = 0.5</div>

<h3>Solution to Exercise 5</h3>
<p><strong>Recognise:</strong> "quartile", "outlier", "percentile" → lesson 5.5.</p>
<p>(1) Sorted: 118, 122, 124, 126, 127, 129, 131, 133, 135, 139, 163, 215 (n = 12, n + 1 = 13).<br>Q<sub>1</sub>: h = 0.25 × 13 = 3.25 → x<sub>(3)</sub> + 0.25 (x<sub>(4)</sub> − x<sub>(3)</sub>) = 124 + 0.25 × 2 = <strong>124.5</strong>.<br>Median: h = 6.5 → (129 + 131)/2 = <strong>130</strong>.<br>Q<sub>3</sub>: h = 0.75 × 13 = 9.75 → 135 + 0.75 × (139 − 135) = <strong>138</strong>.</p>
<p>(2) IQR = 138 − 124.5 = <strong>13.5</strong>; 1.5 × 13.5 = 20.25. Lower fence = 124.5 − 20.25 = 104.25; upper fence = 138 + 20.25 = <strong>158.25</strong>. Extreme fences: 3 × 13.5 = 40.5 → 84 and <strong>178.5</strong>. Outliers: 163 (&gt; 158.25) and 215 (&gt; 158.25). Extreme outliers: only 215 (&gt; 178.5); 163 is an ordinary outlier since 163 &lt; 178.5.</p>
<p>(3) Each whisker ends at the farthest data value still INSIDE the fences: the two ends are 118 and 139 (not at the fence 158.25).</p>
<p>(4) 90th percentile: h = 0.9 × 13 = 11.7 → x<sub>(11)</sub> + 0.7 (x<sub>(12)</sub> − x<sub>(11)</sub>) = 163 + 0.7 × 52 = <strong>199.4</strong>. It lies between the two top observations, so the outlier 215 drags it up; with a small n a high percentile is hardly trustworthy (it needs a large n).</p>
<p>(5) Before: x̄ = 138.5, median = 130. After removing 163 and 215 (10 numbers left): x̄ = 1284/10 = <strong>128.4</strong>, median = (127 + 129)/2 = <strong>128</strong>. The mean moved 10.1, the median 2 — the mean is far more sensitive.</p>
<pre><code class="language-python">from statistics import mean, median

def qm(data, p):
    x = sorted(data)
    h = p * (len(x) + 1)
    k = int(h)
    return x[k - 1] + (h - k) * (x[k] - x[k - 1]) if k &lt; len(x) else x[-1]

# API response times in ms for 12 requests (made-up)
t = [131, 215, 124, 139, 118, 127, 163, 122, 135, 129, 126, 133]
x = sorted(t)
n = len(x)
print("sorted:", x)
for p in (0.25, 0.5, 0.75, 0.9):
    print(f"p = {p}: h = {p * (n + 1):.2f} -&gt; value = {qm(t, p):.4f}")
q1, q3 = qm(t, 0.25), qm(t, 0.75)
iqr = q3 - q1
lo, hi = q1 - 1.5 * iqr, q3 + 1.5 * iqr
lo3, hi3 = q1 - 3 * iqr, q3 + 3 * iqr
print("IQR =", iqr, " fences:", lo, hi, " extreme fences:", lo3, hi3)
print("outliers:", [v for v in x if v &lt; lo or v &gt; hi])
print("extreme outliers:", [v for v in x if v &lt; lo3 or v &gt; hi3])
print("whisker ends:", min(v for v in x if lo &lt;= v &lt;= hi), max(v for v in x if lo &lt;= v &lt;= hi))
print("mean =", round(mean(t), 4), " median =", median(t))
clean = [v for v in x if lo &lt;= v &lt;= hi]
print("without outliers: mean =", round(mean(clean), 4), " median =", median(clean))</code></pre>
<div class="out">sorted: [118, 122, 124, 126, 127, 129, 131, 133, 135, 139, 163, 215]
p = 0.25: h = 3.25 -&gt; value = 124.5000
p = 0.5: h = 6.50 -&gt; value = 130.0000
p = 0.75: h = 9.75 -&gt; value = 138.0000
p = 0.9: h = 11.70 -&gt; value = 199.4000
IQR = 13.5  fences: 104.25 158.25  extreme fences: 84.0 178.5
outliers: [163, 215]
extreme outliers: [215]
whisker ends: 118 139
mean = 138.5  median = 130.0
without outliers: mean = 128.4  median = 128.0</div>

<h3>Solution to Exercise 6</h3>
<p><strong>Recognise:</strong> "box plot", "five-number summary", "must be true" → lesson 5.5.</p>
<p>(a) Class A: IQR = 41 − 22 = <strong>19</strong>, range = 58 − 10 = <strong>48</strong>. Class B: IQR = 36 − 27 = <strong>9</strong>, range = 44 − 18 = <strong>26</strong>. Class A is clearly more spread out. Fences for A: 22 − 28.5 = −6.5 and 41 + 28.5 = 69.5 → min 10 and max 58 are inside → no outliers. Fences for B: 27 − 13.5 = 13.5 and 36 + 13.5 = 49.5 → min 18 and max 44 are inside → no outliers.<br>(i) <strong>True</strong>: above Q<sub>3</sub> = 41 there is about 25%. (ii) <strong>False</strong>: the median need not be in the data (for even n it is the midpoint of the two middle values). (iii) <strong>True</strong>: the box from Q<sub>1</sub> to Q<sub>3</sub> holds about 50%. (iv) <strong>True</strong>: IQR 9 &lt; 19 and range 26 &lt; 48.<br>Also: class A has the longer upper whisker (58 − 41 = 17 against 22 − 10 = 12 below) → slightly skewed towards high scores; class B is nearly symmetric (whiskers 9 and 8).</p>
<p>(b) n = 8, n + 1 = 9, sorted: 14, 17, 19, 22, 22, 22, 28, 31.<br>Q<sub>1</sub>: h = 2.25 → 17 + 0.25 × (19 − 17) = 17.5. Median: h = 4.5 → (22 + 22)/2 = 22. Q<sub>3</sub>: h = 6.75 → 22 + 0.75 × (28 − 22) = 26.5. Five numbers: 14, 17.5, 22, 26.5, 31 → answer <strong>(i)</strong>.<br>Why the others are wrong: (ii) 18 and 25 are the "half-and-half" method (median of each half) — another method, not Montgomery's; (iii) 18.5 and 23.5 are the "inclusive" method of Excel QUARTILE.INC / NumPy; (iv) 17 and 28 ROUND the position h (2.25 → 2, 6.75 → 7) without interpolating. If only one option matches some method, choose it; if two options match, choose by Montgomery.</p>
<pre><code class="language-python">from statistics import quantiles

def qm(data, p):
    x = sorted(data)
    h = p * (len(x) + 1)
    k = int(h)
    return x[k - 1] + (h - k) * (x[k] - x[k - 1]) if k &lt; len(x) else x[-1]

# (a) two classes, five-number summaries (min, Q1, median, Q3, max)
A = (10, 22, 30, 41, 58)
B = (18, 27, 31, 36, 44)
for name, s in (("A", A), ("B", B)):
    iqr = s[3] - s[1]
    print(name, "IQR =", iqr, " range =", s[4] - s[0], " fences:", s[1] - 1.5 * iqr, s[3] + 1.5 * iqr)
# (b) which box plot fits this data? n = 8
d = [14, 22, 19, 22, 31, 17, 22, 28]
x = sorted(d)
print("sorted:", x)
print("Montgomery:", (min(d), qm(d, 0.25), qm(d, 0.5), qm(d, 0.75), max(d)))
lower, upper = x[:4], x[4:]
print("half-half :", (min(d), (lower[1] + lower[2]) / 2, qm(d, 0.5), (upper[1] + upper[2]) / 2, max(d)))
print("Python exclusive:", quantiles(d, n=4), " inclusive:", quantiles(d, n=4, method="inclusive"))</code></pre>
<div class="out">A IQR = 19  range = 48  fences: -6.5 69.5
B IQR = 9  range = 26  fences: 13.5 49.5
sorted: [14, 17, 19, 22, 22, 22, 28, 31]
Montgomery: (14, 17.5, 22.0, 26.5, 31)
half-half : (14, 18.0, 22.0, 25.0, 31)
Python exclusive: [17.5, 22.0, 26.5]  inclusive: [18.5, 22.0, 23.5]</div>

<h3>Solution to Exercise 7</h3>
<p><strong>Recognise:</strong> "time sequence" + a request for a conclusion → lessons 5.4, 5.5.</p>
<p>(1) Σ = 1565 → x̄ = 1565 / 12 = <strong>130.4167</strong>. Sorted: 120, 121, 122, 125, 127, 128, 131, 133, 134, 138, 141, 145; the 6th and 7th are 128 and 131, so the median = <strong>129.5</strong>; s = <strong>8.0731</strong>.<br>Q<sub>1</sub>: h = 0.25 × 13 = 3.25 → 122 + 0.25 × 3 = <strong>122.75</strong>. Q<sub>3</sub>: h = 9.75 → 134 + 0.75 × 4 = <strong>137</strong>. IQR = 14.25; 1.5 × 14.25 = 21.375 → fences 101.375 and 158.375. Every value is inside → no outliers.</p>
<p>(2) First 6 weeks: x̄ = <strong>123.8333</strong>; last 6 weeks: x̄ = <strong>137</strong>. The value went up in 8 of 11 weekly steps. Every individual number is "normal", yet the whole series is climbing.</p>
<p>(3) Shuffle the order and the mean, median, Q<sub>1</sub>, Q<sub>3</sub> are exactly the same (they use only the VALUES, not the order); the histogram and the box plot are also identical. Only the time sequence plot shows the trend — Anscombe's message again: a numerical summary does not replace looking at the data.</p>
<p>(4) Sample conclusion: "There are no outliers but the response time is rising steadily: the mean of the last 6 weeks is about 13.2 ms higher than the first 6 (137 − 123.8333), and 8 of 11 weeks went up. Investigate the cause (more data, a memory leak, a new release) before it reaches the committed threshold."</p>
<pre><code class="language-python">from statistics import mean, median, stdev

def qm(data, p):
    x = sorted(data)
    h = p * (len(x) + 1)
    k = int(h)
    return x[k - 1] + (h - k) * (x[k] - x[k - 1]) if k &lt; len(x) else x[-1]

# weekly average response time (ms), weeks 1..12, in time order (made-up)
w = [120, 122, 121, 125, 128, 127, 131, 134, 133, 138, 141, 145]
n = len(w)
print("mean =", round(mean(w), 4), " median =", median(w), " s =", round(stdev(w), 4))
q1, q3 = qm(w, 0.25), qm(w, 0.75)
iqr = q3 - q1
print("Q1 =", q1, " Q3 =", q3, " IQR =", iqr, " fences:", q1 - 1.5 * iqr, q3 + 1.5 * iqr)
print("outliers:", [v for v in w if v &lt; q1 - 1.5 * iqr or v &gt; q3 + 1.5 * iqr])
print("first 6 weeks: mean =", round(mean(w[:6]), 4), "  last 6 weeks: mean =", round(mean(w[6:]), 4))
print("week-to-week changes:", [w[i + 1] - w[i] for i in range(n - 1)])
print("weeks that went UP:", sum(1 for i in range(n - 1) if w[i + 1] &gt; w[i]), "of", n - 1)
for t, v in enumerate(w, 1):
    print(f"week {t:&gt;2} {v:&gt;3} " + "*" * ((v - 115) // 2))
# the SAME numbers shuffled: summary and box plot are identical, the time plot is not
w2 = [133, 120, 145, 127, 138, 122, 141, 125, 131, 134, 121, 128]
print("shuffled: mean =", round(mean(w2), 4), " median =", median(w2), " Q1 =", qm(w2, 0.25), " Q3 =", qm(w2, 0.75))</code></pre>
<div class="out">mean = 130.4167  median = 129.5  s = 8.0731
Q1 = 122.75  Q3 = 137.0  IQR = 14.25  fences: 101.375 158.375
outliers: []
first 6 weeks: mean = 123.8333   last 6 weeks: mean = 137
week-to-week changes: [2, -1, 4, 3, -1, 4, 3, -1, 5, 3, 4]
weeks that went UP: 8 of 11
week  1 120 **
week  2 122 ***
week  3 121 ***
week  4 125 *****
week  5 128 ******
week  6 127 ******
week  7 131 ********
week  8 134 *********
week  9 133 *********
week 10 138 ***********
week 11 141 *************
week 12 145 ***************
shuffled: mean = 130.4167  median = 129.5  Q1 = 122.75  Q3 = 137.0</div>

<h3>Solution to Exercise 8</h3>
<p><strong>Recognise:</strong> sample mean/standard deviation → s divides by n − 1; "quartile", "IQR", "1.5 × IQR rule", "extreme outlier" → lesson 5.5; seconds, 2 minutes longer → the transformation y = a·x + b.</p>
<p>(a) Σ = 63.8; x̄ = 63.8 / 15 = <strong>4.2533</strong> minutes; s = <strong>1.6805</strong> minutes.<br>(b) Sorted: 2.5, 2.8, 3.1, 3.2, 3.3, 3.6, 3.8, 3.9, 4.1, 4.2, 4.4, 4.8, 5.0, 5.6, 9.5. n + 1 = 16: h = 4, 8, 12 → Q<sub>1</sub> = <strong>3.2</strong>, median = <strong>3.9</strong>, Q<sub>3</sub> = <strong>4.8</strong>; IQR = 4.8 − 3.2 = <strong>1.6</strong>.<br>(c) 1.5 × 1.6 = 2.4 → lower fence 0.8, upper fence 7.2. 9.5 &gt; 7.2 → <strong>9.5 is an outlier</strong>. Extreme fence: 3 × 1.6 = 4.8 → 4.8 + 4.8 = 9.6; 9.5 &lt; 9.6, so it is <strong>not an extreme outlier</strong> — it misses the fence by only 0.1. Trap: seeing "9.5 is far from everything" and answering "extreme" without computing.<br>(d) Remove 9.5 (n = 14): x̄ = 54.3 / 14 = <strong>3.8786</strong> (down 0.3748), s = 0.879; median = (3.8 + 3.9)/2 = <strong>3.85</strong> (down 0.05). The mean changes far more (0.3748 against 0.05) because every number contributes to the sum, while the median depends only on the middle values.<br>(e) y = 60x: ȳ = 60 × 4.2533 = <strong>255.2</strong> seconds; s<sub>y</sub> = 60 × 1.6805 = <strong>100.83</strong> seconds.<br>(f) y = x + 2: the mean goes up by 2 → <strong>6.2533</strong>; the standard deviation is <strong>unchanged at 1.6805</strong>.</p>
<pre><code class="language-python">from statistics import mean, median, stdev

def qm(data, p):
    x = sorted(data)
    h = p * (len(x) + 1)
    k = int(h)
    return x[k - 1] + (h - k) * (x[k] - x[k - 1]) if k &lt; len(x) else x[-1]

w = [3.8, 2.5, 9.5, 4.1, 3.2, 5.6, 3.6, 2.8, 4.4, 3.3, 4.8, 3.1, 3.9, 5.0, 4.2]   # minutes
n = len(w)
x = sorted(w)
print("sorted:", x)
print("(a) n =", n, " mean =", round(mean(w), 4), " s =", round(stdev(w), 4))
q1, q2, q3 = qm(w, 0.25), qm(w, 0.5), qm(w, 0.75)
iqr = round(q3 - q1, 4)
print("(b) Q1 =", q1, " median =", q2, " Q3 =", q3, " IQR =", iqr)
print("(c) fences:", round(q1 - 1.5 * iqr, 4), round(q3 + 1.5 * iqr, 4), " extreme fences:", round(q1 - 3 * iqr, 4), round(q3 + 3 * iqr, 4))
print("    outliers:", [v for v in x if v &gt; q3 + 1.5 * iqr or v &lt; q1 - 1.5 * iqr])
print("    extreme outliers:", [v for v in x if v &gt; q3 + 3 * iqr or v &lt; q1 - 3 * iqr])
c = [v for v in x if v &lt;= q3 + 1.5 * iqr]
print("(d) without the outlier: n =", len(c), " mean =", round(mean(c), 4), " s =", round(stdev(c), 4), " median =", round(median(c), 4))
sec = [60 * v for v in w]
print("(d) change: mean", round(mean(w) - mean(c), 4), " median", round(median(w) - median(c), 4))
print("(e) in seconds: mean =", round(mean(sec), 2), " s =", round(stdev(sec), 2), " median =", round(median(sec), 2))
print("    new waits: mean + 2 min =", round(mean([v + 2 for v in w]), 4), " s =", round(stdev([v + 2 for v in w]), 4))</code></pre>
<div class="out">sorted: [2.5, 2.8, 3.1, 3.2, 3.3, 3.6, 3.8, 3.9, 4.1, 4.2, 4.4, 4.8, 5.0, 5.6, 9.5]
(a) n = 15  mean = 4.2533  s = 1.6805
(b) Q1 = 3.2  median = 3.9  Q3 = 4.8  IQR = 1.6
(c) fences: 0.8 7.2  extreme fences: -1.6 9.6
    outliers: [9.5]
    extreme outliers: []
(d) without the outlier: n = 14  mean = 3.8786  s = 0.879  median = 3.85
(d) change: mean 0.3748  median 0.05
(e) in seconds: mean = 255.2  s = 100.83  median = 234.0
    new waits: mean + 2 min = 6.2533  s = 1.6805</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "far" does not mean "extreme".</strong> An outlier (beyond the 1.5·IQR fence) and an extreme outlier (beyond the 3·IQR fence) are two different thresholds; in Exercise 5, 215 is extreme but 163 is only ordinary, and in Exercise 8, 9.5 is only ordinary. Always compute both fences from Q<sub>1</sub> and Q<sub>3</sub> (not from x̄ or from the maximum), and remember the fence is Q ± 1.5·IQR, not Q ± 1.5.</p></div>

<h3>🐍 Cross-check by Monte Carlo simulation</h3>
<p>Three claims of the chapter that a formula alone does not make convincing, so we let the machine try tens of thousands of times (fixed random.seed so the run repeats exactly): (a) why s² divides by n − 1; (b) the 1.5·IQR rule attaches the label "outlier" even to perfectly clean data; (c) how far one mistyped value moves the mean compared with the median.</p>
<pre><code class="language-python">import random
from statistics import mean, median, NormalDist

random.seed(2026)

def qm(data, p):
    x = sorted(data)
    h = p * (len(x) + 1)
    k = int(h)
    return x[k - 1] + (h - k) * (x[k] - x[k - 1]) if k &lt; len(x) else x[-1]

# (a) why n - 1: population N(50, 10^2) has variance 100; samples of size 5
T = 20000
by_n, by_n1 = 0.0, 0.0
for _ in range(T):
    s = [random.gauss(50, 10) for _ in range(5)]
    m = sum(s) / 5
    ss = sum((v - m) ** 2 for v in s)
    by_n += ss / 5
    by_n1 += ss / 4
print("(a) true variance = 100")
print("    average of SS / n       =", round(by_n / T, 2))
print("    average of SS / (n - 1) =", round(by_n1 / T, 2))

# (b) clean normal data still gets 'outliers' from the 1.5 IQR rule
for n in (20, 100):
    flagged_points, flagged_samples = 0, 0
    R = 4000
    for _ in range(R):
        s = [random.gauss(0, 1) for _ in range(n)]
        q1, q3 = qm(s, 0.25), qm(s, 0.75)
        i = q3 - q1
        k = sum(1 for v in s if v &lt; q1 - 1.5 * i or v &gt; q3 + 1.5 * i)
        flagged_points += k
        flagged_samples += k &gt; 0
    print(f"(b) n = {n:&gt;3}: share of points flagged = {flagged_points / (R * n):.4f}   samples with at least one flag = {flagged_samples / R:.4f}")
print("    theory for one point on the normal curve (two-sided):", round(2 * (1 - NormalDist().cdf(2.698)), 4))

# (c) one wild value (typing slip) in a sample of 11 response times, true mean 100
shift_mean, shift_median = 0.0, 0.0
R = 20000
for _ in range(R):
    s = [random.gauss(100, 15) for _ in range(11)]
    t = s[:]
    t[0] = 1000
    shift_mean += abs(mean(t) - mean(s))
    shift_median += abs(median(t) - median(s))
print("(c) one value replaced by 1000 in a sample of 11:")
print("    average move of the mean   =", round(shift_mean / R, 2))
print("    average move of the median =", round(shift_median / R, 2))</code></pre>
<div class="out">(a) true variance = 100
    average of SS / n       = 79.38
    average of SS / (n - 1) = 99.23
(b) n =  20: share of points flagged = 0.0120   samples with at least one flag = 0.1770
(b) n = 100: share of points flagged = 0.0086   samples with at least one flag = 0.4973
    theory for one point on the normal curve (two-sided): 0.007
(c) one value replaced by 1000 in a sample of 11:
    average move of the mean   = 81.8
    average move of the median = 1.82</div>
<p>Reading the result. (a) The true variance is 100: dividing by n gives about 79 on average (about one fifth too low when n = 5, exactly (n − 1)/n × 100 = 80), dividing by n − 1 gives about 99, that is, unbiased. (b) Perfectly clean normal data still get about 0.9–1.2% of points labelled and, with n = 100, nearly half of the samples contain at least one "outlier": the label means "worth a second look", never "wrong". (c) Replace one value by 1000 in a sample of 11: the mean moves 81.8 on average (exactly (1000 − 100)/11), while the median moves only about 1.82.</p>

<h3>🚀 Stretch challenge</h3>
<p>(Beyond the syllabus, not examined.) The shortcut s² = (Σx² − (Σx)²/n)/(n − 1) is right algebraically, but on a machine with large, close-together numbers it can lose every digit. Try three methods on two lists with the same width (true variance 30): the small list 4, 7, 13, 16 and the same list plus 10<sup>9</sup>. Welford's one-pass algorithm updates the mean and the sum of squared deviations observation by observation, so it does not suffer. If you work with logs or measurements with a very large "baseline", this is why libraries use this method.</p>
<pre><code class="language-python">from statistics import mean, variance

# Challenge: the shortcut formula versus a numerically safe one-pass method (Welford)
def shortcut(x):
    n = len(x)
    return (sum(v * v for v in x) - sum(x) ** 2 / n) / (n - 1)

def welford(x):
    m, ss, k = 0.0, 0.0, 0
    for v in x:
        k += 1
        d = v - m
        m += d / k
        ss += d * (v - m)
    return ss / (k - 1)

small = [4, 7, 13, 16]
big = [10 ** 9 + v for v in small]            # same spread, huge offset
print("true variance of both lists = 30")
print("small offset: shortcut =", shortcut(small), " welford =", welford(small), " statistics.variance =", variance(small))
print("huge offset : shortcut =", shortcut(big), " welford =", welford(big), " statistics.variance =", variance(big))
print("fix by hand: subtract any constant first, e.g. the first value:", shortcut([v - big[0] for v in big]))</code></pre>
<div class="out">true variance of both lists = 30
small offset: shortcut = 30.0  welford = 30.0  statistics.variance = 30
huge offset : shortcut = 0.0  welford = 30.0  statistics.variance = 30
fix by hand: subtract any constant first, e.g. the first value: 30.0</div>
<p>The hand cure: subtract a constant (for example the first value) from every number before computing — the variance does not change under a shift (Exercise 2c), but the numbers become small.</p>

<h3>🎯 From exercises to the exam room</h3>
<p><strong>(a) The Chapter 5 question types in the PT and FE</strong> (described qualitatively, drawn from real exams): the median of a short list (even and odd n) · the mode of a list or of a frequency table · the sample mean and variance of a few numbers (distractors: divide by n, or the standard deviation instead of the variance) · reading a stem-and-leaf diagram: list the values of one stem, find the mean and median, find Q<sub>3</sub> · choosing the correct frequency table among three (counts, percentages, cumulative) · the concept question "second quartile = 50th percentile = median" · "how many statements about the box plot are correct" (no number must be in the data set) · choosing the right box plot for a small dataset by computing the five-number summary.</p>
<p><strong>(b) Six exam-style multiple-choice questions</strong> (numbers differ from the real exams; every answer is checked by program 12 below):</p>
<p><strong>Question 1.</strong> The numbers of bugs found in 8 code reviews are 6, 2, 9, 4, 4, 7, 1, 5. The sample median is ______. A. 4 · B. 4.5 · C. 5 · D. 4.75<br><strong>Answer B.</strong> Sorted: 1, 2, 4, 4, 5, 6, 7, 9; n = 8 is even → the mean of the 4th and 5th numbers = (4 + 5)/2 = 4.5. Why the wrong ones tempt: A = 4 is the mode (and the 4th number); C = 5 is the 5th number — forgetting to average the two middle values; D = 4.75 is the MEAN (38/8), confusing mean with median.</p>
<p><strong>Question 2.</strong> A sample consists of 5, 9, 7, 11, 8. Find the sample mean and sample variance. A. 8 and 4 · B. 8 and 5 · C. 8 and 2.2361 · D. 8 and 20<br><strong>Answer B.</strong> x̄ = 40/5 = 8; Σ(x − x̄)² = 9 + 1 + 1 + 9 + 0 = 20; s² = 20/(5 − 1) = 5. A = 20/5 = 4 is the POPULATION variance (divide by n); C = √5 is the standard deviation; D = 20 is the sum of squares, not yet divided.</p>
<p><strong>Question 3.</strong> For the data 20, 22, 23, 25, 26, 27, 29, 31, 38, 45, how many values are outliers by the 1.5 × IQR rule? A. 0 · B. 1 · C. 2 · D. 3<br><strong>Answer A.</strong> n = 10, n + 1 = 11. Q<sub>1</sub>: h = 2.75 → 22 + 0.75 × 1 = 22.75. Q<sub>3</sub>: h = 8.25 → 31 + 0.25 × 7 = 32.75. IQR = 10; fences: 22.75 − 15 = 7.75 and 32.75 + 15 = 47.75. Every value is inside → 0 outliers. B tempts because 45 "looks far"; C appears if you use Q<sub>3</sub> + 1.5 = 34.25 (forgetting to multiply by the IQR) and label 38 and 45; D has no logic behind it — it is a filler option.</p>
<p><strong>Question 4.</strong> A student's score is at the third quartile of a class of 40 students. About how many students scored at or above her score? A. 10 · B. 30 · C. 20 · D. 3<br><strong>Answer A.</strong> At Q<sub>3</sub> about 75% of the data are ≤ it and about 25% are ≥ it: 0.25 × 40 = 10. B = 30 is the number of classmates below her; C = 20 confuses it with the median; D = 3 reads "third quartile" as "3 people".</p>
<p><strong>Question 5.</strong> The response times (ms) are 52, 47, 61, 55, 49, 58, 66, 50, 53, 60. Using the textbook method, find the third quartile Q<sub>3</sub>. A. 59 · B. 59.5 · C. 60.25 · D. 61<br><strong>Answer C.</strong> Sorted: 47, 49, 50, 52, 53, 55, 58, 60, 61, 66; h = 0.75 × 11 = 8.25 → x<sub>(8)</sub> + 0.25 (x<sub>(9)</sub> − x<sub>(8)</sub>) = 60 + 0.25 × 1 = 60.25. A = 59 uses n·p = 7.5 (the mean of the 7th and 8th numbers); B = 59.5 is Excel's "inclusive" QUARTILE.INC method; D = 61 rounds h = 8.25 up to 9. All three distractors are the answers of a common mistake.</p>
<p><strong>Question 6.</strong> The temperature of a server room has sample mean 20 °C and sample standard deviation 3 °C. In degrees Fahrenheit (F = 1.8C + 32) the sample mean and standard deviation are A. 68 and 37.4 · B. 68 and 5.4 · C. 36 and 5.4 · D. 68 and 9.72<br><strong>Answer B.</strong> Mean: 1.8 × 20 + 32 = 68. Standard deviation: |1.8| × 3 = 5.4 (the + 32 does not affect the width). A wrongly adds 32 to s (37.4); C forgets the +32 in the mean (36); D multiplies the standard deviation by 1.8² (9.72) — only the variance is multiplied by a².</p>
<pre><code class="language-python">from statistics import mean, median, variance, stdev, pvariance

def qm(data, p):
    x = sorted(data)
    h = p * (len(x) + 1)
    k = int(h)
    return x[k - 1] + (h - k) * (x[k] - x[k - 1]) if k &lt; len(x) else x[-1]

# Q1: median of 8 values
d = [6, 2, 9, 4, 4, 7, 1, 5]
print("Q1: sorted", sorted(d), " median =", median(d), " mean =", mean(d), " (A 4, B 4.5, C 5, D 4.75)")
# Q2: mean and sample variance
d = [5, 9, 7, 11, 8]
print("Q2: mean =", mean(d), " s^2 =", variance(d), " pvariance =", pvariance(d), " s =", round(stdev(d), 4), " SS =", sum((v - mean(d)) ** 2 for v in d))
# Q3: how many outliers
d = [20, 22, 23, 25, 26, 27, 29, 31, 38, 45]
q1, q3 = qm(d, 0.25), qm(d, 0.75)
iqr = q3 - q1
print("Q3: Q1 =", q1, " Q3 =", q3, " IQR =", iqr, " fences:", q1 - 1.5 * iqr, q3 + 1.5 * iqr, " outliers:", [v for v in d if v &lt; q1 - 1.5 * iqr or v &gt; q3 + 1.5 * iqr])
print("    wrong rule Q3 + 1.5 =", q3 + 1.5, "-&gt; flags", [v for v in d if v &gt; q3 + 1.5])
# Q4: a class of 40 students, third quartile
print("Q4: about", 0.25 * 40, "students at or above Q3")
# Q5: third quartile, n = 10
d = [52, 47, 61, 55, 49, 58, 66, 50, 53, 60]
x = sorted(d)
h = 0.75 * (len(x) + 1)
print("Q5: sorted", x, " h =", h, " Q3 =", qm(d, 0.75), " round up -&gt;", x[int(h)], " n*p =", 0.75 * len(x), "-&gt; avg of x7,x8 =", (x[6] + x[7]) / 2, " inclusive =", x[6] + 0.75 * (x[7] - x[6]))
# Q6: temperature conversion
m, s = 20, 3
print("Q6: mean_F =", 1.8 * m + 32, " s_F =", 1.8 * s, " (wrong: 1.8*s + 32 =", 1.8 * s + 32, ", 1.8^2*s =", round(1.8 ** 2 * s, 2), ", mean without +32 =", 1.8 * m, ")")</code></pre>
<div class="out">Q1: sorted [1, 2, 4, 4, 5, 6, 7, 9]  median = 4.5  mean = 4.75  (A 4, B 4.5, C 5, D 4.75)
Q2: mean = 8  s^2 = 5  pvariance = 4  s = 2.2361  SS = 20
Q3: Q1 = 22.75  Q3 = 32.75  IQR = 10.0  fences: 7.75 47.75  outliers: []
    wrong rule Q3 + 1.5 = 34.25 -&gt; flags [38, 45]
Q4: about 10.0 students at or above Q3
Q5: sorted [47, 49, 50, 52, 53, 55, 58, 60, 61, 66]  h = 8.25  Q3 = 60.25  round up -&gt; 61  n*p = 7.5 -&gt; avg of x7,x8 = 59.0  inclusive = 59.5
Q6: mean_F = 68.0  s_F = 5.4  (wrong: 1.8*s + 32 = 37.4 , 1.8^2*s = 9.72 , mean without +32 = 36.0 )</div>
<p><strong>(c) Quick tricks and self-checks.</strong> Short list: sort it at once and number 1, 2, 3… above the values before looking for a position. x̄ must lie between min and max; s ≥ 0 and is usually smaller than the range; Q<sub>1</sub> ≤ median ≤ Q<sub>3</sub>; with even n the median is the midpoint of the two middle values, so it may not be in the data. If your number is half a unit away from the nearest option, try the "half-and-half" and then the inclusive method and pick the option closest to the Montgomery result. On a handheld calculator in statistics mode, distinguish the key σ<sub>n</sub> (divides by n) from s or σ<sub>n−1</sub> (divides by n − 1) — test with 1, 2, 3, 4, 5: s = 1.5811.</p>
<p><strong>(d) Frequent traps:</strong> forgetting to sort; counting positions from 0; using n·p instead of (n + 1)·p; dividing by n when the problem says "sample"; using Q ± 1.5 instead of Q ± 1.5·IQR; saying "outlier" when the answer needs "extreme"; trusting the mean on two-cluster data; dropping the empty stem in a stem-and-leaf diagram; confusing "the box holds 25%" (it holds 50%).</p>

<h3>How companies do it</h3>
<p>Every week the operations team looks at the API response-time report. Beginners look at the mean; experienced people look at the median and the percentiles p90, p95, p99, because the experience of the "slowest users" is what makes them leave. The code below simulates 500 requests (assumed numbers, right-skewed like real latencies) and shows that a system can have "mean 112 ms" while some requests are twice or three times slower.</p>
<pre><code class="language-python">import random
from statistics import mean, median, quantiles

random.seed(2931)
# SIMULATED API latencies (ms): most requests fast, a few slow (right-skewed), 500 requests
lat = [round(random.lognormvariate(4.6, 0.5)) for _ in range(500)]
q = quantiles(lat, n=100)
print("n =", len(lat), " mean =", round(mean(lat), 1), " median =", median(lat))
print("p90 =", round(q[89], 1), " p95 =", round(q[94], 1), " p99 =", round(q[98], 1), " max =", max(lat))
slow = sum(1 for v in lat if v &gt; 300)
print("requests slower than 300 ms:", slow, "=", round(slow / len(lat), 4))
print("share of requests below the MEAN:", round(sum(1 for v in lat if v &lt; mean(lat)) / len(lat), 4))</code></pre>
<div class="out">n = 500  mean = 112.1  median = 101.0
p90 = 187.0  p95 = 221.8  p99 = 298.9  max = 431
requests slower than 300 ms: 4 = 0.008
share of requests below the MEAN: 0.596</div>
<p>Real tools: Excel (QUARTILE.EXC for Montgomery's method, QUARTILE.INC for the inclusive method); Python (statistics.quantiles, or pandas describe once installed); SQL (PostgreSQL has percentile_cont for the median and p95; it interpolates in the inclusive style, so it can differ slightly from a hand calculation by Montgomery). The key point: know which method your tool uses and never mix two methods in one report. Investigate outliers before deleting them: an unusually slow request is often exactly the bug you need to fix. For data with a time order (errors per hour, response time per week), always draw the time sequence before writing "the mean is …".</p>
<p>To go deeper: the Statistics &amp; Data Science course, lesson <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-2-1-thong-ke-mo-ta">2.1 — outlier-resistant descriptive statistics</a> (median, IQR, MAD, trimmed mean) and lesson <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-2-2-phan-phoi-ngoai-le">2.2 — distributions, skew and outliers</a>.</p>

<h3>What the interviewer will ask</h3>
<ul>
<li><strong>"For a response-time report, mean or p95?"</strong> — Both, in different roles: the mean is dragged by a few extremely slow requests and hides the bad experience; p95 (or p99) says how slow the slowest 5% of requests are. Time data are usually right-skewed, so the median and percentiles are the main pair; you need a large enough n for a high percentile to mean anything.</li>
<li><strong>"The mean is 200 ms but the median is 90 ms — what does that tell you?"</strong> — A strongly right-skewed distribution: most requests are fast but a few very slow ones pull the mean up. What to do: look at the histogram, p95/p99, and investigate the group of slow requests.</li>
<li><strong>"Should you delete outliers?"</strong> — Not just because they make the chart ugly. Check the source (typing error, broken sensor); if it is genuine rare data, keep and study it; report both results, with and without it.</li>
</ul>

<h3>★ Advanced / beyond the syllabus (not examined)</h3>
<p>Beyond the syllabus, so read it for interest: (1) The Welford algorithm in the Stretch challenge computes the variance in one pass for endless data streams (logs, sensors) without keeping the whole list. (2) With outliers present, data people use "robust" measures such as the median absolute deviation (MAD) and the trimmed mean (drop a few percent from both ends, then average) — the Statistics &amp; Data Science course lesson 2.1 teaches both. (3) The number of histogram classes has other rules besides √n, for example Sturges' rule and Freedman–Diaconis (which uses the IQR); the MAS291 exam uses √n and the width w ≥ (max − min)/k. (4) Anscombe's four datasets (1973) and Tukey's book Exploratory Data Analysis (1977, which popularised the box plot) are two milestones of the idea "draw the data before you trust the numbers".</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>Data: the waiting times (minutes, made-up numbers) of 7 students at the dormitory laundry machine: 12, 8, 15, 9, 30, 11, 10. On paper, sort and find x̄, the median and s (divide by n − 1).</li><li>Find Q<sub>1</sub> and Q<sub>3</sub> with h = p(n + 1) (n = 7, so h is a whole number), the IQR and both 1.5·IQR fences; find the outlier and decide whether it is an extreme outlier.</li><li>Run the program below and compare every number.</li><li>Write one sentence: should you report the "typical waiting time" with the mean or the median, and why?</li></ol><p><strong>Done when:</strong> you have x̄ = 13.5714, median = 11, s = 7.5907, Q<sub>1</sub> = 9, Q<sub>3</sub> = 15, IQR = 6, fences 0 and 24, the only outlier is 30 and it is NOT an extreme outlier (the upper extreme fence is 33).</p></div>
<pre><code class="language-python">from statistics import mean, median, stdev

def qm(data, p):
    x = sorted(data)
    h = p * (len(x) + 1)
    k = int(h)
    return x[k - 1] + (h - k) * (x[k] - x[k - 1]) if k &lt; len(x) else x[-1]

w = [12, 8, 15, 9, 30, 11, 10]          # waiting minutes at the dorm laundry, 7 students (made-up)
x = sorted(w)
n = len(x)
print("sorted:", x, " n =", n)
print("mean =", round(mean(w), 4), " median =", median(w), " s =", round(stdev(w), 4))
q1, q3 = qm(w, 0.25), qm(w, 0.75)
iqr = q3 - q1
print("Q1 =", q1, " Q3 =", q3, " IQR =", iqr, " fences:", q1 - 1.5 * iqr, q3 + 1.5 * iqr, " extreme fences:", q1 - 3 * iqr, q3 + 3 * iqr)
print("outliers:", [v for v in w if v &lt; q1 - 1.5 * iqr or v &gt; q3 + 1.5 * iqr])</code></pre>
<div class="out">sorted: [8, 9, 10, 11, 12, 15, 30]  n = 7
mean = 13.5714  median = 11  s = 7.5907
Q1 = 9.0  Q3 = 15.0  IQR = 6.0  fences: 0.0 24.0  extreme fences: -9.0 33.0
outliers: [30]</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">sample mean x̄</span><span class="v">The sum of the observations divided by n; the "balance point" of the data, sensitive to outliers.</span></div>
<div class="kv"><span class="k">sample variance s²</span><span class="v">Σ(x − x̄)² divided by n − 1; s is its square root, in the same unit as the data.</span></div>
<div class="kv"><span class="k">median / mode</span><span class="v">The middle value after sorting / the most frequent value.</span></div>
<div class="kv"><span class="k">quartile, percentile</span><span class="v">Q<sub>1</sub>, Q<sub>2</sub>, Q<sub>3</sub> split the data into four nearly equal parts; position h = p(n + 1) by Montgomery.</span></div>
<div class="kv"><span class="k">IQR (interquartile range)</span><span class="v">Q<sub>3</sub> − Q<sub>1</sub>: the width of the middle 50% of the data.</span></div>
<div class="kv"><span class="k">outlier, extreme outlier</span><span class="v">Beyond the fence Q ± 1.5·IQR; beyond the fence Q ± 3·IQR. A point "worth a second look", not necessarily an error.</span></div>
<div class="kv"><span class="k">stem-and-leaf, histogram</span><span class="v">Two ways to draw a distribution; stem-and-leaf keeps the values, a histogram groups them into classes [a, b).</span></div>
<div class="kv"><span class="k">time sequence plot</span><span class="v">Values drawn in time order to show trends and cycles that summaries cannot show.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Work in five steps: note n and the keywords, sort, choose the formula, substitute line by line, sanity-check and run Python.</li>
<li>For a sample, s² divides by n − 1; under y = a·x + b the mean becomes ȳ = a·x̄ + b and s<sub>y</sub> = |a|·s<sub>x</sub>; shifting does not change the width.</li>
<li>The percentile position by Montgomery is h = p(n + 1), then interpolate; the outlier fences are Q ± 1.5·IQR (extreme: 3·IQR).</li>
<li>The mean is sensitive to outliers while the median and the IQR are not; with two clusters the "centre" falls in the empty gap.</li>
<li>Numerical summaries and box plots do not know the time order: data over time need a time sequence plot.</li>
<li>Milestone 4: numerical summary + frequency table + box plot + outlier hunt (with row indices, both results reported) + a one-page docs/milestone-4.md.</li>
</ul>

<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-7-quiz"><span class="lc-ico">📝</span><span class="lc-body"><span class="lc-title">Lesson 5.7 — Chapter 5 quiz (8 questions)</span><span class="lc-sub">Take it right after this lesson to see whether Chapter 5 has stuck.</span></span></a>
<a class="link-card" href="/exam?course=MAS291"><span class="lc-ico">🎯</span><span class="lc-body"><span class="lc-title">MAS291 exam room</span><span class="lc-sub">Practise real PT/FE questions under a time limit.</span></span></a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Python — the statistics module</span><span class="lc-sub">mean, median, variance, stdev, pvariance, quantiles: know which function divides by n and which by n − 1.</span></span></a>
<a class="link-card" href="https://www.itl.nist.gov/div898/handbook/eda/section3/boxplot.htm" target="_blank" rel="noopener"><span class="lc-ico">📦</span><span class="lc-body"><span class="lc-title">NIST e-Handbook — Box plot</span><span class="lc-sub">How to construct and read a box plot, with real examples.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 5 · Bài 5.6 · 🧪 Bài tập + 🛠 Mốc dự án 4 · Montgomery mục 6.1–6.5 — FLM buổi 27–30</span>
<h2>Tám bài tập gom cả chương 5 lại — và mốc dự án thứ tư: nhìn thấu bộ dữ liệu của bạn trước khi suy luận</h2>
<p class="lead">Ba bài dạy trước cho bạn bộ đồ nghề của thống kê mô tả: tóm tắt bằng số, vẽ bằng chữ, và đọc hộp-râu. Bài này bắt bạn dùng chúng CÙNG LÚC như đề thật: tám bài tập tăng dần độ khó (có bài đề tiếng Anh dài), bảng chấm điểm, lời giải từng bước kèm Python chạy thật — rồi Mốc dự án 4, nơi bạn "khám sức khoẻ" cho bộ dữ liệu Computer Project của mình.</p>
<p><strong>Phần này ứng với:</strong> Montgomery &amp; Runger mục 6.1–6.5 (tóm tắt số, thân-lá, bảng tần số và histogram, box plot, biểu đồ chuỗi thời gian) — FLM buổi 27–30, CLO5. Số mục của web lệch một chút so với giáo trình: bài web 5.3 = Montgomery 6.1; bài 5.4 = Montgomery 6.2, 6.3 và 6.5; bài 5.5 = Montgomery 6.4 (nếu sách của bạn đánh số lệch, hãy tìm theo TÊN mục). Đây là bài luyện cho Assignment 2 (Chương 4, 6, 7 của Montgomery; phần làm ở nhà không quá 50% điểm, phần trên lớp ít nhất 50%) và cho Progress Test 2 (15 câu / 30 phút, buổi 34). Ký hiệu theo Montgomery: x̄ (đọc "x gạch"), s², s, x<sub>(i)</sub> (số thứ i sau khi sắp xếp), Q<sub>1</sub>, Q<sub>3</sub>, IQR.</p>
<p>Học xong bài này bạn làm được: (1) nhìn một danh sách số và nói đúng ngay "tâm ở đâu, rộng cỡ nào, có điểm lạ không, có xu hướng theo thời gian không"; (2) làm đúng và nhanh mọi dạng câu chương 5 trong PT và FE; (3) nộp Mốc dự án 4 với bộ dữ liệu của chính bạn.</p>

<h3>0. Cách làm một bài thống kê mô tả — năm bước, không bỏ bước nào</h3>
<p>Ở chương 5, điểm không mất vì phép tính khó mà vì ba chuyện nhỏ: quên SẮP XẾP trước khi tìm trung vị/tứ phân vị, chia cho n thay vì n − 1, và nhìn con số mà không nhìn hình. Hãy tập một thói quen cố định:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Gạch từ khoá, ghi n</span><span class="lz-d">Đếm số quan sát n. Đề nói "sample" (mẫu) hay "population" (tổng thể)? Hỏi tâm, độ phân tán, vị trí, hay ngoại lai?</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Sắp xếp tăng dần</span><span class="lz-d">Mọi thứ về vị trí (trung vị, Q<sub>1</sub>, Q<sub>3</sub>, thân-lá) cần dãy đã xếp. Viết lại dãy, đếm lại n.</span></div><div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chọn công thức</span><span class="lz-d">Tâm: x̄ hoặc trung vị. Phân tán: s (n − 1) hoặc IQR. Vị trí: h = p(n + 1) rồi nội suy.</span></div><div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Thay số từng dòng</span><span class="lz-d">Mỗi bước một dòng. Làm tròn ở bước cuối (thường 4 chữ số thập phân), không làm tròn giữa chừng.</span></div><div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Kiểm độ lớn rồi chạy Python</span><span class="lz-d">x̄ nằm giữa min và max? s ≥ 0? Q<sub>1</sub> ≤ trung vị ≤ Q<sub>3</sub>? Số khớp Python mới yên tâm.</span></div></div>

<h3>Từ khoá tiếng Anh trong đề — gặp là biết dạng bài</h3>
<p>Đề MAS291 viết bằng tiếng Anh. Học hai cột đầu của bảng này là bạn nhận ra gần hết dạng câu chương 5.</p>
<table><thead><tr><th>Từ khoá trong đề</th><th>Nghĩa tiếng Việt</th><th>Báo hiệu điều gì</th></tr></thead><tbody>
<tr><td>sample mean / sample variance / sample standard deviation</td><td>trung bình mẫu / phương sai mẫu / độ lệch chuẩn mẫu</td><td>s² chia cho n − 1 (hàm statistics.variance, stdev)</td></tr>
<tr><td>population variance</td><td>phương sai tổng thể</td><td>chia cho N (hàm pvariance) — chỉ khi đề nói rõ "population" hoặc đã có TOÀN BỘ dữ liệu</td></tr>
<tr><td>median / mode / range</td><td>trung vị / yếu vị (giá trị xuất hiện nhiều nhất) / khoảng biến thiên</td><td>median: sắp xếp, lấy giữa; mode: đếm tần số, KHÔNG phải tần số lớn nhất mà là GIÁ TRỊ có tần số lớn nhất; range = max − min</td></tr>
<tr><td>stem-and-leaf diagram</td><td>biểu đồ thân-lá</td><td>đọc ngược ra dữ liệu; chú ý "stem = tens digit" (thân là chữ số hàng chục) và thân rỗng ở giữa</td></tr>
<tr><td>frequency distribution / relative / cumulative frequency</td><td>bảng tần số / tần số tương đối / tần số tích luỹ</td><td>đếm theo lớp [a, b); tương đối = f/n; tích luỹ = cộng dồn ("at most" = tích luỹ)</td></tr>
<tr><td>first / third quartile, percentile, interquartile range (IQR)</td><td>tứ phân vị thứ nhất / thứ ba, phân vị, khoảng tứ phân vị</td><td>h = p(n + 1), nội suy; "second quartile" = "50th percentile" = median</td></tr>
<tr><td>box plot, five-number summary</td><td>biểu đồ hộp-râu, tóm tắt năm số</td><td>nhỏ nhất, Q<sub>1</sub>, trung vị, Q<sub>3</sub>, lớn nhất; hộp chứa khoảng 50%, mỗi đoạn khoảng 25%</td></tr>
<tr><td>outlier / extreme outlier</td><td>ngoại lai / ngoại lai cực</td><td>vượt rào 1.5·IQR / vượt rào 3·IQR, tính từ Q<sub>1</sub> và Q<sub>3</sub></td></tr>
<tr><td>time sequence plot / time series</td><td>biểu đồ chuỗi thời gian</td><td>giữ thứ tự thời gian; thấy xu hướng, chu kỳ mà histogram làm mất</td></tr>
<tr><td>skewed to the right / left, symmetric</td><td>lệch phải / lệch trái / đối xứng</td><td>đuôi dài về phía nào; lệch phải thường có trung bình lớn hơn trung vị</td></tr>
<tr><td>which of the following must be true</td><td>câu nào sau đây BẮT BUỘC đúng</td><td>chỉ nhận câu đúng trong MỌI trường hợp; "phải có mặt trong dữ liệu" thường sai với trung vị và tứ phân vị</td></tr>
</tbody></table>

<h3>Cây chọn: đề cho gì thì làm gì</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Hỏi "tâm" (center) → x̄, trung vị hay mode</div><div class="lz-nsub">Dữ liệu có ngoại lai hoặc lệch nhiều → trung vị đáng tin hơn. Dữ liệu danh mục hoặc "phổ biến nhất" → mode. Xem bài 5.3.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Hỏi "độ phân tán" (spread) → s hoặc IQR</div><div class="lz-nsub">Mẫu → s chia n − 1. IQR = Q<sub>3</sub> − Q<sub>1</sub> khi có ngoại lai. Đổi đơn vị: s nhân a, dịch chuyển không đổi s. Xem bài 5.3 và 5.5.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Hỏi Q<sub>1</sub>, Q<sub>3</sub>, phân vị → sắp xếp, h = p(n + 1), nội suy</div><div class="lz-nsub">Không phải n·p, không làm tròn vị trí. Xem bài 5.5.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Hỏi ngoại lai hoặc cho tóm tắt năm số → rào Q ± 1.5·IQR</div><div class="lz-nsub">Nhân 1.5 với IQR trước; nằm đúng trên rào KHÔNG phải ngoại lai. Xem bài 5.5.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Cho thân-lá, bảng tần số, hình → đọc ngược và đếm</div><div class="lz-nsub">Thân-lá: giữ thân rỗng, đếm lá để biết n. Bảng tần số: Σ f = n, lớp [a, b). Xem bài 5.4.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Dữ liệu có thứ tự thời gian → vẽ theo thời gian trước</div><div class="lz-nsub">Tóm tắt số và box plot không biết thứ tự; chỉ biểu đồ chuỗi thời gian thấy xu hướng. Xem bài 5.4.</div></div></div>
</div>

<h3>Bảng công thức cả chương — mỗi công thức kèm điều kiện dùng</h3>
<p>Mọi ký hiệu đọc thành lời: Σ đọc là "xích-ma", nghĩa là "cộng hết lại"; x̄ đọc "x gạch", là trung bình của mẫu; |a| đọc "trị tuyệt đối của a", bỏ dấu âm; ⌊h⌋ đọc "sàn của h", là phần nguyên của h (⌊9.75⌋ = 9); √ là căn bậc hai.</p>
<div class="formula"><span class="lbl">Tâm và độ phân tán của mẫu (Montgomery 6.1)</span>x̄ = Σ x<sub>i</sub> / n<br>s² = Σ (x<sub>i</sub> − x̄)² / (n − 1)  ·  s = √s²<br>công thức tính nhanh: s² = ( Σ x<sub>i</sub>² − (Σ x<sub>i</sub>)² / n ) / (n − 1)<br>trung vị: sắp xếp, lấy số ở vị trí (n + 1) / 2 (n chẵn: trung bình hai số giữa)</div>
<ul>
<li><strong>n</strong>: số quan sát của MẪU; <strong>x<sub>i</sub></strong>: quan sát thứ i; <strong>n − 1</strong>: bậc tự do (degrees of freedom — số độ lệch thật sự "tự do", vì các độ lệch x<sub>i</sub> − x̄ luôn cộng lại bằng 0).</li>
<li>Điều kiện: dùng cho MẪU. Nếu đề cho toàn bộ tổng thể và nói rõ "population variance σ²" thì chia cho N.</li>
<li>Công thức nhanh cho cùng kết quả với định nghĩa (kiểm ở Bài 1) nhưng với số rất lớn và rất sát nhau thì máy có thể mất chữ số (xem ★ Thử thách).</li>
</ul>
<div class="formula"><span class="lbl">Đổi đơn vị và dịch chuyển: y = a·x + b</span>ȳ = a·x̄ + b<br>s<sub>y</sub> = |a| · s<sub>x</sub><br>s<sub>y</sub>² = a² · s<sub>x</sub>²</div>
<ul>
<li><strong>a</strong>: hệ số nhân (đổi đơn vị, ví dụ giây → mili-giây có a = 1000); <strong>b</strong>: số cộng thêm (dịch cả dãy đi b). b làm tâm dịch theo, KHÔNG làm độ phân tán đổi; a nhân cả tâm lẫn độ rộng.</li>
</ul>
<div class="formula"><span class="lbl">Phân vị theo Montgomery (6.4) và rào ngoại lai</span>h = p · (n + 1)  (p = 0.25 cho Q<sub>1</sub>, 0.5 cho trung vị, 0.75 cho Q<sub>3</sub>)<br>k = ⌊h⌋  ·  phân vị = x<sub>(k)</sub> + (h − k) · ( x<sub>(k+1)</sub> − x<sub>(k)</sub> )<br>IQR = Q<sub>3</sub> − Q<sub>1</sub><br>rào dưới = Q<sub>1</sub> − 1.5 · IQR  ·  rào trên = Q<sub>3</sub> + 1.5 · IQR<br>ngoại lai cực: vượt Q<sub>1</sub> − 3 · IQR hoặc Q<sub>3</sub> + 3 · IQR</div>
<ul>
<li><strong>p</strong>: tỉ lệ phân vị; <strong>h</strong>: VỊ TRÍ trong dãy đã xếp, đếm từ 1; <strong>x<sub>(k)</sub></strong>: số thứ k sau khi sắp xếp.</li>
<li>Điều kiện: cần 1 ≤ h ≤ n. Phân vị cao như p = 0.95 cần n ≥ 19; nếu không phân vị đó không có nghĩa (xem bài 5.5).</li>
</ul>
<div class="formula"><span class="lbl">Bảng tần số và histogram (Montgomery 6.3)</span>số lớp k ≈ √n  ·  bề rộng lớp w ≥ (max − min) / k<br>tần số tương đối = f / n  ·  tần số tích luỹ F = f<sub>1</sub> + f<sub>2</sub> + … + f<sub>i</sub>  ·  Σ f = n<br>trung bình xấp xỉ từ bảng: x̄ ≈ Σ f<sub>i</sub> · m<sub>i</sub> / n</div>
<ul>
<li><strong>f</strong>: tần số của lớp (đếm); <strong>m<sub>i</sub></strong>: điểm giữa của lớp i. Lớp quy ước nửa mở [a, b): a thuộc lớp này, b thuộc lớp sau. Trung bình từ bảng chỉ là XẤP XỈ vì dữ liệu gốc đã bị gộp (Bài 4 cho thấy lệch bao nhiêu).</li>
</ul>

<h3>1. Bản đồ: bài tập nào luyện mục nào</h3>
<table><thead><tr><th>Bài</th><th>Chủ đề</th><th>Montgomery</th><th>Bài dạy trên web</th></tr></thead><tbody>
<tr><td>1</td><td>Trung bình, trung vị, mode, khoảng biến thiên, s² (định nghĩa và công thức nhanh), ảnh hưởng của một số gõ nhầm</td><td>6.1</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-3-tom-tat-so">5.3</a></td></tr>
<tr><td>2</td><td>n hay n − 1, đổi đơn vị, dịch chuyển, tìm Σ(x − x̄)² từ s²</td><td>6.1</td><td>5.3</td></tr>
<tr><td>3</td><td>Dựng thân-lá, đọc trung vị và tứ phân vị, đọc ngược ra dữ liệu (thân rỗng)</td><td>6.2, 6.4</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-4-than-la-histogram">5.4</a></td></tr>
<tr><td>4</td><td>Bảng tần số, tương đối, tích luỹ, histogram bằng chữ, hình dạng, trung bình xấp xỉ</td><td>6.3</td><td>5.4</td></tr>
<tr><td>5</td><td>Q<sub>1</sub>, trung vị, Q<sub>3</sub>, phân vị 90 bằng h = p(n + 1); IQR, rào, ngoại lai và ngoại lai cực</td><td>6.4</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-5-tu-phan-vi-box-plot">5.5</a></td></tr>
<tr><td>6</td><td>Đọc và so sánh hai box plot, chọn box plot đúng từ dữ liệu, câu "bắt buộc đúng"</td><td>6.4</td><td>5.5</td></tr>
<tr><td>7</td><td>Tổng hợp: tóm tắt số + box plot + chuỗi thời gian cho cùng một dữ liệu</td><td>6.1, 6.4, 6.5</td><td>5.3, 5.4, 5.5</td></tr>
<tr><td>8</td><td>Đề tiếng Anh dài, tổng hợp mọi mục</td><td>6.1–6.4</td><td>5.3, 5.5</td></tr>
</tbody></table>

<h3>2. Mã khởi đầu: bộ đồ nghề dùng cho mọi bài</h3>
<p>Đoạn mã dưới gom bốn hàm bạn sẽ dùng lại: <strong>qm</strong> (phân vị theo Montgomery), <strong>five</strong> (tóm tắt năm số), <strong>fences</strong> (bốn rào), <strong>stem_leaf</strong> và <strong>freq_table</strong>. Lưu thành tệp, chạy <code>python3 ten.py</code> (Mac) hoặc <code>py ten.py</code> (Windows). Phần tự kiểm cuối cùng dùng dữ liệu 1, 2, …, 11 mà bạn nhìn là biết đáp án: Q<sub>1</sub> = 3, trung vị = 6, Q<sub>3</sub> = 9 — và so với hàm có sẵn statistics.quantiles (mặc định 'exclusive', chính là cách Montgomery).</p>
<pre><code class="language-python">from math import sqrt
from statistics import mean, median, stdev, quantiles

def qm(data, p):
    """Montgomery 6.4: position h = p(n + 1), then interpolate between neighbours."""
    x = sorted(data)
    n = len(x)
    h = p * (n + 1)
    k = int(h)                       # floor of h (counting from 1)
    if h &lt; 1 or h &gt; n:
        return None                  # percentile not defined for this n
    if k == n:
        return x[-1]
    return x[k - 1] + (h - k) * (x[k] - x[k - 1])

def five(data):
    return (min(data), qm(data, 0.25), qm(data, 0.5), qm(data, 0.75), max(data))

def fences(data):
    q1, q3 = qm(data, 0.25), qm(data, 0.75)
    iqr = q3 - q1
    return q1 - 1.5 * iqr, q3 + 1.5 * iqr, q1 - 3 * iqr, q3 + 3 * iqr

def stem_leaf(data, unit=10):
    # stem = value // unit, leaf = value % unit; keep EMPTY stems in between
    x = sorted(data)
    for s in range(x[0] // unit, x[-1] // unit + 1):
        leaves = " ".join(str(v % unit) for v in x if v // unit == s)
        print(f"{s:&gt;3} | {leaves}")

def freq_table(data, start, width, k):
    n = len(data)
    cum = 0
    for i in range(k):
        lo, hi = start + i * width, start + (i + 1) * width
        f = sum(1 for v in data if lo &lt;= v &lt; hi)      # class [lo, hi)
        cum += f
        print(f"[{lo:&gt;3}, {hi:&gt;3})  f={f:&gt;2}  f/n={f / n:.4f}  F={cum:&gt;2}  {'#' * f}")

# self-test on data whose answers you can see: 1..11 and 1..10
a = list(range(1, 12))
b = list(range(1, 11))
print("1..11:", five(a), " check Python:", quantiles(a, n=4))
print("1..10:", five(b), " check Python:", quantiles(b, n=4))
print("fences of 1..11:", fences(a))
stem_leaf([12, 15, 21, 23, 23, 38, 41])
freq_table([1, 2, 2, 3, 5, 6, 8, 9], 0, 3, 4)</code></pre>
<div class="out">1..11: (1, 3.0, 6.0, 9.0, 11)  check Python: [3.0, 6.0, 9.0]
1..10: (1, 2.75, 5.5, 8.25, 10)  check Python: [2.75, 5.5, 8.25]
fences of 1..11: (-6.0, 18.0, -15.0, 27.0)
  1 | 2 5
  2 | 1 3 3
  3 | 8
  4 | 1
[  0,   3)  f= 3  f/n=0.3750  F= 3  ###
[  3,   6)  f= 2  f/n=0.2500  F= 5  ##
[  6,   9)  f= 2  f/n=0.2500  F= 7  ##
[  9,  12)  f= 1  f/n=0.1250  F= 8  #</div>
<p>Khi tự làm bài tập, nhớ hai điều: hàm đếm vị trí từ 1 nên trong mã bạn thấy x[k − 1] (Python đếm từ 0); và thân rỗng giữa các thân có dữ liệu VẪN được in ra (dòng "3 |" không có lá) để thang đo không bị bóp méo.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhìn con số mà không nhìn hình.</strong> Hai bộ dữ liệu hoàn toàn khác nhau có thể cho cùng trung bình và cùng s: Francis Anscombe công bố bộ bốn tập dữ liệu như vậy năm 1973 (Anscombe's quartet) — chỉ khi vẽ ra mới thấy chúng khác. Vì thế mọi bài ở dưới đều yêu cầu cả số lẫn hình (thân-lá, histogram bằng chữ, hộp-râu, chuỗi thời gian), và Bài 7 cho bạn thấy điều đó bằng chính dữ liệu của nó.</p></div>

<h3>3. Tám bài tập</h3>
<p>Làm trên giấy TRƯỚC, mỗi bước một dòng, rồi mới chạy Python để kiểm. Số liệu đều là số ví dụ tự đặt. Đáp số tính tay làm tròn 4 chữ số thập phân như đề thi.</p>

<h3>Bài 1 — Tâm, độ phân tán và một số gõ nhầm (Montgomery 6.1 · xem bài 5.3)</h3>
<p>Số lần CI (kiểm tra tự động) báo lỗi mỗi ngày của nhóm đồ án SWP391 trong 9 ngày liên tiếp: 3, 0, 2, 5, 2, 1, 4, 2, 6.</p>
<ol><li>Tính trung bình mẫu x̄, trung vị, mode và khoảng biến thiên (range).</li><li>Tính s² và s bằng công thức nhanh (Σx² − (Σx)²/n)/(n − 1).</li><li>Kiểm lại s² bằng định nghĩa Σ(x − x̄)²/(n − 1); cộng tất cả độ lệch (x − x̄) lại được bao nhiêu?</li><li>Bạn gõ nhầm số cuối cùng 6 thành 60. Trung bình, trung vị, mode đại lượng nào đổi? Vì sao đây là lý do người ta ưa trung vị khi dữ liệu có thể có lỗi gõ?</li></ol>

<h3>Bài 2 — n hay n − 1, đổi đơn vị, dịch chuyển (Montgomery 6.1 · xem bài 5.3)</h3>
<p>Thời gian tải của 6 trang (giây): 2.1, 2.4, 1.9, 2.6, 2.2, 2.0.</p>
<ol><li>Tính x̄, s² và s của MẪU này. Phương án nhiễu "chia cho n" cho ra số nào? (Đó cũng là kết quả của hàm pvariance trong Python.)</li><li>Đổi sang mili-giây (y = 1000x). Tìm ȳ, s<sub>y</sub>, s<sub>y</sub>².</li><li>Mọi trang đều chậm đi 0.5 giây (z = x + 0.5). Tìm z̄ và s<sub>z</sub>.</li><li>Một mẫu khác có n = 25 và s² = 4.4. Tính Σ(x<sub>i</sub> − x̄)².</li></ol>

<h3>Bài 3 — Thân-lá: dựng, đọc trung vị, tứ phân vị, đọc ngược (Montgomery 6.2, 6.4 · xem bài 5.4)</h3>
<p>(a) Điểm giữa kỳ của 15 sinh viên: 52, 67, 71, 58, 64, 73, 69, 85, 77, 61, 66, 72, 90, 68, 74. Dựng thân-lá (thân = chữ số hàng chục, lá = chữ số hàng đơn vị), rồi từ đó tìm Q<sub>1</sub>, trung vị, Q<sub>3</sub> theo Montgomery và x̄.</p>
<p>(b) Cho biểu đồ thân-lá (stem-and-leaf diagram; thân = hàng chục): thân 1 | lá 3 5; thân 2 | lá 1 1 4 8; thân 3 | (không có lá); thân 4 | lá 0 2 5 5 9; thân 5 | lá 3. Viết lại các giá trị, tìm n, x̄ và trung vị. Nhận xét: x̄ và trung vị rơi vào đâu so với dữ liệu? Điều đó nói gì về hình dạng?</p>

<h3>Bài 4 — Bảng tần số và histogram (Montgomery 6.3 · xem bài 5.4)</h3>
<p>Số đơn mỗi ngày của một quầy ăn vặt gần ký túc xá trong 30 ngày (số ví dụ): 34, 41, 28, 52, 45, 38, 47, 31, 55, 43, 36, 49, 40, 58, 33, 44, 39, 62, 42, 37, 46, 51, 35, 48, 41, 29, 53, 44, 40, 38.</p>
<ol><li>Tính n, min, max, range và √n. Chọn số lớp k = 5 và bề rộng w (nguyên, w ≥ (max − min)/k), lớp bắt đầu từ 28.</li><li>Lập bảng: lớp [a, b), tần số f, tần số tương đối f/n, tần số tích luỹ F; kiểm Σ f = n. Vẽ histogram bằng "#".</li><li>Tính x̄ xấp xỉ từ bảng (điểm giữa lớp) và so với x̄ thật và trung vị. Histogram lệch về phía nào?</li><li>Bao nhiêu phần dữ liệu có ít hơn 42 đơn mỗi ngày?</li></ol>

<h3>Bài 5 — Phân vị, IQR, rào và ngoại lai (Montgomery 6.4 · xem bài 5.5)</h3>
<p>Thời gian phản hồi API (ms) của 12 request: 131, 215, 124, 139, 118, 127, 163, 122, 135, 129, 126, 133.</p>
<ol><li>Sắp xếp. Tìm Q<sub>1</sub>, trung vị, Q<sub>3</sub> bằng h = p(n + 1), kèm giá trị h của từng phân vị.</li><li>Tính IQR, hai rào 1.5·IQR và hai rào 3·IQR. Giá trị nào là ngoại lai? Giá trị nào là ngoại lai cực?</li><li>Râu của box plot kéo tới đâu (hai đầu)?</li><li>Tính phân vị 90. Vì sao với n nhỏ con số này gần như do một mình ngoại lai quyết định?</li><li>Tính x̄ và trung vị trước và sau khi bỏ các ngoại lai. Đại lượng nào đổi nhiều hơn?</li></ol>

<h3>Bài 6 — Đọc box plot, so sánh hai nhóm, chọn box plot đúng (Montgomery 6.4 · xem bài 5.5)</h3>
<p>(a) Điểm của hai lớp có tóm tắt năm số (nhỏ nhất, Q<sub>1</sub>, trung vị, Q<sub>3</sub>, lớn nhất): lớp A = (10, 22, 30, 41, 58); lớp B = (18, 27, 31, 36, 44). Tính IQR và range của từng lớp; lớp nào phân tán hơn? Có ngoại lai không? Mỗi câu sau đúng hay sai? (i) Khoảng 25% sinh viên lớp A có điểm trên 41. (ii) Điểm 30 chắc chắn có mặt trong dữ liệu lớp A. (iii) Khoảng 50% sinh viên lớp A có điểm từ 22 đến 41. (iv) Lớp B ít phân tán hơn lớp A.</p>
<p>(b) Given the data 14, 22, 19, 22, 31, 17, 22, 28, which five-number summary (minimum, Q<sub>1</sub>, median, Q<sub>3</sub>, maximum) matches the box plot? (i) 14, 17.5, 22, 26.5, 31 · (ii) 14, 18, 22, 25, 31 · (iii) 14, 18.5, 22, 23.5, 31 · (iv) 14, 17, 22, 28, 31. Chọn đáp án và nói rõ mỗi phương án sai do cách tính nào.</p>

<h3>Bài 7 — Tổng hợp: một chuỗi, ba cách nhìn (Montgomery 6.1, 6.4, 6.5 · xem bài 5.3, 5.4, 5.5)</h3>
<p>Thời gian phản hồi trung bình theo tuần (ms) của một API trong 12 tuần liên tiếp, đúng thứ tự thời gian: 120, 122, 121, 125, 128, 127, 131, 134, 133, 138, 141, 145.</p>
<ol><li>Tính x̄, trung vị, s, Q<sub>1</sub>, Q<sub>3</sub>, IQR và hai rào. Có ngoại lai không?</li><li>Tính trung bình 6 tuần đầu và 6 tuần cuối; đếm số lần số liệu tăng so với tuần trước.</li><li>Xáo trộn thứ tự 12 số này. Trung bình, trung vị, Q<sub>1</sub>, Q<sub>3</sub> có đổi không? Vậy tóm tắt số và box plot có "thấy" xu hướng không? Biểu đồ nào thấy?</li><li>Viết 2–3 câu kết luận cho trưởng nhóm: hệ thống ổn định hay đang trôi?</li></ol>

<h3>Bài 8 — Đề tiếng Anh dài, tổng hợp (Montgomery 6.1–6.4 · xem bài 5.3, 5.5)</h3>
<p><em>(Đọc đề tiếng Anh, tự gạch từ khoá. Gợi ý nghĩa: waited = chờ; randomly chosen = chọn ngẫu nhiên; rush = giờ cao điểm; interquartile range = khoảng tứ phân vị; remove = loại bỏ; reports = báo cáo; recompute = tính lại.)</em></p>
<p>A campus café records how long (in minutes) 15 randomly chosen customers waited for their order during the lunch rush: 3.8, 2.5, 9.5, 4.1, 3.2, 5.6, 3.6, 2.8, 4.4, 3.3, 4.8, 3.1, 3.9, 5.0, 4.2. (a) Find the sample mean and the sample standard deviation. (b) Find the median, the first and third quartiles, and the interquartile range. (c) Using the 1.5 × IQR rule, identify any outlier. Is any value an extreme outlier? (d) The manager removes the outlier and recomputes. By how much do the mean and the median change, and which one changes more? (e) The café's new app reports the waits in seconds. What are the new sample mean and standard deviation? (f) If every customer had waited 2 minutes longer, what would happen to the sample mean and the sample standard deviation?</p>

<h3>Gợi ý — ba bậc, thử trước rồi mới mở</h3>
<p>Tự làm trước. Kẹt mới đọc bậc 1, rồi 2, rồi 3 (bậc 3 gần lời giải).</p>
<table><thead><tr><th>Bài</th><th>Bậc 1 — hướng nghĩ</th><th>Bậc 2 — công cụ</th><th>Bậc 3 — gần lời giải</th></tr></thead><tbody>
<tr><td>3</td><td>Thân-lá giữ nguyên dữ liệu; đếm lá để biết n, rồi đếm vị trí</td><td>Vị trí h = p(n + 1); n = 15 cho h nguyên</td><td>h = 4, 8, 12; (b) có 12 lá, vị trí trung vị 6.5</td></tr>
<tr><td>4</td><td>Chọn lớp trước khi đếm; mỗi giá trị rơi vào đúng một lớp</td><td>w ≥ 34/5 = 6.8 nên lấy w = 7; lớp [28, 35), [35, 42), …</td><td>Σ f phải bằng 30; điểm giữa 31.5, 38.5, 45.5, 52.5, 59.5</td></tr>
<tr><td>5</td><td>Sắp xếp rồi tính từng vị trí h, đừng làm tròn h</td><td>n + 1 = 13: h = 3.25, 6.5, 9.75; phân vị 90 có h = 11.7</td><td>Q<sub>1</sub> = x<sub>(3)</sub> + 0.25(x<sub>(4)</sub> − x<sub>(3)</sub>); rào = Q ± 1.5·IQR</td></tr>
<tr><td>6</td><td>(b) tính theo Montgomery rồi so từng phương án</td><td>n = 8: h = 2.25, 4.5, 6.75</td><td>Q<sub>1</sub> = x<sub>(2)</sub> + 0.25(x<sub>(3)</sub> − x<sub>(2)</sub>); phương án nhiễu là cách làm khác</td></tr>
<tr><td>7</td><td>Hỏi: tóm tắt số có dùng thứ tự không?</td><td>So hai nửa thời gian; đếm bước tăng</td><td>Xáo trộn rồi tính lại: các số tóm tắt y hệt</td></tr>
<tr><td>8</td><td>Làm từng câu a–f, ghi đơn vị</td><td>n = 15: h = 4, 8, 12 nguyên; dùng phép biến đổi cho (e), (f)</td><td>Rào trên = Q<sub>3</sub> + 1.5·IQR; rào cực = Q<sub>3</sub> + 3·IQR; so 9.5 với cả hai</td></tr>
</tbody></table>

<h3>4. Chấm điểm: phần làm ở nhà + phần trình bày trên lớp (tổng 10 điểm)</h3>
<p>Theo đề cương, Assignment có phần trên lớp ít nhất 50% điểm. Bảng dưới theo đúng tinh thần đó: phần ở nhà 4 điểm, phần trên lớp 6 điểm.</p>
<table><thead><tr><th>Phần</th><th>Tiêu chí</th><th>Điểm</th></tr></thead><tbody>
<tr><td>Ở nhà (4)</td><td>Đáp số đúng, đúng đơn vị và đúng làm tròn ở 8 bài</td><td>2.0</td></tr>
<tr><td>Ở nhà</td><td>Mỗi bước một dòng: nhận diện dạng, công thức, thay số, kết luận bằng lời</td><td>1.0</td></tr>
<tr><td>Ở nhà</td><td>Mã Python kiểm lại, output khớp tính tay (hoặc giải thích chỗ lệch do làm tròn)</td><td>1.0</td></tr>
<tr><td>Trên lớp (6)</td><td>Giải thích trực giác một bài tự chọn bằng lời của mình (vì sao n − 1, vì sao h = p(n + 1), vì sao trung vị chịu được ngoại lai)</td><td>2.0</td></tr>
<tr><td>Trên lớp</td><td>Trả lời đúng hai câu "nếu … thì sao" thầy cô hỏi (đổi n, thêm ngoại lai, đổi đơn vị)</td><td>2.0</td></tr>
<tr><td>Trên lớp</td><td>Đọc đề tiếng Anh (Bài 8): chỉ ra từ khoá báo hiệu dạng bài và các phương án nhiễu</td><td>1.0</td></tr>
<tr><td>Trên lớp</td><td>Tự phát hiện một bẫy hoặc lỗi trong bài làm của bạn cùng lớp và sửa</td><td>1.0</td></tr>
</tbody></table>

<h3>🛠 Mốc dự án 4 — "khám sức khoẻ" cho bộ dữ liệu của bạn</h3>
<p>Mốc này áp vào đề tài Computer Project bạn đã đăng ký ở bài 0.3 và đã làm Mốc 1, 2, 3 ở bài 2.9, 3.9 và <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-10-lab">4.10</a>. Computer Project chính thức tập trung vào suy luận (Chương 8–11 của Montgomery); thống kê mô tả là bước nền: dữ liệu chưa được "khám" thì mọi khoảng tin cậy và kiểm định phía sau đều đặt trên cát. Đề tài mẫu bên dưới cố ý KHÔNG nằm trong sáu đề tài gợi ý: nó chỉ cho thấy các động tác; dữ liệu của nó là dữ liệu mô phỏng (random.seed cố định).</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chọn biến số</span><span class="lz-d">Một biến ĐO hoặc ĐẾM, ≥ 60 quan sát, có đơn vị; nếu có cột thời gian thì giữ thứ tự.</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tóm tắt số</span><span class="lz-d">n, x̄, s (chia n − 1), trung vị, Q<sub>1</sub>, Q<sub>3</sub>, IQR, nhỏ nhất, lớn nhất.</span></div><div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Vẽ bằng chữ</span><span class="lz-d">Bảng tần số + histogram ≥ 6 lớp; box plot bằng ký tự; chuỗi thời gian nếu có.</span></div><div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Săn ngoại lai</span><span class="lz-d">Rào 1.5·IQR và 3·IQR; xem từng điểm: lỗi gõ, sự kiện đặc biệt hay dữ liệu thật hiếm?</span></div><div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Viết một trang</span><span class="lz-d">docs/milestone-4.md: bộ dữ liệu nói gì, ngoại lai xử lý ra sao, một hình dễ gây hiểu lầm.</span></div></div>
<h3>✅ Yêu cầu bắt buộc</h3>
<ol>
<li>Chọn MỘT biến số X từ bộ dữ liệu (kế thừa Mốc 1–3), ≥ 60 quan sát; ghi rõ X đo hay đếm gì, đơn vị, nguồn dữ liệu.</li>
<li>Tính n, x̄, s (chia n − 1), trung vị, Q<sub>1</sub>, Q<sub>3</sub> (theo Montgomery, h = p(n + 1)), IQR, nhỏ nhất, lớn nhất. Ghi rõ bạn dùng cách tính tứ phân vị nào; nếu so với Excel thì nói Excel dùng hàm nào.</li>
<li>Lập bảng tần số (≥ 6 lớp, lớp [a, b), cột f, f/n, F) và vẽ histogram bằng "#"; nói hình dạng (đối xứng, lệch phải, lệch trái, hai đỉnh) và so x̄ với trung vị.</li>
<li>Vẽ box plot bằng ký tự; liệt kê mọi ngoại lai theo rào 1.5·IQR (và ngoại lai cực theo 3·IQR) kèm CHỈ SỐ dòng của chúng trong dữ liệu; với mỗi ngoại lai, viết nó là lỗi, sự kiện đặc biệt hay giá trị thật hiếm, và bạn giữ hay loại.</li>
<li>Nếu dữ liệu có thứ tự thời gian: biểu đồ chuỗi thời gian (hoặc trung bình theo khối) và một câu về xu hướng. Nếu không có thứ tự thời gian, nói rõ vì sao không vẽ được.</li>
<li>docs/milestone-4.md (1 trang): bảng tóm tắt số, hai hình, quyết định về ngoại lai (báo cả hai kết quả: có và không có chúng), và MỘT chỗ tóm tắt số dễ làm người đọc hiểu sai.</li>
</ol>
<h3>⭐ Mở rộng (tuỳ chọn)</h3>
<ul><li>Chia dữ liệu thành hai nhóm tự nhiên (hai tuần, hai phòng, hai loại) và so hai box plot cạnh nhau bằng bốn câu hỏi của bài 5.5.</li><li>Tính Q<sub>1</sub>, Q<sub>3</sub> bằng ba cách (Montgomery, inclusive, nửa-nửa) và nói chúng lệch nhau bao nhiêu với dữ liệu của bạn.</li></ul>
<h3>🧭 Mốc này nghĩa là gì với từng đề tài gợi ý</h3>
<table><thead><tr><th>Đề tài</th><th>Biến số / hình nên vẽ</th><th>Ngoại lai thường gặp cần hỏi "vì sao"</th></tr></thead><tbody>
<tr><td>Thời gian phản hồi API</td><td>Thời gian (ms): histogram thường lệch phải; box plot; chuỗi theo giờ</td><td>Request chậm bất thường: lỗi, cold start hay vấn đề thật?</td></tr>
<tr><td>Điểm thi một lớp</td><td>Điểm: thân-lá và histogram; box plot theo nhóm</td><td>Điểm rất thấp: vắng thi hay chấm nhầm? Nhập sai?</td></tr>
<tr><td>Giá phòng trọ / giá vé</td><td>Giá (nghìn đồng): thường lệch phải; so trung vị với trung bình</td><td>Phòng giá cao bất thường: loại khác (cao cấp) nên tách riêng?</td></tr>
<tr><td>Lượt xem video</td><td>Lượt xem: lệch phải rất mạnh; dùng trung vị và phân vị</td><td>Video "viral": giữ, vì đó là phần thú vị nhất</td></tr>
<tr><td>Điện ký túc xá</td><td>kWh mỗi tháng: histogram; chuỗi theo tháng cho mùa nóng/lạnh</td><td>Tháng tăng vọt: điều hoà, sự kiện, hay đồng hồ lỗi?</td></tr>
<tr><td>Thời gian chờ xe buýt</td><td>Phút chờ: histogram + box plot; chuỗi theo giờ trong ngày</td><td>Lần chờ rất lâu: giờ cao điểm hay hủy chuyến?</td></tr>
<tr><td>Đề tài tự chọn</td><td>Một biến số có đơn vị, càng có thứ tự thời gian càng tốt</td><td>Nếu không hợp, ghi vào README phần nào luyện kỹ năng tương đương</td></tr>
</tbody></table>
<h3>▶️ Ví dụ chạy được — đề tài mẫu "Số phiếu hỗ trợ mỗi ngày của một cửa hàng online nhỏ" (dữ liệu mô phỏng)</h3>
<p>X = số phiếu hỗ trợ mỗi ngày trong 60 ngày. Chương trình tự tạo dữ liệu (điều bạn KHÔNG biết với dữ liệu thật): xu hướng tăng chậm, cộng nhiễu, và hai ngày khuyến mãi bị thêm vọt. Rồi nó làm đúng các bước ở trên. Output dán nguyên từ lần chạy thật.</p>
<pre><code class="language-python">import random
from statistics import mean, median, stdev

random.seed(5601)

def qm(data, p):
    x = sorted(data)
    h = p * (len(x) + 1)
    k = int(h)
    return x[k - 1] + (h - k) * (x[k] - x[k - 1]) if k &lt; len(x) else x[-1]

# SIMULATED data (with real data you will not know how it was made):
# support tickets per day of a small online shop, 60 days, slow upward trend, two sale days
y = [round(40 + 0.35 * d + random.gauss(0, 5)) for d in range(1, 61)]
y[19] += 38
y[44] += 45
n = len(y)
print("n =", n, " min =", min(y), " max =", max(y))
q1, q2, q3 = qm(y, 0.25), qm(y, 0.5), qm(y, 0.75)
iqr = q3 - q1
print("mean =", round(mean(y), 4), " s =", round(stdev(y), 4), " median =", q2, " Q1 =", q1, " Q3 =", q3, " IQR =", iqr)
lo, hi = q1 - 1.5 * iqr, q3 + 1.5 * iqr
print("fences:", lo, hi, " extreme upper fence:", q3 + 3 * iqr)
print("outliers (value, day):", [(v, i + 1) for i, v in enumerate(y) if v &lt; lo or v &gt; hi])
print("--- frequency table, width 10, classes [a, a + 10) ---")
a = 30
while a &lt;= 110:
    f = sum(1 for v in y if a &lt;= v &lt; a + 10)
    print(f"[{a:&gt;3}, {a + 10:&gt;3}) {f:&gt;2} {'#' * f}")
    a += 10
# text box plot on a scale 30..120, 60 columns
scale = lambda v: round((v - 30) / 90 * 59)
clean = [v for v in y if lo &lt;= v &lt;= hi]
line = [" "] * 60
for c in range(scale(min(clean)), scale(max(clean)) + 1):
    line[c] = "-"
for c in range(scale(q1), scale(q3) + 1):
    line[c] = "="
line[scale(q2)] = "|"
for v in y:
    if v &lt; lo or v &gt; hi:
        line[scale(v)] = "o"
print("".join(line))
print("30" + " " * 26 + "75" + " " * 28 + "120")
print("--- time sequence: mean of each block of 10 days ---")
for b in range(6):
    block = y[10 * b: 10 * b + 10]
    print(f"days {10 * b + 1:&gt;2}-{10 * b + 10:&gt;2}  mean = {mean(block):6.2f}  " + "*" * round(mean(block) / 2))
print("without the 2 outliers: mean =", round(mean(clean), 4), " s =", round(stdev(clean), 4), " median =", median(clean))</code></pre>
<div class="out">n = 60  min = 36  max = 111
mean = 52.05  s = 12.1536  median = 50.5  Q1 = 45.0  Q3 = 55.75  IQR = 10.75
fences: 28.875 71.875  extreme upper fence: 88.0
outliers (value, day): [(97, 20), (111, 45)]
--- frequency table, width 10, classes [a, a + 10) ---
[ 30,  40)  4 ####
[ 40,  50) 21 #####################
[ 50,  60) 25 #########################
[ 60,  70)  8 ########
[ 70,  80)  0 
[ 80,  90)  0 
[ 90, 100)  1 #
[100, 110)  0 
[110, 120)  1 #
    ------===|====------                    o        o      
30                          75                            120
--- time sequence: mean of each block of 10 days ---
days  1-10  mean =  42.10  *********************
days 11-20  mean =  50.40  *************************
days 21-30  mean =  47.60  ************************
days 31-40  mean =  52.60  **************************
days 41-50  mean =  61.00  ******************************
days 51-60  mean =  58.60  *****************************
without the 2 outliers: mean = 50.2586  s = 7.2947  median = 50.0</div>
<p>Đọc kết quả: trung bình 52.05 lớn hơn trung vị 50.5 một chút vì hai điểm vọt (97 ở ngày 20 và 111 ở ngày 45) kéo nó lên; cả hai đều vượt rào 71.875, thậm chí vượt rào cực 88.0 — nên là ngoại lai cực; histogram thấy chúng là hai điểm lẻ loi, box plot đánh dấu bằng chữ "o". Bỏ chúng, s giảm mạnh từ 12.1536 xuống 7.2947, trong khi trung vị gần như đứng yên (50.5 → 50.0). Chuỗi theo khối 10 ngày cho thấy một thứ cả histogram lẫn box plot đều không thấy: số phiếu có xu hướng tăng dần từ khoảng 42 lên khoảng 59–61. Đây chính là một "chỗ dễ hiểu sai": nếu chỉ báo "trung bình 52 phiếu mỗi ngày" thì che mất việc ngày cuối tháng nặng hơn ngày đầu tháng rất nhiều.</p>
<div class="callout ok"><p><strong>🎯 Đạt khi</strong></p><ul><li>Bảng tóm tắt có đủ n, x̄, s, trung vị, Q<sub>1</sub>, Q<sub>3</sub>, IQR; bạn nói được cách tính tứ phân vị của mình.</li><li>Mọi ngoại lai có chỉ số dòng và một câu quyết định giữ/loại kèm lý do; báo cáo có cả kết quả "có" và "không" ngoại lai.</li><li>Có ít nhất MỘT hình (histogram, box plot hoặc chuỗi thời gian) đi kèm một câu giải thích nó cho thấy điều mà con số không cho thấy.</li></ul></div>
<h3>📤 Nộp</h3>
<ul><li>liên kết repository + commit/tag của mốc này (kèm tệp mã Python và docs/milestone-4.md)</li><li>ảnh chụp (hoặc dán) output histogram, box plot ký tự và bảng tóm tắt</li></ul>
<p>Dán liên kết repository (và commit hoặc tag hoàn thành mốc) vào ô nộp bài bên dưới bài học, tick các mục "Đạt khi", rồi đánh dấu mốc đã xong.</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Mỗi lời giải theo cùng nhịp: nhận diện dạng (từ khoá) → công thức → thay số từng dòng → kết quả <strong>in đậm</strong> → kết luận bằng lời → Python kiểm lại.</p>

<h3>Lời giải Bài 1</h3>
<p><strong>Nhận diện:</strong> "mean, median, mode, range, sample variance" → bài 5.3.</p>
<p>(a) n = 9; Σx = 3 + 0 + 2 + 5 + 2 + 1 + 4 + 2 + 6 = 25.<br>x̄ = 25 / 9 = <strong>2.7778</strong>.<br>Sắp xếp: 0, 1, 2, 2, 2, 3, 4, 5, 6. Vị trí trung vị (9 + 1)/2 = 5 → số thứ 5 → trung vị = <strong>2</strong>.<br>Giá trị xuất hiện nhiều nhất là 2 (ba lần) → mode = <strong>2</strong>. Range = 6 − 0 = <strong>6</strong>.</p>
<p>(b) Σx² = 9 + 0 + 4 + 25 + 4 + 1 + 16 + 4 + 36 = 99.<br>Tổng bình phương độ lệch = 99 − 25²/9 = 99 − 625/9 = 99 − 69.4444 = 29.5556.<br>s² = 29.5556 / (9 − 1) = <strong>3.6944</strong>; s = √3.6944 = <strong>1.9221</strong>.</p>
<p>(c) Theo định nghĩa ta ra cùng 29.5556. Tổng các độ lệch Σ(x − x̄) luôn bằng 0 — đó là lý do chỉ còn n − 1 độ lệch "tự do" và là gốc của mẫu số n − 1.</p>
<p>(d) Thay 6 bằng 60: tổng thành 79, x̄ = 79/9 = <strong>8.7778</strong> (tăng rất mạnh); sắp xếp lại 0, 1, 2, 2, 2, 3, 4, 5, 60: số thứ 5 vẫn là 2 → trung vị <strong>không đổi</strong>; mode vẫn là 2; s nhảy lên 19.2664. Kết luận: một lỗi gõ làm trung bình và s sai nặng nhưng trung vị và mode không biết gì — vì vậy báo cáo thực tế thường kèm trung vị.</p>
<pre><code class="language-python">from statistics import mean, median, mode, variance, stdev

# CI failures per day of an SWP391 team, 9 days (made-up numbers)
x = [3, 0, 2, 5, 2, 1, 4, 2, 6]
n = len(x)
xbar = sum(x) / n
print("n =", n, " sum =", sum(x), " sum of squares =", sum(v * v for v in x))
print("mean =", round(xbar, 4), " median =", median(x), " mode =", mode(x), " range =", max(x) - min(x))
ss_def = sum((v - xbar) ** 2 for v in x)
ss_fast = sum(v * v for v in x) - sum(x) ** 2 / n
print("SS by definition =", round(ss_def, 4), "  SS by shortcut =", round(ss_fast, 4))
s2 = ss_def / (n - 1)
print("s^2 =", round(s2, 4), " s =", round(s2 ** 0.5, 4))
print("check: variance =", round(variance(x), 4), " stdev =", round(stdev(x), 4))
print("sum of deviations =", round(sum(v - xbar for v in x), 10) + 0)
y = x[:-1] + [60]          # a typing slip: 60 instead of 6
print("with 60 instead of 6: mean =", round(mean(y), 4), " median =", median(y), " s =", round(stdev(y), 4))</code></pre>
<div class="out">n = 9  sum = 25  sum of squares = 99
mean = 2.7778  median = 2  mode = 2  range = 6
SS by definition = 29.5556   SS by shortcut = 29.5556
s^2 = 3.6944  s = 1.9221
check: variance = 3.6944  stdev = 1.9221
sum of deviations = 0.0
with 60 instead of 6: mean = 8.7778  median = 2  s = 19.2664</div>

<h3>Lời giải Bài 2</h3>
<p><strong>Nhận diện:</strong> "sample" → chia n − 1; "đổi đơn vị", "dịch chuyển" → công thức y = a·x + b.</p>
<p>(a) Σx = 13.2, n = 6 → x̄ = 13.2 / 6 = <strong>2.2</strong>.<br>Độ lệch: −0.1, 0.2, −0.3, 0.4, 0, −0.2; bình phương: 0.01, 0.04, 0.09, 0.16, 0, 0.04; tổng = 0.34.<br>s² = 0.34 / (6 − 1) = <strong>0.068</strong>; s = √0.068 = <strong>0.2608</strong>.<br>Phương án nhiễu "chia n": 0.34 / 6 = 0.0567 — đúng là kết quả của pvariance.</p>
<p>(b) y = 1000x (a = 1000, b = 0): ȳ = 1000 × 2.2 = <strong>2200</strong>; s<sub>y</sub> = 1000 × 0.2608 = <strong>260.77</strong>; s<sub>y</sub>² = 1000² × 0.068 = <strong>68000</strong> (phương sai nhân a², không phải a).</p>
<p>(c) z = x + 0.5 (a = 1, b = 0.5): z̄ = 2.2 + 0.5 = <strong>2.7</strong>; s<sub>z</sub> = <strong>0.2608</strong> không đổi — dịch cả dãy đi một đoạn thì độ rộng không đổi.</p>
<p>(d) s² = Σ(x − x̄)² / (n − 1) ⇒ Σ(x − x̄)² = (n − 1) · s² = 24 × 4.4 = <strong>105.6</strong>. (Phương án nhiễu: 25 × 4.4 = 110.)</p>
<pre><code class="language-python">from statistics import mean, variance, stdev, pvariance, pstdev

x = [2.1, 2.4, 1.9, 2.6, 2.2, 2.0]      # page-load times in seconds (made-up)
n = len(x)
xbar = mean(x)
ss = sum((v - xbar) ** 2 for v in x)
print("mean =", round(xbar, 4), " SS =", round(ss, 4))
print("s^2 (n-1) =", round(ss / (n - 1), 4), " s =", round((ss / (n - 1)) ** 0.5, 4))
print("TRAP: divide by n -&gt;", round(ss / n, 4), " (this is pvariance =", round(pvariance(x), 4), ")")
y = [1000 * v for v in x]                # same data in milliseconds
print("in ms: mean =", round(mean(y), 2), " s =", round(stdev(y), 2), " variance =", round(variance(y), 2))
z = [v + 0.5 for v in x]                 # every page 0.5 s slower
print("shifted +0.5: mean =", round(mean(z), 4), " s =", round(stdev(z), 4), " variance =", round(variance(z), 4))
n2, s2 = 25, 4.4
print("sum of squared deviations =", round((n2 - 1) * s2, 2), " (wrong with n:", round(n2 * s2, 2), ")")</code></pre>
<div class="out">mean = 2.2  SS = 0.34
s^2 (n-1) = 0.068  s = 0.2608
TRAP: divide by n -&gt; 0.0567  (this is pvariance = 0.0567 )
in ms: mean = 2200.0  s = 260.77  variance = 68000.0
shifted +0.5: mean = 2.7  s = 0.2608  variance = 0.068
sum of squared deviations = 105.6  (wrong with n: 110.0 )</div>

<h3>Lời giải Bài 3</h3>
<p><strong>Nhận diện:</strong> "stem-and-leaf" → bài 5.4; "quartile" → h = p(n + 1).</p>
<p>(a) Sắp xếp rồi chia theo hàng chục. Thân 5: lá 2, 8; thân 6: lá 1, 4, 6, 7, 8, 9; thân 7: lá 1, 2, 3, 4, 7; thân 8: lá 5; thân 9: lá 0 (xem output). Đếm lá: 2 + 6 + 5 + 1 + 1 = 15 = n ✓.<br>h(Q<sub>1</sub>) = 0.25 × 16 = 4 → x<sub>(4)</sub> = <strong>64</strong>; h(trung vị) = 0.5 × 16 = 8 → x<sub>(8)</sub> = <strong>69</strong>; h(Q<sub>3</sub>) = 0.75 × 16 = 12 → x<sub>(12)</sub> = <strong>74</strong>. Σx = 1047, x̄ = 1047 / 15 = <strong>69.8</strong>.</p>
<p>(b) Đọc ngược: 13, 15, 21, 21, 24, 28, 40, 42, 45, 45, 49, 53. Thân 3 để TRỐNG (không có lá) nhưng vẫn phải hiện, nếu không bạn tưởng dữ liệu liền mạch. n = 2 + 4 + 0 + 5 + 1 = 12. Σx = 396 → x̄ = 396 / 12 = <strong>33</strong>. Trung vị: vị trí (12 + 1)/2 = 6.5 → trung bình số thứ 6 (28) và số thứ 7 (40) = <strong>34</strong>.<br>Nhận xét: x̄ = 33 và trung vị = 34 rơi đúng vào khoảng TRỐNG 29–39 — chẳng có quan sát nào ở đó. Dữ liệu gồm hai cụm (13–28 và 40–53): "tâm" không mô tả điển hình của ai cả. Đây là lý do phải nhìn hình trước khi tin một con số tâm.</p>
<pre><code class="language-python">from statistics import mean, median

def qm(data, p):
    x = sorted(data)
    h = p * (len(x) + 1)
    k = int(h)
    return x[k - 1] + (h - k) * (x[k] - x[k - 1]) if k &lt; len(x) else x[-1]

def stem_leaf(data):
    x = sorted(data)
    for s in range(x[0] // 10, x[-1] // 10 + 1):
        print(f"{s:&gt;2} | " + " ".join(str(v % 10) for v in x if v // 10 == s))

scores = [52, 67, 71, 58, 64, 73, 69, 85, 77, 61, 66, 72, 90, 68, 74]
print("n =", len(scores))
stem_leaf(scores)
print("Q1 =", qm(scores, 0.25), " median =", qm(scores, 0.5), " Q3 =", qm(scores, 0.75), " mean =", round(mean(scores), 4))
# part (b): read a diagram back into numbers (note the EMPTY stem 3)
diagram = {1: [3, 5], 2: [1, 1, 4, 8], 4: [0, 2, 5, 5, 9], 5: [3]}
values = [10 * s + leaf for s, leaves in diagram.items() for leaf in leaves]
print("values:", values)
print("n =", len(values), " sum =", sum(values), " mean =", round(mean(values), 4), " median =", median(values))</code></pre>
<div class="out">n = 15
 5 | 2 8
 6 | 1 4 6 7 8 9
 7 | 1 2 3 4 7
 8 | 5
 9 | 0
Q1 = 64.0  median = 69.0  Q3 = 74.0  mean = 69.8
values: [13, 15, 21, 21, 24, 28, 40, 42, 45, 45, 49, 53]
n = 12  sum = 396  mean = 33  median = 34.0</div>

<h3>Lời giải Bài 4</h3>
<p><strong>Nhận diện:</strong> "frequency distribution", "relative", "cumulative" → bài 5.4.</p>
<p>(1) n = 30, min = 28, max = 62, range = 34, √30 = 5.477 → chọn k = 5. w ≥ 34/5 = 6.8 → w = 7. Lớp: [28, 35), [35, 42), [42, 49), [49, 56), [56, 63) (phủ tới 62 ✓).</p>
<p>(2) Đếm: f = 5, 10, 8, 5, 2; tổng 30 = n ✓. Tương đối: 0.1667, 0.3333, 0.2667, 0.1667, 0.0667 (cộng lại 1.0001 do làm tròn; chính xác là 1). Tích luỹ F = 5, 15, 23, 28, 30.</p>
<p>(3) Điểm giữa m = 31.5, 38.5, 45.5, 52.5, 59.5. x̄ ≈ (5 × 31.5 + 10 × 38.5 + 8 × 45.5 + 5 × 52.5 + 2 × 59.5) / 30 = 1288 / 30 = <strong>42.9333</strong>; x̄ thật = <strong>42.6333</strong>; trung vị = 41.5. Xấp xỉ lệch 0.3 vì bảng đã gộp dữ liệu. Đỉnh ở lớp [35, 42), đuôi dài về phía lớn, x̄ lớn hơn trung vị → hơi lệch phải.</p>
<p>(4) "ít hơn 42" là hai lớp đầu: F = 15 → 15 / 30 = <strong>0.5</strong>. Với số nguyên "ít hơn 42" tức "≤ 41".</p>
<pre><code class="language-python">from math import sqrt, ceil
from statistics import mean, median

x = [34, 41, 28, 52, 45, 38, 47, 31, 55, 43, 36, 49, 40, 58, 33, 44, 39, 62, 42, 37, 46, 51, 35, 48, 41, 29, 53, 44, 40, 38]
n = len(x)
print("n =", n, " min =", min(x), " max =", max(x), " range =", max(x) - min(x), " sqrt(n) =", round(sqrt(n), 3))
k = 5
print("k = 5 classes -&gt; width at least", round((max(x) - min(x)) / k, 2), " -&gt; choose width 7, start at 28")
cum = 0
mids = []
freqs = []
for i in range(k):
    lo = 28 + 7 * i
    hi = lo + 7
    f = sum(1 for v in x if lo &lt;= v &lt; hi)          # class [lo, hi)
    cum += f
    mids.append((lo + hi) / 2)
    freqs.append(f)
    print(f"[{lo}, {hi})  f = {f:&gt;2}  f/n = {f / n:.4f}  F = {cum:&gt;2}  F/n = {cum / n:.4f}  " + "#" * f)
print("sum of f =", sum(freqs), " (must equal n)")
gm = sum(f * m for f, m in zip(freqs, mids)) / n
print("grouped mean (approx) =", round(gm, 4), " exact mean =", round(mean(x), 4), " median =", median(x))
print("share below 42 =", round(sum(1 for v in x if v &lt; 42) / n, 4))</code></pre>
<div class="out">n = 30  min = 28  max = 62  range = 34  sqrt(n) = 5.477
k = 5 classes -&gt; width at least 6.8  -&gt; choose width 7, start at 28
[28, 35)  f =  5  f/n = 0.1667  F =  5  F/n = 0.1667  #####
[35, 42)  f = 10  f/n = 0.3333  F = 15  F/n = 0.5000  ##########
[42, 49)  f =  8  f/n = 0.2667  F = 23  F/n = 0.7667  ########
[49, 56)  f =  5  f/n = 0.1667  F = 28  F/n = 0.9333  #####
[56, 63)  f =  2  f/n = 0.0667  F = 30  F/n = 1.0000  ##
sum of f = 30  (must equal n)
grouped mean (approx) = 42.9333  exact mean = 42.6333  median = 41.5
share below 42 = 0.5</div>

<h3>Lời giải Bài 5</h3>
<p><strong>Nhận diện:</strong> "quartile", "outlier", "percentile" → bài 5.5.</p>
<p>(1) Sắp xếp: 118, 122, 124, 126, 127, 129, 131, 133, 135, 139, 163, 215 (n = 12, n + 1 = 13).<br>Q<sub>1</sub>: h = 0.25 × 13 = 3.25 → x<sub>(3)</sub> + 0.25 (x<sub>(4)</sub> − x<sub>(3)</sub>) = 124 + 0.25 × 2 = <strong>124.5</strong>.<br>Trung vị: h = 6.5 → (129 + 131)/2 = <strong>130</strong>.<br>Q<sub>3</sub>: h = 0.75 × 13 = 9.75 → 135 + 0.75 × (139 − 135) = <strong>138</strong>.</p>
<p>(2) IQR = 138 − 124.5 = <strong>13.5</strong>; 1.5 × 13.5 = 20.25. Rào dưới = 124.5 − 20.25 = 104.25; rào trên = 138 + 20.25 = <strong>158.25</strong>. Rào cực: 3 × 13.5 = 40.5 → 84 và <strong>178.5</strong>. Ngoại lai: 163 (&gt; 158.25) và 215 (&gt; 158.25). Ngoại lai cực: chỉ 215 (&gt; 178.5); 163 chỉ là ngoại lai thường vì 163 &lt; 178.5.</p>
<p>(3) Râu kéo tới dữ liệu xa nhất còn TRONG rào: hai đầu là 118 và 139 (không phải tới rào 158.25).</p>
<p>(4) Phân vị 90: h = 0.9 × 13 = 11.7 → x<sub>(11)</sub> + 0.7 (x<sub>(12)</sub> − x<sub>(11)</sub>) = 163 + 0.7 × 52 = <strong>199.4</strong>. Nó nằm giữa hai quan sát trên cùng nên bị chính ngoại lai 215 kéo lên; với n nhỏ phân vị cao gần như không đáng tin (cần n lớn).</p>
<p>(5) Trước: x̄ = 138.5, trung vị = 130. Sau khi bỏ 163 và 215 (còn 10 số): x̄ = 1284/10 = <strong>128.4</strong>, trung vị = (127 + 129)/2 = <strong>128</strong>. Trung bình đổi 10.1, trung vị đổi 2 — trung bình nhạy hơn nhiều.</p>
<pre><code class="language-python">from statistics import mean, median

def qm(data, p):
    x = sorted(data)
    h = p * (len(x) + 1)
    k = int(h)
    return x[k - 1] + (h - k) * (x[k] - x[k - 1]) if k &lt; len(x) else x[-1]

# API response times in ms for 12 requests (made-up)
t = [131, 215, 124, 139, 118, 127, 163, 122, 135, 129, 126, 133]
x = sorted(t)
n = len(x)
print("sorted:", x)
for p in (0.25, 0.5, 0.75, 0.9):
    print(f"p = {p}: h = {p * (n + 1):.2f} -&gt; value = {qm(t, p):.4f}")
q1, q3 = qm(t, 0.25), qm(t, 0.75)
iqr = q3 - q1
lo, hi = q1 - 1.5 * iqr, q3 + 1.5 * iqr
lo3, hi3 = q1 - 3 * iqr, q3 + 3 * iqr
print("IQR =", iqr, " fences:", lo, hi, " extreme fences:", lo3, hi3)
print("outliers:", [v for v in x if v &lt; lo or v &gt; hi])
print("extreme outliers:", [v for v in x if v &lt; lo3 or v &gt; hi3])
print("whisker ends:", min(v for v in x if lo &lt;= v &lt;= hi), max(v for v in x if lo &lt;= v &lt;= hi))
print("mean =", round(mean(t), 4), " median =", median(t))
clean = [v for v in x if lo &lt;= v &lt;= hi]
print("without outliers: mean =", round(mean(clean), 4), " median =", median(clean))</code></pre>
<div class="out">sorted: [118, 122, 124, 126, 127, 129, 131, 133, 135, 139, 163, 215]
p = 0.25: h = 3.25 -&gt; value = 124.5000
p = 0.5: h = 6.50 -&gt; value = 130.0000
p = 0.75: h = 9.75 -&gt; value = 138.0000
p = 0.9: h = 11.70 -&gt; value = 199.4000
IQR = 13.5  fences: 104.25 158.25  extreme fences: 84.0 178.5
outliers: [163, 215]
extreme outliers: [215]
whisker ends: 118 139
mean = 138.5  median = 130.0
without outliers: mean = 128.4  median = 128.0</div>

<h3>Lời giải Bài 6</h3>
<p><strong>Nhận diện:</strong> "box plot", "five-number summary", "must be true" → bài 5.5.</p>
<p>(a) Lớp A: IQR = 41 − 22 = <strong>19</strong>, range = 58 − 10 = <strong>48</strong>. Lớp B: IQR = 36 − 27 = <strong>9</strong>, range = 44 − 18 = <strong>26</strong>. Lớp A phân tán hơn rõ rệt. Rào A: 22 − 28.5 = −6.5 và 41 + 28.5 = 69.5 → min 10 và max 58 đều trong rào → không ngoại lai. Rào B: 27 − 13.5 = 13.5 và 36 + 13.5 = 49.5 → min 18 và max 44 trong rào → không ngoại lai.<br>(i) <strong>Đúng</strong>: trên Q<sub>3</sub> = 41 có khoảng 25%. (ii) <strong>Sai</strong>: trung vị không bắt buộc có mặt trong dữ liệu (chẵn n thì là trung điểm hai số giữa). (iii) <strong>Đúng</strong>: hộp từ Q<sub>1</sub> đến Q<sub>3</sub> chứa khoảng 50%. (iv) <strong>Đúng</strong>: IQR 9 &lt; 19 và range 26 &lt; 48.<br>Thêm: lớp A có râu trên dài hơn (58 − 41 = 17 so với 22 − 10 = 12 ở râu dưới) → lệch nhẹ về phía điểm cao; lớp B gần đối xứng (râu 9 và 8).</p>
<p>(b) n = 8, n + 1 = 9, sắp xếp: 14, 17, 19, 22, 22, 22, 28, 31.<br>Q<sub>1</sub>: h = 2.25 → 17 + 0.25 × (19 − 17) = 17.5. Trung vị: h = 4.5 → (22 + 22)/2 = 22. Q<sub>3</sub>: h = 6.75 → 22 + 0.75 × (28 − 22) = 26.5. Năm số: 14, 17.5, 22, 26.5, 31 → đáp án <strong>(i)</strong>.<br>Vì sao các phương án khác sai: (ii) 18 và 25 là cách "nửa-nửa" (trung vị của mỗi nửa) — một cách khác, không phải Montgomery; (iii) 18.5 và 23.5 là cách "inclusive" của Excel QUARTILE.INC / NumPy; (iv) 17 và 28 là cách LÀM TRÒN vị trí h (2.25 → 2, 6.75 → 7) mà không nội suy. Nếu đề chỉ có một phương án khớp một cách nào đó thì chọn nó; nếu có hai thì chọn theo Montgomery.</p>
<pre><code class="language-python">from statistics import quantiles

def qm(data, p):
    x = sorted(data)
    h = p * (len(x) + 1)
    k = int(h)
    return x[k - 1] + (h - k) * (x[k] - x[k - 1]) if k &lt; len(x) else x[-1]

# (a) two classes, five-number summaries (min, Q1, median, Q3, max)
A = (10, 22, 30, 41, 58)
B = (18, 27, 31, 36, 44)
for name, s in (("A", A), ("B", B)):
    iqr = s[3] - s[1]
    print(name, "IQR =", iqr, " range =", s[4] - s[0], " fences:", s[1] - 1.5 * iqr, s[3] + 1.5 * iqr)
# (b) which box plot fits this data? n = 8
d = [14, 22, 19, 22, 31, 17, 22, 28]
x = sorted(d)
print("sorted:", x)
print("Montgomery:", (min(d), qm(d, 0.25), qm(d, 0.5), qm(d, 0.75), max(d)))
lower, upper = x[:4], x[4:]
print("half-half :", (min(d), (lower[1] + lower[2]) / 2, qm(d, 0.5), (upper[1] + upper[2]) / 2, max(d)))
print("Python exclusive:", quantiles(d, n=4), " inclusive:", quantiles(d, n=4, method="inclusive"))</code></pre>
<div class="out">A IQR = 19  range = 48  fences: -6.5 69.5
B IQR = 9  range = 26  fences: 13.5 49.5
sorted: [14, 17, 19, 22, 22, 22, 28, 31]
Montgomery: (14, 17.5, 22.0, 26.5, 31)
half-half : (14, 18.0, 22.0, 25.0, 31)
Python exclusive: [17.5, 22.0, 26.5]  inclusive: [18.5, 22.0, 23.5]</div>

<h3>Lời giải Bài 7</h3>
<p><strong>Nhận diện:</strong> "time sequence" + yêu cầu kết luận → bài 5.4, 5.5.</p>
<p>(1) Σ = 1565 → x̄ = 1565 / 12 = <strong>130.4167</strong>. Sắp xếp: 120, 121, 122, 125, 127, 128, 131, 133, 134, 138, 141, 145; số thứ 6 và thứ 7 là 128 và 131 nên trung vị = <strong>129.5</strong>; s = <strong>8.0731</strong>.<br>Q<sub>1</sub>: h = 0.25 × 13 = 3.25 → 122 + 0.25 × 3 = <strong>122.75</strong>. Q<sub>3</sub>: h = 9.75 → 134 + 0.75 × 4 = <strong>137</strong>. IQR = 14.25; 1.5 × 14.25 = 21.375 → rào 101.375 và 158.375. Mọi giá trị nằm trong → không có ngoại lai.</p>
<p>(2) 6 tuần đầu: x̄ = <strong>123.8333</strong>; 6 tuần cuối: x̄ = <strong>137</strong>. Có 8 trên 11 lần tăng so với tuần trước. Mỗi con số đều "bình thường", nhưng cả chuỗi đang đi lên.</p>
<p>(3) Xáo trộn thứ tự thì x̄, trung vị, Q<sub>1</sub>, Q<sub>3</sub> y hệt (chúng chỉ dùng GIÁ TRỊ, không dùng thứ tự); histogram và box plot cũng y hệt. Chỉ biểu đồ chuỗi thời gian thấy xu hướng — đúng thông điệp của Anscombe: tóm tắt số không thay cho việc nhìn dữ liệu.</p>
<p>(4) Kết luận mẫu: "Không có ngoại lai nhưng thời gian phản hồi đang tăng đều: trung bình 6 tuần cuối cao hơn 6 tuần đầu khoảng 13.2 ms (137 − 123.8333), và 8 trên 11 tuần tăng. Cần điều tra nguyên nhân (dữ liệu tăng, rò bộ nhớ, bản triển khai mới) trước khi nó chạm ngưỡng cam kết."</p>
<pre><code class="language-python">from statistics import mean, median, stdev

def qm(data, p):
    x = sorted(data)
    h = p * (len(x) + 1)
    k = int(h)
    return x[k - 1] + (h - k) * (x[k] - x[k - 1]) if k &lt; len(x) else x[-1]

# weekly average response time (ms), weeks 1..12, in time order (made-up)
w = [120, 122, 121, 125, 128, 127, 131, 134, 133, 138, 141, 145]
n = len(w)
print("mean =", round(mean(w), 4), " median =", median(w), " s =", round(stdev(w), 4))
q1, q3 = qm(w, 0.25), qm(w, 0.75)
iqr = q3 - q1
print("Q1 =", q1, " Q3 =", q3, " IQR =", iqr, " fences:", q1 - 1.5 * iqr, q3 + 1.5 * iqr)
print("outliers:", [v for v in w if v &lt; q1 - 1.5 * iqr or v &gt; q3 + 1.5 * iqr])
print("first 6 weeks: mean =", round(mean(w[:6]), 4), "  last 6 weeks: mean =", round(mean(w[6:]), 4))
print("week-to-week changes:", [w[i + 1] - w[i] for i in range(n - 1)])
print("weeks that went UP:", sum(1 for i in range(n - 1) if w[i + 1] &gt; w[i]), "of", n - 1)
for t, v in enumerate(w, 1):
    print(f"week {t:&gt;2} {v:&gt;3} " + "*" * ((v - 115) // 2))
# the SAME numbers shuffled: summary and box plot are identical, the time plot is not
w2 = [133, 120, 145, 127, 138, 122, 141, 125, 131, 134, 121, 128]
print("shuffled: mean =", round(mean(w2), 4), " median =", median(w2), " Q1 =", qm(w2, 0.25), " Q3 =", qm(w2, 0.75))</code></pre>
<div class="out">mean = 130.4167  median = 129.5  s = 8.0731
Q1 = 122.75  Q3 = 137.0  IQR = 14.25  fences: 101.375 158.375
outliers: []
first 6 weeks: mean = 123.8333   last 6 weeks: mean = 137
week-to-week changes: [2, -1, 4, 3, -1, 4, 3, -1, 5, 3, 4]
weeks that went UP: 8 of 11
week  1 120 **
week  2 122 ***
week  3 121 ***
week  4 125 *****
week  5 128 ******
week  6 127 ******
week  7 131 ********
week  8 134 *********
week  9 133 *********
week 10 138 ***********
week 11 141 *************
week 12 145 ***************
shuffled: mean = 130.4167  median = 129.5  Q1 = 122.75  Q3 = 137.0</div>

<h3>Lời giải Bài 8</h3>
<p><strong>Nhận diện:</strong> sample mean/standard deviation → s chia n − 1; "quartile", "IQR", "1.5 × IQR rule", "extreme outlier" → bài 5.5; seconds, 2 minutes longer → phép biến đổi y = a·x + b.</p>
<p>(a) Σ = 63.8; x̄ = 63.8 / 15 = <strong>4.2533</strong> minutes; s = <strong>1.6805</strong> minutes.<br>(b) Sắp xếp: 2.5, 2.8, 3.1, 3.2, 3.3, 3.6, 3.8, 3.9, 4.1, 4.2, 4.4, 4.8, 5.0, 5.6, 9.5. n + 1 = 16: h = 4, 8, 12 → Q<sub>1</sub> = <strong>3.2</strong>, median = <strong>3.9</strong>, Q<sub>3</sub> = <strong>4.8</strong>; IQR = 4.8 − 3.2 = <strong>1.6</strong>.<br>(c) 1.5 × 1.6 = 2.4 → rào dưới 0.8, rào trên 7.2. 9.5 &gt; 7.2 → <strong>9.5 là ngoại lai</strong>. Rào cực: 3 × 1.6 = 4.8 → 4.8 + 4.8 = 9.6; 9.5 &lt; 9.6 nên <strong>không phải ngoại lai cực</strong> — chỉ kém rào 0.1. Bẫy: nhìn "9.5 xa mọi số khác" rồi trả lời "cực" mà không tính.<br>(d) Bỏ 9.5 (n = 14): x̄ = 54.3 / 14 = <strong>3.8786</strong> (giảm 0.3748), s = 0.879; trung vị = (3.8 + 3.9)/2 = <strong>3.85</strong> (giảm 0.05). Trung bình đổi nhiều hơn rất nhiều (0.3748 so với 0.05) vì mỗi số đều góp vào tổng, còn trung vị chỉ phụ thuộc số ở giữa.<br>(e) y = 60x: ȳ = 60 × 4.2533 = <strong>255.2</strong> seconds; s<sub>y</sub> = 60 × 1.6805 = <strong>100.83</strong> seconds.<br>(f) y = x + 2: mean tăng thêm 2 → <strong>6.2533</strong>; standard deviation <strong>không đổi 1.6805</strong>.</p>
<pre><code class="language-python">from statistics import mean, median, stdev

def qm(data, p):
    x = sorted(data)
    h = p * (len(x) + 1)
    k = int(h)
    return x[k - 1] + (h - k) * (x[k] - x[k - 1]) if k &lt; len(x) else x[-1]

w = [3.8, 2.5, 9.5, 4.1, 3.2, 5.6, 3.6, 2.8, 4.4, 3.3, 4.8, 3.1, 3.9, 5.0, 4.2]   # minutes
n = len(w)
x = sorted(w)
print("sorted:", x)
print("(a) n =", n, " mean =", round(mean(w), 4), " s =", round(stdev(w), 4))
q1, q2, q3 = qm(w, 0.25), qm(w, 0.5), qm(w, 0.75)
iqr = round(q3 - q1, 4)
print("(b) Q1 =", q1, " median =", q2, " Q3 =", q3, " IQR =", iqr)
print("(c) fences:", round(q1 - 1.5 * iqr, 4), round(q3 + 1.5 * iqr, 4), " extreme fences:", round(q1 - 3 * iqr, 4), round(q3 + 3 * iqr, 4))
print("    outliers:", [v for v in x if v &gt; q3 + 1.5 * iqr or v &lt; q1 - 1.5 * iqr])
print("    extreme outliers:", [v for v in x if v &gt; q3 + 3 * iqr or v &lt; q1 - 3 * iqr])
c = [v for v in x if v &lt;= q3 + 1.5 * iqr]
print("(d) without the outlier: n =", len(c), " mean =", round(mean(c), 4), " s =", round(stdev(c), 4), " median =", round(median(c), 4))
sec = [60 * v for v in w]
print("(d) change: mean", round(mean(w) - mean(c), 4), " median", round(median(w) - median(c), 4))
print("(e) in seconds: mean =", round(mean(sec), 2), " s =", round(stdev(sec), 2), " median =", round(median(sec), 2))
print("    new waits: mean + 2 min =", round(mean([v + 2 for v in w]), 4), " s =", round(stdev([v + 2 for v in w]), 4))</code></pre>
<div class="out">sorted: [2.5, 2.8, 3.1, 3.2, 3.3, 3.6, 3.8, 3.9, 4.1, 4.2, 4.4, 4.8, 5.0, 5.6, 9.5]
(a) n = 15  mean = 4.2533  s = 1.6805
(b) Q1 = 3.2  median = 3.9  Q3 = 4.8  IQR = 1.6
(c) fences: 0.8 7.2  extreme fences: -1.6 9.6
    outliers: [9.5]
    extreme outliers: []
(d) without the outlier: n = 14  mean = 3.8786  s = 0.879  median = 3.85
(d) change: mean 0.3748  median 0.05
(e) in seconds: mean = 255.2  s = 100.83  median = 234.0
    new waits: mean + 2 min = 6.2533  s = 1.6805</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "xa" không có nghĩa là "cực".</strong> Ngoại lai (vượt rào 1.5·IQR) và ngoại lai cực (vượt rào 3·IQR) là hai ngưỡng khác nhau; Bài 5 có 215 là cực còn 163 chỉ là thường, Bài 8 có 9.5 chỉ là thường. Luôn tính cả hai rào từ Q<sub>1</sub>, Q<sub>3</sub> (không phải từ x̄ hay từ giá trị lớn nhất), và nhớ rào là Q ± 1.5·IQR chứ không phải Q ± 1.5.</p></div>

<h3>🐍 Kiểm chéo bằng mô phỏng Monte Carlo</h3>
<p>Ba điều của chương mà một công thức không đủ thuyết phục, nên ta cho máy thử hàng chục nghìn lần (random.seed cố định để chạy lại ra y nguyên): (a) vì sao s² chia n − 1; (b) quy tắc 1.5·IQR gắn nhãn "ngoại lai" cho cả dữ liệu hoàn toàn sạch; (c) một giá trị gõ nhầm làm trung bình nhảy bao xa so với trung vị.</p>
<pre><code class="language-python">import random
from statistics import mean, median, NormalDist

random.seed(2026)

def qm(data, p):
    x = sorted(data)
    h = p * (len(x) + 1)
    k = int(h)
    return x[k - 1] + (h - k) * (x[k] - x[k - 1]) if k &lt; len(x) else x[-1]

# (a) why n - 1: population N(50, 10^2) has variance 100; samples of size 5
T = 20000
by_n, by_n1 = 0.0, 0.0
for _ in range(T):
    s = [random.gauss(50, 10) for _ in range(5)]
    m = sum(s) / 5
    ss = sum((v - m) ** 2 for v in s)
    by_n += ss / 5
    by_n1 += ss / 4
print("(a) true variance = 100")
print("    average of SS / n       =", round(by_n / T, 2))
print("    average of SS / (n - 1) =", round(by_n1 / T, 2))

# (b) clean normal data still gets 'outliers' from the 1.5 IQR rule
for n in (20, 100):
    flagged_points, flagged_samples = 0, 0
    R = 4000
    for _ in range(R):
        s = [random.gauss(0, 1) for _ in range(n)]
        q1, q3 = qm(s, 0.25), qm(s, 0.75)
        i = q3 - q1
        k = sum(1 for v in s if v &lt; q1 - 1.5 * i or v &gt; q3 + 1.5 * i)
        flagged_points += k
        flagged_samples += k &gt; 0
    print(f"(b) n = {n:&gt;3}: share of points flagged = {flagged_points / (R * n):.4f}   samples with at least one flag = {flagged_samples / R:.4f}")
print("    theory for one point on the normal curve (two-sided):", round(2 * (1 - NormalDist().cdf(2.698)), 4))

# (c) one wild value (typing slip) in a sample of 11 response times, true mean 100
shift_mean, shift_median = 0.0, 0.0
R = 20000
for _ in range(R):
    s = [random.gauss(100, 15) for _ in range(11)]
    t = s[:]
    t[0] = 1000
    shift_mean += abs(mean(t) - mean(s))
    shift_median += abs(median(t) - median(s))
print("(c) one value replaced by 1000 in a sample of 11:")
print("    average move of the mean   =", round(shift_mean / R, 2))
print("    average move of the median =", round(shift_median / R, 2))</code></pre>
<div class="out">(a) true variance = 100
    average of SS / n       = 79.38
    average of SS / (n - 1) = 99.23
(b) n =  20: share of points flagged = 0.0120   samples with at least one flag = 0.1770
(b) n = 100: share of points flagged = 0.0086   samples with at least one flag = 0.4973
    theory for one point on the normal curve (two-sided): 0.007
(c) one value replaced by 1000 in a sample of 11:
    average move of the mean   = 81.8
    average move of the median = 1.82</div>
<p>Đọc kết quả. (a) Phương sai thật là 100: chia n cho trung bình ≈ 79 (thấp hơn khoảng một phần năm khi n = 5, đúng (n − 1)/n × 100 = 80), chia n − 1 cho ≈ 99, tức không chệch. (b) Dữ liệu chuẩn hoàn toàn sạch mà vẫn có khoảng 0.9–1.2% điểm bị gắn nhãn và, với n = 100, gần một nửa số mẫu có ít nhất một "ngoại lai": nhãn ngoại lai nghĩa là "đáng nhìn lại", chưa bao giờ nghĩa là "sai". (c) Thay một giá trị bằng 1000 trong mẫu 11 số, trung bình trôi trung bình 81.8 (đúng (1000 − 100)/11), còn trung vị chỉ trôi chừng 1.82.</p>

<h3>🚀 Thử thách thêm</h3>
<p>(Ngoài giáo trình, không thi.) Công thức nhanh s² = (Σx² − (Σx)²/n)/(n − 1) đúng về đại số, nhưng trên máy với số lớn sát nhau nó có thể mất sạch chữ số. Thử ba cách tính cho hai dãy có cùng độ rộng (phương sai thật 30): dãy nhỏ 4, 7, 13, 16 và dãy cộng thêm 10<sup>9</sup>. Thuật toán một lượt của Welford cập nhật trung bình và tổng bình phương độ lệch từng quan sát nên không bị. Nếu bạn làm việc với log hay số liệu đo có "mốc" rất lớn, đây là lý do thư viện dùng cách này.</p>
<pre><code class="language-python">from statistics import mean, variance

# Challenge: the shortcut formula versus a numerically safe one-pass method (Welford)
def shortcut(x):
    n = len(x)
    return (sum(v * v for v in x) - sum(x) ** 2 / n) / (n - 1)

def welford(x):
    m, ss, k = 0.0, 0.0, 0
    for v in x:
        k += 1
        d = v - m
        m += d / k
        ss += d * (v - m)
    return ss / (k - 1)

small = [4, 7, 13, 16]
big = [10 ** 9 + v for v in small]            # same spread, huge offset
print("true variance of both lists = 30")
print("small offset: shortcut =", shortcut(small), " welford =", welford(small), " statistics.variance =", variance(small))
print("huge offset : shortcut =", shortcut(big), " welford =", welford(big), " statistics.variance =", variance(big))
print("fix by hand: subtract any constant first, e.g. the first value:", shortcut([v - big[0] for v in big]))</code></pre>
<div class="out">true variance of both lists = 30
small offset: shortcut = 30.0  welford = 30.0  statistics.variance = 30
huge offset : shortcut = 0.0  welford = 30.0  statistics.variance = 30
fix by hand: subtract any constant first, e.g. the first value: 30.0</div>
<p>Cách chữa bằng tay: trừ mọi giá trị đi một hằng số (ví dụ giá trị đầu tiên) trước khi tính — phương sai không đổi khi dịch cả dãy (Bài 2c), nhưng các số trở nên nhỏ.</p>

<h3>🎯 Từ bài tập tới phòng thi</h3>
<p><strong>(a) Các dạng câu chương 5 trong PT và FE</strong> (rút từ đề thật, nói định tính): trung vị của một danh sách ngắn (n chẵn và n lẻ) · mode của danh sách hoặc bảng tần số · trung bình và phương sai mẫu của vài số (phương án nhiễu: chia n, hoặc độ lệch chuẩn thay phương sai) · đọc thân-lá: liệt kê giá trị của một thân, tính trung bình và trung vị, tìm Q<sub>3</sub> · chọn bảng tần số đúng trong ba bảng (đếm, phần trăm, tích luỹ) · câu khái niệm "tứ phân vị thứ hai = phân vị 50 = trung vị" · "bao nhiêu phát biểu về box plot là đúng" (không có số nào bắt buộc có mặt trong dữ liệu) · chọn box plot đúng cho một dữ liệu nhỏ bằng cách tính tóm tắt năm số.</p>
<p><strong>(b) Sáu câu trắc nghiệm kiểu đề thật</strong> (số khác đề thật; mọi đáp số kiểm bằng chương trình 12 ở dưới):</p>
<p><strong>Câu 1.</strong> The numbers of bugs found in 8 code reviews are 6, 2, 9, 4, 4, 7, 1, 5. The sample median is ______. A. 4 · B. 4.5 · C. 5 · D. 4.75<br><strong>Đáp án B.</strong> Sắp xếp: 1, 2, 4, 4, 5, 6, 7, 9; n = 8 chẵn → trung bình số thứ 4 và 5 = (4 + 5)/2 = 4.5. Vì sao hấp dẫn mà sai: A = 4 là mode (và là số thứ 4); C = 5 là số thứ 5 — quên lấy trung bình hai số giữa; D = 4.75 là trung BÌNH (38/8), nhầm trung bình với trung vị.</p>
<p><strong>Câu 2.</strong> A sample consists of 5, 9, 7, 11, 8. Find the sample mean and sample variance. A. 8 and 4 · B. 8 and 5 · C. 8 and 2.2361 · D. 8 and 20<br><strong>Đáp án B.</strong> x̄ = 40/5 = 8; Σ(x − x̄)² = 9 + 1 + 1 + 9 + 0 = 20; s² = 20/(5 − 1) = 5. A = 20/5 = 4 là phương sai TỔNG THỂ (chia n); C = √5 là độ lệch chuẩn; D = 20 là tổng bình phương chưa chia.</p>
<p><strong>Câu 3.</strong> For the data 20, 22, 23, 25, 26, 27, 29, 31, 38, 45, how many values are outliers by the 1.5 × IQR rule? A. 0 · B. 1 · C. 2 · D. 3<br><strong>Đáp án A.</strong> n = 10, n + 1 = 11. Q<sub>1</sub>: h = 2.75 → 22 + 0.75 × 1 = 22.75. Q<sub>3</sub>: h = 8.25 → 31 + 0.25 × 7 = 32.75. IQR = 10; rào: 22.75 − 15 = 7.75 và 32.75 + 15 = 47.75. Mọi giá trị nằm trong → 0 ngoại lai. B hấp dẫn vì 45 "trông xa"; C xuất hiện nếu dùng Q<sub>3</sub> + 1.5 = 34.25 (quên nhân với IQR) rồi gắn nhãn 38 và 45; D không có lý do nào — phương án làm đầy.</p>
<p><strong>Câu 4.</strong> A student's score is at the third quartile of a class of 40 students. About how many students scored at or above her score? A. 10 · B. 30 · C. 20 · D. 3<br><strong>Đáp án A.</strong> Q<sub>3</sub> có khoảng 75% dữ liệu ≤ nó và khoảng 25% ≥ nó: 0.25 × 40 = 10. B = 30 là số bạn điểm thấp hơn; C = 20 nhầm với trung vị; D = 3 nhầm "tứ phân vị thứ ba" thành "3 người".</p>
<p><strong>Câu 5.</strong> The response times (ms) are 52, 47, 61, 55, 49, 58, 66, 50, 53, 60. Using the textbook method, find the third quartile Q<sub>3</sub>. A. 59 · B. 59.5 · C. 60.25 · D. 61<br><strong>Đáp án C.</strong> Sắp xếp: 47, 49, 50, 52, 53, 55, 58, 60, 61, 66; h = 0.75 × 11 = 8.25 → x<sub>(8)</sub> + 0.25 (x<sub>(9)</sub> − x<sub>(8)</sub>) = 60 + 0.25 × 1 = 60.25. A = 59 dùng n·p = 7.5 (trung bình số thứ 7 và 8); B = 59.5 là cách "inclusive" của Excel QUARTILE.INC; D = 61 làm tròn h = 8.25 lên 9. Cả ba phương án nhiễu là đáp số của một lỗi hay gặp.</p>
<p><strong>Câu 6.</strong> The temperature of a server room has sample mean 20 °C and sample standard deviation 3 °C. In degrees Fahrenheit (F = 1.8C + 32) the sample mean and standard deviation are A. 68 and 37.4 · B. 68 and 5.4 · C. 36 and 5.4 · D. 68 and 9.72<br><strong>Đáp án B.</strong> Trung bình: 1.8 × 20 + 32 = 68. Độ lệch chuẩn: |1.8| × 3 = 5.4 (phần + 32 không ảnh hưởng độ rộng). A cộng nhầm 32 vào s (37.4); C quên +32 ở trung bình (36); D = 1.8² × 3 nhân bình phương lên độ lệch chuẩn (9.72) — chỉ phương sai mới nhân a².</p>
<pre><code class="language-python">from statistics import mean, median, variance, stdev, pvariance

def qm(data, p):
    x = sorted(data)
    h = p * (len(x) + 1)
    k = int(h)
    return x[k - 1] + (h - k) * (x[k] - x[k - 1]) if k &lt; len(x) else x[-1]

# Q1: median of 8 values
d = [6, 2, 9, 4, 4, 7, 1, 5]
print("Q1: sorted", sorted(d), " median =", median(d), " mean =", mean(d), " (A 4, B 4.5, C 5, D 4.75)")
# Q2: mean and sample variance
d = [5, 9, 7, 11, 8]
print("Q2: mean =", mean(d), " s^2 =", variance(d), " pvariance =", pvariance(d), " s =", round(stdev(d), 4), " SS =", sum((v - mean(d)) ** 2 for v in d))
# Q3: how many outliers
d = [20, 22, 23, 25, 26, 27, 29, 31, 38, 45]
q1, q3 = qm(d, 0.25), qm(d, 0.75)
iqr = q3 - q1
print("Q3: Q1 =", q1, " Q3 =", q3, " IQR =", iqr, " fences:", q1 - 1.5 * iqr, q3 + 1.5 * iqr, " outliers:", [v for v in d if v &lt; q1 - 1.5 * iqr or v &gt; q3 + 1.5 * iqr])
print("    wrong rule Q3 + 1.5 =", q3 + 1.5, "-&gt; flags", [v for v in d if v &gt; q3 + 1.5])
# Q4: a class of 40 students, third quartile
print("Q4: about", 0.25 * 40, "students at or above Q3")
# Q5: third quartile, n = 10
d = [52, 47, 61, 55, 49, 58, 66, 50, 53, 60]
x = sorted(d)
h = 0.75 * (len(x) + 1)
print("Q5: sorted", x, " h =", h, " Q3 =", qm(d, 0.75), " round up -&gt;", x[int(h)], " n*p =", 0.75 * len(x), "-&gt; avg of x7,x8 =", (x[6] + x[7]) / 2, " inclusive =", x[6] + 0.75 * (x[7] - x[6]))
# Q6: temperature conversion
m, s = 20, 3
print("Q6: mean_F =", 1.8 * m + 32, " s_F =", 1.8 * s, " (wrong: 1.8*s + 32 =", 1.8 * s + 32, ", 1.8^2*s =", round(1.8 ** 2 * s, 2), ", mean without +32 =", 1.8 * m, ")")</code></pre>
<div class="out">Q1: sorted [1, 2, 4, 4, 5, 6, 7, 9]  median = 4.5  mean = 4.75  (A 4, B 4.5, C 5, D 4.75)
Q2: mean = 8  s^2 = 5  pvariance = 4  s = 2.2361  SS = 20
Q3: Q1 = 22.75  Q3 = 32.75  IQR = 10.0  fences: 7.75 47.75  outliers: []
    wrong rule Q3 + 1.5 = 34.25 -&gt; flags [38, 45]
Q4: about 10.0 students at or above Q3
Q5: sorted [47, 49, 50, 52, 53, 55, 58, 60, 61, 66]  h = 8.25  Q3 = 60.25  round up -&gt; 61  n*p = 7.5 -&gt; avg of x7,x8 = 59.0  inclusive = 59.5
Q6: mean_F = 68.0  s_F = 5.4  (wrong: 1.8*s + 32 = 37.4 , 1.8^2*s = 9.72 , mean without +32 = 36.0 )</div>
<p><strong>(c) Mẹo làm nhanh + cách tự kiểm.</strong> Dãy số nhỏ: sắp xếp ngay, đánh số 1, 2, 3… lên đầu từng số rồi mới tìm vị trí. x̄ phải nằm giữa min và max; s ≥ 0 và thường nhỏ hơn range; Q<sub>1</sub> ≤ trung vị ≤ Q<sub>3</sub>; với n chẵn, trung vị là trung điểm hai số giữa nên có thể không có trong dữ liệu. Nếu số của bạn lệch phương án gần nhất nửa đơn vị, thử cách "nửa-nửa" rồi cách inclusive, chọn phương án gần kết quả Montgomery nhất. Trên máy tính cầm tay ở chế độ thống kê, nhớ phân biệt phím σ<sub>n</sub> (chia n) với s hay σ<sub>n−1</sub> (chia n − 1) — kiểm bằng dãy 1, 2, 3, 4, 5: s = 1.5811.</p>
<p><strong>(d) Bẫy hay sai:</strong> quên sắp xếp; đếm vị trí từ 0; dùng n·p thay vì (n + 1)·p; chia n khi đề nói "sample"; dùng Q ± 1.5 thay vì Q ± 1.5·IQR; cho là "ngoại lai" thì phải "cực"; tin trung bình cho dữ liệu có hai cụm; quên thân rỗng trong thân-lá; nhầm "hộp chứa 25%" (đúng là 50%).</p>

<h3>Ở công ty làm thế nào</h3>
<p>Mỗi tuần, nhóm vận hành xem báo cáo thời gian phản hồi API. Người mới hay nhìn trung bình; người có kinh nghiệm nhìn trung vị và các phân vị p90, p95, p99, vì trải nghiệm của "người dùng chậm nhất" mới làm họ bỏ đi. Đoạn mã dưới mô phỏng 500 request (số giả định, phân phối lệch phải như thật) và cho thấy một hệ thống có thể "trung bình 112 ms" mà vẫn có request chậm gấp đôi, gấp ba.</p>
<pre><code class="language-python">import random
from statistics import mean, median, quantiles

random.seed(2931)
# SIMULATED API latencies (ms): most requests fast, a few slow (right-skewed), 500 requests
lat = [round(random.lognormvariate(4.6, 0.5)) for _ in range(500)]
q = quantiles(lat, n=100)
print("n =", len(lat), " mean =", round(mean(lat), 1), " median =", median(lat))
print("p90 =", round(q[89], 1), " p95 =", round(q[94], 1), " p99 =", round(q[98], 1), " max =", max(lat))
slow = sum(1 for v in lat if v &gt; 300)
print("requests slower than 300 ms:", slow, "=", round(slow / len(lat), 4))
print("share of requests below the MEAN:", round(sum(1 for v in lat if v &lt; mean(lat)) / len(lat), 4))</code></pre>
<div class="out">n = 500  mean = 112.1  median = 101.0
p90 = 187.0  p95 = 221.8  p99 = 298.9  max = 431
requests slower than 300 ms: 4 = 0.008
share of requests below the MEAN: 0.596</div>
<p>Công cụ thật: Excel (QUARTILE.EXC cho cách Montgomery, QUARTILE.INC cho cách inclusive); Python (statistics.quantiles, hoặc pandas describe khi đã cài); SQL (PostgreSQL có percentile_cont để lấy trung vị và p95, nó nội suy kiểu inclusive nên có thể lệch nhẹ so với tính tay Montgomery). Điểm cốt lõi: biết công cụ của bạn dùng cách nào và đừng trộn hai cách trong một báo cáo. Ngoại lai thì điều tra trước khi xoá: request chậm bất thường thường chính là lỗi bạn cần sửa. Với dữ liệu có thứ tự thời gian (số lỗi mỗi giờ, thời gian phản hồi theo tuần), luôn vẽ chuỗi thời gian trước khi viết "trung bình là…".</p>
<p>Muốn học sâu: khoá Statistics &amp; Data Science bài <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-2-1-thong-ke-mo-ta">2.1 — thống kê mô tả chịu được ngoại lệ</a> (trung vị, IQR, MAD, trung bình cắt) và bài <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-2-2-phan-phoi-ngoai-le">2.2 — phân phối, độ lệch và ngoại lệ</a>.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Báo cáo thời gian phản hồi: dùng trung bình hay p95?"</strong> — Cả hai nhưng vai khác nhau: trung bình bị vài request cực chậm kéo đi và che mất trải nghiệm xấu; p95 (hoặc p99) cho biết "5% request chậm nhất chậm cỡ nào". Dữ liệu thời gian thường lệch phải nên trung vị và phân vị là cặp chính; cần n đủ lớn để phân vị cao có nghĩa.</li>
<li><strong>"Trung bình 200 ms mà trung vị 90 ms nói lên điều gì?"</strong> — Phân phối lệch phải mạnh: đa số request nhanh nhưng một số ít rất chậm kéo trung bình lên. Việc cần làm: xem histogram, p95/p99, và điều tra nhóm request chậm.</li>
<li><strong>"Có nên xoá ngoại lai không?"</strong> — Không xoá chỉ vì nó làm đồ thị xấu. Kiểm tra nguồn (lỗi gõ, cảm biến hỏng); nếu là dữ liệu thật hiếm thì giữ và nghiên cứu; báo cáo kèm cả hai kết quả có và không có nó.</li>
</ul>

<h3>★ Nâng cao / ngoài giáo trình (không thi)</h3>
<p>Ngoài giáo trình, vì vậy đọc cho biết: (1) Thuật toán Welford ở Thử thách tính phương sai một lượt cho luồng dữ liệu vô hạn (log, cảm biến) mà không cần giữ cả dãy. (2) Khi có ngoại lai, người làm dữ liệu dùng các thước đo "chịu được" như độ lệch tuyệt đối trung vị (MAD) và trung bình cắt (bỏ vài phần trăm hai đầu rồi mới lấy trung bình) — khoá Statistics &amp; Data Science bài 2.1 dạy cả hai. (3) Số lớp của histogram còn có các quy tắc khác ngoài √n, ví dụ quy tắc Sturges và Freedman–Diaconis (dùng IQR); đề thi MAS291 theo √n và theo bề rộng w ≥ (max − min)/k. (4) Bốn tập dữ liệu của Anscombe (1973) và cuốn Exploratory Data Analysis của Tukey (1977, phổ biến box plot) là hai cột mốc của ý "hãy vẽ dữ liệu trước khi tin con số".</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Dữ liệu: thời gian chờ máy giặt của 7 bạn ở ký túc xá (phút, số ví dụ): 12, 8, 15, 9, 30, 11, 10. Trên giấy, sắp xếp và tính x̄, trung vị, s (chia n − 1).</li><li>Tính Q<sub>1</sub>, Q<sub>3</sub> bằng h = p(n + 1) (n = 7 nên h nguyên), IQR và hai rào 1.5·IQR; tìm ngoại lai và xét có phải ngoại lai cực không.</li><li>Chạy chương trình dưới và đối chiếu từng số.</li><li>Viết một câu: nên báo "thời gian chờ điển hình" bằng trung bình hay trung vị, vì sao?</li></ol><p><strong>Đạt khi:</strong> bạn có x̄ = 13.5714, trung vị = 11, s = 7.5907, Q<sub>1</sub> = 9, Q<sub>3</sub> = 15, IQR = 6, rào 0 và 24, ngoại lai duy nhất là 30 và nó KHÔNG phải ngoại lai cực (rào cực trên là 33).</p></div>
<pre><code class="language-python">from statistics import mean, median, stdev

def qm(data, p):
    x = sorted(data)
    h = p * (len(x) + 1)
    k = int(h)
    return x[k - 1] + (h - k) * (x[k] - x[k - 1]) if k &lt; len(x) else x[-1]

w = [12, 8, 15, 9, 30, 11, 10]          # waiting minutes at the dorm laundry, 7 students (made-up)
x = sorted(w)
n = len(x)
print("sorted:", x, " n =", n)
print("mean =", round(mean(w), 4), " median =", median(w), " s =", round(stdev(w), 4))
q1, q3 = qm(w, 0.25), qm(w, 0.75)
iqr = q3 - q1
print("Q1 =", q1, " Q3 =", q3, " IQR =", iqr, " fences:", q1 - 1.5 * iqr, q3 + 1.5 * iqr, " extreme fences:", q1 - 3 * iqr, q3 + 3 * iqr)
print("outliers:", [v for v in w if v &lt; q1 - 1.5 * iqr or v &gt; q3 + 1.5 * iqr])</code></pre>
<div class="out">sorted: [8, 9, 10, 11, 12, 15, 30]  n = 7
mean = 13.5714  median = 11  s = 7.5907
Q1 = 9.0  Q3 = 15.0  IQR = 6.0  fences: 0.0 24.0  extreme fences: -9.0 33.0
outliers: [30]</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">sample mean x̄ (trung bình mẫu)</span><span class="v">Tổng các quan sát chia cho n; "tâm cân bằng" của dữ liệu, nhạy với ngoại lai.</span></div>
<div class="kv"><span class="k">sample variance s² (phương sai mẫu)</span><span class="v">Σ(x − x̄)² chia cho n − 1; s là căn bậc hai, cùng đơn vị với dữ liệu.</span></div>
<div class="kv"><span class="k">median / mode (trung vị / yếu vị)</span><span class="v">Số ở giữa sau khi sắp xếp / giá trị xuất hiện nhiều nhất.</span></div>
<div class="kv"><span class="k">quartile, percentile (tứ phân vị, phân vị)</span><span class="v">Q<sub>1</sub>, Q<sub>2</sub>, Q<sub>3</sub> chia dữ liệu thành bốn phần gần bằng nhau; vị trí h = p(n + 1) theo Montgomery.</span></div>
<div class="kv"><span class="k">IQR (khoảng tứ phân vị)</span><span class="v">Q<sub>3</sub> − Q<sub>1</sub>: bề rộng của 50% dữ liệu ở giữa.</span></div>
<div class="kv"><span class="k">outlier, extreme outlier (ngoại lai, ngoại lai cực)</span><span class="v">Vượt rào Q ± 1.5·IQR; vượt rào Q ± 3·IQR. Là điểm "đáng nhìn lại", chưa chắc là lỗi.</span></div>
<div class="kv"><span class="k">stem-and-leaf, histogram (thân-lá, biểu đồ cột tần số)</span><span class="v">Hai cách vẽ phân phối; thân-lá giữ nguyên giá trị, histogram gộp theo lớp [a, b).</span></div>
<div class="kv"><span class="k">time sequence plot (biểu đồ chuỗi thời gian)</span><span class="v">Vẽ giá trị theo thứ tự thời gian để thấy xu hướng, chu kỳ mà các tóm tắt không thấy.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Làm theo năm bước: ghi n và từ khoá, sắp xếp, chọn công thức, thay số từng dòng, kiểm độ lớn và chạy Python.</li>
<li>Mẫu thì s² chia n − 1; đổi đơn vị y = a·x + b thì ȳ = a·x̄ + b và s<sub>y</sub> = |a|·s<sub>x</sub>, dịch chuyển không đổi độ rộng.</li>
<li>Vị trí phân vị theo Montgomery là h = p(n + 1) rồi nội suy; rào ngoại lai là Q ± 1.5·IQR (cực: 3·IQR).</li>
<li>Trung bình nhạy với ngoại lai, trung vị và IQR thì chịu được; hai cụm làm "tâm" rơi vào khoảng trống.</li>
<li>Tóm tắt số và box plot không biết thứ tự thời gian: dữ liệu theo thời gian phải vẽ chuỗi thời gian.</li>
<li>Mốc dự án 4: tóm tắt số + bảng tần số + box plot + săn ngoại lai (có chỉ số dòng, báo cả hai kết quả) + một trang docs/milestone-4.md.</li>
</ul>

<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-7-quiz"><span class="lc-ico">📝</span><span class="lc-body"><span class="lc-title">Bài 5.7 — Kiểm tra chương 5 (8 câu)</span><span class="lc-sub">Làm ngay sau bài này để biết bạn đã vững chương 5 chưa.</span></span></a>
<a class="link-card" href="/exam?course=MAS291"><span class="lc-ico">🎯</span><span class="lc-body"><span class="lc-title">Phòng thi MAS291</span><span class="lc-sub">Luyện câu PT/FE thật trong thời gian giới hạn.</span></span></a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Python — module statistics</span><span class="lc-sub">mean, median, variance, stdev, pvariance, quantiles: biết hàm nào chia n, hàm nào chia n − 1.</span></span></a>
<a class="link-card" href="https://www.itl.nist.gov/div898/handbook/eda/section3/boxplot.htm" target="_blank" rel="noopener"><span class="lc-ico">📦</span><span class="lc-body"><span class="lc-title">NIST e-Handbook — Box plot</span><span class="lc-sub">Cách dựng và đọc box plot, kèm ví dụ thực tế.</span></span></a>
</div>
`,
    },
    {
      title: "5.7 — Chapter 5 quiz|||5.7 — Kiểm tra Chương 5",
      slug: "mas291-d5-7-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu kiểm tra Chương 5: trung bình và phương sai mẫu, thân-lá, bảng tần số, histogram, tứ phân vị, IQR, ngoại lai và box plot.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 5 · Lesson 5.7 · Quiz — Montgomery Chapter 6 (FLM sessions 27–30)</span>
<h2>Eight questions that show whether Chapter 5 really stuck</h2>
<p class="lead">The questions follow the lesson order (5.3 → 5.5) and look like Progress Test and Final Exam items: numeric problems and short concept checks. Work each one on paper first, then pick an option. Chapter 5 is descriptive statistics; Chapter 6 starts sampling distributions.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can compute x̄ and s² = Σ(xᵢ − x̄)²/(n − 1) (Σ is read "sigma": add them all up), including from the shortcut with Σx and Σx².</li>
<li>I know what a shift and a scale do: for y = a·x + b, ȳ = a·x̄ + b but s²(y) = a²·s²(x) — the shift b disappears.</li>
<li>I can read a stem-and-leaf diagram back into data and find the mean and median (n even: average the two middle values).</li>
<li>I can use class midpoints in a frequency table: x̄ ≈ Σ fᵢmᵢ / n.</li>
<li>I know which way a skewed histogram pulls the mean compared with the median.</li>
<li>I can find Q1, Q3 and IQR by Montgomery's position h = p(n + 1), then the 1.5·IQR fences and the meaning of a box plot.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — the most-missed question: the quartile method (question 6).</strong> Excel, Python and your calculator can give a slightly different IQR from the textbook. 15.25 (inclusive method) looks just as reasonable as 19.75 on a calculator screen. In this course, the exam follows Montgomery: sort, compute h = p(n + 1), then interpolate between neighbours. See lesson 5.5 if you are unsure.</p></div>
<h3>The chapter in one line</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">5.3</span><span class="lz-t">Numerical summaries</span><span class="lz-d">x̄, median; s² divides by n − 1; shortcut formula; y = a·x + b.</span></div>
<div class="lz-step"><span class="lz-k">5.4</span><span class="lz-t">Plots and tables</span><span class="lz-d">Stem-and-leaf read-back; x̄ ≈ Σ fᵢmᵢ/n; skew moves the mean.</span></div>
<div class="lz-step"><span class="lz-k">5.5</span><span class="lz-t">Quartiles, box plots</span><span class="lz-d">h = p(n + 1); IQR = Q3 − Q1; fences Q1 − 1.5·IQR, Q3 + 1.5·IQR.</span></div>
</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Questions 1–2</span><span class="lz-v">Lesson 5.3 — mean, variance, shortcut, linear change.</span></div>
<div class="lz-layer"><span class="lz-k">Questions 3–5</span><span class="lz-v">Lesson 5.4 — stem-and-leaf, frequency table, histogram shape.</span></div>
<div class="lz-layer"><span class="lz-k">Questions 6–8</span><span class="lz-v">Lesson 5.5 — quartiles, IQR, outlier fence, box plot.</span></div>
</div>
<h3>Keywords that tell you which method</h3>
<table><thead><tr><th>Keyword in the question</th><th>What it signals</th></tr></thead><tbody><tr><td>sample variance / sample standard deviation</td><td>divide by n − 1 (not n); standard deviation = √(variance).</td></tr><tr><td>stem-and-leaf … mean and median</td><td>read the data back first; n even ⇒ median = average of the two middle values.</td></tr><tr><td>frequency table … class midpoints</td><td>x̄ ≈ Σ fᵢmᵢ / n — weight by the frequencies.</td></tr><tr><td>skewed to the right / long tail</td><td>mean is pulled toward the tail: mean &gt; median.</td></tr><tr><td>quartile / IQR / outlier</td><td>h = p(n + 1) with interpolation; fences ±1.5·IQR; extreme outliers beyond 3·IQR.</td></tr><tr><td>box plot … how many statements are correct</td><td>five-number summary only: each quarter of the data lies between neighbouring marks; the median need not be a data value.</td></tr></tbody></table>
<p>Every answer in this quiz was verified with Python (see <code>01-quiz.py</code> in the lesson materials). Stuck on a question? Re-read the lesson named in the flow above.</p>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-6-lab"><span class="lc-ico">🧪</span><span class="lc-body"><span class="lc-title">Lesson 5.6 — Chapter 5 exercises</span><span class="lc-sub">Longer problems with full worked solutions, if the quiz showed a weak spot.</span></span></a>
<a class="link-card" href="/exam?course=MAS291"><span class="lc-ico">📝</span><span class="lc-body"><span class="lc-title">Practice exams for MAS291</span><span class="lc-sub">More real-style Progress Test and Final Exam questions.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 5 · Bài 5.7 · Kiểm tra — Montgomery Chương 6 (FLM buổi 27–30)</span>
<h2>Tám câu cho thấy Chương 5 đã thật sự đọng lại chưa</h2>
<p class="lead">Các câu theo thứ tự bài (5.3 → 5.5) và giống câu Progress Test / Final Exam: bài toán có số và vài câu khái niệm ngắn. Hãy làm từng câu ra giấy trước rồi mới chọn phương án. Chương 5 là thống kê mô tả (descriptive statistics); Chương 6 bắt đầu phân phối mẫu.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi tính được x̄ và s² = Σ(xᵢ − x̄)²/(n − 1) (Σ đọc là xích-ma, nghĩa là cộng hết lại), kể cả từ công thức nhanh với Σx và Σx².</li>
<li>Tôi biết dịch chuyển và co giãn làm gì: với y = a·x + b thì ȳ = a·x̄ + b nhưng s²(y) = a²·s²(x) — phần dịch b biến mất.</li>
<li>Tôi đọc ngược biểu đồ thân-lá (stem-and-leaf) ra dữ liệu và tìm được trung bình, trung vị (n chẵn: lấy trung bình hai số giữa).</li>
<li>Tôi dùng điểm giữa lớp (class midpoint) trong bảng tần số (frequency table): x̄ ≈ Σ fᵢmᵢ / n.</li>
<li>Tôi biết histogram lệch (skewed) kéo trung bình về phía nào so với trung vị.</li>
<li>Tôi tìm được Q1, Q3, IQR theo vị trí h = p(n + 1) của Montgomery, rồi rào 1.5·IQR và đọc được box plot (biểu đồ hộp).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — câu hay sai nhất: cách tính tứ phân vị (câu 6).</strong> Excel, Python và máy tính cầm tay có thể cho IQR hơi khác giáo trình. 15.25 (cách inclusive) trên màn hình máy tính trông hợp lý y như 19.75. Trong môn này đề theo Montgomery: sắp xếp, tính h = p(n + 1), rồi nội suy giữa hai số kề nhau. Chưa chắc thì xem lại bài 5.5.</p></div>
<h3>Mạch chương 5 trong một dòng</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">5.3</span><span class="lz-t">Tóm tắt số</span><span class="lz-d">x̄, trung vị; s² chia n − 1; công thức nhanh; y = a·x + b.</span></div>
<div class="lz-step"><span class="lz-k">5.4</span><span class="lz-t">Biểu đồ và bảng</span><span class="lz-d">Đọc ngược thân-lá; x̄ ≈ Σ fᵢmᵢ/n; lệch kéo trung bình.</span></div>
<div class="lz-step"><span class="lz-k">5.5</span><span class="lz-t">Tứ phân vị, box plot</span><span class="lz-d">h = p(n + 1); IQR = Q3 − Q1; rào Q1 − 1.5·IQR, Q3 + 1.5·IQR.</span></div>
</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Câu 1–2</span><span class="lz-v">Bài 5.3 — trung bình, phương sai, công thức nhanh, đổi tuyến tính.</span></div>
<div class="lz-layer"><span class="lz-k">Câu 3–5</span><span class="lz-v">Bài 5.4 — thân-lá, bảng tần số, hình dạng histogram.</span></div>
<div class="lz-layer"><span class="lz-k">Câu 6–8</span><span class="lz-v">Bài 5.5 — tứ phân vị, IQR, rào ngoại lai (outlier), box plot.</span></div>
</div>
<h3>Từ khoá báo hiệu phương pháp</h3>
<table><thead><tr><th>Từ khoá trong đề</th><th>Báo hiệu</th></tr></thead><tbody><tr><td>sample variance / sample standard deviation</td><td>phương sai / độ lệch chuẩn mẫu: chia n − 1 (không phải n); độ lệch chuẩn = √phương sai.</td></tr><tr><td>stem-and-leaf … mean and median</td><td>đọc ngược ra dữ liệu trước; n chẵn ⇒ trung vị (median) = trung bình hai số giữa.</td></tr><tr><td>frequency table … class midpoints</td><td>bảng tần số, điểm giữa lớp: x̄ ≈ Σ fᵢmᵢ / n — nhân theo tần số.</td></tr><tr><td>skewed to the right / long tail</td><td>lệch phải / đuôi dài: trung bình bị kéo về phía đuôi nên mean &gt; median.</td></tr><tr><td>quartile / IQR / outlier</td><td>tứ phân vị / khoảng tứ phân vị / ngoại lai: h = p(n + 1) có nội suy; rào ±1.5·IQR; ngoại lai cực vượt 3·IQR.</td></tr><tr><td>box plot … how many statements are correct</td><td>chỉ có năm số (min, Q1, median, Q3, max): mỗi phần tư dữ liệu nằm giữa hai vạch kề nhau; trung vị không nhất thiết là một giá trị của dữ liệu.</td></tr></tbody></table>
<p>Mọi đáp án của bài kiểm tra này đã được kiểm bằng Python (tệp <code>01-quiz.py</code> trong tài liệu bài). Kẹt ở câu nào thì đọc lại bài tương ứng trong mạch trên.</p>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-6-lab"><span class="lc-ico">🧪</span><span class="lc-body"><span class="lc-title">Bài 5.6 — Bài tập chương 5</span><span class="lc-sub">Bài dài hơn có lời giải từng bước, nếu quiz lộ ra chỗ yếu.</span></span></a>
<a class="link-card" href="/exam?course=MAS291"><span class="lc-ico">📝</span><span class="lc-body"><span class="lc-title">Phòng thi MAS291</span><span class="lc-sub">Thêm câu Progress Test và Final Exam kiểu đề thật.</span></span></a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A sample of n = 8 response times (ms) has Σx = 96 and Σx² = 1224. What is the sample variance s²?|||Một mẫu n = 8 thời gian phản hồi (ms) có Σx = 96 và Σx² = 1224. Phương sai mẫu s² là bao nhiêu?",
            "options": [
              "9.0000|||9.0000",
              "174.8571|||174.8571",
              "3.2071|||3.2071",
              "10.2857|||10.2857"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: Shortcut: s² = (Σx² − (Σx)²/n)/(n − 1) = (1224 − 9216/8)/7 = (1224 − 1152)/7 = 72/7 = 10.2857. 9.0000 divides by n instead of n − 1; 174.8571 = 1224/7 forgets to subtract (Σx)²/n; 3.2071 is the standard deviation s, not the variance.|||VI: Công thức nhanh: s² = (Σx² − (Σx)²/n)/(n − 1) = (1224 − 9216/8)/7 = (1224 − 1152)/7 = 72/7 = 10.2857. 9.0000 chia cho n thay vì n − 1; 174.8571 = 1224/7 quên trừ (Σx)²/n; 3.2071 là độ lệch chuẩn s, không phải phương sai."
          },
          {
            "question": "The sample standard deviation of x is s = 3. A new variable is defined by y = 2x − 5. What is the sample variance of y?|||Độ lệch chuẩn mẫu của x là s = 3. Biến mới được định nghĩa y = 2x − 5. Phương sai mẫu của y là bao nhiêu?",
            "options": [
              "36|||36",
              "31|||31",
              "6|||6",
              "9|||9"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: Adding a constant does not change spread, and multiplying by a multiplies s² by a²: s²(y) = 2² · 3² = 36. 31 = 4 · 9 − 5 wrongly lets the shift −5 act on the variance; 6 is the standard deviation of y, not its variance; 9 ignores the factor 2.|||VI: Cộng hằng số không đổi độ phân tán; nhân với a thì s² nhân với a²: s²(y) = 2² · 3² = 36. 31 = 4 · 9 − 5 sai vì cho dịch chuyển −5 tác động lên phương sai; 6 là độ lệch chuẩn của y, không phải phương sai; 9 bỏ qua hệ số 2."
          },
          {
            "question": "Stem-and-leaf diagram (stem = tens digit, leaf = units digit): 1 | 2 5 8; 2 | 0 3 3 7; 3 | 1 4; 4 | 6. What are the sample mean and the sample median?|||Biểu đồ thân-lá (thân = chữ số hàng chục, lá = chữ số hàng đơn vị): 1 | 2 5 8; 2 | 0 3 3 7; 3 | 1 4; 4 | 6. Trung bình mẫu và trung vị mẫu là bao nhiêu?",
            "options": [
              "mean 23.0, median 24.9|||mean 23.0, median 24.9",
              "mean 24.9, median 21.5|||mean 24.9, median 21.5",
              "mean 27.6667, median 23.0|||mean 27.6667, median 23.0",
              "mean 24.9, median 23.0|||mean 24.9, median 23.0"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: Read the data back: 12, 15, 18, 20, 23, 23, 27, 31, 34, 46 (n = 10). Sum = 249, so x̄ = 24.9. For n = 10 the median is the average of the 5th and 6th values: (23 + 23)/2 = 23.0. The first option swaps the two; 21.5 averages the 4th and 5th values; 27.6667 = 249/9 divides by 9.|||VI: Đọc ngược dữ liệu: 12, 15, 18, 20, 23, 23, 27, 31, 34, 46 (n = 10). Tổng = 249 nên x̄ = 24.9. Với n = 10, trung vị là trung bình của giá trị thứ 5 và thứ 6: (23 + 23)/2 = 23.0. Phương án đầu đảo hai số; 21.5 lấy trung bình giá trị thứ 4 và thứ 5; 27.6667 = 249/9 chia nhầm cho 9."
          },
          {
            "question": "A frequency table has classes 0–10, 10–20, 20–30, 30–40 with frequencies 5, 12, 8, 5. Using the class midpoints, the approximate sample mean is|||Một bảng tần số có các lớp 0–10, 10–20, 20–30, 30–40 với tần số 5, 12, 8, 5. Dùng điểm giữa lớp, trung bình mẫu xấp xỉ là",
            "options": [
              "14.3333|||14.3333",
              "19.3333|||19.3333",
              "20.0000|||20.0000",
              "145.0000|||145.0000"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: x̄ ≈ Σ fᵢmᵢ / n = (5·5 + 12·15 + 8·25 + 5·35)/30 = 580/30 = 19.3333. 14.3333 uses the left endpoints; 20.0000 is the plain average of the midpoints (ignores the frequencies); 145.0000 divides by the number of classes (4) instead of n = 30.|||VI: x̄ ≈ Σ fᵢmᵢ / n = (5·5 + 12·15 + 8·25 + 5·35)/30 = 580/30 = 19.3333. 14.3333 dùng mút trái; 20.0000 là trung bình đơn giản của các điểm giữa (bỏ qua tần số); 145.0000 chia cho số lớp (4) thay vì n = 30."
          },
          {
            "question": "The histogram of server response times has a long tail to the right. Which statement is correct?|||Histogram thời gian phản hồi của máy chủ có đuôi dài về bên phải. Phát biểu nào đúng?",
            "options": [
              "The mean is larger than the median, and the median describes a typical request better|||Trung bình lớn hơn trung vị, và trung vị mô tả request điển hình tốt hơn",
              "The mean is smaller than the median, because most values lie to the right|||Trung bình nhỏ hơn trung vị, vì phần lớn giá trị nằm bên phải",
              "The mean equals the median, because the histogram has one peak|||Trung bình bằng trung vị, vì histogram chỉ có một đỉnh",
              "The mean is always the best summary because it uses every observation|||Trung bình luôn là tóm tắt tốt nhất vì dùng mọi quan sát"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A few very large values pull the mean to the right, so mean > median; the median is not dragged by the tail and describes a typical request better. The second option reverses the direction; one peak does not imply symmetry; using every value is exactly why the mean is sensitive to the tail.|||VI: Vài giá trị rất lớn kéo trung bình sang phải nên mean > median; trung vị không bị đuôi kéo nên mô tả request điển hình tốt hơn. Phương án hai đảo chiều; một đỉnh không có nghĩa là đối xứng; dùng mọi giá trị chính là lý do trung bình nhạy với đuôi."
          },
          {
            "question": "Using Montgomery's method (position h = p(n + 1), then interpolate), find the IQR of the sorted data: 14, 17, 19, 22, 25, 26, 30, 33, 35, 41, 44, 60.|||Dùng cách Montgomery (vị trí h = p(n + 1), rồi nội suy), tìm IQR của dữ liệu đã sắp: 14, 17, 19, 22, 25, 26, 30, 33, 35, 41, 44, 60.",
            "options": [
              "15.25|||15.25",
              "17.50|||17.50",
              "19.75|||19.75",
              "39.50|||39.50"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: n = 12. Q1: h = 0.25 · 13 = 3.25 → 19 + 0.25 · (22 − 19) = 19.75. Q3: h = 0.75 · 13 = 9.75 → 35 + 0.75 · (41 − 35) = 39.5. IQR = 39.5 − 19.75 = 19.75. 15.25 is the 'inclusive' (Excel QUARTILE.INC) result; 17.50 uses medians of the two halves; 39.50 is Q3 alone (forgot to subtract Q1).|||VI: n = 12. Q1: h = 0.25 · 13 = 3.25 → 19 + 0.25 · (22 − 19) = 19.75. Q3: h = 0.75 · 13 = 9.75 → 35 + 0.75 · (41 − 35) = 39.5. IQR = 39.5 − 19.75 = 19.75. 15.25 là kết quả cách 'inclusive' (Excel QUARTILE.INC); 17.50 dùng trung vị của hai nửa; 39.50 chỉ là Q3 (quên trừ Q1)."
          },
          {
            "question": "For the sorted data 4, 21, 22, 24, 25, 27, 28, 30, 31, 33, 75 (Montgomery quartiles), what is the upper fence Q3 + 1.5·IQR used to flag outliers?|||Với dữ liệu đã sắp 4, 21, 22, 24, 25, 27, 28, 30, 31, 33, 75 (tứ phân vị theo Montgomery), rào trên Q3 + 1.5·IQR dùng để đánh dấu ngoại lai là bao nhiêu?",
            "options": [
              "58.0|||58.0",
              "44.5|||44.5",
              "40.0|||40.0",
              "8.5|||8.5"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: n = 11: Q1 at h = 3 → 22; Q3 at h = 9 → 31; IQR = 9. Upper fence = 31 + 1.5 · 9 = 44.5, so 75 is an outlier (and 4 is below the lower fence 22 − 13.5 = 8.5). 58.0 uses 3·IQR (the extreme-outlier fence); 40.0 forgets the factor 1.5; 8.5 is the lower fence.|||VI: n = 11: Q1 ở h = 3 → 22; Q3 ở h = 9 → 31; IQR = 9. Rào trên = 31 + 1.5 · 9 = 44.5 nên 75 là ngoại lai (và 4 nằm dưới rào dưới 22 − 13.5 = 8.5). 58.0 dùng 3·IQR (rào ngoại lai cực); 40.0 quên hệ số 1.5; 8.5 là rào dưới."
          },
          {
            "question": "A box plot has minimum 8, Q1 14, median 19, Q3 25, maximum 31. How many of these statements are correct? (i) About 75% of the data lies below 25. (ii) About 50% of the data lies between 14 and 25. (iii) The number 19 must appear in the data set. (iv) The IQR is 11.|||Một box plot có min 8, Q1 14, trung vị 19, Q3 25, max 31. Có bao nhiêu phát biểu đúng? (i) Khoảng 75% dữ liệu nằm dưới 25. (ii) Khoảng 50% dữ liệu nằm giữa 14 và 25. (iii) Số 19 nhất thiết có trong tập dữ liệu. (iv) IQR bằng 11.",
            "options": [
              "1|||1",
              "2|||2",
              "3|||3",
              "4|||4"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: (i) Q3 = 25 is the 75th percentile: true. (ii) Q1 to Q3 holds the middle 50%: true. (iii) If n is even the median is the average of two middle values and need not be in the data: false. (iv) IQR = 25 − 14 = 11: true. So 3 are correct. Choosing 4 trusts (iii) — the most tempting wrong statement.|||VI: (i) Q3 = 25 là phân vị thứ 75: đúng. (ii) Từ Q1 đến Q3 chứa 50% ở giữa: đúng. (iii) Nếu n chẵn, trung vị là trung bình hai giá trị giữa và không nhất thiết có trong dữ liệu: sai. (iv) IQR = 25 − 14 = 11: đúng. Vậy có 3 phát biểu đúng. Chọn 4 là tin (iii) — phát biểu sai hấp dẫn nhất."
          }
        ]
      },
    },
  ],
};
