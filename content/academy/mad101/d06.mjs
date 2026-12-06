/**
 * MAD101 — chương 6 (bài MỚI đi sâu). SINH bởi ghep.mjs (scratchpad agy-a-MAD101) 2026-12-01T20:06.
 * Soạn: Gemini (Antigravity) theo BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200) · soát kiến thức Claude Sonnet 5.5 (agy).
 * Sửa ở out/ của làn rồi ghép lại — đừng sửa tay. GIỮ slug (seed neo bằng slug).
 */
export default {
  vao: 8,
  lessons: [
    {
      title: "6.2 — Basic counting principles: product, sum, subtraction, division and tree diagrams|||6.2 — Nguyên lý đếm cơ bản: quy tắc nhân, cộng, trừ, chia và sơ đồ cây",
      slug: "mad101-d6-2-quy-tac-dem",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Nguyên lý đếm cơ bản theo Rosen 6.1 (FLM 5.1, thi PT1): quy tắc nhân, cộng, trừ (bao hàm–loại trừ), chia (bàn tròn), sơ đồ cây, đếm vòng lặp lồng và Python liệt kê kiểm chứng.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAD101 · Chapter 6 · Lesson 6.2 · Rosen 6.1 · FLM 5.1 (Sessions 15–16 · PT1)</span>
<h2>Basic counting principles: product, sum, subtraction, division and tree diagrams</h2>
<p class="lead">Every time you estimate how many passwords an attacker must try, how many functions exist between two finite sets, or how many times a nested <code>for</code> loop executes, you are doing <strong>combinatorics</strong> (counting). This lesson goes from zero to exam mastery on <strong>Kenneth Rosen Section 6.1</strong> (<em>The Basics of Counting</em> — <strong>FLM Section 5.1, Sessions 15–16, CLO6</strong>, expanding deeply on the quick overview in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-6-1-dem-to-hop">Lesson 6.1</a>). You will master all five foundational tools — the <strong>Product Rule</strong>, <strong>Sum Rule</strong>, <strong>Subtraction Rule (Inclusion–Exclusion)</strong>, <strong>Division Rule</strong>, and <strong>Tree Diagrams</strong> — learn how to avoid double counting, and verify every single answer by brute-force enumeration in Python.</p>

<div class="callout warn"><strong>Crucial FPTU schedule alert — Tested on Progress Test 1!</strong> Even though this website organizes counting inside Chapter 6, the official FPTU MAD101 syllabus (FLM sylID 13144) teaches <strong>FLM 5.1 (Basic Counting Principles)</strong> in <strong>Sessions 15–16</strong> — right after Chapter 2 (Sets, Functions &amp; Sequences) — and tests it on <strong>Progress Test 1 (Session 18)</strong> as well as the Final Exam! Make sure you study this lesson <em>before</em> taking PT1, right after finishing <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-5-ham">Lesson 2.5 (Functions)</a> and <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-6-day-va-tong">Lesson 2.6 (Sequences &amp; Summations)</a>. Permutations and combinations (<code>P(n, r)</code>, <code>C(n, r)</code>) come next in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-3-hoan-vi-to-hop">Lesson 6.3</a>.</div>

<h3>1. The Product Rule — counting sequential steps</h3>
<p>Suppose you are ordering lunch at an FPTU campus canteen. You pick <strong>1 main dish</strong> from 4 options (com tam, pho, bun bo, mi xao) <strong>AND</strong> <strong>1 drink</strong> from 3 options (tra da, ca phe sua, nuoc cam). How many different lunch combos can you create? For <em>each</em> of the 4 main dishes, you can pair it with <em>any</em> of the 3 drinks, giving a neat 4 × 3 grid of <code>4 · 3 = 12</code> combos. That grid is the heart of the <strong>Product Rule</strong>.</p>

<div class="formula"><span class="lbl">The Product Rule (Rosen 6.1)</span><strong>Two-step version:</strong> If a procedure can be broken down into a sequence of 2 tasks, and there are <code>n<sub>1</sub></code> ways to do the first task and for <em>each</em> of these ways there are <code>n<sub>2</sub></code> ways to do the second task, then there are <strong><code>n<sub>1</sub> · n<sub>2</sub></code></strong> ways to do the procedure.<br><strong>Extended version (<code>k</code> steps):</strong> If a procedure consists of <code>k</code> sequential tasks with <code>n<sub>1</sub>, n<sub>2</sub>, …, n<sub>k</sub></code> ways respectively (where each count <code>n<sub>i</sub></code> does NOT depend on which specific earlier choice was made), then the total number of ways is <strong><code>n<sub>1</sub> · n<sub>2</sub> · … · n<sub>k</sub></code></strong>.<br><strong>Set-theoretic version (Cartesian product):</strong> For finite sets <code>A<sub>1</sub>, A<sub>2</sub>, …, A<sub>k</sub></code>,<br><strong><code>|A<sub>1</sub> × A<sub>2</sub> × … × A<sub>k</sub>| = |A<sub>1</sub>| · |A<sub>2</sub>| · … · |A<sub>k</sub>|</code></strong></div>

<div class="kv-grid">
  <div class="kv"><span class="k"><code>n<sub>1</sub>, n<sub>2</sub>, …, n<sub>k</sub></code></span><span class="v">The number of valid choices at step 1, step 2, …, step <code>k</code>. Notice the condition: the <em>count</em> <code>n<sub>i</sub></code> must be the same regardless of which earlier option was picked (even if the <em>set</em> of available options shrinks by 1, as in "no repetition").</span></div>
  <div class="kv"><span class="k"><code>|A|</code> (cardinality)</span><span class="v">Read aloud: <em>"the cardinality of set A"</em> — the number of <strong>distinct</strong> elements inside set <code>A</code> (<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-3-tap-hop-di-sau">Lesson 2.3</a>).</span></div>
  <div class="kv"><span class="k"><code>A<sub>1</sub> × A<sub>2</sub></code> (Cartesian product)</span><span class="v">Read aloud: <em>"A one cross A two"</em> — the set of all ordered pairs <code>(a<sub>1</sub>, a<sub>2</sub>)</code> with <code>a<sub>1</sub> ∈ A<sub>1</sub></code> and <code>a<sub>2</sub> ∈ A<sub>2</sub></code>.</span></div>
  <div class="kv"><span class="k"><code>n<sup>m</sup></code> (exponential)</span><span class="v">Read aloud: <em>"n to the power of m"</em> — multiplying <code>n</code> by itself <code>m</code> times: <code>n · n · … · n</code> (<code>m</code> factors).</span></div>
</div>

<p><strong>When does the Product Rule apply?</strong> Think of filling <code>k</code> boxes in order from left to right. As long as you MUST fill <strong>box 1 AND box 2 AND … AND box k</strong>, and the <em>number</em> of ways to fill each box does not vary depending on earlier choices, you <strong>multiply</strong>. Below are the <strong>five classic Rosen 6.1 applications</strong> that show up repeatedly in PT1 and FE:</p>

<ul>
  <li><strong>1) License plates &amp; ID codes:</strong> Suppose a fictional campus parking plate has 3 uppercase English letters (26 letters: <code>A–Z</code>) followed by 3 decimal digits (10 digits: <code>0–9</code>).
    <ul>
      <li><em>With repetition allowed:</em> <code>26 · 26 · 26 · 10 · 10 · 10 = 26<sup>3</sup> · 10<sup>3</sup> = 17,576,000</code> plates.</li>
      <li><em>Without repetition (all letters distinct, all digits distinct):</em> Box 1 has 26 letters, box 2 has 25 remaining letters, box 3 has 24; digits have 10, 9, 8 choices ⇒ <code>26 · 25 · 24 · 10 · 9 · 8 = 11,232,000</code> plates. Notice that even though the <em>specific</em> remaining letters depend on earlier picks, the <em>count</em> is always 25 then 24 — so the Product Rule still applies!</li>
    </ul>
  </li>
  <li><strong>2) Bit strings of length <code>n</code> &amp; Power sets:</strong> A <strong>bit string</strong> of length <code>n</code> is a sequence of <code>n</code> positions, each holding either <code>0</code> or <code>1</code> (2 choices per position). By the Product Rule, there are <strong><code>2 · 2 · … · 2 = 2<sup>n</sup></code></strong> bit strings of length <code>n</code>. For example, an 8-bit byte has <code>2<sup>8</sup> = 256</code> possible values, and a 32-bit IPv4 address space has <code>2<sup>32</sup> = 4,294,967,296</code> addresses! Connecting back to <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-3-tap-hop-di-sau">Lesson 2.3</a>: every subset of an <code>n</code>-element set corresponds 1-to-1 to a bit string of length <code>n</code> (bit = 1 means "included", bit = 0 means "excluded"), which is WHY the power set always has <code>|P(S)| = 2<sup>n</sup></code>!</li>
  <li><strong>3) Passwords &amp; PINs:</strong> A 4-digit ATM PIN (<code>0000</code> to <code>9999</code>) has <code>10<sup>4</sup> = 10,000</code> possibilities. An 8-character password built from 26 lowercase letters has <code>26<sup>8</sup> = 208,827,064,576</code> possibilities.</li>
  <li><strong>4) Total number of functions from an <code>m</code>-element set to an <code>n</code>-element set (Rosen 6.1 Example 10):</strong> Let <code>|A| = m</code> (domain) and <code>|B| = n</code> (codomain). To define a function <code>f : A → B</code> (<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-5-ham">Lesson 2.5</a>), we must assign an output in <code>B</code> to <em>each</em> of the <code>m</code> inputs <code>a<sub>1</sub>, a<sub>2</sub>, …, a<sub>m</sub></code> independently:
    <ul>
      <li><code>a<sub>1</sub></code> has <code>n</code> choices in <code>B</code>; <code>a<sub>2</sub></code> ALSO has <code>n</code> choices (outputs may repeat!); …; <code>a<sub>m</sub></code> has <code>n</code> choices.</li>
      <li>Total functions <code>A → B</code> = <code>n · n · … · n</code> (<code>m</code> times) = <strong><code>n<sup>m</sup> = |B|<sup>|A|</sup></code></strong>.</li>
    </ul>
  </li>
  <li><strong>5) Number of one-to-one (injective) functions from an <code>m</code>-element set to an <code>n</code>-element set (Rosen 6.1 Example 11):</strong> Now no two inputs in <code>A</code> may share the same output in <code>B</code>!
    <ul>
      <li>If <code>m &gt; n</code> (more inputs than outputs): it is IMPOSSIBLE to give every input a unique output ⇒ there are <strong><code>0</code></strong> one-to-one functions!</li>
      <li>If <code>m ≤ n</code>: <code>a<sub>1</sub></code> has <code>n</code> choices; <code>a<sub>2</sub></code> cannot reuse <code>f(a<sub>1</sub>)</code> so it has <code>n − 1</code> choices; <code>a<sub>3</sub></code> has <code>n − 2</code> choices; …; the <code>m</code>-th input <code>a<sub>m</sub></code> has <code>n − m + 1</code> choices.</li>
      <li>Total one-to-one functions <code>A → B</code> = <strong><code>n(n − 1)(n − 2) … (n − m + 1)</code></strong>. (Read the wording carefully: this formula is strictly for <em>one-to-one</em> functions, NOT <em>onto</em> functions!)</li>
    </ul>
  </li>
</ul>

<div class="formula"><span class="lbl">Counting Functions from A to B (|A| = m, |B| = n · Rosen 6.1)</span><strong>All functions <code>f : A → B</code>:</strong> &nbsp; <code>n<sup>m</sup> = |codomain|<sup>|domain|</sup></code><br><strong>One-to-one functions <code>f : A → B</code>:</strong><br>&nbsp; • If <code>m ≤ n</code>: &nbsp; <code>n · (n − 1) · (n − 2) · … · (n − m + 1)</code> &nbsp; (<code>m</code> decreasing factors starting at <code>n</code>)<br>&nbsp; • If <code>m &gt; n</code>: &nbsp; <strong><code>0</code></strong> &nbsp; (not enough outputs to keep all inputs distinct!)</div>

<p><strong>"What if…?" — Flipping the arrow <code>A → B</code> to <code>B → A</code>, and what about onto (surjective) functions?</strong> Suppose <code>|A| = 3</code> and <code>|B| = 5</code>. Going <code>A → B</code>, there are <code>5<sup>3</sup> = 125</code> functions and <code>5 · 4 · 3 = 60</code> one-to-one functions. What if the exam reverses the direction and asks for functions <strong>from <code>B</code> to <code>A</code></strong>? Now the domain has 5 elements and the codomain has 3 elements: total functions jump to <code>3<sup>5</sup> = 243</code>, while one-to-one functions drop straight to <strong><code>0</code></strong> (because <code>5 &gt; 3</code>)! Always check <em>which set is the domain ("from …")</em> and <em>which set is the codomain ("to …")</em> before plugging in numbers.</p>
<p><strong>Watch out — <em>onto</em> (surjective) vs. <em>one-to-one</em> (injective):</strong> The number of <strong>onto</strong> functions is <strong>NOT</strong> counted by <code>n<sup>m</sup></code> or <code>n(n − 1)…(n − m + 1)</code> — its general formula requires multi-set inclusion–exclusion and lies outside this lesson (for example, with <code>m = 3</code> and <code>n = 2</code>, there are <code>2<sup>3</sup> − 2 = 6</code> onto functions out of 8 total functions, since only the 2 constant functions miss an output). On Final Exams, read carefully for the word <strong>"one-to-one"</strong> rather than <strong>"onto"</strong> before choosing a formula!</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Two classic MAD101 Final Exam traps on counting functions!</strong><br>
1) <strong>Swapping base and exponent:</strong> Students constantly write <code>m<sup>n</sup></code> instead of <code>n<sup>m</sup></code>. Memorize the phrase <strong><code>codomain<sup>domain</sup></code></strong> (each element of the domain picks one of <code>|codomain|</code> targets).<br>
2) <strong>Hidden duplicate elements in set notation:</strong> Real MAD101 exams write tricky sets like <code>Y = {y, {z, z}, y}</code> and <code>X = {∅, {∅}, {a, b}, {b, a}}</code>! Remember from <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-3-tap-hop-di-sau">Lesson 2.3</a> that sets ignore duplicates and order: <code>{z, z} = {z}</code>, <code>{a, b} = {b, a}</code>, and <code>∅ ≠ {∅}</code>! Always simplify both sets FIRST to get their true cardinalities before multiplying.</p></div>

<h3>2. The Sum Rule and combining it with the Product Rule</h3>
<p>Suppose your FPTU academic advisor lets you pick <strong>ONE</strong> free elective from either the 12 Software Engineering electives <strong>OR</strong> the 8 Artificial Intelligence electives, and no course appears in both lists. You are NOT picking two courses — you are picking <em>one</em> course from two non-overlapping pools. How many choices do you have? Simply <code>12 + 8 = 20</code>. That is the <strong>Sum Rule</strong>.</p>

<div class="formula"><span class="lbl">The Sum Rule (Rosen 6.1)</span><strong>Two-choice version:</strong> If a task can be done either in one of <code>n<sub>1</sub></code> ways OR in one of <code>n<sub>2</sub></code> ways, where <strong>none of the set of <code>n<sub>1</sub></code> ways is the same as any of the set of <code>n<sub>2</sub></code> ways</strong> (mutually exclusive / disjoint), then there are <strong><code>n<sub>1</sub> + n<sub>2</sub></code></strong> ways to do the task.<br><strong>Extended version (<code>k</code> pairwise disjoint sets):</strong> If <code>A<sub>1</sub>, A<sub>2</sub>, …, A<sub>k</sub></code> are finite sets with <code>A<sub>i</sub> ∩ A<sub>j</sub> = ∅</code> for all <code>i ≠ j</code>, then:<br><strong><code>|A<sub>1</sub> ∪ A<sub>2</sub> ∪ … ∪ A<sub>k</sub>| = |A<sub>1</sub>| + |A<sub>2</sub>| + … + |A<sub>k</sub>|</code></strong></div>

<p><strong>Condition check (CRITICAL!):</strong> You may use the plain Sum Rule <strong>ONLY when the cases have ZERO overlap</strong> (<code>A<sub>i</sub> ∩ A<sub>j</sub> = ∅</code>). If even a single outcome appears in both cases, adding <code>|A| + |B|</code> counts that outcome TWICE — you must switch to the Subtraction Rule in Section 3!</p>

<p><strong>Combining the Product Rule and Sum Rule (Rosen 6.1 Example 14 — Passwords of variable length):</strong> Most real counting problems split into <strong>disjoint cases</strong> (Sum Rule), and inside each case you count step-by-step (Product Rule). For example, in Rosen's classic computer-system password example, each password must be <strong>6, 7, or 8 characters long</strong>, using uppercase English letters (26) and decimal digits (10) — <code>36</code> symbols total — and must contain <strong>at least one digit</strong>:</p>
<ul>
  <li><strong>Step 1 — Split into disjoint cases by length (Sum Rule):</strong> A password cannot simultaneously have length 6 and length 7, so <code>P = P<sub>6</sub> + P<sub>7</sub> + P<sub>8</sub></code>.</li>
  <li><strong>Step 2 — Count each length using Product Rule + complement (Section 3):</strong> For length <code>k</code>, total strings = <code>36<sup>k</sup></code>, strings with NO digits (letters only) = <code>26<sup>k</sup></code>, so <code>P<sub>k</sub> = 36<sup>k</sup> − 26<sup>k</sup></code>:
    <ul>
      <li><code>P<sub>6</sub> = 36<sup>6</sup> − 26<sup>6</sup> = 1,867,866,560</code></li>
      <li><code>P<sub>7</sub> = 36<sup>7</sup> − 26<sup>7</sup> = 70,332,353,920</code></li>
      <li><code>P<sub>8</sub> = 36<sup>8</sup> − 26<sup>8</sup> = 2,612,282,842,880</code></li>
    </ul>
  </li>
  <li><strong>Step 3 — Sum the disjoint cases:</strong> <code>P = P<sub>6</sub> + P<sub>7</sub> + P<sub>8</sub> = 2,684,483,063,360</code> valid passwords!</li>
</ul>

<p><strong>Another favorite exam pattern — "strings of 4 decimal digits with EXACTLY three 9s":</strong> Break it into 4 disjoint cases based on <em>which position</em> holds the non-9 digit: <code>_999</code>, <code>9_99</code>, <code>99_9</code>, or <code>999_</code>. Those 4 cases cannot overlap (the single non-9 digit can only sit in one slot). In each case, the blank can be any of the <code>9</code> digits in <code>{0, 1, 2, 3, 4, 5, 6, 7, 8}</code> (NOT <code>9</code>, otherwise there would be four 9s!). By the Sum Rule: <code>9 + 9 + 9 + 9 = 36</code> (or equivalently by the Product Rule: <code>4 positions × 9 digit choices = 36</code>). Notice how cleanly Sum Rule and Product Rule agree!</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Question 1</span><span class="lz-t">Steps in sequence ("AND")?</span><span class="lz-d">Must do step 1 AND step 2 … with fixed choice counts at each step ⇒ <strong>Product Rule</strong> (<code>n<sub>1</sub> · n<sub>2</sub> · …</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Question 2</span><span class="lz-t">Alternatives ("OR") — Disjoint?</span><span class="lz-d">Case 1 OR Case 2 with ZERO overlap (<code>A ∩ B = ∅</code>) ⇒ <strong>Sum Rule</strong> (<code>|A| + |B|</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Question 3</span><span class="lz-t">Overlapping "OR" or "At least one"?</span><span class="lz-d">Overlap exists ⇒ <strong>Subtraction Rule</strong> (<code>|A| + |B| − |A ∩ B|</code>). "At least one" / "Not both" ⇒ <strong>Complement</strong> (<code>|U| − |bad|</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Question 4</span><span class="lz-t">Every real item counted <code>d</code> times?</span><span class="lz-d">Exact <code>d</code>-to-1 symmetry (e.g., rotating a circular table) ⇒ <strong>Division Rule</strong> (<code>n / d</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Question 5</span><span class="lz-t">Later counts depend on earlier picks?</span><span class="lz-d">Asymmetric rules or early stopping (e.g., Best-of-3 match, no adjacent <code>1</code>s) ⇒ <strong>Tree Diagram</strong> (count the leaves).</span></div>
</div>

<h3>3. The Subtraction Rule (inclusion–exclusion) and complementary counting — killing double counting</h3>
<p>Imagine an FPTU coding club where <strong>25 students know Python</strong> and <strong>18 students know Java</strong>. If someone asks <em>"How many students know Python OR Java?"</em> and you blindly add <code>25 + 18 = 43</code>, you have fallen into the <strong>double-counting trap</strong>! Suppose <strong>7 students know BOTH Python and Java</strong>. Those 7 students were counted once in the Python group and a second time in the Java group. To fix the count, you must subtract the overlap <em>once</em>: <code>25 + 18 − 7 = 36</code> students. You already met this exact identity as a set formula in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-4-phep-toan-tap-hop">Lesson 2.4</a>; in Rosen 6.1 it is called the <strong>Subtraction Rule</strong> (or the <strong>Principle of Inclusion–Exclusion</strong> for two sets).</p>

<div class="formula"><span class="lbl">Subtraction Rule &amp; Complementary Counting (Rosen 6.1)</span><strong>Inclusion–Exclusion (2 sets):</strong> &nbsp; <code>|A ∪ B| = |A| + |B| − |A ∩ B|</code><br><strong>Complementary Counting:</strong> &nbsp; <code>|Ā| = |U| − |A|</code> &nbsp; (where <code>U</code> is the finite universal set of all cases)<br><strong>Inclusion–Exclusion for counting multiples in <code>[1, N]</code>:</strong><br>&nbsp; • Multiples of <code>a</code> in <code>{1, 2, …, N}</code>: &nbsp; <code>⌊N / a⌋</code><br>&nbsp; • Multiples of <strong>BOTH</strong> <code>a</code> and <code>b</code>: &nbsp; <code>⌊N / lcm(a, b)⌋</code> &nbsp; (NEVER assume <code>a · b</code> unless <code>gcd(a, b) = 1</code>!)<br>&nbsp; • Integers in closed interval <code>[L, R]</code> (inclusive): &nbsp; <code>R − L + 1</code> total; multiples of <code>d</code> in <code>[L, R]</code> = <code>⌊R / d⌋ − ⌊(L − 1) / d⌋</code></div>

<p><strong>Three must-know exam patterns using the Subtraction Rule:</strong></p>
<ol>
  <li><strong>Bit strings of length <code>n</code> starting with <code>1</code> OR ending with <code>00</code> (Rosen 6.1 Example 18):</strong>
    <ul>
      <li>Let <code>A</code> = strings starting with <code>1</code> (first bit fixed, <code>n − 1</code> free bits) ⇒ <code>|A| = 2<sup>n−1</sup></code>.</li>
      <li>Let <code>B</code> = strings ending with <code>00</code> (last 2 bits fixed, <code>n − 2</code> free bits) ⇒ <code>|B| = 2<sup>n−2</sup></code>.</li>
      <li>Let <code>A ∩ B</code> = strings starting with <code>1</code> AND ending with <code>00</code> (<code>1 _ _ … _ 0 0</code>: 3 bits fixed, <code>n − 3</code> free bits, valid for <code>n ≥ 3</code>) ⇒ <code>|A ∩ B| = 2<sup>n−3</sup></code>.</li>
      <li>Therefore <code>|A ∪ B| = 2<sup>n−1</sup> + 2<sup>n−2</sup> − 2<sup>n−3</sup></code>. For <code>n = 8</code>: <code>128 + 64 − 32 = 160</code>.</li>
      <li><strong>"What if <code>n = 2</code>?"</strong> Always check boundary overlap! For 2-bit strings, <code>A = {10, 11}</code> and <code>B = {00}</code>. Can a 2-bit string simultaneously start with <code>1</code> and end with <code>00</code>? NO! The first bit cannot be both <code>1</code> and <code>0</code>, so <code>A ∩ B = ∅</code> (0, not <code>2<sup>−1</sup></code>!), and <code>|A ∪ B| = 2 + 1 − 0 = 3</code>!</li>
    </ul>
  </li>
  <li><strong>Positive integers not exceeding <code>N</code> divisible by <code>a</code> OR <code>b</code>:</strong> Count <code>⌊N / a⌋ + ⌊N / b⌋ − ⌊N / lcm(a, b)⌋</code>. Look out for non-coprime pairs! For example, integers in <code>[1, 300]</code> divisible by <code>6</code> OR <code>10</code>: a number is divisible by both 6 and 10 if and only if it is divisible by <code>lcm(6, 10) = 30</code> (NOT <code>6 × 10 = 60</code>!). So the answer is <code>⌊300/6⌋ + ⌊300/10⌋ − ⌊300/30⌋ = 50 + 30 − 10 = 70</code>.</li>
  <li><strong>"NOT divisible by BOTH <code>a</code> and <code>b</code>" vs. "divisible by NEITHER <code>a</code> NOR <code>b</code>" (English wording trap!):</strong> Recall De Morgan's Law from <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-4-tuong-duong-logic">Lesson 1.4</a>!
    <ul>
      <li><strong>"NOT divisible by BOTH <code>a</code> and <code>b</code>"</strong> = <code>¬(P ∧ Q)</code> = complement of <code>A ∩ B</code> ⇒ <code>|U| − |A ∩ B|</code>! (Numbers divisible by ONLY <code>a</code> or ONLY <code>b</code> are STILL KEPT!)</li>
      <li><strong>"Divisible by NEITHER <code>a</code> NOR <code>b</code>"</strong> = <code>¬(P ∨ Q)</code> = complement of <code>A ∪ B</code> ⇒ <code>|U| − (|A| + |B| − |A ∩ B|)</code>!</li>
    </ul>
    Mixing up those two English phrases costs an entire question on real MAD101 Final Exams!
  </li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — Three silent killers in Subtraction Rule exam questions!</strong><br>
1) <strong>Using <code>a · b</code> instead of <code>lcm(a, b)</code>:</strong> For <code>6</code> and <code>8</code>, <code>lcm(6, 8) = 24</code>, NOT <code>48</code>. Using <code>48</code> misses <code>24, 72, 120, …</code> and produces a tempting wrong distractor!<br>
2) <strong>Off-by-one on intervals <code>[L, R]</code>:</strong> Between <code>100</code> and <code>999</code> inclusive, there are <code>999 − 100 + 1 = 900</code> integers (NOT <code>899</code>!), and multiples of <code>d</code> inside <code>[100, 999]</code> equal <code>⌊999 / d⌋ − ⌊99 / d⌋</code> (subtract up to <code>L − 1 = 99</code>, NOT <code>L = 100</code> — otherwise you accidentally delete <code>100</code> if <code>d | 100</code>!).<br>
3) <strong>"Not exceeding N" means <code>≤ N</code></strong> (inclusive of <code>N</code>), whereas <strong>"less than N"</strong> means <code>&lt; N</code> (up to <code>N − 1</code>).</p></div>

<h3>4. The Division Rule — when every outcome is overcounted equally</h3>
<p>Rosen 6.1 opens this rule with a charming farm story: suppose you walk into a dark barn filled with cows and count <strong>572 legs</strong> on the floor. How many cows are in the barn? Since every healthy cow has <strong>exactly 4 legs</strong>, you divide: <code>572 / 4 = 143</code> cows. You did not count cows directly — you counted an easier object (legs) where each real item (cow) appeared <strong>exactly <code>d = 4</code> times</strong>, then divided by <code>d</code>.</p>

<div class="formula"><span class="lbl">The Division Rule (Rosen 6.1)</span>There are <strong><code>n / d</code></strong> ways to do a task if it can be done using a procedure that can be carried out in <code>n</code> ways, and for <em>every</em> way <code>w</code>, <strong>EXACTLY <code>d</code></strong> of the <code>n</code> ways correspond to the same real outcome <code>w</code>.<br><strong>Set-theoretic version:</strong> If a finite set <code>A</code> is the union of <code>m</code> pairwise disjoint subsets, each of exact size <code>d</code>, then <code>m = |A| / d</code>.<br><strong>Circular seating formula (Rosen 6.1 Example 20):</strong> Number of ways to seat <code>n</code> distinct people around an unlabelled circular table (where rotations are considered the same seating):<br><strong><code>n! / n = (n − 1)!</code></strong> &nbsp; (for <code>n ≥ 1</code>)</div>

<p><strong>Intuition — Why seating <code>n</code> people around a circular table gives <code>(n − 1)!</code>:</strong> Imagine 4 SWP391 teammates — An (<code>A</code>), Binh (<code>B</code>), Cuong (<code>C</code>), and Dung (<code>D</code>) — sitting around a round café table. Only <em>who sits to your left and right</em> matters (rotating everyone clockwise by one chair produces the exact same seating arrangement!).</p>
<ul>
  <li><strong>Step 1 (Count linearly first):</strong> Line the 4 people up in 4 numbered positions: <code>4 · 3 · 2 · 1 = 4! = 24</code> linear orders.</li>
  <li><strong>Step 2 (Find the exact repetition factor <code>d</code>):</strong> Take one seating, say clockwise <code>A → B → C → D → A</code>. Starting from 4 different chairs gives <strong>4 distinct linear strings</strong> — <code>ABCD</code>, <code>BCDA</code>, <code>CDAB</code>, and <code>DABC</code> — that ALL represent the <em>exact same</em> circular seating!</li>
  <li><strong>Step 3 (Divide by <code>d = 4</code>):</strong> Since EVERY circular seating corresponds to <strong>exactly 4</strong> linear orders, the number of distinct circular seatings is <code>24 / 4 = 6 = (4 − 1)!</code>.</li>
  <li><strong>Alternative intuition ("pin one person down"):</strong> Seat An first anywhere (since the table is symmetric, all chairs look identical before anyone sits: 1 way). Once An sits, the remaining <code>n − 1</code> chairs are now uniquely identifiable ("1st to An's left", "2nd to An's left", …), so the other <code>n − 1</code> people can be arranged in <code>(n − 1)!</code> ways! Both viewpoints give the exact same formula <code>(n − 1)!</code>.</li>
</ul>

<p><strong>Quick small-<code>n</code> check:</strong> <code>n = 1</code> ⇒ <code>0! = 1</code> way (one person sits alone); <code>n = 2</code> ⇒ <code>1! = 1</code> way (<code>AB</code> and <code>BA</code> become identical after a 180° rotation — under the left/right neighbor definition, each person has the other as their only neighbor on both sides!); <code>n = 3</code> ⇒ <code>2! = 2</code> ways (<code>ABC</code> and <code>ACB</code> — rotating cannot turn clockwise into counterclockwise!).</p>

<p><strong>"What if…?" — Changing the symmetry rules around the table:</strong></p>
<ul>
  <li><strong>What if the chairs ARE numbered (Chair 1, Chair 2, …, Chair <code>n</code>), or there is a fixed "Host chair" facing the window?</strong> Then rotating everyone clockwise puts a different person in Chair 1 — it is a <em>different</em> seating! Repetition factor <code>d = 1</code> ⇒ answer is <strong><code>n!</code></strong>, NOT <code>(n − 1)!</code>!</li>
  <li><strong>What if you thread <code>n ≥ 3</code> distinct colored beads onto a bracelet / necklace that can be BOTH rotated AND flipped upside down?</strong> Flipping reverses clockwise into counterclockwise, so each necklace is counted <code>2n</code> times (<code>n</code> rotations × 2 orientations) ⇒ answer is <code>n! / (2n) = (n − 1)! / 2</code>!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Dividing when groups do NOT have equal size!</strong> The Division Rule requires that <em>every single</em> real outcome is counted the <strong>exact same number of times <code>d</code></strong>. Suppose you try to count 4-bead necklaces using only 2 colors (Red, Blue) by computing <code>2<sup>4</sup> / 4 = 4</code>: <strong>WRONG!</strong> Why? Because <code>RRRR</code> has only <strong>1</strong> rotation (<code>RRRR</code>), <code>RBRB</code> has only <strong>2</strong> rotations (<code>RBRB, BRBR</code>), while <code>RRRB</code> has <strong>4</strong> rotations! The true count is <code>6</code>, not <code>4</code>. Never divide unless you have verified that every equivalence class has identical size <code>d</code>!</p></div>

<h3>5. Tree diagrams — when later choices depend on earlier ones</h3>
<p>What happens when you CANNOT use a single multiplication because the number of choices at step 2 <em>changes</em> depending on what happened at step 1, or because the process can stop early? That is when you draw a <strong>tree diagram</strong> (Rosen 6.1): start at a <strong>root</strong>, draw one branch for each valid choice at the current step, keep branching until a valid complete outcome is reached (a <strong>leaf</strong>), and simply <strong>count the leaves</strong>!</p>

<p><strong>Everyday analogy (ordering a limited-stock FPTU club T-shirt — inspired by Rosen 6.1, Tree Diagrams):</strong> Suppose a club sells T-shirts in 4 sizes (<code>S, M, L, XL</code>), but stock is irregular: <code>S</code> only comes in White or Black (2 colors); <code>M</code> and <code>L</code> come in White, Black, or Orange (3 colors each); <code>XL</code> only comes in Orange (1 color). Because the color count depends on size, you CANNOT multiply <code>4 × 3</code>! A tree diagram branches from Root into 4 size nodes (<code>S, M, L, XL</code>), then branches into <code>2, 3, 3, 1</code> color leaves ⇒ total <code>2 + 3 + 3 + 1 = 9</code> shirt variants.</p>

<p><strong>Two classic tree-diagram problems (in the spirit of Rosen 6.1):</strong></p>
<ol>
  <li><strong>4-bit strings with NO two consecutive <code>1</code>s (Rosen 6.1, Tree Diagrams):</strong> At each bit position, if the previous bit was <code>0</code>, you have <strong>2 branches</strong> (<code>0</code> or <code>1</code>); if the previous bit was <code>1</code>, you are forced onto <strong>1 branch</strong> (<code>0</code> only!). Tracing all 4 levels produces <strong>8 leaves</strong>: <code>0000, 0001, 0010, 0100, 0101, 1000, 1001, 1010</code>. (Sneak peek: for length <code>n = 1, 2, 3, 4, 5, …</code> the counts are <code>2, 3, 5, 8, 13, …</code> — Fibonacci numbers! You will model this with recurrence relations in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-4-he-thuc-truy-hoi">Lesson 6.4</a>!)</li>
  <li><strong>Best-of-3 playoff series (adapted from Rosen 6.1, Tree Diagrams):</strong> Team A and Team B play matches until one team wins <strong>2 games</strong> (no ties). How many possible match sequences exist? Because the series stops early after 2 games if one team wins 2–0, the branches have unequal depth:</li>
</ol>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">G1</span><div class="lz-nbody"><div class="lz-ntitle">Game 1 (Root splits into 2 branches)</div><div class="lz-nsub">Either <code>A</code> wins Game 1 (branch <code>A</code>) or <code>B</code> wins Game 1 (branch <code>B</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">G2</span><div class="lz-nbody"><div class="lz-ntitle">Game 2 (2 leaves terminate early + 2 branches continue)</div><div class="lz-nsub">From <code>A</code>: <strong><code>AA</code> (LEAF — A wins 2–0!)</strong> or <code>AB</code> (tied 1–1, play Game 3). From <code>B</code>: <code>BA</code> (tied 1–1, play Game 3) or <strong><code>BB</code> (LEAF — B wins 2–0!)</strong>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">G3</span><div class="lz-nbody"><div class="lz-ntitle">Game 3 (4 final leaves)</div><div class="lz-nsub">From <code>AB</code>: <strong><code>ABA</code></strong> (A wins 2–1) or <strong><code>ABB</code></strong> (B wins 2–1). From <code>BA</code>: <strong><code>BAA</code></strong> (A wins 2–1) or <strong><code>BAB</code></strong> (B wins 2–1).</div></div></div>
  <div class="lz-node"><span class="lz-badge">Σ</span><div class="lz-nbody"><div class="lz-ntitle">Total leaves = 2 + 4 = 6 possible series outcomes</div><div class="lz-nsub"><code>{AA, ABA, ABB, BAA, BAB, BB}</code>. Notice you could NOT multiply <code>2 × 2 × 2 = 8</code> because <code>AAA</code>, <code>AAB</code>, <code>BBA</code>, <code>BBB</code> never happen!</div></div></div>
</div>

<h3>6. Counting nested loops in code — bridging directly to programming and Big-O</h3>
<p>Every counting rule in Rosen 6.1 maps 1-to-1 to loops you write daily in JavaScript, Java, and Python — and directly prepares you for <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-4-do-phuc-tap">Lesson 3.4 (Algorithm Complexity)</a> and double summations from <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-6-day-va-tong">Lesson 2.6</a>! For loop syntax fundamentals in Python, see <a href="/courses/python/learn?lessonSlug=py-1-4-vong-lap">Python for Backend &amp; AI · Lesson 1.4</a>.</p>

<pre><code class="language-text">-- (1) Independent nested loops -&gt; Product Rule: n1 * n2 * n3
k := 0
for i := 1 to n1
    for j := 1 to n2
        for m := 1 to n3
            k := k + 1

-- (2) Sequential loops -&gt; Sum Rule: n1 + n2
k := 0
for i := 1 to n1
    k := k + 1
for j := 1 to n2
    k := k + 1

-- (3) Dependent triangular loop (1 &lt;= i &lt;= j &lt;= n) -&gt; Sum Rule: n(n + 1) / 2
k := 0
for i := 1 to n
    for j := i to n
        k := k + 1

-- (4) Strict unordered pairs (1 &lt;= i &lt; j &lt;= n) -&gt; Subtraction + Division: (n^2 - n) / 2
k := 0
for i := 1 to n
    for j := i + 1 to n
        k := k + 1</code></pre>

<table>
  <thead>
    <tr><th>Loop Structure</th><th>Counting Principle Used</th><th>Exact Executions of <code>k := k + 1</code></th><th>Example Value (<code>n = 8</code>)</th></tr>
  </thead>
  <tbody>
    <tr><td>Independent nested (<code>n<sub>1</sub>, n<sub>2</sub>, n<sub>3</sub></code>)</td><td><strong>Product Rule</strong></td><td><code>n<sub>1</sub> · n<sub>2</sub> · n<sub>3</sub></code></td><td><code>6 · 4 · 3 = 72</code></td></tr>
    <tr><td>Sequential (one after another)</td><td><strong>Sum Rule</strong> (disjoint)</td><td><code>n<sub>1</sub> + n<sub>2</sub></code></td><td><code>6 + 4 = 10</code></td></tr>
    <tr><td>Dependent <code>1 ≤ i ≤ j ≤ n</code></td><td><strong>Sum Rule</strong> (<code>Σ<sub>i=1..n</sub> (n − i + 1)</code>)</td><td><code>n(n + 1) / 2</code></td><td><code>8 · 9 / 2 = 36</code></td></tr>
    <tr><td>Strict pairs <code>1 ≤ i &lt; j ≤ n</code></td><td><strong>Subtraction + Division</strong> (<code>(n<sup>2</sup> − n) / 2</code>)</td><td><code>n(n − 1) / 2</code></td><td><code>8 · 7 / 2 = 28</code></td></tr>
  </tbody>
</table>

<p><strong>Look at how Pattern (4) showcases Subtraction + Division together!</strong> Out of all <code>n<sup>2</sup></code> ordered pairs <code>(i, j)</code> in <code>{1, …, n} × {1, …, n}</code>, first <em>subtract</em> the <code>n</code> diagonal pairs where <code>i = j</code> (Subtraction Rule: <code>n<sup>2</sup> − n</code> pairs with <code>i ≠ j</code>). Every distinct pair <code>{a, b}</code> with <code>a &lt; b</code> appears <strong>exactly twice</strong> — once as <code>(a, b)</code> and once as <code>(b, a)</code>. By the Division Rule, divide by <code>2</code>: <strong><code>(n<sup>2</sup> − n) / 2 = n(n − 1) / 2</code></strong> pairs with <code>i &lt; j</code>! That same formula also counts the edges of a complete graph <code>K<sub>n</sub></code> in Chapter 7!</p>

<h3>✍ Worked examples by hand</h3>

<h4>Example 1 (Easy–Medium) — License plates, functions, and one-to-one functions with a hidden set trap</h4>
<p><strong>Problem:</strong><br>
(A) A fictional vehicle plate consists of 2 uppercase English letters (<code>A–Z</code>) followed by 4 decimal digits (<code>0–9</code>). How many plates exist if (i) repetition is allowed, and (ii) no letter is repeated and no digit is repeated?<br>
(B) Let <code>A = {a, b, a, {1, 1}}</code> and <code>B = {∅, {∅}, 2, 3, 4}</code>. Find: (i) the total number of functions from <code>A</code> to <code>B</code>, (ii) the number of one-to-one functions from <code>A</code> to <code>B</code>, (iii) the total number of functions from <code>B</code> to <code>A</code>, and (iv) the number of one-to-one functions from <code>B</code> to <code>A</code>.</p>
<p><strong>Identify pattern &amp; keywords:</strong> <em>"followed by"</em> → sequential steps (<strong>Product Rule</strong>); <em>"no … repeated"</em> → shrinking choices; <em>"functions / one-to-one functions from A to B"</em> → simplify sets first, then apply <code>|codomain|<sup>|domain|</sup></code> and <code>n(n − 1)…(n − m + 1)</code>.</p>
<p><strong>Step-by-step calculation:</strong><br>
(A.i) Repetition allowed: 26 choices for each of 2 letters, 10 choices for each of 4 digits.<br>
&nbsp; &nbsp; <code>26 · 26 · 10 · 10 · 10 · 10 = 26<sup>2</sup> · 10<sup>4</sup> = 676 · 10,000 =</code> <strong><code>6,760,000</code></strong> plates.<br>
(A.ii) No repetition: letters have <code>26, 25</code> choices; digits have <code>10, 9, 8, 7</code> choices.<br>
&nbsp; &nbsp; <code>(26 · 25) · (10 · 9 · 8 · 7) = 650 · 5,040 =</code> <strong><code>3,276,000</code></strong> plates.<br>
(B) First, simplify the sets to remove duplicate elements:<br>
&nbsp; &nbsp; <code>A = {a, b, {1}}</code> ⇒ <code>|A| = 3</code> (the second <code>a</code> is a duplicate; <code>{1, 1} = {1}</code>).<br>
&nbsp; &nbsp; <code>B = {∅, {∅}, 2, 3, 4}</code> ⇒ <code>|B| = 5</code> (remember <code>∅</code> and <code>{∅}</code> are DIFFERENT objects!).<br>
&nbsp; &nbsp; (i) Functions <code>A → B</code>: <code>|B|<sup>|A|</sup> = 5<sup>3</sup> =</code> <strong><code>125</code></strong>.<br>
&nbsp; &nbsp; (ii) One-to-one functions <code>A → B</code> (since <code>3 ≤ 5</code>): <code>5 · 4 · 3 =</code> <strong><code>60</code></strong>.<br>
&nbsp; &nbsp; (iii) Functions <code>B → A</code>: <code>|A|<sup>|B|</sup> = 3<sup>5</sup> =</code> <strong><code>243</code></strong>.<br>
&nbsp; &nbsp; (iv) One-to-one functions <code>B → A</code> (since <code>5 &gt; 3</code>): <strong><code>0</code></strong>.<br>
<strong>Conclusion:</strong> Removing duplicates from <code>A</code> first prevents the classic wrong count <code>|A| = 4</code>, and checking domain size vs. codomain size immediately yields <code>0</code> for one-to-one maps <code>B → A</code>.</p>

<pre><code class="language-python">import itertools

# Part A: Fictional license plates (2 uppercase letters + 4 digits)
plates_repeat = (26 ** 2) * (10 ** 4)
plates_no_repeat = (26 * 25) * (10 * 9 * 8 * 7)
print("Part A - License plates (2 uppercase letters + 4 digits):")
print(f"  Repetition allowed    : 26^2 * 10^4 = {plates_repeat}")
print(f"  No repetition allowed : 26*25 * 10*9*8*7 = {plates_no_repeat}")

# Part B: Brute-force enumerate all functions and one-to-one functions
A = ['a', 'b', '{1}']
B = ['empty', '{empty}', '2', '3', '4']
m, n = len(A), len(B)

all_funcs_A_to_B = list(itertools.product(B, repeat=m))
injective_A_to_B = [f for f in all_funcs_A_to_B if len(set(f)) == m]

all_funcs_B_to_A = list(itertools.product(A, repeat=n))
injective_B_to_A = [f for f in all_funcs_B_to_A if len(set(f)) == n]

print("Part B - Functions and one-to-one functions (|A|=3, |B|=5):")
print(f"  Total functions A -&gt; B     : formula {n**m} | brute-force {len(all_funcs_A_to_B)}")
print(f"  One-to-one A -&gt; B          : formula {5*4*3} | brute-force {len(injective_A_to_B)}")
print(f"  Total functions B -&gt; A     : formula {m**n} | brute-force {len(all_funcs_B_to_A)}")
print(f"  One-to-one B -&gt; A          : formula 0 | brute-force {len(injective_B_to_A)}")</code></pre>
<div class="out">Part A - License plates (2 uppercase letters + 4 digits):
  Repetition allowed    : 26^2 * 10^4 = 6760000
  No repetition allowed : 26*25 * 10*9*8*7 = 3276000
Part B - Functions and one-to-one functions (|A|=3, |B|=5):
  Total functions A -&gt; B     : formula 125 | brute-force 125
  One-to-one A -&gt; B          : formula 60 | brute-force 60
  Total functions B -&gt; A     : formula 243 | brute-force 243
  One-to-one B -&gt; A          : formula 0 | brute-force 0</div>

<h4>Example 2 (Medium–Hard) — Inclusion–Exclusion &amp; Complement (bit strings, divisibility with LCM, mini-passwords)</h4>
<p><strong>Problem:</strong><br>
(A) How many 8-bit strings start with <code>1</code> OR end with <code>00</code>?<br>
(B1) How many positive integers not exceeding <code>300</code> are divisible by <code>6</code> OR <code>10</code>?<br>
(B2) How many integers between <code>100</code> and <code>500</code>, inclusive, are NOT divisible by BOTH <code>4</code> and <code>6</code>?<br>
(C) How many 4-character mini-passwords from <code>{A, B, C, 0, 1}</code> contain AT LEAST ONE digit?</p>
<p><strong>Identify pattern &amp; keywords:</strong> <em>"start with … OR end with …"</em> and <em>"divisible by … OR …"</em> → overlapping OR (<strong>Subtraction Rule / Inclusion–Exclusion</strong>); <em>"NOT divisible by BOTH"</em> and <em>"AT LEAST ONE"</em> → <strong>Complementary Counting</strong>.</p>
<p><strong>Step-by-step calculation:</strong><br>
(A) Let <code>A</code> = starts with <code>1</code>, <code>B</code> = ends with <code>00</code>.<br>
&nbsp; &nbsp; <code>|A| = 2<sup>7</sup> = 128</code> &nbsp;|&nbsp; <code>|B| = 2<sup>6</sup> = 64</code> &nbsp;|&nbsp; <code>|A ∩ B| = 2<sup>5</sup> = 32</code> (shape <code>1 _ _ _ _ _ 0 0</code>).<br>
&nbsp; &nbsp; <code>|A ∪ B| = 128 + 64 − 32 =</code> <strong><code>160</code></strong>.<br>
(B1) Note that <code>gcd(6, 10) = 2</code>, so <code>lcm(6, 10) = (6 · 10) / 2 = 30</code> (NOT <code>60</code>!).<br>
&nbsp; &nbsp; <code>⌊300 / 6⌋ = 50</code> &nbsp;|&nbsp; <code>⌊300 / 10⌋ = 30</code> &nbsp;|&nbsp; <code>⌊300 / 30⌋ = 10</code>.<br>
&nbsp; &nbsp; <code>|A ∪ B| = 50 + 30 − 10 =</code> <strong><code>70</code></strong>.<br>
(B2) Total integers in <code>[100, 500]</code> inclusive: <code>500 − 100 + 1 = 401</code>.<br>
&nbsp; &nbsp; Divisible by BOTH 4 and 6 ⇔ divisible by <code>lcm(4, 6) = 12</code>.<br>
&nbsp; &nbsp; Multiples of 12 in <code>[100, 500]</code>: <code>⌊500 / 12⌋ − ⌊99 / 12⌋ = 41 − 8 = 33</code>.<br>
&nbsp; &nbsp; Complement (NOT divisible by both): <code>401 − 33 =</code> <strong><code>368</code></strong>.<br>
(C) Total 4-char strings from 5 symbols: <code>5<sup>4</sup> = 625</code>.<br>
&nbsp; &nbsp; Bad strings (ZERO digits, using only <code>{A, B, C}</code>): <code>3<sup>4</sup> = 81</code>.<br>
&nbsp; &nbsp; At least one digit: <code>625 − 81 =</code> <strong><code>544</code></strong>.<br>
<strong>Conclusion:</strong> Every part avoids messy case-splitting by subtracting the overlap or the complement cleanly.</p>

<pre><code class="language-python">import itertools
import math

# Part A: 8-bit strings starting with '1' OR ending with '00'
bits_8 = [''.join(t) for t in itertools.product('01', repeat=8)]
set_start_1 = [s for s in bits_8 if s.startswith('1')]
set_end_00 = [s for s in bits_8 if s.endswith('00')]
set_both = [s for s in bits_8 if s.startswith('1') and s.endswith('00')]
set_union = [s for s in bits_8 if s.startswith('1') or s.endswith('00')]

print("Part A - 8-bit strings starting with '1' OR ending with '00':")
print(f"  |A| (starts with 1)  = {len(set_start_1)} (formula: 2^7 = {2**7})")
print(f"  |B| (ends with 00)   = {len(set_end_00)} (formula: 2^6 = {2**6})")
print(f"  |A intersect B|      = {len(set_both)} (formula: 2^5 = {2**5})")
print(f"  |A union B|          = {len(set_union)} (formula: 128 + 64 - 32 = {128 + 64 - 32})")

# Part B1: Integers in [1, 300] divisible by 6 OR 10
div_6_or_10 = [x for x in range(1, 301) if x % 6 == 0 or x % 10 == 0]
lcm_6_10 = math.lcm(6, 10)
formula_b1 = (300 // 6) + (300 // 10) - (300 // lcm_6_10)
print("Part B1 - Integers in [1, 300] divisible by 6 OR 10:")
print(f"  lcm(6, 10) = {lcm_6_10}")
print(f"  Formula: 300//6 + 300//10 - 300//30 = {300//6} + {300//10} - {300//30} = {formula_b1}")
print(f"  Brute-force count = {len(div_6_or_10)}")

# Part B2: Integers in [100, 500] NOT divisible by BOTH 4 and 6
not_both_4_6 = [x for x in range(100, 501) if not (x % 4 == 0 and x % 6 == 0)]
lcm_4_6 = math.lcm(4, 6)
total_range = 500 - 100 + 1
both_in_range = (500 // lcm_4_6) - (99 // lcm_4_6)
formula_b2 = total_range - both_in_range
print("Part B2 - Integers in [100, 500] NOT divisible by BOTH 4 and 6:")
print(f"  Total integers = 500 - 100 + 1 = {total_range}")
print(f"  Divisible by lcm(4, 6) = {lcm_4_6} in [100, 500]: 500//12 - 99//12 = {500//12} - {99//12} = {both_in_range}")
print(f"  Complement count = {formula_b2} | brute-force = {len(not_both_4_6)}")

# Part C: 4-char mini passwords from {A, B, C, 0, 1} with &gt;= 1 digit
alphabet = ['A', 'B', 'C', '0', '1']
digits = {'0', '1'}
all_pw = [''.join(t) for t in itertools.product(alphabet, repeat=4)]
valid_pw = [p for p in all_pw if any(ch in digits for ch in p)]
formula_c = (5 ** 4) - (3 ** 4)
print("Part C - 4-char mini passwords from {A,B,C,0,1} with &gt;= 1 digit:")
print(f"  Total = 5^4 = {5**4} | No digit = 3^4 = {3**4}")
print(f"  At least 1 digit = {formula_c} | brute-force = {len(valid_pw)}")</code></pre>
<div class="out">Part A - 8-bit strings starting with '1' OR ending with '00':
  |A| (starts with 1)  = 128 (formula: 2^7 = 128)
  |B| (ends with 00)   = 64 (formula: 2^6 = 64)
  |A intersect B|      = 32 (formula: 2^5 = 32)
  |A union B|          = 160 (formula: 128 + 64 - 32 = 160)
Part B1 - Integers in [1, 300] divisible by 6 OR 10:
  lcm(6, 10) = 30
  Formula: 300//6 + 300//10 - 300//30 = 50 + 30 - 10 = 70
  Brute-force count = 70
Part B2 - Integers in [100, 500] NOT divisible by BOTH 4 and 6:
  Total integers = 500 - 100 + 1 = 401
  Divisible by lcm(4, 6) = 12 in [100, 500]: 500//12 - 99//12 = 41 - 8 = 33
  Complement count = 368 | brute-force = 368
Part C - 4-char mini passwords from {A,B,C,0,1} with &gt;= 1 digit:
  Total = 5^4 = 625 | No digit = 3^4 = 81
  At least 1 digit = 544 | brute-force = 544</div>

<h4>Example 3 (Hard — FE level) — Circular seating, tree diagrams, and nested loop counts</h4>
<p><strong>Problem:</strong><br>
(A) In how many ways can 5 distinct students (<code>A, B, C, D, E</code>) be seated around a circular table if two seatings are considered identical when every student has the same left and right neighbors?<br>
(B) Using tree diagrams, find: (B1) the number of 4-bit strings containing NO two consecutive <code>1</code>s, and (B2) the number of possible outcomes of a Best-of-3 match series (first to 2 wins).<br>
(C) Count the exact number of executions of the inner statement <code>count += 1</code> for: (i) three independent nested loops of sizes 6, 4, 3; (ii) two sequential loops of sizes 6 and 4; (iii) a dependent loop <code>1 ≤ i ≤ j ≤ 8</code>; and (iv) a strict-pair loop <code>1 ≤ i &lt; j ≤ 8</code>.</p>
<p><strong>Step-by-step calculation:</strong><br>
(A) Linear arrangements of 5 people: <code>5! = 120</code>. Every circular seating corresponds to <strong>exact 5 rotations</strong>.<br>
&nbsp; &nbsp; By the Division Rule: <code>5! / 5 = 120 / 5 =</code> <strong><code>24</code></strong> distinct circular seatings.<br>
(B1) Branch bit-by-bit (only allow <code>1</code> after <code>0</code>): starting with <code>0</code> gives 5 leaves (<code>0000, 0001, 0010, 0100, 0101</code>); starting with <code>1</code> forces bit 2 to be <code>0</code>, giving 3 leaves (<code>1000, 1001, 1010</code>) ⇒ <code>5 + 3 =</code> <strong><code>8</code></strong> strings.<br>
(B2) Best-of-3 tree stops whenever either team hits 2 wins: 2 outcomes end in 2 games (<code>AA, BB</code>) + 4 outcomes end in 3 games (<code>ABA, ABB, BAA, BAB</code>) ⇒ <strong><code>6</code></strong> outcomes.<br>
(C) (i) Product Rule: <code>6 · 4 · 3 =</code> <strong><code>72</code></strong>; (ii) Sum Rule: <code>6 + 4 =</code> <strong><code>10</code></strong>; (iii) Sum Rule: <code>8 + 7 + 6 + 5 + 4 + 3 + 2 + 1 = 8 · 9 / 2 =</code> <strong><code>36</code></strong>; (iv) Subtraction + Division: <code>(8<sup>2</sup> − 8) / 2 = 56 / 2 =</code> <strong><code>28</code></strong>.<br>
<strong>Conclusion:</strong> Notice how Python groups all 120 linear permutations into 24 buckets where every single bucket contains <strong>exactly 5 permutations</strong>, proving the Division Rule's equal-multiplicity condition directly!</p>

<pre><code class="language-python">import itertools
import math

# Part A: Division Rule - 5 people around a circular table
people = ['A', 'B', 'C', 'D', 'E']
linear_perms = list(itertools.permutations(people))

def canonical_circle(seq):
    idx = seq.index('A')
    return seq[idx:] + seq[:idx]

groups = {}
for p in linear_perms:
    groups.setdefault(canonical_circle(p), []).append(p)

group_sizes = set(len(v) for v in groups.values())
print("Part A - Circular seating of 5 people (Division Rule):")
print(f"  Linear permutations 5! = {len(linear_perms)}")
print(f"  Rotations per circular seating (all equal) = {sorted(group_sizes)}")
print(f"  Distinct circular seatings = 5! / 5 = {len(groups)} (formula: {math.factorial(5) // 5})")

# Part B1: Tree diagram - 4-bit strings with NO consecutive 1s
def tree_no_consec_ones(n, prefix=''):
    if len(prefix) == n:
        return [prefix]
    leaves = tree_no_consec_ones(n, prefix + '0')
    if not prefix.endswith('1'):
        leaves += tree_no_consec_ones(n, prefix + '1')
    return leaves

valid_bits_4 = tree_no_consec_ones(4)
print("Part B1 - Tree diagram: 4-bit strings with NO consecutive 1s:")
print(f"  Leaves ({len(valid_bits_4)}): {', '.join(valid_bits_4)}")

# Part B2: Tree diagram - Best-of-3 tournament (first to 2 wins)
def tree_best_of_3(path='', wins_a=0, wins_b=0):
    if wins_a == 2 or wins_b == 2:
        return [path]
    return (
        tree_best_of_3(path + 'A', wins_a + 1, wins_b)
        + tree_best_of_3(path + 'B', wins_a, wins_b + 1)
    )

outcomes = tree_best_of_3()
print("Part B2 - Tree diagram: Best-of-3 tournament (first to 2 wins):")
print(f"  Total outcomes ({len(outcomes)}): {', '.join(outcomes)}")

# Part C: Counting loop executions
c_indep = sum(1 for _ in range(1, 7) for _ in range(1, 5) for _ in range(1, 4))
c_seq = sum(1 for _ in range(1, 7)) + sum(1 for _ in range(1, 5))
c_dep_le = sum(1 for i in range(1, 9) for j in range(i, 9))
c_dep_lt = sum(1 for i in range(1, 9) for j in range(i + 1, 9))
print("Part C - Counting loop executions:")
print(f"  Nested independent (6 x 4 x 3)   : count = {c_indep} | formula = {6*4*3}")
print(f"  Sequential loops (6 + 4)         : count = {c_seq} | formula = {6+4}")
print(f"  Dependent 1 &lt;= i &lt;= j &lt;= 8       : count = {c_dep_le} | formula = {8*9//2}")
print(f"  Strict pairs 1 &lt;= i &lt; j &lt;= 8     : count = {c_dep_lt} | formula = {(8*8 - 8)//2}")</code></pre>
<div class="out">Part A - Circular seating of 5 people (Division Rule):
  Linear permutations 5! = 120
  Rotations per circular seating (all equal) = [5]
  Distinct circular seatings = 5! / 5 = 24 (formula: 24)
Part B1 - Tree diagram: 4-bit strings with NO consecutive 1s:
  Leaves (8): 0000, 0001, 0010, 0100, 0101, 1000, 1001, 1010
Part B2 - Tree diagram: Best-of-3 tournament (first to 2 wins):
  Total outcomes (6): AA, ABA, ABB, BAA, BAB, BB
Part C - Counting loop executions:
  Nested independent (6 x 4 x 3)   : count = 72 | formula = 72
  Sequential loops (6 + 4)         : count = 10 | formula = 10
  Dependent 1 &lt;= i &lt;= j &lt;= 8       : count = 36 | formula = 36
  Strict pairs 1 &lt;= i &lt; j &lt;= 8     : count = 28 | formula = 28</div>

<h3>🐍 Check it with Python</h3>
<p>Never trust a counting formula blindly when you are learning for the first time — Python's standard library (<code>itertools</code> and <code>math</code>) lets you <strong>see</strong> the exact items being counted! Save the script below as <code>counting_lab.py</code> and run it in your terminal: <code>python3 counting_lab.py</code> (macOS/Linux) or <code>py counting_lab.py</code> (Windows). It visualizes: (1) which exact bit strings get double-counted, (2) all 6 rotation buckets of 4 people around a circular table, (3) an ASCII bar chart of password keyspace growth (hypothetical <code>10<sup>9</sup></code> guesses/sec benchmark for illustration), and (4) a comparison table of loop execution counts.</p>

<pre><code class="language-python">import itertools
import math

print("=== 1. VISUALIZING OVERCOUNTING (4-bit strings: start '1' OR end '00') ===")
bits4 = [''.join(t) for t in itertools.product('01', repeat=4)]
A = [s for s in bits4 if s.startswith('1')]
B = [s for s in bits4 if s.endswith('00')]
AB = [s for s in bits4 if s.startswith('1') and s.endswith('00')]
U = [s for s in bits4 if s.startswith('1') or s.endswith('00')]
print(f"A (starts with 1, |A|={len(A)}): {', '.join(A)}")
print(f"B (ends with 00,  |B|={len(B)}): {', '.join(B)}")
print(f"A intersect B     (|AB|={len(AB)}): {', '.join(AB)}  &lt;-- counted TWICE in |A|+|B|")
print(f"A union B         (|U|={len(U)}): {', '.join(U)}")
print(f"Check: |A| + |B| - |A intersect B| = {len(A)} + {len(B)} - {len(AB)} = {len(U)}")

print("")
print("=== 2. DIVISION RULE: 4 PEOPLE AROUND A CIRCULAR TABLE (24 / 4 = 6) ===")
perms4 = list(itertools.permutations(['A', 'B', 'C', 'D']))
circ4 = {}
for p in perms4:
    idx = p.index('A')
    canon = ''.join(p[idx:] + p[:idx])
    circ4.setdefault(canon, []).append(''.join(p))

for idx, (canon, rots) in enumerate(sorted(circ4.items()), 1):
    print(f"  Seating {idx} ({canon}): 4 rotations -&gt; {', '.join(rots)}")
print(f"Total distinct seatings = {len(perms4)} / 4 = {len(circ4)}")

print("")
print("=== 3. PASSWORD KEYSPACE &amp; HYPOTHETICAL BRUTE-FORCE (10^9 guesses/sec) ===")
guesses_per_sec = 10 ** 9
schemes = [
    ("4-digit PIN (10^4)", 10 ** 4),
    ("6-digit OTP (10^6)", 10 ** 6),
    ("6 lowercase (26^6)", 26 ** 6),
    ("8 lowercase (26^8)", 26 ** 8),
    ("8 alphanum  (62^8)", 62 ** 8),
    ("8 printable (94^8)", 94 ** 8),
]
for label, space in schemes:
    secs = space / guesses_per_sec
    log10_val = math.log10(space)
    bar = '#' * int(round(log10_val * 2))
    if secs &lt; 1:
        t_str = f"{secs * 1000:.4f} ms"
    elif secs &lt; 3600:
        t_str = f"{secs:.2f} s"
    elif secs &lt; 86400 * 365:
        t_str = f"{secs / 86400:.2f} days"
    else:
        t_str = f"{secs / (86400 * 365.25):.1f} years"
    print(f"  {label:&lt;19} | 10^{log10_val:5.2f} | {bar:&lt;32} | max {t_str}")

print("")
print("=== 4. LOOP EXECUTION COUNTS (Product vs Sum vs Dependent) ===")
print("  n | Seq (n+n) | Indep (n*n) | Dep i&lt;=j (n(n+1)/2) | Strict i&lt;j (n(n-1)/2)")
for n in range(1, 7):
    seq = sum(1 for _ in range(n)) + sum(1 for _ in range(n))
    indep = sum(1 for _ in range(n) for _ in range(n))
    dep_le = sum(1 for i in range(1, n + 1) for j in range(i, n + 1))
    dep_lt = sum(1 for i in range(1, n + 1) for j in range(i + 1, n + 1))
    print(f"  {n} | {seq:9d} | {indep:11d} | {dep_le:19d} | {dep_lt:21d}")</code></pre>
<div class="out">=== 1. VISUALIZING OVERCOUNTING (4-bit strings: start '1' OR end '00') ===
A (starts with 1, |A|=8): 1000, 1001, 1010, 1011, 1100, 1101, 1110, 1111
B (ends with 00,  |B|=4): 0000, 0100, 1000, 1100
A intersect B     (|AB|=2): 1000, 1100  &lt;-- counted TWICE in |A|+|B|
A union B         (|U|=10): 0000, 0100, 1000, 1001, 1010, 1011, 1100, 1101, 1110, 1111
Check: |A| + |B| - |A intersect B| = 8 + 4 - 2 = 10

=== 2. DIVISION RULE: 4 PEOPLE AROUND A CIRCULAR TABLE (24 / 4 = 6) ===
  Seating 1 (ABCD): 4 rotations -&gt; ABCD, BCDA, CDAB, DABC
  Seating 2 (ABDC): 4 rotations -&gt; ABDC, BDCA, CABD, DCAB
  Seating 3 (ACBD): 4 rotations -&gt; ACBD, BDAC, CBDA, DACB
  Seating 4 (ACDB): 4 rotations -&gt; ACDB, BACD, CDBA, DBAC
  Seating 5 (ADBC): 4 rotations -&gt; ADBC, BCAD, CADB, DBCA
  Seating 6 (ADCB): 4 rotations -&gt; ADCB, BADC, CBAD, DCBA
Total distinct seatings = 24 / 4 = 6

=== 3. PASSWORD KEYSPACE &amp; HYPOTHETICAL BRUTE-FORCE (10^9 guesses/sec) ===
  4-digit PIN (10^4)  | 10^ 4.00 | ########                         | max 0.0100 ms
  6-digit OTP (10^6)  | 10^ 6.00 | ############                     | max 1.0000 ms
  6 lowercase (26^6)  | 10^ 8.49 | #################                | max 308.9158 ms
  8 lowercase (26^8)  | 10^11.32 | #######################          | max 208.83 s
  8 alphanum  (62^8)  | 10^14.34 | #############################    | max 2.53 days
  8 printable (94^8)  | 10^15.79 | ################################ | max 70.55 days

=== 4. LOOP EXECUTION COUNTS (Product vs Sum vs Dependent) ===
  n | Seq (n+n) | Indep (n*n) | Dep i&lt;=j (n(n+1)/2) | Strict i&lt;j (n(n-1)/2)
  1 |         2 |           1 |                   1 |                     0
  2 |         4 |           4 |                   3 |                     1
  3 |         6 |           9 |                   6 |                     3
  4 |         8 |          16 |                  10 |                     6
  5 |        10 |          25 |                  15 |                    10
  6 |        12 |          36 |                  21 |                    15</div>

<h3>🎯 What the exam asks</h3>
<p><strong>Exam scope reminder:</strong> Basic counting principles (FLM 5.1 / Rosen 6.1) appear on BOTH <strong>Progress Test 1 (Session 18)</strong> and the <strong>Final Exam (CLO6)</strong>. Reviewing real MAD101 exam patterns shows five recurring question families: (1) counting one-to-one functions between tricky sets with hidden duplicate elements, (2) one-to-one functions when <code>|domain| &gt; |codomain|</code> (instant answer <code>0</code>), (3) integers not exceeding <code>N</code> divisible by <code>a</code> OR <code>b</code>, (4) integers in a closed range <code>[L, R]</code> NOT divisible by BOTH <code>a</code> and <code>b</code>, and (5) decimal/bit strings with exact counts or prefix/suffix OR conditions.</p>

<p><strong>English keyword decoder for MAD101 counting questions:</strong></p>
<table>
  <thead>
    <tr><th>English Keyword in Exam</th><th>Meaning &amp; Mathematical Signal</th><th>Rule / Formula to Use</th></tr>
  </thead>
  <tbody>
    <tr><td><em>"followed by"</em>, <em>"and"</em>, <em>"each has … choices"</em></td><td>Sequential required steps</td><td><strong>Product Rule</strong> (multiply)</td></tr>
    <tr><td><em>"either … or …"</em> (mutually exclusive)</td><td>Disjoint alternatives (no overlap)</td><td><strong>Sum Rule</strong> (add)</td></tr>
    <tr><td><em>"… or …"</em> (overlap possible)</td><td>Union of two overlapping sets</td><td><strong>Subtraction Rule</strong>: <code>|A| + |B| − |A ∩ B|</code></td></tr>
    <tr><td><em>"at least one"</em></td><td>1 or more occurrences</td><td><strong>Complement</strong>: <code>Total − (none)</code></td></tr>
    <tr><td><em>"not exceeding N"</em></td><td><code>1 ≤ x ≤ N</code> (includes <code>N</code>!)</td><td><code>⌊N / d⌋</code></td></tr>
    <tr><td><em>"between L and R, inclusive"</em></td><td>Closed range <code>L ≤ x ≤ R</code></td><td>Total = <code>R − L + 1</code>; multiples = <code>⌊R/d⌋ − ⌊(L−1)/d⌋</code></td></tr>
    <tr><td><em>"NOT divisible by BOTH a and b"</em></td><td>Keep everything EXCEPT multiples of <code>lcm(a, b)</code></td><td><code>Total − |A ∩ B|</code> (NOT "neither … nor"!)</td></tr>
    <tr><td><em>"one-to-one functions from Y to X"</em></td><td>Domain is <code>Y</code>, codomain is <code>X</code></td><td><code>0</code> if <code>|Y| &gt; |X|</code>; else <code>|X|(|X|−1)…(|X|−|Y|+1)</code></td></tr>
    <tr><td><em>"distinct"</em> / <em>"without repetition"</em></td><td>Cannot reuse earlier picks</td><td>Decreasing factors <code>n, n−1, n−2, …</code></td></tr>
    <tr><td><em>"around a circular table"</em> (rotations equal)</td><td><code>n</code> identical rotations per seating</td><td><strong>Division Rule</strong>: <code>n! / n = (n − 1)!</code> (check: <code>n = 1, 2 ⇒ 1</code>; <code>n = 3 ⇒ 2</code>)</td></tr>
  </tbody>
</table>

<p><strong>Six exam-style practice questions (all verified by Python below):</strong></p>
<ol>
  <li><strong>Q1:</strong> Given <code>X = {∅, {∅}, {a, b}, {b, a}, c}</code> and <code>Y = {1, {2, 2}, 1, 3}</code>, how many one-to-one functions are there from <code>Y</code> to <code>X</code>?<br>
    A. 60 &nbsp;|&nbsp; B. 24 &nbsp;|&nbsp; C. 64 &nbsp;|&nbsp; D. 0<br>
    <strong>Answer: B (24).</strong> Simplify first: <code>{a, b} = {b, a}</code> so <code>X = {∅, {∅}, {a, b}, c}</code> has <code>|X| = 4</code>; <code>Y = {1, {2}, 3}</code> has <code>|Y| = 3</code>. One-to-one functions <code>Y → X</code>: <code>4 · 3 · 2 = 24</code>. <em>Why distractors fail:</em> A (<code>60 = 5·4·3</code>) forgets that <code>{a, b}</code> and <code>{b, a}</code> are the same set; C (<code>64 = 4<sup>3</sup></code>) counts ALL functions instead of one-to-one; D (<code>0</code>) swaps domain and codomain, counting one-to-one functions from <code>X</code> (4 elements) to <code>Y</code> (3 elements), where <code>4 &gt; 3</code> gives <code>0</code>.</li>
  <li><strong>Q2:</strong> How many one-to-one functions are there from a set with 6 elements to a set with 4 elements?<br>
    A. 0 &nbsp;|&nbsp; B. 24 &nbsp;|&nbsp; C. 360 &nbsp;|&nbsp; D. 4096<br>
    <strong>Answer: A (0).</strong> Domain size <code>m = 6 &gt; n = 4</code> (codomain size). It is impossible to give 6 inputs 6 different outputs when only 4 outputs exist. <em>Why distractors fail:</em> C (<code>360 = 6·5·4·3</code>) reverses domain and codomain; D (<code>4096 = 4<sup>6</sup></code>) counts all functions, not one-to-one.</li>
  <li><strong>Q3:</strong> How many positive integers not exceeding <code>240</code> are divisible by <code>6</code> OR <code>8</code>?<br>
    A. 70 &nbsp;|&nbsp; B. 65 &nbsp;|&nbsp; C. 60 &nbsp;|&nbsp; D. 59<br>
    <strong>Answer: C (60).</strong> <code>lcm(6, 8) = 24</code>. Count = <code>⌊240/6⌋ + ⌊240/8⌋ − ⌊240/24⌋ = 40 + 30 − 10 = 60</code>. <em>Why distractors fail:</em> A (<code>70</code>) forgets to subtract the intersection; B (<code>65 = 40 + 30 − ⌊240/48⌋</code>) multiplies <code>6 · 8 = 48</code> instead of taking <code>lcm(6, 8) = 24</code>; D (<code>59</code>) misreads "not exceeding 240" as strictly less than 240.</li>
  <li><strong>Q4:</strong> How many integers between <code>100</code> and <code>999</code>, inclusive, are NOT divisible by BOTH <code>5</code> and <code>9</code>?<br>
    A. 640 &nbsp;|&nbsp; B. 878 &nbsp;|&nbsp; C. 879 &nbsp;|&nbsp; D. 880<br>
    <strong>Answer: D (880).</strong> Total integers in <code>[100, 999]</code> = <code>999 − 100 + 1 = 900</code>. Divisible by both 5 and 9 ⇔ divisible by <code>lcm(5, 9) = 45</code>. Multiples of 45 in <code>[100, 999]</code> = <code>⌊999/45⌋ − ⌊99/45⌋ = 22 − 2 = 20</code>. Complement = <code>900 − 20 = 880</code>. <em>Why distractors fail:</em> A (<code>640</code>) solves "divisible by NEITHER 5 NOR 9" instead of "NOT divisible by BOTH"; B (<code>878</code>) forgets to subtract <code>⌊99/45⌋ = 2</code>; C (<code>879</code>) uses <code>999 − 100 = 899</code> instead of <code>900</code>.</li>
  <li><strong>Q5:</strong> How many strings of five decimal digits (<code>0–9</code>) contain EXACTLY four <code>7</code>s?<br>
    A. 50 &nbsp;|&nbsp; B. 45 &nbsp;|&nbsp; C. 44 &nbsp;|&nbsp; D. 36<br>
    <strong>Answer: B (45).</strong> Pick which of the 5 positions holds the non-7 digit (<code>5</code> ways), then pick any digit except <code>7</code> (<code>9</code> ways: <code>0,1,2,3,4,5,6,8,9</code>) ⇒ <code>5 · 9 = 45</code>. <em>Why distractors fail:</em> A (<code>50 = 5·10</code>) allows <code>7</code> in the 5th slot (giving five 7s); C (<code>44 = 45 − 1</code>) needlessly bans leading <code>0</code> (dropping <code>07777</code>) even though the question asks for <em>strings</em> of decimal digits, not 5-digit integers; D (<code>36 = 4·9</code>) forgets the 5th position for the non-7 digit (counting only 4 positions).</li>
  <li><strong>Q6:</strong> How many 7-bit strings start with <code>1</code> OR end with <code>00</code>?<br>
    A. 96 &nbsp;|&nbsp; B. 88 &nbsp;|&nbsp; C. 80 &nbsp;|&nbsp; D. 48<br>
    <strong>Answer: C (80).</strong> <code>|A| = 2<sup>6</sup> = 64</code>, <code>|B| = 2<sup>5</sup> = 32</code>, <code>|A ∩ B| = 2<sup>4</sup> = 16</code> ⇒ <code>64 + 32 − 16 = 80</code>. <em>Why distractors fail:</em> A (<code>96 = 64 + 32</code>) forgets to subtract the overlap; B (<code>88</code>) subtracts <code>2<sup>3</sup> = 8</code> by miscounting free bits in <code>1 _ _ _ _ 0 0</code>; D (<code>48 = 64 − 16</code>) computes <code>|A − B|</code> instead of <code>|A ∪ B|</code>.</li>
</ol>

<pre><code class="language-python">import itertools
import math

X = ['empty', '{empty}', '{a,b}', 'c']
Y = ['1', '{2}', '3']
q1_inj = [f for f in itertools.product(X, repeat=len(Y)) if len(set(f)) == len(Y)]
print(f"Q1: |X|={len(X)}, |Y|={len(Y)} -&gt; one-to-one Y-&gt;X = {len(q1_inj)} (Answer: B)")

q2_inj = [f for f in itertools.product(range(4), repeat=6) if len(set(f)) == 6]
print(f"Q2: 6 elements -&gt; 4 elements one-to-one = {len(q2_inj)} (Answer: A)")

q3_list = [x for x in range(1, 241) if x % 6 == 0 or x % 8 == 0]
print(f"Q3: &lt;=240 divisible by 6 or 8 = {len(q3_list)} [lcm(6,8)={math.lcm(6,8)}] (Answer: C)")

q4_list = [x for x in range(100, 1000) if not (x % 5 == 0 and x % 9 == 0)]
q4_neither = [x for x in range(100, 1000) if (x % 5 != 0 and x % 9 != 0)]
print(f"Q4: [100,999] NOT divisible by both 5 and 9 = {len(q4_list)} [trap 'neither'={len(q4_neither)}] (Answer: D)")

q5_list = [s for s in itertools.product('0123456789', repeat=5) if s.count('7') == 4]
print(f"Q5: 5-digit strings with exactly four 7s = {len(q5_list)} (Answer: B)")

q6_list = [s for s in (''.join(t) for t in itertools.product('01', repeat=7)) if s.startswith('1') or s.endswith('00')]
print(f"Q6: 7-bit strings start '1' or end '00' = {len(q6_list)} (Answer: C)")</code></pre>
<div class="out">Q1: |X|=4, |Y|=3 -&gt; one-to-one Y-&gt;X = 24 (Answer: B)
Q2: 6 elements -&gt; 4 elements one-to-one = 0 (Answer: A)
Q3: &lt;=240 divisible by 6 or 8 = 60 [lcm(6,8)=24] (Answer: C)
Q4: [100,999] NOT divisible by both 5 and 9 = 880 [trap 'neither'=640] (Answer: D)
Q5: 5-digit strings with exactly four 7s = 45 (Answer: B)
Q6: 7-bit strings start '1' or end '00' = 80 (Answer: C)</div>

<div class="callout ok"><strong>30-second exam self-check:</strong> (1) <strong>Small-<code>n</code> sanity test:</strong> unsure about <code>2<sup>n−1</sup> + 2<sup>n−2</sup> − 2<sup>n−3</sup></code>? Plug in <code>n = 3</code> (only 8 bit strings: <code>000, 100, 101, 110, 111</code> → 5 strings; formula <code>4 + 2 − 1 = 5</code> ✓). (2) <strong>Bounds check:</strong> <code>|A ∪ B|</code> MUST satisfy <code>max(|A|, |B|) ≤ |A ∪ B| ≤ |A| + |B|</code> and NEVER exceed <code>|U|</code>. (3) <strong>Function check:</strong> if domain &gt; codomain, one-to-one count is ALWAYS <code>0</code>.</div>

<h3>How companies use this in production</h3>
<ul>
  <li><strong>Password security, OTPs &amp; the attacker's perspective (Brute-Force):</strong> Every authentication system relies on the Product Rule to size its <strong>keyspace</strong>. Consider a login / password-reset flow on <code>cuongthai.com</code> (hypothetical numbers for illustration): a 6-digit email OTP has only <code>10<sup>6</sup> = 1,000,000</code> possible codes. Without rate limiting, an attacker sending automated requests can exhaust all 1 million codes — or crack a weak 8-lowercase-letter password hash (<code>26<sup>8</sup> ≈ 2.09 · 10<sup>11</sup></code>) offline on modern GPUs! That is why production Node.js / Express and Spring Boot backends combine <strong>three defenses</strong>: (1) long random tokens (e.g., 32 bytes = <code>2<sup>256</sup></code> via <code>crypto.randomBytes(32)</code>), (2) strict rate limiting &amp; short OTP expiry (e.g., 5 attempts / 5 minutes), and (3) slow password-hashing algorithms (Argon2id / bcrypt). To dive deep into keyspace, entropy, and attacker models, see <a href="/courses/applied-cryptography/learn?lessonSlug=crypto-1-4-do-an-toan">Applied Cryptography · Lesson 1.4</a>.</li>
  <li><strong>Designing URL shorteners &amp; Order/Voucher IDs (Base62):</strong> When you design a short link like <code>cuongthai.com/s/a9K3xZ</code> using Base62 (<code>a–z, A–Z, 0–9</code> = 62 symbols), the Product Rule tells you immediately how many unique links fit: 6 characters give <code>62<sup>6</sup> = 56,800,235,584</code> (~56.8 billion links), and adding just 1 more character multiplies capacity by 62 to <code>62<sup>7</sup> = 3,521,614,606,208</code> (~3.52 trillion links)!</li>
  <li><strong>QA Test Matrix &amp; Combinatorial Explosion:</strong> Testing a web feature across 4 browsers × 3 operating systems × 4 user roles × 2 themes × 3 payment states produces <code>4 · 3 · 4 · 2 · 3 = 288</code> combinations by the Product Rule — explaining why QA teams cannot exhaustively test every combination manually and use automated CI suites or pairwise testing instead.</li>
  <li><strong>Where these counting rules reappear next in your curriculum:</strong> In <a href="/academy/courses/statistics-and-probability">MAS291 (Statistics &amp; Probability)</a>, classical probability is literally <code>P(E) = |E| / |S|</code> — every counting rule in this lesson computes both the numerator and denominator! In <a href="/academy/courses/data-structures-and-algorithms">CSD201</a> and <a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-1-mau">Coding Interview Prep · Lesson 8.1 (Backtracking)</a>, backtracking algorithms literally walk a <strong>tree diagram</strong> in code and prune invalid branches early.</li>
</ul>

<div class="note-ct"><strong>cuongthai.com note (hypothetical numbers):</strong> Suppose a voucher generator for <code>cuongthai.com</code> creates 8-character uppercase alphanumeric codes excluding confusing characters <code>0, O, 1, I</code> (so <code>36 − 4 = 32</code> clean symbols per slot). By the Product Rule, the code space is <code>32<sup>8</sup> = 2<sup>40</sup> = 1,099,511,627,776</code> (~1.1 trillion codes). Even if 10,000 vouchers are active at once, an attacker guessing a random code has less than a 1-in-100-million chance per request — and rate limiting shuts down brute-force completely.</div>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"How many characters do we need for a Base62 URL shortener to handle 100 billion unique URLs?"</strong><br>
    <em>Short answer:</em> By the Product Rule, <code>k</code> characters of Base62 yield <code>62<sup>k</sup></code> IDs. Since <code>62<sup>6</sup> ≈ 5.68 · 10<sup>10</sup> &lt; 10<sup>11</sup></code> while <code>62<sup>7</sup> ≈ 3.52 · 10<sup>12</sup> &gt; 10<sup>11</sup></code>, we need at least <strong>7 characters</strong>.</li>
  <li><strong>"I have two nested loops: <code>for (i = 0; i &lt; n; i++) for (j = i + 1; j &lt; n; j++)</code>. How many pairs does it inspect, and how does it relate to counting?"</strong><br>
    <em>Short answer:</em> Exactly <strong><code>n(n − 1) / 2</code></strong> pairs — you can derive it either by summing <code>(n − 1) + (n − 2) + … + 1</code> (Sum Rule) or by taking all <code>n<sup>2</sup></code> ordered pairs, removing the <code>n</code> diagonal pairs <code>i = j</code> (Subtraction Rule), and dividing by <code>2</code> because each unordered pair <code>{i, j}</code> appears twice (Division Rule). That is <code>Θ(n<sup>2</sup>)</code> time.</li>
  <li><strong>"How do you count integers in <code>[1, N]</code> divisible by <code>a</code> or <code>b</code> in <code>O(1)</code> time without a loop?"</strong><br>
    <em>Short answer:</em> Use Inclusion–Exclusion: <code>N // a + N // b - N // lcm(a, b)</code>, taking care to compute <code>lcm(a, b) = (a // gcd(a, b)) * b</code> rather than <code>a * b</code> so we neither miss shared factors nor overflow!</li>
</ol>

<h3>★ Going further (beyond syllabus — not tested in FLM 5.1)</h3>
<p><em>Note: The two ideas below extend beyond Rosen 6.1 and are NOT tested in FLM 5.1 (PT1), though they deepen your intuition for advanced combinatorics and competitive programming.</em></p>
<ul>
  <li><strong>Inclusion–Exclusion for 3 sets:</strong> What if you need <code>|A ∪ B ∪ C|</code>? Subtracting all three pairwise overlaps removes the triple overlap <code>A ∩ B ∩ C</code> one time too many, so you add it back: <code>|A ∪ B ∪ C| = |A| + |B| + |C| − |A ∩ B| − |A ∩ C| − |B ∩ C| + |A ∩ B ∩ C|</code>. For example, integers in <code>[1, 100]</code> divisible by 2, 3, OR 5: <code>50 + 33 + 20 − 16 − 10 − 6 + 3 = 74</code>!</li>
  <li><strong>Beyond the Division Rule &amp; Pigeonhole:</strong> When rotational symmetries do NOT all have the same group size (like coloring a 4-bead bracelet with 2 colors), combinatorics uses <strong>Burnside's Lemma</strong> (averaging the number of colorings fixed by each symmetry). Also, Rosen Section 6.2 introduces the <strong>Pigeonhole Principle</strong> ("if <code>k + 1</code> pigeons fly into <code>k</code> holes, at least one hole holds ≥ 2 pigeons") — which is why no one-to-one function can exist when <code>m &gt; n</code>!</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Internal ID plates (Product Rule):</strong> A campus shuttle ID consists of 2 <em>distinct</em> uppercase letters (<code>A–Z</code>) followed by 3 decimal digits (<code>0–9</code>, repetition allowed). Compute the total number of IDs by hand first, then verify in Python.</li>
  <li><strong>Bit strings with overlap (Subtraction Rule):</strong> Compute by hand how many 6-bit strings start with <code>01</code> OR end with <code>10</code>. Write a 5-line Python script using <code>itertools.product('01', repeat=6)</code> to brute-force verify your count.</li>
  <li><strong>SWP391 roundtable (Division Rule):</strong> Six teammates sit around a circular table (only relative neighbor order matters). Compute the number of distinct seatings by hand, then confirm by grouping all <code>6! = 720</code> permutations in Python.</li>
  <li><strong>Mixed code loops (Sum + Product):</strong> Count by hand the total executions of <code>x += 1</code> if a program runs an independent nested loop <code>for i in 1..5: for j in 1..4: x += 1</code> followed sequentially by a dependent loop <code>for p in 1..6: for q in p..6: x += 1</code>. Run the loops in Python to check.</li>
</ol>
<p><strong>Done when:</strong> Your hand calculations AND your Python script both output the exact targets: Task 1 = <strong><code>650,000</code></strong>, Task 2 = <strong><code>28</code></strong>, Task 3 = <strong><code>120</code></strong>, Task 4 = <strong><code>41</code></strong>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Product Rule</span><span class="v">If a task has <code>k</code> sequential steps with <code>n<sub>1</sub>, …, n<sub>k</sub></code> independent counts, total ways = <code>n<sub>1</sub> · … · n<sub>k</sub></code>.</span></div>
  <div class="kv"><span class="k">Sum Rule</span><span class="v">If a task can be done in <code>k</code> pairwise disjoint ways with counts <code>n<sub>1</sub>, …, n<sub>k</sub></code>, total ways = <code>n<sub>1</sub> + … + n<sub>k</sub></code>.</span></div>
  <div class="kv"><span class="k">Subtraction Rule (Inclusion–Exclusion)</span><span class="v">For two possibly overlapping sets, <code>|A ∪ B| = |A| + |B| − |A ∩ B|</code>, removing double-counted elements.</span></div>
  <div class="kv"><span class="k">Complementary Counting</span><span class="v">Counting desired items indirectly via <code>|Ā| = |U| − |A|</code> — ideal for "at least one" or "not both".</span></div>
  <div class="kv"><span class="k">Division Rule</span><span class="v">If a procedure gives <code>n</code> results and EVERY real outcome is counted exactly <code>d</code> times, total outcomes = <code>n / d</code>.</span></div>
  <div class="kv"><span class="k">Tree Diagram</span><span class="v">A branching root-to-leaf visualization used when later choice counts depend on earlier choices or stop early; total = number of leaves.</span></div>
  <div class="kv"><span class="k">Double Counting (Overcounting)</span><span class="v">Accidentally counting the same outcome more than once — typically caused by applying the Sum Rule to overlapping cases.</span></div>
  <div class="kv"><span class="k">One-to-One Function Count</span><span class="v">From an <code>m</code>-element domain to an <code>n</code>-element codomain: <code>n(n − 1)…(n − m + 1)</code> if <code>m ≤ n</code>, and <code>0</code> if <code>m &gt; n</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Product Rule ("AND" in sequence):</strong> Multiply <code>n<sub>1</sub> · n<sub>2</sub> · … · n<sub>k</sub></code> when every step must occur and each step's choice count does not depend on earlier picks (license plates, <code>2<sup>n</sup></code> bit strings, <code>n<sup>m</sup></code> functions, <code>n(n−1)…(n−m+1)</code> one-to-one functions).</li>
  <li><strong>Sum Rule ("OR" with zero overlap):</strong> Add <code>n<sub>1</sub> + n<sub>2</sub> + … + n<sub>k</sub></code> ONLY when the cases are pairwise disjoint (<code>A<sub>i</sub> ∩ A<sub>j</sub> = ∅</code>); combine with the Product Rule by splitting complex problems into disjoint cases.</li>
  <li><strong>Subtraction Rule &amp; Complement:</strong> When cases overlap, subtract the intersection once (<code>|A ∪ B| = |A| + |B| − |A ∩ B|</code>); always use <code>lcm(a, b)</code> for divisibility intersections and <code>|U| − |bad|</code> for "at least one" or "not divisible by both".</li>
  <li><strong>Division Rule:</strong> Divide <code>n / d</code> ONLY when every single real configuration is counted the exact same number of times <code>d</code> (e.g., <code>n! / n = (n − 1)!</code> circular table seatings).</li>
  <li><strong>Tree Diagrams &amp; Loops:</strong> Draw a tree diagram whenever branch counts depend on earlier choices or terminate early; map independent nested loops to multiplication, sequential loops to addition, and triangular loops <code>1 ≤ i ≤ j ≤ n</code> to <code>n(n + 1)/2</code>.</li>
  <li><strong>Exam Readiness (PT1 &amp; FE):</strong> Always deduplicate tricky sets before counting functions, watch <code>[L, R]</code> off-by-one errors (<code>R − L + 1</code>), and verify formulas with Python's <code>itertools</code> on small inputs!</li>
</ul>

<a class="link-card" href="https://docs.python.org/3/library/itertools.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Python Standard Library — itertools</span><span class="lc-sub">Official reference for product(), permutations(), and combinations() — the exact tools used to brute-force verify counting answers.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/math.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧮</span>
  <span class="lc-body"><span class="lc-title">Python Standard Library — math (factorial, lcm, perm, comb)</span><span class="lc-sub">Official documentation for integer math functions including math.lcm() and math.factorial() used in divisibility and circular seating formulas.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Free MIT lecture notes and problem sets covering the Product, Sum, Division, and Inclusion–Exclusion rules in depth.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101&amp;kind=PT">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Practice MAD101 Progress Test 1 (PT1) in the Exam Room</span><span class="lc-sub">Drill timed 15-question PT1 sets covering Logic, Sets/Functions, and Basic Counting Principles (FLM 5.1).</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">MAD101 · Chương 6 · Bài 6.2 · Rosen 6.1 · FLM 5.1 (Buổi 15–16 · Thi PT1)</span>
<h2>Nguyên lý đếm cơ bản: quy tắc nhân, cộng, trừ, chia và sơ đồ cây</h2>
<p class="lead">Mỗi lần bạn ước lượng xem kẻ tấn công phải thử bao nhiêu mật khẩu, có bao nhiêu hàm số giữa hai tập hữu hạn, hay một vòng lặp <code>for</code> lồng nhau chạy chính xác bao nhiêu lượt, bạn đang làm bài toán <strong>đếm tổ hợp (combinatorics / counting)</strong>. Bài học này đi từ con số 0 tới mức chắc tay thi PT1 và FE theo <strong>giáo trình Kenneth Rosen mục 6.1</strong> (<em>The Basics of Counting</em> — ứng với <strong>FLM mục 5.1, Buổi 15–16, CLO6</strong>, đi sâu hơn rất nhiều so với bản tóm tắt nhanh ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-6-1-dem-to-hop">Bài 6.1</a>). Bạn sẽ nắm vững cả năm công cụ gốc — <strong>quy tắc nhân (Product Rule)</strong>, <strong>quy tắc cộng (Sum Rule)</strong>, <strong>quy tắc trừ / bao hàm–loại trừ (Subtraction Rule / Inclusion–Exclusion)</strong>, <strong>quy tắc chia (Division Rule)</strong> và <strong>sơ đồ cây (Tree Diagram)</strong> — biết cách diệt tận gốc bẫy đếm trùng và dùng Python liệt kê vét cạn để kiểm lại mọi đáp số.</p>

<div class="callout warn"><strong>Lưu ý lịch học FPTU cực kỳ quan trọng — ĐÂY LÀ PHẦN THI PT1!</strong> Tuy trên web bài này xếp ở Chương 6, nhưng trong syllabus chính thức của FPTU (FLM sylID 13144), mục <strong>FLM 5.1 (Basic Counting Principles)</strong> được dạy ở <strong>Buổi 15–16</strong> — ngay sau Chương 2 (Tập hợp, Hàm &amp; Dãy) — và <strong>THI NGAY TRONG PROGRESS TEST 1 (Buổi 18)</strong> cùng Logic (Chương 1) và Tập hợp–Hàm–Dãy (Chương 2), rồi thi lại trong Final Exam! Vì vậy hãy học kỹ bài này <em>trước</em> khi bước vào PT1, ngay sau <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-5-ham">Bài 2.5 (Hàm)</a> và <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-6-day-va-tong">Bài 2.6 (Dãy và tổng)</a>. Phần hoán vị và tổ hợp (<code>P(n, r)</code>, <code>C(n, r)</code>) sẽ học tiếp ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-3-hoan-vi-to-hop">Bài 6.3</a>.</div>

<h3>1. Quy tắc nhân — đếm các bước nối tiếp nhau</h3>
<p>Tưởng tượng giờ nghỉ trưa bạn xuống căn-tin FPTU gọi cơm. Bạn chọn <strong>1 món chính</strong> trong 4 món (cơm tấm, phở, bún bò, mì xào) <strong>VÀ</strong> chọn <strong>1 đồ uống</strong> trong 3 món (trà đá, cà phê sữa, nước cam). Bạn ghép được bao nhiêu combo bữa trưa khác nhau? Với <em>mỗi</em> món chính trong 4 món, bạn đều ghép được với <em>cả</em> 3 đồ uống, tạo thành một lưới 4 hàng × 3 cột gồm <code>4 · 3 = 12</code> combo. Hình ảnh cái lưới đó chính là trực giác của <strong>quy tắc nhân (Product Rule)</strong>.</p>

<div class="formula"><span class="lbl">Quy tắc nhân — Product Rule (Rosen 6.1)</span><strong>Dạng 2 bước:</strong> Nếu một quy trình gồm 2 bước nối tiếp nhau, bước 1 có <code>n<sub>1</sub></code> cách làm và với <em>mỗi</em> cách làm bước 1 đều có đúng <code>n<sub>2</sub></code> cách làm bước 2, thì tổng số cách hoàn thành quy trình là <strong><code>n<sub>1</sub> · n<sub>2</sub></code></strong>.<br><strong>Dạng mở rộng (<code>k</code> bước):</strong> Nếu quy trình gồm <code>k</code> bước nối tiếp với số cách lần lượt là <code>n<sub>1</sub>, n<sub>2</sub>, …, n<sub>k</sub></code> (trong đó <em>số lượng</em> lựa chọn <code>n<sub>i</sub></code> không phụ thuộc vào việc bước trước đã chọn cụ thể phương án nào), thì tổng số cách là <strong><code>n<sub>1</sub> · n<sub>2</sub> · … · n<sub>k</sub></code></strong>.<br><strong>Dạng tập hợp (tích Descartes):</strong> Với các tập hữu hạn <code>A<sub>1</sub>, A<sub>2</sub>, …, A<sub>k</sub></code>,<br><strong><code>|A<sub>1</sub> × A<sub>2</sub> × … × A<sub>k</sub>| = |A<sub>1</sub>| · |A<sub>2</sub>| · … · |A<sub>k</sub>|</code></strong></div>

<div class="kv-grid">
  <div class="kv"><span class="k"><code>n<sub>1</sub>, n<sub>2</sub>, …, n<sub>k</sub></code> (đọc: <em>"nờ một, nờ hai, …, nờ ca"</em>)</span><span class="v">Số lượng lựa chọn hợp lệ ở bước 1, bước 2, …, bước <code>k</code>. Điều kiện áp dụng: <em>số lượng</em> <code>n<sub>i</sub></code> phải giữ nguyên bất kể bước trước chọn phương án nào (dù <em>tập</em> phương án còn lại có bớt đi 1 khi cấm lặp).</span></div>
  <div class="kv"><span class="k"><code>|A|</code> (lực lượng / cardinality)</span><span class="v">Đọc thành lời: <em>"lực lượng của tập A"</em> — số phần tử <strong>phân biệt</strong> nằm trong tập <code>A</code> (<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-3-tap-hop-di-sau">Bài 2.3</a>).</span></div>
  <div class="kv"><span class="k"><code>A<sub>1</sub> × A<sub>2</sub></code> (tích Descartes / Cartesian product)</span><span class="v">Đọc thành lời: <em>"A một nhân Descartes A hai"</em> — tập mọi cặp có thứ tự <code>(a<sub>1</sub>, a<sub>2</sub>)</code> với <code>a<sub>1</sub> ∈ A<sub>1</sub></code> và <code>a<sub>2</sub> ∈ A<sub>2</sub></code>.</span></div>
  <div class="kv"><span class="k"><code>n<sup>m</sup></code> (luỹ thừa)</span><span class="v">Đọc thành lời: <em>"nờ mũ em-mờ"</em> — nhân <code>n</code> với chính nó <code>m</code> lần: <code>n · n · … · n</code> (<code>m</code> thừa số).</span></div>
</div>

<p><strong>Khi nào được dùng quy tắc nhân?</strong> Hãy tưởng tượng bạn phải điền <code>k</code> ô trống từ trái sang phải. Hễ bạn BẮT BUỘC điền <strong>ô 1 VÀ ô 2 VÀ … VÀ ô k</strong>, và <em>số cách</em> điền mỗi ô không đổi dù ô trước điền cái gì, bạn cứ <strong>NHÂN</strong> lại. Dưới đây là <strong>5 ứng dụng kinh điển của Rosen 6.1</strong> xuất hiện liên tục trong đề PT1 và FE:</p>

<ul>
  <li><strong>1) Biển số xe (license plates) &amp; mã định danh:</strong> Giả sử một biển số gửi xe giả định gồm 3 chữ cái tiếng Anh in hoa (26 chữ: <code>A–Z</code>) nối tiếp bởi 3 chữ số thập phân (10 chữ số: <code>0–9</code>).
    <ul>
      <li><em>Cho phép lặp (with repetition):</em> <code>26 · 26 · 26 · 10 · 10 · 10 = 26<sup>3</sup> · 10<sup>3</sup> = 17,576,000</code> biển số.</li>
      <li><em>Không lặp (without repetition — các chữ cái đôi một khác nhau, các chữ số đôi một khác nhau):</em> Ô chữ 1 có 26 cách, ô chữ 2 còn 25 cách, ô chữ 3 còn 24 cách; ba ô số có 10, 9, 8 cách ⇒ <code>26 · 25 · 24 · 10 · 9 · 8 = 11,232,000</code> biển số. Để ý: dù tập chữ cái còn lại ở ô 2 phụ thuộc vào chữ cái vừa chọn ở ô 1, nhưng <em>số lượng</em> chữ còn lại luôn đúng bằng 25 — nên quy tắc nhân vẫn áp dụng hoàn hảo!</li>
    </ul>
  </li>
  <li><strong>2) Chuỗi bit (bit strings) độ dài <code>n</code> &amp; Tập luỹ thừa (power set):</strong> Một chuỗi bit độ dài <code>n</code> gồm <code>n</code> vị trí, mỗi vị trí điền <code>0</code> hoặc <code>1</code> (2 cách). Theo quy tắc nhân, có <strong><code>2 · 2 · … · 2 = 2<sup>n</sup></code></strong> chuỗi bit độ dài <code>n</code>. Ví dụ: 1 byte (8 bit) biểu diễn được <code>2<sup>8</sup> = 256</code> giá trị, còn địa chỉ IPv4 32-bit có không gian <code>2<sup>32</sup> = 4,294,967,296</code> địa chỉ! Nối lại với <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-3-tap-hop-di-sau">Bài 2.3</a>: mỗi tập con của tập <code>n</code> phần tử ứng 1-1 với một chuỗi bit độ dài <code>n</code> (bit 1 = có mặt, bit 0 = không có mặt), đó chính là LÝ DO lực lượng tập luỹ thừa luôn là <code>|P(S)| = 2<sup>n</sup></code>!</li>
  <li><strong>3) Mật khẩu (passwords) &amp; mã PIN:</strong> Mã PIN ATM 4 chữ số (<code>0000</code> tới <code>9999</code>) có <code>10<sup>4</sup> = 10,000</code> khả năng. Mật khẩu 8 ký tự toàn chữ thường (26 chữ) có <code>26<sup>8</sup> = 208,827,064,576</code> khả năng.</li>
  <li><strong>4) Tổng số hàm (functions) từ tập <code>m</code> phần tử vào tập <code>n</code> phần tử (Rosen 6.1 Example 10):</strong> Cho tập nguồn <code>|A| = m</code> (miền xác định — domain) và tập đích <code>|B| = n</code> (đối miền — codomain). Để dựng một hàm <code>f : A → B</code> (<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-5-ham">Bài 2.5</a>), ta phải chọn ảnh trong <code>B</code> cho <em>từng</em> phần tử <code>a<sub>1</sub>, a<sub>2</sub>, …, a<sub>m</sub></code> của <code>A</code>:
    <ul>
      <li><code>a<sub>1</sub></code> có <code>n</code> cách chọn ảnh trong <code>B</code>; <code>a<sub>2</sub></code> cũng có <code>n</code> cách (hàm thường được phép có hai đầu vào chung một đầu ra!); …; <code>a<sub>m</sub></code> có <code>n</code> cách.</li>
      <li>Tổng số hàm <code>A → B</code> = <code>n · n · … · n</code> (<code>m</code> lần) = <strong><code>n<sup>m</sup> = |B|<sup>|A|</sup></code></strong>.</li>
    </ul>
  </li>
  <li><strong>5) Số đơn ánh (one-to-one / injective functions) từ tập <code>m</code> phần tử vào tập <code>n</code> phần tử (Rosen 6.1 Example 11):</strong> Đơn ánh cấm hai đầu vào khác nhau cùng bắn vào một đầu ra!
    <ul>
      <li>Nếu <code>m &gt; n</code> (nhiều đầu vào hơn đầu ra): KHÔNG THỂ nào cấp cho mỗi đầu vào một đầu ra riêng ⇒ số đơn ánh bằng <strong><code>0</code></strong> ngay lập tức!</li>
      <li>Nếu <code>m ≤ n</code>: <code>a<sub>1</sub></code> có <code>n</code> cách chọn ảnh; <code>a<sub>2</sub></code> phải né ảnh của <code>a<sub>1</sub></code> nên còn <code>n − 1</code> cách; <code>a<sub>3</sub></code> còn <code>n − 2</code> cách; …; phần tử thứ <code>m</code> là <code>a<sub>m</sub></code> còn <code>n − m + 1</code> cách.</li>
      <li>Tổng số đơn ánh <code>A → B</code> = <strong><code>n(n − 1)(n − 2) … (n − m + 1)</code></strong>. (Đọc kỹ đề: công thức này chỉ dùng cho <em>đơn ánh / one-to-one</em>, KHÔNG dùng cho <em>toàn ánh / onto</em>!)</li>
    </ul>
  </li>
</ul>

<div class="formula"><span class="lbl">Đếm số hàm từ A vào B (|A| = m, |B| = n · Rosen 6.1)</span><strong>Mọi hàm <code>f : A → B</code>:</strong> &nbsp; <code>n<sup>m</sup> = |đối miền|<sup>|miền xác định|</sup></code><br><strong>Số đơn ánh (one-to-one) <code>f : A → B</code>:</strong><br>&nbsp; • Khi <code>m ≤ n</code>: &nbsp; <code>n · (n − 1) · (n − 2) · … · (n − m + 1)</code> &nbsp; (tích <code>m</code> thừa số giảm dần bắt đầu từ <code>n</code>)<br>&nbsp; • Khi <code>m &gt; n</code>: &nbsp; <strong><code>0</code></strong> &nbsp; (không đủ chỗ trong tập đích để chia riêng cho mọi đầu vào!)</div>

<p><strong>"Nếu… thì sao?" — Lật ngược chiều mũi tên từ <code>A → B</code> sang <code>B → A</code>, và còn hàm toàn ánh (onto) thì sao?</strong> Giả sử <code>|A| = 3</code> và <code>|B| = 5</code>. Đi theo chiều <code>A → B</code>, ta có <code>5<sup>3</sup> = 125</code> hàm và <code>5 · 4 · 3 = 60</code> đơn ánh. Nếu đề đổi chiều thành <strong>từ <code>B</code> vào <code>A</code></strong> thì sao? Lúc này miền xác định có 5 phần tử, đối miền có 3 phần tử: tổng số hàm vọt lên <code>3<sup>5</sup> = 243</code>, còn số đơn ánh tụt thẳng về <strong><code>0</code></strong> (vì <code>5 &gt; 3</code>)! Luôn đọc thật kỹ đề hỏi <em>"from … to …" (từ tập nào vào tập nào)</em> trước khi đặt bút tính.</p>
<p><strong>Cảnh báo nhầm giữa <em>đơn ánh (one-to-one)</em> và <em>toàn ánh (onto)</em>:</strong> Số hàm <strong>toàn ánh</strong> KHÔNG đếm bằng <code>n<sup>m</sup></code> hay <code>n(n − 1)…(n − m + 1)</code> — công thức tổng quát dùng bao hàm–loại trừ nhiều tập và nằm ngoài phạm vi bài này (ví dụ với <code>m = 3, n = 2</code>, có <code>2<sup>3</sup> − 2 = 6</code> hàm toàn ánh trong tổng số 8 hàm vì chỉ trừ đi 2 hàm hằng bỏ sót một đầu ra). Khi làm đề FE, hãy đọc thật kỹ chữ <strong>"one-to-one"</strong> (đơn ánh) chứ đừng nhầm sang <strong>"onto"</strong> (toàn ánh)!</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Hai cú lừa kinh điển của đề FE MAD101 ở câu đếm hàm!</strong><br>
1) <strong>Viết ngược cơ số và số mũ:</strong> Rất nhiều bạn nhầm <code>n<sup>m</sup></code> thành <code>m<sup>n</sup></code>. Hãy nhớ câu thần chú: <strong><code>Đích<sup>Nguồn</sup></code></strong> (mỗi phần tử nguồn có <code>|Đích|</code> mũi tên để chọn).<br>
2) <strong>Bẫy phần tử viết lặp trong tập hợp:</strong> Đề thi thật MAD101 cực kỳ hay cho tập kiểu <code>Y = {y, {z, z}, y}</code> và <code>X = {∅, {∅}, {a, b}, {b, a}}</code>! Nhớ lại <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-3-tap-hop-di-sau">Bài 2.3</a>: tập hợp không tính phần tử lặp và không phân biệt thứ tự, nên <code>{z, z} = {z}</code>, <code>{a, b} = {b, a}</code>, còn <code>∅ ≠ {∅}</code>! Phải rút gọn hai tập TRƯỚC để ra đúng lực lượng thật rồi mới nhân.</p></div>

<h3>2. Quy tắc cộng và cách kết hợp với quy tắc nhân</h3>
<p>Giả sử phòng đào tạo FPTU cho bạn chọn <strong>ĐÚNG MỘT</strong> môn tự chọn từ danh sách 12 môn chuyên ngành SE <strong>HOẶC</strong> danh sách 8 môn AI, và không có môn nào nằm ở cả hai danh sách. Bạn KHÔNG học cả hai môn cùng lúc — bạn chỉ chọn <em>một</em> môn từ hai rổ tách rời nhau. Bạn có bao nhiêu cách chọn? Rất tự nhiên: <code>12 + 8 = 20</code> cách. Đó chính là <strong>quy tắc cộng (Sum Rule)</strong>.</p>

<div class="formula"><span class="lbl">Quy tắc cộng — Sum Rule (Rosen 6.1)</span><strong>Dạng 2 phương án:</strong> Nếu một công việc có thể làm theo <code>n<sub>1</sub></code> cách HOẶC theo <code>n<sub>2</sub></code> cách, sao cho <strong>không có cách nào thuộc nhóm 1 trùng với cách nào thuộc nhóm 2</strong> (hai nhóm rời nhau — disjoint / mutually exclusive), thì tổng số cách làm là <strong><code>n<sub>1</sub> + n<sub>2</sub></code></strong>.<br><strong>Dạng mở rộng (<code>k</code> tập đôi một rời nhau):</strong> Nếu <code>A<sub>1</sub>, A<sub>2</sub>, …, A<sub>k</sub></code> là các tập hữu hạn thoả <code>A<sub>i</sub> ∩ A<sub>j</sub> = ∅</code> với mọi <code>i ≠ j</code>, thì:<br><strong><code>|A<sub>1</sub> ∪ A<sub>2</sub> ∪ … ∪ A<sub>k</sub>| = |A<sub>1</sub>| + |A<sub>2</sub>| + … + |A<sub>k</sub>|</code></strong></div>

<p><strong>Điều kiện áp dụng (BẮT BUỘC KIỂM!):</strong> Bạn chỉ được dùng quy tắc cộng thuần khi <strong>các trường hợp KHÔNG GIAO NHAU</strong> (<code>A<sub>i</sub> ∩ A<sub>j</sub> = ∅</code>). Chỉ cần có đúng 1 kết quả xuất hiện ở cả hai trường hợp, phép cộng <code>|A| + |B|</code> sẽ đếm nó HAI LẦN — lúc đó bắt buộc chuyển sang Quy tắc trừ ở Mục 3!</p>

<p><strong>Kết hợp Quy tắc cộng và Quy tắc nhân (Rosen 6.1 Example 14 — Mật khẩu độ dài linh hoạt):</strong> Hầu hết bài đếm thực tế đều làm theo 2 tầng: tầng ngoài <strong>chia trường hợp rời nhau (Quy tắc cộng)</strong>, bên trong từng trường hợp <strong>đếm từng bước (Quy tắc nhân)</strong>. Ví dụ kinh điển của Rosen: mật khẩu hệ thống phải dài <strong>6, 7 hoặc 8 ký tự</strong>, mỗi ký tự là chữ cái in hoa (26 chữ) hoặc chữ số (10 số) — tổng <code>36</code> ký tự — và bắt buộc chứa <strong>ít nhất một chữ số (at least one digit)</strong>:</p>
<ul>
  <li><strong>Bước 1 — Chia 3 trường hợp rời nhau theo độ dài (Quy tắc cộng):</strong> Một mật khẩu không thể vừa dài 6 vừa dài 7 ký tự, nên <code>P = P<sub>6</sub> + P<sub>7</sub> + P<sub>8</sub></code>.</li>
  <li><strong>Bước 2 — Đếm từng độ dài bằng Quy tắc nhân + phần bù (Mục 3):</strong> Với độ dài <code>k</code>, tổng số chuỗi là <code>36<sup>k</sup></code>, số chuỗi KHÔNG có chữ số nào (toàn chữ cái) là <code>26<sup>k</sup></code>, vậy <code>P<sub>k</sub> = 36<sup>k</sup> − 26<sup>k</sup></code>:
    <ul>
      <li><code>P<sub>6</sub> = 36<sup>6</sup> − 26<sup>6</sup> = 1,867,866,560</code></li>
      <li><code>P<sub>7</sub> = 36<sup>7</sup> − 26<sup>7</sup> = 70,332,353,920</code></li>
      <li><code>P<sub>8</sub> = 36<sup>8</sup> − 26<sup>8</sup> = 2,612,282,842,880</code></li>
    </ul>
  </li>
  <li><strong>Bước 3 — Cộng 3 trường hợp rời nhau:</strong> <code>P = P<sub>6</sub> + P<sub>7</sub> + P<sub>8</sub> = 2,684,483,063,360</code> mật khẩu hợp lệ!</li>
</ul>

<p><strong>Một dạng đề thi rất hay gặp — "chuỗi 4 chữ số thập phân có ĐÚNG ba chữ số 9":</strong> Ta chia 4 trường hợp rời nhau theo <em>vị trí</em> đặt chữ số khác 9: <code>_999</code>, <code>9_99</code>, <code>99_9</code>, hoặc <code>999_</code>. Bốn trường hợp này hoàn toàn không giao nhau (chữ số khác 9 chỉ đứng được ở đúng 1 ô). Ở mỗi trường hợp, ô trống điền được <code>9</code> chữ số trong <code>{0, 1, 2, 3, 4, 5, 6, 7, 8}</code> (KHÔNG điền <code>9</code> vì sẽ thành bốn chữ số 9!). Theo Quy tắc cộng: <code>9 + 9 + 9 + 9 = 36</code> (hoặc nhìn theo Quy tắc nhân: <code>4 vị trí × 9 cách điền = 36</code>). Hai cách nhìn cho cùng một đáp số!</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Câu hỏi 1</span><span class="lz-t">Các bước nối tiếp ("VÀ")?</span><span class="lz-d">Phải làm bước 1 VÀ bước 2 … với số cách ở từng bước cố định ⇒ <strong>Quy tắc nhân</strong> (<code>n<sub>1</sub> · n<sub>2</sub> · …</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Câu hỏi 2</span><span class="lz-t">Chọn phương án ("HOẶC") — Rời nhau?</span><span class="lz-d">Trường hợp 1 HOẶC trường hợp 2 KHÔNG chồng chéo (<code>A ∩ B = ∅</code>) ⇒ <strong>Quy tắc cộng</strong> (<code>|A| + |B|</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Câu hỏi 3</span><span class="lz-t">"HOẶC" có giao nhau / "Ít nhất một"?</span><span class="lz-d">Có phần tử trùng ⇒ <strong>Quy tắc trừ</strong> (<code>|A| + |B| − |A ∩ B|</code>). "Ít nhất một" / "Không cả hai" ⇒ <strong>Phần bù</strong> (<code>|U| − |xấu|</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Câu hỏi 4</span><span class="lz-t">Mỗi cấu hình thật bị đếm lặp <code>d</code> lần?</span><span class="lz-d">Đối xứng đều <code>d</code>-sang-1 (như xoay bàn tròn) ⇒ <strong>Quy tắc chia</strong> (<code>n / d</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Câu hỏi 5</span><span class="lz-t">Bước sau phụ thuộc bước trước?</span><span class="lz-d">Số nhánh thay đổi hoặc dừng sớm (giải Best-of-3, không có <code>11</code>) ⇒ <strong>Sơ đồ cây</strong> (đếm số lá).</span></div>
</div>

<h3>3. Quy tắc trừ (bao hàm–loại trừ) và đếm phần bù — diệt bẫy đếm trùng</h3>
<p>Giả sử câu lạc bộ lập trình ở FPTU có <strong>25 bạn biết Python</strong> và <strong>18 bạn biết Java</strong>. Nếu đề hỏi <em>"Có bao nhiêu bạn biết Python HOẶC Java?"</em> mà bạn cộng ngay <code>25 + 18 = 43</code>, bạn vừa dính <strong>bẫy đếm trùng (double counting / overcounting)</strong>! Giả sử có <strong>7 bạn biết CẢ Python lẫn Java</strong>. Bảy bạn đó đã bị đếm một lần trong nhóm Python và đếm thêm lần thứ hai trong nhóm Java. Muốn ra số người thật, phải trừ đi phần giao <em>một lần</em>: <code>25 + 18 − 7 = 36</code> bạn. Bạn đã gặp đúng công thức này ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-4-phep-toan-tap-hop">Bài 2.4</a>; trong Rosen 6.1 nó mang tên <strong>quy tắc trừ (Subtraction Rule)</strong> hay <strong>nguyên lý bao hàm–loại trừ (Principle of Inclusion–Exclusion)</strong> cho hai tập.</p>

<div class="formula"><span class="lbl">Quy tắc trừ &amp; Đếm phần bù — Subtraction Rule (Rosen 6.1)</span><strong>Bao hàm–loại trừ (2 tập):</strong> &nbsp; <code>|A ∪ B| = |A| + |B| − |A ∩ B|</code><br><strong>Đếm phần bù (Complementary Counting):</strong> &nbsp; <code>|Ā| = |U| − |A|</code> &nbsp; (<code>U</code> là tập vũ trụ hữu hạn chứa mọi trường hợp; <code>Ā</code> đọc là <em>"A ngang"</em> — phần bù của <code>A</code>)<br><strong>Công thức đếm bội số hay thi trong đoạn <code>[1, N]</code> và <code>[L, R]</code>:</strong><br>&nbsp; • Số bội dương của <code>a</code> không vượt quá <code>N</code>: &nbsp; <code>⌊N / a⌋</code> &nbsp; (<code>⌊x⌋</code> đọc là <em>"sàn của x"</em> — phần nguyên dưới)<br>&nbsp; • Số chia hết cho <strong>CẢ</strong> <code>a</code> và <code>b</code>: &nbsp; <code>⌊N / lcm(a, b)⌋</code> &nbsp; (KHÔNG lấy <code>a · b</code> khi <code>gcd(a, b) &gt; 1</code>!)<br>&nbsp; • Trong đoạn đóng <code>[L, R]</code> (inclusive): tổng số nguyên là <code>R − L + 1</code>; số bội của <code>d</code> là <code>⌊R / d⌋ − ⌊(L − 1) / d⌋</code></div>

<p><strong>Ba dạng bài trọng tâm của Quy tắc trừ trong Rosen 6.1 và đề thi MAD101:</strong></p>
<ol>
  <li><strong>Chuỗi bit độ dài <code>n</code> bắt đầu bằng <code>1</code> HOẶC kết thúc bằng <code>00</code> (Rosen 6.1 Example 18):</strong>
    <ul>
      <li>Gọi <code>A</code> = các chuỗi bắt đầu bằng <code>1</code> (cố định bit đầu, còn <code>n − 1</code> bit tự do) ⇒ <code>|A| = 2<sup>n−1</sup></code>.</li>
      <li>Gọi <code>B</code> = các chuỗi kết thúc bằng <code>00</code> (cố định 2 bit cuối, còn <code>n − 2</code> bit tự do) ⇒ <code>|B| = 2<sup>n−2</sup></code>.</li>
      <li>Gọi <code>A ∩ B</code> = các chuỗi <em>vừa</em> bắt đầu bằng <code>1</code> <em>vừa</em> kết thúc bằng <code>00</code> (dạng <code>1 _ _ … _ 0 0</code>: cố định 3 bit, còn <code>n − 3</code> bit tự do, áp dụng khi <code>n ≥ 3</code>) ⇒ <code>|A ∩ B| = 2<sup>n−3</sup></code>.</li>
      <li>Vậy <code>|A ∪ B| = 2<sup>n−1</sup> + 2<sup>n−2</sup> − 2<sup>n−3</sup></code>. Với <code>n = 8</code>: <code>128 + 64 − 32 = 160</code> chuỗi.</li>
      <li><strong>"Nếu <code>n = 2</code> thì sao?"</strong> Luôn kiểm điều kiện biên! Với chuỗi 2 bit, <code>A = {10, 11}</code> và <code>B = {00}</code>. Bit đầu tiên không thể vừa là <code>1</code> vừa là <code>0</code>, nên <code>A ∩ B = ∅</code> (lực lượng bằng <code>0</code>, tuyệt đối KHÔNG thay công thức ra <code>2<sup>−1</sup></code>!), đáp số là <code>2 + 1 − 0 = 3</code>!</li>
    </ul>
  </li>
  <li><strong>Số nguyên dương không vượt quá <code>N</code> chia hết cho <code>a</code> HOẶC <code>b</code>:</strong> Tính <code>⌊N / a⌋ + ⌊N / b⌋ − ⌊N / lcm(a, b)⌋</code>. Hãy cảnh giác khi <code>a</code> và <code>b</code> có ước chung lớn hơn 1! Ví dụ: trong <code>[1, 300]</code> có bao nhiêu số chia hết cho <code>6</code> HOẶC <code>10</code>? Một số chia hết cho cả 6 và 10 khi và chỉ khi nó chia hết cho <code>lcm(6, 10) = 30</code> (KHÔNG phải <code>6 × 10 = 60</code>!). Đáp số: <code>⌊300/6⌋ + ⌊300/10⌋ − ⌊300/30⌋ = 50 + 30 − 10 = 70</code>.</li>
  <li><strong>Phân biệt sống còn tiếng Anh: <em>"NOT divisible by BOTH a and b"</em> vs. <em>"divisible by NEITHER a NOR b"</em>!</strong> Nhớ lại luật De Morgan ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-4-tuong-duong-logic">Bài 1.4</a>:
    <ul>
      <li><strong><em>"NOT divisible by BOTH a and b"</em> (không chia hết cho CẢ <code>a</code> và <code>b</code>)</strong> = <code>¬(P ∧ Q)</code> = phần bù của <code>A ∩ B</code> ⇒ <code>|U| − |A ∩ B|</code>! (Số chỉ chia hết cho <code>a</code> hoặc chỉ chia hết cho <code>b</code> VẪN ĐƯỢC GIỮ LẠI!)</li>
      <li><strong><em>"Divisible by NEITHER a NOR b"</em> (không chia hết cho <code>a</code> VÀ cũng không chia hết cho <code>b</code>)</strong> = <code>¬(P ∨ Q)</code> = phần bù của <code>A ∪ B</code> ⇒ <code>|U| − (|A| + |B| − |A ∩ B|)</code>!</li>
    </ul>
    Đọc lướt sai đúng 1 chữ tiếng Anh này trong đề FE là lệch hàng trăm đơn vị và dính ngay phương án nhiễu!
  </li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Ba cái hố hay mất điểm nhất trong câu Quy tắc trừ!</strong><br>
1) <strong>Lấy tích <code>a · b</code> thay vì <code>lcm(a, b)</code>:</strong> Với <code>6</code> và <code>8</code>, <code>lcm(6, 8) = 24</code> chứ KHÔNG phải <code>48</code>. Dùng <code>48</code> sẽ bỏ sót <code>24, 72, 120, …</code> và ra đúng phương án nhiễu của đề!<br>
2) <strong>Lệch 1 đơn vị (off-by-one) trên đoạn <code>[L, R]</code>:</strong> Từ <code>100</code> đến <code>999</code> tính cả hai đầu (inclusive) có <code>999 − 100 + 1 = 900</code> số (KHÔNG phải <code>899</code>!), và số bội của <code>d</code> trong <code>[100, 999]</code> là <code>⌊999 / d⌋ − ⌊99 / d⌋</code> (trừ tới <code>L − 1 = 99</code>, KHÔNG trừ <code>⌊100 / d⌋</code> vì sẽ lỡ xoá mất số <code>100</code> nếu <code>100</code> chia hết cho <code>d</code>!).<br>
3) <strong><em>"Not exceeding N"</em> (không vượt quá <code>N</code>) nghĩa là <code>≤ N</code></strong> (tính cả <code>N</code>), còn <strong><em>"less than N"</em> (nhỏ hơn <code>N</code>)</strong> mới là <code>&lt; N</code> (chỉ tới <code>N − 1</code>).</p></div>

<h3>4. Quy tắc chia — khi mỗi cấu hình bị đếm lặp đều nhau</h3>
<p>Rosen 6.1 mở đầu quy tắc này bằng một câu chuyện trang trại rất vui: bạn bước vào chuồng bò tối om, cúi xuống đếm được tất cả <strong>572 cái chân bò</strong>. Hỏi trong chuồng có bao nhiêu con bò? Vì mỗi con bò bình thường có <strong>đúng 4 cái chân</strong>, bạn chỉ việc chia: <code>572 / 4 = 143</code> con bò. Bạn không đếm trực tiếp con bò — bạn đếm một thứ dễ đếm hơn (số chân) trong đó mỗi đối tượng thật (con bò) bị đếm <strong>đúng <code>d = 4</code> lần bằng nhau</strong>, rồi chia cho <code>d</code>.</p>

<div class="formula"><span class="lbl">Quy tắc chia — Division Rule (Rosen 6.1)</span>Có <strong><code>n / d</code></strong> cách thực hiện một công việc nếu quy trình đếm cho ra <code>n</code> kết quả, và với <em>mọi</em> cấu hình thật <code>w</code>, có <strong>ĐÚNG <code>d</code></strong> kết quả trong số <code>n</code> kết quả đó ứng với cùng cấu hình <code>w</code>.<br><strong>Dạng tập hợp:</strong> Nếu tập hữu hạn <code>A</code> là hợp của <code>m</code> tập con đôi một rời nhau và <em>mỗi</em> tập con có đúng <code>d</code> phần tử, thì <code>m = |A| / d</code>.<br><strong>Công thức xếp bàn tròn (Rosen 6.1 Example 20):</strong> Số cách xếp <code>n</code> người khác nhau quanh một bàn tròn không đánh số ghế (hai cách ngồi coi là như nhau nếu xoay vòng thành nhau):<br><strong><code>n! / n = (n − 1)!</code></strong> &nbsp; (với <code>n ≥ 1</code>; <code>n!</code> đọc là <em>"nờ giai thừa"</em> = <code>1 · 2 · … · n</code>)</div>

<p><strong>Trực giác — Vì sao xếp <code>n</code> người quanh bàn tròn lại ra <code>(n − 1)!</code>?</strong> Tưởng tượng nhóm đồ án SWP391 có 4 bạn — An (<code>A</code>), Bình (<code>B</code>), Cường (<code>C</code>) và Dũng (<code>D</code>) — ngồi quanh một bàn tròn quán cà phê. Ta chỉ quan tâm <em>ai ngồi bên trái và bên phải ai</em> (nếu cả 4 bạn cùng dịch sang phải 1 ghế thì vị trí tương đối vẫn y hệt như cũ!):</p>
<ul>
  <li><strong>Bước 1 (Xếp thẳng hàng trước):</strong> Xếp 4 bạn vào 4 vị trí có thứ tự 1–2–3–4: có <code>4 · 3 · 2 · 1 = 4! = 24</code> cách xếp thẳng hàng.</li>
  <li><strong>Bước 2 (Tìm hệ số đếm lặp <code>d</code>):</strong> Xét một cách ngồi cụ thể theo chiều kim đồng hồ: <code>A → B → C → D → A</code>. Khi chọn 4 chỗ bắt đầu đọc khác nhau, ta thu được <strong>4 chuỗi thẳng hàng khác nhau</strong> — <code>ABCD</code>, <code>BCDA</code>, <code>CDAB</code> và <code>DABC</code> — nhưng cả 4 đều mô tả <em>cùng một</em> cách ngồi quanh bàn tròn!</li>
  <li><strong>Bước 3 (Chia cho <code>d = 4</code>):</strong> Vì MỌI cách ngồi bàn tròn đều xuất hiện <strong>đúng 4 lần</strong> trong 24 hoán vị thẳng hàng, số cách ngồi khác nhau là <code>24 / 4 = 6 = (4 − 1)!</code>.</li>
  <li><strong>Trực giác thứ hai ("ghim cố định một người"):</strong> Cho An ngồi xuống trước ở bất kỳ ghế nào (bàn tròn chưa có ai nên mọi ghế như nhau: 1 cách). Khi An đã ngồi yên, <code>n − 1</code> ghế còn lại lập tức phân biệt rõ ràng ("ghế sát trái An", "ghế thứ hai bên trái An", …), nên xếp <code>n − 1</code> người còn lại có <code>(n − 1)!</code> cách! Cả hai cách suy luận đều khớp tuyệt đối.</li>
</ul>

<p><strong>Kiểm tra nhanh với <code>n</code> nhỏ:</strong> <code>n = 1</code> ⇒ <code>0! = 1</code> cách (1 người ngồi một mình); <code>n = 2</code> ⇒ <code>1! = 1</code> cách (<code>AB</code> và <code>BA</code> xoay 180° là trùng nhau — đúng theo định nghĩa "trái/phải", mỗi người đều chỉ có người kia làm hàng xóm duy nhất ở cả hai bên!); <code>n = 3</code> ⇒ <code>2! = 2</code> cách (<code>ABC</code> và <code>ACB</code> — xoay vòng không thể biến chiều kim đồng hồ thành ngược chiều được!).</p>

<p><strong>"Nếu… thì sao?" — Đổi quy ước đối xứng quanh bàn tròn:</strong></p>
<ul>
  <li><strong>Nếu các ghế quanh bàn tròn CÓ ĐÁNH SỐ (Ghế 1, Ghế 2, …, Ghế <code>n</code>) hoặc có một ghế chủ tọa cố định quay ra cửa?</strong> Khi xoay cả nhóm đi 1 ghế, người ngồi Ghế 1 đã thay đổi ⇒ đó là cách xếp <em>khác</em>! Hệ số lặp <code>d = 1</code> ⇒ đáp số là <strong><code>n!</code></strong>, KHÔNG chia <code>n</code>!</li>
  <li><strong>Nếu xâu <code>n ≥ 3</code> hạt cườm khác màu thành vòng cổ (bracelet / necklace) có thể VỪA xoay VỪA lật úp?</strong> Lật úp đổi chiều kim đồng hồ thành ngược chiều kim đồng hồ, nên mỗi vòng cổ bị đếm lặp <code>2n</code> lần (<code>n</code> phép xoay × 2 mặt lật) ⇒ đáp số là <code>n! / (2n) = (n − 1)! / 2</code>!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chia cho <code>d</code> khi các nhóm lặp KHÔNG bằng nhau!</strong> Quy tắc chia chỉ đúng khi <em>mọi</em> cấu hình thật đều bị đếm đúng <strong>cùng một số lần <code>d</code></strong>. Giả sử bạn thử đếm số vòng 4 hạt cườm chỉ dùng 2 màu (Đỏ <code>R</code>, Xanh <code>B</code>) bằng cách lấy <code>2<sup>4</sup> / 4 = 4</code>: <strong>SAI HOÀN TOÀN!</strong> Vì sao? Vòng <code>RRRR</code> xoay thế nào cũng chỉ có <strong>1</strong> chuỗi (<code>RRRR</code>), vòng <code>RBRB</code> có <strong>2</strong> phép xoay (<code>RBRB, BRBR</code>), trong khi <code>RRRB</code> có <strong>4</strong> phép xoay! Đáp số đúng là <code>6</code> chứ không phải <code>4</code>. Đừng bao giờ chia nếu chưa kiểm chắc mọi nhóm đều có kích thước bằng nhau bằng <code>d</code>!</p></div>

<h3>5. Sơ đồ cây — khi bước sau phụ thuộc vào bước trước</h3>
<p>Chuyện gì xảy ra khi bạn KHÔNG thể nhân một phát ăn ngay vì số lựa chọn ở bước 2 <em>thay đổi</em> tuỳ vào kết quả bước 1, hoặc quy trình có thể dừng sớm? Đó là lúc bạn vẽ <strong>sơ đồ cây (tree diagram — Rosen 6.1)</strong>: bắt đầu từ một <strong>gốc (root)</strong>, ở mỗi bước vẽ các nhánh ứng với từng lựa chọn hợp lệ, rẽ nhánh tiếp tới khi hoàn thành một cấu hình hợp lệ (gọi là một <strong>lá — leaf</strong>), cuối cùng chỉ cần <strong>đếm tổng số lá</strong>!</p>

<p><strong>Liên tưởng đời thường (đặt áo câu lạc bộ FPTU không đủ size/màu — theo tinh thần Rosen 6.1, Tree Diagrams):</strong> Giả sử CLB bán áo thun 4 cỡ (<code>S, M, L, XL</code>), nhưng kho còn lẻ màu: cỡ <code>S</code> chỉ còn Trắng hoặc Đen (2 màu); cỡ <code>M</code> và <code>L</code> có Trắng, Đen hoặc Cam (mỗi cỡ 3 màu); cỡ <code>XL</code> chỉ còn Cam (1 màu). Vì số màu phụ thuộc vào cỡ áo, bạn KHÔNG được lấy <code>4 × 3</code>! Vẽ cây từ Gốc chia 4 nhánh cỡ (<code>S, M, L, XL</code>), từ mỗi cỡ chia lần lượt <code>2, 3, 3, 1</code> lá màu ⇒ tổng cộng <code>2 + 3 + 3 + 1 = 9</code> lựa chọn áo.</p>

<p><strong>Hai bài toán sơ đồ cây kinh điển (theo tinh thần Rosen 6.1):</strong></p>
<ol>
  <li><strong>Chuỗi bit độ dài 4 KHÔNG có hai bit <code>1</code> đứng liền nhau (Rosen 6.1, Tree Diagrams):</strong> Điền từng bit từ trái sang phải: nếu bit ngay trước là <code>0</code>, bạn có <strong>2 nhánh</strong> (<code>0</code> hoặc <code>1</code>); nếu bit ngay trước là <code>1</code>, bạn bị ép đi đúng <strong>1 nhánh</strong> (chỉ được điền <code>0</code>!). Dò hết 4 tầng thu được đúng <strong>8 lá</strong>: <code>0000, 0001, 0010, 0100, 0101, 1000, 1001, 1010</code>. (Bật mí nhỏ: với độ dài <code>n = 1, 2, 3, 4, 5, …</code> số chuỗi là <code>2, 3, 5, 8, 13, …</code> — dãy Fibonacci! Bạn sẽ lập hệ thức truy hồi cho bài này ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-4-he-thuc-truy-hoi">Bài 6.4</a>!)</li>
  <li><strong>Giải đấu Best-of-3 (biến thể theo tinh thần Rosen 6.1, Tree Diagrams):</strong> Đội A và đội B thi đấu (không hoà), đội nào thắng <strong>2 trận trước</strong> thì vô địch và giải dừng ngay. Có bao nhiêu kịch bản diễn biến có thể xảy ra? Vì giải dừng sớm sau 2 trận nếu một đội thắng trắng 2–0, các nhánh có độ sâu khác nhau:</li>
</ol>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">T1</span><div class="lz-nbody"><div class="lz-ntitle">Trận 1 (Gốc chia 2 nhánh)</div><div class="lz-nsub">Hoặc đội <code>A</code> thắng trận 1 (nhánh <code>A</code>), hoặc đội <code>B</code> thắng trận 1 (nhánh <code>B</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">T2</span><div class="lz-nbody"><div class="lz-ntitle">Trận 2 (2 lá dừng sớm + 2 nhánh đi tiếp)</div><div class="lz-nsub">Từ <code>A</code>: <strong><code>AA</code> (LÁ — A thắng 2–0, dừng!)</strong> hoặc <code>AB</code> (hoà 1–1, đấu Trận 3). Từ <code>B</code>: <code>BA</code> (hoà 1–1, đấu Trận 3) hoặc <strong><code>BB</code> (LÁ — B thắng 2–0, dừng!)</strong>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">T3</span><div class="lz-nbody"><div class="lz-ntitle">Trận 3 (4 lá cuối cùng)</div><div class="lz-nsub">Từ <code>AB</code>: <strong><code>ABA</code></strong> (A thắng 2–1) hoặc <strong><code>ABB</code></strong> (B thắng 2–1). Từ <code>BA</code>: <strong><code>BAA</code></strong> (A thắng 2–1) hoặc <strong><code>BAB</code></strong> (B thắng 2–1).</div></div></div>
  <div class="lz-node"><span class="lz-badge">Σ</span><div class="lz-nbody"><div class="lz-ntitle">Tổng số lá = 2 + 4 = 6 kịch bản giải đấu</div><div class="lz-nsub"><code>{AA, ABA, ABB, BAA, BAB, BB}</code>. Chú ý ta KHÔNG được nhân <code>2 × 2 × 2 = 8</code> vì các chuỗi <code>AAA</code>, <code>AAB</code>, <code>BBA</code>, <code>BBB</code> không bao giờ xảy ra khi giải đã kết thúc ở trận 2!</div></div></div>
</div>

<h3>6. Đếm vòng lặp lồng trong code — nối trực tiếp sang lập trình &amp; Big-O</h3>
<p>Mọi quy tắc đếm trong Rosen 6.1 đều ánh xạ 1-1 sang các vòng lặp bạn viết mỗi ngày bằng JavaScript, Java và Python — đồng thời là cầu nối trực tiếp sang <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-4-do-phuc-tap">Bài 3.4 (Độ phức tạp thuật toán)</a> và tổng lồng nhau <code>Σ</code> ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-6-day-va-tong">Bài 2.6</a>! Nếu cần ôn lại cú pháp vòng lặp trong Python, xem nền ở <a href="/courses/python/learn?lessonSlug=py-1-4-vong-lap">Python for Backend &amp; AI · Bài 1.4</a>.</p>

<pre><code class="language-text">-- (1) Vong lap long DOC LAP -&gt; Quy tac nhan: n1 * n2 * n3
k := 0
for i := 1 to n1
    for j := 1 to n2
        for m := 1 to n3
            k := k + 1

-- (2) Vong lap NOI TIEP -&gt; Quy tac cong: n1 + n2
k := 0
for i := 1 to n1
    k := k + 1
for j := 1 to n2
    k := k + 1

-- (3) Vong lap PHU THUOC (1 &lt;= i &lt;= j &lt;= n) -&gt; Quy tac cong: n(n + 1) / 2
k := 0
for i := 1 to n
    for j := i to n
        k := k + 1

-- (4) Cap chi so nghiem ngat (1 &lt;= i &lt; j &lt;= n) -&gt; Quy tac tru + chia: (n^2 - n) / 2
k := 0
for i := 1 to n
    for j := i + 1 to n
        k := k + 1</code></pre>

<table>
  <thead>
    <tr><th>Cấu trúc vòng lặp</th><th>Nguyên lý đếm áp dụng</th><th>Số lần chạy đúng lệnh <code>k := k + 1</code></th><th>Giá trị ví dụ (<code>n = 8</code>)</th></tr>
  </thead>
  <tbody>
    <tr><td>Lồng nhau độc lập (<code>n<sub>1</sub>, n<sub>2</sub>, n<sub>3</sub></code>)</td><td><strong>Quy tắc nhân</strong></td><td><code>n<sub>1</sub> · n<sub>2</sub> · n<sub>3</sub></code></td><td><code>6 · 4 · 3 = 72</code></td></tr>
    <tr><td>Nối tiếp nhau (vòng 1 xong tới vòng 2)</td><td><strong>Quy tắc cộng</strong> (rời nhau)</td><td><code>n<sub>1</sub> + n<sub>2</sub></code></td><td><code>6 + 4 = 10</code></td></tr>
    <tr><td>Lồng phụ thuộc <code>1 ≤ i ≤ j ≤ n</code></td><td><strong>Quy tắc cộng</strong> (<code>Σ<sub>i=1..n</sub> (n − i + 1)</code>)</td><td><code>n(n + 1) / 2</code></td><td><code>8 · 9 / 2 = 36</code></td></tr>
    <tr><td>Cặp không lặp thứ tự <code>1 ≤ i &lt; j ≤ n</code></td><td><strong>Trừ + Chia</strong> (<code>(n<sup>2</sup> − n) / 2</code>)</td><td><code>n(n − 1) / 2</code></td><td><code>8 · 7 / 2 = 28</code></td></tr>
  </tbody>
</table>

<p><strong>Nhìn cách Khuôn (4) kết hợp cực đẹp Quy tắc trừ + Quy tắc chia:</strong> Trong tất cả <code>n<sup>2</sup></code> cặp có thứ tự <code>(i, j)</code> của <code>{1, …, n} × {1, …, n}</code>, đầu tiên <em>trừ</em> đi <code>n</code> cặp trên đường chéo chính có <code>i = j</code> (Quy tắc trừ: còn <code>n<sup>2</sup> − n</code> cặp với <code>i ≠ j</code>). Khi đó mỗi cặp hai số phân biệt <code>{a, b}</code> với <code>a &lt; b</code> bị đếm <strong>đúng 2 lần</strong> — một lần là <code>(a, b)</code> và một lần là <code>(b, a)</code>. Theo Quy tắc chia, chia đôi ta được <strong><code>(n<sup>2</sup> − n) / 2 = n(n − 1) / 2</code></strong> cặp thoả <code>i &lt; j</code>! Chính công thức này sau này cũng đếm số cạnh của đồ thị đầy đủ <code>K<sub>n</sub></code> ở Chương 7!</p>

<h3>✍ Ví dụ tính tay</h3>

<h4>Ví dụ 1 (Dễ–Trung bình) — Biển số xe, số hàm và số đơn ánh có bẫy tập hợp trùng phần tử</h4>
<p><strong>Đề bài:</strong><br>
(A) Một biển số xe giả định gồm 2 chữ cái tiếng Anh in hoa (<code>A–Z</code>) nối tiếp bởi 4 chữ số thập phân (<code>0–9</code>). Có bao nhiêu biển số nếu (i) cho phép lặp ký tự, và (ii) không có chữ cái nào lặp và không có chữ số nào lặp?<br>
(B) Cho <code>A = {a, b, a, {1, 1}}</code> và <code>B = {∅, {∅}, 2, 3, 4}</code>. Tìm: (i) tổng số hàm từ <code>A</code> vào <code>B</code>, (ii) số hàm đơn ánh từ <code>A</code> vào <code>B</code>, (iii) tổng số hàm từ <code>B</code> vào <code>A</code>, và (iv) số hàm đơn ánh từ <code>B</code> vào <code>A</code>.</p>
<p><strong>Nhận diện dạng &amp; từ khoá:</strong> <em>"nối tiếp bởi" (followed by)</em> → các bước tuần tự (<strong>Quy tắc nhân</strong>); <em>"không lặp" (no repetition)</em> → số lựa chọn giảm dần; <em>"hàm / đơn ánh từ A vào B" (functions / one-to-one functions from A to B)</em> → rút gọn tập hợp trước, rồi dùng <code>|Đích|<sup>|Nguồn|</sup></code> và <code>n(n − 1)…(n − m + 1)</code>.</p>
<p><strong>Tính tay từng bước:</strong><br>
(A.i) Cho phép lặp: mỗi ô chữ cái có 26 cách, mỗi ô chữ số có 10 cách.<br>
&nbsp; &nbsp; <code>26 · 26 · 10 · 10 · 10 · 10 = 26<sup>2</sup> · 10<sup>4</sup> = 676 · 10,000 =</code> <strong><code>6,760,000</code></strong> biển số.<br>
(A.ii) Không lặp: 2 ô chữ có <code>26, 25</code> cách; 4 ô số có <code>10, 9, 8, 7</code> cách.<br>
&nbsp; &nbsp; <code>(26 · 25) · (10 · 9 · 8 · 7) = 650 · 5,040 =</code> <strong><code>3,276,000</code></strong> biển số.<br>
(B) Bước sống còn — rút gọn phần tử lặp trong hai tập hợp trước:<br>
&nbsp; &nbsp; <code>A = {a, b, {1}}</code> ⇒ <code>|A| = 3</code> (chữ <code>a</code> thứ hai bị trùng; <code>{1, 1} = {1}</code>).<br>
&nbsp; &nbsp; <code>B = {∅, {∅}, 2, 3, 4}</code> ⇒ <code>|B| = 5</code> (lưu ý <code>∅</code> và <code>{∅}</code> là HAI phần tử KHÁC NHAU!).<br>
&nbsp; &nbsp; (i) Tổng số hàm <code>A → B</code>: <code>|B|<sup>|A|</sup> = 5<sup>3</sup> =</code> <strong><code>125</code></strong>.<br>
&nbsp; &nbsp; (ii) Số đơn ánh <code>A → B</code> (vì <code>3 ≤ 5</code>): <code>5 · 4 · 3 =</code> <strong><code>60</code></strong>.<br>
&nbsp; &nbsp; (iii) Tổng số hàm <code>B → A</code>: <code>|A|<sup>|B|</sup> = 3<sup>5</sup> =</code> <strong><code>243</code></strong>.<br>
&nbsp; &nbsp; (iv) Số đơn ánh <code>B → A</code> (vì <code>5 &gt; 3</code>): <strong><code>0</code></strong>.<br>
<strong>Kết luận:</strong> Rút gọn tập <code>A</code> trước giúp tránh sai lầm <code>|A| = 4</code>, còn kiểm tra điều kiện <code>|Nguồn| &gt; |Đích|</code> cho ngay đáp án <code>0</code> ở ý (iv).</p>

<pre><code class="language-python">import itertools

# Phan A: Bien so xe gia dinh gom 2 chu cai in hoa (26) + 4 chu so (10)
plates_repeat = (26 ** 2) * (10 ** 4)
plates_no_repeat = (26 * 25) * (10 * 9 * 8 * 7)
print("Part A - License plates (2 uppercase letters + 4 digits):")
print(f"  Repetition allowed    : 26^2 * 10^4 = {plates_repeat}")
print(f"  No repetition allowed : 26*25 * 10*9*8*7 = {plates_no_repeat}")

# Phan B: Liet ke vet can toan bo ham va don anh giua A (3 pt) va B (5 pt)
A = ['a', 'b', '{1}']
B = ['empty', '{empty}', '2', '3', '4']
m, n = len(A), len(B)

all_funcs_A_to_B = list(itertools.product(B, repeat=m))
injective_A_to_B = [f for f in all_funcs_A_to_B if len(set(f)) == m]

all_funcs_B_to_A = list(itertools.product(A, repeat=n))
injective_B_to_A = [f for f in all_funcs_B_to_A if len(set(f)) == n]

print("Part B - Functions and one-to-one functions (|A|=3, |B|=5):")
print(f"  Total functions A -&gt; B     : formula {n**m} | brute-force {len(all_funcs_A_to_B)}")
print(f"  One-to-one A -&gt; B          : formula {5*4*3} | brute-force {len(injective_A_to_B)}")
print(f"  Total functions B -&gt; A     : formula {m**n} | brute-force {len(all_funcs_B_to_A)}")
print(f"  One-to-one B -&gt; A          : formula 0 | brute-force {len(injective_B_to_A)}")</code></pre>
<div class="out">Part A - License plates (2 uppercase letters + 4 digits):
  Repetition allowed    : 26^2 * 10^4 = 6760000
  No repetition allowed : 26*25 * 10*9*8*7 = 3276000
Part B - Functions and one-to-one functions (|A|=3, |B|=5):
  Total functions A -&gt; B     : formula 125 | brute-force 125
  One-to-one A -&gt; B          : formula 60 | brute-force 60
  Total functions B -&gt; A     : formula 243 | brute-force 243
  One-to-one B -&gt; A          : formula 0 | brute-force 0</div>

<h4>Ví dụ 2 (Trung bình–Khá) — Bao hàm–loại trừ &amp; Phần bù (chuỗi bit, chia hết có LCM, mật khẩu mini)</h4>
<p><strong>Đề bài:</strong><br>
(A) Có bao nhiêu chuỗi bit độ dài 8 bắt đầu bằng <code>1</code> HOẶC kết thúc bằng <code>00</code>?<br>
(B1) Có bao nhiêu số nguyên dương không vượt quá <code>300</code> chia hết cho <code>6</code> HOẶC <code>10</code>?<br>
(B2) Có bao nhiêu số nguyên từ <code>100</code> đến <code>500</code> (tính cả hai đầu — inclusive) KHÔNG chia hết cho CẢ <code>4</code> và <code>6</code>?<br>
(C) Có bao nhiêu mật khẩu mini dài 4 ký tự lấy từ <code>{A, B, C, 0, 1}</code> chứa ÍT NHẤT MỘT chữ số?</p>
<p><strong>Nhận diện dạng &amp; từ khoá:</strong> <em>"bắt đầu … HOẶC kết thúc …"</em>, <em>"chia hết cho … HOẶC …"</em> → HOẶC có giao nhau (<strong>Quy tắc trừ / Bao hàm–loại trừ</strong>); <em>"KHÔNG chia hết cho CẢ hai"</em>, <em>"ÍT NHẤT MỘT" (at least one)</em> → <strong>Đếm phần bù</strong>.</p>
<p><strong>Tính tay từng bước:</strong><br>
(A) Gọi <code>A</code> = chuỗi 8 bit bắt đầu bằng <code>1</code>, <code>B</code> = chuỗi 8 bit kết thúc bằng <code>00</code>.<br>
&nbsp; &nbsp; <code>|A| = 2<sup>7</sup> = 128</code> &nbsp;|&nbsp; <code>|B| = 2<sup>6</sup> = 64</code> &nbsp;|&nbsp; <code>|A ∩ B| = 2<sup>5</sup> = 32</code> (dạng <code>1 _ _ _ _ _ 0 0</code>).<br>
&nbsp; &nbsp; <code>|A ∪ B| = 128 + 64 − 32 =</code> <strong><code>160</code></strong>.<br>
(B1) Lưu ý <code>gcd(6, 10) = 2</code> nên <code>lcm(6, 10) = (6 · 10) / 2 = 30</code> (tuyệt đối KHÔNG lấy <code>60</code>!).<br>
&nbsp; &nbsp; <code>⌊300 / 6⌋ = 50</code> &nbsp;|&nbsp; <code>⌊300 / 10⌋ = 30</code> &nbsp;|&nbsp; <code>⌊300 / 30⌋ = 10</code>.<br>
&nbsp; &nbsp; <code>|A ∪ B| = 50 + 30 − 10 =</code> <strong><code>70</code></strong>.<br>
(B2) Tổng số nguyên trong <code>[100, 500]</code> tính cả hai đầu: <code>500 − 100 + 1 = 401</code>.<br>
&nbsp; &nbsp; Chia hết cho CẢ 4 và 6 ⇔ chia hết cho <code>lcm(4, 6) = 12</code>.<br>
&nbsp; &nbsp; Số bội của 12 trong <code>[100, 500]</code>: <code>⌊500 / 12⌋ − ⌊99 / 12⌋ = 41 − 8 = 33</code>.<br>
&nbsp; &nbsp; Phần bù (KHÔNG chia hết cho cả 4 và 6): <code>401 − 33 =</code> <strong><code>368</code></strong>.<br>
(C) Tổng số chuỗi dài 4 từ 5 ký tự: <code>5<sup>4</sup> = 625</code>.<br>
&nbsp; &nbsp; Số chuỗi "xấu" (không có chữ số nào, chỉ lấy từ <code>{A, B, C}</code>): <code>3<sup>4</sup> = 81</code>.<br>
&nbsp; &nbsp; Có ít nhất 1 chữ số: <code>625 − 81 =</code> <strong><code>544</code></strong>.<br>
<strong>Kết luận:</strong> Thay vì chia 4 trường hợp lẻ tẻ (1 chữ số, 2 chữ số, 3 chữ số, 4 chữ số), đếm phần bù giải gọn trong đúng 2 phép tính!</p>

<pre><code class="language-python">import itertools
import math

# Phan A: Chuoi bit do dai 8 bat dau bang '1' HOAC ket thuc bang '00'
bits_8 = [''.join(t) for t in itertools.product('01', repeat=8)]
set_start_1 = [s for s in bits_8 if s.startswith('1')]
set_end_00 = [s for s in bits_8 if s.endswith('00')]
set_both = [s for s in bits_8 if s.startswith('1') and s.endswith('00')]
set_union = [s for s in bits_8 if s.startswith('1') or s.endswith('00')]

print("Part A - 8-bit strings starting with '1' OR ending with '00':")
print(f"  |A| (starts with 1)  = {len(set_start_1)} (formula: 2^7 = {2**7})")
print(f"  |B| (ends with 00)   = {len(set_end_00)} (formula: 2^6 = {2**6})")
print(f"  |A intersect B|      = {len(set_both)} (formula: 2^5 = {2**5})")
print(f"  |A union B|          = {len(set_union)} (formula: 128 + 64 - 32 = {128 + 64 - 32})")

# Phan B1: So nguyen duong &lt;= 300 chia het cho 6 HOAC 10
div_6_or_10 = [x for x in range(1, 301) if x % 6 == 0 or x % 10 == 0]
lcm_6_10 = math.lcm(6, 10)
formula_b1 = (300 // 6) + (300 // 10) - (300 // lcm_6_10)
print("Part B1 - Integers in [1, 300] divisible by 6 OR 10:")
print(f"  lcm(6, 10) = {lcm_6_10}")
print(f"  Formula: 300//6 + 300//10 - 300//30 = {300//6} + {300//10} - {300//30} = {formula_b1}")
print(f"  Brute-force count = {len(div_6_or_10)}")

# Phan B2: So nguyen trong [100, 500] KHONG chia het cho CA 4 va 6
not_both_4_6 = [x for x in range(100, 501) if not (x % 4 == 0 and x % 6 == 0)]
lcm_4_6 = math.lcm(4, 6)
total_range = 500 - 100 + 1
both_in_range = (500 // lcm_4_6) - (99 // lcm_4_6)
formula_b2 = total_range - both_in_range
print("Part B2 - Integers in [100, 500] NOT divisible by BOTH 4 and 6:")
print(f"  Total integers = 500 - 100 + 1 = {total_range}")
print(f"  Divisible by lcm(4, 6) = {lcm_4_6} in [100, 500]: 500//12 - 99//12 = {500//12} - {99//12} = {both_in_range}")
print(f"  Complement count = {formula_b2} | brute-force = {len(not_both_4_6)}")

# Phan C: Mat khau mini 4 ky tu tu {A, B, C, 0, 1} co IT NHAT 1 chu so
alphabet = ['A', 'B', 'C', '0', '1']
digits = {'0', '1'}
all_pw = [''.join(t) for t in itertools.product(alphabet, repeat=4)]
valid_pw = [p for p in all_pw if any(ch in digits for ch in p)]
formula_c = (5 ** 4) - (3 ** 4)
print("Part C - 4-char mini passwords from {A,B,C,0,1} with &gt;= 1 digit:")
print(f"  Total = 5^4 = {5**4} | No digit = 3^4 = {3**4}")
print(f"  At least 1 digit = {formula_c} | brute-force = {len(valid_pw)}")</code></pre>
<div class="out">Part A - 8-bit strings starting with '1' OR ending with '00':
  |A| (starts with 1)  = 128 (formula: 2^7 = 128)
  |B| (ends with 00)   = 64 (formula: 2^6 = 64)
  |A intersect B|      = 32 (formula: 2^5 = 32)
  |A union B|          = 160 (formula: 128 + 64 - 32 = 160)
Part B1 - Integers in [1, 300] divisible by 6 OR 10:
  lcm(6, 10) = 30
  Formula: 300//6 + 300//10 - 300//30 = 50 + 30 - 10 = 70
  Brute-force count = 70
Part B2 - Integers in [100, 500] NOT divisible by BOTH 4 and 6:
  Total integers = 500 - 100 + 1 = 401
  Divisible by lcm(4, 6) = 12 in [100, 500]: 500//12 - 99//12 = 41 - 8 = 33
  Complement count = 368 | brute-force = 368
Part C - 4-char mini passwords from {A,B,C,0,1} with &gt;= 1 digit:
  Total = 5^4 = 625 | No digit = 3^4 = 81
  At least 1 digit = 544 | brute-force = 544</div>

<h4>Ví dụ 3 (Khá — Ngang đề FE) — Xếp bàn tròn, sơ đồ cây và đếm vòng lặp lồng</h4>
<p><strong>Đề bài:</strong><br>
(A) Có bao nhiêu cách xếp 5 sinh viên khác nhau (<code>A, B, C, D, E</code>) ngồi quanh một bàn tròn sao cho hai cách ngồi coi là như nhau nếu mỗi bạn vẫn có đúng người bên trái và bên phải giống hệt nhau?<br>
(B) Dùng sơ đồ cây tìm: (B1) số chuỗi bit độ dài 4 KHÔNG có hai bit <code>1</code> liền nhau, và (B2) số kịch bản kết quả của loạt trận Best-of-3 (đội nào thắng 2 trận trước thì dừng).<br>
(C) Đếm chính xác số lần chạy câu lệnh bên trong <code>count += 1</code> của 4 cấu trúc: (i) ba vòng lặp lồng độc lập cỡ 6, 4, 3; (ii) hai vòng lặp nối tiếp cỡ 6 và 4; (iii) vòng lặp phụ thuộc <code>1 ≤ i ≤ j ≤ 8</code>; và (iv) vòng lặp cặp nghiêm ngặt <code>1 ≤ i &lt; j ≤ 8</code>.</p>
<p><strong>Tính tay từng bước:</strong><br>
(A) Xếp thẳng hàng 5 người: <code>5! = 120</code> cách. Mỗi cách ngồi bàn tròn ứng với <strong>đúng 5 phép xoay</strong> giống hệt nhau.<br>
&nbsp; &nbsp; Theo Quy tắc chia: <code>5! / 5 = 120 / 5 =</code> <strong><code>24</code></strong> cách ngồi bàn tròn phân biệt.<br>
(B1) Vẽ cây theo từng bit (chỉ cho rẽ nhánh <code>1</code> sau <code>0</code>): nhánh bắt đầu bằng <code>0</code> cho 5 lá (<code>0000, 0001, 0010, 0100, 0101</code>); nhánh bắt đầu bằng <code>1</code> buộc bit thứ 2 là <code>0</code> nên cho 3 lá (<code>1000, 1001, 1010</code>) ⇒ <code>5 + 3 =</code> <strong><code>8</code></strong> chuỗi.<br>
(B2) Cây Best-of-3 dừng ngay khi một đội chạm 2 trận thắng: 2 kịch bản kết thúc ở trận 2 (<code>AA, BB</code>) + 4 kịch bản kết thúc ở trận 3 (<code>ABA, ABB, BAA, BAB</code>) ⇒ <strong><code>6</code></strong> kịch bản.<br>
(C) (i) Quy tắc nhân: <code>6 · 4 · 3 =</code> <strong><code>72</code></strong>; (ii) Quy tắc cộng: <code>6 + 4 =</code> <strong><code>10</code></strong>; (iii) Quy tắc cộng: <code>8 + 7 + 6 + 5 + 4 + 3 + 2 + 1 = 8 · 9 / 2 =</code> <strong><code>36</code></strong>; (iv) Quy tắc trừ + chia: <code>(8<sup>2</sup> − 8) / 2 = 56 / 2 =</code> <strong><code>28</code></strong>.<br>
<strong>Kết luận:</strong> Hãy xem Python gom toàn bộ 120 hoán vị thẳng hàng thành đúng 24 nhóm, mà mọi nhóm đều có <strong>đúng 5 hoán vị</strong> — kiểm chứng trực tiếp điều kiện chia đều của Quy tắc chia!</p>

<pre><code class="language-python">import itertools
import math

# Phan A: Quy tac chia - xep 5 nguoi quanh ban tron
people = ['A', 'B', 'C', 'D', 'E']
linear_perms = list(itertools.permutations(people))

def canonical_circle(seq):
    idx = seq.index('A')
    return seq[idx:] + seq[:idx]

groups = {}
for p in linear_perms:
    groups.setdefault(canonical_circle(p), []).append(p)

group_sizes = set(len(v) for v in groups.values())
print("Part A - Circular seating of 5 people (Division Rule):")
print(f"  Linear permutations 5! = {len(linear_perms)}")
print(f"  Rotations per circular seating (all equal) = {sorted(group_sizes)}")
print(f"  Distinct circular seatings = 5! / 5 = {len(groups)} (formula: {math.factorial(5) // 5})")

# Phan B1: So do cay - chuoi bit do dai 4 KHONG co hai bit '1' lien nhau
def tree_no_consec_ones(n, prefix=''):
    if len(prefix) == n:
        return [prefix]
    leaves = tree_no_consec_ones(n, prefix + '0')
    if not prefix.endswith('1'):
        leaves += tree_no_consec_ones(n, prefix + '1')
    return leaves

valid_bits_4 = tree_no_consec_ones(4)
print("Part B1 - Tree diagram: 4-bit strings with NO consecutive 1s:")
print(f"  Leaves ({len(valid_bits_4)}): {', '.join(valid_bits_4)}")

# Phan B2: So do cay - giai dau Best-of-3 (thang 2 tran la dung)
def tree_best_of_3(path='', wins_a=0, wins_b=0):
    if wins_a == 2 or wins_b == 2:
        return [path]
    return (
        tree_best_of_3(path + 'A', wins_a + 1, wins_b)
        + tree_best_of_3(path + 'B', wins_a, wins_b + 1)
    )

outcomes = tree_best_of_3()
print("Part B2 - Tree diagram: Best-of-3 tournament (first to 2 wins):")
print(f"  Total outcomes ({len(outcomes)}): {', '.join(outcomes)}")

# Phan C: Dem so lan chay vong lap trong code
c_indep = sum(1 for _ in range(1, 7) for _ in range(1, 5) for _ in range(1, 4))
c_seq = sum(1 for _ in range(1, 7)) + sum(1 for _ in range(1, 5))
c_dep_le = sum(1 for i in range(1, 9) for j in range(i, 9))
c_dep_lt = sum(1 for i in range(1, 9) for j in range(i + 1, 9))
print("Part C - Counting loop executions:")
print(f"  Nested independent (6 x 4 x 3)   : count = {c_indep} | formula = {6*4*3}")
print(f"  Sequential loops (6 + 4)         : count = {c_seq} | formula = {6+4}")
print(f"  Dependent 1 &lt;= i &lt;= j &lt;= 8       : count = {c_dep_le} | formula = {8*9//2}")
print(f"  Strict pairs 1 &lt;= i &lt; j &lt;= 8     : count = {c_dep_lt} | formula = {(8*8 - 8)//2}")</code></pre>
<div class="out">Part A - Circular seating of 5 people (Division Rule):
  Linear permutations 5! = 120
  Rotations per circular seating (all equal) = [5]
  Distinct circular seatings = 5! / 5 = 24 (formula: 24)
Part B1 - Tree diagram: 4-bit strings with NO consecutive 1s:
  Leaves (8): 0000, 0001, 0010, 0100, 0101, 1000, 1001, 1010
Part B2 - Tree diagram: Best-of-3 tournament (first to 2 wins):
  Total outcomes (6): AA, ABA, ABB, BAA, BAB, BB
Part C - Counting loop executions:
  Nested independent (6 x 4 x 3)   : count = 72 | formula = 72
  Sequential loops (6 + 4)         : count = 10 | formula = 10
  Dependent 1 &lt;= i &lt;= j &lt;= 8       : count = 36 | formula = 36
  Strict pairs 1 &lt;= i &lt; j &lt;= 8     : count = 28 | formula = 28</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Khi mới học lần đầu, đừng bao giờ học vẹt công thức rồi hy vọng mình đúng — thư viện chuẩn Python (<code>itertools</code> và <code>math</code>) cho phép bạn <strong>nhìn thấy tận mắt</strong> từng phần tử đang được đếm! Hãy lưu chương trình tổng hợp dưới đây thành tệp <code>counting_lab.py</code>, rồi mở Terminal chạy: <code>python3 counting_lab.py</code> (trên Mac/Linux) hoặc <code>py counting_lab.py</code> (trên Windows). Chương trình cho bạn thấy 4 điều cùng lúc: (1) chính xác những chuỗi bit nào bị đếm 2 lần trong bẫy đếm trùng, (2) bảng gom nhóm 24 hoán vị thành 6 cách ngồi bàn tròn cho 4 người, (3) biểu đồ thanh ASCII minh hoạ tốc độ phình không gian mật khẩu theo quy tắc nhân (với mốc giả định minh hoạ <code>10<sup>9</sup></code> lần thử/giây), và (4) bảng so sánh số lượt chạy 4 kiểu vòng lặp.</p>

<pre><code class="language-python">import itertools
import math

print("=== 1. VISUALIZING OVERCOUNTING (4-bit strings: start '1' OR end '00') ===")
bits4 = [''.join(t) for t in itertools.product('01', repeat=4)]
A = [s for s in bits4 if s.startswith('1')]
B = [s for s in bits4 if s.endswith('00')]
AB = [s for s in bits4 if s.startswith('1') and s.endswith('00')]
U = [s for s in bits4 if s.startswith('1') or s.endswith('00')]
print(f"A (starts with 1, |A|={len(A)}): {', '.join(A)}")
print(f"B (ends with 00,  |B|={len(B)}): {', '.join(B)}")
print(f"A intersect B     (|AB|={len(AB)}): {', '.join(AB)}  &lt;-- counted TWICE in |A|+|B|")
print(f"A union B         (|U|={len(U)}): {', '.join(U)}")
print(f"Check: |A| + |B| - |A intersect B| = {len(A)} + {len(B)} - {len(AB)} = {len(U)}")

print("")
print("=== 2. DIVISION RULE: 4 PEOPLE AROUND A CIRCULAR TABLE (24 / 4 = 6) ===")
perms4 = list(itertools.permutations(['A', 'B', 'C', 'D']))
circ4 = {}
for p in perms4:
    idx = p.index('A')
    canon = ''.join(p[idx:] + p[:idx])
    circ4.setdefault(canon, []).append(''.join(p))

for idx, (canon, rots) in enumerate(sorted(circ4.items()), 1):
    print(f"  Seating {idx} ({canon}): 4 rotations -&gt; {', '.join(rots)}")
print(f"Total distinct seatings = {len(perms4)} / 4 = {len(circ4)}")

print("")
print("=== 3. PASSWORD KEYSPACE &amp; HYPOTHETICAL BRUTE-FORCE (10^9 guesses/sec) ===")
# Gia dinh minh hoa: may thu 1 ty mat khau/giay
guesses_per_sec = 10 ** 9
schemes = [
    ("4-digit PIN (10^4)", 10 ** 4),
    ("6-digit OTP (10^6)", 10 ** 6),
    ("6 lowercase (26^6)", 26 ** 6),
    ("8 lowercase (26^8)", 26 ** 8),
    ("8 alphanum  (62^8)", 62 ** 8),
    ("8 printable (94^8)", 94 ** 8),
]
for label, space in schemes:
    secs = space / guesses_per_sec
    log10_val = math.log10(space)
    bar = '#' * int(round(log10_val * 2))
    if secs &lt; 1:
        t_str = f"{secs * 1000:.4f} ms"
    elif secs &lt; 3600:
        t_str = f"{secs:.2f} s"
    elif secs &lt; 86400 * 365:
        t_str = f"{secs / 86400:.2f} days"
    else:
        t_str = f"{secs / (86400 * 365.25):.1f} years"
    print(f"  {label:&lt;19} | 10^{log10_val:5.2f} | {bar:&lt;32} | max {t_str}")

print("")
print("=== 4. LOOP EXECUTION COUNTS (Product vs Sum vs Dependent) ===")
print("  n | Seq (n+n) | Indep (n*n) | Dep i&lt;=j (n(n+1)/2) | Strict i&lt;j (n(n-1)/2)")
for n in range(1, 7):
    seq = sum(1 for _ in range(n)) + sum(1 for _ in range(n))
    indep = sum(1 for _ in range(n) for _ in range(n))
    dep_le = sum(1 for i in range(1, n + 1) for j in range(i, n + 1))
    dep_lt = sum(1 for i in range(1, n + 1) for j in range(i + 1, n + 1))
    print(f"  {n} | {seq:9d} | {indep:11d} | {dep_le:19d} | {dep_lt:21d}")</code></pre>
<div class="out">=== 1. VISUALIZING OVERCOUNTING (4-bit strings: start '1' OR end '00') ===
A (starts with 1, |A|=8): 1000, 1001, 1010, 1011, 1100, 1101, 1110, 1111
B (ends with 00,  |B|=4): 0000, 0100, 1000, 1100
A intersect B     (|AB|=2): 1000, 1100  &lt;-- counted TWICE in |A|+|B|
A union B         (|U|=10): 0000, 0100, 1000, 1001, 1010, 1011, 1100, 1101, 1110, 1111
Check: |A| + |B| - |A intersect B| = 8 + 4 - 2 = 10

=== 2. DIVISION RULE: 4 PEOPLE AROUND A CIRCULAR TABLE (24 / 4 = 6) ===
  Seating 1 (ABCD): 4 rotations -&gt; ABCD, BCDA, CDAB, DABC
  Seating 2 (ABDC): 4 rotations -&gt; ABDC, BDCA, CABD, DCAB
  Seating 3 (ACBD): 4 rotations -&gt; ACBD, BDAC, CBDA, DACB
  Seating 4 (ACDB): 4 rotations -&gt; ACDB, BACD, CDBA, DBAC
  Seating 5 (ADBC): 4 rotations -&gt; ADBC, BCAD, CADB, DBCA
  Seating 6 (ADCB): 4 rotations -&gt; ADCB, BADC, CBAD, DCBA
Total distinct seatings = 24 / 4 = 6

=== 3. PASSWORD KEYSPACE &amp; HYPOTHETICAL BRUTE-FORCE (10^9 guesses/sec) ===
  4-digit PIN (10^4)  | 10^ 4.00 | ########                         | max 0.0100 ms
  6-digit OTP (10^6)  | 10^ 6.00 | ############                     | max 1.0000 ms
  6 lowercase (26^6)  | 10^ 8.49 | #################                | max 308.9158 ms
  8 lowercase (26^8)  | 10^11.32 | #######################          | max 208.83 s
  8 alphanum  (62^8)  | 10^14.34 | #############################    | max 2.53 days
  8 printable (94^8)  | 10^15.79 | ################################ | max 70.55 days

=== 4. LOOP EXECUTION COUNTS (Product vs Sum vs Dependent) ===
  n | Seq (n+n) | Indep (n*n) | Dep i&lt;=j (n(n+1)/2) | Strict i&lt;j (n(n-1)/2)
  1 |         2 |           1 |                   1 |                     0
  2 |         4 |           4 |                   3 |                     1
  3 |         6 |           9 |                   6 |                     3
  4 |         8 |          16 |                  10 |                     6
  5 |        10 |          25 |                  15 |                    10
  6 |        12 |          36 |                  21 |                    15</div>

<h3>🎯 Đề thi hay hỏi</h3>
<p><strong>Phạm vi thi cần nhớ:</strong> Nguyên lý đếm cơ bản (FLM 5.1 / Rosen 6.1) ra thi ở CẢ <strong>Progress Test 1 (Buổi 18)</strong> lẫn <strong>Final Exam (CLO6)</strong>! Đối chiếu các bộ đề thật MAD101 cho thấy 5 dạng câu hỏi xuất hiện thường xuyên: (1) đếm số hàm đơn ánh giữa hai tập hợp gài sẵn phần tử viết lặp, (2) số đơn ánh khi tập nguồn nhiều phần tử hơn tập đích (đáp số <code>0</code> ngay lập tức), (3) số nguyên dương không vượt quá <code>N</code> chia hết cho <code>a</code> HOẶC <code>b</code>, (4) số nguyên trong đoạn đóng <code>[L, R]</code> KHÔNG chia hết cho CẢ <code>a</code> và <code>b</code>, và (5) đếm chuỗi chữ số/chuỗi bit có điều kiện số lần xuất hiện chính xác hoặc bắt đầu/kết thúc bằng mẫu cho trước.</p>

<p><strong>Bảng giải mã từ khoá tiếng Anh trong đề thi MAD101 (dành riêng cho bạn yếu tiếng Anh):</strong></p>
<table>
  <thead>
    <tr><th>Từ khoá tiếng Anh trong đề</th><th>Nghĩa tiếng Việt &amp; tín hiệu toán học</th><th>Quy tắc / công thức cần dùng</th></tr>
  </thead>
  <tbody>
    <tr><td><em>"followed by"</em>, <em>"and"</em>, <em>"each has … choices"</em></td><td>Nối tiếp bởi / và — các bước bắt buộc liên tiếp</td><td><strong>Quy tắc nhân</strong></td></tr>
    <tr><td><em>"either … or …"</em> (rời nhau)</td><td>Hoặc cái này hoặc cái kia (không giao nhau)</td><td><strong>Quy tắc cộng</strong></td></tr>
    <tr><td><em>"… or …"</em> (có thể trùng)</td><td>Hợp của hai nhóm có phần tử chung</td><td><strong>Quy tắc trừ</strong>: <code>|A| + |B| − |A ∩ B|</code></td></tr>
    <tr><td><em>"at least one"</em></td><td>Ít nhất một cái</td><td><strong>Phần bù</strong>: <code>Tổng − (không có cái nào)</code></td></tr>
    <tr><td><em>"not exceeding N"</em></td><td>Không vượt quá <code>N</code> (tức <code>1 ≤ x ≤ N</code>, CÓ lấy <code>N</code>!)</td><td><code>⌊N / d⌋</code></td></tr>
    <tr><td><em>"between L and R, inclusive"</em></td><td>Từ <code>L</code> tới <code>R</code> tính cả hai đầu (<code>L ≤ x ≤ R</code>)</td><td>Tổng = <code>R − L + 1</code>; số bội = <code>⌊R/d⌋ − ⌊(L−1)/d⌋</code></td></tr>
    <tr><td><em>"NOT divisible by BOTH a and b"</em></td><td>KHÔNG chia hết cho CẢ <code>a</code> và <code>b</code></td><td><code>Tổng − |A ∩ B|</code> (KHÁC "neither … nor"!)</td></tr>
    <tr><td><em>"one-to-one functions from Y to X"</em></td><td>Hàm đơn ánh từ nguồn <code>Y</code> vào đích <code>X</code></td><td><code>0</code> nếu <code>|Y| &gt; |X|</code>; ngược lại <code>|X|(|X|−1)…(|X|−|Y|+1)</code></td></tr>
    <tr><td><em>"distinct"</em> / <em>"without repetition"</em></td><td>Phân biệt / không lặp lại</td><td>Thừa số giảm dần <code>n, n−1, n−2, …</code></td></tr>
    <tr><td><em>"around a circular table"</em> (xoay coi như nhau)</td><td>Xếp quanh bàn tròn (<code>n</code> phép xoay trùng 1 cách)</td><td><strong>Quy tắc chia</strong>: <code>n! / n = (n − 1)!</code> (thử nhanh: <code>n = 1, 2 ⇒ 1</code>; <code>n = 3 ⇒ 2</code>)</td></tr>
  </tbody>
</table>

<p><strong>Sáu câu trắc nghiệm kiểu đề thật (mọi đáp số đều đã kiểm bằng Python ngay bên dưới):</strong></p>
<ol>
  <li><strong>Câu 1:</strong> Cho <code>X = {∅, {∅}, {a, b}, {b, a}, c}</code> và <code>Y = {1, {2, 2}, 1, 3}</code>. Có bao nhiêu hàm đơn ánh (one-to-one) từ <code>Y</code> vào <code>X</code>?<br>
    A. 60 &nbsp;|&nbsp; B. 24 &nbsp;|&nbsp; C. 64 &nbsp;|&nbsp; D. 0<br>
    <strong>Đáp án: B (24).</strong> Rút gọn hai tập trước: <code>{a, b} = {b, a}</code> nên <code>X = {∅, {∅}, {a, b}, c}</code> có <code>|X| = 4</code>; <code>Y = {1, {2}, 3}</code> có <code>|Y| = 3</code>. Số đơn ánh từ <code>Y</code> vào <code>X</code> là <code>4 · 3 · 2 = 24</code>. <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> A (<code>60 = 5·4·3</code>) quên rằng <code>{a, b}</code> và <code>{b, a}</code> là cùng một tập; C (<code>64 = 4<sup>3</sup></code>) đếm TẤT CẢ hàm thay vì đơn ánh; D (<code>0</code>) do nhầm nguồn–đích: tính số đơn ánh từ <code>X</code> (4 phần tử) vào <code>Y</code> (3 phần tử), gặp <code>4 &gt; 3</code> nên bằng <code>0</code>.</li>
  <li><strong>Câu 2:</strong> Có bao nhiêu hàm đơn ánh từ một tập có 6 phần tử vào một tập có 4 phần tử?<br>
    A. 0 &nbsp;|&nbsp; B. 24 &nbsp;|&nbsp; C. 360 &nbsp;|&nbsp; D. 4096<br>
    <strong>Đáp án: A (0).</strong> Miền xác định có <code>m = 6 &gt; n = 4</code> (đối miền). Không thể chia 4 đầu ra riêng biệt cho 6 đầu vào. <em>Vì sao phương án nhiễu sai:</em> C (<code>360 = 6·5·4·3</code>) đảo ngược nguồn và đích; D (<code>4096 = 4<sup>6</sup></code>) đếm mọi hàm chứ không phải đơn ánh.</li>
  <li><strong>Câu 3:</strong> Có bao nhiêu số nguyên dương không vượt quá <code>240</code> chia hết cho <code>6</code> HOẶC <code>8</code>?<br>
    A. 70 &nbsp;|&nbsp; B. 65 &nbsp;|&nbsp; C. 60 &nbsp;|&nbsp; D. 59<br>
    <strong>Đáp án: C (60).</strong> Tính <code>lcm(6, 8) = 24</code>. Đáp số = <code>⌊240/6⌋ + ⌊240/8⌋ − ⌊240/24⌋ = 40 + 30 − 10 = 60</code>. <em>Vì sao phương án nhiễu sai:</em> A (<code>70</code>) quên trừ giao; B (<code>65 = 40 + 30 − ⌊240/48⌋</code>) mắc bẫy nhân <code>6 · 8 = 48</code> thay vì lấy <code>lcm(6, 8) = 24</code>; D (<code>59</code>) đọc nhầm "not exceeding 240" thành nhỏ hơn hẳn 240.</li>
  <li><strong>Câu 4:</strong> Có bao nhiêu số nguyên từ <code>100</code> đến <code>999</code> (tính cả hai đầu, inclusive) KHÔNG chia hết cho CẢ <code>5</code> và <code>9</code>?<br>
    A. 640 &nbsp;|&nbsp; B. 878 &nbsp;|&nbsp; C. 879 &nbsp;|&nbsp; D. 880<br>
    <strong>Đáp án: D (880).</strong> Tổng số nguyên trong <code>[100, 999]</code> là <code>999 − 100 + 1 = 900</code>. Chia hết cho cả 5 và 9 ⇔ chia hết cho <code>lcm(5, 9) = 45</code>. Số bội của 45 trong <code>[100, 999]</code> = <code>⌊999/45⌋ − ⌊99/45⌋ = 22 − 2 = 20</code>. Phần bù = <code>900 − 20 = 880</code>. <em>Vì sao phương án nhiễu sai:</em> A (<code>640</code>) giải nhầm sang "không chia hết cho 5 cũng không chia hết cho 9" (neither 5 nor 9); B (<code>878</code>) quên trừ đi <code>⌊99/45⌋ = 2</code> bội nhỏ hơn 100; C (<code>879</code>) quên cộng 1 khi tính tổng số phần tử đoạn <code>[100, 999]</code>.</li>
  <li><strong>Câu 5:</strong> Có bao nhiêu chuỗi gồm 5 chữ số thập phân (<code>0–9</code>) chứa ĐÚNG bốn chữ số <code>7</code>?<br>
    A. 50 &nbsp;|&nbsp; B. 45 &nbsp;|&nbsp; C. 44 &nbsp;|&nbsp; D. 36<br>
    <strong>Đáp án: B (45).</strong> Chọn 1 trong 5 vị trí đặt chữ số khác <code>7</code> (<code>5</code> cách), rồi chọn chữ số đó khác <code>7</code> từ <code>{0,1,2,3,4,5,6,8,9}</code> (<code>9</code> cách) ⇒ <code>5 · 9 = 45</code>. <em>Vì sao phương án nhiễu sai:</em> A (<code>50 = 5·10</code>) quên loại chữ số <code>7</code> ở vị trí thứ 5 (ra chuỗi năm số 7); C (<code>44 = 45 − 1</code>) tự ý cấm số <code>0</code> ở đầu (loại mất chuỗi <code>07777</code>) dù đề hỏi <em>chuỗi chữ số (strings of decimal digits)</em> chứ không phải số tự nhiên 5 chữ số; D (<code>36 = 4·9</code>) quên mất vị trí thứ 5 cho chữ số khác <code>7</code> (chỉ xét 4 vị trí).</li>
  <li><strong>Câu 6:</strong> Có bao nhiêu chuỗi 7 bit bắt đầu bằng <code>1</code> HOẶC kết thúc bằng <code>00</code>?<br>
    A. 96 &nbsp;|&nbsp; B. 88 &nbsp;|&nbsp; C. 80 &nbsp;|&nbsp; D. 48<br>
    <strong>Đáp án: C (80).</strong> <code>|A| = 2<sup>6</sup> = 64</code>, <code>|B| = 2<sup>5</sup> = 32</code>, <code>|A ∩ B| = 2<sup>4</sup> = 16</code> ⇒ <code>64 + 32 − 16 = 80</code>. <em>Vì sao phương án nhiễu sai:</em> A (<code>96 = 64 + 32</code>) quên trừ giao; B (<code>88</code>) trừ nhầm <code>2<sup>3</sup> = 8</code> do đếm sai số bit tự do trong <code>1 _ _ _ _ 0 0</code>; D (<code>48 = 64 − 16</code>) tính nhầm hiệu <code>|A − B|</code> thay vì hợp <code>|A ∪ B|</code>.</li>
</ol>

<pre><code class="language-python">import itertools
import math

X = ['empty', '{empty}', '{a,b}', 'c']
Y = ['1', '{2}', '3']
q1_inj = [f for f in itertools.product(X, repeat=len(Y)) if len(set(f)) == len(Y)]
print(f"Q1: |X|={len(X)}, |Y|={len(Y)} -&gt; one-to-one Y-&gt;X = {len(q1_inj)} (Answer: B)")

q2_inj = [f for f in itertools.product(range(4), repeat=6) if len(set(f)) == 6]
print(f"Q2: 6 elements -&gt; 4 elements one-to-one = {len(q2_inj)} (Answer: A)")

q3_list = [x for x in range(1, 241) if x % 6 == 0 or x % 8 == 0]
print(f"Q3: &lt;=240 divisible by 6 or 8 = {len(q3_list)} [lcm(6,8)={math.lcm(6,8)}] (Answer: C)")

q4_list = [x for x in range(100, 1000) if not (x % 5 == 0 and x % 9 == 0)]
q4_neither = [x for x in range(100, 1000) if (x % 5 != 0 and x % 9 != 0)]
print(f"Q4: [100,999] NOT divisible by both 5 and 9 = {len(q4_list)} [trap 'neither'={len(q4_neither)}] (Answer: D)")

q5_list = [s for s in itertools.product('0123456789', repeat=5) if s.count('7') == 4]
print(f"Q5: 5-digit strings with exactly four 7s = {len(q5_list)} (Answer: B)")

q6_list = [s for s in (''.join(t) for t in itertools.product('01', repeat=7)) if s.startswith('1') or s.endswith('00')]
print(f"Q6: 7-bit strings start '1' or end '00' = {len(q6_list)} (Answer: C)")</code></pre>
<div class="out">Q1: |X|=4, |Y|=3 -&gt; one-to-one Y-&gt;X = 24 (Answer: B)
Q2: 6 elements -&gt; 4 elements one-to-one = 0 (Answer: A)
Q3: &lt;=240 divisible by 6 or 8 = 60 [lcm(6,8)=24] (Answer: C)
Q4: [100,999] NOT divisible by both 5 and 9 = 880 [trap 'neither'=640] (Answer: D)
Q5: 5-digit strings with exactly four 7s = 45 (Answer: B)
Q6: 7-bit strings start '1' or end '00' = 80 (Answer: C)</div>

<div class="callout ok"><strong>Mẹo tự kiểm 30 giây trong phòng thi:</strong> (1) <strong>Thử <code>n</code> nhỏ:</strong> phân vân công thức <code>2<sup>n−1</sup> + 2<sup>n−2</sup> − 2<sup>n−3</sup></code>? Thử ngay <code>n = 3</code> (liệt kê tay 8 chuỗi bit chỉ tốn 5 giây: <code>000, 100, 101, 110, 111</code> → đúng 5 chuỗi; công thức <code>4 + 2 − 1 = 5</code> ✓). (2) <strong>Kiểm biên hợp lý:</strong> <code>|A ∪ B|</code> luôn nằm trong đoạn <code>[max(|A|, |B|), |A| + |B|]</code> và không bao giờ lớn hơn tổng tập vũ trụ <code>|U|</code>. (3) <strong>Kiểm đơn ánh:</strong> hễ thấy <code>|Nguồn| &gt; |Đích|</code> thì khoanh ngay <code>0</code>!</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Độ mạnh mật khẩu, OTP &amp; góc kẻ xấu (tấn công vét cạn — Brute-Force):</strong> Mọi hệ thống đăng nhập đều dùng Quy tắc nhân để đo <strong>không gian khoá (keyspace)</strong>. Xét luồng đăng nhập / đặt lại mật khẩu trên <code>cuongthai.com</code> (số giả định để minh hoạ): một mã OTP 6 chữ số gửi qua email chỉ có <code>10<sup>6</sup> = 1,000,000</code> khả năng. Nếu API xác thực OTP quên gắn giới hạn số lần thử (rate limit), kẻ xấu chỉ cần viết script gửi yêu cầu liên tục là vét cạn trọn 1 triệu mã — hoặc nếu lộ cơ sở dữ liệu băm mà mật khẩu người dùng chỉ dài 8 chữ thường (<code>26<sup>8</sup> ≈ 2.09 · 10<sup>11</sup></code>), dàn GPU hiện đại có thể dò ra ngoại tuyến! Vì vậy backend Node.js / Express hay Spring Boot ngoài thực tế luôn kết hợp <strong>ba lớp phòng thủ</strong>: (1) sinh token đặt lại mật khẩu thật dài bằng bộ sinh ngẫu nhiên mật mã (ví dụ 32 byte = <code>2<sup>256</sup></code> khả năng qua <code>crypto.randomBytes(32)</code>), (2) rate limit + khoá tạm + thời hạn ngắn cho OTP (ví dụ tối đa 5 lần thử / 5 phút), và (3) dùng hàm băm chậm chuyên dụng cho mật khẩu (Argon2id / bcrypt). Muốn học sâu về không gian khoá, entropy và mô hình kẻ tấn công, xem tiếp <a href="/courses/applied-cryptography/learn?lessonSlug=crypto-1-4-do-an-toan">Applied Cryptography · Bài 1.4</a>.</li>
  <li><strong>Thiết kế link rút gọn (URL shortener) &amp; mã đơn hàng bằng Base62:</strong> Khi thiết kế link ngắn dạng <code>cuongthai.com/s/a9K3xZ</code> dùng bảng 62 ký tự Base62 (<code>a–z, A–Z, 0–9</code>), Quy tắc nhân trả lời ngay sức chứa: 6 ký tự cho <code>62<sup>6</sup> = 56,800,235,584</code> (~56.8 tỷ link), và chỉ cần thêm 1 ký tự nữa là sức chứa nhân lên 62 lần thành <code>62<sup>7</sup> = 3,521,614,606,208</code> (~3.52 nghìn tỷ link)!</li>
  <li><strong>Ma trận kiểm thử (QA Test Matrix) &amp; bùng nổ tổ hợp:</strong> Kiểm thử một tính năng web trên 4 trình duyệt × 3 hệ điều hành × 4 vai trò tài khoản × 2 giao diện sáng/tối × 3 trạng thái thanh toán lập tức đẻ ra <code>4 · 3 · 4 · 2 · 3 = 288</code> tổ hợp theo Quy tắc nhân — giải thích vì sao đội QA không thể bấm tay hết mọi tổ hợp mà phải dùng kiểm thử tự động (CI) hoặc kỹ thuật pairwise testing.</li>
  <li><strong>Kiến thức này nối thẳng sang các môn tiếp theo:</strong> Ở môn <a href="/academy/courses/statistics-and-probability">MAS291 (Xác suất thống kê)</a>, xác suất cổ điển chính là <code>P(E) = |E| / |S|</code> — cả tử số lẫn mẫu số đều tính bằng đúng 5 quy tắc của bài này! Còn ở <a href="/academy/courses/data-structures-and-algorithms">CSD201</a> và <a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-1-mau">Coding Interview Prep · Bài 8.1 (Quay lui)</a>, thuật toán quay lui (backtracking) thực chất chính là viết code duyệt một <strong>sơ đồ cây</strong> và cắt sớm các nhánh sai.</li>
</ul>

<div class="note-ct"><strong>Ghi chú dự án cuongthai.com (số giả định):</strong> Giả sử bộ sinh mã giảm giá (voucher) của <code>cuongthai.com</code> tạo mã dài 8 ký tự gồm chữ hoa và chữ số nhưng loại bỏ 4 ký tự dễ nhìn nhầm là <code>0, O, 1, I</code> (còn đúng <code>36 − 4 = 32</code> ký tự rõ ràng cho mỗi vị trí). Theo Quy tắc nhân, không gian mã là <code>32<sup>8</sup> = 2<sup>40</sup> = 1,099,511,627,776</code> (~1.1 nghìn tỷ mã). Kể cả khi có 10,000 mã đang hoạt động cùng lúc, xác suất một kẻ xấu đoán mò trúng mã trong 1 lần thử vẫn nhỏ hơn 1 phần 100 triệu — kết hợp rate limit là chặn đứng hoàn toàn tấn công vét cạn.</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Hệ thống rút gọn URL dùng bảng Base62 cần tối thiểu bao nhiêu ký tự để chứa 100 tỷ đường dẫn duy nhất?"</strong><br>
    <em>Trả lời ngắn:</em> Theo Quy tắc nhân, <code>k</code> ký tự Base62 tạo được <code>62<sup>k</sup></code> mã. Vì <code>62<sup>6</sup> ≈ 5.68 · 10<sup>10</sup> &lt; 10<sup>11</sup></code> còn <code>62<sup>7</sup> ≈ 3.52 · 10<sup>12</sup> &gt; 10<sup>11</sup></code>, cần tối thiểu <strong>7 ký tự</strong>.</li>
  <li><strong>"Hai vòng lặp lồng <code>for (i = 0; i &lt; n; i++) for (j = i + 1; j &lt; n; j++)</code> duyệt qua chính xác bao nhiêu cặp, và liên hệ gì với nguyên lý đếm?"</strong><br>
    <em>Trả lời ngắn:</em> Đúng <strong><code>n(n − 1) / 2</code></strong> cặp — có thể tính bằng Quy tắc cộng <code>(n − 1) + (n − 2) + … + 1</code>, hoặc lấy tổng <code>n<sup>2</sup></code> cặp có thứ tự, trừ đi <code>n</code> cặp đường chéo <code>i = j</code> (Quy tắc trừ), rồi chia 2 vì mỗi cặp không thứ tự <code>{i, j}</code> xuất hiện 2 lần (Quy tắc chia). Độ phức tạp là <code>Θ(n<sup>2</sup>)</code>.</li>
  <li><strong>"Làm sao đếm số nguyên trong đoạn <code>[1, N]</code> chia hết cho <code>a</code> hoặc <code>b</code> trong thời gian <code>O(1)</code> mà không dùng vòng lặp?"</strong><br>
    <em>Trả lời ngắn:</em> Dùng bao hàm–loại trừ: <code>N // a + N // b - N // lcm(a, b)</code>, và phải tính <code>lcm(a, b) = (a // gcd(a, b)) * b</code> chứ không lấy <code>a * b</code> để vừa đúng khi <code>gcd(a, b) &gt; 1</code> vừa tránh tràn số nguyên!</li>
</ol>

<h3>★ Nâng cao (ngoài giáo trình — không thi phần 5.1)</h3>
<p><em>Lưu ý: Hai ý mở rộng ngắn dưới đây nằm ngoài mục Rosen 6.1 và KHÔNG thi trong phần FLM 5.1 (PT1), giúp bạn có góc nhìn rộng hơn khi làm bài nâng cao hoặc lập trình thi đấu.</em></p>
<ul>
  <li><strong>Bao hàm–loại trừ cho 3 tập hợp:</strong> Khi cần tính <code>|A ∪ B ∪ C|</code>, nếu trừ hết cả 3 giao đôi thì phần giao ba <code>A ∩ B ∩ C</code> bị trừ quá tay một lần nên phải cộng lại: <code>|A ∪ B ∪ C| = |A| + |B| + |C| − |A ∩ B| − |A ∩ C| − |B ∩ C| + |A ∩ B ∩ C|</code>. Ví dụ: số nguyên trong <code>[1, 100]</code> chia hết cho 2, 3 HOẶC 5 là <code>50 + 33 + 20 − 16 − 10 − 6 + 3 = 74</code>!</li>
  <li><strong>Vượt ra ngoài Quy tắc chia &amp; Nguyên lý chuồng bồ câu:</strong> Khi các phép xoay đối xứng không gom thành những nhóm bằng nhau (như bài tô 2 màu cho vòng 4 hạt cườm), toán tổ hợp dùng <strong>Bổ đề Burnside (Burnside's Lemma)</strong> (tính trung bình số cấu hình giữ nguyên dưới từng phép đối xứng). Ngoài ra, Rosen mục 6.2 giới thiệu <strong>Nguyên lý chuồng bồ câu (Pigeonhole Principle)</strong> ("nhốt <code>k + 1</code> chim bồ câu vào <code>k</code> chuồng thì chắc chắn có chuồng chứa ít nhất 2 con") — đó chính là căn nguyên sâu xa giải thích vì sao số đơn ánh từ <code>m</code> vào <code>n</code> phần tử luôn bằng <code>0</code> khi <code>m &gt; n</code>!</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Biển số xe nội bộ (Quy tắc nhân):</strong> Một mã xe buýt nội khu gồm 2 chữ cái in hoa <em>phân biệt</em> (<code>A–Z</code>) nối tiếp bởi 3 chữ số thập phân (<code>0–9</code>, cho phép lặp). Tính tay tổng số mã trước, rồi kiểm lại bằng Python.</li>
  <li><strong>Chuỗi bit có giao nhau (Quy tắc trừ):</strong> Tính tay xem có bao nhiêu chuỗi bit độ dài 6 bắt đầu bằng <code>01</code> HOẶC kết thúc bằng <code>10</code>. Viết 5 dòng Python dùng <code>itertools.product('01', repeat=6)</code> liệt kê vét cạn để đối chiếu.</li>
  <li><strong>Bàn tròn nhóm SWP391 (Quy tắc chia):</strong> Xếp 6 thành viên quanh một bàn tròn (chỉ tính vị trí tương đối trái–phải). Tính tay số cách xếp, rồi viết Python gom nhóm toàn bộ <code>6! = 720</code> hoán vị để xác nhận.</li>
  <li><strong>Kết hợp vòng lặp trong code (Cộng + Nhân):</strong> Tính tay tổng số lần thực thi câu lệnh <code>x += 1</code> khi chương trình chạy vòng lặp lồng độc lập <code>for i in 1..5: for j in 1..4: x += 1</code> rồi nối tiếp ngay sau đó là vòng lặp phụ thuộc <code>for p in 1..6: for q in p..6: x += 1</code>. Chạy thật bằng Python để kiểm chứng.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả kết quả tính tay trên giấy LẪN output Python của bạn đều khớp chính xác: Bài 1 = <strong><code>650,000</code></strong>, Bài 2 = <strong><code>28</code></strong>, Bài 3 = <strong><code>120</code></strong>, Bài 4 = <strong><code>41</code></strong>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Product Rule (Quy tắc nhân)</span><span class="v">Công việc gồm <code>k</code> bước nối tiếp với số cách <code>n<sub>1</sub>, …, n<sub>k</sub></code> độc lập thì tổng số cách là <code>n<sub>1</sub> · … · n<sub>k</sub></code>.</span></div>
  <div class="kv"><span class="k">Sum Rule (Quy tắc cộng)</span><span class="v">Công việc có <code>k</code> phương án thay thế đôi một rời nhau với số cách <code>n<sub>1</sub>, …, n<sub>k</sub></code> thì tổng là <code>n<sub>1</sub> + … + n<sub>k</sub></code>.</span></div>
  <div class="kv"><span class="k">Subtraction Rule / Inclusion–Exclusion (Quy tắc trừ / Bao hàm–loại trừ)</span><span class="v">Công thức <code>|A ∪ B| = |A| + |B| − |A ∩ B|</code> dùng khi hai nhóm có phần tử chung để xoá bẫy đếm trùng.</span></div>
  <div class="kv"><span class="k">Complementary Counting (Đếm phần bù)</span><span class="v">Đếm gián tiếp qua <code>|Ā| = |U| − |A|</code> — cực kỳ hiệu quả cho từ khoá "ít nhất một" hoặc "không chia hết cho cả hai".</span></div>
  <div class="kv"><span class="k">Division Rule (Quy tắc chia)</span><span class="v">Nếu cách đếm cho ra <code>n</code> kết quả mà MỌI cấu hình thật đều bị lặp đúng <code>d</code> lần bằng nhau, số cấu hình thật là <code>n / d</code>.</span></div>
  <div class="kv"><span class="k">Tree Diagram (Sơ đồ cây)</span><span class="v">Sơ đồ rẽ nhánh từ gốc tới lá dùng khi số lựa chọn bước sau phụ thuộc bước trước hoặc dừng sớm; đáp số = số lá.</span></div>
  <div class="kv"><span class="k">Double Counting / Overcounting (Đếm trùng)</span><span class="v">Lỗi đếm cùng một cấu hình nhiều hơn một lần — thường xảy ra khi cộng hai nhóm có giao khác rỗng.</span></div>
  <div class="kv"><span class="k">One-to-One Function Count (Đếm số đơn ánh)</span><span class="v">Từ tập nguồn <code>m</code> phần tử vào tập đích <code>n</code> phần tử: <code>n(n − 1)…(n − m + 1)</code> nếu <code>m ≤ n</code>, và bằng <code>0</code> nếu <code>m &gt; n</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Quy tắc nhân ("VÀ" nối tiếp):</strong> Nhân <code>n<sub>1</sub> · n<sub>2</sub> · … · n<sub>k</sub></code> khi mọi bước đều phải làm và số lựa chọn từng bước cố định (biển số xe, <code>2<sup>n</sup></code> chuỗi bit, <code>n<sup>m</sup></code> hàm số, <code>n(n−1)…(n−m+1)</code> đơn ánh).</li>
  <li><strong>Quy tắc cộng ("HOẶC" rời nhau):</strong> Cộng <code>n<sub>1</sub> + n<sub>2</sub> + … + n<sub>k</sub></code> CHỈ KHI các trường hợp không giao nhau (<code>A<sub>i</sub> ∩ A<sub>j</sub> = ∅</code>); kết hợp với Quy tắc nhân bằng cách tách bài toán lớn thành các trường hợp rời nhau.</li>
  <li><strong>Quy tắc trừ &amp; Phần bù:</strong> Hễ có chồng chéo phải trừ phần giao 1 lần (<code>|A ∪ B| = |A| + |B| − |A ∩ B|</code>); với bài chia hết luôn dùng <code>lcm(a, b)</code> và dùng <code>|U| − |xấu|</code> cho "at least one" hoặc "not divisible by both".</li>
  <li><strong>Quy tắc chia:</strong> Chỉ chia <code>n / d</code> khi MỌI cấu hình thật bị đếm lặp đúng <code>d</code> lần như nhau (điển hình là xếp <code>n</code> người quanh bàn tròn: <code>n! / n = (n − 1)!</code>).</li>
  <li><strong>Sơ đồ cây &amp; Vòng lặp code:</strong> Vẽ sơ đồ cây khi bước sau phụ thuộc bước trước hoặc dừng sớm; vòng lặp lồng độc lập ứng với phép nhân, nối tiếp ứng với phép cộng, và tam giác <code>1 ≤ i ≤ j ≤ n</code> cho đúng <code>n(n + 1)/2</code> lượt.</li>
  <li><strong>Chốt hạ PT1 &amp; FE:</strong> Luôn rút gọn phần tử trùng trong tập hợp trước khi đếm hàm, cẩn thận <code>R − L + 1</code> trên đoạn đóng <code>[L, R]</code>, và dùng Python <code>itertools</code> kiểm mọi công thức với <code>n</code> nhỏ!</li>
</ul>

<a class="link-card" href="https://docs.python.org/3/library/itertools.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Thư viện chuẩn Python — itertools</span><span class="lc-sub">Tài liệu chính thức về product(), permutations(), combinations() — công cụ liệt kê vét cạn để kiểm chứng mọi bài toán đếm.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/math.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧮</span>
  <span class="lc-body"><span class="lc-title">Thư viện chuẩn Python — math (factorial, lcm, perm, comb)</span><span class="lc-sub">Tài liệu chính thức các hàm số học nguyên gồm math.lcm() và math.factorial() dùng trong bài chia hết và bàn tròn.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Bài giảng và bài tập miễn phí của MIT trình bày sâu quy tắc nhân, cộng, chia và bao hàm–loại trừ cho khoa học máy tính.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101&amp;kind=PT">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Luyện đề MAD101 Progress Test 1 (PT1) tại Phòng thi</span><span class="lc-sub">Luyện đề 15 câu bấm giờ 30 phút phủ Logic, Tập hợp–Hàm và Nguyên lý đếm cơ bản (FLM 5.1).</span></span>
</a>
</div>
`,
    },
    {
      title: "6.3 — Permutations and combinations as tools for exam counting problems|||6.3 — Hoán vị và tổ hợp: công cụ cho các bài đếm trong đề",
      slug: "mad101-d6-3-hoan-vi-to-hop",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Công cụ bổ trợ theo Rosen 6.3–6.4 cho các câu đếm trong PT và FE MAD101: hoán vị P(n, r), tổ hợp C(n, r), chuỗi bit có k số 1, chọn uỷ ban có điều kiện, nhị thức Newton và Python math.perm/math.comb.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAD101 · Chapter 6 · Lesson 6.3 · Rosen 6.3 &amp; 6.4 (Supplementary Exam Tool for FLM 5.1 / CLO6)</span>
<h2>Permutations and combinations: fast tools for every counting problem on the exam</h2>
<p class="lead">In <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">Lesson 6.2</a>, you built counting from scratch using the Product, Sum, Subtraction, and Division Rules. Now we package the two most recurring patterns into sharp, exam-ready formulas: <strong>permutations <code>P(n, r)</code></strong> (when order matters) and <strong>combinations <code>C(n, r)</code></strong> (when order does not matter). Expanding deeply on the brief summary in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-6-1-dem-to-hop">Lesson 6.1</a>, this lesson covers <strong>Kenneth Rosen Section 6.3</strong> (<em>Permutations and Combinations</em>) plus the key binomial-coefficient identities from <strong>Rosen Section 6.4</strong>, and verifies every single formula with Python's <code>math.perm</code>, <code>math.comb</code>, and <code>itertools</code>.</p>

<div class="callout warn"><strong>Syllabus note — Supplementary exam tool (Rosen 6.3–6.4):</strong> In the official FPTU MAD101 syllabus (FLM sylID 13144), Chapter 5 lists only <strong>FLM 5.1 (Basic Counting Principles — Rosen 6.1, Sessions 15–16, CLO6)</strong> and does <em>not</em> give Rosen 6.3 its own standalone topic title. However, real MAD101 Progress Tests and Final Exams repeatedly test counting patterns that are powered directly by <code>P(n, r)</code> and <code>C(n, r)</code>: counting <strong>one-to-one functions</strong> (<code>P(n, r)</code>), <strong>digit/bit strings with exactly <code>k</code> specific symbols</strong> (<code>C(n, k)</code>), <strong>maximum edges of a simple graph <code>K<sub>n</sub></code> and its complement <code>G&#39;</code></strong> (<code>C(n, 2)</code>), and <strong>subset / committee selection</strong>. Treat this lesson as your practical turbo-toolkit for both PT1 and FE (and a direct bridge to <a href="/academy/courses/statistics-and-probability">MAS291</a>).</div>

<h3>1. Permutations <code>P(n, r)</code> — when order matters</h3>
<p>Imagine an FPTU hackathon with <strong>8 student teams</strong> competing for <strong>1st place (Gold), 2nd place (Silver), and 3rd place (Bronze)</strong>. No team can win two prizes. Does order matter here? <strong>YES!</strong> Putting <em>(Team A = 1st, Team B = 2nd, Team C = 3rd)</em> is a completely different podium from <em>(Team C = 1st, Team A = 2nd, Team B = 3rd)</em>, even though the same three teams stepped onto the stage.</p>
<p>Count it with the Product Rule from <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">Lesson 6.2</a>: there are <code>8</code> choices for 1st place, then <code>7</code> remaining teams for 2nd place, then <code>6</code> remaining teams for 3rd place — total <code>8 · 7 · 6 = 336</code> podiums. Notice that <code>8 · 7 · 6</code> is simply <code>8!</code> with the tail <code>5 · 4 · 3 · 2 · 1 = 5!</code> chopped off: <code>8! / 5! = 8! / (8 − 3)!</code>. That is the exact origin of the <strong><code>r</code>-permutation</strong> formula!</p>

<div class="formula"><span class="lbl">r-Permutations (Rosen 6.3 — Theorem 1 &amp; Corollary 1)</span>An <strong><code>r</code>-permutation</strong> of a set of <code>n</code> distinct elements is an <strong>ordered arrangement</strong> of <code>r</code> elements selected <strong>without repetition</strong> from the set.<br><strong>Product form (for <code>1 ≤ r ≤ n</code>):</strong> &nbsp; <code>P(n, r) = n · (n − 1) · (n − 2) · … · (n − r + 1)</code> &nbsp; (<code>r</code> decreasing factors)<br><strong>Factorial form (for <code>0 ≤ r ≤ n</code>):</strong> &nbsp; <strong><code>P(n, r) = n! / (n − r)!</code></strong><br><strong>Special cases:</strong> &nbsp; <code>P(n, n) = n!</code> (arranging all <code>n</code> elements in a line) &nbsp;·&nbsp; <code>P(n, 0) = 1</code> (one empty arrangement, using <code>0! = 1</code>) &nbsp;·&nbsp; <code>P(n, 1) = n</code> &nbsp;·&nbsp; If <code>r &gt; n</code>, <code>P(n, r) = 0</code></div>

<div class="kv-grid">
  <div class="kv"><span class="k"><code>n!</code> (factorial)</span><span class="v">Read aloud: <em>"n factorial"</em> — product <code>n · (n − 1) · … · 2 · 1</code> for positive integer <code>n</code>, and by definition <strong><code>0! = 1</code></strong>.</span></div>
  <div class="kv"><span class="k"><code>P(n, r)</code> (Rosen notation)</span><span class="v">Read aloud: <em>"P of n comma r"</em> (also written <code><sub>n</sub>P<sub>r</sub></code> on calculators). Number of ordered arrangements of <code>r</code> distinct objects from <code>n</code> distinct objects.</span></div>
  <div class="kv"><span class="k"><code>n</code> (pool size)</span><span class="v">Total number of <strong>distinct</strong> available objects (non-negative integer).</span></div>
  <div class="kv"><span class="k"><code>r</code> (slots filled)</span><span class="v">Number of ordered positions filled without replacement (<code>0 ≤ r ≤ n</code>; if <code>r &gt; n</code>, impossible ⇒ <code>0</code>).</span></div>
</div>

<p><strong>Conditions &amp; naming note (Rosen vs. Vietnamese high-school textbooks):</strong> You may apply <code>P(n, r)</code> ONLY when three conditions hold simultaneously: (1) all <code>n</code> items are <strong>distinct</strong>, (2) selection is <strong>without repetition</strong>, and (3) <strong>order matters</strong>. Note a vocabulary difference that trips up Vietnamese students: in Vietnamese high school math, arranging all <code>n</code> items (<code>n!</code>) is called <em>hoán vị</em> while choosing and ordering <code>r &lt; n</code> items (<code>A<sub>n</sub><sup>r</sup></code>) is called <em>chỉnh hợp</em>. In <strong>Kenneth Rosen</strong> (and all English MAD101 exams), BOTH use the word <strong>permutation</strong>: arranging all <code>n</code> items is a <em>permutation</em> (<code>n!</code>) and arranging <code>r</code> of <code>n</code> items is an <strong><code>r</code>-permutation</strong> written <code>P(n, r)</code>.</p>
<p><strong>Direct bridge to Lesson 6.2 &amp; MAD101 exams:</strong> Remember counting <strong>one-to-one (injective) functions</strong> from a set <code>Y</code> of size <code>r</code> to a set <code>X</code> of size <code>n</code>? You assign <code>r</code> distinct outputs in order to the <code>r</code> elements of <code>Y</code>: <code>n · (n − 1) · … · (n − r + 1) = P(n, r)</code>! That is why every single MAD101 exam question asking for one-to-one functions from <code>Y</code> to <code>X</code> is secretly asking you to compute <code>P(|X|, |Y|)</code> (and returns <code>0</code> immediately if <code>|Y| &gt; |X|</code>)!</p>
<p><strong>"What if…?" — Allowing repetition or flipping <code>r</code> and <code>n</code>:</strong> What if a team <em>could</em> win multiple prizes (repetition allowed)? Then every slot has <code>8</code> choices ⇒ <code>8<sup>3</sup> = 512</code> (Product Rule, NOT <code>P(8, 3) = 336</code>). What if you only have <code>3</code> teams competing for <code>5</code> distinct prizes without repetition? Since <code>r = 5 &gt; n = 3</code>, there are <code>P(3, 5) = 0</code> ways — you run out of teams before filling slot 4!</p>

<h3>2. Combinations <code>C(n, r)</code> — when order does NOT matter</h3>
<p>Now keep the same <strong>8 student teams</strong>, but change the question slightly: FPTU invites <strong>3 teams</strong> to represent the campus at a regional tech expo. There is no 1st, 2nd, or 3rd place — all 3 invited teams have identical status. Is choosing <code>{Team A, Team B, Team C}</code> any different from choosing <code>{Team C, Team A, Team B}</code>? <strong>NO!</strong> They are the exact same 3-element subset.</p>
<p><strong>Intuition via the Division Rule (why we divide by <code>r!</code>):</strong> If you start with all <code>P(8, 3) = 336</code> ordered lists of 3 teams, how many times did the single unordered group <code>{A, B, C}</code> get counted? Exactly <strong><code>3! = 6</code> times</strong>: <code>ABC, ACB, BAC, BCA, CAB, CBA</code>! And EVERY group of 3 teams gets counted the exact same <code>3! = 6</code> times. By the <strong>Division Rule</strong> from <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">Lesson 6.2</a>, we simply divide out the <code>r!</code> internal reorderings: <code>P(8, 3) / 3! = 336 / 6 = 56</code> groups! That gives the fundamental identity connecting permutations and combinations:</p>

<div class="formula"><span class="lbl">r-Combinations &amp; Symmetry Identity (Rosen 6.3 — Theorem 2 &amp; Corollary 2)</span>An <strong><code>r</code>-combination</strong> of a set of <code>n</code> distinct elements is an <strong>unordered selection</strong> (a subset of size <code>r</code>) chosen <strong>without repetition</strong>.<br><strong>Link to permutations:</strong> &nbsp; <code>P(n, r) = r! · C(n, r)</code> &nbsp; ⇔ &nbsp; <strong><code>C(n, r) = P(n, r) / r! = n! / (r! · (n − r)!)</code></strong> &nbsp; (for <code>0 ≤ r ≤ n</code>)<br><strong>Also written:</strong> &nbsp; <code><sub>n</sub>C<sub>r</sub></code> or "<code>n</code> choose <code>r</code>" (binomial coefficient); if <code>r &lt; 0</code> or <code>r &gt; n</code>, <code>C(n, r) = 0</code>.<br><strong>Symmetry identity (Corollary 2):</strong> &nbsp; <strong><code>C(n, r) = C(n, n − r)</code></strong><br><strong>Boundary values:</strong> &nbsp; <code>C(n, 0) = 1</code> &nbsp;·&nbsp; <code>C(n, n) = 1</code> &nbsp;·&nbsp; <code>C(n, 1) = n</code> &nbsp;·&nbsp; <strong><code>C(n, 2) = n(n − 1) / 2</code></strong></div>

<p><strong>Why is <code>C(n, r) = C(n, n − r)</code> ALWAYS true? (Combinatorial intuition — no algebra needed!):</strong> Suppose your SWP391 project class has <strong>10 students</strong> and you must pick <strong>8 students</strong> to attend a client demo. Picking <em>8 students to GO</em> is 1-to-1 equivalent to picking <em>2 students to STAY behind</em>! Every subset of size 8 uniquely determines its complement subset of size 2. That saves huge time in exams: instead of computing <code>C(10, 8)</code> with eight factors, flip it immediately to <code>C(10, 2) = (10 · 9) / 2 = 45</code>!</p>
<p><strong>Mental cancellation trick for hand calculation (NO giant factorials!):</strong> Never compute <code>12! = 479,001,600</code> on scratch paper! To compute <code>C(12, 3)</code>, write only 3 decreasing factors on top and <code>3!</code> on the bottom, then cancel BEFORE multiplying:</p>
<p><code>C(12, 3) = (12 · 11 · 10) / (3 · 2 · 1) = (12 / 6) · 11 · 10 = 2 · 110 = 220</code>.</p>
<p><strong>Direct bridge to Chapter 7 (Graphs) &amp; real MAD101 exams:</strong> Why does a simple undirected graph with <code>n</code> vertices have at most <code>n(n − 1) / 2</code> edges (<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d7-3-do-thi-dac-biet">Lesson 7.3 — <code>K<sub>n</sub></code></a>)? Because an undirected edge is simply an <strong>unordered pair of 2 distinct vertices</strong> <code>{u, v}</code> — its count is literally <code>C(n, 2) = n(n − 1) / 2</code>! On a real MAD101 Final Exam, when asked for the maximum number of edges on 20 vertices, you compute <code>C(20, 2) = (20 · 19) / 2 = 190</code> in three seconds! Meanwhile, the number of <code>1</code>s in the adjacency matrix of <code>K<sub>n</sub></code> counts <em>ordered</em> pairs <code>(u, v)</code> with <code>u ≠ v</code>, which is literally <code>P(n, 2) = n(n − 1)</code>!</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Level 1 · Product Rule</span><span class="lz-v">Sequential choices with repetition allowed: <code>n<sup>r</sup></code> (e.g., 4-digit PINs: <code>10<sup>4</sup> = 10,000</code>, all functions <code>A → B</code>: <code>n<sup>m</sup></code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Level 2 · Permutations P(n, r)</span><span class="lz-v">Product Rule WITHOUT repetition (order still matters): <code>n(n − 1)…(n − r + 1) = n! / (n − r)!</code> (rankings, distinct-role officers, one-to-one functions).</span></div>
  <div class="lz-layer"><span class="lz-k">Level 3 · Division Rule (÷ r!)</span><span class="lz-v">Every unordered group of size <code>r</code> appeared <code>r!</code> times inside <code>P(n, r)</code>. Dividing by <code>r!</code> strips away internal order.</span></div>
  <div class="lz-layer"><span class="lz-k">Level 4 · Combinations C(n, r)</span><span class="lz-v">Unordered subsets without repetition: <code>n! / (r!(n − r)!)</code> (committees, bit strings with <code>k</code> ones, edges of <code>K<sub>n</sub></code>, binomial coefficients).</span></div>
</div>

<h3>3. Order matters vs. order does not matter — the 4-way decision guide</h3>
<p>The single most common mistake in counting exams is not arithmetic — it is picking <code>P</code> when the problem wants <code>C</code>, or picking <code>P</code> when repetition is allowed. Ask yourself TWO binary questions in strict order: <strong>(1) Does swapping two chosen items create a DIFFERENT outcome?</strong> (order matters?) and <strong>(2) Can the same item be picked more than once?</strong> (repetition allowed?).</p>

<table>
  <thead>
    <tr><th>Question</th><th>Order matters?</th><th>Repetition allowed?</th><th>Formula</th><th>Everyday / exam example</th></tr>
  </thead>
  <tbody>
    <tr><td>Ordered with repetition</td><td><strong>Yes</strong></td><td><strong>Yes</strong></td><td><code>n<sup>r</sup></code></td><td>4-digit PIN (<code>10<sup>4</sup></code>); bit strings of length <code>n</code> (<code>2<sup>n</sup></code>); all functions <code>r → n</code></td></tr>
    <tr><td>Ordered, no repetition</td><td><strong>Yes</strong></td><td><strong>No</strong></td><td><strong><code>P(n, r) = n! / (n − r)!</code></strong></td><td>Gold/Silver/Bronze podium; President/VP/Secretary; one-to-one functions</td></tr>
    <tr><td>Unordered, no repetition</td><td><strong>No</strong></td><td><strong>No</strong></td><td><strong><code>C(n, r) = n! / (r!(n − r)!)</code></strong></td><td>Committee with equal roles; subsets of size <code>r</code>; undirected graph edges <code>C(n, 2)</code>; bit strings with <code>r</code> ones</td></tr>
    <tr><td>Unordered with repetition</td><td><strong>No</strong></td><td><strong>Yes</strong></td><td><code>C(n + r − 1, r)</code> <em>(★ Advanced)</em></td><td>Buying <code>r</code> cans from <code>n</code> drink types (Rosen 6.5 — outside FLM, shown in ★ Advanced)</td></tr>
  </tbody>
</table>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Do the "Swap Test"</span><span class="lz-d">Pick two chosen items (e.g., An and Binh) and swap them. If the result changes (President vs. Secretary, 1st vs. 2nd, string position), <strong>order matters</strong>. If it stays identical (both on the same team), <strong>order does NOT matter</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Check Repetition</span><span class="lz-d">Look for English clues: <em>"distinct"</em>, <em>"different"</em>, <em>"without replacement"</em>, <em>"committee"</em>, <em>"subset"</em> ⇒ NO repetition. <em>"strings"</em>, <em>"PIN"</em>, <em>"any function"</em> ⇒ repetition allowed unless banned.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Pick Base Formula</span><span class="lz-d">Order + Repeat ⇒ <code>n<sup>r</sup></code> · Order + No Repeat ⇒ <code>P(n, r)</code> · No Order + No Repeat ⇒ <code>C(n, r)</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Combine Constraints</span><span class="lz-d">Multiple independent stages ⇒ multiply. Disjoint cases ⇒ add. <em>"At least one"</em> / <em>"not together"</em> ⇒ subtract complement <code>Total − Bad</code>!</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — "Same 3 people, different wording" changes the answer by a factor of <code>3! = 6</code>!</strong> Compare two sentences on an exam:<br>
• <em>"Choose a 3-person committee from 10 students"</em> (no titles) ⇒ order does NOT matter ⇒ <code>C(10, 3) = 120</code>.<br>
• <em>"Choose a President, Vice President, and Treasurer from 10 students"</em> (distinct titles, one person per role) ⇒ swapping An and Binh swaps their titles ⇒ order MATTERS ⇒ <code>P(10, 3) = 720</code>.<br>
Always hunt for <strong>distinct labels/positions/ranks</strong> before choosing <code>C</code> vs. <code>P</code>!</p></div>

<h3>4. Bit strings with exactly <code>k</code> ones — and digit strings with exact counts</h3>
<p>At first glance, a bit string looks <em>ordered</em> (<code>1010</code> is certainly different from <code>0101</code>!). So why on earth do we use <strong>combinations <code>C(n, k)</code></strong> — the unordered formula — to count bit strings of length <code>n</code> that have <strong>exactly <code>k</code> ones</strong>?</p>
<p><strong>The lightbulb insight:</strong> You are NOT arranging distinct symbols! All <code>k</code> copies of <code>1</code> are <em>identical</em>, and all <code>n − k</code> copies of <code>0</code> are <em>identical</em>. To build a bit string of length <code>n</code> with exactly <code>k</code> ones, you only need to <strong>choose which <code>k</code> positions</strong> (out of <code>{1, 2, …, n}</code>) receive a <code>1</code> — and once you pick that <code>k</code>-element subset of positions, every remaining position is automatically forced to be <code>0</code>! Picking positions <code>{2, 5}</code> is the exact same string as picking positions <code>{5, 2}</code> (both put a <code>1</code> in slot 2 and slot 5). Therefore, order of choosing the positions does NOT matter ⇒ there are <strong><code>C(n, k)</code></strong> such bit strings!</p>

<div class="formula"><span class="lbl">Bit Strings &amp; Symbol Strings with Exact Counts (Rosen 6.3 Example 11 &amp; Exam Extension)</span><strong>Bit strings of length <code>n</code> with EXACTLY <code>k</code> ones (or <code>k</code> zeros):</strong> &nbsp; <strong><code>C(n, k)</code></strong><br><strong>Bit strings of length <code>n</code> with AT LEAST <code>k</code> ones:</strong> &nbsp; <code>C(n, k) + C(n, k + 1) + … + C(n, n)</code> &nbsp; (or <code>2<sup>n</sup> − [C(n, 0) + … + C(n, k − 1)]</code>)<br><strong>Strings of length <code>n</code> over an alphabet of size <code>b</code> containing EXACTLY <code>k</code> copies of one specific symbol <code>s</code>:</strong><br><strong><code>C(n, k) · (b − 1)<sup>n−k</sup></code></strong><br><em>Special case (decimal digits <code>0–9</code>, <code>b = 10</code>):</em> &nbsp; <strong><code>C(n, k) · 9<sup>n−k</sup></code></strong></div>

<p><strong>Two-step blueprint for the exam favorite — decimal digit strings with exact counts:</strong> Remember the real MAD101 Final Exam question type <em>"How many strings of <code>n</code> decimal digits contain exactly <code>k</code> copies of the digit 9?"</em></p>
<ul>
  <li><strong>Step 1 (choose positions for the target digit):</strong> Pick which <code>k</code> of the <code>n</code> slots hold the target digit ⇒ <code>C(n, k)</code> ways (order of choosing slots does NOT matter because all <code>k</code> slots get the same digit).</li>
  <li><strong>Step 2 (fill the remaining <code>n − k</code> slots):</strong> Each remaining slot can be ANY of the other <code>b − 1 = 9</code> digits (forbidden from reusing the target digit, otherwise the count would exceed <code>k</code>!), and repetition among those 9 digits IS allowed ⇒ <code>9<sup>n−k</sup></code> ways.</li>
  <li><strong>Multiply by the Product Rule:</strong> <code>C(n, k) · 9<sup>n−k</sup></code>. Check on length 4 with three 9s: <code>C(4, 3) · 9<sup>1</sup> = 4 · 9 = 36</code> — matches Lesson 6.2 instantly, AND now scales effortlessly to length 7 with three 9s (<code>C(7, 3) · 9<sup>4</sup> = 35 · 6561 = 229,635</code>) where listing cases by hand would be impossible!</li>
</ul>
<p><strong>"What if…?" — "Strings of digits" vs. "n-digit positive integers":</strong> Watch the English wording! A <strong>string of 4 decimal digits</strong> (<code>string</code>) ALLOWS a leading zero like <code>0999</code>. A <strong>4-digit positive integer</strong> (<code>integer</code>) FORBIDS a leading zero, so you would have to split into two cases: first digit is <code>9</code> vs. first digit is in <code>{1, …, 8}</code> (only 8 choices, not 9!). Always check whether the prompt says <em>string</em> or <em>integer</em>.</p>

<h3>5. Selecting committees with constraints — and avoiding the famous overcounting trap</h3>
<p>Committee problems combine <code>C(n, r)</code> with the Product, Sum, and Complement Rules. Think of forming a <strong>4-person SWP391 project team</strong> from a pool of <strong>6 Frontend students</strong> and <strong>5 Backend students</strong> (11 students total). Look at the four classic constraints exams love:</p>
<ol>
  <li><strong>Exact split ("exactly 2 Frontend AND 2 Backend"):</strong> Pick 2 from 6 Frontend (<code>C(6, 2) = 15</code>) <strong>AND</strong> pick 2 from 5 Backend (<code>C(5, 2) = 10</code>). Since the two pools are separate, multiply: <code>C(6, 2) · C(5, 2) = 15 · 10 = 150</code> teams.</li>
  <li><strong>"At least one" ("at least 1 Frontend AND at least 1 Backend"):</strong> You have TWO rock-solid methods that ALWAYS agree:
    <ul>
      <li><em>Method A (disjoint cases — Sum Rule):</em> Valid splits are <code>(1 FE, 3 BE)</code>, <code>(2 FE, 2 BE)</code>, or <code>(3 FE, 1 BE)</code> ⇒ <code>C(6,1)C(5,3) + C(6,2)C(5,2) + C(6,3)C(5,1) = 60 + 150 + 100 = 310</code>.</li>
      <li><em>Method B (complement — faster!):</em> Take ALL 4-person teams <code>C(11, 4) = 330</code>, and subtract the two bad cases: all Frontend <code>C(6, 4) = 15</code> and all Backend <code>C(5, 4) = 5</code> ⇒ <code>330 − 15 − 5 = 310</code>!</li>
    </ul>
  </li>
  <li><strong>"Two people refuse to serve together" (e.g., An and Binh cannot BOTH be on a 4-person committee chosen from 9 people):</strong>
    <ul>
      <li><em>Complement method (1 line!):</em> All committees <code>C(9, 4) = 126</code> minus bad committees that contain BOTH An and Binh (fix both in, pick remaining 2 from the other 7 people ⇒ <code>C(7, 2) = 21</code>) = <code>126 − 21 = 105</code>!</li>
      <li><em>Check by disjoint cases:</em> Only An (<code>C(7, 3) = 35</code>) + Only Binh (<code>C(7, 3) = 35</code>) + Neither (<code>C(7, 4) = 35</code>) = <code>105</code> ✓.</li>
    </ul>
  </li>
  <li><strong>Line-up constraints ("stand together" vs. "never stand adjacent"):</strong> When arranging people in a <em>row</em> (order matters!):
    <ul>
      <li><strong>Block method ("must stand together"):</strong> Glue the <code>k</code> people who must sit together into <strong>1 super-block</strong>. Arrange the remaining <code>(n − k)</code> people plus that 1 block in <code>(n − k + 1)!</code> ways, then unglue the block and permute the <code>k</code> people inside it in <code>k!</code> ways ⇒ <strong><code>(n − k + 1)! · k!</code></strong>. (Example: 5 friends in a row with An &amp; Binh adjacent: <code>4! · 2! = 24 · 2 = 48</code>.)</li>
      <li><strong>Gap method ("no two from group B stand adjacent"):</strong> First arrange the <code>a</code> people of group A in <code>a!</code> ways; they create <code>a + 1</code> gaps (including both ends: <code>_ A _ A _ … _ A _</code>). Place the <code>b</code> people of group B into <code>b</code> distinct gaps in <code>P(a + 1, b)</code> ways (or <code>C(a + 1, b)</code> if group B items are identical, like identical <code>1</code>s in a bit string with no two <code>1</code>s adjacent!) ⇒ <strong><code>a! · P(a + 1, b)</code></strong> (for distinct people, <code>b ≤ a + 1</code>).</li>
    </ul>
  </li>
</ol>

<div class="formula"><span class="lbl">Committee &amp; Arrangement Constraint Toolkit</span><strong>Exact split from two disjoint pools (sizes <code>m, n</code>):</strong> &nbsp; <code>C(m, a) · C(n, b)</code><br><strong>At least one from pool A (size <code>m</code>) in a <code>k</code>-committee from <code>m + n</code> people:</strong> &nbsp; <code>C(m + n, k) − C(n, k)</code><br><strong>Two specific people NOT both in a <code>k</code>-committee from <code>n</code> people:</strong> &nbsp; <code>C(n, k) − C(n − 2, k − 2)</code><br><strong>Row arrangement — <code>k</code> people glued together (Block Method):</strong> &nbsp; <code>(n − k + 1)! · k!</code><br><strong>Row arrangement — <code>b</code> distinct people never adjacent among <code>a</code> others (Gap Method, <code>b ≤ a + 1</code>):</strong> &nbsp; <code>a! · P(a + 1, b)</code></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — The #1 Overcounting Bug on "At Least One" Committees!</strong> Suppose you pick 4 devs from 6 Frontend + 5 Backend with <em>"at least 1 Frontend and at least 1 Backend"</em>. Many students reason: <em>"First guarantee 1 Frontend in <code>C(6, 1)</code> ways, guarantee 1 Backend in <code>C(5, 1)</code> ways, then pick the remaining 2 from the other 9 people in <code>C(9, 2)</code> ways ⇒ <code>6 · 5 · 36 = 1,080</code>."</em><br>
<strong>WAIT — how can a restricted count (1,080) be THREE TIMES BIGGER than ALL unrestricted 4-person committees (<code>C(11, 4) = 330</code>)?!</strong><br>
Because you secretly assigned an invisible "guaranteed leader" role! The exact same team <code>{F1, F2, B1, B2}</code> gets counted FOUR times: once when <code>(F1, B1)</code> were the "guaranteed" pair, once with <code>(F1, B2)</code>, once with <code>(F2, B1)</code>, and once with <code>(F2, B2)</code>! And because teams with <code>(1 FE, 3 BE)</code> are counted 3 times while <code>(2 FE, 2 BE)</code> are counted 4 times, you cannot even fix it with the Division Rule. <strong>Rule of iron:</strong> For <em>"at least one"</em> committees, NEVER "pre-pick 1 then pick from the rest" — ALWAYS use <strong>disjoint cases</strong> or <strong>Complement (<code>Total − Bad</code>)</strong>! (You will watch Python expose every single duplicate in Section 🐍 below.)</p></div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bit string with exact <code>k</code> ones</div><div class="lz-nsub">Choose which <code>k</code> positions out of <code>n</code> hold <code>1</code> ⇒ <code>C(n, k)</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Digit string with exact <code>k</code> copies of digit <code>d</code></div><div class="lz-nsub">Choose <code>k</code> slots for <code>d</code>, fill the other <code>n − k</code> slots from the remaining 9 digits ⇒ <code>C(n, k) · 9<sup>n−k</sup></code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Committee with "at least one" or "not both"</div><div class="lz-nsub">Use Complement <code>Total − Bad</code> or sum disjoint cases. Never "pre-pick 1 and choose rest"!</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Row with "together" / "not adjacent"</div><div class="lz-nsub">Together ⇒ Block Method <code>(n − k + 1)! · k!</code>. Not adjacent ⇒ Gap Method <code>a! · P(a + 1, b)</code>.</div></div></div>
</div>

<h3>6. Quick review: Binomial Theorem, Pascal's Identity and Pascal's Triangle (Rosen 6.4)</h3>
<p>Why is <code>C(n, k)</code> universally called a <strong>binomial coefficient</strong> (<em>hệ số nhị thức</em>)? Expand <code>(x + y)<sup>3</sup> = (x + y)(x + y)(x + y)</code> by hand! When you multiply out <code>n</code> parentheses <code>(x + y)(x + y)…(x + y)</code>, every term is formed by picking either <code>x</code> or <code>y</code> from EACH of the <code>n</code> parentheses. To produce the term <code>x<sup>n−j</sup> y<sup>j</sup></code>, you must pick <code>y</code> from <strong>exactly <code>j</code> parentheses</strong> (and <code>x</code> from the remaining <code>n − j</code> parentheses). How many ways can you choose which <code>j</code> parentheses contribute a <code>y</code>? Literally <strong><code>C(n, j)</code></strong>! That one sentence proves the entire <strong>Binomial Theorem</strong>!</p>

<div class="formula"><span class="lbl">The Binomial Theorem &amp; Key Identities (Rosen 6.4 — Theorem 1, Corollaries 1–2, Theorem 2)</span><strong>Binomial Theorem (for any integer <code>n ≥ 0</code>):</strong><br><strong><code>(x + y)<sup>n</sup> = Σ<sub>j=0</sub><sup>n</sup> C(n, j) · x<sup>n−j</sup> · y<sup>j</sup></code></strong><br><em>Read Σ aloud:</em> "Sigma from <code>j = 0</code> to <code>n</code> — sum up <code>C(n, j) · x<sup>n−j</sup> · y<sup>j</sup></code> for every integer <code>j</code> from <code>0</code> to <code>n</code>."<br><strong>Corollary 1 (set <code>x = 1, y = 1</code>):</strong> &nbsp; <code>Σ<sub>k=0</sub><sup>n</sup> C(n, k) = 2<sup>n</sup></code> &nbsp; (total subsets of all sizes = power set size <code>|P(S)|</code>!)<br><strong>Corollary 2 (set <code>x = 1, y = −1</code>, for <code>n ≥ 1</code>):</strong> &nbsp; <code>Σ<sub>k=0</sub><sup>n</sup> (−1)<sup>k</sup> C(n, k) = 0</code> &nbsp; (even-sized subsets = odd-sized subsets!)<br><strong>Pascal's Identity (for <code>1 ≤ k ≤ n</code>):</strong> &nbsp; <strong><code>C(n + 1, k) = C(n, k − 1) + C(n, k)</code></strong></div>

<p><strong>Combinatorial intuition for Pascal's Identity (zero algebra!):</strong> Suppose you must choose a <code>k</code>-person team from <code>n + 1</code> students, and one specific student is <strong>Cuong</strong>. Every valid team either (1) <strong>includes Cuong</strong> — then you only need to pick <code>k − 1</code> more teammates from the other <code>n</code> students in <code>C(n, k − 1)</code> ways — OR (2) <strong>excludes Cuong</strong> — then you pick all <code>k</code> teammates from the other <code>n</code> students in <code>C(n, k)</code> ways. Because those two cases are disjoint, the Sum Rule immediately gives <code>C(n + 1, k) = C(n, k − 1) + C(n, k)</code>! Stacking these rows builds <strong>Pascal's Triangle</strong>, where each interior number equals the sum of the two numbers directly above it (and gives a classic <code>O(n · k)</code> dynamic programming table to compute <code>C(n, k)</code> without factorials or division!).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Forgetting coefficients or minus signs in <code>(ax − by)<sup>n</sup></code>!</strong> When asked for the coefficient of <code>x<sup>3</sup> y<sup>2</sup></code> in <code>(2x − 3y)<sup>5</sup></code>, NEVER stop at <code>C(5, 2) = 10</code>! Substitute the ENTIRE terms <code>(2x)</code> and <code>(−3y)</code> into the formula: <code>C(5, 2) · (2x)<sup>3</sup> · (−3y)<sup>2</sup> = 10 · 8x<sup>3</sup> · 9y<sup>2</sup> = 720 x<sup>3</sup> y<sup>2</sup></code>. Notice the sign: <code>(−3)<sup>2</sup> = +9</code> (even exponent ⇒ positive), whereas for <code>x<sup>2</sup> y<sup>3</sup></code> you get <code>(−3)<sup>3</sup> = −27</code> (odd exponent ⇒ negative <code>−1080</code>)!</p></div>

<h3>✍ Worked examples by hand</h3>
<p>Work through each example on paper first, spotting the English keywords that tell you which formula to pick, then verify immediately with the real Python output right underneath.</p>

<p><strong>Example 1 (Warm-up — Permutations vs. Combinations &amp; Graph / Function links):</strong><br>
<em>Problem:</em> (a) In an FPTU hackathon with 8 teams, how many ways can 1st, 2nd, and 3rd prizes be awarded (no team wins two prizes)? (b) From the same 8 teams, how many ways can we choose a 3-team delegation to attend a showcase (all 3 have equal status)? (c) Find the maximum number of edges in a simple undirected graph with 12 vertices, and the number of one-to-one functions from a 3-element set to a 7-element set.<br>
<em>Recognize the pattern:</em> (a) "1st, 2nd, 3rd" ⇒ distinct ranks, order MATTERS, no repetition ⇒ <code>P(8, 3)</code>. (b) "delegation, equal status" ⇒ order does NOT matter, no repetition ⇒ <code>C(8, 3)</code>. (c) Undirected edges = unordered pairs of vertices ⇒ <code>C(12, 2)</code>; one-to-one functions <code>3 → 7</code> = ordered distinct outputs ⇒ <code>P(7, 3)</code>.<br>
<em>Step-by-step calculation:</em></p>
<ul>
  <li>(a) <code>P(8, 3) = 8! / (8 − 3)! = 8! / 5! = 8 · 7 · 6 =</code> <strong><code>336</code></strong> ways.</li>
  <li>(b) <code>C(8, 3) = P(8, 3) / 3! = (8 · 7 · 6) / (3 · 2 · 1) = 336 / 6 =</code> <strong><code>56</code></strong> delegations. (Notice symmetry: <code>C(8, 5) = C(8, 8 − 5) = C(8, 3) = 56</code>, and <code>3! · C(8, 3) = 6 · 56 = 336 = P(8, 3)</code>!)</li>
  <li>(c) Maximum edges of <code>K<sub>12</sub></code>: <code>C(12, 2) = (12 · 11) / 2 =</code> <strong><code>66</code></strong> edges. One-to-one functions from 3 elements to 7 elements: <code>P(7, 3) = 7 · 6 · 5 =</code> <strong><code>210</code></strong> functions.</li>
</ul>
<p><em>Conclusion:</em> There are <strong>336</strong> ordered podiums, <strong>56</strong> unordered delegations, <strong>66</strong> maximum edges on 12 vertices, and <strong>210</strong> one-to-one functions.</p>

<pre><code class="language-python">import itertools
import math

# Example 1a: Rank 1st, 2nd, 3rd among 8 teams (order matters -&gt; P(8, 3))
teams = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8']
p_formula = math.perm(8, 3)
p_brute = len(list(itertools.permutations(teams, 3)))
print(f"1a) Rank 3 of 8 teams: P(8, 3) = {p_formula}, brute-force = {p_brute}")

# Example 1b: Pick a 3-team delegation from 8 teams (order does NOT matter -&gt; C(8, 3))
c_formula = math.comb(8, 3)
c_sym = math.comb(8, 5)
c_brute = len(list(itertools.combinations(teams, 3)))
print(f"1b) Pick 3 of 8 teams: C(8, 3) = {c_formula}, C(8, 5) = {c_sym}, brute-force = {c_brute}")
print(f"    Check P(8, 3) = 3! * C(8, 3): {math.factorial(3)} * {c_formula} = {math.factorial(3) * c_formula}")

# Example 1c: Max edges of simple graph K_12 (C(12, 2)) and one-to-one functions 3 -&gt; 7 (P(7, 3))
edges_k12_formula = math.comb(12, 2)
edges_k12_brute = len(list(itertools.combinations(range(12), 2)))
inj_formula = math.perm(7, 3)
inj_brute = sum(1 for f in itertools.product(range(7), repeat=3) if len(set(f)) == 3)
print(f"1c) Max edges of K_12: C(12, 2) = {edges_k12_formula}, brute-force = {edges_k12_brute}")
print(f"    One-to-one functions (3 -&gt; 7): P(7, 3) = {inj_formula}, brute-force = {inj_brute}")</code></pre>
<div class="out">1a) Rank 3 of 8 teams: P(8, 3) = 336, brute-force = 336
1b) Pick 3 of 8 teams: C(8, 3) = 56, C(8, 5) = 56, brute-force = 56
    Check P(8, 3) = 3! * C(8, 3): 6 * 56 = 336
1c) Max edges of K_12: C(12, 2) = 66, brute-force = 66
    One-to-one functions (3 -&gt; 7): P(7, 3) = 210, brute-force = 210</div>

<p><strong>Example 2 (Medium — Bit strings &amp; decimal digit strings with exact / "at least" counts):</strong><br>
<em>Problem:</em> (a) How many 10-bit strings contain <em>exactly</em> four <code>1</code>s? (b) How many 10-bit strings contain <em>at least</em> eight <code>1</code>s? (c) How many strings of 5 decimal digits (<code>0–9</code>) contain <em>exactly</em> three <code>8</code>s?<br>
<em>Recognize the pattern:</em> (a) "10-bit, exactly four 1s" ⇒ pick 4 slots out of 10 ⇒ <code>C(10, 4)</code>. (b) "at least eight 1s" ⇒ disjoint cases <code>k = 8, 9, 10</code> ⇒ Sum Rule + <code>C</code>. (c) "5 decimal digits, exactly three 8s" ⇒ pick 3 slots for <code>8</code> (<code>C(5, 3)</code>) AND fill 2 remaining slots from the 9 non-8 digits (<code>9<sup>2</sup></code>).<br>
<em>Step-by-step calculation:</em></p>
<ul>
  <li>(a) <code>C(10, 4) = (10 · 9 · 8 · 7) / (4 · 3 · 2 · 1) = (10 · 9 · 8 · 7) / 24 = 10 · 3 · 7 =</code> <strong><code>210</code></strong> bit strings.</li>
  <li>(b) Split into disjoint cases (using symmetry <code>C(10, 8) = C(10, 2)</code>):<br>
    • Exactly 8 ones: <code>C(10, 8) = C(10, 2) = (10 · 9) / 2 = 45</code><br>
    • Exactly 9 ones: <code>C(10, 9) = C(10, 1) = 10</code><br>
    • Exactly 10 ones: <code>C(10, 10) = 1</code><br>
    • Sum Rule: <code>45 + 10 + 1 =</code> <strong><code>56</code></strong> bit strings.</li>
  <li>(c) Step 1: pick 3 positions for the three <code>8</code>s: <code>C(5, 3) = C(5, 2) = (5 · 4) / 2 = 10</code>.<br>
    Step 2: fill the remaining <code>5 − 3 = 2</code> positions from <code>{0, 1, 2, 3, 4, 5, 6, 7, 9}</code> (9 digits each, repetition allowed): <code>9<sup>2</sup> = 81</code>.<br>
    Product Rule: <code>10 · 81 =</code> <strong><code>810</code></strong> digit strings.</li>
</ul>
<p><em>Conclusion:</em> There are <strong>210</strong> ten-bit strings with four <code>1</code>s, <strong>56</strong> with at least eight <code>1</code>s, and <strong>810</strong> five-digit strings containing exactly three <code>8</code>s.</p>

<pre><code class="language-python">import itertools
import math

# Example 2a: 10-bit strings with exactly four 1s
bit10_exact4_formula = math.comb(10, 4)
bit10_exact4_brute = sum(1 for b in itertools.product('01', repeat=10) if b.count('1') == 4)
print(f"2a) 10-bit strings with exactly four 1s: C(10, 4) = {bit10_exact4_formula}, brute-force = {bit10_exact4_brute}")

# Example 2b: 10-bit strings with at least eight 1s
bit10_ge8_formula = math.comb(10, 8) + math.comb(10, 9) + math.comb(10, 10)
bit10_ge8_brute = sum(1 for b in itertools.product('01', repeat=10) if b.count('1') &gt;= 8)
print(f"2b) 10-bit strings with &gt;= eight 1s: C(10,8)+C(10,9)+C(10,10) = {bit10_ge8_formula}, brute-force = {bit10_ge8_brute}")

# Example 2c: 5-decimal-digit strings with exactly three 8s
dig5_exact3_formula = math.comb(5, 3) * (9 ** 2)
dig5_exact3_brute = sum(1 for s in itertools.product('0123456789', repeat=5) if s.count('8') == 3)
print(f"2c) 5-digit strings with exactly three 8s: C(5, 3) * 9^2 = {dig5_exact3_formula}, brute-force = {dig5_exact3_brute}")</code></pre>
<div class="out">2a) 10-bit strings with exactly four 1s: C(10, 4) = 210, brute-force = 210
2b) 10-bit strings with &gt;= eight 1s: C(10,8)+C(10,9)+C(10,10) = 56, brute-force = 56
2c) 5-digit strings with exactly three 8s: C(5, 3) * 9^2 = 810, brute-force = 810</div>

<p><strong>Example 3 (Final Exam level — Constrained committees &amp; Binomial coefficients):</strong><br>
<em>Problem:</em> (a) From 6 Frontend devs and 5 Backend devs, how many 4-person project teams contain <em>at least 1 Frontend AND at least 1 Backend</em>? (b) From 9 candidates (including An and Binh), how many 4-person committees can be formed if An and Binh <em>cannot both</em> be on the committee? (c) Find the coefficients of <code>x<sup>3</sup> y<sup>2</sup></code> and <code>x<sup>2</sup> y<sup>3</sup></code> in the expansion of <code>(2x − 3y)<sup>5</sup></code>.<br>
<em>Recognize the pattern:</em> (a) "at least 1 of each" ⇒ Complement <code>Total − All FE − All BE</code> (verify by disjoint cases). (b) "cannot both serve" ⇒ Complement <code>Total − Both in</code>. (c) Binomial Theorem with <code>a = 2x, b = −3y, n = 5</code>.<br>
<em>Step-by-step calculation:</em></p>
<ul>
  <li>(a) Total teams of 4 from 11 devs: <code>C(11, 4) = (11 · 10 · 9 · 8) / 24 = 330</code>.<br>
    Bad case 1 (all 4 Frontend): <code>C(6, 4) = C(6, 2) = 15</code>.<br>
    Bad case 2 (all 4 Backend): <code>C(5, 4) = C(5, 1) = 5</code>.<br>
    Valid teams = <code>330 − 15 − 5 =</code> <strong><code>310</code></strong>. (Cross-check by disjoint cases: <code>C(6,1)C(5,3) + C(6,2)C(5,2) + C(6,3)C(5,1) = 6·10 + 15·10 + 20·5 = 60 + 150 + 100 = 310</code> ✓!)</li>
  <li>(b) Total committees of 4 from 9: <code>C(9, 4) = (9 · 8 · 7 · 6) / 24 = 126</code>.<br>
    Bad committees (BOTH An and Binh included ⇒ pick 2 more from the remaining 7): <code>C(7, 2) = (7 · 6) / 2 = 21</code>.<br>
    Valid committees = <code>126 − 21 =</code> <strong><code>105</code></strong>.</li>
  <li>(c) General term of <code>(2x − 3y)<sup>5</sup></code> is <code>C(5, j) · (2x)<sup>5−j</sup> · (−3y)<sup>j</sup></code>:<br>
    • For <code>x<sup>3</sup> y<sup>2</sup></code>, set <code>j = 2</code>: <code>C(5, 2) · 2<sup>3</sup> · (−3)<sup>2</sup> = 10 · 8 · 9 =</code> <strong><code>720</code></strong>.<br>
    • For <code>x<sup>2</sup> y<sup>3</sup></code>, set <code>j = 3</code>: <code>C(5, 3) · 2<sup>2</sup> · (−3)<sup>3</sup> = 10 · 4 · (−27) =</code> <strong><code>−1080</code></strong>.</li>
</ul>
<p><em>Conclusion:</em> There are <strong>310</strong> mixed Frontend/Backend teams, <strong>105</strong> valid committees keeping An and Binh apart, and binomial coefficients <strong>720</strong> and <strong>−1080</strong> respectively.</p>

<pre><code class="language-python">import itertools
import math

# Example 3a: 6 Frontend + 5 Backend, pick 4 with &gt;=1 FE and &gt;=1 BE
fe = ['F1', 'F2', 'F3', 'F4', 'F5', 'F6']
be = ['B1', 'B2', 'B3', 'B4', 'B5']
all_devs = fe + be

cases_sum = (
    math.comb(6, 1) * math.comb(5, 3)
    + math.comb(6, 2) * math.comb(5, 2)
    + math.comb(6, 3) * math.comb(5, 1)
)
complement = math.comb(11, 4) - math.comb(6, 4) - math.comb(5, 4)
trap_overcount = math.comb(6, 1) * math.comb(5, 1) * math.comb(9, 2)
brute_3a = sum(
    1 for team in itertools.combinations(all_devs, 4)
    if any(m in fe for m in team) and any(m in be for m in team)
)
print(f"3a) Committee (&gt;=1 FE, &gt;=1 BE): cases = {cases_sum}, complement = {complement}, brute-force = {brute_3a}")
print(f"    TRAP C(6,1)*C(5,1)*C(9,2) = {trap_overcount} (wrong overcount!)")

# Example 3b: Pick 4 from 9 candidates; An and Binh cannot BOTH serve
candidates = ['An', 'Binh', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8', 'C9']
comp_3b = math.comb(9, 4) - math.comb(7, 2)
cases_3b = math.comb(7, 3) + math.comb(7, 3) + math.comb(7, 4)
brute_3b = sum(
    1 for team in itertools.combinations(candidates, 4)
    if not ('An' in team and 'Binh' in team)
)
print(f"3b) Committee (An &amp; Binh not together): complement = {comp_3b}, cases = {cases_3b}, brute-force = {brute_3b}")

# Example 3c: Binomial expansion of (2x - 3y)^5 by direct polynomial multiplication
coeffs = {(0, 0): 1}
for _ in range(5):
    nxt = {}
    for (px, py), val in coeffs.items():
        nxt[(px + 1, py)] = nxt.get((px + 1, py), 0) + val * 2
        nxt[(px, py + 1)] = nxt.get((px, py + 1), 0) + val * (-3)
    coeffs = nxt

c_x3y2_formula = math.comb(5, 2) * (2 ** 3) * ((-3) ** 2)
c_x2y3_formula = math.comb(5, 3) * (2 ** 2) * ((-3) ** 3)
print(f"3c) Coeff of x^3 y^2 in (2x - 3y)^5: formula = {c_x3y2_formula}, poly-mult = {coeffs[(3, 2)]}")
print(f"    Coeff of x^2 y^3 in (2x - 3y)^5: formula = {c_x2y3_formula}, poly-mult = {coeffs[(2, 3)]}")</code></pre>
<div class="out">3a) Committee (&gt;=1 FE, &gt;=1 BE): cases = 310, complement = 310, brute-force = 310
    TRAP C(6,1)*C(5,1)*C(9,2) = 1080 (wrong overcount!)
3b) Committee (An &amp; Binh not together): complement = 105, cases = 105, brute-force = 105
3c) Coeff of x^3 y^2 in (2x - 3y)^5: formula = 720, poly-mult = 720
    Coeff of x^2 y^3 in (2x - 3y)^5: formula = -1080, poly-mult = -1080</div>

<h3>🐍 Check it with Python</h3>
<p>Python 3.8+ ships with exact arbitrary-precision <code>math.perm(n, r)</code> and <code>math.comb(n, r)</code> right inside the standard library — zero external packages needed. Save the script below as <code>perm_comb_lab.py</code> and run it in your terminal to SEE four concepts with your own eyes: (1) how 24 permutations collapse into 4 combinations of 6 each, (2) Pascal's Triangle with row sums <code>2<sup>n</sup></code> and alternating sums <code>0</code>, (3) every duplicate created by the committee overcount trap, and (4) an ASCII growth bar chart comparing <code>C(n, 2)</code>, <code>C(n, 3)</code>, <code>P(n, 3)</code>, <code>2<sup>n</sup></code>, and <code>n!</code>:</p>

<pre><code class="language-bash"># macOS / Linux
python3 perm_comb_lab.py

# Windows
py perm_comb_lab.py</code></pre>

<pre><code class="language-python">import itertools
import math

print("=== 1. Why P(4, 3) = 3! * C(4, 3): grouping 24 permutations into 4 combinations ===")
items = ['A', 'B', 'C', 'D']
for idx, comb in enumerate(itertools.combinations(items, 3), start=1):
    perms = [''.join(p) for p in itertools.permutations(comb)]
    comb_str = '{' + ', '.join(comb) + '}'
    print(f"Combination {idx} {comb_str} -&gt; {len(perms)} permutations: {', '.join(perms)}")
print(f"Total: C(4, 3) = {math.comb(4, 3)}, each spawns 3! = 6 orders -&gt; P(4, 3) = {math.perm(4, 3)}")

print()
print("=== 2. Pascal's Triangle (n = 0..6), row sums = 2^n, alternating sums ===")
for n in range(7):
    row = [math.comb(n, k) for k in range(n + 1)]
    alt_sum = sum(((-1) ** k) * v for k, v in enumerate(row))
    row_str = ' '.join(f"{v:2d}" for v in row)
    print(f"n={n}: {row_str:24s} | sum = {sum(row):2d} (2^{n}) | alt_sum = {alt_sum}")

print()
print("=== 3. Exposing the committee overcount trap (3 FE + 2 BE, pick 3 with &gt;=1 FE) ===")
fe_small = ['F1', 'F2', 'F3']
be_small = ['B1', 'B2']
pool = fe_small + be_small
true_teams = [
    frozenset(t) for t in itertools.combinations(pool, 3)
    if any(x in fe_small for x in t)
]
counts = {}
for lead_fe in fe_small:
    rest = [x for x in pool if x != lead_fe]
    for others in itertools.combinations(rest, 2):
        team = frozenset((lead_fe,) + others)
        counts[team] = counts.get(team, 0) + 1

print(f"True count (brute-force) = {len(true_teams)} = C(5,3) - C(2,3) = {math.comb(5,3) - 0}")
print(f"Trap formula C(3,1)*C(4,2) = {sum(counts.values())} (WRONG! Overcounted duplicates below:)")
for team in sorted(counts, key=lambda s: sorted(s)):
    label = ','.join(sorted(team))
    print(f"  {{{label}}} -&gt; counted {counts[team]} time(s)")

print()
print("=== 4. Growth comparison: C(n, 2) full-mesh edges, C(n, 3), P(n, 3), 2^n, n! ===")
print(f"{'n':&gt;2s} | {'C(n,2)':&gt;6s} | {'C(n,3)':&gt;6s} | {'P(n,3)':&gt;6s} | {'2^n':&gt;5s} | {'n!':&gt;7s} | bar(P(n,3))")
for n in range(3, 9):
    c2 = math.comb(n, 2)
    c3 = math.comb(n, 3)
    p3 = math.perm(n, 3)
    bar = '#' * max(1, p3 // 15)
    print(f"{n:2d} | {c2:6d} | {c3:6d} | {p3:6d} | {2**n:5d} | {math.factorial(n):7d} | {bar}")</code></pre>
<div class="out">=== 1. Why P(4, 3) = 3! * C(4, 3): grouping 24 permutations into 4 combinations ===
Combination 1 {A, B, C} -&gt; 6 permutations: ABC, ACB, BAC, BCA, CAB, CBA
Combination 2 {A, B, D} -&gt; 6 permutations: ABD, ADB, BAD, BDA, DAB, DBA
Combination 3 {A, C, D} -&gt; 6 permutations: ACD, ADC, CAD, CDA, DAC, DCA
Combination 4 {B, C, D} -&gt; 6 permutations: BCD, BDC, CBD, CDB, DBC, DCB
Total: C(4, 3) = 4, each spawns 3! = 6 orders -&gt; P(4, 3) = 24

=== 2. Pascal's Triangle (n = 0..6), row sums = 2^n, alternating sums ===
n=0:  1                       | sum =  1 (2^0) | alt_sum = 1
n=1:  1  1                    | sum =  2 (2^1) | alt_sum = 0
n=2:  1  2  1                 | sum =  4 (2^2) | alt_sum = 0
n=3:  1  3  3  1              | sum =  8 (2^3) | alt_sum = 0
n=4:  1  4  6  4  1           | sum = 16 (2^4) | alt_sum = 0
n=5:  1  5 10 10  5  1        | sum = 32 (2^5) | alt_sum = 0
n=6:  1  6 15 20 15  6  1     | sum = 64 (2^6) | alt_sum = 0

=== 3. Exposing the committee overcount trap (3 FE + 2 BE, pick 3 with &gt;=1 FE) ===
True count (brute-force) = 10 = C(5,3) - C(2,3) = 10
Trap formula C(3,1)*C(4,2) = 18 (WRONG! Overcounted duplicates below:)
  {B1,B2,F1} -&gt; counted 1 time(s)
  {B1,B2,F2} -&gt; counted 1 time(s)
  {B1,B2,F3} -&gt; counted 1 time(s)
  {B1,F1,F2} -&gt; counted 2 time(s)
  {B1,F1,F3} -&gt; counted 2 time(s)
  {B1,F2,F3} -&gt; counted 2 time(s)
  {B2,F1,F2} -&gt; counted 2 time(s)
  {B2,F1,F3} -&gt; counted 2 time(s)
  {B2,F2,F3} -&gt; counted 2 time(s)
  {F1,F2,F3} -&gt; counted 3 time(s)

=== 4. Growth comparison: C(n, 2) full-mesh edges, C(n, 3), P(n, 3), 2^n, n! ===
 n | C(n,2) | C(n,3) | P(n,3) |   2^n |      n! | bar(P(n,3))
 3 |      3 |      1 |      6 |     8 |       6 | #
 4 |      6 |      4 |     24 |    16 |      24 | #
 5 |     10 |     10 |     60 |    32 |     120 | ####
 6 |     15 |     20 |    120 |    64 |     720 | ########
 7 |     21 |     35 |    210 |   128 |    5040 | ##############
 8 |     28 |     56 |    336 |   256 |   40320 | ######################</div>

<p>Look at Part 3 of that output: <code>{B1, B2, F1}</code> was counted once, <code>{B1, F1, F2}</code> was counted TWICE, and <code>{F1, F2, F3}</code> was counted THREE times — adding up to <code>3·1 + 6·2 + 1·3 = 18</code> instead of the true <code>10</code>! Seeing the actual duplicates printed on screen permanently cures the overcounting reflex.</p>

<h3>🎯 What the exam asks</h3>
<p>Reviewing real MAD101 Progress Tests and Final Exams shows that even though Rosen 6.3 is a supplementary tool rather than a named FLM heading, <code>P(n, r)</code> and <code>C(n, r)</code> appear across MULTIPLE chapters of the exam:</p>
<ul>
  <li><strong>Type 1 — Counting one-to-one functions <code>Y → X</code> (often with duplicate elements disguised inside set braces):</strong> Simplify both sets first, then apply <code>P(|X|, |Y|)</code> (or <code>0</code> if <code>|Y| &gt; |X|</code>).</li>
  <li><strong>Type 2 — Bit strings &amp; decimal digit strings with exact counts:</strong> <em>"exact k ones"</em> ⇒ <code>C(n, k)</code>; <em>"exact k copies of digit d"</em> ⇒ <code>C(n, k) · 9<sup>n−k</sup></code>.</li>
  <li><strong>Type 3 — Maximum edges of simple graphs <code>K<sub>n</sub></code>, complement graphs <code>G&#39;</code>, and adjacency-matrix <code>1</code>s:</strong> Edges of <code>K<sub>n</sub></code> = <code>C(n, 2) = n(n − 1) / 2</code>; complement graph edges = <code>C(v, 2) − e</code>; <code>1</code>s in adjacency matrix of <code>K<sub>n</sub></code> = <code>P(n, 2) = n(n − 1)</code>.</li>
  <li><strong>Type 4 — Constrained committee selection &amp; binomial coefficients (Assignment / supplementary PT–FE):</strong> <em>"at least one"</em> (Complement Rule), <em>"not both"</em>, and finding the coefficient of <code>x<sup>a</sup> y<sup>b</sup></code> in <code>(px + qy)<sup>n</sup></code>.</li>
</ul>

<p><strong>Exam English-keyword decoder table:</strong></p>
<table>
  <thead>
    <tr><th>English phrase in the exam</th><th>What it signals mathematically</th><th>Formula to reach for</th></tr>
  </thead>
  <tbody>
    <tr><td><em>"arrange in a row"</em>, <em>"ranking"</em>, <em>"1st, 2nd, 3rd"</em>, <em>"President, VP, Secretary"</em></td><td>Order MATTERS, no repetition</td><td><code>P(n, r) = n! / (n − r)!</code> (or <code>n!</code> if <code>r = n</code>)</td></tr>
    <tr><td><em>"choose a committee"</em>, <em>"select a subset"</em>, <em>"how many ways to pick k items"</em></td><td>Order does NOT matter, no repetition</td><td><code>C(n, r) = n! / (r!(n − r)!)</code></td></tr>
    <tr><td><em>"one-to-one functions from Y to X"</em></td><td>Ordered distinct outputs in <code>X</code> for each element of <code>Y</code></td><td><code>P(|X|, |Y|)</code> (or <code>0</code> if <code>|Y| &gt; |X|</code>)</td></tr>
    <tr><td><em>"bit strings of length n with exactly k 1s"</em></td><td>Choose <code>k</code> positions out of <code>n</code></td><td><code>C(n, k)</code></td></tr>
    <tr><td><em>"strings of n decimal digits with exactly k 7s"</em></td><td>Choose <code>k</code> positions for <code>7</code>, fill rest with 9 other digits</td><td><code>C(n, k) · 9<sup>n−k</sup></code></td></tr>
    <tr><td><em>"at least one …"</em></td><td>Use complement (NEVER pre-pick 1 and pick rest!)</td><td><code>Total − (none of that group)</code></td></tr>
    <tr><td><em>"maximum number of edges of a simple graph on v vertices"</em></td><td>Unordered pairs of distinct vertices</td><td><code>C(v, 2) = v(v − 1) / 2</code></td></tr>
    <tr><td><em>"coefficient of x<sup>a</sup> y<sup>b</sup> in (px + qy)<sup>n</sup>"</em></td><td>Binomial Theorem (check <code>a + b = n</code> and signs!)</td><td><code>C(n, b) · p<sup>a</sup> · q<sup>b</sup></code></td></tr>
  </tbody>
</table>

<p><strong>Six exam-style multiple-choice questions (all verified by brute-force Python below):</strong></p>
<ol>
  <li><strong>Question 1:</strong> Let <code>X = {∅, {∅}, {a, b}, {b, a}, c, d}</code> and <code>Y = {1, {2, 2}, 1, 3}</code>. How many one-to-one functions are there from <code>Y</code> to <code>X</code>?<br>
    A. 10 &nbsp;|&nbsp; B. 60 &nbsp;|&nbsp; C. 120 &nbsp;|&nbsp; D. 125<br>
    <strong>Answer: B (60).</strong> Simplify sets first: <code>{a, b} = {b, a}</code> so <code>|X| = 5</code>; <code>{2, 2} = {2}</code> and duplicate <code>1</code> drops, so <code>|Y| = 3</code>. One-to-one functions <code>Y → X</code> = <code>P(5, 3) = 5 · 4 · 3 = 60</code>. <em>Why distractors tempt you:</em> A (<code>10 = C(5, 3)</code>) forgets that functions care about WHICH input gets WHICH output (order matters!); C (<code>120 = P(6, 3)</code>) forgets that <code>{a, b}</code> and <code>{b, a}</code> are the same element; D (<code>125 = 5<sup>3</sup></code>) counts ALL functions instead of one-to-one functions.</li>
  <li><strong>Question 2:</strong> How many 8-bit strings contain <em>exactly</em> three <code>1</code>s?<br>
    A. 56 &nbsp;|&nbsp; B. 336 &nbsp;|&nbsp; C. 24 &nbsp;|&nbsp; D. 8<br>
    <strong>Answer: A (56).</strong> Choose 3 positions out of 8 to place the three identical <code>1</code>s: <code>C(8, 3) = (8 · 7 · 6) / 6 = 56</code>. <em>Why distractors tempt you:</em> B (<code>336 = P(8, 3)</code>) mistakenly treats the three <code>1</code>s as distinguishable; C (<code>24 = 8 · 3</code>) multiplies blindly; D (<code>8 = 2<sup>3</sup></code>) confuses count of strings with combinations of 3 bits.</li>
  <li><strong>Question 3:</strong> How many strings of 5 decimal digits (<code>0–9</code>) contain <em>exactly</em> two <code>7</code>s?<br>
    A. 810 &nbsp;|&nbsp; B. 10,000 &nbsp;|&nbsp; C. 7,290 &nbsp;|&nbsp; D. 14,580<br>
    <strong>Answer: C (7,290).</strong> Choose 2 of the 5 slots for <code>7</code> in <code>C(5, 2) = 10</code> ways; fill the other 3 slots with any of the 9 non-7 digits in <code>9<sup>3</sup> = 729</code> ways ⇒ <code>10 · 729 = 7,290</code>. <em>Why distractors tempt you:</em> D (<code>14,580 = P(5, 2) · 9<sup>3</sup></code>) uses <code>P</code> instead of <code>C</code> for identical <code>7</code>s; B (<code>10,000 = 10 · 10<sup>3</sup></code>) forgets to exclude <code>7</code> from the remaining 3 slots; A (<code>810 = 10 · 9<sup>2</sup></code>) uses the wrong exponent on 9.</li>
  <li><strong>Question 4:</strong> From a club of 5 men and 4 women, how many 3-person committees contain <em>at least one woman</em>?<br>
    A. 40 &nbsp;|&nbsp; B. 84 &nbsp;|&nbsp; C. 112 &nbsp;|&nbsp; D. 74<br>
    <strong>Answer: D (74).</strong> Complement: total 3-person committees <code>C(9, 3) = 84</code> minus all-men committees <code>C(5, 3) = 10</code> ⇒ <code>84 − 10 = 74</code>. <em>Why distractors tempt you:</em> C (<code>112 = C(4, 1) · C(8, 2)</code>) falls straight into the classic overcounting trap (larger than all 84 committees!); B (<code>84</code>) forgets to subtract the all-men case; A (<code>40 = C(4, 1) · C(5, 2)</code>) counts only <em>exactly</em> 1 woman.</li>
  <li><strong>Question 5:</strong> Let <code>G</code> be a simple undirected graph with 15 vertices and 40 edges. How many edges does its complement graph <code>G&#39;</code> have?<br>
    A. 105 &nbsp;|&nbsp; B. 65 &nbsp;|&nbsp; C. 170 &nbsp;|&nbsp; D. 185<br>
    <strong>Answer: B (65).</strong> Maximum edges on 15 vertices = <code>C(15, 2) = (15 · 14) / 2 = 105</code>. Complement <code>G&#39;</code> keeps every missing edge: <code>105 − 40 = 65</code>. <em>Why distractors tempt you:</em> C (<code>170 = P(15, 2) − 40</code>) forgets to divide by 2 (treats edges as directed!); A (<code>105</code>) forgets to subtract the 40 edges already in <code>G</code>; D (<code>185 = 15<sup>2</sup> − 40</code>) counts self-loops and directed pairs.</li>
  <li><strong>Question 6:</strong> What is the coefficient of <code>x<sup>4</sup> y<sup>2</sup></code> in the expansion of <code>(2x − y)<sup>6</sup></code>?<br>
    A. 15 &nbsp;|&nbsp; B. −240 &nbsp;|&nbsp; C. 240 &nbsp;|&nbsp; D. 60<br>
    <strong>Answer: C (240).</strong> Apply the Binomial Theorem with <code>n = 6, j = 2</code>: <code>C(6, 2) · (2)<sup>4</sup> · (−1)<sup>2</sup> = 15 · 16 · 1 = 240</code>. <em>Why distractors tempt you:</em> B (<code>−240</code>) miscomputes <code>(−1)<sup>2</sup></code> as negative; A (<code>15</code>) forgets the factor <code>2<sup>4</sup></code>; D (<code>60 = 15 · 2<sup>2</sup></code>) swaps the exponents of <code>2x</code> and <code>−y</code>.</li>
</ol>

<pre><code class="language-python">import itertools
import math

# Q1: One-to-one functions from Y = {1, {2,2}, 1, 3} (|Y|=3) to X = {empty, {empty}, {a,b}, {b,a}, c, d} (|X|=5)
X = ['empty', '{empty}', '{a,b}', 'c', 'd']
Y = ['1', '{2}', '3']
q1_brute = sum(1 for f in itertools.product(X, repeat=len(Y)) if len(set(f)) == len(Y))
print(f"Q1: |X|={len(X)}, |Y|={len(Y)} -&gt; P(5,3) = {math.perm(5, 3)}, brute-force = {q1_brute} (Answer: B)")

# Q2: 8-bit strings with exactly three 1s
q2_brute = sum(1 for b in itertools.product('01', repeat=8) if b.count('1') == 3)
print(f"Q2: 8-bit strings with three 1s -&gt; C(8,3) = {math.comb(8, 3)}, brute-force = {q2_brute} (Answer: A)")

# Q3: 5-decimal-digit strings with exactly two 7s
q3_formula = math.comb(5, 2) * (9 ** 3)
q3_brute = sum(1 for s in itertools.product('0123456789', repeat=5) if s.count('7') == 2)
print(f"Q3: 5-digit strings with two 7s -&gt; C(5,2)*9^3 = {q3_formula}, brute-force = {q3_brute} (Answer: C)")

# Q4: 5 men + 4 women, pick committee of 3 with at least 1 woman
men = ['M1', 'M2', 'M3', 'M4', 'M5']
women = ['W1', 'W2', 'W3', 'W4']
q4_formula = math.comb(9, 3) - math.comb(5, 3)
q4_brute = sum(1 for t in itertools.combinations(men + women, 3) if any(w in women for w in t))
q4_trap = math.comb(4, 1) * math.comb(8, 2)
print(f"Q4: Committee &gt;=1 woman -&gt; C(9,3)-C(5,3) = {q4_formula}, brute-force = {q4_brute} [trap={q4_trap}] (Answer: D)")

# Q5: Complement graph G' of a simple graph G with 15 vertices and 40 edges
q5_formula = math.comb(15, 2) - 40
print(f"Q5: Complement graph edges (v=15, e=40) -&gt; C(15,2)-40 = {q5_formula} (Answer: B)")

# Q6: Coefficient of x^4 y^2 in (2x - y)^6
coeffs = {(0, 0): 1}
for _ in range(6):
    nxt = {}
    for (px, py), val in coeffs.items():
        nxt[(px + 1, py)] = nxt.get((px + 1, py), 0) + val * 2
        nxt[(px, py + 1)] = nxt.get((px, py + 1), 0) + val * (-1)
    coeffs = nxt
q6_formula = math.comb(6, 2) * (2 ** 4) * ((-1) ** 2)
print(f"Q6: Coeff of x^4 y^2 in (2x - y)^6 -&gt; formula = {q6_formula}, poly-mult = {coeffs[(4, 2)]} (Answer: C)")</code></pre>
<div class="out">Q1: |X|=5, |Y|=3 -&gt; P(5,3) = 60, brute-force = 60 (Answer: B)
Q2: 8-bit strings with three 1s -&gt; C(8,3) = 56, brute-force = 56 (Answer: A)
Q3: 5-digit strings with two 7s -&gt; C(5,2)*9^3 = 7290, brute-force = 7290 (Answer: C)
Q4: Committee &gt;=1 woman -&gt; C(9,3)-C(5,3) = 74, brute-force = 74 [trap=112] (Answer: D)
Q5: Complement graph edges (v=15, e=40) -&gt; C(15,2)-40 = 65 (Answer: B)
Q6: Coeff of x^4 y^2 in (2x - y)^6 -&gt; formula = 240, poly-mult = 240 (Answer: C)</div>

<div class="callout ok"><strong>30-second exam sanity checks:</strong> (1) <strong>Upper bound check:</strong> A constrained committee count can NEVER exceed the unconstrained total <code>C(n, k)</code>! If your formula outputs <code>112 &gt; 84</code>, you overcounted! (2) <strong>Order check:</strong> Always verify <code>C(n, r) ≤ P(n, r) ≤ n<sup>r</sup></code> (and <code>P(n, r)</code> must be divisible by <code>r!</code>). (3) <strong>Symmetry shortcut:</strong> Whenever <code>r &gt; n / 2</code>, rewrite <code>C(n, r)</code> as <code>C(n, n − r)</code> immediately to cut arithmetic in half. (4) <strong>Binomial sum check:</strong> Plug <code>x = 1, y = 1</code> into your expanded polynomial — the sum of all coefficients of <code>(px + qy)<sup>n</sup></code> MUST equal <code>(p + q)<sup>n</sup></code>!</div>

<h3>How it works in industry</h3>
<ul>
  <li><strong>Microservices full-mesh explosion — why architecture uses an API Gateway or Message Broker:</strong> If a backend system has <code>n</code> microservices that all talk directly peer-to-peer, the number of bidirectional integration links grows as <code>C(n, 2) = n(n − 1) / 2</code>: 5 services need 10 links, 20 services need <strong>190 links</strong>, and 50 services explode to <strong>1,225 links</strong>! Introducing a central API Gateway or Kafka/RabbitMQ broker collapses <code>C(n, 2) = Θ(n<sup>2</sup>)</code> links down to just <code>n = Θ(n)</code> connections.</li>
  <li><strong>Security &amp; the attacker's angle — why "no repeated digits" actually WEAKENS a PIN:</strong> Some poorly designed apps enforce rules like <em>"your 4-digit PIN cannot repeat any digit"</em> thinking it looks stricter. Do the math! Allowing repetition gives <code>10<sup>4</sup> = 10,000</code> PINs; forbidding repetition cuts the search space to <code>P(10, 4) = 10 · 9 · 8 · 7 = 5,040</code> — handing an attacker nearly a <strong>2× speedup</strong> for free! Even worse, if a security system checks a <em>set</em> of 4 selected security images regardless of click order, the search space collapses further by <code>4! = 24</code> times from <code>P(n, 4)</code> down to <code>C(n, 4)</code>! For real-world keyspace design and entropy, explore <a href="/courses/applied-cryptography/learn?lessonSlug=crypto-1-4-do-an-toan">Applied Cryptography · Lesson 1.4</a>.</li>
  <li><strong>Pairwise testing (QA) &amp; A/B experiment design:</strong> Instead of testing all exponential combinations of <code>k</code> configuration flags, QA tools like pairwise/all-pairs testing target covering all <code>C(k, 2)</code> pairs of flags. Meanwhile, data scientists and backend engineers running feature-flag experiments or binomial probability tests rely directly on <code>C(n, k)</code> — which powers the Binomial Distribution in <a href="/academy/courses/statistics-and-probability">MAS291</a> and <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-8-5-phan-phoi">Math for ML · Lesson 8.5</a>.</li>
  <li><strong>Generating combinations &amp; permutations in coding interviews:</strong> In <a href="/academy/courses/data-structures-and-algorithms">CSD201</a> and <a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-2-to-hop">Coding Interview Prep · Lesson 8.2</a>, you write backtracking algorithms to generate all <code>C(n, k)</code> subsets or <code>P(n, k)</code> permutations — knowing the exact formula immediately tells you the algorithm's output size and time complexity!</li>
</ul>

<div class="note-ct"><strong>cuongthai.com project note (hypothetical numbers):</strong> Suppose the quiz engine on <code>cuongthai.com</code> has a question bank of 12 easy questions and 8 hard questions for a chapter, and generates a randomized 6-question practice test containing 4 easy and 2 hard questions (order shuffled on screen). By combinations, there are <code>C(12, 4) · C(8, 2) = 495 · 28 = 13,860</code> distinct question sets! Even if two students take the test side by side, the chance they receive the exact same question set is <code>1 / 13,860</code> — and shuffling the 6 questions adds <code>6! = 720</code> display orders on top.</div>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"How would you compute <code>C(n, k)</code> in Java/Node.js without overflowing a 64-bit integer during intermediate factorial multiplication?"</strong><br>
    <em>Short answer:</em> Never compute <code>n!</code> directly (<code>21!</code> already overflows signed 64-bit integers!). Either (a) use symmetry <code>k = min(k, n − k)</code> and multiply-then-divide iteratively: <code>res = res * (n - i + 1) // i</code> for <code>i = 1..k</code> (keeping intermediate numbers small and exact), or (b) build a 1D/2D dynamic programming table via Pascal's Identity <code>C(n, k) = C(n − 1, k − 1) + C(n − 1, k)</code> (especially when computing modulo a prime like <code>10<sup>9</sup> + 7</code>).</li>
  <li><strong>"Why do <code>n</code> microservices communicating peer-to-peer create an operational bottleneck, and what is the exact connection count?"</strong><br>
    <em>Short answer:</em> Each unordered pair of services needs a link, giving <code>C(n, 2) = n(n − 1) / 2 = Θ(n<sup>2</sup>)</code> links. Doubling the services roughly quadruples the links, contracts, and failure edges — which is why production architectures route traffic through an API Gateway or event bus (<code>Θ(n)</code> connections).</li>
  <li><strong>"What is the time complexity of a backtracking function that returns all <code>k</code>-element combinations from an array of size <code>n</code>?"</strong><br>
    <em>Short answer:</em> There are <code>C(n, k)</code> valid combinations, and copying each combination of length <code>k</code> into the output list costs <code>O(k)</code>, giving <code>O(k · C(n, k))</code> time (and <code>O(n · n!)</code> when generating all permutations of length <code>n</code>).</li>
</ol>

<h3>★ Advanced (beyond the syllabus — not on the exam)</h3>
<p><em>Note: The two generalized counting formulas below belong to Rosen Section 6.5 and are NOT part of the MAD101 FLM syllabus. Read them for broader intuition and competitive programming.</em></p>
<ul>
  <li><strong>Combinations with repetition — "Stars and Bars" (Rosen 6.5 Theorem 2):</strong> How many ways can you buy <code>r</code> cans of drinks from <code>n</code> different drink types (repetition allowed, order ignored)? Imagine placing <code>r</code> identical stars (<code>*</code>) and <code>n − 1</code> dividers (<code>|</code>) in a row: there are <code>n + r − 1</code> slots and you choose <code>r</code> slots for the stars ⇒ <strong><code>C(n + r − 1, r)</code></strong>. This also counts non-negative integer solutions to <code>x<sub>1</sub> + x<sub>2</sub> + … + x<sub>n</sub> = r</code>! (For example, solutions to <code>x<sub>1</sub> + x<sub>2</sub> + x<sub>3</sub> = 5</code> in non-negative integers: <code>C(5 + 3 − 1, 5) = C(7, 2) = 21</code>.)</li>
  <li><strong>Permutations of indistinguishable objects (Rosen 6.5 Theorem 3):</strong> How many distinct rearrangements exist for the 11 letters of <code>MISSISSIPPI</code> (1 M, 4 Is, 4 Ss, 2 Ps)? Start with <code>11!</code> as if all letters were distinct, then divide out internal swaps of identical letters: <code>11! / (1! · 4! · 4! · 2!) = 34,650</code>. In general: <code>n! / (n<sub>1</sub>! · n<sub>2</sub>! · … · n<sub>k</sub>!)</code>.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Order vs. No Order:</strong> Ten students enter a coding contest. Calculate by hand: (a) how many ways to award 1st, 2nd, and 3rd place, and (b) how many ways to pick 3 finalists with equal status. Check both with Python <code>math.perm</code> and <code>math.comb</code>.</li>
  <li><strong>Bit strings:</strong> Calculate by hand how many 9-bit strings contain (a) <em>exactly</em> four <code>1</code>s, and (b) <em>at least</em> seven <code>1</code>s. Verify by enumerating all <code>2<sup>9</sup> = 512</code> strings with <code>itertools.product('01', repeat=9)</code>.</li>
  <li><strong>Constrained team selection:</strong> A squad has 7 Backend devs and 4 Frontend devs. Calculate by hand the number of 4-person teams containing (a) <em>exactly</em> 2 Backend and 2 Frontend devs, and (b) <em>at least 1</em> Frontend dev (solve using the Complement Rule!). Verify by brute-forcing all <code>C(11, 4) = 330</code> combinations in Python.</li>
  <li><strong>Binomial coefficient with a minus sign:</strong> Calculate by hand the coefficient of <code>x<sup>3</sup> y<sup>4</sup></code> in <code>(x − 2y)<sup>7</sup></code>, paying close attention to the sign of <code>(−2)<sup>4</sup></code>. Verify with Python.</li>
</ol>
<p><strong>Done when:</strong> Both your hand calculations AND your Python output match exactly: Exercise 1 = <strong><code>720</code></strong> and <strong><code>120</code></strong> · Exercise 2 = <strong><code>126</code></strong> and <strong><code>46</code></strong> · Exercise 3 = <strong><code>126</code></strong> and <strong><code>295</code></strong> · Exercise 4 = <strong><code>560</code></strong>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">r-Permutation · <code>P(n, r)</code></span><span class="v">An ordered selection of <code>r</code> distinct items from <code>n</code> items without repetition: <code>P(n, r) = n! / (n − r)!</code>.</span></div>
  <div class="kv"><span class="k">r-Combination · <code>C(n, r)</code></span><span class="v">An unordered selection (subset) of <code>r</code> items from <code>n</code> distinct items without repetition: <code>C(n, r) = n! / (r!(n − r)!)</code>.</span></div>
  <div class="kv"><span class="k">Factorial · <code>n!</code></span><span class="v">Product <code>n · (n − 1) · … · 1</code>, counting full permutations of <code>n</code> distinct objects, with <code>0! = 1</code>.</span></div>
  <div class="kv"><span class="k">Symmetry Identity</span><span class="v"><code>C(n, r) = C(n, n − r)</code> — choosing <code>r</code> items to include is identical to choosing <code>n − r</code> items to leave out.</span></div>
  <div class="kv"><span class="k">Binomial Theorem</span><span class="v"><code>(x + y)<sup>n</sup> = Σ<sub>j=0</sub><sup>n</sup> C(n, j) · x<sup>n−j</sup> · y<sup>j</sup></code> — explains why <code>C(n, j)</code> is called a binomial coefficient.</span></div>
  <div class="kv"><span class="k">Pascal&#39;s Identity</span><span class="v"><code>C(n + 1, k) = C(n, k − 1) + C(n, k)</code> — builds Pascal&#39;s Triangle and enables overflow-safe DP computation.</span></div>
  <div class="kv"><span class="k">Block Method &amp; Gap Method</span><span class="v">Row-arrangement tricks: glue items that must stay together into 1 block, or insert non-adjacent items into <code>a + 1</code> gaps.</span></div>
  <div class="kv"><span class="k">Committee Overcount Trap</span><span class="v">The bug of pre-picking 1 member from a required group and filling the rest from everyone else — counts multi-member teams multiple times.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Supplementary exam powerhouse:</strong> Although Rosen 6.3–6.4 is not a separate named FLM topic, <code>P(n, r)</code> and <code>C(n, r)</code> directly solve MAD101 exam problems on one-to-one functions, bit/digit strings, simple graph edges <code>K<sub>n</sub></code>, complement graphs, and committees.</li>
  <li><strong>Permutations vs. Combinations:</strong> Do the Swap Test first — if swapping two chosen items changes the outcome (without repetition), use <code>P(n, r) = n! / (n − r)!</code>; if not, divide by <code>r!</code> to get <code>C(n, r) = n! / (r!(n − r)!)</code>.</li>
  <li><strong>Symmetry &amp; fast mental math:</strong> Always use <code>C(n, r) = C(n, n − r)</code> when <code>r &gt; n / 2</code>, cancel factors before multiplying, and memorize <code>C(n, 2) = n(n − 1) / 2</code>.</li>
  <li><strong>Exact-count strings:</strong> Bit strings of length <code>n</code> with exactly <code>k</code> ones = <code>C(n, k)</code>; decimal digit strings of length <code>n</code> with exactly <code>k</code> copies of digit <code>d</code> = <code>C(n, k) · 9<sup>n−k</sup></code>.</li>
  <li><strong>Constrained committees:</strong> For <em>"at least one"</em> or <em>"not both"</em>, ALWAYS use Complement (<code>Total − Bad</code>) or disjoint cases — never pre-pick one and choose the rest!</li>
  <li><strong>Binomial Theorem &amp; next step:</strong> <code>(x + y)<sup>n</sup> = Σ C(n, j) x<sup>n−j</sup> y<sup>j</sup></code> yields <code>Σ C(n, k) = 2<sup>n</sup></code> and Pascal's Identity. Next up in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-4-he-thuc-truy-hoi">Lesson 6.4</a>, you will model problems that cannot be counted in one shot using <strong>recurrence relations</strong>!</li>
</ul>

<a class="link-card" href="https://docs.python.org/3/library/math.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧮</span>
  <span class="lc-body"><span class="lc-title">Python Standard Library — math (perm, comb, factorial)</span><span class="lc-sub">Official reference for math.perm(n, k), math.comb(n, k), and math.factorial(n) with arbitrary-precision integers.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/itertools.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Python Standard Library — itertools (permutations, combinations)</span><span class="lc-sub">Official reference for brute-force enumeration tools to cross-check every counting formula by hand.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Free MIT lecture notes and problem sets covering counting, binomial coefficients, and combinatorial proofs.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101&amp;kind=FE">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Practice MAD101 Final Exam (FE) in the Exam Room</span><span class="lc-sub">Timed 50-question, 60-minute MAD101 exams featuring real counting, function, and graph-edge questions.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAD101 · Chương 6 · Bài 6.3 · Rosen 6.3 &amp; 6.4 (Công cụ bổ trợ đề thi cho FLM 5.1 / CLO6)</span>
<h2>Hoán vị và tổ hợp: bộ công cụ giải nhanh mọi bài đếm trong đề thi</h2>
<p class="lead">Ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">Bài 6.2</a>, bạn đã dựng nền đếm từ con số 0 bằng Quy tắc nhân, cộng, trừ và chia. Bài này đóng gói hai khuôn mẫu xuất hiện nhiều nhất thành hai công cụ sắc bén: <strong>hoán vị / chỉnh hợp <code>P(n, r)</code></strong> (khi thứ tự quan trọng) và <strong>tổ hợp <code>C(n, r)</code></strong> (khi thứ tự không quan trọng). Đi sâu hơn hẳn phần tóm tắt ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-6-1-dem-to-hop">Bài 6.1</a>, bài học này phủ trọn <strong>Kenneth Rosen mục 6.3</strong> (<em>Permutations and Combinations</em>) cùng phần nhắc <strong>nhị thức Newton và hệ số nhị thức ở Rosen mục 6.4</strong>, và kiểm chứng mọi con số bằng Python (<code>math.perm</code>, <code>math.comb</code>, <code>itertools</code>).</p>

<div class="callout warn"><strong>Ghi chú quan trọng về syllabus — Đây là "công cụ bổ trợ" cực hữu ích cho đề thi!</strong> Trong khung chương trình FLM chính thức của FPTU (sylID 13144), Chương 5 chỉ ghi tên mục <strong>FLM 5.1 (Basic Counting Principles — Rosen 6.1, buổi 15–16, CLO6)</strong>, <em>không</em> tách một đề mục riêng mang tên Rosen 6.3. Tuy nhiên, khi soi các đề Progress Test và Final Exam thật của MAD101, cấu trúc của <code>P(n, r)</code> và <code>C(n, r)</code> xuất hiện dày đặc trong các câu đếm: đếm <strong>hàm đơn ánh</strong> (<code>P(n, r)</code>), đếm <strong>chuỗi chữ số / chuỗi bit có đúng <code>k</code> ký tự giống nhau</strong> (<code>C(n, k)</code>), đếm <strong>số cạnh tối đa của đơn đồ thị <code>K<sub>n</sub></code> và đồ thị bù <code>G&#39;</code></strong> (<code>C(n, 2)</code>), và <strong>chọn tập con / uỷ ban</strong>. Học chắc bài này giúp bạn ăn gọn các câu đếm ở cả PT1 lẫn FE — và mở thẳng đường sang môn <a href="/academy/courses/statistics-and-probability">MAS291 (Xác suất thống kê)</a>!</div>

<h3>1. Hoán vị <code>P(n, r)</code> — khi THỨ TỰ tạo ra kết quả khác nhau</h3>
<p>Hãy tưởng tượng một cuộc thi hackathon tại FPTU có <strong>8 đội sinh viên</strong> tranh <strong>giải Nhất (Vàng), giải Nhì (Bạc) và giải Ba (Đồng)</strong>. Không đội nào được nhận hai giải. Hỏi thứ tự có quan trọng không? <strong>CÓ!</strong> Kết quả <em>(Đội A Nhất, Đội B Nhì, Đội C Ba)</em> khác hẳn với <em>(Đội C Nhất, Đội A Nhì, Đội B Ba)</em>, dù vẫn là ba đội đó bước lên bục trao giải.</p>
<p>Dùng Quy tắc nhân ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">Bài 6.2</a>: chọn giải Nhất có <code>8</code> cách, sau đó chọn giải Nhì từ 7 đội còn lại có <code>7</code> cách, chọn giải Ba từ 6 đội còn lại có <code>6</code> cách — tổng cộng <code>8 · 7 · 6 = 336</code> bục trao giải. Để ý rằng <code>8 · 7 · 6</code> chính là <code>8!</code> bị chặt bỏ phần đuôi <code>5 · 4 · 3 · 2 · 1 = 5!</code>: tức <code>8! / 5! = 8! / (8 − 3)!</code>. Đó chính là gốc gác của công thức <strong>hoán vị chập <code>r</code> (<code>r</code>-permutation)</strong>!</p>

<div class="formula"><span class="lbl">Hoán vị chập r · r-Permutations (Rosen 6.3 — Định lý 1 &amp; Hệ quả 1)</span>Một <strong>hoán vị chập <code>r</code> (<code>r</code>-permutation)</strong> của tập <code>n</code> phần tử phân biệt là một <strong>cách sắp xếp có thứ tự</strong> gồm <code>r</code> phần tử chọn <strong>không lặp lại</strong> từ tập đó.<br><strong>Dạng tích (với <code>1 ≤ r ≤ n</code>):</strong> &nbsp; <code>P(n, r) = n · (n − 1) · (n − 2) · … · (n − r + 1)</code> &nbsp; (đúng <code>r</code> thừa số giảm dần)<br><strong>Dạng giai thừa (với <code>0 ≤ r ≤ n</code>):</strong> &nbsp; <strong><code>P(n, r) = n! / (n − r)!</code></strong><br><strong>Các trường hợp đặc biệt:</strong> &nbsp; <code>P(n, n) = n!</code> (xếp toàn bộ <code>n</code> phần tử thành hàng) &nbsp;·&nbsp; <code>P(n, 0) = 1</code> (một dãy rỗng duy nhất, dùng quy ước <code>0! = 1</code>) &nbsp;·&nbsp; <code>P(n, 1) = n</code> &nbsp;·&nbsp; Nếu <code>r &gt; n</code> thì <code>P(n, r) = 0</code></div>

<div class="kv-grid">
  <div class="kv"><span class="k"><code>n!</code> (giai thừa — factorial)</span><span class="v">Đọc thành lời: <em>"n giai thừa"</em> — tích các số nguyên dương từ 1 tới <code>n</code>: <code>n · (n − 1) · … · 2 · 1</code>, và quy ước <strong><code>0! = 1</code></strong>.</span></div>
  <div class="kv"><span class="k"><code>P(n, r)</code> (ký hiệu Rosen)</span><span class="v">Đọc thành lời: <em>"P của n phẩy r"</em> (trên máy tính bỏ túi ghi <code><sub>n</sub>P<sub>r</sub></code>). Số cách chọn và xếp thứ tự <code>r</code> phần tử phân biệt từ <code>n</code> phần tử phân biệt.</span></div>
  <div class="kv"><span class="k"><code>n</code> (cỡ tập nguồn)</span><span class="v">Tổng số đối tượng <strong>phân biệt</strong> sẵn có (số nguyên không âm).</span></div>
  <div class="kv"><span class="k"><code>r</code> (số vị trí cần điền)</span><span class="v">Số vị trí có thứ tự được chọn không lặp (<code>0 ≤ r ≤ n</code>; nếu <code>r &gt; n</code> thì không đủ phần tử ⇒ bằng <code>0</code>).</span></div>
</div>

<p><strong>Điều kiện áp dụng &amp; lưu ý tên gọi (tránh rối giữa sách phổ thông Việt Nam và Rosen):</strong> Chỉ được dùng <code>P(n, r)</code> khi thoả ĐỒNG THỜI 3 điều kiện: (1) tất cả <code>n</code> đối tượng đều <strong>phân biệt</strong>, (2) chọn <strong>không lặp lại (without repetition)</strong>, và (3) <strong>thứ tự có quan trọng (order matters)</strong>. Điểm hay gây nhầm cho sinh viên Việt Nam: ở lớp 11 phổ thông, xếp tất cả <code>n</code> phần tử (<code>n!</code>) gọi là <em>hoán vị</em>, còn chọn và xếp <code>r &lt; n</code> phần tử (<code>A<sub>n</sub><sup>r</sup></code>) gọi là <em>chỉnh hợp</em>. Trong giáo trình <strong>Kenneth Rosen</strong> (và mọi đề thi tiếng Anh MAD101), CẢ HAI đều gọi bằng từ <strong>permutation</strong>: xếp hết <code>n</code> phần tử là <em>permutation</em> (<code>n!</code>), còn xếp <code>r</code> trong <code>n</code> phần tử gọi là <strong><code>r</code>-permutation</strong> và ký hiệu thống nhất <code>P(n, r)</code> (đề thi theo Rosen, KHÔNG dùng chữ <code>A</code>).</p>
<p><strong>Nối thẳng với Bài 6.2 &amp; đề thi MAD101:</strong> Nhớ bài đếm số <strong>hàm đơn ánh (one-to-one functions)</strong> từ tập <code>Y</code> cỡ <code>r</code> vào tập <code>X</code> cỡ <code>n</code> chứ? Với mỗi phần tử của <code>Y</code> ta gán một giá trị đích phân biệt trong <code>X</code> theo đúng thứ tự: <code>n · (n − 1) · … · (n − r + 1) = P(n, r)</code>! Vì vậy mọi câu đề thi hỏi số hàm đơn ánh từ <code>Y</code> vào <code>X</code> thực chất chính là tính <code>P(|X|, |Y|)</code> (và bằng ngay <code>0</code> nếu <code>|Y| &gt; |X|</code>)!</p>
<p><strong>"Nếu… thì sao?" — Nếu cho phép lặp lại hoặc đảo ngược <code>r</code> với <code>n</code>?</strong> Nếu một đội <em>được phép</em> ôm nhiều giải (lặp lại thoải mái) thì mỗi giải đều có <code>8</code> lựa chọn ⇒ <code>8<sup>3</sup> = 512</code> (Quy tắc nhân, KHÔNG phải <code>P(8, 3) = 336</code>). Còn nếu chỉ có <code>3</code> đội mà có tới <code>5</code> giải phân biệt không cho lặp thì <code>r = 5 &gt; n = 3</code> ⇒ <code>P(3, 5) = 0</code> (hết đội để trao tới giải thứ 4!).</p>

<h3>2. Tổ hợp <code>C(n, r)</code> — khi THỨ TỰ KHÔNG quan trọng</h3>
<p>Vẫn giữ đúng <strong>8 đội sinh viên</strong> đó, nhưng đổi câu hỏi: nhà trường mời <strong>3 đội</strong> đại diện campus đi triển lãm công nghệ. Không có giải Nhất, Nhì hay Ba — cả 3 đội được mời có vai trò ngang hệt nhau. Hỏi chọn <code>{Đội A, Đội B, Đội C}</code> có khác gì chọn <code>{Đội C, Đội A, Đội B}</code> không? <strong>KHÔNG!</strong> Đó là cùng một tập con 3 đội.</p>
<p><strong>Trực giác bằng Quy tắc chia (vì sao phải chia cho <code>r!</code>):</strong> Nếu bắt đầu từ tất cả <code>P(8, 3) = 336</code> danh sách có thứ tự gồm 3 đội, hỏi riêng nhóm không thứ tự <code>{A, B, C}</code> đã bị đếm mấy lần? Đúng <strong><code>3! = 6</code> lần</strong>: <code>ABC, ACB, BAC, BCA, CAB, CBA</code>! Và MỌI nhóm 3 đội khác đều bị đếm lặp ĐÚNG <code>3! = 6</code> lần bằng nhau. Áp dụng <strong>Quy tắc chia</strong> ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">Bài 6.2</a>, ta chia bỏ <code>r!</code> cách hoán đổi nội bộ: <code>P(8, 3) / 3! = 336 / 6 = 56</code> đoàn! Từ đó sinh ra công thức nền tảng nối liền hoán vị và tổ hợp:</p>

<div class="formula"><span class="lbl">Tổ hợp chập r &amp; Tính chất đối xứng (Rosen 6.3 — Định lý 2 &amp; Hệ quả 2)</span>Một <strong>tổ hợp chập <code>r</code> (<code>r</code>-combination)</strong> của tập <code>n</code> phần tử phân biệt là một <strong>cách chọn không kể thứ tự</strong> (một tập con cỡ <code>r</code>) chọn <strong>không lặp lại</strong>.<br><strong>Liên hệ với hoán vị:</strong> &nbsp; <code>P(n, r) = r! · C(n, r)</code> &nbsp; ⇔ &nbsp; <strong><code>C(n, r) = P(n, r) / r! = n! / (r! · (n − r)!)</code></strong> &nbsp; (với <code>0 ≤ r ≤ n</code>)<br><strong>Ký hiệu khác:</strong> &nbsp; <code><sub>n</sub>C<sub>r</sub></code> (đọc là <em>"C của n chập r"</em> hoặc <em>"n chọn r"</em> — hệ số nhị thức); nếu <code>r &lt; 0</code> hoặc <code>r &gt; n</code> thì <code>C(n, r) = 0</code>.<br><strong>Tính chất đối xứng (Hệ quả 2):</strong> &nbsp; <strong><code>C(n, r) = C(n, n − r)</code></strong><br><strong>Giá trị biên hay dùng:</strong> &nbsp; <code>C(n, 0) = 1</code> &nbsp;·&nbsp; <code>C(n, n) = 1</code> &nbsp;·&nbsp; <code>C(n, 1) = n</code> &nbsp;·&nbsp; <strong><code>C(n, 2) = n(n − 1) / 2</code></strong></div>

<p><strong>Vì sao <code>C(n, r) = C(n, n − r)</code> LUÔN đúng? (Trực giác song ánh — không cần biến đổi đại số!):</strong> Lớp đồ án SWP391 có <strong>10 sinh viên</strong>, thầy yêu cầu chọn <strong>8 bạn</strong> đi demo sản phẩm cho khách hàng. Chọn <em>8 bạn ĐI</em> hoàn toàn tương đương 1-1 với chọn <em>2 bạn Ở LẠI</em>! Mỗi tập con 8 người xác định duy nhất phần bù 2 người. Trong phòng thi mẹo này tiết kiệm cực nhiều thời gian: gặp <code>C(10, 8)</code>, đừng ngồi nhân 8 thừa số — lật ngay thành <code>C(10, 2) = (10 · 9) / 2 = 45</code>!</p>
<p><strong>Mẹo rút gọn nhẩm trên nháp (ĐỪNG BAO GIỜ tính giai thừa khổng lồ!):</strong> Đừng tính <code>12! = 479,001,600</code> làm gì cho nhầm! Để tính <code>C(12, 3)</code>, chỉ viết 3 thừa số giảm dần trên tử và <code>3!</code> dưới mẫu, rồi rút gọn TRƯỚC khi nhân:</p>
<p><code>C(12, 3) = (12 · 11 · 10) / (3 · 2 · 1) = (12 / 6) · 11 · 10 = 2 · 110 = 220</code>.</p>
<p><strong>Cầu nối thẳng sang Chương 7 (Đồ thị) &amp; đề thi thật MAD101:</strong> Vì sao đơn đồ thị vô hướng có <code>n</code> đỉnh chứa tối đa <code>n(n − 1) / 2</code> cạnh (<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d7-3-do-thi-dac-biet">Bài 7.3 — đồ thị đầy đủ <code>K<sub>n</sub></code></a>)? Bởi vì mỗi cạnh vô hướng chính là một <strong>cặp 2 đỉnh phân biệt không kể thứ tự</strong> <code>{u, v}</code> — số cạnh chính là <code>C(n, 2) = n(n − 1) / 2</code>! Khi đề FE hỏi số cạnh tối đa của đơn đồ thị 20 đỉnh, bạn bấm ra ngay <code>C(20, 2) = (20 · 19) / 2 = 190</code> trong 3 giây! Còn số chữ số <code>1</code> trong ma trận kề của <code>K<sub>n</sub></code> đếm các cặp đỉnh <em>có thứ tự</em> <code>(u, v)</code> với <code>u ≠ v</code>, chính là <code>P(n, 2) = n(n − 1)</code>!</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Quy tắc nhân</span><span class="lz-v">Chọn nối tiếp có thứ tự, CHO phép lặp: <code>n<sup>r</sup></code> (vd mã PIN 4 số: <code>10<sup>4</sup> = 10,000</code>, tổng số hàm <code>A → B</code>: <code>n<sup>m</sup></code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Hoán vị P(n, r)</span><span class="lz-v">Quy tắc nhân KHÔNG cho lặp (thứ tự vẫn quan trọng): <code>n(n − 1)…(n − r + 1) = n! / (n − r)!</code> (xếp hạng, chức vụ phân biệt, hàm đơn ánh).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Quy tắc chia (÷ r!)</span><span class="lz-v">Mỗi nhóm không thứ tự cỡ <code>r</code> bị đếm lặp đúng <code>r!</code> lần trong <code>P(n, r)</code>. Chia cho <code>r!</code> để xoá thứ tự nội bộ.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Tổ hợp C(n, r)</span><span class="lz-v">Tập con không thứ tự, không lặp: <code>n! / (r!(n − r)!)</code> (uỷ ban ngang vai, chuỗi bit có <code>k</code> số 1, cạnh <code>K<sub>n</sub></code>, hệ số nhị thức).</span></div>
</div>

<h3>3. Khi nào có thứ tự? Bảng 4 trường hợp &amp; cây quyết định</h3>
<p>Lỗi mất điểm phổ biến nhất khi thi đếm không phải cộng trừ sai, mà là chọn nhầm <code>P</code> khi đề cần <code>C</code>, hoặc dùng <code>P</code> khi đề cho phép lặp. Hãy tự hỏi ĐÚNG HAI câu hỏi nhị phân theo thứ tự: <strong>(1) Đổi chỗ hai đối tượng vừa chọn có tạo ra kết quả KHÁC không?</strong> (có thứ tự?) và <strong>(2) Một đối tượng có được chọn lại lần thứ hai không?</strong> (có lặp?).</p>

<table>
  <thead>
    <tr><th>Dạng chọn</th><th>Có thứ tự?</th><th>Có lặp?</th><th>Công thức</th><th>Ví dụ đời thường / đề thi</th></tr>
  </thead>
  <tbody>
    <tr><td>Có thứ tự, có lặp</td><td><strong>Có</strong></td><td><strong>Có</strong></td><td><code>n<sup>r</sup></code></td><td>PIN 4 số (<code>10<sup>4</sup></code>); chuỗi bit dài <code>n</code> (<code>2<sup>n</sup></code>); mọi hàm <code>r → n</code></td></tr>
    <tr><td>Có thứ tự, không lặp</td><td><strong>Có</strong></td><td><strong>Không</strong></td><td><strong><code>P(n, r) = n! / (n − r)!</code></strong></td><td>Giải Nhất/Nhì/Ba; Chủ tịch/Phó/Thư ký; hàm đơn ánh (one-to-one)</td></tr>
    <tr><td>Không thứ tự, không lặp</td><td><strong>Không</strong></td><td><strong>Không</strong></td><td><strong><code>C(n, r) = n! / (r!(n − r)!)</code></strong></td><td>Uỷ ban ngang vai; tập con cỡ <code>r</code>; cạnh đồ thị vô hướng <code>C(n, 2)</code>; chuỗi bit có <code>r</code> số 1</td></tr>
    <tr><td>Không thứ tự, có lặp</td><td><strong>Không</strong></td><td><strong>Có</strong></td><td><code>C(n + r − 1, r)</code> <em>(★ Nâng cao)</em></td><td>Mua <code>r</code> lon nước từ <code>n</code> loại (Rosen 6.5 — ngoài FLM, xem mục ★ Nâng cao)</td></tr>
  </tbody>
</table>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Làm "Phép thử đổi chỗ"</span><span class="lz-d">Lấy 2 phần tử đã chọn (vd An và Bình) rồi tráo chỗ cho nhau. Kết quả đổi (Chủ tịch ↔ Thư ký, Nhất ↔ Nhì, vị trí ký tự) ⇒ <strong>có thứ tự</strong>. Không đổi (cùng trong 1 nhóm) ⇒ <strong>không thứ tự</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Kiểm tra có lặp hay không</span><span class="lz-d">Soi từ khoá tiếng Anh: <em>"distinct"</em>, <em>"different"</em>, <em>"without replacement"</em>, <em>"committee"</em>, <em>"subset"</em> ⇒ KHÔNG lặp. <em>"strings"</em>, <em>"PIN"</em>, <em>"any function"</em> ⇒ cho lặp trừ khi đề cấm.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chốt công thức gốc</span><span class="lz-d">Có thứ tự + Lặp ⇒ <code>n<sup>r</sup></code> · Có thứ tự + Không lặp ⇒ <code>P(n, r)</code> · Không thứ tự + Không lặp ⇒ <code>C(n, r)</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Ghép các điều kiện</span><span class="lz-d">Nhiều bước độc lập nối tiếp ⇒ nhân. Nhiều trường hợp rời nhau ⇒ cộng. <em>"At least one"</em> / <em>"not both"</em> ⇒ lấy phần bù <code>Tổng − Xấu</code>!</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Cùng 3 người, đổi một cụm từ tiếng Anh" làm đáp số lệch đúng <code>3! = 6</code> lần!</strong> So sánh hai câu đề:<br>
• <em>"Choose a 3-person committee from 10 students"</em> (chọn uỷ ban 3 người, không phân chức) ⇒ thứ tự KHÔNG quan trọng ⇒ <code>C(10, 3) = 120</code>.<br>
• <em>"Choose a President, Vice President, and Treasurer from 10 students"</em> (chọn Chủ tịch, Phó chủ tịch, Thủ quỹ — mỗi người tối đa 1 chức) ⇒ đổi chỗ An và Bình là đổi chức vụ ⇒ thứ tự QUAN TRỌNG ⇒ <code>P(10, 3) = 720</code>.<br>
Luôn tìm xem trong đề có <strong>nhãn chức vụ / thứ hạng / vị trí phân biệt</strong> không trước khi bấm <code>C</code> hay <code>P</code>!</p></div>

<h3>4. Chuỗi bit có đúng <code>k</code> số 1 — và chuỗi chữ số có đúng <code>k</code> ký tự</h3>
<p>Thoạt nhìn, chuỗi bit rõ ràng là <em>có thứ tự</em> (<code>1010</code> khác hẳn <code>0101</code>!). Vậy tại sao ta lại dùng <strong>tổ hợp <code>C(n, k)</code></strong> — công thức không thứ tự — để đếm số chuỗi bit độ dài <code>n</code> có <strong>đúng <code>k</code> số 1</strong>?</p>
<p><strong>Cú "à há" để nhớ mãi:</strong> Bạn KHÔNG hề xếp các ký tự phân biệt! Tất cả <code>k</code> chữ số <code>1</code> đều <em>giống hệt nhau</em>, và <code>n − k</code> chữ số <code>0</code> cũng <em>giống hệt nhau</em>. Để tạo một chuỗi bit dài <code>n</code> có đúng <code>k</code> số 1, việc DUY NHẤT bạn cần làm là <strong>chọn ra <code>k</code> vị trí</strong> (trong tập vị trí <code>{1, 2, …, n}</code>) để đặt số <code>1</code> — các vị trí còn lại tự động bị ép là <code>0</code>! Chọn tập vị trí <code>{2, 5}</code> hay chọn <code>{5, 2}</code> đều sinh ra CÙNG MỘT chuỗi bit (có số <code>1</code> ở ô 2 và ô 5). Vì thứ tự chọn vị trí không quan trọng nên số chuỗi bit chính xác là <strong><code>C(n, k)</code></strong>!</p>

<div class="formula"><span class="lbl">Chuỗi bit &amp; Chuỗi ký tự có số lượng cố định (Rosen 6.3 Ví dụ 11 &amp; Dạng đề FE)</span><strong>Chuỗi bit độ dài <code>n</code> có ĐÚNG <code>k</code> số <code>1</code> (hoặc <code>k</code> số <code>0</code>):</strong> &nbsp; <strong><code>C(n, k)</code></strong><br><strong>Chuỗi bit độ dài <code>n</code> có ÍT NHẤT <code>k</code> số <code>1</code>:</strong> &nbsp; <code>C(n, k) + C(n, k + 1) + … + C(n, n)</code> &nbsp; (hoặc <code>2<sup>n</sup> − [C(n, 0) + … + C(n, k − 1)]</code>)<br><strong>Chuỗi độ dài <code>n</code> trên bảng chữ cái cỡ <code>b</code> chứa ĐÚNG <code>k</code> ký tự <code>s</code> cho trước:</strong><br><strong><code>C(n, k) · (b − 1)<sup>n−k</sup></code></strong><br><em>Trường hợp đề thi (chữ số thập phân <code>0–9</code>, <code>b = 10</code>):</em> &nbsp; <strong><code>C(n, k) · 9<sup>n−k</sup></code></strong></div>

<p><strong>Quy trình 2 bước cho dạng bài ruột của đề FE — chuỗi chữ số thập phân có đúng <code>k</code> chữ số giống nhau:</strong> Nhớ dạng câu đề thật MAD101 <em>"How many strings of <code>n</code> decimal digits contain exactly <code>k</code> copies of the digit 9?"</em>:</p>
<ul>
  <li><strong>Bước 1 (chọn vị trí cho chữ số mục tiêu):</strong> Chọn <code>k</code> ô trong <code>n</code> ô để đặt chữ số mục tiêu ⇒ <code>C(n, k)</code> cách (không kể thứ tự chọn ô vì cả <code>k</code> ô đều điền cùng một chữ số).</li>
  <li><strong>Bước 2 (điền <code>n − k</code> ô còn lại):</strong> Mỗi ô còn lại được điền BẤT KỲ chữ số nào trong <code>b − 1 = 9</code> chữ số khác (cấm dùng lại chữ số mục tiêu, nếu không sẽ vượt quá <code>k</code> lần!), và giữa các ô còn lại ĐƯỢC lặp ⇒ <code>9<sup>n−k</sup></code> cách.</li>
  <li><strong>Nhân hai bước theo Quy tắc nhân:</strong> <code>C(n, k) · 9<sup>n−k</sup></code>. Kiểm lại với độ dài 4 có đúng ba số 9: <code>C(4, 3) · 9<sup>1</sup> = 4 · 9 = 36</code> — khớp ngay Bài 6.2, mà nay mở rộng dễ dàng lên chuỗi dài 7 có đúng ba số 9 (<code>C(7, 3) · 9<sup>4</sup> = 35 · 6561 = 229,635</code>) mà không thể liệt kê tay nổi!</li>
</ul>
<p><strong>"Nếu… thì sao?" — Phân biệt "strings of digits" (chuỗi chữ số) vs "n-digit positive integers" (số nguyên dương <code>n</code> chữ số):</strong> Soi kỹ tiếng Anh! <strong>String of 4 decimal digits</strong> (chuỗi chữ số) CHO PHÉP chữ số đầu bằng <code>0</code> (như <code>0999</code>). Còn <strong>4-digit positive integer</strong> (số nguyên dương 4 chữ số) CẤM số <code>0</code> đứng đầu, khi đó phải tách 2 trường hợp: chữ số đầu là <code>9</code> vs chữ số đầu nằm trong <code>{1, …, 8}</code> (chỉ có 8 cách, không phải 9!). Đọc kỹ đề hỏi <em>string</em> hay <em>integer</em> nhé!</p>

<h3>5. Chọn uỷ ban có điều kiện &amp; xếp hàng có ràng buộc — diệt bẫy đếm trùng kinh điển</h3>
<p>Các bài chọn uỷ ban (<em>committee selection</em>) kết hợp <code>C(n, r)</code> với Quy tắc nhân, Quy tắc cộng và Phần bù. Hãy hình dung bạn đang lập một <strong>nhóm đồ án SWP391 gồm 4 người</strong> từ <strong>6 sinh viên Frontend</strong> và <strong>5 sinh viên Backend</strong> (tổng 11 sinh viên). Xem 4 kiểu điều kiện hay gặp nhất:</p>
<ol>
  <li><strong>Chia tỷ lệ cố định ("đúng 2 Frontend VÀ 2 Backend"):</strong> Chọn 2 trong 6 Frontend (<code>C(6, 2) = 15</code>) <strong>VÀ</strong> chọn 2 trong 5 Backend (<code>C(5, 2) = 10</code>). Hai nhóm nguồn tách biệt nhau nên nhân: <code>C(6, 2) · C(5, 2) = 15 · 10 = 150</code> nhóm.</li>
  <li><strong>Điều kiện "ít nhất một" ("ít nhất 1 Frontend VÀ ít nhất 1 Backend"):</strong> Có HAI cách chuẩn tuyệt đối luôn cho cùng đáp số:
    <ul>
      <li><em>Cách A (chia trường hợp rời nhau — Quy tắc cộng):</em> Các cấu trúc hợp lệ là <code>(1 FE, 3 BE)</code>, <code>(2 FE, 2 BE)</code>, hoặc <code>(3 FE, 1 BE)</code> ⇒ <code>C(6,1)C(5,3) + C(6,2)C(5,2) + C(6,3)C(5,1) = 60 + 150 + 100 = 310</code>.</li>
      <li><em>Cách B (đếm phần bù — nhanh hơn hẳn!):</em> Lấy TẤT CẢ nhóm 4 người <code>C(11, 4) = 330</code>, trừ đi hai trường hợp xấu: toàn Frontend <code>C(6, 4) = 15</code> và toàn Backend <code>C(5, 4) = 5</code> ⇒ <code>330 − 15 − 5 = 310</code>!</li>
    </ul>
  </li>
  <li><strong>"Hai người không bao giờ làm chung" (vd An và Bình không cùng nằm trong uỷ ban 4 người chọn từ 9 ứng viên):</strong>
    <ul>
      <li><em>Cách phần bù (1 dòng!):</em> Tổng số uỷ ban <code>C(9, 4) = 126</code> trừ đi số uỷ ban xấu chứa CẢ An và Bình (ghim sẵn cả hai vào ban, chọn thêm 2 người từ 7 người còn lại ⇒ <code>C(7, 2) = 21</code>) = <code>126 − 21 = 105</code>!</li>
      <li><em>Tự kiểm bằng trường hợp rời nhau:</em> Chỉ có An (<code>C(7, 3) = 35</code>) + Chỉ có Bình (<code>C(7, 3) = 35</code>) + Không có ai trong hai (<code>C(7, 4) = 35</code>) = <code>105</code> ✓.</li>
    </ul>
  </li>
  <li><strong>Xếp hàng ngang có điều kiện ("đứng cạnh nhau" vs "không đứng cạnh nhau"):</strong> Khi xếp người thành <em>hàng dọc/ngang</em> (thứ tự quan trọng!):
    <ul>
      <li><strong>Kỹ thuật gom khối (Block Method — "phải đứng cạnh nhau"):</strong> Dán keo <code>k</code> người bắt buộc đứng cạnh nhau thành <strong>1 khối lớn</strong>. Xếp <code>(n − k)</code> người còn lại cùng 1 khối đó trong <code>(n − k + 1)!</code> cách, rồi mở khối ra hoán vị <code>k</code> người bên trong trong <code>k!</code> cách ⇒ <strong><code>(n − k + 1)! · k!</code></strong>. (Ví dụ: xếp 5 bạn thành hàng sao cho An và Bình đứng cạnh nhau: <code>4! · 2! = 24 · 2 = 48</code>.)</li>
      <li><strong>Kỹ thuật chèn khe (Gap Method — "không hai người nào của nhóm B đứng cạnh nhau"):</strong> Trước hết xếp <code>a</code> người nhóm A thành hàng trong <code>a!</code> cách; họ tạo ra đúng <code>a + 1</code> khe hở (tính cả 2 đầu mút: <code>_ A _ A _ … _ A _</code>). Chọn và xếp <code>b</code> người phân biệt của nhóm B vào <code>b</code> khe khác nhau trong <code>P(a + 1, b)</code> cách (hoặc <code>C(a + 1, b)</code> nếu các phần tử nhóm B giống hệt nhau, như số <code>1</code> trong chuỗi bit không có hai số <code>1</code> kề nhau!) ⇒ <strong><code>a! · P(a + 1, b)</code></strong> (với <code>b ≤ a + 1</code>).</li>
    </ul>
  </li>
</ol>

<div class="formula"><span class="lbl">Bộ công thức uỷ ban &amp; xếp hàng có điều kiện</span><strong>Chọn đúng tỷ lệ từ 2 nhóm rời nhau (cỡ <code>m, n</code>):</strong> &nbsp; <code>C(m, a) · C(n, b)</code><br><strong>Ít nhất 1 người từ nhóm A (cỡ <code>m</code>) trong uỷ ban <code>k</code> người từ <code>m + n</code> người:</strong> &nbsp; <code>C(m + n, k) − C(n, k)</code><br><strong>Hai người cụ thể KHÔNG cùng vào uỷ ban <code>k</code> người từ <code>n</code> người:</strong> &nbsp; <code>C(n, k) − C(n − 2, k − 2)</code><br><strong>Xếp hàng — <code>k</code> người dính liền nhau (Gom khối / Block Method):</strong> &nbsp; <code>(n − k + 1)! · k!</code><br><strong>Xếp hàng — <code>b</code> người phân biệt không đứng cạnh nhau giữa <code>a</code> người khác (Chèn khe / Gap Method, <code>b ≤ a + 1</code>):</strong> &nbsp; <code>a! · P(a + 1, b)</code></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Lỗi đếm trùng số 1 trong bài chọn uỷ ban có "ít nhất một" (at least one)!</strong> Chọn 4 dev từ 6 Frontend + 5 Backend sao cho có <em>"ít nhất 1 Frontend và ít nhất 1 Backend"</em>. Rất nhiều bạn lập luận nghe cực kỳ hợp lý: <em>"Chọn trước 1 Frontend cho chắc ăn trong <code>C(6, 1)</code> cách, chọn trước 1 Backend trong <code>C(5, 1)</code> cách, rồi chọn bừa 2 người nữa từ 9 người còn lại trong <code>C(9, 2)</code> cách ⇒ <code>6 · 5 · 36 = 1,080</code>."</em><br>
<strong>KHOAN ĐÃ — sao số nhóm CÓ ĐIỀU KIỆN (1,080) lại LỚN GẤP BA LẦN TẤT CẢ nhóm 4 người không điều kiện (<code>C(11, 4) = 330</code>)?!</strong><br>
Bởi vì bạn đã vô tình phong chức "người đại diện được chọn trước"! Cùng một nhóm <code>{F1, F2, B1, B2}</code> bị đếm tới BỐN LẦN: một lần khi <code>(F1, B1)</code> làm cặp chọn trước, một lần với <code>(F1, B2)</code>, một lần với <code>(F2, B1)</code>, và một lần với <code>(F2, B2)</code>! Đau hơn nữa, nhóm <code>(1 FE, 3 BE)</code> bị đếm lặp 3 lần còn nhóm <code>(2 FE, 2 BE)</code> bị đếm lặp 4 lần — số lần lặp KHÔNG đều nên Quy tắc chia cũng bó tay! <strong>Luật sắt:</strong> Gặp uỷ ban có <em>"ít nhất một"</em>, TUYỆT ĐỐI KHÔNG "chọn trước 1 người rồi chọn phần còn lại" — LUÔN dùng <strong>chia trường hợp rời nhau</strong> hoặc <strong>Phần bù (<code>Tổng − Xấu</code>)</strong>! (Ở mục 🐍 bên dưới, Python sẽ in từng nhóm bị đếm trùng ra trước mắt bạn.)</p></div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chuỗi bit có đúng <code>k</code> số 1</div><div class="lz-nsub">Chọn <code>k</code> vị trí trong <code>n</code> ô để đặt số <code>1</code> ⇒ <code>C(n, k)</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chuỗi chữ số có đúng <code>k</code> chữ số <code>d</code></div><div class="lz-nsub">Chọn <code>k</code> ô đặt chữ số <code>d</code>, điền <code>n − k</code> ô còn lại bằng 9 chữ số kia ⇒ <code>C(n, k) · 9<sup>n−k</sup></code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Uỷ ban "ít nhất một" hoặc "không cùng nhau"</div><div class="lz-nsub">Dùng Phần bù <code>Tổng − Xấu</code> hoặc cộng trường hợp rời nhau. Cấm "chọn trước 1 rồi chọn nốt"!</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Xếp hàng "cạnh nhau" / "không cạnh nhau"</div><div class="lz-nsub">Cạnh nhau ⇒ Gom khối <code>(n − k + 1)! · k!</code>. Không cạnh nhau ⇒ Chèn khe <code>a! · P(a + 1, b)</code>.</div></div></div>
</div>

<h3>6. Nhắc lại: Nhị thức Newton, hệ số nhị thức và đồng nhất thức Pascal (Rosen 6.4)</h3>
<p>Vì sao <code>C(n, k)</code> luôn được gọi là <strong>hệ số nhị thức (binomial coefficient)</strong>? Hãy tự nhân khai triển <code>(x + y)<sup>3</sup> = (x + y)(x + y)(x + y)</code>! Khi nhân bung <code>n</code> dấu ngoặc <code>(x + y)(x + y)…(x + y)</code>, mỗi số hạng sinh ra bằng cách chọn <code>x</code> hoặc <code>y</code> từ MỖI dấu ngoặc trong <code>n</code> ngoặc. Muốn ra tích <code>x<sup>n−j</sup> y<sup>j</sup></code>, bạn phải lấy <code>y</code> từ <strong>đúng <code>j</code> dấu ngoặc</strong> (và lấy <code>x</code> từ <code>n − j</code> ngoặc còn lại). Có bao nhiêu cách chọn <code>j</code> dấu ngoặc để lấy <code>y</code>? Chính xác <strong><code>C(n, j)</code></strong> cách! Đúng một câu trực giác đó đã chứng minh trọn vẹn <strong>Định lý nhị thức Newton (Binomial Theorem)</strong>!</p>

<div class="formula"><span class="lbl">Nhị thức Newton &amp; Các đồng nhất thức vàng (Rosen 6.4 — Định lý 1, Hệ quả 1–2, Định lý 2)</span><strong>Định lý nhị thức Newton (với mọi số nguyên <code>n ≥ 0</code>):</strong><br><strong><code>(x + y)<sup>n</sup> = Σ<sub>j=0</sub><sup>n</sup> C(n, j) · x<sup>n−j</sup> · y<sup>j</sup></code></strong><br><em>Đọc ký hiệu Σ thành lời:</em> "Xích-ma với <code>j</code> chạy từ <code>0</code> tới <code>n</code> — tức cộng hết các số hạng <code>C(n, j) · x<sup>n−j</sup> · y<sup>j</sup></code> lại khi <code>j = 0, 1, …, n</code>."<br><strong>Hệ quả 1 (thay <code>x = 1, y = 1</code>):</strong> &nbsp; <code>Σ<sub>k=0</sub><sup>n</sup> C(n, k) = 2<sup>n</sup></code> &nbsp; (tổng số tập con mọi kích cỡ = lực lượng tập luỹ thừa <code>|P(S)|</code>!)<br><strong>Hệ quả 2 (thay <code>x = 1, y = −1</code>, với <code>n ≥ 1</code>):</strong> &nbsp; <code>Σ<sub>k=0</sub><sup>n</sup> (−1)<sup>k</sup> C(n, k) = 0</code> &nbsp; (số tập con cỡ chẵn = số tập con cỡ lẻ!)<br><strong>Đồng nhất thức Pascal (với <code>1 ≤ k ≤ n</code>):</strong> &nbsp; <strong><code>C(n + 1, k) = C(n, k − 1) + C(n, k)</code></strong></div>

<p><strong>Trực giác đếm cho Đồng nhất thức Pascal (không cần đụng công thức giai thừa!):</strong> Giả sử bạn cần chọn một đội <code>k</code> người từ <code>n + 1</code> sinh viên, trong đó có bạn <strong>Cường</strong>. Mọi đội hợp lệ chỉ rơi vào đúng một trong hai trường hợp rời nhau: (1) <strong>có Cường trong đội</strong> — vậy chỉ cần chọn thêm <code>k − 1</code> người từ <code>n</code> bạn còn lại trong <code>C(n, k − 1)</code> cách — HOẶC (2) <strong>không có Cường</strong> — vậy chọn cả <code>k</code> người từ <code>n</code> bạn còn lại trong <code>C(n, k)</code> cách. Theo Quy tắc cộng, ta lập tức có <code>C(n + 1, k) = C(n, k − 1) + C(n, k)</code>! Xếp các hàng này chồng lên nhau ra <strong>Tam giác Pascal (Pascal&#39;s Triangle)</strong>, nơi mỗi số bên trong bằng tổng hai số ngay phía trên nó — cũng là nền tảng cho bảng quy hoạch động <code>O(n · k)</code> tính <code>C(n, k)</code> không cần giai thừa và không lo tràn số!</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Quên hệ số hoặc dấu trừ trong <code>(ax − by)<sup>n</sup></code>!</strong> Khi đề hỏi hệ số của <code>x<sup>3</sup> y<sup>2</sup></code> trong khai triển <code>(2x − 3y)<sup>5</sup></code>, ĐỪNG dừng lại ở <code>C(5, 2) = 10</code>! Phải thay CẢ CỤM <code>(2x)</code> và <code>(−3y)</code> vào công thức: <code>C(5, 2) · (2x)<sup>3</sup> · (−3y)<sup>2</sup> = 10 · 8x<sup>3</sup> · 9y<sup>2</sup> = 720 x<sup>3</sup> y<sup>2</sup></code>. Chú ý kỹ dấu trừ: <code>(−3)<sup>2</sup> = +9</code> (mũ chẵn ⇒ dương), còn với <code>x<sup>2</sup> y<sup>3</sup></code> thì <code>(−3)<sup>3</sup> = −27</code> (mũ lẻ ⇒ âm <code>−1080</code>)!</p></div>

<h3>✍ Ví dụ tính tay</h3>
<p>Hãy tự giải từng ví dụ trên giấy nháp trước — tập thói quen gạch chân từ khoá nhận diện dạng — rồi đối chiếu ngay với khối Python chạy thật phía dưới.</p>

<p><strong>Ví dụ 1 (Cơ bản — Phân biệt Hoán vị vs Tổ hợp &amp; Nối sang Đồ thị / Hàm số):</strong><br>
<em>Đề bài:</em> (a) Trong một cuộc thi hackathon FPTU có 8 đội, có bao nhiêu cách trao giải Nhất, Nhì, Ba (không đội nào nhận hai giải)? (b) Từ 8 đội đó, có bao nhiêu cách chọn ra 3 đội đại diện đi triển lãm (vai trò 3 đội ngang nhau)? (c) Tìm số cạnh tối đa của đơn đồ thị vô hướng 12 đỉnh <code>K<sub>12</sub></code>, và số hàm đơn ánh từ tập 3 phần tử vào tập 7 phần tử.<br>
<em>Nhận diện dạng:</em> (a) "Nhất, Nhì, Ba" ⇒ thứ hạng phân biệt, có thứ tự, không lặp ⇒ <code>P(8, 3)</code>. (b) "đại diện, ngang nhau" ⇒ không thứ tự, không lặp ⇒ <code>C(8, 3)</code>. (c) Cạnh vô hướng = cặp 2 đỉnh không thứ tự ⇒ <code>C(12, 2)</code>; hàm đơn ánh <code>3 → 7</code> = chọn 3 giá trị đích có thứ tự không lặp ⇒ <code>P(7, 3)</code>.<br>
<em>Thay số từng bước:</em></p>
<ul>
  <li>(a) <code>P(8, 3) = 8! / (8 − 3)! = 8! / 5! = 8 · 7 · 6 =</code> <strong><code>336</code></strong> cách trao giải.</li>
  <li>(b) <code>C(8, 3) = P(8, 3) / 3! = (8 · 7 · 6) / (3 · 2 · 1) = 336 / 6 =</code> <strong><code>56</code></strong> đoàn đại diện. (Kiểm đối xứng: <code>C(8, 5) = C(8, 8 − 5) = C(8, 3) = 56</code>, và <code>3! · C(8, 3) = 6 · 56 = 336 = P(8, 3)</code>!)</li>
  <li>(c) Số cạnh tối đa của <code>K<sub>12</sub></code>: <code>C(12, 2) = (12 · 11) / 2 =</code> <strong><code>66</code></strong> cạnh. Số hàm đơn ánh từ 3 phần tử vào 7 phần tử: <code>P(7, 3) = 7 · 6 · 5 =</code> <strong><code>210</code></strong> hàm.</li>
</ul>
<p><em>Kết luận:</em> Có <strong>336</strong> cách trao giải Nhất/Nhì/Ba, <strong>56</strong> đoàn đại diện 3 đội, <strong>66</strong> cạnh tối đa trên 12 đỉnh, và <strong>210</strong> hàm đơn ánh.</p>

<pre><code class="language-python">import itertools
import math

# Ví dụ 1a: Xếp giải Nhất, Nhì, Ba cho 8 đội (có thứ tự -&gt; P(8, 3))
teams = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8']
p_formula = math.perm(8, 3)
p_brute = len(list(itertools.permutations(teams, 3)))
print(f"1a) Rank 3 of 8 teams: P(8, 3) = {p_formula}, brute-force = {p_brute}")

# Ví dụ 1b: Chọn đoàn 3 đội từ 8 đội (không thứ tự -&gt; C(8, 3))
c_formula = math.comb(8, 3)
c_sym = math.comb(8, 5)
c_brute = len(list(itertools.combinations(teams, 3)))
print(f"1b) Pick 3 of 8 teams: C(8, 3) = {c_formula}, C(8, 5) = {c_sym}, brute-force = {c_brute}")
print(f"    Check P(8, 3) = 3! * C(8, 3): {math.factorial(3)} * {c_formula} = {math.factorial(3) * c_formula}")

# Ví dụ 1c: Cạnh tối đa của K_12 (C(12, 2)) và hàm đơn ánh 3 -&gt; 7 (P(7, 3))
edges_k12_formula = math.comb(12, 2)
edges_k12_brute = len(list(itertools.combinations(range(12), 2)))
inj_formula = math.perm(7, 3)
inj_brute = sum(1 for f in itertools.product(range(7), repeat=3) if len(set(f)) == 3)
print(f"1c) Max edges of K_12: C(12, 2) = {edges_k12_formula}, brute-force = {edges_k12_brute}")
print(f"    One-to-one functions (3 -&gt; 7): P(7, 3) = {inj_formula}, brute-force = {inj_brute}")</code></pre>
<div class="out">1a) Rank 3 of 8 teams: P(8, 3) = 336, brute-force = 336
1b) Pick 3 of 8 teams: C(8, 3) = 56, C(8, 5) = 56, brute-force = 56
    Check P(8, 3) = 3! * C(8, 3): 6 * 56 = 336
1c) Max edges of K_12: C(12, 2) = 66, brute-force = 66
    One-to-one functions (3 -&gt; 7): P(7, 3) = 210, brute-force = 210</div>

<p><strong>Ví dụ 2 (Trung bình — Chuỗi bit &amp; chuỗi chữ số thập phân có đúng / "ít nhất" <code>k</code> ký tự):</strong><br>
<em>Đề bài:</em> (a) Có bao nhiêu chuỗi 10 bit chứa <em>đúng</em> bốn số <code>1</code>? (b) Có bao nhiêu chuỗi 10 bit chứa <em>ít nhất</em> tám số <code>1</code>? (c) Có bao nhiêu chuỗi gồm 5 chữ số thập phân (<code>0–9</code>) chứa <em>đúng</em> ba chữ số <code>8</code>?<br>
<em>Nhận diện dạng:</em> (a) "10 bit, đúng 4 số 1" ⇒ chọn 4 vị trí trong 10 ⇒ <code>C(10, 4)</code>. (b) "ít nhất 8 số 1" ⇒ tách 3 trường hợp rời nhau <code>k = 8, 9, 10</code> ⇒ Quy tắc cộng + <code>C</code>. (c) "5 chữ số, đúng ba số 8" ⇒ chọn 3 vị trí cho số <code>8</code> (<code>C(5, 3)</code>) VÀ điền 2 vị trí còn lại từ 9 chữ số khác <code>8</code> (<code>9<sup>2</sup></code>).<br>
<em>Thay số từng bước:</em></p>
<ul>
  <li>(a) <code>C(10, 4) = (10 · 9 · 8 · 7) / (4 · 3 · 2 · 1) = (10 · 9 · 8 · 7) / 24 = 10 · 3 · 7 =</code> <strong><code>210</code></strong> chuỗi bit.</li>
  <li>(b) Tách 3 trường hợp rời nhau (áp đối xứng <code>C(10, 8) = C(10, 2)</code>):<br>
    • Đúng 8 số 1: <code>C(10, 8) = C(10, 2) = (10 · 9) / 2 = 45</code><br>
    • Đúng 9 số 1: <code>C(10, 9) = C(10, 1) = 10</code><br>
    • Đúng 10 số 1: <code>C(10, 10) = 1</code><br>
    • Quy tắc cộng: <code>45 + 10 + 1 =</code> <strong><code>56</code></strong> chuỗi bit.</li>
  <li>(c) Bước 1: chọn 3 vị trí đặt ba số <code>8</code>: <code>C(5, 3) = C(5, 2) = (5 · 4) / 2 = 10</code>.<br>
    Bước 2: điền <code>5 − 3 = 2</code> vị trí còn lại từ <code>{0, 1, 2, 3, 4, 5, 6, 7, 9}</code> (mỗi ô 9 cách, cho phép lặp): <code>9<sup>2</sup> = 81</code>.<br>
    Quy tắc nhân: <code>10 · 81 =</code> <strong><code>810</code></strong> chuỗi chữ số.</li>
</ul>
<p><em>Kết luận:</em> Có <strong>210</strong> chuỗi 10 bit chứa đúng 4 số 1, <strong>56</strong> chuỗi chứa ít nhất 8 số 1, và <strong>810</strong> chuỗi 5 chữ số chứa đúng ba chữ số 8.</p>

<pre><code class="language-python">import itertools
import math

# Ví dụ 2a: Chuỗi 10 bit có đúng 4 số 1
bit10_exact4_formula = math.comb(10, 4)
bit10_exact4_brute = sum(1 for b in itertools.product('01', repeat=10) if b.count('1') == 4)
print(f"2a) 10-bit strings with exactly four 1s: C(10, 4) = {bit10_exact4_formula}, brute-force = {bit10_exact4_brute}")

# Ví dụ 2b: Chuỗi 10 bit có ít nhất 8 số 1
bit10_ge8_formula = math.comb(10, 8) + math.comb(10, 9) + math.comb(10, 10)
bit10_ge8_brute = sum(1 for b in itertools.product('01', repeat=10) if b.count('1') &gt;= 8)
print(f"2b) 10-bit strings with &gt;= eight 1s: C(10,8)+C(10,9)+C(10,10) = {bit10_ge8_formula}, brute-force = {bit10_ge8_brute}")

# Ví dụ 2c: Chuỗi 5 chữ số thập phân có đúng 3 chữ số 8
dig5_exact3_formula = math.comb(5, 3) * (9 ** 2)
dig5_exact3_brute = sum(1 for s in itertools.product('0123456789', repeat=5) if s.count('8') == 3)
print(f"2c) 5-digit strings with exactly three 8s: C(5, 3) * 9^2 = {dig5_exact3_formula}, brute-force = {dig5_exact3_brute}")</code></pre>
<div class="out">2a) 10-bit strings with exactly four 1s: C(10, 4) = 210, brute-force = 210
2b) 10-bit strings with &gt;= eight 1s: C(10,8)+C(10,9)+C(10,10) = 56, brute-force = 56
2c) 5-digit strings with exactly three 8s: C(5, 3) * 9^2 = 810, brute-force = 810</div>

<p><strong>Ví dụ 3 (Ngang tầm đề FE — Chọn uỷ ban có điều kiện &amp; Hệ số nhị thức Newton):</strong><br>
<em>Đề bài:</em> (a) Từ 6 dev Frontend và 5 dev Backend, có bao nhiêu cách lập nhóm dự án 4 người có <em>ít nhất 1 Frontend VÀ ít nhất 1 Backend</em>? (b) Từ 9 ứng viên (trong đó có An và Bình), có bao nhiêu cách lập uỷ ban 4 người sao cho An và Bình <em>không cùng</em> ở trong uỷ ban? (c) Tìm hệ số của <code>x<sup>3</sup> y<sup>2</sup></code> và <code>x<sup>2</sup> y<sup>3</sup></code> trong khai triển <code>(2x − 3y)<sup>5</sup></code>.<br>
<em>Nhận diện dạng:</em> (a) "ít nhất 1 mỗi nhóm" ⇒ Phần bù <code>Tổng − Toàn FE − Toàn BE</code> (tự kiểm bằng cộng trường hợp rời nhau). (b) "không cùng ở trong ban" ⇒ Phần bù <code>Tổng − Cả hai cùng vào</code>. (c) Nhị thức Newton với <code>a = 2x, b = −3y, n = 5</code>.<br>
<em>Thay số từng bước:</em></p>
<ul>
  <li>(a) Tổng số nhóm 4 người từ 11 dev: <code>C(11, 4) = (11 · 10 · 9 · 8) / 24 = 330</code>.<br>
    Trường hợp xấu 1 (toàn 4 Frontend): <code>C(6, 4) = C(6, 2) = 15</code>.<br>
    Trường hợp xấu 2 (toàn 4 Backend): <code>C(5, 4) = C(5, 1) = 5</code>.<br>
    Số nhóm hợp lệ = <code>330 − 15 − 5 =</code> <strong><code>310</code></strong>. (Kiểm chéo bằng cộng 3 trường hợp rời nhau: <code>C(6,1)C(5,3) + C(6,2)C(5,2) + C(6,3)C(5,1) = 6·10 + 15·10 + 20·5 = 60 + 150 + 100 = 310</code> ✓!)</li>
  <li>(b) Tổng số uỷ ban 4 người từ 9 ứng viên: <code>C(9, 4) = (9 · 8 · 7 · 6) / 24 = 126</code>.<br>
    Số uỷ ban xấu (chứa CẢ An và Bình ⇒ chọn thêm 2 người từ 7 người còn lại): <code>C(7, 2) = (7 · 6) / 2 = 21</code>.<br>
    Số uỷ ban hợp lệ = <code>126 − 21 =</code> <strong><code>105</code></strong>.</li>
  <li>(c) Số hạng tổng quát của <code>(2x − 3y)<sup>5</sup></code> là <code>C(5, j) · (2x)<sup>5−j</sup> · (−3y)<sup>j</sup></code>:<br>
    • Ứng với <code>x<sup>3</sup> y<sup>2</sup></code>, chọn <code>j = 2</code>: <code>C(5, 2) · 2<sup>3</sup> · (−3)<sup>2</sup> = 10 · 8 · 9 =</code> <strong><code>720</code></strong>.<br>
    • Ứng với <code>x<sup>2</sup> y<sup>3</sup></code>, chọn <code>j = 3</code>: <code>C(5, 3) · 2<sup>2</sup> · (−3)<sup>3</sup> = 10 · 4 · (−27) =</code> <strong><code>−1080</code></strong>.</li>
</ul>
<p><em>Kết luận:</em> Có <strong>310</strong> nhóm dự án đủ cả Frontend và Backend, <strong>105</strong> uỷ ban tách riêng An và Bình, và hai hệ số nhị thức lần lượt là <strong>720</strong> và <strong>−1080</strong>.</p>

<pre><code class="language-python">import itertools
import math

# Ví dụ 3a: 6 Frontend + 5 Backend, chọn 4 có &gt;=1 FE và &gt;=1 BE
fe = ['F1', 'F2', 'F3', 'F4', 'F5', 'F6']
be = ['B1', 'B2', 'B3', 'B4', 'B5']
all_devs = fe + be

cases_sum = (
    math.comb(6, 1) * math.comb(5, 3)
    + math.comb(6, 2) * math.comb(5, 2)
    + math.comb(6, 3) * math.comb(5, 1)
)
complement = math.comb(11, 4) - math.comb(6, 4) - math.comb(5, 4)
trap_overcount = math.comb(6, 1) * math.comb(5, 1) * math.comb(9, 2)
brute_3a = sum(
    1 for team in itertools.combinations(all_devs, 4)
    if any(m in fe for m in team) and any(m in be for m in team)
)
print(f"3a) Committee (&gt;=1 FE, &gt;=1 BE): cases = {cases_sum}, complement = {complement}, brute-force = {brute_3a}")
print(f"    TRAP C(6,1)*C(5,1)*C(9,2) = {trap_overcount} (wrong overcount!)")

# Ví dụ 3b: Chọn 4 từ 9 ứng viên; An và Bình không cùng nằm trong ban
candidates = ['An', 'Binh', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8', 'C9']
comp_3b = math.comb(9, 4) - math.comb(7, 2)
cases_3b = math.comb(7, 3) + math.comb(7, 3) + math.comb(7, 4)
brute_3b = sum(
    1 for team in itertools.combinations(candidates, 4)
    if not ('An' in team and 'Binh' in team)
)
print(f"3b) Committee (An &amp; Binh not together): complement = {comp_3b}, cases = {cases_3b}, brute-force = {brute_3b}")

# Ví dụ 3c: Khai triển (2x - 3y)^5 bằng nhân đa thức trực tiếp
coeffs = {(0, 0): 1}
for _ in range(5):
    nxt = {}
    for (px, py), val in coeffs.items():
        nxt[(px + 1, py)] = nxt.get((px + 1, py), 0) + val * 2
        nxt[(px, py + 1)] = nxt.get((px, py + 1), 0) + val * (-3)
    coeffs = nxt

c_x3y2_formula = math.comb(5, 2) * (2 ** 3) * ((-3) ** 2)
c_x2y3_formula = math.comb(5, 3) * (2 ** 2) * ((-3) ** 3)
print(f"3c) Coeff of x^3 y^2 in (2x - 3y)^5: formula = {c_x3y2_formula}, poly-mult = {coeffs[(3, 2)]}")
print(f"    Coeff of x^2 y^3 in (2x - 3y)^5: formula = {c_x2y3_formula}, poly-mult = {coeffs[(2, 3)]}")</code></pre>
<div class="out">3a) Committee (&gt;=1 FE, &gt;=1 BE): cases = 310, complement = 310, brute-force = 310
    TRAP C(6,1)*C(5,1)*C(9,2) = 1080 (wrong overcount!)
3b) Committee (An &amp; Binh not together): complement = 105, cases = 105, brute-force = 105
3c) Coeff of x^3 y^2 in (2x - 3y)^5: formula = 720, poly-mult = 720
    Coeff of x^2 y^3 in (2x - 3y)^5: formula = -1080, poly-mult = -1080</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Từ Python 3.8 trở lên, thư viện chuẩn đã có sẵn <code>math.perm(n, r)</code> và <code>math.comb(n, r)</code> tính số nguyên lớn chính xác tuyệt đối, không cần cài gói ngoài. Hãy lưu đoạn mã sau thành tệp <code>perm_comb_lab.py</code> rồi chạy trong terminal để NHÌN TẬN MẮT 4 điều: (1) 24 hoán vị gom thành đúng 4 tổ hợp mỗi tổ hợp 6 thứ tự, (2) Tam giác Pascal với tổng mỗi hàng bằng <code>2<sup>n</sup></code> và tổng đan dấu bằng <code>0</code>, (3) vạch trần từng nhóm bị đếm trùng 2–3 lần của công thức bẫy uỷ ban, và (4) biểu đồ thanh ASCII so tốc độ tăng của <code>C(n, 2)</code>, <code>C(n, 3)</code>, <code>P(n, 3)</code>, <code>2<sup>n</sup></code> và <code>n!</code>:</p>

<pre><code class="language-bash"># macOS / Linux
python3 perm_comb_lab.py

# Windows
py perm_comb_lab.py</code></pre>

<pre><code class="language-python">import itertools
import math

print("=== 1. Why P(4, 3) = 3! * C(4, 3): grouping 24 permutations into 4 combinations ===")
items = ['A', 'B', 'C', 'D']
for idx, comb in enumerate(itertools.combinations(items, 3), start=1):
    perms = [''.join(p) for p in itertools.permutations(comb)]
    comb_str = '{' + ', '.join(comb) + '}'
    print(f"Combination {idx} {comb_str} -&gt; {len(perms)} permutations: {', '.join(perms)}")
print(f"Total: C(4, 3) = {math.comb(4, 3)}, each spawns 3! = 6 orders -&gt; P(4, 3) = {math.perm(4, 3)}")

print()
print("=== 2. Pascal's Triangle (n = 0..6), row sums = 2^n, alternating sums ===")
for n in range(7):
    row = [math.comb(n, k) for k in range(n + 1)]
    alt_sum = sum(((-1) ** k) * v for k, v in enumerate(row))
    row_str = ' '.join(f"{v:2d}" for v in row)
    print(f"n={n}: {row_str:24s} | sum = {sum(row):2d} (2^{n}) | alt_sum = {alt_sum}")

print()
print("=== 3. Exposing the committee overcount trap (3 FE + 2 BE, pick 3 with &gt;=1 FE) ===")
fe_small = ['F1', 'F2', 'F3']
be_small = ['B1', 'B2']
pool = fe_small + be_small
true_teams = [
    frozenset(t) for t in itertools.combinations(pool, 3)
    if any(x in fe_small for x in t)
]
counts = {}
for lead_fe in fe_small:
    rest = [x for x in pool if x != lead_fe]
    for others in itertools.combinations(rest, 2):
        team = frozenset((lead_fe,) + others)
        counts[team] = counts.get(team, 0) + 1

print(f"True count (brute-force) = {len(true_teams)} = C(5,3) - C(2,3) = {math.comb(5,3) - 0}")
print(f"Trap formula C(3,1)*C(4,2) = {sum(counts.values())} (WRONG! Overcounted duplicates below:)")
for team in sorted(counts, key=lambda s: sorted(s)):
    label = ','.join(sorted(team))
    print(f"  {{{label}}} -&gt; counted {counts[team]} time(s)")

print()
print("=== 4. Growth comparison: C(n, 2) full-mesh edges, C(n, 3), P(n, 3), 2^n, n! ===")
print(f"{'n':&gt;2s} | {'C(n,2)':&gt;6s} | {'C(n,3)':&gt;6s} | {'P(n,3)':&gt;6s} | {'2^n':&gt;5s} | {'n!':&gt;7s} | bar(P(n,3))")
for n in range(3, 9):
    c2 = math.comb(n, 2)
    c3 = math.comb(n, 3)
    p3 = math.perm(n, 3)
    bar = '#' * max(1, p3 // 15)
    print(f"{n:2d} | {c2:6d} | {c3:6d} | {p3:6d} | {2**n:5d} | {math.factorial(n):7d} | {bar}")</code></pre>
<div class="out">=== 1. Why P(4, 3) = 3! * C(4, 3): grouping 24 permutations into 4 combinations ===
Combination 1 {A, B, C} -&gt; 6 permutations: ABC, ACB, BAC, BCA, CAB, CBA
Combination 2 {A, B, D} -&gt; 6 permutations: ABD, ADB, BAD, BDA, DAB, DBA
Combination 3 {A, C, D} -&gt; 6 permutations: ACD, ADC, CAD, CDA, DAC, DCA
Combination 4 {B, C, D} -&gt; 6 permutations: BCD, BDC, CBD, CDB, DBC, DCB
Total: C(4, 3) = 4, each spawns 3! = 6 orders -&gt; P(4, 3) = 24

=== 2. Pascal's Triangle (n = 0..6), row sums = 2^n, alternating sums ===
n=0:  1                       | sum =  1 (2^0) | alt_sum = 1
n=1:  1  1                    | sum =  2 (2^1) | alt_sum = 0
n=2:  1  2  1                 | sum =  4 (2^2) | alt_sum = 0
n=3:  1  3  3  1              | sum =  8 (2^3) | alt_sum = 0
n=4:  1  4  6  4  1           | sum = 16 (2^4) | alt_sum = 0
n=5:  1  5 10 10  5  1        | sum = 32 (2^5) | alt_sum = 0
n=6:  1  6 15 20 15  6  1     | sum = 64 (2^6) | alt_sum = 0

=== 3. Exposing the committee overcount trap (3 FE + 2 BE, pick 3 with &gt;=1 FE) ===
True count (brute-force) = 10 = C(5,3) - C(2,3) = 10
Trap formula C(3,1)*C(4,2) = 18 (WRONG! Overcounted duplicates below:)
  {B1,B2,F1} -&gt; counted 1 time(s)
  {B1,B2,F2} -&gt; counted 1 time(s)
  {B1,B2,F3} -&gt; counted 1 time(s)
  {B1,F1,F2} -&gt; counted 2 time(s)
  {B1,F1,F3} -&gt; counted 2 time(s)
  {B1,F2,F3} -&gt; counted 2 time(s)
  {B2,F1,F2} -&gt; counted 2 time(s)
  {B2,F1,F3} -&gt; counted 2 time(s)
  {B2,F2,F3} -&gt; counted 2 time(s)
  {F1,F2,F3} -&gt; counted 3 time(s)

=== 4. Growth comparison: C(n, 2) full-mesh edges, C(n, 3), P(n, 3), 2^n, n! ===
 n | C(n,2) | C(n,3) | P(n,3) |   2^n |      n! | bar(P(n,3))
 3 |      3 |      1 |      6 |     8 |       6 | #
 4 |      6 |      4 |     24 |    16 |      24 | #
 5 |     10 |     10 |     60 |    32 |     120 | ####
 6 |     15 |     20 |    120 |    64 |     720 | ########
 7 |     21 |     35 |    210 |   128 |    5040 | ##############
 8 |     28 |     56 |    336 |   256 |   40320 | ######################</div>

<p>Nhìn Phần 3 của output: nhóm <code>{B1, B2, F1}</code> bị đếm 1 lần, nhóm <code>{B1, F1, F2}</code> bị đếm 2 LẦN, còn nhóm <code>{F1, F2, F3}</code> bị đếm tới 3 LẦN — cộng lại thành <code>3·1 + 6·2 + 1·3 = 18</code> thay vì <code>10</code> thật! Nhìn tận mắt danh sách trùng này một lần là bạn không bao giờ mắc bẫy này trong phòng thi nữa.</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Đối chiếu các đề Progress Test và Final Exam thật của MAD101 cho thấy dù Rosen 6.3 là công cụ bổ trợ (không có đề mục riêng trong FLM), <code>P(n, r)</code> và <code>C(n, r)</code> lại xuất hiện xuyên suốt NHIỀU chương trong đề thi:</p>
<ul>
  <li><strong>Dạng 1 — Đếm số hàm đơn ánh (one-to-one) <code>Y → X</code> (hay gài phần tử trùng trong dấu ngoặc tập hợp):</strong> Rút gọn hai tập trước để lấy đúng lực lượng <code>|X|, |Y|</code>, rồi bấm ngay <code>P(|X|, |Y|)</code> (hoặc <code>0</code> nếu <code>|Y| &gt; |X|</code>).</li>
  <li><strong>Dạng 2 — Chuỗi bit &amp; chuỗi chữ số thập phân có đúng <code>k</code> ký tự giống nhau:</strong> <em>"exactly k 1s"</em> ⇒ <code>C(n, k)</code>; <em>"exactly k copies of digit d"</em> ⇒ <code>C(n, k) · 9<sup>n−k</sup></code>.</li>
  <li><strong>Dạng 3 — Số cạnh tối đa của đơn đồ thị <code>K<sub>n</sub></code>, đồ thị bù <code>G&#39;</code> và số chữ số <code>1</code> trong ma trận kề:</strong> Số cạnh <code>K<sub>n</sub></code> = <code>C(n, 2) = n(n − 1) / 2</code>; số cạnh đồ thị bù <code>G&#39;</code> = <code>C(v, 2) − e</code>; số chữ số <code>1</code> trong ma trận kề <code>K<sub>n</sub></code> = <code>P(n, 2) = n(n − 1)</code>.</li>
  <li><strong>Dạng 4 — Chọn uỷ ban có điều kiện &amp; hệ số nhị thức Newton (Assignment / câu đếm mở rộng):</strong> <em>"at least one"</em> (dùng Phần bù), <em>"not both"</em>, và tìm hệ số của <code>x<sup>a</sup> y<sup>b</sup></code> trong <code>(px + qy)<sup>n</sup></code>.</li>
</ul>

<p><strong>Bảng giải mã từ khoá tiếng Anh trong đề thi MAD101 (dành riêng cho bạn yếu tiếng Anh):</strong></p>
<table>
  <thead>
    <tr><th>Từ khoá tiếng Anh trong đề</th><th>Nghĩa tiếng Việt &amp; tín hiệu toán học</th><th>Công thức cần rút ngay</th></tr>
  </thead>
  <tbody>
    <tr><td><em>"arrange in a row"</em>, <em>"ranking"</em>, <em>"1st, 2nd, 3rd"</em>, <em>"President, VP, Secretary"</em></td><td>Xếp thành hàng / xếp hạng / chức vụ phân biệt — CÓ thứ tự, không lặp</td><td><code>P(n, r) = n! / (n − r)!</code> (hoặc <code>n!</code> khi <code>r = n</code>)</td></tr>
    <tr><td><em>"choose a committee"</em>, <em>"select a subset"</em>, <em>"how many ways to pick k items"</em></td><td>Chọn uỷ ban ngang vai / tập con — KHÔNG thứ tự, không lặp</td><td><code>C(n, r) = n! / (r!(n − r)!)</code></td></tr>
    <tr><td><em>"one-to-one functions from Y to X"</em></td><td>Hàm đơn ánh từ tập nguồn <code>Y</code> vào tập đích <code>X</code></td><td><code>P(|X|, |Y|)</code> (bằng <code>0</code> nếu <code>|Y| &gt; |X|</code>)</td></tr>
    <tr><td><em>"bit strings of length n with exactly k 1s"</em></td><td>Chuỗi <code>n</code> bit có đúng <code>k</code> số 1 — chọn <code>k</code> vị trí</td><td><code>C(n, k)</code></td></tr>
    <tr><td><em>"strings of n decimal digits with exactly k 7s"</em></td><td>Chuỗi <code>n</code> chữ số có đúng <code>k</code> chữ số <code>7</code></td><td><code>C(n, k) · 9<sup>n−k</sup></code></td></tr>
    <tr><td><em>"at least one …"</em></td><td>Ít nhất một… — dùng phần bù (CẤM chọn trước 1 rồi chọn nốt!)</td><td><code>Tổng − (không có ai từ nhóm đó)</code></td></tr>
    <tr><td><em>"maximum number of edges of a simple graph on v vertices"</em></td><td>Số cạnh tối đa của đơn đồ thị <code>v</code> đỉnh</td><td><code>C(v, 2) = v(v − 1) / 2</code></td></tr>
    <tr><td><em>"coefficient of x<sup>a</sup> y<sup>b</sup> in (px + qy)<sup>n</sup>"</em></td><td>Hệ số của <code>x<sup>a</sup> y<sup>b</sup></code> trong khai triển nhị thức</td><td><code>C(n, b) · p<sup>a</sup> · q<sup>b</sup></code> (nhớ dấu của <code>p, q</code>!)</td></tr>
  </tbody>
</table>

<p><strong>Sáu câu trắc nghiệm kiểu đề thật (mọi đáp số đều đã kiểm vét cạn bằng Python bên dưới):</strong></p>
<ol>
  <li><strong>Câu 1:</strong> Cho <code>X = {∅, {∅}, {a, b}, {b, a}, c, d}</code> và <code>Y = {1, {2, 2}, 1, 3}</code>. Có bao nhiêu hàm đơn ánh (one-to-one) từ <code>Y</code> vào <code>X</code>?<br>
    A. 10 &nbsp;|&nbsp; B. 60 &nbsp;|&nbsp; C. 120 &nbsp;|&nbsp; D. 125<br>
    <strong>Đáp án: B (60).</strong> Rút gọn hai tập trước: <code>{a, b} = {b, a}</code> nên <code>|X| = 5</code>; <code>{2, 2} = {2}</code> và bỏ <code>1</code> trùng nên <code>|Y| = 3</code>. Số hàm đơn ánh từ <code>Y</code> vào <code>X</code> là <code>P(5, 3) = 5 · 4 · 3 = 60</code>. <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> A (<code>10 = C(5, 3)</code>) quên mất hàm số có phân biệt đầu vào nào ứng đầu ra nào (có thứ tự!); C (<code>120 = P(6, 3)</code>) quên rút gọn <code>{a, b} = {b, a}</code>; D (<code>125 = 5<sup>3</sup></code>) đếm TẤT CẢ hàm thay vì hàm đơn ánh.</li>
  <li><strong>Câu 2:</strong> Có bao nhiêu chuỗi 8 bit chứa <em>đúng</em> ba số <code>1</code>?<br>
    A. 56 &nbsp;|&nbsp; B. 336 &nbsp;|&nbsp; C. 24 &nbsp;|&nbsp; D. 8<br>
    <strong>Đáp án: A (56).</strong> Chọn 3 vị trí trong 8 vị trí để đặt ba số <code>1</code> giống nhau: <code>C(8, 3) = (8 · 7 · 6) / 6 = 56</code>. <em>Vì sao phương án nhiễu sai:</em> B (<code>336 = P(8, 3)</code>) nhầm tưởng ba số <code>1</code> phân biệt nên không chia cho <code>3!</code>; C (<code>24 = 8 · 3</code>) nhân mò; D (<code>8 = 2<sup>3</sup></code>) nhầm với số chuỗi dài 3 bit.</li>
  <li><strong>Câu 3:</strong> Có bao nhiêu chuỗi gồm 5 chữ số thập phân (<code>0–9</code>) chứa <em>đúng</em> hai chữ số <code>7</code>?<br>
    A. 810 &nbsp;|&nbsp; B. 10,000 &nbsp;|&nbsp; C. 7,290 &nbsp;|&nbsp; D. 14,580<br>
    <strong>Đáp án: C (7,290).</strong> Chọn 2 trong 5 vị trí đặt chữ số <code>7</code>: <code>C(5, 2) = 10</code> cách; điền 3 vị trí còn lại từ 9 chữ số khác <code>7</code>: <code>9<sup>3</sup> = 729</code> cách ⇒ <code>10 · 729 = 7,290</code>. <em>Vì sao phương án nhiễu sai:</em> D (<code>14,580 = P(5, 2) · 9<sup>3</sup></code>) dùng nhầm <code>P</code> thay vì <code>C</code> cho hai chữ số <code>7</code> giống nhau; B (<code>10,000 = 10 · 10<sup>3</sup></code>) quên loại chữ số <code>7</code> ở 3 ô còn lại; A (<code>810 = 10 · 9<sup>2</sup></code>) sai số mũ của 9.</li>
  <li><strong>Câu 4:</strong> Một câu lạc bộ có 5 nam và 4 nữ. Có bao nhiêu cách chọn một uỷ ban 3 người có <em>ít nhất 1 nữ</em>?<br>
    A. 40 &nbsp;|&nbsp; B. 84 &nbsp;|&nbsp; C. 112 &nbsp;|&nbsp; D. 74<br>
    <strong>Đáp án: D (74).</strong> Dùng phần bù: tổng số uỷ ban 3 người <code>C(9, 3) = 84</code> trừ đi uỷ ban toàn nam <code>C(5, 3) = 10</code> ⇒ <code>84 − 10 = 74</code>. <em>Vì sao phương án nhiễu sai:</em> C (<code>112 = C(4, 1) · C(8, 2)</code>) sập đúng bẫy đếm trùng kinh điển (còn lớn hơn cả tổng 84 uỷ ban!); B (<code>84</code>) quên trừ uỷ ban toàn nam; A (<code>40 = C(4, 1) · C(5, 2)</code>) chỉ đếm trường hợp <em>đúng</em> 1 nữ.</li>
  <li><strong>Câu 5:</strong> Cho <code>G</code> là đơn đồ thị vô hướng có 15 đỉnh và 40 cạnh. Đồ thị bù <code>G&#39;</code> của <code>G</code> có bao nhiêu cạnh?<br>
    A. 105 &nbsp;|&nbsp; B. 65 &nbsp;|&nbsp; C. 170 &nbsp;|&nbsp; D. 185<br>
    <strong>Đáp án: B (65).</strong> Số cạnh tối đa trên 15 đỉnh là <code>C(15, 2) = (15 · 14) / 2 = 105</code>. Đồ thị bù <code>G&#39;</code> lấy tất cả các cạnh chưa có trong <code>G</code>: <code>105 − 40 = 65</code>. <em>Vì sao phương án nhiễu sai:</em> C (<code>170 = P(15, 2) − 40</code>) quên chia 2 (đếm cạnh như có hướng!); A (<code>105</code>) quên trừ đi 40 cạnh đã có; D (<code>185 = 15<sup>2</sup> − 40</code>) tính luôn khuyên và cạnh có hướng.</li>
  <li><strong>Câu 6:</strong> Hệ số của <code>x<sup>4</sup> y<sup>2</sup></code> trong khai triển <code>(2x − y)<sup>6</sup></code> là bao nhiêu?<br>
    A. 15 &nbsp;|&nbsp; B. −240 &nbsp;|&nbsp; C. 240 &nbsp;|&nbsp; D. 60<br>
    <strong>Đáp án: C (240).</strong> Theo nhị thức Newton với <code>n = 6, j = 2</code>: <code>C(6, 2) · 2<sup>4</sup> · (−1)<sup>2</sup> = 15 · 16 · 1 = 240</code>. <em>Vì sao phương án nhiễu sai:</em> B (<code>−240</code>) nhầm dấu <code>(−1)<sup>2</sup></code> thành âm; A (<code>15</code>) quên nhân với <code>2<sup>4</sup></code>; D (<code>60 = 15 · 2<sup>2</sup></code>) đảo ngược số mũ của <code>2x</code> và <code>−y</code>.</li>
</ol>

<pre><code class="language-python">import itertools
import math

# Câu 1: Hàm đơn ánh từ Y = {1, {2,2}, 1, 3} (|Y|=3) vào X = {empty, {empty}, {a,b}, {b,a}, c, d} (|X|=5)
X = ['empty', '{empty}', '{a,b}', 'c', 'd']
Y = ['1', '{2}', '3']
q1_brute = sum(1 for f in itertools.product(X, repeat=len(Y)) if len(set(f)) == len(Y))
print(f"Q1: |X|={len(X)}, |Y|={len(Y)} -&gt; P(5,3) = {math.perm(5, 3)}, brute-force = {q1_brute} (Answer: B)")

# Câu 2: Chuỗi 8 bit có đúng ba số 1
q2_brute = sum(1 for b in itertools.product('01', repeat=8) if b.count('1') == 3)
print(f"Q2: 8-bit strings with three 1s -&gt; C(8,3) = {math.comb(8, 3)}, brute-force = {q2_brute} (Answer: A)")

# Câu 3: Chuỗi 5 chữ số thập phân có đúng hai chữ số 7
q3_formula = math.comb(5, 2) * (9 ** 3)
q3_brute = sum(1 for s in itertools.product('0123456789', repeat=5) if s.count('7') == 2)
print(f"Q3: 5-digit strings with two 7s -&gt; C(5,2)*9^3 = {q3_formula}, brute-force = {q3_brute} (Answer: C)")

# Câu 4: 5 nam + 4 nữ, chọn uỷ ban 3 người có ít nhất 1 nữ
men = ['M1', 'M2', 'M3', 'M4', 'M5']
women = ['W1', 'W2', 'W3', 'W4']
q4_formula = math.comb(9, 3) - math.comb(5, 3)
q4_brute = sum(1 for t in itertools.combinations(men + women, 3) if any(w in women for w in t))
q4_trap = math.comb(4, 1) * math.comb(8, 2)
print(f"Q4: Committee &gt;=1 woman -&gt; C(9,3)-C(5,3) = {q4_formula}, brute-force = {q4_brute} [trap={q4_trap}] (Answer: D)")

# Câu 5: Số cạnh đồ thị bù G' của đơn đồ thị G có 15 đỉnh, 40 cạnh
q5_formula = math.comb(15, 2) - 40
print(f"Q5: Complement graph edges (v=15, e=40) -&gt; C(15,2)-40 = {q5_formula} (Answer: B)")

# Câu 6: Hệ số của x^4 y^2 trong (2x - y)^6
coeffs = {(0, 0): 1}
for _ in range(6):
    nxt = {}
    for (px, py), val in coeffs.items():
        nxt[(px + 1, py)] = nxt.get((px + 1, py), 0) + val * 2
        nxt[(px, py + 1)] = nxt.get((px, py + 1), 0) + val * (-1)
    coeffs = nxt
q6_formula = math.comb(6, 2) * (2 ** 4) * ((-1) ** 2)
print(f"Q6: Coeff of x^4 y^2 in (2x - y)^6 -&gt; formula = {q6_formula}, poly-mult = {coeffs[(4, 2)]} (Answer: C)")</code></pre>
<div class="out">Q1: |X|=5, |Y|=3 -&gt; P(5,3) = 60, brute-force = 60 (Answer: B)
Q2: 8-bit strings with three 1s -&gt; C(8,3) = 56, brute-force = 56 (Answer: A)
Q3: 5-digit strings with two 7s -&gt; C(5,2)*9^3 = 7290, brute-force = 7290 (Answer: C)
Q4: Committee &gt;=1 woman -&gt; C(9,3)-C(5,3) = 74, brute-force = 74 [trap=112] (Answer: D)
Q5: Complement graph edges (v=15, e=40) -&gt; C(15,2)-40 = 65 (Answer: B)
Q6: Coeff of x^4 y^2 in (2x - y)^6 -&gt; formula = 240, poly-mult = 240 (Answer: C)</div>

<div class="callout ok"><strong>Mẹo tự kiểm 30 giây trong phòng thi:</strong> (1) <strong>Kiểm cận trên:</strong> Số uỷ ban CÓ điều kiện KHÔNG BAO GIỜ lớn hơn tổng số uỷ ban không điều kiện <code>C(n, k)</code>! Hễ tính ra <code>112 &gt; 84</code> là chắc chắn bị đếm trùng! (2) <strong>Kiểm thứ tự độ lớn:</strong> Luôn có <code>C(n, r) ≤ P(n, r) ≤ n<sup>r</sup></code> (và <code>P(n, r)</code> luôn chia hết cho <code>r!</code>). (3) <strong>Rút gọn bằng đối xứng:</strong> Hễ thấy <code>r &gt; n / 2</code>, lật ngay <code>C(n, r) = C(n, n − r)</code> để giảm một nửa phép nhân. (4) <strong>Kiểm tổng hệ số nhị thức:</strong> Thay <code>x = 1, y = 1</code> vào đa thức khai triển — tổng mọi hệ số của <code>(px + qy)<sup>n</sup></code> PHẢI bằng <code>(p + q)<sup>n</sup></code>!</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Bùng nổ kết nối mạng microservices (<code>C(n, 2)</code>) — vì sao thực tế dùng API Gateway hay Message Broker:</strong> Nếu một hệ thống backend có <code>n</code> microservice gọi thẳng qua lại từng cặp (full-mesh), số đường kết nối hai chiều tăng đúng bằng <code>C(n, 2) = n(n − 1) / 2</code>: 5 service cần 10 kết nối, 20 service vọt lên <strong>190 kết nối</strong>, còn 50 service bùng nổ thành <strong>1,225 kết nối</strong>! Đặt một API Gateway hoặc hàng đợi sự kiện (Kafka / RabbitMQ) ở giữa kéo ngay số kết nối từ <code>C(n, 2) = Θ(n<sup>2</sup>)</code> xuống chỉ còn <code>n = Θ(n)</code>.</li>
  <li><strong>Bảo mật &amp; góc kẻ xấu — vì sao luật "cấm lặp chữ số" lại LÀM YẾU mã PIN!</strong> Một số ứng dụng tự chế luật <em>"mã PIN 4 số không được có hai chữ số giống nhau"</em> vì nghĩ thế là khó đoán hơn. Tính toán thật ngay: cho phép lặp có <code>10<sup>4</sup> = 10,000</code> mã; cấm lặp cắt tụt không gian tìm kiếm xuống còn <code>P(10, 4) = 10 · 9 · 8 · 7 = 5,040</code> — vô tình tặng không cho kẻ tấn công brute-force <strong>tốc độ dò nhanh gấp đôi</strong>! Tệ hơn nữa, nếu màn hình xác thực yêu cầu chọn 4 hình ảnh bí mật mà KHÔNG kiểm thứ tự bấm, không gian lại thu nhỏ thêm <code>4! = 24</code> lần từ <code>P(n, 4)</code> xuống <code>C(n, 4)</code>! Để học sâu về không gian khoá và thiết kế entropy chuẩn, xem tiếp <a href="/courses/applied-cryptography/learn?lessonSlug=crypto-1-4-do-an-toan">Applied Cryptography · Bài 1.4</a>.</li>
  <li><strong>Kiểm thử từng cặp (Pairwise Testing) &amp; thử nghiệm A/B:</strong> Thay vì kiểm thử toàn bộ tổ hợp hàm mũ của <code>k</code> cờ cấu hình (feature flags), công cụ QA dùng kỹ thuật pairwise testing nhằm phủ đủ <code>C(k, 2)</code> cặp tương tác giữa mọi đôi cờ. Còn khi tính xác suất thành công của <code>k</code> trong <code>n</code> người dùng bấm nút trong thí nghiệm A/B, hệ số <code>C(n, k)</code> chính là trái tim của Phân phối nhị thức — sẽ học sâu ở môn <a href="/academy/courses/statistics-and-probability">MAS291</a> và <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-8-5-phan-phoi">Math for ML · Bài 8.5</a>.</li>
  <li><strong>Sinh tổ hợp &amp; hoán vị trong thuật toán quay lui:</strong> Khi sang <a href="/academy/courses/data-structures-and-algorithms">CSD201</a> và luyện phỏng vấn tại <a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-2-to-hop">Coding Interview Prep · Bài 8.2 (Tổ hợp &amp; đáp án không trùng)</a>, bạn sẽ viết code backtracking liệt kê đúng <code>C(n, k)</code> tập con hay <code>P(n, k)</code> hoán vị — nắm vững công thức bài này giúp bạn đọc ra ngay độ phức tạp của lời giải!</li>
</ul>

<div class="note-ct"><strong>Ghi chú dự án cuongthai.com (số giả định):</strong> Giả sử ngân hàng đề của một chương trên <code>cuongthai.com</code> có 12 câu mức Cơ bản và 8 câu mức Nâng cao, và hệ thống sinh ngẫu nhiên một đề luyện 6 câu gồm đúng 4 câu Cơ bản và 2 câu Nâng cao (sau đó xáo trộn thứ tự hiển thị). Theo tổ hợp, có tới <code>C(12, 4) · C(8, 2) = 495 · 28 = 13,860</code> bộ đề khác nhau! Ngay cả khi hai sinh viên ngồi cạnh nhau mở đề cùng lúc, xác suất bốc trúng cùng một bộ đề chỉ là <code>1 / 13,860</code> — cộng thêm <code>6! = 720</code> thứ tự đảo câu hỏi trên màn hình.</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Trong Java hoặc Node.js (số nguyên 64-bit), làm sao tính <code>C(n, k)</code> mà không bị tràn số ở bước trung gian tính <code>n!</code>?"</strong><br>
    <em>Trả lời ngắn:</em> Không bao giờ tính thẳng <code>n!</code> (vì <code>21!</code> đã tràn số nguyên 64-bit có dấu!). Có hai cách chuẩn: (a) dùng đối xứng <code>k = min(k, n − k)</code> rồi nhân-chia xen kẽ trong vòng lặp: <code>res = res * (n - i + 1) / i</code> với <code>i = 1..k</code> (luôn chia hết từng bước và giữ giá trị nhỏ), hoặc (b) dựng bảng quy hoạch động 1D/2D theo Đồng nhất thức Pascal <code>C(n, k) = C(n − 1, k − 1) + C(n − 1, k)</code> (đặc biệt tiện khi bài toán yêu cầu lấy dư theo số nguyên tố <code>10<sup>9</sup> + 7</code>).</li>
  <li><strong>"Vì sao kiến trúc <code>n</code> microservice gọi trực tiếp lẫn nhau dễ vỡ khi mở rộng, và chính xác có bao nhiêu đường kết nối?"</strong><br>
    <em>Trả lời ngắn:</em> Mỗi cặp không thứ tự giữa 2 service tạo một đường tích hợp, tổng cộng <code>C(n, 2) = n(n − 1) / 2 = Θ(n<sup>2</sup>)</code> kết nối. Tăng gấp đôi số service làm số đường kết nối và điểm lỗi tăng gần gấp bốn — vì vậy hệ thống thực tế gom qua API Gateway hoặc event bus để hạ xuống <code>Θ(n)</code> kết nối.</li>
  <li><strong>"Độ phức tạp thời gian của thuật toán quay lui (backtracking) trả về toàn bộ các tổ hợp cỡ <code>k</code> từ mảng <code>n</code> phần tử là bao nhiêu?"</strong><br>
    <em>Trả lời ngắn:</em> Có đúng <code>C(n, k)</code> tổ hợp đầu ra, và mỗi lần sao chép một tổ hợp dài <code>k</code> vào danh sách kết quả tốn <code>O(k)</code>, nên tổng độ phức tạp là <code>O(k · C(n, k))</code> (và là <code>O(n · n!)</code> nếu sinh toàn bộ hoán vị độ dài <code>n</code>).</li>
</ol>

<h3>★ Nâng cao (ngoài giáo trình — không thi)</h3>
<p><em>Lưu ý: Hai công thức tổng quát dưới đây thuộc Rosen mục 6.5 và KHÔNG nằm trong khung thi FLM của MAD101 — đọc thêm để mở rộng tư duy cho lập trình thi đấu và xác suất nâng cao.</em></p>
<ul>
  <li><strong>Tổ hợp có lặp — bài toán "Sao và Vạch" / Chia kẹo Euler (Stars and Bars, Rosen 6.5 Định lý 2):</strong> Có bao nhiêu cách mua <code>r</code> lon nước từ <code>n</code> loại nước khác nhau (được chọn lặp cùng loại, không quan tâm thứ tự)? Hình dung xếp <code>r</code> ngôi sao giống nhau (<code>*</code>) và <code>n − 1</code> vách ngăn (<code>|</code>) thành một hàng: có <code>n + r − 1</code> vị trí, ta chọn <code>r</code> vị trí đặt sao ⇒ <strong><code>C(n + r − 1, r)</code></strong>. Công thức này cũng đếm số nghiệm nguyên không âm của phương trình <code>x<sub>1</sub> + x<sub>2</sub> + … + x<sub>n</sub> = r</code>! (Ví dụ: số nghiệm nguyên không âm của <code>x<sub>1</sub> + x<sub>2</sub> + x<sub>3</sub> = 5</code> là <code>C(5 + 3 − 1, 5) = C(7, 2) = 21</code>.)</li>
  <li><strong>Hoán vị của các phần tử có lặp giống nhau (Rosen 6.5 Định lý 3):</strong> Có bao nhiêu cách đảo thứ tự 11 chữ cái của từ <code>MISSISSIPPI</code> (1 chữ M, 4 chữ I, 4 chữ S, 2 chữ P)? Xếp như 11 chữ phân biệt được <code>11!</code>, rồi dùng Quy tắc chia loại bỏ hoán vị nội bộ của từng nhóm chữ giống nhau: <code>11! / (1! · 4! · 4! · 2!) = 34,650</code>. Tổng quát: <code>n! / (n<sub>1</sub>! · n<sub>2</sub>! · … · n<sub>k</sub>!)</code>.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Có thứ tự vs Không thứ tự:</strong> Mười sinh viên dự thi lập trình. Tính tay trên giấy: (a) có bao nhiêu cách trao giải Nhất, Nhì, Ba, và (b) có bao nhiêu cách chọn 3 bạn vào vòng phỏng vấn ngang vai nhau. Chạy Python kiểm lại bằng <code>math.perm</code> và <code>math.comb</code>.</li>
  <li><strong>Chuỗi bit:</strong> Tính tay số chuỗi 9 bit chứa (a) <em>đúng</em> bốn số <code>1</code>, và (b) <em>ít nhất</em> bảy số <code>1</code>. Viết Python dùng <code>itertools.product('01', repeat=9)</code> liệt kê hết <code>2<sup>9</sup> = 512</code> chuỗi để đối chiếu.</li>
  <li><strong>Chọn nhóm dự án có điều kiện:</strong> Một lớp có 7 dev Backend và 4 dev Frontend. Tính tay số cách lập nhóm 4 người có (a) <em>đúng</em> 2 Backend và 2 Frontend, và (b) <em>ít nhất 1</em> Frontend (giải bằng Phần bù!). Viết Python duyệt vét cạn toàn bộ <code>C(11, 4) = 330</code> tổ hợp để kiểm chứng.</li>
  <li><strong>Hệ số nhị thức có dấu âm:</strong> Tính tay hệ số của <code>x<sup>3</sup> y<sup>4</sup></code> trong khai triển <code>(x − 2y)<sup>7</sup></code>, chú ý thật kỹ dấu của <code>(−2)<sup>4</sup></code>. Kiểm lại bằng Python.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả kết quả tính tay trên giấy LẪN output Python của bạn đều khớp chính xác: Bài 1 = <strong><code>720</code></strong> và <strong><code>120</code></strong> · Bài 2 = <strong><code>126</code></strong> và <strong><code>46</code></strong> · Bài 3 = <strong><code>126</code></strong> và <strong><code>295</code></strong> · Bài 4 = <strong><code>560</code></strong>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">r-Permutation · <code>P(n, r)</code> (Hoán vị chập r / Chỉnh hợp)</span><span class="v">Cách chọn và xếp có thứ tự <code>r</code> phần tử phân biệt từ <code>n</code> phần tử, không lặp: <code>P(n, r) = n! / (n − r)!</code>.</span></div>
  <div class="kv"><span class="k">r-Combination · <code>C(n, r)</code> (Tổ hợp chập r)</span><span class="v">Cách chọn không kể thứ tự (tập con) gồm <code>r</code> phần tử từ <code>n</code> phần tử phân biệt, không lặp: <code>C(n, r) = n! / (r!(n − r)!)</code>.</span></div>
  <div class="kv"><span class="k">Factorial · <code>n!</code> (Giai thừa)</span><span class="v">Tích <code>n · (n − 1) · … · 1</code>, đếm số cách xếp tất cả <code>n</code> đối tượng phân biệt thành hàng, với quy ước <code>0! = 1</code>.</span></div>
  <div class="kv"><span class="k">Symmetry Identity (Tính chất đối xứng)</span><span class="v"><code>C(n, r) = C(n, n − r)</code> — chọn <code>r</code> phần tử để lấy tương đương 1-1 với chọn <code>n − r</code> phần tử để bỏ lại.</span></div>
  <div class="kv"><span class="k">Binomial Theorem (Định lý nhị thức Newton)</span><span class="v"><code>(x + y)<sup>n</sup> = Σ<sub>j=0</sub><sup>n</sup> C(n, j) · x<sup>n−j</sup> · y<sup>j</sup></code> — giải thích vì sao <code>C(n, j)</code> gọi là hệ số nhị thức.</span></div>
  <div class="kv"><span class="k">Pascal&#39;s Identity (Đồng nhất thức Pascal)</span><span class="v"><code>C(n + 1, k) = C(n, k − 1) + C(n, k)</code> — tạo nên Tam giác Pascal và thuật toán quy hoạch động tránh tràn số.</span></div>
  <div class="kv"><span class="k">Block Method &amp; Gap Method (Gom khối &amp; Chèn khe)</span><span class="v">Hai kỹ thuật xếp hàng có ràng buộc: dán liền nhóm đứng cạnh nhau thành 1 khối, hoặc chèn nhóm không đứng cạnh nhau vào <code>a + 1</code> khe.</span></div>
  <div class="kv"><span class="k">Committee Overcount Trap (Bẫy đếm trùng uỷ ban)</span><span class="v">Lỗi "chọn trước 1 người từ nhóm yêu cầu rồi chọn bừa phần còn lại" — khiến các uỷ ban nhiều thành viên bị đếm lặp 2, 3, 4 lần.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Công cụ bổ trợ đắc lực cho đề thi:</strong> Dù Rosen 6.3–6.4 không có tên mục riêng trong FLM, <code>P(n, r)</code> và <code>C(n, r)</code> giải thẳng các câu đề MAD101 về hàm đơn ánh, chuỗi bit/chữ số, số cạnh đơn đồ thị <code>K<sub>n</sub></code>, đồ thị bù và chọn uỷ ban.</li>
  <li><strong>Phân biệt Hoán vị vs Tổ hợp:</strong> Làm Phép thử đổi chỗ trước — đổi chỗ làm thay đổi kết quả (không lặp) ⇒ <code>P(n, r) = n! / (n − r)!</code>; không thay đổi ⇒ chia cho <code>r!</code> để ra <code>C(n, r) = n! / (r!(n − r)!)</code>.</li>
  <li><strong>Đối xứng &amp; tính nhẩm nhanh:</strong> Luôn lật <code>C(n, r) = C(n, n − r)</code> khi <code>r &gt; n / 2</code>, rút gọn phân số trước khi nhân, và thuộc lòng <code>C(n, 2) = n(n − 1) / 2</code>.</li>
  <li><strong>Chuỗi có số lượng cố định:</strong> Chuỗi <code>n</code> bit có đúng <code>k</code> số 1 = <code>C(n, k)</code>; chuỗi <code>n</code> chữ số thập phân có đúng <code>k</code> chữ số <code>d</code> = <code>C(n, k) · 9<sup>n−k</sup></code>.</li>
  <li><strong>Uỷ ban có điều kiện:</strong> Với <em>"ít nhất một"</em> hoặc <em>"không cùng nhau"</em>, LUÔN dùng Phần bù (<code>Tổng − Xấu</code>) hoặc cộng các trường hợp rời nhau — tuyệt đối không chọn trước 1 rồi chọn nốt!</li>
  <li><strong>Nhị thức Newton &amp; bước tiếp theo:</strong> <code>(x + y)<sup>n</sup> = Σ C(n, j) x<sup>n−j</sup> y<sup>j</sup></code> cho ngay <code>Σ C(n, k) = 2<sup>n</sup></code> và đồng nhất thức Pascal. Sang <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-4-he-thuc-truy-hoi">Bài 6.4</a>, bạn sẽ gặp những bài đếm không bấm ra trong một bước mà phải mô hình hoá bằng <strong>hệ thức truy hồi (recurrence relations)</strong>!</li>
</ul>

<a class="link-card" href="https://docs.python.org/3/library/math.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧮</span>
  <span class="lc-body"><span class="lc-title">Thư viện chuẩn Python — math (perm, comb, factorial)</span><span class="lc-sub">Tài liệu chính thức các hàm math.perm(n, k), math.comb(n, k) và math.factorial(n) tính chính xác số nguyên lớn.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/itertools.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Thư viện chuẩn Python — itertools (permutations, combinations)</span><span class="lc-sub">Tài liệu chính thức bộ công cụ liệt kê vét cạn để tự kiểm chứng mọi công thức đếm bằng tay.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Bài giảng và bài tập miễn phí của MIT trình bày sâu về đếm tổ hợp, hệ số nhị thức và chứng minh tổ hợp.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101&amp;kind=FE">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Luyện đề MAD101 Final Exam (FE) tại Phòng thi</span><span class="lc-sub">Luyện đề 50 câu bấm giờ 60 phút với các câu đếm hàm đơn ánh, chuỗi chữ số và số cạnh đồ thị thật.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.4 — Recurrence relations: modelling with recurrences|||6.4 — Hệ thức truy hồi: mô hình hoá bằng truy hồi",
      slug: "mad101-d6-4-he-thuc-truy-hoi",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Mô hình hoá bài toán đếm và tăng trưởng bằng hệ thức truy hồi (Rosen 8.1, FLM 7.1): lãi kép, Tháp Hà Nội, chuỗi bit không có 00, thỏ Fibonacci, leo cầu thang và quy nạp.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAD101 · Chapter 6 · Lesson 6.4 · Rosen 8.1 · FLM 7.1 (Sessions 35–36, PT2 &amp; FE)</span>
<h2>Recurrence relations: turning hard counting and growth problems into a one-line step from yesterday to today</h2>
<p class="lead">Direct counting formulas from <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">Lesson 6.2</a> and <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-3-hoan-vi-to-hop">Lesson 6.3</a> break down fast when rules chain across positions — like bit strings with <em>no two consecutive zeros</em>, moving <em>64 disks</em> on the Tower of Hanoi, or counting rabbits that start breeding after two months. Instead of counting size <code>n</code> all at once, a <strong>recurrence relation</strong> asks one disarmingly simple question: <em>"If I already knew the answer for smaller sizes <code>n − 1</code> and <code>n − 2</code>, how would I build size <code>n</code>?"</em> Covering <strong>Kenneth Rosen Section 8.1</strong> (<em>Applications of Recurrence Relations</em> — <strong>FLM Section 7.1, Sessions 35–36, CLO6</strong>, tested on <strong>Progress Test 2</strong> and the <strong>Final Exam</strong>), this lesson expands far beyond the quick mention in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-6-1-dem-to-hop">Lesson 6.1</a> into five classic models, iterative solving plus induction proofs, exam-style traps, and Python brute-force checks.</p>

<div class="callout warn"><strong>Syllabus map &amp; exam scope (FLM sylID 13144 vs. Kenneth Rosen):</strong> This lesson corresponds to <strong>FLM Section 7.1 (Recurrence Relations) = Rosen Section 8.1 (Sessions 35–36, CLO6)</strong> and belongs to <strong>Progress Test 2 (Session 38)</strong> and the <strong>Final Exam</strong> — NOT Progress Test 1 (which covers only basic counting FLM 5.1). Two important syllabus notes from FPTU FLM: (1) <strong>Rosen Section 8.2</strong> (solving linear recurrence relations via characteristic equations) is <strong>NOT in the FLM syllabus</strong> — we only give a brief intuition peek in the <em>★ Advanced</em> section so you recognize Binet's formula without wasting exam prep time; (2) <strong>Dynamic Programming</strong> at the end of Rosen 8.1 is also skipped by FLM, though it is the exact bridge to coding interviews. Divide-and-conquer recurrences (<strong>FLM 7.3 / Rosen 8.3</strong>) come next in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-5-chia-de-tri">Lesson 6.5</a>.</div>

<h3>1. What is a recurrence relation — and why initial conditions decide everything</h3>
<p>In <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-4-dinh-nghia-de-quy">Lesson 5.4 (Recursive definitions, Rosen 5.3)</a>, you saw how a function can be defined in terms of smaller inputs. Now we shift perspective from <em>defining objects</em> to <em>modelling counting and growth problems</em>. Imagine tracking your monthly FPTU savings jar: you do not need a complicated formula for month 12 right away — you just know <strong>today's balance = yesterday's balance + interest</strong>, plus <strong>how much you put in on Day 0</strong>. That pair — a <em>step rule</em> plus a <em>starting anchor</em> — is the entire anatomy of a recurrence model.</p>

<div class="formula"><span class="lbl">Recurrence Relation, Solution &amp; Initial Conditions (Rosen 8.1 / 6th ed. 7.1)</span>A <strong>recurrence relation</strong> for the sequence <code>{a<sub>n</sub>}</code> is an equation that expresses <code>a<sub>n</sub></code> in terms of one or more of the previous terms <code>a<sub>0</sub>, a<sub>1</sub>, …, a<sub>n−1</sub></code> of the sequence, for all integers <code>n</code> with <code>n ≥ n<sub>0</sub></code> (where <code>n<sub>0</sub></code> is a nonnegative integer).<br><strong>Solution:</strong> A sequence <code>{a<sub>n</sub>}</code> is called a <em>solution</em> of a recurrence relation if its terms satisfy the equation for every <code>n ≥ n<sub>0</sub></code>.<br><strong>Initial conditions:</strong> The specified values of the terms before <code>n<sub>0</sub></code> (such as <code>a<sub>0</sub></code>, or <code>a<sub>0</sub>, a<sub>1</sub></code>) that uniquely pin down ONE sequence out of infinitely many solutions.</div>

<div class="kv-grid">
  <div class="kv"><span class="k"><code>{a<sub>n</sub>}</code> (sequence)</span><span class="v">Read aloud: <em>"the sequence a-sub-n"</em> — an ordered list of numbers indexed by integers <code>n = 0, 1, 2, …</code> (or <code>n = 1, 2, 3, …</code>).</span></div>
  <div class="kv"><span class="k"><code>a<sub>n−1</sub>, a<sub>n−2</sub></code> (previous terms)</span><span class="v">Read aloud: <em>"a-sub-(n minus 1)"</em> and <em>"a-sub-(n minus 2)"</em> — the terms immediately 1 step and 2 steps before index <code>n</code>.</span></div>
  <div class="kv"><span class="k"><code>n<sub>0</sub></code> (starting threshold)</span><span class="v">The smallest index where the recurrence equation begins to apply (for example, <code>n ≥ 2</code> when the rule looks back to <code>a<sub>n−2</sub></code> and starts at <code>a<sub>0</sub></code>).</span></div>
  <div class="kv"><span class="k">Order of a recurrence</span><span class="v">How many steps back the rule reaches: looking back to <code>a<sub>n−1</sub></code> needs <strong>1</strong> initial condition; looking back to <code>a<sub>n−2</sub></code> needs <strong>2</strong> initial conditions; looking back to <code>a<sub>n−k</sub></code> needs <strong><code>k</code></strong> initial conditions.</span></div>
  <div class="kv"><span class="k">Closed-form formula</span><span class="v">A direct formula for <code>a<sub>n</sub></code> using only <code>n</code> (like <code>H<sub>n</sub> = 2<sup>n</sup> − 1</code>), so you can jump straight to <code>n = 100</code> without computing <code>a<sub>1</sub>, …, a<sub>99</sub></code>.</span></div>
</div>

<p><strong>Checking if a sequence is a solution (Rosen warm-up):</strong> Suppose someone gives you the recurrence <code>a<sub>n</sub> = 2a<sub>n−1</sub> − a<sub>n−2</sub></code> for <code>n ≥ 2</code> and asks whether <code>a<sub>n</sub> = 3n</code>, <code>a<sub>n</sub> = 2<sup>n</sup></code>, or <code>a<sub>n</sub> = 5</code> is a solution. Plug each candidate into the right-hand side and see if it equals the left-hand side:</p>
<ul>
  <li>Test <code>a<sub>n</sub> = 3n</code>: RHS = <code>2(3(n − 1)) − 3(n − 2) = 6n − 6 − 3n + 6 = 3n = a<sub>n</sub></code> ⇒ <strong>YES, it is a solution!</strong></li>
  <li>Test <code>a<sub>n</sub> = 5</code> (constant): RHS = <code>2(5) − 5 = 5 = a<sub>n</sub></code> ⇒ <strong>YES, also a solution!</strong></li>
  <li>Test <code>a<sub>n</sub> = 2<sup>n</sup></code>: try <code>n = 2</code>: LHS = <code>2<sup>2</sup> = 4</code>, while RHS = <code>2(2<sup>1</sup>) − 2<sup>0</sup> = 4 − 1 = 3 ≠ 4</code> ⇒ <strong>NO!</strong> One counterexample is enough to disqualify it!</li>
</ul>
<p><strong>"What if…?" — Why initial conditions are non-negotiable:</strong> Notice that BOTH <code>a<sub>n</sub> = 3n</code> and <code>a<sub>n</sub> = 5</code> (in fact, ANY linear function <code>c·n + d</code>!) solve <code>a<sub>n</sub> = 2a<sub>n−1</sub> − a<sub>n−2</sub></code>. Only when you lock in initial conditions — say <code>a<sub>0</sub> = 0, a<sub>1</sub> = 3</code> — does the sequence lock uniquely onto <code>a<sub>n</sub> = 3n</code>. Change just the initial conditions to <code>a<sub>0</sub> = 5, a<sub>1</sub> = 5</code> and the exact same equation produces <code>5, 5, 5, 5, …</code> instead!</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Define <code>a<sub>n</sub></code></span><span class="lz-v">State in ONE crisp sentence what <code>a<sub>n</sub></code> counts or measures (e.g., <em>"number of valid bit strings of length <code>n</code>"</em> or <em>"balance after <code>n</code> years"</em>).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Transition Rule</span><span class="lz-v">Split size <code>n</code> into <strong>disjoint, exhaustive cases</strong> (usually by the LAST bit, LAST move, or LAST month) so every case reduces cleanly to <code>a<sub>n−1</sub>, a<sub>n−2</sub>, …</code></span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Initial Conditions</span><span class="lz-v">Count the smallest sizes (<code>a<sub>0</sub></code> or <code>a<sub>1</sub>, a<sub>2</sub>, …</code>) directly by hand — you need <code>k</code> anchors if the rule looks back <code>k</code> steps.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Verify &amp; Solve</span><span class="lz-v">Compute <code>a<sub>3</sub>, a<sub>4</sub>, a<sub>5</sub></code> from the recurrence and cross-check by hand or Python brute force. If a closed form is needed, unwind iteratively and prove by induction.</span></div>
</div>

<h3>2. Five classic models you MUST master (Rosen 8.1)</h3>
<p>Almost every recurrence-modelling question in Rosen 8.1, FPTU assignments, Progress Test 2, and Final Exams is either one of the five models below or a direct twist on them. Do NOT memorize five disconnected formulas — watch how the exact same thinking builds all five.</p>

<h4>Model A — Compound interest (Rosen 8.1 / 6th ed. 7.1)</h4>
<p><strong>Everyday story:</strong> You save <code>P<sub>0</sub></code> VND in a bank account paying annual interest rate <code>r</code> (written as a decimal, e.g., <code>6% = 0.06</code>), compounded once per year. Let <code>P<sub>n</sub></code> be the balance after <code>n</code> years. During year <code>n</code>, you keep last year's balance <code>P<sub>n−1</sub></code> PLUS interest <code>r · P<sub>n−1</sub></code> earned on it:</p>
<p><code>P<sub>n</sub> = P<sub>n−1</sub> + r · P<sub>n−1</sub> = (1 + r) · P<sub>n−1</sub></code>.</p>
<div class="formula"><span class="lbl">Model A — Compound Interest (Rosen 8.1 / 6th ed. 7.1)</span><strong>Recurrence:</strong> &nbsp; <code>P<sub>n</sub> = (1 + r) · P<sub>n−1</sub></code> &nbsp; (for <code>n ≥ 1</code>)<br><strong>Initial condition:</strong> &nbsp; <code>P<sub>0</sub> =</code> initial deposit<br><strong>Closed form (by iteration):</strong> &nbsp; <strong><code>P<sub>n</sub> = P<sub>0</sub> · (1 + r)<sup>n</sup></code></strong><br><em>Condition:</em> Applies when interest rate <code>r</code> is constant each period and no extra deposits/withdrawals occur.</div>
<p><strong>"What if…?" — Two realistic twists:</strong> (1) What if at the end of every year you also deposit an extra fixed amount <code>D</code> (saving for a new laptop at FPTU)? Then <code>P<sub>n</sub> = (1 + r) · P<sub>n−1</sub> + D</code> — the extra <code>+ D</code> makes it a <em>nonhomogeneous</em> recurrence! (2) What if interest compounds <em>monthly</em> at annual rate <code>r</code>? Each month multiplies by <code>(1 + r / 12)</code>, so after <code>m</code> months <code>P<sub>m</sub> = (1 + r / 12) · P<sub>m−1</sub></code>.</p>

<h4>Model B — The Tower of Hanoi (Rosen 8.1 / FLM 7.1)</h4>
<p><strong>The puzzle:</strong> You have <code>3</code> pegs (Peg 1, Peg 2, Peg 3) and <code>n</code> disks of strictly different diameters stacked on Peg 1 from largest at the bottom to smallest on top. Goal: move the entire stack to Peg 3 moving <strong>one disk at a time</strong>, and <strong>never placing a larger disk on top of a smaller disk</strong>. Let <code>H<sub>n</sub></code> be the minimum number of moves required for <code>n</code> disks.</p>
<p><strong>Intuition — why <code>H<sub>n</sub> = 2H<sub>n−1</sub> + 1</code> is forced:</strong> You CANNOT budge the largest disk (disk #<code>n</code> at the very bottom) until ALL <code>n − 1</code> smaller disks sitting on top of it are cleared off Peg 1 AND parked neatly on a single helper peg (Peg 2), leaving Peg 3 completely empty for disk #<code>n</code>! That forces three unavoidable phases:</p>
<ol>
  <li>Move the top <code>n − 1</code> disks from Peg 1 → Peg 2 (using Peg 3 as helper): takes at least <code>H<sub>n−1</sub></code> moves.</li>
  <li>Move the largest disk #<code>n</code> from Peg 1 → Peg 3: takes exactly <code>1</code> move.</li>
  <li>Move the <code>n − 1</code> disks from Peg 2 → Peg 3 (using Peg 1 as helper): takes at least <code>H<sub>n−1</sub></code> moves.</li>
</ol>
<p>Add the three phases: <code>H<sub>n</sub> = H<sub>n−1</sub> + 1 + H<sub>n−1</sub> = 2H<sub>n−1</sub> + 1</code>! And for <code>1</code> disk, you just lift it straight onto Peg 3: <code>H<sub>1</sub> = 1</code>.</p>
<div class="formula"><span class="lbl">Model B — Tower of Hanoi (Rosen 8.1 / FLM 7.1)</span><strong>Recurrence:</strong> &nbsp; <strong><code>H<sub>n</sub> = 2H<sub>n−1</sub> + 1</code></strong> &nbsp; (for <code>n ≥ 2</code>)<br><strong>Initial condition:</strong> &nbsp; <strong><code>H<sub>1</sub> = 1</code></strong> &nbsp; (equivalently <code>H<sub>0</sub> = 0</code> for <code>n ≥ 1</code>)<br><strong>Closed form:</strong> &nbsp; <strong><code>H<sub>n</sub> = 2<sup>n</sup> − 1</code></strong><br><em>First values:</em> &nbsp; <code>H<sub>1</sub> = 1, H<sub>2</sub> = 3, H<sub>3</sub> = 7, H<sub>4</sub> = 15, H<sub>5</sub> = 31, …, H<sub>10</sub> = 1,023</code></div>
<p><strong>Scale check (the 64-disk legend in Rosen 8.1):</strong> Even if a fast machine moves 1 disk every second without stopping, <code>H<sub>64</sub> = 2<sup>64</sup> − 1 = 18,446,744,073,709,551,615</code> seconds — roughly <strong>584.5 billion years</strong> (verified in Example 1's Python output below!). Adding just ONE disk more than <em>doubles</em> the work.</p>

<h4>Model C — Bit strings of length <code>n</code> with NO two consecutive <code>0</code>s (Rosen 8.1 / FLM 7.1)</h4>
<p><strong>Why direct counting fails here:</strong> Counting all length-<code>n</code> bit strings is easy (<code>2<sup>n</sup></code>), and counting strings with <em>exactly <code>k</code> zeros</em> is <code>C(n, k)</code> (<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-3-hoan-vi-to-hop">Lesson 6.3</a>). But forbidding <code>00</code> anywhere inside the string creates messy overlaps if you try direct subtraction. Recurrence solves it in TWO lines by looking ONLY at the <strong>right end</strong> of a valid string!</p>
<p>Let <code>a<sub>n</sub></code> be the number of bit strings of length <code>n</code> that do NOT contain <code>00</code>. Take ANY valid string of length <code>n ≥ 3</code> and inspect its last bit:</p>
<ul>
  <li><strong>Case 1 — ends with <code>1</code> (form <code>[valid length n − 1] + 1</code>):</strong> Appending <code>1</code> can NEVER create <code>00</code>! So the first <code>n − 1</code> bits can be ANY valid string of length <code>n − 1</code> ⇒ exactly <strong><code>a<sub>n−1</sub></code></strong> strings.</li>
  <li><strong>Case 2 — ends with <code>0</code> (form <code>[valid length n − 2] + 10</code>):</strong> Because <code>00</code> is forbidden, the bit immediately before the final <code>0</code> MUST be <code>1</code>! So the string MUST end in <code>10</code>, and the first <code>n − 2</code> bits can be ANY valid string of length <code>n − 2</code> (putting <code>10</code> after it cannot create <code>00</code> because the new block starts with <code>1</code>!) ⇒ exactly <strong><code>a<sub>n−2</sub></code></strong> strings.</li>
</ul>
<p>Case 1 and Case 2 are <strong>disjoint</strong> (a string cannot end in both <code>1</code> and <code>0</code>) and <strong>exhaustive</strong> (every bit string ends in either <code>1</code> or <code>0</code>). By the Sum Rule (<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">Lesson 6.2</a>): <strong><code>a<sub>n</sub> = a<sub>n−1</sub> + a<sub>n−2</sub></code></strong>!</p>
<p><strong>Initial conditions (count directly — do NOT guess!):</strong></p>
<ul>
  <li><code>n = 1</code>: <code>0</code> and <code>1</code> are both valid ⇒ <strong><code>a<sub>1</sub> = 2</code></strong>.</li>
  <li><code>n = 2</code>: <code>01, 10, 11</code> are valid (only <code>00</code> is banned) ⇒ <strong><code>a<sub>2</sub> = 3</code></strong>.</li>
</ul>
<div class="formula"><span class="lbl">Model C — Bit Strings Without Two Consecutive Zeros (Rosen 8.1 / FLM 7.1)</span><strong>Recurrence:</strong> &nbsp; <strong><code>a<sub>n</sub> = a<sub>n−1</sub> + a<sub>n−2</sub></code></strong> &nbsp; (for <code>n ≥ 3</code>)<br><strong>Initial conditions:</strong> &nbsp; <strong><code>a<sub>1</sub> = 2</code></strong>, &nbsp; <strong><code>a<sub>2</sub> = 3</code></strong> &nbsp; (with <code>a<sub>0</sub> = 1</code> for the empty string <code>λ</code>)<br><strong>Complement (CONTAINS <code>00</code>):</strong> &nbsp; <code>b<sub>n</sub> = 2<sup>n</sup> − a<sub>n</sub></code><br><em>First values of <code>a<sub>n</sub></code>:</em> &nbsp; <code>2, 3, 5, 8, 13, 21, 34, 55, …</code> &nbsp; (note: <code>a<sub>n</sub> = f<sub>n+2</sub></code>!)</div>
<p><strong>"What if…?" — Two popular exam twists:</strong></p>
<ul>
  <li><strong>No THREE consecutive zeros (<code>000</code>):</strong> A valid string of length <code>n ≥ 4</code> must end in <code>1</code> (<code>a<sub>n−1</sub></code>), <code>10</code> (<code>a<sub>n−2</sub></code>), or <code>100</code> (<code>a<sub>n−3</sub></code>) ⇒ <code>a<sub>n</sub> = a<sub>n−1</sub> + a<sub>n−2</sub> + a<sub>n−3</sub></code> with <code>a<sub>1</sub> = 2, a<sub>2</sub> = 4, a<sub>3</sub> = 7</code> (only <code>000</code> banned out of 8)!</li>
  <li><strong>Ternary strings (alphabet <code>{0, 1, 2}</code>) with no <code>00</code>:</strong> Ends in <code>1</code> or <code>2</code> (2 choices × <code>t<sub>n−1</sub></code>) OR ends in <code>10</code> or <code>20</code> (2 choices × <code>t<sub>n−2</sub></code>) ⇒ <code>t<sub>n</sub> = 2t<sub>n−1</sub> + 2t<sub>n−2</sub></code> with <code>t<sub>1</sub> = 3, t<sub>2</sub> = 8</code>! (You will practice this in Section 🧪!)</li>
</ul>

<h4>Model D — Fibonacci's rabbits (Rosen 8.1 / FLM 7.1) &amp; the FE breeding-rate twist</h4>
<p><strong>The classic puzzle (Rosen 8.1):</strong> A young pair of rabbits (one male, one female) is placed on an island. A pair does NOT breed until they are <strong>2 months old</strong>. Once they reach 2 months old, each pair produces <strong>1 new pair</strong> every month (and rabbits never die). Let <code>f<sub>n</sub></code> be the total number of pairs after <code>n</code> months.</p>
<p><strong>Intuition — count survivors + newborns at month <code>n</code>:</strong></p>
<ul>
  <li><strong>Month 1:</strong> <code>f<sub>1</sub> = 1</code> (1 newborn pair; 0 reproducing).</li>
  <li><strong>Month 2:</strong> <code>f<sub>2</sub> = 1</code> (still just that 1 pair — it reaches 2 months old at the end of month 2, so its first litter arrives at the end of month 3).</li>
  <li><strong>Month <code>n ≥ 3</code>:</strong> Every pair alive last month (<code>f<sub>n−1</sub></code>) is STILL alive this month. How many pairs are old enough (≥ 2 months old) to give birth this month? <em>Exactly the pairs that were ALREADY alive 2 months ago — namely <code>f<sub>n−2</sub></code> pairs!</em> Since each reproducing pair births <code>1</code> new pair, total pairs = <code>f<sub>n−1</sub> + f<sub>n−2</sub></code>!</li>
</ul>
<div class="formula"><span class="lbl">Model D — Fibonacci Rabbits &amp; General k-Pair Exam Variant (Rosen 8.1 / FLM 7.1)</span><strong>Classic Fibonacci (1 new pair/month after 2 months old):</strong><br><code>f<sub>1</sub> = 1, &nbsp; f<sub>2</sub> = 1, &nbsp; f<sub>n</sub> = f<sub>n−1</sub> + f<sub>n−2</sub></code> &nbsp; (for <code>n ≥ 3</code>) &nbsp; ⇒ &nbsp; <code>1, 1, 2, 3, 5, 8, 13, 21, 34, …</code><br><br><strong>Exam variant (<code>k</code> new pairs/month once ≥ 2 months old):</strong><br><strong><code>r<sub>1</sub> = 1, &nbsp; r<sub>2</sub> = 1, &nbsp; r<sub>n</sub> = r<sub>n−1</sub> + k · r<sub>n−2</sub></code></strong> &nbsp; (for <code>n ≥ 3</code>)<br><em>Why:</em> <code>r<sub>n−1</sub></code> surviving pairs from month <code>n − 1</code> PLUS <code>k</code> newborn pairs from each of the <code>r<sub>n−2</sub></code> mature pairs alive 2 months ago!</div>
<p><strong>Exam alert:</strong> Real MAD101 Final Exams love taking Rosen's rabbit story and changing ONLY one digit — e.g., <em>"produce 2 pairs each month"</em> or <em>"produce 3 pairs each month"</em>! Do NOT blindly recite Fibonacci numbers! Write <code>r<sub>1</sub> = 1, r<sub>2</sub> = 1</code>, apply <code>r<sub>n</sub> = r<sub>n−1</sub> + k · r<sub>n−2</sub></code> step by step in a neat table, and watch the exact month requested.</p>

<h4>Model E — Climbing stairs (1 or 2 steps at a time)</h4>
<p><strong>Everyday story:</strong> You climb a staircase of <code>n</code> steps at your FPTU dorm. On every stride you can step up either <strong>1 step</strong> or <strong>2 steps</strong>. Order matters: taking <code>(1, 2)</code> is a different sequence of strides than <code>(2, 1)</code>. Let <code>s<sub>n</sub></code> be the number of ways to reach step <code>n</code>.</p>
<p><strong>Intuition — partition by the LAST stride:</strong> To land on step <code>n ≥ 3</code>, your final stride was EITHER:</p>
<ul>
  <li>A <strong>1-step stride</strong> from step <code>n − 1</code> ⇒ <code>s<sub>n−1</sub></code> ways to reach step <code>n − 1</code> first, OR</li>
  <li>A <strong>2-step stride</strong> from step <code>n − 2</code> ⇒ <code>s<sub>n−2</sub></code> ways to reach step <code>n − 2</code> first.</li>
</ul>
<p>These two sets of paths are completely disjoint and cover all valid climbs ⇒ <strong><code>s<sub>n</sub> = s<sub>n−1</sub> + s<sub>n−2</sub></code></strong>! Check the base cases by listing: <code>s<sub>1</sub> = 1</code> (<code>(1)</code>) and <code>s<sub>2</sub> = 2</code> (<code>(1, 1)</code> or <code>(2)</code>).</p>
<div class="formula"><span class="lbl">Model E — Climbing Stairs (1 or 2 Steps) &amp; 1/2/3-Step Extension</span><strong>1 or 2 steps per move:</strong> &nbsp; <strong><code>s<sub>n</sub> = s<sub>n−1</sub> + s<sub>n−2</sub></code></strong> &nbsp; (<code>n ≥ 3</code>), &nbsp; <code>s<sub>1</sub> = 1, s<sub>2</sub> = 2</code> &nbsp; (with <code>s<sub>0</sub> = 1</code>)<br><em>First values:</em> &nbsp; <code>1, 2, 3, 5, 8, 13, 21, 34, …</code> &nbsp; (note: <code>s<sub>n</sub> = f<sub>n+1</sub></code>!)<br><strong>1, 2, or 3 steps per move:</strong> &nbsp; <code>w<sub>n</sub> = w<sub>n−1</sub> + w<sub>n−2</sub> + w<sub>n−3</sub></code> &nbsp; (<code>n ≥ 4</code>), &nbsp; <code>w<sub>1</sub> = 1, w<sub>2</sub> = 2, w<sub>3</sub> = 4</code></div>
<p><em>Same-math cousin (Rosen 8.1 vending-machine variant):</em> Paying <code>n</code> dollars into a vending machine using ordered sequences of 1-dollar and 2-dollar bills follows the EXACT same recurrence <code>s<sub>n</sub> = s<sub>n−1</sub> + s<sub>n−2</sub></code> with <code>s<sub>1</sub> = 1, s<sub>2</sub> = 2</code>! Once you recognize the <em>"partition by the last choice"</em> pattern, dozens of story problems collapse into the exact same 2-line setup.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Compound Interest</div><div class="lz-nsub"><code>P<sub>n</sub> = (1 + r)P<sub>n−1</sub></code>, anchor <code>P<sub>0</sub></code> ⇒ closed form <code>P<sub>0</sub>(1 + r)<sup>n</sup></code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tower of Hanoi</div><div class="lz-nsub"><code>H<sub>n</sub> = 2H<sub>n−1</sub> + 1</code>, anchor <code>H<sub>1</sub> = 1</code> ⇒ closed form <code>2<sup>n</sup> − 1</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">No-<code>00</code> Bit Strings</div><div class="lz-nsub"><code>a<sub>n</sub> = a<sub>n−1</sub> + a<sub>n−2</sub></code>, anchors <code>a<sub>1</sub> = 2, a<sub>2</sub> = 3</code> (equals <code>f<sub>n+2</sub></code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Fibonacci Rabbits (<code>k</code> pairs)</div><div class="lz-nsub"><code>r<sub>n</sub> = r<sub>n−1</sub> + k·r<sub>n−2</sub></code>, anchors <code>r<sub>1</sub> = 1, r<sub>2</sub> = 1</code> (classic: <code>k = 1</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Climbing Stairs (1 or 2)</div><div class="lz-nsub"><code>s<sub>n</sub> = s<sub>n−1</sub> + s<sub>n−2</sub></code>, anchors <code>s<sub>1</sub> = 1, s<sub>2</sub> = 2</code> (equals <code>f<sub>n+1</sub></code>).</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Three models share the EXACT same equation <code>x<sub>n</sub> = x<sub>n−1</sub> + x<sub>n−2</sub></code>, yet give THREE DIFFERENT answers at <code>n = 6</code>!</strong><br>
• Classic Fibonacci rabbits (<code>f<sub>1</sub> = 1, f<sub>2</sub> = 1</code>): <code>f<sub>6</sub> = 8</code>.<br>
• Climbing stairs (<code>s<sub>1</sub> = 1, s<sub>2</sub> = 2</code>): <code>s<sub>6</sub> = 13</code>.<br>
• Bit strings without <code>00</code> (<code>a<sub>1</sub> = 2, a<sub>2</sub> = 3</code>): <code>a<sub>6</sub> = 21</code>.<br>
If you memorize only "it is Fibonacci!" without checking the exact initial conditions <code>x<sub>1</sub>, x<sub>2</sub></code> by hand, you are GUARANTEED an off-by-one or off-by-two error on the exam! <strong>Always list the cases for <code>n = 1</code> and <code>n = 2</code> explicitly before iterating.</strong></p></div>

<h3>3. Solving by hand: iterative substitution to guess — then induction to PROVE</h3>
<p>In FLM 7.1 (Rosen 8.1), we do NOT use characteristic equations from Rosen 8.2. Instead, when we want a <strong>closed-form formula</strong> from a first-order recurrence like <code>H<sub>n</sub> = 2H<sub>n−1</sub> + 1</code> or <code>a<sub>n</sub> = 3a<sub>n−1</sub> + 4</code>, we use a rock-solid two-stage method: <strong>Iterative substitution</strong> to discover the formula, followed by <strong>Mathematical Induction</strong> (<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-2-quy-nap">Lesson 5.2</a>) to PROVE it holds for every integer <code>n</code>!</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Forward Iteration</span><span class="lz-d">Compute the first 4–5 values (<code>n = 1, 2, 3, 4, 5</code>) to get concrete numbers and build intuition for the pattern.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Backward Unwinding</span><span class="lz-d">Repeatedly substitute the recurrence into itself (<code>H<sub>n</sub> → H<sub>n−1</sub> → H<sub>n−2</sub> → … → H<sub>1</sub></code>) until a geometric or arithmetic sum appears.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Collapse the Sum</span><span class="lz-d">Use closed-form sum identities from <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-6-day-va-tong">Lesson 2.6</a> — especially <code>1 + r + r<sup>2</sup> + … + r<sup>k−1</sup> = (r<sup>k</sup> − 1) / (r − 1)</code> for <code>r ≠ 1</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Prove by Induction</span><span class="lz-d">Write Basis Step + Inductive Hypothesis + Inductive Step (<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-2-quy-nap">Lesson 5.2</a>) — unwinding with <code>…</code> is a guess, induction is the proof!</span></div>
</div>

<h4>Full demonstration: unwinding and proving Tower of Hanoi <code>H<sub>n</sub> = 2<sup>n</sup> − 1</code></h4>
<p><strong>Stage 1 — Backward substitution (discovering the formula):</strong></p>
<p><code>H<sub>n</sub> = 2H<sub>n−1</sub> + 1</code><br>
<code>= 2(2H<sub>n−2</sub> + 1) + 1 = 2<sup>2</sup>H<sub>n−2</sub> + 2 + 1</code><br>
<code>= 2<sup>2</sup>(2H<sub>n−3</sub> + 1) + 2 + 1 = 2<sup>3</sup>H<sub>n−3</sub> + 2<sup>2</sup> + 2 + 1</code><br>
<code>…</code> (after <code>n − 1</code> substitutions, reaching <code>H<sub>1</sub></code>):<br>
<code>= 2<sup>n−1</sup>H<sub>1</sub> + (2<sup>n−2</sup> + 2<sup>n−3</sup> + … + 2 + 1)</code><br>
Plug in <code>H<sub>1</sub> = 1</code>: <code>H<sub>n</sub> = 2<sup>n−1</sup> + 2<sup>n−2</sup> + … + 2 + 1 = (2<sup>n</sup> − 1) / (2 − 1) = 2<sup>n</sup> − 1</code>.</p>

<p><strong>Stage 2 — Rigorous proof by Mathematical Induction (for all integers <code>n ≥ 1</code>):</strong></p>
<ul>
  <li><strong>Predicate <code>P(n)</code>:</strong> <code>H<sub>n</sub> = 2<sup>n</sup> − 1</code>.</li>
  <li><strong>Basis Step (<code>n = 1</code>):</strong> From the initial condition, <code>H<sub>1</sub> = 1</code>. Formula gives <code>2<sup>1</sup> − 1 = 2 − 1 = 1</code>. So <code>P(1)</code> is TRUE.</li>
  <li><strong>Inductive Hypothesis:</strong> Assume <code>P(k)</code> holds for an arbitrary integer <code>k ≥ 1</code>; that is, <code>H<sub>k</sub> = 2<sup>k</sup> − 1</code>.</li>
  <li><strong>Inductive Step (prove <code>P(k + 1)</code>):</strong> Use the recurrence for <code>n = k + 1</code>:<br>
  <code>H<sub>k+1</sub> = 2H<sub>k</sub> + 1 = 2(2<sup>k</sup> − 1) + 1 = 2<sup>k+1</sup> − 2 + 1 = 2<sup>k+1</sup> − 1</code>.<br>
  Therefore <code>P(k + 1)</code> holds. By Mathematical Induction, <code>H<sub>n</sub> = 2<sup>n</sup> − 1</code> for all integers <code>n ≥ 1</code>. ∎</li>
</ul>

<div class="formula"><span class="lbl">Handy Closed-Form Companion (Lesson 2.6 Geometric Sum Used in Unwinding)</span>For any real ratio <code>r ≠ 1</code> and integer <code>k ≥ 1</code>:<br><strong><code>1 + r + r<sup>2</sup> + … + r<sup>k−1</sup> = (r<sup>k</sup> − 1) / (r − 1)</code></strong><br><em>Special case <code>r = 2</code>:</em> &nbsp; <code>1 + 2 + 4 + … + 2<sup>k−1</sup> = 2<sup>k</sup> − 1</code></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Watching out for two classic traps when iterating by hand!</strong><br>
1. <strong>Checking 3 terms is NOT a proof:</strong> The polynomial <code>n<sup>2</sup> − n + 41</code> is prime for <code>n = 0, 1, …, 40</code>, yet fails at <code>n = 41</code>! On an Assignment or proof question, iterative unwinding finds the candidate formula, and <strong>induction finishes the proof</strong>.<br>
2. <strong>Nonhomogeneous exponent traps (like <code>3<sup>n−2</sup></code> or <code>2<sup>n−2</sup></code>):</strong> Real MAD101 Final Exams often give recurrences such as <code>a<sub>n</sub> = 2a<sub>n−1</sub> + 2a<sub>n−2</sub> + 3<sup>n−2</sup></code> (for <code>n ≥ 2</code>). When computing <code>a<sub>2</sub></code>, the last term is <code>3<sup>2−2</sup> = 3<sup>0</sup> = 1</code> — NOT <code>3<sup>2</sup> = 9</code>! Always write a column showing the exact value of the exponent <code>n − 2</code> on every row.</p></div>

<h3>✍ Worked examples by hand</h3>
<p>Three progressively harder examples — from direct compound-interest/Hanoi calculation, to combinatorial modelling verified by brute force, to an exam-level rabbit twist and a full backward-substitution + induction proof.</p>

<h4>Example 1 (Easy → Medium) — Compound interest &amp; Tower of Hanoi</h4>
<p><strong>Prompt:</strong><br>
(a) An FPTU student deposits <code>P<sub>0</sub> = 10,000,000</code> VND in a savings account paying <code>6%</code> annual interest compounded yearly. Write the recurrence relation for <code>P<sub>n</sub></code>, compute <code>P<sub>1</sub>, P<sub>2</sub>, P<sub>3</sub></code> step by step, and find the balance <code>P<sub>5</sub></code> after 5 years (rounded to 2 decimal places).<br>
(b) In the Tower of Hanoi puzzle, compute <code>H<sub>5</sub></code> by hand from <code>H<sub>1</sub> = 1</code> and <code>H<sub>n</sub> = 2H<sub>n−1</sub> + 1</code>, verify against <code>2<sup>5</sup> − 1</code>, and find how many seconds <code>10</code> disks take at 1 move per second.</p>
<p><strong>Pattern recognition:</strong> <em>"compounded yearly"</em> ⇒ geometric recurrence <code>P<sub>n</sub> = (1 + r)P<sub>n−1</sub></code>; <em>"Tower of Hanoi"</em> ⇒ <code>H<sub>n</sub> = 2H<sub>n−1</sub> + 1</code> with <code>H<sub>1</sub> = 1</code>.</p>
<p><strong>Step-by-step solution:</strong></p>
<ol>
  <li><strong>Part (a):</strong> With <code>r = 0.06</code>, recurrence is <code>P<sub>n</sub> = 1.06 · P<sub>n−1</sub></code> (<code>n ≥ 1</code>), initial condition <code>P<sub>0</sub> = 10,000,000</code>:<br>
  <code>P<sub>1</sub> = 1.06 · 10,000,000 = 10,600,000.00</code> VND<br>
  <code>P<sub>2</sub> = 1.06 · 10,600,000 = 11,236,000.00</code> VND<br>
  <code>P<sub>3</sub> = 1.06 · 11,236,000 = 11,910,160.00</code> VND<br>
  <code>P<sub>4</sub> = 1.06 · 11,910,160 = 12,624,769.60</code> VND<br>
  <code>P<sub>5</sub> = 1.06 · 12,624,769.60 = 10,000,000 · 1.06<sup>5</sup> ≈</code> <strong>13,382,255.78 VND</strong>.<br>
  <em>Conclusion:</em> After 5 years of annual 6% compounding, the student's balance reaches roughly 13.38 million VND — earning roughly 3.38 million VND in compound interest (compare with simple interest <code>10,000,000 + 5 · 600,000 = 13,000,000</code> VND — the extra 382,255.78 VND is "interest on interest").</li>
  <li><strong>Part (b):</strong> Start from <code>H<sub>1</sub> = 1</code>:<br>
  <code>H<sub>2</sub> = 2(1) + 1 = 3</code><br>
  <code>H<sub>3</sub> = 2(3) + 1 = 7</code><br>
  <code>H<sub>4</sub> = 2(7) + 1 = 15</code><br>
  <code>H<sub>5</sub> = 2(15) + 1 =</code> <strong>31 moves</strong> (matches <code>2<sup>5</sup> − 1 = 32 − 1 = 31</code> ✓).<br>
  For <code>n = 10</code> disks: <code>H<sub>10</sub> = 2<sup>10</sup> − 1 = 1,024 − 1 =</code> <strong>1,023 moves</strong> (= 1,023 seconds, or 17 minutes 3 seconds at 1 move/sec).</li>
</ol>
<pre><code class="language-python"><span class="tok-comment"># Example 1: Compound interest &amp; Tower of Hanoi (Rosen 8.1)</span>

p0 = 10_000_000
rate = 0.06
p = p0
print("=== 1a. Compound interest (P_0 = 10,000,000 VND, r = 6%) ===")
print(f"P_0 = {p:,.2f} VND")
for year in range(1, 6):
    p = (1 + rate) * p
    closed = p0 * ((1 + rate) ** year)
    assert abs(p - closed) &lt; 1e-6
    print(f"P_{year} = {p:,.2f} VND  (closed form: {closed:,.2f})")

print()
print("=== 1b. Tower of Hanoi (H_n = 2*H_{n-1} + 1, H_1 = 1) ===")
h = 1
for n in range(1, 11):
    if n &gt; 1:
        h = 2 * h + 1
    closed_h = (2 ** n) - 1
    assert h == closed_h
    if n &lt;= 5 or n == 10:
        print(f"H_{n} = {h}  (2^{n} - 1 = {closed_h})")

h64 = (2 ** 64) - 1
seconds_per_year = 365.25 * 24 * 3600
years_64 = h64 / seconds_per_year
print(f"H_64 = {h64:,} moves (~{years_64 / 1e9:.1f} billion years at 1 move/sec)")</code></pre>
<div class="out">=== 1a. Compound interest (P_0 = 10,000,000 VND, r = 6%) ===
P_0 = 10,000,000.00 VND
P_1 = 10,600,000.00 VND  (closed form: 10,600,000.00)
P_2 = 11,236,000.00 VND  (closed form: 11,236,000.00)
P_3 = 11,910,160.00 VND  (closed form: 11,910,160.00)
P_4 = 12,624,769.60 VND  (closed form: 12,624,769.60)
P_5 = 13,382,255.78 VND  (closed form: 13,382,255.78)

=== 1b. Tower of Hanoi (H_n = 2*H_{n-1} + 1, H_1 = 1) ===
H_1 = 1  (2^1 - 1 = 1)
H_2 = 3  (2^2 - 1 = 3)
H_3 = 7  (2^3 - 1 = 7)
H_4 = 15  (2^4 - 1 = 15)
H_5 = 31  (2^5 - 1 = 31)
H_10 = 1023  (2^10 - 1 = 1023)
H_64 = 18,446,744,073,709,551,615 moves (~584.5 billion years at 1 move/sec)</div>

<h4>Example 2 (Medium) — Bit strings without <code>00</code> &amp; climbing stairs</h4>
<p><strong>Prompt:</strong><br>
(a) How many bit strings of length <code>6</code> contain <em>no two consecutive zeros</em>? And how many bit strings of length <code>6</code> DO contain two consecutive zeros?<br>
(b) A student climbs a <code>7</code>-step staircase taking <code>1</code> or <code>2</code> steps at a time. How many distinct ways can the student climb to the top?</p>
<p><strong>Pattern recognition:</strong> <em>"no two consecutive zeros"</em> ⇒ Model C (<code>a<sub>n</sub> = a<sub>n−1</sub> + a<sub>n−2</sub></code>, <code>a<sub>1</sub> = 2, a<sub>2</sub> = 3</code>); <em>"DO contain"</em> ⇒ Complement <code>2<sup>n</sup> − a<sub>n</sub></code>; <em>"climb 1 or 2 steps"</em> ⇒ Model E (<code>s<sub>n</sub> = s<sub>n−1</sub> + s<sub>n−2</sub></code>, <code>s<sub>1</sub> = 1, s<sub>2</sub> = 2</code>).</p>
<p><strong>Step-by-step solution:</strong></p>
<ol>
  <li><strong>Part (a):</strong> Compute <code>a<sub>1</sub></code> through <code>a<sub>6</sub></code>:<br>
  <code>a<sub>1</sub> = 2</code> (<code>0, 1</code>)<br>
  <code>a<sub>2</sub> = 3</code> (<code>01, 10, 11</code>)<br>
  <code>a<sub>3</sub> = 3 + 2 = 5</code><br>
  <code>a<sub>4</sub> = 5 + 3 = 8</code><br>
  <code>a<sub>5</sub> = 8 + 5 = 13</code><br>
  <code>a<sub>6</sub> = 13 + 8 =</code> <strong>21</strong> bit strings without <code>00</code>.<br>
  By the Complement Rule, bit strings of length 6 that DO contain <code>00</code>: <code>2<sup>6</sup> − a<sub>6</sub> = 64 − 21 =</code> <strong>43</strong>.<br>
  <em>Conclusion:</em> Out of 64 bit strings of length 6, exactly <strong>21</strong> avoid <code>00</code> and <strong>43</strong> contain <code>00</code>.</li>
  <li><strong>Part (b):</strong> Compute <code>s<sub>1</sub></code> through <code>s<sub>7</sub></code>:<br>
  <code>s<sub>1</sub> = 1</code>, &nbsp; <code>s<sub>2</sub> = 2</code><br>
  <code>s<sub>3</sub> = 2 + 1 = 3</code><br>
  <code>s<sub>4</sub> = 3 + 2 = 5</code><br>
  <code>s<sub>5</sub> = 5 + 3 = 8</code><br>
  <code>s<sub>6</sub> = 8 + 5 = 13</code><br>
  <code>s<sub>7</sub> = 13 + 8 =</code> <strong>21</strong> ways.<br>
  <em>Conclusion:</em> There are <strong>21</strong> distinct ways to climb 7 steps. Notice how <code>a<sub>6</sub> = 21</code> equals <code>s<sub>7</sub> = 21</code> — exact same recurrence rule, shifted by 1 index because the initial conditions differ!</li>
</ol>
<pre><code class="language-python"><span class="tok-comment"># Example 2: Bit strings without '00' &amp; climbing stairs (brute-force check)</span>
from itertools import product

print("=== 2a. Bit strings without '00' (n = 1..6) ===")
a = {1: 2, 2: 3}
for n in range(3, 7):
    a[n] = a[n - 1] + a[n - 2]

for n in range(1, 7):
    all_bits = ["".join(bits) for bits in product("01", repeat=n)]
    valid = [s for s in all_bits if "00" not in s]
    assert a[n] == len(valid)
    print(f"n = {n}: recurrence a_{n} = {a[n]:2d} | brute-force = {len(valid):2d} | with '00' = {2**n - a[n]:2d}")

print()
print("=== 2b. Climbing n stairs with 1- or 2-step moves (n = 1..7) ===")
s = {1: 1, 2: 2}
for n in range(3, 8):
    s[n] = s[n - 1] + s[n - 2]

def enum_stairs(target):
    if target == 0:
        return [()]
    if target &lt; 0:
        return []
    ways = []
    for step in (1, 2):
        for rest in enum_stairs(target - step):
            ways.append((step,) + rest)
    return ways

for n in range(1, 8):
    ways = enum_stairs(n)
    assert s[n] == len(ways)
    print(f"n = {n}: recurrence s_{n} = {s[n]:2d} | brute-force = {len(ways):2d}")</code></pre>
<div class="out">=== 2a. Bit strings without '00' (n = 1..6) ===
n = 1: recurrence a_1 =  2 | brute-force =  2 | with '00' =  0
n = 2: recurrence a_2 =  3 | brute-force =  3 | with '00' =  1
n = 3: recurrence a_3 =  5 | brute-force =  5 | with '00' =  3
n = 4: recurrence a_4 =  8 | brute-force =  8 | with '00' =  8
n = 5: recurrence a_5 = 13 | brute-force = 13 | with '00' = 19
n = 6: recurrence a_6 = 21 | brute-force = 21 | with '00' = 43

=== 2b. Climbing n stairs with 1- or 2-step moves (n = 1..7) ===
n = 1: recurrence s_1 =  1 | brute-force =  1
n = 2: recurrence s_2 =  2 | brute-force =  2
n = 3: recurrence s_3 =  3 | brute-force =  3
n = 4: recurrence s_4 =  5 | brute-force =  5
n = 5: recurrence s_5 =  8 | brute-force =  8
n = 6: recurrence s_6 = 13 | brute-force = 13
n = 7: recurrence s_7 = 21 | brute-force = 21</div>

<h4>Example 3 (FE level) — Rabbit breeding variant &amp; backward substitution + induction proof</h4>
<p><strong>Prompt:</strong><br>
(a) A newborn pair of rabbits is placed on an island. A pair does not breed until they are 2 months old. Once they reach 2 months old, each pair produces <strong>3 new pairs</strong> every month (and none die). How many pairs of rabbits are on the island after <code>6</code> months?<br>
(b) Given <code>a<sub>0</sub> = 2</code> and <code>a<sub>n</sub> = 3a<sub>n−1</sub> + 4</code> for <code>n ≥ 1</code>: (i) compute <code>a<sub>1</sub>, a<sub>2</sub>, a<sub>3</sub></code>; (ii) unwind by backward substitution to guess a closed-form formula; (iii) prove your closed form for all <code>n ≥ 0</code> by Mathematical Induction.</p>
<p><strong>Pattern recognition:</strong> Part (a) has <em>"2 months old"</em> + <em>"3 new pairs each month"</em> ⇒ Model D with <code>k = 3</code> (<code>r<sub>n</sub> = r<sub>n−1</sub> + 3r<sub>n−2</sub></code>, <code>r<sub>1</sub> = 1, r<sub>2</sub> = 1</code>). Part (b) is a first-order linear recurrence with constant forcing term ⇒ unwind to a geometric series with ratio <code>3</code>, then prove by induction.</p>
<p><strong>Step-by-step solution:</strong></p>
<ol>
  <li><strong>Part (a):</strong> <code>r<sub>1</sub> = 1</code>, <code>r<sub>2</sub> = 1</code>, and <code>r<sub>n</sub> = r<sub>n−1</sub> + 3r<sub>n−2</sub></code> for <code>n ≥ 3</code>:<br>
  <code>r<sub>3</sub> = r<sub>2</sub> + 3r<sub>1</sub> = 1 + 3(1) = 4</code><br>
  <code>r<sub>4</sub> = r<sub>3</sub> + 3r<sub>2</sub> = 4 + 3(1) = 7</code><br>
  <code>r<sub>5</sub> = r<sub>4</sub> + 3r<sub>3</sub> = 7 + 3(4) = 19</code><br>
  <code>r<sub>6</sub> = r<sub>5</sub> + 3r<sub>4</sub> = 19 + 3(7) =</code> <strong>40 pairs</strong>.<br>
  <em>Conclusion:</em> After 6 months there are <strong>40</strong> pairs of rabbits on the island.</li>
  <li><strong>Part (b)(i) — Forward terms:</strong><br>
  <code>a<sub>0</sub> = 2</code><br>
  <code>a<sub>1</sub> = 3(2) + 4 = 10</code><br>
  <code>a<sub>2</sub> = 3(10) + 4 = 34</code><br>
  <code>a<sub>3</sub> = 3(34) + 4 = 106</code>.</li>
  <li><strong>Part (b)(ii) — Backward substitution:</strong><br>
  <code>a<sub>n</sub> = 3a<sub>n−1</sub> + 4</code><br>
  <code>= 3(3a<sub>n−2</sub> + 4) + 4 = 3<sup>2</sup>a<sub>n−2</sub> + 4(3 + 1)</code><br>
  <code>= 3<sup>3</sup>a<sub>n−3</sub> + 4(3<sup>2</sup> + 3 + 1)</code><br>
  <code>… = 3<sup>n</sup>a<sub>0</sub> + 4(3<sup>n−1</sup> + … + 3 + 1)</code><br>
  Plug in <code>a<sub>0</sub> = 2</code> and geometric sum <code>(3<sup>n</sup> − 1) / (3 − 1) = (3<sup>n</sup> − 1) / 2</code>:<br>
  <code>a<sub>n</sub> = 2 · 3<sup>n</sup> + 4 · (3<sup>n</sup> − 1) / 2 = 2 · 3<sup>n</sup> + 2(3<sup>n</sup> − 1) =</code> <strong><code>4 · 3<sup>n</sup> − 2</code></strong>.<br>
  Quick sanity check: <code>n = 0 ⇒ 4 − 2 = 2</code>; <code>n = 3 ⇒ 4(27) − 2 = 106</code> ✓!</li>
  <li><strong>Part (b)(iii) — Induction proof for all <code>n ≥ 0</code>:</strong><br>
  • <em>Basis Step (<code>n = 0</code>):</em> <code>a<sub>0</sub> = 2</code> and <code>4 · 3<sup>0</sup> − 2 = 4(1) − 2 = 2</code> ✓.<br>
  • <em>Inductive Hypothesis:</em> Assume <code>a<sub>k</sub> = 4 · 3<sup>k</sup> − 2</code> for some integer <code>k ≥ 0</code>.<br>
  • <em>Inductive Step:</em> <code>a<sub>k+1</sub> = 3a<sub>k</sub> + 4 = 3(4 · 3<sup>k</sup> − 2) + 4 = 4 · 3<sup>k+1</sup> − 6 + 4 = 4 · 3<sup>k+1</sup> − 2</code> ✓.<br>
  <em>Conclusion:</em> By Mathematical Induction, <strong><code>a<sub>n</sub> = 4 · 3<sup>n</sup> − 2</code></strong> holds for every integer <code>n ≥ 0</code>. ∎</li>
</ol>
<pre><code class="language-python"><span class="tok-comment"># Example 3: Rabbit variant (k = 3) &amp; backward substitution + induction check</span>

print("=== 3a. Rabbit variant (3 new pairs/month once &gt;= 2 months old) ===")
r = {1: 1, 2: 1}
for n in range(3, 7):
    r[n] = r[n - 1] + 3 * r[n - 2]
for n in range(1, 7):
    if n &lt;= 2:
        print(f"Month {n}: r_{n} = {r[n]}  (initial condition)")
    else:
        print(f"Month {n}: r_{n} = r_{n-1} + 3*r_{n-2} = {r[n-1]} + 3*{r[n-2]} = {r[n]}")

print()
print("=== 3b. Recurrence a_0 = 2, a_n = 3*a_{n-1} + 4 vs. 4*3^n - 2 ===")
a = 2
for n in range(0, 7):
    if n &gt; 0:
        a = 3 * a + 4
    closed = 4 * (3 ** n) - 2
    assert a == closed
    print(f"n = {n}: iterative a_{n} = {a:4d} | closed 4*3^{n} - 2 = {closed:4d} | match = {a == closed}")</code></pre>
<div class="out">=== 3a. Rabbit variant (3 new pairs/month once &gt;= 2 months old) ===
Month 1: r_1 = 1  (initial condition)
Month 2: r_2 = 1  (initial condition)
Month 3: r_3 = r_2 + 3*r_1 = 1 + 3*1 = 4
Month 4: r_4 = r_3 + 3*r_2 = 4 + 3*1 = 7
Month 5: r_5 = r_4 + 3*r_3 = 7 + 3*4 = 19
Month 6: r_6 = r_5 + 3*r_4 = 19 + 3*7 = 40

=== 3b. Recurrence a_0 = 2, a_n = 3*a_{n-1} + 4 vs. 4*3^n - 2 ===
n = 0: iterative a_0 =    2 | closed 4*3^0 - 2 =    2 | match = True
n = 1: iterative a_1 =   10 | closed 4*3^1 - 2 =   10 | match = True
n = 2: iterative a_2 =   34 | closed 4*3^2 - 2 =   34 | match = True
n = 3: iterative a_3 =  106 | closed 4*3^3 - 2 =  106 | match = True
n = 4: iterative a_4 =  322 | closed 4*3^4 - 2 =  322 | match = True
n = 5: iterative a_5 =  970 | closed 4*3^5 - 2 =  970 | match = True
n = 6: iterative a_6 = 2914 | closed 4*3^6 - 2 = 2914 | match = True</div>

<h3>🐍 Check it with Python</h3>
<p>This all-in-one script lets you <strong>see</strong> four insights at once using only the Python standard library: (1) a side-by-side table proving that Stairs <code>s<sub>n</sub> = f<sub>n+1</sub></code> and No-<code>00</code> bit strings <code>a<sub>n</sub> = f<sub>n+2</sub></code> are just index-shifted Fibonacci sequences; (2) a brute-force check plus ASCII growth bar chart for the 3rd-order <em>no-<code>000</code></em> recurrence; (3) the jaw-dropping call-count gap between naive recursion (<code>242,785</code> calls at <code>n = 25</code>!) and a bottom-up loop (<code>24</code> steps!); and (4) a peek at Binet's closed form (from the <em>★ Advanced</em> section). Need a quick refresher on Python loops first? See <a href="/courses/python/learn?lessonSlug=py-1-4-vong-lap">Python Lesson 1.4</a>.</p>
<p>Save the code as <code>recurrence_lab.py</code> and run it in your terminal:</p>
<pre><code class="language-bash"><span class="tok-comment"># macOS / Linux</span>
python3 recurrence_lab.py
<span class="tok-comment"># Windows</span>
py recurrence_lab.py</code></pre>
<pre><code class="language-python"><span class="tok-comment"># All-in-one verification: 4 classic models, 3rd-order no-'000', naive vs DP, and Binet</span>
import math
from itertools import product

print("=== PART 1: Four classic recurrence sequences (n = 1..10) ===")
fib = {0: 0, 1: 1}
hanoi = {1: 1}
no00 = {1: 2, 2: 3}
stairs = {1: 1, 2: 2}
for n in range(2, 11):
    fib[n] = fib[n - 1] + fib[n - 2]
    hanoi[n] = 2 * hanoi[n - 1] + 1
    if n &gt;= 3:
        no00[n] = no00[n - 1] + no00[n - 2]
        stairs[n] = stairs[n - 1] + stairs[n - 2]

print(" n | Fib f_n | Stairs s_n | No-'00' a_n | Hanoi H_n = 2^n - 1")
print("---+---------+------------+-------------+--------------------")
for n in range(1, 11):
    assert hanoi[n] == 2**n - 1
    print(f"{n:2d} | {fib[n]:7d} | {stairs[n]:10d} | {no00[n]:11d} | {hanoi[n]:19d}")

fib[11] = fib[10] + fib[9]
fib[12] = fib[11] + fib[10]
for n in range(1, 11):
    assert stairs[n] == fib[n + 1]
    assert no00[n] == fib[n + 2]
print("Verified for n = 1..10: s_n = f_{n+1} and a_n = f_{n+2}")

print()
print("=== PART 2: Bit strings without '000' (3rd-order recurrence vs brute-force) ===")
no000 = {1: 2, 2: 4, 3: 7}
for n in range(4, 9):
    no000[n] = no000[n - 1] + no000[n - 2] + no000[n - 3]
for n in range(1, 9):
    bf = sum(1 for bits in product("01", repeat=n) if "000" not in "".join(bits))
    assert no000[n] == bf
    bar = "#" * (no000[n] // 4 if no000[n] &gt;= 4 else 1)
    print(f"n = {n}: a_{n} = {no000[n]:3d} (brute-force = {bf:3d}) | {bar}")

print()
print("=== PART 3: Naive recursion calls vs Bottom-up loop steps for f_n ===")
def fib_naive_count(n):
    calls = 0
    def helper(k):
        nonlocal calls
        calls += 1
        if k &lt;= 1:
            return k
        return helper(k - 1) + helper(k - 2)
    val = helper(n)
    return val, calls

def fib_iter_steps(n):
    if n &lt;= 1:
        return n, 1
    prev2, prev1 = 0, 1
    steps = 0
    for _ in range(2, n + 1):
        prev2, prev1 = prev1, prev2 + prev1
        steps += 1
    return prev1, steps

print(" n |   f_n | Naive calls | Loop steps")
print("---+-------+-------------+-----------")
for n in (5, 10, 15, 20, 25):
    v1, c_naive = fib_naive_count(n)
    v2, c_iter = fib_iter_steps(n)
    assert v1 == v2
    print(f"{n:2d} | {v1:5d} | {c_naive:11,d} | {c_iter:10d}")

print()
print("=== PART 4 (Advanced / outside FLM): Binet's formula vs exact f_n ===")
phi = (1 + math.sqrt(5)) / 2
psi = (1 - math.sqrt(5)) / 2
for n in (1, 5, 10, 15, 20):
    val_exact, _ = fib_iter_steps(n)
    val_binet = (phi**n - psi**n) / math.sqrt(5)
    assert round(val_binet) == val_exact
    print(f"n = {n:2d}: exact f_{n} = {val_exact:4d} | Binet = {val_binet:10.4f} | rounded = {round(val_binet)}")</code></pre>
<div class="out">=== PART 1: Four classic recurrence sequences (n = 1..10) ===
 n | Fib f_n | Stairs s_n | No-'00' a_n | Hanoi H_n = 2^n - 1
---+---------+------------+-------------+--------------------
 1 |       1 |          1 |           2 |                   1
 2 |       1 |          2 |           3 |                   3
 3 |       2 |          3 |           5 |                   7
 4 |       3 |          5 |           8 |                  15
 5 |       5 |          8 |          13 |                  31
 6 |       8 |         13 |          21 |                  63
 7 |      13 |         21 |          34 |                 127
 8 |      21 |         34 |          55 |                 255
 9 |      34 |         55 |          89 |                 511
10 |      55 |         89 |         144 |                1023
Verified for n = 1..10: s_n = f_{n+1} and a_n = f_{n+2}

=== PART 2: Bit strings without '000' (3rd-order recurrence vs brute-force) ===
n = 1: a_1 =   2 (brute-force =   2) | #
n = 2: a_2 =   4 (brute-force =   4) | #
n = 3: a_3 =   7 (brute-force =   7) | #
n = 4: a_4 =  13 (brute-force =  13) | ###
n = 5: a_5 =  24 (brute-force =  24) | ######
n = 6: a_6 =  44 (brute-force =  44) | ###########
n = 7: a_7 =  81 (brute-force =  81) | ####################
n = 8: a_8 = 149 (brute-force = 149) | #####################################

=== PART 3: Naive recursion calls vs Bottom-up loop steps for f_n ===
 n |   f_n | Naive calls | Loop steps
---+-------+-------------+-----------
 5 |     5 |          15 |          4
10 |    55 |         177 |          9
15 |   610 |       1,973 |         14
20 |  6765 |      21,891 |         19
25 | 75025 |     242,785 |         24

=== PART 4 (Advanced / outside FLM): Binet's formula vs exact f_n ===
n =  1: exact f_1 =    1 | Binet =     1.0000 | rounded = 1
n =  5: exact f_5 =    5 | Binet =     5.0000 | rounded = 5
n = 10: exact f_10 =   55 | Binet =    55.0000 | rounded = 55
n = 15: exact f_15 =  610 | Binet =   610.0000 | rounded = 610
n = 20: exact f_20 = 6765 | Binet =  6765.0000 | rounded = 6765</div>

<h3>🎯 What the exam asks</h3>
<p>Looking at real FPTU MAD101 Progress Tests (PT2) and Final Exams, recurrence-relation questions from FLM 7.1 (Rosen 8.1) cluster into <strong>four recurring archetypes</strong> (remember: divide-and-conquer recurrences like <code>f(n) = 2f(n/3) − n</code> are covered separately in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-5-chia-de-tri">Lesson 6.5</a>):</p>
<ol>
  <li><strong>Direct evaluation of 2nd-order linear recurrences with negative signs:</strong> e.g., given <code>a<sub>0</sub>, a<sub>1</sub></code> and <code>a<sub>n</sub> = a<sub>n−1</sub> − c · a<sub>n−2</sub></code>, compute <code>a<sub>3</sub></code> or <code>a<sub>4</sub></code>.</li>
  <li><strong>Nonhomogeneous recurrences with a forcing term:</strong> e.g., <code>a<sub>n</sub> = c<sub>1</sub>a<sub>n−1</sub> + c<sub>2</sub>a<sub>n−2</sub> + b<sup>n−2</sup></code> with <code>a<sub>0</sub>, a<sub>1</sub></code> given — watch the shifted exponent <code>n − 2</code>!</li>
  <li><strong>Modelling story problems:</strong> Rabbit-population variants (<em>"does not breed until 2 months old… produces <code>k</code> pairs each month"</em>), Tower of Hanoi move counts, bit strings with or without <code>00</code>, or climbing stairs / coin sequences.</li>
  <li><strong>Checking which closed-form formula solves a recurrence + initial conditions:</strong> Fast plug-in test on <code>n = 0, 1, 2</code> — no characteristic equations needed!</li>
</ol>

<h4>English exam keyword decoder</h4>
<table>
  <thead>
    <tr><th>English phrase in exam</th><th>Vietnamese meaning</th><th>Immediate action</th></tr>
  </thead>
  <tbody>
    <tr><td><em>"recurrence relation … with initial conditions"</em></td><td>hệ thức truy hồi kèm điều kiện đầu</td><td>Write a row-by-row table starting from <code>a<sub>0</sub></code> (or <code>a<sub>1</sub></code>) up to target <code>n</code>.</td></tr>
    <tr><td><em>"does not contain two consecutive 0s"</em></td><td>không chứa hai số 0 liền nhau</td><td><code>a<sub>n</sub> = a<sub>n−1</sub> + a<sub>n−2</sub></code> with <code>a<sub>1</sub> = 2, a<sub>2</sub> = 3</code>.</td></tr>
    <tr><td><em>"CONTAINS two consecutive 0s"</em></td><td>CHỨA hai số 0 liền nhau</td><td>Compute <code>a<sub>n</sub></code> first, then take complement <strong><code>2<sup>n</sup> − a<sub>n</sub></code></strong>!</td></tr>
    <tr><td><em>"does not breed until 2 months old … produces k pairs each month"</em></td><td>đủ 2 tháng mới sinh … mỗi tháng sinh <code>k</code> cặp</td><td><code>r<sub>1</sub> = 1, r<sub>2</sub> = 1</code>, <code>r<sub>n</sub> = r<sub>n−1</sub> + k · r<sub>n−2</sub></code> (<code>n ≥ 3</code>).</td></tr>
    <tr><td><em>"minimum number of moves … n disks"</em></td><td>số bước tối thiểu … <code>n</code> đĩa (Tháp Hà Nội)</td><td><code>H<sub>n</sub> = 2<sup>n</sup> − 1</code> (never forget the <code>− 1</code>!).</td></tr>
    <tr><td><em>"is a solution of the recurrence relation"</em></td><td>là nghiệm của hệ thức truy hồi</td><td>Plug <code>n = 0, 1, 2, 3</code> into each option; eliminate the first mismatch.</td></tr>
  </tbody>
</table>

<h4>6 Exam-style practice questions (every answer verified by Python below)</h4>
<ol>
  <li><strong>Q1.</strong> Given <code>a<sub>0</sub> = 2</code>, <code>a<sub>1</sub> = 7</code>, and <code>a<sub>n</sub> = a<sub>n−1</sub> − 2a<sub>n−2</sub></code> for <code>n ≥ 2</code>. Find <code>a<sub>4</sub></code>.<br>
  A. <code>−11</code> &nbsp;·&nbsp; B. <code>−5</code> &nbsp;·&nbsp; <strong>C. <code>−17</code></strong> &nbsp;·&nbsp; D. <code>17</code><br>
  <em>Solution:</em> <code>a<sub>2</sub> = 7 − 2(2) = 3</code>; <code>a<sub>3</sub> = 3 − 2(7) = −11</code>; <code>a<sub>4</sub> = −11 − 2(3) = −17</code> ⇒ <strong>C</strong>. <em>Why distractors tempt:</em> A (<code>−11</code>) stops early at <code>a<sub>3</sub></code>; B (<code>−5</code>) adds <code>+6</code> instead of subtracting <code>−6</code>; D flips the final sign.</li>

  <li><strong>Q2.</strong> Given <code>a<sub>0</sub> = 1</code>, <code>a<sub>1</sub> = 1</code>, and <code>a<sub>n</sub> = a<sub>n−1</sub> + 2a<sub>n−2</sub> + 2<sup>n−2</sup></code> for <code>n ≥ 2</code>. Find <code>a<sub>4</sub></code>.<br>
  A. <code>8</code> &nbsp;·&nbsp; <strong>B. <code>20</code></strong> &nbsp;·&nbsp; C. <code>47</code> &nbsp;·&nbsp; D. <code>11</code><br>
  <em>Solution:</em> <code>a<sub>2</sub> = 1 + 2(1) + 2<sup>0</sup> = 4</code>; <code>a<sub>3</sub> = 4 + 2(1) + 2<sup>1</sup> = 8</code>; <code>a<sub>4</sub> = 8 + 2(4) + 2<sup>2</sup> = 8 + 8 + 4 = 20</code> ⇒ <strong>B</strong>. <em>Why distractors tempt:</em> A (<code>8</code>) stops at <code>a<sub>3</sub></code>; C (<code>47</code>) uses <code>2<sup>n</sup></code> instead of <code>2<sup>n−2</sup></code>; D (<code>11</code>) drops the forcing term <code>2<sup>n−2</sup></code> completely!</li>

  <li><strong>Q3.</strong> What is the minimum number of moves required to solve the Tower of Hanoi puzzle with <code>7</code> disks?<br>
  <strong>A. <code>127</code></strong> &nbsp;·&nbsp; B. <code>128</code> &nbsp;·&nbsp; C. <code>63</code> &nbsp;·&nbsp; D. <code>49</code><br>
  <em>Solution:</em> <code>H<sub>7</sub> = 2<sup>7</sup> − 1 = 128 − 1 = 127</code> ⇒ <strong>A</strong>. <em>Why distractors tempt:</em> B (<code>128</code>) forgets the <code>− 1</code>; C (<code>63</code>) computes <code>H<sub>6</sub> = 2<sup>6</sup> − 1</code> (off-by-one); D guesses <code>7<sup>2</sup></code>.</li>

  <li><strong>Q4.</strong> How many bit strings of length <code>5</code> <strong>CONTAIN</strong> two consecutive <code>0</code>s?<br>
  A. <code>13</code> &nbsp;·&nbsp; B. <code>16</code> &nbsp;·&nbsp; C. <code>24</code> &nbsp;·&nbsp; <strong>D. <code>19</code></strong><br>
  <em>Solution:</em> Strings WITHOUT <code>00</code>: <code>a<sub>1</sub> = 2, a<sub>2</sub> = 3, a<sub>3</sub> = 5, a<sub>4</sub> = 8, a<sub>5</sub> = 13</code>. Total length-5 strings = <code>2<sup>5</sup> = 32</code>. Strings WITH <code>00</code> = <code>32 − 13 = 19</code> ⇒ <strong>D</strong>. <em>Why distractors tempt:</em> A (<code>13</code>) misreads "contain" as "do not contain"; C (<code>24 = 32 − 8</code>) uses the wrong initial conditions (<code>1, 2</code> instead of <code>2, 3</code>)!</li>

  <li><strong>Q5.</strong> A young pair of rabbits is placed on an island. A pair does not breed until they are 2 months old; once they are 2 months old, each pair produces <strong>4 new pairs</strong> every month. How many pairs of rabbits are on the island after <code>5</code> months?<br>
  A. <code>9</code> &nbsp;·&nbsp; <strong>B. <code>29</code></strong> &nbsp;·&nbsp; C. <code>65</code> &nbsp;·&nbsp; D. <code>21</code><br>
  <em>Solution:</em> <code>r<sub>1</sub> = 1, r<sub>2</sub> = 1</code>, <code>r<sub>n</sub> = r<sub>n−1</sub> + 4r<sub>n−2</sub></code>: <code>r<sub>3</sub> = 1 + 4(1) = 5</code>; <code>r<sub>4</sub> = 5 + 4(1) = 9</code>; <code>r<sub>5</sub> = 9 + 4(5) = 29</code> ⇒ <strong>B</strong>. <em>Why distractors tempt:</em> A (<code>9</code>) stops at month 4; C (<code>65</code>) goes one month too far to <code>r<sub>6</sub></code>; D confuses this with a different rate.</li>

  <li><strong>Q6.</strong> Which sequence is the solution to the recurrence relation <code>a<sub>n</sub> = 5a<sub>n−1</sub> − 6a<sub>n−2</sub></code> (<code>n ≥ 2</code>) with initial conditions <code>a<sub>0</sub> = 2</code> and <code>a<sub>1</sub> = 5</code>?<br>
  <strong>A. <code>a<sub>n</sub> = 2<sup>n</sup> + 3<sup>n</sup></code></strong> &nbsp;·&nbsp; B. <code>a<sub>n</sub> = 2 · 3<sup>n</sup></code> &nbsp;·&nbsp; C. <code>a<sub>n</sub> = 3n + 2</code> &nbsp;·&nbsp; D. <code>a<sub>n</sub> = 3<sup>n</sup> − 2<sup>n</sup></code><br>
  <em>Solution:</em> Compute <code>a<sub>2</sub> = 5(5) − 6(2) = 13</code> and <code>a<sub>3</sub> = 5(13) − 6(5) = 35</code>. Test options at <code>n = 0, 1, 2</code>: A gives <code>2, 5, 13</code> ✓; B fails at <code>n = 1</code> (<code>6 ≠ 5</code>); C (the sly trap!) matches <code>n = 0, 1</code> (<code>2, 5</code>) but fails at <code>n = 2</code> (<code>8 ≠ 13</code>); D fails at <code>n = 0</code> (<code>0 ≠ 2</code>) ⇒ <strong>A</strong>.</li>
</ol>

<pre><code class="language-python"><span class="tok-comment"># Verify all 6 exam-style questions and their distractors</span>
from itertools import product

a = {0: 2, 1: 7}
for n in range(2, 5):
    a[n] = a[n - 1] - 2 * a[n - 2]
assert a[4] == -17
print(f"Q1: a_0={a[0]}, a_1={a[1]}, a_2={a[2]}, a_3={a[3]}, a_4={a[4]} -&gt; Answer: C (-17)")

b = {0: 1, 1: 1}
for n in range(2, 5):
    b[n] = b[n - 1] + 2 * b[n - 2] + (2 ** (n - 2))
b_wrong_exp = {0: 1, 1: 1}
for n in range(2, 5):
    b_wrong_exp[n] = b_wrong_exp[n - 1] + 2 * b_wrong_exp[n - 2] + (2 ** n)
b_no_force = {0: 1, 1: 1}
for n in range(2, 5):
    b_no_force[n] = b_no_force[n - 1] + 2 * b_no_force[n - 2]
assert b[4] == 20
print(f"Q2: a_2={b[2]}, a_3={b[3]}, a_4={b[4]} (wrong 2^n -&gt; {b_wrong_exp[4]}, forgot term -&gt; {b_no_force[4]}) -&gt; Answer: B (20)")

h = 1
for _ in range(6):
    h = 2 * h + 1
assert h == 2**7 - 1 == 127
print(f"Q3: H_7 = {h} (2^7 = {2**7}, H_6 = {2**6 - 1}) -&gt; Answer: A (127)")

all5 = ["".join(bits) for bits in product("01", repeat=5)]
with_00 = [s for s in all5 if "00" in s]
without_00 = [s for s in all5 if "00" not in s]
assert len(without_00) == 13 and len(with_00) == 19
print(f"Q4: total = {len(all5)}, no '00' = {len(without_00)}, with '00' = {len(with_00)} -&gt; Answer: D (19)")

r = {1: 1, 2: 1}
for n in range(3, 7):
    r[n] = r[n - 1] + 4 * r[n - 2]
assert r[5] == 29
print(f"Q5: r_1..r_6 = {[r[i] for i in range(1, 7)]} -&gt; r_5 = {r[5]} (r_4={r[4]}, r_6={r[6]}) -&gt; Answer: B (29)")

c = {0: 2, 1: 5}
for n in range(2, 6):
    c[n] = 5 * c[n - 1] - 6 * c[n - 2]
opts = {
    "A (2^n + 3^n)": [2**n + 3**n for n in range(6)],
    "B (2 * 3^n)": [2 * (3**n) for n in range(6)],
    "C (3n + 2)": [3*n + 2 for n in range(6)],
    "D (3^n - 2^n)": [3**n - 2**n for n in range(6)],
}
target = [c[n] for n in range(6)]
assert opts["A (2^n + 3^n)"] == target
print(f"Q6: target a_0..a_5 = {target}")
for label, seq in opts.items():
    print(f"    {label:15s}: {seq[:4]} | match = {seq == target}")
print("Q6 -&gt; Answer: A (a_n = 2^n + 3^n)")</code></pre>
<div class="out">Q1: a_0=2, a_1=7, a_2=3, a_3=-11, a_4=-17 -&gt; Answer: C (-17)
Q2: a_2=4, a_3=8, a_4=20 (wrong 2^n -&gt; 47, forgot term -&gt; 11) -&gt; Answer: B (20)
Q3: H_7 = 127 (2^7 = 128, H_6 = 63) -&gt; Answer: A (127)
Q4: total = 32, no '00' = 13, with '00' = 19 -&gt; Answer: D (19)
Q5: r_1..r_6 = [1, 1, 5, 9, 29, 65] -&gt; r_5 = 29 (r_4=9, r_6=65) -&gt; Answer: B (29)
Q6: target a_0..a_5 = [2, 5, 13, 35, 97, 275]
    A (2^n + 3^n)  : [2, 5, 13, 35] | match = True
    B (2 * 3^n)    : [2, 6, 18, 54] | match = False
    C (3n + 2)     : [2, 5, 8, 11] | match = False
    D (3^n - 2^n)  : [0, 1, 5, 19] | match = False
Q6 -&gt; Answer: A (a_n = 2^n + 3^n)</div>

<h4>30-second exam self-check tips</h4>
<ul>
  <li><strong>Bounds check on string counts:</strong> Any valid subset of length-<code>n</code> bit strings MUST satisfy <code>0 ≤ count ≤ 2<sup>n</sup></code>, and <em>with <code>00</code></em> + <em>without <code>00</code></em> MUST equal <code>2<sup>n</sup></code>.</li>
  <li><strong>Check <code>n = 2</code>, never stop at <code>n = 1</code>:</strong> As Q6 proved, a decoy formula can agree with BOTH <code>a<sub>0</sub></code> and <code>a<sub>1</sub></code> and blow up at <code>a<sub>2</sub></code>!</li>
  <li><strong>Watch the index start (<code>a<sub>0</sub></code> vs <code>a<sub>1</sub></code>):</strong> Always label every computed number explicitly (<code>a<sub>2</sub> = …, a<sub>3</sub> = …, a<sub>4</sub> = …</code>) so you never submit <code>a<sub>n−1</sub></code> by accident!</li>
</ul>

<h3>How teams use this at work</h3>
<ul>
  <li><strong>Dynamic Programming (DP) in backend &amp; algorithm engineering:</strong> Every DP solution is literally a <strong>recurrence relation + initial conditions</strong> evaluated bottom-up in a loop (or top-down with memoization)! Whenever you build optimal route planning, text diffing (edit distance), voucher/discount combinations, or resource scheduling in Node.js or Java/Spring Boot, Step 1 on the whiteboard is writing the exact recurrence relation. Want to turn this directly into coding-interview mastery? Continue in <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-1-nhap-mon">DSA Interview Lesson 9.1 (Dynamic Programming from Zero)</a> and <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-2-mot-chieu">Lesson 9.2 (1D DP: House Robber, Coin Change, Climbing Stairs)</a>, and in Academy <a href="/academy/courses/data-structures-and-algorithms">CSD201</a>!</li>
  <li><strong>Exponential backoff in HTTP clients &amp; message queues:</strong> When a Spring Boot service or Node.js worker calls a downstream payment API that times out, retry delays follow the geometric recurrence <code>d<sub>n</sub> = 2 · d<sub>n−1</sub></code> (plus random jitter so thousands of clients do not retry at the exact same millisecond).</li>
  <li><strong>Amortization &amp; billing schedules in fintech:</strong> A monthly loan or installment balance is a nonhomogeneous recurrence <code>B<sub>n</sub> = (1 + r / 12) · B<sub>n−1</sub> − M</code> (interest added, monthly payment <code>M</code> deducted) — the exact same algebra as Practice Problem 1 below!</li>
</ul>
<div class="note-ct"><strong>Real-world context on cuongthai.com (hypothetical numbers):</strong> Suppose a webhook worker on cuongthai.com retries failed Cloudflare R2 / email notifications using exponential backoff starting at <code>d<sub>0</sub> = 200</code> ms with <code>d<sub>n</sub> = 2 · d<sub>n−1</sub></code> for 5 attempts (<code>200, 400, 800, 1,600, 3,200</code> ms). By the geometric sum formula from Section 3, the total worst-case wait before dead-lettering a job is <code>200 · (2<sup>5</sup> − 1) = 200 · 31 = 6,200</code> ms — computed in one line without guessing!</div>
<div class="callout danger"><strong>Attacker angle — Algorithmic Complexity DoS via unmemoized recurrences:</strong> Look back at Part 3 of our Python output: computing <code>f<sub>25</sub></code> with naive recursion took <strong>242,785 function calls</strong>, while a bottom-up loop took <strong>24 steps</strong>! If a Node.js API endpoint accidentally runs unmemoized exponential recursion on a user-supplied size <code>n</code> (or a naive backtracking regex/parser whose worst-case runtime obeys a Fibonacci-like recurrence), an attacker can send a single tiny request with <code>n = 50</code> and lock up the single-threaded event loop completely! <strong>Defense:</strong> ALWAYS validate upper bounds on user input AND convert overlapping recurrences to bottom-up loops or memoized tables (<code>O(n)</code> time).</div>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"You are climbing a staircase of <code>n</code> steps taking 1 or 2 steps at a time. How many ways are there, and what is your time/space complexity?"</strong><br>
  <em>Crisp answer:</em> Partition by the last move ⇒ recurrence <code>s<sub>n</sub> = s<sub>n−1</sub> + s<sub>n−2</sub></code> with <code>s<sub>1</sub> = 1, s<sub>2</sub> = 2</code>. Naive recursion is <code>O(2<sup>n</sup>)</code> time because subproblems overlap; iterating bottom-up keeping only two variables <code>(prev2, prev1)</code> solves it in <strong><code>O(n)</code> time and <code>O(1)</code> auxiliary space</strong>.</li>
  <li><strong>"Why do we need <code>k</code> initial conditions for a <code>k</code>-th order recurrence, and what happens if one is wrong?"</strong><br>
  <em>Crisp answer:</em> If <code>a<sub>n</sub></code> depends on <code>a<sub>n−1</sub>, …, a<sub>n−k</sub></code>, you need <code>k</code> consecutive starting values to compute the very first step without asking for negative/undefined indices. Without them, infinitely many sequences satisfy the equation; shifting even one base value shifts the entire sequence (just like Fibonacci <code>1, 1</code> vs. Stairs <code>1, 2</code> vs. No-<code>00</code> bit strings <code>2, 3</code>).</li>
  <li><strong>"How do you prove that the Tower of Hanoi requires <code>2<sup>n</sup> − 1</code> moves — not just check <code>n = 1, 2, 3, 4</code>?"</strong><br>
  <em>Crisp answer:</em> First establish <code>H<sub>1</sub> = 1</code> and <code>H<sub>n</sub> = 2H<sub>n−1</sub> + 1</code> (must clear top <code>n − 1</code> disks to helper peg, move bottom disk, then move <code>n − 1</code> disks back on top). Then prove <code>H<sub>n</sub> = 2<sup>n</sup> − 1</code> by Mathematical Induction: base <code>H<sub>1</sub> = 2<sup>1</sup> − 1 = 1</code>, and inductive step <code>H<sub>k+1</sub> = 2(2<sup>k</sup> − 1) + 1 = 2<sup>k+1</sup> − 1</code>.</li>
</ol>

<h3>★ Advanced / beyond the syllabus</h3>
<div class="callout warn"><strong>Outside FPTU FLM — NOT on PT2 or FE:</strong> In Kenneth Rosen's textbook, <strong>Section 8.2</strong> solves linear homogeneous recurrences with constant coefficients (like <code>a<sub>n</sub> = c<sub>1</sub>a<sub>n−1</sub> + c<sub>2</sub>a<sub>n−2</sub></code>) directly using a <strong>characteristic equation</strong> <code>r<sup>2</sup> − c<sub>1</sub>r − c<sub>2</sub> = 0</code>. FPTU's MAD101 syllabus (FLM sylID 13144) explicitly omits Rosen 8.2, so you will NOT be asked to derive characteristic roots on the exam.</div>
<p>Still, it takes only 60 seconds to appreciate the magic! For Fibonacci <code>f<sub>n</sub> = f<sub>n−1</sub> + f<sub>n−2</sub></code>, guessing a geometric solution <code>f<sub>n</sub> = r<sup>n</sup></code> turns the recurrence into <code>r<sup>2</sup> − r − 1 = 0</code>, whose two roots are the golden ratio <code>φ = (1 + √5) / 2 ≈ 1.6180</code> and <code>ψ = (1 − √5) / 2 ≈ −0.6180</code>. Combining them to match <code>f<sub>0</sub> = 0, f<sub>1</sub> = 1</code> yields <strong>Binet's formula</strong>:</p>
<div class="formula"><span class="lbl">★ Beyond FLM (Rosen 8.2 Preview) — Binet's Closed Form for Fibonacci</span><code>f<sub>n</sub> = (1 / √5) · [ ((1 + √5) / 2)<sup>n</sup> − ((1 − √5) / 2)<sup>n</sup> ]</code><br><em>Remarkable fact:</em> Even though <code>√5</code> is irrational, every square root cancels out and gives an EXACT integer (verified in Part 4 of our Python script above)!</div>
<p>And what about recurrences that divide <code>n</code> instead of subtracting 1 — like <code>T(n) = 2T(n / 2) + n</code> for Merge Sort? Those ARE in FLM (Section 7.3 / Rosen 8.3) and are the star of <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-5-chia-de-tri">Lesson 6.5 (Divide-and-conquer recurrences and the Master Theorem)</a>!</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<p>Work out ALL four problems on paper FIRST, then run the Python script below to check every single number:</p>
<ol>
  <li><strong>Compound interest + annual top-up:</strong> You start with <code>P<sub>0</sub> = 20,000,000</code> VND at <code>5%</code> annual interest, and deposit an extra <code>2,000,000</code> VND at the end of every year: <code>P<sub>n</sub> = 1.05 · P<sub>n−1</sub> + 2,000,000</code>. Compute <code>P<sub>1</sub>, P<sub>2</sub>, P<sub>3</sub></code> by hand, then verify up to <code>P<sub>5</sub></code>.</li>
  <li><strong>Ternary strings without <code>00</code>:</strong> Using alphabet <code>{0, 1, 2}</code>, derive why the count <code>t<sub>n</sub></code> of length-<code>n</code> strings with no two consecutive <code>0</code>s satisfies <code>t<sub>n</sub> = 2t<sub>n−1</sub> + 2t<sub>n−2</sub></code> with <code>t<sub>1</sub> = 3, t<sub>2</sub> = 8</code>. Compute <code>t<sub>3</sub>, t<sub>4</sub>, t<sub>5</sub></code> by hand and verify against brute force.</li>
  <li><strong>Staircase with 1, 2, or 3 steps:</strong> Using <code>w<sub>n</sub> = w<sub>n−1</sub> + w<sub>n−2</sub> + w<sub>n−3</sub></code> with <code>w<sub>1</sub> = 1, w<sub>2</sub> = 2, w<sub>3</sub> = 4</code>, compute <code>w<sub>4</sub>, w<sub>5</sub>, w<sub>6</sub></code> by hand.</li>
  <li><strong>Backward unwinding + induction:</strong> Given <code>a<sub>0</sub> = 1</code> and <code>a<sub>n</sub> = 2a<sub>n−1</sub> + 3</code> for <code>n ≥ 1</code>, unwind to derive the closed form <code>a<sub>n</sub> = 2<sup>n+2</sup> − 3</code>, check <code>a<sub>0</sub>..a<sub>5</sub></code>, and write the full 3-part induction proof on paper.</li>
</ol>
<p><strong>Done when:</strong> Your handwritten numbers match every single output line below: <code>P<sub>3</sub> = 29,457,500.00</code> VND, <code>P<sub>5</sub> = 36,576,893.75</code> VND, <code>t<sub>5</sub> = 164</code>, <code>w<sub>6</sub> = 24</code>, and <code>a<sub>5</sub> = 125</code> with all Python assertions passing.</p>
</div>
<pre><code class="language-python"><span class="tok-comment"># Check all 4 Practice problems</span>
from itertools import product

print("=== Practice 1: Compound interest + annual deposit ===")
p = 20_000_000.0
for y in range(1, 6):
    p = 1.05 * p + 2_000_000
    print(f"P_{y} = {p:,.2f} VND")

print()
print("=== Practice 2: Ternary strings without '00' ===")
t = {1: 3, 2: 8}
for n in range(3, 6):
    t[n] = 2 * t[n - 1] + 2 * t[n - 2]
for n in range(1, 6):
    bf = sum(1 for s in product("012", repeat=n) if "00" not in "".join(s))
    assert t[n] == bf
    print(f"n = {n}: t_{n} = {t[n]:3d} | brute-force = {bf:3d}")

print()
print("=== Practice 3: Climbing n stairs (1, 2, or 3 steps) ===")
w = {1: 1, 2: 2, 3: 4}
for n in range(4, 7):
    w[n] = w[n - 1] + w[n - 2] + w[n - 3]
def count_123(target):
    if target == 0:
        return 1
    if target &lt; 0:
        return 0
    return count_123(target - 1) + count_123(target - 2) + count_123(target - 3)
for n in range(1, 7):
    bf = count_123(n)
    assert w[n] == bf
    print(f"n = {n}: w_{n} = {w[n]:2d} | brute-force = {bf:2d}")

print()
print("=== Practice 4: a_0 = 1, a_n = 2*a_{n-1} + 3 vs. 2^(n+2) - 3 ===")
a = 1
for n in range(0, 6):
    if n &gt; 0:
        a = 2 * a + 3
    closed = (2 ** (n + 2)) - 3
    assert a == closed
    print(f"n = {n}: a_{n} = {a:3d} | 2^{n+2} - 3 = {closed:3d} | match = {a == closed}")</code></pre>
<div class="out">=== Practice 1: Compound interest + annual deposit ===
P_1 = 23,000,000.00 VND
P_2 = 26,150,000.00 VND
P_3 = 29,457,500.00 VND
P_4 = 32,930,375.00 VND
P_5 = 36,576,893.75 VND

=== Practice 2: Ternary strings without '00' ===
n = 1: t_1 =   3 | brute-force =   3
n = 2: t_2 =   8 | brute-force =   8
n = 3: t_3 =  22 | brute-force =  22
n = 4: t_4 =  60 | brute-force =  60
n = 5: t_5 = 164 | brute-force = 164

=== Practice 3: Climbing n stairs (1, 2, or 3 steps) ===
n = 1: w_1 =  1 | brute-force =  1
n = 2: w_2 =  2 | brute-force =  2
n = 3: w_3 =  4 | brute-force =  4
n = 4: w_4 =  7 | brute-force =  7
n = 5: w_5 = 13 | brute-force = 13
n = 6: w_6 = 24 | brute-force = 24

=== Practice 4: a_0 = 1, a_n = 2*a_{n-1} + 3 vs. 2^(n+2) - 3 ===
n = 0: a_0 =   1 | 2^2 - 3 =   1 | match = True
n = 1: a_1 =   5 | 2^3 - 3 =   5 | match = True
n = 2: a_2 =  13 | 2^4 - 3 =  13 | match = True
n = 3: a_3 =  29 | 2^5 - 3 =  29 | match = True
n = 4: a_4 =  61 | 2^6 - 3 =  61 | match = True
n = 5: a_5 = 125 | 2^7 - 3 = 125 | match = True</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Recurrence relation</span><span class="v">An equation defining term <code>a<sub>n</sub></code> from one or more earlier terms <code>a<sub>0</sub>, …, a<sub>n−1</sub></code> for all <code>n ≥ n<sub>0</sub></code>.</span></div>
  <div class="kv"><span class="k">Initial conditions</span><span class="v">The fixed starting values (e.g., <code>a<sub>0</sub></code> or <code>a<sub>1</sub>, a<sub>2</sub></code>) required to lock a recurrence onto a single unique sequence.</span></div>
  <div class="kv"><span class="k">Solution of a recurrence</span><span class="v">A sequence (often given as a closed-form formula) whose terms satisfy both the recurrence equation and the initial conditions.</span></div>
  <div class="kv"><span class="k">Iterative approach</span><span class="v">Forward computation or backward substitution (unwinding) used to spot a closed-form pattern before proving it by induction.</span></div>
  <div class="kv"><span class="k">Tower of Hanoi</span><span class="v">Classic puzzle modeled by <code>H<sub>n</sub> = 2H<sub>n−1</sub> + 1</code>, <code>H<sub>1</sub> = 1</code>, with closed form <code>H<sub>n</sub> = 2<sup>n</sup> − 1</code>.</span></div>
  <div class="kv"><span class="k">Fibonacci sequence</span><span class="v"><code>f<sub>n</sub> = f<sub>n−1</sub> + f<sub>n−2</sub></code>; in Rosen, starts <code>f<sub>0</sub> = 0, f<sub>1</sub> = 1, f<sub>2</sub> = 1, …</code> (rabbits model starts <code>f<sub>1</sub> = 1, f<sub>2</sub> = 1</code>).</span></div>
  <div class="kv"><span class="k">Nonhomogeneous term</span><span class="v">An extra function of <code>n</code> added outside the previous terms (like <code>+ 1</code> in Hanoi or <code>+ 2<sup>n−2</sup></code> in exam questions).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>A <strong>recurrence relation + initial conditions</strong> uniquely defines a sequence; looking back <code>k</code> steps always requires <code>k</code> initial values.</li>
  <li>To model counting problems (no-<code>00</code> bit strings, climbing stairs, ternary strings), <strong>partition size <code>n</code> into disjoint, exhaustive cases by the LAST bit or LAST move</strong>.</li>
  <li>Memorize the logic (not just the symbols) of the five Rosen 8.1 models: compound interest <code>P<sub>n</sub> = (1 + r)P<sub>n−1</sub></code>, Tower of Hanoi <code>H<sub>n</sub> = 2H<sub>n−1</sub> + 1 = 2<sup>n</sup> − 1</code>, no-<code>00</code> bit strings (<code>a<sub>1</sub> = 2, a<sub>2</sub> = 3</code>), rabbits with <code>k</code> pairs/month (<code>r<sub>n</sub> = r<sub>n−1</sub> + k·r<sub>n−2</sub></code>), and climbing stairs (<code>s<sub>1</sub> = 1, s<sub>2</sub> = 2</code>).</li>
  <li><strong>Initial conditions shift the whole sequence:</strong> Fibonacci (<code>1, 1</code>), Stairs (<code>1, 2</code>), and No-<code>00</code> strings (<code>2, 3</code>) share <code>x<sub>n</sub> = x<sub>n−1</sub> + x<sub>n−2</sub></code> yet give <code>8, 13, 21</code> at <code>n = 6</code>.</li>
  <li>Backward substitution discovers a candidate closed form; <strong>Mathematical Induction</strong> proves it rigorously. Rosen 8.2 (characteristic equations) is NOT in FLM.</li>
  <li>In production code and interviews, converting overlapping recurrences into bottom-up loops drops runtime from exponential <code>O(2<sup>n</sup>)</code> to linear <code>O(n)</code>.</li>
</ul>

<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Free lecture notes and worked problems on recurrences, induction, and Tower of Hanoi.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/itertools.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Python Standard Library — itertools</span><span class="lc-sub">Official docs for itertools.product, used to brute-force verify bit-string and ternary-string recurrences.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101&amp;kind=PT" target="_blank" rel="noopener">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">MAD101 Exam Room — Practice PT2 &amp; FE Recurrence Questions</span><span class="lc-sub">Drill real timed Progress Test and Final Exam questions for MAD101.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAD101 · Chương 6 · Bài 6.4 · Rosen 8.1 · FLM 7.1 (Buổi 35–36, PT2 &amp; FE)</span>
<h2>Hệ thức truy hồi: biến bài toán đếm và tăng trưởng khó thành một dòng nối từ hôm qua sang hôm nay</h2>
<p class="lead">Các công thức đếm trực tiếp ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">Bài 6.2</a> và <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-3-hoan-vi-to-hop">Bài 6.3</a> nhanh chóng bó tay khi ràng buộc móc xích giữa các vị trí — như đếm chuỗi bit <em>không có hai số 0 liền nhau</em>, chuyển <em>64 đĩa</em> trong bài toán Tháp Hà Nội, hay đếm đàn thỏ bắt đầu sinh sản sau 2 tháng. Thay vì cố đếm cỡ <code>n</code> trong một phát, <strong>hệ thức truy hồi (recurrence relation)</strong> đặt một câu hỏi cực kỳ nhẹ nhàng: <em>"Nếu ta đã biết đáp số cho cỡ nhỏ hơn <code>n − 1</code> và <code>n − 2</code>, thì làm sao dựng ra cỡ <code>n</code>?"</em> Bám sát <strong>Kenneth Rosen mục 8.1</strong> (<em>Applications of Recurrence Relations</em> — ứng với <strong>FLM mục 7.1, Buổi 35–36, CLO6</strong>, thi trong <strong>Progress Test 2</strong> và <strong>Final Exam</strong>), bài này mở rộng sâu hơn nhiều so với phần lướt qua ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-6-1-dem-to-hop">Bài 6.1</a>: năm mô hình kinh điển, cách lặp tay kết hợp chứng minh quy nạp, bẫy đề thi và Python vét cạn kiểm chứng từng con số.</p>

<div class="callout warn"><strong>Bản đồ giáo trình &amp; phạm vi thi (FLM sylID 13144 ↔ Kenneth Rosen):</strong> Phần này ứng với <strong>FLM mục 7.1 (Recurrence Relations) = Rosen mục 8.1 (Buổi 35–36, CLO6)</strong> và thuộc phạm vi <strong>Progress Test 2 (Buổi 38)</strong> cùng <strong>Final Exam</strong> — KHÔNG nằm trong PT1 (PT1 chỉ thi đếm cơ bản FLM 5.1). Hai điểm quan trọng theo syllabus FPTU FLM: (1) <strong>Rosen mục 8.2</strong> (giải hệ thức truy hồi tuyến tính bằng phương trình đặc trưng — <em>characteristic equation</em>) <strong>KHÔNG có trong FLM</strong> — bài chỉ nhắc ngắn ở mục <em>★ Nâng cao</em> để bạn hiểu công thức Binet chứ không học tủ sai trọng tâm; (2) phần <strong>Quy hoạch động (Dynamic Programming)</strong> cuối Rosen 8.1 cũng được FLM bỏ qua, nhưng lại là cầu nối trực tiếp tới phỏng vấn thuật toán. Truy hồi chia để trị (<strong>FLM 7.3 / Rosen 8.3</strong>) học ngay bài tiếp theo ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-5-chia-de-tri">Bài 6.5</a>.</div>

<h3>1. Hệ thức truy hồi là gì — và vì sao điều kiện đầu quyết định tất cả</h3>
<p>Ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-4-dinh-nghia-de-quy">Bài 5.4 (Định nghĩa đệ quy, Rosen 5.3)</a>, bạn đã thấy cách định nghĩa một hàm từ các đầu vào nhỏ hơn. Sang Chương 6, ta đổi góc nhìn từ <em>định nghĩa đối tượng</em> sang <em>mô hình hoá bài toán đếm và tăng trưởng</em>. Hãy liên tưởng sổ tiết kiệm sinh viên FPTU của bạn: bạn không cần nghĩ ngay ra công thức đóng cho tháng thứ 12 — bạn chỉ cần biết <strong>số tiền hôm nay = số tiền hôm qua + tiền lãi</strong>, kèm thêm <strong>ngày 0 bạn bỏ vào bao nhiêu tiền</strong>. Đúng cặp đôi đó — một <em>quy tắc bước chuyển</em> cộng một <em>mốc khởi đầu</em> — chính là toàn bộ cấu trúc của mô hình truy hồi.</p>

<div class="formula"><span class="lbl">Hệ thức truy hồi, Nghiệm &amp; Điều kiện đầu (Rosen 8.1 / bản 6 mục 7.1)</span>Một <strong>hệ thức truy hồi (recurrence relation)</strong> cho dãy <code>{a<sub>n</sub>}</code> là một phương trình biểu diễn <code>a<sub>n</sub></code> theo một hoặc nhiều số hạng đứng trước <code>a<sub>0</sub>, a<sub>1</sub>, …, a<sub>n−1</sub></code> với mọi số nguyên <code>n ≥ n<sub>0</sub></code> (<code>n<sub>0</sub></code> là số nguyên không âm).<br><strong>Nghiệm (solution):</strong> Dãy <code>{a<sub>n</sub>}</code> là <em>nghiệm</em> của hệ thức truy hồi nếu mọi số hạng của nó thoả phương trình với mọi <code>n ≥ n<sub>0</sub></code>.<br><strong>Điều kiện đầu (initial conditions):</strong> Giá trị cụ thể của các số hạng đứng trước <code>n<sub>0</sub></code> (như <code>a<sub>0</sub></code>, hoặc <code>a<sub>0</sub>, a<sub>1</sub></code>) dùng để chốt DUY NHẤT một dãy trong vô số nghiệm.</div>

<div class="kv-grid">
  <div class="kv"><span class="k"><code>{a<sub>n</sub>}</code> (dãy số)</span><span class="v">Đọc thành lời: <em>"dãy a-n"</em> — danh sách số có thứ tự đánh chỉ số theo số nguyên <code>n = 0, 1, 2, …</code> (hoặc <code>n = 1, 2, 3, …</code>).</span></div>
  <div class="kv"><span class="k"><code>a<sub>n−1</sub>, a<sub>n−2</sub></code> (số hạng trước)</span><span class="v">Đọc thành lời: <em>"a của n trừ 1"</em> và <em>"a của n trừ 2"</em> — hai số hạng đứng liền trước <code>a<sub>n</sub></code> một bước và hai bước.</span></div>
  <div class="kv"><span class="k"><code>n<sub>0</sub></code> (ngưỡng bắt đầu)</span><span class="v">Chỉ số nhỏ nhất mà phương trình truy hồi bắt đầu có hiệu lực (vd <code>n ≥ 2</code> khi công thức lùi về <code>a<sub>n−2</sub></code> và dãy khởi đầu từ <code>a<sub>0</sub></code>).</span></div>
  <div class="kv"><span class="k">Bậc của truy hồi (order)</span><span class="v">Số bước lùi tối đa: lùi về <code>a<sub>n−1</sub></code> cần <strong>1</strong> điều kiện đầu; lùi về <code>a<sub>n−2</sub></code> cần <strong>2</strong> điều kiện đầu; lùi về <code>a<sub>n−k</sub></code> cần đúng <strong><code>k</code></strong> điều kiện đầu.</span></div>
  <div class="kv"><span class="k">Công thức đóng (closed form)</span><span class="v">Công thức tính thẳng <code>a<sub>n</sub></code> chỉ theo <code>n</code> (như <code>H<sub>n</sub> = 2<sup>n</sup> − 1</code>), nhảy thẳng tới <code>n = 100</code> mà không phải tính lần lượt <code>a<sub>1</sub>, …, a<sub>99</sub></code>.</span></div>
</div>

<p><strong>Kiểm tra một dãy có phải là nghiệm hay không (ví dụ khởi động theo Rosen):</strong> Giả sử đề cho hệ thức <code>a<sub>n</sub> = 2a<sub>n−1</sub> − a<sub>n−2</sub></code> (với <code>n ≥ 2</code>) và hỏi các dãy <code>a<sub>n</sub> = 3n</code>, <code>a<sub>n</sub> = 2<sup>n</sup></code>, <code>a<sub>n</sub> = 5</code> cái nào là nghiệm. Chỉ việc thay từng ứng viên vào vế phải (RHS) xem có khớp vế trái (LHS) không:</p>
<ul>
  <li>Thử <code>a<sub>n</sub> = 3n</code>: vế phải = <code>2(3(n − 1)) − 3(n − 2) = 6n − 6 − 3n + 6 = 3n = a<sub>n</sub></code> ⇒ <strong>CÓ, là nghiệm!</strong></li>
  <li>Thử <code>a<sub>n</sub> = 5</code> (dãy hằng): vế phải = <code>2(5) − 5 = 5 = a<sub>n</sub></code> ⇒ <strong>CÓ, cũng là nghiệm!</strong></li>
  <li>Thử <code>a<sub>n</sub> = 2<sup>n</sup></code>: thay ngay <code>n = 2</code>: vế trái = <code>2<sup>2</sup> = 4</code>, còn vế phải = <code>2(2<sup>1</sup>) − 2<sup>0</sup> = 4 − 1 = 3 ≠ 4</code> ⇒ <strong>KHÔNG!</strong> Chỉ cần một phản ví dụ là loại ngay!</li>
</ul>
<p><strong>"Nếu… thì sao?" — Vì sao KHÔNG ĐƯỢC quên điều kiện đầu:</strong> Thấy không, CẢ <code>a<sub>n</sub> = 3n</code> lẫn <code>a<sub>n</sub> = 5</code> (thật ra mọi hàm bậc nhất <code>c·n + d</code>!) đều thoả <code>a<sub>n</sub> = 2a<sub>n−1</sub> − a<sub>n−2</sub></code>. Chỉ khi bạn khoá thêm điều kiện đầu — ví dụ <code>a<sub>0</sub> = 0, a<sub>1</sub> = 3</code> — dãy mới bị chốt duy nhất về <code>a<sub>n</sub> = 3n</code>. Đổi điều kiện đầu thành <code>a<sub>0</sub> = 5, a<sub>1</sub> = 5</code> thì chính phương trình đó lại sinh ra dãy <code>5, 5, 5, 5, …</code>!</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Đặt tên <code>a<sub>n</sub></code></span><span class="lz-v">Viết đúng MỘT câu rõ ràng <code>a<sub>n</sub></code> đếm hay đo cái gì (vd <em>"số chuỗi bit hợp lệ độ dài <code>n</code>"</em> hoặc <em>"số tiền sau <code>n</code> năm"</em>).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Quy tắc chuyển</span><span class="lz-v">Chia bài toán cỡ <code>n</code> thành các trường hợp <strong>rời nhau và phủ kín</strong> (thường theo bit CUỐI, bước CUỐI hoặc tháng CUỐI) để quy gọn về <code>a<sub>n−1</sub>, a<sub>n−2</sub>, …</code></span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Điều kiện đầu</span><span class="lz-v">Tự liệt kê tay cho các cỡ nhỏ nhất (<code>a<sub>0</sub></code> hoặc <code>a<sub>1</sub>, a<sub>2</sub>, …</code>) — công thức lùi <code>k</code> bước thì PHẢI có <code>k</code> mốc đầu.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Kiểm &amp; Giải</span><span class="lz-v">Tính thử <code>a<sub>3</sub>, a<sub>4</sub>, a<sub>5</sub></code> rồi đối chiếu bằng tay/Python vét cạn. Nếu cần công thức đóng, lặp ngược để đoán rồi chứng minh bằng quy nạp.</span></div>
</div>

<h3>2. Năm mô hình kinh điển BẮT BUỘC nắm chắc (Rosen 8.1)</h3>
<p>Hầu như mọi câu lập truy hồi trong Rosen 8.1, bài tập Assignment, Progress Test 2 và Final Exam đều là một trong năm mô hình dưới đây hoặc biến tấu nhẹ từ chúng. Đừng học vẹt năm công thức rời rạc — hãy thấy cùng một lối tư duy dựng nên cả năm.</p>

<h4>Mô hình A — Lãi kép (Compound interest — Rosen 8.1 / bản 6 mục 7.1)</h4>
<p><strong>Liên tưởng đời thường:</strong> Bạn gửi <code>P<sub>0</sub></code> VND vào ngân hàng với lãi suất năm <code>r</code> (viết dạng thập phân, vd <code>6% = 0.06</code>), nhập gốc mỗi năm một lần. Gọi <code>P<sub>n</sub></code> là số dư sau <code>n</code> năm. Sang năm thứ <code>n</code>, tài khoản giữ nguyên số dư năm trước <code>P<sub>n−1</sub></code> CỘNG thêm tiền lãi <code>r · P<sub>n−1</sub></code> sinh ra trên số đó:</p>
<p><code>P<sub>n</sub> = P<sub>n−1</sub> + r · P<sub>n−1</sub> = (1 + r) · P<sub>n−1</sub></code>.</p>
<div class="formula"><span class="lbl">Mô hình A — Lãi kép (Rosen 8.1 / bản 6 mục 7.1)</span><strong>Hệ thức truy hồi:</strong> &nbsp; <code>P<sub>n</sub> = (1 + r) · P<sub>n−1</sub></code> &nbsp; (với <code>n ≥ 1</code>)<br><strong>Điều kiện đầu:</strong> &nbsp; <code>P<sub>0</sub> =</code> số tiền gửi ban đầu<br><strong>Công thức đóng (nhờ lặp tay):</strong> &nbsp; <strong><code>P<sub>n</sub> = P<sub>0</sub> · (1 + r)<sup>n</sup></code></strong><br><em>Điều kiện áp dụng:</em> Lãi suất <code>r</code> cố định mỗi kỳ và không nạp/rút thêm tiền giữa chừng.</div>
<p><strong>"Nếu… thì sao?" — Hai biến thể sát đời thật:</strong> (1) Nếu cuối mỗi năm bạn còn gửi thêm một khoản cố định <code>D</code> (tích góp mua laptop ở FPTU)? Khi đó <code>P<sub>n</sub> = (1 + r) · P<sub>n−1</sub> + D</code> — số hạng <code>+ D</code> biến nó thành truy hồi <em>không thuần nhất (nonhomogeneous)</em>! (2) Nếu lãi nhập gốc <em>hằng tháng</em> với lãi suất năm <code>r</code>? Mỗi tháng nhân thêm <code>(1 + r / 12)</code>, nên sau <code>m</code> tháng <code>P<sub>m</sub> = (1 + r / 12) · P<sub>m−1</sub></code>.</p>

<h4>Mô hình B — Tháp Hà Nội (Tower of Hanoi — Rosen 8.1 / FLM 7.1)</h4>
<p><strong>Bài toán:</strong> Có <code>3</code> cọc (Cọc 1, Cọc 2, Cọc 3) và <code>n</code> đĩa đường kính đôi một khác nhau xếp trên Cọc 1, đĩa to ở dưới, đĩa nhỏ ở trên. Mục tiêu: chuyển cả chồng sang Cọc 3, mỗi nước chỉ di chuyển <strong>một đĩa</strong> và <strong>không bao giờ đặt đĩa to lên trên đĩa nhỏ</strong>. Gọi <code>H<sub>n</sub></code> là số bước ít nhất cần dùng cho <code>n</code> đĩa.</p>
<p><strong>Trực giác — vì sao BẮT BUỘC phải là <code>H<sub>n</sub> = 2H<sub>n−1</sub> + 1</code>:</strong> Bạn KHÔNG THỂ nhúc nhích cái đĩa to nhất (đĩa thứ <code>n</code> ở dưới đáy) chừng nào toàn bộ <code>n − 1</code> đĩa nhỏ hơn phía trên chưa được dọn khỏi Cọc 1 VÀ gom gọn sang cùng một cọc phụ (Cọc 2) để Cọc 3 trống hoàn toàn cho đĩa thứ <code>n</code>! Điều đó ép ta phải đi đúng 3 chặng không tránh khỏi:</p>
<ol>
  <li>Chuyển <code>n − 1</code> đĩa trên cùng từ Cọc 1 → Cọc 2 (dùng Cọc 3 làm cọc trung gian): tốn tối thiểu <code>H<sub>n−1</sub></code> bước.</li>
  <li>Chuyển đĩa to nhất số <code>n</code> từ Cọc 1 → Cọc 3: tốn đúng <code>1</code> bước.</li>
  <li>Chuyển <code>n − 1</code> đĩa từ Cọc 2 → Cọc 3 (dùng Cọc 1 làm cọc trung gian): tốn tối thiểu <code>H<sub>n−1</sub></code> bước.</li>
</ol>
<p>Cộng cả ba chặng: <code>H<sub>n</sub> = H<sub>n−1</sub> + 1 + H<sub>n−1</sub> = 2H<sub>n−1</sub> + 1</code>! Và với <code>1</code> đĩa, chỉ việc nhấc thẳng sang Cọc 3: <code>H<sub>1</sub> = 1</code>.</p>
<div class="formula"><span class="lbl">Mô hình B — Tháp Hà Nội (Rosen 8.1 / FLM 7.1)</span><strong>Hệ thức truy hồi:</strong> &nbsp; <strong><code>H<sub>n</sub> = 2H<sub>n−1</sub> + 1</code></strong> &nbsp; (với <code>n ≥ 2</code>)<br><strong>Điều kiện đầu:</strong> &nbsp; <strong><code>H<sub>1</sub> = 1</code></strong> &nbsp; (tương đương <code>H<sub>0</sub> = 0</code> cho <code>n ≥ 1</code>)<br><strong>Công thức đóng:</strong> &nbsp; <strong><code>H<sub>n</sub> = 2<sup>n</sup> − 1</code></strong><br><em>Vài giá trị đầu:</em> &nbsp; <code>H<sub>1</sub> = 1, H<sub>2</sub> = 3, H<sub>3</sub> = 7, H<sub>4</sub> = 15, H<sub>5</sub> = 31, …, H<sub>10</sub> = 1,023</code></div>
<p><strong>Kiểm chứng độ lớn (truyền thuyết 64 đĩa trong Rosen 8.1):</strong> Ngay cả khi một cỗ máy chuyển 1 đĩa mỗi giây không nghỉ, <code>H<sub>64</sub> = 2<sup>64</sup> − 1 = 18,446,744,073,709,551,615</code> giây — xấp xỉ <strong>584.5 tỷ năm</strong> (kiểm thật trong Python Ví dụ 1 bên dưới!). Cứ thêm MỘT đĩa là công việc tăng hơn <em>gấp đôi</em>.</p>

<h4>Mô hình C — Chuỗi bit độ dài <code>n</code> KHÔNG có hai số <code>0</code> liền nhau (Rosen 8.1 / FLM 7.1)</h4>
<p><strong>Vì sao đếm trực tiếp rất rối:</strong> Đếm mọi chuỗi bit độ dài <code>n</code> rất dễ (<code>2<sup>n</sup></code>), và đếm chuỗi có <em>đúng <code>k</code> số 0</em> là <code>C(n, k)</code> (<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-3-hoan-vi-to-hop">Bài 6.3</a>). Nhưng cấm cặp <code>00</code> xuất hiện ở bất kỳ đâu trong chuỗi lại gây chồng chéo dày đặc nếu cố trừ trực tiếp. Hệ thức truy hồi xử gọn trong HAI dòng bằng cách chỉ nhìn vào <strong>đuôi bên phải</strong> của chuỗi hợp lệ!</p>
<p>Gọi <code>a<sub>n</sub></code> là số chuỗi bit độ dài <code>n</code> KHÔNG chứa <code>00</code>. Xét một chuỗi hợp lệ bất kỳ độ dài <code>n ≥ 3</code> và nhìn bit cuối cùng của nó:</p>
<ul>
  <li><strong>Trường hợp 1 — kết thúc bằng <code>1</code> (dạng <code>[chuỗi hợp lệ dài n − 1] + 1</code>):</strong> Nối thêm <code>1</code> vào cuối KHÔNG BAO GIỜ tạo ra <code>00</code>! Vì vậy <code>n − 1</code> bit đầu là bất kỳ chuỗi hợp lệ nào độ dài <code>n − 1</code> ⇒ có đúng <strong><code>a<sub>n−1</sub></code></strong> chuỗi.</li>
  <li><strong>Trường hợp 2 — kết thúc bằng <code>0</code> (dạng <code>[chuỗi hợp lệ dài n − 2] + 10</code>):</strong> Vì cấm <code>00</code>, bit đứng sát trước số <code>0</code> cuối BẮT BUỘC phải là <code>1</code>! Do đó chuỗi PHẢI có đuôi <code>10</code>, còn <code>n − 2</code> bit đầu là bất kỳ chuỗi hợp lệ nào độ dài <code>n − 2</code> (gắn đuôi <code>10</code> vào sau không bao giờ sinh <code>00</code> vì khối mới mở đầu bằng <code>1</code>!) ⇒ có đúng <strong><code>a<sub>n−2</sub></code></strong> chuỗi.</li>
</ul>
<p>Hai trường hợp này <strong>rời nhau</strong> (không chuỗi nào vừa kết thúc bằng <code>1</code> vừa kết thúc bằng <code>0</code>) và <strong>phủ kín</strong> (mọi chuỗi bit chỉ có thể kết thúc bằng <code>1</code> hoặc <code>0</code>). Theo Quy tắc cộng (<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">Bài 6.2</a>): <strong><code>a<sub>n</sub> = a<sub>n−1</sub> + a<sub>n−2</sub></code></strong>!</p>
<p><strong>Điều kiện đầu (tự liệt kê tay — TUYỆT ĐỐI không đoán!):</strong></p>
<ul>
  <li><code>n = 1</code>: <code>0</code> và <code>1</code> đều hợp lệ ⇒ <strong><code>a<sub>1</sub> = 2</code></strong>.</li>
  <li><code>n = 2</code>: <code>01, 10, 11</code> hợp lệ (chỉ loại <code>00</code>) ⇒ <strong><code>a<sub>2</sub> = 3</code></strong>.</li>
</ul>
<div class="formula"><span class="lbl">Mô hình C — Chuỗi bit không có hai số 0 liền nhau (Rosen 8.1 / FLM 7.1)</span><strong>Hệ thức truy hồi:</strong> &nbsp; <strong><code>a<sub>n</sub> = a<sub>n−1</sub> + a<sub>n−2</sub></code></strong> &nbsp; (với <code>n ≥ 3</code>)<br><strong>Điều kiện đầu:</strong> &nbsp; <strong><code>a<sub>1</sub> = 2</code></strong>, &nbsp; <strong><code>a<sub>2</sub> = 3</code></strong> &nbsp; (có thể kèm <code>a<sub>0</sub> = 1</code> cho chuỗi rỗng <code>λ</code>)<br><strong>Phần bù (CÓ CHỨA <code>00</code>):</strong> &nbsp; <code>b<sub>n</sub> = 2<sup>n</sup> − a<sub>n</sub></code><br><em>Vài giá trị đầu của <code>a<sub>n</sub></code>:</em> &nbsp; <code>2, 3, 5, 8, 13, 21, 34, 55, …</code> &nbsp; (lưu ý: <code>a<sub>n</sub> = f<sub>n+2</sub></code>!)</div>
<p><strong>"Nếu… thì sao?" — Hai biến thể rất hay ra bài tập / đề thi:</strong></p>
<ul>
  <li><strong>Không có BA số <code>0</code> liền nhau (<code>000</code>):</strong> Chuỗi hợp lệ dài <code>n ≥ 4</code> chỉ có thể kết thúc bằng <code>1</code> (<code>a<sub>n−1</sub></code>), <code>10</code> (<code>a<sub>n−2</sub></code>), hoặc <code>100</code> (<code>a<sub>n−3</sub></code>) ⇒ <code>a<sub>n</sub> = a<sub>n−1</sub> + a<sub>n−2</sub> + a<sub>n−3</sub></code> với <code>a<sub>1</sub> = 2, a<sub>2</sub> = 4, a<sub>3</sub> = 7</code> (trong 8 chuỗi dài 3 chỉ loại <code>000</code>)!</li>
  <li><strong>Chuỗi tam phân (ternary string, bảng chữ cái <code>{0, 1, 2}</code>) không có <code>00</code>:</strong> Đuôi là <code>1</code> hoặc <code>2</code> (2 cách × <code>t<sub>n−1</sub></code>) HOẶC đuôi là <code>10</code> hoặc <code>20</code> (2 cách × <code>t<sub>n−2</sub></code>) ⇒ <code>t<sub>n</sub> = 2t<sub>n−1</sub> + 2t<sub>n−2</sub></code> với <code>t<sub>1</sub> = 3, t<sub>2</sub> = 8</code>! (Bạn sẽ thực hành ngay ở mục 🧪!)</li>
</ul>

<h4>Mô hình D — Bài toán thỏ Fibonacci (Rosen 8.1 / FLM 7.1) &amp; biến thể đổi số cặp sinh trong đề FE</h4>
<p><strong>Bài toán gốc (Rosen 8.1):</strong> Thả một cặp thỏ non (1 đực, 1 cái) lên đảo. Một cặp thỏ chưa sinh sản cho đến khi đủ <strong>2 tháng tuổi</strong>. Sau khi đủ 2 tháng tuổi, mỗi tháng mỗi cặp sinh ra <strong>1 cặp thỏ con</strong> (và thỏ không chết). Gọi <code>f<sub>n</sub></code> là tổng số cặp thỏ trên đảo sau <code>n</code> tháng.</p>
<p><strong>Trực giác — đếm số cặp sống sót + số cặp mới sinh ở tháng <code>n</code>:</strong></p>
<ul>
  <li><strong>Tháng 1:</strong> <code>f<sub>1</sub> = 1</code> (1 cặp mới thả; chưa đủ tuổi sinh).</li>
  <li><strong>Tháng 2:</strong> <code>f<sub>2</sub> = 1</code> (vẫn đúng 1 cặp đó — cuối tháng 2 cặp này vừa chạm mốc 2 tháng tuổi, nên lứa con đầu tiên sẽ ra đời vào cuối tháng 3).</li>
  <li><strong>Tháng <code>n ≥ 3</code>:</strong> Mọi cặp thỏ sống ở tháng trước (<code>f<sub>n−1</sub></code>) ĐỀU vẫn còn sống ở tháng này. Có bao nhiêu cặp đủ tuổi (≥ 2 tháng tuổi) để đẻ lứa mới trong tháng <code>n</code>? <em>Chính xác là những cặp ĐÃ có mặt từ 2 tháng trước — tức <code>f<sub>n−2</sub></code> cặp!</em> Vì mỗi cặp trưởng thành sinh <code>1</code> cặp con, tổng số cặp = <code>f<sub>n−1</sub> + f<sub>n−2</sub></code>!</li>
</ul>
<div class="formula"><span class="lbl">Mô hình D — Thỏ Fibonacci &amp; Biến thể k cặp/tháng trong đề FE (Rosen 8.1 / FLM 7.1)</span><strong>Fibonacci gốc (đủ 2 tháng tuổi, mỗi tháng sinh 1 cặp con):</strong><br><code>f<sub>1</sub> = 1, &nbsp; f<sub>2</sub> = 1, &nbsp; f<sub>n</sub> = f<sub>n−1</sub> + f<sub>n−2</sub></code> &nbsp; (với <code>n ≥ 3</code>) &nbsp; ⇒ &nbsp; <code>1, 1, 2, 3, 5, 8, 13, 21, 34, …</code><br><br><strong>Biến thể đề thi (đủ 2 tháng tuổi, mỗi tháng sinh <code>k</code> cặp con):</strong><br><strong><code>r<sub>1</sub> = 1, &nbsp; r<sub>2</sub> = 1, &nbsp; r<sub>n</sub> = r<sub>n−1</sub> + k · r<sub>n−2</sub></code></strong> &nbsp; (với <code>n ≥ 3</code>)<br><em>Vì sao:</em> <code>r<sub>n−1</sub></code> cặp còn sống từ tháng <code>n − 1</code> CỘNG thêm <code>k</code> cặp con mới từ mỗi cặp trong số <code>r<sub>n−2</sub></code> cặp đã đủ ≥ 2 tháng tuổi!</div>
<p><strong>Cảnh báo đi thi:</strong> Đề thi FE MAD101 thật rất thích lấy đúng bài thỏ của Rosen rồi sửa ĐÚNG MỘT CON SỐ — ví dụ đổi thành <em>"produce 2 pairs each month"</em> hoặc <em>"produce 3 pairs each month"</em>! Đừng bao giờ đọc thấy chữ "rabbits" là khoanh ngay dãy Fibonacci gốc! Hãy viết <code>r<sub>1</sub> = 1, r<sub>2</sub> = 1</code>, lập bảng áp <code>r<sub>n</sub> = r<sub>n−1</sub> + k · r<sub>n−2</sub></code> từng tháng và nhìn kỹ đề hỏi tháng thứ mấy.</p>

<h4>Mô hình E — Số cách leo cầu thang (mỗi bước 1 hoặc 2 bậc)</h4>
<p><strong>Liên tưởng đời thường:</strong> Bạn leo cầu thang ký túc xá FPTU gồm <code>n</code> bậc. Mỗi bước bạn được bước lên <strong>1 bậc</strong> hoặc <strong>2 bậc</strong>. Thứ tự bước có quan trọng: bước <code>(1, 2)</code> khác với bước <code>(2, 1)</code>. Gọi <code>s<sub>n</sub></code> là số cách leo lên tới đúng bậc thứ <code>n</code>.</p>
<p><strong>Trực giác — chia trường hợp theo BƯỚC CUỐI CÙNG:</strong> Để đặt chân lên bậc thứ <code>n ≥ 3</code>, bước cuối cùng của bạn CHỈ có thể là:</p>
<ul>
  <li>Bước <strong>1 bậc</strong> từ bậc <code>n − 1</code> ⇒ có <code>s<sub>n−1</sub></code> cách để trước đó đi tới bậc <code>n − 1</code>, HOẶC</li>
  <li>Bước <strong>2 bậc</strong> từ bậc <code>n − 2</code> ⇒ có <code>s<sub>n−2</sub></code> cách để trước đó đi tới bậc <code>n − 2</code>.</li>
</ul>
<p>Hai nhóm cách đi này hoàn toàn rời nhau và phủ hết mọi hành trình hợp lệ ⇒ <strong><code>s<sub>n</sub> = s<sub>n−1</sub> + s<sub>n−2</sub></code></strong>! Tự liệt kê điều kiện đầu: <code>s<sub>1</sub> = 1</code> (chỉ có <code>(1)</code>) và <code>s<sub>2</sub> = 2</code> (gồm <code>(1, 1)</code> hoặc <code>(2)</code>).</p>
<div class="formula"><span class="lbl">Mô hình E — Leo cầu thang (1 hoặc 2 bậc) &amp; Mở rộng 1/2/3 bậc</span><strong>Bước 1 hoặc 2 bậc:</strong> &nbsp; <strong><code>s<sub>n</sub> = s<sub>n−1</sub> + s<sub>n−2</sub></code></strong> &nbsp; (<code>n ≥ 3</code>), &nbsp; <code>s<sub>1</sub> = 1, s<sub>2</sub> = 2</code> &nbsp; (có thể kèm <code>s<sub>0</sub> = 1</code>)<br><em>Vài giá trị đầu:</em> &nbsp; <code>1, 2, 3, 5, 8, 13, 21, 34, …</code> &nbsp; (lưu ý: <code>s<sub>n</sub> = f<sub>n+1</sub></code>!)<br><strong>Bước 1, 2 hoặc 3 bậc:</strong> &nbsp; <code>w<sub>n</sub> = w<sub>n−1</sub> + w<sub>n−2</sub> + w<sub>n−3</sub></code> &nbsp; (<code>n ≥ 4</code>), &nbsp; <code>w<sub>1</sub> = 1, w<sub>2</sub> = 2, w<sub>3</sub> = 4</code></div>
<p><em>Anh em sinh đôi trong giáo trình (bài toán máy bán hàng Rosen 8.1):</em> Bài toán bỏ <code>n</code> đô-la vào máy bán hàng tự động bằng các tờ 1 đô và 2 đô (có tính thứ tự bỏ) cho RA Y HỆT hệ thức <code>s<sub>n</sub> = s<sub>n−1</sub> + s<sub>n−2</sub></code> với <code>s<sub>1</sub> = 1, s<sub>2</sub> = 2</code>! Khi đã nắm chiêu <em>"tách theo lựa chọn cuối cùng"</em>, hàng chục đề bài kể chuyện khác nhau đều thu về cùng một khung hai dòng.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Lãi kép</div><div class="lz-nsub"><code>P<sub>n</sub> = (1 + r)P<sub>n−1</sub></code>, mốc <code>P<sub>0</sub></code> ⇒ công thức đóng <code>P<sub>0</sub>(1 + r)<sup>n</sup></code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tháp Hà Nội</div><div class="lz-nsub"><code>H<sub>n</sub> = 2H<sub>n−1</sub> + 1</code>, mốc <code>H<sub>1</sub> = 1</code> ⇒ công thức đóng <code>2<sup>n</sup> − 1</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chuỗi bit không có <code>00</code></div><div class="lz-nsub"><code>a<sub>n</sub> = a<sub>n−1</sub> + a<sub>n−2</sub></code>, mốc <code>a<sub>1</sub> = 2, a<sub>2</sub> = 3</code> (bằng <code>f<sub>n+2</sub></code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Thỏ Fibonacci (<code>k</code> cặp)</div><div class="lz-nsub"><code>r<sub>n</sub> = r<sub>n−1</sub> + k·r<sub>n−2</sub></code>, mốc <code>r<sub>1</sub> = 1, r<sub>2</sub> = 1</code> (gốc: <code>k = 1</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Leo cầu thang (1 hoặc 2 bậc)</div><div class="lz-nsub"><code>s<sub>n</sub> = s<sub>n−1</sub> + s<sub>n−2</sub></code>, mốc <code>s<sub>1</sub> = 1, s<sub>2</sub> = 2</code> (bằng <code>f<sub>n+1</sub></code>).</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Ba mô hình dùng CHUNG Y HỆT phương trình <code>x<sub>n</sub> = x<sub>n−1</sub> + x<sub>n−2</sub></code> nhưng cho BA ĐÁP SỐ KHÁC NHAU tại <code>n = 6</code>!</strong><br>
• Thỏ Fibonacci gốc (<code>f<sub>1</sub> = 1, f<sub>2</sub> = 1</code>): <code>f<sub>6</sub> = 8</code>.<br>
• Leo cầu thang (<code>s<sub>1</sub> = 1, s<sub>2</sub> = 2</code>): <code>s<sub>6</sub> = 13</code>.<br>
• Chuỗi bit không có <code>00</code> (<code>a<sub>1</sub> = 2, a<sub>2</sub> = 3</code>): <code>a<sub>6</sub> = 21</code>.<br>
Nếu chỉ nhớ lơ mơ "bài này ra Fibonacci!" mà không tự đếm tay điều kiện đầu <code>x<sub>1</sub>, x<sub>2</sub></code>, bạn CHẮC CHẮN dính lỗi lệch 1 hoặc 2 chỉ số ngay trong phòng thi! <strong>Luôn tự liệt kê tay <code>n = 1</code> và <code>n = 2</code> trước khi cộng tiếp.</strong></p></div>

<h3>3. Giải tay: lặp để đoán công thức — rồi chứng minh bằng quy nạp</h3>
<p>Trong FLM 7.1 (Rosen 8.1), ta KHÔNG dùng phương trình đặc trưng của Rosen 8.2. Thay vào đó, khi cần tìm <strong>công thức đóng</strong> từ một truy hồi bậc 1 như <code>H<sub>n</sub> = 2H<sub>n−1</sub> + 1</code> hay <code>a<sub>n</sub> = 3a<sub>n−1</sub> + 4</code>, ta dùng quy trình hai giai đoạn cực kỳ chắc chắn: <strong>Lặp tay (iterative substitution)</strong> để tìm ra ứng viên công thức, sau đó dùng <strong>Quy nạp toán học (Mathematical Induction)</strong> (<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-2-quy-nap">Bài 5.2</a>) để CHỨNG MINH công thức đó đúng với mọi <code>n</code>!</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Lặp xuôi lấy cảm giác</span><span class="lz-d">Tính 4–5 số hạng đầu (<code>n = 1, 2, 3, 4, 5</code>) để có con số cụ thể và nhìn xem dãy đang lớn cỡ nào.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Lặp ngược (bung truy hồi)</span><span class="lz-d">Thay ngược liên tiếp chính hệ thức vào vế phải (<code>H<sub>n</sub> → H<sub>n−1</sub> → H<sub>n−2</sub> → … → H<sub>1</sub></code>) tới khi hiện ra tổng cấp số nhân hoặc cấp số cộng.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Thu gọn tổng đóng</span><span class="lz-d">Dùng công thức tổng từ <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-6-day-va-tong">Bài 2.6</a> — đặc biệt <code>1 + r + r<sup>2</sup> + … + r<sup>k−1</sup> = (r<sup>k</sup> − 1) / (r − 1)</code> với <code>r ≠ 1</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chứng minh quy nạp</span><span class="lz-d">Viết đủ Bước cơ sở + Giả thiết quy nạp + Bước quy nạp (<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-2-quy-nap">Bài 5.2</a>) — bung dấu <code>…</code> chỉ là đoán, quy nạp mới là chứng minh!</span></div>
</div>

<h4>Trình diễn trọn vẹn: bung ngược và chứng minh Tháp Hà Nội <code>H<sub>n</sub> = 2<sup>n</sup> − 1</code></h4>
<p><strong>Giai đoạn 1 — Lặp ngược (đoán công thức đóng):</strong></p>
<p><code>H<sub>n</sub> = 2H<sub>n−1</sub> + 1</code><br>
<code>= 2(2H<sub>n−2</sub> + 1) + 1 = 2<sup>2</sup>H<sub>n−2</sub> + 2 + 1</code><br>
<code>= 2<sup>2</sup>(2H<sub>n−3</sub> + 1) + 2 + 1 = 2<sup>3</sup>H<sub>n−3</sub> + 2<sup>2</sup> + 2 + 1</code><br>
<code>…</code> (sau <code>n − 1</code> lần thay ngược, chạm tới <code>H<sub>1</sub></code>):<br>
<code>= 2<sup>n−1</sup>H<sub>1</sub> + (2<sup>n−2</sup> + 2<sup>n−3</sup> + … + 2 + 1)</code><br>
Thay <code>H<sub>1</sub> = 1</code>: <code>H<sub>n</sub> = 2<sup>n−1</sup> + 2<sup>n−2</sup> + … + 2 + 1 = (2<sup>n</sup> − 1) / (2 − 1) = 2<sup>n</sup> − 1</code>.</p>

<p><strong>Giai đoạn 2 — Chứng minh chặt bằng Quy nạp toán học (với mọi số nguyên <code>n ≥ 1</code>):</strong></p>
<ul>
  <li><strong>Mệnh đề <code>P(n)</code>:</strong> <code>H<sub>n</sub> = 2<sup>n</sup> − 1</code>.</li>
  <li><strong>Bước cơ sở (<code>n = 1</code>):</strong> Từ điều kiện đầu, <code>H<sub>1</sub> = 1</code>. Công thức cho <code>2<sup>1</sup> − 1 = 2 − 1 = 1</code>. Vậy <code>P(1)</code> ĐÚNG.</li>
  <li><strong>Giả thiết quy nạp:</strong> Giả sử <code>P(k)</code> đúng với một số nguyên <code>k ≥ 1</code> bất kỳ, tức là <code>H<sub>k</sub> = 2<sup>k</sup> − 1</code>.</li>
  <li><strong>Bước quy nạp (chứng minh <code>P(k + 1)</code>):</strong> Áp hệ thức truy hồi tại <code>n = k + 1</code>:<br>
  <code>H<sub>k+1</sub> = 2H<sub>k</sub> + 1 = 2(2<sup>k</sup> − 1) + 1 = 2<sup>k+1</sup> − 2 + 1 = 2<sup>k+1</sup> − 1</code>.<br>
  Vậy <code>P(k + 1)</code> đúng. Theo nguyên lý Quy nạp toán học, <code>H<sub>n</sub> = 2<sup>n</sup> − 1</code> đúng với mọi số nguyên <code>n ≥ 1</code>. ∎</li>
</ul>

<div class="formula"><span class="lbl">Công thức trợ thủ khi lặp ngược (Tổng cấp số nhân — Bài 2.6)</span>Với mọi công bội thực <code>r ≠ 1</code> và số nguyên <code>k ≥ 1</code>:<br><strong><code>1 + r + r<sup>2</sup> + … + r<sup>k−1</sup> = (r<sup>k</sup> − 1) / (r − 1)</code></strong><br><em>Trường hợp hay gặp nhất <code>r = 2</code>:</em> &nbsp; <code>1 + 2 + 4 + … + 2<sup>k−1</sup> = 2<sup>k</sup> − 1</code></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Hai cái bẫy kinh điển khi lặp tay!</strong><br>
1. <strong>Kiểm đúng 3–4 số đầu KHÔNG PHẢI là chứng minh:</strong> Đa thức <code>n<sup>2</sup> − n + 41</code> cho số nguyên tố suốt từ <code>n = 0</code> tới <code>n = 40</code> nhưng vỡ ở <code>n = 41</code>! Khi làm Assignment hay bài tự luận, lặp ngược chỉ giúp bạn TÌM ra công thức ứng viên, còn <strong>quy nạp mới là chứng minh hợp lệ</strong>.<br>
2. <strong>Bẫy số mũ lệch <code>3<sup>n−2</sup></code> hoặc <code>2<sup>n−2</sup></code> trong truy hồi không thuần nhất:</strong> Đề thi FE MAD101 thật rất hay ra dạng <code>a<sub>n</sub> = 2a<sub>n−1</sub> + 2a<sub>n−2</sub> + 3<sup>n−2</sup></code> (với <code>n ≥ 2</code>). Khi tính <code>a<sub>2</sub></code>, số hạng cuối là <code>3<sup>2−2</sup> = 3<sup>0</sup> = 1</code> — TUYỆT ĐỐI KHÔNG PHẢI <code>3<sup>2</sup> = 9</code>! Hãy luôn viết riêng một cột ghi rõ giá trị số mũ <code>n − 2</code> ở từng dòng.</p></div>

<h3>✍ Ví dụ tính tay</h3>
<p>Ba ví dụ tăng dần độ khó — từ tính trực tiếp lãi kép và Tháp Hà Nội, sang mô hình hoá bài toán đếm có kiểm vét cạn, cho tới biến thể thỏ ngang đề FE và một bài lặp ngược kèm chứng minh quy nạp đầy đủ.</p>

<h4>Ví dụ 1 (Dễ → Trung bình) — Lãi kép &amp; Tháp Hà Nội</h4>
<p><strong>Đề bài:</strong><br>
(a) Một sinh viên FPTU gửi tiết kiệm <code>P<sub>0</sub> = 10,000,000</code> VND với lãi suất <code>6%</code>/năm, nhập gốc hằng năm. Viết hệ thức truy hồi cho <code>P<sub>n</sub></code>, tính tay từng bước <code>P<sub>1</sub>, P<sub>2</sub>, P<sub>3</sub></code> và tìm số dư <code>P<sub>5</sub></code> sau 5 năm (làm tròn 2 chữ số thập phân).<br>
(b) Trong bài toán Tháp Hà Nội, tính tay <code>H<sub>5</sub></code> từ <code>H<sub>1</sub> = 1</code> và <code>H<sub>n</sub> = 2H<sub>n−1</sub> + 1</code>, đối chiếu với <code>2<sup>5</sup> − 1</code>, rồi tính số giây cần để chuyển <code>10</code> đĩa nếu mỗi giây chuyển 1 đĩa.</p>
<p><strong>Nhận diện dạng:</strong> Cụm <em>"nhập gốc hằng năm" (compounded yearly)</em> ⇒ truy hồi cấp số nhân <code>P<sub>n</sub> = (1 + r)P<sub>n−1</sub></code>; <em>"Tháp Hà Nội" (Tower of Hanoi)</em> ⇒ <code>H<sub>n</sub> = 2H<sub>n−1</sub> + 1</code> với <code>H<sub>1</sub> = 1</code>.</p>
<p><strong>Lời giải từng bước:</strong></p>
<ol>
  <li><strong>Câu (a):</strong> Với <code>r = 0.06</code>, ta có <code>P<sub>n</sub> = 1.06 · P<sub>n−1</sub></code> (<code>n ≥ 1</code>) và <code>P<sub>0</sub> = 10,000,000</code>:<br>
  <code>P<sub>1</sub> = 1.06 · 10,000,000 = 10,600,000.00</code> VND<br>
  <code>P<sub>2</sub> = 1.06 · 10,600,000 = 11,236,000.00</code> VND<br>
  <code>P<sub>3</sub> = 1.06 · 11,236,000 = 11,910,160.00</code> VND<br>
  <code>P<sub>4</sub> = 1.06 · 11,910,160 = 12,624,769.60</code> VND<br>
  <code>P<sub>5</sub> = 1.06 · 12,624,769.60 = 10,000,000 · 1.06<sup>5</sup> ≈</code> <strong>13,382,255.78 VND</strong>.<br>
  <em>Kết luận:</em> Sau 5 năm gửi lãi kép 6%/năm, số dư của sinh viên đạt khoảng 13.38 triệu VND — tiền lãi kép khoảng 3.38 triệu VND (so với lãi đơn <code>10,000,000 + 5 · 600,000 = 13,000,000</code> VND — phần dư 382,255.78 VND chính là "lãi mẹ đẻ lãi con").</li>
  <li><strong>Câu (b):</strong> Khởi đầu từ <code>H<sub>1</sub> = 1</code>:<br>
  <code>H<sub>2</sub> = 2(1) + 1 = 3</code><br>
  <code>H<sub>3</sub> = 2(3) + 1 = 7</code><br>
  <code>H<sub>4</sub> = 2(7) + 1 = 15</code><br>
  <code>H<sub>5</sub> = 2(15) + 1 =</code> <strong>31 bước</strong> (khớp <code>2<sup>5</sup> − 1 = 32 − 1 = 31</code> ✓).<br>
  Với <code>n = 10</code> đĩa: <code>H<sub>10</sub> = 2<sup>10</sup> − 1 = 1,024 − 1 =</code> <strong>1,023 bước</strong> (= 1,023 giây, tức 17 phút 3 giây nếu chuyển 1 đĩa/giây).</li>
</ol>
<pre><code class="language-python"><span class="tok-comment"># Vi du 1: Lai kep &amp; Thap Ha Noi (Rosen 8.1)</span>

p0 = 10_000_000
rate = 0.06
p = p0
print("=== 1a. Compound interest (P_0 = 10,000,000 VND, r = 6%) ===")
print(f"P_0 = {p:,.2f} VND")
for year in range(1, 6):
    p = (1 + rate) * p
    closed = p0 * ((1 + rate) ** year)
    assert abs(p - closed) &lt; 1e-6
    print(f"P_{year} = {p:,.2f} VND  (closed form: {closed:,.2f})")

print()
print("=== 1b. Tower of Hanoi (H_n = 2*H_{n-1} + 1, H_1 = 1) ===")
h = 1
for n in range(1, 11):
    if n &gt; 1:
        h = 2 * h + 1
    closed_h = (2 ** n) - 1
    assert h == closed_h
    if n &lt;= 5 or n == 10:
        print(f"H_{n} = {h}  (2^{n} - 1 = {closed_h})")

h64 = (2 ** 64) - 1
seconds_per_year = 365.25 * 24 * 3600
years_64 = h64 / seconds_per_year
print(f"H_64 = {h64:,} moves (~{years_64 / 1e9:.1f} billion years at 1 move/sec)")</code></pre>
<div class="out">=== 1a. Compound interest (P_0 = 10,000,000 VND, r = 6%) ===
P_0 = 10,000,000.00 VND
P_1 = 10,600,000.00 VND  (closed form: 10,600,000.00)
P_2 = 11,236,000.00 VND  (closed form: 11,236,000.00)
P_3 = 11,910,160.00 VND  (closed form: 11,910,160.00)
P_4 = 12,624,769.60 VND  (closed form: 12,624,769.60)
P_5 = 13,382,255.78 VND  (closed form: 13,382,255.78)

=== 1b. Tower of Hanoi (H_n = 2*H_{n-1} + 1, H_1 = 1) ===
H_1 = 1  (2^1 - 1 = 1)
H_2 = 3  (2^2 - 1 = 3)
H_3 = 7  (2^3 - 1 = 7)
H_4 = 15  (2^4 - 1 = 15)
H_5 = 31  (2^5 - 1 = 31)
H_10 = 1023  (2^10 - 1 = 1023)
H_64 = 18,446,744,073,709,551,615 moves (~584.5 billion years at 1 move/sec)</div>

<h4>Ví dụ 2 (Trung bình) — Chuỗi bit không có <code>00</code> &amp; leo cầu thang</h4>
<p><strong>Đề bài:</strong><br>
(a) Có bao nhiêu chuỗi bit độ dài <code>6</code> <em>không chứa hai số 0 liền nhau</em>? Và có bao nhiêu chuỗi bit độ dài <code>6</code> CÓ chứa hai số 0 liền nhau?<br>
(b) Một sinh viên leo cầu thang ký túc xá gồm <code>7</code> bậc, mỗi bước đi <code>1</code> hoặc <code>2</code> bậc. Có bao nhiêu cách leo khác nhau?</p>
<p><strong>Nhận diện dạng:</strong> <em>"không chứa hai số 0 liền nhau" (no two consecutive 0s)</em> ⇒ Mô hình C (<code>a<sub>n</sub> = a<sub>n−1</sub> + a<sub>n−2</sub></code>, <code>a<sub>1</sub> = 2, a<sub>2</sub> = 3</code>); <em>"CÓ chứa"</em> ⇒ Phần bù <code>2<sup>n</sup> − a<sub>n</sub></code>; <em>"leo 1 hoặc 2 bậc"</em> ⇒ Mô hình E (<code>s<sub>n</sub> = s<sub>n−1</sub> + s<sub>n−2</sub></code>, <code>s<sub>1</sub> = 1, s<sub>2</sub> = 2</code>).</p>
<p><strong>Lời giải từng bước:</strong></p>
<ol>
  <li><strong>Câu (a):</strong> Tính lần lượt <code>a<sub>1</sub></code> tới <code>a<sub>6</sub></code>:<br>
  <code>a<sub>1</sub> = 2</code> (<code>0, 1</code>)<br>
  <code>a<sub>2</sub> = 3</code> (<code>01, 10, 11</code>)<br>
  <code>a<sub>3</sub> = 3 + 2 = 5</code><br>
  <code>a<sub>4</sub> = 5 + 3 = 8</code><br>
  <code>a<sub>5</sub> = 8 + 5 = 13</code><br>
  <code>a<sub>6</sub> = 13 + 8 =</code> <strong>21</strong> chuỗi bit không có <code>00</code>.<br>
  Theo Quy tắc phần bù, số chuỗi bit độ dài 6 CÓ chứa <code>00</code>: <code>2<sup>6</sup> − a<sub>6</sub> = 64 − 21 =</code> <strong>43</strong>.<br>
  <em>Kết luận:</em> Trong 64 chuỗi bit độ dài 6, có đúng <strong>21</strong> chuỗi tránh được <code>00</code> và <strong>43</strong> chuỗi chứa <code>00</code>.</li>
  <li><strong>Câu (b):</strong> Tính lần lượt <code>s<sub>1</sub></code> tới <code>s<sub>7</sub></code>:<br>
  <code>s<sub>1</sub> = 1</code>, &nbsp; <code>s<sub>2</sub> = 2</code><br>
  <code>s<sub>3</sub> = 2 + 1 = 3</code><br>
  <code>s<sub>4</sub> = 3 + 2 = 5</code><br>
  <code>s<sub>5</sub> = 5 + 3 = 8</code><br>
  <code>s<sub>6</sub> = 8 + 5 = 13</code><br>
  <code>s<sub>7</sub> = 13 + 8 =</code> <strong>21</strong> cách.<br>
  <em>Kết luận:</em> Có <strong>21</strong> cách leo cầu thang 7 bậc. Thấy điều thú vị không: <code>a<sub>6</sub> = 21</code> bằng đúng <code>s<sub>7</sub> = 21</code> — cùng một công thức cộng, chỉ lệch nhau 1 chỉ số do điều kiện đầu khác nhau!</li>
</ol>
<pre><code class="language-python"><span class="tok-comment"># Vi du 2: Chuoi bit khong co 00 &amp; Leo cau thang (kiem vet can)</span>
from itertools import product

print("=== 2a. Bit strings without '00' (n = 1..6) ===")
a = {1: 2, 2: 3}
for n in range(3, 7):
    a[n] = a[n - 1] + a[n - 2]

for n in range(1, 7):
    all_bits = ["".join(bits) for bits in product("01", repeat=n)]
    valid = [s for s in all_bits if "00" not in s]
    assert a[n] == len(valid)
    print(f"n = {n}: recurrence a_{n} = {a[n]:2d} | brute-force = {len(valid):2d} | with '00' = {2**n - a[n]:2d}")

print()
print("=== 2b. Climbing n stairs with 1- or 2-step moves (n = 1..7) ===")
s = {1: 1, 2: 2}
for n in range(3, 8):
    s[n] = s[n - 1] + s[n - 2]

def enum_stairs(target):
    if target == 0:
        return [()]
    if target &lt; 0:
        return []
    ways = []
    for step in (1, 2):
        for rest in enum_stairs(target - step):
            ways.append((step,) + rest)
    return ways

for n in range(1, 8):
    ways = enum_stairs(n)
    assert s[n] == len(ways)
    print(f"n = {n}: recurrence s_{n} = {s[n]:2d} | brute-force = {len(ways):2d}")</code></pre>
<div class="out">=== 2a. Bit strings without '00' (n = 1..6) ===
n = 1: recurrence a_1 =  2 | brute-force =  2 | with '00' =  0
n = 2: recurrence a_2 =  3 | brute-force =  3 | with '00' =  1
n = 3: recurrence a_3 =  5 | brute-force =  5 | with '00' =  3
n = 4: recurrence a_4 =  8 | brute-force =  8 | with '00' =  8
n = 5: recurrence a_5 = 13 | brute-force = 13 | with '00' = 19
n = 6: recurrence a_6 = 21 | brute-force = 21 | with '00' = 43

=== 2b. Climbing n stairs with 1- or 2-step moves (n = 1..7) ===
n = 1: recurrence s_1 =  1 | brute-force =  1
n = 2: recurrence s_2 =  2 | brute-force =  2
n = 3: recurrence s_3 =  3 | brute-force =  3
n = 4: recurrence s_4 =  5 | brute-force =  5
n = 5: recurrence s_5 =  8 | brute-force =  8
n = 6: recurrence s_6 = 13 | brute-force = 13
n = 7: recurrence s_7 = 21 | brute-force = 21</div>

<h4>Ví dụ 3 (Ngang đề FE) — Biến thể thỏ sinh sản &amp; lặp ngược + chứng minh quy nạp</h4>
<p><strong>Đề bài:</strong><br>
(a) Thả một cặp thỏ non lên đảo. Một cặp thỏ không sinh sản cho đến khi đủ 2 tháng tuổi; sau khi đủ 2 tháng tuổi, mỗi tháng mỗi cặp sinh ra <strong>3 cặp thỏ con</strong> (không có thỏ chết). Hỏi sau <code>6</code> tháng trên đảo có bao nhiêu cặp thỏ?<br>
(b) Cho <code>a<sub>0</sub> = 2</code> và <code>a<sub>n</sub> = 3a<sub>n−1</sub> + 4</code> với <code>n ≥ 1</code>: (i) tính tay <code>a<sub>1</sub>, a<sub>2</sub>, a<sub>3</sub></code>; (ii) dùng lặp ngược đoán công thức đóng; (iii) chứng minh công thức đóng đó đúng với mọi <code>n ≥ 0</code> bằng Quy nạp toán học.</p>
<p><strong>Nhận diện dạng:</strong> Câu (a) có từ khoá <em>"2 months old"</em> + <em>"3 new pairs each month"</em> ⇒ Mô hình D với <code>k = 3</code> (<code>r<sub>n</sub> = r<sub>n−1</sub> + 3r<sub>n−2</sub></code>, <code>r<sub>1</sub> = 1, r<sub>2</sub> = 1</code>). Câu (b) là truy hồi tuyến tính bậc 1 có hằng số cộng thêm ⇒ lặp ngược ra tổng cấp số nhân công bội <code>3</code> rồi chứng minh quy nạp.</p>
<p><strong>Lời giải từng bước:</strong></p>
<ol>
  <li><strong>Câu (a):</strong> <code>r<sub>1</sub> = 1</code>, <code>r<sub>2</sub> = 1</code>, và <code>r<sub>n</sub> = r<sub>n−1</sub> + 3r<sub>n−2</sub></code> với <code>n ≥ 3</code>:<br>
  <code>r<sub>3</sub> = r<sub>2</sub> + 3r<sub>1</sub> = 1 + 3(1) = 4</code><br>
  <code>r<sub>4</sub> = r<sub>3</sub> + 3r<sub>2</sub> = 4 + 3(1) = 7</code><br>
  <code>r<sub>5</sub> = r<sub>4</sub> + 3r<sub>3</sub> = 7 + 3(4) = 19</code><br>
  <code>r<sub>6</sub> = r<sub>5</sub> + 3r<sub>4</sub> = 19 + 3(7) =</code> <strong>40 cặp thỏ</strong>.<br>
  <em>Kết luận:</em> Sau 6 tháng trên đảo có <strong>40</strong> cặp thỏ.</li>
  <li><strong>Câu (b)(i) — Lặp xuôi:</strong><br>
  <code>a<sub>0</sub> = 2</code><br>
  <code>a<sub>1</sub> = 3(2) + 4 = 10</code><br>
  <code>a<sub>2</sub> = 3(10) + 4 = 34</code><br>
  <code>a<sub>3</sub> = 3(34) + 4 = 106</code>.</li>
  <li><strong>Câu (b)(ii) — Lặp ngược (bung truy hồi):</strong><br>
  <code>a<sub>n</sub> = 3a<sub>n−1</sub> + 4</code><br>
  <code>= 3(3a<sub>n−2</sub> + 4) + 4 = 3<sup>2</sup>a<sub>n−2</sub> + 4(3 + 1)</code><br>
  <code>= 3<sup>3</sup>a<sub>n−3</sub> + 4(3<sup>2</sup> + 3 + 1)</code><br>
  <code>… = 3<sup>n</sup>a<sub>0</sub> + 4(3<sup>n−1</sup> + … + 3 + 1)</code><br>
  Thay <code>a<sub>0</sub> = 2</code> và tổng cấp số nhân <code>(3<sup>n</sup> − 1) / (3 − 1) = (3<sup>n</sup> − 1) / 2</code>:<br>
  <code>a<sub>n</sub> = 2 · 3<sup>n</sup> + 4 · (3<sup>n</sup> − 1) / 2 = 2 · 3<sup>n</sup> + 2(3<sup>n</sup> − 1) =</code> <strong><code>4 · 3<sup>n</sup> − 2</code></strong>.<br>
  Kiểm nhanh: <code>n = 0 ⇒ 4 − 2 = 2</code>; <code>n = 3 ⇒ 4(27) − 2 = 106</code> ✓!</li>
  <li><strong>Câu (b)(iii) — Chứng minh quy nạp với mọi <code>n ≥ 0</code>:</strong><br>
  • <em>Bước cơ sở (<code>n = 0</code>):</em> <code>a<sub>0</sub> = 2</code> và <code>4 · 3<sup>0</sup> − 2 = 4(1) − 2 = 2</code> ✓.<br>
  • <em>Giả thiết quy nạp:</em> Giả sử <code>a<sub>k</sub> = 4 · 3<sup>k</sup> − 2</code> với một số nguyên <code>k ≥ 0</code> nào đó.<br>
  • <em>Bước quy nạp:</em> <code>a<sub>k+1</sub> = 3a<sub>k</sub> + 4 = 3(4 · 3<sup>k</sup> − 2) + 4 = 4 · 3<sup>k+1</sup> − 6 + 4 = 4 · 3<sup>k+1</sup> − 2</code> ✓.<br>
  <em>Kết luận:</em> Theo nguyên lý Quy nạp toán học, <strong><code>a<sub>n</sub> = 4 · 3<sup>n</sup> − 2</code></strong> đúng với mọi số nguyên <code>n ≥ 0</code>. ∎</li>
</ol>
<pre><code class="language-python"><span class="tok-comment"># Vi du 3: Tho bien the (k = 3 cap/thang) &amp; Lap nguoc + Quy nap</span>

print("=== 3a. Rabbit variant (3 new pairs/month once &gt;= 2 months old) ===")
r = {1: 1, 2: 1}
for n in range(3, 7):
    r[n] = r[n - 1] + 3 * r[n - 2]
for n in range(1, 7):
    if n &lt;= 2:
        print(f"Month {n}: r_{n} = {r[n]}  (initial condition)")
    else:
        print(f"Month {n}: r_{n} = r_{n-1} + 3*r_{n-2} = {r[n-1]} + 3*{r[n-2]} = {r[n]}")

print()
print("=== 3b. Recurrence a_0 = 2, a_n = 3*a_{n-1} + 4 vs. 4*3^n - 2 ===")
a = 2
for n in range(0, 7):
    if n &gt; 0:
        a = 3 * a + 4
    closed = 4 * (3 ** n) - 2
    assert a == closed
    print(f"n = {n}: iterative a_{n} = {a:4d} | closed 4*3^{n} - 2 = {closed:4d} | match = {a == closed}")</code></pre>
<div class="out">=== 3a. Rabbit variant (3 new pairs/month once &gt;= 2 months old) ===
Month 1: r_1 = 1  (initial condition)
Month 2: r_2 = 1  (initial condition)
Month 3: r_3 = r_2 + 3*r_1 = 1 + 3*1 = 4
Month 4: r_4 = r_3 + 3*r_2 = 4 + 3*1 = 7
Month 5: r_5 = r_4 + 3*r_3 = 7 + 3*4 = 19
Month 6: r_6 = r_5 + 3*r_4 = 19 + 3*7 = 40

=== 3b. Recurrence a_0 = 2, a_n = 3*a_{n-1} + 4 vs. 4*3^n - 2 ===
n = 0: iterative a_0 =    2 | closed 4*3^0 - 2 =    2 | match = True
n = 1: iterative a_1 =   10 | closed 4*3^1 - 2 =   10 | match = True
n = 2: iterative a_2 =   34 | closed 4*3^2 - 2 =   34 | match = True
n = 3: iterative a_3 =  106 | closed 4*3^3 - 2 =  106 | match = True
n = 4: iterative a_4 =  322 | closed 4*3^4 - 2 =  322 | match = True
n = 5: iterative a_5 =  970 | closed 4*3^5 - 2 =  970 | match = True
n = 6: iterative a_6 = 2914 | closed 4*3^6 - 2 = 2914 | match = True</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Chương trình tổng hợp dưới đây dùng hoàn toàn thư viện chuẩn Python để cho bạn <strong>THẤY TẬN MẮT</strong> bốn điều cùng lúc: (1) bảng đối chiếu chứng minh Cầu thang <code>s<sub>n</sub> = f<sub>n+1</sub></code> và Chuỗi bit không có <code>00</code> là <code>a<sub>n</sub> = f<sub>n+2</sub></code> chỉ là dãy Fibonacci bị dịch chỉ số; (2) kiểm vét cạn kèm biểu đồ thanh ASCII cho truy hồi bậc 3 <em>không có <code>000</code></em>; (3) khoảng cách sốc giữa đệ quy ngây thơ (<code>242,785</code> lời gọi ở <code>n = 25</code>!) và vòng lặp đi từ dưới lên (<code>24</code> bước!); và (4) kiểm công thức đóng Binet (ở mục <em>★ Nâng cao</em>). Nếu muốn ôn nhanh vòng lặp <code>for</code> trong Python trước, xem <a href="/courses/python/learn?lessonSlug=py-1-4-vong-lap">khoá Python bài 1.4</a>.</p>
<p>Lưu mã thành tệp <code>recurrence_lab.py</code> rồi chạy trong terminal:</p>
<pre><code class="language-bash"><span class="tok-comment"># Mac / Linux</span>
python3 recurrence_lab.py
<span class="tok-comment"># Windows</span>
py recurrence_lab.py</code></pre>
<pre><code class="language-python"><span class="tok-comment"># Chuong trinh tong hop: 4 mo hinh kinh dien, bac 3 khong '000', de quy vs DP va Binet</span>
import math
from itertools import product

print("=== PART 1: Four classic recurrence sequences (n = 1..10) ===")
fib = {0: 0, 1: 1}
hanoi = {1: 1}
no00 = {1: 2, 2: 3}
stairs = {1: 1, 2: 2}
for n in range(2, 11):
    fib[n] = fib[n - 1] + fib[n - 2]
    hanoi[n] = 2 * hanoi[n - 1] + 1
    if n &gt;= 3:
        no00[n] = no00[n - 1] + no00[n - 2]
        stairs[n] = stairs[n - 1] + stairs[n - 2]

print(" n | Fib f_n | Stairs s_n | No-'00' a_n | Hanoi H_n = 2^n - 1")
print("---+---------+------------+-------------+--------------------")
for n in range(1, 11):
    assert hanoi[n] == 2**n - 1
    print(f"{n:2d} | {fib[n]:7d} | {stairs[n]:10d} | {no00[n]:11d} | {hanoi[n]:19d}")

fib[11] = fib[10] + fib[9]
fib[12] = fib[11] + fib[10]
for n in range(1, 11):
    assert stairs[n] == fib[n + 1]
    assert no00[n] == fib[n + 2]
print("Verified for n = 1..10: s_n = f_{n+1} and a_n = f_{n+2}")

print()
print("=== PART 2: Bit strings without '000' (3rd-order recurrence vs brute-force) ===")
no000 = {1: 2, 2: 4, 3: 7}
for n in range(4, 9):
    no000[n] = no000[n - 1] + no000[n - 2] + no000[n - 3]
for n in range(1, 9):
    bf = sum(1 for bits in product("01", repeat=n) if "000" not in "".join(bits))
    assert no000[n] == bf
    bar = "#" * (no000[n] // 4 if no000[n] &gt;= 4 else 1)
    print(f"n = {n}: a_{n} = {no000[n]:3d} (brute-force = {bf:3d}) | {bar}")

print()
print("=== PART 3: Naive recursion calls vs Bottom-up loop steps for f_n ===")
def fib_naive_count(n):
    calls = 0
    def helper(k):
        nonlocal calls
        calls += 1
        if k &lt;= 1:
            return k
        return helper(k - 1) + helper(k - 2)
    val = helper(n)
    return val, calls

def fib_iter_steps(n):
    if n &lt;= 1:
        return n, 1
    prev2, prev1 = 0, 1
    steps = 0
    for _ in range(2, n + 1):
        prev2, prev1 = prev1, prev2 + prev1
        steps += 1
    return prev1, steps

print(" n |   f_n | Naive calls | Loop steps")
print("---+-------+-------------+-----------")
for n in (5, 10, 15, 20, 25):
    v1, c_naive = fib_naive_count(n)
    v2, c_iter = fib_iter_steps(n)
    assert v1 == v2
    print(f"{n:2d} | {v1:5d} | {c_naive:11,d} | {c_iter:10d}")

print()
print("=== PART 4 (Advanced / outside FLM): Binet's formula vs exact f_n ===")
phi = (1 + math.sqrt(5)) / 2
psi = (1 - math.sqrt(5)) / 2
for n in (1, 5, 10, 15, 20):
    val_exact, _ = fib_iter_steps(n)
    val_binet = (phi**n - psi**n) / math.sqrt(5)
    assert round(val_binet) == val_exact
    print(f"n = {n:2d}: exact f_{n} = {val_exact:4d} | Binet = {val_binet:10.4f} | rounded = {round(val_binet)}")</code></pre>
<div class="out">=== PART 1: Four classic recurrence sequences (n = 1..10) ===
 n | Fib f_n | Stairs s_n | No-'00' a_n | Hanoi H_n = 2^n - 1
---+---------+------------+-------------+--------------------
 1 |       1 |          1 |           2 |                   1
 2 |       1 |          2 |           3 |                   3
 3 |       2 |          3 |           5 |                   7
 4 |       3 |          5 |           8 |                  15
 5 |       5 |          8 |          13 |                  31
 6 |       8 |         13 |          21 |                  63
 7 |      13 |         21 |          34 |                 127
 8 |      21 |         34 |          55 |                 255
 9 |      34 |         55 |          89 |                 511
10 |      55 |         89 |         144 |                1023
Verified for n = 1..10: s_n = f_{n+1} and a_n = f_{n+2}

=== PART 2: Bit strings without '000' (3rd-order recurrence vs brute-force) ===
n = 1: a_1 =   2 (brute-force =   2) | #
n = 2: a_2 =   4 (brute-force =   4) | #
n = 3: a_3 =   7 (brute-force =   7) | #
n = 4: a_4 =  13 (brute-force =  13) | ###
n = 5: a_5 =  24 (brute-force =  24) | ######
n = 6: a_6 =  44 (brute-force =  44) | ###########
n = 7: a_7 =  81 (brute-force =  81) | ####################
n = 8: a_8 = 149 (brute-force = 149) | #####################################

=== PART 3: Naive recursion calls vs Bottom-up loop steps for f_n ===
 n |   f_n | Naive calls | Loop steps
---+-------+-------------+-----------
 5 |     5 |          15 |          4
10 |    55 |         177 |          9
15 |   610 |       1,973 |         14
20 |  6765 |      21,891 |         19
25 | 75025 |     242,785 |         24

=== PART 4 (Advanced / outside FLM): Binet's formula vs exact f_n ===
n =  1: exact f_1 =    1 | Binet =     1.0000 | rounded = 1
n =  5: exact f_5 =    5 | Binet =     5.0000 | rounded = 5
n = 10: exact f_10 =   55 | Binet =    55.0000 | rounded = 55
n = 15: exact f_15 =  610 | Binet =   610.0000 | rounded = 610
n = 20: exact f_20 = 6765 | Binet =  6765.0000 | rounded = 6765</div>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Soi đề thi thật MAD101 (PT2 và FE), các câu hệ thức truy hồi của FLM 7.1 (Rosen 8.1) gom vào <strong>bốn dạng xuất hiện lặp đi lặp lại</strong> (lưu ý: truy hồi chia để trị dạng <code>f(n) = 2f(n/3) − n</code> thuộc <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-5-chia-de-tri">Bài 6.5</a>):</p>
<ol>
  <li><strong>Tính số hạng truy hồi tuyến tính bậc 2 có dấu trừ:</strong> cho <code>a<sub>0</sub>, a<sub>1</sub></code> và <code>a<sub>n</sub> = a<sub>n−1</sub> − c · a<sub>n−2</sub></code>, hỏi <code>a<sub>3</sub></code> hoặc <code>a<sub>4</sub></code>.</li>
  <li><strong>Tính số hạng truy hồi không thuần nhất có luỹ thừa:</strong> cho <code>a<sub>n</sub> = c<sub>1</sub>a<sub>n−1</sub> + c<sub>2</sub>a<sub>n−2</sub> + b<sup>n−2</sup></code> kèm <code>a<sub>0</sub>, a<sub>1</sub></code> — cực kỳ hay bẫy số mũ lệch <code>n − 2</code>!</li>
  <li><strong>Mô hình hoá bài toán lời văn:</strong> biến thể đàn thỏ (<em>"does not breed until 2 months old… produces <code>k</code> pairs each month"</em>), số bước Tháp Hà Nội, chuỗi bit chứa/không chứa <code>00</code>, hoặc leo cầu thang / bỏ xu.</li>
  <li><strong>Nhận diện công thức đóng là nghiệm của truy hồi + điều kiện đầu:</strong> mẹo thử nhanh <code>n = 0, 1, 2</code> loại 3 đáp án sai trong 20 giây — không cần phương trình đặc trưng!</li>
</ol>

<h4>Bảng giải mã từ khoá tiếng Anh trong đề</h4>
<table>
  <thead>
    <tr><th>Cụm tiếng Anh trong đề</th><th>Nghĩa tiếng Việt</th><th>Hành động ngay lập tức</th></tr>
  </thead>
  <tbody>
    <tr><td><em>"recurrence relation … with initial conditions"</em></td><td>hệ thức truy hồi kèm điều kiện đầu</td><td>Kẻ bảng tính từng dòng từ <code>a<sub>0</sub></code> (hoặc <code>a<sub>1</sub></code>) tới đúng chỉ số <code>n</code> đề hỏi.</td></tr>
    <tr><td><em>"does not contain two consecutive 0s"</em></td><td>không chứa hai số 0 liền nhau</td><td><code>a<sub>n</sub> = a<sub>n−1</sub> + a<sub>n−2</sub></code> với <code>a<sub>1</sub> = 2, a<sub>2</sub> = 3</code>.</td></tr>
    <tr><td><em>"CONTAINS two consecutive 0s"</em></td><td>CÓ CHỨA hai số 0 liền nhau</td><td>Tính <code>a<sub>n</sub></code> trước rồi lấy phần bù <strong><code>2<sup>n</sup> − a<sub>n</sub></code></strong>!</td></tr>
    <tr><td><em>"does not breed until 2 months old … produces k pairs each month"</em></td><td>đủ 2 tháng tuổi mới sinh … mỗi tháng sinh <code>k</code> cặp</td><td><code>r<sub>1</sub> = 1, r<sub>2</sub> = 1</code>, <code>r<sub>n</sub> = r<sub>n−1</sub> + k · r<sub>n−2</sub></code> (<code>n ≥ 3</code>).</td></tr>
    <tr><td><em>"minimum number of moves … n disks"</em></td><td>số bước tối thiểu … <code>n</code> đĩa (Tháp Hà Nội)</td><td><code>H<sub>n</sub> = 2<sup>n</sup> − 1</code> (đừng quên <code>− 1</code>!).</td></tr>
    <tr><td><em>"is a solution of the recurrence relation"</em></td><td>là nghiệm của hệ thức truy hồi</td><td>Thử <code>n = 0, 1, 2, 3</code> vào 4 phương án; gạch ngay phương án lệch đầu tiên.</td></tr>
  </tbody>
</table>

<h4>6 câu trắc nghiệm kiểu đề thật (mọi đáp số đã kiểm bằng Python bên dưới)</h4>
<ol>
  <li><strong>Câu 1.</strong> Cho <code>a<sub>0</sub> = 2</code>, <code>a<sub>1</sub> = 7</code>, và <code>a<sub>n</sub> = a<sub>n−1</sub> − 2a<sub>n−2</sub></code> với <code>n ≥ 2</code>. Tìm <code>a<sub>4</sub></code>.<br>
  A. <code>−11</code> &nbsp;·&nbsp; B. <code>−5</code> &nbsp;·&nbsp; <strong>C. <code>−17</code></strong> &nbsp;·&nbsp; D. <code>17</code><br>
  <em>Lời giải:</em> <code>a<sub>2</sub> = 7 − 2(2) = 3</code>; <code>a<sub>3</sub> = 3 − 2(7) = −11</code>; <code>a<sub>4</sub> = −11 − 2(3) = −17</code> ⇒ <strong>C</strong>. <em>Vì sao nhiễu hấp dẫn:</em> A (<code>−11</code>) dừng sớm ở <code>a<sub>3</sub></code>; B (<code>−5</code>) cộng nhầm <code>+6</code> thay vì trừ <code>−6</code>; D đổi nhầm dấu cuối.</li>

  <li><strong>Câu 2.</strong> Cho <code>a<sub>0</sub> = 1</code>, <code>a<sub>1</sub> = 1</code>, và <code>a<sub>n</sub> = a<sub>n−1</sub> + 2a<sub>n−2</sub> + 2<sup>n−2</sup></code> với <code>n ≥ 2</code>. Tìm <code>a<sub>4</sub></code>.<br>
  A. <code>8</code> &nbsp;·&nbsp; <strong>B. <code>20</code></strong> &nbsp;·&nbsp; C. <code>47</code> &nbsp;·&nbsp; D. <code>11</code><br>
  <em>Lời giải:</em> <code>a<sub>2</sub> = 1 + 2(1) + 2<sup>0</sup> = 4</code>; <code>a<sub>3</sub> = 4 + 2(1) + 2<sup>1</sup> = 8</code>; <code>a<sub>4</sub> = 8 + 2(4) + 2<sup>2</sup> = 8 + 8 + 4 = 20</code> ⇒ <strong>B</strong>. <em>Vì sao nhiễu hấp dẫn:</em> A (<code>8</code>) dừng ở <code>a<sub>3</sub></code>; C (<code>47</code>) bấm nhầm <code>2<sup>n</sup></code> thay vì <code>2<sup>n−2</sup></code>; D (<code>11</code>) quên béng số hạng <code>+ 2<sup>n−2</sup></code>!</li>

  <li><strong>Câu 3.</strong> Cần tối thiểu bao nhiêu bước để giải bài toán Tháp Hà Nội với <code>7</code> đĩa?<br>
  <strong>A. <code>127</code></strong> &nbsp;·&nbsp; B. <code>128</code> &nbsp;·&nbsp; C. <code>63</code> &nbsp;·&nbsp; D. <code>49</code><br>
  <em>Lời giải:</em> <code>H<sub>7</sub> = 2<sup>7</sup> − 1 = 128 − 1 = 127</code> ⇒ <strong>A</strong>. <em>Vì sao nhiễu hấp dẫn:</em> B (<code>128</code>) quên trừ <code>1</code>; C (<code>63</code>) tính nhầm <code>H<sub>6</sub> = 2<sup>6</sup> − 1</code>; D đoán bừa <code>7<sup>2</sup></code>.</li>

  <li><strong>Câu 4.</strong> Có bao nhiêu chuỗi bit độ dài <code>5</code> <strong>CHỨA</strong> hai số <code>0</code> liền nhau?<br>
  A. <code>13</code> &nbsp;·&nbsp; B. <code>16</code> &nbsp;·&nbsp; C. <code>24</code> &nbsp;·&nbsp; <strong>D. <code>19</code></strong><br>
  <em>Lời giải:</em> Chuỗi KHÔNG chứa <code>00</code>: <code>a<sub>1</sub> = 2, a<sub>2</sub> = 3, a<sub>3</sub> = 5, a<sub>4</sub> = 8, a<sub>5</sub> = 13</code>. Tổng chuỗi dài 5 = <code>2<sup>5</sup> = 32</code>. Chuỗi CÓ chứa <code>00</code> = <code>32 − 13 = 19</code> ⇒ <strong>D</strong>. <em>Vì sao nhiễu hấp dẫn:</em> A (<code>13</code>) đọc lướt chữ "chứa" thành "không chứa"; C (<code>24 = 32 − 8</code>) lấy nhầm điều kiện đầu (<code>1, 2</code> thay vì <code>2, 3</code>)!</li>

  <li><strong>Câu 5.</strong> Một cặp thỏ non được thả lên đảo. Cặp thỏ không sinh sản cho đến khi đủ 2 tháng tuổi; sau khi đủ 2 tháng tuổi, mỗi tháng mỗi cặp sinh ra <strong>4 cặp thỏ con</strong>. Hỏi sau <code>5</code> tháng trên đảo có bao nhiêu cặp thỏ?<br>
  A. <code>9</code> &nbsp;·&nbsp; <strong>B. <code>29</code></strong> &nbsp;·&nbsp; C. <code>65</code> &nbsp;·&nbsp; D. <code>21</code><br>
  <em>Lời giải:</em> <code>r<sub>1</sub> = 1, r<sub>2</sub> = 1</code>, <code>r<sub>n</sub> = r<sub>n−1</sub> + 4r<sub>n−2</sub></code>: <code>r<sub>3</sub> = 1 + 4(1) = 5</code>; <code>r<sub>4</sub> = 5 + 4(1) = 9</code>; <code>r<sub>5</sub> = 9 + 4(5) = 29</code> ⇒ <strong>B</strong>. <em>Vì sao nhiễu hấp dẫn:</em> A (<code>9</code>) dừng ở tháng 4; C (<code>65</code>) tính lố sang <code>r<sub>6</sub></code>; D nhầm sang hệ số sinh khác.</li>

  <li><strong>Câu 6.</strong> Dãy nào sau đây là nghiệm của hệ thức truy hồi <code>a<sub>n</sub> = 5a<sub>n−1</sub> − 6a<sub>n−2</sub></code> (<code>n ≥ 2</code>) thoả điều kiện đầu <code>a<sub>0</sub> = 2</code> và <code>a<sub>1</sub> = 5</code>?<br>
  <strong>A. <code>a<sub>n</sub> = 2<sup>n</sup> + 3<sup>n</sup></code></strong> &nbsp;·&nbsp; B. <code>a<sub>n</sub> = 2 · 3<sup>n</sup></code> &nbsp;·&nbsp; C. <code>a<sub>n</sub> = 3n + 2</code> &nbsp;·&nbsp; D. <code>a<sub>n</sub> = 3<sup>n</sup> − 2<sup>n</sup></code><br>
  <em>Lời giải:</em> Tính <code>a<sub>2</sub> = 5(5) − 6(2) = 13</code> và <code>a<sub>3</sub> = 5(13) − 6(5) = 35</code>. Thử <code>n = 0, 1, 2</code> vào 4 đáp án: A ra <code>2, 5, 13</code> ✓; B sai ở <code>n = 1</code> (<code>6 ≠ 5</code>); C (cái bẫy tinh vi!) khớp CẢ <code>n = 0, 1</code> (<code>2, 5</code>) nhưng vỡ ở <code>n = 2</code> (<code>8 ≠ 13</code>); D sai ngay <code>n = 0</code> (<code>0 ≠ 2</code>) ⇒ <strong>A</strong>.</li>
</ol>

<pre><code class="language-python"><span class="tok-comment"># Kiem toan bo 6 cau trac nghiem muc "De thi hay hoi"</span>
from itertools import product

a = {0: 2, 1: 7}
for n in range(2, 5):
    a[n] = a[n - 1] - 2 * a[n - 2]
assert a[4] == -17
print(f"Q1: a_0={a[0]}, a_1={a[1]}, a_2={a[2]}, a_3={a[3]}, a_4={a[4]} -&gt; Answer: C (-17)")

b = {0: 1, 1: 1}
for n in range(2, 5):
    b[n] = b[n - 1] + 2 * b[n - 2] + (2 ** (n - 2))
b_wrong_exp = {0: 1, 1: 1}
for n in range(2, 5):
    b_wrong_exp[n] = b_wrong_exp[n - 1] + 2 * b_wrong_exp[n - 2] + (2 ** n)
b_no_force = {0: 1, 1: 1}
for n in range(2, 5):
    b_no_force[n] = b_no_force[n - 1] + 2 * b_no_force[n - 2]
assert b[4] == 20
print(f"Q2: a_2={b[2]}, a_3={b[3]}, a_4={b[4]} (wrong 2^n -&gt; {b_wrong_exp[4]}, forgot term -&gt; {b_no_force[4]}) -&gt; Answer: B (20)")

h = 1
for _ in range(6):
    h = 2 * h + 1
assert h == 2**7 - 1 == 127
print(f"Q3: H_7 = {h} (2^7 = {2**7}, H_6 = {2**6 - 1}) -&gt; Answer: A (127)")

all5 = ["".join(bits) for bits in product("01", repeat=5)]
with_00 = [s for s in all5 if "00" in s]
without_00 = [s for s in all5 if "00" not in s]
assert len(without_00) == 13 and len(with_00) == 19
print(f"Q4: total = {len(all5)}, no '00' = {len(without_00)}, with '00' = {len(with_00)} -&gt; Answer: D (19)")

r = {1: 1, 2: 1}
for n in range(3, 7):
    r[n] = r[n - 1] + 4 * r[n - 2]
assert r[5] == 29
print(f"Q5: r_1..r_6 = {[r[i] for i in range(1, 7)]} -&gt; r_5 = {r[5]} (r_4={r[4]}, r_6={r[6]}) -&gt; Answer: B (29)")

c = {0: 2, 1: 5}
for n in range(2, 6):
    c[n] = 5 * c[n - 1] - 6 * c[n - 2]
opts = {
    "A (2^n + 3^n)": [2**n + 3**n for n in range(6)],
    "B (2 * 3^n)": [2 * (3**n) for n in range(6)],
    "C (3n + 2)": [3*n + 2 for n in range(6)],
    "D (3^n - 2^n)": [3**n - 2**n for n in range(6)],
}
target = [c[n] for n in range(6)]
assert opts["A (2^n + 3^n)"] == target
print(f"Q6: target a_0..a_5 = {target}")
for label, seq in opts.items():
    print(f"    {label:15s}: {seq[:4]} | match = {seq == target}")
print("Q6 -&gt; Answer: A (a_n = 2^n + 3^n)")</code></pre>
<div class="out">Q1: a_0=2, a_1=7, a_2=3, a_3=-11, a_4=-17 -&gt; Answer: C (-17)
Q2: a_2=4, a_3=8, a_4=20 (wrong 2^n -&gt; 47, forgot term -&gt; 11) -&gt; Answer: B (20)
Q3: H_7 = 127 (2^7 = 128, H_6 = 63) -&gt; Answer: A (127)
Q4: total = 32, no '00' = 13, with '00' = 19 -&gt; Answer: D (19)
Q5: r_1..r_6 = [1, 1, 5, 9, 29, 65] -&gt; r_5 = 29 (r_4=9, r_6=65) -&gt; Answer: B (29)
Q6: target a_0..a_5 = [2, 5, 13, 35, 97, 275]
    A (2^n + 3^n)  : [2, 5, 13, 35] | match = True
    B (2 * 3^n)    : [2, 6, 18, 54] | match = False
    C (3n + 2)     : [2, 5, 8, 11] | match = False
    D (3^n - 2^n)  : [0, 1, 5, 19] | match = False
Q6 -&gt; Answer: A (a_n = 2^n + 3^n)</div>

<h4>Mẹo tự kiểm đáp số trong 30 giây</h4>
<ul>
  <li><strong>Kiểm cận trên/dưới cho bài chuỗi bit:</strong> Số chuỗi hợp lệ độ dài <code>n</code> BẮT BUỘC nằm trong <code>[0, 2<sup>n</sup>]</code>, và <em>số chuỗi có <code>00</code></em> + <em>số chuỗi không có <code>00</code></em> PHẢI đúng bằng <code>2<sup>n</sup></code>.</li>
  <li><strong>Luôn thử tới <code>n = 2</code>, đừng dừng ở <code>n = 1</code>:</strong> Như Câu 6 đã vạch trần, phương án nhiễu có thể khớp CẢ <code>a<sub>0</sub></code> lẫn <code>a<sub>1</sub></code> rồi mới lộ sai ở <code>a<sub>2</sub></code>!</li>
  <li><strong>Ghi nhãn rõ từng chỉ số (<code>a<sub>0</sub></code> hay <code>a<sub>1</sub></code>):</strong> Luôn viết rõ <code>a<sub>2</sub> = …, a<sub>3</sub> = …, a<sub>4</sub> = …</code> trên nháp để không bao giờ khoanh nhầm <code>a<sub>n−1</sub></code>!</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Quy hoạch động (Dynamic Programming — DP) trong backend và thuật toán:</strong> Mọi lời giải DP thực chất chỉ là <strong>hệ thức truy hồi + điều kiện đầu</strong> được tính từ dưới lên bằng vòng lặp (hoặc từ trên xuống có bộ nhớ đệm — <em>memoization</em>)! Khi làm bài toán định tuyến tối ưu, so sánh khác biệt văn bản (edit distance), chọn tổ hợp mã giảm giá hay lập lịch tài nguyên bằng Node.js / Spring Boot, bước 1 trên bảng trắng luôn là viết hệ thức truy hồi. Sau này đi làm hay luyện phỏng vấn, muốn học sâu phần này bạn học tiếp <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-1-nhap-mon">khoá DSA Interview bài 9.1 (Quy hoạch động từ số 0)</a> và <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-2-mot-chieu">bài 9.2 (Quy hoạch động một chiều: leo cầu thang, đổi tiền, kẻ trộm)</a>, cùng môn Academy <a href="/academy/courses/data-structures-and-algorithms">CSD201</a>!</li>
  <li><strong>Cơ chế thử lại tăng luỹ thừa (exponential backoff) trong HTTP client và hàng đợi:</strong> Khi dịch vụ Spring Boot hoặc worker Node.js gọi sang cổng thanh toán bị timeout, thời gian chờ giữa các lần thử lại tuân theo truy hồi cấp số nhân <code>d<sub>n</sub> = 2 · d<sub>n−1</sub></code> (kèm nhiễu ngẫu nhiên — <em>jitter</em> — để tránh hàng nghìn client cùng gọi lại đúng một mili-giây).</li>
  <li><strong>Lịch trả góp &amp; khấu hao trong fintech / ngân hàng:</strong> Dư nợ khoản vay hoặc thẻ tín dụng hằng tháng là một hệ thức truy hồi không thuần nhất <code>B<sub>n</sub> = (1 + r / 12) · B<sub>n−1</sub> − M</code> (cộng lãi tháng, trừ khoản trả đều <code>M</code>) — cùng một cấu trúc đại số với Bài thực hành 1 bên dưới!</li>
</ul>
<div class="note-ct"><strong>Bối cảnh thực tế trên cuongthai.com (số giả định):</strong> Giả sử một worker gửi webhook/email trên cuongthai.com thử lại khi lỗi bằng exponential backoff bắt đầu ở <code>d<sub>0</sub> = 200</code> ms theo truy hồi <code>d<sub>n</sub> = 2 · d<sub>n−1</sub></code> cho 5 lần thử (<code>200, 400, 800, 1,600, 3,200</code> ms). Nhờ công thức tổng cấp số nhân ở Mục 3, tổng thời gian chờ xấu nhất trước khi đẩy job sang hàng đợi lỗi là <code>200 · (2<sup>5</sup> − 1) = 200 · 31 = 6,200</code> ms — tính gọn trong một dòng không cần cộng mò!</div>
<div class="callout danger"><strong>Góc kẻ xấu — Tấn công từ chối dịch vụ (Algorithmic Complexity DoS) qua truy hồi không nhớ đệm:</strong> Nhìn lại Phần 3 trong output Python: tính <code>f<sub>25</sub></code> bằng đệ quy ngây thơ tốn tới <strong>242,785 lời gọi hàm</strong>, còn vòng lặp từ dưới lên chỉ tốn <strong>24 bước</strong>! Nếu một endpoint Node.js lỡ chạy đệ quy bùng nổ hàm mũ trên tham số <code>n</code> người dùng gửi lên (hoặc chạy một biểu thức chính quy / trình phân tích quay lui có số bước tuân theo truy hồi kiểu Fibonacci), kẻ xấu chỉ cần gửi đúng MỘT request nhỏ với <code>n = 50</code> là đủ treo cứng event loop đơn luồng của Node.js! <strong>Cách phòng:</strong> LUÔN kiểm tra chặn trần đầu vào từ người dùng VÀ chuyển mọi truy hồi chồng chéo bài toán con sang vòng lặp từ dưới lên hoặc bảng nhớ đệm (<code>O(n)</code>).</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Cho cầu thang <code>n</code> bậc, mỗi bước đi 1 hoặc 2 bậc. Có bao nhiêu cách leo, và độ phức tạp thời gian/bộ nhớ code của bạn là gì?"</strong><br>
  <em>Trả lời gọn:</em> Chia theo bước cuối cùng ⇒ truy hồi <code>s<sub>n</sub> = s<sub>n−1</sub> + s<sub>n−2</sub></code> với <code>s<sub>1</sub> = 1, s<sub>2</sub> = 2</code>. Đệ quy ngây thơ tốn <code>O(2<sup>n</sup>)</code> vì tính lặp bài toán con; viết vòng lặp đi từ dưới lên chỉ giữ 2 biến <code>(prev2, prev1)</code> chạy trong <strong><code>O(n)</code> thời gian và <code>O(1)</code> bộ nhớ phụ</strong>.</li>
  <li><strong>"Vì sao truy hồi bậc <code>k</code> cần <code>k</code> điều kiện đầu, và chuyện gì xảy ra nếu đặt sai một điều kiện đầu?"</strong><br>
  <em>Trả lời gọn:</em> Khi <code>a<sub>n</sub></code> phụ thuộc vào <code>a<sub>n−1</sub>, …, a<sub>n−k</sub></code>, ta cần <code>k</code> giá trị liên tiếp ban đầu mới tính được bước đầu tiên mà không hỏi tới chỉ số âm. Thiếu điều kiện đầu thì phương trình có vô số nghiệm; lệch chỉ một mốc đầu sẽ kéo lệch cả dãy (như Fibonacci <code>1, 1</code> vs Cầu thang <code>1, 2</code> vs Chuỗi bit không có <code>00</code> là <code>2, 3</code>).</li>
  <li><strong>"Làm sao chứng minh Tháp Hà Nội cần đúng <code>2<sup>n</sup> − 1</code> bước, chứ không chỉ thử <code>n = 1, 2, 3, 4</code>?"</strong><br>
  <em>Trả lời gọn:</em> Trước hết lập truy hồi <code>H<sub>1</sub> = 1</code>, <code>H<sub>n</sub> = 2H<sub>n−1</sub> + 1</code> (phải chuyển <code>n − 1</code> đĩa trên sang cọc phụ, chuyển đĩa đáy sang đích, rồi chuyển <code>n − 1</code> đĩa đè lên lại). Sau đó chứng minh <code>H<sub>n</sub> = 2<sup>n</sup> − 1</code> bằng Quy nạp toán học: bước cơ sở <code>H<sub>1</sub> = 2<sup>1</sup> − 1 = 1</code>, bước quy nạp <code>H<sub>k+1</sub> = 2(2<sup>k</sup> − 1) + 1 = 2<sup>k+1</sup> − 1</code>.</li>
</ol>

<h3>★ Nâng cao / ngoài giáo trình</h3>
<div class="callout warn"><strong>Ngoài chương trình FPTU FLM — KHÔNG thi PT2 hay FE:</strong> Trong giáo trình Kenneth Rosen, <strong>mục 8.2</strong> giải thẳng hệ thức truy hồi tuyến tính thuần nhất hệ số hằng (dạng <code>a<sub>n</sub> = c<sub>1</sub>a<sub>n−1</sub> + c<sub>2</sub>a<sub>n−2</sub></code>) bằng <strong>phương trình đặc trưng (characteristic equation)</strong> <code>r<sup>2</sup> − c<sub>1</sub>r − c<sub>2</sub> = 0</code>. Syllabus MAD101 của FPTU (FLM sylID 13144) bỏ hẳn mục Rosen 8.2, nên đi thi sẽ KHÔNG bắt bạn giải nghiệm đặc trưng.</div>
<p>Tuy nhiên chỉ mất 60 giây để thấy vẻ đẹp của nó! Với dãy Fibonacci <code>f<sub>n</sub> = f<sub>n−1</sub> + f<sub>n−2</sub></code>, thử nghiệm dạng cấp số nhân <code>f<sub>n</sub> = r<sup>n</sup></code> đưa phương trình về <code>r<sup>2</sup> − r − 1 = 0</code>, có hai nghiệm là tỷ lệ vàng <code>φ = (1 + √5) / 2 ≈ 1.6180</code> và <code>ψ = (1 − √5) / 2 ≈ −0.6180</code>. Ghép hai nghiệm cho khớp <code>f<sub>0</sub> = 0, f<sub>1</sub> = 1</code> cho ra <strong>công thức Binet</strong>:</p>
<div class="formula"><span class="lbl">★ Ngoài FLM (Xem trước Rosen 8.2) — Công thức đóng Binet cho Fibonacci</span><code>f<sub>n</sub> = (1 / √5) · [ ((1 + √5) / 2)<sup>n</sup> − ((1 − √5) / 2)<sup>n</sup> ]</code><br><em>Điều kỳ diệu:</em> Dù có căn bậc hai vô tỷ <code>√5</code>, mọi phần vô tỷ tự triệt tiêu sạch để trả về ĐÚNG một số nguyên (đã kiểm ở Phần 4 chương trình Python bên trên)!</div>
<p>Còn những hệ thức truy hồi chia đôi kích thước <code>n</code> thay vì trừ 1 — như <code>T(n) = 2T(n / 2) + n</code> của Merge Sort — thì CÓ trong FLM (mục 7.3 / Rosen 8.3) và là nội dung chính của <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-5-chia-de-tri">Bài 6.5 (Truy hồi chia để trị và Định lý thợ)</a>!</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<p>Tự tính tay trên giấy CẢ bốn bài TRƯỚC, rồi chạy mã Python bên dưới để đối chiếu từng con số:</p>
<ol>
  <li><strong>Lãi kép kèm gửi thêm định kỳ:</strong> Gửi ban đầu <code>P<sub>0</sub> = 20,000,000</code> VND lãi suất <code>5%</code>/năm, cuối mỗi năm gửi thêm <code>2,000,000</code> VND: <code>P<sub>n</sub> = 1.05 · P<sub>n−1</sub> + 2,000,000</code>. Tính tay <code>P<sub>1</sub>, P<sub>2</sub>, P<sub>3</sub></code> rồi kiểm tới <code>P<sub>5</sub></code>.</li>
  <li><strong>Chuỗi tam phân không có <code>00</code>:</strong> Trên bảng chữ cái <code>{0, 1, 2}</code>, tự giải thích vì sao số chuỗi độ dài <code>n</code> không có hai số <code>0</code> liền nhau thoả <code>t<sub>n</sub> = 2t<sub>n−1</sub> + 2t<sub>n−2</sub></code> với <code>t<sub>1</sub> = 3, t<sub>2</sub> = 8</code>. Tính tay <code>t<sub>3</sub>, t<sub>4</sub>, t<sub>5</sub></code> rồi đối chiếu với vét cạn.</li>
  <li><strong>Leo cầu thang 1, 2 hoặc 3 bậc:</strong> Dùng <code>w<sub>n</sub> = w<sub>n−1</sub> + w<sub>n−2</sub> + w<sub>n−3</sub></code> với <code>w<sub>1</sub> = 1, w<sub>2</sub> = 2, w<sub>3</sub> = 4</code>, tính tay <code>w<sub>4</sub>, w<sub>5</sub>, w<sub>6</sub></code>.</li>
  <li><strong>Lặp ngược + Quy nạp:</strong> Cho <code>a<sub>0</sub> = 1</code> và <code>a<sub>n</sub> = 2a<sub>n−1</sub> + 3</code> với <code>n ≥ 1</code>, lặp ngược suy ra công thức đóng <code>a<sub>n</sub> = 2<sup>n+2</sup> − 3</code>, kiểm <code>a<sub>0</sub>..a<sub>5</sub></code>, và tự viết trọn vẹn chứng minh quy nạp 3 bước trên giấy.</li>
</ol>
<p><strong>Đạt khi:</strong> Đáp số tính tay khớp 100% từng dòng output dưới đây: <code>P<sub>3</sub> = 29,457,500.00</code> VND, <code>P<sub>5</sub> = 36,576,893.75</code> VND, <code>t<sub>5</sub> = 164</code>, <code>w<sub>6</sub> = 24</code>, và <code>a<sub>5</sub> = 125</code> với mọi lệnh <code>assert</code> chạy xanh.</p>
</div>
<pre><code class="language-python"><span class="tok-comment"># Kiem toan bo 4 bai tap muc "Thuc hanh (15-20 phut)"</span>
from itertools import product

print("=== Practice 1: Compound interest + annual deposit ===")
p = 20_000_000.0
for y in range(1, 6):
    p = 1.05 * p + 2_000_000
    print(f"P_{y} = {p:,.2f} VND")

print()
print("=== Practice 2: Ternary strings without '00' ===")
t = {1: 3, 2: 8}
for n in range(3, 6):
    t[n] = 2 * t[n - 1] + 2 * t[n - 2]
for n in range(1, 6):
    bf = sum(1 for s in product("012", repeat=n) if "00" not in "".join(s))
    assert t[n] == bf
    print(f"n = {n}: t_{n} = {t[n]:3d} | brute-force = {bf:3d}")

print()
print("=== Practice 3: Climbing n stairs (1, 2, or 3 steps) ===")
w = {1: 1, 2: 2, 3: 4}
for n in range(4, 7):
    w[n] = w[n - 1] + w[n - 2] + w[n - 3]
def count_123(target):
    if target == 0:
        return 1
    if target &lt; 0:
        return 0
    return count_123(target - 1) + count_123(target - 2) + count_123(target - 3)
for n in range(1, 7):
    bf = count_123(n)
    assert w[n] == bf
    print(f"n = {n}: w_{n} = {w[n]:2d} | brute-force = {bf:2d}")

print()
print("=== Practice 4: a_0 = 1, a_n = 2*a_{n-1} + 3 vs. 2^(n+2) - 3 ===")
a = 1
for n in range(0, 6):
    if n &gt; 0:
        a = 2 * a + 3
    closed = (2 ** (n + 2)) - 3
    assert a == closed
    print(f"n = {n}: a_{n} = {a:3d} | 2^{n+2} - 3 = {closed:3d} | match = {a == closed}")</code></pre>
<div class="out">=== Practice 1: Compound interest + annual deposit ===
P_1 = 23,000,000.00 VND
P_2 = 26,150,000.00 VND
P_3 = 29,457,500.00 VND
P_4 = 32,930,375.00 VND
P_5 = 36,576,893.75 VND

=== Practice 2: Ternary strings without '00' ===
n = 1: t_1 =   3 | brute-force =   3
n = 2: t_2 =   8 | brute-force =   8
n = 3: t_3 =  22 | brute-force =  22
n = 4: t_4 =  60 | brute-force =  60
n = 5: t_5 = 164 | brute-force = 164

=== Practice 3: Climbing n stairs (1, 2, or 3 steps) ===
n = 1: w_1 =  1 | brute-force =  1
n = 2: w_2 =  2 | brute-force =  2
n = 3: w_3 =  4 | brute-force =  4
n = 4: w_4 =  7 | brute-force =  7
n = 5: w_5 = 13 | brute-force = 13
n = 6: w_6 = 24 | brute-force = 24

=== Practice 4: a_0 = 1, a_n = 2*a_{n-1} + 3 vs. 2^(n+2) - 3 ===
n = 0: a_0 =   1 | 2^2 - 3 =   1 | match = True
n = 1: a_1 =   5 | 2^3 - 3 =   5 | match = True
n = 2: a_2 =  13 | 2^4 - 3 =  13 | match = True
n = 3: a_3 =  29 | 2^5 - 3 =  29 | match = True
n = 4: a_4 =  61 | 2^6 - 3 =  61 | match = True
n = 5: a_5 = 125 | 2^7 - 3 = 125 | match = True</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Recurrence relation (Hệ thức truy hồi)</span><span class="v">Phương trình xác định số hạng <code>a<sub>n</sub></code> theo một hoặc nhiều số hạng đứng trước <code>a<sub>0</sub>, …, a<sub>n−1</sub></code> với mọi <code>n ≥ n<sub>0</sub></code>.</span></div>
  <div class="kv"><span class="k">Initial conditions (Điều kiện đầu)</span><span class="v">Các giá trị mở đầu cố định (như <code>a<sub>0</sub></code> hoặc <code>a<sub>1</sub>, a<sub>2</sub></code>) giúp chốt hệ thức truy hồi về duy nhất một dãy.</span></div>
  <div class="kv"><span class="k">Solution of a recurrence (Nghiệm của truy hồi)</span><span class="v">Dãy số (thường viết dạng công thức đóng) thoả mãn cả phương trình truy hồi lẫn điều kiện đầu.</span></div>
  <div class="kv"><span class="k">Iterative approach (Phương pháp lặp tay)</span><span class="v">Lặp xuôi để nhìn quy luật hoặc lặp ngược (bung truy hồi) để đoán công thức đóng trước khi chứng minh bằng quy nạp.</span></div>
  <div class="kv"><span class="k">Tower of Hanoi (Tháp Hà Nội)</span><span class="v">Bài toán kinh điển mô hình hoá bằng <code>H<sub>n</sub> = 2H<sub>n−1</sub> + 1</code>, <code>H<sub>1</sub> = 1</code>, có công thức đóng <code>H<sub>n</sub> = 2<sup>n</sup> − 1</code>.</span></div>
  <div class="kv"><span class="k">Fibonacci sequence (Dãy Fibonacci)</span><span class="v"><code>f<sub>n</sub> = f<sub>n−1</sub> + f<sub>n−2</sub></code>; theo Rosen khởi đầu <code>f<sub>0</sub> = 0, f<sub>1</sub> = 1, f<sub>2</sub> = 1, …</code> (bài thỏ bắt đầu <code>f<sub>1</sub> = 1, f<sub>2</sub> = 1</code>).</span></div>
  <div class="kv"><span class="k">Nonhomogeneous term (Số hạng không thuần nhất)</span><span class="v">Biểu thức cộng thêm theo <code>n</code> nằm ngoài các số hạng trước (như <code>+ 1</code> ở Tháp Hà Nội hay <code>+ 2<sup>n−2</sup></code> trong đề thi).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Một <strong>hệ thức truy hồi + điều kiện đầu</strong> xác định duy nhất một dãy số; công thức lùi <code>k</code> bước luôn cần đúng <code>k</code> điều kiện đầu.</li>
  <li>Để mô hình hoá bài toán đếm (chuỗi bit không có <code>00</code>, leo cầu thang, chuỗi tam phân), hãy <strong>chia cỡ <code>n</code> thành các trường hợp rời nhau và phủ kín theo bit CUỐI hoặc bước CUỐI</strong>.</li>
  <li>Hiểu bản chất năm mô hình Rosen 8.1: lãi kép <code>P<sub>n</sub> = (1 + r)P<sub>n−1</sub></code>, Tháp Hà Nội <code>H<sub>n</sub> = 2H<sub>n−1</sub> + 1 = 2<sup>n</sup> − 1</code>, chuỗi bit không <code>00</code> (<code>a<sub>1</sub> = 2, a<sub>2</sub> = 3</code>), thỏ sinh <code>k</code> cặp/tháng (<code>r<sub>n</sub> = r<sub>n−1</sub> + k·r<sub>n−2</sub></code>), và leo cầu thang (<code>s<sub>1</sub> = 1, s<sub>2</sub> = 2</code>).</li>
  <li><strong>Điều kiện đầu làm dịch cả dãy:</strong> Fibonacci (<code>1, 1</code>), Cầu thang (<code>1, 2</code>), và Chuỗi bit không <code>00</code> (<code>2, 3</code>) dùng chung <code>x<sub>n</sub> = x<sub>n−1</sub> + x<sub>n−2</sub></code> nhưng cho <code>8, 13, 21</code> ở <code>n = 6</code>.</li>
  <li>Lặp ngược giúp đoán công thức đóng; <strong>Quy nạp toán học</strong> mới là chứng minh chặt. Rosen 8.2 (phương trình đặc trưng) KHÔNG nằm trong FLM.</li>
  <li>Trong code sản phẩm và phỏng vấn, chuyển truy hồi chồng chéo sang vòng lặp từ dưới lên hạ độ phức tạp từ hàm mũ <code>O(2<sup>n</sup>)</code> xuống tuyến tính <code>O(n)</code>.</li>
</ul>

<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Tài liệu giảng và bài tập có lời giải về hệ thức truy hồi, quy nạp và Tháp Hà Nội.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/itertools.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Python Standard Library — itertools</span><span class="lc-sub">Tài liệu chính thức cho itertools.product, dùng vét cạn kiểm chứng các bài toán chuỗi bit và tam phân.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101&amp;kind=PT" target="_blank" rel="noopener">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAD101 — Luyện đề PT2 &amp; FE câu hệ thức truy hồi</span><span class="lc-sub">Làm đề Progress Test và Final Exam thật có bấm giờ cho môn MAD101.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.5 — Divide-and-conquer recurrences and the master theorem|||6.5 — Truy hồi chia để trị và định lý thợ (master theorem)",
      slug: "mad101-d6-5-chia-de-tri",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Truy hồi chia để trị f(n) = a·f(n/b) + g(n) và Định lý thợ đúng bản Rosen 8.3 (FLM 7.3): tìm nhị phân, Merge Sort, nhân số nguyên nhanh, lặp tay n = 2^k và Python kiểm chứng.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAD101 · Chapter 6 · Lesson 6.5 · Rosen 8.3 · FLM 7.3 (Sessions 35–36, PT2 &amp; FE)</span>
<h2>Divide-and-conquer recurrences and the Master Theorem: predicting how fast splitting algorithms run in ten seconds</h2>
<p class="lead">In <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-4-he-thuc-truy-hoi">Lesson 6.4</a>, every recurrence shrank the problem size by <strong>subtraction</strong> — from <code>n</code> down to <code>n − 1</code> or <code>n − 2</code>. Fast computer algorithms rarely chip away one item at a time; they <strong>divide</strong> the problem by a constant factor <code>b</code> — splitting <code>n</code> elements into halves (<code>n / 2</code>) or thirds (<code>n / 3</code>), solving <code>a</code> smaller copies recursively, and gluing the answers back together. Covering <strong>Kenneth Rosen Section 8.3</strong> (<em>Divide-and-Conquer Algorithms and Recurrence Relations</em> — <strong>6th ed. Section 7.3</strong>, mapped directly to <strong>FLM Section 7.3, Sessions 35–36, CLO6</strong>, tested on <strong>Progress Test 2</strong> and the <strong>Final Exam</strong>), this lesson teaches you how to write divide-and-conquer recurrences for binary search, merge sort, and fast integer multiplication, unwind them by hand for <code>n = 2<sup>k</sup></code>, apply <strong>Rosen's Master Theorem</strong> without memorizing blindly, and verify every growth rate in Python.</p>

<div class="callout warn"><strong>Syllabus map &amp; exam scope (FLM sylID 13144 vs. Kenneth Rosen):</strong> This lesson corresponds to <strong>FLM Section 7.3 (Divide-and-Conquer Algorithms and Recurrence Relations) = Rosen 7th ed. Section 8.3 (6th ed. Section 7.3), Sessions 35–36, CLO6</strong>. It is tested on <strong>Progress Test 2 (Session 38)</strong> and the <strong>Final Exam</strong> (NOT Progress Test 1). Remember from <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-4-he-thuc-truy-hoi">Lesson 6.4</a> that FPTU FLM jumps straight from Rosen 8.1 to Rosen 8.3 (skipping Rosen 8.2 characteristic equations). After this lesson, you will consolidate all of Chapter 6 in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-6-lab">Lesson 6.6 (Chapter 6 Lab + Project Milestone 6)</a>.</div>

<h3>1. What is a divide-and-conquer recurrence — and how does it differ from Lesson 6.4?</h3>
<p>Imagine you are helping an FPTU lecturer find one student's exam paper inside a sorted stack of <code>1,024</code> scripts. Checking from top to bottom one paper at a time shrinks the stack by <strong>1</strong> each step (<code>n → n − 1</code>) — up to <code>1,024</code> checks. Instead, if you split the stack in half, peek at the middle student ID, and throw away the wrong half, the stack shrinks by a <strong>factor of 2</strong> each step (<code>n → n / 2</code>) — down to 1 single paper in just <code>10</code> splits! Now imagine a harder job: <em>sorting</em> all <code>1,024</code> scripts. You split the stack in half, hand BOTH halves to two classmates to sort, and merge their two sorted piles back into one. Both algorithms follow the exact same three-beat rhythm called <strong>divide-and-conquer</strong>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Phase 1 · Divide</span><span class="lz-t">Shrink by factor <code>b</code></span><span class="lz-d">Break an instance of size <code>n</code> into smaller subproblems of size <code>n / b</code> (for example, halves when <code>b = 2</code>, thirds when <code>b = 3</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Phase 2 · Conquer</span><span class="lz-t">Solve <code>a</code> subproblems</span><span class="lz-d">Recursively solve <code>a</code> of those smaller instances. Each takes <code>f(n / b)</code> operations, so all recursive calls cost <code>a · f(n / b)</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Phase 3 · Combine</span><span class="lz-t">Pay extra work <code>g(n)</code></span><span class="lz-d">Spend <code>g(n)</code> operations splitting the input and merging the <code>a</code> subproblem results into the final answer for size <code>n</code>.</span></div>
</div>

<p>Putting all three phases into one equation yields the standard <strong>divide-and-conquer recurrence relation</strong> in Rosen 8.3:</p>

<div class="formula"><span class="lbl">General Divide-and-Conquer Recurrence (Rosen 8.3 / 6th ed. 7.3)</span><strong><code>f(n) = a · f(n / b) + g(n)</code></strong><br><em>Conditions (when modelling an algorithm):</em> <code>a ≥ 1</code> is the number of subproblems solved recursively; <code>b &gt; 1</code> (integer <code>b ≥ 2</code>) is the size-reduction factor; <code>g(n)</code> is the non-recursive divide-and-combine cost. Formula applies whenever <code>n</code> is divisible by <code>b</code> (especially <code>n = b<sup>k</sup></code>).</div>

<div class="kv-grid">
  <div class="kv"><span class="k"><code>f(n)</code></span><span class="v">Read aloud: <em>"f of n"</em> — total number of basic operations (comparisons, bit operations, etc.) used on input size <code>n</code>.</span></div>
  <div class="kv"><span class="k"><code>a</code> (branching factor)</span><span class="v">Number of recursive subproblems actually solved at each step (e.g., <code>a = 1</code> in binary search, <code>a = 2</code> in merge sort, <code>a = 3</code> in fast integer multiplication).</span></div>
  <div class="kv"><span class="k"><code>b</code> (shrink factor)</span><span class="v">How many times smaller each subproblem becomes (<code>n / b</code>). Always an integer <code>b &gt; 1</code> in Rosen's Master Theorem.</span></div>
  <div class="kv"><span class="k"><code>g(n)</code> (extra work)</span><span class="v">Work done OUTSIDE the recursive calls at the current level — splitting the data and combining results. In Rosen's Master Theorem, <code>g(n) = c · n<sup>d</sup></code>.</span></div>
  <div class="kv"><span class="k"><code>log<sub>b</sub> a</code></span><span class="v">Read aloud: <em>"log base b of a"</em> — the power you must raise <code>b</code> to in order to get <code>a</code> (so <code>b<sup>log<sub>b</sub> a</sup> = a</code>). Example: <code>log<sub>2</sub> 8 = 3</code> because <code>2<sup>3</sup> = 8</code>; <code>log<sub>2</sub> 3 ≈ 1.5850</code>.</span></div>
</div>

<p>Compare the two families of recurrences side by side so you NEVER confuse them on an exam:</p>
<table>
  <thead>
    <tr><th>Feature</th><th>Subtract-and-Conquer (Lesson 6.4, Rosen 8.1)</th><th>Divide-and-Conquer (Lesson 6.5, Rosen 8.3)</th></tr>
  </thead>
  <tbody>
    <tr><td>Input size shrinks to</td><td><code>n − 1, n − 2, …</code> (subtraction)</td><td><code>n / b</code> with <code>b ≥ 2</code> (division)</td></tr>
    <tr><td>Depth to reach size 1</td><td><code>n</code> steps (linear depth)</td><td><code>log<sub>b</sub> n</code> steps (logarithmic depth!)</td></tr>
    <tr><td>Classic examples</td><td>Tower of Hanoi <code>H<sub>n</sub> = 2H<sub>n−1</sub> + 1</code>, Fibonacci</td><td>Binary Search, Merge Sort, Fast Multiplication</td></tr>
    <tr><td>Can use Master Theorem?</td><td><strong>NO!</strong> (Never force Master Theorem onto <code>n − 1</code>!)</td><td><strong>YES</strong>, when <code>g(n) = c · n<sup>d</sup></code> and <code>f</code> is increasing</td></tr>
  </tbody>
</table>

<h3>2. Three classic divide-and-conquer algorithms in Rosen 8.3 (plus two bonus cousins)</h3>
<p>Before touching the Master Theorem, let us build the recurrence directly from the code of the three algorithms named in your syllabus — and see where every single number <code>a</code>, <code>b</code>, and <code>g(n)</code> comes from.</p>

<h4>Algorithm A — Binary Search (Rosen 8.3 &amp; Lesson 3.2 / 5.5)</h4>
<p><strong>How it works:</strong> Given a sorted list of <code>n</code> integers and a target <code>x</code>, look at the middle element <code>a<sub>m</sub></code>. Compare <code>x</code> with <code>a<sub>m</sub></code> to eliminate HALF the list and continue on only <strong>1</strong> half of size <code>n / 2</code>. Thus <strong><code>a = 1</code></strong> and <strong><code>b = 2</code></strong>.</p>
<p><strong>Why Rosen writes <code>+ 2</code>:</strong> Recall Rosen's iterative binary search pseudocode from <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-2-thuat-toan-ma-gia">Lesson 3.2</a> (<code>while i &lt; j</code>, then <code>if x &gt; a<sub>m</sub></code>). Each halving step executes <strong>2 comparisons</strong>: one to test the loop condition <code>i &lt; j</code>, and one to compare <code>x &gt; a<sub>m</sub></code>. Therefore, whenever <code>n</code> is even:</p>
<div class="formula"><span class="lbl">Binary Search Recurrence (Rosen 8.3)</span><strong><code>f(n) = f(n / 2) + 2</code></strong> &nbsp; (when <code>n</code> is even)<br>Parameters: <code>a = 1, &nbsp; b = 2, &nbsp; g(n) = 2 = 2 · n<sup>0</sup></code> (so <code>c = 2, d = 0</code>)<br>Result: <strong><code>f(n)</code> is <code>O(log n)</code></strong></div>
<div class="callout warn"><strong>Important FPTU exam note on Binary Search (<code>+ 2</code> vs. <code>+ 1</code>):</strong> Rosen 8.3 counts BOTH the loop test <code>i &lt; j</code> and the element test <code>x &gt; a<sub>m</sub></code>, giving <code>f(n) = f(n / 2) + 2</code> (with <code>a = 1, b = 2</code> in <code>a·f(n/2) + b</code>). However, some exam banks and textbooks count ONLY element comparisons (<code>x &gt; a<sub>m</sub></code>, ignoring loop overhead), which writes <code>f(n) = f(n / 2) + 1</code>! Read the exam prompt carefully: if it specifies Rosen's pseudocode loop comparisons, it is <code>+ 2</code>; if it asks for element comparisons only (or its answer key uses <code>a = 1, b = 1</code>), notice that BOTH have <code>a = 1, d = 0</code> and BOTH give the exact same complexity <strong><code>O(log n)</code></strong>!</div>

<h4>Algorithm B — Merge Sort (Rosen 8.3 &amp; Lesson 5.5)</h4>
<p><strong>How it works:</strong> In <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-5-thuat-toan-de-quy">Lesson 5.5</a>, we traced Merge Sort step by step: split a list of <code>n</code> items into <strong>2</strong> halves of size <code>n / 2</code>, recursively sort <strong>both</strong> halves (<code>a = 2, b = 2</code>), and merge the two sorted halves back together. By Lemma 1 of Rosen 5.4, merging two sorted lists of size <code>n / 2</code> takes at most <code>(n / 2) + (n / 2) − 1 = n − 1</code> comparisons — cleanly upper-bounded by <code>g(n) = n</code>:</p>
<div class="formula"><span class="lbl">Merge Sort Recurrence (Rosen 8.3)</span><strong><code>M(n) = 2 · M(n / 2) + n</code></strong> &nbsp; (clean upper bound; exact worst-case comparisons: <code>M*(n) = 2 · M*(n / 2) + n − 1</code>)<br>Parameters: <code>a = 2, &nbsp; b = 2, &nbsp; g(n) = 1 · n<sup>1</sup></code> (so <code>c = 1, d = 1</code>)<br>Result: <strong><code>M(n)</code> is <code>O(n log n)</code></strong></div>
<p><strong>"What if…?"</strong> What if you split the array into <strong>3</strong> equal thirds and performed a 3-way merge taking <code>O(n)</code> time (<code>M(n) = 3·M(n/3) + c·n</code>)? You get <code>a = 3, b = 3, d = 1</code> ⇒ <code>a = b<sup>d</sup> = 3</code> ⇒ STILL <code>O(n log n)</code>! Changing the split factor from 2 to 3 only changes the logarithm base from <code>log<sub>2</sub> n</code> to <code>log<sub>3</sub> n</code>, which differs by a constant factor (<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-3-big-o-omega-theta">Lesson 3.3</a>).</p>

<h4>Algorithm C — Fast Multiplication of Integers (Rosen 8.3 — Karatsuba's idea)</h4>
<p><strong>The problem:</strong> Suppose you multiply two huge <code>2n</code>-bit integers <code>a</code> and <code>b</code> (exactly what happens inside RSA cryptography!). Grade-school multiplication multiplies every bit of <code>a</code> by every bit of <code>b</code>: <strong><code>O(n<sup>2</sup>)</code></strong> bit operations. Can divide-and-conquer beat <code>O(n<sup>2</sup>)</code>?</p>
<p>Split each <code>2n</code>-bit integer into an upper <code>n</code>-bit half and a lower <code>n</code>-bit half:</p>
<p><code>a = 2<sup>n</sup> · A<sub>1</sub> + A<sub>0</sub></code> &nbsp; and &nbsp; <code>b = 2<sup>n</sup> · B<sub>1</sub> + B<sub>0</sub></code>.</p>
<p>If you multiply out naively, you get:</p>
<p><code>ab = 2<sup>2n</sup> · A<sub>1</sub>B<sub>1</sub> + 2<sup>n</sup> · (A<sub>1</sub>B<sub>0</sub> + A<sub>0</sub>B<sub>1</sub>) + A<sub>0</sub>B<sub>0</sub></code>.</p>
<p>Count the <code>n</code>-bit multiplications: <strong>4</strong> of them (<code>A<sub>1</sub>B<sub>1</sub>, A<sub>1</sub>B<sub>0</sub>, A<sub>0</sub>B<sub>1</sub>, A<sub>0</sub>B<sub>0</sub></code>), plus shifts and additions costing <code>C · n</code> bit operations ⇒ <code>f(2n) = 4 · f(n) + C · n</code>. As we will prove in Section 4, <code>a = 4, b = 2, d = 1</code> gives <code>O(n<sup>log<sub>2</sub> 4</sup>) = O(n<sup>2</sup>)</code> — zero asymptotic speedup!</p>
<p><strong>The algebraic breakthrough (Rosen 8.3):</strong> Notice that we do NOT need <code>A<sub>1</sub>B<sub>0</sub></code> and <code>A<sub>0</sub>B<sub>1</sub></code> separately — we only need their SUM <code>A<sub>1</sub>B<sub>0</sub> + A<sub>0</sub>B<sub>1</sub></code>! Rewrite <code>ab</code> using this exact identity:</p>
<div class="formula"><span class="lbl">Fast Integer Multiplication Identity &amp; Recurrence (Rosen 8.3)</span><strong><code>ab = (2<sup>2n</sup> + 2<sup>n</sup>) · A<sub>1</sub>B<sub>1</sub> + 2<sup>n</sup> · (A<sub>1</sub> − A<sub>0</sub>)(B<sub>0</sub> − B<sub>1</sub>) + (2<sup>n</sup> + 1) · A<sub>0</sub>B<sub>0</sub></code></strong><br><br>Only <strong>3</strong> recursive <code>n</code>-bit multiplications: <code>P<sub>1</sub> = A<sub>1</sub>B<sub>1</sub></code>, &nbsp; <code>P<sub>2</sub> = (A<sub>1</sub> − A<sub>0</sub>)(B<sub>0</sub> − B<sub>1</sub>)</code>, &nbsp; <code>P<sub>3</sub> = A<sub>0</sub>B<sub>0</sub></code><br>Recurrence (for <code>2n</code> bits): <strong><code>f(2n) = 3 · f(n) + C · n</code></strong> &nbsp; ⇔ &nbsp; <strong><code>f(n) = 3 · f(n / 2) + c · n</code></strong> &nbsp; (<code>c = C / 2</code>)<br>Result: <strong><code>f(n)</code> is <code>O(n<sup>log<sub>2</sub> 3</sup>) ≈ O(n<sup>1.5850</sup>)</code></strong></div>
<p><strong>Verify the algebra right now (never trust a formula blindly!):</strong> Expand the middle term:</p>
<p><code>(A<sub>1</sub> − A<sub>0</sub>)(B<sub>0</sub> − B<sub>1</sub>) = A<sub>1</sub>B<sub>0</sub> − A<sub>1</sub>B<sub>1</sub> − A<sub>0</sub>B<sub>0</sub> + A<sub>0</sub>B<sub>1</sub></code>.</p>
<p>Now multiply by <code>2<sup>n</sup></code> and add <code>2<sup>n</sup> · A<sub>1</sub>B<sub>1</sub></code> (from the first term) and <code>2<sup>n</sup> · A<sub>0</sub>B<sub>0</sub></code> (from the third term): the <code>−A<sub>1</sub>B<sub>1</sub></code> and <code>−A<sub>0</sub>B<sub>0</sub></code> CANCEL OUT PERFECTLY, leaving <code>2<sup>n</sup> · (A<sub>1</sub>B<sub>0</sub> + A<sub>0</sub>B<sub>1</sub>)</code>! Trading 1 expensive multiplication for a few cheap <code>O(n)</code> additions/subtractions drops the exponent from <strong><code>2.0000</code></strong> all the way down to <strong><code>log<sub>2</sub> 3 ≈ 1.5850</code></strong>! At <code>n = 1,024</code> bits, <code>n<sup>2</sup> = 1,048,576</code> while <code>3<sup>10</sup> = 59,049</code> — nearly <strong>18 times fewer</strong> recursive multiplications!</p>

<p><strong>Two bonus cousins in Rosen 8.3 (great for exam recognition):</strong></p>
<ul>
  <li><strong>Finding both Maximum and Minimum (Rosen 8.3):</strong> Split the list into 2 halves, find <code>(max, min)</code> of each half, then use 2 comparisons to pick the overall max and overall min ⇒ <code>f(n) = 2f(n / 2) + 2</code> (with <code>f(2) = 1</code>). Unwinding for <code>n = 2<sup>k</sup></code> gives <code>f(n) = (3/2)n − 2 = O(n)</code> — saving 25% of comparisons over the naive <code>2n − 2</code>!</li>
  <li><strong>Fast Matrix Multiplication (Rosen 8.3 — Strassen's idea):</strong> Multiplying two <code>n × n</code> matrices by splitting into four <code>(n/2) × (n/2)</code> blocks naively takes 8 block multiplications + 4 matrix additions ⇒ <code>f(n) = 8f(n/2) + n<sup>2</sup> ⇒ O(n<sup>log<sub>2</sub> 8</sup>) = O(n<sup>3</sup>)</code>. A clever algebraic rewrite cuts 8 block multiplications down to <strong>7</strong> (paying a constant number of block additions/subtractions, still <code>O(n<sup>2</sup>)</code>) ⇒ <code>f(n) = 7f(n/2) + c · n<sup>2</sup> ⇒ O(n<sup>log<sub>2</sub> 7</sup>) ≈ O(n<sup>2.8074</sup>)</code>!</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Binary Search</div><div class="lz-nsub"><code>f(n) = f(n/2) + 2</code> · <code>a=1, b=2, d=0</code> · <code>a = b<sup>d</sup> = 1</code> ⇒ <strong><code>O(log n)</code></strong></div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Max &amp; Min Together</div><div class="lz-nsub"><code>f(n) = 2f(n/2) + 2</code> · <code>a=2, b=2, d=0</code> · <code>a=2 &gt; 1</code> ⇒ <strong><code>O(n)</code></strong></div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Merge Sort</div><div class="lz-nsub"><code>M(n) = 2M(n/2) + n</code> · <code>a=2, b=2, d=1</code> · <code>a = b<sup>d</sup> = 2</code> ⇒ <strong><code>O(n log n)</code></strong></div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Fast Integer Multiply</div><div class="lz-nsub"><code>f(n) = 3f(n/2) + c·n</code> · <code>a=3, b=2, d=1</code> · <code>a=3 &gt; 2</code> ⇒ <strong><code>O(n<sup>log<sub>2</sub> 3</sup>) ≈ O(n<sup>1.5850</sup>)</code></strong></div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Fast Matrix Multiply</div><div class="lz-nsub"><code>f(n) = 7f(n/2) + c·n<sup>2</sup></code> · <code>a=7, b=2, d=2</code> · <code>a=7 &gt; 4</code> ⇒ <strong><code>O(n<sup>log<sub>2</sub> 7</sup>) ≈ O(n<sup>2.8074</sup>)</code></strong></div></div></div>
</div>

<h3>3. Unwinding by hand for <code>n = 2<sup>k</sup></code> (and general <code>n = b<sup>k</sup></code>) — seeing WHERE the Master Theorem comes from</h3>
<p>Never treat the Master Theorem as a black box. You can DERIVE the entire theorem in six lines by plugging <code>n = b<sup>k</sup></code> (so <code>k = log<sub>b</sub> n</code>) and unwinding the recurrence step by step — just like we unwound Tower of Hanoi in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-4-he-thuc-truy-hoi">Lesson 6.4</a>!</p>

<h4>Warm-up: unwinding <code>f(n) = a · f(n / b) + c</code> (constant extra work, Rosen 8.3 Theorem 1)</h4>
<p>Set <code>n = b<sup>k</sup></code> (think <code>b = 2</code>, so <code>n = 2<sup>k</sup></code> and <code>k = log<sub>2</sub> n</code>). Substitute repeatedly:</p>
<ul>
  <li>Start: <code>f(n) = a · f(n / b) + c</code></li>
  <li>Step 2 (replace <code>f(n / b)</code>): <code>= a · [a · f(n / b<sup>2</sup>) + c] + c = a<sup>2</sup> · f(n / b<sup>2</sup>) + c · (a + 1)</code></li>
  <li>Step 3 (replace <code>f(n / b<sup>2</sup>)</code>): <code>= a<sup>3</sup> · f(n / b<sup>3</sup>) + c · (a<sup>2</sup> + a + 1)</code></li>
  <li>After <code>k</code> steps (<code>n / b<sup>k</sup> = 1</code>): <strong><code>f(n) = a<sup>k</sup> · f(1) + c · (1 + a + a<sup>2</sup> + … + a<sup>k−1</sup>)</code></strong></li>
</ul>
<p>Now use ONE magical logarithm identity (memorize this — it unlocks all of Case 3!):</p>
<p>Since <code>k = log<sub>b</sub> n</code> and <code>a = b<sup>log<sub>b</sub> a</sup></code>, we have: <strong><code>a<sup>k</sup> = a<sup>log<sub>b</sub> n</sup> = (b<sup>log<sub>b</sub> a</sup>)<sup>log<sub>b</sub> n</sup> = (b<sup>log<sub>b</sub> n</sup>)<sup>log<sub>b</sub> a</sup> = n<sup>log<sub>b</sub> a</sup></code></strong>!</p>
<p>Check it with numbers! Let <code>b = 2, a = 8, n = 16</code> (so <code>k = 4</code>): <code>a<sup>k</sup> = 8<sup>4</sup> = 4,096</code>, and <code>n<sup>log<sub>2</sub> 8</sup> = 16<sup>3</sup> = 4,096</code>! Exact match!</p>
<p>Now collapse the geometric sum <code>1 + a + … + a<sup>k−1</sup></code> using <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-6-day-va-tong">Lesson 2.6</a>:</p>
<ul>
  <li>If <code>a = 1</code>: the sum is just <code>k</code> ones ⇒ <code>f(n) = f(1) + c · k = f(1) + c · log<sub>b</sub> n = O(log n)</code>.</li>
  <li>If <code>a &gt; 1</code>: the geometric sum equals <code>(a<sup>k</sup> − 1) / (a − 1)</code> ⇒ <code>f(n) = (f(1) + c / (a − 1)) · a<sup>k</sup> − c / (a − 1) = C<sub>1</sub> · n<sup>log<sub>b</sub> a</sup> + C<sub>2</sub> = O(n<sup>log<sub>b</sub> a</sup>)</code>!</li>
</ul>

<div class="formula"><span class="lbl">Theorem 1 — Constant Extra Work (Rosen 8.3 / 6th ed. 7.3)</span>Let <code>f</code> be an increasing function satisfying <strong><code>f(n) = a · f(n / b) + c</code></strong> whenever <code>n</code> is divisible by <code>b</code>, where <code>a ≥ 1</code>, integer <code>b &gt; 1</code>, and real <code>c &gt; 0</code>. Then:<br>• If <code>a = 1</code>: &nbsp; <strong><code>f(n)</code> is <code>O(log n)</code></strong> &nbsp; (and when <code>n = b<sup>k</sup></code>: <code>f(n) = f(1) + c · log<sub>b</sub> n</code>)<br>• If <code>a &gt; 1</code>: &nbsp; <strong><code>f(n)</code> is <code>O(n<sup>log<sub>b</sub> a</sup>)</code></strong> &nbsp; (and when <code>n = b<sup>k</sup></code>: <code>f(n) = C<sub>1</sub> · n<sup>log<sub>b</sub> a</sup> + C<sub>2</sub></code> with <code>C<sub>1</sub> = f(1) + c / (a − 1)</code>, <code>C<sub>2</sub> = −c / (a − 1)</code>)</div>

<h4>Now add polynomial extra work <code>g(n) = c · n<sup>d</sup></code>: the Recursion-Tree Tug-of-War!</h4>
<p>Unwind <code>f(n) = a · f(n / b) + c · n<sup>d</sup></code> for <code>n = b<sup>k</sup></code> in the exact same way:</p>
<ul>
  <li>Level <code>j = 0</code> (root): <code>1</code> problem of size <code>n</code> ⇒ extra work = <code>c · n<sup>d</sup></code>.</li>
  <li>Level <code>j = 1</code>: <code>a</code> subproblems of size <code>n / b</code> ⇒ extra work = <code>a · c · (n / b)<sup>d</sup> = c · n<sup>d</sup> · (a / b<sup>d</sup>)</code>.</li>
  <li>Level <code>j = 2</code>: <code>a<sup>2</sup></code> subproblems of size <code>n / b<sup>2</sup></code> ⇒ extra work = <code>a<sup>2</sup> · c · (n / b<sup>2</sup>)<sup>d</sup> = c · n<sup>d</sup> · (a / b<sup>d</sup>)<sup>2</sup></code>.</li>
  <li>Level <code>j</code> (general): <code>a<sup>j</sup></code> subproblems of size <code>n / b<sup>j</sup></code> ⇒ extra work = <strong><code>c · n<sup>d</sup> · (a / b<sup>d</sup>)<sup>j</sup></code></strong>.</li>
  <li>Level <code>j = k</code> (leaves, size 1): <code>a<sup>k</sup> = n<sup>log<sub>b</sub> a</sup></code> leaves, each costing <code>f(1)</code> ⇒ total leaf work = <strong><code>f(1) · n<sup>log<sub>b</sub> a</sup></code></strong>.</li>
</ul>
<p>Add EVERY level together:</p>
<p><strong><code>f(n) = f(1) · n<sup>log<sub>b</sub> a</sup> + c · n<sup>d</sup> · Σ<sub>j=0..k−1</sub> (a / b<sup>d</sup>)<sup>j</sup></code></strong></p>
<p>Look at that single ratio <strong><code>r = a / b<sup>d</sup></code></strong> — a tug-of-war between <strong><code>a</code></strong> (how fast the number of subproblems multiplies) and <strong><code>b<sup>d</sup></code></strong> (how fast the combine cost per subproblem shrinks)! The entire Master Theorem is literally just the three behaviors of a geometric series with ratio <code>r = a / b<sup>d</sup></code>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Case 1 · <code>a &lt; b<sup>d</sup></code> (<code>r &lt; 1</code>)</span><span class="lz-v"><strong>Top-heavy (root wins):</strong> Combine work shrinks geometrically at every deeper level (like <code>1 + 1/2 + 1/4 + … &lt; 2</code>). The root level <code>c · n<sup>d</sup></code> dominates the entire tree ⇒ <strong><code>O(n<sup>d</sup>)</code></strong>.</span></div>
  <div class="lz-layer"><span class="lz-k">Case 2 · <code>a = b<sup>d</sup></code> (<code>r = 1</code>)</span><span class="lz-v"><strong>Perfect balance (every level ties):</strong> Every single level does the EXACT same amount of work <code>c · n<sup>d</sup></code>! Multiply by <code>k = log<sub>b</sub> n</code> levels ⇒ <strong><code>O(n<sup>d</sup> · log n)</code></strong>.</span></div>
  <div class="lz-layer"><span class="lz-k">Case 3 · <code>a &gt; b<sup>d</sup></code> (<code>r &gt; 1</code>)</span><span class="lz-v"><strong>Bottom-heavy (leaves win):</strong> Subproblems multiply faster than combine work shrinks. The bottom layer of <code>a<sup>k</sup> = n<sup>log<sub>b</sub> a</sup></code> leaves dominates the entire tree ⇒ <strong><code>O(n<sup>log<sub>b</sub> a</sup>)</code></strong>.</span></div>
</div>

<h3>4. The Master Theorem — exact statement in Kenneth Rosen (Section 8.3)</h3>
<p>Because <code>f</code> is an <em>increasing</em> function, proving the Big-O bound on powers of <code>b</code> (<code>n = b<sup>k</sup></code>) automatically extends to ALL positive integers <code>n</code> (by sandwiching any <code>n</code> between <code>b<sup>k</sup> ≤ n &lt; b<sup>k+1</sup></code>, since <code>f(n) ≤ f(b<sup>k+1</sup>)</code> only changes the constant factor!). Here is the EXACT textbook theorem you use in MAD101 exams:</p>

<div class="formula"><span class="lbl">Theorem 2 — The Master Theorem (Rosen 8.3 / 6th ed. 7.3)</span>Let <code>f</code> be an <strong>increasing function</strong> that satisfies the recurrence relation<br><strong><code>f(n) = a · f(n / b) + c · n<sup>d</sup></code></strong><br>whenever <code>n = b<sup>k</sup></code>, where <code>k</code> is a positive integer, <code>a ≥ 1</code>, <code>b</code> is an integer with <code>b &gt; 1</code>, and <code>c</code> and <code>d</code> are real numbers with <code>c &gt; 0</code> and <code>d ≥ 0</code>. Then <strong><code>f(n)</code></strong> is:<br><br>1. &nbsp; <strong><code>O(n<sup>d</sup>)</code></strong> &nbsp; if &nbsp; <strong><code>a &lt; b<sup>d</sup></code></strong><br>2. &nbsp; <strong><code>O(n<sup>d</sup> · log n)</code></strong> &nbsp; if &nbsp; <strong><code>a = b<sup>d</sup></code></strong><br>3. &nbsp; <strong><code>O(n<sup>log<sub>b</sub> a</sup>)</code></strong> &nbsp; if &nbsp; <strong><code>a &gt; b<sup>d</sup></code></strong></div>

<p><em>Note on <code>O(…)</code> vs. <code>Θ(…)</code>:</em> Rosen 8.3 states Theorem 2 with Big-O (<code>O</code>), and exam questions ask <em>"f(n) is O(?)"</em> or <em>"best big-O estimate of f(n)"</em>. In fact, because the proof gives matching lower bounds on powers of <code>b</code> for positive increasing <code>f</code>, these three expressions are also the tightest <code>Θ(…)</code> bounds (never pick a looser bound like <code>O(n<sup>5</sup>)</code> when the Master Theorem gives <code>O(n<sup>2</sup>)</code>!).</p>
<p><em>What if <code>g(n)</code> is a polynomial like <code>5n<sup>2</sup> + 3n + 7</code>?</em> Because <code>5n<sup>2</sup> + 3n + 7 ≤ 15n<sup>2</sup></code> for all <code>n ≥ 1</code>, only the highest power <code>n<sup>d</sup></code> (here <code>d = 2</code>) matters for Big-O! Drop lower-order terms and read <code>d = 2</code>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Verify eligibility</span><span class="lz-d">Check it has <code>f(n / b)</code> (NOT <code>f(n − 1)</code>), constant <code>a ≥ 1</code>, integer <code>b &gt; 1</code>, and polynomial <code>g(n) = c·n<sup>d</sup></code> with <code>c &gt; 0, d ≥ 0</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Read <code>a, b, d</code></span><span class="lz-d">Careful: if <code>g(n)</code> is a constant (like <code>+ 2</code> or <code>+ 7</code>), then <strong><code>d = 0</code></strong> (because <code>c = c · n<sup>0</sup></code>)!</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Compare <code>a</code> vs <code>b<sup>d</sup></code></span><span class="lz-d">Compute <code>b<sup>d</sup></code> explicitly. Compare the two numbers <code>a</code> and <code>b<sup>d</sup></code> (NEVER compare <code>a</code> vs <code>b</code> alone!).</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Read &amp; simplify</span><span class="lz-d"><code>a &lt; b<sup>d</sup> → O(n<sup>d</sup>)</code> · <code>a = b<sup>d</sup> → O(n<sup>d</sup> log n)</code> · <code>a &gt; b<sup>d</sup> → O(n<sup>log<sub>b</sub> a</sup>)</code> (simplify <code>log<sub>b</sub> a</code> whenever exact, e.g., <code>log<sub>2</sub> 4 = 2</code>!).</span></div>
</div>

<p><strong>"What if…?" — Sensitivity experiment starting from Merge Sort <code>f(n) = 2f(n / 2) + n</code> (<code>O(n log n)</code>):</strong></p>
<ul>
  <li><strong>Cut subproblems <code>a</code> from <code>2</code> to <code>1</code></strong> → <code>f(n) = f(n / 2) + n</code>: now <code>a = 1 &lt; b<sup>d</sup> = 2<sup>1</sup> = 2</code> (Case 1) ⇒ drops to <strong><code>O(n)</code></strong>! (Root does <code>n</code>, children do <code>n/2 + n/4 + … &lt; n</code>, total <code>&lt; 2n</code>.)</li>
  <li><strong>Double subproblems <code>a</code> from <code>2</code> to <code>4</code></strong> → <code>f(n) = 4f(n / 2) + n</code>: now <code>a = 4 &gt; b<sup>d</sup> = 2</code> (Case 3) ⇒ explodes to <strong><code>O(n<sup>log<sub>2</sub> 4</sup>) = O(n<sup>2</sup>)</code></strong>!</li>
  <li><strong>Make combine slower (<code>d</code> from <code>1</code> to <code>2</code>)</strong> → <code>f(n) = 2f(n / 2) + n<sup>2</sup></code>: now <code>a = 2 &lt; b<sup>d</sup> = 2<sup>2</sup> = 4</code> (Case 1) ⇒ root dominates at <strong><code>O(n<sup>2</sup>)</code></strong>!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Four Master Theorem mistakes that cost easy points on MAD101 exams:</strong><br>
1. <strong>Forgetting <code>d = 0</code> for constant <code>g(n)</code>:</strong> In <code>f(n) = 4f(n / 2) + 7</code>, students see no <code>n</code> and wrongly guess <code>O(log n)</code> or <code>d = 1</code>. Actually <code>7 = 7 · n<sup>0</sup></code> ⇒ <code>d = 0</code>, <code>b<sup>d</sup> = 2<sup>0</sup> = 1</code>, <code>a = 4 &gt; 1</code> ⇒ Case 3 ⇒ <strong><code>O(n<sup>log<sub>2</sub> 4</sup>) = O(n<sup>2</sup>)</code></strong>!<br>
2. <strong>Comparing <code>a</code> with <code>b</code> instead of <code>b<sup>d</sup></code>:</strong> In <code>f(n) = 3f(n / 2) + n<sup>2</sup></code>, <code>a = 3 &gt; b = 2</code>, so careless students jump to Case 3! Wrong! You MUST compare <code>a = 3</code> against <code>b<sup>d</sup> = 2<sup>2</sup> = 4</code>: since <code>3 &lt; 4</code>, it is Case 1 ⇒ <strong><code>O(n<sup>2</sup>)</code></strong>!<br>
3. <strong>Flipping base and argument in <code>log<sub>b</sub> a</code>:</strong> The exponent in Case 3 is <code>log<sub>b</sub> a</code> (base = shrink factor <code>b</code>, inside = branching factor <code>a</code>), NOT <code>log<sub>a</sub> b</code>! Check sanity: since <code>a &gt; b<sup>d</sup></code>, we MUST always have <code>log<sub>b</sub> a &gt; d</code>! If your exponent came out smaller than <code>d</code>, you flipped the log!<br>
4. <strong>Applying Master Theorem where it does NOT apply:</strong> It does NOT apply to <code>f(n) = 2f(n − 1) + 1</code> (subtraction, not division), nor to <code>f(n) = 2f(n / 2) + 2<sup>n</sup></code> (exponential <code>g(n)</code>, not polynomial <code>c·n<sup>d</sup></code>), nor directly to <code>f(n) = 2f(n / 2) + n log n</code> (not <code>c·n<sup>d</sup></code> in Rosen's version — see ★ Advanced).</p></div>

<h3>✍ Worked examples by hand</h3>

<h4>Example 1 — Unwinding by hand for <code>n = 2<sup>k</sup></code>: Binary Search &amp; Merge Sort</h4>
<p><strong>Problem:</strong> (a) Unwind <code>f(n) = f(n / 2) + 2</code> with <code>f(1) = 2</code> for <code>n = 2<sup>k</sup></code>, compute <code>f(64)</code> and <code>f(1024)</code>, and verify with the Master Theorem. (b) Unwind <code>M(n) = 2·M(n / 2) + n</code> with <code>M(1) = 0</code> for <code>n = 2<sup>k</sup></code>, compute <code>M(16)</code> and <code>M(1024)</code>, and compare with exact worst-case comparisons <code>M*(n) = 2·M*(n / 2) + n − 1</code>.</p>
<p><strong>Identify the type:</strong> Keyword <em>"for <code>n = 2<sup>k</sup></code>"</em> ⇒ substitute <code>n = 2<sup>k</sup></code> (so <code>k = log<sub>2</sub> n</code>) and unwind down to <code>f(1)</code>.</p>
<p><strong>Solution (a) — Binary Search:</strong></p>
<ul>
  <li><code>f(2<sup>k</sup>) = f(2<sup>k−1</sup>) + 2</code></li>
  <li><code>= [f(2<sup>k−2</sup>) + 2] + 2 = f(2<sup>k−2</sup>) + 2 · 2</code></li>
  <li><code>= f(2<sup>k−3</sup>) + 3 · 2 = … = f(2<sup>0</sup>) + k · 2 = f(1) + 2k</code></li>
  <li>Substitute <code>f(1) = 2</code> and <code>k = log<sub>2</sub> n</code>: <strong><code>f(n) = 2 · log<sub>2</sub> n + 2</code></strong>.</li>
  <li>At <code>n = 64 = 2<sup>6</sup></code>: <code>f(64) = 2(6) + 2 =</code> <strong><code>14</code></strong>.</li>
  <li>At <code>n = 1024 = 2<sup>10</sup></code>: <code>f(1024) = 2(10) + 2 =</code> <strong><code>22</code></strong>.</li>
  <li>Master Theorem check: <code>a = 1, b = 2, c = 2, d = 0</code> ⇒ <code>b<sup>d</sup> = 2<sup>0</sup> = 1 = a</code> (Case 2) ⇒ <strong><code>O(n<sup>0</sup> log n) = O(log n)</code></strong>. Matches <code>2·log<sub>2</sub> n + 2</code>!</li>
</ul>
<p><strong>Solution (b) — Merge Sort:</strong></p>
<ul>
  <li><code>M(n) = 2 · M(n / 2) + n</code></li>
  <li><code>= 2 · [2 · M(n / 4) + n / 2] + n = 4 · M(n / 4) + n + n = 2<sup>2</sup> · M(n / 2<sup>2</sup>) + 2n</code></li>
  <li><code>= 2<sup>3</sup> · M(n / 2<sup>3</sup>) + 3n = … = 2<sup>k</sup> · M(1) + k · n</code></li>
  <li>Substitute <code>M(1) = 0</code> and <code>k = log<sub>2</sub> n</code>: <strong><code>M(n) = n · log<sub>2</sub> n</code></strong>!</li>
  <li>At <code>n = 16 = 2<sup>4</sup></code>: <code>M(16) = 16 · 4 =</code> <strong><code>64</code></strong>; exact worst-case <code>M*(16) = 16·4 − 16 + 1 =</code> <strong><code>49</code></strong>.</li>
  <li>At <code>n = 1024 = 2<sup>10</sup></code>: <code>M(1024) = 1024 · 10 =</code> <strong><code>10,240</code></strong>; exact worst-case <code>M*(1024) = 10,240 − 1024 + 1 =</code> <strong><code>9,217</code></strong>.</li>
  <li>Master Theorem check: <code>a = 2, b = 2, c = 1, d = 1</code> ⇒ <code>b<sup>d</sup> = 2<sup>1</sup> = 2 = a</code> (Case 2) ⇒ <strong><code>O(n log n)</code></strong>.</li>
</ul>
<p><strong>Conclusion:</strong> Searching <code>1,024</code> sorted items takes only <code>22</code> comparisons, and sorting them takes at most <code>10,240</code> (exact worst-case <code>9,217</code>) comparisons.</p>

<pre><code class="language-python">import math

# Example 1(a): Binary search recurrence f(n) = f(n/2) + 2, f(1) = 2
def binary_search_rec(n):
    if n == 1:
        return 2
    return binary_search_rec(n // 2) + 2

print("=== 1(a) Binary Search: f(n) = f(n/2) + 2, f(1) = 2 ===")
for k in [0, 1, 2, 3, 6, 10]:
    n = 2 ** k
    rec_val = binary_search_rec(n)
    formula_val = 2 * k + 2
    assert rec_val == formula_val
    print(f"k = {k:2d}, n = {n:4d}: recurrence = {rec_val:2d}, formula 2*log2(n)+2 = {formula_val:2d}")

# Example 1(b): Merge sort upper-bound recurrence M(n) = 2*M(n/2) + n, M(1) = 0
# vs exact worst-case comparisons M_exact(n) = 2*M_exact(n/2) + n - 1, M_exact(1) = 0
def merge_sort_upper(n):
    if n == 1:
        return 0
    return 2 * merge_sort_upper(n // 2) + n

def merge_sort_exact(n):
    if n == 1:
        return 0
    return 2 * merge_sort_exact(n // 2) + (n - 1)

print()
print("=== 1(b) Merge Sort: M(n) = 2*M(n/2) + n vs exact 2*M*(n/2) + n - 1 ===")
for k in [1, 2, 3, 4, 10]:
    n = 2 ** k
    m_up = merge_sort_upper(n)
    m_up_formula = n * k
    m_ex = merge_sort_exact(n)
    m_ex_formula = n * k - n + 1
    assert m_up == m_up_formula
    assert m_ex == m_ex_formula
    print(f"n = {n:4d}: M(n) = {m_up:5d} (= n*log2(n)), M*(n) = {m_ex:5d} (= n*log2(n)-n+1)")</code></pre>
<div class="out">=== 1(a) Binary Search: f(n) = f(n/2) + 2, f(1) = 2 ===
k =  0, n =    1: recurrence =  2, formula 2*log2(n)+2 =  2
k =  1, n =    2: recurrence =  4, formula 2*log2(n)+2 =  4
k =  2, n =    4: recurrence =  6, formula 2*log2(n)+2 =  6
k =  3, n =    8: recurrence =  8, formula 2*log2(n)+2 =  8
k =  6, n =   64: recurrence = 14, formula 2*log2(n)+2 = 14
k = 10, n = 1024: recurrence = 22, formula 2*log2(n)+2 = 22

=== 1(b) Merge Sort: M(n) = 2*M(n/2) + n vs exact 2*M*(n/2) + n - 1 ===
n =    2: M(n) =     2 (= n*log2(n)), M*(n) =     1 (= n*log2(n)-n+1)
n =    4: M(n) =     8 (= n*log2(n)), M*(n) =     5 (= n*log2(n)-n+1)
n =    8: M(n) =    24 (= n*log2(n)), M*(n) =    17 (= n*log2(n)-n+1)
n =   16: M(n) =    64 (= n*log2(n)), M*(n) =    49 (= n*log2(n)-n+1)
n = 1024: M(n) = 10240 (= n*log2(n)), M*(n) =  9217 (= n*log2(n)-n+1)</div>

<h4>Example 2 — Applying Rosen's Master Theorem across all 3 cases (including <code>b = 3</code> and fast multiplication)</h4>
<p><strong>Problem:</strong> Assuming each <code>f</code> is an increasing function with <code>f(1) = 1</code>, find the best Big-O estimate for:</p>
<p>(a) <code>f(n) = 2f(n / 2) + n<sup>2</sup></code> &nbsp; · &nbsp; (b) <code>f(n) = 4f(n / 2) + 5n<sup>2</sup></code> &nbsp; · &nbsp; (c) <code>f(n) = 9f(n / 3) + n</code> &nbsp; · &nbsp; (d) <code>f(n) = 3f(n / 2) + 5n</code>.</p>
<p><strong>Identify the type:</strong> Keyword <em>"best Big-O estimate"</em> + form <code>a · f(n / b) + c · n<sup>d</sup></code> ⇒ apply Theorem 2 (Master Theorem).</p>
<p><strong>Step-by-step calculation:</strong></p>
<ul>
  <li><strong>(a) <code>f(n) = 2f(n / 2) + n<sup>2</sup></code>:</strong>
    Read <code>a = 2, b = 2, c = 1, d = 2</code>.
    Compute <code>b<sup>d</sup> = 2<sup>2</sup> = 4</code>.
    Compare: <code>a = 2 &lt; b<sup>d</sup> = 4</code> ⇒ <strong>Case 1</strong> ⇒ <strong><code>f(n)</code> is <code>O(n<sup>2</sup>)</code></strong>. (Python check at <code>n = 4096</code>: <code>f(n) / n<sup>2</sup> = 1.9998 → 2</code>!)</li>
  <li><strong>(b) <code>f(n) = 4f(n / 2) + 5n<sup>2</sup></code>:</strong>
    Read <code>a = 4, b = 2, c = 5, d = 2</code>.
    Compute <code>b<sup>d</sup> = 2<sup>2</sup> = 4</code>.
    Compare: <code>a = 4 = b<sup>d</sup> = 4</code> ⇒ <strong>Case 2</strong> ⇒ <strong><code>f(n)</code> is <code>O(n<sup>2</sup> log n)</code></strong>. (Notice constant <code>c = 5</code> does NOT affect Case selection or Big-O; Python check: <code>f(n) / (n<sup>2</sup> log<sub>2</sub> n) = 5.0833 → 5</code>!)</li>
  <li><strong>(c) <code>f(n) = 9f(n / 3) + n</code>:</strong>
    Read <code>a = 9, b = 3, c = 1, d = 1</code>.
    Compute <code>b<sup>d</sup> = 3<sup>1</sup> = 3</code>.
    Compare: <code>a = 9 &gt; b<sup>d</sup> = 3</code> ⇒ <strong>Case 3</strong> ⇒ compute <code>log<sub>b</sub> a = log<sub>3</sub> 9 = 2</code> (since <code>3<sup>2</sup> = 9</code>) ⇒ <strong><code>f(n)</code> is <code>O(n<sup>2</sup>)</code></strong>! (Python check at <code>n = 6561 = 3<sup>8</sup></code>: <code>f(n) / n<sup>2</sup> = 1.4999 → 1.5</code>!)</li>
  <li><strong>(d) <code>f(n) = 3f(n / 2) + 5n</code> (Fast Integer Multiplication):</strong>
    Read <code>a = 3, b = 2, c = 5, d = 1</code>.
    Compute <code>b<sup>d</sup> = 2<sup>1</sup> = 2</code>.
    Compare: <code>a = 3 &gt; b<sup>d</sup> = 2</code> ⇒ <strong>Case 3</strong> ⇒ <strong><code>f(n)</code> is <code>O(n<sup>log<sub>2</sub> 3</sup>)</code></strong>, where <code>log<sub>2</sub> 3 ≈ 1.5850</code>. (Python check at <code>n = 4096</code>: <code>f(n) / n<sup>1.5850</sup> = 10.9229 → 11</code>!)</li>
</ul>
<p><strong>Conclusion:</strong> Comparing <code>a</code> against <code>b<sup>d</sup></code> classifies all four recurrences in under 30 seconds — and the empirical ratios in Python converge straight to finite nonzero constants, proving every Big-O bound is tight.</p>

<pre><code class="language-python">import math

# Example 2: Verify all 3 cases of Rosen's Master Theorem numerically
def eval_rec(a, b, c, d, f1, k):
    val = f1
    for step in range(1, k + 1):
        n = b ** step
        val = a * val + c * (n ** d)
    return val

# (a) Case 1: f(n) = 2*f(n/2) + n^2  (a=2 &lt; b^d=4) =&gt; O(n^2)
print("=== 2(a) Case 1: f(n) = 2*f(n/2) + n^2, f(1) = 1 =&gt; O(n^2) ===")
for k in [4, 8, 12]:
    n = 2 ** k
    val = eval_rec(2, 2, 1, 2, 1, k)
    ratio = val / (n ** 2)
    print(f"n = {n:4d}: f(n) = {val:10d}, f(n) / n^2 = {ratio:.4f}")

# (b) Case 2: f(n) = 4*f(n/2) + 5*n^2  (a=4 == b^d=4) =&gt; O(n^2 log n)
print()
print("=== 2(b) Case 2: f(n) = 4*f(n/2) + 5*n^2, f(1) = 1 =&gt; O(n^2 log n) ===")
for k in [4, 8, 12]:
    n = 2 ** k
    val = eval_rec(4, 2, 5, 2, 1, k)
    ratio = val / ((n ** 2) * math.log2(n))
    print(f"n = {n:4d}: f(n) = {val:12d}, f(n) / (n^2 * log2 n) = {ratio:.4f}")

# (c) Case 3: f(n) = 9*f(n/3) + n  (a=9 &gt; b^d=3) =&gt; O(n^(log_3 9)) = O(n^2)
print()
print("=== 2(c) Case 3: f(n) = 9*f(n/3) + n, f(1) = 1 =&gt; O(n^2) ===")
for k in [3, 5, 8]:
    n = 3 ** k
    val = eval_rec(9, 3, 1, 1, 1, k)
    ratio = val / (n ** 2)
    print(f"n = {n:4d}: f(n) = {val:10d}, f(n) / n^2 = {ratio:.4f}")

# (d) Case 3 (Fast Integer Multiplication): f(n) = 3*f(n/2) + 5*n =&gt; O(n^(log_2 3))
exp = math.log2(3)
print()
print(f"=== 2(d) Case 3 (Fast Mult): f(n) = 3*f(n/2) + 5*n, log2(3) = {exp:.4f} ===")
for k in [4, 8, 12]:
    n = 2 ** k
    val = eval_rec(3, 2, 5, 1, 1, k)
    ratio = val / (n ** exp)
    print(f"n = {n:4d}: f(n) = {val:10d}, f(n) / n^1.5850 = {ratio:.4f}")</code></pre>
<div class="out">=== 2(a) Case 1: f(n) = 2*f(n/2) + n^2, f(1) = 1 =&gt; O(n^2) ===
n =   16: f(n) =        496, f(n) / n^2 = 1.9375
n =  256: f(n) =     130816, f(n) / n^2 = 1.9961
n = 4096: f(n) =   33550336, f(n) / n^2 = 1.9998

=== 2(b) Case 2: f(n) = 4*f(n/2) + 5*n^2, f(1) = 1 =&gt; O(n^2 log n) ===
n =   16: f(n) =         5376, f(n) / (n^2 * log2 n) = 5.2500
n =  256: f(n) =      2686976, f(n) / (n^2 * log2 n) = 5.1250
n = 4096: f(n) =   1023410176, f(n) / (n^2 * log2 n) = 5.0833

=== 2(c) Case 3: f(n) = 9*f(n/3) + n, f(1) = 1 =&gt; O(n^2) ===
n =   27: f(n) =       1080, f(n) / n^2 = 1.4815
n =  243: f(n) =      88452, f(n) / n^2 = 1.4979
n = 6561: f(n) =   64566801, f(n) / n^2 = 1.4999

=== 2(d) Case 3 (Fast Mult): f(n) = 3*f(n/2) + 5*n, log2(3) = 1.5850 ===
n =   16: f(n) =        731, f(n) / n^1.5850 = 9.0247
n =  256: f(n) =      69611, f(n) / n^1.5850 = 10.6098
n = 4096: f(n) =    5804891, f(n) / n^1.5850 = 10.9229</div>

<h4>Example 3 (FE exam level) — Reverse-solving divide-and-conquer values &amp; concrete Fast Integer Multiplication</h4>
<p><strong>Problem:</strong> Real MAD101 Final Exams love asking divide-and-conquer questions <em>in reverse</em> (giving <code>f(b<sup>k</sup>)</code> and asking for <code>f(1)</code> or <code>f(b<sup>k−1</sup>)</code>!). Solve all three parts:</p>
<p>(a) Assume <code>f(n) = 3f(n / 2) − n</code> and <code>f(16) = 194</code>. Find <code>f(1)</code>.<br>
(b) Find <code>f(4)</code> if <code>f(8) = −37</code> and <code>f(n) = 11 − (n<sup>2</sup> / 4) · f(n / 2)</code>.<br>
(c) Multiply the 4-bit integers <code>a = 13 = (1101)<sub>2</sub></code> and <code>b = 11 = (1011)<sub>2</sub></code> using Rosen 8.3's 3-product fast multiplication identity.</p>
<p><strong>Identify the type:</strong> Parts (a)–(b) are NOT asking for Big-O (notice the minus sign in <code>− n</code> means Master Theorem isn't even needed!) — they ask for an <strong>exact numerical value</strong> by unwinding or direct substitution.</p>
<p><strong>Solution (a) — Build upward in terms of unknown <code>x = f(1)</code> (much cleaner than working down with fractions!):</strong></p>
<ul>
  <li><code>f(1) = x</code></li>
  <li><code>f(2) = 3 · f(1) − 2 = 3x − 2</code></li>
  <li><code>f(4) = 3 · f(2) − 4 = 3(3x − 2) − 4 = 9x − 10</code></li>
  <li><code>f(8) = 3 · f(4) − 8 = 3(9x − 10) − 8 = 27x − 38</code></li>
  <li><code>f(16) = 3 · f(8) − 16 = 3(27x − 38) − 16 = 81x − 130</code></li>
  <li>Set equal to <code>194</code>: <code>81x − 130 = 194 ⇒ 81x = 324 ⇒ x = 324 / 81 =</code> <strong><code>4</code></strong>!</li>
  <li>Quick forward check: <code>f(1)=4 → f(2)=10 → f(4)=26 → f(8)=70 → f(16)=194</code>. Exact!</li>
</ul>
<p><strong>Solution (b) — Direct one-step substitution at <code>n = 8</code>:</strong></p>
<ul>
  <li>Plug <code>n = 8</code> into <code>f(n) = 11 − (n<sup>2</sup> / 4) · f(n / 2)</code>:</li>
  <li><code>f(8) = 11 − (8<sup>2</sup> / 4) · f(4)</code></li>
  <li><code>−37 = 11 − 16 · f(4)</code></li>
  <li><code>16 · f(4) = 11 − (−37) = 48 ⇒ f(4) = 48 / 16 =</code> <strong><code>3</code></strong>!</li>
</ul>
<p><strong>Solution (c) — 4-bit Fast Integer Multiplication (<code>2n = 4</code>, so half-width <code>n = 2</code>, <code>2<sup>n</sup> = 4</code>, <code>2<sup>2n</sup> = 16</code>):</strong></p>
<ul>
  <li>Split <code>a = 13 = (11 01)<sub>2</sub></code> ⇒ <code>A<sub>1</sub> = (11)<sub>2</sub> = 3</code>, <code>A<sub>0</sub> = (01)<sub>2</sub> = 1</code>.</li>
  <li>Split <code>b = 11 = (10 11)<sub>2</sub></code> ⇒ <code>B<sub>1</sub> = (10)<sub>2</sub> = 2</code>, <code>B<sub>0</sub> = (11)<sub>2</sub> = 3</code>.</li>
  <li>Compute ONLY 3 smaller products:
    <code>P<sub>1</sub> = A<sub>1</sub>B<sub>1</sub> = 3 · 2 = 6</code>, &nbsp;
    <code>P<sub>2</sub> = (A<sub>1</sub> − A<sub>0</sub>)(B<sub>0</sub> − B<sub>1</sub>) = (3 − 1)(3 − 2) = 2 · 1 = 2</code>, &nbsp;
    <code>P<sub>3</sub> = A<sub>0</sub>B<sub>0</sub> = 1 · 3 = 3</code>.</li>
  <li>Combine: <code>ab = (16 + 4)·P<sub>1</sub> + 4·P<sub>2</sub> + (4 + 1)·P<sub>3</sub> = 20(6) + 4(2) + 5(3) = 120 + 8 + 15 =</code> <strong><code>143</code></strong> (and <code>13 × 11 = 143</code>!).</li>
</ul>

<pre><code class="language-python"># Example 3(a): Reverse-solving f(n) = 3*f(n/2) - n given f(16) = 194
def forward_3a(f1):
    vals = {1: f1}
    for n in [2, 4, 8, 16]:
        vals[n] = 3 * vals[n // 2] - n
    return vals

# Solve 81*f(1) - 130 = 194
f1_ans = (194 + 130) // 81
vals_3a = forward_3a(f1_ans)
assert vals_3a[16] == 194
print("=== 3(a) Reverse-solving f(n) = 3*f(n/2) - n with f(16) = 194 ===")
print(f"Solved f(1) = {f1_ans}")
print("Forward check:", ", ".join(f"f({n})={vals_3a[n]}" for n in [1, 2, 4, 8, 16]))

# Example 3(b): One-step reverse f(n) = 11 - (n^2 / 4)*f(n/2), f(8) = -37 =&gt; find f(4)
f4_ans = (11 - (-37)) // (8 * 8 // 4)
check_f8 = 11 - (8 * 8 // 4) * f4_ans
assert check_f8 == -37
print()
print("=== 3(b) One-step reverse: f(n) = 11 - (n^2/4)*f(n/2), f(8) = -37 ===")
print(f"Solved f(4) = {f4_ans}, check f(8) = 11 - 16*{f4_ans} = {check_f8}")

# Example 3(c): Concrete 4-bit Fast Integer Multiplication (Rosen 8.3 identity)
# a = 13 = (1101)_2, b = 11 = (1011)_2, n = 2 (half-width)
a, b, half = 13, 11, 2
A1, A0 = a &gt;&gt; half, a &amp; ((1 &lt;&lt; half) - 1)
B1, B0 = b &gt;&gt; half, b &amp; ((1 &lt;&lt; half) - 1)
P1 = A1 * B1
P2 = (A1 - A0) * (B0 - B1)
P3 = A0 * B0
prod_fast = ((1 &lt;&lt; (2 * half)) + (1 &lt;&lt; half)) * P1 + (1 &lt;&lt; half) * P2 + ((1 &lt;&lt; half) + 1) * P3
assert prod_fast == a * b
print()
print("=== 3(c) 4-bit Fast Integer Multiplication: 13 * 11 ===")
print(f"A1={A1}, A0={A0} | B1={B1}, B0={B0}")
print(f"3 products: P1 = A1*B1 = {P1}, P2 = (A1-A0)*(B0-B1) = {P2}, P3 = A0*B0 = {P3}")
print(f"Combined = 20*{P1} + 4*{P2} + 5*{P3} = {prod_fast} (exact 13*11 = {a * b})")</code></pre>
<div class="out">=== 3(a) Reverse-solving f(n) = 3*f(n/2) - n with f(16) = 194 ===
Solved f(1) = 4
Forward check: f(1)=4, f(2)=10, f(4)=26, f(8)=70, f(16)=194

=== 3(b) One-step reverse: f(n) = 11 - (n^2/4)*f(n/2), f(8) = -37 ===
Solved f(4) = 3, check f(8) = 11 - 16*3 = -37

=== 3(c) 4-bit Fast Integer Multiplication: 13 * 11 ===
A1=3, A0=1 | B1=2, B0=3
3 products: P1 = A1*B1 = 6, P2 = (A1-A0)*(B0-B1) = 2, P3 = A0*B0 = 3
Combined = 20*6 + 4*2 + 5*3 = 143 (exact 13*11 = 143)</div>

<h3>🐍 Check it with Python</h3>
<p>Let us put all three insights into ONE self-contained Python program so you can <strong>see</strong> the Master Theorem come alive: (1) check that <code>f(n) / theoretical_bound(n)</code> flattens to a constant for all three cases as <code>n</code> grows from <code>4</code> to <code>4,096</code>; (2) draw an ASCII bar chart comparing five divide-and-conquer complexities at <code>n = 1,024</code>; and (3) run a REAL recursive Fast Integer Multiplication algorithm on up to 64-bit numbers and count its exact 1-bit multiplications (<code>3<sup>k</sup></code> vs. naive <code>4<sup>k</sup></code>)!</p>
<p><strong>How to run it yourself:</strong> Save the code below as <code>chia_de_tri.py</code>, open your terminal in that folder, and run <code>python3 chia_de_tri.py</code> (Mac/Linux) or <code>py chia_de_tri.py</code> (Windows). Only Python's built-in <code>math</code> module is used.</p>

<pre><code class="language-python">import math

# Part 1: Empirical Master Theorem ratio check for n = 2^k (k = 2..12)
def iter_master(a, b, c, d, f1, k):
    val = f1
    for step in range(1, k + 1):
        n = b ** step
        val = a * val + c * (n ** d)
    return val

print("=== PART 1: Master Theorem ratios as n = 2^k grows ===")
print("   n | Case1 f/n^2 | Case2 f/(n log2 n) | Case3 f/n^(log2 3)")
print("-----+-------------+--------------------+-------------------")
exp3 = math.log2(3)
for k in [2, 4, 6, 8, 10, 12]:
    n = 2 ** k
    c1 = iter_master(2, 2, 1, 2, 1, k) / (n ** 2)
    c2 = iter_master(2, 2, 1, 1, 1, k) / (n * math.log2(n))
    c3 = iter_master(3, 2, 1, 1, 1, k) / (n ** exp3)
    print(f"{n:4d} |    {c1:8.4f} |           {c2:8.4f} |          {c3:8.4f}")

# Part 2: ASCII growth comparison at n = 1024
print()
print("=== PART 2: Operations at n = 1024 (ASCII bar chart, log scale) ===")
n_demo = 1024
models = [
    ("Binary Search O(log n)    ", 2 * int(math.log2(n_demo)) + 2),
    ("Max &amp; Min     O(n)        ", (3 * n_demo) // 2 - 2),
    ("Merge Sort    O(n log n)  ", n_demo * int(math.log2(n_demo))),
    ("Fast Mult     O(n^1.5850) ", 3 ** int(math.log2(n_demo))),
    ("Naive Mult    O(n^2)      ", n_demo ** 2),
]
for label, ops in models:
    bar_len = max(1, int(math.log2(ops) * 2))
    bar = "#" * bar_len
    print(f"{label}: {ops:9d} | {bar}")

# Part 3: Recursive Fast Integer Multiplication (Rosen 8.3) counting 1-bit mults
def fast_mult(x, y, bits, counter):
    if bits == 1:
        counter[0] += 1
        return x * y
    half = bits // 2
    mask = (1 &lt;&lt; half) - 1
    x1, x0 = x &gt;&gt; half, x &amp; mask
    y1, y0 = y &gt;&gt; half, y &amp; mask
    p1 = fast_mult(x1, y1, half, counter)
    p3 = fast_mult(x0, y0, half, counter)
    # Handle sign cleanly for (x1 - x0) * (y0 - y1)
    dx = x1 - x0
    dy = y0 - y1
    sign = -1 if (dx &lt; 0) ^ (dy &lt; 0) else 1
    p2 = sign * fast_mult(abs(dx), abs(dy), half, counter)
    return ((1 &lt;&lt; bits) + (1 &lt;&lt; half)) * p1 + (1 &lt;&lt; half) * p2 + ((1 &lt;&lt; half) + 1) * p3

print()
print("=== PART 3: Real recursive Fast Mult vs Naive 1-bit multiplications ===")
print("bits | Fast mults (3^k) | Naive mults (4^k) | Speedup | Exact match?")
print("-----+------------------+-------------------+---------+-------------")
for k in range(1, 7):
    bits = 2 ** k
    x = (1 &lt;&lt; bits) - 5
    y = (1 &lt;&lt; (bits - 1)) + 3
    cnt = [0]
    res = fast_mult(x, y, bits, cnt)
    naive = bits * bits
    assert res == x * y
    assert cnt[0] == 3 ** k
    print(f"{bits:4d} | {cnt[0]:16d} | {naive:17d} | {naive / cnt[0]:6.2f}x | True")</code></pre>
<div class="out">=== PART 1: Master Theorem ratios as n = 2^k grows ===
   n | Case1 f/n^2 | Case2 f/(n log2 n) | Case3 f/n^(log2 3)
-----+-------------+--------------------+-------------------
   4 |      1.7500 |             1.5000 |            2.1111
  16 |      1.9375 |             1.2500 |            2.6049
  64 |      1.9844 |             1.1667 |            2.8244
 256 |      1.9961 |             1.1250 |            2.9220
1024 |      1.9990 |             1.1000 |            2.9653
4096 |      1.9998 |             1.0833 |            2.9846

=== PART 2: Operations at n = 1024 (ASCII bar chart, log scale) ===
Binary Search O(log n)    :        22 | ########
Max &amp; Min     O(n)        :      1534 | #####################
Merge Sort    O(n log n)  :     10240 | ##########################
Fast Mult     O(n^1.5850) :     59049 | ###############################
Naive Mult    O(n^2)      :   1048576 | ########################################

=== PART 3: Real recursive Fast Mult vs Naive 1-bit multiplications ===
bits | Fast mults (3^k) | Naive mults (4^k) | Speedup | Exact match?
-----+------------------+-------------------+---------+-------------
   2 |                3 |                 4 |   1.33x | True
   4 |                9 |                16 |   1.78x | True
   8 |               27 |                64 |   2.37x | True
  16 |               81 |               256 |   3.16x | True
  32 |              243 |              1024 |   4.21x | True
  64 |              729 |              4096 |   5.62x | True</div>

<p>Read Part 1 closely: for Case 1 (<code>2f(n/2) + n<sup>2</sup></code>), the ratio converges to <code>2.0000</code>; for Case 2 (<code>2f(n/2) + n</code>), it converges to <code>1.0000</code>; for Case 3 (<code>3f(n/2) + n</code>), it converges to <code>3.0000</code>. If you divided by the WRONG Big-O guess, that column would either explode to <code>∞</code> or collapse to <code>0</code>! And in Part 3, you just watched a real 15-line recursive function cut <code>4,096</code> 1-bit multiplications down to <code>729</code> (<strong>5.62× faster</strong> at just 64 bits — and the gap keeps widening for 2048-bit RSA keys!).</p>

<h3>🎯 What the exam asks</h3>
<p>Reviewing real MAD101 Progress Test 2 and Final Exam papers, divide-and-conquer recurrence questions reliably show up in four patterns:</p>
<ol>
  <li><strong>"f(n) is O(?)" / "Give the best big-O estimate of f(n)":</strong> Given <code>f(n) = a·f(n/b) + c·n<sup>d</sup></code> (with <code>f</code> increasing), classify it via Rosen's Master Theorem across Case 1, Case 2, or Case 3 (including the constant-work trap <code>d = 0</code>!).</li>
  <li><strong>Algorithm → Recurrence parameters:</strong> Identify <code>a, b</code> (or the recurrence equation) for Binary Search, Merge Sort, Fast Integer Multiplication, or a described algorithm (e.g., <em>"splits a problem of size <code>n</code> into <code>a</code> subproblems of size <code>n / b</code> and uses <code>c·n<sup>d</sup></code> operations to combine"</em>).</li>
  <li><strong>Forward or reverse numerical evaluation at <code>n = b<sup>k</sup></code>:</strong> Given <code>f(n) = a·f(n/b) + g(n)</code> and a large value like <code>f(81)</code> or <code>f(32)</code>, solve backwards for <code>f(1)</code> (or one step backwards for <code>f(n/b)</code>) — do NOT use the Master Theorem here, just substitute cleanly!</li>
  <li><strong>Spotting ineligible or exact-formula cases:</strong> Recognizing that <code>f(n) = a·f(n/b) + c</code> has exact form <code>f(1) + c·log<sub>b</sub> n</code> (when <code>a = 1</code>) or <code>C<sub>1</sub>·n<sup>log<sub>b</sub> a</sup> + C<sub>2</sub></code> (when <code>a &gt; 1</code>).</li>
</ol>

<table>
  <thead>
    <tr><th>English keyword in the exam</th><th>Vietnamese meaning</th><th>What it signals you to do</th></tr>
  </thead>
  <tbody>
    <tr><td><em>"best big-O estimate" / "f(n) is O(?)"</em></td><td>ước lượng Big-O chặt nhất</td><td>Apply Rosen's Master Theorem: compare <code>a</code> vs <code>b<sup>d</sup></code></td></tr>
    <tr><td><em>"increasing function"</em></td><td>hàm đồng biến (tăng)</td><td>Guarantees Master Theorem applies to all <code>n</code>, not only <code>b<sup>k</sup></code></td></tr>
    <tr><td><em>"when n is even" / "n = b<sup>k</sup>"</em></td><td>khi n chẵn / n là luỹ thừa của b</td><td>Standard divide-and-conquer condition so <code>n / b</code> is an integer</td></tr>
    <tr><td><em>"subproblems of size n/b"</em></td><td>bài toán con cỡ n/b</td><td>Read <code>a</code> = number of subproblems, <code>b</code> = divisor</td></tr>
    <tr><td><em>"Assume f(81) = …, find f(1)"</em></td><td>cho f(81), tìm f(1)</td><td>Set <code>f(1) = x</code>, iterate up <code>1 → 3 → 9 → 27 → 81</code>, solve for <code>x</code></td></tr>
  </tbody>
</table>

<h4>Six exam-style practice questions (all verified by Python)</h4>
<ol>
  <li><strong>Q1.</strong> Suppose <code>f</code> is an increasing function satisfying <code>f(n) = 3f(n / 2) + n<sup>2</sup></code> whenever <code>n</code> is a power of 2. What is the best Big-O estimate of <code>f(n)</code>?<br>
  A. <code>O(n<sup>log<sub>2</sub> 3</sup>)</code> &nbsp; · &nbsp; B. <code>O(n<sup>2</sup>)</code> &nbsp; · &nbsp; C. <code>O(n<sup>2</sup> log n)</code> &nbsp; · &nbsp; D. <code>O(n<sup>3</sup>)</code><br>
  <strong>Answer: B — <code>O(n<sup>2</sup>)</code>.</strong> Here <code>a = 3, b = 2, d = 2</code> ⇒ <code>b<sup>d</sup> = 2<sup>2</sup> = 4</code>. Since <code>a = 3 &lt; 4</code>, Case 1 applies ⇒ <code>O(n<sup>2</sup>)</code>.<br>
  <em>Why distractor A is tempting but wrong:</em> Students compare <code>a = 3 &gt; b = 2</code> instead of <code>b<sup>d</sup> = 4</code> and mistakenly jump to Case 3!</li>

  <li><strong>Q2.</strong> Suppose <code>f</code> is an increasing function satisfying <code>f(n) = 4f(n / 2) + 3n<sup>2</sup></code> for powers of 2. What is the best Big-O estimate of <code>f(n)</code>?<br>
  A. <code>O(n<sup>2</sup>)</code> &nbsp; · &nbsp; B. <code>O(n<sup>3</sup>)</code> &nbsp; · &nbsp; C. <code>O(n<sup>2</sup> log n)</code> &nbsp; · &nbsp; D. <code>O(n log n)</code><br>
  <strong>Answer: C — <code>O(n<sup>2</sup> log n)</code>.</strong> Here <code>a = 4, b = 2, c = 3, d = 2</code> ⇒ <code>b<sup>d</sup> = 2<sup>2</sup> = 4 = a</code>. Case 2 applies ⇒ <code>O(n<sup>2</sup> log n)</code>.<br>
  <em>Why distractor A is tempting but wrong:</em> Forgetting the extra <code>log n</code> factor in Case 2 (when every level ties, multiplying by <code>log<sub>2</sub> n</code> levels is mandatory!).</li>

  <li><strong>Q3.</strong> Suppose <code>f</code> is an increasing function satisfying <code>f(n) = 8f(n / 2) + n<sup>2</sup></code> for powers of 2. What is the best Big-O estimate of <code>f(n)</code>?<br>
  A. <code>O(n<sup>3</sup>)</code> &nbsp; · &nbsp; B. <code>O(n<sup>2</sup> log n)</code> &nbsp; · &nbsp; C. <code>O(n<sup>2</sup>)</code> &nbsp; · &nbsp; D. <code>O(n<sup>4</sup>)</code><br>
  <strong>Answer: A — <code>O(n<sup>3</sup>)</code>.</strong> Here <code>a = 8, b = 2, d = 2</code> ⇒ <code>b<sup>d</sup> = 4</code>. Since <code>a = 8 &gt; 4</code>, Case 3 applies ⇒ <code>O(n<sup>log<sub>2</sub> 8</sup>) = O(n<sup>3</sup>)</code>.<br>
  <em>Why distractor D is tempting but wrong:</em> Dividing <code>8 / 2 = 4</code> instead of taking <code>log<sub>2</sub> 8 = 3</code>!</li>

  <li><strong>Q4.</strong> Suppose <code>f</code> is an increasing function satisfying <code>f(n) = 4f(n / 2) + 7</code> for powers of 2. What is the best Big-O estimate of <code>f(n)</code>?<br>
  A. <code>O(log n)</code> &nbsp; · &nbsp; B. <code>O(n)</code> &nbsp; · &nbsp; C. <code>O(n log n)</code> &nbsp; · &nbsp; D. <code>O(n<sup>2</sup>)</code><br>
  <strong>Answer: D — <code>O(n<sup>2</sup>)</code>.</strong> Constant <code>7 = 7 · n<sup>0</sup></code> ⇒ <code>d = 0</code>! So <code>b<sup>d</sup> = 2<sup>0</sup> = 1</code>. Since <code>a = 4 &gt; 1</code>, Case 3 applies ⇒ <code>O(n<sup>log<sub>2</sub> 4</sup>) = O(n<sup>2</sup>)</code>.<br>
  <em>Why distractor A is tempting but wrong:</em> Seeing a constant <code>+ 7</code> and assuming "constant extra work = binary search = <code>O(log n)</code>" — that is ONLY true when <code>a = 1</code>!</li>

  <li><strong>Q5.</strong> Assume <code>f(n) = 2f(n / 2) + n</code> for powers of 2, and <code>f(32) = 224</code>. Find <code>f(1)</code>.<br>
  A. <code>1</code> &nbsp; · &nbsp; B. <code>2</code> &nbsp; · &nbsp; C. <code>4</code> &nbsp; · &nbsp; D. <code>6</code><br>
  <strong>Answer: B — <code>2</code>.</strong> Unwind for <code>n = 2<sup>k</sup></code>: <code>f(2<sup>k</sup>) = 2<sup>k</sup> · f(1) + k · 2<sup>k</sup></code>. For <code>32 = 2<sup>5</sup></code> (<code>k = 5</code>): <code>32 · f(1) + 5 · 32 = 224 ⇒ 32 · f(1) + 160 = 224 ⇒ 32 · f(1) = 64 ⇒ f(1) = 2</code>. Check: <code>f(1)=2 → f(2)=6 → f(4)=16 → f(8)=40 → f(16)=96 → f(32)=224</code>!<br>
  <em>Why distractor D is tempting but wrong:</em> Forgetting the factor <code>k = 5</code> in <code>k · 32</code> and computing <code>(224 − 32) / 32 = 6</code>!</li>

  <li><strong>Q6.</strong> A divide-and-conquer algorithm splits an input of size <code>n</code> into <code>7</code> subproblems of size <code>n / 2</code> and takes <code>O(n<sup>2</sup>)</code> time to divide and combine. What is its best Big-O time complexity?<br>
  A. <code>O(n<sup>2</sup>)</code> &nbsp; · &nbsp; B. <code>O(n<sup>2</sup> log n)</code> &nbsp; · &nbsp; C. <code>O(n<sup>log<sub>2</sub> 7</sup>)</code> &nbsp; · &nbsp; D. <code>O(n<sup>log<sub>7</sub> 2</sup>)</code><br>
  <strong>Answer: C — <code>O(n<sup>log<sub>2</sub> 7</sup>)</code>.</strong> Recurrence is <code>f(n) = 7f(n / 2) + c · n<sup>2</sup></code>. Here <code>a = 7, b = 2, d = 2</code> ⇒ <code>b<sup>d</sup> = 4</code>. Since <code>7 &gt; 4</code>, Case 3 gives <code>O(n<sup>log<sub>2</sub> 7</sup>)</code> (<code>log<sub>2</sub> 7 ≈ 2.8074</code>).<br>
  <em>Why distractor D is tempting but wrong:</em> Flipping base and argument (<code>log<sub>7</sub> 2 ≈ 0.3562 &lt; 2</code>, which is impossible since even the combine step alone costs <code>n<sup>2</sup></code>!).</li>
</ol>

<pre><code class="language-python">import math

def eval_dc(a, b, c, d, f1, k):
    val = f1
    for step in range(1, k + 1):
        n = b ** step
        val = a * val + c * (n ** d)
    return val

# Q1: f(n) = 3*f(n/2) + n^2 -&gt; a=3 &lt; b^d=4 -&gt; Case 1 -&gt; O(n^2) (Option B)
a1, b1, d1 = 3, 2, 2
assert a1 &lt; b1 ** d1
r1 = eval_dc(a1, b1, 1, d1, 1, 12) / ((2 ** 12) ** 2)
print(f"Q1 (Case 1, O(n^2) -&gt; B): a={a1} &lt; b^d={b1**d1}, f(4096)/4096^2 = {r1:.4f}")

# Q2: f(n) = 4*f(n/2) + 3*n^2 -&gt; a=4 == b^d=4 -&gt; Case 2 -&gt; O(n^2 log n) (Option C)
a2, b2, d2 = 4, 2, 2
assert a2 == b2 ** d2
r2 = eval_dc(a2, b2, 3, d2, 1, 12) / (((2 ** 12) ** 2) * 12)
print(f"Q2 (Case 2, O(n^2 log n) -&gt; C): a={a2} == b^d={b2**d2}, f(4096)/(4096^2*12) = {r2:.4f}")

# Q3: f(n) = 8*f(n/2) + n^2 -&gt; a=8 &gt; b^d=4 -&gt; Case 3 -&gt; O(n^(log_2 8)) = O(n^3) (Option A)
a3, b3, d3 = 8, 2, 2
assert a3 &gt; b3 ** d3
exp3 = math.log(a3, b3)
r3 = eval_dc(a3, b3, 1, d3, 1, 10) / ((2 ** 10) ** exp3)
print(f"Q3 (Case 3, O(n^3) -&gt; A): a={a3} &gt; b^d={b3**d3}, log2(8)={exp3:.4f}, f(1024)/1024^3 = {r3:.4f}")

# Q4: f(n) = 4*f(n/2) + 7 (constant g(n) =&gt; d=0) -&gt; a=4 &gt; 2^0=1 -&gt; Case 3 -&gt; O(n^2) (Option D)
a4, b4, d4 = 4, 2, 0
assert a4 &gt; b4 ** d4
exp4 = math.log(a4, b4)
r4 = eval_dc(a4, b4, 7, d4, 1, 10) / ((2 ** 10) ** exp4)
print(f"Q4 (d=0 trap, O(n^2) -&gt; D): a={a4} &gt; b^d={b4**d4}, log2(4)={exp4:.4f}, f(1024)/1024^2 = {r4:.4f}")

# Q5: Reverse solve f(n) = 2*f(n/2) + n, f(32) = 224 -&gt; find f(1) (Option B: 2)
# Exact formula: f(2^k) = 2^k * f(1) + k * 2^k =&gt; 32*f(1) + 5*32 = 224 =&gt; 32*f(1) = 64 =&gt; f(1) = 2
f1_q5 = (224 - 5 * 32) // 32
assert eval_dc(2, 2, 1, 1, f1_q5, 5) == 224
distractor_forget_k = (224 - 32) // 32
print(f"Q5 (Reverse solve -&gt; B): f(1) = {f1_q5}, check f(32) = {eval_dc(2, 2, 1, 1, f1_q5, 5)} (distractor forgetting k=5 gives {distractor_forget_k})")

# Q6: 7 subproblems of size n/2 + O(n^2) combine -&gt; a=7 &gt; b^d=4 -&gt; O(n^(log_2 7)) (Option C)
a6, b6, d6 = 7, 2, 2
assert a6 &gt; b6 ** d6
exp6 = math.log(a6, b6)
print(f"Q6 (7 subproblems -&gt; C): a={a6} &gt; b^d={b6**d6}, log2(7) = {exp6:.4f} (O(n^(log_2 7)))")</code></pre>
<div class="out">Q1 (Case 1, O(n^2) -&gt; B): a=3 &lt; b^d=4, f(4096)/4096^2 = 3.9050
Q2 (Case 2, O(n^2 log n) -&gt; C): a=4 == b^d=4, f(4096)/(4096^2*12) = 3.0833
Q3 (Case 3, O(n^3) -&gt; A): a=8 &gt; b^d=4, log2(8)=3.0000, f(1024)/1024^3 = 1.9990
Q4 (d=0 trap, O(n^2) -&gt; D): a=4 &gt; b^d=1, log2(4)=2.0000, f(1024)/1024^2 = 3.3333
Q5 (Reverse solve -&gt; B): f(1) = 2, check f(32) = 224 (distractor forgetting k=5 gives 6)
Q6 (7 subproblems -&gt; C): a=7 &gt; b^d=4, log2(7) = 2.8074 (O(n^(log_2 7)))</div>

<div class="callout ok"><strong>30-second exam self-check checklist:</strong><br>
1. <strong>Lower-bound sanity check:</strong> Your final Big-O answer can NEVER grow slower than <code>g(n) = n<sup>d</sup></code>! (If you got <code>O(n<sup>0.356</sup>)</code> when <code>g(n) = n<sup>2</sup></code>, you flipped <code>log<sub>b</sub> a</code>!)<br>
2. <strong>Constant <code>g(n)</code> check:</strong> Did you set <code>d = 0</code> and compute <code>b<sup>0</sup> = 1</code>?<br>
3. <strong>Reverse-solve check:</strong> Once you find <code>f(1)</code>, ALWAYS plug it forward <code>1 → b → b<sup>2</sup> → … → b<sup>k</sup></code> — it takes 10 seconds and catches 100% of sign/arithmetic slips!</div>

<h3>How it works on the job</h3>
<p>Divide-and-conquer recurrences are not classroom puzzles — they are the exact math behind the libraries you call every single day in Node.js, Java/Spring Boot, Python, and PostgreSQL:</p>
<ul>
  <li><strong>Big-integer &amp; cryptography engines (Karatsuba in production):</strong> Python's built-in <code>int</code> and Java's <code>BigInteger.multiply()</code> switch automatically from grade-school <code>O(n<sup>2</sup>)</code> multiplication to Karatsuba-style <code>O(n<sup>1.5850</sup>)</code> multiplication once operands pass a bit-length threshold. That speedup directly accelerates RSA modular exponentiation in OpenSSL and Node.js <code>crypto</code> (explore RSA internals in <a href="/courses/applied-cryptography/learn?lessonSlug=crypto-5-2-rsa">Applied Cryptography Lesson 5.2</a>).</li>
  <li><strong>Database indexes &amp; distributed query engines:</strong> A PostgreSQL B-tree index splits search space by a large branching factor <code>b</code> while descending only <strong>1</strong> path (<code>a = 1, d = 0 ⇒ O(log<sub>b</sub> n)</code>). Conversely, if a sharded query hits ALL <code>b</code> shards and merges <code>O(n)</code> rows at the coordinator (<code>a = b, d = 1</code>), you get <code>O(n log n)</code> total work — which is why architects obsess over partition pruning (reducing <code>a</code> from <code>b</code> down to <code>1</code>!).</li>
  <li><strong>Production sorting &amp; coding interviews:</strong> Merge Sort's guaranteed <code>M(n) = 2M(n/2) + n = O(n log n)</code> powers external disk sorting in databases and forms half of <strong>Timsort</strong> (used inside Python <code>list.sort()</code>, Java <code>Arrays.sort(Object[])</code>, and V8's <code>Array.prototype.sort</code>). To master how these algorithms appear in FPT Software / big-tech coding rounds, continue into <a href="/academy/courses/data-structures-and-algorithms">CSD201 (Data Structures &amp; Algorithms)</a> and <a href="/courses/dsa-interview/learn?lessonSlug=dsa-0-1-big-o">DSA Interview Lesson 0.1 (Big-O)</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-1-co-ban">Lesson 4.1 (Binary Search)</a>, and <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-3-sap-xep">Lesson 1.3 (Sorting)</a>.</li>
</ul>

<div class="note-ct"><strong>Real-world context on cuongthai.com (hypothetical numbers):</strong> Suppose cuongthai.com stores <code>1,048,576</code> (<code>= 2<sup>20</sup></code>) sorted quiz-submission timestamps in an index. Looking up one submission with binary search follows <code>f(n) = f(n / 2) + 2</code> ⇒ at most <code>2 · 20 + 2 = 42</code> comparisons — instant! Meanwhile, exporting and sorting <code>65,536</code> (<code>= 2<sup>16</sup></code>) rows via Merge Sort follows <code>M(n) = 2M(n / 2) + n</code> ⇒ around <code>65,536 × 16 = 1,048,576</code> comparisons, still finishing in milliseconds. If a careless helper accidentally recopied the whole array inside a 4-way recursion (<code>a = 4, b = 2, d = 1 ⇒ O(n<sup>2</sup>)</code>), those same <code>65,536</code> rows would blow up to <code>4.29 billion</code> operations and time out the Node.js event loop!</div>

<p><strong>Attacker / performance-incident angle — breaking the balanced split:</strong> Why do naive Quicksort implementations fail under adversarial inputs? On random data, Quicksort splits roughly in half: <code>T(n) = 2T(n / 2) + n = O(n log n)</code>. But an attacker who knows you pick the first or last element as pivot can send a crafted "anti-quicksort" payload that splits <code>n</code> into <code>n − 1</code> and <code>0</code>! The recurrence collapses from <strong>divide-and-conquer</strong> into <strong>subtract-and-conquer</strong> <code>T(n) = T(n − 1) + n = O(n<sup>2</sup>)</code> — turning a millisecond API request into a CPU Denial-of-Service (Algorithmic Complexity DoS). Defense: never roll naive first-pivot Quicksort in production; use standard library sorts (Timsort / Introsort / randomized pivot) that guarantee <code>O(n log n)</code> worst-case bounds.</p>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"Both Binary Search and Merge Sort cut the array in half at every step. Why is Binary Search <code>O(log n)</code> while Merge Sort is <code>O(n log n)</code>?"</strong><br>
  <em>Concise answer:</em> Binary Search discards one half and recurses on only <code>a = 1</code> subproblem with <code>O(1)</code> extra work (<code>d = 0</code>), giving <code>f(n) = f(n/2) + c</code> ⇒ <code>a = 1 = 2<sup>0</sup></code> ⇒ <code>O(log n)</code>. Merge Sort must sort BOTH halves (<code>a = 2</code>) and spend <code>O(n)</code> merging them (<code>d = 1</code>), giving <code>M(n) = 2M(n/2) + n</code> ⇒ <code>a = 2 = 2<sup>1</sup></code> ⇒ <code>O(n log n)</code>.</li>
  <li><strong>"If I change Merge Sort to split the array into 3 equal parts (<code>3M(n / 3) + c·n</code>), does its Big-O complexity improve?"</strong><br>
  <em>Concise answer:</em> No! With <code>a = 3, b = 3, d = 1</code>, we still have <code>a = b<sup>d</sup> = 3</code> (Case 2 of the Master Theorem), so complexity stays <code>O(n log n)</code>. Splitting into 3 reduces tree height from <code>log<sub>2</sub> n</code> to <code>log<sub>3</sub> n</code>, which is only a constant factor, while 3-way merging adds slightly more comparisons per element.</li>
  <li><strong>"You wrote a recursive function that calls itself twice on size <code>n / 2</code> and does an <code>O(n<sup>2</sup>)</code> loop before returning. What is its runtime, and why?"</strong><br>
  <em>Concise answer:</em> The recurrence is <code>T(n) = 2T(n/2) + c·n<sup>2</sup></code>. Here <code>a = 2 &lt; b<sup>d</sup> = 2<sup>2</sup> = 4</code> (Case 1 of the Master Theorem), so the runtime is <strong><code>O(n<sup>2</sup>)</code></strong> — the top-level <code>n<sup>2</sup></code> loop dominates because work shrinks by half at each level (<code>n<sup>2</sup> + n<sup>2</sup>/2 + n<sup>2</sup>/4 + … &lt; 2n<sup>2</sup></code>).</li>
</ol>

<h3>★ Advanced (beyond the syllabus)</h3>
<div class="callout warn"><strong>Beyond FLM syllabus — NOT tested on MAD101 exams:</strong> Everything below is extra depth for future DSA/algorithm courses; MAD101 exams stick strictly to Rosen's Theorem 1 &amp; Theorem 2 above.</div>
<ul>
  <li><strong>When <code>g(n)</code> has a <code>log</code> factor (CLRS Extended Master Theorem):</strong> Rosen's Master Theorem requires <code>g(n) = c · n<sup>d</sup></code>, so it cannot directly classify <code>T(n) = 2T(n / 2) + n · log n</code>. Using the recursion tree directly, level <code>j</code> does roughly <code>n · log(n / 2<sup>j</sup>)</code> work, and summing over <code>log<sub>2</sub> n</code> levels gives <strong><code>Θ(n · (log n)<sup>2</sup>)</code></strong>! In general, when <code>a = b<sup>d</sup></code> and <code>g(n) = Θ(n<sup>d</sup> · (log n)<sup>p</sup>)</code> with <code>p &gt; −1</code>, the bound picks up ONE extra log factor: <code>Θ(n<sup>d</sup> · (log n)<sup>p+1</sup>)</code>.</li>
  <li><strong>Unequal splits (Akra–Bazzi intuition):</strong> What about <code>T(n) = T(n / 3) + T(2n / 3) + n</code> (like Quicksort with a consistent 1/3 vs. 2/3 split)? Notice every full level still sums to <code>(1/3)n + (2/3)n = n</code>, and the deepest branch has height <code>log<sub>3/2</sub> n = O(log n)</code> — so it is STILL <strong><code>Θ(n log n)</code></strong>!</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <p>Solve all 4 problems <strong>by hand on paper FIRST</strong>, then write or run a quick Python script (review Python recursion in <a href="/courses/python/learn?lessonSlug=py-2-1-ham">Python Lesson 2.1</a> if needed) to check every single answer against the target outputs below.</p>
  <ol>
    <li><strong>Hand unwinding (<code>n = 2<sup>k</sup></code>):</strong> Unwind <code>f(n) = 2f(n / 2) + 3</code> with <code>f(1) = 5</code> to find the exact closed-form formula for <code>n = 2<sup>k</sup></code> (check it with Theorem 1 too!). Compute <code>f(8)</code> and <code>f(64)</code>. <em>(Target: <code>f(n) = 8n − 3</code>; <code>f(8) = 61</code>, <code>f(64) = 509</code>.)</em></li>
    <li><strong>Master Theorem 3-case drill:</strong> Classify each increasing function using Rosen's Master Theorem (write <code>a, b, d, b<sup>d</sup></code> and the Case number):<br>
      (a) <code>f(n) = 2f(n / 4) + n</code> &nbsp; · &nbsp; (b) <code>f(n) = 3f(n / 3) + 4n</code> &nbsp; · &nbsp; (c) <code>f(n) = 5f(n / 2) + n<sup>2</sup></code>.<br>
      <em>(Targets: (a) Case 1 ⇒ <code>O(n)</code>; (b) Case 2 ⇒ <code>O(n log n)</code>; (c) Case 3 ⇒ <code>O(n<sup>log<sub>2</sub> 5</sup>) ≈ O(n<sup>2.3219</sup>)</code>.)</em></li>
    <li><strong>FE-style reverse solve:</strong> Given <code>f(n) = 2f(n / 3) + 5</code> and <code>f(81) = 155</code>, find <code>f(1)</code> and verify forward <code>f(1) → f(3) → f(9) → f(27) → f(81)</code>. <em>(Target: <code>f(1) = 5</code>; chain <code>5, 15, 35, 75, 155</code>.)</em></li>
    <li><strong>4-bit Fast Integer Multiplication by hand:</strong> Multiply <code>a = 14 = (1110)<sub>2</sub></code> and <code>b = 9 = (1001)<sub>2</sub></code> using Rosen 8.3's 3-product identity. Write <code>A<sub>1</sub>, A<sub>0</sub>, B<sub>1</sub>, B<sub>0</sub></code> and <code>P<sub>1</sub>, P<sub>2</sub>, P<sub>3</sub></code> explicitly. <em>(Target: <code>P<sub>1</sub> = 6, P<sub>2</sub> = −1, P<sub>3</sub> = 2</code> ⇒ <code>20(6) + 4(−1) + 5(2) = 126</code>.)</em></li>
  </ol>
  <p><strong>Done when:</strong> Your hand calculations match every target value above, AND your Python check prints the exact same numbers with all <code>assert</code> statements passing (output shown below).</p>
</div>

<pre><code class="language-python">import math

# Practice 1: Unwind f(n) = 2*f(n/2) + 3, f(1) = 5 for n = 2^k
# Closed form (Theorem 1): f(n) = (5 + 3/(2-1))*n - 3/(2-1) = 8*n - 3
def p1_rec(n):
    return 5 if n == 1 else 2 * p1_rec(n // 2) + 3

print("=== Practice 1: f(n) = 2*f(n/2) + 3, f(1) = 5 ===")
for k in [0, 1, 2, 3, 6]:
    n = 2 ** k
    v = p1_rec(n)
    assert v == 8 * n - 3
    print(f"n = {n:2d}: f(n) = {v:3d} (= 8*{n} - 3)")

# Practice 2: Classify 3 recurrences by Rosen's Master Theorem
print()
print("=== Practice 2: Master Theorem classification ===")
cases = [
    ("2(a) f(n) = 2f(n/4) + n", 2, 4, 1, "Case 1 (2 &lt; 4) =&gt; O(n)"),
    ("2(b) f(n) = 3f(n/3) + 4n", 3, 3, 1, "Case 2 (3 = 3) =&gt; O(n log n)"),
    ("2(c) f(n) = 5f(n/2) + n^2", 5, 2, 2, "Case 3 (5 &gt; 4) =&gt; O(n^(log_2 5))"),
]
for name, a, b, d, verdict in cases:
    bd = b ** d
    log_ba = math.log(a, b)
    print(f"{name}: a={a}, b^d={bd}, log_b(a)={log_ba:.4f} -&gt; {verdict}")

# Practice 3: Reverse solve f(n) = 2*f(n/3) + 5, f(81) = 155 =&gt; find f(1)
def p3_forward(f1):
    vals = {1: f1}
    for n in [3, 9, 27, 81]:
        vals[n] = 2 * vals[n // 3] + 5
    return vals

f1_p3 = (155 + 5) // 16 - 5
vals_p3 = p3_forward(f1_p3)
assert vals_p3[81] == 155
print()
print("=== Practice 3: f(n) = 2*f(n/3) + 5, f(81) = 155 ===")
print(f"f(1) = {f1_p3} | Check: " + ", ".join(f"f({n})={vals_p3[n]}" for n in [1, 3, 9, 27, 81]))

# Practice 4: Fast Integer Multiplication on 4-bit integers 14 * 9
a, b, half = 14, 9, 2
A1, A0 = a &gt;&gt; half, a &amp; 3
B1, B0 = b &gt;&gt; half, b &amp; 3
P1 = A1 * B1
P2 = (A1 - A0) * (B0 - B1)
P3 = A0 * B0
total = 20 * P1 + 4 * P2 + 5 * P3
assert total == a * b
print()
print("=== Practice 4: 4-bit Fast Mult for 14 * 9 ===")
print(f"A1={A1}, A0={A0}, B1={B1}, B0={B0} | P1={P1}, P2={P2}, P3={P3} | Result = {total} (= 14*9)")</code></pre>
<div class="out">=== Practice 1: f(n) = 2*f(n/2) + 3, f(1) = 5 ===
n =  1: f(n) =   5 (= 8*1 - 3)
n =  2: f(n) =  13 (= 8*2 - 3)
n =  4: f(n) =  29 (= 8*4 - 3)
n =  8: f(n) =  61 (= 8*8 - 3)
n = 64: f(n) = 509 (= 8*64 - 3)

=== Practice 2: Master Theorem classification ===
2(a) f(n) = 2f(n/4) + n: a=2, b^d=4, log_b(a)=0.5000 -&gt; Case 1 (2 &lt; 4) =&gt; O(n)
2(b) f(n) = 3f(n/3) + 4n: a=3, b^d=3, log_b(a)=1.0000 -&gt; Case 2 (3 = 3) =&gt; O(n log n)
2(c) f(n) = 5f(n/2) + n^2: a=5, b^d=4, log_b(a)=2.3219 -&gt; Case 3 (5 &gt; 4) =&gt; O(n^(log_2 5))

=== Practice 3: f(n) = 2*f(n/3) + 5, f(81) = 155 ===
f(1) = 5 | Check: f(1)=5, f(3)=15, f(9)=35, f(27)=75, f(81)=155

=== Practice 4: 4-bit Fast Mult for 14 * 9 ===
A1=3, A0=2, B1=2, B0=1 | P1=6, P2=-1, P3=2 | Result = 126 (= 14*9)</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Divide-and-conquer algorithm</span><span class="v">An algorithm that splits a problem of size <code>n</code> into smaller instances of size <code>n / b</code>, solves <code>a</code> of them recursively, and combines their answers.</span></div>
  <div class="kv"><span class="k">Divide-and-conquer recurrence</span><span class="v">An equation of the form <code>f(n) = a · f(n / b) + g(n)</code> modelling the operation count of a divide-and-conquer algorithm.</span></div>
  <div class="kv"><span class="k">Master Theorem (Rosen 8.3)</span><span class="v">Theorem giving the Big-O growth of increasing <code>f(n) = a·f(n/b) + c·n<sup>d</sup></code> by comparing <code>a</code> against <code>b<sup>d</sup></code> (three cases).</span></div>
  <div class="kv"><span class="k">Recursion tree</span><span class="v">Visual level-by-level breakdown showing total work <code>c · n<sup>d</sup> · (a / b<sup>d</sup>)<sup>j</sup></code> at depth <code>j</code>, explaining why the 3 Master Theorem cases emerge.</span></div>
  <div class="kv"><span class="k">Fast integer multiplication</span><span class="v">Algebraic trick replacing 4 half-size multiplications with 3 (<code>f(n) = 3f(n/2) + c·n</code>), cutting runtime from <code>O(n<sup>2</sup>)</code> to <code>O(n<sup>log<sub>2</sub> 3</sup>) ≈ O(n<sup>1.5850</sup>)</code>.</span></div>
  <div class="kv"><span class="k">Critical exponent <code>log<sub>b</sub> a</code></span><span class="v">Exponent governing leaf growth (<code>a<sup>log<sub>b</sub> n</sup> = n<sup>log<sub>b</sub> a</sup></code>); dominates whenever <code>a &gt; b<sup>d</sup></code> (Case 3).</span></div>
  <div class="kv"><span class="k">Iterative unwinding</span><span class="v">Substituting <code>n = b<sup>k</sup></code> repeatedly down to <code>f(1)</code> to derive exact formulas or solve backwards for <code>f(1)</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Divide-and-conquer form:</strong> <code>f(n) = a · f(n / b) + g(n)</code> splits size <code>n</code> by factor <code>b</code> into <code>a</code> recursive subproblems plus <code>g(n)</code> divide/combine work — fundamentally different from subtract-and-conquer (<code>n − 1</code>) in Lesson 6.4.</li>
  <li><strong>Three flagship Rosen 8.3 models:</strong> Binary Search <code>f(n) = f(n / 2) + 2 ⇒ O(log n)</code>; Merge Sort <code>M(n) = 2M(n / 2) + n ⇒ O(n log n)</code>; Fast Integer Multiplication <code>f(n) = 3f(n / 2) + c·n ⇒ O(n<sup>log<sub>2</sub> 3</sup>) ≈ O(n<sup>1.5850</sup>)</code>.</li>
  <li><strong>Rosen's Master Theorem (<code>f(n) = a·f(n/b) + c·n<sup>d</sup></code>, increasing <code>f</code>):</strong> Compare <code>a</code> with <code>b<sup>d</sup></code> — if <code>a &lt; b<sup>d</sup></code> then <code>O(n<sup>d</sup>)</code>; if <code>a = b<sup>d</sup></code> then <code>O(n<sup>d</sup> log n)</code>; if <code>a &gt; b<sup>d</sup></code> then <code>O(n<sup>log<sub>b</sub> a</sup>)</code>.</li>
  <li><strong>Intuition via geometric ratio <code>r = a / b<sup>d</sup></code>:</strong> <code>r &lt; 1</code> means root dominates; <code>r = 1</code> means all <code>log<sub>b</sub> n</code> levels tie; <code>r &gt; 1</code> means the <code>n<sup>log<sub>b</sub> a</sup></code> leaves dominate.</li>
  <li><strong>Watch the top traps:</strong> Constant <code>g(n) = c</code> means <code>d = 0</code> (so <code>b<sup>0</sup> = 1</code>); always compare <code>a</code> vs. <code>b<sup>d</sup></code> (not <code>b</code>); never flip <code>log<sub>b</sub> a</code>; never force Master Theorem onto <code>f(n − 1)</code>.</li>
  <li><strong>For exact-value FE questions:</strong> Set <code>f(1) = x</code>, iterate up <code>1 → b → b<sup>2</sup> → … → b<sup>k</sup></code>, solve linearly for <code>x</code>, and plug forward to double-check.</li>
</ul>

<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Free lecture notes and worked problems on divide-and-conquer recurrences, Master Theorem, and Akra–Bazzi.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/bisect.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Python Docs — bisect (Array bisection / binary search)</span><span class="lc-sub">Official Python standard-library implementation of O(log n) binary search on sorted sequences.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101&amp;kind=PT" target="_blank" rel="noopener">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">MAD101 Exam Room — Practice Progress Tests &amp; Final Exams</span><span class="lc-sub">Drill real MAD101 PT2 and FE questions on divide-and-conquer recurrences and Big-O under timed conditions.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-6-lab" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Next: Lesson 6.6 — Chapter 6 Exercises &amp; Project Milestone 6</span><span class="lc-sub">Apply counting rules, recurrence modelling, and the Master Theorem to graded problems and your discrete-toolkit module.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAD101 · Chương 6 · Bài 6.5 · Rosen 8.3 · FLM 7.3 (Buổi 35–36, PT2 &amp; FE)</span>
<h2>Truy hồi chia để trị và định lý thợ (Master Theorem): đoán tốc độ thuật toán tách đôi trong mười giây</h2>
<p class="lead">Ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-4-he-thuc-truy-hoi">Bài 6.4</a>, mọi hệ thức truy hồi đều thu nhỏ cỡ bài toán bằng <strong>phép trừ</strong> — từ <code>n</code> xuống <code>n − 1</code> hoặc <code>n − 2</code>. Nhưng các thuật toán nhanh trên máy tính hiếm khi gặm nhấm từng phần tử một; chúng <strong>chia nhỏ</strong> bài toán đi <code>b</code> lần — chặt <code>n</code> phần tử thành hai nửa (<code>n / 2</code>) hoặc ba phần (<code>n / 3</code>), giải đệ quy <code>a</code> bài toán con nhỏ hơn, rồi ghép đáp án lại. Phủ trọn <strong>Kenneth Rosen mục 8.3</strong> (<em>Divide-and-Conquer Algorithms and Recurrence Relations</em> — bản 6 là <strong>mục 7.3</strong>, khớp thẳng <strong>FLM mục 7.3, Buổi 35–36, CLO6</strong>, thi trong <strong>Progress Test 2</strong> và <strong>Final Exam</strong>), bài này giúp bạn tự lập truy hồi chia để trị cho tìm nhị phân, Merge Sort và nhân số nguyên nhanh, lặp tay với <code>n = 2<sup>k</sup></code>, nắm bản chất <strong>định lý thợ (Master Theorem)</strong> đúng phát biểu của Rosen để không học vẹt, và kiểm chứng tốc độ tăng bằng Python chạy thật.</p>

<div class="callout warn"><strong>Ánh xạ giáo trình &amp; phạm vi thi (FLM sylID 13144 ↔ Kenneth Rosen):</strong> Bài này ứng với <strong>FLM mục 7.3 (Divide-and-Conquer Recurrences) = Rosen bản 7 mục 8.3 (bản 6 mục 7.3), Buổi 35–36, CLO6</strong>, nằm trong <strong>Progress Test 2 (Buổi 38)</strong> và <strong>Final Exam (FE)</strong> — KHÔNG thuộc PT1. Như đã nhắc ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-4-he-thuc-truy-hoi">Bài 6.4</a>, syllabus FLM của FPTU đi thẳng từ Rosen 8.1 sang Rosen 8.3 (bỏ Rosen 8.2). Học xong bài này, bạn sẽ gom toàn bộ Chương 6 ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-6-lab">Bài 6.6 (🧪 Bài tập chương 6 + 🛠 Mốc dự án 6)</a>.</div>

<h3>1. Truy hồi chia để trị là gì — khác gì với truy hồi ở Bài 6.4?</h3>
<p>Hình dung bạn phụ giảng viên FPTU tìm bài thi của MỘT sinh viên trong xấp <code>1,024</code> tờ giấy thi đã xếp theo mã số sinh viên. Nếu lật từng tờ từ trên xuống, mỗi bước cỡ xấp giấy giảm đi <strong>1</strong> (<code>n → n − 1</code>) — xấu nhất lật đủ <code>1,024</code> tờ. Nhưng nếu bạn chia đôi xấp giấy, liếc tờ chính giữa rồi vứt bỏ hẳn nửa không chứa mã số đó, cỡ bài toán giảm <strong>2 lần</strong> mỗi bước (<code>n → n / 2</code>) — chỉ cần đúng <code>10</code> nhát chia là còn 1 tờ! Giờ đổi sang việc khó hơn: <em>sắp xếp</em> cả <code>1,024</code> tờ bị xáo trộn. Bạn tách xấp giấy làm đôi, đưa CẢ HAI nửa cho hai bạn cùng lớp sắp xếp, rồi trộn hai xấp đã sắp thành một xấp duy nhất. Cả hai cách làm đó đều chạy theo đúng một nhịp ba bước gọi là <strong>chia để trị (divide-and-conquer)</strong>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Pha 1 · Chia (Divide)</span><span class="lz-t">Thu nhỏ đi <code>b</code> lần</span><span class="lz-d">Tách bài toán cỡ <code>n</code> thành các bài toán con cỡ <code>n / b</code> (ví dụ chia đôi thì <code>b = 2</code>, chia ba thì <code>b = 3</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Pha 2 · Trị (Conquer)</span><span class="lz-t">Giải đệ quy <code>a</code> bài con</span><span class="lz-d">Gọi đệ quy giải <code>a</code> bài con đó. Mỗi bài tốn <code>f(n / b)</code> phép toán, nên tổng phần đệ quy tốn <code>a · f(n / b)</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Pha 3 · Gộp (Combine)</span><span class="lz-t">Trả thêm chi phí <code>g(n)</code></span><span class="lz-d">Tốn <code>g(n)</code> phép toán để tách dữ liệu ban đầu và ghép kết quả của <code>a</code> bài con thành đáp án cho cỡ <code>n</code>.</span></div>
</div>

<p>Gom cả ba pha thành một dòng toán học, ta thu được <strong>hệ thức truy hồi chia để trị (divide-and-conquer recurrence relation)</strong> tổng quát trong Rosen 8.3:</p>

<div class="formula"><span class="lbl">Hệ thức truy hồi chia để trị tổng quát (Rosen 8.3 / bản 6 mục 7.3)</span><strong><code>f(n) = a · f(n / b) + g(n)</code></strong><br><em>Điều kiện áp dụng (khi mô hình hoá thuật toán):</em> <code>a ≥ 1</code> là số bài toán con được giải đệ quy; <code>b &gt; 1</code> (số nguyên <code>b ≥ 2</code>) là hệ số chia nhỏ kích thước; <code>g(n)</code> là chi phí chia và gộp ngoài đệ quy. Công thức dùng khi <code>n</code> chia hết cho <code>b</code> (đặc biệt khi <code>n = b<sup>k</sup></code>).</div>

<div class="kv-grid">
  <div class="kv"><span class="k"><code>f(n)</code> (số phép toán)</span><span class="v">Đọc thành lời: <em>"f của n"</em> — tổng số phép toán cơ bản (so sánh, phép toán bit…) mà thuật toán cần cho đầu vào cỡ <code>n</code>.</span></div>
  <div class="kv"><span class="k"><code>a</code> (branching factor — hệ số phân nhánh)</span><span class="v">Số bài toán con thật sự bị gọi đệ quy ở mỗi bước (ví dụ: tìm nhị phân <code>a = 1</code>, Merge Sort <code>a = 2</code>, nhân số nguyên nhanh <code>a = 3</code>).</span></div>
  <div class="kv"><span class="k"><code>b</code> (shrink factor — hệ số thu nhỏ)</span><span class="v">Mỗi bài toán con nhỏ đi bao nhiêu lần (<code>n / b</code>). Trong định lý thợ của Rosen, <code>b</code> luôn là số nguyên <code>b &gt; 1</code>.</span></div>
  <div class="kv"><span class="k"><code>g(n)</code> (chi phí chia &amp; gộp)</span><span class="v">Đọc là <em>"g của n"</em> — phần việc làm NGOÀI lời gọi đệ quy ở tầng hiện tại. Trong định lý thợ của Rosen, <code>g(n) = c · n<sup>d</sup></code>.</span></div>
  <div class="kv"><span class="k"><code>log<sub>b</sub> a</code> (lô-ga-rít)</span><span class="v">Đọc thành lời: <em>"lốc cơ số b của a"</em> — số mũ cần nâng <code>b</code> lên để được <code>a</code> (tức <code>b<sup>log<sub>b</sub> a</sup> = a</code>). Ví dụ: <code>log<sub>2</sub> 8 = 3</code> vì <code>2<sup>3</sup> = 8</code>; <code>log<sub>2</sub> 3 ≈ 1.5850</code>.</span></div>
</div>

<p>Đặt hai họ truy hồi cạnh nhau để vào phòng thi bạn KHÔNG BAO GIỜ nhận nhầm:</p>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Trừ dần — Bài 6.4 (Rosen 8.1)</th><th>Chia để trị — Bài 6.5 (Rosen 8.3)</th></tr>
  </thead>
  <tbody>
    <tr><td>Kích thước giảm thành</td><td><code>n − 1, n − 2, …</code> (phép trừ)</td><td><code>n / b</code> với <code>b ≥ 2</code> (phép chia)</td></tr>
    <tr><td>Độ sâu tới cỡ 1</td><td><code>n</code> bước (tuyến tính)</td><td><code>log<sub>b</sub> n</code> bước (lô-ga-rít!)</td></tr>
    <tr><td>Ví dụ kinh điển</td><td>Tháp Hà Nội <code>H<sub>n</sub> = 2H<sub>n−1</sub> + 1</code>, Fibonacci</td><td>Tìm nhị phân, Merge Sort, Nhân số nguyên nhanh</td></tr>
    <tr><td>Dùng định lý thợ được không?</td><td><strong>KHÔNG!</strong> (Cấm áp định lý thợ cho <code>n − 1</code>!)</td><td><strong>ĐƯỢC</strong>, khi <code>g(n) = c · n<sup>d</sup></code> và <code>f</code> tăng</td></tr>
  </tbody>
</table>

<h3>2. Ba thuật toán chia để trị kinh điển trong Rosen 8.3 (và hai người anh em hay gặp)</h3>
<p>Trước khi mở định lý thợ, ta tự dựng truy hồi từ chính ý tưởng của ba thuật toán có tên trong đề cương — để bạn thấy rõ từng con số <code>a</code>, <code>b</code>, <code>g(n)</code> từ đâu mà ra.</p>

<h4>Thuật toán A — Tìm kiếm nhị phân (Binary Search — Rosen 8.3 &amp; Bài 3.2 / 5.5)</h4>
<p><strong>Ý tưởng:</strong> Cho danh sách đã sắp xếp gồm <code>n</code> số nguyên và giá trị cần tìm <code>x</code>. So <code>x</code> với phần tử giữa <code>a<sub>m</sub></code> để bỏ hẳn MỘT NỬA danh sách, chỉ tiếp tục trên <strong>1</strong> nửa cỡ <code>n / 2</code>. Do đó <strong><code>a = 1</code></strong> và <strong><code>b = 2</code></strong>.</p>
<p><strong>Vì sao Rosen viết <code>+ 2</code>:</strong> Xem lại mã giả tìm nhị phân lặp của Rosen ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-2-thuat-toan-ma-gia">Bài 3.2</a> (<code>while i &lt; j</code>, rồi <code>if x &gt; a<sub>m</sub></code>). Mỗi vòng chặt đôi thực hiện đúng <strong>2 phép so sánh</strong>: một phép kiểm tra điều kiện lặp <code>i &lt; j</code>, và một phép so sánh <code>x &gt; a<sub>m</sub></code>. Do đó, khi <code>n</code> chẵn:</p>
<div class="formula"><span class="lbl">Truy hồi của Tìm kiếm nhị phân (Rosen 8.3)</span><strong><code>f(n) = f(n / 2) + 2</code></strong> &nbsp; (khi <code>n</code> chẵn)<br>Tham số: <code>a = 1, &nbsp; b = 2, &nbsp; g(n) = 2 = 2 · n<sup>0</sup></code> (tức <code>c = 2, d = 0</code>)<br>Kết quả: <strong><code>f(n)</code> là <code>O(log n)</code></strong></div>
<div class="callout warn"><strong>Lưu ý quan trọng cho đề thi FPTU về Tìm nhị phân (<code>+ 2</code> hay <code>+ 1</code>):</strong> Rosen 8.3 đếm CẢ hai phép so sánh (kiểm vòng lặp <code>i &lt; j</code> và so phần tử <code>x &gt; a<sub>m</sub></code>) nên ra <code>f(n) = f(n / 2) + 2</code>. Tuy nhiên, một số câu ngân hàng đề chỉ đếm <em>phép so sánh giữa các phần tử</em> (<code>x &gt; a<sub>m</sub></code>, bỏ qua <code>i &lt; j</code>) nên viết <code>f(n) = f(n / 2) + 1</code> (tức <code>a = 1, b = 1</code> trong dạng <code>a·f(n/2) + b</code>)! Khi gặp câu hỏi này, đọc kỹ câu chữ đề bài; còn về độ phức tạp thì CẢ HAI đều có <code>a = 1, d = 0</code> nên đều ra <strong><code>O(log n)</code></strong>!</div>

<h4>Thuật toán B — Sắp xếp trộn (Merge Sort — Rosen 8.3 &amp; Bài 5.5)</h4>
<p><strong>Ý tưởng:</strong> Ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-5-thuat-toan-de-quy">Bài 5.5</a>, bạn đã chạy tay Merge Sort từng bước: chặt danh sách <code>n</code> phần tử thành <strong>2</strong> nửa cỡ <code>n / 2</code>, đệ quy sắp xếp <strong>cả hai</strong> nửa (<code>a = 2, b = 2</code>), rồi trộn hai nửa đã sắp thành một danh sách. Theo Bổ đề 1 (Rosen 5.4), trộn hai danh sách cỡ <code>n / 2</code> tốn tối đa <code>(n / 2) + (n / 2) − 1 = n − 1</code> phép so sánh — chặn trên gọn đẹp bởi <code>g(n) = n</code>:</p>
<div class="formula"><span class="lbl">Truy hồi của Merge Sort (Rosen 8.3)</span><strong><code>M(n) = 2 · M(n / 2) + n</code></strong> &nbsp; (chặn trên gọn; số phép so sánh xấu nhất chính xác là <code>M*(n) = 2 · M*(n / 2) + n − 1</code>)<br>Tham số: <code>a = 2, &nbsp; b = 2, &nbsp; g(n) = 1 · n<sup>1</sup></code> (tức <code>c = 1, d = 1</code>)<br>Kết quả: <strong><code>M(n)</code> là <code>O(n log n)</code></strong></div>
<p><strong>"Nếu… thì sao?"</strong> Nếu bạn cải tiến Merge Sort thành chia làm <strong>3</strong> phần bằng nhau rồi trộn 3 chiều trong <code>O(n)</code> (<code>M(n) = 3·M(n/3) + c·n</code>) thì có nhanh hơn về bậc Big-O không? Ta có <code>a = 3, b = 3, d = 1</code> ⇒ <code>a = b<sup>d</sup> = 3</code> ⇒ VẪN LÀ <code>O(n log n)</code>! Đổi từ chia 2 sang chia 3 chỉ đổi cơ số lô-ga-rít từ <code>log<sub>2</sub> n</code> sang <code>log<sub>3</sub> n</code>, tức khác nhau đúng một hằng số (<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-3-big-o-omega-theta">Bài 3.3</a>).</p>

<h4>Thuật toán C — Nhân số nguyên nhanh (Fast Multiplication of Integers — Rosen 8.3, ý tưởng Karatsuba)</h4>
<p><strong>Bài toán:</strong> Cần nhân hai số nguyên lớn có <code>2n</code> bit là <code>a</code> và <code>b</code> (đúng phép tính diễn ra bên trong mã hoá RSA!). Cách nhân đặt tính ở tiểu học nhân từng bit của <code>a</code> với từng bit của <code>b</code>: tốn <strong><code>O(n<sup>2</sup>)</code></strong> phép toán bit. Chia để trị có phá vỡ được rào <code>O(n<sup>2</sup>)</code> không?</p>
<p>Chặt mỗi số <code>2n</code> bit làm hai nửa <code>n</code> bit (nửa cao và nửa thấp):</p>
<p><code>a = 2<sup>n</sup> · A<sub>1</sub> + A<sub>0</sub></code> &nbsp; và &nbsp; <code>b = 2<sup>n</sup> · B<sub>1</sub> + B<sub>0</sub></code>.</p>
<p>Nếu nhân phân phối bình thường:</p>
<p><code>ab = 2<sup>2n</sup> · A<sub>1</sub>B<sub>1</sub> + 2<sup>n</sup> · (A<sub>1</sub>B<sub>0</sub> + A<sub>0</sub>B<sub>1</sub>) + A<sub>0</sub>B<sub>0</sub></code>.</p>
<p>Đếm xem có bao nhiêu phép nhân cỡ <code>n</code> bit: có tới <strong>4</strong> phép nhân (<code>A<sub>1</sub>B<sub>1</sub>, A<sub>1</sub>B<sub>0</sub>, A<sub>0</sub>B<sub>1</sub>, A<sub>0</sub>B<sub>0</sub></code>), cộng thêm các phép dịch bit và phép cộng tốn <code>C · n</code> phép toán bit ⇒ <code>f(2n) = 4 · f(n) + C · n</code>. Mục 4 sẽ cho thấy <code>a = 4, b = 2, d = 1</code> ra <code>O(n<sup>log<sub>2</sub> 4</sup>) = O(n<sup>2</sup>)</code> — chia xong chẳng nhanh hơn chút nào!</p>
<p><strong>Bước ngoặt đại số (Rosen 8.3):</strong> Để ý rằng ta KHÔNG cần riêng lẻ <code>A<sub>1</sub>B<sub>0</sub></code> và <code>A<sub>0</sub>B<sub>1</sub></code> — ta chỉ cần TỔNG <code>A<sub>1</sub>B<sub>0</sub> + A<sub>0</sub>B<sub>1</sub></code>! Viết lại <code>ab</code> bằng đẳng thức kỳ diệu sau:</p>
<div class="formula"><span class="lbl">Đẳng thức &amp; Truy hồi Nhân số nguyên nhanh (Rosen 8.3)</span><strong><code>ab = (2<sup>2n</sup> + 2<sup>n</sup>) · A<sub>1</sub>B<sub>1</sub> + 2<sup>n</sup> · (A<sub>1</sub> − A<sub>0</sub>)(B<sub>0</sub> − B<sub>1</sub>) + (2<sup>n</sup> + 1) · A<sub>0</sub>B<sub>0</sub></code></strong><br><br>Chỉ cần đúng <strong>3</strong> phép nhân đệ quy cỡ <code>n</code> bit: <code>P<sub>1</sub> = A<sub>1</sub>B<sub>1</sub></code>, &nbsp; <code>P<sub>2</sub> = (A<sub>1</sub> − A<sub>0</sub>)(B<sub>0</sub> − B<sub>1</sub>)</code>, &nbsp; <code>P<sub>3</sub> = A<sub>0</sub>B<sub>0</sub></code><br>Truy hồi (cho số <code>2n</code> bit): <strong><code>f(2n) = 3 · f(n) + C · n</code></strong> &nbsp; ⇔ &nbsp; <strong><code>f(n) = 3 · f(n / 2) + c · n</code></strong> &nbsp; (<code>c = C / 2</code>)<br>Kết quả: <strong><code>f(n)</code> là <code>O(n<sup>log<sub>2</sub> 3</sup>) ≈ O(n<sup>1.5850</sup>)</code></strong></div>
<p><strong>Tự kiểm đại số ngay tại chỗ (đừng tin công thức khi chưa nhân bung!):</strong> Bung tích ở giữa:</p>
<p><code>(A<sub>1</sub> − A<sub>0</sub>)(B<sub>0</sub> − B<sub>1</sub>) = A<sub>1</sub>B<sub>0</sub> − A<sub>1</sub>B<sub>1</sub> − A<sub>0</sub>B<sub>0</sub> + A<sub>0</sub>B<sub>1</sub></code>.</p>
<p>Nhân với <code>2<sup>n</sup></code> rồi cộng thêm <code>2<sup>n</sup> · A<sub>1</sub>B<sub>1</sub></code> (từ hạng tử đầu) và <code>2<sup>n</sup> · A<sub>0</sub>B<sub>0</sub></code> (từ hạng tử cuối): hai số hạng <code>−A<sub>1</sub>B<sub>1</sub></code> và <code>−A<sub>0</sub>B<sub>0</sub></code> TRIỆT TIÊU SẠCH SẼ, để lại đúng <code>2<sup>n</sup> · (A<sub>1</sub>B<sub>0</sub> + A<sub>0</sub>B<sub>1</sub>)</code>! Chỉ cần đánh đổi 1 phép nhân đắt lấy vài phép cộng/trừ rẻ <code>O(n)</code>, số mũ tụt từ <strong><code>2.0000</code></strong> xuống còn <strong><code>log<sub>2</sub> 3 ≈ 1.5850</code></strong>! Với số <code>n = 1,024</code> bit, <code>n<sup>2</sup> = 1,048,576</code> trong khi <code>3<sup>10</sup> = 59,049</code> — giảm gần <strong>18 lần</strong> số phép nhân cơ sở!</p>

<p><strong>Hai "anh em" nữa trong Rosen 8.3 (rất hay được biến tấu thành câu trắc nghiệm):</strong></p>
<ul>
  <li><strong>Tìm đồng thời Max và Min (Rosen 8.3):</strong> Chia đôi dãy, tìm <code>(max, min)</code> mỗi nửa, rồi dùng 2 phép so sánh để chọn max chung và min chung ⇒ <code>f(n) = 2f(n / 2) + 2</code> (với <code>f(2) = 1</code>). Lặp tay với <code>n = 2<sup>k</sup></code> được <code>f(n) = (3/2)n − 2 = O(n)</code> — tiết kiệm 25% số phép so sánh so với cách duyệt thường <code>2n − 2</code>!</li>
  <li><strong>Nhân ma trận nhanh (Rosen 8.3 — ý tưởng Strassen):</strong> Nhân hai ma trận <code>n × n</code> bằng cách chia thành bốn khối <code>(n/2) × (n/2)</code> kiểu thường tốn 8 phép nhân khối + 4 phép cộng ma trận ⇒ <code>f(n) = 8f(n/2) + n<sup>2</sup> ⇒ O(n<sup>log<sub>2</sub> 8</sup>) = O(n<sup>3</sup>)</code>. Bằng phép gộp đại số khéo léo, giảm từ 8 xuống còn <strong>7</strong> phép nhân khối (trả thêm một số hằng phép cộng/trừ khối, vẫn là <code>O(n<sup>2</sup>)</code>) ⇒ <code>f(n) = 7f(n/2) + c · n<sup>2</sup> ⇒ O(n<sup>log<sub>2</sub> 7</sup>) ≈ O(n<sup>2.8074</sup>)</code>!</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tìm kiếm nhị phân</div><div class="lz-nsub"><code>f(n) = f(n/2) + 2</code> · <code>a=1, b=2, d=0</code> · <code>a = b<sup>d</sup> = 1</code> ⇒ <strong><code>O(log n)</code></strong></div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tìm đồng thời Max &amp; Min</div><div class="lz-nsub"><code>f(n) = 2f(n/2) + 2</code> · <code>a=2, b=2, d=0</code> · <code>a=2 &gt; 1</code> ⇒ <strong><code>O(n)</code></strong></div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Sắp xếp trộn (Merge Sort)</div><div class="lz-nsub"><code>M(n) = 2M(n/2) + n</code> · <code>a=2, b=2, d=1</code> · <code>a = b<sup>d</sup> = 2</code> ⇒ <strong><code>O(n log n)</code></strong></div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nhân số nguyên nhanh</div><div class="lz-nsub"><code>f(n) = 3f(n/2) + c·n</code> · <code>a=3, b=2, d=1</code> · <code>a=3 &gt; 2</code> ⇒ <strong><code>O(n<sup>log<sub>2</sub> 3</sup>) ≈ O(n<sup>1.5850</sup>)</code></strong></div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Nhân ma trận nhanh</div><div class="lz-nsub"><code>f(n) = 7f(n/2) + c·n<sup>2</sup></code> · <code>a=7, b=2, d=2</code> · <code>a=7 &gt; 4</code> ⇒ <strong><code>O(n<sup>log<sub>2</sub> 7</sup>) ≈ O(n<sup>2.8074</sup>)</code></strong></div></div></div>
</div>

<h3>3. Lặp tay với <code>n = 2<sup>k</sup></code> (và tổng quát <code>n = b<sup>k</sup></code>) — thấy định lý thợ sinh ra từ đâu</h3>
<p>Đừng coi định lý thợ như phép màu phải học thuộc lòng. Bạn có thể TỰ SUY RA cả định lý chỉ trong sáu dòng bằng cách đặt <code>n = b<sup>k</sup></code> (tức <code>k = log<sub>b</sub> n</code>) rồi lặp ngược dần xuống <code>f(1)</code> — y hệt cách ta bung ngược Tháp Hà Nội ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-4-he-thuc-truy-hoi">Bài 6.4</a>!</p>

<h4>Bước đệm: lặp tay <code>f(n) = a · f(n / b) + c</code> (chi phí gộp là hằng số, Định lý 1 của Rosen 8.3)</h4>
<p>Đặt <code>n = b<sup>k</sup></code> (cứ hình dung <code>b = 2</code> cho dễ, tức <code>n = 2<sup>k</sup></code> và <code>k = log<sub>2</sub> n</code>). Thay liên tiếp:</p>
<ul>
  <li>Ban đầu: <code>f(n) = a · f(n / b) + c</code></li>
  <li>Bung bước 2 (thay <code>f(n / b)</code>): <code>= a · [a · f(n / b<sup>2</sup>) + c] + c = a<sup>2</sup> · f(n / b<sup>2</sup>) + c · (a + 1)</code></li>
  <li>Bung bước 3 (thay <code>f(n / b<sup>2</sup>)</code>): <code>= a<sup>3</sup> · f(n / b<sup>3</sup>) + c · (a<sup>2</sup> + a + 1)</code></li>
  <li>Sau đúng <code>k</code> bước (<code>n / b<sup>k</sup> = 1</code>): <strong><code>f(n) = a<sup>k</sup> · f(1) + c · (1 + a + a<sup>2</sup> + … + a<sup>k−1</sup>)</code></strong></li>
</ul>
<p>Giờ dùng MỘT đẳng thức lô-ga-rít vàng (nhớ kỹ — nó giải thích toàn bộ Trường hợp 3!):</p>
<p>Vì <code>k = log<sub>b</sub> n</code> và <code>a = b<sup>log<sub>b</sub> a</sup></code>, ta đổi chỗ mũ được ngay: <strong><code>a<sup>k</sup> = a<sup>log<sub>b</sub> n</sup> = (b<sup>log<sub>b</sub> a</sup>)<sup>log<sub>b</sub> n</sup> = (b<sup>log<sub>b</sub> n</sup>)<sup>log<sub>b</sub> a</sup> = n<sup>log<sub>b</sub> a</sup></code></strong>!</p>
<p>Thử số thật cho yên tâm! Chọn <code>b = 2, a = 8, n = 16</code> (tức <code>k = 4</code>): <code>a<sup>k</sup> = 8<sup>4</sup> = 4,096</code>, còn <code>n<sup>log<sub>2</sub> 8</sup> = 16<sup>3</sup> = 4,096</code>! Khớp tuyệt đối!</p>
<p>Giờ gom tổng cấp số nhân <code>1 + a + … + a<sup>k−1</sup></code> bằng công thức <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-6-day-va-tong">Bài 2.6</a>:</p>
<ul>
  <li>Nếu <code>a = 1</code>: tổng là <code>k</code> số 1 cộng lại ⇒ <code>f(n) = f(1) + c · k = f(1) + c · log<sub>b</sub> n = O(log n)</code>.</li>
  <li>Nếu <code>a &gt; 1</code>: tổng cấp số nhân bằng <code>(a<sup>k</sup> − 1) / (a − 1)</code> ⇒ <code>f(n) = (f(1) + c / (a − 1)) · a<sup>k</sup> − c / (a − 1) = C<sub>1</sub> · n<sup>log<sub>b</sub> a</sup> + C<sub>2</sub> = O(n<sup>log<sub>b</sub> a</sup>)</code>!</li>
</ul>

<div class="formula"><span class="lbl">Định lý 1 — Chi phí gộp hằng số (Rosen 8.3 / bản 6 mục 7.3)</span>Cho <code>f</code> là hàm tăng thoả <strong><code>f(n) = a · f(n / b) + c</code></strong> mỗi khi <code>n</code> chia hết cho <code>b</code>, với <code>a ≥ 1</code>, số nguyên <code>b &gt; 1</code>, số thực <code>c &gt; 0</code>. Khi đó:<br>• Nếu <code>a = 1</code>: &nbsp; <strong><code>f(n)</code> là <code>O(log n)</code></strong> &nbsp; (và với <code>n = b<sup>k</sup></code>: <code>f(n) = f(1) + c · log<sub>b</sub> n</code>)<br>• Nếu <code>a &gt; 1</code>: &nbsp; <strong><code>f(n)</code> là <code>O(n<sup>log<sub>b</sub> a</sup>)</code></strong> &nbsp; (và với <code>n = b<sup>k</sup></code>: <code>f(n) = C<sub>1</sub> · n<sup>log<sub>b</sub> a</sup> + C<sub>2</sub></code> với <code>C<sub>1</sub> = f(1) + c / (a − 1)</code>, <code>C<sub>2</sub> = −c / (a − 1)</code>)</div>

<h4>Nâng cấp lên <code>g(n) = c · n<sup>d</sup></code>: cuộc kéo co trên Cây đệ quy (Recursion Tree)!</h4>
<p>Lặp ngược <code>f(n) = a · f(n / b) + c · n<sup>d</sup></code> cho <code>n = b<sup>k</sup></code> y hệt như trên, tính tổng chi phí ở TỪNG TẦNG của cây đệ quy:</p>
<ul>
  <li>Tầng <code>j = 0</code> (gốc): <code>1</code> bài toán cỡ <code>n</code> ⇒ chi phí gộp = <code>c · n<sup>d</sup></code>.</li>
  <li>Tầng <code>j = 1</code>: <code>a</code> bài con cỡ <code>n / b</code> ⇒ chi phí gộp = <code>a · c · (n / b)<sup>d</sup> = c · n<sup>d</sup> · (a / b<sup>d</sup>)</code>.</li>
  <li>Tầng <code>j = 2</code>: <code>a<sup>2</sup></code> bài con cỡ <code>n / b<sup>2</sup></code> ⇒ chi phí gộp = <code>a<sup>2</sup> · c · (n / b<sup>2</sup>)<sup>d</sup> = c · n<sup>d</sup> · (a / b<sup>d</sup>)<sup>2</sup></code>.</li>
  <li>Tầng <code>j</code> (tổng quát): <code>a<sup>j</sup></code> bài con cỡ <code>n / b<sup>j</sup></code> ⇒ chi phí gộp = <strong><code>c · n<sup>d</sup> · (a / b<sup>d</sup>)<sup>j</sup></code></strong>.</li>
  <li>Tầng <code>j = k</code> (đáy — các lá cỡ 1): có <code>a<sup>k</sup> = n<sup>log<sub>b</sub> a</sup></code> lá, mỗi lá tốn <code>f(1)</code> ⇒ tổng ở lá = <strong><code>f(1) · n<sup>log<sub>b</sub> a</sup></code></strong>.</li>
</ul>
<p>Cộng tất cả các tầng lại (ký hiệu <code>Σ</code> đọc là <em>xích-ma</em>, nghĩa là cộng dồn hết từ <code>j = 0</code> tới <code>k − 1</code>):</p>
<p><strong><code>f(n) = f(1) · n<sup>log<sub>b</sub> a</sup> + c · n<sup>d</sup> · Σ<sub>j=0..k−1</sub> (a / b<sup>d</sup>)<sup>j</sup></code></strong></p>
<p>Hãy nhìn chằm chằm vào ĐÚNG MỘT TỈ SỐ <strong><code>r = a / b<sup>d</sup></code></strong> — đó là cuộc kéo co giữa <strong><code>a</code></strong> (tốc độ đẻ thêm bài toán con) và <strong><code>b<sup>d</sup></code></strong> (tốc độ giảm chi phí gộp khi cỡ bài thu nhỏ)! Cả ba trường hợp của định lý thợ thực chất chỉ là <strong>ba dáng hình của tổng cấp số nhân</strong> với công bội <code>r = a / b<sup>d</sup></code>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">TH 1 · <code>a &lt; b<sup>d</sup></code> (<code>r &lt; 1</code>)</span><span class="lz-v"><strong>Nặng ở gốc (gốc thắng):</strong> Càng xuống sâu chi phí càng teo theo cấp số nhân (kiểu <code>1 + 1/2 + 1/4 + … &lt; 2</code>). Chỉ riêng tầng gốc <code>c · n<sup>d</sup></code> đã chiếm phần lớn tổng việc ⇒ <strong><code>O(n<sup>d</sup>)</code></strong>.</span></div>
  <div class="lz-layer"><span class="lz-k">TH 2 · <code>a = b<sup>d</sup></code> (<code>r = 1</code>)</span><span class="lz-v"><strong>Cân bằng tuyệt đối (mọi tầng hoà nhau):</strong> Tầng nào cũng tốn ĐÚNG BẰNG NHAU là <code>c · n<sup>d</sup></code>! Nhân với <code>k = log<sub>b</sub> n</code> tầng ⇒ <strong><code>O(n<sup>d</sup> · log n)</code></strong>.</span></div>
  <div class="lz-layer"><span class="lz-k">TH 3 · <code>a &gt; b<sup>d</sup></code> (<code>r &gt; 1</code>)</span><span class="lz-v"><strong>Nặng ở đáy (lá thắng):</strong> Bài con đẻ nhanh hơn tốc độ giảm việc ở mỗi nút. Tầng đáy với <code>a<sup>k</sup> = n<sup>log<sub>b</sub> a</sup></code> lá nuốt trọn chi phí toàn cây ⇒ <strong><code>O(n<sup>log<sub>b</sub> a</sup>)</code></strong>.</span></div>
</div>

<h3>4. Định lý thợ (Master Theorem) — đúng phát biểu của Kenneth Rosen (mục 8.3)</h3>
<p>Nhờ giả thiết <code>f</code> là <em>hàm tăng (increasing function)</em>, kết quả Big-O chứng minh được trên các luỹ thừa <code>n = b<sup>k</sup></code> tự động mở rộng ra cho MỌI số nguyên dương <code>n</code> (vì kẹp bất kỳ <code>n</code> nào giữa <code>b<sup>k</sup> ≤ n &lt; b<sup>k+1</sup></code>, suy ra <code>f(n) ≤ f(b<sup>k+1</sup>)</code> chỉ lệch thêm một hằng số!). Dưới đây là phát biểu CHÍNH XÁC trong giáo trình Rosen dùng cho kỳ thi MAD101:</p>

<div class="formula"><span class="lbl">Định lý 2 — Định lý thợ / Master Theorem (Rosen 8.3 / bản 6 mục 7.3)</span>Cho <code>f</code> là một <strong>hàm tăng (increasing function)</strong> thoả mãn hệ thức truy hồi<br><strong><code>f(n) = a · f(n / b) + c · n<sup>d</sup></code></strong><br>mỗi khi <code>n = b<sup>k</sup></code>, trong đó <code>k</code> là số nguyên dương, <code>a ≥ 1</code>, <code>b</code> là số nguyên với <code>b &gt; 1</code>, còn <code>c</code> và <code>d</code> là các số thực với <code>c &gt; 0</code> và <code>d ≥ 0</code>. Khi đó <strong><code>f(n)</code></strong> là:<br><br>1. &nbsp; <strong><code>O(n<sup>d</sup>)</code></strong> &nbsp; nếu &nbsp; <strong><code>a &lt; b<sup>d</sup></code></strong><br>2. &nbsp; <strong><code>O(n<sup>d</sup> · log n)</code></strong> &nbsp; nếu &nbsp; <strong><code>a = b<sup>d</sup></code></strong><br>3. &nbsp; <strong><code>O(n<sup>log<sub>b</sub> a</sup>)</code></strong> &nbsp; nếu &nbsp; <strong><code>a &gt; b<sup>d</sup></code></strong></div>

<p><em>Lưu ý về <code>O(…)</code> và <code>Θ(…)</code>:</em> Rosen 8.3 phát biểu Định lý 2 bằng ký hiệu Big-O (<code>O</code>), và đề thi MAD101 hỏi đúng kiểu <em>"f(n) là O(?)"</em> hay <em>"best big-O estimate of f(n)"</em>. Thực tế với hàm tăng dương <code>f</code>, ba biểu thức trên cũng chính là chặn chặt hai phía <code>Θ(…)</code> (tuyệt đối không chọn đáp án lỏng hơn như <code>O(n<sup>5</sup>)</code> khi định lý cho <code>O(n<sup>2</sup>)</code>!).</p>
<p><em>Nếu <code>g(n)</code> là đa thức nhiều hạng tử như <code>5n<sup>2</sup> + 3n + 7</code> thì sao?</em> Vì <code>5n<sup>2</sup> + 3n + 7 ≤ 15n<sup>2</sup></code> với mọi <code>n ≥ 1</code>, bậc Big-O chỉ phụ thuộc vào số mũ cao nhất <code>n<sup>d</sup></code> (ở đây <code>d = 2</code>)! Bỏ các hạng tử bậc thấp hơn rồi đọc <code>d = 2</code>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Kiểm điều kiện</span><span class="lz-d">Phải là <code>f(n / b)</code> (KHÔNG phải <code>f(n − 1)</code>), hằng số <code>a ≥ 1</code>, nguyên <code>b &gt; 1</code>, và <code>g(n) = c·n<sup>d</sup></code> với <code>c &gt; 0, d ≥ 0</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đọc đúng <code>a, b, d</code></span><span class="lz-d">Cẩn thận: nếu <code>g(n)</code> là hằng số (như <code>+ 2</code> hay <code>+ 7</code>) thì <strong><code>d = 0</code></strong> (vì <code>c = c · n<sup>0</sup></code>)!</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">So <code>a</code> với <code>b<sup>d</sup></code></span><span class="lz-d">Tính hẳn ra con số <code>b<sup>d</sup></code>, rồi so <code>a</code> với <code>b<sup>d</sup></code> (TUYỆT ĐỐI không so <code>a</code> với mình <code>b</code>!).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đọc kết quả &amp; rút gọn</span><span class="lz-d"><code>a &lt; b<sup>d</sup> → O(n<sup>d</sup>)</code> · <code>a = b<sup>d</sup> → O(n<sup>d</sup> log n)</code> · <code>a &gt; b<sup>d</sup> → O(n<sup>log<sub>b</sub> a</sup>)</code> (nhớ rút gọn <code>log<sub>b</sub> a</code> khi đẹp, vd <code>log<sub>2</sub> 4 = 2</code>!).</span></div>
</div>

<p><strong>"Nếu… thì sao?" — Thử xoay tham số từ Merge Sort <code>f(n) = 2f(n / 2) + n</code> (<code>O(n log n)</code>):</strong></p>
<ul>
  <li><strong>Giảm số bài con <code>a</code> từ <code>2</code> xuống <code>1</code></strong> → <code>f(n) = f(n / 2) + n</code>: lúc này <code>a = 1 &lt; b<sup>d</sup> = 2<sup>1</sup> = 2</code> (TH 1) ⇒ hạ xuống còn <strong><code>O(n)</code></strong>! (Tầng gốc làm <code>n</code>, các tầng dưới cộng lại <code>n/2 + n/4 + … &lt; n</code>, tổng chưa tới <code>2n</code>.)</li>
  <li><strong>Tăng số bài con <code>a</code> từ <code>2</code> lên <code>4</code></strong> → <code>f(n) = 4f(n / 2) + n</code>: lúc này <code>a = 4 &gt; b<sup>d</sup> = 2</code> (TH 3) ⇒ vọt lên <strong><code>O(n<sup>log<sub>2</sub> 4</sup>) = O(n<sup>2</sup>)</code></strong>!</li>
  <li><strong>Làm bước gộp chậm đi (<code>d</code> từ <code>1</code> lên <code>2</code>)</strong> → <code>f(n) = 2f(n / 2) + n<sup>2</sup></code>: lúc này <code>a = 2 &lt; b<sup>d</sup> = 2<sup>2</sup> = 4</code> (TH 1) ⇒ gốc thắng tuyệt đối ở <strong><code>O(n<sup>2</sup>)</code></strong>!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bốn lỗi định lý thợ khiến sinh viên mất điểm oan nhiều nhất trong đề MAD101:</strong><br>
1. <strong>Quên <code>d = 0</code> khi <code>g(n)</code> là hằng số:</strong> Gặp <code>f(n) = 4f(n / 2) + 7</code>, thấy không có <code>n</code> nên nhiều bạn đoán bừa <code>O(log n)</code> hoặc <code>d = 1</code>. Thật ra <code>7 = 7 · n<sup>0</sup></code> ⇒ <code>d = 0</code>, <code>b<sup>d</sup> = 2<sup>0</sup> = 1</code>, <code>a = 4 &gt; 1</code> ⇒ TH 3 ⇒ <strong><code>O(n<sup>log<sub>2</sub> 4</sup>) = O(n<sup>2</sup>)</code></strong>!<br>
2. <strong>So <code>a</code> với <code>b</code> thay vì so với <code>b<sup>d</sup></code>:</strong> Gặp <code>f(n) = 3f(n / 2) + n<sup>2</sup></code>, thấy <code>a = 3 &gt; b = 2</code> liền nhảy sang TH 3! Sai! Phải so <code>a = 3</code> với <code>b<sup>d</sup> = 2<sup>2</sup> = 4</code>: vì <code>3 &lt; 4</code> nên là TH 1 ⇒ <strong><code>O(n<sup>2</sup>)</code></strong>!<br>
3. <strong>Lộn ngược cơ số trong <code>log<sub>b</sub> a</code>:</strong> Số mũ ở TH 3 là <code>log<sub>b</sub> a</code> (cơ số = hệ số chia <code>b</code>, bên trong = số nhánh <code>a</code>), KHÔNG phải <code>log<sub>a</sub> b</code>! Tự kiểm tức thì: vì <code>a &gt; b<sup>d</sup></code> nên ta LUÔN phải có <code>log<sub>b</sub> a &gt; d</code>! Nếu số mũ bạn viết ra nhỏ hơn <code>d</code> thì chắc chắn đã lộn ngược!<br>
4. <strong>Ép định lý thợ vào bài KHÔNG đủ điều kiện:</strong> Định lý KHÔNG dùng được cho <code>f(n) = 2f(n − 1) + 1</code> (trừ 1, không phải chia <code>b</code>), không dùng cho <code>f(n) = 2f(n / 2) + 2<sup>n</sup></code> (hàm mũ, không phải đa thức <code>c·n<sup>d</sup></code>), và phiên bản Rosen cũng không dùng thẳng cho <code>f(n) = 2f(n / 2) + n log n</code> (xem mục ★ Nâng cao).</p></div>

<h3>✍ Ví dụ tính tay</h3>

<h4>Ví dụ 1 — Lặp tay với <code>n = 2<sup>k</sup></code>: Tìm kiếm nhị phân &amp; Merge Sort</h4>
<p><strong>Đề bài:</strong> (a) Lặp tay giải <code>f(n) = f(n / 2) + 2</code> với <code>f(1) = 2</code> cho <code>n = 2<sup>k</sup></code>, tính <code>f(64)</code> và <code>f(1024)</code>, rồi đối chiếu định lý thợ. (b) Lặp tay giải <code>M(n) = 2·M(n / 2) + n</code> với <code>M(1) = 0</code> cho <code>n = 2<sup>k</sup></code>, tính <code>M(16)</code> và <code>M(1024)</code>, so với công thức số phép so sánh xấu nhất chính xác <code>M*(n) = 2·M*(n / 2) + n − 1</code>.</p>
<p><strong>Nhận diện dạng:</strong> Từ khoá <em>"cho <code>n = 2<sup>k</sup></code>"</em> ⇒ thay <code>n = 2<sup>k</sup></code> (tức <code>k = log<sub>2</sub> n</code>) rồi bung ngược dần xuống <code>f(1)</code>.</p>
<p><strong>Lời giải (a) — Tìm kiếm nhị phân:</strong></p>
<ul>
  <li><code>f(2<sup>k</sup>) = f(2<sup>k−1</sup>) + 2</code></li>
  <li><code>= [f(2<sup>k−2</sup>) + 2] + 2 = f(2<sup>k−2</sup>) + 2 · 2</code></li>
  <li><code>= f(2<sup>k−3</sup>) + 3 · 2 = … = f(2<sup>0</sup>) + k · 2 = f(1) + 2k</code></li>
  <li>Thay <code>f(1) = 2</code> và <code>k = log<sub>2</sub> n</code>: <strong><code>f(n) = 2 · log<sub>2</sub> n + 2</code></strong>.</li>
  <li>Tại <code>n = 64 = 2<sup>6</sup></code>: <code>f(64) = 2(6) + 2 =</code> <strong><code>14</code></strong>.</li>
  <li>Tại <code>n = 1024 = 2<sup>10</sup></code>: <code>f(1024) = 2(10) + 2 =</code> <strong><code>22</code></strong>.</li>
  <li>Kiểm bằng định lý thợ: <code>a = 1, b = 2, c = 2, d = 0</code> ⇒ <code>b<sup>d</sup> = 2<sup>0</sup> = 1 = a</code> (TH 2) ⇒ <strong><code>O(n<sup>0</sup> log n) = O(log n)</code></strong>. Khớp hoàn toàn với <code>2·log<sub>2</sub> n + 2</code>!</li>
</ul>
<p><strong>Lời giải (b) — Merge Sort:</strong></p>
<ul>
  <li><code>M(n) = 2 · M(n / 2) + n</code></li>
  <li><code>= 2 · [2 · M(n / 4) + n / 2] + n = 4 · M(n / 4) + n + n = 2<sup>2</sup> · M(n / 2<sup>2</sup>) + 2n</code></li>
  <li><code>= 2<sup>3</sup> · M(n / 2<sup>3</sup>) + 3n = … = 2<sup>k</sup> · M(1) + k · n</code></li>
  <li>Thay <code>M(1) = 0</code> và <code>k = log<sub>2</sub> n</code>: <strong><code>M(n) = n · log<sub>2</sub> n</code></strong>!</li>
  <li>Tại <code>n = 16 = 2<sup>4</sup></code>: <code>M(16) = 16 · 4 =</code> <strong><code>64</code></strong>; bản xấu nhất chính xác <code>M*(16) = 16·4 − 16 + 1 =</code> <strong><code>49</code></strong>.</li>
  <li>Tại <code>n = 1024 = 2<sup>10</sup></code>: <code>M(1024) = 1024 · 10 =</code> <strong><code>10,240</code></strong>; bản chính xác <code>M*(1024) = 10,240 − 1024 + 1 =</code> <strong><code>9,217</code></strong>.</li>
  <li>Kiểm bằng định lý thợ: <code>a = 2, b = 2, c = 1, d = 1</code> ⇒ <code>b<sup>d</sup> = 2<sup>1</sup> = 2 = a</code> (TH 2) ⇒ <strong><code>O(n log n)</code></strong>.</li>
</ul>
<p><strong>Kết luận:</strong> Tìm kiếm trên <code>1,024</code> phần tử đã sắp chỉ tốn <code>22</code> phép so sánh, còn sắp xếp trộn tốn chặn trên <code>10,240</code> (xấu nhất thật sự <code>9,217</code>) phép so sánh.</p>

<pre><code class="language-python">import math

# Vi du 1(a): Tim nhi phan f(n) = f(n/2) + 2, f(1) = 2
def binary_search_rec(n):
    if n == 1:
        return 2
    return binary_search_rec(n // 2) + 2

print("=== 1(a) Binary Search: f(n) = f(n/2) + 2, f(1) = 2 ===")
for k in [0, 1, 2, 3, 6, 10]:
    n = 2 ** k
    rec_val = binary_search_rec(n)
    formula_val = 2 * k + 2
    assert rec_val == formula_val
    print(f"k = {k:2d}, n = {n:4d}: recurrence = {rec_val:2d}, formula 2*log2(n)+2 = {formula_val:2d}")

# Vi du 1(b): Merge Sort chan tren M(n) = 2*M(n/2) + n vs chinh xac M*(n) = 2*M*(n/2) + n - 1
def merge_sort_upper(n):
    if n == 1:
        return 0
    return 2 * merge_sort_upper(n // 2) + n

def merge_sort_exact(n):
    if n == 1:
        return 0
    return 2 * merge_sort_exact(n // 2) + (n - 1)

print()
print("=== 1(b) Merge Sort: M(n) = 2*M(n/2) + n vs exact 2*M*(n/2) + n - 1 ===")
for k in [1, 2, 3, 4, 10]:
    n = 2 ** k
    m_up = merge_sort_upper(n)
    m_up_formula = n * k
    m_ex = merge_sort_exact(n)
    m_ex_formula = n * k - n + 1
    assert m_up == m_up_formula
    assert m_ex == m_ex_formula
    print(f"n = {n:4d}: M(n) = {m_up:5d} (= n*log2(n)), M*(n) = {m_ex:5d} (= n*log2(n)-n+1)")</code></pre>
<div class="out">=== 1(a) Binary Search: f(n) = f(n/2) + 2, f(1) = 2 ===
k =  0, n =    1: recurrence =  2, formula 2*log2(n)+2 =  2
k =  1, n =    2: recurrence =  4, formula 2*log2(n)+2 =  4
k =  2, n =    4: recurrence =  6, formula 2*log2(n)+2 =  6
k =  3, n =    8: recurrence =  8, formula 2*log2(n)+2 =  8
k =  6, n =   64: recurrence = 14, formula 2*log2(n)+2 = 14
k = 10, n = 1024: recurrence = 22, formula 2*log2(n)+2 = 22

=== 1(b) Merge Sort: M(n) = 2*M(n/2) + n vs exact 2*M*(n/2) + n - 1 ===
n =    2: M(n) =     2 (= n*log2(n)), M*(n) =     1 (= n*log2(n)-n+1)
n =    4: M(n) =     8 (= n*log2(n)), M*(n) =     5 (= n*log2(n)-n+1)
n =    8: M(n) =    24 (= n*log2(n)), M*(n) =    17 (= n*log2(n)-n+1)
n =   16: M(n) =    64 (= n*log2(n)), M*(n) =    49 (= n*log2(n)-n+1)
n = 1024: M(n) = 10240 (= n*log2(n)), M*(n) =  9217 (= n*log2(n)-n+1)</div>

<h4>Ví dụ 2 — Áp dụng định lý thợ Rosen cho đủ cả 3 trường hợp (gồm cả <code>b = 3</code> và nhân nhanh)</h4>
<p><strong>Đề bài:</strong> Giả sử mỗi hàm <code>f</code> đều tăng và có <code>f(1) = 1</code>. Tìm ước lượng Big-O chặt nhất (best Big-O estimate) cho:</p>
<p>(a) <code>f(n) = 2f(n / 2) + n<sup>2</sup></code> &nbsp; · &nbsp; (b) <code>f(n) = 4f(n / 2) + 5n<sup>2</sup></code> &nbsp; · &nbsp; (c) <code>f(n) = 9f(n / 3) + n</code> &nbsp; · &nbsp; (d) <code>f(n) = 3f(n / 2) + 5n</code>.</p>
<p><strong>Nhận diện dạng:</strong> Từ khoá <em>"best Big-O estimate"</em> + đúng khuôn <code>a · f(n / b) + c · n<sup>d</sup></code> ⇒ áp thẳng Định lý 2 (Định lý thợ).</p>
<p><strong>Thay số từng bước:</strong></p>
<ul>
  <li><strong>(a) <code>f(n) = 2f(n / 2) + n<sup>2</sup></code>:</strong>
    Đọc <code>a = 2, b = 2, c = 1, d = 2</code>.
    Tính <code>b<sup>d</sup> = 2<sup>2</sup> = 4</code>.
    So sánh: <code>a = 2 &lt; b<sup>d</sup> = 4</code> ⇒ <strong>Trường hợp 1</strong> ⇒ <strong><code>f(n)</code> là <code>O(n<sup>2</sup>)</code></strong>. (Python kiểm tại <code>n = 4096</code>: <code>f(n) / n<sup>2</sup> = 1.9998 → 2</code>!)</li>
  <li><strong>(b) <code>f(n) = 4f(n / 2) + 5n<sup>2</sup></code>:</strong>
    Đọc <code>a = 4, b = 2, c = 5, d = 2</code>.
    Tính <code>b<sup>d</sup> = 2<sup>2</sup> = 4</code>.
    So sánh: <code>a = 4 = b<sup>d</sup> = 4</code> ⇒ <strong>Trường hợp 2</strong> ⇒ <strong><code>f(n)</code> là <code>O(n<sup>2</sup> log n)</code></strong>. (Chú ý hệ số <code>c = 5</code> KHÔNG đổi trường hợp hay bậc Big-O; Python kiểm: <code>f(n) / (n<sup>2</sup> log<sub>2</sub> n) = 5.0833 → 5</code>!)</li>
  <li><strong>(c) <code>f(n) = 9f(n / 3) + n</code>:</strong>
    Đọc <code>a = 9, b = 3, c = 1, d = 1</code>.
    Tính <code>b<sup>d</sup> = 3<sup>1</sup> = 3</code>.
    So sánh: <code>a = 9 &gt; b<sup>d</sup> = 3</code> ⇒ <strong>Trường hợp 3</strong> ⇒ tính <code>log<sub>b</sub> a = log<sub>3</sub> 9 = 2</code> (vì <code>3<sup>2</sup> = 9</code>) ⇒ <strong><code>f(n)</code> là <code>O(n<sup>2</sup>)</code></strong>! (Python kiểm tại <code>n = 6561 = 3<sup>8</sup></code>: <code>f(n) / n<sup>2</sup> = 1.4999 → 1.5</code>!)</li>
  <li><strong>(d) <code>f(n) = 3f(n / 2) + 5n</code> (Nhân số nguyên nhanh):</strong>
    Đọc <code>a = 3, b = 2, c = 5, d = 1</code>.
    Tính <code>b<sup>d</sup> = 2<sup>1</sup> = 2</code>.
    So sánh: <code>a = 3 &gt; b<sup>d</sup> = 2</code> ⇒ <strong>Trường hợp 3</strong> ⇒ <strong><code>f(n)</code> là <code>O(n<sup>log<sub>2</sub> 3</sup>)</code></strong>, với <code>log<sub>2</sub> 3 ≈ 1.5850</code>. (Python kiểm tại <code>n = 4096</code>: <code>f(n) / n<sup>1.5850</sup> = 10.9229 → 11</code>!)</li>
</ul>
<p><strong>Kết luận:</strong> Chỉ cần so <code>a</code> với <code>b<sup>d</sup></code>, cả bốn bài giải xong trong chưa đầy 30 giây — và tỉ số thực nghiệm trong Python hội tụ thẳng về hằng số khác 0, chứng tỏ mọi chặn Big-O đều chặt khít.</p>

<pre><code class="language-python">import math

# Vi du 2: Kiem chung 3 truong hop dinh ly tho Rosen bang so thuc nghiem
def eval_rec(a, b, c, d, f1, k):
    val = f1
    for step in range(1, k + 1):
        n = b ** step
        val = a * val + c * (n ** d)
    return val

# (a) Truong hop 1: f(n) = 2*f(n/2) + n^2  (a=2 &lt; b^d=4) =&gt; O(n^2)
print("=== 2(a) Case 1: f(n) = 2*f(n/2) + n^2, f(1) = 1 =&gt; O(n^2) ===")
for k in [4, 8, 12]:
    n = 2 ** k
    val = eval_rec(2, 2, 1, 2, 1, k)
    ratio = val / (n ** 2)
    print(f"n = {n:4d}: f(n) = {val:10d}, f(n) / n^2 = {ratio:.4f}")

# (b) Truong hop 2: f(n) = 4*f(n/2) + 5*n^2  (a=4 == b^d=4) =&gt; O(n^2 log n)
print()
print("=== 2(b) Case 2: f(n) = 4*f(n/2) + 5*n^2, f(1) = 1 =&gt; O(n^2 log n) ===")
for k in [4, 8, 12]:
    n = 2 ** k
    val = eval_rec(4, 2, 5, 2, 1, k)
    ratio = val / ((n ** 2) * math.log2(n))
    print(f"n = {n:4d}: f(n) = {val:12d}, f(n) / (n^2 * log2 n) = {ratio:.4f}")

# (c) Truong hop 3: f(n) = 9*f(n/3) + n  (a=9 &gt; b^d=3) =&gt; O(n^(log_3 9)) = O(n^2)
print()
print("=== 2(c) Case 3: f(n) = 9*f(n/3) + n, f(1) = 1 =&gt; O(n^2) ===")
for k in [3, 5, 8]:
    n = 3 ** k
    val = eval_rec(9, 3, 1, 1, 1, k)
    ratio = val / (n ** 2)
    print(f"n = {n:4d}: f(n) = {val:10d}, f(n) / n^2 = {ratio:.4f}")

# (d) Truong hop 3 (Nhan nhanh): f(n) = 3*f(n/2) + 5*n =&gt; O(n^(log_2 3))
exp = math.log2(3)
print()
print(f"=== 2(d) Case 3 (Fast Mult): f(n) = 3*f(n/2) + 5*n, log2(3) = {exp:.4f} ===")
for k in [4, 8, 12]:
    n = 2 ** k
    val = eval_rec(3, 2, 5, 1, 1, k)
    ratio = val / (n ** exp)
    print(f"n = {n:4d}: f(n) = {val:10d}, f(n) / n^1.5850 = {ratio:.4f}")</code></pre>
<div class="out">=== 2(a) Case 1: f(n) = 2*f(n/2) + n^2, f(1) = 1 =&gt; O(n^2) ===
n =   16: f(n) =        496, f(n) / n^2 = 1.9375
n =  256: f(n) =     130816, f(n) / n^2 = 1.9961
n = 4096: f(n) =   33550336, f(n) / n^2 = 1.9998

=== 2(b) Case 2: f(n) = 4*f(n/2) + 5*n^2, f(1) = 1 =&gt; O(n^2 log n) ===
n =   16: f(n) =         5376, f(n) / (n^2 * log2 n) = 5.2500
n =  256: f(n) =      2686976, f(n) / (n^2 * log2 n) = 5.1250
n = 4096: f(n) =   1023410176, f(n) / (n^2 * log2 n) = 5.0833

=== 2(c) Case 3: f(n) = 9*f(n/3) + n, f(1) = 1 =&gt; O(n^2) ===
n =   27: f(n) =       1080, f(n) / n^2 = 1.4815
n =  243: f(n) =      88452, f(n) / n^2 = 1.4979
n = 6561: f(n) =   64566801, f(n) / n^2 = 1.4999

=== 2(d) Case 3 (Fast Mult): f(n) = 3*f(n/2) + 5*n, log2(3) = 1.5850 ===
n =   16: f(n) =        731, f(n) / n^1.5850 = 9.0247
n =  256: f(n) =      69611, f(n) / n^1.5850 = 10.6098
n = 4096: f(n) =    5804891, f(n) / n^1.5850 = 10.9229</div>

<h4>Ví dụ 3 (ngang độ khó đề FE) — Tính ngược giá trị chia để trị &amp; Nhân số nguyên nhanh 4 bit</h4>
<p><strong>Đề bài:</strong> Đề thi FE MAD101 rất thích hỏi truy hồi chia để trị <em>theo chiều ngược</em> (cho sẵn <code>f(b<sup>k</sup>)</code>, bắt tìm <code>f(1)</code> hoặc <code>f(b<sup>k−1</sup>)</code>!). Giải cả ba câu sau:</p>
<p>(a) Giả sử <code>f(n) = 3f(n / 2) − n</code> và <code>f(16) = 194</code>. Tìm <code>f(1)</code>.<br>
(b) Tìm <code>f(4)</code> biết <code>f(8) = −37</code> và <code>f(n) = 11 − (n<sup>2</sup> / 4) · f(n / 2)</code>.<br>
(c) Nhân hai số nguyên 4 bit <code>a = 13 = (1101)<sub>2</sub></code> và <code>b = 11 = (1011)<sub>2</sub></code> bằng đẳng thức 3 phép nhân của Rosen 8.3.</p>
<p><strong>Nhận diện dạng:</strong> Câu (a)–(b) KHÔNG hỏi Big-O (dấu trừ <code>− n</code> còn cho thấy không dùng định lý thợ!) — đề hỏi <strong>giá trị số chính xác</strong> bằng cách đặt ẩn rồi lặp lên hoặc thay thẳng một bước.</p>
<p><strong>Lời giải (a) — Đặt ẩn <code>x = f(1)</code> rồi lặp TỪ DƯỚI LÊN (gọn hơn nhiều so với chia ngược ra phân số!):</strong></p>
<ul>
  <li><code>f(1) = x</code></li>
  <li><code>f(2) = 3 · f(1) − 2 = 3x − 2</code></li>
  <li><code>f(4) = 3 · f(2) − 4 = 3(3x − 2) − 4 = 9x − 10</code></li>
  <li><code>f(8) = 3 · f(4) − 8 = 3(9x − 10) − 8 = 27x − 38</code></li>
  <li><code>f(16) = 3 · f(8) − 16 = 3(27x − 38) − 16 = 81x − 130</code></li>
  <li>Cho bằng <code>194</code>: <code>81x − 130 = 194 ⇒ 81x = 324 ⇒ x = 324 / 81 =</code> <strong><code>4</code></strong>!</li>
  <li>Thử xuôi kiểm lại: <code>f(1)=4 → f(2)=10 → f(4)=26 → f(8)=70 → f(16)=194</code>. Chuẩn từng số!</li>
</ul>
<p><strong>Lời giải (b) — Thay thẳng 1 bước tại <code>n = 8</code>:</strong></p>
<ul>
  <li>Thay <code>n = 8</code> vào <code>f(n) = 11 − (n<sup>2</sup> / 4) · f(n / 2)</code>:</li>
  <li><code>f(8) = 11 − (8<sup>2</sup> / 4) · f(4)</code></li>
  <li><code>−37 = 11 − 16 · f(4)</code></li>
  <li><code>16 · f(4) = 11 − (−37) = 48 ⇒ f(4) = 48 / 16 =</code> <strong><code>3</code></strong>!</li>
</ul>
<p><strong>Lời giải (c) — Nhân nhanh 4 bit (<code>2n = 4</code>, nên nửa độ dài <code>n = 2</code>, <code>2<sup>n</sup> = 4</code>, <code>2<sup>2n</sup> = 16</code>):</strong></p>
<ul>
  <li>Tách <code>a = 13 = (11 01)<sub>2</sub></code> ⇒ <code>A<sub>1</sub> = (11)<sub>2</sub> = 3</code>, <code>A<sub>0</sub> = (01)<sub>2</sub> = 1</code>.</li>
  <li>Tách <code>b = 11 = (10 11)<sub>2</sub></code> ⇒ <code>B<sub>1</sub> = (10)<sub>2</sub> = 2</code>, <code>B<sub>0</sub> = (11)<sub>2</sub> = 3</code>.</li>
  <li>Tính đúng 3 tích nhỏ 2 bit:
    <code>P<sub>1</sub> = A<sub>1</sub>B<sub>1</sub> = 3 · 2 = 6</code>, &nbsp;
    <code>P<sub>2</sub> = (A<sub>1</sub> − A<sub>0</sub>)(B<sub>0</sub> − B<sub>1</sub>) = (3 − 1)(3 − 2) = 2 · 1 = 2</code>, &nbsp;
    <code>P<sub>3</sub> = A<sub>0</sub>B<sub>0</sub> = 1 · 3 = 3</code>.</li>
  <li>Gộp lại: <code>ab = (16 + 4)·P<sub>1</sub> + 4·P<sub>2</sub> + (4 + 1)·P<sub>3</sub> = 20(6) + 4(2) + 5(3) = 120 + 8 + 15 =</code> <strong><code>143</code></strong> (khớp <code>13 × 11 = 143</code>!).</li>
</ul>

<pre><code class="language-python"># Vi du 3(a): Tinh nguoc f(n) = 3*f(n/2) - n biet f(16) = 194
def forward_3a(f1):
    vals = {1: f1}
    for n in [2, 4, 8, 16]:
        vals[n] = 3 * vals[n // 2] - n
    return vals

# Giai 81*f(1) - 130 = 194
f1_ans = (194 + 130) // 81
vals_3a = forward_3a(f1_ans)
assert vals_3a[16] == 194
print("=== 3(a) Reverse-solving f(n) = 3*f(n/2) - n with f(16) = 194 ===")
print(f"Solved f(1) = {f1_ans}")
print("Forward check:", ", ".join(f"f({n})={vals_3a[n]}" for n in [1, 2, 4, 8, 16]))

# Vi du 3(b): Thay 1 buoc f(n) = 11 - (n^2 / 4)*f(n/2), f(8) = -37 =&gt; tim f(4)
f4_ans = (11 - (-37)) // (8 * 8 // 4)
check_f8 = 11 - (8 * 8 // 4) * f4_ans
assert check_f8 == -37
print()
print("=== 3(b) One-step reverse: f(n) = 11 - (n^2/4)*f(n/2), f(8) = -37 ===")
print(f"Solved f(4) = {f4_ans}, check f(8) = 11 - 16*{f4_ans} = {check_f8}")

# Vi du 3(c): Nhan nhanh so nguyen 4 bit (dang thuc Rosen 8.3)
# a = 13 = (1101)_2, b = 11 = (1011)_2, n = 2 (nua do dai)
a, b, half = 13, 11, 2
A1, A0 = a &gt;&gt; half, a &amp; ((1 &lt;&lt; half) - 1)
B1, B0 = b &gt;&gt; half, b &amp; ((1 &lt;&lt; half) - 1)
P1 = A1 * B1
P2 = (A1 - A0) * (B0 - B1)
P3 = A0 * B0
prod_fast = ((1 &lt;&lt; (2 * half)) + (1 &lt;&lt; half)) * P1 + (1 &lt;&lt; half) * P2 + ((1 &lt;&lt; half) + 1) * P3
assert prod_fast == a * b
print()
print("=== 3(c) 4-bit Fast Integer Multiplication: 13 * 11 ===")
print(f"A1={A1}, A0={A0} | B1={B1}, B0={B0}")
print(f"3 products: P1 = A1*B1 = {P1}, P2 = (A1-A0)*(B0-B1) = {P2}, P3 = A0*B0 = {P3}")
print(f"Combined = 20*{P1} + 4*{P2} + 5*{P3} = {prod_fast} (exact 13*11 = {a * b})")</code></pre>
<div class="out">=== 3(a) Reverse-solving f(n) = 3*f(n/2) - n with f(16) = 194 ===
Solved f(1) = 4
Forward check: f(1)=4, f(2)=10, f(4)=26, f(8)=70, f(16)=194

=== 3(b) One-step reverse: f(n) = 11 - (n^2/4)*f(n/2), f(8) = -37 ===
Solved f(4) = 3, check f(8) = 11 - 16*3 = -37

=== 3(c) 4-bit Fast Integer Multiplication: 13 * 11 ===
A1=3, A0=1 | B1=2, B0=3
3 products: P1 = A1*B1 = 6, P2 = (A1-A0)*(B0-B1) = 2, P3 = A0*B0 = 3
Combined = 20*6 + 4*2 + 5*3 = 143 (exact 13*11 = 143)</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Gom cả ba phần kiến thức vào MỘT chương trình Python chạy thật để bạn <strong>nhìn tận mắt</strong> định lý thợ khớp thực tế đến từng chữ số: (1) theo dõi tỉ số <code>f(n) / chặn_lý_thuyết(n)</code> hội tụ về hằng số cho cả 3 trường hợp khi <code>n</code> tăng từ <code>4</code> lên <code>4,096</code>; (2) vẽ biểu đồ thanh bằng ký tự so sánh tốc độ tăng của 5 thuật toán chia để trị tại <code>n = 1,024</code>; và (3) tự cài hàm đệ quy <strong>nhân số nguyên nhanh</strong> chạy thật trên số tới 64 bit, đếm đúng số phép nhân 1 bit (<code>3<sup>k</sup></code> so với <code>4<sup>k</sup></code> của cách nhân thường)!</p>
<p><strong>Cách tự chạy trên máy bạn:</strong> Lưu đoạn mã bên dưới thành tệp <code>chia_de_tri.py</code>, mở terminal ở thư mục chứa tệp rồi gõ <code>python3 chia_de_tri.py</code> (Mac/Linux) hoặc <code>py chia_de_tri.py</code> (Windows). Chỉ dùng thư viện chuẩn <code>math</code> của Python 3.</p>

<pre><code class="language-python">import math

# Phan 1: Kiem tra ti so Dinh ly tho khi n = 2^k tang tu 4 den 4096
def iter_master(a, b, c, d, f1, k):
    val = f1
    for step in range(1, k + 1):
        n = b ** step
        val = a * val + c * (n ** d)
    return val

print("=== PART 1: Master Theorem ratios as n = 2^k grows ===")
print("   n | Case1 f/n^2 | Case2 f/(n log2 n) | Case3 f/n^(log2 3)")
print("-----+-------------+--------------------+-------------------")
exp3 = math.log2(3)
for k in [2, 4, 6, 8, 10, 12]:
    n = 2 ** k
    c1 = iter_master(2, 2, 1, 2, 1, k) / (n ** 2)
    c2 = iter_master(2, 2, 1, 1, 1, k) / (n * math.log2(n))
    c3 = iter_master(3, 2, 1, 1, 1, k) / (n ** exp3)
    print(f"{n:4d} |    {c1:8.4f} |           {c2:8.4f} |          {c3:8.4f}")

# Phan 2: Bieu do thanh ASCII so sanh so phep toan tai n = 1024 (thang log)
print()
print("=== PART 2: Operations at n = 1024 (ASCII bar chart, log scale) ===")
n_demo = 1024
models = [
    ("Binary Search O(log n)    ", 2 * int(math.log2(n_demo)) + 2),
    ("Max &amp; Min     O(n)        ", (3 * n_demo) // 2 - 2),
    ("Merge Sort    O(n log n)  ", n_demo * int(math.log2(n_demo))),
    ("Fast Mult     O(n^1.5850) ", 3 ** int(math.log2(n_demo))),
    ("Naive Mult    O(n^2)      ", n_demo ** 2),
]
for label, ops in models:
    bar_len = max(1, int(math.log2(ops) * 2))
    bar = "#" * bar_len
    print(f"{label}: {ops:9d} | {bar}")

# Phan 3: Tu cai de quy Nhan so nguyen nhanh (Rosen 8.3) va dem phep nhan 1-bit
def fast_mult(x, y, bits, counter):
    if bits == 1:
        counter[0] += 1
        return x * y
    half = bits // 2
    mask = (1 &lt;&lt; half) - 1
    x1, x0 = x &gt;&gt; half, x &amp; mask
    y1, y0 = y &gt;&gt; half, y &amp; mask
    p1 = fast_mult(x1, y1, half, counter)
    p3 = fast_mult(x0, y0, half, counter)
    # Xu ly dau sach se cho (x1 - x0) * (y0 - y1)
    dx = x1 - x0
    dy = y0 - y1
    sign = -1 if (dx &lt; 0) ^ (dy &lt; 0) else 1
    p2 = sign * fast_mult(abs(dx), abs(dy), half, counter)
    return ((1 &lt;&lt; bits) + (1 &lt;&lt; half)) * p1 + (1 &lt;&lt; half) * p2 + ((1 &lt;&lt; half) + 1) * p3

print()
print("=== PART 3: Real recursive Fast Mult vs Naive 1-bit multiplications ===")
print("bits | Fast mults (3^k) | Naive mults (4^k) | Speedup | Exact match?")
print("-----+------------------+-------------------+---------+-------------")
for k in range(1, 7):
    bits = 2 ** k
    x = (1 &lt;&lt; bits) - 5
    y = (1 &lt;&lt; (bits - 1)) + 3
    cnt = [0]
    res = fast_mult(x, y, bits, cnt)
    naive = bits * bits
    assert res == x * y
    assert cnt[0] == 3 ** k
    print(f"{bits:4d} | {cnt[0]:16d} | {naive:17d} | {naive / cnt[0]:6.2f}x | True")</code></pre>
<div class="out">=== PART 1: Master Theorem ratios as n = 2^k grows ===
   n | Case1 f/n^2 | Case2 f/(n log2 n) | Case3 f/n^(log2 3)
-----+-------------+--------------------+-------------------
   4 |      1.7500 |             1.5000 |            2.1111
  16 |      1.9375 |             1.2500 |            2.6049
  64 |      1.9844 |             1.1667 |            2.8244
 256 |      1.9961 |             1.1250 |            2.9220
1024 |      1.9990 |             1.1000 |            2.9653
4096 |      1.9998 |             1.0833 |            2.9846

=== PART 2: Operations at n = 1024 (ASCII bar chart, log scale) ===
Binary Search O(log n)    :        22 | ########
Max &amp; Min     O(n)        :      1534 | #####################
Merge Sort    O(n log n)  :     10240 | ##########################
Fast Mult     O(n^1.5850) :     59049 | ###############################
Naive Mult    O(n^2)      :   1048576 | ########################################

=== PART 3: Real recursive Fast Mult vs Naive 1-bit multiplications ===
bits | Fast mults (3^k) | Naive mults (4^k) | Speedup | Exact match?
-----+------------------+-------------------+---------+-------------
   2 |                3 |                 4 |   1.33x | True
   4 |                9 |                16 |   1.78x | True
   8 |               27 |                64 |   2.37x | True
  16 |               81 |               256 |   3.16x | True
  32 |              243 |              1024 |   4.21x | True
  64 |              729 |              4096 |   5.62x | True</div>

<p>Đọc kỹ Phần 1: với TH 1 (<code>2f(n/2) + n<sup>2</sup></code>), tỉ số hội tụ về <code>2.0000</code>; với TH 2 (<code>2f(n/2) + n</code>), tỉ số hội tụ về <code>1.0000</code>; với TH 3 (<code>3f(n/2) + n</code>), tỉ số hội tụ về <code>3.0000</code>. Nếu bạn chia cho một ước lượng Big-O SAI, cột đó sẽ vọt lên <code>∞</code> hoặc tụt về <code>0</code> ngay lập tức! Còn ở Phần 3, một hàm đệ quy 15 dòng chạy thật đã kéo <code>4,096</code> phép nhân 1 bit xuống còn <code>729</code> (<strong>nhanh hơn 5.62 lần</strong> ngay ở cỡ 64 bit — và lên tới khoá RSA 2048 bit thì khoảng cách còn lớn hơn nhiều!).</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Đối chiếu các đề Progress Test 2 và Final Exam MAD101 thật, các câu thuộc bài truy hồi chia để trị xoay quanh bốn dạng quen mặt:</p>
<ol>
  <li><strong>Dạng "f(n) là O(?)" / "Give the best big-O estimate of f(n)":</strong> Cho <code>f(n) = a·f(n/b) + c·n<sup>d</sup></code> (hàm tăng), yêu cầu chọn Big-O chặt nhất bằng định lý thợ Rosen (đủ cả 3 trường hợp, rất hay gài bẫy hằng số <code>d = 0</code>!).</li>
  <li><strong>Dạng đọc tham số <code>a, b</code> từ thuật toán:</strong> Cho Tìm kiếm nhị phân, Merge Sort, Nhân nhanh hoặc mô tả bằng lời (<em>"chia bài toán cỡ <code>n</code> thành <code>a</code> bài con cỡ <code>n / b</code> và tốn <code>c·n<sup>d</sup></code> để gộp"</em>), hỏi hệ số hoặc Big-O.</li>
  <li><strong>Dạng tính xuôi / tính ngược tại <code>n = b<sup>k</sup></code>:</strong> Cho <code>f(n) = a·f(n/b) + g(n)</code> cùng một giá trị lớn như <code>f(81)</code> hay <code>f(32)</code>, bắt tìm ngược <code>f(1)</code> (hoặc thay 1 bước tìm <code>f(n/b)</code>) — dạng này KHÔNG dùng định lý thợ mà thay số tính trực tiếp!</li>
  <li><strong>Dạng công thức chính xác (Định lý 1) &amp; nhận diện điều kiện:</strong> Nhận ra <code>f(n) = a·f(n/b) + c</code> có công thức chính xác <code>f(1) + c·log<sub>b</sub> n</code> (khi <code>a = 1</code>) hoặc <code>C<sub>1</sub>·n<sup>log<sub>b</sub> a</sup> + C<sub>2</sub></code> (khi <code>a &gt; 1</code>).</li>
</ol>

<table>
  <thead>
    <tr><th>Từ khoá tiếng Anh trong đề</th><th>Nghĩa tiếng Việt</th><th>Báo hiệu phải làm gì</th></tr>
  </thead>
  <tbody>
    <tr><td><em>"best big-O estimate" / "f(n) is O(?)"</em></td><td>ước lượng Big-O chặt nhất</td><td>Dùng Định lý thợ Rosen: so <code>a</code> với <code>b<sup>d</sup></code></td></tr>
    <tr><td><em>"increasing function"</em></td><td>hàm tăng (đồng biến)</td><td>Điều kiện để Định lý thợ đúng cho mọi <code>n</code>, không chỉ <code>b<sup>k</sup></code></td></tr>
    <tr><td><em>"when n is even" / "n = b<sup>k</sup>"</em></td><td>khi n chẵn / n là luỹ thừa của b</td><td>Điều kiện chia hết chuẩn của bài toán chia để trị</td></tr>
    <tr><td><em>"subproblems of size n/b"</em></td><td>các bài toán con cỡ n/b</td><td>Đọc ngay <code>a</code> = số bài con, <code>b</code> = mẫu số chia</td></tr>
    <tr><td><em>"Assume f(81) = …, find f(1)"</em></td><td>cho f(81), tìm f(1)</td><td>Đặt <code>f(1) = x</code>, lặp lên <code>1 → 3 → 9 → 27 → 81</code> rồi giải <code>x</code></td></tr>
  </tbody>
</table>

<h4>Sáu câu trắc nghiệm kiểu đề thật (đã kiểm mọi đáp số bằng Python)</h4>
<ol>
  <li><strong>Câu 1.</strong> Giả sử <code>f</code> là hàm tăng thoả <code>f(n) = 3f(n / 2) + n<sup>2</sup></code> với mọi <code>n</code> là luỹ thừa của 2. Ước lượng Big-O tốt nhất của <code>f(n)</code> là gì?<br>
  A. <code>O(n<sup>log<sub>2</sub> 3</sup>)</code> &nbsp; · &nbsp; B. <code>O(n<sup>2</sup>)</code> &nbsp; · &nbsp; C. <code>O(n<sup>2</sup> log n)</code> &nbsp; · &nbsp; D. <code>O(n<sup>3</sup>)</code><br>
  <strong>Đáp án: B — <code>O(n<sup>2</sup>)</code>.</strong> Ta có <code>a = 3, b = 2, d = 2</code> ⇒ <code>b<sup>d</sup> = 2<sup>2</sup> = 4</code>. Vì <code>a = 3 &lt; 4</code> nên rơi vào TH 1 ⇒ <code>O(n<sup>2</sup>)</code>.<br>
  <em>Vì sao phương án nhiễu A hấp dẫn mà sai:</em> So nhầm <code>a = 3 &gt; b = 2</code> thay vì so với <code>b<sup>d</sup> = 4</code> rồi nhảy sang TH 3!</li>

  <li><strong>Câu 2.</strong> Giả sử <code>f</code> là hàm tăng thoả <code>f(n) = 4f(n / 2) + 3n<sup>2</sup></code> với mọi <code>n = 2<sup>k</sup></code>. Ước lượng Big-O tốt nhất của <code>f(n)</code> là gì?<br>
  A. <code>O(n<sup>2</sup>)</code> &nbsp; · &nbsp; B. <code>O(n<sup>3</sup>)</code> &nbsp; · &nbsp; C. <code>O(n<sup>2</sup> log n)</code> &nbsp; · &nbsp; D. <code>O(n log n)</code><br>
  <strong>Đáp án: C — <code>O(n<sup>2</sup> log n)</code>.</strong> Ta có <code>a = 4, b = 2, c = 3, d = 2</code> ⇒ <code>b<sup>d</sup> = 2<sup>2</sup> = 4 = a</code>. Rơi vào TH 2 ⇒ <code>O(n<sup>2</sup> log n)</code>.<br>
  <em>Vì sao phương án nhiễu A hấp dẫn mà sai:</em> Quên nhân thêm <code>log n</code> ở TH 2 (khi mọi tầng hoà nhau thì bắt buộc nhân thêm <code>log<sub>2</sub> n</code> tầng!).</li>

  <li><strong>Câu 3.</strong> Giả sử <code>f</code> là hàm tăng thoả <code>f(n) = 8f(n / 2) + n<sup>2</sup></code> với mọi <code>n = 2<sup>k</sup></code>. Ước lượng Big-O tốt nhất của <code>f(n)</code> là gì?<br>
  A. <code>O(n<sup>3</sup>)</code> &nbsp; · &nbsp; B. <code>O(n<sup>2</sup> log n)</code> &nbsp; · &nbsp; C. <code>O(n<sup>2</sup>)</code> &nbsp; · &nbsp; D. <code>O(n<sup>4</sup>)</code><br>
  <strong>Đáp án: A — <code>O(n<sup>3</sup>)</code>.</strong> Ta có <code>a = 8, b = 2, d = 2</code> ⇒ <code>b<sup>d</sup> = 4</code>. Vì <code>a = 8 &gt; 4</code> nên rơi vào TH 3 ⇒ <code>O(n<sup>log<sub>2</sub> 8</sup>) = O(n<sup>3</sup>)</code>.<br>
  <em>Vì sao phương án nhiễu D hấp dẫn mà sai:</em> Lấy <code>8 / 2 = 4</code> thay vì tính <code>log<sub>2</sub> 8 = 3</code>!</li>

  <li><strong>Câu 4.</strong> Giả sử <code>f</code> là hàm tăng thoả <code>f(n) = 4f(n / 2) + 7</code> với mọi <code>n = 2<sup>k</sup></code>. Ước lượng Big-O tốt nhất của <code>f(n)</code> là gì?<br>
  A. <code>O(log n)</code> &nbsp; · &nbsp; B. <code>O(n)</code> &nbsp; · &nbsp; C. <code>O(n log n)</code> &nbsp; · &nbsp; D. <code>O(n<sup>2</sup>)</code><br>
  <strong>Đáp án: D — <code>O(n<sup>2</sup>)</code>.</strong> Hằng số <code>7 = 7 · n<sup>0</sup></code> ⇒ <code>d = 0</code>! Do đó <code>b<sup>d</sup> = 2<sup>0</sup> = 1</code>. Vì <code>a = 4 &gt; 1</code> nên rơi vào TH 3 ⇒ <code>O(n<sup>log<sub>2</sub> 4</sup>) = O(n<sup>2</sup>)</code>.<br>
  <em>Vì sao phương án nhiễu A hấp dẫn mà sai:</em> Thấy <code>+ 7</code> là hằng số rồi tưởng nhầm "cộng hằng số = tìm nhị phân = <code>O(log n)</code>" — điều đó CHỈ đúng khi <code>a = 1</code>!</li>

  <li><strong>Câu 5.</strong> Cho <code>f(n) = 2f(n / 2) + n</code> với mọi <code>n = 2<sup>k</sup></code>, biết <code>f(32) = 224</code>. Tìm <code>f(1)</code>.<br>
  A. <code>1</code> &nbsp; · &nbsp; B. <code>2</code> &nbsp; · &nbsp; C. <code>4</code> &nbsp; · &nbsp; D. <code>6</code><br>
  <strong>Đáp án: B — <code>2</code>.</strong> Lặp tay cho <code>n = 2<sup>k</sup></code>: <code>f(2<sup>k</sup>) = 2<sup>k</sup> · f(1) + k · 2<sup>k</sup></code>. Với <code>32 = 2<sup>5</sup></code> (<code>k = 5</code>): <code>32 · f(1) + 5 · 32 = 224 ⇒ 32 · f(1) + 160 = 224 ⇒ 32 · f(1) = 64 ⇒ f(1) = 2</code>. Kiểm xuôi: <code>f(1)=2 → f(2)=6 → f(4)=16 → f(8)=40 → f(16)=96 → f(32)=224</code>!<br>
  <em>Vì sao phương án nhiễu D hấp dẫn mà sai:</em> Quên nhân <code>k = 5</code> trong <code>k · 32</code> rồi tính <code>(224 − 32) / 32 = 6</code>!</li>

  <li><strong>Câu 6.</strong> Một thuật toán chia để trị tách đầu vào cỡ <code>n</code> thành <code>7</code> bài toán con cỡ <code>n / 2</code> và tốn thời gian <code>O(n<sup>2</sup>)</code> để chia và gộp. Độ phức tạp Big-O tốt nhất là gì?<br>
  A. <code>O(n<sup>2</sup>)</code> &nbsp; · &nbsp; B. <code>O(n<sup>2</sup> log n)</code> &nbsp; · &nbsp; C. <code>O(n<sup>log<sub>2</sub> 7</sup>)</code> &nbsp; · &nbsp; D. <code>O(n<sup>log<sub>7</sub> 2</sup>)</code><br>
  <strong>Đáp án: C — <code>O(n<sup>log<sub>2</sub> 7</sup>)</code>.</strong> Truy hồi là <code>f(n) = 7f(n / 2) + c · n<sup>2</sup></code>. Có <code>a = 7, b = 2, d = 2</code> ⇒ <code>b<sup>d</sup> = 4</code>. Vì <code>7 &gt; 4</code> nên TH 3 cho <code>O(n<sup>log<sub>2</sub> 7</sup>)</code> (<code>log<sub>2</sub> 7 ≈ 2.8074</code>).<br>
  <em>Vì sao phương án nhiễu D hấp dẫn mà sai:</em> Lộn ngược cơ số lô-ga-rít (<code>log<sub>7</sub> 2 ≈ 0.3562 &lt; 2</code>, vô lý vì riêng bước gộp đã tốn tới <code>n<sup>2</sup></code>!).</li>
</ol>

<pre><code class="language-python">import math

def eval_dc(a, b, c, d, f1, k):
    val = f1
    for step in range(1, k + 1):
        n = b ** step
        val = a * val + c * (n ** d)
    return val

# Cau 1: f(n) = 3*f(n/2) + n^2 -&gt; a=3 &lt; b^d=4 -&gt; TH 1 -&gt; O(n^2) (Dap an B)
a1, b1, d1 = 3, 2, 2
assert a1 &lt; b1 ** d1
r1 = eval_dc(a1, b1, 1, d1, 1, 12) / ((2 ** 12) ** 2)
print(f"Q1 (Case 1, O(n^2) -&gt; B): a={a1} &lt; b^d={b1**d1}, f(4096)/4096^2 = {r1:.4f}")

# Cau 2: f(n) = 4*f(n/2) + 3*n^2 -&gt; a=4 == b^d=4 -&gt; TH 2 -&gt; O(n^2 log n) (Dap an C)
a2, b2, d2 = 4, 2, 2
assert a2 == b2 ** d2
r2 = eval_dc(a2, b2, 3, d2, 1, 12) / (((2 ** 12) ** 2) * 12)
print(f"Q2 (Case 2, O(n^2 log n) -&gt; C): a={a2} == b^d={b2**d2}, f(4096)/(4096^2*12) = {r2:.4f}")

# Cau 3: f(n) = 8*f(n/2) + n^2 -&gt; a=8 &gt; b^d=4 -&gt; TH 3 -&gt; O(n^(log_2 8)) = O(n^3) (Dap an A)
a3, b3, d3 = 8, 2, 2
assert a3 &gt; b3 ** d3
exp3 = math.log(a3, b3)
r3 = eval_dc(a3, b3, 1, d3, 1, 10) / ((2 ** 10) ** exp3)
print(f"Q3 (Case 3, O(n^3) -&gt; A): a={a3} &gt; b^d={b3**d3}, log2(8)={exp3:.4f}, f(1024)/1024^3 = {r3:.4f}")

# Cau 4: f(n) = 4*f(n/2) + 7 (hang so =&gt; d=0) -&gt; a=4 &gt; 2^0=1 -&gt; TH 3 -&gt; O(n^2) (Dap an D)
a4, b4, d4 = 4, 2, 0
assert a4 &gt; b4 ** d4
exp4 = math.log(a4, b4)
r4 = eval_dc(a4, b4, 7, d4, 1, 10) / ((2 ** 10) ** exp4)
print(f"Q4 (d=0 trap, O(n^2) -&gt; D): a={a4} &gt; b^d={b4**d4}, log2(4)={exp4:.4f}, f(1024)/1024^2 = {r4:.4f}")

# Cau 5: Tinh nguoc f(n) = 2*f(n/2) + n, f(32) = 224 -&gt; tim f(1) (Dap an B: 2)
# Cong thuc: f(2^k) = 2^k * f(1) + k * 2^k =&gt; 32*f(1) + 5*32 = 224 =&gt; f(1) = 2
f1_q5 = (224 - 5 * 32) // 32
assert eval_dc(2, 2, 1, 1, f1_q5, 5) == 224
distractor_forget_k = (224 - 32) // 32
print(f"Q5 (Reverse solve -&gt; B): f(1) = {f1_q5}, check f(32) = {eval_dc(2, 2, 1, 1, f1_q5, 5)} (distractor forgetting k=5 gives {distractor_forget_k})")

# Cau 6: 7 bai con co n/2 + gop O(n^2) -&gt; a=7 &gt; b^d=4 -&gt; O(n^(log_2 7)) (Dap an C)
a6, b6, d6 = 7, 2, 2
assert a6 &gt; b6 ** d6
exp6 = math.log(a6, b6)
print(f"Q6 (7 subproblems -&gt; C): a={a6} &gt; b^d={b6**d6}, log2(7) = {exp6:.4f} (O(n^(log_2 7)))")</code></pre>
<div class="out">Q1 (Case 1, O(n^2) -&gt; B): a=3 &lt; b^d=4, f(4096)/4096^2 = 3.9050
Q2 (Case 2, O(n^2 log n) -&gt; C): a=4 == b^d=4, f(4096)/(4096^2*12) = 3.0833
Q3 (Case 3, O(n^3) -&gt; A): a=8 &gt; b^d=4, log2(8)=3.0000, f(1024)/1024^3 = 1.9990
Q4 (d=0 trap, O(n^2) -&gt; D): a=4 &gt; b^d=1, log2(4)=2.0000, f(1024)/1024^2 = 3.3333
Q5 (Reverse solve -&gt; B): f(1) = 2, check f(32) = 224 (distractor forgetting k=5 gives 6)
Q6 (7 subproblems -&gt; C): a=7 &gt; b^d=4, log2(7) = 2.8074 (O(n^(log_2 7)))</div>

<div class="callout ok"><strong>Mẹo tự kiểm 30 giây trong phòng thi:</strong><br>
1. <strong>Kiểm cận dưới:</strong> Đáp án Big-O cuối cùng KHÔNG BAO GIỜ tăng chậm hơn <code>g(n) = n<sup>d</sup></code>! (Nếu bạn ra <code>O(n<sup>0.356</sup>)</code> trong khi <code>g(n) = n<sup>2</sup></code> thì bạn vừa lộn ngược <code>log<sub>b</sub> a</code>!)<br>
2. <strong>Kiểm bẫy hằng số:</strong> Gặp <code>+ c</code> đã đặt <code>d = 0</code> và tính <code>b<sup>0</sup> = 1</code> chưa?<br>
3. <strong>Kiểm bài tính ngược:</strong> Tìm ra <code>f(1)</code> xong, LUÔN thay xuôi <code>1 → b → b<sup>2</sup> → … → b<sup>k</sup></code> — chỉ mất 10 giây mà bắt sạch 100% lỗi nhầm dấu/nhân chia!</div>

<h3>Ở công ty làm thế nào</h3>
<p>Truy hồi chia để trị không phải bài tập giấy trắng — nó là phép toán đứng sau các thư viện chuẩn bạn gọi mỗi ngày trong Node.js, Java/Spring Boot, Python và PostgreSQL:</p>
<ul>
  <li><strong>Nhân số nguyên cực lớn &amp; mật mã học (Karatsuba trong thực tế):</strong> Kiểu <code>int</code> của Python và <code>BigInteger.multiply()</code> trong Java tự động chuyển từ phép nhân <code>O(n<sup>2</sup>)</code> sang nhân nhanh kiểu Karatsuba <code>O(n<sup>1.5850</sup>)</code> khi số vượt ngưỡng độ dài bit. Nhờ vậy phép luỹ thừa mô-đun RSA trong OpenSSL và <code>node:crypto</code> chạy nhanh hơn hẳn (muốn học sâu phần mật mã RSA này, xem tiếp khoá <a href="/courses/applied-cryptography/learn?lessonSlug=crypto-5-2-rsa">Applied Cryptography — Bài 5.2</a>).</li>
  <li><strong>Chỉ mục cơ sở dữ liệu &amp; truy vấn phân tán:</strong> Chỉ mục B-tree trong PostgreSQL chia không gian tìm kiếm theo hệ số nhánh <code>b</code> lớn nhưng chỉ đi xuống đúng <strong>1</strong> nhánh (<code>a = 1, d = 0 ⇒ O(log<sub>b</sub> n)</code>). Ngược lại, nếu một truy vấn chạy trên cơ sở dữ liệu chia mảnh (sharded DB) phải quét CẢ <code>b</code> mảnh rồi gộp <code>O(n)</code> dòng ở nút điều phối (<code>a = b, d = 1</code>), tổng công việc vẫn là <code>O(n log n)</code> — đó là lý do kiến trúc sư hệ thống luôn tìm cách tỉa phân vùng (partition pruning) để kéo <code>a</code> từ <code>b</code> về <code>1</code>!</li>
  <li><strong>Sắp xếp thực chiến &amp; vòng phỏng vấn:</strong> Bảo chứng <code>M(n) = 2M(n/2) + n = O(n log n)</code> của Merge Sort là nền tảng của sắp xếp ngoài đĩa trong PostgreSQL và là một nửa của <strong>Timsort</strong> (đang chạy bên dưới <code>list.sort()</code> của Python, <code>Arrays.sort(Object[])</code> của Java, và <code>Array.prototype.sort</code> của V8/Node.js). Sau MAD101, bạn sẽ đi sâu các thuật toán này ở môn <a href="/academy/courses/data-structures-and-algorithms">CSD201 (Cấu trúc dữ liệu &amp; Giải thuật)</a> và luyện phỏng vấn sâu ở khoá <a href="/courses/dsa-interview/learn?lessonSlug=dsa-0-1-big-o">DSA Interview — Bài 0.1 (Big-O)</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-1-co-ban">Bài 4.1 (Tìm kiếm nhị phân)</a> và <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-3-sap-xep">Bài 1.3 (Sắp xếp)</a>.</li>
</ul>

<div class="note-ct"><strong>Liên hệ dự án thật cuongthai.com (số giả định):</strong> Giả sử cuongthai.com lưu <code>1,048,576</code> (<code>= 2<sup>20</sup></code>) mốc thời gian nộp bài quiz đã sắp xếp trong chỉ mục. Tìm một lượt nộp bằng tìm kiếm nhị phân theo truy hồi <code>f(n) = f(n / 2) + 2</code> chỉ tốn tối đa <code>2 · 20 + 2 = 42</code> phép so sánh — tức thì! Còn khi xuất báo cáo và sắp xếp <code>65,536</code> (<code>= 2<sup>16</sup></code>) dòng bằng Merge Sort theo <code>M(n) = 2M(n / 2) + n</code>, số phép so sánh khoảng <code>65,536 × 16 = 1,048,576</code>, vẫn xong trong vài mili-giây. Nhưng nếu một đoạn code review ẩu lại gọi đệ quy 4 nhánh cỡ <code>n / 2</code> kèm copy mảng (<code>a = 4, b = 2, d = 1 ⇒ O(n<sup>2</sup>)</code>), cùng <code>65,536</code> dòng đó sẽ nổ lên <code>4.29 tỷ</code> phép toán và treo cứng event loop của Node.js!</div>

<p><strong>Góc kẻ xấu / sự cố hiệu năng — khi cú chia cân bằng bị phá vỡ:</strong> Vì sao thuật toán Quicksort viết ngây thơ lại nguy hiểm khi mở API ra internet? Trên dữ liệu ngẫu nhiên, Quicksort chia gần đôi nên theo <code>T(n) = 2T(n / 2) + n = O(n log n)</code>. Nhưng kẻ tấn công biết bạn chọn phần tử đầu/cuối làm chốt (pivot) có thể gửi mảng đầu vào cố ý làm Quicksort luôn tách <code>n</code> thành <code>n − 1</code> và <code>0</code>! Truy hồi lập tức sụp từ <strong>chia để trị</strong> xuống <strong>trừ dần</strong> <code>T(n) = T(n − 1) + n = O(n<sup>2</sup>)</code> — biến một request vài mili-giây thành đòn tấn công từ chối dịch vụ làm kẹt CPU (Algorithmic Complexity DoS). Cách phòng: không tự viết Quicksort chốt cố định trong sản phẩm thật; hãy dùng hàm sắp xếp chuẩn của ngôn ngữ (Timsort / Introsort / chốt ngẫu nhiên) để bảo vệ chặn xấu nhất <code>O(n log n)</code>.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Cả Tìm kiếm nhị phân lẫn Merge Sort đều chặt đôi mảng ở mỗi bước. Vì sao Tìm kiếm nhị phân chỉ là <code>O(log n)</code> còn Merge Sort là <code>O(n log n)</code>?"</strong><br>
  <em>Trả lời ngắn:</em> Tìm kiếm nhị phân vứt hẳn một nửa nên chỉ đệ quy <code>a = 1</code> bài con với chi phí gộp <code>O(1)</code> (<code>d = 0</code>), cho <code>f(n) = f(n/2) + c</code> ⇒ <code>a = 1 = 2<sup>0</sup></code> ⇒ <code>O(log n)</code>. Còn Merge Sort phải sắp xếp CẢ HAI nửa (<code>a = 2</code>) và tốn <code>O(n)</code> để trộn (<code>d = 1</code>), cho <code>M(n) = 2M(n/2) + n</code> ⇒ <code>a = 2 = 2<sup>1</sup></code> ⇒ <code>O(n log n)</code>.</li>
  <li><strong>"Nếu mình sửa Merge Sort để chia mảng thành 3 phần bằng nhau (<code>3M(n / 3) + c·n</code>) thì độ phức tạp Big-O có tốt hơn không?"</strong><br>
  <em>Trả lời ngắn:</em> Không! Với <code>a = 3, b = 3, d = 1</code>, ta vẫn có <code>a = b<sup>d</sup> = 3</code> (Trường hợp 2 của định lý thợ), nên độ phức tạp vẫn là <code>O(n log n)</code>. Chia 3 chỉ giảm chiều cao cây từ <code>log<sub>2</sub> n</code> xuống <code>log<sub>3</sub> n</code> (chênh nhau một hằng số), trong khi bước trộn 3 mảng lại cần nhiều phép so sánh hơn một chút.</li>
  <li><strong>"Em viết một hàm đệ quy tự gọi chính nó 2 lần trên cỡ <code>n / 2</code>, cộng thêm một vòng lặp <code>O(n<sup>2</sup>)</code> trước khi trả về. Độ phức tạp thời gian là bao nhiêu và vì sao?"</strong><br>
  <em>Trả lời ngắn:</em> Truy hồi là <code>T(n) = 2T(n/2) + c·n<sup>2</sup></code>. Ta có <code>a = 2 &lt; b<sup>d</sup> = 2<sup>2</sup> = 4</code> (Trường hợp 1 của định lý thợ), nên độ phức tạp là <strong><code>O(n<sup>2</sup>)</code></strong> — vòng lặp <code>n<sup>2</sup></code> ở tầng gốc thống trị vì mỗi tầng sâu hơn chi phí giảm một nửa (<code>n<sup>2</sup> + n<sup>2</sup>/2 + n<sup>2</sup>/4 + … &lt; 2n<sup>2</sup></code>).</li>
</ol>

<h3>★ Nâng cao / ngoài giáo trình</h3>
<div class="callout warn"><strong>Ngoài syllabus FLM — KHÔNG thi trong MAD101:</strong> Hai ý dưới đây dành cho bạn nào muốn hiểu sâu hơn khi học CSD201 hoặc đọc sách thuật toán CLRS; đề thi MAD101 chỉ dùng đúng Định lý 1 &amp; Định lý 2 của Rosen ở trên.</div>
<ul>
  <li><strong>Khi <code>g(n)</code> dính thêm thừa số <code>log</code> (Định lý thợ mở rộng kiểu CLRS):</strong> Bản của Rosen đòi <code>g(n) = c · n<sup>d</sup></code> nên không phân loại trực tiếp được <code>T(n) = 2T(n / 2) + n · log n</code>. Dùng trực tiếp cây đệ quy, tầng <code>j</code> tốn xấp xỉ <code>n · log(n / 2<sup>j</sup>)</code>, cộng qua <code>log<sub>2</sub> n</code> tầng sẽ ra <strong><code>Θ(n · (log n)<sup>2</sup>)</code></strong>! Tổng quát, khi <code>a = b<sup>d</sup></code> và <code>g(n) = Θ(n<sup>d</sup> · (log n)<sup>p</sup>)</code> với <code>p &gt; −1</code>, kết quả tăng thêm MỘT bậc log: <code>Θ(n<sup>d</sup> · (log n)<sup>p+1</sup>)</code>.</li>
  <li><strong>Khi chia KHÔNG đều nhau (trực giác định lý Akra–Bazzi):</strong> Xét <code>T(n) = T(n / 3) + T(2n / 3) + n</code> (như Quicksort luôn chia lệch tỉ lệ 1/3 và 2/3). Để ý mọi tầng đầy đủ vẫn có tổng công việc bằng <code>(1/3)n + (2/3)n = n</code>, còn nhánh sâu nhất có chiều cao <code>log<sub>3/2</sub> n = O(log n)</code> — nên độ phức tạp VẪN là <strong><code>Θ(n log n)</code></strong>!</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <p>Làm cả 4 bài <strong>bằng tay trên giấy TRƯỚC</strong>, rồi tự viết/chạy Python (cần ôn hàm đệ quy Python thì xem <a href="/courses/python/learn?lessonSlug=py-2-1-ham">Python Bài 2.1</a>) để đối chiếu từng con số với đáp án mẫu bên dưới.</p>
  <ol>
    <li><strong>Lặp tay với <code>n = 2<sup>k</sup></code>:</strong> Bung ngược <code>f(n) = 2f(n / 2) + 3</code> với <code>f(1) = 5</code> để tìm công thức đóng chính xác cho <code>n = 2<sup>k</sup></code> (kiểm chéo luôn bằng Định lý 1!). Tính <code>f(8)</code> và <code>f(64)</code>. <em>(Đáp số đối chiếu: <code>f(n) = 8n − 3</code>; <code>f(8) = 61</code>, <code>f(64) = 509</code>.)</em></li>
    <li><strong>Luyện đủ 3 trường hợp Định lý thợ:</strong> Phân loại từng hàm tăng sau bằng Định lý thợ Rosen (ghi rõ <code>a, b, d, b<sup>d</sup></code> và số thứ tự Trường hợp):<br>
      (a) <code>f(n) = 2f(n / 4) + n</code> &nbsp; · &nbsp; (b) <code>f(n) = 3f(n / 3) + 4n</code> &nbsp; · &nbsp; (c) <code>f(n) = 5f(n / 2) + n<sup>2</sup></code>.<br>
      <em>(Đáp số đối chiếu: (a) TH 1 ⇒ <code>O(n)</code>; (b) TH 2 ⇒ <code>O(n log n)</code>; (c) TH 3 ⇒ <code>O(n<sup>log<sub>2</sub> 5</sup>) ≈ O(n<sup>2.3219</sup>)</code>.)</em></li>
    <li><strong>Tính ngược kiểu đề FE:</strong> Cho <code>f(n) = 2f(n / 3) + 5</code> và <code>f(81) = 155</code>, tìm <code>f(1)</code> rồi kiểm xuôi <code>f(1) → f(3) → f(9) → f(27) → f(81)</code>. <em>(Đáp số đối chiếu: <code>f(1) = 5</code>; chuỗi <code>5, 15, 35, 75, 155</code>.)</em></li>
    <li><strong>Nhân nhanh 4 bit bằng tay:</strong> Nhân <code>a = 14 = (1110)<sub>2</sub></code> và <code>b = 9 = (1001)<sub>2</sub></code> bằng đẳng thức 3 tích của Rosen 8.3. Ghi rõ <code>A<sub>1</sub>, A<sub>0</sub>, B<sub>1</sub>, B<sub>0</sub></code> và <code>P<sub>1</sub>, P<sub>2</sub>, P<sub>3</sub></code>. <em>(Đáp số đối chiếu: <code>P<sub>1</sub> = 6, P<sub>2</sub> = −1, P<sub>3</sub> = 2</code> ⇒ <code>20(6) + 4(−1) + 5(2) = 126</code>.)</em></li>
  </ol>
  <p><strong>Đạt khi:</strong> Bài tính tay trên giấy của bạn khớp hết bốn đáp số đối chiếu ở trên, VÀ đoạn Python kiểm chứng của bạn chạy xanh mọi lệnh <code>assert</code> với output y hệt bên dưới.</p>
</div>

<pre><code class="language-python">import math

# Bai 1: Lap tay f(n) = 2*f(n/2) + 3, f(1) = 5 cho n = 2^k
# Cong thuc dong (Dinh ly 1): f(n) = (5 + 3/(2-1))*n - 3/(2-1) = 8*n - 3
def p1_rec(n):
    return 5 if n == 1 else 2 * p1_rec(n // 2) + 3

print("=== Practice 1: f(n) = 2*f(n/2) + 3, f(1) = 5 ===")
for k in [0, 1, 2, 3, 6]:
    n = 2 ** k
    v = p1_rec(n)
    assert v == 8 * n - 3
    print(f"n = {n:2d}: f(n) = {v:3d} (= 8*{n} - 3)")

# Bai 2: Phan loai 3 truy hoi bang Dinh ly tho Rosen
print()
print("=== Practice 2: Master Theorem classification ===")
cases = [
    ("2(a) f(n) = 2f(n/4) + n", 2, 4, 1, "Case 1 (2 &lt; 4) =&gt; O(n)"),
    ("2(b) f(n) = 3f(n/3) + 4n", 3, 3, 1, "Case 2 (3 = 3) =&gt; O(n log n)"),
    ("2(c) f(n) = 5f(n/2) + n^2", 5, 2, 2, "Case 3 (5 &gt; 4) =&gt; O(n^(log_2 5))"),
]
for name, a, b, d, verdict in cases:
    bd = b ** d
    log_ba = math.log(a, b)
    print(f"{name}: a={a}, b^d={bd}, log_b(a)={log_ba:.4f} -&gt; {verdict}")

# Bai 3: Tinh nguoc f(n) = 2*f(n/3) + 5, f(81) = 155 =&gt; tim f(1)
def p3_forward(f1):
    vals = {1: f1}
    for n in [3, 9, 27, 81]:
        vals[n] = 2 * vals[n // 3] + 5
    return vals

f1_p3 = (155 + 5) // 16 - 5
vals_p3 = p3_forward(f1_p3)
assert vals_p3[81] == 155
print()
print("=== Practice 3: f(n) = 2*f(n/3) + 5, f(81) = 155 ===")
print(f"f(1) = {f1_p3} | Check: " + ", ".join(f"f({n})={vals_p3[n]}" for n in [1, 3, 9, 27, 81]))

# Bai 4: Nhan nhanh 4 bit cho 14 * 9
a, b, half = 14, 9, 2
A1, A0 = a &gt;&gt; half, a &amp; 3
B1, B0 = b &gt;&gt; half, b &amp; 3
P1 = A1 * B1
P2 = (A1 - A0) * (B0 - B1)
P3 = A0 * B0
total = 20 * P1 + 4 * P2 + 5 * P3
assert total == a * b
print()
print("=== Practice 4: 4-bit Fast Mult for 14 * 9 ===")
print(f"A1={A1}, A0={A0}, B1={B1}, B0={B0} | P1={P1}, P2={P2}, P3={P3} | Result = {total} (= 14*9)")</code></pre>
<div class="out">=== Practice 1: f(n) = 2*f(n/2) + 3, f(1) = 5 ===
n =  1: f(n) =   5 (= 8*1 - 3)
n =  2: f(n) =  13 (= 8*2 - 3)
n =  4: f(n) =  29 (= 8*4 - 3)
n =  8: f(n) =  61 (= 8*8 - 3)
n = 64: f(n) = 509 (= 8*64 - 3)

=== Practice 2: Master Theorem classification ===
2(a) f(n) = 2f(n/4) + n: a=2, b^d=4, log_b(a)=0.5000 -&gt; Case 1 (2 &lt; 4) =&gt; O(n)
2(b) f(n) = 3f(n/3) + 4n: a=3, b^d=3, log_b(a)=1.0000 -&gt; Case 2 (3 = 3) =&gt; O(n log n)
2(c) f(n) = 5f(n/2) + n^2: a=5, b^d=4, log_b(a)=2.3219 -&gt; Case 3 (5 &gt; 4) =&gt; O(n^(log_2 5))

=== Practice 3: f(n) = 2*f(n/3) + 5, f(81) = 155 ===
f(1) = 5 | Check: f(1)=5, f(3)=15, f(9)=35, f(27)=75, f(81)=155

=== Practice 4: 4-bit Fast Mult for 14 * 9 ===
A1=3, A0=2, B1=2, B0=1 | P1=6, P2=-1, P3=2 | Result = 126 (= 14*9)</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Divide-and-conquer algorithm (Thuật toán chia để trị)</span><span class="v">Thuật toán tách bài toán cỡ <code>n</code> thành các bài con cỡ <code>n / b</code>, giải đệ quy <code>a</code> bài con rồi gộp kết quả lại.</span></div>
  <div class="kv"><span class="k">Divide-and-conquer recurrence (Truy hồi chia để trị)</span><span class="v">Hệ thức dạng <code>f(n) = a · f(n / b) + g(n)</code> mô tả số phép toán của thuật toán chia để trị.</span></div>
  <div class="kv"><span class="k">Master Theorem (Định lý thợ — Rosen 8.3)</span><span class="v">Định lý xác định độ phức tạp Big-O của hàm tăng <code>f(n) = a·f(n/b) + c·n<sup>d</sup></code> bằng cách so <code>a</code> với <code>b<sup>d</sup></code> (3 trường hợp).</span></div>
  <div class="kv"><span class="k">Recursion tree (Cây đệ quy)</span><span class="v">Sơ đồ phân rã từng tầng cho thấy tổng việc ở tầng <code>j</code> là <code>c · n<sup>d</sup> · (a / b<sup>d</sup>)<sup>j</sup></code>, giải thích bản chất 3 trường hợp định lý thợ.</span></div>
  <div class="kv"><span class="k">Fast integer multiplication (Nhân số nguyên nhanh)</span><span class="v">Kỹ thuật đại số giảm từ 4 xuống 3 phép nhân nửa độ dài (<code>f(n) = 3f(n/2) + c·n</code>), hạ bậc từ <code>O(n<sup>2</sup>)</code> xuống <code>O(n<sup>log<sub>2</sub> 3</sup>) ≈ O(n<sup>1.5850</sup>)</code>.</span></div>
  <div class="kv"><span class="k">Critical exponent <code>log<sub>b</sub> a</code> (Số mũ tới hạn)</span><span class="v">Số mũ quyết định độ phình tầng lá (<code>a<sup>log<sub>b</sub> n</sup> = n<sup>log<sub>b</sub> a</sup></code>); thắng cuộc khi <code>a &gt; b<sup>d</sup></code> (Trường hợp 3).</span></div>
  <div class="kv"><span class="k">Iterative unwinding (Lặp ngược / bung truy hồi)</span><span class="v">Thay <code>n = b<sup>k</sup></code> liên tiếp về tới <code>f(1)</code> để tìm công thức đóng chính xác hoặc giải ngược tìm <code>f(1)</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Khuôn chia để trị:</strong> <code>f(n) = a · f(n / b) + g(n)</code> chia cỡ <code>n</code> đi <code>b</code> lần thành <code>a</code> bài con đệ quy cộng chi phí gộp <code>g(n)</code> — khác hẳn truy hồi trừ dần (<code>n − 1</code>) ở Bài 6.4.</li>
  <li><strong>Ba mô hình đinh trong Rosen 8.3:</strong> Tìm nhị phân <code>f(n) = f(n / 2) + 2 ⇒ O(log n)</code>; Merge Sort <code>M(n) = 2M(n / 2) + n ⇒ O(n log n)</code>; Nhân số nguyên nhanh <code>f(n) = 3f(n / 2) + c·n ⇒ O(n<sup>log<sub>2</sub> 3</sup>) ≈ O(n<sup>1.5850</sup>)</code>.</li>
  <li><strong>Định lý thợ đúng bản Rosen (<code>f(n) = a·f(n/b) + c·n<sup>d</sup></code>, hàm <code>f</code> tăng):</strong> So <code>a</code> với <code>b<sup>d</sup></code> — nếu <code>a &lt; b<sup>d</sup></code> thì <code>O(n<sup>d</sup>)</code>; nếu <code>a = b<sup>d</sup></code> thì <code>O(n<sup>d</sup> log n)</code>; nếu <code>a &gt; b<sup>d</sup></code> thì <code>O(n<sup>log<sub>b</sub> a</sup>)</code>.</li>
  <li><strong>Trực giác qua tỉ số <code>r = a / b<sup>d</sup></code>:</strong> <code>r &lt; 1</code> thì tầng gốc thắng; <code>r = 1</code> thì cả <code>log<sub>b</sub> n</code> tầng hoà nhau; <code>r &gt; 1</code> thì tầng lá <code>n<sup>log<sub>b</sub> a</sup></code> thắng.</li>
  <li><strong>Tránh 4 bẫy mất điểm:</strong> Hằng số <code>g(n) = c</code> nghĩa là <code>d = 0</code> (nên <code>b<sup>0</sup> = 1</code>); luôn so <code>a</code> với <code>b<sup>d</sup></code> (không so với <code>b</code>); đừng lộn ngược <code>log<sub>b</sub> a</code>; không áp định lý thợ cho <code>f(n − 1)</code>.</li>
  <li><strong>Gặp câu FE tính ngược:</strong> Đặt <code>f(1) = x</code>, lặp xuôi <code>1 → b → b<sup>2</sup> → … → b<sup>k</sup></code>, giải phương trình bậc nhất tìm <code>x</code> rồi thay xuôi kiểm lại.</li>
</ul>

<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Giáo trình mở miễn phí của MIT có bài giảng và bài tập về truy hồi chia để trị, Định lý thợ và Akra–Bazzi.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/bisect.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Python — bisect (Tìm kiếm nhị phân chuẩn)</span><span class="lc-sub">Tài liệu chính thức của mô-đun tìm kiếm nhị phân O(log n) có sẵn trong thư viện chuẩn Python 3.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101&amp;kind=PT" target="_blank" rel="noopener">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAD101 — Luyện đề Progress Test &amp; Final Exam</span><span class="lc-sub">Luyện trực tiếp các câu PT2 và FE thật về truy hồi chia để trị, định lý thợ và Big-O có bấm giờ.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-6-lab" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Tiếp theo: Bài 6.6 — 🧪 Bài tập chương 6 + 🛠 Mốc dự án 6</span><span class="lc-sub">Thực hành tổng hợp quy tắc đếm, lập truy hồi và định lý thợ vào bài tập có rubric và mô-đun discrete-toolkit.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.6 — 🧪 Exercises 6: Counting, Recurrences & Master Theorem + 🛠 Project Milestone 6|||6.6 — 🧪 Bài tập chương 6: Đếm, Truy hồi & Định lý thợ + 🛠 Mốc dự án 6",
      slug: "mad101-d6-6-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Bài tập tổng hợp Chương 6 (7 bài kiểu Assignment A1/A2 & PT1/PT2/FE có gợi ý 3 bậc, rubric thang 10, lời giải từng bước + Python kiểm) và Mốc dự án 6 cho thư viện discrete-toolkit.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAD101 · Chapter 6 · Lab 6.6 · Rosen 6.1, 6.3–6.4, 8.1, 8.3 · FLM 5.1 (Sessions 15–16) &amp; FLM 7.1, 7.3 (Sessions 35–36)</span>
<h2>Chapter 6 Exercises &amp; Project Milestone 6: From Basic Counting and Combinations to Recurrences and the Master Theorem</h2>
<p class="lead">Counting formulas look deceptively short on a slide — until a timed Progress Test 1, Progress Test 2, Assignment sheet, or Final Exam asks you to spot duplicate elements hidden inside a set before counting one-to-one functions, separate <em>not divisible by both</em> from <em>divisible by neither</em> on <code>[200, 699]</code> without forgetting <code>lcm(6, 9) = 18</code>, avoid the infamous committee double-counting trap (<code>420</code> vs <code>120</code>), evaluate a shifted recurrence <code>a<sub>n</sub> = 2·a<sub>n−1</sub> + a<sub>n−2</sub> + 2<sup>n−2</sup></code>, classify four divide-and-conquer algorithms with Rosen&#39;s Master Theorem, or work backward from <code>f(16) = 145</code> to recover <code>f(1) = 5</code>. This lab unifies all four deep-dive lessons of Chapter 6 — <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">6.2 Basic Counting Principles</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-3-hoan-vi-to-hop">6.3 Permutations &amp; Combinations</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-4-he-thuc-truy-hoi">6.4 Recurrence Relations</a>, and <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-5-chia-de-tri">6.5 Divide-and-Conquer &amp; Master Theorem</a> (plus overview video <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-6-1-dem-to-hop">6.1</a>; <strong>CLO6</strong>) — through 7 exam-grade exercises, 3-tier hints, an FLM-compliant 10-point rubric, full step-by-step solutions verified by Python, and <strong>Project Milestone 6</strong> for your course-long <code>discrete-toolkit</code>.</p>

<div class="callout warn"><p><strong>Study-order reminder (FLM sylID 13144):</strong> Chapter 6 splits across TWO Progress Tests! <strong>Lessons 6.2 &amp; 6.3</strong> (FLM 5.1, Sessions 15–16) belong to <strong>Assignment A1 &amp; Progress Test 1 (Session 18)</strong>, while <strong>Lessons 6.4 &amp; 6.5</strong> (FLM 7.1 &amp; 7.3, Sessions 35–36) belong to <strong>Assignment A2 &amp; Progress Test 2 (Session 38)</strong>. All four sections appear together on the <strong>Final Exam (CLO6)</strong>. Use Exercises 1–2 before PT1, Exercises 3–5 before PT2, and Exercises 6–7 + Milestone 6 to lock in the complete Chapter 6 toolkit before FE.</p></div>

<p><strong>How to get real mastery from this lab:</strong> Solve Exercises 1–7 on paper <em>first</em> before scrolling down to the reference solutions, then run the starter Python script to check intermediate numbers. Open the 3-tier hints one layer at a time only when genuinely stuck. After the exercises, implement Project Milestone 6 on the topic you registered in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d0-5-bat-dau-tai-day">Lesson 0.5</a>, take <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-7-quiz">Chapter 6 Quiz (Lesson 6.7)</a>, and move into <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d7-2-thuat-ngu-do-thi">Chapter 7 — Graphs (Lesson 7.2)</a>.</p>

<h3>1. Chapter 6 Map &amp; Tool Picker (Before You Pick Up Your Pen)</h3>
<p>Every counting, combinatorics, recurrence, and divide-and-conquer question in MAD101 maps cleanly into four interconnected toolboxes. Harder Final Exam and assignment questions combine two or more of them — for example, counting valid strings by both a recurrence relation and a combinatorial sum, or unrolling a divide-and-conquer recurrence and verifying its growth rate with Rosen&#39;s Master Theorem:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">6.2 · Basic Counting Principles (Rosen 6.1 · FLM 5.1 · PT1)</div><div class="lz-nsub">Four pillars + tree diagrams: <strong>Product Rule</strong> (sequential steps <code>n<sub>1</sub>·n<sub>2</sub>·…·n<sub>k</sub></code>; functions <code>|B|<sup>|A|</sup></code>; injections <code>P(|B|, |A|)</code>), <strong>Sum Rule</strong> (disjoint cases), <strong>Subtraction Rule / Inclusion–Exclusion</strong> (<code>|A ∪ B| = |A| + |B| − |A ∩ B|</code>, complement <code>|Ā| = |U| − |A|</code>, range count <code>R − L + 1</code>, common multiples via <code>lcm(a, b)</code>), <strong>Division Rule</strong> (round table <code>(n − 1)!</code>), and nested loop iteration counts.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">6.3 · Permutations, Combinations &amp; Binomial Theorem (Rosen 6.3–6.4 · Supplementary)</div><div class="lz-nsub">Decide whether <strong>order matters</strong> (<code>P(n, r) = n! / (n − r)!</code>) or <strong>order does not matter</strong> (<code>C(n, r) = n! / (r!(n − r)!)</code>, symmetry <code>C(n, r) = C(n, n − r)</code>). Master bit/digit strings with exact <code>k</code> occurrences (<code>C(n, k)·(b − 1)<sup>n−k</sup></code>), constrained committees via complement or disjoint cases (never pick-one-of-each!), and Binomial Theorem coefficients <code>C(n, j)·x<sup>n−j</sup>·y<sup>j</sup></code> with sign tracking.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">6.4 · Recurrence Relations &amp; Modelling (Rosen 8.1 / 6th ed. 7.1 · FLM 7.1 · PT2)</div><div class="lz-nsub">Model sequential problems by conditioning on the last step + exact initial conditions: compound interest <code>P<sub>n</sub> = (1 + r)P<sub>n−1</sub></code>, Tower of Hanoi <code>H<sub>n</sub> = 2H<sub>n−1</sub> + 1</code> (<code>2<sup>n</sup> − 1</code>), bit strings without <code>00</code> or <code>11</code> (<code>a<sub>n</sub> = a<sub>n−1</sub> + a<sub>n−2</sub></code>, <code>a<sub>1</sub> = 2, a<sub>2</sub> = 3</code>), rabbits with <code>k</code> offspring pairs (<code>r<sub>n</sub> = r<sub>n−1</sub> + k·r<sub>n−2</sub></code>), and climbing stairs. Unroll backward with geometric series and prove the guessed closed form by induction (<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-2-quy-nap">Lesson 5.2</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">6.5 · Divide-and-Conquer &amp; Master Theorem (Rosen 8.3 / 6th ed. 7.3 · FLM 7.3 · PT2)</div><div class="lz-nsub">Analyse <code>f(n) = a·f(n / b) + g(n)</code>: Binary Search (<code>f(n/2) + 2</code>, <code>O(log n)</code>), Merge Sort (<code>2M(n/2) + n</code>, <code>O(n log n)</code>), and Fast Integer Multiplication (<code>3f(n/2) + cn</code>, <code>O(n<sup>log<sub>2</sub> 3</sup>)</code>). Apply <strong>Rosen&#39;s Master Theorem</strong> by comparing <code>a</code> against <code>b<sup>d</sup></code> (never <code>b</code> alone!), unroll exact values on <code>n = b<sup>k</sup></code>, and solve backward exam questions like finding <code>f(1)</code> from <code>f(16)</code>.</div></div></div>
</div>

<div class="formula"><span class="lbl">Chapter 6 Quick-Reference Formula Sheet (Rosen 6.1, 6.3–6.4, 8.1, 8.3)</span><strong>Functions &amp; Inclusion–Exclusion (6.1):</strong> &nbsp; Functions A → B: |B|<sup>|A|</sup> &nbsp;·&nbsp; 1-to-1: P(|B|, |A|) (0 if |A| &gt; |B|) &nbsp;·&nbsp; |A ∪ B| = |A| + |B| − |A ∩ B| &nbsp;·&nbsp; Multiples in [L, R]: ⌊R/d⌋ − ⌊(L − 1)/d⌋<br><strong>Permutations, Combinations &amp; Binomial (6.3–6.4):</strong> &nbsp; P(n, r) = n! / (n − r)! &nbsp;·&nbsp; C(n, r) = n! / (r!(n − r)!) = C(n, n − r) &nbsp;·&nbsp; (x + y)<sup>n</sup> = Σ<sub>j=0..n</sub> C(n, j)·x<sup>n−j</sup>·y<sup>j</sup><br><strong>Classic Recurrences (8.1):</strong> &nbsp; Hanoi H<sub>n</sub> = 2H<sub>n−1</sub> + 1 = 2<sup>n</sup> − 1 &nbsp;·&nbsp; No 00 (or 11): a<sub>n</sub> = a<sub>n−1</sub> + a<sub>n−2</sub> (a<sub>1</sub>=2, a<sub>2</sub>=3) &nbsp;·&nbsp; Stairs: s<sub>1</sub>=1, s<sub>2</sub>=2 &nbsp;·&nbsp; Rabbits (k pairs): r<sub>n</sub> = r<sub>n−1</sub> + k·r<sub>n−2</sub> (r<sub>1</sub>=r<sub>2</sub>=1)<br><strong>Rosen Theorem 1 (8.3, constant g(n) = c):</strong> &nbsp; f(n) = a·f(n/b) + c ⇒ O(log n) if a = 1; &nbsp; C<sub>1</sub>·n<sup>log<sub>b</sub> a</sup> + C<sub>2</sub> (O(n<sup>log<sub>b</sub> a</sup>)) if a &gt; 1, where C<sub>1</sub> = f(1) + c/(a − 1), C<sub>2</sub> = −c/(a − 1)<br><strong>Rosen Master Theorem (8.3 Theorem 2, f(n) = a·f(n/b) + c·n<sup>d</sup>, a ≥ 1, b &gt; 1, c &gt; 0, d ≥ 0):</strong><br>Case 1 (a &lt; b<sup>d</sup>): O(n<sup>d</sup>) &nbsp;&nbsp;|&nbsp;&nbsp; Case 2 (a = b<sup>d</sup>): O(n<sup>d</sup>·log n) &nbsp;&nbsp;|&nbsp;&nbsp; Case 3 (a &gt; b<sup>d</sup>): O(n<sup>log<sub>b</sub> a</sup>)<br><strong>Fast Multiplication (8.3, m-bit split):</strong> &nbsp; ab = (2<sup>2m</sup> + 2<sup>m</sup>)A<sub>1</sub>B<sub>1</sub> + 2<sup>m</sup>(A<sub>1</sub> − A<sub>0</sub>)(B<sub>0</sub> − B<sub>1</sub>) + (2<sup>m</sup> + 1)A<sub>0</sub>B<sub>0</sub></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — The four fastest ways students lose points on Chapter 6 exams.</strong> (1) <em>Hidden duplicate elements &amp; wrong common multiples:</em> counting <code>|B|</code> as 4 when <code>B = {u, {v, v}, u, w}</code> actually has only 3 distinct elements (sets ignore duplicates!), or dividing by <code>6·9 = 54</code> instead of <code>lcm(6, 9) = 18</code>, or confusing <em>not divisible by both</em> (<code>|U| − |A ∩ B|</code>) with <em>divisible by neither</em> (<code>|U| − |A ∪ B|</code>). (2) <em>The committee double-counting trap:</em> picking 1 backend + 1 frontend + 2 remaining engineers as <code>C(5,1)·C(4,1)·C(7,2) = 420</code> counts the same committee multiple times (true answer is <code>120</code>!); always use complement or disjoint cases! (3) <em>Initial-condition &amp; shifted-exponent slip-ups:</em> three famous sequences share <code>x<sub>n</sub> = x<sub>n−1</sub> + x<sub>n−2</sub></code> yet give completely different values at <code>n = 6</code> (Fibonacci <code>8</code>, stairs <code>13</code>, bit strings without <code>00</code> <code>21</code>), and in <code>a<sub>n</sub> = 2a<sub>n−1</sub> + a<sub>n−2</sub> + 2<sup>n−2</sup></code> plugging <code>2<sup>n</sup></code> instead of <code>2<sup>n−2</sup></code> wrecks every subsequent term. (4) <em>Master Theorem misuse:</em> comparing <code>a</code> against <code>b</code> instead of <code>b<sup>d</sup></code>, forgetting <code>d = 0</code> when <code>g(n) = 6 = 6·n<sup>0</sup></code>, flipping <code>log<sub>b</sub> a</code> to <code>log<sub>a</sub> b</code>, or trying to apply the Master Theorem to <code>T(n) = 2T(n − 1) + 1</code> (which shrinks by subtraction, not division!).</p></div>

<h3>2. Seven Chapter 6 Exercises (Assignment A1/A2 &amp; PT1/PT2/FE Style)</h3>
<p>Before working on paper, copy and run the starter script below (<code>01-khoi-dau-lab6.py</code>) so you have a verified check harness covering all four sections of Chapter 6. Run it with <code>python3 01-khoi-dau-lab6.py</code> (Mac/Linux) or <code>py 01-khoi-dau-lab6.py</code> (Windows).</p>

<pre><code class="language-python">import math


def count_divisible_range(low, high, d):
    """Count integers in [low, high] divisible by positive integer d."""
    return (high // d) - ((low - 1) // d)


def count_divisible_or(low, high, a, b):
    """Inclusion-Exclusion: count integers in [low, high] divisible by a or b."""
    common = math.lcm(a, b)
    ca = count_divisible_range(low, high, a)
    cb = count_divisible_range(low, high, b)
    cab = count_divisible_range(low, high, common)
    return ca + cb - cab, ca, cb, cab, common


def perm_comb_summary(n, r):
    """Return P(n, r) and C(n, r) using Rosen 6.3 definitions."""
    return math.perm(n, r), math.comb(n, r)


def eval_recurrence_2step(a0, a1, step_fn, target):
    """Evaluate a_n = step_fn(a_{n-1}, a_{n-2}, n) for n = 2..target."""
    vals = [a0, a1]
    for n in range(2, target + 1):
        vals.append(step_fn(vals[n - 1], vals[n - 2], n))
    return vals


def eval_dnc_pow(a, b, g_fn, f1, k):
    """Evaluate f(b^k) for f(n) = a * f(n / b) + g_fn(n) from base f(1) = f1."""
    val = f1
    n = 1
    for _ in range(k):
        n *= b
        val = a * val + g_fn(n)
    return n, val


def master_theorem_rosen(a, b, c, d):
    """Classify f(n) = a*f(n/b) + c*n^d using Rosen 8.3 Theorem 2."""
    bd = b ** d
    if a &lt; bd:
        return "Case 1 (a &lt; b^d)", f"O(n^{d})" if d &gt; 0 else "O(1)"
    if a == bd:
        if d == 0:
            return "Case 2 (a = b^d)", "O(log n)"
        if d == 1:
            return "Case 2 (a = b^d)", "O(n log n)"
        return "Case 2 (a = b^d)", f"O(n^{d} log n)"
    exp = math.log(a, b)
    if abs(exp - round(exp)) &lt; 1e-9:
        return "Case 3 (a &gt; b^d)", f"O(n^{round(exp)})"
    return "Case 3 (a &gt; b^d)", f"O(n^(log_{b} {a})) ~= O(n^{exp:.4f})"


# Quick self-test across all four sections of Chapter 6
total_or, c4, c6, c12, lcm_4_6 = count_divisible_or(1, 120, 4, 6)
assert (total_or, c4, c6, c12, lcm_4_6) == (40, 30, 20, 10, 12)
assert perm_comb_summary(6, 3) == (120, 20)
no_00 = eval_recurrence_2step(1, 2, lambda x, y, n: x + y, 6)
assert no_00 == [1, 2, 3, 5, 8, 13, 21]
n_ms, val_ms = eval_dnc_pow(2, 2, lambda n: n, 0, 4)
assert (n_ms, val_ms) == (16, 64)
case_ms, bound_ms = master_theorem_rosen(2, 2, 1, 1)
assert case_ms == "Case 2 (a = b^d)" and bound_ms == "O(n log n)"

print("Starter check passed!")
print(f"Divisible by 4 or 6 in [1, 120]: {total_or} (lcm = {lcm_4_6})")
print("P(6, 3), C(6, 3) =", perm_comb_summary(6, 3))
print("Bit strings without 00 (n=0..6):", no_00)
print("Merge Sort M(16) =", val_ms, "| Master:", case_ms, "-&gt;", bound_ms)</code></pre>
<div class="out">Starter check passed!
Divisible by 4 or 6 in [1, 120]: 40 (lcm = 12)
P(6, 3), C(6, 3) = (120, 20)
Bit strings without 00 (n=0..6): [1, 2, 3, 5, 8, 13, 21]
Merge Sort M(16) = 64 | Master: Case 2 (a = b^d) -&gt; O(n log n)</div>

<h4>Exercise 1 — Basic Counting: Functions, Inclusion–Exclusion, Division &amp; Nested Loops (Basic · Lesson 6.2 · Rosen 6.1 · FLM 5.1 · PT1)</h4>
<ol>
  <li><strong>(a)</strong> Given the two sets <code>A = {∅, {∅}, {p, q}, p}</code> and <code>B = {u, {v, v}, u, w}</code> (where <code>p, q, u, v, w</code> are distinct symbols): first simplify both sets carefully to find <code>|A|</code> and <code>|B|</code>. Then compute: (i) the total number of functions from <code>B</code> to <code>A</code>, (ii) the number of <strong>one-to-one</strong> functions from <code>B</code> to <code>A</code>, and (iii) the number of <strong>one-to-one</strong> functions from <code>A</code> to <code>B</code>.</li>
  <li><strong>(b)</strong> Consider all positive integers in the closed interval <strong><code>[200, 699]</code></strong> (inclusive). How many integers in this range are: (i) divisible by <strong>6 or 9</strong>, (ii) <strong>NOT divisible by both</strong> 6 and 9, and (iii) divisible by <strong>neither</strong> 6 nor 9?</li>
  <li><strong>(c)</strong> How many distinct ways can <strong>6 students</strong> be seated around an unnumbered circular table (rotations considered identical)? Next, count the exact number of times <code>s := s + 1</code> executes in the pseudocode below:
    <pre><code class="language-text">s := 0
for i := 1 to 10 do
    for j := i + 1 to 10 do
        s := s + 1</code></pre>
  </li>
</ol>

<h4>Exercise 2 — Permutations, Combinations, Constrained Committees &amp; Binomial Theorem (Medium · Lesson 6.3 · Rosen 6.3–6.4 · Supplementary PT1/FE)</h4>
<ol>
  <li><strong>(a)</strong> How many <strong>strings of 5 decimal digits</strong> (<code>0..9</code>, leading zeros allowed) contain <strong>exact three 7s</strong>? Now change one phrase: how many <strong>5-digit positive integers</strong> (<code>10000..99999</code>, leading zero forbidden) contain <strong>exact three 7s</strong>? Explain why the two answers differ by <code>36</code>.</li>
  <li><strong>(b)</strong> A software team has <strong>5 backend engineers</strong> (including An) and <strong>4 frontend engineers</strong> (including Binh).
    <ul>
      <li>How many 4-person code-review committees include <strong>at least 1 backend AND at least 1 frontend</strong> engineer? Compute the answer by complement AND check it by disjoint cases. Then calculate the naive trap <code>C(5, 1)·C(4, 1)·C(7, 2)</code> and state by how many committees it overcounts.</li>
      <li>Ignoring the backend/frontend ratio, how many 4-person committees from all 9 engineers do <strong>NOT</strong> contain both An and Binh together?</li>
    </ul>
  </li>
  <li><strong>(c)</strong> Using the Binomial Theorem (Rosen 6.4), find the exact coefficient of <code>x<sup>4</sup>y<sup>2</sup></code> and <code>x<sup>2</sup>y<sup>4</sup></code> in <code>(3x − 2y)<sup>6</sup></code>. Also verify the sign of the <code>x<sup>3</sup>y<sup>3</sup></code> term.</li>
</ol>

<h4>Exercise 3 — Recurrence Relations &amp; Classic Modelling (Medium · Lesson 6.4 · Rosen 8.1 / 6th ed. 7.1 · FLM 7.1 · PT2)</h4>
<ol>
  <li><strong>(a)</strong> A sequence satisfies <code>a<sub>0</sub> = 1</code>, <code>a<sub>1</sub> = 2</code>, and <code>a<sub>n</sub> = 2·a<sub>n−1</sub> + a<sub>n−2</sub> + 2<sup>n−2</sup></code> for all <code>n ≥ 2</code>. Carefully compute <code>a<sub>2</sub>, a<sub>3</sub>, a<sub>4</sub>, a<sub>5</sub></code> by hand (watch the shifted exponent <code>n − 2</code>!).</li>
  <li><strong>(b)</strong> Model and solve two string-counting problems using recurrence relations:
    <ul>
      <li><strong>(i)</strong> Find the number of <strong>length-7 bit strings</strong> containing <strong>no two consecutive 1s</strong> (<code>11</code>), and deduce how many length-7 bit strings <strong>DO</strong> contain <code>11</code>.</li>
      <li><strong>(ii)</strong> Find the number of <strong>length-5 ternary strings</strong> over <code>{0, 1, 2}</code> containing <strong>no two consecutive 0s</strong> (<code>00</code>), showing the recurrence <code>t<sub>n</sub> = 2·t<sub>n−1</sub> + 2·t<sub>n−2</sub></code> and initial conditions <code>t<sub>1</sub>, t<sub>2</sub></code>.</li>
    </ul>
  </li>
  <li><strong>(c)</strong> A young pair of rabbits (one male, one female) is placed on an island. Pairs do not breed until they are 2 months old; once 2 months old, each pair produces <strong>4 new pairs</strong> every month (no rabbits die). Write the recurrence relation and initial conditions, then compute the number of pairs after 6 months (<code>r<sub>6</sub></code>) and after 7 months (<code>r<sub>7</sub></code>).</li>
</ol>

<h4>Exercise 4 — Unrolling to a Closed Form, Induction Proof &amp; Compound Savings (Medium–Hard · Lessons 6.4 + 5.2 · Rosen 8.1 + 5.1 · PT2)</h4>
<ol>
  <li><strong>(a)</strong> Consider the first-order recurrence <code>b<sub>0</sub> = 3</code> and <code>b<sub>n</sub> = 2·b<sub>n−1</sub> + 5</code> for all <code>n ≥ 1</code>. Unroll <code>b<sub>n</sub></code> step by step back to <code>b<sub>0</sub></code> using the geometric sum formula <code>1 + 2 + … + 2<sup>n−1</sup> = 2<sup>n</sup> − 1</code> to derive the closed form <code>b<sub>n</sub> = 8·2<sup>n</sup> − 5</code>. Then <strong>prove that closed form rigorously by mathematical induction</strong> and evaluate <code>b<sub>5</sub></code> and <code>b<sub>10</sub></code>.</li>
  <li><strong>(b)</strong> An FPTU student opens a savings account with <strong><code>P<sub>0</sub> = 20,000,000</code> VND</strong> paying <strong>5%</strong> annual interest compounded once per year, and deposits an additional <strong><code>4,000,000</code> VND</strong> at the end of every year (<code>P<sub>n</sub> = 1.05·P<sub>n−1</sub> + 4,000,000</code>). Compute <code>P<sub>1</sub>, P<sub>2</sub>, P<sub>3</sub>, P<sub>4</sub></code> step by step (rounded to 2 decimal places) and verify <code>P<sub>4</sub></code> using the closed form <code>P<sub>n</sub> = P<sub>0</sub>·(1.05)<sup>n</sup> + 4,000,000·((1.05<sup>n</sup> − 1) / 0.05)</code>.</li>
</ol>

<h4>Exercise 5 — Divide-and-Conquer, Master Theorem, Backward Solving &amp; Fast Multiplication (Hard · Lesson 6.5 · Rosen 8.3 / 6th ed. 7.3 · FLM 7.3 · PT2/FE)</h4>
<ol>
  <li><strong>(a)</strong> Using <strong>Rosen&#39;s Master Theorem</strong> (Theorem 2, Rosen 8.3), identify <code>(a, b, c, d)</code>, compare <code>a</code> with <code>b<sup>d</sup></code>, state the case number, and give the best Big-O estimate for each recurrence:
    <ul>
      <li><strong>(i)</strong> <code>f(n) = 3·f(n / 2) + 5·n<sup>2</sup></code></li>
      <li><strong>(ii)</strong> <code>f(n) = 9·f(n / 3) + 4·n<sup>2</sup></code></li>
      <li><strong>(iii)</strong> <code>f(n) = 8·f(n / 2) + 7·n<sup>2</sup></code></li>
      <li><strong>(iv)</strong> <code>f(n) = 5·f(n / 4) + 6</code> <em>(watch <code>d</code> when <code>g(n)</code> is a constant!)</em></li>
    </ul>
  </li>
  <li><strong>(b)</strong> Solve two backward Final-Exam-style divide-and-conquer equations:
    <ul>
      <li><strong>(i)</strong> Assume <code>f(n) = 3·f(n / 2) − 2n</code> and <code>f(16) = 145</code>. Work backward step by step to find <code>f(8), f(4), f(2), f(1)</code>, then verify forward.</li>
      <li><strong>(ii)</strong> Assume <code>g(n) = 10 − (n<sup>2</sup> / 4)·g(n / 2)</code> and <code>g(8) = −22</code>. Find <code>g(4)</code>.</li>
    </ul>
  </li>
  <li><strong>(c)</strong> Multiply <code>11 × 14</code> using <strong>Rosen 8.3&#39;s 3-product fast integer multiplication</strong> on 4-bit integers (<code>m = 2</code>): split <code>11 = (1011)<sub>2</sub></code> into <code>(A<sub>1</sub>, A<sub>0</sub>)</code> and <code>14 = (1110)<sub>2</sub></code> into <code>(B<sub>1</sub>, B<sub>0</sub>)</code>, compute <code>P<sub>1</sub> = A<sub>1</sub>B<sub>1</sub></code>, <code>P<sub>2</sub> = (A<sub>1</sub> − A<sub>0</sub>)(B<sub>0</sub> − B<sub>1</sub>)</code>, <code>P<sub>3</sub> = A<sub>0</sub>B<sub>0</sub></code>, and combine them into <code>(2<sup>4</sup> + 2<sup>2</sup>)P<sub>1</sub> + 2<sup>2</sup>P<sub>2</sub> + (2<sup>2</sup> + 1)P<sub>3</sub></code>.</li>
</ol>

<h4>Exercise 6 — Full-Length English Exam Problem: Vouchers, Quiz Generator, Retry Frames &amp; Analytics Scaling (Integrative · Lessons 6.2 + 6.3 + 6.4 + 6.5 · Hypothetical <code>cuongthai.com</code> Scenario)</h4>
<p><em>Read the entire English problem statement carefully — it mimics the exact multi-part wording and keyword cues of real FPTU PT1/PT2/FE questions (all numbers for <code>cuongthai.com</code> are hypothetical):</em></p>
<blockquote>
  <p><strong>Problem Statement:</strong> The engineering team at <code>cuongthai.com</code> (hypothetical numbers) is auditing four subsystems across the platform: promo vouchers, quiz assembly, webhook retry logs, and batch report aggregation.</p>
  <p><strong>(a)</strong> Promo voucher codes consist of <strong>6 characters</strong> chosen with repetition allowed from the 9-character alphabet <code>{A, B, C, D, E, 0, 1, 2, 3}</code> (5 letters and 4 digits). (i) How many voucher codes <strong>start with a letter OR end with two digits</strong>? (ii) How many voucher codes contain <strong>at least one digit</strong>?</p>
  <p><strong>(b)</strong> A Chapter 6 question pool contains <strong>5 easy questions</strong> and <strong>3 hard questions</strong>. The quiz generator selects an unordered set of <strong>4 questions</strong> containing <strong>at least 2 easy questions AND at least 1 hard question</strong>. How many distinct 4-question quizzes can be produced?</p>
  <p><strong>(c)</strong> A webhook worker logs a length-<code>n</code> binary sequence of delivery states (<code>0</code> = success, <code>1</code> = retry). A circuit breaker rejects any sequence containing <strong>three consecutive retries (<code>111</code>)</strong>. Formulate a recurrence relation and initial conditions <code>q<sub>1</sub>, q<sub>2</sub>, q<sub>3</sub></code> for the number of valid sequences of length <code>n</code>, and compute <code>q<sub>6</sub></code>.</p>
  <p><strong>(d)</strong> The current analytics batch job splits <code>n</code> log rows into <code>4</code> sub-batches of size <code>n / 2</code> and merges them in <code>6n<sup>2</sup></code> operations, obeying <code>T<sub>old</sub>(n) = 4·T<sub>old</sub>(n / 2) + 6n<sup>2</sup></code>. A refactored job splits into <code>3</code> sub-batches of size <code>n / 2</code> with a linear <code>6n</code> merge: <code>T<sub>new</sub>(n) = 3·T<sub>new</sub>(n / 2) + 6n</code>. Use Rosen&#39;s Master Theorem to classify both complexities and quantify the speedup at <code>n = 1024</code> (with <code>T(1) = 1</code>).</p>
</blockquote>

<h4>Exercise 7 — Advanced Integration: Counting–Recurrence Duality, Exact Theorem 1 Unrolling &amp; Master Theorem Boundaries (Hard · Lessons 6.2–6.5)</h4>
<ol>
  <li><strong>(a)</strong> Count the number of length-<code>n</code> bit strings containing <strong>no two consecutive 0s</strong> in TWO completely independent ways for <code>n = 6</code> and <code>n = 8</code>:
    <ul>
      <li><em>Method 1 (Lesson 6.4):</em> Step the recurrence <code>a<sub>n</sub> = a<sub>n−1</sub> + a<sub>n−2</sub></code> with <code>a<sub>1</sub> = 2, a<sub>2</sub> = 3</code>.</li>
      <li><em>Method 2 (Lesson 6.3 gap-placement):</em> Group strings by their exact number <code>k</code> of <code>0</code>s (<code>0 ≤ k ≤ ⌊(n + 1)/2⌋</code>). Placing <code>n − k</code> ones creates <code>n − k + 1</code> gaps where at most one <code>0</code> can sit, giving <code>Σ<sub>k=0..⌊(n+1)/2⌋</sub> C(n − k + 1, k)</code>. Verify every term matches!</li>
    </ul>
  </li>
  <li><strong>(b)</strong> Consider the divide-and-conquer recurrence <code>f(n) = 4·f(n / 2) + 3</code> with <code>f(1) = 2</code> for powers of two <code>n = 2<sup>k</sup></code>. Unroll it to derive the exact closed form <code>f(n) = C<sub>1</sub>·n<sup>2</sup> + C<sub>2</sub></code> (confirming Rosen 8.3 Theorem 1: <code>C<sub>1</sub> = f(1) + c/(a − 1)</code>, <code>C<sub>2</sub> = −c/(a − 1)</code>), compute <code>f(16)</code> and <code>f(64)</code>, and check consistency with Master Theorem Case 3.</li>
  <li><strong>(c)</strong> For each of the following three recurrences, explain concisely <strong>WHY Rosen&#39;s Master Theorem (Theorem 2, Rosen 8.3) CANNOT be applied directly</strong>, and state the true asymptotic growth of <code>(i)</code>:
    <ul>
      <li><strong>(i)</strong> <code>T(n) = 2·T(n − 1) + 1</code> (<code>T(1) = 1</code>)</li>
      <li><strong>(ii)</strong> <code>T(n) = 2·T(n / 2) + n·log<sub>2</sub> n</code></li>
      <li><strong>(iii)</strong> <code>T(n) = 2·T(n / 2) + 2<sup>n</sup></code></li>
    </ul>
  </li>
</ol>

<h3>3. Three-Tier Hints (Open One Layer at a Time)</h3>
<p>Attempt every problem on paper first. Read Tier 1 only if you are unsure which tool to pick; check Tier 2 for exact formulas and traps; use Tier 3 only to verify intermediate milestones.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tier 1 · Direction</span><span class="lz-v"><strong>Ex 1:</strong> Deduplicate sets first; use <code>lcm(6, 9)</code> and Inclusion–Exclusion on <code>[200, 699]</code>; divide rotations by <code>6</code>. <strong>Ex 2:</strong> For 5-digit positive integers, split into two disjoint cases: first digit is <code>7</code> vs first digit is NOT <code>7</code> (and NOT <code>0</code>!). For committees, subtract all-BE and all-FE from <code>C(9, 4)</code>. <strong>Ex 3:</strong> Track index <code>n</code> carefully in <code>2<sup>n−2</sup></code>; for strings without <code>00</code> or <code>11</code>, condition on the last character(s). <strong>Ex 4:</strong> Unroll <code>b<sub>n</sub></code> 3 times to spot the coefficient pattern, then apply geometric sum + induction. <strong>Ex 5:</strong> Compare <code>a</code> vs <code>b<sup>d</sup></code> (remember <code>6 = 6·n<sup>0</sup></code>!). For backward solving, isolate <code>f(n / 2)</code> algebraically. <strong>Ex 6:</strong> Map (a)→6.2, (b)→6.3, (c)→6.4 (3-step recurrence), (d)→6.5. <strong>Ex 7:</strong> In (a), <code>k</code> zeros leave <code>n − k</code> ones and <code>n − k + 1</code> slots; in (c), check the exact hypothesis <code>a·f(n/b) + c·n<sup>d</sup></code>!</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 2 · Formulas &amp; Traps</span><span class="lz-v"><strong>Ex 1:</strong> <code>|A| = 4</code>, <code>|B| = 3</code> (because <code>u</code> repeats and <code>{v, v} = {v}</code>); <code>|U| = 699 − 200 + 1 = 500</code>; <code>lcm(6, 9) = 18</code> (NOT 54!). <strong>Ex 2:</strong> <code>(3x − 2y)<sup>6</sup></code> has term <code>C(6, j)·(3x)<sup>6−j</sup>·(−2y)<sup>j</sup></code> — keep the minus sign inside <code>(−2)<sup>j</sup></code>! <strong>Ex 3:</strong> Length-7 bit strings without <code>11</code> have the EXACT same recurrence and initial values as without <code>00</code> (<code>a<sub>1</sub>=2, a<sub>2</sub>=3</code>); rabbits use <code>r<sub>n</sub> = r<sub>n−1</sub> + 4·r<sub>n−2</sub></code>. <strong>Ex 4:</strong> <code>b<sub>n</sub> = 2<sup>n</sup>·b<sub>0</sub> + 5·(2<sup>n</sup> − 1) = 3·2<sup>n</sup> + 5·2<sup>n</sup> − 5 = 8·2<sup>n</sup> − 5</code>. <strong>Ex 5(b)(i):</strong> <code>f(n/2) = (f(n) + 2n) / 3</code> (watch the PLUS sign when moving <code>−2n</code>!). <strong>Ex 5(c):</strong> <code>A<sub>1</sub> = 2, A<sub>0</sub> = 3, B<sub>1</sub> = 3, B<sub>0</sub> = 2</code> ⇒ <code>P<sub>2</sub> = (2 − 3)(2 − 3) = (−1)(−1) = +1</code>. <strong>Ex 6(a):</strong> Intersection (starts with letter AND ends with 2 digits) is <code>5 · 9<sup>3</sup> · 4<sup>2</sup></code>. <strong>Ex 6(c):</strong> Valid strings end in <code>0</code>, <code>01</code>, or <code>011</code> ⇒ <code>q<sub>n</sub> = q<sub>n−1</sub> + q<sub>n−2</sub> + q<sub>n−3</sub></code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 3 · Checkpoints</span><span class="lz-v"><strong>Ex 1:</strong> (a) <code>64</code>, <code>24</code>, <code>0</code>; (b) <code>111</code>, <code>473</code>, <code>389</code>; (c) <code>120</code>, <code>45</code>. <strong>Ex 2:</strong> (a) <code>810</code> vs <code>774</code>; (b) <code>120</code> (trap <code>420</code>, overcount <code>300</code>), <code>105</code>; (c) <code>4860</code>, <code>2160</code> (and <code>−4320</code> for <code>x<sup>3</sup>y<sup>3</sup></code>). <strong>Ex 3:</strong> (a) <code>a<sub>2..5</sub> = 6, 16, 42, 108</code>; (b) <code>34</code> (with <code>11</code>: <code>94</code>) and <code>164</code>; (c) <code>r<sub>6</sub> = 65</code>, <code>r<sub>7</sub> = 181</code>. <strong>Ex 4:</strong> (a) <code>b<sub>5</sub> = 251</code>, <code>b<sub>10</sub> = 8187</code>; (b) <code>P<sub>4</sub> = 41,550,625.00</code> VND. <strong>Ex 5:</strong> (a) <code>O(n<sup>2</sup>)</code>, <code>O(n<sup>2</sup> log n)</code>, <code>O(n<sup>3</sup>)</code>, <code>O(n<sup>log<sub>4</sub> 5</sup>) ≈ O(n<sup>1.1610</sup>)</code>; (b) <code>f(1) = 5</code>, <code>g(4) = 2</code>; (c) <code>154</code>. <strong>Ex 6:</strong> (a) <code>341,901</code> and <code>515,816</code>; (b) <code>60</code>; (c) <code>q<sub>6</sub> = 44</code>; (d) <code>O(n<sup>2</sup> log n)</code> vs <code>O(n<sup>log<sub>2</sub> 3</sup>)</code> (~<code>84.68x</code> faster at <code>1024</code>). <strong>Ex 7:</strong> (a) <code>21</code> and <code>55</code>; (b) <code>3n<sup>2</sup> − 1</code> → <code>f(16) = 767</code>, <code>f(64) = 12,287</code>; (c) <code>T(n) = 2<sup>n</sup> − 1 = O(2<sup>n</sup>)</code>.</span></div>
</div>

<h3>4. Grading Rubric (10-Point Scale, Matching FLM Syllabus)</h3>
<p>Under the MAD101 syllabus (FLM sylID 13144), both Assignment A1 (FLM Ch1, 2, 5) and Assignment A2 (FLM Ch3, 4, 7) enforce the mandatory split: <strong>at-home work ≤ 50% (max 5.0 points)</strong> and <strong>in-class whiteboard &amp; oral defense ≥ 50% (min 5.0 points)</strong>. Use this rubric to self-grade before class:</p>

<table>
  <thead>
    <tr><th>Component</th><th>Weight</th><th>Criteria for Full Credit</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Part A · At-home written solutions &amp; Python checks (≤ 50%)</strong></td><td><strong>5.0 pts</strong></td><td>
      • Exercises 1–2 (1.5 pts): Clean set deduplication, exact Inclusion–Exclusion with <code>lcm</code> and <code>R − L + 1</code>, distinct leading-zero analysis, committee complement without double-counting, and correct Binomial Theorem signs.<br>
      • Exercises 3–5 (2.0 pts): Accurate recurrence tables with shifted terms, valid string/rabbit modelling, complete unrolling + induction proof for <code>b<sub>n</sub></code>, exact Master Theorem classification across all 3 cases, backward D&amp;C recovery, and 3-product fast multiplication.<br>
      • Exercises 6–7 + Python verification (1.5 pts): Accurate parsing of the full-length English problem, gap-combination vs recurrence duality proof, Theorem 1 exact closed form, Master Theorem boundary explanations, and runnable standard-library Python verification scripts.
    </td></tr>
    <tr><td><strong>Part B · In-class whiteboard &amp; oral Q&amp;A (≥ 50%)</strong></td><td><strong>5.0 pts</strong></td><td>
      • Live solving without notes (2.5 pts): Solve one counting/committee problem (PT1 side) AND classify/unroll one recurrence or Master Theorem problem (PT2 side) on fresh numbers chosen by the lecturer.<br>
      • Oral defense of traps (2.5 pts): Clearly explain why <code>C(5,1)·C(4,1)·C(7,2)</code> overcounts, why <em>not divisible by both</em> ≠ <em>divisible by neither</em>, why Rosen&#39;s Master Theorem compares <code>a</code> with <code>b<sup>d</sup></code> (not <code>b</code>), and why <code>T(n) = 2T(n − 1) + 1</code> cannot use the Master Theorem.
    </td></tr>
    <tr><td><strong>Total</strong></td><td><strong>10.0 pts</strong></td><td><strong>Pass target: ≥ 7.5/10</strong> before sitting PT1 (Ex 1–2), PT2 (Ex 3–5), and Final Exam (Ex 1–7).</td></tr>
  </tbody>
</table>

<h3>✅ Reference Solutions (Read Only After Trying)</h3>

<h4>Solution 1 — Basic Counting Principles (Rosen 6.1 · FLM 5.1)</h4>
<ul>
  <li><strong>(a) Deduplicating sets &amp; counting functions:</strong>
    <ul>
      <li><code>A = {∅, {∅}, {p, q}, p}</code> has 4 distinct elements ⇒ <code>|A| = 4</code> (note <code>∅ ≠ {∅}</code> and <code>{p, q} ≠ p</code>).</li>
      <li><code>B = {u, {v, v}, u, w} = {u, {v}, w}</code> has 3 distinct elements ⇒ <code>|B| = 3</code> (the repeated <code>u</code> collapses to one element, and <code>{v, v} = {v}</code>).</li>
      <li>(i) Total functions <code>B → A</code>: each of the 3 domain elements in <code>B</code> has 4 choices in <code>A</code> ⇒ <code>|A|<sup>|B|</sup> = 4<sup>3</sup> = <strong>64</strong></code>.</li>
      <li>(ii) One-to-one functions <code>B → A</code>: <code>P(4, 3) = 4 · 3 · 2 = <strong>24</strong></code>.</li>
      <li>(iii) One-to-one functions <code>A → B</code>: since domain size <code>4 &gt; 3</code> codomain size, by the Pigeonhole intuition no injection can exist ⇒ <strong><code>0</code></strong>!</li>
    </ul>
  </li>
  <li><strong>(b) Inclusion–Exclusion on <code>[200, 699]</code>:</strong>
    <ul>
      <li>Total integers in <code>[200, 699]</code>: <code>|U| = 699 − 200 + 1 = 500</code>.</li>
      <li>Multiples of 6: <code>|D<sub>6</sub>| = ⌊699/6⌋ − ⌊199/6⌋ = 116 − 33 = 83</code>.</li>
      <li>Multiples of 9: <code>|D<sub>9</sub>| = ⌊699/9⌋ − ⌊199/9⌋ = 77 − 22 = 55</code>.</li>
      <li>Multiples of BOTH 6 and 9 = multiples of <code>lcm(6, 9) = 18</code> (NOT 54!): <code>|D<sub>18</sub>| = ⌊699/18⌋ − ⌊199/18⌋ = 38 − 11 = 27</code>.</li>
      <li>(i) Divisible by 6 OR 9: <code>|D<sub>6</sub> ∪ D<sub>9</sub>| = 83 + 55 − 27 = <strong>111</strong></code>.</li>
      <li>(ii) NOT divisible by BOTH 6 and 9: <code>|U| − |D<sub>18</sub>| = 500 − 27 = <strong>473</strong></code>.</li>
      <li>(iii) Divisible by NEITHER 6 nor 9: <code>|U| − |D<sub>6</sub> ∪ D<sub>9</sub>| = 500 − 111 = <strong>389</strong></code>.</li>
    </ul>
  </li>
  <li><strong>(c) Division rule &amp; nested loop:</strong>
    <ul>
      <li>Round table of 6 students: <code>6! = 720</code> linear arrangements, grouped into rotation classes of size <code>6</code> ⇒ <code>6! / 6 = 5! = <strong>120</strong></code>.</li>
      <li>Nested loop <code>1 ≤ i &lt; j ≤ 10</code>: for <code>i = 1..10</code>, the inner loop runs <code>9 + 8 + … + 1 + 0 = 10·9 / 2 = C(10, 2) = <strong>45</strong></code> times.</li>
    </ul>
  </li>
</ul>

<h4>Solution 2 — Permutations, Combinations &amp; Binomial Theorem (Rosen 6.3–6.4)</h4>
<ul>
  <li><strong>(a) Five decimal digits with exact three 7s:</strong>
    <ul>
      <li><em>Strings of 5 digits (leading 0 allowed):</em> Choose 3 positions for <code>7</code> in <code>C(5, 3) = 10</code> ways; fill the other 2 positions from the 9 remaining digits <code>{0..9} − {7}</code> in <code>9<sup>2</sup> = 81</code> ways ⇒ <code>10 · 81 = <strong>810</strong></code>.</li>
      <li><em>5-digit positive integers (first digit ≠ 0):</em> Split into two disjoint cases:
        <br>– Case 1 (first digit IS <code>7</code>): choose 2 of the remaining 4 positions for <code>7</code> and fill 2 positions with any of 9 non-7 digits ⇒ <code>C(4, 2)·9<sup>2</sup> = 6 · 81 = 486</code>.
        <br>– Case 2 (first digit is NOT <code>7</code> and NOT <code>0</code>): <code>8</code> choices for the first digit, choose 3 of the last 4 positions for <code>7</code> in <code>C(4, 3) = 4</code> ways, and <code>9</code> choices for the single remaining digit ⇒ <code>8 · 4 · 9 = 288</code>.
        <br>Total = <code>486 + 288 = <strong>774</strong></code>. The difference <code>810 − 774 = 36</code> is precisely the <code>C(4, 3)·9 = 36</code> strings that start with <code>0</code>!</li>
    </ul>
  </li>
  <li><strong>(b) Constrained committees (5 BE + 4 FE, choose 4):</strong>
    <ul>
      <li><em>At least 1 BE AND at least 1 FE (Complement):</em> Total committees <code>C(9, 4) = 126</code>, minus all-BE <code>C(5, 4) = 5</code>, minus all-FE <code>C(4, 4) = 1</code> ⇒ <code>126 − 5 − 1 = <strong>120</strong></code>.</li>
      <li><em>Disjoint-cases check:</em> <code>(3 BE, 1 FE) + (2 BE, 2 FE) + (1 BE, 3 FE) = C(5,3)C(4,1) + C(5,2)C(4,2) + C(5,1)C(4,3) = 10·4 + 10·6 + 5·4 = 40 + 60 + 20 = <strong>120</strong></code> ✓.</li>
      <li><em>Double-counting trap:</em> <code>C(5, 1)·C(4, 1)·C(7, 2) = 5 · 4 · 21 = <strong>420</strong></code> — overcounting by <strong><code>300</code></strong> because a 2-BE + 2-FE committee is counted <code>2 × 2 = 4</code> times, and a 3-BE + 1-FE (or 1-BE + 3-FE) committee is counted <code>3</code> times!</li>
      <li><em>An and Binh not together:</em> Total <code>C(9, 4) = 126</code> minus bad committees containing BOTH An and Binh (pick 2 more from the remaining 7: <code>C(7, 2) = 21</code>) ⇒ <code>126 − 21 = <strong>105</strong></code>.</li>
    </ul>
  </li>
  <li><strong>(c) Binomial expansion of <code>(3x − 2y)<sup>6</sup></code>:</strong> General term is <code>C(6, j)·(3x)<sup>6−j</sup>·(−2y)<sup>j</sup></code>:
    <ul>
      <li>For <code>x<sup>4</sup>y<sup>2</sup></code> (<code>j = 2</code>): <code>C(6, 2)·3<sup>4</sup>·(−2)<sup>2</sup> = 15 · 81 · 4 = <strong>4,860</strong></code>.</li>
      <li>For <code>x<sup>2</sup>y<sup>4</sup></code> (<code>j = 4</code>): <code>C(6, 4)·3<sup>2</sup>·(−2)<sup>4</sup> = 15 · 9 · 16 = <strong>2,160</strong></code>.</li>
      <li>Sign check for <code>x<sup>3</sup>y<sup>3</sup></code> (<code>j = 3</code>): <code>C(6, 3)·3<sup>3</sup>·(−2)<sup>3</sup> = 20 · 27 · (−8) = <strong>−4,320</strong></code> (negative because <code>j = 3</code> is odd!).</li>
    </ul>
  </li>
</ul>

<pre><code class="language-python">import itertools
import math

print("=== Exercise 1: Basic Counting Principles (Rosen 6.1) ===")
# 1(a) Duplicate elements in sets: A has 4 distinct elements, B has 3 distinct elements
A = ["empty", "{empty}", "{p,q}", "p"]
B = ["u", "{v}", "w"]
all_funcs_B_to_A = list(itertools.product(A, repeat=len(B)))
inj_B_to_A = [f for f in all_funcs_B_to_A if len(set(f)) == len(B)]
all_funcs_A_to_B = list(itertools.product(B, repeat=len(A)))
inj_A_to_B = [f for f in all_funcs_A_to_B if len(set(f)) == len(A)]
assert len(all_funcs_B_to_A) == 4 ** 3 == 64
assert len(inj_B_to_A) == math.perm(4, 3) == 24
assert len(inj_A_to_B) == 0
print(f"1(a) |A|={len(A)}, |B|={len(B)} | funcs B-&gt;A = {len(all_funcs_B_to_A)} | 1-to-1 B-&gt;A = {len(inj_B_to_A)} | 1-to-1 A-&gt;B = {len(inj_A_to_B)}")

# 1(b) Integers in [200, 699] divisible by 6 or 9, not both, neither
U = list(range(200, 700))
div6 = [x for x in U if x % 6 == 0]
div9 = [x for x in U if x % 9 == 0]
div18 = [x for x in U if x % 6 == 0 and x % 9 == 0]
div_or = [x for x in U if x % 6 == 0 or x % 9 == 0]
not_both = [x for x in U if not (x % 6 == 0 and x % 9 == 0)]
neither = [x for x in U if x % 6 != 0 and x % 9 != 0]
print(f"1(b) |U|={len(U)}, |D6|={len(div6)}, |D9|={len(div9)}, |D18|={len(div18)} (lcm(6,9)={math.lcm(6,9)})")
print(f"1(b) 6 OR 9 = {len(div_or)} | NOT BOTH 6 and 9 = {len(not_both)} | NEITHER 6 nor 9 = {len(neither)}")

# 1(c) Round table of 6 students + nested loop 1 &lt;= i &lt; j &lt;= 10
orbits = {min(p[k:] + p[:k] for k in range(6)) for p in itertools.permutations(range(1, 7))}
loop_count = sum(1 for i in range(1, 11) for j in range(i + 1, 11))
print(f"1(c) Round table (n=6): 6!/6 = {len(orbits)} | Nested loop (1&lt;=i&lt;j&lt;=10): {loop_count}")

print()
print("=== Exercise 2: Permutations, Combinations &amp; Binomial Theorem (Rosen 6.3-6.4) ===")
str_three_7 = sum(1 for s in itertools.product("0123456789", repeat=5) if s.count("7") == 3)
int_three_7 = sum(1 for n in range(10000, 100000) if str(n).count("7") == 3)
print(f"2(a) 5-digit strings with exact three 7s: {str_three_7} (formula C(5,3)*9^2 = {math.comb(5,3)*81})")
print(f"2(a) 5-digit positive ints with exact three 7s: {int_three_7} (formula 486 + 288 = {486+288})")

be = ["An", "B2", "B3", "B4", "B5"]
fe = ["Binh", "F2", "F3", "F4"]
all_eng = be + fe
be_set, fe_set = set(be), set(fe)
valid_comm = [c for c in itertools.combinations(all_eng, 4) if (set(c) &amp; be_set) and (set(c) &amp; fe_set)]
trap_overcount = math.comb(5, 1) * math.comb(4, 1) * math.comb(7, 2)
no_an_binh = [c for c in itertools.combinations(all_eng, 4) if not ("An" in c and "Binh" in c)]
print(f"2(b) Committee (&gt;=1 BE &amp; &gt;=1 FE): {len(valid_comm)} (complement 126 - 5 - 1 = {math.comb(9,4)-5-1})")
print(f"2(b) Double-counting trap C(5,1)*C(4,1)*C(7,2) = {trap_overcount} (overcounts by {trap_overcount - len(valid_comm)})")
print(f"2(b) An &amp; Binh not together (from 9 pick 4): {len(no_an_binh)} (C(9,4) - C(7,2) = {math.comb(9,4)-math.comb(7,2)})")

poly = {(0, 0): 1}
for _ in range(6):
    nxt = {}
    for (px, py), coef in poly.items():
        nxt[(px + 1, py)] = nxt.get((px + 1, py), 0) + coef * 3
        nxt[(px, py + 1)] = nxt.get((px, py + 1), 0) + coef * (-2)
    poly = nxt
print(f"2(c) (3x - 2y)^6: coeff of x^4*y^2 = {poly[(4, 2)]} | coeff of x^2*y^4 = {poly[(2, 4)]}")
print(f"2(c) Extra check: coeff of x^3*y^3 = {poly[(3, 3)]} (negative odd power of -2y)")</code></pre>
<div class="out">=== Exercise 1: Basic Counting Principles (Rosen 6.1) ===
1(a) |A|=4, |B|=3 | funcs B-&gt;A = 64 | 1-to-1 B-&gt;A = 24 | 1-to-1 A-&gt;B = 0
1(b) |U|=500, |D6|=83, |D9|=55, |D18|=27 (lcm(6,9)=18)
1(b) 6 OR 9 = 111 | NOT BOTH 6 and 9 = 473 | NEITHER 6 nor 9 = 389
1(c) Round table (n=6): 6!/6 = 120 | Nested loop (1&lt;=i&lt;j&lt;=10): 45

=== Exercise 2: Permutations, Combinations &amp; Binomial Theorem (Rosen 6.3-6.4) ===
2(a) 5-digit strings with exact three 7s: 810 (formula C(5,3)*9^2 = 810)
2(a) 5-digit positive ints with exact three 7s: 774 (formula 486 + 288 = 774)
2(b) Committee (&gt;=1 BE &amp; &gt;=1 FE): 120 (complement 126 - 5 - 1 = 120)
2(b) Double-counting trap C(5,1)*C(4,1)*C(7,2) = 420 (overcounts by 300)
2(b) An &amp; Binh not together (from 9 pick 4): 105 (C(9,4) - C(7,2) = 105)
2(c) (3x - 2y)^6: coeff of x^4*y^2 = 4860 | coeff of x^2*y^4 = 2160
2(c) Extra check: coeff of x^3*y^3 = -4320 (negative odd power of -2y)</div>

<h4>Solution 3 — Recurrence Relations &amp; Classic Modelling (Rosen 8.1 · FLM 7.1)</h4>
<ul>
  <li><strong>(a) Step-by-step evaluation of <code>a<sub>n</sub> = 2·a<sub>n−1</sub> + a<sub>n−2</sub> + 2<sup>n−2</sup></code> (<code>a<sub>0</sub> = 1, a<sub>1</sub> = 2</code>):</strong>
    <ul>
      <li><code>n = 2: a<sub>2</sub> = 2(2) + 1 + 2<sup>0</sup> = 4 + 1 + 1 = <strong>6</strong></code></li>
      <li><code>n = 3: a<sub>3</sub> = 2(6) + 2 + 2<sup>1</sup> = 12 + 2 + 2 = <strong>16</strong></code></li>
      <li><code>n = 4: a<sub>4</sub> = 2(16) + 6 + 2<sup>2</sup> = 32 + 6 + 4 = <strong>42</strong></code></li>
      <li><code>n = 5: a<sub>5</sub> = 2(42) + 16 + 2<sup>3</sup> = 84 + 16 + 8 = <strong>108</strong></code></li>
    </ul>
  </li>
  <li><strong>(b) String modelling:</strong>
    <ul>
      <li><strong>(i) Bit strings without <code>11</code>:</strong> A valid length-<code>n</code> string either ends in <code>0</code> (<code>s<sub>n−1</sub></code> ways) or ends in <code>01</code> (<code>s<sub>n−2</sub></code> ways), giving <code>s<sub>n</sub> = s<sub>n−1</sub> + s<sub>n−2</sub></code> with <code>s<sub>1</sub> = 2</code> (<code>0, 1</code>), <code>s<sub>2</sub> = 3</code> (<code>00, 01, 10</code>). Stepping: <code>s<sub>3</sub> = 5</code>, <code>s<sub>4</sub> = 8</code>, <code>s<sub>5</sub> = 13</code>, <code>s<sub>6</sub> = 21</code>, <strong><code>s<sub>7</sub> = 34</code></strong>. By complement, length-7 bit strings that DO contain <code>11</code> = <code>2<sup>7</sup> − 34 = 128 − 34 = <strong>94</strong></code>.</li>
      <li><strong>(ii) Ternary strings over <code>{0, 1, 2}</code> without <code>00</code>:</strong> A valid length-<code>n</code> string ends in <code>1</code> or <code>2</code> (<code>2·t<sub>n−1</sub></code> ways), OR ends in <code>10</code> or <code>20</code> (<code>2·t<sub>n−2</sub></code> ways), giving <code>t<sub>n</sub> = 2·t<sub>n−1</sub> + 2·t<sub>n−2</sub></code> with <code>t<sub>1</sub> = 3</code> and <code>t<sub>2</sub> = 9 − 1 = 8</code> (excluding <code>00</code>). Stepping: <code>t<sub>3</sub> = 2(8) + 2(3) = 22</code> · <code>t<sub>4</sub> = 2(22) + 2(8) = 60</code> · <strong><code>t<sub>5</sub> = 2(60) + 2(22) = 164</code></strong>.</li>
    </ul>
  </li>
  <li><strong>(c) Rabbits producing 4 pairs/month after age 2 months:</strong> Every pair alive at month <code>n − 1</code> survives, and every pair already alive at month <code>n − 2</code> is at least 2 months old and produces 4 newborn pairs ⇒ <code>r<sub>n</sub> = r<sub>n−1</sub> + 4·r<sub>n−2</sub></code> (<code>n ≥ 3</code>), with <code>r<sub>1</sub> = 1, r<sub>2</sub> = 1</code>.
    <br><code>r<sub>3</sub> = 1 + 4(1) = 5</code> · <code>r<sub>4</sub> = 5 + 4(1) = 9</code> · <code>r<sub>5</sub> = 9 + 4(5) = 29</code> · <strong><code>r<sub>6</sub> = 29 + 4(9) = 65</code></strong> · <strong><code>r<sub>7</sub> = 65 + 4(29) = 181</code></strong>.</li>
</ul>

<h4>Solution 4 — Unrolling, Induction Proof &amp; Compound Savings (Rosen 8.1 + 5.1)</h4>
<ul>
  <li><strong>(a) Unrolling &amp; proving <code>b<sub>n</sub> = 8·2<sup>n</sup> − 5</code> (<code>b<sub>0</sub> = 3, b<sub>n</sub> = 2·b<sub>n−1</sub> + 5</code>):</strong>
    <ul>
      <li><em>Unrolling:</em>
        <code>b<sub>n</sub> = 2·b<sub>n−1</sub> + 5 = 2(2·b<sub>n−2</sub> + 5) + 5 = 2<sup>2</sup>·b<sub>n−2</sub> + 5(2 + 1)</code><br>
        <code>= … = 2<sup>n</sup>·b<sub>0</sub> + 5(2<sup>n−1</sup> + … + 2 + 1) = 3·2<sup>n</sup> + 5(2<sup>n</sup> − 1) = <strong>8·2<sup>n</sup> − 5</strong></code>.</li>
      <li><em>Induction proof:</em>
        <strong>Basis (<code>n = 0</code>):</strong> <code>8·2<sup>0</sup> − 5 = 8 − 5 = 3 = b<sub>0</sub></code> ✓.
        <strong>Inductive step (<code>k ≥ 0</code>):</strong> Assume <code>b<sub>k</sub> = 8·2<sup>k</sup> − 5</code>. Then <code>b<sub>k+1</sub> = 2·b<sub>k</sub> + 5 = 2(8·2<sup>k</sup> − 5) + 5 = 8·2<sup>k+1</sup> − 10 + 5 = 8·2<sup>k+1</sup> − 5</code> ✓.</li>
      <li><em>Values:</em> <code>b<sub>5</sub> = 8(32) − 5 = <strong>251</strong></code> · <code>b<sub>10</sub> = 8(1024) − 5 = <strong>8,187</strong></code>.</li>
    </ul>
  </li>
  <li><strong>(b) Compound savings with yearly deposit (<code>P<sub>0</sub> = 20,000,000</code>, <code>r = 0.05</code>, <code>D = 4,000,000</code>):</strong>
    <ul>
      <li><code>P<sub>1</sub> = 1.05(20,000,000) + 4,000,000 = <strong>25,000,000.00</strong></code> VND</li>
      <li><code>P<sub>2</sub> = 1.05(25,000,000) + 4,000,000 = <strong>30,250,000.00</strong></code> VND</li>
      <li><code>P<sub>3</sub> = 1.05(30,250,000) + 4,000,000 = <strong>35,762,500.00</strong></code> VND</li>
      <li><code>P<sub>4</sub> = 1.05(35,762,500) + 4,000,000 = <strong>41,550,625.00</strong></code> VND</li>
      <li><em>Closed-form check at <code>n = 4</code>:</em> <code>20,000,000·(1.05)<sup>4</sup> + 4,000,000·((1.05<sup>4</sup> − 1)/0.05) = 24,310,125 + 17,240,500 = <strong>41,550,625.00</strong></code> VND ✓.</li>
    </ul>
  </li>
</ul>

<pre><code class="language-python">import itertools

print("=== Exercise 3: Recurrence Relations &amp; Modelling (Rosen 8.1) ===")
# 3(a) a_0 = 1, a_1 = 2, a_n = 2*a_{n-1} + a_{n-2} + 2^(n-2)
a = [1, 2]
for n in range(2, 6):
    a.append(2 * a[n - 1] + a[n - 2] + (2 ** (n - 2)))
print("3(a) a_0..a_5 =", a)

# 3(b)(i) Bit strings of length 7 with no consecutive 1s
s = {1: 2, 2: 3}
for n in range(3, 8):
    s[n] = s[n - 1] + s[n - 2]
bf_bit7 = sum(1 for bits in itertools.product("01", repeat=7) if "11" not in "".join(bits))
print(f"3(b)(i) Length-7 bit strings without '11': recurrence = {s[7]}, brute force = {bf_bit7} | WITH '11' = {2**7 - s[7]}")

# 3(b)(ii) Ternary strings of length 5 with no consecutive 0s
t = {1: 3, 2: 8}
for n in range(3, 6):
    t[n] = 2 * t[n - 1] + 2 * t[n - 2]
bf_tern5 = sum(1 for chars in itertools.product("012", repeat=5) if "00" not in "".join(chars))
print("3(b)(ii) Ternary strings without '00' (n=1..5):", [t[i] for i in range(1, 6)], "| brute force t_5 =", bf_tern5)

# 3(c) Rabbits producing 4 new pairs per month after age 2 months
r = {1: 1, 2: 1}
for n in range(3, 8):
    r[n] = r[n - 1] + 4 * r[n - 2]
print("3(c) Rabbit pairs r_1..r_7:", [r[i] for i in range(1, 8)], f"| r_6 = {r[6]}, r_7 = {r[7]}")

print()
print("=== Exercise 4: Unrolling + Induction &amp; Compound Savings (Rosen 8.1 + 5.1) ===")
b = [3]
for n in range(1, 31):
    b.append(2 * b[n - 1] + 5)
for n in range(31):
    assert b[n] == 8 * (2 ** n) - 5
print("4(a) b_0..b_5 =", b[:6], "| b_10 =", b[10], "| 8*2^10 - 5 =", 8 * (2 ** 10) - 5)
print("4(a) Verified b_n == 8*2^n - 5 for n = 0..30: True")

P = [20_000_000.0]
for n in range(1, 5):
    P.append(1.05 * P[n - 1] + 4_000_000.0)
print("4(b) Savings balance P_0..P_4 (VND):")
for n, val in enumerate(P):
    closed = 20_000_000.0 * (1.05 ** n) + 4_000_000.0 * ((1.05 ** n - 1.0) / 0.05)
    print(f"  Year {n}: P_{n} = {val:13,.2f} VND (closed form = {closed:13,.2f})")</code></pre>
<div class="out">=== Exercise 3: Recurrence Relations &amp; Modelling (Rosen 8.1) ===
3(a) a_0..a_5 = [1, 2, 6, 16, 42, 108]
3(b)(i) Length-7 bit strings without '11': recurrence = 34, brute force = 34 | WITH '11' = 94
3(b)(ii) Ternary strings without '00' (n=1..5): [3, 8, 22, 60, 164] | brute force t_5 = 164
3(c) Rabbit pairs r_1..r_7: [1, 1, 5, 9, 29, 65, 181] | r_6 = 65, r_7 = 181

=== Exercise 4: Unrolling + Induction &amp; Compound Savings (Rosen 8.1 + 5.1) ===
4(a) b_0..b_5 = [3, 11, 27, 59, 123, 251] | b_10 = 8187 | 8*2^10 - 5 = 8187
4(a) Verified b_n == 8*2^n - 5 for n = 0..30: True
4(b) Savings balance P_0..P_4 (VND):
  Year 0: P_0 = 20,000,000.00 VND (closed form = 20,000,000.00)
  Year 1: P_1 = 25,000,000.00 VND (closed form = 25,000,000.00)
  Year 2: P_2 = 30,250,000.00 VND (closed form = 30,250,000.00)
  Year 3: P_3 = 35,762,500.00 VND (closed form = 35,762,500.00)
  Year 4: P_4 = 41,550,625.00 VND (closed form = 41,550,625.00)</div>

<h4>Solution 5 — Divide-and-Conquer, Master Theorem &amp; Fast Multiplication (Rosen 8.3 · FLM 7.3)</h4>
<ul>
  <li><strong>(a) Rosen&#39;s Master Theorem classifications:</strong>
    <ul>
      <li><strong>(i)</strong> <code>a = 3, b = 2, c = 5, d = 2</code> ⇒ <code>b<sup>d</sup> = 2<sup>2</sup> = 4</code>. Since <code>3 &lt; 4</code> (<strong>Case 1</strong>): <strong><code>O(n<sup>2</sup>)</code></strong>.</li>
      <li><strong>(ii)</strong> <code>a = 9, b = 3, c = 4, d = 2</code> ⇒ <code>b<sup>d</sup> = 3<sup>2</sup> = 9</code>. Since <code>9 = 9</code> (<strong>Case 2</strong>): <strong><code>O(n<sup>2</sup>·log n)</code></strong>.</li>
      <li><strong>(iii)</strong> <code>a = 8, b = 2, c = 7, d = 2</code> ⇒ <code>b<sup>d</sup> = 2<sup>2</sup> = 4</code>. Since <code>8 &gt; 4</code> (<strong>Case 3</strong>): <code>O(n<sup>log<sub>2</sub> 8</sup>) = <strong>O(n<sup>3</sup>)</strong></code>.</li>
      <li><strong>(iv)</strong> <code>a = 5, b = 4, c = 6, d = 0</code> (because <code>6 = 6·n<sup>0</sup></code>!) ⇒ <code>b<sup>d</sup> = 4<sup>0</sup> = 1</code>. Since <code>5 &gt; 1</code> (<strong>Case 3</strong>): <strong><code>O(n<sup>log<sub>4</sub> 5</sup>) ≈ O(n<sup>1.1610</sup>)</code></strong>.</li>
    </ul>
  </li>
  <li><strong>(b) Backward divide-and-conquer:</strong>
    <ul>
      <li><strong>(i)</strong> Isolate <code>f(n / 2) = (f(n) + 2n) / 3</code> from <code>f(16) = 145</code>:
        <br><code>f(8) = (145 + 32) / 3 = 177 / 3 = <strong>59</strong></code> · <code>f(4) = (59 + 16) / 3 = 75 / 3 = <strong>25</strong></code> · <code>f(2) = (25 + 8) / 3 = 33 / 3 = <strong>11</strong></code> · <code>f(1) = (11 + 4) / 3 = 15 / 3 = <strong>5</strong></code>.
        <br>Forward check: <code>5 → 3(5)−4=11 → 3(11)−8=25 → 3(25)−16=59 → 3(59)−32=145</code> ✓.</li>
      <li><strong>(ii)</strong> Plug <code>n = 8</code> into <code>g(n) = 10 − (n<sup>2</sup> / 4)·g(n / 2)</code>: <code>−22 = 10 − (64 / 4)·g(4) = 10 − 16·g(4) ⇒ 16·g(4) = 32 ⇒ <strong>g(4) = 2</strong></code>.</li>
    </ul>
  </li>
  <li><strong>(c) Fast multiplication <code>11 × 14</code> (<code>m = 2</code>):</strong>
    <ul>
      <li><code>11 = (1011)<sub>2</sub> ⇒ A<sub>1</sub> = (10)<sub>2</sub> = 2, A<sub>0</sub> = (11)<sub>2</sub> = 3</code>.</li>
      <li><code>14 = (1110)<sub>2</sub> ⇒ B<sub>1</sub> = (11)<sub>2</sub> = 3, B<sub>0</sub> = (10)<sub>2</sub> = 2</code>.</li>
      <li>Three products: <code>P<sub>1</sub> = 2 · 3 = 6</code> · <code>P<sub>2</sub> = (2 − 3)(2 − 3) = (−1)(−1) = 1</code> · <code>P<sub>3</sub> = 3 · 2 = 6</code>.</li>
      <li>Combine: <code>(16 + 4)·6 + 4·1 + (4 + 1)·6 = 20(6) + 4(1) + 5(6) = 120 + 4 + 30 = <strong>154</strong> = 11 × 14</code> ✓.</li>
    </ul>
  </li>
</ul>

<h4>Solution 6 — Full-Length English Problem (Hypothetical <code>cuongthai.com</code>)</h4>
<ul>
  <li><strong>(a) Promo vouchers (6 chars from 5 letters + 4 digits = 9 total):</strong>
    <ul>
      <li>Total codes: <code>9<sup>6</sup> = 531,441</code>.</li>
      <li>Start with letter: <code>|A| = 5 · 9<sup>5</sup> = 295,245</code>; end with two digits: <code>|B| = 9<sup>4</sup> · 4<sup>2</sup> = 104,976</code>; both: <code>|A ∩ B| = 5 · 9<sup>3</sup> · 4<sup>2</sup> = 58,320</code>.</li>
      <li>(i) Start with letter OR end with two digits: <code>295,245 + 104,976 − 58,320 = <strong>341,901</strong></code>.</li>
      <li>(ii) At least one digit (Complement = total minus all-letter codes): <code>9<sup>6</sup> − 5<sup>6</sup> = 531,441 − 15,625 = <strong>515,816</strong></code>.</li>
    </ul>
  </li>
  <li><strong>(b) Chapter 6 quiz generator (5 easy + 3 hard, choose 4 with ≥2 easy &amp; ≥1 hard):</strong>
    <ul>
      <li>Disjoint cases: <code>(2 easy, 2 hard) + (3 easy, 1 hard) = C(5,2)C(3,2) + C(5,3)C(3,1) = 10·3 + 10·3 = 30 + 30 = <strong>60</strong></code>.</li>
      <li>Complement check: <code>C(8,4) − C(5,4) − C(5,1)C(3,3) = 70 − 5 − 5 = <strong>60</strong></code> ✓.</li>
    </ul>
  </li>
  <li><strong>(c) Webhook retry frames without <code>111</code>:</strong> Any valid length-<code>n</code> frame (<code>n ≥ 4</code>) ends in <code>0</code> (<code>q<sub>n−1</sub></code>), <code>01</code> (<code>q<sub>n−2</sub></code>), or <code>011</code> (<code>q<sub>n−3</sub></code>) ⇒ <code>q<sub>n</sub> = q<sub>n−1</sub> + q<sub>n−2</sub> + q<sub>n−3</sub></code>, with <code>q<sub>1</sub> = 2</code>, <code>q<sub>2</sub> = 4</code>, <code>q<sub>3</sub> = 8 − 1 = 7</code> (excluding <code>111</code>).
    <br><code>q<sub>4</sub> = 7 + 4 + 2 = 13</code> · <code>q<sub>5</sub> = 13 + 7 + 4 = 24</code> · <strong><code>q<sub>6</sub> = 24 + 13 + 7 = 44</code></strong>.</li>
  <li><strong>(d) Analytics batch scaling:</strong>
    <ul>
      <li>Old job <code>T<sub>old</sub>(n) = 4·T<sub>old</sub>(n/2) + 6n<sup>2</sup></code>: <code>a = 4 = 2<sup>2</sup> = b<sup>d</sup></code> ⇒ <strong>Case 2: <code>O(n<sup>2</sup>·log n)</code></strong> (at <code>n = 1024</code>, <code>T<sub>old</sub>(1024) = 63,963,136</code>).</li>
      <li>New job <code>T<sub>new</sub>(n) = 3·T<sub>new</sub>(n/2) + 6n</code>: <code>a = 3 &gt; 2<sup>1</sup> = 2</code> ⇒ <strong>Case 3: <code>O(n<sup>log<sub>2</sub> 3</sup>) ≈ O(n<sup>1.5850</sup>)</code></strong> (at <code>n = 1024</code>, <code>T<sub>new</sub>(1024) = 755,349</code> — an <strong><code>84.68×</code></strong> speedup!).</li>
    </ul>
  </li>
</ul>

<h4>Solution 7 — Advanced Integration (Counting ↔ Recurrence ↔ Master Theorem Boundaries)</h4>
<ul>
  <li><strong>(a) Bit strings without <code>00</code> — two methods agree:</strong>
    <ul>
      <li>For <code>n = 6</code>: recurrence <code>2, 3, 5, 8, 13, <strong>21</strong></code>. Gap-placement sum for <code>k = 0, 1, 2, 3</code> zeros: <code>C(7, 0) + C(6, 1) + C(5, 2) + C(4, 3) = 1 + 6 + 10 + 4 = <strong>21</strong></code> ✓.</li>
      <li>For <code>n = 8</code>: recurrence continues <code>34, <strong>55</strong></code>. Gap-placement sum for <code>k = 0..4</code> zeros: <code>C(9, 0) + C(8, 1) + C(7, 2) + C(6, 3) + C(5, 4) = 1 + 8 + 21 + 20 + 5 = <strong>55</strong></code> ✓.</li>
    </ul>
  </li>
  <li><strong>(b) Unrolling <code>f(n) = 4·f(n/2) + 3</code>, <code>f(1) = 2</code> (<code>n = 2<sup>k</sup></code>):</strong>
    <ul>
      <li><code>f(2<sup>k</sup>) = 4<sup>k</sup>·f(1) + 3(1 + 4 + … + 4<sup>k−1</sup>) = 2·4<sup>k</sup> + 3·(4<sup>k</sup> − 1) / (4 − 1) = 2·4<sup>k</sup> + (4<sup>k</sup> − 1) = 3·4<sup>k</sup> − 1 = <strong>3n<sup>2</sup> − 1</strong></code> (since <code>4<sup>k</sup> = (2<sup>k</sup>)<sup>2</sup> = n<sup>2</sup></code>).</li>
      <li>Matches Rosen Theorem 1: <code>C<sub>1</sub> = 2 + 3/(4 − 1) = 3</code>, <code>C<sub>2</sub> = −3/(4 − 1) = −1</code>; matches Master Theorem Case 3 (<code>a = 4 &gt; 2<sup>0</sup> = 1 ⇒ O(n<sup>log<sub>2</sub> 4</sup>) = O(n<sup>2</sup>)</code>).</li>
      <li>Values: <code>f(16) = 3(256) − 1 = <strong>767</strong></code> · <code>f(64) = 3(4096) − 1 = <strong>12,287</strong></code>.</li>
    </ul>
  </li>
  <li><strong>(c) Why Rosen&#39;s Master Theorem cannot be applied directly:</strong>
    <ul>
      <li><strong>(i)</strong> <code>T(n) = 2·T(n − 1) + 1</code> reduces size by <strong>subtraction</strong> (<code>n − 1</code>), NOT division (<code>n / b</code>). Unrolling gives <code>T(n) = 2<sup>n</sup> − 1 = <strong>O(2<sup>n</sup>)</strong></code> (exponential!).</li>
      <li><strong>(ii)</strong> <code>g(n) = n·log<sub>2</sub> n</code> is NOT of the pure polynomial form <code>c·n<sup>d</sup></code> required by Rosen&#39;s statement (handling logarithmic factors needs the extended CLRS form noted in Lesson 6.5&#39;s Stretch section, yielding <code>Θ(n·(log n)<sup>2</sup>)</code>).</li>
      <li><strong>(iii)</strong> <code>g(n) = 2<sup>n</sup></code> is exponential, NOT a polynomial <code>c·n<sup>d</sup></code>, so Rosen&#39;s Master Theorem does not apply.</li>
    </ul>
  </li>
</ul>

<pre><code class="language-python">import itertools
import math

print("=== Exercise 5: Divide-and-Conquer &amp; Master Theorem (Rosen 8.3) ===")
def run_dnc(a, b, c, d, f1, steps):
    val = f1
    n = 1
    for _ in range(steps):
        n *= b
        val = a * val + c * (n ** d)
    return n, val

n1, v1 = run_dnc(3, 2, 5, 2, 1, 10)
n2, v2 = run_dnc(9, 3, 4, 2, 1, 7)
n3, v3 = run_dnc(8, 2, 7, 2, 1, 10)
n4, v4 = run_dnc(5, 4, 6, 0, 1, 6)
exp4 = math.log(5, 4)
print(f"5(a)(i)   f(n)=3f(n/2)+5n^2: a=3 &lt; 2^2=4 -&gt; Case 1 O(n^2) | f({n1})/n^2 = {v1 / (n1**2):.4f}")
print(f"5(a)(ii)  f(n)=9f(n/3)+4n^2: a=9 = 3^2=9 -&gt; Case 2 O(n^2 log n) | f({n2})/(n^2*log3 n) = {v2 / (n2**2 * 7):.4f}")
print(f"5(a)(iii) f(n)=8f(n/2)+7n^2: a=8 &gt; 2^2=4 -&gt; Case 3 O(n^3) | f({n3})/n^3 = {v3 / (n3**3):.4f}")
print(f"5(a)(iv)  f(n)=5f(n/4)+6:    a=5 &gt; 4^0=1 -&gt; Case 3 O(n^(log_4 5)) ~= O(n^{exp4:.4f}) | ratio = {v4 / (n4**exp4):.4f}")

f16 = 145
f8 = (f16 + 2 * 16) // 3
f4 = (f8 + 2 * 8) // 3
f2 = (f4 + 2 * 4) // 3
f1 = (f2 + 2 * 2) // 3
print(f"5(b)(i)  Backward from f(16)=145: f(8)={f8}, f(4)={f4}, f(2)={f2}, f(1)={f1} | forward = 145")

g8 = -22
g4 = (10 - g8) // (8 * 8 // 4)
print(f"5(b)(ii) g(8) = -22 -&gt; 10 - 16*g(4) = -22 -&gt; g(4) = {g4}")

a_num, b_num, m = 11, 14, 2
A1, A0 = a_num &gt;&gt; m, a_num &amp; ((1 &lt;&lt; m) - 1)
B1, B0 = b_num &gt;&gt; m, b_num &amp; ((1 &lt;&lt; m) - 1)
P1, P2, P3 = A1 * B1, (A1 - A0) * (B0 - B1), A0 * B0
fast_res = ((1 &lt;&lt; (2 * m)) + (1 &lt;&lt; m)) * P1 + (1 &lt;&lt; m) * P2 + ((1 &lt;&lt; m) + 1) * P3
print(f"5(c) 11*14: A1={A1}, A0={A0}, B1={B1}, B0={B0} | P1={P1}, P2={P2}, P3={P3} | fast={fast_res} == {a_num*b_num}")

print()
print("=== Exercise 6: Full-Length English Problem (cuongthai.com, hypothetical) ===")
total_6a = 9 ** 6
start_letter, end_2digits, both_6a = 5 * (9 ** 5), (9 ** 4) * (4 ** 2), 5 * (9 ** 3) * (4 ** 2)
print(f"6(a) Total=9^6={total_6a} | StartLetter OR End2Digits = {start_letter}+{end_2digits}-{both_6a} = {start_letter + end_2digits - both_6a}")
print(f"6(a) At least 1 digit = 9^6 - 5^6 = {total_6a} - {5**6} = {total_6a - 5**6}")
print(f"6(b) Quiz (&gt;=2 easy &amp; &gt;=1 hard): direct = 30 + 30 = {math.comb(5,2)*math.comb(3,2)+math.comb(5,3)*math.comb(3,1)} | complement = 70 - 5 - 5 = {math.comb(8,4)-5-5}")
q = {1: 2, 2: 4, 3: 7}
for n in range(4, 7):
    q[n] = q[n - 1] + q[n - 2] + q[n - 3]
bf_q6 = sum(1 for bits in itertools.product("01", repeat=6) if "111" not in "".join(bits))
print("6(c) Retry frames without '111' (q_1..q_6):", [q[i] for i in range(1, 7)], f"| brute force q_6 = {bf_q6}")
_, t_old = run_dnc(4, 2, 6, 2, 1, 10)
_, t_new = run_dnc(3, 2, 6, 1, 1, 10)
print(f"6(d) Old T(n)=4T(n/2)+6n^2 (Case 2 O(n^2 log n)): T(1024)={t_old:,}")
print(f"6(d) New T(n)=3T(n/2)+6n   (Case 3 O(n^1.5850)):  T(1024)={t_new:,} (speedup = {t_old / t_new:.2f}x)")

print()
print("=== Exercise 7: Advanced Integration (Counting &lt;-&gt; Recurrence &lt;-&gt; D&amp;C) ===")
for n in [6, 8]:
    rec = {1: 2, 2: 3}
    for i in range(3, n + 1):
        rec[i] = rec[i - 1] + rec[i - 2]
    comb_terms = [math.comb(n - k + 1, k) for k in range((n + 1) // 2 + 1)]
    bf = sum(1 for bits in itertools.product("01", repeat=n) if "00" not in "".join(bits))
    print(f"7(a) n={n}: recurrence={rec[n]} | gap-comb terms {comb_terms} -&gt; sum={sum(comb_terms)} | brute force={bf}")

val, n, results_7b = 2, 1, [(1, 2)]
for _ in range(6):
    n *= 2
    val = 4 * val + 3
    results_7b.append((n, val))
print("7(b) f(n) = 4f(n/2) + 3, f(1)=2 -&gt; 3n^2 - 1:", results_7b)
t_exp = [0, 1]
for n in range(2, 11):
    t_exp.append(2 * t_exp[n - 1] + 1)
print("7(c) T(n) = 2T(n-1) + 1 (n=1..10):", t_exp[1:], "| O(2^n), NOT divide-and-conquer")</code></pre>
<div class="out">=== Exercise 5: Divide-and-Conquer &amp; Master Theorem (Rosen 8.3) ===
5(a)(i)   f(n)=3f(n/2)+5n^2: a=3 &lt; 2^2=4 -&gt; Case 1 O(n^2) | f(1024)/n^2 = 18.9300
5(a)(ii)  f(n)=9f(n/3)+4n^2: a=9 = 3^2=9 -&gt; Case 2 O(n^2 log n) | f(2187)/(n^2*log3 n) = 4.1429
5(a)(iii) f(n)=8f(n/2)+7n^2: a=8 &gt; 2^2=4 -&gt; Case 3 O(n^3) | f(1024)/n^3 = 7.9932
5(a)(iv)  f(n)=5f(n/4)+6:    a=5 &gt; 4^0=1 -&gt; Case 3 O(n^(log_4 5)) ~= O(n^1.1610) | ratio = 2.4999
5(b)(i)  Backward from f(16)=145: f(8)=59, f(4)=25, f(2)=11, f(1)=5 | forward = 145
5(b)(ii) g(8) = -22 -&gt; 10 - 16*g(4) = -22 -&gt; g(4) = 2
5(c) 11*14: A1=2, A0=3, B1=3, B0=2 | P1=6, P2=1, P3=6 | fast=154 == 154

=== Exercise 6: Full-Length English Problem (cuongthai.com, hypothetical) ===
6(a) Total=9^6=531441 | StartLetter OR End2Digits = 295245+104976-58320 = 341901
6(a) At least 1 digit = 9^6 - 5^6 = 531441 - 15625 = 515816
6(b) Quiz (&gt;=2 easy &amp; &gt;=1 hard): direct = 30 + 30 = 60 | complement = 70 - 5 - 5 = 60
6(c) Retry frames without '111' (q_1..q_6): [2, 4, 7, 13, 24, 44] | brute force q_6 = 44
6(d) Old T(n)=4T(n/2)+6n^2 (Case 2 O(n^2 log n)): T(1024)=63,963,136
6(d) New T(n)=3T(n/2)+6n   (Case 3 O(n^1.5850)):  T(1024)=755,349 (speedup = 84.68x)

=== Exercise 7: Advanced Integration (Counting &lt;-&gt; Recurrence &lt;-&gt; D&amp;C) ===
7(a) n=6: recurrence=21 | gap-comb terms [1, 6, 10, 4] -&gt; sum=21 | brute force=21
7(a) n=8: recurrence=55 | gap-comb terms [1, 8, 21, 20, 5] -&gt; sum=55 | brute force=55
7(b) f(n) = 4f(n/2) + 3, f(1)=2 -&gt; 3n^2 - 1: [(1, 2), (2, 11), (4, 47), (8, 191), (16, 767), (32, 3071), (64, 12287)]
7(c) T(n) = 2T(n-1) + 1 (n=1..10): [1, 3, 7, 15, 31, 63, 127, 255, 511, 1023] | O(2^n), NOT divide-and-conquer</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Counting &amp; recurrence mistakes in real engineering (security, APIs, probability).</strong> (1) <em>Weakening keyspaces by "helpful" rules:</em> forbidding repeated digits in a 4-digit PIN cuts an attacker&#39;s brute-force search space nearly in half (from <code>10<sup>4</sup> = 10,000</code> down to <code>P(10, 4) = 5,040</code>); always compute exact keyspace size using the Product Rule and protect short codes with rate limiting (see <a href="/courses/applied-cryptography/learn?lessonSlug=crypto-1-4-do-an-toan">Applied Cryptography · 1.4 Security Levels &amp; Key Length</a>). (2) <em>Shipping exponential recurrences without DP:</em> coding <code>q(n) = q(n-1) + q(n-2) + q(n-3)</code> directly by naive recursion blows up exponentially on moderate inputs, whereas a 3-variable bottom-up loop runs in <code>O(n)</code> time and <code>O(1)</code> memory (see <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-1-nhap-mon">DSA Interview · 9.1 Dynamic Programming from Zero</a>). (3) <em>Carrying Chapter 6 into future FPTU courses:</em> every counting rule here becomes the denominator <code>|S|</code> in <a href="/academy/courses/statistics-and-probability">MAS291 (Probability &amp; Statistics)</a>, while Master Theorem and backtracking combinations carry straight into <a href="/academy/courses/data-structures-and-algorithms">CSD201</a> and <a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-2-to-hop">DSA Interview · 8.2 Combinations</a>.</p></div>

<h3>🚀 Stretch Challenges</h3>
<p><em>Optional extensions beyond the MAD101 syllabus (not on PT1, PT2, or the Final Exam) for students pushing for top marks or interview readiness:</em></p>
<ol>
  <li><strong>Bounded Stars &amp; Bars via Inclusion–Exclusion (Rosen 6.5 + 8.5):</strong> Count the number of nonnegative integer solutions to <code>x<sub>1</sub> + x<sub>2</sub> + x<sub>3</sub> = 12</code> subject to the upper bound <code>0 ≤ x<sub>i</sub> ≤ 5</code> for all <code>i</code>. Subtract violations where at least one <code>x<sub>i</sub> ≥ 6</code> using 3-set Inclusion–Exclusion (<code>C(14, 2) − 3·C(8, 2) + 3·C(2, 2) = 91 − 84 + 3 = 10</code>) and verify by brute force in Python!</li>
  <li><strong>Characteristic Equation vs Matrix Exponentiation (Rosen 8.2):</strong> Solve <code>a<sub>n</sub> = 5·a<sub>n−1</sub> − 6·a<sub>n−2</sub></code> (<code>a<sub>0</sub> = 1, a<sub>1</sub> = 4</code>) via its characteristic roots <code>r = 2, 3</code>, then compute <code>a<sub>1000</sub> mod (10<sup>9</sup> + 7)</code> in <code>O(log n)</code> steps using 2×2 matrix fast exponentiation in pure Python.</li>
</ol>

<h3>🛠 Project Milestone 6 — Adding the Counting, Combinatorics &amp; Recurrence Module to <code>discrete-toolkit</code></h3>
<p><strong>Where Milestone 6 fits in your course-long project:</strong> Under the MAD101 syllabus (FLM sylID 13144), the <strong>10% Programming Assignment</strong> formally assesses <strong>LO3, LO4, LO7, and LO8 (FLM Chapters 3, 4, 9, and 10)</strong>. Adding <code>src/counting_recurrence.py</code> to <code>discrete-toolkit</code> right now locks in your CLO6 exam skills (PT1 counting + PT2 recurrences/Master Theorem) and equips your toolkit with keyspace auditing, committee/schedule counting, fast multiplication, and automatic divide-and-conquer Big-O analysis before you tackle Graphs in Milestone 7 and Trees in Milestone 8.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Inclusion–Exclusion &amp; keyspace</span><span class="lz-d">Implement range divisibility counting with <code>math.lcm</code> (either, not both, neither) plus Product/Permutation keyspace helpers.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Constrained combinations</span><span class="lz-d">Implement complement-based committee/subset counters using <code>math.comb</code> and cross-check small sizes against <code>itertools.combinations</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Recurrence &amp; Master classifier</span><span class="lz-d">Write <code>O(n)</code> iterative recurrence evaluators, Rosen&#39;s 3-case Master Theorem classifier, and 3-product fast multiplication.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Assert tests, README &amp; tag</span><span class="lz-d">Add ≥ 8 automated <code>assert</code> tests in <code>tests/test_milestone6.py</code>, document the Chapter 6 mapping in <code>README.md</code>, commit, and tag <code>milestone-6</code>.</span></div>
</div>

<p><strong>Required deliverables for Project Milestone 6:</strong></p>
<ol>
  <li>Create <code>src/counting_recurrence.py</code> inside <code>discrete-toolkit</code> implementing: (a) an Inclusion–Exclusion range counter (<code>either</code>, <code>not_both</code>, <code>neither</code>), (b) permutation/combination &amp; constrained-committee counters, (c) an iterative recurrence evaluator for domain schedules/strings (avoiding exponential naive recursion), (d) a Rosen 8.3 Master Theorem classifier covering all 3 cases, and (e) Rosen&#39;s 3-product fast 4-bit multiplication verified across all 256 pairs.</li>
  <li>Add <code>tests/test_milestone6.py</code> containing <strong>at least 8 automated <code>assert</code> tests</strong> verifying brute-force equivalence on small inputs, keyspace formulas, committee complement, recurrence sequence values, all 3 Master Theorem cases, and fast multiplication accuracy.</li>
  <li>Update <code>README.md</code> describing how Chapter 6 powers your registered topic and the exact command to run Milestone 6 tests.</li>
  <li><em>Optional stretch:</em> add a general recursive Karatsuba multiplier for arbitrary bit widths and compare its sub-multiplication count <code>3<sup>k</sup></code> against schoolbook <code>4<sup>k</sup></code>.</li>
</ol>

<p><strong>🧭 What Project Milestone 6 means for each suggested topic from Lesson 0.5:</strong></p>
<table>
  <thead>
    <tr><th>Registered Topic</th><th>What you build in Project Milestone 6</th></tr>
  </thead>
  <tbody>
    <tr><td>1. RBAC permission rule engine</td><td>Count total distinct role-to-permission assignments (<code>|B|<sup>|A|</sup></code>), audit valid policy committees with at least 1 admin &amp; 1 auditor, and classify recursive policy-tree evaluation via the Master Theorem.</td></tr>
    <tr><td>2. Conflict-free exam scheduler</td><td>Count valid non-adjacent exam-slot binary schedules (no <code>11</code> back-to-back high-load slots), count proctor committees per room with role constraints, and analyse divide-and-conquer room partitioning complexity.</td></tr>
    <tr><td>3. FPTU campus map (Dijkstra)</td><td>Count pairwise direct corridors (<code>C(n, 2)</code>), filter building IDs by Inclusion–Exclusion divisibility zones, and compare divide-and-conquer map tiling recurrences with Rosen&#39;s Master Theorem.</td></tr>
    <tr><td>4. Huffman text compressor</td><td>Count total fixed-length bit strings of length <code>n</code> (<code>2<sup>n</sup></code>) vs constrained prefix-free patterns without <code>111</code>, and benchmark divide-and-conquer frequency-table merge cost via the Master Theorem.</td></tr>
    <tr><td>5. Toy RSA mailbox</td><td>Compute brute-force keyspaces for PINs/passphrases (repetition vs no-repetition), verify Rosen&#39;s 3-product fast multiplication on message blocks, and compare <code>O(n<sup>1.5850</sup>)</code> against schoolbook <code>O(n<sup>2</sup>)</code>.</td></tr>
    <tr><td>6. Password strength &amp; keyspace</td><td>Core milestone for this topic! Compute exact password keyspaces with Inclusion–Exclusion ("starts with letter OR ends with 2 digits", "at least 1 digit &amp; 1 symbol") and count non-repeating character policies without double-counting.</td></tr>
    <tr><td>7. Self-chosen topic</td><td>Integrate <code>src/counting_recurrence.py</code> (combinatorial counting, recurrence modelling, and Master Theorem checks tailored to your domain) with ≥ 8 passing <code>assert</code> tests and document the mapping in <code>README.md</code>.</td></tr>
  </tbody>
</table>

<p><strong>▶️ Minimal working example — sample topic “FPTU Library Group-Study Room Booking” (deliberately outside the 6 suggested topics, continuing Milestones 2–5, hypothetical numbers):</strong></p>
<p class="note-ct">This sample topic demonstrates the exact module layout and <code>assert</code> discipline without spoiling any of the 6 suggested topics. Everything runs on Python 3 standard library only (review <a href="/courses/python/learn?lessonSlug=py-2-1-ham">Python · 2.1 Functions</a> and <a href="/courses/python/learn?lessonSlug=py-7-1-pytest-co-ban">7.1 pytest &amp; assert</a> if needed); output below is pasted verbatim from a real run.</p>

<pre><code class="language-python"># Minimal working example for Project Milestone 6 (src/counting_recurrence.py + tests)
# Sample topic: FPTU Library Group-Study Room Booking (hypothetical numbers)
import itertools
import math


def count_divisible_range(low, high, d):
    """Count integers in [low, high] divisible by d."""
    return (high // d) - ((low - 1) // d)


def count_booking_ids_ie(low, high, a, b):
    """Inclusion-Exclusion: count booking IDs in [low, high] divisible by a or b."""
    common = math.lcm(a, b)
    total = high - low + 1
    ca = count_divisible_range(low, high, a)
    cb = count_divisible_range(low, high, b)
    cab = count_divisible_range(low, high, common)
    either = ca + cb - cab
    return {"total": total, "either": either, "not_both": total - cab, "neither": total - either}


def count_room_committees(group_a, group_b, k):
    """Count k-member study teams with &gt;=1 member from group_a and &gt;=1 from group_b."""
    if k &lt; 2 or k &gt; group_a + group_b:
        return 0
    return math.comb(group_a + group_b, k) - math.comb(group_a, k) - math.comb(group_b, k)


def count_valid_slot_schedules(n):
    """Count length-n binary booking schedules with no two consecutive peak slots ('11')."""
    if n == 0:
        return 1
    if n == 1:
        return 2
    prev2, prev1 = 1, 2
    for _ in range(2, n + 1):
        prev2, prev1 = prev1, prev1 + prev2
    return prev1


def master_theorem_rosen(a, b, c, d):
    """Classify f(n) = a*f(n/b) + c*n^d using Rosen 8.3 Theorem 2."""
    bd = b ** d
    if a &lt; bd:
        return 1, f"O(n^{d})" if d &gt; 0 else "O(1)"
    if a == bd:
        if d == 0:
            return 2, "O(log n)"
        if d == 1:
            return 2, "O(n log n)"
        return 2, f"O(n^{d} log n)"
    exp = math.log(a, b)
    if abs(exp - round(exp)) &lt; 1e-9:
        return 3, f"O(n^{round(exp)})"
    return 3, f"O(n^{exp:.4f})"


def fast_mul_4bit(a_num, b_num):
    """Rosen 8.3 3-product fast multiplication for 4-bit unsigned integers (m = 2)."""
    m = 2
    a1, a0 = a_num &gt;&gt; m, a_num &amp; 3
    b1, b0 = b_num &gt;&gt; m, b_num &amp; 3
    p1 = a1 * b1
    p2 = (a1 - a0) * (b0 - b1)
    p3 = a0 * b0
    return ((1 &lt;&lt; 4) + (1 &lt;&lt; 2)) * p1 + (1 &lt;&lt; 2) * p2 + ((1 &lt;&lt; 2) + 1) * p3


# === Automated Milestone 6 Tests (8+ assertions) ===
ie_res = count_booking_ids_ie(100, 399, 6, 10)
bf_either = sum(1 for x in range(100, 400) if x % 6 == 0 or x % 10 == 0)
assert ie_res["total"] == 300 and ie_res["either"] == bf_either == 70
assert ie_res["not_both"] == 290 and ie_res["neither"] == 230

pin_space = math.perm(26, 3) * math.perm(10, 2)
assert pin_space == 15600 * 90 == 1_404_000

team_ways = count_room_committees(5, 4, 4)
assert team_ways == 120

sched_6 = count_valid_slot_schedules(6)
bf_sched_6 = sum(1 for s in itertools.product("01", repeat=6) if "11" not in "".join(s))
assert sched_6 == bf_sched_6 == 21

assert master_theorem_rosen(3, 2, 5, 2) == (1, "O(n^2)")
assert master_theorem_rosen(2, 2, 1, 1) == (2, "O(n log n)")
assert master_theorem_rosen(3, 2, 4, 1) == (3, "O(n^1.5850)")

for x in range(16):
    for y in range(16):
        assert fast_mul_4bit(x, y) == x * y

print("Milestone 6 demo — FPTU Library Room Booking (hypothetical numbers)")
print("1. Booking IDs [100, 399] div by 6 or 10:", ie_res)
print(f"2. Access PIN keyspace (3 distinct letters + 2 distinct digits): {pin_space:,}")
print("3. 4-student mixed teams (5 SE + 4 AI, &gt;=1 each):", team_ways)
print("4. Valid 6-slot schedules without '11':", sched_6)
print("5. Master Theorem checks:", master_theorem_rosen(3, 2, 5, 2), "|", master_theorem_rosen(2, 2, 1, 1), "|", master_theorem_rosen(3, 2, 4, 1))
print(f"6. fast_mul_4bit verified on all 256 pairs (e.g., 13*14 = {fast_mul_4bit(13, 14)})")
print("ALL 8+ MILESTONE 6 ASSERTIONS PASSED!")</code></pre>
<div class="out">Milestone 6 demo — FPTU Library Room Booking (hypothetical numbers)
1. Booking IDs [100, 399] div by 6 or 10: {'total': 300, 'either': 70, 'not_both': 290, 'neither': 230}
2. Access PIN keyspace (3 distinct letters + 2 distinct digits): 1,404,000
3. 4-student mixed teams (5 SE + 4 AI, &gt;=1 each): 120
4. Valid 6-slot schedules without '11': 21
5. Master Theorem checks: (1, 'O(n^2)') | (2, 'O(n log n)') | (3, 'O(n^1.5850)')
6. fast_mul_4bit verified on all 256 pairs (e.g., 13*14 = 182)
ALL 8+ MILESTONE 6 ASSERTIONS PASSED!</div>

<div class="callout ok"><p><strong>🎯 Done when (Project Milestone 6):</strong></p>
<ul>
  <li><code>src/counting_recurrence.py</code> runs cleanly using Python 3 standard library only (no external packages).</li>
  <li><code>python3 tests/test_milestone6.py</code> passes ≥ 8 <code>assert</code> checks covering Inclusion–Exclusion with <code>lcm</code>, permutation keyspace, complement committee counting, recurrence schedule counting verified by brute force, all 3 Master Theorem cases, and 4-bit fast multiplication.</li>
  <li><code>README.md</code> documents how Chapter 6 connects to your registered topic and you have committed + tagged <code>milestone-6</code>.</li>
</ul></div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Inclusion–Exclusion (Paper first):</strong> How many positive integers in <code>[1, 240]</code> are divisible by <strong>4 or 6</strong>, and how many are divisible by <strong>neither</strong> 4 nor 6? <em>(Target: <code>80</code> and <code>160</code>; watch <code>lcm(4, 6) = 12</code>!)</em></li>
    <li><strong>Committee &amp; Binomial (Paper first):</strong> From 4 male and 3 female students, how many 3-person teams contain at least 1 male and at least 1 female? Also find the coefficient of <code>x<sup>3</sup>y<sup>2</sup></code> in <code>(2x − y)<sup>5</sup></code>. <em>(Target: <code>30</code> and <code>80</code>.)</em></li>
    <li><strong>2-step recurrence (Paper first):</strong> Given <code>u<sub>0</sub> = 2</code>, <code>u<sub>1</sub> = 5</code>, and <code>u<sub>n</sub> = 3·u<sub>n−1</sub> − 2·u<sub>n−2</sub></code>, compute <code>u<sub>2</sub>, u<sub>3</sub>, u<sub>4</sub>, u<sub>5</sub></code> and check against <code>3·2<sup>n</sup> − 1</code>. <em>(Target: <code>u<sub>5</sub> = 95</code>.)</em></li>
    <li><strong>Master Theorem &amp; backward D&amp;C (Paper first, then run Python):</strong> Classify <code>T(n) = 4·T(n / 2) + 5n</code> using Rosen&#39;s Master Theorem, and work backward from <code>h(16) = 158</code> for <code>h(n) = 2·h(n / 2) + n + 2</code> to find <code>h(1)</code>. Run the Python script below to confirm every single value.</li>
  </ol>
  <p><strong>Done when:</strong> All four hand calculations match the Python output 100% — <code>80 / 160</code>, <code>30 / 80</code>, <code>u<sub>5</sub> = 95</code>, <code>Case 3 O(n<sup>2</sup>)</code>, and <code>h(1) = 4</code>.</p>
</div>

<pre><code class="language-python">import math

print("=== Practice (15-20 min) Verification ===")
# Step 1: Inclusion-Exclusion on [1, 240] divisible by 4 or 6 (lcm = 12)
c4 = 240 // 4
c6 = 240 // 6
c12 = 240 // math.lcm(4, 6)
p1_or = c4 + c6 - c12
p1_neither = 240 - p1_or
assert p1_or == 80 and p1_neither == 160
print(f"Step 1: [1, 240] div by 4 or 6 = {c4} + {c6} - {c12} = {p1_or} | neither = {p1_neither}")

# Step 2: Committee of 3 from 4 male + 3 female (&gt;=1 each) + coeff of x^3*y^2 in (2x - y)^5
p2_comm = math.comb(7, 3) - math.comb(4, 3) - math.comb(3, 3)
p2_coef = math.comb(5, 2) * (2 ** 3) * ((-1) ** 2)
assert p2_comm == 30 and p2_coef == 80
print(f"Step 2: Committee (&gt;=1 each) = 35 - 4 - 1 = {p2_comm} | coeff of x^3*y^2 in (2x - y)^5 = {p2_coef}")

# Step 3: Recurrence u_0 = 2, u_1 = 5, u_n = 3*u_{n-1} - 2*u_{n-2} up to u_5
u = [2, 5]
for n in range(2, 6):
    u.append(3 * u[n - 1] - 2 * u[n - 2])
for n in range(6):
    assert u[n] == 3 * (2 ** n) - 1
print(f"Step 3: u_0..u_5 = {u} | u_5 = {u[5]} (closed form 3*2^n - 1)")

# Step 4: Master Theorem T(n) = 4*T(n/2) + 5n -&gt; Case 3 O(n^2) &amp; backward h(16) = 158
h16 = 158
h8 = (h16 - (16 + 2)) // 2
h4 = (h8 - (8 + 2)) // 2
h2 = (h4 - (4 + 2)) // 2
h1 = (h2 - (2 + 2)) // 2
assert (h8, h4, h2, h1) == (70, 30, 12, 4)
print(f"Step 4: T(n)=4T(n/2)+5n -&gt; a=4 &gt; 2^1=2 -&gt; Case 3 O(n^2) | h(16)=158 -&gt; h(8)={h8}, h(4)={h4}, h(2)={h2}, h(1)={h1}")</code></pre>
<div class="out">=== Practice (15-20 min) Verification ===
Step 1: [1, 240] div by 4 or 6 = 60 + 40 - 20 = 80 | neither = 160
Step 2: Committee (&gt;=1 each) = 35 - 4 - 1 = 30 | coeff of x^3*y^2 in (2x - y)^5 = 80
Step 3: u_0..u_5 = [2, 5, 11, 23, 47, 95] | u_5 = 95 (closed form 3*2^n - 1)
Step 4: T(n)=4T(n/2)+5n -&gt; a=4 &gt; 2^1=2 -&gt; Case 3 O(n^2) | h(16)=158 -&gt; h(8)=70, h(4)=30, h(2)=12, h(1)=4</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Product &amp; Sum Rules</span><span class="v">Multiply choices across sequential steps (<code>n<sub>1</sub>·n<sub>2</sub></code>); add choices across mutually disjoint cases (<code>n<sub>1</sub> + n<sub>2</sub></code>).</span></div>
  <div class="kv"><span class="k">Inclusion–Exclusion</span><span class="v"><code>|A ∪ B| = |A| + |B| − |A ∩ B|</code> — subtracts overlapping elements (like multiples of <code>lcm(a, b)</code>) so nothing is counted twice.</span></div>
  <div class="kv"><span class="k">Division Rule</span><span class="v">Divide a raw count by <code>d</code> whenever every true configuration is counted exactly <code>d</code> equal times (e.g., round table <code>n! / n = (n − 1)!</code>).</span></div>
  <div class="kv"><span class="k">Permutation vs Combination</span><span class="v"><code>P(n, r) = n!/(n − r)!</code> when order matters; <code>C(n, r) = n!/(r!(n − r)!)</code> when choosing an unordered subset.</span></div>
  <div class="kv"><span class="k">Binomial Theorem</span><span class="v">Expands <code>(x + y)<sup>n</sup> = Σ<sub>j=0..n</sub> C(n, j)·x<sup>n−j</sup>·y<sup>j</sup></code>; always keep minus signs inside the base when computing coefficients.</span></div>
  <div class="kv"><span class="k">Recurrence relation</span><span class="v">Equation defining <code>a<sub>n</sub></code> from earlier terms plus initial conditions; changing initial values changes the entire sequence.</span></div>
  <div class="kv"><span class="k">Divide-and-conquer recurrence</span><span class="v"><code>f(n) = a·f(n / b) + g(n)</code> modelling an algorithm that splits size <code>n</code> into <code>a</code> subproblems of size <code>n / b</code> plus combine cost <code>g(n)</code>.</span></div>
  <div class="kv"><span class="k">Master Theorem (Rosen 8.3)</span><span class="v">Classifies <code>f(n) = a·f(n / b) + c·n<sup>d</sup></code> into 3 cases by comparing <code>a</code> against <code>b<sup>d</sup></code> (not <code>b</code> alone).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Chapter 6 spans TWO Progress Tests and unifies all of CLO6: <strong>6.2–6.3</strong> (basic counting, Inclusion–Exclusion, <code>P(n,r)</code>/<code>C(n,r)</code>) belong to <strong>PT1 &amp; A1</strong>, while <strong>6.4–6.5</strong> (recurrence modelling, unrolling, divide-and-conquer, Rosen&#39;s Master Theorem) belong to <strong>PT2 &amp; A2</strong> — and all four appear on the Final Exam.</li>
  <li>Always simplify sets to remove duplicate elements before counting functions, use <code>lcm(a, b)</code> for common multiples, and distinguish <em>not divisible by both</em> from <em>divisible by neither</em>.</li>
  <li>Never use the pick-one-of-each multiplication trap on constrained committees — use complement or disjoint cases, and check small instances by brute force in Python.</li>
  <li>In recurrence problems, always lock down the exact initial conditions and index shifts (<code>n − 2</code> vs <code>n</code>); when unrolling a recurrence to a closed form, prove it by mathematical induction.</li>
  <li>In Rosen&#39;s Master Theorem, always compare <code>a</code> with <code>b<sup>d</sup></code> (remembering <code>d = 0</code> for constant <code>g(n)</code>), and never apply it to subtraction recurrences like <code>T(n − 1)</code> or non-polynomial <code>g(n)</code>.</li>
  <li><strong>Next step:</strong> Test your speed under exam timing with <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-7-quiz">Chapter 6 Quiz (Lesson 6.7)</a>, drill real timed PT/FE questions in the <a href="/exam?course=MAD101&amp;kind=PT">MAD101 Exam Room</a>, then start <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d7-2-thuat-ngu-do-thi">Chapter 7 — Graphs (Lesson 7.2)</a>.</li>
</ul>

<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-7-quiz">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Lesson 6.7 — Chapter 6 Quiz (8 PT1/PT2/FE-Style Questions)</span><span class="lc-sub">Test all four sections of Chapter 6 under a 12-minute timer right after completing this lab.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101&amp;kind=FE">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">MAD101 Exam Room — Final Exam &amp; PT Practice</span><span class="lc-sub">Practice timed MAD101 mock tests with authentic FPTU counting, recurrence, and divide-and-conquer questions.</span></span>
</a>
<a class="link-card" href="/academy/courses/statistics-and-probability">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Academy MAS291 — Probability &amp; Statistics</span><span class="lc-sub">See how every Product Rule, permutation, and combination from Chapter 6 becomes the foundation of discrete probability.</span></span>
</a>
<a class="link-card" href="/courses/dsa-interview/learn?lessonSlug=dsa-0-1-big-o">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">DSA Interview · 0.1 — Practical Big-O Reasoning</span><span class="lc-sub">Apply Master Theorem complexity analysis and recurrence thinking directly in real coding interviews.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/itertools.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Python 3 Official itertools Documentation</span><span class="lc-sub">Official reference for product, permutations, and combinations — the fastest way to brute-force verify any counting formula.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Free lecture notes and problem sets covering counting, combinatorics, recurrences, and divide-and-conquer analysis.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAD101 · Chương 6 · Lab 6.6 · Rosen 6.1, 6.3–6.4, 8.1, 8.3 · FLM 5.1 (Buổi 15–16) &amp; FLM 7.1, 7.3 (Buổi 35–36)</span>
<h2>Bài tập Chương 6 &amp; Mốc dự án 6: Từ quy tắc đếm, tổ hợp tới hệ thức truy hồi và Định lý thợ</h2>
<p class="lead">Nhìn công thức đếm trên slide có vẻ ngắn gọn — cho tới khi tờ bài tập Assignment hay đề thi giới hạn giờ Progress Test 1, Progress Test 2 hoặc Final Exam yêu cầu bạn tinh mắt lọc phần tử trùng ẩn trong tập hợp trước khi đếm hàm đơn ánh (one-to-one function), phân biệt <em>không chia hết cho cả hai</em> (not divisible by both) với <em>không chia hết cho số nào</em> (divisible by neither) trên đoạn <code>[200, 699]</code> mà không quên <code>lcm(6, 9) = 18</code>, né cái bẫy đếm trùng kinh điển khi chọn uỷ ban (<code>420</code> so với đáp số thật <code>120</code>), tính truy hồi lệch chỉ số <code>a<sub>n</sub> = 2·a<sub>n−1</sub> + a<sub>n−2</sub> + 2<sup>n−2</sup></code>, phân loại bốn thuật toán chia để trị bằng Định lý thợ (Master Theorem) đúng phát biểu của Rosen, hay lùi ngược từ <code>f(16) = 145</code> để tìm ra <code>f(1) = 5</code>. Bài Lab này tổng hợp trọn bộ bốn bài dạy sâu của Chương 6 — <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">6.2 Nguyên lý đếm cơ bản</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-3-hoan-vi-to-hop">6.3 Hoán vị &amp; Tổ hợp</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-4-he-thuc-truy-hoi">6.4 Hệ thức truy hồi</a> và <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-5-chia-de-tri">6.5 Chia để trị &amp; Định lý thợ</a> (kèm video tổng quan <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-6-1-dem-to-hop">6.1</a>; <strong>CLO6</strong>) — qua 7 bài tập chuẩn đề thi, gợi ý 3 bậc, bảng tiêu chí chấm thang 10 chuẩn quy chế FLM, lời giải từng bước có Python kiểm thật và <strong>Mốc dự án 6</strong> cho kho mã nguồn xuyên suốt <code>discrete-toolkit</code>.</p>

<div class="callout warn"><p><strong>Nhắc lịch học &amp; lịch thi (FLM sylID 13144):</strong> Chương 6 trải dài qua HAI kỳ Progress Test! <strong>Bài 6.2 &amp; 6.3</strong> (FLM 5.1, Buổi 15–16) thuộc <strong>Assignment A1 &amp; Progress Test 1 (Buổi 18)</strong>, còn <strong>Bài 6.4 &amp; 6.5</strong> (FLM 7.1 &amp; 7.3, Buổi 35–36) thuộc <strong>Assignment A2 &amp; Progress Test 2 (Buổi 38)</strong>. Cả bốn phần đều xuất hiện trong <strong>Final Exam (CLO6)</strong>. Hãy dùng Bài 1–2 để ôn trước PT1, Bài 3–5 để ôn trước PT2, và Bài 6–7 + Mốc dự án 6 để khoá trọn toàn bộ Chương 6 trước kỳ thi cuối kỳ.</p></div>

<p><strong>Cách học Lab để hiểu thật chứ không chép vẹt:</strong> Hãy tự giải Bài 1–7 ra giấy <em>trước</em> khi kéo xuống xem lời giải tham khảo, rồi chạy đoạn mã Python khởi đầu để kiểm số trung gian. Chỉ mở gợi ý 3 bậc từng tầng một khi thực sự bí. Xong phần bài tập, áp ngay kiến thức vào Mốc dự án 6 cho đúng đề tài bạn đã đăng ký ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d0-5-bat-dau-tai-day">Bài 0.5</a>, làm <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-7-quiz">Kiểm tra Chương 6 (Bài 6.7)</a>, rồi bước sang <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d7-2-thuat-ngu-do-thi">Chương 7 — Đồ thị (Bài 7.2)</a>.</p>

<h3>1. Bản đồ Chương 6 &amp; Cách chọn công cụ (trước khi đặt bút)</h3>
<p>Mọi bài đếm, tổ hợp, truy hồi và chia để trị trong MAD101 đều rơi gọn vào bốn hộp công cụ liên kết chặt với nhau. Các bài tổng hợp trong Assignment và Final Exam thực chất chỉ là ghép 2 hoặc 3 hộp lại — chẳng hạn đếm chuỗi bit hợp lệ bằng cả truy hồi lẫn tổng tổ hợp, hoặc bung hệ thức chia để trị rồi kiểm lại bậc tăng bằng Định lý thợ của Rosen:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">6.2 · Nguyên lý đếm cơ bản — Basic Counting (Rosen 6.1 · FLM 5.1 · PT1)</div><div class="lz-nsub">Bốn trụ cột + sơ đồ cây: <strong>Quy tắc nhân</strong> (các bước nối tiếp <code>n<sub>1</sub>·n<sub>2</sub>·…·n<sub>k</sub></code>; số hàm <code>|B|<sup>|A|</sup></code>; đơn ánh <code>P(|B|, |A|)</code>), <strong>Quy tắc cộng</strong> (các trường hợp rời nhau), <strong>Quy tắc trừ / Bao hàm–loại trừ</strong> (<code>|A ∪ B| = |A| + |B| − |A ∩ B|</code>, phần bù <code>|Ā| = |U| − |A|</code>, số phần tử đoạn đóng <code>R − L + 1</code>, bội chung dùng <code>lcm(a, b)</code> = bội chung nhỏ nhất, <code>⌊x⌋</code> đọc là hàm sàn — làm tròn xuống số nguyên gần nhất), <strong>Quy tắc chia</strong> (bàn tròn <code>(n − 1)!</code>) và đếm vòng lặp lồng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">6.3 · Hoán vị, Tổ hợp &amp; Nhị thức Newton (Rosen 6.3–6.4 · Công cụ bổ trợ)</div><div class="lz-nsub">Hỏi ngay <strong>thứ tự có quan trọng không?</strong> Có thứ tự dùng chỉnh hợp / hoán vị chập <code>r</code> (<code>P(n, r) = n! / (n − r)!</code>); không quan tâm thứ tự dùng tổ hợp (<code>C(n, r) = n! / (r!(n − r)!)</code>, đối xứng <code>C(n, r) = C(n, n − r)</code>). Nắm chắc chuỗi bit/chữ số có đúng <code>k</code> ký tự (<code>C(n, k)·(b − 1)<sup>n−k</sup></code>), chọn uỷ ban có ràng buộc bằng phần bù hoặc chia trường hợp rời nhau (tuyệt đối không dùng mẹo nhặt mỗi nhóm 1 người!), và hệ số Nhị thức Newton <code>C(n, j)·x<sup>n−j</sup>·y<sup>j</sup></code> (<code>Σ</code> đọc là xích-ma, nghĩa là cộng dồn hết các số hạng).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">6.4 · Hệ thức truy hồi &amp; Mô hình hoá (Rosen 8.1 / bản 6 mục 7.1 · FLM 7.1 · PT2)</div><div class="lz-nsub">Mô hình hoá bằng cách xét ký tự/bước cuối cùng + khoá chặt điều kiện đầu: lãi kép <code>P<sub>n</sub> = (1 + r)P<sub>n−1</sub></code>, Tháp Hà Nội <code>H<sub>n</sub> = 2H<sub>n−1</sub> + 1</code> (<code>2<sup>n</sup> − 1</code>), chuỗi bit không có <code>00</code> hoặc <code>11</code> (<code>a<sub>n</sub> = a<sub>n−1</sub> + a<sub>n−2</sub></code>, <code>a<sub>1</sub> = 2, a<sub>2</sub> = 3</code>), thỏ sinh <code>k</code> cặp con (<code>r<sub>n</sub> = r<sub>n−1</sub> + k·r<sub>n−2</sub></code>) và leo cầu thang. Lặp ngược dùng tổng cấp số nhân để đoán công thức đóng rồi chứng minh chặt bằng quy nạp (<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-2-quy-nap">Bài 5.2</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">6.5 · Chia để trị &amp; Định lý thợ (Rosen 8.3 / bản 6 mục 7.3 · FLM 7.3 · PT2)</div><div class="lz-nsub">Phân tích dạng <code>f(n) = a·f(n / b) + g(n)</code>: Tìm nhị phân (<code>f(n/2) + 2</code>, <code>O(log n)</code>), Merge Sort (<code>2M(n/2) + n</code>, <code>O(n log n)</code>) và Nhân số nguyên nhanh (<code>3f(n/2) + cn</code>, <code>O(n<sup>log<sub>2</sub> 3</sup>)</code> — <code>log<sub>b</sub> a</code> đọc là lô-ga-rít cơ số <code>b</code> của <code>a</code>). Áp dụng <strong>Định lý thợ của Rosen</strong> bằng cách so sánh <code>a</code> với <code>b<sup>d</sup></code> (không bao giờ so với mình <code>b</code>!), lặp tay trên <code>n = b<sup>k</sup></code>, và giải lùi ngược kiểu đề FE (tìm <code>f(1)</code> từ <code>f(16)</code>).</div></div></div>
</div>

<div class="formula"><span class="lbl">Bảng tra nhanh công thức Chương 6 (Rosen 6.1, 6.3–6.4, 8.1, 8.3)</span><strong>Hàm &amp; Bao hàm–loại trừ (6.1):</strong> &nbsp; Số hàm A → B: |B|<sup>|A|</sup> &nbsp;·&nbsp; Đơn ánh: P(|B|, |A|) (bằng 0 nếu |A| &gt; |B|) &nbsp;·&nbsp; |A ∪ B| = |A| + |B| − |A ∩ B| &nbsp;·&nbsp; Bội trong [L, R]: ⌊R/d⌋ − ⌊(L − 1)/d⌋<br><strong>Hoán vị, Tổ hợp &amp; Nhị thức (6.3–6.4):</strong> &nbsp; P(n, r) = n! / (n − r)! &nbsp;·&nbsp; C(n, r) = n! / (r!(n − r)!) = C(n, n − r) &nbsp;·&nbsp; (x + y)<sup>n</sup> = Σ<sub>j=0..n</sub> C(n, j)·x<sup>n−j</sup>·y<sup>j</sup><br><strong>Truy hồi kinh điển (8.1):</strong> &nbsp; Tháp Hà Nội H<sub>n</sub> = 2H<sub>n−1</sub> + 1 = 2<sup>n</sup> − 1 &nbsp;·&nbsp; Không 00 (hoặc 11): a<sub>n</sub> = a<sub>n−1</sub> + a<sub>n−2</sub> (a<sub>1</sub>=2, a<sub>2</sub>=3) &nbsp;·&nbsp; Cầu thang: s<sub>1</sub>=1, s<sub>2</sub>=2 &nbsp;·&nbsp; Thỏ (k cặp): r<sub>n</sub> = r<sub>n−1</sub> + k·r<sub>n−2</sub> (r<sub>1</sub>=r<sub>2</sub>=1)<br><strong>Định lý 1 Rosen (8.3, chi phí gộp hằng số g(n) = c):</strong> &nbsp; f(n) = a·f(n/b) + c ⇒ O(log n) nếu a = 1; &nbsp; C<sub>1</sub>·n<sup>log<sub>b</sub> a</sup> + C<sub>2</sub> (O(n<sup>log<sub>b</sub> a</sup>)) nếu a &gt; 1, với C<sub>1</sub> = f(1) + c/(a − 1), C<sub>2</sub> = −c/(a − 1)<br><strong>Định lý thợ Rosen (8.3 Định lý 2, f(n) = a·f(n/b) + c·n<sup>d</sup>, a ≥ 1, b &gt; 1, c &gt; 0, d ≥ 0):</strong><br>Trường hợp 1 (a &lt; b<sup>d</sup>): O(n<sup>d</sup>) &nbsp;&nbsp;|&nbsp;&nbsp; Trường hợp 2 (a = b<sup>d</sup>): O(n<sup>d</sup>·log n) &nbsp;&nbsp;|&nbsp;&nbsp; Trường hợp 3 (a &gt; b<sup>d</sup>): O(n<sup>log<sub>b</sub> a</sup>)<br><strong>Nhân số nguyên nhanh (8.3, tách m bit):</strong> &nbsp; ab = (2<sup>2m</sup> + 2<sup>m</sup>)A<sub>1</sub>B<sub>1</sub> + 2<sup>m</sup>(A<sub>1</sub> − A<sub>0</sub>)(B<sub>0</sub> − B<sub>1</sub>) + (2<sup>m</sup> + 1)A<sub>0</sub>B<sub>0</sub></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bốn kiểu sai mất điểm nhanh nhất trong đề thi Chương 6.</strong> (1) <em>Phần tử trùng ẩn trong tập &amp; nhầm bội chung:</em> đếm <code>|B| = 4</code> khi <code>B = {u, {v, v}, u, w}</code> thực ra chỉ có 3 phần tử phân biệt (tập hợp bỏ phần tử lặp!), hoặc lấy <code>6·9 = 54</code> thay vì <code>lcm(6, 9) = 18</code>, hoặc nhầm <em>not divisible by both</em> (không chia hết cho CẢ HAI: <code>|U| − |A ∩ B|</code>) với <em>divisible by neither</em> (không chia hết cho SỐ NÀO: <code>|U| − |A ∪ B|</code>). (2) <em>Bẫy đếm trùng khi chọn uỷ ban:</em> chọn 1 backend + 1 frontend + 2 người còn lại kiểu <code>C(5,1)·C(4,1)·C(7,2) = 420</code> đếm lặp cùng một uỷ ban nhiều lần (đáp số đúng chỉ là <code>120</code>!); luôn dùng phần bù hoặc chia các trường hợp rời nhau! (3) <em>Nhầm điều kiện đầu &amp; lệch số mũ truy hồi:</em> ba dãy kinh điển dùng chung <code>x<sub>n</sub> = x<sub>n−1</sub> + x<sub>n−2</sub></code> nhưng tại <code>n = 6</code> ra ba số khác hẳn nhau (Fibonacci <code>8</code>, cầu thang <code>13</code>, chuỗi bit không <code>00</code> ra <code>21</code>), và với <code>a<sub>n</sub> = 2a<sub>n−1</sub> + a<sub>n−2</sub> + 2<sup>n−2</sup></code> chỉ cần thay nhầm <code>2<sup>n</sup></code> thay vì <code>2<sup>n−2</sup></code> là sai dây chuyền toàn bộ. (4) <em>Dùng sai Định lý thợ:</em> so <code>a</code> với <code>b</code> thay vì <code>b<sup>d</sup></code>, quên <code>d = 0</code> khi <code>g(n) = 6 = 6·n<sup>0</sup></code>, viết ngược <code>log<sub>b</sub> a</code> thành <code>log<sub>a</sub> b</code>, hoặc ép áp Định lý thợ cho <code>T(n) = 2T(n − 1) + 1</code> (bài toán trừ dần kích thước, KHÔNG phải chia để trị!).</p></div>

<h3>2. Bộ 7 bài tập Chương 6 (kiểu Assignment A1/A2 &amp; đề thi PT1/PT2/FE)</h3>
<p>Trước khi làm tay trên giấy, hãy chép và chạy tệp Python khởi đầu bên dưới (<code>01-khoi-dau-lab6.py</code>) để có sẵn bộ hàm kiểm nhanh cho cả bốn phần của Chương 6. Chạy bằng lệnh <code>python3 01-khoi-dau-lab6.py</code> (Mac/Linux) hoặc <code>py 01-khoi-dau-lab6.py</code> (Windows).</p>

<pre><code class="language-python">import math


def count_divisible_range(low, high, d):
    """Đếm số nguyên trong đoạn [low, high] chia hết cho số dương d."""
    return (high // d) - ((low - 1) // d)


def count_divisible_or(low, high, a, b):
    """Bao hàm–loại trừ: đếm số nguyên trong [low, high] chia hết cho a hoặc b."""
    common = math.lcm(a, b)
    ca = count_divisible_range(low, high, a)
    cb = count_divisible_range(low, high, b)
    cab = count_divisible_range(low, high, common)
    return ca + cb - cab, ca, cb, cab, common


def perm_comb_summary(n, r):
    """Trả về P(n, r) và C(n, r) đúng theo định nghĩa Rosen 6.3."""
    return math.perm(n, r), math.comb(n, r)


def eval_recurrence_2step(a0, a1, step_fn, target):
    """Tính dãy a_n = step_fn(a_{n-1}, a_{n-2}, n) từ n = 2 tới target."""
    vals = [a0, a1]
    for n in range(2, target + 1):
        vals.append(step_fn(vals[n - 1], vals[n - 2], n))
    return vals


def eval_dnc_pow(a, b, g_fn, f1, k):
    """Tính f(b^k) cho f(n) = a * f(n / b) + g_fn(n) từ giá trị đầu f(1) = f1."""
    val = f1
    n = 1
    for _ in range(k):
        n *= b
        val = a * val + g_fn(n)
    return n, val


def master_theorem_rosen(a, b, c, d):
    """Phân loại f(n) = a*f(n/b) + c*n^d theo Định lý thợ Rosen 8.3 (Định lý 2)."""
    bd = b ** d
    if a &lt; bd:
        return "Case 1 (a &lt; b^d)", f"O(n^{d})" if d &gt; 0 else "O(1)"
    if a == bd:
        if d == 0:
            return "Case 2 (a = b^d)", "O(log n)"
        if d == 1:
            return "Case 2 (a = b^d)", "O(n log n)"
        return "Case 2 (a = b^d)", f"O(n^{d} log n)"
    exp = math.log(a, b)
    if abs(exp - round(exp)) &lt; 1e-9:
        return "Case 3 (a &gt; b^d)", f"O(n^{round(exp)})"
    return "Case 3 (a &gt; b^d)", f"O(n^(log_{b} {a})) ~= O(n^{exp:.4f})"


# Tự kiểm nhanh đủ bốn phần của Chương 6
total_or, c4, c6, c12, lcm_4_6 = count_divisible_or(1, 120, 4, 6)
assert (total_or, c4, c6, c12, lcm_4_6) == (40, 30, 20, 10, 12)
assert perm_comb_summary(6, 3) == (120, 20)
no_00 = eval_recurrence_2step(1, 2, lambda x, y, n: x + y, 6)
assert no_00 == [1, 2, 3, 5, 8, 13, 21]
n_ms, val_ms = eval_dnc_pow(2, 2, lambda n: n, 0, 4)
assert (n_ms, val_ms) == (16, 64)
case_ms, bound_ms = master_theorem_rosen(2, 2, 1, 1)
assert case_ms == "Case 2 (a = b^d)" and bound_ms == "O(n log n)"

print("Starter check passed!")
print(f"Divisible by 4 or 6 in [1, 120]: {total_or} (lcm = {lcm_4_6})")
print("P(6, 3), C(6, 3) =", perm_comb_summary(6, 3))
print("Bit strings without 00 (n=0..6):", no_00)
print("Merge Sort M(16) =", val_ms, "| Master:", case_ms, "-&gt;", bound_ms)</code></pre>
<div class="out">Starter check passed!
Divisible by 4 or 6 in [1, 120]: 40 (lcm = 12)
P(6, 3), C(6, 3) = (120, 20)
Bit strings without 00 (n=0..6): [1, 2, 3, 5, 8, 13, 21]
Merge Sort M(16) = 64 | Master: Case 2 (a = b^d) -&gt; O(n log n)</div>

<h4>Bài 1 — Nguyên lý đếm cơ bản: Hàm, Bao hàm–loại trừ, Quy tắc chia &amp; Vòng lặp lồng (Cơ bản · Bài 6.2 · Rosen 6.1 · FLM 5.1 · PT1)</h4>
<ol>
  <li><strong>(a)</strong> Cho hai tập hợp <code>A = {∅, {∅}, {p, q}, p}</code> và <code>B = {u, {v, v}, u, w}</code> (với <code>p, q, u, v, w</code> là các ký hiệu phân biệt): trước tiên rút gọn cả hai tập để tìm đúng lực lượng <code>|A|</code> và <code>|B|</code>. Sau đó tính: (i) tổng số hàm từ <code>B</code> vào <code>A</code>, (ii) số <strong>hàm đơn ánh</strong> (one-to-one functions) từ <code>B</code> vào <code>A</code>, và (iii) số <strong>hàm đơn ánh</strong> từ <code>A</code> vào <code>B</code>.</li>
  <li><strong>(b)</strong> Xét tất cả các số nguyên dương thuộc đoạn đóng <strong><code>[200, 699]</code></strong> (bao gồm cả hai đầu mút — tiếng Anh hay ghi <em>inclusive</em>). Có bao nhiêu số trong đoạn này: (i) chia hết cho <strong>6 hoặc 9</strong> (divisible by 6 or 9), (ii) <strong>KHÔNG chia hết cho cả hai</strong> số 6 và 9 (NOT divisible by both 6 and 9), và (iii) <strong>không chia hết cho số nào</strong> trong 6 và 9 (divisible by neither 6 nor 9)?</li>
  <li><strong>(c)</strong> Có bao nhiêu cách xếp <strong>6 sinh viên</strong> phân biệt ngồi quanh một bàn tròn không đánh số ghế (hai cách xoay tròn coi là giống nhau)? Tiếp theo, đếm chính xác số lần câu lệnh <code>s := s + 1</code> chạy trong đoạn mã giả sau:
    <pre><code class="language-text">s := 0
for i := 1 to 10 do
    for j := i + 1 to 10 do
        s := s + 1</code></pre>
  </li>
</ol>

<h4>Bài 2 — Hoán vị, Tổ hợp, Uỷ ban có ràng buộc &amp; Nhị thức Newton (Trung bình · Bài 6.3 · Rosen 6.3–6.4 · Bổ trợ PT1/FE)</h4>
<ol>
  <li><strong>(a)</strong> Có bao nhiêu <strong>chuỗi 5 chữ số thập phân</strong> (strings of 5 decimal digits — được phép bắt đầu bằng chữ số <code>0</code>) chứa <strong>đúng ba chữ số 7</strong> (exact three 7s)? Bây giờ đổi một cụm từ: có bao nhiêu <strong>số nguyên dương 5 chữ số</strong> (<code>10000..99999</code>, cấm chữ số <code>0</code> đứng đầu) chứa <strong>đúng ba chữ số 7</strong>? Giải thích vì sao hai đáp số chênh nhau đúng <code>36</code>.</li>
  <li><strong>(b)</strong> Một nhóm phần mềm có <strong>5 kỹ sư backend</strong> (trong đó có An) và <strong>4 kỹ sư frontend</strong> (trong đó có Bình).
    <ul>
      <li>Có bao nhiêu ban review code gồm 4 người có <strong>ít nhất 1 backend VÀ ít nhất 1 frontend</strong> (at least 1 backend and at least 1 frontend)? Tính bằng phần bù VÀ kiểm lại bằng chia trường hợp rời nhau. Sau đó tính thử công thức bẫy <code>C(5, 1)·C(4, 1)·C(7, 2)</code> và chỉ ra nó đếm dư bao nhiêu uỷ ban.</li>
      <li>Bỏ điều kiện backend/frontend, trong toàn bộ 9 kỹ sư có bao nhiêu ban 4 người mà An và Bình <strong>KHÔNG</strong> cùng nằm trong ban?</li>
    </ul>
  </li>
  <li><strong>(c)</strong> Dùng Nhị thức Newton (Rosen 6.4), tìm chính xác hệ số của <code>x<sup>4</sup>y<sup>2</sup></code> và <code>x<sup>2</sup>y<sup>4</sup></code> trong khai triển <code>(3x − 2y)<sup>6</sup></code>. Kiểm luôn dấu của hệ số <code>x<sup>3</sup>y<sup>3</sup></code>.</li>
</ol>

<h4>Bài 3 — Hệ thức truy hồi &amp; Mô hình hoá kinh điển (Trung bình · Bài 6.4 · Rosen 8.1 / bản 6 mục 7.1 · FLM 7.1 · PT2)</h4>
<ol>
  <li><strong>(a)</strong> Cho dãy thoả <code>a<sub>0</sub> = 1</code>, <code>a<sub>1</sub> = 2</code> và <code>a<sub>n</sub> = 2·a<sub>n−1</sub> + a<sub>n−2</sub> + 2<sup>n−2</sup></code> với mọi <code>n ≥ 2</code>. Tính tay thật cẩn thận <code>a<sub>2</sub>, a<sub>3</sub>, a<sub>4</sub>, a<sub>5</sub></code> (chú ý số mũ lệch <code>n − 2</code>!).</li>
  <li><strong>(b)</strong> Lập hệ thức truy hồi và giải hai bài đếm chuỗi kinh điển:
    <ul>
      <li><strong>(i)</strong> Đếm số <strong>chuỗi bit độ dài 7</strong> <strong>không chứa hai số 1 liền nhau</strong> (no two consecutive 1s), rồi suy ra có bao nhiêu chuỗi bit độ dài 7 <strong>CÓ</strong> chứa <code>11</code>.</li>
      <li><strong>(ii)</strong> Đếm số <strong>chuỗi tam phân độ dài 5</strong> trên bảng chữ cái <code>{0, 1, 2}</code> <strong>không chứa hai số 0 liền nhau</strong> (<code>00</code>), nêu rõ truy hồi <code>t<sub>n</sub> = 2·t<sub>n−1</sub> + 2·t<sub>n−2</sub></code> và điều kiện đầu <code>t<sub>1</sub>, t<sub>2</sub></code>.</li>
    </ul>
  </li>
  <li><strong>(c)</strong> Một cặp thỏ con (1 đực, 1 cái) được thả lên đảo. Thỏ chưa sinh sản cho tới khi đủ 2 tháng tuổi; từ 2 tháng tuổi trở đi, mỗi tháng mỗi cặp sinh thêm <strong>4 cặp thỏ con mới</strong> (không có thỏ chết). Viết hệ thức truy hồi + điều kiện đầu, rồi tính số cặp thỏ sau 6 tháng (<code>r<sub>6</sub></code>) và sau 7 tháng (<code>r<sub>7</sub></code>).</li>
</ol>

<h4>Bài 4 — Lặp ngược đoán công thức đóng, Chứng minh quy nạp &amp; Tiết kiệm lãi kép (Trung bình–Khó · Bài 6.4 + 5.2 · Rosen 8.1 + 5.1 · PT2)</h4>
<ol>
  <li><strong>(a)</strong> Xét truy hồi bậc một <code>b<sub>0</sub> = 3</code> và <code>b<sub>n</sub> = 2·b<sub>n−1</sub> + 5</code> với mọi <code>n ≥ 1</code>. Bung ngược từng bước về <code>b<sub>0</sub></code> kết hợp công thức tổng cấp số nhân <code>1 + 2 + … + 2<sup>n−1</sup> = 2<sup>n</sup> − 1</code> để tìm công thức đóng <code>b<sub>n</sub> = 8·2<sup>n</sup> − 5</code>. Sau đó <strong>chứng minh chặt công thức đóng bằng quy nạp toán học</strong> và tính <code>b<sub>5</sub>, b<sub>10</sub></code>.</li>
  <li><strong>(b)</strong> Một sinh viên FPTU gửi tiết kiệm ban đầu <strong><code>P<sub>0</sub> = 20,000,000</code> VND</strong> với lãi suất <strong>5%</strong>/năm (ghép lãi mỗi năm một lần), đồng thời cuối mỗi năm nộp thêm đúng <strong><code>4,000,000</code> VND</strong> (<code>P<sub>n</sub> = 1.05·P<sub>n−1</sub> + 4,000,000</code>). Tính lần lượt <code>P<sub>1</sub>, P<sub>2</sub>, P<sub>3</sub>, P<sub>4</sub></code> (làm tròn 2 chữ số thập phân) và kiểm lại <code>P<sub>4</sub></code> bằng công thức đóng <code>P<sub>n</sub> = P<sub>0</sub>·(1.05)<sup>n</sup> + 4,000,000·((1.05<sup>n</sup> − 1) / 0.05)</code>.</li>
</ol>

<h4>Bài 5 — Chia để trị, Định lý thợ, Tính lùi ngược &amp; Nhân số nguyên nhanh (Khó · Bài 6.5 · Rosen 8.3 / bản 6 mục 7.3 · FLM 7.3 · PT2/FE)</h4>
<ol>
  <li><strong>(a)</strong> Dùng <strong>Định lý thợ của Rosen</strong> (Định lý 2, Rosen 8.3), chỉ rõ <code>(a, b, c, d)</code>, so sánh <code>a</code> với <code>b<sup>d</sup></code>, nêu đúng trường hợp và ước lượng Big-O chặt nhất cho từng truy hồi:
    <ul>
      <li><strong>(i)</strong> <code>f(n) = 3·f(n / 2) + 5·n<sup>2</sup></code></li>
      <li><strong>(ii)</strong> <code>f(n) = 9·f(n / 3) + 4·n<sup>2</sup></code></li>
      <li><strong>(iii)</strong> <code>f(n) = 8·f(n / 2) + 7·n<sup>2</sup></code></li>
      <li><strong>(iv)</strong> <code>f(n) = 5·f(n / 4) + 6</code> <em>(cẩn thận giá trị <code>d</code> khi <code>g(n)</code> là hằng số!)</em></li>
    </ul>
  </li>
  <li><strong>(b)</strong> Giải hai bài tính lùi ngược chuẩn dạng đề Final Exam:
    <ul>
      <li><strong>(i)</strong> Giả sử <code>f(n) = 3·f(n / 2) − 2n</code> và <code>f(16) = 145</code>. Tính lùi ngược từng bước để tìm <code>f(8), f(4), f(2), f(1)</code> rồi kiểm xuôi lại.</li>
      <li><strong>(ii)</strong> Giả sử <code>g(n) = 10 − (n<sup>2</sup> / 4)·g(n / 2)</code> và <code>g(8) = −22</code>. Tìm <code>g(4)</code>.</li>
    </ul>
  </li>
  <li><strong>(c)</strong> Nhân <code>11 × 14</code> bằng <strong>công thức nhân số nguyên nhanh 3 phép nhân của Rosen 8.3</strong> cho số 4 bit (<code>m = 2</code>): tách <code>11 = (1011)<sub>2</sub></code> thành <code>(A<sub>1</sub>, A<sub>0</sub>)</code> và <code>14 = (1110)<sub>2</sub></code> thành <code>(B<sub>1</sub>, B<sub>0</sub>)</code>, tính <code>P<sub>1</sub> = A<sub>1</sub>B<sub>1</sub></code>, <code>P<sub>2</sub> = (A<sub>1</sub> − A<sub>0</sub>)(B<sub>0</sub> − B<sub>1</sub>)</code>, <code>P<sub>3</sub> = A<sub>0</sub>B<sub>0</sub></code>, rồi ghép vào <code>(2<sup>4</sup> + 2<sup>2</sup>)P<sub>1</sub> + 2<sup>2</sup>P<sub>2</sub> + (2<sup>2</sup> + 1)P<sub>3</sub></code>.</li>
</ol>

<h4>Bài 6 — Bài đọc đề tiếng Anh nguyên bản: Voucher, Bộ sinh đề Quiz, Khung Retry &amp; Mở rộng Báo cáo (Tổng hợp · Bài 6.2 + 6.3 + 6.4 + 6.5 · Tình huống giả định <code>cuongthai.com</code>)</h4>
<p><em>Hãy đọc nguyên văn đề tiếng Anh bên dưới — câu chữ và từ khoá báo hiệu dạng bài (<code>with repetition allowed</code>, <code>OR</code>, <code>at least</code>, <code>unordered set</code>, <code>consecutive</code>) mô phỏng sát đề PT1/PT2/FE thật của FPTU (mọi con số về <code>cuongthai.com</code> đều là số giả định):</em></p>
<blockquote>
  <p><strong>Problem Statement:</strong> The engineering team at <code>cuongthai.com</code> (hypothetical numbers) is auditing four subsystems across the platform: promo vouchers, quiz assembly, webhook retry logs, and batch report aggregation.</p>
  <p><strong>(a)</strong> Promo voucher codes consist of <strong>6 characters</strong> chosen with repetition allowed from the 9-character alphabet <code>{A, B, C, D, E, 0, 1, 2, 3}</code> (5 letters and 4 digits). (i) How many voucher codes <strong>start with a letter OR end with two digits</strong>? (ii) How many voucher codes contain <strong>at least one digit</strong>?</p>
  <p><strong>(b)</strong> A Chapter 6 question pool contains <strong>5 easy questions</strong> and <strong>3 hard questions</strong>. The quiz generator selects an unordered set of <strong>4 questions</strong> containing <strong>at least 2 easy questions AND at least 1 hard question</strong>. How many distinct 4-question quizzes can be produced?</p>
  <p><strong>(c)</strong> A webhook worker logs a length-<code>n</code> binary sequence of delivery states (<code>0</code> = success, <code>1</code> = retry). A circuit breaker rejects any sequence containing <strong>three consecutive retries (<code>111</code>)</strong>. Formulate a recurrence relation and initial conditions <code>q<sub>1</sub>, q<sub>2</sub>, q<sub>3</sub></code> for the number of valid sequences of length <code>n</code>, and compute <code>q<sub>6</sub></code>.</p>
  <p><strong>(d)</strong> The current analytics batch job splits <code>n</code> log rows into <code>4</code> sub-batches of size <code>n / 2</code> and merges them in <code>6n<sup>2</sup></code> operations, obeying <code>T<sub>old</sub>(n) = 4·T<sub>old</sub>(n / 2) + 6n<sup>2</sup></code>. A refactored job splits into <code>3</code> sub-batches of size <code>n / 2</code> with a linear <code>6n</code> merge: <code>T<sub>new</sub>(n) = 3·T<sub>new</sub>(n / 2) + 6n</code>. Use Rosen&#39;s Master Theorem to classify both complexities and quantify the speedup at <code>n = 1024</code> (with <code>T(1) = 1</code>).</p>
</blockquote>

<h4>Bài 7 — Tổng hợp nâng cao: Song đối Đếm ↔ Truy hồi, Bung Định lý 1 &amp; Ranh giới Định lý thợ (Khó · Bài 6.2–6.5)</h4>
<ol>
  <li><strong>(a)</strong> Đếm số chuỗi bit độ dài <code>n</code> <strong>không có hai số 0 liền nhau</strong> bằng HAI cách hoàn toàn độc lập cho <code>n = 6</code> và <code>n = 8</code>:
    <ul>
      <li><em>Cách 1 (Bài 6.4):</em> Bước theo truy hồi <code>a<sub>n</sub> = a<sub>n−1</sub> + a<sub>n−2</sub></code> với <code>a<sub>1</sub> = 2, a<sub>2</sub> = 3</code>.</li>
      <li><em>Cách 2 (Bài 6.3 — chèn khe):</em> Chia nhóm theo đúng số lượng <code>k</code> chữ số <code>0</code> (<code>0 ≤ k ≤ ⌊(n + 1)/2⌋</code>). Xếp <code>n − k</code> chữ số <code>1</code> trước tạo ra <code>n − k + 1</code> khe mà mỗi khe chứa tối đa một số <code>0</code>, cho tổng <code>Σ<sub>k=0..⌊(n+1)/2⌋</sub> C(n − k + 1, k)</code>. Kiểm chứng từng số hạng và tổng khớp nhau tuyệt đối!</li>
    </ul>
  </li>
  <li><strong>(b)</strong> Xét truy hồi chia để trị <code>f(n) = 4·f(n / 2) + 3</code> với <code>f(1) = 2</code> trên luỹ thừa của 2 (<code>n = 2<sup>k</sup></code>). Bung từng bước để suy công thức đóng chính xác <code>f(n) = C<sub>1</sub>·n<sup>2</sup> + C<sub>2</sub></code> (đối chiếu Rosen 8.3 Định lý 1: <code>C<sub>1</sub> = f(1) + c/(a − 1)</code>, <code>C<sub>2</sub> = −c/(a − 1)</code>), tính <code>f(16), f(64)</code>, và kiểm độ khớp với Định lý thợ Trường hợp 3.</li>
  <li><strong>(c)</strong> Với từng truy hồi trong ba truy hồi sau, giải thích ngắn gọn <strong>VÌ SAO Định lý thợ của Rosen (Định lý 2, Rosen 8.3) KHÔNG áp dụng trực tiếp được</strong>, và nêu bậc tăng thật của <code>(i)</code>:
    <ul>
      <li><strong>(i)</strong> <code>T(n) = 2·T(n − 1) + 1</code> (<code>T(1) = 1</code>)</li>
      <li><strong>(ii)</strong> <code>T(n) = 2·T(n / 2) + n·log<sub>2</sub> n</code></li>
      <li><strong>(iii)</strong> <code>T(n) = 2·T(n / 2) + 2<sup>n</sup></code></li>
    </ul>
  </li>
</ol>

<h3>3. Gợi ý theo 3 bậc (chỉ xem khi thật sự kẹt)</h3>
<p>Tự làm trên giấy trước. Chỉ đọc Bậc 1 khi chưa biết chọn công cụ nào; sang Bậc 2 để xem đúng công thức và bẫy; chỉ xem Bậc 3 để đối chiếu mốc đáp số trung gian.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Bậc 1 · Hướng nghĩ</span><span class="lz-v"><strong>Bài 1:</strong> Lọc phần tử trùng trong tập trước; dùng <code>lcm(6, 9)</code> và bao hàm–loại trừ trên <code>[200, 699]</code>; chia bội xoay vòng cho <code>6</code>. <strong>Bài 2:</strong> Với số nguyên dương 5 chữ số, tách 2 trường hợp rời nhau: chữ số đầu là <code>7</code> vs chữ số đầu khác <code>7</code> (và khác <code>0</code>!). Với uỷ ban, lấy <code>C(9, 4)</code> trừ toàn BE và toàn FE. <strong>Bài 3:</strong> Chú ý chỉ số <code>n</code> trong <code>2<sup>n−2</sup></code>; với chuỗi không <code>00</code> hay <code>11</code>, phân nhánh theo ký tự cuối. <strong>Bài 4:</strong> Bung <code>b<sub>n</sub></code> khoảng 3 bước để thấy mẫu hệ số, rồi dùng tổng cấp số nhân + quy nạp. <strong>Bài 5:</strong> So <code>a</code> với <code>b<sup>d</sup></code> (nhớ <code>6 = 6·n<sup>0</sup></code>!). Khi lùi ngược, rút <code>f(n / 2)</code> sang một vế. <strong>Bài 6:</strong> Tách gọn (a)→6.2, (b)→6.3, (c)→6.4 (truy hồi 3 bước), (d)→6.5. <strong>Bài 7:</strong> Ở (a), <code>k</code> số <code>0</code> chừa lại <code>n − k</code> số <code>1</code> và <code>n − k + 1</code> khe; ở (c), đối chiếu đúng giả thiết <code>a·f(n/b) + c·n<sup>d</sup></code>!</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 2 · Công thức &amp; Bẫy</span><span class="lz-v"><strong>Bài 1:</strong> <code>|A| = 4</code>, <code>|B| = 3</code> (do <code>u</code> lặp và <code>{v, v} = {v}</code>); <code>|U| = 699 − 200 + 1 = 500</code>; <code>lcm(6, 9) = 18</code> (KHÔNG phải 54!). <strong>Bài 2:</strong> Số hạng tổng quát của <code>(3x − 2y)<sup>6</sup></code> là <code>C(6, j)·(3x)<sup>6−j</sup>·(−2y)<sup>j</sup></code> — giữ dấu trừ trong <code>(−2)<sup>j</sup></code>! <strong>Bài 3:</strong> Chuỗi bit không có <code>11</code> có CÙNG truy hồi và điều kiện đầu như không có <code>00</code> (<code>a<sub>1</sub>=2, a<sub>2</sub>=3</code>); bài thỏ dùng <code>r<sub>n</sub> = r<sub>n−1</sub> + 4·r<sub>n−2</sub></code>. <strong>Bài 4:</strong> <code>b<sub>n</sub> = 2<sup>n</sup>·b<sub>0</sub> + 5·(2<sup>n</sup> − 1) = 3·2<sup>n</sup> + 5·2<sup>n</sup> − 5 = 8·2<sup>n</sup> − 5</code>. <strong>Bài 5(b)(i):</strong> <code>f(n/2) = (f(n) + 2n) / 3</code> (nhớ ĐỔI DẤU thành <code>+2n</code> khi chuyển vế!). <strong>Bài 5(c):</strong> <code>A<sub>1</sub> = 2, A<sub>0</sub> = 3, B<sub>1</sub> = 3, B<sub>0</sub> = 2</code> ⇒ <code>P<sub>2</sub> = (2 − 3)(2 − 3) = (−1)(−1) = +1</code>. <strong>Bài 6(a):</strong> Giao (bắt đầu bằng chữ cái VÀ kết thúc bằng 2 chữ số) là <code>5 · 9<sup>3</sup> · 4<sup>2</sup></code>. <strong>Bài 6(c):</strong> Chuỗi hợp lệ kết thúc bằng <code>0</code>, <code>01</code>, hoặc <code>011</code> ⇒ <code>q<sub>n</sub> = q<sub>n−1</sub> + q<sub>n−2</sub> + q<sub>n−3</sub></code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 3 · Mốc kiểm số</span><span class="lz-v"><strong>Bài 1:</strong> (a) <code>64</code>, <code>24</code>, <code>0</code>; (b) <code>111</code>, <code>473</code>, <code>389</code>; (c) <code>120</code>, <code>45</code>. <strong>Bài 2:</strong> (a) <code>810</code> vs <code>774</code>; (b) <code>120</code> (bẫy <code>420</code>, dư <code>300</code>), <code>105</code>; (c) <code>4860</code>, <code>2160</code> (và <code>−4320</code> cho <code>x<sup>3</sup>y<sup>3</sup></code>). <strong>Bài 3:</strong> (a) <code>a<sub>2..5</sub> = 6, 16, 42, 108</code>; (b) <code>34</code> (có <code>11</code>: <code>94</code>) và <code>164</code>; (c) <code>r<sub>6</sub> = 65</code>, <code>r<sub>7</sub> = 181</code>. <strong>Bài 4:</strong> (a) <code>b<sub>5</sub> = 251</code>, <code>b<sub>10</sub> = 8187</code>; (b) <code>P<sub>4</sub> = 41,550,625.00</code> VND. <strong>Bài 5:</strong> (a) <code>O(n<sup>2</sup>)</code>, <code>O(n<sup>2</sup> log n)</code>, <code>O(n<sup>3</sup>)</code>, <code>O(n<sup>log<sub>4</sub> 5</sup>) ≈ O(n<sup>1.1610</sup>)</code>; (b) <code>f(1) = 5</code>, <code>g(4) = 2</code>; (c) <code>154</code>. <strong>Bài 6:</strong> (a) <code>341,901</code> và <code>515,816</code>; (b) <code>60</code>; (c) <code>q<sub>6</sub> = 44</code>; (d) <code>O(n<sup>2</sup> log n)</code> vs <code>O(n<sup>log<sub>2</sub> 3</sup>)</code> (nhanh hơn ~<code>84.68×</code> ở <code>1024</code>). <strong>Bài 7:</strong> (a) <code>21</code> và <code>55</code>; (b) <code>3n<sup>2</sup> − 1</code> → <code>f(16) = 767</code>, <code>f(64) = 12,287</code>; (c) <code>T(n) = 2<sup>n</sup> − 1 = O(2<sup>n</sup>)</code>.</span></div>
</div>

<h3>4. Bảng tiêu chí chấm điểm — Rubric (thang 10, đúng quy chế FLM)</h3>
<p>Theo syllabus MAD101 (FLM sylID 13144), cả Assignment A1 (FLM Ch1, 2, 5) lẫn Assignment A2 (FLM Ch3, 4, 7) đều bắt buộc tách điểm: <strong>phần làm ở nhà ≤ 50% (tối đa 5.0 điểm)</strong> và <strong>phần trình bày lời giải / vấn đáp trên lớp ≥ 50% (tối thiểu 5.0 điểm)</strong>. Hãy tự chấm bằng bảng sau trước khi lên lớp:</p>

<table>
  <thead>
    <tr><th>Hạng mục</th><th>Trọng số</th><th>Tiêu chí đạt điểm tối đa</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Phần A · Bài làm tay &amp; kiểm Python ở nhà (≤ 50%)</strong></td><td><strong>5.0 đ</strong></td><td>
      • Bài 1–2 (1.5 đ): Rút gọn đúng tập trùng, tính chuẩn bao hàm–loại trừ với <code>lcm</code> và <code>R − L + 1</code>, phân biệt rõ số 0 đứng đầu, tính uỷ ban không đếm trùng và giữ đúng dấu trong Nhị thức Newton.<br>
      • Bài 3–5 (2.0 đ): Bảng tính truy hồi lệch mũ không sai bước nào, mô hình chuỗi/thỏ đúng điều kiện đầu, bung ngược + chứng minh quy nạp trọn vẹn cho <code>b<sub>n</sub></code>, phân loại đúng cả 3 trường hợp Định lý thợ, lùi ngược D&amp;C và nhân nhanh 3 phép nhân.<br>
      • Bài 6–7 + Python kiểm (1.5 đ): Dịch và giải đúng toàn bộ bài tiếng Anh dài, đối chiếu song đối chèn khe ↔ truy hồi, suy công thức đóng Định lý 1, giải thích ranh giới Định lý thợ, kèm script Python thư viện chuẩn chạy ra kết quả khớp.
    </td></tr>
    <tr><td><strong>Phần B · Trình bày bảng &amp; vấn đáp trên lớp (≥ 50%)</strong></td><td><strong>5.0 đ</strong></td><td>
      • Giải trực tiếp không nhìn tài liệu (2.5 đ): Giải một bài đếm/uỷ ban (nhánh PT1) VÀ phân loại/lùi ngược một bài truy hồi hoặc Định lý thợ (nhánh PT2) với số mới do giảng viên đổi tại chỗ.<br>
      • Phản biện các bẫy kinh điển (2.5 đ): Giải thích rành mạch vì sao <code>C(5,1)·C(4,1)·C(7,2)</code> đếm trùng, vì sao <em>not divisible by both</em> ≠ <em>divisible by neither</em>, vì sao Định lý thợ so <code>a</code> với <code>b<sup>d</sup></code> (không phải <code>b</code>), và vì sao <code>T(n) = 2T(n − 1) + 1</code> không dùng được Định lý thợ.
    </td></tr>
    <tr><td><strong>Tổng điểm</strong></td><td><strong>10.0 đ</strong></td><td><strong>Mục tiêu đạt: ≥ 7.5/10</strong> trước khi thi PT1 (Bài 1–2), PT2 (Bài 3–5) và Final Exam (Bài 1–7).</td></tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>

<h4>Lời giải Bài 1 — Nguyên lý đếm cơ bản (Rosen 6.1 · FLM 5.1)</h4>
<ul>
  <li><strong>(a) Lọc phần tử trùng &amp; đếm hàm:</strong>
    <ul>
      <li><code>A = {∅, {∅}, {p, q}, p}</code> có 4 phần tử phân biệt ⇒ <code>|A| = 4</code> (chú ý <code>∅ ≠ {∅}</code> và <code>{p, q} ≠ p</code>).</li>
      <li><code>B = {u, {v, v}, u, w} = {u, {v}, w}</code> chỉ có 3 phần tử phân biệt ⇒ <code>|B| = 3</code> (phần tử <code>u</code> lặp gom thành một, và <code>{v, v} = {v}</code>).</li>
      <li>(i) Tổng số hàm <code>B → A</code>: mỗi phần tử trong 3 phần tử của miền <code>B</code> có 4 lựa chọn ảnh trong <code>A</code> ⇒ <code>|A|<sup>|B|</sup> = 4<sup>3</sup> = <strong>64</strong></code>.</li>
      <li>(ii) Số hàm đơn ánh <code>B → A</code>: <code>P(4, 3) = 4 · 3 · 2 = <strong>24</strong></code>.</li>
      <li>(iii) Số hàm đơn ánh <code>A → B</code>: miền xác định có <code>4 &gt; 3</code> phần tử của đối miền, theo trực giác chuồng bồ câu chắc chắn có 2 phần tử trùng ảnh ⇒ <strong><code>0</code></strong>!</li>
    </ul>
  </li>
  <li><strong>(b) Bao hàm–loại trừ trên đoạn đóng <code>[200, 699]</code>:</strong>
    <ul>
      <li>Tổng số nguyên trong <code>[200, 699]</code>: <code>|U| = 699 − 200 + 1 = 500</code>.</li>
      <li>Bội của 6: <code>|D<sub>6</sub>| = ⌊699/6⌋ − ⌊199/6⌋ = 116 − 33 = 83</code>.</li>
      <li>Bội của 9: <code>|D<sub>9</sub>| = ⌊699/9⌋ − ⌊199/9⌋ = 77 − 22 = 55</code>.</li>
      <li>Bội của CẢ 6 và 9 = bội của <code>lcm(6, 9) = 18</code> (KHÔNG phải 54!): <code>|D<sub>18</sub>| = ⌊699/18⌋ − ⌊199/18⌋ = 38 − 11 = 27</code>.</li>
      <li>(i) Chia hết cho 6 HOẶC 9: <code>|D<sub>6</sub> ∪ D<sub>9</sub>| = 83 + 55 − 27 = <strong>111</strong></code>.</li>
      <li>(ii) KHÔNG chia hết cho CẢ HAI (6 và 9): <code>|U| − |D<sub>18</sub>| = 500 − 27 = <strong>473</strong></code>.</li>
      <li>(iii) KHÔNG chia hết cho SỐ NÀO trong 6 và 9: <code>|U| − |D<sub>6</sub> ∪ D<sub>9</sub>| = 500 − 111 = <strong>389</strong></code>.</li>
    </ul>
  </li>
  <li><strong>(c) Quy tắc chia &amp; vòng lặp lồng:</strong>
    <ul>
      <li>Bàn tròn 6 sinh viên: <code>6! = 720</code> hàng thẳng gom thành các nhóm xoay vòng cỡ <code>6</code> bằng nhau ⇒ <code>6! / 6 = 5! = <strong>120</strong></code>.</li>
      <li>Vòng lặp <code>1 ≤ i &lt; j ≤ 10</code>: với <code>i = 1..10</code>, vòng trong chạy <code>9 + 8 + … + 1 + 0 = 10·9 / 2 = C(10, 2) = <strong>45</strong></code> lần.</li>
    </ul>
  </li>
</ul>

<h4>Lời giải Bài 2 — Hoán vị, Tổ hợp &amp; Nhị thức Newton (Rosen 6.3–6.4)</h4>
<ul>
  <li><strong>(a) Năm chữ số thập phân chứa đúng ba chữ số 7:</strong>
    <ul>
      <li><em>Chuỗi 5 chữ số (được phép bắt đầu bằng 0):</em> Chọn 3 vị trí đặt số <code>7</code> có <code>C(5, 3) = 10</code> cách; điền 2 vị trí còn lại từ 9 chữ số khác <code>7</code> có <code>9<sup>2</sup> = 81</code> cách ⇒ <code>10 · 81 = <strong>810</strong></code>.</li>
      <li><em>Số nguyên dương 5 chữ số (chữ số đầu ≠ 0):</em> Tách hai trường hợp rời nhau:
        <br>– TH1 (chữ số đầu LÀ <code>7</code>): chọn 2 trong 4 vị trí còn lại cho số <code>7</code>, điền 2 vị trí kia bằng 9 chữ số khác <code>7</code> ⇒ <code>C(4, 2)·9<sup>2</sup> = 6 · 81 = 486</code>.
        <br>– TH2 (chữ số đầu KHÁC <code>7</code> và KHÁC <code>0</code>): <code>8</code> cách chọn chữ số đầu, <code>C(4, 3) = 4</code> cách đặt ba số <code>7</code> vào 4 vị trí cuối, <code>9</code> cách chọn chữ số cuối cùng ⇒ <code>8 · 4 · 9 = 288</code>.
        <br>Tổng = <code>486 + 288 = <strong>774</strong></code>. Độ chênh <code>810 − 774 = 36</code> chính là đúng <code>C(4, 3)·9 = 36</code> chuỗi bắt đầu bằng chữ số <code>0</code>!</li>
    </ul>
  </li>
  <li><strong>(b) Chọn uỷ ban có điều kiện (5 BE + 4 FE, lấy 4 người):</strong>
    <ul>
      <li><em>Ít nhất 1 BE VÀ ít nhất 1 FE (Phần bù):</em> Tổng <code>C(9, 4) = 126</code> trừ toàn BE <code>C(5, 4) = 5</code> trừ toàn FE <code>C(4, 4) = 1</code> ⇒ <code>126 − 5 − 1 = <strong>120</strong></code>.</li>
      <li><em>Kiểm bằng trường hợp rời nhau:</em> <code>(3 BE, 1 FE) + (2 BE, 2 FE) + (1 BE, 3 FE) = C(5,3)C(4,1) + C(5,2)C(4,2) + C(5,1)C(4,3) = 40 + 60 + 20 = <strong>120</strong></code> ✓.</li>
      <li><em>Bẫy đếm trùng:</em> <code>C(5, 1)·C(4, 1)·C(7, 2) = 5 · 4 · 21 = <strong>420</strong></code> — đếm dư tới <strong><code>300</code></strong> uỷ ban vì mỗi ban (2 BE, 2 FE) bị đếm lặp <code>2 × 2 = 4</code> lần, còn mỗi ban (3 BE, 1 FE) hoặc (1 BE, 3 FE) bị đếm lặp <code>3</code> lần!</li>
      <li><em>An và Bình không cùng ban:</em> Tổng <code>C(9, 4) = 126</code> trừ các ban có CẢ An và Bình (chọn thêm 2 từ 7 người còn lại: <code>C(7, 2) = 21</code>) ⇒ <code>126 − 21 = <strong>105</strong></code>.</li>
    </ul>
  </li>
  <li><strong>(c) Khai triển Nhị thức Newton <code>(3x − 2y)<sup>6</sup></code>:</strong> Số hạng tổng quát <code>C(6, j)·(3x)<sup>6−j</sup>·(−2y)<sup>j</sup></code>:
    <ul>
      <li>Hệ số của <code>x<sup>4</sup>y<sup>2</sup></code> (<code>j = 2</code>): <code>C(6, 2)·3<sup>4</sup>·(−2)<sup>2</sup> = 15 · 81 · 4 = <strong>4,860</strong></code>.</li>
      <li>Hệ số của <code>x<sup>2</sup>y<sup>4</sup></code> (<code>j = 4</code>): <code>C(6, 4)·3<sup>2</sup>·(−2)<sup>4</sup> = 15 · 9 · 16 = <strong>2,160</strong></code>.</li>
      <li>Kiểm dấu hệ số của <code>x<sup>3</sup>y<sup>3</sup></code> (<code>j = 3</code>): <code>C(6, 3)·3<sup>3</sup>·(−2)<sup>3</sup> = 20 · 27 · (−8) = <strong>−4,320</strong></code> (âm vì mũ lẻ <code>j = 3</code>!).</li>
    </ul>
  </li>
</ul>

<pre><code class="language-python">import itertools
import math

print("=== Exercise 1: Basic Counting Principles (Rosen 6.1) ===")
# 1(a) Lọc phần tử trùng: A có 4 phần tử phân biệt, B có 3 phần tử phân biệt
A = ["empty", "{empty}", "{p,q}", "p"]
B = ["u", "{v}", "w"]
all_funcs_B_to_A = list(itertools.product(A, repeat=len(B)))
inj_B_to_A = [f for f in all_funcs_B_to_A if len(set(f)) == len(B)]
all_funcs_A_to_B = list(itertools.product(B, repeat=len(A)))
inj_A_to_B = [f for f in all_funcs_A_to_B if len(set(f)) == len(A)]
assert len(all_funcs_B_to_A) == 4 ** 3 == 64
assert len(inj_B_to_A) == math.perm(4, 3) == 24
assert len(inj_A_to_B) == 0
print(f"1(a) |A|={len(A)}, |B|={len(B)} | funcs B-&gt;A = {len(all_funcs_B_to_A)} | 1-to-1 B-&gt;A = {len(inj_B_to_A)} | 1-to-1 A-&gt;B = {len(inj_A_to_B)}")

# 1(b) Các số nguyên trong [200, 699] chia hết cho 6 hoặc 9, không cả hai, không số nào
U = list(range(200, 700))
div6 = [x for x in U if x % 6 == 0]
div9 = [x for x in U if x % 9 == 0]
div18 = [x for x in U if x % 6 == 0 and x % 9 == 0]
div_or = [x for x in U if x % 6 == 0 or x % 9 == 0]
not_both = [x for x in U if not (x % 6 == 0 and x % 9 == 0)]
neither = [x for x in U if x % 6 != 0 and x % 9 != 0]
print(f"1(b) |U|={len(U)}, |D6|={len(div6)}, |D9|={len(div9)}, |D18|={len(div18)} (lcm(6,9)={math.lcm(6,9)})")
print(f"1(b) 6 OR 9 = {len(div_or)} | NOT BOTH 6 and 9 = {len(not_both)} | NEITHER 6 nor 9 = {len(neither)}")

# 1(c) Bàn tròn 6 sinh viên + vòng lặp 1 &lt;= i &lt; j &lt;= 10
orbits = {min(p[k:] + p[:k] for k in range(6)) for p in itertools.permutations(range(1, 7))}
loop_count = sum(1 for i in range(1, 11) for j in range(i + 1, 11))
print(f"1(c) Round table (n=6): 6!/6 = {len(orbits)} | Nested loop (1&lt;=i&lt;j&lt;=10): {loop_count}")

print()
print("=== Exercise 2: Permutations, Combinations &amp; Binomial Theorem (Rosen 6.3-6.4) ===")
str_three_7 = sum(1 for s in itertools.product("0123456789", repeat=5) if s.count("7") == 3)
int_three_7 = sum(1 for n in range(10000, 100000) if str(n).count("7") == 3)
print(f"2(a) 5-digit strings with exact three 7s: {str_three_7} (formula C(5,3)*9^2 = {math.comb(5,3)*81})")
print(f"2(a) 5-digit positive ints with exact three 7s: {int_three_7} (formula 486 + 288 = {486+288})")

be = ["An", "B2", "B3", "B4", "B5"]
fe = ["Binh", "F2", "F3", "F4"]
all_eng = be + fe
be_set, fe_set = set(be), set(fe)
valid_comm = [c for c in itertools.combinations(all_eng, 4) if (set(c) &amp; be_set) and (set(c) &amp; fe_set)]
trap_overcount = math.comb(5, 1) * math.comb(4, 1) * math.comb(7, 2)
no_an_binh = [c for c in itertools.combinations(all_eng, 4) if not ("An" in c and "Binh" in c)]
print(f"2(b) Committee (&gt;=1 BE &amp; &gt;=1 FE): {len(valid_comm)} (complement 126 - 5 - 1 = {math.comb(9,4)-5-1})")
print(f"2(b) Double-counting trap C(5,1)*C(4,1)*C(7,2) = {trap_overcount} (overcounts by {trap_overcount - len(valid_comm)})")
print(f"2(b) An &amp; Binh not together (from 9 pick 4): {len(no_an_binh)} (C(9,4) - C(7,2) = {math.comb(9,4)-math.comb(7,2)})")

poly = {(0, 0): 1}
for _ in range(6):
    nxt = {}
    for (px, py), coef in poly.items():
        nxt[(px + 1, py)] = nxt.get((px + 1, py), 0) + coef * 3
        nxt[(px, py + 1)] = nxt.get((px, py + 1), 0) + coef * (-2)
    poly = nxt
print(f"2(c) (3x - 2y)^6: coeff of x^4*y^2 = {poly[(4, 2)]} | coeff of x^2*y^4 = {poly[(2, 4)]}")
print(f"2(c) Extra check: coeff of x^3*y^3 = {poly[(3, 3)]} (negative odd power of -2y)")</code></pre>
<div class="out">=== Exercise 1: Basic Counting Principles (Rosen 6.1) ===
1(a) |A|=4, |B|=3 | funcs B-&gt;A = 64 | 1-to-1 B-&gt;A = 24 | 1-to-1 A-&gt;B = 0
1(b) |U|=500, |D6|=83, |D9|=55, |D18|=27 (lcm(6,9)=18)
1(b) 6 OR 9 = 111 | NOT BOTH 6 and 9 = 473 | NEITHER 6 nor 9 = 389
1(c) Round table (n=6): 6!/6 = 120 | Nested loop (1&lt;=i&lt;j&lt;=10): 45

=== Exercise 2: Permutations, Combinations &amp; Binomial Theorem (Rosen 6.3-6.4) ===
2(a) 5-digit strings with exact three 7s: 810 (formula C(5,3)*9^2 = 810)
2(a) 5-digit positive ints with exact three 7s: 774 (formula 486 + 288 = 774)
2(b) Committee (&gt;=1 BE &amp; &gt;=1 FE): 120 (complement 126 - 5 - 1 = 120)
2(b) Double-counting trap C(5,1)*C(4,1)*C(7,2) = 420 (overcounts by 300)
2(b) An &amp; Binh not together (from 9 pick 4): 105 (C(9,4) - C(7,2) = 105)
2(c) (3x - 2y)^6: coeff of x^4*y^2 = 4860 | coeff of x^2*y^4 = 2160
2(c) Extra check: coeff of x^3*y^3 = -4320 (negative odd power of -2y)</div>

<h4>Lời giải Bài 3 — Hệ thức truy hồi &amp; Mô hình hoá (Rosen 8.1 · FLM 7.1)</h4>
<ul>
  <li><strong>(a) Tính từng bước <code>a<sub>n</sub> = 2·a<sub>n−1</sub> + a<sub>n−2</sub> + 2<sup>n−2</sup></code> (<code>a<sub>0</sub> = 1, a<sub>1</sub> = 2</code>):</strong>
    <ul>
      <li><code>n = 2: a<sub>2</sub> = 2(2) + 1 + 2<sup>0</sup> = 4 + 1 + 1 = <strong>6</strong></code></li>
      <li><code>n = 3: a<sub>3</sub> = 2(6) + 2 + 2<sup>1</sup> = 12 + 2 + 2 = <strong>16</strong></code></li>
      <li><code>n = 4: a<sub>4</sub> = 2(16) + 6 + 2<sup>2</sup> = 32 + 6 + 4 = <strong>42</strong></code></li>
      <li><code>n = 5: a<sub>5</sub> = 2(42) + 16 + 2<sup>3</sup> = 84 + 16 + 8 = <strong>108</strong></code></li>
    </ul>
  </li>
  <li><strong>(b) Mô hình hoá chuỗi:</strong>
    <ul>
      <li><strong>(i) Chuỗi bit không có <code>11</code>:</strong> Một chuỗi hợp lệ dài <code>n</code> hoặc kết thúc bằng <code>0</code> (<code>s<sub>n−1</sub></code> cách) hoặc kết thúc bằng <code>01</code> (<code>s<sub>n−2</sub></code> cách), nên <code>s<sub>n</sub> = s<sub>n−1</sub> + s<sub>n−2</sub></code> với <code>s<sub>1</sub> = 2</code> (<code>0, 1</code>), <code>s<sub>2</sub> = 3</code> (<code>00, 01, 10</code>). Lần lượt: <code>s<sub>3</sub> = 5</code>, <code>s<sub>4</sub> = 8</code>, <code>s<sub>5</sub> = 13</code>, <code>s<sub>6</sub> = 21</code>, <strong><code>s<sub>7</sub> = 34</code></strong>. Theo phần bù, số chuỗi bit độ dài 7 CÓ chứa <code>11</code> là <code>2<sup>7</sup> − 34 = 128 − 34 = <strong>94</strong></code>.</li>
      <li><strong>(ii) Chuỗi tam phân trên <code>{0, 1, 2}</code> không có <code>00</code>:</strong> Chuỗi hợp lệ dài <code>n</code> kết thúc bằng <code>1</code> hoặc <code>2</code> (<code>2·t<sub>n−1</sub></code> cách), HOẶC kết thúc bằng <code>10</code> hoặc <code>20</code> (<code>2·t<sub>n−2</sub></code> cách) ⇒ <code>t<sub>n</sub> = 2·t<sub>n−1</sub> + 2·t<sub>n−2</sub></code> với <code>t<sub>1</sub> = 3</code> và <code>t<sub>2</sub> = 9 − 1 = 8</code> (bỏ <code>00</code>). Lần lượt: <code>t<sub>3</sub> = 2(8) + 2(3) = 22</code> · <code>t<sub>4</sub> = 2(22) + 2(8) = 60</code> · <strong><code>t<sub>5</sub> = 2(60) + 2(22) = 164</code></strong>.</li>
    </ul>
  </li>
  <li><strong>(c) Thỏ sinh 4 cặp/tháng từ 2 tháng tuổi:</strong> Mọi cặp đã có ở tháng <code>n − 1</code> vẫn sống, còn mọi cặp đã có từ tháng <code>n − 2</code> nay đủ 2 tháng tuổi nên mỗi cặp sinh thêm 4 cặp mới ⇒ <code>r<sub>n</sub> = r<sub>n−1</sub> + 4·r<sub>n−2</sub></code> (<code>n ≥ 3</code>), với <code>r<sub>1</sub> = 1, r<sub>2</sub> = 1</code>.
    <br><code>r<sub>3</sub> = 1 + 4(1) = 5</code> · <code>r<sub>4</sub> = 5 + 4(1) = 9</code> · <code>r<sub>5</sub> = 9 + 4(5) = 29</code> · <strong><code>r<sub>6</sub> = 29 + 4(9) = 65</code></strong> · <strong><code>r<sub>7</sub> = 65 + 4(29) = 181</code></strong>.</li>
</ul>

<h4>Lời giải Bài 4 — Lặp ngược, Chứng minh quy nạp &amp; Tiết kiệm lãi kép (Rosen 8.1 + 5.1)</h4>
<ul>
  <li><strong>(a) Bung ngược &amp; chứng minh <code>b<sub>n</sub> = 8·2<sup>n</sup> − 5</code> (<code>b<sub>0</sub> = 3, b<sub>n</sub> = 2·b<sub>n−1</sub> + 5</code>):</strong>
    <ul>
      <li><em>Bung ngược:</em>
        <code>b<sub>n</sub> = 2·b<sub>n−1</sub> + 5 = 2(2·b<sub>n−2</sub> + 5) + 5 = 2<sup>2</sup>·b<sub>n−2</sub> + 5(2 + 1)</code><br>
        <code>= … = 2<sup>n</sup>·b<sub>0</sub> + 5(2<sup>n−1</sup> + … + 2 + 1) = 3·2<sup>n</sup> + 5(2<sup>n</sup> − 1) = <strong>8·2<sup>n</sup> − 5</strong></code>.</li>
      <li><em>Chứng minh quy nạp:</em>
        <strong>Bước cơ sở (<code>n = 0</code>):</strong> <code>8·2<sup>0</sup> − 5 = 8 − 5 = 3 = b<sub>0</sub></code> ✓.
        <strong>Bước quy nạp (<code>k ≥ 0</code>):</strong> Giả sử <code>b<sub>k</sub> = 8·2<sup>k</sup> − 5</code>. Khi đó <code>b<sub>k+1</sub> = 2·b<sub>k</sub> + 5 = 2(8·2<sup>k</sup> − 5) + 5 = 8·2<sup>k+1</sup> − 10 + 5 = 8·2<sup>k+1</sup> − 5</code> ✓.</li>
      <li><em>Giá trị:</em> <code>b<sub>5</sub> = 8(32) − 5 = <strong>251</strong></code> · <code>b<sub>10</sub> = 8(1024) − 5 = <strong>8,187</strong></code>.</li>
    </ul>
  </li>
  <li><strong>(b) Số dư tiết kiệm có nộp thêm định kỳ (<code>P<sub>0</sub> = 20,000,000</code>, <code>r = 0.05</code>, <code>D = 4,000,000</code>):</strong>
    <ul>
      <li><code>P<sub>1</sub> = 1.05(20,000,000) + 4,000,000 = <strong>25,000,000.00</strong></code> VND</li>
      <li><code>P<sub>2</sub> = 1.05(25,000,000) + 4,000,000 = <strong>30,250,000.00</strong></code> VND</li>
      <li><code>P<sub>3</sub> = 1.05(30,250,000) + 4,000,000 = <strong>35,762,500.00</strong></code> VND</li>
      <li><code>P<sub>4</sub> = 1.05(35,762,500) + 4,000,000 = <strong>41,550,625.00</strong></code> VND</li>
      <li><em>Kiểm bằng công thức đóng tại <code>n = 4</code>:</em> <code>20,000,000·(1.05)<sup>4</sup> + 4,000,000·((1.05<sup>4</sup> − 1)/0.05) = 24,310,125 + 17,240,500 = <strong>41,550,625.00</strong></code> VND ✓.</li>
    </ul>
  </li>
</ul>

<pre><code class="language-python">import itertools

print("=== Exercise 3: Recurrence Relations &amp; Modelling (Rosen 8.1) ===")
# 3(a) a_0 = 1, a_1 = 2, a_n = 2*a_{n-1} + a_{n-2} + 2^(n-2)
a = [1, 2]
for n in range(2, 6):
    a.append(2 * a[n - 1] + a[n - 2] + (2 ** (n - 2)))
print("3(a) a_0..a_5 =", a)

# 3(b)(i) Chuỗi bit độ dài 7 không có hai số 1 liền nhau
s = {1: 2, 2: 3}
for n in range(3, 8):
    s[n] = s[n - 1] + s[n - 2]
bf_bit7 = sum(1 for bits in itertools.product("01", repeat=7) if "11" not in "".join(bits))
print(f"3(b)(i) Length-7 bit strings without '11': recurrence = {s[7]}, brute force = {bf_bit7} | WITH '11' = {2**7 - s[7]}")

# 3(b)(ii) Chuỗi tam phân độ dài 5 không có '00'
t = {1: 3, 2: 8}
for n in range(3, 6):
    t[n] = 2 * t[n - 1] + 2 * t[n - 2]
bf_tern5 = sum(1 for chars in itertools.product("012", repeat=5) if "00" not in "".join(chars))
print("3(b)(ii) Ternary strings without '00' (n=1..5):", [t[i] for i in range(1, 6)], "| brute force t_5 =", bf_tern5)

# 3(c) Thỏ sinh 4 cặp/tháng từ 2 tháng tuổi
r = {1: 1, 2: 1}
for n in range(3, 8):
    r[n] = r[n - 1] + 4 * r[n - 2]
print("3(c) Rabbit pairs r_1..r_7:", [r[i] for i in range(1, 8)], f"| r_6 = {r[6]}, r_7 = {r[7]}")

print()
print("=== Exercise 4: Unrolling + Induction &amp; Compound Savings (Rosen 8.1 + 5.1) ===")
b = [3]
for n in range(1, 31):
    b.append(2 * b[n - 1] + 5)
for n in range(31):
    assert b[n] == 8 * (2 ** n) - 5
print("4(a) b_0..b_5 =", b[:6], "| b_10 =", b[10], "| 8*2^10 - 5 =", 8 * (2 ** 10) - 5)
print("4(a) Verified b_n == 8*2^n - 5 for n = 0..30: True")

P = [20_000_000.0]
for n in range(1, 5):
    P.append(1.05 * P[n - 1] + 4_000_000.0)
print("4(b) Savings balance P_0..P_4 (VND):")
for n, val in enumerate(P):
    closed = 20_000_000.0 * (1.05 ** n) + 4_000_000.0 * ((1.05 ** n - 1.0) / 0.05)
    print(f"  Year {n}: P_{n} = {val:13,.2f} VND (closed form = {closed:13,.2f})")</code></pre>
<div class="out">=== Exercise 3: Recurrence Relations &amp; Modelling (Rosen 8.1) ===
3(a) a_0..a_5 = [1, 2, 6, 16, 42, 108]
3(b)(i) Length-7 bit strings without '11': recurrence = 34, brute force = 34 | WITH '11' = 94
3(b)(ii) Ternary strings without '00' (n=1..5): [3, 8, 22, 60, 164] | brute force t_5 = 164
3(c) Rabbit pairs r_1..r_7: [1, 1, 5, 9, 29, 65, 181] | r_6 = 65, r_7 = 181

=== Exercise 4: Unrolling + Induction &amp; Compound Savings (Rosen 8.1 + 5.1) ===
4(a) b_0..b_5 = [3, 11, 27, 59, 123, 251] | b_10 = 8187 | 8*2^10 - 5 = 8187
4(a) Verified b_n == 8*2^n - 5 for n = 0..30: True
4(b) Savings balance P_0..P_4 (VND):
  Year 0: P_0 = 20,000,000.00 VND (closed form = 20,000,000.00)
  Year 1: P_1 = 25,000,000.00 VND (closed form = 25,000,000.00)
  Year 2: P_2 = 30,250,000.00 VND (closed form = 30,250,000.00)
  Year 3: P_3 = 35,762,500.00 VND (closed form = 35,762,500.00)
  Year 4: P_4 = 41,550,625.00 VND (closed form = 41,550,625.00)</div>

<h4>Lời giải Bài 5 — Chia để trị, Định lý thợ &amp; Nhân nhanh (Rosen 8.3 · FLM 7.3)</h4>
<ul>
  <li><strong>(a) Phân loại theo Định lý thợ của Rosen:</strong>
    <ul>
      <li><strong>(i)</strong> <code>a = 3, b = 2, c = 5, d = 2</code> ⇒ <code>b<sup>d</sup> = 2<sup>2</sup> = 4</code>. Vì <code>3 &lt; 4</code> (<strong>Trường hợp 1</strong>): <strong><code>O(n<sup>2</sup>)</code></strong>.</li>
      <li><strong>(ii)</strong> <code>a = 9, b = 3, c = 4, d = 2</code> ⇒ <code>b<sup>d</sup> = 3<sup>2</sup> = 9</code>. Vì <code>9 = 9</code> (<strong>Trường hợp 2</strong>): <strong><code>O(n<sup>2</sup>·log n)</code></strong>.</li>
      <li><strong>(iii)</strong> <code>a = 8, b = 2, c = 7, d = 2</code> ⇒ <code>b<sup>d</sup> = 2<sup>2</sup> = 4</code>. Vì <code>8 &gt; 4</code> (<strong>Trường hợp 3</strong>): <code>O(n<sup>log<sub>2</sub> 8</sup>) = <strong>O(n<sup>3</sup>)</strong></code>.</li>
      <li><strong>(iv)</strong> <code>a = 5, b = 4, c = 6, d = 0</code> (vì <code>6 = 6·n<sup>0</sup></code>!) ⇒ <code>b<sup>d</sup> = 4<sup>0</sup> = 1</code>. Vì <code>5 &gt; 1</code> (<strong>Trường hợp 3</strong>): <strong><code>O(n<sup>log<sub>4</sub> 5</sup>) ≈ O(n<sup>1.1610</sup>)</code></strong>.</li>
    </ul>
  </li>
  <li><strong>(b) Tính lùi ngược truy hồi chia để trị:</strong>
    <ul>
      <li><strong>(i)</strong> Rút <code>f(n / 2) = (f(n) + 2n) / 3</code> từ <code>f(16) = 145</code>:
        <br><code>f(8) = (145 + 32) / 3 = 177 / 3 = <strong>59</strong></code> · <code>f(4) = (59 + 16) / 3 = 75 / 3 = <strong>25</strong></code> · <code>f(2) = (25 + 8) / 3 = 33 / 3 = <strong>11</strong></code> · <code>f(1) = (11 + 4) / 3 = 15 / 3 = <strong>5</strong></code>.
        <br>Kiểm xuôi lại: <code>5 → 3(5)−4=11 → 3(11)−8=25 → 3(25)−16=59 → 3(59)−32=145</code> ✓.</li>
      <li><strong>(ii)</strong> Thay <code>n = 8</code> vào <code>g(n) = 10 − (n<sup>2</sup> / 4)·g(n / 2)</code>: <code>−22 = 10 − (64 / 4)·g(4) = 10 − 16·g(4) ⇒ 16·g(4) = 32 ⇒ <strong>g(4) = 2</strong></code>.</li>
    </ul>
  </li>
  <li><strong>(c) Nhân nhanh <code>11 × 14</code> (<code>m = 2</code>):</strong>
    <ul>
      <li><code>11 = (1011)<sub>2</sub> ⇒ A<sub>1</sub> = (10)<sub>2</sub> = 2, A<sub>0</sub> = (11)<sub>2</sub> = 3</code>.</li>
      <li><code>14 = (1110)<sub>2</sub> ⇒ B<sub>1</sub> = (11)<sub>2</sub> = 3, B<sub>0</sub> = (10)<sub>2</sub> = 2</code>.</li>
      <li>Ba phép nhân con: <code>P<sub>1</sub> = 2 · 3 = 6</code> · <code>P<sub>2</sub> = (2 − 3)(2 − 3) = (−1)(−1) = 1</code> · <code>P<sub>3</sub> = 3 · 2 = 6</code>.</li>
      <li>Ghép kết quả: <code>(16 + 4)·6 + 4·1 + (4 + 1)·6 = 20(6) + 4(1) + 5(6) = 120 + 4 + 30 = <strong>154</strong> = 11 × 14</code> ✓.</li>
    </ul>
  </li>
</ul>

<h4>Lời giải Bài 6 — Bài đọc đề tiếng Anh nguyên bản (<code>cuongthai.com</code>, số giả định)</h4>
<ul>
  <li><strong>(a) Mã voucher (6 ký tự từ 5 chữ cái + 4 chữ số = 9 ký tự):</strong>
    <ul>
      <li>Tổng không gian mã: <code>9<sup>6</sup> = 531,441</code>.</li>
      <li>Bắt đầu bằng chữ cái: <code>|A| = 5 · 9<sup>5</sup> = 295,245</code>; kết thúc bằng 2 chữ số: <code>|B| = 9<sup>4</sup> · 4<sup>2</sup> = 104,976</code>; thoả cả hai: <code>|A ∩ B| = 5 · 9<sup>3</sup> · 4<sup>2</sup> = 58,320</code>.</li>
      <li>(i) Bắt đầu bằng chữ cái HOẶC kết thúc bằng 2 chữ số: <code>295,245 + 104,976 − 58,320 = <strong>341,901</strong></code>.</li>
      <li>(ii) Chứa ít nhất 1 chữ số (Phần bù = tổng trừ các mã toàn chữ cái): <code>9<sup>6</sup> − 5<sup>6</sup> = 531,441 − 15,625 = <strong>515,816</strong></code>.</li>
    </ul>
  </li>
  <li><strong>(b) Bộ sinh đề Quiz Chương 6 (5 câu dễ + 3 câu khó, chọn 4 có ≥2 dễ &amp; ≥1 khó):</strong>
    <ul>
      <li>Chia trường hợp rời nhau: <code>(2 dễ, 2 khó) + (3 dễ, 1 khó) = C(5,2)C(3,2) + C(5,3)C(3,1) = 10·3 + 10·3 = 30 + 30 = <strong>60</strong></code>.</li>
      <li>Kiểm bằng phần bù: <code>C(8,4) − C(5,4) − C(5,1)C(3,3) = 70 − 5 − 5 = <strong>60</strong></code> ✓.</li>
    </ul>
  </li>
  <li><strong>(c) Khung retry không chứa <code>111</code>:</strong> Mọi chuỗi hợp lệ dài <code>n ≥ 4</code> kết thúc bằng <code>0</code> (<code>q<sub>n−1</sub></code>), <code>01</code> (<code>q<sub>n−2</sub></code>), hoặc <code>011</code> (<code>q<sub>n−3</sub></code>) ⇒ <code>q<sub>n</sub> = q<sub>n−1</sub> + q<sub>n−2</sub> + q<sub>n−3</sub></code>, với <code>q<sub>1</sub> = 2</code>, <code>q<sub>2</sub> = 4</code>, <code>q<sub>3</sub> = 8 − 1 = 7</code> (bỏ <code>111</code>).
    <br><code>q<sub>4</sub> = 7 + 4 + 2 = 13</code> · <code>q<sub>5</sub> = 13 + 7 + 4 = 24</code> · <strong><code>q<sub>6</sub> = 24 + 13 + 7 = 44</code></strong>.</li>
  <li><strong>(d) Mở rộng tác vụ báo cáo:</strong>
    <ul>
      <li>Bản cũ <code>T<sub>old</sub>(n) = 4·T<sub>old</sub>(n/2) + 6n<sup>2</sup></code>: <code>a = 4 = 2<sup>2</sup> = b<sup>d</sup></code> ⇒ <strong>Trường hợp 2: <code>O(n<sup>2</sup>·log n)</code></strong> (tại <code>n = 1024</code>, <code>T<sub>old</sub>(1024) = 63,963,136</code>).</li>
      <li>Bản mới <code>T<sub>new</sub>(n) = 3·T<sub>new</sub>(n/2) + 6n</code>: <code>a = 3 &gt; 2<sup>1</sup> = 2</code> ⇒ <strong>Trường hợp 3: <code>O(n<sup>log<sub>2</sub> 3</sup>) ≈ O(n<sup>1.5850</sup>)</code></strong> (tại <code>n = 1024</code>, <code>T<sub>new</sub>(1024) = 755,349</code> — nhanh hơn tới <strong><code>84.68×</code></strong>!).</li>
    </ul>
  </li>
</ul>

<h4>Lời giải Bài 7 — Tổng hợp nâng cao (Đếm ↔ Truy hồi ↔ Ranh giới Định lý thợ)</h4>
<ul>
  <li><strong>(a) Chuỗi bit không có <code>00</code> — hai phương pháp khớp nhau từng đơn vị:</strong>
    <ul>
      <li>Với <code>n = 6</code>: truy hồi <code>2, 3, 5, 8, 13, <strong>21</strong></code>. Tổng chèn khe theo <code>k = 0, 1, 2, 3</code> chữ số <code>0</code>: <code>C(7, 0) + C(6, 1) + C(5, 2) + C(4, 3) = 1 + 6 + 10 + 4 = <strong>21</strong></code> ✓.</li>
      <li>Với <code>n = 8</code>: truy hồi tiếp <code>34, <strong>55</strong></code>. Tổng chèn khe theo <code>k = 0..4</code> chữ số <code>0</code>: <code>C(9, 0) + C(8, 1) + C(7, 2) + C(6, 3) + C(5, 4) = 1 + 8 + 21 + 20 + 5 = <strong>55</strong></code> ✓.</li>
    </ul>
  </li>
  <li><strong>(b) Bung <code>f(n) = 4·f(n/2) + 3</code>, <code>f(1) = 2</code> (<code>n = 2<sup>k</sup></code>):</strong>
    <ul>
      <li><code>f(2<sup>k</sup>) = 4<sup>k</sup>·f(1) + 3(1 + 4 + … + 4<sup>k−1</sup>) = 2·4<sup>k</sup> + 3·(4<sup>k</sup> − 1) / (4 − 1) = 2·4<sup>k</sup> + (4<sup>k</sup> − 1) = 3·4<sup>k</sup> − 1 = <strong>3n<sup>2</sup> − 1</strong></code> (do <code>4<sup>k</sup> = (2<sup>k</sup>)<sup>2</sup> = n<sup>2</sup></code>).</li>
      <li>Khớp đúng Định lý 1 Rosen: <code>C<sub>1</sub> = 2 + 3/(4 − 1) = 3</code>, <code>C<sub>2</sub> = −3/(4 − 1) = −1</code>; và khớp Định lý thợ Trường hợp 3 (<code>a = 4 &gt; 2<sup>0</sup> = 1 ⇒ O(n<sup>log<sub>2</sub> 4</sup>) = O(n<sup>2</sup>)</code>).</li>
      <li>Giá trị: <code>f(16) = 3(256) − 1 = <strong>767</strong></code> · <code>f(64) = 3(4096) − 1 = <strong>12,287</strong></code>.</li>
    </ul>
  </li>
  <li><strong>(c) Vì sao Định lý thợ của Rosen KHÔNG áp dụng trực tiếp được:</strong>
    <ul>
      <li><strong>(i)</strong> <code>T(n) = 2·T(n − 1) + 1</code> giảm kích thước bằng <strong>phép trừ</strong> (<code>n − 1</code>), KHÔNG phải phép chia (<code>n / b</code>). Bung tay ra <code>T(n) = 2<sup>n</sup> − 1 = <strong>O(2<sup>n</sup>)</strong></code> (hàm mũ!).</li>
      <li><strong>(ii)</strong> <code>g(n) = n·log<sub>2</sub> n</code> không phải đa thức thuần <code>c·n<sup>d</sup></code> như yêu cầu trong phát biểu của Rosen (muốn xử lý thừa số log phải dùng bản mở rộng CLRS đã nhắc ở phần Nâng cao Bài 6.5, cho <code>Θ(n·(log n)<sup>2</sup>)</code>).</li>
      <li><strong>(iii)</strong> <code>g(n) = 2<sup>n</sup></code> là hàm mũ, không có dạng <code>c·n<sup>d</sup></code> nên không rơi vào giả thiết Định lý thợ của Rosen.</li>
    </ul>
  </li>
</ul>

<pre><code class="language-python">import itertools
import math

print("=== Exercise 5: Divide-and-Conquer &amp; Master Theorem (Rosen 8.3) ===")
def run_dnc(a, b, c, d, f1, steps):
    val = f1
    n = 1
    for _ in range(steps):
        n *= b
        val = a * val + c * (n ** d)
    return n, val

n1, v1 = run_dnc(3, 2, 5, 2, 1, 10)
n2, v2 = run_dnc(9, 3, 4, 2, 1, 7)
n3, v3 = run_dnc(8, 2, 7, 2, 1, 10)
n4, v4 = run_dnc(5, 4, 6, 0, 1, 6)
exp4 = math.log(5, 4)
print(f"5(a)(i)   f(n)=3f(n/2)+5n^2: a=3 &lt; 2^2=4 -&gt; Case 1 O(n^2) | f({n1})/n^2 = {v1 / (n1**2):.4f}")
print(f"5(a)(ii)  f(n)=9f(n/3)+4n^2: a=9 = 3^2=9 -&gt; Case 2 O(n^2 log n) | f({n2})/(n^2*log3 n) = {v2 / (n2**2 * 7):.4f}")
print(f"5(a)(iii) f(n)=8f(n/2)+7n^2: a=8 &gt; 2^2=4 -&gt; Case 3 O(n^3) | f({n3})/n^3 = {v3 / (n3**3):.4f}")
print(f"5(a)(iv)  f(n)=5f(n/4)+6:    a=5 &gt; 4^0=1 -&gt; Case 3 O(n^(log_4 5)) ~= O(n^{exp4:.4f}) | ratio = {v4 / (n4**exp4):.4f}")

f16 = 145
f8 = (f16 + 2 * 16) // 3
f4 = (f8 + 2 * 8) // 3
f2 = (f4 + 2 * 4) // 3
f1 = (f2 + 2 * 2) // 3
print(f"5(b)(i)  Backward from f(16)=145: f(8)={f8}, f(4)={f4}, f(2)={f2}, f(1)={f1} | forward = 145")

g8 = -22
g4 = (10 - g8) // (8 * 8 // 4)
print(f"5(b)(ii) g(8) = -22 -&gt; 10 - 16*g(4) = -22 -&gt; g(4) = {g4}")

a_num, b_num, m = 11, 14, 2
A1, A0 = a_num &gt;&gt; m, a_num &amp; ((1 &lt;&lt; m) - 1)
B1, B0 = b_num &gt;&gt; m, b_num &amp; ((1 &lt;&lt; m) - 1)
P1, P2, P3 = A1 * B1, (A1 - A0) * (B0 - B1), A0 * B0
fast_res = ((1 &lt;&lt; (2 * m)) + (1 &lt;&lt; m)) * P1 + (1 &lt;&lt; m) * P2 + ((1 &lt;&lt; m) + 1) * P3
print(f"5(c) 11*14: A1={A1}, A0={A0}, B1={B1}, B0={B0} | P1={P1}, P2={P2}, P3={P3} | fast={fast_res} == {a_num*b_num}")

print()
print("=== Exercise 6: Full-Length English Problem (cuongthai.com, hypothetical) ===")
total_6a = 9 ** 6
start_letter, end_2digits, both_6a = 5 * (9 ** 5), (9 ** 4) * (4 ** 2), 5 * (9 ** 3) * (4 ** 2)
print(f"6(a) Total=9^6={total_6a} | StartLetter OR End2Digits = {start_letter}+{end_2digits}-{both_6a} = {start_letter + end_2digits - both_6a}")
print(f"6(a) At least 1 digit = 9^6 - 5^6 = {total_6a} - {5**6} = {total_6a - 5**6}")
print(f"6(b) Quiz (&gt;=2 easy &amp; &gt;=1 hard): direct = 30 + 30 = {math.comb(5,2)*math.comb(3,2)+math.comb(5,3)*math.comb(3,1)} | complement = 70 - 5 - 5 = {math.comb(8,4)-5-5}")
q = {1: 2, 2: 4, 3: 7}
for n in range(4, 7):
    q[n] = q[n - 1] + q[n - 2] + q[n - 3]
bf_q6 = sum(1 for bits in itertools.product("01", repeat=6) if "111" not in "".join(bits))
print("6(c) Retry frames without '111' (q_1..q_6):", [q[i] for i in range(1, 7)], f"| brute force q_6 = {bf_q6}")
_, t_old = run_dnc(4, 2, 6, 2, 1, 10)
_, t_new = run_dnc(3, 2, 6, 1, 1, 10)
print(f"6(d) Old T(n)=4T(n/2)+6n^2 (Case 2 O(n^2 log n)): T(1024)={t_old:,}")
print(f"6(d) New T(n)=3T(n/2)+6n   (Case 3 O(n^1.5850)):  T(1024)={t_new:,} (speedup = {t_old / t_new:.2f}x)")

print()
print("=== Exercise 7: Advanced Integration (Counting &lt;-&gt; Recurrence &lt;-&gt; D&amp;C) ===")
for n in [6, 8]:
    rec = {1: 2, 2: 3}
    for i in range(3, n + 1):
        rec[i] = rec[i - 1] + rec[i - 2]
    comb_terms = [math.comb(n - k + 1, k) for k in range((n + 1) // 2 + 1)]
    bf = sum(1 for bits in itertools.product("01", repeat=n) if "00" not in "".join(bits))
    print(f"7(a) n={n}: recurrence={rec[n]} | gap-comb terms {comb_terms} -&gt; sum={sum(comb_terms)} | brute force={bf}")

val, n, results_7b = 2, 1, [(1, 2)]
for _ in range(6):
    n *= 2
    val = 4 * val + 3
    results_7b.append((n, val))
print("7(b) f(n) = 4f(n/2) + 3, f(1)=2 -&gt; 3n^2 - 1:", results_7b)
t_exp = [0, 1]
for n in range(2, 11):
    t_exp.append(2 * t_exp[n - 1] + 1)
print("7(c) T(n) = 2T(n-1) + 1 (n=1..10):", t_exp[1:], "| O(2^n), NOT divide-and-conquer")</code></pre>
<div class="out">=== Exercise 5: Divide-and-Conquer &amp; Master Theorem (Rosen 8.3) ===
5(a)(i)   f(n)=3f(n/2)+5n^2: a=3 &lt; 2^2=4 -&gt; Case 1 O(n^2) | f(1024)/n^2 = 18.9300
5(a)(ii)  f(n)=9f(n/3)+4n^2: a=9 = 3^2=9 -&gt; Case 2 O(n^2 log n) | f(2187)/(n^2*log3 n) = 4.1429
5(a)(iii) f(n)=8f(n/2)+7n^2: a=8 &gt; 2^2=4 -&gt; Case 3 O(n^3) | f(1024)/n^3 = 7.9932
5(a)(iv)  f(n)=5f(n/4)+6:    a=5 &gt; 4^0=1 -&gt; Case 3 O(n^(log_4 5)) ~= O(n^1.1610) | ratio = 2.4999
5(b)(i)  Backward from f(16)=145: f(8)=59, f(4)=25, f(2)=11, f(1)=5 | forward = 145
5(b)(ii) g(8) = -22 -&gt; 10 - 16*g(4) = -22 -&gt; g(4) = 2
5(c) 11*14: A1=2, A0=3, B1=3, B0=2 | P1=6, P2=1, P3=6 | fast=154 == 154

=== Exercise 6: Full-Length English Problem (cuongthai.com, hypothetical) ===
6(a) Total=9^6=531441 | StartLetter OR End2Digits = 295245+104976-58320 = 341901
6(a) At least 1 digit = 9^6 - 5^6 = 531441 - 15625 = 515816
6(b) Quiz (&gt;=2 easy &amp; &gt;=1 hard): direct = 30 + 30 = 60 | complement = 70 - 5 - 5 = 60
6(c) Retry frames without '111' (q_1..q_6): [2, 4, 7, 13, 24, 44] | brute force q_6 = 44
6(d) Old T(n)=4T(n/2)+6n^2 (Case 2 O(n^2 log n)): T(1024)=63,963,136
6(d) New T(n)=3T(n/2)+6n   (Case 3 O(n^1.5850)):  T(1024)=755,349 (speedup = 84.68x)

=== Exercise 7: Advanced Integration (Counting &lt;-&gt; Recurrence &lt;-&gt; D&amp;C) ===
7(a) n=6: recurrence=21 | gap-comb terms [1, 6, 10, 4] -&gt; sum=21 | brute force=21
7(a) n=8: recurrence=55 | gap-comb terms [1, 8, 21, 20, 5] -&gt; sum=55 | brute force=55
7(b) f(n) = 4f(n/2) + 3, f(1)=2 -&gt; 3n^2 - 1: [(1, 2), (2, 11), (4, 47), (8, 191), (16, 767), (32, 3071), (64, 12287)]
7(c) T(n) = 2T(n-1) + 1 (n=1..10): [1, 3, 7, 15, 31, 63, 127, 255, 511, 1023] | O(2^n), NOT divide-and-conquer</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Sai lầm đếm &amp; truy hồi khi đi làm thật (bảo mật, API, xác suất).</strong> (1) <em>Tự thu hẹp không gian khoá bằng quy định "tưởng là chặt":</em> cấm lặp chữ số trong mã PIN 4 số làm giảm gần một nửa công sức kẻ xấu phải dò vét cạn (từ <code>10<sup>4</sup> = 10,000</code> tụt xuống <code>P(10, 4) = 5,040</code>); luôn tính không gian khoá chính xác bằng Quy tắc nhân và bọc rate limit cho mã ngắn (học sâu ở <a href="/courses/applied-cryptography/learn?lessonSlug=crypto-1-4-do-an-toan">Applied Cryptography · 1.4 Mức an toàn &amp; Độ dài khoá</a>). (2) <em>Đẩy truy hồi hàm mũ lên production mà không dùng quy hoạch động:</em> viết thẳng đệ quy ngây thơ <code>q(n) = q(n-1) + q(n-2) + q(n-3)</code> khiến server treo ngay ở <code>n</code> vừa phải, trong khi vòng lặp 3 biến chỉ tốn <code>O(n)</code> thời gian và <code>O(1)</code> bộ nhớ (xem tiếp <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-1-nhap-mon">DSA Interview · 9.1 Quy hoạch động từ số 0</a>). (3) <em>Nối thẳng sang các môn kỳ sau ở FPTU:</em> mọi quy tắc đếm ở đây trở thành mẫu số <code>|S|</code> trong <a href="/academy/courses/statistics-and-probability">MAS291 (Xác suất Thống kê)</a>, còn Định lý thợ và sinh tổ hợp quay lui đi thẳng vào <a href="/academy/courses/data-structures-and-algorithms">CSD201</a> và <a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-2-to-hop">DSA Interview · 8.2 Tổ hợp</a>.</p></div>

<h3>🚀 Thử thách thêm</h3>
<p><em>Phần mở rộng tự chọn ngoài giáo trình MAD101 (KHÔNG thi trong PT1, PT2 hay Final Exam) dành cho bạn muốn vươn điểm cao hoặc chuẩn bị phỏng vấn thuật toán:</em></p>
<ol>
  <li><strong>Chia kẹo có cận trên bằng Bao hàm–loại trừ (Rosen 6.5 + 8.5):</strong> Đếm số nghiệm nguyên không âm của <code>x<sub>1</sub> + x<sub>2</sub> + x<sub>3</sub> = 12</code> thoả điều kiện <code>0 ≤ x<sub>i</sub> ≤ 5</code> với mọi <code>i</code>. Dùng bao hàm–loại trừ 3 tập để trừ các nghiệm vi phạm <code>x<sub>i</sub> ≥ 6</code> (<code>C(14, 2) − 3·C(8, 2) + 3·C(2, 2) = 91 − 84 + 3 = 10</code>) rồi tự viết vòng lặp Python kiểm vét cạn!</li>
  <li><strong>Phương trình đặc trưng vs Luỹ thừa ma trận (Rosen 8.2):</strong> Giải <code>a<sub>n</sub> = 5·a<sub>n−1</sub> − 6·a<sub>n−2</sub></code> (<code>a<sub>0</sub> = 1, a<sub>1</sub> = 4</code>) bằng nghiệm đặc trưng <code>r = 2, 3</code>, rồi tính <code>a<sub>1000</sub> mod (10<sup>9</sup> + 7)</code> chỉ trong <code>O(log n)</code> bước bằng nhân luỹ thừa ma trận 2×2 trên Python thuần.</li>
</ol>

<h3>🛠 Mốc dự án 6 — Thêm mô-đun Đếm, Tổ hợp &amp; Truy hồi vào <code>discrete-toolkit</code></h3>
<p><strong>Mốc 6 nằm ở đâu trong dự án xuyên suốt khoá:</strong> Theo syllabus MAD101 (FLM sylID 13144), bài <strong>Programming Assignment (10%)</strong> chấm chính thức <strong>LO3, LO4, LO7 và LO8 (FLM Chương 3, 4, 9 và 10)</strong>. Bổ sung mô-đun <code>src/counting_recurrence.py</code> vào <code>discrete-toolkit</code> ngay lúc này vừa khoá chắc kỹ năng thi CLO6 (đếm PT1 + truy hồi/Định lý thợ PT2), vừa trang bị sẵn bộ kiểm không gian khoá, đếm uỷ ban/lịch trình, nhân nhanh 4 bit và phân loại độ phức tạp chia để trị trước khi bạn sang Đồ thị (Mốc 7) và Cây (Mốc 8).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Bao hàm–loại trừ &amp; Khoá</span><span class="lz-d">Cài hàm đếm bội trên đoạn dùng <code>math.lcm</code> (hoặc, không cả hai, không số nào) cùng bộ đếm không gian mã/PIN.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tổ hợp có điều kiện</span><span class="lz-d">Cài bộ đếm nhóm/uỷ ban bằng phần bù với <code>math.comb</code> và kiểm chéo cỡ nhỏ bằng <code>itertools.combinations</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Truy hồi &amp; Định lý thợ</span><span class="lz-d">Viết bộ tính truy hồi vòng lặp <code>O(n)</code>, hàm phân loại 3 trường hợp Định lý thợ Rosen và nhân nhanh 3 phép nhân.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Test assert, README &amp; tag</span><span class="lz-d">Viết ≥ 8 kiểm thử <code>assert</code> trong <code>tests/test_milestone6.py</code>, cập nhật ánh xạ Chương 6 vào <code>README.md</code>, commit và gắn tag <code>milestone-6</code>.</span></div>
</div>

<p><strong>Yêu cầu bắt buộc của Mốc dự án 6:</strong></p>
<ol>
  <li>Tạo tệp <code>src/counting_recurrence.py</code> trong <code>discrete-toolkit</code> cài đặt: (a) bộ đếm bao hàm–loại trừ trên đoạn (<code>either</code>, <code>not_both</code>, <code>neither</code>), (b) bộ đếm hoán vị/tổ hợp &amp; nhóm có điều kiện, (c) bộ tính truy hồi bằng vòng lặp cho lịch trình/chuỗi của đề tài (tránh đệ quy hàm mũ), (d) hàm phân loại Định lý thợ Rosen 8.3 đủ 3 trường hợp, và (e) hàm nhân nhanh 4 bit 3 phép nhân của Rosen kiểm đủ cả 256 cặp.</li>
  <li>Tạo <code>tests/test_milestone6.py</code> chứa <strong>tối thiểu 8 kiểm thử <code>assert</code> tự động</strong> kiểm khớp vét cạn cỡ nhỏ, không gian khoá, phần bù chọn nhóm, dãy truy hồi, đủ 3 trường hợp Định lý thợ và nhân nhanh 4 bit.</li>
  <li>Cập nhật <code>README.md</code> ghi rõ Chương 6 ứng vào tính năng nào trong đề tài bạn đăng ký và câu lệnh chạy test Mốc 6.</li>
  <li><em>Nâng cao tuỳ chọn:</em> mở rộng hàm nhân nhanh Karatsuba đệ quy cho độ rộng bit bất kỳ và so số phép nhân con <code>3<sup>k</sup></code> với cách nhân cổ điển <code>4<sup>k</sup></code>.</li>
</ol>

<p><strong>🧭 Mốc dự án 6 nghĩa là gì với từng đề tài gợi ý ở Bài 0.5:</strong></p>
<table>
  <thead>
    <tr><th>Đề tài đã đăng ký</th><th>Phần bạn xây ở Mốc dự án 6</th></tr>
  </thead>
  <tbody>
    <tr><td>1. Bộ kiểm luật phân quyền RBAC</td><td>Đếm tổng số ánh xạ gán quyền (<code>|B|<sup>|A|</sup></code>), đếm hội đồng duyệt quyền có ít nhất 1 admin &amp; 1 auditor, và phân loại độ phức tạp đánh giá cây luật bằng Định lý thợ.</td></tr>
    <tr><td>2. Công cụ lập lịch thi không trùng giờ</td><td>Đếm lịch ca thi nhị phân không có hai ca cao điểm liền nhau (<code>11</code>), đếm tổ giám thị mỗi phòng theo ràng buộc vai trò, và phân tích truy hồi chia phòng thi bằng Định lý thợ.</td></tr>
    <tr><td>3. Bản đồ đường đi ký túc xá FPT (Dijkstra)</td><td>Đếm số tuyến nối đôi trực tiếp (<code>C(n, 2)</code>), lọc mã toà nhà theo vùng chia hết bằng bao hàm–loại trừ, và so sánh truy hồi chia lưới bản đồ bằng Định lý thợ Rosen.</td></tr>
    <tr><td>4. Nén văn bản bằng mã Huffman</td><td>Đếm không gian chuỗi bit độ dài cố định <code>2<sup>n</sup></code> so với mẫu chuỗi không chứa <code>111</code>, và đánh giá chi phí gộp bảng tần suất chia để trị bằng Định lý thợ.</td></tr>
    <tr><td>5. RSA đồ chơi mã hoá tin nhắn</td><td>Tính không gian vét cạn PIN/passphrase (có lặp vs không lặp), cài và kiểm nhân nhanh 3 phép nhân của Rosen trên khối số, so sánh <code>O(n<sup>1.5850</sup>)</code> với <code>O(n<sup>2</sup>)</code>.</td></tr>
    <tr><td>6. Bộ sinh mật khẩu &amp; không gian khoá</td><td>Mốc trung tâm của đề tài này! Tính chính xác không gian mật khẩu bằng bao hàm–loại trừ ("bắt đầu chữ cái HOẶC kết thúc 2 chữ số", "ít nhất 1 chữ số &amp; 1 ký tự đặc biệt") và kiểm chính sách cấm lặp không đếm trùng.</td></tr>
    <tr><td>7. Đề tài tự chọn</td><td>Tích hợp <code>src/counting_recurrence.py</code> (đếm tổ hợp, mô hình truy hồi và kiểm Định lý thợ gắn vào miền bài toán của bạn) kèm ≥ 8 <code>assert</code> xanh và ghi rõ trong <code>README.md</code>.</td></tr>
  </tbody>
</table>

<p><strong>▶️ Ví dụ tối thiểu chạy được — đề tài mẫu “Quản lý đặt phòng học nhóm thư viện FPTU” (cố ý tách khỏi 6 đề tài gợi ý, nối tiếp Mốc 2–5, số liệu giả định):</strong></p>
<p class="note-ct">Đề tài mẫu cho thấy đúng cấu trúc mô-đun và kỷ luật viết <code>assert</code> mà không làm lộ đáp án của 6 đề tài gợi ý. Toàn bộ chạy bằng thư viện chuẩn Python 3 (xem thêm <a href="/courses/python/learn?lessonSlug=py-2-1-ham">Python · 2.1 Hàm</a> và <a href="/courses/python/learn?lessonSlug=py-7-1-pytest-co-ban">7.1 pytest &amp; assert</a> nếu cần); output bên dưới chép nguyên văn từ lần chạy thật.</p>

<pre><code class="language-python"># Ví dụ tối thiểu cho Mốc dự án 6 (src/counting_recurrence.py + tests)
# Đề tài mẫu: Quản lý đặt phòng học nhóm thư viện FPTU (số liệu giả định)
import itertools
import math


def count_divisible_range(low, high, d):
    """Đếm số nguyên trong [low, high] chia hết cho d."""
    return (high // d) - ((low - 1) // d)


def count_booking_ids_ie(low, high, a, b):
    """Bao hàm–loại trừ: đếm mã đặt phòng trong [low, high] chia hết cho a hoặc b."""
    common = math.lcm(a, b)
    total = high - low + 1
    ca = count_divisible_range(low, high, a)
    cb = count_divisible_range(low, high, b)
    cab = count_divisible_range(low, high, common)
    either = ca + cb - cab
    return {"total": total, "either": either, "not_both": total - cab, "neither": total - either}


def count_room_committees(group_a, group_b, k):
    """Đếm nhóm học k sinh viên có &gt;=1 bạn thuộc group_a và &gt;=1 bạn thuộc group_b."""
    if k &lt; 2 or k &gt; group_a + group_b:
        return 0
    return math.comb(group_a + group_b, k) - math.comb(group_a, k) - math.comb(group_b, k)


def count_valid_slot_schedules(n):
    """Đếm lịch đặt phòng nhị phân dài n không có hai ca cao điểm liền nhau ('11')."""
    if n == 0:
        return 1
    if n == 1:
        return 2
    prev2, prev1 = 1, 2
    for _ in range(2, n + 1):
        prev2, prev1 = prev1, prev1 + prev2
    return prev1


def master_theorem_rosen(a, b, c, d):
    """Phân loại f(n) = a*f(n/b) + c*n^d theo Định lý thợ Rosen 8.3 (Định lý 2)."""
    bd = b ** d
    if a &lt; bd:
        return 1, f"O(n^{d})" if d &gt; 0 else "O(1)"
    if a == bd:
        if d == 0:
            return 2, "O(log n)"
        if d == 1:
            return 2, "O(n log n)"
        return 2, f"O(n^{d} log n)"
    exp = math.log(a, b)
    if abs(exp - round(exp)) &lt; 1e-9:
        return 3, f"O(n^{round(exp)})"
    return 3, f"O(n^{exp:.4f})"


def fast_mul_4bit(a_num, b_num):
    """Nhân nhanh 3 phép nhân Rosen 8.3 cho số nguyên không dấu 4 bit (m = 2)."""
    m = 2
    a1, a0 = a_num &gt;&gt; m, a_num &amp; 3
    b1, b0 = b_num &gt;&gt; m, b_num &amp; 3
    p1 = a1 * b1
    p2 = (a1 - a0) * (b0 - b1)
    p3 = a0 * b0
    return ((1 &lt;&lt; 4) + (1 &lt;&lt; 2)) * p1 + (1 &lt;&lt; 2) * p2 + ((1 &lt;&lt; 2) + 1) * p3


# === Bộ kiểm thử tự động Mốc 6 (8+ assert) ===
ie_res = count_booking_ids_ie(100, 399, 6, 10)
bf_either = sum(1 for x in range(100, 400) if x % 6 == 0 or x % 10 == 0)
assert ie_res["total"] == 300 and ie_res["either"] == bf_either == 70
assert ie_res["not_both"] == 290 and ie_res["neither"] == 230

pin_space = math.perm(26, 3) * math.perm(10, 2)
assert pin_space == 15600 * 90 == 1_404_000

team_ways = count_room_committees(5, 4, 4)
assert team_ways == 120

sched_6 = count_valid_slot_schedules(6)
bf_sched_6 = sum(1 for s in itertools.product("01", repeat=6) if "11" not in "".join(s))
assert sched_6 == bf_sched_6 == 21

assert master_theorem_rosen(3, 2, 5, 2) == (1, "O(n^2)")
assert master_theorem_rosen(2, 2, 1, 1) == (2, "O(n log n)")
assert master_theorem_rosen(3, 2, 4, 1) == (3, "O(n^1.5850)")

for x in range(16):
    for y in range(16):
        assert fast_mul_4bit(x, y) == x * y

print("Milestone 6 demo — FPTU Library Room Booking (hypothetical numbers)")
print("1. Booking IDs [100, 399] div by 6 or 10:", ie_res)
print(f"2. Access PIN keyspace (3 distinct letters + 2 distinct digits): {pin_space:,}")
print("3. 4-student mixed teams (5 SE + 4 AI, &gt;=1 each):", team_ways)
print("4. Valid 6-slot schedules without '11':", sched_6)
print("5. Master Theorem checks:", master_theorem_rosen(3, 2, 5, 2), "|", master_theorem_rosen(2, 2, 1, 1), "|", master_theorem_rosen(3, 2, 4, 1))
print(f"6. fast_mul_4bit verified on all 256 pairs (e.g., 13*14 = {fast_mul_4bit(13, 14)})")
print("ALL 8+ MILESTONE 6 ASSERTIONS PASSED!")</code></pre>
<div class="out">Milestone 6 demo — FPTU Library Room Booking (hypothetical numbers)
1. Booking IDs [100, 399] div by 6 or 10: {'total': 300, 'either': 70, 'not_both': 290, 'neither': 230}
2. Access PIN keyspace (3 distinct letters + 2 distinct digits): 1,404,000
3. 4-student mixed teams (5 SE + 4 AI, &gt;=1 each): 120
4. Valid 6-slot schedules without '11': 21
5. Master Theorem checks: (1, 'O(n^2)') | (2, 'O(n log n)') | (3, 'O(n^1.5850)')
6. fast_mul_4bit verified on all 256 pairs (e.g., 13*14 = 182)
ALL 8+ MILESTONE 6 ASSERTIONS PASSED!</div>

<div class="callout ok"><p><strong>🎯 Đạt khi (Mốc dự án 6):</strong></p>
<ul>
  <li><code>src/counting_recurrence.py</code> chạy sạch bằng thư viện chuẩn Python 3 (không dùng gói ngoài).</li>
  <li><code>python3 tests/test_milestone6.py</code> xanh ≥ 8 phép kiểm <code>assert</code> phủ đủ bao hàm–loại trừ với <code>lcm</code>, không gian khoá chỉnh hợp, phần bù chọn nhóm, đếm lịch trình truy hồi kiểm chéo vét cạn, đủ 3 trường hợp Định lý thợ và nhân nhanh 4 bit.</li>
  <li><code>README.md</code> trình bày rõ Chương 6 nối với đề tài bạn chọn như thế nào và bạn đã commit + gắn tag <code>milestone-6</code>.</li>
</ul></div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Bao hàm–loại trừ (Tính tay trước):</strong> Trong đoạn <code>[1, 240]</code> có bao nhiêu số nguyên dương chia hết cho <strong>4 hoặc 6</strong>, và bao nhiêu số <strong>không chia hết cho số nào</strong> trong 4 và 6? <em>(Mục tiêu: <code>80</code> và <code>160</code>; nhớ <code>lcm(4, 6) = 12</code>!)</em></li>
    <li><strong>Uỷ ban &amp; Nhị thức (Tính tay trước):</strong> Từ 4 bạn nam và 3 bạn nữ, có bao nhiêu đội 3 người gồm ít nhất 1 nam và ít nhất 1 nữ? Tìm thêm hệ số của <code>x<sup>3</sup>y<sup>2</sup></code> trong <code>(2x − y)<sup>5</sup></code>. <em>(Mục tiêu: <code>30</code> và <code>80</code>.)</em></li>
    <li><strong>Truy hồi bậc 2 (Tính tay trước):</strong> Cho <code>u<sub>0</sub> = 2</code>, <code>u<sub>1</sub> = 5</code> và <code>u<sub>n</sub> = 3·u<sub>n−1</sub> − 2·u<sub>n−2</sub></code>, tính <code>u<sub>2</sub>, u<sub>3</sub>, u<sub>4</sub>, u<sub>5</sub></code> rồi đối chiếu với công thức đóng <code>3·2<sup>n</sup> − 1</code>. <em>(Mục tiêu: <code>u<sub>5</sub> = 95</code>.)</em></li>
    <li><strong>Định lý thợ &amp; Lùi ngược (Tính tay trước, rồi chạy Python):</strong> Phân loại <code>T(n) = 4·T(n / 2) + 5n</code> bằng Định lý thợ Rosen, và lùi ngược từ <code>h(16) = 158</code> cho <code>h(n) = 2·h(n / 2) + n + 2</code> để tìm <code>h(1)</code>. Chạy đoạn Python dưới đây để đối chiếu từng con số.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả bốn đáp số tính tay khớp 100% với output Python bên dưới — <code>80 / 160</code>, <code>30 / 80</code>, <code>u<sub>5</sub> = 95</code>, <code>Trường hợp 3 O(n<sup>2</sup>)</code> và <code>h(1) = 4</code>.</p>
</div>

<pre><code class="language-python">import math

print("=== Practice (15-20 min) Verification ===")
# Bước 1: Bao hàm–loại trừ trên [1, 240] chia hết cho 4 hoặc 6 (lcm = 12)
c4 = 240 // 4
c6 = 240 // 6
c12 = 240 // math.lcm(4, 6)
p1_or = c4 + c6 - c12
p1_neither = 240 - p1_or
assert p1_or == 80 and p1_neither == 160
print(f"Step 1: [1, 240] div by 4 or 6 = {c4} + {c6} - {c12} = {p1_or} | neither = {p1_neither}")

# Bước 2: Đội 3 người từ 4 nam + 3 nữ (&gt;=1 mỗi bên) + hệ số x^3*y^2 trong (2x - y)^5
p2_comm = math.comb(7, 3) - math.comb(4, 3) - math.comb(3, 3)
p2_coef = math.comb(5, 2) * (2 ** 3) * ((-1) ** 2)
assert p2_comm == 30 and p2_coef == 80
print(f"Step 2: Committee (&gt;=1 each) = 35 - 4 - 1 = {p2_comm} | coeff of x^3*y^2 in (2x - y)^5 = {p2_coef}")

# Bước 3: Truy hồi u_0 = 2, u_1 = 5, u_n = 3*u_{n-1} - 2*u_{n-2} tới u_5
u = [2, 5]
for n in range(2, 6):
    u.append(3 * u[n - 1] - 2 * u[n - 2])
for n in range(6):
    assert u[n] == 3 * (2 ** n) - 1
print(f"Step 3: u_0..u_5 = {u} | u_5 = {u[5]} (closed form 3*2^n - 1)")

# Bước 4: Định lý thợ T(n) = 4*T(n/2) + 5n -&gt; TH3 O(n^2) &amp; lùi ngược h(16) = 158
h16 = 158
h8 = (h16 - (16 + 2)) // 2
h4 = (h8 - (8 + 2)) // 2
h2 = (h4 - (4 + 2)) // 2
h1 = (h2 - (2 + 2)) // 2
assert (h8, h4, h2, h1) == (70, 30, 12, 4)
print(f"Step 4: T(n)=4T(n/2)+5n -&gt; a=4 &gt; 2^1=2 -&gt; Case 3 O(n^2) | h(16)=158 -&gt; h(8)={h8}, h(4)={h4}, h(2)={h2}, h(1)={h1}")</code></pre>
<div class="out">=== Practice (15-20 min) Verification ===
Step 1: [1, 240] div by 4 or 6 = 60 + 40 - 20 = 80 | neither = 160
Step 2: Committee (&gt;=1 each) = 35 - 4 - 1 = 30 | coeff of x^3*y^2 in (2x - y)^5 = 80
Step 3: u_0..u_5 = [2, 5, 11, 23, 47, 95] | u_5 = 95 (closed form 3*2^n - 1)
Step 4: T(n)=4T(n/2)+5n -&gt; a=4 &gt; 2^1=2 -&gt; Case 3 O(n^2) | h(16)=158 -&gt; h(8)=70, h(4)=30, h(2)=12, h(1)=4</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Product &amp; Sum Rules (Quy tắc nhân &amp; cộng)</span><span class="v">Nhân số cách ở các bước nối tiếp (<code>n<sub>1</sub>·n<sub>2</sub></code>); cộng số cách ở các trường hợp đôi một rời nhau (<code>n<sub>1</sub> + n<sub>2</sub></code>).</span></div>
  <div class="kv"><span class="k">Inclusion–Exclusion (Bao hàm–loại trừ)</span><span class="v"><code>|A ∪ B| = |A| + |B| − |A ∩ B|</code> — trừ phần giao bị đếm lặp hai lần (như bội của <code>lcm(a, b)</code>).</span></div>
  <div class="kv"><span class="k">Division Rule (Quy tắc chia)</span><span class="v">Chia kết quả thô cho <code>d</code> khi mọi cấu hình thật bị đếm lặp đúng <code>d</code> lần bằng nhau (như bàn tròn <code>n! / n = (n − 1)!</code>).</span></div>
  <div class="kv"><span class="k">Permutation vs Combination (Hoán vị vs Tổ hợp)</span><span class="v"><code>P(n, r) = n!/(n − r)!</code> khi thứ tự quan trọng; <code>C(n, r) = n!/(r!(n − r)!)</code> khi chọn tập con không xét thứ tự.</span></div>
  <div class="kv"><span class="k">Binomial Theorem (Nhị thức Newton)</span><span class="v">Khai triển <code>(x + y)<sup>n</sup> = Σ<sub>j=0..n</sub> C(n, j)·x<sup>n−j</sup>·y<sup>j</sup></code>; luôn giữ dấu trừ bên trong cơ số khi tính hệ số.</span></div>
  <div class="kv"><span class="k">Recurrence relation (Hệ thức truy hồi)</span><span class="v">Phương trình biểu diễn <code>a<sub>n</sub></code> theo các số hạng trước kèm điều kiện đầu; đổi điều kiện đầu là ra dãy khác hẳn.</span></div>
  <div class="kv"><span class="k">Divide-and-conquer recurrence (Truy hồi chia để trị)</span><span class="v"><code>f(n) = a·f(n / b) + g(n)</code> mô tả thuật toán tách bài toán cỡ <code>n</code> thành <code>a</code> bài con cỡ <code>n / b</code> cộng chi phí gộp <code>g(n)</code>.</span></div>
  <div class="kv"><span class="k">Master Theorem (Định lý thợ — Rosen 8.3)</span><span class="v">Phân loại <code>f(n) = a·f(n / b) + c·n<sup>d</sup></code> thành 3 trường hợp dựa trên phép so sánh <code>a</code> với <code>b<sup>d</sup></code> (không phải với <code>b</code>).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Chương 6 phủ trọn CLO6 qua HAI kỳ Progress Test: <strong>6.2–6.3</strong> (đếm cơ bản, bao hàm–loại trừ, <code>P(n,r)</code>/<code>C(n,r)</code>) thi ở <strong>PT1 &amp; A1</strong>, còn <strong>6.4–6.5</strong> (mô hình truy hồi, bung ngược, chia để trị, Định lý thợ Rosen) thi ở <strong>PT2 &amp; A2</strong> — và cả bốn phần cùng góp mặt trong Final Exam.</li>
  <li>Luôn rút gọn phần tử trùng trong tập hợp trước khi đếm hàm, dùng <code>lcm(a, b)</code> cho bội chung, và đọc thật kỹ để phân biệt <em>not divisible by both</em> với <em>divisible by neither</em>.</li>
  <li>Tuyệt đối tránh bẫy chọn mỗi nhóm một người rồi nhân tổ hợp phần còn lại trên bài uỷ ban — hãy dùng phần bù hoặc chia trường hợp rời nhau, rồi kiểm cỡ nhỏ bằng vét cạn Python.</li>
  <li>Khi làm bài truy hồi, khoá chặt điều kiện đầu và chỉ số lệch (<code>n − 2</code> so với <code>n</code>); khi bung tay đoán ra công thức đóng, nhớ chứng minh lại bằng quy nạp toán học.</li>
  <li>Khi dùng Định lý thợ Rosen, luôn so <code>a</code> với <code>b<sup>d</sup></code> (nhớ <code>d = 0</code> khi <code>g(n)</code> là hằng số) và không áp dụng cho truy hồi trừ dần <code>T(n − 1)</code> hay <code>g(n)</code> không phải đa thức.</li>
  <li><strong>Bước tiếp theo:</strong> Kiểm tốc độ bấm giờ với <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-7-quiz">Kiểm tra Chương 6 (Bài 6.7)</a>, luyện đề PT/FE thật tại <a href="/exam?course=MAD101&amp;kind=PT">Phòng thi MAD101</a>, rồi chuyển sang <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d7-2-thuat-ngu-do-thi">Chương 7 — Đồ thị (Bài 7.2)</a>.</li>
</ul>

<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-7-quiz">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Bài 6.7 — Kiểm tra Chương 6 (8 câu kiểu PT1/PT2/FE)</span><span class="lc-sub">Tự kiểm trọn bộ 4 phần của Chương 6 dưới đồng hồ 12 phút ngay sau khi xong Lab.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101&amp;kind=FE">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAD101 — Luyện đề Final Exam &amp; PT</span><span class="lc-sub">Luyện các đề MAD101 thật bấm giờ với đầy đủ câu đếm, tổ hợp, truy hồi và chia để trị.</span></span>
</a>
<a class="link-card" href="/academy/courses/statistics-and-probability">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Academy MAS291 — Xác suất &amp; Thống kê</span><span class="lc-sub">Thấy ngay cách mọi quy tắc nhân, chỉnh hợp và tổ hợp ở Chương 6 trở thành nền móng của xác suất rời rạc.</span></span>
</a>
<a class="link-card" href="/courses/dsa-interview/learn?lessonSlug=dsa-0-1-big-o">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">DSA Interview · 0.1 — Big-O dùng được để suy luận</span><span class="lc-sub">Đem Định lý thợ và tư duy truy hồi chia để trị vào phân tích thuật toán trong phỏng vấn lập trình.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/itertools.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Python 3 — itertools</span><span class="lc-sub">Tra cứu product, permutations, combinations — cách nhanh nhất để kiểm vét cạn mọi công thức đếm.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Bài giảng và bài tập miễn phí về đếm, tổ hợp, hệ thức truy hồi và phân tích chia để trị.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.7 — Chapter 6 quiz|||6.7 — Kiểm tra Chương 6",
      slug: "mad101-d6-7-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu trắc nghiệm PT1/PT2/FE phủ trọn Chương 6: đếm hàm và đơn ánh, bao hàm–loại trừ, chuỗi chữ số, chọn uỷ ban, truy hồi bậc 2, chuỗi bit chứa 00, Định lý thợ và tính ngược chia để trị.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAD101 · Chapter 6 · Quiz 6.7 · Rosen 6.1, 6.3–6.4, 8.1, 8.3 · FLM 5.1 (Sessions 15–16, PT1) &amp; 7.1, 7.3 (Sessions 35–36, PT2)</span>
<h2>Check what stuck across counting principles, combinatorics, recurrences and divide-and-conquer</h2>
<p class="lead">Eight PT1/PT2/FE-style multiple-choice questions covering all of Chapter 6 (CLO6) in 12 minutes. The questions follow the exact order of Lessons 6.2 through 6.5 — work out every set cardinality, inclusion–exclusion bound, digit string, committee count, recurrence sequence, complement, Master Theorem case, and backward divide-and-conquer trace on paper first, and only verify with Python after you submit.</p>
<div class="callout ok"><strong>Target: ≥ 7/8.</strong> Remember the FPTU exam split: <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">Lesson 6.2 (Basic Counting)</a> and <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-3-hoan-vi-to-hop">Lesson 6.3 (Permutations &amp; Combinations)</a> are tested in <strong>Progress Test 1</strong> (Session 18), while <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-4-he-thuc-truy-hoi">Lesson 6.4 (Recurrence Relations)</a> and <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-5-chia-de-tri">Lesson 6.5 (Divide-and-Conquer &amp; Master Theorem)</a> are tested in <strong>Progress Test 2</strong> (Session 38) — and all four return together on the Final Exam. Every distractor here mirrors a real exam slip (forgetting to deduplicate set elements or reversing <code>|B|<sup>|A|</sup></code>, plugging <code>a·b</code> instead of <code>lcm(a, b)</code> or <code>L</code> instead of <code>L − 1</code>, confusing <code>P(n, r)</code> with <code>C(n, r)</code> or banning leading zeros in a digit string, double-counting committees by pre-picking one from each group, slipping on a shifted exponent or minus sign in a recurrence, picking the wrong initial conditions or forgetting the complement for bit strings, comparing <code>a</code> against <code>b</code> instead of <code>b<sup>d</sup></code> in Rosen's Master Theorem, or stopping one step early when unwinding <code>f(n)</code> back to <code>f(1)</code>). After passing this quiz, advance to <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d7-2-thuat-ngu-do-thi">Chapter 7 — Lesson 7.2 (Graph Models &amp; Terminology)</a>. To apply Chapter 6 further, pair combinatorics with <a href="/academy/courses/statistics-and-probability">MAS291 (Statistics &amp; Probability)</a> and <a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-2-to-hop">Coding Interview Prep — 8.2 Combinations &amp; Backtracking</a>, and carry recurrences and Master Theorem into <a href="/academy/courses/data-structures-and-algorithms">CSD201 (Data Structures &amp; Algorithms)</a> and <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-1-nhap-mon">Coding Interview Prep — 9.1 Dynamic Programming</a>.</div>

<h3>Self-check before you start</h3>
<ul>
  <li>I can deduplicate sets with nested or repeated elements before counting, compute total functions <code>|B|<sup>|A|</sup></code> and one-to-one functions <code>P(|B|, |A|)</code> cleanly, and immediately recognize when <code>|A| &gt; |B|</code> forces 0 one-to-one functions (Lesson 6.2).</li>
  <li>I can apply the Subtraction Rule (inclusion–exclusion for two sets) and closed-interval counting <code>⌊R / d⌋ − ⌊(L − 1) / d⌋</code> using <code>lcm(a, b)</code> for intersections — never <code>a · b</code> when <code>gcd(a, b) &gt; 1</code> (Lesson 6.2).</li>
  <li>I can tell ordered <code>P(n, r)</code> from unordered <code>C(n, r)</code> with the swap test, distinguish a <em>string of digits</em> (leading <code>0</code> allowed) from a <em>positive integer</em>, and count strings with exactly <code>k</code> occurrences via <code>C(n, k) · (b − 1)<sup>n−k</sup></code> (Lesson 6.3).</li>
  <li>I can count committees with "at least one from each group" constraints via clean complement subtraction or disjoint case sums — never falling into the pre-picking double-count trap — and expand binomial terms with signs intact (Lesson 6.3).</li>
  <li>I can step through a nonhomogeneous second-order recurrence with shifted exponents (like <code>c<sup>n−2</sup></code>) without sign or index slips, match classic models (bit strings avoiding <code>00</code>, staircases, Fibonacci rabbits) to their exact initial conditions, and take complements when asked for "contains" instead of "avoids" (Lesson 6.4).</li>
  <li>I can classify <code>f(n) = a · f(n / b) + c · n<sup>d</sup></code> into the three cases of Rosen's Master Theorem by comparing <code>a</code> against <code>b<sup>d</sup></code> (not <code>b</code>) while keeping the right logarithm base <code>log<sub>b</sub> a</code>, and unwind a divide-and-conquer recurrence backward from <code>f(b<sup>k</sup>)</code> all the way to <code>f(1)</code> without stopping early (Lesson 6.5).</li>
</ul>

<h3>Chapter 6 map at a glance</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Lesson 6.2 · Q1–Q2</span>
    <span class="lz-t">Basic counting principles</span>
    <span class="lz-d">Deduplicate sets first, map domain to codomain (<code>|B|<sup>|A|</sup></code> and <code>P(|B|, |A|)</code>), and pair inclusion–exclusion with <code>lcm(a, b)</code> plus the inclusive bound <code>⌊R / d⌋ − ⌊(L − 1) / d⌋</code>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 6.3 · Q3–Q4</span>
    <span class="lz-t">Permutations &amp; combinations</span>
    <span class="lz-d">Choose <code>C(n, k)</code> when positions of identical digits are unordered, exclude the fixed digit from the remaining slots, and solve "at least one" committees by complement or disjoint cases instead of pre-picking.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 6.4 · Q5–Q6</span>
    <span class="lz-t">Recurrence relations</span>
    <span class="lz-d">Write out <code>n = 2, 3, …</code> line by line with the exact exponent shift and signs; lock in the exact initial conditions (<code>a<sub>1</sub> = 2, a<sub>2</sub> = 3</code> for bit strings without <code>00</code>) and subtract from <code>2<sup>n</sup></code> when asked for "contains".</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 6.5 · Q7–Q8</span>
    <span class="lz-t">Divide-and-conquer &amp; Master Theorem</span>
    <span class="lz-d">Identify <code>(a, b, d)</code>, compare <code>a</code> vs <code>b<sup>d</sup></code> for the three Rosen cases (<code>O(n<sup>d</sup>)</code>, <code>O(n<sup>d</sup> log n)</code>, <code>O(n<sup>log<sub>b</sub> a</sup>)</code>), and count all <code>k</code> division steps when reversing from <code>n = b<sup>k</sup></code> down to <code>1</code>.</span>
  </div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — The five fastest ways to lose points on Chapter 6 quizzes.</strong> (1) Counting duplicate elements inside a set or flipping domain and codomain (for a separate illustrative pair with <code>|A| = 2</code> and <code>|B| = 5</code>, functions <code>A → B</code> number <code>5<sup>2</sup> = 25</code> and one-to-one functions number <code>P(5, 2) = 20</code> — never <code>2<sup>5</sup></code>); (2) replacing <code>lcm(a, b)</code> by <code>a · b</code> or subtracting <code>⌊L / d⌋</code> instead of <code>⌊(L − 1) / d⌋</code> on an inclusive interval (for example, <code>lcm(4, 6) = 12</code>, not <code>24</code>, and if <code>L</code> itself is divisible by <code>d</code> then subtracting <code>⌊L / d⌋</code> drops <code>L</code> by 1); (3) falling for the committee pre-pick trap — e.g., picking 3 people from 3 Backend + 2 Frontend with at least 1 Backend via <code>C(3, 1) · C(4, 2) = 18</code> exceeds the total <code>C(5, 3) = 10</code> because multi-Backend teams are counted multiple times — or confusing a <em>string of digits</em> (leading zero allowed) with a <em>positive integer</em>; (4) mixing up initial conditions across three sequences that share <code>x<sub>n</sub> = x<sub>n−1</sub> + x<sub>n−2</sub></code> (Fibonacci rabbits start <code>1, 1</code>; staircases start <code>1, 2</code>; bit strings avoiding <code>00</code> start <code>2, 3</code>) or misreading a shifted term like <code>3<sup>n−2</sup></code> as <code>3<sup>n</sup></code>; and (5) comparing <code>a</code> against <code>b</code> instead of <code>b<sup>d</sup></code> in Rosen's Master Theorem (for example, in <code>f(n) = 4·f(n / 2) + 3</code>, the constant <code>3 = 3·n<sup>0</sup></code> has <code>d = 0</code> so <code>b<sup>d</sup> = 1 &lt; 4</code> giving <code>O(n<sup>2</sup>)</code>, whereas in <code>f(n) = 4·f(n / 2) + n<sup>2</sup></code> we have <code>b<sup>d</sup> = 4 = a</code> giving <code>O(n<sup>2</sup> log n)</code>) or stopping one step early when unwinding <code>f(b<sup>k</sup>)</code> back to <code>f(1)</code>. Pause 5 seconds to check these five traps before locking in each answer.</p></div>

<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-6-lab">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Lesson 6.6 — Chapter 6 Exercises &amp; Project Milestone 6</span><span class="lc-sub">Score below 7/8? Revisit the 7 worked Assignment-style problems, 3-tier hints, and Python checks before retaking this quiz.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d7-2-thuat-ngu-do-thi">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next chapter: Lesson 7.2 — Graph Models &amp; Terminology</span><span class="lc-sub">Start Chapter 7 (FLM 9.1, Sessions 39–48, CLO7) with graph classification, vertex degrees, and the Handshaking Theorem.</span></span>
</a>
<a class="link-card" href="/courses/dsa-interview/learn?lessonSlug=dsa-9-1-nhap-mon">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Go deeper: Coding Interview Prep — 9.1 Dynamic Programming Intro</span><span class="lc-sub">Turn Chapter 6 recurrence relations straight into O(n) memoization and tabulation solutions for coding interviews.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101&amp;kind=PT">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">MAD101 Exam Room — Practice real PT1 &amp; PT2 sets</span><span class="lc-sub">Drill under timed exam conditions (15 questions / 30 min): PT1 covers counting (6.2–6.3) and PT2 covers recurrences &amp; divide-and-conquer (6.4–6.5).</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101&amp;kind=FE">
  <span class="lc-ico">🏁</span>
  <span class="lc-body"><span class="lc-title">MAD101 Exam Room — Full Final Exam (FE) practice</span><span class="lc-sub">Practice full 50-question / 60-minute FE papers where all four Chapter 6 topics appear together alongside the rest of the syllabus.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Free MIT lecture notes and problem sets covering counting rules, permutations, combinations, recurrences, and divide-and-conquer analysis.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAD101 · Chương 6 · Kiểm tra 6.7 · Rosen 6.1, 6.3–6.4, 8.1, 8.3 · FLM 5.1 (Buổi 15–16, PT1) &amp; 7.1, 7.3 (Buổi 35–36, PT2)</span>
<h2>Kiểm tra độ chắc tay toàn Chương 6: nguyên lý đếm, tổ hợp, truy hồi và chia để trị</h2>
<p class="lead">Tám câu trắc nghiệm kiểu đề PT1/PT2/FE thật phủ trọn Chương 6 (CLO6) trong 12 phút. Các câu xếp đúng thứ tự từ Bài 6.2 đến Bài 6.5 — hãy tự tính từng lực lượng tập hợp, mốc bao hàm–loại trừ, chuỗi chữ số, số cách chọn uỷ ban, dãy truy hồi, phần bù, trường hợp Định lý thợ và chuỗi lùi ngược chia để trị trên giấy trước, chỉ mở Python kiểm lại sau khi đã nộp bài.</p>
<div class="callout ok"><strong>Mục tiêu: đạt ≥ 7/8 câu.</strong> Nhớ đúng lịch tách thi của FPTU: <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">Bài 6.2 (Nguyên lý đếm cơ bản)</a> và <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-3-hoan-vi-to-hop">Bài 6.3 (Hoán vị &amp; Tổ hợp)</a> thi ở <strong>Progress Test 1</strong> (Buổi 18), còn <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-4-he-thuc-truy-hoi">Bài 6.4 (Hệ thức truy hồi)</a> và <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-5-chia-de-tri">Bài 6.5 (Chia để trị &amp; Định lý thợ)</a> thi ở <strong>Progress Test 2</strong> (Buổi 38) — và cả bốn mảng đều gặp lại trong Final Exam. Mọi phương án nhiễu ở đây đều mô phỏng lỗi mất điểm thật trong phòng thi (quên bỏ phần tử trùng trong tập hoặc viết ngược <code>|B|<sup>|A|</sup></code>, thay <code>a·b</code> thay vì <code>lcm(a, b)</code> hoặc trừ <code>L</code> thay vì <code>L − 1</code>, nhầm <code>P(n, r)</code> với <code>C(n, r)</code> hay cấm số 0 ở đầu khi đề hỏi chuỗi chữ số, đếm trùng uỷ ban do chọn trước 1 người mỗi nhóm, lệch số mũ hay sai dấu trừ khi tính truy hồi, nhầm điều kiện đầu hoặc quên lấy phần bù cho chuỗi bit, so <code>a</code> với <code>b</code> thay vì <code>b<sup>d</sup></code> trong Định lý thợ của Rosen, hoặc dừng sớm 1 bước khi lùi ngược <code>f(n)</code> về <code>f(1)</code>). Vượt mốc bài này xong, bạn chuyển tiếp sang <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d7-2-thuat-ngu-do-thi">Chương 7 — Bài 7.2 (Mô hình &amp; Thuật ngữ đồ thị)</a>. Để đi xa hơn với kiến thức Chương 6, bạn nối phần đếm–tổ hợp sang môn <a href="/academy/courses/statistics-and-probability">MAS291 (Xác suất thống kê)</a> và khoá Courses <a href="/courses/dsa-interview/learn?lessonSlug=dsa-8-2-to-hop">Coding Interview Prep — 8.2 Tổ hợp &amp; Quay lui</a>, đồng thời mang truy hồi và Định lý thợ sang <a href="/academy/courses/data-structures-and-algorithms">CSD201 (Cấu trúc dữ liệu &amp; Giải thuật)</a> cùng <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-1-nhap-mon">Coding Interview Prep — 9.1 Nhập môn Quy hoạch động</a>.</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
  <li>Tôi làm được việc loại sạch phần tử trùng (kể cả tập lồng nhau) trước khi đếm lực lượng, tính chính xác tổng số hàm <code>|B|<sup>|A|</sup></code> và số đơn ánh (one-to-one) <code>P(|B|, |A|)</code>, đồng thời nhận ra ngay 0 đơn ánh khi <code>|A| &gt; |B|</code> (Bài 6.2).</li>
  <li>Tôi làm được việc áp dụng Quy tắc trừ (bao hàm–loại trừ hai tập) và công thức đoạn đóng (inclusive interval) <code>⌊R / d⌋ − ⌊(L − 1) / d⌋</code> dùng bội chung nhỏ nhất <code>lcm(a, b)</code> cho phần giao — không bao giờ thay bừa bằng <code>a · b</code> khi <code>gcd(a, b) &gt; 1</code> (Bài 6.2).</li>
  <li>Tôi làm được việc phân biệt chỉnh hợp có thứ tự <code>P(n, r)</code> với tổ hợp không thứ tự <code>C(n, r)</code> bằng phép thử đổi chỗ, tách bạch <em>chuỗi chữ số</em> (string of digits — được bắt đầu bằng <code>0</code>) với <em>số nguyên dương</em>, và đếm chuỗi chứa đúng <code>k</code> ký tự cố định bằng <code>C(n, k) · (b − 1)<sup>n−k</sup></code> (Bài 6.3).</li>
  <li>Tôi làm được việc đếm uỷ ban có ràng buộc "ít nhất 1 người mỗi nhóm" (at least one from each group) bằng trừ phần bù hoặc cộng các trường hợp rời nhau — tuyệt đối né bẫy chọn trước 1 người mỗi nhóm gây đếm trùng — và tìm đúng hệ số Nhị thức Newton giữ nguyên dấu (Bài 6.3).</li>
  <li>Tôi làm được việc tính từng bước hệ thức truy hồi bậc 2 không thuần nhất có mũ lệch (như <code>c<sup>n−2</sup></code>) không sai dấu hay lệch chỉ số, gắn đúng điều kiện đầu cho từng mô hình kinh điển (chuỗi bit tránh <code>00</code>, cầu thang, thỏ Fibonacci) và lấy phần bù từ <code>2<sup>n</sup></code> khi đề hỏi "có chứa" (Bài 6.4).</li>
  <li>Tôi làm được việc phân loại <code>f(n) = a · f(n / b) + c · n<sup>d</sup></code> vào đúng 3 trường hợp Định lý thợ (Master Theorem) của Rosen bằng cách so <code>a</code> với <code>b<sup>d</sup></code> (không phải với <code>b</code>) và giữ đúng cơ số <code>log<sub>b</sub> a</code>, cũng như lùi ngược hệ thức chia để trị từ <code>f(b<sup>k</sup>)</code> về tận <code>f(1)</code> mà không dừng sớm hay sai dấu (Bài 6.5).</li>
</ul>

<h3>Ôn nhanh mạch Chương 6</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Bài 6.2 · Câu 1–2</span>
    <span class="lz-t">Nguyên lý đếm cơ bản</span>
    <span class="lz-d">Rút gọn tập hợp trước khi đếm, giữ đúng chiều miền → đối miền (<code>|B|<sup>|A|</sup></code> và <code>P(|B|, |A|)</code>), và ghép bao hàm–loại trừ với <code>lcm(a, b)</code> cùng mốc đoạn đóng <code>⌊R / d⌋ − ⌊(L − 1) / d⌋</code>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 6.3 · Câu 3–4</span>
    <span class="lz-t">Hoán vị &amp; Tổ hợp</span>
    <span class="lz-d">Dùng <code>C(n, k)</code> khi chọn vị trí cho các chữ số giống hệt nhau, loại chữ số đã chốt khỏi các ô còn lại, và giải uỷ ban "ít nhất 1" bằng phần bù hoặc chia trường hợp rời nhau thay vì chọn trước.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 6.4 · Câu 5–6</span>
    <span class="lz-t">Hệ thức truy hồi</span>
    <span class="lz-d">Tính tay từng dòng <code>n = 2, 3, …</code> giữ chắc mũ lệch và dấu trừ; chốt đúng cặp điều kiện đầu (<code>a<sub>1</sub> = 2, a<sub>2</sub> = 3</code> cho chuỗi bit tránh <code>00</code>) rồi lấy <code>2<sup>n</sup> − a<sub>n</sub></code> nếu đề hỏi "có chứa".</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 6.5 · Câu 7–8</span>
    <span class="lz-t">Chia để trị &amp; Định lý thợ</span>
    <span class="lz-d">Đọc chuẩn bộ ba <code>(a, b, d)</code>, so <code>a</code> với <code>b<sup>d</sup></code> để chọn 1 trong 3 trường hợp Rosen (<code>O(n<sup>d</sup>)</code>, <code>O(n<sup>d</sup> log n)</code>, <code>O(n<sup>log<sub>b</sub> a</sup>)</code>), và đếm đủ cả <code>k</code> bước chia khi lùi ngược từ <code>n = b<sup>k</sup></code> về <code>1</code>.</span>
  </div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Năm lỗi mất điểm nhanh nhất trong bài kiểm tra Chương 6.</strong> (1) Quên bỏ phần tử trùng trong tập hoặc viết ngược miền và đối miền (ở một ví dụ minh hoạ riêng có <code>|A| = 2</code> và <code>|B| = 5</code>, số hàm <code>A → B</code> là <code>5<sup>2</sup> = 25</code> và số đơn ánh là <code>P(5, 2) = 20</code> — tuyệt đối không phải <code>2<sup>5</sup></code>); (2) thay <code>lcm(a, b)</code> bằng tích <code>a · b</code> hoặc trừ <code>⌊L / d⌋</code> thay vì <code>⌊(L − 1) / d⌋</code> trên đoạn đóng (ví dụ <code>lcm(4, 6) = 12</code> chứ không phải <code>24</code>, và nếu chính đầu mút <code>L</code> chia hết cho <code>d</code> thì trừ <code>⌊L / d⌋</code> sẽ làm hụt mất đúng 1 số); (3) sập bẫy chọn trước gây đếm trùng trong bài uỷ ban — ví dụ chọn 3 người từ 3 Backend + 2 Frontend có ít nhất 1 Backend mà viết <code>C(3, 1) · C(4, 2) = 18</code> sẽ lớn hơn cả tổng <code>C(5, 3) = 10</code> vì các đội có 2–3 Backend bị đếm lặp — hoặc nhầm <em>chuỗi chữ số</em> (được bắt đầu bằng số 0) với <em>số nguyên dương</em>; (4) trộn lẫn điều kiện đầu giữa ba dãy cùng công thức <code>x<sub>n</sub> = x<sub>n−1</sub> + x<sub>n−2</sub></code> (thỏ Fibonacci bắt đầu <code>1, 1</code>; leo cầu thang bắt đầu <code>1, 2</code>; chuỗi bit không có <code>00</code> bắt đầu <code>2, 3</code>) hoặc đọc lệch số mũ kiểu <code>3<sup>n−2</sup></code> thành <code>3<sup>n</sup></code>; và (5) so <code>a</code> với <code>b</code> thay vì <code>b<sup>d</sup></code> trong Định lý thợ của Rosen (ví dụ với <code>f(n) = 4·f(n / 2) + 3</code>, hằng số <code>3 = 3·n<sup>0</sup></code> có <code>d = 0</code> nên <code>b<sup>d</sup> = 1 &lt; 4</code> cho <code>O(n<sup>2</sup>)</code>, còn với <code>f(n) = 4·f(n / 2) + n<sup>2</sup></code> có <code>b<sup>d</sup> = 4 = a</code> cho <code>O(n<sup>2</sup> log n)</code>) hoặc dừng sớm 1 bước khi lùi ngược <code>f(b<sup>k</sup>)</code> về <code>f(1)</code>. Dừng 5 giây soát đúng năm bẫy này trước khi chốt từng đáp án.</p></div>

<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-6-lab">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Bài 6.6 — Bài tập Chương 6 &amp; Mốc dự án 6</span><span class="lc-sub">Làm dưới 7/8 câu? Xem lại 7 bài tập kiểu Assignment có gợi ý 3 bậc và mã Python kiểm chứng trước khi làm lại quiz.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d7-2-thuat-ngu-do-thi">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Chương tiếp theo: Bài 7.2 — Mô hình &amp; Thuật ngữ đồ thị</span><span class="lc-sub">Mở đầu Chương 7 (FLM 9.1, Buổi 39–48, CLO7) với phân loại đồ thị, bậc đỉnh và định lý bắt tay.</span></span>
</a>
<a class="link-card" href="/courses/dsa-interview/learn?lessonSlug=dsa-9-1-nhap-mon">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Học sâu hơn: Coding Interview Prep — 9.1 Nhập môn Quy hoạch động</span><span class="lc-sub">Chuyển thẳng hệ thức truy hồi Chương 6 thành lời giải ghi nhớ (memoization) và lập bảng O(n) khi phỏng vấn thuật toán.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101&amp;kind=PT">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAD101 — Luyện đề PT1 &amp; PT2 thật</span><span class="lc-sub">Bấm giờ làm thử đúng áp lực phòng thi (15 câu / 30 phút): PT1 kiểm tra phần đếm (6.2–6.3) còn PT2 kiểm tra truy hồi &amp; chia để trị (6.4–6.5).</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101&amp;kind=FE">
  <span class="lc-ico">🏁</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAD101 — Luyện trọn bộ Final Exam (FE)</span><span class="lc-sub">Luyện đề thi cuối kỳ 50 câu / 60 phút, nơi cả bốn mảng của Chương 6 xuất hiện cùng toàn bộ các chương khác.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Bài giảng và bộ bài tập tiếng Anh miễn phí của MIT về nguyên lý đếm, hoán vị, tổ hợp, hệ thức truy hồi và phân tích chia để trị.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "Given the sets A = {p, {q, q}, r, p} (where p, q, r are distinct) and B = {∅, {∅}, {1, 2}, {2, 1}, 3}, how many functions are there from A to B, and how many of them are one-to-one (injective)?|||Cho hai tập hợp A = {p, {q, q}, r, p} (với p, q, r đôi một khác nhau) và B = {∅, {∅}, {1, 2}, {2, 1}, 3}. Có bao nhiêu hàm từ A vào B, và trong số đó có bao nhiêu hàm đơn ánh (one-to-one)?",
            "options": [
              "81 functions; 0 one-to-one|||81 hàm; 0 đơn ánh",
              "625 functions; 120 one-to-one|||625 hàm; 120 đơn ánh",
              "64 functions; 24 one-to-one|||64 hàm; 24 đơn ánh",
              "125 functions; 60 one-to-one|||125 hàm; 60 đơn ánh"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is correct (64 functions; 24 one-to-one). Always simplify and deduplicate sets first: in A, the repeated element p is counted once and {q, q} = {q}, so A = {p, {q}, r} has m = |A| = 3. In B, ∅ and {∅} are distinct elements, whereas {1, 2} and {2, 1} are the exact same set (order does not matter in sets), so B = {∅, {∅}, {1, 2}, 3} has n = |B| = 4. By Rosen 6.1 (Product Rule), each of the m = 3 elements of A has n = 4 choices in B, giving nᵐ = 4³ = 64 total functions; for one-to-one functions, images must be distinct, giving P(4, 3) = 4 · 3 · 2 = 24. Option A (81; 0) flips domain and codomain, computing mⁿ = 3⁴ = 81 and counting one-to-one functions from B to A (which is 0 since 4 > 3); option B (625; 120) forgets to remove duplicates in BOTH sets, misreading |A| = 4 and |B| = 5 (5⁴ = 625, P(5, 4) = 120); option D (125; 60) gets |A| = 3 right but treats {1, 2} and {2, 1} as two distinct elements (|B| = 5 ⇒ 5³ = 125, P(5, 3) = 60).|||C đúng (64 hàm; 24 đơn ánh). Luôn rút gọn và loại phần tử trùng của tập hợp trước khi đếm: trong A, phần tử p lặp hai lần chỉ tính 1 và {q, q} = {q}, nên A = {p, {q}, r} có m = |A| = 3. Trong B, ∅ và {∅} là hai phần tử khác nhau, nhưng {1, 2} và {2, 1} là CÙNG một tập hợp (tập hợp không phân biệt thứ tự), nên B = {∅, {∅}, {1, 2}, 3} có n = |B| = 4. Theo Rosen 6.1 (Quy tắc nhân), mỗi phần tử trong m = 3 phần tử của A có n = 4 cách chọn ảnh ở B nên tổng số hàm là nᵐ = 4³ = 64; muốn đơn ánh thì các ảnh phải đôi một khác nhau nên có P(4, 3) = 4 · 3 · 2 = 24 hàm. Phương án A (81; 0) viết ngược miền và đối miền thành mⁿ = 3⁴ = 81 và đếm nhầm đơn ánh từ B vào A (bằng 0 vì 4 > 3); phương án B (625; 120) quên loại trùng ở CẢ hai tập nên đếm nhầm |A| = 4, |B| = 5 (5⁴ = 625, P(5, 4) = 120); phương án D (125; 60) đếm đúng |A| = 3 nhưng tưởng {1, 2} và {2, 1} là hai phần tử khác nhau nên lấy |B| = 5 (5³ = 125, P(5, 3) = 60)."
          },
          {
            "question": "How many integers between 120 and 599, inclusive, are divisible by 8 or 12?|||Có bao nhiêu số nguyên từ 120 đến 599 (tính cả hai đầu mút — inclusive) chia hết cho 8 hoặc chia hết cho 12?",
            "options": [
              "80|||80",
              "79|||79",
              "95|||95",
              "100|||100"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is correct (80). On an inclusive interval [L, R] = [120, 599], the number of multiples of d is ⌊R / d⌋ − ⌊(L − 1) / d⌋ = ⌊599 / d⌋ − ⌊119 / d⌋. Let A be multiples of 8 and B be multiples of 12: |A| = ⌊599 / 8⌋ − ⌊119 / 8⌋ = 74 − 14 = 60, and |B| = ⌊599 / 12⌋ − ⌊119 / 12⌋ = 49 − 9 = 40. An integer is divisible by BOTH 8 and 12 if and only if it is divisible by lcm(8, 12) = 24 (NOT 8 · 12 = 96!), so |A ∩ B| = ⌊599 / 24⌋ − ⌊119 / 24⌋ = 24 − 4 = 20. By the Subtraction Rule (inclusion–exclusion, Rosen 6.1), |A ∪ B| = 60 + 40 − 20 = 80. Option B (79) is the classic inclusive-endpoint slip: subtracting ⌊120 / d⌋ instead of ⌊119 / d⌋ drops 120 itself (which is divisible by 8, 12, and 24), giving 59 + 39 − 19 = 79; option C (95) uses 8 · 12 = 96 instead of lcm(8, 12) = 24 for the overlap (60 + 40 − 5 = 95); option D (100) forgets to subtract |A ∩ B| and adds 60 + 40 = 100.|||A đúng (80). Trên đoạn đóng [L, R] = [120, 599], số bội của d bằng ⌊R / d⌋ − ⌊(L − 1) / d⌋ = ⌊599 / d⌋ − ⌊119 / d⌋. Gọi A là tập bội của 8 và B là tập bội của 12: |A| = ⌊599 / 8⌋ − ⌊119 / 8⌋ = 74 − 14 = 60, và |B| = ⌊599 / 12⌋ − ⌊119 / 12⌋ = 49 − 9 = 40. Một số chia hết cho CẢ 8 và 12 khi và chỉ khi nó chia hết cho bội chung nhỏ nhất lcm(8, 12) = 24 (KHÔNG phải 8 · 12 = 96!), nên |A ∩ B| = ⌊599 / 24⌋ − ⌊119 / 24⌋ = 24 − 4 = 20. Theo Quy tắc trừ (bao hàm–loại trừ, Rosen 6.1), |A ∪ B| = 60 + 40 − 20 = 80. Phương án B (79) là lỗi biên kinh điển khi trừ nhầm ⌊120 / d⌋ thay vì ⌊119 / d⌋, làm loại mất chính số 120 (vốn chia hết cho cả 8, 12 và 24), ra 59 + 39 − 19 = 79; phương án C (95) thay nhầm lcm(8, 12) = 24 bằng tích 8 · 12 = 96 cho phần giao (60 + 40 − 5 = 95); phương án D (100) quên trừ phần giao |A ∩ B| nên chỉ cộng 60 + 40 = 100."
          },
          {
            "question": "How many strings of four decimal digits (each digit from 0 to 9, leading 0 allowed) contain exactly two 5s?|||Có bao nhiêu chuỗi gồm bốn chữ số thập phân (mỗi chữ số từ 0 đến 9, được phép bắt đầu bằng chữ số 0) chứa đúng hai chữ số 5?",
            "options": [
              "972|||972",
              "600|||600",
              "459|||459",
              "486|||486"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is correct (486). Build the string in two sequential steps: first, choose which 2 of the 4 positions hold the identical digit 5 — order does NOT matter because swapping two 5s gives the exact same string, so there are C(4, 2) = 6 ways. Second, fill each of the remaining 2 positions with any decimal digit EXCEPT 5 (otherwise the string would have three or four 5s), leaving 9 choices per slot: 9² = 81 ways. By the Product Rule, 6 · 81 = 486. Option A (972) uses permutations P(4, 2) = 12 instead of combinations C(4, 2) = 6, double-counting every pair of positions as if the two 5s were distinguishable (12 · 81 = 972); option B (600) forgets to exclude the digit 5 from the remaining two positions, multiplying C(4, 2) · 10² = 600 (which wrongly includes strings with three or four 5s); option C (459) wrongly forbids leading 0 as if the question asked for 4-digit positive integers instead of strings of 4 decimal digits (243 + 216 = 459).|||D đúng (486). Dựng chuỗi qua hai bước nối tiếp: bước 1 chọn 2 vị trí trong 4 vị trí để đặt chữ số 5 — thứ tự KHÔNG quan trọng vì đổi chỗ hai chữ số 5 cho đúng chuỗi cũ, nên có C(4, 2) = 6 cách. Bước 2 điền vào 2 vị trí còn lại bất kỳ chữ số thập phân nào KHÁC 5 (nếu cho phép 5 sẽ thành có ba hoặc bốn chữ số 5), mỗi vị trí có 9 cách: 9² = 81 cách. Theo Quy tắc nhân: 6 · 81 = 486. Phương án A (972) dùng nhầm chỉnh hợp P(4, 2) = 12 thay vì tổ hợp C(4, 2) = 6, coi hai chữ số 5 như khác nhau nên đếm gấp đôi (12 · 81 = 972); phương án B (600) quên loại chữ số 5 ở 2 vị trí còn lại nên nhân C(4, 2) · 10² = 600 (đếm lẫn chuỗi có ba hoặc bốn chữ số 5); phương án C (459) cấm nhầm chữ số 0 ở đầu như thể đề hỏi số nguyên dương 4 chữ số thay vì chuỗi 4 chữ số thập phân (243 + 216 = 459)."
          },
          {
            "question": "A project squad of 4 students is to be chosen from 6 Backend developers and 4 Frontend developers. How many squads contain at least 1 Backend developer AND at least 1 Frontend developer?|||Cần chọn một nhóm dự án gồm 4 sinh viên từ 6 lập trình viên Backend và 4 lập trình viên Frontend. Có bao nhiêu cách chọn nhóm sao cho có ít nhất 1 Backend VÀ ít nhất 1 Frontend?",
            "options": [
              "672|||672",
              "194|||194",
              "195|||195",
              "90|||90"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is correct (194). Use the complement method to avoid double-counting: total ways to pick any 4 students from 10 is C(10, 4) = 210. The two invalid squads are all-Backend (C(6, 4) = 15) and all-Frontend (C(4, 4) = 1). Subtracting both gives 210 − 15 − 1 = 194. Double-check by summing disjoint valid splits: (1 BE, 3 FE) + (2 BE, 2 FE) + (3 BE, 1 FE) = C(6, 1)·C(4, 3) + C(6, 2)·C(4, 2) + C(6, 3)·C(4, 1) = 6·4 + 15·6 + 20·4 = 24 + 90 + 80 = 194. Option A (672) is the #1 committee double-counting trap: pre-picking 1 BE, 1 FE, and then 2 from the remaining 8 gives C(6, 1)·C(4, 1)·C(8, 2) = 6·4·28 = 672 — notice it is even larger than the entire universe C(10, 4) = 210!; option C (195) subtracts only all-Backend (210 − 15 = 195) and forgets to remove the 1 all-Frontend squad; option D (90) counts only the balanced 2-BE + 2-FE split C(6, 2)·C(4, 2) = 90, omitting the (1, 3) and (3, 1) cases.|||B đúng (194). Dùng cách đếm phần bù để tránh đếm trùng: tổng số cách chọn 4 sinh viên bất kỳ từ 10 người là C(10, 4) = 210. Hai loại nhóm không hợp lệ là toàn Backend (C(6, 4) = 15) và toàn Frontend (C(4, 4) = 1). Trừ cả hai đi còn 210 − 15 − 1 = 194. Kiểm chéo bằng tổng các trường hợp rời nhau: (1 BE, 3 FE) + (2 BE, 2 FE) + (3 BE, 1 FE) = C(6, 1)·C(4, 3) + C(6, 2)·C(4, 2) + C(6, 3)·C(4, 1) = 6·4 + 15·6 + 20·4 = 24 + 90 + 80 = 194. Phương án A (672) là bẫy đếm trùng uỷ ban số 1: chọn trước 1 BE, 1 FE rồi chọn 2 người trong 8 người còn lại ra C(6, 1)·C(4, 1)·C(8, 2) = 6·4·28 = 672 — lớn hơn cả tổng số cách chọn không ràng buộc C(10, 4) = 210!; phương án C (195) chỉ trừ nhóm toàn Backend (210 − 15 = 195) mà quên trừ 1 nhóm toàn Frontend; phương án D (90) chỉ đếm trường hợp chia đều 2 BE + 2 FE là C(6, 2)·C(4, 2) = 90, bỏ sót trường hợp (1, 3) và (3, 1)."
          },
          {
            "question": "Given the recurrence relation aₙ = 3·aₙ₋₁ − aₙ₋₂ + 2ⁿ⁻² for all integers n ≥ 2, with initial conditions a₀ = 1 and a₁ = 2, what is the value of a₄?|||Cho hệ thức truy hồi aₙ = 3·aₙ₋₁ − aₙ₋₂ + 2ⁿ⁻² với mọi số nguyên n ≥ 2, cùng điều kiện đầu a₀ = 1 và a₁ = 2. Giá trị của a₄ bằng bao nhiêu?",
            "options": [
              "52|||52",
              "70|||70",
              "34|||34",
              "96|||96"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is correct (52). Evaluate step by step, paying close attention to BOTH the minus sign on aₙ₋₂ and the shifted exponent (n − 2) in 2ⁿ⁻²: for n = 2, a₂ = 3·a₁ − a₀ + 2⁰ = 3·2 − 1 + 1 = 6; for n = 3, a₃ = 3·a₂ − a₁ + 2¹ = 3·6 − 2 + 2 = 18; for n = 4, a₄ = 3·a₃ − a₂ + 2² = 3·18 − 6 + 4 = 54 − 6 + 4 = 52. Option B (70) misreads the shifted exponent 2ⁿ⁻² as 2ⁿ⁻¹ (producing a₂ = 7, a₃ = 23, a₄ = 70); option C (34) drops the nonhomogeneous term 2ⁿ⁻² completely (producing a₂ = 5, a₃ = 13, a₄ = 34); option D (96) flips the minus sign into +aₙ₋₂ (producing a₂ = 8, a₃ = 28, a₄ = 96).|||A đúng (52). Tính lần lượt từng bước, giữ chặt CẢ dấu trừ trước aₙ₋₂ LẪN số mũ lệch (n − 2) ở 2ⁿ⁻²: với n = 2, a₂ = 3·a₁ − a₀ + 2⁰ = 3·2 − 1 + 1 = 6; với n = 3, a₃ = 3·a₂ − a₁ + 2¹ = 3·6 − 2 + 2 = 18; với n = 4, a₄ = 3·a₃ − a₂ + 2² = 3·18 − 6 + 4 = 54 − 6 + 4 = 52. Phương án B (70) đọc lệch số mũ 2ⁿ⁻² thành 2ⁿ⁻¹ (ra a₂ = 7, a₃ = 23, a₄ = 70); phương án C (34) bỏ quên số hạng không thuần nhất 2ⁿ⁻² (ra a₂ = 5, a₃ = 13, a₄ = 34); phương án D (96) đổi nhầm dấu trừ thành +aₙ₋₂ (ra a₂ = 8, a₃ = 28, a₄ = 96)."
          },
          {
            "question": "How many bit strings of length 8 CONTAIN at least one pair of two consecutive 0s (i.e., the substring 00)?|||Có bao nhiêu chuỗi bit độ dài 8 CÓ CHỨA ít nhất một cặp hai bit 0 đứng liền nhau (tức chứa chuỗi con 00)?",
            "options": [
              "55|||55",
              "222|||222",
              "201|||201",
              "235|||235"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is correct (201). First count the complement: let aₙ be the number of bit strings of length n that do NOT contain 00 (Rosen 8.1). A valid string ends in either 1 (giving aₙ₋₁ strings) or 10 (giving aₙ₋₂ strings), so aₙ = aₙ₋₁ + aₙ₋₂ for n ≥ 3, with initial conditions a₁ = 2 (\"0\", \"1\") and a₂ = 3 (\"01\", \"10\", \"11\"). Stepping up: a₃ = 5, a₄ = 8, a₅ = 13, a₆ = 21, a₇ = 34, and a₈ = 55. Because the question asks for strings that CONTAIN 00, subtract from all 2⁸ = 256 bit strings of length 8: 256 − 55 = 201. Option A (55) computes a₈ (strings AVOIDING 00) and forgets to take the complement; option B (222) uses the staircase initial conditions (1, 2) instead of (2, 3), getting 34 and 256 − 34 = 222; option D (235) uses the standard Fibonacci initial conditions (1, 1), getting f₈ = 21 and 256 − 21 = 235.|||C đúng (201). Trước hết đếm phần bù: gọi aₙ là số chuỗi bit độ dài n KHÔNG chứa 00 (Rosen 8.1). Chuỗi hợp lệ chỉ có thể kết thúc bằng 1 (có aₙ₋₁ chuỗi) hoặc bằng 10 (có aₙ₋₂ chuỗi), nên aₙ = aₙ₋₁ + aₙ₋₂ với n ≥ 3, cùng điều kiện đầu a₁ = 2 (\"0\", \"1\") và a₂ = 3 (\"01\", \"10\", \"11\"). Tính tiếp: a₃ = 5, a₄ = 8, a₅ = 13, a₆ = 21, a₇ = 34 và a₈ = 55. Vì đề hỏi số chuỗi CÓ CHỨA 00, ta trừ khỏi tổng 2⁸ = 256 chuỗi bit độ dài 8: 256 − 55 = 201. Phương án A (55) tính ra a₈ (số chuỗi KHÔNG chứa 00) rồi quên lấy phần bù; phương án B (222) lấy nhầm điều kiện đầu (1, 2) của bài leo cầu thang nên ra 34 và 256 − 34 = 222; phương án D (235) lấy nhầm điều kiện đầu (1, 1) của Fibonacci gốc nên ra f₈ = 21 và 256 − 21 = 235."
          },
          {
            "question": "Suppose f(n) and g(n) are increasing functions satisfying f(n) = 27·f(n / 3) + 4·n³ whenever n = 3ᵏ and g(n) = 16·g(n / 4) + 7·n whenever n = 4ᵏ (for positive integers k). By Rosen's Master Theorem (Section 8.3), what are the tightest big-O estimates for f(n) and g(n)?|||Giả sử f(n) và g(n) là các hàm tăng thoả mãn f(n) = 27·f(n / 3) + 4·n³ với mọi n = 3ᵏ và g(n) = 16·g(n / 4) + 7·n với mọi n = 4ᵏ (k nguyên dương). Theo Định lý thợ (Master Theorem) của Rosen (mục 8.3), ước lượng Big-O chặt nhất cho f(n) và g(n) lần lượt là gì?",
            "options": [
              "f(n) is O(n³); g(n) is O(n²)|||f(n) là O(n³); g(n) là O(n²)",
              "f(n) is O(n³ log n); g(n) is O(n²)|||f(n) là O(n³ log n); g(n) là O(n²)",
              "f(n) is O(n³ log n); g(n) is O(n⁴)|||f(n) là O(n³ log n); g(n) là O(n⁴)",
              "f(n) is O(n³); g(n) is O(n)|||f(n) là O(n³); g(n) là O(n)"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is correct (f(n) is O(n³ log n); g(n) is O(n²)). Apply Rosen's Master Theorem to f(n) = a·f(n / b) + c·nᵈ by comparing a against bᵈ (NEVER against b alone!). For f(n): a = 27, b = 3, c = 4, d = 3, so bᵈ = 3³ = 27. Since a = bᵈ (Case 2), f(n) is O(nᵈ log n) = O(n³ log n). For g(n): a = 16, b = 4, c = 7, d = 1, so bᵈ = 4¹ = 4. Since a = 16 > 4 = bᵈ (Case 3), the exponent is the base-b logarithm log₄ 16 = 2 (because 4² = 16), giving O(n²). Option A drops the log n factor in Case 2 for f(n) (a very common slip from comparing a = 27 > 3 = b and misclassifying f as Case 3 with log₃ 27 = 3); option C classifies f correctly and recognizes Case 3 for g, but reflexively takes log₂ 16 = 4 instead of log₄ 16 = 2; option D simply copies the combine-step term nᵈ for both recurrences without applying the Master Theorem.|||B đúng (f(n) là O(n³ log n); g(n) là O(n²)). Áp dụng Định lý thợ của Rosen cho f(n) = a·f(n / b) + c·nᵈ bằng cách so a với bᵈ (TUYỆT ĐỐI không so a với b!). Với f(n): a = 27, b = 3, c = 4, d = 3, nên bᵈ = 3³ = 27. Vì a = bᵈ (Trường hợp 2), f(n) là O(nᵈ log n) = O(n³ log n). Với g(n): a = 16, b = 4, c = 7, d = 1, nên bᵈ = 4¹ = 4. Vì a = 16 > 4 = bᵈ (Trường hợp 3), số mũ là lô-ga-rít cơ số b tức log₄ 16 = 2 (vì 4² = 16), cho O(n²). Phương án A đánh rơi nhân tử log n ở Trường hợp 2 của f(n) (lỗi cực hay gặp do so nhầm a = 27 > 3 = b rồi tưởng Trường hợp 3 với log₃ 27 = 3); phương án C đúng ở f và nhận đúng Trường hợp 3 ở g, nhưng theo thói quen tính nhầm log₂ 16 = 4 thay vì log₄ 16 = 2; phương án D chỉ chép lại bậc nᵈ của bước gộp cho cả hai hàm mà không áp dụng Định lý thợ."
          },
          {
            "question": "Assume a function f satisfies the divide-and-conquer recurrence f(n) = 2·f(n / 3) + n whenever n is a power of 3, and suppose f(81) = 291. What is the value of f(1)?|||Giả sử hàm f thoả mãn hệ thức chia để trị f(n) = 2·f(n / 3) + n với mọi n là luỹ thừa của 3, và biết f(81) = 291. Giá trị của f(1) bằng bao nhiêu?",
            "options": [
              "15|||15",
              "12|||12",
              "9|||9",
              "6|||6"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is correct (6). Rearrange f(n) = 2·f(n / 3) + n to unwind backward one factor of 3 at a time: f(n / 3) = (f(n) − n) / 2. Since 81 = 3⁴, there are FOUR backward steps from 81 → 27 → 9 → 3 → 1: f(27) = (291 − 81) / 2 = 210 / 2 = 105; f(9) = (105 − 27) / 2 = 78 / 2 = 39; f(3) = (39 − 9) / 2 = 30 / 2 = 15; and f(1) = (15 − 3) / 2 = 12 / 2 = 6. Quick forward check: f(3) = 2·6 + 3 = 15, f(9) = 2·15 + 9 = 39, f(27) = 2·39 + 27 = 105, f(81) = 2·105 + 81 = 291 (exact match!). Option A (15) stops one step early at f(3) after only 3 divisions instead of 4 (forgetting 81 = 3⁴); option B (12) forgets to divide by 2 on the final step (stopping at 2·f(1) = 15 − 3 = 12); option C (9) flips the sign on the final step and computes (15 + 3) / 2 = 9.|||D đúng (6). Chuyển vế f(n) = 2·f(n / 3) + n để lùi ngược mỗi bước chia 3: f(n / 3) = (f(n) − n) / 2. Vì 81 = 3⁴, ta phải lùi đủ BỐN bước 81 → 27 → 9 → 3 → 1: f(27) = (291 − 81) / 2 = 210 / 2 = 105; f(9) = (105 − 27) / 2 = 78 / 2 = 39; f(3) = (39 − 9) / 2 = 30 / 2 = 15; và f(1) = (15 − 3) / 2 = 12 / 2 = 6. Kiểm xuôi lại ngay: f(3) = 2·6 + 3 = 15, f(9) = 2·15 + 9 = 39, f(27) = 2·39 + 27 = 105, f(81) = 2·105 + 81 = 291 (khớp tuyệt đối!). Phương án A (15) dừng sớm 1 bước ở f(3) vì chỉ lùi 3 lần thay vì 4 lần (quên 81 = 3⁴); phương án B (12) quên chia 2 ở bước cuối (dừng ở 2·f(1) = 15 − 3 = 12); phương án C (9) đảo nhầm dấu ở bước cuối nên tính (15 + 3) / 2 = 9."
          }
        ]
      },
    },
  ],
};
