/**
 * MAS291 — chương 7 (bài MỚI đi sâu). SINH bởi ghep.mjs (scratchpad agy-a-MAS291) 2026-11-30T13:10.
 * Soạn: Gemini (Antigravity) theo BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200) · soát kiến thức Claude Sonnet 5.5 (agy).
 * Sửa ở out/ của làn rồi ghép lại — đừng sửa tay. GIỮ slug (seed neo bằng slug).
 */
export default {
  vao: 7,
  lessons: [
    {
      title: "7.3 — Confidence interval for a mean with σ known: meaning, margin of error and sample size|||7.3 — Khoảng tin cậy cho trung bình khi biết σ: ý nghĩa, biên sai số và cỡ mẫu",
      slug: "mas291-d7-3-ci-biet-sigma",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Dựng khoảng tin cậy x̄ ± z·σ/√n từ CLT, hiểu đúng \"95%\", biên sai số, cỡ mẫu làm tròn lên và khoảng một phía.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 7 · Lesson 7.3 · Montgomery section 8.1 — Confidence Interval on the Mean, Variance Known</span>
<h2>The confidence interval x̄ ± z<sub>α/2</sub>·σ/√n: built from the CLT, what "95%" really means, and how many observations you need</h2>
<p class="lead">A single number x̄ almost never hits μ exactly. A confidence interval answers the more practical question: "where do I believe μ lies, and how strongly do I believe it?". This lesson builds the formula from the central limit theorem, lets you watch 100 simulated intervals (about 95 of them contain μ), exposes the wrong interpretation that many people still say, and then teaches the margin of error, the width, the sample size n (always rounded up) and the one-sided interval.</p>
<div class="callout ok"><strong>This lesson matches:</strong> Montgomery &amp; Runger section <strong>8.1 Confidence Interval on the Mean, Variance Known</strong> (the construction, the choice of sample size and the one-sided intervals; sub-section numbers vary slightly between editions). FLM <strong>sessions 35–36</strong>, CLO7; on the web this chapter is numbered Chapter 7. Needed beforehand: the distribution of x̄ and the central limit theorem in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-4-clt-di-sau">lesson 6.4</a>; the standard error σ/√n in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-3-uoc-luong-diem">lesson 6.3</a>; standardising to z and reading the table in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-7-chuan-di-sau">lesson 4.7</a>. Older summaries: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-khoang-tin-cay">lesson 7.1</a> and <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-khoang-tin-cay-mot-phia">lesson 7.2 (one-sided intervals)</a>. Next lesson: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-4-ci-t">7.4 — when σ is unknown (the t distribution)</a>.</div>

<h3>0. Read the notation and the keywords before the lesson</h3>
<p>Every symbol is an ordinary sentence in disguise. Read each line aloud once.</p>
<div class="kv-grid">
<div class="kv"><span class="k">x̄ (read "x-bar"), μ (read "mu")</span><span class="v">x̄ is the mean of the sample you measured (a specific number). μ is the true mean of the whole population (a fixed number you do not know).</span></div>
<div class="kv"><span class="k">σ (read "sigma")</span><span class="v">the standard deviation of the population. In this lesson σ is given, that is, known. When σ is unknown, go to lesson 7.4.</span></div>
<div class="kv"><span class="k">n</span><span class="v">the sample size: how many observations are in the sample.</span></div>
<div class="kv"><span class="k">σ/√n (read "sigma over root n")</span><span class="v">the standard error (SE) of x̄: roughly how far x̄ wobbles around μ.</span></div>
<div class="kv"><span class="k">α (read "alpha")</span><span class="v">the probability that the interval "misses" μ. The confidence level is 1 − α; for example α = 0.05 means 95% confidence.</span></div>
<div class="kv"><span class="k">z<sub>α/2</sub> (read "z alpha over two")</span><span class="v">the point on the z axis with area α/2 in the RIGHT tail. In Montgomery's convention z<sub>0.025</sub> = 1.96 means 2.5% of the area lies to the right of 1.96.</span></div>
<div class="kv"><span class="k">E (error, margin of error)</span><span class="v">half of the interval's length: E = z<sub>α/2</sub>·σ/√n. The interval runs from x̄ − E to x̄ + E.</span></div>
<div class="kv"><span class="k">± (read "plus or minus"), ⌈ ⌉ (read "round up")</span><span class="v">x̄ ± E means the two ends x̄ − E and x̄ + E. ⌈138.3⌉ = 139: the smallest integer that is not below the number.</span></div>
</div>
<p><strong>English keywords in the question that tell you the type:</strong> "<em>two-sided</em> confidence interval" (two-sided ⇒ z<sub>α/2</sub>) · "<em>lower</em> / <em>upper confidence bound</em>", "<em>at least</em>", "<em>at most</em>" (one-sided ⇒ z<sub>α</sub>) · "<em>σ is known</em>" or "<em>standard deviation σ = …</em> (of the population)" ⇒ use z; "<em>sample standard deviation s</em>" ⇒ lesson 7.4 uses t · "<em>half-length</em>", "<em>error E</em>" or "<em>margin of error</em>" (that is E) differ from "<em>length</em>" or "<em>width</em>" (the whole interval, that is 2E) · "<em>how large must the sample size be</em>" ⇒ n = (z·σ/E)², then round up · "<em>we are 95% confident</em>" ⇒ confidence level 95%, NOT a 95% probability about μ.</p>

<h3>1. Why an interval and not just a number</h3>
<p>You time an API 49 times and get a mean of 182 ms. That is x̄. If you timed another 49 requests you would get 181, 184… and rarely exactly 182 again. So 182 is one "draw from the hat". To be honest you say: "I believe the true mean is somewhere around 182, off by at most about E". That is a confidence interval: <em>a point estimate plus a promise about its accuracy</em>.</p>
<p>In daily life: you text a friend "I'll arrive around 7, give or take 15 minutes". The 7 o'clock is the point estimate and "± 15 minutes" is the margin of error. A message that says only "7 o'clock" does not tell anyone how early to get ready. Statistics works the same way: a figure without its error cannot yet be used for a decision.</p>

<h3>2. Building the formula from the CLT, step by step</h3>
<p>You do not need to memorise it: it falls out of what you learned in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-4-clt-di-sau">lesson 6.4</a>. Suppose a random sample of size n comes from a population with mean μ and (known) standard deviation σ, and X̄ is approximately normal (exactly normal if the population is normal; approximate if n is large enough, by the CLT).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Standardise x̄</span><span class="lz-d">Z = (X̄ − μ) / (σ/√n) has the standard normal distribution N(0, 1).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Choose the middle region</span><span class="lz-d">P(−z<sub>α/2</sub> ≤ Z ≤ z<sub>α/2</sub>) = 1 − α. The middle holds 1 − α and each tail holds α/2.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Rewrite as |X̄ − μ|</span><span class="lz-d">|X̄ − μ| ≤ z<sub>α/2</sub>·σ/√n with probability 1 − α: "x̄ is within E of μ".</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Swap the roles</span><span class="lz-d">If x̄ is within E of μ then μ is within E of x̄, so μ lies in (x̄ − E, x̄ + E).</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Plug in the sample</span><span class="lz-d">Replace X̄ by the measured x̄. A specific interval is born, and the promise 1 − α belongs to the METHOD, not to one interval.</span></div>
</div>
<div class="formula"><span class="lbl">Two-sided 100(1 − α)% confidence interval on μ, σ known</span>x̄ − z<sub>α/2</sub> · σ/√n ≤ μ ≤ x̄ + z<sub>α/2</sub> · σ/√n<br>in short: x̄ ± E, where E = z<sub>α/2</sub> · σ/√n</div>
<div class="kv-grid">
<div class="kv"><span class="k">x̄</span><span class="v">the sample mean (the centre of the interval).</span></div>
<div class="kv"><span class="k">z<sub>α/2</sub></span><span class="v">the critical value: 1.645 (90%), 1.96 (95%), 2.576 (99%).</span></div>
<div class="kv"><span class="k">σ/√n</span><span class="v">the standard error of x̄ (σ is the population standard deviation, NOT the sample's).</span></div>
<div class="kv"><span class="k">E</span><span class="v">the margin of error = the half-length; the whole interval has length 2E.</span></div>
</div>
<p><strong>Conditions:</strong> (1) a random sample with independent observations; (2) σ known (given in the question); (3) a normal population, or n large enough (rule of thumb n ≥ 30) for the CLT to make X̄ nearly normal. <strong>Do not use it when:</strong> only the sample's s is known and n is small (see <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-4-ci-t">lesson 7.4</a>), or when the data are not random (a survey that only asks your close friends makes any formula meaningless).</p>
<p><strong>Intuition:</strong> x̄ is a shot aimed at μ; each shot misses a little, with typical miss σ/√n. We do not know where μ is, so we draw a "circle" of radius E around where the shot landed, and choose E large enough that 95% of the shots produce a circle containing the bullseye. A small circle is sharp but often misses; a big circle is safe but tells you little.</p>

<h3>3. Looking up z<sub>α/2</sub>: the table and how to remember it</h3>
<p>Procedure: turn the confidence level into α = 1 − confidence, halve it to get α/2 (one tail), then find the z with area α/2 to its right (or area 1 − α/2 to its left). The program below computes these values so you can check the table.</p>
<pre><code class="language-python">from statistics import NormalDist
from math import ceil

Z = NormalDist()

print("Phan 1: dien tich o giua -z..z")
for z in (1.645, 1.96, 2.576):
    giua = Z.cdf(z) - Z.cdf(-z)
    print(f"P(-{z} &lt;= Z &lt;= {z}) = {giua:.4f}")

print("Phan 2: gia tri toi han theo do tin cay")
print("conf  alpha  alpha/2  z_alpha/2  z_alpha")
for conf in (0.80, 0.90, 0.95, 0.98, 0.99):
    alpha = 1 - conf
    z2 = Z.inv_cdf(1 - alpha / 2)
    z1 = Z.inv_cdf(1 - alpha)
    print(f"{conf:.2f}  {alpha:.2f}   {alpha/2:.3f}    {z2:.4f}     {z1:.4f}")

print("Phan 3: z_0.025 chinh xac")
print("z_0.025 =", round(Z.inv_cdf(0.975), 6))</code></pre>
<div class="out">Phan 1: dien tich o giua -z..z
P(-1.645 &lt;= Z &lt;= 1.645) = 0.9000
P(-1.96 &lt;= Z &lt;= 1.96) = 0.9500
P(-2.576 &lt;= Z &lt;= 2.576) = 0.9900
Phan 2: gia tri toi han theo do tin cay
conf  alpha  alpha/2  z_alpha/2  z_alpha
0.80  0.20   0.100    1.2816     0.8416
0.90  0.10   0.050    1.6449     1.2816
0.95  0.05   0.025    1.9600     1.6449
0.98  0.02   0.010    2.3263     2.0537
0.99  0.01   0.005    2.5758     2.3263
Phan 3: z_0.025 chinh xac
z_0.025 = 1.959964</div>
<table>
<thead><tr><th>Confidence level</th><th>α</th><th>Two-sided: z<sub>α/2</sub></th><th>One-sided: z<sub>α</sub></th></tr></thead>
<tbody>
<tr><td>90%</td><td>0.10</td><td>z<sub>0.05</sub> = 1.645</td><td>z<sub>0.10</sub> = 1.282</td></tr>
<tr><td>95%</td><td>0.05</td><td>z<sub>0.025</sub> = 1.96</td><td>z<sub>0.05</sub> = 1.645</td></tr>
<tr><td>98%</td><td>0.02</td><td>z<sub>0.01</sub> = 2.326</td><td>z<sub>0.02</sub> = 2.054</td></tr>
<tr><td>99%</td><td>0.01</td><td>z<sub>0.005</sub> = 2.576</td><td>z<sub>0.01</sub> = 2.326</td></tr>
</tbody>
</table>
<p>Python prints 1.6449 for 90% because it computes exactly; books and exams use the rounded 1.645. Real exam questions usually state "Let z<sub>0.025</sub> = 1.960" — simply use the number you are given. Do not mix up: z<sub>0.025</sub> is the z with 2.5% in the right tail (it equals 1.96), not 0.025 and not 97.5.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — looking up α instead of α/2.</strong> A two-sided 95% interval has α = 0.05 but needs z<sub>0.025</sub> = 1.96. If you use z<sub>0.05</sub> = 1.645 the interval is too narrow and its true confidence is only 90%. Rule: two-sided ⇒ halve α; one-sided ⇒ use α whole. Handy fact: "two-sided 95%" and "one-sided 90%" meet at 1.645.</p></div>

<h3>4. What "95%" really means</h3>
<p>This is where most learners go wrong, so we build a simulation to SEE it rather than just be told. Let the true μ = 100 (we know it because we built the population ourselves), σ = 15, n = 25. Repeat 100 times: draw a new sample, compute x̄, build the 95% interval, and check whether it contains 100.</p>
<pre><code class="language-python">import random
from math import sqrt

random.seed(291)
mu, sigma, n, z = 100.0, 15.0, 25, 1.96
se = sigma / sqrt(n)
E = z * se
print("mu that =", mu, " SE =", se, " E =", round(E, 4))

chua = 0
truot = []
for k in range(1, 101):
    mau = [random.gauss(mu, sigma) for _ in range(n)]
    xbar = sum(mau) / n
    lo, hi = xbar - E, xbar + E
    ok = lo &lt;= mu &lt;= hi
    chua += ok
    if not ok:
        truot.append(k)
    if k &lt;= 12:
        print(f"khoang {k:3d}: ({lo:7.2f}, {hi:7.2f})  chua mu? {'co' if ok else 'KHONG'}")
print("so khoang chua mu trong 100:", chua)
print("cac khoang truot:", truot)

random.seed(2910)
dem = 0
lan = 20000
for _ in range(lan):
    xbar = sum(random.gauss(mu, sigma) for _ in range(n)) / n
    if abs(xbar - mu) &lt;= E:
        dem += 1
print("20000 khoang: ti le chua mu =", round(dem / lan, 4))</code></pre>
<div class="out">mu that = 100.0  SE = 3.0  E = 5.88
khoang   1: (  98.33,  110.09)  chua mu? co
khoang   2: (  96.53,  108.29)  chua mu? co
khoang   3: (  89.90,  101.66)  chua mu? co
khoang   4: (  96.29,  108.05)  chua mu? co
khoang   5: ( 100.45,  112.21)  chua mu? KHONG
khoang   6: ( 102.24,  114.00)  chua mu? KHONG
khoang   7: (  94.46,  106.22)  chua mu? co
khoang   8: (  91.44,  103.20)  chua mu? co
khoang   9: (  91.95,  103.71)  chua mu? co
khoang  10: (  91.72,  103.48)  chua mu? co
khoang  11: (  97.31,  109.07)  chua mu? co
khoang  12: (  99.88,  111.64)  chua mu? co
so khoang chua mu trong 100: 94
cac khoang truot: [5, 6, 28, 30, 77, 93]
20000 khoang: ti le chua mu = 0.9505</div>
<p>In this run 94 intervals contain μ and 6 miss (numbers 5, 6, 28, 30, 77, 93): close to 95. With 20000 repetitions the proportion is 0.9505. That is the correct meaning of "95%": <strong>it is the success rate of the method when repeated very many times.</strong> Montgomery states it exactly this way: if an infinite number of random samples are collected and a 100(1 − α)% interval is computed from each, then 100(1 − α)% of those intervals contain μ.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Before sampling</span><span class="lz-v">X̄ is still random, so the two ends of the interval are random: saying "the interval will contain μ with probability 95%" is CORRECT.</span></div>
<div class="lz-layer"><span class="lz-k">After the numbers are in</span><span class="lz-v">The interval has become two numbers, for instance (116.08, 123.92): its ends are constants and μ is a constant. It either contains μ or it does not; there is no probability left to talk about.</span></div>
<div class="lz-layer"><span class="lz-k">The right words for one specific interval</span><span class="lz-v">"We are 95% confident" means: the method is right 95% of the time; this interval is one of those, and we do not know whether it is among the right ones or the wrong ones.</span></div>
</div>
<p><strong>Everyday picture:</strong> an archery machine hits the target 95% of the time. Once an arrow has flown it either hit or missed; yet you believe this arrow hit because the machine is reliable. The word "confidence" is exactly this trust in the machine, not a probability about one shot that is already over.</p>

<h3>5. The wrong interpretations you will meet</h3>
<p>Suppose the computed 95% interval is (92.81, 104.57). Watch the simulation expose each wrong sentence.</p>
<pre><code class="language-python">import random
from math import sqrt
from statistics import NormalDist

random.seed(7)
mu, sigma, n, z = 100.0, 15.0, 25, 1.96
E = z * sigma / sqrt(n)
Z = NormalDist()

mau = [random.gauss(mu, sigma) for _ in range(n)]
xbar = sum(mau) / n
lo, hi = xbar - E, xbar + E
print("mot khoang cu the: (", round(lo, 2), ",", round(hi, 2), ")  mu =", mu, " chua mu?", lo &lt;= mu &lt;= hi)

dan_so = [random.gauss(mu, sigma) for _ in range(100000)]
trong = sum(lo &lt;= x &lt;= hi for x in dan_so) / len(dan_so)
print("sai 1: ti le du lieu don le nam trong khoang =", round(trong, 4))

ly_thuyet = 2 * Z.cdf(z / sqrt(2)) - 1
print("sai 2: P(trung binh mau MOI roi vao khoang cua mau cu) =", round(ly_thuyet, 4))

dem = 0
lan = 20000
for _ in range(lan):
    a = sum(random.gauss(mu, sigma) for _ in range(n)) / n
    b = sum(random.gauss(mu, sigma) for _ in range(n)) / n
    dem += abs(b - a) &lt;= E
print("mo phong lap lai hai mau:", round(dem / lan, 4))</code></pre>
<div class="out">mot khoang cu the: ( 92.81 , 104.57 )  mu = 100.0  chua mu? True
sai 1: ti le du lieu don le nam trong khoang = 0.3037
sai 2: P(trung binh mau MOI roi vao khoang cua mau cu) = 0.8342
mo phong lap lai hai mau: 0.8369</div>
<table>
<thead><tr><th>Statement</th><th>True/False</th><th>Why</th></tr></thead>
<tbody>
<tr><td>"The probability that μ lies in (92.81, 104.57) is 95%."</td><td>FALSE</td><td>μ is a constant and the interval is fixed: the probability is 0 or 1. What is random is the method.</td></tr>
<tr><td>"95% of the data values lie in this interval."</td><td>FALSE</td><td>The interval is about μ, not about individual observations. In the simulation only about 0.30 of single values fall inside. The interval is narrow because of the division by √n.</td></tr>
<tr><td>"The mean of the next sample falls in this interval with probability 95%."</td><td>FALSE</td><td>The wobble of both samples counts: the probability is only 0.8342 (simulated 0.8369).</td></tr>
<tr><td>"If we repeat the sampling and build intervals, about 95% of the intervals contain μ."</td><td>TRUE</td><td>This is the definition. Use it (or "we are 95% confident that μ lies in this interval").</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Trap — "a 95% probability that μ is in the interval".</strong> It sounds so natural that everyone says it, and some exam options use it as the tempting wrong choice. Remember: probability belongs to the method, confidence belongs to the computed interval. When a question gives an interval and asks "which conclusion is correct", choose the sentence about repeating many times or the one using the word "confident".</p></div>
<p><strong>Is a given value in the interval?</strong> Questions often give an interval (a, b) and ask "is the population value equal to c?". If c lies inside (a, b), then c is a plausible value: we can NOT conclude that μ = c (nor reject it). If c lies outside, the data do not support μ = c at that confidence level. A "maybe" answer for a value inside the interval matches the spirit; "definitely yes" or "definitely no" is wrong.</p>

<h3>6. What the width of the interval depends on</h3>
<p>The whole length is 2E = 2·z<sub>α/2</sub>·σ/√n. There are three knobs: the confidence level (through z), σ (how variable the data are) and n (the sample size). Turn one knob at a time.</p>
<pre><code class="language-python">from math import sqrt

def do_rong(z, sigma, n):
    return 2 * z * sigma / sqrt(n)

print("Anh huong cua n (sigma = 10, 95%):")
for n in (25, 100, 400):
    print(f"n = {n:4d}: do rong = {do_rong(1.96, 10, n):.4f}")

print("Anh huong cua do tin cay (sigma = 10, n = 25):")
for conf, z in ((0.90, 1.645), (0.95, 1.96), (0.99, 2.576)):
    print(f"{conf:.2f}: do rong = {do_rong(z, 10, 25):.4f}")

print("Anh huong cua sigma (n = 25, 95%):")
for s in (5, 10, 20):
    print(f"sigma = {s:2d}: do rong = {do_rong(1.96, s, 25):.4f}")

print("ti so 99% / 95% =", round(2.576 / 1.96, 4))</code></pre>
<div class="out">Anh huong cua n (sigma = 10, 95%):
n =   25: do rong = 7.8400
n =  100: do rong = 3.9200
n =  400: do rong = 1.9600
Anh huong cua do tin cay (sigma = 10, n = 25):
0.90: do rong = 6.5800
0.95: do rong = 7.8400
0.99: do rong = 10.3040
Anh huong cua sigma (n = 25, 95%):
sigma =  5: do rong = 3.9200
sigma = 10: do rong = 7.8400
sigma = 20: do rong = 15.6800
ti so 99% / 95% = 1.3143</div>
<ul>
<li><strong>Quadrupling n halves the width</strong> (25 → 100 → 400: 7.84 → 3.92 → 1.96), because n sits under a square root. Twice the accuracy costs four times the data: diminishing returns.</li>
<li><strong>Higher confidence means wider</strong> (90% → 99%: 6.58 → 10.304; the ratio of z values is 2.576/1.96 = 1.3143). More certainty costs sharpness: a forecast "rain tomorrow some time between 0:00 and 24:00" is surely right but useless.</li>
<li><strong>Larger σ means wider</strong> (doubling σ doubles the width). Noisy data are hard to pin down.</li>
<li>When σ is known, <strong>all intervals with the same n and confidence have the SAME width</strong>; only the centre x̄ moves. (In lesson 7.4, where s is used, the width is random too.)</li>
</ul>
<div class="callout ok"><strong>What if…?</strong> You want a narrower interval without a bigger n? The only options are a smaller σ (measure more precisely, filter noise, split into homogeneous groups) or a lower confidence level. These three knobs are the whole game.</div>

<h3>7. Sample size: how much data to collect</h3>
<p>The formula E = z<sub>α/2</sub>·σ/√n links four quantities. Know three and you can find the fourth. Solve for n: multiply both sides by √n and divide by E to get √n = z·σ/E, then square both sides.</p>
<div class="formula"><span class="lbl">Sample size for margin of error E, σ known</span>n = ( z<sub>α/2</sub> · σ / E )²<br>then ROUND UP to an integer</div>
<div class="kv-grid">
<div class="kv"><span class="k">E</span><span class="v">the largest error you will tolerate (the half-length), in the same unit as σ.</span></div>
<div class="kv"><span class="k">σ</span><span class="v">the population standard deviation (given, or taken from old data / a pilot survey).</span></div>
<div class="kv"><span class="k">z<sub>α/2</sub></span><span class="v">the critical value for the required confidence level.</span></div>
<div class="kv"><span class="k">⌈ ⌉</span><span class="v">round UP, never round to the nearest.</span></div>
</div>
<p><strong>Why always round up?</strong> The computed n is fractional, for example 138.2976. A smaller n gives a larger E; rounding down to 138 gives E = 2.0022, which breaks the requirement of 2. Rounding up to 139 gives E = 1.9949 ≤ 2, which works. Even a fractional part of 0.0001 must go up: there is no "half an observation" to take. (Example 3 below runs exactly these numbers.)</p>
<p><strong>Intuition:</strong> n is inversely proportional to E². Demand half the error and you need four times the sample. Ask for 99% instead of 95% and n is multiplied by (2.576/1.96)² ≈ 1.727.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Read E</span><span class="lz-d">"half-length/error" ⇒ that is E. "length/width" ⇒ divide by 2 to get E.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Look up z</span><span class="lz-d">Two-sided ⇒ z<sub>α/2</sub>. Use the number the question gives.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Compute z·σ/E</span><span class="lz-d">Write it on its own line.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Square it</span><span class="lz-d">The step people forget most.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Round UP</span><span class="lz-d">The smallest integer not below the result.</span></div>
</div>
<p>What if σ is unknown while planning? Use a σ estimated from a pilot survey or past data, and accept that n is only a rough estimate. This is planning before collecting data, so no s exists yet.</p>

<h3>8. One-sided intervals (a reminder of lesson 7.2)</h3>
<p>Sometimes you care about one direction only: "what is the least strength?", "what is the largest response time?". Then the whole risk α goes into one tail, so use z<sub>α</sub> instead of z<sub>α/2</sub>. Details and examples are in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-khoang-tin-cay-mot-phia">lesson 7.2</a>; here we record Montgomery's formula and check it with numbers.</p>
<div class="formula"><span class="lbl">One-sided 100(1 − α)% confidence bounds, σ known</span>Lower bound: l = x̄ − z<sub>α</sub> · σ/√n, stating l ≤ μ<br>Upper bound: u = x̄ + z<sub>α</sub> · σ/√n, stating μ ≤ u</div>
<p>Signals in the question: "lower confidence bound", "at least", "no less than" ⇒ lower bound; "upper confidence bound", "at most", "no more than" ⇒ upper bound. The result is ONE number, not a pair.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — mixing z<sub>α</sub> and z<sub>α/2</sub>.</strong> A one-sided 95% bound uses z<sub>0.05</sub> = 1.645 (not 1.96). Conversely a two-sided 95% interval uses 1.96 (not 1.645). Read the words "two-sided" or "lower/upper" before you look anything up.</p></div>

<h3>9. Decision tree: which formula</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Is the question about a mean μ?</div><div class="lz-nsub">If it is about a proportion (percentage), go to <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-5-ci-ty-le">lesson 7.5</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Is the population σ given?</div><div class="lz-nsub">Yes ("σ = 3", "known standard deviation") ⇒ this lesson, use z. Only the sample's s ⇒ <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-4-ci-t">lesson 7.4</a>, use t.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Two-sided or one-sided?</div><div class="lz-nsub">"two-sided", "interval" ⇒ z<sub>α/2</sub> and x̄ ± E. "lower/upper bound", "at least/at most" ⇒ z<sub>α</sub> and a single bound.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Asked for the interval or the sample size?</div><div class="lz-nsub">Given n and x̄ ⇒ build the interval. Given E (or the length) ⇒ n = (z·σ/E)², rounded up.</div></div></div>
</div>

<h3>✍ Worked examples by hand</h3>
<p><strong>Example 1 — a two-sided 95% interval.</strong> A service logs the response time (ms) of an endpoint. From long-run monitoring, σ = 28 ms (treat it as known). A sample of 49 requests gives x̄ = 182 ms. Find the two-sided 95% confidence interval for the mean response time. Given z<sub>0.025</sub> = 1.96.</p>
<p><em>Recognise:</em> "two-sided 95%", σ known ⇒ x̄ ± z<sub>0.025</sub>·σ/√n.</p>
<p>Step 1: SE = σ/√n = 28/√49 = 28/7 = 4<br>
Step 2: E = 1.96 × 4 = 7.84<br>
Step 3: x̄ − E = 182 − 7.84 = 174.16; x̄ + E = 182 + 7.84 = 189.84<br>
Result: <strong>(174.16, 189.84) ms</strong>.</p>
<p>Conclusion: we are 95% confident that the true mean response time lies between 174.16 and 189.84 ms.</p>
<pre><code class="language-python">from math import sqrt
from statistics import NormalDist

n = 49
xbar = 182.0
sigma = 28.0
z = 1.96

se = sigma / sqrt(n)
E = z * se
print("n =", n)
print("SE = sigma/sqrt(n) =", round(se, 4))
print("E = z*SE =", round(E, 4))
print("CI 95% = (", round(xbar - E, 2), ",", round(xbar + E, 2), ")")

z_exact = NormalDist().inv_cdf(0.975)
E2 = z_exact * se
print("voi z chinh xac:", round(xbar - E2, 4), round(xbar + E2, 4))</code></pre>
<div class="out">n = 49
SE = sigma/sqrt(n) = 4.0
E = z*SE = 7.84
CI 95% = ( 174.16 , 189.84 )
voi z chinh xac: 174.1601 189.8399</div>
<p>The last line shows that with the exact z = 1.959964 the interval is (174.1601, 189.8399), differing in the fourth decimal because of the rounding of z; the exam answer follows the z given in the question, that is (174.16, 189.84).</p>

<p><strong>Example 2 — changing the confidence level.</strong> A bolt diameter (mm) has a known σ = 0.40. A sample of n = 16 gives x̄ = 25.30. Build the 99% interval and compare with 90% and 95%. Given z<sub>0.005</sub> = 2.576.</p>
<p><em>Recognise:</em> "99% two-sided", σ known ⇒ z<sub>0.005</sub> = 2.576.</p>
<p>Step 1: SE = 0.40/√16 = 0.40/4 = 0.1<br>
Step 2: E = 2.576 × 0.1 = 0.2576<br>
Step 3: 25.30 − 0.2576 = 25.0424; 25.30 + 0.2576 = 25.5576<br>
Result: <strong>(25.0424, 25.5576)</strong>, width 0.5152.</p>
<p>Conclusion: 99% is wider than 95% (0.3920) and 90% (0.3290) on the same data. More certainty is paid for with a wider interval.</p>
<pre><code class="language-python">from math import sqrt

n = 16
xbar = 25.30
sigma = 0.40
se = sigma / sqrt(n)
print("SE =", round(se, 4))
for conf, z in ((0.90, 1.645), (0.95, 1.96), (0.99, 2.576)):
    E = z * se
    lo, hi = xbar - E, xbar + E
    print(f"{conf:.2f}: z = {z}, E = {E:.4f}, CI = ({lo:.4f}, {hi:.4f}), do rong = {hi - lo:.4f}")</code></pre>
<div class="out">SE = 0.1
0.90: z = 1.645, E = 0.1645, CI = (25.1355, 25.4645), do rong = 0.3290
0.95: z = 1.96, E = 0.1960, CI = (25.1040, 25.4960), do rong = 0.3920
0.99: z = 2.576, E = 0.2576, CI = (25.0424, 25.5576), do rong = 0.5152</div>

<p><strong>Example 3 — sample size.</strong> We want to estimate the mean response time with a maximum error E = 2 ms, 95% confidence, σ = 12 ms. How many requests are needed at least? Given z<sub>0.025</sub> = 1.96.</p>
<p><em>Recognise:</em> "how many / sample size", E given ⇒ n = (z·σ/E)².</p>
<p>Step 1: z·σ = 1.96 × 12 = 23.52<br>
Step 2: divide by E: 23.52 / 2 = 11.76<br>
Step 3: square: 11.76² = 138.2976<br>
Step 4: round UP: <strong>n = 139</strong>.</p>
<p>Conclusion: at least 139 observations are needed. At 99% the figure is (2.576 × 12 / 2)² = 238.8879 ⇒ 239.</p>
<pre><code class="language-python">from math import sqrt, ceil

sigma = 12.0
E = 2.0
z = 1.96
n_tho = (z * sigma / E) ** 2
print("n tho =", round(n_tho, 4))
print("n lam tron len =", ceil(n_tho))
for n in (138, 139):
    print(f"n = {n}: E = {z * sigma / sqrt(n):.4f}")

z99 = 2.576
n99 = (z99 * sigma / E) ** 2
print("99%: n tho =", round(n99, 4), "-&gt; n =", ceil(n99))</code></pre>
<div class="out">n tho = 138.2976
n lam tron len = 139
n = 138: E = 2.0022
n = 139: E = 1.9949
99%: n tho = 238.8879 -&gt; n = 239</div>

<p><strong>Example 4 — a one-sided bound.</strong> A laptop battery lasts (hours) with σ = 2.4, n = 16, x̄ = 48.2. Find the 95% lower confidence bound on the mean life. Given z<sub>0.05</sub> = 1.645.</p>
<p><em>Recognise:</em> "lower confidence bound" ⇒ one-sided, use z<sub>α</sub> = z<sub>0.05</sub> = 1.645, not 1.96.</p>
<p>Step 1: SE = 2.4/√16 = 2.4/4 = 0.6<br>
Step 2: z·SE = 1.645 × 0.6 = 0.987<br>
Step 3: l = 48.2 − 0.987 = 47.213<br>
Result: <strong>μ ≥ 47.213 hours</strong>.</p>
<p>Conclusion: we are 95% confident that the true mean life is at least 47.213 hours. The matching upper bound is 49.187; the two-sided 95% interval is (47.024, 49.376). Notice that the one-sided lower bound (47.213) is HIGHER than the lower end of the two-sided interval (47.024): a one-direction statement is sharper.</p>
<pre><code class="language-python">from math import sqrt

n = 16
xbar = 48.2
sigma = 2.4
se = sigma / sqrt(n)
z1 = 1.645
z2 = 1.96
print("SE =", round(se, 4))
print("can duoi 95% = xbar - z_0.05*SE =", round(xbar - z1 * se, 4))
print("can tren 95% = xbar + z_0.05*SE =", round(xbar + z1 * se, 4))
print("hai phia 95%: (", round(xbar - z2 * se, 4), ",", round(xbar + z2 * se, 4), ")")</code></pre>
<div class="out">SE = 0.6
can duoi 95% = xbar - z_0.05*SE = 47.213
can tren 95% = xbar + z_0.05*SE = 49.187
hai phia 95%: ( 47.024 , 49.376 )</div>

<p><strong>Example 5 — combined, exam-final level.</strong> Page load time (seconds) has a known σ = 0.6 s from history. Nine measurements: 2.1, 2.6, 2.3, 3.0, 2.4, 2.8, 2.2, 2.5, 2.7. (a) Find the two-sided 95% confidence interval. (b) How many measurements make a 99% interval of total length at most 0.4 s? (c) With the interval from (a), is the value 2.0 still reasonable for μ? Given z<sub>0.025</sub> = 1.96, z<sub>0.005</sub> = 2.576.</p>
<p><em>Recognise:</em> (a) compute x̄ first, then build the interval; (b) "total length ≤ 0.4" is the LENGTH so E = 0.4/2 = 0.2; (c) check whether a value lies in the interval.</p>
<p>(a) x̄ = (2.1 + 2.6 + 2.3 + 3.0 + 2.4 + 2.8 + 2.2 + 2.5 + 2.7) / 9 = 22.6 / 9 = 2.5111<br>
SE = 0.6/√9 = 0.6/3 = 0.2; E = 1.96 × 0.2 = 0.392<br>
Interval: 2.5111 − 0.392 = 2.1191 and 2.5111 + 0.392 = 2.9031: <strong>(2.1191, 2.9031)</strong>.</p>
<p>(b) E = 0.4/2 = 0.2; z·σ/E = 2.576 × 0.6 / 0.2 = 1.5456 / 0.2 = 7.728; n = 7.728² = 59.722 ⇒ <strong>n = 60</strong>.</p>
<p>(c) 2.0 &lt; 2.1191, so 2.0 lies outside the interval: the data do not support μ = 2.0 at the 95% confidence level. (2.9 is inside ⇒ still reasonable; 3.0 is outside.)</p>
<pre><code class="language-python">from math import sqrt, ceil
from statistics import mean

data = [2.1, 2.6, 2.3, 3.0, 2.4, 2.8, 2.2, 2.5, 2.7]
sigma = 0.6
n = len(data)
xbar = mean(data)
se = sigma / sqrt(n)
print("n =", n, " xbar =", round(xbar, 4), " SE =", round(se, 4))

z = 1.96
E = z * se
lo, hi = xbar - E, xbar + E
print("a) CI 95% = (", round(lo, 4), ",", round(hi, 4), ")")

z99 = 2.576
E_new = 0.4 / 2
n_new = (z99 * sigma / E_new) ** 2
print("b) n tho =", round(n_new, 4), " n =", ceil(n_new))

for mu0 in (2.0, 2.9, 3.0):
    print("c) mu0 =", mu0, "nam trong CI?", lo &lt;= mu0 &lt;= hi)</code></pre>
<div class="out">n = 9  xbar = 2.5111  SE = 0.2
a) CI 95% = ( 2.1191 , 2.9031 )
b) n tho = 59.722  n = 60
c) mu0 = 2.0 nam trong CI? False
c) mu0 = 2.9 nam trong CI? True
c) mu0 = 3.0 nam trong CI? False</div>

<h3>🐍 Check it with Python</h3>
<p>Save any program above as a <code>.py</code> file and run <code>python3 name.py</code> (Mac) or <code>py name.py</code> (Windows). Simulations 07 and 08 already showed what "95%" means. The next program answers "what if a condition changes?": (1) a right-skewed population, (2) a wrong σ. I use an exponential population (very skewed) and a lognormal one, each n run 20000 times with the true σ.</p>
<pre><code class="language-python">import random
from math import sqrt, exp
from statistics import NormalDist

random.seed(5)
Z = NormalDist()
lan = 20000

def thu(ten, n, mu, sigma, gen):
    E = 1.96 * sigma / sqrt(n)
    thap = cao = 0
    for _ in range(lan):
        xbar = sum(gen() for _ in range(n)) / n
        if xbar + E &lt; mu:
            thap += 1
        elif xbar - E &gt; mu:
            cao += 1
    print(f"{ten} n = {n:3d}: chua mu = {1 - (thap + cao) / lan:.4f}  truot-do-khoang-qua-thap = {thap / lan:.4f}  truot-do-khoang-qua-cao = {cao / lan:.4f}")

print("Tong the mu (mu = sigma = 1), do tin cay 95%")
for n in (3, 10, 30, 100):
    thu("exp    ", n, 1.0, 1.0, lambda: random.expovariate(1.0))

mu_ln = exp(0.5)
sd_ln = sqrt((exp(1.0) - 1) * exp(1.0))
print("Tong the lognormal rat lech")
for n in (10, 30, 100):
    thu("lognorm", n, mu_ln, sd_ln, lambda: random.lognormvariate(0.0, 1.0))

print("Dung sigma nho hon that 20% (dung 0.8*sigma):")
print("ti le chua mu ly thuyet =", round(2 * Z.cdf(1.96 * 0.8) - 1, 4))</code></pre>
<div class="out">Tong the mu (mu = sigma = 1), do tin cay 95%
exp     n =   3: chua mu = 0.9517  truot-do-khoang-qua-thap = 0.0000  truot-do-khoang-qua-cao = 0.0483
exp     n =  10: chua mu = 0.9555  truot-do-khoang-qua-thap = 0.0057  truot-do-khoang-qua-cao = 0.0389
exp     n =  30: chua mu = 0.9514  truot-do-khoang-qua-thap = 0.0137  truot-do-khoang-qua-cao = 0.0349
exp     n = 100: chua mu = 0.9536  truot-do-khoang-qua-thap = 0.0177  truot-do-khoang-qua-cao = 0.0288
Tong the lognormal rat lech
lognorm n =  10: chua mu = 0.9556  truot-do-khoang-qua-thap = 0.0000  truot-do-khoang-qua-cao = 0.0445
lognorm n =  30: chua mu = 0.9561  truot-do-khoang-qua-thap = 0.0026  truot-do-khoang-qua-cao = 0.0413
lognorm n = 100: chua mu = 0.9504  truot-do-khoang-qua-thap = 0.0109  truot-do-khoang-qua-cao = 0.0388
Dung sigma nho hon that 20% (dung 0.8*sigma):
ti le chua mu ly thuyet = 0.8831</div>
<ul>
<li><strong>The total proportion containing μ stays near 0.95</strong> (from 0.9504 to 0.9561) even at n = 3, because σ is known exactly; but for a right-skewed population <strong>the misses are not balanced between the two sides</strong>: the interval almost only misses by lying too high (a sample with a few huge values pulls x̄ up), and almost never by lying too low. At n = 3 all 0.0483 of the misses are intervals that are too high, and the too-low misses are 0.0000; at n = 100 it is more balanced (0.0177 too low, 0.0288 too high). Practical consequence: the total 95% still holds, but with small n and skewed data the two ends of the interval are no longer equally "fair"; this is why the rule of thumb is n ≥ 30 and why you should look at a histogram first.</li>
<li><strong>If you put in a σ that is 20% too small</strong> (using 0.8σ) the proportion containing μ drops to 0.8831: you think 95% but you really get about 88%. That is why the exam says "σ is known": it is a condition, not a detail.</li>
</ul>

<h3>🎯 What the exam asks</h3>
<p><strong>The types of question for this topic (PT and FE):</strong></p>
<ul>
<li>Given n, x̄, σ and the z values, find a two-sided confidence interval (95% or 99%); the answer is a pair of numbers, the distractors use σ in place of σ/√n, a wrong z, or look up α instead of α/2.</li>
<li>Given a half-length or margin of error, ask the sample size ("how large must the sample size be"): the answer is an integer rounded up; the distractors forget to square, round down, or confuse length with half-length.</li>
<li>Given an interval (a, b), ask whether the population equals some value, or "can we conclude that the mean is greater than c": check whether c lies inside the interval; the right answer is usually "cannot conclude" when c is inside.</li>
<li>Choosing the right critical value ("percentage point"): is σ known or not (z or t), one-sided or two-sided.</li>
<li>Interpreting the confidence level: the correct sentence talks about repeating many times or about being "confident"; the wrong sentence talks about a 95% probability for μ.</li>
</ul>
<p><strong>Six practice questions (different numbers from real exams; answers checked by program 11):</strong></p>
<p><strong>Question 1.</strong> The strength of a fibre has σ = 4, and a sample of n = 10 gives x̄ = 52.3. The two-sided 95% confidence interval on μ (given z<sub>0.025</sub> = 1.96) is:<br>
A. (44.46, 60.14) &nbsp; B. (49.82, 54.78) &nbsp; C. (50.22, 54.38) &nbsp; D. (51.52, 53.08)</p>
<p>Answer <strong>B</strong>. SE = 4/√10 = 1.2649; E = 1.96 × 1.2649 = 2.4792; 52.3 ± 2.4792. A uses σ in place of SE (±7.84), C uses z = 1.645 (looked up α), D uses σ/n instead of σ/√n. All three tempt because the arithmetic looks plausible.</p>
<p><strong>Question 2.</strong> σ = 8, the maximum error must be E = 1.5, confidence 99% (z<sub>0.005</sub> = 2.576). The minimum sample size is:<br>
A. 14 &nbsp; B. 110 &nbsp; C. 188 &nbsp; D. 189</p>
<p>Answer <strong>D</strong>. 2.576 × 8 / 1.5 = 13.7387; squared: 188.751; round up to 189. A forgets to square (13.74 ≈ 14), B uses z = 1.96 (109.27 ⇒ 110), C drops the decimals (rounds down): with n = 188 the error is E = 1.503, above the required 1.5.</p>
<p><strong>Question 3.</strong> A battery has σ = 2.4, n = 16, x̄ = 48.2. The 95% lower confidence bound on μ (z<sub>0.05</sub> = 1.645, z<sub>0.025</sub> = 1.96) is:<br>
A. 47.213 &nbsp; B. 47.024 &nbsp; C. 49.187 &nbsp; D. 44.252</p>
<p>Answer <strong>A</strong>. One-sided uses z<sub>0.05</sub> = 1.645: 48.2 − 1.645 × 0.6 = 47.213. B uses 1.96 (the lower end of the two-sided interval), C is the upper bound, D forgets to divide by √n (48.2 − 1.645 × 2.4).</p>
<p><strong>Question 4.</strong> A 95% confidence interval for μ is (12.4, 15.8). Which statement is correct?<br>
A. The probability that μ lies in (12.4, 15.8) is 95%.<br>
B. 95% of the data values lie in (12.4, 15.8).<br>
C. If we repeated the sampling and built the interval the same way many times, about 95% of the intervals would contain μ.<br>
D. The mean of the next sample lies in (12.4, 15.8) with probability 95%.</p>
<p>Answer <strong>C</strong>. A is wrong because μ is fixed (probability 0 or 1). B is wrong: the interval is about μ, and in the simulation only about 0.30 of single values fall inside. D is wrong: the true probability is 0.8342, not 0.95. (The centre is x̄ = 14.1, E = 1.7.)</p>
<p><strong>Question 5.</strong> With σ = 10 and n = 25, the 95% interval has total length 7.84. If n is increased to 100 (σ and confidence unchanged), the new length is:<br>
A. 1.96 &nbsp; B. 3.92 &nbsp; C. 5.88 &nbsp; D. 7.84</p>
<p>Answer <strong>B</strong>. n four times larger ⇒ √n twice larger ⇒ the length halves: 7.84 / 2 = 3.92 (directly: 2 × 1.96 × 10/√100 = 3.92). A divides by 4, C takes 3/4 thinking "linearly", D assumes n has no effect.</p>
<p><strong>Question 6.</strong> The two-sided 95% interval for μ is (38.04, 41.96) with σ = 4 known. The sample size used was:<br>
A. 4 &nbsp; B. 5 &nbsp; C. 16 &nbsp; D. 64</p>
<p>Answer <strong>C</strong>. x̄ = 40, E = (41.96 − 38.04)/2 = 1.96; n = (1.96 × 4 / 1.96)² = 16. A uses the length 3.92 as E (n = 4), B forgets z ((4/1.96)² = 4.16 ⇒ 5), D takes E as half of the right value (0.98), giving n = 64.</p>
<pre><code class="language-python">from math import sqrt, ceil

print("Cau 1")
n, xbar, sigma = 10, 52.3, 4.0
se = sigma / sqrt(n)
print("dap an:", round(xbar - 1.96 * se, 2), round(xbar + 1.96 * se, 2))
print("nhieu sigma thay SE:", round(xbar - 1.96 * sigma, 2), round(xbar + 1.96 * sigma, 2))
print("nhieu z=1.645:", round(xbar - 1.645 * se, 2), round(xbar + 1.645 * se, 2))
print("nhieu sigma/n:", round(xbar - 1.96 * sigma / n, 2), round(xbar + 1.96 * sigma / n, 2))

print("Cau 2")
sigma, E = 8.0, 1.5
n_tho = (2.576 * sigma / E) ** 2
print("dap an:", round(n_tho, 4), ceil(n_tho))
print("E khi n = 188:", round(2.576 * sigma / sqrt(188), 4))
print("nhieu quen binh phuong:", round(2.576 * sigma / E, 4))
print("nhieu z=1.96:", round((1.96 * sigma / E) ** 2, 4), ceil((1.96 * sigma / E) ** 2))

print("Cau 3")
n, xbar, sigma = 16, 48.2, 2.4
se = sigma / sqrt(n)
print("dap an can duoi:", round(xbar - 1.645 * se, 3))
print("nhieu z=1.96:", round(xbar - 1.96 * se, 3))
print("nhieu can tren:", round(xbar + 1.645 * se, 3))
print("nhieu quen chia sqrt(n):", round(xbar - 1.645 * sigma, 3))

print("Cau 4")
print("xbar =", round((12.4 + 15.8) / 2, 2), " E =", round((15.8 - 12.4) / 2, 2))

print("Cau 5")
print("n = 25:", round(2 * 1.96 * 10 / sqrt(25), 2))
print("n = 100:", round(2 * 1.96 * 10 / sqrt(100), 2))
print("nhieu chia 4:", round(2 * 1.96 * 10 / sqrt(25) / 4, 2))
print("nhieu 3/4:", round(2 * 1.96 * 10 / sqrt(25) * 0.75, 2))

print("Cau 6")
lo, hi, sigma = 38.04, 41.96, 4.0
E = (hi - lo) / 2
print("xbar =", round((lo + hi) / 2, 2), " E =", round(E, 2))
print("dap an n =", round((1.96 * sigma / E) ** 2, 4))
print("nhieu dung do rong lam E:", round((1.96 * sigma / (hi - lo)) ** 2, 4))
print("nhieu quen z:", ceil((sigma / E) ** 2))
print("nhieu E = nua nua:", round((1.96 * sigma / (E / 2)) ** 2, 4))</code></pre>
<div class="out">Cau 1
dap an: 49.82 54.78
nhieu sigma thay SE: 44.46 60.14
nhieu z=1.645: 50.22 54.38
nhieu sigma/n: 51.52 53.08
Cau 2
dap an: 188.751 189
E khi n = 188: 1.503
nhieu quen binh phuong: 13.7387
nhieu z=1.96: 109.2722 110
Cau 3
dap an can duoi: 47.213
nhieu z=1.96: 47.024
nhieu can tren: 49.187
nhieu quen chia sqrt(n): 44.252
Cau 4
xbar = 14.1  E = 1.7
Cau 5
n = 25: 7.84
n = 100: 3.92
nhieu chia 4: 1.96
nhieu 3/4: 5.88
Cau 6
xbar = 40.0  E = 1.96
dap an n = 16.0
nhieu dung do rong lam E: 4.0
nhieu quen z: 5
nhieu E = nua nua: 64.0</div>
<p><strong>Quick tips and self-checks:</strong></p>
<ul>
<li>The centre of an interval is the midpoint of its ends: x̄ = (a + b)/2; the margin is E = (b − a)/2. Given an interval, finding x̄ and E backwards is very fast.</li>
<li>Estimate the size: at 95%, E ≈ 2 × SE. If SE = 4 and you get E = 20 or E = 0.4, something went wrong.</li>
<li>Sanity check: the interval must have x̄ exactly in the middle; a one-sided lower bound is below x̄ and an upper bound above x̄. A sample size must be an integer, rounded up.</li>
<li>If σ is given, use z; "s" or "sample standard deviation" means lesson 7.4. If the question lists both z and t values, choose by whether σ is known.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — E versus length.</strong> "The half-length of the confidence interval is 50" means E = 50; "the length/width is 50" means E = 25. Mixing them makes n wrong by a factor of 4.</p></div>

<h3>How companies do it</h3>
<p>Example (assumed numbers): the backend team of cuongthai.com wants to report the mean response time of the endpoint that lists courses. From weeks of monitoring, σ = 40 ms (assumed number, treated as known). They take 64 requests: x̄ = 182 ms.</p>
<pre><code class="language-python">from math import sqrt, ceil

sigma = 40.0
n = 64
xbar = 182.0
z = 1.96
E = z * sigma / sqrt(n)
print("SE =", sigma / sqrt(n))
print("CI 95% thoi gian phan hoi (ms) = (", round(xbar - E, 1), ",", round(xbar + E, 1), ")")

for muc in (10.0, 5.0, 3.0):
    n_can = (z * sigma / muc) ** 2
    print(f"muon sai so +-{muc} ms: n = {ceil(n_can)}")</code></pre>
<div class="out">SE = 5.0
CI 95% thoi gian phan hoi (ms) = ( 172.2 , 191.8 )
muon sai so +-10.0 ms: n = 62
muon sai so +-5.0 ms: n = 246
muon sai so +-3.0 ms: n = 683</div>
<p>The report says "182 ms, 95% confidence interval (172.2, 191.8) ms", not merely "182 ms". To tighten it to an error of ± 3 ms you need 683 requests. Real tools: Excel has <code>CONFIDENCE.NORM(alpha, sigma, n)</code> returning E; in SQL take <code>AVG</code> and <code>COUNT</code> and compute by hand; in Python use <code>statistics.NormalDist().inv_cdf(0.975)</code>. Note that in practice σ is rarely known exactly, so people usually use s and the t distribution (lesson 7.4); a "known" σ usually comes from a long-stable process or a measuring instrument with a published precision.</p>
<div class="callout warn"><strong>The bad actor's corner (misleading reports).</strong> Someone who wants to boast about "high precision" may (1) choose a low confidence level (90% instead of 95%) to make the interval look narrower without saying so; (2) publish only x̄ and hide n and σ; (3) build many intervals and show only the one with a pretty result. Defensive reflex: always ask "what confidence level, what n, where did σ come from?". An interval without its confidence level is an incomplete number.</div>

<h3>What interviewers will ask</h3>
<ul>
<li><strong>"What does a 95% confidence interval mean?"</strong> Answer: if we repeat the sampling and build the interval the same way, about 95% of the intervals contain the true parameter; it is not "a 95% probability that the parameter is in this interval".</li>
<li><strong>"How do you make the interval half as wide?"</strong> Quadruple n (the width is proportional to 1/√n), or reduce σ, or accept a lower confidence level.</li>
<li><strong>"The sample size comes out as 138.3, what do you choose?"</strong> 139: round up so the error never exceeds the requirement.</li>
</ul>

<h3>★ Advanced / beyond the textbook (not examined)</h3>
<p><strong>Confidence intervals and tests are two faces of one coin.</strong> For a two-sided 95% interval, the values μ<sub>0</sub> inside the interval are exactly the values that the two-sided z test at α = 0.05 would NOT reject. The program below checks it with x̄ = 120, σ = 10, n = 25: the interval is (116.08, 123.92), and it is right at both edges: μ<sub>0</sub> = 116.1 (P = 0.0512) is not rejected, while μ<sub>0</sub> = 116.0 (P = 0.0455) is rejected. Lesson <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-3-kiem-dinh-z">8.3</a> teaches the P-value in detail.</p>
<pre><code class="language-python">from math import sqrt
from statistics import NormalDist

n, xbar, sigma = 25, 120.0, 10.0
se = sigma / sqrt(n)
Z = NormalDist()
print("CI 95% = (", round(xbar - 1.96 * se, 2), ",", round(xbar + 1.96 * se, 2), ")")
print("mu0   z0      P-value   bac bo H0 (alpha = 0.05)?   mu0 trong CI?")
for mu0 in (115.0, 116.0, 116.1, 120.0, 123.9, 124.0, 125.0):
    z0 = (xbar - mu0) / se
    p = 2 * (1 - Z.cdf(abs(z0)))
    bac_bo = p &lt; 0.05
    trong = abs(xbar - mu0) &lt;= 1.96 * se
    print(f"{mu0:5.1f} {z0:6.2f}  {p:8.4f}  {str(bac_bo):6s}                    {trong}")</code></pre>
<div class="out">CI 95% = ( 116.08 , 123.92 )
mu0   z0      P-value   bac bo H0 (alpha = 0.05)?   mu0 trong CI?
115.0   2.50    0.0124  True                      False
116.0   2.00    0.0455  True                      False
116.1   1.95    0.0512  False                     True
120.0   0.00    1.0000  False                     True
123.9  -1.95    0.0512  False                     True
124.0  -2.00    0.0455  True                      False
125.0  -2.50    0.0124  True                      False</div>
<p>To go deeper on the meaning of "95%" and on building intervals without a formula (the bootstrap): in the /courses Statistics &amp; Data Science course, <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-4-khoang-tin-cay">lesson 4.4 — Confidence intervals: what "95%" really means</a> and <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-3-bootstrap">lesson 4.3 — Bootstrap</a>.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>By hand on paper: n = 25, x̄ = 80, σ = 10. Build the 95% confidence interval (z<sub>0.025</sub> = 1.96). Write down SE, E and both ends.</li>
<li>By hand: the sample size needed for E = 2 with the same σ = 10 and 95%. Remember to round up.</li>
<li>Predict: if n rises to 100, what is E? (Guess before running.)</li>
<li>Run the program below and compare.</li>
</ol><p><strong>Done when:</strong> Python prints E = 3.9200, the interval (76.08, 83.92), n computed as 96.04 ⇒ 97, and E for n = 100 equal to 1.9600; your hand work matches all four numbers.</p></div>
<pre><code class="language-python">from math import sqrt, ceil

n, xbar, sigma, z = 25, 80.0, 10.0, 1.96
E = z * sigma / sqrt(n)
print("E =", round(E, 4))
print("CI 95% = (", round(xbar - E, 2), ",", round(xbar + E, 2), ")")
n_moi = (z * sigma / 2) ** 2
print("n de E = 2:", round(n_moi, 4), "-&gt;", ceil(n_moi))
print("E khi n = 100:", round(z * sigma / sqrt(100), 4))</code></pre>
<div class="out">E = 3.92
CI 95% = ( 76.08 , 83.92 )
n de E = 2: 96.04 -&gt; 97
E khi n = 100: 1.96</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">confidence interval</span><span class="v">an interval built from a sample to estimate a parameter, together with a confidence level.</span></div>
<div class="kv"><span class="k">confidence level</span><span class="v">1 − α, the success rate of the method when repeated many times.</span></div>
<div class="kv"><span class="k">margin of error / half-length</span><span class="v">E = z<sub>α/2</sub>·σ/√n; the total length is 2E.</span></div>
<div class="kv"><span class="k">critical value</span><span class="v">z<sub>α/2</sub> (two-sided) or z<sub>α</sub> (one-sided).</span></div>
<div class="kv"><span class="k">standard error</span><span class="v">σ/√n, the wobble of x̄.</span></div>
<div class="kv"><span class="k">lower / upper confidence bound</span><span class="v">a one-sided interval: x̄ − z<sub>α</sub>σ/√n or x̄ + z<sub>α</sub>σ/√n.</span></div>
<div class="kv"><span class="k">sample size</span><span class="v">n = (z<sub>α/2</sub>σ/E)², rounded up.</span></div>
<div class="kv"><span class="k">plausible value</span><span class="v">a value inside the interval: not yet rejected by the data, but not proven true.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>When σ is known: x̄ ± z<sub>α/2</sub>·σ/√n, built from the CLT: |X̄ − μ| ≤ E with probability 1 − α, swapped to say μ lies in (x̄ − E, x̄ + E).</li>
<li>"95%" is the success rate of the method when repeated (simulation: 94 out of 100, 0.9505 out of 20000), not a probability that μ is in one computed interval.</li>
<li>The width 2z<sub>α/2</sub>σ/√n grows with confidence and σ and shrinks with √n (quadruple n to halve the width).</li>
<li>The sample size is n = (z<sub>α/2</sub>σ/E)², always rounded UP; be careful that E is the half-length.</li>
<li>One-sided uses z<sub>α</sub>: l = x̄ − z<sub>α</sub>σ/√n or u = x̄ + z<sub>α</sub>σ/√n, just ONE number.</li>
<li>A value inside the interval is plausible, not proven; look up α/2 for two-sided and α for one-sided.</li>
</ul>
<p>Next: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-4-ci-t">7.4 — confidence interval when σ is unknown</a>, <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-5-ci-ty-le">7.5 — proportions</a> and <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-6-lab">7.6 — chapter 7 exercises</a>. Practise past papers in the <a href="/exam?course=MAS291">MAS291 exam room</a>.</p>
<a class="link-card" href="https://en.wikipedia.org/wiki/Confidence_interval" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Confidence interval (Wikipedia)</span><span class="lc-sub">The definition, the correct interpretation and the common misunderstandings about confidence intervals.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Margin_of_error" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Margin of error (Wikipedia)</span><span class="lc-sub">The margin of error in surveys and how it depends on the sample size.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Python — statistics module</span><span class="lc-sub">NormalDist (cdf, inv_cdf) and mean: the tools behind every program in this lesson.</span></span>
</a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-4-khoang-tin-cay">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Statistics &amp; Data Science — lesson 4.4</span><span class="lc-sub">Confidence intervals: what "95%" really means, going deeper with simulation.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 7 · Bài 7.3 · Montgomery mục 8.1 — Confidence Interval on the Mean, Variance Known (khoảng tin cậy cho trung bình khi đã biết phương sai)</span>
<h2>Khoảng tin cậy x̄ ± z<sub>α/2</sub>·σ/√n: dựng từ CLT, đọc đúng chữ "95%", và tính cỡ mẫu cần thu thập</h2>
<p class="lead">Một con số x̄ gần như không bao giờ trúng đúng μ. Khoảng tin cậy (confidence interval) trả lời câu hỏi thực tế hơn: "tôi nên tin μ nằm trong khoảng nào, và tôi tin đến mức nào?". Bài này dựng công thức từ định lý giới hạn trung tâm, cho bạn tự xem 100 khoảng được mô phỏng (khoảng 95 khoảng chứa μ), chỉ ra câu diễn giải sai mà rất nhiều người vẫn nói, rồi dạy cách tính biên sai số, độ rộng, cỡ mẫu n (luôn làm tròn lên) và khoảng một phía.</p>
<div class="callout ok"><strong>Phần này ứng với:</strong> Montgomery &amp; Runger mục <strong>8.1 Confidence Interval on the Mean, Variance Known</strong> (gồm phần dựng khoảng, phần chọn cỡ mẫu và phần khoảng một phía; số mục con khác nhau chút giữa các bản in). FLM <strong>buổi 35–36</strong>, CLO7; trên web chương này đánh số là Chương 7. Cần nhớ từ trước: phân phối của x̄ và định lý giới hạn trung tâm ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-4-clt-di-sau">bài 6.4</a>; sai số chuẩn σ/√n ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-3-uoc-luong-diem">bài 6.3</a>; chuẩn hoá z và đọc bảng ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-7-chuan-di-sau">bài 4.7</a>. Bản tóm tắt cũ: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-khoang-tin-cay">bài 7.1</a> và <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-khoang-tin-cay-mot-phia">bài 7.2 (khoảng một phía)</a>. Bài kế tiếp: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-4-ci-t">7.4 — khi chưa biết σ (phân phối t)</a>.</div>

<h3>0. Đọc ký hiệu và từ khoá trước khi vào bài</h3>
<p>Mỗi ký hiệu là một câu nói thường. Đọc to từng dòng một lần.</p>
<div class="kv-grid">
<div class="kv"><span class="k">x̄ (đọc "x-bar"), μ (đọc "mi")</span><span class="v">x̄ là trung bình của mẫu bạn đã đo (một số cụ thể). μ là trung bình thật của cả tổng thể (một số cố định nhưng bạn không biết).</span></div>
<div class="kv"><span class="k">σ (đọc "xích-ma")</span><span class="v">độ lệch chuẩn của tổng thể. Trong bài này σ được cho sẵn là biết. Khi σ chưa biết thì đổi sang bài 7.4.</span></div>
<div class="kv"><span class="k">n</span><span class="v">cỡ mẫu (sample size): số quan sát trong mẫu.</span></div>
<div class="kv"><span class="k">σ/√n (đọc "xích-ma chia căn n")</span><span class="v">sai số chuẩn (standard error, SE) của x̄: x̄ dao động quanh μ khoảng chừng này.</span></div>
<div class="kv"><span class="k">α (đọc "an-pha")</span><span class="v">xác suất khoảng "trượt" μ. Độ tin cậy (confidence level) là 1 − α, ví dụ α = 0.05 thì tin cậy 95%.</span></div>
<div class="kv"><span class="k">z<sub>α/2</sub> (đọc "z an-pha trên hai")</span><span class="v">điểm trên trục z có diện tích α/2 ở đuôi PHẢI. Theo Montgomery: z<sub>0.025</sub> = 1.96 nghĩa là 2.5% diện tích nằm bên phải 1.96.</span></div>
<div class="kv"><span class="k">E (biên sai số, error / margin of error)</span><span class="v">nửa độ dài của khoảng: E = z<sub>α/2</sub>·σ/√n. Khoảng là x̄ − E đến x̄ + E.</span></div>
<div class="kv"><span class="k">± (đọc "cộng trừ"), ⌈ ⌉ (đọc "làm tròn lên")</span><span class="v">x̄ ± E nghĩa là hai đầu x̄ − E và x̄ + E. ⌈138.3⌉ = 139: làm tròn lên số nguyên gần nhất không nhỏ hơn.</span></div>
</div>
<p><strong>Từ khoá tiếng Anh trong đề báo hiệu dạng bài:</strong> "<em>two-sided</em> confidence interval" (hai phía ⇒ z<sub>α/2</sub>) · "<em>lower</em> / <em>upper confidence bound</em>", "<em>at least</em>", "<em>at most</em>" (một phía ⇒ z<sub>α</sub>) · "<em>σ is known</em>" hoặc "<em>standard deviation σ = …</em> (của tổng thể)" ⇒ dùng z; "<em>sample standard deviation s</em>" ⇒ bài 7.4 dùng t · "<em>half-length</em>" hoặc "<em>error E</em>" hoặc "<em>margin of error</em>" (nửa độ dài, tức E) khác "<em>length</em>" hoặc "<em>width</em>" (toàn độ dài, tức 2E) · "<em>how large must the sample size be</em>" ⇒ công thức n = (z·σ/E)² rồi làm tròn lên · "<em>we are 95% confident</em>" ⇒ độ tin cậy 95%, KHÔNG phải xác suất 95% của μ.</p>

<h3>1. Vì sao cần một khoảng chứ không chỉ một số</h3>
<p>Bạn đo thời gian phản hồi của một API 49 lần và thấy trung bình 182 ms. Đó là x̄. Nếu đo thêm 49 lần khác, bạn sẽ được 181, 184… chứ ít khi đúng 182 lần nữa. Vậy 182 chỉ là một lần "rút thăm". Muốn nói điều trung thực, ta nói: "tôi tin trung bình thật nằm quanh 182, sai lệch tối đa chừng ± một lượng E". Đó là khoảng tin cậy: <em>ước lượng điểm (point estimate) cộng một lời cam kết về độ chính xác</em>.</p>
<p>Đời thường: bạn nhắn bạn "tối nay tao tới nhà mày khoảng 7 giờ, lệch tầm 15 phút". Con số 7 giờ là ước lượng điểm, "± 15 phút" là biên sai số. Một thông báo chỉ có "7 giờ" thì không ai biết nên chuẩn bị trước bao lâu. Bên thống kê cũng vậy: số liệu không kèm sai số thì chưa dùng để quyết định được.</p>

<h3>2. Dựng công thức từ CLT, từng bước</h3>
<p>Bạn không cần học thuộc: công thức rơi ra từ những thứ bạn đã biết ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-4-clt-di-sau">bài 6.4</a>. Giả sử mẫu ngẫu nhiên cỡ n từ tổng thể có trung bình μ và độ lệch chuẩn σ (đã biết), và X̄ xấp xỉ chuẩn (đúng chính xác nếu tổng thể chuẩn; xấp xỉ nếu n đủ lớn, theo CLT).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chuẩn hoá x̄</span><span class="lz-d">Z = (X̄ − μ) / (σ/√n) có phân phối chuẩn tắc N(0, 1).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chọn vùng giữa</span><span class="lz-d">P(−z<sub>α/2</sub> ≤ Z ≤ z<sub>α/2</sub>) = 1 − α. Phần giữa chiếm 1 − α, mỗi đuôi chiếm α/2.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Viết lại thành |X̄ − μ|</span><span class="lz-d">|X̄ − μ| ≤ z<sub>α/2</sub>·σ/√n với xác suất 1 − α: "x̄ cách μ không quá E".</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đảo vai</span><span class="lz-d">x̄ cách μ không quá E thì μ cũng cách x̄ không quá E, tức μ nằm trong (x̄ − E, x̄ + E).</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Thay số mẫu</span><span class="lz-d">Thay X̄ bằng x̄ đã đo. Khoảng cụ thể ra đời, và lời cam kết 1 − α gắn với CÁCH làm, không gắn với một khoảng.</span></div>
</div>
<div class="formula"><span class="lbl">Khoảng tin cậy hai phía 100(1 − α)% cho μ, σ đã biết</span>x̄ − z<sub>α/2</sub> · σ/√n ≤ μ ≤ x̄ + z<sub>α/2</sub> · σ/√n<br>hay gọn: x̄ ± E, với E = z<sub>α/2</sub> · σ/√n</div>
<div class="kv-grid">
<div class="kv"><span class="k">x̄</span><span class="v">trung bình mẫu (tâm của khoảng).</span></div>
<div class="kv"><span class="k">z<sub>α/2</sub></span><span class="v">giá trị tới hạn: 1.645 (90%), 1.96 (95%), 2.576 (99%).</span></div>
<div class="kv"><span class="k">σ/√n</span><span class="v">sai số chuẩn của x̄ (σ là độ lệch chuẩn tổng thể, KHÔNG phải của mẫu).</span></div>
<div class="kv"><span class="k">E</span><span class="v">biên sai số = nửa độ dài; độ dài toàn khoảng = 2E.</span></div>
</div>
<p><strong>Điều kiện dùng:</strong> (1) mẫu ngẫu nhiên, các quan sát độc lập; (2) σ đã biết (cho trong đề); (3) tổng thể chuẩn, hoặc n đủ lớn (quy ước n ≥ 30) để CLT làm X̄ gần chuẩn. <strong>Không dùng khi:</strong> chỉ biết s của mẫu và n nhỏ (xem <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-4-ci-t">bài 7.4</a>), hoặc dữ liệu không ngẫu nhiên (khảo sát chỉ hỏi bạn thân thì công thức nào cũng vô nghĩa).</p>
<p><strong>Trực giác:</strong> x̄ là một phát bắn nhắm vào μ; mỗi phát lệch một ít, độ lệch điển hình là σ/√n. Ta không biết μ ở đâu nên vẽ một "vòng tròn" bán kính E quanh chỗ trúng, và chọn E đủ lớn để 95% phát bắn có vòng chứa tâm bia. Vòng nhỏ thì sắc nhưng hay trượt; vòng to thì chắc nhưng ít thông tin.</p>

<h3>3. Tra z<sub>α/2</sub>: bảng và cách nhớ</h3>
<p>Quy trình: đổi độ tin cậy sang α = 1 − độ tin cậy, chia đôi được α/2 (mỗi đuôi), rồi tìm z có diện tích α/2 bên phải (hay diện tích 1 − α/2 bên trái). Chương trình dưới đây tính các giá trị đó cho bạn kiểm tra bảng.</p>
<pre><code class="language-python">from statistics import NormalDist
from math import ceil

Z = NormalDist()

print("Phan 1: dien tich o giua -z..z")
for z in (1.645, 1.96, 2.576):
    giua = Z.cdf(z) - Z.cdf(-z)
    print(f"P(-{z} &lt;= Z &lt;= {z}) = {giua:.4f}")

print("Phan 2: gia tri toi han theo do tin cay")
print("conf  alpha  alpha/2  z_alpha/2  z_alpha")
for conf in (0.80, 0.90, 0.95, 0.98, 0.99):
    alpha = 1 - conf
    z2 = Z.inv_cdf(1 - alpha / 2)
    z1 = Z.inv_cdf(1 - alpha)
    print(f"{conf:.2f}  {alpha:.2f}   {alpha/2:.3f}    {z2:.4f}     {z1:.4f}")

print("Phan 3: z_0.025 chinh xac")
print("z_0.025 =", round(Z.inv_cdf(0.975), 6))</code></pre>
<div class="out">Phan 1: dien tich o giua -z..z
P(-1.645 &lt;= Z &lt;= 1.645) = 0.9000
P(-1.96 &lt;= Z &lt;= 1.96) = 0.9500
P(-2.576 &lt;= Z &lt;= 2.576) = 0.9900
Phan 2: gia tri toi han theo do tin cay
conf  alpha  alpha/2  z_alpha/2  z_alpha
0.80  0.20   0.100    1.2816     0.8416
0.90  0.10   0.050    1.6449     1.2816
0.95  0.05   0.025    1.9600     1.6449
0.98  0.02   0.010    2.3263     2.0537
0.99  0.01   0.005    2.5758     2.3263
Phan 3: z_0.025 chinh xac
z_0.025 = 1.959964</div>
<table>
<thead><tr><th>Độ tin cậy</th><th>α</th><th>Hai phía: z<sub>α/2</sub></th><th>Một phía: z<sub>α</sub></th></tr></thead>
<tbody>
<tr><td>90%</td><td>0.10</td><td>z<sub>0.05</sub> = 1.645</td><td>z<sub>0.10</sub> = 1.282</td></tr>
<tr><td>95%</td><td>0.05</td><td>z<sub>0.025</sub> = 1.96</td><td>z<sub>0.05</sub> = 1.645</td></tr>
<tr><td>98%</td><td>0.02</td><td>z<sub>0.01</sub> = 2.326</td><td>z<sub>0.02</sub> = 2.054</td></tr>
<tr><td>99%</td><td>0.01</td><td>z<sub>0.005</sub> = 2.576</td><td>z<sub>0.01</sub> = 2.326</td></tr>
</tbody>
</table>
<p>Python in 1.6449 cho 90% vì tính chính xác; sách và đề dùng 1.645 (làm tròn). Đề thật thường ghi sẵn dạng "Let z<sub>0.025</sub> = 1.960" — cứ dùng số đề cho. Đừng nhầm: z<sub>0.025</sub> là z có 2.5% ở đuôi phải (bằng 1.96), không phải 0.025 hay 97.5.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tra α thay vì α/2.</strong> Hai phía 95% thì α = 0.05 nhưng phải tra z<sub>0.025</sub> = 1.96. Nếu bạn tra z<sub>0.05</sub> = 1.645 thì khoảng bị hẹp và độ tin cậy thực chỉ còn 90%. Quy tắc nhớ: hai phía ⇒ chia đôi α; một phía ⇒ dùng nguyên α. Mẹo: "hai phía 95%" và "một phía 90%" trùng nhau ở 1.645.</p></div>

<h3>4. "95%" thật sự nghĩa là gì</h3>
<p>Đây là chỗ nhiều người học sai nhất, nên ta dựng mô phỏng để THẤY thay vì nghe giảng. Đặt: μ thật = 100 (ta biết vì ta tự dựng tổng thể), σ = 15, n = 25. Lặp 100 lần: lấy mẫu mới, tính x̄, dựng khoảng 95%, kiểm xem nó có chứa 100 không.</p>
<pre><code class="language-python">import random
from math import sqrt

random.seed(291)
mu, sigma, n, z = 100.0, 15.0, 25, 1.96
se = sigma / sqrt(n)
E = z * se
print("mu that =", mu, " SE =", se, " E =", round(E, 4))

chua = 0
truot = []
for k in range(1, 101):
    mau = [random.gauss(mu, sigma) for _ in range(n)]
    xbar = sum(mau) / n
    lo, hi = xbar - E, xbar + E
    ok = lo &lt;= mu &lt;= hi
    chua += ok
    if not ok:
        truot.append(k)
    if k &lt;= 12:
        print(f"khoang {k:3d}: ({lo:7.2f}, {hi:7.2f})  chua mu? {'co' if ok else 'KHONG'}")
print("so khoang chua mu trong 100:", chua)
print("cac khoang truot:", truot)

random.seed(2910)
dem = 0
lan = 20000
for _ in range(lan):
    xbar = sum(random.gauss(mu, sigma) for _ in range(n)) / n
    if abs(xbar - mu) &lt;= E:
        dem += 1
print("20000 khoang: ti le chua mu =", round(dem / lan, 4))</code></pre>
<div class="out">mu that = 100.0  SE = 3.0  E = 5.88
khoang   1: (  98.33,  110.09)  chua mu? co
khoang   2: (  96.53,  108.29)  chua mu? co
khoang   3: (  89.90,  101.66)  chua mu? co
khoang   4: (  96.29,  108.05)  chua mu? co
khoang   5: ( 100.45,  112.21)  chua mu? KHONG
khoang   6: ( 102.24,  114.00)  chua mu? KHONG
khoang   7: (  94.46,  106.22)  chua mu? co
khoang   8: (  91.44,  103.20)  chua mu? co
khoang   9: (  91.95,  103.71)  chua mu? co
khoang  10: (  91.72,  103.48)  chua mu? co
khoang  11: (  97.31,  109.07)  chua mu? co
khoang  12: (  99.88,  111.64)  chua mu? co
so khoang chua mu trong 100: 94
cac khoang truot: [5, 6, 28, 30, 77, 93]
20000 khoang: ti le chua mu = 0.9505</div>
<p>Trong lần chạy này có 94 khoảng chứa μ và 6 khoảng trượt (số 5, 6, 28, 30, 77, 93): sát 95. Chạy 20000 lần thì tỉ lệ là 0.9505. Đó là nghĩa đúng của "95%": <strong>đó là tỉ lệ thành công của cách làm khi lặp lại rất nhiều lần.</strong> Montgomery phát biểu đúng như vậy: nếu thu thập vô số mẫu ngẫu nhiên và dựng khoảng 100(1 − α)% từ mỗi mẫu, thì 100(1 − α)% các khoảng đó chứa μ.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Trước khi lấy mẫu</span><span class="lz-v">X̄ còn ngẫu nhiên, hai đầu khoảng cũng ngẫu nhiên: nói "xác suất 95% khoảng sẽ chứa μ" là ĐÚNG.</span></div>
<div class="lz-layer"><span class="lz-k">Sau khi có số</span><span class="lz-v">Khoảng đã thành hai con số, ví dụ (116.08, 123.92): hai đầu là hằng số, μ cũng là hằng số. Nó chứa μ hoặc không; không còn xác suất nào để nói.</span></div>
<div class="lz-layer"><span class="lz-k">Lời đúng cho khoảng cụ thể</span><span class="lz-v">"Chúng tôi tin cậy 95%" nghĩa là: cách làm này đúng 95% số lần; khoảng này là một trong số đó, chưa biết thuộc nhóm đúng hay sai.</span></div>
</div>
<p><strong>Liên tưởng:</strong> một máy bắn cung trúng bia 95% số lần. Mũi tên đã bay rồi thì hoặc đã trúng hoặc đã trượt; nhưng bạn tin mũi tên này trúng vì máy đáng tin. Chữ "tin cậy" (confidence) chính là niềm tin vào cái máy, không phải xác suất của một lần bắn đã xong.</p>

<h3>5. Các câu diễn giải SAI hay gặp</h3>
<p>Giả sử khoảng 95% tính được là (92.81, 104.57). Hãy xem từng câu sai bị mô phỏng "vạch mặt" ra sao.</p>
<pre><code class="language-python">import random
from math import sqrt
from statistics import NormalDist

random.seed(7)
mu, sigma, n, z = 100.0, 15.0, 25, 1.96
E = z * sigma / sqrt(n)
Z = NormalDist()

mau = [random.gauss(mu, sigma) for _ in range(n)]
xbar = sum(mau) / n
lo, hi = xbar - E, xbar + E
print("mot khoang cu the: (", round(lo, 2), ",", round(hi, 2), ")  mu =", mu, " chua mu?", lo &lt;= mu &lt;= hi)

dan_so = [random.gauss(mu, sigma) for _ in range(100000)]
trong = sum(lo &lt;= x &lt;= hi for x in dan_so) / len(dan_so)
print("sai 1: ti le du lieu don le nam trong khoang =", round(trong, 4))

ly_thuyet = 2 * Z.cdf(z / sqrt(2)) - 1
print("sai 2: P(trung binh mau MOI roi vao khoang cua mau cu) =", round(ly_thuyet, 4))

dem = 0
lan = 20000
for _ in range(lan):
    a = sum(random.gauss(mu, sigma) for _ in range(n)) / n
    b = sum(random.gauss(mu, sigma) for _ in range(n)) / n
    dem += abs(b - a) &lt;= E
print("mo phong lap lai hai mau:", round(dem / lan, 4))</code></pre>
<div class="out">mot khoang cu the: ( 92.81 , 104.57 )  mu = 100.0  chua mu? True
sai 1: ti le du lieu don le nam trong khoang = 0.3037
sai 2: P(trung binh mau MOI roi vao khoang cua mau cu) = 0.8342
mo phong lap lai hai mau: 0.8369</div>
<table>
<thead><tr><th>Câu</th><th>Đúng/Sai</th><th>Vì sao</th></tr></thead>
<tbody>
<tr><td>"Xác suất để μ nằm trong (92.81, 104.57) là 95%."</td><td>SAI</td><td>μ là hằng số, khoảng đã cố định: xác suất là 0 hoặc 1. Cái ngẫu nhiên là cách làm.</td></tr>
<tr><td>"95% các giá trị dữ liệu nằm trong khoảng này."</td><td>SAI</td><td>Khoảng nói về μ chứ không về từng quan sát. Mô phỏng: chỉ khoảng 0.30 dữ liệu đơn lẻ rơi vào khoảng. Khoảng hẹp vì chia √n.</td></tr>
<tr><td>"Trung bình của mẫu tiếp theo sẽ rơi vào khoảng này với xác suất 95%."</td><td>SAI</td><td>Phải tính cả dao động của hai mẫu: xác suất chỉ 0.8342 (mô phỏng 0.8369).</td></tr>
<tr><td>"Nếu lặp lại việc lấy mẫu và dựng khoảng, khoảng 95% các khoảng sẽ chứa μ."</td><td>ĐÚNG</td><td>Đây là định nghĩa. Dùng nó (hoặc "chúng tôi tin cậy 95% rằng μ nằm trong khoảng này").</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "xác suất 95% μ nằm trong khoảng".</strong> Nghe rất tự nhiên nên ai cũng hay nói, và một số câu trắc nghiệm đặt nó làm phương án nhiễu hấp dẫn. Nhớ: xác suất gắn với cách làm, tin cậy gắn với khoảng đã tính. Khi đề cho khoảng và hỏi "kết luận nào đúng", hãy chọn câu nói về việc lặp lại nhiều lần hoặc câu dùng chữ "confident".</p></div>
<p><strong>Một giá trị có nằm trong khoảng không?</strong> Đề hay cho khoảng (a, b) rồi hỏi "tổng thể có bằng giá trị c không?". Nếu c nằm trong (a, b) thì c là một giá trị còn hợp lý (plausible): ta KHÔNG thể kết luận μ = c (cũng không thể bác bỏ). Nếu c nằm ngoài thì dữ liệu không ủng hộ μ = c ở mức tin cậy đó. Đáp án kiểu "có thể (maybe)" cho giá trị nằm trong khoảng là đúng tinh thần; "chắc chắn có" hay "chắc chắn không" thì sai.</p>

<h3>6. Độ rộng của khoảng phụ thuộc vào gì</h3>
<p>Độ dài toàn khoảng là 2E = 2·z<sub>α/2</sub>·σ/√n. Ba nút vặn: độ tin cậy (qua z), σ (độ biến động của dữ liệu), n (cỡ mẫu). Chạy thử từng nút một.</p>
<pre><code class="language-python">from math import sqrt

def do_rong(z, sigma, n):
    return 2 * z * sigma / sqrt(n)

print("Anh huong cua n (sigma = 10, 95%):")
for n in (25, 100, 400):
    print(f"n = {n:4d}: do rong = {do_rong(1.96, 10, n):.4f}")

print("Anh huong cua do tin cay (sigma = 10, n = 25):")
for conf, z in ((0.90, 1.645), (0.95, 1.96), (0.99, 2.576)):
    print(f"{conf:.2f}: do rong = {do_rong(z, 10, 25):.4f}")

print("Anh huong cua sigma (n = 25, 95%):")
for s in (5, 10, 20):
    print(f"sigma = {s:2d}: do rong = {do_rong(1.96, s, 25):.4f}")

print("ti so 99% / 95% =", round(2.576 / 1.96, 4))</code></pre>
<div class="out">Anh huong cua n (sigma = 10, 95%):
n =   25: do rong = 7.8400
n =  100: do rong = 3.9200
n =  400: do rong = 1.9600
Anh huong cua do tin cay (sigma = 10, n = 25):
0.90: do rong = 6.5800
0.95: do rong = 7.8400
0.99: do rong = 10.3040
Anh huong cua sigma (n = 25, 95%):
sigma =  5: do rong = 3.9200
sigma = 10: do rong = 7.8400
sigma = 20: do rong = 15.6800
ti so 99% / 95% = 1.3143</div>
<ul>
<li><strong>n tăng 4 lần thì độ rộng giảm một nửa</strong> (25 → 100 → 400: 7.84 → 3.92 → 1.96). Vì n nằm dưới dấu căn. Muốn chính xác gấp đôi, tốn dữ liệu gấp bốn: lợi suất giảm dần.</li>
<li><strong>Tin cậy cao hơn thì rộng hơn</strong> (90% → 99%: 6.58 → 10.304; tỉ số z là 2.576/1.96 = 1.3143). Muốn chắc hơn phải chấp nhận ít sắc nét hơn: như dự báo "ngày mai có mưa từ 0 đến 24 giờ" thì chắc đúng nhưng vô dụng.</li>
<li><strong>σ lớn thì rộng hơn</strong> (σ gấp đôi thì độ rộng gấp đôi). Dữ liệu biến động mạnh thì khó khoanh vùng.</li>
<li>Khi σ đã biết, <strong>mọi khoảng cùng n, cùng độ tin cậy có CÙNG độ rộng</strong>; chỉ tâm x̄ dịch qua lại. (Ở bài 7.4, khi dùng s thì độ rộng cũng ngẫu nhiên.)</li>
</ul>
<div class="callout ok"><strong>Nếu… thì sao?</strong> Muốn nhỏ độ rộng mà không tăng n? Chỉ còn cách giảm σ (đo chính xác hơn, lọc nhiễu, chia nhóm đồng nhất) hoặc chấp nhận độ tin cậy thấp hơn. Ba nút này là toàn bộ cuộc chơi.</div>

<h3>7. Cỡ mẫu: cần thu bao nhiêu dữ liệu</h3>
<p>Công thức E = z<sub>α/2</sub>·σ/√n nối bốn đại lượng. Biết ba cái thì suy ra cái còn lại. Giải theo n: nhân hai vế với √n rồi chia cho E được √n = z·σ/E, bình phương hai vế.</p>
<div class="formula"><span class="lbl">Cỡ mẫu cho biên sai số E, σ đã biết</span>n = ( z<sub>α/2</sub> · σ / E )²<br>rồi LÀM TRÒN LÊN thành số nguyên</div>
<div class="kv-grid">
<div class="kv"><span class="k">E</span><span class="v">sai số tối đa mong muốn (nửa độ dài), cùng đơn vị với σ.</span></div>
<div class="kv"><span class="k">σ</span><span class="v">độ lệch chuẩn của tổng thể (cho sẵn, hoặc lấy từ dữ liệu cũ / khảo sát thử).</span></div>
<div class="kv"><span class="k">z<sub>α/2</sub></span><span class="v">giá trị tới hạn của độ tin cậy yêu cầu.</span></div>
<div class="kv"><span class="k">⌈ ⌉</span><span class="v">làm tròn lên, KHÔNG làm tròn gần nhất.</span></div>
</div>
<p><strong>Vì sao luôn làm tròn lên?</strong> n tính ra là số lẻ, ví dụ 138.2976. n nhỏ hơn thì E lớn hơn; làm tròn xuống 138 thì E = 2.0022, vượt yêu cầu 2. Làm tròn lên 139 thì E = 1.9949 ≤ 2, đạt. Dù phần thập phân là 0.0001 vẫn phải lên: không có "nửa người" nào để đo. (Ví dụ 3 bên dưới chạy đúng số này.)</p>
<p><strong>Trực giác:</strong> n tỉ lệ nghịch với E². Đòi sai số nhỏ hơn một nửa thì cần gấp 4 lần mẫu. Đòi 99% thay 95% thì n nhân thêm (2.576/1.96)² ≈ 1.727 lần.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đọc E</span><span class="lz-d">Đề cho "half-length/error" ⇒ đó là E. Đề cho "length/width" ⇒ chia 2 mới ra E.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tra z</span><span class="lz-d">Hai phía ⇒ z<sub>α/2</sub>. Dùng số đề cho.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Tính z·σ/E</span><span class="lz-d">Ghi ra riêng một dòng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Bình phương</span><span class="lz-d">Rất hay quên.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Làm tròn LÊN</span><span class="lz-d">Số nguyên nhỏ nhất không nhỏ hơn kết quả.</span></div>
</div>
<p>Còn nếu σ chưa biết lúc lập kế hoạch? Dùng σ ước từ khảo sát thử hoặc dữ liệu quá khứ, và chấp nhận n là ước lượng thô. Đây là chuyện lập kế hoạch trước khi thu dữ liệu, nên không có s.</p>

<h3>8. Khoảng một phía (nhắc lại bài 7.2)</h3>
<p>Có khi bạn chỉ quan tâm một hướng: "độ bền ít nhất là bao nhiêu?", "thời gian phản hồi nhiều nhất là bao nhiêu?". Khi đó dồn cả rủi ro α vào một đuôi, nên dùng z<sub>α</sub> thay cho z<sub>α/2</sub>. Chi tiết và ví dụ xem lại <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-khoang-tin-cay-mot-phia">bài 7.2</a>; ở đây ta ghi lại công thức Montgomery và kiểm bằng số.</p>
<div class="formula"><span class="lbl">Cận tin cậy một phía 100(1 − α)%, σ đã biết</span>Cận dưới (lower bound): l = x̄ − z<sub>α</sub> · σ/√n, nói rằng l ≤ μ<br>Cận trên (upper bound): u = x̄ + z<sub>α</sub> · σ/√n, nói rằng μ ≤ u</div>
<p>Dấu hiệu trong đề: "lower confidence bound", "at least", "no less than" ⇒ cận dưới; "upper confidence bound", "at most", "no more than" ⇒ cận trên. Kết quả là MỘT số chứ không phải một cặp.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — lẫn z<sub>α</sub> và z<sub>α/2</sub>.</strong> Cận một phía 95% dùng z<sub>0.05</sub> = 1.645 (không phải 1.96). Ngược lại, khoảng hai phía 95% dùng 1.96 (không phải 1.645). Hãy đọc kỹ chữ "two-sided" hay "lower/upper" trước khi tra.</p></div>

<h3>9. Cây quyết định: chọn công thức nào</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đề hỏi về trung bình μ?</div><div class="lz-nsub">Nếu hỏi về tỉ lệ (phần trăm) thì sang <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-5-ci-ty-le">bài 7.5</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">σ của tổng thể đã cho?</div><div class="lz-nsub">Có ("σ = 3", "known standard deviation") ⇒ bài này, dùng z. Chỉ có s của mẫu ⇒ <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-4-ci-t">bài 7.4</a>, dùng t.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Hai phía hay một phía?</div><div class="lz-nsub">"two-sided", "interval" ⇒ z<sub>α/2</sub> và x̄ ± E. "lower/upper bound", "at least/at most" ⇒ z<sub>α</sub> và một cận.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Hỏi khoảng hay hỏi cỡ mẫu?</div><div class="lz-nsub">Cho n và x̄ ⇒ dựng khoảng. Cho E (hoặc độ dài) ⇒ n = (z·σ/E)², làm tròn lên.</div></div></div>
</div>

<h3>✍ Ví dụ tính tay</h3>
<p><strong>Ví dụ 1 — khoảng hai phía 95%.</strong> Một dịch vụ log thời gian phản hồi (ms) của endpoint. Từ dữ liệu giám sát dài hạn, σ = 28 ms (coi là biết). Mẫu 49 request cho x̄ = 182 ms. Tìm khoảng tin cậy hai phía 95% cho thời gian phản hồi trung bình. Cho z<sub>0.025</sub> = 1.96.</p>
<p><em>Nhận diện:</em> "two-sided 95%", σ biết ⇒ x̄ ± z<sub>0.025</sub>·σ/√n.</p>
<p>Bước 1: SE = σ/√n = 28/√49 = 28/7 = 4<br>
Bước 2: E = 1.96 × 4 = 7.84<br>
Bước 3: x̄ − E = 182 − 7.84 = 174.16; x̄ + E = 182 + 7.84 = 189.84<br>
Kết quả: <strong>(174.16, 189.84) ms</strong>.</p>
<p>Kết luận: ta tin cậy 95% rằng thời gian phản hồi trung bình thật nằm giữa 174.16 và 189.84 ms.</p>
<pre><code class="language-python">from math import sqrt
from statistics import NormalDist

n = 49
xbar = 182.0
sigma = 28.0
z = 1.96

se = sigma / sqrt(n)
E = z * se
print("n =", n)
print("SE = sigma/sqrt(n) =", round(se, 4))
print("E = z*SE =", round(E, 4))
print("CI 95% = (", round(xbar - E, 2), ",", round(xbar + E, 2), ")")

z_exact = NormalDist().inv_cdf(0.975)
E2 = z_exact * se
print("voi z chinh xac:", round(xbar - E2, 4), round(xbar + E2, 4))</code></pre>
<div class="out">n = 49
SE = sigma/sqrt(n) = 4.0
E = z*SE = 7.84
CI 95% = ( 174.16 , 189.84 )
voi z chinh xac: 174.1601 189.8399</div>
<p>Dòng cuối cho thấy: dùng z chính xác 1.959964 thì khoảng là (174.1601, 189.8399), lệch ở chữ số thập phân thứ tư do làm tròn z; đáp án đề thi sẽ chọn theo z đề cho, tức (174.16, 189.84).</p>

<p><strong>Ví dụ 2 — đổi độ tin cậy.</strong> Đường kính bu lông (mm) có σ = 0.40 biết trước. Mẫu n = 16 cho x̄ = 25.30. Lập khoảng 99% và so với 90%, 95%. Cho z<sub>0.005</sub> = 2.576.</p>
<p><em>Nhận diện:</em> "99% two-sided", σ biết ⇒ z<sub>0.005</sub> = 2.576.</p>
<p>Bước 1: SE = 0.40/√16 = 0.40/4 = 0.1<br>
Bước 2: E = 2.576 × 0.1 = 0.2576<br>
Bước 3: 25.30 − 0.2576 = 25.0424; 25.30 + 0.2576 = 25.5576<br>
Kết quả: <strong>(25.0424, 25.5576)</strong>, độ rộng 0.5152.</p>
<p>Kết luận: 99% rộng hơn 95% (0.3920) và 90% (0.3290) cùng dữ liệu. Muốn chắc hơn thì giá phải trả là khoảng rộng hơn.</p>
<pre><code class="language-python">from math import sqrt

n = 16
xbar = 25.30
sigma = 0.40
se = sigma / sqrt(n)
print("SE =", round(se, 4))
for conf, z in ((0.90, 1.645), (0.95, 1.96), (0.99, 2.576)):
    E = z * se
    lo, hi = xbar - E, xbar + E
    print(f"{conf:.2f}: z = {z}, E = {E:.4f}, CI = ({lo:.4f}, {hi:.4f}), do rong = {hi - lo:.4f}")</code></pre>
<div class="out">SE = 0.1
0.90: z = 1.645, E = 0.1645, CI = (25.1355, 25.4645), do rong = 0.3290
0.95: z = 1.96, E = 0.1960, CI = (25.1040, 25.4960), do rong = 0.3920
0.99: z = 2.576, E = 0.2576, CI = (25.0424, 25.5576), do rong = 0.5152</div>

<p><strong>Ví dụ 3 — cỡ mẫu.</strong> Ta muốn ước lượng thời gian phản hồi trung bình với sai số tối đa E = 2 ms, tin cậy 95%, σ = 12 ms. Cần ít nhất bao nhiêu request? Cho z<sub>0.025</sub> = 1.96.</p>
<p><em>Nhận diện:</em> "how many / sample size", cho E ⇒ n = (z·σ/E)².</p>
<p>Bước 1: z·σ = 1.96 × 12 = 23.52<br>
Bước 2: chia E: 23.52 / 2 = 11.76<br>
Bước 3: bình phương: 11.76² = 138.2976<br>
Bước 4: làm tròn LÊN: <strong>n = 139</strong>.</p>
<p>Kết luận: cần ít nhất 139 quan sát. Với 99% thì (2.576 × 12 / 2)² = 238.8879 ⇒ 239.</p>
<pre><code class="language-python">from math import sqrt, ceil

sigma = 12.0
E = 2.0
z = 1.96
n_tho = (z * sigma / E) ** 2
print("n tho =", round(n_tho, 4))
print("n lam tron len =", ceil(n_tho))
for n in (138, 139):
    print(f"n = {n}: E = {z * sigma / sqrt(n):.4f}")

z99 = 2.576
n99 = (z99 * sigma / E) ** 2
print("99%: n tho =", round(n99, 4), "-&gt; n =", ceil(n99))</code></pre>
<div class="out">n tho = 138.2976
n lam tron len = 139
n = 138: E = 2.0022
n = 139: E = 1.9949
99%: n tho = 238.8879 -&gt; n = 239</div>

<p><strong>Ví dụ 4 — cận một phía.</strong> Pin laptop có thời lượng (giờ) σ = 2.4, n = 16, x̄ = 48.2. Tìm cận dưới tin cậy 95% cho thời lượng trung bình. Cho z<sub>0.05</sub> = 1.645.</p>
<p><em>Nhận diện:</em> "lower confidence bound" ⇒ một phía, dùng z<sub>α</sub> = z<sub>0.05</sub> = 1.645 chứ không phải 1.96.</p>
<p>Bước 1: SE = 2.4/√16 = 2.4/4 = 0.6<br>
Bước 2: z·SE = 1.645 × 0.6 = 0.987<br>
Bước 3: l = 48.2 − 0.987 = 47.213<br>
Kết quả: <strong>μ ≥ 47.213 giờ</strong>.</p>
<p>Kết luận: ta tin cậy 95% rằng thời lượng trung bình thật ít nhất 47.213 giờ. Cận trên tương ứng là 49.187; khoảng hai phía 95% là (47.024, 49.376). Để ý cận dưới một phía (47.213) CAO hơn đầu dưới hai phía (47.024): phát biểu một hướng sắc hơn.</p>
<pre><code class="language-python">from math import sqrt

n = 16
xbar = 48.2
sigma = 2.4
se = sigma / sqrt(n)
z1 = 1.645
z2 = 1.96
print("SE =", round(se, 4))
print("can duoi 95% = xbar - z_0.05*SE =", round(xbar - z1 * se, 4))
print("can tren 95% = xbar + z_0.05*SE =", round(xbar + z1 * se, 4))
print("hai phia 95%: (", round(xbar - z2 * se, 4), ",", round(xbar + z2 * se, 4), ")")</code></pre>
<div class="out">SE = 0.6
can duoi 95% = xbar - z_0.05*SE = 47.213
can tren 95% = xbar + z_0.05*SE = 49.187
hai phia 95%: ( 47.024 , 49.376 )</div>

<p><strong>Ví dụ 5 — tổng hợp, mức đề FE.</strong> Thời gian tải trang (giây) có σ = 0.6 s đã biết từ lịch sử. Đo 9 lần: 2.1, 2.6, 2.3, 3.0, 2.4, 2.8, 2.2, 2.5, 2.7. (a) Tìm khoảng tin cậy hai phía 95%. (b) Muốn khoảng 99% có độ dài toàn phần không quá 0.4 s thì cần bao nhiêu lần đo? (c) Với khoảng ở (a), giá trị 2.0 có còn hợp lý cho μ không? Cho z<sub>0.025</sub> = 1.96, z<sub>0.005</sub> = 2.576.</p>
<p><em>Nhận diện:</em> (a) tính x̄ trước rồi dựng khoảng; (b) "độ dài toàn phần ≤ 0.4" là LENGTH nên E = 0.4/2 = 0.2; (c) kiểm một giá trị có nằm trong khoảng.</p>
<p>(a) x̄ = (2.1 + 2.6 + 2.3 + 3.0 + 2.4 + 2.8 + 2.2 + 2.5 + 2.7) / 9 = 22.6 / 9 = 2.5111<br>
SE = 0.6/√9 = 0.6/3 = 0.2; E = 1.96 × 0.2 = 0.392<br>
Khoảng: 2.5111 − 0.392 = 2.1191 và 2.5111 + 0.392 = 2.9031: <strong>(2.1191, 2.9031)</strong>.</p>
<p>(b) E = 0.4/2 = 0.2; z·σ/E = 2.576 × 0.6 / 0.2 = 1.5456 / 0.2 = 7.728; n = 7.728² = 59.722 ⇒ <strong>n = 60</strong>.</p>
<p>(c) 2.0 &lt; 2.1191 nên 2.0 nằm ngoài khoảng: dữ liệu không ủng hộ μ = 2.0 ở mức tin cậy 95%. (Còn 2.9 nằm trong ⇒ vẫn hợp lý; 3.0 nằm ngoài.)</p>
<pre><code class="language-python">from math import sqrt, ceil
from statistics import mean

data = [2.1, 2.6, 2.3, 3.0, 2.4, 2.8, 2.2, 2.5, 2.7]
sigma = 0.6
n = len(data)
xbar = mean(data)
se = sigma / sqrt(n)
print("n =", n, " xbar =", round(xbar, 4), " SE =", round(se, 4))

z = 1.96
E = z * se
lo, hi = xbar - E, xbar + E
print("a) CI 95% = (", round(lo, 4), ",", round(hi, 4), ")")

z99 = 2.576
E_new = 0.4 / 2
n_new = (z99 * sigma / E_new) ** 2
print("b) n tho =", round(n_new, 4), " n =", ceil(n_new))

for mu0 in (2.0, 2.9, 3.0):
    print("c) mu0 =", mu0, "nam trong CI?", lo &lt;= mu0 &lt;= hi)</code></pre>
<div class="out">n = 9  xbar = 2.5111  SE = 0.2
a) CI 95% = ( 2.1191 , 2.9031 )
b) n tho = 59.722  n = 60
c) mu0 = 2.0 nam trong CI? False
c) mu0 = 2.9 nam trong CI? True
c) mu0 = 3.0 nam trong CI? False</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Mọi chương trình ở trên lưu thành tệp <code>.py</code> rồi chạy <code>python3 ten.py</code> (Mac) hoặc <code>py ten.py</code> (Windows). Mô phỏng 07 và 08 đã cho thấy ý nghĩa "95%". Chương trình sau trả lời câu hỏi "nếu điều kiện đổi thì sao?": (1) tổng thể lệch phải thì sao, (2) nếu dùng σ sai thì sao. Tôi dùng tổng thể mũ (rất lệch) và lognormal, mỗi cỡ n chạy 20000 lần với σ thật.</p>
<pre><code class="language-python">import random
from math import sqrt, exp
from statistics import NormalDist

random.seed(5)
Z = NormalDist()
lan = 20000

def thu(ten, n, mu, sigma, gen):
    E = 1.96 * sigma / sqrt(n)
    thap = cao = 0
    for _ in range(lan):
        xbar = sum(gen() for _ in range(n)) / n
        if xbar + E &lt; mu:
            thap += 1
        elif xbar - E &gt; mu:
            cao += 1
    print(f"{ten} n = {n:3d}: chua mu = {1 - (thap + cao) / lan:.4f}  truot-do-khoang-qua-thap = {thap / lan:.4f}  truot-do-khoang-qua-cao = {cao / lan:.4f}")

print("Tong the mu (mu = sigma = 1), do tin cay 95%")
for n in (3, 10, 30, 100):
    thu("exp    ", n, 1.0, 1.0, lambda: random.expovariate(1.0))

mu_ln = exp(0.5)
sd_ln = sqrt((exp(1.0) - 1) * exp(1.0))
print("Tong the lognormal rat lech")
for n in (10, 30, 100):
    thu("lognorm", n, mu_ln, sd_ln, lambda: random.lognormvariate(0.0, 1.0))

print("Dung sigma nho hon that 20% (dung 0.8*sigma):")
print("ti le chua mu ly thuyet =", round(2 * Z.cdf(1.96 * 0.8) - 1, 4))</code></pre>
<div class="out">Tong the mu (mu = sigma = 1), do tin cay 95%
exp     n =   3: chua mu = 0.9517  truot-do-khoang-qua-thap = 0.0000  truot-do-khoang-qua-cao = 0.0483
exp     n =  10: chua mu = 0.9555  truot-do-khoang-qua-thap = 0.0057  truot-do-khoang-qua-cao = 0.0389
exp     n =  30: chua mu = 0.9514  truot-do-khoang-qua-thap = 0.0137  truot-do-khoang-qua-cao = 0.0349
exp     n = 100: chua mu = 0.9536  truot-do-khoang-qua-thap = 0.0177  truot-do-khoang-qua-cao = 0.0288
Tong the lognormal rat lech
lognorm n =  10: chua mu = 0.9556  truot-do-khoang-qua-thap = 0.0000  truot-do-khoang-qua-cao = 0.0445
lognorm n =  30: chua mu = 0.9561  truot-do-khoang-qua-thap = 0.0026  truot-do-khoang-qua-cao = 0.0413
lognorm n = 100: chua mu = 0.9504  truot-do-khoang-qua-thap = 0.0109  truot-do-khoang-qua-cao = 0.0388
Dung sigma nho hon that 20% (dung 0.8*sigma):
ti le chua mu ly thuyet = 0.8831</div>
<ul>
<li><strong>Tổng tỉ lệ chứa μ vẫn quanh 0.95</strong> (từ 0.9504 đến 0.9561) cả khi n chỉ 3, vì σ đã biết đúng; nhưng với tổng thể lệch phải, <strong>các lần trượt không cân hai bên</strong>: khoảng gần như chỉ trượt vì nằm quá cao (một mẫu có vài giá trị cực lớn kéo x̄ lên), và hầu như không bao giờ quá thấp. Ở n = 3, tất cả 0.0483 lần trượt đều là khoảng quá cao, còn trượt vì quá thấp là 0.0000; ở n = 100 thì cân hơn (0.0177 quá thấp, 0.0288 quá cao). Hệ quả thực tế: tổng 95% vẫn đúng, nhưng nếu n bé và dữ liệu lệch thì hai đầu khoảng không còn "công bằng" như nhau; đây là lý do quy ước n ≥ 30 và lý do nên nhìn dữ liệu bằng histogram trước.</li>
<li><strong>Nếu dùng σ nhỏ hơn thật 20%</strong> (đưa 0.8σ vào công thức) thì tỉ lệ chứa μ rơi xuống 0.8831: bạn tưởng 95% nhưng thực chỉ còn khoảng 88%. Vì thế đề thi nói rõ "σ đã biết": nó là điều kiện, không phải chi tiết.</li>
</ul>

<h3>🎯 Đề thi hay hỏi</h3>
<p><strong>Các dạng câu của phần này (PT và FE):</strong></p>
<ul>
<li>Cho n, x̄, σ và các giá trị z; yêu cầu khoảng tin cậy hai phía (95% hoặc 99%); đáp án là cặp hai số, nhiễu là dùng σ thay σ/√n, dùng z sai, hoặc tra α thay α/2.</li>
<li>Cho nửa độ dài hoặc biên sai số, hỏi cỡ mẫu "how large must the sample size be": đáp án là số nguyên làm tròn lên; nhiễu là quên bình phương, làm tròn xuống, nhầm length với half-length.</li>
<li>Cho khoảng (a, b) rồi hỏi tổng thể có bằng một giá trị nào đó không, hoặc "có thể kết luận trung bình lớn hơn c không": kiểm c có nằm trong khoảng; đáp án đúng thường là "chưa kết luận được" khi c nằm trong.</li>
<li>Câu chọn đúng giá trị tới hạn: "percentage point" có σ biết hay chưa (z hay t), một phía hay hai phía.</li>
<li>Diễn giải độ tin cậy: câu đúng nói về lặp lại nhiều lần hoặc "confident", câu sai nói xác suất 95% của μ.</li>
</ul>
<p><strong>Sáu câu luyện (số khác đề thật; đáp án kiểm bằng chương trình 11):</strong></p>
<p><strong>Câu 1.</strong> Độ bền một loại sợi có σ = 4, mẫu n = 10 cho x̄ = 52.3. Khoảng tin cậy hai phía 95% cho μ (cho z<sub>0.025</sub> = 1.96) là:<br>
A. (44.46, 60.14) &nbsp; B. (49.82, 54.78) &nbsp; C. (50.22, 54.38) &nbsp; D. (51.52, 53.08)</p>
<p>Đáp án <strong>B</strong>. SE = 4/√10 = 1.2649; E = 1.96 × 1.2649 = 2.4792; 52.3 ± 2.4792. A dùng σ thay SE (±7.84), C dùng z = 1.645 (tra α), D dùng σ/n thay σ/√n. Cả ba hấp dẫn vì phép tính trông "hợp lý".</p>
<p><strong>Câu 2.</strong> σ = 8, muốn sai số tối đa E = 1.5, tin cậy 99% (z<sub>0.005</sub> = 2.576). Cỡ mẫu tối thiểu là:<br>
A. 14 &nbsp; B. 110 &nbsp; C. 188 &nbsp; D. 189</p>
<p>Đáp án <strong>D</strong>. 2.576 × 8 / 1.5 = 13.7387; bình phương: 188.751; làm tròn lên 189. A quên bình phương (13.74 ≈ 14), B dùng z = 1.96 (109.27 ⇒ 110), C cắt bỏ phần thập phân (làm tròn xuống): với n = 188 thì E = 1.503, vượt yêu cầu 1.5.</p>
<p><strong>Câu 3.</strong> Pin có σ = 2.4, n = 16, x̄ = 48.2. Cận dưới tin cậy 95% cho μ (z<sub>0.05</sub> = 1.645, z<sub>0.025</sub> = 1.96) là:<br>
A. 47.213 &nbsp; B. 47.024 &nbsp; C. 49.187 &nbsp; D. 44.252</p>
<p>Đáp án <strong>A</strong>. Một phía dùng z<sub>0.05</sub> = 1.645: 48.2 − 1.645 × 0.6 = 47.213. B dùng 1.96 (đầu dưới của khoảng hai phía), C là cận trên, D quên chia √n (48.2 − 1.645 × 2.4).</p>
<p><strong>Câu 4.</strong> Khoảng tin cậy 95% cho μ là (12.4, 15.8). Phát biểu nào đúng?<br>
A. Xác suất để μ nằm trong (12.4, 15.8) là 95%.<br>
B. 95% các giá trị dữ liệu nằm trong (12.4, 15.8).<br>
C. Nếu lặp lại việc lấy mẫu và dựng khoảng nhiều lần theo cùng cách, khoảng 95% các khoảng chứa μ.<br>
D. Trung bình của mẫu tiếp theo rơi vào (12.4, 15.8) với xác suất 95%.</p>
<p>Đáp án <strong>C</strong>. A sai vì μ cố định (xác suất 0 hoặc 1). B sai: khoảng nói về μ, trong mô phỏng chỉ khoảng 0.30 dữ liệu đơn lẻ nằm trong khoảng. D sai: xác suất đúng là 0.8342, không phải 0.95. (Tâm x̄ = 14.1, E = 1.7.)</p>
<p><strong>Câu 5.</strong> Với σ = 10, n = 25, khoảng 95% có độ dài toàn phần 7.84. Nếu tăng n lên 100 (σ và độ tin cậy không đổi), độ dài mới là:<br>
A. 1.96 &nbsp; B. 3.92 &nbsp; C. 5.88 &nbsp; D. 7.84</p>
<p>Đáp án <strong>B</strong>. n gấp 4 ⇒ √n gấp 2 ⇒ độ dài giảm một nửa: 7.84 / 2 = 3.92 (tính trực tiếp: 2 × 1.96 × 10/√100 = 3.92). A coi như chia 4, C lấy 3/4 do nghĩ "tuyến tính", D coi như n không ảnh hưởng.</p>
<p><strong>Câu 6.</strong> Khoảng 95% hai phía cho μ là (38.04, 41.96), biết σ = 4. Cỡ mẫu đã dùng là:<br>
A. 4 &nbsp; B. 5 &nbsp; C. 16 &nbsp; D. 64</p>
<p>Đáp án <strong>C</strong>. x̄ = 40, E = (41.96 − 38.04)/2 = 1.96; n = (1.96 × 4 / 1.96)² = 16. A dùng độ dài 3.92 làm E (n = 4), B quên z ((4/1.96)² = 4.16 ⇒ 5), D lấy E bằng một nửa (0.98) nên n = 64.</p>
<pre><code class="language-python">from math import sqrt, ceil

print("Cau 1")
n, xbar, sigma = 10, 52.3, 4.0
se = sigma / sqrt(n)
print("dap an:", round(xbar - 1.96 * se, 2), round(xbar + 1.96 * se, 2))
print("nhieu sigma thay SE:", round(xbar - 1.96 * sigma, 2), round(xbar + 1.96 * sigma, 2))
print("nhieu z=1.645:", round(xbar - 1.645 * se, 2), round(xbar + 1.645 * se, 2))
print("nhieu sigma/n:", round(xbar - 1.96 * sigma / n, 2), round(xbar + 1.96 * sigma / n, 2))

print("Cau 2")
sigma, E = 8.0, 1.5
n_tho = (2.576 * sigma / E) ** 2
print("dap an:", round(n_tho, 4), ceil(n_tho))
print("E khi n = 188:", round(2.576 * sigma / sqrt(188), 4))
print("nhieu quen binh phuong:", round(2.576 * sigma / E, 4))
print("nhieu z=1.96:", round((1.96 * sigma / E) ** 2, 4), ceil((1.96 * sigma / E) ** 2))

print("Cau 3")
n, xbar, sigma = 16, 48.2, 2.4
se = sigma / sqrt(n)
print("dap an can duoi:", round(xbar - 1.645 * se, 3))
print("nhieu z=1.96:", round(xbar - 1.96 * se, 3))
print("nhieu can tren:", round(xbar + 1.645 * se, 3))
print("nhieu quen chia sqrt(n):", round(xbar - 1.645 * sigma, 3))

print("Cau 4")
print("xbar =", round((12.4 + 15.8) / 2, 2), " E =", round((15.8 - 12.4) / 2, 2))

print("Cau 5")
print("n = 25:", round(2 * 1.96 * 10 / sqrt(25), 2))
print("n = 100:", round(2 * 1.96 * 10 / sqrt(100), 2))
print("nhieu chia 4:", round(2 * 1.96 * 10 / sqrt(25) / 4, 2))
print("nhieu 3/4:", round(2 * 1.96 * 10 / sqrt(25) * 0.75, 2))

print("Cau 6")
lo, hi, sigma = 38.04, 41.96, 4.0
E = (hi - lo) / 2
print("xbar =", round((lo + hi) / 2, 2), " E =", round(E, 2))
print("dap an n =", round((1.96 * sigma / E) ** 2, 4))
print("nhieu dung do rong lam E:", round((1.96 * sigma / (hi - lo)) ** 2, 4))
print("nhieu quen z:", ceil((sigma / E) ** 2))
print("nhieu E = nua nua:", round((1.96 * sigma / (E / 2)) ** 2, 4))</code></pre>
<div class="out">Cau 1
dap an: 49.82 54.78
nhieu sigma thay SE: 44.46 60.14
nhieu z=1.645: 50.22 54.38
nhieu sigma/n: 51.52 53.08
Cau 2
dap an: 188.751 189
E khi n = 188: 1.503
nhieu quen binh phuong: 13.7387
nhieu z=1.96: 109.2722 110
Cau 3
dap an can duoi: 47.213
nhieu z=1.96: 47.024
nhieu can tren: 49.187
nhieu quen chia sqrt(n): 44.252
Cau 4
xbar = 14.1  E = 1.7
Cau 5
n = 25: 7.84
n = 100: 3.92
nhieu chia 4: 1.96
nhieu 3/4: 5.88
Cau 6
xbar = 40.0  E = 1.96
dap an n = 16.0
nhieu dung do rong lam E: 4.0
nhieu quen z: 5
nhieu E = nua nua: 64.0</div>
<p><strong>Mẹo làm nhanh và tự kiểm:</strong></p>
<ul>
<li>Tâm khoảng là trung điểm hai đầu: x̄ = (a + b)/2; biên E = (b − a)/2. Cho khoảng thì tìm x̄, E ngược lại rất nhanh.</li>
<li>Ước lượng độ lớn: với 95%, E ≈ 2 × SE. Nếu SE = 4 mà bạn ra E = 20 hoặc E = 0.4, đã nhầm.</li>
<li>Kiểm hợp lý: khoảng phải chứa x̄ ở chính giữa; cận một phía dưới x̄, cận trên trên x̄. Cỡ mẫu phải nguyên và làm tròn lên.</li>
<li>Câu có chữ "σ" cho sẵn thì dùng z; "s" hoặc "sample standard deviation" thì sang bài 7.4. Nếu đề kèm cả z lẫn t, chọn theo σ có biết hay không.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — E và độ dài.</strong> "Half-length of the confidence interval is 50" nghĩa là E = 50; "the length/width is 50" nghĩa là E = 25. Nhầm hai điều này làm n lệch gấp 4 lần.</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Ví dụ (số giả định): đội backend của cuongthai.com muốn báo cáo thời gian phản hồi trung bình của endpoint tải danh sách khoá học. Từ nhiều tuần giám sát, σ = 40 ms (số giả định, coi là biết). Lấy 64 request: x̄ = 182 ms.</p>
<pre><code class="language-python">from math import sqrt, ceil

sigma = 40.0
n = 64
xbar = 182.0
z = 1.96
E = z * sigma / sqrt(n)
print("SE =", sigma / sqrt(n))
print("CI 95% thoi gian phan hoi (ms) = (", round(xbar - E, 1), ",", round(xbar + E, 1), ")")

for muc in (10.0, 5.0, 3.0):
    n_can = (z * sigma / muc) ** 2
    print(f"muon sai so +-{muc} ms: n = {ceil(n_can)}")</code></pre>
<div class="out">SE = 5.0
CI 95% thoi gian phan hoi (ms) = ( 172.2 , 191.8 )
muon sai so +-10.0 ms: n = 62
muon sai so +-5.0 ms: n = 246
muon sai so +-3.0 ms: n = 683</div>
<p>Báo cáo ghi "182 ms, khoảng tin cậy 95% là (172.2, 191.8) ms" chứ không chỉ "182 ms". Muốn khoảng chặt hơn (sai số ± 3 ms) thì cần 683 request. Công cụ thật: Excel có hàm <code>CONFIDENCE.NORM(alpha, sigma, n)</code> trả về E; SQL lấy <code>AVG</code> và <code>COUNT</code> rồi tính tay; Python dùng <code>statistics.NormalDist().inv_cdf(0.975)</code>. Lưu ý: trong thực tế σ ít khi biết chính xác, nên người ta thường dùng s và phân phối t (bài 7.4); σ "biết" thường đến từ quy trình đã ổn định lâu năm hoặc thiết bị đo có độ chính xác đã công bố.</p>
<div class="callout warn"><strong>Góc kẻ xấu (cách báo cáo gây hiểu lầm).</strong> Người muốn khoe "độ chính xác cao" có thể (1) chọn độ tin cậy thấp (90% thay 95%) để khoảng trông hẹp hơn mà không nói rõ; (2) chỉ công bố x̄ mà giấu n và σ; (3) dựng nhiều khoảng rồi chỉ khoe khoảng có kết quả đẹp. Phản xạ tự vệ: luôn hỏi "tin cậy bao nhiêu phần trăm, n bằng bao nhiêu, σ lấy ở đâu?". Khoảng không ghi mức tin cậy là con số chưa đầy đủ.</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Khoảng tin cậy 95% nghĩa là gì?"</strong> Trả lời: nếu lặp lại việc lấy mẫu và dựng khoảng theo cùng cách, khoảng 95% các khoảng chứa tham số thật; không phải "xác suất 95% tham số nằm trong khoảng này".</li>
<li><strong>"Muốn khoảng hẹp đi một nửa thì làm gì?"</strong> Tăng n lên 4 lần (vì độ rộng tỉ lệ 1/√n), hoặc giảm σ, hoặc chịu tin cậy thấp hơn.</li>
<li><strong>"Cỡ mẫu tính ra 138.3 thì chọn bao nhiêu?"</strong> 139: làm tròn lên để sai số không vượt yêu cầu.</li>
</ul>

<h3>★ Nâng cao / ngoài giáo trình (không thi)</h3>
<p><strong>Khoảng tin cậy và kiểm định là hai mặt của một đồng xu.</strong> Với khoảng hai phía 95%, các giá trị μ<sub>0</sub> nằm trong khoảng chính là các giá trị mà kiểm định z hai phía mức α = 0.05 sẽ KHÔNG bác bỏ. Chương trình dưới kiểm với x̄ = 120, σ = 10, n = 25: khoảng là (116.08, 123.92), và đúng ở hai mép: μ<sub>0</sub> = 116.1 (P = 0.0512) không bị bác bỏ, còn μ<sub>0</sub> = 116.0 (P = 0.0455) bị bác bỏ. Bài <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-3-kiem-dinh-z">8.3</a> sẽ dạy chi tiết P-value.</p>
<pre><code class="language-python">from math import sqrt
from statistics import NormalDist

n, xbar, sigma = 25, 120.0, 10.0
se = sigma / sqrt(n)
Z = NormalDist()
print("CI 95% = (", round(xbar - 1.96 * se, 2), ",", round(xbar + 1.96 * se, 2), ")")
print("mu0   z0      P-value   bac bo H0 (alpha = 0.05)?   mu0 trong CI?")
for mu0 in (115.0, 116.0, 116.1, 120.0, 123.9, 124.0, 125.0):
    z0 = (xbar - mu0) / se
    p = 2 * (1 - Z.cdf(abs(z0)))
    bac_bo = p &lt; 0.05
    trong = abs(xbar - mu0) &lt;= 1.96 * se
    print(f"{mu0:5.1f} {z0:6.2f}  {p:8.4f}  {str(bac_bo):6s}                    {trong}")</code></pre>
<div class="out">CI 95% = ( 116.08 , 123.92 )
mu0   z0      P-value   bac bo H0 (alpha = 0.05)?   mu0 trong CI?
115.0   2.50    0.0124  True                      False
116.0   2.00    0.0455  True                      False
116.1   1.95    0.0512  False                     True
120.0   0.00    1.0000  False                     True
123.9  -1.95    0.0512  False                     True
124.0  -2.00    0.0455  True                      False
125.0  -2.50    0.0124  True                      False</div>
<p>Muốn học sâu hơn về ý nghĩa của "95%" và cách dựng khoảng không cần công thức (bootstrap): khoá /courses Statistics &amp; Data Science, <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-4-khoang-tin-cay">bài 4.4 — Khoảng tin cậy: "95%" thật ra nghĩa là gì</a> và <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-3-bootstrap">bài 4.3 — Bootstrap</a>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tính tay trên giấy: n = 25, x̄ = 80, σ = 10. Lập khoảng tin cậy 95% (z<sub>0.025</sub> = 1.96). Viết ra SE, E và hai đầu.</li>
<li>Tính tay: cỡ mẫu cần để E = 2 ở cùng σ = 10, 95%. Nhớ làm tròn lên.</li>
<li>Dự đoán: nếu n tăng lên 100 thì E bằng bao nhiêu? (Đoán trước khi chạy.)</li>
<li>Chạy chương trình dưới và đối chiếu.</li>
</ol><p><strong>Đạt khi:</strong> Python in E = 3.9200, khoảng (76.08, 83.92), n tính ra 96.04 ⇒ 97, và E khi n = 100 là 1.9600; phần tính tay của bạn khớp cả bốn số.</p></div>
<pre><code class="language-python">from math import sqrt, ceil

n, xbar, sigma, z = 25, 80.0, 10.0, 1.96
E = z * sigma / sqrt(n)
print("E =", round(E, 4))
print("CI 95% = (", round(xbar - E, 2), ",", round(xbar + E, 2), ")")
n_moi = (z * sigma / 2) ** 2
print("n de E = 2:", round(n_moi, 4), "-&gt;", ceil(n_moi))
print("E khi n = 100:", round(z * sigma / sqrt(100), 4))</code></pre>
<div class="out">E = 3.92
CI 95% = ( 76.08 , 83.92 )
n de E = 2: 96.04 -&gt; 97
E khi n = 100: 1.96</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">confidence interval (khoảng tin cậy)</span><span class="v">khoảng dựng từ mẫu, dùng để ước lượng tham số kèm mức tin cậy.</span></div>
<div class="kv"><span class="k">confidence level (độ tin cậy)</span><span class="v">1 − α, tỉ lệ thành công của cách làm khi lặp lại nhiều lần.</span></div>
<div class="kv"><span class="k">margin of error / half-length (biên sai số / nửa độ dài)</span><span class="v">E = z<sub>α/2</sub>·σ/√n; độ dài toàn phần là 2E.</span></div>
<div class="kv"><span class="k">critical value (giá trị tới hạn)</span><span class="v">z<sub>α/2</sub> (hai phía) hoặc z<sub>α</sub> (một phía).</span></div>
<div class="kv"><span class="k">standard error (sai số chuẩn)</span><span class="v">σ/√n, độ dao động của x̄.</span></div>
<div class="kv"><span class="k">lower / upper confidence bound (cận dưới / cận trên tin cậy)</span><span class="v">khoảng một phía: x̄ − z<sub>α</sub>σ/√n hoặc x̄ + z<sub>α</sub>σ/√n.</span></div>
<div class="kv"><span class="k">sample size (cỡ mẫu)</span><span class="v">n = (z<sub>α/2</sub>σ/E)², làm tròn lên.</span></div>
<div class="kv"><span class="k">plausible value (giá trị hợp lý)</span><span class="v">giá trị nằm trong khoảng: chưa bị dữ liệu bác bỏ, nhưng chưa chắc là đúng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Khi σ biết: x̄ ± z<sub>α/2</sub>·σ/√n, dựng từ CLT: |X̄ − μ| ≤ E với xác suất 1 − α, đảo vai thành μ nằm trong (x̄ − E, x̄ + E).</li>
<li>"95%" là tỉ lệ thành công của cách làm khi lặp lại (mô phỏng: 94 trên 100, 0.9505 trên 20000), không phải xác suất của μ trong một khoảng đã tính.</li>
<li>Độ rộng 2z<sub>α/2</sub>σ/√n: tăng khi tin cậy tăng và σ tăng, giảm theo √n (n gấp 4 thì rộng giảm nửa).</li>
<li>Cỡ mẫu n = (z<sub>α/2</sub>σ/E)², luôn làm tròn LÊN; cẩn thận E là nửa độ dài.</li>
<li>Một phía dùng z<sub>α</sub>: l = x̄ − z<sub>α</sub>σ/√n hoặc u = x̄ + z<sub>α</sub>σ/√n, chỉ MỘT số.</li>
<li>Giá trị nằm trong khoảng là hợp lý, không phải được chứng minh; tra α/2 cho hai phía, tra α cho một phía.</li>
</ul>
<p>Tiếp theo: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-4-ci-t">7.4 — khoảng tin cậy khi chưa biết σ</a>, <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-5-ci-ty-le">7.5 — tỉ lệ</a> và <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-6-lab">7.6 — bài tập chương 7</a>. Luyện đề tại <a href="/exam?course=MAS291">Phòng thi MAS291</a>.</p>
<a class="link-card" href="https://en.wikipedia.org/wiki/Confidence_interval" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Confidence interval (Wikipedia)</span><span class="lc-sub">Định nghĩa, cách diễn giải đúng và các hiểu lầm thường gặp về khoảng tin cậy.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Margin_of_error" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Margin of error (Wikipedia)</span><span class="lc-sub">Biên sai số trong khảo sát và cách nó phụ thuộc vào cỡ mẫu.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Python — statistics module</span><span class="lc-sub">NormalDist (cdf, inv_cdf) và mean: công cụ đứng sau mọi chương trình trong bài.</span></span>
</a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-4-khoang-tin-cay">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Statistics &amp; Data Science — bài 4.4</span><span class="lc-sub">Khoảng tin cậy: "95%" thật ra nghĩa là gì, đi sâu hơn bằng mô phỏng.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.4 — Confidence interval for a mean with σ unknown: the t distribution|||7.4 — Khoảng tin cậy cho trung bình khi chưa biết σ: phân phối t",
      slug: "mas291-d7-4-ci-t",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Vì sao thay σ bằng s thì dùng phân phối t với n − 1 bậc tự do, cách tra bảng t, công thức x̄ ± t·s/√n, và cây quyết định z hay t.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 7 · Lesson 7.4 · Montgomery section 8.2 — Confidence Interval on the Mean of a Normal Distribution, Variance Unknown</span>
<h2>When σ is unknown we use s, and we pay for it with the t distribution and n − 1 degrees of freedom</h2>
<p class="lead">In lesson 7.3 the exam handed you σ. In real work (and in many exam questions) you only have the sample, so you must put the sample's s in place of σ. That swap sounds harmless but it makes the confidence interval "leakier". This lesson shows why, teaches the t distribution (Student's t), how to read a t table (column α, row ν), the formula x̄ ± t<sub>α/2,n−1</sub>·s/√n, a decision tree for choosing z or t, and the classic trap of looking up n instead of n − 1 degrees of freedom.</p>
<div class="callout ok"><strong>This lesson covers:</strong> Montgomery &amp; Runger section <strong>8.2 Confidence Interval on the Mean of a Normal Distribution, Variance Unknown</strong> (the t distribution and the t confidence interval; sub-section numbers differ slightly between editions). FLM <strong>sessions 35–40</strong> (Montgomery Ch. 8), CLO7; on this site the chapter is numbered Chapter 7. What you need first: the interval for σ known in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-3-ci-biet-sigma">lesson 7.3</a>; the sample standard deviation s (divide by n − 1) in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-3-tom-tat-so">lesson 5.3</a>; standard error and the CLT in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-4-clt-di-sau">lesson 6.4</a>; z/t tables in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-bieu-do-bang-tra">lesson 5.2 (older version)</a>. Older summary: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-khoang-tin-cay">lesson 7.1</a>. Next lesson: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-5-ci-ty-le">7.5 — confidence interval for a proportion</a>.</div>

<h3>0. Read the symbols and keywords before the lesson</h3>
<p>Every symbol is just a sentence. Read each line aloud once.</p>
<div class="kv-grid">
<div class="kv"><span class="k">s (read "es", lowercase)</span><span class="v">the SAMPLE standard deviation, computed from the data you measured, dividing by n − 1. A concrete number, unlike the unknown population σ.</span></div>
<div class="kv"><span class="k">s/√n (read "s over root n")</span><span class="v">the estimated standard error: like σ/√n but using s, because σ is not available.</span></div>
<div class="kv"><span class="k">t (read "tee")</span><span class="v">the name of a bell-shaped distribution like the normal but "flatter". Also the name of the number you look up in the table.</span></div>
<div class="kv"><span class="k">ν (Greek letter "nu", read "new")</span><span class="v">the number of degrees of freedom. In this lesson ν = n − 1.</span></div>
<div class="kv"><span class="k">t<sub>α/2,ν</sub> (read "t alpha over two, nu")</span><span class="v">the point on the t axis with area α/2 in the RIGHT tail of the t distribution with ν degrees of freedom. For example t<sub>0.025,9</sub> = 2.262.</span></div>
<div class="kv"><span class="k">∞ (read "infinity"), → (read "tends to")</span><span class="v">"ν → ∞" means ν grows larger and larger without limit.</span></div>
<div class="kv"><span class="k">≈ (read "approximately")</span><span class="v">close to, not necessarily equal digit for digit.</span></div>
</div>
<p><strong>English keywords in a question that signal the type:</strong> "<em>σ is unknown</em>", "<em>sample standard deviation s</em>", "<em>sample variance s² = …</em>" (take the square root to get s) ⇒ use t · "<em>σ is known</em>", "<em>population standard deviation</em>", "<em>from previous experience σ = …</em>" ⇒ use z (lesson 7.3) · "<em>assume the data are normally distributed</em>" ⇒ the promise that lets you use t for a small sample · "<em>percentage point</em>" or "<em>critical value</em>" ⇒ the question asks for the z or t number you must look up · "<em>two-sided</em>" ⇒ t<sub>α/2,ν</sub>; "<em>lower / upper confidence bound</em>" or "<em>at least / at most</em>" ⇒ one-sided, t<sub>α,ν</sub> · "<em>width</em>" or "<em>length</em>" (whole length = 2E) is different from "<em>half-length</em>" or "<em>margin of error</em>" (E).</p>

<h3>1. The problem: without σ we use s, and s wobbles too</h3>
<p>Lesson 7.3 built the interval from Z = (X̄ − μ)/(σ/√n). The denominator σ/√n is a known constant, so all the randomness of Z comes from X̄. But if the question gives only s we must write (x̄ − μ)/(s/√n). Now TWO things are random: the numerator X̄ varies from sample to sample, and so does the denominator S. Every new sample gives a different s.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">When σ is known (lesson 7.3)</span><span class="lz-v">One source of uncertainty: x̄ misses μ. The yardstick σ/√n is fixed and trustworthy.</span></div>
<div class="lz-layer"><span class="lz-k">When we only have s (this lesson)</span><span class="lz-v">Two sources of uncertainty: x̄ misses μ, AND s misses σ. The yardstick itself is shaking.</span></div>
<div class="lz-layer"><span class="lz-k">Consequence</span><span class="lz-v">If we pretend s is σ and use z, the interval is too narrow: "nominally" 95% but really lower. We must widen it: use t.</span></div>
</div>
<p><strong>Everyday picture:</strong> you measure your dorm room with a tape you just borrowed and never calibrated. If you know the tape is accurate, you trust the reading ± a small error. If the tape itself might be off, you say "about this, but allow a bit more room". The t distribution is exactly that "extra room", computed precisely.</p>
<p>To SEE how s wobbles, the program below draws samples from a normal population whose true σ is 1, computes s, and repeats 20000 times for each sample size n.</p>
<pre><code class="language-python">import random
from statistics import stdev

random.seed(291)
lan = 20000
print("Tong the N(0, 1), sigma that = 1. Lay mau n, tinh s, lap 20000 lan")
for n in (3, 5, 10, 30, 100):
    ss = sorted(stdev([random.gauss(0, 1) for _ in range(n)]) for _ in range(lan))
    thap = sum(1 for s in ss if s &lt; 0.7) / lan
    cao = sum(1 for s in ss if s &gt; 1.3) / lan
    print(f"n = {n:3d}: s nho nhat = {ss[0]:.3f}, s lon nhat = {ss[-1]:.3f}, P(s &lt; 0.7) = {thap:.4f}, P(s &gt; 1.3) = {cao:.4f}")</code></pre>
<div class="out">Tong the N(0, 1), sigma that = 1. Lay mau n, tinh s, lap 20000 lan
n =   3: s nho nhat = 0.010, s lon nhat = 3.065, P(s &lt; 0.7) = 0.3841, P(s &gt; 1.3) = 0.1875
n =   5: s nho nhat = 0.087, s lon nhat = 2.417, P(s &lt; 0.7) = 0.2572, P(s &gt; 1.3) = 0.1532
n =  10: s nho nhat = 0.303, s lon nhat = 2.005, P(s &lt; 0.7) = 0.1132, P(s &gt; 1.3) = 0.0906
n =  30: s nho nhat = 0.501, s lon nhat = 1.571, P(s &lt; 0.7) = 0.0101, P(s &gt; 1.3) = 0.0119
n = 100: s nho nhat = 0.751, s lon nhat = 1.282, P(s &lt; 0.7) = 0.0000, P(s &gt; 1.3) = 0.0000</div>
<p>With n = 5, about a quarter of the samples give s &lt; 0.7 (underestimating σ by more than 30%) and about 15% give s &gt; 1.3. With n = 100, s always stays between 0.75 and 1.28. Conclusion: <strong>the smaller n is, the more s wobbles</strong>, so the more "extra room" is needed. When n is large, s is almost exactly σ and the extra room vanishes (this is why t approaches z for large ν).</p>
<div class="callout ok"><strong>A little history.</strong> The person who posed this problem was William Sealy Gosset, who worked at the Guinness brewery. He published the t distribution in 1908 under the pen name "Student", which is why it is also called "Student's t". He needed to draw conclusions from very small samples, exactly where z does not work. (Source: Gosset's biography, see the Wikipedia card at the end.)</div>

<h3>2. The t distribution: z divided by an extra "wobbling" factor</h3>
<p>Suppose X<sub>1</sub>, …, X<sub>n</sub> is a random sample from a normal population with mean μ (σ unknown). Montgomery shows that the following quantity has a t distribution with n − 1 degrees of freedom:</p>
<div class="formula"><span class="lbl">The t statistic (normal population)</span>T = (X̄ − μ) / (S/√n) &nbsp;has a t distribution with ν = n − 1 degrees of freedom</div>
<div class="kv-grid">
<div class="kv"><span class="k">X̄, S</span><span class="v">sample mean and sample standard deviation (capitalised because they are still random before the sample is drawn).</span></div>
<div class="kv"><span class="k">μ</span><span class="v">the true population mean (unknown, to be estimated).</span></div>
<div class="kv"><span class="k">n − 1</span><span class="v">the degrees of freedom ν (see section 3). Each n gives a different t curve.</span></div>
</div>
<p><strong>Conditions:</strong> normal (or approximately normal) population; random sample with independent observations. For small n the "normal" condition is essential; for large n the CLT keeps the t interval usable in practice.</p>
<p><strong>Intuition — rewrite T as "z divided by a factor":</strong> divide numerator and denominator by σ to get T = [(X̄ − μ)/(σ/√n)] / (S/σ) = Z / (S/σ). The numerator is exactly the z of lesson 7.3. The denominator S/σ is "the measured s relative to the true σ", always hovering around 1. When S/σ = 1, T = Z. When a sample is unlucky and gives a small s (S/σ &lt; 1), T is inflated because we divide by a small number. Those "small s" samples produce T values far larger than Z would, so the t distribution has <strong>heavier tails</strong>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">The Z of lesson 7.3</span><span class="lz-d">Z = (X̄ − μ)/(σ/√n) ~ N(0, 1). Needs σ.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Replace σ with s</span><span class="lz-d">T = (X̄ − μ)/(S/√n) = Z / (S/σ). An extra factor S/σ that wobbles.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Heavier tails</span><span class="lz-d">Samples with small S inflate T: t is flatter than normal, with heavier tails.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">The flatness depends on n</span><span class="lz-d">Small n: S wobbles a lot so t is very flat; large n: S ≈ σ so t ≈ z.</span></div>
</div>
<p>The program below prints the density (height of the curve) of z and of t with ν = 30, 5, 2; the right-tail area P(T &gt; 2); and draws a character chart (each # is 0.01 of density).</p>
<pre><code class="language-python">import math
from tk import *

def t_pdf(x, nu):
    c = math.exp(math.lgamma((nu + 1) / 2) - math.lgamma(nu / 2)) / math.sqrt(nu * math.pi)
    return c * (1 + x * x / nu) ** (-(nu + 1) / 2)

def z_pdf(x):
    return math.exp(-x * x / 2) / math.sqrt(2 * math.pi)

print("Phan 1: mat do (do cao duong cong) tai x")
print("   x     z      t(30)   t(5)    t(2)")
for x in (0, 1, 2, 3, 4):
    print(f"{x:4.1f}  {z_pdf(x):.4f}  {t_pdf(x, 30):.4f}  {t_pdf(x, 5):.4f}  {t_pdf(x, 2):.4f}")

print("Phan 2: dien tich duoi phai P(T &gt; 2)")
print("z       :", round(1 - z_cdf(2), 4))
for nu in (30, 10, 5, 2):
    print(f"t({nu:2d})  :", round(1 - t_cdf(2, nu), 4))

print("Phan 3: ve bang ky tu (moi # = 0.01 mat do), x tu 0 den 4")
for x in (0, 1, 2, 3, 4):
    print(f"x = {x}  z    " + "#" * round(z_pdf(x) * 100))
    print(f"x = {x}  t(2) " + "#" * round(t_pdf(x, 2) * 100))</code></pre>
<div class="out">Phan 1: mat do (do cao duong cong) tai x
   x     z      t(30)   t(5)    t(2)
 0.0  0.3989  0.3956  0.3796  0.3536
 1.0  0.2420  0.2380  0.2197  0.1925
 2.0  0.0540  0.0569  0.0651  0.0680
 3.0  0.0044  0.0068  0.0173  0.0274
 4.0  0.0001  0.0005  0.0051  0.0131
Phan 2: dien tich duoi phai P(T &gt; 2)
z       : 0.0228
t(30)  : 0.0273
t(10)  : 0.0367
t( 5)  : 0.051
t( 2)  : 0.0918
Phan 3: ve bang ky tu (moi # = 0.01 mat do), x tu 0 den 4
x = 0  z    ########################################
x = 0  t(2) ###################################
x = 1  z    ########################
x = 1  t(2) ###################
x = 2  z    #####
x = 2  t(2) #######
x = 3  z    
x = 3  t(2) ###
x = 4  z    
x = 4  t(2) #</div>
<p>Reading the result: at the centre (x = 0) the t curve is lower than z (0.3536 versus 0.3989 for ν = 2): "lower peak, wider body". Far out (x = 3) the t curve is much higher than z (0.0274 versus 0.0044): <strong>heavy tails</strong>. The right-tail area P(T &gt; 2) is 0.0228 for z but 0.0510 for t(5) and 0.0918 for t(2): with small samples, a value "2 units from the centre" happens more often than z suggests. And t(30) (0.0273) is already very close to z (0.0228).</p>
<table>
<thead><tr><th></th><th>Standard normal z</th><th>t distribution (ν degrees of freedom)</th></tr></thead>
<tbody>
<tr><td>Shape</td><td>symmetric bell around 0</td><td>symmetric bell around 0, lower in the middle, heavier tails</td></tr>
<tr><td>Parameters</td><td>none (already standard)</td><td>one parameter: ν = n − 1</td></tr>
<tr><td>95% two-sided critical point</td><td>1.960 (fixed)</td><td>larger than 1.960, decreasing as ν grows (4.303 when ν = 2; 2.262 when ν = 9)</td></tr>
<tr><td>ν → ∞</td><td>unchanged</td><td>becomes the standard normal z</td></tr>
</tbody>
</table>

<h3>3. Degrees of freedom ν = n − 1: why "minus one"</h3>
<p>Degrees of freedom is the number of values in the sample that are still "free to vary" after we have used up one constraint. To compute s we must first use x̄. Once x̄ is known, the n deviations (x<sub>i</sub> − x̄) always add to 0, so only n − 1 deviations are free; the last one is locked.</p>
<p><strong>A small example:</strong> three numbers have mean 10. You choose the first two freely, say 8 and 14; the third is forced to be 30 − 8 − 14 = 8. Three numbers but only two are free, so the degrees of freedom are 3 − 1 = 2. This is also why s divides by n − 1 and not n (lesson 5.3).</p>
<div class="callout ok"><strong>What if…?</strong> If μ were known in advance (no need to estimate by x̄), no degree of freedom would be lost; but here μ is exactly what we want to find, so it is always ν = n − 1. When a question asks for the "degrees of freedom" of a t interval from a sample of size n, the answer is n − 1.</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — looking up n degrees of freedom instead of n − 1.</strong> A sample of 10 observations has ν = 9: use row 9 (t<sub>0.025,9</sub> = 2.262), not row 10 (2.228). One row off makes the interval a little too narrow, and exams always include the "ν = n" distractor among the options. How to avoid it: write the line "ν = n − 1 = …" before you open the table. Section 9 has a program that measures the damage.</p></div>

<h3>4. Reading the t table: columns are α (right tail), rows are ν</h3>
<p>Montgomery's t table lists rows ν = 1, 2, 3, … and columns α = 0.40, 0.25, 0.10, 0.05, 0.025, 0.01, 0.005, … Each cell is the number t<sub>α,ν</sub>: the point with area α in the right tail. The last row (ν = ∞) is exactly the z row, so the t table also contains the z table.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Compute ν</span><span class="lz-d">ν = n − 1.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Compute α</span><span class="lz-d">α = 1 − confidence level (95% ⇒ 0.05). Two-sided: take α/2 = 0.025; one-sided: use α itself.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Find the cell</span><span class="lz-d">Go down to row ν, across to column α (or α/2): read t.</span></div>
</div>
<p>A condensed table (values taken from the program below, matching Montgomery's table to 3 digits):</p>
<table>
<thead><tr><th>ν</th><th>t<sub>0.05,ν</sub></th><th>t<sub>0.025,ν</sub></th><th>t<sub>0.005,ν</sub></th></tr></thead>
<tbody>
<tr><td>4</td><td>2.132</td><td>2.776</td><td>4.604</td></tr>
<tr><td>9</td><td>1.833</td><td>2.262</td><td>3.250</td></tr>
<tr><td>14</td><td>1.761</td><td>2.145</td><td>2.977</td></tr>
<tr><td>29</td><td>1.699</td><td>2.045</td><td>2.756</td></tr>
<tr><td>∞ (the z row)</td><td>1.645</td><td>1.960</td><td>2.576</td></tr>
</tbody>
</table>
<pre><code class="language-python">from tk import *

print("Phan 1: bang t_{alpha, nu} (cot = alpha o duoi PHAI, hang = nu bac tu do)")
alphas = (0.10, 0.05, 0.025, 0.01, 0.005)
print("  nu   " + "  ".join(f"a={a:&lt;6}" for a in alphas))
for nu in (1, 2, 3, 4, 5, 9, 11, 14, 17, 19, 24, 29, 60, 120):
    row = "  ".join(f"{t_ppf(1 - a, nu):8.3f}" for a in alphas)
    print(f"{nu:4d}  {row}")
row = "  ".join(f"{z_ppf(1 - a):8.3f}" for a in alphas)
print(f" z    {row}")

print("Phan 2: doc bang - mot so o hay gap")
for a, nu in ((0.025, 9), (0.005, 9), (0.05, 11), (0.025, 5), (0.025, 17)):
    print(f"t_{a},{nu} = {t_ppf(1 - a, nu):.3f}")

print("Phan 3: n tang thi t tien ve z (hai phia 95%, alpha/2 = 0.025)")
print("z_0.025 =", round(z_ppf(0.975), 4))
for nu in (2, 4, 9, 19, 29, 59, 99, 999):
    t = t_ppf(0.975, nu)
    print(f"nu = {nu:4d}: t = {t:.4f}  chenh voi z = {t - z_ppf(0.975):.4f}")</code></pre>
<div class="out">Phan 1: bang t_{alpha, nu} (cot = alpha o duoi PHAI, hang = nu bac tu do)
  nu   a=0.1     a=0.05    a=0.025   a=0.01    a=0.005 
   1     3.078     6.314    12.706    31.821    63.657
   2     1.886     2.920     4.303     6.965     9.925
   3     1.638     2.353     3.182     4.541     5.841
   4     1.533     2.132     2.776     3.747     4.604
   5     1.476     2.015     2.571     3.365     4.032
   9     1.383     1.833     2.262     2.821     3.250
  11     1.363     1.796     2.201     2.718     3.106
  14     1.345     1.761     2.145     2.624     2.977
  17     1.333     1.740     2.110     2.567     2.898
  19     1.328     1.729     2.093     2.539     2.861
  24     1.318     1.711     2.064     2.492     2.797
  29     1.311     1.699     2.045     2.462     2.756
  60     1.296     1.671     2.000     2.390     2.660
 120     1.289     1.658     1.980     2.358     2.617
 z       1.282     1.645     1.960     2.326     2.576
Phan 2: doc bang - mot so o hay gap
t_0.025,9 = 2.262
t_0.005,9 = 3.250
t_0.05,11 = 1.796
t_0.025,5 = 2.571
t_0.025,17 = 2.110
Phan 3: n tang thi t tien ve z (hai phia 95%, alpha/2 = 0.025)
z_0.025 = 1.96
nu =    2: t = 4.3027  chenh voi z = 2.3427
nu =    4: t = 2.7764  chenh voi z = 0.8165
nu =    9: t = 2.2622  chenh voi z = 0.3022
nu =   19: t = 2.0930  chenh voi z = 0.1331
nu =   29: t = 2.0452  chenh voi z = 0.0853
nu =   59: t = 2.0010  chenh voi z = 0.0410
nu =   99: t = 1.9842  chenh voi z = 0.0243
nu =  999: t = 1.9623  chenh voi z = 0.0024</div>
<p>Three things worth noticing. (1) Each column decreases with ν and approaches the z value in the last row. (2) Each row increases as α shrinks (higher confidence needs a wider interval). (3) Small ν gives very large t: with ν = 2, t<sub>0.025,2</sub> = 4.303, more than twice z = 1.960; three observations cannot give the certainty of hundreds.</p>
<p><strong>Lookup tip:</strong> real exams usually put a line in the question such as "Let t<sub>0.025,9</sub> = 2.26; t<sub>0.05,9</sub> = 1.83" (rounded to 2 digits). You only have to choose the right one: the right ν = n − 1 and the right α/2 (two-sided) or α (one-sided). If your ν has no row in the table (say ν = 35), the cautious practice is to use the nearest smaller row (slightly larger t, slightly wider interval).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — looking up α instead of α/2.</strong> Same as lesson 7.3: two-sided 95% has α = 0.05 but you read column 0.025. With ν = 9, the mistake gives 1.833 instead of 2.262 and the interval is far too narrow. The memory rule is unchanged: two-sided ⇒ halve α; one-sided ⇒ use α as is.</p></div>

<h3>5. The t confidence interval formula</h3>
<p>It is built exactly like lesson 7.3 (re-read the steps there), with z changed to t and σ changed to s:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">The statistic T</span><span class="lz-d">T = (X̄ − μ)/(S/√n) has a t distribution with n − 1 degrees of freedom.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Middle region</span><span class="lz-d">P(−t<sub>α/2,n−1</sub> ≤ T ≤ t<sub>α/2,n−1</sub>) = 1 − α.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Rewrite</span><span class="lz-d">|X̄ − μ| ≤ t<sub>α/2,n−1</sub>·S/√n with probability 1 − α.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Swap roles</span><span class="lz-d">μ lies in (x̄ − E, x̄ + E), with E = t<sub>α/2,n−1</sub>·s/√n.</span></div>
</div>
<div class="formula"><span class="lbl">Two-sided 100(1 − α)% confidence interval on μ, σ unknown</span>x̄ − t<sub>α/2,n−1</sub> · s/√n ≤ μ ≤ x̄ + t<sub>α/2,n−1</sub> · s/√n<br>in short: x̄ ± E, where E = t<sub>α/2,n−1</sub> · s/√n</div>
<div class="formula"><span class="lbl">One-sided confidence bounds</span>lower bound: l = x̄ − t<sub>α,n−1</sub> · s/√n &nbsp;&nbsp;|&nbsp;&nbsp; upper bound: u = x̄ + t<sub>α,n−1</sub> · s/√n</div>
<div class="kv-grid">
<div class="kv"><span class="k">x̄</span><span class="v">sample mean (the centre of the interval).</span></div>
<div class="kv"><span class="k">s</span><span class="v">sample standard deviation = √[ Σ(x<sub>i</sub> − x̄)² / (n − 1) ]. Σ is read "sigma" and means add all the terms up. If the question gives s², take the square root.</span></div>
<div class="kv"><span class="k">t<sub>α/2,n−1</sub></span><span class="v">the critical t value (section 4), ν = n − 1.</span></div>
<div class="kv"><span class="k">s/√n</span><span class="v">the estimated standard error.</span></div>
<div class="kv"><span class="k">E</span><span class="v">margin of error = half-length; the whole length of the interval is 2E.</span></div>
</div>
<p><strong>Conditions for use:</strong> (1) random sample, independent observations; (2) σ unknown, only s available; (3) normal (or approximately normal) population, especially when n is small. <strong>Do NOT use when:</strong> the question gives the population σ (use z, lesson 7.3); the data are heavily skewed and n is small (see section 8); the data are not random.</p>
<p><strong>Intuition:</strong> the formula is identical to lesson 7.3 letter for letter, except for the multiplier E: instead of a fixed 1.96, we multiply by a larger factor that depends on n. For n = 10 we multiply by 2.262 instead of 1.960, so the interval is about 15% wider. That is the price of not knowing σ. And because s changes from sample to sample, the width of a t interval also changes from sample to sample (section 8), which never happens with a z interval.</p>

<h3>6. When to use z and when to use t: the exam decision tree</h3>
<p>There is only one deciding question: <strong>does the question give the population σ?</strong></p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Does it give σ (population standard deviation, "σ is known", "from previous experience σ = …")?</div><div class="lz-nsub">YES ⇒ use z<sub>α/2</sub> and σ/√n (lesson 7.3). End of tree.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Does it give only s or s² (sample standard deviation / variance), or raw data from which you compute s?</div><div class="lz-nsub">YES ⇒ σ is unknown ⇒ go to step 3. (If it gives s², then s = √s².)</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Does the question give t values (e.g. "Let t<sub>0.025,9</sub> = 2.262") or say "assume normal"?</div><div class="lz-nsub">YES ⇒ use t<sub>α/2,n−1</sub> and s/√n (this lesson). The distractors are usually z or ν = n.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Does the question give only z values and n is very large (hundreds)?</div><div class="lz-nsub">Then t ≈ z (section 2), and many textbooks allow replacing σ by s and using z. Just use the numbers the question provides.</div></div></div>
</div>
<table>
<thead><tr><th>Situation</th><th>σ</th><th>n</th><th>Use</th><th>Formula</th></tr></thead>
<tbody>
<tr><td>Calibrated measuring system, published σ</td><td>known</td><td>any (normal population)</td><td>z<sub>α/2</sub></td><td>x̄ ± z·σ/√n</td></tr>
<tr><td>10 measurements, only s, data about normal</td><td>unknown</td><td>small</td><td>t<sub>α/2,n−1</sub></td><td>x̄ ± t·s/√n</td></tr>
<tr><td>200 requests, only s</td><td>unknown</td><td>very large</td><td>t (or z if only z is given)</td><td>x̄ ± t·s/√n ≈ x̄ ± z·s/√n</td></tr>
</tbody>
</table>
<p>The program below computes three situations: A (σ unknown, n = 12), B (σ = 4 known, n = 12), C (σ unknown, n = 100). Notice that A and B use the SAME numbers 30, 4, 12 but give different intervals, only because "4" is s in one and σ in the other.</p>
<pre><code class="language-python">from math import sqrt
from tk import *

def ci(xbar, spread, n, conf, dung_t):
    a = 1 - conf
    if dung_t:
        k = t_ppf(1 - a / 2, n - 1)
    else:
        k = z_ppf(1 - a / 2)
    E = k * spread / sqrt(n)
    return k, E, xbar - E, xbar + E

print("Tinh huong A: n = 12, x_bar = 30, s = 4 (sigma chua biet), 95%")
k, E, lo, hi = ci(30, 4, 12, 0.95, True)
print(f"  dung t: k = {k:.3f}  CI = ({lo:.4f}, {hi:.4f})   &lt;- cach DUNG")
k, E, lo, hi = ci(30, 4, 12, 0.95, False)
print(f"  dung z: k = {k:.3f}  CI = ({lo:.4f}, {hi:.4f})   &lt;- hep qua, tin cay that &lt; 95%")

print("Tinh huong B: n = 12, x_bar = 30, sigma = 4 (BIET sigma), 95%")
k, E, lo, hi = ci(30, 4, 12, 0.95, False)
print(f"  dung z: k = {k:.3f}  CI = ({lo:.4f}, {hi:.4f})   &lt;- cach DUNG")

print("Tinh huong C: n = 100, x_bar = 30, s = 4 (sigma chua biet), 95%")
k, E, lo, hi = ci(30, 4, 100, 0.95, True)
print(f"  dung t: k = {k:.3f}  CI = ({lo:.4f}, {hi:.4f})")
k, E, lo, hi = ci(30, 4, 100, 0.95, False)
print(f"  dung z: k = {k:.3f}  CI = ({lo:.4f}, {hi:.4f})   &lt;- gan nhu trung nhau")</code></pre>
<div class="out">Tinh huong A: n = 12, x_bar = 30, s = 4 (sigma chua biet), 95%
  dung t: k = 2.201  CI = (27.4585, 32.5415)   &lt;- cach DUNG
  dung z: k = 1.960  CI = (27.7368, 32.2632)   &lt;- hep qua, tin cay that &lt; 95%
Tinh huong B: n = 12, x_bar = 30, sigma = 4 (BIET sigma), 95%
  dung z: k = 1.960  CI = (27.7368, 32.2632)   &lt;- cach DUNG
Tinh huong C: n = 100, x_bar = 30, s = 4 (sigma chua biet), 95%
  dung t: k = 1.984  CI = (29.2063, 30.7937)
  dung z: k = 1.960  CI = (29.2160, 30.7840)   &lt;- gan nhu trung nhau</div>
<p>By hand: A has ν = 11 so t<sub>0.025,11</sub> = 2.201, SE = 4/√12 = 1.1547, E = 2.201 × 1.1547 = 2.5415, interval (27.4585, 32.5415). B uses 1.96: E = 1.96 × 1.1547 = 2.2632, interval (27.7368, 32.2632). So using z by mistake in situation A gives a narrower interval (width 4.5264 instead of 5.0830). C with n = 100: t = 1.984 and z = 1.960, the intervals almost coincide.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — seeing "n at least 30" and automatically using z.</strong> The exam rule is to look at σ, not at n. If the question gives s and gives t values, use t, even when n = 40. Using z is right only when the question gives σ, or gives only z and n is very large.</p></div>

<h3>7. Using z instead of t with a small sample: how big is the damage</h3>
<p>We check by simulation. Normal population μ = 100, σ = 15 (we know it because we built it, but the interval may only use x̄ and s). For each sample size n we repeat 20000 times, building two nominal-95% intervals: (i) x̄ ± 1.96·s/√n ("z with s") and (ii) x̄ ± t<sub>0.025,n−1</sub>·s/√n. We count how often each contains μ.</p>
<pre><code class="language-python">import random
from math import sqrt
from statistics import mean, stdev
from tk import *

random.seed(2911)
mu, sigma = 100.0, 15.0
lan = 20000
print("Tong the chuan mu = 100, sigma = 15 (ta biet, nhung CI chi duoc dung x_bar va s). Do tin cay danh nghia 95%.")
print("  n   z-voi-s chua mu   t chua mu")
for n in (3, 5, 10, 30):
    tc = t_ppf(0.975, n - 1)
    dz = dt = 0
    for _ in range(lan):
        mau = [random.gauss(mu, sigma) for _ in range(n)]
        xb, s = mean(mau), stdev(mau)
        se = s / sqrt(n)
        if abs(xb - mu) &lt;= 1.96 * se:
            dz += 1
        if abs(xb - mu) &lt;= tc * se:
            dt += 1
    print(f"{n:3d}      {dz / lan:.4f}         {dt / lan:.4f}")
print("Gia tri ly thuyet cua z-voi-s khi n = 5:", round(t_cdf(1.96, 4) - t_cdf(-1.96, 4), 4))</code></pre>
<div class="out">Tong the chuan mu = 100, sigma = 15 (ta biet, nhung CI chi duoc dung x_bar va s). Do tin cay danh nghia 95%.
  n   z-voi-s chua mu   t chua mu
  3      0.8119         0.9485
  5      0.8766         0.9490
 10      0.9191         0.9496
 30      0.9392         0.9490
Gia tri ly thuyet cua z-voi-s khi n = 5: 0.8784</div>
<p>Result: the t interval contains μ about 94.9% of the time for every sample size: exactly 95%. The "z with s" interval contains μ only 81.2% (n = 3), 87.7% (n = 5), 91.9% (n = 10), 93.9% (n = 30). The theoretical value for n = 5 is P(−1.96 ≤ T ≤ 1.96) = 0.8784 when T ~ t(4), matching the simulated 0.8766. This is why t exists: <strong>what we must protect is "right 95% of the time", and t protects it for every n</strong>.</p>
<div class="callout warn"><strong>Bad-actor corner (a fake narrow interval).</strong> Reporting a narrow interval by using 1.96 with a 5-observation sample looks great, but the real confidence is only about 88%, not 95% (simulation in section 7). The reader cannot tell unless the report states n and which multiplier was used. When you read a report, ask: "what is n, and is the multiplier z or t?".</div>

<h3>8. What if…: change n, the confidence, the sample, the population</h3>
<pre><code class="language-python">import random
from math import sqrt
from statistics import mean, stdev
from tk import *

print("Phan 1: n tang, s = 10 giu nguyen, 95%: nua do dai E")
print("  n   t_0.025,n-1     E = t*s/sqrt(n)")
for n in (4, 9, 16, 25, 100):
    t = t_ppf(0.975, n - 1)
    print(f"{n:3d}   {t:8.3f}      {t * 10 / sqrt(n):8.4f}")

print("Phan 2: cung n = 10, s = 4, doi do tin cay")
for conf in (0.90, 0.95, 0.99):
    t = t_ppf(1 - (1 - conf) / 2, 9)
    print(f"{conf:.2f}: t = {t:.3f}  E = {t * 4 / sqrt(10):.4f}")

print("Phan 3: 6 mau cung n = 10 tu cung tong the N(50, 8): do dai khoang t thay doi theo s")
random.seed(7)
t = t_ppf(0.975, 9)
for k in range(1, 7):
    mau = [random.gauss(50, 8) for _ in range(10)]
    xb, s = mean(mau), stdev(mau)
    E = t * s / sqrt(10)
    print(f"mau {k}: x_bar = {xb:6.2f}  s = {s:5.2f}  CI = ({xb - E:6.2f}, {xb + E:6.2f})  do dai = {2 * E:5.2f}")

print("Phan 4: n = 10, tong the LECH (mu): khoang t con dung ~95% khong?")
random.seed(11)
lan = 20000
for ten, gen, mu in (("chuan", lambda: random.gauss(1, 1), 1.0), ("mu(1)", lambda: random.expovariate(1.0), 1.0)):
    dem = 0
    for _ in range(lan):
        mau = [gen() for _ in range(10)]
        if abs(mean(mau) - mu) &lt;= t * stdev(mau) / sqrt(10):
            dem += 1
    print(f"tong the {ten:6s}: ti le chua mu = {dem / lan:.4f}")</code></pre>
<div class="out">Phan 1: n tang, s = 10 giu nguyen, 95%: nua do dai E
  n   t_0.025,n-1     E = t*s/sqrt(n)
  4      3.182       15.9122
  9      2.306        7.6867
 16      2.131        5.3286
 25      2.064        4.1278
100      1.984        1.9842
Phan 2: cung n = 10, s = 4, doi do tin cay
0.90: t = 1.833  E = 2.3187
0.95: t = 2.262  E = 2.8614
0.99: t = 3.250  E = 4.1108
Phan 3: 6 mau cung n = 10 tu cung tong the N(50, 8): do dai khoang t thay doi theo s
mau 1: x_bar =  51.11  s =  5.16  CI = ( 47.42,  54.81)  do dai =  7.39
mau 2: x_bar =  46.79  s =  8.22  CI = ( 40.91,  52.66)  do dai = 11.76
mau 3: x_bar =  52.92  s =  5.86  CI = ( 48.73,  57.11)  do dai =  8.38
mau 4: x_bar =  48.69  s =  5.42  CI = ( 44.81,  52.57)  do dai =  7.76
mau 5: x_bar =  47.18  s =  7.74  CI = ( 41.64,  52.71)  do dai = 11.07
mau 6: x_bar =  51.63  s =  7.50  CI = ( 46.26,  57.00)  do dai = 10.74
Phan 4: n = 10, tong the LECH (mu): khoang t con dung ~95% khong?
tong the chuan : ti le chua mu = 0.9507
tong the mu(1) : ti le chua mu = 0.8989</div>
<ul>
<li><strong>n grows:</strong> E shrinks in two ways, because t<sub>0.025,n−1</sub> decreases (3.182 → 1.984) AND √n increases. With s = 10: n = 4 gives E = 15.9122, n = 100 gives E = 1.9842.</li>
<li><strong>Confidence grows</strong> (same n = 10, s = 4): E goes from 2.3187 (90%) to 2.8614 (95%) to 4.1108 (99%).</li>
<li><strong>Random width:</strong> a z interval has a fixed length; a t interval's length changes with the sample's s. Six samples of the same n = 10 gave lengths from 7.39 to 11.76. So a sample size computed for a target E is only an estimate (it needs an s from a pilot sample, see "At work").</li>
<li><strong>Skewed population:</strong> with n = 10 from an exponential population (very skewed), the "95%" t interval contains μ only about 89.9% of the time (normal population: 95.1%). With small n, t needs roughly normal data; check with a histogram or box plot (lessons 5.4–5.5). With large n, the CLT rescues it.</li>
</ul>

<h3>9. The ν trap: measuring the damage of using n instead of n − 1</h3>
<pre><code class="language-python">from math import sqrt
from tk import *

print("Phan 1: t dung (nu = n - 1) va t sai (nu = n), hai phia 95%")
print("  n   nu dung  t dung   nu sai  t sai    chenh")
for n in (4, 6, 10, 16, 25, 61):
    dung = t_ppf(0.975, n - 1)
    sai = t_ppf(0.975, n)
    print(f"{n:3d}   {n - 1:5d}   {dung:.3f}    {n:5d}   {sai:.3f}   {dung - sai:.3f}")

print("Phan 2: anh huong len khoang, n = 6, x_bar = 40, s = 3, 95%")
n, xbar, s = 6, 40.0, 3.0
se = s / sqrt(n)
print("SE =", round(se, 4))
for ten, k in (("nu = 5 (DUNG)", t_ppf(0.975, 5)), ("nu = 6 (sai)", t_ppf(0.975, 6)), ("z = 1.96 (sai)", 1.96)):
    E = k * se
    print(f"{ten:15s} k = {k:.3f}  E = {E:.4f}  CI = ({xbar - E:.4f}, {xbar + E:.4f})")
print("Nham SE bang s (quen chia can n): E =", round(t_ppf(0.975, 5) * s, 4), " CI = (", round(xbar - t_ppf(0.975, 5) * s, 4), ",", round(xbar + t_ppf(0.975, 5) * s, 4), ")")</code></pre>
<div class="out">Phan 1: t dung (nu = n - 1) va t sai (nu = n), hai phia 95%
  n   nu dung  t dung   nu sai  t sai    chenh
  4       3   3.182        4   2.776   0.406
  6       5   2.571        6   2.447   0.124
 10       9   2.262       10   2.228   0.034
 16      15   2.131       16   2.120   0.012
 25      24   2.064       25   2.060   0.004
 61      60   2.000       61   2.000   0.001
Phan 2: anh huong len khoang, n = 6, x_bar = 40, s = 3, 95%
SE = 1.2247
nu = 5 (DUNG)   k = 2.571  E = 3.1483  CI = (36.8517, 43.1483)
nu = 6 (sai)    k = 2.447  E = 2.9968  CI = (37.0032, 42.9968)
z = 1.96 (sai)  k = 1.960  E = 2.4005  CI = (37.5995, 42.4005)
Nham SE bang s (quen chia can n): E = 7.7117  CI = ( 32.2883 , 47.7117 )</div>
<p>The smaller n is, the worse the mistake: for n = 4 the correct t is 3.182 and the wrong t is 2.776. With n = 6, x̄ = 40, s = 3: the correct answer is (36.85, 43.15). The ν = 6 mistake gives (37.00, 43.00), the z mistake gives (37.60, 42.40), and forgetting to divide by √n (using SE = s) gives (32.29, 47.71). These four numbers are exactly the four options of a multiple-choice question of this type: exams love using them as distractors.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — using s instead of s/√n.</strong> In lesson 7.3 the distractor was "σ instead of σ/√n". Same here: confusing s with the standard error s/√n makes the interval far too wide. Rule: E is always the multiplier (z or t) TIMES s/√n, never times s.</p></div>

<h3>✍ Worked examples by hand</h3>
<p>General procedure: (1) spot the keywords (σ unknown ⇒ t); (2) compute ν = n − 1; (3) look up t; (4) compute SE = s/√n; (5) compute E = t × SE; (6) write the interval; (7) conclude in words.</p>

<p><strong>Example 1 (easy).</strong> The batteries of 9 laptops last x̄ = 7.8 hours on average, with sample standard deviation s = 0.6 hours. Find the two-sided 95% confidence interval on the mean battery life of the whole model (assume normal).</p>
<ul>
<li>Recognise: only s is given (σ unknown) ⇒ use t.</li>
<li>ν = n − 1 = 9 − 1 = 8. α = 0.05, α/2 = 0.025. Look up t<sub>0.025,8</sub> = 2.306.</li>
<li>SE = s/√n = 0.6/√9 = 0.6/3 = 0.2.</li>
<li>E = 2.306 × 0.2 = 0.4612.</li>
<li>Interval: 7.8 − 0.4612 = 7.3388; 7.8 + 0.4612 = 8.2612.</li>
</ul>
<p>Result: <strong>(7.3388, 8.2612)</strong> hours. Conclusion: we are 95% confident that the true mean battery life of the model lies between 7.34 and 8.26 hours.</p>
<pre><code class="language-python">from math import sqrt
from tk import *

# Question: n = 9 laptops, mean battery life x_bar = 7.8 h, sample standard deviation s = 0.6 h.
n, xbar, s = 9, 7.8, 0.6
conf = 0.95
alpha = 1 - conf
nu = n - 1
t = t_ppf(1 - alpha / 2, nu)
se = s / sqrt(n)
E = t * se
print("Buoc 1: nu = n - 1 =", nu)
print("Buoc 2: t_{alpha/2, nu} = t_0.025,8 =", round(t, 3))
print("Buoc 3: SE = s / sqrt(n) =", round(se, 4))
print("Buoc 4: E = t * SE =", round(E, 4))
print("Buoc 5: CI 95% = (", round(xbar - E, 4), ",", round(xbar + E, 4), ")")
print("Neu dung nham z = 1.96: (", round(xbar - 1.96 * se, 4), ",", round(xbar + 1.96 * se, 4), ")")</code></pre>
<div class="out">Buoc 1: nu = n - 1 = 8
Buoc 2: t_{alpha/2, nu} = t_0.025,8 = 2.306
Buoc 3: SE = s / sqrt(n) = 0.2
Buoc 4: E = t * SE = 0.4612
Buoc 5: CI 95% = ( 7.3388 , 8.2612 )
Neu dung nham z = 1.96: ( 7.408 , 8.192 )</div>
<p>Python also prints the interval from the wrong method (z = 1.96): (7.408, 8.192), narrower. The numbers 7.3388 and 8.2612 match the hand calculation because 2.306 rounded to 3 digits still gives the right 4 decimals here.</p>

<p><strong>Example 2 (medium).</strong> The lengths (mm) of 8 parts are measured: 12.1, 11.8, 12.6, 12.3, 11.9, 12.4, 12.0, 12.5. The population is normal, σ unknown. Find the two-sided 99% confidence interval on the mean length.</p>
<ul>
<li>Recognise: raw data, σ unknown ⇒ compute x̄ and s ourselves, then use t.</li>
<li>x̄ = (12.1 + 11.8 + 12.6 + 12.3 + 11.9 + 12.4 + 12.0 + 12.5)/8 = 97.6/8 = 12.2.</li>
<li>Deviations d = x − 12.2: −0.1, −0.4, +0.4, +0.1, −0.3, +0.2, −0.2, +0.3. Squares: 0.01, 0.16, 0.16, 0.01, 0.09, 0.04, 0.04, 0.09. Sum of squared deviations = 0.60.</li>
<li>s² = 0.60/(8 − 1) = 0.60/7 = 0.0857; s = √0.0857 = 0.2928.</li>
<li>ν = 7. 99% ⇒ α = 0.01, α/2 = 0.005. Look up t<sub>0.005,7</sub> = 3.499.</li>
<li>SE = 0.2928/√8 = 0.2928/2.8284 = 0.1035. E = 3.499 × 0.1035 = 0.3622.</li>
<li>Interval: 12.2 − 0.3622 = 11.8378; 12.2 + 0.3622 = 12.5622.</li>
</ul>
<p>Result: <strong>(11.8378, 12.5622)</strong> mm. Conclusion: we are 99% confident that the true mean length lies between 11.84 and 12.56 mm.</p>
<pre><code class="language-python">from math import sqrt
from statistics import mean, stdev
from tk import *

# Question: lengths (mm) of 8 parts; find the two-sided 99% CI on the mean (normal population, sigma unknown).
x = [12.1, 11.8, 12.6, 12.3, 11.9, 12.4, 12.0, 12.5]
n = len(x)
xbar = mean(x)
print("n =", n, " tong =", round(sum(x), 1), " x_bar =", round(xbar, 4))
print("Do lech tung gia tri so voi x_bar va binh phuong:")
tong = 0.0
for v in x:
    d = v - xbar
    tong += d * d
    print(f"  {v:5.1f}  d = {d:7.4f}  d^2 = {d * d:.6f}")
print("Tong binh phuong lech S = ", round(tong, 6))
s2 = tong / (n - 1)
s = sqrt(s2)
print("s^2 = S / (n - 1) =", round(s2, 6), "  s =", round(s, 4), " (stdev cua Python:", round(stdev(x), 4), ")")
nu = n - 1
t = t_ppf(1 - 0.005, nu)
se = s / sqrt(n)
E = t * se
print("nu =", nu, " t_0.005,7 =", round(t, 3), " SE =", round(se, 4), " E =", round(E, 4))
print("CI 99% = (", round(xbar - E, 4), ",", round(xbar + E, 4), ")")</code></pre>
<div class="out">n = 8  tong = 97.6  x_bar = 12.2
Do lech tung gia tri so voi x_bar va binh phuong:
   12.1  d = -0.1000  d^2 = 0.010000
   11.8  d = -0.4000  d^2 = 0.160000
   12.6  d =  0.4000  d^2 = 0.160000
   12.3  d =  0.1000  d^2 = 0.010000
   11.9  d = -0.3000  d^2 = 0.090000
   12.4  d =  0.2000  d^2 = 0.040000
   12.0  d = -0.2000  d^2 = 0.040000
   12.5  d =  0.3000  d^2 = 0.090000
Tong binh phuong lech S =  0.6
s^2 = S / (n - 1) = 0.085714   s = 0.2928  (stdev cua Python: 0.2928 )
nu = 7  t_0.005,7 = 3.499  SE = 0.1035  E = 0.3622
CI 99% = ( 11.8378 , 12.5622 )</div>
<p>Note the multiplier: 99% confidence with ν = 7 needs t = 3.499, very large compared with z = 2.576. The interval is wide because n is only 8 and the confidence is high.</p>

<p><strong>Example 3 (FE level, several small questions).</strong> The response time of an API (assumed numbers) is measured on 15 requests: x̄ = 250 ms, s = 12 ms. Assume approximately normal. (a) The two-sided 90% interval. (b) The two-sided 95% interval. (c) The one-sided 95% upper confidence bound. (d) Can we conclude that the mean is less than 260 ms with 95% confidence? (e) Is 255 inside the two-sided 95% interval?</p>
<ul>
<li>Common: ν = 14; SE = 12/√15 = 12/3.8730 = 3.0984.</li>
<li>(a) 90% two-sided ⇒ α/2 = 0.05: t<sub>0.05,14</sub> = 1.761. E = 1.761 × 3.0984 = 5.456 (Python: 5.4572; the difference in the third decimal comes from the table being rounded to 3 digits). Interval ≈ <strong>(244.54, 255.46)</strong>.</li>
<li>(b) 95% two-sided ⇒ α/2 = 0.025: t<sub>0.025,14</sub> = 2.145. E = 2.145 × 3.0984 = 6.646. Interval ≈ <strong>(243.35, 256.65)</strong>.</li>
<li>(c) One-sided 95% ⇒ α = 0.05 (used as is): t<sub>0.05,14</sub> = 1.761. u = 250 + 5.456 = <strong>255.46</strong>. The one-sided 95% bound uses the same t as the two-sided 90% interval, so it equals the upper end of (a).</li>
<li>(d) Upper bound 255.46 &lt; 260 ⇒ <strong>yes</strong>, we can conclude the mean is below 260 ms with 95% confidence.</li>
<li>(e) 243.35 ≤ 255 ≤ 256.65 ⇒ <strong>yes</strong>, 255 is a plausible value (not rejected by the data).</li>
</ul>
<pre><code class="language-python">from math import sqrt
from tk import *

# Question: n = 15 requests, response time x_bar = 250 ms, s = 12 ms. Approximately normal population.
n, xbar, s = 15, 250.0, 12.0
nu = n - 1
se = s / sqrt(n)
print("nu =", nu, " SE =", round(se, 4))

t90 = t_ppf(1 - 0.05, nu)
E90 = t90 * se
print("(a) CI 90% hai phia: t_0.05,14 =", round(t90, 3), " E =", round(E90, 4),
      " CI = (", round(xbar - E90, 4), ",", round(xbar + E90, 4), ")")

t95 = t_ppf(1 - 0.025, nu)
E95 = t95 * se
print("(b) CI 95% hai phia: t_0.025,14 =", round(t95, 3), " E =", round(E95, 4),
      " CI = (", round(xbar - E95, 4), ",", round(xbar + E95, 4), ")")

t1 = t_ppf(1 - 0.05, nu)
print("(c) Can tren 95% mot phia: t_0.05,14 =", round(t1, 3), " u =", round(xbar + t1 * se, 4))
print("(d) Co the ket luan mu &lt; 260 ms voi do tin cay 95% khong?")
print("    can tren =", round(xbar + t1 * se, 4), " &lt; 260 ?", xbar + t1 * se &lt; 260)
print("(e) Gia tri 255 co nam trong CI 95% hai phia khong?", xbar - E95 &lt;= 255 &lt;= xbar + E95)</code></pre>
<div class="out">nu = 14  SE = 3.0984
(a) CI 90% hai phia: t_0.05,14 = 1.761  E = 5.4572  CI = ( 244.5428 , 255.4572 )
(b) CI 95% hai phia: t_0.025,14 = 2.145  E = 6.6454  CI = ( 243.3546 , 256.6454 )
(c) Can tren 95% mot phia: t_0.05,14 = 1.761  u = 255.4572
(d) Co the ket luan mu &lt; 260 ms voi do tin cay 95% khong?
    can tren = 255.4572  &lt; 260 ? True
(e) Gia tri 255 co nam trong CI 95% hai phia khong? True</div>
<p>Exams often give t already rounded (1.76 or 2.15). With 2.15 we get E = 2.15 × 3.0984 = 6.6616 and the interval (243.34, 256.66): 0.01 off from 243.35; in a multiple-choice question pick the option closest to the number computed from the value the question gives.</p>

<p><strong>Example 4 (z or t situations).</strong> See program 07 in section 6: same x̄ = 30, "4", n = 12, but when "4" is s the 95% interval is (27.4585, 32.5415), and when "4" is σ it is (27.7368, 32.2632). With n = 100 and "4" being s, t = 1.984 and z = 1.960 give nearly equal intervals (29.2063, 30.7937) versus (29.2160, 30.7840).</p>

<h3>🐍 Check it with Python</h3>
<p>To run on your machine: save each program as a file (for example <code>04-vd1.py</code>), put it next to the course file <code>tk.py</code> (a small library providing <code>t_ppf</code> and <code>z_ppf</code>; standard Python has no t distribution), then run <code>python3 04-vd1.py</code> (Mac) or <code>py 04-vd1.py</code> (Windows). The simulation in section 7 uses a fixed <code>random.seed(…)</code> so it prints exactly the numbers in the lesson. In real work people use <code>scipy.stats.t.ppf(0.975, 9)</code> or the Excel function <code>T.INV.2T(0.05, 9)</code> to get the same 2.262.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Data</span><span class="lz-d">mean(x), stdev(x) (divides by n − 1).</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Multiplier</span><span class="lz-d">t_ppf(1 − α/2, n − 1).</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Margin of error</span><span class="lz-d">E = t × s/√n.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Interval</span><span class="lz-d">(x̄ − E, x̄ + E).</span></div>
</div>
<p>The other programs sit in their own sections (t table, shape, simulation, ν trap, exam). The compact program below performs all four steps for n = 7, x̄ = 20, s = 2.1, then shows two common mistakes and what happens when n grows to 28.</p>
<pre><code class="language-python">from math import sqrt
from tk import *

n, xbar, s = 7, 20.0, 2.1
nu = n - 1
t = t_ppf(0.975, nu)
se = s / sqrt(n)
E = t * se
print("nu =", nu, " t_0.025,6 =", round(t, 3))
print("SE =", round(se, 4), " E =", round(E, 4))
print("CI 95% = (", round(xbar - E, 4), ",", round(xbar + E, 4), ")")
print("Neu dung nham nu = 7: t =", round(t_ppf(0.975, 7), 3), " E =", round(t_ppf(0.975, 7) * se, 4))
print("Neu dung nham z = 1.96: E =", round(1.96 * se, 4))

print("Thu doi n thanh 28 (giu x_bar = 20, s = 2.1):")
n2 = 28
t2 = t_ppf(0.975, n2 - 1)
E2 = t2 * s / sqrt(n2)
print("nu =", n2 - 1, " t_0.025,27 =", round(t2, 3), " E =", round(E2, 4), " E moi / E cu =", round(E2 / E, 4))</code></pre>
<div class="out">nu = 6  t_0.025,6 = 2.447
SE = 0.7937  E = 1.9422
CI 95% = ( 18.0578 , 21.9422 )
Neu dung nham nu = 7: t = 2.365  E = 1.8769
Neu dung nham z = 1.96: E = 1.5557
Thu doi n thanh 28 (giu x_bar = 20, s = 2.1):
nu = 27  t_0.025,27 = 2.052  E = 0.8143  E moi / E cu = 0.4193</div>

<h3>🎯 What the exam asks</h3>
<p><strong>Question types for this topic (PT and FE):</strong></p>
<ul>
<li>Asks for the "percentage point" (critical value) to use for a two-sided interval when s is given: the answer is one of t<sub>α/2,n−1</sub>; distractors are z, t with ν = n, or t from column α instead of α/2.</li>
<li>Gives n, x̄, s (or raw data) and the t value; asks for the two-sided 95% or 99% interval; the answer is a pair of numbers, distractors use z, a wrong ν, or forget to divide by √n.</li>
<li>Asks for the width or the half-length of a t interval: the distractor confuses the two (a factor of two).</li>
<li>Gives the interval (a, b), n and the confidence; find x̄ = (a + b)/2, E = (b − a)/2 or s = E·√n/t.</li>
<li>Gives an interval and asks "can we conclude the mean is greater than c?": check whether c is inside or outside; if inside, "cannot conclude", and never write a 97% or 95% probability for μ.</li>
<li>Concept questions: t versus z (heavier tails, symmetric, tends to z as ν grows), degrees of freedom of the t interval are n − 1.</li>
</ul>
<p><strong>Six practice questions (numbers differ from real exams; answers checked by program 11):</strong></p>
<p><strong>Question 1.</strong> A two-sided 95% confidence interval on μ is built from a sample of n = 12 with σ unknown (s available), normal population. Which percentage point should be used? Let z<sub>0.025</sub> = 1.960; t<sub>0.025,11</sub> = 2.201; t<sub>0.025,12</sub> = 2.179; t<sub>0.05,11</sub> = 1.796.<br>
A. 1.960 &nbsp; B. 2.179 &nbsp; C. 2.201 &nbsp; D. 1.796</p>
<p>Answer <strong>C</strong>. ν = 12 − 1 = 11, two-sided so α/2 = 0.025: t<sub>0.025,11</sub> = 2.201. A is z (forgetting that σ is unknown), B is ν = n = 12 (forgetting to subtract 1), D is column 0.05 (forgetting to halve α). All three numbers appear in the question, so they are easy to pick by mistake.</p>
<p><strong>Question 2.</strong> A sample of n = 6 has x̄ = 40 and s = 3. The two-sided 95% confidence interval on μ (normal population). Let z<sub>0.025</sub> = 1.960; t<sub>0.025,5</sub> = 2.571; t<sub>0.025,6</sub> = 2.447.<br>
A. (36.85, 43.15) &nbsp; B. (37.00, 43.00) &nbsp; C. (37.60, 42.40) &nbsp; D. (32.29, 47.71)</p>
<p>Answer <strong>A</strong>. SE = 3/√6 = 1.2247; E = 2.571 × 1.2247 = 3.1488 ≈ 3.15; 40 ± 3.15. B uses ν = 6 (t = 2.447), C uses z = 1.960, D forgets to divide by √n (multiplies 2.571 by s = 3 directly, giving ±7.71). B is the most tempting because it is only 0.15 away from the answer.</p>
<p><strong>Question 3.</strong> A sample of n = 10 has s = 2.5. What is the full width of the two-sided 99% confidence interval on μ? Let z<sub>0.005</sub> = 2.576; t<sub>0.005,9</sub> = 3.250; t<sub>0.005,10</sub> = 3.169.<br>
A. 2.57 &nbsp; B. 4.07 &nbsp; C. 5.01 &nbsp; D. 5.14</p>
<p>Answer <strong>D</strong>. SE = 2.5/√10 = 0.7906; E = 3.250 × 0.7906 = 2.5694; width = 2E = 5.1389 ≈ 5.14. A is the half-length E (forgetting to double), B uses z = 2.576 (4.07), C uses ν = n = 10 (t = 3.169, giving 5.01). Watch the keywords "width" and "99%".</p>
<p><strong>Question 4.</strong> A two-sided 95% confidence interval on μ computed from a sample of n = 10 is (48.2, 55.8). The sample standard deviation s is about: Let z<sub>0.025</sub> = 1.960; t<sub>0.025,9</sub> = 2.262; t<sub>0.025,10</sub> = 2.228.<br>
A. 1.68 &nbsp; B. 5.31 &nbsp; C. 5.39 &nbsp; D. 6.13</p>
<p>Answer <strong>B</strong>. E = (55.8 − 48.2)/2 = 3.8; E = t·s/√n ⇒ s = E·√n/t = 3.8 × 3.1623/2.262 = 12.0167/2.262 = 5.3124 ≈ 5.31. A forgets √n (3.8/2.262), C uses ν = 10 (t = 2.228), D uses z = 1.960. Tip: s must be larger than E because n = 10 (√10 ≈ 3.16 times, divided by t ≈ 2.3).</p>
<p><strong>Question 5.</strong> Which statement about the t distribution with ν degrees of freedom is TRUE?<br>
A. The t distribution is skewed to the right when ν is small.<br>
B. For the same x̄, s, n and confidence level, the interval built with t is narrower than the one built with z.<br>
C. The t distribution is symmetric about 0, has heavier tails than the normal, and t<sub>α/2,ν</sub> approaches z<sub>α/2</sub> as ν grows.<br>
D. The shape of the t distribution does not depend on the sample size n.</p>
<p>Answer <strong>C</strong>. A is false: t is always symmetric, only its tails are heavier. B is false the other way round: t<sub>0.025,ν</sub> &gt; 1.960 for every ν, so the t interval is wider (program 11 checks ν from 1 to 499). D is false because ν = n − 1 determines the shape. A is tempting because many people think "small sample means skewed".</p>
<p><strong>Question 6.</strong> A sample of n = 12 has x̄ = 100 and s = 8. The 95% one-sided lower confidence bound on μ is: Let z<sub>0.05</sub> = 1.645; t<sub>0.05,11</sub> = 1.796; t<sub>0.025,11</sub> = 2.201.<br>
A. 94.92 &nbsp; B. 95.85 &nbsp; C. 96.20 &nbsp; D. 104.15</p>
<p>Answer <strong>B</strong>. One-sided uses α = 0.05 as is: SE = 8/√12 = 2.3094; lower bound = 100 − 1.796 × 2.3094 = 100 − 4.1477 = 95.85. A uses t<sub>0.025,11</sub> (two-sided), C uses z<sub>0.05</sub> (forgetting σ is unknown), D is the upper bound. Keywords: "lower" and "one-sided".</p>
<pre><code class="language-python">from math import sqrt
from tk import *

print("Cau 1: tim gia tri toi han, n = 12, 95% hai phia, sigma chua biet")
print("dap an t_0.025,11 =", round(t_ppf(0.975, 11), 3))
print("nhieu A z_0.025 =", round(z_ppf(0.975), 3))
print("nhieu B t_0.025,12 (nu = n) =", round(t_ppf(0.975, 12), 3))
print("nhieu D t_0.05,11 (tra alpha, quen chia doi) =", round(t_ppf(0.95, 11), 3))

print("Cau 2: n = 6, x_bar = 40, s = 3, CI 95% hai phia")
se = 3 / sqrt(6)
for ten, k in (("dap an A t_0.025,5", t_ppf(0.975, 5)), ("nhieu B t_0.025,6 (nu = n)", t_ppf(0.975, 6)), ("nhieu C z_0.025", z_ppf(0.975))):
    print(f"{ten}: k = {k:.3f} CI = ({40 - k * se:.2f}, {40 + k * se:.2f})")
k = t_ppf(0.975, 5)
print(f"nhieu D (quen chia can n): CI = ({40 - k * 3:.2f}, {40 + k * 3:.2f})")

print("Cau 3: n = 10, s = 2.5, do dai toan phan CI 99%")
se = 2.5 / sqrt(10)
k = t_ppf(0.995, 9)
print("SE =", round(se, 4), " t_0.005,9 =", round(k, 3))
print("dap an do dai = 2 * t * SE =", round(2 * k * se, 4))
print("nhieu A nua do dai E =", round(k * se, 4))
print("nhieu B dung z_0.005: do dai =", round(2 * z_ppf(0.995) * se, 4))
print("nhieu C nu = n: t_0.005,10 =", round(t_ppf(0.995, 10), 3), " do dai =", round(2 * t_ppf(0.995, 10) * se, 4))

print("Cau 4: CI 95% = (48.2, 55.8), n = 10: tim s")
xbar = (48.2 + 55.8) / 2
E = (55.8 - 48.2) / 2
print("x_bar =", xbar, " E =", round(E, 4))
print("dap an s = E * sqrt(n) / t_0.025,9 =", round(E * sqrt(10) / t_ppf(0.975, 9), 4))
print("nhieu A dung z: s =", round(E * sqrt(10) / z_ppf(0.975), 4))
print("nhieu B quen sqrt(n): s =", round(E / t_ppf(0.975, 9), 4))
print("nhieu C nu = n: s =", round(E * sqrt(10) / t_ppf(0.975, 10), 4))

print("Cau 5: so sanh t va z cung x_bar, s, n, 95%")
print("nu :", [(nu, round(t_ppf(0.975, nu), 3)) for nu in (2, 5, 9, 29, 99)], " z =", round(z_ppf(0.975), 3))
print("moi t_0.025,nu deu lon hon z_0.025 ?", all(t_ppf(0.975, nu) &gt; z_ppf(0.975) for nu in range(1, 500)))

print("Cau 6: n = 12, x_bar = 100, s = 8, can DUOI tin cay 95% mot phia")
se = 8 / sqrt(12)
print("SE =", round(se, 4))
print("dap an B: 100 - t_0.05,11 * SE =", round(100 - t_ppf(0.95, 11) * se, 4), " (t =", round(t_ppf(0.95, 11), 3), ")")
print("nhieu A dung t_0.025,11:", round(100 - t_ppf(0.975, 11) * se, 4))
print("nhieu C dung z_0.05:", round(100 - z_ppf(0.95) * se, 4))
print("nhieu D la can tren:", round(100 + t_ppf(0.95, 11) * se, 4))</code></pre>
<div class="out">Cau 1: tim gia tri toi han, n = 12, 95% hai phia, sigma chua biet
dap an t_0.025,11 = 2.201
nhieu A z_0.025 = 1.96
nhieu B t_0.025,12 (nu = n) = 2.179
nhieu D t_0.05,11 (tra alpha, quen chia doi) = 1.796
Cau 2: n = 6, x_bar = 40, s = 3, CI 95% hai phia
dap an A t_0.025,5: k = 2.571 CI = (36.85, 43.15)
nhieu B t_0.025,6 (nu = n): k = 2.447 CI = (37.00, 43.00)
nhieu C z_0.025: k = 1.960 CI = (37.60, 42.40)
nhieu D (quen chia can n): CI = (32.29, 47.71)
Cau 3: n = 10, s = 2.5, do dai toan phan CI 99%
SE = 0.7906  t_0.005,9 = 3.25
dap an do dai = 2 * t * SE = 5.1384
nhieu A nua do dai E = 2.5692
nhieu B dung z_0.005: do dai = 4.0727
nhieu C nu = n: t_0.005,10 = 3.169  do dai = 5.0111
Cau 4: CI 95% = (48.2, 55.8), n = 10: tim s
x_bar = 52.0  E = 3.8
dap an s = E * sqrt(n) / t_0.025,9 = 5.312
nhieu A dung z: s = 6.1311
nhieu B quen sqrt(n): s = 1.6798
nhieu C nu = n: s = 5.3931
Cau 5: so sanh t va z cung x_bar, s, n, 95%
nu : [(2, 4.303), (5, 2.571), (9, 2.262), (29, 2.045), (99, 1.984)]  z = 1.96
moi t_0.025,nu deu lon hon z_0.025 ? True
Cau 6: n = 12, x_bar = 100, s = 8, can DUOI tin cay 95% mot phia
SE = 2.3094
dap an B: 100 - t_0.05,11 * SE = 95.8526  (t = 1.796 )
nhieu A dung t_0.025,11: 94.917
nhieu C dung z_0.05: 96.2014
nhieu D la can tren: 104.1474</div>
<p><strong>Quick tips and self-checks:</strong> (1) write ν = n − 1 and α or α/2 before looking at the options; (2) a t interval is always wider than a z interval from the same numbers, so the narrowest option is often the "used z" trap; (3) the centre of the interval is always x̄ = (a + b)/2, so discard options not symmetric about x̄; (4) for small n, E should be about 2 to 3 times SE (multiplier t ≈ 2 to 3); if E is 5 times SE you probably forgot to divide by √n; (5) a one-sided bound is always closer to x̄ than the matching end of a two-sided interval at the same confidence.</p>
<p><strong>Common traps:</strong> ν = n instead of n − 1; z for a small sample; α instead of α/2; forgetting √n; using s² as s; confusing width with half-length; writing "the probability that μ is in the interval is 95%" (wrong, see lesson 7.3).</p>

<h3>At work</h3>
<p>Example (assumed numbers): the cuongthai.com backend team measures 12 requests to the course-list endpoint after tuning a query and gets these times (ms): 212, 187, 195, 240, 176, 203, 221, 190, 198, 209, 183, 230. Only 12 numbers, σ unknown ⇒ a t interval.</p>
<pre><code class="language-python">from math import sqrt
from statistics import mean, stdev
from tk import *

# Assumed numbers: 12 requests to the course-list endpoint of cuongthai.com, unit ms.
ms = [212, 187, 195, 240, 176, 203, 221, 190, 198, 209, 183, 230]
n = len(ms)
xbar, s = mean(ms), stdev(ms)
t = t_ppf(0.975, n - 1)
E = t * s / sqrt(n)
print("n =", n, " x_bar =", round(xbar, 4), " s =", round(s, 4))
print("t_0.025,11 =", round(t, 3), " E =", round(E, 4))
print("CI 95% cho thoi gian TRUNG BINH (ms) = (", round(xbar - E, 2), ",", round(xbar + E, 2), ")")
print("Khoang nay KHONG phai khoang chua 95% so request: min =", min(ms), " max =", max(ms))

print("Lap ke hoach: pilot cho s = 22 ms, muon E &lt;= 5 ms voi 95%. Tim n nho nhat thoa t(n-1) * s / sqrt(n) &lt;= 5")
s0, muc = 22.0, 5.0
n_z = (1.96 * s0 / muc) ** 2
print("buoc tho bang z: n =", round(n_z, 2))
n_t = 2
while t_ppf(0.975, n_t - 1) * s0 / sqrt(n_t) &gt; muc:
    n_t += 1
print("n nho nhat dung t:", n_t, " E =", round(t_ppf(0.975, n_t - 1) * s0 / sqrt(n_t), 4))
print("voi n = n_t - 1:", n_t - 1, " E =", round(t_ppf(0.975, n_t - 2) * s0 / sqrt(n_t - 1), 4))</code></pre>
<div class="out">n = 12  x_bar = 203.6667  s = 19.4858
t_0.025,11 = 2.201  E = 12.3807
CI 95% cho thoi gian TRUNG BINH (ms) = ( 191.29 , 216.05 )
Khoang nay KHONG phai khoang chua 95% so request: min = 176  max = 240
Lap ke hoach: pilot cho s = 22 ms, muon E &lt;= 5 ms voi 95%. Tim n nho nhat thoa t(n-1) * s / sqrt(n) &lt;= 5
buoc tho bang z: n = 74.37
n nho nhat dung t: 77  E = 4.9934
voi n = n_t - 1: 76  E = 5.0272</div>
<p>The report says: "mean 203.67 ms, 95% confidence interval (191.29, 216.05) ms, n = 12". Two things to remember when reporting. (1) This interval is about the true MEAN; it does not say that 95% of requests fall inside it (the data range from 176 to 240, much wider). If your boss asks for p95 (the value that 95% of requests stay under) that is a different problem. (2) Response times are usually right-skewed, so with small n the t interval's true confidence may be below 95% (as in section 8); then use the bootstrap or increase n. Planning: from a pilot sample with s = 22 ms, to get E ≤ 5 ms z gives n ≈ 74.37, but using t (because s is also an estimate) gives n = 77 (E = 4.9934; with n = 76, E = 5.0272, too large). Real tools: Excel <code>CONFIDENCE.T(alpha, standard_dev, size)</code> returns E; <code>T.INV.2T(alpha, deg_freedom)</code> returns t<sub>α/2,ν</sub>; SQL (PostgreSQL) gives <code>AVG</code>, <code>STDDEV_SAMP</code> (sample standard deviation) and <code>COUNT</code>, then you multiply by the t factor.</p>
<div class="callout warn"><strong>Bad-actor corner (a pretty interval from a tiny sample).</strong> Running 3 tests on a dev machine and announcing "optimised, response time stable ± a few ms" is a boast nobody can verify. Ask back: what is n, in what environment, a 95% interval or just a mean? With n = 3 the factor t<sub>0.025,2</sub> = 4.303 shows the "extra room" is more than double the 1.96.</div>

<h3>The interviewer will ask</h3>
<ul>
<li><strong>"Why use the t distribution instead of z when σ is unknown?"</strong> Answer: because s varies between samples, so (x̄ − μ)/(s/√n) has heavier tails than the normal; t gives a bigger multiplier so that the interval still captures μ 95% of the time. For large n, t ≈ z.</li>
<li><strong>"How many degrees of freedom here, and why?"</strong> Answer: n − 1; because the data were used to compute x̄, the n deviations have only n − 1 free ones (they sum to 0).</li>
<li><strong>"With 1000 requests do we still need t?"</strong> Answer: t is still correct (t<sub>0.025,999</sub> ≈ 1.962, almost 1.960); the difference is negligible so z is fine too. What to be careful about with a large sample is independence and biased data, not z versus t.</li>
</ul>

<h3>★ Advanced / beyond the textbook (not examined)</h3>
<p><strong>Three nice facts about the t distribution.</strong> (1) The t distribution with ν = 1 degree of freedom is the Cauchy distribution: the critical point t<sub>0.025,1</sub> = tan(π × 0.475) = 12.7062. (2) The variance of t is ν/(ν − 2) for ν &gt; 2 (larger than 1, exactly the "heavy tails"); for ν = 9 it is 9/7 = 1.2857. (3) A confidence interval and a test are two sides of one coin: the values μ<sub>0</sub> inside the 95% interval are exactly the ones that the two-sided t test at α = 0.05 does NOT reject. The table at the end of the program checks this at the edges of the interval (48.209, 55.791): μ<sub>0</sub> = 48.3 is inside, |t<sub>0</sub>| = 2.208 &lt; 2.262; μ<sub>0</sub> = 48.2 is outside, |t<sub>0</sub>| = 2.267 &gt; 2.262. Lesson <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-4-kiem-dinh-t">8.4</a> teaches the t test.</p>
<pre><code class="language-python">import math
import random
from math import sqrt
from statistics import mean, stdev, variance
from tk import *

print("Phan 1: t voi 1 bac tu do chinh la phan phoi Cauchy: t_0.025,1 = tan(pi * (0.975 - 0.5))")
print("tan(...) =", round(math.tan(math.pi * 0.475), 4), " t_ppf =", round(t_ppf(0.975, 1), 4))

print("Phan 2: phuong sai cua t(nu) la nu / (nu - 2) voi nu &gt; 2. Mo phong n = 10 (nu = 9)")
random.seed(5)
T = []
for _ in range(40000):
    mau = [random.gauss(0, 1) for _ in range(10)]
    T.append(mean(mau) / (stdev(mau) / sqrt(10)))
print("phuong sai mo phong =", round(variance(T), 4), " ly thuyet 9/7 =", round(9 / 7, 4))
T.sort()
print("phan vi 97.5% mo phong =", round(T[int(0.975 * len(T))], 3), " bang t_0.025,9 =", round(t_ppf(0.975, 9), 3))

print("Phan 3: CI va kiem dinh la hai mat cua mot dong xu: n = 10, x_bar = 52, s = 5.3")
n, xbar, s = 10, 52.0, 5.3
se = s / sqrt(n)
tc = t_ppf(0.975, n - 1)
print("CI 95% = (", round(xbar - tc * se, 3), ",", round(xbar + tc * se, 3), ")")
print("mu0    t0       |t0| &gt; t_crit ?   mu0 trong CI?")
for mu0 in (47.0, 48.2, 48.3, 52.0, 55.8, 55.9, 57.0):
    t0 = (xbar - mu0) / se
    print(f"{mu0:5.1f}  {t0:7.3f}  {str(abs(t0) &gt; tc):6s}            {abs(xbar - mu0) &lt;= tc * se}")</code></pre>
<div class="out">Phan 1: t voi 1 bac tu do chinh la phan phoi Cauchy: t_0.025,1 = tan(pi * (0.975 - 0.5))
tan(...) = 12.7062  t_ppf = 12.7062
Phan 2: phuong sai cua t(nu) la nu / (nu - 2) voi nu &gt; 2. Mo phong n = 10 (nu = 9)
phuong sai mo phong = 1.2819  ly thuyet 9/7 = 1.2857
phan vi 97.5% mo phong = 2.267  bang t_0.025,9 = 2.262
Phan 3: CI va kiem dinh la hai mat cua mot dong xu: n = 10, x_bar = 52, s = 5.3
CI 95% = ( 48.209 , 55.791 )
mu0    t0       |t0| &gt; t_crit ?   mu0 trong CI?
 47.0    2.983  True              False
 48.2    2.267  True              False
 48.3    2.208  False             True
 52.0    0.000  False             True
 55.8   -2.267  True              False
 55.9   -2.327  True              False
 57.0   -2.983  True              False</div>
<p>To go deeper: the /courses Statistics &amp; Data Science course, <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-4-khoang-tin-cay">lesson 4.4 — Confidence intervals: what "95%" really means</a>, and <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-3-bootstrap">lesson 4.3 — Bootstrap</a> (confidence intervals without a normality assumption, useful for right-skewed response times); choosing the right test (t-test…) in <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-3-cac-kiem-dinh">lesson 5.3</a>.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>By hand on paper: n = 7, x̄ = 20, s = 2.1. Write ν, t<sub>0.025,ν</sub> (from the table, or 2.447 as given), SE, E and the two ends of the 95% interval.</li>
<li>Predict: if you mistakenly use ν = 7 (t = 2.365), how does E change? And if you use z = 1.96?</li>
<li>Run program 13 in the 🐍 section and compare.</li>
<li>Change n to 28 yourself (keep x̄ = 20, s = 2.1, ν = 27, t<sub>0.025,27</sub> = 2.052). Predict whether E halves exactly, then check with Python.</li>
</ol><p><strong>Done when:</strong> by hand you get ν = 6, t = 2.447, SE = 0.7937, E = 1.9422 and the interval (18.0578, 21.9422); with the mistaken ν = 7, E = 1.8769, with z, E = 1.5557; with n = 28, E = 0.8143 (ratio new E / old E = 0.4193, not 0.5), and you can explain why: n four times larger makes √n twice as large, but t also drops from 2.447 to 2.052, so E falls by more than half.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Student's t distribution</span><span class="v">the distribution of (X̄ − μ)/(S/√n) for a normal population; flatter than z with heavier tails.</span></div>
<div class="kv"><span class="k">degrees of freedom ν</span><span class="v">for one sample: ν = n − 1.</span></div>
<div class="kv"><span class="k">critical value / percentage point</span><span class="v">t<sub>α/2,ν</sub> two-sided, t<sub>α,ν</sub> one-sided; the right-tail area equals α/2 or α.</span></div>
<div class="kv"><span class="k">sample standard deviation s</span><span class="v">√[Σ(x<sub>i</sub> − x̄)²/(n − 1)]; replaces σ when σ is unknown.</span></div>
<div class="kv"><span class="k">estimated standard error</span><span class="v">s/√n.</span></div>
<div class="kv"><span class="k">margin of error / half-length</span><span class="v">E = t<sub>α/2,n−1</sub>·s/√n; the full width = 2E.</span></div>
<div class="kv"><span class="k">heavy tails</span><span class="v">values far from the centre occur more often than under the normal.</span></div>
<div class="kv"><span class="k">one-sided confidence bound</span><span class="v">x̄ − t<sub>α,n−1</sub>s/√n (lower) or x̄ + t<sub>α,n−1</sub>s/√n (upper).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>When σ is unknown we replace it by s; s also varies, so (x̄ − μ)/(s/√n) is no longer z but has a t distribution with n − 1 degrees of freedom (normal population).</li>
<li>t is symmetric about 0 like z but with heavier tails; the larger ν is, the closer t is to z (the last row of the t table is the z row).</li>
<li>The t confidence interval is x̄ ± t<sub>α/2,n−1</sub>·s/√n; one-sided uses t<sub>α,n−1</sub> and only one end.</li>
<li>Table lookup: row ν = n − 1, column α/2 (two-sided) or α (one-sided); the biggest traps are looking up ν = n or column α.</li>
<li>Decision tree: σ given ⇒ z; only s ⇒ t; very large sample ⇒ t ≈ z, use the numbers the question gives.</li>
<li>Using z with a small sample makes a "95%" interval contain μ only about 88% of the time (n = 5); t keeps the true 95%.</li>
</ul>
<p>Next: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-5-ci-ty-le">7.5 — confidence interval for a proportion</a>, <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-6-lab">7.6 — chapter 7 exercises</a> and <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-4-kiem-dinh-t">8.4 — the t test</a>. Practise at the <a href="/exam?course=MAS291">MAS291 exam room</a>.</p>
<a class="link-card" href="https://en.wikipedia.org/wiki/Student%27s_t-distribution" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Student's t-distribution (Wikipedia)</span><span class="lc-sub">Definition, shape by degrees of freedom and a table of critical values of the t distribution.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/William_Sealy_Gosset" target="_blank" rel="noopener">
  <span class="lc-ico">🍺</span>
  <span class="lc-body"><span class="lc-title">William Sealy Gosset (Wikipedia)</span><span class="lc-sub">The man who introduced the t distribution at the Guinness brewery under the pen name "Student".</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Python — statistics module</span><span class="lc-sub">mean and stdev (divides by n − 1), used to get x̄ and s in every program.</span></span>
</a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-4-khoang-tin-cay">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Statistics &amp; Data Science — lesson 4.4</span><span class="lc-sub">Confidence intervals: what "95%" really means, explored in more depth with simulation.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 7 · Bài 7.4 · Montgomery mục 8.2 — Confidence Interval on the Mean of a Normal Distribution, Variance Unknown (khoảng tin cậy cho trung bình khi chưa biết phương sai)</span>
<h2>Khi chưa biết σ ta dùng s, và phải trả giá bằng phân phối t với n − 1 bậc tự do</h2>
<p class="lead">Ở bài 7.3, đề cho sẵn σ. Ngoài đời (và trong rất nhiều câu thi) chỉ có mẫu, nên ta phải lấy s của mẫu thay cho σ. Việc thay này nghe vô hại nhưng làm khoảng tin cậy "hở" hơn: bài này cho bạn thấy vì sao, dạy phân phối t (Student's t distribution), cách tra bảng t theo cột α và hàng ν, công thức x̄ ± t<sub>α/2,n−1</sub>·s/√n, cây quyết định chọn z hay t, và cái bẫy tra nhầm bậc tự do n thay vì n − 1.</p>
<div class="callout ok"><strong>Phần này ứng với:</strong> Montgomery &amp; Runger mục <strong>8.2 Confidence Interval on the Mean of a Normal Distribution, Variance Unknown</strong> (gồm phân phối t và khoảng tin cậy t; số mục con khác nhau chút giữa các bản in). FLM <strong>buổi 35–40</strong> (Ch8 Montgomery), CLO7; trên web chương này đánh số là Chương 7. Cần nhớ từ trước: khoảng tin cậy khi biết σ ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-3-ci-biet-sigma">bài 7.3</a>; độ lệch chuẩn mẫu s (chia n − 1) ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-3-tom-tat-so">bài 5.3</a>; sai số chuẩn và CLT ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-4-clt-di-sau">bài 6.4</a>; bảng tra z/t ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-bieu-do-bang-tra">bài 5.2 (bản cũ)</a>. Bản tóm tắt cũ: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-khoang-tin-cay">bài 7.1</a>. Bài kế tiếp: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-5-ci-ty-le">7.5 — khoảng tin cậy cho tỷ lệ</a>.</div>

<h3>0. Đọc ký hiệu và từ khoá trước khi vào bài</h3>
<p>Mỗi ký hiệu là một câu nói thường. Đọc to từng dòng một lần.</p>
<div class="kv-grid">
<div class="kv"><span class="k">s (đọc "ét thường")</span><span class="v">độ lệch chuẩn của MẪU (sample standard deviation), tính từ dữ liệu đã đo, chia cho n − 1. Là một số cụ thể, khác σ của tổng thể (không biết).</span></div>
<div class="kv"><span class="k">s/√n (đọc "ét chia căn n")</span><span class="v">sai số chuẩn ước lượng (estimated standard error): giống σ/√n nhưng dùng s, vì σ không có.</span></div>
<div class="kv"><span class="k">t (đọc "tê")</span><span class="v">tên của một phân phối hình chuông giống phân phối chuẩn nhưng "bè" hơn. Cũng là tên của con số tra bảng.</span></div>
<div class="kv"><span class="k">ν (chữ Hy Lạp "nuy", đọc "niu")</span><span class="v">số bậc tự do (degrees of freedom). Trong bài này ν = n − 1.</span></div>
<div class="kv"><span class="k">t<sub>α/2,ν</sub> (đọc "t an-pha trên hai, ν")</span><span class="v">giá trị trên trục t có diện tích α/2 ở đuôi PHẢI của phân phối t với ν bậc tự do. Ví dụ t<sub>0.025,9</sub> = 2.262.</span></div>
<div class="kv"><span class="k">∞ (đọc "vô cực"), → (đọc "tiến về")</span><span class="v">"ν → ∞" nghĩa là ν lớn dần mãi, không giới hạn.</span></div>
<div class="kv"><span class="k">≈ (đọc "xấp xỉ")</span><span class="v">gần bằng, chưa chắc đúng từng chữ số.</span></div>
</div>
<p><strong>Từ khoá tiếng Anh trong đề báo hiệu dạng bài:</strong> "<em>σ is unknown</em>", "<em>sample standard deviation s</em>" (độ lệch chuẩn mẫu), "<em>sample variance s² = …</em>" (phương sai mẫu: phải lấy căn để được s) ⇒ dùng t · "<em>σ is known</em>", "<em>population standard deviation</em>", "<em>from previous experience σ = …</em>" ⇒ dùng z (bài 7.3) · "<em>assume the data are normally distributed</em>" (giả sử dữ liệu có phân phối chuẩn) ⇒ lời hứa để dùng t cho mẫu nhỏ · "<em>percentage point</em>" hoặc "<em>critical value</em>" (giá trị tới hạn) ⇒ đề hỏi con số z hoặc t cần tra · "<em>two-sided</em>" (hai phía) ⇒ t<sub>α/2,ν</sub>; "<em>lower / upper confidence bound</em>" (cận dưới / cận trên tin cậy) hoặc "<em>at least / at most</em>" ⇒ một phía, t<sub>α,ν</sub> · "<em>width</em>" hoặc "<em>length</em>" (toàn độ dài = 2E) khác "<em>half-length</em>", "<em>margin of error</em>" (nửa độ dài, E).</p>

<h3>1. Vấn đề: σ không có thì phải dùng s, và s cũng dao động</h3>
<p>Bài 7.3 dựng khoảng từ Z = (X̄ − μ)/(σ/√n). Mẫu số σ/√n là một hằng số biết trước, nên cả sự ngẫu nhiên của Z đến từ X̄. Nhưng nếu đề chỉ cho s thì ta viết (x̄ − μ)/(s/√n). Giờ có HAI thứ ngẫu nhiên: tử số X̄ dao động theo mẫu, và mẫu số S cũng dao động theo mẫu. Mỗi lần lấy mẫu mới bạn được một s khác.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Khi biết σ (bài 7.3)</span><span class="lz-v">Một nguồn bất định: x̄ lệch khỏi μ. Thước đo (σ/√n) cố định, đáng tin.</span></div>
<div class="lz-layer"><span class="lz-k">Khi chỉ có s (bài này)</span><span class="lz-v">Hai nguồn bất định: x̄ lệch khỏi μ, VÀ s lệch khỏi σ. Thước đo cũng đang "rung".</span></div>
<div class="lz-layer"><span class="lz-k">Hệ quả</span><span class="lz-v">Nếu cứ coi s như σ và dùng z thì khoảng quá hẹp, tức tin cậy "danh nghĩa" 95% nhưng thật ra thấp hơn. Phải nới khoảng ra: dùng t.</span></div>
</div>
<p><strong>Liên tưởng đời thường:</strong> bạn đo chiều dài phòng ký túc xá bằng thước, nhưng thước dây này là cái bạn vừa mượn và chưa kiểm chuẩn. Khi biết chắc thước đúng, bạn tin kết quả đo ± một sai số nhỏ. Khi thước cũng có thể sai, bạn phải nói "khoảng này, nhưng chừa rộng hơn một chút". Phân phối t chính là "phần chừa rộng thêm" đã được tính chính xác.</p>
<p>Để THẤY s dao động thế nào, chương trình dưới lấy mẫu từ tổng thể chuẩn có σ = 1 thật, tính s, lặp 20000 lần cho từng cỡ mẫu n.</p>
<pre><code class="language-python">import random
from statistics import stdev

random.seed(291)
lan = 20000
print("Tong the N(0, 1), sigma that = 1. Lay mau n, tinh s, lap 20000 lan")
for n in (3, 5, 10, 30, 100):
    ss = sorted(stdev([random.gauss(0, 1) for _ in range(n)]) for _ in range(lan))
    thap = sum(1 for s in ss if s &lt; 0.7) / lan
    cao = sum(1 for s in ss if s &gt; 1.3) / lan
    print(f"n = {n:3d}: s nho nhat = {ss[0]:.3f}, s lon nhat = {ss[-1]:.3f}, P(s &lt; 0.7) = {thap:.4f}, P(s &gt; 1.3) = {cao:.4f}")</code></pre>
<div class="out">Tong the N(0, 1), sigma that = 1. Lay mau n, tinh s, lap 20000 lan
n =   3: s nho nhat = 0.010, s lon nhat = 3.065, P(s &lt; 0.7) = 0.3841, P(s &gt; 1.3) = 0.1875
n =   5: s nho nhat = 0.087, s lon nhat = 2.417, P(s &lt; 0.7) = 0.2572, P(s &gt; 1.3) = 0.1532
n =  10: s nho nhat = 0.303, s lon nhat = 2.005, P(s &lt; 0.7) = 0.1132, P(s &gt; 1.3) = 0.0906
n =  30: s nho nhat = 0.501, s lon nhat = 1.571, P(s &lt; 0.7) = 0.0101, P(s &gt; 1.3) = 0.0119
n = 100: s nho nhat = 0.751, s lon nhat = 1.282, P(s &lt; 0.7) = 0.0000, P(s &gt; 1.3) = 0.0000</div>
<p>Với n = 5, cứ khoảng một phần tư số mẫu có s &lt; 0.7 (đánh giá thấp σ tới hơn 30%) và khoảng 15% mẫu có s &gt; 1.3. Với n = 100, s luôn nằm gọn trong khoảng 0.75 đến 1.28. Kết luận: <strong>n càng nhỏ, s càng "rung"</strong>, nên càng cần phần chừa rộng thêm. Khi n lớn, s gần như đúng bằng σ và phần chừa rộng tự biến mất (đây là lý do ν lớn thì t tiến về z).</p>
<div class="callout ok"><strong>Chút lịch sử.</strong> Người đặt vấn đề này là William Sealy Gosset, làm việc ở nhà máy bia Guinness. Ông công bố phân phối t năm 1908 dưới bút danh "Student", vì thế phân phối t còn gọi là "Student's t". Ông cần suy luận từ mẫu rất nhỏ, đúng chỗ mà z không dùng được. (Nguồn: tiểu sử Gosset, xem thẻ Wikipedia cuối bài.)</div>

<h3>2. Phân phối t: z nhưng chia thêm một thừa số "rung"</h3>
<p>Giả sử mẫu ngẫu nhiên X<sub>1</sub>, …, X<sub>n</sub> lấy từ tổng thể có phân phối chuẩn với trung bình μ (σ không biết). Montgomery chứng minh đại lượng sau có phân phối t với n − 1 bậc tự do:</p>
<div class="formula"><span class="lbl">Thống kê t (khi tổng thể chuẩn)</span>T = (X̄ − μ) / (S/√n) &nbsp;có phân phối t với ν = n − 1 bậc tự do</div>
<div class="kv-grid">
<div class="kv"><span class="k">X̄, S</span><span class="v">trung bình mẫu và độ lệch chuẩn mẫu (viết hoa vì còn ngẫu nhiên trước khi lấy mẫu).</span></div>
<div class="kv"><span class="k">μ</span><span class="v">trung bình thật của tổng thể (không biết, cần ước lượng).</span></div>
<div class="kv"><span class="k">n − 1</span><span class="v">bậc tự do ν (xem mục 3). Mỗi n khác nhau cho một đường cong t khác nhau.</span></div>
</div>
<p><strong>Điều kiện:</strong> tổng thể chuẩn (hoặc xấp xỉ chuẩn); mẫu ngẫu nhiên, quan sát độc lập. Với n nhỏ, điều kiện "chuẩn" là bắt buộc; với n lớn, CLT giúp khoảng t vẫn dùng được trong thực tế.</p>
<p><strong>Trực giác — viết lại T thành "z chia một thừa số":</strong> chia cả tử và mẫu cho σ, ta có T = [(X̄ − μ)/(σ/√n)] / (S/σ) = Z / (S/σ). Tử số chính là z của bài 7.3. Mẫu số S/σ là "tỉ số giữa s đo được và σ thật", luôn xoay quanh 1. Khi S/σ = 1 thì T = Z. Khi mẫu may mắn cho s nhỏ (S/σ &lt; 1) thì T bị phóng to, vì chia cho số nhỏ. Những lần "s nhỏ" này làm xuất hiện các giá trị T lớn hơn nhiều so với Z, tức là phân phối t có <strong>đuôi dày hơn</strong>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Z của bài 7.3</span><span class="lz-d">Z = (X̄ − μ)/(σ/√n) ~ N(0, 1). Cần σ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Thay σ bằng s</span><span class="lz-d">T = (X̄ − μ)/(S/√n) = Z / (S/σ). Thêm thừa số S/σ đang rung.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đuôi dày hơn</span><span class="lz-d">Những lần S nhỏ làm T lớn: phân phối t bè hơn chuẩn, đuôi dày hơn.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Mức bè phụ thuộc n</span><span class="lz-d">n nhỏ thì S rung mạnh nên t bè nhiều; n lớn thì S ≈ σ nên t ≈ z.</span></div>
</div>
<p>Chương trình dưới in mật độ (độ cao đường cong) của z và của t với ν = 30, 5, 2; diện tích đuôi phải P(T &gt; 2); và vẽ bằng ký tự (mỗi # là 0.01 mật độ).</p>
<pre><code class="language-python">import math
from tk import *

def t_pdf(x, nu):
    c = math.exp(math.lgamma((nu + 1) / 2) - math.lgamma(nu / 2)) / math.sqrt(nu * math.pi)
    return c * (1 + x * x / nu) ** (-(nu + 1) / 2)

def z_pdf(x):
    return math.exp(-x * x / 2) / math.sqrt(2 * math.pi)

print("Phan 1: mat do (do cao duong cong) tai x")
print("   x     z      t(30)   t(5)    t(2)")
for x in (0, 1, 2, 3, 4):
    print(f"{x:4.1f}  {z_pdf(x):.4f}  {t_pdf(x, 30):.4f}  {t_pdf(x, 5):.4f}  {t_pdf(x, 2):.4f}")

print("Phan 2: dien tich duoi phai P(T &gt; 2)")
print("z       :", round(1 - z_cdf(2), 4))
for nu in (30, 10, 5, 2):
    print(f"t({nu:2d})  :", round(1 - t_cdf(2, nu), 4))

print("Phan 3: ve bang ky tu (moi # = 0.01 mat do), x tu 0 den 4")
for x in (0, 1, 2, 3, 4):
    print(f"x = {x}  z    " + "#" * round(z_pdf(x) * 100))
    print(f"x = {x}  t(2) " + "#" * round(t_pdf(x, 2) * 100))</code></pre>
<div class="out">Phan 1: mat do (do cao duong cong) tai x
   x     z      t(30)   t(5)    t(2)
 0.0  0.3989  0.3956  0.3796  0.3536
 1.0  0.2420  0.2380  0.2197  0.1925
 2.0  0.0540  0.0569  0.0651  0.0680
 3.0  0.0044  0.0068  0.0173  0.0274
 4.0  0.0001  0.0005  0.0051  0.0131
Phan 2: dien tich duoi phai P(T &gt; 2)
z       : 0.0228
t(30)  : 0.0273
t(10)  : 0.0367
t( 5)  : 0.051
t( 2)  : 0.0918
Phan 3: ve bang ky tu (moi # = 0.01 mat do), x tu 0 den 4
x = 0  z    ########################################
x = 0  t(2) ###################################
x = 1  z    ########################
x = 1  t(2) ###################
x = 2  z    #####
x = 2  t(2) #######
x = 3  z    
x = 3  t(2) ###
x = 4  z    
x = 4  t(2) #</div>
<p>Đọc kết quả: ở giữa (x = 0) đường cong t thấp hơn z (0.3536 so với 0.3989 khi ν = 2), tức "đỉnh thấp, thân bè". Ở xa (x = 3) đường cong t cao hơn z nhiều (0.0274 so với 0.0044): <strong>đuôi dày</strong>. Diện tích phải P(T &gt; 2) là 0.0228 với z, nhưng 0.0510 với t(5) và 0.0918 với t(2): nghĩa là với mẫu nhỏ, giá trị "xa tâm 2 đơn vị" xảy ra thường hơn z cho thấy. Và t(30) (0.0273) đã rất gần z (0.0228).</p>
<table>
<thead><tr><th></th><th>Phân phối chuẩn z</th><th>Phân phối t (ν bậc tự do)</th></tr></thead>
<tbody>
<tr><td>Hình dạng</td><td>chuông đối xứng quanh 0</td><td>chuông đối xứng quanh 0, thấp ở giữa, đuôi dày hơn</td></tr>
<tr><td>Số tham số</td><td>không có (đã chuẩn tắc)</td><td>một tham số: ν = n − 1</td></tr>
<tr><td>Điểm tới hạn 95% hai phía</td><td>1.960 (cố định)</td><td>lớn hơn 1.960, giảm dần khi ν tăng (4.303 khi ν = 2; 2.262 khi ν = 9)</td></tr>
<tr><td>ν → ∞</td><td>không đổi</td><td>trở thành phân phối chuẩn z</td></tr>
</tbody>
</table>

<h3>3. Bậc tự do ν = n − 1: vì sao "trừ 1"</h3>
<p>Bậc tự do (degrees of freedom) là số giá trị trong mẫu còn được "tự do" thay đổi sau khi ta đã dùng một ràng buộc. Để tính s, ta phải dùng x̄ trước. Khi đã biết x̄, n độ lệch (x<sub>i</sub> − x̄) luôn cộng lại bằng 0, nên chỉ n − 1 độ lệch là tự do; độ lệch cuối cùng bị khoá.</p>
<p><strong>Ví dụ nhỏ:</strong> ba số có trung bình bằng 10. Hai số đầu bạn chọn tự do, ví dụ 8 và 14; số thứ ba bị ép là 30 − 8 − 14 = 8. Ba số nhưng chỉ hai số tự do, nên bậc tự do là 3 − 1 = 2. Đây cũng là lý do s dùng mẫu số n − 1 chứ không phải n (bài 5.3).</p>
<div class="callout ok"><strong>Nếu… thì sao?</strong> Nếu ta biết trước μ (không cần ước lượng x̄) thì không mất bậc tự do nào; nhưng trong bài toán này μ chính là cái cần tìm, nên luôn ν = n − 1. Đề hỏi "degrees of freedom" của khoảng t cho một mẫu cỡ n: đáp số là n − 1.</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tra bậc tự do n thay vì n − 1.</strong> Mẫu 10 quan sát thì ν = 9, tra hàng 9 (t<sub>0.025,9</sub> = 2.262), không phải hàng 10 (2.228). Sai một hàng làm khoảng hẹp đi một chút, và đề thi luôn cho kèm nhiễu "dùng ν = n" ngay trong phương án. Cách tránh: viết ngay dòng "ν = n − 1 = …" trước khi tra bảng. Mục 9 có chương trình đo thiệt hại.</p></div>

<h3>4. Tra bảng t: cột là α (đuôi phải), hàng là ν</h3>
<p>Bảng t của Montgomery xếp theo hàng ν = 1, 2, 3, … và cột α = 0.40, 0.25, 0.10, 0.05, 0.025, 0.01, 0.005, … Mỗi ô là con số t<sub>α,ν</sub>: điểm có diện tích α ở đuôi phải. Hàng cuối (ν = ∞) chính là hàng z. Nhờ vậy bảng t cũng chứa bảng z.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tính ν</span><span class="lz-d">ν = n − 1.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tính α</span><span class="lz-d">α = 1 − độ tin cậy (95% ⇒ 0.05). Hai phía thì lấy α/2 = 0.025; một phía thì dùng nguyên α.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Tìm ô</span><span class="lz-d">Đi xuống hàng ν, sang cột α (hoặc α/2): đọc t.</span></div>
</div>
<p>Bảng thu gọn (giá trị lấy từ chương trình dưới, đã khớp bảng tra Montgomery tới 3 chữ số):</p>
<table>
<thead><tr><th>ν</th><th>t<sub>0.05,ν</sub></th><th>t<sub>0.025,ν</sub></th><th>t<sub>0.005,ν</sub></th></tr></thead>
<tbody>
<tr><td>4</td><td>2.132</td><td>2.776</td><td>4.604</td></tr>
<tr><td>9</td><td>1.833</td><td>2.262</td><td>3.250</td></tr>
<tr><td>14</td><td>1.761</td><td>2.145</td><td>2.977</td></tr>
<tr><td>29</td><td>1.699</td><td>2.045</td><td>2.756</td></tr>
<tr><td>∞ (hàng z)</td><td>1.645</td><td>1.960</td><td>2.576</td></tr>
</tbody>
</table>
<pre><code class="language-python">from tk import *

print("Phan 1: bang t_{alpha, nu} (cot = alpha o duoi PHAI, hang = nu bac tu do)")
alphas = (0.10, 0.05, 0.025, 0.01, 0.005)
print("  nu   " + "  ".join(f"a={a:&lt;6}" for a in alphas))
for nu in (1, 2, 3, 4, 5, 9, 11, 14, 17, 19, 24, 29, 60, 120):
    row = "  ".join(f"{t_ppf(1 - a, nu):8.3f}" for a in alphas)
    print(f"{nu:4d}  {row}")
row = "  ".join(f"{z_ppf(1 - a):8.3f}" for a in alphas)
print(f" z    {row}")

print("Phan 2: doc bang - mot so o hay gap")
for a, nu in ((0.025, 9), (0.005, 9), (0.05, 11), (0.025, 5), (0.025, 17)):
    print(f"t_{a},{nu} = {t_ppf(1 - a, nu):.3f}")

print("Phan 3: n tang thi t tien ve z (hai phia 95%, alpha/2 = 0.025)")
print("z_0.025 =", round(z_ppf(0.975), 4))
for nu in (2, 4, 9, 19, 29, 59, 99, 999):
    t = t_ppf(0.975, nu)
    print(f"nu = {nu:4d}: t = {t:.4f}  chenh voi z = {t - z_ppf(0.975):.4f}")</code></pre>
<div class="out">Phan 1: bang t_{alpha, nu} (cot = alpha o duoi PHAI, hang = nu bac tu do)
  nu   a=0.1     a=0.05    a=0.025   a=0.01    a=0.005 
   1     3.078     6.314    12.706    31.821    63.657
   2     1.886     2.920     4.303     6.965     9.925
   3     1.638     2.353     3.182     4.541     5.841
   4     1.533     2.132     2.776     3.747     4.604
   5     1.476     2.015     2.571     3.365     4.032
   9     1.383     1.833     2.262     2.821     3.250
  11     1.363     1.796     2.201     2.718     3.106
  14     1.345     1.761     2.145     2.624     2.977
  17     1.333     1.740     2.110     2.567     2.898
  19     1.328     1.729     2.093     2.539     2.861
  24     1.318     1.711     2.064     2.492     2.797
  29     1.311     1.699     2.045     2.462     2.756
  60     1.296     1.671     2.000     2.390     2.660
 120     1.289     1.658     1.980     2.358     2.617
 z       1.282     1.645     1.960     2.326     2.576
Phan 2: doc bang - mot so o hay gap
t_0.025,9 = 2.262
t_0.005,9 = 3.250
t_0.05,11 = 1.796
t_0.025,5 = 2.571
t_0.025,17 = 2.110
Phan 3: n tang thi t tien ve z (hai phia 95%, alpha/2 = 0.025)
z_0.025 = 1.96
nu =    2: t = 4.3027  chenh voi z = 2.3427
nu =    4: t = 2.7764  chenh voi z = 0.8165
nu =    9: t = 2.2622  chenh voi z = 0.3022
nu =   19: t = 2.0930  chenh voi z = 0.1331
nu =   29: t = 2.0452  chenh voi z = 0.0853
nu =   59: t = 2.0010  chenh voi z = 0.0410
nu =   99: t = 1.9842  chenh voi z = 0.0243
nu =  999: t = 1.9623  chenh voi z = 0.0024</div>
<p>Ba điều đáng nhìn trong bảng. (1) Mỗi cột giảm dần theo ν và tiến về giá trị z ở hàng cuối. (2) Mỗi hàng tăng dần khi α giảm (tin cậy cao hơn thì phải mở rộng hơn). (3) ν nhỏ thì t rất lớn: với ν = 2, t<sub>0.025,2</sub> = 4.303, gấp hơn hai lần z = 1.960; hai quan sát thì không thể chắc chắn như hàng trăm quan sát.</p>
<p><strong>Mẹo tra:</strong> đề thi thật thường cho sẵn trong câu hỏi dòng kiểu "Let t<sub>0.025,9</sub> = 2.26; t<sub>0.05,9</sub> = 1.83" (làm tròn 2 chữ số). Bạn chỉ cần chọn đúng cái phù hợp: đúng ν = n − 1 và đúng α/2 (hai phía) hoặc α (một phía). Nếu ν của bạn không có hàng trong bảng (ví dụ ν = 35), cách thận trọng là dùng hàng gần nhất nhỏ hơn (t lớn hơn một chút, khoảng rộng hơn một chút).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tra α thay vì α/2.</strong> Giống bài 7.3: hai phía 95% thì α = 0.05 nhưng tra cột 0.025. Với ν = 9, nhầm sẽ lấy 1.833 thay vì 2.262, và khoảng bị hẹp quá. Quy tắc nhớ không đổi: hai phía ⇒ chia đôi α; một phía ⇒ nguyên α.</p></div>

<h3>5. Công thức khoảng tin cậy t</h3>
<p>Dựng giống hệt bài 7.3 (xem lại các bước ở đó), chỉ đổi z thành t và σ thành s:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Thống kê T</span><span class="lz-d">T = (X̄ − μ)/(S/√n) có phân phối t với n − 1 bậc tự do.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Vùng giữa</span><span class="lz-d">P(−t<sub>α/2,n−1</sub> ≤ T ≤ t<sub>α/2,n−1</sub>) = 1 − α.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Viết lại</span><span class="lz-d">|X̄ − μ| ≤ t<sub>α/2,n−1</sub>·S/√n với xác suất 1 − α.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đảo vai</span><span class="lz-d">μ nằm trong (x̄ − E, x̄ + E), với E = t<sub>α/2,n−1</sub>·s/√n.</span></div>
</div>
<div class="formula"><span class="lbl">Khoảng tin cậy hai phía 100(1 − α)% cho μ, σ chưa biết</span>x̄ − t<sub>α/2,n−1</sub> · s/√n ≤ μ ≤ x̄ + t<sub>α/2,n−1</sub> · s/√n<br>hay gọn: x̄ ± E, với E = t<sub>α/2,n−1</sub> · s/√n</div>
<div class="formula"><span class="lbl">Cận tin cậy một phía (one-sided confidence bound)</span>cận dưới: l = x̄ − t<sub>α,n−1</sub> · s/√n &nbsp;&nbsp;|&nbsp;&nbsp; cận trên: u = x̄ + t<sub>α,n−1</sub> · s/√n</div>
<div class="kv-grid">
<div class="kv"><span class="k">x̄</span><span class="v">trung bình mẫu (tâm của khoảng).</span></div>
<div class="kv"><span class="k">s</span><span class="v">độ lệch chuẩn mẫu = √[ Σ(x<sub>i</sub> − x̄)² / (n − 1) ]. Σ đọc là "xích-ma", nghĩa là cộng hết các số hạng lại. Nếu đề cho s² thì lấy căn.</span></div>
<div class="kv"><span class="k">t<sub>α/2,n−1</sub></span><span class="v">giá trị tới hạn t (mục 4), ν = n − 1.</span></div>
<div class="kv"><span class="k">s/√n</span><span class="v">sai số chuẩn ước lượng.</span></div>
<div class="kv"><span class="k">E</span><span class="v">biên sai số = nửa độ dài; độ dài toàn khoảng = 2E.</span></div>
</div>
<p><strong>Điều kiện dùng:</strong> (1) mẫu ngẫu nhiên, quan sát độc lập; (2) σ chưa biết, chỉ có s; (3) tổng thể chuẩn (hoặc xấp xỉ chuẩn), nhất là khi n nhỏ. <strong>Không dùng khi:</strong> đề cho σ của tổng thể (dùng z, bài 7.3); dữ liệu lệch nặng mà n nhỏ (xem mục 8); dữ liệu không ngẫu nhiên.</p>
<p><strong>Trực giác:</strong> công thức này giống bài 7.3 đến từng chữ, chỉ khác "hệ số nhân" E: thay vì 1.96 cố định, ta nhân một hệ số lớn hơn tuỳ theo n. Ví dụ n = 10: nhân 2.262 thay vì 1.960, tức khoảng rộng thêm khoảng 15%. Đó là cái giá trả vì chưa biết σ. Và vì s thay đổi theo mẫu, độ rộng của khoảng t cũng thay đổi theo mẫu (mục 8), điều không xảy ra ở khoảng z.</p>

<h3>6. Khi nào dùng z, khi nào dùng t: cây quyết định cho đề thi</h3>
<p>Câu hỏi quyết định chỉ có một: <strong>đề có cho σ của tổng thể không?</strong></p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đề cho σ (population standard deviation, "σ is known", "from previous experience σ = …")?</div><div class="lz-nsub">CÓ ⇒ dùng z<sub>α/2</sub> và σ/√n (bài 7.3). Hết cây.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chỉ cho s hoặc s² (sample standard deviation / variance), hoặc cho dữ liệu thô để tự tính s?</div><div class="lz-nsub">CÓ ⇒ σ chưa biết ⇒ đi tiếp bước 3. (Nếu đề cho s² thì s = √s².)</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Đề có dữ kiện t (vd "Let t<sub>0.025,9</sub> = 2.262") hoặc ghi "assume normal"?</div><div class="lz-nsub">CÓ ⇒ dùng t<sub>α/2,n−1</sub> và s/√n (bài này). Phương án nhiễu thường là z hoặc ν = n.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Đề chỉ cho giá trị z và n rất lớn (hàng trăm)?</div><div class="lz-nsub">Khi đó t ≈ z (mục 2), nhiều giáo trình cho thay σ bằng s và dùng z. Cứ dùng đúng con số đề cung cấp.</div></div></div>
</div>
<table>
<thead><tr><th>Tình huống</th><th>σ</th><th>n</th><th>Dùng</th><th>Công thức</th></tr></thead>
<tbody>
<tr><td>Hệ thống đo đã hiệu chuẩn, σ công bố</td><td>biết</td><td>bất kỳ (tổng thể chuẩn)</td><td>z<sub>α/2</sub></td><td>x̄ ± z·σ/√n</td></tr>
<tr><td>10 phép đo, chỉ có s, dữ liệu xấp xỉ chuẩn</td><td>chưa biết</td><td>nhỏ</td><td>t<sub>α/2,n−1</sub></td><td>x̄ ± t·s/√n</td></tr>
<tr><td>200 request, chỉ có s</td><td>chưa biết</td><td>rất lớn</td><td>t (hoặc z nếu đề chỉ cho z)</td><td>x̄ ± t·s/√n ≈ x̄ ± z·s/√n</td></tr>
</tbody>
</table>
<p>Ba tình huống được tính bằng chương trình sau: A (σ chưa biết, n = 12), B (σ = 4 biết, n = 12), C (σ chưa biết, n = 100). Chú ý A và B có CÙNG số 30, 4, 12 nhưng khác khoảng, chỉ vì chữ "4" là s hay σ.</p>
<pre><code class="language-python">from math import sqrt
from tk import *

def ci(xbar, spread, n, conf, dung_t):
    a = 1 - conf
    if dung_t:
        k = t_ppf(1 - a / 2, n - 1)
    else:
        k = z_ppf(1 - a / 2)
    E = k * spread / sqrt(n)
    return k, E, xbar - E, xbar + E

print("Tinh huong A: n = 12, x_bar = 30, s = 4 (sigma chua biet), 95%")
k, E, lo, hi = ci(30, 4, 12, 0.95, True)
print(f"  dung t: k = {k:.3f}  CI = ({lo:.4f}, {hi:.4f})   &lt;- cach DUNG")
k, E, lo, hi = ci(30, 4, 12, 0.95, False)
print(f"  dung z: k = {k:.3f}  CI = ({lo:.4f}, {hi:.4f})   &lt;- hep qua, tin cay that &lt; 95%")

print("Tinh huong B: n = 12, x_bar = 30, sigma = 4 (BIET sigma), 95%")
k, E, lo, hi = ci(30, 4, 12, 0.95, False)
print(f"  dung z: k = {k:.3f}  CI = ({lo:.4f}, {hi:.4f})   &lt;- cach DUNG")

print("Tinh huong C: n = 100, x_bar = 30, s = 4 (sigma chua biet), 95%")
k, E, lo, hi = ci(30, 4, 100, 0.95, True)
print(f"  dung t: k = {k:.3f}  CI = ({lo:.4f}, {hi:.4f})")
k, E, lo, hi = ci(30, 4, 100, 0.95, False)
print(f"  dung z: k = {k:.3f}  CI = ({lo:.4f}, {hi:.4f})   &lt;- gan nhu trung nhau")</code></pre>
<div class="out">Tinh huong A: n = 12, x_bar = 30, s = 4 (sigma chua biet), 95%
  dung t: k = 2.201  CI = (27.4585, 32.5415)   &lt;- cach DUNG
  dung z: k = 1.960  CI = (27.7368, 32.2632)   &lt;- hep qua, tin cay that &lt; 95%
Tinh huong B: n = 12, x_bar = 30, sigma = 4 (BIET sigma), 95%
  dung z: k = 1.960  CI = (27.7368, 32.2632)   &lt;- cach DUNG
Tinh huong C: n = 100, x_bar = 30, s = 4 (sigma chua biet), 95%
  dung t: k = 1.984  CI = (29.2063, 30.7937)
  dung z: k = 1.960  CI = (29.2160, 30.7840)   &lt;- gan nhu trung nhau</div>
<p>Cách làm tay: A có ν = 11 nên t<sub>0.025,11</sub> = 2.201, SE = 4/√12 = 1.1547, E = 2.201 × 1.1547 = 2.5415, khoảng (27.4585, 32.5415). B dùng 1.96: E = 1.96 × 1.1547 = 2.2632, khoảng (27.7368, 32.2632). Vậy dùng nhầm z ở tình huống A thì khoảng hẹp hơn (rộng 4.5264 thay vì 5.0830). C với n = 100: t = 1.984 và z = 1.960, khoảng gần như trùng.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy "n = 30 trở lên" là tự động dùng z.</strong> Quy tắc đề thi là nhìn vào σ chứ không nhìn vào n. Đề cho s và cho sẵn giá trị t thì dùng t, kể cả khi n = 40. Dùng z chỉ đúng khi đề cho σ, hoặc khi đề chỉ cung cấp z và n rất lớn.</p></div>

<h3>7. Dùng z thay t với mẫu nhỏ: thiệt hại thật sự là bao nhiêu</h3>
<p>Ta kiểm bằng mô phỏng. Tổng thể chuẩn μ = 100, σ = 15 (ta biết vì tự dựng, nhưng khoảng chỉ được dùng x̄ và s). Mỗi cỡ mẫu n lặp 20000 lần, dựng hai loại khoảng danh nghĩa 95%: (i) x̄ ± 1.96·s/√n ("z với s") và (ii) x̄ ± t<sub>0.025,n−1</sub>·s/√n. Đếm tỉ lệ khoảng chứa μ.</p>
<pre><code class="language-python">import random
from math import sqrt
from statistics import mean, stdev
from tk import *

random.seed(2911)
mu, sigma = 100.0, 15.0
lan = 20000
print("Tong the chuan mu = 100, sigma = 15 (ta biet, nhung CI chi duoc dung x_bar va s). Do tin cay danh nghia 95%.")
print("  n   z-voi-s chua mu   t chua mu")
for n in (3, 5, 10, 30):
    tc = t_ppf(0.975, n - 1)
    dz = dt = 0
    for _ in range(lan):
        mau = [random.gauss(mu, sigma) for _ in range(n)]
        xb, s = mean(mau), stdev(mau)
        se = s / sqrt(n)
        if abs(xb - mu) &lt;= 1.96 * se:
            dz += 1
        if abs(xb - mu) &lt;= tc * se:
            dt += 1
    print(f"{n:3d}      {dz / lan:.4f}         {dt / lan:.4f}")
print("Gia tri ly thuyet cua z-voi-s khi n = 5:", round(t_cdf(1.96, 4) - t_cdf(-1.96, 4), 4))</code></pre>
<div class="out">Tong the chuan mu = 100, sigma = 15 (ta biet, nhung CI chi duoc dung x_bar va s). Do tin cay danh nghia 95%.
  n   z-voi-s chua mu   t chua mu
  3      0.8119         0.9485
  5      0.8766         0.9490
 10      0.9191         0.9496
 30      0.9392         0.9490
Gia tri ly thuyet cua z-voi-s khi n = 5: 0.8784</div>
<p>Kết quả: khoảng t chứa μ khoảng 94.9% số lần ở mọi cỡ mẫu: đúng 95%. Khoảng "z với s" chỉ chứa μ 81.2% (n = 3), 87.7% (n = 5), 91.9% (n = 10), 93.9% (n = 30). Giá trị lý thuyết với n = 5 là P(−1.96 ≤ T ≤ 1.96) = 0.8784 khi T ~ t(4), khớp mô phỏng 0.8766. Đây là lý do t ra đời: <strong>cái cần giữ là "đúng 95% số lần", và t giữ được nó với mọi n</strong>.</p>
<div class="callout warn"><strong>Góc kẻ xấu (khoảng hẹp giả tạo).</strong> Báo cáo khoảng hẹp bằng cách dùng 1.96 với mẫu 5 quan sát nhìn rất đẹp, nhưng độ tin cậy thật chỉ khoảng 88% chứ không phải 95% (mô phỏng mục 7). Người đọc không có cách nào biết nếu báo cáo không ghi n và loại hệ số dùng. Khi đọc báo cáo, hỏi: "n bằng bao nhiêu và hệ số nhân là z hay t?".</div>

<h3>8. Nếu… thì sao: đổi n, đổi tin cậy, đổi mẫu, đổi tổng thể</h3>
<pre><code class="language-python">import random
from math import sqrt
from statistics import mean, stdev
from tk import *

print("Phan 1: n tang, s = 10 giu nguyen, 95%: nua do dai E")
print("  n   t_0.025,n-1     E = t*s/sqrt(n)")
for n in (4, 9, 16, 25, 100):
    t = t_ppf(0.975, n - 1)
    print(f"{n:3d}   {t:8.3f}      {t * 10 / sqrt(n):8.4f}")

print("Phan 2: cung n = 10, s = 4, doi do tin cay")
for conf in (0.90, 0.95, 0.99):
    t = t_ppf(1 - (1 - conf) / 2, 9)
    print(f"{conf:.2f}: t = {t:.3f}  E = {t * 4 / sqrt(10):.4f}")

print("Phan 3: 6 mau cung n = 10 tu cung tong the N(50, 8): do dai khoang t thay doi theo s")
random.seed(7)
t = t_ppf(0.975, 9)
for k in range(1, 7):
    mau = [random.gauss(50, 8) for _ in range(10)]
    xb, s = mean(mau), stdev(mau)
    E = t * s / sqrt(10)
    print(f"mau {k}: x_bar = {xb:6.2f}  s = {s:5.2f}  CI = ({xb - E:6.2f}, {xb + E:6.2f})  do dai = {2 * E:5.2f}")

print("Phan 4: n = 10, tong the LECH (mu): khoang t con dung ~95% khong?")
random.seed(11)
lan = 20000
for ten, gen, mu in (("chuan", lambda: random.gauss(1, 1), 1.0), ("mu(1)", lambda: random.expovariate(1.0), 1.0)):
    dem = 0
    for _ in range(lan):
        mau = [gen() for _ in range(10)]
        if abs(mean(mau) - mu) &lt;= t * stdev(mau) / sqrt(10):
            dem += 1
    print(f"tong the {ten:6s}: ti le chua mu = {dem / lan:.4f}")</code></pre>
<div class="out">Phan 1: n tang, s = 10 giu nguyen, 95%: nua do dai E
  n   t_0.025,n-1     E = t*s/sqrt(n)
  4      3.182       15.9122
  9      2.306        7.6867
 16      2.131        5.3286
 25      2.064        4.1278
100      1.984        1.9842
Phan 2: cung n = 10, s = 4, doi do tin cay
0.90: t = 1.833  E = 2.3187
0.95: t = 2.262  E = 2.8614
0.99: t = 3.250  E = 4.1108
Phan 3: 6 mau cung n = 10 tu cung tong the N(50, 8): do dai khoang t thay doi theo s
mau 1: x_bar =  51.11  s =  5.16  CI = ( 47.42,  54.81)  do dai =  7.39
mau 2: x_bar =  46.79  s =  8.22  CI = ( 40.91,  52.66)  do dai = 11.76
mau 3: x_bar =  52.92  s =  5.86  CI = ( 48.73,  57.11)  do dai =  8.38
mau 4: x_bar =  48.69  s =  5.42  CI = ( 44.81,  52.57)  do dai =  7.76
mau 5: x_bar =  47.18  s =  7.74  CI = ( 41.64,  52.71)  do dai = 11.07
mau 6: x_bar =  51.63  s =  7.50  CI = ( 46.26,  57.00)  do dai = 10.74
Phan 4: n = 10, tong the LECH (mu): khoang t con dung ~95% khong?
tong the chuan : ti le chua mu = 0.9507
tong the mu(1) : ti le chua mu = 0.8989</div>
<ul>
<li><strong>n tăng:</strong> E giảm theo hai đường, vì t<sub>0.025,n−1</sub> giảm (3.182 → 1.984) VÀ √n tăng. Với s = 10: n = 4 cho E = 15.9122, n = 100 cho E = 1.9842.</li>
<li><strong>Tin cậy tăng</strong> (cùng n = 10, s = 4): E từ 2.3187 (90%) lên 2.8614 (95%) lên 4.1108 (99%).</li>
<li><strong>Độ rộng ngẫu nhiên:</strong> với khoảng z, độ dài cố định; với khoảng t, độ dài đổi theo s của mẫu. Sáu mẫu cùng n = 10 cho độ dài từ 7.39 đến 11.76. Do đó cỡ mẫu cần cho E định trước chỉ là ước lượng (cần s từ mẫu thử, mục "Ở công ty").</li>
<li><strong>Tổng thể lệch:</strong> n = 10 mà tổng thể là phân phối mũ (rất lệch), khoảng t "95%" chỉ chứa μ khoảng 89.9% số lần (tổng thể chuẩn thì 95.1%). Với n nhỏ, t cần dữ liệu xấp xỉ chuẩn; kiểm bằng histogram hoặc box plot (bài 5.4–5.5). Với n lớn, CLT cứu vãn.</li>
</ul>

<h3>9. Bẫy ν: đo thiệt hại của việc tra n thay vì n − 1</h3>
<pre><code class="language-python">from math import sqrt
from tk import *

print("Phan 1: t dung (nu = n - 1) va t sai (nu = n), hai phia 95%")
print("  n   nu dung  t dung   nu sai  t sai    chenh")
for n in (4, 6, 10, 16, 25, 61):
    dung = t_ppf(0.975, n - 1)
    sai = t_ppf(0.975, n)
    print(f"{n:3d}   {n - 1:5d}   {dung:.3f}    {n:5d}   {sai:.3f}   {dung - sai:.3f}")

print("Phan 2: anh huong len khoang, n = 6, x_bar = 40, s = 3, 95%")
n, xbar, s = 6, 40.0, 3.0
se = s / sqrt(n)
print("SE =", round(se, 4))
for ten, k in (("nu = 5 (DUNG)", t_ppf(0.975, 5)), ("nu = 6 (sai)", t_ppf(0.975, 6)), ("z = 1.96 (sai)", 1.96)):
    E = k * se
    print(f"{ten:15s} k = {k:.3f}  E = {E:.4f}  CI = ({xbar - E:.4f}, {xbar + E:.4f})")
print("Nham SE bang s (quen chia can n): E =", round(t_ppf(0.975, 5) * s, 4), " CI = (", round(xbar - t_ppf(0.975, 5) * s, 4), ",", round(xbar + t_ppf(0.975, 5) * s, 4), ")")</code></pre>
<div class="out">Phan 1: t dung (nu = n - 1) va t sai (nu = n), hai phia 95%
  n   nu dung  t dung   nu sai  t sai    chenh
  4       3   3.182        4   2.776   0.406
  6       5   2.571        6   2.447   0.124
 10       9   2.262       10   2.228   0.034
 16      15   2.131       16   2.120   0.012
 25      24   2.064       25   2.060   0.004
 61      60   2.000       61   2.000   0.001
Phan 2: anh huong len khoang, n = 6, x_bar = 40, s = 3, 95%
SE = 1.2247
nu = 5 (DUNG)   k = 2.571  E = 3.1483  CI = (36.8517, 43.1483)
nu = 6 (sai)    k = 2.447  E = 2.9968  CI = (37.0032, 42.9968)
z = 1.96 (sai)  k = 1.960  E = 2.4005  CI = (37.5995, 42.4005)
Nham SE bang s (quen chia can n): E = 7.7117  CI = ( 32.2883 , 47.7117 )</div>
<p>Càng nhỏ n, nhầm càng tai hại: n = 4 thì t đúng 3.182, t sai 2.776. Với n = 6, x̄ = 40, s = 3: đáp án đúng là (36.85, 43.15). Nhầm ν = 6 cho (37.00, 43.00), nhầm z cho (37.60, 42.40), quên chia √n (tức nhầm SE = s) cho (32.29, 47.71). Bốn con số này chính là bốn phương án của một câu trắc nghiệm kiểu này: đề thi thích dùng chúng làm nhiễu.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng s thay cho s/√n.</strong> Ở bài 7.3, đáp án nhiễu "dùng σ thay σ/√n". Bài này y hệt: nhầm s với sai số chuẩn s/√n làm khoảng rộng quá. Chốt: E luôn có hệ số nhân (z hoặc t) NHÂN với s/√n, không nhân với s.</p></div>

<h3>✍ Ví dụ tính tay</h3>
<p>Quy trình chung: (1) nhận diện từ khoá (σ chưa biết ⇒ t); (2) tính ν = n − 1; (3) tra t; (4) tính SE = s/√n; (5) tính E = t × SE; (6) viết khoảng; (7) kết luận bằng lời.</p>

<p><strong>Ví dụ 1 (dễ).</strong> Pin của 9 chiếc laptop có thời lượng trung bình x̄ = 7.8 giờ, độ lệch chuẩn mẫu s = 0.6 giờ. Tìm khoảng tin cậy hai phía 95% cho thời lượng pin trung bình của cả dòng máy (giả sử chuẩn).</p>
<ul>
<li>Nhận diện: chỉ có s (σ chưa biết) ⇒ dùng t.</li>
<li>ν = n − 1 = 9 − 1 = 8. α = 0.05, α/2 = 0.025. Tra t<sub>0.025,8</sub> = 2.306.</li>
<li>SE = s/√n = 0.6/√9 = 0.6/3 = 0.2.</li>
<li>E = 2.306 × 0.2 = 0.4612.</li>
<li>Khoảng: 7.8 − 0.4612 = 7.3388; 7.8 + 0.4612 = 8.2612.</li>
</ul>
<p>Kết quả: <strong>(7.3388, 8.2612)</strong> giờ. Kết luận: tin cậy 95% rằng thời lượng pin trung bình thật của dòng máy nằm trong khoảng 7.34 đến 8.26 giờ.</p>
<pre><code class="language-python">from math import sqrt
from tk import *

# De: n = 9 laptop, thoi luong pin trung binh x_bar = 7.8 gio, do lech chuan mau s = 0.6 gio.
n, xbar, s = 9, 7.8, 0.6
conf = 0.95
alpha = 1 - conf
nu = n - 1
t = t_ppf(1 - alpha / 2, nu)
se = s / sqrt(n)
E = t * se
print("Buoc 1: nu = n - 1 =", nu)
print("Buoc 2: t_{alpha/2, nu} = t_0.025,8 =", round(t, 3))
print("Buoc 3: SE = s / sqrt(n) =", round(se, 4))
print("Buoc 4: E = t * SE =", round(E, 4))
print("Buoc 5: CI 95% = (", round(xbar - E, 4), ",", round(xbar + E, 4), ")")
print("Neu dung nham z = 1.96: (", round(xbar - 1.96 * se, 4), ",", round(xbar + 1.96 * se, 4), ")")</code></pre>
<div class="out">Buoc 1: nu = n - 1 = 8
Buoc 2: t_{alpha/2, nu} = t_0.025,8 = 2.306
Buoc 3: SE = s / sqrt(n) = 0.2
Buoc 4: E = t * SE = 0.4612
Buoc 5: CI 95% = ( 7.3388 , 8.2612 )
Neu dung nham z = 1.96: ( 7.408 , 8.192 )</div>
<p>Python in thêm khoảng của cách làm sai (dùng z = 1.96): (7.408, 8.192), hẹp hơn. Số 7.3388 và 8.2612 khớp tính tay vì 2.306 làm tròn 3 chữ số vẫn cho đúng 4 chữ số thập phân ở bài này.</p>

<p><strong>Ví dụ 2 (vừa).</strong> Đo độ dài (mm) của 8 chi tiết: 12.1, 11.8, 12.6, 12.3, 11.9, 12.4, 12.0, 12.5. Tổng thể chuẩn, σ chưa biết. Tìm khoảng tin cậy hai phía 99% cho độ dài trung bình.</p>
<ul>
<li>Nhận diện: dữ liệu thô, σ chưa biết ⇒ tự tính x̄, s rồi dùng t.</li>
<li>x̄ = (12.1 + 11.8 + 12.6 + 12.3 + 11.9 + 12.4 + 12.0 + 12.5)/8 = 97.6/8 = 12.2.</li>
<li>Các độ lệch d = x − 12.2: −0.1, −0.4, +0.4, +0.1, −0.3, +0.2, −0.2, +0.3. Bình phương: 0.01, 0.16, 0.16, 0.01, 0.09, 0.04, 0.04, 0.09. Tổng bình phương lệch = 0.60.</li>
<li>s² = 0.60/(8 − 1) = 0.60/7 = 0.0857; s = √0.0857 = 0.2928.</li>
<li>ν = 7. 99% ⇒ α = 0.01, α/2 = 0.005. Tra t<sub>0.005,7</sub> = 3.499.</li>
<li>SE = 0.2928/√8 = 0.2928/2.8284 = 0.1035. E = 3.499 × 0.1035 = 0.3622.</li>
<li>Khoảng: 12.2 − 0.3622 = 11.8378; 12.2 + 0.3622 = 12.5622.</li>
</ul>
<p>Kết quả: <strong>(11.8378, 12.5622)</strong> mm. Kết luận: tin cậy 99% rằng độ dài trung bình thật nằm giữa 11.84 và 12.56 mm.</p>
<pre><code class="language-python">from math import sqrt
from statistics import mean, stdev
from tk import *

# De: do dai (mm) cua 8 chi tiet; tim CI 99% hai phia cho trung binh (tong the chuan, sigma chua biet).
x = [12.1, 11.8, 12.6, 12.3, 11.9, 12.4, 12.0, 12.5]
n = len(x)
xbar = mean(x)
print("n =", n, " tong =", round(sum(x), 1), " x_bar =", round(xbar, 4))
print("Do lech tung gia tri so voi x_bar va binh phuong:")
tong = 0.0
for v in x:
    d = v - xbar
    tong += d * d
    print(f"  {v:5.1f}  d = {d:7.4f}  d^2 = {d * d:.6f}")
print("Tong binh phuong lech S = ", round(tong, 6))
s2 = tong / (n - 1)
s = sqrt(s2)
print("s^2 = S / (n - 1) =", round(s2, 6), "  s =", round(s, 4), " (stdev cua Python:", round(stdev(x), 4), ")")
nu = n - 1
t = t_ppf(1 - 0.005, nu)
se = s / sqrt(n)
E = t * se
print("nu =", nu, " t_0.005,7 =", round(t, 3), " SE =", round(se, 4), " E =", round(E, 4))
print("CI 99% = (", round(xbar - E, 4), ",", round(xbar + E, 4), ")")</code></pre>
<div class="out">n = 8  tong = 97.6  x_bar = 12.2
Do lech tung gia tri so voi x_bar va binh phuong:
   12.1  d = -0.1000  d^2 = 0.010000
   11.8  d = -0.4000  d^2 = 0.160000
   12.6  d =  0.4000  d^2 = 0.160000
   12.3  d =  0.1000  d^2 = 0.010000
   11.9  d = -0.3000  d^2 = 0.090000
   12.4  d =  0.2000  d^2 = 0.040000
   12.0  d = -0.2000  d^2 = 0.040000
   12.5  d =  0.3000  d^2 = 0.090000
Tong binh phuong lech S =  0.6
s^2 = S / (n - 1) = 0.085714   s = 0.2928  (stdev cua Python: 0.2928 )
nu = 7  t_0.005,7 = 3.499  SE = 0.1035  E = 0.3622
CI 99% = ( 11.8378 , 12.5622 )</div>
<p>Lưu ý hệ số: tin cậy 99% với ν = 7 cần t = 3.499, rất lớn so với z = 2.576. Khoảng rộng vì n chỉ có 8 và tin cậy cao.</p>

<p><strong>Ví dụ 3 (ngang đề FE, nhiều câu hỏi nhỏ).</strong> Đo thời gian phản hồi một API (số giả định) trên 15 request: x̄ = 250 ms, s = 12 ms. Giả sử xấp xỉ chuẩn. (a) Khoảng 90% hai phía. (b) Khoảng 95% hai phía. (c) Cận trên tin cậy 95% một phía. (d) Có thể kết luận trung bình nhỏ hơn 260 ms với tin cậy 95% không? (e) 255 có nằm trong khoảng 95% hai phía không?</p>
<ul>
<li>Chung: ν = 14; SE = 12/√15 = 12/3.8730 = 3.0984.</li>
<li>(a) 90% hai phía ⇒ α/2 = 0.05: t<sub>0.05,14</sub> = 1.761. E = 1.761 × 3.0984 = 5.456 (Python: 5.4572, lệch ở chữ số thứ ba thập phân do tra bảng làm tròn 3 chữ số). Khoảng ≈ <strong>(244.54, 255.46)</strong>.</li>
<li>(b) 95% hai phía ⇒ α/2 = 0.025: t<sub>0.025,14</sub> = 2.145. E = 2.145 × 3.0984 = 6.646. Khoảng ≈ <strong>(243.35, 256.65)</strong>.</li>
<li>(c) Một phía 95% ⇒ α = 0.05 (dùng nguyên): t<sub>0.05,14</sub> = 1.761. u = 250 + 5.456 = <strong>255.46</strong>. Cận trên một phía 95% có cùng t với khoảng hai phía 90%, nên trùng đầu trên của (a).</li>
<li>(d) Cận trên 255.46 &lt; 260 ⇒ <strong>có</strong>, kết luận được trung bình nhỏ hơn 260 ms với tin cậy 95%.</li>
<li>(e) 243.35 ≤ 255 ≤ 256.65 ⇒ <strong>có</strong>, 255 là một giá trị hợp lý (chưa bị dữ liệu bác bỏ).</li>
</ul>
<pre><code class="language-python">from math import sqrt
from tk import *

# De: n = 15 request, thoi gian phan hoi x_bar = 250 ms, s = 12 ms. Tong the xap xi chuan.
n, xbar, s = 15, 250.0, 12.0
nu = n - 1
se = s / sqrt(n)
print("nu =", nu, " SE =", round(se, 4))

t90 = t_ppf(1 - 0.05, nu)
E90 = t90 * se
print("(a) CI 90% hai phia: t_0.05,14 =", round(t90, 3), " E =", round(E90, 4),
      " CI = (", round(xbar - E90, 4), ",", round(xbar + E90, 4), ")")

t95 = t_ppf(1 - 0.025, nu)
E95 = t95 * se
print("(b) CI 95% hai phia: t_0.025,14 =", round(t95, 3), " E =", round(E95, 4),
      " CI = (", round(xbar - E95, 4), ",", round(xbar + E95, 4), ")")

t1 = t_ppf(1 - 0.05, nu)
print("(c) Can tren 95% mot phia: t_0.05,14 =", round(t1, 3), " u =", round(xbar + t1 * se, 4))
print("(d) Co the ket luan mu &lt; 260 ms voi do tin cay 95% khong?")
print("    can tren =", round(xbar + t1 * se, 4), " &lt; 260 ?", xbar + t1 * se &lt; 260)
print("(e) Gia tri 255 co nam trong CI 95% hai phia khong?", xbar - E95 &lt;= 255 &lt;= xbar + E95)</code></pre>
<div class="out">nu = 14  SE = 3.0984
(a) CI 90% hai phia: t_0.05,14 = 1.761  E = 5.4572  CI = ( 244.5428 , 255.4572 )
(b) CI 95% hai phia: t_0.025,14 = 2.145  E = 6.6454  CI = ( 243.3546 , 256.6454 )
(c) Can tren 95% mot phia: t_0.05,14 = 1.761  u = 255.4572
(d) Co the ket luan mu &lt; 260 ms voi do tin cay 95% khong?
    can tren = 255.4572  &lt; 260 ? True
(e) Gia tri 255 co nam trong CI 95% hai phia khong? True</div>
<p>Đề thi thường cho t đã làm tròn (1.76 hoặc 2.15). Nếu dùng 2.15 thì E = 2.15 × 3.0984 = 6.6616 và khoảng (243.34, 256.66): lệch 0.01 so với 243.35; trong trắc nghiệm hãy chọn phương án gần nhất với số tính theo giá trị đề cho.</p>

<p><strong>Ví dụ 4 (tình huống z hay t).</strong> Xem chương trình 07 ở mục 6: cùng x̄ = 30, "4", n = 12, nhưng khi "4" là s thì khoảng 95% là (27.4585, 32.5415), khi "4" là σ thì (27.7368, 32.2632). Khi n = 100 và "4" là s, t = 1.984 và z = 1.960 cho khoảng gần trùng (29.2063, 30.7937) so với (29.2160, 30.7840).</p>

<h3>🐍 Kiểm bằng Python</h3>
<p>Chạy trên máy bạn: lưu mỗi chương trình thành một tệp (ví dụ <code>04-vd1.py</code>), đặt cạnh tệp <code>tk.py</code> của khoá (thư viện nhỏ cung cấp <code>t_ppf</code>, <code>z_ppf</code>; Python chuẩn không có phân phối t), rồi chạy <code>python3 04-vd1.py</code> (Mac) hoặc <code>py 04-vd1.py</code> (Windows). Mô phỏng ở mục 7 dùng <code>random.seed(…)</code> cố định nên ra đúng số trong bài. Trong công việc thật, người ta dùng <code>scipy.stats.t.ppf(0.975, 9)</code> hoặc hàm Excel <code>T.INV.2T(0.05, 9)</code> để ra cùng 2.262.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Dữ liệu</span><span class="lz-d">mean(x), stdev(x) (chia n − 1).</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Hệ số</span><span class="lz-d">t_ppf(1 − α/2, n − 1).</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Biên sai số</span><span class="lz-d">E = t × s/√n.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Khoảng</span><span class="lz-d">(x̄ − E, x̄ + E).</span></div>
</div>
<p>Các chương trình khác đã nằm ở mục tương ứng (bảng t, hình dạng, mô phỏng, bẫy ν, đề thi). Chương trình gói gọn dưới đây làm đủ bốn bước trên cho n = 7, x̄ = 20, s = 2.1, rồi cho thấy hai lỗi hay gặp và điều gì xảy ra khi n tăng lên 28.</p>
<pre><code class="language-python">from math import sqrt
from tk import *

n, xbar, s = 7, 20.0, 2.1
nu = n - 1
t = t_ppf(0.975, nu)
se = s / sqrt(n)
E = t * se
print("nu =", nu, " t_0.025,6 =", round(t, 3))
print("SE =", round(se, 4), " E =", round(E, 4))
print("CI 95% = (", round(xbar - E, 4), ",", round(xbar + E, 4), ")")
print("Neu dung nham nu = 7: t =", round(t_ppf(0.975, 7), 3), " E =", round(t_ppf(0.975, 7) * se, 4))
print("Neu dung nham z = 1.96: E =", round(1.96 * se, 4))

print("Thu doi n thanh 28 (giu x_bar = 20, s = 2.1):")
n2 = 28
t2 = t_ppf(0.975, n2 - 1)
E2 = t2 * s / sqrt(n2)
print("nu =", n2 - 1, " t_0.025,27 =", round(t2, 3), " E =", round(E2, 4), " E moi / E cu =", round(E2 / E, 4))</code></pre>
<div class="out">nu = 6  t_0.025,6 = 2.447
SE = 0.7937  E = 1.9422
CI 95% = ( 18.0578 , 21.9422 )
Neu dung nham nu = 7: t = 2.365  E = 1.8769
Neu dung nham z = 1.96: E = 1.5557
Thu doi n thanh 28 (giu x_bar = 20, s = 2.1):
nu = 27  t_0.025,27 = 2.052  E = 0.8143  E moi / E cu = 0.4193</div>

<h3>🎯 Đề thi hay hỏi</h3>
<p><strong>Các dạng câu của phần này (PT và FE):</strong></p>
<ul>
<li>Hỏi "percentage point" (điểm phần trăm, tức giá trị tới hạn) cần dùng khi dựng khoảng hai phía cho mẫu có cho s: đáp án là một trong t<sub>α/2,n−1</sub>; nhiễu là z, t với ν = n, hoặc t cột α thay vì α/2.</li>
<li>Cho n, x̄, s (hoặc dữ liệu thô) và hệ số t; yêu cầu khoảng tin cậy hai phía 95% hoặc 99%; đáp án là cặp số, nhiễu là dùng z, ν sai, hoặc quên chia √n.</li>
<li>Hỏi độ dài (width) hoặc nửa độ dài (half-length) của khoảng t: nhiễu là nhầm hai thứ này (gấp hai).</li>
<li>Cho khoảng (a, b), n, độ tin cậy; tìm x̄ = (a + b)/2, E = (b − a)/2 hoặc s = E·√n/t.</li>
<li>Cho khoảng rồi hỏi "có thể kết luận trung bình lớn hơn c không": kiểm c nằm trong hay ngoài; nếu nằm trong thì "chưa kết luận được", và đừng viết xác suất 97% hay 95% cho μ.</li>
<li>Câu khái niệm: t so với z (đuôi dày hơn, đối xứng, ν lớn thì tiến về z), bậc tự do của khoảng t là n − 1.</li>
</ul>
<p><strong>Sáu câu luyện (số khác đề thật; đáp án kiểm bằng chương trình 11):</strong></p>
<p><strong>Câu 1.</strong> Dựng khoảng tin cậy hai phía 95% cho μ từ mẫu n = 12, σ chưa biết (có s), tổng thể chuẩn. Điểm phần trăm cần dùng là bao nhiêu? Cho z<sub>0.025</sub> = 1.960; t<sub>0.025,11</sub> = 2.201; t<sub>0.025,12</sub> = 2.179; t<sub>0.05,11</sub> = 1.796.<br>
A. 1.960 &nbsp; B. 2.179 &nbsp; C. 2.201 &nbsp; D. 1.796</p>
<p>Đáp án <strong>C</strong>. ν = 12 − 1 = 11, hai phía nên α/2 = 0.025: t<sub>0.025,11</sub> = 2.201. A là z (quên rằng σ chưa biết), B là ν = n = 12 (quên trừ 1), D là cột 0.05 (quên chia đôi α). Cả ba đều là con số có trong đề nên rất dễ chọn nhầm.</p>
<p><strong>Câu 2.</strong> Một mẫu n = 6 có x̄ = 40 và s = 3. Khoảng tin cậy hai phía 95% cho μ (tổng thể chuẩn). Cho z<sub>0.025</sub> = 1.960; t<sub>0.025,5</sub> = 2.571; t<sub>0.025,6</sub> = 2.447.<br>
A. (36.85, 43.15) &nbsp; B. (37.00, 43.00) &nbsp; C. (37.60, 42.40) &nbsp; D. (32.29, 47.71)</p>
<p>Đáp án <strong>A</strong>. SE = 3/√6 = 1.2247; E = 2.571 × 1.2247 = 3.1488 ≈ 3.15; 40 ± 3.15. B dùng ν = 6 (t = 2.447), C dùng z = 1.960, D quên chia √n (nhân 2.571 với s = 3 thẳng, ra ±7.71). B hấp dẫn nhất vì chỉ lệch 0.15 so với đáp án.</p>
<p><strong>Câu 3.</strong> Một mẫu n = 10 có s = 2.5. Độ dài (width) toàn phần của khoảng tin cậy hai phía 99% cho μ là bao nhiêu? Cho z<sub>0.005</sub> = 2.576; t<sub>0.005,9</sub> = 3.250; t<sub>0.005,10</sub> = 3.169.<br>
A. 2.57 &nbsp; B. 4.07 &nbsp; C. 5.01 &nbsp; D. 5.14</p>
<p>Đáp án <strong>D</strong>. SE = 2.5/√10 = 0.7906; E = 3.250 × 0.7906 = 2.5694; độ dài = 2E = 5.1389 ≈ 5.14. A là nửa độ dài E (quên nhân 2), B dùng z = 2.576 (4.07), C dùng ν = n = 10 (t = 3.169, ra 5.01). Chú ý từ khoá "width" và "99%".</p>
<p><strong>Câu 4.</strong> Khoảng tin cậy hai phía 95% cho μ tính từ mẫu n = 10 là (48.2, 55.8). Độ lệch chuẩn mẫu s xấp xỉ bao nhiêu? Cho z<sub>0.025</sub> = 1.960; t<sub>0.025,9</sub> = 2.262; t<sub>0.025,10</sub> = 2.228.<br>
A. 1.68 &nbsp; B. 5.31 &nbsp; C. 5.39 &nbsp; D. 6.13</p>
<p>Đáp án <strong>B</strong>. E = (55.8 − 48.2)/2 = 3.8; E = t·s/√n ⇒ s = E·√n/t = 3.8 × 3.1623/2.262 = 12.0167/2.262 = 5.3124 ≈ 5.31. A quên √n (3.8/2.262), C dùng ν = 10 (t = 2.228), D dùng z = 1.960. Mẹo: s phải lớn hơn E vì n = 10 (√10 ≈ 3.16 lần, chia t ≈ 2.3).</p>
<p><strong>Câu 5.</strong> Phát biểu nào về phân phối t với ν bậc tự do là ĐÚNG?<br>
A. Phân phối t lệch phải khi ν nhỏ.<br>
B. Với cùng x̄, s, n và độ tin cậy, khoảng tin cậy dùng t hẹp hơn khoảng dùng z.<br>
C. Phân phối t đối xứng quanh 0, đuôi dày hơn phân phối chuẩn, và t<sub>α/2,ν</sub> tiến về z<sub>α/2</sub> khi ν tăng.<br>
D. Hình dạng của phân phối t không phụ thuộc cỡ mẫu n.</p>
<p>Đáp án <strong>C</strong>. A sai: t luôn đối xứng, chỉ đuôi dày hơn. B sai ngược lại: t<sub>0.025,ν</sub> &gt; 1.960 với mọi ν, nên khoảng t rộng hơn (chương trình 11 kiểm với ν từ 1 đến 499). D sai vì ν = n − 1 quyết định hình dạng. A hấp dẫn vì nhiều người nghĩ "mẫu nhỏ thì lệch".</p>
<p><strong>Câu 6.</strong> Một mẫu n = 12 có x̄ = 100 và s = 8. Cận dưới tin cậy 95% (một phía) cho μ là bao nhiêu? Cho z<sub>0.05</sub> = 1.645; t<sub>0.05,11</sub> = 1.796; t<sub>0.025,11</sub> = 2.201.<br>
A. 94.92 &nbsp; B. 95.85 &nbsp; C. 96.20 &nbsp; D. 104.15</p>
<p>Đáp án <strong>B</strong>. Một phía dùng nguyên α = 0.05: SE = 8/√12 = 2.3094; cận dưới = 100 − 1.796 × 2.3094 = 100 − 4.1477 = 95.85. A dùng t<sub>0.025,11</sub> (hai phía), C dùng z<sub>0.05</sub> (quên σ chưa biết), D là cận trên. Từ khoá: "lower" và "one-sided".</p>
<pre><code class="language-python">from math import sqrt
from tk import *

print("Cau 1: tim gia tri toi han, n = 12, 95% hai phia, sigma chua biet")
print("dap an t_0.025,11 =", round(t_ppf(0.975, 11), 3))
print("nhieu A z_0.025 =", round(z_ppf(0.975), 3))
print("nhieu B t_0.025,12 (nu = n) =", round(t_ppf(0.975, 12), 3))
print("nhieu D t_0.05,11 (tra alpha, quen chia doi) =", round(t_ppf(0.95, 11), 3))

print("Cau 2: n = 6, x_bar = 40, s = 3, CI 95% hai phia")
se = 3 / sqrt(6)
for ten, k in (("dap an A t_0.025,5", t_ppf(0.975, 5)), ("nhieu B t_0.025,6 (nu = n)", t_ppf(0.975, 6)), ("nhieu C z_0.025", z_ppf(0.975))):
    print(f"{ten}: k = {k:.3f} CI = ({40 - k * se:.2f}, {40 + k * se:.2f})")
k = t_ppf(0.975, 5)
print(f"nhieu D (quen chia can n): CI = ({40 - k * 3:.2f}, {40 + k * 3:.2f})")

print("Cau 3: n = 10, s = 2.5, do dai toan phan CI 99%")
se = 2.5 / sqrt(10)
k = t_ppf(0.995, 9)
print("SE =", round(se, 4), " t_0.005,9 =", round(k, 3))
print("dap an do dai = 2 * t * SE =", round(2 * k * se, 4))
print("nhieu A nua do dai E =", round(k * se, 4))
print("nhieu B dung z_0.005: do dai =", round(2 * z_ppf(0.995) * se, 4))
print("nhieu C nu = n: t_0.005,10 =", round(t_ppf(0.995, 10), 3), " do dai =", round(2 * t_ppf(0.995, 10) * se, 4))

print("Cau 4: CI 95% = (48.2, 55.8), n = 10: tim s")
xbar = (48.2 + 55.8) / 2
E = (55.8 - 48.2) / 2
print("x_bar =", xbar, " E =", round(E, 4))
print("dap an s = E * sqrt(n) / t_0.025,9 =", round(E * sqrt(10) / t_ppf(0.975, 9), 4))
print("nhieu A dung z: s =", round(E * sqrt(10) / z_ppf(0.975), 4))
print("nhieu B quen sqrt(n): s =", round(E / t_ppf(0.975, 9), 4))
print("nhieu C nu = n: s =", round(E * sqrt(10) / t_ppf(0.975, 10), 4))

print("Cau 5: so sanh t va z cung x_bar, s, n, 95%")
print("nu :", [(nu, round(t_ppf(0.975, nu), 3)) for nu in (2, 5, 9, 29, 99)], " z =", round(z_ppf(0.975), 3))
print("moi t_0.025,nu deu lon hon z_0.025 ?", all(t_ppf(0.975, nu) &gt; z_ppf(0.975) for nu in range(1, 500)))

print("Cau 6: n = 12, x_bar = 100, s = 8, can DUOI tin cay 95% mot phia")
se = 8 / sqrt(12)
print("SE =", round(se, 4))
print("dap an B: 100 - t_0.05,11 * SE =", round(100 - t_ppf(0.95, 11) * se, 4), " (t =", round(t_ppf(0.95, 11), 3), ")")
print("nhieu A dung t_0.025,11:", round(100 - t_ppf(0.975, 11) * se, 4))
print("nhieu C dung z_0.05:", round(100 - z_ppf(0.95) * se, 4))
print("nhieu D la can tren:", round(100 + t_ppf(0.95, 11) * se, 4))</code></pre>
<div class="out">Cau 1: tim gia tri toi han, n = 12, 95% hai phia, sigma chua biet
dap an t_0.025,11 = 2.201
nhieu A z_0.025 = 1.96
nhieu B t_0.025,12 (nu = n) = 2.179
nhieu D t_0.05,11 (tra alpha, quen chia doi) = 1.796
Cau 2: n = 6, x_bar = 40, s = 3, CI 95% hai phia
dap an A t_0.025,5: k = 2.571 CI = (36.85, 43.15)
nhieu B t_0.025,6 (nu = n): k = 2.447 CI = (37.00, 43.00)
nhieu C z_0.025: k = 1.960 CI = (37.60, 42.40)
nhieu D (quen chia can n): CI = (32.29, 47.71)
Cau 3: n = 10, s = 2.5, do dai toan phan CI 99%
SE = 0.7906  t_0.005,9 = 3.25
dap an do dai = 2 * t * SE = 5.1384
nhieu A nua do dai E = 2.5692
nhieu B dung z_0.005: do dai = 4.0727
nhieu C nu = n: t_0.005,10 = 3.169  do dai = 5.0111
Cau 4: CI 95% = (48.2, 55.8), n = 10: tim s
x_bar = 52.0  E = 3.8
dap an s = E * sqrt(n) / t_0.025,9 = 5.312
nhieu A dung z: s = 6.1311
nhieu B quen sqrt(n): s = 1.6798
nhieu C nu = n: s = 5.3931
Cau 5: so sanh t va z cung x_bar, s, n, 95%
nu : [(2, 4.303), (5, 2.571), (9, 2.262), (29, 2.045), (99, 1.984)]  z = 1.96
moi t_0.025,nu deu lon hon z_0.025 ? True
Cau 6: n = 12, x_bar = 100, s = 8, can DUOI tin cay 95% mot phia
SE = 2.3094
dap an B: 100 - t_0.05,11 * SE = 95.8526  (t = 1.796 )
nhieu A dung t_0.025,11: 94.917
nhieu C dung z_0.05: 96.2014
nhieu D la can tren: 104.1474</div>
<p><strong>Mẹo làm nhanh và tự kiểm:</strong> (1) viết ngay ν = n − 1 và α hoặc α/2 trước khi nhìn phương án; (2) khoảng t luôn rộng hơn khoảng z cùng số liệu, nên phương án hẹp nhất thường là bẫy "dùng z"; (3) tâm khoảng luôn là x̄ = (a + b)/2, nếu phương án không đối xứng quanh x̄ thì loại; (4) E phải khoảng 2 đến 3 lần SE với n nhỏ (hệ số t ≈ 2 đến 3), nếu E lớn gấp 5 lần SE thì có lẽ bạn quên chia √n; (5) cận một phía luôn gần x̄ hơn đầu hai phía cùng mức tin cậy.</p>
<p><strong>Bẫy hay sai:</strong> ν = n thay vì n − 1; dùng z cho mẫu nhỏ; tra α thay vì α/2; quên √n; lấy s² làm s; nhầm width với half-length; viết "xác suất 95% μ nằm trong khoảng" (sai, xem bài 7.3).</p>

<h3>Ở công ty làm thế nào</h3>
<p>Ví dụ (số giả định): đội backend của cuongthai.com đo 12 request đến endpoint danh sách khoá học sau khi sửa một truy vấn, được các thời gian (ms): 212, 187, 195, 240, 176, 203, 221, 190, 198, 209, 183, 230. Chỉ có 12 số, σ chưa biết ⇒ khoảng t.</p>
<pre><code class="language-python">from math import sqrt
from statistics import mean, stdev
from tk import *

# So gia dinh: 12 request den endpoint "danh sach khoa hoc" cua cuongthai.com, don vi ms.
ms = [212, 187, 195, 240, 176, 203, 221, 190, 198, 209, 183, 230]
n = len(ms)
xbar, s = mean(ms), stdev(ms)
t = t_ppf(0.975, n - 1)
E = t * s / sqrt(n)
print("n =", n, " x_bar =", round(xbar, 4), " s =", round(s, 4))
print("t_0.025,11 =", round(t, 3), " E =", round(E, 4))
print("CI 95% cho thoi gian TRUNG BINH (ms) = (", round(xbar - E, 2), ",", round(xbar + E, 2), ")")
print("Khoang nay KHONG phai khoang chua 95% so request: min =", min(ms), " max =", max(ms))

print("Lap ke hoach: pilot cho s = 22 ms, muon E &lt;= 5 ms voi 95%. Tim n nho nhat thoa t(n-1) * s / sqrt(n) &lt;= 5")
s0, muc = 22.0, 5.0
n_z = (1.96 * s0 / muc) ** 2
print("buoc tho bang z: n =", round(n_z, 2))
n_t = 2
while t_ppf(0.975, n_t - 1) * s0 / sqrt(n_t) &gt; muc:
    n_t += 1
print("n nho nhat dung t:", n_t, " E =", round(t_ppf(0.975, n_t - 1) * s0 / sqrt(n_t), 4))
print("voi n = n_t - 1:", n_t - 1, " E =", round(t_ppf(0.975, n_t - 2) * s0 / sqrt(n_t - 1), 4))</code></pre>
<div class="out">n = 12  x_bar = 203.6667  s = 19.4858
t_0.025,11 = 2.201  E = 12.3807
CI 95% cho thoi gian TRUNG BINH (ms) = ( 191.29 , 216.05 )
Khoang nay KHONG phai khoang chua 95% so request: min = 176  max = 240
Lap ke hoach: pilot cho s = 22 ms, muon E &lt;= 5 ms voi 95%. Tim n nho nhat thoa t(n-1) * s / sqrt(n) &lt;= 5
buoc tho bang z: n = 74.37
n nho nhat dung t: 77  E = 4.9934
voi n = n_t - 1: 76  E = 5.0272</div>
<p>Báo cáo ghi: "trung bình 203.67 ms, khoảng tin cậy 95% là (191.29, 216.05) ms, n = 12". Hai điều cần nhớ khi báo cáo. (1) Khoảng này nói về TRUNG BÌNH thật, không nói rằng 95% request nằm trong đó (dữ liệu từ 176 đến 240, rộng hơn nhiều). Nếu sếp hỏi p95 (95% request chậm nhất không vượt quá giá trị nào) thì đó là bài toán khác. (2) Thời gian phản hồi thường lệch phải, nên với n nhỏ khoảng t có thể tin cậy thật thấp hơn 95% (như mục 8); khi đó dùng bootstrap hoặc tăng n. Phần lập kế hoạch: từ mẫu thử có s = 22 ms, muốn E ≤ 5 ms thì dùng z ra n ≈ 74.37, nhưng dùng t (vì s cũng là ước lượng) cho n = 77 (E = 4.9934; với n = 76 thì E = 5.0272, vượt). Công cụ thật: Excel <code>CONFIDENCE.T(alpha, standard_dev, size)</code> trả về E; <code>T.INV.2T(alpha, deg_freedom)</code> trả về t<sub>α/2,ν</sub>; SQL (PostgreSQL) lấy <code>AVG</code>, <code>STDDEV_SAMP</code> (độ lệch chuẩn mẫu) và <code>COUNT</code> rồi nhân hệ số t.</p>
<div class="callout warn"><strong>Góc kẻ xấu (khoảng đẹp từ mẫu nhỏ).</strong> Chạy thử 3 lần trên máy dev rồi báo "tối ưu xong, thời gian ổn định ± vài ms" là cách khoe không kiểm chứng được. Hỏi lại: n bao nhiêu, đo ở môi trường nào, khoảng 95% hay chỉ trung bình? Với n = 3, hệ số t<sub>0.025,2</sub> = 4.303 cho thấy phần "chừa rộng" là hơn gấp đôi so với 1.96.</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Vì sao khi chưa biết σ lại dùng phân phối t chứ không dùng z?"</strong> Trả lời: vì s dao động giữa các mẫu nên (x̄ − μ)/(s/√n) có đuôi dày hơn chuẩn; t cho hệ số lớn hơn để vẫn đạt đúng 95% số lần. n lớn thì t ≈ z.</li>
<li><strong>"Bậc tự do ở đây là bao nhiêu và vì sao?"</strong> Trả lời: n − 1; vì đã dùng dữ liệu để tính x̄, nên n độ lệch chỉ còn n − 1 độ lệch tự do (tổng độ lệch bằng 0).</li>
<li><strong>"Mẫu 1000 request thì có cần t không?"</strong> Trả lời: dùng t vẫn đúng (t<sub>0.025,999</sub> ≈ 1.962, gần như 1.960); sai khác không đáng kể nên z cũng được. Điều cần cảnh giác ở mẫu lớn là độc lập và thiên lệch dữ liệu, không phải z hay t.</li>
</ul>

<h3>★ Nâng cao / ngoài giáo trình (không thi)</h3>
<p><strong>Ba điều thú vị về phân phối t.</strong> (1) t với ν = 1 bậc tự do chính là phân phối Cauchy: điểm tới hạn t<sub>0.025,1</sub> = tan(π × 0.475) = 12.7062. (2) Phương sai của t là ν/(ν − 2) với ν &gt; 2 (lớn hơn 1, đúng như "đuôi dày"); với ν = 9 là 9/7 = 1.2857. (3) Khoảng tin cậy và kiểm định là hai mặt của một đồng xu: các μ<sub>0</sub> nằm trong khoảng 95% là những giá trị mà kiểm định t hai phía mức α = 0.05 KHÔNG bác bỏ. Bảng cuối chương trình kiểm điều đó với mép khoảng (48.209, 55.791): μ<sub>0</sub> = 48.3 nằm trong, |t<sub>0</sub>| = 2.208 &lt; 2.262; μ<sub>0</sub> = 48.2 nằm ngoài, |t<sub>0</sub>| = 2.267 &gt; 2.262. Bài <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-4-kiem-dinh-t">8.4</a> dạy kiểm định t.</p>
<pre><code class="language-python">import math
import random
from math import sqrt
from statistics import mean, stdev, variance
from tk import *

print("Phan 1: t voi 1 bac tu do chinh la phan phoi Cauchy: t_0.025,1 = tan(pi * (0.975 - 0.5))")
print("tan(...) =", round(math.tan(math.pi * 0.475), 4), " t_ppf =", round(t_ppf(0.975, 1), 4))

print("Phan 2: phuong sai cua t(nu) la nu / (nu - 2) voi nu &gt; 2. Mo phong n = 10 (nu = 9)")
random.seed(5)
T = []
for _ in range(40000):
    mau = [random.gauss(0, 1) for _ in range(10)]
    T.append(mean(mau) / (stdev(mau) / sqrt(10)))
print("phuong sai mo phong =", round(variance(T), 4), " ly thuyet 9/7 =", round(9 / 7, 4))
T.sort()
print("phan vi 97.5% mo phong =", round(T[int(0.975 * len(T))], 3), " bang t_0.025,9 =", round(t_ppf(0.975, 9), 3))

print("Phan 3: CI va kiem dinh la hai mat cua mot dong xu: n = 10, x_bar = 52, s = 5.3")
n, xbar, s = 10, 52.0, 5.3
se = s / sqrt(n)
tc = t_ppf(0.975, n - 1)
print("CI 95% = (", round(xbar - tc * se, 3), ",", round(xbar + tc * se, 3), ")")
print("mu0    t0       |t0| &gt; t_crit ?   mu0 trong CI?")
for mu0 in (47.0, 48.2, 48.3, 52.0, 55.8, 55.9, 57.0):
    t0 = (xbar - mu0) / se
    print(f"{mu0:5.1f}  {t0:7.3f}  {str(abs(t0) &gt; tc):6s}            {abs(xbar - mu0) &lt;= tc * se}")</code></pre>
<div class="out">Phan 1: t voi 1 bac tu do chinh la phan phoi Cauchy: t_0.025,1 = tan(pi * (0.975 - 0.5))
tan(...) = 12.7062  t_ppf = 12.7062
Phan 2: phuong sai cua t(nu) la nu / (nu - 2) voi nu &gt; 2. Mo phong n = 10 (nu = 9)
phuong sai mo phong = 1.2819  ly thuyet 9/7 = 1.2857
phan vi 97.5% mo phong = 2.267  bang t_0.025,9 = 2.262
Phan 3: CI va kiem dinh la hai mat cua mot dong xu: n = 10, x_bar = 52, s = 5.3
CI 95% = ( 48.209 , 55.791 )
mu0    t0       |t0| &gt; t_crit ?   mu0 trong CI?
 47.0    2.983  True              False
 48.2    2.267  True              False
 48.3    2.208  False             True
 52.0    0.000  False             True
 55.8   -2.267  True              False
 55.9   -2.327  True              False
 57.0   -2.983  True              False</div>
<p>Muốn học sâu hơn: khoá /courses Statistics &amp; Data Science, <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-4-khoang-tin-cay">bài 4.4 — Khoảng tin cậy: "95%" thật ra nghĩa là gì</a>, và <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-3-bootstrap">bài 4.3 — Bootstrap</a> (khoảng tin cậy không cần giả định chuẩn, hữu ích cho thời gian phản hồi lệch phải); chọn đúng kiểm định (t-test…) ở <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-3-cac-kiem-dinh">bài 5.3</a>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tính tay trên giấy: n = 7, x̄ = 20, s = 2.1. Viết ra ν, t<sub>0.025,ν</sub> (tra bảng hoặc đề cho 2.447), SE, E và hai đầu khoảng 95%.</li>
<li>Dự đoán: nếu bạn nhầm ν = 7 (tra 2.365) thì E thay đổi ra sao? Còn nếu dùng z = 1.96?</li>
<li>Chạy chương trình 13 ở mục 🐍 và đối chiếu.</li>
<li>Tự đổi n thành 28 (giữ x̄ = 20, s = 2.1, ν = 27, t<sub>0.025,27</sub> = 2.052). Đoán E có giảm đúng một nửa không, rồi kiểm bằng Python.</li>
</ol><p><strong>Đạt khi:</strong> bạn tính tay được ν = 6, t = 2.447, SE = 0.7937, E = 1.9422 và khoảng (18.0578, 21.9422); khi nhầm ν = 7 thì E = 1.8769, khi dùng z thì E = 1.5557; khi n = 28 thì E = 0.8143 (tỉ lệ E mới/E cũ = 0.4193, không phải 0.5), và bạn giải thích được vì sao: n gấp 4 làm √n gấp 2, nhưng t cũng giảm từ 2.447 xuống 2.052 nên E giảm nhiều hơn một nửa.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Student's t distribution (phân phối t của Student)</span><span class="v">phân phối của (X̄ − μ)/(S/√n) khi tổng thể chuẩn; bè hơn z, đuôi dày hơn.</span></div>
<div class="kv"><span class="k">degrees of freedom (bậc tự do) ν</span><span class="v">với một mẫu: ν = n − 1.</span></div>
<div class="kv"><span class="k">critical value / percentage point (giá trị tới hạn / điểm phần trăm)</span><span class="v">t<sub>α/2,ν</sub> hai phía, t<sub>α,ν</sub> một phía; diện tích đuôi phải bằng α/2 hoặc α.</span></div>
<div class="kv"><span class="k">sample standard deviation (độ lệch chuẩn mẫu) s</span><span class="v">√[Σ(x<sub>i</sub> − x̄)²/(n − 1)]; thay σ khi σ chưa biết.</span></div>
<div class="kv"><span class="k">estimated standard error (sai số chuẩn ước lượng)</span><span class="v">s/√n.</span></div>
<div class="kv"><span class="k">margin of error / half-length (biên sai số / nửa độ dài)</span><span class="v">E = t<sub>α/2,n−1</sub>·s/√n; độ dài toàn phần (width) = 2E.</span></div>
<div class="kv"><span class="k">heavy tails (đuôi dày)</span><span class="v">giá trị xa tâm xảy ra thường hơn phân phối chuẩn.</span></div>
<div class="kv"><span class="k">one-sided confidence bound (cận tin cậy một phía)</span><span class="v">x̄ − t<sub>α,n−1</sub>s/√n (dưới) hoặc x̄ + t<sub>α,n−1</sub>s/√n (trên).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Chưa biết σ thì thay bằng s; s cũng dao động nên (x̄ − μ)/(s/√n) không còn là z mà có phân phối t với n − 1 bậc tự do (tổng thể chuẩn).</li>
<li>t đối xứng quanh 0 như z nhưng đuôi dày hơn; ν càng lớn t càng giống z (hàng cuối của bảng t chính là hàng z).</li>
<li>Khoảng tin cậy t: x̄ ± t<sub>α/2,n−1</sub>·s/√n; một phía dùng t<sub>α,n−1</sub> và chỉ một đầu.</li>
<li>Tra bảng: hàng ν = n − 1, cột α/2 (hai phía) hoặc α (một phía); bẫy lớn nhất là tra ν = n hoặc cột α.</li>
<li>Cây quyết định: đề cho σ thì z; chỉ có s thì t; mẫu rất lớn thì t ≈ z, dùng đúng số đề cho.</li>
<li>Dùng z với mẫu nhỏ làm khoảng "95%" chỉ chứa μ khoảng 88% số lần (n = 5); t giữ đúng 95%.</li>
</ul>
<p>Tiếp theo: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-5-ci-ty-le">7.5 — khoảng tin cậy cho tỷ lệ</a>, <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-6-lab">7.6 — bài tập chương 7</a> và <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-4-kiem-dinh-t">8.4 — kiểm định t</a>. Luyện đề tại <a href="/exam?course=MAS291">Phòng thi MAS291</a>.</p>
<a class="link-card" href="https://en.wikipedia.org/wiki/Student%27s_t-distribution" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Student's t-distribution (Wikipedia)</span><span class="lc-sub">Định nghĩa, hình dạng theo bậc tự do và bảng giá trị tới hạn của phân phối t.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/William_Sealy_Gosset" target="_blank" rel="noopener">
  <span class="lc-ico">🍺</span>
  <span class="lc-body"><span class="lc-title">William Sealy Gosset (Wikipedia)</span><span class="lc-sub">Người đặt ra phân phối t ở nhà máy bia Guinness và dùng bút danh "Student".</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Python — statistics module</span><span class="lc-sub">mean và stdev (chia n − 1) dùng để tính x̄ và s trong mọi chương trình.</span></span>
</a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-4-khoang-tin-cay">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Statistics &amp; Data Science — bài 4.4</span><span class="lc-sub">Khoảng tin cậy: "95%" thật ra nghĩa là gì, đi sâu hơn bằng mô phỏng.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.5 — Large-sample confidence interval for a proportion, and choosing n|||7.5 — Khoảng tin cậy mẫu lớn cho tỷ lệ, và chọn cỡ mẫu",
      slug: "mas291-d7-5-ci-ty-le",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Dựng khoảng tin cậy p̂ ± z·√(p̂(1 − p̂)/n) cho tỷ lệ, kiểm điều kiện mẫu lớn, chọn cỡ mẫu n = (z/E)²·p(1 − p) (p = 0.5 khi chưa biết) và tránh bẫy dùng % thay số thập phân.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 7 · Lesson 7.5 · Montgomery section 8.4 — Large-Sample Confidence Interval for a Population Proportion</span>
<h2>A proportion is also an average: p̂ ± z·√(p̂(1 − p̂)/n), and the sample size can be chosen before the survey</h2>
<p class="lead">Lessons 7.3 and 7.4 estimated a mean. But many real questions are "what fraction?": how many students will enroll, how many requests fail, how many users click. This lesson teaches the confidence interval for a proportion, the "large sample" condition, how to choose the sample size n before surveying (even when p is unknown, using p = 0.5), and the trap of writing percentages instead of decimals.</p>
<div class="callout ok"><strong>This lesson matches:</strong> Montgomery &amp; Runger section <strong>8.4 Large-Sample Confidence Interval for a Population Proportion</strong> (including the "choice of sample size" part and one-sided bounds). FLM <strong>sessions 39–40</strong> (Montgomery Ch8), CLO7; on this website the chapter is numbered Chapter 7. Prerequisites: the binomial in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-5-deu-nhi-thuc">lesson 3.5</a>, the normal approximation to the binomial in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-8-xap-xi-chuan-di-sau">lesson 4.8</a>, the CLT in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-4-clt-di-sau">lesson 6.4</a>, and how an interval is built in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-3-ci-biet-sigma">lesson 7.3</a> (the sample size n = (zσ/E)² there is a close relative of this lesson's formula). Older summary lessons: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-khoang-tin-cay">lesson 7.1</a> and <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-phan-phoi-mau-ty-le-hieu">lesson 6.2 (sampling distribution of a proportion)</a>. Next lesson: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-6-lab">7.6 — Chapter 7 exercises</a>.</div>

<h3>0. Read the symbols and keywords before the lesson</h3>
<p>Every symbol is just an ordinary sentence. Read each line aloud once.</p>
<div class="kv-grid">
<div class="kv"><span class="k">p (read "lowercase p")</span><span class="v">the TRUE proportion of the population, e.g. 0.63 means 63% of all students have the property in question. Unknown: this is what we estimate.</span></div>
<div class="kv"><span class="k">p̂ (read "p-hat", p wearing a hat)</span><span class="v">the SAMPLE proportion = number with the property ÷ sample size. A concrete number computed from data. In statistics a "hat" always signals "an estimate computed from a sample".</span></div>
<div class="kv"><span class="k">X (read "capital X")</span><span class="v">the count of "successes" in the sample: people who said yes, failed requests, and so on. "Success" is only a label and does not mean "good".</span></div>
<div class="kv"><span class="k">n</span><span class="v">the sample size, i.e. how many people or observations were surveyed.</span></div>
<div class="kv"><span class="k">√(…) (read "square root of …")</span><span class="v">the square root of the whole expression in brackets, computed LAST after all multiplying and dividing is done.</span></div>
<div class="kv"><span class="k">z<sub>α/2</sub> (read "z alpha over two")</span><span class="v">the point on the z axis with area α/2 in the RIGHT tail of the standard normal. z<sub>0.025</sub> = 1.96 (95% confidence).</span></div>
<div class="kv"><span class="k">E</span><span class="v">the margin of error = half-length of the interval = the largest gap |p − p̂| we accept. A DECIMAL (0.03), not a percent (3%).</span></div>
<div class="kv"><span class="k">≈ (read "approximately")</span><span class="v">nearly equal. This lesson's interval is approximate (it relies on the CLT), not exact.</span></div>
</div>
<p><strong>English keywords in the exam that reveal the problem type:</strong> "<em>proportion</em>", "<em>percentage of …</em>", "<em>favor / prefer / defective / fail</em>" ⇒ yes/no count data, use this lesson's formula (there is NO σ or s) · "<em>survey of n …, x of them …</em>" ⇒ p̂ = x/n · "<em>how large a sample is needed</em>" or "<em>how many … must be sampled</em>" ⇒ the sample-size formula · "<em>will not differ from the true proportion by more than …</em>" ⇒ E · "<em>be 99% confident</em>" ⇒ z<sub>0.005</sub> · "<em>no estimate of p is available</em>" or "<em>nothing is known</em>" ⇒ use p = 0.5 · "<em>a previous study / preliminary estimate suggests …</em>" ⇒ use that p · "<em>lower / upper confidence bound</em>" or "<em>at least / at most</em>" ⇒ one-sided, z<sub>α</sub> · "<em>large sample</em>" ⇒ the exam lets you use the normal approximation.</p>

<h3>1. A proportion is the average of 0s and 1s: why p̂ is bell-shaped</h3>
<p>Lessons 7.3 and 7.4 estimated a mean μ with x̄. This lesson estimates a proportion p with p̂. The two are closer than they look. Give each surveyed student one number: 1 if they will enroll, 0 if not. Adding these numbers gives X (the number of yes answers). The average of the 0/1 numbers is exactly X/n = p̂. So <strong>the sample proportion is just a sample mean of 0/1 data</strong>, and everything we know about x̄ (CLT, standard error, confidence intervals) applies.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Each person asked</span><span class="lz-v">One number, 0 or 1 (a Bernoulli trial) with probability p of being 1. Its mean is p and its variance is p(1 − p).</span></div>
<div class="lz-layer"><span class="lz-k">The whole sample of n</span><span class="lz-v">X = number with the property ~ binomial(n, p) (lesson 3.5): E(X) = np, V(X) = np(1 − p).</span></div>
<div class="lz-layer"><span class="lz-k">Sample proportion p̂ = X/n</span><span class="lz-v">E(p̂) = p (unbiased), V(p̂) = p(1 − p)/n, so the standard error is √(p(1 − p)/n). Dividing X by n keeps the mean and shrinks the variance by a factor of n.</span></div>
<div class="lz-layer"><span class="lz-k">When n is large enough</span><span class="lz-v">The CLT (or the normal approximation to the binomial, lesson 4.8): p̂ is nearly normal around p. That is why we can use z.</span></div>
</div>
<p><strong>Everyday picture:</strong> you want to know what percent of dorm students stay up past midnight. Ask 50 random people and 15 say yes (30%). Another group of 50 might give 13 or 17. The number p̂ keeps jumping around the true p, and the shape of that jumping is the binomial distribution divided by n. The program below prints exactly that shape (computed exactly from the binomial formula, no simulation) for two different true proportions, n = 50.</p>
<pre><code class="language-python">from math import comb, sqrt

def pmf(n, p):
    return [comb(n, x) * p ** x * (1 - p) ** (n - x) for x in range(n + 1)]

for p, n in ((0.3, 50), (0.02, 50)):
    print(f"p = {p}, n = {n}: p_hat = x/n, trung binh p_hat = {p}, do lech chuan = {sqrt(p * (1 - p) / n):.4f}")
    print(f"  n*p = {n * p:g}, n*(1-p) = {n * (1 - p):g}")
    tong = 0.0
    for x, m in enumerate(pmf(n, p)):
        if m &gt;= 0.005:
            print(f"  x = {x:2d} (p_hat = {x / n:.2f})  {m:.4f}  {'#' * round(m * 200)}")
        tong += m
    print("  tong tat ca cac cot (ke ca cot be khong in) =", round(tong, 4))</code></pre>
<div class="out">p = 0.3, n = 50: p_hat = x/n, trung binh p_hat = 0.3, do lech chuan = 0.0648
  n*p = 15, n*(1-p) = 35
  x =  8 (p_hat = 0.16)  0.0110  ##
  x =  9 (p_hat = 0.18)  0.0220  ####
  x = 10 (p_hat = 0.20)  0.0386  ########
  x = 11 (p_hat = 0.22)  0.0602  ############
  x = 12 (p_hat = 0.24)  0.0838  #################
  x = 13 (p_hat = 0.26)  0.1050  #####################
  x = 14 (p_hat = 0.28)  0.1189  ########################
  x = 15 (p_hat = 0.30)  0.1223  ########################
  x = 16 (p_hat = 0.32)  0.1147  #######################
  x = 17 (p_hat = 0.34)  0.0983  ####################
  x = 18 (p_hat = 0.36)  0.0772  ###############
  x = 19 (p_hat = 0.38)  0.0558  ###########
  x = 20 (p_hat = 0.40)  0.0370  #######
  x = 21 (p_hat = 0.42)  0.0227  #####
  x = 22 (p_hat = 0.44)  0.0128  ###
  x = 23 (p_hat = 0.46)  0.0067  #
  tong tat ca cac cot (ke ca cot be khong in) = 1.0
p = 0.02, n = 50: p_hat = x/n, trung binh p_hat = 0.02, do lech chuan = 0.0198
  n*p = 1, n*(1-p) = 49
  x =  0 (p_hat = 0.00)  0.3642  #########################################################################
  x =  1 (p_hat = 0.02)  0.3716  ##########################################################################
  x =  2 (p_hat = 0.04)  0.1858  #####################################
  x =  3 (p_hat = 0.06)  0.0607  ############
  x =  4 (p_hat = 0.08)  0.0145  ###
  tong tat ca cac cot (ke ca cot be khong in) = 1.0</div>
<p>With p = 0.3 (np = 15, n(1 − p) = 35) the bars rise and fall symmetrically, like a bell: the normal approximation works well. With p = 0.02 (np = 1) the shape is lopsided and "chopped" at 0, 1, 2: not a bell, because a bell needs room to spread on both sides. This explains the large-sample condition in section 3: <strong>"large sample" here means np and n(1 − p) are both not too small, not merely that n is large</strong>.</p>

<h3>2. The confidence interval formula for a proportion</h3>
<p>Since p̂ is approximately normal with mean p and standard deviation √(p(1 − p)/n), the quantity Z = (p̂ − p) / √(p(1 − p)/n) is approximately standard normal. It lies between −z<sub>α/2</sub> and z<sub>α/2</sub> with probability about 1 − α, and we "solve" for p as in lesson 7.3. One difference from lesson 7.3: the denominator contains p itself (the thing we do not know), so Montgomery replaces p by p̂ in the denominator, just as lesson 7.4 replaced σ by s. The result:</p>
<div class="formula"><span class="lbl">Two-sided confidence interval for a proportion, large sample (Montgomery 8.4)</span>p̂ − z<sub>α/2</sub> · √(p̂(1 − p̂)/n) &nbsp;≤&nbsp; p &nbsp;≤&nbsp; p̂ + z<sub>α/2</sub> · √(p̂(1 − p̂)/n)<br>with p̂ = x / n</div>
<div class="kv-grid">
<div class="kv"><span class="k">x, n, p̂</span><span class="v">x is the counted number of "successes", n is the sample size, p̂ = x/n (always between 0 and 1).</span></div>
<div class="kv"><span class="k">√(p̂(1 − p̂)/n)</span><span class="v">the estimated standard error of p̂. Compute: multiply p̂ by (1 − p̂), divide by n, then take the square root.</span></div>
<div class="kv"><span class="k">z<sub>α/2</sub></span><span class="v">90% → 1.645; 95% → 1.96; 98% → 2.326; 99% → 2.576 (exams sometimes give 2.575; always use the number the exam gives).</span></div>
<div class="kv"><span class="k">E = z<sub>α/2</sub> · √(p̂(1 − p̂)/n)</span><span class="v">the margin of error (half-length). The interval is p̂ ± E and its full length is 2E.</span></div>
</div>
<p><strong>Conditions:</strong> (1) a random sample with independent observations; (2) a large sample: np̂ and n(1 − p̂) both large enough (rule in section 3). <strong>When NOT to use it:</strong> small n, or p̂ very close to 0 or 1 (for example 2 failures in 30 trials); a non-random sample (only those who chose to answer are counted).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Compute p̂ = x/n</span><span class="lz-d">A decimal, not a percent.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Check conditions</span><span class="lz-d">np̂ ≥ 5 and n(1 − p̂) ≥ 5.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">SE = √(p̂(1 − p̂)/n)</span><span class="lz-d">Multiply, divide by n, square root.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">E = z<sub>α/2</sub> · SE</span><span class="lz-d">Look up z for the confidence level.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Interval = (p̂ − E, p̂ + E)</span><span class="lz-d">State the conclusion in words, with units.</span></div>
</div>
<p>The z values come from a table or from Python. The program below prints the exact z<sub>α/2</sub> next to the table value so you can see they agree to 3 digits.</p>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
print("Do tin cay | alpha | alpha/2 | z(alpha/2) chinh xac | z trong bang")
for conf, bang in ((0.90, 1.645), (0.95, 1.96), (0.98, 2.326), (0.99, 2.576)):
    alpha = 1 - conf
    z = Z.inv_cdf(1 - alpha / 2)
    print(f"{conf:.2f}       | {alpha:.2f}  | {alpha / 2:.3f}   | {z:.5f}              | {bang}")
print("Kiem: P(Z &gt; 1.96) =", round(1 - Z.cdf(1.96), 5))</code></pre>
<div class="out">Do tin cay | alpha | alpha/2 | z(alpha/2) chinh xac | z trong bang
0.90       | 0.10  | 0.050   | 1.64485              | 1.645
0.95       | 0.05  | 0.025   | 1.95996              | 1.96
0.98       | 0.02  | 0.010   | 2.32635              | 2.326
0.99       | 0.01  | 0.005   | 2.57583              | 2.576
Kiem: P(Z &gt; 1.96) = 0.025</div>
<p><strong>Intuition — why √(p̂(1 − p̂)/n):</strong> p̂(1 − p̂) measures how "mixed" the data is: if everyone says yes (p̂ = 1) there is nothing left to be unsure about, SE = 0. If half say yes and half say no the mixing is greatest. Dividing by n builds in the rule "ask more people, get less jitter", and the square root means that to halve the error you must ask FOUR times as many people (like √n in lesson 7.3).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting the square root, or forgetting to divide by n.</strong> Two common mistakes: computing E = z·p̂(1 − p̂)/n (no root) and computing E = z·√(p̂(1 − p̂))/n (the root covers only the numerator, not n). How to avoid it: write the whole expression "p̂(1 − p̂)/n" under ONE root sign, and estimate the size: with p̂ near 0.5, SE ≈ 0.5/√n; for n = 400, SE ≈ 0.025. If you get 0.0006 or 0.5 something is wrong.</p></div>

<h3>3. The "large sample" condition and how good the approximation is</h3>
<p>Two approximations are stacked: (1) p̂ is nearly normal (thanks to the CLT), (2) p is replaced by p̂ in the standard error. Both are good only when the sample is large enough. The common rule: <strong>np̂ ≥ 5 and n(1 − p̂) ≥ 5</strong> (this is also the rule for the normal approximation to the binomial in Montgomery section 4.7: np &gt; 5 and n(1 − p) &gt; 5; some books demand 10). In effect we are counting whether the sample has at least about 5 "yes" and 5 "no" answers.</p>
<p>To see "how good", we compute the true coverage: the probability that the "95%" interval actually contains p. The program below computes it EXACTLY by running through every possible value x from 0 to n (with its binomial probability, summing those x whose interval contains p), and compares with a simulation of 4000 samples. The two columns should be close (a cross-check) and both should be near 0.95 if the formula is good.</p>
<pre><code class="language-python">import random
from math import comb, sqrt

def ci(x, n, z=1.96):
    p = x / n
    e = z * sqrt(p * (1 - p) / n)
    return p - e, p + e

def do_phu_chinh_xac(p, n, z=1.96):
    tong = 0.0
    for x in range(n + 1):
        lo, hi = ci(x, n, z)
        if lo &lt;= p &lt;= hi:
            tong += comb(n, x) * p ** x * (1 - p) ** (n - x)
    return tong

random.seed(291)
LAN = 4000
print("p      n     np   do phu chinh xac   do phu mo phong (4000 mau)")
for p, n in ((0.5, 100), (0.3, 100), (0.3, 400), (0.1, 50), (0.05, 50), (0.02, 50), (0.5, 10)):
    dung = 0
    for _ in range(LAN):
        x = sum(1 for _ in range(n) if random.random() &lt; p)
        lo, hi = ci(x, n)
        if lo &lt;= p &lt;= hi:
            dung += 1
    print(f"{p:&lt;5} {n:&lt;5d} {n * p:&lt;4.0f} {do_phu_chinh_xac(p, n):.4f}             {dung / LAN:.4f}")</code></pre>
<div class="out">p      n     np   do phu chinh xac   do phu mo phong (4000 mau)
0.5   100   50   0.9431             0.9390
0.3   100   30   0.9502             0.9493
0.3   400   120  0.9504             0.9505
0.1   50    5    0.8789             0.8775
0.05  50    2    0.9199             0.9263
0.02  50    1    0.6354             0.6385
0.5   10    5    0.8906             0.8932</div>
<p>Reading the result: when np is large (p = 0.3, n = 400, np = 120) the coverage is 0.9504, just as the 95% promise says. With p = 0.5, n = 100 it is 0.9431, very acceptable. But when np is small the 95% promise breaks: p = 0.1, n = 50 (np = 5, just touching the threshold) covers only 0.8789; p = 0.02, n = 50 covers only 0.6354, so the "95% interval" actually misses about 2 times in 5; p = 0.5, n = 10 only 0.8906. (Coverage jumps up and down erratically with n and p; p = 0.05, n = 50 happens to give 0.9199. Do not look for a monotone pattern.) Lesson: the threshold 5 is a minimum for using the formula, not a guarantee; the larger the sample, the safer.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — seeing a big n and relaxing, forgetting to count the "yes" and "no" answers.</strong> n = 200 but only 4 people said yes means np̂ = 4 &lt; 5: you may not use this formula, however large n looks. In a multiple-choice exam, the problem usually says "large sample" and you simply compute; but a concept question like "which sample can use the formula" needs both products np̂ and n(1 − p̂) checked.</p></div>

<h3>4. Interpreting "95%" correctly for a proportion</h3>
<p>The meaning is the same as in lesson 7.3: <strong>95% describes the PROCEDURE</strong>, not one computed interval. Repeat the survey and build the interval many times and about 95% of the intervals will contain the true proportion p; p is one fixed number, and the interval is what is random. Simulate 100 surveys (each asking 200 people, true proportion p = 0.6) to see it with your own eyes:</p>
<pre><code class="language-python">import random
from math import sqrt

random.seed(7)
p, n, z = 0.6, 200, 1.96
truot = []
print("100 khao sat, moi khao sat hoi n = 200 nguoi, ti le that p = 0.6")
for k in range(1, 101):
    x = sum(1 for _ in range(n) if random.random() &lt; p)
    ph = x / n
    e = z * sqrt(ph * (1 - ph) / n)
    lo, hi = ph - e, ph + e
    if not (lo &lt;= p &lt;= hi):
        truot.append(k)
    if k &lt;= 6:
        print(f"khoang {k}: x = {x}, p_hat = {ph:.3f}, CI = ({lo:.4f}, {hi:.4f}), chua p? {lo &lt;= p &lt;= hi}")
print("So khoang chua p that:", 100 - len(truot), "/ 100")
print("Cac khoang truot (so thu tu):", truot)</code></pre>
<div class="out">100 khao sat, moi khao sat hoi n = 200 nguoi, ti le that p = 0.6
khoang 1: x = 130, p_hat = 0.650, CI = (0.5839, 0.7161), chua p? True
khoang 2: x = 127, p_hat = 0.635, CI = (0.5683, 0.7017), chua p? True
khoang 3: x = 122, p_hat = 0.610, CI = (0.5424, 0.6776), chua p? True
khoang 4: x = 123, p_hat = 0.615, CI = (0.5476, 0.6824), chua p? True
khoang 5: x = 131, p_hat = 0.655, CI = (0.5891, 0.7209), chua p? True
khoang 6: x = 113, p_hat = 0.565, CI = (0.4963, 0.6337), chua p? True
So khoang chua p that: 97 / 100
Cac khoang truot (so thu tu): [18, 29, 56]</div>
<p>In this run 97 intervals contain p = 0.6 and 3 miss (numbers 18, 29, 56). A little above 95 purely by luck; another seed gives 93, 96, 94… around 95. <strong>The correct statement:</strong> "we are 95% confident that the proportion of students who enroll lies between 58.27% and 67.73%" (the confidence belongs to the method). <strong>WRONG statements:</strong> "there is a 95% probability that p lies in (0.5827, 0.6773)" (p is fixed, it has no probability of landing anywhere) and "95% of students enroll between 58% and 68%" (the interval is about the population proportion p, not about individual students).</p>
<div class="callout danger"><strong>A real incident: a big sample is not automatically right.</strong> In 1936 the magazine The Literary Digest (USA) mailed a presidential election poll to millions of people and received back more than two million ballots, predicting that Landon would win; Roosevelt actually won by a landslide. The usually cited cause: the mailing list leaned toward wealthier people and the response rate was low, i.e. a biased sample (source: Wikipedia, "The Literary Digest", card at the end of the lesson). This lesson's formula only accounts for chance error from a random sample; it can NOT rescue you from bias in how the sample was chosen. When an exam says "random sample" you may ignore this issue.</div>

<h3>5. What controls the width: n, the confidence level, and p̂ itself</h3>
<p>E = z<sub>α/2</sub>·√(p̂(1 − p̂)/n) has three "knobs". The program below turns each knob so you can see how E changes, and checks a very useful shortcut: at 95% confidence with p̂ near 0.5, E ≈ 1/√n (because 1.96 × 0.5 = 0.98 ≈ 1).</p>
<pre><code class="language-python">from math import sqrt

z95 = 1.96
print("Phan 1: E theo n, p_hat = 0.5, 95%")
for n in (25, 100, 400, 1600, 2500):
    print(f"  n = {n:5d}: E = {z95 * sqrt(0.25 / n):.4f}")
print("Phan 2: E theo do tin cay, n = 400, p_hat = 0.5")
for ten, z in (("90%", 1.645), ("95%", 1.96), ("99%", 2.576)):
    print(f"  {ten}: z = {z}, E = {z * sqrt(0.25 / 400):.4f}")
print("Phan 3: E theo p_hat, n = 400, 95%")
for ph in (0.05, 0.1, 0.3, 0.5, 0.7, 0.9):
    print(f"  p_hat = {ph:.2f}: E = {z95 * sqrt(ph * (1 - ph) / 400):.4f}")
print("Phan 4: quy tac nhanh: E xap xi 1/sqrt(n) khi 95% va p_hat gan 0.5")
for n in (100, 400, 1000, 1068):
    print(f"  n = {n:5d}: 1/sqrt(n) = {1 / sqrt(n):.4f}, E that = {z95 * sqrt(0.25 / n):.4f}")</code></pre>
<div class="out">Phan 1: E theo n, p_hat = 0.5, 95%
  n =    25: E = 0.1960
  n =   100: E = 0.0980
  n =   400: E = 0.0490
  n =  1600: E = 0.0245
  n =  2500: E = 0.0196
Phan 2: E theo do tin cay, n = 400, p_hat = 0.5
  90%: z = 1.645, E = 0.0411
  95%: z = 1.96, E = 0.0490
  99%: z = 2.576, E = 0.0644
Phan 3: E theo p_hat, n = 400, 95%
  p_hat = 0.05: E = 0.0214
  p_hat = 0.10: E = 0.0294
  p_hat = 0.30: E = 0.0449
  p_hat = 0.50: E = 0.0490
  p_hat = 0.70: E = 0.0449
  p_hat = 0.90: E = 0.0294
Phan 4: quy tac nhanh: E xap xi 1/sqrt(n) khi 95% va p_hat gan 0.5
  n =   100: 1/sqrt(n) = 0.1000, E that = 0.0980
  n =   400: 1/sqrt(n) = 0.0500, E that = 0.0490
  n =  1000: 1/sqrt(n) = 0.0316, E that = 0.0310
  n =  1068: 1/sqrt(n) = 0.0306, E that = 0.0300</div>
<ul>
<li><strong>Increase n:</strong> E is proportional to 1/√n. Going from n = 100 to 400 (four times) takes E from 0.0980 down to 0.0490 (half). To cut E to 1/10 you need 100 times more data. That is why big surveys are expensive while accuracy improves slowly.</li>
<li><strong>Increase confidence:</strong> z grows so E grows (n = 400: 90% gives 0.0411, 99% gives 0.0644). Being surer costs a wider interval, an unavoidable trade-off.</li>
<li><strong>Change p̂:</strong> the closer p̂ is to 0.5 the larger E is (0.0490); the closer to 0 or 1 the smaller (p̂ = 0.05 gives only 0.0214). The effect is symmetric around 0.5: p̂ = 0.3 and 0.7 give the same E = 0.0449. But remember section 3: a small E because p̂ is small does not mean the formula is still trustworthy.</li>
<li><strong>Shortcut:</strong> n = 1068 gives E = 0.0300, n = 1000 gives E = 0.0310. That is why opinion polls often state "margin of error ±3%" with a sample of about a thousand.</li>
</ul>

<h3>6. Choosing the sample size n: how many people are enough</h3>
<p>The reverse problem: BEFORE surveying you decide the largest acceptable error E at a given confidence level, and ask how many people you need. Start from E = z<sub>α/2</sub>·√(p(1 − p)/n): square both sides to get E² = z²·p(1 − p)/n, then solve for n:</p>
<div class="formula"><span class="lbl">Sample size to estimate p with error at most E (Montgomery 8.4)</span>n = (z<sub>α/2</sub> / E)² · p(1 − p)<br>When p is unknown: &nbsp;n = (z<sub>α/2</sub> / E)² · 0.25 &nbsp;(use p = 0.5)<br>Always ROUND UP to a whole number.</div>
<div class="kv-grid">
<div class="kv"><span class="k">n</span><span class="v">the minimum number of observations needed. Round UP (1067.11 → 1068), not ordinary rounding.</span></div>
<div class="kv"><span class="k">E</span><span class="v">the largest error, as a DECIMAL. "within 3%" (not differ by more than 3%) means E = 0.03.</span></div>
<div class="kv"><span class="k">p</span><span class="v">the true proportion predicted BEFORE the survey (from a pilot study, last year…). If unknown, p = 0.5.</span></div>
<div class="kv"><span class="k">p(1 − p)</span><span class="v">at most 0.25, reached at p = 0.5; explanation below.</span></div>
</div>
<p><strong>Why p = 0.5 is the "worst case":</strong> n is proportional to p(1 − p). Complete the square: p(1 − p) = p − p² = 0.25 − (p − 0.5)². The term (p − 0.5)² is never negative, so p(1 − p) ≤ 0.25, with equality exactly when p = 0.5. That means every other p needs a sample SMALLER than or equal to the n computed with p = 0.5. Using p = 0.5 is a "safe bet": it is always enough whatever the true p is. The price: sometimes the sample is larger than necessary. The table shows both facts (the last column is the n needed for E = 0.03 at 95%; the "#" bars show p(1 − p) peaking in the middle).</p>
<pre><code class="language-python">from math import sqrt, ceil

print("p      p(1-p)  thanh                            SE khi n=400   n can (E=0.03, 95%)")
for k in range(1, 10):
    p = k / 10
    v = p * (1 - p)
    thanh = "#" * round(v * 100)
    se = sqrt(v / 400)
    n = ceil((1.96 / 0.03) ** 2 * v - 1e-9)
    print(f"{p:.1f}    {v:.2f}    {thanh:&lt;30s}   {se:.4f}         {n}")

print("Kiem hang dang thuc p(1-p) = 0.25 - (p - 0.5)^2 tren luoi 0.001:")
lech = max(abs(p / 1000 * (1 - p / 1000) - (0.25 - (p / 1000 - 0.5) ** 2)) for p in range(0, 1001))
print("lech lon nhat =", f"{lech:.2e}")
best = max(range(0, 1001), key=lambda i: (i / 1000) * (1 - i / 1000))
print("p cho p(1-p) lon nhat:", best / 1000, " gia tri:", best / 1000 * (1 - best / 1000))</code></pre>
<div class="out">p      p(1-p)  thanh                            SE khi n=400   n can (E=0.03, 95%)
0.1    0.09    #########                        0.0150         385
0.2    0.16    ################                 0.0200         683
0.3    0.21    #####################            0.0229         897
0.4    0.24    ########################         0.0245         1025
0.5    0.25    #########################        0.0250         1068
0.6    0.24    ########################         0.0245         1025
0.7    0.21    #####################            0.0229         897
0.8    0.16    ################                 0.0200         683
0.9    0.09    #########                        0.0150         385
Kiem hang dang thuc p(1-p) = 0.25 - (p - 0.5)^2 tren luoi 0.001:
lech lon nhat = 4.16e-17
p cho p(1-p) lon nhat: 0.5  gia tri: 0.25</div>
<p>The peak is at p = 0.5: p(1 − p) = 0.25, n = 1068. If the true p is 0.1 or 0.9, only 385 people are needed, less than half, but you do not know that beforehand. For p = 0.2 you need 683. The check line shows the identity 0.25 − (p − 0.5)² matches p(1 − p) (a gap of about 10⁻¹⁷ is only computer rounding).</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Read the problem: find E and the confidence level</div><div class="lz-nsub">"within 4%" ⇒ E = 0.04 · "99% confident" ⇒ z<sub>0.005</sub> = 2.576 (or the number given).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Is there an earlier estimate of p?</div><div class="lz-nsub">Yes (pilot study, last year) ⇒ use that p. No or not mentioned ⇒ p = 0.5, p(1 − p) = 0.25.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">n = (z/E)² · p(1 − p)</div><div class="lz-nsub">Compute (z/E) first, square it, then multiply by p(1 − p).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Round UP</div><div class="lz-nsub">The next whole number (even when the fractional part is only 0.01).</div></div></div>
</div>
<p><strong>Why round up:</strong> the computed n is the MINIMUM sample so that E does not exceed the allowed level. Rounding down (663 instead of 663.58) gives an E slightly larger than you wanted, so the requirement is not met. Rounding up makes the error slightly smaller than required, which is safe.</p>
<p><strong>What if…:</strong> (a) halve E ⇒ n becomes 4 times larger (E is under a square); (b) go from 95% to 99% ⇒ n grows by about (2.576/1.96)² ≈ 1.73 times; (c) know p ≈ 0.1 ⇒ n drops by more than half compared with p = 0.5; (d) E given in percent but not converted ⇒ nonsense (section 7).</p>
<div class="callout ok"><strong>Tip:</strong> memorize one number: at 95% with E = 0.03 and p = 0.5, n = 1068. From it you can derive quickly: E = 0.05 → 385 (since (0.03/0.05)² = 0.36 and 1068 × 0.36 ≈ 385); E = 0.01 → 9604. Also use it as a sanity check: if you compute E = 0.03 at 95% and get n = 100 or n = 100000, it is certainly wrong.</div>

<h3>7. The percent trap: 0.63 or 63?</h3>
<p>Exams write "63% of students…", "within 3%", "5 percentage points". The formulas use decimals only: p̂ = 0.63, E = 0.03. If you drop 63 or 3 straight into the formula, the result is wrong or absurd, sometimes even a calculator error. The program below tries three wrong ways and one consistent way (converting both numerator and denominator to percent).</p>
<pre><code class="language-python">from math import sqrt, ceil

print("Bay 1: dua phan tram thang vao cong thuc SE")
p_hat = 63
tich = p_hat * (1 - p_hat)
print("p_hat = 63 thi 1 - p_hat =", 1 - p_hat, " va p_hat(1 - p_hat) =", tich)
print("-&gt; so am, khong lay duoc can bac hai:", tich &lt; 0)
print("Bay 2: E = 3 (nguyen %) trong cong thuc co mau")
n_sai = (1.96 / 3) ** 2 * 0.25
print("  (1.96/3)^2 * 0.25 =", round(n_sai, 4), "-&gt; lam tron len:", ceil(n_sai), "(vo ly)")
n_dung = (1.96 / 0.03) ** 2 * 0.25
print("  (1.96/0.03)^2 * 0.25 =", round(n_dung, 2), "-&gt; n =", ceil(n_dung))
print("Bay 3: doi het sang % cho nhat quan thi van dung")
ph = 63
se_pct = sqrt(ph * (100 - ph) / 400)
print("  SE (%) =", round(se_pct, 4), " E (%) =", round(1.96 * se_pct, 4))
print("  CI (%) =", (round(ph - 1.96 * se_pct, 2), round(ph + 1.96 * se_pct, 2)))
print("Bay 4: lan lon ty le 0.63 va diem phan tram: sai so 0.0473 la 4.73 diem phan tram, KHONG phai 4.73%.")</code></pre>
<div class="out">Bay 1: dua phan tram thang vao cong thuc SE
p_hat = 63 thi 1 - p_hat = -62  va p_hat(1 - p_hat) = -3906
-&gt; so am, khong lay duoc can bac hai: True
Bay 2: E = 3 (nguyen %) trong cong thuc co mau
  (1.96/3)^2 * 0.25 = 0.1067 -&gt; lam tron len: 1 (vo ly)
  (1.96/0.03)^2 * 0.25 = 1067.11 -&gt; n = 1068
Bay 3: doi het sang % cho nhat quan thi van dung
  SE (%) = 2.414  E (%) = 4.7315
  CI (%) = (58.27, 67.73)
Bay 4: lan lon ty le 0.63 va diem phan tram: sai so 0.0473 la 4.73 diem phan tram, KHONG phai 4.73%.</div>
<ul>
<li><strong>p̂ = 63 inside p̂(1 − p̂):</strong> (1 − 63) = −62 gives a negative product with no square root. If you ever see the root of a negative number, you almost surely forgot to convert percent to decimal.</li>
<li><strong>E = 3 in the sample size:</strong> n = (1.96/3)² × 0.25 = 0.1067 rounds up to 1 person: absurd. It must be E = 0.03, giving 1068.</li>
<li><strong>Working consistently in percent</strong> is still correct: use p̂(100 − p̂) in place of p̂(1 − p̂) and the result also comes out in percent. But it is easy to slip, so just convert to decimals.</li>
<li><strong>A percentage point is not a percent:</strong> an error of 0.0473 is 4.73 percentage points, not "4.73% of 63%".</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — using % instead of decimals.</strong> Convert p̂ = 63% to 0.63 and E = 3% to 0.03 BEFORE substituting into a formula. Then sanity-check the final answer: a confidence interval for a proportion must lie in [0, 1] (or 0%–100% when rewritten), and a sample size for an error of a few percent is a whole number in the hundreds to thousands.</p></div>

<h3>8. Reading the problem: which formula</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Question 1</span><span class="lz-t">Is the data a yes/no count?</span><span class="lz-d">"proportion", "x of n …" ⇒ this lesson. Measured data (weight, ms) ⇒ lesson 7.3/7.4.</span></div>
<div class="lz-step"><span class="lz-k">Question 2</span><span class="lz-t">Given n, x (or p̂), or asked for n?</span><span class="lz-d">Given n, x ⇒ the interval p̂ ± E. Asked "how large a sample" ⇒ n = (z/E)²p(1 − p).</span></div>
<div class="lz-step"><span class="lz-k">Question 3</span><span class="lz-t">Two-sided or one-sided?</span><span class="lz-d">"lower/upper bound", "at least" ⇒ z<sub>α</sub>. Plain "interval" ⇒ z<sub>α/2</sub>.</span></div>
<div class="lz-step"><span class="lz-k">Question 4</span><span class="lz-t">Is p known beforehand?</span><span class="lz-d">No ⇒ p = 0.5. Then remember to convert % to decimals and round UP.</span></div>
</div>
<p><strong>One-sided confidence interval for a proportion</strong> (lower or upper bound, see the <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-khoang-tin-cay-mot-phia">older lesson 7.2</a>): use z<sub>α</sub> instead of z<sub>α/2</sub> and keep only one end.</p>
<div class="formula"><span class="lbl">One-sided confidence bounds for a proportion (large sample)</span>Lower bound: &nbsp;p̂ − z<sub>α</sub> · √(p̂(1 − p̂)/n) &nbsp;≤&nbsp; p<br>Upper bound: &nbsp;p &nbsp;≤&nbsp; p̂ + z<sub>α</sub> · √(p̂(1 − p̂)/n)</div>
<p>At 95% one-sided confidence α = 0.05, so z<sub>0.05</sub> = 1.645 (smaller than 1.96, because the whole 5% goes into one tail). Example 4 below works it out in full.</p>

<h3>✍ Worked examples by hand</h3>
<p><strong>Example 1 (basic) — course enrollment rate.</strong> A random survey of 400 FPTU students (assumed numbers) finds that 252 students say they will enroll in a new elective course. Find the 95% confidence interval for the proportion of students who will enroll.</p>
<ol>
<li>Recognize: yes/no count data, "proportion", two-sided 95% ⇒ p̂ ± z<sub>0.025</sub>·√(p̂(1 − p̂)/n), z<sub>0.025</sub> = 1.96.</li>
<li>p̂ = 252/400 = 0.63. Check: np̂ = 252 ≥ 5, n(1 − p̂) = 148 ≥ 5 ⇒ large sample, usable.</li>
<li>p̂(1 − p̂) = 0.63 × 0.37 = 0.2331; divide by n: 0.2331/400 = 0.00058275.</li>
<li>SE = √0.00058275 = 0.02414.</li>
<li>E = 1.96 × 0.02414 = 0.04731.</li>
<li>Interval: 0.63 − 0.04731 = 0.58269 and 0.63 + 0.04731 = 0.67731.</li>
</ol>
<p>Result: <strong>(0.5827, 0.6773)</strong>, i.e. about 58.27% to 67.73%. Conclusion in words: we are 95% confident that the proportion of students who will enroll lies between about 58.3% and 67.7%.</p>
<pre><code class="language-python">from math import sqrt

n, x = 400, 252
z = 1.96
p_hat = x / n
print("p_hat = x / n =", p_hat)
print("Dieu kien: n*p_hat =", n * p_hat, ", n*(1-p_hat) =", round(n * (1 - p_hat), 1))
se = sqrt(p_hat * (1 - p_hat) / n)
print("SE = sqrt(p_hat(1-p_hat)/n) =", round(se, 6))
E_ = z * se
print("E = z * SE =", round(E_, 5))
print(f"CI 95% = ({p_hat - E_:.4f}, {p_hat + E_:.4f})")
print(f"Dang phan tram: {100 * (p_hat - E_):.2f}% den {100 * (p_hat + E_):.2f}%")</code></pre>
<div class="out">p_hat = x / n = 0.63
Dieu kien: n*p_hat = 252.0 , n*(1-p_hat) = 148.0
SE = sqrt(p_hat(1-p_hat)/n) = 0.02414
E = z * SE = 0.04731
CI 95% = (0.5827, 0.6773)
Dang phan tram: 58.27% den 67.73%</div>
<p><strong>Example 2 (another confidence level) — 98%.</strong> Among 250 randomly chosen trial users of an app (assumed numbers), 95 create an account. Find the 98% confidence interval for the sign-up rate. Given z<sub>0.01</sub> = 2.326.</p>
<ol>
<li>Recognize: 98% two-sided ⇒ α = 0.02, α/2 = 0.01 ⇒ z = z<sub>0.01</sub> = 2.326 (given; do not use 1.96!).</li>
<li>p̂ = 95/250 = 0.38. Check: np̂ = 95, n(1 − p̂) = 155, both ≥ 5.</li>
<li>p̂(1 − p̂) = 0.38 × 0.62 = 0.2356; divide by 250: 0.0009424.</li>
<li>SE = √0.0009424 = 0.030699.</li>
<li>E = 2.326 × 0.030699 = 0.07140.</li>
<li>Interval: 0.38 − 0.0714 = 0.3086; 0.38 + 0.0714 = 0.4514.</li>
</ol>
<p>Result: <strong>(0.3086, 0.4514)</strong>, full width 0.1428. Compared with example 1 the interval is wider because we are surer (98%) and the sample is smaller (250).</p>
<pre><code class="language-python">from math import sqrt

n, x = 250, 95
z = 2.326
p_hat = x / n
print("p_hat =", p_hat, " n*p_hat =", n * p_hat, " n*(1-p_hat) =", n * (1 - p_hat))
se = sqrt(p_hat * (1 - p_hat) / n)
print("p_hat(1-p_hat) =", round(p_hat * (1 - p_hat), 4))
print("SE =", round(se, 6))
E_ = z * se
print("E = 2.326 * SE =", round(E_, 5))
print(f"CI 98% = ({p_hat - E_:.4f}, {p_hat + E_:.4f})")
print("Do rong toan phan =", round(2 * E_, 4))</code></pre>
<div class="out">p_hat = 0.38  n*p_hat = 95.0  n*(1-p_hat) = 155.0
p_hat(1-p_hat) = 0.2356
SE = 0.030699
E = 2.326 * SE = 0.0714
CI 98% = (0.3086, 0.4514)
Do rong toan phan = 0.1428</div>
<p><strong>Example 3 (sample size) — how many people to ask.</strong> A project team wants to estimate the proportion of students who use a calendar-reminder app (assumed). (a) They want to be 95% sure that p̂ is within 0.03 of p, knowing nothing about p. (b) Same as (a) but a pilot survey suggests p is about 0.20. (c) They want to be 99% confident that the error is not more than 5%, p unknown; given z<sub>0.005</sub> = 2.576.</p>
<ol>
<li>(a) Keyword "not differ … by more than 0.03" ⇒ E = 0.03; p unknown ⇒ p = 0.5. n = (1.96/0.03)² × 0.25. 1.96/0.03 = 65.3333; squared = 4268.44; times 0.25 = 1067.11 ⇒ round UP: <strong>n = 1068</strong>.</li>
<li>(b) With p ≈ 0.20: p(1 − p) = 0.2 × 0.8 = 0.16. n = 4268.44 × 0.16 = 682.95 ⇒ <strong>n = 683</strong>.</li>
<li>(c) "5%" becomes E = 0.05; z = 2.576. 2.576/0.05 = 51.52; squared = 2654.31; times 0.25 = 663.58 ⇒ <strong>n = 664</strong>.</li>
</ol>
<p>Conclusion: knowing p ≈ 0.20 in advance saves 1068 − 683 = 385 people. If the true p turns out near 0.5, then n = 683 will not be enough for E ≤ 0.03; using p = 0.5 is the safe choice when you are unsure.</p>
<pre><code class="language-python">from math import ceil

def co_mau(z, E, p=0.5):
    return ceil((z / E) ** 2 * p * (1 - p) - 1e-9)

print("(a) 95%, E = 0.03, khong biet p -&gt; p = 0.5")
print("    (z/E)^2 =", round((1.96 / 0.03) ** 2, 2), " nhan 0.25 =", round((1.96 / 0.03) ** 2 * 0.25, 2), " lam tron LEN: n =", co_mau(1.96, 0.03))
print("(b) 95%, E = 0.03, khao sat thu cho p ~ 0.20")
print("    (z/E)^2 * 0.2 * 0.8 =", round((1.96 / 0.03) ** 2 * 0.16, 2), " n =", co_mau(1.96, 0.03, 0.20))
print("(c) 99%, E = 0.05, khong biet p (z = 2.576)")
print("    (z/E)^2 =", round((2.576 / 0.05) ** 2, 2), " nhan 0.25 =", round((2.576 / 0.05) ** 2 * 0.25, 2), " n =", co_mau(2.576, 0.05))
print("Neu thi sao: E giam mot nua (0.015) thi n =", co_mau(1.96, 0.015), "(gap 4 lan)")
print("Neu thi sao: p that = 0.9 trong khi dung p = 0.5, n du dung =", co_mau(1.96, 0.03, 0.9), "so voi", co_mau(1.96, 0.03))</code></pre>
<div class="out">(a) 95%, E = 0.03, khong biet p -&gt; p = 0.5
    (z/E)^2 = 4268.44  nhan 0.25 = 1067.11  lam tron LEN: n = 1068
(b) 95%, E = 0.03, khao sat thu cho p ~ 0.20
    (z/E)^2 * 0.2 * 0.8 = 682.95  n = 683
(c) 99%, E = 0.05, khong biet p (z = 2.576)
    (z/E)^2 = 2654.31  nhan 0.25 = 663.58  n = 664
Neu thi sao: E giam mot nua (0.015) thi n = 4269 (gap 4 lan)
Neu thi sao: p that = 0.9 trong khi dung p = 0.5, n du dung = 385 so voi 1068</div>
<p><strong>Example 4 (one-sided) — a lower bound.</strong> An API is tested with 500 calls, 410 of which return a success code (assumed numbers). Find the 95% lower confidence bound for the true success rate. Given z<sub>0.05</sub> = 1.645. In words: "we are 95% sure the success rate is at least how much?"</p>
<ol>
<li>Recognize: "lower confidence bound", "at least" ⇒ one-sided, lower bound, use z<sub>α</sub> with α = 0.05 ⇒ z<sub>0.05</sub> = 1.645.</li>
<li>p̂ = 410/500 = 0.82. Check: np̂ = 410, n(1 − p̂) = 90, both ≥ 5.</li>
<li>p̂(1 − p̂) = 0.82 × 0.18 = 0.1476; divide by 500: 0.0002952; SE = √0.0002952 = 0.017181.</li>
<li>z·SE = 1.645 × 0.017181 = 0.02826.</li>
<li>Lower bound = 0.82 − 0.02826 = 0.79174.</li>
</ol>
<p>Result: <strong>p ≥ 0.7917</strong>. We are 95% confident that the API succeeds at least about 79.17% of the time. For comparison, the two-sided 95% interval is (0.7863, 0.8537): its lower end 0.7863 is below 0.7917 because it must leave room for both tails.</p>
<pre><code class="language-python">from math import sqrt

n, x = 500, 410
z = 1.645
p_hat = x / n
se = sqrt(p_hat * (1 - p_hat) / n)
print("p_hat =", p_hat, " n*p_hat =", n * p_hat, " n*(1-p_hat) =", round(n * (1 - p_hat), 1))
print("SE =", round(se, 6))
print("z_0.05 * SE =", round(z * se, 5))
print("Can duoi 95%: p &gt;=", round(p_hat - z * se, 4))
print("De so sanh, CI hai phia 95% (z = 1.96):", round(p_hat - 1.96 * se, 4), "den", round(p_hat + 1.96 * se, 4))</code></pre>
<div class="out">p_hat = 0.82  n*p_hat = 410.0  n*(1-p_hat) = 90.0
SE = 0.017181
z_0.05 * SE = 0.02826
Can duoi 95%: p &gt;= 0.7917
De so sanh, CI hai phia 95% (z = 1.96): 0.7863 den 0.8537</div>
<p><strong>Example 5 (reverse, FE level) — from an interval back to the sample size.</strong> A 95% confidence interval for a proportion p is (0.54, 0.66). Roughly what sample size n was used? (z<sub>0.025</sub> = 1.96).</p>
<ol>
<li>Recognize: given the interval, find n ⇒ recover p̂ and E from the two endpoints.</li>
<li>p̂ = (0.54 + 0.66)/2 = 0.60 (the midpoint). E = (0.66 − 0.54)/2 = 0.06 (the half-length, NOT 0.12).</li>
<li>From E = z·√(p̂(1 − p̂)/n) solve n = p̂(1 − p̂)·(z/E)².</li>
<li>z/E = 1.96/0.06 = 32.667; squared = 1067.11; p̂(1 − p̂) = 0.6 × 0.4 = 0.24.</li>
<li>n = 0.24 × 1067.11 = 256.11.</li>
</ol>
<p>Result: <strong>n ≈ 256</strong>. Checking back with n = 256 gives E = 0.06001, matching 0.06. If you mistakenly take E = 0.12 (the full width) you get n ≈ 64, off by a factor of four.</p>
<pre><code class="language-python">a, b = 0.54, 0.66
z = 1.96
p_hat = (a + b) / 2
E_ = (b - a) / 2
print("p_hat = (a + b)/2 =", round(p_hat, 4))
print("E = (b - a)/2 =", round(E_, 4))
n = p_hat * (1 - p_hat) * (z / E_) ** 2
print("n = p_hat(1-p_hat) * (z/E)^2 =", round(n, 2))
print("Thu lai voi n = 256: E =", round(z * (p_hat * (1 - p_hat) / 256) ** 0.5, 5))
print("Neu nham E = b - a = 0.12 thi n =", round(p_hat * (1 - p_hat) * (z / 0.12) ** 2, 2))</code></pre>
<div class="out">p_hat = (a + b)/2 = 0.6
E = (b - a)/2 = 0.06
n = p_hat(1-p_hat) * (z/E)^2 = 256.11
Thu lai voi n = 256: E = 0.06001
Neu nham E = b - a = 0.12 thi n = 64.03</div>

<h3>🐍 Check it with Python</h3>
<p>The Python blocks above already checked each example and each concept (the shape of p̂, z, coverage, 100 intervals, width, p(1 − p), the percent trap). The summary program below collects the two tools you will use again and again (the interval and the sample size), reruns the four intervals and four sample sizes of this lesson, then simulates 2000 surveys to show that the "95%" interval really contains p about 95% of the time when the sample is large (p = 0.3, n = 400). To run it yourself: save it as a file (for example <code>ty_le.py</code>) and type <code>python3 ty_le.py</code> (Mac) or <code>py ty_le.py</code> (Windows). Only the standard library is needed: <code>math</code> for <code>sqrt</code>, <code>ceil</code>; <code>statistics.NormalDist</code> for z; <code>random</code> with <code>random.seed(…)</code> so results repeat.</p>
<pre><code class="language-python">import random
from math import sqrt, ceil
from statistics import NormalDist

def z_tc(do_tin_cay, mot_phia=False):
    a = 1 - do_tin_cay
    return NormalDist().inv_cdf(1 - (a if mot_phia else a / 2))

def ci_ty_le(x, n, do_tin_cay=0.95):
    p = x / n
    e = z_tc(do_tin_cay) * sqrt(p * (1 - p) / n)
    du_dieu_kien = x &gt;= 5 and n - x &gt;= 5
    return round(p - e, 4), round(p + e, 4), du_dieu_kien

def co_mau(z, e, p=0.5):
    return ceil((z / e) ** 2 * p * (1 - p) - 1e-9)

print("Khoang tin cay (x, n, do tin cay) -&gt; (can duoi, can tren, du dieu kien mau lon?)")
for x, n, c in ((252, 400, 0.95), (95, 250, 0.98), (330, 600, 0.95), (4, 200, 0.95)):
    print(f"  x = {x}, n = {n}, {c:.0%}:", ci_ty_le(x, n, c))
print("Co mau (z, E, p):")
print("  95%, E = 0.03, p = 0.5 :", co_mau(z_tc(0.95), 0.03))
print("  95%, E = 0.01, p = 0.5 :", co_mau(1.96, 0.01))
print("  99%, E = 0.05, p = 0.5 :", co_mau(2.576, 0.05))
print("  95%, E = 0.04, p = 0.15:", co_mau(1.96, 0.04, 0.15))
random.seed(2026)
dung, lan, p, n = 0, 2000, 0.3, 400
for _ in range(lan):
    x = sum(1 for _ in range(n) if random.random() &lt; p)
    lo, hi, _ok = ci_ty_le(x, n)
    dung += lo &lt;= p &lt;= hi
print(f"Mo phong {lan} khao sat, p = {p}, n = {n}: {dung / lan:.4f} khoang chua p (ky vong ~ 0.95)")</code></pre>
<div class="out">Khoang tin cay (x, n, do tin cay) -&gt; (can duoi, can tren, du dieu kien mau lon?)
  x = 252, n = 400, 95%: (0.5827, 0.6773, True)
  x = 95, n = 250, 98%: (0.3086, 0.4514, True)
  x = 330, n = 600, 95%: (0.5102, 0.5898, True)
  x = 4, n = 200, 95%: (0.0006, 0.0394, False)
Co mau (z, E, p):
  95%, E = 0.03, p = 0.5 : 1068
  95%, E = 0.01, p = 0.5 : 9604
  99%, E = 0.05, p = 0.5 : 664
  95%, E = 0.04, p = 0.15: 307
Mo phong 2000 khao sat, p = 0.3, n = 400: 0.9505 khoang chua p (ky vong ~ 0.95)</div>
<p>The last item of each interval says whether "the large-sample condition holds": x = 4, n = 200 gives the interval (0.0006, 0.0394) with False, meaning the formula is not trustworthy even though n = 200. The function uses the exact z = 1.95996, so the last digit may differ from a hand calculation with 1.96; the exam picks the answer using the z given (usually 1.96), and any difference is usually in the fourth decimal place. The "- 1e-9" in <code>co_mau</code> prevents a floating-point effect that would round an exact integer (like 9604.0) up to 9605 by mistake.</p>

<h3>🎯 What the exam asks</h3>
<p><strong>Question types for this topic (PT and FE):</strong></p>
<ul>
<li>Given a sample size and a count ("a survey of 300 … 112 favor …"), find a two-sided 90%, 95% or 98% confidence interval for the proportion (with z provided); the distractors use the wrong z, forget the root, or use p = 0.5 in the SE.</li>
<li>"How large a sample is needed in order to be 99% confident that the sample proportion will not differ from the true proportion by more than 4%" (the real exams also have a 6% version): the answer is n rounded up; the distractors round down, forget the 0.25, or use 0.5 instead of 0.25.</li>
<li>Given a computed interval ("(0.438, 0.642)") and asked for an inference: is the proportion equal to 0.60? The correct answer is "maybe" (0.60 lies inside, so it is a believable value); the distractors are "definitely yes/no" or "90% sure".</li>
<li>Given the interval, find p̂ = (a + b)/2, E = (b − a)/2, or n; the distractors confuse E with the full width.</li>
<li>Concept questions: p = 0.5 gives the largest n; the large-sample condition; when to round up.</li>
</ul>
<p><strong>Six practice questions (numbers differ from the real exams; answers checked by program 12, shown right after question 6):</strong></p>
<p><strong>Question 1.</strong> A random survey of 600 students finds that 330 support a proposal. What is the two-sided 95% confidence interval for the proportion of all students who support it? Given z<sub>0.025</sub> = 1.96; z<sub>0.05</sub> = 1.645.<br>
A. (0.5100, 0.5900) &nbsp; B. (0.5102, 0.5898) &nbsp; C. (0.5166, 0.5834) &nbsp; D. (0.5484, 0.5516)</p>
<p>Answer <strong>B</strong>. p̂ = 330/600 = 0.55; SE = √(0.55 × 0.45/600) = 0.02031; E = 1.96 × 0.02031 = 0.0398; interval 0.55 ± 0.0398. A uses p = 0.5 in the SE (the most tempting because it differs from the answer by only 0.0002; but the SE must use p̂ = 0.55), C uses z = 1.645 (90%), D forgets the root over n (uses √(p̂(1 − p̂))/n).</p>
<p><strong>Question 2.</strong> How large a sample is needed in order to be 99% confident that the sample proportion will not differ from the true proportion by more than 5%? Nothing is known about p. Given z<sub>0.005</sub> = 2.576.<br>
A. 663 &nbsp; B. 1328 &nbsp; C. 2655 &nbsp; D. 664</p>
<p>Answer <strong>D</strong>. E = 0.05, p = 0.5: n = (2.576/0.05)² × 0.25 = 2654.31 × 0.25 = 663.58 ⇒ round up to 664. A rounds down (663.58 → 663), B uses 0.5 instead of 0.25 (1327.2 → 1328), C forgets to multiply by p(1 − p) (2654.31 → 2655).</p>
<p><strong>Question 3.</strong> An earlier study estimated the proportion of students who own a personal laptop at 0.15. What is the minimum sample size needed to be 95% confident that the new estimate is off by at most 0.04 from the true proportion? Given z<sub>0.025</sub> = 1.96.<br>
A. 307 &nbsp; B. 306 &nbsp; C. 601 &nbsp; D. 2401</p>
<p>Answer <strong>A</strong>. With p ≈ 0.15 use p(1 − p) = 0.15 × 0.85 = 0.1275; (1.96/0.04)² = 2401; n = 2401 × 0.1275 = 306.13 ⇒ round up to 307. B rounds down, C ignores the earlier study (p = 0.5: 600.25 → 601), D forgets p(1 − p). Note: if the problem gives p, use it, not 0.5.</p>
<p><strong>Question 4.</strong> A two-sided 95% confidence interval for a proportion p is (0.42, 0.58). Which value is closest to the sample size used? Given z<sub>0.025</sub> = 1.96; z<sub>0.05</sub> = 1.645; z<sub>0.005</sub> = 2.576.<br>
A. 38 &nbsp; B. 106 &nbsp; C. 150 &nbsp; D. 260</p>
<p>Answer <strong>C</strong>. p̂ = (0.42 + 0.58)/2 = 0.5; E = (0.58 − 0.42)/2 = 0.08; n = 0.5 × 0.5 × (1.96/0.08)² = 0.25 × 600.25 = 150.06 ≈ 150. A uses E = 0.16 (the full width) giving 37.52, B uses z = 1.645 (105.7), D uses z = 2.576 (259.21). Note: the distractors correspond to errors in E or z.</p>
<p><strong>Question 5.</strong> For which sample below can we use the large-sample confidence interval p̂ ± z·√(p̂(1 − p̂)/n) (rule np̂ ≥ 5 and n(1 − p̂) ≥ 5)?<br>
A. n = 30, x = 2 &nbsp; B. n = 200, x = 4 &nbsp; C. n = 15, x = 14 &nbsp; D. n = 40, x = 20</p>
<p>Answer <strong>D</strong>. D has np̂ = 20 and n(1 − p̂) = 20. A: x = 2 &lt; 5. B: x = 4 &lt; 5 even though n = 200 looks large (the "big n" trap). C: n(1 − p̂) = 1 &lt; 5 (almost every observation is a "yes").</p>
<p><strong>Question 6.</strong> Among 300 test requests, 36 fail (assumed numbers). What is the 95% one-sided upper confidence bound for the true failure rate? Given z<sub>0.05</sub> = 1.645; z<sub>0.025</sub> = 1.96.<br>
A. 0.1568 &nbsp; B. 0.1509 &nbsp; C. 0.0891 &nbsp; D. 0.1675</p>
<p>Answer <strong>B</strong>. p̂ = 36/300 = 0.12; SE = √(0.12 × 0.88/300) = 0.018762; upper bound = 0.12 + 1.645 × 0.018762 = 0.12 + 0.03086 = 0.1509. A uses z = 1.96 (two-sided), C is the lower bound (0.12 − 0.03086), D uses p = 0.5 in the SE (0.12 + 1.645 × 0.5/√300).</p>
<p>The program that checks the answers of all six questions, including the values of the distractors:</p>
<pre><code class="language-python">from math import sqrt, ceil

def lam(x):
    return ceil(x - 1e-9)

print("Cau 1: n = 600, x = 330, 95%")
n, x = 600, 330
p = x / n
e = 1.96 * sqrt(p * (1 - p) / n)
print("  dung        :", round(p - e, 4), round(p + e, 4))
e5 = 1.96 * sqrt(0.25 / n)
print("  dung p = 0.5:", round(p - e5, 4), round(p + e5, 4))
e90 = 1.645 * sqrt(p * (1 - p) / n)
print("  dung z=1.645:", round(p - e90, 4), round(p + e90, 4))
ek = 1.96 * sqrt(p * (1 - p)) / n
print("  quen can n  :", round(p - ek, 4), round(p + ek, 4))
print("Cau 2: 99%, E = 0.05, khong biet p, z = 2.576")
print("  dung:", lam((2.576 / 0.05) ** 2 * 0.25), " lam tron xuong:", int((2.576 / 0.05) ** 2 * 0.25),
      " quen 0.25:", lam((2.576 / 0.05) ** 2), " dung 0.5 thay 0.25:", lam((2.576 / 0.05) ** 2 * 0.5))
print("Cau 3: 95%, E = 0.04, nghien cuu truoc p = 0.15")
print("  dung:", lam((1.96 / 0.04) ** 2 * 0.15 * 0.85), " lam tron xuong:", int((1.96 / 0.04) ** 2 * 0.15 * 0.85),
      " dung p = 0.5:", lam((1.96 / 0.04) ** 2 * 0.25), " quen p(1-p):", lam((1.96 / 0.04) ** 2))
print("Cau 4: CI 95% la (0.42, 0.58): tim n")
E_ = round((0.58 - 0.42) / 2, 4)
print("  p_hat = 0.5, E =", E_, " n =", round(0.25 * (1.96 / E_) ** 2, 2))
print("  nham E = do rong 0.16:", round(0.25 * (1.96 / 0.16) ** 2, 2), " nham z = 1.645:", round(0.25 * (1.645 / E_) ** 2, 2), " nham z = 2.576:", round(0.25 * (2.576 / E_) ** 2, 2))
print("Cau 5: dieu kien mau lon n*p_hat &gt;= 5 va n*(1-p_hat) &gt;= 5")
for ten, n, x in (("A", 30, 2), ("B", 200, 4), ("C", 15, 14), ("D", 40, 20)):
    print(f"  {ten}: n = {n}, x = {x}: n*p_hat = {x}, n*(1-p_hat) = {n - x}, dat? {x &gt;= 5 and n - x &gt;= 5}")
print("Cau 6: can tren mot phia 95%, n = 300, x = 36, z_0.05 = 1.645")
n, x = 300, 36
p = x / n
se = sqrt(p * (1 - p) / n)
print("  p_hat =", p, " SE =", round(se, 6))
print("  dung (z=1.645):", round(p + 1.645 * se, 4))
print("  nham z=1.96   :", round(p + 1.96 * se, 4))
print("  can duoi      :", round(p - 1.645 * se, 4))
print("  dung p=0.5 o SE:", round(p + 1.645 * sqrt(0.25 / n), 4))</code></pre>
<div class="out">Cau 1: n = 600, x = 330, 95%
  dung        : 0.5102 0.5898
  dung p = 0.5: 0.51 0.59
  dung z=1.645: 0.5166 0.5834
  quen can n  : 0.5484 0.5516
Cau 2: 99%, E = 0.05, khong biet p, z = 2.576
  dung: 664  lam tron xuong: 663  quen 0.25: 2655  dung 0.5 thay 0.25: 1328
Cau 3: 95%, E = 0.04, nghien cuu truoc p = 0.15
  dung: 307  lam tron xuong: 306  dung p = 0.5: 601  quen p(1-p): 2401
Cau 4: CI 95% la (0.42, 0.58): tim n
  p_hat = 0.5, E = 0.08  n = 150.06
  nham E = do rong 0.16: 37.52  nham z = 1.645: 105.7  nham z = 2.576: 259.21
Cau 5: dieu kien mau lon n*p_hat &gt;= 5 va n*(1-p_hat) &gt;= 5
  A: n = 30, x = 2: n*p_hat = 2, n*(1-p_hat) = 28, dat? False
  B: n = 200, x = 4: n*p_hat = 4, n*(1-p_hat) = 196, dat? False
  C: n = 15, x = 14: n*p_hat = 14, n*(1-p_hat) = 1, dat? False
  D: n = 40, x = 20: n*p_hat = 20, n*(1-p_hat) = 20, dat? True
Cau 6: can tren mot phia 95%, n = 300, x = 36, z_0.05 = 1.645
  p_hat = 0.12  SE = 0.018762
  dung (z=1.645): 0.1509
  nham z=1.96   : 0.1568
  can duoi      : 0.0891
  dung p=0.5 o SE: 0.1675</div>
<p><strong>Quick tips and self-checks:</strong></p>
<ul>
<li>Estimate the size: with p̂ near 0.5, SE ≈ 0.5/√n. Question 1: 0.5/√600 = 0.0204, E ≈ 1.96 × 0.0204 ≈ 0.04, interval 0.55 ± 0.04, so quickly narrow to B (or A), then compute carefully to tell them apart.</li>
<li>A confidence interval lies in [0, 1]; its center is p̂; the two ends are symmetric about p̂. A one-sided upper bound must be LARGER than p̂, a lower bound SMALLER.</li>
<li>Sample-size questions: the result is always a whole number; even a small fractional part is rounded up. Reference value: 95%, E = 0.03, p = 0.5 ⇒ 1068.</li>
<li>If you see "%" in the problem: convert to a decimal immediately.</li>
<li>Read the words: "within / not differ by more than" ⇒ E; "at least" ⇒ lower bound; "at most" ⇒ upper bound.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — the "almost right" answer from a small mistake.</strong> Exams like to plant answers from using p = 0.5 in the SE (when p̂ ≈ 0.5 it differs only in the fourth decimal) or from rounding down (off by exactly 1). Both look very much like the correct answer; to be sure, compute all the digits and remember the rules: the SE uses p̂, the sample size is rounded up.</p></div>

<h3>How it works at a company</h3>
<p>A/B tests (comparing two interface versions), conversion rate, a service's 5xx error rate, the fraction of users who click a button, a test suite's pass rate: all are proportions. Here is a hypothetical case on cuongthai.com: after changing the sign-up form, 1240 page visits (assumed numbers) produced 87 successful sign-ups.</p>
<pre><code class="language-python">from math import sqrt, ceil

n, x = 1240, 87
p_hat = x / n
se = sqrt(p_hat * (1 - p_hat) / n)
e = 1.96 * se
print("Form dang ky moi (so gia dinh): n =", n, ", x =", x)
print("p_hat =", round(p_hat, 4), " n*p_hat =", x, " n*(1-p_hat) =", n - x)
print(f"CI 95% = ({p_hat - e:.4f}, {p_hat + e:.4f})")
print(f"Dang phan tram: {100 * (p_hat - e):.2f}% den {100 * (p_hat + e):.2f}%")
print("Muon biet ty le dang ky chinh xac them mot diem phan tram (E = 0.005), 95%:")
print("  neu biet p ~ 0.07:", ceil((1.96 / 0.005) ** 2 * 0.07 * 0.93 - 1e-9), "luot")
print("  neu dung p = 0.5 :", ceil((1.96 / 0.005) ** 2 * 0.25 - 1e-9), "luot")</code></pre>
<div class="out">Form dang ky moi (so gia dinh): n = 1240 , x = 87
p_hat = 0.0702  n*p_hat = 87  n*(1-p_hat) = 1153
CI 95% = (0.0559, 0.0844)
Dang phan tram: 5.59% den 8.44%
Muon biet ty le dang ky chinh xac them mot diem phan tram (E = 0.005), 95%:
  neu biet p ~ 0.07: 10004 luot
  neu dung p = 0.5 : 38416 luot</div>
<p>The 95% interval is 5.59% to 8.44%: the true sign-up rate could be as low as 5.6% or as high as 8.4%. To narrow it to ±0.5 percentage points (E = 0.005) you need about 10004 visits if you believe the rate is around 0.07, and 38416 visits if you use p = 0.5. Practical lesson: before running an experiment, compute n to know how long to wait; p = 0.5 is the safe choice when nothing is known, and when you have old data use the old p to save time.</p>
<ul>
<li><strong>Real tools:</strong> Excel: <code>=SQRT(p*(1-p)/n)</code> for the SE, <code>=NORM.S.INV(0.975)</code> for z = 1.96. SQL: <code>SUM(CASE WHEN … THEN 1 ELSE 0 END)</code> to count x and <code>COUNT(*)</code> for n. Python: <code>statistics.NormalDist().inv_cdf(0.975)</code>; the statsmodels library has a <code>proportion_confint</code> function (including the Wilson method, see the advanced part).</li>
<li><strong>Caution:</strong> if errors are rare (say 3 failed requests out of 2000) then np̂ is small and this lesson's formula is not reliable (section 3); see the advanced part.</li>
<li><strong>To go deeper:</strong> A/B test design and sample size in the Statistics &amp; Data Science course: <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-2-thiet-ke">lesson 8.2</a>, power and sample size <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-4-luc-co-mau">lesson 5.4</a>. The basics of confidence intervals appear in <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-4-khoang-tin-cay">lesson 4.4</a>.</li>
</ul>

<h3>What the interviewer will ask</h3>
<ul>
<li><strong>"A national opinion poll asks only about a thousand people, how can that be enough?"</strong> The standard error √(p(1 − p)/n) depends only on n, not on the size of the population (as long as the sample is small relative to the population and chosen randomly). n = 1068 gives E = 0.03 at 95%, whether the population is a million or a hundred million.</li>
<li><strong>"To make the estimate twice as precise (E halved), how many more people are needed?"</strong> Four times as many, because E is proportional to 1/√n.</li>
<li><strong>"You ran 300 test requests with 0 errors; does that mean the error rate is 0?"</strong> No. This lesson's formula gives the empty interval (0, 0), which is nonsense. How to answer: you can only show that the error rate is small; the rule of three gives an upper bound of about 3/n = 1% at 95% confidence (advanced part).</li>
</ul>

<h3>★ Advanced / beyond the textbook (not on the exam)</h3>
<p>The formula in this lesson (the Wald interval) is weak when p is near 0 or 1 or n is small, as the coverage 0.6354 in section 3 showed. Modern statistics often uses the <strong>Wilson</strong> interval: its center and width are adjusted by z²/n so that coverage is steadier. The program below compares the exact coverage of the two intervals, and shows the rule of three when no failures occur.</p>
<pre><code class="language-python">from math import comb, sqrt

def wald(x, n, z=1.96):
    p = x / n
    e = z * sqrt(p * (1 - p) / n)
    return p - e, p + e

def wilson(x, n, z=1.96):
    p = x / n
    mau = 1 + z * z / n
    tam = (p + z * z / (2 * n)) / mau
    nua = z * sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / mau
    return tam - nua, tam + nua

def phu(kieu, p, n):
    return sum(comb(n, x) * p ** x * (1 - p) ** (n - x) for x in range(n + 1) if kieu(x, n)[0] &lt;= p &lt;= kieu(x, n)[1])

print("Ngoai giao trinh: Wald (cong thuc bai nay) vs Wilson, do phu chinh xac, 95%")
print("p      n     Wald     Wilson")
for p, n in ((0.5, 100), (0.1, 50), (0.05, 50), (0.02, 50)):
    print(f"{p:&lt;5} {n:&lt;5d} {phu(wald, p, n):.4f}   {phu(wilson, p, n):.4f}")
print("x = 0 thi Wald cho:", wald(0, 50), "- khoang rong 0, vo ly")
print("x = 0, n = 50, Wilson:", tuple(round(v, 4) for v in wilson(0, 50)))
print("Quy tac ba (rule of three): 0 loi trong n = 300 yeu cau, can tren 95% xap xi 3/n =", round(3 / 300, 4))
print("Can tren chinh xac 1 - 0.05^(1/n) =", round(1 - 0.05 ** (1 / 300), 4))</code></pre>
<div class="out">Ngoai giao trinh: Wald (cong thuc bai nay) vs Wilson, do phu chinh xac, 95%
p      n     Wald     Wilson
0.5   100   0.9431   0.9431
0.1   50    0.8789   0.9703
0.05  50    0.9199   0.9622
0.02  50    0.6354   0.9216
x = 0 thi Wald cho: (0.0, 0.0) - khoang rong 0, vo ly
x = 0, n = 50, Wilson: (0.0, 0.0714)
Quy tac ba (rule of three): 0 loi trong n = 300 yeu cau, can tren 95% xap xi 3/n = 0.01
Can tren chinh xac 1 - 0.05^(1/n) = 0.0099</div>
<p>For p = 0.02, n = 50, Wald covers only 0.6354 while Wilson covers 0.9216. When x = 0, Wald gives (0, 0) while Wilson gives (0, 0.0714). This is not on the MAS291 exam, but is worth remembering when you measure rare error rates at work. Another formula-free approach is the bootstrap (lesson 4.3 of the Statistics &amp; Data Science course: <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-3-bootstrap">Bootstrap</a>).</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Compute by hand on paper FIRST: a group of friends in a dorm randomly surveys 180 students (assumed numbers) and 117 say they use the shared kitchen. Find the 90% confidence interval for the proportion who use the shared kitchen (z<sub>0.05</sub> = 1.645).</li>
<li>From the p̂ you just found, compute the sample size for E = 0.03 at 90% (a) using p̂ as p, (b) with p unknown.</li>
<li>Write a Python program using the <code>ci_ty_le</code> and <code>co_mau</code> functions above and compare.</li>
<li>Try a change: if the sample were only 18 students with 12 yes answers, what are np̂ and n(1 − p̂), and may you use the formula?</li>
</ol>
<p><strong>Done when:</strong> by hand you get p̂ = 0.65, SE ≈ 0.0356, E ≈ 0.0585 and the interval (0.5915, 0.7085); n is 685 and 752 respectively; your program prints the same numbers (compare with the output below); for the 18-person sample: np̂ = 12, n(1 − p̂) = 6, both ≥ 5 so it just meets the condition (but right at the threshold).</p></div>
<pre><code class="language-python">from math import sqrt, ceil

n, x = 180, 117
z = 1.645
p_hat = x / n
se = sqrt(p_hat * (1 - p_hat) / n)
e = z * se
print("p_hat =", round(p_hat, 4), " n*p_hat =", x, " n*(1-p_hat) =", n - x)
print("SE =", round(se, 5), " E =", round(e, 5))
print(f"CI 90% = ({p_hat - e:.4f}, {p_hat + e:.4f})")
print("n de E = 0.03 (90%), dung p_hat lam p:", ceil((z / 0.03) ** 2 * p_hat * (1 - p_hat) - 1e-9))
print("n de E = 0.03 (90%), khong biet p    :", ceil((z / 0.03) ** 2 * 0.25 - 1e-9))</code></pre>
<div class="out">p_hat = 0.65  n*p_hat = 117  n*(1-p_hat) = 63
SE = 0.03555  E = 0.05848
CI 90% = (0.5915, 0.7085)
n de E = 0.03 (90%), dung p_hat lam p: 685
n de E = 0.03 (90%), khong biet p    : 752</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">proportion</span><span class="v">the fraction of a population with a given property; symbol p. Always between 0 and 1.</span></div>
<div class="kv"><span class="k">sample proportion p̂</span><span class="v">p̂ = x/n, the point estimate of p.</span></div>
<div class="kv"><span class="k">standard error</span><span class="v">the standard deviation of p̂, estimated by √(p̂(1 − p̂)/n).</span></div>
<div class="kv"><span class="k">margin of error E</span><span class="v">E = z<sub>α/2</sub> · SE, the half-length of the interval; the full length is 2E.</span></div>
<div class="kv"><span class="k">large-sample</span><span class="v">the normal-approximation condition: np̂ ≥ 5 and n(1 − p̂) ≥ 5.</span></div>
<div class="kv"><span class="k">sample size</span><span class="v">n = (z<sub>α/2</sub>/E)²·p(1 − p), rounded UP; if p is unknown use 0.5.</span></div>
<div class="kv"><span class="k">one-sided bound</span><span class="v">uses z<sub>α</sub>; "at least" is a lower bound, "at most" an upper bound.</span></div>
<div class="kv"><span class="k">percentage point</span><span class="v">the unit for the difference of two proportions or for an error: 0.0473 is 4.73 percentage points.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>The sample proportion p̂ = x/n is the average of 0/1 data; it has E(p̂) = p and standard deviation √(p(1 − p)/n), so for a large sample it is approximately normal.</li>
<li>Two-sided confidence interval: p̂ ± z<sub>α/2</sub>·√(p̂(1 − p̂)/n); a one-sided bound uses z<sub>α</sub> and only one end.</li>
<li>Large-sample condition: np̂ ≥ 5 and n(1 − p̂) ≥ 5 (count both "yes" and "no"); otherwise the true coverage falls below 95% (0.6354 at p = 0.02, n = 50).</li>
<li>Sample size: n = (z<sub>α/2</sub>/E)²·p(1 − p), rounded UP; if p is unknown use p = 0.5 because p(1 − p) = 0.25 − (p − 0.5)² is largest at 0.5. Landmark: 95%, E = 0.03 ⇒ 1068.</li>
<li>Halving E needs 4 times as large an n; higher confidence means a wider interval.</li>
<li>Always convert % to decimals (0.63, 0.03) before substituting; "95%" describes the procedure, not a probability for p; a big but biased sample (Literary Digest 1936) is still wrong.</li>
</ul>
<p>Next: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-6-lab">7.6 — Chapter 7 exercises</a>, then <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-5-kiem-dinh-ty-le">8.5 — testing a proportion</a> and <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-6-hai-ty-le-di-sau">9.6 — two proportions in depth</a>. Practice exams at the <a href="/exam?course=MAS291">MAS291 exam room</a>.</p>
<a class="link-card" href="https://en.wikipedia.org/wiki/Binomial_proportion_confidence_interval" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Binomial proportion confidence interval (Wikipedia)</span><span class="lc-sub">Ways to build a confidence interval for a proportion: this lesson's formula (Wald), Wilson and others.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/The_Literary_Digest" target="_blank" rel="noopener">
  <span class="lc-ico">🗳</span>
  <span class="lc-body"><span class="lc-title">The Literary Digest (Wikipedia)</span><span class="lc-sub">The story of the 1936 poll: a huge sample, but chosen with bias, so the prediction was wrong.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Python — statistics module</span><span class="lc-sub">NormalDist.inv_cdf computes z<sub>α/2</sub> in every program of this lesson.</span></span>
</a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-2-thiet-ke">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Statistics &amp; Data Science — lesson 8.2</span><span class="lc-sub">A/B test design: hypotheses, metrics, sample size; directly applies this lesson's conversion rate.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 7 · Bài 7.5 · Montgomery mục 8.4 — Large-Sample Confidence Interval for a Population Proportion (khoảng tin cậy mẫu lớn cho tỷ lệ tổng thể)</span>
<h2>Tỷ lệ cũng là một trung bình: p̂ ± z·√(p̂(1 − p̂)/n), và cỡ mẫu chọn được trước khi khảo sát</h2>
<p class="lead">Các bài 7.3 và 7.4 ước lượng một trung bình. Nhưng rất nhiều câu hỏi ngoài đời là "bao nhiêu phần trăm?": bao nhiêu sinh viên sẽ đăng ký, bao nhiêu request lỗi, bao nhiêu người bấm nút. Bài này dạy khoảng tin cậy cho một tỷ lệ (proportion), điều kiện "mẫu lớn", cách chọn cỡ mẫu n trước khi đi khảo sát (kể cả khi chưa biết p, dùng p = 0.5), và cái bẫy ghi phần trăm thay vì số thập phân.</p>
<div class="callout ok"><strong>Phần này ứng với:</strong> Montgomery &amp; Runger mục <strong>8.4 Large-Sample Confidence Interval for a Population Proportion</strong> (gồm cả phần "choice of sample size" và khoảng một phía). FLM <strong>buổi 39–40</strong> (Ch8 Montgomery), CLO7; trên web chương này đánh số là Chương 7. Cần nhớ từ trước: nhị thức ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-5-deu-nhi-thuc">bài 3.5</a>, xấp xỉ chuẩn cho nhị thức ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-8-xap-xi-chuan-di-sau">bài 4.8</a>, CLT ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-4-clt-di-sau">bài 6.4</a>, và cách dựng khoảng ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-3-ci-biet-sigma">bài 7.3</a> (cỡ mẫu n = (zσ/E)² ở đó có họ hàng gần với bài này). Bản tóm tắt cũ: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-khoang-tin-cay">bài 7.1</a> và <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-phan-phoi-mau-ty-le-hieu">bài 6.2 (phân phối mẫu của tỷ lệ)</a>. Bài kế tiếp: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-6-lab">7.6 — bài tập chương 7</a>.</div>

<h3>0. Đọc ký hiệu và từ khoá trước khi vào bài</h3>
<p>Mỗi ký hiệu là một câu nói thường. Đọc to từng dòng một lần.</p>
<div class="kv-grid">
<div class="kv"><span class="k">p (đọc "pê thường")</span><span class="v">tỷ lệ THẬT của tổng thể (population proportion), ví dụ 0.63 nghĩa là 63% toàn bộ sinh viên có tính chất đang xét. Không biết, đây là cái ta ước lượng.</span></div>
<div class="kv"><span class="k">p̂ (đọc "pê hát", pê đội nón)</span><span class="v">tỷ lệ MẪU (sample proportion) = số người có tính chất ÷ cỡ mẫu. Là một số cụ thể tính từ dữ liệu. "Nón" trong thống kê luôn báo hiệu "đây là con số ước lượng từ mẫu".</span></div>
<div class="kv"><span class="k">X (đọc "ích hoa")</span><span class="v">số quan sát "thành công" (đếm được trong mẫu): số người nói có, số request lỗi… Ở đây "thành công" chỉ là tên gọi, không có nghĩa tốt.</span></div>
<div class="kv"><span class="k">n</span><span class="v">cỡ mẫu (sample size), tức số người/số quan sát được hỏi.</span></div>
<div class="kv"><span class="k">√(…) (đọc "căn của …")</span><span class="v">căn bậc hai của cả biểu thức trong ngoặc, tính SAU CÙNG sau khi đã nhân và chia xong.</span></div>
<div class="kv"><span class="k">z<sub>α/2</sub> (đọc "zê an-pha trên hai")</span><span class="v">giá trị trên trục z có diện tích α/2 ở đuôi PHẢI của phân phối chuẩn tắc. z<sub>0.025</sub> = 1.96 (độ tin cậy 95%).</span></div>
<div class="kv"><span class="k">E</span><span class="v">biên sai số (margin of error) = nửa độ dài khoảng tin cậy = sai lệch tối đa |p − p̂| mà ta chấp nhận. Là một SỐ THẬP PHÂN (0.03), không phải phần trăm (3%).</span></div>
<div class="kv"><span class="k">≈ (đọc "xấp xỉ")</span><span class="v">gần bằng. Khoảng tin cậy bài này là xấp xỉ (dựa vào CLT), không chính xác tuyệt đối.</span></div>
</div>
<p><strong>Từ khoá tiếng Anh trong đề báo hiệu dạng bài:</strong> "<em>proportion</em>" (tỷ lệ), "<em>percentage of …</em>" (phần trăm của …), "<em>favor / prefer / defective / fail</em>" (ủng hộ / thích hơn / lỗi / hỏng) ⇒ dữ liệu đếm "có/không", dùng công thức tỷ lệ của bài này (KHÔNG có σ hay s) · "<em>survey of n …, x of them …</em>" ⇒ p̂ = x/n · "<em>how large a sample is needed</em>" hoặc "<em>how many … must be sampled</em>" (cần mẫu cỡ bao nhiêu) ⇒ công thức cỡ mẫu · "<em>will not differ from the true proportion by more than …</em>" (sai khác tỷ lệ thật không quá …) ⇒ E · "<em>be 99% confident</em>" (tin tưởng 99%) ⇒ z<sub>0.005</sub> · "<em>no estimate of p is available</em>" hoặc "<em>nothing is known</em>" ⇒ dùng p = 0.5 · "<em>a previous study / preliminary estimate suggests …</em>" (nghiên cứu trước gợi ý) ⇒ dùng p đó · "<em>lower / upper confidence bound</em>" hoặc "<em>at least / at most</em>" ⇒ một phía, z<sub>α</sub> · "<em>large sample</em>" ⇒ đề cho phép dùng xấp xỉ chuẩn.</p>

<h3>1. Tỷ lệ là trung bình của các số 0 và 1: vì sao p̂ có dạng chuông</h3>
<p>Bài 7.3 và 7.4 ước lượng trung bình μ bằng x̄. Bài này ước lượng tỷ lệ p bằng p̂. Hai việc giống nhau hơn bạn tưởng. Cho mỗi sinh viên được hỏi một con số: 1 nếu sẽ đăng ký, 0 nếu không. Cộng các số này lại bằng X (số người nói có). Trung bình của các số 0/1 chính là X/n = p̂. Nghĩa là <strong>tỷ lệ mẫu chỉ là trung bình mẫu của dữ liệu 0/1</strong>, nên mọi thứ ta biết về x̄ (CLT, sai số chuẩn, khoảng tin cậy) dùng được.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Mỗi người được hỏi</span><span class="lz-v">Một con số 0 hoặc 1 (phép thử Bernoulli) với xác suất 1 là p. Trung bình của nó là p, phương sai là p(1 − p).</span></div>
<div class="lz-layer"><span class="lz-k">Cả mẫu n người</span><span class="lz-v">X = số người có tính chất ~ nhị thức(n, p) (bài 3.5): E(X) = np, V(X) = np(1 − p).</span></div>
<div class="lz-layer"><span class="lz-k">Tỷ lệ mẫu p̂ = X/n</span><span class="lz-v">E(p̂) = p (không chệch), V(p̂) = p(1 − p)/n, tức sai số chuẩn là √(p(1 − p)/n). Chia X cho n làm trung bình giữ nguyên còn phương sai giảm n lần.</span></div>
<div class="lz-layer"><span class="lz-k">Khi n đủ lớn</span><span class="lz-v">CLT (hay xấp xỉ chuẩn cho nhị thức, bài 4.8): p̂ gần như có phân phối chuẩn quanh p. Nhờ vậy dùng được z.</span></div>
</div>
<p><strong>Liên tưởng đời thường:</strong> bạn muốn biết bao nhiêu phần trăm sinh viên ký túc xá thức quá nửa đêm. Hỏi ngẫu nhiên 50 người, được 15 người nói có (30%). Hỏi nhóm 50 người khác có thể ra 13 hoặc 17. Con số p̂ cứ nhảy quanh p thật, và hình dạng cách nó nhảy chính là phân phối nhị thức chia n. Chương trình sau in đúng hình dạng đó (tính chính xác bằng công thức nhị thức, không mô phỏng) cho hai tỷ lệ thật khác nhau, n = 50.</p>
<pre><code class="language-python">from math import comb, sqrt

def pmf(n, p):
    return [comb(n, x) * p ** x * (1 - p) ** (n - x) for x in range(n + 1)]

for p, n in ((0.3, 50), (0.02, 50)):
    print(f"p = {p}, n = {n}: p_hat = x/n, trung binh p_hat = {p}, do lech chuan = {sqrt(p * (1 - p) / n):.4f}")
    print(f"  n*p = {n * p:g}, n*(1-p) = {n * (1 - p):g}")
    tong = 0.0
    for x, m in enumerate(pmf(n, p)):
        if m &gt;= 0.005:
            print(f"  x = {x:2d} (p_hat = {x / n:.2f})  {m:.4f}  {'#' * round(m * 200)}")
        tong += m
    print("  tong tat ca cac cot (ke ca cot be khong in) =", round(tong, 4))</code></pre>
<div class="out">p = 0.3, n = 50: p_hat = x/n, trung binh p_hat = 0.3, do lech chuan = 0.0648
  n*p = 15, n*(1-p) = 35
  x =  8 (p_hat = 0.16)  0.0110  ##
  x =  9 (p_hat = 0.18)  0.0220  ####
  x = 10 (p_hat = 0.20)  0.0386  ########
  x = 11 (p_hat = 0.22)  0.0602  ############
  x = 12 (p_hat = 0.24)  0.0838  #################
  x = 13 (p_hat = 0.26)  0.1050  #####################
  x = 14 (p_hat = 0.28)  0.1189  ########################
  x = 15 (p_hat = 0.30)  0.1223  ########################
  x = 16 (p_hat = 0.32)  0.1147  #######################
  x = 17 (p_hat = 0.34)  0.0983  ####################
  x = 18 (p_hat = 0.36)  0.0772  ###############
  x = 19 (p_hat = 0.38)  0.0558  ###########
  x = 20 (p_hat = 0.40)  0.0370  #######
  x = 21 (p_hat = 0.42)  0.0227  #####
  x = 22 (p_hat = 0.44)  0.0128  ###
  x = 23 (p_hat = 0.46)  0.0067  #
  tong tat ca cac cot (ke ca cot be khong in) = 1.0
p = 0.02, n = 50: p_hat = x/n, trung binh p_hat = 0.02, do lech chuan = 0.0198
  n*p = 1, n*(1-p) = 49
  x =  0 (p_hat = 0.00)  0.3642  #########################################################################
  x =  1 (p_hat = 0.02)  0.3716  ##########################################################################
  x =  2 (p_hat = 0.04)  0.1858  #####################################
  x =  3 (p_hat = 0.06)  0.0607  ############
  x =  4 (p_hat = 0.08)  0.0145  ###
  tong tat ca cac cot (ke ca cot be khong in) = 1.0</div>
<p>Với p = 0.3 (np = 15, n(1 − p) = 35) các cột lên xuống đối xứng, giống một cái chuông: xấp xỉ chuẩn dùng tốt. Với p = 0.02 (np = 1) hình lệch hẳn, "cụt" ở 0, 1, 2: không giống chuông, vì chuông cần chỗ để trải ra hai bên. Điều này giải thích điều kiện mẫu lớn ở mục 3: <strong>mẫu lớn ở đây nghĩa là np và n(1 − p) đều không quá nhỏ, không chỉ là n lớn</strong>.</p>

<h3>2. Công thức khoảng tin cậy cho tỷ lệ</h3>
<p>Từ p̂ ≈ chuẩn với trung bình p và độ lệch chuẩn √(p(1 − p)/n), đại lượng Z = (p̂ − p) / √(p(1 − p)/n) xấp xỉ chuẩn tắc. Vì nằm trong khoảng −z<sub>α/2</sub> đến z<sub>α/2</sub> với xác suất khoảng 1 − α, ta "giải" p ra như bài 7.3. Chỗ khác bài 7.3: mẫu số chứa chính p (cái ta chưa biết), nên Montgomery thay p bằng p̂ trong mẫu số, cũng như bài 7.4 thay σ bằng s. Kết quả:</p>
<div class="formula"><span class="lbl">Khoảng tin cậy hai phía cho tỷ lệ, mẫu lớn (Montgomery 8.4)</span>p̂ − z<sub>α/2</sub> · √(p̂(1 − p̂)/n) &nbsp;≤&nbsp; p &nbsp;≤&nbsp; p̂ + z<sub>α/2</sub> · √(p̂(1 − p̂)/n)<br>với p̂ = x / n</div>
<div class="kv-grid">
<div class="kv"><span class="k">x, n, p̂</span><span class="v">x là số "thành công" đếm được, n là cỡ mẫu, p̂ = x/n (luôn từ 0 đến 1).</span></div>
<div class="kv"><span class="k">√(p̂(1 − p̂)/n)</span><span class="v">sai số chuẩn ước lượng của p̂ (estimated standard error). Tính: nhân p̂ với (1 − p̂), chia n, rồi lấy căn.</span></div>
<div class="kv"><span class="k">z<sub>α/2</sub></span><span class="v">90% → 1.645; 95% → 1.96; 98% → 2.326; 99% → 2.576 (đề đôi khi cho 2.575; luôn dùng số đề cho).</span></div>
<div class="kv"><span class="k">E = z<sub>α/2</sub> · √(p̂(1 − p̂)/n)</span><span class="v">biên sai số (nửa độ dài). Khoảng là p̂ ± E, độ dài toàn phần là 2E.</span></div>
</div>
<p><strong>Điều kiện áp dụng:</strong> (1) mẫu ngẫu nhiên, các quan sát độc lập; (2) mẫu lớn: np̂ và n(1 − p̂) đều đủ lớn (quy ước ở mục 3). <strong>Khi nào KHÔNG dùng:</strong> n nhỏ hoặc p̂ sát 0 hoặc sát 1 (ví dụ 2 lỗi trong 30 lần); mẫu không ngẫu nhiên (ai trả lời thì mới được tính).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tính p̂ = x/n</span><span class="lz-d">Số thập phân, không phải phần trăm.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Kiểm điều kiện</span><span class="lz-d">np̂ ≥ 5 và n(1 − p̂) ≥ 5.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">SE = √(p̂(1 − p̂)/n)</span><span class="lz-d">Nhân, chia n, căn.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">E = z<sub>α/2</sub> · SE</span><span class="lz-d">Tra z theo độ tin cậy.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Khoảng = (p̂ − E, p̂ + E)</span><span class="lz-d">Kết luận bằng lời, kèm đơn vị.</span></div>
</div>
<p>Giá trị z tra từ bảng hoặc tính bằng Python. Chương trình sau in z<sub>α/2</sub> chính xác cạnh con số trong bảng để bạn thấy chúng khớp nhau đến 3 chữ số.</p>
<pre><code class="language-python">from statistics import NormalDist

Z = NormalDist()
print("Do tin cay | alpha | alpha/2 | z(alpha/2) chinh xac | z trong bang")
for conf, bang in ((0.90, 1.645), (0.95, 1.96), (0.98, 2.326), (0.99, 2.576)):
    alpha = 1 - conf
    z = Z.inv_cdf(1 - alpha / 2)
    print(f"{conf:.2f}       | {alpha:.2f}  | {alpha / 2:.3f}   | {z:.5f}              | {bang}")
print("Kiem: P(Z &gt; 1.96) =", round(1 - Z.cdf(1.96), 5))</code></pre>
<div class="out">Do tin cay | alpha | alpha/2 | z(alpha/2) chinh xac | z trong bang
0.90       | 0.10  | 0.050   | 1.64485              | 1.645
0.95       | 0.05  | 0.025   | 1.95996              | 1.96
0.98       | 0.02  | 0.010   | 2.32635              | 2.326
0.99       | 0.01  | 0.005   | 2.57583              | 2.576
Kiem: P(Z &gt; 1.96) = 0.025</div>
<p><strong>Trực giác — vì sao √(p̂(1 − p̂)/n):</strong> p̂(1 − p̂) đo mức "lẫn lộn" của dữ liệu: nếu mọi người đều nói có (p̂ = 1) thì bạn chẳng còn không chắc gì, SE = 0. Nếu nửa nói có nửa nói không thì mức lẫn lộn lớn nhất. Chia n đưa vào luật "hỏi nhiều thì bớt rung", và căn bậc hai nghĩa là muốn giảm sai số một nửa phải hỏi gấp BỐN lần số người (giống √n ở bài 7.3).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên căn bậc hai, hoặc quên chia n.</strong> Hai lỗi thường gặp: tính E = z·p̂(1 − p̂)/n (quên căn) và tính E = z·√(p̂(1 − p̂))/n (căn chỉ bao tử số, không bao n). Cách tránh: viết cả biểu thức "p̂(1 − p̂)/n" trong MỘT dấu căn, và ước lượng độ lớn: với p̂ gần 0.5 thì SE ≈ 0.5/√n; n = 400 thì SE ≈ 0.025, nếu bạn ra 0.0006 hoặc 0.5 là sai.</p></div>

<h3>3. Điều kiện "mẫu lớn" và chuyện xấp xỉ tốt đến đâu</h3>
<p>Có hai phép xấp xỉ chồng nhau: (1) p̂ gần chuẩn (nhờ CLT), (2) thay p bằng p̂ trong sai số chuẩn. Cả hai chỉ tốt khi mẫu đủ lớn. Quy ước phổ biến: <strong>np̂ ≥ 5 và n(1 − p̂) ≥ 5</strong> (đây cũng là quy ước của xấp xỉ chuẩn cho nhị thức ở Montgomery mục 4.7: np &gt; 5 và n(1 − p) &gt; 5; một số sách đòi 10). Thực chất ta đếm xem có ít nhất khoảng 5 "có" và 5 "không" trong mẫu hay chưa.</p>
<p>Để biết "tốt đến đâu", ta tính độ phủ thật (coverage): xác suất khoảng "95%" thực sự chứa p. Chương trình dưới tính ĐÚNG bằng cách duyệt mọi giá trị x có thể từ 0 đến n (với xác suất nhị thức của mỗi x, cộng các x cho khoảng chứa p), và so với mô phỏng 4000 mẫu. Hai cột phải gần nhau (kiểm chéo) và đều nên gần 0.95 nếu công thức tốt.</p>
<pre><code class="language-python">import random
from math import comb, sqrt

def ci(x, n, z=1.96):
    p = x / n
    e = z * sqrt(p * (1 - p) / n)
    return p - e, p + e

def do_phu_chinh_xac(p, n, z=1.96):
    tong = 0.0
    for x in range(n + 1):
        lo, hi = ci(x, n, z)
        if lo &lt;= p &lt;= hi:
            tong += comb(n, x) * p ** x * (1 - p) ** (n - x)
    return tong

random.seed(291)
LAN = 4000
print("p      n     np   do phu chinh xac   do phu mo phong (4000 mau)")
for p, n in ((0.5, 100), (0.3, 100), (0.3, 400), (0.1, 50), (0.05, 50), (0.02, 50), (0.5, 10)):
    dung = 0
    for _ in range(LAN):
        x = sum(1 for _ in range(n) if random.random() &lt; p)
        lo, hi = ci(x, n)
        if lo &lt;= p &lt;= hi:
            dung += 1
    print(f"{p:&lt;5} {n:&lt;5d} {n * p:&lt;4.0f} {do_phu_chinh_xac(p, n):.4f}             {dung / LAN:.4f}")</code></pre>
<div class="out">p      n     np   do phu chinh xac   do phu mo phong (4000 mau)
0.5   100   50   0.9431             0.9390
0.3   100   30   0.9502             0.9493
0.3   400   120  0.9504             0.9505
0.1   50    5    0.8789             0.8775
0.05  50    2    0.9199             0.9263
0.02  50    1    0.6354             0.6385
0.5   10    5    0.8906             0.8932</div>
<p>Đọc kết quả: khi np lớn (p = 0.3, n = 400, np = 120) độ phủ là 0.9504, đúng như lời hứa 95%. Với p = 0.5, n = 100 là 0.9431, rất ổn. Nhưng khi np nhỏ, lời hứa 95% vỡ: p = 0.1, n = 50 (np = 5, vừa chạm ngưỡng) chỉ phủ 0.8789; p = 0.02, n = 50 chỉ phủ 0.6354, tức "khoảng 95%" thực ra sai gần 2 lần trong 5; p = 0.5, n = 10 chỉ 0.8906. (Độ phủ nhảy lên xuống thất thường theo n và p; p = 0.05, n = 50 tình cờ ra 0.9199. Đừng tìm quy luật đơn điệu.) Bài học: ngưỡng 5 là mức tối thiểu để dùng, không phải bảo đảm; mẫu càng lớn càng yên tâm.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy n lớn là yên tâm, quên đếm số "có" và "không".</strong> n = 200 nhưng chỉ 4 người nói có thì np̂ = 4 &lt; 5: không được dùng công thức này, dù n trông to. Trong đề thi trắc nghiệm, đề thường dặn "large sample" thì bạn cứ làm; còn câu hỏi khái niệm "mẫu nào dùng được" thì phải kiểm cả hai tích np̂ và n(1 − p̂).</p></div>

<h3>4. Diễn giải đúng "95%" cho tỷ lệ</h3>
<p>Ý nghĩa y như bài 7.3: <strong>95% nói về QUY TRÌNH</strong>, không phải về một khoảng đã tính. Lặp đi lặp lại việc khảo sát và dựng khoảng, khoảng 95% số khoảng sẽ chứa tỷ lệ thật p; p là một con số cố định, khoảng mới là thứ ngẫu nhiên. Mô phỏng 100 cuộc khảo sát (mỗi cuộc hỏi 200 người, tỷ lệ thật p = 0.6) để thấy tận mắt:</p>
<pre><code class="language-python">import random
from math import sqrt

random.seed(7)
p, n, z = 0.6, 200, 1.96
truot = []
print("100 khao sat, moi khao sat hoi n = 200 nguoi, ti le that p = 0.6")
for k in range(1, 101):
    x = sum(1 for _ in range(n) if random.random() &lt; p)
    ph = x / n
    e = z * sqrt(ph * (1 - ph) / n)
    lo, hi = ph - e, ph + e
    if not (lo &lt;= p &lt;= hi):
        truot.append(k)
    if k &lt;= 6:
        print(f"khoang {k}: x = {x}, p_hat = {ph:.3f}, CI = ({lo:.4f}, {hi:.4f}), chua p? {lo &lt;= p &lt;= hi}")
print("So khoang chua p that:", 100 - len(truot), "/ 100")
print("Cac khoang truot (so thu tu):", truot)</code></pre>
<div class="out">100 khao sat, moi khao sat hoi n = 200 nguoi, ti le that p = 0.6
khoang 1: x = 130, p_hat = 0.650, CI = (0.5839, 0.7161), chua p? True
khoang 2: x = 127, p_hat = 0.635, CI = (0.5683, 0.7017), chua p? True
khoang 3: x = 122, p_hat = 0.610, CI = (0.5424, 0.6776), chua p? True
khoang 4: x = 123, p_hat = 0.615, CI = (0.5476, 0.6824), chua p? True
khoang 5: x = 131, p_hat = 0.655, CI = (0.5891, 0.7209), chua p? True
khoang 6: x = 113, p_hat = 0.565, CI = (0.4963, 0.6337), chua p? True
So khoang chua p that: 97 / 100
Cac khoang truot (so thu tu): [18, 29, 56]</div>
<p>Trong lần chạy này 97 khoảng chứa p = 0.6 và 3 khoảng trượt (số 18, 29, 56). Hơi cao hơn 95 chỉ vì may rủi; đổi seed sẽ ra 93, 96, 94… quanh 95. <strong>Cách nói đúng:</strong> "chúng tôi tin ở mức 95% rằng tỷ lệ sinh viên đăng ký nằm giữa 58.27% và 67.73%" (độ tin cậy gắn với cách làm). <strong>Cách nói SAI:</strong> "có 95% xác suất p nằm trong (0.5827, 0.6773)" (p cố định, không có xác suất để rơi vào đâu cả) và "95% sinh viên đăng ký giữa 58% và 68%" (khoảng nói về tỷ lệ p của tổng thể, không phải về từng sinh viên).</p>
<div class="callout danger"><strong>Sự cố thật: mẫu to chưa chắc đúng.</strong> Năm 1936 tạp chí Literary Digest (Mỹ) gửi phiếu thăm dò bầu cử tổng thống cho hàng triệu người và nhận về hơn hai triệu phiếu, dự đoán ông Landon thắng; kết quả thật là ông Roosevelt thắng áp đảo. Nguyên nhân thường được nêu: danh sách gửi phiếu thiên về người khá giả và tỷ lệ phản hồi thấp, tức mẫu lệch (nguồn: Wikipedia, "The Literary Digest", thẻ ở cuối bài). Công thức bài này chỉ tính được sai số do may rủi khi chọn mẫu ngẫu nhiên; nó KHÔNG cứu được sai lệch do chọn mẫu sai. Khi đề thi nói "random sample" (mẫu ngẫu nhiên), nghĩa là bạn được phép bỏ qua chuyện này.</div>

<h3>5. Độ rộng phụ thuộc gì: n, độ tin cậy, và chính p̂</h3>
<p>E = z<sub>α/2</sub>·√(p̂(1 − p̂)/n) có ba "nút vặn". Chương trình dưới vặn từng nút để bạn thấy E đổi thế nào, và kiểm một quy tắc nhanh rất hữu ích: với độ tin cậy 95% và p̂ gần 0.5, E ≈ 1/√n (vì 1.96 × 0.5 = 0.98 ≈ 1).</p>
<pre><code class="language-python">from math import sqrt

z95 = 1.96
print("Phan 1: E theo n, p_hat = 0.5, 95%")
for n in (25, 100, 400, 1600, 2500):
    print(f"  n = {n:5d}: E = {z95 * sqrt(0.25 / n):.4f}")
print("Phan 2: E theo do tin cay, n = 400, p_hat = 0.5")
for ten, z in (("90%", 1.645), ("95%", 1.96), ("99%", 2.576)):
    print(f"  {ten}: z = {z}, E = {z * sqrt(0.25 / 400):.4f}")
print("Phan 3: E theo p_hat, n = 400, 95%")
for ph in (0.05, 0.1, 0.3, 0.5, 0.7, 0.9):
    print(f"  p_hat = {ph:.2f}: E = {z95 * sqrt(ph * (1 - ph) / 400):.4f}")
print("Phan 4: quy tac nhanh: E xap xi 1/sqrt(n) khi 95% va p_hat gan 0.5")
for n in (100, 400, 1000, 1068):
    print(f"  n = {n:5d}: 1/sqrt(n) = {1 / sqrt(n):.4f}, E that = {z95 * sqrt(0.25 / n):.4f}")</code></pre>
<div class="out">Phan 1: E theo n, p_hat = 0.5, 95%
  n =    25: E = 0.1960
  n =   100: E = 0.0980
  n =   400: E = 0.0490
  n =  1600: E = 0.0245
  n =  2500: E = 0.0196
Phan 2: E theo do tin cay, n = 400, p_hat = 0.5
  90%: z = 1.645, E = 0.0411
  95%: z = 1.96, E = 0.0490
  99%: z = 2.576, E = 0.0644
Phan 3: E theo p_hat, n = 400, 95%
  p_hat = 0.05: E = 0.0214
  p_hat = 0.10: E = 0.0294
  p_hat = 0.30: E = 0.0449
  p_hat = 0.50: E = 0.0490
  p_hat = 0.70: E = 0.0449
  p_hat = 0.90: E = 0.0294
Phan 4: quy tac nhanh: E xap xi 1/sqrt(n) khi 95% va p_hat gan 0.5
  n =   100: 1/sqrt(n) = 0.1000, E that = 0.0980
  n =   400: 1/sqrt(n) = 0.0500, E that = 0.0490
  n =  1000: 1/sqrt(n) = 0.0316, E that = 0.0310
  n =  1068: 1/sqrt(n) = 0.0306, E that = 0.0300</div>
<ul>
<li><strong>Tăng n:</strong> E tỷ lệ với 1/√n. n từ 100 lên 400 (gấp 4) thì E từ 0.0980 xuống 0.0490 (giảm một nửa). Muốn giảm E tới 1/10 phải tăng n 100 lần. Đây là lý do khảo sát to rất đắt mà độ chính xác tăng chậm.</li>
<li><strong>Tăng độ tin cậy:</strong> z lớn hơn nên E lớn hơn (n = 400: 90% cho 0.0411, 99% cho 0.0644). Tin chắc hơn thì khoảng rộng hơn, đánh đổi tất yếu.</li>
<li><strong>Đổi p̂:</strong> p̂ càng gần 0.5 thì E càng lớn (0.0490), p̂ càng gần 0 hoặc 1 càng nhỏ (p̂ = 0.05 chỉ 0.0214). Khoảng "đối xứng quanh 0.5": p̂ = 0.3 và 0.7 cho cùng E = 0.0449. Nhưng nhớ mục 3: E nhỏ vì p̂ nhỏ chưa chắc có nghĩa công thức còn tin được.</li>
<li><strong>Quy tắc nhanh:</strong> n = 1068 cho E = 0.0300, n = 1000 cho E = 0.0310. Vì thế các cuộc thăm dò dư luận hay ghi "sai số ±3%" với cỡ mẫu khoảng một nghìn.</li>
</ul>

<h3>6. Chọn cỡ mẫu n: hỏi bao nhiêu người thì đủ</h3>
<p>Bài toán đảo: bạn quyết định TRƯỚC khi khảo sát rằng sai số tối đa chấp nhận được là E ở độ tin cậy cho trước, rồi hỏi cần bao nhiêu người. Xuất phát từ E = z<sub>α/2</sub>·√(p(1 − p)/n): bình phương hai vế E² = z²·p(1 − p)/n, rồi giải n:</p>
<div class="formula"><span class="lbl">Cỡ mẫu để ước lượng p với sai số không quá E (Montgomery 8.4)</span>n = (z<sub>α/2</sub> / E)² · p(1 − p)<br>Khi chưa biết p: &nbsp;n = (z<sub>α/2</sub> / E)² · 0.25 &nbsp;(dùng p = 0.5)<br>Luôn LÀM TRÒN LÊN thành số nguyên.</div>
<div class="kv-grid">
<div class="kv"><span class="k">n</span><span class="v">số quan sát tối thiểu cần có. Làm tròn LÊN (1067.11 → 1068), không làm tròn thường.</span></div>
<div class="kv"><span class="k">E</span><span class="v">sai số tối đa, SỐ THẬP PHÂN. "within 3%" (không lệch quá 3%) là E = 0.03.</span></div>
<div class="kv"><span class="k">p</span><span class="v">tỷ lệ thật dự đoán TRƯỚC khảo sát (từ nghiên cứu thử, năm trước…). Chưa biết thì p = 0.5.</span></div>
<div class="kv"><span class="k">p(1 − p)</span><span class="v">lớn nhất bằng 0.25 khi p = 0.5; xem giải thích dưới.</span></div>
</div>
<p><strong>Vì sao p = 0.5 là "trường hợp xấu nhất":</strong> n tỷ lệ thuận với p(1 − p). Hoàn thành bình phương: p(1 − p) = p − p² = 0.25 − (p − 0.5)². Số hạng (p − 0.5)² không bao giờ âm nên p(1 − p) ≤ 0.25, dấu bằng đúng khi p = 0.5. Nghĩa là mọi p khác đều cần mẫu NHỎ HƠN hoặc bằng n tính với p = 0.5. Dùng p = 0.5 là cách "đặt cược an toàn": chắc chắn đủ, dù p thật là bao nhiêu. Cái giá: đôi khi mẫu lớn hơn cần thiết. Bảng sau cho thấy cả hai điều (cột cuối là n cần cho E = 0.03 ở 95%; hình cột "#" cho thấy p(1 − p) lên đỉnh ở giữa).</p>
<pre><code class="language-python">from math import sqrt, ceil

print("p      p(1-p)  thanh                            SE khi n=400   n can (E=0.03, 95%)")
for k in range(1, 10):
    p = k / 10
    v = p * (1 - p)
    thanh = "#" * round(v * 100)
    se = sqrt(v / 400)
    n = ceil((1.96 / 0.03) ** 2 * v - 1e-9)
    print(f"{p:.1f}    {v:.2f}    {thanh:&lt;30s}   {se:.4f}         {n}")

print("Kiem hang dang thuc p(1-p) = 0.25 - (p - 0.5)^2 tren luoi 0.001:")
lech = max(abs(p / 1000 * (1 - p / 1000) - (0.25 - (p / 1000 - 0.5) ** 2)) for p in range(0, 1001))
print("lech lon nhat =", f"{lech:.2e}")
best = max(range(0, 1001), key=lambda i: (i / 1000) * (1 - i / 1000))
print("p cho p(1-p) lon nhat:", best / 1000, " gia tri:", best / 1000 * (1 - best / 1000))</code></pre>
<div class="out">p      p(1-p)  thanh                            SE khi n=400   n can (E=0.03, 95%)
0.1    0.09    #########                        0.0150         385
0.2    0.16    ################                 0.0200         683
0.3    0.21    #####################            0.0229         897
0.4    0.24    ########################         0.0245         1025
0.5    0.25    #########################        0.0250         1068
0.6    0.24    ########################         0.0245         1025
0.7    0.21    #####################            0.0229         897
0.8    0.16    ################                 0.0200         683
0.9    0.09    #########                        0.0150         385
Kiem hang dang thuc p(1-p) = 0.25 - (p - 0.5)^2 tren luoi 0.001:
lech lon nhat = 4.16e-17
p cho p(1-p) lon nhat: 0.5  gia tri: 0.25</div>
<p>Đỉnh ở p = 0.5: p(1 − p) = 0.25, n = 1068. Nếu p thật là 0.1 hoặc 0.9 thì chỉ cần 385 người, ít hơn một nửa nhưng bạn không biết trước điều đó. Với p = 0.2 cần 683. Dòng kiểm cho thấy đẳng thức 0.25 − (p − 0.5)² khớp p(1 − p) (lệch cỡ 10⁻¹⁷ chỉ là sai số máy tính).</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đọc đề: tìm E và độ tin cậy</div><div class="lz-nsub">"within 4%" ⇒ E = 0.04 · "99% confident" ⇒ z<sub>0.005</sub> = 2.576 (hoặc số đề cho).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Có ước lượng p từ trước không?</div><div class="lz-nsub">Có (nghiên cứu thử, năm ngoái) ⇒ dùng p đó. Không/không nhắc ⇒ p = 0.5, p(1 − p) = 0.25.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">n = (z/E)² · p(1 − p)</div><div class="lz-nsub">Tính (z/E) trước, bình phương, rồi nhân p(1 − p).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Làm tròn LÊN</div><div class="lz-nsub">Số nguyên ngay trên (kể cả khi phần lẻ chỉ là 0.01).</div></div></div>
</div>
<p><strong>Vì sao làm tròn lên:</strong> n tính được là mẫu TỐI THIỂU để E không vượt mức cho phép. Làm tròn xuống (663 thay vì 663.58) cho E hơi lớn hơn mức bạn muốn, tức không đạt yêu cầu. Còn làm tròn lên thì sai số hơi nhỏ hơn yêu cầu, an toàn.</p>
<p><strong>Nếu… thì sao:</strong> (a) giảm E một nửa ⇒ n gấp 4 lần (vì E nằm dưới dấu bình phương); (b) đổi 95% lên 99% ⇒ n tăng khoảng (2.576/1.96)² ≈ 1.73 lần; (c) biết p ≈ 0.1 ⇒ n giảm hơn một nửa so với p = 0.5; (d) E tính theo phần trăm mà quên đổi ⇒ vô lý (mục 7).</p>
<div class="callout ok"><strong>Mẹo:</strong> thuộc một con số: với 95% và E = 0.03, p = 0.5 thì n = 1068. Từ đó suy ra nhanh: E = 0.05 → 385 (vì (0.03/0.05)² = 0.36, 1068 × 0.36 ≈ 385); E = 0.01 → 9604. Ngoài ra dùng làm kiểm tra: nếu bạn tính E = 0.03, 95% mà ra n = 100 hay n = 100000 thì chắc chắn sai.</div>

<h3>7. Bẫy phần trăm: 0.63 hay 63?</h3>
<p>Đề thường viết "63% sinh viên…", "within 3%", "5 percentage points". Công thức chỉ dùng số thập phân: p̂ = 0.63, E = 0.03. Khi lỡ bỏ thẳng 63 hay 3 vào công thức, kết quả sai hoặc vô lý, đôi khi báo lỗi máy tính. Chương trình dưới thử ba cách nhầm và một cách làm nhất quán (đổi cả tử lẫn mẫu sang %).</p>
<pre><code class="language-python">from math import sqrt, ceil

print("Bay 1: dua phan tram thang vao cong thuc SE")
p_hat = 63
tich = p_hat * (1 - p_hat)
print("p_hat = 63 thi 1 - p_hat =", 1 - p_hat, " va p_hat(1 - p_hat) =", tich)
print("-&gt; so am, khong lay duoc can bac hai:", tich &lt; 0)
print("Bay 2: E = 3 (nguyen %) trong cong thuc co mau")
n_sai = (1.96 / 3) ** 2 * 0.25
print("  (1.96/3)^2 * 0.25 =", round(n_sai, 4), "-&gt; lam tron len:", ceil(n_sai), "(vo ly)")
n_dung = (1.96 / 0.03) ** 2 * 0.25
print("  (1.96/0.03)^2 * 0.25 =", round(n_dung, 2), "-&gt; n =", ceil(n_dung))
print("Bay 3: doi het sang % cho nhat quan thi van dung")
ph = 63
se_pct = sqrt(ph * (100 - ph) / 400)
print("  SE (%) =", round(se_pct, 4), " E (%) =", round(1.96 * se_pct, 4))
print("  CI (%) =", (round(ph - 1.96 * se_pct, 2), round(ph + 1.96 * se_pct, 2)))
print("Bay 4: lan lon ty le 0.63 va diem phan tram: sai so 0.0473 la 4.73 diem phan tram, KHONG phai 4.73%.")</code></pre>
<div class="out">Bay 1: dua phan tram thang vao cong thuc SE
p_hat = 63 thi 1 - p_hat = -62  va p_hat(1 - p_hat) = -3906
-&gt; so am, khong lay duoc can bac hai: True
Bay 2: E = 3 (nguyen %) trong cong thuc co mau
  (1.96/3)^2 * 0.25 = 0.1067 -&gt; lam tron len: 1 (vo ly)
  (1.96/0.03)^2 * 0.25 = 1067.11 -&gt; n = 1068
Bay 3: doi het sang % cho nhat quan thi van dung
  SE (%) = 2.414  E (%) = 4.7315
  CI (%) = (58.27, 67.73)
Bay 4: lan lon ty le 0.63 va diem phan tram: sai so 0.0473 la 4.73 diem phan tram, KHONG phai 4.73%.</div>
<ul>
<li><strong>p̂ = 63 vào p̂(1 − p̂):</strong> (1 − 63) = −62 ra tích âm, không lấy được căn. Nếu bạn thấy căn của số âm thì gần như chắc chắn quên đổi % sang thập phân.</li>
<li><strong>E = 3 vào cỡ mẫu:</strong> n = (1.96/3)² × 0.25 = 0.1067 làm tròn lên 1 người: vô lý. Phải E = 0.03, ra 1068.</li>
<li><strong>Làm trong phần trăm mà nhất quán</strong> thì vẫn đúng: dùng p̂(100 − p̂) thay p̂(1 − p̂), kết quả cũng tính ra phần trăm. Nhưng dễ nhầm, nên cứ đổi sang thập phân.</li>
<li><strong>Điểm phần trăm (percentage point) khác phần trăm:</strong> sai số 0.0473 là 4.73 điểm phần trăm; không phải "4.73% của 63%".</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng % thay vì số thập phân.</strong> Đổi p̂ = 63% thành 0.63 và E = 3% thành 0.03 TRƯỚC khi thay vào công thức. Đọc đáp án cuối cùng cho hợp lý: khoảng tin cậy cho tỷ lệ phải nằm trong [0, 1] (hoặc 0%–100% khi viết lại), cỡ mẫu là số nguyên dương hàng trăm đến hàng nghìn với sai số vài phần trăm.</p></div>

<h3>8. Đọc đề: chọn công thức nào</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Hỏi 1</span><span class="lz-t">Dữ liệu là đếm "có/không"?</span><span class="lz-d">"proportion", "x of n …" ⇒ bài này. Dữ liệu đo (cân nặng, ms) ⇒ bài 7.3/7.4.</span></div>
<div class="lz-step"><span class="lz-k">Hỏi 2</span><span class="lz-t">Cho n, x (hoặc p̂) hay hỏi n?</span><span class="lz-d">Cho n, x ⇒ khoảng p̂ ± E. Hỏi "how large a sample" ⇒ n = (z/E)²p(1 − p).</span></div>
<div class="lz-step"><span class="lz-k">Hỏi 3</span><span class="lz-t">Hai phía hay một phía?</span><span class="lz-d">"lower/upper bound", "at least" ⇒ z<sub>α</sub>. Mặc định "interval" ⇒ z<sub>α/2</sub>.</span></div>
<div class="lz-step"><span class="lz-k">Hỏi 4</span><span class="lz-t">Biết p trước chưa?</span><span class="lz-d">Chưa ⇒ p = 0.5. Rồi nhớ đổi % ra thập phân và làm tròn LÊN.</span></div>
</div>
<p><strong>Khoảng tin cậy một phía cho tỷ lệ</strong> (cận dưới hoặc cận trên, xem bài <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-khoang-tin-cay-mot-phia">7.2 bản cũ</a>): dùng z<sub>α</sub> thay z<sub>α/2</sub> và chỉ giữ một đầu.</p>
<div class="formula"><span class="lbl">Khoảng tin cậy một phía cho tỷ lệ (mẫu lớn)</span>Cận dưới: &nbsp;p̂ − z<sub>α</sub> · √(p̂(1 − p̂)/n) &nbsp;≤&nbsp; p<br>Cận trên: &nbsp;p &nbsp;≤&nbsp; p̂ + z<sub>α</sub> · √(p̂(1 − p̂)/n)</div>
<p>Ở độ tin cậy 95% một phía, α = 0.05 nên z<sub>0.05</sub> = 1.645 (nhỏ hơn 1.96, vì cả 5% dồn vào một đuôi). Ví dụ 4 bên dưới làm đầy đủ.</p>

<h3>✍ Ví dụ tính tay</h3>
<p><strong>Ví dụ 1 (cơ bản) — tỷ lệ đăng ký học phần.</strong> Khảo sát ngẫu nhiên 400 sinh viên FPTU (số giả định), 252 sinh viên nói sẽ đăng ký học phần tự chọn mới. Tìm khoảng tin cậy 95% cho tỷ lệ sinh viên sẽ đăng ký.</p>
<ol>
<li>Nhận diện: dữ liệu đếm có/không, "proportion", hai phía 95% ⇒ p̂ ± z<sub>0.025</sub>·√(p̂(1 − p̂)/n), z<sub>0.025</sub> = 1.96.</li>
<li>p̂ = 252/400 = 0.63. Kiểm: np̂ = 252 ≥ 5, n(1 − p̂) = 148 ≥ 5 ⇒ mẫu lớn, dùng được.</li>
<li>p̂(1 − p̂) = 0.63 × 0.37 = 0.2331; chia n: 0.2331/400 = 0.00058275.</li>
<li>SE = √0.00058275 = 0.02414.</li>
<li>E = 1.96 × 0.02414 = 0.04731.</li>
<li>Khoảng: 0.63 − 0.04731 = 0.58269 và 0.63 + 0.04731 = 0.67731.</li>
</ol>
<p>Kết quả: <strong>(0.5827, 0.6773)</strong>, tức khoảng 58.27% đến 67.73%. Kết luận bằng lời: chúng ta tin ở mức 95% rằng tỷ lệ sinh viên sẽ đăng ký nằm giữa khoảng 58.3% và 67.7%.</p>
<pre><code class="language-python">from math import sqrt

n, x = 400, 252
z = 1.96
p_hat = x / n
print("p_hat = x / n =", p_hat)
print("Dieu kien: n*p_hat =", n * p_hat, ", n*(1-p_hat) =", round(n * (1 - p_hat), 1))
se = sqrt(p_hat * (1 - p_hat) / n)
print("SE = sqrt(p_hat(1-p_hat)/n) =", round(se, 6))
E_ = z * se
print("E = z * SE =", round(E_, 5))
print(f"CI 95% = ({p_hat - E_:.4f}, {p_hat + E_:.4f})")
print(f"Dang phan tram: {100 * (p_hat - E_):.2f}% den {100 * (p_hat + E_):.2f}%")</code></pre>
<div class="out">p_hat = x / n = 0.63
Dieu kien: n*p_hat = 252.0 , n*(1-p_hat) = 148.0
SE = sqrt(p_hat(1-p_hat)/n) = 0.02414
E = z * SE = 0.04731
CI 95% = (0.5827, 0.6773)
Dang phan tram: 58.27% den 67.73%</div>
<p><strong>Ví dụ 2 (độ tin cậy khác) — 98%.</strong> Trong 250 lượt dùng thử ngẫu nhiên của một ứng dụng (số giả định), 95 người đăng ký tài khoản. Tìm khoảng tin cậy 98% cho tỷ lệ đăng ký. Cho z<sub>0.01</sub> = 2.326.</p>
<ol>
<li>Nhận diện: 98% hai phía ⇒ α = 0.02, α/2 = 0.01 ⇒ z = z<sub>0.01</sub> = 2.326 (đề cho; không dùng 1.96!).</li>
<li>p̂ = 95/250 = 0.38. Kiểm: np̂ = 95, n(1 − p̂) = 155, đều ≥ 5.</li>
<li>p̂(1 − p̂) = 0.38 × 0.62 = 0.2356; chia 250: 0.0009424.</li>
<li>SE = √0.0009424 = 0.030699.</li>
<li>E = 2.326 × 0.030699 = 0.07140.</li>
<li>Khoảng: 0.38 − 0.0714 = 0.3086; 0.38 + 0.0714 = 0.4514.</li>
</ol>
<p>Kết quả: <strong>(0.3086, 0.4514)</strong>, độ rộng toàn phần 0.1428. So với ví dụ 1 khoảng rộng hơn vì tin chắc hơn (98%) và mẫu nhỏ hơn (250).</p>
<pre><code class="language-python">from math import sqrt

n, x = 250, 95
z = 2.326
p_hat = x / n
print("p_hat =", p_hat, " n*p_hat =", n * p_hat, " n*(1-p_hat) =", n * (1 - p_hat))
se = sqrt(p_hat * (1 - p_hat) / n)
print("p_hat(1-p_hat) =", round(p_hat * (1 - p_hat), 4))
print("SE =", round(se, 6))
E_ = z * se
print("E = 2.326 * SE =", round(E_, 5))
print(f"CI 98% = ({p_hat - E_:.4f}, {p_hat + E_:.4f})")
print("Do rong toan phan =", round(2 * E_, 4))</code></pre>
<div class="out">p_hat = 0.38  n*p_hat = 95.0  n*(1-p_hat) = 155.0
p_hat(1-p_hat) = 0.2356
SE = 0.030699
E = 2.326 * SE = 0.0714
CI 98% = (0.3086, 0.4514)
Do rong toan phan = 0.1428</div>
<p><strong>Ví dụ 3 (cỡ mẫu) — hỏi bao nhiêu người.</strong> Nhóm đồ án muốn ước lượng tỷ lệ sinh viên dùng một ứng dụng nhắc lịch (số giả định). (a) Muốn tin 95% rằng p̂ không lệch p quá 0.03, chưa biết gì về p. (b) Như (a) nhưng khảo sát thử cho thấy p khoảng 0.20. (c) Muốn tin 99% rằng sai lệch không quá 5% (not more than 5%), chưa biết p; cho z<sub>0.005</sub> = 2.576.</p>
<ol>
<li>(a) Từ khoá "not differ … by more than 0.03" ⇒ E = 0.03; chưa biết p ⇒ p = 0.5. n = (1.96/0.03)² × 0.25. 1.96/0.03 = 65.3333; bình phương = 4268.44; nhân 0.25 = 1067.11 ⇒ làm tròn LÊN: <strong>n = 1068</strong>.</li>
<li>(b) Có p ≈ 0.20: p(1 − p) = 0.2 × 0.8 = 0.16. n = 4268.44 × 0.16 = 682.95 ⇒ <strong>n = 683</strong>.</li>
<li>(c) "5%" đổi thành E = 0.05; z = 2.576. 2.576/0.05 = 51.52; bình phương = 2654.31; nhân 0.25 = 663.58 ⇒ <strong>n = 664</strong>.</li>
</ol>
<p>Kết luận: biết trước p ≈ 0.20 giúp tiết kiệm 1068 − 683 = 385 người. Nếu p thật hoá ra gần 0.5 thì n = 683 sẽ không đủ để E ≤ 0.03; dùng p = 0.5 là cách an toàn khi không chắc.</p>
<pre><code class="language-python">from math import ceil

def co_mau(z, E, p=0.5):
    return ceil((z / E) ** 2 * p * (1 - p) - 1e-9)

print("(a) 95%, E = 0.03, khong biet p -&gt; p = 0.5")
print("    (z/E)^2 =", round((1.96 / 0.03) ** 2, 2), " nhan 0.25 =", round((1.96 / 0.03) ** 2 * 0.25, 2), " lam tron LEN: n =", co_mau(1.96, 0.03))
print("(b) 95%, E = 0.03, khao sat thu cho p ~ 0.20")
print("    (z/E)^2 * 0.2 * 0.8 =", round((1.96 / 0.03) ** 2 * 0.16, 2), " n =", co_mau(1.96, 0.03, 0.20))
print("(c) 99%, E = 0.05, khong biet p (z = 2.576)")
print("    (z/E)^2 =", round((2.576 / 0.05) ** 2, 2), " nhan 0.25 =", round((2.576 / 0.05) ** 2 * 0.25, 2), " n =", co_mau(2.576, 0.05))
print("Neu thi sao: E giam mot nua (0.015) thi n =", co_mau(1.96, 0.015), "(gap 4 lan)")
print("Neu thi sao: p that = 0.9 trong khi dung p = 0.5, n du dung =", co_mau(1.96, 0.03, 0.9), "so voi", co_mau(1.96, 0.03))</code></pre>
<div class="out">(a) 95%, E = 0.03, khong biet p -&gt; p = 0.5
    (z/E)^2 = 4268.44  nhan 0.25 = 1067.11  lam tron LEN: n = 1068
(b) 95%, E = 0.03, khao sat thu cho p ~ 0.20
    (z/E)^2 * 0.2 * 0.8 = 682.95  n = 683
(c) 99%, E = 0.05, khong biet p (z = 2.576)
    (z/E)^2 = 2654.31  nhan 0.25 = 663.58  n = 664
Neu thi sao: E giam mot nua (0.015) thi n = 4269 (gap 4 lan)
Neu thi sao: p that = 0.9 trong khi dung p = 0.5, n du dung = 385 so voi 1068</div>
<p><strong>Ví dụ 4 (một phía) — cận dưới.</strong> Kiểm thử một API: gọi 500 lần, 410 lần trả mã thành công (số giả định). Tìm cận dưới tin cậy 95% (95% lower confidence bound) cho tỷ lệ thành công thật. Cho z<sub>0.05</sub> = 1.645. Nói bằng lời: "ta tin 95% rằng tỷ lệ thành công ít nhất là bao nhiêu?"</p>
<ol>
<li>Nhận diện: "lower confidence bound", "at least" ⇒ một phía, cận dưới, dùng z<sub>α</sub> với α = 0.05 ⇒ z<sub>0.05</sub> = 1.645.</li>
<li>p̂ = 410/500 = 0.82. Kiểm: np̂ = 410, n(1 − p̂) = 90, đều ≥ 5.</li>
<li>p̂(1 − p̂) = 0.82 × 0.18 = 0.1476; chia 500: 0.0002952; SE = √0.0002952 = 0.017181.</li>
<li>z·SE = 1.645 × 0.017181 = 0.02826.</li>
<li>Cận dưới = 0.82 − 0.02826 = 0.79174.</li>
</ol>
<p>Kết quả: <strong>p ≥ 0.7917</strong>. Ta tin ở mức 95% rằng API thành công ít nhất khoảng 79.17% số lần. Đối chiếu: khoảng hai phía 95% là (0.7863, 0.8537), cận dưới 0.7863 thấp hơn 0.7917 vì phải chừa chỗ cho cả hai đuôi.</p>
<pre><code class="language-python">from math import sqrt

n, x = 500, 410
z = 1.645
p_hat = x / n
se = sqrt(p_hat * (1 - p_hat) / n)
print("p_hat =", p_hat, " n*p_hat =", n * p_hat, " n*(1-p_hat) =", round(n * (1 - p_hat), 1))
print("SE =", round(se, 6))
print("z_0.05 * SE =", round(z * se, 5))
print("Can duoi 95%: p &gt;=", round(p_hat - z * se, 4))
print("De so sanh, CI hai phia 95% (z = 1.96):", round(p_hat - 1.96 * se, 4), "den", round(p_hat + 1.96 * se, 4))</code></pre>
<div class="out">p_hat = 0.82  n*p_hat = 410.0  n*(1-p_hat) = 90.0
SE = 0.017181
z_0.05 * SE = 0.02826
Can duoi 95%: p &gt;= 0.7917
De so sanh, CI hai phia 95% (z = 1.96): 0.7863 den 0.8537</div>
<p><strong>Ví dụ 5 (ngược, mức đề FE) — từ khoảng suy ra cỡ mẫu.</strong> Một khoảng tin cậy 95% cho tỷ lệ p là (0.54, 0.66). Hỏi cỡ mẫu n đã dùng là khoảng bao nhiêu? (z<sub>0.025</sub> = 1.96).</p>
<ol>
<li>Nhận diện: cho khoảng, tìm n ⇒ khôi phục p̂ và E từ hai đầu mút.</li>
<li>p̂ = (0.54 + 0.66)/2 = 0.60 (điểm giữa). E = (0.66 − 0.54)/2 = 0.06 (nửa độ dài, KHÔNG phải 0.12).</li>
<li>Từ E = z·√(p̂(1 − p̂)/n) giải n = p̂(1 − p̂)·(z/E)².</li>
<li>z/E = 1.96/0.06 = 32.667; bình phương = 1067.11; p̂(1 − p̂) = 0.6 × 0.4 = 0.24.</li>
<li>n = 0.24 × 1067.11 = 256.11.</li>
</ol>
<p>Kết quả: <strong>n ≈ 256</strong>. Thử lại bằng n = 256 ra E = 0.06001, khớp 0.06. Nếu lỡ lấy E = 0.12 (cả độ rộng) thì ra n ≈ 64, sai gấp bốn.</p>
<pre><code class="language-python">a, b = 0.54, 0.66
z = 1.96
p_hat = (a + b) / 2
E_ = (b - a) / 2
print("p_hat = (a + b)/2 =", round(p_hat, 4))
print("E = (b - a)/2 =", round(E_, 4))
n = p_hat * (1 - p_hat) * (z / E_) ** 2
print("n = p_hat(1-p_hat) * (z/E)^2 =", round(n, 2))
print("Thu lai voi n = 256: E =", round(z * (p_hat * (1 - p_hat) / 256) ** 0.5, 5))
print("Neu nham E = b - a = 0.12 thi n =", round(p_hat * (1 - p_hat) * (z / 0.12) ** 2, 2))</code></pre>
<div class="out">p_hat = (a + b)/2 = 0.6
E = (b - a)/2 = 0.06
n = p_hat(1-p_hat) * (z/E)^2 = 256.11
Thu lai voi n = 256: E = 0.06001
Neu nham E = b - a = 0.12 thi n = 64.03</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Các khối Python ở trên đã kiểm từng ví dụ và từng khái niệm (hình dạng p̂, z, độ phủ, 100 khoảng, độ rộng, p(1 − p), bẫy phần trăm). Chương trình tổng hợp dưới đây gom hai công cụ dùng mãi (khoảng tin cậy và cỡ mẫu), chạy lại bốn khoảng và bốn cỡ mẫu của bài, rồi mô phỏng 2000 cuộc khảo sát để thấy khoảng "95%" thật sự chứa p khoảng 95% số lần khi mẫu lớn (p = 0.3, n = 400). Cách tự chạy: lưu thành tệp (ví dụ <code>ty_le.py</code>) rồi gõ <code>python3 ty_le.py</code> (Mac) hoặc <code>py ty_le.py</code> (Windows). Chỉ cần thư viện chuẩn: <code>math</code> cho <code>sqrt</code>, <code>ceil</code>; <code>statistics.NormalDist</code> cho z; <code>random</code> với <code>random.seed(…)</code> để kết quả lặp lại được.</p>
<pre><code class="language-python">import random
from math import sqrt, ceil
from statistics import NormalDist

def z_tc(do_tin_cay, mot_phia=False):
    a = 1 - do_tin_cay
    return NormalDist().inv_cdf(1 - (a if mot_phia else a / 2))

def ci_ty_le(x, n, do_tin_cay=0.95):
    p = x / n
    e = z_tc(do_tin_cay) * sqrt(p * (1 - p) / n)
    du_dieu_kien = x &gt;= 5 and n - x &gt;= 5
    return round(p - e, 4), round(p + e, 4), du_dieu_kien

def co_mau(z, e, p=0.5):
    return ceil((z / e) ** 2 * p * (1 - p) - 1e-9)

print("Khoang tin cay (x, n, do tin cay) -&gt; (can duoi, can tren, du dieu kien mau lon?)")
for x, n, c in ((252, 400, 0.95), (95, 250, 0.98), (330, 600, 0.95), (4, 200, 0.95)):
    print(f"  x = {x}, n = {n}, {c:.0%}:", ci_ty_le(x, n, c))
print("Co mau (z, E, p):")
print("  95%, E = 0.03, p = 0.5 :", co_mau(z_tc(0.95), 0.03))
print("  95%, E = 0.01, p = 0.5 :", co_mau(1.96, 0.01))
print("  99%, E = 0.05, p = 0.5 :", co_mau(2.576, 0.05))
print("  95%, E = 0.04, p = 0.15:", co_mau(1.96, 0.04, 0.15))
random.seed(2026)
dung, lan, p, n = 0, 2000, 0.3, 400
for _ in range(lan):
    x = sum(1 for _ in range(n) if random.random() &lt; p)
    lo, hi, _ok = ci_ty_le(x, n)
    dung += lo &lt;= p &lt;= hi
print(f"Mo phong {lan} khao sat, p = {p}, n = {n}: {dung / lan:.4f} khoang chua p (ky vong ~ 0.95)")</code></pre>
<div class="out">Khoang tin cay (x, n, do tin cay) -&gt; (can duoi, can tren, du dieu kien mau lon?)
  x = 252, n = 400, 95%: (0.5827, 0.6773, True)
  x = 95, n = 250, 98%: (0.3086, 0.4514, True)
  x = 330, n = 600, 95%: (0.5102, 0.5898, True)
  x = 4, n = 200, 95%: (0.0006, 0.0394, False)
Co mau (z, E, p):
  95%, E = 0.03, p = 0.5 : 1068
  95%, E = 0.01, p = 0.5 : 9604
  99%, E = 0.05, p = 0.5 : 664
  95%, E = 0.04, p = 0.15: 307
Mo phong 2000 khao sat, p = 0.3, n = 400: 0.9505 khoang chua p (ky vong ~ 0.95)</div>
<p>Dòng cuối của mỗi khoảng cho biết "đủ điều kiện mẫu lớn không": x = 4, n = 200 cho khoảng (0.0006, 0.0394) kèm False, tức công thức không đáng tin dù n = 200. Hàm dùng z chính xác 1.95996 nên có thể lệch chữ số cuối so với tính tay bằng 1.96; đề thi chọn đáp án theo z đề cho (thường 1.96), sự lệch nếu có thường nằm ở chữ số thứ tư. Phần "- 1e-9" trong <code>co_mau</code> ngăn lỗi số thực khiến kết quả đúng bằng số nguyên (như 9604.0) bị làm tròn lên nhầm thành 9605.</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p><strong>Các dạng câu của phần này (PT và FE):</strong></p>
<ul>
<li>Cho cỡ mẫu và số đếm ("a survey of 300 … 112 favor …"), yêu cầu khoảng tin cậy hai phía 90%, 95%, 98% cho tỷ lệ (cho kèm z); nhiễu là khoảng dùng nhầm z, quên căn, hoặc dùng p = 0.5 trong SE.</li>
<li>"How large a sample is needed in order to be 99% confident that the sample proportion will not differ from the true proportion by more than 4%" (đề thật còn có phiên bản 6%): đáp số là n làm tròn lên; nhiễu là làm tròn xuống, quên 0.25, hoặc dùng 0.5 thay vì 0.25.</li>
<li>Cho khoảng tin cậy đã tính ("(0.438, 0.642)") rồi hỏi suy luận: tỷ lệ có bằng 0.60 không? Đáp án đúng là "có thể" (0.60 nằm trong khoảng nên là giá trị hợp lý), nhiễu là "chắc chắn có/không" hoặc "90% chắc chắn".</li>
<li>Cho khoảng, tìm p̂ = (a + b)/2, E = (b − a)/2, hoặc n; nhiễu là nhầm E với cả độ rộng.</li>
<li>Câu khái niệm: p = 0.5 cho n lớn nhất; điều kiện mẫu lớn; khi nào làm tròn lên.</li>
</ul>
<p><strong>Sáu câu luyện (số khác đề thật; đáp án kiểm bằng chương trình 12 ở ngay sau câu 6):</strong></p>
<p><strong>Câu 1.</strong> Một cuộc khảo sát ngẫu nhiên 600 sinh viên cho thấy 330 sinh viên ủng hộ một đề xuất. Khoảng tin cậy hai phía 95% cho tỷ lệ ủng hộ trong toàn trường là gì? Cho z<sub>0.025</sub> = 1.96; z<sub>0.05</sub> = 1.645.<br>
A. (0.5100, 0.5900) &nbsp; B. (0.5102, 0.5898) &nbsp; C. (0.5166, 0.5834) &nbsp; D. (0.5484, 0.5516)</p>
<p>Đáp án <strong>B</strong>. p̂ = 330/600 = 0.55; SE = √(0.55 × 0.45/600) = 0.02031; E = 1.96 × 0.02031 = 0.0398; khoảng 0.55 ± 0.0398. A dùng p = 0.5 trong SE (hấp dẫn nhất vì chỉ lệch 0.0002 so với đáp án; nhưng SE phải dùng p̂ = 0.55), C dùng z = 1.645 (90%), D quên căn của n (dùng √(p̂(1 − p̂))/n).</p>
<p><strong>Câu 2.</strong> How large a sample is needed in order to be 99% confident that the sample proportion will not differ from the true proportion by more than 5%? Nothing is known about p. Cho z<sub>0.005</sub> = 2.576.<br>
A. 663 &nbsp; B. 1328 &nbsp; C. 2655 &nbsp; D. 664</p>
<p>Đáp án <strong>D</strong>. E = 0.05, p = 0.5: n = (2.576/0.05)² × 0.25 = 2654.31 × 0.25 = 663.58 ⇒ làm tròn lên 664. A làm tròn xuống (663.58 → 663), B dùng 0.5 thay 0.25 (1327.2 → 1328), C quên nhân p(1 − p) (2654.31 → 2655).</p>
<p><strong>Câu 3.</strong> Một nghiên cứu trước ước lượng tỷ lệ sinh viên có laptop riêng là 0.15. Cần cỡ mẫu tối thiểu bao nhiêu để tin 95% rằng ước lượng mới sai lệch tối đa 0.04 so với tỷ lệ thật? Cho z<sub>0.025</sub> = 1.96.<br>
A. 307 &nbsp; B. 306 &nbsp; C. 601 &nbsp; D. 2401</p>
<p>Đáp án <strong>A</strong>. Có p ≈ 0.15 nên dùng p(1 − p) = 0.15 × 0.85 = 0.1275; (1.96/0.04)² = 2401; n = 2401 × 0.1275 = 306.13 ⇒ làm tròn lên 307. B làm tròn xuống, C bỏ thông tin của nghiên cứu trước (p = 0.5: 600.25 → 601), D quên p(1 − p). Chú ý: đề cho p thì dùng p, không dùng 0.5.</p>
<p><strong>Câu 4.</strong> Khoảng tin cậy 95% hai phía cho tỷ lệ p là (0.42, 0.58). Cỡ mẫu đã dùng gần nhất với giá trị nào? Cho z<sub>0.025</sub> = 1.96; z<sub>0.05</sub> = 1.645; z<sub>0.005</sub> = 2.576.<br>
A. 38 &nbsp; B. 106 &nbsp; C. 150 &nbsp; D. 260</p>
<p>Đáp án <strong>C</strong>. p̂ = (0.42 + 0.58)/2 = 0.5; E = (0.58 − 0.42)/2 = 0.08; n = 0.5 × 0.5 × (1.96/0.08)² = 0.25 × 600.25 = 150.06 ≈ 150. A dùng E = 0.16 (cả độ rộng) cho 37.52, B dùng z = 1.645 (105.7), D dùng z = 2.576 (259.21). Chú ý: các nhiễu ứng với lỗi ở E hoặc z.</p>
<p><strong>Câu 5.</strong> Với mẫu nào dưới đây ta có thể dùng khoảng tin cậy mẫu lớn p̂ ± z·√(p̂(1 − p̂)/n) (quy ước np̂ ≥ 5 và n(1 − p̂) ≥ 5)?<br>
A. n = 30, x = 2 &nbsp; B. n = 200, x = 4 &nbsp; C. n = 15, x = 14 &nbsp; D. n = 40, x = 20</p>
<p>Đáp án <strong>D</strong>. D có np̂ = 20 và n(1 − p̂) = 20. A: x = 2 &lt; 5. B: x = 4 &lt; 5 dù n = 200 trông lớn (bẫy "n to"). C: n(1 − p̂) = 1 &lt; 5 (gần như mọi quan sát đều là "có").</p>
<p><strong>Câu 6.</strong> Trong 300 request kiểm tra, 36 request lỗi (số giả định). Cận trên tin cậy 95% một phía (95% upper confidence bound) cho tỷ lệ lỗi thật là bao nhiêu? Cho z<sub>0.05</sub> = 1.645; z<sub>0.025</sub> = 1.96.<br>
A. 0.1568 &nbsp; B. 0.1509 &nbsp; C. 0.0891 &nbsp; D. 0.1675</p>
<p>Đáp án <strong>B</strong>. p̂ = 36/300 = 0.12; SE = √(0.12 × 0.88/300) = 0.018762; cận trên = 0.12 + 1.645 × 0.018762 = 0.12 + 0.03086 = 0.1509. A dùng z = 1.96 (hai phía), C là cận dưới (0.12 − 0.03086), D dùng p = 0.5 trong SE (0.12 + 1.645 × 0.5/√300).</p>
<p>Chương trình kiểm đáp số của sáu câu, kèm giá trị của các phương án nhiễu:</p>
<pre><code class="language-python">from math import sqrt, ceil

def lam(x):
    return ceil(x - 1e-9)

print("Cau 1: n = 600, x = 330, 95%")
n, x = 600, 330
p = x / n
e = 1.96 * sqrt(p * (1 - p) / n)
print("  dung        :", round(p - e, 4), round(p + e, 4))
e5 = 1.96 * sqrt(0.25 / n)
print("  dung p = 0.5:", round(p - e5, 4), round(p + e5, 4))
e90 = 1.645 * sqrt(p * (1 - p) / n)
print("  dung z=1.645:", round(p - e90, 4), round(p + e90, 4))
ek = 1.96 * sqrt(p * (1 - p)) / n
print("  quen can n  :", round(p - ek, 4), round(p + ek, 4))
print("Cau 2: 99%, E = 0.05, khong biet p, z = 2.576")
print("  dung:", lam((2.576 / 0.05) ** 2 * 0.25), " lam tron xuong:", int((2.576 / 0.05) ** 2 * 0.25),
      " quen 0.25:", lam((2.576 / 0.05) ** 2), " dung 0.5 thay 0.25:", lam((2.576 / 0.05) ** 2 * 0.5))
print("Cau 3: 95%, E = 0.04, nghien cuu truoc p = 0.15")
print("  dung:", lam((1.96 / 0.04) ** 2 * 0.15 * 0.85), " lam tron xuong:", int((1.96 / 0.04) ** 2 * 0.15 * 0.85),
      " dung p = 0.5:", lam((1.96 / 0.04) ** 2 * 0.25), " quen p(1-p):", lam((1.96 / 0.04) ** 2))
print("Cau 4: CI 95% la (0.42, 0.58): tim n")
E_ = round((0.58 - 0.42) / 2, 4)
print("  p_hat = 0.5, E =", E_, " n =", round(0.25 * (1.96 / E_) ** 2, 2))
print("  nham E = do rong 0.16:", round(0.25 * (1.96 / 0.16) ** 2, 2), " nham z = 1.645:", round(0.25 * (1.645 / E_) ** 2, 2), " nham z = 2.576:", round(0.25 * (2.576 / E_) ** 2, 2))
print("Cau 5: dieu kien mau lon n*p_hat &gt;= 5 va n*(1-p_hat) &gt;= 5")
for ten, n, x in (("A", 30, 2), ("B", 200, 4), ("C", 15, 14), ("D", 40, 20)):
    print(f"  {ten}: n = {n}, x = {x}: n*p_hat = {x}, n*(1-p_hat) = {n - x}, dat? {x &gt;= 5 and n - x &gt;= 5}")
print("Cau 6: can tren mot phia 95%, n = 300, x = 36, z_0.05 = 1.645")
n, x = 300, 36
p = x / n
se = sqrt(p * (1 - p) / n)
print("  p_hat =", p, " SE =", round(se, 6))
print("  dung (z=1.645):", round(p + 1.645 * se, 4))
print("  nham z=1.96   :", round(p + 1.96 * se, 4))
print("  can duoi      :", round(p - 1.645 * se, 4))
print("  dung p=0.5 o SE:", round(p + 1.645 * sqrt(0.25 / n), 4))</code></pre>
<div class="out">Cau 1: n = 600, x = 330, 95%
  dung        : 0.5102 0.5898
  dung p = 0.5: 0.51 0.59
  dung z=1.645: 0.5166 0.5834
  quen can n  : 0.5484 0.5516
Cau 2: 99%, E = 0.05, khong biet p, z = 2.576
  dung: 664  lam tron xuong: 663  quen 0.25: 2655  dung 0.5 thay 0.25: 1328
Cau 3: 95%, E = 0.04, nghien cuu truoc p = 0.15
  dung: 307  lam tron xuong: 306  dung p = 0.5: 601  quen p(1-p): 2401
Cau 4: CI 95% la (0.42, 0.58): tim n
  p_hat = 0.5, E = 0.08  n = 150.06
  nham E = do rong 0.16: 37.52  nham z = 1.645: 105.7  nham z = 2.576: 259.21
Cau 5: dieu kien mau lon n*p_hat &gt;= 5 va n*(1-p_hat) &gt;= 5
  A: n = 30, x = 2: n*p_hat = 2, n*(1-p_hat) = 28, dat? False
  B: n = 200, x = 4: n*p_hat = 4, n*(1-p_hat) = 196, dat? False
  C: n = 15, x = 14: n*p_hat = 14, n*(1-p_hat) = 1, dat? False
  D: n = 40, x = 20: n*p_hat = 20, n*(1-p_hat) = 20, dat? True
Cau 6: can tren mot phia 95%, n = 300, x = 36, z_0.05 = 1.645
  p_hat = 0.12  SE = 0.018762
  dung (z=1.645): 0.1509
  nham z=1.96   : 0.1568
  can duoi      : 0.0891
  dung p=0.5 o SE: 0.1675</div>
<p><strong>Mẹo làm nhanh và tự kiểm:</strong></p>
<ul>
<li>Ước lượng độ lớn: p̂ gần 0.5 thì SE ≈ 0.5/√n. Câu 1: 0.5/√600 = 0.0204, E ≈ 1.96 × 0.0204 ≈ 0.04, khoảng 0.55 ± 0.04, nhanh chọn B (hay A) rồi mới tính kỹ để phân biệt.</li>
<li>Khoảng tin cậy nằm trong [0, 1]; tâm là p̂; hai đầu đối xứng quanh p̂. Cận trên một phía phải LỚN hơn p̂, cận dưới phải NHỎ hơn p̂.</li>
<li>Câu cỡ mẫu: kết quả luôn là số nguyên; nếu phần lẻ nhỏ cũng phải làm tròn lên. Giá trị tham chiếu: 95%, E = 0.03, p = 0.5 ⇒ 1068.</li>
<li>Nhìn thấy "%" trong đề: đổi sang thập phân ngay.</li>
<li>Đọc chữ: "within / not differ by more than" ⇒ E; "at least" ⇒ cận dưới; "at most" ⇒ cận trên.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đáp án "gần đúng" của lỗi nhỏ.</strong> Đề thi hay cài đáp án lỗi dùng p = 0.5 trong SE (khi p̂ ≈ 0.5 chỉ lệch ở chữ số thứ tư) hoặc làm tròn xuống (lệch đúng 1 đơn vị). Hai loại này nhìn rất giống đáp án đúng; muốn chắc chắn phải tính đủ chữ số và nhớ luật: SE dùng p̂, cỡ mẫu làm tròn lên.</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Thử nghiệm A/B (so hai phiên bản giao diện), đo tỷ lệ chuyển đổi (conversion rate), tỷ lệ lỗi 5xx của dịch vụ, tỷ lệ người dùng bấm vào một nút, tỷ lệ pass của kiểm thử: tất cả là tỷ lệ. Dưới đây là một tình huống giả định trên cuongthai.com: sau khi đổi form đăng ký, 1240 lượt vào trang (số giả định) có 87 lượt đăng ký thành công.</p>
<pre><code class="language-python">from math import sqrt, ceil

n, x = 1240, 87
p_hat = x / n
se = sqrt(p_hat * (1 - p_hat) / n)
e = 1.96 * se
print("Form dang ky moi (so gia dinh): n =", n, ", x =", x)
print("p_hat =", round(p_hat, 4), " n*p_hat =", x, " n*(1-p_hat) =", n - x)
print(f"CI 95% = ({p_hat - e:.4f}, {p_hat + e:.4f})")
print(f"Dang phan tram: {100 * (p_hat - e):.2f}% den {100 * (p_hat + e):.2f}%")
print("Muon biet ty le dang ky chinh xac them mot diem phan tram (E = 0.005), 95%:")
print("  neu biet p ~ 0.07:", ceil((1.96 / 0.005) ** 2 * 0.07 * 0.93 - 1e-9), "luot")
print("  neu dung p = 0.5 :", ceil((1.96 / 0.005) ** 2 * 0.25 - 1e-9), "luot")</code></pre>
<div class="out">Form dang ky moi (so gia dinh): n = 1240 , x = 87
p_hat = 0.0702  n*p_hat = 87  n*(1-p_hat) = 1153
CI 95% = (0.0559, 0.0844)
Dang phan tram: 5.59% den 8.44%
Muon biet ty le dang ky chinh xac them mot diem phan tram (E = 0.005), 95%:
  neu biet p ~ 0.07: 10004 luot
  neu dung p = 0.5 : 38416 luot</div>
<p>Khoảng 95% là 5.59% đến 8.44%: tỷ lệ đăng ký thật có thể thấp 5.6% hoặc cao 8.4%. Muốn thu hẹp tới ±0.5 điểm phần trăm (E = 0.005) thì cần khoảng 10004 lượt nếu tin tỷ lệ nằm quanh 0.07, và 38416 lượt nếu dùng p = 0.5. Bài học thực tế: trước khi chạy thử nghiệm, tính n để biết cần chờ bao lâu; p = 0.5 là cách an toàn khi chưa biết, còn khi đã có dữ liệu cũ thì dùng p cũ để tiết kiệm thời gian.</p>
<ul>
<li><strong>Công cụ thật:</strong> Excel: <code>=SQRT(p*(1-p)/n)</code> cho SE, <code>=NORM.S.INV(0.975)</code> cho z = 1.96. SQL: <code>SUM(CASE WHEN … THEN 1 ELSE 0 END)</code> để đếm x và <code>COUNT(*)</code> cho n. Python: <code>statistics.NormalDist().inv_cdf(0.975)</code>; thư viện statsmodels có hàm <code>proportion_confint</code> (có cả cách Wilson, xem phần nâng cao).</li>
<li><strong>Lưu ý:</strong> nếu lỗi hiếm (ví dụ 3 request lỗi trong 2000) thì np̂ nhỏ, công thức bài này không đáng tin (mục 3); xem phần nâng cao.</li>
<li><strong>Muốn học sâu:</strong> thiết kế thử nghiệm A/B và cỡ mẫu ở khoá Statistics &amp; Data Science: <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-2-thiet-ke">bài 8.2</a>, lực kiểm định và cỡ mẫu <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-4-luc-co-mau">bài 5.4</a>. Phần nền khoảng tin cậy có ở <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-4-khoang-tin-cay">bài 4.4</a>.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Thăm dò dư luận cả nước chỉ hỏi khoảng một nghìn người, sao đủ?"</strong> Sai số chuẩn √(p(1 − p)/n) chỉ phụ thuộc n, không phụ thuộc quy mô tổng thể (miễn là mẫu nhỏ so với tổng thể và chọn ngẫu nhiên). n = 1068 cho E = 0.03 ở 95%, dù tổng thể là một triệu hay một trăm triệu.</li>
<li><strong>"Muốn độ chính xác gấp đôi (E giảm một nửa) cần bao nhiêu người hơn?"</strong> Gấp bốn, vì E tỷ lệ với 1/√n.</li>
<li><strong>"Test 300 request, 0 lỗi, có nghĩa tỷ lệ lỗi bằng 0 không?"</strong> Không. Công thức bài này cho khoảng rỗng (0, 0) nên vô lý. Cách trả lời: chỉ chứng minh được tỷ lệ lỗi nhỏ; quy tắc ba (rule of three) cho cận trên xấp xỉ 3/n = 1% với độ tin cậy 95% (phần nâng cao).</li>
</ul>

<h3>★ Nâng cao / ngoài giáo trình (không thi)</h3>
<p>Công thức bài này (còn gọi khoảng Wald) có điểm yếu khi p gần 0 hoặc 1 hay n nhỏ, như độ phủ 0.6354 ở mục 3. Thống kê hiện đại hay dùng khoảng <strong>Wilson</strong>: tâm và độ rộng được hiệu chỉnh theo z²/n để độ phủ ổn định hơn. Chương trình dưới so sánh độ phủ chính xác của hai khoảng, và cho thấy quy tắc ba khi không có lỗi nào.</p>
<pre><code class="language-python">from math import comb, sqrt

def wald(x, n, z=1.96):
    p = x / n
    e = z * sqrt(p * (1 - p) / n)
    return p - e, p + e

def wilson(x, n, z=1.96):
    p = x / n
    mau = 1 + z * z / n
    tam = (p + z * z / (2 * n)) / mau
    nua = z * sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / mau
    return tam - nua, tam + nua

def phu(kieu, p, n):
    return sum(comb(n, x) * p ** x * (1 - p) ** (n - x) for x in range(n + 1) if kieu(x, n)[0] &lt;= p &lt;= kieu(x, n)[1])

print("Ngoai giao trinh: Wald (cong thuc bai nay) vs Wilson, do phu chinh xac, 95%")
print("p      n     Wald     Wilson")
for p, n in ((0.5, 100), (0.1, 50), (0.05, 50), (0.02, 50)):
    print(f"{p:&lt;5} {n:&lt;5d} {phu(wald, p, n):.4f}   {phu(wilson, p, n):.4f}")
print("x = 0 thi Wald cho:", wald(0, 50), "- khoang rong 0, vo ly")
print("x = 0, n = 50, Wilson:", tuple(round(v, 4) for v in wilson(0, 50)))
print("Quy tac ba (rule of three): 0 loi trong n = 300 yeu cau, can tren 95% xap xi 3/n =", round(3 / 300, 4))
print("Can tren chinh xac 1 - 0.05^(1/n) =", round(1 - 0.05 ** (1 / 300), 4))</code></pre>
<div class="out">Ngoai giao trinh: Wald (cong thuc bai nay) vs Wilson, do phu chinh xac, 95%
p      n     Wald     Wilson
0.5   100   0.9431   0.9431
0.1   50    0.8789   0.9703
0.05  50    0.9199   0.9622
0.02  50    0.6354   0.9216
x = 0 thi Wald cho: (0.0, 0.0) - khoang rong 0, vo ly
x = 0, n = 50, Wilson: (0.0, 0.0714)
Quy tac ba (rule of three): 0 loi trong n = 300 yeu cau, can tren 95% xap xi 3/n = 0.01
Can tren chinh xac 1 - 0.05^(1/n) = 0.0099</div>
<p>Với p = 0.02, n = 50, Wald chỉ phủ 0.6354 còn Wilson phủ 0.9216. Khi x = 0, Wald cho (0, 0) còn Wilson cho (0, 0.0714). Điều này không thuộc đề thi MAS291, nhưng đáng nhớ khi bạn đo tỷ lệ lỗi hiếm ở công ty. Một cách khác không cần công thức là bootstrap (bài 4.3 khoá Statistics &amp; Data Science: <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-3-bootstrap">Bootstrap</a>).</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tính tay trên giấy TRƯỚC: ký túc xá có nhóm bạn khảo sát ngẫu nhiên 180 sinh viên (số giả định), 117 người nói có dùng bếp chung. Tìm khoảng tin cậy 90% cho tỷ lệ dùng bếp chung (z<sub>0.05</sub> = 1.645).</li>
<li>Từ p̂ vừa tính, tính cỡ mẫu để E = 0.03 ở 90% (a) dùng p̂ làm p, (b) chưa biết p.</li>
<li>Viết chương trình Python dùng hàm <code>ci_ty_le</code> và <code>co_mau</code> ở trên rồi đối chiếu.</li>
<li>Thử đổi: nếu mẫu chỉ 18 sinh viên và 12 người nói có, np̂ và n(1 − p̂) là bao nhiêu, dùng công thức được không?</li>
</ol>
<p><strong>Đạt khi:</strong> tính tay ra p̂ = 0.65, SE ≈ 0.0356, E ≈ 0.0585 và khoảng (0.5915, 0.7085); n lần lượt 685 và 752; chương trình in đúng các số này (đối chiếu output bên dưới); với mẫu 18 người: np̂ = 12, n(1 − p̂) = 6, cả hai ≥ 5 nên vừa đủ điều kiện (nhưng sát ngưỡng).</p></div>
<pre><code class="language-python">from math import sqrt, ceil

n, x = 180, 117
z = 1.645
p_hat = x / n
se = sqrt(p_hat * (1 - p_hat) / n)
e = z * se
print("p_hat =", round(p_hat, 4), " n*p_hat =", x, " n*(1-p_hat) =", n - x)
print("SE =", round(se, 5), " E =", round(e, 5))
print(f"CI 90% = ({p_hat - e:.4f}, {p_hat + e:.4f})")
print("n de E = 0.03 (90%), dung p_hat lam p:", ceil((z / 0.03) ** 2 * p_hat * (1 - p_hat) - 1e-9))
print("n de E = 0.03 (90%), khong biet p    :", ceil((z / 0.03) ** 2 * 0.25 - 1e-9))</code></pre>
<div class="out">p_hat = 0.65  n*p_hat = 117  n*(1-p_hat) = 63
SE = 0.03555  E = 0.05848
CI 90% = (0.5915, 0.7085)
n de E = 0.03 (90%), dung p_hat lam p: 685
n de E = 0.03 (90%), khong biet p    : 752</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">proportion (tỷ lệ)</span><span class="v">phần của tổng thể có một tính chất; ký hiệu p. Luôn từ 0 đến 1.</span></div>
<div class="kv"><span class="k">sample proportion p̂ (tỷ lệ mẫu)</span><span class="v">p̂ = x/n, ước lượng điểm của p.</span></div>
<div class="kv"><span class="k">standard error (sai số chuẩn)</span><span class="v">độ lệch chuẩn của p̂, ước lượng bằng √(p̂(1 − p̂)/n).</span></div>
<div class="kv"><span class="k">margin of error E (biên sai số)</span><span class="v">E = z<sub>α/2</sub> · SE, nửa độ dài khoảng; độ dài toàn phần = 2E.</span></div>
<div class="kv"><span class="k">large-sample (mẫu lớn)</span><span class="v">điều kiện xấp xỉ chuẩn: np̂ ≥ 5 và n(1 − p̂) ≥ 5.</span></div>
<div class="kv"><span class="k">sample size (cỡ mẫu)</span><span class="v">n = (z<sub>α/2</sub>/E)²·p(1 − p), làm tròn LÊN; p chưa biết thì dùng 0.5.</span></div>
<div class="kv"><span class="k">one-sided bound (cận một phía)</span><span class="v">dùng z<sub>α</sub>; "at least" là cận dưới, "at most" là cận trên.</span></div>
<div class="kv"><span class="k">percentage point (điểm phần trăm)</span><span class="v">đơn vị của hiệu hai tỷ lệ hoặc sai số: 0.0473 là 4.73 điểm phần trăm.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Tỷ lệ mẫu p̂ = x/n là trung bình của dữ liệu 0/1; có E(p̂) = p và độ lệch chuẩn √(p(1 − p)/n), nên với mẫu lớn xấp xỉ chuẩn.</li>
<li>Khoảng tin cậy hai phía: p̂ ± z<sub>α/2</sub>·√(p̂(1 − p̂)/n); một phía dùng z<sub>α</sub> và chỉ một đầu.</li>
<li>Điều kiện mẫu lớn: np̂ ≥ 5 và n(1 − p̂) ≥ 5 (đếm cả "có" và "không"); không đủ thì độ phủ thật thấp hơn 95% (0.6354 ở p = 0.02, n = 50).</li>
<li>Cỡ mẫu: n = (z<sub>α/2</sub>/E)²·p(1 − p), làm tròn LÊN; chưa biết p thì dùng p = 0.5 vì p(1 − p) = 0.25 − (p − 0.5)² lớn nhất ở 0.5. Mốc nhớ: 95%, E = 0.03 ⇒ 1068.</li>
<li>E giảm một nửa thì n gấp 4 lần; độ tin cậy cao hơn thì khoảng rộng hơn.</li>
<li>Luôn đổi % sang thập phân (0.63, 0.03) trước khi thay số; "95%" nói về quy trình, không phải xác suất cho p; mẫu to mà lệch (Literary Digest 1936) vẫn sai.</li>
</ul>
<p>Tiếp theo: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-6-lab">7.6 — bài tập chương 7</a>, rồi <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-5-kiem-dinh-ty-le">8.5 — kiểm định tỷ lệ</a> và <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-6-hai-ty-le-di-sau">9.6 — hai tỷ lệ đi sâu</a>. Luyện đề tại <a href="/exam?course=MAS291">Phòng thi MAS291</a>.</p>
<a class="link-card" href="https://en.wikipedia.org/wiki/Binomial_proportion_confidence_interval" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Binomial proportion confidence interval (Wikipedia)</span><span class="lc-sub">Các cách dựng khoảng tin cậy cho tỷ lệ: công thức bài này (Wald), Wilson và những phương pháp khác.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/The_Literary_Digest" target="_blank" rel="noopener">
  <span class="lc-ico">🗳</span>
  <span class="lc-body"><span class="lc-title">The Literary Digest (Wikipedia)</span><span class="lc-sub">Câu chuyện cuộc thăm dò năm 1936: mẫu rất to nhưng chọn lệch nên dự đoán sai.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Python — statistics module</span><span class="lc-sub">NormalDist.inv_cdf để tính z<sub>α/2</sub> trong mọi chương trình của bài.</span></span>
</a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-2-thiet-ke">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Statistics &amp; Data Science — bài 8.2</span><span class="lc-sub">Thiết kế thử nghiệm A/B: giả thuyết, chỉ số, cỡ mẫu; áp dụng trực tiếp tỷ lệ chuyển đổi của bài này.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.6 — 🧪 Exercises 7: confidence intervals + 🛠 Project milestone 6|||7.6 — 🧪 Bài tập chương 7: khoảng tin cậy + 🛠 Mốc dự án 6",
      slug: "mas291-d7-6-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Tám bài tập tổng hợp khoảng tin cậy (z, t, tỷ lệ, cỡ mẫu), lời giải có Python chạy thật, và mốc dự án đếm độ phủ của khoảng 95% trên bộ dữ liệu của bạn.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 7 · Lesson 7.6 · 🧪 Exercises + 🛠 Project milestone 6 · Montgomery sections 8.1, 8.2, 8.4 — FLM sessions 35–40</span>
<h2>Eight exercises that pull the whole confidence-interval chapter together — and project milestone 6: put confidence intervals on your own dataset</h2>
<p class="lead">The three previous lessons gave you three tools: the confidence interval for a mean when <strong>σ is known</strong> (lesson 7.3), when <strong>σ is unknown</strong> using the t distribution (lesson 7.4), and for a <strong>proportion</strong> (lesson 7.5), with the sample-size formulas. This lesson makes you use ALL THREE together, like a real exam: eight exercises of rising difficulty (one long English problem), a marking table, step-by-step solutions with Python that really ran — and then Project milestone 6, where you build confidence intervals on your Computer Project dataset and <em>count</em> whether "95%" really is 95%.</p>

<h3>0. How to do a Chapter 7 problem — six steps, none skipped</h3>
<p>Almost every mistake in this chapter comes from reaching for the calculator before answering three questions: <em>what am I estimating? does the problem give σ or only s? one-sided or two-sided?</em> Practise all six steps below and write each one on paper.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Which parameter?</span><span class="lz-d">The mean μ (the problem says "mean", "average") or the proportion p ("proportion", "fraction", "percentage")?</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">What is given?</span><span class="lz-d">σ known ("σ is known") → z. Only s ("sample standard deviation") → t with ν = n − 1.</span></div><div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Two-sided or one-sided?</span><span class="lz-d">"two-sided", or just "confidence interval" → two-sided, use α/2. "lower/upper bound", "at least", "at most" → one-sided, use α.</span></div><div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Look up the critical value</span><span class="lz-d">Use EXACTLY the numbers the problem gives ("Let z<sub>0.025</sub> = 1.960"). For t remember ν = n − 1.</span></div><div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Compute E, then the interval</span><span class="lz-d">E = (critical value) × (standard error). Keep 4 decimals until the last step, then round.</span></div><div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Self-check and conclude</span><span class="lz-d">x̄ (or p̂) is EXACTLY in the middle; width = 2E; same units as the data; p in [0, 1]; then write the conclusion in words.</span></div></div>

<h3>English keywords in the problem — recognise the type at once</h3>
<table><thead><tr><th>Phrase in the problem</th><th>Meaning</th><th>What it signals</th></tr></thead><tbody>
<tr><td>confidence interval, 95% CI</td><td>an interval that captures the parameter with the stated confidence</td><td>x̄ ± E or p̂ ± E; two-sided by default</td></tr>
<tr><td>two-sided</td><td>both ends of the interval are bounded</td><td>use z<sub>α/2</sub> or t<sub>α/2,n−1</sub> (α/2 in each tail)</td></tr>
<tr><td>lower / upper confidence bound</td><td>only one end is bounded</td><td>one-sided: use z<sub>α</sub> or t<sub>α,n−1</sub>, do not halve α</td></tr>
<tr><td>standard deviation σ = … is known / "from previous experience"</td><td>the population standard deviation is given</td><td>use z</td></tr>
<tr><td>sample standard deviation s, assume normally distributed</td><td>only the sample s is available</td><td>use t with n − 1 degrees of freedom</td></tr>
<tr><td>margin of error, half-length, half-width, "within … of"</td><td>half of the interval's width</td><td>this is E, NOT the whole width</td></tr>
<tr><td>width (length) of the interval</td><td>upper end minus lower end</td><td>equals 2E</td></tr>
<tr><td>how large a sample is needed / how many … must be sampled</td><td>a sample-size question</td><td>the n formula; always round UP</td></tr>
<tr><td>will not differ … by more than</td><td>the error must not exceed a limit</td><td>"more than" refers to E (the half-width)</td></tr>
<tr><td>proportion, fraction, "x out of n"</td><td>a count of successes</td><td>p̂ = x/n, use the proportion formula</td></tr>
<tr><td>is it reasonable to conclude / do you believe</td><td>read the interval and judge a value</td><td>is the value of interest inside the interval?</td></tr>
</tbody></table>

<h3>Decision map: what is given decides what you do</h3>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Is the data a yes/no count (a proportion)?</div><div class="lz-nsub">Yes → p̂ ± z<sub>α/2</sub>√(p̂(1 − p̂)/n). Need n p̂ and n(1 − p̂) large enough (lesson 7.5). No → go to 2.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Is σ known, or only s?</div><div class="lz-nsub">σ known → z. Only s → t with ν = n − 1 (normal population, or n large).</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Asked for an interval or for a sample size?</div><div class="lz-nsub">Sample size → n = (z σ / E)² or n = (z / E)² · p(1 − p), round UP. Interval → x̄ ± E.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">One-sided or two-sided?</div><div class="lz-nsub">Two-sided: use α/2. One-sided: use α. This is where exams set traps.</div></div></div></div>

<h3>The chapter's formulas — each with its conditions</h3>
<p>Three interval formulas (this part is Montgomery sections 8.1, 8.2, 8.4 — FLM sessions 35–40). Symbols read aloud: <strong>±</strong> is "plus or minus" (the two ends of the interval); <strong>x̄</strong> is "x-bar", the sample mean; <strong>p̂</strong> is "p-hat", the sample proportion; <strong>√</strong> is the square root; <strong>z<sub>α/2</sub></strong> is "z alpha over two", the point of the standard normal with area α/2 to its RIGHT.</p>
<div class="formula"><span class="lbl">Two-sided CI for μ, σ known (z)</span>x̄ ± E, with E = z<sub>α/2</sub> · σ / √n</div>
<div class="formula"><span class="lbl">Two-sided CI for μ, σ unknown (t)</span>x̄ ± E, with E = t<sub>α/2,n−1</sub> · s / √n</div>
<div class="formula"><span class="lbl">Two-sided CI for a proportion p, large sample</span>p̂ ± E, with E = z<sub>α/2</sub> · √( p̂(1 − p̂) / n ), p̂ = x / n</div>
<div class="formula"><span class="lbl">Sample size (always round UP)</span>Mean: n = ( z<sub>α/2</sub> · σ / E )²<br>Proportion: n = ( z<sub>α/2</sub> / E )² · p(1 − p); if p is unknown use p = 0.5</div>
<div class="formula"><span class="lbl">One-sided confidence bounds (α replaces α/2)</span>lower: x̄ − z<sub>α</sub> · σ/√n (or t<sub>α,n−1</sub> · s/√n) &nbsp;|&nbsp; upper: x̄ + (the same quantity)</div>
<div class="kv-grid">
<div class="kv"><span class="k">E (margin of error)</span><span class="v">half the width of the interval; the whole width is 2E.</span></div>
<div class="kv"><span class="k">σ / √n</span><span class="v">standard error of x̄ when σ is known (lessons 6.3, 6.4). When σ is unknown replace it by s / √n.</span></div>
<div class="kv"><span class="k">ν = n − 1 (read "nu")</span><span class="v">degrees of freedom of the t distribution; used to read the t table.</span></div>
<div class="kv"><span class="k">1 − α is the confidence level</span><span class="v">95% means α = 0.05; α/2 = 0.025 is the area in each tail.</span></div>
<div class="kv"><span class="k">Conditions</span><span class="v">Mean: normal population, or large n thanks to the CLT (lesson 6.4). Proportion: n p̂ and n(1 − p̂) both ≥ 5 (many books require ≥ 10).</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — use the critical value of the RIGHT confidence level, and the number the problem gives.</strong> "A 90% confidence interval" means α = 0.10 and 0.05 in each tail, so use z<sub>0.05</sub> = 1.645 (two-sided), NOT z<sub>0.10</sub> = 1.282. Real exams often print "Let z<sub>0.025</sub> = 1.960, z<sub>0.05</sub> = 1.645…": use exactly those numbers, not other values you remember (1.96 vs 1.960 does not matter, but 1.64 vs 1.645 can change the last digit of the answer).</p></div>

<h3>1. Map: which exercise trains which section</h3>
<table><thead><tr><th>Exercise</th><th>Topic</th><th>Montgomery section</th><th>Review lesson</th></tr></thead><tbody>
<tr><td>1</td><td>Two-sided z interval, 95% versus 99%</td><td>8.1</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-3-ci-biet-sigma">7.3</a></td></tr>
<tr><td>2</td><td>Sample size when σ is known, rounding up</td><td>8.1</td><td>7.3</td></tr>
<tr><td>3</td><td>One-sided bound and reading an interval</td><td>8.1 (one-sided intervals)</td><td>7.3 and <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-khoang-tin-cay-mot-phia">the older lesson 7.2</a></td></tr>
<tr><td>4</td><td>t interval from raw data</td><td>8.2</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-4-ci-t">7.4</a></td></tr>
<tr><td>5</td><td>Choosing z or t; reading and interpreting an interval</td><td>8.1, 8.2</td><td>7.3, 7.4</td></tr>
<tr><td>6</td><td>Proportion interval and sample size for a proportion</td><td>8.4</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-5-ci-ty-le">7.5</a></td></tr>
<tr><td>7</td><td>Working backwards: from a 95% interval to x̄, s and a 90% interval</td><td>8.2</td><td>7.4</td></tr>
<tr><td>8</td><td>Long English problem (t, one-sided, proportion, two sample sizes)</td><td>8.1, 8.2, 8.4</td><td>7.3, 7.4, 7.5</td></tr>
</tbody></table>

<h3>2. Starter code: the toolbox for every exercise</h3>
<p>Put the course's standard statistics library <code>tk.py</code> in the same folder as the program below, save it as <code>toolbox.py</code>, and run <code>python3 toolbox.py</code> (Mac) or <code>py toolbox.py</code> (Windows). Every formula of the chapter is one function; <code>zc</code> and <code>tc</code> return critical values rounded to 3 decimals like a table. The last lines test the functions on three sample data sets so you can see them work before relying on them.</p>
<pre><code class="language-python">import math
from tk import *

# Bộ đồ nghề chương 7: mỗi công thức một hàm. Giá trị tới hạn lấy từ tk.py rồi làm tròn 3 chữ số như bảng tra.
def zc(a):
    return round(z_ppf(1 - a), 3)        # z_a: diện tích a ở đuôi PHẢI

def tc(a, nu):
    return round(t_ppf(1 - a, nu), 3)    # t_{a,nu}

def ci_z(xbar, sigma, n, conf):          # σ đã biết
    E = zc((1 - conf) / 2) * sigma / math.sqrt(n)
    return xbar - E, xbar + E, E

def ci_t(xbar, s, n, conf):              # σ chưa biết, dùng s
    E = tc((1 - conf) / 2, n - 1) * s / math.sqrt(n)
    return xbar - E, xbar + E, E

def ci_p(x, n, conf):                    # tỷ lệ, mẫu lớn
    ph = x / n
    E = zc((1 - conf) / 2) * math.sqrt(ph * (1 - ph) / n)
    return ph - E, ph + E, E

def n_mean(z, sigma, E):                 # cỡ mẫu cho trung bình
    return math.ceil((z * sigma / E) ** 2)

def n_prop(z, E, p=0.5):                 # cỡ mẫu cho tỷ lệ
    return math.ceil((z / E) ** 2 * p * (1 - p))

print("Giá trị tới hạn (làm tròn 3 chữ số):")
print("z_0.05 =", zc(0.05), " z_0.025 =", zc(0.025), " z_0.005 =", zc(0.005))
print("t_0.025,11 =", tc(0.025, 11), " t_0.025,24 =", tc(0.025, 24), " t_0.05,24 =", tc(0.05, 24))
print("--- thử ba hàm trên ba số liệu mẫu ---")
lo, hi, E = ci_z(72.4, 6, 9, 0.95)
print("z-CI: (", round(lo, 2), ",", round(hi, 2), ") E =", round(E, 3))
lo, hi, E = ci_t(52.0, 6.0, 16, 0.95)
print("t-CI: (", round(lo, 2), ",", round(hi, 2), ") E =", round(E, 3))
lo, hi, E = ci_p(84, 240, 0.90)
print("p-CI: (", round(lo, 3), ",", round(hi, 3), ") E =", round(E, 4))
print("n trung bình:", n_mean(1.96, 20, 5), " n tỷ lệ (p = 0.5):", n_prop(1.96, 0.05))</code></pre>
<div class="out">Giá trị tới hạn (làm tròn 3 chữ số):
z_0.05 = 1.645  z_0.025 = 1.96  z_0.005 = 2.576
t_0.025,11 = 2.201  t_0.025,24 = 2.064  t_0.05,24 = 1.711
--- thử ba hàm trên ba số liệu mẫu ---
z-CI: ( 68.48 , 76.32 ) E = 3.92
t-CI: ( 48.8 , 55.2 ) E = 3.196
p-CI: ( 0.299 , 0.401 ) E = 0.0506
n trung bình: 62  n tỷ lệ (p = 0.5): 385</div>
<p>Read the "t-CI" line: with n = 16, ν = 15 and t<sub>0.025,15</sub> = 2.131 is larger than z<sub>0.025</sub> = 1.960, so the t interval is WIDER than the z interval (E = 3.196 versus 2.940 if you used z). That is the price of having to estimate σ by s (lesson 7.4).</p>

<h3>3. The eight exercises</h3>
<p>Work on paper first, then run Python. Each exercise names its textbook section and the lesson to review. Use the critical values given in the problem or in the table in step 4.</p>

<h3>Exercise 1 — Two-sided z interval (Montgomery 8.1 · see lesson 7.3)</h3>
<p>A laptop maker knows from years of testing that the battery life of one model has standard deviation <strong>σ = 0.8 hours</strong> (an example number). A random check of <strong>n = 16</strong> machines gives mean <strong>x̄ = 7.35 hours</strong>. Assume battery life is normally distributed.</p>
<ol><li>Build the two-sided 95% confidence interval for the mean battery life μ (use z<sub>0.025</sub> = 1.96).</li><li>Build the 99% interval (z<sub>0.005</sub> = 2.576).</li><li>Which interval is wider, and by what factor? Why does that factor not depend on n or σ?</li></ol>

<h3>Exercise 2 — Sample size when σ is known (Montgomery 8.1 · see lesson 7.3)</h3>
<p>A backend team measures the latency of a service; old logs give a standard deviation <strong>σ = 15 ms</strong>. They want to estimate the mean latency with margin of error at most <strong>E = 3 ms</strong>.</p>
<ol><li>What is the smallest number of measurements for 95% confidence?</li><li>And for 99% confidence?</li><li>If the margin of error is to be 1.5 ms (half as large) at 95%, by what factor does n grow compared with part 1? Why?</li><li>A student rounds 96.04 down to 96. What is the true margin of error with n = 96, and does it meet E ≤ 3?</li></ol>

<h3>Exercise 3 — One-sided bound and reading an interval (Montgomery 8.1 · see lesson 7.3)</h3>
<p>A steel-cable supplier promises a mean breaking strength of <em>at least</em> 1500 N. A check of <strong>n = 25</strong> cables gives <strong>x̄ = 1523 N</strong>; the population standard deviation is known, <strong>σ = 60 N</strong> (example numbers).</p>
<ol><li>Compute the one-sided 95% lower confidence bound for μ (z<sub>0.05</sub> = 1.645).</li><li>Compute the two-sided 95% interval (z<sub>0.025</sub> = 1.96). Is 1500 inside it?</li><li>The two results look "contradictory": the two-sided interval contains 1500 but the one-sided lower bound is above 1500. Explain why they do NOT contradict each other.</li></ol>

<h3>Exercise 4 — t interval from raw data (Montgomery 8.2 · see lesson 7.4)</h3>
<p>The response time (ms) of an API was measured on 12 random requests: 212, 198, 225, 240, 205, 219, 231, 208, 215, 222, 200, 236. Assume response time is normally distributed and σ is unknown.</p>
<ol><li>Compute x̄ and s (divide by n − 1).</li><li>Build the two-sided 95% confidence interval for μ (t<sub>0.025,11</sub> = 2.201).</li><li>If someone wrongly used z = 1.96, how would the interval change and why is it wrong?</li></ol>

<h3>Exercise 5 — z or t, and reading an interval (Montgomery 8.1, 8.2 · see lessons 7.3, 7.4)</h3>
<ol><li>For 95% confidence, state the critical value to use in each case: (a) n = 9, normal population, only s known; (b) n = 100, only s known, the problem prints only a z table; (c) n = 15, normal population, σ known; (d) 90% confidence, n = 20, only s known.</li><li>A 95% confidence interval for the mean page-load time (seconds) of a web page is (1.82; 2.46). Find x̄ and the margin of error E.</li><li>The internal target says "mean page load is 2.0 seconds". From the interval, can you conclude that the mean differs from 2.0 seconds? Can you conclude that it differs from 2.6 seconds?</li><li>Which statement is correct? (A) "There is a 95% probability that μ lies in (1.82; 2.46)." (B) "95% of page loads fall in (1.82; 2.46)." (C) "If we repeated the sampling many times and built an interval the same way each time, about 95% of the intervals would contain μ."</li></ol>

<h3>Exercise 6 — Proportion interval and sample size (Montgomery 8.4 · see lesson 7.5)</h3>
<p>A random survey of <strong>400</strong> students at one university finds that <strong>252</strong> often study in groups over video calls (example numbers).</p>
<ol><li>Compute p̂ and check the large-sample condition.</li><li>Build the 95% confidence interval for the proportion p for the whole university, then the 90% interval (z<sub>0.025</sub> = 1.96, z<sub>0.05</sub> = 1.645).</li><li>To get a margin of error of at most 0.03 at 95%: what sample size is needed (a) if p̂ = 0.63 is used as a preliminary estimate of p; (b) if nothing is known about p?</li></ol>

<h3>Exercise 7 — Working backwards from an interval (Montgomery 8.2 · see lesson 7.4)</h3>
<p>A report says only: "A 95% confidence interval for the mean μ is (47.2; 52.8), built from n = 25 observations of a normal population, σ unknown." Neither x̄ nor s appears in the report.</p>
<ol><li>Find x̄ and the margin of error E.</li><li>Find s (use t<sub>0.025,24</sub> = 2.064).</li><li>Build the 90% confidence interval for μ from the same data (t<sub>0.05,24</sub> = 1.711). Is the 90% interval narrower or wider? Why?</li><li>If s stayed the same but n were 100, what would the 95% margin of error be (t<sub>0.025,99</sub> = 1.984)? Why does it shrink by a little more than 2 rather than by 4?</li></ol>

<h3>Exercise 8 — A long English problem, all topics (Montgomery 8.1, 8.2, 8.4 · see lessons 7.3, 7.4, 7.5)</h3>
<p>Read the problem as an exam would give it; a small vocabulary table follows.</p>
<blockquote><p>An e-commerce start-up monitors the response time of its checkout API. During one week, a random sample of <strong>25</strong> requests gave a sample mean of <strong>285 ms</strong> and a sample standard deviation of <strong>48 ms</strong>. Assume response times are normally distributed. Separately, among a random sample of <strong>250</strong> requests, <strong>21</strong> returned a server error (HTTP 5xx). (All numbers are made up for this exercise.)<br>(a) Construct a 95% two-sided confidence interval for the mean response time. Let t<sub>0.025,24</sub> = 2.064 and t<sub>0.05,24</sub> = 1.711.<br>(b) The service-level agreement requires the mean response time to be below 300 ms. Compute a 95% upper confidence bound on the mean. Can the team claim the SLA is met at the 95% confidence level?<br>(c) Construct a 95% confidence interval for the proportion of requests that fail. Let z<sub>0.025</sub> = 1.96.<br>(d) Treating 48 ms as the true standard deviation, how many requests are needed to estimate the mean response time to within 5 ms with 95% confidence?<br>(e) How large a sample is needed to estimate the failure proportion to within 0.01 with 95% confidence (i) if nothing is known about it, (ii) using the sample value from part (c) as a preliminary estimate?<br>(f) A teammate says: "There is a 95% chance that the true mean is in the interval from (a)." Is this correct? Explain in one sentence.</p></blockquote>
<div class="kv-grid">
<div class="kv"><span class="k">response time</span><span class="v">the variable X, measured in ms.</span></div>
<div class="kv"><span class="k">server error</span><span class="v">a failed request; "failure" is the event counted for the proportion.</span></div>
<div class="kv"><span class="k">service-level agreement, SLA</span><span class="v">a contractual condition, here "mean below 300 ms".</span></div>
<div class="kv"><span class="k">upper confidence bound</span><span class="v">the claim has the form "μ ≤ u", so it is ONE-sided.</span></div>
<div class="kv"><span class="k">to within 5 ms</span><span class="v">means E = 5 (the half-width), not the whole width.</span></div>
<div class="kv"><span class="k">preliminary estimate</span><span class="v">the value of p used in place of the unknown p when computing n.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "within 5" and "width 5" differ by a factor of two.</strong> "Estimate to within 5 ms" and "margin of error 5 ms" both mean E = 5. "An interval of width 5 ms" means 2E = 5, i.e. E = 2.5. Misreading changes the sample size by a factor of four, and the distractor options in exams are often exactly the answer of this misreading.</p></div>

<h3>Hints — three levels, try first and open later</h3>
<p>Try it yourself first. If stuck, read level 1, then 2, then 3 (level 3 is close to the solution).</p>
<table><thead><tr><th>Exercise</th><th>Level 1 — direction</th><th>Level 2 — tools</th><th>Level 3 — near the solution</th></tr></thead><tbody>
<tr><td>1</td><td>σ is given so use z; compute σ/√n once and reuse it</td><td>E = z · σ/√n; both intervals share the centre x̄</td><td>σ/√n = 0.8/4 = 0.2; E = 1.96 × 0.2 and 2.576 × 0.2</td></tr>
<tr><td>2</td><td>The question asks for a sample size, not an interval</td><td>n = (z σ / E)², round UP</td><td>(1.96 × 15 / 3)² = 9.8² = 96.04, which is not an integer</td></tr>
<tr><td>3</td><td>"At least 1500" is a one-sided statement</td><td>lower bound = x̄ − z<sub>0.05</sub> σ/√n; compare with the two-sided 90% interval</td><td>σ/√n = 12; 1.645 × 12 = 19.74 and 1.96 × 12 = 23.52</td></tr>
<tr><td>4</td><td>Raw data: compute x̄ and s yourself first</td><td>s² = Σ(x − x̄)² / (n − 1); standard error s/√n; ν = 11</td><td>Σx = 2611, Σ(x − x̄)² ≈ 2078.92; E = 2.201 × s/√12</td></tr>
<tr><td>5</td><td>Two questions: is σ known? is n small or large?</td><td>centre = (lower + upper)/2; E = (upper − lower)/2</td><td>x̄ = 2.14, E = 0.32; is the value to compare inside the interval?</td></tr>
<tr><td>6</td><td>Proportion: p̂ = x/n, not x</td><td>E = z √(p̂(1 − p̂)/n); n = (z/E)² p(1 − p)</td><td>p̂(1 − p̂) = 0.63 × 0.37 = 0.2331; (1.96/0.03)² = 4268.44</td></tr>
<tr><td>7</td><td>The interval is symmetric about x̄: read the centre and half-width</td><td>s = E √n / t<sub>0.025,24</sub>; then E<sub>90</sub> = t<sub>0.05,24</sub> · s/√n</td><td>E = 2.8, s = 2.8 × 5 / 2.064 ≈ 6.783; E<sub>90</sub> = E × 1.711 / 2.064</td></tr>
<tr><td>8</td><td>Do parts a–f one at a time; note z or t, one- or two-sided</td><td>(b) uses t<sub>0.05,24</sub> (one-sided); (d), (e) are sample-size formulas</td><td>(a) s/√n = 9.6; (b) 285 + 1.711 × 9.6; (c) p̂ = 21/250 = 0.084</td></tr>
</tbody></table>

<h3>4. Marking: home part + in-class presentation (total 10 points)</h3>
<p>By the syllabus an Assignment has a home part (at most 50% of the marks) and an in-class part (at least 50%). The table below is a sample self-marking scheme for the Chapter 7 exercises.</p>
<table><thead><tr><th>Criterion</th><th>Details</th><th>Points</th></tr></thead><tbody>
<tr><td><strong>Home</strong> — answers to the 8 exercises</td><td>0.5 each: right choice of formula, right critical value, right answer (rounded as the problem says)</td><td>4.0</td></tr>
<tr><td><strong>Home</strong> — presentation and self-check</td><td>each exercise has a "self-check" step (centre in the middle, units, width 2E); Python agrees with the hand work</td><td>1.0</td></tr>
<tr><td><strong>In class</strong> — solve one drawn exercise on the board</td><td>name the type and the English keywords (0.5), choose the right formula and conditions (1.0), compute correctly step by step (1.0)</td><td>2.5</td></tr>
<tr><td><strong>In class</strong> — conclusion in words</td><td>interpret the interval correctly ("95% of intervals built this way contain μ"), never "μ has a 95% probability of lying in"</td><td>1.0</td></tr>
<tr><td><strong>In class</strong> — answer two follow-up questions</td><td>e.g. "why t?", "if n grows four-fold what happens to E?", "why p = 0.5?"</td><td>1.5</td></tr>
<tr><td>Total</td><td>Home 5.0 + In class 5.0 (Project milestone 6 is marked separately as part of the Computer Project)</td><td><strong>10</strong></td></tr>
</tbody></table>

<h3>🛠 Project milestone 6 — "is the confidence interval really 95%?" on your own dataset</h3>
<p>This milestone applies to the Computer Project topic you registered in lesson 0.3 and to which you have already applied Milestones 1–5 (Milestone 5 is in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-5-lab">lesson 6.5</a>). In Milestone 5 you treated the whole dataset as the "population" to see x̄ wobble exactly by σ/√n. Milestone 6 reuses that trick but asks a more realistic question: in real life you have ONE sample and must build a confidence interval from it; how far can that interval be trusted? Because we know the true μ of our "population", we can test it: build thousands of intervals and count what percentage contain μ. The sample topic below is deliberately right-skewed, so you will see something interesting: with small samples the real "95%" is below 95%.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">One sample, one interval</span><span class="lz-d">Draw n = 40, compute x̄, s and the 95% t interval. Compare with the true μ of the dataset.</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Count the coverage</span><span class="lz-d">Repeat M ≥ 1000 times at three sizes n (one small such as 5 or 10 and one n ≥ 30): the share of intervals that contain μ.</span></div><div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Interval for a proportion</span><span class="lz-d">Pick a threshold (late order, slow request…), build the 95% interval for the proportion above it and compare with the true proportion.</span></div><div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Plan the sample size</span><span class="lz-d">Use s from the pilot sample to compute the n needed for the margin of error you choose; compare with what you can really collect.</span></div><div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Report</span><span class="lz-d">Write docs/milestone-6.md: coverage table, two intervals, sample-size plan and a paragraph interpreting "95%" correctly.</span></div></div>
<h3>✅ Required</h3>
<ol>
<li>Keep the variable X and the "population" N ≥ 200 of Milestone 5; record the true μ (the mean of the whole dataset).</li>
<li>Draw ONE sample of size 40 (<code>random.sample</code>, fixed <code>random.seed</code>): compute x̄, s and the two-sided 95% t interval by hand (write the t<sub>0.025,39</sub> lookup or use <code>tk.py</code>) and then in Python; say whether the true μ lies inside.</li>
<li>Build a coverage table: with at least three sizes n (one small ≤ 10, one ≥ 30), repeat M ≥ 1000 times and compute the share of 95% t intervals containing μ and the mean width. Comment: is the share near 0.95? How does it change with n and with the skewness of X (see Milestone 5)?</li>
<li>Pick a threshold a that matters for your topic (e.g. a "late order" is more than 25 minutes), compute the true proportion p of the dataset; draw one sample of n = 100, build the 95% interval for the proportion, check the large-sample condition and say whether the true p lies inside.</li>
<li>Plan: use s from the sample in item 2 as σ, compute the sample size for a margin of error of the mean ≤ a value E you choose (with units), rounded up; say whether collecting that n is feasible for the real topic.</li>
<li>docs/milestone-6.md (1–2 pages): the table of item 3, the two intervals of items 2 and 4, the plan of item 5, and ONE paragraph answering "is my 95% interval trustworthy, and at what n does the coverage approach 95%?" using the correct interpretation ("out of 100 repetitions about 95 intervals contain μ", never "μ has a 95% probability of lying in this interval").</li>
</ol>
<h3>⭐ Extension (optional)</h3>
<ul><li>Add a coverage column for the z interval (using s in place of σ) next to the t interval: at small n the z interval covers even less.</li><li>Build a bootstrap interval (see the extra-challenge section) for the same n = 40 sample and compare with the t interval.</li></ul>
<h3>🧭 What this milestone means for each suggested topic</h3>
<table><thead><tr><th>Topic</th><th>Interval for the mean</th><th>Interval for a proportion (suggested threshold)</th></tr></thead><tbody>
<tr><td>API response time</td><td>mean in ms; strongly right-skewed, expect under-coverage at small n</td><td>share of requests slower than an SLA threshold (e.g. an old p95)</td></tr>
<tr><td>Exam scores of a class</td><td>mean score; usually near-normal, so coverage is close to 95% even at small n</td><td>share of students who pass (score ≥ 5)</td></tr>
<tr><td>Room rent / ticket price</td><td>mean price (thousand VND); right-skewed</td><td>share of listings below a price</td></tr>
<tr><td>Video views</td><td>extremely skewed: may need very large n for coverage near 95%</td><td>share of videos above a views threshold</td></tr>
<tr><td>Dormitory electricity</td><td>mean kWh per room-month</td><td>share of rooms above the allowance</td></tr>
<tr><td>Bus waiting time</td><td>mean waiting minutes; close to exponential</td><td>share of waits longer than 10 minutes</td></tr>
<tr><td>Your own topic</td><td>one quantitative variable, N ≥ 200</td><td>one yes/no variable you define</td></tr>
</tbody></table>
<h3>▶️ A runnable example — sample topic "Delivery time of a small bubble-tea shop" (simulated data)</h3>
<p>X = delivery time (minutes) of 400 orders in one month; the program generates right-skewed data itself (this is simulated data; with real data you do not have this step), treats all 400 orders as the "population", and then performs the four steps above. The output is pasted from a real run.</p>
<pre><code class="language-python">import math
import random
from statistics import mean, pstdev, stdev
from tk import *

random.seed(7601)
# Dữ liệu MÔ PHỎNG: thời gian giao (phút) của 400 đơn một quán trà sữa (đề tài mẫu, coi cả tháng là "tổng thể")
orders = [round(12 + random.lognormvariate(2.0, 0.55), 1) for _ in range(400)]
N = len(orders)
mu = mean(orders)
LATE = 25
p_true = sum(1 for v in orders if v &gt; LATE) / N
print("Quán trà sữa (mô phỏng): N =", N, " μ thật =", round(mu, 3), " σ thật =", round(pstdev(orders), 3))
print("tỉ lệ đơn trễ thật (&gt; 25 phút) p =", round(p_true, 4))

def ci_t(sample, conf=0.95):
    n = len(sample)
    t = t_ppf(1 - (1 - conf) / 2, n - 1)
    E = t * stdev(sample) / math.sqrt(n)
    return mean(sample) - E, mean(sample) + E

print("--- Bước 1: MỘT mẫu n = 40, khoảng t 95% ---")
one = random.sample(orders, 40)
lo, hi = ci_t(one)
print("x̄ =", round(mean(one), 3), " s =", round(stdev(one), 3), " khoảng = (", round(lo, 3), ";", round(hi, 3), ")")
print("μ thật nằm trong khoảng?", lo &lt;= mu &lt;= hi)
print("--- Bước 2: lặp 3000 lần, đếm tỉ lệ khoảng 95% chứa μ ---")
M = 3000
print("  n | tỉ lệ chứa μ | độ rộng trung bình")
for n in (5, 15, 30, 60):
    cover = 0
    width = 0
    for _ in range(M):
        a, b = ci_t(random.sample(orders, n))
        cover += a &lt;= mu &lt;= b
        width += b - a
    print(f"{n:3d} | {cover / M:12.4f} | {width / M:10.3f}")
print("--- Bước 3: khoảng cho TỈ LỆ đơn trễ, n = 100, 95% ---")
samp = random.sample(orders, 100)
x = sum(1 for v in samp if v &gt; LATE)
ph = x / 100
E = 1.96 * math.sqrt(ph * (1 - ph) / 100)
print("x =", x, " p̂ =", ph, " khoảng = (", round(ph - E, 4), ";", round(ph + E, 4), ")")
print("điều kiện n·p̂ =", round(100 * ph, 1), ", n(1 - p̂) =", round(100 * (1 - ph), 1))
print("--- Bước 4: cần bao nhiêu đơn để biên sai số trung bình ≤ 1 phút? ---")
s_pilot = stdev(one)
print("lấy s thử từ mẫu 40 làm σ:", round(s_pilot, 3), "→ n =", math.ceil((1.96 * s_pilot / 1) ** 2))</code></pre>
<div class="out">Quán trà sữa (mô phỏng): N = 400  μ thật = 21.059  σ thật = 6.082
tỉ lệ đơn trễ thật (&gt; 25 phút) p = 0.1725
--- Bước 1: MỘT mẫu n = 40, khoảng t 95% ---
x̄ = 22.573  s = 8.144  khoảng = ( 19.968 ; 25.177 )
μ thật nằm trong khoảng? True
--- Bước 2: lặp 3000 lần, đếm tỉ lệ khoảng 95% chứa μ ---
  n | tỉ lệ chứa μ | độ rộng trung bình
  5 |       0.8837 |     12.602
 15 |       0.9083 |      6.223
 30 |       0.9340 |      4.368
 60 |       0.9420 |      3.074
--- Bước 3: khoảng cho TỈ LỆ đơn trễ, n = 100, 95% ---
x = 18  p̂ = 0.18  khoảng = ( 0.1047 ; 0.2553 )
điều kiện n·p̂ = 18.0 , n(1 - p̂) = 82.0
--- Bước 4: cần bao nhiêu đơn để biên sai số trung bình ≤ 1 phút? ---
lấy s thử từ mẫu 40 làm σ: 8.144 → n = 255</div>
<p>Reading the result. (1) The n = 40 sample gives the interval (19.968; 25.177) and the true μ = 21.059 is inside: a lucky outcome of this particular sample. (2) The coverage table is the main finding: if every assumption held, this column would be near 0.95, but at n = 5 it is only 0.8837 and at n = 30 it is 0.9340. The reason: the data are right-skewed (a few very slow orders in the long tail), so x̄ and s are correlated instead of independent as for a normal population; the t interval assumes a normal population. As n grows the CLT makes x̄ closer to normal and the coverage approaches 0.95 (0.9420 at n = 60). The mean width shrinks from 12.602 to 3.074: the precision that more data "buys". (3) The proportion interval (0.1047; 0.2553) contains the true p, 0.1725. (4) The pilot sample has s = 8.144, so n = 255 orders are needed for E ≤ 1 minute at 95%.</p>
<div class="callout ok"><p><strong>🎯 Done when</strong></p><ul><li>The coverage table has at least three sizes n (one small, one ≥ 30), each row showing the share containing μ and the mean width.</li><li>You explain in one sentence why coverage at small n may be below 0.95 for skewed data (or why it is close to 0.95 if the data are near-normal).</li><li>You have two intervals for ONE real sample (mean and proportion), each with a conclusion that interprets it correctly.</li><li>You have a planned n together with a sentence on whether it is feasible.</li></ul></div>
<h3>📤 Submit</h3>
<ul><li>the repository link + commit/tag of this milestone (with the Python file and docs/milestone-6.md)</li><li>a screenshot (or pasted text) of the coverage table and the two confidence intervals for the real sample</li></ul>
<p>Paste the repository link (and the commit or tag that completes the milestone) into the submission box below the lesson, tick the "Done when" items, then mark the milestone as finished.</p>

<h3>✅ Reference solutions (read only after you have tried)</h3>
<p>Each solution follows the six steps of section 0; results in bold; right after it a program checks the numbers with real output. Critical values are the ones written in the problem. If your hand result differs from Python in the last digit, it is usually intermediate rounding.</p>

<h3>Solution to Exercise 1</h3>
<p><strong>Recognise:</strong> the problem gives "σ = 0.8 hours" (known) → use z; "two-sided" → both tails, α/2 each.<br>
Standard error: σ/√n = 0.8 / √16 = 0.8 / 4 = 0.2<br>
(1) 95%: E = z<sub>0.025</sub> × 0.2 = 1.96 × 0.2 = 0.392; interval = 7.35 ± 0.392 = <strong>(6.958; 7.742) hours</strong><br>
(2) 99%: E = z<sub>0.005</sub> × 0.2 = 2.576 × 0.2 = 0.5152; interval = 7.35 ± 0.5152 = <strong>(6.8348; 7.8652) hours</strong><br>
(3) Widths 2E: 0.784 and 1.0304; ratio = 2.576 / 1.96 = <strong>1.3143</strong>. The ratio depends only on the two z values because σ/√n is in both and cancels: more confidence (99% rather than 95%) costs an interval about 31% wider.<br>
<strong>Conclusion:</strong> with 95% confidence, the mean battery life is between about 6.96 and 7.74 hours.</p>
<pre><code class="language-python">import math

# Bài 1: σ đã biết. n = 16, x̄ = 7.35 giờ, σ = 0.8 giờ
n, xbar, sigma = 16, 7.35, 0.8
se = sigma / math.sqrt(n)
print("σ/√n =", sigma, "/", round(math.sqrt(n), 1), "=", round(se, 4))
for conf, z in ((0.95, 1.96), (0.99, 2.576)):
    E = z * se
    print(f"{int(conf * 100)}%: E = {z} × {round(se, 4)} = {E:.4f}; khoảng = ({xbar - E:.4f}; {xbar + E:.4f}); độ rộng = {2 * E:.4f}")
print("tỉ số hai độ rộng = 2.576 / 1.96 =", round(2.576 / 1.96, 4))</code></pre>
<div class="out">σ/√n = 0.8 / 4.0 = 0.2
95%: E = 1.96 × 0.2 = 0.3920; khoảng = (6.9580; 7.7420); độ rộng = 0.7840
99%: E = 2.576 × 0.2 = 0.5152; khoảng = (6.8348; 7.8652); độ rộng = 1.0304
tỉ số hai độ rộng = 2.576 / 1.96 = 1.3143</div>

<h3>Solution to Exercise 2</h3>
<p><strong>Recognise:</strong> "how many … E = 3" → sample size, σ known: n = (z<sub>α/2</sub> σ / E)².<br>
(1) 95%: n = (1.96 × 15 / 3)² = 9.8² = 96.04 → round UP = <strong>97</strong><br>
(2) 99%: n = (2.576 × 15 / 3)² = 12.88² = 165.8944 → <strong>166</strong><br>
(3) E = 1.5: n = (1.96 × 15 / 1.5)² = 19.6² = 384.16 → <strong>385</strong>, about 4 times as many (385 / 97 ≈ 3.97) because n is proportional to 1/E²: halve E and n grows four-fold.<br>
(4) n = 96: E = 1.96 × 15 / √96 = 29.4 / 9.798 = <strong>3.0006 &gt; 3</strong>: it does NOT meet the requirement. Rounding down pushes the margin of error above the limit; only n = 97 gives E = 2.9851 ≤ 3.</p>
<pre><code class="language-python">import math

# Bài 2: cỡ mẫu, σ = 15 ms đã biết
sigma = 15
def n_can(z, E):
    return (z * sigma / E) ** 2

for conf, z, E in (("95%", 1.96, 3), ("99%", 2.576, 3), ("95%", 1.96, 1.5)):
    raw = n_can(z, E)
    print(f"{conf}, E = {E}: n = ({z} × {sigma} / {E})² = {raw:.4f} → làm tròn LÊN = {math.ceil(raw)}")
print("--- thử làm tròn xuống thì sao (95%, E = 3) ---")
for n in (96, 97):
    print(f"n = {n}: biên sai số thật = 1.96 × 15 / √{n} = {1.96 * sigma / math.sqrt(n):.4f}")</code></pre>
<div class="out">95%, E = 3: n = (1.96 × 15 / 3)² = 96.0400 → làm tròn LÊN = 97
99%, E = 3: n = (2.576 × 15 / 3)² = 165.8944 → làm tròn LÊN = 166
95%, E = 1.5: n = (1.96 × 15 / 1.5)² = 384.1600 → làm tròn LÊN = 385
--- thử làm tròn xuống thì sao (95%, E = 3) ---
n = 96: biên sai số thật = 1.96 × 15 / √96 = 3.0006
n = 97: biên sai số thật = 1.96 × 15 / √97 = 2.9851</div>

<h3>Solution to Exercise 3</h3>
<p><strong>Recognise:</strong> "at least" and "lower bound" → one-sided; σ known → z<sub>α</sub> with α = 0.05.<br>
σ/√n = 60 / √25 = 60 / 5 = 12<br>
(1) l = x̄ − z<sub>0.05</sub> × 12 = 1523 − 1.645 × 12 = 1523 − 19.74 = <strong>1503.26 N</strong>; we say "μ ≥ 1503.26 N" with 95% confidence.<br>
(2) E = 1.96 × 12 = 23.52; interval = <strong>(1499.48; 1546.52)</strong>; 1500 IS inside.<br>
(3) There is no contradiction because they answer different questions. The one-sided 95% lower bound puts all of α = 0.05 in ONE tail, so it uses 1.645 and is tighter: it equals the lower end of the two-sided 90% interval (1503.26). The two-sided 95% interval splits α into two tails of 0.025, uses 1.96, and its lower end is lower (1499.48). The promise "at least 1500" is a ONE-sided statement, so the one-sided lower bound is the right tool: at the 95% level we believe μ ≥ 1503.26 &gt; 1500.<br>
<strong>Conclusion:</strong> with these data, the promise "mean at least 1500 N" is supported at the 95% (one-sided) level.</p>
<pre><code class="language-python">import math

# Bài 3: cận một phía. n = 25, x̄ = 1523 N, σ = 60 N
n, xbar, sigma = 25, 1523, 60
se = sigma / math.sqrt(n)
print("σ/√n =", se)
l = xbar - 1.645 * se
print("cận dưới 95% (z_0.05 = 1.645): l =", xbar, "-", round(1.645 * se, 3), "=", round(l, 3))
E1 = 1.96 * se
print("khoảng HAI phía 95%: E =", round(E1, 3), "→ (", round(xbar - E1, 3), ";", round(xbar + E1, 3), ")")
l90 = xbar - 1.645 * se
print("khoảng HAI phía 90% có đầu dưới:", round(l90, 3), "(trùng cận dưới một phía 95%)")
print("giá trị 1500 nằm trong khoảng hai phía 95%?", xbar - E1 &lt;= 1500 &lt;= xbar + E1)
print("giá trị 1500 nhỏ hơn cận dưới một phía 95%?", 1500 &lt; l)</code></pre>
<div class="out">σ/√n = 12.0
cận dưới 95% (z_0.05 = 1.645): l = 1523 - 19.74 = 1503.26
khoảng HAI phía 95%: E = 23.52 → ( 1499.48 ; 1546.52 )
khoảng HAI phía 90% có đầu dưới: 1503.26 (trùng cận dưới một phía 95%)
giá trị 1500 nằm trong khoảng hai phía 95%? True
giá trị 1500 nhỏ hơn cận dưới một phía 95%? True</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — switching to two-sided "to be safe".</strong> One-sided and two-sided answer different questions; if the problem says "at least / lower bound" use z<sub>α</sub>. A two-sided interval gives a lower end that is too low (1499.48) and you would conclude the opposite. Conversely, if the problem says "two-sided", using z<sub>α</sub> is also wrong.</p></div>

<h3>Solution to Exercise 4</h3>
<p><strong>Recognise:</strong> "assume normally distributed", raw data only (no σ) → t, ν = n − 1 = 11.<br>
(1) Σx = 2611 → x̄ = 2611 / 12 = 217.5833. Σ(x − x̄)² = 2078.9167 → s² = 2078.9167 / 11 = 188.9924 → <strong>s = 13.7475</strong> (divide by n − 1).<br>
(2) Standard error = s/√n = 13.74745 / 3.46410 = 3.9685. E = t<sub>0.025,11</sub> × 3.9685 = 2.201 × 3.9685 ≈ 8.735 (Python prints 8.7348; the last digit differs by intermediate rounding). Interval = 217.5833 ± 8.7348 = <strong>(208.85; 226.32) ms</strong>.<br>
(3) With z = 1.96: E = 1.96 × 3.9685 = 7.7784 → (209.80; 225.36), about 11% narrower. Wrong because s is only an estimate of σ from 12 points and carries extra uncertainty; t is larger than z to pay for it. Using z gives an over-confident interval whose real confidence is below 95%.<br>
<strong>Conclusion:</strong> with 95% confidence, the mean response time lies between 208.85 and 226.32 ms.</p>
<pre><code class="language-python">import math
from statistics import mean, stdev
from tk import *

# Bài 4: 12 thời gian phản hồi (ms), σ chưa biết
data = [212, 198, 225, 240, 205, 219, 231, 208, 215, 222, 200, 236]
n = len(data)
xbar = mean(data)
s = stdev(data)                      # chia n - 1
print("n =", n, " x̄ =", round(xbar, 4), " s =", round(s, 4))
t = round(t_ppf(0.975, n - 1), 3)
print("t_0.025,", n - 1, "=", t)
se = s / math.sqrt(n)
E = t * se
print("s/√n =", round(se, 4), " E =", round(E, 4))
print("khoảng t 95%: (", round(xbar - E, 2), ";", round(xbar + E, 2), ")")
Ez = 1.96 * se
print("nếu dùng z = 1.96 (sai): E =", round(Ez, 4), "→ (", round(xbar - Ez, 2), ";", round(xbar + Ez, 2), ")")
print("nếu tra nhầm ν = n = 12: t =", round(t_ppf(0.975, 12), 3))</code></pre>
<div class="out">n = 12  x̄ = 217.5833  s = 13.7475
t_0.025, 11 = 2.201
s/√n = 3.9685  E = 8.7348
khoảng t 95%: ( 208.85 ; 226.32 )
nếu dùng z = 1.96 (sai): E = 7.7784 → ( 209.8 ; 225.36 )
nếu tra nhầm ν = n = 12: t = 2.179</div>

<h3>Solution to Exercise 5</h3>
<p>(1) (a) σ unknown, small n: t<sub>0.025,8</sub> = <strong>2.306</strong> (ν = 9 − 1 = 8). (b) n = 100, the problem prints only a z table: use z<sub>0.025</sub> = <strong>1.96</strong> (more exactly t<sub>0.025,99</sub> = 1.984; the two are close, and if the problem gives only z, use z). (c) σ known: z<sub>0.025</sub> = <strong>1.96</strong>. (d) 90% → α = 0.10, α/2 = 0.05; ν = 19: t<sub>0.05,19</sub> = <strong>1.729</strong>.<br>
(2) x̄ = (1.82 + 2.46) / 2 = <strong>2.14</strong>; E = (2.46 − 1.82) / 2 = <strong>0.32</strong> (width 0.64).<br>
(3) 2.0 lies inside (1.82; 2.46), so 2.0 is a "believable" value: you can NOT conclude that μ differs from 2.0. 2.6 lies outside the interval, so at 95% confidence you can say μ differs from 2.6 (specifically, is less than 2.6). This is exactly the idea of the two-sided test that Chapter 8 will make formal (see <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-2-nen-kiem-dinh">lesson 8.2</a>).<br>
(4) The answer is <strong>(C)</strong>. (A) is wrong because μ is an unknown constant, not something that "lies in the interval with probability 95%": the randomness is in the interval. (B) is wrong because the interval is about the mean μ, not about individual page loads.</p>
<pre><code class="language-python">import math
from tk import *

# Bài 5: chọn z hay t, và đọc một khoảng cho sẵn
print("(a) n = 9, tổng thể chuẩn, σ chưa biết: t_0.025,8 =", round(t_ppf(0.975, 8), 3))
print("(b) n = 100, σ chưa biết (đề chỉ cho z): z_0.025 =", round(z_ppf(0.975), 3), "; chính xác hơn t_0.025,99 =", round(t_ppf(0.975, 99), 3))
print("(c) n = 15, tổng thể chuẩn, σ đã biết: z_0.025 =", round(z_ppf(0.975), 3))
print("(d) 90%, n = 20, σ chưa biết: t_0.05,19 =", round(t_ppf(0.95, 19), 3))
print("--- đọc khoảng 95% cho thời gian tải trang (1.82; 2.46) giây ---")
lo, hi = 1.82, 2.46
print("tâm x̄ =", round((lo + hi) / 2, 2), " biên sai số E =", round((hi - lo) / 2, 2), " độ rộng =", round(hi - lo, 2))
print("2.0 nằm trong khoảng?", lo &lt;= 2.0 &lt;= hi)
print("2.6 nằm trong khoảng?", lo &lt;= 2.6 &lt;= hi)</code></pre>
<div class="out">(a) n = 9, tổng thể chuẩn, σ chưa biết: t_0.025,8 = 2.306
(b) n = 100, σ chưa biết (đề chỉ cho z): z_0.025 = 1.96 ; chính xác hơn t_0.025,99 = 1.984
(c) n = 15, tổng thể chuẩn, σ đã biết: z_0.025 = 1.96
(d) 90%, n = 20, σ chưa biết: t_0.05,19 = 1.729
--- đọc khoảng 95% cho thời gian tải trang (1.82; 2.46) giây ---
tâm x̄ = 2.14  biên sai số E = 0.32  độ rộng = 0.64
2.0 nằm trong khoảng? True
2.6 nằm trong khoảng? False</div>

<h3>Solution to Exercise 6</h3>
<p><strong>Recognise:</strong> "252 out of 400" → proportion; large sample → z.<br>
(1) p̂ = 252 / 400 = <strong>0.63</strong>. Condition: n p̂ = 252 ≥ 5 and n(1 − p̂) = 148 ≥ 5: satisfied.<br>
(2) p̂(1 − p̂) = 0.63 × 0.37 = 0.2331; divided by 400 = 0.00058275; square root = 0.02414.<br>
95%: E = 1.96 × 0.02414 = 0.04731 → <strong>(0.5827; 0.6773)</strong>.<br>
90%: E = 1.645 × 0.02414 = 0.03971 → <strong>(0.5903; 0.6697)</strong> (narrower because the confidence is lower).<br>
(3) (a) n = (1.96 / 0.03)² × 0.2331 = 4268.44 × 0.2331 = 994.97 → <strong>995</strong>. (b) n = (1.96 / 0.03)² × 0.25 = 1067.11 → <strong>1068</strong>. Using p = 0.5 is the worst case (p(1 − p) is largest, 0.25), safe but the most expensive; because p̂ = 0.63 is close to 0.5 it saves only 73 people.<br>
<strong>Conclusion:</strong> with 95% confidence, between about 58.3% and 67.7% of the university's students often study in groups over video calls.</p>
<pre><code class="language-python">import math

# Bài 6: tỷ lệ. 252 trong 400 sinh viên
x, n = 252, 400
ph = x / n
print("p̂ =", x, "/", n, "=", ph)
print("điều kiện: n·p̂ =", round(n * ph, 1), ", n(1 - p̂) =", round(n * (1 - ph), 1))
se = math.sqrt(ph * (1 - ph) / n)
E = 1.96 * se
print("√(p̂(1 - p̂)/n) =", round(se, 5), " E95 =", round(E, 5))
print("khoảng 95%: (", round(ph - E, 4), ";", round(ph + E, 4), ")")
E90 = 1.645 * se
print("khoảng 90%: (", round(ph - E90, 4), ";", round(ph + E90, 4), ")")
print("--- chọn cỡ mẫu, E = 0.03, 95% ---")
a = (1.96 / 0.03) ** 2 * ph * (1 - ph)
b = (1.96 / 0.03) ** 2 * 0.25
print("dùng p̂ = 0.63 làm p:", round(a, 3), "→", math.ceil(a))
print("không biết p (p = 0.5):", round(b, 3), "→", math.ceil(b))</code></pre>
<div class="out">p̂ = 252 / 400 = 0.63
điều kiện: n·p̂ = 252.0 , n(1 - p̂) = 148.0
√(p̂(1 - p̂)/n) = 0.02414  E95 = 0.04731
khoảng 95%: ( 0.5827 ; 0.6773 )
khoảng 90%: ( 0.5903 ; 0.6697 )
--- chọn cỡ mẫu, E = 0.03, 95% ---
dùng p̂ = 0.63 làm p: 994.974 → 995
không biết p (p = 0.5): 1067.111 → 1068</div>

<h3>Solution to Exercise 7</h3>
<p>(1) A t interval is always symmetric about x̄: x̄ = (47.2 + 52.8) / 2 = <strong>50</strong>; E = (52.8 − 47.2) / 2 = <strong>2.8</strong>.<br>
(2) E = t<sub>0.025,24</sub> × s / √n ⇒ s = E √n / t = 2.8 × 5 / 2.064 = 14 / 2.064 ≈ <strong>6.7829</strong>.<br>
(3) E<sub>90</sub> = t<sub>0.05,24</sub> × s/√n = 1.711 × 6.7829 / 5 = 2.3211 (shortcut: E × 1.711 / 2.064 = 2.3211). The 90% interval = 50 ± 2.3211 = <strong>(47.68; 52.32)</strong>. It is narrower because the critical value is smaller (1.711 versus 2.064): we trade confidence for precision.<br>
(4) n = 100: E = 1.984 × 6.7829 / 10 = <strong>1.3457</strong>. It falls from 2.8 to 1.35, a factor of about 2.08 rather than 4: n grows 4 times, which gives 1/√4 = 1/2 (a factor of two), and t falls slightly (2.064 → 1.984), adding a factor of 1.04.</p>
<pre><code class="language-python">import math
from tk import *

# Bài 7: suy ngược từ khoảng 95% (47.2; 52.8), n = 25, σ chưa biết
lo, hi, n = 47.2, 52.8, 25
xbar = (lo + hi) / 2
E95 = (hi - lo) / 2
t95 = round(t_ppf(0.975, n - 1), 3)
s = E95 * math.sqrt(n) / t95
print("x̄ =", xbar, " E95 =", round(E95, 4), " t_0.025,24 =", t95)
print("s = E·√n / t =", round(s, 4))
t90 = round(t_ppf(0.95, n - 1), 3)
E90 = t90 * s / math.sqrt(n)
print("t_0.05,24 =", t90, " E90 =", round(E90, 4))
print("khoảng 90%: (", round(xbar - E90, 4), ";", round(xbar + E90, 4), ")")
print("cách tắt: E90 = E95 × t90/t95 =", round(E95 * t90 / t95, 4))
E100 = round(t_ppf(0.975, 99), 3) * s / math.sqrt(100)
print("nếu cùng s nhưng n = 100: E95 =", round(E100, 4), "(t_0.025,99 =", round(t_ppf(0.975, 99), 3), ")")</code></pre>
<div class="out">x̄ = 50.0  E95 = 2.8  t_0.025,24 = 2.064
s = E·√n / t = 6.7829
t_0.05,24 = 1.711  E90 = 2.3211
khoảng 90%: ( 47.6789 ; 52.3211 )
cách tắt: E90 = E95 × t90/t95 = 2.3211
nếu cùng s nhưng n = 100: E95 = 1.3457 (t_0.025,99 = 1.984 )</div>

<h3>Solution to Exercise 8</h3>
<p>(a) <strong>Recognise:</strong> n = 25, only s → t, ν = 24, two-sided. s/√n = 48 / 5 = 9.6; E = 2.064 × 9.6 = 19.8144; interval = 285 ± 19.8144 = <strong>(265.19; 304.81) ms</strong>.<br>
(b) "below 300", "upper confidence bound" → one-sided: u = x̄ + t<sub>0.05,24</sub> × 9.6 = 285 + 1.711 × 9.6 = 285 + 16.4256 = <strong>301.43 ms</strong>. Since 301.43 &gt; 300 we can only say μ ≤ 301.43: <strong>we cannot yet claim</strong> the SLA "mean below 300 ms" is met at 95% (more data are needed).<br>
(c) p̂ = 21 / 250 = 0.084; condition: n p̂ = 21 ≥ 5, n(1 − p̂) = 229 ≥ 5. √(0.084 × 0.916 / 250) = √0.00030778 = 0.017544; E = 1.96 × 0.017544 = 0.03439; interval = <strong>(0.0496; 0.1184)</strong>, i.e. about 5.0% to 11.8% of requests fail.<br>
(d) n = (1.96 × 48 / 5)² = 18.816² = 354.04 → <strong>355</strong>.<br>
(e) (i) p unknown: n = (1.96 / 0.01)² × 0.25 = 196² × 0.25 = 38416 × 0.25 = <strong>9604</strong>. (ii) using p̂ = 0.084: n = 38416 × 0.084 × 0.916 = 38416 × 0.076944 = 2955.88 → <strong>2956</strong>. Preliminary knowledge that p is small cuts n by almost a factor of three compared with p = 0.5.<br>
(f) <strong>Wrong.</strong> μ is a constant (only unknown) and it is the interval that changes from sample to sample; the correct statement is "if we repeated the sampling and built the interval by the same procedure, about 95% of the intervals would contain μ".</p>
<pre><code class="language-python">import math
from tk import *

# Bài 8: API thanh toán
n1, xbar, s = 25, 285, 48
n2, errs = 250, 21
t975 = round(t_ppf(0.975, 24), 3)
t95 = round(t_ppf(0.95, 24), 3)
se = s / math.sqrt(n1)
print("(a) t_0.025,24 =", t975, " s/√n =", round(se, 4), " E =", round(t975 * se, 4))
print("    khoảng 95%: (", round(xbar - t975 * se, 2), ";", round(xbar + t975 * se, 2), ")")
u = xbar + t95 * se
print("(b) t_0.05,24 =", t95, " cận trên 95% u =", round(u, 3), " | u &lt; 300?", u &lt; 300)
ph = errs / n2
se_p = math.sqrt(ph * (1 - ph) / n2)
print("(c) p̂ =", ph, " √(p̂(1 - p̂)/n) =", round(se_p, 5), " E =", round(1.96 * se_p, 5))
print("    khoảng 95%: (", round(ph - 1.96 * se_p, 4), ";", round(ph + 1.96 * se_p, 4), ")")
na = (1.96 * s / 5) ** 2
print("(d) n = (1.96 × 48 / 5)² =", round(na, 3), "→", math.ceil(na))
nb = (1.96 / 0.01) ** 2 * 0.25
nc = (1.96 / 0.01) ** 2 * ph * (1 - ph)
print("(e) p = 0.5:", round(nb, 3), "→", math.ceil(nb), " | dùng p̂ = 0.084:", round(nc, 3), "→", math.ceil(nc))</code></pre>
<div class="out">(a) t_0.025,24 = 2.064  s/√n = 9.6  E = 19.8144
    khoảng 95%: ( 265.19 ; 304.81 )
(b) t_0.05,24 = 1.711  cận trên 95% u = 301.426  | u &lt; 300? False
(c) p̂ = 0.084  √(p̂(1 - p̂)/n) = 0.01754  E = 0.03439
    khoảng 95%: ( 0.0496 ; 0.1184 )
(d) n = (1.96 × 48 / 5)² = 354.042 → 355
(e) p = 0.5: 9604.0 → 9604  | dùng p̂ = 0.084: 2955.881 → 2956</div>

<h3>🐍 Cross-check by Monte Carlo simulation</h3>
<p>A correct formula must also survive counting. The program below creates 20000 samples from a normal population μ = 50, σ = 10 and builds 95% intervals in three ways: (1) z with the true σ (correct when σ is known), (2) z with σ replaced by s (wrong), (3) t with s (correct). We count how many intervals contain μ = 50. We hope all three are near 0.95 — but only the two correct ways achieve it. Run with <code>python3 simulate.py</code> (Mac) or <code>py simulate.py</code> (Windows); the seed makes the output exactly the one below.</p>
<pre><code class="language-python">import math
import random
from statistics import mean, stdev
from tk import *

random.seed(2907)
mu, sigma = 50, 10
M = 20000
print("Tổng thể chuẩn μ =", mu, ", σ =", sigma, ". Mỗi dòng: ", M, "mẫu, khoảng 95% dựng bằng ba cách.")
print("  n | z với σ thật | z với s (sai) | t với s (đúng)")
for n in (5, 10, 30):
    tcrit = t_ppf(0.975, n - 1)
    c1 = c2 = c3 = 0
    for _ in range(M):
        xs = [random.gauss(mu, sigma) for _ in range(n)]
        xb, s = mean(xs), stdev(xs)
        c1 += abs(xb - mu) &lt;= 1.96 * sigma / math.sqrt(n)
        c2 += abs(xb - mu) &lt;= 1.96 * s / math.sqrt(n)
        c3 += abs(xb - mu) &lt;= tcrit * s / math.sqrt(n)
    print(f"{n:3d} | {c1 / M:12.4f} | {c2 / M:13.4f} | {c3 / M:14.4f}")
print("--- 20 khoảng 95% đầu tiên khi n = 10 (σ chưa biết, dùng t) ---")
tcrit = t_ppf(0.975, 9)
miss = 0
for k in range(1, 21):
    xs = [random.gauss(mu, sigma) for _ in range(10)]
    E = tcrit * stdev(xs) / math.sqrt(10)
    a, b = mean(xs) - E, mean(xs) + E
    ok = a &lt;= mu &lt;= b
    miss += not ok
    print(f"{k:2d}: ({a:6.2f}; {b:6.2f}) {'chứa μ' if ok else 'TRƯỢT μ'}")
print("số khoảng trượt:", miss, "trên 20")</code></pre>
<div class="out">Tổng thể chuẩn μ = 50 , σ = 10 . Mỗi dòng:  20000 mẫu, khoảng 95% dựng bằng ba cách.
  n | z với σ thật | z với s (sai) | t với s (đúng)
  5 |       0.9493 |        0.8789 |         0.9517
 10 |       0.9494 |        0.9182 |         0.9516
 30 |       0.9502 |        0.9406 |         0.9511
--- 20 khoảng 95% đầu tiên khi n = 10 (σ chưa biết, dùng t) ---
 1: ( 44.35;  57.85) chứa μ
 2: ( 41.40;  55.12) chứa μ
 3: ( 44.15;  61.19) chứa μ
 4: ( 44.74;  56.43) chứa μ
 5: ( 42.42;  53.35) chứa μ
 6: ( 40.84;  55.26) chứa μ
 7: ( 43.04;  58.43) chứa μ
 8: ( 44.34;  60.95) chứa μ
 9: ( 49.20;  59.84) chứa μ
10: ( 51.65;  61.13) TRƯỢT μ
11: ( 45.00;  56.41) chứa μ
12: ( 46.27;  59.03) chứa μ
13: ( 45.55;  62.50) chứa μ
14: ( 42.76;  56.65) chứa μ
15: ( 50.53;  64.10) TRƯỢT μ
16: ( 40.94;  51.05) chứa μ
17: ( 43.62;  51.56) chứa μ
18: ( 45.78;  64.05) chứa μ
19: ( 43.43;  55.33) chứa μ
20: ( 39.63;  57.42) chứa μ
số khoảng trượt: 2 trên 20</div>
<p>Reading the result: (1) The column "z with the true σ" is always about 0.949–0.950, exactly 95% at every n: the z interval is right when σ is known. (2) The column "z with s" is only 0.8789 at n = 5, 0.9182 at n = 10 and 0.9406 at n = 30: replacing σ by s but still using z gives coverage far BELOW the "95%" you claim; this is why the t distribution exists. (3) The column "t with s" is about 0.951–0.952 at every n: t "gives back" the true 95%. (4) Among the 20 intervals below, two miss μ, i.e. 2/20 = 10% miss, fluctuating around 5%. Any single interval may miss; 95% is a long-run proportion of the procedure, NOT the probability of one particular interval after it has been computed.</p>

<h3>🚀 Extra challenge</h3>
<p>Here are 15 delivery times (minutes), right-skewed, including one value 31.5 for an "exceptionally slow order". The t interval assumes a normal population, but the data are clearly not normal. A formula-free alternative is the <strong>bootstrap</strong> (resampling with replacement from the data itself): redraw 15 values, compute the mean, repeat 10000 times, then take the 2.5% and 97.5% percentiles of those means as the interval. The program below does both and also shows how far one odd value drags x̄. The bootstrap part is beyond the textbook, only for extension (not examined).</p>
<pre><code class="language-python">import math
import random
from statistics import mean, stdev
from tk import *

random.seed(414)
# 15 thời gian giao đơn (phút), lệch phải
x = [14.2, 15.8, 13.1, 16.5, 18.0, 14.9, 15.2, 22.7, 13.8, 17.1, 14.4, 16.0, 31.5, 15.5, 14.7]
n = len(x)
t = t_ppf(0.975, n - 1)
E = t * stdev(x) / math.sqrt(n)
print("n =", n, " x̄ =", round(mean(x), 3), " s =", round(stdev(x), 3))
print("khoảng t 95%: (", round(mean(x) - E, 3), ";", round(mean(x) + E, 3), ")")
B = 10000
boots = sorted(mean(random.choices(x, k=n)) for _ in range(B))
print("bootstrap 95% (phân vị 2.5% và 97.5% của", B, "trung bình lấy lại):")
print("(", round(boots[int(0.025 * B)], 3), ";", round(boots[int(0.975 * B) - 1], 3), ")")
print("không có giá trị 31.5: x̄ =", round(mean([v for v in x if v != 31.5]), 3))</code></pre>
<div class="out">n = 15  x̄ = 16.893  s = 4.641
khoảng t 95%: ( 14.323 ; 19.463 )
bootstrap 95% (phân vị 2.5% và 97.5% của 10000 trung bình lấy lại):
( 15.04 ; 19.44 )
không có giá trị 31.5: x̄ = 15.85</div>
<p>The two intervals are similar in centre, but the bootstrap one (15.04; 19.44) is narrower and shifted compared with the t interval (14.32; 19.46): it "sees" that the data have a long right tail, so the lower end cannot go as low as 14.3. Dropping only the value 31.5 moves x̄ from 16.893 to 15.850, so one observation shifts the mean by more than a minute: with a small, skewed sample the t interval must be read with care. To learn the bootstrap properly: <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-3-bootstrap">Statistics &amp; Data Science lesson 4.3</a>.</p>

<h3>🎯 From exercises to the exam room</h3>
<p><strong>(a) The question types on this chapter in real PT/FE papers.</strong> (1) A two-sided interval for the mean when σ is known, given raw data: you must compute x̄ yourself before adding and subtracting E. (2) A t interval when only x̄, s, n are given (the problem prints t<sub>α,ν</sub> rounded to 2–3 decimals). (3) "Which critical value / percentage point": choose z or t, tail α or α/2, ν = n − 1. (4) An interval for a proportion from "x out of n", with an unusual confidence level such as 98% or 90%. (5) Sample size for a mean or proportion ("how large must the sample be", "will not differ … by more than"). (6) A question about the width of the interval instead of its ends. (7) Reading a given interval and judging a value ("is it reasonable to conclude…", "do you believe…"), or recognising the correct interpretation of the confidence level. The distractor options are usually the answers of: using z instead of t, using α instead of α/2, forgetting √n, forgetting the square, rounding down, reading E as the whole width.</p>
<p><strong>(b) Six exam-style questions</strong> (numbers differ from real exams; every answer is checked by the program below). Work by hand first, then run it.</p>
<p><strong>Question 1.</strong> The population standard deviation is σ = 2.5, a sample of n = 25 has x̄ = 48.6. A two-sided 99% confidence interval for μ is? (Let z<sub>0.01</sub> = 2.326, z<sub>0.005</sub> = 2.576)<br>A. (47.437; 49.763) &nbsp; B. (47.312; 49.888) &nbsp; C. (42.160; 55.040) &nbsp; D. (47.620; 49.580)<br><strong>Answer: B.</strong> σ known → z, two-sided → z<sub>0.005</sub>: E = 2.576 × 2.5 / 5 = 1.288 → (47.312; 49.888). A uses z<sub>0.01</sub> (α confused with α/2; that is really a 98% interval); C forgets to divide by √n (E = 2.576 × 2.5 = 6.44); D uses the 1.96 of 95%.</p>
<p><strong>Question 2.</strong> A sample of n = 16 from a normal population has x̄ = 52, s = 6. A two-sided 95% confidence interval for μ is? (Let z<sub>0.025</sub> = 1.96, t<sub>0.025,15</sub> = 2.131, t<sub>0.05,15</sub> = 1.753)<br>A. (49.06; 54.94) &nbsp; B. (49.37; 54.63) &nbsp; C. (51.20; 52.80) &nbsp; D. (48.80; 55.20)<br><strong>Answer: D.</strong> σ unknown → t, ν = 15, two-sided: E = 2.131 × 6 / 4 = 3.1965 → (48.80; 55.20). A uses z (too narrow); B uses t<sub>0.05,15</sub> (α confused with α/2); C divides by n instead of √n.</p>
<p><strong>Question 3.</strong> σ = 8 is known. What is the smallest sample size to estimate μ with margin of error at most 2 at 95% confidence (z<sub>0.025</sub> = 1.96)?<br>A. 8 &nbsp; B. 61 &nbsp; C. 62 &nbsp; D. 246<br><strong>Answer: C.</strong> n = (1.96 × 8 / 2)² = 7.84² = 61.4656 → round UP = 62. A forgets the square (7.84 → 8); B rounds down (E then exceeds 2); D reads 2 as the width (E = 1 → 245.86 → 246).</p>
<p><strong>Question 4.</strong> In a survey of 400 people, 150 chose option X. A 90% confidence interval for the proportion p (Let z<sub>0.05</sub> = 1.645, z<sub>0.025</sub> = 1.96, z<sub>0.10</sub> = 1.282) is?<br>A. (0.335; 0.415) &nbsp; B. (0.328; 0.422) &nbsp; C. (0.334; 0.416) &nbsp; D. (0.344; 0.406)<br><strong>Answer: A.</strong> p̂ = 0.375, √(0.375 × 0.625 / 400) = 0.02421, E = 1.645 × 0.02421 = 0.0398 → (0.335; 0.415). B uses the 1.96 of 95%; C replaces p̂ by 0.5 under the root; D uses z<sub>0.10</sub> = 1.282 ("90% so α = 0.10"): the classic trap, since two-sided needs z<sub>0.05</sub>.</p>
<p><strong>Question 5.</strong> We want to estimate an unknown proportion with error at most 0.05 at 95% confidence (z<sub>0.025</sub> = 1.96, z<sub>0.05</sub> = 1.645). The smallest sample size is?<br>A. 271 &nbsp; B. 385 &nbsp; C. 384 &nbsp; D. 1537<br><strong>Answer: B.</strong> p unknown → p = 0.5: n = (1.96 / 0.05)² × 0.25 = 384.16 → 385. A uses z<sub>0.05</sub> (270.60 → 271); C rounds down; D reads 0.05 as the width (E = 0.025 → 1536.64 → 1537).</p>
<p><strong>Question 6.</strong> A 95% confidence interval for μ is (12.4; 15.6). Which statement is CORRECT?<br>A. There is a 95% probability that μ lies in (12.4; 15.6). &nbsp; B. 95% of the observations lie in (12.4; 15.6). &nbsp; C. If we repeated the sampling many times and built an interval the same way each time, about 95% of the intervals would contain μ. &nbsp; D. The sample mean has a 95% chance of being 14.0.<br><strong>Answer: C.</strong> The confidence level is a property of the repeated procedure. A is the most tempting but wrong: once the interval is computed, μ is either inside or not, there is no "probability" left; B confuses an interval for μ with an interval holding the data; D confuses x̄ (already known, 14.0, the middle of the interval) with the parameter.</p>
<pre><code class="language-python">import math
from tk import *

def rng(c, E):
    return f"({c - E:.3f}; {c + E:.3f})"

print("Câu 1: σ = 2.5, n = 25, x̄ = 48.6, 99%, z_0.005 = 2.576")
print("  đúng      :", rng(48.6, 2.576 * 2.5 / 5), " E =", round(2.576 * 2.5 / 5, 4))
print("  z_0.01    :", rng(48.6, 2.326 * 2.5 / 5))
print("  quên √n   :", rng(48.6, 2.576 * 2.5))
print("  z = 1.96  :", rng(48.6, 1.96 * 2.5 / 5))
t = round(t_ppf(0.975, 15), 3)
print("Câu 2: n = 16, x̄ = 52, s = 6, 95%, t_0.025,15 =", t)
print("  đúng      :", rng(52, t * 6 / 4), " E =", round(t * 6 / 4, 4))
print("  z = 1.96  :", rng(52, 1.96 * 6 / 4))
print("  t_0.05,15 =", round(t_ppf(0.95, 15), 3), ":", rng(52, round(t_ppf(0.95, 15), 3) * 6 / 4))
print("  chia n    :", rng(52, t * 6 / 16))
print("Câu 3: σ = 8, E = 2, 95%")
raw = (1.96 * 8 / 2) ** 2
print("  đúng      : n =", round(raw, 4), "→", math.ceil(raw))
print("  không bình phương:", 1.96 * 8 / 2, "→", math.ceil(1.96 * 8 / 2))
print("  làm tròn xuống:", math.floor(raw))
print("  E hiểu là độ rộng (E = 1):", round((1.96 * 8 / 1) ** 2, 4), "→", math.ceil((1.96 * 8 / 1) ** 2))
print("Câu 4: 150 trên 400, 90%, z_0.05 = 1.645")
ph = 150 / 400
se = math.sqrt(ph * (1 - ph) / 400)
print("  p̂ =", ph, " √(p̂(1 - p̂)/n) =", round(se, 5))
print("  đúng      :", rng(ph, 1.645 * se), " E =", round(1.645 * se, 5))
print("  z = 1.96  :", rng(ph, 1.96 * se))
print("  p = 0.5 trong căn:", rng(ph, 1.645 * math.sqrt(0.25 / 400)))
print("  z_0.10 = 1.282:", rng(ph, 1.282 * se))
print("Câu 5: p chưa biết, E = 0.05, 95%")
raw = (1.96 / 0.05) ** 2 * 0.25
print("  đúng      : n =", round(raw, 4), "→", math.ceil(raw))
print("  làm tròn xuống:", math.floor(raw))
raw2 = (1.96 / 0.025) ** 2 * 0.25
print("  E hiểu là độ rộng (E = 0.025):", round(raw2, 4), "→", math.ceil(raw2))
raw3 = (1.645 / 0.05) ** 2 * 0.25
print("  z = 1.645 :", round(raw3, 4), "→", math.ceil(raw3))
print("Câu 6: khái niệm — đáp án là phát biểu về quy trình lặp lại (95% các khoảng dựng cùng cách chứa μ)")</code></pre>
<div class="out">Câu 1: σ = 2.5, n = 25, x̄ = 48.6, 99%, z_0.005 = 2.576
  đúng      : (47.312; 49.888)  E = 1.288
  z_0.01    : (47.437; 49.763)
  quên √n   : (42.160; 55.040)
  z = 1.96  : (47.620; 49.580)
Câu 2: n = 16, x̄ = 52, s = 6, 95%, t_0.025,15 = 2.131
  đúng      : (48.803; 55.197)  E = 3.1965
  z = 1.96  : (49.060; 54.940)
  t_0.05,15 = 1.753 : (49.370; 54.630)
  chia n    : (51.201; 52.799)
Câu 3: σ = 8, E = 2, 95%
  đúng      : n = 61.4656 → 62
  không bình phương: 7.84 → 8
  làm tròn xuống: 61
  E hiểu là độ rộng (E = 1): 245.8624 → 246
Câu 4: 150 trên 400, 90%, z_0.05 = 1.645
  p̂ = 0.375  √(p̂(1 - p̂)/n) = 0.02421
  đúng      : (0.335; 0.415)  E = 0.03982
  z = 1.96  : (0.328; 0.422)
  p = 0.5 trong căn: (0.334; 0.416)
  z_0.10 = 1.282: (0.344; 0.406)
Câu 5: p chưa biết, E = 0.05, 95%
  đúng      : n = 384.16 → 385
  làm tròn xuống: 384
  E hiểu là độ rộng (E = 0.025): 1536.64 → 1537
  z = 1.645 : 270.6025 → 271
Câu 6: khái niệm — đáp án là phát biểu về quy trình lặp lại (95% các khoảng dựng cùng cách chứa μ)</div>
<p><strong>(c) Quick tricks and self-checks.</strong> The interval is always symmetric about x̄ or p̂, so a non-symmetric option is wrong at once. Higher confidence or smaller n gives a wider interval; if your 90% interval is wider than your 95% one you swapped them. A t interval is always wider than the z interval for the same data. A proportion must lie in [0, 1]. Sample size: halve E → n four-fold; always round UP. Order of magnitude: at 95%, E ≈ 2 × the standard error (since 1.96 ≈ 2) — a mental check of the answer.</p>
<p><strong>(d) Common traps.</strong> Using z<sub>α</sub> instead of z<sub>α/2</sub> for two-sided; reading t with ν = n instead of n − 1; forgetting √n; treating E as the width; forgetting to round up; typing 63 instead of 0.63; interpreting "a 95% probability that μ lies in the interval". Practise more real papers in the <a href="/exam?course=MAS291">MAS291 exam room</a>.</p>

<h3>How it works at a company</h3>
<p>Scenario: before signing an SLA with a customer, the backend team wants to say "the mean latency of the payment endpoint is ... ± ... ms", not just one number. The real workflow: (1) pull n random requests from the logs (Postgres: <code>SELECT AVG(ms), STDDEV_SAMP(ms), COUNT(*) FROM requests</code> on the sample), (2) compute x̄ ± t · s/√n, (3) use the sample-size formula to see how much more log data is needed if the interval is still too wide. Real tools: Excel has <code>CONFIDENCE.T(alpha, stdev, size)</code> (the margin E using t) and <code>CONFIDENCE.NORM</code> (using z); Python uses <code>statistics</code> as in this lesson. The snippet below shows the rule "four times the data, half the margin of error" (made-up numbers):</p>
<pre><code class="language-python">import math

# Cỡ mẫu và biên sai số: gấp bốn lượng log để biên sai số giảm một nửa
s = 48.0   # độ lệch chuẩn thời gian phản hồi API ước từ log cũ (ms, số giả định)
print("  n | biên sai số 95% = 1.96 × s/√n (ms)")
for n in (25, 100, 400, 1600, 6400):
    print(f"{n:5d} | {1.96 * s / math.sqrt(n):8.3f}")
print("--- tỷ lệ lỗi 5xx: p̂ = 0.02, biên sai số 95% theo n ---")
for n in (500, 2000, 8000, 32000):
    print(f"{n:6d} | ±{1.96 * math.sqrt(0.02 * 0.98 / n):.5f}")</code></pre>
<div class="out">  n | biên sai số 95% = 1.96 × s/√n (ms)
   25 |   18.816
  100 |    9.408
  400 |    4.704
 1600 |    2.352
 6400 |    1.176
--- tỷ lệ lỗi 5xx: p̂ = 0.02, biên sai số 95% theo n ---
   500 | ±0.01227
  2000 | ±0.00614
  8000 | ±0.00307
 32000 | ±0.00153</div>
<p>Reading the result: from 25 to 100 to 400 to 1600 requests, the margin of error is 18.816, 9.408, 4.704 and 2.352 ms: each time the data grow four-fold, E halves exactly. A 2% error rate behaves the same: ±0.012 at 500 requests but ±0.003 at 8000. So at work "measure more to be sure" has diminishing returns: four times the cost for twice the precision. One more caution: the interval is valid only if the requests are sampled RANDOMLY and independently; 1000 consecutive requests taken at peak hour give an interval that is "narrow but about the wrong population".</p>
<p>This background is in the Statistics &amp; Data Science course: for a deeper look at what "95%" means and at the bootstrap, see <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-4-khoang-tin-cay">lesson 4.4</a>.</p>

<h3>The interviewer will ask</h3>
<ul>
<li><strong>"Explain a 95% confidence interval to someone who does not know statistics."</strong> — Answer: "If I repeated the sampling and built the interval the same way, about 95 of 100 intervals would contain the true value. For ONE computed interval I cannot state a probability; I trust the procedure." Do not say "a 95% probability that the true value lies in the interval".</li>
<li><strong>"How much more data to halve the margin of error?"</strong> — Answer: "Four times as much, because E is proportional to 1/√n. So more precision is expensive; before collecting data I compute n = (z σ/E)² (σ estimated from old data) to see if it is feasible."</li>
<li><strong>"When do you use t instead of z?"</strong> — Answer: "When σ is unknown and I must use s; t has heavier tails to pay for the uncertainty in s, with n − 1 degrees of freedom; the larger n is the closer t is to z. The population should be roughly normal or n large enough; with heavily skewed data and a small sample I would consider the bootstrap."</li>
</ul>

<h3>★ Advanced / beyond the textbook (not examined)</h3>
<ul>
<li><strong>Coverage does not always match the name:</strong> in Project milestone 6 you saw a "95%" t interval cover less than 95% for skewed data with small n. That is why practitioners use the bootstrap or transform the data (e.g. take logarithms) before building the interval.</li>
<li><strong>An interval for a variance</strong> uses the χ² distribution (Montgomery section 8.3, outside the MAS291 FLM syllabus); and a <strong>prediction interval</strong> for ONE new observation is wider than the interval for the mean (it adds the scatter of a single observation). MAS291 exams do not ask either.</li>
<li><strong>Intervals for a proportion with small n or p near 0 or 1:</strong> the formula p̂ ± z√(p̂(1 − p̂)/n) is inaccurate there; alternative formulas exist (the Wilson and Clopper–Pearson intervals). Beyond the textbook, just to know the names when software shows them.</li>
<li>Confidence intervals and tests are directly linked: a value outside the two-sided 95% interval is rejected at α = 0.05. Chapter 8 will use this.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Scenario: the CI build time of an SWP391 project (made-up numbers): 36 measurements give x̄ = 120 seconds, s = 18 seconds. On paper, build the 95% t interval for the mean (t<sub>0.025,35</sub> = 2.030).</li>
<li>Of 150 builds, 27 fail. Build the 95% interval for the failure proportion (z<sub>0.025</sub> = 1.96).</li>
<li>Take σ ≈ 18: how many measurements are needed for a margin of error of at most 2 seconds for the mean at 95%?</li>
<li>Run the program below and compare each answer.</li>
</ol><p><strong>Done when:</strong> by hand you get E = 6.09 and the interval (113.91; 126.09); p̂ = 0.18, E = 0.0615 and the interval (0.1185; 0.2415); n = 312 (311.17 rounded up) — and you can explain why in part 3 we round UP and do not settle for 311.</p></div>
<pre><code class="language-python">import math
from tk import *

# Thực hành: thời gian build CI (giây), số giả định
n, xbar, s = 36, 120, 18
t = round(t_ppf(0.975, n - 1), 3)
E1 = t * s / math.sqrt(n)
print("t_0.025,35 =", t, " E =", round(E1, 4), " khoảng t 95%: (", round(xbar - E1, 3), ";", round(xbar + E1, 3), ")")
x, m = 27, 150
ph = x / m
se = math.sqrt(ph * (1 - ph) / m)
E2 = 1.96 * se
print("p̂ =", ph, " √(p̂(1 - p̂)/n) =", round(se, 5), " E =", round(E2, 5), " khoảng: (", round(ph - E2, 4), ";", round(ph + E2, 4), ")")
raw = (1.96 * s / 2) ** 2
print("cỡ mẫu để E ≤ 2 giây (σ ≈ 18):", round(raw, 3), "→", math.ceil(raw))</code></pre>
<div class="out">t_0.025,35 = 2.03  E = 6.09  khoảng t 95%: ( 113.91 ; 126.09 )
p̂ = 0.18  √(p̂(1 - p̂)/n) = 0.03137  E = 0.06148  khoảng: ( 0.1185 ; 0.2415 )
cỡ mẫu để E ≤ 2 giây (σ ≈ 18): 311.17 → 312</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">confidence interval, CI</span><span class="v">an interval computed from a sample by a procedure which, repeated many times, captures the true parameter in about 100(1 − α)% of the intervals.</span></div>
<div class="kv"><span class="k">confidence level</span><span class="v">100(1 − α)%, for example 95%; it belongs to the procedure, not to the probability of one computed interval.</span></div>
<div class="kv"><span class="k">margin of error, E</span><span class="v">half the width of the interval: E = critical value × standard error.</span></div>
<div class="kv"><span class="k">critical value</span><span class="v">z<sub>α/2</sub> or t<sub>α/2,n−1</sub>: the point with area α/2 in the right tail.</span></div>
<div class="kv"><span class="k">degrees of freedom, ν</span><span class="v">ν = n − 1 for a one-sample t interval.</span></div>
<div class="kv"><span class="k">one-sided bound</span><span class="v">a lower or an upper bound, using z<sub>α</sub> / t<sub>α,n−1</sub>.</span></div>
<div class="kv"><span class="k">sample size</span><span class="v">n = (z σ / E)² for a mean; n = (z / E)² p(1 − p) for a proportion; round up.</span></div>
<div class="kv"><span class="k">coverage</span><span class="v">the real share of constructed intervals that contain the true parameter; counted by simulation.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Every Chapter 7 problem goes through six steps: which parameter, σ known or not, one or two sides, the right critical value, compute E, self-check and conclude in words.</li>
<li>Three intervals: x̄ ± z<sub>α/2</sub>σ/√n (σ known), x̄ ± t<sub>α/2,n−1</sub>s/√n (σ unknown), p̂ ± z<sub>α/2</sub>√(p̂(1 − p̂)/n) (proportion); the interval is always symmetric about the point estimate.</li>
<li>Sample size n = (zσ/E)² or (z/E)²p(1 − p), always rounded UP; to halve E you must multiply n by four; with p unknown use 0.5.</li>
<li>One-sided uses α, two-sided uses α/2; the one-sided 95% lower bound has the same lower end as the two-sided 90% interval.</li>
<li>"95%" is a property of the repeated procedure; simulation shows that z with s under-covers at small n while t covers exactly 95%.</li>
<li>Project milestone 6: count the coverage on your own dataset and plan the sample size; skewed data with small samples may cover below 95%.</li>
</ul>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Python statistics — official documentation</span><span class="lc-sub">NormalDist, mean, stdev: the functions used to build confidence intervals in this lesson.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Confidence_interval" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Confidence interval — Wikipedia</span><span class="lc-sub">Definition, correct interpretation and common misunderstandings (in English, to get used to exam vocabulary).</span></span>
</a>
<a class="link-card" href="https://openstax.org/details/books/introductory-statistics-2e" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">OpenStax — Introductory Statistics (2e)</span><span class="lc-sub">A free open textbook with a Confidence Intervals chapter and many extra exercises.</span></span>
</a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-4-khoang-tin-cay">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Statistics &amp; Data Science — lesson 4.4: confidence intervals</span><span class="lc-sub">To go deeper: what "95%" means, simulation and the bootstrap.</span></span>
</a>
<a class="link-card" href="/exam?course=MAS291">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">MAS291 exam room</span><span class="lc-sub">Practise real PT/FE papers; pick the questions on confidence intervals and sample size.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 7 · Bài 7.6 · 🧪 Bài tập + 🛠 Mốc dự án 6 · Montgomery mục 8.1, 8.2, 8.4 — FLM buổi 35–40</span>
<h2>Tám bài tập ghép cả chương khoảng tin cậy lại — và mốc dự án 6: đặt khoảng tin cậy lên chính bộ dữ liệu của bạn</h2>
<p class="lead">Ba bài trước cho bạn ba công cụ: khoảng tin cậy cho trung bình khi <strong>biết σ</strong> (bài 7.3), khi <strong>chưa biết σ</strong> dùng phân phối t (bài 7.4), và cho <strong>tỷ lệ</strong> (bài 7.5), kèm công thức chọn cỡ mẫu. Bài này bắt bạn dùng CẢ BA cùng lúc như một đề thật: tám bài tập tăng dần độ khó (có một đề tiếng Anh dài), bảng chấm điểm, lời giải từng bước kèm Python chạy thật — rồi Mốc dự án 6: chính bạn dựng khoảng tin cậy cho bộ dữ liệu Computer Project và <em>đếm</em> xem "95%" có thật sự là 95% không.</p>

<h3>0. Cách làm một bài chương 7 — sáu bước, không bỏ bước nào</h3>
<p>Gần như mọi sai sót ở chương này đến từ việc nhảy vào bấm máy mà chưa trả lời ba câu hỏi: <em>đang ước lượng cái gì? đề cho σ hay chỉ cho s? một phía hay hai phía?</em> Hãy tập làm đủ sáu bước sau, bước nào cũng ghi ra giấy.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tham số nào?</span><span class="lz-d">Ước lượng trung bình μ (đề nói "mean", "average") hay tỷ lệ p (đề nói "proportion", "fraction", "percentage")?</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đề cho gì?</span><span class="lz-d">Biết σ ("σ is known") → z. Chỉ có s ("sample standard deviation") → t với ν = n − 1.</span></div><div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Hai phía hay một phía?</span><span class="lz-d">"two-sided" hay chỉ nói "confidence interval" → hai phía, dùng α/2. "lower/upper bound", "at least", "at most" → một phía, dùng α.</span></div><div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Tra giá trị tới hạn</span><span class="lz-d">Dùng ĐÚNG số đề cho ("Let z<sub>0.025</sub> = 1.960"). Với t nhớ ν = n − 1.</span></div><div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Tính E rồi khoảng</span><span class="lz-d">E = (giá trị tới hạn) × (sai số chuẩn). Giữ 4 chữ số thập phân tới bước cuối rồi mới làm tròn.</span></div><div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Tự kiểm và kết luận</span><span class="lz-d">x̄ (hay p̂) nằm CHÍNH GIỮA; độ rộng = 2E; cùng đơn vị với dữ liệu; p trong [0, 1]; rồi viết kết luận bằng lời.</span></div></div>

<h3>Từ khoá tiếng Anh trong đề — gặp là biết dạng bài</h3>
<table><thead><tr><th>Cụm trong đề (English)</th><th>Nghĩa tiếng Việt</th><th>Báo hiệu điều gì</th></tr></thead><tbody>
<tr><td>confidence interval, 95% CI</td><td>khoảng tin cậy 95%</td><td>x̄ ± E hoặc p̂ ± E; mặc định là hai phía</td></tr>
<tr><td>two-sided</td><td>hai phía</td><td>dùng z<sub>α/2</sub> hoặc t<sub>α/2,n−1</sub> (mỗi đuôi α/2)</td></tr>
<tr><td>lower / upper confidence bound</td><td>cận dưới / cận trên tin cậy</td><td>một phía: dùng z<sub>α</sub> hoặc t<sub>α,n−1</sub>, không chia đôi α</td></tr>
<tr><td>standard deviation σ = … is known / "from previous experience"</td><td>độ lệch chuẩn tổng thể đã biết</td><td>dùng z</td></tr>
<tr><td>sample standard deviation s, assume normally distributed</td><td>độ lệch chuẩn mẫu, giả sử tổng thể chuẩn</td><td>dùng t với n − 1 bậc tự do</td></tr>
<tr><td>margin of error, half-length, half-width, "within … of"</td><td>biên sai số (nửa độ rộng)</td><td>chính là E, KHÔNG phải cả độ rộng</td></tr>
<tr><td>width (length) of the interval</td><td>độ rộng của khoảng</td><td>bằng 2E</td></tr>
<tr><td>how large a sample is needed / how many … must be sampled</td><td>cần cỡ mẫu bao nhiêu</td><td>công thức n; luôn làm tròn LÊN</td></tr>
<tr><td>will not differ … by more than</td><td>không lệch quá</td><td>"quá" nói về E (nửa độ rộng)</td></tr>
<tr><td>proportion, fraction, "x out of n"</td><td>tỷ lệ</td><td>p̂ = x/n, dùng công thức tỷ lệ</td></tr>
<tr><td>is it reasonable to conclude / do you believe</td><td>có hợp lý để kết luận / bạn có tin</td><td>đọc khoảng: giá trị cần so có nằm trong khoảng không</td></tr>
</tbody></table>

<h3>Cây chọn: đề cho gì thì làm gì</h3>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Dữ liệu là đếm "có/không" (tỷ lệ)?</div><div class="lz-nsub">Có → công thức tỷ lệ p̂ ± z<sub>α/2</sub>√(p̂(1 − p̂)/n). Cần n p̂ và n(1 − p̂) đủ lớn (bài 7.5). Không → sang 2.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Đề cho σ (đã biết) hay chỉ cho s?</div><div class="lz-nsub">σ đã biết → z. Chỉ có s → t với ν = n − 1 (tổng thể chuẩn, hoặc n lớn).</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Hỏi khoảng hay hỏi cỡ mẫu?</div><div class="lz-nsub">Hỏi cỡ mẫu → n = (z σ / E)² hoặc n = (z / E)² · p(1 − p), làm tròn LÊN. Hỏi khoảng → x̄ ± E.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Một phía hay hai phía?</div><div class="lz-nsub">Hai phía: dùng α/2. Một phía: dùng α. Đây là chỗ đề hay gài.</div></div></div></div>

<h3>Bảng công thức cả chương — mỗi công thức kèm điều kiện dùng</h3>
<p>Ba công thức khoảng (phần này ứng với Montgomery mục 8.1, 8.2, 8.4 — FLM buổi 35–40). Ký hiệu đọc thành lời: <strong>±</strong> đọc "cộng trừ" (hai đầu của khoảng); <strong>x̄</strong> đọc "x gạch", trung bình mẫu; <strong>p̂</strong> đọc "p mũ", tỷ lệ mẫu; <strong>√</strong> là căn bậc hai; <strong>z<sub>α/2</sub></strong> đọc "z an-pha trên hai", điểm của phân phối chuẩn có diện tích α/2 nằm bên PHẢI nó.</p>
<div class="formula"><span class="lbl">Khoảng tin cậy hai phía cho μ, σ đã biết (z)</span>x̄ ± E, với E = z<sub>α/2</sub> · σ / √n</div>
<div class="formula"><span class="lbl">Khoảng tin cậy hai phía cho μ, σ chưa biết (t)</span>x̄ ± E, với E = t<sub>α/2,n−1</sub> · s / √n</div>
<div class="formula"><span class="lbl">Khoảng tin cậy hai phía cho tỷ lệ p, mẫu lớn</span>p̂ ± E, với E = z<sub>α/2</sub> · √( p̂(1 − p̂) / n ), p̂ = x / n</div>
<div class="formula"><span class="lbl">Cỡ mẫu (luôn làm tròn LÊN)</span>Trung bình: n = ( z<sub>α/2</sub> · σ / E )²<br>Tỷ lệ: n = ( z<sub>α/2</sub> / E )² · p(1 − p), chưa biết p thì dùng p = 0.5</div>
<div class="formula"><span class="lbl">Cận tin cậy một phía (thay α/2 bằng α)</span>cận dưới: x̄ − z<sub>α</sub> · σ/√n (hoặc t<sub>α,n−1</sub> · s/√n) &nbsp;|&nbsp; cận trên: x̄ + (cùng đại lượng)</div>
<div class="kv-grid">
<div class="kv"><span class="k">E (biên sai số, margin of error)</span><span class="v">nửa độ rộng của khoảng; độ rộng cả khoảng là 2E.</span></div>
<div class="kv"><span class="k">σ / √n</span><span class="v">sai số chuẩn của x̄ khi biết σ (bài 6.3, 6.4). Khi chưa biết σ thay bằng s / √n.</span></div>
<div class="kv"><span class="k">ν = n − 1 (đọc "nu")</span><span class="v">bậc tự do của phân phối t; để tra bảng t.</span></div>
<div class="kv"><span class="k">1 − α là độ tin cậy</span><span class="v">95% ứng với α = 0.05; α/2 = 0.025 là diện tích mỗi đuôi.</span></div>
<div class="kv"><span class="k">Điều kiện</span><span class="v">Trung bình: tổng thể chuẩn, hoặc n lớn nhờ CLT (bài 6.4). Tỷ lệ: n p̂ và n(1 − p̂) cùng ≥ 5 (nhiều sách đòi ≥ 10).</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng giá trị tới hạn thuộc ĐÚNG độ tin cậy, và dùng số mà ĐỀ cho.</strong> "Khoảng tin cậy 90%" nghĩa là α = 0.10 và mỗi đuôi 0.05, nên dùng z<sub>0.05</sub> = 1.645 (hai phía), KHÔNG phải z<sub>0.10</sub> = 1.282. Đề thật thường in sẵn "Let z<sub>0.025</sub> = 1.960, z<sub>0.05</sub> = 1.645…": dùng đúng các số đó, đừng dùng số bạn nhớ khác (1.96 so với 1.960 thì không sao, nhưng 1.64 so với 1.645 có thể đổi chữ số cuối của đáp án).</p></div>

<h3>1. Bản đồ: bài tập nào luyện mục nào</h3>
<table><thead><tr><th>Bài</th><th>Chủ đề</th><th>Mục Montgomery</th><th>Xem lại bài</th></tr></thead><tbody>
<tr><td>1</td><td>Khoảng z hai phía, so 95% với 99%</td><td>8.1</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-3-ci-biet-sigma">7.3</a></td></tr>
<tr><td>2</td><td>Chọn cỡ mẫu khi biết σ, làm tròn lên</td><td>8.1</td><td>7.3</td></tr>
<tr><td>3</td><td>Cận một phía và đọc khoảng</td><td>8.1 (khoảng một phía)</td><td>7.3 và <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-khoang-tin-cay-mot-phia">bài 7.2 cũ</a></td></tr>
<tr><td>4</td><td>Khoảng t từ dữ liệu thô</td><td>8.2</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-4-ci-t">7.4</a></td></tr>
<tr><td>5</td><td>Chọn z hay t; đọc và diễn giải một khoảng</td><td>8.1, 8.2</td><td>7.3, 7.4</td></tr>
<tr><td>6</td><td>Khoảng tỷ lệ và cỡ mẫu cho tỷ lệ</td><td>8.4</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-5-ci-ty-le">7.5</a></td></tr>
<tr><td>7</td><td>Suy ngược: từ khoảng 95% ra x̄, s rồi khoảng 90%</td><td>8.2</td><td>7.4</td></tr>
<tr><td>8</td><td>Đề tiếng Anh dài tổng hợp (t, một phía, tỷ lệ, hai loại cỡ mẫu)</td><td>8.1, 8.2, 8.4</td><td>7.3, 7.4, 7.5</td></tr>
</tbody></table>

<h3>2. Mã khởi đầu: bộ đồ nghề dùng cho mọi bài</h3>
<p>Lưu tệp <code>tk.py</code> (thư viện thống kê chuẩn do khoá cung cấp) cùng thư mục với chương trình dưới, đặt tên <code>boDoNghe.py</code>, chạy <code>python3 boDoNghe.py</code> (Mac) hoặc <code>py boDoNghe.py</code> (Windows). Mỗi công thức của chương là một hàm; <code>zc</code> và <code>tc</code> trả giá trị tới hạn làm tròn 3 chữ số như bảng tra. Ba dòng cuối kiểm hàm bằng ba số liệu mẫu để bạn thấy hàm chạy đúng trước khi dùng.</p>
<pre><code class="language-python">import math
from tk import *

# Bộ đồ nghề chương 7: mỗi công thức một hàm. Giá trị tới hạn lấy từ tk.py rồi làm tròn 3 chữ số như bảng tra.
def zc(a):
    return round(z_ppf(1 - a), 3)        # z_a: diện tích a ở đuôi PHẢI

def tc(a, nu):
    return round(t_ppf(1 - a, nu), 3)    # t_{a,nu}

def ci_z(xbar, sigma, n, conf):          # σ đã biết
    E = zc((1 - conf) / 2) * sigma / math.sqrt(n)
    return xbar - E, xbar + E, E

def ci_t(xbar, s, n, conf):              # σ chưa biết, dùng s
    E = tc((1 - conf) / 2, n - 1) * s / math.sqrt(n)
    return xbar - E, xbar + E, E

def ci_p(x, n, conf):                    # tỷ lệ, mẫu lớn
    ph = x / n
    E = zc((1 - conf) / 2) * math.sqrt(ph * (1 - ph) / n)
    return ph - E, ph + E, E

def n_mean(z, sigma, E):                 # cỡ mẫu cho trung bình
    return math.ceil((z * sigma / E) ** 2)

def n_prop(z, E, p=0.5):                 # cỡ mẫu cho tỷ lệ
    return math.ceil((z / E) ** 2 * p * (1 - p))

print("Giá trị tới hạn (làm tròn 3 chữ số):")
print("z_0.05 =", zc(0.05), " z_0.025 =", zc(0.025), " z_0.005 =", zc(0.005))
print("t_0.025,11 =", tc(0.025, 11), " t_0.025,24 =", tc(0.025, 24), " t_0.05,24 =", tc(0.05, 24))
print("--- thử ba hàm trên ba số liệu mẫu ---")
lo, hi, E = ci_z(72.4, 6, 9, 0.95)
print("z-CI: (", round(lo, 2), ",", round(hi, 2), ") E =", round(E, 3))
lo, hi, E = ci_t(52.0, 6.0, 16, 0.95)
print("t-CI: (", round(lo, 2), ",", round(hi, 2), ") E =", round(E, 3))
lo, hi, E = ci_p(84, 240, 0.90)
print("p-CI: (", round(lo, 3), ",", round(hi, 3), ") E =", round(E, 4))
print("n trung bình:", n_mean(1.96, 20, 5), " n tỷ lệ (p = 0.5):", n_prop(1.96, 0.05))</code></pre>
<div class="out">Giá trị tới hạn (làm tròn 3 chữ số):
z_0.05 = 1.645  z_0.025 = 1.96  z_0.005 = 2.576
t_0.025,11 = 2.201  t_0.025,24 = 2.064  t_0.05,24 = 1.711
--- thử ba hàm trên ba số liệu mẫu ---
z-CI: ( 68.48 , 76.32 ) E = 3.92
t-CI: ( 48.8 , 55.2 ) E = 3.196
p-CI: ( 0.299 , 0.401 ) E = 0.0506
n trung bình: 62  n tỷ lệ (p = 0.5): 385</div>
<p>Đọc dòng "t-CI": với n = 16 thì ν = 15, t<sub>0.025,15</sub> = 2.131 lớn hơn z<sub>0.025</sub> = 1.960 nên khoảng t RỘNG hơn khoảng z (E = 3.196 so với 2.940 nếu dùng z). Đây là cái giá của việc phải ước lượng σ bằng s (bài 7.4).</p>

<h3>3. Tám bài tập</h3>
<p>Tự làm trên giấy trước, rồi mới chạy Python. Mỗi bài ghi mục giáo trình và bài cần xem lại. Dùng giá trị tới hạn đề cho hoặc trong bảng ở bước 4.</p>

<h3>Bài 1 — Khoảng z hai phía (Montgomery 8.1 · xem bài 7.3)</h3>
<p>Một hãng laptop biết từ nhiều năm đo kiểm rằng thời lượng pin của một mẫu máy có độ lệch chuẩn <strong>σ = 0.8 giờ</strong> (số ví dụ). Kiểm tra ngẫu nhiên <strong>n = 16</strong> máy được trung bình <strong>x̄ = 7.35 giờ</strong>. Giả sử thời lượng pin có phân phối chuẩn.</p>
<ol><li>Dựng khoảng tin cậy hai phía 95% cho thời lượng pin trung bình μ (dùng z<sub>0.025</sub> = 1.96).</li><li>Dựng khoảng 99% (z<sub>0.005</sub> = 2.576).</li><li>Khoảng nào rộng hơn, rộng gấp mấy lần? Vì sao tỉ số đó không phụ thuộc n, σ?</li></ol>

<h3>Bài 2 — Cỡ mẫu khi biết σ (Montgomery 8.1 · xem bài 7.3)</h3>
<p>Một nhóm backend đo độ trễ của một dịch vụ; từ nhật ký cũ biết độ lệch chuẩn <strong>σ = 15 ms</strong>. Họ muốn ước lượng độ trễ trung bình với biên sai số không quá <strong>E = 3 ms</strong>.</p>
<ol><li>Cần tối thiểu bao nhiêu phép đo để có độ tin cậy 95%?</li><li>Bao nhiêu nếu muốn 99%?</li><li>Nếu muốn biên sai số 1.5 ms (nhỏ một nửa) ở 95% thì n gấp bao nhiêu lần câu 1? Vì sao?</li><li>Một bạn làm tròn 96.04 xuống 96. Biên sai số thật với n = 96 là bao nhiêu, có thoả E ≤ 3 không?</li></ol>

<h3>Bài 3 — Cận một phía và đọc khoảng (Montgomery 8.1 · xem bài 7.3)</h3>
<p>Một nhà cung cấp cáp thép cam kết sức bền kéo đứt trung bình <em>ít nhất</em> 1500 N. Kiểm <strong>n = 25</strong> sợi, được <strong>x̄ = 1523 N</strong>; độ lệch chuẩn tổng thể đã biết <strong>σ = 60 N</strong> (số ví dụ).</p>
<ol><li>Tính cận dưới tin cậy một phía 95% cho μ (z<sub>0.05</sub> = 1.645).</li><li>Tính khoảng hai phía 95% (z<sub>0.025</sub> = 1.96). Giá trị 1500 có nằm trong khoảng này không?</li><li>Hai kết quả có vẻ "mâu thuẫn": khoảng hai phía chứa 1500 nhưng cận dưới một phía lại lớn hơn 1500. Giải thích vì sao KHÔNG mâu thuẫn.</li></ol>

<h3>Bài 4 — Khoảng t từ dữ liệu thô (Montgomery 8.2 · xem bài 7.4)</h3>
<p>Đo thời gian phản hồi (ms) của một API trên 12 yêu cầu ngẫu nhiên: 212, 198, 225, 240, 205, 219, 231, 208, 215, 222, 200, 236. Giả sử thời gian phản hồi có phân phối chuẩn, σ chưa biết.</p>
<ol><li>Tính x̄ và s (chia n − 1).</li><li>Dựng khoảng tin cậy hai phía 95% cho μ (t<sub>0.025,11</sub> = 2.201).</li><li>Nếu dùng nhầm z = 1.96 thì khoảng thay đổi thế nào và vì sao là sai?</li></ol>

<h3>Bài 5 — Chọn z hay t, và đọc một khoảng (Montgomery 8.1, 8.2 · xem bài 7.3, 7.4)</h3>
<ol><li>Với độ tin cậy 95%, nêu giá trị tới hạn nên dùng cho từng tình huống: (a) n = 9, tổng thể chuẩn, chỉ biết s; (b) n = 100, chỉ biết s, đề chỉ in bảng z; (c) n = 15, tổng thể chuẩn, σ đã biết; (d) độ tin cậy 90%, n = 20, chỉ biết s.</li><li>Khoảng tin cậy 95% cho thời gian tải trang trung bình (giây) của một trang web là (1.82; 2.46). Tìm x̄ và biên sai số E.</li><li>Cam kết nội bộ là "trung bình tải trang là 2.0 giây". Dựa vào khoảng trên, có thể kết luận trung bình khác 2.0 giây không? Có thể kết luận trung bình khác 2.6 giây không?</li><li>Phát biểu nào đúng? (A) "Có 95% xác suất μ nằm trong (1.82; 2.46)." (B) "95% các lần tải trang nằm trong (1.82; 2.46)." (C) "Nếu lặp lại việc lấy mẫu rất nhiều lần và dựng khoảng cùng cách, khoảng 95% số khoảng chứa μ."</li></ol>

<h3>Bài 6 — Khoảng tỷ lệ và cỡ mẫu (Montgomery 8.4 · xem bài 7.5)</h3>
<p>Khảo sát ngẫu nhiên <strong>400</strong> sinh viên một trường, <strong>252</strong> bạn cho biết thường học nhóm qua video call (số ví dụ).</p>
<ol><li>Tính p̂ và kiểm điều kiện mẫu lớn.</li><li>Dựng khoảng tin cậy 95% cho tỷ lệ p của toàn trường, rồi khoảng 90% (z<sub>0.025</sub> = 1.96, z<sub>0.05</sub> = 1.645).</li><li>Muốn biên sai số không quá 0.03 ở 95%: cần cỡ mẫu bao nhiêu (a) nếu dùng p̂ = 0.63 làm ước tính sơ bộ của p; (b) nếu chưa biết gì về p?</li></ol>

<h3>Bài 7 — Suy ngược từ một khoảng (Montgomery 8.2 · xem bài 7.4)</h3>
<p>Một báo cáo chỉ ghi: "Khoảng tin cậy 95% cho trung bình μ là (47.2; 52.8), dựng từ n = 25 quan sát của tổng thể chuẩn, σ chưa biết." Không có x̄ lẫn s trong báo cáo.</p>
<ol><li>Tìm x̄ và biên sai số E.</li><li>Tìm s (dùng t<sub>0.025,24</sub> = 2.064).</li><li>Dựng khoảng tin cậy 90% cho μ từ cùng dữ liệu (t<sub>0.05,24</sub> = 1.711). Khoảng 90% hẹp hơn hay rộng hơn? Vì sao?</li><li>Nếu cùng s nhưng n = 100 thì biên sai số 95% khoảng bao nhiêu (t<sub>0.025,99</sub> = 1.984)? Vì sao chỉ giảm hơn 2 lần chứ không phải 4 lần?</li></ol>

<h3>Bài 8 — Đề tiếng Anh dài, tổng hợp (Montgomery 8.1, 8.2, 8.4 · xem bài 7.3, 7.4, 7.5)</h3>
<p>Đọc đề (bản gốc bằng tiếng Anh, giống đề thi); bảng từ vựng ngay dưới đề.</p>
<blockquote><p>An e-commerce start-up monitors the response time of its checkout API. During one week, a random sample of <strong>25</strong> requests gave a sample mean of <strong>285 ms</strong> and a sample standard deviation of <strong>48 ms</strong>. Assume response times are normally distributed. Separately, among a random sample of <strong>250</strong> requests, <strong>21</strong> returned a server error (HTTP 5xx). (All numbers are made up for this exercise.)<br>(a) Construct a 95% two-sided confidence interval for the mean response time. Let t<sub>0.025,24</sub> = 2.064 and t<sub>0.05,24</sub> = 1.711.<br>(b) The service-level agreement requires the mean response time to be below 300 ms. Compute a 95% upper confidence bound on the mean. Can the team claim the SLA is met at the 95% confidence level?<br>(c) Construct a 95% confidence interval for the proportion of requests that fail. Let z<sub>0.025</sub> = 1.96.<br>(d) Treating 48 ms as the true standard deviation, how many requests are needed to estimate the mean response time to within 5 ms with 95% confidence?<br>(e) How large a sample is needed to estimate the failure proportion to within 0.01 with 95% confidence (i) if nothing is known about it, (ii) using the sample value from part (c) as a preliminary estimate?<br>(f) A teammate says: "There is a 95% chance that the true mean is in the interval from (a)." Is this correct? Explain in one sentence.</p></blockquote>
<div class="kv-grid">
<div class="kv"><span class="k">response time (thời gian phản hồi)</span><span class="v">đại lượng X đo bằng ms.</span></div>
<div class="kv"><span class="k">server error (lỗi máy chủ)</span><span class="v">yêu cầu thất bại; "failure" = biến cố đếm cho tỷ lệ.</span></div>
<div class="kv"><span class="k">service-level agreement, SLA (cam kết mức dịch vụ)</span><span class="v">điều kiện hợp đồng, ở đây "mean below 300 ms".</span></div>
<div class="kv"><span class="k">upper confidence bound (cận trên tin cậy)</span><span class="v">đề hỏi khẳng định kiểu "μ ≤ u" nên là MỘT phía.</span></div>
<div class="kv"><span class="k">to within 5 ms (trong phạm vi 5 ms)</span><span class="v">nghĩa là E = 5 (nửa độ rộng), không phải cả độ rộng.</span></div>
<div class="kv"><span class="k">preliminary estimate (ước lượng sơ bộ)</span><span class="v">giá trị p dùng thay cho p chưa biết khi tính n.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "within 5" và "width 5" khác nhau gấp đôi.</strong> "Ước lượng trong phạm vi 5 ms" và "biên sai số 5 ms" đều là E = 5. "Khoảng có độ rộng 5 ms" mới là 2E = 5, tức E = 2.5. Đọc nhầm sẽ làm cỡ mẫu lệch gấp bốn lần, và phương án nhiễu trong đề thi thường đúng bằng đáp số của cách đọc nhầm này.</p></div>

<h3>Gợi ý — ba bậc, thử trước rồi mới mở</h3>
<p>Tự làm trước. Kẹt mới đọc bậc 1, rồi 2, rồi 3 (bậc 3 gần lời giải).</p>
<table><thead><tr><th>Bài</th><th>Bậc 1 — hướng nghĩ</th><th>Bậc 2 — công cụ</th><th>Bậc 3 — gần lời giải</th></tr></thead><tbody>
<tr><td>1</td><td>Đề cho σ nên dùng z; tính σ/√n một lần rồi dùng lại</td><td>E = z · σ/√n; hai khoảng cùng tâm x̄</td><td>σ/√n = 0.8/4 = 0.2; E = 1.96 × 0.2 và 2.576 × 0.2</td></tr>
<tr><td>2</td><td>Đề hỏi cỡ mẫu, không hỏi khoảng</td><td>n = (z σ / E)², làm tròn LÊN</td><td>(1.96 × 15 / 3)² = 9.8² = 96.04, mà 96.04 chưa phải số nguyên</td></tr>
<tr><td>3</td><td>"Ít nhất 1500" là phát biểu một phía</td><td>cận dưới = x̄ − z<sub>0.05</sub> σ/√n; so với khoảng hai phía 90%</td><td>σ/√n = 12; 1.645 × 12 = 19.74 và 1.96 × 12 = 23.52</td></tr>
<tr><td>4</td><td>Dữ liệu thô: phải tự tính x̄ và s trước</td><td>s² = Σ(x − x̄)² / (n − 1); sai số chuẩn s/√n; ν = 11</td><td>Σx = 2611, Σ(x − x̄)² ≈ 2078.92; E = 2.201 × s/√12</td></tr>
<tr><td>5</td><td>Hai câu hỏi: σ biết hay không? n nhỏ hay lớn?</td><td>tâm = (cận dưới + cận trên)/2; E = (cận trên − cận dưới)/2</td><td>x̄ = 2.14, E = 0.32; giá trị cần so có nằm trong khoảng không?</td></tr>
<tr><td>6</td><td>Tỷ lệ: p̂ = x/n, không phải x</td><td>E = z √(p̂(1 − p̂)/n); n = (z/E)² p(1 − p)</td><td>p̂(1 − p̂) = 0.63 × 0.37 = 0.2331; (1.96/0.03)² = 4268.44</td></tr>
<tr><td>7</td><td>Khoảng đối xứng quanh x̄: đọc tâm và nửa độ rộng</td><td>s = E √n / t<sub>0.025,24</sub>; rồi E<sub>90</sub> = t<sub>0.05,24</sub> · s/√n</td><td>E = 2.8, s = 2.8 × 5 / 2.064 ≈ 6.783; E<sub>90</sub> = E × 1.711 / 2.064</td></tr>
<tr><td>8</td><td>Làm từng câu a–f, ghi rõ z hay t, một phía hay hai phía</td><td>(b) dùng t<sub>0.05,24</sub> (một phía); (d), (e) là công thức cỡ mẫu</td><td>(a) s/√n = 9.6; (b) 285 + 1.711 × 9.6; (c) p̂ = 21/250 = 0.084</td></tr>
</tbody></table>

<h3>4. Chấm điểm: phần làm ở nhà + phần trình bày trên lớp (tổng 10 điểm)</h3>
<p>Theo syllabus, Assignment có phần làm ở nhà (không quá 50% điểm) và phần trên lớp (tối thiểu 50% điểm). Bảng dưới là cách tự chấm mẫu cho bài tập chương 7.</p>
<table><thead><tr><th>Tiêu chí</th><th>Chi tiết</th><th>Điểm</th></tr></thead><tbody>
<tr><td><strong>Ở nhà</strong> — đáp số 8 bài</td><td>mỗi bài 0.5 điểm: đúng cách chọn công thức, đúng giá trị tới hạn, đúng đáp số (làm tròn như đề)</td><td>4.0</td></tr>
<tr><td><strong>Ở nhà</strong> — trình bày và tự kiểm</td><td>mỗi bài có bước "tự kiểm" (tâm ở giữa, đơn vị, độ rộng 2E); chạy Python khớp tay</td><td>1.0</td></tr>
<tr><td><strong>Trên lớp</strong> — giải một bài bốc thăm trên bảng</td><td>nêu dạng bài và từ khoá tiếng Anh (0.5), chọn đúng công thức + điều kiện (1.0), tính từng bước đúng (1.0)</td><td>2.5</td></tr>
<tr><td><strong>Trên lớp</strong> — kết luận bằng lời</td><td>diễn giải khoảng đúng ("95% các khoảng dựng cùng cách chứa μ"), không nói "μ có 95% xác suất nằm trong"</td><td>1.0</td></tr>
<tr><td><strong>Trên lớp</strong> — trả lời hai câu hỏi thêm</td><td>vd "vì sao dùng t?", "n tăng gấp 4 thì E đổi thế nào?", "vì sao p = 0.5?"</td><td>1.5</td></tr>
<tr><td>Tổng</td><td>Ở nhà 5.0 + Trên lớp 5.0 (Mốc dự án 6 tính riêng vào điểm Computer Project)</td><td><strong>10</strong></td></tr>
</tbody></table>

<h3>🛠 Mốc dự án 6 — "khoảng tin cậy có đúng 95% không?" trên bộ dữ liệu của bạn</h3>
<p>Mốc này áp vào đề tài Computer Project bạn đã đăng ký ở bài 0.3 và đã làm Mốc 1–5 (Mốc 5 ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-5-lab">bài 6.5</a>). Ở Mốc 5 bạn đã coi cả bộ dữ liệu là "tổng thể" để thấy x̄ rung đúng σ/√n. Mốc 6 dùng lại đúng mẹo đó nhưng hỏi câu thực tế hơn: trong đời thật bạn chỉ có MỘT mẫu và phải dựng khoảng tin cậy từ nó; vậy khoảng đó "đúng" tới đâu? Vì ta biết μ thật của "tổng thể", ta có thể kiểm: dựng hàng nghìn khoảng và đếm bao nhiêu phần trăm chứa μ. Dữ liệu của đề tài mẫu dưới đây cố ý lệch phải, nên bạn sẽ thấy một điều thú vị: với mẫu nhỏ, "95%" thực tế chưa tới 95%.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Một mẫu, một khoảng</span><span class="lz-d">Lấy n = 40, tính x̄, s và khoảng t 95%. Đối chiếu với μ thật của bộ dữ liệu.</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đếm độ phủ</span><span class="lz-d">Lặp M ≥ 1000 lần ở ba cỡ n (có n nhỏ như 5 hoặc 10 và n ≥ 30): tỉ lệ khoảng chứa μ.</span></div><div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Khoảng cho tỷ lệ</span><span class="lz-d">Chọn một ngưỡng (đơn trễ, request chậm…), dựng khoảng 95% cho tỷ lệ vượt ngưỡng và so với tỷ lệ thật.</span></div><div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Lập kế hoạch cỡ mẫu</span><span class="lz-d">Dùng s của mẫu thử để tính n cần cho biên sai số bạn chọn; so với khả năng thu thập thật.</span></div><div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Báo cáo</span><span class="lz-d">Viết docs/milestone-6.md: bảng độ phủ, hai khoảng, kế hoạch n và một đoạn diễn giải đúng "95%".</span></div></div>
<h3>✅ Yêu cầu bắt buộc</h3>
<ol>
<li>Giữ biến số X và "tổng thể" N ≥ 200 của Mốc 5; ghi lại μ thật (trung bình cả bộ dữ liệu).</li>
<li>Lấy MỘT mẫu cỡ 40 (<code>random.sample</code>, <code>random.seed</code> cố định): tính x̄, s, khoảng t hai phía 95% bằng tay (ghi tra t<sub>0.025,39</sub> hoặc dùng <code>tk.py</code>) rồi bằng Python; nói μ thật có nằm trong khoảng không.</li>
<li>Lập bảng độ phủ: với ít nhất ba cỡ n (một cỡ nhỏ ≤ 10, một cỡ ≥ 30), lặp M ≥ 1000 lần, tính tỉ lệ khoảng t 95% chứa μ và độ rộng trung bình. Nhận xét: tỉ lệ có gần 0.95 không? Nó thay đổi thế nào theo n và theo độ lệch của X (xem Mốc 5)?</li>
<li>Chọn một ngưỡng a có ý nghĩa với đề tài (ví dụ "đơn trễ" là hơn 25 phút), tính tỷ lệ thật p của bộ dữ liệu; lấy một mẫu n = 100, dựng khoảng 95% cho tỷ lệ, kiểm điều kiện mẫu lớn và nói p thật có nằm trong khoảng không.</li>
<li>Lập kế hoạch: dùng s từ mẫu ở mục 2 làm σ, tính cỡ mẫu để biên sai số của trung bình ≤ một giá trị E bạn chọn (có đơn vị), làm tròn lên; nêu rõ thu thập n đó có khả thi với đề tài thật không.</li>
<li>docs/milestone-6.md (1–2 trang): bảng ở mục 3, hai khoảng ở mục 2 và 4, kế hoạch n ở mục 5, và MỘT đoạn trả lời "khoảng 95% của tôi có đáng tin không, ở n bao nhiêu thì độ phủ gần 95%?" dùng đúng cách diễn giải ("trong 100 lần lặp, khoảng 95 khoảng chứa μ", không nói "μ có 95% xác suất nằm trong khoảng này").</li>
</ol>
<h3>⭐ Mở rộng (tuỳ chọn)</h3>
<ul><li>Thêm cột độ phủ của khoảng z (dùng s thay σ) cạnh khoảng t: ở n nhỏ khoảng z phủ ít hơn nữa.</li><li>Dựng khoảng bootstrap (xem mục Thử thách thêm) cho cùng mẫu n = 40 và so với khoảng t.</li></ul>
<h3>🧭 Mốc này nghĩa là gì với từng đề tài gợi ý</h3>
<table><thead><tr><th>Đề tài</th><th>Khoảng cho trung bình</th><th>Khoảng cho tỷ lệ (gợi ý ngưỡng)</th></tr></thead><tbody>
<tr><td>Thời gian phản hồi API</td><td>trung bình ms; lệch phải mạnh, xem n nhỏ phủ thiếu</td><td>tỷ lệ request chậm hơn một ngưỡng SLA (vd p95 cũ)</td></tr>
<tr><td>Điểm thi một lớp</td><td>điểm trung bình; thường gần chuẩn nên độ phủ gần 95% ngay n nhỏ</td><td>tỷ lệ sinh viên đạt (điểm ≥ 5)</td></tr>
<tr><td>Giá phòng trọ / giá vé</td><td>giá trung bình (nghìn đồng); lệch phải</td><td>tỷ lệ tin đăng dưới một mức giá</td></tr>
<tr><td>Lượt xem video</td><td>lệch cực mạnh: có thể cần n rất lớn để phủ gần 95%</td><td>tỷ lệ video vượt một ngưỡng lượt xem</td></tr>
<tr><td>Điện ký túc xá</td><td>kWh trung bình mỗi phòng-tháng</td><td>tỷ lệ phòng vượt định mức</td></tr>
<tr><td>Thời gian chờ xe buýt</td><td>phút chờ trung bình; gần dạng mũ</td><td>tỷ lệ lượt chờ hơn 10 phút</td></tr>
<tr><td>Đề tài tự chọn</td><td>một biến định lượng, N ≥ 200</td><td>một biến đếm có/không tự định nghĩa</td></tr>
</tbody></table>
<h3>▶️ Ví dụ chạy được — đề tài mẫu "Thời gian giao đơn của một quán trà sữa nhỏ" (dữ liệu mô phỏng)</h3>
<p>X = thời gian giao (phút) của 400 đơn trong một tháng; chương trình tự tạo dữ liệu lệch phải (đây là dữ liệu mô phỏng, với dữ liệu thật bạn không có bước này), coi cả 400 đơn là "tổng thể", rồi làm đúng bốn bước ở trên. Output dán nguyên từ lần chạy thật.</p>
<pre><code class="language-python">import math
import random
from statistics import mean, pstdev, stdev
from tk import *

random.seed(7601)
# Dữ liệu MÔ PHỎNG: thời gian giao (phút) của 400 đơn một quán trà sữa (đề tài mẫu, coi cả tháng là "tổng thể")
orders = [round(12 + random.lognormvariate(2.0, 0.55), 1) for _ in range(400)]
N = len(orders)
mu = mean(orders)
LATE = 25
p_true = sum(1 for v in orders if v &gt; LATE) / N
print("Quán trà sữa (mô phỏng): N =", N, " μ thật =", round(mu, 3), " σ thật =", round(pstdev(orders), 3))
print("tỉ lệ đơn trễ thật (&gt; 25 phút) p =", round(p_true, 4))

def ci_t(sample, conf=0.95):
    n = len(sample)
    t = t_ppf(1 - (1 - conf) / 2, n - 1)
    E = t * stdev(sample) / math.sqrt(n)
    return mean(sample) - E, mean(sample) + E

print("--- Bước 1: MỘT mẫu n = 40, khoảng t 95% ---")
one = random.sample(orders, 40)
lo, hi = ci_t(one)
print("x̄ =", round(mean(one), 3), " s =", round(stdev(one), 3), " khoảng = (", round(lo, 3), ";", round(hi, 3), ")")
print("μ thật nằm trong khoảng?", lo &lt;= mu &lt;= hi)
print("--- Bước 2: lặp 3000 lần, đếm tỉ lệ khoảng 95% chứa μ ---")
M = 3000
print("  n | tỉ lệ chứa μ | độ rộng trung bình")
for n in (5, 15, 30, 60):
    cover = 0
    width = 0
    for _ in range(M):
        a, b = ci_t(random.sample(orders, n))
        cover += a &lt;= mu &lt;= b
        width += b - a
    print(f"{n:3d} | {cover / M:12.4f} | {width / M:10.3f}")
print("--- Bước 3: khoảng cho TỈ LỆ đơn trễ, n = 100, 95% ---")
samp = random.sample(orders, 100)
x = sum(1 for v in samp if v &gt; LATE)
ph = x / 100
E = 1.96 * math.sqrt(ph * (1 - ph) / 100)
print("x =", x, " p̂ =", ph, " khoảng = (", round(ph - E, 4), ";", round(ph + E, 4), ")")
print("điều kiện n·p̂ =", round(100 * ph, 1), ", n(1 - p̂) =", round(100 * (1 - ph), 1))
print("--- Bước 4: cần bao nhiêu đơn để biên sai số trung bình ≤ 1 phút? ---")
s_pilot = stdev(one)
print("lấy s thử từ mẫu 40 làm σ:", round(s_pilot, 3), "→ n =", math.ceil((1.96 * s_pilot / 1) ** 2))</code></pre>
<div class="out">Quán trà sữa (mô phỏng): N = 400  μ thật = 21.059  σ thật = 6.082
tỉ lệ đơn trễ thật (&gt; 25 phút) p = 0.1725
--- Bước 1: MỘT mẫu n = 40, khoảng t 95% ---
x̄ = 22.573  s = 8.144  khoảng = ( 19.968 ; 25.177 )
μ thật nằm trong khoảng? True
--- Bước 2: lặp 3000 lần, đếm tỉ lệ khoảng 95% chứa μ ---
  n | tỉ lệ chứa μ | độ rộng trung bình
  5 |       0.8837 |     12.602
 15 |       0.9083 |      6.223
 30 |       0.9340 |      4.368
 60 |       0.9420 |      3.074
--- Bước 3: khoảng cho TỈ LỆ đơn trễ, n = 100, 95% ---
x = 18  p̂ = 0.18  khoảng = ( 0.1047 ; 0.2553 )
điều kiện n·p̂ = 18.0 , n(1 - p̂) = 82.0
--- Bước 4: cần bao nhiêu đơn để biên sai số trung bình ≤ 1 phút? ---
lấy s thử từ mẫu 40 làm σ: 8.144 → n = 255</div>
<p>Đọc kết quả. (1) Mẫu n = 40 cho khoảng (19.968; 25.177) và μ thật = 21.059 nằm trong, một kết cục "may mắn" của mẫu này. (2) Bảng độ phủ là phát hiện chính: nếu mọi giả thiết đúng, cột này phải gần 0.95, nhưng ở n = 5 chỉ còn 0.8837 và ở n = 30 là 0.9340. Lý do: dữ liệu lệch phải (đuôi dài vài đơn rất chậm) nên x̄ và s tương quan với nhau chứ không độc lập như khi tổng thể chuẩn; khoảng t giả định tổng thể chuẩn. Khi n tăng, CLT làm x̄ gần chuẩn hơn và độ phủ tiến dần về 0.95 (0.9420 ở n = 60). Độ rộng trung bình thu hẹp từ 12.602 xuống 3.074, khoảng cách "mua được" nhờ thêm dữ liệu. (3) Khoảng tỷ lệ (0.1047; 0.2553) chứa p thật 0.1725. (4) Mẫu thử cho s = 8.144 nên cần n = 255 đơn để E ≤ 1 phút ở 95%.</p>
<div class="callout ok"><p><strong>🎯 Đạt khi</strong></p><ul><li>Bảng độ phủ có ít nhất ba cỡ n (một nhỏ, một ≥ 30), mỗi dòng có tỉ lệ chứa μ và độ rộng trung bình.</li><li>Bạn giải thích bằng một câu vì sao độ phủ ở n nhỏ có thể thấp hơn 0.95 với dữ liệu lệch (hoặc vì sao nó gần 0.95 nếu dữ liệu gần chuẩn).</li><li>Có hai khoảng cho MỘT mẫu thật (trung bình và tỷ lệ), mỗi khoảng kèm câu kết luận đúng cách diễn giải.</li><li>Có một con số n kế hoạch kèm câu nói nó có khả thi không.</li></ul></div>
<h3>📤 Nộp</h3>
<ul><li>liên kết repository + commit/tag của mốc này (kèm tệp mã Python và docs/milestone-6.md)</li><li>ảnh chụp (hoặc dán) bảng độ phủ và hai khoảng tin cậy cho mẫu thật</li></ul>
<p>Dán liên kết repository (và commit hoặc tag hoàn thành mốc) vào ô nộp bài bên dưới bài học, tick các mục "Đạt khi", rồi đánh dấu mốc đã xong.</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Mỗi lời giải theo đúng sáu bước ở mục 0; kết quả in đậm; ngay sau là chương trình kiểm lại với output thật. Giá trị tới hạn dùng đúng số ghi ở đề. Nếu bạn tính tay lệch chữ số cuối so với Python, thường là do làm tròn trung gian.</p>

<h3>Lời giải Bài 1</h3>
<p><strong>Nhận diện:</strong> đề cho "σ = 0.8 giờ" (đã biết) → dùng z; "two-sided" → hai phía, mỗi đuôi α/2.<br>
Sai số chuẩn: σ/√n = 0.8 / √16 = 0.8 / 4 = 0.2<br>
(1) 95%: E = z<sub>0.025</sub> × 0.2 = 1.96 × 0.2 = 0.392; khoảng = 7.35 ± 0.392 = <strong>(6.958; 7.742) giờ</strong><br>
(2) 99%: E = z<sub>0.005</sub> × 0.2 = 2.576 × 0.2 = 0.5152; khoảng = 7.35 ± 0.5152 = <strong>(6.8348; 7.8652) giờ</strong><br>
(3) Độ rộng 2E: 0.784 và 1.0304; tỉ số = 2.576 / 1.96 = <strong>1.3143</strong>. Tỉ số này chỉ phụ thuộc hai giá trị z vì σ/√n nằm ở cả hai và triệt tiêu: muốn chắc chắn hơn (99% thay vì 95%) thì phải trả bằng khoảng rộng hơn khoảng 31%.<br>
<strong>Kết luận:</strong> với độ tin cậy 95%, thời lượng pin trung bình ở khoảng 6.96 đến 7.74 giờ.</p>
<pre><code class="language-python">import math

# Bài 1: σ đã biết. n = 16, x̄ = 7.35 giờ, σ = 0.8 giờ
n, xbar, sigma = 16, 7.35, 0.8
se = sigma / math.sqrt(n)
print("σ/√n =", sigma, "/", round(math.sqrt(n), 1), "=", round(se, 4))
for conf, z in ((0.95, 1.96), (0.99, 2.576)):
    E = z * se
    print(f"{int(conf * 100)}%: E = {z} × {round(se, 4)} = {E:.4f}; khoảng = ({xbar - E:.4f}; {xbar + E:.4f}); độ rộng = {2 * E:.4f}")
print("tỉ số hai độ rộng = 2.576 / 1.96 =", round(2.576 / 1.96, 4))</code></pre>
<div class="out">σ/√n = 0.8 / 4.0 = 0.2
95%: E = 1.96 × 0.2 = 0.3920; khoảng = (6.9580; 7.7420); độ rộng = 0.7840
99%: E = 2.576 × 0.2 = 0.5152; khoảng = (6.8348; 7.8652); độ rộng = 1.0304
tỉ số hai độ rộng = 2.576 / 1.96 = 1.3143</div>

<h3>Lời giải Bài 2</h3>
<p><strong>Nhận diện:</strong> "how many … E = 3" → cỡ mẫu, σ đã biết: n = (z<sub>α/2</sub> σ / E)².<br>
(1) 95%: n = (1.96 × 15 / 3)² = 9.8² = 96.04 → làm tròn LÊN = <strong>97</strong><br>
(2) 99%: n = (2.576 × 15 / 3)² = 12.88² = 165.8944 → <strong>166</strong><br>
(3) E = 1.5: n = (1.96 × 15 / 1.5)² = 19.6² = 384.16 → <strong>385</strong>, gấp khoảng 4 lần (385 / 97 ≈ 3.97) vì n tỉ lệ với 1/E²: E giảm một nửa thì n tăng gấp bốn.<br>
(4) n = 96: E = 1.96 × 15 / √96 = 29.4 / 9.798 = <strong>3.0006 &gt; 3</strong>: KHÔNG thoả. Làm tròn xuống làm biên sai số vượt yêu cầu; chỉ n = 97 cho E = 2.9851 ≤ 3.</p>
<pre><code class="language-python">import math

# Bài 2: cỡ mẫu, σ = 15 ms đã biết
sigma = 15
def n_can(z, E):
    return (z * sigma / E) ** 2

for conf, z, E in (("95%", 1.96, 3), ("99%", 2.576, 3), ("95%", 1.96, 1.5)):
    raw = n_can(z, E)
    print(f"{conf}, E = {E}: n = ({z} × {sigma} / {E})² = {raw:.4f} → làm tròn LÊN = {math.ceil(raw)}")
print("--- thử làm tròn xuống thì sao (95%, E = 3) ---")
for n in (96, 97):
    print(f"n = {n}: biên sai số thật = 1.96 × 15 / √{n} = {1.96 * sigma / math.sqrt(n):.4f}")</code></pre>
<div class="out">95%, E = 3: n = (1.96 × 15 / 3)² = 96.0400 → làm tròn LÊN = 97
99%, E = 3: n = (2.576 × 15 / 3)² = 165.8944 → làm tròn LÊN = 166
95%, E = 1.5: n = (1.96 × 15 / 1.5)² = 384.1600 → làm tròn LÊN = 385
--- thử làm tròn xuống thì sao (95%, E = 3) ---
n = 96: biên sai số thật = 1.96 × 15 / √96 = 3.0006
n = 97: biên sai số thật = 1.96 × 15 / √97 = 2.9851</div>

<h3>Lời giải Bài 3</h3>
<p><strong>Nhận diện:</strong> "ít nhất" và "cận dưới" → một phía; σ biết → z<sub>α</sub> với α = 0.05.<br>
σ/√n = 60 / √25 = 60 / 5 = 12<br>
(1) l = x̄ − z<sub>0.05</sub> × 12 = 1523 − 1.645 × 12 = 1523 − 19.74 = <strong>1503.26 N</strong>; nói "μ ≥ 1503.26 N" với độ tin cậy 95%.<br>
(2) E = 1.96 × 12 = 23.52; khoảng = <strong>(1499.48; 1546.52)</strong>; 1500 NẰM trong khoảng.<br>
(3) Không mâu thuẫn vì hai cái trả lời hai câu hỏi khác nhau. Cận dưới một phía 95% dồn cả α = 0.05 vào MỘT đuôi nên dùng 1.645 và chặt hơn: đúng bằng đầu dưới của khoảng hai phía 90% (1503.26). Khoảng hai phía 95% chia α thành hai đuôi 0.025 nên dùng 1.96 và đầu dưới nằm thấp hơn (1499.48). Cam kết "ít nhất 1500" là phát biểu MỘT phía, nên dùng cận dưới một phía: ta tin ở mức 95% rằng μ ≥ 1503.26 &gt; 1500.<br>
<strong>Kết luận:</strong> với số liệu này, cam kết "trung bình ít nhất 1500 N" được ủng hộ ở mức 95% (một phía).</p>
<pre><code class="language-python">import math

# Bài 3: cận một phía. n = 25, x̄ = 1523 N, σ = 60 N
n, xbar, sigma = 25, 1523, 60
se = sigma / math.sqrt(n)
print("σ/√n =", se)
l = xbar - 1.645 * se
print("cận dưới 95% (z_0.05 = 1.645): l =", xbar, "-", round(1.645 * se, 3), "=", round(l, 3))
E1 = 1.96 * se
print("khoảng HAI phía 95%: E =", round(E1, 3), "→ (", round(xbar - E1, 3), ";", round(xbar + E1, 3), ")")
l90 = xbar - 1.645 * se
print("khoảng HAI phía 90% có đầu dưới:", round(l90, 3), "(trùng cận dưới một phía 95%)")
print("giá trị 1500 nằm trong khoảng hai phía 95%?", xbar - E1 &lt;= 1500 &lt;= xbar + E1)
print("giá trị 1500 nhỏ hơn cận dưới một phía 95%?", 1500 &lt; l)</code></pre>
<div class="out">σ/√n = 12.0
cận dưới 95% (z_0.05 = 1.645): l = 1523 - 19.74 = 1503.26
khoảng HAI phía 95%: E = 23.52 → ( 1499.48 ; 1546.52 )
khoảng HAI phía 90% có đầu dưới: 1503.26 (trùng cận dưới một phía 95%)
giá trị 1500 nằm trong khoảng hai phía 95%? True
giá trị 1500 nhỏ hơn cận dưới một phía 95%? True</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đổi sang hai phía "cho chắc".</strong> Một phía và hai phía là hai câu hỏi khác nhau; đề nói "at least / lower bound" thì dùng z<sub>α</sub>. Dùng hai phía sẽ cho đầu dưới thấp hơn (1499.48) và bạn sẽ kết luận ngược. Ngược lại, đề nói "two-sided" mà dùng z<sub>α</sub> cũng sai.</p></div>

<h3>Lời giải Bài 4</h3>
<p><strong>Nhận diện:</strong> "assume normally distributed", chỉ có dữ liệu thô (không có σ) → t, ν = n − 1 = 11.<br>
(1) Σx = 2611 → x̄ = 2611 / 12 = 217.5833. Σ(x − x̄)² = 2078.9167 → s² = 2078.9167 / 11 = 188.9924 → <strong>s = 13.7475</strong> (chia n − 1).<br>
(2) Sai số chuẩn = s/√n = 13.74745 / 3.46410 = 3.9685. E = t<sub>0.025,11</sub> × 3.9685 = 2.201 × 3.9685 ≈ 8.735 (Python in 8.7348; lệch chữ số cuối do làm tròn trung gian). Khoảng = 217.5833 ± 8.7348 = <strong>(208.85; 226.32) ms</strong>.<br>
(3) Nếu dùng z = 1.96: E = 1.96 × 3.9685 = 7.7784 → (209.80; 225.36), hẹp hơn khoảng 11%. Sai vì s chỉ là ước lượng của σ từ 12 điểm, có thêm bất định; t lớn hơn z để bù. Dùng z làm khoảng "tự tin quá mức" và độ tin cậy thật thấp hơn 95%.<br>
<strong>Kết luận:</strong> với độ tin cậy 95%, thời gian phản hồi trung bình nằm trong khoảng từ 208.85 đến 226.32 ms.</p>
<pre><code class="language-python">import math
from statistics import mean, stdev
from tk import *

# Bài 4: 12 thời gian phản hồi (ms), σ chưa biết
data = [212, 198, 225, 240, 205, 219, 231, 208, 215, 222, 200, 236]
n = len(data)
xbar = mean(data)
s = stdev(data)                      # chia n - 1
print("n =", n, " x̄ =", round(xbar, 4), " s =", round(s, 4))
t = round(t_ppf(0.975, n - 1), 3)
print("t_0.025,", n - 1, "=", t)
se = s / math.sqrt(n)
E = t * se
print("s/√n =", round(se, 4), " E =", round(E, 4))
print("khoảng t 95%: (", round(xbar - E, 2), ";", round(xbar + E, 2), ")")
Ez = 1.96 * se
print("nếu dùng z = 1.96 (sai): E =", round(Ez, 4), "→ (", round(xbar - Ez, 2), ";", round(xbar + Ez, 2), ")")
print("nếu tra nhầm ν = n = 12: t =", round(t_ppf(0.975, 12), 3))</code></pre>
<div class="out">n = 12  x̄ = 217.5833  s = 13.7475
t_0.025, 11 = 2.201
s/√n = 3.9685  E = 8.7348
khoảng t 95%: ( 208.85 ; 226.32 )
nếu dùng z = 1.96 (sai): E = 7.7784 → ( 209.8 ; 225.36 )
nếu tra nhầm ν = n = 12: t = 2.179</div>

<h3>Lời giải Bài 5</h3>
<p>(1) (a) σ chưa biết, n nhỏ: t<sub>0.025,8</sub> = <strong>2.306</strong> (ν = 9 − 1 = 8). (b) n = 100, đề chỉ in bảng z: dùng z<sub>0.025</sub> = <strong>1.96</strong> (chính xác hơn là t<sub>0.025,99</sub> = 1.984; hai số gần nhau, và đề chỉ cho z thì dùng z). (c) σ biết: z<sub>0.025</sub> = <strong>1.96</strong>. (d) 90% → α = 0.10, α/2 = 0.05; ν = 19: t<sub>0.05,19</sub> = <strong>1.729</strong>.<br>
(2) x̄ = (1.82 + 2.46) / 2 = <strong>2.14</strong>; E = (2.46 − 1.82) / 2 = <strong>0.32</strong> (độ rộng 0.64).<br>
(3) 2.0 nằm trong (1.82; 2.46) nên 2.0 là giá trị "tin được": KHÔNG thể kết luận μ khác 2.0. 2.6 nằm ngoài khoảng nên ở độ tin cậy 95% có thể nói μ khác 2.6 (và cụ thể là nhỏ hơn 2.6). Đây chính là ý của kiểm định hai phía mà chương 8 sẽ chính thức hoá (xem <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-2-nen-kiem-dinh">bài 8.2</a>).<br>
(4) Đáp án <strong>(C)</strong>. (A) sai vì μ là một hằng số chưa biết, không "nằm trong khoảng với xác suất 95%": tính ngẫu nhiên nằm ở khoảng. (B) sai vì khoảng nói về trung bình μ chứ không phải về từng lần tải trang riêng lẻ.</p>
<pre><code class="language-python">import math
from tk import *

# Bài 5: chọn z hay t, và đọc một khoảng cho sẵn
print("(a) n = 9, tổng thể chuẩn, σ chưa biết: t_0.025,8 =", round(t_ppf(0.975, 8), 3))
print("(b) n = 100, σ chưa biết (đề chỉ cho z): z_0.025 =", round(z_ppf(0.975), 3), "; chính xác hơn t_0.025,99 =", round(t_ppf(0.975, 99), 3))
print("(c) n = 15, tổng thể chuẩn, σ đã biết: z_0.025 =", round(z_ppf(0.975), 3))
print("(d) 90%, n = 20, σ chưa biết: t_0.05,19 =", round(t_ppf(0.95, 19), 3))
print("--- đọc khoảng 95% cho thời gian tải trang (1.82; 2.46) giây ---")
lo, hi = 1.82, 2.46
print("tâm x̄ =", round((lo + hi) / 2, 2), " biên sai số E =", round((hi - lo) / 2, 2), " độ rộng =", round(hi - lo, 2))
print("2.0 nằm trong khoảng?", lo &lt;= 2.0 &lt;= hi)
print("2.6 nằm trong khoảng?", lo &lt;= 2.6 &lt;= hi)</code></pre>
<div class="out">(a) n = 9, tổng thể chuẩn, σ chưa biết: t_0.025,8 = 2.306
(b) n = 100, σ chưa biết (đề chỉ cho z): z_0.025 = 1.96 ; chính xác hơn t_0.025,99 = 1.984
(c) n = 15, tổng thể chuẩn, σ đã biết: z_0.025 = 1.96
(d) 90%, n = 20, σ chưa biết: t_0.05,19 = 1.729
--- đọc khoảng 95% cho thời gian tải trang (1.82; 2.46) giây ---
tâm x̄ = 2.14  biên sai số E = 0.32  độ rộng = 0.64
2.0 nằm trong khoảng? True
2.6 nằm trong khoảng? False</div>

<h3>Lời giải Bài 6</h3>
<p><strong>Nhận diện:</strong> "252 trong 400" → tỷ lệ; mẫu lớn → z.<br>
(1) p̂ = 252 / 400 = <strong>0.63</strong>. Điều kiện: n p̂ = 252 ≥ 5 và n(1 − p̂) = 148 ≥ 5: đạt.<br>
(2) p̂(1 − p̂) = 0.63 × 0.37 = 0.2331; chia 400 = 0.00058275; căn = 0.02414.<br>
95%: E = 1.96 × 0.02414 = 0.04731 → <strong>(0.5827; 0.6773)</strong>.<br>
90%: E = 1.645 × 0.02414 = 0.03971 → <strong>(0.5903; 0.6697)</strong> (hẹp hơn vì tin cậy thấp hơn).<br>
(3) (a) n = (1.96 / 0.03)² × 0.2331 = 4268.44 × 0.2331 = 994.97 → <strong>995</strong>. (b) n = (1.96 / 0.03)² × 0.25 = 1067.11 → <strong>1068</strong>. Dùng p = 0.5 là trường hợp xấu nhất (p(1 − p) lớn nhất = 0.25) nên an toàn nhưng tốn nhất; vì p̂ = 0.63 gần 0.5 nên chỉ tiết kiệm được 73 người.<br>
<strong>Kết luận:</strong> với độ tin cậy 95%, khoảng 58.3% đến 67.7% sinh viên trường thường học nhóm qua video call.</p>
<pre><code class="language-python">import math

# Bài 6: tỷ lệ. 252 trong 400 sinh viên
x, n = 252, 400
ph = x / n
print("p̂ =", x, "/", n, "=", ph)
print("điều kiện: n·p̂ =", round(n * ph, 1), ", n(1 - p̂) =", round(n * (1 - ph), 1))
se = math.sqrt(ph * (1 - ph) / n)
E = 1.96 * se
print("√(p̂(1 - p̂)/n) =", round(se, 5), " E95 =", round(E, 5))
print("khoảng 95%: (", round(ph - E, 4), ";", round(ph + E, 4), ")")
E90 = 1.645 * se
print("khoảng 90%: (", round(ph - E90, 4), ";", round(ph + E90, 4), ")")
print("--- chọn cỡ mẫu, E = 0.03, 95% ---")
a = (1.96 / 0.03) ** 2 * ph * (1 - ph)
b = (1.96 / 0.03) ** 2 * 0.25
print("dùng p̂ = 0.63 làm p:", round(a, 3), "→", math.ceil(a))
print("không biết p (p = 0.5):", round(b, 3), "→", math.ceil(b))</code></pre>
<div class="out">p̂ = 252 / 400 = 0.63
điều kiện: n·p̂ = 252.0 , n(1 - p̂) = 148.0
√(p̂(1 - p̂)/n) = 0.02414  E95 = 0.04731
khoảng 95%: ( 0.5827 ; 0.6773 )
khoảng 90%: ( 0.5903 ; 0.6697 )
--- chọn cỡ mẫu, E = 0.03, 95% ---
dùng p̂ = 0.63 làm p: 994.974 → 995
không biết p (p = 0.5): 1067.111 → 1068</div>

<h3>Lời giải Bài 7</h3>
<p>(1) Khoảng t luôn đối xứng quanh x̄: x̄ = (47.2 + 52.8) / 2 = <strong>50</strong>; E = (52.8 − 47.2) / 2 = <strong>2.8</strong>.<br>
(2) E = t<sub>0.025,24</sub> × s / √n ⇒ s = E √n / t = 2.8 × 5 / 2.064 = 14 / 2.064 ≈ <strong>6.7829</strong>.<br>
(3) E<sub>90</sub> = t<sub>0.05,24</sub> × s/√n = 1.711 × 6.7829 / 5 = 2.3211 (cách tắt: E × 1.711 / 2.064 = 2.3211). Khoảng 90% = 50 ± 2.3211 = <strong>(47.68; 52.32)</strong>. Hẹp hơn vì giá trị tới hạn nhỏ hơn (1.711 so với 2.064): ta đổi độ tin cậy lấy độ chính xác.<br>
(4) n = 100: E = 1.984 × 6.7829 / 10 = <strong>1.3457</strong>. Giảm từ 2.8 xuống 1.35, khoảng 2.08 lần chứ không phải 4: n tăng 4 lần cho 1/√4 = 1/2 (hai lần), và t giảm nhẹ (2.064 → 1.984) cho thêm hệ số 1.04.</p>
<pre><code class="language-python">import math
from tk import *

# Bài 7: suy ngược từ khoảng 95% (47.2; 52.8), n = 25, σ chưa biết
lo, hi, n = 47.2, 52.8, 25
xbar = (lo + hi) / 2
E95 = (hi - lo) / 2
t95 = round(t_ppf(0.975, n - 1), 3)
s = E95 * math.sqrt(n) / t95
print("x̄ =", xbar, " E95 =", round(E95, 4), " t_0.025,24 =", t95)
print("s = E·√n / t =", round(s, 4))
t90 = round(t_ppf(0.95, n - 1), 3)
E90 = t90 * s / math.sqrt(n)
print("t_0.05,24 =", t90, " E90 =", round(E90, 4))
print("khoảng 90%: (", round(xbar - E90, 4), ";", round(xbar + E90, 4), ")")
print("cách tắt: E90 = E95 × t90/t95 =", round(E95 * t90 / t95, 4))
E100 = round(t_ppf(0.975, 99), 3) * s / math.sqrt(100)
print("nếu cùng s nhưng n = 100: E95 =", round(E100, 4), "(t_0.025,99 =", round(t_ppf(0.975, 99), 3), ")")</code></pre>
<div class="out">x̄ = 50.0  E95 = 2.8  t_0.025,24 = 2.064
s = E·√n / t = 6.7829
t_0.05,24 = 1.711  E90 = 2.3211
khoảng 90%: ( 47.6789 ; 52.3211 )
cách tắt: E90 = E95 × t90/t95 = 2.3211
nếu cùng s nhưng n = 100: E95 = 1.3457 (t_0.025,99 = 1.984 )</div>

<h3>Lời giải Bài 8</h3>
<p>(a) <strong>Nhận diện:</strong> n = 25, chỉ có s → t, ν = 24, hai phía. s/√n = 48 / 5 = 9.6; E = 2.064 × 9.6 = 19.8144; khoảng = 285 ± 19.8144 = <strong>(265.19; 304.81) ms</strong>.<br>
(b) "below 300", "upper confidence bound" → một phía: u = x̄ + t<sub>0.05,24</sub> × 9.6 = 285 + 1.711 × 9.6 = 285 + 16.4256 = <strong>301.43 ms</strong>. Vì 301.43 &gt; 300 nên chỉ nói được μ ≤ 301.43: <strong>chưa thể khẳng định</strong> SLA "trung bình dưới 300 ms" được đáp ứng ở mức 95% (cần thêm dữ liệu).<br>
(c) p̂ = 21 / 250 = 0.084; điều kiện: n p̂ = 21 ≥ 5, n(1 − p̂) = 229 ≥ 5. √(0.084 × 0.916 / 250) = √0.00030778 = 0.017544; E = 1.96 × 0.017544 = 0.03439; khoảng = <strong>(0.0496; 0.1184)</strong>, tức khoảng 5.0% đến 11.8% yêu cầu bị lỗi.<br>
(d) n = (1.96 × 48 / 5)² = 18.816² = 354.04 → <strong>355</strong>.<br>
(e) (i) chưa biết p: n = (1.96 / 0.01)² × 0.25 = 196² × 0.25 = 38416 × 0.25 = <strong>9604</strong>. (ii) dùng p̂ = 0.084: n = 38416 × 0.084 × 0.916 = 38416 × 0.076944 = 2955.88 → <strong>2956</strong>. Có thông tin sơ bộ về p nhỏ giúp giảm n gần ba lần so với p = 0.5.<br>
(f) <strong>Sai.</strong> μ là hằng số (chỉ chưa biết), còn khoảng mới thay đổi theo mẫu; đúng phải nói "nếu lặp lại việc lấy mẫu và dựng khoảng bằng cùng quy trình thì khoảng 95% số khoảng chứa μ".</p>
<pre><code class="language-python">import math
from tk import *

# Bài 8: API thanh toán
n1, xbar, s = 25, 285, 48
n2, errs = 250, 21
t975 = round(t_ppf(0.975, 24), 3)
t95 = round(t_ppf(0.95, 24), 3)
se = s / math.sqrt(n1)
print("(a) t_0.025,24 =", t975, " s/√n =", round(se, 4), " E =", round(t975 * se, 4))
print("    khoảng 95%: (", round(xbar - t975 * se, 2), ";", round(xbar + t975 * se, 2), ")")
u = xbar + t95 * se
print("(b) t_0.05,24 =", t95, " cận trên 95% u =", round(u, 3), " | u &lt; 300?", u &lt; 300)
ph = errs / n2
se_p = math.sqrt(ph * (1 - ph) / n2)
print("(c) p̂ =", ph, " √(p̂(1 - p̂)/n) =", round(se_p, 5), " E =", round(1.96 * se_p, 5))
print("    khoảng 95%: (", round(ph - 1.96 * se_p, 4), ";", round(ph + 1.96 * se_p, 4), ")")
na = (1.96 * s / 5) ** 2
print("(d) n = (1.96 × 48 / 5)² =", round(na, 3), "→", math.ceil(na))
nb = (1.96 / 0.01) ** 2 * 0.25
nc = (1.96 / 0.01) ** 2 * ph * (1 - ph)
print("(e) p = 0.5:", round(nb, 3), "→", math.ceil(nb), " | dùng p̂ = 0.084:", round(nc, 3), "→", math.ceil(nc))</code></pre>
<div class="out">(a) t_0.025,24 = 2.064  s/√n = 9.6  E = 19.8144
    khoảng 95%: ( 265.19 ; 304.81 )
(b) t_0.05,24 = 1.711  cận trên 95% u = 301.426  | u &lt; 300? False
(c) p̂ = 0.084  √(p̂(1 - p̂)/n) = 0.01754  E = 0.03439
    khoảng 95%: ( 0.0496 ; 0.1184 )
(d) n = (1.96 × 48 / 5)² = 354.042 → 355
(e) p = 0.5: 9604.0 → 9604  | dùng p̂ = 0.084: 2955.881 → 2956</div>

<h3>🐍 Kiểm chéo bằng mô phỏng Monte Carlo</h3>
<p>Một công thức đúng phải thắng cả phép đếm. Chương trình dưới tạo 20000 mẫu từ tổng thể chuẩn μ = 50, σ = 10 rồi dựng khoảng 95% bằng ba cách: (1) z với σ thật (đúng khi biết σ), (2) z nhưng thay σ bằng s (sai), (3) t với s (đúng). Ta đếm bao nhiêu khoảng chứa μ = 50. Hy vọng cả ba đều gần 0.95 — nhưng chỉ hai cách đúng làm được. Chạy bằng <code>python3 moPhong.py</code> (Mac) hoặc <code>py moPhong.py</code> (Windows); có seed nên ra đúng output dưới.</p>
<pre><code class="language-python">import math
import random
from statistics import mean, stdev
from tk import *

random.seed(2907)
mu, sigma = 50, 10
M = 20000
print("Tổng thể chuẩn μ =", mu, ", σ =", sigma, ". Mỗi dòng: ", M, "mẫu, khoảng 95% dựng bằng ba cách.")
print("  n | z với σ thật | z với s (sai) | t với s (đúng)")
for n in (5, 10, 30):
    tcrit = t_ppf(0.975, n - 1)
    c1 = c2 = c3 = 0
    for _ in range(M):
        xs = [random.gauss(mu, sigma) for _ in range(n)]
        xb, s = mean(xs), stdev(xs)
        c1 += abs(xb - mu) &lt;= 1.96 * sigma / math.sqrt(n)
        c2 += abs(xb - mu) &lt;= 1.96 * s / math.sqrt(n)
        c3 += abs(xb - mu) &lt;= tcrit * s / math.sqrt(n)
    print(f"{n:3d} | {c1 / M:12.4f} | {c2 / M:13.4f} | {c3 / M:14.4f}")
print("--- 20 khoảng 95% đầu tiên khi n = 10 (σ chưa biết, dùng t) ---")
tcrit = t_ppf(0.975, 9)
miss = 0
for k in range(1, 21):
    xs = [random.gauss(mu, sigma) for _ in range(10)]
    E = tcrit * stdev(xs) / math.sqrt(10)
    a, b = mean(xs) - E, mean(xs) + E
    ok = a &lt;= mu &lt;= b
    miss += not ok
    print(f"{k:2d}: ({a:6.2f}; {b:6.2f}) {'chứa μ' if ok else 'TRƯỢT μ'}")
print("số khoảng trượt:", miss, "trên 20")</code></pre>
<div class="out">Tổng thể chuẩn μ = 50 , σ = 10 . Mỗi dòng:  20000 mẫu, khoảng 95% dựng bằng ba cách.
  n | z với σ thật | z với s (sai) | t với s (đúng)
  5 |       0.9493 |        0.8789 |         0.9517
 10 |       0.9494 |        0.9182 |         0.9516
 30 |       0.9502 |        0.9406 |         0.9511
--- 20 khoảng 95% đầu tiên khi n = 10 (σ chưa biết, dùng t) ---
 1: ( 44.35;  57.85) chứa μ
 2: ( 41.40;  55.12) chứa μ
 3: ( 44.15;  61.19) chứa μ
 4: ( 44.74;  56.43) chứa μ
 5: ( 42.42;  53.35) chứa μ
 6: ( 40.84;  55.26) chứa μ
 7: ( 43.04;  58.43) chứa μ
 8: ( 44.34;  60.95) chứa μ
 9: ( 49.20;  59.84) chứa μ
10: ( 51.65;  61.13) TRƯỢT μ
11: ( 45.00;  56.41) chứa μ
12: ( 46.27;  59.03) chứa μ
13: ( 45.55;  62.50) chứa μ
14: ( 42.76;  56.65) chứa μ
15: ( 50.53;  64.10) TRƯỢT μ
16: ( 40.94;  51.05) chứa μ
17: ( 43.62;  51.56) chứa μ
18: ( 45.78;  64.05) chứa μ
19: ( 43.43;  55.33) chứa μ
20: ( 39.63;  57.42) chứa μ
số khoảng trượt: 2 trên 20</div>
<p>Đọc kết quả: (1) Cột "z với σ thật" luôn quanh 0.949–0.950, đúng 95% ở mọi n: công thức khoảng z đúng khi biết σ. (2) Cột "z với s" chỉ 0.8789 ở n = 5, 0.9182 ở n = 10, và 0.9406 ở n = 30: thay σ bằng s mà vẫn dùng z cho độ phủ THẤP hơn nhiều so với con số "95%" bạn tuyên bố; đây là lý do phải có phân phối t. (3) Cột "t với s" ở mọi n đều khoảng 0.951–0.952: t "trả lại" đúng 95%. (4) 20 khoảng ở dưới: hai khoảng trượt μ, tức 2/20 = 10% trượt, dao động quanh 5%. Mỗi lần dựng khoảng có thể trượt; 95% là chuyện tỉ lệ dài hạn của quy trình, KHÔNG phải xác suất của một khoảng cụ thể sau khi đã tính.</p>

<h3>🚀 Thử thách thêm</h3>
<p>Cho 15 thời gian giao đơn (phút) lệch phải, trong đó có một giá trị 31.5 là "đơn đặc biệt chậm". Khoảng t giả định tổng thể chuẩn, nhưng dữ liệu rõ ràng không chuẩn. Một cách thay thế không cần công thức là <strong>bootstrap</strong> (lấy lại mẫu có hoàn lại từ chính dữ liệu): lấy lại 15 giá trị, tính trung bình, lặp 10000 lần, rồi lấy phân vị 2.5% và 97.5% của các trung bình đó làm khoảng. Chương trình dưới làm cả hai và còn cho thấy một giá trị lạ kéo x̄ đi bao nhiêu. Phần bootstrap là kiến thức ngoài giáo trình, chỉ để mở rộng (không thi).</p>
<pre><code class="language-python">import math
import random
from statistics import mean, stdev
from tk import *

random.seed(414)
# 15 thời gian giao đơn (phút), lệch phải
x = [14.2, 15.8, 13.1, 16.5, 18.0, 14.9, 15.2, 22.7, 13.8, 17.1, 14.4, 16.0, 31.5, 15.5, 14.7]
n = len(x)
t = t_ppf(0.975, n - 1)
E = t * stdev(x) / math.sqrt(n)
print("n =", n, " x̄ =", round(mean(x), 3), " s =", round(stdev(x), 3))
print("khoảng t 95%: (", round(mean(x) - E, 3), ";", round(mean(x) + E, 3), ")")
B = 10000
boots = sorted(mean(random.choices(x, k=n)) for _ in range(B))
print("bootstrap 95% (phân vị 2.5% và 97.5% của", B, "trung bình lấy lại):")
print("(", round(boots[int(0.025 * B)], 3), ";", round(boots[int(0.975 * B) - 1], 3), ")")
print("không có giá trị 31.5: x̄ =", round(mean([v for v in x if v != 31.5]), 3))</code></pre>
<div class="out">n = 15  x̄ = 16.893  s = 4.641
khoảng t 95%: ( 14.323 ; 19.463 )
bootstrap 95% (phân vị 2.5% và 97.5% của 10000 trung bình lấy lại):
( 15.04 ; 19.44 )
không có giá trị 31.5: x̄ = 15.85</div>
<p>Hai khoảng gần nhau về tâm nhưng bootstrap (15.04; 19.44) hẹp hơn và lệch hơn khoảng t (14.32; 19.46): nó "nhìn thấy" rằng dữ liệu có đuôi phải dài nên đầu dưới chưa thể thấp tới 14.3. Bỏ riêng giá trị 31.5 thì x̄ rơi từ 16.893 xuống 15.850, tức một quan sát kéo trung bình hơn một phút: với mẫu nhỏ và lệch, khoảng t cần được đọc thận trọng. Muốn học bootstrap bài bản: <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-3-bootstrap">Statistics &amp; Data Science bài 4.3</a>.</p>

<h3>🎯 Từ bài tập tới phòng thi</h3>
<p><strong>(a) Các dạng câu về chương này trong PT/FE thật.</strong> (1) Khoảng hai phía cho trung bình khi σ đã biết, cho dữ liệu thô: phải tự tính x̄ trước rồi mới cộng trừ E. (2) Khoảng t cho trung bình khi chỉ có x̄, s, n (đề cho sẵn t<sub>α,ν</sub> làm tròn 2–3 chữ số). (3) Câu "giá trị tới hạn/percentage point nào": chọn z hay t, đuôi α hay α/2, ν = n − 1. (4) Khoảng cho tỷ lệ từ "x trong n", độ tin cậy không đẹp như 98% hay 90%. (5) Cỡ mẫu cho trung bình hoặc tỷ lệ ("how large must the sample be", "will not differ … by more than"). (6) Hỏi độ rộng khoảng (width) thay vì cận. (7) Đọc một khoảng cho sẵn và kết luận có tin được một giá trị không ("is it reasonable to conclude…", "do you believe…"), hay nhận diện câu diễn giải đúng độ tin cậy. Phương án nhiễu thường là đáp số của: dùng z thay t, dùng α thay α/2, quên √n, quên bình phương, làm tròn xuống, hiểu E là độ rộng.</p>
<p><strong>(b) Sáu câu kiểu đề thật</strong> (số khác đề thật; mọi đáp số do chương trình dưới kiểm). Làm tay trước, rồi chạy.</p>
<p><strong>Câu 1.</strong> Độ lệch chuẩn tổng thể σ = 2.5, mẫu n = 25 có x̄ = 48.6. Khoảng tin cậy hai phía 99% cho μ là? (Let z<sub>0.01</sub> = 2.326, z<sub>0.005</sub> = 2.576)<br>A. (47.437; 49.763) &nbsp; B. (47.312; 49.888) &nbsp; C. (42.160; 55.040) &nbsp; D. (47.620; 49.580)<br><strong>Đáp án: B.</strong> σ biết → z, hai phía → z<sub>0.005</sub>: E = 2.576 × 2.5 / 5 = 1.288 → (47.312; 49.888). A dùng z<sub>0.01</sub> (nhầm α với α/2, thực ra khoảng 98%); C quên chia √n (E = 2.576 × 2.5 = 6.44); D dùng 1.96 của 95%.</p>
<p><strong>Câu 2.</strong> Mẫu n = 16 từ tổng thể chuẩn, x̄ = 52, s = 6. Khoảng tin cậy hai phía 95% cho μ là? (Let z<sub>0.025</sub> = 1.96, t<sub>0.025,15</sub> = 2.131, t<sub>0.05,15</sub> = 1.753)<br>A. (49.06; 54.94) &nbsp; B. (49.37; 54.63) &nbsp; C. (51.20; 52.80) &nbsp; D. (48.80; 55.20)<br><strong>Đáp án: D.</strong> σ chưa biết → t, ν = 15, hai phía: E = 2.131 × 6 / 4 = 3.1965 → (48.80; 55.20). A dùng z (khoảng quá hẹp); B dùng t<sub>0.05,15</sub> (nhầm α với α/2); C chia cho n thay vì √n.</p>
<p><strong>Câu 3.</strong> Biết σ = 8. Cần cỡ mẫu tối thiểu bao nhiêu để ước lượng μ với biên sai số không quá 2, độ tin cậy 95% (z<sub>0.025</sub> = 1.96)?<br>A. 8 &nbsp; B. 61 &nbsp; C. 62 &nbsp; D. 246<br><strong>Đáp án: C.</strong> n = (1.96 × 8 / 2)² = 7.84² = 61.4656 → làm tròn LÊN = 62. A quên bình phương (7.84 → 8); B làm tròn xuống (khi đó E vượt 2); D hiểu 2 là độ rộng (E = 1 → 245.86 → 246).</p>
<p><strong>Câu 4.</strong> Khảo sát 400 người có 150 người chọn phương án X. Khoảng tin cậy 90% cho tỷ lệ p (Let z<sub>0.05</sub> = 1.645, z<sub>0.025</sub> = 1.96, z<sub>0.10</sub> = 1.282)?<br>A. (0.335; 0.415) &nbsp; B. (0.328; 0.422) &nbsp; C. (0.334; 0.416) &nbsp; D. (0.344; 0.406)<br><strong>Đáp án: A.</strong> p̂ = 0.375, √(0.375 × 0.625 / 400) = 0.02421, E = 1.645 × 0.02421 = 0.0398 → (0.335; 0.415). B dùng 1.96 của 95%; C thay p̂ bằng 0.5 trong căn; D dùng z<sub>0.10</sub> = 1.282 ("90% nên α = 0.10"): bẫy kinh điển, vì hai phía cần z<sub>0.05</sub>.</p>
<p><strong>Câu 5.</strong> Muốn ước lượng một tỷ lệ chưa biết với sai số không quá 0.05 ở độ tin cậy 95% (z<sub>0.025</sub> = 1.96, z<sub>0.05</sub> = 1.645). Cỡ mẫu tối thiểu?<br>A. 271 &nbsp; B. 385 &nbsp; C. 384 &nbsp; D. 1537<br><strong>Đáp án: B.</strong> Chưa biết p → p = 0.5: n = (1.96 / 0.05)² × 0.25 = 384.16 → 385. A dùng z<sub>0.05</sub> (270.60 → 271); C làm tròn xuống; D hiểu 0.05 là độ rộng (E = 0.025 → 1536.64 → 1537).</p>
<p><strong>Câu 6.</strong> Khoảng tin cậy 95% cho μ là (12.4; 15.6). Phát biểu nào ĐÚNG?<br>A. Có 95% xác suất μ nằm trong (12.4; 15.6). &nbsp; B. 95% các quan sát nằm trong (12.4; 15.6). &nbsp; C. Nếu lặp lại việc lấy mẫu nhiều lần và dựng khoảng bằng cùng cách, khoảng 95% số khoảng chứa μ. &nbsp; D. Trung bình mẫu có 95% khả năng bằng 14.0.<br><strong>Đáp án: C.</strong> Độ tin cậy là tính chất của quy trình lặp lại. A hấp dẫn nhất nhưng sai: sau khi khoảng đã tính, μ hoặc nằm trong hoặc không, không còn "xác suất"; B nhầm khoảng cho μ với khoảng chứa dữ liệu; D nhầm x̄ (đã biết = 14.0, chính giữa khoảng) với tham số.</p>
<pre><code class="language-python">import math
from tk import *

def rng(c, E):
    return f"({c - E:.3f}; {c + E:.3f})"

print("Câu 1: σ = 2.5, n = 25, x̄ = 48.6, 99%, z_0.005 = 2.576")
print("  đúng      :", rng(48.6, 2.576 * 2.5 / 5), " E =", round(2.576 * 2.5 / 5, 4))
print("  z_0.01    :", rng(48.6, 2.326 * 2.5 / 5))
print("  quên √n   :", rng(48.6, 2.576 * 2.5))
print("  z = 1.96  :", rng(48.6, 1.96 * 2.5 / 5))
t = round(t_ppf(0.975, 15), 3)
print("Câu 2: n = 16, x̄ = 52, s = 6, 95%, t_0.025,15 =", t)
print("  đúng      :", rng(52, t * 6 / 4), " E =", round(t * 6 / 4, 4))
print("  z = 1.96  :", rng(52, 1.96 * 6 / 4))
print("  t_0.05,15 =", round(t_ppf(0.95, 15), 3), ":", rng(52, round(t_ppf(0.95, 15), 3) * 6 / 4))
print("  chia n    :", rng(52, t * 6 / 16))
print("Câu 3: σ = 8, E = 2, 95%")
raw = (1.96 * 8 / 2) ** 2
print("  đúng      : n =", round(raw, 4), "→", math.ceil(raw))
print("  không bình phương:", 1.96 * 8 / 2, "→", math.ceil(1.96 * 8 / 2))
print("  làm tròn xuống:", math.floor(raw))
print("  E hiểu là độ rộng (E = 1):", round((1.96 * 8 / 1) ** 2, 4), "→", math.ceil((1.96 * 8 / 1) ** 2))
print("Câu 4: 150 trên 400, 90%, z_0.05 = 1.645")
ph = 150 / 400
se = math.sqrt(ph * (1 - ph) / 400)
print("  p̂ =", ph, " √(p̂(1 - p̂)/n) =", round(se, 5))
print("  đúng      :", rng(ph, 1.645 * se), " E =", round(1.645 * se, 5))
print("  z = 1.96  :", rng(ph, 1.96 * se))
print("  p = 0.5 trong căn:", rng(ph, 1.645 * math.sqrt(0.25 / 400)))
print("  z_0.10 = 1.282:", rng(ph, 1.282 * se))
print("Câu 5: p chưa biết, E = 0.05, 95%")
raw = (1.96 / 0.05) ** 2 * 0.25
print("  đúng      : n =", round(raw, 4), "→", math.ceil(raw))
print("  làm tròn xuống:", math.floor(raw))
raw2 = (1.96 / 0.025) ** 2 * 0.25
print("  E hiểu là độ rộng (E = 0.025):", round(raw2, 4), "→", math.ceil(raw2))
raw3 = (1.645 / 0.05) ** 2 * 0.25
print("  z = 1.645 :", round(raw3, 4), "→", math.ceil(raw3))
print("Câu 6: khái niệm — đáp án là phát biểu về quy trình lặp lại (95% các khoảng dựng cùng cách chứa μ)")</code></pre>
<div class="out">Câu 1: σ = 2.5, n = 25, x̄ = 48.6, 99%, z_0.005 = 2.576
  đúng      : (47.312; 49.888)  E = 1.288
  z_0.01    : (47.437; 49.763)
  quên √n   : (42.160; 55.040)
  z = 1.96  : (47.620; 49.580)
Câu 2: n = 16, x̄ = 52, s = 6, 95%, t_0.025,15 = 2.131
  đúng      : (48.803; 55.197)  E = 3.1965
  z = 1.96  : (49.060; 54.940)
  t_0.05,15 = 1.753 : (49.370; 54.630)
  chia n    : (51.201; 52.799)
Câu 3: σ = 8, E = 2, 95%
  đúng      : n = 61.4656 → 62
  không bình phương: 7.84 → 8
  làm tròn xuống: 61
  E hiểu là độ rộng (E = 1): 245.8624 → 246
Câu 4: 150 trên 400, 90%, z_0.05 = 1.645
  p̂ = 0.375  √(p̂(1 - p̂)/n) = 0.02421
  đúng      : (0.335; 0.415)  E = 0.03982
  z = 1.96  : (0.328; 0.422)
  p = 0.5 trong căn: (0.334; 0.416)
  z_0.10 = 1.282: (0.344; 0.406)
Câu 5: p chưa biết, E = 0.05, 95%
  đúng      : n = 384.16 → 385
  làm tròn xuống: 384
  E hiểu là độ rộng (E = 0.025): 1536.64 → 1537
  z = 1.645 : 270.6025 → 271
Câu 6: khái niệm — đáp án là phát biểu về quy trình lặp lại (95% các khoảng dựng cùng cách chứa μ)</div>
<p><strong>(c) Mẹo làm nhanh và tự kiểm.</strong> Khoảng luôn đối xứng quanh x̄ hoặc p̂, nên phương án không đối xứng là sai ngay. Tin cậy cao hơn hoặc n nhỏ hơn thì khoảng rộng hơn; nếu khoảng 90% của bạn rộng hơn khoảng 95%, bạn đã đổi chỗ. Khoảng t luôn rộng hơn khoảng z cùng số liệu. Tỷ lệ phải nằm trong [0, 1]. Cỡ mẫu: E giảm một nửa → n gấp bốn; kết quả luôn làm tròn LÊN. Ước lượng độ lớn: ở 95%, E ≈ 2 × sai số chuẩn (vì 1.96 ≈ 2) — kiểm nhanh được đáp số bằng nhẩm.</p>
<p><strong>(d) Bẫy hay sai.</strong> Chọn z<sub>α</sub> thay z<sub>α/2</sub> khi hai phía; tra t với ν = n thay n − 1; quên √n; coi E là độ rộng; quên làm tròn lên; nhập 63 thay 0.63; diễn giải "95% xác suất μ nằm trong khoảng". Luyện thêm đề thật tại <a href="/exam?course=MAS291">Phòng thi MAS291</a>.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Tình huống: trước khi ký cam kết SLA với khách, đội backend muốn nói "độ trễ trung bình của endpoint thanh toán là ... ± ... ms" chứ không chỉ đưa một con số. Quy trình thực tế: (1) kéo ngẫu nhiên n yêu cầu từ log (Postgres: <code>SELECT AVG(ms), STDDEV_SAMP(ms), COUNT(*) FROM requests</code> trên mẫu), (2) tính x̄ ± t · s/√n, (3) dùng công thức cỡ mẫu để biết cần thêm bao nhiêu log nếu khoảng còn quá rộng. Công cụ thật: Excel có <code>CONFIDENCE.T(alpha, stdev, size)</code> (cho biên sai số E dùng t) và <code>CONFIDENCE.NORM</code> (dùng z); Python dùng <code>statistics</code> như trong bài. Đoạn dưới cho thấy quy tắc "gấp bốn dữ liệu, biên sai số giảm một nửa" (số giả định):</p>
<pre><code class="language-python">import math

# Cỡ mẫu và biên sai số: gấp bốn lượng log để biên sai số giảm một nửa
s = 48.0   # độ lệch chuẩn thời gian phản hồi API ước từ log cũ (ms, số giả định)
print("  n | biên sai số 95% = 1.96 × s/√n (ms)")
for n in (25, 100, 400, 1600, 6400):
    print(f"{n:5d} | {1.96 * s / math.sqrt(n):8.3f}")
print("--- tỷ lệ lỗi 5xx: p̂ = 0.02, biên sai số 95% theo n ---")
for n in (500, 2000, 8000, 32000):
    print(f"{n:6d} | ±{1.96 * math.sqrt(0.02 * 0.98 / n):.5f}")</code></pre>
<div class="out">  n | biên sai số 95% = 1.96 × s/√n (ms)
   25 |   18.816
  100 |    9.408
  400 |    4.704
 1600 |    2.352
 6400 |    1.176
--- tỷ lệ lỗi 5xx: p̂ = 0.02, biên sai số 95% theo n ---
   500 | ±0.01227
  2000 | ±0.00614
  8000 | ±0.00307
 32000 | ±0.00153</div>
<p>Đọc kết quả: từ 25 lên 100 lên 400 lên 1600 yêu cầu, biên sai số lần lượt 18.816, 9.408, 4.704 và 2.352 ms: mỗi lần gấp bốn dữ liệu thì E giảm đúng một nửa. Tỷ lệ lỗi 2% cũng vậy: ±0.012 ở 500 yêu cầu nhưng ±0.003 ở 8000. Vì vậy ở công ty, "đo thêm cho chắc" luôn có giá giảm dần: tốn gấp bốn để được chính xác gấp đôi. Thêm một lưu ý: khoảng này chỉ đúng nếu các yêu cầu được lấy NGẪU NHIÊN và độc lập; lấy 1000 yêu cầu liên tiếp vào đúng giờ cao điểm sẽ cho khoảng "hẹp nhưng sai đối tượng".</p>
<p>Phần nền này có ở khoá Statistics &amp; Data Science: muốn hiểu sâu "95%" nghĩa gì và bootstrap, xem <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-4-khoang-tin-cay">bài 4.4</a>.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Giải thích khoảng tin cậy 95% cho người không biết thống kê."</strong> — Trả lời: "Nếu mình lặp lại việc lấy mẫu và dựng khoảng bằng cùng một cách, khoảng 95 trên 100 khoảng sẽ chứa giá trị thật. Với MỘT khoảng đã tính, mình không nói được xác suất; mình chỉ tin vào quy trình." Đừng nói "95% xác suất giá trị thật nằm trong khoảng".</li>
<li><strong>"Muốn biên sai số giảm một nửa cần thêm bao nhiêu dữ liệu?"</strong> — Trả lời: "Gấp bốn, vì E tỉ lệ với 1/√n. Nên chính xác hơn rất tốn kém; trước khi thu dữ liệu mình tính n = (z σ/E)² (σ ước từ dữ liệu cũ) để biết có khả thi không."</li>
<li><strong>"Khi nào dùng t thay z?"</strong> — Trả lời: "Khi σ chưa biết và phải dùng s; t có đuôi nặng hơn để bù bất định của s, với n − 1 bậc tự do; n càng lớn thì t càng gần z. Tổng thể cần xấp xỉ chuẩn hoặc n đủ lớn; dữ liệu lệch nặng với mẫu nhỏ thì mình cân nhắc bootstrap."</li>
</ul>

<h3>★ Nâng cao / ngoài giáo trình (không thi)</h3>
<ul>
<li><strong>Độ phủ không phải lúc nào cũng đúng bằng tên:</strong> ở Mốc dự án 6 bạn đã thấy khoảng t "95%" phủ chưa tới 95% khi dữ liệu lệch và n nhỏ. Đây là lý do trong thực tế người ta dùng bootstrap hoặc biến đổi dữ liệu (như lấy logarit) trước khi dựng khoảng.</li>
<li><strong>Khoảng cho phương sai</strong> dùng phân phối χ² (Montgomery mục 8.3, ngoài FLM MAS291); và <strong>khoảng dự báo</strong> cho MỘT quan sát mới thì rộng hơn khoảng cho trung bình (vì cộng thêm độ rung của từng quan sát). Đề MAS291 không hỏi hai thứ này.</li>
<li><strong>Khoảng cho tỷ lệ khi n nhỏ hoặc p sát 0, 1:</strong> công thức p̂ ± z√(p̂(1 − p̂)/n) kém chính xác; có công thức thay thế (khoảng Wilson, Clopper–Pearson). Ngoài giáo trình, chỉ để biết tên khi gặp trong phần mềm.</li>
<li>Khoảng tin cậy và kiểm định liên hệ trực tiếp: giá trị nằm ngoài khoảng hai phía 95% là giá trị bị bác bỏ ở mức α = 0.05. Chương 8 sẽ dùng điều này.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tình huống: thời gian build CI của dự án SWP391 (số giả định): đo 36 lần được x̄ = 120 giây, s = 18 giây. Trên giấy, dựng khoảng t 95% cho trung bình (t<sub>0.025,35</sub> = 2.030).</li>
<li>Trong 150 build có 27 build thất bại. Dựng khoảng 95% cho tỷ lệ thất bại (z<sub>0.025</sub> = 1.96).</li>
<li>Coi σ ≈ 18: cần bao nhiêu lần đo để biên sai số của trung bình không quá 2 giây ở 95%?</li>
<li>Chạy chương trình dưới và đối chiếu từng đáp số.</li>
</ol><p><strong>Đạt khi:</strong> bạn tính tay ra E = 6.09 và khoảng (113.91; 126.09); p̂ = 0.18, E = 0.0615 và khoảng (0.1185; 0.2415); n = 312 (311.17 làm tròn lên) — rồi giải thích được vì sao ở câu 3 ta làm tròn LÊN chứ không về 311.</p></div>
<pre><code class="language-python">import math
from tk import *

# Thực hành: thời gian build CI (giây), số giả định
n, xbar, s = 36, 120, 18
t = round(t_ppf(0.975, n - 1), 3)
E1 = t * s / math.sqrt(n)
print("t_0.025,35 =", t, " E =", round(E1, 4), " khoảng t 95%: (", round(xbar - E1, 3), ";", round(xbar + E1, 3), ")")
x, m = 27, 150
ph = x / m
se = math.sqrt(ph * (1 - ph) / m)
E2 = 1.96 * se
print("p̂ =", ph, " √(p̂(1 - p̂)/n) =", round(se, 5), " E =", round(E2, 5), " khoảng: (", round(ph - E2, 4), ";", round(ph + E2, 4), ")")
raw = (1.96 * s / 2) ** 2
print("cỡ mẫu để E ≤ 2 giây (σ ≈ 18):", round(raw, 3), "→", math.ceil(raw))</code></pre>
<div class="out">t_0.025,35 = 2.03  E = 6.09  khoảng t 95%: ( 113.91 ; 126.09 )
p̂ = 0.18  √(p̂(1 - p̂)/n) = 0.03137  E = 0.06148  khoảng: ( 0.1185 ; 0.2415 )
cỡ mẫu để E ≤ 2 giây (σ ≈ 18): 311.17 → 312</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">confidence interval, CI (khoảng tin cậy)</span><span class="v">khoảng tính từ mẫu, dựng bằng quy trình mà lặp lại nhiều lần thì khoảng 100(1 − α)% số khoảng chứa tham số thật.</span></div>
<div class="kv"><span class="k">confidence level (độ tin cậy)</span><span class="v">100(1 − α)%, ví dụ 95%; thuộc về quy trình, không phải xác suất của một khoảng đã tính.</span></div>
<div class="kv"><span class="k">margin of error, E (biên sai số)</span><span class="v">nửa độ rộng của khoảng: E = giá trị tới hạn × sai số chuẩn.</span></div>
<div class="kv"><span class="k">critical value (giá trị tới hạn)</span><span class="v">z<sub>α/2</sub> hoặc t<sub>α/2,n−1</sub>: điểm có diện tích α/2 ở đuôi phải.</span></div>
<div class="kv"><span class="k">degrees of freedom, ν (bậc tự do)</span><span class="v">ν = n − 1 cho khoảng t của một mẫu.</span></div>
<div class="kv"><span class="k">one-sided bound (cận một phía)</span><span class="v">cận dưới hoặc cận trên, dùng z<sub>α</sub> / t<sub>α,n−1</sub>.</span></div>
<div class="kv"><span class="k">sample size (cỡ mẫu)</span><span class="v">n = (z σ / E)² cho trung bình; n = (z / E)² p(1 − p) cho tỷ lệ; làm tròn lên.</span></div>
<div class="kv"><span class="k">coverage (độ phủ)</span><span class="v">tỉ lệ thực tế các khoảng dựng được chứa tham số thật; đếm bằng mô phỏng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Mọi bài chương 7 đi qua sáu bước: tham số nào, σ biết hay không, một hay hai phía, giá trị tới hạn đúng, tính E, tự kiểm và kết luận bằng lời.</li>
<li>Ba khoảng: x̄ ± z<sub>α/2</sub>σ/√n (biết σ), x̄ ± t<sub>α/2,n−1</sub>s/√n (chưa biết σ), p̂ ± z<sub>α/2</sub>√(p̂(1 − p̂)/n) (tỷ lệ); khoảng luôn đối xứng quanh điểm ước lượng.</li>
<li>Cỡ mẫu n = (zσ/E)² hoặc (z/E)²p(1 − p), luôn làm tròn LÊN; muốn E giảm một nửa phải gấp bốn n; chưa biết p dùng 0.5.</li>
<li>Một phía dùng α, hai phía dùng α/2; cận dưới một phía 95% cùng đầu dưới với khoảng hai phía 90%.</li>
<li>"95%" là tính chất của quy trình lặp lại; mô phỏng cho thấy z với s phủ thiếu ở n nhỏ còn t phủ đúng 95%.</li>
<li>Mốc dự án 6: đếm độ phủ trên chính bộ dữ liệu của bạn và lập kế hoạch cỡ mẫu; dữ liệu lệch với mẫu nhỏ có thể phủ dưới 95%.</li>
</ul>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Python statistics — tài liệu chính thức</span><span class="lc-sub">NormalDist, mean, stdev: các hàm dùng để dựng khoảng tin cậy trong bài.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Confidence_interval" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Confidence interval — Wikipedia</span><span class="lc-sub">Định nghĩa, cách diễn giải đúng và các hiểu lầm hay gặp (tiếng Anh, để quen từ vựng đề thi).</span></span>
</a>
<a class="link-card" href="https://openstax.org/details/books/introductory-statistics-2e" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">OpenStax — Introductory Statistics (2e)</span><span class="lc-sub">Giáo trình mở miễn phí, có chương Confidence Intervals với nhiều bài tập thêm.</span></span>
</a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-4-khoang-tin-cay">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Statistics &amp; Data Science — bài 4.4: khoảng tin cậy</span><span class="lc-sub">Muốn học sâu hơn: "95%" nghĩa là gì, mô phỏng và bootstrap.</span></span>
</a>
<a class="link-card" href="/exam?course=MAS291">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAS291</span><span class="lc-sub">Luyện đề PT/FE thật; chọn các câu về khoảng tin cậy và cỡ mẫu.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.7 — Chapter 7 quiz|||7.7 — Kiểm tra Chương 7",
      slug: "mas291-d7-7-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu kiểm tra Chương 7: khoảng tin cậy z, t và tỷ lệ, diễn giải 95%, biên sai số và cỡ mẫu.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 7 · Lesson 7.7 · Quiz — Montgomery Ch8: confidence intervals (FLM sessions 35–40)</span>
<h2>Eight questions that show whether confidence intervals really stuck</h2>
<p class="lead">Questions 1–4 follow lesson 7.3 (σ known), questions 5–6 follow lesson 7.4 (the t distribution) and questions 7–8 follow lesson 7.5 (proportions). They look like Progress Test and Final Exam items. Work each one on paper first, then pick an option.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can build x̄ ± z<sub>α/2</sub>·σ/√n and read z<sub>0.025</sub> = 1.96 (95%), z<sub>0.05</sub> = 1.645 (90%), z<sub>0.005</sub> = 2.576 (99%).</li>
<li>I can say what "95% confident" really means: about 95% of intervals built this way capture μ, not "μ is inside this one with probability 95%".</li>
<li>I can find the sample size n = (z<sub>α/2</sub>·σ/E)² and always round UP; I know that halving the margin needs 4 times the sample.</li>
<li>I can tell when to use t (σ unknown, replaced by s) with ν = n − 1 degrees of freedom, and when z is allowed.</li>
<li>I can build p̂ ± z<sub>α/2</sub>·√(p̂(1 − p̂)/n) and use p = 0.5 only when choosing n with no prior estimate.</li>
<li>I keep proportions as decimals (0.63, not 63) and never forget the square root.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — the most-missed question: reading "95%" as a probability about μ (question 2).</strong> After the interval is computed, μ is a fixed number, so it is either inside or not. The 95% belongs to the method: out of many repeated samples, about 95% of the intervals catch μ. Wrong options sound natural precisely because they say "95%" about something you can see. Ask: "what is random here — the interval or μ?"</p></div>
<h3>The chapter in one line</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">7.3</span><span class="lz-t">σ known</span><span class="lz-d">x̄ ± z·σ/√n; meaning of 95%; n = (zσ/E)², round up.</span></div>
<div class="lz-step"><span class="lz-k">7.4</span><span class="lz-t">σ unknown</span><span class="lz-d">x̄ ± t·s/√n with ν = n − 1; t is wider than z for small n.</span></div>
<div class="lz-step"><span class="lz-k">7.5</span><span class="lz-t">Proportion</span><span class="lz-d">p̂ ± z·√(p̂(1 − p̂)/n); n = (z/E)²·p(1 − p), worst case p = 0.5.</span></div>
<div class="lz-step"><span class="lz-k">Next</span><span class="lz-t">Chapter 8 — hypothesis testing</span><span class="lz-d">Same x̄, σ/√n and critical values, used to decide instead of to estimate.</span></div>
</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Questions 1–2</span><span class="lz-v">Lesson 7.3 — interval for μ with σ known; interpretation of 95%.</span></div>
<div class="lz-layer"><span class="lz-k">Questions 3–4</span><span class="lz-v">Lesson 7.3 — sample size for a margin of error; how the margin shrinks with n.</span></div>
<div class="lz-layer"><span class="lz-k">Questions 5–6</span><span class="lz-v">Lesson 7.4 — critical value t with ν = n − 1; interval with s.</span></div>
<div class="lz-layer"><span class="lz-k">Questions 7–8</span><span class="lz-v">Lesson 7.5 — interval for a proportion; sample size with no prior p.</span></div>
</div>
<h3>Keywords that tell you which method</h3>
<table><thead><tr><th>Keyword in the question</th><th>What it signals</th></tr></thead><tbody><tr><td>known σ / "standard deviation is known"</td><td>use z: x̄ ± z<sub>α/2</sub>·σ/√n.</td></tr><tr><td>sample standard deviation s / σ unknown, small n</td><td>use t with ν = n − 1: x̄ ± t<sub>α/2,n−1</sub>·s/√n.</td></tr><tr><td>two-sided 95% / 90% / 99%</td><td>z<sub>0.025</sub> = 1.96, z<sub>0.05</sub> = 1.645, z<sub>0.005</sub> = 2.576.</td></tr><tr><td>margin of error "at most E" / smallest sample size</td><td>solve for n, then round UP.</td></tr><tr><td>no prior estimate of p</td><td>use p = 0.5, so p(1 − p) = 0.25 (worst case).</td></tr><tr><td>proportion / "x of n said yes"</td><td>p̂ = x/n as a decimal; interval with √(p̂(1 − p̂)/n).</td></tr><tr><td>interpret / "95% confident"</td><td>a statement about the method over repeated samples, not about this one interval.</td></tr></tbody></table>
<p>Every answer in this quiz was verified with Python (see <code>01-quiz.py</code> in the lesson materials). Stuck on a question? Re-read the lesson named in the flow above.</p>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-6-lab"><span class="lc-ico">🧪</span><span class="lc-body"><span class="lc-title">Lesson 7.6 — Chapter 7 exercises</span><span class="lc-sub">Longer problems with full worked solutions, if the quiz showed a weak spot.</span></span></a>
<a class="link-card" href="/exam?course=MAS291"><span class="lc-ico">📝</span><span class="lc-body"><span class="lc-title">Practice exams for MAS291</span><span class="lc-sub">More real-style Progress Test and Final Exam questions.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 7 · Bài 7.7 · Kiểm tra — Montgomery Ch8: khoảng tin cậy (FLM buổi 35–40)</span>
<h2>Tám câu cho thấy khoảng tin cậy đã thật sự đọng lại chưa</h2>
<p class="lead">Câu 1–4 theo bài 7.3 (biết σ), câu 5–6 theo bài 7.4 (phân phối t) và câu 7–8 theo bài 7.5 (tỷ lệ). Các câu giống Progress Test / Final Exam. Hãy làm từng câu ra giấy trước rồi mới chọn phương án.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi dựng được x̄ ± z<sub>α/2</sub>·σ/√n và đọc được z<sub>0.025</sub> = 1.96 (95%), z<sub>0.05</sub> = 1.645 (90%), z<sub>0.005</sub> = 2.576 (99%).</li>
<li>Tôi nói đúng "tin cậy 95%" nghĩa là gì: khoảng 95% số khoảng dựng theo cách này chứa μ, chứ không phải "μ nằm trong khoảng này với xác suất 95%".</li>
<li>Tôi tìm được cỡ mẫu n = (z<sub>α/2</sub>·σ/E)² và luôn làm tròn LÊN; tôi biết muốn giảm biên một nửa thì cần mẫu gấp 4.</li>
<li>Tôi phân biệt được khi nào dùng t (chưa biết σ, thay bằng s) với ν = n − 1 bậc tự do (degrees of freedom), khi nào được dùng z.</li>
<li>Tôi dựng được p̂ ± z<sub>α/2</sub>·√(p̂(1 − p̂)/n) và chỉ dùng p = 0.5 khi chọn n mà chưa có ước lượng trước.</li>
<li>Tôi viết tỷ lệ dạng số thập phân (0.63, không phải 63) và không bao giờ quên dấu căn.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — câu hay sai nhất: hiểu "95%" là xác suất về μ (câu 2).</strong> Khi khoảng đã tính xong, μ là một số cố định nên hoặc nằm trong hoặc không. Con số 95% thuộc về phương pháp: lặp lại nhiều mẫu thì khoảng 95% số khoảng bắt được μ. Phương án sai nghe rất tự nhiên vì nó gắn "95%" vào thứ bạn nhìn thấy. Hãy tự hỏi: "cái gì ngẫu nhiên ở đây — khoảng hay μ?"</p></div>
<h3>Mạch chương 7 trong một dòng</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">7.3</span><span class="lz-t">Biết σ</span><span class="lz-d">x̄ ± z·σ/√n; ý nghĩa của 95%; n = (zσ/E)², làm tròn lên.</span></div>
<div class="lz-step"><span class="lz-k">7.4</span><span class="lz-t">Chưa biết σ</span><span class="lz-d">x̄ ± t·s/√n với ν = n − 1; t rộng hơn z khi n nhỏ.</span></div>
<div class="lz-step"><span class="lz-k">7.5</span><span class="lz-t">Tỷ lệ</span><span class="lz-d">p̂ ± z·√(p̂(1 − p̂)/n); n = (z/E)²·p(1 − p), trường hợp xấu nhất p = 0.5.</span></div>
<div class="lz-step"><span class="lz-k">Tiếp</span><span class="lz-t">Chương 8 — kiểm định giả thuyết</span><span class="lz-d">Cùng x̄, σ/√n và giá trị tới hạn, nhưng dùng để ra quyết định thay vì ước lượng.</span></div>
</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Câu 1–2</span><span class="lz-v">Bài 7.3 — khoảng cho μ khi biết σ; diễn giải 95%.</span></div>
<div class="lz-layer"><span class="lz-k">Câu 3–4</span><span class="lz-v">Bài 7.3 — cỡ mẫu theo biên sai số; biên co lại thế nào theo n.</span></div>
<div class="lz-layer"><span class="lz-k">Câu 5–6</span><span class="lz-v">Bài 7.4 — giá trị tới hạn t với ν = n − 1; khoảng dùng s.</span></div>
<div class="lz-layer"><span class="lz-k">Câu 7–8</span><span class="lz-v">Bài 7.5 — khoảng cho tỷ lệ; cỡ mẫu khi chưa có p.</span></div>
</div>
<h3>Từ khoá báo hiệu phương pháp</h3>
<table><thead><tr><th>Từ khoá trong đề</th><th>Báo hiệu</th></tr></thead><tbody><tr><td>known σ / "standard deviation is known"</td><td>biết σ: dùng z, x̄ ± z<sub>α/2</sub>·σ/√n.</td></tr><tr><td>sample standard deviation s / σ unknown, small n</td><td>độ lệch chuẩn mẫu s / chưa biết σ, n nhỏ: dùng t với ν = n − 1, x̄ ± t<sub>α/2,n−1</sub>·s/√n.</td></tr><tr><td>two-sided 95% / 90% / 99%</td><td>hai phía: z<sub>0.025</sub> = 1.96, z<sub>0.05</sub> = 1.645, z<sub>0.005</sub> = 2.576.</td></tr><tr><td>margin of error "at most E" / smallest sample size</td><td>biên sai số "tối đa E" / cỡ mẫu nhỏ nhất: giải ra n rồi làm tròn LÊN.</td></tr><tr><td>no prior estimate of p</td><td>chưa có ước lượng trước của p: dùng p = 0.5, p(1 − p) = 0.25 (trường hợp xấu nhất).</td></tr><tr><td>proportion / "x of n said yes"</td><td>tỷ lệ: p̂ = x/n dạng thập phân; khoảng với √(p̂(1 − p̂)/n).</td></tr><tr><td>interpret / "95% confident"</td><td>diễn giải / "tin cậy 95%": phát biểu về phương pháp qua nhiều mẫu lặp lại, không phải về riêng khoảng này.</td></tr></tbody></table>
<p>Mọi đáp án của bài kiểm tra này đã được kiểm bằng Python (tệp <code>01-quiz.py</code> trong tài liệu bài). Kẹt ở câu nào thì đọc lại bài tương ứng trong mạch trên.</p>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-6-lab"><span class="lc-ico">🧪</span><span class="lc-body"><span class="lc-title">Bài 7.6 — Bài tập chương 7</span><span class="lc-sub">Bài dài hơn có lời giải từng bước, nếu quiz lộ ra chỗ yếu.</span></span></a>
<a class="link-card" href="/exam?course=MAS291"><span class="lc-ico">📝</span><span class="lc-body"><span class="lc-title">Phòng thi MAS291</span><span class="lc-sub">Thêm câu Progress Test và Final Exam kiểu đề thật.</span></span></a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 900,
        "questions": [
          {
            "question": "The response time of an API is known to have standard deviation σ = 30 ms. A random sample of n = 36 requests has mean x̄ = 250 ms. Find a 95% two-sided confidence interval for the true mean response time μ (z0.025 = 1.96).|||Thời gian phản hồi của một API có độ lệch chuẩn đã biết σ = 30 ms. Một mẫu ngẫu nhiên n = 36 request có trung bình x̄ = 250 ms. Tìm khoảng tin cậy hai phía 95% cho trung bình thật μ (z0.025 = 1.96).",
            "options": [
              "(241.78, 258.22)|||(241.78, 258.22)",
              "(240.20, 259.80)|||(240.20, 259.80)",
              "(191.20, 308.80)|||(191.20, 308.80)",
              "(237.12, 262.88)|||(237.12, 262.88)"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: σ is known, so x̄ ± z0.025·σ/√n = 250 ± 1.96·30/6 = 250 ± 9.80 = (240.20, 259.80). (241.78, 258.22) uses z = 1.645, which is a 90% interval; (191.20, 308.80) uses σ instead of σ/√n (the width of one request, not of the average); (237.12, 262.88) uses z = 2.576, a 99% interval.|||VI: σ đã biết nên x̄ ± z0.025·σ/√n = 250 ± 1.96·30/6 = 250 ± 9.80 = (240.20, 259.80). (241.78, 258.22) dùng z = 1.645 nên chỉ là khoảng 90%; (191.20, 308.80) dùng σ thay vì σ/√n (độ rộng của một request chứ không phải của trung bình); (237.12, 262.88) dùng z = 2.576, là khoảng 99%."
          },
          {
            "question": "From one sample, a 95% confidence interval for a population mean μ is (240.20, 259.80). Which statement is the correct interpretation of “95% confidence”?|||Từ một mẫu, khoảng tin cậy 95% cho trung bình tổng thể μ là (240.20, 259.80). Phát biểu nào diễn giải ĐÚNG “độ tin cậy 95%”?",
            "options": [
              "There is a 95% probability that μ lies between 240.20 and 259.80.|||Có xác suất 95% để μ nằm giữa 240.20 và 259.80.",
              "95% of all individual measurements lie between 240.20 and 259.80.|||95% các giá trị đo riêng lẻ nằm giữa 240.20 và 259.80.",
              "95% of future sample means will fall between 240.20 and 259.80.|||95% các trung bình mẫu tương lai sẽ rơi vào khoảng 240.20 đến 259.80.",
              "If we repeated the sampling many times and built an interval the same way each time, about 95% of those intervals would contain μ.|||Nếu lặp lại việc lấy mẫu nhiều lần và mỗi lần dựng khoảng cùng một cách, khoảng 95% số khoảng đó sẽ chứa μ."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: The 95% describes the method: over many repeated samples about 95% of the intervals capture μ (a simulation of 1000 intervals gave 957). Option A is the most tempting, but μ is a fixed number, so once the interval is computed it either contains μ or not; B confuses an interval for the mean with the spread of individual values; C confuses it with the distribution of x̄.|||VI: 95% mô tả phương pháp: lặp lại nhiều mẫu thì khoảng 95% số khoảng chứa μ (mô phỏng 1000 khoảng cho 957). Phương án A hấp dẫn nhất nhưng sai vì μ là một số cố định: khoảng đã tính xong thì hoặc chứa μ hoặc không; B nhầm khoảng cho trung bình với độ phân tán của từng giá trị; C nhầm với phân phối của x̄."
          },
          {
            "question": "A population is normal with σ = 15. What is the smallest sample size n that makes the 95% confidence interval for μ have a margin of error of at most E = 2 (z0.025 = 1.96)?|||Một tổng thể chuẩn có σ = 15. Cỡ mẫu n nhỏ nhất để khoảng tin cậy 95% cho μ có biên sai số (margin of error) tối đa E = 2 là bao nhiêu (z0.025 = 1.96)?",
            "options": [
              "217|||217",
              "216|||216",
              "153|||153",
              "55|||55"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: n ≥ (z0.025·σ/E)² = (1.96·15/2)² = 14.7² = 216.09, and sample size is always rounded UP, so n = 217. 216 is the tempting wrong option (rounding to nearest gives a margin slightly above 2); 153 uses z = 1.645 (90%); 55 puts 2E in place of E.|||VI: n ≥ (z0.025·σ/E)² = (1.96·15/2)² = 14.7² = 216.09, cỡ mẫu luôn LÀM TRÒN LÊN nên n = 217. 216 là phương án hấp dẫn nhưng sai (làm tròn gần nhất làm biên sai số lớn hơn 2 một chút); 153 dùng z = 1.645 (độ tin cậy 90%); 55 thay E bằng 2E."
          },
          {
            "question": "With n = 25 and σ known, a 95% confidence interval for μ has a margin of error of 4. To make the margin of error 2 (same confidence level, same σ), what sample size is needed?|||Với n = 25 và σ đã biết, khoảng tin cậy 95% cho μ có biên sai số bằng 4. Để biên sai số còn 2 (cùng độ tin cậy, cùng σ) thì cần cỡ mẫu bao nhiêu?",
            "options": [
              "50|||50",
              "75|||75",
              "100|||100",
              "200|||200"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: The margin is z·σ/√n, so it shrinks like 1/√n. Halving it needs √n twice as large, so n is multiplied by 4: 25 × 4 = 100. 50 is the tempting wrong option (doubling n only divides the margin by √2 ≈ 1.41); 75 adds three times the old n instead of multiplying by 4; 200 multiplies by 8.|||VI: Biên sai số là z·σ/√n nên giảm theo 1/√n. Muốn giảm một nửa thì √n phải gấp đôi, tức n nhân với 4: 25 × 4 = 100. 50 là phương án hấp dẫn nhưng sai (gấp đôi n chỉ chia biên cho √2 ≈ 1.41); 75 là cộng thêm 3 lần n cũ thay vì nhân 4; 200 là nhân 8."
          },
          {
            "question": "A sample of n = 12 measurements comes from a normal population with unknown σ. Which critical value is used for a 95% two-sided confidence interval for μ?|||Một mẫu n = 12 phép đo lấy từ tổng thể chuẩn, σ chưa biết. Giá trị tới hạn nào được dùng cho khoảng tin cậy hai phía 95% của μ?",
            "options": [
              "t0.025,12 = 2.179|||t0.025,12 = 2.179",
              "t0.025,10 = 2.228|||t0.025,10 = 2.228",
              "z0.025 = 1.960|||z0.025 = 1.960",
              "t0.025,11 = 2.201|||t0.025,11 = 2.201"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: σ is unknown and n is small, so use the t distribution with ν = n − 1 = 11 degrees of freedom: t0.025,11 = 2.201. 2.179 (ν = 12) is the tempting wrong option from looking up n instead of n − 1; 2.228 uses ν = 10 (n − 2); 1.960 is z, valid only when σ is known (or n is very large).|||VI: σ chưa biết và n nhỏ nên dùng phân phối t với bậc tự do ν = n − 1 = 11: t0.025,11 = 2.201. 2.179 (ν = 12) là phương án hấp dẫn nhưng sai do tra n thay vì n − 1; 2.228 dùng ν = 10 (n − 2); 1.960 là z, chỉ đúng khi biết σ (hoặc n rất lớn)."
          },
          {
            "question": "A random sample of n = 16 batteries from a normal population gives x̄ = 82.4 hours and s = 6.4 hours. Find a 95% two-sided confidence interval for the mean life μ (t0.025,15 = 2.131).|||Một mẫu ngẫu nhiên n = 16 viên pin từ tổng thể chuẩn cho x̄ = 82.4 giờ và s = 6.4 giờ. Tìm khoảng tin cậy hai phía 95% cho tuổi thọ trung bình μ (t0.025,15 = 2.131).",
            "options": [
              "(78.99, 85.81)|||(78.99, 85.81)",
              "(79.26, 85.54)|||(79.26, 85.54)",
              "(79.01, 85.79)|||(79.01, 85.79)",
              "(81.55, 83.25)|||(81.55, 83.25)"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: x̄ ± t0.025,15·s/√n = 82.4 ± 2.131·6.4/4 = 82.4 ± 3.41 = (78.99, 85.81). (79.26, 85.54) uses z = 1.96, which makes the interval too narrow for a small sample; (79.01, 85.79) uses ν = 16 (t = 2.120) instead of ν = 15, the tempting near-miss; (81.55, 83.25) divides by n instead of √n.|||VI: x̄ ± t0.025,15·s/√n = 82.4 ± 2.131·6.4/4 = 82.4 ± 3.41 = (78.99, 85.81). (79.26, 85.54) dùng z = 1.96 nên khoảng quá hẹp với mẫu nhỏ; (79.01, 85.79) dùng ν = 16 (t = 2.120) thay vì ν = 15, phương án gần đúng nên dễ chọn nhầm; (81.55, 83.25) chia cho n thay vì √n."
          },
          {
            "question": "In a random sample of 400 students, 252 say they use the university app daily. Find a 95% two-sided large-sample confidence interval for the true proportion p (z0.025 = 1.96).|||Trong một mẫu ngẫu nhiên 400 sinh viên, có 252 người nói dùng app của trường mỗi ngày. Tìm khoảng tin cậy hai phía 95% (mẫu lớn) cho tỷ lệ thật p (z0.025 = 1.96).",
            "options": [
              "(0.5903, 0.6697)|||(0.5903, 0.6697)",
              "(0.5810, 0.6790)|||(0.5810, 0.6790)",
              "(0.5827, 0.6773)|||(0.5827, 0.6773)",
              "(0.6289, 0.6311)|||(0.6289, 0.6311)"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: p̂ = 252/400 = 0.63; SE = √(0.63·0.37/400) = 0.0241; margin = 1.96·0.0241 = 0.0473; interval (0.5827, 0.6773). (0.5810, 0.6790) puts p = 0.5 in the standard error, the tempting shortcut that is only for choosing n; (0.5903, 0.6697) uses z = 1.645 (90%); (0.6289, 0.6311) forgets the square root.|||VI: p̂ = 252/400 = 0.63; SE = √(0.63·0.37/400) = 0.0241; biên = 1.96·0.0241 = 0.0473; khoảng (0.5827, 0.6773). (0.5810, 0.6790) đặt p = 0.5 vào sai số chuẩn, lối tắt hấp dẫn nhưng chỉ dành cho việc chọn n; (0.5903, 0.6697) dùng z = 1.645 (90%); (0.6289, 0.6311) quên căn bậc hai."
          },
          {
            "question": "A survey will estimate the proportion of students who prefer online exams, with no prior estimate of p. What is the smallest n so that the 95% confidence interval has a margin of error of at most 0.03 (z0.025 = 1.96)?|||Một khảo sát ước lượng tỷ lệ sinh viên thích thi online, chưa có ước lượng trước của p. Cỡ mẫu n nhỏ nhất để khoảng tin cậy 95% có biên sai số tối đa 0.03 là bao nhiêu (z0.025 = 1.96)?",
            "options": [
              "1067|||1067",
              "1068|||1068",
              "4269|||4269",
              "267|||267"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: With no prior p use the worst case p = 0.5: n ≥ (z0.025/E)²·0.5·0.5 = (1.96/0.03)²·0.25 = 1067.07, rounded UP to 1068. 1067 is the tempting wrong option (rounding down); 4269 forgets the factor p(1 − p) = 0.25; 267 puts 2E in place of E.|||VI: Chưa có p thì dùng trường hợp xấu nhất p = 0.5: n ≥ (z0.025/E)²·0.5·0.5 = (1.96/0.03)²·0.25 = 1067.07, LÀM TRÒN LÊN thành 1068. 1067 là phương án hấp dẫn nhưng sai (làm tròn xuống); 4269 quên nhân p(1 − p) = 0.25; 267 thay E bằng 2E."
          }
        ]
      },
    },
  ],
};
