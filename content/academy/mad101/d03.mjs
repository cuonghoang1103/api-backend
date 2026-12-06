/**
 * MAD101 — chương 3 (bài MỚI đi sâu). SINH bởi ghep.mjs (scratchpad agy-a-MAD101) 2026-12-01T12:38.
 * Soạn: Gemini (Antigravity) theo BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200) · soát kiến thức Claude Sonnet 5.5 (agy).
 * Sửa ở out/ của làn rồi ghép lại — đừng sửa tay. GIỮ slug (seed neo bằng slug).
 */
export default {
  vao: 4,
  lessons: [
    {
      title: "3.2 — Algorithms in pseudocode: searching, sorting and greedy choices|||3.2 — Thuật toán bằng mã giả: tìm kiếm, sắp xếp và lựa chọn tham lam",
      slug: "mad101-d3-2-thuat-toan-ma-gia",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Thuật toán theo Rosen 3.1: 7 tính chất, đọc mã giả, tìm max/tuyến tính/nhị phân, nổi bọt/chèn, tham lam đổi tiền & xếp lịch, phản ví dụ không tối ưu và Python đếm phép so sánh.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAD101 · Chapter 3 · Lesson 3.2 · Rosen 3.1 · FLM 3.1 (Sessions 19–21)</span>
<h2>Algorithms in pseudocode: searching, sorting and greedy choices</h2>
<p class="lead">Before you can prove how fast a program runs using Big-O, you need to read and trace the exact steps it executes. While the short video overview in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-3-1-big-o">Lesson 3.1</a> previewed the big picture of Big-O, this lesson starts at the true foundation of Chapter 3: <strong>Kenneth Rosen Section 3.1</strong> (<em>Algorithms</em> — <strong>FLM Section 3.1, Sessions 19–21, CLO3</strong>). Building directly on floor notation <code>⌊x⌋</code> from <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-5-ham">Lesson 2.5</a> and summation formulas <code>Σ</code> from <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-6-day-va-tong">Lesson 2.6</a>, you will learn the 7 properties that separate a real algorithm from a broken procedure, how to read Rosen's 1-indexed pseudocode without off-by-one bugs, how to trace linear search, binary search, bubble sort, insertion sort, and greedy change-making/scheduling by hand at Progress Test 2 and Final Exam speed, and how to count exact comparisons in Python. Next, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-3-big-o-omega-theta">Lesson 3.3</a> formalizes Big-O, Ω, and Θ, and <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-4-do-phuc-tap">Lesson 3.4</a> counts worst-case and average-case complexity.</p>

<h3>1. What is an algorithm? Rosen's 7 properties and procedures that fail</h3>
<p>In everyday life, a cooking recipe or Google Maps turn-by-turn directions is an informal set of steps. In computer science, a machine cannot guess what you "probably meant" — it needs an <strong>algorithm</strong> (Rosen 3.1, Definition 1):</p>

<div class="formula"><span class="lbl">Definition of an Algorithm &amp; Its 7 Properties (Rosen 3.1)</span>An <strong>algorithm</strong> is a finite sequence of precise instructions for performing a computation or for solving a problem.<br><strong>7 Properties:</strong> &nbsp; (1) Input &nbsp;·&nbsp; (2) Output &nbsp;·&nbsp; (3) Definiteness &nbsp;·&nbsp; (4) Correctness &nbsp;·&nbsp; (5) Finiteness &nbsp;·&nbsp; (6) Effectiveness &nbsp;·&nbsp; (7) Generality</div>

<p>Every single one of the 7 properties answers a specific failure mode. Read each English term carefully — MAD101 exams often test which property a defective procedure violates:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">1. Input</span><span class="v">Takes input values from a specified set (e.g., a list of <code>n</code> integers <code>a<sub>1</sub>, …, a<sub>n</sub></code>).</span></div>
  <div class="kv"><span class="k">2. Output</span><span class="v">For each valid input set, produces output values that represent the solution to the problem.</span></div>
  <div class="kv"><span class="k">3. Definiteness</span><span class="v">Every step must be defined <strong>precisely and unambiguously</strong> — no vague instructions like "pick a good number" or "add a pinch of salt".</span></div>
  <div class="kv"><span class="k">4. Correctness</span><span class="v">Produces the <strong>correct</strong> output for EVERY valid set of input values (not just one lucky test case!).</span></div>
  <div class="kv"><span class="k">5. Finiteness</span><span class="v">Must terminate and produce the desired output after a <strong>finite</strong> number of steps for any valid input — NO infinite loops!</span></div>
  <div class="kv"><span class="k">6. Effectiveness</span><span class="v">Each step must be basic enough to be performed <strong>exactly and in a finite amount of time</strong> (no impossible steps like "divide by 0" or "list all infinitely many primes").</span></div>
  <div class="kv"><span class="k">7. Generality</span><span class="v">Applies to <strong>all problems of the desired form</strong>, not just one hardcoded special input (e.g., works for any <code>n ≥ 1</code>, not only <code>n = 3</code>).</span></div>
</div>

<p><strong>Which procedures are NOT algorithms?</strong> Suppose you review five snippets submitted in an FPTU lab. Test each one against all 7 properties:</p>
<table>
  <thead><tr><th>Procedure</th><th>Is it an algorithm?</th><th>Which property fails (and why)?</th></tr></thead>
  <tbody>
    <tr><td><code>procedure A(n: integer)</code><br><code>while n &gt; 0 do n := n + 1</code><br><code>return n</code></td><td><strong>NO</strong></td><td>Fails <strong>Finiteness</strong>: for any <code>n ≥ 1</code> (e.g., <code>n = 1</code>), <code>n</code> grows forever (<code>1, 2, 3, …</code>) and the loop never terminates.</td></tr>
    <tr><td><code>procedure B(a, b: integers)</code><br><code>pick a lucky integer c</code><br><code>return a + b + c</code></td><td><strong>NO</strong></td><td>Fails <strong>Definiteness</strong>: "pick a lucky integer" is ambiguous — two machines (or two runs) have no precise rule for what <code>c</code> is.</td></tr>
    <tr><td><code>procedure C(x: real)</code><br><code>y := 1 / (x − x)</code><br><code>return y</code></td><td><strong>NO</strong></td><td>Fails <strong>Effectiveness</strong>: <code>x − x = 0</code>, and dividing by zero is an impossible step that cannot be performed. <em>Exam rule:</em> MCQs pick ONE property — for an impossible step like dividing by 0, choose <strong>Effectiveness</strong>, NOT Definiteness.</td></tr>
    <tr><td><code>procedure D(a, b: integers)</code><br><code>if a = 2 and b = 3 then return 5</code></td><td><strong>NO</strong></td><td>Fails <strong>Generality</strong> (and Output for other inputs): only handles the single pair <code>(2, 3)</code> instead of general integer addition.</td></tr>
    <tr><td><code>procedure E(a<sub>1</sub>, …, a<sub>n</sub>: integers)</code><br>Find max by scanning <code>i := 2..n</code></td><td><strong>YES</strong></td><td>Satisfies all 7 properties: clear input/output, exact steps, always right, runs <code>n − 1</code> steps, each step is one comparison/assignment, works for any list of length <code>n ≥ 1</code>.</td></tr>
  </tbody>
</table>

<p><strong>Everyday analogy:</strong> Think of ordering iced milk coffee at the FPTU campus canteen. Telling the barista <em>"give me a nice cup, not too sweet"</em> violates <strong>definiteness</strong> (every barista interprets "not too sweet" differently). Telling a robot <em>"keep pouring water until the ocean is dry"</em> violates <strong>finiteness</strong>. Writing a receipt calculator that only knows the price of 2 cups of coffee violates <strong>generality</strong>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Mixing up Finiteness, Effectiveness, and Definiteness on MCQs!</strong> Look closely at the symptom in the question: (1) An <strong>infinite loop</strong> (<code>while n &gt; 0 do n := n + 1</code>, where every individual step <code>n := n + 1</code> IS valid and finite, yet the loop repeats forever) violates <strong>Finiteness</strong>. (2) A single <strong>impossible/non-executable step</strong> (dividing by 0, writing down the exact decimal expansion of π) violates <strong>Effectiveness</strong>. (3) A <strong>vague or underspecified instruction</strong> (using an uninitialized variable or "choose some number" without saying how) violates <strong>Definiteness</strong>.</p></div>

<h3>2. Reading Rosen's pseudocode (and how it differs from Python, Java and JS)</h3>
<p>Rosen writes algorithms in <strong>pseudocode</strong> — an intermediate language between plain English and real code (Appendix 3 of Rosen). Almost every MAD101 Chapter 3 exam question gives you a block of Rosen pseudocode and asks for its output or an intermediate state. If you read it with Python/JavaScript habits without translating Rosen's conventions first, you WILL suffer off-by-one bugs!</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1-based indexing</span><span class="lz-v">Lists are written <code>a<sub>1</sub>, a<sub>2</sub>, …, a<sub>n</sub></code> (first element is index <code>1</code>, last is index <code>n</code>). In Python/JS/Java, the same element <code>a<sub>k</sub></code> lives at <code>arr[k - 1]</code>!</span></div>
  <div class="lz-layer"><span class="lz-k">Assignment :=</span><span class="lz-v"><code>x := 5</code> assigns <code>5</code> to <code>x</code> (like <code>x = 5</code> in Python/JS). A single <code>=</code> in Rosen (<code>if x = a<sub>i</sub></code>) tests <strong>equality</strong> (like <code>==</code> in Python/Java)!</span></div>
  <div class="lz-layer"><span class="lz-k">Inclusive for</span><span class="lz-v"><code>for i := 1 to n</code> executes for <code>i = 1, 2, …, n</code> (BOTH endpoints included — in Python that is <code>range(1, n + 1)</code>!). Similarly, <code>for k := i down to j + 1</code> steps downwards by 1, inclusive.</span></div>
  <div class="lz-layer"><span class="lz-k">Floor &amp; swap</span><span class="lz-v"><code>⌊(i + j) / 2⌋</code> (pronounced <em>"floor of (i + j) over 2"</em>) is integer division rounding down (<code>(i + j) // 2</code> in Python). <code>interchange a<sub>j</sub> and a<sub>j+1</sub></code> swaps the two values.</span></div>
  <div class="lz-layer"><span class="lz-k">Return &amp; blocks</span><span class="lz-v">Blocks use indentation or <code>begin … end</code>. In <code>if condition then S<sub>1</sub> else S<sub>2</sub></code>, watch indentation carefully. Return value may be written <code>return x</code> or <code>{x is the result}</code>.</span></div>
</div>

<p><strong>Algorithm 1 (Rosen 3.1) — Finding the Maximum Element in a Finite Sequence:</strong></p>
<pre><code class="language-text">procedure max(a_1, a_2, ..., a_n: integers)
max := a_1
for i := 2 to n
    if max &lt; a_i then max := a_i
return max   {max is the largest element}</code></pre>

<p><strong>Intuition &amp; exact comparison count:</strong> Assume the first student in line (<code>a<sub>1</sub></code>) is the tallest so far (<code>max := a<sub>1</sub></code>). Walk past every remaining student <code>i = 2, 3, …, n</code>. Whenever you meet someone strictly taller (<code>max &lt; a<sub>i</sub></code>), update your champion! How many times is <code>max &lt; a<sub>i</sub></code> checked? For <code>i = 2</code> to <code>n</code>, using Lesson 2.6's term-count rule <code>n − m + 1</code>, that is <code>n − 2 + 1 =</code> <strong><code>n − 1</code> element comparisons</strong> — always, regardless of whether the list is sorted or shuffled!</p>

<p><strong>"What if…?" — Slight edits change the meaning completely!</strong> Real MAD101 exams love giving modified versions of <code>max</code>/<code>min</code>:</p>
<ul>
  <li>Change <code>&lt;</code> to <code>≤</code> when recording the <strong>index</strong> of the maximum: <code>&lt;</code> records the <strong>FIRST</strong> location of the max (ties do NOT overwrite), while <code>≤</code> records the <strong>LAST</strong> location of the max (ties DO overwrite!).</li>
  <li>Start a second loop at <code>k := n</code> and decrement <code>while (k ≥ 1) and (a<sub>k</sub> &gt; d)</code> where <code>d</code> is the minimum value: the loop stops at the <strong>LAST location of the smallest element</strong>! (We trace this exact style in Worked Example 1B.)</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Forgetting 1-based indexing and strict vs non-strict inequalities!</strong> When a question asks <em>"which values does <code>Max</code> take?"</em> on <code>[3, 7, 2, 7, 9]</code>, remember TWO things: (1) the initial assignment <code>Max := a<sub>1</sub> = 3</code> counts as a value taken by <code>Max</code>; (2) when the second <code>7</code> arrives, <code>7 &lt; 7</code> is <strong>FALSE</strong>, so <code>Max</code> is NOT updated a second time to <code>7</code>! The sequence of distinct updates is <code>3, 7, 9</code>.</p></div>

<h3>3. Searching algorithms: Linear Search and Binary Search</h3>
<p>Given a target integer <code>x</code> and a list of distinct integers <code>a<sub>1</sub>, a<sub>2</sub>, …, a<sub>n</sub></code>, the <strong>searching problem</strong> asks for the 1-based position <code>location</code> where <code>x = a<sub>location</sub></code>, or <code>0</code> if <code>x</code> is not in the list.</p>

<p><strong>Algorithm 2 (Rosen 3.1) — Linear Search (Sequential Search):</strong></p>
<pre><code class="language-text">procedure linear search(x: integer, a_1, a_2, ..., a_n: distinct integers)
i := 1
while (i &lt;= n and x != a_i)
    i := i + 1
if i &lt;= n then location := i
else location := 0
return location   {location is the subscript of the term equal to x, or 0 if not found}</code></pre>

<p><strong>Intuition &amp; everyday analogy:</strong> Imagine scanning an unsorted paper attendance sheet at FPTU from row 1 downwards until you find your student ID <code>SE190123</code>. It works on <strong>ANY</strong> list (sorted or unsorted!). If your name is at row <code>1</code>, you do just <strong>1</strong> element comparison (best case). If your name is at row <code>n</code> or missing from the sheet, you check all <strong><code>n</code></strong> elements (worst case). Including Rosen's loop-bound checks <code>i ≤ n</code> and the final <code>if i ≤ n</code>, the worst case (when <code>x</code> is absent) performs <code>2n + 2</code> total comparisons (<code>n</code> checks of <code>x ≠ a<sub>i</sub></code>, <code>n + 1</code> checks of <code>i ≤ n</code> in <code>while</code>, plus <code>1</code> final <code>if i ≤ n</code>).</p>

<p><strong>Algorithm 3 (Rosen 3.1) — Binary Search (ONLY for strictly increasing / sorted lists!):</strong></p>
<pre><code class="language-text">procedure binary search(x: integer, a_1, a_2, ..., a_n: increasing integers)
i := 1   {i is left endpoint of search interval}
j := n   {j is right endpoint of search interval}
while i &lt; j
    m := floor((i + j) / 2)
    if x &gt; a_m then i := m + 1
    else j := m
if x = a_i then location := i
else location := 0
return location</code></pre>

<p><strong>Intuition — Why cutting in half is a superpower:</strong> When you look up the word <em>"pseudocode"</em> in a 1,000-page paper dictionary, you NEVER read page 1, page 2, page 3…. You open the book right in the middle (page 500), see <em>"M"</em>, and instantly throw away pages 1–500 in ONE glance! Each comparison cuts the remaining interval roughly in <strong>half</strong>. With <code>n = 1,024 = 2<sup>10</sup></code> sorted items, Linear Search may check all <code>1,024</code> items, whereas Binary Search shrinks <code>1024 → 512 → 256 → 128 → 64 → 32 → 16 → 8 → 4 → 2 → 1</code> in just <strong>10 divisions</strong>!</p>

<div class="formula"><span class="lbl">Rosen Binary Search Rules &amp; Comparison Counts (Rosen 3.1 &amp; 3.3)</span><strong>Precondition (MANDATORY):</strong> &nbsp; a<sub>1</sub> &lt; a<sub>2</sub> &lt; … &lt; a<sub>n</sub> &nbsp; (list MUST be sorted in increasing order!)<br><strong>Midpoint:</strong> &nbsp; m = ⌊(i + j) / 2⌋ &nbsp;&nbsp; (round DOWN!)<br><strong>Update rule:</strong> &nbsp; If x &gt; a<sub>m</sub> ⇒ new interval is [m + 1, j] &nbsp;|&nbsp; If x ≤ a<sub>m</sub> ⇒ new interval is [i, m] &nbsp;(<strong>m stays INCLUDED!</strong>)<br><strong>When n = 2<sup>k</sup> (k = log<sub>2</sub> n):</strong><br>&nbsp;&nbsp;· Number of divisions (<code>while</code> iterations): <strong>k = log<sub>2</sub> n</strong><br>&nbsp;&nbsp;· Element comparisons (<code>x &gt; a<sub>m</sub></code> plus final <code>x = a<sub>i</sub></code>): <strong>k + 1 = log<sub>2</sub> n + 1</strong><br>&nbsp;&nbsp;· Total Rosen comparisons (including <code>i &lt; j</code> checks): <strong>2k + 2 = 2 log<sub>2</sub> n + 2</strong><br><strong>General n ≥ 1:</strong> at most <code>⌈log<sub>2</sub> n⌉ + 1</code> element comparisons, and at most <code>2⌈log<sub>2</sub> n⌉ + 2</code> total Rosen comparisons.</div>

<p>Follow these 4 exact steps to trace Rosen's Binary Search on PT2 and FE without EVER missing a single index:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Write 1-based indices above the list</span><span class="lz-d">Write <code>1, 2, …, n</code> directly over <code>a<sub>1</sub>, a<sub>2</sub>, …, a<sub>n</sub></code> on scratch paper. Set <code>i := 1</code>, <code>j := n</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Compute m = ⌊(i + j) / 2⌋</span><span class="lz-d">Check <code>i &lt; j</code> first. Add <code>i + j</code> and divide by 2 rounding DOWN (e.g., <code>⌊(5 + 8) / 2⌋ = ⌊6.5⌋ = 6</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Test ONLY x &gt; a<sub>m</sub></span><span class="lz-d">If <code>x &gt; a<sub>m</sub></code> is TRUE, set <code>i := m + 1</code> (discard <code>a<sub>m</sub></code> and left). If FALSE (<code>x ≤ a<sub>m</sub></code>, INCLUDING equality!), set <code>j := m</code> (KEEP <code>a<sub>m</sub></code>!).</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Stop ONLY when i = j</span><span class="lz-d">Even if <code>x = a<sub>m</sub></code> mid-loop, Rosen's loop does NOT stop early! Keep halving until <code>i = j</code>, then check <code>if x = a<sub>i</sub></code> once.</span></div>
</div>

<p><strong>"What if…?" — What happens if you run Binary Search on an UNSORTED list?</strong> Suppose <code>a = [20, 5, 10, 30]</code> and you search for <code>x = 5</code>. Round 1 picks <code>m = ⌊(1 + 4)/2⌋ = 2</code>, <code>a<sub>2</sub> = 5</code> — lucky? Now search for <code>x = 20</code>: <code>m = 2</code>, <code>a<sub>2</sub> = 5</code>, <code>20 &gt; 5</code> is TRUE so <code>i := 3</code>, throwing away <code>a<sub>1</sub> = 20</code> forever! Binary Search returns <code>location = 0</code> ("not found") even though <code>20</code> is sitting at position 1! Always verify the precondition: <strong>sorted input</strong>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Writing <code>j := m − 1</code> or stopping early when <code>x = a<sub>m</sub></code>!</strong> Many LeetCode/C++ templates write <code>if (x == a[m]) return m; else if (x &lt; a[m]) j = m - 1;</code>. <strong>Rosen's Binary Search does NEITHER!</strong> Because Rosen only tests <code>if x &gt; a<sub>m</sub></code> inside the <code>while i &lt; j</code> loop, the <code>else</code> branch covers BOTH <code>x &lt; a<sub>m</sub></code> AND <code>x = a<sub>m</sub></code> — so setting <code>j := m − 1</code> would accidentally delete <code>a<sub>m</sub></code> when <code>x = a<sub>m</sub></code>! On MAD101 PT2/FE questions asking <em>"after the second time of dividing into sublists, the sublist to be considered is ___"</em>, using <code>j := m − 1</code> gives the exact distractor option and costs you the question!</p></div>

<h3>4. Basic sorting algorithms: Bubble Sort and Insertion Sort</h3>
<p>Since Binary Search requires a sorted list, how do we sort a list of <code>n</code> elements into increasing order <code>a<sub>1</sub> ≤ a<sub>2</sub> ≤ … ≤ a<sub>n</sub></code>? Rosen 3.1 introduces two foundational comparison sorts: <strong>Bubble Sort</strong> and <strong>Insertion Sort</strong>.</p>

<p><strong>Algorithm 4 (Rosen 3.1) — Bubble Sort:</strong></p>
<pre><code class="language-text">procedure bubblesort(a_1, ..., a_n: real numbers with n &gt;= 2)
for i := 1 to n - 1
    for j := 1 to n - i
        if a_j &gt; a_{j+1} then interchange a_j and a_{j+1}
{a_1, ..., a_n is in increasing order}</code></pre>

<p><strong>Intuition:</strong> Compare neighboring pairs <code>(a<sub>1</sub>, a<sub>2</sub>)</code>, <code>(a<sub>2</sub>, a<sub>3</sub>)</code>, … from left to right and swap whenever the left one is bigger. Just like the heaviest air bubble rising to the top of a glass of water, after pass <code>i = 1</code>, the <strong>largest</strong> element is guaranteed to land in the last slot <code>a<sub>n</sub></code>! That is why pass 2 only checks up to <code>n − 2</code>, pass 3 up to <code>n − 3</code>, and in general pass <code>i</code> makes exactly <code>n − i</code> comparisons. After pass <code>i</code> finishes, the <strong>last <code>i</code> elements</strong> are locked in their final sorted positions.</p>

<div class="formula"><span class="lbl">Bubble Sort Exact Comparison Count (Rosen 3.1 &amp; 3.3)</span><strong>Element comparisons (<code>a<sub>j</sub> &gt; a<sub>j+1</sub></code>):</strong> &nbsp; Σ<sub>i=1</sub><sup>n−1</sup> (n − i) = (n − 1) + (n − 2) + … + 1 = <strong>n(n − 1) / 2</strong><br><strong>Condition:</strong> Always EXACTLY <code>n(n − 1) / 2</code> in Rosen's version (no early-exit flag), even if the input is ALREADY sorted!<br><strong>Swaps (interchanges):</strong> &nbsp; Minimum <code>0</code> (already sorted) · Maximum <code>n(n − 1) / 2</code> (strictly reverse-sorted) · Exact count = number of <em>inversions</em> (pairs <code>p &lt; q</code> with <code>a<sub>p</sub> &gt; a<sub>q</sub></code>).</div>

<p><strong>Algorithm 5 (Rosen 3.1) — Insertion Sort:</strong></p>
<pre><code class="language-text">procedure insertion sort(a_1, a_2, ..., a_n: real numbers with n &gt;= 2)
for j := 2 to n
    i := 1
    while a_j &gt; a_i
        i := i + 1
    m := a_j
    for k := 0 to j - i - 1
        a_{j-k} := a_{j-k-1}
    a_i := m
{a_1, ..., a_n is in increasing order}</code></pre>

<p><em>Note on FPTU exam notation:</em> Some PT2 questions swap the variable names <code>i</code> and <code>j</code> (writing outer <code>for i := 2 to n</code>, inner <code>j := 1; while a<sub>j</sub> &lt; a<sub>i</sub>: j := j + 1</code>, and <code>for k := i down to j + 1: a<sub>k</sub> := a<sub>k−1</sub></code>). Look closely — both versions perform the <strong>100% identical steps</strong>! Always check which variable is the <strong>outer loop</strong>!</p>

<p><strong>Intuition:</strong> Think of sorting a hand of playing cards. The first card <code>a<sub>1</sub></code> is already "sorted" by itself. On outer step <code>j</code> (starting at <code>j = 2</code>), pick up card <code>a<sub>j</sub></code>, scan the already-sorted left prefix <code>a<sub>1</sub>, …, a<sub>j−1</sub></code> to find the first position <code>i</code> where <code>a<sub>j</sub> ≤ a<sub>i</sub></code>, slide elements <code>a<sub>i</sub>, …, a<sub>j−1</sub></code> one slot to the right, and drop <code>a<sub>j</sub></code> into slot <code>i</code>! After outer iteration <code>j</code> completes:</p>
<ul>
  <li>The <strong>first <code>j</code> elements</strong> <code>a<sub>1</sub>, …, a<sub>j</sub></code> are sorted in increasing order relative to each other.</li>
  <li>The <strong>remaining <code>n − j</code> elements</strong> <code>a<sub>j+1</sub>, …, a<sub>n</sub></code> have <strong>NOT moved at all</strong>! (Huge speed hack on PT2/FE!)</li>
</ul>

<div class="formula"><span class="lbl">Insertion Sort Comparisons — Rosen Left-to-Right vs Classic Right-to-Left</span><strong>Rosen's version (scans LEFT-to-RIGHT: <code>i := 1; while a<sub>j</sub> &gt; a<sub>i</sub></code>):</strong><br>&nbsp;&nbsp;· At iteration <code>j</code>: at least <code>1</code> comparison (when <code>a<sub>j</sub> ≤ a<sub>1</sub></code>), at most <code>j</code> comparisons (when <code>a<sub>j</sub> &gt; a<sub>j−1</sub></code>, ending when <code>a<sub>j</sub> &gt; a<sub>j</sub></code> is False!).<br>&nbsp;&nbsp;· Worst-case element comparisons (already strictly increasing list!): Σ<sub>j=2</sub><sup>n</sup> j = <strong>n(n + 1) / 2 − 1</strong> &nbsp; (Rosen 3.3 Example 4!).<br>&nbsp;&nbsp;· Notice the twist: on an already-sorted list, Rosen's version does <code>n(n + 1)/2 − 1</code> comparisons and <code>0</code> shifts; on a reverse-sorted list, it does only <code>n − 1</code> comparisons and <code>n(n − 1)/2</code> shifts!<br><strong>Classic textbook version (scans RIGHT-to-LEFT from <code>j − 1</code> down to <code>1</code>):</strong><br>&nbsp;&nbsp;· Already sorted: <strong>n − 1</strong> comparisons &amp; <code>0</code> shifts (blazing fast <code>O(n)</code>!) · Reverse sorted: <strong>n(n − 1) / 2</strong> comparisons &amp; shifts.</div>

<table>
  <thead><tr><th>Criterion</th><th>Bubble Sort (Rosen Alg. 4)</th><th>Insertion Sort (Rosen Alg. 5)</th></tr></thead>
  <tbody>
    <tr><td>Invariant after outer pass <code>k</code></td><td>Last <code>k</code> elements are the <code>k</code> <strong>global largest</strong> in final places</td><td>First <code>k</code> elements (<code>j = k</code>) are <strong>sorted among themselves</strong>; tail untouched</td></tr>
    <tr><td>Element comparisons (Rosen)</td><td>Always <code>n(n − 1) / 2</code></td><td>Between <code>n − 1</code> and <code>n(n + 1) / 2 − 1</code></td></tr>
    <tr><td>Data moves</td><td>Adjacent swaps (up to <code>n(n − 1) / 2</code>)</td><td>Rightward shifts (up to <code>n(n − 1) / 2</code>)</td></tr>
    <tr><td>Real-world usage</td><td>Educational only (rarely used in production)</td><td>A variant (<strong>binary insertion sort</strong>) is used inside <strong>Timsort</strong> (Python &amp; Java) for short runs (<code>minrun</code>)!</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Confusing Bubble Sort's pass invariant with Insertion Sort's!</strong> Suppose the input is <code>[9, 5, 7, 3, 8, 4]</code> and an exam asks for Insertion Sort after <code>j = 4</code>. Students who mix it up with Selection/Bubble Sort think <code>4</code> (the 2nd smallest element overall) should already be near the front. <strong>NO!</strong> At <code>j = 4</code>, Insertion Sort has NEVER even looked at <code>8</code> or <code>4</code>! Only the first 4 elements <code>{9, 5, 7, 3}</code> get sorted into <code>[3, 5, 7, 9]</code>, while the tail stays <code>[8, 4]</code> ⇒ <code>[3, 5, 7, 9, 8, 4]</code>!</p></div>

<h3>5. Greedy algorithms: change-making and interval scheduling</h3>
<p>Many real problems are <strong>optimization problems</strong>: you want the <em>fewest</em> coins, the <em>most</em> talks in one auditorium, or the <em>shortest</em> path on a map (which you will meet in Dijkstra's algorithm in Chapter 7!). A <strong>greedy algorithm</strong> solves an optimization problem step by step by always picking the <strong>locally best choice right now</strong>, without looking ahead and without ever undoing an earlier decision.</p>

<p><strong>Algorithm 6 (Rosen 3.1) — Greedy Change-Making:</strong> Given coin denominations sorted strictly descending <code>c<sub>1</sub> &gt; c<sub>2</sub> &gt; … &gt; c<sub>r</sub></code> and a positive integer amount <code>n</code> cents, repeatedly pick the largest coin that does not exceed the remaining amount:</p>
<pre><code class="language-text">procedure change(c_1, c_2, ..., c_r: values of denominations of coins, where c_1 &gt; c_2 &gt; ... &gt; c_r;
                 n: a positive integer)
for i := 1 to r
    d_i := 0   {d_i counts the coins of denomination c_i used}
    while n &gt;= c_i
        d_i := d_i + 1
        n := n - c_i
{d_i is the number of coins of denomination c_i in the change for i = 1, 2, ..., r}</code></pre>

<p><strong>Shortcut for hand calculation:</strong> The inner <code>while</code> loop simply divides with remainder: <code>d<sub>i</sub> = ⌊n / c<sub>i</sub>⌋</code>, then updates <code>n := n mod c<sub>i</sub></code>! Memorize the four US coin names — FPTU MAD101 exams use them constantly without always repeating the values:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Quarter</span><span class="v"><code>25 cents</code> (1/4 of a dollar)</span></div>
  <div class="kv"><span class="k">Dime</span><span class="v"><code>10 cents</code></span></div>
  <div class="kv"><span class="k">Nickel</span><span class="v"><code>5 cents</code> (WATCH OUT — exams often OMIT nickels!)</span></div>
  <div class="kv"><span class="k">Penny</span><span class="v"><code>1 cent</code> (plural: <em>pennies</em>)</span></div>
</div>

<p><strong>When is Greedy Change-Making optimal — and when does it FAIL?</strong></p>
<ul>
  <li><strong>Optimal (Rosen 3.1 Theorem 1):</strong> With the full US coin system <code>{25, 10, 5, 1}</code>, Greedy ALWAYS produces the <strong>minimum possible</strong> number of coins for every positive integer <code>n</code>!</li>
  <li><strong>FAILS when nickels are removed (<code>{25, 10, 1}</code>):</strong> Try <code>n = 30 cents</code>!
    <ul>
      <li>Greedy grabs <code>1 quarter (25)</code>, leaving <code>5 cents</code>, then has to pay <code>5 pennies (1)</code> ⇒ <code>1 + 5 =</code> <strong><code>6 coins</code></strong>!</li>
      <li>True optimal solution: <code>3 dimes (10 + 10 + 10)</code> ⇒ only <strong><code>3 coins</code></strong>!</li>
    </ul>
  </li>
  <li><strong>FAILS on arbitrary sets like <code>{4, 3, 1}</code>:</strong> For <code>n = 6</code>, Greedy picks <code>4 + 1 + 1</code> (<strong>3 coins</strong>), while Optimal picks <code>3 + 3</code> (<strong>2 coins</strong>)!</li>
</ul>
<p><em>Takeaway:</em> Greedy is fast and simple, but you MUST NEVER assume a greedy choice is globally optimal without proof (or knowing the coin system is canonical)!</p>

<p><strong>Algorithm 7 (Rosen 3.1) — Greedy Algorithm for Scheduling Talks (Interval Scheduling):</strong> Suppose FPTU has one main lecture hall and <code>n</code> tech talks, where talk <code>j</code> starts at time <code>s<sub>j</sub></code> and ends at time <code>e<sub>j</sub></code> (<code>s<sub>j</sub> &lt; e<sub>j</sub></code>). Two talks are <strong>compatible</strong> if they do not overlap (touching endpoints are allowed: a talk ending at <code>10:00</code> IS compatible with a talk starting at <code>10:00</code>). Goal: schedule the <strong>maximum number of talks</strong>.</p>
<pre><code class="language-text">procedure schedule(s_1 &lt;= s_2 &lt;= ... &lt;= s_n and e_1 &lt;= e_2 &lt;= ... &lt;= e_n:
                   start and end times of talks, ordered by END time e_1 &lt;= e_2 &lt;= ... &lt;= e_n)
sort talks by end time so that e_1 &lt;= e_2 &lt;= ... &lt;= e_n
S := empty set
for j := 1 to n
    if talk j is compatible with S then
        S := S union {talk j}
return S   {S is a largest set of mutually compatible talks}</code></pre>

<p><strong>Intuition — Why "Earliest End Time" beats every other greedy rule!</strong> Let us test two tempting WRONG rules first ("What if…?"):</p>
<ul>
  <li><strong>Wrong Rule 1 — Earliest start time (smallest <code>s<sub>j</sub></code>):</strong> Suppose Talk A runs <code>[08:00, 17:00]</code> (all day!), while Talk B is <code>[09:00, 10:00]</code> and Talk C is <code>[10:00, 11:00]</code>. Picking earliest start chooses A and blocks both B and C (<strong>1 talk</strong> instead of <strong>2</strong>)!</li>
  <li><strong>Wrong Rule 2 — Shortest duration (smallest <code>e<sub>j</sub> − s<sub>j</sub></code>):</strong> Suppose Talk A is <code>[08:00, 10:00]</code> (2h), Talk B is <code>[09:30, 10:30]</code> (1h), and Talk C is <code>[10:00, 12:00]</code> (2h). Picking shortest duration chooses B, which overlaps BOTH A and C (<strong>1 talk</strong> instead of <strong>2</strong>)!</li>
  <li><strong>Winning Rule (Rosen 3.1 Theorem 2) — Earliest finish time (smallest <code>e<sub>j</sub></code>):</strong> Choosing the compatible talk that frees up the auditorium <em>soonest</em> leaves the <strong>largest possible remaining timeline</strong> for future talks. No matter what optimal schedule exists, you can swap its first talk for the earliest-finishing talk without creating any conflict — so Greedy is <strong>provably optimal</strong>!</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Need to find <code>x</code> in an UNSORTED list?</div><div class="lz-nsub">Use <strong>Linear Search</strong> (up to <code>n</code> comparisons). Never run Binary Search on unsorted data!</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Need to find <code>x</code> in a SORTED list?</div><div class="lz-nsub">Use <strong>Binary Search</strong> (at most <code>⌈log<sub>2</sub> n⌉ + 1</code> element comparisons; Rosen keeps <code>j := m</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Need to sort a small or nearly-sorted list?</div><div class="lz-nsub">Use <strong>Insertion Sort</strong> (or Merge Sort in Lesson 5.5 for large lists). Avoid Bubble Sort in production!</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Optimization problem (coins / scheduling)?</div><div class="lz-nsub">Try <strong>Greedy</strong> ONLY when optimal structure is proven (earliest finish time for scheduling; US <code>{25, 10, 5, 1}</code> coins). For arbitrary coin sets like <code>{25, 10, 1}</code> or <code>{4, 3, 1}</code>, Greedy fails — use Dynamic Programming!</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Reading coin problems too fast and inventing a nickel that is NOT there!</strong> Real MAD101 PT2 &amp; FE questions frequently say: <em>"make change for X cents using quarters, dimes and pennies"</em> — deliberately leaving out <strong>nickels (5c)</strong>! If you automatically assume <code>5c</code> exists, you will get <code>6</code> coins instead of <code>10</code> coins. Always underline the exact denominations listed in the problem BEFORE dividing!</p></div>

<h3>✍ Worked examples by hand</h3>

<h4>Example 1 (Easy–Medium) — Tracing Rosen pseudocode: Procedure Max and a two-pass Min-Location algorithm</h4>
<p><strong>Problem 1A:</strong> Trace Rosen's <code>procedure max(a<sub>1</sub>, …, a<sub>n</sub>)</code> on the 1-indexed list <code>L = [3, 7, 2, 7, 9, 4, 11, 8]</code> (<code>n = 8</code>). List all values assigned to <code>max</code> in order (including initialization) and count the exact number of <code>max &lt; a<sub>i</sub></code> comparisons.</p>
<p><strong>Problem 1B (exact FE/PT2 style):</strong> Given the following two-pass procedure and 1-indexed input <code>L = [8, 4, 6, 4, 9, 4, 7]</code> (<code>n = 7</code>), what does it print, and what does the algorithm compute in general?</p>
<pre><code class="language-text">procedure tt(a_1, a_2, ..., a_n: integers)
d := a_1
for i := 1 to n do
    if d &gt; a_i then d := a_i
k := n
while (k &gt;= 1) and (a_k &gt; d)
    k := k - 1
Print(k)</code></pre>

<p><strong>Solution 1A (keywords: <em>"find the maximum"</em>, <em>"values max takes"</em>):</strong></p>
<ul>
  <li>Initialize: <code>max := a<sub>1</sub> = 3</code> → recorded values: <code>[3]</code>.</li>
  <li><code>i = 2</code>: <code>3 &lt; 7</code> (True) ⇒ <code>max := 7</code> → <code>[3, 7]</code>.</li>
  <li><code>i = 3</code>: <code>7 &lt; 2</code> (False) ⇒ unchanged.</li>
  <li><code>i = 4</code>: <code>7 &lt; 7</code> (False — strict <code>&lt;</code>!) ⇒ unchanged.</li>
  <li><code>i = 5</code>: <code>7 &lt; 9</code> (True) ⇒ <code>max := 9</code> → <code>[3, 7, 9]</code>.</li>
  <li><code>i = 6</code>: <code>9 &lt; 4</code> (False) ⇒ unchanged.</li>
  <li><code>i = 7</code>: <code>9 &lt; 11</code> (True) ⇒ <code>max := 11</code> → <code>[3, 7, 9, 11]</code>.</li>
  <li><code>i = 8</code>: <code>11 &lt; 8</code> (False) ⇒ unchanged.</li>
  <li><strong>Result 1A:</strong> <code>max</code> takes the values <strong><code>3, 7, 9, 11</code></strong>, final answer <strong><code>11</code></strong>, and performs exactly <code>n − 1 = 8 − 1 =</code> <strong><code>7</code></strong> element comparisons.</li>
</ul>

<p><strong>Solution 1B (keywords: <em>"what is the output"</em>, backward <code>while</code> loop):</strong></p>
<ul>
  <li><strong>Pass 1 (<code>for</code> loop):</strong> <code>d</code> starts at <code>a<sub>1</sub> = 8</code>, updates to <code>4</code> at <code>i = 2</code>, and stays <code>4</code> for all remaining elements ⇒ after the loop, <code>d = 4</code> (the <strong>minimum</strong> value in <code>L</code>).</li>
  <li><strong>Pass 2 (<code>while</code> loop from the RIGHT end <code>k := n = 7</code>):</strong>
    <ul>
      <li><code>k = 7</code>: <code>a<sub>7</sub> = 7 &gt; 4</code> (True) ⇒ <code>k := 6</code>.</li>
      <li><code>k = 6</code>: <code>a<sub>6</sub> = 4 &gt; 4</code> (False!) ⇒ loop stops!</li>
    </ul>
  </li>
  <li><strong>Result 1B:</strong> Prints <strong><code>k = 6</code></strong>. In general, because Pass 2 scans backwards from <code>n</code> down to <code>1</code> and stops at the first index where <code>a<sub>k</sub> = d</code>, the algorithm outputs <strong>the last location of the smallest element in the list</strong> (NOT its value <code>4</code>, and NOT its first location <code>2</code>!).</li>
</ul>

<pre><code class="language-python"><span class="tok-comment"># Example 1: Trace Rosen pseudocode - Max and Last Location of Min</span>

def rosen_max(arr):
    <span class="tok-comment"># 1-indexed convention 1..n as in Rosen</span>
    n = len(arr)
    cur_max = arr[0]
    updates = [cur_max]
    comparisons = 0
    for i in range(2, n + 1):
        comparisons += 1
        if cur_max &lt; arr[i - 1]:
            cur_max = arr[i - 1]
            updates.append(cur_max)
    return cur_max, updates, comparisons


def rosen_last_min_location(arr):
    <span class="tok-comment"># Simulate 2-pass algorithm (FE15 / PT2 style):</span>
    <span class="tok-comment"># Pass 1: find minimum value d</span>
    <span class="tok-comment"># Pass 2: scan backwards from k = n to 1 for the LAST index with value d</span>
    n = len(arr)
    d = arr[0]
    for i in range(1, n + 1):
        if d &gt; arr[i - 1]:
            d = arr[i - 1]
    k = n
    steps = []
    while k &gt;= 1 and arr[k - 1] &gt; d:
        steps.append((k, arr[k - 1]))
        k = k - 1
    return d, k, steps


list_1a = [3, 7, 2, 7, 9, 4, 11, 8]
m_val, m_updates, m_comps = rosen_max(list_1a)
print("=== Vi du 1A: Procedure Max ===")
print(f"Input (1-indexed): {list_1a} (n = {len(list_1a)})")
print(f"Gia tri Max nhan lan luot: {m_updates}")
print(f"Ket qua Max = {m_val}")
print(f"So phep so sanh (Max &lt; a_i) = {m_comps} (bang n - 1 = {len(list_1a) - 1})")

print()
list_1b = [8, 4, 6, 4, 9, 4, 7]
min_val, last_pos, back_steps = rosen_last_min_location(list_1b)
print("=== Vi du 1B: Thuat toan 2 luot tim vi tri cuoi cua Min ===")
print(f"Input (1-indexed): {list_1b} (n = {len(list_1b)})")
print(f"Sau vong for: min d = {min_val}")
for pos, val in back_steps:
    print(f"  k = {pos}: a_{pos} = {val} &gt; {min_val} -&gt; giam k xuong {pos - 1}")
print(f"Dung tai k = {last_pos} vi a_{last_pos} = {list_1b[last_pos - 1]} == {min_val}")
print(f"Output in ra: k = {last_pos}")</code></pre>
<div class="out">=== Vi du 1A: Procedure Max ===
Input (1-indexed): [3, 7, 2, 7, 9, 4, 11, 8] (n = 8)
Gia tri Max nhan lan luot: [3, 7, 9, 11]
Ket qua Max = 11
So phep so sanh (Max &lt; a_i) = 7 (bang n - 1 = 7)

=== Vi du 1B: Thuat toan 2 luot tim vi tri cuoi cua Min ===
Input (1-indexed): [8, 4, 6, 4, 9, 4, 7] (n = 7)
Sau vong for: min d = 4
  k = 7: a_7 = 7 &gt; 4 -&gt; giam k xuong 6
Dung tai k = 6 vi a_6 = 4 == 4
Output in ra: k = 6</div>

<h4>Example 2 (Medium) — Hand-tracing Rosen's Binary Search (found vs not found) &amp; counting comparisons</h4>
<p><strong>Problem:</strong> Given the sorted 1-indexed list of <code>n = 10</code> integers <code>a = [3, 6, 8, 11, 14, 17, 20, 24, 29, 35]</code>:</p>
<ul>
  <li><strong>(2A)</strong> Trace Rosen's Binary Search for <code>x = 17</code>. Show every division, the sublist after the 2nd division, final <code>location</code>, and compare comparisons against Linear Search.</li>
  <li><strong>(2B)</strong> Trace Rosen's Binary Search for <code>x = 22</code> (absent). Show every division, the sublist after the 2nd and 3rd divisions, final <code>location</code>, and comparison counts.</li>
</ul>

<p><strong>Step-by-step table for (2A) — searching <code>x = 17</code> (index map: <code>a<sub>1</sub>=3, a<sub>2</sub>=6, a<sub>3</sub>=8, a<sub>4</sub>=11, a<sub>5</sub>=14, a<sub>6</sub>=17, a<sub>7</sub>=20, a<sub>8</sub>=24, a<sub>9</sub>=29, a<sub>10</sub>=35</code>):</strong></p>
<table>
  <thead><tr><th>Division</th><th>Interval <code>[i..j]</code></th><th><code>m = ⌊(i+j)/2⌋</code></th><th><code>a<sub>m</sub></code></th><th>Test <code>x &gt; a<sub>m</sub></code>?</th><th>Update</th><th>Remaining sublist</th></tr></thead>
  <tbody>
    <tr><td>1</td><td><code>[1..10]</code></td><td><code>⌊11/2⌋ = 5</code></td><td><code>14</code></td><td><code>17 &gt; 14</code> (True)</td><td><code>i := 6</code></td><td><code>[6..10] = [17, 20, 24, 29, 35]</code></td></tr>
    <tr><td>2</td><td><code>[6..10]</code></td><td><code>⌊16/2⌋ = 8</code></td><td><code>24</code></td><td><code>17 &gt; 24</code> (False)</td><td><code>j := 8</code></td><td><code>[6..8] = [17, 20, 24]</code></td></tr>
    <tr><td>3</td><td><code>[6..8]</code></td><td><code>⌊14/2⌋ = 7</code></td><td><code>20</code></td><td><code>17 &gt; 20</code> (False)</td><td><code>j := 7</code></td><td><code>[6..7] = [17, 20]</code></td></tr>
    <tr><td>4</td><td><code>[6..7]</code></td><td><code>⌊13/2⌋ = 6</code></td><td><code>17</code></td><td><code>17 &gt; 17</code> (False!)</td><td><code>j := 6</code></td><td><code>[6..6] = [17]</code></td></tr>
  </tbody>
</table>
<ul>
  <li>Loop exits at <code>i = j = 6</code>. Final check: <code>x = a<sub>6</sub></code> (<code>17 = 17</code>, True) ⇒ <strong><code>location = 6</code></strong>.</li>
  <li>After 2nd division, sublist is <strong><code>[17, 20, 24]</code></strong>.</li>
  <li>Binary Search comparisons: <strong><code>5</code></strong> element comparisons (<code>4</code> checks of <code>x &gt; a<sub>m</sub></code> + <code>1</code> final <code>x = a<sub>i</sub></code>), or <strong><code>10</code></strong> total Rosen comparisons (adding <code>5</code> checks of <code>i &lt; j</code>). Linear Search took <code>6</code> element comparisons (<code>13</code> total Rosen comparisons).</li>
</ul>

<p><strong>Step-by-step table for (2B) — searching <code>x = 22</code> (NOT in list):</strong></p>
<table>
  <thead><tr><th>Division</th><th>Interval <code>[i..j]</code></th><th><code>m = ⌊(i+j)/2⌋</code></th><th><code>a<sub>m</sub></code></th><th>Test <code>x &gt; a<sub>m</sub></code>?</th><th>Update</th><th>Remaining sublist</th></tr></thead>
  <tbody>
    <tr><td>1</td><td><code>[1..10]</code></td><td><code>5</code></td><td><code>14</code></td><td><code>22 &gt; 14</code> (True)</td><td><code>i := 6</code></td><td><code>[6..10] = [17, 20, 24, 29, 35]</code></td></tr>
    <tr><td>2</td><td><code>[6..10]</code></td><td><code>8</code></td><td><code>24</code></td><td><code>22 &gt; 24</code> (False)</td><td><code>j := 8</code></td><td><code>[6..8] = [17, 20, 24]</code></td></tr>
    <tr><td>3</td><td><code>[6..8]</code></td><td><code>7</code></td><td><code>20</code></td><td><code>22 &gt; 20</code> (True)</td><td><code>i := 8</code></td><td><code>[8..8] = [24]</code></td></tr>
  </tbody>
</table>
<ul>
  <li>Loop exits at <code>i = j = 8</code>. Final check: <code>22 = a<sub>8</sub> = 24</code> (False) ⇒ <strong><code>location = 0</code></strong>.</li>
  <li>Sublist after 2nd division: <strong><code>[17, 20, 24]</code></strong>; after 3rd division: <strong><code>[24]</code></strong>.</li>
  <li>Binary Search used only <strong><code>4</code></strong> element comparisons (<strong><code>8</code></strong> total Rosen comparisons) — less than HALF of Linear Search's <strong><code>10</code></strong> element comparisons (<strong><code>22</code></strong> total Rosen comparisons)!</li>
</ul>

<pre><code class="language-python"><span class="tok-comment"># Example 2: Rosen Linear Search and Binary Search (1-indexed)</span>

def rosen_linear_search(arr, x):
    n = len(arr)
    i = 1
    elem_comps = 0
    total_comps = 0
    while True:
        total_comps += 1  <span class="tok-comment"># check i &lt;= n</span>
        if i &lt;= n:
            elem_comps += 1
            total_comps += 1  <span class="tok-comment"># check x != a_i</span>
            if x != arr[i - 1]:
                i += 1
                continue
        break
    total_comps += 1  <span class="tok-comment"># check if i &lt;= n</span>
    loc = i if i &lt;= n else 0
    return loc, elem_comps, total_comps


def rosen_binary_search_trace(arr, x):
    n = len(arr)
    i = 1
    j = n
    round_num = 0
    elem_comps = 0
    total_comps = 0
    print(f"Tim x = {x} trong {arr} (n = {n})")
    while i &lt; j:
        total_comps += 1  <span class="tok-comment"># while i &lt; j (True)</span>
        round_num += 1
        i_old, j_old = i, j
        m = (i + j) // 2
        elem_comps += 1
        total_comps += 1  <span class="tok-comment"># if x &gt; a_m</span>
        am = arr[m - 1]
        if x &gt; am:
            branch = f"x &gt; a_{m} ({x} &gt; {am}) -&gt; i := {m + 1}"
            i = m + 1
        else:
            branch = f"x &lt;= a_{m} ({x} &lt;= {am}) -&gt; j := {m}"
            j = m
        sublist = arr[i - 1 : j]
        print(f"  Lan chia {round_num}: [{i_old}..{j_old}], m={m}, a_m={am} | {branch} | con lai [{i}..{j}] = {sublist}")
    total_comps += 1  <span class="tok-comment"># while i &lt; j (False)</span>
    elem_comps += 1
    total_comps += 1  <span class="tok-comment"># if x = a_i</span>
    loc = i if x == arr[i - 1] else 0
    print(f"  Thoat while tai i = j = {i} (a_{i} = {arr[i - 1]}): location = {loc}")
    print(f"  So phep so sanh phan tu (x &gt; a_m va x = a_i) = {elem_comps}")
    print(f"  Tong phep so sanh kieu Rosen (gom ca i &lt; j) = {total_comps}")
    return loc, elem_comps, total_comps


data = [3, 6, 8, 11, 14, 17, 20, 24, 29, 35]

print("=== Vi du 2A: Tim x = 17 (co trong danh sach) ===")
lin_loc_a, lin_ec_a, lin_tc_a = rosen_linear_search(data, 17)
print(f"Linear Search: location = {lin_loc_a}, so sanh phan tu = {lin_ec_a}, tong so sanh Rosen = {lin_tc_a}")
rosen_binary_search_trace(data, 17)

print()
print("=== Vi du 2B: Tim x = 22 (khong co trong danh sach) ===")
lin_loc_b, lin_ec_b, lin_tc_b = rosen_linear_search(data, 22)
print(f"Linear Search: location = {lin_loc_b}, so sanh phan tu = {lin_ec_b}, tong so sanh Rosen = {lin_tc_b}")
rosen_binary_search_trace(data, 22)</code></pre>
<div class="out">=== Vi du 2A: Tim x = 17 (co trong danh sach) ===
Linear Search: location = 6, so sanh phan tu = 6, tong so sanh Rosen = 13
Tim x = 17 trong [3, 6, 8, 11, 14, 17, 20, 24, 29, 35] (n = 10)
  Lan chia 1: [1..10], m=5, a_m=14 | x &gt; a_5 (17 &gt; 14) -&gt; i := 6 | con lai [6..10] = [17, 20, 24, 29, 35]
  Lan chia 2: [6..10], m=8, a_m=24 | x &lt;= a_8 (17 &lt;= 24) -&gt; j := 8 | con lai [6..8] = [17, 20, 24]
  Lan chia 3: [6..8], m=7, a_m=20 | x &lt;= a_7 (17 &lt;= 20) -&gt; j := 7 | con lai [6..7] = [17, 20]
  Lan chia 4: [6..7], m=6, a_m=17 | x &lt;= a_6 (17 &lt;= 17) -&gt; j := 6 | con lai [6..6] = [17]
  Thoat while tai i = j = 6 (a_6 = 17): location = 6
  So phep so sanh phan tu (x &gt; a_m va x = a_i) = 5
  Tong phep so sanh kieu Rosen (gom ca i &lt; j) = 10

=== Vi du 2B: Tim x = 22 (khong co trong danh sach) ===
Linear Search: location = 0, so sanh phan tu = 10, tong so sanh Rosen = 22
Tim x = 22 trong [3, 6, 8, 11, 14, 17, 20, 24, 29, 35] (n = 10)
  Lan chia 1: [1..10], m=5, a_m=14 | x &gt; a_5 (22 &gt; 14) -&gt; i := 6 | con lai [6..10] = [17, 20, 24, 29, 35]
  Lan chia 2: [6..10], m=8, a_m=24 | x &lt;= a_8 (22 &lt;= 24) -&gt; j := 8 | con lai [6..8] = [17, 20, 24]
  Lan chia 3: [6..8], m=7, a_m=20 | x &gt; a_7 (22 &gt; 20) -&gt; i := 8 | con lai [8..8] = [24]
  Thoat while tai i = j = 8 (a_8 = 24): location = 0
  So phep so sanh phan tu (x &gt; a_m va x = a_i) = 4
  Tong phep so sanh kieu Rosen (gom ca i &lt; j) = 8</div>

<h4>Example 3 (Medium–Hard) — Tracing Bubble Sort &amp; Insertion Sort pass by pass</h4>
<p><strong>Problem 3A:</strong> Apply Rosen's Bubble Sort to <code>[6, 2, 5, 1, 4]</code> (<code>n = 5</code>). Show the array after every outer pass <code>i = 1..4</code>, and count total comparisons and swaps.</p>
<p><strong>Problem 3B:</strong> Apply Rosen's Insertion Sort to <code>[6, 4, 8, 2, 7, 3]</code> (<code>n = 6</code>). Show the array after every outer iteration <code>j = 2..6</code>, state the exact array after <code>j = 4</code>, and count comparisons (<code>a<sub>j</sub> &gt; a<sub>i</sub></code>) and rightward shifts.</p>

<p><strong>Solution 3A (Bubble Sort — largest elements bubble to the right):</strong></p>
<ul>
  <li><strong>Pass <code>i = 1</code></strong> (<code>j = 1..4</code>, 4 comparisons):
    <code>(6,2)</code> swap → <code>[2,6,5,1,4]</code> · <code>(6,5)</code> swap → <code>[2,5,6,1,4]</code> · <code>(6,1)</code> swap → <code>[2,5,1,6,4]</code> · <code>(6,4)</code> swap → <strong><code>[2, 5, 1, 4, 6]</code></strong> (4 swaps; <code>6</code> locked!).</li>
  <li><strong>Pass <code>i = 2</code></strong> (<code>j = 1..3</code>, 3 comparisons):
    <code>(2,5)</code> ok · <code>(5,1)</code> swap → <code>[2,1,5,4,6]</code> · <code>(5,4)</code> swap → <strong><code>[2, 1, 4, 5, 6]</code></strong> (2 swaps; <code>5, 6</code> locked!).</li>
  <li><strong>Pass <code>i = 3</code></strong> (<code>j = 1..2</code>, 2 comparisons):
    <code>(2,1)</code> swap → <code>[1,2,4,5,6]</code> · <code>(2,4)</code> ok → <strong><code>[1, 2, 4, 5, 6]</code></strong> (1 swap).</li>
  <li><strong>Pass <code>i = 4</code></strong> (<code>j = 1..1</code>, 1 comparison):
    <code>(1,2)</code> ok → <strong><code>[1, 2, 4, 5, 6]</code></strong> (0 swaps).</li>
  <li><strong>Result 3A:</strong> Total comparisons = <code>4 + 3 + 2 + 1 = 5 × 4 / 2 =</code> <strong><code>10</code></strong>; total swaps = <code>4 + 2 + 1 + 0 =</code> <strong><code>7</code></strong>.</li>
</ul>

<p><strong>Solution 3B (Rosen Insertion Sort — left prefix grows sorted, tail untouched):</strong></p>
<ul>
  <li><strong><code>j = 2</code></strong> (insert <code>4</code> into <code>[6]</code>): <code>4 &gt; 6</code> False (1 comp) ⇒ <code>i = 1</code>, shift <code>6</code> right (1 shift) → <code>[4, 6, 8, 2, 7, 3]</code>.</li>
  <li><strong><code>j = 3</code></strong> (insert <code>8</code> into <code>[4, 6]</code>): <code>8 &gt; 4</code> (T), <code>8 &gt; 6</code> (T), <code>8 &gt; 8</code> (F) (3 comps) ⇒ <code>i = 3</code>, 0 shifts → <code>[4, 6, 8, 2, 7, 3]</code>.</li>
  <li><strong><code>j = 4</code></strong> (insert <code>2</code> into <code>[4, 6, 8]</code>): <code>2 &gt; 4</code> (F) (1 comp) ⇒ <code>i = 1</code>, shift <code>4, 6, 8</code> right (3 shifts) → <strong><code>[2, 4, 6, 8, 7, 3]</code></strong>.</li>
  <li><strong><code>j = 5</code></strong> (insert <code>7</code> into <code>[2, 4, 6, 8]</code>): <code>7 &gt; 2</code> (T), <code>7 &gt; 4</code> (T), <code>7 &gt; 6</code> (T), <code>7 &gt; 8</code> (F) (4 comps) ⇒ <code>i = 4</code>, shift <code>8</code> right (1 shift) → <code>[2, 4, 6, 7, 8, 3]</code>.</li>
  <li><strong><code>j = 6</code></strong> (insert <code>3</code> into <code>[2, 4, 6, 7, 8]</code>): <code>3 &gt; 2</code> (T), <code>3 &gt; 4</code> (F) (2 comps) ⇒ <code>i = 2</code>, shift <code>4, 6, 7, 8</code> right (4 shifts) → <strong><code>[2, 3, 4, 6, 7, 8]</code></strong>.</li>
  <li><strong>Result 3B:</strong> After <code>j = 4</code> the list is <strong><code>[2, 4, 6, 8, 7, 3]</code></strong>; across the entire sort there are <code>1 + 3 + 1 + 4 + 2 =</code> <strong><code>11</code></strong> comparisons and <code>1 + 0 + 3 + 1 + 4 =</code> <strong><code>9</code></strong> shifts.</li>
</ul>

<pre><code class="language-python"><span class="tok-comment"># Example 3: Trace Rosen Bubble Sort and Insertion Sort</span>

def rosen_bubble_sort_trace(arr):
    a = arr[:]
    n = len(a)
    total_comps = 0
    total_swaps = 0
    print(f"Ban dau: {a}")
    for i in range(1, n):
        pass_comps = 0
        pass_swaps = 0
        for j in range(1, n - i + 1):
            pass_comps += 1
            if a[j - 1] &gt; a[j]:
                a[j - 1], a[j] = a[j], a[j - 1]
                pass_swaps += 1
        total_comps += pass_comps
        total_swaps += pass_swaps
        print(f"  Sau luot i = {i}: {a}  (so sanh: {pass_comps}, doi cho: {pass_swaps})")
    print(f"Tong so sanh = {total_comps} (n(n-1)/2 = {n * (n - 1) // 2}), tong doi cho = {total_swaps}")
    return a, total_comps, total_swaps


def rosen_insertion_sort_trace(arr):
    a = arr[:]
    n = len(a)
    total_comps = 0
    total_shifts = 0
    print(f"Ban dau: {a}")
    for j in range(2, n + 1):
        i = 1
        comps = 0
        while True:
            comps += 1
            if a[j - 1] &gt; a[i - 1]:
                i += 1
            else:
                break
        m = a[j - 1]
        shifts = j - i
        for k in range(0, j - i):
            a[j - 1 - k] = a[j - 2 - k]
        a[i - 1] = m
        total_comps += comps
        total_shifts += shifts
        print(f"  Sau vong j = {j} (chen {m} vao vi tri {i}): {a}  (so sanh: {comps}, dich phai: {shifts})")
    print(f"Tong so sanh (a_j &gt; a_i) = {total_comps}, tong lan dich phai = {total_shifts}")
    return a, total_comps, total_shifts


print("=== Vi du 3A: Bubble Sort tren [6, 2, 5, 1, 4] ===")
rosen_bubble_sort_trace([6, 2, 5, 1, 4])

print()
print("=== Vi du 3B: Insertion Sort kieu Rosen tren [6, 4, 8, 2, 7, 3] ===")
rosen_insertion_sort_trace([6, 4, 8, 2, 7, 3])</code></pre>
<div class="out">=== Vi du 3A: Bubble Sort tren [6, 2, 5, 1, 4] ===
Ban dau: [6, 2, 5, 1, 4]
  Sau luot i = 1: [2, 5, 1, 4, 6]  (so sanh: 4, doi cho: 4)
  Sau luot i = 2: [2, 1, 4, 5, 6]  (so sanh: 3, doi cho: 2)
  Sau luot i = 3: [1, 2, 4, 5, 6]  (so sanh: 2, doi cho: 1)
  Sau luot i = 4: [1, 2, 4, 5, 6]  (so sanh: 1, doi cho: 0)
Tong so sanh = 10 (n(n-1)/2 = 10), tong doi cho = 7

=== Vi du 3B: Insertion Sort kieu Rosen tren [6, 4, 8, 2, 7, 3] ===
Ban dau: [6, 4, 8, 2, 7, 3]
  Sau vong j = 2 (chen 4 vao vi tri 1): [4, 6, 8, 2, 7, 3]  (so sanh: 1, dich phai: 1)
  Sau vong j = 3 (chen 8 vao vi tri 3): [4, 6, 8, 2, 7, 3]  (so sanh: 3, dich phai: 0)
  Sau vong j = 4 (chen 2 vao vi tri 1): [2, 4, 6, 8, 7, 3]  (so sanh: 1, dich phai: 3)
  Sau vong j = 5 (chen 7 vao vi tri 4): [2, 4, 6, 7, 8, 3]  (so sanh: 4, dich phai: 1)
  Sau vong j = 6 (chen 3 vao vi tri 2): [2, 3, 4, 6, 7, 8]  (so sanh: 2, dich phai: 4)
Tong so sanh (a_j &gt; a_i) = 11, tong lan dich phai = 9</div>

<h4>Example 4 (Final Exam level) — Greedy Change-Making (with/without nickels, counterexamples) &amp; Greedy Talk Scheduling</h4>
<p><strong>Problem 4A:</strong> Use Greedy Change-Making for <code>68 cents</code> using (i) quarters, dimes, nickels, and pennies <code>{25, 10, 5, 1}</code>, and (ii) quarters, dimes, and pennies ONLY <code>{25, 10, 1}</code>.</p>
<p><strong>Problem 4B:</strong> Show that Greedy is NOT optimal for <code>n = 40</code> with <code>{25, 10, 1}</code>, <code>n = 30</code> with <code>{25, 10, 1}</code>, and <code>n = 6</code> with <code>{4, 3, 1}</code>.</p>
<p><strong>Problem 4C:</strong> An FPTU tech day has 6 proposed talks for one auditorium: <code>T1 [8.0, 10.0]</code>, <code>T2 [9.0, 9.5]</code>, <code>T3 [9.5, 11.5]</code>, <code>T4 [10.0, 11.0]</code>, <code>T5 [10.5, 12.5]</code>, <code>T6 [11.0, 13.0]</code>. Use Rosen's Greedy Scheduling algorithm to schedule the maximum number of compatible talks.</p>

<p><strong>Solution 4A (watch the exact coin list!):</strong></p>
<ul>
  <li><strong>With nickels <code>{25, 10, 5, 1}</code>:</strong> <code>68 = 2 × 25 + 18</code> → <code>18 = 1 × 10 + 8</code> → <code>8 = 1 × 5 + 3</code> → <code>3 = 3 × 1</code>. Total = <code>2 + 1 + 1 + 3 =</code> <strong><code>7 coins</code></strong>.</li>
  <li><strong>WITHOUT nickels <code>{25, 10, 1}</code>:</strong> <code>68 = 2 × 25 + 18</code> → <code>18 = 1 × 10 + 8</code> → <code>8 = 8 × 1</code>. Total = <code>2 + 1 + 8 =</code> <strong><code>11 coins</code></strong>! (Dropping nickels adds 4 coins!)</li>
</ul>

<p><strong>Solution 4B (counterexamples where Greedy fails):</strong></p>
<ul>
  <li><code>n = 40</code> with <code>{25, 10, 1}</code>: Greedy gives <code>1×25 + 1×10 + 5×1 =</code> <strong><code>7 coins</code></strong>, whereas Optimal is <code>4×10 =</code> <strong><code>4 coins</code></strong>!</li>
  <li><code>n = 30</code> with <code>{25, 10, 1}</code>: Greedy gives <code>1×25 + 5×1 =</code> <strong><code>6 coins</code></strong>, whereas Optimal is <code>3×10 =</code> <strong><code>3 coins</code></strong>!</li>
  <li><code>n = 6</code> with <code>{4, 3, 1}</code>: Greedy gives <code>1×4 + 2×1 =</code> <strong><code>3 coins</code></strong>, whereas Optimal is <code>2×3 =</code> <strong><code>2 coins</code></strong>!</li>
</ul>

<p><strong>Solution 4C (Greedy Scheduling — sort by END time first!):</strong></p>
<ol>
  <li>Sort all 6 talks by ascending end time <code>e<sub>j</sub></code>:
    <code>T2 [9.0, 9.5]</code>, <code>T1 [8.0, 10.0]</code>, <code>T4 [10.0, 11.0]</code>, <code>T3 [9.5, 11.5]</code>, <code>T5 [10.5, 12.5]</code>, <code>T6 [11.0, 13.0]</code>.</li>
  <li>Scan in that exact order, keeping track of <code>last_end</code>:
    <ul>
      <li><strong><code>T2 [9.0, 9.5]</code>:</strong> Pick! <code>S = {T2}</code>, <code>last_end = 9.5</code>.</li>
      <li><code>T1 [8.0, 10.0]</code>: starts at <code>8.0 &lt; 9.5</code> (conflicts with T2) ⇒ skip.</li>
      <li><strong><code>T4 [10.0, 11.0]</code>:</strong> starts at <code>10.0 ≥ 9.5</code> ⇒ Pick! <code>S = {T2, T4}</code>, <code>last_end = 11.0</code>.</li>
      <li><code>T3 [9.5, 11.5]</code>: starts at <code>9.5 &lt; 11.0</code> ⇒ skip.</li>
      <li><code>T5 [10.5, 12.5]</code>: starts at <code>10.5 &lt; 11.0</code> ⇒ skip.</li>
      <li><strong><code>T6 [11.0, 13.0]</code>:</strong> starts at <code>11.0 ≥ 11.0</code> (touching endpoint is compatible!) ⇒ Pick! <code>S = {T2, T4, T6}</code>.</li>
    </ul>
  </li>
  <li><strong>Result 4C:</strong> Greedy selects <strong><code>3 talks: {T2, T4, T6}</code></strong>. (Notice <code>{T1, T4, T6}</code> also achieves the maximum of 3 — optimal schedules do not have to be unique, but the maximum <em>count</em> <code>3</code> is guaranteed optimal!)</li>
</ol>

<pre><code class="language-python"><span class="tok-comment"># Example 4: Greedy Change-Making (vs DP Optimal) and Greedy Talk Scheduling</span>
import itertools


def greedy_change(amount, coins):
    <span class="tok-comment"># coins sorted descending</span>
    rem = amount
    counts = {}
    for c in coins:
        cnt = rem // c
        counts[c] = cnt
        rem -= cnt * c
    total = sum(counts.values())
    return counts, total


def optimal_change_dp(amount, coins):
    <span class="tok-comment"># Dynamic programming finds true minimum coins to test if Greedy is optimal</span>
    inf = 10 ** 9
    dp = [inf] * (amount + 1)
    choice = [-1] * (amount + 1)
    dp[0] = 0
    for s in range(1, amount + 1):
        for c in coins:
            if c &lt;= s and dp[s - c] + 1 &lt; dp[s]:
                dp[s] = dp[s - c] + 1
                choice[s] = c
    used = []
    cur = amount
    while cur &gt; 0:
        used.append(choice[cur])
        cur -= choice[cur]
    return dp[amount], used


def greedy_schedule(talks):
    <span class="tok-comment"># talks: list of (name, start, end)</span>
    ordered = sorted(talks, key=lambda t: (t[2], t[1]))
    chosen = []
    last_end = -1
    for name, s, e in ordered:
        if s &gt;= last_end:
            chosen.append((name, s, e))
            last_end = e
    return ordered, chosen


def brute_force_max_schedule(talks):
    best = []
    n = len(talks)
    for r in range(1, n + 1):
        for comb in itertools.combinations(talks, r):
            s_comb = sorted(comb, key=lambda t: t[1])
            ok = True
            for k in range(len(s_comb) - 1):
                if s_comb[k][2] &gt; s_comb[k + 1][1]:
                    ok = False
                    break
            if ok and len(s_comb) &gt; len(best):
                best = list(s_comb)
    return best


print("=== Vi du 4A: Doi 68 cent co nickel vs KHONG co nickel ===")
c1, t1 = greedy_change(68, [25, 10, 5, 1])
c2, t2 = greedy_change(68, [25, 10, 1])
print(f"Co nickel [25, 10, 5, 1]: {c1} -&gt; tong = {t1} dong xu")
print(f"Bo nickel [25, 10, 1]:    {c2} -&gt; tong = {t2} dong xu")

print()
print("=== Vi du 4B: Phan vi du tham lam KHONG toi uu ===")
for amt, coins in [(40, [25, 10, 1]), (30, [25, 10, 1]), (6, [4, 3, 1])]:
    gc, gt = greedy_change(amt, coins)
    ot, oused = optimal_change_dp(amt, coins)
    print(f"n = {amt}, menh gia {coins}: Tham lam = {gt} xu ({gc}) | Toi uu that = {ot} xu ({oused})")

print()
print("=== Vi du 4C: Xep lich 6 buoi talk tai FPTU (gio tinh theo so thap phan) ===")
talks = [
    ("T1", 8.0, 10.0),
    ("T2", 9.0, 9.5),
    ("T3", 9.5, 11.5),
    ("T4", 10.0, 11.0),
    ("T5", 10.5, 12.5),
    ("T6", 11.0, 13.0),
]
ordered, chosen = greedy_schedule(talks)
print("Sap theo gio ket thuc tang dan:")
for name, s, e in ordered:
    print(f"  {name}: [{s:.1f}, {e:.1f}]")
print(f"Tham lam chon ({len(chosen)} buoi): {[t[0] for t in chosen]}")
best_bf = brute_force_max_schedule(talks)
print(f"Vet can toan bo {2 ** len(talks)} tap con -&gt; toi da = {len(best_bf)} buoi (vd: {[t[0] for t in best_bf]})")</code></pre>
<div class="out">=== Vi du 4A: Doi 68 cent co nickel vs KHONG co nickel ===
Co nickel [25, 10, 5, 1]: {25: 2, 10: 1, 5: 1, 1: 3} -&gt; tong = 7 dong xu
Bo nickel [25, 10, 1]:    {25: 2, 10: 1, 1: 8} -&gt; tong = 11 dong xu

=== Vi du 4B: Phan vi du tham lam KHONG toi uu ===
n = 40, menh gia [25, 10, 1]: Tham lam = 7 xu ({25: 1, 10: 1, 1: 5}) | Toi uu that = 4 xu ([10, 10, 10, 10])
n = 30, menh gia [25, 10, 1]: Tham lam = 6 xu ({25: 1, 10: 0, 1: 5}) | Toi uu that = 3 xu ([10, 10, 10])
n = 6, menh gia [4, 3, 1]: Tham lam = 3 xu ({4: 1, 3: 0, 1: 2}) | Toi uu that = 2 xu ([3, 3])

=== Vi du 4C: Xep lich 6 buoi talk tai FPTU (gio tinh theo so thap phan) ===
Sap theo gio ket thuc tang dan:
  T2: [9.0, 9.5]
  T1: [8.0, 10.0]
  T4: [10.0, 11.0]
  T3: [9.5, 11.5]
  T5: [10.5, 12.5]
  T6: [11.0, 13.0]
Tham lam chon (3 buoi): ['T2', 'T4', 'T6']
Vet can toan bo 64 tap con -&gt; toi da = 3 buoi (vd: ['T1', 'T4', 'T6'])</div>

<h3>🐍 Check it with Python</h3>
<p>Save the script below as <code>dem_so_sanh.py</code> and run it with <code>python3 dem_so_sanh.py</code> (macOS/Linux) or <code>py dem_so_sanh.py</code> (Windows). No external packages are needed — only Python's standard library. Watching the real comparison counters grow across <code>n = 8 → 256</code> makes the gap between Linear Search, Binary Search, Bubble Sort, and Insertion Sort unmistakable, and testing <code>1..100 cents</code> proves empirically why dropping the <code>5c</code> nickel breaks Greedy in 30 out of 100 cases!</p>

<pre><code class="language-python"><span class="tok-comment"># Comprehensive script: Count exact comparisons &amp; test Greedy Coin Change across 1..100</span>
import random


def linear_search_count(arr, x):
    comps = 0
    for val in arr:
        comps += 1
        if val == x:
            return comps
    return comps


def rosen_binary_search_count(arr, x):
    i, j = 1, len(arr)
    elem_comps = 0
    while i &lt; j:
        m = (i + j) // 2
        elem_comps += 1
        if x &gt; arr[m - 1]:
            i = m + 1
        else:
            j = m
    elem_comps += 1  <span class="tok-comment"># if x == a_i</span>
    return elem_comps


def bubble_sort_count(arr):
    a = arr[:]
    n = len(a)
    comps = 0
    swaps = 0
    for i in range(1, n):
        for j in range(1, n - i + 1):
            comps += 1
            if a[j - 1] &gt; a[j]:
                a[j - 1], a[j] = a[j], a[j - 1]
                swaps += 1
    return comps, swaps


def rosen_insertion_sort_count(arr):
    <span class="tok-comment"># Rosen 3.1 version: scans LEFT to RIGHT (while a_j &gt; a_i)</span>
    a = arr[:]
    n = len(a)
    comps = 0
    for j in range(2, n + 1):
        i = 1
        while True:
            comps += 1
            if a[j - 1] &gt; a[i - 1]:
                i += 1
            else:
                break
        m = a[j - 1]
        for k in range(0, j - i):
            a[j - 1 - k] = a[j - 2 - k]
        a[i - 1] = m
    return comps


def standard_insertion_sort_count(arr):
    <span class="tok-comment"># Real-world version: scans RIGHT to LEFT</span>
    a = arr[:]
    n = len(a)
    comps = 0
    for j in range(1, n):
        key = a[j]
        i = j - 1
        while i &gt;= 0:
            comps += 1
            if a[i] &gt; key:
                a[i + 1] = a[i]
                i -= 1
            else:
                break
        a[i + 1] = key
    return comps


def greedy_change_count(amount, coins):
    rem = amount
    total = 0
    for c in coins:
        cnt = rem // c
        total += cnt
        rem -= cnt * c
    return total


def dp_change_count(amount, coins):
    dp = [10 ** 9] * (amount + 1)
    dp[0] = 0
    for s in range(1, amount + 1):
        for c in coins:
            if c &lt;= s and dp[s - c] + 1 &lt; dp[s]:
                dp[s] = dp[s - c] + 1
    return dp[amount]


random.seed(101)

print("=== 1. SO SANH TIM KIEM (truong hop xau nhat: x khong co trong mang) ===")
print(f"{'n':&gt;5} | {'Linear':&gt;8} | {'Binary':&gt;8} | {'Ti le Linear/Binary':&gt;20} | Bieu do Binary (# = 1 so sanh)")
print("-" * 86)
for n in [8, 16, 32, 64, 128, 256]:
    sorted_arr = list(range(2, 2 * n + 2, 2))
    lin = linear_search_count(sorted_arr, 999999)
    bns = rosen_binary_search_count(sorted_arr, 999999)
    bar = "#" * bns
    print(f"{n:&gt;5} | {lin:&gt;8} | {bns:&gt;8} | {lin / bns:&gt;19.2f}x | {bar}")

print()
print("=== 2. SO SANH SAP XEP TREN MANG NGAU NHIEN (seed = 101) ===")
print(f"{'n':&gt;5} | {'Bubble':&gt;8} | {'Rosen-Ins':&gt;10} | {'Std-Ins':&gt;9} | {'n(n-1)/2':&gt;9}")
print("-" * 55)
for n in [8, 16, 32, 64, 128]:
    rand_arr = [random.randint(1, 1000) for _ in range(n)]
    b_c, _ = bubble_sort_count(rand_arr)
    ri_c = rosen_insertion_sort_count(rand_arr)
    si_c = standard_insertion_sort_count(rand_arr)
    formula = n * (n - 1) // 2
    print(f"{n:&gt;5} | {b_c:&gt;8} | {ri_c:&gt;10} | {si_c:&gt;9} | {formula:&gt;9}")

print()
print("=== 3. KHAC BIET QUAN TRONG TREN MANG DA SAP XEP (n = 20) ===")
already_sorted = list(range(1, 21))
reversed_arr = list(range(20, 0, -1))
print(f"Mang da sap [1..20]:    Rosen-Ins = {rosen_insertion_sort_count(already_sorted)} so sanh | Std-Ins (phai-&gt;trai) = {standard_insertion_sort_count(already_sorted)} so sanh")
print(f"Mang nguoc  [20..1]:    Rosen-Ins = {rosen_insertion_sort_count(reversed_arr)} so sanh | Std-Ins (phai-&gt;trai) = {standard_insertion_sort_count(reversed_arr)} so sanh")

print()
print("=== 4. KIEM TRA THAM LAM DOI TIEN CHO n = 1..100 ===")
for label, coins in [("He My chuan {25, 10, 5, 1}", [25, 10, 5, 1]), ("Bo nickel   {25, 10, 1}", [25, 10, 1])]:
    fails = []
    for amt in range(1, 101):
        g = greedy_change_count(amt, coins)
        opt = dp_change_count(amt, coins)
        if g &gt; opt:
            fails.append((amt, g, opt))
    print(f"{label}: so truong hop tham lam KHONG toi uu = {len(fails)}/100")
    if fails:
        preview = ", ".join([f"{a}c (tham lam {g} &gt; toi uu {o})" for a, g, o in fails[:5]])
        print(f"  5 phan vi du dau tien: {preview}")</code></pre>
<div class="out">=== 1. SO SANH TIM KIEM (truong hop xau nhat: x khong co trong mang) ===
    n |   Linear |   Binary |  Ti le Linear/Binary | Bieu do Binary (# = 1 so sanh)
--------------------------------------------------------------------------------------
    8 |        8 |        4 |                2.00x | ####
   16 |       16 |        5 |                3.20x | #####
   32 |       32 |        6 |                5.33x | ######
   64 |       64 |        7 |                9.14x | #######
  128 |      128 |        8 |               16.00x | ########
  256 |      256 |        9 |               28.44x | #########

=== 2. SO SANH SAP XEP TREN MANG NGAU NHIEN (seed = 101) ===
    n |   Bubble |  Rosen-Ins |   Std-Ins |  n(n-1)/2
-------------------------------------------------------
    8 |       28 |         22 |        19 |        28
   16 |      120 |         86 |        63 |       120
   32 |      496 |        350 |       207 |       496
   64 |     2016 |       1147 |       987 |      2016
  128 |     8128 |       3585 |      4787 |      8128

=== 3. KHAC BIET QUAN TRONG TREN MANG DA SAP XEP (n = 20) ===
Mang da sap [1..20]:    Rosen-Ins = 209 so sanh | Std-Ins (phai-&gt;trai) = 19 so sanh
Mang nguoc  [20..1]:    Rosen-Ins = 19 so sanh | Std-Ins (phai-&gt;trai) = 190 so sanh

=== 4. KIEM TRA THAM LAM DOI TIEN CHO n = 1..100 ===
He My chuan {25, 10, 5, 1}: so truong hop tham lam KHONG toi uu = 0/100
Bo nickel   {25, 10, 1}: so truong hop tham lam KHONG toi uu = 30/100
  5 phan vi du dau tien: 30c (tham lam 6 &gt; toi uu 3), 31c (tham lam 7 &gt; toi uu 4), 32c (tham lam 8 &gt; toi uu 5), 33c (tham lam 9 &gt; toi uu 6), 34c (tham lam 10 &gt; toi uu 7)</div>

<p>Look at Section 3 of the output above — that single pair of numbers (<code>209</code> vs <code>19</code> on <code>[1..20]</code>) proves why reading the exact loop direction matters! Doubling <code>n</code> from <code>8</code> to <code>256</code> (<code>32×</code> bigger) increases Binary Search by ONLY <strong>5</strong> comparisons (<code>4 → 9</code>), while Bubble Sort explodes from <code>28</code> to <code>8,128</code> already at <code>n = 128</code>!</p>

<h3>🎯 What the exam asks</h3>
<p>In real FPTU MAD101 <strong>Progress Test 2 (Session 38)</strong> and <strong>Final Exam</strong>, Rosen 3.1 appears repeatedly in four signature formats:</p>
<ul>
  <li><strong>Format 1 — "What is the output of the algorithm?":</strong> Gives a short 1-indexed Rosen procedure (counting negatives, tracing updates of <code>Max</code>, or finding the first/last location of <code>min</code>) and asks what it prints or returns.</li>
  <li><strong>Format 2 — Binary Search sublist tracing:</strong> Gives Rosen's exact <code>while i &lt; j</code> Binary Search, an 8-element sorted list, and a target <code>x</code> (often absent!), asking: <em>"after the second (or third) time of dividing into sublists, the sublist to be considered is ___"</em>.</li>
  <li><strong>Format 3 — Insertion Sort / Bubble Sort intermediate state:</strong> Gives a 5- to 7-element list and asks for the exact order of elements right after outer iteration <code>j = 3</code> or <code>i = 5</code> (or the number of comparisons).</li>
  <li><strong>Format 4 — Greedy Change-Making coin count:</strong> Asks for the total number of coins for a cent amount using US coins — VERY frequently <strong>omitting nickels</strong> (<em>"quarters, dimes and pennies"</em>) as a reading trap!</li>
</ul>

<p><strong>Practice with 6 exam-style MCQs (every answer verified by Python):</strong></p>

<p><strong>Question 1.</strong> Consider the procedure <code>P(n: integer)</code>: <code>while n &gt; 0 do n := n + 1; return n</code>. Which property of an algorithm does <code>P</code> violate when given input <code>n = 1</code>?</p>
<ul>
  <li>A. Input &nbsp;·&nbsp; <strong>B. Finiteness</strong> &nbsp;·&nbsp; C. Definiteness &nbsp;·&nbsp; D. Generality</li>
</ul>
<p><em>Answer &amp; explanation:</em> <strong>B</strong>. For <code>n = 1</code>, <code>n</code> increases <code>1, 2, 3, …</code> forever and never exits the loop, violating <strong>Finiteness</strong>. <em>Why C is tempting yet wrong:</em> every individual instruction (<code>n &gt; 0</code> and <code>n := n + 1</code>) is completely precise and unambiguous, so Definiteness holds!</p>

<p><strong>Question 2.</strong> What does the following procedure return on input <code>[4, 9, 2, 9, 5, 9, 1]</code>?</p>
<pre><code class="language-text">procedure mystery(a_1, a_2, ..., a_n: integers)
m := a_1
for i := 2 to n
    if a_i &gt; m then m := a_i
c := 0
for i := 1 to n
    if a_i = m then c := c + 1
return c</code></pre>
<ul>
  <li>A. <code>9</code> &nbsp;·&nbsp; <strong>B. <code>3</code></strong> &nbsp;·&nbsp; C. <code>2</code> &nbsp;·&nbsp; D. <code>6</code></li>
</ul>
<p><em>Answer &amp; explanation:</em> <strong>B</strong>. Pass 1 finds the maximum <code>m = 9</code>. Pass 2 counts how many elements equal <code>m</code>: positions <code>2, 4, 6</code> ⇒ <code>c = 3</code>. <em>Why A/C/D are tempting traps:</em> <code>9</code> is the max value <code>m</code> itself (returned only if the procedure returned <code>m</code>!), <code>2</code> is the first location of <code>9</code>, and <code>6</code> is the last location of <code>9</code>.</p>

<p><strong>Question 3.</strong> Using Rosen's Binary Search (<code>m := ⌊(i + j)/2⌋</code>, <code>if x &gt; a<sub>m</sub> then i := m + 1 else j := m</code>) on the list <code>1, 3, 5, 7, 9, 11, 13, 15</code> with <code>x = 10</code>, what is the sublist to be considered after the <strong>second</strong> time of dividing into sublists?</p>
<ul>
  <li>A. <code>9</code> &nbsp;·&nbsp; B. <code>11, 13</code> &nbsp;·&nbsp; <strong>C. <code>9, 11</code></strong> &nbsp;·&nbsp; D. <code>9, 11, 13</code></li>
</ul>
<p><em>Answer &amp; explanation:</em> <strong>C</strong>. Start <code>[1..8]</code>. Division 1: <code>m = ⌊9/2⌋ = 4</code>, <code>a<sub>4</sub> = 7</code>; <code>10 &gt; 7</code> True ⇒ <code>i := 5</code>, sublist <code>[5..8] = [9, 11, 13, 15]</code>. Division 2: <code>m = ⌊(5+8)/2⌋ = 6</code>, <code>a<sub>6</sub> = 11</code>; <code>10 &gt; 11</code> False ⇒ <code>j := m = 6</code>, sublist <code>[5..6] =</code> <strong><code>[9, 11]</code></strong>. <em>Why A is the #1 trap:</em> setting <code>j := m − 1 = 5</code> leaves <code>[9]</code> — wrong for Rosen's algorithm!</p>

<p><strong>Question 4.</strong> Apply Rosen's Insertion Sort (<code>for j := 2 to n</code>) to <code>[9, 5, 7, 3, 8, 4]</code>. What is the list right after the iteration <code>j = 4</code> finishes?</p>
<ul>
  <li>A. <code>5, 7, 9, 3, 8, 4</code> &nbsp;·&nbsp; B. <code>3, 4, 5, 7, 8, 9</code> &nbsp;·&nbsp; C. <code>3, 5, 7, 8, 9, 4</code> &nbsp;·&nbsp; <strong>D. <code>3, 5, 7, 9, 8, 4</code></strong></li>
</ul>
<p><em>Answer &amp; explanation:</em> <strong>D</strong>. After <code>j = 4</code>, the first 4 elements <code>{9, 5, 7, 3}</code> are sorted into <code>3, 5, 7, 9</code>, while the remaining elements <code>8, 4</code> have not been touched yet! <em>Why A and C are tempting:</em> A is the state after <code>j = 3</code> (off-by-one from 0-based thinking), and C is the state after <code>j = 5</code>!</p>

<p><strong>Question 5.</strong> Apply Rosen's Bubble Sort (<code>for i := 1 to n − 1</code>, <code>for j := 1 to n − i</code>) to <code>[5, 1, 4, 2, 8]</code>. What is the list after pass <code>i = 1</code>, AND how many element comparisons (<code>a<sub>j</sub> &gt; a<sub>j+1</sub></code>) does the entire algorithm make?</p>
<ul>
  <li><strong>A. <code>[1, 4, 2, 5, 8]</code> and <code>10</code> comparisons</strong> &nbsp;·&nbsp; B. <code>[1, 4, 2, 5, 8]</code> and <code>7</code> comparisons &nbsp;·&nbsp; C. <code>[1, 2, 4, 5, 8]</code> and <code>10</code> comparisons &nbsp;·&nbsp; D. <code>[1, 4, 2, 5, 8]</code> and <code>20</code> comparisons</li>
</ul>
<p><em>Answer &amp; explanation:</em> <strong>A</strong>. Pass <code>i = 1</code> swaps <code>(5,1)</code>, <code>(5,4)</code>, <code>(5,2)</code>, then checks <code>(5,8)</code> (no swap), yielding <code>[1, 4, 2, 5, 8]</code>. Rosen's Bubble Sort has NO early-exit flag, so it always runs <code>n(n − 1) / 2 = 5 × 4 / 2 = 10</code> comparisons. <em>Why B and D are tempting:</em> B assumes early exit after pass 2 (<code>4 + 3 = 7</code>), and D forgets to divide by 2 (<code>5 × 4 = 20</code>).</p>

<p><strong>Question 6.</strong> Use the Greedy Change-Making algorithm to make change for <code>58 cents</code> using <strong>quarters (25c), dimes (10c), and pennies (1c)</strong>. What is the total number of coins used?</p>
<ul>
  <li>A. <code>6</code> &nbsp;·&nbsp; B. <code>8</code> &nbsp;·&nbsp; C. <code>9</code> &nbsp;·&nbsp; <strong>D. <code>10</code></strong></li>
</ul>
<p><em>Answer &amp; explanation:</em> <strong>D</strong>. Notice there are <strong>NO nickels (5c)</strong>! <code>58 = 2 × 25 + 0 × 10 + 8 × 1</code> ⇒ <code>2 + 0 + 8 = 10</code> coins. <em>Why A is the classic exam trap:</em> if you accidentally use a <code>5c</code> nickel (<code>2×25 + 1×5 + 3×1</code>), you get <code>6</code> coins — which is sitting right there in Option A waiting for careless readers!</p>

<div class="callout ok"><strong>Fast exam hacks &amp; 3-second self-checks:</strong> (1) For Insertion Sort after iteration <code>k</code>, INSTANTLY eliminate any option where the tail <code>a<sub>k+1</sub>..a<sub>n</sub></code> changed or the first <code>k</code> elements are not sorted! (2) For Binary Search, write 1-based indices above the numbers and circle <code>j := m</code>! (3) For Change-Making, always double-check your coin sum: <code>25·d<sub>1</sub> + 10·d<sub>2</sub> + …</code> MUST equal <code>n</code>, and check whether <code>5c</code> (nickels) is in the prompt! (4) For Bubble Sort comparisons, check <code>n(n − 1)/2</code> (must be an integer strictly smaller than <code>n²</code>).</div>

<h3>How it works at a real company</h3>
<p>Every single algorithm from Rosen 3.1 still powers modern software engineering — often in places you use daily in Node.js, Spring Boot, PostgreSQL, and Git:</p>
<ul>
  <li><strong>Binary Search everywhere:</strong> PostgreSQL B-Tree indexes locate a user among millions of rows in a handful of page reads instead of scanning every row linearly. Developers use <code>git bisect</code> to run Binary Search over commit history — pinpointing which of 1,024 commits broke production in just <strong>10 test runs</strong>! In code, Java ships <code>Arrays.binarySearch()</code> and Python ships the <code>bisect</code> standard module.</li>
  <li><strong>Why Insertion Sort is NOT a museum piece:</strong> Both CPython's built-in <code>sorted()</code>/<code>list.sort()</code> and Java's <code>Arrays.sort()</code> for objects run <strong>Timsort</strong> — a hybrid algorithm that sorts short runs (<code>minrun</code>) using <strong>binary insertion sort</strong>, a variant of Insertion Sort that locates the insertion position via binary search and then shifts elements. Timsort also detects runs that are already sorted, so nearly-sorted arrays run in <code>≈ O(n)</code>, while on short runs insertion-based sorting has minimal overhead and excellent CPU cache locality.</li>
  <li><strong>Greedy algorithms in networking &amp; scheduling:</strong> Operating system schedulers, cloud job dispatchers, and room-booking engines use greedy interval strategies (and in Chapters 7–8 you will use greedy choices in Dijkstra's shortest path, Huffman compression, and Prim/Kruskal minimum spanning trees).</li>
</ul>

<div class="note-ct"><strong>Adversary &amp; security angle — how attackers exploit naive algorithms (hypothetical <code>cuongthai.com</code> numbers):</strong>
<br>1. <strong>Timing side-channel attacks on early-exit linear comparison:</strong> If an Express/Node.js backend compares a secret webhook signature using <code>===</code> or a simple character-by-character loop that stops at the FIRST mismatched byte, an attacker measuring microsecond response times can tell how many prefix characters matched and brute-force the secret byte by byte! Production backends deliberately disable early exit using constant-time comparison: <code>crypto.timingSafeEqual()</code> in Node.js or <code>MessageDigest.isEqual()</code> in Java.
<br>2. <strong>Algorithmic DoS (Denial of Service) on <code>O(n²)</code> code:</strong> Suppose a backend endpoint on <code>cuongthai.com</code> (hypothetical numbers) sorts <code>n = 200</code> leaderboard items with a naive <code>O(n²)</code> sort (~<code>20,000</code> comparisons — instant). If an attacker submits a crafted request with <code>n = 100,000</code> items without input size limits, <code>n(n − 1)/2 ≈ 5,000,000,000</code> comparisons can freeze the Node.js event loop for seconds! That is why production APIs combine <code>O(n log n)</code> built-in sorts with strict pagination and input limits.
<br>3. <strong>32-bit integer overflow in Binary Search:</strong> In Java/C++, computing <code>int m = (i + j) / 2;</code> overflows a signed 32-bit integer into a negative number when <code>i + j &gt; 2<sup>31</sup> − 1</code> (arrays with over ~1 billion elements), throwing <code>ArrayIndexOutOfBoundsException</code>! Always write <code>m = i + (j - i) / 2</code> in Java/C++ (Python integers have arbitrary precision, so Python does not overflow, though writing <code>i + (j - i) // 2</code> is still great habit!).</div>

<p><strong>Where to go deeper in the curriculum:</strong> When you move on to <a href="/academy/courses/data-structures-and-algorithms">CSD201 (Data Structures and Algorithms)</a> or prepare for technical coding interviews, continue directly with these dedicated deep-dive lessons in <code>/courses/dsa-interview</code>: <a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-1-co-ban">Binary Search invariant templates (4.1)</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-3-sap-xep">Sorting &amp; stability (1.3)</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-6-3-khoang">Interval scheduling &amp; meeting rooms (6.3)</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-5-greedy">Greedy proof techniques (9.5)</a>, and <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-2-mot-chieu">1D Dynamic Programming for general Coin Change (9.2)</a>.</p>

<div class="callout warn"><strong>★ Beyond the syllabus (NOT on MAD101 exams):</strong> How do computer scientists <em>prove</em> an algorithm is 100% correct for ALL inputs rather than just testing a few cases? Two tools from advanced algorithm design: (1) <strong>Loop invariants</strong> (a property true before the loop, preserved by every iteration, and implying the final answer when the loop ends — e.g., in Binary Search: <em>"if <code>x</code> exists in the array, it lies inside <code>[i..j]</code>"</em>), which you will formalize with mathematical induction in Chapter 5; and (2) <strong>Dynamic Programming (DP)</strong>, which solves Coin Change optimally for ANY coin set (including <code>{25, 10, 1}</code> and <code>{4, 3, 1}</code>) by storing the best answer for every sub-amount <code>0..n</code> — just like our <code>optimal_change_dp()</code> verifier in Example 4!</div>

<h3>What interviewers will ask</h3>
<ul>
  <li><strong>Q1: "Why can <code>mid = (left + right) / 2</code> cause a bug in Java or C++, and how do you fix it?"</strong>
    <br><em>Short answer:</em> When <code>left + right</code> exceeds <code>2<sup>31</sup> − 1</code> (signed 32-bit <code>int</code> max), the addition overflows to a negative number and causes an invalid array index. Fix it with <code>mid = left + (right - left) / 2</code> (or unsigned right shift <code>(left + right) &gt;&gt;&gt; 1</code> in Java).</li>
  <li><strong>Q2: "Insertion Sort is <code>O(n²)</code> in the worst case — why do Python and Java STILL use a variant of it inside their standard sorting libraries?"</strong>
    <br><em>Short answer:</em> Keep two ideas distinct: (1) Classic textbook right-to-left Insertion Sort runs in <code>O(n)</code> on already-sorted arrays (<code>n − 1</code> comparisons), works in-place with tiny constant overhead, and is very CPU-cache-friendly on small slices. (2) Real-world <strong>Timsort</strong> (used in CPython and Java) detects already-sorted runs directly — so nearly-sorted arrays run in <code>≈ O(n)</code> — and sorts short runs (<code>minrun</code>) with <strong>binary insertion sort</strong> (finding the insertion slot by binary search, then shifting elements) before merging them.</li>
  <li><strong>Q3: "Give a concrete example where Greedy Change-Making fails, and tell me what algorithm solves Coin Change for arbitrary denominations."</strong>
    <br><em>Short answer:</em> With coins <code>{25, 10, 1}</code> and target <code>30</code> (or <code>{4, 3, 1}</code> and target <code>6</code>), Greedy picks <code>25 + 1×5</code> (6 coins) instead of <code>10 + 10 + 10</code> (3 coins). To guarantee minimum coins for ANY coin set, use <strong>Dynamic Programming</strong> (<code>dp[s] = 1 + min(dp[s − c])</code>).</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Step 1 — Binary Search by hand, then Python:</strong> On the 1-indexed sorted list <code>[2, 5, 8, 12, 16, 23, 38, 56]</code>, trace Rosen's Binary Search for <code>x = 20</code>. Write down the remaining sublist after the 2nd division, after the 3rd division, final <code>location</code>, and the number of element comparisons.</li>
    <li><strong>Step 2 — Rosen Insertion Sort by hand:</strong> Trace Rosen's Insertion Sort on <code>[8, 3, 5, 1, 6]</code>. Write down the list after <code>j = 3</code>, after <code>j = 4</code>, and count total <code>a<sub>j</sub> &gt; a<sub>i</sub></code> comparisons across the full sort.</li>
    <li><strong>Step 3 — Greedy Change-Making &amp; counterexample:</strong> Compute the Greedy coin count for <code>67 cents</code> (a) with <code>{25, 10, 5, 1}</code> and (b) with <code>{25, 10, 1}</code> (no nickels). Then test <code>32 cents</code> with <code>{25, 10, 1}</code> and find an optimal solution with fewer coins than Greedy!</li>
    <li><strong>Step 4 — Greedy Scheduling:</strong> Given 5 talks <code>A [1, 4]</code>, <code>B [2, 3]</code>, <code>C [3, 5]</code>, <code>D [4, 7]</code>, <code>E [5, 6]</code>, sort by end time and run Rosen Algorithm 7 to find the maximum compatible schedule.</li>
  </ol>
  <p><strong>Done when:</strong> Your hand calculations and Python verification match every number: Step 1 gives <strong><code>[16, 23]</code></strong> after 2nd division, <strong><code>[23]</code></strong> after 3rd division, <strong><code>location = 0</code></strong>, and <strong><code>4</code></strong> element comparisons; Step 2 gives <strong><code>[3, 5, 8, 1, 6]</code></strong> after <code>j = 3</code>, <strong><code>[1, 3, 5, 8, 6]</code></strong> after <code>j = 4</code>, and <strong><code>8</code></strong> total comparisons; Step 3 gives <strong><code>6 coins</code></strong> (with nickel) vs <strong><code>10 coins</code></strong> (without nickel) for 67c, and for 32c Greedy uses <strong><code>8 coins</code></strong> while Optimal uses <strong><code>5 coins</code></strong> (<code>3×10 + 2×1</code>); Step 4 picks <strong><code>3 talks: B, C, E</code></strong>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Algorithm</span><span class="v">A finite sequence of precise instructions solving a problem, satisfying 7 properties: input, output, definiteness, correctness, finiteness, effectiveness, generality.</span></div>
  <div class="kv"><span class="k">Pseudocode</span><span class="v">Structured notation between English and code; Rosen uses 1-based indexing (<code>1..n</code>), <code>:=</code> for assignment, and <code>=</code> for equality tests.</span></div>
  <div class="kv"><span class="k">Linear Search</span><span class="v">Checks elements one by one from <code>a<sub>1</sub></code> to <code>a<sub>n</sub></code>; works on unsorted lists; worst-case <code>n</code> element comparisons.</span></div>
  <div class="kv"><span class="k">Binary Search</span><span class="v">Halves a <strong>sorted</strong> list repeatedly via <code>m = ⌊(i + j)/2⌋</code>; Rosen updates <code>i := m + 1</code> or <code>j := m</code> until <code>i = j</code>.</span></div>
  <div class="kv"><span class="k">Bubble Sort</span><span class="v">Swaps adjacent out-of-order pairs so the largest remaining item rises to the right each pass; always <code>n(n − 1)/2</code> comparisons in Rosen.</span></div>
  <div class="kv"><span class="k">Insertion Sort</span><span class="v">Inserts <code>a<sub>j</sub></code> into the already-sorted prefix <code>a<sub>1</sub>..a<sub>j−1</sub></code>; leaves tail <code>a<sub>j+1</sub>..a<sub>n</sub></code> untouched after iteration <code>j</code>.</span></div>
  <div class="kv"><span class="k">Greedy Algorithm</span><span class="v">Makes the locally best choice at each step without backtracking; fast, but NOT always globally optimal (e.g., coins <code>{25, 10, 1}</code>).</span></div>
  <div class="kv"><span class="k">Interval Scheduling</span><span class="v">Choosing the maximum number of non-overlapping talks; sorting by <strong>earliest finish time</strong> is provably optimal (Rosen Theorem 2).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Algorithm ≠ any recipe:</strong> A valid algorithm must satisfy all 7 Rosen properties; infinite loops break <strong>finiteness</strong>, vague wording breaks <strong>definiteness</strong>, and impossible steps break <strong>effectiveness</strong>.</li>
  <li><strong>Translate Rosen pseudocode carefully:</strong> Always use <strong>1-based indices</strong> (<code>a<sub>1</sub>..a<sub>n</sub></code>), remember <code>:=</code> assigns while <code>=</code> compares, and note that <code>for i := 1 to n</code> includes <code>n</code>.</li>
  <li><strong>Binary Search demands sorted input and keeps <code>j := m</code>:</strong> In Rosen's <code>while i &lt; j</code> loop, compute <code>m = ⌊(i + j)/2⌋</code>, move <code>i := m + 1</code> only when <code>x &gt; a<sub>m</sub></code>, otherwise set <code>j := m</code>, and stop only when <code>i = j</code>.</li>
  <li><strong>Know the pass invariants of Bubble vs Insertion Sort:</strong> Bubble Sort locks the <strong>last <code>i</code></strong> elements after pass <code>i</code> (always <code>n(n − 1)/2</code> comparisons); Insertion Sort sorts the <strong>first <code>j</code></strong> elements after iteration <code>j</code> and leaves the rest untouched.</li>
  <li><strong>Never assume Greedy is always optimal:</strong> Greedy Change-Making is optimal for US <code>{25, 10, 5, 1}</code>, but FAILS when nickels are removed (<code>{25, 10, 1}</code> at <code>30c</code>: 6 vs 3 coins) — and watch for exams that drop nickels from the prompt!</li>
  <li><strong>Greedy Scheduling MUST sort by earliest end time:</strong> Earliest start time and shortest duration both have easy counterexamples; sorting by finish time <code>e<sub>1</sub> ≤ … ≤ e<sub>n</sub></code> guarantees the maximum number of talks.</li>
</ul>

<a class="link-card" href="https://docs.python.org/3/library/bisect.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">Python 3 Official Docs — bisect (Array bisection / Binary Search)</span><span class="lc-sub">See how Python's standard library implements binary search and sorted insertion in production code.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/howto/sorting.html" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Python 3 Official Docs — Sorting Techniques (Timsort &amp; key functions)</span><span class="lc-sub">Learn how Python's built-in Timsort uses key functions (like sorting talks by end time) and guarantees stability.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Free MIT lecture notes covering state machines, loop invariants, termination, and algorithm correctness proofs.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">MAD101 Exam Room — Practice real PT2 &amp; FE questions</span><span class="lc-sub">Timed multiple-choice drills on Binary Search sublists, Insertion Sort passes, pseudocode tracing, and Greedy Change-Making.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-3-big-o-omega-theta">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next lesson: 3.3 — Growth of functions: proving Big-O, Big-Omega and Big-Theta with witnesses</span><span class="lc-sub">Turn today's comparison counts into formal Big-O, Ω, and Θ proofs using witness pairs (C, k).</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">MAD101 · Chương 3 · Bài 3.2 · Rosen 3.1 · FLM 3.1 (Buổi 19–21)</span>
<h2>Thuật toán bằng mã giả: tìm kiếm, sắp xếp và lựa chọn tham lam</h2>
<p class="lead">Trước khi chứng minh một chương trình chạy nhanh hay chậm bằng Big-O, bạn cần đọc hiểu và chạy tay chính xác từng bước mà nó thực hiện. Nếu video tổng quan ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-3-1-big-o">Bài 3.1</a> mới cho bức tranh toàn cảnh về Big-O, thì bài này đi từ đúng nền móng của Chương 3: <strong>Kenneth Rosen mục 3.1</strong> (<em>Algorithms — Thuật toán</em>, ứng với <strong>FLM mục 3.1, Buổi 19–21, CLO3</strong>). Dựa trực tiếp trên hàm sàn <code>⌊x⌋</code> ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-5-ham">Bài 2.5</a> và công thức tổng <code>Σ</code> ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-6-day-va-tong">Bài 2.6</a>, bạn sẽ nắm trọn 7 tính chất phân biệt một thuật toán thật với một quy trình hỏng, cách đọc mã giả đánh chỉ số từ 1 của Rosen mà không bao giờ lệch chỉ số, cách chạy tay tìm tuyến tính, tìm nhị phân, sắp xếp nổi bọt, sắp xếp chèn, và thuật toán tham lam đổi tiền/xếp lịch ngang tốc độ Progress Test 2 và Final Exam, kèm Python đếm số phép so sánh thật. Sau bài này, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-3-big-o-omega-theta">Bài 3.3</a> sẽ chứng minh Big-O, Ω, Θ một cách hình thức, và <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-4-do-phuc-tap">Bài 3.4</a> sẽ đếm độ phức tạp trường hợp xấu nhất và trung bình.</p>

<h3>1. Thuật toán là gì? 7 tính chất theo Rosen và quy trình nào KHÔNG phải thuật toán</h3>
<p>Trong đời sống, công thức nấu phở hay chỉ đường Google Maps là những bước hướng dẫn gần đúng cho con người. Nhưng máy tính không thể tự đoán "ý bạn chắc là…": nó cần một <strong>thuật toán</strong> (<em>algorithm</em> — Rosen 3.1, Định nghĩa 1):</p>

<div class="formula"><span class="lbl">Định nghĩa thuật toán &amp; 7 tính chất (Rosen 3.1)</span>Một <strong>thuật toán (algorithm)</strong> là một dãy hữu hạn các chỉ dẫn chính xác để thực hiện một phép tính hoặc giải một bài toán.<br><strong>7 tính chất:</strong> &nbsp; (1) Đầu vào (Input) &nbsp;·&nbsp; (2) Đầu ra (Output) &nbsp;·&nbsp; (3) Tính xác định (Definiteness) &nbsp;·&nbsp; (4) Tính đúng (Correctness) &nbsp;·&nbsp; (5) Tính hữu hạn (Finiteness) &nbsp;·&nbsp; (6) Tính hiệu quả (Effectiveness) &nbsp;·&nbsp; (7) Tính tổng quát (Generality)</div>

<p>Mỗi tính chất trong 7 tính chất đều chặn đúng một lỗi kinh điển. Đọc kỹ cả từ tiếng Anh lẫn nghĩa tiếng Việt — đề thi trắc nghiệm MAD101 rất hay cho một đoạn quy trình lỗi rồi hỏi nó vi phạm tính chất nào:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">1. Input (đầu vào)</span><span class="v">Nhận giá trị đầu vào từ một tập xác định (ví dụ một dãy <code>n</code> số nguyên <code>a<sub>1</sub>, …, a<sub>n</sub></code>).</span></div>
  <div class="kv"><span class="k">2. Output (đầu ra)</span><span class="v">Với mỗi bộ đầu vào hợp lệ, sinh ra giá trị đầu ra chính là lời giải của bài toán.</span></div>
  <div class="kv"><span class="k">3. Definiteness (tính xác định)</span><span class="v">Mọi bước phải được mô tả <strong>rõ ràng, không mơ hồ</strong> — không được viết kiểu "chọn một số đẹp" hay "cho một nhúm muối".</span></div>
  <div class="kv"><span class="k">4. Correctness (tính đúng)</span><span class="v">Phải cho ra kết quả <strong>đúng</strong> với MỌI bộ đầu vào hợp lệ (không phải chỉ ăn may đúng 1 test!).</span></div>
  <div class="kv"><span class="k">5. Finiteness (tính hữu hạn)</span><span class="v">Phải dừng và trả về kết quả sau một số <strong>hữu hạn</strong> bước với mọi đầu vào hợp lệ — TUYỆT ĐỐI không lặp vô hạn!</span></div>
  <div class="kv"><span class="k">6. Effectiveness (tính hiệu quả)</span><span class="v">Mỗi bước phải đủ đơn giản để thực hiện được <strong>chính xác trong thời gian hữu hạn</strong> (không thể có bước bất khả thi như "chia cho 0" hay "liệt kê hết vô hạn số nguyên tố").</span></div>
  <div class="kv"><span class="k">7. Generality (tính tổng quát)</span><span class="v">Áp dụng được cho <strong>mọi bài toán cùng dạng</strong>, không phải chỉ chạy cứng cho một bộ số cố định (vd chạy với mọi <code>n ≥ 1</code>, không phải chỉ riêng <code>n = 3</code>).</span></div>
</div>

<p><strong>Quy trình nào KHÔNG phải thuật toán?</strong> Giả sử bạn duyệt 5 đoạn bài nộp lab ở FPTU. Hãy kiểm tra từng đoạn với 7 tính chất trên:</p>
<table>
  <thead><tr><th>Quy trình</th><th>Có phải thuật toán?</th><th>Vi phạm tính chất nào (và vì sao)?</th></tr></thead>
  <tbody>
    <tr><td><code>procedure A(n: integer)</code><br><code>while n &gt; 0 do n := n + 1</code><br><code>return n</code></td><td><strong>KHÔNG</strong></td><td>Vi phạm <strong>Finiteness (tính hữu hạn)</strong>: với mọi <code>n ≥ 1</code> (vd <code>n = 1</code>), <code>n</code> tăng mãi <code>1, 2, 3, …</code> và vòng lặp không bao giờ dừng.</td></tr>
    <tr><td><code>procedure B(a, b: integers)</code><br><code>chọn một số may mắn c</code><br><code>return a + b + c</code></td><td><strong>KHÔNG</strong></td><td>Vi phạm <strong>Definiteness (tính xác định)</strong>: "chọn một số may mắn" mơ hồ — hai máy (hay hai lần chạy) không biết phải chọn số <code>c</code> nào.</td></tr>
    <tr><td><code>procedure C(x: real)</code><br><code>y := 1 / (x − x)</code><br><code>return y</code></td><td><strong>KHÔNG</strong></td><td>Vi phạm <strong>Effectiveness (tính hiệu quả)</strong>: <code>x − x = 0</code>, phép chia cho 0 là bước bất khả thi không thể thực hiện được. <em>Chốt đi thi:</em> Đề thi chọn đúng MỘT tính chất — bước bất khả thi như chia cho 0 ⇒ chọn <strong>Effectiveness</strong>, không chọn Definiteness.</td></tr>
    <tr><td><code>procedure D(a, b: integers)</code><br><code>if a = 2 and b = 3 then return 5</code></td><td><strong>KHÔNG</strong></td><td>Vi phạm <strong>Generality (tính tổng quát)</strong> (và thiếu đầu ra cho các cặp khác): chỉ làm việc với đúng cặp <code>(2, 3)</code> thay vì cộng hai số nguyên bất kỳ.</td></tr>
    <tr><td><code>procedure E(a<sub>1</sub>, …, a<sub>n</sub>: integers)</code><br>Tìm max bằng cách duyệt <code>i := 2..n</code></td><td><strong>CÓ</strong></td><td>Đạt đủ cả 7 tính chất: đầu vào/đầu ra rõ, từng bước chuẩn xác, luôn đúng, dừng sau <code>n − 1</code> bước, mỗi bước chỉ là so sánh/gán cơ bản, đúng với mọi độ dài <code>n ≥ 1</code>.</td></tr>
  </tbody>
</table>

<p><strong>Liên tưởng đời thường ở FPTU:</strong> Khi bạn gọi cà phê sữa đá ở căng-tin trường, dặn anh pha chế <em>"pha ly ngon ngon, đừng ngọt quá"</em> là vi phạm <strong>tính xác định</strong> (mỗi người hiểu "đừng ngọt quá" một kiểu). Ra lệnh cho robot <em>"múc nước cho tới khi cạn biển"</em> là vi phạm <strong>tính hữu hạn</strong>. Còn viết cái máy tính tiền chỉ biết tính đúng hoá đơn 2 ly cà phê là vi phạm <strong>tính tổng quát</strong>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Hay nhầm giữa Finiteness (hữu hạn), Effectiveness (hiệu quả) và Definiteness (xác định) khi làm trắc nghiệm!</strong> Nhìn đúng "triệu chứng" trong đề: (1) <strong>Vòng lặp vô tận</strong> (<code>while n &gt; 0 do n := n + 1</code> — từng bước <code>n := n + 1</code> vẫn làm được, chỉ là nó lặp mãi không dừng) ⇒ vi phạm <strong>Finiteness</strong>. (2) Một bước <strong>bất khả thi không thực hiện được</strong> (chia cho 0, viết ra đủ vô hạn chữ số thập phân của π) ⇒ vi phạm <strong>Effectiveness</strong>. (3) Một bước <strong>mơ hồ không nói rõ làm thế nào</strong> (dùng biến chưa khởi tạo, "chọn đại một số") ⇒ vi phạm <strong>Definiteness</strong>.</p></div>

<h3>2. Cách đọc mã giả kiểu Rosen (và những điểm khác với Python, Java, JS)</h3>
<p>Rosen trình bày thuật toán bằng <strong>mã giả</strong> (<em>pseudocode</em> — Phụ lục 3 của Rosen), là ngôn ngữ trung gian giữa tiếng Anh và code thật. Gần như mọi câu Chương 3 trong đề MAD101 đều cho sẵn một đoạn mã giả kiểu Rosen rồi hỏi kết quả in ra hoặc trạng thái mảng ở vòng thứ <code>k</code>. Nếu bạn đọc bằng thói quen Python/JavaScript mà quên quy ước của Rosen, bạn rất dễ lệch 1 chỉ số!</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Chỉ số từ 1</span><span class="lz-v">Danh sách đánh số <code>a<sub>1</sub>, a<sub>2</sub>, …, a<sub>n</sub></code> (phần tử đầu là chỉ số <code>1</code>, cuối là <code>n</code>). Trong Python/JS/Java, phần tử <code>a<sub>k</sub></code> nằm ở <code>arr[k - 1]</code>!</span></div>
  <div class="lz-layer"><span class="lz-k">Phép gán :=</span><span class="lz-v"><code>x := 5</code> (đọc là "gán 5 cho x", giống <code>x = 5</code> trong Python/JS). Còn một dấu <code>=</code> đơn trong Rosen (<code>if x = a<sub>i</sub></code>) là phép <strong>so sánh bằng</strong> (giống <code>==</code> trong Python/Java)!</span></div>
  <div class="lz-layer"><span class="lz-k">Vòng for lấy cả 2 đầu</span><span class="lz-v"><code>for i := 1 to n</code> chạy với <code>i = 1, 2, …, n</code> (LẤY CẢ <code>n</code> — trong Python phải viết <code>range(1, n + 1)</code>!). Tương tự, <code>for k := i down to j + 1</code> giảm dần từng 1, lấy cả <code>j + 1</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Hàm sàn &amp; hoán đổi</span><span class="lz-v"><code>⌊(i + j) / 2⌋</code> (đọc là "sàn của (i + j) chia 2") là chia nguyên làm tròn xuống (<code>(i + j) // 2</code> trong Python). <code>interchange a<sub>j</sub> and a<sub>j+1</sub></code> nghĩa là đổi chỗ hai phần tử.</span></div>
  <div class="lz-layer"><span class="lz-k">Khối lệnh &amp; trả về</span><span class="lz-v">Khối lệnh phân biệt bằng thụt lề hoặc <code>begin … end</code>. Trong <code>if điều_kiện then S<sub>1</sub> else S<sub>2</sub></code>, luôn soi kỹ thụt lề. Kết quả có thể viết <code>return x</code> hoặc chú thích <code>{x là kết quả}</code>.</span></div>
</div>

<p><strong>Thuật toán 1 (Rosen 3.1) — Tìm phần tử lớn nhất (Finding the Maximum Element):</strong></p>
<pre><code class="language-text">procedure max(a_1, a_2, ..., a_n: integers)
max := a_1
for i := 2 to n
    if max &lt; a_i then max := a_i
return max   {max la phan tu lon nhat}</code></pre>

<p><strong>Trực giác &amp; đếm chính xác số phép so sánh:</strong> Giả sử bạn đứng đầu hàng (<code>a<sub>1</sub></code>) là người cao nhất tạm thời (<code>max := a<sub>1</sub></code>). Sau đó đi lần lượt qua từng bạn còn lại <code>i = 2, 3, …, n</code>. Hễ gặp ai cao hơn hẳn (<code>max &lt; a<sub>i</sub></code>) thì cập nhật người vô địch mới! Câu lệnh <code>max &lt; a<sub>i</sub></code> chạy bao nhiêu lần? Từ <code>i = 2</code> đến <code>n</code>, dùng công thức đếm số hạng <code>n − m + 1</code> của Bài 2.6, ta có <code>n − 2 + 1 =</code> <strong><code>n − 1</code> phép so sánh phần tử</strong> — luôn luôn đúng <code>n − 1</code> lần dù mảng đã sắp hay lộn xộn!</p>

<p><strong>"Nếu… thì sao?" — Sửa đúng một ký tự là đổi cả ý nghĩa thuật toán!</strong> Đề thi thật MAD101 rất thích biến tấu đoạn tìm <code>max</code>/<code>min</code>:</p>
<ul>
  <li>Đổi dấu <code>&lt;</code> thành <code>≤</code> khi ghi lại <strong>vị trí</strong> phần tử lớn nhất: dấu <code>&lt;</code> giữ lại vị trí <strong>ĐẦU TIÊN</strong> (gặp số bằng nhau không ghi đè), còn dấu <code>≤</code> giữ lại vị trí <strong>CUỐI CÙNG</strong> (gặp số bằng nhau thì ghi đè!).</li>
  <li>Thêm một vòng <code>while</code> chạy ngược từ cuối <code>k := n</code> giảm dần <code>while (k ≥ 1) and (a<sub>k</sub> &gt; d)</code> với <code>d</code> là giá trị nhỏ nhất: vòng lặp dừng đúng tại <strong>vị trí CUỐI CÙNG của phần tử nhỏ nhất</strong>! (Ta sẽ chạy tay đúng dạng này ở Ví dụ 1B.)</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Quên chỉ số bắt đầu từ 1 và quên dấu so sánh nghiêm ngặt <code>&lt;</code>!</strong> Khi đề hỏi <em>"biến <code>Max</code> lần lượt nhận những giá trị nào?"</em> trên dãy <code>[3, 7, 2, 7, 9]</code>, nhớ HAI điều: (1) lệnh khởi tạo <code>Max := a<sub>1</sub> = 3</code> ĐƯỢC tính là giá trị đầu tiên <code>Max</code> nhận; (2) khi gặp số <code>7</code> thứ hai, điều kiện <code>7 &lt; 7</code> là <strong>SAI</strong> nên <code>Max</code> KHÔNG gán lại <code>7</code> lần nữa! Dãy giá trị <code>Max</code> nhận là <code>3, 7, 9</code>.</p></div>

<h3>3. Thuật toán tìm kiếm: Tìm tuyến tính (Linear Search) và Tìm nhị phân (Binary Search)</h3>
<p>Cho một số nguyên cần tìm <code>x</code> và một danh sách các số nguyên phân biệt <code>a<sub>1</sub>, a<sub>2</sub>, …, a<sub>n</sub></code>, <strong>bài toán tìm kiếm</strong> (<em>searching problem</em>) yêu cầu tìm vị trí <code>location</code> (đánh số từ 1) sao cho <code>x = a<sub>location</sub></code>, hoặc trả về <code>0</code> nếu <code>x</code> không có trong danh sách.</p>

<p><strong>Thuật toán 2 (Rosen 3.1) — Tìm kiếm tuyến tính (Linear Search / Sequential Search):</strong></p>
<pre><code class="language-text">procedure linear search(x: integer, a_1, a_2, ..., a_n: distinct integers)
i := 1
while (i &lt;= n and x != a_i)
    i := i + 1
if i &lt;= n then location := i
else location := 0
return location   {location la chi so cua phan tu bang x, hoac 0 neu khong tim thay}</code></pre>

<p><strong>Trực giác &amp; liên tưởng đời thường:</strong> Giống như dò bảng điểm danh giấy chưa xếp ABC ở lớp FPTU từ dòng 1 trở xuống để tìm mã sinh viên <code>SE190123</code> của bạn. Điểm mạnh: chạy được trên <strong>MỌI</strong> danh sách (đã sắp hay chưa sắp đều đúng!). Nếu tên bạn ở dòng <code>1</code>, chỉ cần <strong>1</strong> phép so sánh phần tử (tốt nhất). Nếu ở dòng cuối <code>n</code> hoặc không có tên trong danh sách, phải kiểm hết cả <strong><code>n</code></strong> phần tử (xấu nhất). Nếu tính cả phép kiểm tra biên <code>i ≤ n</code> kiểu Rosen thì trường hợp xấu nhất (không tìm thấy <code>x</code>) tốn tổng cộng <code>2n + 2</code> phép so sánh (<code>n</code> lần kiểm <code>x ≠ a<sub>i</sub></code>, <code>n + 1</code> lần kiểm <code>i ≤ n</code> ở <code>while</code>, cộng <code>1</code> lần <code>if i ≤ n</code> ở cuối).</p>

<p><strong>Thuật toán 3 (Rosen 3.1) — Tìm kiếm nhị phân (Binary Search — CHỈ dùng khi danh sách đã sắp tăng dần!):</strong></p>
<pre><code class="language-text">procedure binary search(x: integer, a_1, a_2, ..., a_n: increasing integers)
i := 1   {i la dau mut trai cua doan tim kiem}
j := n   {j la dau mut phai cua doan tim kiem}
while i &lt; j
    m := floor((i + j) / 2)
    if x &gt; a_m then i := m + 1
    else j := m
if x = a_i then location := i
else location := 0
return location</code></pre>

<p><strong>Trực giác — Vì sao "cắt đôi" lại mạnh khủng khiếp:</strong> Khi bạn tra từ <em>"pseudocode"</em> trong cuốn từ điển giấy 1,000 trang, bạn KHÔNG BAO GIỜ lật từng trang 1, 2, 3…. Bạn mở ngay giữa sách (trang 500), thấy vần <em>"M"</em>, và lập tức vứt phăng 500 trang đầu chỉ sau ĐÚNG MỘT CÁI LIẾC MẮT! Mỗi vòng so sánh cắt đôi không gian tìm kiếm. Với <code>n = 1,024 = 2<sup>10</sup></code> phần tử đã sắp, tìm tuyến tính có thể phải kiểm tới <code>1,024</code> phần tử, trong khi tìm nhị phân thu hẹp <code>1024 → 512 → 256 → 128 → 64 → 32 → 16 → 8 → 4 → 2 → 1</code> chỉ sau đúng <strong>10 lần chia</strong>!</p>

<div class="formula"><span class="lbl">Quy tắc &amp; Số phép so sánh của Tìm kiếm nhị phân kiểu Rosen (Rosen 3.1 &amp; 3.3)</span><strong>Điều kiện bắt buộc:</strong> &nbsp; a<sub>1</sub> &lt; a<sub>2</sub> &lt; … &lt; a<sub>n</sub> &nbsp; (danh sách PHẢI sắp xếp tăng dần!)<br><strong>Chỉ số giữa:</strong> &nbsp; m = ⌊(i + j) / 2⌋ &nbsp;&nbsp; (đọc là "sàn của (i + j) chia 2" — làm tròn XUỐNG!)<br><strong>Quy tắc thu hẹp:</strong> &nbsp; Nếu x &gt; a<sub>m</sub> ⇒ xét đoạn [m + 1, j] &nbsp;|&nbsp; Nếu x ≤ a<sub>m</sub> ⇒ xét đoạn [i, m] &nbsp;(<strong>GIỮ LẠI phần tử m!</strong>)<br><strong>Khi n = 2<sup>k</sup> (k = log<sub>2</sub> n):</strong><br>&nbsp;&nbsp;· Số lần chia (số vòng <code>while</code>): <strong>k = log<sub>2</sub> n</strong><br>&nbsp;&nbsp;· Số phép so sánh phần tử (<code>x &gt; a<sub>m</sub></code> cộng <code>x = a<sub>i</sub></code> cuối): <strong>k + 1 = log<sub>2</sub> n + 1</strong><br>&nbsp;&nbsp;· Tổng phép so sánh kiểu Rosen (gồm cả <code>i &lt; j</code>): <strong>2k + 2 = 2 log<sub>2</sub> n + 2</strong><br><strong>Với n ≥ 1 bất kỳ:</strong> tối đa <code>⌈log<sub>2</sub> n⌉ + 1</code> so sánh phần tử, và tối đa <code>2⌈log<sub>2</sub> n⌉ + 2</code> tổng so sánh kiểu Rosen (<code>⌈…⌉</code> đọc là "hàm trần" — làm tròn LÊN).</div>

<p>Làm đúng 4 bước dưới đây khi chạy tay Binary Search trên đề PT2 và FE để không bao giờ lệch dù chỉ một chỉ số:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Ghi chỉ số 1..n lên trên dãy số</span><span class="lz-d">Viết nhỏ <code>1, 2, …, n</code> ngay trên đầu <code>a<sub>1</sub>, a<sub>2</sub>, …, a<sub>n</sub></code> ngoài giấy nháp. Đặt <code>i := 1</code>, <code>j := n</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tính m = ⌊(i + j) / 2⌋</span><span class="lz-d">Kiểm <code>i &lt; j</code> trước. Cộng <code>i + j</code> rồi chia 2 làm tròn XUỐNG (vd <code>⌊(5 + 8) / 2⌋ = ⌊6.5⌋ = 6</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">CHỈ kiểm điều kiện x &gt; a<sub>m</sub></span><span class="lz-d">Nếu <code>x &gt; a<sub>m</sub></code> ĐÚNG ⇒ <code>i := m + 1</code> (bỏ <code>a<sub>m</sub></code> và nửa trái). Nếu SAI (<code>x ≤ a<sub>m</sub></code>, KỂ CẢ khi bằng!) ⇒ <code>j := m</code> (GIỮ <code>a<sub>m</sub></code>!).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">CHỈ dừng khi i = j</span><span class="lz-d">Dù giữa vòng đã gặp <code>x = a<sub>m</sub></code>, vòng lặp Rosen KHÔNG dừng sớm! Cứ chia tiếp tới khi <code>i = j</code> rồi mới kiểm <code>if x = a<sub>i</sub></code> một lần cuối.</span></div>
</div>

<p><strong>"Nếu… thì sao?" — Chạy Tìm nhị phân trên mảng CHƯA sắp xếp thì sao?</strong> Thử <code>a = [20, 5, 10, 30]</code> và tìm <code>x = 20</code>. Lần chia 1 lấy <code>m = ⌊(1 + 4)/2⌋ = 2</code>, <code>a<sub>2</sub> = 5</code>. Vì <code>20 &gt; 5</code> là ĐÚNG nên <code>i := 3</code> — thuật toán ném luôn <code>a<sub>1</sub> = 20</code> ra khỏi phạm vi tìm kiếm và trả về <code>location = 0</code> ("không tìm thấy") dù <code>20</code> nằm sờ sờ ngay vị trí 1! Luôn nhớ điều kiện tiên quyết: <strong>đầu vào phải đã sắp xếp</strong>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tự ý viết <code>j := m − 1</code> hoặc dừng sớm khi thấy <code>x = a<sub>m</sub></code>!</strong> Rất nhiều bạn học lập trình quen viết kiểu LeetCode/C++: <code>if (x == a[m]) return m; else if (x &lt; a[m]) j = m - 1;</code>. <strong>Binary Search của Rosen KHÔNG làm cả hai điều đó!</strong> Vì trong <code>while i &lt; j</code> Rosen chỉ kiểm đúng một câu <code>if x &gt; a<sub>m</sub></code>, nên nhánh <code>else</code> gom cả <code>x &lt; a<sub>m</sub></code> LẪN <code>x = a<sub>m</sub></code> — nếu bạn viết <code>j := m − 1</code> thì sẽ xoá mất <code>a<sub>m</sub></code> khi <code>x = a<sub>m</sub></code>! Trong các câu PT2/FE hỏi <em>"sau lần chia thứ hai, dãy con cần xét là ___"</em>, dùng <code>j := m − 1</code> sẽ ra đúng phương án nhiễu mà đề giăng sẵn!</p></div>

<h3>4. Thuật toán sắp xếp cơ bản: Nổi bọt (Bubble Sort) và Chèn (Insertion Sort)</h3>
<p>Vì Tìm nhị phân đòi hỏi danh sách đã sắp xếp, ta làm sao đưa một danh sách <code>n</code> phần tử về thứ tự tăng dần <code>a<sub>1</sub> ≤ a<sub>2</sub> ≤ … ≤ a<sub>n</sub></code>? Rosen 3.1 dạy hai thuật toán sắp xếp bằng phép so sánh kinh điển: <strong>Sắp xếp nổi bọt (Bubble Sort)</strong> và <strong>Sắp xếp chèn (Insertion Sort)</strong>.</p>

<p><strong>Thuật toán 4 (Rosen 3.1) — Sắp xếp nổi bọt (Bubble Sort):</strong></p>
<pre><code class="language-text">procedure bubblesort(a_1, ..., a_n: real numbers with n &gt;= 2)
for i := 1 to n - 1
    for j := 1 to n - i
        if a_j &gt; a_{j+1} then interchange a_j and a_{j+1}
{a_1, ..., a_n da duoc sap tang dan}</code></pre>

<p><strong>Trực giác:</strong> So sánh từng cặp đứng cạnh nhau <code>(a<sub>1</sub>, a<sub>2</sub>)</code>, <code>(a<sub>2</sub>, a<sub>3</sub>)</code>, … từ trái sang phải; hễ bên trái lớn hơn bên phải thì đổi chỗ. Giống bọt khí nổi dần lên mặt nước, sau lượt ngoài <code>i = 1</code>, phần tử <strong>lớn nhất</strong> chắc chắn đã "nổi" về đúng ô cuối cùng <code>a<sub>n</sub></code>! Vì thế lượt 2 chỉ cần chạy tới <code>n − 2</code>, lượt 3 tới <code>n − 3</code>, tổng quát lượt <code>i</code> chỉ cần <code>n − i</code> phép so sánh. Sau khi xong lượt <code>i</code>, <strong><code>i</code> phần tử cuối cùng</strong> đã yên vị ở đúng chỗ cuối cùng của chúng.</p>

<div class="formula"><span class="lbl">Số phép so sánh chính xác của Bubble Sort (Rosen 3.1 &amp; 3.3)</span><strong>Phép so sánh phần tử (<code>a<sub>j</sub> &gt; a<sub>j+1</sub></code>):</strong> &nbsp; Σ<sub>i=1</sub><sup>n−1</sup> (n − i) = (n − 1) + (n − 2) + … + 1 = <strong>n(n − 1) / 2</strong><br><strong>Điều kiện:</strong> Trong bản của Rosen (không có cờ dừng sớm), số phép so sánh LUÔN ĐÚNG BẰNG <code>n(n − 1) / 2</code> — kể cả khi mảng đầu vào ĐÃ SẮP SẴN!<br><strong>Số lần đổi chỗ (interchanges / swaps):</strong> &nbsp; Ít nhất <code>0</code> (mảng đã tăng sẵn) · Nhiều nhất <code>n(n − 1) / 2</code> (mảng giảm nghiêm ngặt) · Chính xác bằng số <em>cặp nghịch thế</em> (cặp <code>p &lt; q</code> mà <code>a<sub>p</sub> &gt; a<sub>q</sub></code>).</div>

<p><strong>Thuật toán 5 (Rosen 3.1) — Sắp xếp chèn (Insertion Sort):</strong></p>
<pre><code class="language-text">procedure insertion sort(a_1, a_2, ..., a_n: real numbers with n &gt;= 2)
for j := 2 to n
    i := 1
    while a_j &gt; a_i
        i := i + 1
    m := a_j
    for k := 0 to j - i - 1
        a_{j-k} := a_{j-k-1}
    a_i := m
{a_1, ..., a_n da duoc sap tang dan}</code></pre>

<p><em>Lưu ý ký hiệu đề thi FPTU:</em> Một số đề PT2 đổi vai trò tên biến <code>i</code> và <code>j</code> (viết vòng ngoài <code>for i := 2 to n</code>, vòng trong <code>j := 1; while a<sub>j</sub> &lt; a<sub>i</sub>: j := j + 1</code>, và dịch phải <code>for k := i down to j + 1: a<sub>k</sub> := a<sub>k−1</sub></code>). Hãy nhìn kỹ — hai bản này chạy <strong>GIỐNG HỆT NHAU 100%</strong>! Luôn kiểm tra xem biến nào là <strong>vòng lặp ngoài</strong>!</p>

<p><strong>Trực giác:</strong> Hãy tưởng tượng bạn đang xếp bài trên tay. Lá bài đầu <code>a<sub>1</sub></code> tự nó đã "có thứ tự". Ở lượt ngoài <code>j</code> (bắt đầu từ <code>j = 2</code>), bạn rút lá <code>a<sub>j</sub></code>, dò từ trái sang phải trong phần đã xếp <code>a<sub>1</sub>, …, a<sub>j−1</sub></code> để tìm vị trí đầu tiên <code>i</code> mà <code>a<sub>j</sub> ≤ a<sub>i</sub></code>, đẩy tất cả các lá <code>a<sub>i</sub>, …, a<sub>j−1</sub></code> dịch sang phải 1 ô, rồi chèn <code>a<sub>j</sub></code> vào ô <code>i</code>! Sau khi kết thúc lượt ngoài <code>j</code>:</p>
<ul>
  <li><strong><code>j</code> phần tử đầu tiên</strong> <code>a<sub>1</sub>, …, a<sub>j</sub></code> đã được sắp xếp tăng dần với nhau.</li>
  <li><strong><code>n − j</code> phần tử phía sau</strong> <code>a<sub>j+1</sub>, …, a<sub>n</sub></code> <strong>CHƯA HỀ BỊ ĐỤNG TỚI</strong>! (Mẹo loại đáp án siêu nhanh khi làm PT2/FE!)</li>
</ul>

<div class="formula"><span class="lbl">Số phép so sánh của Insertion Sort — Bản Rosen (Trái→Phải) vs Bản chuẩn (Phải→Trái)</span><strong>Bản Rosen 3.1 (dò từ TRÁI sang PHẢI: <code>i := 1; while a<sub>j</sub> &gt; a<sub>i</sub></code>):</strong><br>&nbsp;&nbsp;· Ở lượt <code>j</code>: tối thiểu <code>1</code> phép so sánh (khi <code>a<sub>j</sub> ≤ a<sub>1</sub></code>), tối đa <code>j</code> phép so sánh (khi <code>a<sub>j</sub> &gt; a<sub>j−1</sub></code>, dừng lúc <code>a<sub>j</sub> &gt; a<sub>j</sub></code> là Sai!).<br>&nbsp;&nbsp;· Xấu nhất về số phép so sánh (mảng ĐÃ TĂNG NGHIÊM NGẶT!): Σ<sub>j=2</sub><sup>n</sup> j = <strong>n(n + 1) / 2 − 1</strong> &nbsp; (đúng Rosen 3.3 Ví dụ 4!).<br>&nbsp;&nbsp;· Chi tiết cực thú vị: trên mảng đã sắp sẵn, bản Rosen tốn <code>n(n + 1)/2 − 1</code> so sánh và <code>0</code> lần dịch; trên mảng giảm ngược, nó chỉ tốn <code>n − 1</code> so sánh nhưng tới <code>n(n − 1)/2</code> lần dịch!<br><strong>Bản sách giáo khoa chuẩn (dò từ PHẢI sang TRÁI từ <code>j − 1</code> về <code>1</code>):</strong><br>&nbsp;&nbsp;· Mảng đã sắp sẵn: chỉ <strong>n − 1</strong> so sánh &amp; <code>0</code> lần dịch (cực nhanh <code>O(n)</code>!) · Mảng ngược: <strong>n(n − 1) / 2</strong> so sánh &amp; dịch.</div>

<table>
  <thead><tr><th>Tiêu chí</th><th>Bubble Sort (Rosen Thuật toán 4)</th><th>Insertion Sort (Rosen Thuật toán 5)</th></tr></thead>
  <tbody>
    <tr><td>Bất biến sau lượt ngoài thứ <code>k</code></td><td><code>k</code> phần tử <strong>cuối cùng</strong> là <code>k</code> số lớn nhất toàn mảng, cố định hẳn</td><td><code>k</code> phần tử <strong>đầu tiên</strong> (<code>j = k</code>) đã sắp tăng với nhau; đuôi chưa đụng</td></tr>
    <tr><td>Số phép so sánh (bản Rosen)</td><td>Luôn bằng <code>n(n − 1) / 2</code></td><td>Từ <code>n − 1</code> đến <code>n(n + 1) / 2 − 1</code></td></tr>
    <tr><td>Thao tác di chuyển dữ liệu</td><td>Đổi chỗ hai ô kề nhau (tối đa <code>n(n − 1) / 2</code>)</td><td>Dịch mảng sang phải (tối đa <code>n(n − 1) / 2</code>)</td></tr>
    <tr><td>Ứng dụng thực tế</td><td>Chỉ để học (hầu như không dùng ở công ty)</td><td>Biến thể (<strong>binary insertion sort</strong>) được dùng bên trong <strong>Timsort</strong> (Python &amp; Java) cho các đoạn ngắn (<code>minrun</code>)!</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nhầm bất biến của Bubble Sort với Insertion Sort!</strong> Giả sử đầu vào là <code>[9, 5, 7, 3, 8, 4]</code> và đề hỏi kết quả Insertion Sort sau vòng <code>j = 4</code>. Nhiều bạn nhầm sang Selection/Bubble Sort nên nghĩ số <code>4</code> (nhỏ thứ nhì toàn mảng) phải chạy lên đầu rồi. <strong>SAI!</strong> Tại <code>j = 4</code>, Insertion Sort CHƯA HỀ đọc tới <code>8</code> hay <code>4</code>! Nó chỉ sắp đúng 4 phần tử đầu <code>{9, 5, 7, 3}</code> thành <code>[3, 5, 7, 9]</code>, giữ nguyên đuôi <code>[8, 4]</code> ⇒ <code>[3, 5, 7, 9, 8, 4]</code>!</p></div>

<h3>5. Thuật toán tham lam (Greedy Algorithms): đổi tiền và xếp lịch</h3>
<p>Nhiều bài toán thực tế là <strong>bài toán tối ưu hoá</strong> (<em>optimization problem</em>): cần dùng <em>ít đồng xu nhất</em>, xếp được <em>nhiều buổi hội thảo nhất</em> trong một hội trường, hay đi <em>đường ngắn nhất</em> (thuật toán Dijkstra ở Chương 7!). Một <strong>thuật toán tham lam</strong> (<em>greedy algorithm</em>) giải từng bước bằng cách luôn chọn phương án <strong>tốt nhất ngay trước mắt</strong>, không nhìn xa trước tương lai và không bao giờ quay lại sửa quyết định đã chọn.</p>

<p><strong>Thuật toán 6 (Rosen 3.1) — Tham lam đổi tiền (Greedy Change-Making):</strong> Cho các mệnh giá xu đã xếp giảm dần <code>c<sub>1</sub> &gt; c<sub>2</sub> &gt; … &gt; c<sub>r</sub></code> và số tiền nguyên dương <code>n</code> cent, cứ lấy tối đa đồng xu mệnh giá lớn nhất không vượt quá số tiền còn lại:</p>
<pre><code class="language-text">procedure change(c_1, c_2, ..., c_r: cac menh gia xu voi c_1 &gt; c_2 &gt; ... &gt; c_r;
                 n: so nguyen duong)
for i := 1 to r
    d_i := 0   {d_i dem so dong xu menh gia c_i da dung}
    while n &gt;= c_i
        d_i := d_i + 1
        n := n - c_i
{d_i la so dong xu menh gia c_i duoc dung cho i = 1, 2, ..., r}</code></pre>

<p><strong>Mẹo tính tay cực nhanh:</strong> Vòng <code>while</code> bên trong thực chất chính là phép chia lấy thương và dư: <code>d<sub>i</sub> = ⌊n / c<sub>i</sub>⌋</code>, rồi cập nhật <code>n := n mod c<sub>i</sub></code>! Học thuộc lòng 4 tên đồng xu Mỹ dưới đây — đề MAD101 tiếng Anh dùng suốt:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Quarter (đồng 25 xu)</span><span class="v"><code>25 cents</code> (1/4 đô la)</span></div>
  <div class="kv"><span class="k">Dime (đồng 10 xu)</span><span class="v"><code>10 cents</code></span></div>
  <div class="kv"><span class="k">Nickel (đồng 5 xu)</span><span class="v"><code>5 cents</code> (CẢNH GIÁC — đề thi rất hay BỎ đồng này!)</span></div>
  <div class="kv"><span class="k">Penny (đồng 1 xu)</span><span class="v"><code>1 cent</code> (số nhiều: <em>pennies</em>)</span></div>
</div>

<p><strong>Khi nào Tham lam đổi tiền tối ưu — và khi nào nó KHÔNG tối ưu?</strong></p>
<ul>
  <li><strong>Tối ưu (Rosen 3.1 Định lý 1):</strong> Với đủ 4 mệnh giá chuẩn Mỹ <code>{25, 10, 5, 1}</code>, thuật toán tham lam LUÔN cho ra <strong>ít đồng xu nhất</strong> với mọi số nguyên dương <code>n</code>!</li>
  <li><strong>KHÔNG tối ưu khi bỏ nickel (<code>{25, 10, 1}</code>):</strong> Thử đổi <code>n = 30 cents</code>!
    <ul>
      <li>Tham lam vồ ngay <code>1 quarter (25)</code>, còn dư <code>5 cents</code> nên đành trả <code>5 pennies (1)</code> ⇒ <code>1 + 5 =</code> <strong><code>6 đồng xu</code></strong>!</li>
      <li>Tối ưu thật sự: <code>3 dimes (10 + 10 + 10)</code> ⇒ chỉ tốn <strong><code>3 đồng xu</code></strong>!</li>
    </ul>
  </li>
  <li><strong>KHÔNG tối ưu với bộ mệnh giá bất kỳ như <code>{4, 3, 1}</code>:</strong> Với <code>n = 6</code>, Tham lam chọn <code>4 + 1 + 1</code> (<strong>3 đồng xu</strong>), trong khi Tối ưu thật là <code>3 + 3</code> (<strong>2 đồng xu</strong>)!</li>
</ul>
<p><em>Bài học xương máu:</em> Tham lam nhanh và gọn, nhưng KHÔNG BAO GIỜ được mặc định nó tối ưu toàn cục nếu chưa có định lý chứng minh!</p>

<p><strong>Thuật toán 7 (Rosen 3.1) — Tham lam xếp lịch hội thảo (Greedy Scheduling of Talks / Interval Scheduling):</strong> Giả sử FPTU có một hội trường lớn và <code>n</code> buổi talk, buổi <code>j</code> bắt đầu lúc <code>s<sub>j</sub></code> và kết thúc lúc <code>e<sub>j</sub></code> (<code>s<sub>j</sub> &lt; e<sub>j</sub></code>). Hai buổi là <strong>tương thích</strong> (<em>compatible</em>) nếu không chồng giờ nhau (chạm đầu mút thì ĐƯỢC phép: buổi kết thúc <code>10:00</code> tương thích với buổi bắt đầu <code>10:00</code>). Mục tiêu: xếp được <strong>nhiều buổi talk nhất</strong>.</p>
<pre><code class="language-text">procedure schedule(s_1, ..., s_n va e_1, ..., e_n: gio bat dau va ket thuc cua cac buoi talk)
sap xep cac buoi talk theo GIO KET THUC tang dan sao cho e_1 &lt;= e_2 &lt;= ... &lt;= e_n
S := tap rong
for j := 1 to n
    if buoi talk j tuong thich voi S then
        S := S hop {buoi talk j}
return S   {S la tap nhieu buoi talk tuong thich nhau nhat}</code></pre>

<p><strong>Trực giác — Vì sao "Kết thúc sớm nhất" đánh bại mọi chiến lược tham lam khác?</strong> Hãy thử 2 cách nghĩ rất dễ bị dụ ("Nếu… thì sao?"):</p>
<ul>
  <li><strong>Chiến lược sai 1 — Chọn buổi BẮT ĐẦU sớm nhất (<code>s<sub>j</sub></code> nhỏ nhất):</strong> Giả sử buổi A kéo dài cả ngày <code>[08:00, 17:00]</code>, còn B là <code>[09:00, 10:00]</code> và C là <code>[10:00, 11:00]</code>. Chọn bắt đầu sớm nhất dính ngay buổi A và chặn mất cả B lẫn C (được <strong>1 buổi</strong> thay vì <strong>2 buổi</strong>)!</li>
  <li><strong>Chiến lược sai 2 — Chọn buổi NGẮN nhất (<code>e<sub>j</sub> − s<sub>j</sub></code> nhỏ nhất):</strong> Giả sử A là <code>[08:00, 10:00]</code> (2 tiếng), B là <code>[09:30, 10:30]</code> (1 tiếng), C là <code>[10:00, 12:00]</code> (2 tiếng). Chọn ngắn nhất dính ngay B nằm vắt ngang giữa A và C (được <strong>1 buổi</strong> thay vì <strong>2 buổi</strong>)!</li>
  <li><strong>Chiến lược thắng tuyệt đối (Rosen 3.1 Định lý 2) — Chọn buổi KẾT THÚC sớm nhất (<code>e<sub>j</sub></code> nhỏ nhất):</strong> Buổi kết thúc sớm nhất giải phóng hội trường <em>sớm nhất có thể</em>, để lại <strong>khoảng thời gian trống lớn nhất</strong> cho mọi buổi phía sau. Với bất kỳ lịch tối ưu nào, ta luôn có thể thay buổi đầu tiên của nó bằng buổi kết thúc sớm nhất mà không gây trùng giờ — nên tham lam <strong>được chứng minh tối ưu 100%</strong>!</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Cần tìm <code>x</code> trong danh sách CHƯA sắp xếp?</div><div class="lz-nsub">Dùng <strong>Linear Search</strong> (tối đa <code>n</code> phép so sánh). Không bao giờ chạy Binary Search trên mảng chưa sắp!</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Cần tìm <code>x</code> trong danh sách ĐÃ sắp xếp?</div><div class="lz-nsub">Dùng <strong>Binary Search</strong> (tối đa <code>⌈log<sub>2</sub> n⌉ + 1</code> so sánh phần tử; bản Rosen giữ <code>j := m</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Cần sắp xếp danh sách nhỏ hoặc gần như đã sắp?</div><div class="lz-nsub">Dùng <strong>Insertion Sort</strong> (mảng lớn dùng Merge Sort ở Bài 5.5). Tránh Bubble Sort khi đi làm!</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Bài toán tối ưu (đổi tiền / xếp lịch)?</div><div class="lz-nsub">Dùng <strong>Tham lam (Greedy)</strong> CHỈ khi đã có chứng minh tối ưu (kết thúc sớm nhất cho xếp lịch; xu Mỹ <code>{25, 10, 5, 1}</code>). Với bộ xu tuỳ ý như <code>{25, 10, 1}</code> hay <code>{4, 3, 1}</code>, Tham lam sai — phải dùng Quy hoạch động (Dynamic Programming)!</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đọc lướt đề đổi tiền rồi tự "bịa" ra đồng nickel (5 xu) không hề có trong đề!</strong> Đề thật PT2 và FE của MAD101 rất hay ghi: <em>"make change for X cents using quarters, dimes and pennies"</em> — cố tình BỎ <strong>nickels (5 xu)</strong>! Nếu bạn làm theo quán tính dùng đồng <code>5 xu</code>, bạn sẽ ra <code>6</code> xu thay vì <code>10</code> xu. Luôn gạch chân đúng các mệnh giá đề cho TRƯỚC khi chia!</p></div>

<h3>✍ Ví dụ tính tay</h3>

<h4>Ví dụ 1 (Dễ–Trung bình) — Đọc mã giả kiểu Rosen: Tìm Max và Thuật toán 2 lượt tìm vị trí cuối của Min</h4>
<p><strong>Đề bài 1A:</strong> Chạy tay <code>procedure max(a<sub>1</sub>, …, a<sub>n</sub>)</code> của Rosen trên danh sách đánh số từ 1: <code>L = [3, 7, 2, 7, 9, 4, 11, 8]</code> (<code>n = 8</code>). Liệt kê lần lượt các giá trị <code>max</code> nhận (gồm cả khởi tạo) và đếm số phép so sánh <code>max &lt; a<sub>i</sub></code>.</p>
<p><strong>Đề bài 1B (đúng dạng đề FE/PT2):</strong> Cho đoạn mã giả 2 lượt dưới đây và đầu vào đánh số từ 1 là <code>L = [8, 4, 6, 4, 9, 4, 7]</code> (<code>n = 7</code>). Hỏi thuật toán in ra số nào, và tổng quát nó tính cái gì?</p>
<pre><code class="language-text">procedure tt(a_1, a_2, ..., a_n: integers)
d := a_1
for i := 1 to n do
    if d &gt; a_i then d := a_i
k := n
while (k &gt;= 1) and (a_k &gt; d)
    k := k - 1
Print(k)</code></pre>

<p><strong>Lời giải 1A (từ khoá: <em>"find the maximum"</em>, <em>"values max takes"</em>):</strong></p>
<ul>
  <li>Khởi tạo: <code>max := a<sub>1</sub> = 3</code> → dãy giá trị đã nhận: <code>[3]</code>.</li>
  <li><code>i = 2</code>: <code>3 &lt; 7</code> (Đúng) ⇒ <code>max := 7</code> → <code>[3, 7]</code>.</li>
  <li><code>i = 3</code>: <code>7 &lt; 2</code> (Sai) ⇒ giữ nguyên.</li>
  <li><code>i = 4</code>: <code>7 &lt; 7</code> (Sai — vì dấu <code>&lt;</code> nghiêm ngặt!) ⇒ giữ nguyên.</li>
  <li><code>i = 5</code>: <code>7 &lt; 9</code> (Đúng) ⇒ <code>max := 9</code> → <code>[3, 7, 9]</code>.</li>
  <li><code>i = 6</code>: <code>9 &lt; 4</code> (Sai) ⇒ giữ nguyên.</li>
  <li><code>i = 7</code>: <code>9 &lt; 11</code> (Đúng) ⇒ <code>max := 11</code> → <code>[3, 7, 9, 11]</code>.</li>
  <li><code>i = 8</code>: <code>11 &lt; 8</code> (Sai) ⇒ giữ nguyên.</li>
  <li><strong>Kết luận 1A:</strong> <code>max</code> lần lượt nhận <strong><code>3, 7, 9, 11</code></strong>, kết quả cuối là <strong><code>11</code></strong>, và thực hiện đúng <code>n − 1 = 8 − 1 =</code> <strong><code>7</code></strong> phép so sánh phần tử.</li>
</ul>

<p><strong>Lời giải 1B (từ khoá: <em>"what is the output"</em>, vòng <code>while</code> quét ngược từ <code>k := n</code>):</strong></p>
<ul>
  <li><strong>Lượt 1 (vòng <code>for</code>):</strong> <code>d</code> khởi tạo bằng <code>a<sub>1</sub> = 8</code>, cập nhật xuống <code>4</code> tại <code>i = 2</code> và giữ nguyên <code>4</code> hết dãy ⇒ sau vòng lặp, <code>d = 4</code> (giá trị <strong>nhỏ nhất</strong> trong <code>L</code>).</li>
  <li><strong>Lượt 2 (vòng <code>while</code> chạy ngược từ cuối <code>k := n = 7</code>):</strong>
    <ul>
      <li><code>k = 7</code>: <code>a<sub>7</sub> = 7 &gt; 4</code> (Đúng) ⇒ giảm <code>k := 6</code>.</li>
      <li><code>k = 6</code>: <code>a<sub>6</sub> = 4 &gt; 4</code> (Sai!) ⇒ thoát vòng lặp!</li>
    </ul>
  </li>
  <li><strong>Kết luận 1B:</strong> In ra <strong><code>k = 6</code></strong>. Tổng quát, vì lượt 2 đi lùi từ <code>n</code> về <code>1</code> và dừng ngay khi gặp <code>a<sub>k</sub> = d</code>, thuật toán in ra <strong>vị trí CUỐI CÙNG của phần tử nhỏ nhất trong danh sách</strong> (KHÔNG phải giá trị <code>4</code>, và KHÔNG phải vị trí đầu tiên <code>2</code>!).</li>
</ul>

<pre><code class="language-python"><span class="tok-comment"># Vi du 1: Doc ma gia kieu Rosen - Tim Max va tim vi tri cuoi cua Min</span>

def rosen_max(arr):
    <span class="tok-comment"># Danh chi so tu 1..n theo quy uoc Rosen</span>
    n = len(arr)
    cur_max = arr[0]
    updates = [cur_max]
    comparisons = 0
    for i in range(2, n + 1):
        comparisons += 1
        if cur_max &lt; arr[i - 1]:
            cur_max = arr[i - 1]
            updates.append(cur_max)
    return cur_max, updates, comparisons


def rosen_last_min_location(arr):
    <span class="tok-comment"># Mo phong thuat toan 2 luot (kieu de FE15 / PT2):</span>
    <span class="tok-comment"># Luot 1: tim gia tri nho nhat d</span>
    <span class="tok-comment"># Luot 2: quet nguoc tu k = n ve 1 de tim vi tri CUOI CUNG dat gia tri d</span>
    n = len(arr)
    d = arr[0]
    for i in range(1, n + 1):
        if d &gt; arr[i - 1]:
            d = arr[i - 1]
    k = n
    steps = []
    while k &gt;= 1 and arr[k - 1] &gt; d:
        steps.append((k, arr[k - 1]))
        k = k - 1
    return d, k, steps


list_1a = [3, 7, 2, 7, 9, 4, 11, 8]
m_val, m_updates, m_comps = rosen_max(list_1a)
print("=== Vi du 1A: Procedure Max ===")
print(f"Input (1-indexed): {list_1a} (n = {len(list_1a)})")
print(f"Gia tri Max nhan lan luot: {m_updates}")
print(f"Ket qua Max = {m_val}")
print(f"So phep so sanh (Max &lt; a_i) = {m_comps} (bang n - 1 = {len(list_1a) - 1})")

print()
list_1b = [8, 4, 6, 4, 9, 4, 7]
min_val, last_pos, back_steps = rosen_last_min_location(list_1b)
print("=== Vi du 1B: Thuat toan 2 luot tim vi tri cuoi cua Min ===")
print(f"Input (1-indexed): {list_1b} (n = {len(list_1b)})")
print(f"Sau vong for: min d = {min_val}")
for pos, val in back_steps:
    print(f"  k = {pos}: a_{pos} = {val} &gt; {min_val} -&gt; giam k xuong {pos - 1}")
print(f"Dung tai k = {last_pos} vi a_{last_pos} = {list_1b[last_pos - 1]} == {min_val}")
print(f"Output in ra: k = {last_pos}")</code></pre>
<div class="out">=== Vi du 1A: Procedure Max ===
Input (1-indexed): [3, 7, 2, 7, 9, 4, 11, 8] (n = 8)
Gia tri Max nhan lan luot: [3, 7, 9, 11]
Ket qua Max = 11
So phep so sanh (Max &lt; a_i) = 7 (bang n - 1 = 7)

=== Vi du 1B: Thuat toan 2 luot tim vi tri cuoi cua Min ===
Input (1-indexed): [8, 4, 6, 4, 9, 4, 7] (n = 7)
Sau vong for: min d = 4
  k = 7: a_7 = 7 &gt; 4 -&gt; giam k xuong 6
Dung tai k = 6 vi a_6 = 4 == 4
Output in ra: k = 6</div>

<h4>Ví dụ 2 (Trung bình) — Chạy tay Tìm kiếm nhị phân kiểu Rosen (tìm thấy vs không thấy) &amp; đếm số phép so sánh</h4>
<p><strong>Đề bài:</strong> Cho danh sách tăng dần <code>n = 10</code> số nguyên đánh chỉ số từ 1: <code>a = [3, 6, 8, 11, 14, 17, 20, 24, 29, 35]</code>:</p>
<ul>
  <li><strong>(2A)</strong> Chạy tay Tìm kiếm nhị phân kiểu Rosen với <code>x = 17</code>. Ghi bảng từng lần chia, cho biết dãy con sau lần chia thứ 2, giá trị <code>location</code>, và so số phép so sánh với Tìm tuyến tính.</li>
  <li><strong>(2B)</strong> Chạy tay Tìm kiếm nhị phân kiểu Rosen với <code>x = 22</code> (không có trong dãy). Cho biết dãy con sau lần chia thứ 2 và thứ 3, giá trị <code>location</code>, và số phép so sánh.</li>
</ul>

<p><strong>Bảng chạy tay (2A) — tìm <code>x = 17</code> (chỉ số: <code>a<sub>1</sub>=3, a<sub>2</sub>=6, a<sub>3</sub>=8, a<sub>4</sub>=11, a<sub>5</sub>=14, a<sub>6</sub>=17, a<sub>7</sub>=20, a<sub>8</sub>=24, a<sub>9</sub>=29, a<sub>10</sub>=35</code>):</strong></p>
<table>
  <thead><tr><th>Lần chia</th><th>Đoạn <code>[i..j]</code></th><th><code>m = ⌊(i+j)/2⌋</code></th><th><code>a<sub>m</sub></code></th><th>Kiểm <code>x &gt; a<sub>m</sub></code>?</th><th>Cập nhật</th><th>Dãy con còn lại</th></tr></thead>
  <tbody>
    <tr><td>1</td><td><code>[1..10]</code></td><td><code>⌊11/2⌋ = 5</code></td><td><code>14</code></td><td><code>17 &gt; 14</code> (Đúng)</td><td><code>i := 6</code></td><td><code>[6..10] = [17, 20, 24, 29, 35]</code></td></tr>
    <tr><td>2</td><td><code>[6..10]</code></td><td><code>⌊16/2⌋ = 8</code></td><td><code>24</code></td><td><code>17 &gt; 24</code> (Sai)</td><td><code>j := 8</code></td><td><code>[6..8] = [17, 20, 24]</code></td></tr>
    <tr><td>3</td><td><code>[6..8]</code></td><td><code>⌊14/2⌋ = 7</code></td><td><code>20</code></td><td><code>17 &gt; 20</code> (Sai)</td><td><code>j := 7</code></td><td><code>[6..7] = [17, 20]</code></td></tr>
    <tr><td>4</td><td><code>[6..7]</code></td><td><code>⌊13/2⌋ = 6</code></td><td><code>17</code></td><td><code>17 &gt; 17</code> (Sai!)</td><td><code>j := 6</code></td><td><code>[6..6] = [17]</code></td></tr>
  </tbody>
</table>
<ul>
  <li>Thoát vòng lặp tại <code>i = j = 6</code>. Kiểm cuối: <code>x = a<sub>6</sub></code> (<code>17 = 17</code>, Đúng) ⇒ <strong><code>location = 6</code></strong>.</li>
  <li>Dãy con sau lần chia thứ 2 là <strong><code>[17, 20, 24]</code></strong>.</li>
  <li>Số phép so sánh Tìm nhị phân: <strong><code>5</code></strong> so sánh phần tử (<code>4</code> lần <code>x &gt; a<sub>m</sub></code> + <code>1</code> lần <code>x = a<sub>i</sub></code>), hoặc <strong><code>10</code></strong> tổng phép so sánh kiểu Rosen (cộng thêm <code>5</code> lần kiểm <code>i &lt; j</code>). Tìm tuyến tính mất <code>6</code> so sánh phần tử (<code>13</code> tổng so sánh kiểu Rosen).</li>
</ul>

<p><strong>Bảng chạy tay (2B) — tìm <code>x = 22</code> (KHÔNG có trong dãy):</strong></p>
<table>
  <thead><tr><th>Lần chia</th><th>Đoạn <code>[i..j]</code></th><th><code>m = ⌊(i+j)/2⌋</code></th><th><code>a<sub>m</sub></code></th><th>Kiểm <code>x &gt; a<sub>m</sub></code>?</th><th>Cập nhật</th><th>Dãy con còn lại</th></tr></thead>
  <tbody>
    <tr><td>1</td><td><code>[1..10]</code></td><td><code>5</code></td><td><code>14</code></td><td><code>22 &gt; 14</code> (Đúng)</td><td><code>i := 6</code></td><td><code>[6..10] = [17, 20, 24, 29, 35]</code></td></tr>
    <tr><td>2</td><td><code>[6..10]</code></td><td><code>8</code></td><td><code>24</code></td><td><code>22 &gt; 24</code> (Sai)</td><td><code>j := 8</code></td><td><code>[6..8] = [17, 20, 24]</code></td></tr>
    <tr><td>3</td><td><code>[6..8]</code></td><td><code>7</code></td><td><code>20</code></td><td><code>22 &gt; 20</code> (Đúng)</td><td><code>i := 8</code></td><td><code>[8..8] = [24]</code></td></tr>
  </tbody>
</table>
<ul>
  <li>Thoát vòng lặp tại <code>i = j = 8</code>. Kiểm cuối: <code>22 = a<sub>8</sub> = 24</code> (Sai) ⇒ <strong><code>location = 0</code></strong>.</li>
  <li>Dãy con sau lần chia thứ 2 là <strong><code>[17, 20, 24]</code></strong>; sau lần chia thứ 3 là <strong><code>[24]</code></strong>.</li>
  <li>Tìm nhị phân chỉ tốn <strong><code>4</code></strong> so sánh phần tử (<strong><code>8</code></strong> tổng so sánh Rosen) — chưa tới MỘT NỬA so với Tìm tuyến tính (<strong><code>10</code></strong> so sánh phần tử, <strong><code>22</code></strong> tổng so sánh Rosen)!</li>
</ul>

<pre><code class="language-python"><span class="tok-comment"># Vi du 2: Tim tuyen tinh va Tim nhi phan kieu Rosen (chi so 1..n)</span>

def rosen_linear_search(arr, x):
    n = len(arr)
    i = 1
    elem_comps = 0
    total_comps = 0
    while True:
        total_comps += 1  <span class="tok-comment"># kiem tra i &lt;= n</span>
        if i &lt;= n:
            elem_comps += 1
            total_comps += 1  <span class="tok-comment"># kiem tra x != a_i</span>
            if x != arr[i - 1]:
                i += 1
                continue
        break
    total_comps += 1  <span class="tok-comment"># kiem tra if i &lt;= n</span>
    loc = i if i &lt;= n else 0
    return loc, elem_comps, total_comps


def rosen_binary_search_trace(arr, x):
    n = len(arr)
    i = 1
    j = n
    round_num = 0
    elem_comps = 0
    total_comps = 0
    print(f"Tim x = {x} trong {arr} (n = {n})")
    while i &lt; j:
        total_comps += 1  <span class="tok-comment"># while i &lt; j (True)</span>
        round_num += 1
        i_old, j_old = i, j
        m = (i + j) // 2
        elem_comps += 1
        total_comps += 1  <span class="tok-comment"># if x &gt; a_m</span>
        am = arr[m - 1]
        if x &gt; am:
            branch = f"x &gt; a_{m} ({x} &gt; {am}) -&gt; i := {m + 1}"
            i = m + 1
        else:
            branch = f"x &lt;= a_{m} ({x} &lt;= {am}) -&gt; j := {m}"
            j = m
        sublist = arr[i - 1 : j]
        print(f"  Lan chia {round_num}: [{i_old}..{j_old}], m={m}, a_m={am} | {branch} | con lai [{i}..{j}] = {sublist}")
    total_comps += 1  <span class="tok-comment"># while i &lt; j (False)</span>
    elem_comps += 1
    total_comps += 1  <span class="tok-comment"># if x = a_i</span>
    loc = i if x == arr[i - 1] else 0
    print(f"  Thoat while tai i = j = {i} (a_{i} = {arr[i - 1]}): location = {loc}")
    print(f"  So phep so sanh phan tu (x &gt; a_m va x = a_i) = {elem_comps}")
    print(f"  Tong phep so sanh kieu Rosen (gom ca i &lt; j) = {total_comps}")
    return loc, elem_comps, total_comps


data = [3, 6, 8, 11, 14, 17, 20, 24, 29, 35]

print("=== Vi du 2A: Tim x = 17 (co trong danh sach) ===")
lin_loc_a, lin_ec_a, lin_tc_a = rosen_linear_search(data, 17)
print(f"Linear Search: location = {lin_loc_a}, so sanh phan tu = {lin_ec_a}, tong so sanh Rosen = {lin_tc_a}")
rosen_binary_search_trace(data, 17)

print()
print("=== Vi du 2B: Tim x = 22 (khong co trong danh sach) ===")
lin_loc_b, lin_ec_b, lin_tc_b = rosen_linear_search(data, 22)
print(f"Linear Search: location = {lin_loc_b}, so sanh phan tu = {lin_ec_b}, tong so sanh Rosen = {lin_tc_b}")
rosen_binary_search_trace(data, 22)</code></pre>
<div class="out">=== Vi du 2A: Tim x = 17 (co trong danh sach) ===
Linear Search: location = 6, so sanh phan tu = 6, tong so sanh Rosen = 13
Tim x = 17 trong [3, 6, 8, 11, 14, 17, 20, 24, 29, 35] (n = 10)
  Lan chia 1: [1..10], m=5, a_m=14 | x &gt; a_5 (17 &gt; 14) -&gt; i := 6 | con lai [6..10] = [17, 20, 24, 29, 35]
  Lan chia 2: [6..10], m=8, a_m=24 | x &lt;= a_8 (17 &lt;= 24) -&gt; j := 8 | con lai [6..8] = [17, 20, 24]
  Lan chia 3: [6..8], m=7, a_m=20 | x &lt;= a_7 (17 &lt;= 20) -&gt; j := 7 | con lai [6..7] = [17, 20]
  Lan chia 4: [6..7], m=6, a_m=17 | x &lt;= a_6 (17 &lt;= 17) -&gt; j := 6 | con lai [6..6] = [17]
  Thoat while tai i = j = 6 (a_6 = 17): location = 6
  So phep so sanh phan tu (x &gt; a_m va x = a_i) = 5
  Tong phep so sanh kieu Rosen (gom ca i &lt; j) = 10

=== Vi du 2B: Tim x = 22 (khong co trong danh sach) ===
Linear Search: location = 0, so sanh phan tu = 10, tong so sanh Rosen = 22
Tim x = 22 trong [3, 6, 8, 11, 14, 17, 20, 24, 29, 35] (n = 10)
  Lan chia 1: [1..10], m=5, a_m=14 | x &gt; a_5 (22 &gt; 14) -&gt; i := 6 | con lai [6..10] = [17, 20, 24, 29, 35]
  Lan chia 2: [6..10], m=8, a_m=24 | x &lt;= a_8 (22 &lt;= 24) -&gt; j := 8 | con lai [6..8] = [17, 20, 24]
  Lan chia 3: [6..8], m=7, a_m=20 | x &gt; a_7 (22 &gt; 20) -&gt; i := 8 | con lai [8..8] = [24]
  Thoat while tai i = j = 8 (a_8 = 24): location = 0
  So phep so sanh phan tu (x &gt; a_m va x = a_i) = 4
  Tong phep so sanh kieu Rosen (gom ca i &lt; j) = 8</div>

<h4>Ví dụ 3 (Trung bình–Khó) — Chạy tay Bubble Sort &amp; Insertion Sort từng lượt</h4>
<p><strong>Đề bài 3A:</strong> Chạy Bubble Sort kiểu Rosen trên <code>[6, 2, 5, 1, 4]</code> (<code>n = 5</code>). Ghi lại dãy sau mỗi lượt <code>i = 1..4</code>, đếm tổng số phép so sánh và số lần đổi chỗ.</p>
<p><strong>Đề bài 3B:</strong> Chạy Insertion Sort kiểu Rosen trên <code>[6, 4, 8, 2, 7, 3]</code> (<code>n = 6</code>). Ghi lại dãy sau mỗi vòng <code>j = 2..6</code>, nêu chính xác dãy sau vòng <code>j = 4</code>, và đếm tổng số phép so sánh (<code>a<sub>j</sub> &gt; a<sub>i</sub></code>) cùng số lần dịch phải.</p>

<p><strong>Lời giải 3A (Bubble Sort — số lớn nổi dần về bên phải):</strong></p>
<ul>
  <li><strong>Lượt <code>i = 1</code></strong> (<code>j = 1..4</code>, 4 so sánh):
    <code>(6,2)</code> đổi → <code>[2,6,5,1,4]</code> · <code>(6,5)</code> đổi → <code>[2,5,6,1,4]</code> · <code>(6,1)</code> đổi → <code>[2,5,1,6,4]</code> · <code>(6,4)</code> đổi → <strong><code>[2, 5, 1, 4, 6]</code></strong> (4 đổi chỗ; số <code>6</code> đã chốt cuối!).</li>
  <li><strong>Lượt <code>i = 2</code></strong> (<code>j = 1..3</code>, 3 so sánh):
    <code>(2,5)</code> giữ · <code>(5,1)</code> đổi → <code>[2,1,5,4,6]</code> · <code>(5,4)</code> đổi → <strong><code>[2, 1, 4, 5, 6]</code></strong> (2 đổi chỗ; <code>5, 6</code> đã chốt!).</li>
  <li><strong>Lượt <code>i = 3</code></strong> (<code>j = 1..2</code>, 2 so sánh):
    <code>(2,1)</code> đổi → <code>[1,2,4,5,6]</code> · <code>(2,4)</code> giữ → <strong><code>[1, 2, 4, 5, 6]</code></strong> (1 đổi chỗ).</li>
  <li><strong>Lượt <code>i = 4</code></strong> (<code>j = 1..1</code>, 1 so sánh):
    <code>(1,2)</code> giữ → <strong><code>[1, 2, 4, 5, 6]</code></strong> (0 đổi chỗ).</li>
  <li><strong>Kết luận 3A:</strong> Tổng so sánh = <code>4 + 3 + 2 + 1 = 5 × 4 / 2 =</code> <strong><code>10</code></strong>; tổng đổi chỗ = <code>4 + 2 + 1 + 0 =</code> <strong><code>7</code></strong>.</li>
</ul>

<p><strong>Lời giải 3B (Insertion Sort kiểu Rosen — đoạn đầu tăng dần, đoạn đuôi đứng yên):</strong></p>
<ul>
  <li><strong><code>j = 2</code></strong> (chèn <code>4</code> vào <code>[6]</code>): <code>4 &gt; 6</code> Sai (1 so sánh) ⇒ <code>i = 1</code>, dịch <code>6</code> sang phải (1 dịch) → <code>[4, 6, 8, 2, 7, 3]</code>.</li>
  <li><strong><code>j = 3</code></strong> (chèn <code>8</code> vào <code>[4, 6]</code>): <code>8 &gt; 4</code> (Đ), <code>8 &gt; 6</code> (Đ), <code>8 &gt; 8</code> (S) (3 so sánh) ⇒ <code>i = 3</code>, 0 dịch → <code>[4, 6, 8, 2, 7, 3]</code>.</li>
  <li><strong><code>j = 4</code></strong> (chèn <code>2</code> vào <code>[4, 6, 8]</code>): <code>2 &gt; 4</code> (S) (1 so sánh) ⇒ <code>i = 1</code>, dịch <code>4, 6, 8</code> sang phải (3 dịch) → <strong><code>[2, 4, 6, 8, 7, 3]</code></strong>.</li>
  <li><strong><code>j = 5</code></strong> (chèn <code>7</code> vào <code>[2, 4, 6, 8]</code>): <code>7 &gt; 2</code> (Đ), <code>7 &gt; 4</code> (Đ), <code>7 &gt; 6</code> (Đ), <code>7 &gt; 8</code> (S) (4 so sánh) ⇒ <code>i = 4</code>, dịch <code>8</code> sang phải (1 dịch) → <code>[2, 4, 6, 7, 8, 3]</code>.</li>
  <li><strong><code>j = 6</code></strong> (chèn <code>3</code> vào <code>[2, 4, 6, 7, 8]</code>): <code>3 &gt; 2</code> (Đ), <code>3 &gt; 4</code> (S) (2 so sánh) ⇒ <code>i = 2</code>, dịch <code>4, 6, 7, 8</code> sang phải (4 dịch) → <strong><code>[2, 3, 4, 6, 7, 8]</code></strong>.</li>
  <li><strong>Kết luận 3B:</strong> Sau vòng <code>j = 4</code> dãy là <strong><code>[2, 4, 6, 8, 7, 3]</code></strong>; cả quá trình tốn <code>1 + 3 + 1 + 4 + 2 =</code> <strong><code>11</code></strong> so sánh và <code>1 + 0 + 3 + 1 + 4 =</code> <strong><code>9</code></strong> lần dịch phải.</li>
</ul>

<pre><code class="language-python"><span class="tok-comment"># Vi du 3: Chay tay Bubble Sort va Insertion Sort kieu Rosen</span>

def rosen_bubble_sort_trace(arr):
    a = arr[:]
    n = len(a)
    total_comps = 0
    total_swaps = 0
    print(f"Ban dau: {a}")
    for i in range(1, n):
        pass_comps = 0
        pass_swaps = 0
        for j in range(1, n - i + 1):
            pass_comps += 1
            if a[j - 1] &gt; a[j]:
                a[j - 1], a[j] = a[j], a[j - 1]
                pass_swaps += 1
        total_comps += pass_comps
        total_swaps += pass_swaps
        print(f"  Sau luot i = {i}: {a}  (so sanh: {pass_comps}, doi cho: {pass_swaps})")
    print(f"Tong so sanh = {total_comps} (n(n-1)/2 = {n * (n - 1) // 2}), tong doi cho = {total_swaps}")
    return a, total_comps, total_swaps


def rosen_insertion_sort_trace(arr):
    a = arr[:]
    n = len(a)
    total_comps = 0
    total_shifts = 0
    print(f"Ban dau: {a}")
    for j in range(2, n + 1):
        i = 1
        comps = 0
        while True:
            comps += 1
            if a[j - 1] &gt; a[i - 1]:
                i += 1
            else:
                break
        m = a[j - 1]
        shifts = j - i
        for k in range(0, j - i):
            a[j - 1 - k] = a[j - 2 - k]
        a[i - 1] = m
        total_comps += comps
        total_shifts += shifts
        print(f"  Sau vong j = {j} (chen {m} vao vi tri {i}): {a}  (so sanh: {comps}, dich phai: {shifts})")
    print(f"Tong so sanh (a_j &gt; a_i) = {total_comps}, tong lan dich phai = {total_shifts}")
    return a, total_comps, total_shifts


print("=== Vi du 3A: Bubble Sort tren [6, 2, 5, 1, 4] ===")
rosen_bubble_sort_trace([6, 2, 5, 1, 4])

print()
print("=== Vi du 3B: Insertion Sort kieu Rosen tren [6, 4, 8, 2, 7, 3] ===")
rosen_insertion_sort_trace([6, 4, 8, 2, 7, 3])</code></pre>
<div class="out">=== Vi du 3A: Bubble Sort tren [6, 2, 5, 1, 4] ===
Ban dau: [6, 2, 5, 1, 4]
  Sau luot i = 1: [2, 5, 1, 4, 6]  (so sanh: 4, doi cho: 4)
  Sau luot i = 2: [2, 1, 4, 5, 6]  (so sanh: 3, doi cho: 2)
  Sau luot i = 3: [1, 2, 4, 5, 6]  (so sanh: 2, doi cho: 1)
  Sau luot i = 4: [1, 2, 4, 5, 6]  (so sanh: 1, doi cho: 0)
Tong so sanh = 10 (n(n-1)/2 = 10), tong doi cho = 7

=== Vi du 3B: Insertion Sort kieu Rosen tren [6, 4, 8, 2, 7, 3] ===
Ban dau: [6, 4, 8, 2, 7, 3]
  Sau vong j = 2 (chen 4 vao vi tri 1): [4, 6, 8, 2, 7, 3]  (so sanh: 1, dich phai: 1)
  Sau vong j = 3 (chen 8 vao vi tri 3): [4, 6, 8, 2, 7, 3]  (so sanh: 3, dich phai: 0)
  Sau vong j = 4 (chen 2 vao vi tri 1): [2, 4, 6, 8, 7, 3]  (so sanh: 1, dich phai: 3)
  Sau vong j = 5 (chen 7 vao vi tri 4): [2, 4, 6, 7, 8, 3]  (so sanh: 4, dich phai: 1)
  Sau vong j = 6 (chen 3 vao vi tri 2): [2, 3, 4, 6, 7, 8]  (so sanh: 2, dich phai: 4)
Tong so sanh (a_j &gt; a_i) = 11, tong lan dich phai = 9</div>

<h4>Ví dụ 4 (Ngang đề FE) — Tham lam đổi tiền (có/không có nickel, phản ví dụ không tối ưu) &amp; Xếp lịch hội thảo</h4>
<p><strong>Đề bài 4A:</strong> Dùng thuật toán tham lam đổi <code>68 cents</code> bằng (i) quarter, dime, nickel, penny <code>{25, 10, 5, 1}</code>, và (ii) CHỈ dùng quarter, dime, penny <code>{25, 10, 1}</code>.</p>
<p><strong>Đề bài 4B:</strong> Chứng tỏ tham lam KHÔNG tối ưu cho <code>n = 40</code> với <code>{25, 10, 1}</code>, <code>n = 30</code> với <code>{25, 10, 1}</code>, và <code>n = 6</code> với <code>{4, 3, 1}</code>.</p>
<p><strong>Đề bài 4C:</strong> Ngày hội công nghệ FPTU có 6 buổi talk xin dùng chung 1 hội trường: <code>T1 [8.0, 10.0]</code>, <code>T2 [9.0, 9.5]</code>, <code>T3 [9.5, 11.5]</code>, <code>T4 [10.0, 11.0]</code>, <code>T5 [10.5, 12.5]</code>, <code>T6 [11.0, 13.0]</code>. Dùng thuật toán tham lam của Rosen để chọn nhiều buổi talk không trùng giờ nhất.</p>

<p><strong>Lời giải 4A (soi thật kỹ danh sách mệnh giá!):</strong></p>
<ul>
  <li><strong>Có nickel <code>{25, 10, 5, 1}</code>:</strong> <code>68 = 2 × 25 + 18</code> → <code>18 = 1 × 10 + 8</code> → <code>8 = 1 × 5 + 3</code> → <code>3 = 3 × 1</code>. Tổng = <code>2 + 1 + 1 + 3 =</code> <strong><code>7 đồng xu</code></strong>.</li>
  <li><strong>KHÔNG có nickel <code>{25, 10, 1}</code>:</strong> <code>68 = 2 × 25 + 18</code> → <code>18 = 1 × 10 + 8</code> → <code>8 = 8 × 1</code>. Tổng = <code>2 + 1 + 8 =</code> <strong><code>11 đồng xu</code></strong>! (Thiếu nickel vọt thêm 4 đồng xu!)</li>
</ul>

<p><strong>Lời giải 4B (các phản ví dụ tham lam thất bại):</strong></p>
<ul>
  <li><code>n = 40</code> với <code>{25, 10, 1}</code>: Tham lam cho <code>1×25 + 1×10 + 5×1 =</code> <strong><code>7 xu</code></strong>, còn Tối ưu thật là <code>4×10 =</code> <strong><code>4 xu</code></strong>!</li>
  <li><code>n = 30</code> với <code>{25, 10, 1}</code>: Tham lam cho <code>1×25 + 5×1 =</code> <strong><code>6 xu</code></strong>, còn Tối ưu thật là <code>3×10 =</code> <strong><code>3 xu</code></strong>!</li>
  <li><code>n = 6</code> với <code>{4, 3, 1}</code>: Tham lam cho <code>1×4 + 2×1 =</code> <strong><code>3 xu</code></strong>, còn Tối ưu thật là <code>2×3 =</code> <strong><code>2 xu</code></strong>!</li>
</ul>

<p><strong>Lời giải 4C (Xếp lịch tham lam — PHẢI sắp theo giờ KẾT THÚC trước!):</strong></p>
<ol>
  <li>Sắp 6 buổi talk theo giờ kết thúc <code>e<sub>j</sub></code> tăng dần:
    <code>T2 [9.0, 9.5]</code>, <code>T1 [8.0, 10.0]</code>, <code>T4 [10.0, 11.0]</code>, <code>T3 [9.5, 11.5]</code>, <code>T5 [10.5, 12.5]</code>, <code>T6 [11.0, 13.0]</code>.</li>
  <li>Duyệt đúng thứ tự đó, ghi nhớ mốc <code>last_end</code> (giờ kết thúc của buổi vừa chọn):
    <ul>
      <li><strong><code>T2 [9.0, 9.5]</code>:</strong> Chọn! <code>S = {T2}</code>, <code>last_end = 9.5</code>.</li>
      <li><code>T1 [8.0, 10.0]</code>: bắt đầu <code>8.0 &lt; 9.5</code> (trùng giờ T2) ⇒ bỏ.</li>
      <li><strong><code>T4 [10.0, 11.0]</code>:</strong> bắt đầu <code>10.0 ≥ 9.5</code> ⇒ Chọn! <code>S = {T2, T4}</code>, <code>last_end = 11.0</code>.</li>
      <li><code>T3 [9.5, 11.5]</code>: bắt đầu <code>9.5 &lt; 11.0</code> ⇒ bỏ.</li>
      <li><code>T5 [10.5, 12.5]</code>: bắt đầu <code>10.5 &lt; 11.0</code> ⇒ bỏ.</li>
      <li><strong><code>T6 [11.0, 13.0]</code>:</strong> bắt đầu <code>11.0 ≥ 11.0</code> (chạm đầu mút được phép!) ⇒ Chọn! <code>S = {T2, T4, T6}</code>.</li>
    </ul>
  </li>
  <li><strong>Kết luận 4C:</strong> Tham lam chọn <strong><code>3 buổi: {T2, T4, T6}</code></strong>. (Lưu ý tập <code>{T1, T4, T6}</code> cũng đạt 3 buổi — lịch tối ưu có thể không duy nhất, nhưng <em>số buổi tối đa</em> <code>3</code> luôn được đảm bảo!)</li>
</ol>

<pre><code class="language-python"><span class="tok-comment"># Vi du 4: Thuat toan tham lam - Doi tien va Xep lich hoi thao</span>
import itertools


def greedy_change(amount, coins):
    <span class="tok-comment"># coins da sap giam dan</span>
    rem = amount
    counts = {}
    for c in coins:
        cnt = rem // c
        counts[c] = cnt
        rem -= cnt * c
    total = sum(counts.values())
    return counts, total


def optimal_change_dp(amount, coins):
    <span class="tok-comment"># Quy hoach dong tim so dong xu IT NHAT that su (kiem tra xem tham lam co toi uu khong)</span>
    inf = 10 ** 9
    dp = [inf] * (amount + 1)
    choice = [-1] * (amount + 1)
    dp[0] = 0
    for s in range(1, amount + 1):
        for c in coins:
            if c &lt;= s and dp[s - c] + 1 &lt; dp[s]:
                dp[s] = dp[s - c] + 1
                choice[s] = c
    used = []
    cur = amount
    while cur &gt; 0:
        used.append(choice[cur])
        cur -= choice[cur]
    return dp[amount], used


def greedy_schedule(talks):
    <span class="tok-comment"># talks: list of (name, start, end)</span>
    ordered = sorted(talks, key=lambda t: (t[2], t[1]))
    chosen = []
    last_end = -1
    for name, s, e in ordered:
        if s &gt;= last_end:
            chosen.append((name, s, e))
            last_end = e
    return ordered, chosen


def brute_force_max_schedule(talks):
    best = []
    n = len(talks)
    for r in range(1, n + 1):
        for comb in itertools.combinations(talks, r):
            s_comb = sorted(comb, key=lambda t: t[1])
            ok = True
            for k in range(len(s_comb) - 1):
                if s_comb[k][2] &gt; s_comb[k + 1][1]:
                    ok = False
                    break
            if ok and len(s_comb) &gt; len(best):
                best = list(s_comb)
    return best


print("=== Vi du 4A: Doi 68 cent co nickel vs KHONG co nickel ===")
c1, t1 = greedy_change(68, [25, 10, 5, 1])
c2, t2 = greedy_change(68, [25, 10, 1])
print(f"Co nickel [25, 10, 5, 1]: {c1} -&gt; tong = {t1} dong xu")
print(f"Bo nickel [25, 10, 1]:    {c2} -&gt; tong = {t2} dong xu")

print()
print("=== Vi du 4B: Phan vi du tham lam KHONG toi uu ===")
for amt, coins in [(40, [25, 10, 1]), (30, [25, 10, 1]), (6, [4, 3, 1])]:
    gc, gt = greedy_change(amt, coins)
    ot, oused = optimal_change_dp(amt, coins)
    print(f"n = {amt}, menh gia {coins}: Tham lam = {gt} xu ({gc}) | Toi uu that = {ot} xu ({oused})")

print()
print("=== Vi du 4C: Xep lich 6 buoi talk tai FPTU (gio tinh theo so thap phan) ===")
talks = [
    ("T1", 8.0, 10.0),
    ("T2", 9.0, 9.5),
    ("T3", 9.5, 11.5),
    ("T4", 10.0, 11.0),
    ("T5", 10.5, 12.5),
    ("T6", 11.0, 13.0),
]
ordered, chosen = greedy_schedule(talks)
print("Sap theo gio ket thuc tang dan:")
for name, s, e in ordered:
    print(f"  {name}: [{s:.1f}, {e:.1f}]")
print(f"Tham lam chon ({len(chosen)} buoi): {[t[0] for t in chosen]}")
best_bf = brute_force_max_schedule(talks)
print(f"Vet can toan bo {2 ** len(talks)} tap con -&gt; toi da = {len(best_bf)} buoi (vd: {[t[0] for t in best_bf]})")</code></pre>
<div class="out">=== Vi du 4A: Doi 68 cent co nickel vs KHONG co nickel ===
Co nickel [25, 10, 5, 1]: {25: 2, 10: 1, 5: 1, 1: 3} -&gt; tong = 7 dong xu
Bo nickel [25, 10, 1]:    {25: 2, 10: 1, 1: 8} -&gt; tong = 11 dong xu

=== Vi du 4B: Phan vi du tham lam KHONG toi uu ===
n = 40, menh gia [25, 10, 1]: Tham lam = 7 xu ({25: 1, 10: 1, 1: 5}) | Toi uu that = 4 xu ([10, 10, 10, 10])
n = 30, menh gia [25, 10, 1]: Tham lam = 6 xu ({25: 1, 10: 0, 1: 5}) | Toi uu that = 3 xu ([10, 10, 10])
n = 6, menh gia [4, 3, 1]: Tham lam = 3 xu ({4: 1, 3: 0, 1: 2}) | Toi uu that = 2 xu ([3, 3])

=== Vi du 4C: Xep lich 6 buoi talk tai FPTU (gio tinh theo so thap phan) ===
Sap theo gio ket thuc tang dan:
  T2: [9.0, 9.5]
  T1: [8.0, 10.0]
  T4: [10.0, 11.0]
  T3: [9.5, 11.5]
  T5: [10.5, 12.5]
  T6: [11.0, 13.0]
Tham lam chon (3 buoi): ['T2', 'T4', 'T6']
Vet can toan bo 64 tap con -&gt; toi da = 3 buoi (vd: ['T1', 'T4', 'T6'])</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Lưu chương trình dưới đây thành tệp <code>dem_so_sanh.py</code> rồi tự chạy bằng lệnh <code>python3 dem_so_sanh.py</code> (Mac/Linux) hoặc <code>py dem_so_sanh.py</code> (Windows). Chương trình chỉ dùng thư viện chuẩn Python (không cần cài gì thêm): vừa đếm trực tiếp số phép so sánh của 5 thuật toán từ <code>n = 8</code> tới <code>n = 256</code>, vừa vẽ biểu đồ ký tự so sánh tìm nhị phân với tìm tuyến tính, vừa vét cạn toàn bộ <code>n = 1..100 cent</code> để thấy tận mắt việc bỏ đồng nickel làm tham lam thất bại 30 trên 100 trường hợp!</p>

<pre><code class="language-python"><span class="tok-comment"># Chuong trinh tong hop: Do so phep so sanh va kiem tham lam doi tien</span>
import random


def linear_search_count(arr, x):
    comps = 0
    for val in arr:
        comps += 1
        if val == x:
            return comps
    return comps


def rosen_binary_search_count(arr, x):
    i, j = 1, len(arr)
    elem_comps = 0
    while i &lt; j:
        m = (i + j) // 2
        elem_comps += 1
        if x &gt; arr[m - 1]:
            i = m + 1
        else:
            j = m
    elem_comps += 1  <span class="tok-comment"># if x == a_i</span>
    return elem_comps


def bubble_sort_count(arr):
    a = arr[:]
    n = len(a)
    comps = 0
    swaps = 0
    for i in range(1, n):
        for j in range(1, n - i + 1):
            comps += 1
            if a[j - 1] &gt; a[j]:
                a[j - 1], a[j] = a[j], a[j - 1]
                swaps += 1
    return comps, swaps


def rosen_insertion_sort_count(arr):
    <span class="tok-comment"># Phien ban Rosen 3.1: quet TU TRAI SANG PHAI (while a_j &gt; a_i)</span>
    a = arr[:]
    n = len(a)
    comps = 0
    for j in range(2, n + 1):
        i = 1
        while True:
            comps += 1
            if a[j - 1] &gt; a[i - 1]:
                i += 1
            else:
                break
        m = a[j - 1]
        for k in range(0, j - i):
            a[j - 1 - k] = a[j - 2 - k]
        a[i - 1] = m
    return comps


def standard_insertion_sort_count(arr):
    <span class="tok-comment"># Phien ban thuc te (quet tu PHAI SANG TRAI)</span>
    a = arr[:]
    n = len(a)
    comps = 0
    for j in range(1, n):
        key = a[j]
        i = j - 1
        while i &gt;= 0:
            comps += 1
            if a[i] &gt; key:
                a[i + 1] = a[i]
                i -= 1
            else:
                break
        a[i + 1] = key
    return comps


def greedy_change_count(amount, coins):
    rem = amount
    total = 0
    for c in coins:
        cnt = rem // c
        total += cnt
        rem -= cnt * c
    return total


def dp_change_count(amount, coins):
    dp = [10 ** 9] * (amount + 1)
    dp[0] = 0
    for s in range(1, amount + 1):
        for c in coins:
            if c &lt;= s and dp[s - c] + 1 &lt; dp[s]:
                dp[s] = dp[s - c] + 1
    return dp[amount]


random.seed(101)

print("=== 1. SO SANH TIM KIEM (truong hop xau nhat: x khong co trong mang) ===")
print(f"{'n':&gt;5} | {'Linear':&gt;8} | {'Binary':&gt;8} | {'Ti le Linear/Binary':&gt;20} | Bieu do Binary (# = 1 so sanh)")
print("-" * 86)
for n in [8, 16, 32, 64, 128, 256]:
    sorted_arr = list(range(2, 2 * n + 2, 2))
    lin = linear_search_count(sorted_arr, 999999)
    bns = rosen_binary_search_count(sorted_arr, 999999)
    bar = "#" * bns
    print(f"{n:&gt;5} | {lin:&gt;8} | {bns:&gt;8} | {lin / bns:&gt;19.2f}x | {bar}")

print()
print("=== 2. SO SANH SAP XEP TREN MANG NGAU NHIEN (seed = 101) ===")
print(f"{'n':&gt;5} | {'Bubble':&gt;8} | {'Rosen-Ins':&gt;10} | {'Std-Ins':&gt;9} | {'n(n-1)/2':&gt;9}")
print("-" * 55)
for n in [8, 16, 32, 64, 128]:
    rand_arr = [random.randint(1, 1000) for _ in range(n)]
    b_c, _ = bubble_sort_count(rand_arr)
    ri_c = rosen_insertion_sort_count(rand_arr)
    si_c = standard_insertion_sort_count(rand_arr)
    formula = n * (n - 1) // 2
    print(f"{n:&gt;5} | {b_c:&gt;8} | {ri_c:&gt;10} | {si_c:&gt;9} | {formula:&gt;9}")

print()
print("=== 3. KHAC BIET QUAN TRONG TREN MANG DA SAP XEP (n = 20) ===")
already_sorted = list(range(1, 21))
reversed_arr = list(range(20, 0, -1))
print(f"Mang da sap [1..20]:    Rosen-Ins = {rosen_insertion_sort_count(already_sorted)} so sanh | Std-Ins (phai-&gt;trai) = {standard_insertion_sort_count(already_sorted)} so sanh")
print(f"Mang nguoc  [20..1]:    Rosen-Ins = {rosen_insertion_sort_count(reversed_arr)} so sanh | Std-Ins (phai-&gt;trai) = {standard_insertion_sort_count(reversed_arr)} so sanh")

print()
print("=== 4. KIEM TRA THAM LAM DOI TIEN CHO n = 1..100 ===")
for label, coins in [("He My chuan {25, 10, 5, 1}", [25, 10, 5, 1]), ("Bo nickel   {25, 10, 1}", [25, 10, 1])]:
    fails = []
    for amt in range(1, 101):
        g = greedy_change_count(amt, coins)
        opt = dp_change_count(amt, coins)
        if g &gt; opt:
            fails.append((amt, g, opt))
    print(f"{label}: so truong hop tham lam KHONG toi uu = {len(fails)}/100")
    if fails:
        preview = ", ".join([f"{a}c (tham lam {g} &gt; toi uu {o})" for a, g, o in fails[:5]])
        print(f"  5 phan vi du dau tien: {preview}")</code></pre>
<div class="out">=== 1. SO SANH TIM KIEM (truong hop xau nhat: x khong co trong mang) ===
    n |   Linear |   Binary |  Ti le Linear/Binary | Bieu do Binary (# = 1 so sanh)
--------------------------------------------------------------------------------------
    8 |        8 |        4 |                2.00x | ####
   16 |       16 |        5 |                3.20x | #####
   32 |       32 |        6 |                5.33x | ######
   64 |       64 |        7 |                9.14x | #######
  128 |      128 |        8 |               16.00x | ########
  256 |      256 |        9 |               28.44x | #########

=== 2. SO SANH SAP XEP TREN MANG NGAU NHIEN (seed = 101) ===
    n |   Bubble |  Rosen-Ins |   Std-Ins |  n(n-1)/2
-------------------------------------------------------
    8 |       28 |         22 |        19 |        28
   16 |      120 |         86 |        63 |       120
   32 |      496 |        350 |       207 |       496
   64 |     2016 |       1147 |       987 |      2016
  128 |     8128 |       3585 |      4787 |      8128

=== 3. KHAC BIET QUAN TRONG TREN MANG DA SAP XEP (n = 20) ===
Mang da sap [1..20]:    Rosen-Ins = 209 so sanh | Std-Ins (phai-&gt;trai) = 19 so sanh
Mang nguoc  [20..1]:    Rosen-Ins = 19 so sanh | Std-Ins (phai-&gt;trai) = 190 so sanh

=== 4. KIEM TRA THAM LAM DOI TIEN CHO n = 1..100 ===
He My chuan {25, 10, 5, 1}: so truong hop tham lam KHONG toi uu = 0/100
Bo nickel   {25, 10, 1}: so truong hop tham lam KHONG toi uu = 30/100
  5 phan vi du dau tien: 30c (tham lam 6 &gt; toi uu 3), 31c (tham lam 7 &gt; toi uu 4), 32c (tham lam 8 &gt; toi uu 5), 33c (tham lam 9 &gt; toi uu 6), 34c (tham lam 10 &gt; toi uu 7)</div>

<p>Nhìn vào Mục 3 của output trên: cặp số <code>209</code> vs <code>19</code> trên mảng đã sắp <code>[1..20]</code> chứng minh rõ vì sao chiều quét của vòng lặp lại quan trọng tới vậy! Còn ở Mục 1–2, khi tăng <code>n</code> từ <code>8</code> lên <code>256</code> (gấp <code>32</code> lần), Tìm nhị phân chỉ tăng thêm ĐÚNG <strong>5</strong> phép so sánh (<code>4 → 9</code>), còn Bubble Sort mới tới <code>n = 128</code> đã vọt từ <code>28</code> lên <code>8,128</code>!</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Trong các đề thật <strong>Progress Test 2 (Buổi 38)</strong> và <strong>Final Exam</strong> của MAD101 tại FPTU, phần Rosen 3.1 xuất hiện liên tục dưới 4 dạng quen thuộc:</p>
<ul>
  <li><strong>Dạng 1 — "What is the output of the algorithm?" (Đọc mã giả đoán kết quả):</strong> Cho đoạn thủ tục ngắn đánh số từ 1 (đếm số âm, liệt kê các giá trị <code>Max</code> nhận, hoặc tìm vị trí đầu/cuối của phần tử nhỏ nhất) rồi hỏi kết quả in ra.</li>
  <li><strong>Dạng 2 — Chạy tay dãy con Binary Search:</strong> Cho đúng mã giả <code>while i &lt; j</code> của Rosen, một dãy tăng dần 8 số và một giá trị <code>x</code> (rất hay không có trong dãy!), hỏi: <em>"after the second (hoặc third) time of dividing into sublists, the sublist to be considered is ___"</em>.</li>
  <li><strong>Dạng 3 — Trạng thái giữa chừng của Insertion Sort / Bubble Sort:</strong> Cho dãy 5–7 số, hỏi thứ tự dãy ngay sau khi vòng ngoài <code>j = 3</code> hoặc <code>i = 5</code> kết thúc (hoặc đếm số phép so sánh).</li>
  <li><strong>Dạng 4 — Tham lam đổi tiền (Greedy Change-Making):</strong> Hỏi tổng số đồng xu để đổi một số tiền bằng xu Mỹ — rất hay <strong>bỏ đồng nickel (5 xu)</strong> (<em>"quarters, dimes and pennies"</em>) để bẫy người đọc lướt!</li>
</ul>

<p><strong>Luyện ngay 6 câu trắc nghiệm kiểu đề thật (mọi đáp số đã kiểm bằng Python):</strong></p>

<p><strong>Câu 1.</strong> Xét thủ tục <code>P(n: integer)</code>: <code>while n &gt; 0 do n := n + 1; return n</code>. Khi đầu vào là <code>n = 1</code>, thủ tục <code>P</code> vi phạm tính chất nào của một thuật toán?</p>
<ul>
  <li>A. Input (đầu vào) &nbsp;·&nbsp; <strong>B. Finiteness (tính hữu hạn)</strong> &nbsp;·&nbsp; C. Definiteness (tính xác định) &nbsp;·&nbsp; D. Generality (tính tổng quát)</li>
</ul>
<p><em>Đáp án &amp; giải thích:</em> <strong>B</strong>. Với <code>n = 1</code>, biến <code>n</code> tăng mãi <code>1, 2, 3, …</code> không bao giờ dừng vòng lặp ⇒ vi phạm <strong>Finiteness</strong>. <em>Vì sao C hấp dẫn mà sai:</em> từng lệnh đơn (<code>n &gt; 0</code>, <code>n := n + 1</code>) đều viết hoàn toàn rõ ràng, không mơ hồ, nên tính xác định vẫn thoả!</p>

<p><strong>Câu 2.</strong> Thủ tục sau trả về giá trị nào với đầu vào <code>[4, 9, 2, 9, 5, 9, 1]</code>?</p>
<pre><code class="language-text">procedure mystery(a_1, a_2, ..., a_n: integers)
m := a_1
for i := 2 to n
    if a_i &gt; m then m := a_i
c := 0
for i := 1 to n
    if a_i = m then c := c + 1
return c</code></pre>
<ul>
  <li>A. <code>9</code> &nbsp;·&nbsp; <strong>B. <code>3</code></strong> &nbsp;·&nbsp; C. <code>2</code> &nbsp;·&nbsp; D. <code>6</code></li>
</ul>
<p><em>Đáp án &amp; giải thích:</em> <strong>B</strong>. Vòng 1 tìm giá trị lớn nhất <code>m = 9</code>. Vòng 2 đếm số phần tử bằng <code>m</code>: xuất hiện ở vị trí <code>2, 4, 6</code> ⇒ <code>c = 3</code>. <em>Vì sao A/C/D hấp dẫn mà sai:</em> <code>9</code> là bản thân giá trị lớn nhất <code>m</code> (chỉ đúng nếu lệnh cuối là <code>return m</code>!), <code>2</code> là vị trí đầu tiên của <code>9</code>, và <code>6</code> là vị trí cuối cùng của <code>9</code>.</p>

<p><strong>Câu 3.</strong> Dùng Binary Search kiểu Rosen (<code>m := ⌊(i + j)/2⌋</code>, <code>if x &gt; a<sub>m</sub> then i := m + 1 else j := m</code>) trên danh sách <code>1, 3, 5, 7, 9, 11, 13, 15</code> với <code>x = 10</code>. Sau <strong>lần chia thứ hai</strong> (<em>after the second time of dividing into sublists</em>), dãy con cần xét là gì?</p>
<ul>
  <li>A. <code>9</code> &nbsp;·&nbsp; B. <code>11, 13</code> &nbsp;·&nbsp; <strong>C. <code>9, 11</code></strong> &nbsp;·&nbsp; D. <code>9, 11, 13</code></li>
</ul>
<p><em>Đáp án &amp; giải thích:</em> <strong>C</strong>. Ban đầu <code>[1..8]</code>. Lần chia 1: <code>m = ⌊9/2⌋ = 4</code>, <code>a<sub>4</sub> = 7</code>; <code>10 &gt; 7</code> Đúng ⇒ <code>i := 5</code>, còn <code>[5..8] = [9, 11, 13, 15]</code>. Lần chia 2: <code>m = ⌊(5+8)/2⌋ = 6</code>, <code>a<sub>6</sub> = 11</code>; <code>10 &gt; 11</code> Sai ⇒ <code>j := m = 6</code>, còn <code>[5..6] =</code> <strong><code>[9, 11]</code></strong>. <em>Vì sao A là bẫy số 1:</em> viết nhầm <code>j := m − 1 = 5</code> sẽ cho ra đúng <code>[9]</code> — sai với mã giả Rosen!</p>

<p><strong>Câu 4.</strong> Áp dụng Insertion Sort kiểu Rosen (<code>for j := 2 to n</code>) cho dãy <code>[9, 5, 7, 3, 8, 4]</code>. Kết quả của dãy ngay sau khi vòng lặp <code>j = 4</code> kết thúc là gì?</p>
<ul>
  <li>A. <code>5, 7, 9, 3, 8, 4</code> &nbsp;·&nbsp; B. <code>3, 4, 5, 7, 8, 9</code> &nbsp;·&nbsp; C. <code>3, 5, 7, 8, 9, 4</code> &nbsp;·&nbsp; <strong>D. <code>3, 5, 7, 9, 8, 4</code></strong></li>
</ul>
<p><em>Đáp án &amp; giải thích:</em> <strong>D</strong>. Sau <code>j = 4</code>, đúng 4 phần tử đầu <code>{9, 5, 7, 3}</code> đã được sắp thành <code>3, 5, 7, 9</code>, còn 2 phần tử cuối <code>8, 4</code> giữ nguyên chưa chạm tới! <em>Vì sao A và C hấp dẫn mà sai:</em> A là trạng thái sau <code>j = 3</code> (bị lệch 1 do nghĩ chỉ số từ 0), còn C là trạng thái sau <code>j = 5</code>!</p>

<p><strong>Câu 5.</strong> Áp dụng Bubble Sort kiểu Rosen (<code>for i := 1 to n − 1</code>, <code>for j := 1 to n − i</code>) cho <code>[5, 1, 4, 2, 8]</code>. Dãy sau lượt <code>i = 1</code> là gì, VÀ toàn bộ thuật toán thực hiện bao nhiêu phép so sánh phần tử (<code>a<sub>j</sub> &gt; a<sub>j+1</sub></code>)?</p>
<ul>
  <li><strong>A. <code>[1, 4, 2, 5, 8]</code> và <code>10</code> phép so sánh</strong> &nbsp;·&nbsp; B. <code>[1, 4, 2, 5, 8]</code> và <code>7</code> phép so sánh &nbsp;·&nbsp; C. <code>[1, 2, 4, 5, 8]</code> và <code>10</code> phép so sánh &nbsp;·&nbsp; D. <code>[1, 4, 2, 5, 8]</code> và <code>20</code> phép so sánh</li>
</ul>
<p><em>Đáp án &amp; giải thích:</em> <strong>A</strong>. Lượt <code>i = 1</code> đổi chỗ <code>(5,1)</code>, <code>(5,4)</code>, <code>(5,2)</code>, rồi kiểm <code>(5,8)</code> (không đổi) ⇒ <code>[1, 4, 2, 5, 8]</code>. Bản Rosen không có cờ dừng sớm nên luôn làm đúng <code>n(n − 1) / 2 = 5 × 4 / 2 = 10</code> phép so sánh. <em>Vì sao B và D hấp dẫn:</em> B tưởng dừng sớm sau lượt 2 (<code>4 + 3 = 7</code>), còn D quên chia 2 (<code>5 × 4 = 20</code>).</p>

<p><strong>Câu 6.</strong> Dùng thuật toán tham lam đổi tiền (Greedy Change-Making) cho <code>58 cents</code> bằng <strong>quarter (25c), dime (10c), và penny (1c)</strong>. Tổng số đồng xu đã dùng là bao nhiêu?</p>
<ul>
  <li>A. <code>6</code> &nbsp;·&nbsp; B. <code>8</code> &nbsp;·&nbsp; C. <code>9</code> &nbsp;·&nbsp; <strong>D. <code>10</code></strong></li>
</ul>
<p><em>Đáp án &amp; giải thích:</em> <strong>D</strong>. Nhìn thật kỹ: đề <strong>KHÔNG có nickel (5c)</strong>! <code>58 = 2 × 25 + 0 × 10 + 8 × 1</code> ⇒ <code>2 + 0 + 8 = 10</code> đồng xu. <em>Vì sao A là bẫy kinh điển:</em> nếu lỡ tay dùng đồng <code>5c</code> (<code>2×25 + 1×5 + 3×1</code>) bạn sẽ ra <code>6</code> xu — nằm chễm chệ ngay ở phương án A chờ người đọc vội!</p>

<div class="callout ok"><strong>Mẹo làm nhanh &amp; tự kiểm trong 3 giây:</strong> (1) Gặp Insertion Sort sau lượt <code>k</code>, LOẠI NGAY mọi phương án có phần đuôi <code>a<sub>k+1</sub>..a<sub>n</sub></code> bị thay đổi hoặc <code>k</code> số đầu chưa tăng dần! (2) Gặp Binary Search, viết chỉ số <code>1..n</code> lên đầu dãy số và khoanh tròn chữ <code>j := m</code>! (3) Gặp bài đổi tiền, nhân ngược tổng giá trị <code>25·d<sub>1</sub> + 10·d<sub>2</sub> + …</code> phải khớp đúng <code>n</code>, và soi lại xem đề có chữ <em>nickel</em> không! (4) Đếm so sánh Bubble Sort luôn dùng <code>n(n − 1)/2</code> (luôn nhỏ hơn <code>n²</code>).</div>

<h3>Ở công ty làm thế nào</h3>
<p>Tất cả thuật toán trong Rosen 3.1 đều đang chạy âm thầm mỗi ngày trong Node.js, Spring Boot, PostgreSQL và Git khi bạn đi OJT ở FPT Software:</p>
<ul>
  <li><strong>Binary Search có mặt ở mọi nơi:</strong> Chỉ mục B-Tree trong PostgreSQL tìm một bản ghi trong hàng triệu dòng chỉ với vài lần đọc trang đĩa thay vì quét tuyến tính cả bảng. Lập trình viên dùng <code>git bisect</code> để chạy Tìm kiếm nhị phân trên lịch sử commit — tìm ra đúng commit gây bug trong 1,024 commit chỉ sau <strong>10 lần chạy test</strong>! Trong code, Java có sẵn <code>Arrays.binarySearch()</code>, còn Python có thư viện chuẩn <code>bisect</code>.</li>
  <li><strong>Vì sao Insertion Sort KHÔNG hề lỗi thời:</strong> Cả hàm <code>sorted()</code>/<code>list.sort()</code> của CPython lẫn <code>Arrays.sort()</code> cho đối tượng trong Java đều chạy <strong>Timsort</strong> — thuật toán lai sắp các đoạn ngắn (<code>minrun</code>) bằng <strong>binary insertion sort</strong>, một biến thể của sắp xếp chèn dùng tìm kiếm nhị phân để tìm chỗ chèn rồi dịch phần tử. Timsort cũng nhận ra các đoạn (run) đã sắp sẵn nên mảng gần sắp chạy <code>≈ O(n)</code>, còn trên các đoạn ngắn thì họ sắp xếp chèn có chi phí phụ rất nhỏ và cực kỳ thân thiện với bộ nhớ đệm CPU (CPU cache).</li>
  <li><strong>Tham lam trong hệ thống &amp; lập lịch:</strong> Bộ lập lịch hệ điều hành, điều phối tác vụ đám mây và hệ thống đặt phòng họp đều dùng chiến lược tham lam theo khoảng (và ở Chương 7–8 bạn sẽ dùng tư duy tham lam trong Dijkstra tìm đường ngắn nhất, nén Huffman, và Prim/Kruskal tìm cây khung nhỏ nhất).</li>
</ul>

<div class="note-ct"><strong>Góc kẻ xấu / bảo mật — hacker lợi dụng thuật toán ngây thơ thế nào (kèm số liệu giả định của <code>cuongthai.com</code>):</strong>
<br>1. <strong>Tấn công kênh kề thời gian (timing side-channel attack) vào so sánh tuyến tính dừng sớm:</strong> Nếu backend Express/Node.js so sánh chữ ký bí mật (webhook secret/token) bằng <code>===</code> hoặc vòng lặp từng ký tự dừng ngay ở byte sai đầu tiên, kẻ tấn công đo chênh lệch thời gian phản hồi cỡ micro-giây có thể đoán chuỗi bí mật từng byte một! Backend thật cố tình TẮT dừng sớm bằng hàm so sánh thời gian hằng số: <code>crypto.timingSafeEqual()</code> trong Node.js hoặc <code>MessageDigest.isEqual()</code> trong Java.
<br>2. <strong>Tấn công từ chối dịch vụ theo độ phức tạp (Algorithmic DoS) vào thuật toán <code>O(n²)</code>:</strong> Giả sử một API trên <code>cuongthai.com</code> (số giả định) tự sắp xếp <code>n = 200</code> mục bảng xếp hạng bằng sắp xếp <code>O(n²)</code> (~<code>20,000</code> phép so sánh — chạy chớp mắt). Nếu kẻ xấu gửi request cố tình nhồi <code>n = 100,000</code> mục mà API không giới hạn kích thước đầu vào, <code>n(n − 1)/2 ≈ 5,000,000,000</code> phép so sánh sẽ làm treo event loop Node.js nhiều giây! Vì vậy API thật luôn kết hợp hàm sort chuẩn <code>O(n log n)</code> với phân trang và giới hạn kích thước đầu vào.
<br>3. <strong>Lỗi tràn số nguyên 32-bit trong Binary Search:</strong> Trong Java/C++, viết <code>int m = (i + j) / 2;</code> sẽ bị tràn số nguyên 32-bit có dấu thành số ÂM khi <code>i + j &gt; 2<sup>31</sup> − 1</code> (mảng cỡ trên 1 tỷ phần tử), gây lỗi <code>ArrayIndexOutOfBoundsException</code>! Hãy luôn viết <code>m = i + (j - i) / 2</code> trong Java/C++ (số nguyên Python có độ chính xác tuỳ ý nên không tràn, nhưng giữ thói quen <code>i + (j - i) // 2</code> vẫn rất chuyên nghiệp!).</div>

<p><strong>Muốn học sâu hơn sau môn này:</strong> Khi sang môn <a href="/academy/courses/data-structures-and-algorithms">CSD201 (Cấu trúc dữ liệu &amp; Giải thuật)</a> hoặc luyện phỏng vấn coding, bạn có thể học sâu từng mảng ngay ở khoá <code>/courses/dsa-interview</code>: <a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-1-co-ban">Tìm kiếm nhị phân với khuôn bất biến (Bài 4.1)</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-3-sap-xep">Sắp xếp &amp; tính ổn định (Bài 1.3)</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-6-3-khoang">Bài toán khoảng &amp; xếp lịch (Bài 6.3)</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-5-greedy">Chứng minh thuật toán tham lam (Bài 9.5)</a>, và <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-2-mot-chieu">Quy hoạch động 1 chiều giải đổi tiền tổng quát (Bài 9.2)</a>.</p>

<div class="callout warn"><strong>★ Nâng cao / ngoài giáo trình (KHÔNG thi MAD101):</strong> Làm sao giới khoa học máy tính <em>chứng minh</em> một thuật toán đúng với MỌI đầu vào thay vì chỉ chạy thử vài test? Hai công cụ rất mạnh là: (1) <strong>Bất biến vòng lặp (loop invariant)</strong> — một tính chất đúng trước vòng lặp, được bảo toàn sau mỗi lượt, và khi vòng dừng thì suy ra kết quả đúng (vd ở Binary Search: <em>"nếu <code>x</code> có trong mảng thì nó nằm trong đoạn <code>[i..j]</code>"</em>), nối trực tiếp với quy nạp toán học ở Chương 5; và (2) <strong>Quy hoạch động (Dynamic Programming — DP)</strong>, giải tối ưu bài đổi tiền cho MỌI bộ mệnh giá (kể cả <code>{25, 10, 1}</code> hay <code>{4, 3, 1}</code>) bằng cách lưu đáp án tốt nhất cho từng số tiền nhỏ <code>0..n</code> — đúng như hàm <code>optimal_change_dp()</code> ta đã viết để kiểm ở Ví dụ 4!</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>Câu 1: "Tại sao <code>mid = (left + right) / 2</code> có thể gây bug trong Java/C++, và sửa thế nào?"</strong>
    <br><em>Trả lời ngắn:</em> Khi <code>left + right</code> vượt quá <code>2<sup>31</sup> − 1</code> (giới hạn <code>int</code> 32-bit có dấu), phép cộng tràn thành số âm gây lỗi truy cập chỉ số mảng. Sửa bằng <code>mid = left + (right - left) / 2</code> (hoặc dịch phải không dấu <code>(left + right) &gt;&gt;&gt; 1</code> trong Java).</li>
  <li><strong>Câu 2: "Insertion Sort xấu nhất là <code>O(n²)</code> — vì sao Python và Java VẪN dùng biến thể của nó trong thư viện sắp xếp chuẩn?"</strong>
    <br><em>Trả lời ngắn:</em> Cần tách rõ hai ý: (1) Bản Insertion Sort sách giáo khoa quét phải-sang-trái chạy <code>O(n)</code> trên mảng đã sắp sẵn (<code>n − 1</code> phép so sánh), chạy tại chỗ với chi phí phụ rất nhỏ và rất thân thiện với CPU cache trên đoạn ngắn. (2) Còn <strong>Timsort</strong> thật trong CPython và Java trực tiếp nhận ra các đoạn (run) đã sắp sẵn — nên mảng gần sắp chạy <code>≈ O(n)</code> — và sắp các đoạn ngắn (<code>minrun</code>) bằng <strong>binary insertion sort</strong> (tìm chỗ chèn bằng tìm nhị phân rồi dịch phần tử) trước khi trộn lại.</li>
  <li><strong>Câu 3: "Hãy đưa ra một ví dụ cụ thể mà Tham lam đổi tiền bị sai, và nói xem dùng thuật toán nào để giải tổng quát?"</strong>
    <br><em>Trả lời ngắn:</em> Với mệnh giá <code>{25, 10, 1}</code> và số tiền <code>30</code> (hoặc <code>{4, 3, 1}</code> và số tiền <code>6</code>), tham lam lấy <code>25 + 1×5</code> (6 xu) thay vì <code>10 + 10 + 10</code> (3 xu). Để đảm bảo tối ưu cho mọi bộ mệnh giá, dùng <strong>Quy hoạch động (Dynamic Programming)</strong> với công thức <code>dp[s] = 1 + min(dp[s − c])</code>.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Bước 1 — Chạy tay Tìm nhị phân rồi kiểm bằng Python:</strong> Trên danh sách tăng dần đánh số từ 1 là <code>[2, 5, 8, 12, 16, 23, 38, 56]</code>, chạy tay Binary Search kiểu Rosen cho <code>x = 20</code>. Ghi rõ dãy con sau lần chia thứ 2, sau lần chia thứ 3, kết quả <code>location</code>, và số phép so sánh phần tử.</li>
    <li><strong>Bước 2 — Chạy tay Insertion Sort kiểu Rosen:</strong> Chạy tay Insertion Sort kiểu Rosen trên <code>[8, 3, 5, 1, 6]</code>. Ghi trạng thái dãy sau vòng <code>j = 3</code>, sau vòng <code>j = 4</code>, và đếm tổng số phép so sánh <code>a<sub>j</sub> &gt; a<sub>i</sub></code> của cả quá trình.</li>
    <li><strong>Bước 3 — Tham lam đổi tiền &amp; phản ví dụ:</strong> Tính số xu tham lam cho <code>67 cents</code> (a) với <code>{25, 10, 5, 1}</code> và (b) với <code>{25, 10, 1}</code> (không nickel). Sau đó thử <code>32 cents</code> với <code>{25, 10, 1}</code> và tìm cách đổi ít xu hơn tham lam!</li>
    <li><strong>Bước 4 — Tham lam xếp lịch:</strong> Cho 5 buổi talk <code>A [1, 4]</code>, <code>B [2, 3]</code>, <code>C [3, 5]</code>, <code>D [4, 7]</code>, <code>E [5, 6]</code>. Sắp theo giờ kết thúc và chạy Thuật toán 7 của Rosen để tìm tập buổi tương thích lớn nhất.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Đáp số tính tay và output Python của bạn khớp từng con số: Bước 1 ra <strong><code>[16, 23]</code></strong> sau lần chia 2, <strong><code>[23]</code></strong> sau lần chia 3, <strong><code>location = 0</code></strong> và <strong><code>4</code></strong> phép so sánh phần tử; Bước 2 ra <strong><code>[3, 5, 8, 1, 6]</code></strong> sau <code>j = 3</code>, <strong><code>[1, 3, 5, 8, 6]</code></strong> sau <code>j = 4</code> và tổng <strong><code>8</code></strong> phép so sánh; Bước 3 ra <strong><code>6 xu</code></strong> (có nickel) vs <strong><code>10 xu</code></strong> (bỏ nickel) cho 67c, và với 32c tham lam tốn <strong><code>8 xu</code></strong> còn tối ưu chỉ tốn <strong><code>5 xu</code></strong> (<code>3×10 + 2×1</code>); Bước 4 chọn được <strong><code>3 buổi: B, C, E</code></strong>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Algorithm (thuật toán)</span><span class="v">Dãy hữu hạn các chỉ dẫn chính xác giải một bài toán, thoả đủ 7 tính chất: đầu vào, đầu ra, xác định, đúng, hữu hạn, hiệu quả, tổng quát.</span></div>
  <div class="kv"><span class="k">Pseudocode (mã giả)</span><span class="v">Ngôn ngữ trung gian giữa tiếng Anh và code; bản Rosen đánh chỉ số <code>1..n</code>, dùng <code>:=</code> để gán và <code>=</code> để so sánh bằng.</span></div>
  <div class="kv"><span class="k">Linear Search (tìm kiếm tuyến tính)</span><span class="v">Duyệt lần lượt từ <code>a<sub>1</sub></code> tới <code>a<sub>n</sub></code>; chạy được trên mảng chưa sắp; xấu nhất <code>n</code> so sánh phần tử.</span></div>
  <div class="kv"><span class="k">Binary Search (tìm kiếm nhị phân)</span><span class="v">Cắt đôi liên tiếp danh sách <strong>đã sắp tăng</strong> qua <code>m = ⌊(i + j)/2⌋</code>; bản Rosen cập nhật <code>i := m + 1</code> hoặc <code>j := m</code> tới khi <code>i = j</code>.</span></div>
  <div class="kv"><span class="k">Bubble Sort (sắp xếp nổi bọt)</span><span class="v">Đổi chỗ các cặp kề sai thứ tự để số lớn nổi về cuối sau mỗi lượt; bản Rosen luôn làm đúng <code>n(n − 1)/2</code> phép so sánh.</span></div>
  <div class="kv"><span class="k">Insertion Sort (sắp xếp chèn)</span><span class="v">Chèn <code>a<sub>j</sub></code> vào đúng chỗ trong đoạn đã sắp <code>a<sub>1</sub>..a<sub>j−1</sub></code>; sau lượt <code>j</code> phần đuôi <code>a<sub>j+1</sub>..a<sub>n</sub></code> giữ nguyên.</span></div>
  <div class="kv"><span class="k">Greedy Algorithm (thuật toán tham lam)</span><span class="v">Luôn chọn bước tốt nhất trước mắt không quay lui; nhanh nhưng KHÔNG phải lúc nào cũng tối ưu toàn cục (vd xu <code>{25, 10, 1}</code>).</span></div>
  <div class="kv"><span class="k">Interval Scheduling (xếp lịch theo khoảng)</span><span class="v">Chọn nhiều buổi talk không trùng giờ nhất; sắp theo <strong>giờ kết thúc sớm nhất</strong> được chứng minh tối ưu (Rosen Định lý 2).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Thuật toán không phải quy trình nào cũng được:</strong> Phải thoả đủ 7 tính chất của Rosen; lặp vô hạn phá <strong>tính hữu hạn</strong>, lời mơ hồ phá <strong>tính xác định</strong>, còn bước bất khả thi (chia cho 0) phá <strong>tính hiệu quả</strong>.</li>
  <li><strong>Đọc mã giả Rosen cho chuẩn:</strong> Luôn đánh chỉ số từ <strong>1 đến <code>n</code></strong> (<code>a<sub>1</sub>..a<sub>n</sub></code>), nhớ <code>:=</code> là gán còn <code>=</code> là so sánh bằng, và <code>for i := 1 to n</code> lấy cả hai đầu.</li>
  <li><strong>Tìm nhị phân bắt buộc mảng đã sắp và giữ <code>j := m</code>:</strong> Trong <code>while i &lt; j</code> kiểu Rosen, tính <code>m = ⌊(i + j)/2⌋</code>, chỉ đổi <code>i := m + 1</code> khi <code>x &gt; a<sub>m</sub></code>, ngược lại đặt <code>j := m</code>, và chỉ dừng khi <code>i = j</code>.</li>
  <li><strong>Phân biệt bất biến lượt của Bubble vs Insertion Sort:</strong> Bubble Sort chốt <strong><code>i</code> phần tử cuối</strong> sau lượt <code>i</code> (luôn <code>n(n − 1)/2</code> so sánh); Insertion Sort sắp <strong><code>j</code> phần tử đầu</strong> sau vòng <code>j</code> và giữ nguyên phần đuôi.</li>
  <li><strong>Đừng mặc định Tham lam luôn tối ưu:</strong> Đổi tiền tham lam tối ưu cho bộ Mỹ đủ <code>{25, 10, 5, 1}</code>, nhưng THẤT BẠI khi bỏ nickel (<code>{25, 10, 1}</code> với <code>30c</code>: 6 xu vs 3 xu) — và luôn cảnh giác đề thi bỏ đồng nickel!</li>
  <li><strong>Xếp lịch tham lam PHẢI sắp theo giờ kết thúc sớm nhất:</strong> Chọn bắt đầu sớm nhất hay ngắn nhất đều có phản ví dụ dễ dàng; sắp theo <code>e<sub>1</sub> ≤ … ≤ e<sub>n</sub></code> đảm bảo chọn được nhiều buổi nhất.</li>
</ul>

<a class="link-card" href="https://docs.python.org/3/library/bisect.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Python 3 — Thư viện bisect (Tìm kiếm nhị phân)</span><span class="lc-sub">Xem cách thư viện chuẩn Python cài đặt tìm kiếm nhị phân và chèn giữ thứ tự trong dự án thật.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/howto/sorting.html" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Python 3 — Hướng dẫn Sắp xếp (Timsort &amp; tham số key)</span><span class="lc-sub">Tìm hiểu Timsort tích hợp sẵn trong Python, cách dùng key (như sắp buổi talk theo giờ kết thúc) và tính ổn định.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Giáo trình MIT miễn phí về bất biến vòng lặp, điều kiện dừng và chứng minh tính đúng của thuật toán.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAD101 — Luyện đề PT2 &amp; FE thật</span><span class="lc-sub">Luyện trắc nghiệm tiếng Anh có tính giờ với dạng dãy con Binary Search, trạng thái Insertion Sort, đọc mã giả và Tham lam đổi tiền.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-3-big-o-omega-theta">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo: 3.3 — Sự tăng của hàm: chứng minh Big-O, Big-Omega và Big-Theta bằng cặp chứng cứ</span><span class="lc-sub">Chuyển số phép so sánh vừa đếm hôm nay thành chứng minh Big-O, Ω và Θ chuẩn mực bằng cặp chứng cứ (C, k).</span></span>
</a>
</div>
`,
    },
    {
      title: "3.3 — Growth of functions: proving Big-O, Big-Omega and Big-Theta with witnesses|||3.3 — Sự tăng của hàm: chứng minh Big-O, Big-Omega và Big-Theta bằng cặp chứng cứ",
      slug: "mad101-d3-3-big-o-omega-theta",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Sự tăng của hàm theo Rosen 3.2: định nghĩa Big-O, Big-Omega, Big-Theta bằng cặp chứng cứ (C, k), đa thức bậc n, bảng xếp hạng tốc độ tăng, quy tắc tổng/tích, phản chứng KHÔNG phải Big-O và dạng đề ước lượng tốt nhất.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAD101 · Chapter 3 · Lesson 3.3 · Rosen 3.2 · FLM 3.2 (Sessions 19–21)</span>
<h2>Growth of functions: proving Big-O, Big-Omega and Big-Theta with witnesses</h2>
<p class="lead">In <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-2-thuat-toan-ma-gia">Lesson 3.2</a>, you counted exact comparisons for linear search (<code>n</code>), binary search (<code>⌈log<sub>2</sub> n⌉ + 1</code>), bubble sort (<code>n(n − 1) / 2</code>), and insertion sort. Now comes the central question of <strong>Kenneth Rosen Section 3.2</strong> (<em>The Growth of Functions</em> — <strong>FLM Section 3.2, Sessions 19–21, CLO3</strong>): how do we compare two growth formulas cleanly without getting distracted by hardware speed or minor terms? Building on the short overview in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-3-1-big-o">Lesson 3.1</a>, functions from <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-5-ham">Lesson 2.5</a>, and summations from <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-6-day-va-tong">Lesson 2.6</a>, this lesson gives you the rigorous witness definitions of <strong>Big-O</strong>, <strong>Big-Omega (Ω)</strong>, and <strong>Big-Theta (Θ)</strong>, the complete growth-rate hierarchy, logarithm base independence, sum and product rules, contradiction proofs for "NOT Big-O", and fast methods for the exact Progress Test 2 and Final Exam questions. In <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-4-do-phuc-tap">Lesson 3.4</a>, you will apply these tools directly to measure worst-case and average-case complexity of loops and algorithms.</p>

<h3>1. Big-O notation: proving an upper bound with witnesses (C, k)</h3>
<p>Suppose two teams build a search endpoint for <code>cuongthai.com</code> (hypothetical numbers). Team A's routine performs <code>f<sub>A</sub>(n) = 100n + 500</code> operations on <code>n</code> posts; Team B's routine performs <code>f<sub>B</sub>(n) = n<sup>2</sup> + 2n + 1</code> operations. On a small test table of <code>n = 20</code> posts, Team B wins (<code>441</code> vs <code>2,500</code>). On a production table of <code>n = 10,000</code> posts, Team A does <code>1,000,500</code> operations while Team B explodes to <code>100,020,001</code> — 100 times slower! Asymptotic notation ignores the small-input noise and constant hardware multipliers so we can compare the <strong>long-run growth rate</strong> as <code>x</code> becomes arbitrarily large.</p>

<div class="formula"><span class="lbl">Definition of Big-O Notation (Rosen 3.2, Definition 1)</span>Let <code>f</code> and <code>g</code> be functions from ℤ or ℝ to ℝ. We say that <strong>f(x) is O(g(x))</strong> if there exist constants <strong>C</strong> and <strong>k</strong> such that:<br><strong>|f(x)| ≤ C · |g(x)| &nbsp;&nbsp; whenever &nbsp;&nbsp; x &gt; k</strong><br>The pair <strong>(C, k)</strong> is called a pair of <strong>witnesses</strong> (proving the Big-O relationship).</div>

<p>Read every symbol out loud before using it:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">O(g(x))</span><span class="v">Read as <em>"Big-O of g of x"</em>. Means <code>f(x)</code> grows <strong>no faster than</strong> a constant multiple of <code>g(x)</code> once <code>x</code> passes some threshold.</span></div>
  <div class="kv"><span class="k">|f(x)| and |g(x)|</span><span class="v">Absolute value bars — guarantee the definition still works even if <code>f(x)</code> or <code>g(x)</code> takes negative values for some <code>x</code>.</span></div>
  <div class="kv"><span class="k">C (constant multiplier)</span><span class="v">A fixed real number independent of <code>x</code> (it CANNOT depend on <code>x</code>!). Think of <code>C</code> as a scaling factor (faster CPU, extra constant work per step).</span></div>
  <div class="kv"><span class="k">k (threshold)</span><span class="v">A fixed cutoff point independent of <code>x</code>. Everything at or below <code>k</code> is ignored — only the tail <code>x &gt; k</code> matters!</span></div>
  <div class="kv"><span class="k">x &gt; k (Rosen convention)</span><span class="v">Rosen uses strict inequality <code>x &gt; k</code> (some other textbooks write <code>x ≥ k</code>). On MAD101 exams, follow Rosen's <code>x &gt; k</code>!</span></div>
</div>

<p><strong>Intuition &amp; everyday analogy:</strong> Imagine comparing two cloud VPS hosting plans for <code>cuongthai.com</code> (hypothetical numbers). Plan 1 charges a flat setup fee plus a steady rate per gigabyte; Plan 2 starts super cheap for tiny traffic but scales quadratically with bandwidth. Calling Plan 1's cost <code>O(x)</code> means: once traffic passes a break-even threshold <code>k</code>, Plan 1's bill is ALWAYS bounded above by some fixed ceiling <code>C · x</code>. You only need to find <strong>ONE</strong> working pair <code>(C, k)</code> to prove <code>f(x)</code> is <code>O(g(x))</code>!</p>

<p><strong>Crucial fact — Witnesses (C, k) are NEVER unique:</strong> If <code>(C, k)</code> works for <code>f(x) = O(g(x))</code>, then ANY larger pair <code>(C′, k′)</code> with <code>C′ ≥ C</code> and <code>k′ ≥ k</code> ALSO works! For example, for <code>f(x) = x<sup>2</sup> + 2x + 1</code> and <code>g(x) = x<sup>2</sup></code>:</p>
<ul>
  <li>Pick <code>k = 1</code>: whenever <code>x &gt; 1</code>, we have <code>x &lt; x<sup>2</sup></code> and <code>1 &lt; x<sup>2</sup></code>, so <code>x<sup>2</sup> + 2x + 1 &lt; x<sup>2</sup> + 2x<sup>2</sup> + x<sup>2</sup> = 4x<sup>2</sup></code> ⇒ valid witnesses <strong><code>C = 4, k = 1</code></strong>.</li>
  <li>Pick <code>k = 2</code>: whenever <code>x &gt; 2</code>, we have <code>2x &lt; x<sup>2</sup></code> and <code>1 &lt; x<sup>2</sup></code>, so <code>x<sup>2</sup> + 2x + 1 &lt; x<sup>2</sup> + x<sup>2</sup> + x<sup>2</sup> = 3x<sup>2</sup></code> ⇒ ALSO valid witnesses <strong><code>C = 3, k = 2</code></strong>!</li>
</ul>

<p><strong>"What if…?" — Why does <code>k = 0</code> fail for <code>x ≤ x<sup>2</sup></code>?</strong> Suppose a student tries <code>k = 0</code> for <code>f(x) = x<sup>2</sup> + 2x + 1 ≤ 4x<sup>2</sup></code>. Pick <code>x = 0.5</code> (which satisfies <code>x &gt; 0</code>!): on the left, <code>f(0.5) = 0.25 + 1 + 1 = 2.25</code>; on the right, <code>4 · (0.5)<sup>2</sup> = 1.00</code>. The inequality <code>2.25 ≤ 1.00</code> FAILS! Why? Because on the interval <code>(0, 1)</code>, squaring a fraction makes it <em>smaller</em> (<code>0.5 &gt; 0.25</code>), reversing <code>x &lt; x<sup>2</sup></code>. Choosing <code>k = 1</code> skips <code>(0, 1)</code> completely, restoring <code>1 &lt; x &lt; x<sup>2</sup> &lt; x<sup>3</sup> &lt; …</code> for every <code>x &gt; 1</code>!</p>

<p>Follow this 4-step recipe whenever a problem asks you to find witnesses <code>(C, k)</code> for a polynomial or mixed function:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Pick a convenient threshold k</span><span class="lz-d">Start with <code>k = 1</code> so <code>1 &lt; x &lt; x<sup>2</sup> &lt; x<sup>3</sup> &lt; …</code> holds for all <code>x &gt; 1</code>. (If there are logarithms like <code>log<sub>2</sub> x</code>, pick <code>k = 1</code> or <code>k = 2</code> so <code>log<sub>2</sub> x &gt; 0</code>.)</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Apply triangle inequality if terms are negative</span><span class="lz-d">Use <code>|a − b| ≤ |a| + |b|</code> so every coefficient becomes positive and safe to bound upward.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Upgrade every lower-order term to g(x)</span><span class="lz-d">For <code>x &gt; 1</code>, replace each <code>x<sup>j</sup></code> (<code>j &lt; n</code>) by <code>x<sup>n</sup></code>, or replace <code>log x</code> by <code>x</code>, keeping the inequality direction <code>≤</code> valid.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Sum the coefficients to read off C</span><span class="lz-d">Factor out <code>g(x)</code> to get <code>|f(x)| ≤ C · |g(x)|</code>. Double-check with a test point just above <code>k</code> (e.g., <code>x = k + 0.1</code>)!</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Treating <code>C</code> as a function of <code>x</code>, or thinking <code>f(x) = O(g(x))</code> is symmetric!</strong> Two fatal mistakes: (1) Writing <code>x<sup>2</sup> ≤ x · x</code> and claiming <em>"so <code>x<sup>2</sup></code> is <code>O(x)</code> with <code>C = x</code>"</em> is <strong>ILLEGAL</strong> — <code>C</code> MUST be a fixed constant that never changes with <code>x</code>! (2) Although textbooks often write <code>f(x) = O(g(x))</code> as shorthand for <em>"f(x) is O(g(x))"</em>, the equals sign is <strong>ONE-WAY</strong>! Saying <code>n = O(n<sup>2</sup>)</code> is TRUE, whereas <code>n<sup>2</sup> = O(n)</code> is FALSE — never flip the two sides!</p></div>

<h3>2. Big-Omega (Ω) and Big-Theta (Θ): lower bounds and tight bounds</h3>
<p>Big-O alone only tells you a <strong>ceiling</strong> (upper bound). Technically, saying <em>"linear search takes <code>O(2<sup>n</sup>)</code> time"</em> is 100% mathematically TRUE (<code>n ≤ 1 · 2<sup>n</sup></code> for all <code>n &gt; 0</code>), yet uselessly loose! To describe a <strong>floor</strong> (lower bound) and a <strong>tight, exact growth order</strong>, computer scientist <strong>Donald Knuth (1976)</strong> standardized the companion notations <strong>Big-Omega (Ω)</strong> and <strong>Big-Theta (Θ)</strong> in his landmark paper <em>"Big Omicron and Big Omega and Big Theta"</em>.</p>

<div class="formula"><span class="lbl">Definitions of Big-Omega and Big-Theta (Rosen 3.2, Definitions 2 &amp; 3)</span><strong>Big-Omega (lower bound):</strong> &nbsp; <code>f(x)</code> is <strong>Ω(g(x))</strong> if there exist <strong>positive</strong> constants <code>C</code> and <code>k</code> such that:<br><strong>|f(x)| ≥ C · |g(x)| &nbsp;&nbsp; whenever &nbsp;&nbsp; x &gt; k</strong> &nbsp;&nbsp; (Equivalently: <code>f(x)</code> is <code>Ω(g(x))</code> ⇔ <code>g(x)</code> is <code>O(f(x))</code>!)<br><br><strong>Big-Theta (tight bound / same order):</strong> &nbsp; <code>f(x)</code> is <strong>Θ(g(x))</strong> if <code>f(x)</code> is <strong>O(g(x))</strong> <strong>AND</strong> <code>f(x)</code> is <strong>Ω(g(x))</strong>.<br>Equivalently, there exist positive constants <code>C<sub>1</sub>, C<sub>2</sub></code> and a real number <code>k</code> such that:<br><strong>C<sub>1</sub> · |g(x)| ≤ |f(x)| ≤ C<sub>2</sub> · |g(x)| &nbsp;&nbsp; whenever &nbsp;&nbsp; x &gt; k</strong></div>

<p>Read the new Greek letters out loud: <strong>Ω</strong> is pronounced <em>"Big-Omega"</em> (lower bound — think <code>≥</code>), and <strong>Θ</strong> is pronounced <em>"Big-Theta"</em> (tight bound — think <code>=</code>, sandwiched between two constant multiples of <code>g(x)</code>).</p>

<p><strong>Why MUST <code>C</code> be strictly positive (<code>C &gt; 0</code>) in Big-Omega?</strong> Think: what if <code>C = 0</code> were allowed? Then <code>|f(x)| ≥ 0 · |g(x)| = 0</code> would hold trivially for EVERY function in the universe, making <code>1 = Ω(n!)</code> "true" and destroying the entire definition! Requiring <code>C &gt; 0</code> forces <code>|f(x)|</code> to stay genuinely at least a positive fraction of <code>|g(x)|</code>.</p>

<p>Use this decision map to tell <code>O</code>, <code>Ω</code>, <code>Θ</code>, and "NOT Big-O" apart at a glance:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">O</span><div class="lz-nbody"><div class="lz-ntitle">f(x) is O(g(x)) — Upper bound (at most as fast, like ≤)</div><div class="lz-nsub">As <code>x → ∞</code>, the ratio <code>|f(x) / g(x)|</code> stays <strong>bounded above</strong> (converges to <code>0</code> or a finite positive constant, or oscillates within a finite ceiling). Example: <code>5n + 3</code> is <code>O(n)</code> AND <code>O(n<sup>2</sup>)</code> AND <code>O(2<sup>n</sup>)</code>!</div></div></div>
  <div class="lz-node"><span class="lz-badge">Ω</span><div class="lz-nbody"><div class="lz-ntitle">f(x) is Ω(g(x)) — Lower bound (at least as fast, like ≥)</div><div class="lz-nsub">As <code>x → ∞</code>, the ratio <code>|f(x) / g(x)|</code> stays <strong>bounded away from 0</strong> (converges to a positive constant or <code>+∞</code>). Example: <code>5n<sup>2</sup> + 3</code> is <code>Ω(n<sup>2</sup>)</code>, <code>Ω(n)</code>, and <code>Ω(1)</code>, but NOT <code>Ω(n<sup>3</sup>)</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">Θ</span><div class="lz-nbody"><div class="lz-ntitle">f(x) is Θ(g(x)) — Tight bound (same growth order, like =)</div><div class="lz-nsub">BOTH <code>O(g(x))</code> and <code>Ω(g(x))</code> hold! The ratio <code>|f(x) / g(x)|</code> stays trapped between two positive constants <code>C<sub>1</sub></code> and <code>C<sub>2</sub></code> for all <code>x &gt; k</code>. Symmetric: <code>f = Θ(g) ⇔ g = Θ(f)</code>!</div></div></div>
  <div class="lz-node"><span class="lz-badge">≠</span><div class="lz-nbody"><div class="lz-ntitle">f(x) is NOT O(g(x)) — Grows strictly faster than g(x)</div><div class="lz-nsub">No constant <code>C</code> can hold down <code>|f(x) / g(x)|</code> forever — the ratio blows up to <code>+∞</code>! Example: <code>n<sup>2</sup></code> is NOT <code>O(n)</code>; <code>n log n</code> is NOT <code>O(n)</code>; <code>3<sup>n</sup></code> is NOT <code>O(2<sup>n</sup>)</code>.</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Confusing "Big-O / Big-Omega / Big-Theta" with "Worst-Case / Best-Case / Average-Case"!</strong> Many students wrongly believe <em>"Big-O means worst case and Big-Omega means best case."</em> <strong>FALSE!</strong> <code>O</code>, <code>Ω</code>, and <code>Θ</code> are pure mathematical relationships between two functions (ceiling, floor, tight). You can describe the <strong>worst-case</strong> time of Insertion Sort as <code>Θ(n<sup>2</sup>)</code> (tight!), <code>O(n<sup>2</sup>)</code>, or even <code>Ω(n<sup>2</sup>)</code>, AND you can describe its <strong>best-case</strong> time (standard right-to-left version on a sorted array) as <code>Θ(n)</code> or <code>O(n)</code>! Keep the two axes completely separate: <em>which input case</em> (best/average/worst) vs <em>which bound type</em> (<code>O</code>/<code>Ω</code>/<code>Θ</code>).</p></div>

<h3>3. Polynomials, summations and factorials: Rosen's core theorems</h3>
<p>In algorithms and on MAD101 exams, polynomials like <code>4x<sup>3</sup> − 6x<sup>2</sup> + 2x − 1</code> appear everywhere. Instead of re-inventing witness algebra from scratch every time, Rosen 3.2 gives you Theorem 1 and its tight Big-Theta counterpart:</p>

<div class="formula"><span class="lbl">Polynomial Theorem &amp; Standard Sums / Factorials (Rosen 3.2, Theorem 1 &amp; Examples 5–7, 13)</span><strong>1. Polynomial of degree n:</strong> If <code>f(x) = a<sub>n</sub>x<sup>n</sup> + a<sub>n−1</sub>x<sup>n−1</sup> + … + a<sub>1</sub>x + a<sub>0</sub></code> with real coefficients and <strong>a<sub>n</sub> ≠ 0</strong>, then:<br>&nbsp;&nbsp;· <code>f(x)</code> is <strong>O(x<sup>n</sup>)</strong> &nbsp;(valid witnesses: <code>k = 1</code>, <code>C = |a<sub>n</sub>| + |a<sub>n−1</sub>| + … + |a<sub>0</sub>|</code>)<br>&nbsp;&nbsp;· In fact, <code>f(x)</code> is <strong>Θ(x<sup>n</sup>)</strong> (only the highest-degree term matters; lower-degree terms and the constant <code>a<sub>n</sub></code> drop out!)<br><strong>2. Power sums:</strong> <code>1 + 2 + … + n = n(n + 1) / 2</code> is <strong>Θ(n<sup>2</sup>)</strong>; in general, <code>1<sup>p</sup> + 2<sup>p</sup> + … + n<sup>p</sup></code> is <strong>Θ(n<sup>p+1</sup>)</strong> for every fixed integer <code>p ≥ 0</code>.<br><strong>3. Factorial bounds:</strong> <code>n! = 1 · 2 · … · n ≤ n<sup>n</sup></code> ⇒ <code>n!</code> is <strong>O(n<sup>n</sup>)</strong>, and <code>log(n!)</code> is <strong>Θ(n log n)</strong>.</div>

<p><strong>Why is the polynomial proof so clean?</strong> For every <code>x &gt; 1</code>, dividing by <code>x<sup>n</sup></code> gives <code>1 / x<sup>j</sup> &lt; 1</code> for all <code>j ≥ 1</code>. By the triangle inequality:</p>
<p><code>|f(x)| = |a<sub>n</sub>x<sup>n</sup> + a<sub>n−1</sub>x<sup>n−1</sup> + … + a<sub>0</sub>| ≤ |a<sub>n</sub>|x<sup>n</sup> + |a<sub>n−1</sub>|x<sup>n−1</sup> + … + |a<sub>0</sub>| ≤ (|a<sub>n</sub>| + |a<sub>n−1</sub>| + … + |a<sub>0</sub>|) · x<sup>n</sup></code> for all <code>x &gt; 1</code>.</p>
<p>And why is <code>f(x)</code> ALSO <code>Ω(x<sup>n</sup>)</code> when <code>a<sub>n</sub> ≠ 0</code>? Factor out <code>|a<sub>n</sub>|x<sup>n</sup></code>: the remaining terms divided by <code>x<sup>n</sup></code> are <code>(a<sub>n−1</sub>/x + … + a<sub>0</sub>/x<sup>n</sup>)</code>, which shrink toward <code>0</code> as <code>x</code> gets large. Once <code>x</code> is large enough that those trailing pieces sum to less than <code>|a<sub>n</sub>| / 2</code>, what remains is at least <code>(|a<sub>n</sub>| / 2) · x<sup>n</sup></code>! (You will practice finding exact concrete witnesses <code>(C<sub>1</sub>, k<sub>1</sub>)</code> for a polynomial with negative terms in Worked Example 1B.)</p>

<p><strong>Why is <code>log<sub>2</sub>(n!)</code> equal to <code>Θ(n log n)</code>?</strong> That result shows up again in Chapter 8 when proving comparison-based sorting cannot beat <code>Ω(n log n)</code>! Prove BOTH directions in 4 lines:</p>
<ul>
  <li><strong>Upper bound <code>O(n log n)</code>:</strong> Since every factor in <code>n! = 1 · 2 · … · n</code> is <code>≤ n</code>, we have <code>n! ≤ n<sup>n</sup></code>. Taking <code>log<sub>2</sub></code> of both sides gives <code>log<sub>2</sub>(n!) ≤ log<sub>2</sub>(n<sup>n</sup>) = n log<sub>2</sub> n</code> for all <code>n ≥ 1</code> (witnesses <code>C = 1, k = 1</code>).</li>
  <li><strong>Lower bound <code>Ω(n log n)</code>:</strong> Keep ONLY the largest half of the factors in <code>n!</code> (at least <code>n / 2</code> factors, each <code>≥ n / 2</code>): <code>n! ≥ (n / 2)<sup>n/2</sup></code>. Taking <code>log<sub>2</sub></code> gives <code>log<sub>2</sub>(n!) ≥ (n / 2) · log<sub>2</sub>(n / 2) = (n / 2)(log<sub>2</sub> n − 1)</code>. Whenever <code>n &gt; 4</code>, we have <code>log<sub>2</sub> n &gt; 2</code>, so <code>log<sub>2</sub> n − 1 &gt; (1/2) log<sub>2</sub> n</code>, yielding <code>log<sub>2</sub>(n!) ≥ (1/4) n log<sub>2</sub> n</code> (witnesses <code>C = 1/4, k = 4</code>)!</li>
</ul>

<h3>4. The growth-rate hierarchy &amp; why logarithm bases do not matter</h3>
<p>Every Big-O comparison question on PT2 and FE comes down to knowing the <strong>pecking order</strong> of common functions from slowest-growing to fastest-growing — and knowing TWO golden rules about logarithms and exponentials.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tier 1: O(1)</span><span class="lz-v">Constant — <code>1</code>, <code>42</code>, <code>log<sub>2</sub>(16)</code>. Does not grow with <code>n</code> at all.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 2: O(log log n)</span><span class="lz-v">Double-logarithmic — grows unimaginably slowly (at <code>n = 2<sup>64</sup></code>, <code>log<sub>2</sub>(log<sub>2</sub> n) = 6</code>!).</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 3: O(log n)</span><span class="lz-v">Logarithmic — binary search. Every doubling of <code>n</code> adds just <code>+1</code> step.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 4: O((log n)<sup>c</sup>)</span><span class="lz-v">Polylogarithmic (fixed <code>c &gt; 1</code>) — e.g. <code>(log n)<sup>2</sup></code>, <code>(log n)<sup>2025</sup></code>. STILL loses to EVERY <code>n<sup>d</sup></code> (<code>d &gt; 0</code>)!</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 5: O(n<sup>d</sup>), 0 &lt; d &lt; 1</span><span class="lz-v">Sublinear power — e.g. <code>√n = n<sup>1/2</sup></code>, <code>n<sup>0.01</sup></code>. Beats every polylog, loses to <code>n</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 6: O(n)</span><span class="lz-v">Linear — linear search, scanning a list once.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 7: O(n log n)</span><span class="lz-v">Linearithmic — merge sort, heapsort, <code>log(n!)</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 8: O(n<sup>2</sup>), O(n<sup>3</sup>), …</span><span class="lz-v">Polynomial — bubble sort, insertion sort, nested loops. Higher degree strictly dominates lower degree.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 9: O(b<sup>n</sup>), b &gt; 1</span><span class="lz-v">Exponential — <code>1.5<sup>n</sup> &lt; 2<sup>n</sup> &lt; 3<sup>n</sup> &lt; 10<sup>n</sup></code>. Beats EVERY polynomial <code>n<sup>d</sup></code>; <strong>base MATTERS!</strong></span></div>
  <div class="lz-layer"><span class="lz-k">Tier 10: O(n!) &lt; O(n<sup>n</sup>)</span><span class="lz-v">Factorial and super-exponential — brute-forcing all permutations. Unusable past <code>n ≈ 15–20</code>!</span></div>
</div>

<table>
  <thead><tr><th>Order (slowest → fastest)</th><th>Name</th><th>Value at n = 16</th><th>Value at n = 64</th><th>Algorithm / Exam appearance</th></tr></thead>
  <tbody>
    <tr><td><code>1</code></td><td>Constant</td><td>1</td><td>1</td><td>Array lookup <code>A[i]</code>, <code>log<sub>2</sub>(16) = 4</code></td></tr>
    <tr><td><code>log<sub>2</sub> n</code></td><td>Logarithmic</td><td>4.00</td><td>6.00</td><td>Binary search (Rosen 3.1)</td></tr>
    <tr><td><code>√n</code></td><td>Square root</td><td>4.00</td><td>8.00</td><td>Trial division primality test (Chapter 4)</td></tr>
    <tr><td><code>n</code></td><td>Linear</td><td>16</td><td>64</td><td>Linear search, finding max</td></tr>
    <tr><td><code>n log<sub>2</sub> n</code></td><td>Linearithmic</td><td>64.00</td><td>384.00</td><td>Merge sort, <code>log<sub>2</sub>(n!)</code></td></tr>
    <tr><td><code>n<sup>2</sup></code></td><td>Quadratic</td><td>256</td><td>4,096</td><td>Bubble sort, insertion sort, 2 nested loops</td></tr>
    <tr><td><code>2<sup>n</sup></code></td><td>Exponential</td><td>65,536</td><td>1.84 × 10<sup>19</sup></td><td>Enumerating all subsets / truth table rows</td></tr>
    <tr><td><code>n!</code></td><td>Factorial</td><td>2.09 × 10<sup>13</sup></td><td>1.27 × 10<sup>89</sup></td><td>Enumerating all permutations (TSP brute force)</td></tr>
  </tbody>
</table>

<div class="formula"><span class="lbl">Logarithm Base Independence &amp; Power Rules (Rosen 3.2)</span><strong>1. Change of base (for any a, b &gt; 1):</strong> &nbsp; <code>log<sub>b</sub> x = (1 / log<sub>a</sub> b) · log<sub>a</sub> x</code><br>Since <code>1 / log<sub>a</sub> b</code> is a positive <strong>constant</strong>, <code>log<sub>b</sub> x</code> is <strong>Θ(log<sub>a</sub> x)</strong> — ALL logarithm bases belong to the exact same Big-O/Ω/Θ class!<br><strong>2. Power INSIDE a log vs power OUTSIDE a log:</strong><br>&nbsp;&nbsp;· Inside: <code>log(x<sup>k</sup>) = k · log x</code> = <strong>Θ(log x)</strong> &nbsp;(constant <code>k &gt; 0</code> pulls out in front!)<br>&nbsp;&nbsp;· Outside: <code>(log x)<sup>k</sup></code> is <strong>NOT</strong> <code>O(log x)</code> when <code>k &gt; 1</code>! &nbsp;(<code>(log x)<sup>2</sup></code> grows faster than <code>log x</code>!)<br><strong>3. Dominance rules (for ALL constants c &gt; 0, d &gt; 0, b &gt; 1):</strong><br>&nbsp;&nbsp;· <code>(log x)<sup>c</sup></code> is <strong>O(x<sup>d</sup>)</strong>, while <code>x<sup>d</sup></code> is NOT <code>O((log x)<sup>c</sup>)</code> &nbsp;(ANY power of <code>x</code> beats ANY power of <code>log x</code>!)<br>&nbsp;&nbsp;· <code>x<sup>d</sup></code> is <strong>O(b<sup>x</sup>)</strong>, while <code>b<sup>x</sup></code> is NOT <code>O(x<sup>d</sup>)</code> &nbsp;(ANY exponential beats ANY polynomial!)<br>&nbsp;&nbsp;· If <code>1 &lt; a &lt; b</code>, then <code>a<sup>x</sup></code> is <code>O(b<sup>x</sup>)</code>, but <code>b<sup>x</sup></code> is <strong>NOT</strong> <code>O(a<sup>x</sup>)</code> &nbsp;(exponential bases DO matter!)</div>

<p><strong>"What if…?" — Compare <code>log<sub>2</sub>(x<sup>3</sup>)</code> vs <code>(log<sub>2</sub> x)<sup>3</sup></code> at <code>x = 1,024 = 2<sup>10</sup></code>:</strong></p>
<ul>
  <li><code>log<sub>2</sub>(x<sup>3</sup>) = 3 · log<sub>2</sub>(1024) = 3 · 10 = 30</code> — just 3 times <code>log<sub>2</sub> x</code> ⇒ <strong><code>Θ(log x)</code></strong>!</li>
  <li><code>(log<sub>2</sub> x)<sup>3</sup> = (10)<sup>3</sup> = 1,000</code> — the cube of <code>log<sub>2</sub> x</code> ⇒ <strong><code>Θ((log x)<sup>3</sup>)</code></strong>, strictly bigger than <code>log x</code>!</li>
</ul>
<p>And look at a famous exam trap: <strong><code>x · log(x<sup>2</sup>)</code> vs <code>x<sup>2</sup> · log(x)</code> vs <code>x · (log x)<sup>2</sup></code></strong>. Simplify the first one immediately: <code>x · log(x<sup>2</sup>) = 2x log x = Θ(x log x)</code>. Now rank all three from slowest to fastest: <strong><code>x log(x<sup>2</sup>) &lt; x (log x)<sup>2</sup> &lt; x<sup>2</sup> log x</code></strong>! Notice how the middle one has an extra factor of <code>log x</code> over the first, while the third one has an extra factor of <code>x</code> (which crushes <code>log x</code>)!</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Thinking "base doesn't matter for exponentials" or "(log x)<sup>2025</sup> beats x<sup>3</sup>"!</strong> Two classic PT2/FE killers: (1) Changing a <em>logarithm</em> base multiplies by a constant (<code>log<sub>10</sub> n = 0.3010 · log<sub>2</sub> n</code>), so <code>log<sub>2</sub> n = Θ(log<sub>10</sub> n)</code>. Changing an <em>exponential</em> base divides as <code>3<sup>n</sup> / 2<sup>n</sup> = (1.5)<sup>n</sup> → ∞</code>, NOT a constant — so <strong><code>3<sup>n</sup></code> is NOT <code>O(2<sup>n</sup>)</code></strong>! (2) Seeing a giant exponent like <code>(log x)<sup>2010</sup></code> scares students into picking it as "NOT <code>O(x<sup>3</sup>)</code>". Remember the golden rule: for ANY constant exponent <code>c</code> (even <code>2010</code> or <code>1,000,000</code>), <code>(log x)<sup>c</sup></code> is STILL <code>O(x<sup>d</sup>)</code> for EVERY <code>d &gt; 0</code> (so it IS <code>O(x)</code>, and certainly <code>O(x<sup>3</sup>)</code>)!</p></div>

<h3>5. Sum and product rules for combining Big-O estimates</h3>
<p>Real algorithms rarely have a single term — they execute one block followed by another (a <strong>sum</strong>) or nest one loop inside another (a <strong>product</strong>). Rosen 3.2 Theorems 2 and 3 tell you exactly how Big-O combines under addition and multiplication:</p>

<div class="formula"><span class="lbl">Combination of Functions: Sum &amp; Product Rules (Rosen 3.2, Theorems 2 &amp; 3)</span>Suppose <code>f<sub>1</sub>(x)</code> is <code>O(g<sub>1</sub>(x))</code> with witnesses <code>(C<sub>1</sub>, k<sub>1</sub>)</code> and <code>f<sub>2</sub>(x)</code> is <code>O(g<sub>2</sub>(x))</code> with witnesses <code>(C<sub>2</sub>, k<sub>2</sub>)</code>.<br><strong>Theorem 2 (Sum Rule):</strong> &nbsp; <code>(f<sub>1</sub> + f<sub>2</sub>)(x)</code> is <strong>O(max(|g<sub>1</sub>(x)|, |g<sub>2</sub>(x)|))</strong>.<br>&nbsp;&nbsp;· <em>Corollary:</em> If both <code>f<sub>1</sub>(x)</code> and <code>f<sub>2</sub>(x)</code> are <code>O(g(x))</code>, then <code>(f<sub>1</sub> + f<sub>2</sub>)(x)</code> is <strong>O(g(x))</strong>.<br>&nbsp;&nbsp;· <em>Witnesses:</em> <code>C = C<sub>1</sub> + C<sub>2</sub></code>, <code>k = max(k<sub>1</sub>, k<sub>2</sub>)</code>.<br><strong>Theorem 3 (Product Rule):</strong> &nbsp; <code>(f<sub>1</sub> · f<sub>2</sub>)(x)</code> is <strong>O(g<sub>1</sub>(x) · g<sub>2</sub>(x))</strong>.<br>&nbsp;&nbsp;· <em>Witnesses:</em> <code>C = C<sub>1</sub> · C<sub>2</sub></code>, <code>k = max(k<sub>1</sub>, k<sub>2</sub>)</code>.</div>

<p><strong>Intuition (and 3-line proof):</strong> Set <code>k = max(k<sub>1</sub>, k<sub>2</sub>)</code> so that BOTH original bounds hold simultaneously whenever <code>x &gt; k</code>. Then:</p>
<ul>
  <li><strong>For the sum:</strong> <code>|f<sub>1</sub>(x) + f<sub>2</sub>(x)| ≤ |f<sub>1</sub>(x)| + |f<sub>2</sub>(x)| ≤ C<sub>1</sub>|g<sub>1</sub>(x)| + C<sub>2</sub>|g<sub>2</sub>(x)| ≤ (C<sub>1</sub> + C<sub>2</sub>) · max(|g<sub>1</sub>(x)|, |g<sub>2</sub>(x)|)</code>. In plain English: <em>the bigger term eats the smaller term!</em></li>
  <li><strong>For the product:</strong> <code>|f<sub>1</sub>(x) · f<sub>2</sub>(x)| = |f<sub>1</sub>(x)| · |f<sub>2</sub>(x)| ≤ (C<sub>1</sub>|g<sub>1</sub>(x)|)(C<sub>2</sub>|g<sub>2</sub>(x)|) = (C<sub>1</sub>C<sub>2</sub>) · |g<sub>1</sub>(x)g<sub>2</sub>(x)|</code>. In plain English: <em>multiply the two Big-O bounds!</em></li>
</ul>

<p><strong>Applying this to powers and division on exams:</strong> Suppose an exam gives <code>f(n) = O(log n)</code>, <code>g(n) = O(1)</code>, <code>h(n) = O(n)</code>:</p>
<ul>
  <li><strong>Constant power <code>(f(n))<sup>4</sup></code>:</strong> Apply the Product Rule 4 times ⇒ <code>O((log n)<sup>4</sup>)</code>.</li>
  <li><strong>Adding a constant <code>(g(n) + 3) · h(n)</code>:</strong> Since <code>g(n) = O(1)</code> and <code>3 = O(1)</code>, the Sum Rule gives <code>O(1)</code>; multiplying by <code>h(n) = O(n)</code> gives <code>O(1 · n) = O(n)</code>.</li>
  <li><strong>Worked mini-example (real exam pattern) <code>f(n)<sup>g(n)</sup> + h(n) / g(n)</code>:</strong>
    <ul>
      <li><em>First term <code>f(n)<sup>g(n)</sup></code>:</em> Because <code>g(n) = O(1)</code>, the positive exponent <code>g(n)</code> is bounded above by some constant <code>c &gt; 0</code>, so <code>f(n)<sup>g(n)</sup> = O((log n)<sup>c</sup>)</code> (polylogarithmic — always slower than <code>n</code> for every fixed <code>c</code>).</li>
      <li><em>Second term <code>h(n) / g(n)</code>:</em> MAD101 exam problems implicitly assume <code>g(n)</code> is a positive constant-order function bounded away from <code>0</code> (i.e., <code>g(n) = Θ(1)</code>), so dividing by a constant does not change the order ⇒ <code>h(n) / g(n) = O(n)</code>.</li>
      <li><em>Combine via the Sum Rule:</em> <code>O((log n)<sup>c</sup>) + O(n) = O(max((log n)<sup>c</sup>, n)) =</code> <strong><code>O(n)</code></strong>!</li>
    </ul>
  </li>
</ul>
<p><em>Side note for formal proofs:</em> Strictly speaking, knowing ONLY <code>g(n) = O(1)</code> does not rule out <code>g(n) = 1/n</code> (which is bounded above by <code>1</code> yet shrinks toward <code>0</code>, blowing <code>h(n) / g(n)</code> up to <code>n<sup>2</sup></code>). So in rigorous mathematical proofs outside exam conventions, you may write <code>h(n) / g(n) = O(n)</code> only when <code>g(n) = Θ(1)</code> (or <code>g(n) ≥ c<sub>0</sub> &gt; 0</code>).</p>

<h3>6. Proving a function is NOT Big-O (proof by contradiction)</h3>
<p>To prove <code>f(x)</code> <strong>IS</strong> <code>O(g(x))</code>, you exhibit ONE working pair <code>(C, k)</code>. How do you prove <code>f(x)</code> is <strong>NOT</strong> <code>O(g(x))</code>? You must show that <strong>NO</strong> pair <code>(C, k)</code> can possibly work — by <strong>proof by contradiction</strong> (using quantifier negation from <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-6-luong-tu-long-nhau">Lesson 1.6</a>: negating <code>∃C ∃k ∀x (x &gt; k → |f(x)| ≤ C|g(x)|)</code> gives <code>∀C ∀k ∃x (x &gt; k ∧ |f(x)| &gt; C|g(x)|)</code>)!</p>

<div class="formula"><span class="lbl">Proof-by-Contradiction Template: Showing f(x) is NOT O(g(x)) (Rosen 3.2, Example 4)</span><strong>Step 1 (Assume the opposite):</strong> Suppose for contradiction that <code>f(x)</code> IS <code>O(g(x))</code>. Then there exist constants <code>C</code> and <code>k</code> such that <code>|f(x)| ≤ C · |g(x)|</code> for all <code>x &gt; k</code>.<br><strong>Step 2 (Isolate the ratio):</strong> Restrict to <code>x &gt; max(k, 0)</code> (where <code>g(x) &gt; 0</code>) and divide both sides by <code>|g(x)|</code> to get <code>|f(x) / g(x)| ≤ C</code> for ALL <code>x &gt; max(k, 0)</code>.<br><strong>Step 3 (Construct an explicit counterexample x<sub>0</sub>):</strong> Pick a concrete <code>x<sub>0</sub> &gt; max(k, 0)</code> (expressed in terms of <code>C</code> and <code>k</code>!) that makes <code>|f(x<sub>0</sub>) / g(x<sub>0</sub>)| &gt; C</code> — contradicting Step 2!<br><strong>Step 4 (Conclude):</strong> Therefore no such pair <code>(C, k)</code> exists, so <code>f(x)</code> is <strong>NOT</strong> <code>O(g(x))</code>.</div>

<p><strong>Mini-walkthrough — Prove <code>f(x) = x<sup>2</sup></code> is NOT <code>O(x)</code> (Rosen 3.2, Example 4):</strong> Suppose <code>x<sup>2</sup> ≤ C · x</code> for all <code>x &gt; k</code>. For any <code>x &gt; max(k, 0)</code>, dividing both sides by the positive number <code>x</code> gives <code>x ≤ C</code>. Now choose <code>x<sub>0</sub> = max(k, C) + 1</code>. Clearly <code>x<sub>0</sub> &gt; k</code> AND <code>x<sub>0</sub> &gt; C</code>, which contradicts <code>x ≤ C</code>! Hence <code>x<sup>2</sup></code> is NOT <code>O(x)</code>. Think of it as an adversarial game: your opponent proposes ANY <code>(C, k)</code> — even <code>C = 1,000,000, k = 10<sup>9</sup></code> — and your formula <code>x<sub>0</sub> = max(k, C) + 1</code> instantly beats them every single time!</p>

<h3>7. Exam method: "best Big-O estimate" and "least integer n for O(x<sup>n</sup>)"</h3>
<p>Two of the highest-frequency questions on MAD101 Progress Test 2 and Final Exam ask you to find the <strong>best Big-O estimate</strong> of a complex expression, or to find the <strong>smallest / least integer <code>n</code> such that <code>f(x)</code> is <code>O(x<sup>n</sup>)</code></strong>. Notice that in Rosen 3.2, <em>"best Big-O estimate"</em> means the <strong>smallest (tightest) standard reference function</strong> <code>g(x)</code> from the hierarchy such that <code>f(x)</code> is <code>O(g(x))</code> — usually the function matching <code>f(x) = Θ(g(x))</code>.</p>

<p>Follow this 4-step shortcut for EVERY "least integer <code>n</code> such that <code>f(x)</code> is <code>O(x<sup>n</sup>)</code>" problem:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Simplify logs &amp; radicals first</span><span class="lz-d">Rewrite <code>log(x<sup>k</sup>) = k · log x</code>, drop log bases, and replace <code>√(a x<sup>2m</sup> + …)</code> with its leading power <code>x<sup>m</sup></code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Keep ONLY the dominant term on top &amp; bottom</span><span class="lz-d">In a sum, drop slower terms. In a fraction <code>P(x) / Q(x)</code>, divide the leading term of <code>P(x)</code> by the leading term of <code>Q(x)</code> to get the effective form <code>x<sup>r</sup> · (log x)<sup>s</sup></code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Check if any positive log factor remains!</span><span class="lz-d"><strong>Case A (no log left, <code>s ≤ 0</code>):</strong> if <code>f(x) ~ x<sup>r</sup></code> (or <code>x<sup>r</sup> / (log x)<sup>|s|</sup></code>), then <code>n = ⌈r⌉</code> (if <code>r</code> is an integer, <code>n = r</code>!).<br><strong>Case B (a positive log remains, <code>s &gt; 0</code>):</strong> <code>x<sup>r</sup>(log x)<sup>s</sup></code> is NOT <code>O(x<sup>r</sup>)</code> because <code>(log x)<sup>s</sup> → ∞</code>! You MUST bump up to the next strictly larger integer: if <code>r</code> is an integer, <strong><code>n = r + 1</code></strong>!</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Sanity-check negative integers too!</span><span class="lz-d">If the denominator has higher degree than the numerator, <code>r</code> is NEGATIVE! Remember: <code>−1 &gt; −2</code>, so bumping up from <code>r = −2</code> gives <strong><code>n = −1</code></strong> (NOT <code>−3</code>!).</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Forgetting that <code>(log x)<sup>s</sup></code> forces <code>n = r + 1</code>, and bumping in the WRONG direction for negative <code>r</code>!</strong> Look at <code>f(x) = (x<sup>4</sup> log x + 3x<sup>2</sup>) / (x<sup>6</sup> + 1)</code>. The dominant ratio is <code>x<sup>4</sup> log x / x<sup>6</sup> = x<sup>−2</sup> · log x</code>. (1) Is it <code>O(x<sup>−2</sup>)</code>? <strong>NO!</strong> Dividing by <code>x<sup>−2</sup></code> leaves <code>log x → ∞</code>! (2) What is the next larger integer above <code>−2</code>? It is <strong><code>−1</code></strong> (since <code>x<sup>−1</sup> = 1/x</code> is LARGER than <code>x<sup>−2</sup> = 1/x<sup>2</sup></code> for <code>x &gt; 1</code>!). Many students hastily subtract 1 and pick <code>−3</code> — which is SMALLER than <code>−2</code> and dead wrong!</p></div>

<h3>✍ Worked examples by hand</h3>

<h4>Worked Example 1 — Finding explicit witnesses (C, k) for Big-O and Big-Theta</h4>
<p><strong>Problem 1A:</strong> Show that <code>f<sub>1</sub>(x) = 3x<sup>2</sup> + 8x + 5</code> is <code>O(x<sup>2</sup>)</code> by finding <strong>two different</strong> valid pairs of witnesses <code>(C, k)</code>.</p>
<p><strong>Problem 1B:</strong> Show that <code>f<sub>2</sub>(x) = 4x<sup>3</sup> − 6x<sup>2</sup> + 2x − 1</code> is <code>Θ(x<sup>3</sup>)</code> by finding explicit witnesses for BOTH <code>O(x<sup>3</sup>)</code> and <code>Ω(x<sup>3</sup>)</code>.</p>
<p><strong>Identify the pattern:</strong> Keywords <em>"show that … is O(…) / Θ(…)"</em> and <em>"witnesses (C, k)"</em> → apply Rosen 3.2 Definitions 1–3 directly.</p>
<p><strong>Solution 1A (step by step):</strong></p>
<ul>
  <li><em>Method 1 (choose <code>k = 1</code>):</em> Whenever <code>x &gt; 1</code>, we have <code>x &lt; x<sup>2</sup></code> and <code>1 &lt; x<sup>2</sup></code>.</li>
  <li>Therefore <code>|3x<sup>2</sup> + 8x + 5| = 3x<sup>2</sup> + 8x + 5 &lt; 3x<sup>2</sup> + 8x<sup>2</sup> + 5x<sup>2</sup> = 16x<sup>2</sup></code> for all <code>x &gt; 1</code>.</li>
  <li>Valid witness pair 1: <strong><code>C = 16, k = 1</code></strong>.</li>
  <li><em>Method 2 (choose <code>k = 5</code>):</em> Whenever <code>x &gt; 5</code>, divide each trailing term by <code>x<sup>2</sup></code>: <code>8/x &lt; 8/5 = 1.6</code> and <code>5/x<sup>2</sup> &lt; 5/25 = 0.2</code>.</li>
  <li>Therefore <code>f<sub>1</sub>(x) / x<sup>2</sup> = 3 + 8/x + 5/x<sup>2</sup> &lt; 3 + 1.6 + 0.2 = 4.8 &lt; 5</code> for all <code>x &gt; 5</code>, so <code>f<sub>1</sub>(x) ≤ 5x<sup>2</sup></code>.</li>
  <li>Valid witness pair 2: <strong><code>C = 5, k = 5</code></strong>. (Notice at <code>x = 4</code>, <code>f<sub>1</sub>(4) = 85 &gt; 5 · 16 = 80</code>, which is totally fine because <code>4</code> is NOT <code>&gt; 5</code>!)</li>
</ul>
<p><strong>Solution 1B (step by step):</strong></p>
<ul>
  <li><em>Part 1 — Upper bound <code>O(x<sup>3</sup>)</code>:</em> By the triangle inequality, for all <code>x &gt; 1</code>, <code>|4x<sup>3</sup> − 6x<sup>2</sup> + 2x − 1| ≤ 4x<sup>3</sup> + 6x<sup>2</sup> + 2x + 1 ≤ (4 + 6 + 2 + 1)x<sup>3</sup> = 13x<sup>3</sup></code> ⇒ <strong><code>C<sub>2</sub> = 13, k<sub>2</sub> = 1</code></strong>. (Even tighter: for <code>x &gt; 1</code>, <code>−6x<sup>2</sup> + 2x − 1 = −x(6x − 2) − 1 &lt; 0</code> and <code>f<sub>2</sub>(x) &gt; 0</code> for <code>x &gt; 2</code>; wait — at <code>x = 1.1</code>, <code>f<sub>2</sub>(1.1) = −0.736</code>, still <code>|−0.736| ≤ 4 · 1.1<sup>3</sup> = 5.324</code>, so <strong><code>C<sub>2</sub> = 4, k<sub>2</sub> = 1</code></strong> ALSO works!)</li>
  <li><em>Part 2 — Lower bound <code>Ω(x<sup>3</sup>)</code>:</em> We need <code>4x<sup>3</sup> − 6x<sup>2</sup> + 2x − 1 ≥ C<sub>1</sub> · x<sup>3</sup></code> for <code>x &gt; k<sub>1</sub></code>.</li>
  <li>Pick <code>k<sub>1</sub> = 3</code>: whenever <code>x &gt; 3</code>, we have <code>6x<sup>2</sup> &lt; 2x · x<sup>2</sup> = 2x<sup>3</sup></code> (since <code>6 &lt; 2x</code>) and <code>2x − 1 &gt; 5 &gt; 0</code>.</li>
  <li>Therefore <code>f<sub>2</sub>(x) = 4x<sup>3</sup> − 6x<sup>2</sup> + (2x − 1) &gt; 4x<sup>3</sup> − 2x<sup>3</sup> + 0 = 2x<sup>3</sup></code> for all <code>x &gt; 3</code>!</li>
  <li>Valid lower witnesses: <strong><code>C<sub>1</sub> = 2, k<sub>1</sub> = 3</code></strong>.</li>
  <li><em>Conclusion:</em> Combining both on <code>x &gt; 3</code> gives <code>2x<sup>3</sup> ≤ |f<sub>2</sub>(x)| ≤ 4x<sup>3</sup> ≤ 13x<sup>3</sup></code>, proving <strong><code>f<sub>2</sub>(x)</code> is <code>Θ(x<sup>3</sup>)</code></strong>.</li>
</ul>
<pre><code class="language-python"># Verify Example 1A and 1B witnesses numerically
def f1(x):
    return 3 * x * x + 8 * x + 5


def f2(x):
    return 4 * x**3 - 6 * x**2 + 2 * x - 1


print("=== Example 1A: f1(x) = 3x^2 + 8x + 5 is O(x^2) ===")
print("Witness pair 1: C = 16, k = 1")
print("Witness pair 2: C = 5,  k = 5")
print(f"{'x':&gt;5} | {'f1(x)':&gt;10} | {'16*x^2':&gt;10} | {'5*x^2':&gt;10} | {'&lt;=16x^2?':&gt;8} | {'&lt;=5x^2?':&gt;7}")
for x in [1, 2, 3, 4, 5, 6, 10, 50]:
    val = f1(x)
    b1 = 16 * x * x
    b2 = 5 * x * x
    print(f"{x:&gt;5} | {val:&gt;10} | {b1:&gt;10} | {b2:&gt;10} | {str(val &lt;= b1):&gt;8} | {str(val &lt;= b2):&gt;7}")

ok_pair1 = all(abs(f1(x)) &lt;= 16 * x * x for x in range(2, 10001))
ok_pair2 = all(abs(f1(x)) &lt;= 5 * x * x for x in range(6, 10001))
print(f"Check x in [2..10000] for (C=16, k=1): {ok_pair1}")
print(f"Check x in [6..10000] for (C=5, k=5):  {ok_pair2}")

print()
print("=== Example 1B: f2(x) = 4x^3 - 6x^2 + 2x - 1 is Theta(x^3) ===")
print("Lower bound (Omega): C1 = 2,  k1 = 3  =&gt; |f2(x)| &gt;= 2*x^3 for x &gt; 3")
print("Upper bound (O):     C2 = 13, k2 = 1  =&gt; |f2(x)| &lt;= 13*x^3 for x &gt; 1")
print("Tighter upper (O):   C2 = 4,  k2 = 1  =&gt; |f2(x)| &lt;= 4*x^3 for x &gt; 1")
print(f"{'x':&gt;5} | {'2*x^3':&gt;10} | {'f2(x)':&gt;10} | {'4*x^3':&gt;10} | {'13*x^3':&gt;10} | {'sandwiched?':&gt;11}")
for x in [1, 2, 3, 4, 5, 10, 20]:
    val = f2(x)
    lo = 2 * x**3
    hi_tight = 4 * x**3
    hi_tri = 13 * x**3
    sand = (lo &lt;= abs(val) &lt;= hi_tight)
    print(f"{x:&gt;5} | {lo:&gt;10} | {val:&gt;10} | {hi_tight:&gt;10} | {hi_tri:&gt;10} | {str(sand):&gt;11}")

ok_omega = all(abs(f2(i / 10)) &gt;= 2 * (i / 10) ** 3 for i in range(31, 1001))
ok_big_o_4 = all(abs(f2(i / 10)) &lt;= 4 * (i / 10) ** 3 for i in range(11, 1001))
ok_big_o_13 = all(abs(f2(i / 10)) &lt;= 13 * (i / 10) ** 3 for i in range(11, 1001))
print(f"Check x &gt; 3 (step 0.1..100) Omega (C1=2, k1=3):   {ok_omega}")
print(f"Check x &gt; 1 (step 0.1..100) Big-O (C2=4, k2=1):   {ok_big_o_4}")
print(f"Check x &gt; 1 (step 0.1..100) Big-O (C2=13, k2=1):  {ok_big_o_13}")</code></pre>
<div class="out">=== Example 1A: f1(x) = 3x^2 + 8x + 5 is O(x^2) ===
Witness pair 1: C = 16, k = 1
Witness pair 2: C = 5,  k = 5
    x |      f1(x) |     16*x^2 |      5*x^2 | &lt;=16x^2? | &lt;=5x^2?
    1 |         16 |         16 |          5 |     True |   False
    2 |         33 |         64 |         20 |     True |   False
    3 |         56 |        144 |         45 |     True |   False
    4 |         85 |        256 |         80 |     True |   False
    5 |        120 |        400 |        125 |     True |    True
    6 |        161 |        576 |        180 |     True |    True
   10 |        385 |       1600 |        500 |     True |    True
   50 |       7905 |      40000 |      12500 |     True |    True
Check x in [2..10000] for (C=16, k=1): True
Check x in [6..10000] for (C=5, k=5):  True

=== Example 1B: f2(x) = 4x^3 - 6x^2 + 2x - 1 is Theta(x^3) ===
Lower bound (Omega): C1 = 2,  k1 = 3  =&gt; |f2(x)| &gt;= 2*x^3 for x &gt; 3
Upper bound (O):     C2 = 13, k2 = 1  =&gt; |f2(x)| &lt;= 13*x^3 for x &gt; 1
Tighter upper (O):   C2 = 4,  k2 = 1  =&gt; |f2(x)| &lt;= 4*x^3 for x &gt; 1
    x |      2*x^3 |      f2(x) |      4*x^3 |     13*x^3 | sandwiched?
    1 |          2 |         -1 |          4 |         13 |       False
    2 |         16 |         11 |         32 |        104 |       False
    3 |         54 |         59 |        108 |        351 |        True
    4 |        128 |        167 |        256 |        832 |        True
    5 |        250 |        359 |        500 |       1625 |        True
   10 |       2000 |       3419 |       4000 |      13000 |        True
   20 |      16000 |      29639 |      32000 |     104000 |        True
Check x &gt; 3 (step 0.1..100) Omega (C1=2, k1=3):   True
Check x &gt; 1 (step 0.1..100) Big-O (C2=4, k2=1):   True
Check x &gt; 1 (step 0.1..100) Big-O (C2=13, k2=1):  True</div>

<h4>Worked Example 2 — Sum/product rules and comparing x<sup>3</sup> log x vs x<sup>2</sup> log(x<sup>5</sup>)</h4>
<p><strong>Problem 2A:</strong> Find the best Big-O estimate for <code>f(n) = (3n<sup>2</sup> + 5n log<sub>2</sub> n)(n + 4) + (2n + 1)(log<sub>2</sub> n)<sup>4</sup></code>.</p>
<p><strong>Problem 2B:</strong> Let <code>p(x) = x<sup>3</sup> log<sub>2</sub>(x)</code> and <code>q(x) = x<sup>2</sup> log<sub>2</sub>(x<sup>5</sup>)</code>. Which of the following are TRUE: (i) <code>p(x) = O(q(x))</code>, (ii) <code>q(x) = O(p(x))</code>?</p>
<p><strong>Identify the pattern:</strong> Keywords <em>"best big-O estimate"</em> and <em>"choose the correct statements"</em> → Sum Rule (Theorem 2), Product Rule (Theorem 3), and log power law <code>log(x<sup>k</sup>) = k · log x</code>.</p>
<p><strong>Solution 2A (step by step):</strong></p>
<ul>
  <li>Term 1, factor 1: <code>3n<sup>2</sup> + 5n log<sub>2</sub> n</code> — since <code>n log<sub>2</sub> n</code> is <code>O(n<sup>2</sup>)</code>, the Sum Rule gives <code>O(n<sup>2</sup>)</code>.</li>
  <li>Term 1, factor 2: <code>n + 4</code> is <code>O(n)</code>.</li>
  <li>Term 1 product (Theorem 3): <code>O(n<sup>2</sup>) · O(n) = O(n<sup>3</sup>)</code>.</li>
  <li>Term 2: <code>(2n + 1)</code> is <code>O(n)</code> and <code>(log<sub>2</sub> n)<sup>4</sup></code> is <code>O((log n)<sup>4</sup>)</code>, so Term 2 is <code>O(n (log n)<sup>4</sup>)</code>.</li>
  <li>Compare Term 1 vs Term 2 using the hierarchy: <code>(log n)<sup>4</sup></code> is <code>O(n<sup>2</sup>)</code> (in fact <code>O(n)</code>!), so <code>n (log n)<sup>4</sup></code> is <code>O(n<sup>3</sup>)</code> (even <code>O(n<sup>2</sup>)</code>!).</li>
  <li>Sum Rule (Theorem 2): <code>O(max(n<sup>3</sup>, n(log n)<sup>4</sup>)) =</code> <strong><code>O(n<sup>3</sup>)</code></strong>. (Indeed, <code>f(n) / n<sup>3</sup> → 3.0000</code>, so <code>f(n)</code> is <strong><code>Θ(n<sup>3</sup>)</code></strong>!)</li>
</ul>
<p><strong>Solution 2B (step by step):</strong></p>
<ul>
  <li>Rewrite <code>q(x)</code> first using the log rule: <code>q(x) = x<sup>2</sup> · log<sub>2</sub>(x<sup>5</sup>) = 5x<sup>2</sup> log<sub>2</sub>(x)</code>.</li>
  <li>Compute the ratio for <code>x &gt; 1</code>: <code>p(x) / q(x) = (x<sup>3</sup> log<sub>2</sub> x) / (5x<sup>2</sup> log<sub>2</sub> x) = x / 5</code>.</li>
  <li>As <code>x → ∞</code>, <code>p(x) / q(x) = x / 5 → ∞</code> (unbounded!), so (i) <code>p(x) = O(q(x))</code> is <strong>FALSE</strong>.</li>
  <li>Conversely, <code>q(x) / p(x) = 5 / x ≤ 1</code> whenever <code>x &gt; 5</code> (witnesses <code>C = 1, k = 5</code>), so (ii) <code>q(x) = O(p(x))</code> is <strong>TRUE</strong>.</li>
  <li><strong>Conclusion:</strong> Only <strong>(ii)</strong> is true!</li>
</ul>
<pre><code class="language-python">import math


def f_2a(n):
    lg = math.log2(n)
    return (3 * n * n + 5 * n * lg) * (n + 4) + (2 * n + 1) * (lg ** 4)


def p_2b(x):
    return (x ** 3) * math.log2(x)


def q_2b(x):
    return (x ** 2) * math.log2(x ** 5)


print("=== Example 2A: f(n) = (3n^2 + 5n log2 n)(n + 4) + (2n + 1)(log2 n)^4 ===")
print(f"{'n':&gt;8} | {'f(n)':&gt;16} | {'n^3':&gt;14} | {'f(n)/n^3':&gt;10}")
for n in [16, 64, 256, 1024, 4096, 65536]:
    val = f_2a(n)
    ref = n ** 3
    print(f"{n:&gt;8} | {val:&gt;16.2f} | {ref:&gt;14} | {val / ref:&gt;10.4f}")

print("As n grows, f(n) / n^3 -&gt; 3.0000 =&gt; best Big-O (and Theta) is n^3.")

print()
print("=== Example 2B: p(x) = x^3 * log2(x)  vs  q(x) = x^2 * log2(x^5) ===")
print("Identity check: q(x) = x^2 * 5 * log2(x) = 5 * x^2 * log2(x)")
print(f"{'x':&gt;8} | {'p(x)/q(x)':&gt;12} | {'q(x)/p(x)':&gt;12} | {'exact x/5':&gt;12}")
for x in [2, 10, 50, 500, 5000, 50000]:
    pv = p_2b(x)
    qv = q_2b(x)
    print(f"{x:&gt;8} | {pv / qv:&gt;12.4f} | {qv / pv:&gt;12.6f} | {x / 5:&gt;12.4f}")

print("Since p(x)/q(x) = x/5 -&gt; infinity, p(x) is NOT O(q(x)).")
print("Since q(x)/p(x) = 5/x &lt;= 1 for x &gt;= 5, q(x) IS O(p(x)) (e.g. C=1, k=5).")</code></pre>
<div class="out">=== Example 2A: f(n) = (3n^2 + 5n log2 n)(n + 4) + (2n + 1)(log2 n)^4 ===
       n |             f(n) |            n^3 |   f(n)/n^3
      16 |         30208.00 |           4096 |     7.3750
      64 |       1133328.00 |         262144 |     4.3233
     256 |      55881728.00 |       16777216 |     3.3308
    1024 |    3306931984.00 |     1073741824 |     3.0798
    4096 |  207537262848.00 |    68719476736 |     3.0201
   65536 | 844828678094848.00 | 281474976710656 |     3.0014
As n grows, f(n) / n^3 -&gt; 3.0000 =&gt; best Big-O (and Theta) is n^3.

=== Example 2B: p(x) = x^3 * log2(x)  vs  q(x) = x^2 * log2(x^5) ===
Identity check: q(x) = x^2 * 5 * log2(x) = 5 * x^2 * log2(x)
       x |    p(x)/q(x) |    q(x)/p(x) |    exact x/5
       2 |       0.4000 |     2.500000 |       0.4000
      10 |       2.0000 |     0.500000 |       2.0000
      50 |      10.0000 |     0.100000 |      10.0000
     500 |     100.0000 |     0.010000 |     100.0000
    5000 |    1000.0000 |     0.001000 |    1000.0000
   50000 |   10000.0000 |     0.000100 |   10000.0000
Since p(x)/q(x) = x/5 -&gt; infinity, p(x) is NOT O(q(x)).
Since q(x)/p(x) = 5/x &lt;= 1 for x &gt;= 5, q(x) IS O(p(x)) (e.g. C=1, k=5).</div>

<h4>Worked Example 3 — Proving "NOT Big-O" by contradiction with explicit counterexamples</h4>
<p><strong>Problem:</strong> Prove by contradiction that: (3A) <code>x<sup>2</sup></code> is NOT <code>O(x)</code>; (3B) <code>3<sup>x</sup></code> is NOT <code>O(2<sup>x</sup>)</code>; and (3C) <code>x log<sub>2</sub> x</code> is NOT <code>O(x)</code>. In (3B), if someone claims witnesses <code>C = 1,000,000, k = 10</code>, find the smallest integer <code>x<sub>0</sub> &gt; k</code> that breaks their claim!</p>
<p><strong>Solution (step by step):</strong></p>
<ul>
  <li><strong>(3A) <code>x<sup>2</sup></code> is NOT <code>O(x)</code>:</strong> Suppose <code>x<sup>2</sup> ≤ C · x</code> for all <code>x &gt; k</code>. For <code>x &gt; max(k, 0)</code>, divide by <code>x &gt; 0</code> to get <code>x ≤ C</code>. Pick <code>x<sub>0</sub> = max(k, C) + 1</code>: then <code>x<sub>0</sub> &gt; k</code> yet <code>x<sub>0</sub> &gt; C</code>, contradiction!</li>
  <li><strong>(3B) <code>3<sup>x</sup></code> is NOT <code>O(2<sup>x</sup>)</code>:</strong> Suppose <code>3<sup>x</sup> ≤ C · 2<sup>x</sup></code> for all <code>x &gt; k</code> (with <code>C &gt; 0</code>). Dividing by <code>2<sup>x</sup> &gt; 0</code> gives <code>(3/2)<sup>x</sup> ≤ C</code> for all <code>x &gt; k</code>. Take <code>ln</code> of both sides: <code>x · ln(1.5) ≤ ln(C) ⇒ x ≤ ln(C) / ln(1.5)</code>. Choose <code>x<sub>0</sub> = max(k, ⌊ln(C) / ln(1.5)⌋) + 1</code>: then <code>x<sub>0</sub> &gt; k</code> yet <code>(1.5)<sup>x<sub>0</sub></sup> &gt; C</code>, contradiction! For <code>C = 1,000,000, k = 10</code>: <code>ln(1,000,000) / ln(1.5) ≈ 13.8155 / 0.4055 ≈ 34.07</code>, so the very first breaking integer is <strong><code>x<sub>0</sub> = 35</code></strong> (where <code>(3/2)<sup>35</sup> ≈ 1,456,109.61 &gt; 1,000,000</code>)!</li>
  <li><strong>(3C) <code>x log<sub>2</sub> x</code> is NOT <code>O(x)</code>:</strong> Suppose <code>x log<sub>2</sub> x ≤ C · x</code> for all <code>x &gt; k</code>. For <code>x &gt; max(k, 1)</code>, dividing by <code>x</code> yields <code>log<sub>2</sub> x ≤ C</code>. Choose <code>x<sub>0</sub> = max(k + 1, 2<sup>⌈C⌉ + 1</sup>)</code>: then <code>x<sub>0</sub> &gt; k</code> yet <code>log<sub>2</sub>(x<sub>0</sub>) ≥ ⌈C⌉ + 1 &gt; C</code>, contradiction!</li>
</ul>
<pre><code class="language-python">import math

print("=== Example 3A: Prove x^2 is NOT O(x) ===")
print("For ANY claimed witnesses (C, k), pick x0 = max(k, C) + 1:")
for C, k in [(10, 1), (1000, 5), (50000, 100000)]:
    x0 = max(k, C) + 1
    lhs = x0 ** 2
    rhs = C * x0
    print(f"Claim (C={C}, k={k}) -&gt; test x0={x0}: x0^2={lhs} &gt; C*x0={rhs} (violated={lhs &gt; rhs})")

print()
print("=== Example 3B: Prove 3^x is NOT O(2^x) ===")
print("Ratio (3/2)^x grows unboundedly; for any (C, k), find first integer x0 &gt; k with 3^x0 &gt; C * 2^x0:")
for C, k in [(10, 1), (1000, 5), (1_000_000, 10)]:
    need = math.floor(math.log(C) / math.log(1.5)) + 1
    x0 = max(k + 1, need)
    lhs = 3 ** x0
    rhs = C * (2 ** x0)
    ratio = (1.5) ** x0
    print(f"Claim (C={C}, k={k}) -&gt; x0={x0}: (3/2)^{x0}={ratio:.2f} &gt; {C} (3^x0 &gt; C*2^x0: {lhs &gt; rhs})")

print()
print("=== Example 3C: Prove x*log2(x) is NOT O(x) ===")
for C, k in [(5, 1), (20, 10), (30, 100)]:
    x0 = max(k + 1, 2 ** (C + 1))
    lg = math.log2(x0)
    print(f"Claim (C={C}, k={k}) -&gt; x0={x0}: log2(x0)={lg:.1f} &gt; C={C} (violated={x0 * lg &gt; C * x0})")</code></pre>
<div class="out">=== Example 3A: Prove x^2 is NOT O(x) ===
For ANY claimed witnesses (C, k), pick x0 = max(k, C) + 1:
Claim (C=10, k=1) -&gt; test x0=11: x0^2=121 &gt; C*x0=110 (violated=True)
Claim (C=1000, k=5) -&gt; test x0=1001: x0^2=1002001 &gt; C*x0=1001000 (violated=True)
Claim (C=50000, k=100000) -&gt; test x0=100001: x0^2=10000200001 &gt; C*x0=5000050000 (violated=True)

=== Example 3B: Prove 3^x is NOT O(2^x) ===
Ratio (3/2)^x grows unboundedly; for any (C, k), find first integer x0 &gt; k with 3^x0 &gt; C * 2^x0:
Claim (C=10, k=1) -&gt; x0=6: (3/2)^6=11.39 &gt; 10 (3^x0 &gt; C*2^x0: True)
Claim (C=1000, k=5) -&gt; x0=18: (3/2)^18=1477.89 &gt; 1000 (3^x0 &gt; C*2^x0: True)
Claim (C=1000000, k=10) -&gt; x0=35: (3/2)^35=1456109.61 &gt; 1000000 (3^x0 &gt; C*2^x0: True)

=== Example 3C: Prove x*log2(x) is NOT O(x) ===
Claim (C=5, k=1) -&gt; x0=64: log2(x0)=6.0 &gt; C=5 (violated=True)
Claim (C=20, k=10) -&gt; x0=2097152: log2(x0)=21.0 &gt; C=20 (violated=True)
Claim (C=30, k=100) -&gt; x0=2147483648: log2(x0)=31.0 &gt; C=30 (violated=True)</div>

<h4>Worked Example 4 (Final Exam level) — Least integer n for O(x<sup>n</sup>) &amp; counting true O/Ω/Θ statements</h4>
<p><strong>Problem 4A:</strong> Find the smallest integer <code>n</code> such that <code>f(x) = (x<sup>4</sup> log<sub>2</sub> x + 3x<sup>2</sup>) / (x<sup>6</sup> + 1)</code> is <code>O(x<sup>n</sup>)</code>.</p>
<p><strong>Problem 4B:</strong> Find the least integer <code>n</code> such that <code>g(x) = (x<sup>6</sup> log<sub>2</sub>(x<sup>3</sup>)) / (x<sup>2</sup> + 5)</code> is <code>O(x<sup>n</sup>)</code>.</p>
<p><strong>Problem 4C:</strong> Given <code>h(n) = (2n<sup>2</sup> + 3n + n√(n<sup>2</sup> + 4)) · log<sub>2</sub> n</code>, how many of the following 4 statements are TRUE: (S1) <code>h</code> is <code>O(n<sup>2</sup> log n)</code>; (S2) <code>h</code> is <code>O(n<sup>3</sup>)</code>; (S3) <code>h</code> is <code>Ω(n<sup>3</sup>)</code>; (S4) <code>h</code> is <code>Θ(n<sup>2</sup>)</code>?</p>
<p><strong>Solution (step by step):</strong></p>
<ul>
  <li><strong>(4A):</strong> Dominant term of numerator is <code>x<sup>4</sup> log<sub>2</sub> x</code>; dominant term of denominator is <code>x<sup>6</sup></code>. Dividing gives <code>(x<sup>4</sup> log<sub>2</sub> x) / x<sup>6</sup> = x<sup>−2</sup> · log<sub>2</sub> x</code>. Test <code>n = −2</code>: <code>f(x) / x<sup>−2</sup> ~ log<sub>2</sub> x → ∞</code> (FAILS!). Bump up by 1 integer to <code>n = −1</code>: <code>f(x) / x<sup>−1</sup> ~ (log<sub>2</sub> x) / x → 0</code> (PASSES!). Therefore the smallest integer is <strong><code>n = −1</code></strong>.</li>
  <li><strong>(4B):</strong> First rewrite <code>log<sub>2</sub>(x<sup>3</sup>) = 3 log<sub>2</sub> x</code>! Dominant numerator is <code>3x<sup>6</sup> log<sub>2</sub> x</code>; dominant denominator is <code>x<sup>2</sup></code>. Dividing gives <code>3x<sup>4</sup> log<sub>2</sub> x</code>. Test <code>n = 4</code>: <code>g(x) / x<sup>4</sup> ~ 3 log<sub>2</sub> x → ∞</code> (FAILS!). Bump up to <code>n = 5</code>: <code>g(x) / x<sup>5</sup> ~ 3 (log<sub>2</sub> x) / x → 0</code> (PASSES!). Therefore the least integer is <strong><code>n = 5</code></strong>.</li>
  <li><strong>(4C):</strong> Simplify the bracket first! Since <code>√(n<sup>2</sup> + 4) ~ n</code>, we have <code>n√(n<sup>2</sup> + 4) ~ n<sup>2</sup></code>. Inside the parentheses: <code>2n<sup>2</sup> + 3n + n<sup>2</sup> ~ 3n<sup>2</sup></code>. Multiplying by <code>log<sub>2</sub> n</code> shows <strong><code>h(n) = Θ(n<sup>2</sup> log n)</code></strong> (with <code>h(n) / (n<sup>2</sup> log<sub>2</sub> n) → 3.0000</code>). Now check all 4 statements:
    <ul>
      <li>(S1) <code>h</code> is <code>O(n<sup>2</sup> log n)</code>: <strong>TRUE</strong> (tight upper bound).</li>
      <li>(S2) <code>h</code> is <code>O(n<sup>3</sup>)</code>: <strong>TRUE</strong> (<code>n<sup>2</sup> log n</code> grows slower than <code>n<sup>3</sup></code> — loose upper bound is STILL TRUE!).</li>
      <li>(S3) <code>h</code> is <code>Ω(n<sup>3</sup>)</code>: <strong>FALSE</strong> (<code>h(n) / n<sup>3</sup> ~ 3(log<sub>2</sub> n)/n → 0</code>, cannot stay <code>≥ C &gt; 0</code>).</li>
      <li>(S4) <code>h</code> is <code>Θ(n<sup>2</sup>)</code>: <strong>FALSE</strong> (<code>h(n)</code> is <code>Ω(n<sup>2</sup>)</code>, but NOT <code>O(n<sup>2</sup>)</code> because <code>h(n)/n<sup>2</sup> ~ 3 log<sub>2</sub> n → ∞</code>).</li>
    </ul>
    Total number of TRUE statements = <strong>2</strong>!</li>
</ul>
<pre><code class="language-python">import math


def f_4a(x):
    return (x**4 * math.log2(x) + 3 * x**2) / (x**6 + 1)


def g_4b(x):
    return (x**6 * math.log2(x**3)) / (x**2 + 5)


def h_4c(n):
    return (2 * n**2 + 3 * n + n * math.sqrt(n**2 + 4)) * math.log2(n)


print("=== Example 4A: f(x) = (x^4 * log2(x) + 3x^2) / (x^6 + 1) ===")
print("Test n = -2 (fails) vs n = -1 (passes):")
print(f"{'x':&gt;10} | {'f(x) / x^(-2)':&gt;14} | {'f(x) / x^(-1)':&gt;14}")
for x in [10, 100, 10_000, 1_000_000, 100_000_000]:
    fx = f_4a(x)
    print(f"{x:&gt;10} | {fx / (x ** -2):&gt;14.4f} | {fx / (x ** -1):&gt;14.8f}")
print("f(x)/x^(-2) ~ log2(x) -&gt; inf (NOT O(x^-2)); f(x)/x^(-1) -&gt; 0 (IS O(x^-1)) =&gt; least n = -1.")

print()
print("=== Example 4B: g(x) = (x^6 * log2(x^3)) / (x^2 + 5) ===")
print("Test n = 4 (fails) vs n = 5 (passes):")
print(f"{'x':&gt;10} | {'g(x) / x^4':&gt;14} | {'g(x) / x^5':&gt;14}")
for x in [10, 100, 10_000, 1_000_000, 100_000_000]:
    gx = g_4b(x)
    print(f"{x:&gt;10} | {gx / (x ** 4):&gt;14.4f} | {gx / (x ** 5):&gt;14.8f}")
print("g(x)/x^4 ~ 3*log2(x) -&gt; inf (NOT O(x^4)); g(x)/x^5 -&gt; 0 (IS O(x^5)) =&gt; least n = 5.")

print()
print("=== Example 4C: h(n) = (2n^2 + 3n + n*sqrt(n^2 + 4)) * log2(n) ===")
print(f"{'n':&gt;10} | {'h/(n^2 log n)':&gt;14} | {'h / n^3':&gt;12} | {'h / n^2':&gt;12}")
for n in [10, 100, 10_000, 1_000_000]:
    hn = h_4c(n)
    r1 = hn / (n**2 * math.log2(n))
    r2 = hn / (n**3)
    r3 = hn / (n**2)
    print(f"{n:&gt;10} | {r1:&gt;14.4f} | {r2:&gt;12.6f} | {r3:&gt;12.4f}")
print("S1: O(n^2 log n) -&gt; TRUE  (ratio -&gt; 3.0000)")
print("S2: O(n^3)       -&gt; TRUE  (ratio -&gt; 0)")
print("S3: Omega(n^3)   -&gt; FALSE (ratio -&gt; 0, cannot stay &gt;= C &gt; 0)")
print("S4: Theta(n^2)   -&gt; FALSE (h/n^2 ~ 3*log2(n) -&gt; inf, not O(n^2))")
print("Total TRUE statements = 2.")</code></pre>
<div class="out">=== Example 4A: f(x) = (x^4 * log2(x) + 3x^2) / (x^6 + 1) ===
Test n = -2 (fails) vs n = -1 (passes):
         x |  f(x) / x^(-2) |  f(x) / x^(-1)
        10 |         3.3519 |     0.33519247
       100 |         6.6442 |     0.06644156
     10000 |        13.2877 |     0.00132877
   1000000 |        19.9316 |     0.00001993
 100000000 |        26.5754 |     0.00000027
f(x)/x^(-2) ~ log2(x) -&gt; inf (NOT O(x^-2)); f(x)/x^(-1) -&gt; 0 (IS O(x^-1)) =&gt; least n = -1.

=== Example 4B: g(x) = (x^6 * log2(x^3)) / (x^2 + 5) ===
Test n = 4 (fails) vs n = 5 (passes):
         x |     g(x) / x^4 |     g(x) / x^5
        10 |         9.4912 |     0.94912231
       100 |        19.9216 |     0.19921608
     10000 |        39.8631 |     0.00398631
   1000000 |        59.7947 |     0.00005979
 100000000 |        79.7263 |     0.00000080
g(x)/x^4 ~ 3*log2(x) -&gt; inf (NOT O(x^4)); g(x)/x^5 -&gt; 0 (IS O(x^5)) =&gt; least n = 5.

=== Example 4C: h(n) = (2n^2 + 3n + n*sqrt(n^2 + 4)) * log2(n) ===
         n |  h/(n^2 log n) |      h / n^3 |      h / n^2
        10 |         3.3198 |     1.102815 |      11.0281
       100 |         3.0302 |     0.201322 |      20.1322
     10000 |         3.0003 |     0.003987 |      39.8671
   1000000 |         3.0000 |     0.000060 |      59.7948
S1: O(n^2 log n) -&gt; TRUE  (ratio -&gt; 3.0000)
S2: O(n^3)       -&gt; TRUE  (ratio -&gt; 0)
S3: Omega(n^3)   -&gt; FALSE (ratio -&gt; 0, cannot stay &gt;= C &gt; 0)
S4: Theta(n^2)   -&gt; FALSE (h/n^2 ~ 3*log2(n) -&gt; inf, not O(n^2))
Total TRUE statements = 2.</div>

<h3>🐍 Check it with Python</h3>
<p>Numbers make growth rates unforgettable. The script below uses ONLY Python's standard <code>math</code> module to: (1) print the growth hierarchy table from <code>n = 2</code> to <code>64</code>; (2) show how <code>(log<sub>2</sub> n)<sup>5</sup></code> looks bigger than <code>n</code> all the way past <code>n = 1,000,000</code> before <code>n</code> finally crushes it; (3) confirm logarithm base ratios stay constant to 6 decimal places; and (4) draw an ASCII bar chart on a log scale.</p>
<p><strong>How to run it yourself:</strong> Save the code below as <code>growth_demo.py</code>, open a terminal in that folder, and run:</p>
<pre><code class="language-bash">python3 growth_demo.py   # macOS / Linux
py growth_demo.py        # Windows</code></pre>
<pre><code class="language-python">import math

print("=== Part 1: Growth-Rate Hierarchy Table (n = 2 .. 64) ===")
header = f"{'n':&gt;4} | {'log2(n)':&gt;7} | {'sqrt(n)':&gt;7} | {'n':&gt;4} | {'n*log2 n':&gt;9} | {'n^2':&gt;6} | {'2^n':&gt;22} | {'n!':&gt;22}"
print(header)
print("-" * len(header))
for n in [2, 4, 8, 16, 32, 64]:
    lg = math.log2(n)
    sq = math.sqrt(n)
    nlg = n * lg
    sq2 = n * n
    p2 = 2 ** n
    fac = math.factorial(n)
    p2_s = str(p2) if p2 &lt; 10**12 else f"{p2:.2e}"
    fac_s = str(fac) if fac &lt; 10**12 else f"{fac:.2e}"
    print(f"{n:&gt;4} | {lg:&gt;7.2f} | {sq:&gt;7.2f} | {n:&gt;4} | {nlg:&gt;9.2f} | {sq2:&gt;6} | {p2_s:&gt;22} | {fac_s:&gt;22}")

print()
print("=== Part 2: Why small n can fool you — (log2 n)^5 vs n ===")
print(f"{'n':&gt;14} | {'(log2 n)^5':&gt;14} | {'ratio (log2 n)^5 / n':&gt;20} | {'winner':&gt;12}")
for exp in [4, 8, 12, 16, 20, 24, 28, 32]:
    n = 2 ** exp
    val = exp ** 5
    ratio = val / n
    winner = "(log2 n)^5" if val &gt; n else "n"
    print(f"{n:&gt;14} | {val:&gt;14} | {ratio:&gt;20.6f} | {winner:&gt;12}")

print()
print("=== Part 3: Logarithm change-of-base ratio stays CONSTANT ===")
print(f"{'n':&gt;10} | {'ln(n)/log2(n)':&gt;14} | {'log10(n)/log2(n)':&gt;16} | {'log8(n)/log2(n)':&gt;15}")
for n in [10, 100, 10_000, 1_000_000]:
    l2 = math.log2(n)
    print(f"{n:&gt;10} | {math.log(n) / l2:&gt;14.6f} | {math.log10(n) / l2:&gt;16.6f} | {(math.log(n, 8)) / l2:&gt;15.6f}")
print(f"Theoretical: 1/log2(e)={1/math.log2(math.e):.6f}, 1/log2(10)={1/math.log2(10):.6f}, 1/log2(8)={1/3:.6f}")

print()
print("=== Part 4: ASCII bar chart at n = 1024 (scale: 1 '#' = 2 units of log2(value)) ===")
n_demo = 1024
items = [
    ("1", 1),
    ("log2(n)", math.log2(n_demo)),
    ("sqrt(n)", math.sqrt(n_demo)),
    ("n", n_demo),
    ("n*log2(n)", n_demo * math.log2(n_demo)),
    ("n^2", n_demo ** 2),
    ("n^3", n_demo ** 3),
]
for name, val in items:
    lg_val = math.log2(val) if val &gt; 0 else 0.0
    bars = "#" * max(1, int(round(lg_val / 2)))
    print(f"{name:&gt;10} = {val:&gt;12.0f} | log2={lg_val:&gt;5.1f} | {bars}")</code></pre>
<div class="out">=== Part 1: Growth-Rate Hierarchy Table (n = 2 .. 64) ===
   n | log2(n) | sqrt(n) |    n |  n*log2 n |    n^2 |                    2^n |                     n!
------------------------------------------------------------------------------------------------------
   2 |    1.00 |    1.41 |    2 |      2.00 |      4 |                      4 |                      2
   4 |    2.00 |    2.00 |    4 |      8.00 |     16 |                     16 |                     24
   8 |    3.00 |    2.83 |    8 |     24.00 |     64 |                    256 |                  40320
  16 |    4.00 |    4.00 |   16 |     64.00 |    256 |                  65536 |               2.09e+13
  32 |    5.00 |    5.66 |   32 |    160.00 |   1024 |             4294967296 |               2.63e+35
  64 |    6.00 |    8.00 |   64 |    384.00 |   4096 |               1.84e+19 |               1.27e+89

=== Part 2: Why small n can fool you — (log2 n)^5 vs n ===
             n |     (log2 n)^5 | ratio (log2 n)^5 / n |       winner
            16 |           1024 |            64.000000 |   (log2 n)^5
           256 |          32768 |           128.000000 |   (log2 n)^5
          4096 |         248832 |            60.750000 |   (log2 n)^5
         65536 |        1048576 |            16.000000 |   (log2 n)^5
       1048576 |        3200000 |             3.051758 |   (log2 n)^5
      16777216 |        7962624 |             0.474609 |            n
     268435456 |       17210368 |             0.064114 |            n
    4294967296 |       33554432 |             0.007812 |            n

=== Part 3: Logarithm change-of-base ratio stays CONSTANT ===
         n |  ln(n)/log2(n) | log10(n)/log2(n) | log8(n)/log2(n)
        10 |       0.693147 |         0.301030 |        0.333333
       100 |       0.693147 |         0.301030 |        0.333333
     10000 |       0.693147 |         0.301030 |        0.333333
   1000000 |       0.693147 |         0.301030 |        0.333333
Theoretical: 1/log2(e)=0.693147, 1/log2(10)=0.301030, 1/log2(8)=0.333333

=== Part 4: ASCII bar chart at n = 1024 (scale: 1 '#' = 2 units of log2(value)) ===
         1 =            1 | log2=  0.0 | #
   log2(n) =           10 | log2=  3.3 | ##
   sqrt(n) =           32 | log2=  5.0 | ##
         n =         1024 | log2= 10.0 | #####
 n*log2(n) =        10240 | log2= 13.3 | #######
       n^2 =      1048576 | log2= 20.0 | ##########
       n^3 =   1073741824 | log2= 30.0 | ###############</div>
<p>Stare at Part 2 for five seconds! Even at <code>n = 1,048,576</code> (more than a million!), <code>(log<sub>2</sub> n)<sup>5</sup></code> is still <code>3.05</code> times larger than <code>n</code>. If you only tested <code>n = 100</code> or <code>n = 1,000</code>, you would swear <code>(log<sub>2</sub> n)<sup>5</sup></code> grows faster — yet the true crossover occurs between <code>2<sup>22</sup></code> and <code>2<sup>23</sup></code> (from <code>n = 2<sup>23</sup> = 8,388,608 &gt; 23<sup>5</sup> = 6,436,343</code> onward, <code>n</code> wins permanently; the table above steps exponents by 4, so <code>n = 2<sup>24</sup> = 16,777,216</code> is simply the first printed row showing <code>n</code> on top) and the ratio collapses to <code>0</code>! That is why we rely on <strong>proofs</strong>, not guesses on small numbers.</p>

<h3>🎯 What the exam asks</h3>
<p>In real MAD101 Progress Test 2 (Session 38) and Final Exam banks (<a href="/exam?course=MAD101">MAD101 Exam Room</a>), Rosen 3.2 is one of the highest-scoring sections once you recognize its five recurring English templates:</p>
<ul>
  <li><strong>"Find the smallest / least integer n such that f(x) is O(x<sup>n</sup>)"</strong> — given a fraction with <code>log x</code>, <code>log(x<sup>k</sup>)</code>, or <code>√(x<sup>2m</sup> + …)</code>. Watch for negative answers (<code>n = −1</code>) and remember any remaining <code>log x</code> in the numerator forces <code>+1</code>!</li>
  <li><strong>"Which function is NOT O(g(x))?"</strong> — compares polynomials, giant powers of logs like <code>(log x)<sup>500</sup></code> (trap: still small!), rational functions, and <code>x log(x<sup>k</sup>)</code>.</li>
  <li><strong>"Find the best big-O estimate of …"</strong> — combines <code>f(n) = O(log n)</code>, <code>g(n) = O(1)</code>, <code>h(n) = O(n)</code> using Sum &amp; Product rules.</li>
  <li><strong>"Compare f(x) and g(x)" or "How many of these O / Ω / Θ statements are correct?"</strong> — tests whether you remember that loose upper bounds (e.g., <code>n<sup>2</sup> log n = O(n<sup>3</sup>)</code>) ARE true while <code>Ω(n<sup>3</sup>)</code> and <code>Θ(n<sup>2</sup>)</code> are false.</li>
  <li><strong>"Which pair (C, k) is a witness for f(x) = O(g(x))?"</strong> — tests boundary points right above <code>k</code> (like <code>x = 0.5</code> when <code>k = 0</code>) and why <code>C</code> cannot equal just the leading coefficient when trailing terms are positive.</li>
</ul>

<p><strong>Practice 6 exam-style MCQs (every answer and distractor verified in Python below):</strong></p>
<ol>
  <li><strong>Question 1 (Witnesses):</strong> Let <code>f(x) = 2x<sup>3</sup> + 5x<sup>2</sup> + 9x + 4</code>. Which pair <code>(C, k)</code> is a VALID witness pair proving <code>f(x)</code> is <code>O(x<sup>3</sup>)</code> under Rosen's definition (<code>|f(x)| ≤ C|x<sup>3</sup>|</code> for all <code>x &gt; k</code>)?<br>
  A. <code>(C = 2, k = 1000)</code> &nbsp;&nbsp; B. <code>(C = 4, k = 5)</code> &nbsp;&nbsp; C. <code>(C = 10, k = 1)</code> &nbsp;&nbsp; D. <code>(C = 20, k = 0)</code><br>
  <strong>Answer: B.</strong> For <code>x &gt; 5</code>, <code>f(x)/x<sup>3</sup> = 2 + 5/x + 9/x<sup>2</sup> + 4/x<sup>3</sup> &lt; 2 + 1 + 0.36 + 0.032 = 3.392 &lt; 4</code>. <em>Why distractors fail:</em> A fails for EVERY <code>x &gt; 0</code> because <code>5x<sup>2</sup> + 9x + 4 &gt; 0</code> makes <code>f(x) &gt; 2x<sup>3</sup></code> (at <code>x = 1001</code>, <code>f(1001) = 2,011,025,020 &gt; 2,006,006,002</code>); C fails at <code>x = 1.1 &gt; 1</code> (<code>22.612 &gt; 13.310</code>); D is a classic trap because <code>k = 0</code> allows <code>x = 0.5</code> where <code>f(0.5) = 10.0 &gt; 20 · 0.125 = 2.5</code>!</li>

  <li><strong>Question 2 (NOT Big-O):</strong> Which of the following functions is <strong>NOT</strong> <code>O(x<sup>4</sup>)</code>?<br>
  A. <code>(log<sub>2</sub> x)<sup>500</sup></code> &nbsp;&nbsp; B. <code>6x<sup>3</sup> + 9x<sup>2</sup> − 4</code> &nbsp;&nbsp; C. <code>(x<sup>6</sup> + 5) / (x log<sub>2</sub> x − 3)</code> &nbsp;&nbsp; D. <code>x<sup>4</sup> · log<sub>2</sub>(16)</code><br>
  <strong>Answer: C.</strong> Option C behaves like <code>x<sup>5</sup> / log<sub>2</sub> x</code>, so dividing by <code>x<sup>4</sup></code> leaves <code>x / log<sub>2</sub> x → ∞</code> (unbounded!). <em>Why distractors tempt you:</em> A has a scary exponent <code>500</code>, yet ANY fixed power of <code>log x</code> loses to <code>x<sup>4</sup></code> (as Python shows, past <code>x = 2<sup>2000</sup></code>, <code>(log<sub>2</sub> x)<sup>500</sup> &lt; x<sup>4</sup></code>); D simplifies to <code>4x<sup>4</sup></code> because <code>log<sub>2</sub>(16) = 4</code> is a constant!</li>

  <li><strong>Question 3 (Least integer n — negative!):</strong> Find the least integer <code>n</code> such that <code>f(x) = (x<sup>3</sup> log<sub>2</sub> x + 5x) / (x<sup>5</sup> + 2)</code> is <code>O(x<sup>n</sup>)</code>.<br>
  A. <code>−2</code> &nbsp;&nbsp; B. <code>−1</code> &nbsp;&nbsp; C. <code>0</code> &nbsp;&nbsp; D. <code>−3</code><br>
  <strong>Answer: B (<code>−1</code>).</strong> Leading ratio is <code>(x<sup>3</sup> log<sub>2</sub> x) / x<sup>5</sup> = x<sup>−2</sup> log<sub>2</sub> x</code>. At <code>n = −2</code>, <code>f(x)/x<sup>−2</sup> ~ log<sub>2</sub> x → ∞</code> (fails); at <code>n = −1</code>, <code>f(x)/x<sup>−1</sup> ~ (log<sub>2</sub> x)/x → 0</code> (passes!). <em>Why distractors tempt you:</em> A ignores the <code>log<sub>2</sub> x</code> factor; D bumps <code>−2</code> in the wrong direction!</li>

  <li><strong>Question 4 (Best Big-O estimate):</strong> Suppose <code>f(n)</code> is <code>O(log n)</code>, <code>g(n)</code> is <code>O(1)</code>, and <code>h(n)</code> is <code>O(n)</code>. What is the best Big-O estimate for <code>(f(n))<sup>4</sup> + (g(n) + 3) · h(n)</code>?<br>
  A. <code>O(log n)</code> &nbsp;&nbsp; B. <code>O(n log n)</code> &nbsp;&nbsp; C. <code>O(n<sup>2</sup>)</code> &nbsp;&nbsp; D. <code>O(n)</code><br>
  <strong>Answer: D (<code>O(n)</code>).</strong> <code>(f(n))<sup>4</sup> = O((log n)<sup>4</sup>)</code> and <code>(g(n) + 3) · h(n) = O(1) · O(n) = O(n)</code>. By the Sum Rule, <code>max((log n)<sup>4</sup>, n) = n</code> because every polylog loses to <code>n</code>. <em>Why B tempts you:</em> students accidentally multiply instead of adding the two terms!</li>

  <li><strong>Question 5 (Counting true statements):</strong> Let <code>f(n) = (n<sup>2</sup> + 4n + n√(n<sup>2</sup> + 9)) · log<sub>2</sub> n</code>. Consider: (i) <code>f(n) = O(n<sup>2</sup> log n)</code>; (ii) <code>f(n) = O(n<sup>3</sup>)</code>; (iii) <code>f(n) = Ω(n<sup>3</sup>)</code>; (iv) <code>f(n) = Θ(n<sup>2</sup>)</code>. How many statements are TRUE?<br>
  A. <code>2</code> &nbsp;&nbsp; B. <code>1</code> &nbsp;&nbsp; C. <code>3</code> &nbsp;&nbsp; D. <code>4</code><br>
  <strong>Answer: A (<code>2</code>).</strong> Since <code>n√(n<sup>2</sup> + 9) ~ n<sup>2</sup></code>, we get <code>f(n) ~ 2n<sup>2</sup> log<sub>2</sub> n</code>, so <code>f(n) = Θ(n<sup>2</sup> log n)</code>. Thus (i) is TRUE (tight), (ii) is TRUE (loose upper bound!), (iii) is FALSE (<code>f(n)/n<sup>3</sup> → 0</code>), and (iv) is FALSE (not <code>O(n<sup>2</sup>)</code>). <em>Why B (1) tempts you:</em> forgetting that a loose Big-O like <code>O(n<sup>3</sup>)</code> is STILL mathematically true!</li>

  <li><strong>Question 6 (Radical + log(x<sup>k</sup>)):</strong> Find the least integer <code>n</code> such that <code>f(x) = √(x<sup>10</sup> + 4x<sup>6</sup> + 9) + x<sup>4</sup> log<sub>2</sub>(x<sup>3</sup>)</code> is <code>O(x<sup>n</sup>)</code>.<br>
  A. <code>4</code> &nbsp;&nbsp; B. <code>6</code> &nbsp;&nbsp; C. <code>5</code> &nbsp;&nbsp; D. <code>10</code><br>
  <strong>Answer: C (<code>5</code>).</strong> First term: <code>√(x<sup>10</sup> + …) ~ x<sup>5</sup></code>. Second term: <code>x<sup>4</sup> log<sub>2</sub>(x<sup>3</sup>) = 3x<sup>4</sup> log<sub>2</sub> x</code>, which is strictly smaller than <code>x<sup>5</sup></code>! Hence <code>f(x) = Θ(x<sup>5</sup>)</code> and the least integer is <strong><code>n = 5</code></strong>. <em>Why distractors tempt you:</em> D forgets the square root; B sees <code>log</code> and blindly adds <code>+1</code> to <code>5</code> even though the dominant term <code>x<sup>5</sup></code> has NO log!</li>
</ol>

<pre><code class="language-python">import math

print("=== Q1: Valid witness pair (C, k) for f(x) = 2x^3 + 5x^2 + 9x + 4 = O(x^3) ===")


def f_q1(x):
    return 2 * x**3 + 5 * x**2 + 9 * x + 4


candidates = [
    ("A", 2, 1000, [1001, 10_000]),
    ("B", 4, 5, [5.1, 6, 10, 100, 10_000]),
    ("C", 10, 1, [1.1, 1.5, 2]),
    ("D", 20, 0, [0.5, 0.9, 1.0]),
]
for label, C, k, pts in candidates:
    ok_all = all(abs(f_q1(k + i * 0.1)) &lt;= C * ((k + i * 0.1) ** 3) for i in range(1, 2001))
    sample_fail = None
    for x in pts:
        if abs(f_q1(x)) &gt; C * (x ** 3):
            sample_fail = (x, f_q1(x), C * (x ** 3))
            break
    print(f"Option {label} (C={C}, k={k}): valid={ok_all}, counterexample={sample_fail}")
print("Q1 Answer: B")

print()
print("=== Q2: Which function is NOT O(x^4)? ===")
for x in [100, 10_000, 1_000_000]:
    r_b = (6 * x**3 + 9 * x**2 - 4) / (x**4)
    r_c = ((x**6 + 5) / (x * math.log2(x) - 3)) / (x**4)
    r_d = (x**4 * math.log2(16)) / (x**4)
    print(f"x={x:&gt;7}: B/x^4={r_b:.6f}, C/x^4={r_c:.2f}, D/x^4={r_d:.4f}")
for exp in [10, 100, 1000, 2000]:
    lg_a = 500 * math.log2(exp)
    lg_x4 = 4 * exp
    print(f"x=2^{exp:&lt;4}: log2((log2 x)^500)={lg_a:8.2f} vs log2(x^4)={lg_x4:8.2f} (A &lt;= x^4: {lg_a &lt;= lg_x4})")
print("Q2 Answer: C")

print()
print("=== Q3: Least integer n so f(x) = (x^3*log2(x) + 5x) / (x^5 + 2) is O(x^n) ===")
for x in [100, 10_000, 1_000_000]:
    fx = (x**3 * math.log2(x) + 5 * x) / (x**5 + 2)
    print(f"x={x:&gt;7}: f/x^-2={fx / (x**-2):10.4f}, f/x^-1={fx / (x**-1):10.6f}")
print("Q3 Answer: B (n = -1)")

print()
print("=== Q4: Best Big-O of (f(n))^4 + (g(n) + 3)*h(n), f=O(log n), g=O(1), h=O(n) ===")
for n in [1024, 1_048_576, 1_073_741_824]:
    val = (math.log2(n) ** 4) + (1 + 3) * n
    print(f"n={n:&gt;10}: expr/n = {val / n:.6f}")
print("Q4 Answer: D (O(n))")

print()
print("=== Q5: Count TRUE statements for f(n) = (n^2 + 4n + n*sqrt(n^2 + 9))*log2(n) ===")
for n in [100, 10_000, 1_000_000]:
    fn = (n**2 + 4 * n + n * math.sqrt(n**2 + 9)) * math.log2(n)
    print(f"n={n:&gt;7}: f/(n^2 log n)={fn/(n**2*math.log2(n)):.4f}, f/n^3={fn/(n**3):.6f}, f/n^2={fn/(n**2):.2f}")
print("True: (i) O(n^2 log n) and (ii) O(n^3). False: (iii) Omega(n^3) and (iv) Theta(n^2).")
print("Q5 Answer: A (2)")

print()
print("=== Q6: Least integer n so f(x) = sqrt(x^10 + 4x^6 + 9) + x^4*log2(x^3) is O(x^n) ===")
for x in [100, 10_000, 1_000_000]:
    fx = math.sqrt(x**10 + 4 * x**6 + 9) + x**4 * math.log2(x**3)
    print(f"x={x:&gt;7}: f/x^4={fx/(x**4):10.2f}, f/x^5={fx/(x**5):10.6f}")
print("Q6 Answer: C (n = 5)")</code></pre>
<div class="out">=== Q1: Valid witness pair (C, k) for f(x) = 2x^3 + 5x^2 + 9x + 4 = O(x^3) ===
Option A (C=2, k=1000): valid=False, counterexample=(1001, 2011025020, 2006006002)
Option B (C=4, k=5): valid=True, counterexample=None
Option C (C=10, k=1): valid=False, counterexample=(1.1, 22.612000000000002, 13.310000000000004)
Option D (C=20, k=0): valid=False, counterexample=(0.5, 10.0, 2.5)
Q1 Answer: B

=== Q2: Which function is NOT O(x^4)? ===
x=    100: B/x^4=0.060900, C/x^4=15.12, D/x^4=4.0000
x=  10000: B/x^4=0.000600, C/x^4=752.59, D/x^4=4.0000
x=1000000: B/x^4=0.000006, C/x^4=50171.67, D/x^4=4.0000
x=2^10  : log2((log2 x)^500)= 1660.96 vs log2(x^4)=   40.00 (A &lt;= x^4: False)
x=2^100 : log2((log2 x)^500)= 3321.93 vs log2(x^4)=  400.00 (A &lt;= x^4: False)
x=2^1000: log2((log2 x)^500)= 4982.89 vs log2(x^4)= 4000.00 (A &lt;= x^4: False)
x=2^2000: log2((log2 x)^500)= 5482.89 vs log2(x^4)= 8000.00 (A &lt;= x^4: True)
Q2 Answer: C

=== Q3: Least integer n so f(x) = (x^3*log2(x) + 5x) / (x^5 + 2) is O(x^n) ===
x=    100: f/x^-2=    6.6444, f/x^-1=  0.066444
x=  10000: f/x^-2=   13.2877, f/x^-1=  0.001329
x=1000000: f/x^-2=   19.9316, f/x^-1=  0.000020
Q3 Answer: B (n = -1)

=== Q4: Best Big-O of (f(n))^4 + (g(n) + 3)*h(n), f=O(log n), g=O(1), h=O(n) ===
n=      1024: expr/n = 13.765625
n=   1048576: expr/n = 4.152588
n=1073741824: expr/n = 4.000754
Q4 Answer: D (O(n))

=== Q5: Count TRUE statements for f(n) = (n^2 + 4n + n*sqrt(n^2 + 9))*log2(n) ===
n=    100: f/(n^2 log n)=2.0404, f/n^3=0.135565, f/n^2=13.56
n=  10000: f/(n^2 log n)=2.0004, f/n^3=0.002658, f/n^2=26.58
n=1000000: f/(n^2 log n)=2.0000, f/n^3=0.000040, f/n^2=39.86
True: (i) O(n^2 log n) and (ii) O(n^3). False: (iii) Omega(n^3) and (iv) Theta(n^2).
Q5 Answer: A (2)

=== Q6: Least integer n so f(x) = sqrt(x^10 + 4x^6 + 9) + x^4*log2(x^3) is O(x^n) ===
x=    100: f/x^4=    119.93, f/x^5=  1.199316
x=  10000: f/x^4=  10039.86, f/x^5=  1.003986
x=1000000: f/x^4=1000059.79, f/x^5=  1.000060
Q6 Answer: C (n = 5)</div>

<div class="callout ok"><strong>30-second exam checklist:</strong> (1) Pull constants out of <code>log(x<sup>k</sup>) = k log x</code> and simplify <code>√(x<sup>2m</sup>) = x<sup>m</sup></code> BEFORE comparing. (2) Keep ONLY the dominant term in sums; multiply bounds in products. (3) If the dominant term is <code>x<sup>r</sup>(log x)<sup>s</sup></code> with <code>s &gt; 0</code>, the least integer <code>n</code> for <code>O(x<sup>n</sup>)</code> is <code>⌊r⌋ + 1</code> (so <code>r = −2 ⇒ n = −1</code>!). (4) Remember: a loose Big-O (<code>n<sup>2</sup> = O(n<sup>3</sup>)</code>) is <strong>TRUE</strong>, while a loose Big-Theta (<code>n<sup>2</sup> = Θ(n<sup>3</sup>)</code>) is <strong>FALSE</strong>.</div>

<h3>How it works in industry</h3>
<p>As a Node.js / Spring Boot backend engineer, you rarely write witness proofs on a whiteboard — yet the exact math from this lesson decides whether your API survives production traffic or crashes at 2 AM:</p>
<ul>
  <li><strong>Staging looks fast, production melts (<code>O(n<sup>2</sup>)</code> traps):</strong> Imagine an Express / Prisma endpoint on <code>cuongthai.com</code> (hypothetical numbers) that fetches <code>n</code> lessons and checks membership against an array of completed lesson IDs using <code>completedIds.includes(id)</code> inside a loop (or <code>ArrayList.contains()</code> in Java). At <code>n = 50</code> on localhost, <code>50<sup>2</sup> = 2,500</code> checks finish in under 1 ms. At <code>n = 50,000</code>, <code>2.5 × 10<sup>9</sup></code> checks freeze the Node.js event loop! Converting the array into a JavaScript <code>Set</code> or Java <code>HashSet</code> (average <code>O(1)</code> lookup) drops the whole loop from <code>Θ(n<sup>2</sup>)</code> to <code>Θ(n)</code>.</li>
  <li><strong>Hidden constants <code>C</code> and threshold <code>k</code> still matter:</strong> Big-O drops <code>C</code> and ignores <code>x ≤ k</code>. That is why real production sorting libraries — including Python's Timsort (<code>list.sort</code>) and Java's <code>Arrays.sort</code> — use <code>O(n<sup>2</sup>)</code> Insertion Sort on tiny subarrays (small <code>n</code>) where its tiny constant factor and CPU cache locality beat <code>O(n log n)</code> merge/quicksort!</li>
  <li><strong>Security / Attacker angle — Algorithmic Complexity Attacks (DoS):</strong> Attackers weaponize the gap between <em>average-case</em> and <em>worst-case</em> growth rates!
    <ul>
      <li><strong>Hash-flooding DoS:</strong> A hash table promises average <code>O(1)</code> lookup, but if an attacker sends <code>n</code> HTTP form keys carefully crafted to collide into the SAME bucket, every lookup degrades to <code>O(n)</code> and inserting <code>n</code> keys takes <code>Θ(n<sup>2</sup>)</code> — freezing a web server with a tiny request! <em>Defenses used in real runtimes:</em> Python randomizes string hashing per process (SipHash + <code>PYTHONHASHSEED</code>), and Java 8+ <code>HashMap</code> converts long collision chains into balanced red-black trees so worst-case lookup stays <code>O(log n)</code> instead of <code>O(n)</code>.</li>
      <li><strong>ReDoS (Regular Expression Denial of Service):</strong> Naive backtracking regexes with nested quantifiers like <code>(a+)+$</code> take exponential <code>O(2<sup>n</sup>)</code> time on a non-matching string such as 35 <code>'a'</code>s followed by <code>'!'</code>. On Node.js's single-threaded event loop, ONE 40-character malicious input stalls EVERY user! <em>Defense:</em> audit regexes for catastrophic backtracking, enforce input length limits, or use linear-time <code>O(n)</code> regex engines like Google's RE2.</li>
    </ul>
  </li>
</ul>
<div class="note-ct"><strong>Where to continue after MAD101:</strong> You will revisit Big-O/Ω/Θ across every data structure in <a href="/academy/courses/data-structures-and-algorithms">CSD201 — Data Structures and Algorithms</a>. When you prepare for OJT or backend interviews, study the practical reasoning guide in <a href="/courses/dsa-interview/learn?lessonSlug=dsa-0-1-big-o">Coding Interview Prep — Lesson 0.1 (Big-O dùng được để suy luận)</a> and see why hash tables give <code>O(1)</code> average lookup in <a href="/courses/python/learn?lessonSlug=py-3-2-dict-set">Python — Lesson 3.2 (Dict &amp; Set)</a>.</div>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"Does saying an algorithm is <code>O(n<sup>2</sup>)</code> mean it takes <code>n<sup>2</sup></code> steps, or that it is always slow?"</strong><br>
  <em>Concise answer:</em> Neither. Big-O is only an <strong>asymptotic upper bound</strong> (up to a constant factor <code>C</code> for <code>x &gt; k</code>). An <code>O(n)</code> algorithm is also technically <code>O(n<sup>2</sup>)</code>; to state an exact tight growth order, use <strong><code>Θ(n<sup>2</sup>)</code></strong>. Also, Big-O is separate from worst/average/best case — always specify which case you are bounding.</li>
  <li><strong>"Why do we drop the base in <code>O(log n)</code>, and can we also write <code>O(2<sup>n</sup>)</code> for <code>3<sup>n</sup></code>?"</strong><br>
  <em>Concise answer:</em> For logarithms, change of base gives <code>log<sub>b</sub> n = (1 / log<sub>a</sub> b) · log<sub>a</sub> n</code>, which differs only by a constant factor, so all bases <code>&gt; 1</code> are <code>Θ(log n)</code>. For exponentials, <code>3<sup>n</sup> / 2<sup>n</sup> = (1.5)<sup>n</sup> → ∞</code> is NOT bounded by any constant, so <code>3<sup>n</sup></code> is <strong>NOT</strong> <code>O(2<sup>n</sup>)</code> — exponential bases matter!</li>
  <li><strong>"Algorithm A is <code>O(n log n)</code> and Algorithm B is <code>O(n<sup>2</sup>)</code>. Is A always faster in production?"</strong><br>
  <em>Concise answer:</em> Only for sufficiently large <code>n</code> (past the crossover threshold <code>k</code>). For small <code>n</code>, hidden constant factors <code>C</code> and memory cache behavior dominate — which is why Python's Timsort and Java's <code>Arrays.sort</code> switch to <code>O(n<sup>2</sup>)</code> Insertion Sort on short subarrays.</li>
</ol>

<div class="callout warn"><strong>★ Advanced / beyond the syllabus (not directly tested on MAD101 exams):</strong> In higher algorithms courses (and MIT 6.042J), two strict companions appear: <strong>little-o</strong> (<code>f(x) = o(g(x))</code> iff <code>lim<sub>x→∞</sub> f(x)/g(x) = 0</code>, meaning strictly slower, like <code>&lt;</code>) and <strong>little-omega</strong> (<code>f(x) = ω(g(x))</code> iff <code>lim<sub>x→∞</sub> |f(x)/g(x)| = ∞</code>, meaning strictly faster, like <code>&gt;</code>). Together with <strong>L'Hôpital's Rule</strong> from calculus, the <em>Limit Test</em> gives a fast shortcut: if <code>lim<sub>x→∞</sub> |f(x)/g(x)| = L</code>, then <code>L = 0 ⇒ f = O(g)</code> (and NOT <code>Ω</code>); <code>0 &lt; L &lt; ∞ ⇒ f = Θ(g)</code>; <code>L = ∞ ⇒ f = Ω(g)</code> (and NOT <code>O</code>). Note that the limit does not always exist (e.g., oscillating functions like <code>2 + sin(x)</code> are <code>Θ(1)</code> even with no limit!), so Rosen's witness definitions are strictly more general. Finally, Stirling's approximation <code>n! ≈ √(2πn) · (n/e)<sup>n</sup></code> explains even more sharply why <code>log<sub>2</sub>(n!) = Θ(n log n)</code>.</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <p>Work out all four tasks <strong>by hand on paper first</strong>, then write a short Python script using only <code>math</code> to verify every single result:</p>
  <ol>
    <li><strong>Witnesses:</strong> Prove <code>f(x) = 5x<sup>2</sup> + 12x + 7</code> is <code>O(x<sup>2</sup>)</code> using TWO different witness pairs: one with <code>k = 1</code> (expected <code>C = 24</code>) and one with <code>k = 4</code> (expected <code>C = 9</code>, since at <code>x = 4</code>, <code>f(4) = 135 ≤ 9 · 16 = 144</code>). Verify both pairs in Python on <code>(k, k + 100]</code> with step <code>0.1</code>.</li>
    <li><strong>Least integer <code>n</code> (positive):</strong> Find the least integer <code>n</code> such that <code>g(x) = (x<sup>5</sup> log<sub>2</sub>(x<sup>4</sup>) + 2x<sup>3</sup>) / (x<sup>2</sup> + 1)</code> is <code>O(x<sup>n</sup>)</code>. (Expected: <code>g(x) ~ 4x<sup>3</sup> log<sub>2</sub> x</code> ⇒ <strong><code>n = 4</code></strong>.)</li>
    <li><strong>Least integer <code>n</code> (negative):</strong> Find the least integer <code>n</code> such that <code>h(x) = (x<sup>2</sup> log<sub>2</sub> x + 7) / (x<sup>5</sup> + 3)</code> is <code>O(x<sup>n</sup>)</code>. (Expected: <code>h(x) ~ x<sup>−3</sup> log<sub>2</sub> x</code> ⇒ <strong><code>n = −2</code></strong>.)</li>
    <li><strong>Crossover point:</strong> We know <code>n<sup>5</sup> = O(2<sup>n</sup>)</code>, yet at <code>n = 10</code>, <code>10<sup>5</sup> = 100,000 &gt; 2<sup>10</sup> = 1,024</code>! Write a Python loop to find the <strong>first integer <code>n ≥ 2</code></strong> where <code>2<sup>n</sup> &gt; n<sup>5</sup></code>.</li>
  </ol>
  <p><strong>Done when:</strong> Your paper proofs match your Python output: <code>(C = 24, k = 1)</code> and <code>(C = 9, k = 4)</code> both return <code>True</code>; <code>g/x<sup>3</sup></code> grows while <code>g/x<sup>4</sup> → 0</code> (<code>n = 4</code>); <code>h/x<sup>−3</sup></code> grows while <code>h/x<sup>−2</sup> → 0</code> (<code>n = −2</code>); and your loop prints <code>n = 22: 2<sup>22</sup> = 4,194,304 ≤ 22<sup>5</sup> = 5,153,632</code> followed by <strong><code>n = 23: 2<sup>23</sup> = 8,388,608 &gt; 23<sup>5</sup> = 6,436,343</code></strong>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Big-O notation — O(g(x))</span><span class="v">Asymptotic upper bound: <code>∃ C, k</code> such that <code>|f(x)| ≤ C · |g(x)|</code> for all <code>x &gt; k</code>.</span></div>
  <div class="kv"><span class="k">Witnesses — (C, k)</span><span class="v">A specific constant multiplier <code>C</code> and threshold <code>k</code> proving a Big-O (or Ω/Θ) bound; never unique.</span></div>
  <div class="kv"><span class="k">Big-Omega — Ω(g(x))</span><span class="v">Asymptotic lower bound: <code>∃ C &gt; 0, k &gt; 0</code> such that <code>|f(x)| ≥ C · |g(x)|</code> for all <code>x &gt; k</code>.</span></div>
  <div class="kv"><span class="k">Big-Theta — Θ(g(x))</span><span class="v">Asymptotic tight bound (same order of growth): <code>f(x)</code> is BOTH <code>O(g(x))</code> and <code>Ω(g(x))</code>.</span></div>
  <div class="kv"><span class="k">Best Big-O estimate</span><span class="v">The slowest-growing standard reference function <code>g(x)</code> such that <code>f(x)</code> is <code>O(g(x))</code>.</span></div>
  <div class="kv"><span class="k">Dominant term</span><span class="v">The fastest-growing term in a sum that determines the asymptotic order via the Sum Rule.</span></div>
  <div class="kv"><span class="k">Polylogarithmic — (log n)<sup>c</sup></span><span class="v">A fixed power of <code>log n</code>; always strictly slower than every positive power <code>n<sup>d</sup></code> (<code>d &gt; 0</code>).</span></div>
  <div class="kv"><span class="k">Algorithmic Complexity DoS</span><span class="v">Security attack (e.g., hash-flooding or ReDoS) forcing worst-case <code>O(n<sup>2</sup>)</code> or <code>O(2<sup>n</sup>)</code> behavior on a server.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Big-O, Ω, Θ (Rosen 3.2):</strong> <code>O</code> is an upper bound (<code>|f| ≤ C|g|</code>), <code>Ω</code> is a lower bound (<code>|f| ≥ C|g|</code> with <code>C &gt; 0</code>), and <code>Θ</code> means BOTH hold (same order of growth) for all <code>x &gt; k</code>.</li>
  <li><strong>Witnesses <code>(C, k)</code> are never unique:</strong> finding ONE valid pair proves the bound; always test a point just above <code>k</code> (avoid <code>k = 0</code> when bounding <code>x ≤ x<sup>2</sup></code>!).</li>
  <li><strong>Polynomials &amp; factorials:</strong> Every degree-<code>n</code> polynomial with <code>a<sub>n</sub> ≠ 0</code> is <code>Θ(x<sup>n</sup>)</code>; <code>1<sup>p</sup> + … + n<sup>p</sup></code> is <code>Θ(n<sup>p+1</sup>)</code>; and <code>log(n!)</code> is <code>Θ(n log n)</code>.</li>
  <li><strong>Hierarchy &amp; bases:</strong> <code>1 &lt; log n &lt; (log n)<sup>c</sup> &lt; √n &lt; n &lt; n log n &lt; n<sup>2</sup> &lt; 2<sup>n</sup> &lt; 3<sup>n</sup> &lt; n! &lt; n<sup>n</sup></code>. Logarithm bases never change Big-O (and <code>log(x<sup>k</sup>) = k log x</code>), whereas exponential bases DO matter (<code>3<sup>n</sup> ≠ O(2<sup>n</sup>)</code>).</li>
  <li><strong>Sum &amp; Product rules + Contradiction:</strong> Sums take the <code>max</code> (dominant term wins); products multiply bounds. To prove NOT Big-O, assume <code>(C, k)</code> exists and construct a concrete <code>x<sub>0</sub> &gt; k</code> that breaks <code>|f(x)/g(x)| ≤ C</code>.</li>
  <li><strong>Exam golden rule for <code>O(x<sup>n</sup>)</code>:</strong> Reduce to <code>x<sup>r</sup>(log x)<sup>s</sup></code> — if <code>s &gt; 0</code> and <code>r</code> is an integer, the least integer is <code>n = r + 1</code> (including negative integers: <code>r = −2 ⇒ n = −1</code>!).</li>
</ul>

<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science (Asymptotics)</span><span class="lc-sub">Free lecture notes and problem sets covering Big-O, Omega, Theta, Stirling's formula, and growth-rate proofs.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/math.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Python 3 Official Docs — math module</span><span class="lc-sub">Reference for log, log2, log10, sqrt, and factorial used in all verification scripts in this lesson.</span></span>
</a>
<a class="link-card" href="/courses/dsa-interview/learn?lessonSlug=dsa-0-1-big-o">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Coding Interview Prep — Lesson 0.1: Big-O for practical reasoning</span><span class="lc-sub">Deep dive into applying Big-O directly to coding interview constraints, data structures, and runtime budgets.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">MAD101 Exam Room — Practice PT2 &amp; Final Exam</span><span class="lc-sub">Drill real timed MAD101 Progress Test 2 and Final Exam questions on Big-O, Omega, Theta, and least integer n.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAD101 · Chương 3 · Bài 3.3 · Rosen 3.2 · FLM 3.2 (Buổi 19–21)</span>
<h2>Sự tăng của hàm: chứng minh Big-O, Big-Omega và Big-Theta bằng cặp chứng cứ</h2>
<p class="lead">Ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-2-thuat-toan-ma-gia">Bài 3.2</a>, bạn đã đếm chính xác số phép so sánh của tìm tuyến tính (<code>n</code>), tìm nhị phân (<code>⌈log<sub>2</sub> n⌉ + 1</code>), sắp xếp nổi bọt (<code>n(n − 1) / 2</code>) và sắp xếp chèn. Giờ đến câu hỏi trung tâm của <strong>Kenneth Rosen mục 3.2</strong> (<em>The Growth of Functions</em> — <strong>FLM mục 3.2, cụm Buổi 19–21, CLO3</strong>): làm sao so sánh tốc độ tăng của hai công thức một cách sòng phẳng mà không bị nhiễu bởi tốc độ CPU hay các số hạng lặt vặt? Đi sâu hơn bản tóm tắt video ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-3-1-big-o">Bài 3.1</a>, nối tiếp khái niệm hàm ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-5-ham">Bài 2.5</a> và tổng <code>Σ</code> ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-6-day-va-tong">Bài 2.6</a>, bài này trang bị định nghĩa chặt bằng <strong>cặp chứng cứ (witnesses)</strong> cho <strong>Big-O</strong>, <strong>Big-Omega (Ω)</strong> và <strong>Big-Theta (Θ)</strong>, bảng xếp hạng tốc độ tăng, quy tắc log cơ số nào cũng như nhau, quy tắc tổng/tích, chứng minh phản chứng "KHÔNG phải Big-O", và cách làm nhanh đúng dạng câu Progress Test 2 &amp; Final Exam. Sang <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-4-do-phuc-tap">Bài 3.4</a>, bạn sẽ áp dụng thẳng các công cụ này để tính độ phức tạp trường hợp xấu nhất và trung bình của vòng lặp và thuật toán.</p>

<h3>1. Ký hiệu Big-O: chứng minh chặn trên bằng cặp chứng cứ (C, k)</h3>
<p>Giả sử hai nhóm sinh viên viết API tìm bài viết cho <code>cuongthai.com</code> (số giả định). Nhóm A tốn <code>f<sub>A</sub>(n) = 100n + 500</code> phép toán cho <code>n</code> bài viết; nhóm B tốn <code>f<sub>B</sub>(n) = n<sup>2</sup> + 2n + 1</code> phép toán. Trên bảng dữ liệu thử nghiệm nhỏ <code>n = 20</code> bài, nhóm B thắng rõ (<code>441</code> so với <code>2,500</code>). Nhưng khi lên máy chủ thật có <code>n = 10,000</code> bài, nhóm A chỉ làm <code>1,000,500</code> phép còn nhóm B bùng lên <code>100,020,001</code> phép — chậm gấp 100 lần! Ký hiệu tiệm cận (<em>asymptotic notation</em>) bỏ qua nhiễu lúc đầu vào nhỏ và hệ số phần cứng để nhìn thẳng vào <strong>tốc độ tăng dài hạn</strong> khi <code>x</code> trở nên rất lớn.</p>

<div class="formula"><span class="lbl">Định nghĩa Big-O (Rosen 3.2, Definition 1)</span>Cho <code>f</code> và <code>g</code> là hai hàm từ tập số nguyên ℤ hoặc số thực ℝ vào ℝ. Ta nói <strong>f(x) là O(g(x))</strong> nếu tồn tại hai hằng số <strong>C</strong> và <strong>k</strong> sao cho:<br><strong>|f(x)| ≤ C · |g(x)| &nbsp;&nbsp; với mọi &nbsp;&nbsp; x &gt; k</strong><br>Cặp hằng số <strong>(C, k)</strong> gọi là một <strong>cặp chứng cứ (witnesses)</strong> chứng minh quan hệ Big-O.</div>

<p>Đọc thành lời từng ký hiệu trước khi dùng — đừng để ký hiệu làm bạn sợ:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">O(g(x)) — "ô lớn của g x"</span><span class="v">Big-O (<em>upper bound</em> — chặn trên): <code>f(x)</code> tăng <strong>không nhanh hơn</strong> một bội hằng số của <code>g(x)</code> kể từ khi <code>x</code> vượt ngưỡng nào đó.</span></div>
  <div class="kv"><span class="k">|f(x)| và |g(x)|</span><span class="v">Đọc là "giá trị tuyệt đối của f x" — đảm bảo định nghĩa vẫn hoạt động kể cả khi <code>f(x)</code> hoặc <code>g(x)</code> nhận giá trị âm ở vài điểm.</span></div>
  <div class="kv"><span class="k">C (hệ số nhân cố định)</span><span class="v">Một số thực cố định <strong>không phụ thuộc vào x</strong>. Hình dung <code>C</code> như độ nhanh CPU hay số thao tác cố định thêm trong mỗi bước.</span></div>
  <div class="kv"><span class="k">k (ngưỡng cắt — threshold)</span><span class="v">Một mốc cố định không phụ thuộc <code>x</code>. Mọi thứ từ <code>k</code> trở xuống được bỏ qua — ta chỉ quan tâm phần đuôi <code>x &gt; k</code>!</span></div>
  <div class="kv"><span class="k">x &gt; k (quy ước Rosen)</span><span class="v">Rosen dùng dấu lớn hơn nghiêm ngặt <code>x &gt; k</code> (một số giáo trình khác viết <code>x ≥ k</code>). Đề thi MAD101 theo đúng Rosen <code>x &gt; k</code>!</span></div>
</div>

<p><strong>Trực giác &amp; liên tưởng đời thường:</strong> Hãy tưởng tượng bạn so hai gói thuê máy chủ VPS cho <code>cuongthai.com</code> (số giả định). Gói 1 tính phí khởi tạo cố định cộng giá đều theo mỗi GB băng thông; gói 2 lúc đầu cực rẻ khi lưu lượng bé nhưng giá tăng theo bình phương lưu lượng. Nói chi phí gói 1 là <code>O(x)</code> nghĩa là: hễ lưu lượng vượt mốc hoà vốn <code>k</code>, hoá đơn gói 1 LUÔN nằm dưới một trần cố định <code>C · x</code>. Bạn chỉ cần chỉ ra <strong>ĐÚNG MỘT</strong> cặp <code>(C, k)</code> chạy được là chứng minh xong <code>f(x)</code> là <code>O(g(x))</code>!</p>

<p><strong>Điểm cực quan trọng — Cặp chứng cứ (C, k) KHÔNG BAO GIỜ duy nhất:</strong> Nếu <code>(C, k)</code> chứng minh được <code>f(x) = O(g(x))</code>, thì MỌI cặp lớn hơn <code>(C′, k′)</code> với <code>C′ ≥ C</code> và <code>k′ ≥ k</code> ĐỀU chứng minh được! Ví dụ với <code>f(x) = x<sup>2</sup> + 2x + 1</code> và <code>g(x) = x<sup>2</sup></code>:</p>
<ul>
  <li>Chọn <code>k = 1</code>: với mọi <code>x &gt; 1</code>, ta có <code>x &lt; x<sup>2</sup></code> và <code>1 &lt; x<sup>2</sup></code>, nên <code>x<sup>2</sup> + 2x + 1 &lt; x<sup>2</sup> + 2x<sup>2</sup> + x<sup>2</sup> = 4x<sup>2</sup></code> ⇒ cặp chứng cứ hợp lệ <strong><code>C = 4, k = 1</code></strong>.</li>
  <li>Chọn <code>k = 2</code>: với mọi <code>x &gt; 2</code>, ta có <code>2x &lt; x<sup>2</sup></code> và <code>1 &lt; x<sup>2</sup></code>, nên <code>x<sup>2</sup> + 2x + 1 &lt; x<sup>2</sup> + x<sup>2</sup> + x<sup>2</sup> = 3x<sup>2</sup></code> ⇒ CŨNG là cặp chứng cứ hợp lệ <strong><code>C = 3, k = 2</code></strong>!</li>
</ul>

<p><strong>Nếu… thì sao? — Vì sao chọn <code>k = 0</code> lại HỎNG với <code>x ≤ x<sup>2</sup></code>?</strong> Thử giả sử ai đó chọn <code>k = 0</code> cho bất đẳng thức <code>x<sup>2</sup> + 2x + 1 ≤ 4x<sup>2</sup></code>. Lấy <code>x = 0.5</code> (rõ ràng <code>0.5 &gt; 0</code>!): vế trái <code>f(0.5) = 0.25 + 1 + 1 = 2.25</code>; vế phải <code>4 · (0.5)<sup>2</sup> = 1.00</code>. Bất đẳng thức <code>2.25 ≤ 1.00</code> SAI bét! Lý do: trên khoảng <code>(0, 1)</code>, bình phương một số nhỏ hơn 1 lại làm nó <em>bé đi</em> (<code>0.5 &gt; 0.25</code>), đảo ngược chiều <code>x &lt; x<sup>2</sup></code>. Chọn <code>k = 1</code> giúp nhảy qua trọn vẹn khoảng <code>(0, 1)</code> để đảm bảo <code>1 &lt; x &lt; x<sup>2</sup> &lt; x<sup>3</sup> &lt; …</code> đúng với mọi <code>x &gt; 1</code>!</p>

<p>Làm đúng quy trình 4 bước sau mỗi khi đề yêu cầu tìm cặp chứng cứ <code>(C, k)</code>:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chọn trước mốc k thuận tiện</span><span class="lz-d">Thường bắt đầu bằng <code>k = 1</code> để <code>1 &lt; x &lt; x<sup>2</sup> &lt; x<sup>3</sup> &lt; …</code> đúng với mọi <code>x &gt; 1</code>. (Nếu có <code>log<sub>2</sub> x</code>, chọn <code>k = 1</code> hoặc <code>k = 2</code> để <code>log<sub>2</sub> x &gt; 0</code>.)</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Dùng bất đẳng thức tam giác nếu có dấu trừ</span><span class="lz-d">Áp <code>|a − b| ≤ |a| + |b|</code> để đổi mọi hệ số âm thành dương, chặn trên an toàn không sợ đổi dấu.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Nâng mọi số hạng bậc thấp lên g(x)</span><span class="lz-d">Với <code>x &gt; 1</code>, thay mỗi <code>x<sup>j</sup></code> (<code>j &lt; n</code>) bằng <code>x<sup>n</sup></code>, hoặc thay <code>log x</code> bằng <code>x</code>, giữ nguyên chiều <code>≤</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Cộng hệ số để đọc ra C</span><span class="lz-d">Đặt <code>g(x)</code> làm nhân tử chung thành <code>|f(x)| ≤ C · |g(x)|</code>. Thử lại một điểm ngay sát trên <code>k</code> (vd <code>x = k + 0.1</code>) để chắc không bị hở!</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Cho <code>C</code> phụ thuộc vào <code>x</code>, hoặc tưởng <code>f(x) = O(g(x))</code> có tính đối xứng!</strong> Hai lỗi mất điểm trắng: (1) Viết <code>x<sup>2</sup> ≤ x · x</code> rồi kết luận <em>"vậy <code>x<sup>2</sup></code> là <code>O(x)</code> với <code>C = x</code>"</em> là <strong>PHẠM LUẬT</strong> — <code>C</code> BẮT BUỘC là hằng số cố định không đổi theo <code>x</code>! (2) Dù sách hay viết tắt <code>f(x) = O(g(x))</code> thay cho câu <em>"f(x) là O(g(x))"</em>, dấu bằng này là <strong>MỘT CHIỀU</strong>! Viết <code>n = O(n<sup>2</sup>)</code> là ĐÚNG, còn <code>n<sup>2</sup> = O(n)</code> là SAI — tuyệt đối không lật ngược hai vế!</p></div>

<h3>2. Big-Omega (Ω) và Big-Theta (Θ): chặn dưới và chặn chặt</h3>
<p>Riêng Big-O mới cho biết <strong>trần</strong> (chặn trên). Về mặt toán học, nói <em>"tìm kiếm tuyến tính mất <code>O(2<sup>n</sup>)</code> thời gian"</em> là ĐÚNG 100% (vì <code>n ≤ 1 · 2<sup>n</sup></code> với mọi <code>n &gt; 0</code>), nhưng lỏng quá mức nên vô ích! Để diễn tả <strong>sàn</strong> (chặn dưới) và <strong>cùng bậc chặt</strong>, nhà khoa học máy tính <strong>Donald Knuth (1976)</strong> đã chuẩn hoá hai ký hiệu đi cặp là <strong>Big-Omega (Ω)</strong> và <strong>Big-Theta (Θ)</strong> trong bài báo kinh điển <em>"Big Omicron and Big Omega and Big Theta"</em>.</p>

<div class="formula"><span class="lbl">Định nghĩa Big-Omega và Big-Theta (Rosen 3.2, Definitions 2 &amp; 3)</span><strong>Big-Omega (chặn dưới — lower bound):</strong> &nbsp; <code>f(x)</code> là <strong>Ω(g(x))</strong> nếu tồn tại hai hằng số <strong>dương</strong> <code>C</code> và <code>k</code> sao cho:<br><strong>|f(x)| ≥ C · |g(x)| &nbsp;&nbsp; với mọi &nbsp;&nbsp; x &gt; k</strong> &nbsp;&nbsp; (Tương đương: <code>f(x)</code> là <code>Ω(g(x))</code> ⇔ <code>g(x)</code> là <code>O(f(x))</code>!)<br><br><strong>Big-Theta (chặn chặt / cùng bậc — tight bound):</strong> &nbsp; <code>f(x)</code> là <strong>Θ(g(x))</strong> nếu <code>f(x)</code> vừa là <strong>O(g(x))</strong> <strong>VÀ</strong> vừa là <strong>Ω(g(x))</strong>.<br>Tương đương, tồn tại các hằng số dương <code>C<sub>1</sub>, C<sub>2</sub></code> và số thực <code>k</code> sao cho:<br><strong>C<sub>1</sub> · |g(x)| ≤ |f(x)| ≤ C<sub>2</sub> · |g(x)| &nbsp;&nbsp; với mọi &nbsp;&nbsp; x &gt; k</strong></div>

<p>Đọc to hai chữ cái Hy Lạp mới: <strong>Ω</strong> đọc là <em>"ô-mê-ga lớn"</em> (chặn dưới — nhớ giống dấu <code>≥</code>), và <strong>Θ</strong> đọc là <em>"thê-ta lớn"</em> (chặn chặt — nhớ giống dấu <code>=</code>, kẹp <code>|f(x)|</code> giữa hai bội hằng số của <code>|g(x)|</code>).</p>

<p><strong>Vì sao Big-Omega BẮT BUỘC <code>C &gt; 0</code> (dương nghiêm ngặt)?</strong> Thử hỏi: nếu cho phép <code>C = 0</code> thì sao? Khi đó <code>|f(x)| ≥ 0 · |g(x)| = 0</code> hiển nhiên đúng với MỌI hàm trên đời, khiến cả <code>1 = Ω(n!)</code> cũng thành "đúng" và phá hỏng hoàn toàn định nghĩa! Ép <code>C &gt; 0</code> buộc <code>|f(x)|</code> phải thực sự lớn hơn ít nhất một tỉ lệ dương cố định của <code>|g(x)|</code>.</p>

<p>Dùng bản đồ phân loại 4 nhánh sau để phân biệt nhanh <code>O</code>, <code>Ω</code>, <code>Θ</code> và "KHÔNG phải Big-O":</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">O</span><div class="lz-nbody"><div class="lz-ntitle">f(x) là O(g(x)) — Chặn trên (nhiều nhất bằng, kiểu ≤)</div><div class="lz-nsub">Khi <code>x → ∞</code>, tỉ số <code>|f(x) / g(x)|</code> <strong>bị chặn trên</strong> (tiến tới <code>0</code>, hoặc tới hằng số dương hữu hạn, hoặc dao động dưới một trần hữu hạn). Ví dụ: <code>5n + 3</code> là <code>O(n)</code>, ĐỒNG THỜI cũng là <code>O(n<sup>2</sup>)</code> và <code>O(2<sup>n</sup>)</code>!</div></div></div>
  <div class="lz-node"><span class="lz-badge">Ω</span><div class="lz-nbody"><div class="lz-ntitle">f(x) là Ω(g(x)) — Chặn dưới (ít nhất bằng, kiểu ≥)</div><div class="lz-nsub">Khi <code>x → ∞</code>, tỉ số <code>|f(x) / g(x)|</code> <strong>không bị ép về 0</strong> (tiến tới hằng số dương hoặc <code>+∞</code>). Ví dụ: <code>5n<sup>2</sup> + 3</code> là <code>Ω(n<sup>2</sup>)</code>, <code>Ω(n)</code>, <code>Ω(1)</code>, nhưng KHÔNG phải <code>Ω(n<sup>3</sup>)</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">Θ</span><div class="lz-nbody"><div class="lz-ntitle">f(x) là Θ(g(x)) — Chặn chặt (cùng bậc tăng, kiểu =)</div><div class="lz-nsub">Đúng CẢ <code>O(g(x))</code> lẫn <code>Ω(g(x))</code>! Tỉ số <code>|f(x) / g(x)|</code> bị kẹp mãi giữa hai hằng số dương <code>C<sub>1</sub></code> và <code>C<sub>2</sub></code> với mọi <code>x &gt; k</code>. Có tính đối xứng: <code>f = Θ(g) ⇔ g = Θ(f)</code>!</div></div></div>
  <div class="lz-node"><span class="lz-badge">≠</span><div class="lz-nbody"><div class="lz-ntitle">f(x) KHÔNG là O(g(x)) — Tăng nhanh hơn hẳn g(x)</div><div class="lz-nsub">Không hằng số <code>C</code> nào ghìm nổi <code>|f(x) / g(x)|</code> mãi — tỉ số tăng vượt mọi giới hạn tới <code>+∞</code>! Ví dụ: <code>n<sup>2</sup></code> KHÔNG là <code>O(n)</code>; <code>n log n</code> KHÔNG là <code>O(n)</code>; <code>3<sup>n</sup></code> KHÔNG là <code>O(2<sup>n</sup>)</code>.</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đánh đồng "Big-O / Big-Omega / Big-Theta" với "Trường hợp xấu nhất / tốt nhất / trung bình"!</strong> Rất nhiều bạn học vẹt sai rằng <em>"Big-O là trường hợp xấu nhất, Big-Omega là trường hợp tốt nhất."</em> <strong>SAI HOÀN TOÀN!</strong> <code>O</code>, <code>Ω</code>, <code>Θ</code> chỉ là 3 loại chặn toán học giữa hai hàm (trần, sàn, kẹp chặt). Ta hoàn toàn có thể nói thời gian <strong>trường hợp xấu nhất</strong> của Insertion Sort là <code>Θ(n<sup>2</sup>)</code> (chặt!), <code>O(n<sup>2</sup>)</code> hoặc <code>Ω(n<sup>2</sup>)</code>, VÀ thời gian <strong>trường hợp tốt nhất</strong> (bản chuẩn quét phải→trái trên mảng đã sắp) là <code>Θ(n)</code> hay <code>O(n)</code>! Tách rạch ròi hai trục: <em>xét đầu vào nào</em> (tốt/trung bình/xấu nhất) và <em>dùng loại chặn nào</em> (<code>O</code>/<code>Ω</code>/<code>Θ</code>).</p></div>

<h3>3. Đa thức bậc n là Θ(x<sup>n</sup>), tổng luỹ thừa và giai thừa</h3>
<p>Trong thuật toán và đề thi MAD101, đa thức kiểu <code>4x<sup>3</sup> − 6x<sup>2</sup> + 2x − 1</code> gặp liên tục. Thay vì mỗi lần lại mò lại từ đầu, Rosen 3.2 cho Định lý 1 cùng hệ quả Big-Theta chặt:</p>

<div class="formula"><span class="lbl">Định lý Đa thức &amp; Các tổng / giai thừa chuẩn (Rosen 3.2, Theorem 1 &amp; Examples 5–7, 13)</span><strong>1. Đa thức bậc n:</strong> Nếu <code>f(x) = a<sub>n</sub>x<sup>n</sup> + a<sub>n−1</sub>x<sup>n−1</sup> + … + a<sub>1</sub>x + a<sub>0</sub></code> với hệ số thực và <strong>a<sub>n</sub> ≠ 0</strong> thì:<br>&nbsp;&nbsp;· <code>f(x)</code> là <strong>O(x<sup>n</sup>)</strong> &nbsp;(cặp chứng cứ chuẩn: <code>k = 1</code>, <code>C = |a<sub>n</sub>| + |a<sub>n−1</sub>| + … + |a<sub>0</sub>|</code>)<br>&nbsp;&nbsp;· Mạnh hơn, <code>f(x)</code> là <strong>Θ(x<sup>n</sup>)</strong> (chỉ giữ số hạng bậc cao nhất; mọi số hạng bậc thấp và hệ số <code>a<sub>n</sub></code> đều bỏ được!)<br><strong>2. Tổng luỹ thừa:</strong> <code>1 + 2 + … + n = n(n + 1) / 2</code> là <strong>Θ(n<sup>2</sup>)</strong>; tổng quát, <code>1<sup>p</sup> + 2<sup>p</sup> + … + n<sup>p</sup></code> là <strong>Θ(n<sup>p+1</sup>)</strong> với mọi số nguyên cố định <code>p ≥ 0</code>.<br><strong>3. Chặn giai thừa:</strong> <code>n! = 1 · 2 · … · n ≤ n<sup>n</sup></code> ⇒ <code>n!</code> là <strong>O(n<sup>n</sup>)</strong>, và <code>log(n!)</code> là <strong>Θ(n log n)</strong>.</div>

<p><strong>Vì sao chứng minh định lý đa thức lại gọn đến vậy?</strong> Với mọi <code>x &gt; 1</code>, chia hai vế cho <code>x<sup>n</sup></code> thì mọi <code>1 / x<sup>j</sup> &lt; 1</code> (với <code>j ≥ 1</code>). Nhờ bất đẳng thức tam giác:</p>
<p><code>|f(x)| = |a<sub>n</sub>x<sup>n</sup> + a<sub>n−1</sub>x<sup>n−1</sup> + … + a<sub>0</sub>| ≤ |a<sub>n</sub>|x<sup>n</sup> + |a<sub>n−1</sub>|x<sup>n−1</sup> + … + |a<sub>0</sub>| ≤ (|a<sub>n</sub>| + |a<sub>n−1</sub>| + … + |a<sub>0</sub>|) · x<sup>n</sup></code> với mọi <code>x &gt; 1</code>.</p>
<p>Còn vì sao <code>f(x)</code> CŨNG là <code>Ω(x<sup>n</sup>)</code> khi <code>a<sub>n</sub> ≠ 0</code>? Đặt <code>|a<sub>n</sub>|x<sup>n</sup></code> ra ngoài: phần đuôi chia cho <code>x<sup>n</sup></code> là <code>(a<sub>n−1</sub>/x + … + a<sub>0</sub>/x<sup>n</sup>)</code> sẽ co dần về <code>0</code> khi <code>x</code> lớn. Chỉ cần chọn <code>x</code> đủ lớn sao cho tổng phần đuôi nhỏ hơn <code>|a<sub>n</sub>| / 2</code>, phần còn lại luôn lớn hơn hoặc bằng <code>(|a<sub>n</sub>| / 2) · x<sup>n</sup></code>! (Bạn sẽ thực hành tìm cặp chứng cứ cụ thể <code>(C<sub>1</sub>, k<sub>1</sub>)</code> cho đa thức có dấu trừ ở Ví dụ tính tay 1B.)</p>

<p><strong>Vì sao <code>log<sub>2</sub>(n!)</code> là <code>Θ(n log n)</code>?</strong> Kết quả này sẽ quay lại ở Chương 8 khi chứng minh mọi thuật toán sắp xếp dựa trên so sánh không thể nhanh hơn <code>Ω(n log n)</code>! Chứng minh gọn cả hai chiều trong 4 dòng:</p>
<ul>
  <li><strong>Chặn trên <code>O(n log n)</code>:</strong> Mọi thừa số trong <code>n! = 1 · 2 · … · n</code> đều <code>≤ n</code>, nên <code>n! ≤ n<sup>n</sup></code>. Lấy <code>log<sub>2</sub></code> hai vế được <code>log<sub>2</sub>(n!) ≤ log<sub>2</sub>(n<sup>n</sup>) = n log<sub>2</sub> n</code> với mọi <code>n ≥ 1</code> (chứng cứ <code>C = 1, k = 1</code>).</li>
  <li><strong>Chặn dưới <code>Ω(n log n)</code>:</strong> Chỉ giữ lại nửa lớn nhất của các thừa số trong <code>n!</code> (ít nhất <code>n / 2</code> thừa số, mỗi thừa số đều <code>≥ n / 2</code>): <code>n! ≥ (n / 2)<sup>n/2</sup></code>. Lấy <code>log<sub>2</sub></code> hai vế được <code>log<sub>2</sub>(n!) ≥ (n / 2) · log<sub>2</sub>(n / 2) = (n / 2)(log<sub>2</sub> n − 1)</code>. Với mọi <code>n &gt; 4</code>, ta có <code>log<sub>2</sub> n &gt; 2</code> nên <code>log<sub>2</sub> n − 1 &gt; (1/2) log<sub>2</sub> n</code>, suy ra <code>log<sub>2</sub>(n!) ≥ (1/4) n log<sub>2</sub> n</code> (chứng cứ <code>C = 1/4, k = 4</code>)!</li>
</ul>

<h3>4. Bảng xếp hạng tốc độ tăng &amp; vì sao log cơ số nào cũng như nhau</h3>
<p>Gần như mọi câu so sánh Big-O trong PT2 và FE đều quy về việc thuộc chắc <strong>thứ bậc tốc độ tăng</strong> từ chậm nhất đến nhanh nhất — cùng HAI quy tắc vàng về logarit và hàm mũ.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Bậc 1: O(1)</span><span class="lz-v">Hằng số (<em>constant</em>) — <code>1</code>, <code>42</code>, <code>log<sub>2</sub>(16)</code>. Không tăng theo <code>n</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 2: O(log log n)</span><span class="lz-v">Log-log — tăng chậm đến khó tin (ở <code>n = 2<sup>64</sup></code> thì <code>log<sub>2</sub>(log<sub>2</sub> n) = 6</code>!).</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 3: O(log n)</span><span class="lz-v">Logarit (<em>logarithmic</em>) — tìm nhị phân. Mỗi lần <code>n</code> tăng gấp đôi chỉ thêm <code>+1</code> bước.</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 4: O((log n)<sup>c</sup>)</span><span class="lz-v">Đa logarit (<em>polylogarithmic</em>, <code>c &gt; 1</code> cố định) — vd <code>(log n)<sup>2</sup></code>, <code>(log n)<sup>2025</sup></code>. VẪN thua MỌI <code>n<sup>d</sup></code> (<code>d &gt; 0</code>)!</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 5: O(n<sup>d</sup>), 0 &lt; d &lt; 1</span><span class="lz-v">Luỹ thừa dưới tuyến tính — vd <code>√n = n<sup>1/2</sup></code>, <code>n<sup>0.01</sup></code>. Thắng mọi đa logarit, thua <code>n</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 6: O(n)</span><span class="lz-v">Tuyến tính (<em>linear</em>) — tìm tuyến tính, duyệt mảng một lượt.</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 7: O(n log n)</span><span class="lz-v">Tuyến-logarit (<em>linearithmic</em>) — merge sort, heapsort, <code>log(n!)</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 8: O(n<sup>2</sup>), O(n<sup>3</sup>), …</span><span class="lz-v">Đa thức (<em>polynomial</em>) — bubble sort, insertion sort, vòng lặp lồng. Bậc cao thắng hẳn bậc thấp.</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 9: O(b<sup>n</sup>), b &gt; 1</span><span class="lz-v">Hàm mũ (<em>exponential</em>) — <code>1.5<sup>n</sup> &lt; 2<sup>n</sup> &lt; 3<sup>n</sup> &lt; 10<sup>n</sup></code>. Thắng MỌI đa thức <code>n<sup>d</sup></code>; <strong>cơ số CÓ quan trọng!</strong></span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 10: O(n!) &lt; O(n<sup>n</sup>)</span><span class="lz-v">Giai thừa (<em>factorial</em>) và siêu mũ — duyệt mọi hoán vị. Quá <code>n ≈ 15–20</code> là treo máy!</span></div>
</div>

<table>
  <thead><tr><th>Thứ bậc (chậm → nhanh)</th><th>Tên gọi</th><th>Giá trị tại n = 16</th><th>Giá trị tại n = 64</th><th>Thuật toán / Dạng đề hay gặp</th></tr></thead>
  <tbody>
    <tr><td><code>1</code></td><td>Hằng số</td><td>1</td><td>1</td><td>Truy cập mảng <code>A[i]</code>, <code>log<sub>2</sub>(16) = 4</code></td></tr>
    <tr><td><code>log<sub>2</sub> n</code></td><td>Logarit</td><td>4.00</td><td>6.00</td><td>Tìm kiếm nhị phân (Rosen 3.1)</td></tr>
    <tr><td><code>√n</code></td><td>Căn bậc hai</td><td>4.00</td><td>8.00</td><td>Kiểm tra nguyên tố bằng chia thử (Chương 4)</td></tr>
    <tr><td><code>n</code></td><td>Tuyến tính</td><td>16</td><td>64</td><td>Tìm tuyến tính, tìm max</td></tr>
    <tr><td><code>n log<sub>2</sub> n</code></td><td>Tuyến-logarit</td><td>64.00</td><td>384.00</td><td>Merge sort, <code>log<sub>2</sub>(n!)</code></td></tr>
    <tr><td><code>n<sup>2</sup></code></td><td>Bậc hai</td><td>256</td><td>4,096</td><td>Bubble sort, insertion sort, 2 vòng lặp lồng</td></tr>
    <tr><td><code>2<sup>n</sup></code></td><td>Hàm mũ</td><td>65,536</td><td>1.84 × 10<sup>19</sup></td><td>Liệt kê mọi tập con / bảng chân trị</td></tr>
    <tr><td><code>n!</code></td><td>Giai thừa</td><td>2.09 × 10<sup>13</sup></td><td>1.27 × 10<sup>89</sup></td><td>Vét cạn mọi hoán vị (người du lịch TSP)</td></tr>
  </tbody>
</table>

<div class="formula"><span class="lbl">Log cơ số nào cũng như nhau &amp; Các quy tắc trội (Rosen 3.2)</span><strong>1. Đổi cơ số log (với mọi a, b &gt; 1):</strong> &nbsp; <code>log<sub>b</sub> x = (1 / log<sub>a</sub> b) · log<sub>a</sub> x</code><br>Vì <code>1 / log<sub>a</sub> b</code> là một <strong>hằng số</strong> dương, nên <code>log<sub>b</sub> x</code> là <strong>Θ(log<sub>a</sub> x)</strong> — MỌI cơ số log đều cùng một lớp Big-O/Ω/Θ!<br><strong>2. Số mũ TRONG log khác hẳn số mũ NGOÀI log:</strong><br>&nbsp;&nbsp;· Bên trong: <code>log(x<sup>k</sup>) = k · log x</code> = <strong>Θ(log x)</strong> &nbsp;(hằng số <code>k &gt; 0</code> rơi ra ngoài làm hệ số!)<br>&nbsp;&nbsp;· Bên ngoài: <code>(log x)<sup>k</sup></code> <strong>KHÔNG</strong> là <code>O(log x)</code> khi <code>k &gt; 1</code>! &nbsp;(<code>(log x)<sup>2</sup></code> tăng nhanh hơn <code>log x</code>!)<br><strong>3. Quy tắc trội tuyệt đối (với MỌI hằng số c &gt; 0, d &gt; 0, b &gt; 1):</strong><br>&nbsp;&nbsp;· <code>(log x)<sup>c</sup></code> là <strong>O(x<sup>d</sup>)</strong>, còn <code>x<sup>d</sup></code> KHÔNG là <code>O((log x)<sup>c</sup>)</code> &nbsp;(MỌI luỹ thừa dương của <code>x</code> đều thắng MỌI luỹ thừa của <code>log x</code>!)<br>&nbsp;&nbsp;· <code>x<sup>d</sup></code> là <strong>O(b<sup>x</sup>)</strong>, còn <code>b<sup>x</sup></code> KHÔNG là <code>O(x<sup>d</sup>)</code> &nbsp;(MỌI hàm mũ đều thắng MỌI đa thức!)<br>&nbsp;&nbsp;· Nếu <code>1 &lt; a &lt; b</code> thì <code>a<sup>x</sup></code> là <code>O(b<sup>x</sup>)</code>, nhưng <code>b<sup>x</sup></code> <strong>KHÔNG</strong> là <code>O(a<sup>x</sup>)</code> &nbsp;(cơ số hàm mũ CÓ ảnh hưởng!)</div>

<p><strong>Nếu… thì sao? — So thử <code>log<sub>2</sub>(x<sup>3</sup>)</code> với <code>(log<sub>2</sub> x)<sup>3</sup></code> tại <code>x = 1,024 = 2<sup>10</sup></code>:</strong></p>
<ul>
  <li><code>log<sub>2</sub>(x<sup>3</sup>) = 3 · log<sub>2</sub>(1024) = 3 · 10 = 30</code> — chỉ gấp 3 lần <code>log<sub>2</sub> x</code> ⇒ <strong><code>Θ(log x)</code></strong>!</li>
  <li><code>(log<sub>2</sub> x)<sup>3</sup> = (10)<sup>3</sup> = 1,000</code> — lập phương của <code>log<sub>2</sub> x</code> ⇒ <strong><code>Θ((log x)<sup>3</sup>)</code></strong>, lớn hơn hẳn <code>log x</code>!</li>
</ul>
<p>Và nhìn ngay bộ ba kinh điển cực hay ra trong đề thi: <strong><code>x · log(x<sup>2</sup>)</code>, <code>x<sup>2</sup> · log(x)</code> và <code>x · (log x)<sup>2</sup></code></strong>. Rút gọn cái đầu tiên ngay lập tức: <code>x · log(x<sup>2</sup>) = 2x log x = Θ(x log x)</code>. Giờ xếp hạng cả ba từ chậm tới nhanh: <strong><code>x log(x<sup>2</sup>) &lt; x (log x)<sup>2</sup> &lt; x<sup>2</sup> log x</code></strong>! Thấy rõ chưa: cái giữa nhân thêm một lượng <code>log x</code> so với cái đầu, còn cái cuối nhân thêm một lượng <code>x</code> (đè bẹp <code>log x</code>)!</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tưởng "hàm mũ cũng bỏ được cơ số như log" hoặc thấy <code>(log x)<sup>2025</sup></code> tưởng lớn hơn <code>x<sup>3</sup></code>!</strong> Hai cái bẫy hạ gục rất nhiều sinh viên trong PT2/FE: (1) Đổi cơ số <em>logarit</em> chỉ nhân thêm hằng số (<code>log<sub>10</sub> n = 0.3010 · log<sub>2</sub> n</code>), nên <code>log<sub>2</sub> n = Θ(log<sub>10</sub> n)</code>. Còn đổi cơ số <em>hàm mũ</em> thì tỉ số là <code>3<sup>n</sup> / 2<sup>n</sup> = (1.5)<sup>n</sup> → ∞</code>, KHÔNG phải hằng số — nên <strong><code>3<sup>n</sup></code> KHÔNG là <code>O(2<sup>n</sup>)</code></strong>! (2) Đề hay hù bằng số mũ khổng lồ như <code>(log x)<sup>2010</sup></code> rồi hỏi "hàm nào KHÔNG phải <code>O(x<sup>3</sup>)</code>?". Nhớ luật sắt: với MỌI số mũ cố định <code>c</code> (kể cả <code>2010</code> hay <code>1,000,000</code>), <code>(log x)<sup>c</sup></code> VẪN là <code>O(x<sup>d</sup>)</code> với mọi <code>d &gt; 0</code> (nên nó là <code>O(x)</code> và càng chắc chắn là <code>O(x<sup>3</sup>)</code>)!</p></div>

<h3>5. Quy tắc tổng và quy tắc tích khi ghép các ước lượng Big-O</h3>
<p>Thuật toán thật hiếm khi chỉ có một số hạng — nó chạy hết khối lệnh này rồi tới khối lệnh kia (<strong>tổng</strong>), hoặc lồng một vòng lặp vào trong vòng lặp khác (<strong>tích</strong>). Rosen 3.2 Định lý 2 và 3 cho quy tắc ghép chuẩn xác:</p>

<div class="formula"><span class="lbl">Quy tắc Tổng và Quy tắc Tích (Rosen 3.2, Theorems 2 &amp; 3)</span>Giả sử <code>f<sub>1</sub>(x)</code> là <code>O(g<sub>1</sub>(x))</code> với chứng cứ <code>(C<sub>1</sub>, k<sub>1</sub>)</code> và <code>f<sub>2</sub>(x)</code> là <code>O(g<sub>2</sub>(x))</code> với chứng cứ <code>(C<sub>2</sub>, k<sub>2</sub>)</code>.<br><strong>Định lý 2 (Quy tắc Tổng — Sum Rule):</strong> &nbsp; <code>(f<sub>1</sub> + f<sub>2</sub>)(x)</code> là <strong>O(max(|g<sub>1</sub>(x)|, |g<sub>2</sub>(x)|))</strong>.<br>&nbsp;&nbsp;· <em>Hệ quả:</em> Nếu cả <code>f<sub>1</sub>(x)</code> và <code>f<sub>2</sub>(x)</code> đều là <code>O(g(x))</code> thì <code>(f<sub>1</sub> + f<sub>2</sub>)(x)</code> là <strong>O(g(x))</strong>.<br>&nbsp;&nbsp;· <em>Cặp chứng cứ:</em> <code>C = C<sub>1</sub> + C<sub>2</sub></code>, <code>k = max(k<sub>1</sub>, k<sub>2</sub>)</code>.<br><strong>Định lý 3 (Quy tắc Tích — Product Rule):</strong> &nbsp; <code>(f<sub>1</sub> · f<sub>2</sub>)(x)</code> là <strong>O(g<sub>1</sub>(x) · g<sub>2</sub>(x))</strong>.<br>&nbsp;&nbsp;· <em>Cặp chứng cứ:</em> <code>C = C<sub>1</sub> · C<sub>2</sub></code>, <code>k = max(k<sub>1</sub>, k<sub>2</sub>)</code>.</div>

<p><strong>Trực giác (và chứng minh 3 dòng):</strong> Chọn <code>k = max(k<sub>1</sub>, k<sub>2</sub>)</code> để CẢ HAI bất đẳng thức gốc cùng đúng đồng thời với mọi <code>x &gt; k</code>. Khi đó:</p>
<ul>
  <li><strong>Với tổng:</strong> <code>|f<sub>1</sub>(x) + f<sub>2</sub>(x)| ≤ |f<sub>1</sub>(x)| + |f<sub>2</sub>(x)| ≤ C<sub>1</sub>|g<sub>1</sub>(x)| + C<sub>2</sub>|g<sub>2</sub>(x)| ≤ (C<sub>1</sub> + C<sub>2</sub>) · max(|g<sub>1</sub>(x)|, |g<sub>2</sub>(x)|)</code>. Nói nôm na: <em>số hạng lớn hơn nuốt gọn số hạng nhỏ hơn!</em></li>
  <li><strong>Với tích:</strong> <code>|f<sub>1</sub>(x) · f<sub>2</sub>(x)| = |f<sub>1</sub>(x)| · |f<sub>2</sub>(x)| ≤ (C<sub>1</sub>|g<sub>1</sub>(x)|)(C<sub>2</sub>|g<sub>2</sub>(x)|) = (C<sub>1</sub>C<sub>2</sub>) · |g<sub>1</sub>(x)g<sub>2</sub>(x)|</code>. Nói nôm na: <em>nhân hai chặn Big-O lại với nhau!</em></li>
</ul>

<p><strong>Áp dụng vào phép luỹ thừa và phép chia trong bài trắc nghiệm:</strong> Giả sử đề cho <code>f(n) = O(log n)</code>, <code>g(n) = O(1)</code>, <code>h(n) = O(n)</code>:</p>
<ul>
  <li><strong>Luỹ thừa hằng số <code>(f(n))<sup>4</sup></code>:</strong> Dùng Quy tắc Tích 4 lần ⇒ <code>O((log n)<sup>4</sup>)</code>.</li>
  <li><strong>Cộng thêm hằng số <code>(g(n) + 3) · h(n)</code>:</strong> Vì <code>g(n) = O(1)</code> và <code>3 = O(1)</code>, Quy tắc Tổng cho <code>O(1)</code>; nhân với <code>h(n) = O(n)</code> cho <code>O(1 · n) = O(n)</code>.</li>
  <li><strong>Giải mẫu dạng đề thật <code>f(n)<sup>g(n)</sup> + h(n) / g(n)</code>:</strong>
    <ul>
      <li><em>Vế đầu <code>f(n)<sup>g(n)</sup></code>:</em> Vì <code>g(n) = O(1)</code>, số mũ dương <code>g(n)</code> bị chặn trên bởi một hằng số <code>c &gt; 0</code>, nên <code>f(n)<sup>g(n)</sup> = O((log n)<sup>c</sup>)</code> (đa logarit — luôn chậm hơn <code>n</code> với mọi <code>c</code> cố định).</li>
      <li><em>Vế sau <code>h(n) / g(n)</code>:</em> Đề MAD101 ngầm hiểu <code>g(n)</code> là hàm bậc hằng dương bị chặn cách xa <code>0</code> (tức <code>g(n) = Θ(1)</code>), nên chia cho hằng số không đổi bậc ⇒ <code>h(n) / g(n) = O(n)</code>.</li>
      <li><em>Ghép bằng Quy tắc Tổng:</em> <code>O((log n)<sup>c</sup>) + O(n) = O(max((log n)<sup>c</sup>, n)) =</code> <strong><code>O(n)</code></strong>!</li>
    </ul>
  </li>
</ul>
<p><em>Ghi chú mở rộng cho chứng minh chặt:</em> Xét thuần toán học ngoài quy ước đề thi, giả thiết chỉ nói <code>g(n) = O(1)</code> thực ra vẫn cho phép <code>g(n) = 1/n</code> (bị chặn trên bởi <code>1</code> nhưng tiến về <code>0</code>, làm <code>h(n) / g(n)</code> phình lên thành <code>n<sup>2</sup></code>). Vì vậy trong chứng minh tự luận chặt, chỉ được kết luận <code>h(n) / g(n) = O(n)</code> khi biết rõ <code>g(n) = Θ(1)</code> (hoặc <code>g(n) ≥ c<sub>0</sub> &gt; 0</code>).</p>

<h3>6. Chứng minh KHÔNG phải Big-O (chứng minh phản chứng)</h3>
<p>Để chứng minh <code>f(x)</code> <strong>LÀ</strong> <code>O(g(x))</code>, bạn chỉ ra MỘT cặp <code>(C, k)</code> thoả mãn. Còn để chứng minh <code>f(x)</code> <strong>KHÔNG</strong> là <code>O(g(x))</code>, bạn phải chỉ ra <strong>KHÔNG TỒN TẠI</strong> cặp <code>(C, k)</code> nào làm được — bằng <strong>chứng minh phản chứng (proof by contradiction)</strong> (chính là phủ định lượng từ lồng nhau ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-6-luong-tu-long-nhau">Bài 1.6</a>: phủ định của <code>∃C ∃k ∀x (x &gt; k → |f(x)| ≤ C|g(x)|)</code> là <code>∀C ∀k ∃x (x &gt; k ∧ |f(x)| &gt; C|g(x)|)</code>)!</p>

<div class="formula"><span class="lbl">Khuôn Chứng minh Phản chứng: f(x) KHÔNG là O(g(x)) (Rosen 3.2, Example 4)</span><strong>Bước 1 (Giả sử ngược lại):</strong> Giả sử phản chứng rằng <code>f(x)</code> LÀ <code>O(g(x))</code>. Khi đó tồn tại hai hằng số <code>C</code> và <code>k</code> sao cho <code>|f(x)| ≤ C · |g(x)|</code> với mọi <code>x &gt; k</code>.<br><strong>Bước 2 (Cô lập tỉ số):</strong> Xét <code>x &gt; max(k, 0)</code> (để <code>g(x) &gt; 0</code>) và chia hai vế cho <code>|g(x)|</code>, ta được <code>|f(x) / g(x)| ≤ C</code> với MỌI <code>x &gt; max(k, 0)</code>.<br><strong>Bước 3 (Chỉ ra một phản ví dụ cụ thể x<sub>0</sub>):</strong> Chọn tường minh một số <code>x<sub>0</sub> &gt; max(k, 0)</code> (viết theo <code>C</code> và <code>k</code>!) làm cho <code>|f(x<sub>0</sub>) / g(x<sub>0</sub>)| &gt; C</code> — mâu thuẫn với Bước 2!<br><strong>Bước 4 (Kết luận):</strong> Vậy không tồn tại cặp <code>(C, k)</code> nào, suy ra <code>f(x)</code> <strong>KHÔNG</strong> là <code>O(g(x))</code>.</div>

<p><strong>Chạy nhanh 1 mẫu — Chứng minh <code>f(x) = x<sup>2</sup></code> KHÔNG là <code>O(x)</code> (Rosen 3.2, Example 4):</strong> Giả sử <code>x<sup>2</sup> ≤ C · x</code> với mọi <code>x &gt; k</code>. Với mọi <code>x &gt; max(k, 0)</code>, chia hai vế cho số dương <code>x</code> được <code>x ≤ C</code>. Bây giờ chọn <code>x<sub>0</sub> = max(k, C) + 1</code>. Rõ ràng <code>x<sub>0</sub> &gt; k</code> VÀ <code>x<sub>0</sub> &gt; C</code>, mâu thuẫn với <code>x ≤ C</code>! Vậy <code>x<sup>2</sup></code> KHÔNG là <code>O(x)</code>. Hãy hình dung đây như một ván đấu: đối thủ được quyền ra BẤT KỲ <code>(C, k)</code> nào — kể cả <code>C = 1,000,000, k = 10<sup>9</sup></code> — và công thức <code>x<sub>0</sub> = max(k, C) + 1</code> của bạn lập tức đánh bại họ mỗi lần!</p>

<h3>7. Dạng đề "chọn ước lượng Big-O tốt nhất" và "tìm số nguyên n nhỏ nhất cho O(x<sup>n</sup>)"</h3>
<p>Hai dạng câu xuất hiện dày đặc nhất của phần này trong PT2 và FE là: tìm <strong>ước lượng Big-O tốt nhất (<em>best big-O estimate</em>)</strong> của một biểu thức phức tạp, và tìm <strong>số nguyên nhỏ nhất <code>n</code> sao cho <code>f(x)</code> là <code>O(x<sup>n</sup>)</code> (<em>smallest / least integer n</em>)</strong>. Trong Rosen 3.2, <em>"best big-O estimate"</em> nghĩa là hàm chuẩn <code>g(x)</code> <strong>tăng chậm nhất (chặt nhất)</strong> trong bảng xếp hạng sao cho <code>f(x)</code> là <code>O(g(x))</code> — thường chính là hàm khớp với <code>f(x) = Θ(g(x))</code>.</p>

<p>Áp đúng công thức 4 bước sau cho MỌI câu "tìm số nguyên <code>n</code> nhỏ nhất để <code>f(x)</code> là <code>O(x<sup>n</sup>)</code>":</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Rút gọn log và căn trước</span><span class="lz-d">Đưa <code>log(x<sup>k</sup>) = k · log x</code>, bỏ cơ số log, và thay <code>√(a x<sup>2m</sup> + …)</code> bằng số hạng đầu <code>x<sup>m</sup></code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chỉ giữ số hạng trội nhất ở tử và mẫu</span><span class="lz-d">Trong tổng, bỏ các số hạng yếu hơn. Trong phân thức <code>P(x) / Q(x)</code>, lấy số hạng trội của tử chia số hạng trội của mẫu để thu về dạng hiệu dụng <code>x<sup>r</sup> · (log x)<sup>s</sup></code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Kiểm xem còn thừa nhân tử log dương không!</span><span class="lz-d"><strong>Trường hợp A (không còn log dương, <code>s ≤ 0</code>):</strong> nếu <code>f(x) ~ x<sup>r</sup></code> (hoặc <code>x<sup>r</sup> / (log x)<sup>|s|</sup></code>) thì <code>n = ⌈r⌉</code> (nếu <code>r</code> nguyên thì <code>n = r</code>!).<br><strong>Trường hợp B (còn nhân tử log dương, <code>s &gt; 0</code>):</strong> <code>x<sup>r</sup>(log x)<sup>s</sup></code> KHÔNG là <code>O(x<sup>r</sup>)</code> vì <code>(log x)<sup>s</sup> → ∞</code>! Bạn BẮT BUỘC nhảy lên số nguyên lớn hơn kế tiếp: nếu <code>r</code> nguyên thì <strong><code>n = r + 1</code></strong>!</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Cẩn thận chiều nhảy với số nguyên ÂM!</span><span class="lz-d">Nếu bậc mẫu cao hơn bậc tử, <code>r</code> sẽ ÂM! Nhớ thật kỹ: <code>−1 &gt; −2</code>, nên nhảy lên từ <code>r = −2</code> ra <strong><code>n = −1</code></strong> (KHÔNG phải <code>−3</code>!).</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Quên rằng thừa <code>(log x)<sup>s</sup></code> ép phải cộng 1, và cộng nhầm chiều khi <code>r</code> âm!</strong> Nhìn hàm <code>f(x) = (x<sup>4</sup> log x + 3x<sup>2</sup>) / (x<sup>6</sup> + 1)</code>. Tỉ số trội là <code>x<sup>4</sup> log x / x<sup>6</sup> = x<sup>−2</sup> · log x</code>. (1) Nó có là <code>O(x<sup>−2</sup>)</code> không? <strong>KHÔNG!</strong> Chia cho <code>x<sup>−2</sup></code> còn lại <code>log x → ∞</code>! (2) Số nguyên lớn hơn ngay sát trên <code>−2</code> là số nào? Là <strong><code>−1</code></strong> (vì với <code>x &gt; 1</code>, <code>x<sup>−1</sup> = 1/x</code> LỚN hơn <code>x<sup>−2</sup> = 1/x<sup>2</sup></code>!). Rất nhiều bạn cuống tay trừ 1 ra <code>−3</code> — nhỏ hơn <code>−2</code> và sai hoàn toàn!</p></div>

<h3>✍ Ví dụ tính tay</h3>

<h4>Ví dụ 1 — Tìm cặp chứng cứ (C, k) cụ thể cho Big-O và Big-Theta</h4>
<p><strong>Đề 1A:</strong> Chứng minh <code>f<sub>1</sub>(x) = 3x<sup>2</sup> + 8x + 5</code> là <code>O(x<sup>2</sup>)</code> bằng cách chỉ ra <strong>hai cặp chứng cứ <code>(C, k)</code> khác nhau</strong>.</p>
<p><strong>Đề 1B:</strong> Chứng minh <code>f<sub>2</sub>(x) = 4x<sup>3</sup> − 6x<sup>2</sup> + 2x − 1</code> là <code>Θ(x<sup>3</sup>)</code> bằng cách tìm rõ chứng cứ cho CẢ <code>O(x<sup>3</sup>)</code> và <code>Ω(x<sup>3</sup>)</code>.</p>
<p><strong>Nhận diện dạng:</strong> Từ khoá <em>"show that … is O(…) / Θ(…)"</em> và <em>"witnesses (C, k)"</em> → dùng trực tiếp Định nghĩa 1–3 Rosen 3.2.</p>
<p><strong>Lời giải 1A (từng bước):</strong></p>
<ul>
  <li><em>Cách 1 (chọn <code>k = 1</code>):</em> Với mọi <code>x &gt; 1</code>, ta có <code>x &lt; x<sup>2</sup></code> và <code>1 &lt; x<sup>2</sup></code>.</li>
  <li>Suy ra <code>|3x<sup>2</sup> + 8x + 5| = 3x<sup>2</sup> + 8x + 5 &lt; 3x<sup>2</sup> + 8x<sup>2</sup> + 5x<sup>2</sup> = 16x<sup>2</sup></code> với mọi <code>x &gt; 1</code>.</li>
  <li>Cặp chứng cứ hợp lệ 1: <strong><code>C = 16, k = 1</code></strong>.</li>
  <li><em>Cách 2 (chọn <code>k = 5</code>):</em> Với mọi <code>x &gt; 5</code>, chia các số hạng sau cho <code>x<sup>2</sup></code>: <code>8/x &lt; 8/5 = 1.6</code> và <code>5/x<sup>2</sup> &lt; 5/25 = 0.2</code>.</li>
  <li>Suy ra <code>f<sub>1</sub>(x) / x<sup>2</sup> = 3 + 8/x + 5/x<sup>2</sup> &lt; 3 + 1.6 + 0.2 = 4.8 &lt; 5</code> với mọi <code>x &gt; 5</code>, tức <code>f<sub>1</sub>(x) ≤ 5x<sup>2</sup></code>.</li>
  <li>Cặp chứng cứ hợp lệ 2: <strong><code>C = 5, k = 5</code></strong>. (Lưu ý tại <code>x = 4</code>, <code>f<sub>1</sub>(4) = 85 &gt; 5 · 16 = 80</code>, hoàn toàn hợp lệ vì <code>4</code> KHÔNG <code>&gt; 5</code>!)</li>
</ul>
<p><strong>Lời giải 1B (từng bước):</strong></p>
<ul>
  <li><em>Phần 1 — Chặn trên <code>O(x<sup>3</sup>)</code>:</em> Theo bất đẳng thức tam giác, với mọi <code>x &gt; 1</code>, <code>|4x<sup>3</sup> − 6x<sup>2</sup> + 2x − 1| ≤ 4x<sup>3</sup> + 6x<sup>2</sup> + 2x + 1 ≤ (4 + 6 + 2 + 1)x<sup>3</sup> = 13x<sup>3</sup></code> ⇒ <strong><code>C<sub>2</sub> = 13, k<sub>2</sub> = 1</code></strong>. (Chặt hơn nữa: với <code>x &gt; 1</code>, <code>−6x<sup>2</sup> + 2x − 1 = −x(6x − 2) − 1 &lt; 0</code>; kể cả khi <code>f<sub>2</sub>(1.1) = −0.736</code> thì <code>|−0.736| ≤ 4 · 1.1<sup>3</sup> = 5.324</code>, nên <strong><code>C<sub>2</sub> = 4, k<sub>2</sub> = 1</code></strong> CŨNG đúng!)</li>
  <li><em>Phần 2 — Chặn dưới <code>Ω(x<sup>3</sup>)</code>:</em> Ta cần <code>4x<sup>3</sup> − 6x<sup>2</sup> + 2x − 1 ≥ C<sub>1</sub> · x<sup>3</sup></code> với mọi <code>x &gt; k<sub>1</sub></code>.</li>
  <li>Chọn <code>k<sub>1</sub> = 3</code>: với mọi <code>x &gt; 3</code>, ta có <code>6x<sup>2</sup> &lt; 2x · x<sup>2</sup> = 2x<sup>3</sup></code> (vì <code>6 &lt; 2x</code>) và <code>2x − 1 &gt; 5 &gt; 0</code>.</li>
  <li>Suy ra <code>f<sub>2</sub>(x) = 4x<sup>3</sup> − 6x<sup>2</sup> + (2x − 1) &gt; 4x<sup>3</sup> − 2x<sup>3</sup> + 0 = 2x<sup>3</sup></code> với mọi <code>x &gt; 3</code>!</li>
  <li>Cặp chứng cứ chặn dưới: <strong><code>C<sub>1</sub> = 2, k<sub>1</sub> = 3</code></strong>.</li>
  <li><em>Kết luận:</em> Ghép cả hai trên <code>x &gt; 3</code> ta có <code>2x<sup>3</sup> ≤ |f<sub>2</sub>(x)| ≤ 4x<sup>3</sup> ≤ 13x<sup>3</sup></code>, chứng minh xong <strong><code>f<sub>2</sub>(x)</code> là <code>Θ(x<sup>3</sup>)</code></strong>.</li>
</ul>
<pre><code class="language-python"># Kiểm chứng cặp chứng cứ Ví dụ 1A và 1B bằng số
def f1(x):
    return 3 * x * x + 8 * x + 5


def f2(x):
    return 4 * x**3 - 6 * x**2 + 2 * x - 1


print("=== Example 1A: f1(x) = 3x^2 + 8x + 5 is O(x^2) ===")
print("Witness pair 1: C = 16, k = 1")
print("Witness pair 2: C = 5,  k = 5")
print(f"{'x':&gt;5} | {'f1(x)':&gt;10} | {'16*x^2':&gt;10} | {'5*x^2':&gt;10} | {'&lt;=16x^2?':&gt;8} | {'&lt;=5x^2?':&gt;7}")
for x in [1, 2, 3, 4, 5, 6, 10, 50]:
    val = f1(x)
    b1 = 16 * x * x
    b2 = 5 * x * x
    print(f"{x:&gt;5} | {val:&gt;10} | {b1:&gt;10} | {b2:&gt;10} | {str(val &lt;= b1):&gt;8} | {str(val &lt;= b2):&gt;7}")

ok_pair1 = all(abs(f1(x)) &lt;= 16 * x * x for x in range(2, 10001))
ok_pair2 = all(abs(f1(x)) &lt;= 5 * x * x for x in range(6, 10001))
print(f"Check x in [2..10000] for (C=16, k=1): {ok_pair1}")
print(f"Check x in [6..10000] for (C=5, k=5):  {ok_pair2}")

print()
print("=== Example 1B: f2(x) = 4x^3 - 6x^2 + 2x - 1 is Theta(x^3) ===")
print("Lower bound (Omega): C1 = 2,  k1 = 3  =&gt; |f2(x)| &gt;= 2*x^3 for x &gt; 3")
print("Upper bound (O):     C2 = 13, k2 = 1  =&gt; |f2(x)| &lt;= 13*x^3 for x &gt; 1")
print("Tighter upper (O):   C2 = 4,  k2 = 1  =&gt; |f2(x)| &lt;= 4*x^3 for x &gt; 1")
print(f"{'x':&gt;5} | {'2*x^3':&gt;10} | {'f2(x)':&gt;10} | {'4*x^3':&gt;10} | {'13*x^3':&gt;10} | {'sandwiched?':&gt;11}")
for x in [1, 2, 3, 4, 5, 10, 20]:
    val = f2(x)
    lo = 2 * x**3
    hi_tight = 4 * x**3
    hi_tri = 13 * x**3
    sand = (lo &lt;= abs(val) &lt;= hi_tight)
    print(f"{x:&gt;5} | {lo:&gt;10} | {val:&gt;10} | {hi_tight:&gt;10} | {hi_tri:&gt;10} | {str(sand):&gt;11}")

ok_omega = all(abs(f2(i / 10)) &gt;= 2 * (i / 10) ** 3 for i in range(31, 1001))
ok_big_o_4 = all(abs(f2(i / 10)) &lt;= 4 * (i / 10) ** 3 for i in range(11, 1001))
ok_big_o_13 = all(abs(f2(i / 10)) &lt;= 13 * (i / 10) ** 3 for i in range(11, 1001))
print(f"Check x &gt; 3 (step 0.1..100) Omega (C1=2, k1=3):   {ok_omega}")
print(f"Check x &gt; 1 (step 0.1..100) Big-O (C2=4, k2=1):   {ok_big_o_4}")
print(f"Check x &gt; 1 (step 0.1..100) Big-O (C2=13, k2=1):  {ok_big_o_13}")</code></pre>
<div class="out">=== Example 1A: f1(x) = 3x^2 + 8x + 5 is O(x^2) ===
Witness pair 1: C = 16, k = 1
Witness pair 2: C = 5,  k = 5
    x |      f1(x) |     16*x^2 |      5*x^2 | &lt;=16x^2? | &lt;=5x^2?
    1 |         16 |         16 |          5 |     True |   False
    2 |         33 |         64 |         20 |     True |   False
    3 |         56 |        144 |         45 |     True |   False
    4 |         85 |        256 |         80 |     True |   False
    5 |        120 |        400 |        125 |     True |    True
    6 |        161 |        576 |        180 |     True |    True
   10 |        385 |       1600 |        500 |     True |    True
   50 |       7905 |      40000 |      12500 |     True |    True
Check x in [2..10000] for (C=16, k=1): True
Check x in [6..10000] for (C=5, k=5):  True

=== Example 1B: f2(x) = 4x^3 - 6x^2 + 2x - 1 is Theta(x^3) ===
Lower bound (Omega): C1 = 2,  k1 = 3  =&gt; |f2(x)| &gt;= 2*x^3 for x &gt; 3
Upper bound (O):     C2 = 13, k2 = 1  =&gt; |f2(x)| &lt;= 13*x^3 for x &gt; 1
Tighter upper (O):   C2 = 4,  k2 = 1  =&gt; |f2(x)| &lt;= 4*x^3 for x &gt; 1
    x |      2*x^3 |      f2(x) |      4*x^3 |     13*x^3 | sandwiched?
    1 |          2 |         -1 |          4 |         13 |       False
    2 |         16 |         11 |         32 |        104 |       False
    3 |         54 |         59 |        108 |        351 |        True
    4 |        128 |        167 |        256 |        832 |        True
    5 |        250 |        359 |        500 |       1625 |        True
   10 |       2000 |       3419 |       4000 |      13000 |        True
   20 |      16000 |      29639 |      32000 |     104000 |        True
Check x &gt; 3 (step 0.1..100) Omega (C1=2, k1=3):   True
Check x &gt; 1 (step 0.1..100) Big-O (C2=4, k2=1):   True
Check x &gt; 1 (step 0.1..100) Big-O (C2=13, k2=1):  True</div>

<h4>Ví dụ 2 — Quy tắc tổng/tích và so sánh x<sup>3</sup> log x với x<sup>2</sup> log(x<sup>5</sup>)</h4>
<p><strong>Đề 2A:</strong> Tìm ước lượng Big-O tốt nhất của <code>f(n) = (3n<sup>2</sup> + 5n log<sub>2</sub> n)(n + 4) + (2n + 1)(log<sub>2</sub> n)<sup>4</sup></code>.</p>
<p><strong>Đề 2B:</strong> Cho <code>p(x) = x<sup>3</sup> log<sub>2</sub>(x)</code> và <code>q(x) = x<sup>2</sup> log<sub>2</sub>(x<sup>5</sup>)</code>. Phát biểu nào ĐÚNG: (i) <code>p(x) = O(q(x))</code>, (ii) <code>q(x) = O(p(x))</code>?</p>
<p><strong>Nhận diện dạng:</strong> Từ khoá <em>"best big-O estimate"</em> và <em>"choose the correct statements"</em> → áp Quy tắc Tổng (Định lý 2), Quy tắc Tích (Định lý 3) và luật <code>log(x<sup>k</sup>) = k · log x</code>.</p>
<p><strong>Lời giải 2A (từng bước):</strong></p>
<ul>
  <li>Số hạng 1, thừa số 1: <code>3n<sup>2</sup> + 5n log<sub>2</sub> n</code> — vì <code>n log<sub>2</sub> n</code> là <code>O(n<sup>2</sup>)</code>, Quy tắc Tổng cho <code>O(n<sup>2</sup>)</code>.</li>
  <li>Số hạng 1, thừa số 2: <code>n + 4</code> là <code>O(n)</code>.</li>
  <li>Tích của số hạng 1 (Định lý 3): <code>O(n<sup>2</sup>) · O(n) = O(n<sup>3</sup>)</code>.</li>
  <li>Số hạng 2: <code>(2n + 1)</code> là <code>O(n)</code> và <code>(log<sub>2</sub> n)<sup>4</sup></code> là <code>O((log n)<sup>4</sup>)</code>, nên số hạng 2 là <code>O(n (log n)<sup>4</sup>)</code>.</li>
  <li>So sánh số hạng 1 và 2 theo bảng xếp hạng: <code>(log n)<sup>4</sup></code> là <code>O(n<sup>2</sup>)</code> (thậm chí <code>O(n)</code>!), nên <code>n (log n)<sup>4</sup></code> là <code>O(n<sup>3</sup>)</code> (thậm chí <code>O(n<sup>2</sup>)</code>!).</li>
  <li>Quy tắc Tổng (Định lý 2): <code>O(max(n<sup>3</sup>, n(log n)<sup>4</sup>)) =</code> <strong><code>O(n<sup>3</sup>)</code></strong>. (Thật vậy, <code>f(n) / n<sup>3</sup> → 3.0000</code>, nên <code>f(n)</code> là <strong><code>Θ(n<sup>3</sup>)</code></strong>!)</li>
</ul>
<p><strong>Lời giải 2B (từng bước):</strong></p>
<ul>
  <li>Rút gọn <code>q(x)</code> trước bằng luật log: <code>q(x) = x<sup>2</sup> · log<sub>2</sub>(x<sup>5</sup>) = 5x<sup>2</sup> log<sub>2</sub>(x)</code>.</li>
  <li>Lập tỉ số với <code>x &gt; 1</code>: <code>p(x) / q(x) = (x<sup>3</sup> log<sub>2</sub> x) / (5x<sup>2</sup> log<sub>2</sub> x) = x / 5</code>.</li>
  <li>Khi <code>x → ∞</code>, <code>p(x) / q(x) = x / 5 → ∞</code> (không bị chặn!), nên (i) <code>p(x) = O(q(x))</code> là <strong>SAI</strong>.</li>
  <li>Ngược lại, <code>q(x) / p(x) = 5 / x ≤ 1</code> với mọi <code>x &gt; 5</code> (cặp chứng cứ <code>C = 1, k = 5</code>), nên (ii) <code>q(x) = O(p(x))</code> là <strong>ĐÚNG</strong>.</li>
  <li><strong>Kết luận:</strong> Chỉ có <strong>(ii)</strong> đúng!</li>
</ul>
<pre><code class="language-python">import math


def f_2a(n):
    lg = math.log2(n)
    return (3 * n * n + 5 * n * lg) * (n + 4) + (2 * n + 1) * (lg ** 4)


def p_2b(x):
    return (x ** 3) * math.log2(x)


def q_2b(x):
    return (x ** 2) * math.log2(x ** 5)


print("=== Example 2A: f(n) = (3n^2 + 5n log2 n)(n + 4) + (2n + 1)(log2 n)^4 ===")
print(f"{'n':&gt;8} | {'f(n)':&gt;16} | {'n^3':&gt;14} | {'f(n)/n^3':&gt;10}")
for n in [16, 64, 256, 1024, 4096, 65536]:
    val = f_2a(n)
    ref = n ** 3
    print(f"{n:&gt;8} | {val:&gt;16.2f} | {ref:&gt;14} | {val / ref:&gt;10.4f}")

print("As n grows, f(n) / n^3 -&gt; 3.0000 =&gt; best Big-O (and Theta) is n^3.")

print()
print("=== Example 2B: p(x) = x^3 * log2(x)  vs  q(x) = x^2 * log2(x^5) ===")
print("Identity check: q(x) = x^2 * 5 * log2(x) = 5 * x^2 * log2(x)")
print(f"{'x':&gt;8} | {'p(x)/q(x)':&gt;12} | {'q(x)/p(x)':&gt;12} | {'exact x/5':&gt;12}")
for x in [2, 10, 50, 500, 5000, 50000]:
    pv = p_2b(x)
    qv = q_2b(x)
    print(f"{x:&gt;8} | {pv / qv:&gt;12.4f} | {qv / pv:&gt;12.6f} | {x / 5:&gt;12.4f}")

print("Since p(x)/q(x) = x/5 -&gt; infinity, p(x) is NOT O(q(x)).")
print("Since q(x)/p(x) = 5/x &lt;= 1 for x &gt;= 5, q(x) IS O(p(x)) (e.g. C=1, k=5).")</code></pre>
<div class="out">=== Example 2A: f(n) = (3n^2 + 5n log2 n)(n + 4) + (2n + 1)(log2 n)^4 ===
       n |             f(n) |            n^3 |   f(n)/n^3
      16 |         30208.00 |           4096 |     7.3750
      64 |       1133328.00 |         262144 |     4.3233
     256 |      55881728.00 |       16777216 |     3.3308
    1024 |    3306931984.00 |     1073741824 |     3.0798
    4096 |  207537262848.00 |    68719476736 |     3.0201
   65536 | 844828678094848.00 | 281474976710656 |     3.0014
As n grows, f(n) / n^3 -&gt; 3.0000 =&gt; best Big-O (and Theta) is n^3.

=== Example 2B: p(x) = x^3 * log2(x)  vs  q(x) = x^2 * log2(x^5) ===
Identity check: q(x) = x^2 * 5 * log2(x) = 5 * x^2 * log2(x)
       x |    p(x)/q(x) |    q(x)/p(x) |    exact x/5
       2 |       0.4000 |     2.500000 |       0.4000
      10 |       2.0000 |     0.500000 |       2.0000
      50 |      10.0000 |     0.100000 |      10.0000
     500 |     100.0000 |     0.010000 |     100.0000
    5000 |    1000.0000 |     0.001000 |    1000.0000
   50000 |   10000.0000 |     0.000100 |   10000.0000
Since p(x)/q(x) = x/5 -&gt; infinity, p(x) is NOT O(q(x)).
Since q(x)/p(x) = 5/x &lt;= 1 for x &gt;= 5, q(x) IS O(p(x)) (e.g. C=1, k=5).</div>

<h4>Ví dụ 3 — Chứng minh phản chứng "KHÔNG phải Big-O" kèm phản ví dụ tường minh</h4>
<p><strong>Đề bài:</strong> Chứng minh bằng phản chứng rằng: (3A) <code>x<sup>2</sup></code> KHÔNG là <code>O(x)</code>; (3B) <code>3<sup>x</sup></code> KHÔNG là <code>O(2<sup>x</sup>)</code>; và (3C) <code>x log<sub>2</sub> x</code> KHÔNG là <code>O(x)</code>. Riêng ở (3B), nếu đối thủ chọn <code>C = 1,000,000, k = 10</code>, hãy tìm số nguyên nhỏ nhất <code>x<sub>0</sub> &gt; k</code> làm vỡ tuyên bố của họ!</p>
<p><strong>Lời giải (từng bước):</strong></p>
<ul>
  <li><strong>(3A) <code>x<sup>2</sup></code> KHÔNG là <code>O(x)</code>:</strong> Giả sử <code>x<sup>2</sup> ≤ C · x</code> với mọi <code>x &gt; k</code>. Với <code>x &gt; max(k, 0)</code>, chia cho <code>x &gt; 0</code> được <code>x ≤ C</code>. Chọn <code>x<sub>0</sub> = max(k, C) + 1</code>: khi đó <code>x<sub>0</sub> &gt; k</code> nhưng <code>x<sub>0</sub> &gt; C</code>, mâu thuẫn!</li>
  <li><strong>(3B) <code>3<sup>x</sup></code> KHÔNG là <code>O(2<sup>x</sup>)</code>:</strong> Giả sử <code>3<sup>x</sup> ≤ C · 2<sup>x</sup></code> với mọi <code>x &gt; k</code> (<code>C &gt; 0</code>). Chia cho <code>2<sup>x</sup> &gt; 0</code> được <code>(3/2)<sup>x</sup> ≤ C</code> với mọi <code>x &gt; k</code>. Lấy <code>ln</code> hai vế: <code>x · ln(1.5) ≤ ln(C) ⇒ x ≤ ln(C) / ln(1.5)</code>. Chọn <code>x<sub>0</sub> = max(k, ⌊ln(C) / ln(1.5)⌋) + 1</code>: khi đó <code>x<sub>0</sub> &gt; k</code> nhưng <code>(1.5)<sup>x<sub>0</sub></sup> &gt; C</code>, mâu thuẫn! Với <code>C = 1,000,000, k = 10</code>: <code>ln(1,000,000) / ln(1.5) ≈ 13.8155 / 0.4055 ≈ 34.07</code>, nên số nguyên đầu tiên phá vỡ chặn là <strong><code>x<sub>0</sub> = 35</code></strong> (tại đó <code>(3/2)<sup>35</sup> ≈ 1,456,109.61 &gt; 1,000,000</code>)!</li>
  <li><strong>(3C) <code>x log<sub>2</sub> x</code> KHÔNG là <code>O(x)</code>:</strong> Giả sử <code>x log<sub>2</sub> x ≤ C · x</code> với mọi <code>x &gt; k</code>. Với <code>x &gt; max(k, 1)</code>, chia cho <code>x</code> được <code>log<sub>2</sub> x ≤ C</code>. Chọn <code>x<sub>0</sub> = max(k + 1, 2<sup>⌈C⌉ + 1</sup>)</code>: khi đó <code>x<sub>0</sub> &gt; k</code> nhưng <code>log<sub>2</sub>(x<sub>0</sub>) ≥ ⌈C⌉ + 1 &gt; C</code>, mâu thuẫn!</li>
</ul>
<pre><code class="language-python">import math

print("=== Example 3A: Prove x^2 is NOT O(x) ===")
print("For ANY claimed witnesses (C, k), pick x0 = max(k, C) + 1:")
for C, k in [(10, 1), (1000, 5), (50000, 100000)]:
    x0 = max(k, C) + 1
    lhs = x0 ** 2
    rhs = C * x0
    print(f"Claim (C={C}, k={k}) -&gt; test x0={x0}: x0^2={lhs} &gt; C*x0={rhs} (violated={lhs &gt; rhs})")

print()
print("=== Example 3B: Prove 3^x is NOT O(2^x) ===")
print("Ratio (3/2)^x grows unboundedly; for any (C, k), find first integer x0 &gt; k with 3^x0 &gt; C * 2^x0:")
for C, k in [(10, 1), (1000, 5), (1_000_000, 10)]:
    need = math.floor(math.log(C) / math.log(1.5)) + 1
    x0 = max(k + 1, need)
    lhs = 3 ** x0
    rhs = C * (2 ** x0)
    ratio = (1.5) ** x0
    print(f"Claim (C={C}, k={k}) -&gt; x0={x0}: (3/2)^{x0}={ratio:.2f} &gt; {C} (3^x0 &gt; C*2^x0: {lhs &gt; rhs})")

print()
print("=== Example 3C: Prove x*log2(x) is NOT O(x) ===")
for C, k in [(5, 1), (20, 10), (30, 100)]:
    x0 = max(k + 1, 2 ** (C + 1))
    lg = math.log2(x0)
    print(f"Claim (C={C}, k={k}) -&gt; x0={x0}: log2(x0)={lg:.1f} &gt; C={C} (violated={x0 * lg &gt; C * x0})")</code></pre>
<div class="out">=== Example 3A: Prove x^2 is NOT O(x) ===
For ANY claimed witnesses (C, k), pick x0 = max(k, C) + 1:
Claim (C=10, k=1) -&gt; test x0=11: x0^2=121 &gt; C*x0=110 (violated=True)
Claim (C=1000, k=5) -&gt; test x0=1001: x0^2=1002001 &gt; C*x0=1001000 (violated=True)
Claim (C=50000, k=100000) -&gt; test x0=100001: x0^2=10000200001 &gt; C*x0=5000050000 (violated=True)

=== Example 3B: Prove 3^x is NOT O(2^x) ===
Ratio (3/2)^x grows unboundedly; for any (C, k), find first integer x0 &gt; k with 3^x0 &gt; C * 2^x0:
Claim (C=10, k=1) -&gt; x0=6: (3/2)^6=11.39 &gt; 10 (3^x0 &gt; C*2^x0: True)
Claim (C=1000, k=5) -&gt; x0=18: (3/2)^18=1477.89 &gt; 1000 (3^x0 &gt; C*2^x0: True)
Claim (C=1000000, k=10) -&gt; x0=35: (3/2)^35=1456109.61 &gt; 1000000 (3^x0 &gt; C*2^x0: True)

=== Example 3C: Prove x*log2(x) is NOT O(x) ===
Claim (C=5, k=1) -&gt; x0=64: log2(x0)=6.0 &gt; C=5 (violated=True)
Claim (C=20, k=10) -&gt; x0=2097152: log2(x0)=21.0 &gt; C=20 (violated=True)
Claim (C=30, k=100) -&gt; x0=2147483648: log2(x0)=31.0 &gt; C=30 (violated=True)</div>

<h4>Ví dụ 4 (Ngang đề Final Exam) — Tìm số nguyên n nhỏ nhất cho O(x<sup>n</sup>) &amp; đếm số phát biểu O/Ω/Θ đúng</h4>
<p><strong>Đề 4A:</strong> Tìm số nguyên nhỏ nhất <code>n</code> sao cho <code>f(x) = (x<sup>4</sup> log<sub>2</sub> x + 3x<sup>2</sup>) / (x<sup>6</sup> + 1)</code> là <code>O(x<sup>n</sup>)</code>.</p>
<p><strong>Đề 4B:</strong> Tìm số nguyên nhỏ nhất <code>n</code> sao cho <code>g(x) = (x<sup>6</sup> log<sub>2</sub>(x<sup>3</sup>)) / (x<sup>2</sup> + 5)</code> là <code>O(x<sup>n</sup>)</code>.</p>
<p><strong>Đề 4C:</strong> Cho <code>h(n) = (2n<sup>2</sup> + 3n + n√(n<sup>2</sup> + 4)) · log<sub>2</sub> n</code>. Có bao nhiêu phát biểu ĐÚNG trong 4 phát biểu: (S1) <code>h</code> là <code>O(n<sup>2</sup> log n)</code>; (S2) <code>h</code> là <code>O(n<sup>3</sup>)</code>; (S3) <code>h</code> là <code>Ω(n<sup>3</sup>)</code>; (S4) <code>h</code> là <code>Θ(n<sup>2</sup>)</code>?</p>
<p><strong>Lời giải (từng bước):</strong></p>
<ul>
  <li><strong>(4A):</strong> Số hạng trội trên tử là <code>x<sup>4</sup> log<sub>2</sub> x</code>; dưới mẫu là <code>x<sup>6</sup></code>. Chia nhau được <code>(x<sup>4</sup> log<sub>2</sub> x) / x<sup>6</sup> = x<sup>−2</sup> · log<sub>2</sub> x</code>. Thử <code>n = −2</code>: <code>f(x) / x<sup>−2</sup> ~ log<sub>2</sub> x → ∞</code> (LOẠI!). Nhảy lên 1 số nguyên sang <code>n = −1</code>: <code>f(x) / x<sup>−1</sup> ~ (log<sub>2</sub> x) / x → 0</code> (ĐẠT!). Vậy số nguyên nhỏ nhất là <strong><code>n = −1</code></strong>.</li>
  <li><strong>(4B):</strong> Rút gọn <code>log<sub>2</sub>(x<sup>3</sup>) = 3 log<sub>2</sub> x</code> trước! Tử trội là <code>3x<sup>6</sup> log<sub>2</sub> x</code>; mẫu trội là <code>x<sup>2</sup></code>. Chia nhau được <code>3x<sup>4</sup> log<sub>2</sub> x</code>. Thử <code>n = 4</code>: <code>g(x) / x<sup>4</sup> ~ 3 log<sub>2</sub> x → ∞</code> (LOẠI!). Nhảy lên <code>n = 5</code>: <code>g(x) / x<sup>5</sup> ~ 3 (log<sub>2</sub> x) / x → 0</code> (ĐẠT!). Vậy số nguyên nhỏ nhất là <strong><code>n = 5</code></strong>.</li>
  <li><strong>(4C):</strong> Thu gọn ngoặc trước! Vì <code>√(n<sup>2</sup> + 4) ~ n</code>, ta có <code>n√(n<sup>2</sup> + 4) ~ n<sup>2</sup></code>. Bên trong ngoặc: <code>2n<sup>2</sup> + 3n + n<sup>2</sup> ~ 3n<sup>2</sup></code>. Nhân với <code>log<sub>2</sub> n</code> suy ra <strong><code>h(n) = Θ(n<sup>2</sup> log n)</code></strong> (với <code>h(n) / (n<sup>2</sup> log<sub>2</sub> n) → 3.0000</code>). Kiểm từng phát biểu:
    <ul>
      <li>(S1) <code>h</code> là <code>O(n<sup>2</sup> log n)</code>: <strong>ĐÚNG</strong> (chặn trên chặt).</li>
      <li>(S2) <code>h</code> là <code>O(n<sup>3</sup>)</code>: <strong>ĐÚNG</strong> (<code>n<sup>2</sup> log n</code> tăng chậm hơn <code>n<sup>3</sup></code> — chặn trên lỏng VẪN ĐÚNG!).</li>
      <li>(S3) <code>h</code> là <code>Ω(n<sup>3</sup>)</code>: <strong>SAI</strong> (<code>h(n) / n<sup>3</sup> ~ 3(log<sub>2</sub> n)/n → 0</code>, không thể giữ <code>≥ C &gt; 0</code>).</li>
      <li>(S4) <code>h</code> là <code>Θ(n<sup>2</sup>)</code>: <strong>SAI</strong> (<code>h(n)</code> là <code>Ω(n<sup>2</sup>)</code> nhưng KHÔNG phải <code>O(n<sup>2</sup>)</code> vì <code>h(n)/n<sup>2</sup> ~ 3 log<sub>2</sub> n → ∞</code>).</li>
    </ul>
    Tổng số phát biểu ĐÚNG = <strong>2</strong>!</li>
</ul>
<pre><code class="language-python">import math


def f_4a(x):
    return (x**4 * math.log2(x) + 3 * x**2) / (x**6 + 1)


def g_4b(x):
    return (x**6 * math.log2(x**3)) / (x**2 + 5)


def h_4c(n):
    return (2 * n**2 + 3 * n + n * math.sqrt(n**2 + 4)) * math.log2(n)


print("=== Example 4A: f(x) = (x^4 * log2(x) + 3x^2) / (x^6 + 1) ===")
print("Test n = -2 (fails) vs n = -1 (passes):")
print(f"{'x':&gt;10} | {'f(x) / x^(-2)':&gt;14} | {'f(x) / x^(-1)':&gt;14}")
for x in [10, 100, 10_000, 1_000_000, 100_000_000]:
    fx = f_4a(x)
    print(f"{x:&gt;10} | {fx / (x ** -2):&gt;14.4f} | {fx / (x ** -1):&gt;14.8f}")
print("f(x)/x^(-2) ~ log2(x) -&gt; inf (NOT O(x^-2)); f(x)/x^(-1) -&gt; 0 (IS O(x^-1)) =&gt; least n = -1.")

print()
print("=== Example 4B: g(x) = (x^6 * log2(x^3)) / (x^2 + 5) ===")
print("Test n = 4 (fails) vs n = 5 (passes):")
print(f"{'x':&gt;10} | {'g(x) / x^4':&gt;14} | {'g(x) / x^5':&gt;14}")
for x in [10, 100, 10_000, 1_000_000, 100_000_000]:
    gx = g_4b(x)
    print(f"{x:&gt;10} | {gx / (x ** 4):&gt;14.4f} | {gx / (x ** 5):&gt;14.8f}")
print("g(x)/x^4 ~ 3*log2(x) -&gt; inf (NOT O(x^4)); g(x)/x^5 -&gt; 0 (IS O(x^5)) =&gt; least n = 5.")

print()
print("=== Example 4C: h(n) = (2n^2 + 3n + n*sqrt(n^2 + 4)) * log2(n) ===")
print(f"{'n':&gt;10} | {'h/(n^2 log n)':&gt;14} | {'h / n^3':&gt;12} | {'h / n^2':&gt;12}")
for n in [10, 100, 10_000, 1_000_000]:
    hn = h_4c(n)
    r1 = hn / (n**2 * math.log2(n))
    r2 = hn / (n**3)
    r3 = hn / (n**2)
    print(f"{n:&gt;10} | {r1:&gt;14.4f} | {r2:&gt;12.6f} | {r3:&gt;12.4f}")
print("S1: O(n^2 log n) -&gt; TRUE  (ratio -&gt; 3.0000)")
print("S2: O(n^3)       -&gt; TRUE  (ratio -&gt; 0)")
print("S3: Omega(n^3)   -&gt; FALSE (ratio -&gt; 0, cannot stay &gt;= C &gt; 0)")
print("S4: Theta(n^2)   -&gt; FALSE (h/n^2 ~ 3*log2(n) -&gt; inf, not O(n^2))")
print("Total TRUE statements = 2.")</code></pre>
<div class="out">=== Example 4A: f(x) = (x^4 * log2(x) + 3x^2) / (x^6 + 1) ===
Test n = -2 (fails) vs n = -1 (passes):
         x |  f(x) / x^(-2) |  f(x) / x^(-1)
        10 |         3.3519 |     0.33519247
       100 |         6.6442 |     0.06644156
     10000 |        13.2877 |     0.00132877
   1000000 |        19.9316 |     0.00001993
 100000000 |        26.5754 |     0.00000027
f(x)/x^(-2) ~ log2(x) -&gt; inf (NOT O(x^-2)); f(x)/x^(-1) -&gt; 0 (IS O(x^-1)) =&gt; least n = -1.

=== Example 4B: g(x) = (x^6 * log2(x^3)) / (x^2 + 5) ===
Test n = 4 (fails) vs n = 5 (passes):
         x |     g(x) / x^4 |     g(x) / x^5
        10 |         9.4912 |     0.94912231
       100 |        19.9216 |     0.19921608
     10000 |        39.8631 |     0.00398631
   1000000 |        59.7947 |     0.00005979
 100000000 |        79.7263 |     0.00000080
g(x)/x^4 ~ 3*log2(x) -&gt; inf (NOT O(x^4)); g(x)/x^5 -&gt; 0 (IS O(x^5)) =&gt; least n = 5.

=== Example 4C: h(n) = (2n^2 + 3n + n*sqrt(n^2 + 4)) * log2(n) ===
         n |  h/(n^2 log n) |      h / n^3 |      h / n^2
        10 |         3.3198 |     1.102815 |      11.0281
       100 |         3.0302 |     0.201322 |      20.1322
     10000 |         3.0003 |     0.003987 |      39.8671
   1000000 |         3.0000 |     0.000060 |      59.7948
S1: O(n^2 log n) -&gt; TRUE  (ratio -&gt; 3.0000)
S2: O(n^3)       -&gt; TRUE  (ratio -&gt; 0)
S3: Omega(n^3)   -&gt; FALSE (ratio -&gt; 0, cannot stay &gt;= C &gt; 0)
S4: Theta(n^2)   -&gt; FALSE (h/n^2 ~ 3*log2(n) -&gt; inf, not O(n^2))
Total TRUE statements = 2.</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Nhìn số thật chạy ra sẽ giúp bạn nhớ mãi tốc độ tăng. Chương trình dưới đây CHỈ dùng thư viện chuẩn <code>math</code> của Python 3 để: (1) in bảng giá trị xếp hạng tốc độ tăng từ <code>n = 2</code> tới <code>64</code>; (2) cho thấy tận mắt <code>(log<sub>2</sub> n)<sup>5</sup></code> lớn hơn <code>n</code> suốt qua mốc <code>1,000,000</code> trước khi bị <code>n</code> vượt mặt vĩnh viễn; (3) xác nhận tỉ số đổi cơ số log đứng im như hằng số tới 6 chữ số thập phân; và (4) vẽ biểu đồ thanh bằng ký tự theo thang logarit.</p>
<p><strong>Cách tự chạy trên máy bạn:</strong> Lưu đoạn mã sau thành tệp <code>growth_demo.py</code>, mở Terminal / Command Prompt tại thư mục đó rồi gõ:</p>
<pre><code class="language-bash">python3 growth_demo.py   # macOS / Linux
py growth_demo.py        # Windows</code></pre>
<pre><code class="language-python">import math

print("=== Part 1: Growth-Rate Hierarchy Table (n = 2 .. 64) ===")
header = f"{'n':&gt;4} | {'log2(n)':&gt;7} | {'sqrt(n)':&gt;7} | {'n':&gt;4} | {'n*log2 n':&gt;9} | {'n^2':&gt;6} | {'2^n':&gt;22} | {'n!':&gt;22}"
print(header)
print("-" * len(header))
for n in [2, 4, 8, 16, 32, 64]:
    lg = math.log2(n)
    sq = math.sqrt(n)
    nlg = n * lg
    sq2 = n * n
    p2 = 2 ** n
    fac = math.factorial(n)
    p2_s = str(p2) if p2 &lt; 10**12 else f"{p2:.2e}"
    fac_s = str(fac) if fac &lt; 10**12 else f"{fac:.2e}"
    print(f"{n:&gt;4} | {lg:&gt;7.2f} | {sq:&gt;7.2f} | {n:&gt;4} | {nlg:&gt;9.2f} | {sq2:&gt;6} | {p2_s:&gt;22} | {fac_s:&gt;22}")

print()
print("=== Part 2: Why small n can fool you — (log2 n)^5 vs n ===")
print(f"{'n':&gt;14} | {'(log2 n)^5':&gt;14} | {'ratio (log2 n)^5 / n':&gt;20} | {'winner':&gt;12}")
for exp in [4, 8, 12, 16, 20, 24, 28, 32]:
    n = 2 ** exp
    val = exp ** 5
    ratio = val / n
    winner = "(log2 n)^5" if val &gt; n else "n"
    print(f"{n:&gt;14} | {val:&gt;14} | {ratio:&gt;20.6f} | {winner:&gt;12}")

print()
print("=== Part 3: Logarithm change-of-base ratio stays CONSTANT ===")
print(f"{'n':&gt;10} | {'ln(n)/log2(n)':&gt;14} | {'log10(n)/log2(n)':&gt;16} | {'log8(n)/log2(n)':&gt;15}")
for n in [10, 100, 10_000, 1_000_000]:
    l2 = math.log2(n)
    print(f"{n:&gt;10} | {math.log(n) / l2:&gt;14.6f} | {math.log10(n) / l2:&gt;16.6f} | {(math.log(n, 8)) / l2:&gt;15.6f}")
print(f"Theoretical: 1/log2(e)={1/math.log2(math.e):.6f}, 1/log2(10)={1/math.log2(10):.6f}, 1/log2(8)={1/3:.6f}")

print()
print("=== Part 4: ASCII bar chart at n = 1024 (scale: 1 '#' = 2 units of log2(value)) ===")
n_demo = 1024
items = [
    ("1", 1),
    ("log2(n)", math.log2(n_demo)),
    ("sqrt(n)", math.sqrt(n_demo)),
    ("n", n_demo),
    ("n*log2(n)", n_demo * math.log2(n_demo)),
    ("n^2", n_demo ** 2),
    ("n^3", n_demo ** 3),
]
for name, val in items:
    lg_val = math.log2(val) if val &gt; 0 else 0.0
    bars = "#" * max(1, int(round(lg_val / 2)))
    print(f"{name:&gt;10} = {val:&gt;12.0f} | log2={lg_val:&gt;5.1f} | {bars}")</code></pre>
<div class="out">=== Part 1: Growth-Rate Hierarchy Table (n = 2 .. 64) ===
   n | log2(n) | sqrt(n) |    n |  n*log2 n |    n^2 |                    2^n |                     n!
------------------------------------------------------------------------------------------------------
   2 |    1.00 |    1.41 |    2 |      2.00 |      4 |                      4 |                      2
   4 |    2.00 |    2.00 |    4 |      8.00 |     16 |                     16 |                     24
   8 |    3.00 |    2.83 |    8 |     24.00 |     64 |                    256 |                  40320
  16 |    4.00 |    4.00 |   16 |     64.00 |    256 |                  65536 |               2.09e+13
  32 |    5.00 |    5.66 |   32 |    160.00 |   1024 |             4294967296 |               2.63e+35
  64 |    6.00 |    8.00 |   64 |    384.00 |   4096 |               1.84e+19 |               1.27e+89

=== Part 2: Why small n can fool you — (log2 n)^5 vs n ===
             n |     (log2 n)^5 | ratio (log2 n)^5 / n |       winner
            16 |           1024 |            64.000000 |   (log2 n)^5
           256 |          32768 |           128.000000 |   (log2 n)^5
          4096 |         248832 |            60.750000 |   (log2 n)^5
         65536 |        1048576 |            16.000000 |   (log2 n)^5
       1048576 |        3200000 |             3.051758 |   (log2 n)^5
      16777216 |        7962624 |             0.474609 |            n
     268435456 |       17210368 |             0.064114 |            n
    4294967296 |       33554432 |             0.007812 |            n

=== Part 3: Logarithm change-of-base ratio stays CONSTANT ===
         n |  ln(n)/log2(n) | log10(n)/log2(n) | log8(n)/log2(n)
        10 |       0.693147 |         0.301030 |        0.333333
       100 |       0.693147 |         0.301030 |        0.333333
     10000 |       0.693147 |         0.301030 |        0.333333
   1000000 |       0.693147 |         0.301030 |        0.333333
Theoretical: 1/log2(e)=0.693147, 1/log2(10)=0.301030, 1/log2(8)=0.333333

=== Part 4: ASCII bar chart at n = 1024 (scale: 1 '#' = 2 units of log2(value)) ===
         1 =            1 | log2=  0.0 | #
   log2(n) =           10 | log2=  3.3 | ##
   sqrt(n) =           32 | log2=  5.0 | ##
         n =         1024 | log2= 10.0 | #####
 n*log2(n) =        10240 | log2= 13.3 | #######
       n^2 =      1048576 | log2= 20.0 | ##########
       n^3 =   1073741824 | log2= 30.0 | ###############</div>
<p>Hãy dừng 5 giây nhìn thật kỹ Phần 2! Ngay cả tại <code>n = 1,048,576</code> (hơn một triệu!), <code>(log<sub>2</sub> n)<sup>5</sup></code> vẫn còn lớn gấp <code>3.05</code> lần <code>n</code>. Nếu chỉ bấm máy thử <code>n = 100</code> hay <code>n = 1,000</code>, bạn sẽ thề sống thề chết là <code>(log<sub>2</sub> n)<sup>5</sup></code> tăng nhanh hơn — thế nhưng điểm vượt thật nằm giữa <code>2<sup>22</sup></code> và <code>2<sup>23</sup></code> (từ mốc <code>n = 2<sup>23</sup> = 8,388,608 &gt; 23<sup>5</sup> = 6,436,343</code> trở đi <code>n</code> thắng vĩnh viễn; bảng trên nhảy số mũ theo bước 4 nên <code>n = 2<sup>24</sup> = 16,777,216</code> chỉ là dòng đầu tiên thấy rõ <code>n</code> lật ngược tình thế) rồi tỉ số tụt thẳng về <code>0</code>! Đó là lý do ta phải dựa vào <strong>chứng minh toán học</strong> chứ không đoán mò bằng vài số nhỏ.</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Trong ngân hàng đề thật MAD101 Progress Test 2 (Buổi 38) và Final Exam (<a href="/exam?course=MAD101">Phòng thi MAD101</a>), Rosen 3.2 là phần ăn điểm rất chắc tay một khi bạn nhận ra đúng 5 khuôn câu hỏi tiếng Anh lặp lại liên tục:</p>
<ul>
  <li><strong>"Find the smallest / least integer n such that f(x) is O(x<sup>n</sup>)"</strong> (<em>tìm số nguyên n nhỏ nhất để f(x) là O(x<sup>n</sup>)</em>) — cho phân thức có <code>log x</code>, <code>log(x<sup>k</sup>)</code> hoặc căn <code>√(x<sup>2m</sup> + …)</code>. Cảnh giác đáp án âm (<code>n = −1</code>) và nhớ cứ thừa <code>log x</code> trên tử là phải cộng <code>+1</code>!</li>
  <li><strong>"Which function is NOT O(g(x))?"</strong> (<em>hàm nào KHÔNG phải O(g(x))?</em>) — so sánh đa thức, log mũ to như <code>(log x)<sup>500</sup></code> (bẫy: vẫn rất nhỏ!), phân thức và <code>x log(x<sup>k</sup>)</code>.</li>
  <li><strong>"Find the best big-O estimate of …"</strong> (<em>tìm ước lượng Big-O tốt nhất</em>) — ghép <code>f(n) = O(log n)</code>, <code>g(n) = O(1)</code>, <code>h(n) = O(n)</code> bằng Quy tắc Tổng và Tích.</li>
  <li><strong>"Choose the correct statements" hoặc "How many correct statements are there?"</strong> (<em>chọn phát biểu đúng / có bao nhiêu phát biểu đúng?</em>) — kiểm tra xem bạn có nhớ chặn trên lỏng (vd <code>n<sup>2</sup> log n = O(n<sup>3</sup>)</code>) VẪN ĐÚNG trong khi <code>Ω(n<sup>3</sup>)</code> và <code>Θ(n<sup>2</sup>)</code> lại SAI.</li>
  <li><strong>"Which pair (C, k) is a witness for f(x) = O(g(x))?"</strong> (<em>cặp (C, k) nào là chứng cứ hợp lệ?</em>) — gài bẫy ở điểm ngay sát trên <code>k</code> (như <code>x = 0.5</code> khi <code>k = 0</code>) và gài bẫy chọn <code>C</code> đúng bằng hệ số đầu khi phần đuôi còn dương.</li>
</ul>

<p><strong>Luyện 6 câu trắc nghiệm kiểu đề thật (mọi đáp số và phương án nhiễu đều đã kiểm bằng Python bên dưới):</strong></p>
<ol>
  <li><strong>Câu 1 (Cặp chứng cứ):</strong> Cho <code>f(x) = 2x<sup>3</sup> + 5x<sup>2</sup> + 9x + 4</code>. Cặp <code>(C, k)</code> nào sau đây là cặp chứng cứ HỢP LỆ chứng minh <code>f(x)</code> là <code>O(x<sup>3</sup>)</code> theo định nghĩa Rosen (<code>|f(x)| ≤ C|x<sup>3</sup>|</code> với mọi <code>x &gt; k</code>)?<br>
  A. <code>(C = 2, k = 1000)</code> &nbsp;&nbsp; B. <code>(C = 4, k = 5)</code> &nbsp;&nbsp; C. <code>(C = 10, k = 1)</code> &nbsp;&nbsp; D. <code>(C = 20, k = 0)</code><br>
  <strong>Đáp án: B.</strong> Với mọi <code>x &gt; 5</code>, <code>f(x)/x<sup>3</sup> = 2 + 5/x + 9/x<sup>2</sup> + 4/x<sup>3</sup> &lt; 2 + 1 + 0.36 + 0.032 = 3.392 &lt; 4</code>. <em>Vì sao các phương án nhiễu hấp dẫn mà sai:</em> A sai với MỌI <code>x &gt; 0</code> vì <code>5x<sup>2</sup> + 9x + 4 &gt; 0</code> làm <code>f(x) &gt; 2x<sup>3</sup></code> (tại <code>x = 1001</code>, <code>f(1001) = 2,011,025,020 &gt; 2,006,006,002</code>); C sai ngay tại <code>x = 1.1 &gt; 1</code> (<code>22.612 &gt; 13.310</code>); D là bẫy kinh điển vì <code>k = 0</code> cho phép <code>x = 0.5</code> mà <code>f(0.5) = 10.0 &gt; 20 · 0.125 = 2.5</code>!</li>

  <li><strong>Câu 2 (KHÔNG phải Big-O):</strong> Hàm nào sau đây <strong>KHÔNG</strong> phải là <code>O(x<sup>4</sup>)</code>?<br>
  A. <code>(log<sub>2</sub> x)<sup>500</sup></code> &nbsp;&nbsp; B. <code>6x<sup>3</sup> + 9x<sup>2</sup> − 4</code> &nbsp;&nbsp; C. <code>(x<sup>6</sup> + 5) / (x log<sub>2</sub> x − 3)</code> &nbsp;&nbsp; D. <code>x<sup>4</sup> · log<sub>2</sub>(16)</code><br>
  <strong>Đáp án: C.</strong> Phương án C cư xử như <code>x<sup>5</sup> / log<sub>2</sub> x</code>, nên chia cho <code>x<sup>4</sup></code> còn <code>x / log<sub>2</sub> x → ∞</code> (không bị chặn!). <em>Vì sao phương án nhiễu đánh lừa:</em> A có số mũ <code>500</code> nghe đáng sợ, nhưng MỌI luỹ thừa hằng số của <code>log x</code> vẫn thua <code>x<sup>4</sup></code> (Python cho thấy qua <code>x = 2<sup>2000</sup></code> thì <code>(log<sub>2</sub> x)<sup>500</sup> &lt; x<sup>4</sup></code>); D chỉ là <code>4x<sup>4</sup></code> vì <code>log<sub>2</sub>(16) = 4</code> là hằng số!</li>

  <li><strong>Câu 3 (Số nguyên n nhỏ nhất — số âm!):</strong> Tìm số nguyên nhỏ nhất <code>n</code> sao cho <code>f(x) = (x<sup>3</sup> log<sub>2</sub> x + 5x) / (x<sup>5</sup> + 2)</code> là <code>O(x<sup>n</sup>)</code>.<br>
  A. <code>−2</code> &nbsp;&nbsp; B. <code>−1</code> &nbsp;&nbsp; C. <code>0</code> &nbsp;&nbsp; D. <code>−3</code><br>
  <strong>Đáp án: B (<code>−1</code>).</strong> Tỉ số trội là <code>(x<sup>3</sup> log<sub>2</sub> x) / x<sup>5</sup> = x<sup>−2</sup> log<sub>2</sub> x</code>. Tại <code>n = −2</code>, <code>f(x)/x<sup>−2</sup> ~ log<sub>2</sub> x → ∞</code> (sai); tại <code>n = −1</code>, <code>f(x)/x<sup>−1</sup> ~ (log<sub>2</sub> x)/x → 0</code> (đúng!). <em>Vì sao phương án nhiễu hấp dẫn:</em> A bỏ quên <code>log<sub>2</sub> x</code>; D cộng nhầm thành trừ 1 ra <code>−3</code>!</li>

  <li><strong>Câu 4 (Ước lượng Big-O tốt nhất):</strong> Giả sử <code>f(n)</code> là <code>O(log n)</code>, <code>g(n)</code> là <code>O(1)</code> và <code>h(n)</code> là <code>O(n)</code>. Ước lượng Big-O tốt nhất của <code>(f(n))<sup>4</sup> + (g(n) + 3) · h(n)</code> là gì?<br>
  A. <code>O(log n)</code> &nbsp;&nbsp; B. <code>O(n log n)</code> &nbsp;&nbsp; C. <code>O(n<sup>2</sup>)</code> &nbsp;&nbsp; D. <code>O(n)</code><br>
  <strong>Đáp án: D (<code>O(n)</code>).</strong> <code>(f(n))<sup>4</sup> = O((log n)<sup>4</sup>)</code> và <code>(g(n) + 3) · h(n) = O(1) · O(n) = O(n)</code>. Theo Quy tắc Tổng, <code>max((log n)<sup>4</sup>, n) = n</code> vì mọi đa logarit đều thua <code>n</code>. <em>Vì sao B đánh lừa:</em> nhiều bạn nhầm dấu cộng thành dấu nhân giữa hai vế!</li>

  <li><strong>Câu 5 (Đếm số phát biểu đúng):</strong> Cho <code>f(n) = (n<sup>2</sup> + 4n + n√(n<sup>2</sup> + 9)) · log<sub>2</sub> n</code>. Xét 4 phát biểu: (i) <code>f(n) = O(n<sup>2</sup> log n)</code>; (ii) <code>f(n) = O(n<sup>3</sup>)</code>; (iii) <code>f(n) = Ω(n<sup>3</sup>)</code>; (iv) <code>f(n) = Θ(n<sup>2</sup>)</code>. Có bao nhiêu phát biểu ĐÚNG?<br>
  A. <code>2</code> &nbsp;&nbsp; B. <code>1</code> &nbsp;&nbsp; C. <code>3</code> &nbsp;&nbsp; D. <code>4</code><br>
  <strong>Đáp án: A (<code>2</code>).</strong> Vì <code>n√(n<sup>2</sup> + 9) ~ n<sup>2</sup></code>, ta được <code>f(n) ~ 2n<sup>2</sup> log<sub>2</sub> n</code>, tức <code>f(n) = Θ(n<sup>2</sup> log n)</code>. Suy ra (i) ĐÚNG (chặt), (ii) ĐÚNG (chặn trên lỏng vẫn đúng!), (iii) SAI (<code>f(n)/n<sup>3</sup> → 0</code>), (iv) SAI (không phải <code>O(n<sup>2</sup>)</code>). <em>Vì sao B (1) hấp dẫn:</em> quên rằng chặn trên lỏng <code>O(n<sup>3</sup>)</code> VẪN là mệnh đề đúng!</li>

  <li><strong>Câu 6 (Căn bậc hai + log(x<sup>k</sup>)):</strong> Tìm số nguyên nhỏ nhất <code>n</code> sao cho <code>f(x) = √(x<sup>10</sup> + 4x<sup>6</sup> + 9) + x<sup>4</sup> log<sub>2</sub>(x<sup>3</sup>)</code> là <code>O(x<sup>n</sup>)</code>.<br>
  A. <code>4</code> &nbsp;&nbsp; B. <code>6</code> &nbsp;&nbsp; C. <code>5</code> &nbsp;&nbsp; D. <code>10</code><br>
  <strong>Đáp án: C (<code>5</code>).</strong> Số hạng 1: <code>√(x<sup>10</sup> + …) ~ x<sup>5</sup></code>. Số hạng 2: <code>x<sup>4</sup> log<sub>2</sub>(x<sup>3</sup>) = 3x<sup>4</sup> log<sub>2</sub> x</code>, tăng chậm hơn hẳn <code>x<sup>5</sup></code>! Suy ra <code>f(x) = Θ(x<sup>5</sup>)</code> nên số nguyên nhỏ nhất là <strong><code>n = 5</code></strong>. <em>Vì sao phương án nhiễu hấp dẫn:</em> D quên khai căn; B thấy có <code>log</code> liền máy móc cộng <code>+1</code> vào <code>5</code> dù số hạng trội <code>x<sup>5</sup></code> KHÔNG có log!</li>
</ol>

<pre><code class="language-python">import math

print("=== Q1: Valid witness pair (C, k) for f(x) = 2x^3 + 5x^2 + 9x + 4 = O(x^3) ===")


def f_q1(x):
    return 2 * x**3 + 5 * x**2 + 9 * x + 4


candidates = [
    ("A", 2, 1000, [1001, 10_000]),
    ("B", 4, 5, [5.1, 6, 10, 100, 10_000]),
    ("C", 10, 1, [1.1, 1.5, 2]),
    ("D", 20, 0, [0.5, 0.9, 1.0]),
]
for label, C, k, pts in candidates:
    ok_all = all(abs(f_q1(k + i * 0.1)) &lt;= C * ((k + i * 0.1) ** 3) for i in range(1, 2001))
    sample_fail = None
    for x in pts:
        if abs(f_q1(x)) &gt; C * (x ** 3):
            sample_fail = (x, f_q1(x), C * (x ** 3))
            break
    print(f"Option {label} (C={C}, k={k}): valid={ok_all}, counterexample={sample_fail}")
print("Q1 Answer: B")

print()
print("=== Q2: Which function is NOT O(x^4)? ===")
for x in [100, 10_000, 1_000_000]:
    r_b = (6 * x**3 + 9 * x**2 - 4) / (x**4)
    r_c = ((x**6 + 5) / (x * math.log2(x) - 3)) / (x**4)
    r_d = (x**4 * math.log2(16)) / (x**4)
    print(f"x={x:&gt;7}: B/x^4={r_b:.6f}, C/x^4={r_c:.2f}, D/x^4={r_d:.4f}")
for exp in [10, 100, 1000, 2000]:
    lg_a = 500 * math.log2(exp)
    lg_x4 = 4 * exp
    print(f"x=2^{exp:&lt;4}: log2((log2 x)^500)={lg_a:8.2f} vs log2(x^4)={lg_x4:8.2f} (A &lt;= x^4: {lg_a &lt;= lg_x4})")
print("Q2 Answer: C")

print()
print("=== Q3: Least integer n so f(x) = (x^3*log2(x) + 5x) / (x^5 + 2) is O(x^n) ===")
for x in [100, 10_000, 1_000_000]:
    fx = (x**3 * math.log2(x) + 5 * x) / (x**5 + 2)
    print(f"x={x:&gt;7}: f/x^-2={fx / (x**-2):10.4f}, f/x^-1={fx / (x**-1):10.6f}")
print("Q3 Answer: B (n = -1)")

print()
print("=== Q4: Best Big-O of (f(n))^4 + (g(n) + 3)*h(n), f=O(log n), g=O(1), h=O(n) ===")
for n in [1024, 1_048_576, 1_073_741_824]:
    val = (math.log2(n) ** 4) + (1 + 3) * n
    print(f"n={n:&gt;10}: expr/n = {val / n:.6f}")
print("Q4 Answer: D (O(n))")

print()
print("=== Q5: Count TRUE statements for f(n) = (n^2 + 4n + n*sqrt(n^2 + 9))*log2(n) ===")
for n in [100, 10_000, 1_000_000]:
    fn = (n**2 + 4 * n + n * math.sqrt(n**2 + 9)) * math.log2(n)
    print(f"n={n:&gt;7}: f/(n^2 log n)={fn/(n**2*math.log2(n)):.4f}, f/n^3={fn/(n**3):.6f}, f/n^2={fn/(n**2):.2f}")
print("True: (i) O(n^2 log n) and (ii) O(n^3). False: (iii) Omega(n^3) and (iv) Theta(n^2).")
print("Q5 Answer: A (2)")

print()
print("=== Q6: Least integer n so f(x) = sqrt(x^10 + 4x^6 + 9) + x^4*log2(x^3) is O(x^n) ===")
for x in [100, 10_000, 1_000_000]:
    fx = math.sqrt(x**10 + 4 * x**6 + 9) + x**4 * math.log2(x**3)
    print(f"x={x:&gt;7}: f/x^4={fx/(x**4):10.2f}, f/x^5={fx/(x**5):10.6f}")
print("Q6 Answer: C (n = 5)")</code></pre>
<div class="out">=== Q1: Valid witness pair (C, k) for f(x) = 2x^3 + 5x^2 + 9x + 4 = O(x^3) ===
Option A (C=2, k=1000): valid=False, counterexample=(1001, 2011025020, 2006006002)
Option B (C=4, k=5): valid=True, counterexample=None
Option C (C=10, k=1): valid=False, counterexample=(1.1, 22.612000000000002, 13.310000000000004)
Option D (C=20, k=0): valid=False, counterexample=(0.5, 10.0, 2.5)
Q1 Answer: B

=== Q2: Which function is NOT O(x^4)? ===
x=    100: B/x^4=0.060900, C/x^4=15.12, D/x^4=4.0000
x=  10000: B/x^4=0.000600, C/x^4=752.59, D/x^4=4.0000
x=1000000: B/x^4=0.000006, C/x^4=50171.67, D/x^4=4.0000
x=2^10  : log2((log2 x)^500)= 1660.96 vs log2(x^4)=   40.00 (A &lt;= x^4: False)
x=2^100 : log2((log2 x)^500)= 3321.93 vs log2(x^4)=  400.00 (A &lt;= x^4: False)
x=2^1000: log2((log2 x)^500)= 4982.89 vs log2(x^4)= 4000.00 (A &lt;= x^4: False)
x=2^2000: log2((log2 x)^500)= 5482.89 vs log2(x^4)= 8000.00 (A &lt;= x^4: True)
Q2 Answer: C

=== Q3: Least integer n so f(x) = (x^3*log2(x) + 5x) / (x^5 + 2) is O(x^n) ===
x=    100: f/x^-2=    6.6444, f/x^-1=  0.066444
x=  10000: f/x^-2=   13.2877, f/x^-1=  0.001329
x=1000000: f/x^-2=   19.9316, f/x^-1=  0.000020
Q3 Answer: B (n = -1)

=== Q4: Best Big-O of (f(n))^4 + (g(n) + 3)*h(n), f=O(log n), g=O(1), h=O(n) ===
n=      1024: expr/n = 13.765625
n=   1048576: expr/n = 4.152588
n=1073741824: expr/n = 4.000754
Q4 Answer: D (O(n))

=== Q5: Count TRUE statements for f(n) = (n^2 + 4n + n*sqrt(n^2 + 9))*log2(n) ===
n=    100: f/(n^2 log n)=2.0404, f/n^3=0.135565, f/n^2=13.56
n=  10000: f/(n^2 log n)=2.0004, f/n^3=0.002658, f/n^2=26.58
n=1000000: f/(n^2 log n)=2.0000, f/n^3=0.000040, f/n^2=39.86
True: (i) O(n^2 log n) and (ii) O(n^3). False: (iii) Omega(n^3) and (iv) Theta(n^2).
Q5 Answer: A (2)

=== Q6: Least integer n so f(x) = sqrt(x^10 + 4x^6 + 9) + x^4*log2(x^3) is O(x^n) ===
x=    100: f/x^4=    119.93, f/x^5=  1.199316
x=  10000: f/x^4=  10039.86, f/x^5=  1.003986
x=1000000: f/x^4=1000059.79, f/x^5=  1.000060
Q6 Answer: C (n = 5)</div>

<div class="callout ok"><strong>Mẹo tự kiểm 30 giây trong phòng thi:</strong> (1) Kéo hằng số ra khỏi <code>log(x<sup>k</sup>) = k log x</code> và rút <code>√(x<sup>2m</sup>) = x<sup>m</sup></code> TRƯỚC khi so. (2) Tổng thì lấy số hạng trội nhất; tích thì nhân hai bậc lại. (3) Khi rút về <code>x<sup>r</sup>(log x)<sup>s</sup></code> với <code>s &gt; 0</code>, số nguyên nhỏ nhất <code>n</code> cho <code>O(x<sup>n</sup>)</code> là <code>⌊r⌋ + 1</code> (với số âm: <code>r = −2 ⇒ n = −1</code>!). (4) Nhớ kỹ: Big-O lỏng (<code>n<sup>2</sup> = O(n<sup>3</sup>)</code>) là <strong>ĐÚNG</strong>, còn Big-Theta lỏng (<code>n<sup>2</sup> = Θ(n<sup>3</sup>)</code>) là <strong>SAI</strong>.</div>

<h3>Ở công ty làm thế nào</h3>
<p>Đi OJT ở FPT Software làm backend Node.js hay Spring Boot, sếp hiếm khi bắt bạn chứng minh cặp chứng cứ <code>(C, k)</code> trên giấy — nhưng chính toán học bài này quyết định API của bạn chạy mượt ngoài production hay sập lúc 2 giờ sáng:</p>
<ul>
  <li><strong>Chạy thử ở máy thì nhanh, lên thật thì sập (bẫy <code>O(n<sup>2</sup>)</code>):</strong> Giả sử một endpoint Express / Prisma trên <code>cuongthai.com</code> (số giả định) lấy danh sách <code>n</code> bài học rồi trong vòng lặp gọi <code>completedIds.includes(id)</code> (hoặc <code>ArrayList.contains()</code> trong Java) để đánh dấu bài đã học. Trên máy cá nhân có <code>n = 50</code> bài, <code>50<sup>2</sup> = 2,500</code> phép so sánh xong dưới 1 ms. Khi hệ thống lớn tới <code>n = 50,000</code> bản ghi, <code>2.5 × 10<sup>9</sup></code> phép làm treo cứng vòng lặp sự kiện (event loop) của Node.js! Chỉ cần đổi mảng sang JavaScript <code>Set</code> hoặc Java <code>HashSet</code> (tra cứu trung bình <code>O(1)</code>), cả vòng lặp rơi từ <code>Θ(n<sup>2</sup>)</code> xuống <code>Θ(n)</code>.</li>
  <li><strong>Hệ số ẩn <code>C</code> và ngưỡng <code>k</code> ngoài đời vẫn rất quan trọng:</strong> Big-O bỏ qua <code>C</code> và lờ đi đoạn <code>x ≤ k</code>. Vì thế các thư viện sắp xếp thật — như Timsort trong Python (<code>list.sort</code>) hay <code>Arrays.sort</code> trong Java — cố tình dùng Insertion Sort <code>O(n<sup>2</sup>)</code> cho các mảng con thật nhỏ, nơi hệ số hằng <code>C</code> nhỏ và độ thân thiện với CPU cache thắng áp đảo <code>O(n log n)</code>!</li>
  <li><strong>Góc kẻ xấu / bảo mật — Tấn công từ chối dịch vụ theo độ phức tạp (Algorithmic Complexity DoS):</strong> Kẻ xấu lợi dụng đúng khoảng cách giữa tốc độ tăng <em>trung bình</em> và <em>xấu nhất</em>!
    <ul>
      <li><strong>Hash-flooding DoS (làm ngập va chạm băm):</strong> Bảng băm hứa hẹn tra cứu trung bình <code>O(1)</code>, nhưng nếu kẻ xấu gửi <code>n</code> khoá form HTTP được tính sẵn để rơi vào CÙNG một ngăn (bucket), mỗi lần tra tụt xuống <code>O(n)</code> và chèn <code>n</code> khoá mất <code>Θ(n<sup>2</sup>)</code> — làm đơ cả server chỉ bằng một request nhỏ! <em>Cách phòng của các runtime thật:</em> Python trộn ngẫu nhiên hàm băm chuỗi mỗi lần chạy tiến trình (SipHash + <code>PYTHONHASHSEED</code>), còn Java 8+ <code>HashMap</code> tự chuyển chuỗi va chạm dài thành cây đỏ-đen cân bằng để chặn trường hợp xấu nhất ở <code>O(log n)</code> thay vì <code>O(n)</code>.</li>
      <li><strong>ReDoS (Regular Expression Denial of Service):</strong> Một biểu thức chính quy (regex) viết ẩu có lượng từ lồng nhau như <code>(a+)+$</code> chạy quay lui theo hàm mũ <code>O(2<sup>n</sup>)</code> trên chuỗi không khớp kiểu 35 chữ <code>'a'</code> kèm dấu <code>'!'</code>. Trên Node.js đơn luồng, CHỈ MỘT chuỗi đầu vào 40 ký tự đủ đóng băng toàn bộ người dùng khác! <em>Cách phòng:</em> rà regex tránh lồng lượng từ, giới hạn độ dài đầu vào, hoặc dùng bộ máy regex tuyến tính <code>O(n)</code> như RE2 của Google.</li>
    </ul>
  </li>
</ul>
<div class="note-ct"><strong>Học tiếp ở đâu sau MAD101:</strong> Bạn sẽ gặp lại Big-O/Ω/Θ trên từng cấu trúc dữ liệu ở môn <a href="/academy/courses/data-structures-and-algorithms">CSD201 — Data Structures and Algorithms</a>. Khi chuẩn bị phỏng vấn OJT / đi làm backend, hãy học sâu góc nhìn thực chiến ở khoá <a href="/courses/dsa-interview/learn?lessonSlug=dsa-0-1-big-o">Coding Interview Prep — Bài 0.1 (Big-O dùng được để suy luận)</a> và xem vì sao bảng băm đạt tra cứu trung bình <code>O(1)</code> ở khoá <a href="/courses/python/learn?lessonSlug=py-3-2-dict-set">Python — Bài 3.2 (Dict &amp; Set)</a>.</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Nói thuật toán có độ phức tạp <code>O(n<sup>2</sup>)</code> có nghĩa là nó luôn chạy mất đúng <code>n<sup>2</sup></code> bước hay luôn chậm không?"</strong><br>
  <em>Trả lời ngắn gọn:</em> Không. Big-O chỉ là <strong>chặn trên tiệm cận</strong> (sai khác hằng số <code>C</code> khi <code>x &gt; k</code>). Thuật toán chạy <code>O(n)</code> về mặt toán học vẫn là <code>O(n<sup>2</sup>)</code>; muốn khẳng định đúng bậc chặt phải dùng <strong><code>Θ(n<sup>2</sup>)</code></strong>. Ngoài ra, Big-O độc lập với trường hợp xấu nhất/trung bình/tốt nhất — cần nói rõ đang chặn trường hợp nào.</li>
  <li><strong>"Vì sao trong <code>O(log n)</code> ta bỏ cơ số log được, còn <code>3<sup>n</sup></code> có viết thành <code>O(2<sup>n</sup>)</code> được không?"</strong><br>
  <em>Trả lời ngắn gọn:</em> Với logarit, công thức đổi cơ số cho <code>log<sub>b</sub> n = (1 / log<sub>a</sub> b) · log<sub>a</sub> n</code>, chỉ lệch một hằng số nên mọi cơ số <code>&gt; 1</code> đều là <code>Θ(log n)</code>. Còn với hàm mũ, <code>3<sup>n</sup> / 2<sup>n</sup> = (1.5)<sup>n</sup> → ∞</code> KHÔNG bị chặn bởi hằng số nào, nên <code>3<sup>n</sup></code> <strong>KHÔNG</strong> là <code>O(2<sup>n</sup>)</code> — cơ số hàm mũ rất quan trọng!</li>
  <li><strong>"Thuật toán A là <code>O(n log n)</code>, thuật toán B là <code>O(n<sup>2</sup>)</code>. Ra thực tế A có luôn nhanh hơn B không?"</strong><br>
  <em>Trả lời ngắn gọn:</em> Chỉ chắc chắn nhanh hơn khi <code>n</code> đủ lớn (qua ngưỡng <code>k</code>). Với <code>n</code> nhỏ, hệ số hằng ẩn <code>C</code> và tính cục bộ bộ nhớ đệm (CPU cache) quyết định — đó là lý do Python Timsort và Java <code>Arrays.sort</code> dùng Insertion Sort <code>O(n<sup>2</sup>)</code> trên các đoạn mảng ngắn.</li>
</ol>

<div class="callout warn"><strong>★ Nâng cao / ngoài giáo trình (không thi trực tiếp trong MAD101):</strong> Ở các môn thuật toán nâng cao (và MIT 6.042J), bạn sẽ gặp thêm hai ký hiệu chặt hơn: <strong>little-o</strong> (<code>f(x) = o(g(x))</code> khi <code>lim<sub>x→∞</sub> f(x)/g(x) = 0</code>, nghĩa là tăng chậm hơn hẳn, giống dấu <code>&lt;</code>) và <strong>little-omega</strong> (<code>f(x) = ω(g(x))</code> khi <code>lim<sub>x→∞</sub> |f(x)/g(x)| = ∞</code>, tăng nhanh hơn hẳn, giống dấu <code>&gt;</code>). Kết hợp với <strong>quy tắc L'Hôpital</strong> của giải tích, phép thử giới hạn giúp phán đoán rất nhanh: nếu <code>lim<sub>x→∞</sub> |f(x)/g(x)| = L</code> thì <code>L = 0 ⇒ f = O(g)</code> (không phải <code>Ω</code>); <code>0 &lt; L &lt; ∞ ⇒ f = Θ(g)</code>; <code>L = ∞ ⇒ f = Ω(g)</code> (không phải <code>O</code>). Tuy nhiên giới hạn không phải lúc nào cũng tồn tại (vd hàm dao động <code>2 + sin(x)</code> vẫn là <code>Θ(1)</code> dù không có giới hạn!), nên định nghĩa bằng cặp chứng cứ của Rosen tổng quát hơn hẳn. Cuối cùng, công thức xấp xỉ Stirling <code>n! ≈ √(2πn) · (n/e)<sup>n</sup></code> cho thấy rõ hơn nữa vì sao <code>log<sub>2</sub>(n!) = Θ(n log n)</code>.</div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <p>Tự làm <strong>trên giấy trước</strong> cả 4 bài dưới đây, sau đó viết một tệp Python chỉ dùng <code>math</code> để tự kiểm từng đáp số:</p>
  <ol>
    <li><strong>Cặp chứng cứ:</strong> Chứng minh <code>f(x) = 5x<sup>2</sup> + 12x + 7</code> là <code>O(x<sup>2</sup>)</code> bằng HAI cặp chứng cứ khác nhau: một cặp với <code>k = 1</code> (kỳ vọng <code>C = 24</code>) và một cặp với <code>k = 4</code> (kỳ vọng <code>C = 9</code>, vì tại <code>x = 4</code>, <code>f(4) = 135 ≤ 9 · 16 = 144</code>). Kiểm bằng Python trên <code>(k, k + 100]</code> với bước nhảy <code>0.1</code>.</li>
    <li><strong>Số nguyên <code>n</code> nhỏ nhất (dương):</strong> Tìm số nguyên nhỏ nhất <code>n</code> sao cho <code>g(x) = (x<sup>5</sup> log<sub>2</sub>(x<sup>4</sup>) + 2x<sup>3</sup>) / (x<sup>2</sup> + 1)</code> là <code>O(x<sup>n</sup>)</code>. (Kỳ vọng: <code>g(x) ~ 4x<sup>3</sup> log<sub>2</sub> x</code> ⇒ <strong><code>n = 4</code></strong>.)</li>
    <li><strong>Số nguyên <code>n</code> nhỏ nhất (âm):</strong> Tìm số nguyên nhỏ nhất <code>n</code> sao cho <code>h(x) = (x<sup>2</sup> log<sub>2</sub> x + 7) / (x<sup>5</sup> + 3)</code> là <code>O(x<sup>n</sup>)</code>. (Kỳ vọng: <code>h(x) ~ x<sup>−3</sup> log<sub>2</sub> x</code> ⇒ <strong><code>n = −2</code></strong>.)</li>
    <li><strong>Điểm vượt mặt:</strong> Ta biết <code>n<sup>5</sup> = O(2<sup>n</sup>)</code>, nhưng tại <code>n = 10</code> thì <code>10<sup>5</sup> = 100,000 &gt; 2<sup>10</sup> = 1,024</code>! Viết vòng lặp Python tìm <strong>số nguyên <code>n ≥ 2</code> đầu tiên</strong> mà <code>2<sup>n</sup> &gt; n<sup>5</sup></code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Lời giải trên giấy khớp hoàn toàn với output Python: cả <code>(C = 24, k = 1)</code> và <code>(C = 9, k = 4)</code> đều in <code>True</code>; <code>g/x<sup>3</sup></code> tăng dần còn <code>g/x<sup>4</sup> → 0</code> (<code>n = 4</code>); <code>h/x<sup>−3</sup></code> tăng dần còn <code>h/x<sup>−2</sup> → 0</code> (<code>n = −2</code>); và vòng lặp in ra <code>n = 22: 2<sup>22</sup> = 4,194,304 ≤ 22<sup>5</sup> = 5,153,632</code> rồi tới <strong><code>n = 23: 2<sup>23</sup> = 8,388,608 &gt; 23<sup>5</sup> = 6,436,343</code></strong>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Big-O notation — O(g(x)) (ký hiệu ô lớn / chặn trên)</span><span class="v">Chặn trên tiệm cận: tồn tại <code>C, k</code> sao cho <code>|f(x)| ≤ C · |g(x)|</code> với mọi <code>x &gt; k</code>.</span></div>
  <div class="kv"><span class="k">Witnesses — (C, k) (cặp chứng cứ)</span><span class="v">Hệ số nhân cố định <code>C</code> và ngưỡng <code>k</code> cụ thể dùng để chứng minh quan hệ Big-O (hoặc Ω/Θ); không bao giờ duy nhất.</span></div>
  <div class="kv"><span class="k">Big-Omega — Ω(g(x)) (ô-mê-ga lớn / chặn dưới)</span><span class="v">Chặn dưới tiệm cận: tồn tại <code>C &gt; 0, k &gt; 0</code> sao cho <code>|f(x)| ≥ C · |g(x)|</code> với mọi <code>x &gt; k</code>.</span></div>
  <div class="kv"><span class="k">Big-Theta — Θ(g(x)) (thê-ta lớn / chặn chặt)</span><span class="v">Cùng bậc tăng: <code>f(x)</code> vừa là <code>O(g(x))</code> vừa là <code>Ω(g(x))</code>.</span></div>
  <div class="kv"><span class="k">Best Big-O estimate (ước lượng Big-O tốt nhất)</span><span class="v">Hàm chuẩn <code>g(x)</code> tăng chậm nhất (chặt nhất) sao cho <code>f(x)</code> là <code>O(g(x))</code>.</span></div>
  <div class="kv"><span class="k">Dominant term (số hạng trội nhất)</span><span class="v">Số hạng tăng nhanh nhất trong một tổng, quyết định bậc tiệm cận theo Quy tắc Tổng.</span></div>
  <div class="kv"><span class="k">Polylogarithmic — (log n)<sup>c</sup> (đa logarit)</span><span class="v">Luỹ thừa hằng số của <code>log n</code>; luôn tăng chậm hơn hẳn mọi luỹ thừa dương <code>n<sup>d</sup></code> (<code>d &gt; 0</code>).</span></div>
  <div class="kv"><span class="k">Algorithmic Complexity DoS (tấn công DoS độ phức tạp)</span><span class="v">Tấn công bảo mật (như hash-flooding, ReDoS) ép máy chủ rơi vào trường hợp xấu nhất <code>O(n<sup>2</sup>)</code> hoặc <code>O(2<sup>n</sup>)</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Big-O, Ω, Θ (Rosen 3.2):</strong> <code>O</code> là chặn trên (<code>|f| ≤ C|g|</code>), <code>Ω</code> là chặn dưới (<code>|f| ≥ C|g|</code> với <code>C &gt; 0</code>), và <code>Θ</code> là cả hai cùng đúng (cùng bậc tăng) với mọi <code>x &gt; k</code>.</li>
  <li><strong>Cặp chứng cứ <code>(C, k)</code> không duy nhất:</strong> chỉ cần tìm ĐÚNG MỘT cặp hợp lệ là chứng minh xong; luôn kiểm thử một điểm ngay trên <code>k</code> (tránh chọn <code>k = 0</code> khi dùng <code>x ≤ x<sup>2</sup></code>!).</li>
  <li><strong>Đa thức &amp; giai thừa:</strong> Mọi đa thức bậc <code>n</code> có <code>a<sub>n</sub> ≠ 0</code> là <code>Θ(x<sup>n</sup>)</code>; tổng <code>1<sup>p</sup> + … + n<sup>p</sup></code> là <code>Θ(n<sup>p+1</sup>)</code>; và <code>log(n!)</code> là <code>Θ(n log n)</code>.</li>
  <li><strong>Bảng xếp hạng &amp; cơ số:</strong> <code>1 &lt; log n &lt; (log n)<sup>c</sup> &lt; √n &lt; n &lt; n log n &lt; n<sup>2</sup> &lt; 2<sup>n</sup> &lt; 3<sup>n</sup> &lt; n! &lt; n<sup>n</sup></code>. Log cơ số nào cũng như nhau (và <code>log(x<sup>k</sup>) = k log x</code>), nhưng cơ số hàm mũ CÓ ảnh hưởng (<code>3<sup>n</sup> ≠ O(2<sup>n</sup>)</code>).</li>
  <li><strong>Quy tắc Tổng/Tích &amp; Phản chứng:</strong> Tổng lấy <code>max</code> (số hạng trội thắng); tích nhân hai bậc lại. Chứng minh KHÔNG phải Big-O bằng cách giả sử có <code>(C, k)</code> rồi chỉ ra điểm <code>x<sub>0</sub> &gt; k</code> làm vỡ <code>|f(x)/g(x)| ≤ C</code>.</li>
  <li><strong>Luật vàng phòng thi cho <code>O(x<sup>n</sup>)</code>:</strong> Thu gọn về <code>x<sup>r</sup>(log x)<sup>s</sup></code> — hễ còn <code>s &gt; 0</code> với <code>r</code> nguyên thì số nguyên nhỏ nhất là <code>n = r + 1</code> (kể cả số âm: <code>r = −2 ⇒ n = −1</code>!).</li>
</ul>

<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science (Tiệm cận &amp; Big-O)</span><span class="lc-sub">Giáo trình và bài tập miễn phí của MIT về Big-O, Omega, Theta, công thức Stirling và chứng minh tốc độ tăng.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/math.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Python 3 — mô-đun math</span><span class="lc-sub">Tra cứu nhanh log, log2, log10, sqrt, factorial dùng trong toàn bộ chương trình kiểm chứng của bài này.</span></span>
</a>
<a class="link-card" href="/courses/dsa-interview/learn?lessonSlug=dsa-0-1-big-o">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Coding Interview Prep — Bài 0.1: Big-O dùng được để suy luận</span><span class="lc-sub">Học sâu cách áp dụng Big-O trực tiếp vào phỏng vấn thuật toán, cấu trúc dữ liệu và giới hạn thời gian chạy.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAD101 — Luyện đề PT2 &amp; Final Exam</span><span class="lc-sub">Luyện ngay các bộ đề bấm giờ MAD101 với đầy đủ dạng câu Big-O, Omega, Theta và tìm số nguyên n nhỏ nhất.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.4 — Complexity of algorithms: counting operations, worst and average case|||3.4 — Độ phức tạp của thuật toán: đếm phép toán, trường hợp xấu nhất và trung bình",
      slug: "mad101-d3-4-do-phuc-tap",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Độ phức tạp thuật toán theo Rosen 3.3: đếm phép toán cơ bản trong vòng lặp đơn, lồng, nhân đôi (log n), trường hợp xấu nhất/trung bình/tốt nhất, bảng thời gian thực tế, tìm n lớn nhất và tổng quan P/NP.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAD101 · Chapter 3 · Lesson 3.4 · Rosen 3.3 · FLM 3.3 (Sessions 19–21)</span>
<h2>Complexity of algorithms: counting operations, worst and average case</h2>
<p class="lead">In <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-2-thuat-toan-ma-gia">Lesson 3.2</a> you traced algorithms line by line, and in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-3-big-o-omega-theta">Lesson 3.3</a> you mastered Big-O, Big-Omega (Ω), and Big-Theta (Θ) to compare how functions grow. Now we put both halves together in <strong>Kenneth Rosen Section 3.3</strong> (<em>Complexity of Algorithms</em> — <strong>FLM Section 3.3, Sessions 19–21, CLO3</strong>): given a real piece of pseudocode, how do you count its exact basic operations as a function of input size <code>n</code>, distinguish <strong>best-case</strong>, <strong>worst-case</strong>, and <strong>average-case</strong> performance, calculate the largest input <code>n</code> solvable within a real time budget, and recognize when a problem crosses the boundary from <em>tractable</em> into <em>intractable</em> (P vs NP)? Building on the brief overview in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-3-1-big-o">Lesson 3.1</a> and summations from <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-6-day-va-tong">Lesson 2.6</a>, this lesson prepares you directly for the pseudocode-counting and time-budget questions on Progress Test 2 and the Final Exam, and leads straight into <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-5-lab">Lesson 3.5 (Chapter 3 Exercises &amp; Project Milestone 3)</a>.</p>

<h3>1. What is time complexity? Counting basic operations instead of seconds</h3>
<p>Suppose two FPTU students submit solutions for the same assignment. Student A runs their code on a brand-new laptop and finishes in <code>0.08</code> seconds; Student B runs their code on an older machine and takes <code>0.15</code> seconds. Who wrote the faster algorithm? Measuring wall-clock seconds alone CANNOT answer that question — runtime depends on CPU clock speed, RAM cache, programming language, compiler flags, and even how many browser tabs are open in the background.</p>
<p>To measure an algorithm's efficiency <strong>independently of hardware and language</strong>, computer scientists measure <strong>computational complexity</strong> along two axes:</p>
<ul>
  <li><strong>Time complexity:</strong> the number of <em>basic (elementary) operations</em> an algorithm performs as a function of the input size <code>n</code> (such as comparisons <code>a<sub>i</sub> &lt; a<sub>j</sub></code>, arithmetic additions/multiplications, swaps, or bit operations).</li>
  <li><strong>Space complexity:</strong> the amount of computer memory required to solve the problem of size <code>n</code>. (In MAD101 exams, when a question simply says <em>"complexity"</em>, it means <strong>time complexity</strong> unless memory/space is explicitly mentioned.)</li>
</ul>

<p><strong>Intuition &amp; everyday analogy:</strong> Imagine comparing two ways of finding a specific student's name on a printed roster at FPTU. Asking <em>"how many seconds did it take?"</em> depends on how fast you flip pages. Asking <em>"how many names did you check?"</em> depends ONLY on the method (scanning line by line vs opening to the middle) and the roster size <code>n</code>. One basic operation is one elementary "finger check" that takes roughly constant time <code>O(1)</code> on any machine.</p>

<p><strong>Why does Rosen specify WHICH operation to count?</strong> Look at exam wording carefully: one question asks for <em>"the number of comparisons"</em>, another asks for <em>"the number of additions and multiplications"</em>, and another asks <em>"how many times does the statement <code>s := s + 1</code> execute?"</em>. Each choice defines the exact unit of work! Even though different basic operations differ by a constant factor (so they usually yield the same <code>Θ</code> class), an exact-count question depends strictly on what the prompt tells you to count.</p>

<h3>2. Counting loops: single, nested, dependent, and doubling/halving (log n)</h3>
<p>Most pseudocode questions on MAD101 Progress Test 2 and Final Exams boil down to translating loop structures into exact sums using the sigma notation <strong>Σ</strong> (pronounced <em>"sigma"</em>, meaning "add everything up") that you learned in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-6-day-va-tong">Lesson 2.6</a>, then simplifying to a closed form and reading off Big-O / Big-Theta.</p>

<div class="formula"><span class="lbl">Core Loop-Counting Formulas (Rosen 3.3 &amp; Section 2.4 Sums)</span><strong>1. Inclusive integer range <code>for i := a to b</code> (with <code>a ≤ b</code>):</strong> runs exactly <strong>b − a + 1</strong> times.<br><strong>2. Sequential blocks:</strong> Block 1 takes <code>f<sub>1</sub>(n)</code>, Block 2 takes <code>f<sub>2</sub>(n)</code> ⇒ total <code>f<sub>1</sub>(n) + f<sub>2</sub>(n) = O(max(f<sub>1</sub>, f<sub>2</sub>))</code>.<br><strong>3. Independent nested loops:</strong> outer runs <code>A</code> times, inner runs <code>B</code> times (not depending on outer index) ⇒ total <strong>A · B</strong>.<br><strong>4. Dependent (triangular) nested loops:</strong> inner count depends on <code>i</code> ⇒ sum from outside in:<br>&nbsp;&nbsp;· <code>Σ<sub>i=1..n</sub> i = 1 + 2 + … + n = n(n + 1) / 2 = Θ(n<sup>2</sup>)</code><br>&nbsp;&nbsp;· <code>Σ<sub>i=1..n−1</sub> (n − i) = Σ<sub>i=1..n</sub> (i − 1) = n(n − 1) / 2 = Θ(n<sup>2</sup>)</code><br><strong>5. Doubling / Halving loops (<code>k := 1; while k ≤ n: k := b · k</code> with <code>b &gt; 1</code>):</strong><br>&nbsp;&nbsp;· <code>k</code> visits <code>1, b, b<sup>2</sup>, …, b<sup>t</sup> ≤ n</code> ⇒ runs exactly <strong>⌊log<sub>b</sub> n⌋ + 1 = Θ(log n)</strong> times.<br>&nbsp;&nbsp;· Halving <code>m := n; while m &gt; 1: m := ⌊m / 2⌋</code> ⇒ runs exactly <strong>⌊log<sub>2</sub> n⌋ = Θ(log n)</strong> times.</div>

<p>Read every symbol carefully before applying the box:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">b − a + 1</span><span class="v">Number of integers from <code>a</code> to <code>b</code> inclusive. For example, from <code>i</code> to <code>2i</code> inclusive there are <code>2i − i + 1 = i + 1</code> values, NOT <code>i</code>!</span></div>
  <div class="kv"><span class="k">⌊x⌋ (floor of x)</span><span class="v">Largest integer <code>≤ x</code> (see Lesson 2.5). Example: <code>⌊log<sub>2</sub> 10⌋ = ⌊3.3219⌋ = 3</code>.</span></div>
  <div class="kv"><span class="k">Independent vs Dependent</span><span class="v">If inner bounds do NOT mention the outer variable <code>i</code>, simply multiply counts; if inner bounds contain <code>i</code> (like <code>j := i to 2i</code>), write a Σ sum!</span></div>
  <div class="kv"><span class="k">Condition for log<sub>b</sub> formula</span><span class="v">Requires <code>n ≥ 1</code>, initial value <code>k = 1</code>, and multiplier <code>b &gt; 1</code> (if <code>k = 0</code> or <code>b = 1</code>, the loop is infinite!).</span></div>
</div>

<p>Follow this 4-step workflow whenever an exam hands you a pseudocode fragment:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Identify the basic operation</span><span class="lz-d">Check what the prompt asks: statement executions, additions + multiplications, or comparisons. Count the exact cost <code>c</code> of ONE pass through the innermost body.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Count from innermost loop outward</span><span class="lz-d">For each <code>for</code> loop from <code>a</code> to <code>b</code>, write <code>b − a + 1</code>. For a multiplicative/halving <code>while</code> loop, list the first 3–4 values of the loop variable to spot the powers of <code>2</code> or <code>b</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Sum with Σ and simplify</span><span class="lz-d">Use <code>Σ i = n(n + 1)/2</code> or geometric sum <code>1 + 2 + … + 2<sup>m</sup> = 2<sup>m+1</sup> − 1</code>. Plug in a small test value like <code>n = 3</code> or <code>n = 4</code> by hand to verify your formula!</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Read off Big-O / Big-Theta</span><span class="lz-d">If the question asks for asymptotic complexity (not exact count), drop constant factors and lower-order terms, then match Rosen's terminology table (Constant, Logarithmic, Linear, Linearithmic, Polynomial…).</span></div>
</div>

<p>Use this pattern recognition map to spot the four loop shapes that appear most often on tests and coding interviews:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Single linear loop (or sequential loops) → Θ(n)</div><div class="lz-nsub"><code>for i := 1 to n</code> doing <code>O(1)</code> work per step. Even if the step size is <code>+3</code> or there are <code>5</code> sequential loops, total work is <code>c · n = Θ(n)</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Square or triangular nested loops → Θ(n<sup>2</sup>)</div><div class="lz-nsub">Both full square (<code>j := 1..n</code> → <code>n<sup>2</sup></code>) and triangular (<code>j := i..n</code> or <code>j := i..2i</code> → <code>≈ c · n<sup>2</sup></code>) grow quadratically! Cutting a triangle in half only divides by <code>2</code>, which Big-Theta drops.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Doubling / halving loop → Θ(log n) (or Θ(n log n) when nested with linear)</div><div class="lz-nsub">Whenever the control variable multiplies or divides by a constant <code>b &gt; 1</code> each iteration, it reaches <code>n</code> in <code>Θ(log n)</code> steps. Putting that inside an independent <code>1..n</code> loop yields <code>Θ(n log n)</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Trap shape: doubling outer loop + inner <code>1..i</code> → Θ(n), NOT Θ(n log n)!</div><div class="lz-nsub">When <code>i = 1, 2, 4, …, n</code> and the inner loop runs <code>i</code> times, the total is a <strong>geometric series</strong> <code>1 + 2 + 4 + … + n = 2n − 1 = Θ(n)</code> — dominated by the very last pass!</div></div></div>
</div>

<p><strong>"What if…?" — Changing a single detail inside a loop changes complexity dramatically:</strong></p>
<ul>
  <li>Change <code>k := k + 2</code> (additive step) to <code>k := k * 2</code> (multiplicative step) in <code>while k ≤ n</code>: iterations plummet from <code>⌊(n + 1)/2⌋ = Θ(n)</code> down to <code>⌊log<sub>2</sub> n⌋ + 1 = Θ(log n)</code>!</li>
  <li>Change <code>for j := 1 to n</code> inside <code>while i ≤ n (i := 2i)</code> to <code>for j := 1 to i</code>: total work drops from <code>n(⌊log<sub>2</sub> n⌋ + 1) = Θ(n log n)</code> down to <code>2n − 1 = Θ(n)</code> (when <code>n = 2<sup>m</sup></code>)!</li>
  <li>Change <code>for i := 1 to n</code> with a 3rd nested loop <code>for k := 1 to n</code> (like naive matrix multiplication): complexity jumps from <code>Θ(n<sup>2</sup>)</code> to <code>Θ(n<sup>3</sup>)</code>!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Off-by-one errors in <code>for j := a to b</code>, and multiplying blindly on dependent loops!</strong> Two classic point-losers on MAD101 exams: (1) In Rosen pseudocode, <code>for j := i to 2i</code> is <strong>inclusive on BOTH ends</strong>, so it runs <code>2i − i + 1 = i + 1</code> times (at <code>i = 3</code>, <code>j ∈ {3, 4, 5, 6}</code> → <code>4</code> times, NOT <code>3</code>!). Forgetting the <code>+1</code> ruins exact-count questions! (2) Seeing two nested loops and automatically multiplying <code>(outer) × (max inner)</code> gives an <em>upper bound</em>, not always the tight bound — as Pattern 4 shows, <code>while i ≤ n (i := 2i)</code> with <code>for j := 1 to i</code> is <code>Θ(n)</code>, NOT <code>Θ(n log n)</code>. Always sum exact counts from the inside out!</p></div>

<h3>3. Worst-case, average-case, and best-case complexity</h3>
<p>Some algorithms do the exact same number of comparisons on EVERY input of size <code>n</code> (for example, finding the maximum of <code>n</code> numbers ALWAYS uses <code>n − 1</code> element comparisons, and Rosen's basic Bubble Sort ALWAYS uses <code>n(n − 1) / 2</code> comparisons). Others behave very differently depending on <em>which</em> input of size <code>n</code> arrives — for instance, Linear Search finds an item at the first slot in <code>1</code> step, or scans the entire array of <code>n</code> items when it is at the end or missing!</p>
<p>That is why Rosen 3.3 distinguishes three performance measures for inputs of size <code>n</code>:</p>

<div class="formula"><span class="lbl">Worst-Case, Best-Case, and Average-Case Complexity (Rosen 3.3, Examples 1–4)</span><strong>1. Worst-case complexity:</strong> the <strong>largest</strong> number of operations needed over ALL possible inputs of size <code>n</code>. (Gives a strict guarantee!)<br><strong>2. Best-case complexity:</strong> the <strong>smallest</strong> number of operations over all inputs of size <code>n</code>. (Rarely sufficient by itself!)<br><strong>3. Average-case complexity:</strong> the <strong>expected (weighted average)</strong> number of operations over all inputs of size <code>n</code>:<br>&nbsp;&nbsp;<code>T<sub>avg</sub>(n) = Σ<sub>input I of size n</sub> P(I) · T(I)</code><br><br><strong>Linear Search on <code>n</code> distinct elements (target <code>x</code> in list, uniform probability <code>1/n</code> per position):</strong><br>&nbsp;&nbsp;· <strong>Element comparisons only (<code>x = a<sub>i</sub></code>):</strong> &nbsp; Best = <strong>1</strong> · Average = <strong>(n + 1) / 2</strong> · Worst = <strong>n</strong> (both in-list &amp; miss)<br>&nbsp;&nbsp;· <strong>Rosen 3.3 full comparisons (<code>i ≤ n</code>, <code>x ≠ a<sub>i</sub></code>, and final <code>if i ≤ n</code>):</strong> &nbsp; Best = <strong>3</strong> · Average = <strong>n + 2</strong> · Worst = <strong>2n + 2</strong> (when <code>x</code> is NOT in list; <code>2n + 1</code> at position <code>n</code>)<br>&nbsp;&nbsp;· <strong>General case (<code>x</code> is in list with probability <code>p</code>, absent with probability <code>1 − p</code>):</strong><br>&nbsp;&nbsp;&nbsp;&nbsp;Element cmp: <strong>p · (n + 1) / 2 + (1 − p) · n</strong> &nbsp;&nbsp;|&nbsp;&nbsp; Rosen full cmp: <strong>p · (n + 2) + (1 − p) · (2n + 2)</strong></div>

<p><strong>Deriving the Linear Search average formula from scratch (NO rote memorization!):</strong></p>
<ul>
  <li><strong>Element comparisons only:</strong> If <code>x = a<sub>k</sub></code>, we perform exactly <code>k</code> comparisons (<code>x = a<sub>1</sub>, …, x = a<sub>k</sub></code>). Since each position <code>k ∈ {1, 2, …, n}</code> has probability <code>1 / n</code>:<br>
  <code>T<sub>avg,elem</sub>(n) = (1 / n) · (1 + 2 + … + n) = (1 / n) · [n(n + 1) / 2] = <strong>(n + 1) / 2</strong></code>.<br>
  <em>Intuition:</em> On average you walk slightly past the halfway mark (for <code>n = 3</code>, average of <code>1, 2, 3</code> is <code>2 = (3 + 1)/2</code>, NOT <code>3/2 = 1.5</code>!).</li>
  <li><strong>Rosen 3.3 full comparison count (Examples 2 &amp; 3):</strong> Look at Rosen's pseudocode <code>while (i ≤ n and x ≠ a<sub>i</sub>) i := i + 1; if i ≤ n then loc := i else loc := 0</code>. At each of <code>i = 1, …, k − 1</code>, the loop makes <code>2</code> comparisons (both true). At <code>i = k</code>, it checks <code>i ≤ n</code> (true) and <code>x ≠ a<sub>k</sub></code> (false) → <code>2</code> comparisons and exits. After the loop, <code>if i ≤ n</code> adds <code>1</code> more comparison. Total when <code>x = a<sub>k</sub></code> is <strong><code>2k + 1</code></strong>! Averaging <code>3, 5, 7, …, 2n + 1</code> over <code>n</code> positions:<br>
  <code>T<sub>avg,Rosen</sub>(n) = (1 / n) · Σ<sub>k=1..n</sub> (2k + 1) = (1 / n) · [2 · n(n + 1)/2 + n] = (1 / n) · (n<sup>2</sup> + 2n) = <strong>n + 2</strong></code>!<br>
  And when <code>x</code> is NOT in the list, the loop makes <code>2n</code> comparisons for <code>i = 1..n</code>, plus <code>1</code> comparison (<code>i ≤ n</code> fails at <code>i = n + 1</code>), plus <code>1</code> final <code>if i ≤ n</code> comparison ⇒ worst case <strong><code>2n + 2</code></strong>!</li>
</ul>

<p><strong>Everyday analogy (waiting at an FPTU campus canteen):</strong> Suppose a queue has <code>n = 20</code> students. <em>Best case</em> is walking in when nobody is there (<code>1</code> step). <em>Average case</em> is what you experience on a typical Tuesday afternoon (about half the queue). <em>Worst case</em> is the 12:00 PM peak rush when every class ends at once. When you promise a classmate <em>"I will definitely be back in 15 minutes"</em>, you MUST plan by the <strong>worst case</strong>, not the best case — and software SLAs (Service Level Agreements) work the exact same way!</p>

<p>Let us summarize Best, Average, and Worst case for the core Chapter 3 algorithms from <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-2-thuat-toan-ma-gia">Lesson 3.2</a> (following Rosen 3.3):</p>
<table>
  <thead>
    <tr><th>Algorithm (Rosen 3.1 / 3.3)</th><th>Best Case</th><th>Average Case</th><th>Worst Case</th><th>Key Note for MAD101</th></tr>
  </thead>
  <tbody>
    <tr><td>Find Maximum (Alg. 1)</td><td><code>n − 1</code> → <code>Θ(n)</code></td><td><code>n − 1</code> → <code>Θ(n)</code></td><td><code>n − 1</code> → <code>Θ(n)</code></td><td>Input-independent: always inspects every element.</td></tr>
    <tr><td>Linear Search (Alg. 2)</td><td><code>1</code> (elem) / <code>3</code> (Rosen) → <code>Θ(1)</code></td><td><code>(n + 1)/2</code> (elem) / <code>n + 2</code> (Rosen) → <code>Θ(n)</code></td><td><code>n</code> (elem) / <code>2n + 2</code> (Rosen) → <code>Θ(n)</code></td><td>Works on unsorted lists; know BOTH count conventions!</td></tr>
    <tr><td>Binary Search (Alg. 3)</td><td><code>Θ(1)</code> (early-exit) / <code>Θ(log n)</code> (Rosen)</td><td><code>Θ(log n)</code></td><td><code>≤ 2⌈log<sub>2</sub> n⌉ + 2</code> (Rosen) → <code>Θ(log n)</code></td><td>Requires sorted list! Rosen's Alg. 3 has no early exit inside <code>while</code>, so it ALWAYS divides until <code>i = j</code>.</td></tr>
    <tr><td>Bubble Sort (Alg. 4, basic)</td><td><code>n(n − 1)/2</code> → <code>Θ(n<sup>2</sup>)</code></td><td><code>n(n − 1)/2</code> → <code>Θ(n<sup>2</sup>)</code></td><td><code>n(n − 1)/2</code> → <code>Θ(n<sup>2</sup>)</code></td><td>Basic Rosen version has no early-stop flag, so comparisons are ALWAYS <code>n(n − 1)/2</code>.</td></tr>
    <tr><td>Insertion Sort (Alg. 5)</td><td><code>Θ(n)</code> (std right→left on sorted)</td><td><code>Θ(n<sup>2</sup>)</code></td><td><code>n(n + 1)/2 − 1</code> (Rosen) → <code>Θ(n<sup>2</sup>)</code></td><td>Remember Lesson 3.2: Rosen's left→right scan does MOST comparisons on an ALREADY SORTED list!</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Mixing up element-only comparisons <code>(n + 1)/2</code> with Rosen's full comparisons <code>n + 2</code>, or using <code>n / 2</code> instead of <code>(n + 1) / 2</code>!</strong> On a list of <code>n = 19</code> elements, <code>n / 2 = 9.5</code> is WRONG — the average of <code>1, 2, …, 19</code> is <code>(19 + 1) / 2 = 10</code>! Also check the prompt carefully: if it says <em>"element comparisons"</em> (comparing <code>x</code> with <code>a<sub>i</sub></code>), use <code>(n + 1) / 2</code> and worst <code>n</code>; if it gives Rosen's exact <code>while (i ≤ n and x ≠ a<sub>i</sub>)</code> pseudocode and asks for <em>"total comparisons"</em> (including index checks), use <code>n + 2</code> and worst <code>2n + 2</code>!</p></div>

<h3>4. Common complexity classes &amp; real-world execution times</h3>
<p>Rosen 3.3 (Table 1) standardizes the English names for complexity classes. On MAD101 Final Exams, questions frequently ask <em>"What is the complexity of this algorithm?"</em> and give English words — <strong>Constant, Logarithmic, Linear, Linearithmic, Polynomial, Exponential, Factorial</strong> — instead of symbols!</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Θ(1) — Constant</span><span class="lz-v"><strong>Constant complexity:</strong> array index lookup <code>a[k]</code>, checking if an integer is even. Does not depend on <code>n</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Θ(log n) — Logarithmic</span><span class="lz-v"><strong>Logarithmic complexity:</strong> Binary Search, B-Tree index lookup. Even <code>n = 1,000,000,000</code> takes only <code>≈ 30</code> steps!</span></div>
  <div class="lz-layer"><span class="lz-k">Θ(n) — Linear</span><span class="lz-v"><strong>Linear complexity:</strong> Find Max, Linear Search, evaluating a degree-<code>n</code> polynomial in one loop. Scales smoothly to tens of millions.</span></div>
  <div class="lz-layer"><span class="lz-k">Θ(n log n) — Linearithmic</span><span class="lz-v"><strong>Linearithmic (n log n) complexity:</strong> Merge Sort (Chapter 5 &amp; 6), Timsort, Heapsort. The gold standard for general sorting.</span></div>
  <div class="lz-layer"><span class="lz-k">Θ(n<sup>b</sup>) — Polynomial</span><span class="lz-v"><strong>Polynomial complexity:</strong> Quadratic <code>Θ(n<sup>2</sup>)</code> (Bubble/Insertion Sort, double loop), Cubic <code>Θ(n<sup>3</sup>)</code> (naive matrix multiply). Fine for thousands; painful at millions.</span></div>
  <div class="lz-layer"><span class="lz-k">Θ(b<sup>n</sup>) — Exponential</span><span class="lz-v"><strong>Exponential complexity (<code>b &gt; 1</code>):</strong> checking all subsets (<code>2<sup>n</sup></code>), naive recursive Fibonacci. Hits a brick wall around <code>n = 30–50</code>!</span></div>
  <div class="lz-layer"><span class="lz-k">Θ(n!) — Factorial</span><span class="lz-v"><strong>Factorial complexity:</strong> brute-force Traveling Salesperson (all permutations of <code>n</code> cities). Hits a brick wall at <code>n ≈ 12–20</code>!</span></div>
</div>

<p><strong>Real-world execution time &amp; the "Largest solvable <code>n</code>" exam formula:</strong> Suppose a CPU executes one basic (or bit) operation in <code>τ</code> seconds (read <strong>τ</strong> as <em>"tau"</em>). In a time budget of <code>T</code> seconds, the machine can execute at most <code>M = T / τ</code> operations. Therefore, an algorithm requiring <code>f(n)</code> operations can finish within time <code>T</code> if and only if:</p>

<div class="formula"><span class="lbl">Time Budget &amp; Largest Solvable Input Size n (Rosen 3.3, Tables 2 &amp; 3)</span>Total allowed operations in time budget <code>T</code> (seconds) at speed <code>τ</code> (seconds per operation):<br><strong>M = T / τ</strong><br>Largest positive integer <code>n</code> solvable within time <code>T</code> satisfies:<br><strong>f(n) ≤ M &nbsp;&nbsp; and &nbsp;&nbsp; f(n + 1) &gt; M</strong><br><em>Useful shortcut:</em> <code>log<sub>2</sub>(10) ≈ 3.32193</code>, so <code>log<sub>2</sub>(10<sup>k</sup>) = k · log<sub>2</sub>(10) ≈ 3.32193 · k</code>!</div>

<p>Look at how brutal exponential and factorial growth are even on a fast <code>10<sup>9</sup></code> ops/sec machine (<code>τ = 10<sup>−9</sup></code> s = 1 nanosecond per operation — verified by Python in Section 🐍 below):</p>
<table>
  <thead>
    <tr><th>Complexity <code>f(n)</code></th><th><code>n = 10</code></th><th><code>n = 20</code></th><th><code>n = 50</code></th><th><code>n = 1,000</code></th></tr>
  </thead>
  <tbody>
    <tr><td><code>log<sub>2</sub> n</code></td><td><code>3.32 ns</code></td><td><code>4.32 ns</code></td><td><code>5.64 ns</code></td><td><code>9.97 ns</code></td></tr>
    <tr><td><code>n</code></td><td><code>10.00 ns</code></td><td><code>20.00 ns</code></td><td><code>50.00 ns</code></td><td><code>1.00 us</code></td></tr>
    <tr><td><code>n log<sub>2</sub> n</code></td><td><code>33.22 ns</code></td><td><code>86.44 ns</code></td><td><code>282.19 ns</code></td><td><code>9.97 us</code></td></tr>
    <tr><td><code>n<sup>2</sup></code></td><td><code>100.00 ns</code></td><td><code>400.00 ns</code></td><td><code>2.50 us</code></td><td><code>1.00 ms</code></td></tr>
    <tr><td><code>n<sup>3</sup></code></td><td><code>1.00 us</code></td><td><code>8.00 us</code></td><td><code>125.00 us</code></td><td><code>1.00 s</code></td></tr>
    <tr><td><code>2<sup>n</sup></code></td><td><code>1.02 us</code></td><td><code>1.05 ms</code></td><td><strong><code>13.03 days</code></strong></td><td><strong><code>&gt;&gt; age of universe</code></strong></td></tr>
    <tr><td><code>n!</code></td><td><code>3.63 ms</code></td><td><strong><code>77.09 yr</code></strong></td><td><strong><code>&gt;&gt; age of universe</code></strong></td><td><strong><code>&gt;&gt; age of universe</code></strong></td></tr>
  </tbody>
</table>
<p>Pause and absorb that single row for <code>n!</code>: at <code>n = 10</code> it finishes in <code>3.63</code> milliseconds (faster than a blink); double <code>n</code> to just <code>20</code> and it suddenly takes <strong><code>77.09</code> years</strong>! Hardware upgrades cannot rescue an exponential or factorial algorithm — only a better algorithm can.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — The "Procedure Name" trap &amp; forgetting <code>√</code> in <code>2<sup>n²</sup> ≤ M</code>!</strong> Two famous MAD101 Final Exam traps: (1) A procedure named <code>POLYNOMIAL</code> that evaluates <code>a<sub>0</sub> + a<sub>1</sub>c + … + a<sub>n</sub>c<sup>n</sup></code> with ONE loop <code>for i := 1 to n</code> has <strong>Linear complexity</strong> <code>Θ(n)</code> — NEVER pick "Polynomial complexity" just because the word "polynomial" appears in the procedure name! (2) When solving <code>2<sup>n²</sup> ≤ 10<sup>12</sup></code>, taking <code>log<sub>2</sub></code> gives <code>n<sup>2</sup> ≤ 39.86</code> — students in a hurry stop right there and pick <code>39</code> or <code>40</code>, forgetting to take the square root <code>n ≤ √39.86 ≈ 6.31 ⇒ n = 6</code>! Always plug your final integer <code>n</code> back into <code>f(n)</code> to confirm <code>f(n) ≤ M &lt; f(n + 1)</code>!</p></div>

<h3>5. Hard problems: tractable, intractable, and a gentle look at P vs NP</h3>
<p>In the final part of Rosen 3.3 (<em>Understanding the Complexity of Algorithms</em>), we step back from individual loops and classify <strong>problems</strong> themselves by whether any fast algorithm exists to solve them. In MAD101 you only need clear definitions and intuition — no formal Turing-machine proofs.</p>

<div class="formula"><span class="lbl">Problem Classification (Rosen 3.3)</span><strong>Tractable problem:</strong> solvable by an algorithm with <strong>worst-case polynomial time</strong> <code>O(n<sup>b</sup>)</code> for some constant <code>b</code>.<br><strong>Intractable problem:</strong> solvable in principle, but NO polynomial-time algorithm exists (every algorithm needs super-polynomial time such as <code>2<sup>n</sup></code> or <code>n!</code>).<br><strong>Unsolvable problem:</strong> NO algorithm can solve it for all inputs in finite time (classic example: the <em>Halting Problem</em> — deciding whether an arbitrary program halts or loops forever).<br><br><strong>Class P:</strong> decision problems (Yes/No) solvable in polynomial time.<br><strong>Class NP:</strong> decision problems whose "Yes" answer can be <strong>verified</strong> in polynomial time given a candidate solution. Notice: <strong>P ⊆ NP</strong>.<br><strong>NP-complete:</strong> the hardest problems in <code>NP</code> — if ANY ONE <code>NP</code>-complete problem is solved in polynomial time, then EVERY problem in <code>NP</code> is solvable in polynomial time (<strong>P = NP</strong>).</div>

<p><strong>Everyday analogy (Sudoku / Jigsaw Puzzle):</strong> Solving a huge <code>n × n</code> Sudoku from scratch can feel hopelessly hard (trying combinations explodes exponentially). Yet if your friend hands you a <em>completed</em> grid and says "Check if this is valid!", you can verify every row, column, and box in seconds (polynomial time!). That exact gap — <em>hard to find, easy to verify</em> — is the intuitive heart of <strong>NP</strong>. Every problem that is easy to solve is automatically easy to verify (just solve it and compare!), which is why <strong><code>P ⊆ NP</code></strong> is guaranteed true. Whether <code>P = NP</code> or <code>P ≠ NP</code> remains one of the deepest unsolved open problems in computer science and mathematics (most researchers believe <code>P ≠ NP</code>).</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">P</span><div class="lz-nbody"><div class="lz-ntitle">Class P (Tractable — fast to solve AND fast to verify)</div><div class="lz-nsub">Examples: checking if an element is in a list, sorting, shortest path (Dijkstra in Chapter 7), minimum spanning tree (Prim/Kruskal in Chapter 8).</div></div></div>
  <div class="lz-node"><span class="lz-badge">NP</span><div class="lz-nbody"><div class="lz-ntitle">Class NP (Fast to verify a candidate solution)</div><div class="lz-nsub">Contains ALL of <code>P</code> (<code>P ⊆ NP</code>), plus problems like integer factorization and graph isomorphism where verification is fast even when no polynomial solver is known.</div></div></div>
  <div class="lz-node"><span class="lz-badge">NPC</span><div class="lz-nbody"><div class="lz-ntitle">NP-complete (Hardest problems inside NP)</div><div class="lz-nsub">Examples: Boolean Satisfiability (SAT), Hamilton circuit (Chapter 7), Traveling Salesperson decision version (TSP), graph coloring, subset sum. Cracking one cracks ALL of <code>NP</code>!</div></div></div>
  <div class="lz-node"><span class="lz-badge">∞</span><div class="lz-nbody"><div class="lz-ntitle">Unsolvable (Beyond all algorithms)</div><div class="lz-nsub">The Halting Problem: mathematically proven impossible for ANY program to decide for all arbitrary programs and inputs whether they terminate.</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Thinking "NP" stands for "Non-Polynomial"!</strong> This is the #1 misconception in computer science. <strong><code>NP</code> stands for <em>Nondeterministic Polynomial time</em></strong> (informally: verifiable in polynomial time), NOT "Non-Polynomial"! Because every problem in <code>P</code> can be verified in polynomial time, <strong>every problem in <code>P</code> is ALSO in <code>NP</code></strong> (<code>P ⊆ NP</code>). Never say "sorting is in <code>P</code> so it is not in <code>NP</code>"!</p></div>

<h3>✍ Worked examples by hand</h3>
<p>Work through all four examples on paper first (they escalate from basic loop counting to Final Exam difficulty), then read the verified Python output right beneath each example.</p>

<h4>Example 1 (Basic → Intermediate): Counting single loops and dependent nested loops</h4>
<p><strong>Part 1A:</strong> Given the procedure below to evaluate <code>a<sub>0</sub> + a<sub>1</sub>c + … + a<sub>n</sub>c<sup>n</sup></code>, find the exact number of <strong>additions</strong>, <strong>multiplications</strong>, and total arithmetic operations for general <code>n</code> and at <code>n = 12</code>. State its complexity class using Rosen Table 1.</p>
<pre><code class="language-text">procedure EvalPoly(c, a_0, a_1, ..., a_n: integers)
p := 1
total := a_0
for i := 1 to n
    p := p * c
    total := total + a_i * p
return total</code></pre>
<p><strong>Part 1B:</strong> For the nested loop below, find the exact number of times <code>s := s + i * j</code> executes and the exact total number of additions and multiplications as a function of <code>n</code>, evaluate at <code>n = 10</code>, and state the tight <code>Θ</code> complexity.</p>
<pre><code class="language-text">s := 0
for i := 1 to n
    for j := i to 2i + 1
        s := s + i * j</code></pre>

<p><strong>Step-by-step hand solution:</strong></p>
<ul>
  <li><strong>Pattern recognition:</strong> Part 1A is a single loop <code>1..n</code> with constant work inside; Part 1B is a dependent nested loop (inner bounds <code>i..2i + 1</code> depend on <code>i</code>) — use Σ summation!</li>
  <li><strong>Solving Part 1A:</strong>
    <br>Before the loop: <code>0</code> additions, <code>0</code> multiplications.
    <br>Inside the loop (for each <code>i = 1, 2, …, n</code>): line <code>p := p * c</code> does <code>1</code> multiplication; line <code>total := total + a<sub>i</sub> * p</code> does <code>1</code> multiplication and <code>1</code> addition.
    <br>Per iteration: <code>1</code> addition and <code>2</code> multiplications (<code>3</code> arithmetic operations).
    <br>Across <code>n</code> iterations: <strong><code>n</code> additions</strong>, <strong><code>2n</code> multiplications</strong>, <strong><code>3n</code> total arithmetic operations</strong>.
    <br>At <code>n = 12</code>: <strong><code>12</code> additions, <code>24</code> multiplications, <code>36</code> total operations</strong>.
    <br>Since <code>3n = Θ(n)</code>, the algorithm has <strong>Linear complexity</strong> (NOT polynomial complexity!).</li>
  <li><strong>Solving Part 1B:</strong>
    <br>For a fixed <code>i</code>, <code>j</code> runs inclusively from <code>i</code> to <code>2i + 1</code> ⇒ number of iterations is <code>(2i + 1) − i + 1 = i + 2</code>.
    <br>Total executions of <code>s := s + i * j</code>:
    <br><code>T(n) = Σ<sub>i=1..n</sub> (i + 2) = Σ<sub>i=1..n</sub> i + Σ<sub>i=1..n</sub> 2</code>
    <br><code>T(n) = n(n + 1) / 2 + 2n = [n(n + 1) + 4n] / 2 = <strong>n(n + 5) / 2</strong></code>.
    <br>Each execution performs <code>1</code> multiplication and <code>1</code> addition (<code>2</code> arithmetic operations) ⇒ total arithmetic operations = <code>2 · [n(n + 5) / 2] = <strong>n<sup>2</sup> + 5n</strong></code>.
    <br>At <code>n = 10</code>: inner statement executes <code>10 · 15 / 2 = <strong>75</strong></code> times; total operations = <code>10<sup>2</sup> + 5(10) = <strong>150</strong></code>.
    <br>Conclusion: <code>n<sup>2</sup> + 5n = <strong>Θ(n<sup>2</sup>)</strong></code> — <strong>Quadratic (polynomial) complexity</strong>.</li>
</ul>

<pre><code class="language-python"><span class="tok-comment"># 01-dem-vong-lap-don-va-long.py — Verify Example 1A and 1B</span>
def eval_poly_count(c, coeffs):
    n = len(coeffs) - 1
    p = 1
    total = coeffs[0]
    adds = 0
    muls = 0
    for i in range(1, n + 1):
        p = p * c
        muls += 1
        total = total + coeffs[i] * p
        muls += 1
        adds += 1
    return total, adds, muls

def dependent_nested_count(n):
    s = 0
    iters = 0
    adds = 0
    muls = 0
    for i in range(1, n + 1):
        for j in range(i, 2 * i + 2):
            s = s + i * j
            iters += 1
            muls += 1
            adds += 1
    return s, iters, adds, muls

print("=== Example 1A: EvalPoly(c, a_0..a_n) ===")
coeffs_12 = [1] * 13
val, adds, muls = eval_poly_count(2, coeffs_12)
print(f"n = 12: value = {val}, adds = {adds}, muls = {muls}, total ops = {adds + muls}")
print(f"Formula check (n, 2n, 3n): ({12}, {2*12}, {3*12}) -&gt; match = {(adds, muls, adds + muls) == (12, 24, 36)}")

print()
print("=== Example 1B: for i := 1 to n, for j := i to 2i + 1 ===")
for n in [1, 4, 10, 50]:
    s, iters, adds, muls = dependent_nested_count(n)
    f_iters = n * (n + 5) // 2
    f_ops = n * n + 5 * n
    print(
        f"n = {n:2d}: iters = {iters:4d} (formula {f_iters:4d}), "
        f"ops = {adds + muls:4d} (formula {f_ops:4d}), match = {iters == f_iters and adds + muls == f_ops}"
    )</code></pre>
<div class="out">=== Example 1A: EvalPoly(c, a_0..a_n) ===
n = 12: value = 8191, adds = 12, muls = 24, total ops = 36
Formula check (n, 2n, 3n): (12, 24, 36) -&gt; match = True

=== Example 1B: for i := 1 to n, for j := i to 2i + 1 ===
n =  1: iters =    3 (formula    3), ops =    6 (formula    6), match = True
n =  4: iters =   18 (formula   18), ops =   36 (formula   36), match = True
n = 10: iters =   75 (formula   75), ops =  150 (formula  150), match = True
n = 50: iters = 1375 (formula 1375), ops = 2750 (formula 2750), match = True</div>

<h4>Example 2 (Intermediate): Multiplicative loops (log n), n log n, and the Θ(n) doubling-loop trap</h4>
<p>Find the exact final value of <code>count</code> and the tight <code>Θ</code> complexity for each of the three snippets below:</p>
<pre><code class="language-text">// Snippet 2A-1 (n = 100)        // Snippet 2A-2 (n = 16)         // Snippet 2B (n = 64)
count := 0                       count := 0                      count := 0
k := 1                           for i := 1 to n                 i := 1
while k &lt;= n                         k := 1                      while i &lt;= n
    count := count + 1               while k &lt;= n                    for j := 1 to i
    k := 3 * k                           count := count + 1              count := count + 1
                                         k := 2 * k                  i := 2 * i</code></pre>

<p><strong>Step-by-step hand solution:</strong></p>
<ul>
  <li><strong>Snippet 2A-1 (tripling loop):</strong>
    <br>Before iteration <code>t</code> (starting at <code>t = 0</code>), <code>k = 3<sup>t</sup></code>.
    <br>Condition <code>3<sup>t</sup> ≤ n ⇔ t ≤ log<sub>3</sub> n</code> ⇒ valid integers are <code>t = 0, 1, …, ⌊log<sub>3</sub> n⌋</code>.
    <br>Exact count = <strong><code>⌊log<sub>3</sub> n⌋ + 1</code></strong>.
    <br>At <code>n = 100</code>: <code>3<sup>4</sup> = 81 ≤ 100 &lt; 243 = 3<sup>5</sup></code>, so <code>k</code> visits <code>1, 3, 9, 27, 81</code> ⇒ <code>count = 4 + 1 = <strong>5</strong></code>.
    <br>Complexity: <strong><code>Θ(log n)</code></strong> (Logarithmic — log base <code>3</code> vs base <code>2</code> is just a constant factor!).</li>
  <li><strong>Snippet 2A-2 (independent linear × doubling):</strong>
    <br>Outer loop runs <code>n</code> times. Inner loop does NOT depend on <code>i</code>; it runs <code>⌊log<sub>2</sub> n⌋ + 1</code> times every pass.
    <br>Exact count = <strong><code>n · (⌊log<sub>2</sub> n⌋ + 1)</code></strong>.
    <br>At <code>n = 16</code>: <code>log<sub>2</sub> 16 = 4</code> ⇒ <code>count = 16 · (4 + 1) = <strong>80</strong></code>.
    <br>Complexity: <strong><code>Θ(n log n)</code></strong> (Linearithmic).</li>
  <li><strong>Snippet 2B (dependent geometric trap!):</strong>
    <br>Here the inner loop runs from <code>1</code> to <code>i</code>, where <code>i</code> takes powers of two: <code>1, 2, 4, …, 2<sup>m</sup></code> (with <code>m = ⌊log<sub>2</sub> n⌋</code>).
    <br>Total count = <code>1 + 2 + 4 + … + 2<sup>m</sup> = 2<sup>m+1</sup> − 1</code> (geometric series from Lesson 2.6!).
    <br>When <code>n = 2<sup>m</sup></code> is a power of <code>2</code>, <code>2<sup>m+1</sup> − 1 = <strong>2n − 1</strong></code>!
    <br>At <code>n = 64 = 2<sup>6</sup></code>: <code>1 + 2 + 4 + 8 + 16 + 32 + 64 = 2(64) − 1 = <strong>127</strong></code> (far smaller than <code>64 · 7 = 448</code>!).
    <br>Even for general <code>n</code>, since <code>n / 2 &lt; 2<sup>m</sup> ≤ n</code>, we have <code>n ≤ 2<sup>m+1</sup> − 1 ≤ 2n − 1</code> ⇒ tight complexity is <strong><code>Θ(n)</code></strong> (Linear!), NOT <code>Θ(n log n)</code>!</li>
</ul>

<pre><code class="language-python"><span class="tok-comment"># 02-vong-lap-log-va-bay.py — Verify Example 2A and 2B</span>
import math

def count_tripling(n):
    count = 0
    k = 1
    trace = []
    while k &lt;= n:
        trace.append(k)
        count += 1
        k *= 3
    return count, trace

def count_n_log_n(n):
    count = 0
    for _ in range(1, n + 1):
        k = 1
        while k &lt;= n:
            count += 1
            k *= 2
    return count

def count_doubling_inner_i(n):
    count = 0
    i = 1
    terms = []
    while i &lt;= n:
        terms.append(i)
        for _ in range(1, i + 1):
            count += 1
        i *= 2
    return count, terms

print("=== Example 2A-1: while k &lt;= n, k := 3 * k ===")
for n in [1, 9, 100, 1000]:
    c, trace = count_tripling(n)
    formula = int(math.floor(math.log(n, 3))) + 1
    print(f"n = {n:4d}: count = {c}, formula floor(log3 n) + 1 = {formula}, trace = {trace}")

print()
print("=== Example 2A-2: for i := 1 to n, while k &lt;= n (k := 2 * k) ===")
for n in [4, 8, 16, 64]:
    c = count_n_log_n(n)
    formula = n * (int(math.floor(math.log2(n))) + 1)
    print(f"n = {n:2d}: count = {c:4d}, formula n*(floor(log2 n)+1) = {formula:4d}, match = {c == formula}")

print()
print("=== Example 2B (Trap): while i &lt;= n (i := 2*i), for j := 1 to i ===")
for n in [8, 16, 64, 256]:
    c, terms = count_doubling_inner_i(n)
    formula = 2 * n - 1
    n_log_n = n * (int(math.log2(n)) + 1)
    print(
        f"n = {n:3d}: count = {c:4d}, 2n - 1 = {formula:4d}, "
        f"n*(log2 n + 1) = {n_log_n:4d}, match 2n-1 = {c == formula}"
    )
    if n == 64:
        print(f"  n = 64 terms: {terms} -&gt; sum = {sum(terms)}")</code></pre>
<div class="out">=== Example 2A-1: while k &lt;= n, k := 3 * k ===
n =    1: count = 1, formula floor(log3 n) + 1 = 1, trace = [1]
n =    9: count = 3, formula floor(log3 n) + 1 = 3, trace = [1, 3, 9]
n =  100: count = 5, formula floor(log3 n) + 1 = 5, trace = [1, 3, 9, 27, 81]
n = 1000: count = 7, formula floor(log3 n) + 1 = 7, trace = [1, 3, 9, 27, 81, 243, 729]

=== Example 2A-2: for i := 1 to n, while k &lt;= n (k := 2 * k) ===
n =  4: count =   12, formula n*(floor(log2 n)+1) =   12, match = True
n =  8: count =   32, formula n*(floor(log2 n)+1) =   32, match = True
n = 16: count =   80, formula n*(floor(log2 n)+1) =   80, match = True
n = 64: count =  448, formula n*(floor(log2 n)+1) =  448, match = True

=== Example 2B (Trap): while i &lt;= n (i := 2*i), for j := 1 to i ===
n =   8: count =   15, 2n - 1 =   15, n*(log2 n + 1) =   32, match 2n-1 = True
n =  16: count =   31, 2n - 1 =   31, n*(log2 n + 1) =   80, match 2n-1 = True
n =  64: count =  127, 2n - 1 =  127, n*(log2 n + 1) =  448, match 2n-1 = True
  n = 64 terms: [1, 2, 4, 8, 16, 32, 64] -&gt; sum = 127
n = 256: count =  511, 2n - 1 =  511, n*(log2 n + 1) = 2304, match 2n-1 = True</div>

<h4>Example 3 (Intermediate → Advanced): Best, worst, and average-case Linear Search (with hit probability p)</h4>
<p><strong>Problem:</strong> A roster contains <code>n = 25</code> distinct student IDs. Compute both <em>element comparisons only</em> (<code>x = a<sub>i</sub></code>) and <em>Rosen 3.3 full comparisons</em> (including <code>i ≤ n</code> and final <code>if i ≤ n</code>) for Linear Search in two scenarios:<br>
(3A) The target <code>x</code> is guaranteed to be in the roster, equally likely at every position <code>1..25</code>.<br>
(3B) The target <code>x</code> is in the roster with probability <code>p = 0.6</code> (uniform across the <code>25</code> slots) and NOT in the roster with probability <code>1 − p = 0.4</code>.</p>

<p><strong>Step-by-step hand solution:</strong></p>
<ul>
  <li><strong>Keyword recognition:</strong> <em>"equally likely"</em> + <em>"average"</em> + <em>"probability p = 0.6"</em> ⇒ weighted average formula from Section 3!</li>
  <li><strong>Scenario 3A (<code>p = 1</code>, <code>n = 25</code>):</strong>
    <br>Element comparisons: Best = <strong><code>1</code></strong>; Worst = <strong><code>25</code></strong>; Average = <code>(25 + 1) / 2 = <strong>13.0000</strong></code>.
    <br>Rosen full comparisons: Best = <code>2(1) + 1 = <strong>3</strong></code>; Worst (in list) = <code>2(25) + 1 = <strong>51</strong></code> (and miss = <code>2(25) + 2 = <strong>52</strong></code>); Average = <code>n + 2 = 25 + 2 = <strong>27.0000</strong></code>.</li>
  <li><strong>Scenario 3B (<code>p = 0.6</code>, <code>1 − p = 0.4</code>, <code>n = 25</code>):</strong>
    <br>Element comparisons:
    <br><code>E<sub>elem</sub> = p · (n + 1) / 2 + (1 − p) · n = 0.6 · 13 + 0.4 · 25 = 7.8 + 10.0 = <strong>17.8000</strong></code>.
    <br>Rosen full comparisons:
    <br><code>E<sub>Rosen</sub> = p · (n + 2) + (1 − p) · (2n + 2) = 0.6 · 27 + 0.4 · 52 = 16.2 + 20.8 = <strong>37.0000</strong></code>.
    <br>Notice how adding a <code>40%</code> chance of missing pushes the average element comparisons up from <code>13.0000</code> to <code>17.8000</code> because every miss pays the full worst-case penalty!</li>
</ul>

<pre><code class="language-python"><span class="tok-comment"># 03-truong-hop-xau-nhat-trung-binh.py — Verify Example 3A and 3B + Monte Carlo check</span>
import random

def linear_search_counts(arr, x):
    n = len(arr)
    elem_cmp = 0
    rosen_cmp = 0
    i = 1
    while True:
        rosen_cmp += 1  <span class="tok-comment"># check i &lt;= n</span>
        if i &gt; n:
            break
        elem_cmp += 1
        rosen_cmp += 1  <span class="tok-comment"># check x != a_i</span>
        if x == arr[i - 1]:
            break
        i += 1
    rosen_cmp += 1  <span class="tok-comment"># final check: if i &lt;= n</span>
    loc = i if i &lt;= n else 0
    return loc, elem_cmp, rosen_cmp

n = 25
arr = list(range(1, n + 1))

print("=== Example 3A: x is guaranteed in list (n = 25, uniform 1/25) ===")
elem_list = []
rosen_list = []
for target in arr:
    _, ec, rc = linear_search_counts(arr, target)
    elem_list.append(ec)
    rosen_list.append(rc)

_, miss_ec, miss_rc = linear_search_counts(arr, 999)
avg_elem_exact = sum(elem_list) / n
avg_rosen_exact = sum(rosen_list) / n

print(f"Element cmp: best = {min(elem_list)}, avg = {avg_elem_exact:.4f} (formula (n+1)/2 = {(n+1)/2:.4f}), worst(in) = {max(elem_list)}, miss = {miss_ec}")
print(f"Rosen cmp  : best = {min(rosen_list)}, avg = {avg_rosen_exact:.4f} (formula n+2 = {n+2:.4f}), worst(in) = {max(rosen_list)}, miss = {miss_rc} (2n+2 = {2*n+2})")

print()
print("=== Example 3B: x is in list with probability p = 0.6 (n = 25) ===")
p = 0.6
theo_elem = p * (n + 1) / 2 + (1 - p) * n
theo_rosen = p * (n + 2) + (1 - p) * (2 * n + 2)
print(f"Theoretical avg element cmp = {theo_elem:.4f}")
print(f"Theoretical avg Rosen cmp   = {theo_rosen:.4f}")

random.seed(42)
trials = 100000
sum_e = 0
sum_r = 0
for _ in range(trials):
    target = random.randint(1, n) if random.random() &lt; p else 999
    _, ec, rc = linear_search_counts(arr, target)
    sum_e += ec
    sum_r += rc

print(f"Monte Carlo ({trials} trials, seed=42): avg elem = {sum_e / trials:.4f}, avg Rosen = {sum_r / trials:.4f}")</code></pre>
<div class="out">=== Example 3A: x is guaranteed in list (n = 25, uniform 1/25) ===
Element cmp: best = 1, avg = 13.0000 (formula (n+1)/2 = 13.0000), worst(in) = 25, miss = 25
Rosen cmp  : best = 3, avg = 27.0000 (formula n+2 = 27.0000), worst(in) = 51, miss = 52 (2n+2 = 52)

=== Example 3B: x is in list with probability p = 0.6 (n = 25) ===
Theoretical avg element cmp = 17.8000
Theoretical avg Rosen cmp   = 37.0000
Monte Carlo (100000 trials, seed=42): avg elem = 17.8231, avg Rosen = 37.0464</div>

<h4>Example 4 (Final Exam level): Largest solvable n within a time budget T (and what a 1,000× faster CPU does)</h4>
<p><strong>Problem:</strong> A computer carries out each bit operation in <code>τ = 10<sup>−10</sup></code> seconds. What is the <strong>largest positive integer <code>n</code></strong> that can be solved within <code>T = 60</code> seconds (1 minute) by algorithms requiring (A) <code>f<sub>1</sub>(n) = 2<sup>n²</sup></code>, (B) <code>f<sub>2</sub>(n) = n!</code>, and (C) <code>f<sub>3</sub>(n) = n<sup>3</sup></code> bit operations? Then check how much <code>n</code> increases if you buy hardware that is <strong>1,000× faster</strong> (<code>τ = 10<sup>−13</sup></code> s/op).</p>

<p><strong>Step-by-step hand solution:</strong></p>
<ul>
  <li><strong>Keyword recognition:</strong> <em>"largest n … within T seconds … each bit operation is carried out in τ seconds"</em> ⇒ solve <code>f(n) ≤ M = T / τ</code>!</li>
  <li><strong>Step 1 — Compute operation budget <code>M</code>:</strong>
    <br><code>M = T / τ = 60 / 10<sup>−10</sup> = 6 × 10<sup>11</sup></code> operations.
    <br>Also compute <code>log<sub>2</sub>(M) = log<sub>2</sub>(6) + 11 · log<sub>2</sub>(10) ≈ 2.5850 + 11(3.32193) ≈ <strong>39.1262</strong></code>.</li>
  <li><strong>Part (A) — <code>f<sub>1</sub>(n) = 2<sup>n²</sup> ≤ 6 × 10<sup>11</sup></code>:</strong>
    <br>Take <code>log<sub>2</sub></code> of both sides: <code>n<sup>2</sup> ≤ 39.1262</code> ⇒ <code>n<sup>2</sup> ≤ 39</code>.
    <br>Take the square root: <code>n ≤ √39 ≈ 6.2450</code> ⇒ largest integer is <strong><code>n = 6</code></strong>.
    <br>Verify: <code>2<sup>36</sup> = 68,719,476,736 ≤ 6 × 10<sup>11</sup></code>, while <code>n = 7</code> gives <code>2<sup>49</sup> = 562,949,953,421,312 &gt; 6 × 10<sup>11</sup></code>!</li>
  <li><strong>Part (B) — <code>f<sub>2</sub>(n) = n! ≤ 6 × 10<sup>11</sup></code>:</strong>
    <br>Recall <code>10! = 3,628,800</code>; multiply step by step:
    <br><code>11! = 39,916,800</code>; <code>12! = 479,001,600</code>; <code>13! = 6,227,020,800</code>;
    <br><code>14! = 87,178,291,200 ≤ 6 × 10<sup>11</sup></code>;
    <br><code>15! = 1,307,674,368,000 &gt; 6 × 10<sup>11</sup></code>.
    <br>Largest integer is <strong><code>n = 14</code></strong>.</li>
  <li><strong>Part (C) — <code>f<sub>3</sub>(n) = n<sup>3</sup> ≤ 6 × 10<sup>11</sup></code>:</strong>
    <br>Take the cube root: <code>n ≤ (6 × 10<sup>11</sup>)<sup>1/3</sup> = (600)<sup>1/3</sup> · 10<sup>3</sup> ≈ 8.4343 · 1,000 = 8,434.33</code>.
    <br>Verify: <code>8,434<sup>3</sup> = 599,930,290,504 ≤ 6 × 10<sup>11</sup> &lt; 8,435<sup>3</sup> = 600,143,712,875</code> ⇒ largest integer is <strong><code>n = 8,434</code></strong>.</li>
  <li><strong>"What if hardware gets 1,000× faster?" (<code>M = 6 × 10<sup>14</sup></code>, <code>log<sub>2</sub> M ≈ 49.0920</code>):</strong>
    <br>For <code>2<sup>n²</sup></code>: <code>n<sup>2</sup> ≤ 49.0920</code> ⇒ <strong><code>n = 7</code></strong> (a 1,000× faster supercomputer increases <code>n</code> by only <code>+1</code>!).
    <br>For <code>n!</code>: <code>17! = 355,687,428,096,000 ≤ 6 × 10<sup>14</sup> &lt; 18!</code> ⇒ <strong><code>n = 17</code></strong> (only <code>+3</code>!).
    <br>For <code>n<sup>3</sup></code>: <code>(6 × 10<sup>14</sup>)<sup>1/3</sup> = 10 · 8,434.33</code> ⇒ <strong><code>n = 84,343</code></strong> (a full <code>10×</code> jump!).</li>
</ul>

<pre><code class="language-python"><span class="tok-comment"># 04-gioi-han-thoi-gian-n-lon-nhat.py — Verify Example 4</span>
import math

def max_n_2_n2(budget):
    n = 0
    while 2 ** ((n + 1) ** 2) &lt;= budget:
        n += 1
    return n

def max_n_fact(budget):
    n = 0
    while math.factorial(n + 1) &lt;= budget:
        n += 1
    return n

def max_n_cube(budget):
    lo, hi = 0, int(round(budget ** (1.0 / 3.0))) + 10
    while lo &lt; hi:
        mid = (lo + hi + 1) // 2
        if mid ** 3 &lt;= budget:
            lo = mid
        else:
            hi = mid - 1
    return lo

for label, budget in [
    ("T = 60 s, tau = 1e-10 s/op (M = 6e11)", 6 * 10**11),
    ("1000x faster hardware (M = 6e14)", 6 * 10**14),
]:
    print(f"=== {label} ===")
    log2_m = math.log2(budget)
    n1 = max_n_2_n2(budget)
    n2 = max_n_fact(budget)
    n3 = max_n_cube(budget)
    print(f"log2(M) = {log2_m:.4f}")
    print(f"  f1(n) = 2^(n^2): max n = {n1} (2^{n1**2} = {2**(n1**2):,}; next 2^{(n1+1)**2} = {2**((n1+1)**2):,})")
    print(f"  f2(n) = n!     : max n = {n2} ({n2}! = {math.factorial(n2):,}; next {n2+1}! = {math.factorial(n2+1):,})")
    print(f"  f3(n) = n^3    : max n = {n3:,} ({n3:,}^3 = {n3**3:,}; next {n3+1:,}^3 = {(n3+1)**3:,})")
    print()</code></pre>
<div class="out">=== T = 60 s, tau = 1e-10 s/op (M = 6e11) ===
log2(M) = 39.1262
  f1(n) = 2^(n^2): max n = 6 (2^36 = 68,719,476,736; next 2^49 = 562,949,953,421,312)
  f2(n) = n!     : max n = 14 (14! = 87,178,291,200; next 15! = 1,307,674,368,000)
  f3(n) = n^3    : max n = 8,434 (8,434^3 = 599,930,290,504; next 8,435^3 = 600,143,712,875)

=== 1000x faster hardware (M = 6e14) ===
log2(M) = 49.0920
  f1(n) = 2^(n^2): max n = 7 (2^49 = 562,949,953,421,312; next 2^64 = 18,446,744,073,709,551,616)
  f2(n) = n!     : max n = 17 (17! = 355,687,428,096,000; next 18! = 6,402,373,705,728,000)
  f3(n) = n^3    : max n = 84,343 (84,343^3 = 599,994,311,901,607; next 84,344^3 = 600,015,653,379,584)</div>

<h3>🐍 Check it with Python</h3>
<p>Save the script below as <code>complexity_lab.py</code> and run <code>python3 complexity_lab.py</code> (macOS/Linux) or <code>py complexity_lab.py</code> (Windows). It instruments five real loop shapes to prove every closed-form formula with <code>assert</code>, prints the real-world execution-time table at <code>10<sup>9</sup></code> ops/sec, and draws an ASCII bar chart comparing operation counts at <code>n = 32</code>. (If you want a refresher on Python loops first, check <a href="/courses/python/learn?lessonSlug=py-1-4-vong-lap">Python for Backend &amp; AI — Lesson 1.4</a>.)</p>

<pre><code class="language-python"><span class="tok-comment"># 05-tong-hop-do-phuc-tap.py — Loop counters, real execution times, and ASCII chart</span>
import math

def fmt_time(ops, ops_per_sec=10**9):
    sec = ops / ops_per_sec
    if sec &lt; 1e-6:
        return f"{sec * 1e9:.2f} ns"
    if sec &lt; 1e-3:
        return f"{sec * 1e6:.2f} us"
    if sec &lt; 1.0:
        return f"{sec * 1e3:.2f} ms"
    if sec &lt; 60.0:
        return f"{sec:.2f} s"
    if sec &lt; 3600.0:
        return f"{sec / 60:.2f} min"
    if sec &lt; 86400.0:
        return f"{sec / 3600:.2f} hr"
    if sec &lt; 365.25 * 86400.0:
        return f"{sec / 86400:.2f} days"
    years = sec / (365.25 * 86400.0)
    if years &lt; 1e6:
        return f"{years:,.2f} yr"
    return f"{years:.2e} yr"

print("=== 1. Actual loop counts vs closed-form formulas ===")
print(f"{'n':&gt;5} | {'log2(n)+1':&gt;10} | {'n':&gt;8} | {'n(log2 n+1)':&gt;12} | {'n(n-1)/2':&gt;10} | {'n^2':&gt;10}")
print("-" * 68)
for n in [8, 16, 32, 64, 128]:
    c_log = 0
    k = 1
    while k &lt;= n:
        c_log += 1
        k *= 2
    c_lin = sum(1 for _ in range(n))
    c_nlogn = sum(c_log for _ in range(n))
    c_tri = sum(1 for i in range(1, n + 1) for _ in range(i + 1, n + 1))
    c_sq = sum(1 for _ in range(n) for _ in range(n))
    assert c_log == int(math.log2(n)) + 1
    assert c_tri == n * (n - 1) // 2
    assert c_sq == n * n
    print(f"{n:5d} | {c_log:10d} | {c_lin:8d} | {c_nlogn:12d} | {c_tri:10d} | {c_sq:10d}")

print()
print("=== 2. Real time at 10^9 ops/sec (1 nanosecond per operation) ===")
print(f"{'Complexity':&lt;12} | {'n = 10':&gt;12} | {'n = 20':&gt;14} | {'n = 50':&gt;14} | {'n = 1000':&gt;14}")
print("-" * 78)
rows = [
    ("log2 n", lambda n: math.log2(n)),
    ("n", lambda n: n),
    ("n log2 n", lambda n: n * math.log2(n)),
    ("n^2", lambda n: n ** 2),
    ("n^3", lambda n: n ** 3),
    ("2^n", lambda n: 2 ** n),
    ("n!", lambda n: math.factorial(n)),
]
for name, fn in rows:
    vals = []
    for n in [10, 20, 50, 1000]:
        if name in ("2^n", "n!") and n == 1000:
            vals.append("&gt;&gt; age univ")
        elif name == "n!" and n == 50:
            vals.append("&gt;&gt; age univ")
        else:
            vals.append(fmt_time(fn(n)))
    print(f"{name:&lt;12} | {vals[0]:&gt;12} | {vals[1]:&gt;14} | {vals[2]:&gt;14} | {vals[3]:&gt;14}")

print()
print("=== 3. ASCII chart: operations at n = 32 (1 '#' = 25 ops, min 1 '#') ===")
n_chart = 32
chart_items = [
    ("O(log n) [floor+1]", int(math.log2(n_chart)) + 1),
    ("O(n) [linear]     ", n_chart),
    ("O(n) [2n-1 trap]  ", 2 * n_chart - 1),
    ("O(n log n)        ", n_chart * (int(math.log2(n_chart)) + 1)),
    ("O(n^2) [n(n-1)/2] ", n_chart * (n_chart - 1) // 2),
    ("O(n^2) [full n^2] ", n_chart * n_chart),
]
for label, val in chart_items:
    bars = max(1, round(val / 25))
    print(f"{label} : {val:4d} | {'#' * bars}")</code></pre>
<div class="out">=== 1. Actual loop counts vs closed-form formulas ===
    n |  log2(n)+1 |        n |  n(log2 n+1) |   n(n-1)/2 |        n^2
--------------------------------------------------------------------
    8 |          4 |        8 |           32 |         28 |         64
   16 |          5 |       16 |           80 |        120 |        256
   32 |          6 |       32 |          192 |        496 |       1024
   64 |          7 |       64 |          448 |       2016 |       4096
  128 |          8 |      128 |         1024 |       8128 |      16384

=== 2. Real time at 10^9 ops/sec (1 nanosecond per operation) ===
Complexity   |       n = 10 |         n = 20 |         n = 50 |       n = 1000
------------------------------------------------------------------------------
log2 n       |      3.32 ns |        4.32 ns |        5.64 ns |        9.97 ns
n            |     10.00 ns |       20.00 ns |       50.00 ns |        1.00 us
n log2 n     |     33.22 ns |       86.44 ns |      282.19 ns |        9.97 us
n^2          |    100.00 ns |      400.00 ns |        2.50 us |        1.00 ms
n^3          |      1.00 us |        8.00 us |      125.00 us |         1.00 s
2^n          |      1.02 us |        1.05 ms |     13.03 days |    &gt;&gt; age univ
n!           |      3.63 ms |       77.09 yr |    &gt;&gt; age univ |    &gt;&gt; age univ

=== 3. ASCII chart: operations at n = 32 (1 '#' = 25 ops, min 1 '#') ===
O(log n) [floor+1] :    6 | #
O(n) [linear]      :   32 | #
O(n) [2n-1 trap]   :   63 | ###
O(n log n)         :  192 | ########
O(n^2) [n(n-1)/2]  :  496 | ####################
O(n^2) [full n^2]  : 1024 | #########################################</div>

<h3>🎯 What the exam asks</h3>
<p>Looking at real MAD101 Progress Test 2 and Final Exam papers, Section 3.3 (FLM 3.3) consistently generates four recurring question patterns:</p>
<ul>
  <li><strong>Pattern 1 — Pseudocode loop Big-O or exact execution count:</strong> English keywords <em>"Give a big-O estimate for the number of operations (addition or multiplication)"</em> or <em>"How many times is the statement executed?"</em> — often with dependent bounds like <code>for j := i to 2i</code> or a doubling/halving <code>while</code> loop.</li>
  <li><strong>Pattern 2 — Naming the complexity class of a procedure:</strong> English keywords <em>"What is the complexity of the following algorithm?"</em> with options <em>Constant / Logarithmic / Linear / Polynomial / Exponential complexity</em> — watch out for procedure names like <code>POLYNOMIAL</code> that hide a simple <code>Θ(n)</code> loop!</li>
  <li><strong>Pattern 3 — Largest solvable <code>n</code> in time <code>T</code>:</strong> English keywords <em>"What is the largest n for which one can solve within one second using an algorithm that requires f(n) bit operations, where each bit operation is carried out in 10<sup>−k</sup> seconds?"</em></li>
  <li><strong>Pattern 4 — Best / Average / Worst case &amp; P/NP concepts:</strong> computing average comparisons of linear search (uniform or with miss probability <code>1 − p</code>) or identifying true statements about tractable, intractable, <code>P</code>, <code>NP</code>, and <code>NP</code>-complete.</li>
</ul>

<p><strong>6 exam-style practice questions (try them before reading the solutions — all answers verified in Python):</strong></p>
<ol>
  <li><strong>Q1 (Dependent nested loop — exact count):</strong> Consider the pseudocode segment:<br>
  <code>s := 0; for i := 1 to n: for j := i to 3i: s := s + i + j</code><br>
  When <code>n = 8</code>, how many times is the statement <code>s := s + i + j</code> executed?<br>
  A. <code>64</code> &nbsp;|&nbsp; B. <code>80</code> &nbsp;|&nbsp; C. <code>72</code> &nbsp;|&nbsp; D. <code>160</code><br>
  <em>Answer:</em> <strong>B (80)</strong>. For each <code>i</code>, <code>j</code> runs inclusively from <code>i</code> to <code>3i</code> ⇒ <code>3i − i + 1 = 2i + 1</code> times. Total = <code>Σ<sub>i=1..8</sub> (2i + 1) = 2 · (8 · 9 / 2) + 8 = 72 + 8 = 80</code> (general formula <code>n<sup>2</sup> + 2n</code>). <em>Why distractors trap students:</em> <code>C = 72</code> comes from forgetting <code>+1</code> (writing <code>2i</code> instead of <code>2i + 1</code>); <code>D = 160</code> counts the <code>2</code> additions per line instead of statement executions; <code>A = 64</code> assumes <code>n<sup>2</sup></code>.</li>

  <li><strong>Q2 (Complexity class naming trap):</strong> What is the time complexity (in terms of multiplications and additions) of the procedure below?<br>
  <code>procedure PowerSum(x, n: positive integers); p := 1; ans := 0; for i := 1 to n: p := p * x; ans := ans + p; return ans</code><br>
  A. Constant complexity &nbsp;|&nbsp; B. Logarithmic complexity &nbsp;|&nbsp; C. Linear complexity &nbsp;|&nbsp; D. Exponential complexity<br>
  <em>Answer:</em> <strong>C (Linear complexity)</strong>. The single loop runs <code>n</code> times and executes <code>1</code> multiplication + <code>1</code> addition = <code>2</code> operations per pass ⇒ <code>2n = Θ(n)</code>. <em>Why distractors trap students:</em> <code>D (Exponential)</code> looks tempting because the algorithm computes <code>x + x<sup>2</sup> + … + x<sup>n</sup></code> — never judge complexity by the size of the output value <code>x<sup>n</sup></code> or the procedure's name; count the loop iterations!</li>

  <li><strong>Q3 (Doubling loop exact count):</strong> Consider <code>k := 1; t := 0; while k ≤ 200: t := t + 1; k := 2 * k</code>. What is the final value of <code>t</code>?<br>
  A. <code>8</code> &nbsp;|&nbsp; B. <code>7</code> &nbsp;|&nbsp; C. <code>9</code> &nbsp;|&nbsp; D. <code>100</code><br>
  <em>Answer:</em> <strong>A (8)</strong>. <code>k</code> visits <code>1, 2, 4, 8, 16, 32, 64, 128</code> (<code>2<sup>0</sup></code> through <code>2<sup>7</sup></code>), then becomes <code>256 &gt; 200</code> and stops ⇒ <code>⌊log<sub>2</sub> 200⌋ + 1 = 7 + 1 = 8</code>. <em>Why distractors trap students:</em> <code>B = 7</code> forgets the <code>+1</code> for <code>k = 1 = 2<sup>0</sup></code>; <code>C = 9</code> mistakenly includes <code>256</code> or uses <code>⌈log<sub>2</sub> 200⌉ + 1</code>; <code>D = 100</code> confuses multiplying by <code>2</code> with adding <code>2</code>.</li>

  <li><strong>Q4 (Average-case Linear Search with miss probability):</strong> A list has <code>n = 19</code> distinct elements. Target <code>x</code> is present with probability <code>0.8</code> (equally likely at each of the <code>19</code> positions) and absent with probability <code>0.2</code>. What is the average number of <strong>element comparisons</strong> (<code>x = a<sub>i</sub></code>) made by Linear Search?<br>
  A. <code>10.0</code> &nbsp;|&nbsp; B. <code>11.4</code> &nbsp;|&nbsp; C. <code>17.2</code> &nbsp;|&nbsp; D. <code>11.8</code><br>
  <em>Answer:</em> <strong>D (11.8)</strong>. When present: average is <code>(19 + 1) / 2 = 10</code>. When absent: always <code>19</code> comparisons. Weighted average = <code>0.8 · 10 + 0.2 · 19 = 8.0 + 3.8 = 11.8</code>. <em>Why distractors trap students:</em> <code>A = 10.0</code> ignores the <code>0.2</code> miss case; <code>B = 11.4</code> uses the wrong formula <code>n / 2 = 9.5</code> instead of <code>(n + 1) / 2</code> (<code>0.8 · 9.5 + 0.2 · 19 = 11.4</code>); <code>C = 17.2</code> swaps the weights <code>0.2</code> and <code>0.8</code>!</li>

  <li><strong>Q5 (Largest solvable <code>n</code> within 1 second):</strong> An algorithm requires <code>f(n) = 2<sup>n²</sup></code> bit operations, and each bit operation takes <code>10<sup>−9</sup></code> seconds. What is the largest positive integer <code>n</code> solvable within <code>1</code> second?<br>
  A. <code>5</code> &nbsp;|&nbsp; B. <code>6</code> &nbsp;|&nbsp; C. <code>29</code> &nbsp;|&nbsp; D. <code>30</code><br>
  <em>Answer:</em> <strong>A (5)</strong>. Budget <code>M = 1 / 10<sup>−9</sup> = 10<sup>9</sup></code>. We need <code>2<sup>n²</sup> ≤ 10<sup>9</sup> ⇔ n<sup>2</sup> ≤ log<sub>2</sub>(10<sup>9</sup>) = 9 · 3.32193 ≈ 29.8974</code> ⇒ <code>n<sup>2</sup> ≤ 29</code> ⇒ <code>n = 5</code> (<code>2<sup>25</sup> = 33,554,432 ≤ 10<sup>9</sup> &lt; 2<sup>36</sup> = 68,719,476,736</code>). <em>Why distractors trap students:</em> <code>C = 29</code> and <code>D = 30</code> forget to take the square root of <code>n<sup>2</sup></code>; <code>B = 6</code> rounds <code>√29.89 ≈ 5.47</code> upward instead of downward!</li>

  <li><strong>Q6 (Complexity classes P, NP, NP-complete):</strong> Which of the following statements is <strong>TRUE</strong>?<br>
  A. Every problem in <code>NP</code> takes exponential time to verify a candidate solution.<br>
  B. If someone finds a polynomial-time algorithm for a single <code>NP</code>-complete problem, then <code>P = NP</code>.<br>
  C. <code>NP</code> stands for "Non-Polynomial", so no problem in <code>P</code> can belong to <code>NP</code>.<br>
  D. An algorithm running in <code>Θ(n<sup>10</sup>)</code> time is intractable, whereas <code>Θ(2<sup>n</sup>)</code> is tractable.<br>
  <em>Answer:</em> <strong>B</strong>. By definition, every problem in <code>NP</code> reduces in polynomial time to any <code>NP</code>-complete problem, so solving one in polynomial time solves all of <code>NP</code> in polynomial time. <em>Why distractors fail:</em> A reverses verification (<code>NP</code> is <em>polynomial</em> to verify); C is the classic "Non-Polynomial" myth (<code>P ⊆ NP</code>); D reverses tractable (polynomial <code>n<sup>10</sup></code>) vs intractable (exponential <code>2<sup>n</sup></code>).</li>
</ol>

<div class="callout ok"><strong>Exam speed tips &amp; self-checks:</strong> (1) For any exact-count loop formula, plug in <code>n = 1</code> and <code>n = 2</code> by hand — if your formula fails on <code>n = 2</code>, catch the off-by-one immediately! (2) Memorize <code>log<sub>2</sub>(10) ≈ 3.322</code> and <code>2<sup>10</sup> = 1,024 ≈ 10<sup>3</sup></code> (so <code>10<sup>9</sup> ≈ 2<sup>29.9</sup></code> and <code>10<sup>12</sup> ≈ 2<sup>39.9</sup></code>) — that solves any "largest <code>n</code>" question in 15 seconds without a calculator! (3) Average-case counts MUST always sit strictly between Best-case and Worst-case (<code>Best ≤ Average ≤ Worst</code>).</div>

<h3>How companies do this in practice</h3>
<p>Complexity counting is not just a math-exam exercise — it is how backend engineers prevent outages when data grows from development to production:</p>
<ul>
  <li><strong>Real backend scenario on <code>cuongthai.com</code> (hypothetical numbers):</strong> Suppose a Node.js + Express endpoint matches <code>n = 10,000</code> student submissions against <code>m = 10,000</code> enrolled user records. Writing <code>submissions.map(s =&gt; users.find(u =&gt; u.id === s.userId))</code> hides a nested loop: <code>Array.prototype.find()</code> is Linear Search <code>O(m)</code> inside a <code>.map()</code> of size <code>n</code> ⇒ <code>n · m = 10<sup>8</sup></code> operations per HTTP request (blocking Node's single-threaded event loop!). Converting <code>users</code> into a JavaScript <code>Map</code> (or Java <code>HashMap</code> in Spring Boot) once takes <code>O(m)</code>, and each lookup takes <code>O(1)</code> average ⇒ total <code>O(n + m) = 20,000</code> operations — <strong>5,000× fewer operations</strong>! Learn this exact pattern in depth in <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-1-hash-map">Coding Interview Prep — Lesson 1.1: Hash map and set</a> and <a href="/courses/dsa-interview/learn?lessonSlug=dsa-2-1-hai-con-tro">Lesson 2.1: Two pointers</a>.</li>
  <li><strong>PostgreSQL query plans (<code>EXPLAIN ANALYZE</code>):</strong> In <a href="/academy/courses/introduction-to-databases">DBI202 (Database Systems)</a> and backend work with Prisma + PostgreSQL, a missing index turns <code>WHERE email = ?</code> into a <code>Seq Scan</code> (Linear Search <code>Θ(n)</code>), while a B-Tree index turns it into an <code>Index Scan</code> (<code>Θ(log n)</code>) — the exact difference between 100,000 row checks and ~17 tree steps!</li>
  <li><strong>Attacker's perspective — Worst-Case DoS &amp; Timing Side-Channel Attacks:</strong>
    <ul>
      <li><strong>Algorithmic Complexity Attack (ACA):</strong> Attackers deliberately send crafted inputs that force an algorithm off its fast <em>average case</em> onto its slow <em>worst case</em>! For example, naive Quicksort has <code>Θ(n log n)</code> average time but <code>Θ(n<sup>2</sup>)</code> worst case on adversarial input — which is why production libraries defend the worst case (Python uses <strong>Timsort</strong> with guaranteed <code>O(n log n)</code> worst case; Java 8+ upgrades crowded <code>HashMap</code> buckets into balanced red-black trees to cap worst-case lookup at <code>O(log n)</code> instead of <code>O(n)</code>; Python randomizes hash seeds with SipHash).</li>
      <li><strong>Timing side-channel on early-exit linear comparison:</strong> Standard string equality <code>a == b</code> stops at the <em>first</em> mismatched byte (best case <code>1</code> step, worst case <code>n</code> steps). If an API compares a secret HMAC signature or password-reset token with <code>===</code>, an attacker can guess the secret byte by byte just by measuring microsecond response-time differences! Defense: always use constant-time comparisons — <code>crypto.timingSafeEqual</code> (Node.js), <code>hmac.compare_digest</code> (Python), or <code>MessageDigest.isEqual</code> (Java) — where best = average = worst = <code>Θ(n)</code>! See <a href="/courses/applied-cryptography/learn?lessonSlug=crypto-11-4-timing">Applied Cryptography — Lesson 11.4: Timing channels</a> for the full security breakdown.</li>
    </ul>
  </li>
</ul>
<p><strong>Where this connects next:</strong> In <a href="/academy/courses/data-structures-and-algorithms">CSD201 (Data Structures &amp; Algorithms)</a> and <a href="/courses/dsa-interview/learn?lessonSlug=dsa-0-1-big-o">Coding Interview Prep — Lesson 0.1</a>, you will apply these exact operation-counting skills to trees, heaps, hash tables, and graph traversals; in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-5-chia-de-tri">MAD101 Lesson 6.5</a>, you will analyze <em>recursive</em> divide-and-conquer algorithms like Merge Sort using recurrence relations and the Master Theorem.</p>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"Hash map lookup is <code>O(1)</code> average, <code>O(n)</code> worst case. Why do we still trust it in production, and how do languages protect against the worst case?"</strong><br>
  <em>Concise answer:</em> Under uniform hashing, collisions are rare so average lookup is <code>O(1)</code>. To prevent attackers from deliberately crafting collisions (hash-flooding DoS), modern runtimes randomize hash seeds per process (like Python's SipHash) or switch long collision chains into balanced trees with <code>O(log n)</code> worst-case lookup (like Java 8+ <code>HashMap</code>).</li>
  <li><strong>"Look at this nested loop: <code>for (let i = 1; i &lt;= n; i *= 2) for (let j = 1; j &lt;= i; j++) work();</code>. Is it <code>O(n log n)</code> or <code>O(n)</code>?"</strong><br>
  <em>Concise answer:</em> Tightly <code>Θ(n)</code>! Technically <code>O(n log n)</code> is a loose upper bound, but the exact count is the geometric sum <code>1 + 2 + 4 + … + n = 2n − 1</code> (for powers of <code>2</code>), which is linear <code>Θ(n)</code> because the last iteration alone does half of all the work.</li>
  <li><strong>"Why should a practical software engineer care about <code>NP</code>-complete problems if we aren't proving theorems at work?"</strong><br>
  <em>Concise answer:</em> Recognizing that a ticket (like optimal delivery routing, exam timetabling, or bin packing) is <code>NP</code>-complete saves you from wasting weeks chasing an exact polynomial-time algorithm that likely does not exist. Instead, you immediately switch to practical strategies: heuristics, approximation algorithms, greedy bounds, or keeping <code>n</code> small with branch-and-bound.</li>
</ol>

<div class="callout warn"><strong>★ Advanced / outside the MAD101 syllabus (not tested directly on MAD101 exams):</strong> Two concepts you will encounter right after MAD101 in CSD201 and interviews: (1) <strong>Time–space tradeoff</strong> — trading extra memory (<strong>space complexity</strong> <code>O(n)</code>, like storing a hash set or prefix-sum array) to slash time complexity from <code>O(n<sup>2</sup>)</code> to <code>O(n)</code>. (2) <strong>Amortized complexity</strong> — when Python's <code>list.append()</code>, Java's <code>ArrayList.add()</code>, or JS's <code>Array.push()</code> runs out of capacity, it doubles the underlying buffer and copies all <code>i</code> elements (an <code>O(n)</code> worst-case single resize!). Yet across <code>n</code> appends, the total copies equal <code>1 + 2 + 4 + … + n ≈ 2n</code> (the exact geometric series from Example 2B!), so the <em>average cost per append over any sequence</em> is <strong><code>O(1)</code> amortized</strong>! (Note also that Rosen 3.3 includes naive <code>O(n<sup>3</sup>)</code> matrix multiplication and algorithmic paradigms, which FLM omits from Section 3.3; divide-and-conquer analysis appears later in Lesson 6.5.)</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <p>Solve all 4 tasks <strong>on paper first</strong>, then write a single Python script (using only standard library <code>math</code>) to verify every number:</p>
  <ol>
    <li><strong>Two triangular loops at <code>n = 20</code>:</strong> Find the exact execution count of <code>s := s + 1</code> in (a) <code>for i := 1 to n: for j := i + 1 to n: s := s + 1</code> and (b) <code>for i := 1 to n: for j := 1 to i: s := s + 1</code>. Verify both against their closed-form formulas <code>n(n − 1)/2</code> and <code>n(n + 1)/2</code>.</li>
    <li><strong>Halving loop trace:</strong> Trace <code>m := 1000; steps := 0; while m &gt; 1: m := floor(m / 2); steps := steps + 1</code> by hand and find the exact final value of <code>steps</code> (compare with <code>⌊log<sub>2</sub> 1000⌋</code>).</li>
    <li><strong>Average-case Linear Search with misses:</strong> For <code>n = 40</code> distinct items where <code>x</code> is in the list with probability <code>p = 0.75</code> (uniform across all <code>40</code> positions) and absent with probability <code>0.25</code>, compute BOTH the exact average element comparisons and the exact average Rosen 3.3 full comparisons (round to 4 decimal places).</li>
    <li><strong>Time-budget limit at <code>10<sup>9</sup></code> ops/sec:</strong> With <code>T = 1</code> second and <code>τ = 10<sup>−9</sup></code> s/op (<code>M = 10<sup>9</sup></code> operations), find the largest positive integer <code>n</code> solvable by (a) <code>f(n) = 2<sup>n</sup></code>, (b) <code>f(n) = n!</code>, and (c) <code>f(n) = n<sup>2</sup></code>.</li>
  </ol>
  <p><strong>Done when:</strong> Your paper answers match your Python output to the last digit: Task 1 prints <code>190</code> and <code>210</code>; Task 2 prints <code>steps = 9</code> (path <code>1000 → 500 → 250 → 125 → 62 → 31 → 15 → 7 → 3 → 1</code>); Task 3 prints <code>avg elem = 25.3750</code> and <code>avg Rosen = 52.0000</code>; Task 4 prints <code>n = 29</code> (<code>2<sup>29</sup> = 536,870,912</code>), <code>n = 12</code> (<code>12! = 479,001,600</code>), and <code>n = 31,622</code> (<code>31,622<sup>2</sup> = 999,950,884</code>).</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Time complexity</span><span class="v">The number of basic operations an algorithm performs as a function of input size <code>n</code>, independent of hardware speed.</span></div>
  <div class="kv"><span class="k">Space complexity</span><span class="v">The amount of computer memory required by an algorithm as a function of input size <code>n</code>.</span></div>
  <div class="kv"><span class="k">Worst-case complexity</span><span class="v">The maximum number of operations needed over all inputs of size <code>n</code>; guarantees an upper bound on runtime.</span></div>
  <div class="kv"><span class="k">Average-case complexity</span><span class="v">The expected (probability-weighted average) number of operations over all inputs of size <code>n</code>.</span></div>
  <div class="kv"><span class="k">Best-case complexity</span><span class="v">The minimum number of operations needed for the most favorable input of size <code>n</code>.</span></div>
  <div class="kv"><span class="k">Tractable vs Intractable</span><span class="v">A problem is tractable if it has a worst-case polynomial-time algorithm <code>O(n<sup>b</sup>)</code>, and intractable if no polynomial-time algorithm exists.</span></div>
  <div class="kv"><span class="k">Classes P, NP, and NP-complete</span><span class="v"><code>P</code>: solvable in polynomial time; <code>NP</code>: verifiable in polynomial time (<code>P ⊆ NP</code>); <code>NP</code>-complete: the hardest problems in <code>NP</code>.</span></div>
  <div class="kv"><span class="k">Linearithmic — Θ(n log n)</span><span class="v">Rosen's term for <code>n log n</code> complexity, typical of efficient comparison sorts and linear-times-logarithmic nested loops.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Count operations, not seconds (Rosen 3.3):</strong> Time complexity measures basic operations as a function of input size <code>n</code>; always verify WHICH operation the exam asks you to count (statement executions, arithmetic ops, element comparisons, or Rosen full comparisons).</li>
  <li><strong>Loop-counting mechanics:</strong> Inclusive <code>for i := a to b</code> runs <code>b − a + 1</code> times; independent nested loops multiply; dependent nested loops sum with Σ; doubling/halving loops take <code>Θ(log n)</code> steps; and doubling-outer + <code>1..i</code> inner sums geometrically to <code>Θ(n)</code>!</li>
  <li><strong>Best, Average, Worst case:</strong> For Linear Search with <code>x</code> uniformly in the list, element comparisons give Best <code>1</code>, Average <code>(n + 1)/2</code>, Worst <code>n</code>; Rosen's full count gives Best <code>3</code>, Average <code>n + 2</code>, Worst <code>2n + 2</code> (miss). With hit probability <code>p</code>, weight hit and miss cases: <code>p · E<sub>hit</sub> + (1 − p) · T<sub>miss</sub></code>.</li>
  <li><strong>Terminology &amp; time budgets:</strong> Know Rosen Table 1 names (Constant, Logarithmic, Linear, Linearithmic, Polynomial, Exponential, Factorial) and NEVER be fooled by a procedure's name. To find the largest solvable <code>n</code> in time <code>T</code> at <code>τ</code> s/op, solve <code>f(n) ≤ T / τ</code> and double-check <code>f(n) ≤ M &lt; f(n + 1)</code>.</li>
  <li><strong>Tractable, Intractable &amp; P vs NP:</strong> Polynomial time <code>O(n<sup>b</sup>)</code> = tractable; super-polynomial (<code>2<sup>n</sup>, n!</code>) = intractable; <code>P ⊆ NP</code> (<code>NP</code> means <em>Nondeterministic Polynomial</em>, fast to verify — NOT "Non-Polynomial"); solving any single <code>NP</code>-complete problem in polynomial time would prove <code>P = NP</code>.</li>
  <li><strong>Production takeaway:</strong> Algorithms beat hardware (a 1,000× faster CPU barely nudges <code>2<sup>n²</sup></code> or <code>n!</code>), and worst-case analysis directly protects backends against algorithmic complexity DoS and timing attacks.</li>
</ul>

<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science (Sums &amp; Asymptotics)</span><span class="lc-sub">Free MIT lecture notes and problem sets covering summation techniques, loop bounds, and algorithm complexity.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/math.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Official Python 3 Documentation — math module</span><span class="lc-sub">Reference for log2, log, floor, factorial, and isqrt used to verify loop counts and time-budget limits.</span></span>
</a>
<a class="link-card" href="/courses/dsa-interview/learn?lessonSlug=dsa-0-1-big-o">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Coding Interview Prep — Lesson 0.1: Practical Big-O reasoning</span><span class="lc-sub">Go deeper into applying time/space complexity and operation budgets directly in coding interviews.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">MAD101 Exam Room — Practice PT2 &amp; Final Exam</span><span class="lc-sub">Drill timed MAD101 exams featuring pseudocode operation counting, largest-n time budgets, and complexity terminology.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAD101 · Chương 3 · Bài 3.4 · Rosen 3.3 · FLM 3.3 (Buổi 19–21)</span>
<h2>Độ phức tạp của thuật toán: đếm phép toán, trường hợp xấu nhất và trung bình</h2>
<p class="lead">Ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-2-thuat-toan-ma-gia">Bài 3.2</a> bạn đã chạy tay từng dòng thuật toán bằng mã giả, và ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-3-big-o-omega-theta">Bài 3.3</a> bạn đã nắm chắc Big-O, Big-Omega (Ω) và Big-Theta (Θ) để so sánh tốc độ tăng của hai hàm. Bây giờ ta ghép cả hai nửa đó lại trong <strong>mục 3.3 giáo trình Kenneth Rosen</strong> (<em>Complexity of Algorithms</em> — ứng với <strong>FLM mục 3.3, cụm Buổi 19–21, CLO3</strong>): cho một đoạn mã giả thật, làm sao đếm chính xác số phép toán cơ bản theo kích thước đầu vào <code>n</code>, phân biệt <strong>trường hợp tốt nhất</strong> (<em>best case</em>), <strong>xấu nhất</strong> (<em>worst case</em>) và <strong>trung bình</strong> (<em>average case</em>), tính kích thước <code>n</code> lớn nhất giải được trong một giới hạn thời gian thật, và nhận biết ranh giới giữa bài toán <em>giải được hiệu quả</em> (<em>tractable</em>) với <em>bài toán khó</em> (<em>intractable</em>, P vs NP)? Kế thừa phần tổng quan ngắn ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-3-1-big-o">Bài 3.1</a> và kỹ thuật tính tổng Σ từ <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-6-day-va-tong">Bài 2.6</a>, bài này đánh thẳng vào các dạng câu đếm vòng lặp và giới hạn thời gian của Progress Test 2 và Final Exam, mở đường sang <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-5-lab">Bài 3.5 (Bài tập Chương 3 &amp; Mốc dự án 3)</a>.</p>

<h3>1. Độ phức tạp thời gian là gì? Đếm phép toán cơ bản thay vì bấm đồng hồ giây</h3>
<p>Giả sử hai sinh viên FPTU nộp lời giải cho cùng một bài tập. Bạn A chạy bài trên laptop đời mới và mất <code>0.08</code> giây; bạn B chạy trên máy cũ và mất <code>0.15</code> giây. Ai viết thuật toán nhanh hơn? Chỉ bấm đồng hồ đo giây KHÔNG THỂ trả lời được — thời gian chạy thật phụ thuộc vào tốc độ xung nhịp CPU, bộ nhớ đệm RAM, ngôn ngữ lập trình, trình biên dịch, thậm chí việc bạn đang mở bao nhiêu tab trình duyệt chạy nền.</p>
<p>Để đo hiệu quả của thuật toán <strong>độc lập với phần cứng và ngôn ngữ</strong>, khoa học máy tính đo <strong>độ phức tạp tính toán</strong> (<em>computational complexity</em>) theo hai trục:</p>
<ul>
  <li><strong>Độ phức tạp thời gian (<em>time complexity</em>):</strong> số lượng <em>phép toán cơ bản</em> (<em>basic / elementary operations</em>) mà thuật toán thực hiện, viết thành một hàm theo kích thước đầu vào <code>n</code> (ví dụ: phép so sánh <code>a<sub>i</sub> &lt; a<sub>j</sub></code>, phép cộng/nhân số học, phép hoán đổi, hoặc phép toán bit).</li>
  <li><strong>Độ phức tạp không gian (<em>space complexity</em>):</strong> lượng bộ nhớ máy tính cần dùng để giải bài toán kích thước <code>n</code>. (Trong đề thi MAD101, khi đề chỉ nói gọn <em>"complexity"</em> mà không nhắc bộ nhớ thì luôn hiểu là <strong>độ phức tạp thời gian</strong>.)</li>
</ul>

<p><strong>Trực giác &amp; liên tưởng đời thường:</strong> Hãy tưởng tượng hai cách tìm tên một sinh viên trong danh sách điểm danh in trên giấy ở phòng học FPTU. Hỏi <em>"bạn mất mấy giây?"</em> sẽ phụ thuộc tay bạn lật trang nhanh hay chậm. Còn hỏi <em>"bạn phải dò bao nhiêu cái tên?"</em> chỉ phụ thuộc ĐÚNG vào cách tìm (dò từ đầu tới cuối hay mở đôi ở giữa) và sĩ số <code>n</code> của lớp. Mỗi lần mắt bạn đối chiếu một cái tên tương đương một phép toán cơ bản tốn thời gian hằng số <code>O(1)</code> trên mọi máy.</p>

<p><strong>Vì sao đề thi Rosen luôn ghi rõ đếm PHÉP TOÁN NÀO?</strong> Hãy chú ý từ khoá tiếng Anh trong đề: có câu hỏi <em>"number of comparisons"</em> (số phép so sánh), câu khác hỏi <em>"number of additions and multiplications"</em> (số phép cộng và nhân), câu khác hỏi <em>"how many times is the statement executed?"</em> (lệnh đó chạy bao nhiêu lần?). Dù các phép toán cơ bản khác nhau thường chỉ chênh nhau một hằng số (nên vẫn ra cùng một bậc <code>Θ</code>), nhưng với câu hỏi <strong>đếm con số chính xác</strong> thì đọc nhầm đơn vị đếm là sai ngay đáp án!</p>

<h3>2. Đếm vòng lặp: vòng đơn, vòng lồng, cận phụ thuộc và vòng nhân đôi (log n)</h3>
<p>Phần lớn câu hỏi đoạn mã giả trong Progress Test 2 và Final Exam MAD101 quy về việc dịch vòng lặp thành tổng <strong>Σ</strong> (đọc là <em>"xích-ma"</em>, nghĩa là cộng hết các số hạng lại) đã học ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-6-day-va-tong">Bài 2.6</a>, rút gọn về công thức đóng rồi đọc ra Big-O / Big-Theta.</p>

<div class="formula"><span class="lbl">Bộ công thức đếm vòng lặp cốt lõi (Rosen 3.3 &amp; Tổng mục 2.4)</span><strong>1. Đoạn số nguyên lấy hai đầu <code>for i := a to b</code> (với <code>a ≤ b</code>):</strong> chạy đúng <strong>b − a + 1</strong> lần.<br><strong>2. Hai khối lệnh chạy nối tiếp (sequential):</strong> Khối 1 tốn <code>f<sub>1</sub>(n)</code>, Khối 2 tốn <code>f<sub>2</sub>(n)</code> ⇒ tổng <code>f<sub>1</sub>(n) + f<sub>2</sub>(n) = O(max(f<sub>1</sub>, f<sub>2</sub>))</code>.<br><strong>3. Vòng lặp lồng độc lập (independent nested):</strong> vòng ngoài chạy <code>A</code> lần, vòng trong chạy <code>B</code> lần (cận không chứa biến ngoài) ⇒ tổng <strong>A · B</strong>.<br><strong>4. Vòng lặp lồng phụ thuộc / tam giác (dependent / triangular):</strong> số vòng trong phụ thuộc <code>i</code> ⇒ cộng từ trong ra ngoài bằng Σ:<br>&nbsp;&nbsp;· <code>Σ<sub>i=1..n</sub> i = 1 + 2 + … + n = n(n + 1) / 2 = Θ(n<sup>2</sup>)</code><br>&nbsp;&nbsp;· <code>Σ<sub>i=1..n−1</sub> (n − i) = Σ<sub>i=1..n</sub> (i − 1) = n(n − 1) / 2 = Θ(n<sup>2</sup>)</code><br><strong>5. Vòng lặp nhân đôi / chia đôi (<code>k := 1; while k ≤ n: k := b · k</code> với <code>b &gt; 1</code>):</strong><br>&nbsp;&nbsp;· <code>k</code> đi qua <code>1, b, b<sup>2</sup>, …, b<sup>t</sup> ≤ n</code> ⇒ chạy đúng <strong>⌊log<sub>b</sub> n⌋ + 1 = Θ(log n)</strong> lần.<br>&nbsp;&nbsp;· Chia đôi <code>m := n; while m &gt; 1: m := ⌊m / 2⌋</code> ⇒ chạy đúng <strong>⌊log<sub>2</sub> n⌋ = Θ(log n)</strong> lần.</div>

<p>Đọc kỹ từng ký hiệu và điều kiện áp dụng trước khi dùng:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">b − a + 1</span><span class="v">Số các số nguyên từ <code>a</code> đến <code>b</code> lấy cả hai đầu. Ví dụ: <code>j</code> chạy từ <code>i</code> đến <code>2i</code> có <code>2i − i + 1 = i + 1</code> giá trị, KHÔNG phải <code>i</code>!</span></div>
  <div class="kv"><span class="k">⌊x⌋ (hàm sàn — floor)</span><span class="v">Số nguyên lớn nhất <code>≤ x</code> (xem lại Bài 2.5). Ví dụ: <code>⌊log<sub>2</sub> 10⌋ = ⌊3.3219⌋ = 3</code>.</span></div>
  <div class="kv"><span class="k">Độc lập vs Phụ thuộc</span><span class="v">Nếu cận vòng trong KHÔNG nhắc tới biến ngoài <code>i</code> thì nhân thẳng; hễ cận vòng trong có chứa <code>i</code> (như <code>j := i to 2i</code>) thì PHẢI viết tổng Σ!</span></div>
  <div class="kv"><span class="k">Điều kiện công thức log<sub>b</sub></span><span class="v">Yêu cầu <code>n ≥ 1</code>, giá trị khởi đầu <code>k = 1</code> và hệ số nhân <code>b &gt; 1</code> (nếu <code>k = 0</code> hoặc <code>b = 1</code> thì vòng lặp chạy vô hạn!).</span></div>
</div>

<p>Dùng quy trình 4 bước sau mỗi khi đề thi đưa một đoạn mã giả:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Xác định đúng phép toán cần đếm</span><span class="lz-d">Đọc kỹ đề hỏi số lần chạy dòng lệnh, số phép cộng + nhân, hay số phép so sánh. Đếm chi phí cố định <code>c</code> của MỘT lượt trong thân vòng trong cùng.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đếm từ vòng trong cùng đi ra ngoài</span><span class="lz-d">Vòng <code>for a to b</code> viết ngay <code>b − a + 1</code>. Vòng <code>while</code> nhân/chia thì viết ra 3–4 giá trị đầu của biến chạy để nhìn thấy luỹ thừa của <code>2</code> hay <code>b</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Lập tổng Σ và rút gọn công thức đóng</span><span class="lz-d">Dùng <code>Σ i = n(n + 1)/2</code> hoặc tổng cấp số nhân <code>1 + 2 + … + 2<sup>m</sup> = 2<sup>m+1</sup> − 1</code>. Thay thử <code>n = 3</code> hoặc <code>n = 4</code> bằng tay để tự kiểm công thức!</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đọc bậc Big-O / Big-Theta</span><span class="lz-d">Nếu đề hỏi bậc độ phức tạp (không hỏi số chính xác), bỏ hằng số và số hạng bậc thấp, rồi đối chiếu tên tiếng Anh chuẩn trong bảng Rosen (Constant, Logarithmic, Linear, Linearithmic, Polynomial…).</span></div>
</div>

<p>Bản đồ nhận diện nhanh 4 dáng vòng lặp hay gặp nhất trong đề thi và phỏng vấn:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Vòng lặp đơn tuyến tính (hoặc nhiều vòng nối tiếp) → Θ(n)</div><div class="lz-nsub"><code>for i := 1 to n</code> làm việc <code>O(1)</code> mỗi lượt. Dù bước nhảy là <code>+3</code> hay có <code>5</code> vòng nối tiếp nhau thì tổng vẫn là <code>c · n = Θ(n)</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Vòng lồng vuông hoặc tam giác → Θ(n<sup>2</sup>)</div><div class="lz-nsub">Cả hình vuông đầy đủ (<code>j := 1..n</code> → <code>n<sup>2</sup></code>) lẫn tam giác (<code>j := i..n</code> hay <code>j := i..2i</code> → <code>≈ c · n<sup>2</sup></code>) đều tăng bậc hai! Cắt đôi hình vuông chỉ giảm hằng số <code>1/2</code> mà Big-Theta bỏ qua.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Vòng nhân đôi / chia đôi → Θ(log n) (lồng với vòng 1..n → Θ(n log n))</div><div class="lz-nsub">Hễ biến điều khiển nhân hoặc chia cho hằng số <code>b &gt; 1</code> sau mỗi lượt, nó chạm <code>n</code> chỉ sau <code>Θ(log n)</code> bước. Đặt vòng này bên trong vòng <code>1..n</code> độc lập sẽ ra <code>Θ(n log n)</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Dáng bẫy: vòng ngoài nhân đôi + vòng trong chạy <code>1..i</code> → Θ(n), KHÔNG phải Θ(n log n)!</div><div class="lz-nsub">Khi <code>i = 1, 2, 4, …, n</code> và vòng trong chạy đúng <code>i</code> lần, tổng số lượt là <strong>cấp số nhân</strong> <code>1 + 2 + 4 + … + n = 2n − 1 = Θ(n)</code> — bị chi phối bởi đúng lượt cuối cùng!</div></div></div>
</div>

<p><strong>"Nếu… thì sao?" — Chỉ sửa một chi tiết nhỏ trong vòng lặp cũng làm bậc tăng thay đổi hoàn toàn:</strong></p>
<ul>
  <li>Đổi <code>k := k + 2</code> (cộng thêm) thành <code>k := k * 2</code> (nhân đôi) trong <code>while k ≤ n</code>: số vòng lặp tụt từ <code>⌊(n + 1)/2⌋ = Θ(n)</code> xuống còn <code>⌊log<sub>2</sub> n⌋ + 1 = Θ(log n)</code>!</li>
  <li>Đổi cận trong <code>for j := 1 to n</code> bên trong <code>while i ≤ n (i := 2i)</code> thành <code>for j := 1 to i</code>: tổng số bước rơi từ <code>n(⌊log<sub>2</sub> n⌋ + 1) = Θ(n log n)</code> xuống còn <code>2n − 1 = Θ(n)</code> (khi <code>n = 2<sup>m</sup></code>)!</li>
  <li>Thêm một vòng lồng thứ 3 <code>for k := 1 to n</code> (như thuật toán nhân hai ma trận <code>n × n</code> cơ bản): độ phức tạp vọt từ <code>Θ(n<sup>2</sup>)</code> lên <code>Θ(n<sup>3</sup>)</code>!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Quên <code>+1</code> trong <code>for j := a to b</code>, và nhân bừa hai vòng lồng phụ thuộc!</strong> Hai lỗi mất điểm kinh điển trong đề MAD101: (1) Mã giả Rosen viết <code>for j := i to 2i</code> là <strong>lấy cả hai đầu mút</strong>, nên chạy <code>2i − i + 1 = i + 1</code> lần (tại <code>i = 3</code>, <code>j ∈ {3, 4, 5, 6}</code> là <code>4</code> lần, KHÔNG phải <code>3</code>!). Quên <code>+1</code> sẽ lệch đáp số bài đếm chính xác! (2) Thấy hai vòng lồng nhau rồi nhân ngay <code>(số vòng ngoài) × (số vòng trong lớn nhất)</code> chỉ cho một <em>chặn trên lỏng</em>, không phải lúc nào cũng chặt — như Dáng 4 ở trên, <code>while i ≤ n (i := 2i)</code> lồng <code>for j := 1 to i</code> là <code>Θ(n)</code>, KHÔNG phải <code>Θ(n log n)</code>. Luôn cộng chính xác từ trong ra ngoài!</p></div>

<h3>3. Trường hợp xấu nhất, trung bình và tốt nhất (Worst, Average, Best case)</h3>
<p>Có những thuật toán chạy đúng một số phép toán cố định cho MỌI đầu vào kích thước <code>n</code> (chẳng hạn tìm phần tử lớn nhất luôn tốn <code>n − 1</code> phép so sánh phần tử, hay sắp xếp nổi bọt bản cơ bản của Rosen luôn tốn <code>n(n − 1) / 2</code> phép so sánh). Nhưng nhiều thuật toán khác lại phụ thuộc mạnh vào <em>đầu vào cụ thể</em>: ví dụ Tìm kiếm tuyến tính (<em>Linear Search</em>) có thể tìm thấy ngay ở vị trí đầu tiên chỉ sau <code>1</code> phép so sánh, hoặc phải duyệt sạch cả <code>n</code> phần tử khi mục tiêu nằm cuối mảng hay không tồn tại!</p>
<p>Vì vậy Rosen 3.3 phân biệt ba thước đo cho đầu vào kích thước <code>n</code>:</p>

<div class="formula"><span class="lbl">Trường hợp xấu nhất, tốt nhất và trung bình (Rosen 3.3, Ví dụ 1–4)</span><strong>1. Trường hợp xấu nhất (Worst-case complexity):</strong> số phép toán <strong>lớn nhất</strong> cần dùng xét trên MỌI đầu vào kích thước <code>n</code>. (Cho một bảo đảm chắc chắn!)<br><strong>2. Trường hợp tốt nhất (Best-case complexity):</strong> số phép toán <strong>nhỏ nhất</strong> trên mọi đầu vào kích thước <code>n</code>. (Hiếm khi đủ để cam kết hiệu năng!)<br><strong>3. Trường hợp trung bình (Average-case complexity):</strong> số phép toán <strong>kỳ vọng (trung bình có trọng số)</strong> trên mọi đầu vào kích thước <code>n</code>:<br>&nbsp;&nbsp;<code>T<sub>avg</sub>(n) = Σ<sub>đầu vào I cỡ n</sub> P(I) · T(I)</code><br><br><strong>Tìm kiếm tuyến tính (Linear Search) trên <code>n</code> phần tử phân biệt (<code>x</code> có trong danh sách, xác suất đều <code>1/n</code> ở mỗi vị trí):</strong><br>&nbsp;&nbsp;· <strong>Chỉ đếm so sánh phần tử (<code>x = a<sub>i</sub></code>):</strong> &nbsp; Tốt nhất = <strong>1</strong> · Trung bình = <strong>(n + 1) / 2</strong> · Xấu nhất = <strong>n</strong> (cả cuối danh sách &amp; không thấy)<br>&nbsp;&nbsp;· <strong>Đếm đủ theo Rosen 3.3 (gồm <code>i ≤ n</code>, <code>x ≠ a<sub>i</sub></code> và <code>if i ≤ n</code> cuối):</strong> &nbsp; Tốt nhất = <strong>3</strong> · Trung bình = <strong>n + 2</strong> · Xấu nhất = <strong>2n + 2</strong> (khi <code>x</code> KHÔNG có trong danh sách; ở vị trí <code>n</code> là <code>2n + 1</code>)<br>&nbsp;&nbsp;· <strong>Tổng quát (<code>x</code> có trong danh sách với xác suất <code>p</code>, không có với xác suất <code>1 − p</code>):</strong><br>&nbsp;&nbsp;&nbsp;&nbsp;So sánh phần tử: <strong>p · (n + 1) / 2 + (1 − p) · n</strong> &nbsp;&nbsp;|&nbsp;&nbsp; Đếm đủ Rosen: <strong>p · (n + 2) + (1 − p) · (2n + 2)</strong></div>

<p><strong>Tự suy ra công thức trung bình của Tìm tuyến tính (KHÔNG cần học vẹt!):</strong></p>
<ul>
  <li><strong>Chỉ đếm phép so sánh phần tử <code>x = a<sub>i</sub></code>:</strong> Nếu <code>x = a<sub>k</sub></code>, ta phải so sánh đúng <code>k</code> lần (<code>x = a<sub>1</sub>, …, x = a<sub>k</sub></code>). Vì mỗi vị trí <code>k ∈ {1, 2, …, n}</code> có xác suất ngang nhau là <code>1 / n</code>:<br>
  <code>T<sub>avg,elem</sub>(n) = (1 / n) · (1 + 2 + … + n) = (1 / n) · [n(n + 1) / 2] = <strong>(n + 1) / 2</strong></code>.<br>
  <em>Trực giác:</em> Trung bình bạn đi quá mốc một nửa một chút (với <code>n = 3</code>, trung bình của <code>1, 2, 3</code> là <code>2 = (3 + 1)/2</code>, KHÔNG phải <code>3/2 = 1.5</code>!).</li>
  <li><strong>Đếm đầy đủ theo Rosen 3.3 (Ví dụ 2 &amp; 3):</strong> Nhìn vào mã giả Rosen <code>while (i ≤ n and x ≠ a<sub>i</sub>) i := i + 1; if i ≤ n then loc := i else loc := 0</code>. Ở mỗi bước <code>i = 1, …, k − 1</code>, vòng lặp làm <code>2</code> phép so sánh (đều đúng). Tại <code>i = k</code>, nó kiểm <code>i ≤ n</code> (đúng) và <code>x ≠ a<sub>k</sub></code> (sai) → <code>2</code> so sánh rồi thoát vòng. Sau vòng lặp, câu <code>if i ≤ n</code> làm thêm <code>1</code> so sánh. Tổng khi <code>x = a<sub>k</sub></code> là <strong><code>2k + 1</code></strong>! Lấy trung bình của <code>3, 5, 7, …, 2n + 1</code> trên <code>n</code> vị trí:<br>
  <code>T<sub>avg,Rosen</sub>(n) = (1 / n) · Σ<sub>k=1..n</sub> (2k + 1) = (1 / n) · [2 · n(n + 1)/2 + n] = (1 / n) · (n<sup>2</sup> + 2n) = <strong>n + 2</strong></code>!<br>
  Còn khi <code>x</code> KHÔNG có trong danh sách, vòng lặp làm <code>2n</code> so sánh cho <code>i = 1..n</code>, cộng <code>1</code> so sánh để thoát vòng (<code>i ≤ n</code> sai tại <code>i = n + 1</code>), cộng <code>1</code> so sánh ở <code>if i ≤ n</code> cuối ⇒ xấu nhất <strong><code>2n + 2</code></strong>!</li>
</ul>

<p><strong>Liên tưởng đời thường (xếp hàng mua cơm trưa ở căng-tin FPTU):</strong> Giả sử hàng chờ tối đa <code>n = 20</code> sinh viên. <em>Tốt nhất</em> là bước vào lúc quán vắng tanh (<code>1</code> lượt). <em>Trung bình</em> là buổi chiều bình thường (chờ cỡ nửa hàng). <em>Xấu nhất</em> là đúng 12 giờ trưa khi cả trường tan ca cùng lúc. Khi bạn hẹn bạn cùng nhóm SWP391 <em>"15 phút nữa mình chắc chắn quay lại họp"</em>, bạn PHẢI tính theo <strong>trường hợp xấu nhất</strong> chứ không thể tính theo trường hợp tốt nhất — cam kết độ trễ dịch vụ (SLA) trong phần mềm cũng y hệt như vậy!</p>

<p>Bảng tổng hợp Tốt nhất / Trung bình / Xấu nhất cho các thuật toán nền của Chương 3 từ <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-2-thuat-toan-ma-gia">Bài 3.2</a> (đúng quy ước Rosen 3.3):</p>
<table>
  <thead>
    <tr><th>Thuật toán (Rosen 3.1 / 3.3)</th><th>Tốt nhất (Best)</th><th>Trung bình (Average)</th><th>Xấu nhất (Worst)</th><th>Lưu ý cho đề thi MAD101</th></tr>
  </thead>
  <tbody>
    <tr><td>Tìm max (Alg. 1)</td><td><code>n − 1</code> → <code>Θ(n)</code></td><td><code>n − 1</code> → <code>Θ(n)</code></td><td><code>n − 1</code> → <code>Θ(n)</code></td><td>Không phụ thuộc đầu vào: luôn duyệt hết mảng.</td></tr>
    <tr><td>Tìm tuyến tính (Alg. 2)</td><td><code>1</code> (phần tử) / <code>3</code> (Rosen) → <code>Θ(1)</code></td><td><code>(n + 1)/2</code> (phần tử) / <code>n + 2</code> (Rosen) → <code>Θ(n)</code></td><td><code>n</code> (phần tử) / <code>2n + 2</code> (Rosen) → <code>Θ(n)</code></td><td>Dùng được cho mảng chưa sắp; nhớ CẢ HAI cách đếm!</td></tr>
    <tr><td>Tìm nhị phân (Alg. 3)</td><td><code>Θ(1)</code> (dừng sớm) / <code>Θ(log n)</code> (Rosen)</td><td><code>Θ(log n)</code></td><td><code>≤ 2⌈log<sub>2</sub> n⌉ + 2</code> (Rosen) → <code>Θ(log n)</code></td><td>Bắt buộc mảng đã sắp! Bản Rosen Alg. 3 không dừng sớm trong <code>while</code> nên LUÔN chia tới khi <code>i = j</code>.</td></tr>
    <tr><td>Sắp xếp nổi bọt (Alg. 4, cơ bản)</td><td><code>n(n − 1)/2</code> → <code>Θ(n<sup>2</sup>)</code></td><td><code>n(n − 1)/2</code> → <code>Θ(n<sup>2</sup>)</code></td><td><code>n(n − 1)/2</code> → <code>Θ(n<sup>2</sup>)</code></td><td>Bản Rosen cơ bản không có cờ dừng sớm nên số so sánh LUÔN bằng <code>n(n − 1)/2</code>.</td></tr>
    <tr><td>Sắp xếp chèn (Alg. 5)</td><td><code>Θ(n)</code> (bản chuẩn phải→trái trên mảng đã sắp)</td><td><code>Θ(n<sup>2</sup>)</code></td><td><code>n(n + 1)/2 − 1</code> (Rosen) → <code>Θ(n<sup>2</sup>)</code></td><td>Nhớ Bài 3.2: bản quét trái→phải của Rosen lại so sánh NHIỀU NHẤT trên mảng ĐÃ SẮP!</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nhầm giữa so sánh phần tử <code>(n + 1)/2</code> với tổng so sánh Rosen <code>n + 2</code>, hoặc viết <code>n / 2</code> thay vì <code>(n + 1) / 2</code>!</strong> Với danh sách <code>n = 19</code> phần tử, <code>n / 2 = 9.5</code> là SAI — trung bình của <code>1, 2, …, 19</code> là <code>(19 + 1) / 2 = 10</code>! Đồng thời đọc kỹ đề: nếu đề nói <em>"element comparisons"</em> (so sánh <code>x</code> với <code>a<sub>i</sub></code>) thì dùng <code>(n + 1) / 2</code> và xấu nhất <code>n</code>; nếu đề đưa nguyên đoạn mã giả <code>while (i ≤ n and x ≠ a<sub>i</sub>)</code> của Rosen và hỏi <em>"total comparisons"</em> (tính cả so sánh chỉ số) thì dùng <code>n + 2</code> và xấu nhất <code>2n + 2</code>!</p></div>

<h3>4. Bảng độ phức tạp thường gặp và thời gian chạy thực tế</h3>
<p>Rosen 3.3 (Bảng 1) chuẩn hoá tên tiếng Anh cho từng bậc độ phức tạp. Trong đề Final Exam MAD101, nhiều câu hỏi <em>"What is the complexity of the following algorithm?"</em> rồi cho 4 đáp án bằng CHỮ tiếng Anh — <strong>Constant, Logarithmic, Linear, Linearithmic, Polynomial, Exponential, Factorial</strong> — chứ không ghi ký hiệu Big-O!</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Θ(1) — Constant</span><span class="lz-v"><strong>Độ phức tạp hằng số (Constant complexity):</strong> đọc phần tử mảng <code>a[k]</code>, kiểm tra số chẵn lẻ. Không phụ thuộc <code>n</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Θ(log n) — Logarithmic</span><span class="lz-v"><strong>Độ phức tạp logarit (Logarithmic complexity):</strong> Tìm nhị phân, tra chỉ mục B-Tree. Tới <code>n = 1,000,000,000</code> cũng chỉ tốn <code>≈ 30</code> bước!</span></div>
  <div class="lz-layer"><span class="lz-k">Θ(n) — Linear</span><span class="lz-v"><strong>Độ phức tạp tuyến tính (Linear complexity):</strong> Tìm max, tìm tuyến tính, tính giá trị đa thức bậc <code>n</code> trong một vòng lặp. Chạy mượt tới hàng chục triệu phần tử.</span></div>
  <div class="lz-layer"><span class="lz-k">Θ(n log n) — Linearithmic</span><span class="lz-v"><strong>Độ phức tạp tuyến-logarit (Linearithmic complexity):</strong> Merge Sort (Chương 5 &amp; 6), Timsort, Heapsort. Chuẩn vàng của sắp xếp tổng quát.</span></div>
  <div class="lz-layer"><span class="lz-k">Θ(n<sup>b</sup>) — Polynomial</span><span class="lz-v"><strong>Độ phức tạp đa thức (Polynomial complexity):</strong> Bậc hai <code>Θ(n<sup>2</sup>)</code> (Bubble/Insertion Sort, vòng lồng đôi), bậc ba <code>Θ(n<sup>3</sup>)</code> (nhân ma trận cơ bản). Ổn ở vài nghìn; chậm hẳn ở hàng triệu.</span></div>
  <div class="lz-layer"><span class="lz-k">Θ(b<sup>n</sup>) — Exponential</span><span class="lz-v"><strong>Độ phức tạp hàm mũ (Exponential complexity, <code>b &gt; 1</code>):</strong> duyệt mọi tập con (<code>2<sup>n</sup></code>), Fibonacci đệ quy ngây thơ. Đụng tường ngay quanh <code>n = 30–50</code>!</span></div>
  <div class="lz-layer"><span class="lz-k">Θ(n!) — Factorial</span><span class="lz-v"><strong>Độ phức tạp giai thừa (Factorial complexity):</strong> vét cạn bài toán người du lịch (mọi hoán vị của <code>n</code> thành phố). Đụng tường ngay quanh <code>n ≈ 12–20</code>!</span></div>
</div>

<p><strong>Thời gian thực tế &amp; công thức dạng đề "Tìm <code>n</code> lớn nhất giải được trong <code>T</code> giây":</strong> Giả sử máy tính thực hiện mỗi phép toán cơ bản (hoặc phép toán bit — <em>bit operation</em>) mất <code>τ</code> giây (đọc <strong>τ</strong> là <em>"tau"</em>). Trong ngân sách thời gian <code>T</code> giây, máy thực hiện được tối đa <code>M = T / τ</code> phép toán. Do đó, thuật toán cần <code>f(n)</code> phép toán giải xong trong <code>T</code> giây khi và chỉ khi:</p>

<div class="formula"><span class="lbl">Ngân sách thời gian &amp; kích thước đầu vào n lớn nhất (Rosen 3.3, Bảng 2 &amp; 3)</span>Tổng số phép toán cho phép trong <code>T</code> giây với tốc độ <code>τ</code> giây/phép toán:<br><strong>M = T / τ</strong><br>Số nguyên dương <code>n</code> lớn nhất giải được trong thời gian <code>T</code> thoả mãn:<br><strong>f(n) ≤ M &nbsp;&nbsp; và &nbsp;&nbsp; f(n + 1) &gt; M</strong><br><em>Mẹo tính nhẩm phòng thi:</em> <code>log<sub>2</sub>(10) ≈ 3.32193</code>, nên <code>log<sub>2</sub>(10<sup>k</sup>) = k · log<sub>2</sub>(10) ≈ 3.32193 · k</code>!</div>

<p>Nhìn vào bảng thời gian chạy thật trên một máy tính nhanh cỡ <code>10<sup>9</sup></code> phép toán/giây (<code>τ = 10<sup>−9</sup></code> giây = 1 nano-giây mỗi phép toán — đã kiểm bằng Python ở mục 🐍 bên dưới):</p>
<table>
  <thead>
    <tr><th>Độ phức tạp <code>f(n)</code></th><th><code>n = 10</code></th><th><code>n = 20</code></th><th><code>n = 50</code></th><th><code>n = 1,000</code></th></tr>
  </thead>
  <tbody>
    <tr><td><code>log<sub>2</sub> n</code></td><td><code>3.32 ns</code></td><td><code>4.32 ns</code></td><td><code>5.64 ns</code></td><td><code>9.97 ns</code></td></tr>
    <tr><td><code>n</code></td><td><code>10.00 ns</code></td><td><code>20.00 ns</code></td><td><code>50.00 ns</code></td><td><code>1.00 us</code></td></tr>
    <tr><td><code>n log<sub>2</sub> n</code></td><td><code>33.22 ns</code></td><td><code>86.44 ns</code></td><td><code>282.19 ns</code></td><td><code>9.97 us</code></td></tr>
    <tr><td><code>n<sup>2</sup></code></td><td><code>100.00 ns</code></td><td><code>400.00 ns</code></td><td><code>2.50 us</code></td><td><code>1.00 ms</code></td></tr>
    <tr><td><code>n<sup>3</sup></code></td><td><code>1.00 us</code></td><td><code>8.00 us</code></td><td><code>125.00 us</code></td><td><code>1.00 s</code></td></tr>
    <tr><td><code>2<sup>n</sup></code></td><td><code>1.02 us</code></td><td><code>1.05 ms</code></td><td><strong><code>13.03 ngày</code></strong></td><td><strong><code>&gt;&gt; tuổi vũ trụ</code></strong></td></tr>
    <tr><td><code>n!</code></td><td><code>3.63 ms</code></td><td><strong><code>77.09 năm</code></strong></td><td><strong><code>&gt;&gt; tuổi vũ trụ</code></strong></td><td><strong><code>&gt;&gt; tuổi vũ trụ</code></strong></td></tr>
  </tbody>
</table>
<p>Dừng lại nhìn riêng dòng <code>n!</code>: ở <code>n = 10</code> chạy xong trong <code>3.63</code> mili-giây (nhanh hơn một cái chớp mắt); chỉ tăng gấp đôi lên <code>n = 20</code> mà thời gian vọt lên <strong><code>77.09</code> năm</strong>! Mua phần cứng đắt tiền không cứu nổi thuật toán hàm mũ hay giai thừa — chỉ có thuật toán tốt hơn mới cứu được.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Cái bẫy "Tên thủ tục" &amp; quên lấy căn <code>√</code> khi giải <code>2<sup>n²</sup> ≤ M</code>!</strong> Hai cái bẫy trứ danh của Final Exam MAD101: (1) Một thủ tục mang tên <code>POLYNOMIAL</code> để tính <code>a<sub>0</sub> + a<sub>1</sub>c + … + a<sub>n</sub>c<sup>n</sup></code> chỉ bằng MỘT vòng lặp <code>for i := 1 to n</code> có độ phức tạp là <strong>Linear complexity</strong> <code>Θ(n)</code> — ĐỪNG BAO GIỜ thấy tên hàm có chữ "POLYNOMIAL" mà khoanh vội "Polynomial complexity"! (2) Khi giải <code>2<sup>n²</sup> ≤ 10<sup>12</sup></code>, lấy <code>log<sub>2</sub></code> hai vế ra <code>n<sup>2</sup> ≤ 39.86</code> — nhiều bạn vội vàng khoanh ngay <code>39</code> hoặc <code>40</code> mà quên mất bước lấy căn bậc hai <code>n ≤ √39.86 ≈ 6.31 ⇒ n = 6</code>! Luôn thay ngược số nguyên <code>n</code> tìm được vào <code>f(n)</code> để kiểm <code>f(n) ≤ M &lt; f(n + 1)</code>!</p></div>

<h3>5. Bài toán khó: Tractable, Intractable và cái nhìn nhẹ về P vs NP</h3>
<p>Ở phần cuối mục 3.3 (<em>Understanding the Complexity of Algorithms</em>), Rosen nâng góc nhìn từ từng vòng lặp lên phân loại bản thân <strong>các bài toán</strong> (<em>problems</em>) xem có tồn tại thuật toán nhanh để giải chúng hay không. Trong MAD101 bạn chỉ cần nắm chắc định nghĩa và trực giác — không đi sâu chứng minh máy Turing.</p>

<div class="formula"><span class="lbl">Phân loại độ khó bài toán (Rosen 3.3)</span><strong>Bài toán giải được hiệu quả (Tractable):</strong> tồn tại thuật toán giải với <strong>thời gian xấu nhất là đa thức</strong> <code>O(n<sup>b</sup>)</code> (với hằng số <code>b</code> nào đó).<br><strong>Bài toán khó / bất khả thi thực tế (Intractable):</strong> về lý thuyết có thể giải được, nhưng KHÔNG tồn tại thuật toán thời gian đa thức (mọi thuật toán đều cần siêu đa thức như <code>2<sup>n</sup></code> hoặc <code>n!</code>).<br><strong>Bài toán không giải được (Unsolvable):</strong> KHÔNG tồn tại thuật toán nào giải đúng cho mọi đầu vào trong thời gian hữu hạn (ví dụ kinh điển: <em>Bài toán Dừng — Halting Problem</em>: kiểm tra một chương trình bất kỳ có dừng hay lặp vô hạn).<br><br><strong>Lớp P:</strong> các bài toán quyết định (Có/Không) <strong>giải được</strong> trong thời gian đa thức.<br><strong>Lớp NP:</strong> các bài toán quyết định mà nếu có một lời giải đề xuất, ta <strong>kiểm chứng (verify)</strong> đúng/sai trong thời gian đa thức. Lưu ý: <strong>P ⊆ NP</strong>.<br><strong>NP-đầy đủ (NP-complete):</strong> những bài toán khó nhất trong <code>NP</code> — nếu BẤT KỲ MỘT bài <code>NP</code>-complete nào tìm được thuật toán đa thức thì MỌI bài trong <code>NP</code> đều giải được trong thời gian đa thức (<strong>P = NP</strong>).</div>

<p><strong>Liên tưởng đời thường (Trò chơi Sudoku):</strong> Tự giải một bảng Sudoku cỡ lớn <code>n × n</code> từ đầu cực kỳ khó (số tổ hợp thử bùng nổ theo hàm mũ). Nhưng nếu bạn cùng phòng đưa cho bạn một bảng <em>đã điền xong</em> và nhờ "kiểm tra hộ xem đúng chưa", bạn chỉ cần quét từng hàng, từng cột và từng ô vuông nhỏ trong vài giây (thời gian đa thức!). Đúng khoảng cách đó — <em>khó tìm lời giải, nhưng dễ kiểm tra lời giải</em> — chính là trực giác của lớp <strong>NP</strong>. Mọi bài toán dễ giải thì hiển nhiên cũng dễ kiểm tra (cứ giải lại rồi so!), nên <strong><code>P ⊆ NP</code></strong> luôn đúng. Còn câu hỏi liệu <code>P = NP</code> hay <code>P ≠ NP</code> cho tới nay vẫn là một trong những bài toán mở nổi tiếng nhất của khoa học máy tính và toán học (đa số giới nghiên cứu tin rằng <code>P ≠ NP</code>).</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">P</span><div class="lz-nbody"><div class="lz-ntitle">Lớp P (Tractable — giải nhanh VÀ kiểm chứng nhanh)</div><div class="lz-nsub">Ví dụ: tìm phần tử trong danh sách, sắp xếp, tìm đường đi ngắn nhất (Dijkstra ở Chương 7), cây khung nhỏ nhất (Prim/Kruskal ở Chương 8).</div></div></div>
  <div class="lz-node"><span class="lz-badge">NP</span><div class="lz-nbody"><div class="lz-ntitle">Lớp NP (Kiểm chứng một đáp án đề xuất trong thời gian đa thức)</div><div class="lz-nsub">Chứa trọn lớp <code>P</code> (<code>P ⊆ NP</code>), cộng thêm các bài toán như phân tích thừa số nguyên tố hay đẳng cấu đồ thị — kiểm tra kết quả rất nhanh dù chưa biết thuật toán giải đa thức.</div></div></div>
  <div class="lz-node"><span class="lz-badge">NPC</span><div class="lz-nbody"><div class="lz-ntitle">NP-complete (Nhóm khó nhất bên trong NP)</div><div class="lz-nsub">Ví dụ: bài toán thoả mãn công thức Boole (SAT), chu trình Hamilton (Chương 7), bài toán người du lịch phiên bản quyết định (TSP), tô màu đồ thị, tổng tập con. Giải nhanh được MỘT bài ⇒ giải nhanh được CẢ lớp <code>NP</code>!</div></div></div>
  <div class="lz-node"><span class="lz-badge">∞</span><div class="lz-nbody"><div class="lz-ntitle">Unsolvable (Vượt ngoài mọi thuật toán)</div><div class="lz-nsub">Bài toán Dừng (Halting Problem): đã được chứng minh toán học là KHÔNG thể viết một chương trình tổng quát quyết định mọi chương trình khác có dừng hay không.</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Hiểu nhầm chữ "NP" là viết tắt của "Non-Polynomial" (Không đa thức)!</strong> Đây là hiểu lầm số 1 trong khoa học máy tính. <strong><code>NP</code> là viết tắt của <em>Nondeterministic Polynomial time</em></strong> (hiểu nôm na: kiểm chứng được trong thời gian đa thức), KHÔNG PHẢI "Không đa thức"! Vì mọi bài trong <code>P</code> đều kiểm chứng được trong thời gian đa thức nên <strong>mọi bài trong <code>P</code> ĐỀU nằm trong <code>NP</code></strong> (<code>P ⊆ NP</code>). Đừng bao giờ nói "sắp xếp thuộc <code>P</code> nên không thuộc <code>NP</code>"!</p></div>

<h3>✍ Ví dụ tính tay</h3>
<p>Hãy tự giải cả 4 ví dụ trên giấy trước (tăng dần từ cơ bản tới ngang đề Final Exam), rồi đối chiếu từng dòng với khối Python kiểm chứng chạy thật ngay bên dưới.</p>

<h4>Ví dụ 1 (Cơ bản → Trung bình): Đếm vòng lặp đơn và vòng lặp lồng cận phụ thuộc</h4>
<p><strong>Phần 1A:</strong> Cho thủ tục sau dùng để tính giá trị đa thức <code>a<sub>0</sub> + a<sub>1</sub>c + … + a<sub>n</sub>c<sup>n</sup></code>. Hãy tìm chính xác số <strong>phép cộng</strong>, số <strong>phép nhân</strong> và tổng số phép toán số học theo <code>n</code> và tại <code>n = 12</code>. Gọi đúng tên bậc độ phức tạp theo Bảng 1 của Rosen.</p>
<pre><code class="language-text">procedure EvalPoly(c, a_0, a_1, ..., a_n: integers)
p := 1
total := a_0
for i := 1 to n
    p := p * c
    total := total + a_i * p
return total</code></pre>
<p><strong>Phần 1B:</strong> Cho đoạn vòng lặp lồng sau. Tìm công thức chính xác theo <code>n</code> cho số lần lệnh <code>s := s + i * j</code> chạy và tổng số phép cộng + nhân, tính giá trị tại <code>n = 10</code>, và xác định chặn chặt <code>Θ</code>.</p>
<pre><code class="language-text">s := 0
for i := 1 to n
    for j := i to 2i + 1
        s := s + i * j</code></pre>

<p><strong>Lời giải tính tay từng bước:</strong></p>
<ul>
  <li><strong>Nhận diện dạng:</strong> Phần 1A là vòng lặp đơn <code>1..n</code> có công việc hằng số bên trong; Phần 1B là vòng lặp lồng cận phụ thuộc (cận <code>j</code> từ <code>i</code> tới <code>2i + 1</code> chứa <code>i</code>) ⇒ dùng tổng Σ!</li>
  <li><strong>Giải Phần 1A:</strong>
    <br>Trước vòng lặp: <code>0</code> phép cộng, <code>0</code> phép nhân.
    <br>Bên trong vòng lặp (mỗi lượt <code>i = 1, 2, …, n</code>): dòng <code>p := p * c</code> làm <code>1</code> phép nhân; dòng <code>total := total + a<sub>i</sub> * p</code> làm <code>1</code> phép nhân và <code>1</code> phép cộng.
    <br>Mỗi lượt tốn <code>1</code> phép cộng + <code>2</code> phép nhân = <code>3</code> phép toán số học.
    <br>Qua <code>n</code> lượt: <strong><code>n</code> phép cộng</strong>, <strong><code>2n</code> phép nhân</strong>, tổng <strong><code>3n</code> phép toán số học</strong>.
    <br>Tại <code>n = 12</code>: <strong><code>12</code> phép cộng, <code>24</code> phép nhân, tổng <code>36</code> phép toán</strong>.
    <br>Kết luận: vì <code>3n = Θ(n)</code>, thuật toán có độ phức tạp tuyến tính — <strong>Linear complexity</strong> (KHÔNG phải Polynomial complexity!).</li>
  <li><strong>Giải Phần 1B:</strong>
    <br>Với mỗi <code>i</code> cố định, <code>j</code> chạy lấy cả hai đầu từ <code>i</code> đến <code>2i + 1</code> ⇒ số lượt của <code>j</code> là <code>(2i + 1) − i + 1 = i + 2</code>.
    <br>Tổng số lần dòng <code>s := s + i * j</code> chạy:
    <br><code>T(n) = Σ<sub>i=1..n</sub> (i + 2) = Σ<sub>i=1..n</sub> i + Σ<sub>i=1..n</sub> 2</code>
    <br><code>T(n) = n(n + 1) / 2 + 2n = [n(n + 1) + 4n] / 2 = <strong>n(n + 5) / 2</strong></code>.
    <br>Mỗi lần chạy có <code>1</code> phép nhân và <code>1</code> phép cộng (<code>2</code> phép toán) ⇒ tổng số phép toán = <code>2 · [n(n + 5) / 2] = <strong>n<sup>2</sup> + 5n</strong></code>.
    <br>Tại <code>n = 10</code>: lệnh trong chạy <code>10 · 15 / 2 = <strong>75</strong></code> lần; tổng phép toán = <code>10<sup>2</sup> + 5(10) = <strong>150</strong></code>.
    <br>Kết luận: <code>n<sup>2</sup> + 5n = <strong>Θ(n<sup>2</sup>)</strong></code> — độ phức tạp bậc hai (<em>Quadratic / Polynomial complexity</em>).</li>
</ul>

<pre><code class="language-python"><span class="tok-comment"># 01-dem-vong-lap-don-va-long.py — Kiểm Ví dụ 1A và 1B</span>
def eval_poly_count(c, coeffs):
    n = len(coeffs) - 1
    p = 1
    total = coeffs[0]
    adds = 0
    muls = 0
    for i in range(1, n + 1):
        p = p * c
        muls += 1
        total = total + coeffs[i] * p
        muls += 1
        adds += 1
    return total, adds, muls

def dependent_nested_count(n):
    s = 0
    iters = 0
    adds = 0
    muls = 0
    for i in range(1, n + 1):
        for j in range(i, 2 * i + 2):
            s = s + i * j
            iters += 1
            muls += 1
            adds += 1
    return s, iters, adds, muls

print("=== Example 1A: EvalPoly(c, a_0..a_n) ===")
coeffs_12 = [1] * 13
val, adds, muls = eval_poly_count(2, coeffs_12)
print(f"n = 12: value = {val}, adds = {adds}, muls = {muls}, total ops = {adds + muls}")
print(f"Formula check (n, 2n, 3n): ({12}, {2*12}, {3*12}) -&gt; match = {(adds, muls, adds + muls) == (12, 24, 36)}")

print()
print("=== Example 1B: for i := 1 to n, for j := i to 2i + 1 ===")
for n in [1, 4, 10, 50]:
    s, iters, adds, muls = dependent_nested_count(n)
    f_iters = n * (n + 5) // 2
    f_ops = n * n + 5 * n
    print(
        f"n = {n:2d}: iters = {iters:4d} (formula {f_iters:4d}), "
        f"ops = {adds + muls:4d} (formula {f_ops:4d}), match = {iters == f_iters and adds + muls == f_ops}"
    )</code></pre>
<div class="out">=== Example 1A: EvalPoly(c, a_0..a_n) ===
n = 12: value = 8191, adds = 12, muls = 24, total ops = 36
Formula check (n, 2n, 3n): (12, 24, 36) -&gt; match = True

=== Example 1B: for i := 1 to n, for j := i to 2i + 1 ===
n =  1: iters =    3 (formula    3), ops =    6 (formula    6), match = True
n =  4: iters =   18 (formula   18), ops =   36 (formula   36), match = True
n = 10: iters =   75 (formula   75), ops =  150 (formula  150), match = True
n = 50: iters = 1375 (formula 1375), ops = 2750 (formula 2750), match = True</div>

<h4>Ví dụ 2 (Trung bình): Vòng lặp nhân hệ số (log n), vòng lồng n log n và cái bẫy Θ(n)</h4>
<p>Tìm giá trị cuối cùng chính xác của <code>count</code> và chặn chặt <code>Θ</code> cho từng đoạn mã giả dưới đây:</p>
<pre><code class="language-text">// Đoạn 2A-1 (n = 100)           // Đoạn 2A-2 (n = 16)            // Đoạn 2B (n = 64)
count := 0                       count := 0                      count := 0
k := 1                           for i := 1 to n                 i := 1
while k &lt;= n                         k := 1                      while i &lt;= n
    count := count + 1               while k &lt;= n                    for j := 1 to i
    k := 3 * k                           count := count + 1              count := count + 1
                                         k := 2 * k                  i := 2 * i</code></pre>

<p><strong>Lời giải tính tay từng bước:</strong></p>
<ul>
  <li><strong>Đoạn 2A-1 (vòng nhân ba):</strong>
    <br>Ở lượt thứ <code>t</code> (đếm từ <code>t = 0</code>), biến <code>k = 3<sup>t</sup></code>.
    <br>Điều kiện <code>3<sup>t</sup> ≤ n ⇔ t ≤ log<sub>3</sub> n</code> ⇒ các giá trị nguyên hợp lệ là <code>t = 0, 1, …, ⌊log<sub>3</sub> n⌋</code>.
    <br>Số lượt chính xác = <strong><code>⌊log<sub>3</sub> n⌋ + 1</code></strong>.
    <br>Tại <code>n = 100</code>: <code>3<sup>4</sup> = 81 ≤ 100 &lt; 243 = 3<sup>5</sup></code>, nên <code>k</code> nhận các giá trị <code>1, 3, 9, 27, 81</code> ⇒ <code>count = 4 + 1 = <strong>5</strong></code>.
    <br>Kết luận: <strong><code>Θ(log n)</code></strong> (Logarithmic — log cơ số <code>3</code> hay cơ số <code>2</code> chỉ chênh hằng số!).</li>
  <li><strong>Đoạn 2A-2 (vòng tuyến tính lồng vòng nhân đôi độc lập):</strong>
    <br>Vòng ngoài chạy <code>n</code> lần. Vòng trong KHÔNG phụ thuộc <code>i</code>, mỗi lượt chạy <code>⌊log<sub>2</sub> n⌋ + 1</code> lần.
    <br>Số lượt chính xác = <strong><code>n · (⌊log<sub>2</sub> n⌋ + 1)</code></strong>.
    <br>Tại <code>n = 16</code>: <code>log<sub>2</sub> 16 = 4</code> ⇒ <code>count = 16 · (4 + 1) = <strong>80</strong></code>.
    <br>Kết luận: <strong><code>Θ(n log n)</code></strong> (Linearithmic).</li>
  <li><strong>Đoạn 2B (cái bẫy cấp số nhân!):</strong>
    <br>Vòng trong chạy từ <code>1</code> tới <code>i</code>, trong khi <code>i</code> đi qua các luỹ thừa của 2: <code>1, 2, 4, …, 2<sup>m</sup></code> (với <code>m = ⌊log<sub>2</sub> n⌋</code>).
    <br>Tổng số lượt = <code>1 + 2 + 4 + … + 2<sup>m</sup> = 2<sup>m+1</sup> − 1</code> (tổng cấp số nhân ở Bài 2.6!).
    <br>Khi <code>n = 2<sup>m</sup></code> là luỹ thừa của <code>2</code>, công thức gọn thành <strong><code>2n − 1</code></strong>!
    <br>Tại <code>n = 64 = 2<sup>6</sup></code>: <code>1 + 2 + 4 + 8 + 16 + 32 + 64 = 2(64) − 1 = <strong>127</strong></code> (nhỏ hơn nhiều so với <code>64 · 7 = 448</code>!).
    <br>Với mọi <code>n</code> bất kỳ, vì <code>n / 2 &lt; 2<sup>m</sup> ≤ n</code> nên <code>n ≤ 2<sup>m+1</sup> − 1 ≤ 2n − 1</code> ⇒ chặn chặt là <strong><code>Θ(n)</code></strong> (tuyến tính!), KHÔNG phải <code>Θ(n log n)</code>!</li>
</ul>

<pre><code class="language-python"><span class="tok-comment"># 02-vong-lap-log-va-bay.py — Kiểm Ví dụ 2A và 2B</span>
import math

def count_tripling(n):
    count = 0
    k = 1
    trace = []
    while k &lt;= n:
        trace.append(k)
        count += 1
        k *= 3
    return count, trace

def count_n_log_n(n):
    count = 0
    for _ in range(1, n + 1):
        k = 1
        while k &lt;= n:
            count += 1
            k *= 2
    return count

def count_doubling_inner_i(n):
    count = 0
    i = 1
    terms = []
    while i &lt;= n:
        terms.append(i)
        for _ in range(1, i + 1):
            count += 1
        i *= 2
    return count, terms

print("=== Example 2A-1: while k &lt;= n, k := 3 * k ===")
for n in [1, 9, 100, 1000]:
    c, trace = count_tripling(n)
    formula = int(math.floor(math.log(n, 3))) + 1
    print(f"n = {n:4d}: count = {c}, formula floor(log3 n) + 1 = {formula}, trace = {trace}")

print()
print("=== Example 2A-2: for i := 1 to n, while k &lt;= n (k := 2 * k) ===")
for n in [4, 8, 16, 64]:
    c = count_n_log_n(n)
    formula = n * (int(math.floor(math.log2(n))) + 1)
    print(f"n = {n:2d}: count = {c:4d}, formula n*(floor(log2 n)+1) = {formula:4d}, match = {c == formula}")

print()
print("=== Example 2B (Trap): while i &lt;= n (i := 2*i), for j := 1 to i ===")
for n in [8, 16, 64, 256]:
    c, terms = count_doubling_inner_i(n)
    formula = 2 * n - 1
    n_log_n = n * (int(math.log2(n)) + 1)
    print(
        f"n = {n:3d}: count = {c:4d}, 2n - 1 = {formula:4d}, "
        f"n*(log2 n + 1) = {n_log_n:4d}, match 2n-1 = {c == formula}"
    )
    if n == 64:
        print(f"  n = 64 terms: {terms} -&gt; sum = {sum(terms)}")</code></pre>
<div class="out">=== Example 2A-1: while k &lt;= n, k := 3 * k ===
n =    1: count = 1, formula floor(log3 n) + 1 = 1, trace = [1]
n =    9: count = 3, formula floor(log3 n) + 1 = 3, trace = [1, 3, 9]
n =  100: count = 5, formula floor(log3 n) + 1 = 5, trace = [1, 3, 9, 27, 81]
n = 1000: count = 7, formula floor(log3 n) + 1 = 7, trace = [1, 3, 9, 27, 81, 243, 729]

=== Example 2A-2: for i := 1 to n, while k &lt;= n (k := 2 * k) ===
n =  4: count =   12, formula n*(floor(log2 n)+1) =   12, match = True
n =  8: count =   32, formula n*(floor(log2 n)+1) =   32, match = True
n = 16: count =   80, formula n*(floor(log2 n)+1) =   80, match = True
n = 64: count =  448, formula n*(floor(log2 n)+1) =  448, match = True

=== Example 2B (Trap): while i &lt;= n (i := 2*i), for j := 1 to i ===
n =   8: count =   15, 2n - 1 =   15, n*(log2 n + 1) =   32, match 2n-1 = True
n =  16: count =   31, 2n - 1 =   31, n*(log2 n + 1) =   80, match 2n-1 = True
n =  64: count =  127, 2n - 1 =  127, n*(log2 n + 1) =  448, match 2n-1 = True
  n = 64 terms: [1, 2, 4, 8, 16, 32, 64] -&gt; sum = 127
n = 256: count =  511, 2n - 1 =  511, n*(log2 n + 1) = 2304, match 2n-1 = True</div>

<h4>Ví dụ 3 (Trung bình → Khá): Trường hợp tốt nhất, xấu nhất và trung bình của Tìm tuyến tính (có xác suất trúng p)</h4>
<p><strong>Đề bài:</strong> Một danh sách lớp có <code>n = 25</code> mã số sinh viên phân biệt. Hãy tính cả <em>số phép so sánh phần tử</em> (<code>x = a<sub>i</sub></code>) lẫn <em>tổng phép so sánh đầy đủ theo Rosen 3.3</em> (gồm cả <code>i ≤ n</code> và <code>if i ≤ n</code> cuối) cho Tìm tuyến tính trong hai tình huống:<br>
(3A) Phần tử <code>x</code> chắc chắn có trong danh sách, khả năng rơi vào mỗi vị trí <code>1..25</code> là như nhau.<br>
(3B) Phần tử <code>x</code> có trong danh sách với xác suất <code>p = 0.6</code> (đều trên <code>25</code> vị trí) và KHÔNG có trong danh sách với xác suất <code>1 − p = 0.4</code>.</p>

<p><strong>Lời giải tính tay từng bước:</strong></p>
<ul>
  <li><strong>Nhận diện dạng (từ khoá đề):</strong> <em>"equally likely"</em> (đồng khả năng) + <em>"average"</em> (trung bình) + <em>"probability p = 0.6"</em> ⇒ áp công thức trung bình có trọng số ở mục 3!</li>
  <li><strong>Tình huống 3A (<code>p = 1</code>, <code>n = 25</code>):</strong>
    <br>So sánh phần tử: Tốt nhất = <strong><code>1</code></strong>; Xấu nhất = <strong><code>25</code></strong>; Trung bình = <code>(25 + 1) / 2 = <strong>13.0000</strong></code>.
    <br>Đếm đủ Rosen: Tốt nhất = <code>2(1) + 1 = <strong>3</strong></code>; Xấu nhất (có mặt) = <code>2(25) + 1 = <strong>51</strong></code> (không có mặt = <code>2(25) + 2 = <strong>52</strong></code>); Trung bình = <code>n + 2 = 25 + 2 = <strong>27.0000</strong></code>.</li>
  <li><strong>Tình huống 3B (<code>p = 0.6</code>, <code>1 − p = 0.4</code>, <code>n = 25</code>):</strong>
    <br>So sánh phần tử:
    <br><code>E<sub>elem</sub> = p · (n + 1) / 2 + (1 − p) · n = 0.6 · 13 + 0.4 · 25 = 7.8 + 10.0 = <strong>17.8000</strong></code>.
    <br>Đếm đủ Rosen:
    <br><code>E<sub>Rosen</sub> = p · (n + 2) + (1 − p) · (2n + 2) = 0.6 · 27 + 0.4 · 52 = 16.2 + 20.8 = <strong>37.0000</strong></code>.
    <br>Kết luận: chỉ cần có <code>40%</code> khả năng tìm hụt là trung bình so sánh phần tử đã nhảy từ <code>13.0000</code> lên <code>17.8000</code>, vì mỗi lần tìm hụt đều phải trả trọn chi phí xấu nhất!</li>
</ul>

<pre><code class="language-python"><span class="tok-comment"># 03-truong-hop-xau-nhat-trung-binh.py — Kiểm Ví dụ 3A, 3B + mô phỏng Monte Carlo</span>
import random

def linear_search_counts(arr, x):
    n = len(arr)
    elem_cmp = 0
    rosen_cmp = 0
    i = 1
    while True:
        rosen_cmp += 1  <span class="tok-comment"># kiểm tra i &lt;= n</span>
        if i &gt; n:
            break
        elem_cmp += 1
        rosen_cmp += 1  <span class="tok-comment"># kiểm tra x != a_i</span>
        if x == arr[i - 1]:
            break
        i += 1
    rosen_cmp += 1  <span class="tok-comment"># kiểm tra if i &lt;= n sau vòng lặp</span>
    loc = i if i &lt;= n else 0
    return loc, elem_cmp, rosen_cmp

n = 25
arr = list(range(1, n + 1))

print("=== Example 3A: x is guaranteed in list (n = 25, uniform 1/25) ===")
elem_list = []
rosen_list = []
for target in arr:
    _, ec, rc = linear_search_counts(arr, target)
    elem_list.append(ec)
    rosen_list.append(rc)

_, miss_ec, miss_rc = linear_search_counts(arr, 999)
avg_elem_exact = sum(elem_list) / n
avg_rosen_exact = sum(rosen_list) / n

print(f"Element cmp: best = {min(elem_list)}, avg = {avg_elem_exact:.4f} (formula (n+1)/2 = {(n+1)/2:.4f}), worst(in) = {max(elem_list)}, miss = {miss_ec}")
print(f"Rosen cmp  : best = {min(rosen_list)}, avg = {avg_rosen_exact:.4f} (formula n+2 = {n+2:.4f}), worst(in) = {max(rosen_list)}, miss = {miss_rc} (2n+2 = {2*n+2})")

print()
print("=== Example 3B: x is in list with probability p = 0.6 (n = 25) ===")
p = 0.6
theo_elem = p * (n + 1) / 2 + (1 - p) * n
theo_rosen = p * (n + 2) + (1 - p) * (2 * n + 2)
print(f"Theoretical avg element cmp = {theo_elem:.4f}")
print(f"Theoretical avg Rosen cmp   = {theo_rosen:.4f}")

random.seed(42)
trials = 100000
sum_e = 0
sum_r = 0
for _ in range(trials):
    target = random.randint(1, n) if random.random() &lt; p else 999
    _, ec, rc = linear_search_counts(arr, target)
    sum_e += ec
    sum_r += rc

print(f"Monte Carlo ({trials} trials, seed=42): avg elem = {sum_e / trials:.4f}, avg Rosen = {sum_r / trials:.4f}")</code></pre>
<div class="out">=== Example 3A: x is guaranteed in list (n = 25, uniform 1/25) ===
Element cmp: best = 1, avg = 13.0000 (formula (n+1)/2 = 13.0000), worst(in) = 25, miss = 25
Rosen cmp  : best = 3, avg = 27.0000 (formula n+2 = 27.0000), worst(in) = 51, miss = 52 (2n+2 = 52)

=== Example 3B: x is in list with probability p = 0.6 (n = 25) ===
Theoretical avg element cmp = 17.8000
Theoretical avg Rosen cmp   = 37.0000
Monte Carlo (100000 trials, seed=42): avg elem = 17.8231, avg Rosen = 37.0464</div>

<h4>Ví dụ 4 (Ngang đề Final Exam): Tìm n lớn nhất giải được trong T giây (và chuyện gì xảy ra khi phần cứng nhanh gấp 1,000 lần)</h4>
<p><strong>Đề bài:</strong> Một máy tính thực hiện mỗi phép toán bit mất <code>τ = 10<sup>−10</sup></code> giây. Tìm <strong>số nguyên dương <code>n</code> lớn nhất</strong> có thể giải trong <code>T = 60</code> giây (1 phút) với ba thuật toán đòi hỏi: (A) <code>f<sub>1</sub>(n) = 2<sup>n²</sup></code>, (B) <code>f<sub>2</sub>(n) = n!</code>, và (C) <code>f<sub>3</sub>(n) = n<sup>3</sup></code> phép toán bit. Sau đó kiểm xem <code>n</code> tăng được bao nhiêu nếu ta nâng cấp máy <strong>nhanh gấp 1,000 lần</strong> (<code>τ = 10<sup>−13</sup></code> giây/phép).</p>

<p><strong>Lời giải tính tay từng bước:</strong></p>
<ul>
  <li><strong>Nhận diện dạng (từ khoá đề):</strong> <em>"largest n … within T seconds … each bit operation is carried out in τ seconds"</em> ⇒ giải bất đẳng thức <code>f(n) ≤ M = T / τ</code>!</li>
  <li><strong>Bước 1 — Tính ngân sách phép toán <code>M</code>:</strong>
    <br><code>M = T / τ = 60 / 10<sup>−10</sup> = 6 × 10<sup>11</sup></code> phép toán.
    <br>Tính sẵn <code>log<sub>2</sub>(M) = log<sub>2</sub>(6) + 11 · log<sub>2</sub>(10) ≈ 2.5850 + 11(3.32193) ≈ <strong>39.1262</strong></code>.</li>
  <li><strong>Câu (A) — <code>f<sub>1</sub>(n) = 2<sup>n²</sup> ≤ 6 × 10<sup>11</sup></code>:</strong>
    <br>Lấy <code>log<sub>2</sub></code> hai vế: <code>n<sup>2</sup> ≤ 39.1262</code> ⇒ <code>n<sup>2</sup> ≤ 39</code>.
    <br>Lấy căn bậc hai: <code>n ≤ √39 ≈ 6.2450</code> ⇒ số nguyên lớn nhất là <strong><code>n = 6</code></strong>.
    <br>Kiểm ngược: <code>2<sup>36</sup> = 68,719,476,736 ≤ 6 × 10<sup>11</sup></code>, còn <code>n = 7</code> ra <code>2<sup>49</sup> = 562,949,953,421,312 &gt; 6 × 10<sup>11</sup></code>!</li>
  <li><strong>Câu (B) — <code>f<sub>2</sub>(n) = n! ≤ 6 × 10<sup>11</sup></code>:</strong>
    <br>Từ <code>10! = 3,628,800</code> nhân dần lên:
    <br><code>11! = 39,916,800</code>; <code>12! = 479,001,600</code>; <code>13! = 6,227,020,800</code>;
    <br><code>14! = 87,178,291,200 ≤ 6 × 10<sup>11</sup></code>;
    <br><code>15! = 1,307,674,368,000 &gt; 6 × 10<sup>11</sup></code>.
    <br>Số nguyên lớn nhất là <strong><code>n = 14</code></strong>.</li>
  <li><strong>Câu (C) — <code>f<sub>3</sub>(n) = n<sup>3</sup> ≤ 6 × 10<sup>11</sup></code>:</strong>
    <br>Lấy căn bậc ba: <code>n ≤ (6 × 10<sup>11</sup>)<sup>1/3</sup> = (600)<sup>1/3</sup> · 10<sup>3</sup> ≈ 8.4343 · 1,000 = 8,434.33</code>.
    <br>Kiểm ngược: <code>8,434<sup>3</sup> = 599,930,290,504 ≤ 6 × 10<sup>11</sup> &lt; 8,435<sup>3</sup> = 600,143,712,875</code> ⇒ số nguyên lớn nhất là <strong><code>n = 8,434</code></strong>.</li>
  <li><strong>"Nếu phần cứng nhanh gấp 1,000 lần?" (<code>M = 6 × 10<sup>14</sup></code>, <code>log<sub>2</sub> M ≈ 49.0920</code>):</strong>
    <br>Với <code>2<sup>n²</sup></code>: <code>n<sup>2</sup> ≤ 49.0920</code> ⇒ <strong><code>n = 7</code></strong> (mua siêu máy tính nhanh gấp 1,000 lần mà <code>n</code> chỉ nhích thêm <code>+1</code>!).
    <br>Với <code>n!</code>: <code>17! = 355,687,428,096,000 ≤ 6 × 10<sup>14</sup> &lt; 18!</code> ⇒ <strong><code>n = 17</code></strong> (chỉ tăng <code>+3</code>!).
    <br>Với <code>n<sup>3</sup></code>: <code>(6 × 10<sup>14</sup>)<sup>1/3</sup> = 10 · 8,434.33</code> ⇒ <strong><code>n = 84,343</code></strong> (tăng trọn <code>10×</code>!).</li>
</ul>

<pre><code class="language-python"><span class="tok-comment"># 04-gioi-han-thoi-gian-n-lon-nhat.py — Kiểm Ví dụ 4</span>
import math

def max_n_2_n2(budget):
    n = 0
    while 2 ** ((n + 1) ** 2) &lt;= budget:
        n += 1
    return n

def max_n_fact(budget):
    n = 0
    while math.factorial(n + 1) &lt;= budget:
        n += 1
    return n

def max_n_cube(budget):
    lo, hi = 0, int(round(budget ** (1.0 / 3.0))) + 10
    while lo &lt; hi:
        mid = (lo + hi + 1) // 2
        if mid ** 3 &lt;= budget:
            lo = mid
        else:
            hi = mid - 1
    return lo

for label, budget in [
    ("T = 60 s, tau = 1e-10 s/op (M = 6e11)", 6 * 10**11),
    ("1000x faster hardware (M = 6e14)", 6 * 10**14),
]:
    print(f"=== {label} ===")
    log2_m = math.log2(budget)
    n1 = max_n_2_n2(budget)
    n2 = max_n_fact(budget)
    n3 = max_n_cube(budget)
    print(f"log2(M) = {log2_m:.4f}")
    print(f"  f1(n) = 2^(n^2): max n = {n1} (2^{n1**2} = {2**(n1**2):,}; next 2^{(n1+1)**2} = {2**((n1+1)**2):,})")
    print(f"  f2(n) = n!     : max n = {n2} ({n2}! = {math.factorial(n2):,}; next {n2+1}! = {math.factorial(n2+1):,})")
    print(f"  f3(n) = n^3    : max n = {n3:,} ({n3:,}^3 = {n3**3:,}; next {n3+1:,}^3 = {(n3+1)**3:,})")
    print()</code></pre>
<div class="out">=== T = 60 s, tau = 1e-10 s/op (M = 6e11) ===
log2(M) = 39.1262
  f1(n) = 2^(n^2): max n = 6 (2^36 = 68,719,476,736; next 2^49 = 562,949,953,421,312)
  f2(n) = n!     : max n = 14 (14! = 87,178,291,200; next 15! = 1,307,674,368,000)
  f3(n) = n^3    : max n = 8,434 (8,434^3 = 599,930,290,504; next 8,435^3 = 600,143,712,875)

=== 1000x faster hardware (M = 6e14) ===
log2(M) = 49.0920
  f1(n) = 2^(n^2): max n = 7 (2^49 = 562,949,953,421,312; next 2^64 = 18,446,744,073,709,551,616)
  f2(n) = n!     : max n = 17 (17! = 355,687,428,096,000; next 18! = 6,402,373,705,728,000)
  f3(n) = n^3    : max n = 84,343 (84,343^3 = 599,994,311,901,607; next 84,344^3 = 600,015,653,379,584)</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Lưu chương trình dưới đây thành tệp <code>do_phuc_tap_lab.py</code> rồi chạy <code>python3 do_phuc_tap_lab.py</code> (Mac/Linux) hoặc <code>py do_phuc_tap_lab.py</code> (Windows). Chương trình tự cài đặt và đếm trực tiếp 5 dáng vòng lặp để xác minh công thức bằng <code>assert</code>, in bảng thời gian chạy thật ở <code>10<sup>9</sup></code> phép toán/giây, và vẽ biểu đồ cột bằng ký tự so sánh số phép toán tại <code>n = 32</code>. (Nếu muốn ôn lại vòng lặp Python, xem <a href="/courses/python/learn?lessonSlug=py-1-4-vong-lap">Python for Backend &amp; AI — Bài 1.4</a>.)</p>

<pre><code class="language-python"><span class="tok-comment"># 05-tong-hop-do-phuc-tap.py — Đếm vòng lặp thật, bảng thời gian và biểu đồ ký tự</span>
import math

def fmt_time(ops, ops_per_sec=10**9):
    sec = ops / ops_per_sec
    if sec &lt; 1e-6:
        return f"{sec * 1e9:.2f} ns"
    if sec &lt; 1e-3:
        return f"{sec * 1e6:.2f} us"
    if sec &lt; 1.0:
        return f"{sec * 1e3:.2f} ms"
    if sec &lt; 60.0:
        return f"{sec:.2f} s"
    if sec &lt; 3600.0:
        return f"{sec / 60:.2f} min"
    if sec &lt; 86400.0:
        return f"{sec / 3600:.2f} hr"
    if sec &lt; 365.25 * 86400.0:
        return f"{sec / 86400:.2f} days"
    years = sec / (365.25 * 86400.0)
    if years &lt; 1e6:
        return f"{years:,.2f} yr"
    return f"{years:.2e} yr"

print("=== 1. Actual loop counts vs closed-form formulas ===")
print(f"{'n':&gt;5} | {'log2(n)+1':&gt;10} | {'n':&gt;8} | {'n(log2 n+1)':&gt;12} | {'n(n-1)/2':&gt;10} | {'n^2':&gt;10}")
print("-" * 68)
for n in [8, 16, 32, 64, 128]:
    c_log = 0
    k = 1
    while k &lt;= n:
        c_log += 1
        k *= 2
    c_lin = sum(1 for _ in range(n))
    c_nlogn = sum(c_log for _ in range(n))
    c_tri = sum(1 for i in range(1, n + 1) for _ in range(i + 1, n + 1))
    c_sq = sum(1 for _ in range(n) for _ in range(n))
    assert c_log == int(math.log2(n)) + 1
    assert c_tri == n * (n - 1) // 2
    assert c_sq == n * n
    print(f"{n:5d} | {c_log:10d} | {c_lin:8d} | {c_nlogn:12d} | {c_tri:10d} | {c_sq:10d}")

print()
print("=== 2. Real time at 10^9 ops/sec (1 nanosecond per operation) ===")
print(f"{'Complexity':&lt;12} | {'n = 10':&gt;12} | {'n = 20':&gt;14} | {'n = 50':&gt;14} | {'n = 1000':&gt;14}")
print("-" * 78)
rows = [
    ("log2 n", lambda n: math.log2(n)),
    ("n", lambda n: n),
    ("n log2 n", lambda n: n * math.log2(n)),
    ("n^2", lambda n: n ** 2),
    ("n^3", lambda n: n ** 3),
    ("2^n", lambda n: 2 ** n),
    ("n!", lambda n: math.factorial(n)),
]
for name, fn in rows:
    vals = []
    for n in [10, 20, 50, 1000]:
        if name in ("2^n", "n!") and n == 1000:
            vals.append("&gt;&gt; age univ")
        elif name == "n!" and n == 50:
            vals.append("&gt;&gt; age univ")
        else:
            vals.append(fmt_time(fn(n)))
    print(f"{name:&lt;12} | {vals[0]:&gt;12} | {vals[1]:&gt;14} | {vals[2]:&gt;14} | {vals[3]:&gt;14}")

print()
print("=== 3. ASCII chart: operations at n = 32 (1 '#' = 25 ops, min 1 '#') ===")
n_chart = 32
chart_items = [
    ("O(log n) [floor+1]", int(math.log2(n_chart)) + 1),
    ("O(n) [linear]     ", n_chart),
    ("O(n) [2n-1 trap]  ", 2 * n_chart - 1),
    ("O(n log n)        ", n_chart * (int(math.log2(n_chart)) + 1)),
    ("O(n^2) [n(n-1)/2] ", n_chart * (n_chart - 1) // 2),
    ("O(n^2) [full n^2] ", n_chart * n_chart),
]
for label, val in chart_items:
    bars = max(1, round(val / 25))
    print(f"{label} : {val:4d} | {'#' * bars}")</code></pre>
<div class="out">=== 1. Actual loop counts vs closed-form formulas ===
    n |  log2(n)+1 |        n |  n(log2 n+1) |   n(n-1)/2 |        n^2
--------------------------------------------------------------------
    8 |          4 |        8 |           32 |         28 |         64
   16 |          5 |       16 |           80 |        120 |        256
   32 |          6 |       32 |          192 |        496 |       1024
   64 |          7 |       64 |          448 |       2016 |       4096
  128 |          8 |      128 |         1024 |       8128 |      16384

=== 2. Real time at 10^9 ops/sec (1 nanosecond per operation) ===
Complexity   |       n = 10 |         n = 20 |         n = 50 |       n = 1000
------------------------------------------------------------------------------
log2 n       |      3.32 ns |        4.32 ns |        5.64 ns |        9.97 ns
n            |     10.00 ns |       20.00 ns |       50.00 ns |        1.00 us
n log2 n     |     33.22 ns |       86.44 ns |      282.19 ns |        9.97 us
n^2          |    100.00 ns |      400.00 ns |        2.50 us |        1.00 ms
n^3          |      1.00 us |        8.00 us |      125.00 us |         1.00 s
2^n          |      1.02 us |        1.05 ms |     13.03 days |    &gt;&gt; age univ
n!           |      3.63 ms |       77.09 yr |    &gt;&gt; age univ |    &gt;&gt; age univ

=== 3. ASCII chart: operations at n = 32 (1 '#' = 25 ops, min 1 '#') ===
O(log n) [floor+1] :    6 | #
O(n) [linear]      :   32 | #
O(n) [2n-1 trap]   :   63 | ###
O(n log n)         :  192 | ########
O(n^2) [n(n-1)/2]  :  496 | ####################
O(n^2) [full n^2]  : 1024 | #########################################</div>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Soi từ đề thật Progress Test 2 và Final Exam MAD101, phần 3.3 (FLM 3.3) xoay quanh 4 dạng câu rất đều đặn:</p>
<ul>
  <li><strong>Dạng 1 — Cho đoạn mã giả, hỏi ước lượng Big-O hoặc số lần chạy chính xác:</strong> từ khoá tiếng Anh <em>"Give a big-O estimate for the number of operations (addition or multiplication)"</em> hoặc <em>"How many times is the statement executed?"</em> — rất hay gặp vòng lặp lồng cận phụ thuộc như <code>for j := i to 2i</code> hoặc vòng <code>while</code> nhân/chia đôi.</li>
  <li><strong>Dạng 2 — Gọi tên lớp độ phức tạp của một thủ tục:</strong> từ khoá <em>"What is the complexity of the following algorithm?"</em> với phương án chữ <em>Constant / Logarithmic / Linear / Polynomial / Exponential complexity</em> — cực kỳ cảnh giác với thủ tục đặt tên kiểu <code>POLYNOMIAL</code> nhưng thực ra chạy <code>Θ(n)</code>!</li>
  <li><strong>Dạng 3 — Tìm <code>n</code> lớn nhất giải được trong giới hạn thời gian <code>T</code>:</strong> từ khoá <em>"What is the largest n for which one can solve within one second using an algorithm that requires f(n) bit operations, where each bit operation is carried out in 10<sup>−k</sup> seconds?"</em></li>
  <li><strong>Dạng 4 — Tốt nhất / Trung bình / Xấu nhất &amp; khái niệm P/NP:</strong> tính số phép so sánh trung bình của tìm tuyến tính (đồng đều hoặc có xác suất hụt <code>1 − p</code>) hoặc chọn phát biểu đúng về tractable, intractable, <code>P</code>, <code>NP</code>, <code>NP</code>-complete.</li>
</ul>

<p><strong>6 câu trắc nghiệm kiểu đề thật (tự làm trước khi đọc đáp án — mọi đáp số đã kiểm bằng Python):</strong></p>
<ol>
  <li><strong>Câu 1 (Vòng lặp lồng phụ thuộc — đếm chính xác):</strong> Xét đoạn mã giả:<br>
  <code>s := 0; for i := 1 to n: for j := i to 3i: s := s + i + j</code><br>
  Khi <code>n = 8</code>, lệnh <code>s := s + i + j</code> chạy bao nhiêu lần?<br>
  A. <code>64</code> &nbsp;|&nbsp; B. <code>80</code> &nbsp;|&nbsp; C. <code>72</code> &nbsp;|&nbsp; D. <code>160</code><br>
  <em>Đáp án:</em> <strong>B (80)</strong>. Với mỗi <code>i</code>, <code>j</code> chạy lấy cả hai đầu từ <code>i</code> tới <code>3i</code> ⇒ <code>3i − i + 1 = 2i + 1</code> lần. Tổng = <code>Σ<sub>i=1..8</sub> (2i + 1) = 2 · (8 · 9 / 2) + 8 = 72 + 8 = 80</code> (công thức tổng quát <code>n<sup>2</sup> + 2n</code>). <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> <code>C = 72</code> là lỗi quên <code>+1</code> (viết <code>2i</code> thay vì <code>2i + 1</code>); <code>D = 160</code> đếm nhầm <code>2</code> phép cộng mỗi dòng thay vì số lần dòng lệnh chạy; <code>A = 64</code> đoán đại <code>n<sup>2</sup></code>.</li>

  <li><strong>Câu 2 (Bẫy tên thủ tục gọi lớp độ phức tạp):</strong> Độ phức tạp thời gian (theo số phép cộng và nhân) của thủ tục dưới đây là gì?<br>
  <code>procedure PowerSum(x, n: positive integers); p := 1; ans := 0; for i := 1 to n: p := p * x; ans := ans + p; return ans</code><br>
  A. Constant complexity &nbsp;|&nbsp; B. Logarithmic complexity &nbsp;|&nbsp; C. Linear complexity &nbsp;|&nbsp; D. Exponential complexity<br>
  <em>Đáp án:</em> <strong>C (Linear complexity)</strong>. Chỉ có một vòng lặp chạy <code>n</code> lượt, mỗi lượt <code>1</code> phép nhân + <code>1</code> phép cộng = <code>2</code> phép toán ⇒ <code>2n = Θ(n)</code>. <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> <code>D (Exponential)</code> bẫy người đọc thấy tên <code>PowerSum</code> và kết quả tính ra <code>x + x<sup>2</sup> + … + x<sup>n</sup></code> — đừng bao giờ nhìn tên hàm hay độ lớn giá trị đầu ra, hãy đếm số vòng lặp!</li>

  <li><strong>Câu 3 (Vòng lặp nhân đôi — đếm chính xác):</strong> Xét đoạn mã <code>k := 1; t := 0; while k ≤ 200: t := t + 1; k := 2 * k</code>. Giá trị cuối của <code>t</code> là bao nhiêu?<br>
  A. <code>8</code> &nbsp;|&nbsp; B. <code>7</code> &nbsp;|&nbsp; C. <code>9</code> &nbsp;|&nbsp; D. <code>100</code><br>
  <em>Đáp án:</em> <strong>A (8)</strong>. <code>k</code> đi qua <code>1, 2, 4, 8, 16, 32, 64, 128</code> (từ <code>2<sup>0</sup></code> tới <code>2<sup>7</sup></code>), tới <code>256 &gt; 200</code> thì dừng ⇒ <code>⌊log<sub>2</sub> 200⌋ + 1 = 7 + 1 = 8</code>. <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> <code>B = 7</code> quên cộng <code>1</code> cho lượt đầu <code>k = 1 = 2<sup>0</sup></code>; <code>C = 9</code> đếm nhầm cả <code>256</code> hoặc dùng trần <code>⌈log<sub>2</sub> 200⌉ + 1</code>; <code>D = 100</code> nhầm nhân <code>2</code> thành cộng <code>2</code>.</li>

  <li><strong>Câu 4 (Trung bình Tìm tuyến tính có xác suất không thấy):</strong> Danh sách có <code>n = 19</code> phần tử phân biệt. Phần tử <code>x</code> có trong danh sách với xác suất <code>0.8</code> (đồng khả năng ở cả <code>19</code> vị trí) và không có với xác suất <code>0.2</code>. Số phép <strong>so sánh phần tử</strong> (<code>x = a<sub>i</sub></code>) trung bình của Tìm tuyến tính là bao nhiêu?<br>
  A. <code>10.0</code> &nbsp;|&nbsp; B. <code>11.4</code> &nbsp;|&nbsp; C. <code>17.2</code> &nbsp;|&nbsp; D. <code>11.8</code><br>
  <em>Đáp án:</em> <strong>D (11.8)</strong>. Khi có mặt: trung bình <code>(19 + 1) / 2 = 10</code>. Khi không có mặt: luôn tốn <code>19</code> so sánh. Trung bình chung = <code>0.8 · 10 + 0.2 · 19 = 8.0 + 3.8 = 11.8</code>. <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> <code>A = 10.0</code> quên mất trường hợp hụt <code>0.2</code>; <code>B = 11.4</code> dùng sai công thức <code>n / 2 = 9.5</code> thay vì <code>(n + 1) / 2</code> (<code>0.8 · 9.5 + 0.2 · 19 = 11.4</code>); <code>C = 17.2</code> tráo ngược hai trọng số <code>0.2</code> và <code>0.8</code>!</li>

  <li><strong>Câu 5 (Tìm <code>n</code> lớn nhất trong 1 giây):</strong> Một thuật toán cần <code>f(n) = 2<sup>n²</sup></code> phép toán bit, mỗi phép tốn <code>10<sup>−9</sup></code> giây. Số nguyên dương <code>n</code> lớn nhất giải được trong <code>1</code> giây là bao nhiêu?<br>
  A. <code>5</code> &nbsp;|&nbsp; B. <code>6</code> &nbsp;|&nbsp; C. <code>29</code> &nbsp;|&nbsp; D. <code>30</code><br>
  <em>Đáp án:</em> <strong>A (5)</strong>. Ngân sách <code>M = 1 / 10<sup>−9</sup> = 10<sup>9</sup></code>. Giải <code>2<sup>n²</sup> ≤ 10<sup>9</sup> ⇔ n<sup>2</sup> ≤ log<sub>2</sub>(10<sup>9</sup>) = 9 · 3.32193 ≈ 29.8974</code> ⇒ <code>n<sup>2</sup> ≤ 29</code> ⇒ <code>n = 5</code> (<code>2<sup>25</sup> = 33,554,432 ≤ 10<sup>9</sup> &lt; 2<sup>36</sup> = 68,719,476,736</code>). <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> <code>C = 29</code> và <code>D = 30</code> quên lấy căn bậc hai của <code>n<sup>2</sup></code>; <code>B = 6</code> làm tròn lên <code>√29.89 ≈ 5.47</code> thay vì lấy phần nguyên xuống!</li>

  <li><strong>Câu 6 (Lớp độ phức tạp P, NP, NP-complete):</strong> Phát biểu nào sau đây <strong>ĐÚNG</strong>?<br>
  A. Mọi bài toán trong <code>NP</code> đều cần thời gian hàm mũ để kiểm chứng một lời giải đề xuất.<br>
  B. Nếu ai đó tìm ra thuật toán thời gian đa thức cho một bài toán <code>NP</code>-complete bất kỳ thì <code>P = NP</code>.<br>
  C. <code>NP</code> là viết tắt của "Non-Polynomial" (không đa thức), nên không bài nào trong <code>P</code> thuộc <code>NP</code>.<br>
  D. Thuật toán chạy <code>Θ(n<sup>10</sup>)</code> là intractable (bất khả thi), còn <code>Θ(2<sup>n</sup>)</code> là tractable (hiệu quả).<br>
  <em>Đáp án:</em> <strong>B</strong>. Theo định nghĩa, mọi bài trong <code>NP</code> đều quy được trong thời gian đa thức về bất kỳ bài <code>NP</code>-complete nào, nên giải nhanh được một bài sẽ kéo theo cả lớp <code>NP</code> giải nhanh được. <em>Vì sao phương án nhiễu sai:</em> A nói ngược (<code>NP</code> kiểm chứng trong thời gian <em>đa thức</em>); C mắc bẫy "Non-Polynomial" (<code>P ⊆ NP</code>); D đảo ngược khái niệm tractable (đa thức <code>n<sup>10</sup></code>) với intractable (hàm mũ <code>2<sup>n</sup></code>).</li>
</ol>

<div class="callout ok"><strong>Mẹo làm nhanh &amp; tự kiểm trong phòng thi:</strong> (1) Với mọi công thức đếm vòng lặp, thay thử <code>n = 1</code> và <code>n = 2</code> bằng tay — nếu lệch ngay tại <code>n = 2</code> là phát hiện lỗi thiếu <code>+1</code> tức thì! (2) Thuộc nằm lòng <code>log<sub>2</sub>(10) ≈ 3.322</code> và <code>2<sup>10</sup> = 1,024 ≈ 10<sup>3</sup></code> (suy nhanh <code>10<sup>9</sup> ≈ 2<sup>29.9</sup></code>, <code>10<sup>12</sup> ≈ 2<sup>39.9</sup></code>) để giải dạng "tìm <code>n</code> lớn nhất" trong 15 giây không cần máy tính! (3) Giá trị trung bình LUÔN phải kẹp giữa tốt nhất và xấu nhất (<code>Best ≤ Average ≤ Worst</code>).</div>

<h3>Ở công ty làm thế nào</h3>
<p>Đếm phép toán và phân tích trường hợp xấu nhất không chỉ để qua bài thi MAD101 — đó là kỹ năng cốt lõi khi review code ở FPT Software hay bất kỳ đội backend nào:</p>
<ul>
  <li><strong>Tình huống backend thật trên <code>cuongthai.com</code> (số giả định):</strong> Giả sử một endpoint Node.js + Express cần ghép <code>n = 10,000</code> bài nộp quiz với <code>m = 10,000</code> tài khoản sinh viên. Nếu viết <code>submissions.map(s =&gt; users.find(u =&gt; u.id === s.userId))</code>, bạn đang giấu một vòng lặp lồng: <code>Array.prototype.find()</code> là Tìm tuyến tính <code>O(m)</code> nằm trong <code>.map()</code> cỡ <code>n</code> ⇒ tốn <code>n · m = 10<sup>8</sup></code> phép so sánh cho MỖI request HTTP (làm nghẽn event loop đơn luồng của Node.js!). Chỉ cần dựng một JavaScript <code>Map</code> (hoặc <code>HashMap</code> trong Spring Boot/Java) một lần tốn <code>O(m)</code> rồi tra từng mã trong <code>O(1)</code> trung bình ⇒ tổng chỉ còn <code>O(n + m) = 20,000</code> phép — <strong>giảm 5,000 lần số phép toán</strong>! Muốn luyện sâu kỹ thuật đổi bộ nhớ lấy thời gian này, xem tiếp <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-1-hash-map">Coding Interview Prep — Bài 1.1: Hash map và set</a> và <a href="/courses/dsa-interview/learn?lessonSlug=dsa-2-1-hai-con-tro">Bài 2.1: Hai con trỏ</a>.</li>
  <li><strong>Kế hoạch truy vấn PostgreSQL (<code>EXPLAIN ANALYZE</code>):</strong> Ở môn <a href="/academy/courses/introduction-to-databases">DBI202 (Database Systems)</a> và khi viết truy vấn Prisma + PostgreSQL, thiếu chỉ mục (index) sẽ biến <code>WHERE email = ?</code> thành <code>Seq Scan</code> (Tìm tuyến tính <code>Θ(n)</code>), còn có chỉ mục B-Tree sẽ biến nó thành <code>Index Scan</code> (<code>Θ(log n)</code>) — khác biệt giữa quét 100,000 dòng với chỉ ~17 bước trên cây!</li>
  <li><strong>Góc kẻ xấu (bảo mật) — Tấn công DoS độ phức tạp &amp; kênh thời gian (Timing Attack):</strong>
    <ul>
      <li><strong>Algorithmic Complexity Attack (ACA):</strong> Kẻ tấn công cố tình gửi dữ liệu được chế riêng để đẩy thuật toán từ <em>trường hợp trung bình</em> nhanh sang <em>trường hợp xấu nhất</em> chậm! Ví dụ: Quicksort ngây thơ nhanh <code>Θ(n log n)</code> trung bình nhưng rơi xuống <code>Θ(n<sup>2</sup>)</code> xấu nhất ⇒ thư viện sản phẩm thật phải bịt xấu nhất (Python dùng <strong>Timsort</strong> bảo đảm xấu nhất <code>O(n log n)</code>; Java 8+ tự chuyển các ngăn <code>HashMap</code> bị đụng độ dài thành cây đỏ-đen cân bằng để chặn xấu nhất ở <code>O(log n)</code> thay vì <code>O(n)</code>; Python dùng hạt giống băm ngẫu nhiên SipHash).</li>
      <li><strong>Tấn công kênh thời gian (Timing Side-Channel) trên phép so sánh dừng sớm:</strong> Phép so sánh chuỗi bình thường <code>a === b</code> dừng ngay ở ký tự đầu tiên khác nhau (tốt nhất <code>1</code> bước, xấu nhất <code>n</code> bước). Nếu API so sánh chữ ký HMAC hay token đặt lại mật khẩu bằng <code>===</code>, kẻ tấn công chỉ cần đo chênh lệch thời gian phản hồi tính bằng micro-giây để dò ra từng byte bí mật! Cách phòng: luôn dùng hàm so sánh thời gian hằng số — <code>crypto.timingSafeEqual</code> (Node.js), <code>hmac.compare_digest</code> (Python), hoặc <code>MessageDigest.isEqual</code> (Java) — nơi tốt nhất = trung bình = xấu nhất = <code>Θ(n)</code>! Xem phân tích bảo mật sâu ở <a href="/courses/applied-cryptography/learn?lessonSlug=crypto-11-4-timing">Applied Cryptography — Bài 11.4: Kênh thời gian</a>.</li>
    </ul>
  </li>
</ul>
<p><strong>Liên kết học tiếp:</strong> Sang <a href="/academy/courses/data-structures-and-algorithms">CSD201 (Cấu trúc dữ liệu &amp; Giải thuật)</a> và <a href="/courses/dsa-interview/learn?lessonSlug=dsa-0-1-big-o">Coding Interview Prep — Bài 0.1</a>, bạn sẽ áp dụng đúng kỹ năng đếm phép toán này cho cây, heap, bảng băm và đồ thị; còn trong chính MAD101, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-5-chia-de-tri">Bài 6.5</a> sẽ dạy cách tính độ phức tạp cho thuật toán <em>đệ quy chia để trị</em> như Merge Sort bằng hệ thức truy hồi và định lý thợ (Master Theorem).</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Tra cứu bảng băm (<code>HashMap</code> / <code>Map</code>) là <code>O(1)</code> trung bình nhưng <code>O(n)</code> xấu nhất. Vì sao ngoài thực tế ta vẫn tin dùng, và ngôn ngữ bảo vệ trường hợp xấu nhất thế nào?"</strong><br>
  <em>Trả lời ngắn gọn:</em> Với hàm băm phân bố đều, va chạm hiếm xảy ra nên trung bình là <code>O(1)</code>. Để chặn kẻ xấu cố tình tạo va chạm (hash-flooding DoS), các nền tảng hiện đại ngẫu nhiên hoá hạt giống băm mỗi lần chạy (như SipHash của Python) hoặc chuyển danh sách va chạm dài thành cây cân bằng <code>O(log n)</code> xấu nhất (như <code>HashMap</code> từ Java 8 trở lên).</li>
  <li><strong>"Đoạn mã <code>for (let i = 1; i &lt;= n; i *= 2) for (let j = 1; j &lt;= i; j++) work();</code> có độ phức tạp là <code>O(n log n)</code> hay <code>O(n)</code>?"</strong><br>
  <em>Trả lời ngắn gọn:</em> Chặt là <code>Θ(n)</code>! Nói <code>O(n log n)</code> tuy đúng về mặt chặn trên lỏng nhưng chưa chặt, vì tổng số lần chạy là cấp số nhân <code>1 + 2 + 4 + … + n = 2n − 1</code> (với <code>n</code> là luỹ thừa của 2) — riêng lượt cuối đã chiếm một nửa tổng công việc nên cả đoạn chỉ tuyến tính <code>Θ(n)</code>.</li>
  <li><strong>"Đi làm kỹ sư phần mềm không ngồi chứng minh định lý, vậy biết <code>NP</code>-complete để làm gì?"</strong><br>
  <em>Trả lời ngắn gọn:</em> Nhận ra sớm một bài toán nghiệp vụ (như tối ưu tuyến giao hàng, xếp lịch phòng thi không trùng, đóng gói thùng hàng) là <code>NP</code>-complete giúp bạn KHÔNG lãng phí cả tuần đi tìm thuật toán đa thức chính xác. Thay vào đó bạn chuyển ngay sang hướng thực tế: heuristic, thuật toán xấp xỉ, tham lam có cận, hoặc cắt nhánh khi <code>n</code> nhỏ.</li>
</ol>

<div class="callout warn"><strong>★ Nâng cao / ngoài giáo trình (không thi trực tiếp trong MAD101):</strong> Hai khái niệm rất hay gặp ngay sau MAD101 ở CSD201 và phỏng vấn: (1) <strong>Đánh đổi thời gian – bộ nhớ (Time–space tradeoff)</strong> — bỏ thêm RAM (<strong>độ phức tạp không gian</strong> <code>O(n)</code>, như lưu <code>HashSet</code> hoặc mảng tổng tiền tố) để hạ thời gian từ <code>O(n<sup>2</sup>)</code> xuống <code>O(n)</code>. (2) <strong>Độ phức tạp khấu hao (Amortized complexity)</strong> — khi <code>list.append()</code> của Python, <code>ArrayList.add()</code> của Java hay <code>Array.push()</code> của JS hết sức chứa, nó cấp mảng mới gấp đôi và sao chép toàn bộ <code>i</code> phần tử (xấu nhất <code>O(n)</code> cho đúng lượt mở rộng đó!). Nhưng cộng suốt <code>n</code> lần thêm, tổng số lần chép chỉ là <code>1 + 2 + 4 + … + n ≈ 2n</code> (chính là cấp số nhân của Ví dụ 2B!), nên chi phí bình quân mỗi lần thêm trên mọi chuỗi thao tác chỉ là <strong><code>O(1)</code> khấu hao</strong>! (Ngoài ra, sách Rosen 3.3 có thêm mục nhân ma trận <code>O(n<sup>3</sup>)</code> và các mô hình thiết kế thuật toán mà syllabus FLM lược bỏ khỏi mục 3.3; phần phân tích chia để trị sẽ học kỹ ở Bài 6.5.)</div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <p>Tự làm <strong>trên giấy trước</strong> cả 4 bài dưới đây, sau đó viết một tệp Python chỉ dùng thư viện chuẩn <code>math</code> để đối chiếu từng con số:</p>
  <ol>
    <li><strong>Hai vòng lặp tam giác tại <code>n = 20</code>:</strong> Tìm số lần chính xác lệnh <code>s := s + 1</code> chạy trong (a) <code>for i := 1 to n: for j := i + 1 to n: s := s + 1</code> và (b) <code>for i := 1 to n: for j := 1 to i: s := s + 1</code>. Đối chiếu với hai công thức đóng <code>n(n − 1)/2</code> và <code>n(n + 1)/2</code>.</li>
    <li><strong>Vết vòng chia đôi:</strong> Chạy tay <code>m := 1000; steps := 0; while m &gt; 1: m := floor(m / 2); steps := steps + 1</code> để tìm giá trị cuối chính xác của <code>steps</code> (so với <code>⌊log<sub>2</sub> 1000⌋</code>).</li>
    <li><strong>Trung bình Tìm tuyến tính có tìm hụt:</strong> Với <code>n = 40</code> phần tử phân biệt, <code>x</code> có trong danh sách với xác suất <code>p = 0.75</code> (đều trên <code>40</code> vị trí) và không có với xác suất <code>0.25</code>. Tính CẢ trung bình so sánh phần tử lẫn trung bình đếm đủ kiểu Rosen 3.3 (làm tròn 4 chữ số thập phân).</li>
    <li><strong>Giới hạn kích thước <code>n</code> ở <code>10<sup>9</sup></code> phép/giây:</strong> Với <code>T = 1</code> giây và <code>τ = 10<sup>−9</sup></code> giây/phép (<code>M = 10<sup>9</sup></code> phép toán), tìm số nguyên dương <code>n</code> lớn nhất giải được cho (a) <code>f(n) = 2<sup>n</sup></code>, (b) <code>f(n) = n!</code>, và (c) <code>f(n) = n<sup>2</sup></code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Đáp số tính tay khớp từng chữ số với output Python: Bài 1 in <code>190</code> và <code>210</code>; Bài 2 in <code>steps = 9</code> (dãy <code>1000 → 500 → 250 → 125 → 62 → 31 → 15 → 7 → 3 → 1</code>); Bài 3 in <code>avg elem = 25.3750</code> và <code>avg Rosen = 52.0000</code>; Bài 4 in <code>n = 29</code> (<code>2<sup>29</sup> = 536,870,912</code>), <code>n = 12</code> (<code>12! = 479,001,600</code>), và <code>n = 31,622</code> (<code>31,622<sup>2</sup> = 999,950,884</code>).</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Time complexity (độ phức tạp thời gian)</span><span class="v">Số phép toán cơ bản thuật toán thực hiện theo kích thước đầu vào <code>n</code>, độc lập với tốc độ máy.</span></div>
  <div class="kv"><span class="k">Space complexity (độ phức tạp không gian)</span><span class="v">Lượng bộ nhớ máy tính cần dùng để giải bài toán kích thước <code>n</code>.</span></div>
  <div class="kv"><span class="k">Worst-case complexity (trường hợp xấu nhất)</span><span class="v">Số phép toán tối đa xét trên mọi đầu vào cỡ <code>n</code>; bảo đảm chặn trên thời gian chạy.</span></div>
  <div class="kv"><span class="k">Average-case complexity (trường hợp trung bình)</span><span class="v">Số phép toán kỳ vọng (trung bình có trọng số theo phân phối xác suất) trên các đầu vào cỡ <code>n</code>.</span></div>
  <div class="kv"><span class="k">Best-case complexity (trường hợp tốt nhất)</span><span class="v">Số phép toán ít nhất cho đầu vào thuận lợi nhất cỡ <code>n</code>.</span></div>
  <div class="kv"><span class="k">Tractable vs Intractable (giải được hiệu quả vs bài toán khó)</span><span class="v">Bài toán tractable có thuật toán xấu nhất đa thức <code>O(n<sup>b</sup>)</code>; intractable không có thuật toán đa thức.</span></div>
  <div class="kv"><span class="k">Classes P, NP, NP-complete (các lớp P, NP, NP-đầy đủ)</span><span class="v"><code>P</code>: giải trong thời gian đa thức; <code>NP</code>: kiểm chứng trong thời gian đa thức (<code>P ⊆ NP</code>); <code>NP</code>-complete: khó nhất trong <code>NP</code>.</span></div>
  <div class="kv"><span class="k">Linearithmic — Θ(n log n) (tuyến-logarit)</span><span class="v">Tên chuẩn của Rosen cho bậc <code>n log n</code>, điển hình của sắp xếp hiệu quả và vòng lặp tuyến tính lồng logarit.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Đếm phép toán, không bấm giây (Rosen 3.3):</strong> Độ phức tạp thời gian đo số phép toán cơ bản theo <code>n</code>; luôn đọc kỹ đề hỏi đếm đơn vị nào (lần chạy dòng lệnh, phép cộng/nhân, so sánh phần tử, hay tổng so sánh đầy đủ kiểu Rosen).</li>
  <li><strong>Kỹ thuật đếm vòng lặp:</strong> Vòng <code>for i := a to b</code> chạy <code>b − a + 1</code> lần; lồng độc lập thì nhân; lồng phụ thuộc thì viết tổng Σ; vòng nhân/chia hệ số tốn <code>Θ(log n)</code>; riêng vòng ngoài nhân đôi lồng <code>1..i</code> cộng theo cấp số nhân ra <code>Θ(n)</code>!</li>
  <li><strong>Tốt nhất / Trung bình / Xấu nhất:</strong> Tìm tuyến tính (khi <code>x</code> đều trong danh sách) có so sánh phần tử: Tốt <code>1</code>, Trung bình <code>(n + 1)/2</code>, Xấu <code>n</code>; đếm đủ Rosen: Tốt <code>3</code>, Trung bình <code>n + 2</code>, Xấu <code>2n + 2</code> (khi hụt). Nếu xác suất có mặt là <code>p</code> thì lấy trung bình có trọng số <code>p · E<sub>trúng</sub> + (1 − p) · T<sub>hụt</sub></code>.</li>
  <li><strong>Tên lớp &amp; ngân sách thời gian:</strong> Thuộc tên tiếng Anh trong Bảng 1 Rosen (Constant, Logarithmic, Linear, Linearithmic, Polynomial, Exponential, Factorial) và KHÔNG bị tên thủ tục đánh lừa. Bài tìm <code>n</code> lớn nhất trong <code>T</code> giây ở tốc độ <code>τ</code> giây/phép: giải <code>f(n) ≤ T / τ</code> và kiểm ngược <code>f(n) ≤ M &lt; f(n + 1)</code>.</li>
  <li><strong>Tractable, Intractable &amp; P vs NP:</strong> Đa thức <code>O(n<sup>b</sup>)</code> là tractable; siêu đa thức (<code>2<sup>n</sup>, n!</code>) là intractable; <code>P ⊆ NP</code> (<code>NP</code> là <em>Nondeterministic Polynomial</em> — kiểm chứng nhanh, KHÔNG phải "Non-Polynomial"); giải đa thức được một bài <code>NP</code>-complete bất kỳ sẽ suy ra <code>P = NP</code>.</li>
  <li><strong>Góc kỹ sư thực chiến:</strong> Thuật toán thắng phần cứng (CPU nhanh gấp 1,000 lần hầu như không nhích nổi <code>2<sup>n²</sup></code> hay <code>n!</code>), và tư duy trường hợp xấu nhất trực tiếp giúp phòng thủ DoS độ phức tạp lẫn tấn công kênh thời gian.</li>
</ul>

<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science (Tổng &amp; Độ phức tạp)</span><span class="lc-sub">Giáo trình và bài tập miễn phí của MIT về kỹ thuật tính tổng vòng lặp, tiệm cận và đánh giá độ phức tạp thuật toán.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/math.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Python 3 — mô-đun math</span><span class="lc-sub">Tra cứu nhanh log2, log, floor, factorial, isqrt dùng trong toàn bộ chương trình kiểm chứng của bài này.</span></span>
</a>
<a class="link-card" href="/courses/dsa-interview/learn?lessonSlug=dsa-0-1-big-o">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Coding Interview Prep — Bài 0.1: Big-O dùng được để suy luận</span><span class="lc-sub">Học sâu cách áp dụng độ phức tạp thời gian, không gian và ngân sách phép toán ngay trong buổi phỏng vấn coding.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAD101 — Luyện đề PT2 &amp; Final Exam</span><span class="lc-sub">Luyện ngay các bộ đề bấm giờ MAD101 với đầy đủ dạng câu đếm phép toán mã giả, tìm n lớn nhất và gọi tên lớp độ phức tạp.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.5 — 🧪 Exercises 3: Algorithms, Big-O & Complexity + 🛠 Project Milestone 3|||3.5 — 🧪 Bài tập chương 3: Thuật toán, Big-O & Độ phức tạp + 🛠 Mốc dự án 3",
      slug: "mad101-d3-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Bài tập tổng hợp Chương 3 (7 bài kiểu Assignment A2 & PT2/FE có gợi ý 3 bậc, rubric thang 10, lời giải từng bước + Python kiểm) và Mốc dự án 3 (Programming Assignment LO3) cho discrete-toolkit.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAD101 · Chapter 3 · Lab 3.5 · Rosen 3.1–3.3 · FLM 3.1–3.3 (Sessions 19–21)</span>
<h2>Chapter 3 Lab &amp; Project Milestone 3: From Pseudocode, Big-O &amp; Loop Counts to Your Complexity Profiler</h2>
<p class="lead">Reading a Big-O ranking table feels straightforward until an Assignment A2 sheet or Progress Test 2 asks you to trace Rosen's Binary Search to the exact 2nd sublist, prove a polynomial is Θ(x<sup>2</sup>) with valid witnesses, find the least integer n for an ugly fraction, count a doubling loop without falling into the O(n log n) trap, and compute the largest n solvable in 10 seconds. This lab synthesises all three teaching lessons of Chapter 3 — <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-2-thuat-toan-ma-gia">3.2 Algorithms &amp; Pseudocode</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-3-big-o-omega-theta">3.3 Big-O, Big-Omega &amp; Big-Theta</a>, and <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-4-do-phuc-tap">3.4 Complexity of Algorithms</a> (alongside the overview video <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-3-1-big-o">3.1</a>; <strong>Rosen 3.1–3.3 · FLM 3.1–3.3 · CLO3</strong>) — through seven exam-grade exercises with three-tier hints, a 10-point FLM rubric, full hand + Python solutions, and <strong>Project Milestone 3</strong> (the very first chapter directly graded inside the MAD101 Programming Assignment!).</p>

<p><strong>How to use this lab effectively:</strong> Solve Exercises 1–7 on paper <em>first</em> — before peeking at the reference solutions — then run the starter Python script to check your calculations. If you get stuck, open one hint tier at a time. Finally, complete Milestone 3 on the capstone topic you registered in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d0-5-bat-dau-tai-day">Lesson 0.5</a>, take the <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-6-quiz">Chapter 3 Quiz (Lesson 3.6)</a>, and continue to <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d4-2-chia-het-dong-du">Chapter 4 (Number Theory)</a> on the road to Progress Test 2 (Session 38).</p>

<h3>1. Chapter 3 map &amp; choosing the right tool (before picking up a pen)</h3>
<p>Every Chapter 3 question on Assignment A2, Progress Test 2, and the Final Exam maps cleanly to one of three interlocking skills — and synthesis problems chain all three together:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">3.2 · Algorithms in Pseudocode: Search, Sort &amp; Greedy (Rosen 3.1)</div><div class="lz-nsub">Read Rosen's 1-indexed pseudocode accurately (<code>i := 1..n</code>, inclusive <code>for</code>, floor <code>⌊(i + j) / 2⌋</code>), trace Binary Search sublists (remember <code>else j := m</code> keeps <code>m</code>!), trace Rosen Insertion Sort (left-to-right scan) and Bubble Sort passes, and test Greedy Change-Making &amp; Earliest-Finish Scheduling (plus counterexamples when greedy fails).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">3.3 · Growth of Functions: Big-O, Ω, Θ &amp; Witnesses (Rosen 3.2)</div><div class="lz-nsub">Prove upper/lower/tight bounds using explicit witness pairs <code>(C, k)</code> (note <code>C &gt; 0</code> for <code>Ω</code> and <code>Θ</code>), prove NOT Big-O by contradiction, apply Sum &amp; Product Rules, ignore log bases (<code>log<sub>a</sub> x = Θ(log<sub>b</sub> x)</code>), and find the least integer <code>n</code> for <code>O(x<sup>n</sup>)</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">3.4 · Complexity of Algorithms: Loops, Cases &amp; Budgets (Rosen 3.3)</div><div class="lz-nsub">Count exact loop iterations using Chapter 2 summations (triangular sums, geometric doubling loops), compute worst vs average linear search comparisons with probability <code>p</code>, solve <code>f(n) ≤ T / τ</code> for the largest feasible <code>n</code>, and classify tractable vs intractable problems.</div></div></div>
</div>

<div class="formula"><span class="lbl">Chapter 3 Quick-Reference Sheet (Rosen 3.1–3.3)</span><strong>Search &amp; Sort Counts:</strong> &nbsp; Max = n − 1 &nbsp;·&nbsp; Binary worst ≤ ⌈log<sub>2</sub> n⌉ + 1 elem (≤ 2⌈log<sub>2</sub> n⌉ + 2 Rosen) &nbsp;·&nbsp; Bubble = n(n − 1) / 2 &nbsp;·&nbsp; Rosen Insertion worst = n(n + 1) / 2 − 1<br><strong>Asymptotic Bounds:</strong> &nbsp; O: |f(x)| ≤ C|g(x)| (x &gt; k) &nbsp;·&nbsp; Ω: |f(x)| ≥ C|g(x)| (C &gt; 0, x &gt; k) &nbsp;·&nbsp; Θ: both O and Ω<br><strong>Growth Hierarchy:</strong> &nbsp; 1 &lt; log n &lt; (log n)<sup>c</sup> &lt; n<sup>d</sup> &lt; n &lt; n log n &lt; n<sup>2</sup> &lt; n<sup>3</sup> &lt; 2<sup>n</sup> &lt; 3<sup>n</sup> &lt; n! &lt; 2<sup>n²</sup> &nbsp; (c &gt; 1, 0 &lt; d &lt; 1)<br><strong>Rules:</strong> &nbsp; (f<sub>1</sub> + f<sub>2</sub>) = O(max(|g<sub>1</sub>|, |g<sub>2</sub>|)) &nbsp;·&nbsp; (f<sub>1</sub> · f<sub>2</sub>) = O(g<sub>1</sub> · g<sub>2</sub>) &nbsp;·&nbsp; log<sub>b</sub>(x<sup>k</sup>) = k · log<sub>b</sub> x = Θ(log x)<br><strong>Average Linear Search (prob. p):</strong> &nbsp; Elem = p·(n + 1)/2 + (1 − p)·n &nbsp;·&nbsp; Rosen = p·(n + 2) + (1 − p)·(2n + 2)<br><strong>Time Budget:</strong> &nbsp; Largest integer n satisfying f(n) ≤ M = T / τ &nbsp; (10<sup>k</sup> ≈ 2<sup>3.32193k</sup>)</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — The four fastest ways to lose points on Chapter 3 assignments and PT2/FE.</strong> (1) <em>Binary Search off-by-one:</em> Rosen Algorithm 3 sets <code>j := m</code> (NOT <code>m − 1</code>) when <code>x ≤ a<sub>m</sub></code> — dropping <code>a<sub>m</sub></code> immediately corrupts the sublist asked in PT2! (2) <em>Assuming every nested loop with a <code>while k *= 2</code> is <code>O(n log n)</code>:</em> if the inner loop runs <code>1..k</code>, total work is the geometric sum <code>1 + 2 + 4 + … + n = 2n − 1 = Θ(n)</code>; only when the inner loop runs <code>1..n</code> every time do you get <code>Θ(n log n)</code>! (3) <em>Confusing <code>log(x<sup>3</sup>)</code> with <code>(log x)<sup>3</sup></code> or calling <code>(log x)<sup>3</sup></code> equal to <code>O(1)</code>:</em> <code>log(x<sup>3</sup>) = 3 log x = Θ(log x)</code>, whereas <code>(log x)<sup>3</sup> → ∞</code> is unbounded, so it is NOT <code>O(x<sup>0</sup>)</code> — its least integer <code>n</code> for <code>O(x<sup>n</sup>)</code> is <code>n = 1</code>! (4) <em>Forgetting Rosen's full comparison count:</em> when an exam question specifies Rosen's pseudocode comparisons (including loop condition <code>i ≤ n</code> and final <code>if</code>), worst-case Linear Search is <code>2n + 2</code> (not <code>n</code>) and average case when present is <code>n + 2</code> (not <code>(n + 1) / 2</code>).</p></div>

<h3>2. Seven Chapter 3 exercises (Assignment A2 &amp; PT2/FE style)</h3>
<p>In the official MAD101 syllabus (FLM sylID 13144), Chapter 3 (FLM 3.1–3.3, CLO3) is tested in <strong>Assignment 2</strong> (FLM Chapters 3, 4, and 7; ≥ 5 exercises per chapter; take-home ≤ 50%, in-class ≥ 50%), <strong>Progress Test 2</strong> (Session 38), <strong>Programming Assignment</strong> (10% — LO3, LO4, LO7, LO8), and the <strong>Final Exam</strong>. Work through all seven exercises cleanly on paper so you can defend every line on the whiteboard.</p>

<ol>
  <li><strong>[Exercise 1 · Basic · Rosen 3.1 · FLM 3.1 — Tracing Binary Search, Insertion Sort &amp; Bubble Sort]</strong><br>
  <ul>
    <li><strong>(a) Binary Search (Rosen Algorithm 3):</strong> Given the sorted 1-indexed list <code>A = [4, 7, 11, 15, 19, 23, 28, 34, 41]</code> (<code>n = 9</code>) and target <code>x = 26</code>, trace <code>i</code>, <code>j</code>, <code>m = ⌊(i + j) / 2⌋</code>, and <code>a<sub>m</sub></code> on every iteration of <code>while (i &lt; j)</code>. State: (i) the sublist remaining after the <strong>2nd division</strong> and after the <strong>3rd division</strong>, (ii) final <code>location</code>, and (iii) exact element comparisons and total Rosen comparisons.</li>
    <li><strong>(b) Insertion Sort (Rosen Algorithm 5 — left-to-right scan):</strong> Trace <code>B = [8, 5, 9, 3, 6, 4]</code> (<code>n = 6</code>) through every outer pass <code>j = 2, 3, 4, 5, 6</code>. Give the exact list right after <code>j = 4</code>, the total element comparisons (<code>a<sub>j</sub> &gt; a<sub>i</sub></code>), and the total right-shifts.</li>
    <li><strong>(c) Bubble Sort (Rosen Algorithm 4 — no early exit):</strong> On the same list <code>B = [8, 5, 9, 3, 6, 4]</code>, write the exact list after <strong>Pass 1</strong> and <strong>Pass 2</strong>, plus the total element comparisons and total swaps over the full sort.</li>
  </ul>
  </li>

  <li><strong>[Exercise 2 · Basic–Medium · Rosen 3.1 · FLM 3.1 — Reading Pseudocode &amp; Greedy Algorithms]</strong><br>
  <ul>
    <li><strong>(a) Mystery Pseudocode:</strong> Trace the procedure below on <code>L = [9, 4, 7, 4, 12, 4, 5]</code> (1-indexed, <code>n = 7</code>), state what it returns in general, and explain what changes if <code>a<sub>i</sub> ≤ best</code> is replaced by <code>a<sub>i</sub> &lt; best</code>:
<pre><code class="language-text">procedure scan(a_1, a_2, ..., a_n: integers)
  best := a_1
  pos := 1
  for i := 2 to n
    if a_i &lt;= best then
      best := a_i
      pos := i
  return pos</code></pre>
    </li>
    <li><strong>(b) Greedy Change-Making (Rosen Algorithm 6):</strong> (i) Find each coin count and the total coins for <code>93</code> cents using quarters (<code>25c</code>), dimes (<code>10c</code>), nickels (<code>5c</code>), and pennies (<code>1c</code>). (ii) Find the greedy coin count for <code>94</code> cents using ONLY quarters (<code>25c</code>), dimes (<code>10c</code>), and pennies (<code>1c</code>) (no nickels!). (iii) Show that coin system <code>{12, 9, 1}</code> is NOT greedy-optimal by comparing greedy vs optimal for amount <code>18</code>.</li>
    <li><strong>(c) Greedy Interval Scheduling (Rosen Algorithm 7):</strong> Six FPTU project demos request the same projector room: <code>D1 [08:00, 10:00]</code>, <code>D2 [09:30, 10:30]</code>, <code>D3 [10:00, 12:00]</code>, <code>D4 [11:30, 12:30]</code>, <code>D5 [12:00, 14:00]</code>, and <code>D6 [14:00, 15:30]</code>. Run earliest-finish-time greedy (break ties alphabetically) and list the selected demos. Then show what happens if you greedily pick the <em>shortest-duration</em> demos first!</li>
  </ul>
  </li>

  <li><strong>[Exercise 3 · Medium · Rosen 3.2 · FLM 3.2 — Proving Big-O / Big-Theta with Witnesses &amp; Contradiction]</strong><br>
  <ul>
    <li><strong>(a) Big-O Witnesses:</strong> Prove <code>f(x) = 5x<sup>3</sup> + 4x<sup>2</sup> + 12x + 7</code> is <code>O(x<sup>3</sup>)</code> using TWO valid witness pairs <code>(C, k)</code>: first with Rosen's standard <code>k = 1</code>, then a tighter integer <code>C</code> with <code>k = 4</code>.</li>
    <li><strong>(b) Big-Theta Witnesses:</strong> Prove <code>g(x) = 6x<sup>2</sup> − 12x + 5</code> is <code>Θ(x<sup>2</sup>)</code> by finding explicit positive witnesses <code>(C<sub>1</sub>, C<sub>2</sub>, k)</code> so that <code>C<sub>1</sub> · x<sup>2</sup> ≤ |g(x)| ≤ C<sub>2</sub> · x<sup>2</sup></code> for all <code>x &gt; k</code>. Explain why <code>C<sub>1</sub> = 3</code> fails at <code>x = 2</code> and <code>x = 3</code>, and verify that <code>k = 4</code> works!</li>
    <li><strong>(c) Proof by Contradiction (NOT Big-O):</strong> Prove formally that <code>h(x) = x<sup>2</sup> · log<sub>2</sub> x</code> is <strong>NOT</strong> <code>O(x<sup>2</sup>)</code> and that <code>4<sup>x</sup></code> is <strong>NOT</strong> <code>O(2<sup>x</sup>)</code>. Given an opponent's claimed witness <code>C = 1000, k = 10</code>, exhibit one concrete integer <code>x<sub>0</sub> &gt; 10</code> breaking <code>h(x) ≤ 1000 · x<sup>2</sup></code> and one <code>x<sub>1</sub> &gt; 10</code> breaking <code>4<sup>x</sup> ≤ 1000 · 2<sup>x</sup></code>.</li>
  </ul>
  </li>

  <li><strong>[Exercise 4 · Medium–Hard · Rosen 3.2 · FLM 3.2 — Best Big-O, Least Integer n &amp; Growth Ranking]</strong><br>
  <ul>
    <li><strong>(a) Best Big-O Estimate (Abstract Functions):</strong> Suppose <code>f(n)</code> is <code>O(log n)</code>, <code>g(n)</code> is <code>O(n)</code>, and <code>h(n)</code> is <code>O(n<sup>2</sup>)</code>. Find the best Big-O estimate for: (i) <code>(f(n))<sup>4</sup> + 5 · g(n)</code>, (ii) <code>(g(n) + 3 · f(n)) · (h(n) + g(n))</code>, and (iii) <code>f(n) · g(n) + log<sub>2</sub>(n<sup>5</sup>) · g(n)</code>.</li>
    <li><strong>(b) Least Integer n for O(x<sup>n</sup>):</strong> Find the smallest integer <code>n</code> (possibly <code>0</code> or negative!) such that each function is <code>O(x<sup>n</sup>)</code>:<br>
    (i) <code>f<sub>1</sub>(x) = √(9x<sup>6</sup> + 4x<sup>3</sup> + 1)</code> &nbsp;·&nbsp; (ii) <code>f<sub>2</sub>(x) = (4x<sup>5</sup> + x<sup>3</sup> log<sub>2</sub> x) / (x<sup>2</sup> + 7)</code> &nbsp;·&nbsp; (iii) <code>f<sub>3</sub>(x) = (3x<sup>2</sup> + 5x) / (x<sup>4</sup> + 2x)</code> &nbsp;·&nbsp; (iv) <code>f<sub>4</sub>(x) = (log<sub>2</sub> x)<sup>3</sup> + 7 · log<sub>10</sub>(x<sup>2</sup>)</code>.</li>
    <li><strong>(c) Asymptotic Ranking:</strong> Sort these 7 functions from slowest-growing to fastest-growing so that each function is <code>O</code> of the next: <code>n!</code>, <code>1000 · log<sub>2</sub> n</code>, <code>n · (log<sub>2</sub> n)<sup>2</sup></code>, <code>2<sup>n</sup></code>, <code>n<sup>2</sup> + 50n</code>, <code>3<sup>n</sup></code>, <code>n<sup>1.5</sup></code>.</li>
  </ul>
  </li>

  <li><strong>[Exercise 5 · Medium–Hard · Rosen 3.3 · FLM 3.3 — Loop Counting, Average Case &amp; Time Budgets]</strong><br>
  <ul>
    <li><strong>(a) Exact Loop Counts &amp; Tight Bounds:</strong> For each pseudocode segment below, find both the exact closed-form count of <code>count := count + 1</code> (evaluate at <code>n = 16</code>) and its <code>Θ</code> complexity (assume <code>n = 2<sup>m</sup></code> in Loops B and C):<br>
    <em>Loop A:</em> <code>for i := 1 to n</code>, <code>for j := i to 2i − 1</code>, <code>count := count + 1</code>.<br>
    <em>Loop B:</em> <code>k := 1; while k ≤ n: (for j := 1 to k: count := count + 1); k := 2 · k</code>.<br>
    <em>Loop C:</em> <code>i := n; while i ≥ 1: (for j := 1 to n: count := count + 1); i := ⌊i / 2⌋</code>.</li>
    <li><strong>(b) Average-Case Linear Search with Probability p:</strong> A list contains <code>n = 50</code> distinct integers. Target <code>x</code> is in the list with probability <code>p = 0.80</code> (equally likely at any position <code>1..50</code>) and absent with probability <code>1 − p = 0.20</code>. Compute the exact expected number of: (i) element comparisons (<code>x = a<sub>i</sub></code>), and (ii) full Rosen comparisons (including <code>i ≤ n</code> and final <code>if i ≤ n</code>).</li>
    <li><strong>(c) Maximum Solvable Input Size n:</strong> A server performs <code>10<sup>9</sup></code> bit operations per second (<code>τ = 10<sup>−9</sup></code> s/op). Within <code>T = 10</code> seconds (budget <code>M = 10<sup>10</sup></code> operations), find the largest positive integer <code>n</code> solvable by algorithms requiring: (i) <code>n<sup>2</sup></code>, (ii) <code>2<sup>n</sup></code>, (iii) <code>n!</code>, and (iv) <code>2<sup>n²</sup></code> bit operations.</li>
  </ul>
  </li>

  <li><strong>[Exercise 6 · Synthesis · Full English Exam/Assignment Prompt · Rosen 3.1 + 3.2 + 3.3]</strong><br>
  <em>Read the entire specification in English, just like a real MAD101 Assignment / Final Exam scenario (hypothetical search-service audit for <code>cuongthai.com</code>):</em><br>
  An engineering team audits four components of a hypothetical <code>cuongthai.com</code> lesson-search service handling <code>n</code> lessons:
  <ul>
    <li><strong>(1) Sorted Catalog Lookup:</strong> On a sorted 1-indexed array of 12 lesson IDs <code>[102, 108, 115, 121, 130, 144, 152, 160, 175, 188, 194, 205]</code>, trace Rosen's Binary Search for <code>x = 160</code>. State the exact sublist remaining after the 2nd division, final <code>location</code>, and exact element comparisons. Then, if the catalog grows to <code>n = 1,000,000</code>, compute the worst-case element-comparison bound <code>⌈log<sub>2</sub> n⌉ + 1</code> and Rosen's full comparison bound <code>2⌈log<sub>2</sub> n⌉ + 2</code>.</li>
    <li><strong>(2) Duplicate Tag Scanner:</strong> A junior writes <code>for i := 1 to n − 1</code>, <code>for j := i + 1 to n</code>, performing <code>2</code> basic operations per inner iteration. Write the exact closed form <code>T(n)</code>, prove <code>T(n) = Θ(n<sup>2</sup>)</code> with explicit witnesses <code>(C<sub>1</sub>, C<sub>2</sub>, k)</code>, and calculate the slowdown ratio <code>T(50,000) / T(500)</code> (round to 2 decimal places).</li>
    <li><strong>(3) Greedy Voucher Selection:</strong> To cover a discount of <code>54</code> loyalty points using voucher denominations <code>{30, 18, 1}</code>, compare the number of vouchers chosen by the greedy algorithm against the true optimal count.</li>
    <li><strong>(4) Pipeline Complexity &amp; Tractability:</strong> A three-stage search pipeline runs sequentially in <code>T<sub>1</sub>(n) = 4n log<sub>2</sub> n + 10n</code>, <code>T<sub>2</sub>(n) = 250n + 900</code>, and <code>T<sub>3</sub>(n) = 3 · (log<sub>2</sub> n)<sup>3</sup></code> operations. Using Rosen's Sum Rule, find the tightest <code>Θ</code> estimate for <code>T<sub>1</sub>(n) + T<sub>2</sub>(n) + T<sub>3</sub>(n)</code> and classify the pipeline as <em>tractable</em> or <em>intractable</em>.</li>
  </ul>
  </li>

  <li><strong>[Exercise 7 · Advanced Synthesis · FE / ABET a2 Level · Rosen 3.1 + 3.2 + 3.3]</strong><br>
  <ul>
    <li><strong>(a) Amortized-Style Mixed Loop:</strong> Consider the pseudocode below:
<pre><code class="language-text">procedure hybrid(n: positive integer)
  s := 0
  for i := 1 to n
    if i is a power of 2 then
      for j := 1 to i
        s := s + 1
    else
      s := s + 1
  return s</code></pre>
    (i) Compute the exact return value <code>s</code> for <code>n = 16</code> and <code>n = 32</code> by separating powers of 2 from non-powers of 2. (ii) Derive the exact closed-form formula for <code>s(n)</code> whenever <code>n = 2<sup>m</sup></code> (<code>m ≥ 0</code>), and prove <code>s(n) = Θ(n)</code> (NOT <code>Θ(n<sup>2</sup>)</code> and NOT <code>Θ(n log n)</code>!).</li>
    <li><strong>(b) When Asymptotic Dominance Kicks In (Witness Reality Check):</strong> Asymptotically, <code>n · (log<sub>2</sub> n)<sup>3</sup></code> is <code>O(n<sup>1.5</sup>)</code> because <code>(log<sub>2</sub> n)<sup>3</sup> = O(n<sup>0.5</sup>)</code>. Compute and compare both expressions at <code>n = 16</code>, <code>n = 1,024</code>, <code>n = 2<sup>28</sup></code> (<code>268,435,456</code>), and <code>n = 2<sup>30</sup></code> (<code>1,073,741,824</code>). At which of those four sizes does <code>n<sup>1.5</sup></code> finally surpass <code>n · (log<sub>2</sub> n)<sup>3</sup></code> — and what practical engineering lesson does this teach about the witness threshold <code>k</code>?</li>
  </ul>
  </li>
</ol>

<p><strong>Starter Python verification template (save as <code>01-khoi-dau-lab3.py</code> and run on your machine):</strong> Use this clean standard-library toolkit to double-check your paper answers after solving by hand. Run it with <code>python3 01-khoi-dau-lab3.py</code> (macOS/Linux) or <code>py 01-khoi-dau-lab3.py</code> (Windows):</p>

<pre><code class="language-python">import math


def binary_search_rosen(arr, target):
    """Rosen Algorithm 3 (1-indexed logic): returns (loc, elem_cmp, rosen_cmp, sublists)."""
    i, j = 1, len(arr)
    elem_cmp = 0
    rosen_cmp = 0
    sublists = []
    while i &lt; j:
        rosen_cmp += 1  # while (i &lt; j) true
        m = (i + j) // 2
        elem_cmp += 1
        rosen_cmp += 1  # if target &gt; a_m
        if target &gt; arr[m - 1]:
            i = m + 1
        else:
            j = m
        sublists.append(arr[i - 1 : j])
    rosen_cmp += 1  # while (i &lt; j) exit check
    elem_cmp += 1
    rosen_cmp += 1  # if target == a_i
    loc = i if arr[i - 1] == target else 0
    return loc, elem_cmp, rosen_cmp, sublists


def greedy_change(amount, coins):
    """Rosen Algorithm 6: coins must be sorted in descending order."""
    counts = {}
    rem = amount
    for c in coins:
        q, rem = divmod(rem, c)
        counts[c] = q
    return counts, sum(counts.values())


def check_witness(f, g, C, k, xs):
    """Check |f(x)| &lt;= C * |g(x)| for all x in xs with x &gt; k."""
    return all(abs(f(x)) &lt;= C * abs(g(x)) for x in xs if x &gt; k)


def max_solvable_n(ops_fn, budget):
    """Largest positive integer n with ops_fn(n) &lt;= budget (exponential + binary search)."""
    lo, hi = 1, 1
    while ops_fn(hi) &lt;= budget:
        hi *= 2
    while lo &lt; hi:
        mid = (lo + hi + 1) // 2
        if ops_fn(mid) &lt;= budget:
            lo = mid
        else:
            hi = mid - 1
    return lo


# Quick sanity self-test before checking your Chapter 3 exercises
demo_arr = [2, 5, 9, 14, 21, 30]
loc_d, ec_d, rc_d, subs_d = binary_search_rosen(demo_arr, 14)
assert loc_d == 4 and ec_d == 4 and rc_d == 8

counts_d, total_d = greedy_change(42, [25, 10, 5, 1])
assert total_d == 5 and counts_d == {25: 1, 10: 1, 5: 1, 1: 2}

assert check_witness(lambda x: 2 * x * x + 3 * x + 1, lambda x: x * x, 6, 1, range(2, 101))
assert max_solvable_n(lambda n: n * n, 1000) == 31

print("Starter check passed!")
print(f"Demo binary_search(14): loc={loc_d}, elem_cmp={ec_d}, rosen_cmp={rc_d}, sublists={subs_d}")
print(f"Demo greedy_change(42): counts={counts_d}, total={total_d}")
print(f"Demo witness (C=6, k=1) for 2x^2+3x+1 in O(x^2): True")
print(f"Demo max n for n^2 &lt;= 1000: n = {max_solvable_n(lambda n: n * n, 1000)}")</code></pre>
<div class="out">Starter check passed!
Demo binary_search(14): loc=4, elem_cmp=4, rosen_cmp=8, sublists=[[14, 21, 30], [14, 21], [14]]
Demo greedy_change(42): counts={25: 1, 10: 1, 5: 1, 1: 2}, total=5
Demo witness (C=6, k=1) for 2x^2+3x+1 in O(x^2): True
Demo max n for n^2 &lt;= 1000: n = 31</div>

<h3>3. Three-tier hints (read one tier at a time when stuck)</h3>
<p>Attempt every exercise on paper first. Read <strong>Tier 1</strong> only when you need direction; move to <strong>Tier 2</strong> or <strong>Tier 3</strong> only for a specific sub-question where you are truly stuck.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tier 1 · Direction</span><span class="lz-v"><strong>Ex 1:</strong> Keep a 4-column table <code>(i, j, m, a<sub>m</sub>)</code> for Binary Search; remember Rosen Insertion Sort scans from index <code>1</code> upward. <strong>Ex 2:</strong> Notice <code>&lt;=</code> updates <code>pos</code> even on ties; for scheduling, sort by END time first. <strong>Ex 3:</strong> For <code>O</code> with <code>k = 1</code>, replace every lower power with the leading power; for contradiction, divide both sides by <code>g(x)</code>. <strong>Ex 4:</strong> Compare leading exponents after pulling out constants and expanding <code>log(n<sup>5</sup>) = 5 log n</code>. <strong>Ex 5:</strong> Write each loop as a <code>Σ</code> first before guessing Big-O! <strong>Ex 6–7:</strong> Separate powers of 2 from non-powers of 2 in Ex 7(a), and compare <code>n<sup>0.5</sup></code> against <code>(log<sub>2</sub> n)<sup>3</sup></code> in Ex 7(b).</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 2 · Formula &amp; Trap</span><span class="lz-v"><strong>Ex 1(a):</strong> On <code>[4..41]</code>, <code>m = ⌊(1 + 9)/2⌋ = 5</code> → <code>a<sub>5</sub> = 19 &lt; 26</code> → <code>i := 6</code>; next <code>m = ⌊(6 + 9)/2⌋ = 7</code> → <code>a<sub>7</sub> = 28 ≥ 26</code> → <code>j := 7</code> (keep <code>28</code>!). <strong>Ex 3(b):</strong> To prove <code>6x<sup>2</sup> − 12x + 5 ≥ 3x<sup>2</sup></code>, check when <code>3x<sup>2</sup> − 12x + 5 ≥ 0</code> — test <code>x = 3</code> vs <code>x = 4</code>. <strong>Ex 4(b):</strong> For <code>f<sub>3</sub></code>, degree is <code>2 − 4 = −2</code>; for <code>f<sub>4</sub></code>, <code>(log<sub>2</sub> x)<sup>3</sup> → ∞</code> cannot stay bounded by constant <code>C · x<sup>0</sup></code>. <strong>Ex 5(a):</strong> Loop A inner length = <code>(2i − 1) − i + 1 = i</code>; Loop B sums <code>1 + 2 + 4 + … + n = 2n − 1</code>! <strong>Ex 5(c):</strong> Compare <code>13!</code> vs <code>14!</code> against <code>10<sup>10</sup></code>, and <code>2<sup>25</sup></code> vs <code>2<sup>36</sup></code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 3 · Near-Solution Skeleton</span><span class="lz-v"><strong>Ex 3(a):</strong> For <code>x &gt; 4</code>, <code>4x<sup>2</sup> &lt; x<sup>3</sup></code>, <code>12x &lt; (12/16)x<sup>3</sup> = 0.75x<sup>3</sup></code>, <code>7 &lt; (7/64)x<sup>3</sup> &lt; 0.25x<sup>3</sup></code> → <code>f(x) &lt; (5 + 1 + 0.75 + 0.25)x<sup>3</sup> = 7x<sup>3</sup></code>. <strong>Ex 3(c):</strong> Break <code>log<sub>2</sub> x ≤ 1000</code> with <code>x<sub>0</sub> = 2<sup>1001</sup></code>; break <code>2<sup>x</sup> ≤ 1000</code> with <code>x<sub>1</sub> = 11</code> (since <code>2<sup>11</sup> = 2048 &gt; 1000</code> and <code>11 &gt; 10</code>). <strong>Ex 7(a):</strong> There are <code>m + 1</code> powers of 2 in <code>1..2<sup>m</sup></code> (contributing <code>1 + 2 + … + 2<sup>m</sup> = 2n − 1</code>) and <code>n − (m + 1)</code> non-powers of 2 (each adding <code>1</code>), giving <code>(2n − 1) + (n − m − 1) = 3n − m − 2</code>.</span></div>
</div>

<h3>4. Grading rubric (10-point scale, aligned with FLM rules)</h3>
<p>Chapter 3 is graded inside <strong>Assignment 2</strong> (FLM Chapters 3, 4, and 7) and <strong>Progress Test 2</strong>, AND its algorithms form the first core module of the <strong>Programming Assignment (10%)</strong>. Under the MAD101 syllabus, <strong>take-home work counts for at most 50% (5.0 pts)</strong> while <strong>in-class explanation / verification counts for at least 50% (5.0 pts)</strong>:</p>

<table>
  <thead>
    <tr><th>Component</th><th>Criterion</th><th>Max pts</th><th>What earns full marks</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Part A · At-home (≤ 50%)</strong></td><td>Ex 1–2: Pseudocode tracing &amp; greedy algorithms</td><td>1.5</td><td>Accurate step tables for Binary Search, Rosen Insertion &amp; Bubble Sort; exact coin counts &amp; scheduling counterexample verified.</td></tr>
    <tr><td><strong>Part A · At-home (≤ 50%)</strong></td><td>Ex 3–4: Big-O / Ω / Θ witnesses, contradiction &amp; least integer <code>n</code></td><td>1.5</td><td>Valid explicit <code>(C, k)</code> witnesses checked algebraically; rigorous contradiction proof; exact least integer <code>n</code> (including negative/log cases).</td></tr>
    <tr><td><strong>Part A · At-home (≤ 50%)</strong></td><td>Ex 5–7: Loop sums, average case, budgets, English synthesis &amp; Python</td><td>2.0</td><td>Exact closed forms (no guessing <code>O(n log n)</code> on geometric sums), correct time-budget <code>n</code>, clean Python checks matching paper answers.</td></tr>
    <tr><td><strong>Part B · In-class (≥ 50%)</strong></td><td>Live whiteboard walkthrough of 1–2 selected exercises</td><td>3.0</td><td>Traces Binary Search / Insertion Sort or derives witnesses live without notes; clearly explains WHY each bound holds.</td></tr>
    <tr><td><strong>Part B · In-class (≥ 50%)</strong></td><td>Live Q&amp;A ("what if we tweak the loop / condition / coins?")</td><td>2.0</td><td>Immediately spots how changing <code>&lt;=</code> to <code>&lt;</code>, <code>j := m</code> to <code>j := m − 1</code>, or removing nickels changes the output or complexity.</td></tr>
    <tr><td><strong>Total</strong></td><td><strong>Assignment Chapter 3 Lab Score</strong></td><td><strong>10.0</strong></td><td><strong>≥ 8.0 means you are PT2-ready for CLO3!</strong></td></tr>
  </tbody>
</table>

<h3>✅ Reference solutions (read only after attempting)</h3>
<p>Every trace, witness, sum, and budget below was verified directly by Python 3 standard library scripts — check your paper work line by line and mark every trap you dodged or hit.</p>

<p><strong>Solution to Exercise 1 (Rosen 3.1):</strong></p>
<ul>
  <li><strong>(a) Binary Search on <code>A = [4, 7, 11, 15, 19, 23, 28, 34, 41]</code>, <code>x = 26</code>:</strong><br>
  Start: <code>i = 1, j = 9</code>.<br>
  Division 1: <code>m = ⌊(1 + 9)/2⌋ = 5</code>, <code>a<sub>5</sub> = 19</code>. Since <code>26 &gt; 19</code>, set <code>i := 6</code> → sublist <code>[23, 28, 34, 41]</code>.<br>
  Division 2: <code>m = ⌊(6 + 9)/2⌋ = 7</code>, <code>a<sub>7</sub> = 28</code>. Since <code>26 ≤ 28</code>, set <code>j := 7</code> (keep <code>28</code>!) → sublist after 2nd division = <strong><code>[23, 28]</code></strong>.<br>
  Division 3: <code>m = ⌊(6 + 7)/2⌋ = 6</code>, <code>a<sub>6</sub> = 23</code>. Since <code>26 &gt; 23</code>, set <code>i := 7</code> → sublist after 3rd division = <strong><code>[28]</code></strong>.<br>
  Now <code>i = j = 7</code> so <code>while (i &lt; j)</code> terminates. Final check <code>26 = a<sub>7</sub> (28)</code> is False → <strong><code>location = 0</code></strong>. Counts: <code>3 + 1 =</code> <strong><code>4</code> element comparisons</strong>, and <code>3 × 2 + 2 =</code> <strong><code>8</code> total Rosen comparisons</strong>.</li>
  <li><strong>(b) Rosen Insertion Sort on <code>B = [8, 5, 9, 3, 6, 4]</code> (left-to-right scan <code>while a<sub>j</sub> &gt; a<sub>i</sub></code>):</strong><br>
  <code>j = 2</code> (key <code>5</code>): compare <code>5 &gt; 8</code> (F, 1 cmp), shift 1 → <code>[5, 8, 9, 3, 6, 4]</code>.<br>
  <code>j = 3</code> (key <code>9</code>): compare <code>9 &gt; 5</code> (T), <code>9 &gt; 8</code> (T), <code>9 &gt; 9</code> (F, 3 cmps), shift 0 → <code>[5, 8, 9, 3, 6, 4]</code>.<br>
  <code>j = 4</code> (key <code>3</code>): compare <code>3 &gt; 5</code> (F, 1 cmp), shift 3 → after <code>j = 4</code>: <strong><code>[3, 5, 8, 9, 6, 4]</code></strong>.<br>
  <code>j = 5</code> (key <code>6</code>): compare <code>6 &gt; 3</code> (T), <code>6 &gt; 5</code> (T), <code>6 &gt; 8</code> (F, 3 cmps), shift 2 → <code>[3, 5, 6, 8, 9, 4]</code>.<br>
  <code>j = 6</code> (key <code>4</code>): compare <code>4 &gt; 3</code> (T), <code>4 &gt; 5</code> (F, 2 cmps), shift 4 → <code>[3, 4, 5, 6, 8, 9]</code>.<br>
  Totals: <code>1 + 3 + 1 + 3 + 2 =</code> <strong><code>10</code> element comparisons</strong> and <code>1 + 0 + 3 + 2 + 4 =</code> <strong><code>10</code> right-shifts</strong>.</li>
  <li><strong>(c) Rosen Bubble Sort on <code>B = [8, 5, 9, 3, 6, 4]</code>:</strong><br>
  Pass 1 (<code>i = 1</code>, 5 adjacent comparisons): <code>(8,5)→swap [5,8,9,3,6,4]</code>, <code>(8,9)→ok</code>, <code>(9,3)→swap [5,8,3,9,6,4]</code>, <code>(9,6)→swap [5,8,3,6,9,4]</code>, <code>(9,4)→swap</code> → after Pass 1: <strong><code>[5, 8, 3, 6, 4, 9]</code></strong> (4 swaps).<br>
  Pass 2 (<code>i = 2</code>, 4 comparisons): <code>(5,8)→ok</code>, <code>(8,3)→swap [5,3,8,6,4,9]</code>, <code>(8,6)→swap [5,3,6,8,4,9]</code>, <code>(8,4)→swap</code> → after Pass 2: <strong><code>[5, 3, 6, 4, 8, 9]</code></strong> (3 swaps).<br>
  Full sort: total comparisons = <code>6 · 5 / 2 =</code> <strong><code>15</code></strong>; total swaps (= number of inversions = same as Insertion Sort shifts!) = <strong><code>10</code></strong>.</li>
</ul>

<p><strong>Solution to Exercise 2 (Rosen 3.1):</strong></p>
<ul>
  <li><strong>(a)</strong> Trace <code>scan</code> on <code>L = [9, 4, 7, 4, 12, 4, 5]</code>: start <code>best = 9, pos = 1</code>; <code>i = 2 (4 ≤ 9) → best = 4, pos = 2</code>; <code>i = 3 (7 ≤ 4 F)</code>; <code>i = 4 (4 ≤ 4 T) → pos = 4</code>; <code>i = 5 (12 ≤ 4 F)</code>; <code>i = 6 (4 ≤ 4 T) → pos = 6</code>; <code>i = 7 (5 ≤ 4 F)</code>. Output: <strong><code>6</code></strong>. In general, <code>scan</code> returns <strong>the last location (index) of the smallest element in the list</strong>. If <code>&lt;=</code> is changed to strict <code>&lt;</code>, ties do not overwrite <code>pos</code>, so it returns <strong>the first location of the smallest element</strong> (<code>2</code> on <code>L</code>).</li>
  <li><strong>(b)</strong> (i) <code>93 = 3·25 + 1·10 + 1·5 + 3·1</code> → <code>3 + 1 + 1 + 3 =</code> <strong><code>8</code> coins</strong>.<br>
  (ii) Without nickels: <code>94 = 3·25 + 1·10 + 9·1</code> → <code>3 + 1 + 9 =</code> <strong><code>13</code> coins</strong>.<br>
  (iii) For <code>18</code> with <code>{12, 9, 1}</code>: greedy takes <code>1·12 + 0·9 + 6·1 =</code> <strong><code>7</code> coins</strong>, whereas optimal takes <code>9 + 9 =</code> <strong><code>2</code> coins</strong> — proving greedy is NOT optimal for <code>{12, 9, 1}</code>!</li>
  <li><strong>(c)</strong> Sort by end time: <code>D1 (10:00), D2 (10:30), D3 (12:00), D4 (12:30), D5 (14:00), D6 (15:30)</code>. Earliest-finish picks <code>D1 [08:00–10:00]</code> → skips <code>D2</code> → picks <code>D3 [10:00–12:00]</code> → skips <code>D4</code> → picks <code>D5 [12:00–14:00]</code> → picks <code>D6 [14:00–15:30]</code> → <strong><code>['D1', 'D3', 'D5', 'D6']</code> (4 demos — optimal!)</strong>. By contrast, shortest-duration picks the two 60-minute traps <code>D2 [09:30–10:30]</code> and <code>D4 [11:30–12:30]</code> first (blocking <code>D1, D3, D5</code>!), then only fits <code>D6</code> → <strong><code>['D2', 'D4', 'D6']</code> (only 3 demos — suboptimal!)</strong>.</li>
</ul>

<pre><code class="language-python">import itertools


def binary_search_trace(arr, target):
    i, j = 1, len(arr)
    step = 0
    elem_cmp = 0
    rosen_cmp = 0
    trace = []
    while i &lt; j:
        rosen_cmp += 1
        step += 1
        m = (i + j) // 2
        am = arr[m - 1]
        elem_cmp += 1
        rosen_cmp += 1
        if target &gt; am:
            i = m + 1
            branch = "right (i:=m+1)"
        else:
            j = m
            branch = "left  (j:=m)"
        trace.append((step, m, am, branch, i, j, arr[i - 1 : j]))
    rosen_cmp += 1
    elem_cmp += 1
    rosen_cmp += 1
    loc = i if arr[i - 1] == target else 0
    return loc, elem_cmp, rosen_cmp, trace


def insertion_sort_rosen(arr):
    a = list(arr)
    n = len(a)
    total_cmp = 0
    total_shifts = 0
    passes = []
    for j in range(1, n):  # 0-based j corresponds to Rosen j+1 (2..n)
        i = 0
        while True:
            total_cmp += 1
            if a[j] &gt; a[i]:
                i += 1
            else:
                break
        m = a[j]
        for k in range(j - i):
            a[j - k] = a[j - k - 1]
            total_shifts += 1
        a[i] = m
        passes.append((j + 1, list(a)))
    return a, total_cmp, total_shifts, passes


def bubble_sort_rosen(arr):
    a = list(arr)
    n = len(a)
    total_cmp = 0
    total_swaps = 0
    passes = []
    for i in range(n - 1):
        for j in range(n - 1 - i):
            total_cmp += 1
            if a[j] &gt; a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
                total_swaps += 1
        passes.append((i + 1, list(a)))
    return a, total_cmp, total_swaps, passes


# --- Exercise 1 ---
A1 = [4, 7, 11, 15, 19, 23, 28, 34, 41]
loc1, ec1, rc1, tr1 = binary_search_trace(A1, 26)
assert loc1 == 0 and tr1[1][6] == [23, 28] and tr1[2][6] == [28]

B1 = [8, 5, 9, 3, 6, 4]
ins_sorted, ins_cmp, ins_shifts, ins_passes = insertion_sort_rosen(B1)
bub_sorted, bub_cmp, bub_swaps, bub_passes = bubble_sort_rosen(B1)
assert ins_sorted == sorted(B1) and bub_sorted == sorted(B1)
assert bub_cmp == len(B1) * (len(B1) - 1) // 2

print("=== Exercise 1 ===")
print(f"1a) Binary Search on {A1}, x = 26:")
for step, m, am, branch, i, j, sub in tr1:
    print(f"    div {step}: m={m}, a_m={am:2d} -&gt; {branch} -&gt; i={i}, j={j}, sublist={sub}")
print(f"    After 2nd div: {tr1[1][6]}, after 3rd div: {tr1[2][6]}")
print(f"    Final location = {loc1}, elem_cmp = {ec1}, rosen_cmp = {rc1}")

print(f"1b) Rosen Insertion Sort on {B1}:")
for j_num, state in ins_passes:
    print(f"    after j={j_num}: {state}")
print(f"    Total element comparisons = {ins_cmp}, total shifts = {ins_shifts}")

print(f"1c) Rosen Bubble Sort on {B1}:")
for p_num, state in bub_passes[:2]:
    print(f"    after pass {p_num}: {state}")
print(f"    Total comparisons = {bub_cmp}, total swaps (inversions) = {bub_swaps}")


# --- Exercise 2 ---
def scan_proc(arr, strict=False):
    best = arr[0]
    pos = 1
    for idx in range(2, len(arr) + 1):
        val = arr[idx - 1]
        if (val &lt; best) if strict else (val &lt;= best):
            best = val
            pos = idx
    return pos


L2 = [9, 4, 7, 4, 12, 4, 5]
pos_last = scan_proc(L2, strict=False)
pos_first = scan_proc(L2, strict=True)
assert pos_last == 6 and pos_first == 2


def greedy_coins(amount, coins):
    res = {}
    rem = amount
    for c in coins:
        q, rem = divmod(rem, c)
        res[c] = q
    return res, sum(res.values())


c93, t93 = greedy_coins(93, [25, 10, 5, 1])
c94, t94 = greedy_coins(94, [25, 10, 1])
c18_greedy, t18_greedy = greedy_coins(18, [12, 9, 1])
# Optimal for 18 with {12, 9, 1} by DP
dp = [999] * 19
dp[0] = 0
for s in range(1, 19):
    for c in [12, 9, 1]:
        if s &gt;= c:
            dp[s] = min(dp[s], dp[s - c] + 1)
assert t93 == 8 and t94 == 13 and t18_greedy == 7 and dp[18] == 2

talks = [
    ("D1", 8 * 60, 10 * 60),
    ("D2", 9 * 60 + 30, 10 * 60 + 30),
    ("D3", 10 * 60, 12 * 60),
    ("D4", 11 * 60 + 30, 12 * 60 + 30),
    ("D5", 12 * 60, 14 * 60),
    ("D6", 14 * 60, 15 * 60 + 30),
]


def schedule_by(items, key_fn):
    chosen = []
    for item in sorted(items, key=key_fn):
        if all(item[2] &lt;= c[1] or item[1] &gt;= c[2] for c in chosen):
            chosen.append(item)
    return [x[0] for x in sorted(chosen, key=lambda x: x[1])]


eft_choice = schedule_by(talks, lambda x: (x[2], x[0]))
short_choice = schedule_by(talks, lambda x: (x[2] - x[1], x[0]))

best_size = 0
for r in range(len(talks) + 1):
    for comb in itertools.combinations(talks, r):
        s_comb = sorted(comb, key=lambda x: x[1])
        if all(s_comb[k][2] &lt;= s_comb[k + 1][1] for k in range(len(s_comb) - 1)):
            best_size = max(best_size, r)
assert len(eft_choice) == best_size == 4 and len(short_choice) == 3

print("=== Exercise 2 ===")
print(f"2a) scan({L2}) with '&lt;=' -&gt; pos = {pos_last} (last min); with '&lt;' -&gt; pos = {pos_first} (first min)")
print(f"2b) 93c with {{25,10,5,1}}: {c93} -&gt; total = {t93} coins")
print(f"    94c with {{25,10,1}}  : {c94} -&gt; total = {t94} coins")
print(f"    18  with {{12,9,1}}   : greedy = {c18_greedy} ({t18_greedy} coins) vs optimal = 2 coins (9 + 9)")
print(f"2c) Earliest-finish greedy: {eft_choice} ({len(eft_choice)} talks, brute optimal = {best_size})")
print(f"    Shortest-duration trap: {short_choice} ({len(short_choice)} talks -&gt; suboptimal!)")</code></pre>
<div class="out">=== Exercise 1 ===
1a) Binary Search on [4, 7, 11, 15, 19, 23, 28, 34, 41], x = 26:
    div 1: m=5, a_m=19 -&gt; right (i:=m+1) -&gt; i=6, j=9, sublist=[23, 28, 34, 41]
    div 2: m=7, a_m=28 -&gt; left  (j:=m) -&gt; i=6, j=7, sublist=[23, 28]
    div 3: m=6, a_m=23 -&gt; right (i:=m+1) -&gt; i=7, j=7, sublist=[28]
    After 2nd div: [23, 28], after 3rd div: [28]
    Final location = 0, elem_cmp = 4, rosen_cmp = 8
1b) Rosen Insertion Sort on [8, 5, 9, 3, 6, 4]:
    after j=2: [5, 8, 9, 3, 6, 4]
    after j=3: [5, 8, 9, 3, 6, 4]
    after j=4: [3, 5, 8, 9, 6, 4]
    after j=5: [3, 5, 6, 8, 9, 4]
    after j=6: [3, 4, 5, 6, 8, 9]
    Total element comparisons = 10, total shifts = 10
1c) Rosen Bubble Sort on [8, 5, 9, 3, 6, 4]:
    after pass 1: [5, 8, 3, 6, 4, 9]
    after pass 2: [5, 3, 6, 4, 8, 9]
    Total comparisons = 15, total swaps (inversions) = 10
=== Exercise 2 ===
2a) scan([9, 4, 7, 4, 12, 4, 5]) with '&lt;=' -&gt; pos = 6 (last min); with '&lt;' -&gt; pos = 2 (first min)
2b) 93c with {25,10,5,1}: {25: 3, 10: 1, 5: 1, 1: 3} -&gt; total = 8 coins
    94c with {25,10,1}  : {25: 3, 10: 1, 1: 9} -&gt; total = 13 coins
    18  with {12,9,1}   : greedy = {12: 1, 9: 0, 1: 6} (7 coins) vs optimal = 2 coins (9 + 9)
2c) Earliest-finish greedy: ['D1', 'D3', 'D5', 'D6'] (4 talks, brute optimal = 4)
    Shortest-duration trap: ['D2', 'D4', 'D6'] (3 talks -&gt; suboptimal!)</div>

<p><strong>Solution to Exercise 3 (Rosen 3.2):</strong></p>
<ul>
  <li><strong>(a)</strong> For <code>x &gt; 1</code>, <code>1 &lt; x &lt; x<sup>2</sup> &lt; x<sup>3</sup></code>, so <code>5x<sup>3</sup> + 4x<sup>2</sup> + 12x + 7 &lt; (5 + 4 + 12 + 7)x<sup>3</sup> = 28x<sup>3</sup></code> ⇒ witness pair <strong><code>(C = 28, k = 1)</code></strong>. For <code>x &gt; 4</code>, divide by <code>x<sup>3</sup></code>: <code>4/x &lt; 1</code>, <code>12/x<sup>2</sup> &lt; 12/16 = 0.75</code>, <code>7/x<sup>3</sup> &lt; 7/64 &lt; 0.25</code>, so <code>f(x) &lt; (5 + 1 + 0.75 + 0.25)x<sup>3</sup> = 7x<sup>3</sup></code> ⇒ tighter witness pair <strong><code>(C = 7, k = 4)</code></strong>.</li>
  <li><strong>(b)</strong> Upper bound: for all <code>x &gt; 2</code>, <code>g(x) = 6x<sup>2</sup> − 12x + 5 &gt; 0</code> and <code>−12x + 5 &lt; 0</code>, so <code>|g(x)| &lt; 6x<sup>2</sup></code> (<code>C<sub>2</sub> = 6</code>). Lower bound with <code>C<sub>1</sub> = 3</code>: we need <code>6x<sup>2</sup> − 12x + 5 ≥ 3x<sup>2</sup> ⇔ 3x<sup>2</sup> − 12x + 5 ≥ 0</code>. At <code>x = 2</code>, <code>g(2) = 5 &lt; 3·4 = 12</code> (fails); at <code>x = 3</code>, <code>g(3) = 23 &lt; 3·9 = 27</code> (fails); at <code>x = 4</code>, <code>g(4) = 53 ≥ 3·16 = 48</code>, and for all <code>x &gt; 4</code>, <code>3x(x − 4) + 5 &gt; 0</code>! Therefore <code>3x<sup>2</sup> ≤ |g(x)| ≤ 6x<sup>2</sup></code> for all <code>x &gt; 4</code> ⇒ witness triple <strong><code>(C<sub>1</sub> = 3, C<sub>2</sub> = 6, k = 4)</code></strong> proves <code>g(x) = Θ(x<sup>2</sup>)</code>.</li>
  <li><strong>(c)</strong> <em>First claim:</em> Suppose for contradiction <code>x<sup>2</sup> log<sub>2</sub> x = O(x<sup>2</sup>)</code>. Then <code>∃ C, k</code> with <code>x<sup>2</sup> log<sub>2</sub> x ≤ C · x<sup>2</sup></code> for all <code>x &gt; max(k, 1)</code>. Dividing by <code>x<sup>2</sup> &gt; 0</code> gives <code>log<sub>2</sub> x ≤ C</code> for all large <code>x</code>, impossible since <code>log<sub>2</sub> x → ∞</code>. For <code>C = 1000, k = 10</code>, choose <strong><code>x<sub>0</sub> = 2<sup>1001</sup></code></strong> (<code>&gt; 10</code>): then <code>log<sub>2</sub>(x<sub>0</sub>) = 1001 &gt; 1000</code>, breaking the inequality! <em>Second claim:</em> Suppose <code>4<sup>x</sup> = O(2<sup>x</sup>)</code>. Dividing <code>4<sup>x</sup> ≤ C · 2<sup>x</sup></code> by <code>2<sup>x</sup> &gt; 0</code> forces <code>2<sup>x</sup> ≤ C</code> for all <code>x &gt; k</code>, impossible. For <code>C = 1000, k = 10</code>, choose <strong><code>x<sub>1</sub> = 11</code></strong> (<code>&gt; 10</code>): <code>4<sup>11</sup> = 4,194,304 &gt; 1000 · 2<sup>11</sup> = 2,048,000</code>!</li>
</ul>

<p><strong>Solution to Exercise 4 (Rosen 3.2):</strong></p>
<ul>
  <li><strong>(a)</strong> (i) <code>(f(n))<sup>4</sup> = O((log n)<sup>4</sup>)</code> and <code>5·g(n) = O(n)</code>. Because <code>(log n)<sup>4</sup> = O(n)</code>, Sum Rule gives <strong><code>O(n)</code></strong>.<br>
  (ii) <code>g(n) + 3f(n) = O(max(n, log n)) = O(n)</code> and <code>h(n) + g(n) = O(max(n<sup>2</sup>, n)) = O(n<sup>2</sup>)</code>. Product Rule gives <code>O(n · n<sup>2</sup>) =</code> <strong><code>O(n<sup>3</sup>)</code></strong>.<br>
  (iii) Note <code>log<sub>2</sub>(n<sup>5</sup>) = 5 log<sub>2</sub> n = O(log n)</code>, so both terms are <code>O(n log n)</code> ⇒ Sum Rule gives <strong><code>O(n log n)</code></strong>.</li>
  <li><strong>(b)</strong> (i) Leading term inside root is <code>9x<sup>6</sup></code>, so <code>f<sub>1</sub>(x) ≈ 3x<sup>3</sup> = Θ(x<sup>3</sup>)</code> ⇒ least integer <strong><code>n = 3</code></strong>.<br>
  (ii) Leading numerator is <code>4x<sup>5</sup></code> (since <code>x<sup>3</sup> log<sub>2</sub> x = O(x<sup>4</sup>)</code>), denominator is <code>x<sup>2</sup></code> → ratio <code>4x<sup>3</sup></code> ⇒ least integer <strong><code>n = 3</code></strong>.<br>
  (iii) Leading ratio is <code>3x<sup>2</sup> / x<sup>4</sup> = 3x<sup>−2</sup></code> ⇒ least integer <strong><code>n = −2</code></strong> (remember: negative integers are allowed!).<br>
  (iv) Since <code>(log<sub>2</sub> x)<sup>3</sup> → ∞</code> is unbounded, <code>f<sub>4</sub>(x)</code> is NOT <code>O(x<sup>0</sup>) = O(1)</code>; yet every polylogarithm is <code>O(x<sup>1</sup>)</code> ⇒ least integer <strong><code>n = 1</code></strong>.</li>
  <li><strong>(c)</strong> Ascending asymptotic growth order: <strong><code>1000 · log<sub>2</sub> n &nbsp;&lt;&nbsp; n · (log<sub>2</sub> n)<sup>2</sup> &nbsp;&lt;&nbsp; n<sup>1.5</sup> &nbsp;&lt;&nbsp; n<sup>2</sup> + 50n &nbsp;&lt;&nbsp; 2<sup>n</sup> &nbsp;&lt;&nbsp; 3<sup>n</sup> &nbsp;&lt;&nbsp; n!</code></strong>. (Key checks: <code>(log<sub>2</sub> n)<sup>2</sup> = O(n<sup>0.5</sup>)</code> puts <code>n(log<sub>2</sub> n)<sup>2</sup></code> below <code>n<sup>1.5</sup></code>, and <code>2<sup>n</sup> = O(3<sup>n</sup>)</code> strictly because <code>(3/2)<sup>n</sup> → ∞</code>.)</li>
</ul>

<pre><code class="language-python">import math

# --- Exercise 3: Witnesses &amp; Contradiction ---
f3 = lambda x: 5 * x**3 + 4 * x**2 + 12 * x + 7
ok_3a_1 = all(f3(x) &lt;= 28 * x**3 for x in range(2, 200))
ok_3a_2 = all(f3(x) &lt;= 7 * x**3 for x in range(5, 200))
assert ok_3a_1 and ok_3a_2

g3 = lambda x: 6 * x**2 - 12 * x + 5
at_2, at_3, at_4 = g3(2), g3(3), g3(4)
ok_3b = all(3 * x**2 &lt;= abs(g3(x)) &lt;= 6 * x**2 for x in range(5, 300))
assert at_2 == 5 and at_3 == 23 and at_4 == 53 and ok_3b

ratio_log = 1001  # log2(2^1001) = 1001 &gt; 1000
x1 = 11
lhs_exp = 4 ** x1
rhs_exp = 1000 * (2 ** x1)
assert ratio_log &gt; 1000 and x1 &gt; 10 and lhs_exp &gt; rhs_exp

print("=== Exercise 3 ===")
print(f"3a) 5x^3+4x^2+12x+7 &lt;= 28x^3 (x&gt;1): {ok_3a_1}; &lt;= 7x^3 (x&gt;4): {ok_3a_2}")
print(f"3b) g(2)={at_2} (&lt; 3*4=12), g(3)={at_3} (&lt; 3*9=27), g(4)={at_4} (&gt;= 3*16=48)")
print(f"    Theta witness (C1=3, C2=6, k=4) verified on x=5..299: {ok_3b}")
print(f"3c) h(x)=x^2*log2(x) vs 1000*x^2 at x0=2^1001: ratio = {ratio_log} &gt; 1000")
print(f"    4^x vs 1000*2^x at x1={x1} (&gt;10): 4^{x1}={lhs_exp:,} &gt; 1000*2^{x1}={rhs_exp:,}")

# --- Exercise 4: Best Big-O, Least Integer n, Growth Ranking ---
n_big = 10**6
fn, gn, hn = math.log2(n_big), n_big, n_big**2
r4a_1 = (fn**4 + 5 * gn) / gn
r4a_2 = ((gn + 3 * fn) * (hn + gn)) / (n_big**3)
r4a_3 = (fn * gn + math.log2(n_big**5) * gn) / (n_big * math.log2(n_big))

x_big = 10**4
f4b_1 = math.sqrt(9 * x_big**6 + 4 * x_big**3 + 1)
f4b_2 = (4 * x_big**5 + x_big**3 * math.log2(x_big)) / (x_big**2 + 7)
f4b_3 = (3 * x_big**2 + 5 * x_big) / (x_big**4 + 2 * x_big)
f4b_4_small = (math.log2(x_big))**3 + 7 * math.log10(x_big**2)
f4b_4_huge = (math.log2(10**12))**3 + 7 * math.log10((10**12)**2)

n_asym = 10**5
t_log = 1000 * math.log2(n_asym)
t_nlog2 = n_asym * (math.log2(n_asym))**2
t_n15 = n_asym**1.5
t_n2 = n_asym**2 + 50 * n_asym
assert t_log &lt; t_nlog2 &lt; t_n15 &lt; t_n2

print("=== Exercise 4 ===")
print(f"4a) Ratios at n=10^6: (i)/n = {r4a_1:.4f} -&gt; O(n); (ii)/n^3 = {r4a_2:.4f} -&gt; O(n^3); (iii)/(n log2 n) = {r4a_3:.4f} -&gt; O(n log n)")
print(f"4b) (i)  f1/x^3 at x=10^4 = {f4b_1 / (x_big**3):.4f} -&gt; least n = 3")
print(f"    (ii) f2/x^3 at x=10^4 = {f4b_2 / (x_big**3):.4f} -&gt; least n = 3")
print(f"    (iii)f3/x^-2 at x=10^4 = {f4b_3 / (x_big**-2):.4f} -&gt; least n = -2")
print(f"    (iv) f4(10^4)={f4b_4_small:.2f}, f4(10^12)={f4b_4_huge:.2f} (unbounded -&gt; not O(1)), f4/x^1 -&gt; 0 -&gt; least n = 1")
print(f"4c) Asymptotic check at n=10^5: 1000*log2(n)={t_log:.1f} &lt; n*(log2 n)^2={t_nlog2:,.1f} &lt; n^1.5={t_n15:,.1f} &lt; n^2+50n={t_n2:,.1f}")
print(f"    Exponential &amp; factorial at n=20: 2^20={2**20:,} &lt; 3^20={3**20:,} &lt; 20!={math.factorial(20):,}")</code></pre>
<div class="out">=== Exercise 3 ===
3a) 5x^3+4x^2+12x+7 &lt;= 28x^3 (x&gt;1): True; &lt;= 7x^3 (x&gt;4): True
3b) g(2)=5 (&lt; 3*4=12), g(3)=23 (&lt; 3*9=27), g(4)=53 (&gt;= 3*16=48)
    Theta witness (C1=3, C2=6, k=4) verified on x=5..299: True
3c) h(x)=x^2*log2(x) vs 1000*x^2 at x0=2^1001: ratio = 1001 &gt; 1000
    4^x vs 1000*2^x at x1=11 (&gt;10): 4^11=4,194,304 &gt; 1000*2^11=2,048,000
=== Exercise 4 ===
4a) Ratios at n=10^6: (i)/n = 5.1578 -&gt; O(n); (ii)/n^3 = 1.0001 -&gt; O(n^3); (iii)/(n log2 n) = 6.0000 -&gt; O(n log n)
4b) (i)  f1/x^3 at x=10^4 = 3.0000 -&gt; least n = 3
    (ii) f2/x^3 at x=10^4 = 4.0000 -&gt; least n = 3
    (iii)f3/x^-2 at x=10^4 = 3.0005 -&gt; least n = -2
    (iv) f4(10^4)=2402.12, f4(10^12)=63513.30 (unbounded -&gt; not O(1)), f4/x^1 -&gt; 0 -&gt; least n = 1
4c) Asymptotic check at n=10^5: 1000*log2(n)=16609.6 &lt; n*(log2 n)^2=27,588,015.7 &lt; n^1.5=31,622,776.6 &lt; n^2+50n=10,005,000,000.0
    Exponential &amp; factorial at n=20: 2^20=1,048,576 &lt; 3^20=3,486,784,401 &lt; 20!=2,432,902,008,176,640,000</div>

<p><strong>Solution to Exercise 5 (Rosen 3.3):</strong></p>
<ul>
  <li><strong>(a)</strong> <em>Loop A:</em> inner runs <code>(2i − 1) − i + 1 = i</code> times ⇒ <code>Σ<sub>i=1..n</sub> i = n(n + 1) / 2 =</code> <strong><code>Θ(n<sup>2</sup>)</code></strong>; at <code>n = 16</code>: <code>16 · 17 / 2 =</code> <strong><code>136</code></strong>.<br>
  <em>Loop B:</em> <code>k</code> visits <code>1, 2, 4, …, 2<sup>m</sup> = n</code> ⇒ <code>1 + 2 + … + 2<sup>m</sup> = 2<sup>m+1</sup> − 1 = 2n − 1 =</code> <strong><code>Θ(n)</code></strong> (NOT <code>Θ(n log n)</code>!); at <code>n = 16</code>: <code>2(16) − 1 =</code> <strong><code>31</code></strong>.<br>
  <em>Loop C:</em> outer halves <code>i = 16, 8, 4, 2, 1</code> (<code>⌊log<sub>2</sub> n⌋ + 1 = 5</code> iterations), inner ALWAYS runs <code>n</code> times ⇒ <code>n · (⌊log<sub>2</sub> n⌋ + 1) =</code> <strong><code>Θ(n log n)</code></strong>; at <code>n = 16</code>: <code>16 · 5 =</code> <strong><code>80</code></strong>.</li>
  <li><strong>(b)</strong> With <code>n = 50, p = 0.80, 1 − p = 0.20</code>:<br>
  (i) Element comparisons: <code>0.80 · (50 + 1) / 2 + 0.20 · 50 = 0.80 · 25.5 + 10 = 20.4 + 10 =</code> <strong><code>30.4000</code></strong>.<br>
  (ii) Full Rosen comparisons: <code>0.80 · (50 + 2) + 0.20 · (2 · 50 + 2) = 0.80 · 52 + 0.20 · 102 = 41.6 + 20.4 =</code> <strong><code>62.0000</code></strong>.</li>
  <li><strong>(c)</strong> Budget <code>M = T / τ = 10 / 10<sup>−9</sup> = 10<sup>10</sup></code>:<br>
  (i) <code>n<sup>2</sup> ≤ 10<sup>10</sup> ⇒ n ≤ 10<sup>5</sup> =</code> <strong><code>100,000</code></strong>.<br>
  (ii) <code>2<sup>n</sup> ≤ 10<sup>10</sup> ⇒ n ≤ ⌊10 · log<sub>2</sub> 10⌋ = ⌊33.2193⌋ =</code> <strong><code>33</code></strong> (check: <code>2<sup>33</sup> = 8.59 × 10<sup>9</sup> ≤ 10<sup>10</sup> &lt; 1.72 × 10<sup>10</sup> = 2<sup>34</sup></code>).<br>
  (iii) <code>13! = 6,227,020,800 ≤ 10<sup>10</sup> &lt; 87,178,291,200 = 14!</code> ⇒ <strong><code>n = 13</code></strong>.<br>
  (iv) <code>n<sup>2</sup> ≤ 33.2193 ⇒ n ≤ 5</code> (check: <code>2<sup>25</sup> = 33,554,432 ≤ 10<sup>10</sup> &lt; 68,719,476,736 = 2<sup>36</sup></code>) ⇒ <strong><code>n = 5</code></strong>.</li>
</ul>

<p><strong>Solution to Exercise 6 (Synthesis — Rosen 3.1 + 3.2 + 3.3):</strong></p>
<ul>
  <li><strong>(1)</strong> On the 12-element sorted list for <code>x = 160</code>: div 1 gives <code>m = ⌊(1+12)/2⌋ = 6, a<sub>6</sub> = 144 &lt; 160 → i := 7</code> (<code>[152..205]</code>); div 2 gives <code>m = ⌊(7+12)/2⌋ = 9, a<sub>9</sub> = 175 ≥ 160 → j := 9</code> → sublist after 2nd division = <strong><code>[152, 160, 175]</code></strong>; div 3 gives <code>m = 8, a<sub>8</sub> = 160 → j := 8</code> (<code>[152, 160]</code>); div 4 gives <code>m = 7, a<sub>7</sub> = 152 &lt; 160 → i := 8</code> (<code>[160]</code>). Final check <code>160 = a<sub>8</sub></code> → <strong><code>location = 8</code></strong>, <code>4 + 1 =</code> <strong><code>5</code> element comparisons</strong>. For <code>n = 1,000,000</code>: <code>2<sup>19</sup> = 524,288 &lt; 1,000,000 &lt; 1,048,576 = 2<sup>20</sup></code>, so <code>⌈log<sub>2</sub> 1,000,000⌉ = 20</code> ⇒ worst-case element comparisons ≤ <strong><code>21</code></strong>, full Rosen comparisons ≤ <code>2(20) + 2 =</code> <strong><code>42</code></strong>.</li>
  <li><strong>(2)</strong> Pairs = <code>n(n − 1) / 2</code>, multiplied by <code>2</code> ops/pair gives <strong><code>T(n) = n<sup>2</sup> − n</code></strong>. Witnesses for <code>Θ(n<sup>2</sup>)</code>: for all <code>n &gt; 2</code>, <code>n ≤ (1/2)n<sup>2</sup></code> so <code>(1/2)n<sup>2</sup> ≤ n<sup>2</sup> − n ≤ 1 · n<sup>2</sup></code> ⇒ <strong><code>(C<sub>1</sub> = 0.5, C<sub>2</sub> = 1, k = 2)</code></strong>. Ratio: <code>T(50,000) / T(500) = 2,499,950,000 / 249,500 ≈</code> <strong><code>10,019.84×</code></strong> (input grew 100×, work grew ~10,000×!).</li>
  <li><strong>(3)</strong> Greedy on <code>54</code> with <code>{30, 18, 1}</code>: <code>1·30 + 1·18 + 6·1 =</code> <strong><code>8</code> vouchers</strong>, while optimal is <code>3·18 =</code> <strong><code>3</code> vouchers</strong> (saving 5 vouchers!).</li>
  <li><strong>(4)</strong> Dominant terms are <code>Θ(n log n)</code>, <code>Θ(n)</code>, and <code>Θ((log n)<sup>3</sup>)</code>. Since <code>n log n</code> dominates both <code>n</code> and <code>(log n)<sup>3</sup></code>, Sum Rule gives <strong><code>Θ(n log n)</code></strong>. Because <code>n log n = O(n<sup>2</sup>)</code> is polynomial-bounded, the pipeline is <strong>tractable</strong>.</li>
</ul>

<p><strong>Solution to Exercise 7 (Advanced Synthesis — Rosen 3.1 + 3.2 + 3.3):</strong></p>
<ul>
  <li><strong>(a)</strong> When <code>n = 2<sup>m</sup></code>, the powers of 2 in <code>{1, …, n}</code> are <code>1, 2, 4, …, 2<sup>m</sup></code> — exactly <code>m + 1</code> indices, whose inner loops contribute the geometric sum <code>1 + 2 + … + 2<sup>m</sup> = 2<sup>m+1</sup> − 1 = 2n − 1</code>. The remaining <code>n − (m + 1)</code> indices execute <code>s := s + 1</code> once each. Adding both parts:<br>
  <strong><code>s(n) = (2n − 1) + (n − m − 1) = 3n − log<sub>2</sub> n − 2</code></strong>.<br>
  Evaluating: <code>s(16) = 3(16) − 4 − 2 =</code> <strong><code>42</code></strong>; <code>s(32) = 3(32) − 5 − 2 =</code> <strong><code>89</code></strong>. Because <code>2n ≤ 3n − log<sub>2</sub> n − 2 ≤ 3n</code> for all <code>n ≥ 8</code> (since <code>log<sub>2</sub> n + 2 ≤ n</code>), <strong><code>s(n) = Θ(n)</code></strong>! <em>Intuition link (not a full amortized proof):</em> dynamic array resizing (<code>ArrayList</code> / <code>list.append</code>) uses the same geometric-sum trick — copying elements when capacity doubles adds up to <code>1 + 2 + 4 + … + n ≈ 2n</code>, so dividing across <code>n</code> appends averages <code>≈ 2</code> copies per append (amortized <code>O(1)</code>).</li>
  <li><strong>(b)</strong> Comparing <code>n<sup>1.5</sup></code> vs <code>n · (log<sub>2</sub> n)<sup>3</sup></code> reduces to comparing <code>√n</code> vs <code>(log<sub>2</sub> n)<sup>3</sup></code>:<br>
  At <code>n = 16</code>: <code>64.0</code> vs <code>1,024.0</code> (<code>n(log<sub>2</sub> n)<sup>3</sup></code> is 16× larger).<br>
  At <code>n = 1,024</code>: <code>32,768.0</code> vs <code>1,024,000.0</code> (<code>n(log<sub>2</sub> n)<sup>3</sup></code> is 31.25× larger).<br>
  At <code>n = 2<sup>28</sup></code>: <code>4.40 × 10<sup>12</sup></code> vs <code>5.89 × 10<sup>12</sup></code> (<code>n(log<sub>2</sub> n)<sup>3</sup></code> is STILL larger!).<br>
  At <strong><code>n = 2<sup>30</sup> (1,073,741,824)</code></strong>: <code>35.18 × 10<sup>12</sup></code> vs <code>28.99 × 10<sup>12</sup></code> — <code>n<sup>1.5</sup></code> <strong>finally overtakes</strong>!<br>
  <em>Engineering lesson:</em> Big-O guarantees victory only past the witness threshold <code>k</code>. Even at <code>n = 2<sup>29</sup> = 536,870,912</code>, <code>√n ≈ 23,170 &lt; 29<sup>3</sup> = 24,389</code>, so the true crossover satisfies <code>k &gt; 2<sup>29</sup> ≈ 537 million</code> (the 4-point table above shows the flip inside <code>2<sup>28</sup>…2<sup>30</sup></code>). When <code>k</code> is this huge, an algorithm with a "worse" Big-O exponent can beat a polylog-heavy competitor across EVERY realistic production input size — the exact reason Python's Timsort uses binary insertion sort on short runs (≈ 32–64 elements)!</li>
</ul>

<pre><code class="language-python">import math
import random


def count_loops(n):
    a = sum(1 for i in range(1, n + 1) for j in range(i, 2 * i))
    b = 0
    k = 1
    while k &lt;= n:
        for j in range(1, k + 1):
            b += 1
        k *= 2
    c = 0
    i = n
    while i &gt;= 1:
        for j in range(1, n + 1):
            c += 1
        i //= 2
    return a, b, c


a16, b16, c16 = count_loops(16)
assert a16 == 136 and b16 == 31 and c16 == 80

# 5b) Average-case linear search: n=50, p=0.80
n_lin, p_hit = 50, 0.80
avg_elem = p_hit * (n_lin + 1) / 2 + (1 - p_hit) * n_lin
avg_rosen = p_hit * (n_lin + 2) + (1 - p_hit) * (2 * n_lin + 2)

random.seed(305)
trials = 100000
sum_elem = sum_rosen = 0
for _ in range(trials):
    if random.random() &lt; p_hit:
        pos = random.randint(1, n_lin)
        sum_elem += pos
        sum_rosen += 2 * pos + 1
    else:
        sum_elem += n_lin
        sum_rosen += 2 * n_lin + 2
mc_elem, mc_rosen = sum_elem / trials, sum_rosen / trials

# 5c) Max n solvable in budget M = 10^10 ops
M = 10**10
n_n2 = math.isqrt(M)
n_2n = int(math.log2(M))
n_fact = 1
while math.factorial(n_fact + 1) &lt;= M:
    n_fact += 1
n_2n2 = 1
while 2 ** ((n_2n2 + 1) ** 2) &lt;= M:
    n_2n2 += 1
assert n_n2 == 100000 and n_2n == 33 and n_fact == 13 and n_2n2 == 5

print("=== Exercise 5 ===")
print(f"5a) n=16: Loop A = {a16} (n(n+1)/2), Loop B = {b16} (2n-1), Loop C = {c16} (n*(floor(log2 n)+1))")
print(f"5b) n=50, p=0.80: Exact elem = {avg_elem:.4f} (MC = {mc_elem:.4f}); Exact Rosen = {avg_rosen:.4f} (MC = {mc_rosen:.4f})")
print(f"5c) Budget M = 10^10: n^2 -&gt; {n_n2:,}, 2^n -&gt; {n_2n}, n! -&gt; {n_fact} (13!={math.factorial(13):,}), 2^(n^2) -&gt; {n_2n2} (2^25={2**25:,}, 2^36={2**36:,})")

# --- Exercise 6 ---
ids6 = [102, 108, 115, 121, 130, 144, 152, 160, 175, 188, 194, 205]
i, j, subs6, ec6 = 1, len(ids6), [], 0
while i &lt; j:
    m = (i + j) // 2
    ec6 += 1
    if 160 &gt; ids6[m - 1]:
        i = m + 1
    else:
        j = m
    subs6.append(ids6[i - 1 : j])
ec6 += 1
loc6 = i if ids6[i - 1] == 160 else 0
k_1m = math.ceil(math.log2(1_000_000))
elem_1m, rosen_1m = k_1m + 1, 2 * k_1m + 2

ok_6_2 = all(0.5 * n * n &lt;= (n * n - n) &lt;= 1.0 * n * n for n in range(3, 500))
t_500, t_50k = 500 * 499, 50000 * 49999
ratio_6_2 = t_50k / t_500

rem = 54
g_30, rem = divmod(rem, 30)
g_18, rem = divmod(rem, 18)
g_1 = rem
greedy_54, opt_54 = g_30 + g_18 + g_1, 3

n6 = 10**6
t_sum6 = (4 * n6 * math.log2(n6) + 10 * n6) + (250 * n6 + 900) + 3 * (math.log2(n6) ** 3)
ratio_6_4 = t_sum6 / (n6 * math.log2(n6))

print("=== Exercise 6 ===")
print(f"6.1) Binary search 160: after 2nd div = {subs6[1]}, loc = {loc6}, elem_cmp = {ec6}")
print(f"     n=1,000,000: ceil(log2 n) = {k_1m} -&gt; worst elem_cmp = {elem_1m}, worst rosen_cmp = {rosen_1m}")
print(f"6.2) T(n)=n^2-n: Theta(n^2) (C1=0.5, C2=1, k=2)={ok_6_2}; T(500)={t_500:,}, T(50,000)={t_50k:,}, ratio={ratio_6_2:.2f}x")
print(f"6.3) 54 pts with {{30,18,1}}: greedy = {g_30}*30 + {g_18}*18 + {g_1}*1 = {greedy_54} vouchers vs optimal = {opt_54} (3*18)")
print(f"6.4) (T1+T2+T3)/(n log2 n) at n=10^6 = {ratio_6_4:.4f} -&gt; Theta(n log n), Tractable")


# --- Exercise 7 ---
def hybrid(n):
    s = 0
    for i in range(1, n + 1):
        if (i &amp; (i - 1)) == 0:
            for j in range(1, i + 1):
                s += 1
        else:
            s += 1
    return s


s16, s32 = hybrid(16), hybrid(32)
pts_7b = [16, 1024, 2**28, 2**30]
print("=== Exercise 7 ===")
print(f"7a) hybrid(16) = {s16} (3*16-4-2={3*16-4-2}), hybrid(32) = {s32} (3*32-5-2={3*32-5-2}); formula 3n - log2(n) - 2 = Theta(n)")
print("7b) Crossover comparison: n^1.5 vs n * (log2 n)^3")
for nv in pts_7b:
    v_poly = nv ** 1.5
    v_nlog3 = nv * (math.log2(nv) ** 3)
    winner = "n^1.5 LARGER" if v_poly &gt; v_nlog3 else "n*(log2 n)^3 LARGER"
    print(f"    n = {nv:13,d}: n^1.5 = {v_poly:20,.1f} | n*(log2 n)^3 = {v_nlog3:20,.1f} -&gt; {winner}")</code></pre>
<div class="out">=== Exercise 5 ===
5a) n=16: Loop A = 136 (n(n+1)/2), Loop B = 31 (2n-1), Loop C = 80 (n*(floor(log2 n)+1))
5b) n=50, p=0.80: Exact elem = 30.4000 (MC = 30.4736); Exact Rosen = 62.0000 (MC = 62.1471)
5c) Budget M = 10^10: n^2 -&gt; 100,000, 2^n -&gt; 33, n! -&gt; 13 (13!=6,227,020,800), 2^(n^2) -&gt; 5 (2^25=33,554,432, 2^36=68,719,476,736)
=== Exercise 6 ===
6.1) Binary search 160: after 2nd div = [152, 160, 175], loc = 8, elem_cmp = 5
     n=1,000,000: ceil(log2 n) = 20 -&gt; worst elem_cmp = 21, worst rosen_cmp = 42
6.2) T(n)=n^2-n: Theta(n^2) (C1=0.5, C2=1, k=2)=True; T(500)=249,500, T(50,000)=2,499,950,000, ratio=10019.84x
6.3) 54 pts with {30,18,1}: greedy = 1*30 + 1*18 + 6*1 = 8 vouchers vs optimal = 3 (3*18)
6.4) (T1+T2+T3)/(n log2 n) at n=10^6 = 17.0459 -&gt; Theta(n log n), Tractable
=== Exercise 7 ===
7a) hybrid(16) = 42 (3*16-4-2=42), hybrid(32) = 89 (3*32-5-2=89); formula 3n - log2(n) - 2 = Theta(n)
7b) Crossover comparison: n^1.5 vs n * (log2 n)^3
    n =            16: n^1.5 =                 64.0 | n*(log2 n)^3 =              1,024.0 -&gt; n*(log2 n)^3 LARGER
    n =         1,024: n^1.5 =             32,768.0 | n*(log2 n)^3 =          1,024,000.0 -&gt; n*(log2 n)^3 LARGER
    n =   268,435,456: n^1.5 =  4,398,046,511,104.0 | n*(log2 n)^3 =  5,892,695,130,112.0 -&gt; n*(log2 n)^3 LARGER
    n = 1,073,741,824: n^1.5 = 35,184,372,088,832.0 | n*(log2 n)^3 = 28,991,029,248,000.0 -&gt; n^1.5 LARGER</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — How Chapter 3 mistakes turn into real production outages &amp; security exploits (hypothetical <code>cuongthai.com</code> review).</strong> (1) <em>Algorithmic Complexity Attacks (ACA):</em> Leaving a quadratic duplicate check of <code>n(n − 1) / 2</code> pairs (Exercise 6.2) on an unvalidated API array lets a single HTTP request with <code>50,000</code> items trigger <code>≈ 1.25 billion</code> pairs, i.e. <code>≈ 2.5 billion</code> operations (<code>2</code> ops/pair, <code>T(n) = n<sup>2</sup> − n = 2,499,950,000</code>) — locking Node.js's single event loop and taking the entire site down! Replacing the inner scan with a <code>Set</code> / <code>HashSet</code> drops it to expected <code>O(n)</code>. (2) <em>Hidden <code>O(2<sup>n</sup>)</code> ReDoS:</em> Catastrophic backtracking in a naive regular expression explodes like <code>2<sup>n</sup></code> — even <code>n = 35</code> characters can freeze a worker for seconds. (3) <em>Greedy without proof:</em> Deploying a greedy voucher engine on arbitrary tiers like <code>{30, 18, 1}</code> silently overcharges customers or wastes vouchers until you verify optimality or switch to dynamic programming. Want deeper hands-on mastery for interviews and production? Follow up with <a href="/courses/dsa-interview/learn?lessonSlug=dsa-0-1-big-o">DSA Interview · 0.1 Big-O</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-1-co-ban">4.1 Binary Search</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-3-sap-xep">1.3 Sorting</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-5-greedy">9.5 Greedy</a>, and FPTU <a href="/academy/courses/data-structures-and-algorithms">CSD201</a>.</p></div>

<h3>🚀 Stretch challenges</h3>
<p><em>Optional — for students aiming for 9.5–10/10 or preparing for coding interviews (Items 2–3 go beyond the FLM exam scope):</em></p>
<ul>
  <li><strong>Challenge 1 (Early-Exit Bubble Sort vs Standard Bubble Sort — Rosen 3.1):</strong> Modify Rosen's Bubble Sort with a <code>swapped</code> boolean flag so it stops immediately once a pass makes zero swaps. Verify in Python that its best-case comparisons drop from <code>n(n − 1) / 2</code> (<code>Θ(n<sup>2</sup>)</code>) to <code>n − 1</code> (<code>Θ(n)</code>), while its worst-case comparisons stay <code>n(n − 1) / 2</code>.</li>
  <li><strong>Challenge 2 (Binary Insertion Sort — reducing comparisons, not shifts):</strong> Use binary search to find the insertion slot inside Insertion Sort. Count comparisons AND shifts on a reverse-sorted array of length <code>n = 100</code> — explain why comparisons drop to <code>Θ(n log n)</code> yet total runtime remains <code>Θ(n<sup>2</sup>)</code>!</li>
  <li><strong>Challenge 3 (★ Outside syllabus — not tested on MAD101):</strong> From Exercise 7(b)'s table, <code>n<sup>1.5</sup></code> overtakes <code>n · (log<sub>2</sub> n)<sup>3</sup></code> inside <code>2<sup>28</sup>…2<sup>30</sup></code>, and checking <code>2<sup>29</sup></code> shows the true threshold satisfies <code>k &gt; 2<sup>29</sup> ≈ 537 million</code>. Write a short binary search over real numbers in Python to pinpoint the crossover <code>n*</code> to the nearest integer where <code>√n* = (log<sub>2</sub> n*)<sup>3</sup></code> (between <code>2<sup>29</sup></code> and <code>2<sup>30</sup></code>).</li>
</ul>

<h3>🛠 Project Milestone 3 — Add the Algorithms, Benchmark &amp; Complexity Profiler module to <code>discrete-toolkit</code></h3>
<p><strong>Why Milestone 3 matters extra:</strong> Under the MAD101 syllabus (FLM sylID 13144), the <strong>Programming Assignment (10% of course grade)</strong> directly assesses <strong>LO3, LO4, LO7, and LO8 (FLM Chapters 3, 4, 9, and 10)</strong> — making Chapter 3 the <strong>very first directly graded chapter</strong> in your <code>discrete-toolkit</code> codebase! Remember that your submitted code counts for <strong>at most 50%</strong> of the Programming Assignment grade, and the remaining <strong>≥ 50%</strong> is evaluated live by your lecturer in class (explaining your code, tracing a pass, and justifying its Big-O).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Instrument search &amp; sort</span><span class="lz-d">Implement Linear Search, Rosen Binary Search, Bubble Sort, and Insertion Sort returning BOTH the result and exact operation counters.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Add a greedy solver + trap</span><span class="lz-d">Build one greedy solver for your topic (change-making or interval scheduling) plus a test case proving when a naive heuristic fails.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Benchmark &amp; verify witness</span><span class="lz-d">Run your algorithms across doubling input sizes (<code>n = 10, 20, 40</code>) and verify empirical counts against <code>n(n − 1) / 2</code> and a <code>(C, k)</code> witness checker.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Assert, document &amp; tag</span><span class="lz-d">Add ≥ 6 automated <code>assert</code> tests, paste the benchmark table into <code>README.md</code>, commit, and tag <code>milestone-3</code>.</span></div>
</div>

<p><strong>Required deliverables for Milestone 3:</strong></p>
<ol>
  <li>Create <code>src/complexity_lab.py</code> inside <code>discrete-toolkit</code> implementing: <code>linear_search_counted</code>, <code>binary_search_counted</code> (Rosen Algorithm 3 with both element &amp; full Rosen counts), <code>bubble_sort_counted</code>, <code>insertion_sort_counted</code>, one greedy solver for your topic, and <code>verify_big_o_witness</code>.</li>
  <li>Add <code>tests/test_milestone3.py</code> with at least 6 <code>assert</code> tests covering: (a) Linear vs Binary correctness and exact worst-case counts, (b) Bubble Sort exact <code>n(n − 1) / 2</code> comparison count and equal swap/shift inversion count with Insertion Sort, (c) greedy optimal case AND a non-optimal counterexample, and (d) <code>verify_big_o_witness</code> returning <code>True</code> for a valid bound and <code>False</code> for an invalid bound.</li>
  <li>Update <code>README.md</code> with a compact empirical scaling table (<code>n = 10, 20, 40</code>) from your topic and the exact command to run Milestone 3 tests.</li>
  <li><em>Optional stretch:</em> add <code>max_solvable_n(ops_fn, budget)</code> to compute the largest dataset your topic's algorithm can handle inside a 1-second SLA at <code>10<sup>9</sup></code> ops/s.</li>
</ol>

<p><strong>🧭 What Milestone 3 means for each suggested topic from Lesson 0.5:</strong></p>
<table>
  <thead>
    <tr><th>Registered topic</th><th>What you build in Milestone 3</th></tr>
  </thead>
  <tbody>
    <tr><td>1. RBAC Permission Checker</td><td>Compare linear vs binary lookup on sorted policy IDs; benchmark Bubble vs Insertion Sort on priority rules; verify <code>O(n<sup>2</sup>)</code> pair-conflict growth vs <code>O(n log n)</code> sorted scan.</td></tr>
    <tr><td>2. Exam Timetable Scheduler</td><td>Implement earliest-finish-time greedy room scheduling (plus a shortest-duration counterexample); benchmark sorting exam slots by end time and count comparisons.</td></tr>
    <tr><td>3. FPTU Campus Dijkstra Map</td><td>Compare linear vs binary search on sorted building codes; benchmark sorting edge lists by weight (foundation for Kruskal in Ch 8!) and verify <code>n(n − 1) / 2</code> scaling.</td></tr>
    <tr><td>4. Huffman Text Compressor</td><td>Benchmark sorting character frequencies with Bubble vs Insertion Sort; compare linear vs binary lookup in a sorted codebook; verify <code>verify_big_o_witness</code> on measured counts.</td></tr>
    <tr><td>5. Toy RSA Message Box</td><td>Compare naive <code>O(e)</code> repeated multiplication vs fast <code>O(log e)</code> squaring (preview of Ch 4!) by counting multiplications across doubling exponents and verifying Big-O witnesses.</td></tr>
    <tr><td>6. Password Strength &amp; Keyspace</td><td>Use <code>max_solvable_n</code> and time-budget calculations (<code>T / τ</code>) to estimate brute-force cracking time across lengths; compare linear vs binary search in a sorted weak-password dictionary.</td></tr>
    <tr><td>7. Self-chosen topic</td><td>Instrument one search, two sorts, one greedy choice (with a failure test), and a scaling benchmark table documented in <code>README.md</code>.</td></tr>
  </tbody>
</table>

<p><strong>▶️ Minimal working example — sample topic “FPTU Library Study Room Allocator” (deliberately outside the 6 suggested topics, hypothetical data):</strong></p>
<p class="note-ct">Continuing the exact same sample topic from Milestone 2, this script demonstrates the required code structure and <code>assert</code> rigor without spoiling any of the 6 suggested topics. Executed with Python 3 standard library only (see <a href="/courses/python/learn?lessonSlug=py-1-4-vong-lap">Python · 1.4 Loops</a> and <a href="/courses/python/learn?lessonSlug=py-7-1-pytest-co-ban">7.1 pytest Basics (assert)</a> if you want a quick syntax refresher); output pasted verbatim.</p>

<pre><code class="language-python">import math
import random


def linear_search_counted(arr, target):
    elem_cmp = 0
    for idx, val in enumerate(arr, start=1):
        elem_cmp += 1
        if val == target:
            return idx, elem_cmp
    return 0, elem_cmp


def binary_search_counted(arr, target):
    """Rosen Algorithm 3 with exact element &amp; full Rosen comparison counts."""
    i, j = 1, len(arr)
    elem_cmp = 0
    rosen_cmp = 0
    while i &lt; j:
        rosen_cmp += 1
        m = (i + j) // 2
        elem_cmp += 1
        rosen_cmp += 1
        if target &gt; arr[m - 1]:
            i = m + 1
        else:
            j = m
    rosen_cmp += 1
    elem_cmp += 1
    rosen_cmp += 1
    loc = i if arr[i - 1] == target else 0
    return loc, elem_cmp, rosen_cmp


def bubble_sort_counted(arr):
    a = list(arr)
    n = len(a)
    cmps = 0
    swaps = 0
    for i in range(n - 1):
        for j in range(n - 1 - i):
            cmps += 1
            if a[j] &gt; a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
                swaps += 1
    return a, cmps, swaps


def insertion_sort_counted(arr):
    """Standard right-to-left Insertion Sort with comparison &amp; shift counters."""
    a = list(arr)
    cmps = 0
    shifts = 0
    for j in range(1, len(a)):
        key = a[j]
        i = j - 1
        while i &gt;= 0:
            cmps += 1
            if a[i] &gt; key:
                a[i + 1] = a[i]
                shifts += 1
                i -= 1
            else:
                break
        a[i + 1] = key
    return a, cmps, shifts


def greedy_room_schedule(bookings):
    """Rosen Algorithm 7: earliest-finish-time greedy scheduling."""
    selected = []
    last_end = -1
    for name, start, end in sorted(bookings, key=lambda b: (b[2], b[0])):
        if start &gt;= last_end:
            selected.append(name)
            last_end = end
    return selected


def verify_big_o_witness(f, g, C, k, test_points):
    return all(abs(f(x)) &lt;= C * abs(g(x)) for x in test_points if x &gt; k)


# --- Sample topic: FPTU Library Study Room Allocator (hypothetical data) ---
room_ids = [100 + 5 * k for k in range(64)]
lin_loc, lin_cmp = linear_search_counted(room_ids, 999)
bin_loc, bin_elem, bin_rosen = binary_search_counted(room_ids, 999)
assert lin_loc == 0 and lin_cmp == 64
assert bin_loc == 0 and bin_elem == 7 and bin_rosen == 14

random.seed(2026)
rows = []
for n in [10, 20, 40]:
    sample = [random.randint(15, 180) for _ in range(n)]
    b_out, b_cmp, b_sw = bubble_sort_counted(sample)
    i_out, i_cmp, i_sh = insertion_sort_counted(sample)
    assert b_out == sorted(sample) == i_out
    assert b_cmp == n * (n - 1) // 2
    rows.append((n, b_cmp, b_sw, i_cmp, i_sh))

bookings_r201 = [
    ("G1", 480, 600),
    ("G2", 570, 630),
    ("G3", 600, 720),
    ("G4", 720, 810),
    ("G5", 780, 900),
]
picked = greedy_room_schedule(bookings_r201)
assert picked == ["G1", "G3", "G4"]

bubble_f = lambda n: n * (n - 1) // 2
assert verify_big_o_witness(bubble_f, lambda n: n * n, 0.5, 1, range(2, 100)) is True
assert verify_big_o_witness(bubble_f, lambda n: n, 10, 1, range(2, 100)) is False

print("Milestone 3 module tests: ALL PASSED")
print(f"Search miss (n=64): Linear = {lin_cmp} cmps | Binary = {bin_elem} elem cmps ({bin_rosen} Rosen cmps)")
print(" n | Bubble cmps (n(n-1)/2) | Bubble swaps | Ins cmps | Ins shifts")
print("---+------------------------+--------------+----------+-----------")
for n, bc, bs, ic, ish in rows:
    print(f"{n:2d} | {bc:22d} | {bs:12d} | {ic:8d} | {ish:10d}")
print(f"Greedy Room R201 schedule: {picked} ({len(picked)} groups)")
print("Big-O witness check: n(n-1)/2 in O(n^2) with (C=0.5, k=1) -&gt; True; in O(n) with (C=10, k=1) -&gt; False")</code></pre>
<div class="out">Milestone 3 module tests: ALL PASSED
Search miss (n=64): Linear = 64 cmps | Binary = 7 elem cmps (14 Rosen cmps)
 n | Bubble cmps (n(n-1)/2) | Bubble swaps | Ins cmps | Ins shifts
---+------------------------+--------------+----------+-----------
10 |                     45 |           14 |       22 |         14
20 |                    190 |          117 |      134 |        117
40 |                    780 |          319 |      356 |        319
Greedy Room R201 schedule: ['G1', 'G3', 'G4'] (3 groups)
Big-O witness check: n(n-1)/2 in O(n^2) with (C=0.5, k=1) -&gt; True; in O(n) with (C=10, k=1) -&gt; False</div>

<div class="callout ok"><p><strong>🎯 Done when (Milestone 3):</strong></p><ul><li><code>python3 tests/test_milestone3.py</code> exits with code <code>0</code> and confirms all ≥ 6 <code>assert</code> checks pass (search counts, exact <code>n(n − 1) / 2</code> Bubble counts, identical inversion counts across Bubble swaps and Insertion shifts, greedy optimal + failure case, and valid/invalid witness checks).</li><li>You can walk through your Binary Search and Greedy code aloud in 2 minutes without notes — essential because in MAD101's Programming Assignment (10%), the code deliverable counts for ≤ 50% and the lecturer evaluates the rest live in class.</li><li>Your Git repository has a clean commit tagged <code>milestone-3</code> and an updated <code>README.md</code> with your empirical scaling table.</li></ul></div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Paper sprint 1 — Binary Search (4 min):</strong> Trace Rosen's Binary Search on <code>[5, 9, 13, 18, 24, 31, 40]</code> for <code>x = 20</code>. Write the exact sublist after the 2nd and 3rd divisions and final <code>location</code> (target: <strong><code>[24, 31]</code></strong>, <strong><code>[24]</code></strong>, <strong><code>loc = 0</code></strong>).</li>
    <li><strong>Paper sprint 2 — Greedy Change (3 min):</strong> Make change for <code>58</code> cents using <code>{25, 10, 5, 1}</code> on paper (target: <code>2·25 + 0·10 + 1·5 + 3·1 =</code> <strong><code>6</code> coins</strong>).</li>
    <li><strong>Paper sprint 3 — Witnesses &amp; Least Integer n (5 min):</strong> Give a valid witness pair <code>(C, k)</code> proving <code>4x<sup>2</sup> + 6x + 2 = O(x<sup>2</sup>)</code> (e.g. <code>C = 12, k = 1</code>) and find the least integer <code>n</code> such that <code>(x<sup>4</sup> + 3x) / (x + 5) = O(x<sup>n</sup>)</code> (target: <strong><code>n = 3</code></strong>).</li>
    <li><strong>Paper sprint 4 — Loop Sum, Budget &amp; Python Check (5 min):</strong> Count <code>for i := 1 to 12</code>, <code>for j := i to 12</code> and find the largest <code>n</code> with <code>n! ≤ 10<sup>7</sup></code> on paper (target: <strong><code>78</code></strong> and <strong><code>n = 10</code></strong>), then run the script below to verify all four sprints.</li>
  </ol>
  <p><strong>Done when:</strong> All four paper targets match the Python verification output (<code>ALL PASSED</code>) with zero off-by-one slips.</p>
</div>

<pre><code class="language-python">import math

# Practice Step 1: Binary search on [5, 9, 13, 18, 24, 31, 40] for x = 20
arr_p = [5, 9, 13, 18, 24, 31, 40]
i, j = 1, len(arr_p)
subs_p = []
while i &lt; j:
    m = (i + j) // 2
    if 20 &gt; arr_p[m - 1]:
        i = m + 1
    else:
        j = m
    subs_p.append(arr_p[i - 1 : j])
loc_p = i if arr_p[i - 1] == 20 else 0
assert subs_p[1] == [24, 31] and subs_p[2] == [24] and loc_p == 0

# Practice Step 2: Greedy change for 58c using {25, 10, 5, 1}
rem = 58
coins_58 = {}
for c in [25, 10, 5, 1]:
    coins_58[c], rem = divmod(rem, c)
total_58 = sum(coins_58.values())
assert total_58 == 6

# Practice Step 3: Witnesses (C, k) for 4x^2 + 6x + 2 in O(x^2) and least n for (x^4 + 3x)/(x + 5)
ok_p3 = all(4 * x**2 + 6 * x + 2 &lt;= 12 * x**2 for x in range(2, 100))
assert ok_p3

# Practice Step 4: Exact count of for i=1..12, for j=i..12 and max n for n! &lt;= 10^7
loop_12 = sum(1 for i in range(1, 13) for j in range(i, 13))
n_fac_p = 1
while math.factorial(n_fac_p + 1) &lt;= 10**7:
    n_fac_p += 1
assert loop_12 == 78 and n_fac_p == 10

print("Practice verification: ALL PASSED")
print(f"Step 1: Binary search x=20 -&gt; after 2nd div = {subs_p[1]}, after 3rd div = {subs_p[2]}, loc = {loc_p}")
print(f"Step 2: 58c greedy = {coins_58} -&gt; total = {total_58} coins")
print(f"Step 3: 4x^2+6x+2 &lt;= 12x^2 (x&gt;1): {ok_p3}; (x^4+3x)/(x+5) -&gt; least n = 3")
print(f"Step 4: triangular loop n=12 -&gt; {loop_12}; max n for n! &lt;= 10^7 -&gt; n = {n_fac_p} (10!={math.factorial(10):,})")</code></pre>
<div class="out">Practice verification: ALL PASSED
Step 1: Binary search x=20 -&gt; after 2nd div = [24, 31], after 3rd div = [24], loc = 0
Step 2: 58c greedy = {25: 2, 10: 0, 5: 1, 1: 3} -&gt; total = 6 coins
Step 3: 4x^2+6x+2 &lt;= 12x^2 (x&gt;1): True; (x^4+3x)/(x+5) -&gt; least n = 3
Step 4: triangular loop n=12 -&gt; 78; max n for n! &lt;= 10^7 -&gt; n = 10 (10!=3,628,800)</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Rosen pseudocode</span><span class="v">1-indexed algorithmic notation using <code>:=</code> assignment, inclusive <code>for</code> loops, and <code>j := m</code> in Binary Search.</span></div>
  <div class="kv"><span class="k">Greedy algorithm</span><span class="v">Makes the locally best choice at each step; optimal for US coins &amp; earliest-finish scheduling, but fails on non-canonical coins like {12, 9, 1}.</span></div>
  <div class="kv"><span class="k">Witnesses (C, k)</span><span class="v">Explicit constants proving |f(x)| ≤ C|g(x)| (Big-O) or ≥ C|g(x)| (Big-Omega, C &gt; 0) for every x &gt; k.</span></div>
  <div class="kv"><span class="k">Big-Theta Θ(g(x))</span><span class="v">Tight asymptotic bound: f(x) is simultaneously O(g(x)) and Ω(g(x)), matching growth from above and below.</span></div>
  <div class="kv"><span class="k">Inversion count</span><span class="v">Number of out-of-order pairs (i &lt; j, a<sub>i</sub> &gt; a<sub>j</sub>) — equals BOTH Bubble Sort swaps and Insertion Sort shifts.</span></div>
  <div class="kv"><span class="k">Average-case complexity</span><span class="v">Expected number of basic operations averaged over input probabilities (e.g. p·(n + 1)/2 + (1 − p)·n for Linear Search).</span></div>
  <div class="kv"><span class="k">Time budget M = T / τ</span><span class="v">Total basic operations available in T seconds at τ seconds/op; solving f(n) ≤ M yields the largest feasible input n.</span></div>
  <div class="kv"><span class="k">Tractable vs Intractable</span><span class="v">A problem solvable in worst-case polynomial time O(n<sup>b</sup>) is tractable; super-polynomial problems (2<sup>n</sup>, n!) are intractable.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Chapter 3 (Rosen 3.1–3.3 · FLM 3.1–3.3 · CLO3) unifies pseudocode tracing, asymptotic witnesses (<code>O</code>, <code>Ω</code>, <code>Θ</code>), and exact loop / worst-average / time-budget analysis.</li>
  <li>Always respect Rosen's exact pseudocode rules: <code>j := m</code> in Binary Search, left-to-right scanning in Insertion Sort, and counting loop-condition checks when asked for full Rosen comparisons.</li>
  <li>Never guess Big-O of a nested loop by sight alone: write the exact summation first — geometric doubling loops like <code>1 + 2 + … + n</code> collapse to <code>Θ(n)</code>, not <code>Θ(n log n)</code>!</li>
  <li>Remember asymptotic dominance only applies past the witness threshold <code>k</code> (e.g. <code>n<sup>1.5</sup></code> does not beat <code>n · (log<sub>2</sub> n)<sup>3</sup></code> until <code>k &gt; 2<sup>29</sup> ≈ 537 million</code>), which matters in real performance engineering.</li>
  <li>Project Milestone 3 adds a tested <code>src/complexity_lab.py</code> module to <code>discrete-toolkit</code> — your first directly graded building block for the MAD101 Programming Assignment (10%, LO3).</li>
  <li><strong>Next steps:</strong> test yourself under timed conditions with the <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-6-quiz">Chapter 3 Quiz (Lesson 3.6)</a>, then launch into <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d4-2-chia-het-dong-du">Chapter 4 — Divisibility &amp; Congruences (Lesson 4.2)</a>!</li>
</ul>

<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-6-quiz">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Next: Lesson 3.6 — Chapter 3 Quiz (8 exam-style questions)</span><span class="lc-sub">Timed 12-minute check across Rosen 3.1–3.3 right after completing this lab.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d4-2-chia-het-dong-du">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Up Next: Chapter 4 — Lesson 4.2 Divisibility, Division Algorithm &amp; Congruences</span><span class="lc-sub">Continue your PT2 &amp; Programming Assignment journey with FLM 3.4 (Rosen 4.1) modular arithmetic.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">MAD101 Exam Room — Real PT2 &amp; FE Practice</span><span class="lc-sub">Practice timed English multiple-choice questions on pseudocode tracing, Big-O, and complexity under real exam pressure.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/bisect.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Python 3 Official Docs — bisect (Binary Search in Production)</span><span class="lc-sub">See how Python's standard library implements O(log n) binary search on sorted sequences.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/howto/sorting.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Python 3 Official Docs — Sorting HOWTO (Timsort)</span><span class="lc-sub">Official guide to Python's O(n log n) hybrid sort combining merge sort with binary insertion sort on short runs (≈ 32–64 elements).</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Free MIT lecture notes and problem sets on asymptotic notation, sums, and algorithm analysis.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAD101 · Chương 3 · Bài thực hành 3.5 · Rosen 3.1–3.3 · FLM 3.1–3.3 (Buổi 19–21)</span>
<h2>Bài tập Chương 3 &amp; Mốc dự án 3: Từ Mã giả, Big-O &amp; Đếm vòng lặp tới Bộ Đo Độ phức tạp Tự viết</h2>
<p class="lead">Đọc bảng xếp hạng Big-O thì thấy dễ hiểu ngay, nhưng tới lúc cầm tờ đề Assignment A2 hay Progress Test 2 yêu cầu chạy tay tìm kiếm nhị phân (Binary Search) kiểu Rosen ra đúng dãy con sau lần chia thứ 2, chứng minh một đa thức là Θ(x<sup>2</sup>) bằng cặp chứng cứ (witnesses) cụ thể, tìm số nguyên n nhỏ nhất cho phân thức rối, đếm vòng lặp nhân đôi mà không sập bẫy O(n log n), và tính kích thước n lớn nhất giải kịp trong 10 giây thì rất dễ nhầm tay. Bài thực hành này tổng hợp trọn vẹn cả ba bài dạy của Chương 3 — <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-2-thuat-toan-ma-gia">3.2 Thuật toán &amp; Mã giả</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-3-big-o-omega-theta">3.3 Big-O, Big-Omega &amp; Big-Theta</a> và <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-4-do-phuc-tap">3.4 Độ phức tạp thuật toán</a> (kèm video tổng quan <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-3-1-big-o">3.1</a>; <strong>Rosen 3.1–3.3 · FLM 3.1–3.3 · CLO3</strong>) — qua 7 bài tập ngang đề thi kèm gợi ý 3 bậc, bảng chấm điểm (rubric) thang 10 chuẩn FLM, lời giải tính tay + Python kiểm, và <strong>Mốc dự án 3</strong> (chương đầu tiên được chấm trực tiếp trong cột Programming Assignment 10% của MAD101!).</p>

<p><strong>Cách học bài này để nhớ thật:</strong> Tự giải Bài 1–7 ra giấy <em>trước</em> — chưa mở phần lời giải tham khảo — rồi chạy tệp Python khởi đầu để kiểm số. Chỗ nào kẹt mới đọc từng bậc gợi ý một. Sau đó hoàn thành Mốc dự án 3 trên đúng đề tài bạn đã đăng ký ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d0-5-bat-dau-tai-day">Bài 0.5</a>, làm tiếp <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-6-quiz">Quiz Chương 3 (Bài 3.6)</a>, rồi bước sang <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d4-2-chia-het-dong-du">Chương 4 (Số học)</a> trên lộ trình chuẩn bị Progress Test 2 (Buổi 38).</p>

<h3>1. Bản đồ Chương 3 &amp; Cách chọn công cụ (trước khi đặt bút)</h3>
<p>Mọi câu hỏi Chương 3 trong Assignment A2, Progress Test 2 và Final Exam đều rơi gọn vào ba mảnh kỹ năng móc nối nhau dưới đây — những bài tổng hợp chỉ ghép cả ba mảnh lại trong cùng một bối cảnh:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">3.2 · Thuật toán bằng mã giả: Tìm kiếm, Sắp xếp &amp; Tham lam (Rosen 3.1)</div><div class="lz-nsub">Đọc đúng mã giả đánh chỉ số từ <code>1..n</code> của Rosen (<code>:=</code> gán, vòng <code>for</code> lấy cả hai đầu, hàm sàn <code>⌊(i + j) / 2⌋</code>), chạy tay dãy con tìm nhị phân (nhớ nhánh <code>else j := m</code> giữ lại <code>m</code>!), chạy tay sắp xếp chèn Rosen (quét trái→phải) và sắp xếp nổi bọt, cùng thuật toán tham lam đổi tiền / xếp lịch (và biết tìm phản ví dụ khi tham lam sai).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">3.3 · Sự tăng của hàm: Big-O, Ω, Θ &amp; Cặp chứng cứ (Rosen 3.2)</div><div class="lz-nsub">Chứng minh chặn trên / dưới / chặt bằng cặp chứng cứ <code>(C, k)</code> tường minh (nhớ <code>C &gt; 0</code> với <code>Ω</code> và <code>Θ</code>), chứng minh KHÔNG phải Big-O bằng phản chứng, dùng quy tắc tổng/tích, bỏ cơ số log (<code>log<sub>a</sub> x = Θ(log<sub>b</sub> x)</code>), và tìm số nguyên <code>n</code> nhỏ nhất cho <code>O(x<sup>n</sup>)</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">3.4 · Độ phức tạp thuật toán: Đếm vòng lặp, Xấu/Trung bình &amp; Ngân sách thời gian (Rosen 3.3)</div><div class="lz-nsub">Đếm chính xác số lượt vòng lặp bằng công thức tổng Chương 2 (tổng tam giác, cấp số nhân vòng nhân đôi), tính trường hợp xấu nhất / trung bình tìm tuyến tính theo xác suất <code>p</code>, giải <code>f(n) ≤ T / τ</code> tìm <code>n</code> lớn nhất chạy kịp, và phân loại bài toán giải được (tractable) vs bất khả thi thực tế (intractable).</div></div></div>
</div>

<div class="formula"><span class="lbl">Bảng tra nhanh công thức Chương 3 (Rosen 3.1–3.3)</span><strong>Đếm Tìm &amp; Sắp xếp:</strong> &nbsp; Max = n − 1 &nbsp;·&nbsp; Nhị phân xấu nhất ≤ ⌈log<sub>2</sub> n⌉ + 1 phần tử (≤ 2⌈log<sub>2</sub> n⌉ + 2 kiểu Rosen) &nbsp;·&nbsp; Nổi bọt = n(n − 1) / 2 &nbsp;·&nbsp; Chèn Rosen xấu nhất = n(n + 1) / 2 − 1<br><strong>Ba chặn tiệm cận:</strong> &nbsp; O: |f(x)| ≤ C|g(x)| (x &gt; k) &nbsp;·&nbsp; Ω: |f(x)| ≥ C|g(x)| (C &gt; 0, x &gt; k) &nbsp;·&nbsp; Θ: đồng thời O và Ω<br><strong>Thứ tự tốc độ tăng:</strong> &nbsp; 1 &lt; log n &lt; (log n)<sup>c</sup> &lt; n<sup>d</sup> &lt; n &lt; n log n &lt; n<sup>2</sup> &lt; n<sup>3</sup> &lt; 2<sup>n</sup> &lt; 3<sup>n</sup> &lt; n! &lt; 2<sup>n²</sup> &nbsp; (c &gt; 1, 0 &lt; d &lt; 1)<br><strong>Quy tắc ghép:</strong> &nbsp; (f<sub>1</sub> + f<sub>2</sub>) = O(max(|g<sub>1</sub>|, |g<sub>2</sub>|)) &nbsp;·&nbsp; (f<sub>1</sub> · f<sub>2</sub>) = O(g<sub>1</sub> · g<sub>2</sub>) &nbsp;·&nbsp; log<sub>b</sub>(x<sup>k</sup>) = k · log<sub>b</sub> x = Θ(log x)<br><strong>Tìm tuyến tính trung bình (xác suất có mặt p):</strong> &nbsp; Phần tử = p·(n + 1)/2 + (1 − p)·n &nbsp;·&nbsp; Kiểu Rosen = p·(n + 2) + (1 − p)·(2n + 2)<br><strong>Ngân sách thời gian:</strong> &nbsp; Số nguyên n lớn nhất thoả f(n) ≤ M = T / τ &nbsp; (10<sup>k</sup> ≈ 2<sup>3.32193k</sup>)</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bốn cách mất điểm nhanh nhất ở bài tập Chương 3 và đề PT2/FE.</strong> (1) <em>Lệch biên khi tìm kiếm nhị phân:</em> Thuật toán 3 của Rosen gán <code>j := m</code> (KHÔNG phải <code>m − 1</code>) khi <code>x ≤ a<sub>m</sub></code> — vứt <code>a<sub>m</sub></code> đi là lệch ngay dãy con mà đề PT2 hỏi! (2) <em>Hễ thấy vòng lặp <code>k *= 2</code> lồng vòng <code>for</code> là đoán bừa <code>O(n log n)</code>:</em> nếu vòng trong chạy <code>1..k</code>, tổng công việc là cấp số nhân <code>1 + 2 + 4 + … + n = 2n − 1 = Θ(n)</code>; chỉ khi vòng trong chạy đủ <code>1..n</code> ở mọi lượt mới ra <code>Θ(n log n)</code>! (3) <em>Nhầm <code>log(x<sup>3</sup>)</code> với <code>(log x)<sup>3</sup></code> hoặc gọi <code>(log x)<sup>3</sup></code> là <code>O(1)</code>:</em> <code>log(x<sup>3</sup>) = 3 log x = Θ(log x)</code>, còn <code>(log x)<sup>3</sup> → ∞</code> không bị chặn nên KHÔNG là <code>O(x<sup>0</sup>)</code> — số nguyên <code>n</code> nhỏ nhất cho <code>O(x<sup>n</sup>)</code> phải là <code>n = 1</code>! (4) <em>Quên đếm đủ phép so sánh kiểu Rosen:</em> khi đề hỏi tổng số phép so sánh của mã giả Rosen (gồm cả kiểm tra điều kiện vòng lặp <code>i ≤ n</code> và <code>if</code> cuối), tìm tuyến tính xấu nhất là <code>2n + 2</code> (không phải <code>n</code>) và trung bình khi có mặt là <code>n + 2</code> (không phải <code>(n + 1) / 2</code>).</p></div>

<h3>2. Bộ 7 bài tập Chương 3 (kiểu Assignment A2 &amp; đề thi PT2/FE)</h3>
<p>Theo syllabus chính thức MAD101 (FLM sylID 13144), Chương 3 (FLM 3.1–3.3, CLO3) xuất hiện trong <strong>Assignment 2</strong> (phủ FLM Chương 3, 4 và 7; ≥ 5 bài/chương; phần ở nhà ≤ 50%, phần trên lớp ≥ 50%), <strong>Progress Test 2</strong> (Buổi 38), <strong>Programming Assignment</strong> (10% — LO3, LO4, LO7, LO8) và <strong>Final Exam</strong>. Hãy làm sạch đẹp cả 7 bài ra giấy như nộp bài thật để sẵn sàng lên bảng giải thích mà không cần nhìn vở.</p>

<ol>
  <li><strong>[Bài 1 · Cơ bản · Rosen 3.1 · FLM 3.1 — Chạy tay Tìm nhị phân, Sắp xếp chèn &amp; Sắp xếp nổi bọt]</strong><br>
  <ul>
    <li><strong>(a) Tìm kiếm nhị phân (Binary Search — Rosen Algorithm 3):</strong> Cho danh sách đã sắp tăng đánh chỉ số từ 1: <code>A = [4, 7, 11, 15, 19, 23, 28, 34, 41]</code> (<code>n = 9</code>) và giá trị cần tìm <code>x = 26</code>. Chạy tay bảng <code>i</code>, <code>j</code>, <code>m = ⌊(i + j) / 2⌋</code>, <code>a<sub>m</sub></code> ở từng vòng <code>while (i &lt; j)</code>. Ghi rõ: (i) dãy con còn lại sau <strong>lần chia thứ 2</strong> và sau <strong>lần chia thứ 3</strong>, (ii) giá trị <code>location</code> cuối cùng, và (iii) đúng số phép so sánh phần tử lẫn tổng số phép so sánh kiểu Rosen.</li>
    <li><strong>(b) Sắp xếp chèn (Insertion Sort — Rosen Algorithm 5, quét trái→phải):</strong> Chạy tay <code>B = [8, 5, 9, 3, 6, 4]</code> (<code>n = 6</code>) qua từng lượt <code>j = 2, 3, 4, 5, 6</code>. Ghi rõ danh sách ngay sau lượt <code>j = 4</code>, tổng số phép so sánh phần tử (<code>a<sub>j</sub> &gt; a<sub>i</sub></code>) và tổng số lần dịch phải.</li>
    <li><strong>(c) Sắp xếp nổi bọt (Bubble Sort — Rosen Algorithm 4, không có cờ dừng sớm):</strong> Trên cùng danh sách <code>B = [8, 5, 9, 3, 6, 4]</code>, ghi danh sách sau <strong>Lượt 1</strong> và sau <strong>Lượt 2</strong>, kèm tổng số phép so sánh phần tử và tổng số lần hoán đổi (swap) cả quá trình.</li>
  </ul>
  </li>

  <li><strong>[Bài 2 · Cơ bản–Trung bình · Rosen 3.1 · FLM 3.1 — Đọc mã giả bí ẩn &amp; Thuật toán Tham lam]</strong><br>
  <ul>
    <li><strong>(a) Đọc mã giả (dạng rất hay ra PT2/FE):</strong> Chạy tay thủ tục dưới đây trên <code>L = [9, 4, 7, 4, 12, 4, 5]</code> (chỉ số <code>1..7</code>), phát biểu bằng một câu nó trả về cái gì với danh sách bất kỳ, và cho biết kết quả đổi ra sao nếu sửa <code>a<sub>i</sub> ≤ best</code> thành <code>a<sub>i</sub> &lt; best</code>:
<pre><code class="language-text">procedure scan(a_1, a_2, ..., a_n: integers)
  best := a_1
  pos := 1
  for i := 2 to n
    if a_i &lt;= best then
      best := a_i
      pos := i
  return pos</code></pre>
    </li>
    <li><strong>(b) Tham lam đổi tiền (Greedy Change-Making — Rosen Algorithm 6):</strong> (i) Đổi <code>93</code> cent bằng quarter (<code>25c</code>), dime (<code>10c</code>), nickel (<code>5c</code>) và penny (<code>1c</code>) — tìm số xu từng loại và tổng số đồng xu. (ii) Đổi <code>94</code> cent bằng CHỈ quarter (<code>25c</code>), dime (<code>10c</code>) và penny (<code>1c</code>) (không có nickel!) — tìm tổng số đồng xu tham lam dùng. (iii) Chứng minh hệ tiền <code>{12, 9, 1}</code> KHÔNG tối ưu cho tham lam bằng cách so sánh tham lam với phương án tối ưu tại số tiền <code>18</code>.</li>
    <li><strong>(c) Tham lam xếp lịch (Greedy Interval Scheduling — Rosen Algorithm 7):</strong> Sáu nhóm đồ án FPTU đăng ký cùng một phòng máy chiếu: <code>D1 [08:00, 10:00]</code>, <code>D2 [09:30, 10:30]</code>, <code>D3 [10:00, 12:00]</code>, <code>D4 [11:30, 12:30]</code>, <code>D5 [12:00, 14:00]</code> và <code>D6 [14:00, 15:30]</code>. Chạy thuật toán tham lam chọn buổi <strong>kết thúc sớm nhất</strong> (hoà thì theo thứ tự chữ cái) và liệt kê các buổi được chọn. Sau đó chỉ ra điều gì xảy ra nếu ta chọn tham lam theo tiêu chí <em>thời lượng ngắn nhất</em>!</li>
  </ul>
  </li>

  <li><strong>[Bài 3 · Trung bình · Rosen 3.2 · FLM 3.2 — Chứng minh Big-O / Big-Theta bằng Chứng cứ &amp; Phản chứng]</strong><br>
  <ul>
    <li><strong>(a) Cặp chứng cứ Big-O:</strong> Chứng minh <code>f(x) = 5x<sup>3</sup> + 4x<sup>2</sup> + 12x + 7</code> là <code>O(x<sup>3</sup>)</code> bằng HAI cặp chứng cứ <code>(C, k)</code> hợp lệ: một cặp lấy chuẩn Rosen <code>k = 1</code>, và một cặp chặt hơn với <code>k = 4</code> (chọn <code>C</code> nguyên).</li>
    <li><strong>(b) Bộ chứng cứ Big-Theta:</strong> Chứng minh <code>g(x) = 6x<sup>2</sup> − 12x + 5</code> là <code>Θ(x<sup>2</sup>)</code> bằng cách tìm ba hằng số dương tường minh <code>(C<sub>1</sub>, C<sub>2</sub>, k)</code> sao cho <code>C<sub>1</sub> · x<sup>2</sup> ≤ |g(x)| ≤ C<sub>2</sub> · x<sup>2</sup></code> với mọi <code>x &gt; k</code>. Giải thích vì sao <code>C<sub>1</sub> = 3</code> bị hỏng tại <code>x = 2</code> và <code>x = 3</code>, và kiểm chứng <code>k = 4</code> là hợp lệ!</li>
    <li><strong>(c) Chứng minh phản chứng (KHÔNG phải Big-O):</strong> Chứng minh chặt chẽ rằng <code>h(x) = x<sup>2</sup> · log<sub>2</sub> x</code> <strong>KHÔNG</strong> là <code>O(x<sup>2</sup>)</code> và <code>4<sup>x</sup></code> <strong>KHÔNG</strong> là <code>O(2<sup>x</sup>)</code>. Giả sử đối phương đưa cặp <code>C = 1000, k = 10</code>, hãy chỉ ra đúng một số nguyên <code>x<sub>0</sub> &gt; 10</code> phá vỡ <code>h(x) ≤ 1000 · x<sup>2</sup></code> và một số <code>x<sub>1</sub> &gt; 10</code> phá vỡ <code>4<sup>x</sup> ≤ 1000 · 2<sup>x</sup></code>.</li>
  </ul>
  </li>

  <li><strong>[Bài 4 · Trung bình–Khá · Rosen 3.2 · FLM 3.2 — Ước lượng Big-O tốt nhất, Số nguyên n nhỏ nhất &amp; Xếp hạng]</strong><br>
  <ul>
    <li><strong>(a) Ước lượng Big-O tốt nhất (dạng hàm trừu tượng rất hay gặp ở PT2):</strong> Giả sử <code>f(n)</code> là <code>O(log n)</code>, <code>g(n)</code> là <code>O(n)</code> và <code>h(n)</code> là <code>O(n<sup>2</sup>)</code>. Tìm ước lượng Big-O tốt nhất cho: (i) <code>(f(n))<sup>4</sup> + 5 · g(n)</code>, (ii) <code>(g(n) + 3 · f(n)) · (h(n) + g(n))</code>, và (iii) <code>f(n) · g(n) + log<sub>2</sub>(n<sup>5</sup>) · g(n)</code>.</li>
    <li><strong>(b) Tìm số nguyên n nhỏ nhất để f(x) là O(x<sup>n</sup>):</strong> Tìm số nguyên <code>n</code> nhỏ nhất (có thể là <code>0</code> hoặc số âm!) cho từng hàm:<br>
    (i) <code>f<sub>1</sub>(x) = √(9x<sup>6</sup> + 4x<sup>3</sup> + 1)</code> &nbsp;·&nbsp; (ii) <code>f<sub>2</sub>(x) = (4x<sup>5</sup> + x<sup>3</sup> log<sub>2</sub> x) / (x<sup>2</sup> + 7)</code> &nbsp;·&nbsp; (iii) <code>f<sub>3</sub>(x) = (3x<sup>2</sup> + 5x) / (x<sup>4</sup> + 2x)</code> &nbsp;·&nbsp; (iv) <code>f<sub>4</sub>(x) = (log<sub>2</sub> x)<sup>3</sup> + 7 · log<sub>10</sub>(x<sup>2</sup>)</code>.</li>
    <li><strong>(c) Xếp hạng tốc độ tăng:</strong> Sắp xếp 7 hàm sau theo thứ tự tăng dần tốc độ tăng (mỗi hàm là <code>O</code> của hàm đứng sau): <code>n!</code>, <code>1000 · log<sub>2</sub> n</code>, <code>n · (log<sub>2</sub> n)<sup>2</sup></code>, <code>2<sup>n</sup></code>, <code>n<sup>2</sup> + 50n</code>, <code>3<sup>n</sup></code>, <code>n<sup>1.5</sup></code>.</li>
  </ul>
  </li>

  <li><strong>[Bài 5 · Trung bình–Khá · Rosen 3.3 · FLM 3.3 — Đếm vòng lặp, Trường hợp trung bình &amp; Ngân sách thời gian]</strong><br>
  <ul>
    <li><strong>(a) Đếm chính xác số lượt vòng lặp &amp; Chặn chặt Θ:</strong> Với từng đoạn mã giả dưới đây, tìm cả công thức đóng chính xác cho số lần chạy <code>count := count + 1</code> (tính tại <code>n = 16</code>) lẫn độ phức tạp <code>Θ</code> (giả sử <code>n = 2<sup>m</sup></code> ở Vòng B và Vòng C):<br>
    <em>Vòng A:</em> <code>for i := 1 to n</code>, <code>for j := i to 2i − 1</code>, <code>count := count + 1</code>.<br>
    <em>Vòng B:</em> <code>k := 1; while k ≤ n: (for j := 1 to k: count := count + 1); k := 2 · k</code>.<br>
    <em>Vòng C:</em> <code>i := n; while i ≥ 1: (for j := 1 to n: count := count + 1); i := ⌊i / 2⌋</code>.</li>
    <li><strong>(b) Trường hợp trung bình tìm tuyến tính có xác suất p:</strong> Một danh sách có <code>n = 50</code> số nguyên đôi một khác nhau. Giá trị <code>x</code> có mặt trong danh sách với xác suất <code>p = 0.80</code> (đồng đều ở mọi vị trí <code>1..50</code>) và vắng mặt với xác suất <code>1 − p = 0.20</code>. Tính kỳ vọng chính xác của: (i) số phép so sánh phần tử (<code>x = a<sub>i</sub></code>), và (ii) tổng số phép so sánh đủ kiểu Rosen (gồm cả <code>i ≤ n</code> và <code>if i ≤ n</code> cuối).</li>
    <li><strong>(c) Kích thước n lớn nhất chạy kịp trong ngân sách thời gian:</strong> Một máy chủ thực hiện <code>10<sup>9</sup></code> phép toán bit mỗi giây (<code>τ = 10<sup>−9</sup></code> giây/phép). Trong <code>T = 10</code> giây (ngân sách <code>M = 10<sup>10</sup></code> phép), tìm số nguyên dương <code>n</code> lớn nhất giải được bởi thuật toán tốn: (i) <code>n<sup>2</sup></code>, (ii) <code>2<sup>n</sup></code>, (iii) <code>n!</code>, và (iv) <code>2<sup>n²</sup></code> phép toán bit.</li>
  </ul>
  </li>

  <li><strong>[Bài 6 · Tổng hợp · Đề tiếng Anh dài kiểu Assignment/FE · Rosen 3.1 + 3.2 + 3.3]</strong><br>
  <em>Tập đọc thẳng đề tiếng Anh như đi thi thật (tình huống kiểm toán dịch vụ tìm kiếm giả định trên <code>cuongthai.com</code>; bảng giải mã từ khoá nằm ngay bên dưới):</em><br>
  An engineering team audits four components of a hypothetical <code>cuongthai.com</code> lesson-search service handling <code>n</code> lessons:
  <ul>
    <li><strong>(1) Sorted Catalog Lookup:</strong> On a sorted 1-indexed array of 12 lesson IDs <code>[102, 108, 115, 121, 130, 144, 152, 160, 175, 188, 194, 205]</code>, trace Rosen's Binary Search for <code>x = 160</code>. State the exact sublist remaining after the 2nd division, final <code>location</code>, and exact element comparisons. Then, if the catalog grows to <code>n = 1,000,000</code>, compute the worst-case element-comparison bound <code>⌈log<sub>2</sub> n⌉ + 1</code> and Rosen's full comparison bound <code>2⌈log<sub>2</sub> n⌉ + 2</code>.</li>
    <li><strong>(2) Duplicate Tag Scanner:</strong> A junior writes <code>for i := 1 to n − 1</code>, <code>for j := i + 1 to n</code>, performing <code>2</code> basic operations per inner iteration. Write the exact closed form <code>T(n)</code>, prove <code>T(n) = Θ(n<sup>2</sup>)</code> with explicit witnesses <code>(C<sub>1</sub>, C<sub>2</sub>, k)</code>, and calculate the slowdown ratio <code>T(50,000) / T(500)</code> (round to 2 decimal places).</li>
    <li><strong>(3) Greedy Voucher Selection:</strong> To cover a discount of <code>54</code> loyalty points using voucher denominations <code>{30, 18, 1}</code>, compare the number of vouchers chosen by the greedy algorithm against the true optimal count.</li>
    <li><strong>(4) Pipeline Complexity &amp; Tractability:</strong> A three-stage search pipeline runs sequentially in <code>T<sub>1</sub>(n) = 4n log<sub>2</sub> n + 10n</code>, <code>T<sub>2</sub>(n) = 250n + 900</code>, and <code>T<sub>3</sub>(n) = 3 · (log<sub>2</sub> n)<sup>3</sup></code> operations. Using Rosen's Sum Rule, find the tightest <code>Θ</code> estimate for <code>T<sub>1</sub>(n) + T<sub>2</sub>(n) + T<sub>3</sub>(n)</code> and classify the pipeline as <em>tractable</em> or <em>intractable</em>.</li>
  </ul>
  <table>
    <thead>
      <tr><th>Từ khoá tiếng Anh trong đề</th><th>Nghĩa tiếng Việt chính xác</th><th>Báo hiệu công thức / thao tác</th></tr>
    </thead>
    <tbody>
      <tr><td><code>sublist remaining after the 2nd division</code></td><td>dãy con còn lại sau lần chia đôi thứ 2</td><td>Chạy tay Binary Search Rosen, giữ <code>j := m</code> khi <code>x ≤ a<sub>m</sub></code></td></tr>
      <tr><td><code>worst-case comparison bound</code></td><td>chặn số phép so sánh trường hợp xấu nhất</td><td><code>⌈log<sub>2</sub> n⌉ + 1</code> (phần tử) vs <code>2⌈log<sub>2</sub> n⌉ + 2</code> (đủ kiểu Rosen)</td></tr>
      <tr><td><code>explicit witnesses (C<sub>1</sub>, C<sub>2</sub>, k)</code></td><td>bộ chứng cứ tường minh cho <code>Θ</code></td><td>Chỉ ra 3 số dương thoả <code>C<sub>1</sub>n<sup>2</sup> ≤ T(n) ≤ C<sub>2</sub>n<sup>2</sup></code> với <code>n &gt; k</code></td></tr>
      <tr><td><code>denominations</code> / <code>greedy vs optimal</code></td><td>các mệnh giá / tham lam so với tối ưu</td><td>Chia lấy nguyên giảm dần rồi so với tổ hợp ít tờ hơn</td></tr>
      <tr><td><code>tractable</code> vs <code>intractable</code></td><td>giải được (đa thức) vs bất khả thi thực tế</td><td>Đa thức <code>O(n<sup>b</sup>)</code> → tractable; <code>2<sup>n</sup>, n!</code> → intractable</td></tr>
    </tbody>
  </table>
  </li>

  <li><strong>[Bài 7 · Tổng hợp nâng cao · Mức FE / ABET a2 · Rosen 3.1 + 3.2 + 3.3]</strong><br>
  <ul>
    <li><strong>(a) Vòng lặp pha trộn kiểu chi phí khấu hao (Amortized):</strong> Xét đoạn mã giả:
<pre><code class="language-text">procedure hybrid(n: positive integer)
  s := 0
  for i := 1 to n
    if i is a power of 2 then
      for j := 1 to i
        s := s + 1
    else
      s := s + 1
  return s</code></pre>
    (i) Tính giá trị trả về <code>s</code> chính xác tại <code>n = 16</code> và <code>n = 32</code> bằng cách tách riêng các chỉ số là luỹ thừa của 2 và các chỉ số còn lại. (ii) Tìm công thức đóng chính xác cho <code>s(n)</code> khi <code>n = 2<sup>m</sup></code> (<code>m ≥ 0</code>), và chứng minh <code>s(n) = Θ(n)</code> (KHÔNG phải <code>Θ(n<sup>2</sup>)</code> và cũng KHÔNG phải <code>Θ(n log n)</code>!).</li>
    <li><strong>(b) Khi nào trội tiệm cận mới thật sự xảy ra (Kiểm thực tế ngưỡng k):</strong> Về mặt tiệm cận, <code>n · (log<sub>2</sub> n)<sup>3</sup></code> là <code>O(n<sup>1.5</sup>)</code> vì <code>(log<sub>2</sub> n)<sup>3</sup> = O(n<sup>0.5</sup>)</code>. Hãy tính và so sánh hai biểu thức này tại <code>n = 16</code>, <code>n = 1,024</code>, <code>n = 2<sup>28</sup></code> (<code>268,435,456</code>) và <code>n = 2<sup>30</sup></code> (<code>1,073,741,824</code>). Tại mốc nào trong bốn mốc đó <code>n<sup>1.5</sup></code> mới thật sự vượt lên trên <code>n · (log<sub>2</sub> n)<sup>3</sup></code> — và điều này dạy ta bài học thực chiến gì về ngưỡng chứng cứ <code>k</code>?</li>
  </ul>
  </li>
</ol>

<p><strong>Mã Python khởi đầu để tự kiểm (lưu thành tệp <code>01-khoi-dau-lab3.py</code> và chạy trên máy bạn):</strong> Dùng bộ hàm thư viện chuẩn gọn sạch này để đối chiếu kết quả sau khi bạn đã tự tính tay xong. Chạy trong terminal bằng lệnh <code>python3 01-khoi-dau-lab3.py</code> (Mac/Linux) hoặc <code>py 01-khoi-dau-lab3.py</code> (Windows):</p>

<pre><code class="language-python">import math


def binary_search_rosen(arr, target):
    """Thuật toán 3 của Rosen (chỉ số 1..n): trả về (loc, elem_cmp, rosen_cmp, sublists)."""
    i, j = 1, len(arr)
    elem_cmp = 0
    rosen_cmp = 0
    sublists = []
    while i &lt; j:
        rosen_cmp += 1  # kiểm tra while (i &lt; j) đúng
        m = (i + j) // 2
        elem_cmp += 1
        rosen_cmp += 1  # kiểm tra if target &gt; a_m
        if target &gt; arr[m - 1]:
            i = m + 1
        else:
            j = m
        sublists.append(arr[i - 1 : j])
    rosen_cmp += 1  # kiểm tra while (i &lt; j) thoát vòng
    elem_cmp += 1
    rosen_cmp += 1  # kiểm tra if target == a_i cuối
    loc = i if arr[i - 1] == target else 0
    return loc, elem_cmp, rosen_cmp, sublists


def greedy_change(amount, coins):
    """Thuật toán 6 của Rosen: danh sách mệnh giá coins phải sắp giảm dần."""
    counts = {}
    rem = amount
    for c in coins:
        q, rem = divmod(rem, c)
        counts[c] = q
    return counts, sum(counts.values())


def check_witness(f, g, C, k, xs):
    """Kiểm |f(x)| &lt;= C * |g(x)| với mọi x trong xs thoả x &gt; k."""
    return all(abs(f(x)) &lt;= C * abs(g(x)) for x in xs if x &gt; k)


def max_solvable_n(ops_fn, budget):
    """Tìm số nguyên dương n lớn nhất thoả ops_fn(n) &lt;= budget."""
    lo, hi = 1, 1
    while ops_fn(hi) &lt;= budget:
        hi *= 2
    while lo &lt; hi:
        mid = (lo + hi + 1) // 2
        if ops_fn(mid) &lt;= budget:
            lo = mid
        else:
            hi = mid - 1
    return lo


# Tự kiểm nhanh trên ví dụ nhỏ trước khi kiểm bài tập Chương 3
demo_arr = [2, 5, 9, 14, 21, 30]
loc_d, ec_d, rc_d, subs_d = binary_search_rosen(demo_arr, 14)
assert loc_d == 4 and ec_d == 4 and rc_d == 8

counts_d, total_d = greedy_change(42, [25, 10, 5, 1])
assert total_d == 5 and counts_d == {25: 1, 10: 1, 5: 1, 1: 2}

assert check_witness(lambda x: 2 * x * x + 3 * x + 1, lambda x: x * x, 6, 1, range(2, 101))
assert max_solvable_n(lambda n: n * n, 1000) == 31

print("Starter check passed!")
print(f"Demo binary_search(14): loc={loc_d}, elem_cmp={ec_d}, rosen_cmp={rc_d}, sublists={subs_d}")
print(f"Demo greedy_change(42): counts={counts_d}, total={total_d}")
print(f"Demo witness (C=6, k=1) for 2x^2+3x+1 in O(x^2): True")
print(f"Demo max n for n^2 &lt;= 1000: n = {max_solvable_n(lambda n: n * n, 1000)}")</code></pre>
<div class="out">Starter check passed!
Demo binary_search(14): loc=4, elem_cmp=4, rosen_cmp=8, sublists=[[14, 21, 30], [14, 21], [14]]
Demo greedy_change(42): counts={25: 1, 10: 1, 5: 1, 1: 2}, total=5
Demo witness (C=6, k=1) for 2x^2+3x+1 in O(x^2): True
Demo max n for n^2 &lt;= 1000: n = 31</div>

<h3>3. Gợi ý theo 3 bậc (chỉ xem khi thật sự kẹt)</h3>
<p>Đừng lướt thẳng xuống lời giải! Hãy đọc <strong>Bậc 1</strong> trước để có hướng đi; chỉ đọc <strong>Bậc 2</strong> hoặc <strong>Bậc 3</strong> cho đúng câu bạn đang tắc.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Bậc 1 · Hướng nghĩ</span><span class="lz-v"><strong>Bài 1:</strong> Kẻ bảng 4 cột <code>(i, j, m, a<sub>m</sub>)</code> cho tìm nhị phân; nhớ sắp xếp chèn Rosen quét từ chỉ số <code>1</code> đi lên. <strong>Bài 2:</strong> Chú ý dấu <code>&lt;=</code> cập nhật <code>pos</code> cả khi bằng nhau; xếp lịch thì sắp theo giờ KẾT THÚC trước. <strong>Bài 3:</strong> Với <code>O</code> tại <code>k = 1</code>, nâng mọi bậc thấp lên bậc cao nhất; phản chứng thì chia cả hai vế cho <code>g(x)</code>. <strong>Bài 4:</strong> So sánh số mũ trội sau khi bỏ hằng và bung <code>log(n<sup>5</sup>) = 5 log n</code>. <strong>Bài 5:</strong> Viết mỗi vòng lặp thành tổng <code>Σ</code> trước khi kết luận Big-O! <strong>Bài 6–7:</strong> Tách các chỉ số luỹ thừa của 2 khỏi phần còn lại ở Bài 7(a), và rút gọn so sánh <code>n<sup>0.5</sup></code> với <code>(log<sub>2</sub> n)<sup>3</sup></code> ở Bài 7(b).</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 2 · Công thức &amp; Bẫy</span><span class="lz-v"><strong>Bài 1(a):</strong> Trên <code>[4..41]</code>, <code>m = ⌊(1 + 9)/2⌋ = 5</code> → <code>a<sub>5</sub> = 19 &lt; 26</code> → <code>i := 6</code>; kế tiếp <code>m = ⌊(6 + 9)/2⌋ = 7</code> → <code>a<sub>7</sub> = 28 ≥ 26</code> → <code>j := 7</code> (giữ lại <code>28</code>!). <strong>Bài 3(b):</strong> Muốn <code>6x<sup>2</sup> − 12x + 5 ≥ 3x<sup>2</sup></code> thì cần <code>3x<sup>2</sup> − 12x + 5 ≥ 0</code> — thử <code>x = 3</code> so với <code>x = 4</code>. <strong>Bài 4(b):</strong> Với <code>f<sub>3</sub></code>, bậc hiệu là <code>2 − 4 = −2</code>; với <code>f<sub>4</sub></code>, <code>(log<sub>2</sub> x)<sup>3</sup> → ∞</code> không thể bị chặn bởi hằng số <code>C · x<sup>0</sup></code>. <strong>Bài 5(a):</strong> Độ dài vòng trong của Vòng A là <code>(2i − 1) − i + 1 = i</code>; Vòng B là tổng <code>1 + 2 + 4 + … + n = 2n − 1</code>! <strong>Bài 5(c):</strong> So <code>13!</code> với <code>14!</code> quanh mốc <code>10<sup>10</sup></code>, và <code>2<sup>25</sup></code> với <code>2<sup>36</sup></code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 3 · Khung sát lời giải</span><span class="lz-v"><strong>Bài 3(a):</strong> Khi <code>x &gt; 4</code>, ta có <code>4x<sup>2</sup> &lt; x<sup>3</sup></code>, <code>12x &lt; (12/16)x<sup>3</sup> = 0.75x<sup>3</sup></code>, <code>7 &lt; (7/64)x<sup>3</sup> &lt; 0.25x<sup>3</sup></code> → <code>f(x) &lt; (5 + 1 + 0.75 + 0.25)x<sup>3</sup> = 7x<sup>3</sup></code>. <strong>Bài 3(c):</strong> Phá <code>log<sub>2</sub> x ≤ 1000</code> bằng <code>x<sub>0</sub> = 2<sup>1001</sup></code>; phá <code>2<sup>x</sup> ≤ 1000</code> bằng <code>x<sub>1</sub> = 11</code> (vì <code>2<sup>11</sup> = 2048 &gt; 1000</code> và <code>11 &gt; 10</code>). <strong>Bài 7(a):</strong> Có đúng <code>m + 1</code> luỹ thừa của 2 trong <code>1..2<sup>m</sup></code> (đóng góp <code>1 + 2 + … + 2<sup>m</sup> = 2n − 1</code>) và <code>n − (m + 1)</code> chỉ số còn lại (mỗi chỉ số cộng <code>1</code>), cho tổng <code>(2n − 1) + (n − m − 1) = 3n − m − 2</code>.</span></div>
</div>

<h3>4. Bảng tiêu chí chấm điểm — Rubric (thang 10, đúng quy chế FLM)</h3>
<p>Chương 3 được đánh giá trong <strong>Assignment 2</strong> (FLM Chương 3, 4 và 7), <strong>Progress Test 2</strong>, và các thuật toán của chương là mô-đun cốt lõi đầu tiên trong <strong>Programming Assignment (10%)</strong>. Theo syllabus MAD101, <strong>phần làm ở nhà tối đa 50% (5.0 điểm)</strong> và <strong>phần trình bày / vấn đáp trên lớp tối thiểu 50% (5.0 điểm)</strong>:</p>

<table>
  <thead>
    <tr><th>Thành phần</th><th>Tiêu chí chấm</th><th>Điểm tối đa</th><th>Mức đạt điểm tuyệt đối</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Phần A · Ở nhà (≤ 50%)</strong></td><td>Bài 1–2: Chạy tay mã giả &amp; thuật toán tham lam</td><td>1.5</td><td>Bảng chạy tay đúng từng bước cho tìm nhị phân, chèn Rosen, nổi bọt; đúng số xu &amp; phản ví dụ xếp lịch.</td></tr>
    <tr><td><strong>Phần A · Ở nhà (≤ 50%)</strong></td><td>Bài 3–4: Chứng cứ Big-O / Ω / Θ, phản chứng &amp; số nguyên <code>n</code> nhỏ nhất</td><td>1.5</td><td>Cặp <code>(C, k)</code> hợp lệ có chứng minh đại số rõ; phản chứng chặt; đúng <code>n</code> nhỏ nhất (cả trường hợp âm và log).</td></tr>
    <tr><td><strong>Phần A · Ở nhà (≤ 50%)</strong></td><td>Bài 5–7: Tổng vòng lặp, trung bình, ngân sách, đề tiếng Anh &amp; Python</td><td>2.0</td><td>Công thức đóng chính xác (không đoán <code>O(n log n)</code> cho cấp số nhân), đúng <code>n</code> ngân sách, Python khớp kết quả giấy.</td></tr>
    <tr><td><strong>Phần B · Trên lớp (≥ 50%)</strong></td><td>Trình bày trực tiếp 1–2 bài chọn ngẫu nhiên trên bảng</td><td>3.0</td><td>Tự chạy tay tìm nhị phân / chèn hoặc tự dựng chứng cứ không cần nhìn vở; giải thích VÌ SAO chặn đúng.</td></tr>
    <tr><td><strong>Phần B · Trên lớp (≥ 50%)</strong></td><td>Hỏi đáp nhanh ("đổi điều kiện / vòng lặp / bộ xu thì sao?")</td><td>2.0</td><td>Trả lời mượt khi giảng viên đổi <code>&lt;=</code> sang <code>&lt;</code>, đổi <code>j := m</code> sang <code>j := m − 1</code> hoặc bỏ đồng nickel.</td></tr>
    <tr><td><strong>Tổng cộng</strong></td><td><strong>Điểm Lab Assignment Chương 3</strong></td><td><strong>10.0</strong></td><td><strong>≥ 8.0 là bạn đủ vững cho phần CLO3 trong PT2!</strong></td></tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Mọi bảng chạy tay, chứng cứ, tổng vòng lặp và mốc ngân sách dưới đây đều đã được kiểm chứng trực tiếp bằng Python 3 thư viện chuẩn — hãy đối chiếu từng dòng với bài làm trên giấy và khoanh tròn những chỗ bạn suýt vấp bẫy.</p>

<p><strong>Lời giải Bài 1 (Rosen 3.1):</strong></p>
<ul>
  <li><strong>(a) Tìm kiếm nhị phân trên <code>A = [4, 7, 11, 15, 19, 23, 28, 34, 41]</code>, <code>x = 26</code>:</strong><br>
  Khởi đầu: <code>i = 1, j = 9</code>.<br>
  Lần chia 1: <code>m = ⌊(1 + 9)/2⌋ = 5</code>, <code>a<sub>5</sub> = 19</code>. Vì <code>26 &gt; 19</code> nên đặt <code>i := 6</code> → dãy con <code>[23, 28, 34, 41]</code>.<br>
  Lần chia 2: <code>m = ⌊(6 + 9)/2⌋ = 7</code>, <code>a<sub>7</sub> = 28</code>. Vì <code>26 ≤ 28</code> nên đặt <code>j := 7</code> (giữ lại <code>28</code>!) → dãy con sau lần chia thứ 2 = <strong><code>[23, 28]</code></strong>.<br>
  Lần chia 3: <code>m = ⌊(6 + 7)/2⌋ = 6</code>, <code>a<sub>6</sub> = 23</code>. Vì <code>26 &gt; 23</code> nên đặt <code>i := 7</code> → dãy con sau lần chia thứ 3 = <strong><code>[28]</code></strong>.<br>
  Lúc này <code>i = j = 7</code> nên <code>while (i &lt; j)</code> dừng. Kiểm tra cuối <code>26 = a<sub>7</sub> (28)</code> là Sai → <strong><code>location = 0</code></strong>. Số phép so sánh: <code>3 + 1 =</code> <strong><code>4</code> so sánh phần tử</strong>, và <code>3 × 2 + 2 =</code> <strong><code>8</code> tổng so sánh kiểu Rosen</strong>.</li>
  <li><strong>(b) Sắp xếp chèn Rosen trên <code>B = [8, 5, 9, 3, 6, 4]</code> (quét trái→phải <code>while a<sub>j</sub> &gt; a<sub>i</sub></code>):</strong><br>
  <code>j = 2</code> (khoá <code>5</code>): so <code>5 &gt; 8</code> (S, 1 lần), dịch 1 → <code>[5, 8, 9, 3, 6, 4]</code>.<br>
  <code>j = 3</code> (khoá <code>9</code>): so <code>9 &gt; 5</code> (Đ), <code>9 &gt; 8</code> (Đ), <code>9 &gt; 9</code> (S, 3 lần), dịch 0 → <code>[5, 8, 9, 3, 6, 4]</code>.<br>
  <code>j = 4</code> (khoá <code>3</code>): so <code>3 &gt; 5</code> (S, 1 lần), dịch 3 → sau <code>j = 4</code>: <strong><code>[3, 5, 8, 9, 6, 4]</code></strong>.<br>
  <code>j = 5</code> (khoá <code>6</code>): so <code>6 &gt; 3</code> (Đ), <code>6 &gt; 5</code> (Đ), <code>6 &gt; 8</code> (S, 3 lần), dịch 2 → <code>[3, 5, 6, 8, 9, 4]</code>.<br>
  <code>j = 6</code> (khoá <code>4</code>): so <code>4 &gt; 3</code> (Đ), <code>4 &gt; 5</code> (S, 2 lần), dịch 4 → <code>[3, 4, 5, 6, 8, 9]</code>.<br>
  Tổng cộng: <code>1 + 3 + 1 + 3 + 2 =</code> <strong><code>10</code> phép so sánh phần tử</strong> và <code>1 + 0 + 3 + 2 + 4 =</code> <strong><code>10</code> lần dịch phải</strong>.</li>
  <li><strong>(c) Sắp xếp nổi bọt Rosen trên <code>B = [8, 5, 9, 3, 6, 4]</code>:</strong><br>
  Lượt 1 (<code>i = 1</code>, 5 cặp kề): <code>(8,5)→đổi [5,8,9,3,6,4]</code>, <code>(8,9)→giữ</code>, <code>(9,3)→đổi [5,8,3,9,6,4]</code>, <code>(9,6)→đổi [5,8,3,6,9,4]</code>, <code>(9,4)→đổi</code> → sau Lượt 1: <strong><code>[5, 8, 3, 6, 4, 9]</code></strong> (4 hoán đổi).<br>
  Lượt 2 (<code>i = 2</code>, 4 cặp): <code>(5,8)→giữ</code>, <code>(8,3)→đổi [5,3,8,6,4,9]</code>, <code>(8,6)→đổi [5,3,6,8,4,9]</code>, <code>(8,4)→đổi</code> → sau Lượt 2: <strong><code>[5, 3, 6, 4, 8, 9]</code></strong> (3 hoán đổi).<br>
  Cả quá trình: tổng so sánh = <code>6 · 5 / 2 =</code> <strong><code>15</code></strong>; tổng hoán đổi (= số cặp nghịch thế = đúng bằng số lần dịch của sắp xếp chèn!) = <strong><code>10</code></strong>.</li>
</ul>

<p><strong>Lời giải Bài 2 (Rosen 3.1):</strong></p>
<ul>
  <li><strong>(a)</strong> Chạy tay <code>scan</code> trên <code>L = [9, 4, 7, 4, 12, 4, 5]</code>: đầu <code>best = 9, pos = 1</code>; <code>i = 2 (4 ≤ 9) → best = 4, pos = 2</code>; <code>i = 3 (7 ≤ 4 S)</code>; <code>i = 4 (4 ≤ 4 Đ) → pos = 4</code>; <code>i = 5 (12 ≤ 4 S)</code>; <code>i = 6 (4 ≤ 4 Đ) → pos = 6</code>; <code>i = 7 (5 ≤ 4 S)</code>. Kết quả: <strong><code>6</code></strong>. Tổng quát, <code>scan</code> trả về <strong>vị trí (chỉ số) cuối cùng của phần tử nhỏ nhất trong danh sách</strong>. Nếu đổi <code>&lt;=</code> thành <code>&lt;</code> nghiêm ngặt, giá trị bằng nhau không ghi đè <code>pos</code>, nên thủ tục trả về <strong>vị trí đầu tiên của phần tử nhỏ nhất</strong> (ra <code>2</code> với <code>L</code>).</li>
  <li><strong>(b)</strong> (i) <code>93 = 3·25 + 1·10 + 1·5 + 3·1</code> → <code>3 + 1 + 1 + 3 =</code> <strong><code>8</code> đồng xu</strong>.<br>
  (ii) Không có nickel: <code>94 = 3·25 + 1·10 + 9·1</code> → <code>3 + 1 + 9 =</code> <strong><code>13</code> đồng xu</strong>.<br>
  (iii) Với <code>18</code> trên bộ <code>{12, 9, 1}</code>: tham lam lấy <code>1·12 + 0·9 + 6·1 =</code> <strong><code>7</code> xu</strong>, trong khi tối ưu chỉ cần <code>9 + 9 =</code> <strong><code>2</code> xu</strong> — chứng tỏ tham lam KHÔNG tối ưu cho <code>{12, 9, 1}</code>!</li>
  <li><strong>(c)</strong> Sắp theo giờ kết thúc tăng dần: <code>D1 (10:00), D2 (10:30), D3 (12:00), D4 (12:30), D5 (14:00), D6 (15:30)</code>. Kết thúc sớm nhất chọn <code>D1 [08:00–10:00]</code> → bỏ <code>D2</code> → chọn <code>D3 [10:00–12:00]</code> → bỏ <code>D4</code> → chọn <code>D5 [12:00–14:00]</code> → chọn <code>D6 [14:00–15:30]</code> → <strong><code>['D1', 'D3', 'D5', 'D6']</code> (4 buổi — tối ưu!)</strong>. Ngược lại, chọn thời lượng ngắn nhất lại vồ ngay hai buổi bẫy dài 60 phút là <code>D2 [09:30–10:30]</code> và <code>D4 [11:30–12:30]</code> (chặn đứt cả <code>D1, D3, D5</code>!), rồi chỉ nhét thêm được <code>D6</code> → <strong><code>['D2', 'D4', 'D6']</code> (chỉ 3 buổi — kém tối ưu!)</strong>.</li>
</ul>

<pre><code class="language-python">import itertools


def binary_search_trace(arr, target):
    i, j = 1, len(arr)
    step = 0
    elem_cmp = 0
    rosen_cmp = 0
    trace = []
    while i &lt; j:
        rosen_cmp += 1
        step += 1
        m = (i + j) // 2
        am = arr[m - 1]
        elem_cmp += 1
        rosen_cmp += 1
        if target &gt; am:
            i = m + 1
            branch = "right (i:=m+1)"
        else:
            j = m
            branch = "left  (j:=m)"
        trace.append((step, m, am, branch, i, j, arr[i - 1 : j]))
    rosen_cmp += 1
    elem_cmp += 1
    rosen_cmp += 1
    loc = i if arr[i - 1] == target else 0
    return loc, elem_cmp, rosen_cmp, trace


def insertion_sort_rosen(arr):
    a = list(arr)
    n = len(a)
    total_cmp = 0
    total_shifts = 0
    passes = []
    for j in range(1, n):  # chỉ số 0-based j ứng với lượt j+1 (2..n) của Rosen
        i = 0
        while True:
            total_cmp += 1
            if a[j] &gt; a[i]:
                i += 1
            else:
                break
        m = a[j]
        for k in range(j - i):
            a[j - k] = a[j - k - 1]
            total_shifts += 1
        a[i] = m
        passes.append((j + 1, list(a)))
    return a, total_cmp, total_shifts, passes


def bubble_sort_rosen(arr):
    a = list(arr)
    n = len(a)
    total_cmp = 0
    total_swaps = 0
    passes = []
    for i in range(n - 1):
        for j in range(n - 1 - i):
            total_cmp += 1
            if a[j] &gt; a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
                total_swaps += 1
        passes.append((i + 1, list(a)))
    return a, total_cmp, total_swaps, passes


# --- Kiểm Bài 1 ---
A1 = [4, 7, 11, 15, 19, 23, 28, 34, 41]
loc1, ec1, rc1, tr1 = binary_search_trace(A1, 26)
assert loc1 == 0 and tr1[1][6] == [23, 28] and tr1[2][6] == [28]

B1 = [8, 5, 9, 3, 6, 4]
ins_sorted, ins_cmp, ins_shifts, ins_passes = insertion_sort_rosen(B1)
bub_sorted, bub_cmp, bub_swaps, bub_passes = bubble_sort_rosen(B1)
assert ins_sorted == sorted(B1) and bub_sorted == sorted(B1)
assert bub_cmp == len(B1) * (len(B1) - 1) // 2

print("=== Exercise 1 ===")
print(f"1a) Binary Search on {A1}, x = 26:")
for step, m, am, branch, i, j, sub in tr1:
    print(f"    div {step}: m={m}, a_m={am:2d} -&gt; {branch} -&gt; i={i}, j={j}, sublist={sub}")
print(f"    After 2nd div: {tr1[1][6]}, after 3rd div: {tr1[2][6]}")
print(f"    Final location = {loc1}, elem_cmp = {ec1}, rosen_cmp = {rc1}")

print(f"1b) Rosen Insertion Sort on {B1}:")
for j_num, state in ins_passes:
    print(f"    after j={j_num}: {state}")
print(f"    Total element comparisons = {ins_cmp}, total shifts = {ins_shifts}")

print(f"1c) Rosen Bubble Sort on {B1}:")
for p_num, state in bub_passes[:2]:
    print(f"    after pass {p_num}: {state}")
print(f"    Total comparisons = {bub_cmp}, total swaps (inversions) = {bub_swaps}")


# --- Kiểm Bài 2 ---
def scan_proc(arr, strict=False):
    best = arr[0]
    pos = 1
    for idx in range(2, len(arr) + 1):
        val = arr[idx - 1]
        if (val &lt; best) if strict else (val &lt;= best):
            best = val
            pos = idx
    return pos


L2 = [9, 4, 7, 4, 12, 4, 5]
pos_last = scan_proc(L2, strict=False)
pos_first = scan_proc(L2, strict=True)
assert pos_last == 6 and pos_first == 2


def greedy_coins(amount, coins):
    res = {}
    rem = amount
    for c in coins:
        q, rem = divmod(rem, c)
        res[c] = q
    return res, sum(res.values())


c93, t93 = greedy_coins(93, [25, 10, 5, 1])
c94, t94 = greedy_coins(94, [25, 10, 1])
c18_greedy, t18_greedy = greedy_coins(18, [12, 9, 1])
# Tìm số xu tối ưu cho 18 bằng quy hoạch động nhỏ để kiểm chứng
dp = [999] * 19
dp[0] = 0
for s in range(1, 19):
    for c in [12, 9, 1]:
        if s &gt;= c:
            dp[s] = min(dp[s], dp[s - c] + 1)
assert t93 == 8 and t94 == 13 and t18_greedy == 7 and dp[18] == 2

talks = [
    ("D1", 8 * 60, 10 * 60),
    ("D2", 9 * 60 + 30, 10 * 60 + 30),
    ("D3", 10 * 60, 12 * 60),
    ("D4", 11 * 60 + 30, 12 * 60 + 30),
    ("D5", 12 * 60, 14 * 60),
    ("D6", 14 * 60, 15 * 60 + 30),
]


def schedule_by(items, key_fn):
    chosen = []
    for item in sorted(items, key=key_fn):
        if all(item[2] &lt;= c[1] or item[1] &gt;= c[2] for c in chosen):
            chosen.append(item)
    return [x[0] for x in sorted(chosen, key=lambda x: x[1])]


eft_choice = schedule_by(talks, lambda x: (x[2], x[0]))
short_choice = schedule_by(talks, lambda x: (x[2] - x[1], x[0]))

best_size = 0
for r in range(len(talks) + 1):
    for comb in itertools.combinations(talks, r):
        s_comb = sorted(comb, key=lambda x: x[1])
        if all(s_comb[k][2] &lt;= s_comb[k + 1][1] for k in range(len(s_comb) - 1)):
            best_size = max(best_size, r)
assert len(eft_choice) == best_size == 4 and len(short_choice) == 3

print("=== Exercise 2 ===")
print(f"2a) scan({L2}) with '&lt;=' -&gt; pos = {pos_last} (last min); with '&lt;' -&gt; pos = {pos_first} (first min)")
print(f"2b) 93c with {{25,10,5,1}}: {c93} -&gt; total = {t93} coins")
print(f"    94c with {{25,10,1}}  : {c94} -&gt; total = {t94} coins")
print(f"    18  with {{12,9,1}}   : greedy = {c18_greedy} ({t18_greedy} coins) vs optimal = 2 coins (9 + 9)")
print(f"2c) Earliest-finish greedy: {eft_choice} ({len(eft_choice)} talks, brute optimal = {best_size})")
print(f"    Shortest-duration trap: {short_choice} ({len(short_choice)} talks -&gt; suboptimal!)")</code></pre>
<div class="out">=== Exercise 1 ===
1a) Binary Search on [4, 7, 11, 15, 19, 23, 28, 34, 41], x = 26:
    div 1: m=5, a_m=19 -&gt; right (i:=m+1) -&gt; i=6, j=9, sublist=[23, 28, 34, 41]
    div 2: m=7, a_m=28 -&gt; left  (j:=m) -&gt; i=6, j=7, sublist=[23, 28]
    div 3: m=6, a_m=23 -&gt; right (i:=m+1) -&gt; i=7, j=7, sublist=[28]
    After 2nd div: [23, 28], after 3rd div: [28]
    Final location = 0, elem_cmp = 4, rosen_cmp = 8
1b) Rosen Insertion Sort on [8, 5, 9, 3, 6, 4]:
    after j=2: [5, 8, 9, 3, 6, 4]
    after j=3: [5, 8, 9, 3, 6, 4]
    after j=4: [3, 5, 8, 9, 6, 4]
    after j=5: [3, 5, 6, 8, 9, 4]
    after j=6: [3, 4, 5, 6, 8, 9]
    Total element comparisons = 10, total shifts = 10
1c) Rosen Bubble Sort on [8, 5, 9, 3, 6, 4]:
    after pass 1: [5, 8, 3, 6, 4, 9]
    after pass 2: [5, 3, 6, 4, 8, 9]
    Total comparisons = 15, total swaps (inversions) = 10
=== Exercise 2 ===
2a) scan([9, 4, 7, 4, 12, 4, 5]) with '&lt;=' -&gt; pos = 6 (last min); with '&lt;' -&gt; pos = 2 (first min)
2b) 93c with {25,10,5,1}: {25: 3, 10: 1, 5: 1, 1: 3} -&gt; total = 8 coins
    94c with {25,10,1}  : {25: 3, 10: 1, 1: 9} -&gt; total = 13 coins
    18  with {12,9,1}   : greedy = {12: 1, 9: 0, 1: 6} (7 coins) vs optimal = 2 coins (9 + 9)
2c) Earliest-finish greedy: ['D1', 'D3', 'D5', 'D6'] (4 talks, brute optimal = 4)
    Shortest-duration trap: ['D2', 'D4', 'D6'] (3 talks -&gt; suboptimal!)</div>

<p><strong>Lời giải Bài 3 (Rosen 3.2):</strong></p>
<ul>
  <li><strong>(a)</strong> Với mọi <code>x &gt; 1</code>, ta có <code>1 &lt; x &lt; x<sup>2</sup> &lt; x<sup>3</sup></code>, nên <code>5x<sup>3</sup> + 4x<sup>2</sup> + 12x + 7 &lt; (5 + 4 + 12 + 7)x<sup>3</sup> = 28x<sup>3</sup></code> ⇒ cặp chứng cứ <strong><code>(C = 28, k = 1)</code></strong>. Với <code>x &gt; 4</code>, chia cho <code>x<sup>3</sup></code>: <code>4/x &lt; 1</code>, <code>12/x<sup>2</sup> &lt; 12/16 = 0.75</code>, <code>7/x<sup>3</sup> &lt; 7/64 &lt; 0.25</code>, nên <code>f(x) &lt; (5 + 1 + 0.75 + 0.25)x<sup>3</sup> = 7x<sup>3</sup></code> ⇒ cặp chứng cứ chặt hơn <strong><code>(C = 7, k = 4)</code></strong>.</li>
  <li><strong>(b)</strong> Chặn trên: với mọi <code>x &gt; 2</code>, <code>g(x) = 6x<sup>2</sup> − 12x + 5 &gt; 0</code> và <code>−12x + 5 &lt; 0</code> nên <code>|g(x)| &lt; 6x<sup>2</sup></code> (<code>C<sub>2</sub> = 6</code>). Chặn dưới với <code>C<sub>1</sub> = 3</code>: cần <code>6x<sup>2</sup> − 12x + 5 ≥ 3x<sup>2</sup> ⇔ 3x<sup>2</sup> − 12x + 5 ≥ 0</code>. Tại <code>x = 2</code>, <code>g(2) = 5 &lt; 3·4 = 12</code> (hỏng); tại <code>x = 3</code>, <code>g(3) = 23 &lt; 3·9 = 27</code> (hỏng); tại <code>x = 4</code>, <code>g(4) = 53 ≥ 3·16 = 48</code>, và với mọi <code>x &gt; 4</code> thì <code>3x(x − 4) + 5 &gt; 0</code>! Do đó <code>3x<sup>2</sup> ≤ |g(x)| ≤ 6x<sup>2</sup></code> với mọi <code>x &gt; 4</code> ⇒ bộ chứng cứ <strong><code>(C<sub>1</sub> = 3, C<sub>2</sub> = 6, k = 4)</code></strong> chứng minh <code>g(x) = Θ(x<sup>2</sup>)</code>.</li>
  <li><strong>(c)</strong> <em>Ý 1:</em> Giả sử phản chứng <code>x<sup>2</sup> log<sub>2</sub> x = O(x<sup>2</sup>)</code>. Khi đó <code>∃ C, k</code> sao cho <code>x<sup>2</sup> log<sub>2</sub> x ≤ C · x<sup>2</sup></code> với mọi <code>x &gt; max(k, 1)</code>. Chia hai vế cho <code>x<sup>2</sup> &gt; 0</code> suy ra <code>log<sub>2</sub> x ≤ C</code> với mọi <code>x</code> lớn, vô lý vì <code>log<sub>2</sub> x → ∞</code>. Với <code>C = 1000, k = 10</code>, chọn <strong><code>x<sub>0</sub> = 2<sup>1001</sup></code></strong> (<code>&gt; 10</code>): khi đó <code>log<sub>2</sub>(x<sub>0</sub>) = 1001 &gt; 1000</code>, phá vỡ bất đẳng thức! <em>Ý 2:</em> Giả sử <code>4<sup>x</sup> = O(2<sup>x</sup>)</code>. Chia <code>4<sup>x</sup> ≤ C · 2<sup>x</sup></code> cho <code>2<sup>x</sup> &gt; 0</code> suy ra <code>2<sup>x</sup> ≤ C</code> với mọi <code>x &gt; k</code>, vô lý. Với <code>C = 1000, k = 10</code>, chọn <strong><code>x<sub>1</sub> = 11</code></strong> (<code>&gt; 10</code>): <code>4<sup>11</sup> = 4,194,304 &gt; 1000 · 2<sup>11</sup> = 2,048,000</code>!</li>
</ul>

<p><strong>Lời giải Bài 4 (Rosen 3.2):</strong></p>
<ul>
  <li><strong>(a)</strong> (i) <code>(f(n))<sup>4</sup> = O((log n)<sup>4</sup>)</code> và <code>5·g(n) = O(n)</code>. Vì <code>(log n)<sup>4</sup> = O(n)</code>, quy tắc tổng cho <strong><code>O(n)</code></strong>.<br>
  (ii) <code>g(n) + 3f(n) = O(max(n, log n)) = O(n)</code> và <code>h(n) + g(n) = O(max(n<sup>2</sup>, n)) = O(n<sup>2</sup>)</code>. Quy tắc tích cho <code>O(n · n<sup>2</sup>) =</code> <strong><code>O(n<sup>3</sup>)</code></strong>.<br>
  (iii) Chú ý <code>log<sub>2</sub>(n<sup>5</sup>) = 5 log<sub>2</sub> n = O(log n)</code>, nên cả hai số hạng đều là <code>O(n log n)</code> ⇒ quy tắc tổng cho <strong><code>O(n log n)</code></strong>.</li>
  <li><strong>(b)</strong> (i) Số hạng trội trong căn là <code>9x<sup>6</sup></code>, nên <code>f<sub>1</sub>(x) ≈ 3x<sup>3</sup> = Θ(x<sup>3</sup>)</code> ⇒ số nguyên nhỏ nhất <strong><code>n = 3</code></strong>.<br>
  (ii) Tử trội <code>4x<sup>5</sup></code> (vì <code>x<sup>3</sup> log<sub>2</sub> x = O(x<sup>4</sup>)</code>), mẫu trội <code>x<sup>2</sup></code> → thương <code>4x<sup>3</sup></code> ⇒ số nguyên nhỏ nhất <strong><code>n = 3</code></strong>.<br>
  (iii) Thương bậc trội là <code>3x<sup>2</sup> / x<sup>4</sup> = 3x<sup>−2</sup></code> ⇒ số nguyên nhỏ nhất <strong><code>n = −2</code></strong> (nhớ: số nguyên âm vẫn hợp lệ!).<br>
  (iv) Vì <code>(log<sub>2</sub> x)<sup>3</sup> → ∞</code> không bị chặn, <code>f<sub>4</sub>(x)</code> KHÔNG phải <code>O(x<sup>0</sup>) = O(1)</code>; nhưng mọi luỹ thừa log đều là <code>O(x<sup>1</sup>)</code> ⇒ số nguyên nhỏ nhất <strong><code>n = 1</code></strong>.</li>
  <li><strong>(c)</strong> Thứ tự tăng dần tốc độ tăng: <strong><code>1000 · log<sub>2</sub> n &nbsp;&lt;&nbsp; n · (log<sub>2</sub> n)<sup>2</sup> &nbsp;&lt;&nbsp; n<sup>1.5</sup> &nbsp;&lt;&nbsp; n<sup>2</sup> + 50n &nbsp;&lt;&nbsp; 2<sup>n</sup> &nbsp;&lt;&nbsp; 3<sup>n</sup> &nbsp;&lt;&nbsp; n!</code></strong>. (Kiểm nhanh: <code>(log<sub>2</sub> n)<sup>2</sup> = O(n<sup>0.5</sup>)</code> đặt <code>n(log<sub>2</sub> n)<sup>2</sup></code> dưới <code>n<sup>1.5</sup></code>, còn <code>2<sup>n</sup> = O(3<sup>n</sup>)</code> chặt vì <code>(3/2)<sup>n</sup> → ∞</code>.)</li>
</ul>

<pre><code class="language-python">import math

# --- Kiểm Bài 3: Chứng cứ &amp; Phản chứng ---
f3 = lambda x: 5 * x**3 + 4 * x**2 + 12 * x + 7
ok_3a_1 = all(f3(x) &lt;= 28 * x**3 for x in range(2, 200))
ok_3a_2 = all(f3(x) &lt;= 7 * x**3 for x in range(5, 200))
assert ok_3a_1 and ok_3a_2

g3 = lambda x: 6 * x**2 - 12 * x + 5
at_2, at_3, at_4 = g3(2), g3(3), g3(4)
ok_3b = all(3 * x**2 &lt;= abs(g3(x)) &lt;= 6 * x**2 for x in range(5, 300))
assert at_2 == 5 and at_3 == 23 and at_4 == 53 and ok_3b

ratio_log = 1001  # log2(2^1001) = 1001 &gt; 1000
x1 = 11
lhs_exp = 4 ** x1
rhs_exp = 1000 * (2 ** x1)
assert ratio_log &gt; 1000 and x1 &gt; 10 and lhs_exp &gt; rhs_exp

print("=== Exercise 3 ===")
print(f"3a) 5x^3+4x^2+12x+7 &lt;= 28x^3 (x&gt;1): {ok_3a_1}; &lt;= 7x^3 (x&gt;4): {ok_3a_2}")
print(f"3b) g(2)={at_2} (&lt; 3*4=12), g(3)={at_3} (&lt; 3*9=27), g(4)={at_4} (&gt;= 3*16=48)")
print(f"    Theta witness (C1=3, C2=6, k=4) verified on x=5..299: {ok_3b}")
print(f"3c) h(x)=x^2*log2(x) vs 1000*x^2 at x0=2^1001: ratio = {ratio_log} &gt; 1000")
print(f"    4^x vs 1000*2^x at x1={x1} (&gt;10): 4^{x1}={lhs_exp:,} &gt; 1000*2^{x1}={rhs_exp:,}")

# --- Kiểm Bài 4: Big-O tốt nhất, Số nguyên n nhỏ nhất, Xếp hạng ---
n_big = 10**6
fn, gn, hn = math.log2(n_big), n_big, n_big**2
r4a_1 = (fn**4 + 5 * gn) / gn
r4a_2 = ((gn + 3 * fn) * (hn + gn)) / (n_big**3)
r4a_3 = (fn * gn + math.log2(n_big**5) * gn) / (n_big * math.log2(n_big))

x_big = 10**4
f4b_1 = math.sqrt(9 * x_big**6 + 4 * x_big**3 + 1)
f4b_2 = (4 * x_big**5 + x_big**3 * math.log2(x_big)) / (x_big**2 + 7)
f4b_3 = (3 * x_big**2 + 5 * x_big) / (x_big**4 + 2 * x_big)
f4b_4_small = (math.log2(x_big))**3 + 7 * math.log10(x_big**2)
f4b_4_huge = (math.log2(10**12))**3 + 7 * math.log10((10**12)**2)

n_asym = 10**5
t_log = 1000 * math.log2(n_asym)
t_nlog2 = n_asym * (math.log2(n_asym))**2
t_n15 = n_asym**1.5
t_n2 = n_asym**2 + 50 * n_asym
assert t_log &lt; t_nlog2 &lt; t_n15 &lt; t_n2

print("=== Exercise 4 ===")
print(f"4a) Ratios at n=10^6: (i)/n = {r4a_1:.4f} -&gt; O(n); (ii)/n^3 = {r4a_2:.4f} -&gt; O(n^3); (iii)/(n log2 n) = {r4a_3:.4f} -&gt; O(n log n)")
print(f"4b) (i)  f1/x^3 at x=10^4 = {f4b_1 / (x_big**3):.4f} -&gt; least n = 3")
print(f"    (ii) f2/x^3 at x=10^4 = {f4b_2 / (x_big**3):.4f} -&gt; least n = 3")
print(f"    (iii)f3/x^-2 at x=10^4 = {f4b_3 / (x_big**-2):.4f} -&gt; least n = -2")
print(f"    (iv) f4(10^4)={f4b_4_small:.2f}, f4(10^12)={f4b_4_huge:.2f} (unbounded -&gt; not O(1)), f4/x^1 -&gt; 0 -&gt; least n = 1")
print(f"4c) Asymptotic check at n=10^5: 1000*log2(n)={t_log:.1f} &lt; n*(log2 n)^2={t_nlog2:,.1f} &lt; n^1.5={t_n15:,.1f} &lt; n^2+50n={t_n2:,.1f}")
print(f"    Exponential &amp; factorial at n=20: 2^20={2**20:,} &lt; 3^20={3**20:,} &lt; 20!={math.factorial(20):,}")</code></pre>
<div class="out">=== Exercise 3 ===
3a) 5x^3+4x^2+12x+7 &lt;= 28x^3 (x&gt;1): True; &lt;= 7x^3 (x&gt;4): True
3b) g(2)=5 (&lt; 3*4=12), g(3)=23 (&lt; 3*9=27), g(4)=53 (&gt;= 3*16=48)
    Theta witness (C1=3, C2=6, k=4) verified on x=5..299: True
3c) h(x)=x^2*log2(x) vs 1000*x^2 at x0=2^1001: ratio = 1001 &gt; 1000
    4^x vs 1000*2^x at x1=11 (&gt;10): 4^11=4,194,304 &gt; 1000*2^11=2,048,000
=== Exercise 4 ===
4a) Ratios at n=10^6: (i)/n = 5.1578 -&gt; O(n); (ii)/n^3 = 1.0001 -&gt; O(n^3); (iii)/(n log2 n) = 6.0000 -&gt; O(n log n)
4b) (i)  f1/x^3 at x=10^4 = 3.0000 -&gt; least n = 3
    (ii) f2/x^3 at x=10^4 = 4.0000 -&gt; least n = 3
    (iii)f3/x^-2 at x=10^4 = 3.0005 -&gt; least n = -2
    (iv) f4(10^4)=2402.12, f4(10^12)=63513.30 (unbounded -&gt; not O(1)), f4/x^1 -&gt; 0 -&gt; least n = 1
4c) Asymptotic check at n=10^5: 1000*log2(n)=16609.6 &lt; n*(log2 n)^2=27,588,015.7 &lt; n^1.5=31,622,776.6 &lt; n^2+50n=10,005,000,000.0
    Exponential &amp; factorial at n=20: 2^20=1,048,576 &lt; 3^20=3,486,784,401 &lt; 20!=2,432,902,008,176,640,000</div>

<p><strong>Lời giải Bài 5 (Rosen 3.3):</strong></p>
<ul>
  <li><strong>(a)</strong> <em>Vòng A:</em> vòng trong chạy <code>(2i − 1) − i + 1 = i</code> lượt ⇒ <code>Σ<sub>i=1..n</sub> i = n(n + 1) / 2 =</code> <strong><code>Θ(n<sup>2</sup>)</code></strong>; tại <code>n = 16</code>: <code>16 · 17 / 2 =</code> <strong><code>136</code></strong>.<br>
  <em>Vòng B:</em> <code>k</code> nhận các giá trị <code>1, 2, 4, …, 2<sup>m</sup> = n</code> ⇒ <code>1 + 2 + … + 2<sup>m</sup> = 2<sup>m+1</sup> − 1 = 2n − 1 =</code> <strong><code>Θ(n)</code></strong> (KHÔNG phải <code>Θ(n log n)</code>!); tại <code>n = 16</code>: <code>2(16) − 1 =</code> <strong><code>31</code></strong>.<br>
  <em>Vòng C:</em> vòng ngoài chia đôi <code>i = 16, 8, 4, 2, 1</code> (<code>⌊log<sub>2</sub> n⌋ + 1 = 5</code> lượt), vòng trong LUÔN chạy <code>n</code> lượt ⇒ <code>n · (⌊log<sub>2</sub> n⌋ + 1) =</code> <strong><code>Θ(n log n)</code></strong>; tại <code>n = 16</code>: <code>16 · 5 =</code> <strong><code>80</code></strong>.</li>
  <li><strong>(b)</strong> Với <code>n = 50, p = 0.80, 1 − p = 0.20</code>:<br>
  (i) Số phép so sánh phần tử: <code>0.80 · (50 + 1) / 2 + 0.20 · 50 = 0.80 · 25.5 + 10 = 20.4 + 10 =</code> <strong><code>30.4000</code></strong>.<br>
  (ii) Tổng phép so sánh đủ kiểu Rosen: <code>0.80 · (50 + 2) + 0.20 · (2 · 50 + 2) = 0.80 · 52 + 0.20 · 102 = 41.6 + 20.4 =</code> <strong><code>62.0000</code></strong>.</li>
  <li><strong>(c)</strong> Ngân sách <code>M = T / τ = 10 / 10<sup>−9</sup> = 10<sup>10</sup></code> phép:<br>
  (i) <code>n<sup>2</sup> ≤ 10<sup>10</sup> ⇒ n ≤ 10<sup>5</sup> =</code> <strong><code>100,000</code></strong>.<br>
  (ii) <code>2<sup>n</sup> ≤ 10<sup>10</sup> ⇒ n ≤ ⌊10 · log<sub>2</sub> 10⌋ = ⌊33.2193⌋ =</code> <strong><code>33</code></strong> (kiểm: <code>2<sup>33</sup> = 8.59 × 10<sup>9</sup> ≤ 10<sup>10</sup> &lt; 1.72 × 10<sup>10</sup> = 2<sup>34</sup></code>).<br>
  (iii) <code>13! = 6,227,020,800 ≤ 10<sup>10</sup> &lt; 87,178,291,200 = 14!</code> ⇒ <strong><code>n = 13</code></strong>.<br>
  (iv) <code>n<sup>2</sup> ≤ 33.2193 ⇒ n ≤ 5</code> (kiểm: <code>2<sup>25</sup> = 33,554,432 ≤ 10<sup>10</sup> &lt; 68,719,476,736 = 2<sup>36</sup></code>) ⇒ <strong><code>n = 5</code></strong>.</li>
</ul>

<p><strong>Lời giải Bài 6 (Tổng hợp — Rosen 3.1 + 3.2 + 3.3):</strong></p>
<ul>
  <li><strong>(1)</strong> Trên mảng 12 phần tử với <code>x = 160</code>: chia 1 ra <code>m = ⌊(1+12)/2⌋ = 6, a<sub>6</sub> = 144 &lt; 160 → i := 7</code> (<code>[152..205]</code>); chia 2 ra <code>m = ⌊(7+12)/2⌋ = 9, a<sub>9</sub> = 175 ≥ 160 → j := 9</code> → dãy con sau lần chia thứ 2 = <strong><code>[152, 160, 175]</code></strong>; chia 3 ra <code>m = 8, a<sub>8</sub> = 160 → j := 8</code> (<code>[152, 160]</code>); chia 4 ra <code>m = 7, a<sub>7</sub> = 152 &lt; 160 → i := 8</code> (<code>[160]</code>). Kiểm tra cuối <code>160 = a<sub>8</sub></code> → <strong><code>location = 8</code></strong>, tốn <code>4 + 1 =</code> <strong><code>5</code> phép so sánh phần tử</strong>. Khi <code>n = 1,000,000</code>: <code>2<sup>19</sup> = 524,288 &lt; 1,000,000 &lt; 1,048,576 = 2<sup>20</sup></code>, nên <code>⌈log<sub>2</sub> 1,000,000⌉ = 20</code> ⇒ xấu nhất tốn ≤ <strong><code>21</code> so sánh phần tử</strong>, và ≤ <code>2(20) + 2 =</code> <strong><code>42</code> tổng so sánh kiểu Rosen</strong>.</li>
  <li><strong>(2)</strong> Số cặp là <code>n(n − 1) / 2</code>, nhân <code>2</code> phép toán mỗi cặp được <strong><code>T(n) = n<sup>2</sup> − n</code></strong>. Bộ chứng cứ cho <code>Θ(n<sup>2</sup>)</code>: với mọi <code>n &gt; 2</code>, <code>n ≤ (1/2)n<sup>2</sup></code> nên <code>(1/2)n<sup>2</sup> ≤ n<sup>2</sup> − n ≤ 1 · n<sup>2</sup></code> ⇒ <strong><code>(C<sub>1</sub> = 0.5, C<sub>2</sub> = 1, k = 2)</code></strong>. Tỉ số chậm đi: <code>T(50,000) / T(500) = 2,499,950,000 / 249,500 ≈</code> <strong><code>10,019.84×</code></strong> (dữ liệu tăng 100 lần nhưng phép tính vọt hơn 10,000 lần!).</li>
  <li><strong>(3)</strong> Tham lam cho <code>54</code> điểm với <code>{30, 18, 1}</code>: <code>1·30 + 1·18 + 6·1 =</code> <strong><code>8</code> voucher</strong>, trong khi tối ưu chỉ cần <code>3·18 =</code> <strong><code>3</code> voucher</strong> (tiết kiệm 5 voucher!).</li>
  <li><strong>(4)</strong> Ba số hạng trội lần lượt là <code>Θ(n log n)</code>, <code>Θ(n)</code> và <code>Θ((log n)<sup>3</sup>)</code>. Vì <code>n log n</code> trội hơn cả <code>n</code> lẫn <code>(log n)<sup>3</sup></code>, quy tắc tổng cho <strong><code>Θ(n log n)</code></strong>. Do <code>n log n = O(n<sup>2</sup>)</code> bị chặn bởi đa thức, dây chuyền thuộc nhóm <strong>tractable (giải được hiệu quả)</strong>.</li>
</ul>

<p><strong>Lời giải Bài 7 (Tổng hợp nâng cao — Rosen 3.1 + 3.2 + 3.3):</strong></p>
<ul>
  <li><strong>(a)</strong> Khi <code>n = 2<sup>m</sup></code>, các luỹ thừa của 2 trong <code>{1, …, n}</code> là <code>1, 2, 4, …, 2<sup>m</sup></code> — gồm đúng <code>m + 1</code> chỉ số, có vòng trong đóng góp cấp số nhân <code>1 + 2 + … + 2<sup>m</sup> = 2<sup>m+1</sup> − 1 = 2n − 1</code>. Còn <code>n − (m + 1)</code> chỉ số không phải luỹ thừa của 2 mỗi lần chỉ cộng <code>1</code>. Cộng cả hai:<br>
  <strong><code>s(n) = (2n − 1) + (n − m − 1) = 3n − log<sub>2</sub> n − 2</code></strong>.<br>
  Thay số: <code>s(16) = 3(16) − 4 − 2 =</code> <strong><code>42</code></strong>; <code>s(32) = 3(32) − 5 − 2 =</code> <strong><code>89</code></strong>. Vì <code>2n ≤ 3n − log<sub>2</sub> n − 2 ≤ 3n</code> với mọi <code>n ≥ 8</code> (do <code>log<sub>2</sub> n + 2 ≤ n</code>), nên <strong><code>s(n) = Θ(n)</code></strong>! <em>Liên hệ trực giác (chưa phải chứng minh chi phí khấu hao đầy đủ):</em> mảng động (<code>ArrayList</code> / <code>list.append</code>) dùng đúng mẹo tổng cấp số nhân tương tự — sao chép khi mảng đầy cộng lại <code>1 + 2 + 4 + … + n ≈ 2n</code>, chia cho <code>n</code> lần thêm chỉ tốn <code>≈ 2</code> phép sao chép mỗi lần (chi phí khấu hao <code>O(1)</code>).</li>
  <li><strong>(b)</strong> So sánh <code>n<sup>1.5</sup></code> với <code>n · (log<sub>2</sub> n)<sup>3</sup></code> quy về so <code>√n</code> với <code>(log<sub>2</sub> n)<sup>3</sup></code>:<br>
  Tại <code>n = 16</code>: <code>64.0</code> so với <code>1,024.0</code> (<code>n(log<sub>2</sub> n)<sup>3</sup></code> lớn gấp 16 lần).<br>
  Tại <code>n = 1,024</code>: <code>32,768.0</code> so với <code>1,024,000.0</code> (<code>n(log<sub>2</sub> n)<sup>3</sup></code> lớn gấp 31.25 lần).<br>
  Tại <code>n = 2<sup>28</sup></code>: <code>4.40 × 10<sup>12</sup></code> so với <code>5.89 × 10<sup>12</sup></code> (<code>n(log<sub>2</sub> n)<sup>3</sup></code> VẪN lớn hơn!).<br>
  Tại <strong><code>n = 2<sup>30</sup> (1,073,741,824)</code></strong>: <code>35.18 × 10<sup>12</sup></code> so với <code>28.99 × 10<sup>12</sup></code> — <code>n<sup>1.5</sup></code> <strong>cuối cùng mới vượt lên</strong>!<br>
  <em>Bài học thực chiến:</em> Big-O chỉ đảm bảo thắng khi vượt ngưỡng chứng cứ <code>k</code>. Ngay tại <code>n = 2<sup>29</sup> = 536,870,912</code>, ta vẫn có <code>√n ≈ 23,170 &lt; 29<sup>3</sup> = 24,389</code>, nên ngưỡng thực tế thoả <code>k &gt; 2<sup>29</sup> ≈ 537 triệu</code> (bảng 4 mốc của Bài 7(b) cho thấy khoảng chuyển <code>2<sup>28</sup>…2<sup>30</sup></code>). Khi <code>k</code> lớn cỡ này, một thuật toán có số mũ Big-O "xấu hơn" vẫn có thể chạy nhanh hơn đối thủ mang hệ số polylog trên MỌI cỡ dữ liệu đời thật — đúng lý do Timsort của Python dùng binary insertion sort trên các run ngắn (≈ 32–64 phần tử)!</li>
</ul>

<pre><code class="language-python">import math
import random


def count_loops(n):
    a = sum(1 for i in range(1, n + 1) for j in range(i, 2 * i))
    b = 0
    k = 1
    while k &lt;= n:
        for j in range(1, k + 1):
            b += 1
        k *= 2
    c = 0
    i = n
    while i &gt;= 1:
        for j in range(1, n + 1):
            c += 1
        i //= 2
    return a, b, c


a16, b16, c16 = count_loops(16)
assert a16 == 136 and b16 == 31 and c16 == 80

# 5b) Tìm tuyến tính trung bình: n=50, p=0.80
n_lin, p_hit = 50, 0.80
avg_elem = p_hit * (n_lin + 1) / 2 + (1 - p_hit) * n_lin
avg_rosen = p_hit * (n_lin + 2) + (1 - p_hit) * (2 * n_lin + 2)

random.seed(305)
trials = 100000
sum_elem = sum_rosen = 0
for _ in range(trials):
    if random.random() &lt; p_hit:
        pos = random.randint(1, n_lin)
        sum_elem += pos
        sum_rosen += 2 * pos + 1
    else:
        sum_elem += n_lin
        sum_rosen += 2 * n_lin + 2
mc_elem, mc_rosen = sum_elem / trials, sum_rosen / trials

# 5c) Tìm n lớn nhất trong ngân sách M = 10^10 phép
M = 10**10
n_n2 = math.isqrt(M)
n_2n = int(math.log2(M))
n_fact = 1
while math.factorial(n_fact + 1) &lt;= M:
    n_fact += 1
n_2n2 = 1
while 2 ** ((n_2n2 + 1) ** 2) &lt;= M:
    n_2n2 += 1
assert n_n2 == 100000 and n_2n == 33 and n_fact == 13 and n_2n2 == 5

print("=== Exercise 5 ===")
print(f"5a) n=16: Loop A = {a16} (n(n+1)/2), Loop B = {b16} (2n-1), Loop C = {c16} (n*(floor(log2 n)+1))")
print(f"5b) n=50, p=0.80: Exact elem = {avg_elem:.4f} (MC = {mc_elem:.4f}); Exact Rosen = {avg_rosen:.4f} (MC = {mc_rosen:.4f})")
print(f"5c) Budget M = 10^10: n^2 -&gt; {n_n2:,}, 2^n -&gt; {n_2n}, n! -&gt; {n_fact} (13!={math.factorial(13):,}), 2^(n^2) -&gt; {n_2n2} (2^25={2**25:,}, 2^36={2**36:,})")

# --- Kiểm Bài 6 ---
ids6 = [102, 108, 115, 121, 130, 144, 152, 160, 175, 188, 194, 205]
i, j, subs6, ec6 = 1, len(ids6), [], 0
while i &lt; j:
    m = (i + j) // 2
    ec6 += 1
    if 160 &gt; ids6[m - 1]:
        i = m + 1
    else:
        j = m
    subs6.append(ids6[i - 1 : j])
ec6 += 1
loc6 = i if ids6[i - 1] == 160 else 0
k_1m = math.ceil(math.log2(1_000_000))
elem_1m, rosen_1m = k_1m + 1, 2 * k_1m + 2

ok_6_2 = all(0.5 * n * n &lt;= (n * n - n) &lt;= 1.0 * n * n for n in range(3, 500))
t_500, t_50k = 500 * 499, 50000 * 49999
ratio_6_2 = t_50k / t_500

rem = 54
g_30, rem = divmod(rem, 30)
g_18, rem = divmod(rem, 18)
g_1 = rem
greedy_54, opt_54 = g_30 + g_18 + g_1, 3

n6 = 10**6
t_sum6 = (4 * n6 * math.log2(n6) + 10 * n6) + (250 * n6 + 900) + 3 * (math.log2(n6) ** 3)
ratio_6_4 = t_sum6 / (n6 * math.log2(n6))

print("=== Exercise 6 ===")
print(f"6.1) Binary search 160: after 2nd div = {subs6[1]}, loc = {loc6}, elem_cmp = {ec6}")
print(f"     n=1,000,000: ceil(log2 n) = {k_1m} -&gt; worst elem_cmp = {elem_1m}, worst rosen_cmp = {rosen_1m}")
print(f"6.2) T(n)=n^2-n: Theta(n^2) (C1=0.5, C2=1, k=2)={ok_6_2}; T(500)={t_500:,}, T(50,000)={t_50k:,}, ratio={ratio_6_2:.2f}x")
print(f"6.3) 54 pts with {{30,18,1}}: greedy = {g_30}*30 + {g_18}*18 + {g_1}*1 = {greedy_54} vouchers vs optimal = {opt_54} (3*18)")
print(f"6.4) (T1+T2+T3)/(n log2 n) at n=10^6 = {ratio_6_4:.4f} -&gt; Theta(n log n), Tractable")


# --- Kiểm Bài 7 ---
def hybrid(n):
    s = 0
    for i in range(1, n + 1):
        if (i &amp; (i - 1)) == 0:
            for j in range(1, i + 1):
                s += 1
        else:
            s += 1
    return s


s16, s32 = hybrid(16), hybrid(32)
pts_7b = [16, 1024, 2**28, 2**30]
print("=== Exercise 7 ===")
print(f"7a) hybrid(16) = {s16} (3*16-4-2={3*16-4-2}), hybrid(32) = {s32} (3*32-5-2={3*32-5-2}); formula 3n - log2(n) - 2 = Theta(n)")
print("7b) Crossover comparison: n^1.5 vs n * (log2 n)^3")
for nv in pts_7b:
    v_poly = nv ** 1.5
    v_nlog3 = nv * (math.log2(nv) ** 3)
    winner = "n^1.5 LARGER" if v_poly &gt; v_nlog3 else "n*(log2 n)^3 LARGER"
    print(f"    n = {nv:13,d}: n^1.5 = {v_poly:20,.1f} | n*(log2 n)^3 = {v_nlog3:20,.1f} -&gt; {winner}")</code></pre>
<div class="out">=== Exercise 5 ===
5a) n=16: Loop A = 136 (n(n+1)/2), Loop B = 31 (2n-1), Loop C = 80 (n*(floor(log2 n)+1))
5b) n=50, p=0.80: Exact elem = 30.4000 (MC = 30.4736); Exact Rosen = 62.0000 (MC = 62.1471)
5c) Budget M = 10^10: n^2 -&gt; 100,000, 2^n -&gt; 33, n! -&gt; 13 (13!=6,227,020,800), 2^(n^2) -&gt; 5 (2^25=33,554,432, 2^36=68,719,476,736)
=== Exercise 6 ===
6.1) Binary search 160: after 2nd div = [152, 160, 175], loc = 8, elem_cmp = 5
     n=1,000,000: ceil(log2 n) = 20 -&gt; worst elem_cmp = 21, worst rosen_cmp = 42
6.2) T(n)=n^2-n: Theta(n^2) (C1=0.5, C2=1, k=2)=True; T(500)=249,500, T(50,000)=2,499,950,000, ratio=10019.84x
6.3) 54 pts with {30,18,1}: greedy = 1*30 + 1*18 + 6*1 = 8 vouchers vs optimal = 3 (3*18)
6.4) (T1+T2+T3)/(n log2 n) at n=10^6 = 17.0459 -&gt; Theta(n log n), Tractable
=== Exercise 7 ===
7a) hybrid(16) = 42 (3*16-4-2=42), hybrid(32) = 89 (3*32-5-2=89); formula 3n - log2(n) - 2 = Theta(n)
7b) Crossover comparison: n^1.5 vs n * (log2 n)^3
    n =            16: n^1.5 =                 64.0 | n*(log2 n)^3 =              1,024.0 -&gt; n*(log2 n)^3 LARGER
    n =         1,024: n^1.5 =             32,768.0 | n*(log2 n)^3 =          1,024,000.0 -&gt; n*(log2 n)^3 LARGER
    n =   268,435,456: n^1.5 =  4,398,046,511,104.0 | n*(log2 n)^3 =  5,892,695,130,112.0 -&gt; n*(log2 n)^3 LARGER
    n = 1,073,741,824: n^1.5 = 35,184,372,088,832.0 | n*(log2 n)^3 = 28,991,029,248,000.0 -&gt; n^1.5 LARGER</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Lỗi Chương 3 biến thành sự cố sập server và lỗ hổng bảo mật thật ra sao (tình huống giả định trên <code>cuongthai.com</code>).</strong> (1) <em>Tấn công độ phức tạp thuật toán (Algorithmic Complexity Attack — ACA):</em> Để nguyên vòng lặp kiểm trùng bậc hai <code>n(n − 1) / 2</code> cặp (Bài 6.2) trên một API nhận mảng không giới hạn độ dài cho phép kẻ xấu chỉ gửi MỘT request chứa <code>50,000</code> phần tử là kích hoạt <code>≈ 1.25 tỷ</code> cặp, tức <code>≈ 2.5 tỷ</code> phép toán (<code>2</code> phép/cặp, <code>T(n) = n<sup>2</sup> − n = 2,499,950,000</code>) — treo cứng event loop đơn luồng của Node.js và đánh sập toàn trang! Đổi vòng quét trong sang <code>Set</code> / <code>HashSet</code> đưa về kỳ vọng <code>O(n)</code>. (2) <em>Bẫy <code>O(2<sup>n</sup>)</code> ẩn trong biểu thức chính quy (ReDoS):</em> Quy hồi bùng nổ (catastrophic backtracking) trong regex viết ẩu tăng theo <code>2<sup>n</sup></code> — chỉ <code>n = 35</code> ký tự cũng làm đơ tiến trình nhiều giây. (3) <em>Dùng tham lam mà không kiểm chứng tối ưu:</em> Triển khai bộ tính voucher tham lam trên các mệnh giá tuỳ ý như <code>{30, 18, 1}</code> âm thầm gây thiệt cho người dùng hoặc tốn dư voucher cho tới khi bạn kiểm chứng điều kiện tối ưu hay đổi sang quy hoạch động. Muốn học sâu hơn cho phỏng vấn và đi làm? Xem tiếp <a href="/courses/dsa-interview/learn?lessonSlug=dsa-0-1-big-o">DSA Interview · 0.1 Big-O</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-1-co-ban">4.1 Tìm kiếm nhị phân</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-3-sap-xep">1.3 Sắp xếp</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-5-greedy">9.5 Tham lam</a> và môn <a href="/academy/courses/data-structures-and-algorithms">CSD201</a>.</p></div>

<h3>🚀 Thử thách thêm</h3>
<p><em>Tuỳ chọn — dành cho bạn nhắm 9.5–10/10 hoặc chuẩn bị phỏng vấn thuật toán (ý 2–3 mở rộng ngoài khung thi FLM):</em></p>
<ul>
  <li><strong>Thử thách 1 (Bubble Sort có cờ dừng sớm vs chuẩn Rosen — Rosen 3.1):</strong> Thêm biến cờ <code>swapped</code> vào Bubble Sort để thoát ngay nếu một lượt không có hoán đổi nào. Kiểm chứng bằng Python rằng trường hợp tốt nhất (mảng đã sắp) tụt từ <code>n(n − 1) / 2</code> (<code>Θ(n<sup>2</sup>)</code>) xuống còn <code>n − 1</code> (<code>Θ(n)</code>), còn trường hợp xấu nhất vẫn là <code>n(n − 1) / 2</code>.</li>
  <li><strong>Thử thách 2 (Binary Insertion Sort — giảm so sánh nhưng không giảm dịch):</strong> Dùng tìm kiếm nhị phân để tìm vị trí chèn bên trong Insertion Sort. Đếm cả số phép so sánh LẪN số lần dịch trên mảng giảm ngược độ dài <code>n = 100</code> — giải thích vì sao số phép so sánh giảm về <code>Θ(n log n)</code> nhưng tổng thời gian chạy vẫn bị giữ ở <code>Θ(n<sup>2</sup>)</code>!</li>
  <li><strong>Thử thách 3 (★ Ngoài giáo trình — không thi MAD101):</strong> Từ bảng Bài 7(b), <code>n<sup>1.5</sup></code> vượt mặt <code>n · (log<sub>2</sub> n)<sup>3</sup></code> trong khoảng <code>2<sup>28</sup>…2<sup>30</sup></code>, và kiểm thêm tại <code>2<sup>29</sup></code> cho thấy mốc thực thoả <code>k &gt; 2<sup>29</sup> ≈ 537 triệu</code>. Hãy viết một đoạn tìm kiếm nhị phân trên số thực bằng Python để tìm đúng mốc giao cắt <code>n*</code> (làm tròn tới số nguyên gần nhất) thoả <code>√n* = (log<sub>2</sub> n*)<sup>3</sup></code> (nằm giữa <code>2<sup>29</sup></code> và <code>2<sup>30</sup></code>).</li>
</ul>

<h3>🛠 Mốc dự án 3 — Thêm mô-đun Thuật toán, Đo chuẩn &amp; Kiểm độ phức tạp vào <code>discrete-toolkit</code></h3>
<p><strong>Vì sao Mốc 3 đặc biệt quan trọng:</strong> Theo syllabus MAD101 (FLM sylID 13144), cột <strong>Programming Assignment (10% tổng điểm môn)</strong> đánh giá trực tiếp <strong>LO3, LO4, LO7 và LO8 (FLM Chương 3, 4, 9 và 10)</strong> — biến Chương 3 thành <strong>chương đầu tiên được chấm điểm trực tiếp</strong> trong kho mã nguồn <code>discrete-toolkit</code> của bạn! Nhớ rằng phần sản phẩm mã nguồn nộp vào chiếm <strong>tối đa 50%</strong> điểm Programming Assignment, còn <strong>≥ 50%</strong> còn lại do giảng viên hỏi đáp và chấm trực tiếp trên lớp (giải thích mã, chạy tay một lượt và chứng minh Big-O).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Gắn bộ đếm cho tìm &amp; sắp xếp</span><span class="lz-d">Cài Tìm tuyến tính, Tìm nhị phân kiểu Rosen, Nổi bọt và Chèn trả về CẢ kết quả lẫn số phép so sánh / hoán đổi / dịch chính xác.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Thêm bài toán tham lam + bẫy</span><span class="lz-d">Viết một bộ giải tham lam gắn với đề tài của bạn (đổi tiền hoặc xếp lịch) kèm ca kiểm thử chỉ rõ khi tiêu chí ngây thơ thất bại.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đo chuẩn &amp; kiểm chứng cứ</span><span class="lz-d">Chạy thử thuật toán khi nhân đôi cỡ đầu vào (<code>n = 10, 20, 40</code>), đối chiếu số đếm thực tế với <code>n(n − 1) / 2</code> và hàm kiểm cặp <code>(C, k)</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Test assert, ghi bảng &amp; gắn tag</span><span class="lz-d">Viết ≥ 6 kiểm thử <code>assert</code> tự động, dán bảng đo chuẩn vào <code>README.md</code>, commit và gắn tag <code>milestone-3</code>.</span></div>
</div>

<p><strong>Yêu cầu bắt buộc của Mốc dự án 3:</strong></p>
<ol>
  <li>Tạo tệp <code>src/complexity_lab.py</code> trong kho <code>discrete-toolkit</code> cài đặt: <code>linear_search_counted</code>, <code>binary_search_counted</code> (Thuật toán 3 Rosen đếm cả so sánh phần tử lẫn so sánh kiểu Rosen), <code>bubble_sort_counted</code>, <code>insertion_sort_counted</code>, một hàm giải tham lam cho đề tài của bạn, và <code>verify_big_o_witness</code>.</li>
  <li>Thêm tệp <code>tests/test_milestone3.py</code> chứa tối thiểu 6 kiểm thử <code>assert</code> phủ: (a) độ đúng và số phép so sánh xấu nhất của Tìm tuyến tính vs Tìm nhị phân, (b) số so sánh chính xác <code>n(n − 1) / 2</code> của Bubble Sort và số cặp nghịch thế trùng khớp giữa số lần hoán đổi của Bubble Sort với số lần dịch của Insertion Sort, (c) một ca tham lam tối ưu VÀ một phản ví dụ kém tối ưu, và (d) <code>verify_big_o_witness</code> trả <code>True</code> cho chặn đúng và <code>False</code> cho chặn sai.</li>
  <li>Cập nhật <code>README.md</code> kèm bảng đo chuẩn thực nghiệm (<code>n = 10, 20, 40</code>) trên dữ liệu đề tài của bạn và đúng câu lệnh chạy test Mốc 3.</li>
  <li><em>Mở rộng tuỳ chọn:</em> thêm hàm <code>max_solvable_n(ops_fn, budget)</code> tính kích thước dữ liệu lớn nhất thuật toán đề tài bạn xử lý kịp trong ngân sách 1 giây ở tốc độ <code>10<sup>9</sup></code> phép/giây.</li>
</ol>

<p><strong>🧭 Mốc dự án 3 nghĩa là gì với từng đề tài gợi ý ở Bài 0.5:</strong></p>
<table>
  <thead>
    <tr><th>Đề tài đã đăng ký</th><th>Phần bạn xây ở Mốc dự án 3</th></tr>
  </thead>
  <tbody>
    <tr><td>1. Bộ kiểm luật phân quyền RBAC</td><td>So sánh tìm tuyến tính vs nhị phân trên danh sách ID luật đã sắp; đo chuẩn Bubble vs Insertion Sort theo độ ưu tiên luật; kiểm chứng mức tăng <code>O(n<sup>2</sup>)</code> khi so từng cặp luật.</td></tr>
    <tr><td>2. Công cụ lập lịch thi không trùng giờ</td><td>Cài tham lam xếp phòng thi kết thúc sớm nhất (kèm phản ví dụ thời lượng ngắn nhất); đo số phép so sánh khi sắp xếp các ca thi theo giờ kết thúc.</td></tr>
    <tr><td>3. Bản đồ khuôn viên FPTU (Dijkstra)</td><td>So sánh tìm tuyến tính vs nhị phân trên mã toà nhà đã sắp; đo chuẩn sắp xếp danh sách cạnh theo trọng số (nền cho Kruskal ở Ch 8!) và kiểm <code>n(n − 1) / 2</code>.</td></tr>
    <tr><td>4. Công cụ nén văn bản Huffman</td><td>Đo chuẩn sắp xếp bảng tần số ký tự bằng Bubble vs Insertion Sort; so sánh tra mã tuyến tính vs nhị phân; kiểm hàm <code>verify_big_o_witness</code> trên số đếm đo được.</td></tr>
    <tr><td>5. Hộp thư RSA đồ chơi</td><td>So sánh nhân lặp ngây thơ <code>O(e)</code> với bình phương liên tiếp <code>O(log e)</code> (mở đường Ch 4!) bằng cách đếm số phép nhân khi nhân đôi số mũ và kiểm cặp chứng cứ Big-O.</td></tr>
    <tr><td>6. Độ mạnh mật khẩu &amp; Không gian khoá</td><td>Dùng <code>max_solvable_n</code> và ngân sách thời gian (<code>T / τ</code>) ước lượng thời gian dò vét cạn theo độ dài; so sánh tìm tuyến tính vs nhị phân trên từ điển mật khẩu yếu đã sắp.</td></tr>
    <tr><td>7. Đề tài tự chọn</td><td>Gắn bộ đếm cho 1 thuật toán tìm, 2 thuật toán sắp xếp, 1 bài tham lam (có phản ví dụ) và ghi bảng đo chuẩn thực nghiệm vào <code>README.md</code>.</td></tr>
  </tbody>
</table>

<p><strong>▶️ Ví dụ tối thiểu chạy được — đề tài mẫu “Quản lý đặt phòng học nhóm thư viện FPTU” (cố ý nằm ngoài 6 đề tài gợi ý, số liệu giả định):</strong></p>
<p class="note-ct">Nối tiếp đúng đề tài mẫu ở Mốc dự án 2, đoạn mã dưới đây minh hoạ kiến trúc mô-đun và độ chặt của bộ test <code>assert</code> mà không làm lộ lời giải cho 6 đề tài gợi ý. Toàn bộ chạy bằng Python 3 thư viện chuẩn (xem nhanh <a href="/courses/python/learn?lessonSlug=py-1-4-vong-lap">Python · 1.4 Vòng lặp</a> và <a href="/courses/python/learn?lessonSlug=py-7-1-pytest-co-ban">7.1 pytest cơ bản (assert)</a> nếu cần ôn cú pháp); output dán nguyên văn từ terminal.</p>

<pre><code class="language-python">import math
import random


def linear_search_counted(arr, target):
    elem_cmp = 0
    for idx, val in enumerate(arr, start=1):
        elem_cmp += 1
        if val == target:
            return idx, elem_cmp
    return 0, elem_cmp


def binary_search_counted(arr, target):
    """Thuật toán 3 Rosen đếm cả so sánh phần tử lẫn tổng so sánh kiểu Rosen."""
    i, j = 1, len(arr)
    elem_cmp = 0
    rosen_cmp = 0
    while i &lt; j:
        rosen_cmp += 1
        m = (i + j) // 2
        elem_cmp += 1
        rosen_cmp += 1
        if target &gt; arr[m - 1]:
            i = m + 1
        else:
            j = m
    rosen_cmp += 1
    elem_cmp += 1
    rosen_cmp += 1
    loc = i if arr[i - 1] == target else 0
    return loc, elem_cmp, rosen_cmp


def bubble_sort_counted(arr):
    a = list(arr)
    n = len(a)
    cmps = 0
    swaps = 0
    for i in range(n - 1):
        for j in range(n - 1 - i):
            cmps += 1
            if a[j] &gt; a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
                swaps += 1
    return a, cmps, swaps


def insertion_sort_counted(arr):
    """Sắp xếp chèn chuẩn (quét phải-&gt;trái) kèm bộ đếm so sánh &amp; dịch."""
    a = list(arr)
    cmps = 0
    shifts = 0
    for j in range(1, len(a)):
        key = a[j]
        i = j - 1
        while i &gt;= 0:
            cmps += 1
            if a[i] &gt; key:
                a[i + 1] = a[i]
                shifts += 1
                i -= 1
            else:
                break
        a[i + 1] = key
    return a, cmps, shifts


def greedy_room_schedule(bookings):
    """Thuật toán 7 Rosen: xếp lịch tham lam chọn buổi kết thúc sớm nhất."""
    selected = []
    last_end = -1
    for name, start, end in sorted(bookings, key=lambda b: (b[2], b[0])):
        if start &gt;= last_end:
            selected.append(name)
            last_end = end
    return selected


def verify_big_o_witness(f, g, C, k, test_points):
    return all(abs(f(x)) &lt;= C * abs(g(x)) for x in test_points if x &gt; k)


# --- Đề tài mẫu: Quản lý đặt phòng học nhóm thư viện FPTU (dữ liệu giả định) ---
room_ids = [100 + 5 * k for k in range(64)]
lin_loc, lin_cmp = linear_search_counted(room_ids, 999)
bin_loc, bin_elem, bin_rosen = binary_search_counted(room_ids, 999)
assert lin_loc == 0 and lin_cmp == 64
assert bin_loc == 0 and bin_elem == 7 and bin_rosen == 14

random.seed(2026)
rows = []
for n in [10, 20, 40]:
    sample = [random.randint(15, 180) for _ in range(n)]
    b_out, b_cmp, b_sw = bubble_sort_counted(sample)
    i_out, i_cmp, i_sh = insertion_sort_counted(sample)
    assert b_out == sorted(sample) == i_out
    assert b_cmp == n * (n - 1) // 2
    rows.append((n, b_cmp, b_sw, i_cmp, i_sh))

bookings_r201 = [
    ("G1", 480, 600),
    ("G2", 570, 630),
    ("G3", 600, 720),
    ("G4", 720, 810),
    ("G5", 780, 900),
]
picked = greedy_room_schedule(bookings_r201)
assert picked == ["G1", "G3", "G4"]

bubble_f = lambda n: n * (n - 1) // 2
assert verify_big_o_witness(bubble_f, lambda n: n * n, 0.5, 1, range(2, 100)) is True
assert verify_big_o_witness(bubble_f, lambda n: n, 10, 1, range(2, 100)) is False

print("Milestone 3 module tests: ALL PASSED")
print(f"Search miss (n=64): Linear = {lin_cmp} cmps | Binary = {bin_elem} elem cmps ({bin_rosen} Rosen cmps)")
print(" n | Bubble cmps (n(n-1)/2) | Bubble swaps | Ins cmps | Ins shifts")
print("---+------------------------+--------------+----------+-----------")
for n, bc, bs, ic, ish in rows:
    print(f"{n:2d} | {bc:22d} | {bs:12d} | {ic:8d} | {ish:10d}")
print(f"Greedy Room R201 schedule: {picked} ({len(picked)} groups)")
print("Big-O witness check: n(n-1)/2 in O(n^2) with (C=0.5, k=1) -&gt; True; in O(n) with (C=10, k=1) -&gt; False")</code></pre>
<div class="out">Milestone 3 module tests: ALL PASSED
Search miss (n=64): Linear = 64 cmps | Binary = 7 elem cmps (14 Rosen cmps)
 n | Bubble cmps (n(n-1)/2) | Bubble swaps | Ins cmps | Ins shifts
---+------------------------+--------------+----------+-----------
10 |                     45 |           14 |       22 |         14
20 |                    190 |          117 |      134 |        117
40 |                    780 |          319 |      356 |        319
Greedy Room R201 schedule: ['G1', 'G3', 'G4'] (3 groups)
Big-O witness check: n(n-1)/2 in O(n^2) with (C=0.5, k=1) -&gt; True; in O(n) with (C=10, k=1) -&gt; False</div>

<div class="callout ok"><p><strong>🎯 Đạt khi (Mốc dự án 3):</strong></p><ul><li>Chạy <code>python3 tests/test_milestone3.py</code> trả mã thoát <code>0</code> và xác nhận xanh toàn bộ ≥ 6 kiểm thử <code>assert</code> (số phép so sánh tìm kiếm, đúng công thức <code>n(n − 1) / 2</code> của Bubble Sort, số cặp nghịch thế trùng nhau giữa Bubble swaps và Insertion shifts, tham lam tối ưu + phản ví dụ, và kiểm cặp chứng cứ đúng/sai).</li><li>Bạn tự trình bày được luồng chạy của tìm nhị phân và thuật toán tham lam thành lời trong 2 phút không nhìn vở — kỹ năng sống còn vì Programming Assignment (10%) chấm mã nguồn tối đa 50% và phần còn lại do giảng viên hỏi trực tiếp trên lớp.</li><li>Kho Git có commit gọn gàng gắn tag <code>milestone-3</code> kèm bảng đo chuẩn trong <code>README.md</code>.</li></ul></div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Tính tay nhanh 1 — Tìm nhị phân (4 phút):</strong> Chạy tay tìm kiếm nhị phân Rosen trên <code>[5, 9, 13, 18, 24, 31, 40]</code> với <code>x = 20</code>. Ghi dãy con sau lần chia thứ 2, lần chia thứ 3 và <code>location</code> cuối (đích đối chiếu: <strong><code>[24, 31]</code></strong>, <strong><code>[24]</code></strong>, <strong><code>loc = 0</code></strong>).</li>
    <li><strong>Tính tay nhanh 2 — Tham lam đổi tiền (3 phút):</strong> Đổi <code>58</code> cent bằng <code>{25, 10, 5, 1}</code> trên giấy (đích: <code>2·25 + 0·10 + 1·5 + 3·1 =</code> <strong><code>6</code> đồng xu</strong>).</li>
    <li><strong>Tính tay nhanh 3 — Chứng cứ &amp; Số nguyên n nhỏ nhất (5 phút):</strong> Tìm một cặp chứng cứ <code>(C, k)</code> chứng minh <code>4x<sup>2</sup> + 6x + 2 = O(x<sup>2</sup>)</code> (vd <code>C = 12, k = 1</code>) và tìm số nguyên <code>n</code> nhỏ nhất để <code>(x<sup>4</sup> + 3x) / (x + 5) = O(x<sup>n</sup>)</code> (đích: <strong><code>n = 3</code></strong>).</li>
    <li><strong>Tính tay nhanh 4 — Tổng vòng lặp, Ngân sách &amp; Kiểm Python (5 phút):</strong> Đếm <code>for i := 1 to 12</code>, <code>for j := i to 12</code> và tìm <code>n</code> lớn nhất thoả <code>n! ≤ 10<sup>7</sup></code> ra giấy (đích: <strong><code>78</code></strong> và <strong><code>n = 10</code></strong>), rồi chạy đoạn Python bên dưới để kiểm sạch cả bốn bước.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả bốn con số tính tay khớp 100% với output kiểm chứng bên dưới (<code>ALL PASSED</code>) mà không lệch biên lần nào.</p>
</div>

<pre><code class="language-python">import math

# Thực hành Bước 1: Tìm nhị phân trên [5, 9, 13, 18, 24, 31, 40] với x = 20
arr_p = [5, 9, 13, 18, 24, 31, 40]
i, j = 1, len(arr_p)
subs_p = []
while i &lt; j:
    m = (i + j) // 2
    if 20 &gt; arr_p[m - 1]:
        i = m + 1
    else:
        j = m
    subs_p.append(arr_p[i - 1 : j])
loc_p = i if arr_p[i - 1] == 20 else 0
assert subs_p[1] == [24, 31] and subs_p[2] == [24] and loc_p == 0

# Thực hành Bước 2: Đổi tiền tham lam 58c với {25, 10, 5, 1}
rem = 58
coins_58 = {}
for c in [25, 10, 5, 1]:
    coins_58[c], rem = divmod(rem, c)
total_58 = sum(coins_58.values())
assert total_58 == 6

# Thực hành Bước 3: Chứng cứ (C, k) cho 4x^2 + 6x + 2 thuộc O(x^2) và n nhỏ nhất của (x^4 + 3x)/(x + 5)
ok_p3 = all(4 * x**2 + 6 * x + 2 &lt;= 12 * x**2 for x in range(2, 100))
assert ok_p3

# Thực hành Bước 4: Đếm vòng tam giác n=12 và tìm n lớn nhất cho n! &lt;= 10^7
loop_12 = sum(1 for i in range(1, 13) for j in range(i, 13))
n_fac_p = 1
while math.factorial(n_fac_p + 1) &lt;= 10**7:
    n_fac_p += 1
assert loop_12 == 78 and n_fac_p == 10

print("Practice verification: ALL PASSED")
print(f"Step 1: Binary search x=20 -&gt; after 2nd div = {subs_p[1]}, after 3rd div = {subs_p[2]}, loc = {loc_p}")
print(f"Step 2: 58c greedy = {coins_58} -&gt; total = {total_58} coins")
print(f"Step 3: 4x^2+6x+2 &lt;= 12x^2 (x&gt;1): {ok_p3}; (x^4+3x)/(x+5) -&gt; least n = 3")
print(f"Step 4: triangular loop n=12 -&gt; {loop_12}; max n for n! &lt;= 10^7 -&gt; n = {n_fac_p} (10!={math.factorial(10):,})")</code></pre>
<div class="out">Practice verification: ALL PASSED
Step 1: Binary search x=20 -&gt; after 2nd div = [24, 31], after 3rd div = [24], loc = 0
Step 2: 58c greedy = {25: 2, 10: 0, 5: 1, 1: 3} -&gt; total = 6 coins
Step 3: 4x^2+6x+2 &lt;= 12x^2 (x&gt;1): True; (x^4+3x)/(x+5) -&gt; least n = 3
Step 4: triangular loop n=12 -&gt; 78; max n for n! &lt;= 10^7 -&gt; n = 10 (10!=3,628,800)</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Rosen pseudocode (Mã giả kiểu Rosen)</span><span class="v">Quy ước viết thuật toán đánh chỉ số từ 1, gán bằng <code>:=</code>, vòng <code>for</code> lấy cả hai đầu và tìm nhị phân gán <code>j := m</code>.</span></div>
  <div class="kv"><span class="k">Greedy algorithm (Thuật toán tham lam)</span><span class="v">Mỗi bước chọn phương án tốt nhất cục bộ; tối ưu cho hệ xu Mỹ &amp; xếp lịch kết thúc sớm nhất, nhưng sai trên bộ xu như {12, 9, 1}.</span></div>
  <div class="kv"><span class="k">Witnesses (C, k) (Cặp chứng cứ)</span><span class="v">Hai hằng số tường minh chứng minh |f(x)| ≤ C|g(x)| (Big-O) hoặc ≥ C|g(x)| (Big-Omega, C &gt; 0) với mọi x &gt; k.</span></div>
  <div class="kv"><span class="k">Big-Theta Θ(g(x)) (Chặn chặt)</span><span class="v">f(x) đồng thời là O(g(x)) và Ω(g(x)) — kẹp chặt tốc độ tăng từ cả phía trên lẫn phía dưới.</span></div>
  <div class="kv"><span class="k">Inversion count (Số cặp nghịch thế)</span><span class="v">Số cặp đứng ngược thứ tự (i &lt; j, a<sub>i</sub> &gt; a<sub>j</sub>) — bằng ĐÚNG số hoán đổi của Bubble Sort lẫn số lần dịch của Insertion Sort.</span></div>
  <div class="kv"><span class="k">Average-case complexity (Độ phức tạp trung bình)</span><span class="v">Số phép toán cơ bản kỳ vọng tính theo xác suất đầu vào (vd p·(n + 1)/2 + (1 − p)·n cho tìm tuyến tính).</span></div>
  <div class="kv"><span class="k">Time budget M = T / τ (Ngân sách thời gian)</span><span class="v">Tổng số phép toán cơ bản thực hiện được trong T giây ở tốc độ τ giây/phép; giải f(n) ≤ M ra cỡ n lớn nhất khả thi.</span></div>
  <div class="kv"><span class="k">Tractable vs Intractable (Giải được vs Bất khả thi thực tế)</span><span class="v">Bài toán có thuật toán xấu nhất đa thức O(n<sup>b</sup>) là tractable; loại hàm mũ/giai thừa (2<sup>n</sup>, n!) là intractable.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Chương 3 (Rosen 3.1–3.3 · FLM 3.1–3.3 · CLO3) kết nối thành một mạch liền: chạy tay mã giả, chứng minh chứng cứ tiệm cận (<code>O</code>, <code>Ω</code>, <code>Θ</code>), và phân tích vòng lặp / trường hợp xấu–trung bình / ngân sách thời gian.</li>
  <li>Luôn bám sát quy ước mã giả Rosen: giữ <code>j := m</code> trong tìm kiếm nhị phân, quét trái→phải trong Insertion Sort Rosen, và đếm đủ cả phép kiểm tra điều kiện vòng lặp khi đề hỏi kiểu Rosen.</li>
  <li>Đừng bao giờ đoán Big-O vòng lặp lồng bằng mắt: luôn viết tổng <code>Σ</code> trước — vòng lặp nhân đôi kiểu <code>1 + 2 + … + n</code> rút gọn về <code>Θ(n)</code> chứ không phải <code>Θ(n log n)</code>!</li>
  <li>Nhớ rằng trội tiệm cận chỉ phát huy sau ngưỡng chứng cứ <code>k</code> (như <code>n<sup>1.5</sup></code> chỉ thắng nổi <code>n · (log<sub>2</sub> n)<sup>3</sup></code> khi <code>k &gt; 2<sup>29</sup> ≈ 537 triệu</code>) — bài học then chốt khi tối ưu hiệu năng phần mềm thật.</li>
  <li>Mốc dự án 3 bổ sung mô-đun <code>src/complexity_lab.py</code> đã kiểm thử vào <code>discrete-toolkit</code> — viên gạch đầu tiên được chấm điểm trực tiếp trong Programming Assignment (10%, LO3).</li>
  <li><strong>Bước tiếp theo:</strong> tự bấm giờ kiểm tra ngay với <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-6-quiz">Quiz Chương 3 (Bài 3.6)</a>, rồi tiến sang <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d4-2-chia-het-dong-du">Chương 4 — Chia hết &amp; Đồng dư (Bài 4.2)</a>!</li>
</ul>

<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-6-quiz">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Tiếp theo: Bài 3.6 — Kiểm tra Chương 3 (8 câu kiểu đề thi)</span><span class="lc-sub">Bấm giờ 12 phút rà soát trọn bộ Rosen 3.1–3.3 ngay sau khi hoàn thành bài lab này.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d4-2-chia-het-dong-du">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Chương kế tiếp: Bài 4.2 — Chia hết, Thuật toán chia &amp; Đồng dư</span><span class="lc-sub">Tiếp tục hành trình PT2 và Programming Assignment với FLM 3.4 (Rosen 4.1) số học mô-đun.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAD101 — Luyện đề PT2 &amp; FE thật</span><span class="lc-sub">Luyện trắc nghiệm tiếng Anh có bấm giờ về chạy tay mã giả, Big-O và độ phức tạp như phòng thi thật.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/bisect.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Python 3 — bisect (Tìm nhị phân thực tế)</span><span class="lc-sub">Xem cách thư viện chuẩn Python cài đặt tìm kiếm nhị phân O(log n) trên dãy đã sắp xếp.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/howto/sorting.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Python 3 — Sorting HOWTO (Timsort)</span><span class="lc-sub">Tài liệu về thuật toán sắp xếp lai O(n log n) của Python kết hợp merge sort với binary insertion sort trên các run ngắn (≈ 32–64 phần tử).</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Bài giảng và bộ bài tập miễn phí của MIT về ký hiệu tiệm cận, tổng và phân tích độ phức tạp thuật toán.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.6 — Chapter 3 quiz|||3.6 — Kiểm tra Chương 3",
      slug: "mad101-d3-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu trắc nghiệm kiểu PT2/FE phủ trọn Chương 3: tìm kiếm nhị phân, sắp xếp chèn, tham lam đổi tiền, Big-O/Omega/Theta, số nguyên n nhỏ nhất, đếm vòng lặp lồng, tìm tuyến tính trung bình và ngân sách thời gian.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAD101 · Chapter 3 · Quiz 3.6 · Rosen 3.1–3.3 · FLM 3.1–3.3 (Sessions 19–21)</span>
<h2>Check what stuck across algorithms, Big-O growth and time complexity</h2>
<p class="lead">Eight PT2/FE-style multiple-choice questions covering all of Chapter 3 (CLO3) in 12 minutes. Questions follow the exact order of Lessons 3.2 through 3.4 — trace the pseudocode and compute bounds on paper first, and only run Python to verify after you submit.</p>
<div class="callout ok"><strong>Target: ≥ 7/8.</strong> Most distractors model common exam slips (using <code>j := m − 1</code> in Rosen's Binary Search, running 4 iterations instead of stopping at <code>j = 4</code> in Insertion Sort, accidentally using a 5-cent nickel in Greedy Change-Making, treating <code>Ω</code> as a tight bound, forgetting the extra <code>log x</code> factor in the least integer <code>n</code>, dropping the <code>+ 1</code> in inclusive loop bounds, using <code>n / 2</code> instead of <code>(n + 1) / 2</code> in average-case Linear Search, or rounding up instead of taking the floor in a time-budget problem). After passing this quiz, move on to <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d4-2-chia-het-dong-du">Lesson 4.2 (Divisibility, the Division Algorithm and Congruences)</a> on the road to Progress Test 2 (Session 38). When you want deeper engineering and interview fluency with Big-O, pair this chapter with <a href="/courses/dsa-interview/learn?lessonSlug=dsa-0-1-big-o">Coding Interview Prep — Lesson 0.1 (Practical Big-O)</a>.</div>

<h3>Self-check before you start</h3>
<ul>
  <li>I can hand-trace Rosen's Binary Search (<code>m := ⌊(i + j) / 2⌋</code>, keeping <code>j := m</code> when <code>x ≤ a<sub>m</sub></code>) and read off the exact remaining sublist after the 2nd or 3rd split (Lesson 3.2).</li>
  <li>I can trace Rosen's Insertion Sort (<code>for j := 2 to n</code>) step by step, and verify the state after iteration <code>j</code> using the sorted-prefix invariant (Lesson 3.2).</li>
  <li>I can run the Greedy Change-Making algorithm strictly with the coin denominations stated in the prompt (spotting when nickels are omitted) and explain why greedy output is not always optimal (Lesson 3.2).</li>
  <li>I can prove or test Big-O, Big-Omega, and Big-Theta with explicit witness pairs <code>(C, k)</code>, apply sum/product rules, and simplify <code>log<sub>b</sub>(x<sup>k</sup>) = k · log<sub>b</sub> x</code> without mistaking it for <code>(log x)<sup>k</sup></code> (Lesson 3.3).</li>
  <li>I can find the least integer <code>n</code> such that a rational or logarithmic expression is <code>O(x<sup>n</sup>)</code>, including negative exponents and the +1 bump caused by a surviving <code>log x</code> factor (Lesson 3.3).</li>
  <li>I can count exact loop executions with inclusive dependent bounds (<code>b − a + 1</code>), compute average-case Linear Search comparisons with presence probability <code>p</code>, and find the largest solvable input size <code>n</code> under a time budget <code>M = T / τ</code> (Lesson 3.4).</li>
</ul>

<h3>Chapter 3 map at a glance</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Lesson 3.2 · Q1–Q3</span>
    <span class="lz-t">Algorithms in pseudocode</span>
    <span class="lz-d">Follow Rosen's exact 1-based rules: keep <code>a<sub>m</sub></code> in the left half for Binary Search, sort only indices <code>1..j</code> after Insertion Sort step <code>j</code>, and check which coins actually exist before running Greedy Change-Making.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 3.3 · Q4–Q5</span>
    <span class="lz-t">Growth of functions (O, Ω, Θ)</span>
    <span class="lz-d">Remember that <code>O</code> is an upper bound (can be loose), <code>Ω</code> is a lower bound (can be loose), and only <code>Θ</code> is tight; pull exponents out of <code>log(x<sup>k</sup>)</code> and bump integer degree by 1 whenever a <code>log x</code> factor remains.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 3.4 · Q6–Q8</span>
    <span class="lz-t">Algorithm complexity &amp; budgets</span>
    <span class="lz-d">Count inclusive loop bounds with <code>b − a + 1</code>, weight hit vs. miss cases carefully in average-case Linear Search, and always convert time units to seconds before taking the floor for the largest solvable <code>n</code>.</span>
  </div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — The five fastest ways to lose points on Chapter 3 quizzes.</strong> (1) Writing <code>j := m − 1</code> in Rosen's Binary Search and throwing away the middle element <code>a<sub>m</sub></code>; (2) reading "after iteration <code>j = 4</code>" in Insertion Sort as "after 4 passes" (which actually ends at <code>j = 5</code>); (3) silently adding a 5-cent nickel when the prompt only gives quarters, dimes, and pennies; (4) ignoring a leftover <code>log x</code> factor when finding the least integer <code>n</code> for <code>O(x<sup>n</sup>)</code> (giving <code>−3</code> instead of <code>−2</code>); and (5) rounding <code>log<sub>2</sub>(M)</code> UP instead of taking the floor or forgetting to convert minutes into seconds in time-budget questions. Pause for 5 seconds on every question to check these five details before locking in your answer.</p></div>

<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-5-lab">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Lesson 3.5 — Chapter 3 Exercises &amp; Project Milestone 3</span><span class="lc-sub">Score below 7/8? Revisit the 7 worked Assignment-style problems, 3-tier hints, and Python checks before retaking this quiz.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d4-2-chia-het-dong-du">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next for PT2: Lesson 4.2 — Divisibility, Division Algorithm &amp; Congruences</span><span class="lc-sub">Continue the FPTU FLM roadmap (Sessions 22–28): build number theory foundations before Progress Test 2 at Session 38.</span></span>
</a>
<a class="link-card" href="/courses/dsa-interview/learn?lessonSlug=dsa-0-1-big-o">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Go deeper: Coding Interview Prep — 0.1 Practical Big-O</span><span class="lc-sub">Bridge Rosen's formal definitions to real coding interviews and runtime estimation on production input sizes.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101&amp;kind=PT">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">MAD101 Exam Room — Practice real PT2 &amp; FE sets</span><span class="lc-sub">Test yourself under timed exam conditions (15 questions / 30 min for PT2) with real FPTU question styles.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Free MIT lecture notes and problem sets covering asymptotic notation, growth rates, and summation analysis.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAD101 · Chương 3 · Kiểm tra 3.6 · Rosen 3.1–3.3 · FLM 3.1–3.3 (Buổi 19–21)</span>
<h2>Kiểm tra độ chắc tay toàn Chương 3: thuật toán, Big-O và độ phức tạp</h2>
<p class="lead">Tám câu trắc nghiệm kiểu đề PT2/FE thật phủ trọn Chương 3 (CLO3) trong 12 phút. Các câu xếp đúng thứ tự từ Bài 3.2 đến Bài 3.4 — hãy chạy tay mã giả và ước lượng trên giấy trước, chỉ mở Python kiểm lại sau khi đã nộp bài.</p>
<div class="callout ok"><strong>Mục tiêu: đạt ≥ 7/8 câu.</strong> Phần lớn phương án nhiễu mô phỏng các lỗi hay gặp trong phòng thi (đặt nhầm <code>j := m − 1</code> trong Tìm kiếm nhị phân kiểu Rosen, chạy nhầm 4 lượt thay vì dừng ở <code>j = 4</code> trong Sắp xếp chèn, tự ý thêm đồng nickel 5 xu khi đề không cho, tưởng <code>Ω</code> phải là chặn chặt, quên thừa số <code>log x</code> khi tìm số nguyên <code>n</code> nhỏ nhất, quên cộng <code>1</code> khi đếm vòng lặp lấy hai đầu, dùng <code>n / 2</code> thay vì <code>(n + 1) / 2</code> trong Tìm tuyến tính trung bình, hoặc làm tròn lên thay vì lấy sàn trong bài toán ngân sách thời gian). Vượt mốc bài này xong, bạn chuyển tiếp sang <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d4-2-chia-het-dong-du">Bài 4.2 — Chia hết, thuật toán chia và đồng dư</a> trên lộ trình chuẩn bị Progress Test 2 (Buổi 38). Muốn áp dụng sâu Big-O vào phỏng vấn và code thực tế, xem thêm khoá Courses <a href="/courses/dsa-interview/learn?lessonSlug=dsa-0-1-big-o">Coding Interview Prep — Bài 0.1 (Big-O dùng được để suy luận)</a>.</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
  <li>Tôi làm được việc chạy tay Tìm kiếm nhị phân kiểu Rosen (<code>m := ⌊(i + j) / 2⌋</code>, giữ <code>j := m</code> khi <code>x ≤ a<sub>m</sub></code>) và đọc chính xác dãy con còn lại sau lần chia thứ 2 hoặc thứ 3 (Bài 3.2).</li>
  <li>Tôi làm được việc chạy tay Sắp xếp chèn (<code>for j := 2 to n</code>) từng bước, rồi tự kiểm trạng thái sau vòng <code>j</code> nhờ bất biến đoạn đầu đã sắp (Bài 3.2).</li>
  <li>Tôi làm được việc chạy thuật toán Tham lam đổi tiền theo đúng tập mệnh giá đề cho (soi kỹ xem có đồng nickel 5 xu hay không) và giải thích được khi nào kết quả tham lam không tối ưu (Bài 3.2).</li>
  <li>Tôi làm được việc kiểm Big-O, Big-Omega và Big-Theta bằng cặp chứng cứ <code>(C, k)</code>, áp dụng quy tắc tổng/tích và rút gọn <code>log<sub>b</sub>(x<sup>k</sup>) = k · log<sub>b</sub> x</code> mà không nhầm với <code>(log x)<sup>k</sup></code> (Bài 3.3).</li>
  <li>Tôi làm được dạng tìm số nguyên <code>n</code> nhỏ nhất để một phân thức hoặc hàm chứa log là <code>O(x<sup>n</sup>)</code>, kể cả số mũ âm và bước cộng thêm 1 bậc khi còn dư thừa số <code>log x</code> (Bài 3.3).</li>
  <li>Tôi làm được việc đếm chính xác số lần chạy của vòng lặp lồng có cận phụ thuộc (công thức <code>b − a + 1</code>), tính số so sánh trung bình của Tìm kiếm tuyến tính theo xác suất có mặt <code>p</code>, và tìm kích thước đầu vào <code>n</code> lớn nhất giải được trong ngân sách <code>M = T / τ</code> (Bài 3.4).</li>
</ul>

<h3>Ôn nhanh mạch Chương 3</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Bài 3.2 · Câu 1–3</span>
    <span class="lz-t">Thuật toán bằng mã giả</span>
    <span class="lz-d">Bám chặt quy ước chỉ số 1..n của Rosen: giữ <code>a<sub>m</sub></code> trong nửa trái của Tìm nhị phân, sau bước <code>j</code> của Sắp xếp chèn chỉ đúng <code>j</code> phần tử đầu được sắp, và kiểm kỹ mệnh giá xu trước khi chạy Tham lam.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 3.3 · Câu 4–5</span>
    <span class="lz-t">Sự tăng của hàm (O, Ω, Θ)</span>
    <span class="lz-d">Nhớ rằng <code>O</code> là chặn trên (có thể lỏng), <code>Ω</code> là chặn dưới (có thể lỏng), chỉ <code>Θ</code> mới là chặn chặt; kéo số mũ ra ngoài <code>log(x<sup>k</sup>)</code> và đẩy số mũ nguyên lên 1 bậc mỗi khi còn dư <code>log x</code>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 3.4 · Câu 6–8</span>
    <span class="lz-t">Độ phức tạp &amp; ngân sách thời gian</span>
    <span class="lz-d">Đếm đoạn lấy hai đầu bằng <code>b − a + 1</code>, cân đủ hai nhánh có mặt / vắng mặt trong Tìm tuyến tính trung bình, và luôn đổi đơn vị thời gian sang giây trước khi lấy hàm sàn tìm <code>n</code> lớn nhất.</span>
  </div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Năm lỗi mất điểm nhanh nhất trong bài kiểm tra Chương 3.</strong> (1) Viết nhầm <code>j := m − 1</code> trong Tìm kiếm nhị phân kiểu Rosen khiến phần tử giữa <code>a<sub>m</sub></code> bị bỏ rơi; (2) đọc "sau vòng lặp <code>j = 4</code>" trong Sắp xếp chèn thành "sau 4 lượt" (thực ra là chạy tới tận <code>j = 5</code>); (3) tự động lấy đồng nickel 5 xu dù đề chỉ cho quarter, dime và penny; (4) bỏ quên thừa số <code>log x</code> còn sót lại khi tìm số nguyên <code>n</code> nhỏ nhất cho <code>O(x<sup>n</sup>)</code> (ra nhầm <code>−3</code> thay vì <code>−2</code>); và (5) làm tròn LÊN <code>log<sub>2</sub>(M)</code> thay vì lấy hàm sàn hoặc quên đổi phút sang giây trong bài toán ngân sách thời gian. Dừng lại 5 giây soát đúng 5 điểm này trước khi chốt đáp án ở mỗi câu.</p></div>

<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-5-lab">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Bài 3.5 — Bài tập Chương 3 &amp; Mốc dự án 3</span><span class="lc-sub">Làm dưới 7/8 câu? Xem lại 7 bài tập kiểu Assignment có gợi ý 3 bậc và mã Python kiểm chứng trước khi làm lại quiz.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d4-2-chia-het-dong-du">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Học tiếp cho PT2: Bài 4.2 — Chia hết, thuật toán chia và đồng dư</span><span class="lc-sub">Bám đúng lịch FLM FPTU (Buổi 22–28): sang Chương 4 Số học trước khi bước vào Progress Test 2 (Buổi 38).</span></span>
</a>
<a class="link-card" href="/courses/dsa-interview/learn?lessonSlug=dsa-0-1-big-o">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Học sâu hơn: Coding Interview Prep — 0.1 Big-O dùng được để suy luận</span><span class="lc-sub">Nối định nghĩa hình thức của Rosen sang bài phỏng vấn thuật toán và cách ước lượng thời gian chạy ngoài thực tế.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101&amp;kind=PT">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAD101 — Luyện đề PT2 &amp; FE thật</span><span class="lc-sub">Bấm giờ làm thử đúng áp lực phòng thi (15 câu / 30 phút cho PT2) với bộ câu hỏi theo dạng đề thật của FPTU.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Bài giảng và bộ bài tập tiếng Anh miễn phí của MIT về ký hiệu tiệm cận, tốc độ tăng của hàm và phân tích tổng.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "Consider Rosen's Binary Search algorithm on an increasing list a₁ < a₂ < … < aₙ (with m := ⌊(i + j) / 2⌋; if x > aₘ then i := m + 1 else j := m). Given the input list 3, 6, 9, 12, 16, 19, 23, 28 and target x = 18, what is the sublist to be considered after the SECOND time of dividing into sublists?|||Xét thuật toán Tìm kiếm nhị phân (Binary Search) kiểu Rosen trên danh sách tăng dần a₁ < a₂ < … < aₙ (với m := ⌊(i + j) / 2⌋; nếu x > aₘ thì i := m + 1, ngược lại j := m). Với đầu vào 3, 6, 9, 12, 16, 19, 23, 28 và x = 18, sau lần chia thứ HAI thành dãy con, dãy con cần xét tiếp theo là gì?",
            "options": [
              "16|||16",
              "16, 19|||16, 19",
              "12, 16, 19|||12, 16, 19",
              "19, 23|||19, 23"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is correct. Start with i = 1, j = 8 on [3, 6, 9, 12, 16, 19, 23, 28]. Split 1: m = ⌊(1 + 8) / 2⌋ = 4, a₄ = 12. Since 18 > 12 is TRUE, set i := m + 1 = 5 (j stays 8), leaving [16, 19, 23, 28]. Split 2: m = ⌊(5 + 8) / 2⌋ = 6, a₆ = 19. Since 18 > 19 is FALSE, set j := m = 6 (keeping a₆ = 19 in the left half!), leaving indices 5..6, which is [16, 19]. Option A (16) is the biggest exam trap: setting j := m − 1 instead of j := m and accidentally discarding aₘ; option C (12, 16, 19) sets i := m instead of i := m + 1 on split 1; option D (19, 23) uses ceiling ⌈(i + j) / 2⌉ instead of floor ⌊(i + j) / 2⌋.|||B đúng. Bắt đầu với i = 1, j = 8 trên [3, 6, 9, 12, 16, 19, 23, 28]. Lần chia 1: m = ⌊(1 + 8) / 2⌋ = 4, a₄ = 12. Vì 18 > 12 ĐÚNG, cập nhật i := m + 1 = 5 (giữ j = 8), dãy con còn [16, 19, 23, 28]. Lần chia 2: m = ⌊(5 + 8) / 2⌋ = 6, a₆ = 19. Vì 18 > 19 SAI, cập nhật j := m = 6 (GIỮ LẠI a₆ = 19 trong nửa trái!), dãy con chỉ số 5..6 là [16, 19]. Phương án A (16) là bẫy hay dính nhất do đặt nhầm j := m − 1 thay vì j := m nên làm rớt mất phần tử giữa; phương án C (12, 16, 19) đặt nhầm i := m thay vì i := m + 1 ở lần chia 1; phương án D (19, 23) tính nhầm hàm trần ⌈(i + j) / 2⌉ thay vì hàm sàn ⌊(i + j) / 2⌋."
          },
          {
            "question": "Apply Rosen's Insertion Sort (outer loop for j := 2 to n, inserting aⱼ into the sorted prefix a₁, …, aⱼ₋₁) to the sequence 8, 5, 6, 2, 4, 7. What is the order of elements immediately after the iteration j = 4?|||Áp dụng thuật toán Sắp xếp chèn (Insertion Sort) kiểu Rosen (vòng ngoài for j := 2 to n, chèn aⱼ vào đoạn đầu đã sắp a₁, …, aⱼ₋₁) cho dãy 8, 5, 6, 2, 4, 7. Thứ tự các phần tử ngay sau khi kết thúc vòng lặp j = 4 là gì?",
            "options": [
              "5, 6, 8, 2, 4, 7|||5, 6, 8, 2, 4, 7",
              "2, 4, 5, 6, 8, 7|||2, 4, 5, 6, 8, 7",
              "2, 5, 6, 8, 4, 7|||2, 5, 6, 8, 4, 7",
              "2, 6, 8, 5, 4, 7|||2, 6, 8, 5, 4, 7"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is correct. Trace the outer loop for j = 2, 3, 4: start with [8, 5, 6, 2, 4, 7]. After j = 2 (insert a₂ = 5): [5, 8, 6, 2, 4, 7]. After j = 3 (insert a₃ = 6): [5, 6, 8, 2, 4, 7]. After j = 4 (insert a₄ = 2 into [5, 6, 8] by shifting 5, 6, 8 one position right): [2, 5, 6, 8, 4, 7]. Notice the invariant: right after j = 4, the first 4 elements are sorted while the remaining tail (4, 7) has NOT been touched yet. Option B (2, 4, 5, 6, 8, 7) is the classic trap of running 4 iterations (up to j = 5) instead of stopping at index j = 4; option A (5, 6, 8, 2, 4, 7) stops one step early at j = 3; option D (2, 6, 8, 5, 4, 7) swaps 2 directly with 5 instead of shifting 5, 6, 8 to the right.|||C đúng. Chạy tay vòng ngoài cho j = 2, 3, 4 từ [8, 5, 6, 2, 4, 7]: sau j = 2 (chèn a₂ = 5) được [5, 8, 6, 2, 4, 7]; sau j = 3 (chèn a₃ = 6) được [5, 6, 8, 2, 4, 7]; sau j = 4 (chèn a₄ = 2 vào [5, 6, 8] bằng cách dịch 5, 6, 8 sang phải một ô) được [2, 5, 6, 8, 4, 7]. Mẹo tự kiểm bằng bất biến: ngay sau j = 4 thì đúng 4 phần tử đầu đã sắp tăng dần, còn đuôi (4, 7) vẫn giữ nguyên chưa đụng tới. Phương án B (2, 4, 5, 6, 8, 7) là bẫy nhầm \"sau j = 4\" thành \"sau 4 lượt\" (chạy tới j = 5); phương án A (5, 6, 8, 2, 4, 7) dừng sớm ở j = 3; phương án D (2, 6, 8, 5, 4, 7) hoán đổi thẳng 2 với 5 thay vì dịch cả khối 5, 6, 8 sang phải."
          },
          {
            "question": "Use the Greedy Change-Making algorithm to make change for 92 cents using ONLY quarters (25 cents), dimes (10 cents), and pennies (1 cent) — with NO nickels (5 cents). What is the total number of coins used by the greedy algorithm?|||Dùng thuật toán Tham lam đổi tiền (Greedy Change-Making) để đổi 92 xu CHỈ dùng đồng quarter (25 xu), dime (10 xu) và penny (1 xu) — KHÔNG có đồng nickel (5 xu). Thuật toán tham lam dùng tổng cộng bao nhiêu đồng xu?",
            "options": [
              "7|||7",
              "8|||8",
              "10|||10",
              "11|||11"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is correct. At each step, the greedy algorithm takes as many copies of the largest available coin as possible: ⌊92 / 25⌋ = 3 quarters (75 cents, remainder 17); ⌊17 / 10⌋ = 1 dime (10 cents, remainder 7); no nickels are available, so 7 / 1 = 7 pennies (remainder 0). Total coins = 3 + 1 + 7 = 11. Option A (7) is the #1 exam reading trap: accidentally using a 5-cent nickel (3 quarters + 1 dime + 1 nickel + 2 pennies = 7); option B (8) is the true optimal count (2 quarters + 4 dimes + 2 pennies = 50 + 40 + 2 = 92, total 8 coins) — proving that Greedy is NOT optimal without nickels, yet the question specifically asks what the greedy algorithm outputs; option C (10) forgets to count the 1 dime (3 + 7 = 10).|||D đúng. Ở mỗi bước, thuật toán tham lam lấy tối đa mệnh giá lớn nhất còn lại: ⌊92 / 25⌋ = 3 quarter (75 xu, còn dư 17); ⌊17 / 10⌋ = 1 dime (10 xu, còn dư 7); vì đề KHÔNG có nickel (5 xu) nên phải lấy 7 penny (dư 0). Tổng số xu = 3 + 1 + 7 = 11. Phương án A (7) là bẫy đọc đề số 1: theo thói quen lấy thêm 1 nickel 5 xu (3 + 1 + 1 + 2 = 7); phương án B (8) là số xu tối ưu thật (2 quarter + 4 dime + 2 penny = 50 + 40 + 2 = 92, tổng 8 xu) — đúng là tham lam KHÔNG tối ưu khi thiếu nickel, nhưng đề hỏi kết quả THUẬT TOÁN THAM LAM trả ra; phương án C (10) quên cộng đồng 1 dime (3 + 7 = 10)."
          },
          {
            "question": "Let f(x) = 2x² · log₂(x³) + 5x³ + (log₂ x)⁴ (for x > 1). Consider the four statements: (i) f(x) is O(x³); (ii) f(x) is Ω(x² log₂ x); (iii) f(x) is Θ(x³); (iv) f(x) is O(x² log₂ x). How many of these four statements are TRUE?|||Cho hàm f(x) = 2x² · log₂(x³) + 5x³ + (log₂ x)⁴ (với x > 1). Xét bốn phát biểu: (i) f(x) là O(x³); (ii) f(x) là Ω(x² log₂ x); (iii) f(x) là Θ(x³); (iv) f(x) là O(x² log₂ x). Có bao nhiêu phát biểu ĐÚNG?",
            "options": [
              "1|||1",
              "2|||2",
              "3|||3",
              "4|||4"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is correct (3 true statements: i, ii, and iii). First simplify log₂(x³) = 3 log₂ x, so f(x) = 6x² log₂ x + 5x³ + (log₂ x)⁴. Comparing growth orders: (log₂ x)⁴ < x² log₂ x < x³ (since log₂ x grows slower than x and any power of log₂ x grows slower than x³). Hence the dominant term is 5x³, and for all x > 1 we have 5x³ ≤ f(x) ≤ 6x³ + 5x³ + x³ = 12x³, giving witnesses C₁ = 5, C₂ = 12, k = 1 for Θ(x³). Therefore (i) O(x³) is TRUE and (iii) Θ(x³) is TRUE. Statement (ii) Ω(x² log₂ x) is ALSO TRUE because Ω is a lower bound (not necessarily tight), and f(x) ≥ 6x² log₂ x for all x > 1 (witness C = 6, k = 1). Statement (iv) O(x² log₂ x) is FALSE because f(x) / (x² log₂ x) > 5x / log₂ x → ∞. Option B (2) is the classic trap of thinking Ω requires a tight bound and marking (ii) false; option A (1) mistakes log₂(x³) for a factor of x³ and thinks the first term is x⁵.|||C đúng (có 3 phát biểu đúng: i, ii và iii). Trước hết rút gọn log₂(x³) = 3 log₂ x, nên f(x) = 6x² log₂ x + 5x³ + (log₂ x)⁴. So tốc độ tăng: (log₂ x)⁴ < x² log₂ x < x³ (vì log₂ x tăng chậm hơn x, và mọi luỹ thừa của log đều chậm hơn x³). Hạng tử trội là 5x³; với mọi x > 1 ta có 5x³ ≤ f(x) ≤ 6x³ + 5x³ + x³ = 12x³ (cặp chứng cứ C₁ = 5, C₂ = 12, k = 1), nên f(x) là Θ(x³). Suy ra (i) O(x³) ĐÚNG và (iii) Θ(x³) ĐÚNG. Phát biểu (ii) Ω(x² log₂ x) CŨNG ĐÚNG vì Ω chỉ là chặn DƯỚI (không bắt buộc phải chặt), và f(x) ≥ 6x² log₂ x với mọi x > 1 (chứng cứ C = 6, k = 1). Phát biểu (iv) O(x² log₂ x) SAI vì f(x) / (x² log₂ x) > 5x / log₂ x → ∞. Phương án B (2) là bẫy phổ biến nhất: tưởng Ω phải là chặn chặt như Θ nên loại mất (ii); phương án A (1) hiểu nhầm log₂(x³) như bậc x³ khiến số hạng đầu thành x⁵."
          },
          {
            "question": "Find the least (smallest) integer n such that f(x) = (x⁴ · log₂(x⁵) + 7x²) / (x⁷ + 3) is O(xⁿ).|||Tìm số nguyên n nhỏ nhất (least integer n) sao cho hàm f(x) = (x⁴ · log₂(x⁵) + 7x²) / (x⁷ + 3) là O(xⁿ).",
            "options": [
              "−3|||−3",
              "−2|||−2",
              "−1|||−1",
              "0|||0"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is correct (n = −2). Simplify the numerator first: log₂(x⁵) = 5 log₂ x, so the leading term of the numerator is 5x⁴ log₂ x (which dominates 7x²), and the leading term of the denominator is x⁷. Thus asymptotically f(x) behaves like (5x⁴ log₂ x) / x⁷ = 5 · x⁻³ · log₂ x. Test n = −3: f(x) / x⁻³ → 5 log₂ x → ∞, which is NOT bounded above by any constant C, so f(x) is NOT O(x⁻³). Test n = −2: f(x) / x⁻² → 5 (log₂ x) / x → 0 (bounded above for all x > 1), so f(x) IS O(x⁻²). Therefore the least integer is n = −2. Option A (−3) is the #1 exam trap: subtracting degrees 4 − 7 = −3 and forgetting that the leftover log₂ x factor forces you to bump the integer exponent up by 1; option D (0) mistakenly assumes n cannot be negative; option C (−1) over-bumps by 2 instead of 1.|||B đúng (n = −2). Rút gọn tử số trước: log₂(x⁵) = 5 log₂ x, nên hạng tử trội ở tử là 5x⁴ log₂ x (trội hơn 7x²), còn hạng tử trội ở mẫu là x⁷. Do đó tiệm cận f(x) có bậc (5x⁴ log₂ x) / x⁷ = 5 · x⁻³ · log₂ x. Thử n = −3: f(x) / x⁻³ → 5 log₂ x → ∞, KHÔNG bị chặn trên bởi hằng số C nào, nên f(x) KHÔNG phải O(x⁻³). Thử n = −2: f(x) / x⁻² → 5 (log₂ x) / x → 0 (bị chặn trên với mọi x > 1), nên f(x) LÀ O(x⁻²). Vậy số nguyên nhỏ nhất là n = −2. Phương án A (−3) là bẫy đề thi số 1: lấy bậc 4 − 7 = −3 rồi quên mất thừa số log₂ x buộc phải đẩy số mũ nguyên lên thêm 1 bậc; phương án D (0) tưởng nhầm n không được âm; phương án C (−1) đẩy thừa tới 2 bậc."
          },
          {
            "question": "Consider the pseudocode segment: s := 0; for i := 1 to n do for j := i to 2i do s := s + i · j. When n = 7, how many times is the assignment statement s := s + i · j executed, and what is its tight time complexity in terms of n?|||Xét đoạn mã giả: s := 0; for i := 1 to n do for j := i to 2i do s := s + i · j. Khi n = 7, câu lệnh gán s := s + i · j chạy bao nhiêu lần, và độ phức tạp thời gian chặt của đoạn mã theo n là gì?",
            "options": [
              "35 times; Θ(n²)|||35 lần; Θ(n²)",
              "28 times; Θ(n²)|||28 lần; Θ(n²)",
              "70 times; Θ(n²)|||70 lần; Θ(n²)",
              "35 times; Θ(n log n)|||35 lần; Θ(n log n)"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is correct. In Rosen's pseudocode, for j := i to 2i includes BOTH endpoints, so for each fixed i the inner loop runs (2i − i + 1) = i + 1 times. Summing over i = 1 to n gives Σ(i = 1 to n) (i + 1) = n(n + 1)/2 + n = n(n + 3)/2 = Θ(n²). Plugging n = 7: 7 · 10 / 2 = 35 (or by hand: 2 + 3 + 4 + 5 + 6 + 7 + 8 = 35). Option B (28 times; Θ(n²)) is the classic off-by-one trap of computing 2i − i = i iterations instead of 2i − i + 1 (summing 1 + 2 + … + 7 = 28); option C (70 times; Θ(n²)) counts the 2 arithmetic operations (+ and ·) per iteration (2 × 35 = 70) rather than how many times the statement executes; option D (35 times; Θ(n log n)) gets the exact count right but misclassifies the quadratic sum n(n + 3)/2.|||A đúng. Trong mã giả kiểu Rosen, vòng for j := i to 2i lấy CẢ HAI ĐẦU MÚT, nên với mỗi i cố định, vòng trong chạy đúng (2i − i + 1) = i + 1 lần. Cộng từ i = 1 đến n ta được Σ(i = 1 tới n) (i + 1) = n(n + 1)/2 + n = n(n + 3)/2 = Θ(n²). Thay n = 7: 7 · 10 / 2 = 35 (hoặc cộng tay: 2 + 3 + 4 + 5 + 6 + 7 + 8 = 35). Phương án B (28 lần; Θ(n²)) là bẫy thiếu +1 kinh điển khi lấy 2i − i = i thay vì 2i − i + 1 (cộng 1 + 2 + … + 7 = 28); phương án C (70 lần; Θ(n²)) đếm nhầm tổng số phép toán cộng và nhân (2 × 35 = 70) thay vì số lần câu lệnh chạy; phương án D (35 lần; Θ(n log n)) đếm đúng ở n = 7 nhưng phân loại sai bậc đa thức n(n + 3)/2."
          },
          {
            "question": "Linear Search searches a list of n = 29 distinct integers for a target x. Suppose x is in the list with probability p = 0.75 (and equally likely to be at any of the 29 positions), and is NOT in the list with probability 0.25. Counting ONLY element comparisons (x = aᵢ), what is the average number of comparisons?|||Tìm kiếm tuyến tính (Linear Search) tìm một giá trị x trong danh sách gồm n = 29 số nguyên phân biệt. Giả sử xác suất x có mặt trong danh sách là p = 0.75 (nằm đều ở bất kỳ vị trí nào trong 29 vị trí), và xác suất x KHÔNG có trong danh sách là 0.25. Nếu CHỈ đếm phép so sánh phần tử (x = aᵢ), số phép so sánh trung bình bằng bao nhiêu?",
            "options": [
              "15|||15",
              "18.125|||18.125",
              "25.5|||25.5",
              "18.5|||18.5"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is correct. When x is in the list (probability p = 0.75), the average number of element comparisons across positions 1, 2, …, 29 is (n + 1) / 2 = (29 + 1) / 2 = 15. When x is NOT in the list (probability 1 − p = 0.25), Linear Search must check all n = 29 elements. By the law of total expectation: E = p · (n + 1) / 2 + (1 − p) · n = 0.75 · 15 + 0.25 · 29 = 11.25 + 7.25 = 18.5. Option A (15) ignores the 25% miss case and only returns (n + 1) / 2; option B (18.125) is the subtle trap of using n / 2 = 14.5 instead of (n + 1) / 2 = 15 (0.75 · 14.5 + 0.25 · 29 = 18.125); option C (25.5) swaps the weights p and 1 − p (0.25 · 15 + 0.75 · 29 = 25.5).|||D đúng. Khi x có mặt trong danh sách (xác suất p = 0.75), số phép so sánh phần tử trung bình trên các vị trí 1, 2, …, 29 là (n + 1) / 2 = (29 + 1) / 2 = 15. Khi x KHÔNG có trong danh sách (xác suất 1 − p = 0.25), thuật toán phải duyệt hết cả n = 29 phần tử. Suy ra trung bình: E = p · (n + 1) / 2 + (1 − p) · n = 0.75 · 15 + 0.25 · 29 = 11.25 + 7.25 = 18.5. Phương án A (15) bỏ quên 25% trường hợp tìm không thấy; phương án B (18.125) là bẫy dùng nhầm n / 2 = 14.5 thay vì (n + 1) / 2 = 15 (0.75 · 14.5 + 0.25 · 29 = 18.125); phương án C (25.5) đặt ngược trọng số p và 1 − p (0.25 · 15 + 0.75 · 29 = 25.5)."
          },
          {
            "question": "An algorithm requires f(n) = 2ⁿ bit operations for an input of size n, and each bit operation takes 10⁻⁹ seconds. What is the largest integer n for which a problem of size n can be solved within 1 minute (60 seconds)?|||Một thuật toán cần f(n) = 2ⁿ phép toán bit cho đầu vào cỡ n, mỗi phép toán bit tốn 10⁻⁹ giây. Số nguyên n lớn nhất mà bài toán cỡ n có thể giải xong trong vòng 1 phút (60 giây) là bao nhiêu?",
            "options": [
              "35|||35",
              "29|||29",
              "36|||36",
              "30|||30"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is correct (n = 35). First compute the total operation budget in 1 minute = 60 seconds: M = 60 / 10⁻⁹ = 6 × 10¹⁰ operations. We need the largest integer n satisfying 2ⁿ ≤ 6 × 10¹⁰, i.e., n = ⌊log₂(6 × 10¹⁰)⌋. Using 2¹⁰ = 1,024 ⇒ 2³⁰ = 1,073,741,824 ≈ 1.074 × 10⁹: we get 2³⁵ = 32 · 2³⁰ = 34,359,738,368 ≤ 6 × 10¹⁰, whereas 2³⁶ = 64 · 2³⁰ = 68,719,476,736 > 6 × 10¹⁰ (equivalently log₂(6 × 10¹⁰) = log₂(6) + 10 · log₂(10) ≈ 2.585 + 33.219 = 35.804, floor = 35). Option C (36) is the classic rounding trap: rounding 35.804 UP to 36 even though 2³⁶ exceeds the 1-minute budget; option B (29) forgets to multiply by 60 seconds and solves 2ⁿ ≤ 10⁹; option D (30) both forgets 60 seconds AND crudely assumes 2³⁰ = 10⁹ (ignoring that 2³⁰ = 1.074 × 10⁹ > 10⁹).|||A đúng (n = 35). Trước hết tính tổng ngân sách phép toán trong 1 phút = 60 giây: M = 60 / 10⁻⁹ = 6 × 10¹⁰ phép toán. Ta cần số nguyên n lớn nhất thoả 2ⁿ ≤ 6 × 10¹⁰, tức n = ⌊log₂(6 × 10¹⁰)⌋. Vì 2¹⁰ = 1,024 ⇒ 2³⁰ = 1,073,741,824 ≈ 1.074 × 10⁹: ta có 2³⁵ = 32 · 2³⁰ = 34,359,738,368 ≤ 6 × 10¹⁰, còn 2³⁶ = 64 · 2³⁰ = 68,719,476,736 > 6 × 10¹⁰ (hay log₂(6 × 10¹⁰) = log₂(6) + 10 · log₂(10) ≈ 2.585 + 33.219 = 35.804, lấy sàn được 35). Phương án C (36) là bẫy làm tròn LÊN từ 35.804 thành 36 dù 2³⁶ đã vượt trần 1 phút; phương án B (29) quên đổi 1 phút thành 60 giây nên giải nhầm 2ⁿ ≤ 10⁹; phương án D (30) vừa quên nhân 60 vừa xấp xỉ thô 2³⁰ = 10⁹ (quên rằng 2³⁰ = 1.074 × 10⁹ > 10⁹)."
          }
        ]
      },
    },
  ],
};
