/**
 * MAD101 — chương 2 (bài MỚI đi sâu). SINH bởi ghep.mjs (scratchpad agy-a-MAD101) 2026-12-01T11:12.
 * Soạn: Gemini (Antigravity) theo BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200) · soát kiến thức Claude Sonnet 5.5 (agy).
 * Sửa ở out/ của làn rồi ghép lại — đừng sửa tay. GIỮ slug (seed neo bằng slug).
 */
export default {
  vao: 2,
  lessons: [
    {
      title: "2.3 — Sets in depth: notation, subsets, power sets, Cartesian products and bit strings|||2.3 — Tập hợp đi sâu: ký hiệu, tập con, tập luỹ thừa, tích Descartes và chuỗi bit",
      slug: "mad101-d2-3-tap-hop-di-sau",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Đi sâu lý thuyết tập hợp theo Rosen 2.1–2.2: liệt kê vs nêu tính chất, ℕ ℤ ℚ ℝ, bẫy ∅ vs {∅} và ∈ vs ⊆, lực lượng |A|, tập luỹ thừa P(A), tích Descartes A × B, chuỗi bit và kiểm bằng Python.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAD101 · Chapter 2 · Lesson 2.3 · Rosen 2.1 &amp; 2.2 · FLM 2.1 (Sessions 9–14)</span>
<h2>Sets in depth: notation, subsets, power sets, Cartesian products and bit strings</h2>
<p class="lead">Almost every structure you build in software engineering — a PostgreSQL table, a JavaScript <code>Set</code>, a user's permission bundle, or a graph's vertex list — is mathematically a <strong>set</strong>. While the short overview video in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-2-1-tap-hop">Lesson 2.1</a> sketches the headline formulas, MAD101 Progress Test 1 and Final Exam questions love testing the subtle edges: why <code>∅</code> and <code>{∅}</code> are NOT the same, why <code>{1} ∈ S</code> does NOT imply <code>{1} ⊆ S</code>, how nested power sets like <code>P(P(P({a})))</code> explode, why <code>A × B = ∅</code> uses OR rather than AND, and how a 0-indexed universal set maps to a bit string. This lesson takes you from zero to Final Exam mastery on <strong>Kenneth Rosen Section 2.1</strong> (<em>Sets</em>) and the <strong>bit-string representation of sets in Section 2.2</strong> (<strong>FLM Section 2.1, Sessions 9–14, CLO2</strong>). Full set operations (<code>∪, ∩, −, Ā, ⊕</code>), Venn diagrams, set identities, and bitwise operations come right after in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-4-phep-toan-tap-hop">Lesson 2.4</a>.</p>

<h3>1. What is a set? Roster vs. set-builder notation, number sets, and ∅ vs. {∅}</h3>
<p>In Kenneth Rosen Section 2.1, a <strong>set</strong> is an <strong>unordered collection of distinct objects</strong>, called <strong>elements</strong> (or <strong>members</strong>) of the set. Hold onto those two bold words — <em>unordered</em> and <em>distinct</em> — because they resolve half of all beginner mistakes instantly:</p>
<ul>
  <li><strong>Order does NOT matter:</strong> <code>{1, 2, 3} = {3, 1, 2} = {2, 3, 1}</code>.</li>
  <li><strong>Duplicates collapse automatically:</strong> <code>{1, 2, 2, 3, 3, 3} = {1, 2, 3}</code>. Repeating an item inside curly braces <code>{ }</code> does NOT add a new element!</li>
  <li><strong>Membership notation:</strong> we write <code>a ∈ A</code> (read aloud: <em>"a belongs to A"</em> or <em>"a is an element of A"</em>) when <code>a</code> is inside <code>A</code>, and <code>a ∉ A</code> (<em>"a does not belong to A"</em>) when it is not.</li>
  <li><strong>Sets can hold anything — even other sets!</strong> For example, <code>{1, "FPTU", {2, 3}}</code> is a completely valid set containing a number, a string, and a set.</li>
</ul>

<p><strong>Everyday FPTU analogy — a backpack of unique textbooks:</strong> Imagine throwing your MAD101 textbook, laptop, and student ID card into a backpack. Whether the laptop sits on top or at the bottom does not change <em>what</em> is in the backpack (unordered). And if someone writes "laptop, laptop, ID card" on a checklist, you still only own one laptop (duplicates collapse). By contrast, a queue at the FPTU cafeteria cares about order — that is a <em>tuple</em> or <em>sequence</em>, not a set.</p>

<p>There are <strong>two main ways</strong> to describe a set (Rosen 2.1):</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Roster method</span><span class="lz-v">List every element explicitly inside curly braces: <code>V = {a, e, i, o, u}</code> or <code>O = {1, 3, 5, …, 99}</code> (using ellipses <code>…</code> only when the pattern is unmistakable).</span></div>
  <div class="lz-layer"><span class="lz-k">Set-builder notation</span><span class="lz-v">Describe the rule (predicate <code>P(x)</code> from <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-5-vi-tu-luong-tu">Lesson 1.5</a>) that elements must satisfy: <code>{x ∈ D | P(x)}</code> — read aloud: <em>"the set of all x in D such that P(x) holds."</em> The vertical bar <code>|</code> (sometimes written as a colon <code>:</code>) means <strong>"such that."</strong></span></div>
</div>

<p><strong>Standard number sets you MUST recognize on sight (Rosen 2.1):</strong> Every MAD101 exam uses blackboard-bold letters without redefining them:</p>
<table>
  <thead>
    <tr><th>Symbol</th><th>Read aloud / Origin</th><th>Exact definition (Rosen 2.1)</th><th>Examples &amp; exam watch-out</th></tr>
  </thead>
  <tbody>
    <tr><td><strong><code>ℕ</code></strong></td><td>Natural numbers</td><td><code>{0, 1, 2, 3, …}</code></td><td><strong>⚠️ Rosen includes <code>0</code> in <code>ℕ</code>!</strong> FPTU MAD101 exams follow Rosen (e.g., <code>0 = 0²</code> is a square in <code>ℕ</code>).</td></tr>
    <tr><td><strong><code>ℤ</code></strong></td><td>Integers (German <em>Zahlen</em>)</td><td><code>{…, −2, −1, 0, 1, 2, …}</code></td><td>All whole numbers: negative, zero, and positive.</td></tr>
    <tr><td><strong><code>ℤ<sup>+</sup></code></strong></td><td>Positive integers</td><td><code>{1, 2, 3, …}</code></td><td>Strictly greater than 0 (excludes 0!).</td></tr>
    <tr><td><strong><code>ℚ</code></strong></td><td>Rational numbers (<em>Quotient</em>)</td><td><code>{p / q | p ∈ ℤ, q ∈ ℤ, q ≠ 0}</code></td><td>All fractions like <code>−3/4</code>, <code>0.25</code>, <code>5 = 5/1</code>.</td></tr>
    <tr><td><strong><code>ℝ</code></strong></td><td>Real numbers</td><td>All points on the number line</td><td>Includes rationals AND irrationals like <code>√2</code>, <code>π</code>.</td></tr>
    <tr><td><strong><code>ℝ<sup>+</sup></code></strong></td><td>Positive real numbers</td><td><code>{x ∈ ℝ | x &gt; 0}</code></td><td>Used heavily in Chapter 2 function domains (Lesson 2.5).</td></tr>
    <tr><td><strong><code>ℂ</code></strong></td><td>Complex numbers</td><td><code>{a + bi | a, b ∈ ℝ}</code></td><td>Mentioned in Rosen 2.1 for completeness.</td></tr>
  </tbody>
</table>

<p><strong>Interval notation for subsets of <code>ℝ</code> (Rosen 2.1):</strong> Square bracket <code>[</code> or <code>]</code> means the endpoint is <strong>included</strong> (<code>≤</code>), while round parenthesis <code>(</code> or <code>)</code> means the endpoint is <strong>excluded</strong> (<code>&lt;</code>):
<code>[a, b] = {x ∈ ℝ | a ≤ x ≤ b}</code>, <code>(a, b) = {x ∈ ℝ | a &lt; x &lt; b}</code>, <code>[a, b) = {x ∈ ℝ | a ≤ x &lt; b}</code>, <code>(a, b] = {x ∈ ℝ | a &lt; x ≤ b}</code>.</p>

<p><strong>The Empty Set <code>∅</code> vs. the Singleton <code>{∅}</code> — the classic box-inside-a-box test:</strong></p>
<ul>
  <li><strong><code>∅</code></strong> (also written <code>{}</code>, read aloud: <em>"empty set"</em> or <em>"null set"</em>) is the unique set with <strong>zero elements</strong>. Think of it as an <strong>empty cardboard box</strong>: open it up and nothing is inside!</li>
  <li><strong><code>{∅}</code></strong> is a set containing <strong>one element</strong> — and that one element happens to be the empty set! Think of it as a <strong>shipping box that contains an empty cardboard box inside it</strong>. When you open the outer box, you DO find 1 item!</li>
  <li>Therefore: <strong><code>∅ ≠ {∅}</code></strong>! One has size <code>0</code>; the other has size <code>1</code>!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Writing <code>{∅}</code> when you mean the empty set <code>∅</code>, or treating <code>0</code> as excluded from <code>ℕ</code>.</strong> Two instant point-losers on MAD101 PT1/FE: (1) Never wrap <code>∅</code> in extra braces unless you genuinely mean a 1-element set containing the empty set! In Python too, <code>set()</code> is the empty set (size 0), whereas <code>{frozenset()}</code> has size 1. (2) Some Vietnamese high-school books exclude <code>0</code> from <code>ℕ</code>, but <strong>Rosen 2.1 and FPTU MAD101 exams define <code>ℕ = {0, 1, 2, 3, …}</code></strong> (with 0) and use <code>ℤ<sup>+</sup> = {1, 2, 3, …}</code> when 0 is excluded.</p></div>

<h3>2. Set equality, subsets (<code>⊆</code>), proper subsets (<code>⊂</code>), and the <code>∈</code> vs. <code>⊆</code> battlefield</h3>
<p>Every set relation in Rosen 2.1 is defined using the quantifiers <code>∀</code> and <code>∃</code> you mastered in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-5-vi-tu-luong-tu">Lesson 1.5</a>. That is why Chapter 1 came first!</p>

<div class="formula"><span class="lbl">Set Equality, Subset &amp; Proper Subset (Rosen 2.1)</span><strong>Equality:</strong> &nbsp; A = B &nbsp;⟺&nbsp; ∀x (x ∈ A ↔ x ∈ B) &nbsp;⟺&nbsp; (A ⊆ B) ∧ (B ⊆ A)<br><strong>Subset:</strong> &nbsp; A ⊆ B &nbsp;⟺&nbsp; ∀x (x ∈ A → x ∈ B)<br><strong>Proper subset:</strong> &nbsp; A ⊂ B &nbsp;⟺&nbsp; (A ⊆ B) ∧ (A ≠ B) &nbsp;⟺&nbsp; (∀x (x ∈ A → x ∈ B)) ∧ (∃x (x ∈ B ∧ x ∉ A))</div>

<p>Let us unpack every piece and read each symbol aloud:</p>
<ul>
  <li><strong><code>A ⊆ B</code></strong> (read: <em>"A is a subset of B"</em>): every element inside <code>A</code> is ALSO inside <code>B</code>. Note that <code>A</code> is allowed to equal <code>B</code> (the little horizontal bar under <code>⊂</code> works just like <code>≤</code>!).</li>
  <li><strong><code>A ⊂ B</code></strong> (read: <em>"A is a proper subset of B"</em>): every element of <code>A</code> is in <code>B</code>, AND <code>B</code> has at least one extra element that <code>A</code> does not have (just like strict <code>&lt;</code>!). Note: some other textbooks use <code>⊂</code> for general subset, so remember: <strong>MAD101 exams follow Rosen — <code>⊆</code> allows equality, <code>⊂</code> forbids equality.</strong></li>
  <li><strong><code>A ⊈ B</code></strong> (<em>"A is NOT a subset of B"</em>): negating <code>∀x (x ∈ A → x ∈ B)</code> via De Morgan for quantifiers (<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-5-vi-tu-luong-tu">Lesson 1.5</a>) gives <code>∃x (x ∈ A ∧ x ∉ B)</code> — you only need <strong>ONE single counterexample element</strong> in <code>A</code> that is missing from <code>B</code>!</li>
</ul>

<p><strong>Theorem 1 (Rosen 2.1) — The two universal subsets of EVERY set <code>S</code>:</strong></p>
<ol>
  <li><strong><code>∅ ⊆ S</code> for EVERY set <code>S</code></strong> (even when <code>S = ∅</code>!). <em>Why?</em> Check the definition <code>∀x (x ∈ ∅ → x ∈ S)</code>. Since <code>∅</code> has NO elements, the hypothesis <code>x ∈ ∅</code> is ALWAYS <strong>False</strong>! Remember <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-3-menh-de-bang-chan-tri">Lesson 1.3</a>: <code>F → anything</code> is <strong>vacuously True</strong>! To disprove <code>∅ ⊆ S</code>, you would have to produce an element inside <code>∅</code> that is not in <code>S</code> — impossible!</li>
  <li><strong><code>S ⊆ S</code> for EVERY set <code>S</code>.</strong> Every element in <code>S</code> is trivially in <code>S</code> (<code>x ∈ S → x ∈ S</code> is a tautology).</li>
</ol>

<p><strong>The #1 conceptual wall in Chapter 2 — <code>∈</code> (element-of) vs. <code>⊆</code> (subset-of):</strong></p>
<p>Students lose more points confusing <code>∈</code> with <code>⊆</code> than almost anything else in Section 2.1. Here is the <strong>exact 2-step mechanical test</strong> that never fails:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">∈</span><div class="lz-nbody"><div class="lz-ntitle">Testing <code>X ∈ S</code> ("Is X a direct item inside S?")</div><div class="lz-nsub">Open the outermost braces of <code>S</code> once, scan the top-level comma-separated items, and ask: <strong>does <code>X</code> appear EXACTLY as written?</strong> Do NOT strip braces off <code>X</code>!</div></div></div>
  <div class="lz-node"><span class="lz-badge">⊆</span><div class="lz-nbody"><div class="lz-ntitle">Testing <code>X ⊆ S</code> ("Is X a set whose elements ALL live in S?")</div><div class="lz-nsub">First verify <code>X</code> IS a set (numbers like <code>1</code> cannot be subsets!). Then <strong>strip ONE outer layer of braces off <code>X</code></strong> and check whether EVERY single item inside <code>X</code> satisfies <code>item ∈ S</code>! (If <code>X = ∅</code>, answer True immediately!)</div></div></div>
</div>

<p>Let us test this mechanical rule on one notoriously tricky set: <strong><code>S = {∅, {∅}, 1, {1, 2}}</code></strong>. The 4 top-level items inside <code>S</code> are: <code>∅</code>, <code>{∅}</code>, <code>1</code>, and <code>{1, 2}</code>:</p>
<table>
  <thead>
    <tr><th>Statement</th><th>Test to apply</th><th>Verdict</th><th>Why?</th></tr>
  </thead>
  <tbody>
    <tr><td><code>∅ ∈ S</code></td><td>Is <code>∅</code> a top-level item of <code>S</code>?</td><td><strong>True</strong></td><td>Yes — item #1 of <code>S</code> is literally <code>∅</code>.</td></tr>
    <tr><td><code>∅ ⊆ S</code></td><td>Are all elements of <code>∅</code> in <code>S</code>?</td><td><strong>True</strong></td><td>Always True by Theorem 1 (vacuously true)!</td></tr>
    <tr><td><code>{∅} ∈ S</code></td><td>Is <code>{∅}</code> a top-level item of <code>S</code>?</td><td><strong>True</strong></td><td>Yes — item #2 of <code>S</code> is literally <code>{∅}</code>.</td></tr>
    <tr><td><code>{∅} ⊆ S</code></td><td>Strip braces → check <code>∅ ∈ S</code></td><td><strong>True</strong></td><td>Its only element is <code>∅</code>, and <code>∅ ∈ S</code> is True!</td></tr>
    <tr><td><code>{{∅}} ⊆ S</code></td><td>Strip braces → check <code>{∅} ∈ S</code></td><td><strong>True</strong></td><td>Its only element is <code>{∅}</code>, and <code>{∅} ∈ S</code> is True!</td></tr>
    <tr><td><code>{1} ∈ S</code></td><td>Is <code>{1}</code> a top-level item of <code>S</code>?</td><td><strong>False</strong></td><td><code>1</code> is in <code>S</code>, NOT <code>{1}</code>!</td></tr>
    <tr><td><code>{1} ⊆ S</code></td><td>Strip braces → check <code>1 ∈ S</code></td><td><strong>True</strong></td><td>Its only element is <code>1</code>, and <code>1 ∈ S</code> is True!</td></tr>
    <tr><td><code>{1, 2} ∈ S</code></td><td>Is <code>{1, 2}</code> a top-level item of <code>S</code>?</td><td><strong>True</strong></td><td>Yes — item #4 of <code>S</code> is literally <code>{1, 2}</code>.</td></tr>
    <tr><td><code>{1, 2} ⊆ S</code></td><td>Strip braces → check <code>1 ∈ S</code> AND <code>2 ∈ S</code></td><td><strong>False</strong></td><td><code>1 ∈ S</code> is True, but <strong><code>2 ∉ S</code></strong>! (<code>2</code> is trapped inside <code>{1, 2}</code>, not a top-level item of <code>S</code>!)</td></tr>
    <tr><td><code>1 ⊆ S</code></td><td>Is <code>1</code> a set?</td><td><strong>False</strong></td><td><code>1</code> is a number, NOT a set — only sets can be subsets!</td></tr>
  </tbody>
</table>

<p><strong>"What if…?" check:</strong> What if we change <code>S</code> to <code>S' = {{∅}, 1}</code> (removing bare <code>∅</code>)? Then <code>∅ ∈ S'</code> flips to <strong>False</strong>, <code>{∅} ⊆ S'</code> ALSO flips to <strong>False</strong> (because its element <code>∅ ∉ S'</code>!), while <code>∅ ⊆ S'</code> stays <strong>True</strong> (Theorem 1 always holds!) and <code>{∅} ∈ S'</code> stays <strong>True</strong>!</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Reaching inside nested braces when checking <code>∈</code> or <code>⊆</code>.</strong> Look at <code>S = {∅, {∅}, 1, {1, 2}}</code> again: students constantly assume <code>2 ∈ S</code> because they see the digit <code>2</code> printed on the page! Never reach past the top level! Think of <code>{1, 2}</code> as a <strong>sealed envelope</strong> inside the box <code>S</code>: the sealed envelope itself is in the box (<code>{1, 2} ∈ S</code>), NOT the loose number <code>2</code> inside it (<code>2 ∉ S</code>)!</p></div>

<h3>3. Cardinality <code>|A|</code> and Power Sets <code>P(A)</code> — why <code>2<sup>n</sup></code>?</h3>
<p>If a set <code>A</code> contains exactly <code>n</code> <strong>distinct</strong> elements (where <code>n</code> is a nonnegative integer), we say <code>A</code> is a <strong>finite set</strong> and its <strong>cardinality</strong> (size) is <strong><code>|A| = n</code></strong> (read aloud: <em>"the cardinality of A equals n"</em>). Otherwise <code>A</code> is an <strong>infinite set</strong> (like <code>ℕ, ℤ, ℚ, ℝ</code>).</p>

<p>Now ask a deeper question: given a finite set <code>A</code>, what if we collect <strong>every possible subset of <code>A</code></strong> into one giant mega-set? That mega-set is called the <strong>power set</strong> of <code>A</code>, denoted <strong><code>P(A)</code></strong> (Rosen 2.1):</p>

<div class="formula"><span class="lbl">Power Set &amp; Cardinality Formulas (Rosen 2.1)</span>P(A) = { S | S ⊆ A } &nbsp;&nbsp;(the set of ALL subsets of A)<br>If |A| = n (finite): &nbsp;&nbsp; <strong>|P(A)| = 2<sup>n</sup></strong> &nbsp;&nbsp;|&nbsp;&nbsp; Number of proper subsets of A = <strong>2<sup>n</sup> − 1</strong></div>

<p>Let us inspect every piece and understand <strong>WHY</strong> the size is <code>2<sup>n</sup></code> instead of memorizing it blindly:</p>
<ul>
  <li><strong>Intuition — <code>n</code> independent YES/NO switches:</strong> Suppose you order a cup of milk tea near FPTU Hoa Lac and the shop offers <code>n = 3</code> toppings: <code>A = {pearl, pudding, jelly}</code>. To build any custom topping combo (a subset of <code>A</code>), you answer <code>3</code> independent Yes/No questions: <em>"Include pearl? (2 choices) × Include pudding? (2 choices) × Include jelly? (2 choices)"</em> = <code>2 · 2 · 2 = 2<sup>3</sup> = 8</code> combos — including <code>∅</code> (plain tea, all No) and <code>A</code> itself (full topping, all Yes)! In general, <code>n</code> distinct elements give <code>2 × 2 × … × 2 = 2<sup>n</sup></code> subsets! (We will formalize this as the Product Rule in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">Lesson 6.2</a>.)</li>
  <li><strong>Why are there <code>2<sup>n</sup> − 1</code> proper subsets?</strong> Out of all <code>2<sup>n</sup></code> subsets of <code>A</code>, only ONE subset equals <code>A</code> itself (the "all Yes" choice). Remove that single subset and you get <code>2<sup>n</sup> − 1</code> proper subsets (<code>S ⊂ A</code>). And if a question asks for <em>non-empty proper subsets</em> (for <code>n ≥ 1</code>), remove <code>∅</code> too → <code>2<sup>n</sup> − 2</code>.</li>
  <li><strong>Condition of applicability:</strong> <code>|P(A)| = 2<sup>n</sup></code> holds for EVERY finite set <code>A</code> with <code>n = |A| ≥ 0</code> — remember to <strong>remove duplicate listings first</strong> before counting <code>n</code>!</li>
</ul>

<p><strong>The ladder of nested power sets (a #1 FPTU Final Exam favorite!):</strong> Watch carefully what happens when you apply <code>P(…)</code> repeatedly starting from <code>∅</code> or <code>{a}</code>:</p>
<table>
  <thead>
    <tr><th>Set expression</th><th>Explicit roster form</th><th>Cardinality</th><th>How to compute fast</th></tr>
  </thead>
  <tbody>
    <tr><td><code>∅</code></td><td><code>{}</code></td><td><strong><code>0</code></strong></td><td>Zero elements</td></tr>
    <tr><td><code>P(∅)</code></td><td><code>{∅}</code></td><td><strong><code>1</code></strong></td><td><code>2<sup>0</sup> = 1</code> (contains ONLY the empty set!)</td></tr>
    <tr><td><code>P(P(∅))</code></td><td><code>{∅, {∅}}</code></td><td><strong><code>2</code></strong></td><td><code>2<sup>1</sup> = 2</code></td></tr>
    <tr><td><code>P(P(P(∅)))</code></td><td><code>{∅, {∅}, {{∅}}, {∅, {∅}}}</code></td><td><strong><code>4</code></strong></td><td><code>2<sup>2</sup> = 4</code></td></tr>
    <tr><td><code>{a}</code></td><td><code>{a}</code></td><td><strong><code>1</code></strong></td><td>One element</td></tr>
    <tr><td><code>P({a})</code></td><td><code>{∅, {a}}</code></td><td><strong><code>2</code></strong></td><td><code>2<sup>1</sup> = 2</code></td></tr>
    <tr><td><code>P(P({a}))</code></td><td><code>{∅, {∅}, {{a}}, {∅, {a}}}</code></td><td><strong><code>4</code></strong></td><td><code>2<sup>2</sup> = 4</code></td></tr>
    <tr><td><code>P(P(P({a})))</code></td><td>(16 subsets of <code>P(P({a}))</code>)</td><td><strong><code>16</code></strong></td><td><code>2<sup>4</sup> = 16</code></td></tr>
  </tbody>
</table>

<p><strong>"What if…?" check:</strong> What if you apply <code>P(…)</code> ONE MORE time to <code>P(P(P({a})))</code>? You get <code>|P(P(P(P({a}))))| = 2<sup>16</sup> = 65,536</code>! Notice how fast power sets grow — peeling one layer of <code>P(…)</code> from the inside out replaces <code>k</code> with <code>2<sup>k</sup></code>!</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Forgetting <code>∅</code> when listing <code>P(A)</code>, or counting duplicate elements in <code>|A|</code>!</strong> Two classic traps straight out of real FPTU exams: (1) When asked for <code>P({1, 2, a})</code>, the #1 wrong option lists 7 subsets and leaves out <code>∅</code> — ALWAYS count your subsets at the end and verify you have exactly <code>2<sup>n</sup></code> (and that BOTH <code>∅</code> and <code>A</code> itself are present, with every non-empty subset wrapped in its own <code>{ }</code>!). (2) Given <code>A = {1, 2, 2, 3, 3, 4}</code>, students who blindly count 6 tokens write <code>|A| = 6, |P(A)| = 64</code> — WRONG! Deduplicate first: <code>A = {1, 2, 3, 4}</code> ⇒ <code>|A| = 4</code> and <code>|P(A)| = 2<sup>4</sup> = 16</code>!</p></div>

<h3>4. Ordered n-tuples and Cartesian products <code>A × B</code></h3>
<p>In real programs and math, order often DOES matter: point <code>(3, 5)</code> on a 2D map is NOT the same spot as <code>(5, 3)</code>, and a database row <code>("SE1801", "Cuong", 8.5)</code> cannot swap columns! Rosen Section 2.1 defines an <strong>ordered n-tuple</strong> <code>(a<sub>1</sub>, a<sub>2</sub>, …, a<sub>n</sub>)</code> as an ordered collection where <code>a<sub>1</sub></code> is the first element, <code>a<sub>2</sub></code> is the second, …, and <code>a<sub>n</sub></code> is the <code>n</code>-th. Two ordered n-tuples are equal if and only if every corresponding coordinate matches: <code>(a<sub>1</sub>, …, a<sub>n</sub>) = (b<sub>1</sub>, …, b<sub>n</sub>) ⟺ a<sub>i</sub> = b<sub>i</sub></code> for all <code>i = 1, …, n</code>. For <code>n = 2</code>, we call <code>(a, b)</code> an <strong>ordered pair</strong>.</p>

<table>
  <thead>
    <tr><th>Property</th><th>Set <code>{a, b}</code></th><th>Ordered pair <code>(a, b)</code></th></tr>
  </thead>
  <tbody>
    <tr><td>Brackets</td><td>Curly braces <code>{ }</code></td><td>Round parentheses <code>( )</code></td></tr>
    <tr><td>Order matters?</td><td><strong>No:</strong> <code>{1, 2} = {2, 1}</code></td><td><strong>Yes:</strong> <code>(1, 2) ≠ (2, 1)</code></td></tr>
    <tr><td>Duplicates allowed?</td><td><strong>No:</strong> <code>{1, 1} = {1}</code> (size 1)</td><td><strong>Yes:</strong> <code>(1, 1)</code> is a valid 2-tuple (length 2)</td></tr>
    <tr><td>Python equivalent</td><td><code>set</code> / <code>frozenset</code></td><td><code>tuple</code></td></tr>
  </tbody>
</table>

<p>Now we can multiply sets together! The <strong>Cartesian product</strong> of two sets <code>A</code> and <code>B</code>, denoted <strong><code>A × B</code></strong> (read aloud: <em>"A cross B"</em>, named after René Descartes), is the set of ALL ordered pairs whose first entry comes from <code>A</code> and second entry comes from <code>B</code>:</p>

<div class="formula"><span class="lbl">Cartesian Product &amp; Cardinality (Rosen 2.1)</span>A × B = { (a, b) | a ∈ A ∧ b ∈ B }<br>A<sub>1</sub> × A<sub>2</sub> × … × A<sub>n</sub> = { (a<sub>1</sub>, a<sub>2</sub>, …, a<sub>n</sub>) | a<sub>i</sub> ∈ A<sub>i</sub> for i = 1, 2, …, n }<br>For finite sets: &nbsp;&nbsp; <strong>|A × B| = |A| · |B|</strong> &nbsp;&nbsp;|&nbsp;&nbsp; <strong>|A<sub>1</sub> × … × A<sub>n</sub>| = |A<sub>1</sub>| · |A<sub>2</sub>| · … · |A<sub>n</sub>|</strong><br>Empty product rule: &nbsp;&nbsp; <strong>A × B = ∅ &nbsp;⟺&nbsp; (A = ∅) ∨ (B = ∅)</strong></div>

<p>Let us check every single nuance (every one of these is tested!):</p>
<ul>
  <li><strong>Intuition — a grid or combo menu:</strong> Imagine a coffee shop near campus with <code>|A| = 3</code> drinks <code>{Latte, Matcha, Americano}</code> and <code>|B| = 2</code> sizes <code>{M, L}</code>. Put drinks on rows and sizes on columns: you get a <code>3 × 2</code> grid with <code>3 · 2 = 6</code> ordered combos <code>(drink, size)</code>! In databases (<a href="/academy/courses/introduction-to-databases">DBI202</a> and <a href="/courses/postgresql">PostgreSQL</a>), every table is mathematically a subset of a Cartesian product <code>D<sub>1</sub> × D<sub>2</sub> × … × D<sub>k</sub></code> of its column domains — and SQL's <code>CROSS JOIN</code> literally computes <code>TableA × TableB</code>!</li>
  <li><strong><code>A × B ≠ B × A</code> (NOT commutative!):</strong> If <code>A = {1, 2}</code> and <code>B = {x, y}</code>, then <code>A × B</code> contains <code>(1, x)</code> while <code>B × A</code> contains <code>(x, 1)</code> — completely different pairs! <strong>"What if…?" — When DOES <code>A × B = B × A</code>?</strong> Exactly in 3 cases: <strong><code>A = B</code></strong>, OR <strong><code>A = ∅</code></strong>, OR <strong><code>B = ∅</code></strong>!</li>
  <li><strong>Empty Cartesian product uses OR (<code>∨</code>), NOT AND (<code>∧</code>)!</strong> Suppose <code>A = {1, 2, 3}</code> and <code>B = ∅</code>. Try to form a pair <code>(a, b)</code> with <code>a ∈ A</code> and <code>b ∈ ∅</code> — you cannot pick any <code>b</code>! So <code>A × ∅ = ∅</code> (and <code>|A × ∅| = 3 · 0 = 0</code>). Therefore <code>A × B = ∅</code> whenever <strong>at least one</strong> of <code>A</code> or <code>B</code> is empty: <code>(A = ∅) ∨ (B = ∅)</code>!</li>
  <li><strong>Subtle note on triple products (Rosen 2.1):</strong> Strictly speaking, <code>A × B × C</code> (set of 3-tuples <code>(a, b, c)</code>) is NOT identical to <code>(A × B) × C</code> (set of nested pairs <code>((a, b), c)</code>), even though both have the exact same cardinality <code>|A| · |B| · |C|</code>.</li>
  <li><strong>Truth sets of predicates (Rosen 2.1):</strong> Given a predicate <code>P(x)</code> over domain <code>D</code>, its <strong>truth set</strong> is <code>{x ∈ D | P(x)}</code> — the set of all domain values that make <code>P(x)</code> True! For example, on <code>D = ℤ</code>, the truth set of <code>|x| = 2</code> is <code>{−2, 2}</code>. Notice that <code>∀x P(x)</code> is True ⟺ the truth set equals <code>D</code>, and <code>∃x P(x)</code> is True ⟺ the truth set is NOT <code>∅</code>!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Confusing <code>|P(A) × P(B)|</code> with <code>|P(A × B)|</code>!</strong> Watch the placement of parentheses like a hawk! Suppose <code>|A| = 2</code> and <code>|B| = 3</code>:
(1) <strong><code>|P(A) × P(B)|</code></strong> = <code>|P(A)| · |P(B)| = 2<sup>2</sup> · 2<sup>3</sup> = 4 · 8 = 32 = 2<sup>2+3</sup></code> (exponents <strong>ADD</strong>!).
(2) <strong><code>|P(A × B)|</code></strong> = <code>2<sup>|A × B|</sup> = 2<sup>2·3</sup> = 2<sup>6</sup> = 64</code> (exponents <strong>MULTIPLY</strong>!).
They are almost NEVER equal! Always evaluate from the <strong>innermost parentheses outward</strong>.</p></div>

<h3>5. Representing subsets with bit strings (Rosen 2.2)</h3>
<p>Computers do not store curly braces <code>{ }</code> in CPU registers — they store <strong>bits</strong> (<code>0</code>s and <code>1</code>s). In Rosen Section 2.2 (<em>Computer Representation of Sets</em>), there is an extraordinarily fast, compact way to store any subset of a finite universal set <code>U</code>:</p>

<div class="formula"><span class="lbl">Bit String Representation of a Subset (Rosen 2.2)</span>Fix a finite <strong>ordered</strong> universal set U = { a<sub>1</sub>, a<sub>2</sub>, …, a<sub>n</sub> } of size n.<br>Any subset A ⊆ U is encoded by a bit string b<sub>1</sub>b<sub>2</sub>…b<sub>n</sub> of length n, where:<br><strong>b<sub>i</sub> = 1</strong> if a<sub>i</sub> ∈ A, &nbsp;&nbsp;and&nbsp;&nbsp; <strong>b<sub>i</sub> = 0</strong> if a<sub>i</sub> ∉ A.</div>

<p><strong>Why this idea is pure genius (connecting Power Sets, Bit Strings, and Systems Programming):</strong></p>
<ul>
  <li><strong>Every subset ↔ a unique <code>n</code>-bit string:</strong> Fixing the order of <code>U</code> creates a perfect one-to-one correspondence (bijection) between the power set <code>P(U)</code> and the set of all <code>n</code>-bit strings <code>{0, 1}<sup>n</sup></code>! Look back at Section 3: each bit <code>b<sub>i</sub></code> is literally the ON/OFF switch for element <code>a<sub>i</sub></code>! That immediately gives a second proof that <code>|P(U)| = 2<sup>n</sup></code> (there are <code>2<sup>n</sup></code> bit strings of length <code>n</code>).</li>
  <li><strong>Everyday Linux/backend intuition — file permissions (<code>chmod</code>) &amp; feature flags:</strong> In Linux, the 3 permissions of a file owner form an ordered universal set <code>U = (read, write, execute)</code>. Permission <code>r-x</code> is the subset <code>{read, execute}</code>, encoded by the 3-bit string <code>101</code> (decimal <code>5</code> in <code>chmod 755</code>!). A single 64-bit integer in RAM can represent any subset of 64 flags using just 8 bytes!</li>
  <li><strong>Preview of Lesson 2.4:</strong> Once subsets <code>A</code> and <code>B</code> are bit strings, computing <code>A ∪ B</code>, <code>A ∩ B</code>, and <code>Ā</code> becomes a single CPU bitwise <code>OR</code>, <code>AND</code>, or <code>NOT</code> instruction! We will master bitwise set operations in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-4-phep-toan-tap-hop">Lesson 2.4</a>.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Write U in exact order</span><span class="lz-d">List all <code>n = |U|</code> elements left-to-right on scratch paper (check whether <code>U</code> starts at <code>0</code> or <code>1</code>!).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Mark 1 if present, 0 if absent</span><span class="lz-d">Under each element <code>a<sub>i</sub></code> of <code>U</code>, write <code>1</code> if <code>a<sub>i</sub> ∈ A</code> and <code>0</code> if <code>a<sub>i</sub> ∉ A</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Count length &amp; count 1s</span><span class="lz-d">Self-check: total bits MUST equal <code>|U|</code>, and the number of <code>1</code>s MUST equal <code>|A|</code>!</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">To decode, reverse it</span><span class="lz-d">Align the bit string directly under <code>U</code> and collect every element sitting above a <code>1</code>.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Off-by-one when <code>U</code> starts at <code>0</code>!</strong> Real FPTU Final Exams love giving <code>U = {0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10}</code>. Notice TWO traps: (1) <code>|U| = 11</code>, NOT 10! (2) The <strong>first</strong> (leftmost) bit represents element <code>0</code>, the second bit represents <code>1</code>, and the last bit represents <code>10</code>! Always write the elements of <code>U</code> in a row on your scratch paper and put each <code>0/1</code> directly underneath its element — you will NEVER suffer an off-by-one shift!</p></div>

<h3>✍ Worked examples by hand</h3>

<h4>Example 1 (Basic) — Roster form, duplicates, Rosen's <code>ℕ</code>, and <code>∈</code> vs. <code>⊆</code></h4>
<p><strong>Problem:</strong> Let <code>S = {∅, {∅}, 2, {2, 3}, 2}</code> and <code>T = {x ∈ ℕ | x<sup>2</sup> &lt; 10}</code> (following Rosen's definition of <code>ℕ</code>).<br>
(a) Write <code>S</code> and <code>T</code> cleanly without duplicates and find <code>|S|</code> and <code>|T|</code>.<br>
(b) Determine whether each of the following is True or False: (1) <code>∅ ∈ S</code>, (2) <code>∅ ⊆ S</code>, (3) <code>{∅} ∈ S</code>, (4) <code>{∅} ⊆ S</code>, (5) <code>3 ∈ S</code>, (6) <code>{2, 3} ⊆ S</code>.</p>
<p><strong>Pattern recognition:</strong> Repeated tokens in braces (deduplicate!), set-builder with <code>ℕ</code> (include 0 per Rosen!), and mixed <code>∈</code> / <code>⊆</code> with nested sets.</p>
<p><strong>Step-by-step solution:</strong></p>
<ul>
  <li><strong>Part (a):</strong>
    <br>Step 1: Collapse duplicate <code>2</code> in <code>S</code>. Check that the remaining 4 items — <code>∅</code>, <code>{∅}</code>, <code>2</code>, and <code>{2, 3}</code> — are all distinct (remember <code>∅ ≠ {∅}</code> and <code>2 ≠ {2, 3}</code>).
    <br>Step 2: Clean roster: <strong><code>S = {∅, {∅}, 2, {2, 3}}</code></strong> ⇒ <strong><code>|S| = 4</code></strong>.
    <br>Step 3: Test elements of <code>ℕ = {0, 1, 2, 3, …}</code> in <code>x<sup>2</sup> &lt; 10</code>: <code>0<sup>2</sup> = 0 &lt; 10</code> (✓), <code>1<sup>2</sup> = 1 &lt; 10</code> (✓), <code>2<sup>2</sup> = 4 &lt; 10</code> (✓), <code>3<sup>2</sup> = 9 &lt; 10</code> (✓), <code>4<sup>2</sup> = 16 &lt; 10</code> (✗).
    <br>Step 4: Clean roster: <strong><code>T = {0, 1, 2, 3}</code></strong> ⇒ <strong><code>|T| = 4</code></strong>.</li>
  <li><strong>Part (b):</strong>
    <br>(1) <code>∅ ∈ S</code> → <strong>True</strong> (<code>∅</code> is top-level item #1 of <code>S</code>).
    <br>(2) <code>∅ ⊆ S</code> → <strong>True</strong> (<code>∅</code> is a subset of EVERY set by Theorem 1).
    <br>(3) <code>{∅} ∈ S</code> → <strong>True</strong> (<code>{∅}</code> is top-level item #2 of <code>S</code>).
    <br>(4) <code>{∅} ⊆ S</code> → <strong>True</strong> (strip one layer of braces → element <code>∅ ∈ S</code> is True!).
    <br>(5) <code>3 ∈ S</code> → <strong>False</strong> (<code>3</code> is inside the sealed set <code>{2, 3}</code>, NOT a top-level element of <code>S</code>).
    <br>(6) <code>{2, 3} ⊆ S</code> → <strong>False</strong> (strip one layer of braces → requires BOTH <code>2 ∈ S</code> and <code>3 ∈ S</code>, but <code>3 ∉ S</code>! By contrast, <code>{2, 3} ∈ S</code> is True and <code>{{2, 3}} ⊆ S</code> is True).</li>
</ul>
<p><strong>Conclusion:</strong> Both <code>S</code> and <code>T</code> have cardinality <strong>4</strong>; statements (1)–(4) are <strong>True</strong> while (5) and (6) are <strong>False</strong>.</p>
<pre><code class="language-python"><span class="tok-comment"># 01-ky-hieu-va-tap-con.py — Verify Example 1 with Python set &amp; frozenset</span>
empty = frozenset()
S = {empty, frozenset({empty}), 2, frozenset({2, 3}), 2}

<span class="tok-comment"># Rosen Section 2.1: N = {0, 1, 2, 3, ...} includes 0</span>
T = {x for x in range(0, 20) if x * x &lt; 10}

print(f"|S| = {len(S)}")
print(f"T = {sorted(T)}, |T| = {len(T)}")

checks = [
    ("empty in S", empty in S),
    ("empty &lt;= S", empty.issubset(S)),
    ("{empty} in S", frozenset({empty}) in S),
    ("{empty} &lt;= S", {empty}.issubset(S)),
    ("3 in S", 3 in S),
    ("{2, 3} &lt;= S", {2, 3}.issubset(S)),
    ("{2, 3} in S", frozenset({2, 3}) in S),
    ("{{2, 3}} &lt;= S", {frozenset({2, 3})}.issubset(S)),
]

for label, result in checks:
    print(f"{label:15s} -&gt; {result}")</code></pre>
<div class="out">|S| = 4
T = [0, 1, 2, 3], |T| = 4
empty in S      -&gt; True
empty &lt;= S      -&gt; True
{empty} in S    -&gt; True
{empty} &lt;= S    -&gt; True
3 in S          -&gt; False
{2, 3} &lt;= S     -&gt; False
{2, 3} in S     -&gt; True
{{2, 3}} &lt;= S   -&gt; True</div>

<h4>Example 2 (Intermediate) — Listing <code>P(A)</code> explicitly &amp; comparing nested power sets</h4>
<p><strong>Problem:</strong><br>
(a) Let <code>A = {a, b, b, {c}}</code>. Find <code>|A|</code>, list all elements of <code>P(A)</code>, and state <code>|P(A)|</code> and the number of proper subsets of <code>A</code>.<br>
(b) Compute the cardinality of each expression and identify the largest one: <code>E<sub>1</sub> = P(P(P(∅)))</code>, <code>E<sub>2</sub> = P({1, 2}) × P({3})</code>, <code>E<sub>3</sub> = P({1, 2} × {3})</code>, <code>E<sub>4</sub> = P(P({x, y}))</code>.</p>
<p><strong>Pattern recognition:</strong> Keywords <em>"power set"</em>, <em>"proper subsets"</em>, and nested <code>P(…)</code> with <code>×</code> → use <code>|P(A)| = 2<sup>|A|</sup></code>, <code>|A × B| = |A| · |B|</code>, and peel from the inside out!</p>
<p><strong>Step-by-step solution:</strong></p>
<ul>
  <li><strong>Part (a):</strong>
    <br>Step 1: Collapse duplicate <code>b</code> → <code>A = {a, b, {c}}</code> ⇒ <strong><code>|A| = 3</code></strong> (the 3 elements are <code>a</code>, <code>b</code>, and <code>{c}</code>).
    <br>Step 2: By the power-set formula, <strong><code>|P(A)| = 2<sup>3</sup> = 8</code></strong>, and proper subsets = <code>2<sup>3</sup> − 1 =</code> <strong><code>7</code></strong>.
    <br>Step 3: List systematically by subset size (0, 1, 2, 3) so nothing is missed:
    <br>&nbsp;&nbsp;• Size 0: <code>∅</code> (1 subset)
    <br>&nbsp;&nbsp;• Size 1: <code>{a}</code>, <code>{b}</code>, <code>{{c}}</code> (3 subsets — notice the double braces around <code>{c}</code>!)
    <br>&nbsp;&nbsp;• Size 2: <code>{a, b}</code>, <code>{a, {c}}</code>, <code>{b, {c}}</code> (3 subsets)
    <br>&nbsp;&nbsp;• Size 3: <code>{a, b, {c}}</code> (1 subset)
    <br>Total = <code>1 + 3 + 3 + 1 = 8</code> ✓. Thus <strong><code>P(A) = {∅, {a}, {b}, {{c}}, {a, b}, {a, {c}}, {b, {c}}, {a, b, {c}}}</code></strong>.</li>
  <li><strong>Part (b):</strong> Peel every expression from the inside out:
    <br>• <code>|E<sub>1</sub>| = |P(P(P(∅)))|</code>: <code>|∅| = 0</code> → <code>|P(∅)| = 2<sup>0</sup> = 1</code> → <code>|P(P(∅))| = 2<sup>1</sup> = 2</code> → <code>|P(P(P(∅)))| = 2<sup>2</sup> =</code> <strong><code>4</code></strong>.
    <br>• <code>|E<sub>2</sub>| = |P({1, 2}) × P({3})|</code>: <code>|P({1, 2})| · |P({3})| = 2<sup>2</sup> · 2<sup>1</sup> = 4 · 2 =</code> <strong><code>8</code></strong>.
    <br>• <code>|E<sub>3</sub>| = |P({1, 2} × {3})|</code>: first <code>|{1, 2} × {3}| = 2 · 1 = 2</code> → <code>|E<sub>3</sub>| = 2<sup>2</sup> =</code> <strong><code>4</code></strong>. (Notice <code>|E<sub>2</sub>| = 8 ≠ 4 = |E<sub>3</sub>|</code>!)
    <br>• <code>|E<sub>4</sub>| = |P(P({x, y}))|</code>: <code>|{x, y}| = 2</code> → <code>|P({x, y})| = 2<sup>2</sup> = 4</code> → <code>|P(P({x, y}))| = 2<sup>4</sup> =</code> <strong><code>16</code></strong>.</li>
</ul>
<p><strong>Conclusion:</strong> <code>|A| = 3</code>, <code>|P(A)| = 8</code> (7 proper subsets); among the four expressions, <strong><code>E<sub>4</sub> = P(P({x, y}))</code></strong> has the largest cardinality at <strong><code>16</code></strong>.</p>
<pre><code class="language-python"><span class="tok-comment"># 02-tap-luy-thua.py — Verify Example 2 by constructing actual frozenset power sets</span>
import itertools


def power_set(s):
    items = list(s)
    result = set()
    for r in range(len(items) + 1):
        for comb in itertools.combinations(items, r):
            result.add(frozenset(comb))
    return frozenset(result)


def fmt(obj):
    if isinstance(obj, frozenset):
        if len(obj) == 0:
            return "empty"
        parts = sorted(fmt(x) for x in obj)
        return "{" + ", ".join(parts) + "}"
    return str(obj)


<span class="tok-comment"># Part (a): A = {a, b, b, {c}}</span>
A = frozenset({"a", "b", "b", frozenset({"c"})})
PA = power_set(A)
print(f"|A| = {len(A)}")
print(f"|P(A)| = {len(PA)} (formula 2^{len(A)} = {2 ** len(A)})")
print(f"Proper subsets of A = {len(PA) - 1}")
sorted_subsets = sorted(PA, key=lambda x: (len(x), fmt(x)))
for idx, sub in enumerate(sorted_subsets, 1):
    print(f"  {idx}. {fmt(sub)}")

<span class="tok-comment"># Part (b): Compare 4 nested expressions</span>
empty = frozenset()
E1 = power_set(power_set(power_set(empty)))
E2 = set(itertools.product(power_set({1, 2}), power_set({3})))
E3 = power_set(set(itertools.product({1, 2}, {3})))
E4 = power_set(power_set({"x", "y"}))

print(f"|E1| = |P(P(P(empty)))|     = {len(E1)}")
print(f"|E2| = |P({{1,2}}) x P({{3}})| = {len(E2)}")
print(f"|E3| = |P({{1,2}} x {{3}})|   = {len(E3)}")
print(f"|E4| = |P(P({{x,y}}))|      = {len(E4)}")</code></pre>
<div class="out">|A| = 3
|P(A)| = 8 (formula 2^3 = 8)
Proper subsets of A = 7
  1. empty
  2. {a}
  3. {b}
  4. {{c}}
  5. {a, b}
  6. {a, {c}}
  7. {b, {c}}
  8. {a, b, {c}}
|E1| = |P(P(P(empty)))|     = 4
|E2| = |P({1,2}) x P({3})| = 8
|E3| = |P({1,2} x {3})|   = 4
|E4| = |P(P({x,y}))|      = 16</div>

<h4>Example 3 (Intermediate–Advanced) — Cartesian products <code>A × B ≠ B × A</code> &amp; solving for <code>|A|</code></h4>
<p><strong>Problem:</strong><br>
(a) Let <code>A = {1, 2}</code> and <code>B = {x, y, z}</code>. List <code>A × B</code> and <code>B × A</code>, determine whether <code>A × B = B × A</code>, and compute <code>|A × B|</code> and <code>|A × B × A|</code>.<br>
(b) Suppose <code>A</code> and <code>B</code> are finite sets such that <code>|B| = |A| + 3</code> and <code>|A × B| = 108</code>. Find <code>|A|</code>, <code>|B|</code>, and <code>|P(A)|</code>.</p>
<p><strong>Pattern recognition:</strong> Keywords <em>"Cartesian product"</em>, <em>"<code>A × B</code> has 108 elements"</em> → apply <code>|A × B| = |A| · |B|</code> and solve the quadratic for nonnegative integer <code>|A|</code>.</p>
<p><strong>Step-by-step solution:</strong></p>
<ul>
  <li><strong>Part (a):</strong>
    <br>Step 1: Pair each element of <code>A</code> with every element of <code>B</code>:
    <br><strong><code>A × B = {(1, x), (1, y), (1, z), (2, x), (2, y), (2, z)}</code></strong> ⇒ <code>|A × B| = 2 · 3 =</code> <strong><code>6</code></strong>.
    <br>Step 2: Swap roles for <code>B × A</code>:
    <br><strong><code>B × A = {(x, 1), (x, 2), (y, 1), (y, 2), (z, 1), (z, 2)}</code></strong> ⇒ <code>|B × A| = 3 · 2 =</code> <strong><code>6</code></strong>.
    <br>Step 3: Compare sets: <code>(1, x) ∈ A × B</code> but <code>(1, x) ∉ B × A</code> ⇒ <strong><code>A × B ≠ B × A</code></strong> (they have the same size, NOT the same elements!).
    <br>Step 4: Triple product size: <code>|A × B × A| = |A| · |B| · |A| = 2 · 3 · 2 =</code> <strong><code>12</code></strong>.</li>
  <li><strong>Part (b):</strong>
    <br>Step 1: Let <code>n = |A|</code> (with integer <code>n ≥ 0</code>). Then <code>|B| = n + 3</code>.
    <br>Step 2: Apply <code>|A × B| = |A| · |B|</code>: <code>n(n + 3) = 108</code>.
    <br>Step 3: Expand and factor: <code>n<sup>2</sup> + 3n − 108 = 0</code> ⇒ <code>(n − 9)(n + 12) = 0</code> ⇒ <code>n = 9</code> or <code>n = −12</code>.
    <br>Step 4: Discard <code>n = −12</code> because cardinality cannot be negative! Check: <code>9 · 12 = 108</code> ✓.
    <br>Step 5: Therefore <strong><code>|A| = 9</code></strong>, <strong><code>|B| = 12</code></strong>, and <strong><code>|P(A)| = 2<sup>9</sup> = 512</code></strong>.</li>
</ul>
<p><strong>Conclusion:</strong> <code>A × B ≠ B × A</code> even though both have 6 pairs, <code>|A × B × A| = 12</code>, and in Part (b) <code>|A| = 9</code>, <code>|B| = 12</code>, <code>|P(A)| = 512</code>.</p>
<pre><code class="language-python"><span class="tok-comment"># 03-tich-descartes.py — Verify Example 3 with itertools.product</span>
import itertools

A = [1, 2]
B = ["x", "y", "z"]

AxB = list(itertools.product(A, B))
BxA = list(itertools.product(B, A))
AxBxA = list(itertools.product(A, B, A))

print(f"A x B = {AxB}")
print(f"|A x B| = {len(AxB)}")
print(f"B x A = {BxA}")
print(f"|B x A| = {len(BxA)}")
print(f"A x B == B x A? {set(AxB) == set(BxA)}")
print(f"|A x B x A| = {len(AxBxA)}")

<span class="tok-comment"># Empty Cartesian product check</span>
print(f"A x empty == empty? {len(list(itertools.product(A, []))) == 0}")

<span class="tok-comment"># Part (b): |B| = |A| + 3 and |A x B| = 108</span>
solutions = [n for n in range(0, 100) if n * (n + 3) == 108]
n = solutions[0]
print(f"Solve n*(n + 3) = 108 -&gt; |A| = {n}, |B| = {n + 3}, |P(A)| = {2 ** n}")</code></pre>
<div class="out">A x B = [(1, 'x'), (1, 'y'), (1, 'z'), (2, 'x'), (2, 'y'), (2, 'z')]
|A x B| = 6
B x A = [('x', 1), ('x', 2), ('y', 1), ('y', 2), ('z', 1), ('z', 2)]
|B x A| = 6
A x B == B x A? False
|A x B x A| = 12
A x empty == empty? True
Solve n*(n + 3) = 108 -&gt; |A| = 9, |B| = 12, |P(A)| = 512</div>

<h4>Example 4 (FE-level) — Bit strings on a 0-indexed universal set &amp; CMS permission bitmask</h4>
<p><strong>Problem:</strong><br>
(a) Let the ordered universal set be <code>U = {0, 1, 2, 3, 4, 5, 6, 7, 8, 9}</code>. Find the bit string representing <code>S = {0, 2, 3, 7, 9}</code>, and find the subset represented by the bit string <code>0100110010</code>.<br>
(b) On a hypothetical <code>cuongthai.com</code> CMS (assumed data), the ordered permission universe is <code>U<sub>perm</sub> = (read, write, delete, export, admin, audit)</code>. Find the bit string and decimal bitmask for <code>Editor = {read, write, export}</code>, count how many distinct permission bundles exist, and decode the bit string <code>100011</code>.</p>
<p><strong>Pattern recognition:</strong> Keywords <em>"bit string representing the subset"</em> and <em>"universal set U"</em> → align every bit directly under the ordered elements of <code>U</code>, verify length = <code>|U|</code> and count of <code>1</code>s = <code>|S|</code>!</p>
<p><strong>Step-by-step solution:</strong></p>
<ul>
  <li><strong>Part (a) — Encode <code>S = {0, 2, 3, 7, 9}</code> against <code>U = {0, 1, 2, 3, 4, 5, 6, 7, 8, 9}</code> (<code>|U| = 10</code>):</strong>
    <br>Position-by-position check: <code>0</code>(1), <code>1</code>(0), <code>2</code>(1), <code>3</code>(1), <code>4</code>(0), <code>5</code>(0), <code>6</code>(0), <code>7</code>(1), <code>8</code>(0), <code>9</code>(1).
    <br>Read left-to-right: <strong><code>1011000101</code></strong>. Self-check: length = <code>10 = |U|</code> ✓, number of 1s = <code>5 = |S|</code> ✓!</li>
  <li><strong>Part (a) — Decode <code>0100110010</code> against <code>U</code>:</strong>
    <br>Bits equal to <code>1</code> sit under positions: <code>1</code>, <code>4</code>, <code>5</code>, and <code>8</code>.
    <br>Decoded subset: <strong><code>{1, 4, 5, 8}</code></strong>. Self-check: 4 ones → 4 elements ✓!</li>
  <li><strong>Part (b) — Permission bitmask on <code>U<sub>perm</sub></code> (<code>|U<sub>perm</sub>| = 6</code>):</strong>
    <br>Step 1: Check each permission for <code>Editor = {read, write, export}</code>: <code>read</code>(1), <code>write</code>(1), <code>delete</code>(0), <code>export</code>(1), <code>admin</code>(0), <code>audit</code>(0) → bit string <strong><code>110100</code></strong>.
    <br>Step 2: Convert binary <code>110100<sub>2</sub></code> to decimal: <code>1·32 + 1·16 + 0·8 + 1·4 + 0·2 + 0·1 = 32 + 16 + 4 =</code> <strong><code>52</code></strong>.
    <br>Step 3: Total possible permission bundles = <code>|P(U<sub>perm</sub>)| = 2<sup>6</sup> =</code> <strong><code>64</code></strong>.
    <br>Step 4: Decode <code>100011</code>: positions 1, 5, 6 are <code>1</code> → <strong><code>{read, admin, audit}</code></strong>.</li>
</ul>
<p><strong>Conclusion:</strong> <code>S</code> encodes to <strong><code>1011000101</code></strong>, <code>0100110010</code> decodes to <strong><code>{1, 4, 5, 8}</code></strong>, the Editor role bitmask is <strong><code>110100</code> (decimal 52)</strong> out of <strong>64</strong> possible bundles, and <code>100011</code> decodes to <strong><code>{read, admin, audit}</code></strong>.</p>
<pre><code class="language-python"><span class="tok-comment"># 04-chuoi-bit.py — Verify Example 4 bit string encoder &amp; decoder</span>
def to_bitstring(universe, subset):
    return "".join("1" if x in subset else "0" for x in universe)


def from_bitstring(universe, bitstr):
    return [x for x, b in zip(universe, bitstr) if b == "1"]


<span class="tok-comment"># Part (a): 0-indexed universal set U = {0, 1, ..., 9}</span>
U = list(range(0, 10))
S = {0, 2, 3, 7, 9}
bs = to_bitstring(U, S)
decoded = from_bitstring(U, "0100110010")

print(f"|U| = {len(U)}")
print(f"Subset {sorted(S)} -&gt; bit string = {bs}")
print(f"Bit string 0100110010 -&gt; subset = {decoded}")

<span class="tok-comment"># Part (b): Hypothetical CMS permission bitmask on cuongthai.com</span>
U_perm = ("read", "write", "delete", "export", "admin", "audit")
role_editor = {"read", "write", "export"}
perm_bits = to_bitstring(U_perm, role_editor)
perm_int = int(perm_bits, 2)
decoded_perm = from_bitstring(U_perm, "100011")

print(f"Editor permissions -&gt; {perm_bits} (decimal bitmask = {perm_int})")
print(f"Total possible permission bundles = 2^{len(U_perm)} = {2 ** len(U_perm)}")
print(f"Bit string 100011 -&gt; {decoded_perm}")</code></pre>
<div class="out">|U| = 10
Subset [0, 2, 3, 7, 9] -&gt; bit string = 1011000101
Bit string 0100110010 -&gt; subset = [1, 4, 5, 8]
Editor permissions -&gt; 110100 (decimal bitmask = 52)
Total possible permission bundles = 2^6 = 64
Bit string 100011 -&gt; ['read', 'admin', 'audit']</div>

<h3>🐍 Check it with Python</h3>
<p>Python's standard library makes sets, power sets, Cartesian products, and bit strings tangible — AND teaches you two classic Python gotchas that trip up even working developers:</p>
<ul>
  <li><strong>Gotcha #1 — <code>{}</code> is an empty <code>dict</code>, NOT an empty <code>set</code>!</strong> Always write <strong><code>set()</code></strong> (or <code>frozenset()</code>) to create <code>∅</code>.</li>
  <li><strong>Gotcha #2 — A Python <code>set</code> CANNOT contain another <code>set</code>!</strong> Because a Python <code>set</code> is mutable (changeable), it is <em>unhashable</em> — running <code>{{1}}</code> raises <code>TypeError: unhashable type: 'set'</code>. To represent nested sets like <code>{∅, {∅}}</code> or a power set <code>P(A)</code>, wrap inner sets in <strong><code>frozenset</code></strong> (an immutable, hashable set)!</li>
  <li><strong>Two standard-library workhorses:</strong> <code>itertools.combinations(A, r)</code> generates every <code>r</code>-element subset cleanly (loop <code>r = 0..len(A)</code> to build <code>P(A)</code>), and <code>itertools.product(A, B, …)</code> generates the exact Cartesian product <code>A × B × …</code>!</li>
</ul>
<p><strong>How to run this script yourself:</strong> Save the code below as <code>sets_lab.py</code>, open your terminal in that folder, and run <code>python3 sets_lab.py</code> (macOS/Linux) or <code>py sets_lab.py</code> (Windows). Watch the exponential bar chart of <code>2<sup>n</sup></code>, the exact 1-to-1 table between 3-bit strings and subsets, and the Cartesian product SKU generator!</p>
<pre><code class="language-python"><span class="tok-comment"># 05-tap-hop-tong-hop.py — set vs frozenset, power set growth, bit bijection, Cartesian SKUs</span>
import itertools

<span class="tok-comment"># 1. Python gotcha: {} is dict, set() is empty set; nested sets require frozenset</span>
print("type({})      =", type({}).__name__)
print("type(set())   =", type(set()).__name__)
nested = {frozenset(), frozenset({frozenset()})}
print("len({empty, {empty}}) =", len(nested))

<span class="tok-comment"># 2. Power set growth: |P(A)| = 2^n for n = 0..5</span>
print("--- Power set growth |P(A)| = 2^n ---")
for n in range(6):
    A = list(range(1, n + 1))
    subsets = [
        comb
        for r in range(n + 1)
        for comb in itertools.combinations(A, r)
    ]
    bar = "#" * len(subsets)
    print(f"n = {n}: |P(A)| = {len(subsets):2d}  {bar}")

<span class="tok-comment"># 3. Exact 1-to-1 correspondence: 3-bit strings &lt;-&gt; subsets of U = (read, write, delete)</span>
print("--- Bijection: 3-bit strings &lt;-&gt; P(U) ---")
U_small = ("read", "write", "delete")
for bits in itertools.product((0, 1), repeat=3):
    bitstr = "".join(str(b) for b in bits)
    sub = [item for item, b in zip(U_small, bits) if b == 1]
    label = "{" + ", ".join(sub) + "}" if sub else "empty"
    print(f"  {bitstr}  &lt;-&gt;  {label}")

<span class="tok-comment"># 4. Cartesian product for e-commerce SKUs (hypothetical FPTU merch store)</span>
print("--- Cartesian product: SKU generator ---")
sizes = ("S", "M", "L")
colors = ("Orange", "Black")
campuses = ("HN", "HCM")
skus = list(itertools.product(sizes, colors, campuses))
print(f"|sizes x colors x campuses| = {len(sizes)} * {len(colors)} * {len(campuses)} = {len(skus)}")
print(f"First 4 SKUs: {skus[:4]}")
print(f"sizes x colors == colors x sizes? {set(itertools.product(sizes, colors)) == set(itertools.product(colors, sizes))}")
print(f"sizes x empty = {list(itertools.product(sizes, ()))}, len = {len(list(itertools.product(sizes, ())))}")</code></pre>
<div class="out">type({})      = dict
type(set())   = set
len({empty, {empty}}) = 2
--- Power set growth |P(A)| = 2^n ---
n = 0: |P(A)| =  1  #
n = 1: |P(A)| =  2  ##
n = 2: |P(A)| =  4  ####
n = 3: |P(A)| =  8  ########
n = 4: |P(A)| = 16  ################
n = 5: |P(A)| = 32  ################################
--- Bijection: 3-bit strings &lt;-&gt; P(U) ---
  000  &lt;-&gt;  empty
  001  &lt;-&gt;  {delete}
  010  &lt;-&gt;  {write}
  011  &lt;-&gt;  {write, delete}
  100  &lt;-&gt;  {read}
  101  &lt;-&gt;  {read, delete}
  110  &lt;-&gt;  {read, write}
  111  &lt;-&gt;  {read, write, delete}
--- Cartesian product: SKU generator ---
|sizes x colors x campuses| = 3 * 2 * 2 = 12
First 4 SKUs: [('S', 'Orange', 'HN'), ('S', 'Orange', 'HCM'), ('S', 'Black', 'HN'), ('S', 'Black', 'HCM')]
sizes x colors == colors x sizes? False
sizes x empty = [], len = 0</div>

<h3>🎯 What the exam asks</h3>
<p>Looking across real FPTU MAD101 Progress Test 1 and Final Exam papers, Section 2.1 and bit-string questions consistently show up in <strong>five recurring patterns</strong>:</p>
<ol>
  <li><strong>Cardinality with duplicates &amp; nested sets:</strong> Giving a set like <code>{1, 2, 2, 3, 3, 4}</code> or <code>{∅, {∅}, {a, c}}</code> and asking for <code>|A|</code> and <code>|P(A)|</code> — or feeding those sizes directly into a counting/function question. Keywords: <em>"cardinality"</em>, <em>"power set"</em>.</li>
  <li><strong>True/False on <code>∈</code> vs. <code>⊆</code> and <code>∅</code> vs. <code>{∅}</code>:</strong> Mixing <code>∅ ∈ S</code>, <code>∅ ⊆ S</code>, <code>{1} ∈ S</code>, <code>{1} ⊆ S</code>. Keyword: <em>"Which statement is TRUE / FALSE?"</em></li>
  <li><strong>Comparing cardinalities of nested power sets &amp; Cartesian products:</strong> Asking <em>"Which set has the maximal / largest cardinality?"</em> among mixes of <code>P(P(…))</code>, <code>P(A) × P(B)</code>, and <code>P(A × B)</code>.</li>
  <li><strong>Cartesian product equations &amp; empty-product logic:</strong> Asking what <code>A × B = ∅</code> implies (<code>∨</code> vs. <code>∧</code> vs. <code>⊕</code>), or giving <code>|B| = |A| + k</code> and <code>|A × B| = M</code> to solve for <code>|A|</code>.</li>
  <li><strong>Bit string of a subset:</strong> Giving an ordered universal set <code>U</code> (often starting at <code>0</code>!) and asking for <em>"the bit string representing the subset…"</em>.</li>
</ol>

<p><strong>6 exam-style practice questions (fresh numbers — solve on paper first, then inspect the answers &amp; Python proof!):</strong></p>

<p><strong>Question 1.</strong> Given <code>A = {2, 4, 4, 6, 8, 8, 8, 10}</code>. Find <code>|A|</code> and <code>|P(A)|</code>.<br>
A. <code>|A| = 8, |P(A)| = 256</code> &nbsp;&nbsp;|&nbsp;&nbsp; B. <code>|A| = 5, |P(A)| = 25</code> &nbsp;&nbsp;|&nbsp;&nbsp; C. <code>|A| = 5, |P(A)| = 32</code> &nbsp;&nbsp;|&nbsp;&nbsp; D. <code>|A| = 5, |P(A)| = 31</code><br>
<em>Answer:</em> <strong>C</strong>. Collapsing duplicates yields <code>A = {2, 4, 6, 8, 10}</code>, so <code>|A| = 5</code> and <code>|P(A)| = 2<sup>5</sup> = 32</code>. <em>Why the distractors tempt you:</em> A forgets to collapse duplicates (counting 8 raw tokens → <code>2<sup>8</sup> = 256</code>); B computes <code>5<sup>2</sup> = 25</code> instead of <code>2<sup>5</sup></code>; D subtracts 1 (that counts proper subsets, not all subsets in <code>P(A)</code>!).</p>

<p><strong>Question 2.</strong> Let <code>S = {∅, {1}, {1, 2}}</code>. Which of the following statements is <strong>FALSE</strong>?<br>
A. <code>∅ ∈ S</code> &nbsp;&nbsp;|&nbsp;&nbsp; B. <code>∅ ⊆ S</code> &nbsp;&nbsp;|&nbsp;&nbsp; C. <code>{1} ∈ S</code> &nbsp;&nbsp;|&nbsp;&nbsp; D. <code>{1} ⊆ S</code><br>
<em>Answer:</em> <strong>D</strong>. Testing <code>{1} ⊆ S</code> requires stripping one layer of braces and checking <code>1 ∈ S</code>. Look at the 3 top-level elements of <code>S</code>: <code>∅</code>, <code>{1}</code>, and <code>{1, 2}</code> — bare <code>1</code> is NOT among them! <em>Why the distractors tempt you:</em> Students see <code>{1}</code> inside <code>S</code> and mistakenly assume <code>{1} ∈ S</code> automatically makes <code>{1} ⊆ S</code> true — in fact, <code>{{1}} ⊆ S</code> is true, NOT <code>{1} ⊆ S</code>!</p>

<p><strong>Question 3.</strong> Let the ordered universal set be <code>U = {0, 1, 2, 3, 4, 5, 6, 7, 8}</code>. What is the bit string representing the subset <code>A = {0, 2, 5, 6, 8}</code>?<br>
A. <code>101001101</code> &nbsp;&nbsp;|&nbsp;&nbsp; B. <code>0101001101</code> &nbsp;&nbsp;|&nbsp;&nbsp; C. <code>10100110</code> &nbsp;&nbsp;|&nbsp;&nbsp; D. <code>101101101</code><br>
<em>Answer:</em> <strong>A</strong>. Here <code>|U| = 9</code> (from 0 to 8). Aligning each element: <code>0(1), 1(0), 2(1), 3(0), 4(0), 5(1), 6(1), 7(0), 8(1)</code> → <strong><code>101001101</code></strong> (9 bits, five 1s). <em>Why the distractors tempt you:</em> B prepends an extra 0 (10 bits); C forgets that 0..8 has 9 elements and drops the final <code>1</code> for <code>8</code>; D slips by putting a <code>1</code> at position <code>3</code> instead of leaving <code>3</code> and <code>4</code> as <code>0</code>.</p>

<p><strong>Question 4.</strong> Let <code>A</code> and <code>B</code> be two sets. Assume that <code>A × B = ∅</code>. Which condition is logically equivalent to <code>A × B = ∅</code>?<br>
A. <code>(A = ∅) ∧ (B = ∅)</code> &nbsp;&nbsp;|&nbsp;&nbsp; B. <code>(A = ∅) ∨ (B = ∅)</code> &nbsp;&nbsp;|&nbsp;&nbsp; C. <code>(A = ∅) ⊕ (B = ∅)</code> &nbsp;&nbsp;|&nbsp;&nbsp; D. <code>A = B</code><br>
<em>Answer:</em> <strong>B</strong>. A Cartesian product is empty if and only if <em>at least one</em> factor is empty: <code>(A = ∅) ∨ (B = ∅)</code>. <em>Why the distractors tempt you:</em> A (<code>∧</code>) fails when <code>A = {1}, B = ∅</code> (product IS empty even though <code>A ≠ ∅</code>); C (exclusive OR <code>⊕</code>) fails when BOTH <code>A = ∅</code> and <code>B = ∅</code> (<code>∅ × ∅ = ∅</code>, yet <code>T ⊕ T = F</code>!).</p>

<p><strong>Question 5.</strong> Which of the following sets has the <strong>LARGEST</strong> cardinality?<br>
A. <code>P({1, 2}) × P({a, b, c})</code> &nbsp;&nbsp;|&nbsp;&nbsp; B. <code>P({1, 2} × {a, b, c})</code> &nbsp;&nbsp;|&nbsp;&nbsp; C. <code>P(P(P({a})))</code> &nbsp;&nbsp;|&nbsp;&nbsp; D. <code>{1, 2, 3, 4, 5} × {a, b, c, d}</code><br>
<em>Answer:</em> <strong>B</strong>. Compute all four:
(A) <code>2<sup>2</sup> · 2<sup>3</sup> = 4 · 8 = 32</code>;
(B) <code>2<sup>2·3</sup> = 2<sup>6</sup> = 64</code>;
(C) <code>|{a}| = 1 → 2 → 4 → 2<sup>4</sup> = 16</code>;
(D) <code>5 · 4 = 20</code>.
Maximum is <strong>B (64)</strong>! <em>Why the distractors tempt you:</em> C looks scary with three nested <code>P</code>s, tempting students to guess C blindly without computing <code>1 → 2 → 4 → 2<sup>4</sup> = 16</code>; A looks almost identical to B, trapping anyone who mixes up <code>P(A) × P(B)</code> with <code>P(A × B)</code>!</p>

<p><strong>Question 6.</strong> Let <code>A</code> and <code>B</code> be finite sets such that <code>|B| = |A| + 2</code> and <code>|A × B| = 80</code>. Find <code>|A|</code>.<br>
A. <code>10</code> &nbsp;&nbsp;|&nbsp;&nbsp; B. <code>9</code> &nbsp;&nbsp;|&nbsp;&nbsp; C. <code>8</code> &nbsp;&nbsp;|&nbsp;&nbsp; D. <code>7</code><br>
<em>Answer:</em> <strong>C</strong>. Solve <code>n(n + 2) = 80</code> ⇒ <code>n<sup>2</sup> + 2n − 80 = 0</code> ⇒ <code>(n − 8)(n + 10) = 0</code> ⇒ <code>|A| = 8</code> (since <code>n ≥ 0</code>), and <code>|B| = 10</code>. <em>Why the distractors tempt you:</em> A (<code>10</code>) is the value of <code>|B|</code> — students solve the pair <code>(8, 10)</code> correctly and then accidentally click the bigger number without re-reading "Find <code>|A|</code>"!</p>

<pre><code class="language-python"><span class="tok-comment"># 06-de.py — Automated Python verification of all 6 exam questions</span>
import itertools


def pset_size(n):
    return 2 ** n


<span class="tok-comment"># Q1: A = {2, 4, 4, 6, 8, 8, 8, 10} -&gt; |A| and |P(A)|</span>
A1 = {2, 4, 4, 6, 8, 8, 8, 10}
print(f"Q1 (Answer C): |A| = {len(A1)}, |P(A)| = {pset_size(len(A1))}")

<span class="tok-comment"># Q2: S = {empty, {1}, {1, 2}} -&gt; which statement is FALSE?</span>
empty = frozenset()
S2 = {empty, frozenset({1}), frozenset({1, 2})}
q2 = {
    "A (empty in S)": empty in S2,
    "B (empty &lt;= S)": empty.issubset(S2),
    "C ({1} in S)": frozenset({1}) in S2,
    "D ({1} &lt;= S)": {1}.issubset(S2),
}
print(f"Q2 (Answer D = FALSE): {q2}")

<span class="tok-comment"># Q3: U = {0,1,2,3,4,5,6,7,8}, subset A = {0, 2, 5, 6, 8}</span>
U3 = list(range(0, 9))
A3 = {0, 2, 5, 6, 8}
bs3 = "".join("1" if x in A3 else "0" for x in U3)
print(f"Q3 (Answer A): bit string = {bs3} (length = {len(bs3)})")

<span class="tok-comment"># Q4: Test equivalence of (A x B == empty) with 4 candidate conditions on sample sets</span>
samples = [set(), {1}, {1, 2}]
q4_matches = {"A (AND)": True, "B (OR)": True, "C (XOR)": True, "D (A==B)": True}
for A, B in itertools.product(samples, repeat=2):
    prod_empty = len(list(itertools.product(A, B))) == 0
    a0, b0 = (len(A) == 0), (len(B) == 0)
    if (a0 and b0) != prod_empty:
        q4_matches["A (AND)"] = False
    if (a0 or b0) != prod_empty:
        q4_matches["B (OR)"] = False
    if (a0 ^ b0) != prod_empty:
        q4_matches["C (XOR)"] = False
    if (A == B) != prod_empty:
        q4_matches["D (A==B)"] = False
print(f"Q4 (Answer B = OR): {q4_matches}")

<span class="tok-comment"># Q5: Largest cardinality among 4 sets</span>
q5_sizes = {
    "A: P({1,2}) x P({a,b,c})": pset_size(2) * pset_size(3),
    "B: P({1,2} x {a,b,c})": pset_size(2 * 3),
    "C: P(P(P({a})))": pset_size(pset_size(pset_size(1))),
    "D: {1,2,3,4,5} x {a,b,c,d}": 5 * 4,
}
max_key = max(q5_sizes, key=q5_sizes.get)
print(f"Q5 (Answer B): {q5_sizes} -&gt; max = {max_key}")

<span class="tok-comment"># Q6: |B| = |A| + 2 and |A x B| = 80 -&gt; find |A|</span>
ans6 = [n for n in range(0, 50) if n * (n + 2) == 80][0]
print(f"Q6 (Answer C): |A| = {ans6}, |B| = {ans6 + 2}, |A x B| = {ans6 * (ans6 + 2)}")</code></pre>
<div class="out">Q1 (Answer C): |A| = 5, |P(A)| = 32
Q2 (Answer D = FALSE): {'A (empty in S)': True, 'B (empty &lt;= S)': True, 'C ({1} in S)': True, 'D ({1} &lt;= S)': False}
Q3 (Answer A): bit string = 101001101 (length = 9)
Q4 (Answer B = OR): {'A (AND)': False, 'B (OR)': True, 'C (XOR)': False, 'D (A==B)': False}
Q5 (Answer B): {'A: P({1,2}) x P({a,b,c})': 32, 'B: P({1,2} x {a,b,c})': 64, 'C: P(P(P({a})))': 16, 'D: {1,2,3,4,5} x {a,b,c,d}': 20} -&gt; max = B: P({1,2} x {a,b,c})
Q6 (Answer C): |A| = 8, |B| = 10, |A x B| = 80</div>

<p><strong>Fast exam tips &amp; self-checks (under 40 seconds per question):</strong></p>
<ul>
  <li><strong>Cardinality sanity checks:</strong> Every finite cardinality <code>|A|</code> is an integer <code>≥ 0</code>; every power-set size <code>|P(A)|</code> MUST be a power of 2 (<code>1, 2, 4, 8, 16, 32, 64, …</code> — NEVER <code>0</code>, NEVER <code>6</code>, NEVER <code>25</code>!).</li>
  <li><strong>Bit-string 2-second audit:</strong> Count the total digits in your answer (must equal <code>|U|</code>!) and count the number of <code>1</code>s (must equal <code>|A|</code>!). That single check eliminates almost every distractor immediately.</li>
  <li><strong>Plug small test cases for abstract set identities:</strong> Unsure whether <code>A × B = ∅</code> matches <code>∧</code>, <code>∨</code>, or <code>⊕</code>? Test just 3 tiny pairs: <code>(∅, ∅)</code>, <code>({1}, ∅)</code>, and <code>({1}, {2})</code> — wrong formulas collapse in 10 seconds!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Guessing "the scariest-looking nested <code>P(P(…))</code>" without evaluating inside-out!</strong> On Question 5 above, <code>P(P(P({a})))</code> has THREE nested <code>P</code>s yet only <strong>16</strong> elements (<code>1 → 2 → 4 → 16</code>), whereas <code>P({1, 2} × {a, b, c})</code> has ONE <code>P</code> and <strong>64</strong> elements! Always spend 10 seconds writing the chain of sizes on scratch paper — never judge by visual complexity.</p></div>

<h3>How it works on the job</h3>
<p>Every concept in this lesson shows up directly in Node.js, Spring Boot/Java, PostgreSQL, and Linux production code:</p>
<ul>
  <li><strong>Database tables ARE subsets of Cartesian products (<a href="/academy/courses/introduction-to-databases">DBI202</a> &amp; <a href="/courses/postgresql">PostgreSQL</a>):</strong> A table <code>enrollments(student_id, course_id, term)</code> is literally a finite subset of <code>StudentIDs × CourseIDs × Terms</code>. And forgetting the <code>ON</code> condition in a SQL <code>JOIN</code> accidentally triggers a <code>CROSS JOIN</code> — computing the full Cartesian product <code>A × B</code>! Joining a 10,000-row <code>users</code> table with a 50,000-row <code>orders</code> table without a join predicate tries to materialize <code>500,000,000</code> tuples and can OOM your database!</li>
  <li><strong><code>Set</code> vs. <code>Array</code>/<code>List</code> in JavaScript/TypeScript &amp; Java:</strong> Checking <code>allowedRoles.has(role)</code> in a JS <code>Set</code> or Java <code>HashSet</code> runs in <code>O(1)</code> average time and guarantees deduplication automatically, whereas scanning an array takes <code>O(n)</code>. In Python, using <code>set</code> vs. <code>frozenset</code> determines whether a collection can be used as a dictionary key or cache key (e.g., caching a query keyed by a subset of filter tags!).</li>
  <li><strong>Bitmasks (bit strings packed into integers) power permissions &amp; flags:</strong> UNIX/Linux file modes (<code>rwx</code> = 3-bit string), Discord's API permission flags (64-bit integer bitfields), and Java's <code>EnumSet</code> (which internally stores a subset of enum values as a single <code>long</code> 64-bit bit string!) all apply Rosen 2.2 directly to save memory and speed up permission checks.</li>
  <li><strong>Attacker / security angle — Cartesian-product DoS &amp; bitmask misalignment:</strong> Consider two real-world bug classes on a hypothetical <code>cuongthai.com</code> backend (assumed numbers): (1) <em>Unbounded Cartesian product DoS:</em> an admin report endpoint accepts arrays of <code>campuses[]</code>, <code>courses[]</code>, and <code>semesters[]</code> and builds every combination with nested loops (<code>|A × B × C|</code>) or a SQL <code>CROSS JOIN</code>. An attacker sends 3 arrays of 500 items each → <code>500 × 500 × 500 = 125,000,000</code> combinations, exhausting Node.js memory and stalling the VPS! <strong>Defense:</strong> validate &amp; deduplicate input arrays with a <code>Set</code>, cap each dimension and total product size before computing, and always require explicit SQL <code>JOIN … ON</code> predicates. (2) <em>Bitmask privilege escalation:</em> if a microservice inserts a new permission into the <em>middle</em> of the ordered universal set <code>U<sub>perm</sub></code> (shifting bit positions of existing flags!), old tokens stored as integers suddenly decode to higher privileges (e.g., <code>export</code> shifts into <code>admin</code>!). <strong>Defense:</strong> treat bitmask positions as append-only immutable constants (never reorder or insert in the middle), or store explicit named permission sets when human readability outweighs saving a few bytes.</li>
  <li><strong>Cross-link map across cuongthai.com:</strong> Continue straight to <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-4-phep-toan-tap-hop">Lesson 2.4 (Set operations, set identities &amp; inclusion–exclusion)</a> to operate on sets and bit strings. To sharpen your Python set &amp; comprehension skills, see <a href="/courses/python/learn?lessonSlug=py-3-2-dict-set">Python · 3.2 Dict and set</a> and <a href="/courses/python/learn?lessonSlug=py-3-3-comprehension">Python · 3.3 Comprehensions</a>. For coding interviews using hash sets and bitmasks, study <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-1-hash-map">DSA Interview · 1.1 Hash map &amp; set</a> and <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-5-bit">DSA Interview · 1.4 Bit manipulation &amp; bitmasks</a> (and Academy <a href="/academy/courses/data-structures-and-algorithms">CSD201</a>). For sets in databases and probability, see Academy <a href="/academy/courses/introduction-to-databases">DBI202</a>, <a href="/courses/postgresql">PostgreSQL</a>, <a href="/academy/courses/statistics-and-probability">MAS291</a>, and <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-1-4-tap-hop-logic">Math for ML · 1.4 Sets, logic &amp; proofs</a>.</li>
</ul>

<div class="callout warn"><strong>★ Advanced / beyond syllabus (not tested on MAD101):</strong> Two mind-bending discoveries show why set theory is deeper than it looks! (1) <strong>Russell's Paradox:</strong> If you allow <em>any</em> unrestricted set-builder predicate <code>{x | P(x)}</code>, define <code>R = {S | S ∉ S}</code> (the set of all sets that do not contain themselves). Ask: is <code>R ∈ R</code>? If <code>R ∈ R</code>, then by definition <code>R ∉ R</code>; if <code>R ∉ R</code>, then by definition <code>R ∈ R</code> — a logical explosion! That paradox forced mathematicians to replace "naive set theory" with axiomatic set theory (ZFC), where set-builder must ALWAYS draw from an existing set <code>{x ∈ D | P(x)}</code>. (2) <strong>Cantor's Theorem:</strong> For EVERY set <code>A</code> — even an infinite one! — the power set <code>P(A)</code> is strictly larger than <code>A</code> (no bijection exists between <code>A</code> and <code>P(A)</code>). So <code>|ℕ| &lt; |P(ℕ)| &lt; |P(P(ℕ))| &lt; …</code> — there is an endless ladder of ever-larger infinities!</div>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"In JavaScript or Python, when should you reach for a <code>Set</code> instead of an <code>Array</code>/<code>list</code>, and what is the trade-off?"</strong><br>
  <em>Short answer:</em> Reach for a <code>Set</code> when order and duplicates do not matter and you need fast membership checks (<code>x in s</code>) or deduplication: hash-based sets give <code>O(1)</code> average lookup vs. <code>O(n)</code> linear scan for an array. The trade-off is extra hash-table memory overhead and (in Python) elements must be hashable (immutable, like tuples or <code>frozenset</code>).</li>
  <li><strong>"Why can an accidental SQL <code>CROSS JOIN</code> take down a production database, and how does it relate to discrete math?"</strong><br>
  <em>Short answer:</em> A <code>CROSS JOIN</code> computes the Cartesian product <code>A × B</code> with cardinality <code>|A| · |B|</code>. Even two moderate tables of 50,000 rows each produce <code>2.5 × 10<sup>9</sup></code> rows — blowing up CPU, temp disk, and RAM. Always verify join predicates and inspect <code>EXPLAIN</code> plans to ensure no unintended Cartesian product occurs.</li>
  <li><strong>"You are asked to generate all subsets (the power set) of a list of <code>n</code> feature flags in an algorithm problem. What is the time/space complexity, and for what values of <code>n</code> is it practical?"</strong><br>
  <em>Short answer:</em> Since <code>|P(A)| = 2<sup>n</sup></code> and copying each subset takes up to <code>O(n)</code>, generating the full power set takes <code>O(n · 2<sup>n</sup>)</code> time. It is fast up to roughly <code>n ≈ 20</code> (<code>2<sup>20</sup> ≈ 10<sup>6</sup></code> subsets), and completely infeasible by <code>n = 40</code> (<code>2<sup>40</sup> &gt; 10<sup>12</sup></code>). When you only need to <em>store or manipulate</em> a subset of <code>n ≤ 64</code> flags, encode it as a single 64-bit integer bitmask!</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Solve on paper first (4 min):</strong> Let <code>A = {0, 1, 1, {2}, ∅}</code>. Find <code>|A|</code> and <code>|P(A)|</code>, then decide True/False for: (i) <code>∅ ∈ A</code>, (ii) <code>∅ ⊆ A</code>, (iii) <code>2 ∈ A</code>, (iv) <code>{2} ∈ A</code>.</li>
    <li><strong>Solve on paper first (4 min):</strong> Explicitly list all subsets in <code>P({x, y, z})</code> grouped by size (0, 1, 2, 3), count how many proper subsets exist, and compute <code>|P(P(∅))|</code>.</li>
    <li><strong>Solve on paper first (5 min):</strong> Let <code>X = {1, 2, 3}</code> and <code>Y = {a, b}</code>. Find <code>|X × Y|</code> and verify whether <code>X × Y = Y × X</code>. Then solve: if <code>|B| = |A| + 4</code> and <code>|A × B| = 60</code>, find <code>|A|</code>.</li>
    <li><strong>Solve on paper &amp; verify in Python (5 min):</strong> Let <code>U = {0, 1, 2, 3, 4, 5, 6, 7}</code>. Encode <code>{1, 3, 4, 7}</code> as an 8-bit string and decode <code>10110010</code> back to a subset. Then write a short Python script using <code>frozenset</code>, <code>itertools.combinations</code>, and <code>itertools.product</code> to verify Steps 1–4!</li>
  </ol>
  <p><strong>Done when:</strong> Your paper answers and Python output match on every single number: Step 1 gives <strong><code>|A| = 4</code>, <code>|P(A)| = 16</code>, checks = <code>(True, True, False, True)</code></strong>; Step 2 gives <strong><code>|P({x, y, z})| = 8</code>, <code>7</code> proper subsets, <code>|P(P(∅))| = 2</code></strong>; Step 3 gives <strong><code>|X × Y| = 6</code>, <code>X × Y == Y × X</code> is <code>False</code>, <code>|A| = 6</code></strong>; Step 4 encodes <code>{1, 3, 4, 7}</code> to <strong><code>01011001</code></strong> and decodes <code>10110010</code> to <strong><code>{0, 2, 3, 6}</code></strong>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Set (Roster / Set-builder)</span><span class="v">An unordered collection of distinct elements, written by listing elements {a, b} or by predicate {x ∈ D | P(x)}.</span></div>
  <div class="kv"><span class="k">Empty set (∅) vs. {∅}</span><span class="v">∅ has 0 elements (empty box), whereas {∅} has 1 element (a box containing an empty box): ∅ ≠ {∅}.</span></div>
  <div class="kv"><span class="k">Subset (⊆) &amp; Proper subset (⊂)</span><span class="v">A ⊆ B means ∀x (x ∈ A → x ∈ B); A ⊂ B adds A ≠ B. Always ∅ ⊆ S and S ⊆ S.</span></div>
  <div class="kv"><span class="k">Cardinality (|A|)</span><span class="v">The number of distinct elements in finite set A (always collapse duplicates before counting!).</span></div>
  <div class="kv"><span class="k">Power set (P(A))</span><span class="v">The set of ALL subsets of A; for |A| = n, |P(A)| = 2<sup>n</sup> and proper subsets = 2<sup>n</sup> − 1.</span></div>
  <div class="kv"><span class="k">Ordered n-tuple</span><span class="v">An ordered collection (a<sub>1</sub>, …, a<sub>n</sub>) where both position and duplicates matter: (1, 2) ≠ (2, 1).</span></div>
  <div class="kv"><span class="k">Cartesian product (A × B)</span><span class="v">All ordered pairs (a, b) with a ∈ A, b ∈ B; |A × B| = |A| · |B|, A × B ≠ B × A in general, and A × B = ∅ ⟺ (A = ∅) ∨ (B = ∅).</span></div>
  <div class="kv"><span class="k">Bit string representation</span><span class="v">Encoding subset A ⊆ U (for ordered U of size n) as n bits where bit i is 1 if a<sub>i</sub> ∈ A and 0 otherwise.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Sets ignore order and duplicates:</strong> Always deduplicate before counting <code>|A|</code>, remember Rosen's convention <strong><code>ℕ = {0, 1, 2, …}</code></strong> (with <code>0</code>!), and never confuse <strong><code>∅</code></strong> (size 0) with <strong><code>{∅}</code></strong> (size 1).</li>
  <li><strong>Master <code>∈</code> vs. <code>⊆</code> mechanically:</strong> <code>X ∈ S</code> asks whether <code>X</code> sits verbatim at the top level of <code>S</code>; <code>X ⊆ S</code> strips one outer pair of braces off <code>X</code> and checks every inside item against <code>S</code>. By Theorem 1, <strong><code>∅ ⊆ S</code></strong> and <strong><code>S ⊆ S</code></strong> are ALWAYS True.</li>
  <li><strong>Power sets double with every element:</strong> <code>|P(A)| = 2<sup>|A|</sup></code> (think <code>n</code> independent YES/NO switches) and proper subsets = <code>2<sup>|A|</sup> − 1</code>. For nested expressions like <code>P(P(P({a})))</code>, peel strictly from the inside out (<code>1 → 2 → 4 → 16</code>).</li>
  <li><strong>Cartesian products multiply sizes and care about order:</strong> <code>|A × B| = |A| · |B|</code>, <code>A × B ≠ B × A</code> in general, <code>A × B = ∅ ⟺ (A = ∅) ∨ (B = ∅)</code>, and never confuse <code>|P(A) × P(B)| = 2<sup>|A|+|B|</sup></code> with <code>|P(A × B)| = 2<sup>|A|·|B|</sup></code>.</li>
  <li><strong>Bit strings turn subsets into hardware-speed integers:</strong> Given an ordered universal set <code>U</code>, write <code>U</code> across the top and align <code>1</code>/<code>0</code> underneath (watch 0-indexed <code>U</code>!) — verify length = <code>|U|</code> and count of <code>1</code>s = <code>|A|</code>.</li>
  <li><strong>In Python:</strong> Use <code>set()</code> (never <code>{}</code>!) for <code>∅</code>, <code>frozenset</code> for nested sets and power sets, <code>itertools.combinations</code> to enumerate <code>P(A)</code>, and <code>itertools.product</code> for <code>A × B</code>.</li>
</ul>

<a class="link-card" href="https://docs.python.org/3/library/itertools.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Python 3 Official Docs — itertools (product &amp; combinations)</span><span class="lc-sub">Standard-library generators for Cartesian products A × B and enumerating every subset of a power set P(A).</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/functions.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Python 3 Official Docs — Built-in set() &amp; frozenset()</span><span class="lc-sub">Reference for Python's mutable sets, immutable hashable frozensets for nested sets, and len() cardinality checks.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Free MIT lecture notes and problem sets covering sets, power sets, Cartesian products, and cardinality proofs.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">MAD101 Exam Room — Practice PT1 &amp; FE</span><span class="lc-sub">Timed English FPTU exams featuring cardinality, nested power sets, Cartesian products, and bit-string questions.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-4-phep-toan-tap-hop">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next lesson: 2.4 — Set operations, set identities &amp; inclusion–exclusion</span><span class="lc-sub">Master ∪, ∩, −, complement, symmetric difference ⊕, Venn diagrams, bitwise set operations, and SQL set queries!</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">MAD101 · Chương 2 · Bài 2.3 · Rosen 2.1 &amp; 2.2 · FLM 2.1 (Buổi 9–14)</span>
<h2>Tập hợp đi sâu: ký hiệu, tập con, tập luỹ thừa, tích Descartes và chuỗi bit</h2>
<p class="lead">Gần như mọi cấu trúc bạn dựng trong Kỹ thuật phần mềm — một bảng PostgreSQL, một đối tượng <code>Set</code> trong JavaScript/Node.js, bộ quyền của người dùng, hay danh sách đỉnh đồ thị — về bản chất toán học đều là một <strong>tập hợp (set)</strong>. Nếu video tổng quan nhanh ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-2-1-tap-hop">Bài 2.1</a> chỉ điểm qua các công thức chính, thì đề Progress Test 1 và Final Exam của MAD101 lại cực kỳ thích xoáy vào các góc bẫy: vì sao <code>∅</code> và <code>{∅}</code> KHÁC hẳn nhau, vì sao <code>{1} ∈ S</code> KHÔNG kéo theo <code>{1} ⊆ S</code>, tập luỹ thừa lồng như <code>P(P(P({a})))</code> tăng nhanh cỡ nào, vì sao <code>A × B = ∅</code> dùng phép HOẶC (<code>∨</code>) thay vì VÀ (<code>∧</code>), và cách mã hoá tập con thành chuỗi bit khi tập vũ trụ bắt đầu từ số <code>0</code>. Bài này đi từ con số 0 tới trình độ làm mượt đề FE cho <strong>giáo trình Kenneth Rosen mục 2.1</strong> (<em>Sets</em>) và phần <strong>biểu diễn tập hợp bằng chuỗi bit ở mục 2.2</strong> (<strong>FLM mục 2.1, cụm Buổi 9–14, CLO2</strong>). Toàn bộ phép toán tập hợp (<code>∪, ∩, −, Ā, ⊕</code>), sơ đồ Venn, đẳng thức tập hợp và phép toán bit trên chuỗi bit sẽ học tiếp ngay ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-4-phep-toan-tap-hop">Bài 2.4</a>.</p>

<h3>1. Tập hợp là gì? Liệt kê vs. nêu tính chất, các tập số chuẩn và bẫy ∅ vs. {∅}</h3>
<p>Theo Kenneth Rosen mục 2.1, một <strong>tập hợp (set)</strong> là một <strong>bộ sưu tập KHÔNG phân biệt thứ tự gồm các đối tượng PHÂN BIỆT</strong>, gọi là các <strong>phần tử (elements / members)</strong>. Hãy ghim chặt hai từ in đậm — <em>không thứ tự</em> và <em>phân biệt</em> — vì chúng diệt gọn phân nửa lỗi sai của người mới học:</p>
<ul>
  <li><strong>Thứ tự KHÔNG quan trọng:</strong> <code>{1, 2, 3} = {3, 1, 2} = {2, 3, 1}</code>.</li>
  <li><strong>Phần tử lặp tự động gộp làm một:</strong> <code>{1, 2, 2, 3, 3, 3} = {1, 2, 3}</code>. Viết lặp lại một giá trị trong cặp ngoặc nhọn <code>{ }</code> KHÔNG làm tăng thêm phần tử nào!</li>
  <li><strong>Ký hiệu thuộc:</strong> ta viết <code>a ∈ A</code> (<code>∈</code> đọc là <em>"thuộc"</em>, tiếng Anh: <em>"is an element of"</em>) khi <code>a</code> là phần tử của <code>A</code>, và <code>a ∉ A</code> (<code>∉</code> đọc là <em>"không thuộc"</em>) khi ngược lại.</li>
  <li><strong>Tập hợp có thể chứa bất cứ thứ gì — kể cả tập hợp khác!</strong> Ví dụ <code>{1, "FPTU", {2, 3}}</code> là tập hợp hoàn toàn hợp lệ gồm một con số, một chuỗi chữ và một tập hợp con bên trong.</li>
</ul>

<p><strong>Liên tưởng đời thường ở FPTU — cái balô đi học:</strong> Hãy tưởng tượng bạn bỏ giáo trình MAD101, laptop và thẻ sinh viên vào balô. Laptop nằm trên hay nằm dưới cũng không làm đổi danh sách đồ trong balô (không thứ tự). Và nếu bạn ghi nhầm vào checklist "laptop, laptop, thẻ sinh viên", thì trong balô vẫn chỉ có đúng MỘT chiếc laptop (trùng lặp tự gộp). Ngược lại, hàng người xếp hàng mua cơm ở căng-tin FPTU có phân biệt ai đứng trước ai đứng sau — đó là <em>bộ có thứ tự (tuple)</em> hoặc <em>dãy (sequence)</em>, chứ không phải tập hợp.</p>

<p>Có <strong>hai cách chính</strong> để mô tả một tập hợp (Rosen 2.1):</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Cách liệt kê (Roster method)</span><span class="lz-v">Viết thẳng từng phần tử trong cặp ngoặc nhọn <code>{ }</code>: <code>V = {a, e, i, o, u}</code> hoặc <code>O = {1, 3, 5, …, 99}</code> (chỉ dùng dấu ba chấm <code>…</code> khi quy luật đã hiển nhiên, không gây hiểu nhầm).</span></div>
  <div class="lz-layer"><span class="lz-k">Cách nêu tính chất (Set-builder notation)</span><span class="lz-v">Dùng vị từ <code>P(x)</code> đã học ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-5-vi-tu-luong-tu">Bài 1.5</a> để nêu điều kiện lọc phần tử: <code>{x ∈ D | P(x)}</code> — đọc thành lời là <em>"tập hợp mọi x thuộc D sao cho P(x) đúng"</em>. Dấu gạch đứng <code>|</code> (đôi khi viết là dấu hai chấm <code>:</code>) đọc là <strong>"sao cho"</strong> (<em>such that</em>).</span></div>
</div>

<p><strong>Các tập hợp số chuẩn PHẢI nhận mặt ngay trong 1 giây (Rosen 2.1):</strong> Đề thi tiếng Anh MAD101 dùng thẳng các chữ in đậm nét đôi này mà không giải thích lại:</p>
<table>
  <thead>
    <tr><th>Ký hiệu</th><th>Đọc thành lời &amp; nguồn gốc</th><th>Định nghĩa đúng theo Rosen 2.1</th><th>Ví dụ &amp; lưu ý đi thi</th></tr>
  </thead>
  <tbody>
    <tr><td><strong><code>ℕ</code></strong></td><td>Số tự nhiên (<em>Natural numbers</em>)</td><td><code>{0, 1, 2, 3, …}</code></td><td><strong>⚠️ Rosen TÍNH CẢ SỐ <code>0</code> trong <code>ℕ</code>!</strong> Đề thi FPTU MAD101 theo Rosen (vd <code>0 = 0²</code> là số chính phương trong <code>ℕ</code>).</td></tr>
    <tr><td><strong><code>ℤ</code></strong></td><td>Số nguyên (tiếng Đức <em>Zahlen</em>)</td><td><code>{…, −2, −1, 0, 1, 2, …}</code></td><td>Gồm số nguyên âm, số 0 và số nguyên dương.</td></tr>
    <tr><td><strong><code>ℤ<sup>+</sup></code></strong></td><td>Số nguyên dương (<em>Positive integers</em>)</td><td><code>{1, 2, 3, …}</code></td><td>Lớn hơn hẳn 0 (KHÔNG có số 0!).</td></tr>
    <tr><td><strong><code>ℚ</code></strong></td><td>Số hữu tỉ (<em>Quotient</em> — thương)</td><td><code>{p / q | p ∈ ℤ, q ∈ ℤ, q ≠ 0}</code></td><td>Mọi phân số như <code>−3/4</code>, <code>0.25</code>, <code>5 = 5/1</code>.</td></tr>
    <tr><td><strong><code>ℝ</code></strong></td><td>Số thực (<em>Real numbers</em>)</td><td>Toàn bộ trục số thực</td><td>Gồm cả số hữu tỉ lẫn vô tỉ như <code>√2</code>, <code>π</code>.</td></tr>
    <tr><td><strong><code>ℝ<sup>+</sup></code></strong></td><td>Số thực dương (<em>Positive reals</em>)</td><td><code>{x ∈ ℝ | x &gt; 0}</code></td><td>Gặp rất nhiều ở miền xác định của hàm (Bài 2.5).</td></tr>
    <tr><td><strong><code>ℂ</code></strong></td><td>Số phức (<em>Complex numbers</em>)</td><td><code>{a + bi | a, b ∈ ℝ}</code></td><td>Rosen 2.1 liệt kê cho đủ hệ thống số.</td></tr>
  </tbody>
</table>

<p><strong>Ký hiệu đoạn và khoảng trên trục số thực <code>ℝ</code> (Rosen 2.1):</strong> Ngoặc vuông <code>[</code> hoặc <code>]</code> nghĩa là <strong>LẤY</strong> đầu mút (<code>≤</code>), ngoặc tròn <code>(</code> hoặc <code>)</code> nghĩa là <strong>KHÔNG lấy</strong> đầu mút (<code>&lt;</code>):
<code>[a, b] = {x ∈ ℝ | a ≤ x ≤ b}</code>, <code>(a, b) = {x ∈ ℝ | a &lt; x &lt; b}</code>, <code>[a, b) = {x ∈ ℝ | a ≤ x &lt; b}</code>, <code>(a, b] = {x ∈ ℝ | a &lt; x ≤ b}</code>.</p>

<p><strong>Bẫy kinh điển <code>∅</code> vs. <code>{∅}</code> — phép ví von "cái hộp rỗng nằm trong cái hộp":</strong></p>
<ul>
  <li><strong><code>∅</code></strong> (đọc là <em>"tập rỗng"</em>, tiếng Anh: <em>"empty set / null set"</em>, cũng viết <code>{}</code>) là tập hợp duy nhất có <strong>0 phần tử</strong>. Hãy hình dung nó như một <strong>thùng giấy trống rỗng</strong>: mở nắp ra, bên trong không có bất cứ thứ gì!</li>
  <li><strong><code>{∅}</code></strong> là một tập hợp có đúng <strong>1 phần tử</strong> — và phần tử duy nhất đó lại chính là tập rỗng <code>∅</code>! Hãy hình dung đó là một <strong>thùng hàng lớn bên trong đựng một cái hộp giấy trống rỗng</strong>. Khi bạn mở thùng ngoài ra, bạn SỜ THẤY đúng 1 vật!</li>
  <li>Vì thế: <strong><code>∅ ≠ {∅}</code></strong>! Một bên lực lượng bằng <code>0</code>, bên kia lực lượng bằng <code>1</code>!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Viết <code>{∅}</code> khi ý muốn nói tập rỗng <code>∅</code>, hoặc quên số <code>0</code> nằm trong <code>ℕ</code>.</strong> Hai lỗi mất điểm ngay lập tức ở PT1/FE MAD101: (1) Đừng bao giờ bọc ngoặc nhọn quanh <code>∅</code> trừ khi bạn thật sự muốn nói "tập gồm 1 phần tử là tập rỗng"! Trong Python cũng y hệt: <code>set()</code> là tập rỗng (độ dài 0), còn <code>{frozenset()}</code> có độ dài 1. (2) Khác một số sách giáo khoa phổ thông quy ước <code>ℕ = {1, 2, …}</code>, <strong>giáo trình Rosen 2.1 và đề thi MAD101 FPTU quy ước <code>ℕ = {0, 1, 2, 3, …}</code></strong> (có số 0) và dùng <code>ℤ<sup>+</sup> = {1, 2, 3, …}</code> khi bỏ số 0.</p></div>

<h3>2. Tập bằng nhau, tập con (<code>⊆</code>), tập con thực sự (<code>⊂</code>) và chiến trường <code>∈</code> vs. <code>⊆</code></h3>
<p>Mọi quan hệ tập hợp trong Rosen 2.1 đều được định nghĩa bằng chính các lượng từ <code>∀</code> ("với mọi") và <code>∃</code> ("tồn tại") bạn vừa học ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-5-vi-tu-luong-tu">Bài 1.5</a>. Đó là lý do Chương 1 luôn đi trước Chương 2!</p>

<div class="formula"><span class="lbl">Tập bằng nhau, Tập con &amp; Tập con thực sự (Rosen 2.1)</span><strong>Bằng nhau (Equality):</strong> &nbsp; A = B &nbsp;⟺&nbsp; ∀x (x ∈ A ↔ x ∈ B) &nbsp;⟺&nbsp; (A ⊆ B) ∧ (B ⊆ A)<br><strong>Tập con (Subset):</strong> &nbsp; A ⊆ B &nbsp;⟺&nbsp; ∀x (x ∈ A → x ∈ B)<br><strong>Tập con thực sự (Proper subset):</strong> &nbsp; A ⊂ B &nbsp;⟺&nbsp; (A ⊆ B) ∧ (A ≠ B) &nbsp;⟺&nbsp; (∀x (x ∈ A → x ∈ B)) ∧ (∃x (x ∈ B ∧ x ∉ A))</div>

<p>Cùng đọc thành lời từng ký hiệu để khỏi nhầm:</p>
<ul>
  <li><strong><code>A ⊆ B</code></strong> (đọc là <em>"A là tập con của B"</em>, tiếng Anh: <em>"A is a subset of B"</em>): mọi phần tử của <code>A</code> đều nằm trong <code>B</code>. Dấu gạch ngang bên dưới cho phép <code>A</code> ĐƯỢC bằng <code>B</code> (giống hệt dấu <code>≤</code>!).</li>
  <li><strong><code>A ⊂ B</code></strong> (đọc là <em>"A là tập con thực sự của B"</em>, tiếng Anh: <em>"A is a proper subset of B"</em>): mọi phần tử của <code>A</code> đều nằm trong <code>B</code>, VÀ <code>B</code> có ít nhất một phần tử dư ra mà <code>A</code> không có (giống dấu <code>&lt;</code> nghiêm ngặt!). Lưu ý: một vài giáo trình khác dùng <code>⊂</code> cho tập con nói chung, nhưng <strong>đề thi MAD101 theo quy ước của Rosen: <code>⊆</code> cho phép bằng, còn <code>⊂</code> cấm bằng nhau.</strong></li>
  <li><strong><code>A ⊈ B</code></strong> (<em>"A KHÔNG là tập con của B"</em>): phủ định <code>∀x (x ∈ A → x ∈ B)</code> bằng De Morgan cho lượng từ (<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-5-vi-tu-luong-tu">Bài 1.5</a>) ra <code>∃x (x ∈ A ∧ x ∉ B)</code> — chỉ cần chỉ ra <strong>ĐÚNG MỘT phần tử phản ví dụ</strong> nằm trong <code>A</code> nhưng vắng mặt ở <code>B</code>!</li>
</ul>

<p><strong>Định lý 1 (Rosen 2.1) — Hai tập con LUÔN ĐÚNG của MỌI tập hợp <code>S</code>:</strong></p>
<ol>
  <li><strong><code>∅ ⊆ S</code> với MỌI tập hợp <code>S</code></strong> (kể cả khi <code>S = ∅</code>!). <em>Vì sao?</em> Thay vào định nghĩa <code>∀x (x ∈ ∅ → x ∈ S)</code>. Vì <code>∅</code> chẳng có phần tử nào, vế trái <code>x ∈ ∅</code> LUÔN <strong>Sai (F)</strong>! Nhớ lại <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-3-menh-de-bang-chan-tri">Bài 1.3</a>: phép kéo theo <code>F → bất kỳ thứ gì</code> đều <strong>Đúng rỗng (vacuously true)</strong>! Muốn bác bỏ <code>∅ ⊆ S</code>, bạn phải moi được một phần tử thuộc <code>∅</code> mà không thuộc <code>S</code> — bất khả thi!</li>
  <li><strong><code>S ⊆ S</code> với MỌI tập hợp <code>S</code>.</strong> Hiển nhiên mọi phần tử thuộc <code>S</code> đều thuộc <code>S</code> (<code>x ∈ S → x ∈ S</code> là hằng đúng).</li>
</ol>

<p><strong>Bức tường khó nhằn nhất Chương 2 — phân biệt <code>∈</code> (thuộc) với <code>⊆</code> (tập con):</strong></p>
<p>Sinh viên mất điểm vì nhầm <code>∈</code> và <code>⊆</code> nhiều bậc nhất mục 2.1. Đây là <strong>quy tắc máy móc 2 bước</strong> không bao giờ sai:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">∈</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm <code>X ∈ S</code> ("X có phải một món đồ nằm trực tiếp trong S?")</div><div class="lz-nsub">Mở cặp ngoặc nhọn ngoài cùng của <code>S</code> ĐÚNG MỘT LẦN, quét các món phân tách bằng dấu phẩy ở tầng ngoài cùng rồi hỏi: <strong><code>X</code> có xuất hiện Y NGUYÊN như vậy không?</strong> TUYỆT ĐỐI không bóc ngoặc của <code>X</code>!</div></div></div>
  <div class="lz-node"><span class="lz-badge">⊆</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm <code>X ⊆ S</code> ("X có phải tập hợp mà MỌI phần tử của nó đều nằm trong S?")</div><div class="lz-nsub">Trước tiên <code>X</code> PHẢI là tập hợp (số trần như <code>1</code> không thể là tập con!). Sau đó <strong>bóc ĐÚNG MỘT lớp ngoặc nhọn ngoài cùng của <code>X</code></strong> rồi kiểm từng món bên trong <code>X</code> có thoả <code>món ∈ S</code> hay không! (Nếu <code>X = ∅</code>, kết luận Đúng ngay lập tức!)</div></div></div>
</div>

<p>Áp thử quy tắc này lên tập hợp "khét tiếng" hay ra đề: <strong><code>S = {∅, {∅}, 1, {1, 2}}</code></strong>. Bốn món đồ ở tầng ngoài cùng của <code>S</code> là: <code>∅</code>, <code>{∅}</code>, <code>1</code> và <code>{1, 2}</code>:</p>
<table>
  <thead>
    <tr><th>Phát biểu</th><th>Phép kiểm áp dụng</th><th>Kết quả</th><th>Giải thích</th></tr>
  </thead>
  <tbody>
    <tr><td><code>∅ ∈ S</code></td><td><code>∅</code> có là món tầng ngoài của <code>S</code>?</td><td><strong>Đúng</strong></td><td>Có — món số 1 của <code>S</code> chính là <code>∅</code>.</td></tr>
    <tr><td><code>∅ ⊆ S</code></td><td>Mọi phần tử của <code>∅</code> có trong <code>S</code>?</td><td><strong>Đúng</strong></td><td>Luôn Đúng theo Định lý 1 (đúng rỗng)!</td></tr>
    <tr><td><code>{∅} ∈ S</code></td><td><code>{∅}</code> có là món tầng ngoài của <code>S</code>?</td><td><strong>Đúng</strong></td><td>Có — món số 2 của <code>S</code> chính là <code>{∅}</code>.</td></tr>
    <tr><td><code>{∅} ⊆ S</code></td><td>Bóc 1 lớp ngoặc → kiểm <code>∅ ∈ S</code></td><td><strong>Đúng</strong></td><td>Phần tử duy nhất của nó là <code>∅</code>, mà <code>∅ ∈ S</code> Đúng!</td></tr>
    <tr><td><code>{{∅}} ⊆ S</code></td><td>Bóc 1 lớp ngoặc → kiểm <code>{∅} ∈ S</code></td><td><strong>Đúng</strong></td><td>Phần tử duy nhất của nó là <code>{∅}</code>, mà <code>{∅} ∈ S</code> Đúng!</td></tr>
    <tr><td><code>{1} ∈ S</code></td><td><code>{1}</code> có là món tầng ngoài của <code>S</code>?</td><td><strong>Sai</strong></td><td>Trong <code>S</code> có số <code>1</code>, KHÔNG có tập <code>{1}</code>!</td></tr>
    <tr><td><code>{1} ⊆ S</code></td><td>Bóc 1 lớp ngoặc → kiểm <code>1 ∈ S</code></td><td><strong>Đúng</strong></td><td>Phần tử duy nhất của nó là <code>1</code>, mà <code>1 ∈ S</code> Đúng!</td></tr>
    <tr><td><code>{1, 2} ∈ S</code></td><td><code>{1, 2}</code> có là món tầng ngoài của <code>S</code>?</td><td><strong>Đúng</strong></td><td>Có — món số 4 của <code>S</code> chính là <code>{1, 2}</code>.</td></tr>
    <tr><td><code>{1, 2} ⊆ S</code></td><td>Bóc 1 lớp ngoặc → kiểm <code>1 ∈ S</code> VÀ <code>2 ∈ S</code></td><td><strong>Sai</strong></td><td><code>1 ∈ S</code> Đúng, nhưng <strong><code>2 ∉ S</code></strong>! (Số <code>2</code> đang nằm gói kín trong <code>{1, 2}</code>, không phải món tầng ngoài của <code>S</code>!)</td></tr>
    <tr><td><code>1 ⊆ S</code></td><td><code>1</code> có phải tập hợp không?</td><td><strong>Sai</strong></td><td><code>1</code> là một con số, KHÔNG phải tập hợp — chỉ tập hợp mới là tập con!</td></tr>
  </tbody>
</table>

<p><strong>Kiểm chứng "nếu… thì sao":</strong> Nếu ta sửa <code>S</code> thành <code>S' = {{∅}, 1}</code> (bỏ mất <code>∅</code> trần ở ngoài)? Khi đó <code>∅ ∈ S'</code> đổi thành <strong>Sai</strong>, <code>{∅} ⊆ S'</code> CŨNG đổi thành <strong>Sai</strong> (vì phần tử <code>∅ ∉ S'</code>!), trong khi <code>∅ ⊆ S'</code> vẫn <strong>Đúng</strong> (Định lý 1 luôn đúng!) và <code>{∅} ∈ S'</code> vẫn <strong>Đúng</strong>!</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Thò tay vào bên trong ngoặc nhọn lồng nhau khi kiểm <code>∈</code> hoặc <code>⊆</code>.</strong> Nhìn lại <code>S = {∅, {∅}, 1, {1, 2}}</code>: rất nhiều bạn thấy chữ số <code>2</code> hiện trên giấy liền kết luận <code>2 ∈ S</code>! Cấm tuyệt đối việc "xé phong bì"! Hãy coi <code>{1, 2}</code> là một <strong>phong bì dán kín</strong> nằm trong thùng <code>S</code>: bản thân chiếc phong bì nằm trong thùng (<code>{1, 2} ∈ S</code>), còn số <code>2</code> rời bên trong phong bì thì KHÔNG (<code>2 ∉ S</code>)!</p></div>

<h3>3. Lực lượng <code>|A|</code> và Tập luỹ thừa <code>P(A)</code> — vì sao lại là <code>2<sup>n</sup></code>?</h3>
<p>Nếu một tập hợp <code>A</code> chứa đúng <code>n</code> phần tử <strong>phân biệt</strong> (với <code>n</code> là số nguyên không âm), ta nói <code>A</code> là <strong>tập hữu hạn (finite set)</strong> và <strong>lực lượng / bản số (cardinality)</strong> của nó là <strong><code>|A| = n</code></strong> (đọc thành lời: <em>"lực lượng của A bằng n"</em>; lưu ý đề tiếng Việt FPTU hay dịch là <em>"bản số của A"</em>). Ngược lại là <strong>tập vô hạn (infinite set)</strong> như <code>ℕ, ℤ, ℚ, ℝ</code>.</p>

<p>Bây giờ đặt câu hỏi sâu hơn: cho trước tập hữu hạn <code>A</code>, nếu ta gom <strong>TẤT CẢ mọi tập con có thể có của <code>A</code></strong> bỏ vào trong một siêu tập hợp thì sao? Siêu tập hợp đó gọi là <strong>tập luỹ thừa (power set)</strong> của <code>A</code>, ký hiệu <strong><code>P(A)</code></strong> (Rosen 2.1):</p>

<div class="formula"><span class="lbl">Công thức Tập luỹ thừa &amp; Lực lượng (Rosen 2.1)</span>P(A) = { S | S ⊆ A } &nbsp;&nbsp;(tập hợp MỌI tập con của A)<br>Nếu |A| = n (hữu hạn): &nbsp;&nbsp; <strong>|P(A)| = 2<sup>n</sup></strong> &nbsp;&nbsp;|&nbsp;&nbsp; Số tập con thực sự của A = <strong>2<sup>n</sup> − 1</strong></div>

<p>Đừng học vẹt — hãy hiểu <strong>VÌ SAO</strong> kết quả là <code>2<sup>n</sup></code>:</p>
<ul>
  <li><strong>Trực giác — <code>n</code> công tắc BẬT/TẮT độc lập:</strong> Giả sử bạn mua trà sữa ở cổng FPTU Hoà Lạc và quán có <code>n = 3</code> loại topping: <code>A = {trân châu, pudding, thạch}</code>. Để tạo ra một tổ hợp topping bất kỳ (một tập con của <code>A</code>), bạn trả lời <code>3</code> câu hỏi Có/Không độc lập: <em>"Thêm trân châu? (2 lựa chọn) × Thêm pudding? (2 lựa chọn) × Thêm thạch? (2 lựa chọn)"</em> = <code>2 · 2 · 2 = 2<sup>3</sup> = 8</code> cách chọn — tính cả <code>∅</code> (trà không topping, cả 3 đều Không) lẫn chính <code>A</code> (full topping, cả 3 đều Có)! Tổng quát, <code>n</code> phần tử phân biệt cho <code>2 × 2 × … × 2 = 2<sup>n</sup></code> tập con! (Ta sẽ gặp lại tư duy này ở Quy tắc nhân trong <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">Bài 6.2</a>.)</li>
  <li><strong>Vì sao số tập con thực sự là <code>2<sup>n</sup> − 1</code>?</strong> Trong <code>2<sup>n</sup></code> tập con của <code>A</code>, chỉ có đúng MỘT tập con bằng chính <code>A</code> (lựa chọn "tất cả đều Có"). Trừ đúng 1 tập đó đi là còn <code>2<sup>n</sup> − 1</code> tập con thực sự (<code>S ⊂ A</code>). Nếu đề hỏi thêm <em>tập con thực sự KHÁC RỖNG</em> (với <code>n ≥ 1</code>), trừ thêm <code>∅</code> nữa ⇒ <code>2<sup>n</sup> − 2</code>.</li>
  <li><strong>Điều kiện áp dụng:</strong> <code>|P(A)| = 2<sup>n</sup></code> đúng cho MỌI tập hữu hạn <code>A</code> có <code>n = |A| ≥ 0</code> — LUÔN nhớ <strong>gộp bỏ phần tử lặp trước</strong> khi đếm <code>n</code>!</li>
</ul>

<p><strong>Chiếc thang tập luỹ thừa lồng nhau (dạng "tủ" số 1 của đề FE FPTU!):</strong> Xem thật kỹ chuyện gì xảy ra khi áp dụng <code>P(…)</code> nhiều lần liên tiếp bắt đầu từ <code>∅</code> hoặc <code>{a}</code>:</p>
<table>
  <thead>
    <tr><th>Biểu thức tập hợp</th><th>Dạng liệt kê tường minh</th><th>Lực lượng</th><th>Cách nhẩm nhanh</th></tr>
  </thead>
  <tbody>
    <tr><td><code>∅</code></td><td><code>{}</code></td><td><strong><code>0</code></strong></td><td>0 phần tử</td></tr>
    <tr><td><code>P(∅)</code></td><td><code>{∅}</code></td><td><strong><code>1</code></strong></td><td><code>2<sup>0</sup> = 1</code> (chứa DUY NHẤT tập rỗng!)</td></tr>
    <tr><td><code>P(P(∅))</code></td><td><code>{∅, {∅}}</code></td><td><strong><code>2</code></strong></td><td><code>2<sup>1</sup> = 2</code></td></tr>
    <tr><td><code>P(P(P(∅)))</code></td><td><code>{∅, {∅}, {{∅}}, {∅, {∅}}}</code></td><td><strong><code>4</code></strong></td><td><code>2<sup>2</sup> = 4</code></td></tr>
    <tr><td><code>{a}</code></td><td><code>{a}</code></td><td><strong><code>1</code></strong></td><td>1 phần tử</td></tr>
    <tr><td><code>P({a})</code></td><td><code>{∅, {a}}</code></td><td><strong><code>2</code></strong></td><td><code>2<sup>1</sup> = 2</code></td></tr>
    <tr><td><code>P(P({a}))</code></td><td><code>{∅, {∅}, {{a}}, {∅, {a}}}</code></td><td><strong><code>4</code></strong></td><td><code>2<sup>2</sup> = 4</code></td></tr>
    <tr><td><code>P(P(P({a})))</code></td><td>(16 tập con của <code>P(P({a}))</code>)</td><td><strong><code>16</code></strong></td><td><code>2<sup>4</sup> = 16</code></td></tr>
  </tbody>
</table>

<p><strong>Kiểm chứng "nếu… thì sao":</strong> Nếu bọc thêm ĐÚNG MỘT lớp <code>P(…)</code> nữa lên <code>P(P(P({a})))</code> thì sao? Bạn vọt ngay lên <code>|P(P(P(P({a}))))| = 2<sup>16</sup> = 65,536</code>! Quy tắc vàng: mỗi khi bóc một chữ <code>P(…)</code> từ <strong>trong ra ngoài</strong>, thay số lượng <code>k</code> bằng <code>2<sup>k</sup></code>!</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Quên <code>∅</code> khi liệt kê <code>P(A)</code>, hoặc đếm luôn phần tử trùng vào <code>|A|</code>!</strong> Hai bẫy kinh điển xuất hiện thẳng trong đề thật FPTU: (1) Khi đề hỏi liệt kê <code>P({1, 2, a})</code>, phương án nhiễu số 1 liệt kê đúng 7 tập con và cố tình giấu mất <code>∅</code> — LUÔN đếm lại số tập con ở bước cuối để chắc chắn đủ <code>2<sup>n</sup></code> (có cả <code>∅</code> lẫn chính <code>A</code>, và mọi tập con khác rỗng đều phải nằm trong cặp <code>{ }</code>!). (2) Gặp đề cho <code>A = {1, 2, 2, 3, 3, 4}</code>, ai đếm vội 6 ký tự liền chọn <code>|A| = 6, |P(A)| = 64</code> — SAI! Phải lọc trùng trước: <code>A = {1, 2, 3, 4}</code> ⇒ <code>|A| = 4</code> và <code>|P(A)| = 2<sup>4</sup> = 16</code>!</p></div>

<h3>4. Bộ có thứ tự (n-tuples) và Tích Descartes <code>A × B</code></h3>
<p>Trong lập trình lẫn toán học, nhiều lúc thứ tự LẠI RẤT QUAN TRỌNG: toạ độ <code>(3, 5)</code> trên bản đồ 2D khác hẳn điểm <code>(5, 3)</code>, và một dòng dữ liệu sinh viên <code>("SE1801", "Cuong", 8.5)</code> không thể tráo cột lung tung! Rosen mục 2.1 định nghĩa một <strong>n-bộ có thứ tự (ordered n-tuple)</strong> <code>(a<sub>1</sub>, a<sub>2</sub>, …, a<sub>n</sub>)</code> là bộ sưu tập có thứ tự gồm phần tử thứ nhất <code>a<sub>1</sub></code>, thứ hai <code>a<sub>2</sub></code>, …, thứ <code>n</code> là <code>a<sub>n</sub></code>. Hai n-bộ bằng nhau khi và chỉ khi từng vị trí tương ứng bằng nhau: <code>(a<sub>1</sub>, …, a<sub>n</sub>) = (b<sub>1</sub>, …, b<sub>n</sub>) ⟺ a<sub>i</sub> = b<sub>i</sub></code> với mọi <code>i = 1, …, n</code>. Khi <code>n = 2</code>, ta gọi <code>(a, b)</code> là <strong>cặp có thứ tự (ordered pair)</strong>.</p>

<table>
  <thead>
    <tr><th>Đặc điểm</th><th>Tập hợp <code>{a, b}</code></th><th>Cặp có thứ tự <code>(a, b)</code></th></tr>
  </thead>
  <tbody>
    <tr><td>Dấu ngoặc</td><td>Ngoặc nhọn <code>{ }</code></td><td>Ngoặc tròn <code>( )</code></td></tr>
    <tr><td>Thứ tự có quan trọng?</td><td><strong>Không:</strong> <code>{1, 2} = {2, 1}</code></td><td><strong>Có:</strong> <code>(1, 2) ≠ (2, 1)</code></td></tr>
    <tr><td>Cho phép lặp phần tử?</td><td><strong>Không:</strong> <code>{1, 1} = {1}</code> (cỡ 1)</td><td><strong>Có:</strong> <code>(1, 1)</code> là cặp hợp lệ (độ dài 2)</td></tr>
    <tr><td>Kiểu tương đương trong Python</td><td><code>set</code> / <code>frozenset</code></td><td><code>tuple</code></td></tr>
  </tbody>
</table>

<p>Từ cặp có thứ tự, ta định nghĩa phép "nhân" hai tập hợp: <strong>Tích Descartes (Cartesian product)</strong> của hai tập <code>A</code> và <code>B</code>, ký hiệu <strong><code>A × B</code></strong> (đọc là <em>"A nhân Descartes B"</em>, tiếng Anh: <em>"A cross B"</em>, đặt theo tên nhà toán học René Descartes), là tập hợp TẤT CẢ các cặp có thứ tự mà phần tử đầu lấy từ <code>A</code> và phần tử sau lấy từ <code>B</code>:</p>

<div class="formula"><span class="lbl">Tích Descartes &amp; Lực lượng (Rosen 2.1)</span>A × B = { (a, b) | a ∈ A ∧ b ∈ B }<br>A<sub>1</sub> × A<sub>2</sub> × … × A<sub>n</sub> = { (a<sub>1</sub>, a<sub>2</sub>, …, a<sub>n</sub>) | a<sub>i</sub> ∈ A<sub>i</sub> với i = 1, 2, …, n }<br>Với tập hữu hạn: &nbsp;&nbsp; <strong>|A × B| = |A| · |B|</strong> &nbsp;&nbsp;|&nbsp;&nbsp; <strong>|A<sub>1</sub> × … × A<sub>n</sub>| = |A<sub>1</sub>| · |A<sub>2</sub>| · … · |A<sub>n</sub>|</strong><br>Điều kiện tích rỗng: &nbsp;&nbsp; <strong>A × B = ∅ &nbsp;⟺&nbsp; (A = ∅) ∨ (B = ∅)</strong></div>

<p>Hãy nắm chắc từng tính chất tinh tế sau (mỗi gạch đầu dòng đều là một câu đề thi!):</p>
<ul>
  <li><strong>Trực giác — bảng lưới hoặc combo quán cà phê:</strong> Một quán cà phê gần ký túc xá FPT có <code>|A| = 3</code> đồ uống <code>{Latte, Matcha, Americano}</code> và <code>|B| = 2</code> cỡ ly <code>{M, L}</code>. Đặt đồ uống theo hàng và cỡ ly theo cột: bạn có một bảng lưới <code>3 × 2</code> gồm đúng <code>3 · 2 = 6</code> cặp combo có thứ tự <code>(đồ uống, cỡ)</code>! Trong môn cơ sở dữ liệu (<a href="/academy/courses/introduction-to-databases">DBI202</a> và <a href="/courses/postgresql">PostgreSQL</a>), mỗi bảng dữ liệu thực chất là một tập con của tích Descartes <code>D<sub>1</sub> × D<sub>2</sub> × … × D<sub>k</sub></code> các miền cột — còn lệnh SQL <code>CROSS JOIN</code> chính là phép tính nguyên vẹn <code>BảngA × BảngB</code>!</li>
  <li><strong><code>A × B ≠ B × A</code> (KHÔNG có tính giao hoán!):</strong> Với <code>A = {1, 2}</code> và <code>B = {x, y}</code>, tập <code>A × B</code> chứa <code>(1, x)</code> còn <code>B × A</code> chứa <code>(x, 1)</code> — hai cặp khác hẳn nhau! <strong>"Nếu… thì sao" — Khi nào thì <code>A × B = B × A</code>?</strong> Đúng 3 trường hợp: <strong><code>A = B</code></strong>, HOẶC <strong><code>A = ∅</code></strong>, HOẶC <strong><code>B = ∅</code></strong>!</li>
  <li><strong>Điều kiện tích Descartes rỗng dùng phép HOẶC (<code>∨</code>), KHÔNG phải VÀ (<code>∧</code>)!</strong> Thử cho <code>A = {1, 2, 3}</code> và <code>B = ∅</code>. Bạn cố ghép một cặp <code>(a, b)</code> với <code>a ∈ A</code> và <code>b ∈ ∅</code> — không thể chọn nổi bất kỳ <code>b</code> nào! Nên <code>A × ∅ = ∅</code> (và <code>|A × ∅| = 3 · 0 = 0</code>). Vì vậy <code>A × B = ∅</code> hễ có <strong>ít nhất một</strong> trong hai tập rỗng: <code>(A = ∅) ∨ (B = ∅)</code>!</li>
  <li><strong>Lưu ý tinh tế cho tích 3 tập (Rosen 2.1):</strong> Nói chặt chẽ về mặt ký hiệu, <code>A × B × C</code> (tập các bộ ba <code>(a, b, c)</code>) KHÔNG đồng nhất với <code>(A × B) × C</code> (tập các cặp lồng <code>((a, b), c)</code>), dù cả hai có cùng lực lượng <code>|A| · |B| · |C|</code>.</li>
  <li><strong>Tập chân trị của vị từ (Truth sets — Rosen 2.1):</strong> Với một vị từ <code>P(x)</code> trên miền <code>D</code>, <strong>tập chân trị</strong> của nó là <code>{x ∈ D | P(x)}</code> — tập mọi giá trị thuộc miền làm cho <code>P(x)</code> Đúng! Ví dụ trên <code>D = ℤ</code>, tập chân trị của <code>|x| = 2</code> là <code>{−2, 2}</code>. Để ý sự nối liền tuyệt đẹp giữa Chương 1 và Chương 2: <code>∀x P(x)</code> Đúng ⟺ tập chân trị bằng nguyên <code>D</code>, còn <code>∃x P(x)</code> Đúng ⟺ tập chân trị khác <code>∅</code>!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nhầm <code>|P(A) × P(B)|</code> với <code>|P(A × B)|</code>!</strong> Nhìn vị trí dấu ngoặc thật kỹ! Giả sử <code>|A| = 2</code> và <code>|B| = 3</code>:
(1) <strong><code>|P(A) × P(B)|</code></strong> = <code>|P(A)| · |P(B)| = 2<sup>2</sup> · 2<sup>3</sup> = 4 · 8 = 32 = 2<sup>2+3</sup></code> (số mũ <strong>CỘNG</strong> lại!).
(2) <strong><code>|P(A × B)|</code></strong> = <code>2<sup>|A × B|</sup> = 2<sup>2·3</sup> = 2<sup>6</sup> = 64</code> (số mũ <strong>NHÂN</strong> nhau!).
Hai biểu thức này hầu như KHÔNG BAO GIỜ bằng nhau! Luôn tính từ <strong>dấu ngoặc trong cùng ra ngoài</strong>.</p></div>

<h3>5. Biểu diễn tập con bằng chuỗi bit (Bit Strings — Rosen 2.2)</h3>
<p>CPU không lưu dấu ngoặc nhọn <code>{ }</code> trong thanh ghi — nó chỉ lưu <strong>bit</strong> (<code>0</code> và <code>1</code>). Trong Rosen mục 2.2 (<em>Computer Representation of Sets</em>), có một cách biểu diễn tập con vừa gọn vừa cực nhanh:</p>

<div class="formula"><span class="lbl">Biểu diễn tập con bằng chuỗi bit (Rosen 2.2)</span>Cố định một <strong>tập vũ trụ hữu hạn đã sắp thứ tự</strong> U = { a<sub>1</sub>, a<sub>2</sub>, …, a<sub>n</sub> } gồm n phần tử.<br>Mọi tập con A ⊆ U được mã hoá duy nhất bởi một chuỗi bit b<sub>1</sub>b<sub>2</sub>…b<sub>n</sub> độ dài n, trong đó:<br><strong>b<sub>i</sub> = 1</strong> nếu a<sub>i</sub> ∈ A, &nbsp;&nbsp;và&nbsp;&nbsp; <strong>b<sub>i</sub> = 0</strong> nếu a<sub>i</sub> ∉ A.</div>

<p><strong>Vì sao ý tưởng này quá xuất sắc (nối Tập luỹ thừa, Chuỗi bit và Lập trình hệ thống):</strong></p>
<ul>
  <li><strong>Mỗi tập con ↔ đúng MỘT chuỗi bit độ dài <code>n</code>:</strong> Khi cố định thứ tự các phần tử của <code>U</code>, ta có ngay một phép ghép đôi một–một (song ánh) hoàn hảo giữa tập luỹ thừa <code>P(U)</code> và tập mọi chuỗi bit độ dài <code>n</code> là <code>{0, 1}<sup>n</sup></code>! Nhìn lại mục 3: mỗi bit <code>b<sub>i</sub></code> chính là công tắc BẬT/TẮT cho phần tử <code>a<sub>i</sub></code>! Đây là chứng minh trực quan thứ hai cho <code>|P(U)| = 2<sup>n</sup></code> (vì có đúng <code>2<sup>n</sup></code> chuỗi bit độ dài <code>n</code>).</li>
  <li><strong>Liên tưởng thực tế Linux / backend — quyền tệp (<code>chmod</code>) &amp; cờ tính năng (feature flags):</strong> Trên Linux, 3 quyền của chủ tệp tạo thành tập vũ trụ có thứ tự <code>U = (read, write, execute)</code>. Quyền <code>r-x</code> là tập con <code>{read, execute}</code>, mã hoá bằng chuỗi 3 bit <code>101</code> (số thập phân <code>5</code> trong lệnh <code>chmod 755</code>!). Chỉ một số nguyên 64-bit trong RAM đủ lưu bất kỳ tập con nào của 64 cờ quyền mà tốn đúng 8 byte!</li>
  <li><strong>Nhá hàng Bài 2.4:</strong> Khi tập con <code>A</code> và <code>B</code> đã ở dạng chuỗi bit, việc tính <code>A ∪ B</code>, <code>A ∩ B</code> và phần bù <code>Ā</code> biến thành ĐÚNG MỘT lệnh CPU bitwise <code>OR</code>, <code>AND</code>, <code>NOT</code>! Ta sẽ học trọn phần phép toán bit trên tập hợp ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-4-phep-toan-tap-hop">Bài 2.4</a>.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chép U đúng thứ tự ra nháp</span><span class="lz-d">Viết đủ <code>n = |U|</code> phần tử từ trái sang phải (soi kỹ xem <code>U</code> bắt đầu từ <code>0</code> hay từ <code>1</code>!).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Có ghi 1, vắng ghi 0</span><span class="lz-d">Ngay dưới mỗi phần tử <code>a<sub>i</sub></code> của <code>U</code>, ghi <code>1</code> nếu <code>a<sub>i</sub> ∈ A</code> và ghi <code>0</code> nếu <code>a<sub>i</sub> ∉ A</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Tự kiểm độ dài &amp; số bit 1</span><span class="lz-d">Kiểm ngay 2 giây: tổng số chữ số PHẢI bằng <code>|U|</code>, và số lượng chữ số <code>1</code> PHẢI bằng <code>|A|</code>!</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Giải mã thì làm ngược lại</span><span class="lz-d">Đặt thẳng hàng chuỗi bit ngay dưới <code>U</code> rồi nhặt mọi phần tử nằm phía trên số <code>1</code>.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Lệch 1 vị trí (off-by-one) khi <code>U</code> bắt đầu từ số <code>0</code>!</strong> Đề thi FE FPTU cực thích cho <code>U = {0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10}</code>. Để ý HAI cái bẫy cùng lúc: (1) <code>|U| = 11</code>, KHÔNG phải 10! (2) Bit <strong>đầu tiên</strong> bên trái ứng với phần tử <code>0</code>, bit thứ hai ứng với <code>1</code>, và bit cuối cùng ứng với <code>10</code>! Cứ viết nguyên hàng <code>U</code> ra giấy nháp rồi điền từng số <code>0/1</code> thẳng cột ngay bên dưới — bảo đảm không bao giờ lệch vị trí!</p></div>

<h3>✍ Ví dụ tính tay</h3>

<h4>Ví dụ 1 (Cơ bản) — Dạng liệt kê, lọc trùng, tập <code>ℕ</code> theo Rosen và <code>∈</code> vs. <code>⊆</code></h4>
<p><strong>Đề bài:</strong> Cho <code>S = {∅, {∅}, 2, {2, 3}, 2}</code> và <code>T = {x ∈ ℕ | x<sup>2</sup> &lt; 10}</code> (theo quy ước <code>ℕ</code> của Rosen).<br>
(a) Viết <code>S</code> và <code>T</code> ở dạng liệt kê gọn không trùng lặp và tìm <code>|S|</code>, <code>|T|</code>.<br>
(b) Xác định Đúng/Sai cho từng phát biểu: (1) <code>∅ ∈ S</code>, (2) <code>∅ ⊆ S</code>, (3) <code>{∅} ∈ S</code>, (4) <code>{∅} ⊆ S</code>, (5) <code>3 ∈ S</code>, (6) <code>{2, 3} ⊆ S</code>.</p>
<p><strong>Nhận diện dạng:</strong> Có phần tử lặp trong ngoặc nhọn (phải gộp trùng!), dạng nêu tính chất với <code>ℕ</code> (nhớ lấy cả số 0 theo Rosen!), và hỏi xen kẽ <code>∈</code> với <code>⊆</code> trên tập lồng nhau.</p>
<p><strong>Lời giải từng bước:</strong></p>
<ul>
  <li><strong>Câu (a):</strong>
    <br>Bước 1: Gộp số <code>2</code> bị lặp trong <code>S</code>. Kiểm tra 4 phần tử còn lại — <code>∅</code>, <code>{∅}</code>, <code>2</code> và <code>{2, 3}</code> — đôi một khác hẳn nhau (nhớ <code>∅ ≠ {∅}</code> và <code>2 ≠ {2, 3}</code>).
    <br>Bước 2: Dạng liệt kê chuẩn: <strong><code>S = {∅, {∅}, 2, {2, 3}}</code></strong> ⇒ <strong><code>|S| = 4</code></strong>.
    <br>Bước 3: Thử lần lượt các phần tử của <code>ℕ = {0, 1, 2, 3, …}</code> vào <code>x<sup>2</sup> &lt; 10</code>: <code>0<sup>2</sup> = 0 &lt; 10</code> (✓), <code>1<sup>2</sup> = 1 &lt; 10</code> (✓), <code>2<sup>2</sup> = 4 &lt; 10</code> (✓), <code>3<sup>2</sup> = 9 &lt; 10</code> (✓), <code>4<sup>2</sup> = 16 &lt; 10</code> (✗).
    <br>Bước 4: Dạng liệt kê chuẩn: <strong><code>T = {0, 1, 2, 3}</code></strong> ⇒ <strong><code>|T| = 4</code></strong>.</li>
  <li><strong>Câu (b):</strong>
    <br>(1) <code>∅ ∈ S</code> → <strong>Đúng</strong> (<code>∅</code> là phần tử tầng ngoài số 1 của <code>S</code>).
    <br>(2) <code>∅ ⊆ S</code> → <strong>Đúng</strong> (<code>∅</code> là tập con của MỌI tập hợp theo Định lý 1).
    <br>(3) <code>{∅} ∈ S</code> → <strong>Đúng</strong> (<code>{∅}</code> là phần tử tầng ngoài số 2 của <code>S</code>).
    <br>(4) <code>{∅} ⊆ S</code> → <strong>Đúng</strong> (bóc 1 lớp ngoặc → kiểm phần tử <code>∅ ∈ S</code> là Đúng!).
    <br>(5) <code>3 ∈ S</code> → <strong>Sai</strong> (<code>3</code> nằm trong phong bì kín <code>{2, 3}</code>, KHÔNG phải phần tử tầng ngoài của <code>S</code>).
    <br>(6) <code>{2, 3} ⊆ S</code> → <strong>Sai</strong> (bóc 1 lớp ngoặc → cần CẢ <code>2 ∈ S</code> lẫn <code>3 ∈ S</code>, nhưng <code>3 ∉ S</code>! Ngược lại, <code>{2, 3} ∈ S</code> là Đúng và <code>{{2, 3}} ⊆ S</code> là Đúng).</li>
</ul>
<p><strong>Kết luận:</strong> Cả <code>S</code> và <code>T</code> đều có lực lượng bằng <strong>4</strong>; các phát biểu (1)–(4) <strong>Đúng</strong> còn (5) và (6) <strong>Sai</strong>.</p>
<pre><code class="language-python"><span class="tok-comment"># 01-ky-hieu-va-tap-con.py — Kiểm Ví dụ 1 bằng set và frozenset của Python</span>
empty = frozenset()
S = {empty, frozenset({empty}), 2, frozenset({2, 3}), 2}

<span class="tok-comment"># Quy ước Rosen mục 2.1: N = {0, 1, 2, 3, ...} có chứa số 0</span>
T = {x for x in range(0, 20) if x * x &lt; 10}

print(f"|S| = {len(S)}")
print(f"T = {sorted(T)}, |T| = {len(T)}")

checks = [
    ("empty in S", empty in S),
    ("empty &lt;= S", empty.issubset(S)),
    ("{empty} in S", frozenset({empty}) in S),
    ("{empty} &lt;= S", {empty}.issubset(S)),
    ("3 in S", 3 in S),
    ("{2, 3} &lt;= S", {2, 3}.issubset(S)),
    ("{2, 3} in S", frozenset({2, 3}) in S),
    ("{{2, 3}} &lt;= S", {frozenset({2, 3})}.issubset(S)),
]

for label, result in checks:
    print(f"{label:15s} -&gt; {result}")</code></pre>
<div class="out">|S| = 4
T = [0, 1, 2, 3], |T| = 4
empty in S      -&gt; True
empty &lt;= S      -&gt; True
{empty} in S    -&gt; True
{empty} &lt;= S    -&gt; True
3 in S          -&gt; False
{2, 3} &lt;= S     -&gt; False
{2, 3} in S     -&gt; True
{{2, 3}} &lt;= S   -&gt; True</div>

<h4>Ví dụ 2 (Trung bình) — Liệt kê tường minh <code>P(A)</code> &amp; so sánh tập luỹ thừa lồng nhau</h4>
<p><strong>Đề bài:</strong><br>
(a) Cho <code>A = {a, b, b, {c}}</code>. Tìm <code>|A|</code>, liệt kê đầy đủ mọi phần tử của <code>P(A)</code>, cho biết <code>|P(A)|</code> và số tập con thực sự của <code>A</code>.<br>
(b) Tính lực lượng của 4 biểu thức sau và chỉ ra tập có lực lượng lớn nhất: <code>E<sub>1</sub> = P(P(P(∅)))</code>, <code>E<sub>2</sub> = P({1, 2}) × P({3})</code>, <code>E<sub>3</sub> = P({1, 2} × {3})</code>, <code>E<sub>4</sub> = P(P({x, y}))</code>.</p>
<p><strong>Nhận diện dạng:</strong> Từ khoá tiếng Anh trong đề: <em>"power set"</em> (tập luỹ thừa), <em>"proper subsets"</em> (tập con thực sự), <em>"maximal cardinality"</em> (lực lượng lớn nhất) ⇒ dùng <code>|P(A)| = 2<sup>|A|</sup></code>, <code>|A × B| = |A| · |B|</code> và bóc từ trong ngoặc ra ngoài!</p>
<p><strong>Lời giải từng bước:</strong></p>
<ul>
  <li><strong>Câu (a):</strong>
    <br>Bước 1: Gộp phần tử <code>b</code> bị lặp → <code>A = {a, b, {c}}</code> ⇒ <strong><code>|A| = 3</code></strong> (3 phần tử là <code>a</code>, <code>b</code> và <code>{c}</code>).
    <br>Bước 2: Theo công thức tập luỹ thừa, <strong><code>|P(A)| = 2<sup>3</sup> = 8</code></strong>, và số tập con thực sự = <code>2<sup>3</sup> − 1 =</code> <strong><code>7</code></strong>.
    <br>Bước 3: Liệt kê có hệ thống theo cỡ tập con (0, 1, 2, 3) để không sót tập nào:
    <br>&nbsp;&nbsp;• Cỡ 0: <code>∅</code> (1 tập con)
    <br>&nbsp;&nbsp;• Cỡ 1: <code>{a}</code>, <code>{b}</code>, <code>{{c}}</code> (3 tập con — chú ý cặp ngoặc kép quanh <code>{c}</code>!)
    <br>&nbsp;&nbsp;• Cỡ 2: <code>{a, b}</code>, <code>{a, {c}}</code>, <code>{b, {c}}</code> (3 tập con)
    <br>&nbsp;&nbsp;• Cỡ 3: <code>{a, b, {c}}</code> (1 tập con)
    <br>Tổng cộng = <code>1 + 3 + 3 + 1 = 8</code> ✓. Vậy <strong><code>P(A) = {∅, {a}, {b}, {{c}}, {a, b}, {a, {c}}, {b, {c}}, {a, b, {c}}}</code></strong>.</li>
  <li><strong>Câu (b):</strong> Bóc từng biểu thức từ trong ra ngoài:
    <br>• <code>|E<sub>1</sub>| = |P(P(P(∅)))|</code>: <code>|∅| = 0</code> → <code>|P(∅)| = 2<sup>0</sup> = 1</code> → <code>|P(P(∅))| = 2<sup>1</sup> = 2</code> → <code>|P(P(P(∅)))| = 2<sup>2</sup> =</code> <strong><code>4</code></strong>.
    <br>• <code>|E<sub>2</sub>| = |P({1, 2}) × P({3})|</code>: <code>|P({1, 2})| · |P({3})| = 2<sup>2</sup> · 2<sup>1</sup> = 4 · 2 =</code> <strong><code>8</code></strong>.
    <br>• <code>|E<sub>3</sub>| = |P({1, 2} × {3})|</code>: tính tích trước <code>|{1, 2} × {3}| = 2 · 1 = 2</code> → <code>|E<sub>3</sub>| = 2<sup>2</sup> =</code> <strong><code>4</code></strong>. (Thấy ngay <code>|E<sub>2</sub>| = 8 ≠ 4 = |E<sub>3</sub>|</code>!)
    <br>• <code>|E<sub>4</sub>| = |P(P({x, y}))|</code>: <code>|{x, y}| = 2</code> → <code>|P({x, y})| = 2<sup>2</sup> = 4</code> → <code>|P(P({x, y}))| = 2<sup>4</sup> =</code> <strong><code>16</code></strong>.</li>
</ul>
<p><strong>Kết luận:</strong> <code>|A| = 3</code>, <code>|P(A)| = 8</code> (có 7 tập con thực sự); trong 4 biểu thức, <strong><code>E<sub>4</sub> = P(P({x, y}))</code></strong> có lực lượng lớn nhất bằng <strong><code>16</code></strong>.</p>
<pre><code class="language-python"><span class="tok-comment"># 02-tap-luy-thua.py — Kiểm Ví dụ 2 bằng cách dựng thật các tập luỹ thừa frozenset</span>
import itertools


def power_set(s):
    items = list(s)
    result = set()
    for r in range(len(items) + 1):
        for comb in itertools.combinations(items, r):
            result.add(frozenset(comb))
    return frozenset(result)


def fmt(obj):
    if isinstance(obj, frozenset):
        if len(obj) == 0:
            return "empty"
        parts = sorted(fmt(x) for x in obj)
        return "{" + ", ".join(parts) + "}"
    return str(obj)


<span class="tok-comment"># Câu (a): A = {a, b, b, {c}}</span>
A = frozenset({"a", "b", "b", frozenset({"c"})})
PA = power_set(A)
print(f"|A| = {len(A)}")
print(f"|P(A)| = {len(PA)} (formula 2^{len(A)} = {2 ** len(A)})")
print(f"Proper subsets of A = {len(PA) - 1}")
sorted_subsets = sorted(PA, key=lambda x: (len(x), fmt(x)))
for idx, sub in enumerate(sorted_subsets, 1):
    print(f"  {idx}. {fmt(sub)}")

<span class="tok-comment"># Câu (b): So sánh 4 biểu thức lồng nhau</span>
empty = frozenset()
E1 = power_set(power_set(power_set(empty)))
E2 = set(itertools.product(power_set({1, 2}), power_set({3})))
E3 = power_set(set(itertools.product({1, 2}, {3})))
E4 = power_set(power_set({"x", "y"}))

print(f"|E1| = |P(P(P(empty)))|     = {len(E1)}")
print(f"|E2| = |P({{1,2}}) x P({{3}})| = {len(E2)}")
print(f"|E3| = |P({{1,2}} x {{3}})|   = {len(E3)}")
print(f"|E4| = |P(P({{x,y}}))|      = {len(E4)}")</code></pre>
<div class="out">|A| = 3
|P(A)| = 8 (formula 2^3 = 8)
Proper subsets of A = 7
  1. empty
  2. {a}
  3. {b}
  4. {{c}}
  5. {a, b}
  6. {a, {c}}
  7. {b, {c}}
  8. {a, b, {c}}
|E1| = |P(P(P(empty)))|     = 4
|E2| = |P({1,2}) x P({3})| = 8
|E3| = |P({1,2} x {3})|   = 4
|E4| = |P(P({x,y}))|      = 16</div>

<h4>Ví dụ 3 (Trung bình – Khá) — Tích Descartes <code>A × B ≠ B × A</code> &amp; bài toán ngược tìm <code>|A|</code></h4>
<p><strong>Đề bài:</strong><br>
(a) Cho <code>A = {1, 2}</code> và <code>B = {x, y, z}</code>. Liệt kê <code>A × B</code> và <code>B × A</code>, kiểm tra <code>A × B</code> có bằng <code>B × A</code> không, và tính <code>|A × B|</code>, <code>|A × B × A|</code>.<br>
(b) Giả sử <code>A</code> và <code>B</code> là hai tập hữu hạn thoả mãn <code>|B| = |A| + 3</code> và <code>|A × B| = 108</code>. Tìm <code>|A|</code>, <code>|B|</code> và <code>|P(A)|</code>.</p>
<p><strong>Nhận diện dạng:</strong> Từ khoá <em>"Cartesian product"</em> (tích Descartes), <em>"<code>A × B</code> has 108 elements"</em> ⇒ áp công thức <code>|A × B| = |A| · |B|</code> rồi giải phương trình bậc hai tìm số nguyên không âm <code>|A|</code>.</p>
<p><strong>Lời giải từng bước:</strong></p>
<ul>
  <li><strong>Câu (a):</strong>
    <br>Bước 1: Ghép từng phần tử của <code>A</code> đứng trước với mọi phần tử của <code>B</code> đứng sau:
    <br><strong><code>A × B = {(1, x), (1, y), (1, z), (2, x), (2, y), (2, z)}</code></strong> ⇒ <code>|A × B| = 2 · 3 =</code> <strong><code>6</code></strong>.
    <br>Bước 2: Đổi vai trò cho <code>B × A</code>:
    <br><strong><code>B × A = {(x, 1), (x, 2), (y, 1), (y, 2), (z, 1), (z, 2)}</code></strong> ⇒ <code>|B × A| = 3 · 2 =</code> <strong><code>6</code></strong>.
    <br>Bước 3: So sánh: <code>(1, x) ∈ A × B</code> nhưng <code>(1, x) ∉ B × A</code> ⇒ <strong><code>A × B ≠ B × A</code></strong> (bằng nhau về lực lượng chứ KHÔNG bằng nhau về phần tử!).
    <br>Bước 4: Lực lượng tích ba tập: <code>|A × B × A| = |A| · |B| · |A| = 2 · 3 · 2 =</code> <strong><code>12</code></strong>.</li>
  <li><strong>Câu (b):</strong>
    <br>Bước 1: Đặt <code>n = |A|</code> (số nguyên <code>n ≥ 0</code>). Khi đó <code>|B| = n + 3</code>.
    <br>Bước 2: Áp công thức <code>|A × B| = |A| · |B|</code>: <code>n(n + 3) = 108</code>.
    <br>Bước 3: Khai triển và phân tích nhân tử: <code>n<sup>2</sup> + 3n − 108 = 0</code> ⇒ <code>(n − 9)(n + 12) = 0</code> ⇒ <code>n = 9</code> hoặc <code>n = −12</code>.
    <br>Bước 4: Loại nghiệm <code>n = −12</code> vì lực lượng không thể âm! Thử lại: <code>9 · 12 = 108</code> ✓.
    <br>Bước 5: Suy ra <strong><code>|A| = 9</code></strong>, <strong><code>|B| = 12</code></strong> và <strong><code>|P(A)| = 2<sup>9</sup> = 512</code></strong>.</li>
</ul>
<p><strong>Kết luận:</strong> <code>A × B ≠ B × A</code> dù cả hai đều có 6 cặp, <code>|A × B × A| = 12</code>; ở câu (b) có <code>|A| = 9</code>, <code>|B| = 12</code> và <code>|P(A)| = 512</code>.</p>
<pre><code class="language-python"><span class="tok-comment"># 03-tich-descartes.py — Kiểm Ví dụ 3 bằng itertools.product</span>
import itertools

A = [1, 2]
B = ["x", "y", "z"]

AxB = list(itertools.product(A, B))
BxA = list(itertools.product(B, A))
AxBxA = list(itertools.product(A, B, A))

print(f"A x B = {AxB}")
print(f"|A x B| = {len(AxB)}")
print(f"B x A = {BxA}")
print(f"|B x A| = {len(BxA)}")
print(f"A x B == B x A? {set(AxB) == set(BxA)}")
print(f"|A x B x A| = {len(AxBxA)}")

<span class="tok-comment"># Kiểm tích Descartes với tập rỗng</span>
print(f"A x empty == empty? {len(list(itertools.product(A, []))) == 0}")

<span class="tok-comment"># Câu (b): |B| = |A| + 3 và |A x B| = 108</span>
solutions = [n for n in range(0, 100) if n * (n + 3) == 108]
n = solutions[0]
print(f"Solve n*(n + 3) = 108 -&gt; |A| = {n}, |B| = {n + 3}, |P(A)| = {2 ** n}")</code></pre>
<div class="out">A x B = [(1, 'x'), (1, 'y'), (1, 'z'), (2, 'x'), (2, 'y'), (2, 'z')]
|A x B| = 6
B x A = [('x', 1), ('x', 2), ('y', 1), ('y', 2), ('z', 1), ('z', 2)]
|B x A| = 6
A x B == B x A? False
|A x B x A| = 12
A x empty == empty? True
Solve n*(n + 3) = 108 -&gt; |A| = 9, |B| = 12, |P(A)| = 512</div>

<h4>Ví dụ 4 (Ngang đề FE) — Chuỗi bit trên tập vũ trụ đánh số từ 0 &amp; bitmask phân quyền CMS</h4>
<p><strong>Đề bài:</strong><br>
(a) Cho tập vũ trụ đã sắp thứ tự <code>U = {0, 1, 2, 3, 4, 5, 6, 7, 8, 9}</code>. Tìm chuỗi bit biểu diễn tập con <code>S = {0, 2, 3, 7, 9}</code>, và tìm tập con được biểu diễn bởi chuỗi bit <code>0100110010</code>.<br>
(b) Trên hệ thống quản trị nội dung (CMS) giả định của <code>cuongthai.com</code> (số giả định), tập vũ trụ quyền có thứ tự là <code>U<sub>perm</sub> = (read, write, delete, export, admin, audit)</code>. Hãy tìm chuỗi bit và giá trị bitmask thập phân cho vai trò <code>Editor = {read, write, export}</code>, đếm tổng số bộ quyền khác nhau có thể tạo ra, và giải mã chuỗi bit <code>100011</code>.</p>
<p><strong>Nhận diện dạng:</strong> Từ khoá <em>"bit string representing the subset"</em> (chuỗi bit biểu diễn tập con) và <em>"universal set U"</em> (tập vũ trụ U) ⇒ đặt thẳng hàng từng bit ngay dưới từng phần tử của <code>U</code>, kiểm độ dài = <code>|U|</code> và số bit <code>1</code> = <code>|S|</code>!</p>
<p><strong>Lời giải từng bước:</strong></p>
<ul>
  <li><strong>Câu (a) — Mã hoá <code>S = {0, 2, 3, 7, 9}</code> trên <code>U = {0, 1, 2, 3, 4, 5, 6, 7, 8, 9}</code> (<code>|U| = 10</code>):</strong>
    <br>Dò từng vị trí của <code>U</code>: <code>0</code>(1), <code>1</code>(0), <code>2</code>(1), <code>3</code>(1), <code>4</code>(0), <code>5</code>(0), <code>6</code>(0), <code>7</code>(1), <code>8</code>(0), <code>9</code>(1).
    <br>Đọc từ trái sang phải: <strong><code>1011000101</code></strong>. Tự kiểm: độ dài = <code>10 = |U|</code> ✓, số chữ số 1 = <code>5 = |S|</code> ✓!</li>
  <li><strong>Câu (a) — Giải mã <code>0100110010</code> trên <code>U</code>:</strong>
    <br>Các vị trí mang bit <code>1</code> ứng với phần tử: <code>1</code>, <code>4</code>, <code>5</code> và <code>8</code>.
    <br>Tập con giải mã: <strong><code>{1, 4, 5, 8}</code></strong>. Tự kiểm: 4 bit 1 → đúng 4 phần tử ✓!</li>
  <li><strong>Câu (b) — Bitmask phân quyền trên <code>U<sub>perm</sub></code> (<code>|U<sub>perm</sub>| = 6</code>):</strong>
    <br>Bước 1: So từng quyền cho <code>Editor = {read, write, export}</code>: <code>read</code>(1), <code>write</code>(1), <code>delete</code>(0), <code>export</code>(1), <code>admin</code>(0), <code>audit</code>(0) → chuỗi bit <strong><code>110100</code></strong>.
    <br>Bước 2: Đổi nhị phân <code>110100<sub>2</sub></code> sang thập phân: <code>1·32 + 1·16 + 0·8 + 1·4 + 0·2 + 0·1 = 32 + 16 + 4 =</code> <strong><code>52</code></strong>.
    <br>Bước 3: Tổng số bộ quyền khác nhau có thể tạo = <code>|P(U<sub>perm</sub>)| = 2<sup>6</sup> =</code> <strong><code>64</code></strong>.
    <br>Bước 4: Giải mã <code>100011</code>: các vị trí số 1, 5, 6 mang bit <code>1</code> → <strong><code>{read, admin, audit}</code></strong>.</li>
</ul>
<p><strong>Kết luận:</strong> <code>S</code> mã hoá thành <strong><code>1011000101</code></strong>, <code>0100110010</code> giải mã ra <strong><code>{1, 4, 5, 8}</code></strong>, vai trò Editor có bitmask <strong><code>110100</code> (thập phân 52)</strong> trong tổng số <strong>64</strong> bộ quyền, và <code>100011</code> ứng với <strong><code>{read, admin, audit}</code></strong>.</p>
<pre><code class="language-python"><span class="tok-comment"># 04-chuoi-bit.py — Kiểm Ví dụ 4 bộ mã hoá &amp; giải mã chuỗi bit</span>
def to_bitstring(universe, subset):
    return "".join("1" if x in subset else "0" for x in universe)


def from_bitstring(universe, bitstr):
    return [x for x, b in zip(universe, bitstr) if b == "1"]


<span class="tok-comment"># Câu (a): Tập vũ trụ đánh số từ 0: U = {0, 1, ..., 9}</span>
U = list(range(0, 10))
S = {0, 2, 3, 7, 9}
bs = to_bitstring(U, S)
decoded = from_bitstring(U, "0100110010")

print(f"|U| = {len(U)}")
print(f"Subset {sorted(S)} -&gt; bit string = {bs}")
print(f"Bit string 0100110010 -&gt; subset = {decoded}")

<span class="tok-comment"># Câu (b): Bitmask phân quyền CMS giả định trên cuongthai.com</span>
U_perm = ("read", "write", "delete", "export", "admin", "audit")
role_editor = {"read", "write", "export"}
perm_bits = to_bitstring(U_perm, role_editor)
perm_int = int(perm_bits, 2)
decoded_perm = from_bitstring(U_perm, "100011")

print(f"Editor permissions -&gt; {perm_bits} (decimal bitmask = {perm_int})")
print(f"Total possible permission bundles = 2^{len(U_perm)} = {2 ** len(U_perm)}")
print(f"Bit string 100011 -&gt; {decoded_perm}")</code></pre>
<div class="out">|U| = 10
Subset [0, 2, 3, 7, 9] -&gt; bit string = 1011000101
Bit string 0100110010 -&gt; subset = [1, 4, 5, 8]
Editor permissions -&gt; 110100 (decimal bitmask = 52)
Total possible permission bundles = 2^6 = 64
Bit string 100011 -&gt; ['read', 'admin', 'audit']</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Thư viện chuẩn Python biến tập hợp, tập luỹ thừa, tích Descartes và chuỗi bit thành thứ sờ thấy ngay — ĐỒNG THỜI dạy luôn hai cái bẫy Python mà cả dev đi làm vẫn hay vấp:</p>
<ul>
  <li><strong>Bẫy Python #1 — <code>{}</code> là từ điển (<code>dict</code>) rỗng, KHÔNG phải tập hợp rỗng!</strong> Muốn tạo <code>∅</code> trong Python, BẮT BUỘC viết <strong><code>set()</code></strong> (hoặc <code>frozenset()</code>).</li>
  <li><strong>Bẫy Python #2 — Một <code>set</code> trong Python KHÔNG chứa được một <code>set</code> khác!</strong> Vì <code>set</code> có thể sửa đổi (<em>mutable</em>) nên không băm được (<em>unhashable</em>) — gõ <code>{{1}}</code> là vỡ ngay lỗi <code>TypeError: unhashable type: 'set'</code>. Muốn biểu diễn tập lồng như <code>{∅, {∅}}</code> hay tập luỹ thừa <code>P(A)</code>, bạn phải bọc tập bên trong bằng <strong><code>frozenset</code></strong> (tập hợp bất biến, băm được)!</li>
  <li><strong>Hai công cụ đắc lực của thư viện chuẩn <code>itertools</code>:</strong> <code>itertools.combinations(A, r)</code> sinh sạch mọi tập con cỡ <code>r</code> (cho <code>r</code> chạy từ <code>0</code> tới <code>len(A)</code> là ra trọn vẹn <code>P(A)</code>), còn <code>itertools.product(A, B, …)</code> sinh đúng tích Descartes <code>A × B × …</code>!</li>
</ul>
<p><strong>Cách tự chạy trên máy của bạn:</strong> Lưu đoạn mã dưới đây thành tệp <code>sets_lab.py</code>, mở Terminal tại thư mục chứa tệp và gõ <code>python3 sets_lab.py</code> (Mac/Linux) hoặc <code>py sets_lab.py</code> (Windows). Hãy quan sát biểu đồ tăng luỹ thừa <code>2<sup>n</sup></code>, bảng ghép đôi 1–1 giữa chuỗi 3 bit với tập con, và bộ sinh mã sản phẩm SKU bằng tích Descartes!</p>
<pre><code class="language-python"><span class="tok-comment"># 05-tap-hop-tong-hop.py — set vs frozenset, tăng trưởng 2^n, song ánh chuỗi bit, tích Descartes SKU</span>
import itertools

<span class="tok-comment"># 1. Bẫy Python: {} là dict, set() mới là tập rỗng; tập lồng cần frozenset</span>
print("type({})      =", type({}).__name__)
print("type(set())   =", type(set()).__name__)
nested = {frozenset(), frozenset({frozenset()})}
print("len({empty, {empty}}) =", len(nested))

<span class="tok-comment"># 2. Độ tăng tập luỹ thừa: |P(A)| = 2^n với n = 0..5</span>
print("--- Power set growth |P(A)| = 2^n ---")
for n in range(6):
    A = list(range(1, n + 1))
    subsets = [
        comb
        for r in range(n + 1)
        for comb in itertools.combinations(A, r)
    ]
    bar = "#" * len(subsets)
    print(f"n = {n}: |P(A)| = {len(subsets):2d}  {bar}")

<span class="tok-comment"># 3. Tương ứng 1-1: chuỗi 3 bit &lt;-&gt; tập con của U = (read, write, delete)</span>
print("--- Bijection: 3-bit strings &lt;-&gt; P(U) ---")
U_small = ("read", "write", "delete")
for bits in itertools.product((0, 1), repeat=3):
    bitstr = "".join(str(b) for b in bits)
    sub = [item for item, b in zip(U_small, bits) if b == 1]
    label = "{" + ", ".join(sub) + "}" if sub else "empty"
    print(f"  {bitstr}  &lt;-&gt;  {label}")

<span class="tok-comment"># 4. Tích Descartes sinh mã SKU (cửa hàng áo đồng phục FPTU giả định)</span>
print("--- Cartesian product: SKU generator ---")
sizes = ("S", "M", "L")
colors = ("Orange", "Black")
campuses = ("HN", "HCM")
skus = list(itertools.product(sizes, colors, campuses))
print(f"|sizes x colors x campuses| = {len(sizes)} * {len(colors)} * {len(campuses)} = {len(skus)}")
print(f"First 4 SKUs: {skus[:4]}")
print(f"sizes x colors == colors x sizes? {set(itertools.product(sizes, colors)) == set(itertools.product(colors, sizes))}")
print(f"sizes x empty = {list(itertools.product(sizes, ()))}, len = {len(list(itertools.product(sizes, ())))}")</code></pre>
<div class="out">type({})      = dict
type(set())   = set
len({empty, {empty}}) = 2
--- Power set growth |P(A)| = 2^n ---
n = 0: |P(A)| =  1  #
n = 1: |P(A)| =  2  ##
n = 2: |P(A)| =  4  ####
n = 3: |P(A)| =  8  ########
n = 4: |P(A)| = 16  ################
n = 5: |P(A)| = 32  ################################
--- Bijection: 3-bit strings &lt;-&gt; P(U) ---
  000  &lt;-&gt;  empty
  001  &lt;-&gt;  {delete}
  010  &lt;-&gt;  {write}
  011  &lt;-&gt;  {write, delete}
  100  &lt;-&gt;  {read}
  101  &lt;-&gt;  {read, delete}
  110  &lt;-&gt;  {read, write}
  111  &lt;-&gt;  {read, write, delete}
--- Cartesian product: SKU generator ---
|sizes x colors x campuses| = 3 * 2 * 2 = 12
First 4 SKUs: [('S', 'Orange', 'HN'), ('S', 'Orange', 'HCM'), ('S', 'Black', 'HN'), ('S', 'Black', 'HCM')]
sizes x colors == colors x sizes? False
sizes x empty = [], len = 0</div>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Soi qua các đề Progress Test 1 và Final Exam MAD101 thật tại FPTU, phần mục 2.1 và chuỗi bit lặp đi lặp lại trong <strong>5 dạng câu quen thuộc</strong>:</p>
<ol>
  <li><strong>Tìm lực lượng khi có phần tử trùng lặp &amp; tập lồng nhau:</strong> Cho tập kiểu <code>{1, 2, 2, 3, 3, 4}</code> hay <code>{∅, {∅}, {a, c}}</code> rồi hỏi <code>|A|</code> và <code>|P(A)|</code> — hoặc dùng ngay kích thước đó ghép vào câu đếm số đơn ánh ở bài sau. Từ khoá tiếng Anh: <em>"cardinality"</em> (bản số/lực lượng), <em>"power set"</em> (tập luỹ thừa).</li>
  <li><strong>Đúng/Sai về <code>∈</code> vs. <code>⊆</code> và <code>∅</code> vs. <code>{∅}</code>:</strong> Trộn lẫn <code>∅ ∈ S</code>, <code>∅ ⊆ S</code>, <code>{1} ∈ S</code>, <code>{1} ⊆ S</code>. Từ khoá: <em>"Which statement is TRUE / FALSE?"</em>.</li>
  <li><strong>So sánh lực lượng các biểu thức tập luỹ thừa lồng &amp; tích Descartes:</strong> Hỏi <em>"Which set has the maximal / largest cardinality?"</em> giữa các cụm <code>P(P(…))</code>, <code>P(A) × P(B)</code> và <code>P(A × B)</code>.</li>
  <li><strong>Phương trình tích Descartes &amp; điều kiện tích rỗng:</strong> Hỏi từ <code>A × B = ∅</code> suy ra gì (<code>∨</code> vs. <code>∧</code> vs. <code>⊕</code>), hoặc cho <code>|B| = |A| + k</code> và <code>|A × B| = M</code> bắt tìm <code>|A|</code>.</li>
  <li><strong>Chuỗi bit biểu diễn tập con:</strong> Cho tập vũ trụ <code>U</code> có thứ tự (rất hay bắt đầu từ <code>0</code>!) rồi hỏi <em>"The bit string representing the subset … is ___"</em>.</li>
</ol>

<p><strong>6 câu trắc nghiệm kiểu đề thật (số liệu mới — tự giải trên giấy trước, rồi đối chiếu đáp án &amp; Python kiểm chứng!):</strong></p>

<p><strong>Câu 1.</strong> Cho <code>A = {2, 4, 4, 6, 8, 8, 8, 10}</code>. Tìm <code>|A|</code> và <code>|P(A)|</code>.<br>
A. <code>|A| = 8, |P(A)| = 256</code> &nbsp;&nbsp;|&nbsp;&nbsp; B. <code>|A| = 5, |P(A)| = 25</code> &nbsp;&nbsp;|&nbsp;&nbsp; C. <code>|A| = 5, |P(A)| = 32</code> &nbsp;&nbsp;|&nbsp;&nbsp; D. <code>|A| = 5, |P(A)| = 31</code><br>
<em>Đáp án:</em> <strong>C</strong>. Gộp các số trùng lại còn <code>A = {2, 4, 6, 8, 10}</code>, nên <code>|A| = 5</code> và <code>|P(A)| = 2<sup>5</sup> = 32</code>. <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> A quên lọc trùng (đếm nguyên 8 số → <code>2<sup>8</sup> = 256</code>); B nhầm sang bình phương <code>5<sup>2</sup> = 25</code> thay vì <code>2<sup>5</sup></code>; D trừ đi 1 (đó là số tập con thực sự, không phải tổng số phần tử của <code>P(A)</code>!).</p>

<p><strong>Câu 2.</strong> Cho <code>S = {∅, {1}, {1, 2}}</code>. Phát biểu nào sau đây là <strong>SAI (FALSE)</strong>?<br>
A. <code>∅ ∈ S</code> &nbsp;&nbsp;|&nbsp;&nbsp; B. <code>∅ ⊆ S</code> &nbsp;&nbsp;|&nbsp;&nbsp; C. <code>{1} ∈ S</code> &nbsp;&nbsp;|&nbsp;&nbsp; D. <code>{1} ⊆ S</code><br>
<em>Đáp án:</em> <strong>D</strong>. Để kiểm <code>{1} ⊆ S</code>, bóc 1 lớp ngoặc và kiểm <code>1 ∈ S</code>. Nhìn 3 phần tử tầng ngoài của <code>S</code> là <code>∅</code>, <code>{1}</code> và <code>{1, 2}</code> — số <code>1</code> trần KHÔNG nằm trong đó! <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> Nhiều bạn thấy <code>{1}</code> xuất hiện trong <code>S</code> liền tưởng <code>{1} ∈ S</code> tự động kéo theo <code>{1} ⊆ S</code> — sự thật thì <code>{{1}} ⊆ S</code> mới đúng, còn <code>{1} ⊆ S</code> là SAI!</p>

<p><strong>Câu 3.</strong> Cho tập vũ trụ có thứ tự <code>U = {0, 1, 2, 3, 4, 5, 6, 7, 8}</code>. Chuỗi bit biểu diễn tập con <code>A = {0, 2, 5, 6, 8}</code> là gì?<br>
A. <code>101001101</code> &nbsp;&nbsp;|&nbsp;&nbsp; B. <code>0101001101</code> &nbsp;&nbsp;|&nbsp;&nbsp; C. <code>10100110</code> &nbsp;&nbsp;|&nbsp;&nbsp; D. <code>101101101</code><br>
<em>Đáp án:</em> <strong>A</strong>. Ở đây <code>|U| = 9</code> (từ 0 tới 8). Gióng thẳng cột: <code>0(1), 1(0), 2(1), 3(0), 4(0), 5(1), 6(1), 7(0), 8(1)</code> → <strong><code>101001101</code></strong> (đủ 9 bit, đúng 5 chữ số 1). <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> B dư một số 0 ở đầu (10 bit); C quên rằng 0..8 có 9 phần tử nên rớt mất bit <code>1</code> cuối của số <code>8</code>; D điền nhầm bit <code>1</code> vào vị trí số <code>3</code> thay vì để trống <code>3</code> và <code>4</code>.</p>

<p><strong>Câu 4.</strong> Cho <code>A</code> và <code>B</code> là hai tập hợp bất kỳ. Giả sử <code>A × B = ∅</code>. Mệnh đề nào tương đương logic với <code>A × B = ∅</code>?<br>
A. <code>(A = ∅) ∧ (B = ∅)</code> &nbsp;&nbsp;|&nbsp;&nbsp; B. <code>(A = ∅) ∨ (B = ∅)</code> &nbsp;&nbsp;|&nbsp;&nbsp; C. <code>(A = ∅) ⊕ (B = ∅)</code> &nbsp;&nbsp;|&nbsp;&nbsp; D. <code>A = B</code><br>
<em>Đáp án:</em> <strong>B</strong>. Tích Descartes rỗng khi và chỉ khi <em>ít nhất một</em> trong hai tập là rỗng: <code>(A = ∅) ∨ (B = ∅)</code>. <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> A (<code>∧</code>) đòi hỏi cả hai cùng rỗng — sai khi <code>A = {1}, B = ∅</code> (tích vẫn rỗng dù <code>A ≠ ∅</code>); C (hoặc loại trừ <code>⊕</code>) hỏng khi CẢ HAI đều rỗng (<code>∅ × ∅ = ∅</code> nhưng <code>T ⊕ T = F</code>!).</p>

<p><strong>Câu 5.</strong> Tập hợp nào sau đây có lực lượng <strong>LỚN NHẤT (largest cardinality)</strong>?<br>
A. <code>P({1, 2}) × P({a, b, c})</code> &nbsp;&nbsp;|&nbsp;&nbsp; B. <code>P({1, 2} × {a, b, c})</code> &nbsp;&nbsp;|&nbsp;&nbsp; C. <code>P(P(P({a})))</code> &nbsp;&nbsp;|&nbsp;&nbsp; D. <code>{1, 2, 3, 4, 5} × {a, b, c, d}</code><br>
<em>Đáp án:</em> <strong>B</strong>. Tính cẩn thận cả bốn:
(A) <code>2<sup>2</sup> · 2<sup>3</sup> = 4 · 8 = 32</code>;
(B) <code>2<sup>2·3</sup> = 2<sup>6</sup> = 64</code>;
(C) <code>|{a}| = 1 → 2 → 4 → 2<sup>4</sup> = 16</code>;
(D) <code>5 · 4 = 20</code>.
Lớn nhất là <strong>B (64)</strong>! <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> C nhìn "khủng bố" với 3 chữ <code>P</code> lồng nhau khiến nhiều bạn chọn bừa mà không chịu tính <code>1 → 2 → 4 → 2<sup>4</sup> = 16</code>; còn A nhìn gần giống hệt B, đánh gục ai nhầm <code>P(A) × P(B)</code> với <code>P(A × B)</code>!</p>

<p><strong>Câu 6.</strong> Cho <code>A</code> và <code>B</code> là hai tập hữu hạn thoả mãn <code>|B| = |A| + 2</code> và <code>|A × B| = 80</code>. Tìm <code>|A|</code>.<br>
A. <code>10</code> &nbsp;&nbsp;|&nbsp;&nbsp; B. <code>9</code> &nbsp;&nbsp;|&nbsp;&nbsp; C. <code>8</code> &nbsp;&nbsp;|&nbsp;&nbsp; D. <code>7</code><br>
<em>Đáp án:</em> <strong>C</strong>. Giải <code>n(n + 2) = 80</code> ⇒ <code>n<sup>2</sup> + 2n − 80 = 0</code> ⇒ <code>(n − 8)(n + 10) = 0</code> ⇒ <code>|A| = 8</code> (vì <code>n ≥ 0</code>), và <code>|B| = 10</code>. <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> A (<code>10</code>) chính là <code>|B|</code> — rất nhiều bạn giải đúng ra cặp <code>(8, 10)</code> nhưng bấm nhầm số lớn mà quên đọc lại đề hỏi <code>|A|</code>!</p>

<pre><code class="language-python"><span class="tok-comment"># 06-de.py — Tự động kiểm đáp án cả 6 câu trắc nghiệm bằng Python</span>
import itertools


def pset_size(n):
    return 2 ** n


<span class="tok-comment"># Câu 1: A = {2, 4, 4, 6, 8, 8, 8, 10} -&gt; |A| và |P(A)|</span>
A1 = {2, 4, 4, 6, 8, 8, 8, 10}
print(f"Q1 (Answer C): |A| = {len(A1)}, |P(A)| = {pset_size(len(A1))}")

<span class="tok-comment"># Câu 2: S = {empty, {1}, {1, 2}} -&gt; phát biểu nào SAI?</span>
empty = frozenset()
S2 = {empty, frozenset({1}), frozenset({1, 2})}
q2 = {
    "A (empty in S)": empty in S2,
    "B (empty &lt;= S)": empty.issubset(S2),
    "C ({1} in S)": frozenset({1}) in S2,
    "D ({1} &lt;= S)": {1}.issubset(S2),
}
print(f"Q2 (Answer D = FALSE): {q2}")

<span class="tok-comment"># Câu 3: U = {0,1,2,3,4,5,6,7,8}, tập con A = {0, 2, 5, 6, 8}</span>
U3 = list(range(0, 9))
A3 = {0, 2, 5, 6, 8}
bs3 = "".join("1" if x in A3 else "0" for x in U3)
print(f"Q3 (Answer A): bit string = {bs3} (length = {len(bs3)})")

<span class="tok-comment"># Câu 4: Kiểm điều kiện tương đương với (A x B == empty) trên các tập mẫu</span>
samples = [set(), {1}, {1, 2}]
q4_matches = {"A (AND)": True, "B (OR)": True, "C (XOR)": True, "D (A==B)": True}
for A, B in itertools.product(samples, repeat=2):
    prod_empty = len(list(itertools.product(A, B))) == 0
    a0, b0 = (len(A) == 0), (len(B) == 0)
    if (a0 and b0) != prod_empty:
        q4_matches["A (AND)"] = False
    if (a0 or b0) != prod_empty:
        q4_matches["B (OR)"] = False
    if (a0 ^ b0) != prod_empty:
        q4_matches["C (XOR)"] = False
    if (A == B) != prod_empty:
        q4_matches["D (A==B)"] = False
print(f"Q4 (Answer B = OR): {q4_matches}")

<span class="tok-comment"># Câu 5: Lực lượng lớn nhất trong 4 tập hợp</span>
q5_sizes = {
    "A: P({1,2}) x P({a,b,c})": pset_size(2) * pset_size(3),
    "B: P({1,2} x {a,b,c})": pset_size(2 * 3),
    "C: P(P(P({a})))": pset_size(pset_size(pset_size(1))),
    "D: {1,2,3,4,5} x {a,b,c,d}": 5 * 4,
}
max_key = max(q5_sizes, key=q5_sizes.get)
print(f"Q5 (Answer B): {q5_sizes} -&gt; max = {max_key}")

<span class="tok-comment"># Câu 6: |B| = |A| + 2 và |A x B| = 80 -&gt; tìm |A|</span>
ans6 = [n for n in range(0, 50) if n * (n + 2) == 80][0]
print(f"Q6 (Answer C): |A| = {ans6}, |B| = {ans6 + 2}, |A x B| = {ans6 * (ans6 + 2)}")</code></pre>
<div class="out">Q1 (Answer C): |A| = 5, |P(A)| = 32
Q2 (Answer D = FALSE): {'A (empty in S)': True, 'B (empty &lt;= S)': True, 'C ({1} in S)': True, 'D ({1} &lt;= S)': False}
Q3 (Answer A): bit string = 101001101 (length = 9)
Q4 (Answer B = OR): {'A (AND)': False, 'B (OR)': True, 'C (XOR)': False, 'D (A==B)': False}
Q5 (Answer B): {'A: P({1,2}) x P({a,b,c})': 32, 'B: P({1,2} x {a,b,c})': 64, 'C: P(P(P({a})))': 16, 'D: {1,2,3,4,5} x {a,b,c,d}': 20} -&gt; max = B: P({1,2} x {a,b,c})
Q6 (Answer C): |A| = 8, |B| = 10, |A x B| = 80</div>

<p><strong>Mẹo làm nhanh &amp; tự kiểm đáp số (dưới 40 giây/câu):</strong></p>
<ul>
  <li><strong>Kiểm độ hợp lý lực lượng:</strong> Mọi lực lượng hữu hạn <code>|A|</code> là số nguyên <code>≥ 0</code>; mọi lực lượng tập luỹ thừa <code>|P(A)|</code> BẮT BUỘC phải là một luỹ thừa của 2 (<code>1, 2, 4, 8, 16, 32, 64, …</code> — KHÔNG BAO GIỜ bằng <code>0</code>, bằng <code>6</code> hay bằng <code>25</code>!).</li>
  <li><strong>Mẹo soát chuỗi bit trong 2 giây:</strong> Đếm tổng số chữ số của phương án (phải đúng bằng <code>|U|</code>!) và đếm số lượng chữ số <code>1</code> (phải đúng bằng <code>|A|</code>!). Riêng hai phép đếm này đã loại sạch phần lớn phương án nhiễu.</li>
  <li><strong>Thử tập nhỏ cho câu lý thuyết trừu tượng:</strong> Phân vân <code>A × B = ∅</code> tương đương <code>∧</code>, <code>∨</code> hay <code>⊕</code>? Cứ thử đúng 3 cặp nhỏ: <code>(∅, ∅)</code>, <code>({1}, ∅)</code> và <code>({1}, {2})</code> — phương án sai lộ mặt ngay sau 10 giây!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chọn bừa biểu thức <code>P(P(…))</code> nhìn "ghê nhất" mà không chịu tính từ trong ra ngoài!</strong> Ở Câu 5 phía trên, <code>P(P(P({a})))</code> có tới BA chữ <code>P</code> lồng nhau mà thực tế chỉ có <strong>16</strong> phần tử (<code>1 → 2 → 4 → 16</code>), trong khi <code>P({1, 2} × {a, b, c})</code> chỉ có MỘT chữ <code>P</code> lại lên tới <strong>64</strong> phần tử! Luôn bỏ ra 10 giây ghi dãy số lực lượng ra giấy nháp — đừng bao giờ đoán bằng cảm giác thị giác.</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Mọi khái niệm trong bài này xuất hiện thẳng trong code Node.js, Spring Boot/Java, PostgreSQL và hệ thống Linux hằng ngày:</p>
<ul>
  <li><strong>Bảng cơ sở dữ liệu CHÍNH LÀ tập con của tích Descartes (<a href="/academy/courses/introduction-to-databases">DBI202</a> &amp; <a href="/courses/postgresql">PostgreSQL</a>):</strong> Bảng <code>enrollments(student_id, course_id, term)</code> về bản chất là một tập con hữu hạn của <code>StudentIDs × CourseIDs × Terms</code>. Và nếu bạn lỡ quên mệnh đề <code>ON</code> trong một câu SQL <code>JOIN</code>, PostgreSQL sẽ vô tình chạy <code>CROSS JOIN</code> — tính trọn vẹn tích Descartes <code>A × B</code>! Nối nhầm một bảng <code>users</code> 10,000 dòng với bảng <code>orders</code> 50,000 dòng không điều kiện sẽ cố tạo ra <code>500,000,000</code> bộ dữ liệu và có thể làm tràn RAM (OOM) cả server!</li>
  <li><strong><code>Set</code> vs. <code>Array</code>/<code>List</code> trong JavaScript/TypeScript &amp; Java:</strong> Kiểm tra <code>allowedRoles.has(role)</code> bằng <code>Set</code> (Node.js) hoặc <code>HashSet</code> (Java) chạy trung bình <code>O(1)</code> và tự khử trùng lặp, trong khi quét mảng mất <code>O(n)</code>. Trong Python, chọn <code>set</code> hay <code>frozenset</code> quyết định tập hợp có làm khoá (key) cho <code>dict</code> hoặc bộ đệm cache được hay không (ví dụ cache kết quả truy vấn theo tập con các thẻ lọc!).</li>
  <li><strong>Bitmask (chuỗi bit gói trong số nguyên) chạy phân quyền &amp; cờ cấu hình:</strong> Phân quyền tệp Linux (<code>rwx</code> = chuỗi 3 bit), cờ quyền của Discord API (số nguyên 64-bit), hay lớp <code>EnumSet</code> trong Java (bên trong lưu một tập con giá trị enum bằng ĐÚNG MỘT biến <code>long</code> 64 bit!) đều áp dụng thẳng Rosen 2.2 để tiết kiệm bộ nhớ và tăng tốc kiểm quyền.</li>
  <li><strong>Góc kẻ xấu / sự cố thực tế — Tấn công bùng nổ tích Descartes (DoS) &amp; lệch vị trí bitmask:</strong> Xét hai lỗi thực tế trên một backend giả định của <code>cuongthai.com</code> (số giả định): (1) <em>DoS bằng tích Descartes không chặn:</em> một API xuất báo cáo nhận 3 mảng lọc <code>campuses[]</code>, <code>courses[]</code>, <code>semesters[]</code> rồi ghép mọi tổ hợp bằng vòng lặp lồng (<code>|A × B × C|</code>) hoặc SQL <code>CROSS JOIN</code>. Kẻ xấu gửi 3 mảng mỗi mảng 500 phần tử → <code>500 × 500 × 500 = 125,000,000</code> tổ hợp, làm nổ bộ nhớ Node.js và treo VPS! <strong>Cách phòng:</strong> khử trùng đầu vào bằng <code>Set</code>, giới hạn chặt kích thước từng chiều lẫn tổng tích <code>|A|·|B|·|C|</code> trước khi tính, và luôn bắt buộc có điều kiện <code>JOIN … ON</code> tường minh trong SQL. (2) <em>Leo thang đặc quyền do lệch thứ tự chuỗi bit:</em> nếu một dev chèn thêm một quyền mới vào <em>giữa</em> tập vũ trụ có thứ tự <code>U<sub>perm</sub></code> (làm dịch vị trí các bit phía sau!), các token cũ đang lưu dưới dạng số nguyên sẽ đột ngột giải mã nhầm sang quyền cao hơn (ví dụ bit của <code>export</code> trượt sang vị trí của <code>admin</code>!). <strong>Cách phòng:</strong> coi bảng vị trí bitmask là hằng số bất biến chỉ thêm vào cuối (append-only, cấm chèn giữa hay đảo thứ tự), hoặc lưu danh sách tên quyền tường minh khi cần dễ đọc hơn là tiết kiệm vài byte.</li>
  <li><strong>Bản đồ liên kết chéo trên cuongthai.com:</strong> Học tiếp ngay <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-4-phep-toan-tap-hop">Bài 2.4 (Phép toán tập hợp, đẳng thức tập hợp &amp; bao hàm – loại trừ)</a> để tính toán trên tập hợp và chuỗi bit. Muốn rèn kỹ hơn về <code>set</code> và comprehension trong Python, xem <a href="/courses/python/learn?lessonSlug=py-3-2-dict-set">Python · 3.2 Dict và set</a> và <a href="/courses/python/learn?lessonSlug=py-3-3-comprehension">Python · 3.3 Comprehension</a>. Để luyện phỏng vấn thuật toán dùng hash set và bitmask, xem <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-1-hash-map">DSA Interview · 1.1 Hash map và set</a> và <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-5-bit">DSA Interview · 1.4 Thao tác bit và bitmask</a> (cùng môn Academy <a href="/academy/courses/data-structures-and-algorithms">CSD201</a>). Xem ứng dụng tập hợp trong CSDL, xác suất và học máy ở Academy <a href="/academy/courses/introduction-to-databases">DBI202</a>, <a href="/courses/postgresql">PostgreSQL</a>, Academy <a href="/academy/courses/statistics-and-probability">MAS291</a> và <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-1-4-tap-hop-logic">Math for ML · 1.4 Tập hợp, logic và chứng minh</a>.</li>
</ul>

<div class="callout warn"><strong>★ Nâng cao / ngoài giáo trình (không thi MAD101):</strong> Hai phát hiện kinh điển cho thấy lý thuyết tập hợp sâu hơn vẻ bề ngoài rất nhiều! (1) <strong>Nghịch lý Russell (Russell's Paradox):</strong> Nếu ta cho phép viết tập hợp bằng bất kỳ vị từ tự do nào <code>{x | P(x)}</code> mà không chặn miền <code>D</code>, hãy định nghĩa <code>R = {S | S ∉ S}</code> (tập hợp mọi tập hợp không tự chứa chính mình). Hỏi: <code>R ∈ R</code> Đúng hay Sai? Nếu <code>R ∈ R</code> thì theo định nghĩa phải có <code>R ∉ R</code>; nếu <code>R ∉ R</code> thì theo định nghĩa lại phải có <code>R ∈ R</code> — mâu thuẫn nổ tung! Nghịch lý này buộc toán học thay "lý thuyết tập hợp ngây thơ" bằng hệ tiên đề ZFC, bắt buộc cách nêu tính chất luôn phải lọc từ một tập có sẵn <code>{x ∈ D | P(x)}</code>. (2) <strong>Định lý Cantor (Cantor's Theorem):</strong> Với MỌI tập <code>A</code> — kể cả tập vô hạn! — tập luỹ thừa <code>P(A)</code> luôn lớn hơn hẳn <code>A</code> (không tồn tại song ánh giữa <code>A</code> và <code>P(A)</code>). Suy ra <code>|ℕ| &lt; |P(ℕ)| &lt; |P(P(ℕ))| &lt; …</code> — có cả một chiếc thang vô tận gồm những cỡ vô hạn ngày càng lớn hơn!</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Trong JavaScript hoặc Python, khi nào bạn chọn <code>Set</code> thay vì <code>Array</code>/<code>list</code>, và đánh đổi là gì?"</strong><br>
  <em>Trả lời ngắn:</em> Chọn <code>Set</code> khi không cần thứ tự hay phần tử trùng lặp và cần kiểm tra tồn tại (<code>x in s</code>) hoặc khử trùng nhanh: tập hợp dựa trên bảng băm tra cứu trung bình <code>O(1)</code> so với duyệt tuyến tính <code>O(n)</code> của mảng. Đánh đổi là tốn thêm bộ nhớ cho bảng băm và (trong Python) phần tử phải bất biến/băm được (như <code>tuple</code> hay <code>frozenset</code>).</li>
  <li><strong>"Vì sao một câu SQL <code>CROSS JOIN</code> vô tình có thể làm sập database production, và nó liên quan gì tới toán rời rạc?"</strong><br>
  <em>Trả lời ngắn:</em> <code>CROSS JOIN</code> tính đúng tích Descartes <code>A × B</code> có lực lượng <code>|A| · |B|</code>. Chỉ cần hai bảng cỡ vừa 50,000 dòng ghép nhầm sẽ sinh <code>2.5 × 10<sup>9</sup></code> dòng — làm nghẽn CPU, đĩa tạm và tràn RAM. Luôn kiểm điều kiện <code>ON</code> của <code>JOIN</code> và đọc kế hoạch <code>EXPLAIN</code> để chặn tích Descartes ngoài ý muốn.</li>
  <li><strong>"Bài toán yêu cầu sinh toàn bộ tập con (tập luỹ thừa) của danh sách <code>n</code> cờ tính năng. Độ phức tạp thời gian là bao nhiêu và chạy thực tế được tới cỡ <code>n</code> nào?"</strong><br>
  <em>Trả lời ngắn:</em> Vì <code>|P(A)| = 2<sup>n</sup></code> và sao chép mỗi tập con tốn tối đa <code>O(n)</code>, việc liệt kê toàn bộ tập luỹ thừa tốn <code>O(n · 2<sup>n</sup>)</code>. Nó chạy mượt tới khoảng <code>n ≈ 20</code> (<code>2<sup>20</sup> ≈ 10<sup>6</sup></code> tập con) nhưng hoàn toàn bất khả thi ở <code>n = 40</code> (<code>2<sup>40</sup> &gt; 10<sup>12</sup></code>). Nếu chỉ cần <em>lưu trữ và thao tác</em> một tập con của <code>n ≤ 64</code> cờ, hãy mã hoá thành một số nguyên bitmask 64-bit!</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Tính tay trên giấy trước (4 phút):</strong> Cho <code>A = {0, 1, 1, {2}, ∅}</code>. Tìm <code>|A|</code> và <code>|P(A)|</code>, sau đó xác định Đúng/Sai cho 4 phát biểu: (i) <code>∅ ∈ A</code>, (ii) <code>∅ ⊆ A</code>, (iii) <code>2 ∈ A</code>, (iv) <code>{2} ∈ A</code>.</li>
    <li><strong>Tính tay trên giấy trước (4 phút):</strong> Liệt kê đầy đủ mọi tập con trong <code>P({x, y, z})</code> chia theo cỡ (0, 1, 2, 3), đếm số tập con thực sự, và tính <code>|P(P(∅))|</code>.</li>
    <li><strong>Tính tay trên giấy trước (5 phút):</strong> Cho <code>X = {1, 2, 3}</code> và <code>Y = {a, b}</code>. Tính <code>|X × Y|</code> và kiểm <code>X × Y</code> có bằng <code>Y × X</code> không. Sau đó giải: nếu <code>|B| = |A| + 4</code> và <code>|A × B| = 60</code>, tìm <code>|A|</code>.</li>
    <li><strong>Tính tay rồi chạy Python kiểm lại (5 phút):</strong> Cho <code>U = {0, 1, 2, 3, 4, 5, 6, 7}</code>. Mã hoá <code>{1, 3, 4, 7}</code> thành chuỗi 8 bit và giải mã <code>10110010</code> ra tập con. Rồi viết một script Python ngắn dùng <code>frozenset</code>, <code>itertools.combinations</code> và <code>itertools.product</code> kiểm lại toàn bộ Bước 1–4!</li>
  </ol>
  <p><strong>Đạt khi:</strong> Bài làm tay và output Python khớp từng con số: Bước 1 ra <strong><code>|A| = 4</code>, <code>|P(A)| = 16</code>, kiểm tra = <code>(True, True, False, True)</code></strong>; Bước 2 ra <strong><code>|P({x, y, z})| = 8</code>, <code>7</code> tập con thực sự, <code>|P(P(∅))| = 2</code></strong>; Bước 3 ra <strong><code>|X × Y| = 6</code>, <code>X × Y == Y × X</code> là <code>False</code>, <code>|A| = 6</code></strong>; Bước 4 mã hoá <code>{1, 3, 4, 7}</code> ra <strong><code>01011001</code></strong> và giải mã <code>10110010</code> ra <strong><code>{0, 2, 3, 6}</code></strong>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Set — Roster / Set-builder (Tập hợp — Liệt kê / Nêu tính chất)</span><span class="v">Bộ sưu tập không thứ tự gồm các phần tử phân biệt, viết bằng liệt kê {a, b} hoặc vị từ {x ∈ D | P(x)}.</span></div>
  <div class="kv"><span class="k">Empty set ∅ vs. {∅} (Tập rỗng vs. Tập chứa tập rỗng)</span><span class="v">∅ có 0 phần tử (hộp trống), còn {∅} có 1 phần tử (hộp đựng cái hộp trống): ∅ ≠ {∅}.</span></div>
  <div class="kv"><span class="k">Subset ⊆ &amp; Proper subset ⊂ (Tập con &amp; Tập con thực sự)</span><span class="v">A ⊆ B nghĩa là ∀x (x ∈ A → x ∈ B); A ⊂ B thêm điều kiện A ≠ B. Luôn có ∅ ⊆ S và S ⊆ S.</span></div>
  <div class="kv"><span class="k">Cardinality |A| (Lực lượng / Bản số)</span><span class="v">Số phần tử phân biệt trong tập hữu hạn A (luôn gộp bỏ phần tử trùng trước khi đếm!).</span></div>
  <div class="kv"><span class="k">Power set P(A) (Tập luỹ thừa)</span><span class="v">Tập hợp mọi tập con của A; khi |A| = n thì |P(A)| = 2<sup>n</sup> và số tập con thực sự là 2<sup>n</sup> − 1.</span></div>
  <div class="kv"><span class="k">Ordered n-tuple (n-bộ có thứ tự)</span><span class="v">Bộ (a<sub>1</sub>, …, a<sub>n</sub>) phân biệt cả thứ tự lẫn số lần lặp: (1, 2) ≠ (2, 1).</span></div>
  <div class="kv"><span class="k">Cartesian product A × B (Tích Descartes)</span><span class="v">Tập mọi cặp có thứ tự (a, b) với a ∈ A, b ∈ B; |A × B| = |A| · |B|, nói chung A × B ≠ B × A, và A × B = ∅ ⟺ (A = ∅) ∨ (B = ∅).</span></div>
  <div class="kv"><span class="k">Bit string representation (Biểu diễn chuỗi bit)</span><span class="v">Mã hoá tập con A ⊆ U (với U có thứ tự gồm n phần tử) thành n bit: bit i bằng 1 nếu a<sub>i</sub> ∈ A và 0 nếu ngược lại.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Tập hợp bỏ qua thứ tự và trùng lặp:</strong> Luôn khử trùng trước khi đếm <code>|A|</code>, ghi nhớ quy ước Rosen <strong><code>ℕ = {0, 1, 2, …}</code></strong> (có số <code>0</code>!), và tuyệt đối không nhầm <strong><code>∅</code></strong> (cỡ 0) với <strong><code>{∅}</code></strong> (cỡ 1).</li>
  <li><strong>Phân biệt <code>∈</code> với <code>⊆</code> bằng quy tắc máy móc:</strong> <code>X ∈ S</code> kiểm <code>X</code> có đứng y nguyên ở tầng ngoài cùng của <code>S</code> hay không; <code>X ⊆ S</code> bóc đúng một lớp ngoặc ngoài của <code>X</code> rồi kiểm từng món bên trong thuộc <code>S</code>. Theo Định lý 1, <strong><code>∅ ⊆ S</code></strong> và <strong><code>S ⊆ S</code></strong> LUÔN Đúng.</li>
  <li><strong>Tập luỹ thừa nhân đôi sau mỗi phần tử:</strong> <code>|P(A)| = 2<sup>|A|</sup></code> (hình dung <code>n</code> công tắc BẬT/TẮT độc lập) và số tập con thực sự = <code>2<sup>|A|</sup> − 1</code>. Với tập luỹ thừa lồng như <code>P(P(P({a})))</code>, luôn bóc từ trong ra ngoài (<code>1 → 2 → 4 → 16</code>).</li>
  <li><strong>Tích Descartes nhân kích thước và phân biệt thứ tự:</strong> <code>|A × B| = |A| · |B|</code>, nói chung <code>A × B ≠ B × A</code>, <code>A × B = ∅ ⟺ (A = ∅) ∨ (B = ∅)</code>, và không nhầm <code>|P(A) × P(B)| = 2<sup>|A|+|B|</sup></code> với <code>|P(A × B)| = 2<sup>|A|·|B|</sup></code>.</li>
  <li><strong>Chuỗi bit biến tập con thành số nguyên chạy siêu nhanh:</strong> Với tập vũ trụ <code>U</code> đã sắp thứ tự, viết <code>U</code> ra hàng trên rồi gióng <code>1</code>/<code>0</code> ngay dưới (coi chừng <code>U</code> bắt đầu từ <code>0</code>!) — tự kiểm độ dài = <code>|U|</code> và số bit <code>1</code> = <code>|A|</code>.</li>
  <li><strong>Trong Python:</strong> Dùng <code>set()</code> (cấm dùng <code>{}</code>!) cho <code>∅</code>, dùng <code>frozenset</code> cho tập lồng và tập luỹ thừa, <code>itertools.combinations</code> để sinh <code>P(A)</code>, và <code>itertools.product</code> để tính <code>A × B</code>.</li>
</ul>

<a class="link-card" href="https://docs.python.org/3/library/itertools.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Python 3 — itertools (product &amp; combinations)</span><span class="lc-sub">Bộ sinh thư viện chuẩn cho tích Descartes A × B và liệt kê mọi tập con trong tập luỹ thừa P(A).</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/functions.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Python 3 — Hàm tích hợp set() &amp; frozenset()</span><span class="lc-sub">Tham khảo kiểu tập hợp mutable set, kiểu bất biến hashable frozenset cho tập lồng và hàm len() đo lực lượng.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Bài giảng và bài tập miễn phí của MIT về tập hợp, tập luỹ thừa, tích Descartes và chứng minh lực lượng.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAD101 — Luyện đề PT1 &amp; FE thật</span><span class="lc-sub">Làm đề tiếng Anh bấm giờ với các câu lực lượng, tập luỹ thừa lồng, tích Descartes và chuỗi bit biểu diễn tập con.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-4-phep-toan-tap-hop">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo: 2.4 — Phép toán tập hợp, đẳng thức tập hợp &amp; bao hàm – loại trừ</span><span class="lc-sub">Nắm trọn ∪, ∩, −, phần bù, hiệu đối xứng ⊕, sơ đồ Venn, phép toán bit trên chuỗi bit và truy vấn SQL tập hợp!</span></span>
</a>
</div>
`,
    },
    {
      title: "2.4 — Set operations, set identities and the inclusion–exclusion count|||2.4 — Phép toán tập hợp, đẳng thức tập hợp và đếm bao hàm – loại trừ",
      slug: "mad101-d2-4-phep-toan-tap-hop",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Phép toán tập hợp theo Rosen 2.2: ∪ ∩ − phần bù, hiệu đối xứng ⊕, sơ đồ Venn, bảng đẳng thức, 3 cách chứng minh, bao hàm – loại trừ 2–3 tập, phép bit và SQL.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAD101 · Chapter 2 · Lesson 2.4 · Rosen 2.2 · FLM 2.2 (Sessions 9–14)</span>
<h2>Set operations, set identities and the inclusion–exclusion count</h2>
<p class="lead">In <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-3-tap-hop-di-sau">Lesson 2.3</a> you learned how to build sets, count subsets with <code>P(A)</code>, form Cartesian products, and encode subsets as bit strings. Now it is time to <strong>combine, subtract, invert, simplify, and count overlapping sets</strong> — the exact operations behind SQL <code>UNION</code>/<code>INTERSECT</code>/<code>EXCEPT</code>, CPU bitwise permission masks, and every survey or divisibility counting question on MAD101 Progress Test 1 and the Final Exam. While the short overview video in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-2-1-tap-hop">Lesson 2.1</a> sketches the basic symbols, this lesson goes from zero to exam mastery on <strong>Kenneth Rosen Section 2.2</strong> (<em>Set Operations</em>, including inclusion–exclusion and computer representation of set operations — <strong>FLM Section 2.2, Sessions 9–14, CLO2</strong>). Functions come next in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-5-ham">Lesson 2.5</a>, and deeper counting rules appear in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">Lesson 6.2</a>.</p>

<h3>1. The five core set operations, disjoint sets and Venn diagrams</h3>
<p>Every set operation takes one or two sets drawn from a fixed <strong>universal set <code>U</code></strong> and produces a brand-new set. Notice right away that every single operation is defined using the logical connectives (<code>∨, ∧, ¬, ⊕</code>) from <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-3-menh-de-bang-chan-tri">Lesson 1.3</a>:</p>

<div class="formula"><span class="lbl">The Five Core Set Operations (Rosen 2.2)</span><strong>Union:</strong> &nbsp; A ∪ B = { x | x ∈ A ∨ x ∈ B }<br><strong>Intersection:</strong> &nbsp; A ∩ B = { x | x ∈ A ∧ x ∈ B }<br><strong>Difference:</strong> &nbsp; A − B = { x | x ∈ A ∧ x ∉ B } = A ∩ Bᶜ<br><strong>Complement:</strong> &nbsp; Aᶜ = U − A = { x ∈ U | x ∉ A }<br><strong>Symmetric difference:</strong> &nbsp; A ⊕ B = (A − B) ∪ (B − A) = (A ∪ B) − (A ∩ B)</div>

<p>Let us unpack every symbol, how to read it aloud, and its exact applicability conditions:</p>
<ul>
  <li><strong><code>A ∪ B</code></strong> (read aloud: <em>"A union B"</em>; the cup <code>∪</code> looks like a bowl holding EVERYTHING from both sets): keeps every element in <code>A</code>, in <code>B</code>, or in BOTH. Duplicates collapse automatically.</li>
  <li><strong><code>A ∩ B</code></strong> (read aloud: <em>"A intersect B"</em>; the cap <code>∩</code> traps ONLY the overlap): keeps elements that belong to BOTH <code>A</code> AND <code>B</code> simultaneously.</li>
  <li><strong><code>A − B</code></strong> (read aloud: <em>"A minus B"</em> or <em>"the difference of A and B"</em>; some textbooks write <code>A &#92; B</code>, while <strong>Rosen and FPTU MAD101 exams write <code>A − B</code></strong>): starts with <code>A</code> and deletes anything that also lives in <code>B</code>. <strong>Order matters!</strong> In general, <code>A − B ≠ B − A</code> (just like <code>5 − 2 ≠ 2 − 5</code>!).</li>
  <li><strong><code>Aᶜ</code></strong> (read aloud: <em>"A complement"</em> or <em>"the complement of A"</em>): everything inside the universal set <code>U</code> that is NOT in <code>A</code>. <strong>Notation note:</strong> Rosen and FPTU exam sheets frequently write an overline (<code>Ā</code>, <code>Ȳ</code>), while other books write <code>A'</code>. In plain web HTML without LaTeX, we consistently write <strong><code>Aᶜ</code></strong> and <strong><code>(A ∪ B)ᶜ</code></strong> throughout this lesson — all three notations mean the exact same complement! <strong>Condition of applicability:</strong> you MUST know the universal set <code>U</code> before taking a complement; without <code>U</code>, "everything not in <code>A</code>" is undefined!</li>
  <li><strong><code>A ⊕ B</code></strong> (read aloud: <em>"A symmetric difference B"</em> or <em>"A exclusive-or B"</em>): elements that belong to <code>A</code> OR <code>B</code>, <strong>but NOT both</strong>! It is the exact set twin of logical XOR (<code>⊕</code>). Unlike <code>A − B</code>, symmetric difference IS symmetric (commutative): <code>A ⊕ B = B ⊕ A</code>, <code>A ⊕ A = ∅</code>, and <code>A ⊕ ∅ = A</code>.</li>
</ul>

<p><strong>Everyday FPTU analogy — two club sign-up sheets:</strong> Suppose <code>U</code> is your entire SE class at FPTU Hoa Lac, <code>A</code> is the set of students in the Node.js Club, and <code>B</code> is the set of students in the Java Club:</p>
<ul>
  <li><strong><code>A ∪ B</code></strong>: everyone who joins <em>at least one</em> of the two clubs (great for booking a joint workshop room).</li>
  <li><strong><code>A ∩ B</code></strong>: the full-stack students who attend <em>both</em> clubs.</li>
  <li><strong><code>A − B</code></strong>: students in Node.js who do <em>not</em> attend Java.</li>
  <li><strong><code>Aᶜ</code></strong>: everyone in your class who is <em>not</em> in the Node.js Club.</li>
  <li><strong><code>A ⊕ B</code></strong>: students who picked <em>exactly one</em> club (either Node.js-only or Java-only — excluding the dual members!).</li>
</ul>

<p><strong>Three special relationships that appear directly on FPTU exams:</strong></p>
<ol>
  <li><strong>Disjoint sets:</strong> Two sets <code>A</code> and <code>B</code> are called <strong>disjoint</strong> if and only if <strong><code>A ∩ B = ∅</code></strong> (they share zero elements). <em>Crucial "what if…?" check:</em> Does "disjoint from <code>P</code>" mean "equal to the complement <code>Pᶜ</code>"? <strong>NO!</strong> Every subset of <code>Pᶜ</code> is disjoint from <code>P</code>! Specifically, <code>Q</code> is disjoint from <code>P</code> AND NOT the complement of <code>P</code> whenever <code>Q ⊂ Pᶜ</code> (a <em>proper</em> subset of <code>Pᶜ</code>, meaning <code>Q ∩ P = ∅</code> AND <code>Q ∪ P ≠ U</code>).</li>
  <li><strong>Nested subsets:</strong> If <code>C ⊆ B</code> and <code>B ⊆ A</code> (think Russian nesting dolls: <code>C</code> inside <code>B</code> inside <code>A</code>!), then the biggest doll swallows everything in a union, and the smallest doll survives an intersection:
    <strong><code>A ∪ B ∪ C = A</code></strong> (so <code>|A ∪ B ∪ C| = |A|</code>) and <strong><code>A ∩ B ∩ C = C</code></strong> (so <code>|A ∩ B ∩ C| = |C|</code>)!</li>
  <li><strong>Generalized unions and intersections (Rosen 2.2):</strong> When combining <code>n</code> sets <code>A<sub>1</sub>, A<sub>2</sub>, …, A<sub>n</sub></code>, we write <strong><code>⋃<sub>i=1..n</sub> A<sub>i</sub> = A<sub>1</sub> ∪ A<sub>2</sub> ∪ … ∪ A<sub>n</sub></code></strong> (elements in <em>at least one</em> <code>A<sub>i</sub></code> — mirrors <code>∃i</code>!) and <strong><code>⋂<sub>i=1..n</sub> A<sub>i</sub> = A<sub>1</sub> ∩ A<sub>2</sub> ∩ … ∩ A<sub>n</sub></code></strong> (elements in <em>every</em> <code>A<sub>i</sub></code> — mirrors <code>∀i</code>!).</li>
</ol>

<p><strong>Reading Venn diagrams like a computer scientist (atomic disjoint regions):</strong> A <strong>Venn diagram</strong> draws <code>U</code> as a rectangle and each set as a circle inside it. What makes Venn diagrams genuinely useful for problem-solving is seeing that the circles carve <code>U</code> into <strong>mutually disjoint atomic regions</strong> (every element of <code>U</code> lands in EXACTLY ONE region):</p>
<table>
  <thead>
    <tr><th>2-set Venn diagram (4 atomic regions)</th><th>Membership <code>(A, B)</code></th><th>Exact set formula</th><th>Included in which operations?</th></tr>
  </thead>
  <tbody>
    <tr><td>Region 1 — Outside both circles</td><td><code>(0, 0)</code></td><td><code>(A ∪ B)ᶜ = Aᶜ ∩ Bᶜ</code></td><td><code>Aᶜ, Bᶜ</code> ("neither A nor B")</td></tr>
    <tr><td>Region 2 — Left crescent (A only)</td><td><code>(1, 0)</code></td><td><code>A − B = A ∩ Bᶜ</code></td><td><code>A, A ∪ B, A − B, A ⊕ B</code></td></tr>
    <tr><td>Region 3 — Center lens (overlap)</td><td><code>(1, 1)</code></td><td><code>A ∩ B</code></td><td><code>A, B, A ∪ B, A ∩ B</code></td></tr>
    <tr><td>Region 4 — Right crescent (B only)</td><td><code>(0, 1)</code></td><td><code>B − A = B ∩ Aᶜ</code></td><td><code>B, A ∪ B, B − A, A ⊕ B</code></td></tr>
  </tbody>
</table>
<p>With <code>3</code> sets <code>A, B, C</code>, the three circles partition <code>U</code> into <strong><code>2<sup>3</sup> = 8</code> atomic disjoint regions</strong>: 1 center triple-overlap (<code>A ∩ B ∩ C</code>), 3 pairwise-only lenses, 3 single-set-only regions, and 1 outside region (<code>(A ∪ B ∪ C)ᶜ</code>). Notice the magic: <strong>those 4 (or 8) Venn regions correspond 1-to-1 with the 4 (or 8) rows of a membership table!</strong> Venn diagrams are unbeatable for intuition and for spotting counterexamples to false identities — though for formal proofs with arbitrary sets, Rosen uses the 3 formal proof methods in Section 3 below.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Confusing "disjoint from P" with "the complement of P" (<code>Pᶜ</code>).</strong> On MAD101 Final Exams, a classic question gives <code>U = {1, …, 10}</code> and a set <code>P</code>, then asks: <em>"Find a set Q that is NOT the complement of P, yet Q and P are disjoint."</em> Students who rush immediately pick Option A = <code>Pᶜ</code> because they only read the word "disjoint"! Always check BOTH conditions: (1) <code>Q ∩ P = ∅</code> (zero shared elements) AND (2) <code>Q ≠ Pᶜ</code> (at least one element of <code>U</code> is left out of <code>P ∪ Q</code>, even <code>Q = ∅</code> satisfies both unless extra rules apply).</p></div>

<h3>2. Set identities — the exact twin of Chapter 1 logical equivalences</h3>
<p>Here is the best news in Chapter 2: <strong>you do NOT have to memorize a brand-new table of laws!</strong> Because every set operation is defined by a logical connective (<code>∪ ↔ ∨</code>, <code>∩ ↔ ∧</code>, <code>ᶜ ↔ ¬</code>, <code>∅ ↔ F</code>, <code>U ↔ T</code>), every single law in <strong>Rosen Section 2.2 Table 1</strong> is the 1-to-1 mirror image of a logical equivalence you already mastered in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-4-tuong-duong-logic">Lesson 1.4</a>:</p>

<table>
  <thead>
    <tr><th>Identity name (Rosen 2.2 Table 1)</th><th>Set identity</th><th>Chapter 1 logical twin (Lesson 1.4)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Identity laws</strong></td><td><code>A ∩ U = A</code> &nbsp;·&nbsp; <code>A ∪ ∅ = A</code></td><td><code>p ∧ T ≡ p</code> &nbsp;·&nbsp; <code>p ∨ F ≡ p</code></td></tr>
    <tr><td><strong>Domination laws</strong></td><td><code>A ∪ U = U</code> &nbsp;·&nbsp; <code>A ∩ ∅ = ∅</code></td><td><code>p ∨ T ≡ T</code> &nbsp;·&nbsp; <code>p ∧ F ≡ F</code></td></tr>
    <tr><td><strong>Idempotent laws</strong></td><td><code>A ∪ A = A</code> &nbsp;·&nbsp; <code>A ∩ A = A</code></td><td><code>p ∨ p ≡ p</code> &nbsp;·&nbsp; <code>p ∧ p ≡ p</code></td></tr>
    <tr><td><strong>Complementation law</strong></td><td><code>(Aᶜ)ᶜ = A</code></td><td><code>¬(¬p) ≡ p</code></td></tr>
    <tr><td><strong>Commutative laws</strong></td><td><code>A ∪ B = B ∪ A</code> &nbsp;·&nbsp; <code>A ∩ B = B ∩ A</code></td><td><code>p ∨ q ≡ q ∨ p</code> &nbsp;·&nbsp; <code>p ∧ q ≡ q ∧ p</code></td></tr>
    <tr><td><strong>Associative laws</strong></td><td><code>A ∪ (B ∪ C) = (A ∪ B) ∪ C</code><br><code>A ∩ (B ∩ C) = (A ∩ B) ∩ C</code></td><td><code>p ∨ (q ∨ r) ≡ (p ∨ q) ∨ r</code><br><code>p ∧ (q ∧ r) ≡ (p ∧ q) ∧ r</code></td></tr>
    <tr><td><strong>Distributive laws</strong></td><td><code>A ∪ (B ∩ C) = (A ∪ B) ∩ (A ∪ C)</code><br><code>A ∩ (B ∪ C) = (A ∩ B) ∪ (A ∩ C)</code></td><td><code>p ∨ (q ∧ r) ≡ (p ∨ q) ∧ (p ∨ r)</code><br><code>p ∧ (q ∨ r) ≡ (p ∧ q) ∨ (p ∧ r)</code></td></tr>
    <tr><td><strong>De Morgan's laws</strong></td><td><code>(A ∩ B)ᶜ = Aᶜ ∪ Bᶜ</code><br><code>(A ∪ B)ᶜ = Aᶜ ∩ Bᶜ</code></td><td><code>¬(p ∧ q) ≡ ¬p ∨ ¬q</code><br><code>¬(p ∨ q) ≡ ¬p ∧ ¬q</code></td></tr>
    <tr><td><strong>Absorption laws</strong></td><td><code>A ∪ (A ∩ B) = A</code><br><code>A ∩ (A ∪ B) = A</code></td><td><code>p ∨ (p ∧ q) ≡ p</code><br><code>p ∧ (p ∨ q) ≡ p</code></td></tr>
    <tr><td><strong>Complement laws</strong></td><td><code>A ∪ Aᶜ = U</code> &nbsp;·&nbsp; <code>A ∩ Aᶜ = ∅</code></td><td><code>p ∨ ¬p ≡ T</code> &nbsp;·&nbsp; <code>p ∧ ¬p ≡ F</code></td></tr>
    <tr><td><strong>Difference identity</strong></td><td><code>A − B = A ∩ Bᶜ</code></td><td><code>p ∧ ¬q</code></td></tr>
  </tbody>
</table>

<p><strong>Why De Morgan's laws make total sense visually:</strong> Look at <code>(A ∪ B)ᶜ = Aᶜ ∩ Bᶜ</code>. Being <em>outside</em> the union of two clubs (not in Node.js AND not in Java) means you are outside Node.js (<code>Aᶜ</code>) <strong>AND</strong> outside Java (<code>Bᶜ</code>) — flipping <code>∪</code> into <code>∩</code>! Likewise, <code>(A ∩ B)ᶜ = Aᶜ ∪ Bᶜ</code>: failing to be in <em>both</em> clubs means you are missing from Node.js (<code>Aᶜ</code>) <strong>OR</strong> missing from Java (<code>Bᶜ</code>) — flipping <code>∩</code> into <code>∪</code>! And notice the <strong>Difference identity <code>A − B = A ∩ Bᶜ</code></strong>: whenever you simplify an expression containing minus signs (<code>−</code>), your VERY FIRST move is to rewrite every <code>X − Y</code> as <code>X ∩ Yᶜ</code> so you can unleash De Morgan, Associative, and Distributive laws freely!</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Moving parentheses across MIXED operators: <code>(X ∩ Y) ∪ Z ≠ X ∩ (Y ∪ Z)</code>!</strong> This exact false statement appears on real MAD101 Final Exams! The Associative Law ONLY works when BOTH operators are the SAME (two <code>∩</code>s or two <code>∪</code>s). The moment you mix <code>∩</code> and <code>∪</code>, you MUST use the <strong>Distributive Law</strong> instead: <code>(X ∩ Y) ∪ Z = (X ∪ Z) ∩ (Y ∪ Z)</code>. Quick sanity check: take <code>X = {1}, Y = {1}, Z = {2}</code>. Then <code>(X ∩ Y) ∪ Z = {1, 2}</code>, whereas <code>X ∩ (Y ∪ Z) = {1}</code> — clearly NOT equal!</p></div>

<h3>3. Proving set identities — three methods (and when to pick each)</h3>
<p>Rosen Section 2.2 teaches <strong>three distinct ways</strong> to prove a set identity <code>LHS = RHS</code>. Every student should be fluent in all three because multiple-choice exams favor Method 1 (speed), algebraic simplification questions favor Method 2, and written assignments favor Method 3:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Method 1</span><span class="lz-t">Membership table</span><span class="lz-d">Build a <code>0</code>/<code>1</code> table (<code>1</code> = belongs, <code>0</code> = does not belong) with <code>2<sup>k</sup></code> rows for <code>k</code> sets. If the <code>LHS</code> and <code>RHS</code> columns match on EVERY row, the identity is proved! Zero guesswork.</span></div>
  <div class="lz-step"><span class="lz-k">Method 2</span><span class="lz-t">Set-identity algebra</span><span class="lz-d">Start from one side (usually the messier side), rewrite any <code>−</code> as <code>∩ (·)ᶜ</code>, and apply one named law from Table 1 per line until you reach the other side.</span></div>
  <div class="lz-step"><span class="lz-k">Method 3</span><span class="lz-t">Double inclusion (<code>⊆</code>)</span><span class="lz-d">Use <code>LHS = RHS ⟺ (LHS ⊆ RHS) ∧ (RHS ⊆ LHS)</code>: assume an arbitrary <code>x ∈ LHS</code>, unpack definitions step by step to conclude <code>x ∈ RHS</code>; then repeat in reverse (or chain <code>⟺</code> equivalences via set-builder notation).</span></div>
</div>

<p><strong>Method 3 in action — proving De Morgan's Law <code>(A ∩ B)ᶜ = Aᶜ ∪ Bᶜ</code> by double inclusion (Rosen 2.2):</strong></p>
<ul>
  <li><strong>Direction 1 — Prove <code>(A ∩ B)ᶜ ⊆ Aᶜ ∪ Bᶜ</code>:</strong> Let <code>x</code> be an arbitrary element with <code>x ∈ (A ∩ B)ᶜ</code>. By definition of complement, <code>x ∉ A ∩ B</code>, which means <code>¬(x ∈ A ∧ x ∈ B)</code>. By logical De Morgan (Lesson 1.4), <code>¬(x ∈ A) ∨ ¬(x ∈ B)</code>, i.e., <code>x ∉ A ∨ x ∉ B</code>. By definition of complement, <code>x ∈ Aᶜ ∨ x ∈ Bᶜ</code>. By definition of union, <code>x ∈ Aᶜ ∪ Bᶜ</code>. Thus <code>(A ∩ B)ᶜ ⊆ Aᶜ ∪ Bᶜ</code>.</li>
  <li><strong>Direction 2 — Prove <code>Aᶜ ∪ Bᶜ ⊆ (A ∩ B)ᶜ</code>:</strong> Let <code>x ∈ Aᶜ ∪ Bᶜ</code>. By definition of union, <code>x ∈ Aᶜ ∨ x ∈ Bᶜ</code>, so <code>x ∉ A ∨ x ∉ B</code>, i.e., <code>¬(x ∈ A) ∨ ¬(x ∈ B)</code>. By logical De Morgan, <code>¬(x ∈ A ∧ x ∈ B)</code>, so <code>x ∉ A ∩ B</code>, hence <code>x ∈ (A ∩ B)ᶜ</code>. Thus <code>Aᶜ ∪ Bᶜ ⊆ (A ∩ B)ᶜ</code>.</li>
  <li><strong>Conclusion:</strong> Because both <code>⊆</code> directions hold, <strong><code>(A ∩ B)ᶜ = Aᶜ ∪ Bᶜ</code></strong>! (Notice every step above is reversible <code>⟺</code>, so you can also write it as a single set-builder chain: <code>(A ∩ B)ᶜ = {x | ¬(x ∈ A ∧ x ∈ B)} = {x | x ∉ A ∨ x ∉ B} = {x | x ∈ Aᶜ ∨ x ∈ Bᶜ} = Aᶜ ∪ Bᶜ</code>.)</li>
</ul>

<p><strong>How to read a membership table (Method 1):</strong> Under each set operation, combine the <code>0</code>/<code>1</code> bits row by row using the exact same rules as truth tables: <code>∪</code> is OR (<code>1</code> if at least one is <code>1</code>), <code>∩</code> is AND (<code>1</code> only if both are <code>1</code>), <code>ᶜ</code> flips <code>0 ↔ 1</code>, <code>−</code> gives <code>1</code> only for <code>(1, 0)</code>, and <code>⊕</code> is XOR (<code>1</code> when different). We run full 8-row tables by hand and in Python in Worked Example 2 below!</p>

<h3>4. The Principle of Inclusion–Exclusion (2 sets and 3 sets)</h3>
<p>Suppose you know the sizes <code>|A|</code> and <code>|B|</code> of two finite sets, and you want the size of their union <code>|A ∪ B|</code>. If you simply add <code>|A| + |B|</code>, every element sitting in the overlap <code>A ∩ B</code> gets counted <strong>TWICE</strong> — once inside <code>A</code> and once inside <code>B</code>! To fix the double-count, subtract <code>|A ∩ B|</code> once. That is the <strong>Principle of Inclusion–Exclusion</strong> (called the <em>Subtraction Rule</em> in counting, Rosen 2.2 &amp; 6.1):</p>

<div class="formula"><span class="lbl">Inclusion–Exclusion Principle — 2 Sets &amp; 3 Sets (Rosen 2.2)</span><strong>2 finite sets:</strong> &nbsp; |A ∪ B| = |A| + |B| − |A ∩ B|<br><strong>Symmetric difference size:</strong> &nbsp; |A ⊕ B| = |A| + |B| − 2|A ∩ B|<br><strong>Complement size (inside finite U):</strong> &nbsp; |(A ∪ B)ᶜ| = |U| − |A ∪ B|<br><strong>3 finite sets:</strong> &nbsp; |A ∪ B ∪ C| = |A| + |B| + |C| − |A ∩ B| − |A ∩ C| − |B ∩ C| + |A ∩ B ∩ C|</div>

<p>Let us check the <strong>intuition behind the 3-set alternating signs (<code>+ − +</code>)</strong> — this is why you will never forget the final <code>+ |A ∩ B ∩ C|</code> again:</p>
<ul>
  <li><strong>Element in ONLY 1 set (say, <code>A</code> only):</strong> counted <code>+1</code> in <code>|A|</code>, <code>0</code> in pairs, <code>0</code> in triple → total = <strong><code>1</code></strong> (exact!).</li>
  <li><strong>Element in EXACTLY 2 sets (say, <code>A</code> and <code>B</code> only):</strong> counted <code>+1 + 1 = 2</code> in singles, <code>−1</code> in <code>|A ∩ B|</code>, <code>0</code> in triple → <code>2 − 1 =</code> <strong><code>1</code></strong> (exact!).</li>
  <li><strong>Element in ALL 3 sets (<code>A ∩ B ∩ C</code>):</strong> counted <code>+1 + 1 + 1 = 3</code> in singles (<code>|A| + |B| + |C|</code>), then subtracted THREE times in the pairwise overlaps (<code>−|A ∩ B| − |A ∩ C| − |B ∩ C|</code>) → <code>3 − 3 = 0</code>! We accidentally erased the center completely! So we MUST <strong>add <code>+|A ∩ B ∩ C|</code> back once</strong> → <code>0 + 1 =</code> <strong><code>1</code></strong> (exact!).</li>
  <li><strong>Condition of applicability:</strong> All sets <code>A, B, C</code> (and <code>U</code> when computing complements) must be <strong>finite</strong>.</li>
</ul>

<p><strong>"What if…?" checks that lock the formula into intuition:</strong></p>
<ul>
  <li><em>What if <code>A</code> and <code>B</code> are disjoint (<code>A ∩ B = ∅</code>)?</em> Then <code>|A ∩ B| = 0</code>, and the formula collapses to the Sum Rule <code>|A ∪ B| = |A| + |B|</code>.</li>
  <li><em>What if <code>B ⊆ A</code>?</em> Then <code>A ∩ B = B</code>, so <code>|A ∪ B| = |A| + |B| − |B| = |A|</code> — matching the nested-subset rule!</li>
  <li><em>What if a divisibility problem asks "divisible by <code>a</code> OR <code>b</code> from <code>1</code> to <code>N</code>"?</em> Remember: the number of positive integers in <code>{1, …, N}</code> divisible by <code>d</code> is <strong><code>⌊N / d⌋</code></strong> (integer floor division). And an integer is divisible by BOTH <code>a</code> AND <code>b</code> if and only if it is divisible by their <strong>least common multiple <code>lcm(a, b)</code></strong> — NOT always <code>a · b</code>!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Using <code>a · b</code> instead of <code>lcm(a, b)</code> in divisibility overlap, or forgetting the final <code>+ |A ∩ B ∩ C|</code>!</strong> Two massive point-losers on MAD101 exams: (1) For "divisible by 5 or 7", <code>gcd(5, 7) = 1</code> so <code>lcm(5, 7) = 35 = 5 × 7</code> happens to work — which lulls students into multiplying <code>6 × 10 = 60</code> for "divisible by 6 or 10"! The real overlap is multiples of <strong><code>lcm(6, 10) = 30</code></strong> (like <code>30, 90, 150</code>), which is TWICE as big! (2) On 3-set problems, rushing students subtract the pairwise overlaps and forget to ADD back <code>|A ∩ B ∩ C|</code> (or worse, subtract it!). Always check the alternating sign pattern: <strong><code>+ singles − pairs + triple</code></strong>.</p></div>

<p><strong>Exam roadmap note:</strong> Counting principles (Product Rule, Sum Rule, Subtraction Rule, Division Rule) are tested right on <strong>Progress Test 1</strong> — make sure you study <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">Lesson 6.2 (Basic Counting Principles)</a> before PT1!</p>

<h3>5. Set operations via bit strings &amp; SQL (<code>UNION</code>, <code>INTERSECT</code>, <code>EXCEPT</code>)</h3>
<p>In <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-3-tap-hop-di-sau">Lesson 2.3</a>, you saw how any subset <code>A ⊆ U</code> of an ordered finite universal set <code>U = {a<sub>1</sub>, a<sub>2</sub>, …, a<sub>n</sub>}</code> is stored as an <code>n</code>-bit string (<code>1</code> if <code>a<sub>i</sub> ∈ A</code>, <code>0</code> if <code>a<sub>i</sub> ∉ A</code>). Rosen Section 2.2 shows the huge engineering payoff: <strong>every set operation becomes a single hardware-speed bitwise operation!</strong></p>

<table>
  <thead>
    <tr><th>Math set operation</th><th>Bitwise operation (Rosen 2.2)</th><th>Python <code>set</code> / int bitmask</th><th>PostgreSQL / Standard SQL</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Union</strong> <code>A ∪ B</code></td><td>Bitwise <strong>OR</strong> (<code>1</code> if either bit is <code>1</code>)</td><td><code>A | B</code></td><td><code>SELECT … UNION SELECT …</code> (deduplicated)</td></tr>
    <tr><td><strong>Intersection</strong> <code>A ∩ B</code></td><td>Bitwise <strong>AND</strong> (<code>1</code> only if both bits are <code>1</code>)</td><td><code>A &amp; B</code></td><td><code>SELECT … INTERSECT SELECT …</code></td></tr>
    <tr><td><strong>Difference</strong> <code>A − B</code></td><td>Bitwise <strong>AND NOT</strong>: <code>A &amp; (~B)</code></td><td><code>A - B</code> &nbsp;/&nbsp; <code>a &amp; (full ^ b)</code></td><td><code>SELECT … EXCEPT SELECT …</code> (Oracle: <code>MINUS</code>)</td></tr>
    <tr><td><strong>Complement</strong> <code>Aᶜ</code></td><td>Bitwise <strong>NOT</strong> (flip <code>0 ↔ 1</code> inside <code>n</code> bits)</td><td><code>U - A</code> &nbsp;/&nbsp; <code>full ^ a</code></td><td><code>EXCEPT</code> from universal table (or <code>NOT EXISTS</code>)</td></tr>
    <tr><td><strong>Symmetric diff.</strong> <code>A ⊕ B</code></td><td>Bitwise <strong>XOR</strong> (<code>1</code> if bits differ)</td><td><code>A ^ B</code></td><td><code>(A EXCEPT B) UNION (B EXCEPT A)</code></td></tr>
  </tbody>
</table>

<p><strong>Why CPUs love bit-string sets:</strong> Suppose a permission system has <code>64</code> distinct flags. Comparing two 64-element sets in a hash table loops over dozens of entries and hashes strings. Packed into two 64-bit integers, computing <code>P ∪ Q</code>, <code>P ∩ Q</code>, <code>P − Q</code>, or <code>P ⊕ Q</code> executes in <strong>ONE single CPU instruction (<code>O(1)</code>)</strong>! Remember one crucial detail in Python/JS/Java: because integers are signed, bitwise <code>~mask</code> flips infinite leading sign bits — so to compute complement within an <code>n</code>-bit universe, ALWAYS mask with <code>full_mask = (1 &lt;&lt; n) - 1</code> and compute <strong><code>full_mask ^ mask</code></strong> (or <code>(~mask) &amp; full_mask</code>).</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">SQL UNION vs. UNION ALL</span><span class="lz-v"><code>UNION</code> removes duplicate rows — it is true mathematical set union <code>A ∪ B</code> (costs an extra sort/hash deduplication step). <code>UNION ALL</code> keeps duplicates (a <em>multiset/bag</em> union) and is faster when you already know rows are disjoint.</span></div>
  <div class="lz-layer"><span class="lz-k">SQL INTERSECT &amp; EXCEPT</span><span class="lz-v"><code>INTERSECT</code> returns distinct rows present in BOTH queries (<code>A ∩ B</code>). <code>EXCEPT</code> returns distinct rows in the first query that do NOT appear in the second (<code>A − B</code>). Both queries must have the same number of columns and compatible types!</span></div>
  <div class="lz-layer"><span class="lz-k">SQL NOT IN + NULL trap</span><span class="lz-v">Never blindly emulate <code>A − B</code> with <code>WHERE id NOT IN (SELECT id FROM B)</code> if <code>B.id</code> can contain <code>NULL</code>! Under SQL 3-valued logic, <code>id != NULL</code> evaluates to <code>UNKNOWN</code>, so <code>NOT IN</code> returns <strong>ZERO rows</strong>! Use <code>EXCEPT</code> or <code>NOT EXISTS</code> instead (we prove this live in Example 4 below!).</span></div>
</div>

<h3>✍ Worked examples by hand</h3>

<h4>Example 1 (Basic → Medium) — Five set operations, disjoint vs. complement, and a set-builder <code>ℕ</code> trap</h4>
<p><strong>Problem:</strong> (a) Let <code>U = {1, 2, …, 12}</code>, <code>A = {1, 2, 4, 5, 7, 10}</code>, and <code>B = {2, 3, 5, 8, 10, 11}</code>. Compute <code>A ∪ B</code>, <code>A ∩ B</code>, <code>A − B</code>, <code>B − A</code>, <code>Aᶜ</code>, and <code>A ⊕ B</code>, and verify <code>|A ⊕ B| = |A| + |B| − 2|A ∩ B|</code>. Also test whether <code>R = {3, 6, 9}</code> is disjoint from <code>A</code> without being <code>Aᶜ</code>.<br>
(b) Let <code>P = {n ∈ ℕ | n is prime and n − 3 is a perfect square}</code> and <code>Q = {n ∈ ℕ | n ≤ 40}</code> (Rosen's <code>ℕ = {0, 1, 2, …}</code>). Find <code>P ∩ Q</code>.</p>
<p><strong>Pattern &amp; keywords:</strong> Part (a) tests raw definitions + the FE11 "disjoint but NOT complement" distinction. Part (b) mirrors PT1 set-builder intersections — watch for <em>"natural numbers <code>ℕ</code>"</em> (includes <code>0 = 0²</code>!).</p>
<p><strong>Step-by-step by hand:</strong></p>
<ol>
  <li><strong>Part (a):</strong> <code>|A| = 6</code>, <code>|B| = 6</code>.
    <ul>
      <li><code>A ∪ B</code> (in A or B): <strong><code>{1, 2, 3, 4, 5, 7, 8, 10, 11}</code></strong> (size <strong>9</strong>).</li>
      <li><code>A ∩ B</code> (in both A and B): <strong><code>{2, 5, 10}</code></strong> (size <strong>3</strong>).</li>
      <li><code>A − B</code> (in A, delete 2, 5, 10): <strong><code>{1, 4, 7}</code></strong> (size <strong>3</strong>).</li>
      <li><code>B − A</code> (in B, delete 2, 5, 10): <strong><code>{3, 8, 11}</code></strong> (size <strong>3</strong>). Notice <code>A − B ≠ B − A</code>!</li>
      <li><code>Aᶜ = U − A</code> (in 1..12 but not in A): <strong><code>{3, 6, 8, 9, 11, 12}</code></strong> (size <strong>6</strong>).</li>
      <li><code>A ⊕ B = (A − B) ∪ (B − A)</code>: <strong><code>{1, 3, 4, 7, 8, 11}</code></strong> (size <strong>6</strong>). Formula check: <code>|A| + |B| − 2|A ∩ B| = 6 + 6 − 2·3 = 6</code> (matches!).</li>
      <li>Test <code>R = {3, 6, 9}</code>: <code>R ∩ A = ∅</code> (disjoint = <strong>True</strong>!), and <code>R ≠ Aᶜ</code> because <code>8, 11, 12 ∈ Aᶜ</code> are not in <code>R</code> (so <code>R</code> IS disjoint from <code>A</code> and NOT its complement!).</li>
    </ul>
  </li>
  <li><strong>Part (b):</strong> In <code>P ∩ Q</code>, we need <code>n ≤ 40</code>, <code>n</code> prime, and <code>n − 3 = k²</code> for some <code>k ∈ ℕ = {0, 1, 2, …}</code>, i.e., <code>n = k² + 3 ≤ 40</code>:
    <ul>
      <li><code>k = 0 → n = 0² + 3 = 3</code> → <strong>prime!</strong> (People who forget <code>0 ∈ ℕ</code> miss <code>3</code>!)</li>
      <li><code>k = 1 → n = 1² + 3 = 4</code> (composite, skip)</li>
      <li><code>k = 2 → n = 2² + 3 = 7</code> → <strong>prime!</strong></li>
      <li><code>k = 3 → n = 3² + 3 = 12</code> (composite, skip)</li>
      <li><code>k = 4 → n = 4² + 3 = 19</code> → <strong>prime!</strong></li>
      <li><code>k = 5 → n = 5² + 3 = 28</code> (composite, skip)</li>
      <li><code>k = 6 → n = 6² + 3 = 39 = 3 × 13</code> (composite, skip! Next is <code>7² + 3 = 52 &gt; 40</code>.)</li>
    </ul>
    Result: <strong><code>P ∩ Q = {3, 7, 19}</code></strong>.
  </li>
</ol>
<pre><code class="language-python">import math

U = set(range(1, 13))
A = {1, 2, 4, 5, 7, 10}
B = {2, 3, 5, 8, 10, 11}

union_ab = A | B
inter_ab = A &amp; B
diff_ab = A - B
diff_ba = B - A
comp_a = U - A
sym_ab = A ^ B

print("A | B =", sorted(union_ab), "| count =", len(union_ab))
print("A &amp; B =", sorted(inter_ab), "| count =", len(inter_ab))
print("A - B =", sorted(diff_ab), "| count =", len(diff_ab))
print("B - A =", sorted(diff_ba), "| count =", len(diff_ba))
print("comp(A) =", sorted(comp_a), "| count =", len(comp_a))
print("A ^ B   =", sorted(sym_ab), "| count =", len(sym_ab))
print("Check |A ^ B| == |A| + |B| - 2|A &amp; B|:", len(sym_ab) == len(A) + len(B) - 2 * len(inter_ab))

# Check disjoint vs complement on U
R = {3, 6, 9}
print("R &amp; A == empty:", (R &amp; A) == set())
print("R == comp(A):", R == comp_a)

# Set-builder intersection check (Rosen N includes 0!)
def is_prime(n):
    if n &lt; 2:
        return False
    for d in range(2, math.isqrt(n) + 1):
        if n % d == 0:
            return False
    return True

def is_square(k):
    if k &lt; 0:
        return False
    r = math.isqrt(k)
    return r * r == k

Q = set(range(0, 41))
P_inter_Q = {n for n in Q if is_prime(n) and is_square(n - 3)}
print("P &amp; Q (n &lt;= 40, prime &amp; n-3 square) =", sorted(P_inter_Q))</code></pre>
<div class="out">A | B = [1, 2, 3, 4, 5, 7, 8, 10, 11] | count = 9
A &amp; B = [2, 5, 10] | count = 3
A - B = [1, 4, 7] | count = 3
B - A = [3, 8, 11] | count = 3
comp(A) = [3, 6, 8, 9, 11, 12] | count = 6
A ^ B   = [1, 3, 4, 7, 8, 11] | count = 6
Check |A ^ B| == |A| + |B| - 2|A &amp; B|: True
R &amp; A == empty: True
R == comp(A): False
P &amp; Q (n &lt;= 40, prime &amp; n-3 square) = [3, 7, 19]</div>

<h4>Example 2 (Medium) — Proving set identities by algebra + membership table, and disproving a false claim</h4>
<p><strong>Problem:</strong> (a) Prove <code>(A ∪ (B ∩ C))ᶜ = (Cᶜ ∪ Bᶜ) ∩ Aᶜ</code> using set-identity laws (Method 2) AND verify with a membership table (Method 1).<br>
(b) Prove <code>(A − B) − C = A − (B ∪ C)</code> using set-identity laws.<br>
(c) Disprove the false claim <code>(A ∩ B) ∪ C = A ∩ (B ∪ C)</code> with a concrete counterexample.</p>
<p><strong>Pattern &amp; keywords:</strong> <em>"Prove the set identity"</em>, <em>"Which statement is FALSE?"</em> (FE12 classic).</p>
<p><strong>Step-by-step by hand:</strong></p>
<p><strong>(a) Algebraic proof of <code>(A ∪ (B ∩ C))ᶜ = (Cᶜ ∪ Bᶜ) ∩ Aᶜ</code> (Rosen 2.2 classic):</strong></p>
<table>
  <thead>
    <tr><th>Step</th><th>Expression</th><th>Set identity law applied</th></tr>
  </thead>
  <tbody>
    <tr><td>Start</td><td><code>(A ∪ (B ∩ C))ᶜ</code></td><td>Left-hand side</td></tr>
    <tr><td>1</td><td><code>= Aᶜ ∩ (B ∩ C)ᶜ</code></td><td>First De Morgan law: <code>(X ∪ Y)ᶜ = Xᶜ ∩ Yᶜ</code></td></tr>
    <tr><td>2</td><td><code>= Aᶜ ∩ (Bᶜ ∪ Cᶜ)</code></td><td>Second De Morgan law: <code>(B ∩ C)ᶜ = Bᶜ ∪ Cᶜ</code></td></tr>
    <tr><td>3</td><td><code>= (Bᶜ ∪ Cᶜ) ∩ Aᶜ</code></td><td>Commutative law for <code>∩</code></td></tr>
    <tr><td>4</td><td><code>= (Cᶜ ∪ Bᶜ) ∩ Aᶜ</code></td><td>Commutative law for <code>∪</code> — <strong>matches RHS!</strong></td></tr>
  </tbody>
</table>
<p><strong>(b) Algebraic proof of <code>(A − B) − C = A − (B ∪ C)</code>:</strong></p>
<ol>
  <li><code>(A − B) − C = (A ∩ Bᶜ) ∩ Cᶜ</code> (Difference identity twice: <code>X − Y = X ∩ Yᶜ</code>)</li>
  <li><code>= A ∩ (Bᶜ ∩ Cᶜ)</code> (Associative law for <code>∩</code>)</li>
  <li><code>= A ∩ (B ∪ C)ᶜ</code> (De Morgan's law in reverse: <code>Bᶜ ∩ Cᶜ = (B ∪ C)ᶜ</code>)</li>
  <li><code>= A − (B ∪ C)</code> (Difference identity in reverse) — <strong>proved!</strong></li>
</ol>
<p><strong>(c) Disproof of <code>(A ∩ B) ∪ C = A ∩ (B ∪ C)</code>:</strong> Check row <code>(A, B, C) = (0, 0, 1)</code> (an element in <code>C</code> only): <code>LHS = (0 ∧ 0) ∨ 1 = 1</code>, whereas <code>RHS = 0 ∧ (0 ∨ 1) = 0</code>! Turning that row into concrete sets: let <code>A = {1}, B = {1}, C = {2}</code>. Then <code>LHS = {1} ∪ {2} = {1, 2}</code>, while <code>RHS = {1} ∩ {1, 2} = {1}</code>. Since <strong><code>{1, 2} ≠ {1}</code></strong>, the claim is <strong>FALSE</strong>!</p>
<pre><code class="language-python">from itertools import product

print("=== Membership Table 1: comp(A | (B &amp; C)) == (comp(C) | comp(B)) &amp; comp(A) ===")
print("A B C | LHS | RHS | Match")
all_match_1 = True
for a, b, c in product([0, 1], repeat=3):
    lhs = 1 - (a | (b &amp; c))
    rhs = ((1 - c) | (1 - b)) &amp; (1 - a)
    match = (lhs == rhs)
    all_match_1 = all_match_1 and match
    print(f"{a} {b} {c} |  {lhs}  |  {rhs}  | {match}")
print("Identity 1 holds on all 8 rows:", all_match_1)

print("")
print("=== Membership Table 2: (A - B) - C == A - (B | C) ===")
print("A B C | LHS | RHS | Match")
all_match_2 = True
for a, b, c in product([0, 1], repeat=3):
    lhs = (a &amp; (1 - b)) &amp; (1 - c)
    rhs = a &amp; (1 - (b | c))
    match = (lhs == rhs)
    all_match_2 = all_match_2 and match
    print(f"{a} {b} {c} |  {lhs}  |  {rhs}  | {match}")
print("Identity 2 holds on all 8 rows:", all_match_2)

print("")
print("=== Disproof check: (A &amp; B) | C == A &amp; (B | C) ===")
bad_rows = []
for a, b, c in product([0, 1], repeat=3):
    lhs = (a &amp; b) | c
    rhs = a &amp; (b | c)
    if lhs != rhs:
        bad_rows.append((a, b, c, lhs, rhs))
print("Failing (A, B, C, LHS, RHS) rows:", bad_rows)

A_ex, B_ex, C_ex = {1}, {1}, {2}
lhs_ex = (A_ex &amp; B_ex) | C_ex
rhs_ex = A_ex &amp; (B_ex | C_ex)
print("Counterexample A={1}, B={1}, C={2}:")
print("  (A &amp; B) | C =", sorted(lhs_ex))
print("  A &amp; (B | C) =", sorted(rhs_ex))
print("  Equal?:", lhs_ex == rhs_ex)</code></pre>
<div class="out">=== Membership Table 1: comp(A | (B &amp; C)) == (comp(C) | comp(B)) &amp; comp(A) ===
A B C | LHS | RHS | Match
0 0 0 |  1  |  1  | True
0 0 1 |  1  |  1  | True
0 1 0 |  1  |  1  | True
0 1 1 |  0  |  0  | True
1 0 0 |  0  |  0  | True
1 0 1 |  0  |  0  | True
1 1 0 |  0  |  0  | True
1 1 1 |  0  |  0  | True
Identity 1 holds on all 8 rows: True

=== Membership Table 2: (A - B) - C == A - (B | C) ===
A B C | LHS | RHS | Match
0 0 0 |  0  |  0  | True
0 0 1 |  0  |  0  | True
0 1 0 |  0  |  0  | True
0 1 1 |  0  |  0  | True
1 0 0 |  1  |  1  | True
1 0 1 |  0  |  0  | True
1 1 0 |  0  |  0  | True
1 1 1 |  0  |  0  | True
Identity 2 holds on all 8 rows: True

=== Disproof check: (A &amp; B) | C == A &amp; (B | C) ===
Failing (A, B, C, LHS, RHS) rows: [(0, 0, 1, 1, 0), (0, 1, 1, 1, 0)]
Counterexample A={1}, B={1}, C={2}:
  (A &amp; B) | C = [1, 2]
  A &amp; (B | C) = [1]
  Equal?: False</div>

<h4>Example 3 (Medium → Final Exam level) — Inclusion–exclusion for 2 sets, divisibility with <code>lcm</code>, and 3 sets with 8 Venn regions</h4>
<p><strong>Problem:</strong><br>
(a) In an FPTU class of <code>60</code> students, <code>38</code> code in Node.js (<code>N</code>), <code>27</code> code in Java (<code>J</code>), and <code>14</code> code in both. Find how many code in: (i) at least one, (ii) ONLY Node.js, (iii) exactly one, (iv) neither.<br>
(b) How many positive integers from <code>1</code> to <code>300</code> inclusive are divisible by <code>6</code> OR <code>10</code>?<br>
(c) Among <code>120</code> FPTU SE students preparing for OJT, <code>68</code> know Node.js (<code>A</code>), <code>54</code> know Java (<code>B</code>), <code>46</code> know Python (<code>C</code>), <code>24</code> know Node.js &amp; Java, <code>20</code> know Node.js &amp; Python, <code>18</code> know Java &amp; Python, and <code>9</code> know all three. Find: (i) how many know at least one of the three, (ii) how many know none of the three, and (iii) how many know ONLY Node.js.</p>
<p><strong>Pattern &amp; keywords:</strong> <em>"at least one"</em> → union <code>|A ∪ B|</code>; <em>"exactly one"</em> → symmetric difference <code>|A ⊕ B|</code>; <em>"neither / none"</em> → complement <code>|U| − |union|</code>; <em>"divisible by a or b"</em> → <code>⌊N/a⌋ + ⌊N/b⌋ − ⌊N/lcm(a, b)⌋</code>.</p>
<p><strong>Step-by-step by hand:</strong></p>
<ol>
  <li><strong>Part (a) — 2 sets:</strong>
    <ul>
      <li>(i) At least one: <code>|N ∪ J| = 38 + 27 − 14 =</code> <strong><code>51</code></strong> students.</li>
      <li>(ii) ONLY Node.js: <code>|N − J| = 38 − 14 =</code> <strong><code>24</code></strong> students. (And ONLY Java: <code>27 − 14 = 13</code>.)</li>
      <li>(iii) Exactly one: <code>|N ⊕ J| = 24 + 13 = 38 + 27 − 2·14 =</code> <strong><code>37</code></strong> students.</li>
      <li>(iv) Neither: <code>|(N ∪ J)ᶜ| = 60 − 51 =</code> <strong><code>9</code></strong> students. Check sum of 4 regions: <code>24 + 14 + 13 + 9 = 60</code>!</li>
    </ul>
  </li>
  <li><strong>Part (b) — Divisibility with <code>lcm</code>:</strong> Let <code>D<sub>6</sub></code> and <code>D<sub>10</sub></code> be multiples of <code>6</code> and <code>10</code> in <code>{1, …, 300}</code>.
    <ul>
      <li><code>|D<sub>6</sub>| = ⌊300 / 6⌋ = 50</code>, &nbsp; <code>|D<sub>10</sub>| = ⌊300 / 10⌋ = 30</code>.</li>
      <li>Overlap <code>D<sub>6</sub> ∩ D<sub>10</sub></code> = multiples of <strong><code>lcm(6, 10) = 30</code></strong> (NOT <code>6 × 10 = 60</code>!): <code>|D<sub>30</sub>| = ⌊300 / 30⌋ = 10</code>.</li>
      <li>Total: <code>|D<sub>6</sub> ∪ D<sub>10</sub>| = 50 + 30 − 10 =</code> <strong><code>70</code></strong> integers!</li>
    </ul>
  </li>
  <li><strong>Part (c) — 3 sets (fill Venn diagram from the INSIDE OUT!):</strong>
    <ul>
      <li>(i) At least one: <code>|A ∪ B ∪ C| = 68 + 54 + 46 − 24 − 20 − 18 + 9 = 168 − 62 + 9 =</code> <strong><code>115</code></strong> students.</li>
      <li>(ii) None of the three: <code>120 − 115 =</code> <strong><code>5</code></strong> students.</li>
      <li>(iii) Peel from the center outward to get ONLY Node.js:
        <ul>
          <li>All three (<code>A ∩ B ∩ C</code>) = <code>9</code>.</li>
          <li><code>A &amp; B</code> only = <code>24 − 9 = 15</code>; &nbsp; <code>A &amp; C</code> only = <code>20 − 9 = 11</code>; &nbsp; <code>B &amp; C</code> only = <code>18 − 9 = 9</code>.</li>
          <li>ONLY Node.js (<code>A − B − C</code>) = <code>68 − 15 − 11 − 9 =</code> <strong><code>33</code></strong> students! (Likewise ONLY Java = <code>54 − 15 − 9 − 9 = 21</code>, ONLY Python = <code>46 − 11 − 9 − 9 = 17</code>. Check sum of all 8 regions: <code>33 + 21 + 17 + 15 + 11 + 9 + 9 + 5 = 120</code>!)</li>
        </ul>
      </li>
    </ul>
  </li>
</ol>
<pre><code class="language-python">import math

# Part A: 2-set inclusion-exclusion (FPTU class of 60)
U_size = 60
n_node = 38
n_java = 27
n_both = 14

at_least_one = n_node + n_java - n_both
only_node = n_node - n_both
only_java = n_java - n_both
exactly_one = n_node + n_java - 2 * n_both
neither = U_size - at_least_one

print("=== Part A: 2 sets (60 FPTU students) ===")
print("|N | J| (at least one) =", at_least_one)
print("|N - J| (only Node.js) =", only_node)
print("|J - N| (only Java)    =", only_java)
print("|N ^ J| (exactly one)  =", exactly_one)
print("|comp(N | J)| (neither) =", neither)
print("Sum of 4 disjoint regions =", only_node + n_both + only_java + neither)

# Part B: Divisibility 1..300 by 6 or 10 (lcm trap!)
N = 300
a, b = 6, 10
L = math.lcm(a, b)
count_a = N // a
count_b = N // b
count_ab = N // L
ie_formula = count_a + count_b - count_ab
brute = sum(1 for x in range(1, N + 1) if x % a == 0 or x % b == 0)

print("")
print("=== Part B: Integers 1..300 divisible by 6 or 10 ===")
print(f"lcm(6, 10) = {L} (NOT 6*10 = 60!)")
print(f"|D6| = {count_a}, |D10| = {count_b}, |D6 &amp; D10| = |D30| = {count_ab}")
print("Formula |D6 | D10| =", ie_formula)
print("Brute-force count  =", brute)
print("Exact match?:", ie_formula == brute)

# Part C: 3-set inclusion-exclusion (120 SE students)
total = 120
A, B, C = 68, 54, 46
AB, AC, BC = 24, 20, 18
ABC = 9

union_3 = A + B + C - AB - AC - BC + ABC
none_3 = total - union_3

# 8 disjoint Venn regions (from inside out)
r_abc = ABC
r_ab_only = AB - ABC
r_ac_only = AC - ABC
r_bc_only = BC - ABC
r_a_only = A - r_ab_only - r_ac_only - r_abc
r_b_only = B - r_ab_only - r_bc_only - r_abc
r_c_only = C - r_ac_only - r_bc_only - r_abc
r_none = total - union_3

print("")
print("=== Part C: 3 sets (120 FPTU SE students) ===")
print("|A | B | C| (at least one) =", union_3)
print("None of the three          =", none_3)
print("Only A (Node.js)           =", r_a_only)
print("Only B (Java)              =", r_b_only)
print("Only C (Python)            =", r_c_only)
print("A &amp; B only =", r_ab_only, "| A &amp; C only =", r_ac_only, "| B &amp; C only =", r_bc_only)
print("All three (A &amp; B &amp; C)      =", r_abc)
region_sum = r_a_only + r_b_only + r_c_only + r_ab_only + r_ac_only + r_bc_only + r_abc + r_none
print("Sum of all 8 Venn regions  =", region_sum)</code></pre>
<div class="out">=== Part A: 2 sets (60 FPTU students) ===
|N | J| (at least one) = 51
|N - J| (only Node.js) = 24
|J - N| (only Java)    = 13
|N ^ J| (exactly one)  = 37
|comp(N | J)| (neither) = 9
Sum of 4 disjoint regions = 60

=== Part B: Integers 1..300 divisible by 6 or 10 ===
lcm(6, 10) = 30 (NOT 6*10 = 60!)
|D6| = 50, |D10| = 30, |D6 &amp; D10| = |D30| = 10
Formula |D6 | D10| = 70
Brute-force count  = 70
Exact match?: True

=== Part C: 3 sets (120 FPTU SE students) ===
|A | B | C| (at least one) = 115
None of the three          = 5
Only A (Node.js)           = 33
Only B (Java)              = 21
Only C (Python)            = 17
A &amp; B only = 15 | A &amp; C only = 11 | B &amp; C only = 9
All three (A &amp; B &amp; C)      = 9
Sum of all 8 Venn regions  = 120</div>

<h4>Example 4 (Final Exam + Real Engineering) — Bitwise set operations over <code>U = {a, …, j}</code> &amp; real SQL set queries</h4>
<p><strong>Problem:</strong> (a) Let <code>U = {a, b, c, d, e, f, g, h, i, j}</code> in that exact order. Subset <code>P</code> has bit string <code>1011010011</code> and subset <code>Q</code> has bit string <code>0110011010</code>. Compute the bit strings and decoded sets for <code>P ∪ Q</code>, <code>P ∩ Q</code>, <code>P − Q</code>, <code>Pᶜ</code>, and <code>P ⊕ Q</code>.<br>
(b) Given two hypothetical tables on <code>cuongthai.com</code> (assumed data): <code>nodejs_students = {SE01, SE02, SE03, SE04}</code> and <code>java_students = {SE03, SE04, SE05}</code>, predict the output of SQL <code>UNION</code>, <code>UNION ALL</code>, <code>INTERSECT</code>, <code>EXCEPT</code> — and see what happens when <code>banned_ids = {SE02, NULL}</code> is queried with <code>NOT IN</code> vs. <code>EXCEPT</code>.</p>
<p><strong>Pattern &amp; keywords:</strong> <em>"bit string representation"</em> + <em>"Find the intersection/union of P and Q"</em> (FE15 Q50 exact pattern!).</p>
<p><strong>Step-by-step by hand (always write <code>U</code> right on top of the bits!):</strong></p>
<ol>
  <li>Align columns: <code>U = a b c d e f g h i j</code>, &nbsp; <code>P = 1 0 1 1 0 1 0 0 1 1</code>, &nbsp; <code>Q = 0 1 1 0 0 1 1 0 1 0</code>.</li>
  <li><strong><code>P ∪ Q</code> (bitwise OR):</strong> <code>1 1 1 1 0 1 1 0 1 1</code> → <strong><code>{a, b, c, d, f, g, i, j}</code></strong> (8 elements).</li>
  <li><strong><code>P ∩ Q</code> (bitwise AND):</strong> <code>0 0 1 0 0 1 0 0 1 0</code> → <strong><code>{c, f, i}</code></strong> (3 elements — only positions where BOTH have <code>1</code>!).</li>
  <li><strong><code>P − Q</code> (<code>P &amp; ~Q</code>, keep positions where <code>P=1, Q=0</code>):</strong> <code>1 0 0 1 0 0 0 0 0 1</code> → <strong><code>{a, d, j}</code></strong>.</li>
  <li><strong><code>Pᶜ</code> (flip every bit of <code>P</code>):</strong> <code>0 1 0 0 1 0 1 1 0 0</code> → <strong><code>{b, e, g, h}</code></strong> (4 elements; check <code>|P| + |Pᶜ| = 6 + 4 = 10 = |U|</code>!).</li>
  <li><strong><code>P ⊕ Q</code> (bitwise XOR, <code>1</code> where bits differ):</strong> <code>1 1 0 1 0 0 1 0 0 1</code> → <strong><code>{a, b, d, g, j}</code></strong> (5 elements; check <code>|P ∪ Q| − |P ∩ Q| = 8 − 3 = 5</code>!).</li>
  <li><strong>SQL part:</strong> <code>UNION</code> deduplicates to <code>5</code> rows; <code>UNION ALL</code> keeps <code>7</code> rows (with <code>SE03, SE04</code> repeated); <code>INTERSECT</code> returns <code>{SE03, SE04}</code>; <code>EXCEPT</code> returns <code>{SE01, SE02}</code>; and <code>NOT IN (SE02, NULL)</code> returns <strong><code>[]</code> (empty!)</strong> because <code>sid != NULL</code> is <code>UNKNOWN</code>, whereas <code>EXCEPT</code> cleanly returns <code>{SE01, SE03, SE04}</code>!</li>
</ol>
<pre><code class="language-python">import sqlite3

# Part A: Bitwise set operations over U = {a..j}
U = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j"]
n = len(U)
full_mask = (1 &lt;&lt; n) - 1

p_bits = "1011010011"
q_bits = "0110011010"
p_mask = int(p_bits, 2)
q_mask = int(q_bits, 2)

def decode(mask):
    bits = format(mask, f"0{n}b")
    elems = [U[i] for i, ch in enumerate(bits) if ch == "1"]
    return bits, elems

ops = [
    ("P | Q (Union)", p_mask | q_mask),
    ("P &amp; Q (Intersection)", p_mask &amp; q_mask),
    ("P - Q (Difference)", p_mask &amp; (full_mask ^ q_mask)),
    ("comp(P) (Complement)", full_mask ^ p_mask),
    ("P ^ Q (Sym. diff.)", p_mask ^ q_mask),
]

print("=== Part A: Bitwise set operations on U = {a..j} ===")
print("P =", p_bits, "-&gt;", decode(p_mask)[1])
print("Q =", q_bits, "-&gt;", decode(q_mask)[1])
for label, m in ops:
    bits, elems = decode(m)
    print(f"{label:20s}: {bits} -&gt; {elems}")

# Part B: Real SQL set operators in SQLite (in-memory)
print("")
print("=== Part B: Real SQL UNION / INTERSECT / EXCEPT + NOT IN NULL trap ===")
conn = sqlite3.connect(":memory:")
cur = conn.cursor()
cur.execute("CREATE TABLE nodejs_students (sid TEXT)")
cur.execute("CREATE TABLE java_students (sid TEXT)")
cur.executemany("INSERT INTO nodejs_students VALUES (?)", [("SE01",), ("SE02",), ("SE03",), ("SE04",)])
cur.executemany("INSERT INTO java_students VALUES (?)", [("SE03",), ("SE04",), ("SE05",)])

for name, sql in [
    ("UNION (deduplicated)", "SELECT sid FROM nodejs_students UNION SELECT sid FROM java_students ORDER BY sid"),
    ("UNION ALL (multiset) ", "SELECT sid FROM nodejs_students UNION ALL SELECT sid FROM java_students ORDER BY sid"),
    ("INTERSECT (A &amp; B)    ", "SELECT sid FROM nodejs_students INTERSECT SELECT sid FROM java_students ORDER BY sid"),
    ("EXCEPT (A - B)       ", "SELECT sid FROM nodejs_students EXCEPT SELECT sid FROM java_students ORDER BY sid"),
]:
    rows = [r[0] for r in cur.execute(sql).fetchall()]
    print(f"{name}: {rows}")

# Demonstrate the SQL NOT IN + NULL trap
cur.execute("CREATE TABLE banned_ids (sid TEXT)")
cur.executemany("INSERT INTO banned_ids VALUES (?)", [("SE02",), (None,)])
not_in_rows = [r[0] for r in cur.execute(
    "SELECT sid FROM nodejs_students WHERE sid NOT IN (SELECT sid FROM banned_ids) ORDER BY sid"
).fetchall()]
except_rows = [r[0] for r in cur.execute(
    "SELECT sid FROM nodejs_students EXCEPT SELECT sid FROM banned_ids ORDER BY sid"
).fetchall()]
print("NOT IN with NULL in banned_ids:", not_in_rows)
print("EXCEPT with NULL in banned_ids:", except_rows)
conn.close()</code></pre>
<div class="out">=== Part A: Bitwise set operations on U = {a..j} ===
P = 1011010011 -&gt; ['a', 'c', 'd', 'f', 'i', 'j']
Q = 0110011010 -&gt; ['b', 'c', 'f', 'g', 'i']
P | Q (Union)       : 1111011011 -&gt; ['a', 'b', 'c', 'd', 'f', 'g', 'i', 'j']
P &amp; Q (Intersection): 0010010010 -&gt; ['c', 'f', 'i']
P - Q (Difference)  : 1001000001 -&gt; ['a', 'd', 'j']
comp(P) (Complement): 0100101100 -&gt; ['b', 'e', 'g', 'h']
P ^ Q (Sym. diff.)  : 1101001001 -&gt; ['a', 'b', 'd', 'g', 'j']

=== Part B: Real SQL UNION / INTERSECT / EXCEPT + NOT IN NULL trap ===
UNION (deduplicated): ['SE01', 'SE02', 'SE03', 'SE04', 'SE05']
UNION ALL (multiset) : ['SE01', 'SE02', 'SE03', 'SE03', 'SE04', 'SE04', 'SE05']
INTERSECT (A &amp; B)    : ['SE03', 'SE04']
EXCEPT (A - B)       : ['SE01', 'SE02']
NOT IN with NULL in banned_ids: []
EXCEPT with NULL in banned_ids: ['SE01', 'SE03', 'SE04']</div>

<h3>🐍 Check it with Python</h3>
<p>Save the script below as <code>set_ops_lab.py</code> and run <code>python3 set_ops_lab.py</code> (macOS/Linux) or <code>py set_ops_lab.py</code> (Windows). Using only Python's standard library, it: (1) automatically verifies <strong>15 set identities</strong> across all <code>8</code> membership-table rows, (2) draws an ASCII bar chart of all <strong>8 disjoint Venn regions</strong> from Example 3C, and (3) reproduces a real-world <strong>RBAC permission-order leak</strong> showing why <code>(Role ∪ Custom) − Revoked ≠ (Role − Revoked) ∪ Custom</code>!</p>
<pre><code class="language-python">from itertools import product

# 1. Exhaustive membership-table verifier for ALL 11 Rosen 2.2 identity families
def check_identity(name, lhs_fn, rhs_fn):
    ok = all(lhs_fn(a, b, c) == rhs_fn(a, b, c) for a, b, c in product([0, 1], repeat=3))
    status = "PASS" if ok else "FAIL"
    print(f"[{status}] {name}")
    return ok

print("=== 1. Automated Verification of Rosen 2.2 Set Identities (all 8 rows) ===")
identities = [
    ("Identity:      A &amp; U = A",               lambda a, b, c: a &amp; 1,               lambda a, b, c: a),
    ("Identity:      A | empty = A",           lambda a, b, c: a | 0,               lambda a, b, c: a),
    ("Domination:    A | U = U",               lambda a, b, c: a | 1,               lambda a, b, c: 1),
    ("Domination:    A &amp; empty = empty",       lambda a, b, c: a &amp; 0,               lambda a, b, c: 0),
    ("Idempotent:    A | A = A",               lambda a, b, c: a | a,               lambda a, b, c: a),
    ("Complement:    comp(comp(A)) = A",       lambda a, b, c: 1 - (1 - a),         lambda a, b, c: a),
    ("Commutative:   A | B = B | A",           lambda a, b, c: a | b,               lambda a, b, c: b | a),
    ("Associative:   (A &amp; B) &amp; C = A &amp; (B &amp; C)", lambda a, b, c: (a &amp; b) &amp; c,       lambda a, b, c: a &amp; (b &amp; c)),
    ("Distributive:  A &amp; (B | C) = (A&amp;B)|(A&amp;C)", lambda a, b, c: a &amp; (b | c),       lambda a, b, c: (a &amp; b) | (a &amp; c)),
    ("De Morgan 1:   comp(A &amp; B) = ~A | ~B",   lambda a, b, c: 1 - (a &amp; b),         lambda a, b, c: (1 - a) | (1 - b)),
    ("De Morgan 2:   comp(A | B) = ~A &amp; ~B",   lambda a, b, c: 1 - (a | b),         lambda a, b, c: (1 - a) &amp; (1 - b)),
    ("Absorption:    A | (A &amp; B) = A",         lambda a, b, c: a | (a &amp; b),         lambda a, b, c: a),
    ("Complement:    A | comp(A) = U",         lambda a, b, c: a | (1 - a),         lambda a, b, c: 1),
    ("Difference:    A - B = A &amp; comp(B)",     lambda a, b, c: 1 if (a and not b) else 0, lambda a, b, c: a &amp; (1 - b)),
    ("Sym. diff.:    A ^ B = (A|B) - (A&amp;B)",   lambda a, b, c: a ^ b,               lambda a, b, c: (a | b) &amp; (1 - (a &amp; b))),
]
passed = sum(check_identity(name, f1, f2) for name, f1, f2 in identities)
print(f"Summary: {passed}/{len(identities)} identities verified across all 8 combinations.")

# 2. ASCII bar chart of the 8 disjoint Venn regions (Example 3C: 120 students)
print("")
print("=== 2. 8-Region Venn Decomposition Chart (Total = 120 students) ===")
regions = [
    ("Only Node.js (A - B - C)", 33),
    ("Only Java    (B - A - C)", 21),
    ("Only Python  (C - A - B)", 17),
    ("Node &amp; Java only        ", 15),
    ("Node &amp; Python only      ", 11),
    ("Java &amp; Python only      ", 9),
    ("All three (A &amp; B &amp; C)   ", 9),
    ("None of three           ", 5),
]
for label, count in regions:
    bar = "#" * count
    print(f"{label} | {count:2d} | {bar}")
print("Total across 8 disjoint regions =", sum(c for _, c in regions))

# 3. Bitmask permission bug demo: (Role | Custom) - Revoked vs (Role - Revoked) | Custom
print("")
print("=== 3. RBAC Bitmask Order Bug Demo (cuongthai.com hypothetical) ===")
PERMS = ["read", "comment", "edit", "publish", "delete", "admin"]
FULL = (1 &lt;&lt; len(PERMS)) - 1
def to_names(mask):
    return [PERMS[i] for i in range(len(PERMS)) if (mask &gt;&gt; (len(PERMS) - 1 - i)) &amp; 1]

role_perms    = int("111000", 2)  # read, comment, edit
custom_grants = int("000110", 2)  # publish, delete
revoked_perms = int("000010", 2)  # delete (explicitly revoked!)

safe_effective = (role_perms | custom_grants) &amp; (FULL ^ revoked_perms)
buggy_effective = (role_perms &amp; (FULL ^ revoked_perms)) | custom_grants

print("Safe  (Role | Custom) - Revoked:", format(safe_effective, "06b"), "-&gt;", to_names(safe_effective))
print("Buggy (Role - Revoked) | Custom:", format(buggy_effective, "06b"), "-&gt;", to_names(buggy_effective))
print("Leaked permission:", to_names(buggy_effective &amp; (FULL ^ safe_effective)))</code></pre>
<div class="out">=== 1. Automated Verification of Rosen 2.2 Set Identities (all 8 rows) ===
[PASS] Identity:      A &amp; U = A
[PASS] Identity:      A | empty = A
[PASS] Domination:    A | U = U
[PASS] Domination:    A &amp; empty = empty
[PASS] Idempotent:    A | A = A
[PASS] Complement:    comp(comp(A)) = A
[PASS] Commutative:   A | B = B | A
[PASS] Associative:   (A &amp; B) &amp; C = A &amp; (B &amp; C)
[PASS] Distributive:  A &amp; (B | C) = (A&amp;B)|(A&amp;C)
[PASS] De Morgan 1:   comp(A &amp; B) = ~A | ~B
[PASS] De Morgan 2:   comp(A | B) = ~A &amp; ~B
[PASS] Absorption:    A | (A &amp; B) = A
[PASS] Complement:    A | comp(A) = U
[PASS] Difference:    A - B = A &amp; comp(B)
[PASS] Sym. diff.:    A ^ B = (A|B) - (A&amp;B)
Summary: 15/15 identities verified across all 8 combinations.

=== 2. 8-Region Venn Decomposition Chart (Total = 120 students) ===
Only Node.js (A - B - C) | 33 | #################################
Only Java    (B - A - C) | 21 | #####################
Only Python  (C - A - B) | 17 | #################
Node &amp; Java only         | 15 | ###############
Node &amp; Python only       | 11 | ###########
Java &amp; Python only       |  9 | #########
All three (A &amp; B &amp; C)    |  9 | #########
None of three            |  5 | #####
Total across 8 disjoint regions = 120

=== 3. RBAC Bitmask Order Bug Demo (cuongthai.com hypothetical) ===
Safe  (Role | Custom) - Revoked: 111100 -&gt; ['read', 'comment', 'edit', 'publish']
Buggy (Role - Revoked) | Custom: 111110 -&gt; ['read', 'comment', 'edit', 'publish', 'delete']
Leaked permission: ['delete']</div>

<h3>🎯 What the exam asks</h3>
<p><strong>Recurring MAD101 PT1 &amp; Final Exam question types for Rosen 2.2:</strong></p>
<ul>
  <li><strong>Disjoint vs. complement discrimination:</strong> Given <code>U</code> and <code>P</code>, pick a set <code>Q</code> that is disjoint from <code>P</code> but is NOT <code>Pᶜ</code>.</li>
  <li><strong>Spotting the FALSE set identity:</strong> Given 4 set identities (usually mixing Distributive, Associative, De Morgan, and Complement laws), identify the one false identity — almost always an illegal associative swap across mixed <code>∩</code> and <code>∪</code>!</li>
  <li><strong>Nested subset cardinality:</strong> Given <code>C ⊆ B ⊆ A</code>, find <code>|A ∪ B ∪ C|</code> or <code>|A ∩ B ∩ C|</code>.</li>
  <li><strong>Bitwise set operations over an ordered alphabet <code>U = {a, …, j}</code>:</strong> Given two 10-bit strings for <code>P</code> and <code>Q</code>, compute <code>P ∩ Q</code>, <code>P ∪ Q</code>, <code>P − Q</code>, or <code>P ⊕ Q</code> and decode back to letters.</li>
  <li><strong>Inclusion–exclusion divisibility &amp; survey counts:</strong> <em>"How many positive integers not exceeding N are divisible by a or b?"</em>, <em>"How many integers between M and N inclusive are NOT divisible by both a and b?"</em>, or a 2-/3-set student survey asking for <em>"at least one"</em> or <em>"none"</em>.</li>
</ul>

<p><strong>Practice MC questions in real FPTU exam style (all answers verified in Python):</strong></p>
<ol>
  <li><strong>Let <code>U = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10}</code> and <code>P = {2, 4, 6, 9}</code>. Find a set <code>Q</code> such that <code>Q</code> is NOT the complement of <code>P</code>, yet <code>Q</code> and <code>P</code> are disjoint.</strong><br>
  A. <code>{1, 3, 5, 7, 8, 10}</code> &nbsp;|&nbsp; B. <code>{1, 2, 5, 7}</code> &nbsp;|&nbsp; C. <code>{1, 3, 7, 10}</code> &nbsp;|&nbsp; D. <code>{3, 5, 8, 9}</code><br>
  <strong>Answer: C (<code>{1, 3, 7, 10}</code>).</strong> <em>Solution:</em> First compute <code>Pᶜ = {1, 3, 5, 7, 8, 10}</code>. Check C: <code>{1, 3, 7, 10} ∩ {2, 4, 6, 9} = ∅</code> (disjoint!) AND <code>{1, 3, 7, 10} ≠ Pᶜ</code> (missing <code>5, 8</code>). <em>Why A is a trap:</em> A equals <code>Pᶜ</code> itself — violates "NOT the complement"! B shares <code>2</code> with <code>P</code>; D shares <code>9</code> with <code>P</code>.</li>

  <li><strong>Let <code>A, B, C</code> be arbitrary sets. Which statement is FALSE?</strong><br>
  <code>(i) (A ∩ B) ∪ (A ∩ Bᶜ) = A</code> &nbsp;·&nbsp; <code>(ii) A − (B ∪ C) = (A − B) ∩ (A − C)</code> &nbsp;·&nbsp; <code>(iii) (A ∪ B) ∩ C = A ∪ (B ∩ C)</code> &nbsp;·&nbsp; <code>(iv) (A ∩ B)ᶜ = Aᶜ ∪ Bᶜ</code><br>
  A. <code>(i)</code> &nbsp;|&nbsp; B. <code>(iii)</code> &nbsp;|&nbsp; C. <code>(ii)</code> &nbsp;|&nbsp; D. <code>(iv)</code><br>
  <strong>Answer: B (<code>(iii)</code>).</strong> <em>Solution:</em> <code>(iii)</code> illegally re-groups mixed operators <code>∪</code> and <code>∩</code>! Counterexample: <code>A = {1}, B = ∅, C = ∅</code> gives <code>LHS = {1} ∩ ∅ = ∅</code>, while <code>RHS = {1} ∪ ∅ = {1}</code>. Meanwhile <code>(i)</code> holds by Distributive + Complement (<code>A ∩ (B ∪ Bᶜ) = A ∩ U = A</code>), <code>(ii)</code> holds by De Morgan + Distributive, and <code>(iv)</code> IS De Morgan's Law! <em>Why C is a trap:</em> Students forget that minus flips <code>∪</code> into <code>∩</code> via De Morgan (<code>(B ∪ C)ᶜ = Bᶜ ∩ Cᶜ</code>), so <code>(ii)</code> looks suspicious even though it is 100% TRUE!</li>

  <li><strong>If <code>C ⊆ B</code> and <code>B ⊆ A</code>, then the cardinality of <code>A ∩ B ∩ C</code> is equal to:</strong><br>
  A. <code>|C|</code> &nbsp;|&nbsp; B. <code>|A|</code> &nbsp;|&nbsp; C. <code>|B|</code> &nbsp;|&nbsp; D. <code>|A| + |B| + |C|</code><br>
  <strong>Answer: A (<code>|C|</code>).</strong> <em>Solution:</em> Since every element of <code>C</code> already lies in <code>B</code> and in <code>A</code>, the common overlap <code>A ∩ B ∩ C</code> is simply the innermost set <code>C</code>, so <code>|A ∩ B ∩ C| = |C|</code>. (By contrast, the union <code>A ∪ B ∪ C</code> equals the outermost set <code>A</code>, giving <code>|A|</code>!) <em>Why B is a trap:</em> Students memorize <code>|A|</code> from the union version of this question without noticing the symbol flipped from <code>∪</code> to <code>∩</code>!</li>

  <li><strong>Let <code>U = {a, b, c, d, e, f, g, h, i, j}</code>. Suppose <code>P</code> has bit string <code>1011001101</code> and <code>Q</code> has bit string <code>0110101011</code>. Find <code>P ∩ Q</code>.</strong><br>
  A. <code>{c, g, i}</code> &nbsp;|&nbsp; B. <code>{a, b, d, e, h, i}</code> &nbsp;|&nbsp; C. <code>{a, b, c, d, e, g, h, i, j}</code> &nbsp;|&nbsp; D. <code>{c, g, j}</code><br>
  <strong>Answer: D (<code>{c, g, j}</code>).</strong> <em>Solution:</em> Compute bitwise AND column by column under <code>a b c d e f g h i j</code>: <code>1011001101 AND 0110101011 = 0010001001</code>. The <code>1</code>s sit at positions 3 (<code>c</code>), 7 (<code>g</code>), and 10 (<code>j</code>) → <strong><code>{c, g, j}</code></strong>! <em>Why B and C are traps:</em> B is <code>P ⊕ Q</code> (XOR), C is <code>P ∪ Q</code> (OR), and A slips by 1 index at the tail (<code>i</code> instead of <code>j</code>).</li>

  <li><strong>How many positive integers from <code>1</code> to <code>240</code> (inclusive) are divisible by <code>4</code> or <code>6</code>?</strong><br>
  A. <code>60</code> &nbsp;|&nbsp; B. <code>80</code> &nbsp;|&nbsp; C. <code>90</code> &nbsp;|&nbsp; D. <code>100</code><br>
  <strong>Answer: B (<code>80</code>).</strong> <em>Solution:</em> <code>|D<sub>4</sub>| = ⌊240/4⌋ = 60</code>, <code>|D<sub>6</sub>| = ⌊240/6⌋ = 40</code>, and since <code>lcm(4, 6) = 12</code>, <code>|D<sub>4</sub> ∩ D<sub>6</sub>| = |D<sub>12</sub>| = ⌊240/12⌋ = 20</code>. Thus <code>|D<sub>4</sub> ∪ D<sub>6</sub>| = 60 + 40 − 20 = 80</code>. <em>Why C (90) is the #1 trap:</em> Using <code>4 × 6 = 24</code> instead of <code>lcm(4, 6) = 12</code> gives <code>60 + 40 − 10 = 90</code>! D (<code>100</code>) forgets to subtract the overlap; A (<code>60</code>) subtracts the overlap twice (<code>|D<sub>4</sub> ⊕ D<sub>6</sub>|</code>).</li>

  <li><strong>In a survey of <code>100</code> FPTU students, <code>50</code> take course <code>A</code>, <code>45</code> take <code>B</code>, <code>40</code> take <code>C</code>; <code>18</code> take <code>A &amp; B</code>, <code>15</code> take <code>A &amp; C</code>, <code>12</code> take <code>B &amp; C</code>; and <code>6</code> take all three. How many students take NONE of <code>A, B, C</code>?</strong><br>
  A. <code>4</code> &nbsp;|&nbsp; B. <code>10</code> &nbsp;|&nbsp; C. <code>16</code> &nbsp;|&nbsp; D. <code>96</code><br>
  <strong>Answer: A (<code>4</code>).</strong> <em>Solution:</em> First compute at least one: <code>|A ∪ B ∪ C| = 50 + 45 + 40 − 18 − 15 − 12 + 6 = 135 − 45 + 6 = 96</code>. Then subtract from total: <code>100 − 96 = 4</code>. <em>Why B, C, D are traps:</em> D (<code>96</code>) stops early at <code>|A ∪ B ∪ C|</code> instead of answering "NONE"; B (<code>10</code>) drops <code>+6</code>; C (<code>16</code>) writes <code>−6</code> instead of <code>+6</code>!</li>
</ol>

<p><strong>Speed tips &amp; sanity self-checks in the exam hall:</strong></p>
<ul>
  <li><strong>Bounds check for inclusion–exclusion:</strong> <code>max(|A|, |B|) ≤ |A ∪ B| ≤ |A| + |B|</code>, and <code>0 ≤ |A ∩ B| ≤ min(|A|, |B|)</code>. If your answer violates these bounds or exceeds <code>|U|</code>, stop immediately — you flipped a sign!</li>
  <li><strong>2-second identity test:</strong> To test whether a set identity is FALSE on an MC exam, plug in tiny concrete sets (<code>A = {1}, B = ∅, C = {2}</code>) or a single <code>(a, b, c)</code> bit triple. One mismatch disproves it instantly!</li>
  <li><strong>Bit-string count check:</strong> Write the alphabet <code>a b c d e f g h i j</code> directly above both bit strings on your scratch paper and check that the result bit string has the exact same length <code>|U|</code>.</li>
  <li><strong>Watch "NOT divisible by BOTH a and b" (FE15 wording):</strong> "NOT divisible by both 7 and 11" means <code>Total − |D<sub>7</sub> ∩ D<sub>11</sub>| = Total − |D<sub>lcm(7,11)</sub>|</code> (complement of the intersection), NOT "divisible by neither" (which is <code>Total − |D<sub>7</sub> ∪ D<sub>11</sub>|</code>)! Read <strong>both</strong> vs. <strong>either/or</strong> carefully!</li>
</ul>

<h3>How companies use this</h3>
<ul>
  <li><strong>SQL set operations in PostgreSQL &amp; reporting pipelines:</strong> Analytics teams routinely combine cohorts with <code>UNION</code> (all active users on Web OR Mobile), <code>INTERSECT</code> (users who BOTH viewed a course AND submitted a quiz), and <code>EXCEPT</code> (users who signed up MINUS those who completed onboarding — classic funnel drop-off!). Knowing when <code>UNION ALL</code> is safe (disjoint date partitions) cuts query execution time dramatically by skipping hash deduplication.</li>
  <li><strong>Native set operators in Node.js, Java, and Python:</strong> Python gives built-in operators <code>|</code>, <code>&amp;</code>, <code>-</code>, <code>^</code> directly on <code>set</code>. Modern JavaScript/Node.js (ES2025 <code>Set</code> methods) provides <code>a.union(b)</code>, <code>a.intersection(b)</code>, <code>a.difference(b)</code>, and <code>a.symmetricDifference(b)</code>. In Spring Boot/Java, <code>HashSet</code> uses <code>addAll</code> (<code>∪</code>), <code>retainAll</code> (<code>∩</code>), and <code>removeAll</code> (<code>−</code>) — remember they mutate the receiver set in place, so copy first!</li>
  <li><strong>Bitmask flags in Linux, Discord API, and RBAC:</strong> Packing up to 64 boolean permissions into a single <code>BigInt</code>/<code>long</code> lets backends grant (<code>mask | FLAG</code>), check (<code>(mask &amp; FLAG) !== 0</code>), revoke (<code>mask &amp; ~FLAG</code>), and toggle (<code>mask ^ FLAG</code>) in a single CPU cycle.</li>
  <li><strong>Attacker / security angle — two subtle set-operation bugs (hypothetical <code>cuongthai.com</code> examples, assumed numbers):</strong>
    (1) <em>RBAC non-associativity leak:</em> Suppose <code>cuongthai.com</code> computes a moderator's effective permissions from <code>RolePerms</code>, <code>CustomGrants</code>, and an explicit emergency <code>RevokedPerms</code> deny-list (assumed 6-flag mask in our Python demo above). A developer writes <code>(RolePerms − RevokedPerms) ∪ CustomGrants</code> instead of <code>(RolePerms ∪ CustomGrants) − RevokedPerms</code>. Because <code>−</code> and <code>∪</code> do NOT associate, a revoked <code>delete</code> permission that also sat inside <code>CustomGrants</code> survives the revocation and stays active — letting a compromised account keep deleting posts! <strong>Defense:</strong> Always apply explicit deny-lists LAST (<code>(AllowSet) − DenySet</code>) and write unit tests covering overlapping allow/deny entries!
    (2) <em>SQL <code>NOT IN</code> + <code>NULL</code> silent filter collapse:</em> Suppose a hypothetical rate-limiter or moderation query fetches active users with <code>WHERE user_id NOT IN (SELECT user_id FROM suspended_accounts)</code>. If a bug inserts a single row with <code>user_id = NULL</code> into <code>suspended_accounts</code>, SQL 3-valued logic collapses the entire query to <strong>zero rows</strong> (breaking features — or worse, if inverted into an allow-check, breaking access control!). <strong>Defense:</strong> Enforce <code>NOT NULL</code> constraints on join/filter keys and prefer <code>EXCEPT</code> or <code>NOT EXISTS</code> over <code>NOT IN</code>.</li>
  <li><strong>Cross-link map across cuongthai.com:</strong> Continue straight to <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-5-ham">Lesson 2.5 (Functions)</a>, and study <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">Lesson 6.2 (Basic Counting Principles)</a> before PT1. To go deep into SQL set operators and relational algebra, study Academy <a href="/academy/courses/introduction-to-databases">DBI202</a> and the hands-on <a href="/courses/postgresql">PostgreSQL</a> course. For Python sets, see <a href="/courses/python/learn?lessonSlug=py-3-2-dict-set">Python · 3.2 Dict and set</a>; for coding-interview hash sets and bitmasks, see <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-1-hash-map">DSA Interview · 1.1 Hash map &amp; set</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-5-bit">DSA Interview · 1.4 Bit manipulation &amp; bitmasks</a>, and Academy <a href="/academy/courses/data-structures-and-algorithms">CSD201</a>. Inclusion–exclusion also becomes the Addition Rule for probability in Academy <a href="/academy/courses/statistics-and-probability">MAS291</a> and <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-1-4-tap-hop-logic">Math for ML · 1.4 Sets, logic &amp; proofs</a>.</li>
</ul>

<div class="callout warn"><strong>★ Advanced / beyond syllabus (not tested on MAD101):</strong> Three generalizations extend Rosen 2.2 into real CS systems! (1) <strong>Multisets (bags):</strong> Unlike ordinary sets, a multiset tracks element <em>multiplicity</em> (how many times each item appears, e.g., <code>{a: 3, b: 1}</code> — exactly how SQL <code>UNION ALL</code> and Python <code>collections.Counter</code> behave!). In multisets, union takes the <code>max</code> multiplicity, intersection takes the <code>min</code>, and sum adds them. (2) <strong>Fuzzy sets (Rosen 2.2 exercises):</strong> Instead of binary membership <code>0</code> or <code>1</code>, each element gets a continuous degree of membership in <code>[0, 1]</code> (e.g., "tall" = 0.75), where complement is <code>1 − μ(x)</code>, union is <code>max(μ<sub>A</sub>, μ<sub>B</sub>)</code>, and intersection is <code>min(μ<sub>A</sub>, μ<sub>B</sub>)</code>. (3) <strong>Generalized Inclusion–Exclusion for <code>n</code> sets:</strong> <code>|A<sub>1</sub> ∪ … ∪ A<sub>n</sub>| = Σ|A<sub>i</sub>| − Σ|A<sub>i</sub> ∩ A<sub>j</sub>| + Σ|A<sub>i</sub> ∩ A<sub>j</sub> ∩ A<sub>k</sub>| − … + (−1)<sup>n+1</sup> |A<sub>1</sub> ∩ … ∩ A<sub>n</sub>|</code> — alternating signs all the way to <code>n</code>!</div>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"What is the difference between SQL <code>UNION</code> and <code>UNION ALL</code>, and why does it matter for performance?"</strong><br>
  <em>Short answer:</em> <code>UNION</code> computes mathematical set union <code>A ∪ B</code> by removing duplicate rows — which forces the database engine to sort or hash-aggregate the combined result (extra CPU and memory). <code>UNION ALL</code> computes a multiset union that keeps duplicates and streams rows immediately. Use <code>UNION ALL</code> whenever duplicates are impossible or acceptable.</li>
  <li><strong>"Why can <code>WHERE id NOT IN (SELECT id FROM other_table)</code> unexpectedly return zero rows in SQL, and how do you fix it?"</strong><br>
  <em>Short answer:</em> If the subquery returns even a single <code>NULL</code>, <code>x NOT IN (a, NULL)</code> expands to <code>x != a AND x != NULL</code>. Since <code>x != NULL</code> evaluates to <code>UNKNOWN</code> in SQL 3-valued logic, the whole condition never evaluates to <code>TRUE</code>, returning 0 rows. Fix it by using <code>EXCEPT</code>, <code>NOT EXISTS</code>, or filtering <code>WHERE id IS NOT NULL</code> inside the subquery.</li>
  <li><strong>"Given two unsorted arrays of user IDs of lengths <code>m</code> and <code>n</code>, how do you find their intersection and symmetric difference in <code>O(m + n)</code> time?"</strong><br>
  <em>Short answer:</em> Load the smaller array into a hash set (<code>O(min(m, n))</code> space), then scan the other array to collect elements present in the set (intersection <code>A ∩ B</code>) — or convert both to hash sets and compute <code>(A − B) ∪ (B − A)</code> (<code>A ^ B</code> in Python) for symmetric difference. Each hash lookup averages <code>O(1)</code>, beating naive nested loops <code>O(m · n)</code>!</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Solve on paper first (4 min):</strong> Let <code>U = {1, 2, …, 10}</code>, <code>A = {1, 3, 4, 7, 9}</code>, and <code>B = {2, 3, 5, 7, 8}</code>. Compute <code>A ∪ B</code>, <code>A ∩ B</code>, <code>A − B</code>, <code>A ⊕ B</code>, and <code>Aᶜ</code>.</li>
    <li><strong>Solve on paper first (4 min):</strong> Prove <code>A − (B ∩ C) = (A − B) ∪ (A − C)</code> by writing BOTH a 3-line algebraic proof (convert <code>−</code> to <code>∩ (·)ᶜ</code>, apply De Morgan + Distributive) AND checking its 8-row membership table.</li>
    <li><strong>Solve on paper first (5 min):</strong> (a) How many positive integers in <code>{1, …, 180}</code> are divisible by <code>4</code> or <code>9</code>? (b) Given <code>|X| = 40, |Y| = 35, |Z| = 30, |X ∩ Y| = 12, |X ∩ Z| = 10, |Y ∩ Z| = 8, |X ∩ Y ∩ Z| = 4</code>, compute <code>|X ∪ Y ∪ Z|</code>.</li>
    <li><strong>Solve on paper &amp; verify in Python (5 min):</strong> Over <code>U<sub>8</sub> = {a, b, c, d, e, f, g, h}</code>, let <code>P = 11010010</code> and <code>Q = 10110101</code>. Compute the bit strings and element sets for <code>P ∩ Q</code>, <code>P ∪ Q</code>, <code>P − Q</code>, and <code>P ⊕ Q</code>. Then run a short Python script using <code>set</code>, <code>itertools.product</code>, and <code>math.lcm</code> to verify every answer from Steps 1–4!</li>
  </ol>
  <p><strong>Done when:</strong> Your hand calculations and Python output match on every single item: Step 1 gives <strong><code>|A ∪ B| = 8</code> (<code>{1, 2, 3, 4, 5, 7, 8, 9}</code>), <code>A ∩ B = {3, 7}</code>, <code>A − B = {1, 4, 9}</code>, <code>A ⊕ B = {1, 2, 4, 5, 8, 9}</code>, <code>Aᶜ = {2, 5, 6, 8, 10}</code></strong>; Step 2 matches on all <strong><code>8/8</code></strong> rows (<code>True</code>); Step 3 gives <strong><code>60</code></strong> integers divisible by 4 or 9 and <strong><code>|X ∪ Y ∪ Z| = 79</code></strong>; Step 4 gives <strong><code>P ∩ Q = 10010000 ({a, d})</code>, <code>P ∪ Q = 11110111 ({a, b, c, d, f, g, h})</code>, <code>P − Q = 01000010 ({b, g})</code>, <code>P ⊕ Q = 01100111 ({b, c, f, g, h})</code></strong>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Union (A ∪ B) &amp; Intersection (A ∩ B)</span><span class="v">A ∪ B collects elements in A OR B (at least one); A ∩ B collects elements in BOTH A AND B.</span></div>
  <div class="kv"><span class="k">Difference (A − B) &amp; Complement (Aᶜ)</span><span class="v">A − B = A ∩ Bᶜ removes B's elements from A (order matters!); Aᶜ = U − A is everything in U outside A.</span></div>
  <div class="kv"><span class="k">Symmetric difference (A ⊕ B)</span><span class="v">(A − B) ∪ (B − A) = (A ∪ B) − (A ∩ B): elements in exactly one of A or B (set twin of XOR).</span></div>
  <div class="kv"><span class="k">Disjoint sets (A ∩ B = ∅)</span><span class="v">Two sets with zero elements in common — note that disjoint does NOT require B = Aᶜ!</span></div>
  <div class="kv"><span class="k">Venn diagram</span><span class="v">Visual partition of U into 2<sup>k</sup> mutually disjoint atomic regions (4 regions for 2 sets, 8 for 3 sets).</span></div>
  <div class="kv"><span class="k">Set identities &amp; Membership table</span><span class="v">Algebraic set laws mirroring Chapter 1 logic laws, verifiable row-by-row with 0/1 membership tables.</span></div>
  <div class="kv"><span class="k">Inclusion–Exclusion Principle</span><span class="v">|A ∪ B| = |A| + |B| − |A ∩ B| (2 sets) and alternating + − + formula for 3 sets to cancel double-counting.</span></div>
  <div class="kv"><span class="k">Bitwise &amp; SQL set operators</span><span class="v">Bitwise OR/AND/XOR/NOT execute set operations in O(1) on bitmasks; SQL uses UNION, INTERSECT, EXCEPT.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Master all 5 operations and their traps:</strong> <code>∪</code> (OR), <code>∩</code> (AND), <code>−</code> (non-commutative: <code>A − B = A ∩ Bᶜ</code>), <code>Aᶜ</code> (requires <code>U</code>; Rosen writes <code>Ā</code>), and <code>⊕</code> (XOR, <code>|A ⊕ B| = |A| + |B| − 2|A ∩ B|</code>). Never confuse <em>disjoint</em> (<code>Q ∩ P = ∅</code>) with <em>complement</em> (<code>Q = Pᶜ</code>)!</li>
  <li><strong>Set identities mirror Chapter 1 logic 1-to-1:</strong> Swap <code>∪ ↔ ∨</code>, <code>∩ ↔ ∧</code>, <code>ᶜ ↔ ¬</code>, <code>∅ ↔ F</code>, <code>U ↔ T</code>. Remember the #1 exam trap: <code>(A ∩ B) ∪ C ≠ A ∩ (B ∪ C)</code> — mixing <code>∩</code> and <code>∪</code> requires the <strong>Distributive Law</strong>!</li>
  <li><strong>Know all 3 proof tools:</strong> Membership tables (2<sup>k</sup> rows of 0/1 — mechanical &amp; bulletproof), algebraic laws (rewrite <code>−</code> as <code>∩ (·)ᶜ</code> first!), and double inclusion (prove <code>LHS ⊆ RHS</code> and <code>RHS ⊆ LHS</code>).</li>
  <li><strong>Inclusion–exclusion prevents double-counting:</strong> <code>|A ∪ B| = |A| + |B| − |A ∩ B|</code>, and for 3 sets alternate signs <code>+ singles − pairs + triple</code>. In divisibility problems, ALWAYS use <strong><code>lcm(a, b)</code></strong> (not <code>a · b</code>!) for the overlap!</li>
  <li><strong>Bit strings turn set algebra into CPU instructions:</strong> Align <code>U</code> above both bit strings, then apply OR (<code>∪</code>), AND (<code>∩</code>), AND-NOT (<code>−</code>), NOT (<code>ᶜ</code>), or XOR (<code>⊕</code>) bit by bit.</li>
  <li><strong>SQL is applied set theory:</strong> <code>UNION</code> (set) vs. <code>UNION ALL</code> (multiset), <code>INTERSECT</code>, and <code>EXCEPT</code> — and beware the SQL <code>NOT IN</code> + <code>NULL</code> trap that silently returns 0 rows!</li>
</ul>

<a class="link-card" href="https://docs.python.org/3/library/stdtypes.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Python 3 Official Docs — Built-in Set Types (set &amp; frozenset)</span><span class="lc-sub">Reference for Python set operators | (union), &amp; (intersection), - (difference), and ^ (symmetric difference).</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/sqlite3.html" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Python 3 Official Docs — sqlite3 (Standard-Library SQL Engine)</span><span class="lc-sub">Run real SQL UNION, UNION ALL, INTERSECT, and EXCEPT queries right from Python without installing a database server.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Free MIT lecture notes and exercises covering set identities, double-inclusion proofs, and inclusion–exclusion counting.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">MAD101 Exam Room — Practice PT1 &amp; FE</span><span class="lc-sub">Timed FPTU English mock exams with disjoint sets, false set identities, bitwise operations, and divisibility inclusion–exclusion.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-5-ham">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next lesson: 2.5 — Functions (one-to-one, onto, bijections, floor &amp; ceiling)</span><span class="lc-sub">Move from sets to mappings between sets: injective, surjective, bijective functions, inverses, composition, and ⌊x⌋ / ⌈x⌉.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">MAD101 · Chương 2 · Bài 2.4 · Rosen 2.2 · FLM 2.2 (Buổi 9–14)</span>
<h2>Phép toán tập hợp, đẳng thức tập hợp và đếm bao hàm – loại trừ</h2>
<p class="lead">Ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-3-tap-hop-di-sau">Bài 2.3</a>, bạn đã biết cách dựng tập hợp, đếm tập con với <code>P(A)</code>, lập tích Descartes và mã hoá tập con thành chuỗi bit. Giờ là lúc <strong>gộp, trừ, lấy phần bù, rút gọn và đếm các tập giao nhau</strong> — đúng những phép toán đứng sau <code>UNION</code>/<code>INTERSECT</code>/<code>EXCEPT</code> trong SQL, mặt nạ bit phân quyền (bitmask) ở CPU, và mọi câu hỏi khảo sát hay đếm số chia hết trong Progress Test 1 và Final Exam MAD101. Nếu video tổng quan ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-2-1-tap-hop">Bài 2.1</a> chỉ điểm qua vài ký hiệu cơ bản, thì bài này đi sâu từ con số 0 tới mức làm chắc đề thi cho <strong>giáo trình Kenneth Rosen mục 2.2</strong> (<em>Set Operations</em> — Phép toán tập hợp, gồm nguyên lý bao hàm – loại trừ và biểu diễn phép toán tập hợp trên máy tính, ứng với <strong>FLM mục 2.2, cụm Buổi 9–14, CLO2</strong>). Phần hàm số sẽ học tiếp ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-5-ham">Bài 2.5</a>, còn các quy tắc đếm mở rộng sẽ học ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">Bài 6.2</a>.</p>

<h3>1. Năm phép toán tập hợp cốt lõi, tập rời nhau và sơ đồ Venn</h3>
<p>Mỗi phép toán tập hợp nhận một hoặc hai tập hợp con của một <strong>tập vũ trụ (universal set) <code>U</code></strong> cố định rồi trả về một tập hợp mới. Hãy để ý ngay một điều cực kỳ thú vị: mọi phép toán tập hợp đều được định nghĩa bằng chính các phép nối logic (<code>∨, ∧, ¬, ⊕</code>) bạn đã học ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-3-menh-de-bang-chan-tri">Bài 1.3</a>:</p>

<div class="formula"><span class="lbl">Năm phép toán tập hợp cốt lõi (Rosen 2.2)</span><strong>Hợp (Union):</strong> &nbsp; A ∪ B = { x | x ∈ A ∨ x ∈ B }<br><strong>Giao (Intersection):</strong> &nbsp; A ∩ B = { x | x ∈ A ∧ x ∈ B }<br><strong>Hiệu (Difference):</strong> &nbsp; A − B = { x | x ∈ A ∧ x ∉ B } = A ∩ Bᶜ<br><strong>Phần bù (Complement):</strong> &nbsp; Aᶜ = U − A = { x ∈ U | x ∉ A }<br><strong>Hiệu đối xứng (Symmetric difference):</strong> &nbsp; A ⊕ B = (A − B) ∪ (B − A) = (A ∪ B) − (A ∩ B)</div>

<p>Hãy đọc thành lời TỪNG ký hiệu, hiểu ý nghĩa và ghi nhớ điều kiện áp dụng:</p>
<ul>
  <li><strong><code>A ∪ B</code></strong> (<code>∪</code> đọc là <em>"hợp"</em>, tiếng Anh: <em>"A union B"</em>; hình chữ U ngửa lên như cái bát hứng TẤT CẢ): gom mọi phần tử nằm trong <code>A</code>, trong <code>B</code>, hoặc trong CẢ HAI. Phần tử trùng lặp tự động gộp làm một.</li>
  <li><strong><code>A ∩ B</code></strong> (<code>∩</code> đọc là <em>"giao"</em>, tiếng Anh: <em>"A intersect B"</em>; hình cái mũ úp xuống chỉ giữ phần chung): chỉ giữ những phần tử nằm đồng thời trong CẢ <code>A</code> VÀ <code>B</code>.</li>
  <li><strong><code>A − B</code></strong> (đọc là <em>"A trừ B"</em> hoặc <em>"hiệu của A và B"</em>, tiếng Anh: <em>"difference"</em>; một số sách viết <code>A &#92; B</code>, còn <strong>Rosen và đề thi MAD101 FPTU viết <code>A − B</code></strong>): lấy các phần tử của <code>A</code> rồi gạch bỏ mọi phần tử có mặt trong <code>B</code>. <strong>Thứ tự rất quan trọng!</strong> Nói chung <code>A − B ≠ B − A</code> (giống hệt <code>5 − 2 ≠ 2 − 5</code>!).</li>
  <li><strong><code>Aᶜ</code></strong> (đọc là <em>"phần bù của A"</em>, tiếng Anh: <em>"complement of A"</em>): tất cả những phần tử nằm trong tập vũ trụ <code>U</code> nhưng KHÔNG nằm trong <code>A</code>. <strong>Quy ước ký hiệu:</strong> Giáo trình Rosen và đề thi FPTU thường viết dấu gạch ngang trên đầu (<code>Ā</code>, <code>Ȳ</code>), còn sách khác viết <code>A'</code>. Trong văn bản HTML phẳng không có KaTeX, bài này thống nhất viết <strong><code>Aᶜ</code></strong> và <strong><code>(A ∪ B)ᶜ</code></strong> — cả ba ký hiệu đều chỉ cùng một khái niệm phần bù! <strong>Điều kiện áp dụng:</strong> bắt buộc phải xác định rõ tập vũ trụ <code>U</code> trước khi lấy phần bù; không có <code>U</code> thì "mọi thứ ngoài <code>A</code>" không xác định!</li>
  <li><strong><code>A ⊕ B</code></strong> (<code>⊕</code> đọc là <em>"hiệu đối xứng"</em> hoặc <em>"XOR tập hợp"</em>, tiếng Anh: <em>"symmetric difference"</em>): gồm các phần tử thuộc <code>A</code> HOẶC <code>B</code>, <strong>nhưng KHÔNG thuộc cả hai</strong>! Đây là bản sao tập hợp của phép XOR logic (<code>⊕</code>). Khác với <code>A − B</code>, hiệu đối xứng có tính giao hoán (đối xứng): <code>A ⊕ B = B ⊕ A</code>, <code>A ⊕ A = ∅</code> và <code>A ⊕ ∅ = A</code>.</li>
</ul>

<p><strong>Liên tưởng đời thường ở FPTU — hai danh sách câu lạc bộ:</strong> Giả sử <code>U</code> là cả lớp Kỹ thuật phần mềm ở FPTU Hoà Lạc, <code>A</code> là tập sinh viên tham gia CLB Node.js, còn <code>B</code> là tập sinh viên tham gia CLB Java:</p>
<ul>
  <li><strong><code>A ∪ B</code></strong>: tất cả những ai tham gia <em>ít nhất một</em> trong hai CLB (dùng để đặt phòng workshop chung).</li>
  <li><strong><code>A ∩ B</code></strong>: nhóm sinh viên đa hệ tham gia <em>cả hai</em> CLB.</li>
  <li><strong><code>A − B</code></strong>: những bạn học Node.js nhưng <em>không</em> vào CLB Java.</li>
  <li><strong><code>Aᶜ</code></strong>: tất cả sinh viên trong lớp <em>không</em> ở CLB Node.js.</li>
  <li><strong><code>A ⊕ B</code></strong>: những bạn chỉ chọn <em>đúng một</em> trong hai CLB (chỉ Node.js hoặc chỉ Java — loại nhóm đi cả hai!).</li>
</ul>

<p><strong>Ba quan hệ đặc biệt xuất hiện trực tiếp trong đề thi FPTU:</strong></p>
<ol>
  <li><strong>Tập rời nhau (disjoint sets):</strong> Hai tập <code>A</code> và <code>B</code> gọi là <strong>rời nhau</strong> khi và chỉ khi <strong><code>A ∩ B = ∅</code></strong> (không chung bất kỳ phần tử nào). <em>Câu hỏi "nếu… thì sao?" cực quan trọng:</em> "Rời nhau với <code>P</code>" có đồng nghĩa với "bằng phần bù <code>Pᶜ</code>" không? <strong>KHÔNG!</strong> MỌI tập con của <code>Pᶜ</code> đều rời nhau với <code>P</code>! Cụ thể, <code>Q</code> vừa rời nhau với <code>P</code> vừa KHÔNG phải phần bù của <code>P</code> khi và chỉ khi <code>Q ⊂ Pᶜ</code> (tập con <em>thực sự</em> của <code>Pᶜ</code>, tức <code>Q ∩ P = ∅</code> VÀ <code>Q ∪ P ≠ U</code>).</li>
  <li><strong>Tập con lồng nhau (nested subsets):</strong> Nếu <code>C ⊆ B</code> và <code>B ⊆ A</code> (hình dung búp bê Nga lồng nhau: <code>C</code> nằm gọn trong <code>B</code>, <code>B</code> nằm gọn trong <code>A</code>!), thì phép hợp bị búp bê lớn nhất nuốt trọn, còn phép giao chỉ còn lại búp bê nhỏ nhất:
    <strong><code>A ∪ B ∪ C = A</code></strong> (nên <code>|A ∪ B ∪ C| = |A|</code>) và <strong><code>A ∩ B ∩ C = C</code></strong> (nên <code>|A ∩ B ∩ C| = |C|</code>)!</li>
  <li><strong>Hợp và giao tổng quát (generalized unions &amp; intersections — Rosen 2.2):</strong> Khi gộp <code>n</code> tập <code>A<sub>1</sub>, A<sub>2</sub>, …, A<sub>n</sub></code>, ta viết <strong><code>⋃<sub>i=1..n</sub> A<sub>i</sub> = A<sub>1</sub> ∪ A<sub>2</sub> ∪ … ∪ A<sub>n</sub></code></strong> (<code>⋃</code> đọc là <em>"hợp lớn"</em>: phần tử thuộc <em>ít nhất một</em> tập <code>A<sub>i</sub></code> — giống lượng từ <code>∃i</code>!) và <strong><code>⋂<sub>i=1..n</sub> A<sub>i</sub> = A<sub>1</sub> ∩ A<sub>2</sub> ∩ … ∩ A<sub>n</sub></code></strong> (<code>⋂</code> đọc là <em>"giao lớn"</em>: phần tử thuộc <em>mọi</em> tập <code>A<sub>i</sub></code> — giống lượng từ <code>∀i</code>!).</li>
</ol>

<p><strong>Đọc sơ đồ Venn (Venn diagram) theo tư duy lập trình viên — các miền nguyên tử rời nhau:</strong> Một <strong>sơ đồ Venn</strong> vẽ tập vũ trụ <code>U</code> là hình chữ nhật và mỗi tập con là một vòng tròn bên trong. Giá trị lớn nhất của sơ đồ Venn không nằm ở việc tô màu cho đẹp, mà ở chỗ các vòng tròn chia <code>U</code> thành các <strong>miền nguyên tử rời nhau từng đôi một (mutually disjoint atomic regions)</strong> — mỗi phần tử của <code>U</code> rơi vào ĐÚNG MỘT miền:</p>
<table>
  <thead>
    <tr><th>Sơ đồ Venn 2 tập (4 miền nguyên tử)</th><th>Thành viên <code>(A, B)</code></th><th>Công thức tập hợp chính xác</th><th>Nằm trong phép toán nào?</th></tr>
  </thead>
  <tbody>
    <tr><td>Miền 1 — Ngoài cả hai vòng tròn</td><td><code>(0, 0)</code></td><td><code>(A ∪ B)ᶜ = Aᶜ ∩ Bᶜ</code></td><td><code>Aᶜ, Bᶜ</code> ("không thuộc tập nào")</td></tr>
    <tr><td>Miền 2 — Trăng khuyết trái (chỉ A)</td><td><code>(1, 0)</code></td><td><code>A − B = A ∩ Bᶜ</code></td><td><code>A, A ∪ B, A − B, A ⊕ B</code></td></tr>
    <tr><td>Miền 3 — Phần thấu kính giữa (giao)</td><td><code>(1, 1)</code></td><td><code>A ∩ B</code></td><td><code>A, B, A ∪ B, A ∩ B</code></td></tr>
    <tr><td>Miền 4 — Trăng khuyết phải (chỉ B)</td><td><code>(0, 1)</code></td><td><code>B − A = B ∩ Aᶜ</code></td><td><code>B, A ∪ B, B − A, A ⊕ B</code></td></tr>
  </tbody>
</table>
<p>Với <code>3</code> tập <code>A, B, C</code>, ba vòng tròn chia <code>U</code> thành đúng <strong><code>2<sup>3</sup> = 8</code> miền nguyên tử rời nhau</strong>: 1 miền giao ba ở tâm (<code>A ∩ B ∩ C</code>), 3 miền giao đúng hai tập, 3 miền chỉ thuộc một tập, và 1 miền nằm ngoài cùng (<code>(A ∪ B ∪ C)ᶜ</code>). Điểm kỳ diệu là: <strong>4 miền (hoặc 8 miền) Venn đó tương ứng 1-đối-1 với đúng 4 (hoặc 8) dòng của bảng thành viên!</strong> Sơ đồ Venn cực mạnh để hiểu trực giác và tìm phản ví dụ bác bỏ đẳng thức sai — còn khi chứng minh chặt chẽ cho tập bất kỳ, Rosen dùng 3 cách chuẩn ở Mục 3 ngay sau đây.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nhầm "rời nhau với P" (disjoint) với "phần bù của P" (<code>Pᶜ</code>).</strong> Trong đề Final Exam MAD101 có câu kinh điển: cho <code>U = {1, …, 10}</code> và tập <code>P</code>, hỏi: <em>"Find a set Q so that Q is NOT the complement of P, but Q and P are disjoint."</em> (Tìm tập <code>Q</code> KHÔNG phải phần bù của <code>P</code> nhưng rời nhau với <code>P</code>). Sinh viên đọc lướt thấy chữ "disjoint" là khoanh ngay phương án A = <code>Pᶜ</code>! Luôn kiểm đủ CẢ HAI điều kiện: (1) <code>Q ∩ P = ∅</code> (không có phần tử chung nào) VÀ (2) <code>Q ≠ Pᶜ</code> (phải bỏ sót ít nhất một phần tử của <code>U</code> ra khỏi <code>P ∪ Q</code>).</p></div>

<h3>2. Bảng đẳng thức tập hợp — bản song sinh của luật tương đương logic Chương 1</h3>
<p>Tin vui lớn nhất của Chương 2: <strong>bạn KHÔNG cần học thuộc một bảng luật hoàn toàn mới!</strong> Vì mọi phép toán tập hợp đều đi ra từ phép nối logic (<code>∪ ↔ ∨</code>, <code>∩ ↔ ∧</code>, <code>ᶜ ↔ ¬</code>, <code>∅ ↔ F</code>, <code>U ↔ T</code>), toàn bộ các luật trong <strong>Rosen mục 2.2 Bảng 1</strong> đều song song 1-đối-1 với bảng tương đương logic bạn đã nắm chắc ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-4-tuong-duong-logic">Bài 1.4</a>:</p>

<table>
  <thead>
    <tr><th>Tên luật (Rosen 2.2 Table 1)</th><th>Đẳng thức tập hợp (Set identity)</th><th>Bản song sinh logic Chương 1 (Bài 1.4)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Luật đồng nhất</strong> (Identity laws)</td><td><code>A ∩ U = A</code> &nbsp;·&nbsp; <code>A ∪ ∅ = A</code></td><td><code>p ∧ T ≡ p</code> &nbsp;·&nbsp; <code>p ∨ F ≡ p</code></td></tr>
    <tr><td><strong>Luật nuốt</strong> (Domination laws)</td><td><code>A ∪ U = U</code> &nbsp;·&nbsp; <code>A ∩ ∅ = ∅</code></td><td><code>p ∨ T ≡ T</code> &nbsp;·&nbsp; <code>p ∧ F ≡ F</code></td></tr>
    <tr><td><strong>Luật luỹ đẳng</strong> (Idempotent laws)</td><td><code>A ∪ A = A</code> &nbsp;·&nbsp; <code>A ∩ A = A</code></td><td><code>p ∨ p ≡ p</code> &nbsp;·&nbsp; <code>p ∧ p ≡ p</code></td></tr>
    <tr><td><strong>Luật phần bù kép</strong> (Complementation)</td><td><code>(Aᶜ)ᶜ = A</code></td><td><code>¬(¬p) ≡ p</code></td></tr>
    <tr><td><strong>Luật giao hoán</strong> (Commutative laws)</td><td><code>A ∪ B = B ∪ A</code> &nbsp;·&nbsp; <code>A ∩ B = B ∩ A</code></td><td><code>p ∨ q ≡ q ∨ p</code> &nbsp;·&nbsp; <code>p ∧ q ≡ q ∧ p</code></td></tr>
    <tr><td><strong>Luật kết hợp</strong> (Associative laws)</td><td><code>A ∪ (B ∪ C) = (A ∪ B) ∪ C</code><br><code>A ∩ (B ∩ C) = (A ∩ B) ∩ C</code></td><td><code>p ∨ (q ∨ r) ≡ (p ∨ q) ∨ r</code><br><code>p ∧ (q ∧ r) ≡ (p ∧ q) ∧ r</code></td></tr>
    <tr><td><strong>Luật phân phối</strong> (Distributive laws)</td><td><code>A ∪ (B ∩ C) = (A ∪ B) ∩ (A ∪ C)</code><br><code>A ∩ (B ∪ C) = (A ∩ B) ∪ (A ∩ C)</code></td><td><code>p ∨ (q ∧ r) ≡ (p ∨ q) ∧ (p ∨ r)</code><br><code>p ∧ (q ∨ r) ≡ (p ∧ q) ∨ (p ∧ r)</code></td></tr>
    <tr><td><strong>Luật De Morgan</strong> (De Morgan's laws)</td><td><code>(A ∩ B)ᶜ = Aᶜ ∪ Bᶜ</code><br><code>(A ∪ B)ᶜ = Aᶜ ∩ Bᶜ</code></td><td><code>¬(p ∧ q) ≡ ¬p ∨ ¬q</code><br><code>¬(p ∨ q) ≡ ¬p ∧ ¬q</code></td></tr>
    <tr><td><strong>Luật hấp thụ</strong> (Absorption laws)</td><td><code>A ∪ (A ∩ B) = A</code><br><code>A ∩ (A ∪ B) = A</code></td><td><code>p ∨ (p ∧ q) ≡ p</code><br><code>p ∧ (p ∨ q) ≡ p</code></td></tr>
    <tr><td><strong>Luật phần bù</strong> (Complement laws)</td><td><code>A ∪ Aᶜ = U</code> &nbsp;·&nbsp; <code>A ∩ Aᶜ = ∅</code></td><td><code>p ∨ ¬p ≡ T</code> &nbsp;·&nbsp; <code>p ∧ ¬p ≡ F</code></td></tr>
    <tr><td><strong>Đẳng thức phép hiệu</strong> (Difference)</td><td><code>A − B = A ∩ Bᶜ</code></td><td><code>p ∧ ¬q</code></td></tr>
  </tbody>
</table>

<p><strong>Trực giác đằng sau luật De Morgan cho tập hợp:</strong> Nhìn <code>(A ∪ B)ᶜ = Aᶜ ∩ Bᶜ</code>: đứng <em>ngoài</em> hợp của hai CLB (không vào CLB nào) nghĩa là bạn vừa không vào Node.js (<code>Aᶜ</code>) <strong>VÀ</strong> vừa không vào Java (<code>Bᶜ</code>) — dấu <code>∪</code> lập tức lật thành <code>∩</code>! Tương tự, <code>(A ∩ B)ᶜ = Aᶜ ∪ Bᶜ</code>: không tham gia <em>cả hai</em> CLB nghĩa là bạn vắng mặt ở Node.js (<code>Aᶜ</code>) <strong>HOẶC</strong> vắng mặt ở Java (<code>Bᶜ</code>) — dấu <code>∩</code> lật thành <code>∪</code>! Và đặc biệt nhớ <strong>đẳng thức phép hiệu <code>A − B = A ∩ Bᶜ</code></strong>: hễ gặp bài rút gọn hay chứng minh có dấu trừ <code>−</code>, bước ĐẦU TIÊN luôn là đổi mọi <code>X − Y</code> thành <code>X ∩ Yᶜ</code> để bung hết De Morgan, Kết hợp và Phân phối!</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Di chuyển dấu ngoặc qua hai phép toán KHÁC NHAU: <code>(X ∩ Y) ∪ Z ≠ X ∩ (Y ∪ Z)</code>!</strong> Đúng câu sai này xuất hiện trong đề Final Exam MAD101 thật! Luật kết hợp (Associative law) CHỈ áp dụng khi HAI phép toán GIỐNG HỆT NHAU (cả hai là <code>∩</code> hoặc cả hai là <code>∪</code>). Hễ trộn <code>∩</code> với <code>∪</code> thì bắt buộc phải dùng <strong>Luật phân phối (Distributive law)</strong>: <code>(X ∩ Y) ∪ Z = (X ∪ Z) ∩ (Y ∪ Z)</code>. Tự kiểm trong 2 giây: thử <code>X = {1}, Y = {1}, Z = {2}</code> → <code>(X ∩ Y) ∪ Z = {1, 2}</code> còn <code>X ∩ (Y ∪ Z) = {1}</code> — rõ ràng KHÁC NHAU!</p></div>

<h3>3. Chứng minh đẳng thức tập hợp bằng 3 cách (và khi nào chọn cách nào)</h3>
<p>Rosen mục 2.2 dạy <strong>3 phương pháp chuẩn</strong> để chứng minh một đẳng thức tập hợp <code>VT = VP</code>. Bạn cần dùng thành thạo cả 3 vì đề trắc nghiệm chuộng Cách 1 (siêu nhanh), bài rút gọn chuộng Cách 2, còn bài tự luận / Assignment chuộng Cách 3:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Cách 1</span><span class="lz-t">Bảng thành viên (Membership table)</span><span class="lz-d">Lập bảng <code>0</code>/<code>1</code> (<code>1</code> = thuộc, <code>0</code> = không thuộc) gồm <code>2<sup>k</sup></code> dòng cho <code>k</code> tập. Nếu cột <code>VT</code> và <code>VP</code> khớp trên MỌI dòng thì đẳng thức đúng! Không cần đoán mẹo.</span></div>
  <div class="lz-step"><span class="lz-k">Cách 2</span><span class="lz-t">Biến đổi bằng bảng luật</span><span class="lz-d">Xuất phát từ vế cồng kềnh hơn, đổi mọi dấu <code>−</code> thành <code>∩ (·)ᶜ</code>, rồi mỗi dòng áp dụng đúng một luật có tên trong Bảng 1 cho tới khi ra vế kia.</span></div>
  <div class="lz-step"><span class="lz-k">Cách 3</span><span class="lz-t">Chứng minh hai chiều <code>⊆</code></span><span class="lz-d">Dùng <code>VT = VP ⟺ (VT ⊆ VP) ∧ (VP ⊆ VT)</code>: lấy <code>x ∈ VT</code> bất kỳ, bung định nghĩa từng bước suy ra <code>x ∈ VP</code>; rồi làm chiều ngược lại (hoặc nối chuỗi <code>⟺</code> bằng ký pháp nêu tính chất).</span></div>
</div>

<p><strong>Cách 3 thực chiến — chứng minh Luật De Morgan <code>(A ∩ B)ᶜ = Aᶜ ∪ Bᶜ</code> bằng chứng minh hai chiều <code>⊆</code> (Rosen 2.2):</strong></p>
<ul>
  <li><strong>Chiều 1 — Chứng minh <code>(A ∩ B)ᶜ ⊆ Aᶜ ∪ Bᶜ</code>:</strong> Giả sử <code>x</code> là phần tử bất kỳ thuộc <code>(A ∩ B)ᶜ</code>. Theo định nghĩa phần bù, <code>x ∉ A ∩ B</code>, nghĩa là <code>¬(x ∈ A ∧ x ∈ B)</code>. Theo luật De Morgan logic (Bài 1.4), ta có <code>¬(x ∈ A) ∨ ¬(x ∈ B)</code>, tức <code>x ∉ A ∨ x ∉ B</code>. Theo định nghĩa phần bù, <code>x ∈ Aᶜ ∨ x ∈ Bᶜ</code>. Theo định nghĩa phép hợp, <code>x ∈ Aᶜ ∪ Bᶜ</code>. Vậy <code>(A ∩ B)ᶜ ⊆ Aᶜ ∪ Bᶜ</code>.</li>
  <li><strong>Chiều 2 — Chứng minh <code>Aᶜ ∪ Bᶜ ⊆ (A ∩ B)ᶜ</code>:</strong> Giả sử <code>x ∈ Aᶜ ∪ Bᶜ</code>. Theo định nghĩa phép hợp, <code>x ∈ Aᶜ ∨ x ∈ Bᶜ</code>, nên <code>x ∉ A ∨ x ∉ B</code>, tức <code>¬(x ∈ A) ∨ ¬(x ∈ B)</code>. Theo luật De Morgan logic, <code>¬(x ∈ A ∧ x ∈ B)</code>, suy ra <code>x ∉ A ∩ B</code>, do đó <code>x ∈ (A ∩ B)ᶜ</code>. Vậy <code>Aᶜ ∪ Bᶜ ⊆ (A ∩ B)ᶜ</code>.</li>
  <li><strong>Kết luận:</strong> Vì cả hai chiều <code>⊆</code> đều đúng nên <strong><code>(A ∩ B)ᶜ = Aᶜ ∪ Bᶜ</code></strong>! (Để ý mọi bước trên đều tương đương hai chiều <code>⟺</code>, nên ta cũng có thể viết gọn một mạch bằng ký pháp nêu tính chất: <code>(A ∩ B)ᶜ = {x | ¬(x ∈ A ∧ x ∈ B)} = {x | x ∉ A ∨ x ∉ B} = {x | x ∈ Aᶜ ∨ x ∈ Bᶜ} = Aᶜ ∪ Bᶜ</code>.)</li>
</ul>

<p><strong>Cách lập bảng thành viên (Cách 1):</strong> Ở mỗi phép toán, ghép các bit <code>0</code>/<code>1</code> từng dòng hệt như bảng chân trị: <code>∪</code> là OR (<code>1</code> nếu có ít nhất một số <code>1</code>), <code>∩</code> là AND (<code>1</code> chỉ khi cả hai là <code>1</code>), <code>ᶜ</code> đảo <code>0 ↔ 1</code>, <code>−</code> cho <code>1</code> chỉ ở cặp <code>(1, 0)</code>, còn <code>⊕</code> là XOR (<code>1</code> khi hai bit khác nhau). Ta sẽ làm trọn vẹn bảng 8 dòng cả bằng tay lẫn bằng Python ở Ví dụ 2 bên dưới!</p>

<h3>4. Nguyên lý bao hàm – loại trừ (Inclusion–Exclusion Principle) cho 2 tập và 3 tập</h3>
<p>Giả sử bạn biết lực lượng <code>|A|</code> và <code>|B|</code> của hai tập hữu hạn, và muốn tìm kích thước hợp <code>|A ∪ B|</code>. Nếu bạn chỉ cộng thẳng <code>|A| + |B|</code>, thì mọi phần tử nằm trong phần giao <code>A ∩ B</code> bị đếm <strong>HAI LẦN</strong> — một lần trong <code>A</code> và một lần trong <code>B</code>! Để sửa lỗi đếm trùng, ta trừ đi <code>|A ∩ B|</code> đúng một lần. Đó chính là <strong>Nguyên lý bao hàm – loại trừ (Principle of Inclusion–Exclusion</strong> — trong phép đếm còn gọi là <em>Quy tắc trừ / Subtraction Rule</em>, Rosen 2.2 &amp; 6.1):</p>

<div class="formula"><span class="lbl">Nguyên lý bao hàm – loại trừ — 2 tập &amp; 3 tập (Rosen 2.2)</span><strong>2 tập hữu hạn:</strong> &nbsp; |A ∪ B| = |A| + |B| − |A ∩ B|<br><strong>Lực lượng hiệu đối xứng:</strong> &nbsp; |A ⊕ B| = |A| + |B| − 2|A ∩ B|<br><strong>Lực lượng phần bù (trong U hữu hạn):</strong> &nbsp; |(A ∪ B)ᶜ| = |U| − |A ∪ B|<br><strong>3 tập hữu hạn:</strong> &nbsp; |A ∪ B ∪ C| = |A| + |B| + |C| − |A ∩ B| − |A ∩ C| − |B ∩ C| + |A ∩ B ∩ C|</div>

<p>Hãy xem <strong>trực giác đằng sau dấu đan xen <code>+ − +</code> của công thức 3 tập</strong> — hiểu xong bạn sẽ không bao giờ quên cộng lại <code>+ |A ∩ B ∩ C|</code> ở cuối:</p>
<ul>
  <li><strong>Phần tử chỉ nằm trong 1 tập (vd chỉ <code>A</code>):</strong> được đếm <code>+1</code> ở <code>|A|</code>, <code>0</code> ở các giao đôi, <code>0</code> ở giao ba → tổng số lần đếm = <strong><code>1</code></strong> (chuẩn!).</li>
  <li><strong>Phần tử nằm trong ĐÚNG 2 tập (vd chỉ <code>A</code> và <code>B</code>):</strong> được đếm <code>+1 + 1 = 2</code> ở các tập đơn, rồi trừ <code>−1</code> ở <code>|A ∩ B|</code>, <code>0</code> ở giao ba → <code>2 − 1 =</code> <strong><code>1</code></strong> (chuẩn!).</li>
  <li><strong>Phần tử nằm trong CẢ 3 tập (<code>A ∩ B ∩ C</code>):</strong> được đếm <code>+1 + 1 + 1 = 3</code> lần ở <code>|A| + |B| + |C|</code>, sau đó bị trừ BA LẦN ở ba phần giao đôi (<code>−|A ∩ B| − |A ∩ C| − |B ∩ C|</code>) → <code>3 − 3 = 0</code>! Ta vô tình xoá sạch tâm giữa mất rồi! Vì thế BẮT BUỘC phải <strong>cộng trả lại <code>+|A ∩ B ∩ C|</code> một lần</strong> → <code>0 + 1 =</code> <strong><code>1</code></strong> (chuẩn!).</li>
  <li><strong>Điều kiện áp dụng:</strong> Các tập <code>A, B, C</code> (và tập vũ trụ <code>U</code> khi tính phần bù) đều phải là <strong>tập hữu hạn (finite sets)</strong>.</li>
</ul>

<p><strong>Kiểm tra trực giác "nếu… thì sao?":</strong></p>
<ul>
  <li><em>Nếu <code>A</code> và <code>B</code> rời nhau (<code>A ∩ B = ∅</code>)?</em> Khi đó <code>|A ∩ B| = 0</code>, công thức thu về Quy tắc cộng <code>|A ∪ B| = |A| + |B|</code>.</li>
  <li><em>Nếu <code>B ⊆ A</code>?</em> Khi đó <code>A ∩ B = B</code>, nên <code>|A ∪ B| = |A| + |B| − |B| = |A|</code> — khớp ngay quy tắc tập con lồng nhau!</li>
  <li><em>Nếu đề hỏi đếm số nguyên dương từ <code>1</code> đến <code>N</code> chia hết cho <code>a</code> HOẶC <code>b</code>?</em> Nhớ công thức: số các số nguyên dương trong <code>{1, …, N}</code> chia hết cho <code>d</code> là <strong><code>⌊N / d⌋</code></strong> (<code>⌊ ⌋</code> đọc là <em>"sàn / floor"</em> — phép chia lấy phần nguyên). Và một số chia hết cho CẢ <code>a</code> VÀ <code>b</code> khi và chỉ khi nó chia hết cho <strong>bội chung nhỏ nhất <code>lcm(a, b)</code></strong> (least common multiple) — KHÔNG phải lúc nào cũng là <code>a · b</code>!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Lấy <code>a · b</code> thay vì <code>lcm(a, b)</code> khi đếm số chia hết, hoặc quên cộng lại <code>+ |A ∩ B ∩ C|</code>!</strong> Hai lỗi mất điểm hàng loạt trong đề MAD101: (1) Với "chia hết cho 5 hoặc 7", vì <code>gcd(5, 7) = 1</code> nên <code>lcm(5, 7) = 35 = 5 × 7</code> tình cờ trùng tích — khiến nhiều bạn quen tay nhân <code>6 × 10 = 60</code> cho bài "chia hết cho 6 hoặc 10"! Phần giao thật là các bội của <strong><code>lcm(6, 10) = 30</code></strong> (như <code>30, 90, 150</code>), nhiều GẤP ĐÔI! (2) Với bài 3 tập, thí sinh hay trừ ba cặp giao rồi quên cộng <code>+ |A ∩ B ∩ C|</code> (hoặc tệ hơn là trừ luôn nó!). Luôn kiểm nhịp dấu đan xen: <strong><code>+ đơn − đôi + ba</code></strong>.</p></div>

<p><strong>Lưu ý lộ trình thi PT1:</strong> Các quy tắc đếm cơ bản (Quy tắc nhân, cộng, trừ, chia) nằm ngay trong <strong>Progress Test 1</strong> — nhớ học <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">Bài 6.2 (Nguyên lý đếm cơ bản)</a> trước khi thi PT1!</p>

<h3>5. Phép toán tập hợp bằng phép toán bit &amp; liên hệ SQL (<code>UNION</code>, <code>INTERSECT</code>, <code>EXCEPT</code>)</h3>
<p>Ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-3-tap-hop-di-sau">Bài 2.3</a>, bạn đã biết mọi tập con <code>A ⊆ U</code> của tập vũ trụ hữu hạn có thứ tự <code>U = {a<sub>1</sub>, a<sub>2</sub>, …, a<sub>n</sub>}</code> được lưu bằng một chuỗi <code>n</code> bit (<code>1</code> nếu <code>a<sub>i</sub> ∈ A</code>, <code>0</code> nếu <code>a<sub>i</sub> ∉ A</code>). Rosen mục 2.2 chỉ ra phần thưởng kỹ thuật cực lớn: <strong>mọi phép toán tập hợp đều biến thành một phép toán bit (bitwise operation) chạy ở tốc độ phần cứng!</strong></p>

<table>
  <thead>
    <tr><th>Phép toán tập hợp toán học</th><th>Phép toán bit (Rosen 2.2)</th><th>Python <code>set</code> / bitmask số nguyên</th><th>PostgreSQL / SQL chuẩn</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Hợp</strong> <code>A ∪ B</code></td><td>Bitwise <strong>OR</strong> (<code>1</code> nếu ít nhất một bit là <code>1</code>)</td><td><code>A | B</code></td><td><code>SELECT … UNION SELECT …</code> (bỏ trùng)</td></tr>
    <tr><td><strong>Giao</strong> <code>A ∩ B</code></td><td>Bitwise <strong>AND</strong> (<code>1</code> chỉ khi cả hai bit là <code>1</code>)</td><td><code>A &amp; B</code></td><td><code>SELECT … INTERSECT SELECT …</code></td></tr>
    <tr><td><strong>Hiệu</strong> <code>A − B</code></td><td>Bitwise <strong>AND NOT</strong>: <code>A &amp; (~B)</code></td><td><code>A - B</code> &nbsp;/&nbsp; <code>a &amp; (full ^ b)</code></td><td><code>SELECT … EXCEPT SELECT …</code> (Oracle: <code>MINUS</code>)</td></tr>
    <tr><td><strong>Phần bù</strong> <code>Aᶜ</code></td><td>Bitwise <strong>NOT</strong> (đảo <code>0 ↔ 1</code> trong <code>n</code> bit)</td><td><code>U - A</code> &nbsp;/&nbsp; <code>full ^ a</code></td><td><code>EXCEPT</code> từ bảng vũ trụ (hoặc <code>NOT EXISTS</code>)</td></tr>
    <tr><td><strong>Hiệu đối xứng</strong> <code>A ⊕ B</code></td><td>Bitwise <strong>XOR</strong> (<code>1</code> khi hai bit khác nhau)</td><td><code>A ^ B</code></td><td><code>(A EXCEPT B) UNION (B EXCEPT A)</code></td></tr>
  </tbody>
</table>

<p><strong>Vì sao CPU mê chuỗi bit đến vậy?</strong> Giả sử hệ thống phân quyền có <code>64</code> cờ quyền khác nhau. So hai tập 64 phần tử trong bảng băm phải duyệt hàng chục phần tử và băm chuỗi. Nén vào hai số nguyên 64-bit, cả bốn phép <code>P ∪ Q</code>, <code>P ∩ Q</code>, <code>P − Q</code>, <code>P ⊕ Q</code> đều chạy xong trong <strong>ĐÚNG MỘT lệnh CPU (<code>O(1)</code>)</strong>! Chỉ nhớ một chi tiết quan trọng khi viết code Python/JS/Java: số nguyên có dấu nên <code>~mask</code> sẽ lật cả các bit dấu phía trên thành số âm — do đó để lấy phần bù trong vũ trụ <code>n</code> bit, LUÔN tạo mặt nạ <code>full_mask = (1 &lt;&lt; n) - 1</code> rồi tính <strong><code>full_mask ^ mask</code></strong> (hoặc <code>(~mask) &amp; full_mask</code>).</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">SQL UNION vs. UNION ALL</span><span class="lz-v"><code>UNION</code> tự động loại bỏ các dòng trùng lặp — đúng nghĩa phép hợp tập hợp <code>A ∪ B</code> (tốn thêm bước sắp xếp/băm khử trùng). <code>UNION ALL</code> giữ nguyên dòng trùng (hợp <em>đa tập / multiset</em>) và chạy nhanh hơn nhiều khi bạn chắc chắn hai tập đã rời nhau.</span></div>
  <div class="lz-layer"><span class="lz-k">SQL INTERSECT &amp; EXCEPT</span><span class="lz-v"><code>INTERSECT</code> trả về các dòng phân biệt có mặt trong CẢ HAI truy vấn (<code>A ∩ B</code>). <code>EXCEPT</code> trả về các dòng phân biệt nằm ở truy vấn thứ nhất nhưng KHÔNG có ở truy vấn thứ hai (<code>A − B</code>). Hai câu <code>SELECT</code> phải có cùng số cột và kiểu dữ liệu tương thích!</span></div>
  <div class="lz-layer"><span class="lz-k">Bẫy SQL NOT IN + NULL</span><span class="lz-v">Đừng bao giờ mô phỏng <code>A − B</code> bằng <code>WHERE id NOT IN (SELECT id FROM B)</code> nếu cột <code>B.id</code> có thể chứa <code>NULL</code>! Theo logic 3 giá trị của SQL, <code>id != NULL</code> cho ra <code>UNKNOWN</code>, khiến cả câu <code>NOT IN</code> trả về <strong>0 DÒNG (rỗng sạch)</strong>! Hãy dùng <code>EXCEPT</code> hoặc <code>NOT EXISTS</code> thay thế (ta chạy chứng minh thật ở Ví dụ 4 bên dưới!).</span></div>
</div>

<h3>✍ Ví dụ tính tay</h3>

<h4>Ví dụ 1 (Cơ bản → Trung bình) — Năm phép toán, rời nhau vs. phần bù, và bẫy tập <code>ℕ</code></h4>
<p><strong>Đề bài:</strong> (a) Cho <code>U = {1, 2, …, 12}</code>, <code>A = {1, 2, 4, 5, 7, 10}</code> và <code>B = {2, 3, 5, 8, 10, 11}</code>. Tính <code>A ∪ B</code>, <code>A ∩ B</code>, <code>A − B</code>, <code>B − A</code>, <code>Aᶜ</code>, <code>A ⊕ B</code>, và kiểm chứng <code>|A ⊕ B| = |A| + |B| − 2|A ∩ B|</code>. Kiểm tra xem <code>R = {3, 6, 9}</code> có rời nhau với <code>A</code> mà KHÔNG phải <code>Aᶜ</code> hay không.<br>
(b) Cho <code>P = {n ∈ ℕ | n là số nguyên tố và n − 3 là số chính phương}</code> và <code>Q = {n ∈ ℕ | n ≤ 40}</code> (quy ước Rosen: <code>ℕ = {0, 1, 2, …}</code>). Tìm <code>P ∩ Q</code>.</p>
<p><strong>Nhận diện dạng &amp; từ khoá đề:</strong> Phần (a) kiểm tra định nghĩa gốc + bẫy <em>"not the complement … but disjoint"</em> (FE11). Phần (b) giống dạng giao tập nêu tính chất trong PT1 — chú ý chữ <em>"natural numbers <code>ℕ</code>"</em> (có chứa số <code>0 = 0²</code>!).</p>
<p><strong>Tính tay từng bước:</strong></p>
<ol>
  <li><strong>Phần (a):</strong> <code>|A| = 6</code>, <code>|B| = 6</code>.
    <ul>
      <li><code>A ∪ B</code> (thuộc A hoặc B): <strong><code>{1, 2, 3, 4, 5, 7, 8, 10, 11}</code></strong> (lực lượng <strong>9</strong>).</li>
      <li><code>A ∩ B</code> (thuộc cả A và B): <strong><code>{2, 5, 10}</code></strong> (lực lượng <strong>3</strong>).</li>
      <li><code>A − B</code> (thuộc A, bỏ 2, 5, 10): <strong><code>{1, 4, 7}</code></strong> (lực lượng <strong>3</strong>).</li>
      <li><code>B − A</code> (thuộc B, bỏ 2, 5, 10): <strong><code>{3, 8, 11}</code></strong> (lực lượng <strong>3</strong>). Thấy ngay <code>A − B ≠ B − A</code>!</li>
      <li><code>Aᶜ = U − A</code> (trong 1..12 nhưng ngoài A): <strong><code>{3, 6, 8, 9, 11, 12}</code></strong> (lực lượng <strong>6</strong>).</li>
      <li><code>A ⊕ B = (A − B) ∪ (B − A)</code>: <strong><code>{1, 3, 4, 7, 8, 11}</code></strong> (lực lượng <strong>6</strong>). Kiểm công thức: <code>|A| + |B| − 2|A ∩ B| = 6 + 6 − 2·3 = 6</code> (khớp!).</li>
      <li>Kiểm <code>R = {3, 6, 9}</code>: <code>R ∩ A = ∅</code> (rời nhau = <strong>Đúng</strong>!), đồng thời <code>R ≠ Aᶜ</code> vì <code>8, 11, 12 ∈ Aᶜ</code> không thuộc <code>R</code> (vậy <code>R</code> ĐÚNG là rời nhau với <code>A</code> và KHÔNG phải phần bù của <code>A</code>!).</li>
    </ul>
  </li>
  <li><strong>Phần (b):</strong> Phần tử của <code>P ∩ Q</code> phải thoả <code>n ≤ 40</code>, <code>n</code> nguyên tố và <code>n − 3 = k²</code> với <code>k ∈ ℕ = {0, 1, 2, …}</code>, tức <code>n = k² + 3 ≤ 40</code>:
    <ul>
      <li><code>k = 0 → n = 0² + 3 = 3</code> → <strong>nguyên tố!</strong> (Ai quên <code>0 ∈ ℕ</code> sẽ bỏ sót số <code>3</code>!)</li>
      <li><code>k = 1 → n = 1² + 3 = 4</code> (hợp số, loại)</li>
      <li><code>k = 2 → n = 2² + 3 = 7</code> → <strong>nguyên tố!</strong></li>
      <li><code>k = 3 → n = 3² + 3 = 12</code> (hợp số, loại)</li>
      <li><code>k = 4 → n = 4² + 3 = 19</code> → <strong>nguyên tố!</strong></li>
      <li><code>k = 5 → n = 5² + 3 = 28</code> (hợp số, loại)</li>
      <li><code>k = 6 → n = 6² + 3 = 39 = 3 × 13</code> (hợp số, loại! Tiếp theo <code>7² + 3 = 52 &gt; 40</code>.)</li>
    </ul>
    Kết luận: <strong><code>P ∩ Q = {3, 7, 19}</code></strong>.
  </li>
</ol>
<pre><code class="language-python">import math

U = set(range(1, 13))
A = {1, 2, 4, 5, 7, 10}
B = {2, 3, 5, 8, 10, 11}

union_ab = A | B
inter_ab = A &amp; B
diff_ab = A - B
diff_ba = B - A
comp_a = U - A
sym_ab = A ^ B

print("A | B =", sorted(union_ab), "| count =", len(union_ab))
print("A &amp; B =", sorted(inter_ab), "| count =", len(inter_ab))
print("A - B =", sorted(diff_ab), "| count =", len(diff_ab))
print("B - A =", sorted(diff_ba), "| count =", len(diff_ba))
print("comp(A) =", sorted(comp_a), "| count =", len(comp_a))
print("A ^ B   =", sorted(sym_ab), "| count =", len(sym_ab))
print("Check |A ^ B| == |A| + |B| - 2|A &amp; B|:", len(sym_ab) == len(A) + len(B) - 2 * len(inter_ab))

# Kiểm tra tập rời nhau vs. phần bù trên U
R = {3, 6, 9}
print("R &amp; A == empty:", (R &amp; A) == set())
print("R == comp(A):", R == comp_a)

# Kiểm giao tập nêu tính chất (theo Rosen, tập N có số 0!)
def is_prime(n):
    if n &lt; 2:
        return False
    for d in range(2, math.isqrt(n) + 1):
        if n % d == 0:
            return False
    return True

def is_square(k):
    if k &lt; 0:
        return False
    r = math.isqrt(k)
    return r * r == k

Q = set(range(0, 41))
P_inter_Q = {n for n in Q if is_prime(n) and is_square(n - 3)}
print("P &amp; Q (n &lt;= 40, prime &amp; n-3 square) =", sorted(P_inter_Q))</code></pre>
<div class="out">A | B = [1, 2, 3, 4, 5, 7, 8, 10, 11] | count = 9
A &amp; B = [2, 5, 10] | count = 3
A - B = [1, 4, 7] | count = 3
B - A = [3, 8, 11] | count = 3
comp(A) = [3, 6, 8, 9, 11, 12] | count = 6
A ^ B   = [1, 3, 4, 7, 8, 11] | count = 6
Check |A ^ B| == |A| + |B| - 2|A &amp; B|: True
R &amp; A == empty: True
R == comp(A): False
P &amp; Q (n &lt;= 40, prime &amp; n-3 square) = [3, 7, 19]</div>

<h4>Ví dụ 2 (Trung bình) — Chứng minh đẳng thức bằng luật + bảng thành viên, và bác bỏ đẳng thức sai</h4>
<p><strong>Đề bài:</strong> (a) Chứng minh <code>(A ∪ (B ∩ C))ᶜ = (Cᶜ ∪ Bᶜ) ∩ Aᶜ</code> bằng bảng luật (Cách 2) VÀ kiểm chứng bằng bảng thành viên (Cách 1).<br>
(b) Chứng minh <code>(A − B) − C = A − (B ∪ C)</code> bằng bảng luật.<br>
(c) Bác bỏ phát biểu sai <code>(A ∩ B) ∪ C = A ∩ (B ∪ C)</code> bằng một phản ví dụ cụ thể.</p>
<p><strong>Nhận diện dạng &amp; từ khoá đề:</strong> <em>"Prove the set identity"</em> (Chứng minh đẳng thức tập hợp), <em>"Which statements are FALSE?"</em> (Phát biểu nào SAI — dạng quen của FE12).</p>
<p><strong>Tính tay từng bước:</strong></p>
<p><strong>(a) Biến đổi bằng luật cho <code>(A ∪ (B ∩ C))ᶜ = (Cᶜ ∪ Bᶜ) ∩ Aᶜ</code> (ví dụ kinh điển Rosen 2.2):</strong></p>
<table>
  <thead>
    <tr><th>Bước</th><th>Biểu thức</th><th>Luật tập hợp áp dụng</th></tr>
  </thead>
  <tbody>
    <tr><td>Đầu</td><td><code>(A ∪ (B ∩ C))ᶜ</code></td><td>Vế trái (LHS)</td></tr>
    <tr><td>1</td><td><code>= Aᶜ ∩ (B ∩ C)ᶜ</code></td><td>Luật De Morgan thứ nhất: <code>(X ∪ Y)ᶜ = Xᶜ ∩ Yᶜ</code></td></tr>
    <tr><td>2</td><td><code>= Aᶜ ∩ (Bᶜ ∪ Cᶜ)</code></td><td>Luật De Morgan thứ hai: <code>(B ∩ C)ᶜ = Bᶜ ∪ Cᶜ</code></td></tr>
    <tr><td>3</td><td><code>= (Bᶜ ∪ Cᶜ) ∩ Aᶜ</code></td><td>Luật giao hoán cho phép giao <code>∩</code></td></tr>
    <tr><td>4</td><td><code>= (Cᶜ ∪ Bᶜ) ∩ Aᶜ</code></td><td>Luật giao hoán cho phép hợp <code>∪</code> — <strong>đúng vế phải!</strong></td></tr>
  </tbody>
</table>
<p><strong>(b) Biến đổi bằng luật cho <code>(A − B) − C = A − (B ∪ C)</code>:</strong></p>
<ol>
  <li><code>(A − B) − C = (A ∩ Bᶜ) ∩ Cᶜ</code> (Đẳng thức phép hiệu hai lần: <code>X − Y = X ∩ Yᶜ</code>)</li>
  <li><code>= A ∩ (Bᶜ ∩ Cᶜ)</code> (Luật kết hợp cho <code>∩</code>)</li>
  <li><code>= A ∩ (B ∪ C)ᶜ</code> (Luật De Morgan chiều ngược: <code>Bᶜ ∩ Cᶜ = (B ∪ C)ᶜ</code>)</li>
  <li><code>= A − (B ∪ C)</code> (Đẳng thức phép hiệu chiều ngược) — <strong>điều phải chứng minh!</strong></li>
</ol>
<p><strong>(c) Bác bỏ <code>(A ∩ B) ∪ C = A ∩ (B ∪ C)</code>:</strong> Thử dòng <code>(A, B, C) = (0, 0, 1)</code> (phần tử chỉ thuộc <code>C</code>): <code>VT = (0 ∧ 0) ∨ 1 = 1</code>, còn <code>VP = 0 ∧ (0 ∨ 1) = 0</code>! Chuyển dòng đó thành tập cụ thể: chọn <code>A = {1}, B = {1}, C = {2}</code>. Khi đó <code>VT = {1} ∪ {2} = {1, 2}</code>, còn <code>VP = {1} ∩ {1, 2} = {1}</code>. Vì <strong><code>{1, 2} ≠ {1}</code></strong> nên phát biểu <strong>SAI</strong>!</p>
<pre><code class="language-python">from itertools import product

print("=== Membership Table 1: comp(A | (B &amp; C)) == (comp(C) | comp(B)) &amp; comp(A) ===")
print("A B C | LHS | RHS | Match")
all_match_1 = True
for a, b, c in product([0, 1], repeat=3):
    lhs = 1 - (a | (b &amp; c))
    rhs = ((1 - c) | (1 - b)) &amp; (1 - a)
    match = (lhs == rhs)
    all_match_1 = all_match_1 and match
    print(f"{a} {b} {c} |  {lhs}  |  {rhs}  | {match}")
print("Identity 1 holds on all 8 rows:", all_match_1)

print("")
print("=== Membership Table 2: (A - B) - C == A - (B | C) ===")
print("A B C | LHS | RHS | Match")
all_match_2 = True
for a, b, c in product([0, 1], repeat=3):
    lhs = (a &amp; (1 - b)) &amp; (1 - c)
    rhs = a &amp; (1 - (b | c))
    match = (lhs == rhs)
    all_match_2 = all_match_2 and match
    print(f"{a} {b} {c} |  {lhs}  |  {rhs}  | {match}")
print("Identity 2 holds on all 8 rows:", all_match_2)

print("")
print("=== Disproof check: (A &amp; B) | C == A &amp; (B | C) ===")
bad_rows = []
for a, b, c in product([0, 1], repeat=3):
    lhs = (a &amp; b) | c
    rhs = a &amp; (b | c)
    if lhs != rhs:
        bad_rows.append((a, b, c, lhs, rhs))
print("Failing (A, B, C, LHS, RHS) rows:", bad_rows)

A_ex, B_ex, C_ex = {1}, {1}, {2}
lhs_ex = (A_ex &amp; B_ex) | C_ex
rhs_ex = A_ex &amp; (B_ex | C_ex)
print("Counterexample A={1}, B={1}, C={2}:")
print("  (A &amp; B) | C =", sorted(lhs_ex))
print("  A &amp; (B | C) =", sorted(rhs_ex))
print("  Equal?:", lhs_ex == rhs_ex)</code></pre>
<div class="out">=== Membership Table 1: comp(A | (B &amp; C)) == (comp(C) | comp(B)) &amp; comp(A) ===
A B C | LHS | RHS | Match
0 0 0 |  1  |  1  | True
0 0 1 |  1  |  1  | True
0 1 0 |  1  |  1  | True
0 1 1 |  0  |  0  | True
1 0 0 |  0  |  0  | True
1 0 1 |  0  |  0  | True
1 1 0 |  0  |  0  | True
1 1 1 |  0  |  0  | True
Identity 1 holds on all 8 rows: True

=== Membership Table 2: (A - B) - C == A - (B | C) ===
A B C | LHS | RHS | Match
0 0 0 |  0  |  0  | True
0 0 1 |  0  |  0  | True
0 1 0 |  0  |  0  | True
0 1 1 |  0  |  0  | True
1 0 0 |  1  |  1  | True
1 0 1 |  0  |  0  | True
1 1 0 |  0  |  0  | True
1 1 1 |  0  |  0  | True
Identity 2 holds on all 8 rows: True

=== Disproof check: (A &amp; B) | C == A &amp; (B | C) ===
Failing (A, B, C, LHS, RHS) rows: [(0, 0, 1, 1, 0), (0, 1, 1, 1, 0)]
Counterexample A={1}, B={1}, C={2}:
  (A &amp; B) | C = [1, 2]
  A &amp; (B | C) = [1]
  Equal?: False</div>

<h4>Ví dụ 3 (Trung bình → Ngang đề FE) — Bao hàm – loại trừ 2 tập, đếm số chia hết với <code>lcm</code> và 3 tập (8 miền Venn)</h4>
<p><strong>Đề bài:</strong><br>
(a) Một lớp FPTU có <code>60</code> sinh viên: <code>38</code> bạn code Node.js (<code>N</code>), <code>27</code> bạn code Java (<code>J</code>) và <code>14</code> bạn code cả hai. Hỏi có bao nhiêu bạn code: (i) ít nhất một ngôn ngữ, (ii) CHỈ Node.js, (iii) đúng một ngôn ngữ, (iv) không code ngôn ngữ nào trong hai?<br>
(b) Có bao nhiêu số nguyên dương từ <code>1</code> đến <code>300</code> (tính cả hai đầu) chia hết cho <code>6</code> HOẶC <code>10</code>?<br>
(c) Trong <code>120</code> sinh viên SE chuẩn bị đi OJT, có <code>68</code> bạn biết Node.js (<code>A</code>), <code>54</code> bạn biết Java (<code>B</code>), <code>46</code> bạn biết Python (<code>C</code>), <code>24</code> bạn biết Node.js &amp; Java, <code>20</code> bạn biết Node.js &amp; Python, <code>18</code> bạn biết Java &amp; Python, và <code>9</code> bạn biết cả ba. Hỏi: (i) bao nhiêu bạn biết ít nhất một trong ba, (ii) bao nhiêu bạn không biết ngôn ngữ nào trong ba, và (iii) bao nhiêu bạn CHỈ biết Node.js?</p>
<p><strong>Nhận diện dạng &amp; từ khoá đề:</strong> <em>"at least one"</em> (ít nhất một) → hợp <code>|A ∪ B|</code>; <em>"exactly one"</em> (đúng một) → hiệu đối xứng <code>|A ⊕ B|</code>; <em>"neither / none"</em> (không cái nào) → phần bù <code>|U| − |hợp|</code>; <em>"divisible by a or b"</em> (chia hết cho a hoặc b) → <code>⌊N/a⌋ + ⌊N/b⌋ − ⌊N/lcm(a, b)⌋</code>.</p>
<p><strong>Tính tay từng bước:</strong></p>
<ol>
  <li><strong>Phần (a) — 2 tập:</strong>
    <ul>
      <li>(i) Ít nhất một: <code>|N ∪ J| = 38 + 27 − 14 =</code> <strong><code>51</code></strong> sinh viên.</li>
      <li>(ii) CHỈ Node.js: <code>|N − J| = 38 − 14 =</code> <strong><code>24</code></strong> sinh viên. (Và CHỈ Java: <code>27 − 14 = 13</code>.)</li>
      <li>(iii) Đúng một ngôn ngữ: <code>|N ⊕ J| = 24 + 13 = 38 + 27 − 2·14 =</code> <strong><code>37</code></strong> sinh viên.</li>
      <li>(iv) Không ngôn ngữ nào: <code>|(N ∪ J)ᶜ| = 60 − 51 =</code> <strong><code>9</code></strong> sinh viên. Kiểm tổng 4 miền rời nhau: <code>24 + 14 + 13 + 9 = 60</code>!</li>
    </ul>
  </li>
  <li><strong>Phần (b) — Đếm số chia hết (cẩn thận <code>lcm</code>!):</strong> Gọi <code>D<sub>6</sub></code>, <code>D<sub>10</sub></code> là tập bội của <code>6</code> và <code>10</code> trong <code>{1, …, 300}</code>.
    <ul>
      <li><code>|D<sub>6</sub>| = ⌊300 / 6⌋ = 50</code>, &nbsp; <code>|D<sub>10</sub>| = ⌊300 / 10⌋ = 30</code>.</li>
      <li>Phần giao <code>D<sub>6</sub> ∩ D<sub>10</sub></code> = bội của <strong><code>lcm(6, 10) = 30</code></strong> (KHÔNG phải <code>6 × 10 = 60</code>!): <code>|D<sub>30</sub>| = ⌊300 / 30⌋ = 10</code>.</li>
      <li>Kết quả: <code>|D<sub>6</sub> ∪ D<sub>10</sub>| = 50 + 30 − 10 =</code> <strong><code>70</code></strong> số nguyên dương!</li>
    </ul>
  </li>
  <li><strong>Phần (c) — 3 tập (điền sơ đồ Venn TỪ TÂM RA NGOÀI!):</strong>
    <ul>
      <li>(i) Ít nhất một: <code>|A ∪ B ∪ C| = 68 + 54 + 46 − 24 − 20 − 18 + 9 = 168 − 62 + 9 =</code> <strong><code>115</code></strong> sinh viên.</li>
      <li>(ii) Không biết cái nào: <code>120 − 115 =</code> <strong><code>5</code></strong> sinh viên.</li>
      <li>(iii) Bóc từng lớp từ tâm ra ngoài để tìm CHỈ Node.js:
        <ul>
          <li>Cả ba (<code>A ∩ B ∩ C</code>) = <code>9</code>.</li>
          <li>Chỉ <code>A &amp; B</code> = <code>24 − 9 = 15</code>; &nbsp; Chỉ <code>A &amp; C</code> = <code>20 − 9 = 11</code>; &nbsp; Chỉ <code>B &amp; C</code> = <code>18 − 9 = 9</code>.</li>
          <li>CHỈ Node.js (<code>A − B − C</code>) = <code>68 − 15 − 11 − 9 =</code> <strong><code>33</code></strong> sinh viên! (Tương tự CHỈ Java = <code>54 − 15 − 9 − 9 = 21</code>, CHỈ Python = <code>46 − 11 − 9 − 9 = 17</code>. Kiểm tổng đủ 8 miền: <code>33 + 21 + 17 + 15 + 11 + 9 + 9 + 5 = 120</code>!)</li>
        </ul>
      </li>
    </ul>
  </li>
</ol>
<pre><code class="language-python">import math

# Phần A: Bao hàm - loại trừ 2 tập (lớp FPTU 60 sinh viên)
U_size = 60
n_node = 38
n_java = 27
n_both = 14

at_least_one = n_node + n_java - n_both
only_node = n_node - n_both
only_java = n_java - n_both
exactly_one = n_node + n_java - 2 * n_both
neither = U_size - at_least_one

print("=== Part A: 2 sets (60 FPTU students) ===")
print("|N | J| (at least one) =", at_least_one)
print("|N - J| (only Node.js) =", only_node)
print("|J - N| (only Java)    =", only_java)
print("|N ^ J| (exactly one)  =", exactly_one)
print("|comp(N | J)| (neither) =", neither)
print("Sum of 4 disjoint regions =", only_node + n_both + only_java + neither)

# Phần B: Số nguyên dương 1..300 chia hết cho 6 hoặc 10 (bẫy lcm!)
N = 300
a, b = 6, 10
L = math.lcm(a, b)
count_a = N // a
count_b = N // b
count_ab = N // L
ie_formula = count_a + count_b - count_ab
brute = sum(1 for x in range(1, N + 1) if x % a == 0 or x % b == 0)

print("")
print("=== Part B: Integers 1..300 divisible by 6 or 10 ===")
print(f"lcm(6, 10) = {L} (NOT 6*10 = 60!)")
print(f"|D6| = {count_a}, |D10| = {count_b}, |D6 &amp; D10| = |D30| = {count_ab}")
print("Formula |D6 | D10| =", ie_formula)
print("Brute-force count  =", brute)
print("Exact match?:", ie_formula == brute)

# Phần C: Bao hàm - loại trừ 3 tập (120 sinh viên SE)
total = 120
A, B, C = 68, 54, 46
AB, AC, BC = 24, 20, 18
ABC = 9

union_3 = A + B + C - AB - AC - BC + ABC
none_3 = total - union_3

# 8 miền Venn rời nhau (bóc từ tâm ra ngoài)
r_abc = ABC
r_ab_only = AB - ABC
r_ac_only = AC - ABC
r_bc_only = BC - ABC
r_a_only = A - r_ab_only - r_ac_only - r_abc
r_b_only = B - r_ab_only - r_bc_only - r_abc
r_c_only = C - r_ac_only - r_bc_only - r_abc
r_none = total - union_3

print("")
print("=== Part C: 3 sets (120 FPTU SE students) ===")
print("|A | B | C| (at least one) =", union_3)
print("None of the three          =", none_3)
print("Only A (Node.js)           =", r_a_only)
print("Only B (Java)              =", r_b_only)
print("Only C (Python)            =", r_c_only)
print("A &amp; B only =", r_ab_only, "| A &amp; C only =", r_ac_only, "| B &amp; C only =", r_bc_only)
print("All three (A &amp; B &amp; C)      =", r_abc)
region_sum = r_a_only + r_b_only + r_c_only + r_ab_only + r_ac_only + r_bc_only + r_abc + r_none
print("Sum of all 8 Venn regions  =", region_sum)</code></pre>
<div class="out">=== Part A: 2 sets (60 FPTU students) ===
|N | J| (at least one) = 51
|N - J| (only Node.js) = 24
|J - N| (only Java)    = 13
|N ^ J| (exactly one)  = 37
|comp(N | J)| (neither) = 9
Sum of 4 disjoint regions = 60

=== Part B: Integers 1..300 divisible by 6 or 10 ===
lcm(6, 10) = 30 (NOT 6*10 = 60!)
|D6| = 50, |D10| = 30, |D6 &amp; D10| = |D30| = 10
Formula |D6 | D10| = 70
Brute-force count  = 70
Exact match?: True

=== Part C: 3 sets (120 FPTU SE students) ===
|A | B | C| (at least one) = 115
None of the three          = 5
Only A (Node.js)           = 33
Only B (Java)              = 21
Only C (Python)            = 17
A &amp; B only = 15 | A &amp; C only = 11 | B &amp; C only = 9
All three (A &amp; B &amp; C)      = 9
Sum of all 8 Venn regions  = 120</div>

<h4>Ví dụ 4 (Ngang đề FE + Thực chiến SQL) — Phép toán bit trên <code>U = {a, …, j}</code> &amp; chạy SQL thật</h4>
<p><strong>Đề bài:</strong> (a) Cho tập vũ trụ có thứ tự <code>U = {a, b, c, d, e, f, g, h, i, j}</code>. Tập con <code>P</code> có chuỗi bit <code>1011010011</code> và tập con <code>Q</code> có chuỗi bit <code>0110011010</code>. Tính chuỗi bit và giải mã thành tập hợp cho <code>P ∪ Q</code>, <code>P ∩ Q</code>, <code>P − Q</code>, <code>Pᶜ</code> và <code>P ⊕ Q</code>.<br>
(b) Cho hai bảng dữ liệu giả định trên <code>cuongthai.com</code> (số liệu giả định): <code>nodejs_students = {SE01, SE02, SE03, SE04}</code> và <code>java_students = {SE03, SE04, SE05}</code>. Dự đoán kết quả các câu lệnh SQL <code>UNION</code>, <code>UNION ALL</code>, <code>INTERSECT</code>, <code>EXCEPT</code> — và xem chuyện gì xảy ra khi bảng <code>banned_ids = {SE02, NULL}</code> được lọc bằng <code>NOT IN</code> so với <code>EXCEPT</code>.</p>
<p><strong>Nhận diện dạng &amp; từ khoá đề:</strong> <em>"bit string representation"</em> + <em>"Find the intersection/union of P and Q"</em> (đúng mẫu câu FE15 Q50!).</p>
<p><strong>Tính tay từng bước (luôn chép <code>U</code> thẳng hàng ngay trên hai chuỗi bit!):</strong></p>
<ol>
  <li>Gióng thẳng cột: <code>U = a b c d e f g h i j</code>, &nbsp; <code>P = 1 0 1 1 0 1 0 0 1 1</code>, &nbsp; <code>Q = 0 1 1 0 0 1 1 0 1 0</code>.</li>
  <li><strong><code>P ∪ Q</code> (OR từng bit):</strong> <code>1 1 1 1 0 1 1 0 1 1</code> → <strong><code>{a, b, c, d, f, g, i, j}</code></strong> (8 phần tử).</li>
  <li><strong><code>P ∩ Q</code> (AND từng bit):</strong> <code>0 0 1 0 0 1 0 0 1 0</code> → <strong><code>{c, f, i}</code></strong> (3 phần tử — chỉ vị trí CẢ HAI đều là <code>1</code>!).</li>
  <li><strong><code>P − Q</code> (<code>P &amp; ~Q</code>, chỉ giữ chỗ <code>P=1, Q=0</code>):</strong> <code>1 0 0 1 0 0 0 0 0 1</code> → <strong><code>{a, d, j}</code></strong>.</li>
  <li><strong><code>Pᶜ</code> (đảo mọi bit của <code>P</code>):</strong> <code>0 1 0 0 1 0 1 1 0 0</code> → <strong><code>{b, e, g, h}</code></strong> (4 phần tử; tự kiểm <code>|P| + |Pᶜ| = 6 + 4 = 10 = |U|</code>!).</li>
  <li><strong><code>P ⊕ Q</code> (XOR từng bit, <code>1</code> khi hai bit khác nhau):</strong> <code>1 1 0 1 0 0 1 0 0 1</code> → <strong><code>{a, b, d, g, j}</code></strong> (5 phần tử; tự kiểm <code>|P ∪ Q| − |P ∩ Q| = 8 − 3 = 5</code>!).</li>
  <li><strong>Phần SQL:</strong> <code>UNION</code> bỏ trùng còn <code>5</code> dòng; <code>UNION ALL</code> giữ đủ <code>7</code> dòng (lặp <code>SE03, SE04</code>); <code>INTERSECT</code> trả về <code>{SE03, SE04}</code>; <code>EXCEPT</code> trả về <code>{SE01, SE02}</code>; còn <code>NOT IN (SE02, NULL)</code> trả về <strong><code>[]</code> (rỗng sạch!)</strong> vì <code>sid != NULL</code> ra <code>UNKNOWN</code>, trong khi <code>EXCEPT</code> trả về gọn gàng <code>{SE01, SE03, SE04}</code>!</li>
</ol>
<pre><code class="language-python">import sqlite3

# Phần A: Phép toán bit trên tập vũ trụ U = {a..j}
U = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j"]
n = len(U)
full_mask = (1 &lt;&lt; n) - 1

p_bits = "1011010011"
q_bits = "0110011010"
p_mask = int(p_bits, 2)
q_mask = int(q_bits, 2)

def decode(mask):
    bits = format(mask, f"0{n}b")
    elems = [U[i] for i, ch in enumerate(bits) if ch == "1"]
    return bits, elems

ops = [
    ("P | Q (Union)", p_mask | q_mask),
    ("P &amp; Q (Intersection)", p_mask &amp; q_mask),
    ("P - Q (Difference)", p_mask &amp; (full_mask ^ q_mask)),
    ("comp(P) (Complement)", full_mask ^ p_mask),
    ("P ^ Q (Sym. diff.)", p_mask ^ q_mask),
]

print("=== Part A: Bitwise set operations on U = {a..j} ===")
print("P =", p_bits, "-&gt;", decode(p_mask)[1])
print("Q =", q_bits, "-&gt;", decode(q_mask)[1])
for label, m in ops:
    bits, elems = decode(m)
    print(f"{label:20s}: {bits} -&gt; {elems}")

# Phần B: Chạy SQL thật trong SQLite (thư viện chuẩn Python, chạy trong RAM)
print("")
print("=== Part B: Real SQL UNION / INTERSECT / EXCEPT + NOT IN NULL trap ===")
conn = sqlite3.connect(":memory:")
cur = conn.cursor()
cur.execute("CREATE TABLE nodejs_students (sid TEXT)")
cur.execute("CREATE TABLE java_students (sid TEXT)")
cur.executemany("INSERT INTO nodejs_students VALUES (?)", [("SE01",), ("SE02",), ("SE03",), ("SE04",)])
cur.executemany("INSERT INTO java_students VALUES (?)", [("SE03",), ("SE04",), ("SE05",)])

for name, sql in [
    ("UNION (deduplicated)", "SELECT sid FROM nodejs_students UNION SELECT sid FROM java_students ORDER BY sid"),
    ("UNION ALL (multiset) ", "SELECT sid FROM nodejs_students UNION ALL SELECT sid FROM java_students ORDER BY sid"),
    ("INTERSECT (A &amp; B)    ", "SELECT sid FROM nodejs_students INTERSECT SELECT sid FROM java_students ORDER BY sid"),
    ("EXCEPT (A - B)       ", "SELECT sid FROM nodejs_students EXCEPT SELECT sid FROM java_students ORDER BY sid"),
]:
    rows = [r[0] for r in cur.execute(sql).fetchall()]
    print(f"{name}: {rows}")

# Minh hoạ trực tiếp bẫy SQL NOT IN khi có NULL
cur.execute("CREATE TABLE banned_ids (sid TEXT)")
cur.executemany("INSERT INTO banned_ids VALUES (?)", [("SE02",), (None,)])
not_in_rows = [r[0] for r in cur.execute(
    "SELECT sid FROM nodejs_students WHERE sid NOT IN (SELECT sid FROM banned_ids) ORDER BY sid"
).fetchall()]
except_rows = [r[0] for r in cur.execute(
    "SELECT sid FROM nodejs_students EXCEPT SELECT sid FROM banned_ids ORDER BY sid"
).fetchall()]
print("NOT IN with NULL in banned_ids:", not_in_rows)
print("EXCEPT with NULL in banned_ids:", except_rows)
conn.close()</code></pre>
<div class="out">=== Part A: Bitwise set operations on U = {a..j} ===
P = 1011010011 -&gt; ['a', 'c', 'd', 'f', 'i', 'j']
Q = 0110011010 -&gt; ['b', 'c', 'f', 'g', 'i']
P | Q (Union)       : 1111011011 -&gt; ['a', 'b', 'c', 'd', 'f', 'g', 'i', 'j']
P &amp; Q (Intersection): 0010010010 -&gt; ['c', 'f', 'i']
P - Q (Difference)  : 1001000001 -&gt; ['a', 'd', 'j']
comp(P) (Complement): 0100101100 -&gt; ['b', 'e', 'g', 'h']
P ^ Q (Sym. diff.)  : 1101001001 -&gt; ['a', 'b', 'd', 'g', 'j']

=== Part B: Real SQL UNION / INTERSECT / EXCEPT + NOT IN NULL trap ===
UNION (deduplicated): ['SE01', 'SE02', 'SE03', 'SE04', 'SE05']
UNION ALL (multiset) : ['SE01', 'SE02', 'SE03', 'SE03', 'SE04', 'SE04', 'SE05']
INTERSECT (A &amp; B)    : ['SE03', 'SE04']
EXCEPT (A - B)       : ['SE01', 'SE02']
NOT IN with NULL in banned_ids: []
EXCEPT with NULL in banned_ids: ['SE01', 'SE03', 'SE04']</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Lưu đoạn mã sau thành tệp <code>set_ops_lab.py</code> rồi chạy <code>python3 set_ops_lab.py</code> (Mac/Linux) hoặc <code>py set_ops_lab.py</code> (Windows). Chỉ bằng thư viện chuẩn Python 3, chương trình sẽ: (1) tự động kiểm chứng <strong>15 đẳng thức tập hợp</strong> trên đủ <code>8</code> dòng bảng thành viên, (2) vẽ biểu đồ cột bằng ký tự cho đủ <strong>8 miền Venn rời nhau</strong> ở Ví dụ 3C, và (3) tái hiện một <strong>lỗi rò rỉ quyền RBAC</strong> cho thấy vì sao <code>(Role ∪ Custom) − Revoked ≠ (Role − Revoked) ∪ Custom</code>!</p>
<pre><code class="language-python">from itertools import product

# 1. Bộ kiểm tự động toàn bộ 11 họ đẳng thức Rosen 2.2 trên đủ 8 dòng thành viên
def check_identity(name, lhs_fn, rhs_fn):
    ok = all(lhs_fn(a, b, c) == rhs_fn(a, b, c) for a, b, c in product([0, 1], repeat=3))
    status = "PASS" if ok else "FAIL"
    print(f"[{status}] {name}")
    return ok

print("=== 1. Automated Verification of Rosen 2.2 Set Identities (all 8 rows) ===")
identities = [
    ("Identity:      A &amp; U = A",               lambda a, b, c: a &amp; 1,               lambda a, b, c: a),
    ("Identity:      A | empty = A",           lambda a, b, c: a | 0,               lambda a, b, c: a),
    ("Domination:    A | U = U",               lambda a, b, c: a | 1,               lambda a, b, c: 1),
    ("Domination:    A &amp; empty = empty",       lambda a, b, c: a &amp; 0,               lambda a, b, c: 0),
    ("Idempotent:    A | A = A",               lambda a, b, c: a | a,               lambda a, b, c: a),
    ("Complement:    comp(comp(A)) = A",       lambda a, b, c: 1 - (1 - a),         lambda a, b, c: a),
    ("Commutative:   A | B = B | A",           lambda a, b, c: a | b,               lambda a, b, c: b | a),
    ("Associative:   (A &amp; B) &amp; C = A &amp; (B &amp; C)", lambda a, b, c: (a &amp; b) &amp; c,       lambda a, b, c: a &amp; (b &amp; c)),
    ("Distributive:  A &amp; (B | C) = (A&amp;B)|(A&amp;C)", lambda a, b, c: a &amp; (b | c),       lambda a, b, c: (a &amp; b) | (a &amp; c)),
    ("De Morgan 1:   comp(A &amp; B) = ~A | ~B",   lambda a, b, c: 1 - (a &amp; b),         lambda a, b, c: (1 - a) | (1 - b)),
    ("De Morgan 2:   comp(A | B) = ~A &amp; ~B",   lambda a, b, c: 1 - (a | b),         lambda a, b, c: (1 - a) &amp; (1 - b)),
    ("Absorption:    A | (A &amp; B) = A",         lambda a, b, c: a | (a &amp; b),         lambda a, b, c: a),
    ("Complement:    A | comp(A) = U",         lambda a, b, c: a | (1 - a),         lambda a, b, c: 1),
    ("Difference:    A - B = A &amp; comp(B)",     lambda a, b, c: 1 if (a and not b) else 0, lambda a, b, c: a &amp; (1 - b)),
    ("Sym. diff.:    A ^ B = (A|B) - (A&amp;B)",   lambda a, b, c: a ^ b,               lambda a, b, c: (a | b) &amp; (1 - (a &amp; b))),
]
passed = sum(check_identity(name, f1, f2) for name, f1, f2 in identities)
print(f"Summary: {passed}/{len(identities)} identities verified across all 8 combinations.")

# 2. Biểu đồ cột ASCII cho đủ 8 miền Venn rời nhau (Ví dụ 3C: 120 sinh viên)
print("")
print("=== 2. 8-Region Venn Decomposition Chart (Total = 120 students) ===")
regions = [
    ("Only Node.js (A - B - C)", 33),
    ("Only Java    (B - A - C)", 21),
    ("Only Python  (C - A - B)", 17),
    ("Node &amp; Java only        ", 15),
    ("Node &amp; Python only      ", 11),
    ("Java &amp; Python only      ", 9),
    ("All three (A &amp; B &amp; C)   ", 9),
    ("None of three           ", 5),
]
for label, count in regions:
    bar = "#" * count
    print(f"{label} | {count:2d} | {bar}")
print("Total across 8 disjoint regions =", sum(c for _, c in regions))

# 3. Demo lỗi thứ tự bitmask phân quyền RBAC (cuongthai.com giả định)
print("")
print("=== 3. RBAC Bitmask Order Bug Demo (cuongthai.com hypothetical) ===")
PERMS = ["read", "comment", "edit", "publish", "delete", "admin"]
FULL = (1 &lt;&lt; len(PERMS)) - 1
def to_names(mask):
    return [PERMS[i] for i in range(len(PERMS)) if (mask &gt;&gt; (len(PERMS) - 1 - i)) &amp; 1]

role_perms    = int("111000", 2)  # read, comment, edit
custom_grants = int("000110", 2)  # publish, delete
revoked_perms = int("000010", 2)  # delete (đã bị thu hồi!)

safe_effective = (role_perms | custom_grants) &amp; (FULL ^ revoked_perms)
buggy_effective = (role_perms &amp; (FULL ^ revoked_perms)) | custom_grants

print("Safe  (Role | Custom) - Revoked:", format(safe_effective, "06b"), "-&gt;", to_names(safe_effective))
print("Buggy (Role - Revoked) | Custom:", format(buggy_effective, "06b"), "-&gt;", to_names(buggy_effective))
print("Leaked permission:", to_names(buggy_effective &amp; (FULL ^ safe_effective)))</code></pre>
<div class="out">=== 1. Automated Verification of Rosen 2.2 Set Identities (all 8 rows) ===
[PASS] Identity:      A &amp; U = A
[PASS] Identity:      A | empty = A
[PASS] Domination:    A | U = U
[PASS] Domination:    A &amp; empty = empty
[PASS] Idempotent:    A | A = A
[PASS] Complement:    comp(comp(A)) = A
[PASS] Commutative:   A | B = B | A
[PASS] Associative:   (A &amp; B) &amp; C = A &amp; (B &amp; C)
[PASS] Distributive:  A &amp; (B | C) = (A&amp;B)|(A&amp;C)
[PASS] De Morgan 1:   comp(A &amp; B) = ~A | ~B
[PASS] De Morgan 2:   comp(A | B) = ~A &amp; ~B
[PASS] Absorption:    A | (A &amp; B) = A
[PASS] Complement:    A | comp(A) = U
[PASS] Difference:    A - B = A &amp; comp(B)
[PASS] Sym. diff.:    A ^ B = (A|B) - (A&amp;B)
Summary: 15/15 identities verified across all 8 combinations.

=== 2. 8-Region Venn Decomposition Chart (Total = 120 students) ===
Only Node.js (A - B - C) | 33 | #################################
Only Java    (B - A - C) | 21 | #####################
Only Python  (C - A - B) | 17 | #################
Node &amp; Java only         | 15 | ###############
Node &amp; Python only       | 11 | ###########
Java &amp; Python only       |  9 | #########
All three (A &amp; B &amp; C)    |  9 | #########
None of three            |  5 | #####
Total across 8 disjoint regions = 120

=== 3. RBAC Bitmask Order Bug Demo (cuongthai.com hypothetical) ===
Safe  (Role | Custom) - Revoked: 111100 -&gt; ['read', 'comment', 'edit', 'publish']
Buggy (Role - Revoked) | Custom: 111110 -&gt; ['read', 'comment', 'edit', 'publish', 'delete']
Leaked permission: ['delete']</div>

<h3>🎯 Đề thi hay hỏi</h3>
<p><strong>Các dạng câu hỏi hay gặp trong PT1 &amp; Final Exam MAD101 cho phần Rosen 2.2:</strong></p>
<ul>
  <li><strong>Phân biệt tập rời nhau (disjoint) với phần bù (complement):</strong> Cho <code>U</code> và <code>P</code>, tìm <code>Q</code> sao cho <code>Q</code> rời nhau với <code>P</code> nhưng KHÔNG phải <code>Pᶜ</code>.</li>
  <li><strong>Tìm đẳng thức tập hợp SAI (Which statement is FALSE?):</strong> Cho 4 đẳng thức trộn lẫn Phân phối, Kết hợp, De Morgan, Phần bù — câu sai gần như luôn là đổi ngoặc trái phép giữa <code>∩</code> và <code>∪</code>!</li>
  <li><strong>Lực lượng tập con lồng nhau:</strong> Cho <code>C ⊆ B ⊆ A</code>, hỏi <code>|A ∪ B ∪ C|</code> hoặc <code>|A ∩ B ∩ C|</code>.</li>
  <li><strong>Phép toán tập hợp qua chuỗi bit trên bảng chữ cái <code>U = {a, …, j}</code>:</strong> Cho hai chuỗi 10 bit của <code>P</code> và <code>Q</code>, tìm <code>P ∩ Q</code>, <code>P ∪ Q</code>, <code>P − Q</code> hoặc <code>P ⊕ Q</code> rồi giải mã ra chữ cái.</li>
  <li><strong>Bao hàm – loại trừ (chia hết &amp; khảo sát):</strong> <em>"How many positive integers not exceeding N and divisible by a or b?"</em> (Có bao nhiêu số nguyên dương không vượt quá N chia hết cho a hoặc b?), <em>"between M and N inclusive, NOT divisible by both a and b"</em> (KHÔNG chia hết cho cả a và b), hoặc khảo sát 2–3 tập hỏi <em>"at least one"</em> (ít nhất một) / <em>"none"</em> (không cái nào).</li>
</ul>

<p><strong>6 câu trắc nghiệm kiểu đề FPTU thật (mọi đáp số đã kiểm bằng Python):</strong></p>
<ol>
  <li><strong>Cho <code>U = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10}</code> và <code>P = {2, 4, 6, 9}</code>. Tìm tập <code>Q</code> sao cho <code>Q</code> KHÔNG phải phần bù của <code>P</code>, nhưng <code>Q</code> và <code>P</code> rời nhau (disjoint).</strong><br>
  A. <code>{1, 3, 5, 7, 8, 10}</code> &nbsp;|&nbsp; B. <code>{1, 2, 5, 7}</code> &nbsp;|&nbsp; C. <code>{1, 3, 7, 10}</code> &nbsp;|&nbsp; D. <code>{3, 5, 8, 9}</code><br>
  <strong>Đáp án: C (<code>{1, 3, 7, 10}</code>).</strong> <em>Lời giải:</em> Tính <code>Pᶜ = {1, 3, 5, 7, 8, 10}</code>. Kiểm C: <code>{1, 3, 7, 10} ∩ {2, 4, 6, 9} = ∅</code> (rời nhau!) VÀ <code>{1, 3, 7, 10} ≠ Pᶜ</code> (thiếu <code>5, 8</code>). <em>Vì sao A là bẫy hấp dẫn:</em> A chính là <code>Pᶜ</code> — vi phạm điều kiện "KHÔNG phải phần bù"! B dính chung số <code>2</code>; D dính chung số <code>9</code>.</li>

  <li><strong>Cho <code>A, B, C</code> là các tập hợp bất kỳ. Phát biểu nào dưới đây là SAI (FALSE)?</strong><br>
  <code>(i) (A ∩ B) ∪ (A ∩ Bᶜ) = A</code> &nbsp;·&nbsp; <code>(ii) A − (B ∪ C) = (A − B) ∩ (A − C)</code> &nbsp;·&nbsp; <code>(iii) (A ∪ B) ∩ C = A ∪ (B ∩ C)</code> &nbsp;·&nbsp; <code>(iv) (A ∩ B)ᶜ = Aᶜ ∪ Bᶜ</code><br>
  A. <code>(i)</code> &nbsp;|&nbsp; B. <code>(iii)</code> &nbsp;|&nbsp; C. <code>(ii)</code> &nbsp;|&nbsp; D. <code>(iv)</code><br>
  <strong>Đáp án: B (<code>(iii)</code>).</strong> <em>Lời giải:</em> <code>(iii)</code> chuyển dấu ngoặc trái phép qua hai phép toán khác nhau <code>∪</code> và <code>∩</code>! Phản ví dụ: <code>A = {1}, B = ∅, C = ∅</code> cho <code>VT = {1} ∩ ∅ = ∅</code>, còn <code>VP = {1} ∪ ∅ = {1}</code>. Trong khi đó <code>(i)</code> đúng theo Phân phối + Phần bù (<code>A ∩ (B ∪ Bᶜ) = A ∩ U = A</code>), <code>(ii)</code> đúng theo De Morgan + Phân phối, còn <code>(iv)</code> chính là luật De Morgan! <em>Vì sao C là bẫy:</em> Nhiều bạn thấy <code>∪</code> biến thành <code>∩</code> ở <code>(ii)</code> tưởng sai, nhưng thực ra đó chính là dấu trừ kết hợp De Morgan (<code>(B ∪ C)ᶜ = Bᶜ ∩ Cᶜ</code>) nên <code>(ii)</code> ĐÚNG tuyệt đối!</li>

  <li><strong>Nếu <code>C ⊆ B</code> và <code>B ⊆ A</code>, thì lực lượng của <code>A ∩ B ∩ C</code> bằng:</strong><br>
  A. <code>|C|</code> &nbsp;|&nbsp; B. <code>|A|</code> &nbsp;|&nbsp; C. <code>|B|</code> &nbsp;|&nbsp; D. <code>|A| + |B| + |C|</code><br>
  <strong>Đáp án: A (<code>|C|</code>).</strong> <em>Lời giải:</em> Vì mọi phần tử của <code>C</code> đều nằm trong <code>B</code> và <code>A</code>, phần giao chung <code>A ∩ B ∩ C</code> chính là tập nhỏ nhất trong cùng <code>C</code>, nên <code>|A ∩ B ∩ C| = |C|</code>. (Ngược lại, nếu đề hỏi phép hợp <code>A ∪ B ∪ C</code> thì mới bằng tập lớn nhất <code>A</code> và có lực lượng <code>|A|</code>!) <em>Vì sao B là bẫy:</em> Thí sinh học tủ đáp án <code>|A|</code> từ câu phép hợp mà không để ý đề đổi dấu <code>∪</code> thành <code>∩</code>!</li>

  <li><strong>Cho <code>U = {a, b, c, d, e, f, g, h, i, j}</code>. Biết chuỗi bit biểu diễn <code>P</code> là <code>1011001101</code> và <code>Q</code> là <code>0110101011</code>. Tìm <code>P ∩ Q</code>.</strong><br>
  A. <code>{c, g, i}</code> &nbsp;|&nbsp; B. <code>{a, b, d, e, h, i}</code> &nbsp;|&nbsp; C. <code>{a, b, c, d, e, g, h, i, j}</code> &nbsp;|&nbsp; D. <code>{c, g, j}</code><br>
  <strong>Đáp án: D (<code>{c, g, j}</code>).</strong> <em>Lời giải:</em> Lấy AND từng cột dưới dãy <code>a b c d e f g h i j</code>: <code>1011001101 AND 0110101011 = 0010001001</code>. Các bit <code>1</code> ở vị trí số 3 (<code>c</code>), 7 (<code>g</code>) và 10 (<code>j</code>) → <strong><code>{c, g, j}</code></strong>! <em>Vì sao B, C là bẫy:</em> B là <code>P ⊕ Q</code> (XOR), C là <code>P ∪ Q</code> (OR), còn A lệch 1 vị trí ở đuôi (<code>i</code> thay vì <code>j</code>).</li>

  <li><strong>Có bao nhiêu số nguyên dương từ <code>1</code> đến <code>240</code> (tính cả hai đầu) chia hết cho <code>4</code> hoặc <code>6</code>?</strong><br>
  A. <code>60</code> &nbsp;|&nbsp; B. <code>80</code> &nbsp;|&nbsp; C. <code>90</code> &nbsp;|&nbsp; D. <code>100</code><br>
  <strong>Đáp án: B (<code>80</code>).</strong> <em>Lời giải:</em> <code>|D<sub>4</sub>| = ⌊240/4⌋ = 60</code>, <code>|D<sub>6</sub>| = ⌊240/6⌋ = 40</code>, và vì <code>lcm(4, 6) = 12</code> nên <code>|D<sub>4</sub> ∩ D<sub>6</sub>| = |D<sub>12</sub>| = ⌊240/12⌋ = 20</code>. Suy ra <code>|D<sub>4</sub> ∪ D<sub>6</sub>| = 60 + 40 − 20 = 80</code>. <em>Vì sao C (90) là bẫy số 1:</em> Lấy <code>4 × 6 = 24</code> thay vì <code>lcm(4, 6) = 12</code> sẽ tính ra <code>60 + 40 − 10 = 90</code>! D (<code>100</code>) quên trừ giao; A (<code>60</code>) trừ giao tới hai lần (<code>|D<sub>4</sub> ⊕ D<sub>6</sub>|</code>).</li>

  <li><strong>Khảo sát <code>100</code> sinh viên FPTU: <code>50</code> học môn <code>A</code>, <code>45</code> học <code>B</code>, <code>40</code> học <code>C</code>; <code>18</code> học <code>A &amp; B</code>, <code>15</code> học <code>A &amp; C</code>, <code>12</code> học <code>B &amp; C</code>; và <code>6</code> học cả ba môn. Hỏi có bao nhiêu sinh viên KHÔNG học môn nào trong <code>A, B, C</code>?</strong><br>
  A. <code>4</code> &nbsp;|&nbsp; B. <code>10</code> &nbsp;|&nbsp; C. <code>16</code> &nbsp;|&nbsp; D. <code>96</code><br>
  <strong>Đáp án: A (<code>4</code>).</strong> <em>Lời giải:</em> Trước hết tính số học ít nhất một môn: <code>|A ∪ B ∪ C| = 50 + 45 + 40 − 18 − 15 − 12 + 6 = 135 − 45 + 6 = 96</code>. Sau đó lấy tổng trừ đi: <code>100 − 96 = 4</code>. <em>Vì sao B, C, D là bẫy:</em> D (<code>96</code>) dừng sớm ở <code>|A ∪ B ∪ C|</code> mà quên lấy phần bù "KHÔNG học môn nào"; B (<code>10</code>) quên <code>+6</code>; C (<code>16</code>) viết nhầm <code>−6</code> thay vì <code>+6</code>!</li>
</ol>

<p><strong>Mẹo làm nhanh &amp; cách tự kiểm đáp số trong phòng thi:</strong></p>
<ul>
  <li><strong>Kiểm cận cho bao hàm – loại trừ:</strong> Luôn phải có <code>max(|A|, |B|) ≤ |A ∪ B| ≤ |A| + |B|</code> và <code>0 ≤ |A ∩ B| ≤ min(|A|, |B|)</code>. Nếu kết quả vượt tổng <code>|U|</code> hoặc nhỏ hơn một tập con, chắc chắn bạn đã viết nhầm dấu!</li>
  <li><strong>Mẹo kiểm đẳng thức trong 2 giây:</strong> Gặp câu "Which statement is FALSE?", thử ngay bộ tập siêu nhỏ (<code>A = {1}, B = ∅, C = {2}</code>) hoặc một bộ bit <code>(a, b, c)</code>. Chỉ cần lệch 1 trường hợp là kết luận SAI ngay!</li>
  <li><strong>Mẹo chuỗi bit không trượt cột:</strong> Viết chữ cái <code>a b c d e f g h i j</code> thẳng ngay trên hai chuỗi bit ngoài nháp, rồi kiểm chiều dài chuỗi kết quả bằng đúng <code>|U|</code>.</li>
  <li><strong>Cẩn thận cụm tiếng Anh "NOT divisible by BOTH a and b" (đề FE15):</strong> "KHÔNG chia hết cho CẢ 7 VÀ 11" nghĩa là <code>Tổng − |D<sub>7</sub> ∩ D<sub>11</sub>| = Tổng − |D<sub>lcm(7,11)</sub>|</code> (phần bù của phép giao), KHÔNG phải "không chia hết cho số nào trong 7 và 11" (<code>Tổng − |D<sub>7</sub> ∪ D<sub>11</sub>|</code>)! Đọc thật kỹ từ <strong>both</strong> (cả hai) vs. <strong>either/or</strong> (hoặc)!</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Phép toán tập hợp SQL trong PostgreSQL &amp; hệ thống báo cáo:</strong> Nhóm dữ liệu và backend hằng ngày dùng <code>UNION</code> (người dùng hoạt động trên Web HOẶC Mobile), <code>INTERSECT</code> (người VỪA xem khoá học VỪA làm quiz), và <code>EXCEPT</code> (người đã đăng ký TRỪ người đã hoàn thành onboarding — tìm phễu rơi rụng!). Biết rõ khi nào <code>UNION ALL</code> an toàn (vd hai phân vùng ngày rời nhau) giúp tăng tốc truy vấn rõ rệt vì bỏ được bước băm/sắp xếp khử trùng.</li>
  <li><strong>Phép toán tập hợp trong Node.js, Java và Python:</strong> Python hỗ trợ sẵn toán tử <code>|</code>, <code>&amp;</code>, <code>-</code>, <code>^</code> trực tiếp trên <code>set</code>. JavaScript/Node.js hiện đại (các phương thức ES2025 của <code>Set</code>) có <code>a.union(b)</code>, <code>a.intersection(b)</code>, <code>a.difference(b)</code>, <code>a.symmetricDifference(b)</code>. Trong Spring Boot/Java, <code>HashSet</code> dùng <code>addAll</code> (<code>∪</code>), <code>retainAll</code> (<code>∩</code>), <code>removeAll</code> (<code>−</code>) — nhớ rằng các hàm này sửa trực tiếp tập gốc (mutate in place), nên luôn tạo bản sao trước khi gọi!</li>
  <li><strong>Mặt nạ bit (bitmask) trong Linux, Discord API và RBAC:</strong> Nén tối đa 64 cờ quyền vào một số nguyên <code>BigInt</code>/<code>long</code> giúp backend cấp quyền (<code>mask | FLAG</code>), kiểm quyền (<code>(mask &amp; FLAG) !== 0</code>), thu hồi quyền (<code>mask &amp; ~FLAG</code>) và bật/tắt (<code>mask ^ FLAG</code>) chỉ trong một chu kỳ CPU.</li>
  <li><strong>Góc kẻ xấu / sự cố bảo mật — hai lỗi phép toán tập hợp tinh vi (tình huống giả định trên <code>cuongthai.com</code>, số liệu giả định):</strong>
    (1) <em>Lỗ hổng thứ tự phép toán trong phân quyền RBAC:</em> Giả sử <code>cuongthai.com</code> tính bộ quyền thực tế của một kiểm duyệt viên từ <code>RolePerms</code> (quyền theo vai trò), <code>CustomGrants</code> (quyền cấp riêng) và <code>RevokedPerms</code> (danh sách cấm khẩn cấp — mặt nạ 6 cờ giả định trong demo Python ở trên). Lập trình viên viết nhầm <code>(RolePerms − RevokedPerms) ∪ CustomGrants</code> thay vì <code>(RolePerms ∪ CustomGrants) − RevokedPerms</code>. Vì <code>−</code> và <code>∪</code> KHÔNG có tính kết hợp, quyền <code>delete</code> đã bị thu hồi nhưng nằm trong <code>CustomGrants</code> vẫn sống sót — giúp tài khoản bị chiếm quyền tiếp tục xoá bài viết! <strong>Cách phòng:</strong> Luôn trừ danh sách cấm (explicit deny) ở bước CUỐI CÙNG (<code>(AllowSet) − DenySet</code>) và viết unit test có phần tử trùng giữa cấp và cấm!
    (2) <em>Sập bộ lọc vì SQL <code>NOT IN</code> + <code>NULL</code>:</em> Giả sử một truy vấn lọc tài khoản hợp lệ viết <code>WHERE user_id NOT IN (SELECT user_id FROM suspended_accounts)</code>. Chỉ cần một lỗi dữ liệu chèn đúng một dòng có <code>user_id = NULL</code> vào bảng <code>suspended_accounts</code>, logic 3 giá trị của SQL làm câu truy vấn trả về <strong>0 dòng</strong> (sập tính năng — hoặc nếu dùng ngược trong kiểm tra chặn thì tạo lỗ hổng vượt kiểm soát!). <strong>Cách phòng:</strong> Ràng buộc <code>NOT NULL</code> cho khoá lọc và ưu tiên <code>EXCEPT</code> hoặc <code>NOT EXISTS</code> thay cho <code>NOT IN</code>.</li>
  <li><strong>Bản đồ liên kết chéo trên cuongthai.com:</strong> Học tiếp ngay <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-5-ham">Bài 2.5 (Hàm số)</a>, và nhớ học <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">Bài 6.2 (Nguyên lý đếm cơ bản)</a> trước PT1. Muốn đào sâu đại số quan hệ và phép toán tập hợp trong SQL, học tiếp môn Academy <a href="/academy/courses/introduction-to-databases">DBI202</a> và khoá thực hành <a href="/courses/postgresql">PostgreSQL</a>. Để làm chủ <code>set</code> trong Python, xem <a href="/courses/python/learn?lessonSlug=py-3-2-dict-set">Python · 3.2 Dict và set</a>; để luyện phỏng vấn với hash set và bitmask, xem <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-1-hash-map">DSA Interview · 1.1 Hash map và set</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-5-bit">DSA Interview · 1.4 Thao tác bit và bitmask</a> và môn Academy <a href="/academy/courses/data-structures-and-algorithms">CSD201</a>. Nguyên lý bao hàm – loại trừ cũng chính là Quy tắc cộng xác suất bạn sẽ gặp lại ở <a href="/academy/courses/statistics-and-probability">MAS291</a> và <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-1-4-tap-hop-logic">Math for ML · 1.4 Tập hợp, logic và chứng minh</a>.</li>
</ul>

<div class="callout warn"><strong>★ Nâng cao / ngoài giáo trình (không thi MAD101):</strong> Ba mở rộng cực hay từ Rosen 2.2 được dùng nhiều trong CS thật! (1) <strong>Đa tập (Multisets / Bags):</strong> Khác tập hợp thường, đa tập ghi nhớ <em>bội số (multiplicity)</em> của mỗi phần tử (vd <code>{a: 3, b: 1}</code> — đúng cách SQL <code>UNION ALL</code> và Python <code>collections.Counter</code> hoạt động!). Trong đa tập, phép hợp lấy <code>max</code> số lần xuất hiện, phép giao lấy <code>min</code>, còn phép cộng thì cộng số lần. (2) <strong>Tập mờ (Fuzzy sets — bài tập mở rộng Rosen 2.2):</strong> Thay vì chỉ thuộc (<code>1</code>) hoặc không thuộc (<code>0</code>), mỗi phần tử có độ thuộc liên tục trong đoạn <code>[0, 1]</code> (vd mức độ "cao" = 0.75), trong đó phần bù là <code>1 − μ(x)</code>, hợp là <code>max(μ<sub>A</sub>, μ<sub>B</sub>)</code>, giao là <code>min(μ<sub>A</sub>, μ<sub>B</sub>)</code>. (3) <strong>Bao hàm – loại trừ tổng quát cho <code>n</code> tập:</strong> <code>|A<sub>1</sub> ∪ … ∪ A<sub>n</sub>| = Σ|A<sub>i</sub>| − Σ|A<sub>i</sub> ∩ A<sub>j</sub>| + Σ|A<sub>i</sub> ∩ A<sub>j</sub> ∩ A<sub>k</sub>| − … + (−1)<sup>n+1</sup> |A<sub>1</sub> ∩ … ∩ A<sub>n</sub>|</code> — dấu đan xen liên tục tới bậc <code>n</code>!</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"SQL <code>UNION</code> và <code>UNION ALL</code> khác nhau thế nào, và vì sao điều này ảnh hưởng lớn tới hiệu năng?"</strong><br>
  <em>Trả lời ngắn gọn:</em> <code>UNION</code> thực hiện đúng phép hợp tập hợp <code>A ∪ B</code> nên phải loại bỏ các dòng trùng — buộc hệ quản trị CSDL tốn thêm CPU và RAM để sắp xếp (sort) hoặc băm (hash aggregate) toàn bộ kết quả. <code>UNION ALL</code> là hợp đa tập, giữ nguyên dòng trùng và trả dòng ngay lập tức. Hãy luôn chọn <code>UNION ALL</code> khi dữ liệu hai vế đã chắc chắn rời nhau hoặc không cần khử trùng.</li>
  <li><strong>"Vì sao câu SQL <code>WHERE id NOT IN (SELECT id FROM other_table)</code> đôi khi trả về 0 dòng một cách khó hiểu, và cách sửa là gì?"</strong><br>
  <em>Trả lời ngắn gọn:</em> Nếu truy vấn con chứa dù chỉ MỘT giá trị <code>NULL</code>, biểu thức <code>x NOT IN (a, NULL)</code> bung thành <code>x != a AND x != NULL</code>. Vì <code>x != NULL</code> ra <code>UNKNOWN</code> trong logic 3 giá trị của SQL nên cả mệnh đề không bao giờ thành <code>TRUE</code>, trả về 0 dòng. Cách sửa chuẩn: dùng <code>EXCEPT</code>, <code>NOT EXISTS</code>, hoặc lọc <code>WHERE id IS NOT NULL</code> trong truy vấn con.</li>
  <li><strong>"Cho hai mảng mã người dùng chưa sắp xếp độ dài <code>m</code> và <code>n</code>, làm sao tìm phần giao và hiệu đối xứng trong thời gian <code>O(m + n)</code>?"</strong><br>
  <em>Trả lời ngắn gọn:</em> Đưa mảng ngắn hơn vào một hash set (tốn <code>O(min(m, n))</code> bộ nhớ), rồi duyệt mảng còn lại để gom các phần tử có mặt trong set (phần giao <code>A ∩ B</code>) — hoặc chuyển cả hai thành hash set rồi tính <code>(A − B) ∪ (B − A)</code> (toán tử <code>A ^ B</code> trong Python) cho hiệu đối xứng. Mỗi lần tra cứu hash set tốn trung bình <code>O(1)</code>, nhanh hơn hẳn hai vòng lặp lồng <code>O(m · n)</code>!</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Tính tay trên giấy trước (4 phút):</strong> Cho <code>U = {1, 2, …, 10}</code>, <code>A = {1, 3, 4, 7, 9}</code> và <code>B = {2, 3, 5, 7, 8}</code>. Hãy tính <code>A ∪ B</code>, <code>A ∩ B</code>, <code>A − B</code>, <code>A ⊕ B</code> và <code>Aᶜ</code>.</li>
    <li><strong>Tính tay trên giấy trước (4 phút):</strong> Chứng minh <code>A − (B ∩ C) = (A − B) ∪ (A − C)</code> bằng CẢ HAI cách: biến đổi đại số 3 dòng (đổi <code>−</code> thành <code>∩ (·)ᶜ</code>, dùng De Morgan + Phân phối) VÀ kiểm đủ 8 dòng bảng thành viên.</li>
    <li><strong>Tính tay trên giấy trước (5 phút):</strong> (a) Có bao nhiêu số nguyên dương trong <code>{1, …, 180}</code> chia hết cho <code>4</code> hoặc <code>9</code>? (b) Cho <code>|X| = 40, |Y| = 35, |Z| = 30, |X ∩ Y| = 12, |X ∩ Z| = 10, |Y ∩ Z| = 8, |X ∩ Y ∩ Z| = 4</code>, tính <code>|X ∪ Y ∪ Z|</code>.</li>
    <li><strong>Tính tay rồi kiểm bằng Python (5 phút):</strong> Trên <code>U<sub>8</sub> = {a, b, c, d, e, f, g, h}</code>, cho <code>P = 11010010</code> và <code>Q = 10110101</code>. Tính chuỗi bit và tập phần tử của <code>P ∩ Q</code>, <code>P ∪ Q</code>, <code>P − Q</code> và <code>P ⊕ Q</code>. Sau đó viết một tệp Python ngắn dùng <code>set</code>, <code>itertools.product</code> và <code>math.lcm</code> để kiểm lại toàn bộ Bước 1–4!</li>
  </ol>
  <p><strong>Đạt khi:</strong> Đáp số tính tay và output Python của bạn khớp nhau từng con số: Bước 1 ra <strong><code>|A ∪ B| = 8</code> (<code>{1, 2, 3, 4, 5, 7, 8, 9}</code>), <code>A ∩ B = {3, 7}</code>, <code>A − B = {1, 4, 9}</code>, <code>A ⊕ B = {1, 2, 4, 5, 8, 9}</code>, <code>Aᶜ = {2, 5, 6, 8, 10}</code></strong>; Bước 2 khớp cả <strong><code>8/8</code></strong> dòng (<code>True</code>); Bước 3 ra <strong><code>60</code></strong> số chia hết cho 4 hoặc 9 và <strong><code>|X ∪ Y ∪ Z| = 79</code></strong>; Bước 4 ra <strong><code>P ∩ Q = 10010000 ({a, d})</code>, <code>P ∪ Q = 11110111 ({a, b, c, d, f, g, h})</code>, <code>P − Q = 01000010 ({b, g})</code>, <code>P ⊕ Q = 01100111 ({b, c, f, g, h})</code></strong>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Union (Hợp: A ∪ B) &amp; Intersection (Giao: A ∩ B)</span><span class="v">A ∪ B lấy phần tử thuộc A HOẶC B (ít nhất một); A ∩ B lấy phần tử thuộc CẢ A VÀ B.</span></div>
  <div class="kv"><span class="k">Difference (Hiệu: A − B) &amp; Complement (Phần bù: Aᶜ)</span><span class="v">A − B = A ∩ Bᶜ bỏ phần tử của B khỏi A (có thứ tự!); Aᶜ = U − A là mọi phần tử trong U ngoài A.</span></div>
  <div class="kv"><span class="k">Symmetric difference (Hiệu đối xứng: A ⊕ B)</span><span class="v">(A − B) ∪ (B − A) = (A ∪ B) − (A ∩ B): phần tử thuộc đúng một trong hai tập (bản sao của XOR).</span></div>
  <div class="kv"><span class="k">Disjoint sets (Tập rời nhau: A ∩ B = ∅)</span><span class="v">Hai tập không có phần tử chung — lưu ý rời nhau KHÔNG bắt buộc B = Aᶜ!</span></div>
  <div class="kv"><span class="k">Venn diagram (Sơ đồ Venn)</span><span class="v">Hình vẽ chia tập vũ trụ U thành 2<sup>k</sup> miền nguyên tử rời nhau (4 miền cho 2 tập, 8 miền cho 3 tập).</span></div>
  <div class="kv"><span class="k">Set identities &amp; Membership table (Đẳng thức &amp; Bảng thành viên)</span><span class="v">Các luật đại số tập hợp song song luật logic Chương 1, kiểm được từng dòng bằng bảng 0/1.</span></div>
  <div class="kv"><span class="k">Inclusion–Exclusion Principle (Nguyên lý bao hàm – loại trừ)</span><span class="v">|A ∪ B| = |A| + |B| − |A ∩ B| (2 tập) và công thức dấu đan xen + − + cho 3 tập để khử đếm trùng.</span></div>
  <div class="kv"><span class="k">Bitwise &amp; SQL set operators (Phép bit &amp; SQL tập hợp)</span><span class="v">OR/AND/XOR/NOT chạy phép toán tập hợp trong O(1) trên bitmask; SQL dùng UNION, INTERSECT, EXCEPT.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Nắm chắc 5 phép toán và các bẫy gốc:</strong> <code>∪</code> (OR), <code>∩</code> (AND), <code>−</code> (không giao hoán: <code>A − B = A ∩ Bᶜ</code>), <code>Aᶜ</code> (cần rõ <code>U</code>; Rosen viết <code>Ā</code>) và <code>⊕</code> (XOR, <code>|A ⊕ B| = |A| + |B| − 2|A ∩ B|</code>). Đừng bao giờ nhầm <em>rời nhau</em> (<code>Q ∩ P = ∅</code>) với <em>phần bù</em> (<code>Q = Pᶜ</code>)!</li>
  <li><strong>Đẳng thức tập hợp song sinh 1-đối-1 với logic Chương 1:</strong> Đổi <code>∪ ↔ ∨</code>, <code>∩ ↔ ∧</code>, <code>ᶜ ↔ ¬</code>, <code>∅ ↔ F</code>, <code>U ↔ T</code>. Ghi khắc bẫy đề số 1: <code>(A ∩ B) ∪ C ≠ A ∩ (B ∪ C)</code> — trộn <code>∩</code> và <code>∪</code> phải dùng <strong>Luật phân phối</strong>!</li>
  <li><strong>Thành thạo cả 3 cách chứng minh:</strong> Bảng thành viên (2<sup>k</sup> dòng 0/1 — cơ học, không trượt), biến đổi bảng luật (đổi <code>−</code> thành <code>∩ (·)ᶜ</code> đầu tiên!), và chứng minh hai chiều (chỉ ra <code>VT ⊆ VP</code> và <code>VP ⊆ VT</code>).</li>
  <li><strong>Bao hàm – loại trừ diệt lỗi đếm trùng:</strong> <code>|A ∪ B| = |A| + |B| − |A ∩ B|</code>, và với 3 tập luôn đan dấu <code>+ đơn − đôi + ba</code>. Trong bài đếm chia hết, phần giao LUÔN dùng <strong><code>lcm(a, b)</code></strong> (không phải <code>a · b</code>!).</li>
  <li><strong>Chuỗi bit biến đại số tập hợp thành lệnh CPU:</strong> Gióng <code>U</code> ngay trên hai chuỗi bit rồi chạy OR (<code>∪</code>), AND (<code>∩</code>), AND-NOT (<code>−</code>), NOT (<code>ᶜ</code>), hoặc XOR (<code>⊕</code>) từng cột.</li>
  <li><strong>SQL chính là lý thuyết tập hợp ứng dụng:</strong> <code>UNION</code> (tập hợp) vs. <code>UNION ALL</code> (đa tập), <code>INTERSECT</code>, <code>EXCEPT</code> — và luôn cảnh giác bẫy <code>NOT IN</code> gặp <code>NULL</code> trả về 0 dòng!</li>
</ul>

<a class="link-card" href="https://docs.python.org/3/library/stdtypes.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Python 3 — Kiểu tập hợp (set &amp; frozenset)</span><span class="lc-sub">Tra cứu nhanh các toán tử tập hợp | (hợp), &amp; (giao), - (hiệu) và ^ (hiệu đối xứng) trong thư viện chuẩn Python.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/sqlite3.html" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Python 3 — sqlite3 (SQL ngay trong thư viện chuẩn)</span><span class="lc-sub">Chạy thử trực tiếp UNION, UNION ALL, INTERSECT, EXCEPT và bẫy NOT IN + NULL bằng Python mà không cần cài server CSDL.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Giáo trình và bài tập miễn phí của MIT về đẳng thức tập hợp, chứng minh hai chiều và nguyên lý bao hàm – loại trừ.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAD101 — Luyện đề PT1 &amp; FE thật</span><span class="lc-sub">Đề trắc nghiệm tiếng Anh có tính giờ với đủ dạng tập rời nhau, đẳng thức sai, chuỗi bit và đếm số chia hết.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-5-ham">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo: 2.5 — Hàm số (đơn ánh, toàn ánh, song ánh, sàn &amp; trần)</span><span class="lc-sub">Bước tiếp từ tập hợp sang ánh xạ giữa các tập hợp: kiểm tra đơn/toàn/song ánh, hàm ngược, hợp thành và ⌊x⌋ / ⌈x⌉.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.5 — Functions: one-to-one, onto, bijections, inverses, composition, floor and ceiling|||2.5 — Hàm: đơn ánh, toàn ánh, song ánh, hàm ngược, hợp thành, sàn và trần",
      slug: "mad101-d2-5-ham",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Hàm số theo Rosen 2.3: nhận diện hàm, miền/đối miền/tập ảnh, đơn ánh/toàn ánh/song ánh trên ℤ vs ℝ, hàm ngược, hợp thành f∘g, sàn ⌊x⌋ trần ⌈x⌉, bài toán byte và Python kiểm chứng.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAD101 · Chapter 2 · Lesson 2.5 · Rosen 2.3 · FLM 2.3 (Sessions 9–14)</span>
<h2>Functions: one-to-one, onto, bijections, inverses, composition, floor and ceiling</h2>
<p class="lead">In <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-3-tap-hop-di-sau">Lesson 2.3</a> and <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-4-phep-toan-tap-hop">Lesson 2.4</a>, you built sets and combined them with operations. Now we connect one set to another using <strong>functions</strong> — the mathematical engine behind every pure function in TypeScript/Java, every database primary-key lookup, every reversible cipher, every hash table, and every pagination or byte-packing formula. While the quick video summary in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-2-2-ham-day">Lesson 2.2</a> introduces the headline terms, this lesson goes from zero to exam mastery on <strong>Kenneth Rosen Section 2.3</strong> (<em>Functions</em> — <strong>FLM Section 2.3, Sessions 9–14, CLO2</strong>). Sequences and summations follow in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-6-day-va-tong">Lesson 2.6</a>, and function-counting rules are covered in depth in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">Lesson 6.2</a> (tested on Progress Test 1!).</p>

<h3>1. What is a function? Domain, codomain, image, preimage and range</h3>
<p>Think of a function as a strict vending machine: you put in any valid input from set <code>A</code>, and the machine MUST output <strong>EXACTLY ONE</strong> result inside set <code>B</code>. No input is allowed to jam the machine (zero outputs), and no input is allowed to shoot out two conflicting answers at the same time (two outputs).</p>

<div class="formula"><span class="lbl">Definition of a Function (Rosen 2.3)</span>f : A → B<br>For EVERY a ∈ A, there is EXACTLY ONE b ∈ B such that f(a) = b.</div>

<p>Let us unpack every symbol, how to read it aloud, and its exact applicability conditions:</p>
<ul>
  <li><strong><code>f : A → B</code></strong> (read aloud: <em>"f maps A to B"</em> or <em>"f from A to B"</em>): declares a function named <code>f</code> whose inputs come from <code>A</code> and whose outputs land in <code>B</code>.</li>
  <li><strong><code>A</code> — Domain:</strong> the set of ALL allowed inputs. Every single element of <code>A</code> MUST have an output. <strong>FLM syllabus note:</strong> Rosen 2.3 briefly mentions <em>partial functions</em> (rules undefined at some inputs), which the FPTU MAD101 syllabus explicitly excludes. On MAD101 exams, "function" ALWAYS means a <strong>total function</strong> — if even ONE element in <code>A</code> has no output, the rule is <strong>NOT a function</strong>!</li>
  <li><strong><code>B</code> — Codomain:</strong> the declared target set where outputs are allowed to land (like a return type <code>number</code> in TypeScript or <code>int</code> in Java). Not every element of <code>B</code> has to be hit!</li>
  <li><strong><code>f(a) = b</code> — Image &amp; Preimage:</strong> <code>b</code> is the <strong>image</strong> of <code>a</code>, and <code>a</code> is a <strong>preimage</strong> of <code>b</code>. Notice the article: every <code>a</code> has <em>the</em> unique image <code>b</code>, whereas a single <code>b</code> can have zero, one, or many preimages!</li>
  <li><strong><code>f(A)</code> — Range (image of the domain):</strong> the set of ALL values in <code>B</code> that are ACTUALLY produced by at least one input in <code>A</code>: <code>Range(f) = f(A) = { f(a) | a ∈ A } ⊆ B</code>. More generally, for any subset <code>S ⊆ A</code>, the image of <code>S</code> is <code>f(S) = { f(s) | s ∈ S }</code>.</li>
  <li><strong>Multi-variable functions:</strong> A function's domain can be a Cartesian product from Lesson 2.3, such as <code>f : ℤ × ℤ → ℤ × ℤ</code> where each input is an ordered pair <code>(m, n)</code> — this exact format appears on real MAD101 Final Exams!</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Domain A</span><span class="lz-v">All valid inputs — EVERY element of <code>A</code> must send out <strong>exactly 1 arrow</strong>.</span></div>
  <div class="lz-layer"><span class="lz-k">Rule f(x)</span><span class="lz-v">The deterministic recipe that turns each <code>a ∈ A</code> into a single <code>b ∈ B</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Codomain B</span><span class="lz-v">The declared target pool (the "return type"). Some elements in <code>B</code> may receive 0 arrows, 1 arrow, or many arrows.</span></div>
  <div class="lz-layer"><span class="lz-k">Range f(A)</span><span class="lz-v">Only the elements of <code>B</code> that actually receive <strong>at least 1 arrow</strong>. Always satisfies <code>f(A) ⊆ B</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Graph of f</span><span class="lz-v">The set of ordered pairs <code>{ (a, b) ∈ A × B | f(a) = b }</code> — uniquely identifies the function.</span></div>
</div>

<p><strong>Everyday FPTU analogy:</strong> Let <code>A</code> be the set of students in your MAD101 class and <code>B = {0, 0.1, …, 10}</code> be possible final scores. The mapping <code>student → final MAD101 score</code> IS a function: every enrolled student gets exactly one final score, and two students are completely allowed to share the same score (say, <code>8.5</code>). By contrast, <code>student → courses taken this semester</code> is <strong>NOT a function</strong> to the set of single courses, because one student takes 5 courses at once (one input → 5 outputs!). And <code>student → scholarship amount</code> is NOT a function to positive numbers if some students receive no scholarship at all (missing output!).</p>

<p><strong>When is a formula NOT a valid function? (The 3 exam disqualifiers):</strong></p>
<ol>
  <li><strong>Division by zero inside the domain:</strong> <code>f : ℝ → ℝ, f(x) = 1 / (x² − 9)</code> fails at <code>x = 3</code> and <code>x = −3</code> (both live in <code>ℝ</code>).</li>
  <li><strong>Square root of a negative number inside the domain (when codomain is <code>ℝ</code>):</strong> <code>f : ℝ → ℝ, f(x) = √(x − 1)</code> fails for every <code>x &lt; 1</code> (e.g., <code>x = 0</code> gives <code>√(−1) ∉ ℝ</code>).</li>
  <li><strong>Multiple outputs for one input:</strong> <code>f : ℝ → ℝ, f(x) = ±√(x² + 9)</code> assigns TWO numbers (<code>+5</code> and <code>−5</code>) to <code>x = 4</code> — violating "exactly one output"! (By contrast, plain <code>√(x² + 9)</code> means the unique non-negative square root, and <code>x² + 9 ≥ 9 &gt; 0</code> everywhere on <code>ℝ</code>, so THAT one IS a valid function!)</li>
</ol>

<p><strong>"What if…?" — The domain rescue trick that wins exam points:</strong> What if we write <code>f : ℤ → ℝ, f(x) = 1 / (x² − 3)</code>? Students instinctively scream "division by zero!" — WAIT! Solve <code>x² − 3 = 0 ⇒ x = ±√3 ≈ ±1.732</code>. Is <code>±√3</code> an <strong>integer in <code>ℤ</code></strong>? <strong>NO!</strong> For EVERY integer <code>x ∈ ℤ</code>, <code>x²</code> is <code>0, 1, 4, 9, …</code>, NEVER <code>3</code>! Therefore the denominator is NEVER zero on <code>ℤ</code>, and <code>f : ℤ → ℝ, f(x) = 1 / (x² − 3)</code> <strong>IS a valid function</strong>! On <code>ℝ → ℝ</code> it fails, on <code>ℤ → ℝ</code> it succeeds!</p>

<p><strong>Adding, multiplying, and monotonicity of real-valued functions (Rosen 2.3):</strong> When <code>f₁, f₂ : A → ℝ</code> both map into <code>ℝ</code>, we define <code>(f₁ + f₂)(x) = f₁(x) + f₂(x)</code> and <code>(f₁ · f₂)(x) = f₁(x) · f₂(x)</code>. Also remember two super-useful monotonicity definitions for functions <code>f : A → ℝ</code> (with <code>A ⊆ ℝ</code>):</p>
<ul>
  <li><strong>Increasing:</strong> <code>∀x∀y (x &lt; y → f(x) ≤ f(y))</code> &nbsp;|&nbsp; <strong>Strictly increasing:</strong> <code>∀x∀y (x &lt; y → f(x) &lt; f(y))</code>.</li>
  <li><strong>Decreasing:</strong> <code>∀x∀y (x &lt; y → f(x) ≥ f(y))</code> &nbsp;|&nbsp; <strong>Strictly decreasing:</strong> <code>∀x∀y (x &lt; y → f(x) &gt; f(y))</code>.</li>
  <li><strong>Instant shortcut:</strong> Every <strong>strictly increasing</strong> or <strong>strictly decreasing</strong> function is AUTOMATICALLY <strong>one-to-one</strong> (because if <code>x ≠ y</code>, then either <code>x &lt; y</code> or <code>y &lt; x</code>, forcing <code>f(x) ≠ f(y)</code>!).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Ignoring the domain when checking "Is f a function?", or confusing codomain with range!</strong> Real MAD101 Final Exams deliberately put <code>f : ℤ → ℝ, f(x) = 1 / (x² − 2)</code> right next to <code>f : ℝ → ℝ, f(x) = 1 / (x − 2)</code>. Never judge a formula without reading <code>A → B</code> first! Check whether any bad point (zero denominator, negative under even root, output outside <code>B</code>) actually <em>belongs to the declared domain <code>A</code></em>. And remember: <code>codomain = B</code> (everything declared possible), whereas <code>range = f(A)</code> (only what is actually reached).</p></div>

<h3>2. One-to-one, onto and bijections — changing the domain changes the answer!</h3>
<p>Once you know <code>f : A → B</code> is a valid function (every input sends out exactly 1 arrow), we classify it by counting how many arrows <em>arrive</em> at each element of <code>B</code>. Notice how directly Rosen 2.3 writes these definitions using the quantifiers from <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-5-vi-tu-luong-tu">Lesson 1.5</a> and <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-6-luong-tu-long-nhau">Lesson 1.6</a>:</p>

<div class="formula"><span class="lbl">Three Core Function Types (Rosen 2.3)</span><strong>One-to-one (injective):</strong> &nbsp; ∀a ∈ A ∀b ∈ A ( f(a) = f(b) → a = b ) &nbsp; [equivalently: a ≠ b → f(a) ≠ f(b)]<br><strong>Onto (surjective):</strong> &nbsp; ∀y ∈ B ∃x ∈ A ( f(x) = y ) &nbsp; [equivalently: Range f(A) = Codomain B]<br><strong>Bijection (one-to-one correspondence):</strong> &nbsp; BOTH one-to-one AND onto</div>

<p><strong>Everyday FPTU analogy — Exam room seating:</strong> Imagine <code>A</code> = the students walking into an exam room at FPTU, <code>B</code> = the numbered seats in that room, and <code>f(student) = seat</code> (valid function = every student sits in exactly one seat):</p>
<ul>
  <li><strong>One-to-one (injective):</strong> <em>At most 1 student per seat</em> — no two students share the same seat! (Empty seats are allowed.)</li>
  <li><strong>Onto (surjective):</strong> <em>At least 1 student per seat</em> — EVERY seat in the room is occupied; zero empty seats! (Two students squeezing into one seat would still satisfy "onto".)</li>
  <li><strong>Bijection (one-to-one correspondence):</strong> <em>EXACTLY 1 student per seat</em> — no sharing, no empty seats! Students and seats match 1-for-1!</li>
</ul>

<p><strong>THE #1 RULE OF THIS LESSON — Same formula, different domain/codomain ⇒ DIFFERENT answer!</strong> Look closely at this comparison table (remember Rosen's convention: <strong><code>ℕ = {0, 1, 2, 3, …}</code></strong> includes <code>0</code>, and <strong><code>ℝ₊ = {x ∈ ℝ | x &gt; 0}</code></strong> is the positive reals):</p>
<table>
  <thead>
    <tr><th>Formula <code>f(x)</code></th><th><code>A → B</code></th><th>One-to-one?</th><th>Onto?</th><th>Bijection?</th><th>Why?</th></tr>
  </thead>
  <tbody>
    <tr><td><code>f(x) = 2x</code></td><td><code>ℤ → ℤ</code></td><td><strong>Yes</strong></td><td><strong>No</strong></td><td>No</td><td><code>2a = 2b ⇒ a = b</code>, but odd integers like <code>y = 3</code> need <code>x = 1.5 ∉ ℤ</code>!</td></tr>
    <tr><td><code>f(x) = 2x</code></td><td><code>ℝ → ℝ</code></td><td><strong>Yes</strong></td><td><strong>Yes</strong></td><td><strong>Yes</strong></td><td>For every real <code>y</code>, <code>x = y / 2 ∈ ℝ</code> hits <code>y</code> uniquely!</td></tr>
    <tr><td><code>f(x) = x + 1</code></td><td><code>ℕ → ℕ</code></td><td><strong>Yes</strong></td><td><strong>No</strong></td><td>No</td><td><code>ℕ = {0, 1, 2, …}</code>: range is <code>{1, 2, 3, …}</code> — misses <code>y = 0</code>!</td></tr>
    <tr><td><code>f(x) = x + 1</code></td><td><code>ℤ → ℤ</code></td><td><strong>Yes</strong></td><td><strong>Yes</strong></td><td><strong>Yes</strong></td><td>For every integer <code>y</code>, <code>x = y − 1 ∈ ℤ</code> hits <code>y</code> uniquely!</td></tr>
    <tr><td><code>f(x) = x²</code></td><td><code>ℝ → ℝ</code></td><td><strong>No</strong></td><td><strong>No</strong></td><td>No</td><td><code>f(2) = f(−2) = 4</code> (not 1-to-1); <code>y = −1</code> never reached (not onto).</td></tr>
    <tr><td><code>f(x) = x²</code></td><td><code>ℝ₊ → ℝ₊</code></td><td><strong>Yes</strong></td><td><strong>Yes</strong></td><td><strong>Yes</strong></td><td>Strictly increasing on <code>x &gt; 0</code>; every <code>y &gt; 0</code> has unique <code>x = √y &gt; 0</code>!</td></tr>
    <tr><td><code>f(x) = ⌊x / 2⌋</code></td><td><code>ℕ → ℕ</code></td><td><strong>No</strong></td><td><strong>Yes</strong></td><td>No</td><td><code>f(0) = f(1) = 0</code> (not 1-to-1), yet every <code>k ∈ ℕ</code> is hit by <code>x = 2k</code>!</td></tr>
  </tbody>
</table>

<p><strong>4-step decision workflow to test ANY function on an exam:</strong></p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Read <code>A → B</code></span><span class="lz-d">Lock in the exact domain <code>A</code> and codomain <code>B</code> (<code>ℤ</code> vs <code>ℕ</code> vs <code>ℝ</code> vs finite set). Confirm <code>f</code> is a valid total function first.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Test one-to-one</span><span class="lz-d">To PROVE: assume <code>f(a) = f(b)</code> and deduce <code>a = b</code> (or note strictly increasing/decreasing). To DISPROVE: give ONE pair <code>a ≠ b</code> in <code>A</code> with <code>f(a) = f(b)</code> (e.g., <code>f(0) = f(2) = 1</code> for <code>(1 − x)²</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Test onto</span><span class="lz-d">To PROVE: pick an arbitrary <code>y ∈ B</code>, solve <code>f(x) = y</code> for <code>x</code>, and verify <code>x ∈ A</code>. To DISPROVE: give ONE target <code>y ∈ B</code> with no solution in <code>A</code> (e.g., <code>y = 0</code> for <code>x + 1</code> on <code>ℕ</code>, or <code>y = 3</code> for <code>2x</code> on <code>ℤ</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Conclude bijection</span><span class="lz-d">Bijection ⟺ BOTH Step 2 AND Step 3 are Yes. For finite sets of EQUAL size <code>|A| = |B|</code>, one-to-one ⟺ onto ⟺ bijection!</span></div>
</div>

<p><strong>Size shortcuts for FINITE sets <code>|A| = m</code> and <code>|B| = n</code> (bridge to <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">Lesson 6.2</a>):</strong></p>
<ul>
  <li>If <code>m &gt; n</code> (more students than seats): <strong>ZERO</strong> one-to-one functions exist (Pigeonhole intuition: at least two students must share a seat!).</li>
  <li>If <code>m &lt; n</code> (fewer students than seats): <strong>ZERO</strong> onto functions exist (at least one seat stays empty!).</li>
  <li>If <code>m = n</code>: one-to-one ⟺ onto ⟺ bijection (proving one automatically proves the other!).</li>
  <li><strong>Counting preview (tested on PT1 &amp; FE — see Lesson 6.2 for full proofs):</strong> Total functions <code>A → B</code> = <code>n<sup>m</sup></code>; number of one-to-one functions (when <code>m ≤ n</code>) = <code>P(n, m) = n(n − 1)…(n − m + 1)</code> (and <code>0</code> if <code>m &gt; n</code>); number of bijections (when <code>m = n</code>) = <code>n!</code>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Assuming every linear function is a bijection, or forgetting <code>0 ∈ ℕ</code>!</strong> On <code>ℤ → ℤ</code>, <code>f(x) = 3x − 2</code> is NOT onto (only outputs integers congruent to <code>1 mod 3</code>, missing <code>0, 2, 3, …</code>). And on <code>ℕ → ℕ</code>, Rosen and FPTU exams define <strong><code>ℕ = {0, 1, 2, 3, …}</code></strong> (with <code>0</code>!). Always check whether <code>0</code> and <code>1</code> are hit — in real FE piecewise questions like <code>f : ℤ → ℕ</code>, the missing value is very often <code>1</code>!</p></div>

<h3>3. Inverse functions and composition — why order is everything</h3>
<p>Suppose you encrypt a message with a function <code>f</code> and want to decrypt it back to the original message, OR you run a data item through two processing stages in sequence. That brings us to the two most important operations ON functions: <strong>inverses</strong> and <strong>composition</strong>.</p>

<div class="formula"><span class="lbl">Inverse Function &amp; Composition (Rosen 2.3)</span><strong>Inverse (exists ⟺ f is a bijection):</strong> &nbsp; f⁻¹ : B → A, &nbsp; f⁻¹(b) = a ⟺ f(a) = b<br><strong>Identity check:</strong> &nbsp; (f⁻¹ ∘ f)(a) = a &nbsp; ∀a ∈ A &nbsp;&nbsp; and &nbsp;&nbsp; (f ∘ f⁻¹)(b) = b &nbsp; ∀b ∈ B<br><strong>Composition:</strong> &nbsp; For g : A → B and f : B → C, &nbsp; (f ∘ g) : A → C &nbsp; is defined by &nbsp; (f ∘ g)(a) = f( g(a) )<br><strong>Inverse of a composition (both bijections):</strong> &nbsp; (f ∘ g)⁻¹ = g⁻¹ ∘ f⁻¹</div>

<p><strong>Why does <code>f⁻¹</code> exist IF AND ONLY IF <code>f</code> is a bijection?</strong> Flip every arrow of <code>f : A → B</code> backward from <code>B</code> to <code>A</code>:</p>
<ul>
  <li>If <code>f</code> was <strong>NOT one-to-one</strong>, some <code>b ∈ B</code> had TWO incoming arrows (say from <code>a₁</code> and <code>a₂</code>). When you flip arrows backward, <code>b</code> now shoots TWO arrows out — <strong>NOT a function</strong>!</li>
  <li>If <code>f</code> was <strong>NOT onto</strong>, some <code>b ∈ B</code> had ZERO incoming arrows. When you flip arrows backward, <code>b</code> has ZERO outgoing arrows — <strong>NOT a function on <code>B</code></strong>!</li>
  <li>Only when every <code>b ∈ B</code> receives <strong>EXACTLY ONE</strong> incoming arrow (i.e., <code>f</code> is a <strong>bijection</strong>) do the reversed arrows form a valid function <code>f⁻¹ : B → A</code>!</li>
</ul>

<p><strong>How to compute <code>f⁻¹(y)</code> cleanly in 3 steps:</strong> (1) Verify <code>f : A → B</code> is a bijection; (2) Write <code>y = f(x)</code> and solve algebraically for <code>x</code> in terms of <code>y</code> (if a quadratic gives <code>±√…</code>, pick the sign that puts <code>x</code> inside domain <code>A</code>!); (3) Sanity-check by plugging a concrete number into <code>f(f⁻¹(y))</code> — you MUST get <code>y</code> back!</p>

<p><strong>Reading composition <code>f ∘ g</code> (read aloud: <em>"f composed with g"</em> or <em>"f circle g"</em>) — RIGHT TO LEFT!</strong> Look at the data pipeline:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Input</span><span class="lz-t">Start with <code>a ∈ A</code></span><span class="lz-d">The input sits on the far right in <code>(f ∘ g)(a) = f(g(a))</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 1</span><span class="lz-t">Apply inner function <code>g</code> FIRST</span><span class="lz-d">Compute intermediate output <code>b = g(a) ∈ B</code>. Check that <code>g(A) ⊆ domain(f)</code> — otherwise <code>f ∘ g</code> is NOT EVEN DEFINED!</span></div>
  <div class="lz-step"><span class="lz-k">Stage 2</span><span class="lz-t">Apply outer function <code>f</code> SECOND</span><span class="lz-d">Feed <code>b</code> into <code>f</code> to get the final result <code>c = f(b) = f(g(a)) ∈ C</code>.</span></div>
</div>

<p><strong>Everyday analogy — Socks &amp; Shoes (and why <code>f ∘ g ≠ g ∘ f</code> and <code>(f ∘ g)⁻¹ = g⁻¹ ∘ f⁻¹</code>):</strong> Let <code>g</code> = "put on socks" and <code>f</code> = "put on shoes". Doing <code>(f ∘ g)(foot) = f(g(foot))</code> means socks FIRST, shoes SECOND — normal! Reversing the order to <code>(g ∘ f)(foot)</code> puts shoes on first and tries to stretch socks over your shoes — completely different! And when you get home to undo the whole process (<code>(f ∘ g)⁻¹</code>), you MUST take off shoes FIRST (<code>f⁻¹</code>) and take off socks SECOND (<code>g⁻¹</code>), which is <strong><code>g⁻¹ ∘ f⁻¹</code></strong> — the order reverses!</p>

<p><strong>Preservation properties (handy for theory questions):</strong> If <code>f</code> and <code>g</code> are both one-to-one, then <code>f ∘ g</code> is one-to-one. If both are onto, then <code>f ∘ g</code> is onto. If both are bijections, then <code>f ∘ g</code> is a bijection with inverse <code>g⁻¹ ∘ f⁻¹</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Evaluating <code>(f ∘ g)(x)</code> left-to-right, or confusing <code>f⁻¹(x)</code> with <code>1 / f(x)</code>!</strong> Two of the most frequent careless mistakes on MAD101 exams: (1) Writing <code>(g ∘ f)(2026)</code> means apply <strong><code>f</code> FIRST</strong>, then <code>g</code>! Always immediately rewrite <code>(g ∘ f)(x)</code> as <code>g(f(x))</code> on scratch paper so your eyes see the parentheses. (2) The superscript <code>−1</code> in <code>f⁻¹(x)</code> means <strong>inverse function</strong>, NOT reciprocal <code>1 / f(x)</code>! For <code>f(x) = 4x − 7</code>, <code>f⁻¹(x) = (x + 7) / 4</code>, whereas <code>1 / f(x) = 1 / (4x − 7)</code> — totally unrelated!</p></div>

<h3>4. Floor ⌊x⌋ and ceiling ⌈x⌉ — negative traps and "how many bytes?"</h3>
<p>Computer science runs on discrete integers (bytes, memory pages, array indices, loop iterations), while calculations constantly produce fractions (<code>1005 / 8 = 125.625</code>). Rosen Section 2.3 introduces two indispensable rounding functions from <code>ℝ</code> to <code>ℤ</code>:</p>

<div class="formula"><span class="lbl">Floor, Ceiling &amp; Data-Sizing Formulas (Rosen 2.3)</span><strong>Floor ⌊x⌋</strong> (read "floor of x"): the LARGEST integer ≤ x &nbsp; (rounds DOWN toward −∞)<br><strong>Ceiling ⌈x⌉</strong> (read "ceiling of x"): the SMALLEST integer ≥ x &nbsp; (rounds UP toward +∞)<br><strong>Bytes needed for N bits:</strong> &nbsp; ⌈N / 8⌉ &nbsp; (integer-safe formula: (N + 7) // 8)<br><strong>Pages needed for N items, k per page:</strong> &nbsp; ⌈N / k⌉ &nbsp; (integer-safe: (N + k − 1) // k)<br><strong>Complete frames of F bits in T sec at R bps:</strong> &nbsp; ⌊(R · T) / F⌋</div>

<p><strong>Visual mnemonic for the symbols:</strong> Look at the little horizontal feet on the brackets! <strong><code>⌊x⌋</code></strong> has feet at the <strong>BOTTOM</strong> (the <em>floor</em>) — push <code>x</code> down to the nearest integer on the LEFT of the number line. <strong><code>⌈x⌉</code></strong> has bars at the <strong>TOP</strong> (the <em>ceiling</em>) — push <code>x</code> up to the nearest integer on the RIGHT of the number line. If <code>x</code> is already an integer, both leave it untouched: <code>⌊3⌋ = ⌈3⌉ = 3</code> and <code>⌊−4⌋ = ⌈−4⌉ = −4</code>.</p>

<p><strong>Useful Properties of Floor and Ceiling (Rosen Section 2.3 Table 1 for (1)–(4), plus common corollaries / Rosen exercises for (5)–(6), where <code>x ∈ ℝ</code>, <code>n ∈ ℤ</code>):</strong></p>
<table>
  <thead>
    <tr><th># &amp; Source</th><th>Identity</th><th>Condition &amp; intuition</th></tr>
  </thead>
  <tbody>
    <tr><td>(1a) · Table 1</td><td><code>⌊x⌋ = n ⟺ n ≤ x &lt; n + 1</code></td><td><code>n ∈ ℤ</code>; <code>x</code> sits in the half-open interval <code>[n, n + 1)</code>.</td></tr>
    <tr><td>(1b) · Table 1</td><td><code>⌈x⌉ = n ⟺ n − 1 &lt; x ≤ n</code></td><td><code>n ∈ ℤ</code>; <code>x</code> sits in the half-open interval <code>(n − 1, n]</code>.</td></tr>
    <tr><td>(1c) · Table 1</td><td><code>⌊x⌋ = n ⟺ x − 1 &lt; n ≤ x</code> &nbsp;·&nbsp; <code>⌈x⌉ = n ⟺ x ≤ n &lt; x + 1</code></td><td>Same inequalities solved for <code>n</code> instead of <code>x</code>.</td></tr>
    <tr><td>(2) · Table 1</td><td><code>x − 1 &lt; ⌊x⌋ ≤ x ≤ ⌈x⌉ &lt; x + 1</code></td><td>Holds for ALL <code>x ∈ ℝ</code>; floor and ceiling sandwich <code>x</code> within distance <code>&lt; 1</code>.</td></tr>
    <tr><td>(3) · Table 1</td><td><code>⌊−x⌋ = −⌈x⌉</code> &nbsp;·&nbsp; <code>⌈−x⌉ = −⌊x⌋</code></td><td>Negating flips the number line left↔right, swapping floor and ceiling!</td></tr>
    <tr><td>(4) · Table 1</td><td><code>⌊x + n⌋ = ⌊x⌋ + n</code> &nbsp;·&nbsp; <code>⌈x + n⌉ = ⌈x⌉ + n</code></td><td><strong>ONLY when <code>n ∈ ℤ</code> (an integer)!</strong> Shifting by an integer shifts the bracket cleanly.</td></tr>
    <tr><td>(5) · Corollary / Rosen exercise</td><td><code>⌊n / 2⌋ + ⌈n / 2⌉ = n</code> &nbsp;·&nbsp; <code>⌊(n + 1) / 2⌋ = ⌈n / 2⌉</code></td><td>Common corollary (not in Table 1). For every <code>n ∈ ℤ</code>: if <code>n = 2k</code> both are <code>k</code>; if <code>n = 2k + 1</code> they are <code>k</code> and <code>k + 1</code>.</td></tr>
    <tr><td>(6) · Corollary / Rosen exercise</td><td><code>⌊⌊x / m⌋ / n⌋ = ⌊x / (mn)⌋</code></td><td>Common corollary / Rosen 2.3 exercise (not in Table 1). For positive integers <code>m, n</code> (e.g., <code>⌊⌊x / 2⌋ / 3⌋ = ⌊x / 6⌋</code>).</td></tr>
  </tbody>
</table>

<p><strong>Why "how many bytes?" uses CEILING (<code>⌈ ⌉</code>) while "how many complete frames?" uses FLOOR (<code>⌊ ⌋</code>):</strong></p>
<ul>
  <li><strong>Storage / packing ("at least enough containers"):</strong> You have <code>1005</code> bits and each byte holds <code>8</code> bits. Dividing gives <code>1005 / 8 = 125.625</code>. Can you throw away the remaining <code>5</code> bits? NO! You MUST allocate one more byte to hold those <code>5</code> bits → <strong><code>⌈1005 / 8⌉ = 126</code> bytes</strong>! The exact same logic applies to network packets, memory blocks, and UI pagination (<code>137</code> lessons, <code>12</code> per page → <code>⌈137 / 12⌉ = 12</code> pages).</li>
  <li><strong>Capacity / throughput ("how many COMPLETE units fit"):</strong> A network link sends <code>500000</code> bits/second for <code>7</code> seconds (<code>3500000</code> bits total), and each complete frame requires <code>12000</code> bits. Dividing gives <code>3500000 / 12000 ≈ 291.6667</code>. The partial <code>0.6667</code> frame has NOT finished arriving yet, so only <strong><code>⌊3500000 / 12000⌋ = 291</code> complete frames</strong> made it through!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Two lethal floor/ceiling mistakes: NEGATIVE NUMBERS and SPLITTING SUMS!</strong> (1) On negative numbers, <strong><code>⌊−2.3⌋ = −3</code></strong> (NOT <code>−2</code>! Because <code>−3 &lt; −2.3 &lt; −2</code>, moving LEFT on the number line lands at <code>−3</code>!), and <strong><code>⌈−2.3⌉ = −2</code></strong> (NOT <code>−3</code>!). Watch out in code: <code>int(-2.3)</code> in Python and integer division <code>-17 / 4</code> in C/Java truncate TOWARD ZERO (giving <code>−2</code> and <code>−4</code>), whereas <code>math.floor(-2.3)</code> and Python's <code>-17 // 4</code> compute true mathematical floor (<code>−3</code> and <code>−5</code>)! (2) NEVER split <code>⌊x + y⌋</code> into <code>⌊x⌋ + ⌊y⌋</code> when neither is guaranteed to be an integer: for <code>x = y = 0.6</code>, <code>⌊0.6 + 0.6⌋ = ⌊1.2⌋ = 1</code>, but <code>⌊0.6⌋ + ⌊0.6⌋ = 0 + 0 = 0</code>!</p></div>

<h3>✍ Worked examples by hand</h3>

<p><strong>Example 1 (Basic — Identifying valid functions &amp; reading domain/codomain/range):</strong><br>
<strong>(1A)</strong> Which of the following is a valid function? <code>(i) f : ℝ → ℝ, f(x) = √(x − 1)</code> &nbsp;·&nbsp; <code>(ii) f : ℤ → ℝ, f(x) = 1 / (x² − 3)</code> &nbsp;·&nbsp; <code>(iii) f : ℝ → ℝ, f(x) = ±√(x² + 9)</code> &nbsp;·&nbsp; <code>(iv) f : ℝ → ℝ, f(x) = 1 / (x² − 9)</code>.<br>
<strong>(1B)</strong> Given <code>A = {1, 2, 3, 4}</code>, <code>B = {a, b, c, d, e}</code>, and <code>f = {(1, b), (2, a), (3, b), (4, d)}</code>, find <code>f(3)</code>, all preimages of <code>b</code> and <code>c</code>, the range <code>f(A)</code>, and <code>f({1, 4})</code>.</p>
<ul>
  <li><em>Pattern recognition:</em> Exam keyword <em>"Which of the following is a function?"</em> → check every rule against the 3 disqualifiers on its <strong>declared domain</strong>!</li>
  <li><em>Step-by-step (1A):</em>
    <br>– <code>(i)</code> Domain is <code>ℝ</code>. At <code>x = 0 ∈ ℝ</code>, <code>x − 1 = −1 &lt; 0</code>, so <code>√(−1) ∉ ℝ</code> → <strong>NOT a function</strong>.
    <br>– <code>(ii)</code> Domain is <code>ℤ</code>. Set denominator to zero: <code>x² − 3 = 0 ⇒ x = ±√3 ∉ ℤ</code>! No integer makes the denominator zero, and every integer produces a unique real number → <strong>VALID FUNCTION!</strong>
    <br>– <code>(iii)</code> At <code>x = 4</code>, <code>±√(16 + 9) = ±5</code> gives TWO outputs → <strong>NOT a function</strong>.
    <br>– <code>(iv)</code> Domain is <code>ℝ</code>. At <code>x = 3</code> and <code>x = −3</code> (both in <code>ℝ</code>), <code>x² − 9 = 0</code> → <strong>NOT a function</strong>.
    <br>→ Conclusion: Only <strong><code>(ii)</code></strong> is a valid function!</li>
  <li><em>Step-by-step (1B):</em>
    <br>– <code>f(3) =</code> <strong><code>b</code></strong>.
    <br>– Preimages of <code>b</code> = all <code>x ∈ A</code> with <code>f(x) = b</code> → <strong><code>{1, 3}</code></strong>. Preimages of <code>c</code> = <strong><code>∅</code></strong> (nothing maps to <code>c</code>).
    <br>– Range <code>f(A)</code> = <strong><code>{a, b, d}</code></strong> (strictly smaller than codomain <code>B = {a, b, c, d, e}</code>!).
    <br>– Image of subset <code>S = {1, 4}</code>: <code>f({1, 4}) = {f(1), f(4)} =</code> <strong><code>{b, d}</code></strong>.</li>
</ul>
<pre><code class="language-python">import math

print("=== Example 1A: Checking whether a rule is a valid function ===")

# Rule (i): f: R -&gt; R, f(x) = sqrt(x - 1)
test_i = 0.0
print("(i)  f: R -&gt; R, f(x) = sqrt(x - 1): at x = 0, x - 1 =", test_i - 1, "&lt; 0 -&gt; NOT a function on R")

# Rule (ii): f: Z -&gt; R, f(x) = 1 / (x^2 - 3)
zero_denom_z = [x for x in range(-1000, 1001) if x * x - 3 == 0]
samples_ii = [(x, round(1 / (x * x - 3), 4)) for x in [-2, -1, 0, 1, 2]]
print("(ii) f: Z -&gt; R, f(x) = 1 / (x^2 - 3): integer roots of x^2 - 3 = 0 -&gt;", zero_denom_z)
print("     Sample values (x, f(x)):", samples_ii, "-&gt; VALID function!")

# Rule (iii): f: R -&gt; R, f(x) = +-sqrt(x^2 + 9)
x_iii = 4
val_pos = math.sqrt(x_iii * x_iii + 9)
print(f"(iii) f: R -&gt; R, f(x) = +-sqrt(x^2 + 9): at x = {x_iii}, outputs are +{val_pos:.1f} and -{val_pos:.1f} -&gt; NOT a function (2 outputs)")

# Rule (iv): f: R -&gt; R, f(x) = 1 / (x^2 - 9)
zero_denom_iv = [x for x in range(-10, 11) if x * x - 9 == 0]
print("(iv) f: R -&gt; R, f(x) = 1 / (x^2 - 9): undefined at x =", zero_denom_iv, "-&gt; NOT a function on R")

print()
print("=== Example 1B: Domain, codomain, image, preimage, range ===")
domain = {1, 2, 3, 4}
codomain = {"a", "b", "c", "d", "e"}
f = {1: "b", 2: "a", 3: "b", 4: "d"}

img_of_3 = f[3]
preimages_of_b = sorted(x for x in domain if f[x] == "b")
preimages_of_c = sorted(x for x in domain if f[x] == "c")
range_f = sorted(set(f.values()))
image_of_subset = sorted({f[x] for x in {1, 4}})

print("Domain A   =", sorted(domain))
print("Codomain B =", sorted(codomain))
print("f(3) =", img_of_3)
print("Preimages of 'b' =", preimages_of_b)
print("Preimages of 'c' =", preimages_of_c)
print("Range f(A) =", range_f, "(strict subset of B:", set(range_f) &lt; codomain, ")")
print("Image of S = {1, 4}: f(S) =", image_of_subset)</code></pre>
<div class="out">=== Example 1A: Checking whether a rule is a valid function ===
(i)  f: R -&gt; R, f(x) = sqrt(x - 1): at x = 0, x - 1 = -1.0 &lt; 0 -&gt; NOT a function on R
(ii) f: Z -&gt; R, f(x) = 1 / (x^2 - 3): integer roots of x^2 - 3 = 0 -&gt; []
     Sample values (x, f(x)): [(-2, 1.0), (-1, -0.5), (0, -0.3333), (1, -0.5), (2, 1.0)] -&gt; VALID function!
(iii) f: R -&gt; R, f(x) = +-sqrt(x^2 + 9): at x = 4, outputs are +5.0 and -5.0 -&gt; NOT a function (2 outputs)
(iv) f: R -&gt; R, f(x) = 1 / (x^2 - 9): undefined at x = [-3, 3] -&gt; NOT a function on R

=== Example 1B: Domain, codomain, image, preimage, range ===
Domain A   = [1, 2, 3, 4]
Codomain B = ['a', 'b', 'c', 'd', 'e']
f(3) = b
Preimages of 'b' = [1, 3]
Preimages of 'c' = []
Range f(A) = ['a', 'b', 'd'] (strict subset of B: True )
Image of S = {1, 4}: f(S) = ['b', 'd']</div>

<p><strong>Example 2 (Intermediate → Exam level — One-to-one, onto, bijection on <code>ℤ</code> vs <code>ℝ</code> vs <code>ℕ</code> &amp; piecewise <code>ℤ → ℕ</code>):</strong><br>
<strong>(2A)</strong> Classify <code>f(x) = 3x − 2</code> on <code>ℤ → ℤ</code> versus on <code>ℝ → ℝ</code>.<br>
<strong>(2B)</strong> Classify <code>g(x) = x + 2</code> on <code>ℕ → ℕ</code> (<code>ℕ = {0, 1, 2, …}</code>) versus on <code>ℤ → ℤ</code>.<br>
<strong>(2C — FE style)</strong> Classify the piecewise function <code>h : ℤ → ℕ</code> defined by <code>h(n) = −2n</code> if <code>n ≤ 0</code>, and <code>h(n) = 2n + 3</code> if <code>n &gt; 0</code>.<br>
<strong>(2D)</strong> For <code>A = {1, 2, 3}</code> and <code>B = {a, b, c, d}</code>, how many total functions, one-to-one functions, and onto functions exist from <code>A</code> to <code>B</code>?<br>
<strong>(2E — FE style)</strong> Classify <code>f : ℤ → ℤ</code> defined by <code>f(x) = (1 − x)²</code>.</p>
<ul>
  <li><em>Step-by-step (2A):</em>
    <br>– One-to-one test: Suppose <code>3a − 2 = 3b − 2 ⇒ 3a = 3b ⇒ a = b</code>. Holds on BOTH <code>ℤ</code> and <code>ℝ</code>!
    <br>– Onto test: Solve <code>3x − 2 = y ⇒ x = (y + 2) / 3</code>.
    <br>– On <code>ℤ → ℤ</code>: pick <code>y = 0 ∈ ℤ</code> → <code>x = 2 / 3 ≈ 0.6667 ∉ ℤ</code>! So <strong>one-to-one ONLY, NOT onto, NOT a bijection</strong>!
    <br>– On <code>ℝ → ℝ</code>: for every <code>y ∈ ℝ</code>, <code>x = (y + 2) / 3 ∈ ℝ</code>! So it IS a <strong>bijection</strong>!</li>
  <li><em>Step-by-step (2B):</em> On <code>ℕ → ℕ</code>, <code>g(0) = 2, g(1) = 3, …</code> so <code>0</code> and <code>1</code> are never reached → <strong>one-to-one ONLY, NOT onto</strong>. On <code>ℤ → ℤ</code>, <code>x = y − 2 ∈ ℤ</code> works for every integer <code>y</code> → <strong>bijection</strong>!</li>
  <li><em>Step-by-step (2C):</em> Check the two branches of <code>h : ℤ → ℕ</code> separately!
    <br>– Branch 1 (<code>n ≤ 0</code>): <code>n = 0, −1, −2, −3, …</code> gives <code>h(n) = 0, 2, 4, 6, …</code> (all non-negative <strong>EVEN</strong> integers — strictly decreasing in <code>n</code>, no duplicates).
    <br>– Branch 2 (<code>n &gt; 0</code>): <code>n = 1, 2, 3, …</code> gives <code>h(n) = 5, 7, 9, …</code> (<strong>ODD</strong> integers <code>≥ 5</code> — strictly increasing in <code>n</code>, no duplicates).
    <br>– Can Branch 1 ever equal Branch 2? NEVER (even ≠ odd)! Therefore <code>h</code> is <strong>ONE-TO-ONE</strong>!
    <br>– Is every <code>y ∈ ℕ = {0, 1, 2, 3, 4, 5, …}</code> reached? Look at <code>y = 1</code> and <code>y = 3</code>: odd numbers below <code>5</code> are NEVER produced!
    <br>→ Conclusion: <strong><code>h</code> is one-to-one, but NOT onto</strong> (misses <code>1</code> and <code>3</code>).</li>
  <li><em>Step-by-step (2D):</em> <code>|A| = 3, |B| = 4</code>. Each of the <code>3</code> inputs has <code>4</code> choices → total functions = <code>4³ =</code> <strong><code>64</code></strong>. For one-to-one: <code>4 × 3 × 2 =</code> <strong><code>24</code></strong>. For onto: since <code>|A| = 3 &lt; 4 = |B|</code>, at least one element of <code>B</code> stays unhit → <strong><code>0</code></strong> onto functions!</li>
  <li><em>Step-by-step (2E):</em>
    <br>– One-to-one test: Check symmetric inputs around the vertex <code>x = 1</code>: <code>f(0) = (1 − 0)² = 1</code> and <code>f(2) = (1 − 2)² = (−1)² = 1</code>. Two distinct inputs (<code>0 ≠ 2</code>) produce the SAME output <code>1</code> → <strong>NOT one-to-one</strong>!
    <br>– Onto test: Try <code>y = 2 ∈ ℤ</code>: solving <code>(1 − x)² = 2</code> gives <code>1 − x = ±√2 ⇒ x = 1 ± √2 ∉ ℤ</code> (and no negative integer like <code>y = −1</code> is EVER reached because <code>(1 − x)² ≥ 0</code> for all <code>x ∈ ℤ</code>!) → <strong>NOT onto</strong>!
    <br>→ Conclusion: <code>f(x) = (1 − x)²</code> on <code>ℤ → ℤ</code> is <strong>NEITHER one-to-one NOR onto</strong>.</li>
</ul>
<pre><code class="language-python">import itertools
import math

print("=== Example 2A: f(x) = 3x - 2 on Z -&gt; Z vs R -&gt; R ===")
z_sample = list(range(-5, 6))
z_vals = [3 * x - 2 for x in z_sample]
print("f(x) = 3x - 2 for x in [-5..5]:", z_vals)
print("Injective on sample?:", len(set(z_vals)) == len(z_vals))
# Check y = 0 in Z
x_for_0 = (0 + 2) / 3
print(f"To hit y = 0: x = (0 + 2) / 3 = {x_for_0:.4f} (in Z? {x_for_0.is_integer()})")
print("Conclusion: on Z -&gt; Z, one-to-one ONLY (not onto); on R -&gt; R, BIJECTION!")

print()
print("=== Example 2B: g(x) = x + 2 on N -&gt; N vs Z -&gt; Z (N = {0, 1, 2, ...}) ===")
n_range_sample = [n + 2 for n in range(0, 8)]
print("g(N) starts with:", n_range_sample, "-&gt; misses 0 and 1! NOT onto N.")
print("On Z -&gt; Z: for any y in Z, x = y - 2 is in Z -&gt; BIJECTION!")

print()
print("=== Example 2C: Piecewise h: Z -&gt; N (exam style) ===")
def h(n):
    if n &lt;= 0:
        return -2 * n
    return 2 * n + 3

pairs = [(n, h(n)) for n in range(-5, 6)]
outputs = [y for _, y in pairs]
missing_in_0_to_10 = [y for y in range(0, 11) if y not in outputs]
print("Pairs (n, h(n)) for n in [-5..5]:", pairs)
print("All outputs distinct?:", len(set(outputs)) == len(outputs))
print("Outputs &lt;= 10 reached:", sorted(y for y in outputs if y &lt;= 10))
print("Elements of N in [0..10] NEVER reached:", missing_in_0_to_10)
print("Conclusion: h is ONE-TO-ONE, but NOT ONTO (misses 1 and 3).")

print()
print("=== Example 2D: Counting functions on finite sets ===")
A = [1, 2, 3]
B = ["a", "b", "c", "d"]
all_funcs = list(itertools.product(B, repeat=len(A)))
one_to_one = [fn for fn in all_funcs if len(set(fn)) == len(A)]
onto = [fn for fn in all_funcs if set(fn) == set(B)]
print(f"|A| = {len(A)}, |B| = {len(B)}")
print("Total functions |B|^|A| =", len(all_funcs))
print("One-to-one functions P(4, 3) =", len(one_to_one))
print("Onto functions =", len(onto))

print()
print("=== Example 2E: f(x) = (1 - x)^2 on Z -&gt; Z (exam style) ===")
def f2e(x):
    return (1 - x) ** 2

vals_2e = [(x, f2e(x)) for x in range(-2, 5)]
print("Pairs (x, (1 - x)^2) for x in [-2..4]:", vals_2e)
print(f"Collision for injectivity: f(0) = {f2e(0)} and f(2) = {f2e(2)} (0 != 2) -&gt; NOT one-to-one!")
x_pos, x_neg = 1 + math.sqrt(2), 1 - math.sqrt(2)
print(f"To hit y = 2: x = 1 +- sqrt(2) = {x_pos:.4f} or {x_neg:.4f} (in Z? {x_pos.is_integer()}); y = -1 is impossible since (1 - x)^2 &gt;= 0")
print("Conclusion: f(x) = (1 - x)^2 on Z -&gt; Z is NEITHER one-to-one NOR onto.")</code></pre>
<div class="out">=== Example 2A: f(x) = 3x - 2 on Z -&gt; Z vs R -&gt; R ===
f(x) = 3x - 2 for x in [-5..5]: [-17, -14, -11, -8, -5, -2, 1, 4, 7, 10, 13]
Injective on sample?: True
To hit y = 0: x = (0 + 2) / 3 = 0.6667 (in Z? False)
Conclusion: on Z -&gt; Z, one-to-one ONLY (not onto); on R -&gt; R, BIJECTION!

=== Example 2B: g(x) = x + 2 on N -&gt; N vs Z -&gt; Z (N = {0, 1, 2, ...}) ===
g(N) starts with: [2, 3, 4, 5, 6, 7, 8, 9] -&gt; misses 0 and 1! NOT onto N.
On Z -&gt; Z: for any y in Z, x = y - 2 is in Z -&gt; BIJECTION!

=== Example 2C: Piecewise h: Z -&gt; N (exam style) ===
Pairs (n, h(n)) for n in [-5..5]: [(-5, 10), (-4, 8), (-3, 6), (-2, 4), (-1, 2), (0, 0), (1, 5), (2, 7), (3, 9), (4, 11), (5, 13)]
All outputs distinct?: True
Outputs &lt;= 10 reached: [0, 2, 4, 5, 6, 7, 8, 9, 10]
Elements of N in [0..10] NEVER reached: [1, 3]
Conclusion: h is ONE-TO-ONE, but NOT ONTO (misses 1 and 3).

=== Example 2D: Counting functions on finite sets ===
|A| = 3, |B| = 4
Total functions |B|^|A| = 64
One-to-one functions P(4, 3) = 24
Onto functions = 0

=== Example 2E: f(x) = (1 - x)^2 on Z -&gt; Z (exam style) ===
Pairs (x, (1 - x)^2) for x in [-2..4]: [(-2, 9), (-1, 4), (0, 1), (1, 0), (2, 1), (3, 4), (4, 9)]
Collision for injectivity: f(0) = 1 and f(2) = 1 (0 != 2) -&gt; NOT one-to-one!
To hit y = 2: x = 1 +- sqrt(2) = 2.4142 or -0.4142 (in Z? False); y = -1 is impossible since (1 - x)^2 &gt;= 0
Conclusion: f(x) = (1 - x)^2 on Z -&gt; Z is NEITHER one-to-one NOR onto.</div>

<p><strong>Example 3 (Intermediate → Exam level — Inverse functions &amp; composition order, including 2-variable functions):</strong><br>
<strong>(3A)</strong> Find the inverse of (i) <code>f : ℝ → ℝ, f(x) = 4x − 7</code> and (ii) <code>h : ℝ₊ → ℝ₊, h(x) = x² + 2x</code> (where <code>ℝ₊ = (0, +∞)</code>).<br>
<strong>(3B)</strong> Let <code>f(x) = 2x + 3</code> and <code>g(x) = x² − 1</code> on <code>ℝ → ℝ</code>. Find <code>(f ∘ g)(x)</code>, <code>(g ∘ f)(x)</code>, and compare them at <code>x = 4</code>.<br>
<strong>(3C — FE style)</strong> Let <code>p, q : ℤ × ℤ → ℤ × ℤ</code> be <code>p(m, n) = (m + 2, n − 1)</code> and <code>q(m, n) = (2m − n, m + 3n)</code>. Compute <code>(p ∘ q)(2, 1)</code> and <code>(q ∘ p)(2, 1)</code>.</p>
<ul>
  <li><em>Step-by-step (3A):</em>
    <br>– (i) <code>f(x) = 4x − 7</code> is strictly increasing on <code>ℝ → ℝ</code> and onto <code>ℝ</code> (bijection). Set <code>y = 4x − 7 ⇒ 4x = y + 7 ⇒ x = (y + 7) / 4</code>. Thus <strong><code>f⁻¹(y) = (y + 7) / 4</code></strong>. Check at <code>x = 5</code>: <code>f(5) = 13</code>, <code>f⁻¹(13) = 20 / 4 = 5</code>!
    <br>– (ii) For <code>h(x) = x² + 2x</code> on <code>ℝ₊ → ℝ₊</code>: when <code>x &gt; 0</code>, both <code>x²</code> and <code>2x</code> are strictly increasing and positive, covering <code>(0, +∞)</code> → bijection! Complete the square:
    <br>&nbsp;&nbsp;<code>y = x² + 2x ⇒ y + 1 = x² + 2x + 1 = (x + 1)² ⇒ x + 1 = ±√(y + 1)</code>.
    <br>&nbsp;&nbsp;Because <code>x ∈ ℝ₊</code> requires <code>x &gt; 0</code> (so <code>x + 1 &gt; 1</code>), we MUST choose the <strong><code>+</code></strong> root: <strong><code>h⁻¹(y) = √(y + 1) − 1</code></strong>! Check at <code>y = 8</code>: <code>h⁻¹(8) = √9 − 1 = 2</code>, and <code>h(2) = 4 + 4 = 8</code>!</li>
  <li><em>Step-by-step (3B):</em>
    <br>– <code>(f ∘ g)(x) = f(g(x)) = 2(x² − 1) + 3 =</code> <strong><code>2x² + 1</code></strong>. At <code>x = 4</code>: <code>g(4) = 15 → f(15) =</code> <strong><code>33</code></strong>.
    <br>– <code>(g ∘ f)(x) = g(f(x)) = (2x + 3)² − 1 =</code> <strong><code>4x² + 12x + 8</code></strong>. At <code>x = 4</code>: <code>f(4) = 11 → g(11) =</code> <strong><code>120</code></strong>.
    <br>– Clearly <code>33 ≠ 120</code>, confirming <code>f ∘ g ≠ g ∘ f</code>!</li>
  <li><em>Step-by-step (3C):</em>
    <br>– <code>(p ∘ q)(2, 1) = p(q(2, 1))</code>: run <code>q</code> FIRST: <code>q(2, 1) = (2·2 − 1, 2 + 3·1) = (3, 5)</code>. Then run <code>p(3, 5) = (3 + 2, 5 − 1) =</code> <strong><code>(5, 4)</code></strong>!
    <br>– <code>(q ∘ p)(2, 1) = q(p(2, 1))</code>: run <code>p</code> FIRST: <code>p(2, 1) = (4, 0)</code>. Then run <code>q(4, 0) = (2·4 − 0, 4 + 0) =</code> <strong><code>(8, 4)</code></strong>!</li>
</ul>
<pre><code class="language-python">import math

print("=== Example 3A: Inverse functions ===")
# Linear bijection f: R -&gt; R
def f_lin(x):
    return 4 * x - 7

def f_lin_inv(y):
    return (y + 7) / 4

for x in [-3, 0, 2.5, 5]:
    y = f_lin(x)
    back = f_lin_inv(y)
    print(f"f({x}) = {y}, f_inv({y}) = {back}")

# Nonlinear bijection h: R+ -&gt; R+, h(x) = x^2 + 2x
def h(x):
    return x * x + 2 * x

def h_inv(y):
    return math.sqrt(y + 1) - 1

print()
for y in [3, 8, 15, 24]:
    x = h_inv(y)
    check = h(x)
    print(f"h_inv({y}) = {x:.4f}, h({x:.4f}) = {check:.4f}")

print()
print("=== Example 3B: Composition order matters (f o g vs g o f) ===")
def f(x):
    return 2 * x + 3

def g(x):
    return x * x - 1

for x in [-2, 0, 4]:
    fog = f(g(x))
    gof = g(f(x))
    print(f"x = {x:&gt;2}: (f o g)(x) = f({g(x):&gt;2}) = {fog:&gt;3}  |  (g o f)(x) = g({f(x):&gt;2}) = {gof:&gt;3}")

print()
print("=== Example 3C: Composition of 2-variable functions on Z x Z ===")
def p(pair):
    m, n = pair
    return (m + 2, n - 1)

def q(pair):
    m, n = pair
    return (2 * m - n, m + 3 * n)

inp = (2, 1)
print("Input =", inp)
print("q(2, 1) =", q(inp), "-&gt; (p o q)(2, 1) = p(q(2, 1)) =", p(q(inp)))
print("p(2, 1) =", p(inp), "-&gt; (q o p)(2, 1) = q(p(2, 1)) =", q(p(inp)))</code></pre>
<div class="out">=== Example 3A: Inverse functions ===
f(-3) = -19, f_inv(-19) = -3.0
f(0) = -7, f_inv(-7) = 0.0
f(2.5) = 3.0, f_inv(3.0) = 2.5
f(5) = 13, f_inv(13) = 5.0

h_inv(3) = 1.0000, h(1.0000) = 3.0000
h_inv(8) = 2.0000, h(2.0000) = 8.0000
h_inv(15) = 3.0000, h(3.0000) = 15.0000
h_inv(24) = 4.0000, h(4.0000) = 24.0000

=== Example 3B: Composition order matters (f o g vs g o f) ===
x = -2: (f o g)(x) = f( 3) =   9  |  (g o f)(x) = g(-1) =   0
x =  0: (f o g)(x) = f(-1) =   1  |  (g o f)(x) = g( 3) =   8
x =  4: (f o g)(x) = f(15) =  33  |  (g o f)(x) = g(11) = 120

=== Example 3C: Composition of 2-variable functions on Z x Z ===
Input = (2, 1)
q(2, 1) = (3, 5) -&gt; (p o q)(2, 1) = p(q(2, 1)) = (5, 4)
p(2, 1) = (4, 0) -&gt; (q o p)(2, 1) = q(p(2, 1)) = (8, 4)</div>

<p><strong>Example 4 (Exam level — Floor/ceiling with negatives, composition <code>g ∘ f</code>, and "how many bytes/packets/pages?"):</strong><br>
<strong>(4A)</strong> Compute <code>⌊x⌋</code>, <code>⌈x⌉</code>, and Python truncation <code>int(x)</code> for <code>x ∈ {3.7, 3.0, 0.2, −0.2, −2.3, −4.0}</code>.<br>
<strong>(4B — FE style)</strong> Given <code>f : ℝ → ℤ, f(x) = ⌊x / 2⌋</code> and <code>g : ℤ → ℤ, g(x) = ⌈x / 2⌉</code>, compute <code>(g ∘ f)(2026)</code> vs <code>(f ∘ g)(2026)</code>, plus <code>⌊0.5 + ⌈0.5⌉⌋</code> and <code>⌈⌊−2.4⌋ / 2⌉</code>.<br>
<strong>(4C — Rosen 2.3 data sizing)</strong> (i) How many bytes are required to encode <code>1000</code> bits and <code>1005</code> bits? (ii) A file of <code>1250</code> bytes is split into network packets carrying at most <code>48</code> bytes of payload each — how many packets are needed? (iii) A <code>500000</code> bps link runs for <code>7</code> seconds sending <code>12000</code>-bit frames — how many COMPLETE frames arrive? (iv) On <code>cuongthai.com</code> (hypothetical numbers), <code>137</code> lessons are paginated at <code>12</code> per page — how many pages exist?</p>
<ul>
  <li><em>Step-by-step (4A):</em> Remember left = floor, right = ceiling! For <code>x = −0.2</code>, <code>−1 &lt; −0.2 &lt; 0</code> ⇒ <strong><code>⌊−0.2⌋ = −1</code></strong>, <strong><code>⌈−0.2⌉ = 0</code></strong> (while <code>int(−0.2) = 0</code>!). For <code>x = −2.3</code>, <code>−3 &lt; −2.3 &lt; −2</code> ⇒ <strong><code>⌊−2.3⌋ = −3</code></strong>, <strong><code>⌈−2.3⌉ = −2</code></strong> (while <code>int(−2.3) = −2</code>!).</li>
  <li><em>Step-by-step (4B):</em>
    <br>– <code>(g ∘ f)(2026) = g(f(2026))</code>: first <code>f(2026) = ⌊2026 / 2⌋ = ⌊1013⌋ = 1013</code>; then <code>g(1013) = ⌈1013 / 2⌉ = ⌈506.5⌉ =</code> <strong><code>507</code></strong>!
    <br>– Reverse order <code>(f ∘ g)(2026) = f(g(2026))</code>: first <code>g(2026) = ⌈1013⌉ = 1013</code>; then <code>f(1013) = ⌊506.5⌋ =</code> <strong><code>506</code></strong>! (Order matters even with floor and ceiling!)
    <br>– Nested inside-out: <code>⌊0.5 + ⌈0.5⌉⌋ = ⌊0.5 + 1⌋ = ⌊1.5⌋ =</code> <strong><code>1</code></strong>.
    <br>– Negative nested: <code>⌈⌊−2.4⌋ / 2⌉ = ⌈−3 / 2⌉ = ⌈−1.5⌉ =</code> <strong><code>−1</code></strong> (be careful: <code>−2 &lt; −1.5 &lt; −1</code>, so ceiling is <code>−1</code>!).</li>
  <li><em>Step-by-step (4C):</em>
    <br>– (i) <code>1000</code> bits: <code>⌈1000 / 8⌉ = ⌈125⌉ =</code> <strong><code>125</code> bytes</strong>. <code>1005</code> bits: <code>⌈1005 / 8⌉ = ⌈125.625⌉ =</code> <strong><code>126</code> bytes</strong>.
    <br>– (ii) <code>⌈1250 / 48⌉ = ⌈26.0417⌉ =</code> <strong><code>27</code> packets</strong> (<code>26</code> full packets = <code>1248</code> bytes, plus <code>1</code> packet carrying the final <code>2</code> bytes!).
    <br>– (iii) Total bits = <code>500000 × 7 = 3500000</code> bits → complete frames = <code>⌊3500000 / 12000⌋ = ⌊291.6667⌋ =</code> <strong><code>291</code> complete frames</strong>.
    <br>– (iv) Pages = <code>⌈137 / 12⌉ = (137 + 12 − 1) // 12 = 148 // 12 =</code> <strong><code>12</code> pages</strong> (the last page displays <code>137 − 11 × 12 = 5</code> lessons).</li>
</ul>
<pre><code class="language-python">import math

print("=== Example 4A: Floor, ceiling, and int() on positive &amp; negative numbers ===")
print(f"{'x':&gt;6} | {'floor(x)':&gt;8} | {'ceil(x)':&gt;7} | {'int(x)':&gt;6} | {'floor(-x) == -ceil(x)':&gt;21}")
print("-" * 60)
for x in [3.7, 3.0, 0.2, -0.2, -2.3, -4.0]:
    fl = math.floor(x)
    ce = math.ceil(x)
    tr = int(x)
    identity_ok = math.floor(-x) == -math.ceil(x)
    print(f"{x:6.1f} | {fl:8d} | {ce:7d} | {tr:6d} | {str(identity_ok):&gt;21}")

print()
print("=== Example 4B: Nested floor/ceiling &amp; composition (exam style) ===")
def f_fl(x):
    return math.floor(x / 2)

def g_ce(x):
    return math.ceil(x / 2)

for val in [2025, 2026]:
    gf = g_ce(f_fl(val))
    fg = f_fl(g_ce(val))
    print(f"x = {val}: (g o f)({val}) = ceil(floor({val}/2)/2) = ceil({f_fl(val)}/2) = {gf}")
    print(f"x = {val}: (f o g)({val}) = floor(ceil({val}/2)/2) = floor({g_ce(val)}/2) = {fg}")

nested_1 = math.floor(0.5 + math.ceil(0.5))
nested_2 = math.ceil(math.floor(-2.4) / 2)
print("floor(0.5 + ceil(0.5)) =", nested_1)
print("ceil(floor(-2.4) / 2)  =", nested_2)

print()
print("=== Example 4C: How many bytes, packets, frames, and pages? ===")
for bits in [1000, 1005, 1000000]:
    bytes_needed = math.ceil(bits / 8)
    int_formula = (bits + 8 - 1) // 8
    print(f"{bits:&gt;7} bits -&gt; ceil({bits}/8) = {bytes_needed} bytes (integer formula: {int_formula})")

file_bytes = 1250
payload = 48
packets = math.ceil(file_bytes / payload)
last_packet_bytes = file_bytes - (packets - 1) * payload
print(f"File {file_bytes} bytes, {payload} bytes/packet -&gt; {packets} packets (last packet carries {last_packet_bytes} bytes)")

rate_bps = 500000
seconds = 7
frame_bits = 12000
frames = math.floor((rate_bps * seconds) / frame_bits)
print(f"Link {rate_bps} bps for {seconds}s, {frame_bits} bits/frame -&gt; {frames} complete frames")

total_lessons = 137
page_size = 12
total_pages = (total_lessons + page_size - 1) // page_size
last_page = total_lessons - (total_pages - 1) * page_size
print(f"Pagination: {total_lessons} items, {page_size}/page -&gt; {total_pages} pages (last page has {last_page} items)")</code></pre>
<div class="out">=== Example 4A: Floor, ceiling, and int() on positive &amp; negative numbers ===
     x | floor(x) | ceil(x) | int(x) | floor(-x) == -ceil(x)
------------------------------------------------------------
   3.7 |        3 |       4 |      3 |                  True
   3.0 |        3 |       3 |      3 |                  True
   0.2 |        0 |       1 |      0 |                  True
  -0.2 |       -1 |       0 |      0 |                  True
  -2.3 |       -3 |      -2 |     -2 |                  True
  -4.0 |       -4 |      -4 |     -4 |                  True

=== Example 4B: Nested floor/ceiling &amp; composition (exam style) ===
x = 2025: (g o f)(2025) = ceil(floor(2025/2)/2) = ceil(1012/2) = 506
x = 2025: (f o g)(2025) = floor(ceil(2025/2)/2) = floor(1013/2) = 506
x = 2026: (g o f)(2026) = ceil(floor(2026/2)/2) = ceil(1013/2) = 507
x = 2026: (f o g)(2026) = floor(ceil(2026/2)/2) = floor(1013/2) = 506
floor(0.5 + ceil(0.5)) = 1
ceil(floor(-2.4) / 2)  = -1

=== Example 4C: How many bytes, packets, frames, and pages? ===
   1000 bits -&gt; ceil(1000/8) = 125 bytes (integer formula: 125)
   1005 bits -&gt; ceil(1005/8) = 126 bytes (integer formula: 126)
1000000 bits -&gt; ceil(1000000/8) = 125000 bytes (integer formula: 125000)
File 1250 bytes, 48 bytes/packet -&gt; 27 packets (last packet carries 2 bytes)
Link 500000 bps for 7s, 12000 bits/frame -&gt; 291 complete frames
Pagination: 137 items, 12/page -&gt; 12 pages (last page has 5 items)</div>

<h3>🐍 Check it with Python</h3>
<p>Save the complete lab script below as <code>functions_lab.py</code> and run it in your terminal with <code>python3 functions_lab.py</code> (Mac/Linux) or <code>py functions_lab.py</code> (Windows). It builds three tools using pure Python standard library: (1) an automatic finite-function analyzer that checks validity, injectivity, surjectivity, bijectivity, and builds <code>f⁻¹</code> when it exists; (2) an automated tester checking 5 floor/ceiling identities (3 from Rosen Table 1 + 2 key corollaries) across 2,001 real numbers plus the sum-splitting counterexample; and (3) a real-world bug simulation comparing a non-injective short-link generator (<code>id % 1000</code>) against a 100% bijective modular encoder!</p>
<pre><code class="language-python">import math

print("=== 1. Finite Function Analyzer (injective / surjective / bijective / inverse) ===")

def analyze_function(name, domain, codomain, relation):
    print()
    print(f"--- {name} ---")
    # Step 1: check valid function (every x in domain has exactly 1 image in codomain)
    map_by_x = {x: [] for x in domain}
    for x, y in relation:
        if x in map_by_x:
            map_by_x[x].append(y)
    is_func = all(len(ys) == 1 and ys[0] in codomain for ys in map_by_x.values())
    if not is_func:
        print("Valid function?: NO")
        for x in sorted(domain):
            print(f"  {x} -&gt; {map_by_x[x]}")
        return

    mapping = {x: map_by_x[x][0] for x in domain}
    values = list(mapping.values())
    range_set = set(values)
    is_one_to_one = len(range_set) == len(domain)
    is_onto = range_set == set(codomain)
    is_bijection = is_one_to_one and is_onto

    for x in sorted(domain):
        print(f"  {x} ---&gt; {mapping[x]}")
    print(f"Valid function?: YES | Range = {sorted(range_set)}")
    print(f"One-to-one (injective)?:  {is_one_to_one}")
    print(f"Onto (surjective)?:       {is_onto}")
    print(f"Bijection?:               {is_bijection}")
    if is_bijection:
        inv = {y: x for x, y in mapping.items()}
        print("Inverse f^(-1):", {y: inv[y] for y in sorted(inv)})
    else:
        print("Inverse f^(-1): DOES NOT EXIST")

analyze_function("F1: One-to-one, NOT onto", [1, 2, 3], ["a", "b", "c", "d"],
                 [(1, "a"), (2, "c"), (3, "d")])
analyze_function("F2: Onto, NOT one-to-one", [1, 2, 3, 4], ["a", "b", "c"],
                 [(1, "a"), (2, "b"), (3, "b"), (4, "c")])
analyze_function("F3: Bijection (has inverse)", [1, 2, 3], ["a", "b", "c"],
                 [(1, "b"), (2, "c"), (3, "a")])
analyze_function("F4: NOT a function (1 maps to two outputs)", [1, 2, 3], ["a", "b", "c"],
                 [(1, "a"), (1, "b"), (2, "c"), (3, "a")])

print()
print("=== 2. Verifying Floor &amp; Ceiling Identities (Table 1 + corollaries) on 2001 points ===")
xs = [i / 100.0 for i in range(-1000, 1001)]
id1 = all(x - 1 &lt; math.floor(x) &lt;= x &lt;= math.ceil(x) &lt; x + 1 for x in xs)
id2 = all(math.floor(-x) == -math.ceil(x) and math.ceil(-x) == -math.floor(x) for x in xs)
id3 = all(math.floor(x + 5) == math.floor(x) + 5 and math.ceil(x - 3) == math.ceil(x) - 3 for x in xs)
id4 = all(math.floor(n / 2) + math.ceil(n / 2) == n for n in range(-500, 501))
id5 = all(math.floor(math.floor(x / 2) / 3) == math.floor(x / 6) for x in xs)
print("[Table 1]   x-1 &lt; floor(x) &lt;= x &lt;= ceil(x) &lt; x+1 :", id1)
print("[Table 1]   floor(-x) = -ceil(x) &amp; ceil(-x) = -floor(x):", id2)
print("[Table 1]   floor(x+n) = floor(x)+n &amp; ceil(x+n) = ceil(x)+n:", id3)
print("[Corollary] floor(n/2) + ceil(n/2) = n (for integer n):", id4)
print("[Corollary] floor(floor(x/2)/3) = floor(x/6):", id5)

x_ce, y_ce = 0.6, 0.6
print(f"Counterexample to floor(x+y) = floor(x)+floor(y): x={x_ce}, y={y_ce}")
print(f"  floor(x+y) = {math.floor(x_ce + y_ce)}, but floor(x)+floor(y) = {math.floor(x_ce) + math.floor(y_ce)}")

print()
print("=== 3. Real-world bug simulation: non-injective short URL vs bijective encoding ===")
# Bad shortener: h(id) = id % 1000 on IDs 1..1500
bad_codes = [i % 1000 for i in range(1, 1501)]
bad_collisions = len(bad_codes) - len(set(bad_codes))
print(f"Bad shortener id % 1000 on 1500 posts: collisions = {bad_collisions} (id=42 and id=1042 both -&gt; {42 % 1000})")

# Bijective encoding on Z_10000: E(x) = (7919 * x + 1234) % 10000 since gcd(7919, 10000) = 1
M = 10000
A_MULT = 7919
B_ADD = 1234
A_INV = pow(A_MULT, -1, M)
codes = [(A_MULT * x + B_ADD) % M for x in range(M)]
decoded_ok = all(((A_INV * (codes[x] - B_ADD)) % M) == x for x in range(M))
print(f"Bijective E(x) = (7919*x + 1234) mod 10000: unique codes = {len(set(codes))}/{M}, 100% reversible = {decoded_ok}")
print(f"  Sample: E(42) = {codes[42]}, E(1042) = {codes[1042]}, D({codes[42]}) = {(A_INV * (codes[42] - B_ADD)) % M}")</code></pre>
<div class="out">=== 1. Finite Function Analyzer (injective / surjective / bijective / inverse) ===

--- F1: One-to-one, NOT onto ---
  1 ---&gt; a
  2 ---&gt; c
  3 ---&gt; d
Valid function?: YES | Range = ['a', 'c', 'd']
One-to-one (injective)?:  True
Onto (surjective)?:       False
Bijection?:               False
Inverse f^(-1): DOES NOT EXIST

--- F2: Onto, NOT one-to-one ---
  1 ---&gt; a
  2 ---&gt; b
  3 ---&gt; b
  4 ---&gt; c
Valid function?: YES | Range = ['a', 'b', 'c']
One-to-one (injective)?:  False
Onto (surjective)?:       True
Bijection?:               False
Inverse f^(-1): DOES NOT EXIST

--- F3: Bijection (has inverse) ---
  1 ---&gt; b
  2 ---&gt; c
  3 ---&gt; a
Valid function?: YES | Range = ['a', 'b', 'c']
One-to-one (injective)?:  True
Onto (surjective)?:       True
Bijection?:               True
Inverse f^(-1): {'a': 3, 'b': 1, 'c': 2}

--- F4: NOT a function (1 maps to two outputs) ---
Valid function?: NO
  1 -&gt; ['a', 'b']
  2 -&gt; ['c']
  3 -&gt; ['a']

=== 2. Verifying Floor &amp; Ceiling Identities (Table 1 + corollaries) on 2001 points ===
[Table 1]   x-1 &lt; floor(x) &lt;= x &lt;= ceil(x) &lt; x+1 : True
[Table 1]   floor(-x) = -ceil(x) &amp; ceil(-x) = -floor(x): True
[Table 1]   floor(x+n) = floor(x)+n &amp; ceil(x+n) = ceil(x)+n: True
[Corollary] floor(n/2) + ceil(n/2) = n (for integer n): True
[Corollary] floor(floor(x/2)/3) = floor(x/6): True
Counterexample to floor(x+y) = floor(x)+floor(y): x=0.6, y=0.6
  floor(x+y) = 1, but floor(x)+floor(y) = 0

=== 3. Real-world bug simulation: non-injective short URL vs bijective encoding ===
Bad shortener id % 1000 on 1500 posts: collisions = 500 (id=42 and id=1042 both -&gt; 42)
Bijective E(x) = (7919*x + 1234) mod 10000: unique codes = 10000/10000, 100% reversible = True
  Sample: E(42) = 3832, E(1042) = 2832, D(3832) = 42</div>

<h3>🎯 What the exam asks</h3>
<p>Across real MAD101 Progress Test 1 and Final Exam papers at FPTU, function questions consistently appear in <strong>five classic formats</strong>:</p>
<ul>
  <li><strong>Valid-function test:</strong> <em>"Which of the following is a function?"</em> / <em>"Determine whether f is a function."</em> — mixes <code>ℤ → ℝ</code> and <code>ℝ → ℝ</code> with square roots, <code>±</code>, and rational denominators.</li>
  <li><strong>One-to-one / onto / bijection classification:</strong> piecewise functions <code>ℤ → ℕ</code>, floor/ceiling functions <code>ℕ → ℕ</code> (always with <code>ℕ = {0, 1, 2, …}</code>!), and quadratics like <code>(1 − x)²</code> on <code>ℤ → ℤ</code> (see Example 2E above).</li>
  <li><strong>Explicit inverse formula:</strong> <em>"Explicit the formula of g⁻¹ (if it exists)."</em> — often on restricted domains like <code>ℝ₊ → ℝ₊</code> where a quadratic or radical IS a bijection!</li>
  <li><strong>Function composition:</strong> <em>"Find g ∘ f(N)"</em> combining floor and ceiling, or <em>"Find f ∘ g(a, b)"</em> on <code>ℤ × ℤ → ℤ × ℤ</code>!</li>
  <li><strong>Counting one-to-one functions on finite sets:</strong> <em>"How many one-to-one functions are there from Y to X?"</em> — always simplify duplicate elements inside set literals from the inside out BEFORE counting (see Lesson 2.3 and Lesson 6.2!).
    <br><em>Quick worked mini-example:</em> Let <code>Y = {y, {z, z}, y}</code> and <code>X = {a, b, c, d}</code> (<code>|X| = 4</code>, just like Example 2D!). Inside the inner braces, <code>{z, z} = {z}</code> (duplicates collapse); at the outer level, the repeated <code>y</code> collapses too → <code>Y = {y, {z}}</code>, which has <strong><code>|Y| = 2</code></strong> distinct elements (NOT 3 or 4!). Therefore, the number of one-to-one functions <code>Y → X</code> is <strong><code>P(4, 2) = 4 · 3 = 12</code></strong> (compare with Example 2D where <code>|A| = 3</code> gave <code>P(4, 3) = 24</code>).</li>
</ul>

<p><strong>6 FPTU-style practice MCQs (every answer verified by Python):</strong></p>
<ol>
  <li><strong>Which of the following is a valid function?</strong><br>
  <code>(i) f : ℝ → ℝ, f(x) = √(x + 2)</code> &nbsp;·&nbsp; <code>(ii) f : ℤ → ℝ, f(x) = 1 / (x² − 5)</code> &nbsp;·&nbsp; <code>(iii) f : ℝ → ℝ, f(x) = ±√(x² + 1)</code> &nbsp;·&nbsp; <code>(iv) f : ℝ → ℝ, f(x) = 1 / (x − 5)</code><br>
  A. <code>(i)</code> &nbsp;|&nbsp; B. <code>(ii)</code> &nbsp;|&nbsp; C. <code>(iii)</code> &nbsp;|&nbsp; D. <code>(iv)</code><br>
  <strong>Answer: B (<code>(ii)</code>).</strong> <em>Solution:</em> Because <code>x² = 5</code> has NO integer solution (<code>±√5 ∉ ℤ</code>), the denominator <code>x² − 5</code> is NEVER zero on <code>ℤ</code>, so every integer maps to one unique real number. <em>Why the traps tempt students:</em> <code>(i)</code> fails at <code>x = −5</code> (negative under square root); <code>(iii)</code> outputs two values (<code>±</code>); <code>(iv)</code> divides by zero at <code>x = 5 ∈ ℝ</code>.</li>

  <li><strong>Let <code>ℕ = {0, 1, 2, …}</code> and define <code>f : ℤ → ℕ</code> by <code>f(n) = 2n</code> if <code>n ≥ 0</code>, and <code>f(n) = −2n + 1</code> if <code>n &lt; 0</code>. Choose the correct statement.</strong><br>
  A. <code>f</code> is one-to-one, but NOT onto &nbsp;|&nbsp; B. <code>f</code> is both one-to-one and onto (bijection) &nbsp;|&nbsp; C. <code>f</code> is onto, but NOT one-to-one &nbsp;|&nbsp; D. <code>f</code> is neither one-to-one nor onto<br>
  <strong>Answer: A (one-to-one, NOT onto).</strong> <em>Solution:</em> For <code>n ≥ 0</code> (<code>0, 1, 2, …</code>), <code>f(n) = 0, 2, 4, …</code> (all non-negative evens). For <code>n &lt; 0</code> (<code>−1, −2, −3, …</code>), <code>f(n) = 3, 5, 7, …</code> (odds <code>≥ 3</code>). No duplicates occur across or within branches ⇒ <strong>one-to-one</strong>. Yet <strong><code>1 ∈ ℕ</code> is NEVER hit</strong> ⇒ <strong>NOT onto</strong>! <em>Why B is the #1 trap:</em> Students assume "even branch + odd branch = all of <code>ℕ</code>" without checking <code>n = −1</code>! (Only changing <code>−2n + 1</code> to <code>−2n − 1</code> would hit <code>1</code> and make it a bijection!)</li>

  <li><strong>Let <code>ℕ = {0, 1, 2, …}</code>. Which of the following functions from <code>ℕ</code> to <code>ℕ</code> are ONTO?</strong><br>
  <code>(i) f(n) = ⌊n / 2⌋</code> &nbsp;·&nbsp; <code>(ii) g(n) = n + 3</code> &nbsp;·&nbsp; <code>(iii) h(n) = ⌈n − 1/3⌉</code><br>
  A. Only <code>(i)</code> &nbsp;|&nbsp; B. <code>(ii)</code> and <code>(iii)</code> &nbsp;|&nbsp; C. <code>(i)</code> and <code>(iii)</code> &nbsp;|&nbsp; D. All three <code>(i), (ii), (iii)</code><br>
  <strong>Answer: C (<code>(i)</code> and <code>(iii)</code>).</strong> <em>Solution:</em> For <code>(i)</code>, every <code>k ∈ ℕ</code> is hit by <code>n = 2k</code> since <code>⌊2k / 2⌋ = k</code> (onto!). For <code>(ii)</code>, <code>g(ℕ) = {3, 4, 5, …}</code> misses <code>0, 1, 2</code> (NOT onto!). For <code>(iii)</code>, since <code>n</code> is an integer, <code>n − 1 &lt; n − 1/3 ≤ n</code> so <code>⌈n − 1/3⌉ = n</code> for ALL <code>n ∈ ℕ</code> (the identity function — onto and bijective!). <em>Why A is a trap:</em> Students misread <code>⌈n − 1/3⌉</code> as shifting down by 1; plug in <code>n = 0</code>: <code>⌈−1/3⌉ = 0</code>!</li>

  <li><strong>Let <code>ℝ₊ = (0, +∞)</code> be the positive real numbers, and let <code>g : ℝ₊ → ℝ₊</code> be defined by <code>g(x) = x² + 4x</code>. Find the inverse function <code>g⁻¹(y)</code>.</strong><br>
  A. <code>g⁻¹</code> does not exist &nbsp;|&nbsp; B. <code>g⁻¹(y) = √(y + 4) + 2</code> &nbsp;|&nbsp; C. <code>g⁻¹(y) = √(y − 4) + 2</code> &nbsp;|&nbsp; D. <code>g⁻¹(y) = √(y + 4) − 2</code><br>
  <strong>Answer: D (<code>√(y + 4) − 2</code>).</strong> <em>Solution:</em> On <code>ℝ₊</code>, <code>g(x) = x² + 4x</code> is strictly increasing with range <code>(0, +∞) = ℝ₊</code>, so it IS a bijection! Complete the square: <code>y = x² + 4x ⇒ y + 4 = (x + 2)² ⇒ x + 2 = √(y + 4)</code> (positive root because <code>x &gt; 0</code>) ⇒ <strong><code>x = √(y + 4) − 2</code></strong>. Quick test at <code>y = 5</code>: <code>g⁻¹(5) = √9 − 2 = 1</code>, and <code>g(1) = 1 + 4 = 5</code>! <em>Why A &amp; B are traps:</em> A forgets that the domain was restricted to <code>ℝ₊</code> (not <code>ℝ</code>!); B gets the sign wrong (<code>g(5) = 45 ≠ 5</code>).</li>

  <li><strong>Given <code>f : ℝ → ℤ, f(x) = ⌊x / 2⌋</code> and <code>g : ℤ → ℤ, g(x) = ⌈x / 2⌉</code>, find <code>(g ∘ f)(2026)</code>.</strong><br>
  A. <code>506</code> &nbsp;|&nbsp; B. <code>507</code> &nbsp;|&nbsp; C. <code>505</code> &nbsp;|&nbsp; D. <code>508</code><br>
  <strong>Answer: B (<code>507</code>).</strong> <em>Solution:</em> Rewrite right-to-left: <code>(g ∘ f)(2026) = g(f(2026))</code>. First <code>f(2026) = ⌊2026 / 2⌋ = ⌊1013⌋ = 1013</code>. Second <code>g(1013) = ⌈1013 / 2⌉ = ⌈506.5⌉ =</code> <strong><code>507</code></strong>! <em>Why A (<code>506</code>) is the classic trap:</em> Evaluating left-to-right computes <code>f(g(2026)) = f(1013) = ⌊506.5⌋ = 506</code>!</li>

  <li><strong>Compute <code>⌈1005 / 8⌉ − ⌊−17 / 4⌋</code>.</strong><br>
  A. <code>121</code> &nbsp;|&nbsp; B. <code>130</code> &nbsp;|&nbsp; C. <code>131</code> &nbsp;|&nbsp; D. <code>129</code><br>
  <strong>Answer: C (<code>131</code>).</strong> <em>Solution:</em> First <code>1005 / 8 = 125.625</code> ⇒ <code>⌈1005 / 8⌉ = 126</code> (the bytes needed for 1005 bits!). Second <code>−17 / 4 = −4.25</code>, and since <code>−5 &lt; −4.25 &lt; −4</code>, <code>⌊−17 / 4⌋ = −5</code>! Finally, <code>126 − (−5) = 126 + 5 =</code> <strong><code>131</code></strong>! <em>Why B, D, A are traps:</em> B (<code>130</code>) truncates <code>−4.25</code> to <code>−4</code> instead of flooring to <code>−5</code>; D (<code>129</code>) ALSO uses floor <code>125</code> instead of ceiling <code>126</code>; A (<code>121</code>) adds instead of subtracting double-negative!</li>
</ol>

<p><strong>Exam speed tips &amp; self-checks:</strong></p>
<ul>
  <li><strong>Test small numbers immediately:</strong> For inverse formulas <code>g⁻¹(y)</code>, pick ONE easy number <code>x = 1</code>, compute <code>y = g(1)</code>, and plug <code>y</code> into all 4 options — any option that does NOT return <code>1</code> is eliminated in 5 seconds!</li>
  <li><strong>Always expand <code>∘</code> into parentheses:</strong> Turn <code>(g ∘ f)(x)</code> into <code>g(f(x))</code> before touching a single number.</li>
  <li><strong>Number-line check for negative floor/ceiling:</strong> Mentally place <code>−4.25</code> between <code>−5</code> (left = floor) and <code>−4</code> (right = ceiling). Never drop the decimal digits on a negative number!</li>
  <li><strong>Check <code>0</code> and <code>1</code> on <code>ℕ</code>:</strong> Whenever a question specifies <code>ℕ = {0, 1, 2, …}</code>, immediately check whether <code>y = 0</code> and <code>y = 1</code> have preimages.</li>
</ul>

<h3>How it works at a real company</h3>
<ul>
  <li><strong>Type signatures are literally <code>f : A → B</code>:</strong> In TypeScript (<code>function priceWithTax(vnd: number): number</code>) and Java (<code>Function&lt;User, UserDto&gt;</code>), parameter types are the <strong>domain</strong> and the return type is the <strong>codomain</strong>. Pure functions (same input ⇒ always same output, zero hidden state) obey the exact mathematical definition of a function, which is why React components and Redux reducers (pure functions that take the current app state plus an action and return the next state) are so easy to test and memoize (cache a function's output so repeated calls with the same input skip recomputing).</li>
  <li><strong>Encryption = Bijection; Hashing = Intentionally NOT a Bijection:</strong> Symmetric encryption like AES with a fixed key is a <strong>bijection</strong> on 128-bit blocks — it MUST be one-to-one and onto so decryption <code>D = E⁻¹</code> recovers the exact plaintext with zero ambiguity (learn deeply in <a href="/courses/applied-cryptography/learn?lessonSlug=crypto-4-1-block-cipher">Applied Cryptography · 4.1 Block Ciphers &amp; AES</a>). By contrast, a cryptographic hash like SHA-256 maps arbitrary-length messages into a finite 256-bit codomain: by the pigeonhole principle it CANNOT be one-to-one, and it is intentionally designed so finding a preimage is infeasible (<a href="/courses/applied-cryptography/learn?lessonSlug=crypto-2-1-tinh-chat">Applied Cryptography · 2.1 Hash Function Properties</a>).</li>
  <li><strong>Pagination &amp; chunking in Node.js and Spring Boot:</strong> Every paginated API (like listing lessons on <code>cuongthai.com</code>, hypothetical numbers) computes <code>totalPages = Math.ceil(totalItems / pageSize)</code> in JS or <code>Math.ceilDiv(totalItems, pageSize)</code> in Java 18+ (or integer-safe <code>(totalItems + pageSize - 1) / pageSize</code> to avoid float64 — 64-bit floating-point — rounding errors on huge IDs!).</li>
  <li><strong>Middleware pipelines are function composition <code>f ∘ g</code>:</strong> Express.js middlewares, Spring Security filter chains, and functional utilities (<code>compose</code> vs <code>pipe</code>) chain transformations together — and just like <code>f ∘ g ≠ g ∘ f</code>, putting <code>rateLimiter</code> BEFORE <code>authMiddleware</code> behaves completely differently from putting it AFTER!</li>
  <li><strong>Attacker's angle / real-world bug patterns (hypothetical scenarios on <code>cuongthai.com</code>, hypothetical numbers):</strong>
    (1) <em>Non-injective short codes ⇒ IDOR data leak (IDOR = Insecure Direct Object Reference, changing an ID in a URL to view another user's private data):</em> Suppose a junior developer creates short invoice/post links using <code>code = id % 1000</code> (our Python simulation above!). Once the site passes 1,000 records, <code>id = 42</code> and <code>id = 1042</code> collide on the same code <code>42</code> — overwriting links or exposing another user's private invoice! <strong>Defense:</strong> Use a true <strong>bijective encoding</strong> (or unguessable random tokens stored with a <code>UNIQUE</code> index) plus authorization checks on every lookup.
    (2) <em>Floor instead of ceiling in buffer/page allocation:</em> Computing <code>bytes = bits // 8</code> (floor) instead of <code>(bits + 7) // 8</code> (ceiling) allocates 1 byte too few whenever <code>bits</code> is not a multiple of 8, silently truncating trailing bits or causing out-of-bounds buffer writes in C/native modules — or dropping the final page of search results in a web UI!</li>
  <li><strong>Cross-course map on cuongthai.com:</strong> Continue right into <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-6-day-va-tong">Lesson 2.6 (Sequences &amp; Summations)</a>, and study <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">Lesson 6.2 (Basic Counting Principles)</a> before PT1. You will meet bijections again in modular hashing/ciphers (<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d4-6-ung-dung-dong-du">Lesson 4.6</a>) and graph isomorphism. To build practical skills with functions in code and ML, explore <a href="/courses/python/learn?lessonSlug=py-2-1-ham">Python · 2.1 Functions &amp; Parameters</a>, <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-1-2-ham-so">Math for ML · 1.2 Functions as Machines &amp; Composition</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-1-hash-map">DSA Interview · 1.1 Hash Map &amp; Set</a>, and Academy courses <a href="/academy/courses/data-structures-and-algorithms">CSD201</a> and <a href="/academy/courses/introduction-to-databases">DBI202</a>.</li>
</ul>

<div class="callout warn"><strong>★ Advanced / outside MAD101 syllabus (NOT on exams):</strong> Two fascinating extensions from Rosen 2.3–2.5: (1) <strong>Bijections &amp; sizes of infinity (Cantor):</strong> Two infinite sets are defined to have the <em>same cardinality</em> if a <strong>bijection</strong> exists between them! As hinted in Lesson 2.2, <code>ℤ</code> and <code>ℕ</code> have the EXACT same size via the bijection <code>f(n) = 2n</code> (for <code>n ≥ 0</code>) and <code>f(n) = −2n − 1</code> (for <code>n &lt; 0</code>) — even though <code>ℕ</code> looks like "half" of <code>ℤ</code>! Even the rationals <code>ℚ</code> are countable, whereas Georg Cantor proved NO function <code>ℕ → ℝ</code> can ever be onto (<code>ℝ</code> is a strictly larger infinity!). (2) <strong>Partial functions (Rosen 2.3 — excluded from FLM):</strong> A partial function <code>f : A ⇀ B</code> is allowed to be undefined on some inputs (like <code>1 / x</code> at <code>x = 0</code> or <code>Map.get(key)</code> when a key is missing). Modern languages turn partial functions back into safe total functions by widening the codomain to <code>B ∪ {null}</code>, <code>Optional&lt;B&gt;</code> in Java, or <code>B | undefined</code> in TypeScript!</div>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"From a mathematical perspective, why can AES encryption be decrypted while SHA-256 hashing cannot?"</strong><br>
  <em>Short answer:</em> For any fixed key, AES is a <strong>bijection</strong> (both one-to-one and onto) on 128-bit blocks, so a unique inverse function <code>AES⁻¹</code> exists. SHA-256 maps an infinite domain (all byte strings) into a finite 256-bit codomain, so it is NOT one-to-one (collisions mathematically exist) and is engineered to be computationally one-way (no practical preimage recovery).</li>
  <li><strong>"How do you compute the total number of pages for <code>N</code> records with <code>k</code> items per page without floating-point inaccuracy?"</strong><br>
  <em>Short answer:</em> Mathematically it is the ceiling <code>⌈N / k⌉</code>. For positive integers, use integer arithmetic <strong><code>(N + k − 1) // k</code></strong> (in Python) or <code>Math.ceilDiv(N, k)</code> (in Java 18+). Unlike <code>Math.ceil(N / k)</code>, integer ceiling never suffers from precision loss under IEEE-754 float64 (the standard 64-bit floating-point format used by JS/Python/Java, which represents integers accurately only up to 2<sup>53</sup> ≈ 9 × 10<sup>15</sup>) when <code>N</code> is very large (e.g., 64-bit counters).</li>
  <li><strong>"In JavaScript/functional programming, what is the difference between <code>compose(f, g)(x)</code> and <code>pipe(f, g)(x)</code>?"</strong><br>
  <em>Short answer:</em> <code>compose(f, g)(x)</code> matches mathematical composition <code>(f ∘ g)(x) = f(g(x))</code> — executing <strong>right to left</strong> (<code>g</code> first, then <code>f</code>). <code>pipe(f, g)(x)</code> executes <strong>left to right</strong> (<code>g(f(x))</code>), which many developers find easier to read as a top-down data pipeline.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Solve on paper first (4 min):</strong> Compare <code>f : ℤ → ℤ, f(x) = 2x + 5</code> versus <code>g : ℝ → ℝ, g(x) = 2x + 5</code>. Which one is onto? Which one is a bijection? Write the inverse formula for the bijective one.</li>
    <li><strong>Solve on paper first (4 min):</strong> Given <code>f(x) = 3x − 2</code> and <code>g(x) = x² + 1</code> on <code>ℝ → ℝ</code>, compute BOTH <code>(f ∘ g)(3)</code> and <code>(g ∘ f)(3)</code>.</li>
    <li><strong>Solve on paper first (4 min):</strong> Compute <code>⌊−3.7⌋</code>, <code>⌈−3.7⌉</code>, <code>⌊0.5 + ⌈0.5⌉⌋</code>, and the minimum number of bytes needed to store <code>2029</code> bits.</li>
    <li><strong>Check with Python (5 min):</strong> Given finite sets <code>A = {1, 2, 3, 4}</code>, <code>B = {w, x, y, z}</code> and mapping <code>f = {1: 'y', 2: 'w', 3: 'z', 4: 'x'}</code>, write a short Python script to verify Steps 1–3 AND check whether <code>f</code> is one-to-one, onto, bijective, and print its inverse <code>f⁻¹</code>!</li>
  </ol>
  <p><strong>Done when:</strong> Your paper answers and Python output match every value: Step 1 shows <code>f</code> on <code>ℤ → ℤ</code> is <strong>one-to-one ONLY</strong> (for <code>y = 0</code>, <code>x = −2.5 ∉ ℤ</code>), while <code>g</code> on <code>ℝ → ℝ</code> is a <strong>bijection</strong> with <strong><code>g⁻¹(y) = (y − 5) / 2</code></strong>; Step 2 gives <strong><code>(f ∘ g)(3) = 28</code></strong> and <strong><code>(g ∘ f)(3) = 50</code></strong>; Step 3 gives <strong><code>⌊−3.7⌋ = −4</code>, <code>⌈−3.7⌉ = −3</code>, <code>⌊0.5 + ⌈0.5⌉⌋ = 1</code>, <code>⌈2029 / 8⌉ = 254</code> bytes</strong>; Step 4 reports <strong><code>injective=True, onto=True, bijection=True</code></strong> with <strong><code>f⁻¹ = {'w': 2, 'x': 4, 'y': 1, 'z': 3}</code></strong>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Function (f : A → B)</span><span class="v">A rule assigning every element a ∈ A to EXACTLY ONE element f(a) ∈ B (no missing outputs, no split outputs).</span></div>
  <div class="kv"><span class="k">Domain, Codomain &amp; Range</span><span class="v">Domain = allowed inputs A; Codomain = declared target set B; Range = actual outputs f(A) ⊆ B.</span></div>
  <div class="kv"><span class="k">Image &amp; Preimage</span><span class="v">If f(a) = b, then b is the unique image of a, and a is a preimage of b.</span></div>
  <div class="kv"><span class="k">One-to-one (Injective)</span><span class="v">Distinct inputs always give distinct outputs: f(a) = f(b) → a = b (at most 1 arrow hits each b ∈ B).</span></div>
  <div class="kv"><span class="k">Onto (Surjective)</span><span class="v">Every element of B is reached: ∀y ∈ B ∃x ∈ A (f(x) = y), equivalently Range = Codomain.</span></div>
  <div class="kv"><span class="k">Bijection &amp; Inverse (f⁻¹)</span><span class="v">Both one-to-one and onto; the inverse function f⁻¹ : B → A exists IF AND ONLY IF f is a bijection.</span></div>
  <div class="kv"><span class="k">Composition (f ∘ g)</span><span class="v">(f ∘ g)(a) = f(g(a)) — evaluated RIGHT TO LEFT (g first, then f); requires g(A) ⊆ domain(f), and f ∘ g ≠ g ∘ f.</span></div>
  <div class="kv"><span class="k">Floor ⌊x⌋ &amp; Ceiling ⌈x⌉</span><span class="v">⌊x⌋ rounds DOWN toward −∞ (⌊−2.3⌋ = −3); ⌈x⌉ rounds UP toward +∞ (⌈−2.3⌉ = −2; bytes = ⌈bits / 8⌉).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Check the domain FIRST before calling any rule a function:</strong> Every <code>a ∈ A</code> must produce ONE output in <code>B</code>. Watch for division by zero, negative square roots, and <code>±</code> — remember <code>1 / (x² − 3)</code> fails on <code>ℝ</code> but IS a valid function on <code>ℤ</code>!</li>
  <li><strong>Changing domain or codomain changes one-to-one/onto conclusions:</strong> <code>3x − 2</code> is a bijection on <code>ℝ → ℝ</code> yet NOT onto on <code>ℤ → ℤ</code>; <code>x + 2</code> is a bijection on <code>ℤ → ℤ</code> yet NOT onto on <code>ℕ → ℕ</code> (with <code>0 ∈ ℕ</code>).</li>
  <li><strong>An inverse <code>f⁻¹</code> exists IF AND ONLY IF <code>f</code> is a bijection:</strong> Never confuse <code>f⁻¹(x)</code> with <code>1 / f(x)</code>, and always plug one test number into <code>f(f⁻¹(y))</code> to verify!</li>
  <li><strong>Composition <code>(f ∘ g)(a) = f(g(a))</code> runs RIGHT TO LEFT:</strong> Apply <code>g</code> first, then <code>f</code>; order matters (<code>f ∘ g ≠ g ∘ f</code>), and undoing reverses order: <code>(f ∘ g)⁻¹ = g⁻¹ ∘ f⁻¹</code>.</li>
  <li><strong>Master negative floor/ceiling and data sizing:</strong> Floor goes LEFT (<code>⌊−2.3⌋ = −3 ≠ int(−2.3)</code>), ceiling goes RIGHT (<code>⌈−2.3⌉ = −2</code>), <code>⌊−x⌋ = −⌈x⌉</code>, and never split <code>⌊x + y⌋</code> unless one term is an integer!</li>
  <li><strong>Ceiling packs containers; floor counts completed units:</strong> Bytes for <code>N</code> bits = <code>⌈N / 8⌉</code>, pages = <code>⌈N / k⌉ = (N + k − 1) // k</code>, while complete network frames = <code>⌊(R · T) / F⌋</code>.</li>
</ul>

<a class="link-card" href="https://docs.python.org/3/library/math.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Official Python 3 Docs — math module (floor, ceil, trunc, sqrt)</span><span class="lc-sub">Verify the exact difference between math.floor(), math.ceil(), and int() / math.trunc() on negative numbers.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/stdtypes.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Official Python 3 Docs — Built-in Types (dict &amp; set)</span><span class="lc-sub">Reference for representing finite functions as dictionaries and checking injectivity/surjectivity with sets.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Free MIT lecture notes and problems on functions, bijections, mapping rules, and countable vs uncountable sets.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">MAD101 Exam Room — Real PT1 &amp; FE practice tests</span><span class="lc-sub">Timed English MCQs covering valid functions, piecewise Z→N bijections, inverses, and floor/ceiling composition.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-6-day-va-tong">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next lesson: 2.6 — Sequences and summations</span><span class="lc-sub">A sequence is literally a function from ℕ to a set — next we learn arithmetic/geometric progressions and Σ closed forms.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">MAD101 · Chương 2 · Bài 2.5 · Rosen 2.3 · FLM 2.3 (Buổi 9–14)</span>
<h2>Hàm: đơn ánh, toàn ánh, song ánh, hàm ngược, hợp thành, sàn và trần</h2>
<p class="lead">Ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-3-tap-hop-di-sau">Bài 2.3</a> và <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-4-phep-toan-tap-hop">Bài 2.4</a>, bạn đã biết dựng tập hợp và kết hợp chúng bằng các phép toán. Bây giờ ta nối một tập hợp này sang tập hợp khác bằng <strong>hàm (function)</strong> — bộ máy toán học đứng sau mọi hàm thuần (pure function) trong TypeScript/Java, mọi phép tra cứu khoá chính CSDL, mọi thuật toán mã hoá giải mã được, mọi hàm băm, và mọi công thức phân trang hay tính số byte dữ liệu. Nếu video tóm tắt ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-2-2-ham-day">Bài 2.2</a> chỉ điểm nhanh các tên gọi, thì bài này đi sâu từ số 0 tới làm chủ đề thi theo <strong>Kenneth Rosen Mục 2.3</strong> (<em>Functions</em> — <strong>FLM Mục 2.3, Buổi 9–14, CLO2</strong>). Phần dãy và tổng học tiếp ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-6-day-va-tong">Bài 2.6</a>, còn phép đếm số hàm và số đơn ánh học sâu ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">Bài 6.2</a> (nhớ học trước Progress Test 1!).</p>

<h3>1. Hàm số là gì? Miền, đối miền, ảnh, tiền ảnh và tập ảnh</h3>
<p>Hãy hình dung một hàm giống như một máy bán nước tự động cực kỳ nghiêm khắc: bạn bỏ vào bất kỳ đầu vào hợp lệ nào thuộc tập <code>A</code>, và chiếc máy BẮT BUỘC phải trả ra <strong>ĐÚNG MỘT</strong> kết quả nằm trong tập <code>B</code>. Không đầu vào nào được phép làm kẹt máy (0 kết quả), và không đầu vào nào được phép nhả ra cùng lúc 2 đáp án mâu thuẫn nhau (2 kết quả).</p>

<div class="formula"><span class="lbl">Định nghĩa Hàm số (Rosen 2.3)</span>f : A → B<br>Với MỌI a ∈ A, tồn tại ĐÚNG MỘT b ∈ B sao cho f(a) = b.</div>

<p>Cùng bóc tách từng ký hiệu, cách đọc thành lời và điều kiện áp dụng:</p>
<ul>
  <li><strong><code>f : A → B</code></strong> (đọc thành lời là <em>"ép từ A vào B"</em> hoặc <em>"hàm f ánh xạ tập A vào tập B"</em>): khai báo hàm tên <code>f</code> nhận đầu vào từ tập <code>A</code> và trả kết quả trong tập <code>B</code>.</li>
  <li><strong><code>A</code> — Miền xác định (domain):</strong> tập hợp TẤT CẢ các đầu vào được phép. Mọi phần tử của <code>A</code> đều BẮT BUỘC phải có ảnh. <strong>Lưu ý syllabus FLM:</strong> Rosen 2.3 có nhắc ngắn <em>hàm bộ phận (partial function)</em> — quy tắc được phép không xác định tại một vài điểm — nhưng syllabus MAD101 của FPTU đã BỎ mục này. Trong đề thi MAD101, "function" LUÔN có nghĩa là hàm toàn phần (total function): chỉ cần <strong>MỘT</strong> phần tử thuộc <code>A</code> không tính được ảnh, quy tắc đó <strong>KHÔNG phải hàm</strong>!</li>
  <li><strong><code>B</code> — Đối miền (codomain):</strong> tập đích được khai báo để chứa các đầu ra (giống kiểu trả về <code>number</code> trong TypeScript hay <code>int</code> trong Java). Không nhất thiết mọi phần tử trong <code>B</code> đều phải có mũi tên trỏ tới!</li>
  <li><strong><code>f(a) = b</code> — Ảnh (image) &amp; Tiền ảnh (preimage):</strong> <code>b</code> là <strong>ảnh</strong> của <code>a</code>, còn <code>a</code> là một <strong>tiền ảnh</strong> của <code>b</code>. Chú ý khác biệt: mỗi <code>a</code> có <em>duy nhất một</em> ảnh <code>b</code>, nhưng một giá trị <code>b</code> có thể có 0, 1, hoặc nhiều tiền ảnh!</li>
  <li><strong><code>f(A)</code> — Tập ảnh (range / image of the domain):</strong> tập hợp TẤT CẢ các giá trị trong <code>B</code> THỰC SỰ được ít nhất một phần tử của <code>A</code> ánh xạ tới: <code>Range(f) = f(A) = { f(a) | a ∈ A } ⊆ B</code>. Tổng quát hơn, với mọi tập con <code>S ⊆ A</code>, ảnh của <code>S</code> là <code>f(S) = { f(s) | s ∈ S }</code>.</li>
  <li><strong>Hàm nhiều biến:</strong> Miền xác định có thể là tích Descartes (Bài 2.3), ví dụ <code>f : ℤ × ℤ → ℤ × ℤ</code> nhận mỗi đầu vào là một cặp số nguyên có thứ tự <code>(m, n)</code> — dạng này ra trực tiếp trong đề FE MAD101!</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Miền A (Domain)</span><span class="lz-v">Tập mọi đầu vào hợp lệ — MỌI phần tử của <code>A</code> phải bắn ra <strong>đúng 1 mũi tên</strong>.</span></div>
  <div class="lz-layer"><span class="lz-k">Quy tắc f(x)</span><span class="lz-v">Công thức tất định biến mỗi <code>a ∈ A</code> thành duy nhất một <code>b ∈ B</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Đối miền B (Codomain)</span><span class="lz-v">Tập đích được khai báo ("kiểu dữ liệu trả về"). Một phần tử trong <code>B</code> có thể nhận 0, 1 hoặc nhiều mũi tên.</span></div>
  <div class="lz-layer"><span class="lz-k">Tập ảnh f(A) (Range)</span><span class="lz-v">Chỉ gồm các phần tử của <code>B</code> thực sự nhận <strong>ít nhất 1 mũi tên</strong>. Luôn thoả <code>f(A) ⊆ B</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Đồ thị hàm (Graph)</span><span class="lz-v">Tập các cặp có thứ tự <code>{ (a, b) ∈ A × B | f(a) = b }</code> — xác định duy nhất hàm <code>f</code>.</span></div>
</div>

<p><strong>Liên tưởng đời thường ở FPTU:</strong> Gọi <code>A</code> là tập sinh viên lớp MAD101 của bạn và <code>B = {0, 0.1, …, 10}</code> là thang điểm. Quy tắc <code>sinh viên → điểm tổng kết MAD101</code> LÀ một hàm: mỗi sinh viên có đúng một điểm tổng kết, và hai sinh viên hoàn toàn được phép trùng điểm (cùng được <code>8.5</code>). Ngược lại, <code>sinh viên → môn học đang học kỳ này</code> <strong>KHÔNG phải hàm</strong> vào tập các môn đơn lẻ, vì một sinh viên học 5 môn cùng lúc (1 đầu vào → 5 đầu ra!). Còn <code>sinh viên → số tiền học bổng</code> cũng KHÔNG phải hàm vào tập số dương nếu có sinh viên không nhận học bổng (bị thiếu ảnh!).</p>

<p><strong>Khi nào một công thức KHÔNG phải hàm? (3 lỗi loại ngay trong đề thi):</strong></p>
<ol>
  <li><strong>Chia cho 0 ngay trong miền xác định:</strong> <code>f : ℝ → ℝ, f(x) = 1 / (x² − 9)</code> hỏng tại <code>x = 3</code> và <code>x = −3</code> (cả hai đều thuộc <code>ℝ</code>).</li>
  <li><strong>Căn bậc hai của số âm trong miền (khi đối miền là <code>ℝ</code>):</strong> <code>f : ℝ → ℝ, f(x) = √(x − 1)</code> hỏng với mọi <code>x &lt; 1</code> (ví dụ <code>x = 0</code> ra <code>√(−1) ∉ ℝ</code>).</li>
  <li><strong>Một đầu vào nhả ra 2 giá trị:</strong> <code>f : ℝ → ℝ, f(x) = ±√(x² + 9)</code> gán CẢ HAI số <code>+5</code> và <code>−5</code> cho <code>x = 4</code> — vi phạm "đúng MỘT ảnh"! (Trái lại, chỉ viết <code>√(x² + 9)</code> là căn bậc hai số học không âm duy nhất, và <code>x² + 9 ≥ 9 &gt; 0</code> với mọi <code>x ∈ ℝ</code>, nên công thức đó LÀ hàm hợp lệ!)</li>
</ol>

<p><strong>"Nếu… thì sao?" — Cú lật kèo đổi miền ăn điểm tuyệt đối trong đề FE:</strong> Điều gì xảy ra nếu ta viết <code>f : ℤ → ℝ, f(x) = 1 / (x² − 3)</code>? Nhiều bạn thấy mẫu có <code>x² − 3</code> liền loại ngay vì sợ "chia cho 0" — KHOAN ĐÃ! Giải <code>x² − 3 = 0 ⇒ x = ±√3 ≈ ±1.732</code>. Hỏi: <code>±√3</code> có phải là <strong>số nguyên trong <code>ℤ</code></strong> không? <strong>KHÔNG!</strong> Với MỌI số nguyên <code>x ∈ ℤ</code>, <code>x²</code> chỉ có thể là <code>0, 1, 4, 9, …</code>, KHÔNG BAO GIỜ bằng <code>3</code>! Vậy mẫu không bao giờ bằng 0 trên <code>ℤ</code>, suy ra <code>f : ℤ → ℝ, f(x) = 1 / (x² − 3)</code> <strong>LÀ MỘT HÀM HỢP LỆ!</strong> Trên <code>ℝ → ℝ</code> thì hỏng, nhưng thu miền về <code>ℤ → ℝ</code> lại thành hàm chuẩn!</p>

<p><strong>Cộng, nhân hàm thực và tính đơn điệu (Rosen 2.3):</strong> Với hai hàm giá trị thực <code>f₁, f₂ : A → ℝ</code>, ta định nghĩa <code>(f₁ + f₂)(x) = f₁(x) + f₂(x)</code> và <code>(f₁ · f₂)(x) = f₁(x) · f₂(x)</code>. Ngoài ra, ghi nhớ hai khái niệm đơn điệu cực hữu ích cho <code>f : A → ℝ</code> (<code>A ⊆ ℝ</code>):</p>
<ul>
  <li><strong>Hàm tăng (increasing):</strong> <code>∀x∀y (x &lt; y → f(x) ≤ f(y))</code> &nbsp;|&nbsp; <strong>Tăng ngặt (strictly increasing):</strong> <code>∀x∀y (x &lt; y → f(x) &lt; f(y))</code>.</li>
  <li><strong>Hàm giảm (decreasing):</strong> <code>∀x∀y (x &lt; y → f(x) ≥ f(y))</code> &nbsp;|&nbsp; <strong>Giảm ngặt (strictly decreasing):</strong> <code>∀x∀y (x &lt; y → f(x) &gt; f(y))</code>.</li>
  <li><strong>Đường tắt ăn điểm:</strong> Mọi hàm <strong>tăng ngặt</strong> hoặc <strong>giảm ngặt</strong> TỰ ĐỘNG là <strong>đơn ánh</strong> (vì nếu <code>x ≠ y</code> thì hoặc <code>x &lt; y</code> hoặc <code>y &lt; x</code>, kéo theo <code>f(x) ≠ f(y)</code> ngay lập tức!).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bỏ qua miền xác định khi kiểm tra "Is f a function?", hoặc nhầm đối miền (codomain) với tập ảnh (range)!</strong> Đề FE MAD101 cố tình đặt <code>f : ℤ → ℝ, f(x) = 1 / (x² − 2)</code> ngay cạnh <code>f : ℝ → ℝ, f(x) = 1 / (x − 2)</code>. Đừng bao giờ phán xét công thức trước khi đọc kỹ <code>A → B</code>! Hãy kiểm xem điểm lỗi (mẫu bằng 0, căn âm, đầu ra lọt ngoài <code>B</code>) có thực sự <em>thuộc miền <code>A</code></em> hay không. Và luôn nhớ: <code>codomain = B</code> (cả tập đích khai báo), còn <code>range = f(A)</code> (chỉ các giá trị thật sự được bắn trúng).</p></div>

<h3>2. Đơn ánh, toàn ánh và song ánh — đổi miền là đổi kết luận!</h3>
<p>Một khi <code>f : A → B</code> đã là hàm hợp lệ (mỗi đầu vào bắn ra đúng 1 mũi tên), ta phân loại hàm bằng cách đếm số mũi tên <em>đi tới</em> từng phần tử của <code>B</code>. Hãy nhìn cách Rosen 2.3 dùng thẳng các lượng từ <code>∀, ∃</code> từ <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-5-vi-tu-luong-tu">Bài 1.5</a> và <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-6-luong-tu-long-nhau">Bài 1.6</a>:</p>

<div class="formula"><span class="lbl">Ba loại hàm cốt lõi (Rosen 2.3)</span><strong>Đơn ánh (one-to-one / injective):</strong> &nbsp; ∀a ∈ A ∀b ∈ A ( f(a) = f(b) → a = b ) &nbsp; [tương đương: a ≠ b → f(a) ≠ f(b)]<br><strong>Toàn ánh (onto / surjective):</strong> &nbsp; ∀y ∈ B ∃x ∈ A ( f(x) = y ) &nbsp; [tương đương: Tập ảnh f(A) = Đối miền B]<br><strong>Song ánh (bijection / one-to-one correspondence):</strong> &nbsp; VỪA đơn ánh VỪA toàn ánh</div>

<p><strong>Liên tưởng đời thường ở FPTU — Xếp ghế phòng thi:</strong> Tưởng tượng <code>A</code> = tập sinh viên bước vào phòng thi, <code>B</code> = tập ghế đã đánh số trong phòng, và <code>f(sinh viên) = ghế ngồi</code> (là hàm = mỗi sinh viên ngồi đúng một ghế):</p>
<ul>
  <li><strong>Đơn ánh (one-to-one / injective):</strong> <em>Tối đa 1 sinh viên mỗi ghế</em> — không có hai bạn nào ngồi chung một ghế! (Có thể còn ghế trống.)</li>
  <li><strong>Toàn ánh (onto / surjective):</strong> <em>Ít nhất 1 sinh viên mỗi ghế</em> — MỌI ghế trong phòng đều có người ngồi, không ghế nào bỏ trống! (Kể cả có hai bạn ngồi chung một ghế vẫn tính là toàn ánh.)</li>
  <li><strong>Song ánh (bijection):</strong> <em>ĐÚNG 1 sinh viên mỗi ghế</em> — không ai ngồi chồng nhau, không ghế nào bị bỏ trống! Ghép cặp 1-đối-1 hoàn hảo!</li>
</ul>

<p><strong>QUY TẮC SỐ 1 CỦA BÀI NÀY — Cùng một công thức, đổi miền/đối miền ⇒ KẾT LUẬN ĐỔI HẲN!</strong> Hãy xem kỹ bảng so sánh dưới đây (luôn nhớ quy ước của Rosen và đề FPTU: <strong><code>ℕ = {0, 1, 2, 3, …}</code></strong> có số <code>0</code>, còn <strong><code>ℝ₊ = {x ∈ ℝ | x &gt; 0}</code></strong> là tập số thực dương):</p>
<table>
  <thead>
    <tr><th>Công thức <code>f(x)</code></th><th><code>A → B</code></th><th>Đơn ánh?</th><th>Toàn ánh?</th><th>Song ánh?</th><th>Vì sao?</th></tr>
  </thead>
  <tbody>
    <tr><td><code>f(x) = 2x</code></td><td><code>ℤ → ℤ</code></td><td><strong>Có</strong></td><td><strong>Không</strong></td><td>Không</td><td><code>2a = 2b ⇒ a = b</code>, nhưng số lẻ như <code>y = 3</code> đòi <code>x = 1.5 ∉ ℤ</code>!</td></tr>
    <tr><td><code>f(x) = 2x</code></td><td><code>ℝ → ℝ</code></td><td><strong>Có</strong></td><td><strong>Có</strong></td><td><strong>Có</strong></td><td>Mọi số thực <code>y</code> đều có duy nhất <code>x = y / 2 ∈ ℝ</code>!</td></tr>
    <tr><td><code>f(x) = x + 1</code></td><td><code>ℕ → ℕ</code></td><td><strong>Có</strong></td><td><strong>Không</strong></td><td>Không</td><td><code>ℕ = {0, 1, 2, …}</code>: tập ảnh là <code>{1, 2, 3, …}</code> — bỏ sót <code>y = 0</code>!</td></tr>
    <tr><td><code>f(x) = x + 1</code></td><td><code>ℤ → ℤ</code></td><td><strong>Có</strong></td><td><strong>Có</strong></td><td><strong>Có</strong></td><td>Mọi số nguyên <code>y</code> đều có duy nhất <code>x = y − 1 ∈ ℤ</code>!</td></tr>
    <tr><td><code>f(x) = x²</code></td><td><code>ℝ → ℝ</code></td><td><strong>Không</strong></td><td><strong>Không</strong></td><td>Không</td><td><code>f(2) = f(−2) = 4</code> (không đơn); <code>y = −1</code> không tới được (không toàn).</td></tr>
    <tr><td><code>f(x) = x²</code></td><td><code>ℝ₊ → ℝ₊</code></td><td><strong>Có</strong></td><td><strong>Có</strong></td><td><strong>Có</strong></td><td>Tăng ngặt trên <code>x &gt; 0</code>; mọi <code>y &gt; 0</code> có duy nhất <code>x = √y &gt; 0</code>!</td></tr>
    <tr><td><code>f(x) = ⌊x / 2⌋</code></td><td><code>ℕ → ℕ</code></td><td><strong>Không</strong></td><td><strong>Có</strong></td><td>Không</td><td><code>f(0) = f(1) = 0</code> (không đơn), nhưng mọi <code>k ∈ ℕ</code> đều trúng từ <code>x = 2k</code>!</td></tr>
  </tbody>
</table>

<p><strong>Quy trình 4 bước kiểm tra MỌI hàm trong phòng thi:</strong></p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Khoá chặt <code>A → B</code></span><span class="lz-d">Đọc rõ miền <code>A</code> và đối miền <code>B</code> (<code>ℤ</code> hay <code>ℕ</code> hay <code>ℝ</code> hay tập hữu hạn). Xác nhận <code>f</code> là hàm hợp lệ trước.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Kiểm đơn ánh</span><span class="lz-d">Để CHỨNG MINH: giả sử <code>f(a) = f(b)</code> rồi suy ra <code>a = b</code> (hoặc chỉ ra hàm tăng/giảm ngặt). Để BÁC BỎ: chỉ ra MỘT cặp <code>a ≠ b</code> trong <code>A</code> mà <code>f(a) = f(b)</code> (vd <code>f(0) = f(2) = 1</code> với <code>(1 − x)²</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Kiểm toàn ánh</span><span class="lz-d">Để CHỨNG MINH: lấy <code>y ∈ B</code> bất kỳ, giải <code>f(x) = y</code> tìm <code>x</code>, và kiểm <code>x ∈ A</code>. Để BÁC BỎ: chỉ ra MỘT <code>y ∈ B</code> vô nghiệm trong <code>A</code> (vd <code>y = 0</code> cho <code>x + 1</code> trên <code>ℕ</code>, hay <code>y = 3</code> cho <code>2x</code> trên <code>ℤ</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chốt song ánh</span><span class="lz-d">Song ánh ⟺ CẢ Bước 2 VÀ Bước 3 đều Có. Trên tập hữu hạn CÙNG kích thước <code>|A| = |B|</code>, đơn ánh ⟺ toàn ánh ⟺ song ánh!</span></div>
</div>

<p><strong>Mẹo kích thước cho TẬP HỮU HẠN <code>|A| = m</code> và <code>|B| = n</code> (cầu nối sang <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">Bài 6.2</a>):</strong></p>
<ul>
  <li>Nếu <code>m &gt; n</code> (nhiều sinh viên hơn ghế): có <strong>0</strong> đơn ánh (trực giác ngăn kéo Dirichlet: chắc chắn có ít nhất 2 bạn phải ngồi chung ghế!).</li>
  <li>Nếu <code>m &lt; n</code> (ít sinh viên hơn ghế): có <strong>0</strong> toàn ánh (chắc chắn còn ít nhất 1 ghế trống!).</li>
  <li>Nếu <code>m = n</code>: đơn ánh ⟺ toàn ánh ⟺ song ánh (chứng minh một cái là tự suy ra cái kia!).</li>
  <li><strong>Xem trước công thức đếm (ra thẳng trong PT1 &amp; FE — xem chứng minh đầy đủ ở Bài 6.2):</strong> Tổng số hàm <code>A → B</code> = <code>n<sup>m</sup></code>; số đơn ánh (khi <code>m ≤ n</code>) = <code>P(n, m) = n(n − 1)…(n − m + 1)</code> (và bằng <code>0</code> nếu <code>m &gt; n</code>); số song ánh (khi <code>m = n</code>) = <code>n!</code>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Quen tay cho rằng mọi hàm bậc nhất đều song ánh, hoặc quên <code>0 ∈ ℕ</code>!</strong> Trên <code>ℤ → ℤ</code>, hàm <code>f(x) = 3x − 2</code> KHÔNG toàn ánh (chỉ ra các số chia 3 dư 1, bỏ sót <code>0, 2, 3, …</code>). Còn trên <code>ℕ → ℕ</code>, Rosen và đề thi FPTU định nghĩa <strong><code>ℕ = {0, 1, 2, 3, …}</code></strong> (có số <code>0</code>!). Luôn kiểm xem <code>0</code> và <code>1</code> có tiền ảnh không — trong các câu hàm từng mảnh <code>f : ℤ → ℕ</code> của đề FE, số bị bỏ sót rất hay là <code>1</code>!</p></div>

<h3>3. Hàm ngược và hàm hợp thành — vì sao thứ tự quyết định tất cả</h3>
<p>Giả sử bạn mã hoá một tin nhắn bằng hàm <code>f</code> rồi muốn giải mã ngược lại thành tin gốc, HOẶC bạn đẩy một dữ liệu đi qua hai bước xử lý nối tiếp nhau. Đó chính là hai phép toán quan trọng nhất TRÊN các hàm: <strong>hàm ngược (inverse function)</strong> và <strong>hàm hợp thành (composition)</strong>.</p>

<div class="formula"><span class="lbl">Hàm ngược &amp; Hàm hợp thành (Rosen 2.3)</span><strong>Hàm ngược (tồn tại ⟺ f là song ánh):</strong> &nbsp; f⁻¹ : B → A, &nbsp; f⁻¹(b) = a ⟺ f(a) = b<br><strong>Kiểm tra đồng nhất:</strong> &nbsp; (f⁻¹ ∘ f)(a) = a &nbsp; ∀a ∈ A &nbsp;&nbsp; và &nbsp;&nbsp; (f ∘ f⁻¹)(b) = b &nbsp; ∀b ∈ B<br><strong>Hàm hợp thành:</strong> &nbsp; Với g : A → B và f : B → C, &nbsp; (f ∘ g) : A → C &nbsp; định nghĩa bởi &nbsp; (f ∘ g)(a) = f( g(a) )<br><strong>Hàm ngược của hàm hợp (cả hai song ánh):</strong> &nbsp; (f ∘ g)⁻¹ = g⁻¹ ∘ f⁻¹</div>

<p><strong>Vì sao <code>f⁻¹</code> (đọc là <em>"ép mũ trừ một"</em> hoặc <em>"hàm ngược của f"</em>) CHỈ tồn tại khi <code>f</code> là song ánh?</strong> Hãy thử đảo chiều mọi mũi tên của <code>f : A → B</code> chạy ngược từ <code>B</code> về <code>A</code>:</p>
<ul>
  <li>Nếu <code>f</code> <strong>KHÔNG đơn ánh</strong>: có một <code>b ∈ B</code> nhận HAI mũi tên đi vào (từ <code>a₁</code> và <code>a₂</code>). Đảo ngược mũi tên lại thì <code>b</code> bắn ra HAI mũi tên về <code>a₁</code> và <code>a₂</code> — <strong>KHÔNG phải hàm</strong>!</li>
  <li>Nếu <code>f</code> <strong>KHÔNG toàn ánh</strong>: có một <code>b ∈ B</code> nhận 0 mũi tên đi vào. Đảo ngược lại thì <code>b</code> chẳng có mũi tên nào đi ra — <strong>KHÔNG phải hàm trên toàn <code>B</code></strong>!</li>
  <li>Chỉ khi mọi <code>b ∈ B</code> nhận <strong>ĐÚNG MỘT</strong> mũi tên (tức <code>f</code> là <strong>song ánh</strong>), tập mũi tên đảo chiều mới tạo thành hàm ngược hợp lệ <code>f⁻¹ : B → A</code>!</li>
</ul>

<p><strong>Cách tìm công thức <code>f⁻¹(y)</code> gọn gàng trong 3 bước:</strong> (1) Xác nhận <code>f : A → B</code> là song ánh; (2) Đặt <code>y = f(x)</code> và giải đại số tìm <code>x</code> theo <code>y</code> (nếu gặp phương trình bậc hai ra <code>±√…</code>, chọn dấu làm cho <code>x</code> rơi đúng vào miền <code>A</code>!); (3) Tự kiểm bằng cách thay một số cụ thể vào <code>f(f⁻¹(y))</code> — BẮT BUỘC phải ra lại đúng <code>y</code>!</p>

<p><strong>Đọc hàm hợp thành <code>f ∘ g</code> (ký hiệu <code>∘</code> đọc là <em>"hợp"</em> — "f hợp g" / "f circle g") — TỪ PHẢI SANG TRÁI!</strong> Nhìn sơ đồ đường ống dữ liệu:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Đầu vào</span><span class="lz-t">Bắt đầu từ <code>a ∈ A</code></span><span class="lz-d">Đầu vào nằm tận cùng bên phải trong <code>(f ∘ g)(a) = f(g(a))</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 1</span><span class="lz-t">Chạy hàm bên trong <code>g</code> TRƯỚC</span><span class="lz-d">Tính giá trị trung gian <code>b = g(a) ∈ B</code>. Điều kiện tồn tại: tập ảnh <code>g(A) ⊆ miền(f)</code> — nếu không, <code>f ∘ g</code> KHÔNG XÁC ĐỊNH!</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 2</span><span class="lz-t">Chạy hàm bên ngoài <code>f</code> SAU</span><span class="lz-d">Đưa <code>b</code> vào <code>f</code> để thu kết quả cuối <code>c = f(b) = f(g(a)) ∈ C</code>.</span></div>
</div>

<p><strong>Liên tưởng đời thường — Đi tất &amp; Đi giày (vì sao <code>f ∘ g ≠ g ∘ f</code> và <code>(f ∘ g)⁻¹ = g⁻¹ ∘ f⁻¹</code>):</strong> Gọi <code>g</code> = "đi tất" và <code>f</code> = "đi giày". Thực hiện <code>(f ∘ g)(chân) = f(g(chân))</code> nghĩa là đi tất TRƯỚC, đi giày SAU — chuẩn chỉnh! Đảo ngược thành <code>(g ∘ f)(chân)</code> là đi giày trước rồi cố kéo tất trùm ra ngoài giày — sai bét! Và lúc về ký túc xá muốn tháo ngược lại (<code>(f ∘ g)⁻¹</code>), bạn BẮT BUỘC phải cởi giày TRƯỚC (<code>f⁻¹</code>) rồi mới cởi tất SAU (<code>g⁻¹</code>), tức là <strong><code>g⁻¹ ∘ f⁻¹</code></strong> — thứ tự đảo ngược lại!</p>

<p><strong>Tính chất bảo toàn (hay gặp ở câu lý thuyết):</strong> Hợp thành của hai đơn ánh là đơn ánh; hợp thành của hai toàn ánh là toàn ánh; hợp thành của hai song ánh là song ánh với hàm ngược <code>g⁻¹ ∘ f⁻¹</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tính <code>(f ∘ g)(x)</code> từ trái sang phải, hoặc nhầm <code>f⁻¹(x)</code> với <code>1 / f(x)</code>!</strong> Hai lỗi mất điểm oan nhất trong phòng thi MAD101: (1) Viết <code>(g ∘ f)(2026)</code> nghĩa là chạy <strong><code>f</code> TRƯỚC</strong>, rồi mới chạy <code>g</code>! Hãy tạo thói quen viết lại ngay <code>(g ∘ f)(x) = g(f(x))</code> ra giấy nháp để mắt nhìn thấy rõ cặp ngoặc. (2) Ký hiệu mũ <code>−1</code> trong <code>f⁻¹(x)</code> là <strong>hàm ngược</strong>, KHÔNG phải phân số nghịch đảo <code>1 / f(x)</code>! Với <code>f(x) = 4x − 7</code>, ta có <code>f⁻¹(x) = (x + 7) / 4</code>, còn <code>1 / f(x) = 1 / (4x − 7)</code> — hai thứ hoàn toàn khác nhau!</p></div>

<h3>4. Hàm sàn ⌊x⌋ và hàm trần ⌈x⌉ — bẫy số âm và bài toán "cần bao nhiêu byte?"</h3>
<p>Khoa học máy tính sống bằng số nguyên rời rạc (byte, trang bộ nhớ, chỉ số mảng, số vòng lặp), trong khi phép chia lại liên tục sinh ra số lẻ (<code>1005 / 8 = 125.625</code>). Rosen Mục 2.3 giới thiệu hai hàm làm tròn cực kỳ thiết yếu từ <code>ℝ</code> vào <code>ℤ</code>:</p>

<div class="formula"><span class="lbl">Hàm sàn, Hàm trần &amp; Công thức đóng gói dữ liệu (Rosen 2.3)</span><strong>Hàm sàn ⌊x⌋</strong> (đọc "sàn của x" / "floor of x"): số nguyên LỚN NHẤT ≤ x &nbsp; (làm tròn XUỐNG về phía −∞)<br><strong>Hàm trần ⌈x⌉</strong> (đọc "trần của x" / "ceiling of x"): số nguyên NHỎ NHẤT ≥ x &nbsp; (làm tròn LÊN về phía +∞)<br><strong>Số byte cần để lưu N bit:</strong> &nbsp; ⌈N / 8⌉ &nbsp; (công thức nguyên an toàn: (N + 7) // 8)<br><strong>Số trang cho N mục, k mục/trang:</strong> &nbsp; ⌈N / k⌉ &nbsp; (công thức nguyên: (N + k − 1) // k)<br><strong>Số khung F bit nguyên vẹn trong T giây ở tốc độ R bps:</strong> &nbsp; ⌊(R · T) / F⌋</div>

<p><strong>Mẹo nhìn hình nhớ ký hiệu:</strong> Hãy nhìn hai cái móc ngang trên dấu ngoặc! <strong><code>⌊x⌋</code></strong> có móc ở <strong>ĐÁY</strong> (<em>sàn nhà / floor</em>) — đẩy <code>x</code> sang TRÁI tới số nguyên gần nhất trên trục số. <strong><code>⌈x⌉</code></strong> có móc ở <strong>ĐỈNH</strong> (<em>trần nhà / ceiling</em>) — đẩy <code>x</code> sang PHẢI tới số nguyên gần nhất trên trục số. Nếu <code>x</code> đã là số nguyên sẵn thì cả hai giữ nguyên nó: <code>⌊3⌋ = ⌈3⌉ = 3</code> và <code>⌊−4⌋ = ⌈−4⌉ = −4</code>.</p>

<p><strong>Bảng tính chất của Hàm sàn và Hàm trần (Rosen 2.3 Table 1 cho (1)–(4), cùng hệ quả hay dùng / bài tập Rosen cho (5)–(6) — với <code>x ∈ ℝ</code>, <code>n ∈ ℤ</code>):</strong></p>
<table>
  <thead>
    <tr><th># &amp; Nguồn</th><th>Đẳng thức / Tính chất</th><th>Điều kiện &amp; trực giác</th></tr>
  </thead>
  <tbody>
    <tr><td>(1a) · Table 1</td><td><code>⌊x⌋ = n ⟺ n ≤ x &lt; n + 1</code></td><td><code>n ∈ ℤ</code>; <code>x</code> nằm trong nửa khoảng <code>[n, n + 1)</code>.</td></tr>
    <tr><td>(1b) · Table 1</td><td><code>⌈x⌉ = n ⟺ n − 1 &lt; x ≤ n</code></td><td><code>n ∈ ℤ</code>; <code>x</code> nằm trong nửa khoảng <code>(n − 1, n]</code>.</td></tr>
    <tr><td>(1c) · Table 1</td><td><code>⌊x⌋ = n ⟺ x − 1 &lt; n ≤ x</code> &nbsp;·&nbsp; <code>⌈x⌉ = n ⟺ x ≤ n &lt; x + 1</code></td><td>Cũng là bất đẳng thức trên nhưng giải cô lập cho <code>n</code>.</td></tr>
    <tr><td>(2) · Table 1</td><td><code>x − 1 &lt; ⌊x⌋ ≤ x ≤ ⌈x⌉ &lt; x + 1</code></td><td>Đúng với MỌI <code>x ∈ ℝ</code>; sàn và trần kẹp chặt <code>x</code> cách nhau chưa tới 1 đơn vị.</td></tr>
    <tr><td>(3) · Table 1</td><td><code>⌊−x⌋ = −⌈x⌉</code> &nbsp;·&nbsp; <code>⌈−x⌉ = −⌊x⌋</code></td><td>Đổi dấu lật ngược trục số trái↔phải, nên sàn đổi thành trần và ngược lại!</td></tr>
    <tr><td>(4) · Table 1</td><td><code>⌊x + n⌋ = ⌊x⌋ + n</code> &nbsp;·&nbsp; <code>⌈x + n⌉ = ⌈x⌉ + n</code></td><td><strong>CHỈ đúng khi <code>n ∈ ℤ</code> (số nguyên)!</strong> Cộng thêm số nguyên thì dịch nguyên cả khung ngoặc.</td></tr>
    <tr><td>(5) · Hệ quả / bài tập Rosen</td><td><code>⌊n / 2⌋ + ⌈n / 2⌉ = n</code> &nbsp;·&nbsp; <code>⌊(n + 1) / 2⌋ = ⌈n / 2⌉</code></td><td>Hệ quả hay dùng (không nằm trong Table 1). Với mọi <code>n ∈ ℤ</code>: nếu <code>n = 2k</code> cả hai là <code>k</code>; nếu <code>n = 2k + 1</code> là <code>k</code> và <code>k + 1</code>.</td></tr>
    <tr><td>(6) · Hệ quả / bài tập Rosen</td><td><code>⌊⌊x / m⌋ / n⌋ = ⌊x / (mn)⌋</code></td><td>Hệ quả hay dùng / bài tập Rosen 2.3 (không nằm trong Table 1). Với mọi số nguyên dương <code>m, n</code> (vd <code>⌊⌊x / 2⌋ / 3⌋ = ⌊x / 6⌋</code>).</td></tr>
  </tbody>
</table>

<p><strong>Vì sao "cần bao nhiêu byte?" dùng HÀM TRẦN (<code>⌈ ⌉</code>) còn "truyền được bao nhiêu khung nguyên vẹn?" dùng HÀM SÀN (<code>⌊ ⌋</code>)?</strong></p>
<ul>
  <li><strong>Chứa / đóng gói ("tối thiểu bao nhiêu thùng để đựng hết"):</strong> Bạn có <code>1005</code> bit và mỗi byte chứa <code>8</code> bit. Chia ra <code>1005 / 8 = 125.625</code>. Bạn có được vứt <code>5</code> bit dư đi không? KHÔNG! Phải mở thêm 1 byte nữa để chứa nốt <code>5</code> bit đó → <strong><code>⌈1005 / 8⌉ = 126</code> byte</strong>! Cùng tư duy đó cho số gói tin mạng, số block bộ nhớ, và phân trang giao diện web (<code>137</code> bài học, <code>12</code> bài/trang → <code>⌈137 / 12⌉ = 12</code> trang).</li>
  <li><strong>Thông lượng / sức chứa ("vừa đủ bao nhiêu đơn vị TRỌN VẸN"):</strong> Đường truyền <code>500000</code> bit/giây chạy trong <code>7</code> giây gửi được <code>3500000</code> bit, mỗi khung (frame) tốn <code>12000</code> bit. Chia ra <code>3500000 / 12000 ≈ 291.6667</code>. Phần <code>0.6667</code> khung đang truyền dở chưa hoàn chỉnh, nên chỉ tính <strong><code>⌊3500000 / 12000⌋ = 291</code> khung nguyên vẹn</strong>!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Hai cái chết lâm sàng của sàn/trần: SỐ ÂM và TÁCH TỔNG!</strong> (1) Với số âm, <strong><code>⌊−2.3⌋ = −3</code></strong> (KHÔNG phải <code>−2</code>! Vì <code>−3 &lt; −2.3 &lt; −2</code>, đi về bên TRÁI trên trục số gặp <code>−3</code>!), còn <strong><code>⌈−2.3⌉ = −2</code></strong> (KHÔNG phải <code>−3</code>!). Cực kỳ chú ý khi code: <code>int(-2.3)</code> trong Python và phép chia nguyên <code>-17 / 4</code> trong C/Java CẮT ĐUÔI VỀ 0 (cho <code>−2</code> và <code>−4</code>), trong khi <code>math.floor(-2.3)</code> và phép chia <code>-17 // 4</code> trong Python mới là hàm sàn toán học thật (<code>−3</code> và <code>−5</code>)! (2) TUYỆT ĐỐI KHÔNG tách <code>⌊x + y⌋</code> thành <code>⌊x⌋ + ⌊y⌋</code> nếu không có số nào chắc chắn nguyên: thử <code>x = y = 0.6</code> có <code>⌊0.6 + 0.6⌋ = ⌊1.2⌋ = 1</code>, nhưng <code>⌊0.6⌋ + ⌊0.6⌋ = 0 + 0 = 0</code>!</p></div>

<h3>✍ Ví dụ tính tay</h3>

<p><strong>Ví dụ 1 (Cơ bản — Nhận diện quy tắc có phải hàm &amp; đọc miền, đối miền, tập ảnh):</strong><br>
<strong>(1A)</strong> Quy tắc nào sau đây là một hàm hợp lệ? <code>(i) f : ℝ → ℝ, f(x) = √(x − 1)</code> &nbsp;·&nbsp; <code>(ii) f : ℤ → ℝ, f(x) = 1 / (x² − 3)</code> &nbsp;·&nbsp; <code>(iii) f : ℝ → ℝ, f(x) = ±√(x² + 9)</code> &nbsp;·&nbsp; <code>(iv) f : ℝ → ℝ, f(x) = 1 / (x² − 9)</code>.<br>
<strong>(1B)</strong> Cho <code>A = {1, 2, 3, 4}</code>, <code>B = {a, b, c, d, e}</code> và <code>f = {(1, b), (2, a), (3, b), (4, d)}</code>. Tìm <code>f(3)</code>, mọi tiền ảnh của <code>b</code> và <code>c</code>, tập ảnh <code>f(A)</code> và ảnh <code>f({1, 4})</code>.</p>
<ul>
  <li><em>Nhận diện dạng:</em> Từ khoá tiếng Anh trong đề <em>"Which of the following is a function?"</em> → soi cả 3 lỗi loại (mẫu bằng 0, căn âm, 2 ảnh <code>±</code>) ngay trên <strong>miền được ghi</strong>!</li>
  <li><em>Giải từng bước (1A):</em>
    <br>– <code>(i)</code> Miền <code>ℝ</code>. Tại <code>x = 0 ∈ ℝ</code>, <code>x − 1 = −1 &lt; 0</code> nên <code>√(−1) ∉ ℝ</code> → <strong>KHÔNG phải hàm</strong>.
    <br>– <code>(ii)</code> Miền <code>ℤ</code>. Giải mẫu bằng 0: <code>x² − 3 = 0 ⇒ x = ±√3 ∉ ℤ</code>! Không có số nguyên nào làm mẫu bằng 0, mọi số nguyên cho đúng một số thực → <strong>LÀ HÀM HỢP LỆ!</strong>
    <br>– <code>(iii)</code> Tại <code>x = 4</code>, <code>±√(16 + 9) = ±5</code> cho HAI ảnh → <strong>KHÔNG phải hàm</strong>.
    <br>– <code>(iv)</code> Miền <code>ℝ</code>. Tại <code>x = 3</code> và <code>x = −3</code> (đều thuộc <code>ℝ</code>), mẫu <code>x² − 9 = 0</code> → <strong>KHÔNG phải hàm</strong>.
    <br>→ Kết luận: Chỉ duy nhất <strong><code>(ii)</code></strong> là hàm!</li>
  <li><em>Giải từng bước (1B):</em>
    <br>– <code>f(3) =</code> <strong><code>b</code></strong>.
    <br>– Tiền ảnh của <code>b</code> = mọi <code>x ∈ A</code> có <code>f(x) = b</code> → <strong><code>{1, 3}</code></strong>. Tiền ảnh của <code>c</code> = <strong><code>∅</code></strong> (không có phần tử nào trỏ tới <code>c</code>).
    <br>– Tập ảnh (range) <code>f(A) =</code> <strong><code>{a, b, d}</code></strong> (tập con thực sự của đối miền <code>B = {a, b, c, d, e}</code>!).
    <br>– Ảnh của tập con <code>S = {1, 4}</code>: <code>f({1, 4}) = {f(1), f(4)} =</code> <strong><code>{b, d}</code></strong>.</li>
</ul>
<pre><code class="language-python">import math

print("=== Example 1A: Checking whether a rule is a valid function ===")

# Quy tắc (i): f: R -&gt; R, f(x) = sqrt(x - 1)
test_i = 0.0
print("(i)  f: R -&gt; R, f(x) = sqrt(x - 1): at x = 0, x - 1 =", test_i - 1, "&lt; 0 -&gt; NOT a function on R")

# Quy tắc (ii): f: Z -&gt; R, f(x) = 1 / (x^2 - 3)
zero_denom_z = [x for x in range(-1000, 1001) if x * x - 3 == 0]
samples_ii = [(x, round(1 / (x * x - 3), 4)) for x in [-2, -1, 0, 1, 2]]
print("(ii) f: Z -&gt; R, f(x) = 1 / (x^2 - 3): integer roots of x^2 - 3 = 0 -&gt;", zero_denom_z)
print("     Sample values (x, f(x)):", samples_ii, "-&gt; VALID function!")

# Quy tắc (iii): f: R -&gt; R, f(x) = +-sqrt(x^2 + 9)
x_iii = 4
val_pos = math.sqrt(x_iii * x_iii + 9)
print(f"(iii) f: R -&gt; R, f(x) = +-sqrt(x^2 + 9): at x = {x_iii}, outputs are +{val_pos:.1f} and -{val_pos:.1f} -&gt; NOT a function (2 outputs)")

# Quy tắc (iv): f: R -&gt; R, f(x) = 1 / (x^2 - 9)
zero_denom_iv = [x for x in range(-10, 11) if x * x - 9 == 0]
print("(iv) f: R -&gt; R, f(x) = 1 / (x^2 - 9): undefined at x =", zero_denom_iv, "-&gt; NOT a function on R")

print()
print("=== Example 1B: Domain, codomain, image, preimage, range ===")
domain = {1, 2, 3, 4}
codomain = {"a", "b", "c", "d", "e"}
f = {1: "b", 2: "a", 3: "b", 4: "d"}

img_of_3 = f[3]
preimages_of_b = sorted(x for x in domain if f[x] == "b")
preimages_of_c = sorted(x for x in domain if f[x] == "c")
range_f = sorted(set(f.values()))
image_of_subset = sorted({f[x] for x in {1, 4}})

print("Domain A   =", sorted(domain))
print("Codomain B =", sorted(codomain))
print("f(3) =", img_of_3)
print("Preimages of 'b' =", preimages_of_b)
print("Preimages of 'c' =", preimages_of_c)
print("Range f(A) =", range_f, "(strict subset of B:", set(range_f) &lt; codomain, ")")
print("Image of S = {1, 4}: f(S) =", image_of_subset)</code></pre>
<div class="out">=== Example 1A: Checking whether a rule is a valid function ===
(i)  f: R -&gt; R, f(x) = sqrt(x - 1): at x = 0, x - 1 = -1.0 &lt; 0 -&gt; NOT a function on R
(ii) f: Z -&gt; R, f(x) = 1 / (x^2 - 3): integer roots of x^2 - 3 = 0 -&gt; []
     Sample values (x, f(x)): [(-2, 1.0), (-1, -0.5), (0, -0.3333), (1, -0.5), (2, 1.0)] -&gt; VALID function!
(iii) f: R -&gt; R, f(x) = +-sqrt(x^2 + 9): at x = 4, outputs are +5.0 and -5.0 -&gt; NOT a function (2 outputs)
(iv) f: R -&gt; R, f(x) = 1 / (x^2 - 9): undefined at x = [-3, 3] -&gt; NOT a function on R

=== Example 1B: Domain, codomain, image, preimage, range ===
Domain A   = [1, 2, 3, 4]
Codomain B = ['a', 'b', 'c', 'd', 'e']
f(3) = b
Preimages of 'b' = [1, 3]
Preimages of 'c' = []
Range f(A) = ['a', 'b', 'd'] (strict subset of B: True )
Image of S = {1, 4}: f(S) = ['b', 'd']</div>

<p><strong>Ví dụ 2 (Trung bình → Ngang đề FE — Đơn ánh, toàn ánh, song ánh trên <code>ℤ</code> vs <code>ℝ</code> vs <code>ℕ</code> &amp; hàm từng mảnh <code>ℤ → ℕ</code>):</strong><br>
<strong>(2A)</strong> Phân loại <code>f(x) = 3x − 2</code> trên <code>ℤ → ℤ</code> so với trên <code>ℝ → ℝ</code>.<br>
<strong>(2B)</strong> Phân loại <code>g(x) = x + 2</code> trên <code>ℕ → ℕ</code> (<code>ℕ = {0, 1, 2, …}</code>) so với trên <code>ℤ → ℤ</code>.<br>
<strong>(2C — kiểu đề FE)</strong> Phân loại hàm từng mảnh <code>h : ℤ → ℕ</code> cho bởi <code>h(n) = −2n</code> nếu <code>n ≤ 0</code>, và <code>h(n) = 2n + 3</code> nếu <code>n &gt; 0</code>.<br>
<strong>(2D)</strong> Với <code>A = {1, 2, 3}</code> và <code>B = {a, b, c, d}</code>, có bao nhiêu hàm, bao nhiêu đơn ánh và bao nhiêu toàn ánh từ <code>A</code> vào <code>B</code>?<br>
<strong>(2E — kiểu đề FE)</strong> Phân loại hàm <code>f : ℤ → ℤ</code> cho bởi <code>f(x) = (1 − x)²</code>.</p>
<ul>
  <li><em>Giải từng bước (2A):</em>
    <br>– Kiểm đơn ánh: Giả sử <code>3a − 2 = 3b − 2 ⇒ 3a = 3b ⇒ a = b</code>. Đúng trên CẢ <code>ℤ</code> lẫn <code>ℝ</code>!
    <br>– Kiểm toàn ánh: Giải <code>3x − 2 = y ⇒ x = (y + 2) / 3</code>.
    <br>– Trên <code>ℤ → ℤ</code>: thử <code>y = 0 ∈ ℤ</code> → <code>x = 2 / 3 ≈ 0.6667 ∉ ℤ</code>! Vậy <strong>CHỈ đơn ánh, KHÔNG toàn ánh, KHÔNG song ánh</strong>!
    <br>– Trên <code>ℝ → ℝ</code>: với mọi <code>y ∈ ℝ</code> đều có <code>x = (y + 2) / 3 ∈ ℝ</code>! Vậy là <strong>song ánh</strong>!</li>
  <li><em>Giải từng bước (2B):</em> Trên <code>ℕ → ℕ</code>, <code>g(0) = 2, g(1) = 3, …</code> nên bỏ sót <code>0</code> và <code>1</code> → <strong>CHỈ đơn ánh, KHÔNG toàn ánh</strong>. Trên <code>ℤ → ℤ</code>, với mọi <code>y ∈ ℤ</code> chọn <code>x = y − 2 ∈ ℤ</code> → <strong>song ánh</strong>!</li>
  <li><em>Giải từng bước (2C):</em> Xét riêng từng nhánh của <code>h : ℤ → ℕ</code>:
    <br>– Nhánh 1 (<code>n ≤ 0</code>): <code>n = 0, −1, −2, −3, …</code> cho <code>h(n) = 0, 2, 4, 6, …</code> (toàn bộ các số tự nhiên <strong>CHẴN</strong> — giảm ngặt theo <code>n</code>, không trùng nhau).
    <br>– Nhánh 2 (<code>n &gt; 0</code>): <code>n = 1, 2, 3, …</code> cho <code>h(n) = 5, 7, 9, …</code> (các số <strong>LẺ</strong> từ <code>5</code> trở lên — tăng ngặt theo <code>n</code>, không trùng nhau).
    <br>– Nhánh 1 và Nhánh 2 có bao giờ đụng nhau không? KHÔNG BAO GIỜ (chẵn ≠ lẻ)! Do đó <code>h</code> là <strong>ĐƠN ÁNH</strong>!
    <br>– Có chạm tới mọi <code>y ∈ ℕ = {0, 1, 2, 3, 4, 5, …}</code> không? Nhìn <code>y = 1</code> và <code>y = 3</code>: các số lẻ nhỏ hơn <code>5</code> KHÔNG BAO GIỜ xuất hiện!
    <br>→ Kết luận: <strong><code>h</code> là đơn ánh, nhưng KHÔNG toàn ánh</strong> (bỏ sót <code>1</code> và <code>3</code>).</li>
  <li><em>Giải từng bước (2D):</em> <code>|A| = 3, |B| = 4</code>. Mỗi phần tử trong <code>3</code> phần tử của <code>A</code> có <code>4</code> cách chọn ảnh → tổng số hàm = <code>4³ =</code> <strong><code>64</code></strong>. Số đơn ánh: <code>4 × 3 × 2 =</code> <strong><code>24</code></strong>. Số toàn ánh: vì <code>|A| = 3 &lt; 4 = |B|</code> nên chắc chắn có phần tử của <code>B</code> bị bỏ trống → <strong><code>0</code></strong> toàn ánh!</li>
  <li><em>Giải từng bước (2E):</em>
    <br>– Kiểm đơn ánh: Thử hai giá trị đối xứng quanh đỉnh <code>x = 1</code>: <code>f(0) = (1 − 0)² = 1</code> và <code>f(2) = (1 − 2)² = (−1)² = 1</code>. Hai đầu vào khác nhau (<code>0 ≠ 2</code>) cùng cho đầu ra <code>1</code> → <strong>KHÔNG đơn ánh</strong>!
    <br>– Kiểm toàn ánh: Thử <code>y = 2 ∈ ℤ</code>: giải <code>(1 − x)² = 2</code> ra <code>1 − x = ±√2 ⇒ x = 1 ± √2 ∉ ℤ</code> (và các số nguyên âm như <code>y = −1</code> không bao giờ đạt được vì <code>(1 − x)² ≥ 0</code> với mọi <code>x ∈ ℤ</code>!) → <strong>KHÔNG toàn ánh</strong>!
    <br>→ Kết luận: <code>f(x) = (1 − x)²</code> trên <code>ℤ → ℤ</code> <strong>KHÔNG đơn ánh và KHÔNG toàn ánh</strong>.</li>
</ul>
<pre><code class="language-python">import itertools
import math

print("=== Example 2A: f(x) = 3x - 2 on Z -&gt; Z vs R -&gt; R ===")
z_sample = list(range(-5, 6))
z_vals = [3 * x - 2 for x in z_sample]
print("f(x) = 3x - 2 for x in [-5..5]:", z_vals)
print("Injective on sample?:", len(set(z_vals)) == len(z_vals))
# Kiểm tra y = 0 trong Z
x_for_0 = (0 + 2) / 3
print(f"To hit y = 0: x = (0 + 2) / 3 = {x_for_0:.4f} (in Z? {x_for_0.is_integer()})")
print("Conclusion: on Z -&gt; Z, one-to-one ONLY (not onto); on R -&gt; R, BIJECTION!")

print()
print("=== Example 2B: g(x) = x + 2 on N -&gt; N vs Z -&gt; Z (N = {0, 1, 2, ...}) ===")
n_range_sample = [n + 2 for n in range(0, 8)]
print("g(N) starts with:", n_range_sample, "-&gt; misses 0 and 1! NOT onto N.")
print("On Z -&gt; Z: for any y in Z, x = y - 2 is in Z -&gt; BIJECTION!")

print()
print("=== Example 2C: Piecewise h: Z -&gt; N (exam style) ===")
def h(n):
    if n &lt;= 0:
        return -2 * n
    return 2 * n + 3

pairs = [(n, h(n)) for n in range(-5, 6)]
outputs = [y for _, y in pairs]
missing_in_0_to_10 = [y for y in range(0, 11) if y not in outputs]
print("Pairs (n, h(n)) for n in [-5..5]:", pairs)
print("All outputs distinct?:", len(set(outputs)) == len(outputs))
print("Outputs &lt;= 10 reached:", sorted(y for y in outputs if y &lt;= 10))
print("Elements of N in [0..10] NEVER reached:", missing_in_0_to_10)
print("Conclusion: h is ONE-TO-ONE, but NOT ONTO (misses 1 and 3).")

print()
print("=== Example 2D: Counting functions on finite sets ===")
A = [1, 2, 3]
B = ["a", "b", "c", "d"]
all_funcs = list(itertools.product(B, repeat=len(A)))
one_to_one = [fn for fn in all_funcs if len(set(fn)) == len(A)]
onto = [fn for fn in all_funcs if set(fn) == set(B)]
print(f"|A| = {len(A)}, |B| = {len(B)}")
print("Total functions |B|^|A| =", len(all_funcs))
print("One-to-one functions P(4, 3) =", len(one_to_one))
print("Onto functions =", len(onto))

print()
print("=== Example 2E: f(x) = (1 - x)^2 on Z -&gt; Z (exam style) ===")
def f2e(x):
    return (1 - x) ** 2

vals_2e = [(x, f2e(x)) for x in range(-2, 5)]
print("Pairs (x, (1 - x)^2) for x in [-2..4]:", vals_2e)
print(f"Collision for injectivity: f(0) = {f2e(0)} and f(2) = {f2e(2)} (0 != 2) -&gt; NOT one-to-one!")
x_pos, x_neg = 1 + math.sqrt(2), 1 - math.sqrt(2)
print(f"To hit y = 2: x = 1 +- sqrt(2) = {x_pos:.4f} or {x_neg:.4f} (in Z? {x_pos.is_integer()}); y = -1 is impossible since (1 - x)^2 &gt;= 0")
print("Conclusion: f(x) = (1 - x)^2 on Z -&gt; Z is NEITHER one-to-one NOR onto.")</code></pre>
<div class="out">=== Example 2A: f(x) = 3x - 2 on Z -&gt; Z vs R -&gt; R ===
f(x) = 3x - 2 for x in [-5..5]: [-17, -14, -11, -8, -5, -2, 1, 4, 7, 10, 13]
Injective on sample?: True
To hit y = 0: x = (0 + 2) / 3 = 0.6667 (in Z? False)
Conclusion: on Z -&gt; Z, one-to-one ONLY (not onto); on R -&gt; R, BIJECTION!

=== Example 2B: g(x) = x + 2 on N -&gt; N vs Z -&gt; Z (N = {0, 1, 2, ...}) ===
g(N) starts with: [2, 3, 4, 5, 6, 7, 8, 9] -&gt; misses 0 and 1! NOT onto N.
On Z -&gt; Z: for any y in Z, x = y - 2 is in Z -&gt; BIJECTION!

=== Example 2C: Piecewise h: Z -&gt; N (exam style) ===
Pairs (n, h(n)) for n in [-5..5]: [(-5, 10), (-4, 8), (-3, 6), (-2, 4), (-1, 2), (0, 0), (1, 5), (2, 7), (3, 9), (4, 11), (5, 13)]
All outputs distinct?: True
Outputs &lt;= 10 reached: [0, 2, 4, 5, 6, 7, 8, 9, 10]
Elements of N in [0..10] NEVER reached: [1, 3]
Conclusion: h is ONE-TO-ONE, but NOT ONTO (misses 1 and 3).

=== Example 2D: Counting functions on finite sets ===
|A| = 3, |B| = 4
Total functions |B|^|A| = 64
One-to-one functions P(4, 3) = 24
Onto functions = 0

=== Example 2E: f(x) = (1 - x)^2 on Z -&gt; Z (exam style) ===
Pairs (x, (1 - x)^2) for x in [-2..4]: [(-2, 9), (-1, 4), (0, 1), (1, 0), (2, 1), (3, 4), (4, 9)]
Collision for injectivity: f(0) = 1 and f(2) = 1 (0 != 2) -&gt; NOT one-to-one!
To hit y = 2: x = 1 +- sqrt(2) = 2.4142 or -0.4142 (in Z? False); y = -1 is impossible since (1 - x)^2 &gt;= 0
Conclusion: f(x) = (1 - x)^2 on Z -&gt; Z is NEITHER one-to-one NOR onto.</div>

<p><strong>Ví dụ 3 (Trung bình → Ngang đề FE — Tìm hàm ngược &amp; thứ tự hợp thành, gồm cả hàm 2 biến):</strong><br>
<strong>(3A)</strong> Tìm hàm ngược của (i) <code>f : ℝ → ℝ, f(x) = 4x − 7</code> và (ii) <code>h : ℝ₊ → ℝ₊, h(x) = x² + 2x</code> (với <code>ℝ₊ = (0, +∞)</code>).<br>
<strong>(3B)</strong> Cho <code>f(x) = 2x + 3</code> và <code>g(x) = x² − 1</code> trên <code>ℝ → ℝ</code>. Tìm <code>(f ∘ g)(x)</code>, <code>(g ∘ f)(x)</code> và so sánh tại <code>x = 4</code>.<br>
<strong>(3C — kiểu đề FE)</strong> Cho <code>p, q : ℤ × ℤ → ℤ × ℤ</code> với <code>p(m, n) = (m + 2, n − 1)</code> và <code>q(m, n) = (2m − n, m + 3n)</code>. Tính <code>(p ∘ q)(2, 1)</code> và <code>(q ∘ p)(2, 1)</code>.</p>
<ul>
  <li><em>Giải từng bước (3A):</em>
    <br>– (i) <code>f(x) = 4x − 7</code> tăng ngặt trên <code>ℝ → ℝ</code> và toàn ánh vào <code>ℝ</code> (song ánh). Đặt <code>y = 4x − 7 ⇒ 4x = y + 7 ⇒ x = (y + 7) / 4</code>. Vậy <strong><code>f⁻¹(y) = (y + 7) / 4</code></strong>. Tự kiểm tại <code>x = 5</code>: <code>f(5) = 13</code>, <code>f⁻¹(13) = 20 / 4 = 5</code>!
    <br>– (ii) Với <code>h(x) = x² + 2x</code> trên <code>ℝ₊ → ℝ₊</code>: khi <code>x &gt; 0</code>, cả <code>x²</code> và <code>2x</code> đều tăng ngặt và dương, phủ trọn <code>(0, +∞)</code> → song ánh! Hoàn chỉnh bình phương:
    <br>&nbsp;&nbsp;<code>y = x² + 2x ⇒ y + 1 = x² + 2x + 1 = (x + 1)² ⇒ x + 1 = ±√(y + 1)</code>.
    <br>&nbsp;&nbsp;Vì <code>x ∈ ℝ₊</code> buộc <code>x &gt; 0</code> (nên <code>x + 1 &gt; 1</code>), ta PHẢI chọn dấu <strong><code>+</code></strong>: <strong><code>h⁻¹(y) = √(y + 1) − 1</code></strong>! Tự kiểm tại <code>y = 8</code>: <code>h⁻¹(8) = √9 − 1 = 2</code>, và <code>h(2) = 4 + 4 = 8</code>!</li>
  <li><em>Giải từng bước (3B):</em>
    <br>– <code>(f ∘ g)(x) = f(g(x)) = 2(x² − 1) + 3 =</code> <strong><code>2x² + 1</code></strong>. Tại <code>x = 4</code>: <code>g(4) = 15 → f(15) =</code> <strong><code>33</code></strong>.
    <br>– <code>(g ∘ f)(x) = g(f(x)) = (2x + 3)² − 1 =</code> <strong><code>4x² + 12x + 8</code></strong>. Tại <code>x = 4</code>: <code>f(4) = 11 → g(11) =</code> <strong><code>120</code></strong>.
    <br>– Rõ ràng <code>33 ≠ 120</code>, khẳng định <code>f ∘ g ≠ g ∘ f</code>!</li>
  <li><em>Giải từng bước (3C):</em>
    <br>– <code>(p ∘ q)(2, 1) = p(q(2, 1))</code>: chạy <code>q</code> TRƯỚC: <code>q(2, 1) = (2·2 − 1, 2 + 3·1) = (3, 5)</code>. Rồi chạy <code>p(3, 5) = (3 + 2, 5 − 1) =</code> <strong><code>(5, 4)</code></strong>!
    <br>– <code>(q ∘ p)(2, 1) = q(p(2, 1))</code>: chạy <code>p</code> TRƯỚC: <code>p(2, 1) = (4, 0)</code>. Rồi chạy <code>q(4, 0) = (2·4 − 0, 4 + 0) =</code> <strong><code>(8, 4)</code></strong>!</li>
</ul>
<pre><code class="language-python">import math

print("=== Example 3A: Inverse functions ===")
# Song ánh bậc nhất f: R -&gt; R
def f_lin(x):
    return 4 * x - 7

def f_lin_inv(y):
    return (y + 7) / 4

for x in [-3, 0, 2.5, 5]:
    y = f_lin(x)
    back = f_lin_inv(y)
    print(f"f({x}) = {y}, f_inv({y}) = {back}")

# Song ánh phi tuyến h: R+ -&gt; R+, h(x) = x^2 + 2x
def h(x):
    return x * x + 2 * x

def h_inv(y):
    return math.sqrt(y + 1) - 1

print()
for y in [3, 8, 15, 24]:
    x = h_inv(y)
    check = h(x)
    print(f"h_inv({y}) = {x:.4f}, h({x:.4f}) = {check:.4f}")

print()
print("=== Example 3B: Composition order matters (f o g vs g o f) ===")
def f(x):
    return 2 * x + 3

def g(x):
    return x * x - 1

for x in [-2, 0, 4]:
    fog = f(g(x))
    gof = g(f(x))
    print(f"x = {x:&gt;2}: (f o g)(x) = f({g(x):&gt;2}) = {fog:&gt;3}  |  (g o f)(x) = g({f(x):&gt;2}) = {gof:&gt;3}")

print()
print("=== Example 3C: Composition of 2-variable functions on Z x Z ===")
def p(pair):
    m, n = pair
    return (m + 2, n - 1)

def q(pair):
    m, n = pair
    return (2 * m - n, m + 3 * n)

inp = (2, 1)
print("Input =", inp)
print("q(2, 1) =", q(inp), "-&gt; (p o q)(2, 1) = p(q(2, 1)) =", p(q(inp)))
print("p(2, 1) =", p(inp), "-&gt; (q o p)(2, 1) = q(p(2, 1)) =", q(p(inp)))</code></pre>
<div class="out">=== Example 3A: Inverse functions ===
f(-3) = -19, f_inv(-19) = -3.0
f(0) = -7, f_inv(-7) = 0.0
f(2.5) = 3.0, f_inv(3.0) = 2.5
f(5) = 13, f_inv(13) = 5.0

h_inv(3) = 1.0000, h(1.0000) = 3.0000
h_inv(8) = 2.0000, h(2.0000) = 8.0000
h_inv(15) = 3.0000, h(3.0000) = 15.0000
h_inv(24) = 4.0000, h(4.0000) = 24.0000

=== Example 3B: Composition order matters (f o g vs g o f) ===
x = -2: (f o g)(x) = f( 3) =   9  |  (g o f)(x) = g(-1) =   0
x =  0: (f o g)(x) = f(-1) =   1  |  (g o f)(x) = g( 3) =   8
x =  4: (f o g)(x) = f(15) =  33  |  (g o f)(x) = g(11) = 120

=== Example 3C: Composition of 2-variable functions on Z x Z ===
Input = (2, 1)
q(2, 1) = (3, 5) -&gt; (p o q)(2, 1) = p(q(2, 1)) = (5, 4)
p(2, 1) = (4, 0) -&gt; (q o p)(2, 1) = q(p(2, 1)) = (8, 4)</div>

<p><strong>Ví dụ 4 (Ngang đề FE — Sàn/trần với số âm, hợp thành <code>g ∘ f</code> và bài toán "cần bao nhiêu byte/gói/trang?"):</strong><br>
<strong>(4A)</strong> Tính <code>⌊x⌋</code>, <code>⌈x⌉</code> và phép cắt đuôi <code>int(x)</code> cho <code>x ∈ {3.7, 3.0, 0.2, −0.2, −2.3, −4.0}</code>.<br>
<strong>(4B — kiểu đề FE)</strong> Cho <code>f : ℝ → ℤ, f(x) = ⌊x / 2⌋</code> và <code>g : ℤ → ℤ, g(x) = ⌈x / 2⌉</code>. Tính <code>(g ∘ f)(2026)</code> so với <code>(f ∘ g)(2026)</code>, cộng tính <code>⌊0.5 + ⌈0.5⌉⌋</code> và <code>⌈⌊−2.4⌋ / 2⌉</code>.<br>
<strong>(4C — bài toán đóng gói dữ liệu Rosen 2.3)</strong> (i) Cần bao nhiêu byte để lưu <code>1000</code> bit và <code>1005</code> bit? (ii) Tệp nặng <code>1250</code> byte chia vào các gói tin mạng tối đa <code>48</code> byte tải mỗi gói — cần bao nhiêu gói? (iii) Đường truyền <code>500000</code> bps chạy trong <code>7</code> giây với khung <code>12000</code> bit — truyền trọn vẹn được bao nhiêu khung? (iv) Trên <code>cuongthai.com</code> (số giả định), có <code>137</code> bài học hiển thị <code>12</code> bài/trang — cần bao nhiêu trang?</p>
<ul>
  <li><em>Giải từng bước (4A):</em> Nhớ trái = sàn, phải = trần! Với <code>x = −0.2</code>, <code>−1 &lt; −0.2 &lt; 0</code> ⇒ <strong><code>⌊−0.2⌋ = −1</code></strong>, <strong><code>⌈−0.2⌉ = 0</code></strong> (trong khi <code>int(−0.2) = 0</code>!). Với <code>x = −2.3</code>, <code>−3 &lt; −2.3 &lt; −2</code> ⇒ <strong><code>⌊−2.3⌋ = −3</code></strong>, <strong><code>⌈−2.3⌉ = −2</code></strong> (trong khi <code>int(−2.3) = −2</code>!).</li>
  <li><em>Giải từng bước (4B):</em>
    <br>– <code>(g ∘ f)(2026) = g(f(2026))</code>: bước 1 tính <code>f(2026) = ⌊2026 / 2⌋ = ⌊1013⌋ = 1013</code>; bước 2 tính <code>g(1013) = ⌈1013 / 2⌉ = ⌈506.5⌉ =</code> <strong><code>507</code></strong>!
    <br>– Thử ngược thứ tự <code>(f ∘ g)(2026) = f(g(2026))</code>: bước 1 tính <code>g(2026) = ⌈1013⌉ = 1013</code>; bước 2 tính <code>f(1013) = ⌊506.5⌋ =</code> <strong><code>506</code></strong>! (Đảo thứ tự là lệch ngay 1 đơn vị!)
    <br>– Biểu thức lồng từ trong ra ngoài: <code>⌊0.5 + ⌈0.5⌉⌋ = ⌊0.5 + 1⌋ = ⌊1.5⌋ =</code> <strong><code>1</code></strong>.
    <br>– Lồng có số âm: <code>⌈⌊−2.4⌋ / 2⌉ = ⌈−3 / 2⌉ = ⌈−1.5⌉ =</code> <strong><code>−1</code></strong> (cẩn thận: <code>−2 &lt; −1.5 &lt; −1</code>, nên trần là <code>−1</code>!).</li>
  <li><em>Giải từng bước (4C):</em>
    <br>– (i) <code>1000</code> bit: <code>⌈1000 / 8⌉ = ⌈125⌉ =</code> <strong><code>125</code> byte</strong>. <code>1005</code> bit: <code>⌈1005 / 8⌉ = ⌈125.625⌉ =</code> <strong><code>126</code> byte</strong>.
    <br>– (ii) <code>⌈1250 / 48⌉ = ⌈26.0417⌉ =</code> <strong><code>27</code> gói</strong> (<code>26</code> gói đầy = <code>1248</code> byte, cộng <code>1</code> gói cuối mang nốt <code>2</code> byte!).
    <br>– (iii) Tổng bit = <code>500000 × 7 = 3500000</code> bit → số khung trọn vẹn = <code>⌊3500000 / 12000⌋ = ⌊291.6667⌋ =</code> <strong><code>291</code> khung nguyên vẹn</strong>.
    <br>– (iv) Số trang = <code>⌈137 / 12⌉ = (137 + 12 − 1) // 12 = 148 // 12 =</code> <strong><code>12</code> trang</strong> (trang cuối hiển thị <code>137 − 11 × 12 = 5</code> bài).</li>
</ul>
<pre><code class="language-python">import math

print("=== Example 4A: Floor, ceiling, and int() on positive &amp; negative numbers ===")
print(f"{'x':&gt;6} | {'floor(x)':&gt;8} | {'ceil(x)':&gt;7} | {'int(x)':&gt;6} | {'floor(-x) == -ceil(x)':&gt;21}")
print("-" * 60)
for x in [3.7, 3.0, 0.2, -0.2, -2.3, -4.0]:
    fl = math.floor(x)
    ce = math.ceil(x)
    tr = int(x)
    identity_ok = math.floor(-x) == -math.ceil(x)
    print(f"{x:6.1f} | {fl:8d} | {ce:7d} | {tr:6d} | {str(identity_ok):&gt;21}")

print()
print("=== Example 4B: Nested floor/ceiling &amp; composition (exam style) ===")
def f_fl(x):
    return math.floor(x / 2)

def g_ce(x):
    return math.ceil(x / 2)

for val in [2025, 2026]:
    gf = g_ce(f_fl(val))
    fg = f_fl(g_ce(val))
    print(f"x = {val}: (g o f)({val}) = ceil(floor({val}/2)/2) = ceil({f_fl(val)}/2) = {gf}")
    print(f"x = {val}: (f o g)({val}) = floor(ceil({val}/2)/2) = floor({g_ce(val)}/2) = {fg}")

nested_1 = math.floor(0.5 + math.ceil(0.5))
nested_2 = math.ceil(math.floor(-2.4) / 2)
print("floor(0.5 + ceil(0.5)) =", nested_1)
print("ceil(floor(-2.4) / 2)  =", nested_2)

print()
print("=== Example 4C: How many bytes, packets, frames, and pages? ===")
for bits in [1000, 1005, 1000000]:
    bytes_needed = math.ceil(bits / 8)
    int_formula = (bits + 8 - 1) // 8
    print(f"{bits:&gt;7} bits -&gt; ceil({bits}/8) = {bytes_needed} bytes (integer formula: {int_formula})")

file_bytes = 1250
payload = 48
packets = math.ceil(file_bytes / payload)
last_packet_bytes = file_bytes - (packets - 1) * payload
print(f"File {file_bytes} bytes, {payload} bytes/packet -&gt; {packets} packets (last packet carries {last_packet_bytes} bytes)")

rate_bps = 500000
seconds = 7
frame_bits = 12000
frames = math.floor((rate_bps * seconds) / frame_bits)
print(f"Link {rate_bps} bps for {seconds}s, {frame_bits} bits/frame -&gt; {frames} complete frames")

total_lessons = 137
page_size = 12
total_pages = (total_lessons + page_size - 1) // page_size
last_page = total_lessons - (total_pages - 1) * page_size
print(f"Pagination: {total_lessons} items, {page_size}/page -&gt; {total_pages} pages (last page has {last_page} items)")</code></pre>
<div class="out">=== Example 4A: Floor, ceiling, and int() on positive &amp; negative numbers ===
     x | floor(x) | ceil(x) | int(x) | floor(-x) == -ceil(x)
------------------------------------------------------------
   3.7 |        3 |       4 |      3 |                  True
   3.0 |        3 |       3 |      3 |                  True
   0.2 |        0 |       1 |      0 |                  True
  -0.2 |       -1 |       0 |      0 |                  True
  -2.3 |       -3 |      -2 |     -2 |                  True
  -4.0 |       -4 |      -4 |     -4 |                  True

=== Example 4B: Nested floor/ceiling &amp; composition (exam style) ===
x = 2025: (g o f)(2025) = ceil(floor(2025/2)/2) = ceil(1012/2) = 506
x = 2025: (f o g)(2025) = floor(ceil(2025/2)/2) = floor(1013/2) = 506
x = 2026: (g o f)(2026) = ceil(floor(2026/2)/2) = ceil(1013/2) = 507
x = 2026: (f o g)(2026) = floor(ceil(2026/2)/2) = floor(1013/2) = 506
floor(0.5 + ceil(0.5)) = 1
ceil(floor(-2.4) / 2)  = -1

=== Example 4C: How many bytes, packets, frames, and pages? ===
   1000 bits -&gt; ceil(1000/8) = 125 bytes (integer formula: 125)
   1005 bits -&gt; ceil(1005/8) = 126 bytes (integer formula: 126)
1000000 bits -&gt; ceil(1000000/8) = 125000 bytes (integer formula: 125000)
File 1250 bytes, 48 bytes/packet -&gt; 27 packets (last packet carries 2 bytes)
Link 500000 bps for 7s, 12000 bits/frame -&gt; 291 complete frames
Pagination: 137 items, 12/page -&gt; 12 pages (last page has 5 items)</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Lưu chương trình tổng hợp dưới đây thành tệp <code>ham_demo.py</code> rồi mở terminal chạy <code>python3 ham_demo.py</code> (Mac/Linux) hoặc <code>py ham_demo.py</code> (Windows). Chỉ bằng thư viện chuẩn Python 3, nó chạy 3 thí nghiệm thấy ngay bằng mắt: (1) bộ phân tích hàm trên miền hữu hạn tự kiểm tính hợp lệ, đơn ánh, toàn ánh, song ánh, vẽ mũi tên ASCII và dựng tự động hàm ngược <code>f⁻¹</code> khi song ánh; (2) kiểm chứng 5 đẳng thức sàn/trần (3 đẳng thức trong Rosen Table 1 + 2 hệ quả hay dùng) trên 2.001 điểm thực + phản ví dụ tách tổng; và (3) mô phỏng sự cố đời thật giữa bộ rút gọn mã không đơn ánh (<code>id % 1000</code>) với phép mã hoá song ánh đảo ngược 100%!</p>
<pre><code class="language-python">import math

print("=== 1. Finite Function Analyzer (injective / surjective / bijective / inverse) ===")

def analyze_function(name, domain, codomain, relation):
    print()
    print(f"--- {name} ---")
    # Bước 1: kiểm tra hàm hợp lệ (mỗi x thuộc miền có đúng 1 ảnh thuộc đối miền)
    map_by_x = {x: [] for x in domain}
    for x, y in relation:
        if x in map_by_x:
            map_by_x[x].append(y)
    is_func = all(len(ys) == 1 and ys[0] in codomain for ys in map_by_x.values())
    if not is_func:
        print("Valid function?: NO")
        for x in sorted(domain):
            print(f"  {x} -&gt; {map_by_x[x]}")
        return

    mapping = {x: map_by_x[x][0] for x in domain}
    values = list(mapping.values())
    range_set = set(values)
    is_one_to_one = len(range_set) == len(domain)
    is_onto = range_set == set(codomain)
    is_bijection = is_one_to_one and is_onto

    for x in sorted(domain):
        print(f"  {x} ---&gt; {mapping[x]}")
    print(f"Valid function?: YES | Range = {sorted(range_set)}")
    print(f"One-to-one (injective)?:  {is_one_to_one}")
    print(f"Onto (surjective)?:       {is_onto}")
    print(f"Bijection?:               {is_bijection}")
    if is_bijection:
        inv = {y: x for x, y in mapping.items()}
        print("Inverse f^(-1):", {y: inv[y] for y in sorted(inv)})
    else:
        print("Inverse f^(-1): DOES NOT EXIST")

analyze_function("F1: One-to-one, NOT onto", [1, 2, 3], ["a", "b", "c", "d"],
                 [(1, "a"), (2, "c"), (3, "d")])
analyze_function("F2: Onto, NOT one-to-one", [1, 2, 3, 4], ["a", "b", "c"],
                 [(1, "a"), (2, "b"), (3, "b"), (4, "c")])
analyze_function("F3: Bijection (has inverse)", [1, 2, 3], ["a", "b", "c"],
                 [(1, "b"), (2, "c"), (3, "a")])
analyze_function("F4: NOT a function (1 maps to two outputs)", [1, 2, 3], ["a", "b", "c"],
                 [(1, "a"), (1, "b"), (2, "c"), (3, "a")])

print()
print("=== 2. Verifying Floor &amp; Ceiling Identities (Table 1 + corollaries) on 2001 points ===")
xs = [i / 100.0 for i in range(-1000, 1001)]
id1 = all(x - 1 &lt; math.floor(x) &lt;= x &lt;= math.ceil(x) &lt; x + 1 for x in xs)
id2 = all(math.floor(-x) == -math.ceil(x) and math.ceil(-x) == -math.floor(x) for x in xs)
id3 = all(math.floor(x + 5) == math.floor(x) + 5 and math.ceil(x - 3) == math.ceil(x) - 3 for x in xs)
id4 = all(math.floor(n / 2) + math.ceil(n / 2) == n for n in range(-500, 501))
id5 = all(math.floor(math.floor(x / 2) / 3) == math.floor(x / 6) for x in xs)
print("[Table 1]   x-1 &lt; floor(x) &lt;= x &lt;= ceil(x) &lt; x+1 :", id1)
print("[Table 1]   floor(-x) = -ceil(x) &amp; ceil(-x) = -floor(x):", id2)
print("[Table 1]   floor(x+n) = floor(x)+n &amp; ceil(x+n) = ceil(x)+n:", id3)
print("[Corollary] floor(n/2) + ceil(n/2) = n (for integer n):", id4)
print("[Corollary] floor(floor(x/2)/3) = floor(x/6):", id5)

x_ce, y_ce = 0.6, 0.6
print(f"Counterexample to floor(x+y) = floor(x)+floor(y): x={x_ce}, y={y_ce}")
print(f"  floor(x+y) = {math.floor(x_ce + y_ce)}, but floor(x)+floor(y) = {math.floor(x_ce) + math.floor(y_ce)}")

print()
print("=== 3. Real-world bug simulation: non-injective short URL vs bijective encoding ===")
# Bộ rút gọn lỗi: h(id) = id % 1000 trên 1500 bài viết
bad_codes = [i % 1000 for i in range(1, 1501)]
bad_collisions = len(bad_codes) - len(set(bad_codes))
print(f"Bad shortener id % 1000 on 1500 posts: collisions = {bad_collisions} (id=42 and id=1042 both -&gt; {42 % 1000})")

# Mã hoá song ánh trên Z_10000: E(x) = (7919 * x + 1234) % 10000 vì gcd(7919, 10000) = 1
M = 10000
A_MULT = 7919
B_ADD = 1234
A_INV = pow(A_MULT, -1, M)
codes = [(A_MULT * x + B_ADD) % M for x in range(M)]
decoded_ok = all(((A_INV * (codes[x] - B_ADD)) % M) == x for x in range(M))
print(f"Bijective E(x) = (7919*x + 1234) mod 10000: unique codes = {len(set(codes))}/{M}, 100% reversible = {decoded_ok}")
print(f"  Sample: E(42) = {codes[42]}, E(1042) = {codes[1042]}, D({codes[42]}) = {(A_INV * (codes[42] - B_ADD)) % M}")</code></pre>
<div class="out">=== 1. Finite Function Analyzer (injective / surjective / bijective / inverse) ===

--- F1: One-to-one, NOT onto ---
  1 ---&gt; a
  2 ---&gt; c
  3 ---&gt; d
Valid function?: YES | Range = ['a', 'c', 'd']
One-to-one (injective)?:  True
Onto (surjective)?:       False
Bijection?:               False
Inverse f^(-1): DOES NOT EXIST

--- F2: Onto, NOT one-to-one ---
  1 ---&gt; a
  2 ---&gt; b
  3 ---&gt; b
  4 ---&gt; c
Valid function?: YES | Range = ['a', 'b', 'c']
One-to-one (injective)?:  False
Onto (surjective)?:       True
Bijection?:               False
Inverse f^(-1): DOES NOT EXIST

--- F3: Bijection (has inverse) ---
  1 ---&gt; b
  2 ---&gt; c
  3 ---&gt; a
Valid function?: YES | Range = ['a', 'b', 'c']
One-to-one (injective)?:  True
Onto (surjective)?:       True
Bijection?:               True
Inverse f^(-1): {'a': 3, 'b': 1, 'c': 2}

--- F4: NOT a function (1 maps to two outputs) ---
Valid function?: NO
  1 -&gt; ['a', 'b']
  2 -&gt; ['c']
  3 -&gt; ['a']

=== 2. Verifying Floor &amp; Ceiling Identities (Table 1 + corollaries) on 2001 points ===
[Table 1]   x-1 &lt; floor(x) &lt;= x &lt;= ceil(x) &lt; x+1 : True
[Table 1]   floor(-x) = -ceil(x) &amp; ceil(-x) = -floor(x): True
[Table 1]   floor(x+n) = floor(x)+n &amp; ceil(x+n) = ceil(x)+n: True
[Corollary] floor(n/2) + ceil(n/2) = n (for integer n): True
[Corollary] floor(floor(x/2)/3) = floor(x/6): True
Counterexample to floor(x+y) = floor(x)+floor(y): x=0.6, y=0.6
  floor(x+y) = 1, but floor(x)+floor(y) = 0

=== 3. Real-world bug simulation: non-injective short URL vs bijective encoding ===
Bad shortener id % 1000 on 1500 posts: collisions = 500 (id=42 and id=1042 both -&gt; 42)
Bijective E(x) = (7919*x + 1234) mod 10000: unique codes = 10000/10000, 100% reversible = True
  Sample: E(42) = 3832, E(1042) = 2832, D(3832) = 42</div>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Trong đề Progress Test 1 và Final Exam MAD101 thật tại FPTU, câu hỏi về Hàm thường lặp lại theo <strong>5 dạng kinh điển</strong> sau:</p>
<ul>
  <li><strong>Kiểm quy tắc có phải hàm không:</strong> <em>"Which of the following is a function?"</em> (Quy tắc nào sau đây là hàm?) / <em>"Determine whether f is a function."</em> — trộn lẫn miền <code>ℤ → ℝ</code> và <code>ℝ → ℝ</code> kèm căn thức, dấu <code>±</code> và phân thức.</li>
  <li><strong>Phân loại đơn ánh / toàn ánh / song ánh:</strong> hàm từng mảnh <code>ℤ → ℕ</code>, hàm sàn/trần trên <code>ℕ → ℕ</code> (luôn nhớ <code>ℕ = {0, 1, 2, …}</code>!), và hàm bậc hai như <code>(1 − x)²</code> trên <code>ℤ → ℤ</code> (xem Ví dụ 2E ở trên).</li>
  <li><strong>Tìm công thức hàm ngược:</strong> <em>"Explicit the formula of g⁻¹ (if it exists)."</em> (Viết công thức tường minh của g⁻¹ nếu tồn tại) — hay thu hẹp miền về <code>ℝ₊ → ℝ₊</code> nơi hàm bậc hai hoặc căn thức LẠI là song ánh!</li>
  <li><strong>Tính giá trị hàm hợp thành:</strong> <em>"Find g ∘ f(N)"</em> kết hợp sàn và trần, hoặc <em>"Find f ∘ g(a, b)"</em> cho hàm hai biến trên <code>ℤ × ℤ → ℤ × ℤ</code>!</li>
  <li><strong>Đếm số đơn ánh trên tập hữu hạn:</strong> <em>"How many one-to-one functions are there from Y to X?"</em> — luôn rút gọn các phần tử lặp trong tập từ trong ra ngoài TRƯỚC khi đếm (xem thêm Bài 2.3 và Bài 6.2!).
    <br><em>Ví dụ nhỏ tính tay:</em> Cho <code>Y = {y, {z, z}, y}</code> và <code>X = {a, b, c, d}</code> (<code>|X| = 4</code>, giống hệt Ví dụ 2D để dễ so!). Ở ngoặc trong, <code>{z, z} = {z}</code> (phần tử lặp gộp thành một); ở ngoặc ngoài, chữ <code>y</code> lặp cũng gộp lại → <code>Y = {y, {z}}</code>, có đúng <strong><code>|Y| = 2</code></strong> phần tử phân biệt (KHÔNG phải 3 hay 4!). Do đó số đơn ánh từ <code>Y</code> vào <code>X</code> là <strong><code>P(4, 2) = 4 · 3 = 12</code></strong> (so với Ví dụ 2D có <code>|A| = 3</code> nên ra <code>P(4, 3) = 24</code>).</li>
</ul>

<p><strong>6 câu trắc nghiệm kiểu đề FPTU thật (mọi đáp số đã kiểm bằng Python):</strong></p>
<ol>
  <li><strong>Quy tắc nào sau đây là một hàm hợp lệ (Which of the following is a valid function)?</strong><br>
  <code>(i) f : ℝ → ℝ, f(x) = √(x + 2)</code> &nbsp;·&nbsp; <code>(ii) f : ℤ → ℝ, f(x) = 1 / (x² − 5)</code> &nbsp;·&nbsp; <code>(iii) f : ℝ → ℝ, f(x) = ±√(x² + 1)</code> &nbsp;·&nbsp; <code>(iv) f : ℝ → ℝ, f(x) = 1 / (x − 5)</code><br>
  A. <code>(i)</code> &nbsp;|&nbsp; B. <code>(ii)</code> &nbsp;|&nbsp; C. <code>(iii)</code> &nbsp;|&nbsp; D. <code>(iv)</code><br>
  <strong>Đáp án: B (<code>(ii)</code>).</strong> <em>Lời giải:</em> Vì <code>x² = 5</code> KHÔNG có nghiệm nguyên (<code>±√5 ∉ ℤ</code>), mẫu <code>x² − 5</code> không bao giờ bằng 0 trên miền <code>ℤ</code>, nên mọi số nguyên đều có đúng một ảnh thực. <em>Vì sao các phương án nhiễu hấp dẫn mà sai:</em> <code>(i)</code> hỏng tại <code>x = −5</code> (căn âm); <code>(iii)</code> nhả ra 2 ảnh (<code>±</code>); <code>(iv)</code> chia cho 0 tại <code>x = 5 ∈ ℝ</code>.</li>

  <li><strong>Cho <code>ℕ = {0, 1, 2, …}</code> và hàm <code>f : ℤ → ℕ</code> xác định bởi <code>f(n) = 2n</code> nếu <code>n ≥ 0</code>, và <code>f(n) = −2n + 1</code> nếu <code>n &lt; 0</code>. Chọn phát biểu đúng.</strong><br>
  A. <code>f</code> đơn ánh, nhưng KHÔNG toàn ánh &nbsp;|&nbsp; B. <code>f</code> vừa đơn ánh vừa toàn ánh (song ánh) &nbsp;|&nbsp; C. <code>f</code> toàn ánh, nhưng KHÔNG đơn ánh &nbsp;|&nbsp; D. <code>f</code> không đơn ánh và không toàn ánh<br>
  <strong>Đáp án: A (đơn ánh, KHÔNG toàn ánh).</strong> <em>Lời giải:</em> Với <code>n ≥ 0</code> (<code>0, 1, 2, …</code>), <code>f(n) = 0, 2, 4, …</code> (toàn bộ số chẵn không âm). Với <code>n &lt; 0</code> (<code>−1, −2, −3, …</code>), <code>f(n) = 3, 5, 7, …</code> (các số lẻ từ 3 trở lên). Hai nhánh không trùng nhau và mỗi nhánh không lặp ⇒ <strong>đơn ánh</strong>. Nhưng <strong><code>1 ∈ ℕ</code> không bao giờ trúng</strong> ⇒ <strong>KHÔNG toàn ánh</strong>! <em>Vì sao B là bẫy số 1:</em> Sinh viên thấy "1 nhánh chẵn + 1 nhánh lẻ" liền đoán phủ hết <code>ℕ</code> mà quên thay thử <code>n = −1</code>! (Phải đổi <code>−2n + 1</code> thành <code>−2n − 1</code> thì mới trúng số <code>1</code> và thành song ánh!)</li>

  <li><strong>Cho <code>ℕ = {0, 1, 2, …}</code>. Hàm nào sau đây là TOÀN ÁNH (onto) từ <code>ℕ</code> vào <code>ℕ</code>?</strong><br>
  <code>(i) f(n) = ⌊n / 2⌋</code> &nbsp;·&nbsp; <code>(ii) g(n) = n + 3</code> &nbsp;·&nbsp; <code>(iii) h(n) = ⌈n − 1/3⌉</code><br>
  A. Chỉ <code>(i)</code> &nbsp;|&nbsp; B. <code>(ii)</code> và <code>(iii)</code> &nbsp;|&nbsp; C. <code>(i)</code> và <code>(iii)</code> &nbsp;|&nbsp; D. Cả ba <code>(i), (ii), (iii)</code><br>
  <strong>Đáp án: C (<code>(i)</code> và <code>(iii)</code>).</strong> <em>Lời giải:</em> Với <code>(i)</code>, mọi <code>k ∈ ℕ</code> đều có tiền ảnh <code>n = 2k</code> vì <code>⌊2k / 2⌋ = k</code> (toàn ánh!). Với <code>(ii)</code>, <code>g(ℕ) = {3, 4, 5, …}</code> bỏ sót <code>0, 1, 2</code> (KHÔNG toàn ánh!). Với <code>(iii)</code>, vì <code>n</code> nguyên nên <code>n − 1 &lt; n − 1/3 ≤ n</code> ⇒ <code>⌈n − 1/3⌉ = n</code> với MỌI <code>n ∈ ℕ</code> (chính là hàm đồng nhất — song ánh nên chắc chắn toàn ánh!). <em>Vì sao A là bẫy:</em> Nhiều bạn nhìn <code>n − 1/3</code> tưởng bị hụt mất số <code>0</code>; chỉ cần thay <code>n = 0</code> sẽ thấy <code>⌈−1/3⌉ = 0</code>!</li>

  <li><strong>Ký hiệu <code>ℝ₊ = (0, +∞)</code> là tập số thực dương. Cho <code>g : ℝ₊ → ℝ₊</code> định nghĩa bởi <code>g(x) = x² + 4x</code>. Tìm công thức hàm ngược <code>g⁻¹(y)</code>.</strong><br>
  A. Không tồn tại hàm ngược <code>g⁻¹</code> &nbsp;|&nbsp; B. <code>g⁻¹(y) = √(y + 4) + 2</code> &nbsp;|&nbsp; C. <code>g⁻¹(y) = √(y − 4) + 2</code> &nbsp;|&nbsp; D. <code>g⁻¹(y) = √(y + 4) − 2</code><br>
  <strong>Đáp án: D (<code>√(y + 4) − 2</code>).</strong> <em>Lời giải:</em> Trên <code>ℝ₊</code>, <code>g(x) = x² + 4x</code> tăng ngặt và có tập ảnh <code>(0, +∞) = ℝ₊</code> nên LÀ song ánh! Hoàn chỉnh bình phương: <code>y = x² + 4x ⇒ y + 4 = (x + 2)² ⇒ x + 2 = √(y + 4)</code> (chọn căn dương vì <code>x &gt; 0</code>) ⇒ <strong><code>x = √(y + 4) − 2</code></strong>. Kiểm nhanh tại <code>y = 5</code>: <code>g⁻¹(5) = √9 − 2 = 1</code>, và <code>g(1) = 1 + 4 = 5</code>! <em>Vì sao A &amp; B là bẫy:</em> A quên rằng miền đã thu hẹp về <code>ℝ₊</code> (chứ không phải <code>ℝ</code>!); B sai dấu khi chuyển vế (<code>g(5) = 45 ≠ 5</code>).</li>

  <li><strong>Cho <code>f : ℝ → ℤ, f(x) = ⌊x / 2⌋</code> và <code>g : ℤ → ℤ, g(x) = ⌈x / 2⌉</code>. Tính <code>(g ∘ f)(2026)</code>.</strong><br>
  A. <code>506</code> &nbsp;|&nbsp; B. <code>507</code> &nbsp;|&nbsp; C. <code>505</code> &nbsp;|&nbsp; D. <code>508</code><br>
  <strong>Đáp án: B (<code>507</code>).</strong> <em>Lời giải:</em> Đổi dấu <code>∘</code> từ phải sang trái: <code>(g ∘ f)(2026) = g(f(2026))</code>. Bước 1: <code>f(2026) = ⌊2026 / 2⌋ = ⌊1013⌋ = 1013</code>. Bước 2: <code>g(1013) = ⌈1013 / 2⌉ = ⌈506.5⌉ =</code> <strong><code>507</code></strong>! <em>Vì sao A (<code>506</code>) là bẫy kinh điển:</em> Tính nhầm từ trái sang phải ra <code>f(g(2026)) = f(1013) = ⌊506.5⌋ = 506</code>!</li>

  <li><strong>Tính giá trị của <code>⌈1005 / 8⌉ − ⌊−17 / 4⌋</code>.</strong><br>
  A. <code>121</code> &nbsp;|&nbsp; B. <code>130</code> &nbsp;|&nbsp; C. <code>131</code> &nbsp;|&nbsp; D. <code>129</code><br>
  <strong>Đáp án: C (<code>131</code>).</strong> <em>Lời giải:</em> Thứ nhất, <code>1005 / 8 = 125.625</code> ⇒ <code>⌈1005 / 8⌉ = 126</code> (số byte cần cho 1005 bit!). Thứ hai, <code>−17 / 4 = −4.25</code>, vì <code>−5 &lt; −4.25 &lt; −4</code> nên <code>⌊−17 / 4⌋ = −5</code>! Cuối cùng, <code>126 − (−5) = 126 + 5 =</code> <strong><code>131</code></strong>! <em>Vì sao B, D, A là bẫy:</em> B (<code>130</code>) cắt đuôi <code>−4.25</code> thành <code>−4</code> thay vì sàn <code>−5</code>; D (<code>129</code>) vừa sai số âm vừa dùng nhầm sàn <code>125</code> thay vì trần <code>126</code>; A (<code>121</code>) cộng <code>126 + (−5)</code> thay vì trừ số âm!</li>
</ol>

<p><strong>Mẹo làm nhanh &amp; cách tự kiểm đáp số trong phòng thi:</strong></p>
<ul>
  <li><strong>Thử 1 con số nhỏ diệt 3 phương án sai trong 5 giây:</strong> Gặp câu tìm công thức hàm ngược <code>g⁻¹(y)</code>, chọn ngay <code>x = 1</code>, tính <code>y = g(1)</code>, rồi thay <code>y</code> vào 4 đáp án — phương án nào KHÔNG trả về <code>1</code> loại thẳng tay!</li>
  <li><strong>Luôn bung dấu <code>∘</code> thành dấu ngoặc:</strong> Viết ngay <code>(g ∘ f)(x) = g(f(x))</code> trước khi bấm số để không bao giờ ngược thứ tự.</li>
  <li><strong>Đặt số âm lên trục số trước khi lấy sàn/trần:</strong> Đặt <code>−4.25</code> giữa <code>−5</code> (trái = sàn) và <code>−4</code> (phải = trần). Đừng bao giờ cắt bỏ phần lẻ của số âm!</li>
  <li><strong>Luôn thử <code>0</code> và <code>1</code> khi thấy <code>ℕ</code>:</strong> Đề ghi <code>ℕ = {0, 1, 2, …}</code> thì kiểm ngay xem <code>y = 0</code> và <code>y = 1</code> có tiền ảnh hay bị bỏ sót!</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Chữ ký kiểu (type signature) chính là <code>f : A → B</code>:</strong> Trong TypeScript (<code>function priceWithTax(vnd: number): number</code>) hay Java (<code>Function&lt;User, UserDto&gt;</code>), kiểu tham số là <strong>miền xác định</strong> và kiểu trả về là <strong>đối miền</strong>. Hàm thuần (pure function — cùng đầu vào luôn trả cùng đầu ra, không biến ẩn bên ngoài) tuân thủ đúng định nghĩa toán học của hàm, nhờ vậy component React và reducer (hàm thuần nhận trạng thái cũ cùng một hành động rồi trả về trạng thái mới) rất dễ viết unit test và memoize (lưu kết quả đã tính để lần sau gặp lại cùng đầu vào thì dùng ngay, không tính lại).</li>
  <li><strong>Mã hoá = Song ánh; Băm mật mã = Cố tình KHÔNG song ánh:</strong> Thuật toán mã hoá đối xứng như AES với một khoá cố định là một <strong>song ánh</strong> trên tập các khối 128-bit — bắt buộc phải vừa đơn ánh vừa toàn ánh để phép giải mã <code>D = E⁻¹</code> khôi phục nguyên vẹn bản rõ không mập mờ (học sâu ở <a href="/courses/applied-cryptography/learn?lessonSlug=crypto-4-1-block-cipher">Applied Cryptography · 4.1 Mã khối và AES</a>). Ngược lại, hàm băm mật mã như SHA-256 ánh xạ chuỗi đầu vào dài vô hạn vào đối miền hữu hạn 256-bit: chắc chắn KHÔNG thể đơn ánh (luôn tồn tại va chạm về mặt toán học) và được thiết kế để không thể tìm ngược tiền ảnh trong thực tế (<a href="/courses/applied-cryptography/learn?lessonSlug=crypto-2-1-tinh-chat">Applied Cryptography · 2.1 Tính chất hàm băm mật mã</a>).</li>
  <li><strong>Phân trang &amp; chia gói trong Node.js và Spring Boot:</strong> Mọi API phân trang (như danh sách bài học trên <code>cuongthai.com</code>, số giả định) đều tính tổng số trang bằng <code>Math.ceil(totalItems / pageSize)</code> trong JS hoặc <code>Math.ceilDiv(totalItems, pageSize)</code> trong Java 18+ (hay công thức nguyên an toàn <code>(totalItems + pageSize - 1) / pageSize</code> để tránh sai số dấu phẩy động float64 — chuẩn số thực 64-bit — với ID cực lớn!).</li>
  <li><strong>Chuỗi middleware chính là hàm hợp thành <code>f ∘ g</code>:</strong> Các middleware của Express.js, chuỗi bộ lọc Spring Security hay hàm tiện ích <code>compose</code>/<code>pipe</code> nối các bước xử lý với nhau — và y như <code>f ∘ g ≠ g ∘ f</code>, đặt <code>rateLimiter</code> TRƯỚC <code>authMiddleware</code> cho hành vi hoàn toàn khác đặt SAU!</li>
  <li><strong>Góc kẻ xấu / các mẫu lỗi thực chiến (tình huống giả định trên <code>cuongthai.com</code>, số giả định):</strong>
    (1) <em>Mã rút gọn không đơn ánh ⇒ lỗ hổng IDOR (đổi ID trên URL để xem trộm dữ liệu của người khác):</em> Giả sử một dev mới tạo mã đơn hàng/link rút gọn bằng <code>code = id % 1000</code> (đúng như mô phỏng Python ở mục 🐍!). Khi hệ thống vượt mốc 1.000 bản ghi, <code>id = 42</code> và <code>id = 1042</code> đụng nhau cùng mã <code>42</code> — gây ghi đè link hoặc mở nhầm hoá đơn riêng tư của người dùng khác! <strong>Cách phòng:</strong> Dùng <strong>mã hoá song ánh</strong> (hoặc token ngẫu nhiên khó đoán kèm ràng buộc <code>UNIQUE</code>) VÀ luôn kiểm tra quyền sở hữu mỗi lần tra cứu.
    (2) <em>Dùng nhầm hàm sàn thay vì hàm trần khi cấp bộ đệm/phân trang:</em> Tính số byte bằng <code>bits // 8</code> (sàn) thay vì <code>(bits + 7) // 8</code> (trần) làm thiếu đúng 1 byte mỗi khi <code>bits</code> không chia hết cho 8 — âm thầm cắt mất các bit cuối, gây lỗi tràn bộ đệm (out-of-bounds) trong module C/native, hoặc làm biến mất trang kết quả cuối cùng trên giao diện web!</li>
  <li><strong>Bản đồ liên kết chéo trên cuongthai.com:</strong> Học tiếp ngay <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-6-day-va-tong">Bài 2.6 (Dãy và tổng)</a>, và nhớ học <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">Bài 6.2 (Nguyên lý đếm cơ bản)</a> trước PT1. Bạn sẽ gặp lại song ánh trong hàm băm &amp; mật mã cổ điển (<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d4-6-ung-dung-dong-du">Bài 4.6</a>) và đẳng cấu đồ thị (Chương 7). Muốn áp dụng sâu vào lập trình và AI/ML, học tiếp <a href="/courses/python/learn?lessonSlug=py-2-1-ham">Python · 2.1 Định nghĩa hàm và tham số</a>, <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-1-2-ham-so">Math for ML · 1.2 Hàm số như cỗ máy và hàm hợp</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-1-hash-map">DSA Interview · 1.1 Hash map và set</a>, cùng hai môn Academy <a href="/academy/courses/data-structures-and-algorithms">CSD201</a> và <a href="/academy/courses/introduction-to-databases">DBI202</a>.</li>
</ul>

<div class="callout warn"><strong>★ Nâng cao / ngoài giáo trình (không thi MAD101):</strong> Hai mở rộng cực thú vị trong Rosen 2.3–2.5: (1) <strong>Song ánh và các bậc vô hạn (Cantor):</strong> Hai tập vô hạn được định nghĩa có <em>cùng lực lượng</em> nếu tồn tại một <strong>song ánh</strong> giữa chúng! Như đã gợi mở ở Bài 2.2, tập <code>ℤ</code> và tập <code>ℕ</code> có CÙNG kích thước nhờ song ánh <code>f(n) = 2n</code> (khi <code>n ≥ 0</code>) và <code>f(n) = −2n − 1</code> (khi <code>n &lt; 0</code>) — dù nhìn bằng mắt <code>ℕ</code> có vẻ chỉ bằng "một nửa" <code>ℤ</code>! Ngay cả tập số hữu tỉ <code>ℚ</code> cũng đếm được, nhưng nhà toán học Georg Cantor chứng minh KHÔNG tồn tại toàn ánh nào từ <code>ℕ</code> lên <code>ℝ</code> (<code>ℝ</code> là một cái vô hạn lớn hơn hẳn!). (2) <strong>Hàm bộ phận (Partial functions — Rosen 2.3, FLM đã bỏ):</strong> Cho phép hàm không xác định tại một vài điểm đầu vào (như <code>1 / x</code> tại <code>x = 0</code> hoặc <code>Map.get(key)</code> khi không thấy khoá). Các ngôn ngữ hiện đại biến hàm bộ phận trở lại thành hàm toàn phần an toàn bằng cách nới rộng đối miền thành <code>B ∪ {null}</code>, <code>Optional&lt;B&gt;</code> trong Java, hay <code>B | undefined</code> trong TypeScript!</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Dưới góc nhìn toán học, vì sao mã hoá AES giải mã ngược lại được còn băm SHA-256 thì không?"</strong><br>
  <em>Trả lời ngắn gọn:</em> Với một khoá cố định, AES là một <strong>song ánh</strong> (vừa đơn ánh vừa toàn ánh) trên tập các khối 128-bit nên tồn tại duy nhất hàm ngược <code>AES⁻¹</code>. Còn SHA-256 ánh xạ miền vô hạn (mọi chuỗi byte) vào đối miền hữu hạn 256-bit, nên chắc chắn KHÔNG đơn ánh (va chạm luôn tồn tại về mặt toán học) và được thiết kế một chiều để không thể truy ngược tiền ảnh trong thực tế.</li>
  <li><strong>"Làm sao tính tổng số trang phân trang cho <code>N</code> bản ghi với <code>k</code> bản ghi/trang mà không bị sai số dấu phẩy động?"</strong><br>
  <em>Trả lời ngắn gọn:</em> Về toán học đó là hàm trần <code>⌈N / k⌉</code>. Với số nguyên dương, dùng phép chia nguyên <strong><code>(N + k − 1) // k</code></strong> (Python) hoặc <code>Math.ceilDiv(N, k)</code> (Java 18+). Khác với <code>Math.ceil(N / k)</code>, công thức nguyên không bao giờ dính lỗi làm tròn của IEEE-754 float64 (chuẩn số thực dấu phẩy động 64-bit trong JS/Python/Java, chỉ biểu diễn chính xác số nguyên tới 2<sup>53</sup> ≈ 9 × 10<sup>15</sup>) khi <code>N</code> rất lớn (vd bộ đếm 64-bit).</li>
  <li><strong>"Trong lập trình hàm / JavaScript, <code>compose(f, g)(x)</code> khác gì <code>pipe(f, g)(x)</code>?"</strong><br>
  <em>Trả lời ngắn gọn:</em> <code>compose(f, g)(x)</code> tuân theo đúng phép hợp thành toán học <code>(f ∘ g)(x) = f(g(x))</code> — chạy <strong>từ phải sang trái</strong> (<code>g</code> trước, <code>f</code> sau). Còn <code>pipe(f, g)(x)</code> chạy <strong>từ trái sang phải</strong> (<code>g(f(x))</code>), giúp nhiều lập trình viên đọc dòng chảy dữ liệu tự nhiên hơn từ trên xuống dưới.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Tính tay trên giấy trước (4 phút):</strong> So sánh <code>f : ℤ → ℤ, f(x) = 2x + 5</code> với <code>g : ℝ → ℝ, g(x) = 2x + 5</code>. Hàm nào toàn ánh? Hàm nào song ánh? Viết công thức hàm ngược của hàm song ánh.</li>
    <li><strong>Tính tay trên giấy trước (4 phút):</strong> Cho <code>f(x) = 3x − 2</code> và <code>g(x) = x² + 1</code> trên <code>ℝ → ℝ</code>, tính CẢ HAI giá trị <code>(f ∘ g)(3)</code> và <code>(g ∘ f)(3)</code>.</li>
    <li><strong>Tính tay trên giấy trước (4 phút):</strong> Tính <code>⌊−3.7⌋</code>, <code>⌈−3.7⌉</code>, <code>⌊0.5 + ⌈0.5⌉⌋</code>, và số byte tối thiểu để lưu <code>2029</code> bit.</li>
    <li><strong>Kiểm lại bằng Python (5 phút):</strong> Cho hai tập hữu hạn <code>A = {1, 2, 3, 4}</code>, <code>B = {w, x, y, z}</code> và ánh xạ <code>f = {1: 'y', 2: 'w', 3: 'z', 4: 'x'}</code>. Viết một tệp Python ngắn để kiểm lại Bước 1–3 VÀ kiểm xem <code>f</code> có đơn ánh, toàn ánh, song ánh không, rồi in ra hàm ngược <code>f⁻¹</code>!</li>
  </ol>
  <p><strong>Đạt khi:</strong> Đáp số tính tay và output Python khớp từng con số: Bước 1 kết luận <code>f</code> trên <code>ℤ → ℤ</code> <strong>CHỈ đơn ánh</strong> (với <code>y = 0</code> thì <code>x = −2.5 ∉ ℤ</code>), còn <code>g</code> trên <code>ℝ → ℝ</code> là <strong>song ánh</strong> với <strong><code>g⁻¹(y) = (y − 5) / 2</code></strong>; Bước 2 ra <strong><code>(f ∘ g)(3) = 28</code></strong> và <strong><code>(g ∘ f)(3) = 50</code></strong>; Bước 3 ra <strong><code>⌊−3.7⌋ = −4</code>, <code>⌈−3.7⌉ = −3</code>, <code>⌊0.5 + ⌈0.5⌉⌋ = 1</code>, <code>⌈2029 / 8⌉ = 254</code> byte</strong>; Bước 4 báo <strong><code>injective=True, onto=True, bijection=True</code></strong> cùng <strong><code>f⁻¹ = {'w': 2, 'x': 4, 'y': 1, 'z': 3}</code></strong>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Function (Hàm số: f : A → B)</span><span class="v">Quy tắc gán mỗi phần tử a ∈ A với ĐÚNG MỘT phần tử f(a) ∈ B (không thiếu ảnh, không chẻ đôi ảnh).</span></div>
  <div class="kv"><span class="k">Domain, Codomain &amp; Range (Miền, Đối miền &amp; Tập ảnh)</span><span class="v">Miền = tập đầu vào A; Đối miền = tập đích khai báo B; Tập ảnh = các giá trị thật sự trúng f(A) ⊆ B.</span></div>
  <div class="kv"><span class="k">Image &amp; Preimage (Ảnh &amp; Tiền ảnh)</span><span class="v">Nếu f(a) = b thì b là ảnh duy nhất của a, còn a là một tiền ảnh của b.</span></div>
  <div class="kv"><span class="k">One-to-one / Injective (Đơn ánh)</span><span class="v">Đầu vào khác cho đầu ra khác: f(a) = f(b) → a = b (mỗi phần tử của B nhận tối đa 1 mũi tên).</span></div>
  <div class="kv"><span class="k">Onto / Surjective (Toàn ánh)</span><span class="v">Mọi phần tử của B đều có tiền ảnh: ∀y ∈ B ∃x ∈ A (f(x) = y), tức Tập ảnh = Đối miền.</span></div>
  <div class="kv"><span class="k">Bijection &amp; Inverse (Song ánh &amp; Hàm ngược f⁻¹)</span><span class="v">Vừa đơn ánh vừa toàn ánh; hàm ngược f⁻¹ : B → A tồn tại KHI VÀ CHỈ KHI f là song ánh.</span></div>
  <div class="kv"><span class="k">Composition (Hàm hợp thành: f ∘ g)</span><span class="v">(f ∘ g)(a) = f(g(a)) — chạy từ PHẢI SANG TRÁI (g trước, f sau); cần g(A) ⊆ miền(f), và f ∘ g ≠ g ∘ f.</span></div>
  <div class="kv"><span class="k">Floor ⌊x⌋ &amp; Ceiling ⌈x⌉ (Hàm sàn &amp; Hàm trần)</span><span class="v">⌊x⌋ làm tròn xuống về −∞ (⌊−2.3⌋ = −3); ⌈x⌉ làm tròn lên về +∞ (⌈−2.3⌉ = −2; số byte = ⌈bit / 8⌉).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Đọc miền xác định TRƯỚC khi kết luận quy tắc có phải hàm:</strong> Mọi <code>a ∈ A</code> phải có đúng MỘT ảnh trong <code>B</code>. Soi kỹ chia cho 0, căn âm và dấu <code>±</code> — nhớ <code>1 / (x² − 3)</code> hỏng trên <code>ℝ</code> nhưng LÀ hàm chuẩn trên <code>ℤ</code>!</li>
  <li><strong>Đổi miền hoặc đối miền là đổi kết luận đơn/toàn/song ánh:</strong> <code>3x − 2</code> song ánh trên <code>ℝ → ℝ</code> nhưng KHÔNG toàn ánh trên <code>ℤ → ℤ</code>; <code>x + 2</code> song ánh trên <code>ℤ → ℤ</code> nhưng KHÔNG toàn ánh trên <code>ℕ → ℕ</code> (vì <code>0 ∈ ℕ</code>).</li>
  <li><strong>Hàm ngược <code>f⁻¹</code> tồn tại KHI VÀ CHỈ KHI <code>f</code> là song ánh:</strong> Đừng bao giờ nhầm <code>f⁻¹(x)</code> với <code>1 / f(x)</code>, và luôn thay thử một số vào <code>f(f⁻¹(y))</code> để kiểm tra!</li>
  <li><strong>Hàm hợp thành <code>(f ∘ g)(a) = f(g(a))</code> chạy TỪ PHẢI SANG TRÁI:</strong> Chạy <code>g</code> trước rồi mới đưa vào <code>f</code>; không giao hoán (<code>f ∘ g ≠ g ∘ f</code>), và đảo ngược thì đổi thứ tự: <code>(f ∘ g)⁻¹ = g⁻¹ ∘ f⁻¹</code>.</li>
  <li><strong>Làm chủ bẫy số âm của hàm sàn/trần:</strong> Sàn đi sang TRÁI (<code>⌊−2.3⌋ = −3 ≠ int(−2.3)</code>), trần đi sang PHẢI (<code>⌈−2.3⌉ = −2</code>), <code>⌊−x⌋ = −⌈x⌉</code>, và KHÔNG tách <code>⌊x + y⌋</code> trừ khi có ít nhất một số nguyên!</li>
  <li><strong>Đóng gói dùng trần, đếm trọn vẹn dùng sàn:</strong> Số byte cho <code>N</code> bit = <code>⌈N / 8⌉</code>, số trang = <code>⌈N / k⌉ = (N + k − 1) // k</code>, còn số khung mạng truyền nguyên vẹn = <code>⌊(R · T) / F⌋</code>.</li>
</ul>

<a class="link-card" href="https://docs.python.org/3/library/math.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Python 3 — mô-đun math (floor, ceil, trunc, sqrt)</span><span class="lc-sub">Tra cứu nhanh sự khác nhau giữa math.floor(), math.ceil() và int() / math.trunc() khi gặp số âm.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/stdtypes.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Python 3 — Kiểu dựng sẵn (dict &amp; set)</span><span class="lc-sub">Tham khảo cách biểu diễn hàm trên miền hữu hạn bằng dict và kiểm đơn ánh, toàn ánh bằng set.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Giáo trình và bài tập miễn phí của MIT về hàm số, song ánh, quy tắc ánh xạ và lực lượng tập vô hạn.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAD101 — Luyện đề PT1 &amp; FE thật</span><span class="lc-sub">Đề trắc nghiệm tiếng Anh có tính giờ với đủ dạng nhận diện hàm, song ánh ℤ → ℕ, hàm ngược và hợp thành sàn/trần.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-6-day-va-tong">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo: 2.6 — Dãy và tổng (Sequences and summations)</span><span class="lc-sub">Một dãy số chính là một hàm từ ℕ vào một tập hợp — bài kế tiếp học cấp số cộng, cấp số nhân và tổng Σ.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.6 — Sequences and summations: arithmetic, geometric, Σ notation and closed forms|||2.6 — Dãy và tổng: cấp số cộng, cấp số nhân, ký hiệu Σ và công thức đóng",
      slug: "mad101-d2-6-day-va-tong",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Dãy và tổng theo Rosen 2.4: số hạng tổng quát, cấp số cộng/nhân, ký hiệu Σ, đổi chỉ số, tổng lồng nhau, công thức đóng Σk/Σk²/Σk³/Σrᵏ, tổng vô hạn |r| < 1, đếm vòng lặp và Python kiểm chứng.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAD101 · Chapter 2 · Lesson 2.6 · Rosen 2.4 · FLM 2.4 (Sessions 9–14)</span>
<h2>Sequences and summations: arithmetic, geometric, Σ notation and closed forms</h2>
<p class="lead">In <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-5-ham">Lesson 2.5</a>, you learned what a function is. A <strong>sequence</strong> is simply a function whose domain is a consecutive set of integers — like an array indexed by <code>0, 1, 2, …</code> — and a <strong>summation</strong> (written with the Greek letter <strong>Σ</strong>, pronounced <em>"sigma"</em>, meaning "add them all up") is the mathematical equivalent of a <code>for</code> loop with an accumulator. While the short video overview in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-2-2-ham-day">Lesson 2.2</a> previews a few formulas, this lesson builds complete mastery from zero to Final Exam speed on <strong>Kenneth Rosen Section 2.4</strong> (<em>Sequences and Summations</em> — <strong>FLM Section 2.4, Sessions 9–14, CLO2</strong>). Note per the FPTU FLM syllabus: <em>recurrence relations</em> from Rosen 2.4 are deferred to <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-4-he-thuc-truy-hoi">Lesson 6.4</a>, and recursive definitions are covered in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-4-dinh-nghia-de-quy">Lesson 5.4</a>. Next up are Chapter 2 exercises in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-7-lab">Lesson 2.7</a>, and you will use every Σ formula from today directly when counting loop complexity in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-4-do-phuc-tap">Lesson 3.4</a>.</p>

<h3>1. What is a sequence? General terms and finding a formula from initial terms</h3>
<p>In everyday programming, an array <code>a[0], a[1], a[2], …</code> stores an ordered list of values indexed by integers. Mathematics calls the exact same object a <strong>sequence</strong>:</p>

<div class="formula"><span class="lbl">Definition of a Sequence (Rosen 2.4)</span>A sequence is a function &nbsp; f : S → A &nbsp; where S ⊆ ℤ is typically {0, 1, 2, …} or {1, 2, 3, …}.<br>Notation: &nbsp; a<sub>n</sub> = f(n) &nbsp; is the <strong>n-th term</strong> (index n), and &nbsp; {a<sub>n</sub>} &nbsp; denotes the entire sequence.</div>

<p>Let us unpack every piece of notation so nothing feels intimidating:</p>
<ul>
  <li><strong><code>a<sub>n</sub></code></strong> (read aloud: <em>"a sub n"</em>): the value sitting at position <code>n</code>. Think of <code>a<sub>n</sub></code> as <code>a[n]</code> in JavaScript, Java, or Python!</li>
  <li><strong><code>{a<sub>n</sub>}</code></strong> (read aloud: <em>"the sequence a sub n"</em>): Rosen uses curly braces for a sequence — do NOT confuse this with a set! In a <strong>set</strong>, order does not matter and duplicates collapse (<code>{1, 0, 0} = {0, 1}</code>). In a <strong>sequence</strong>, <strong>order matters and duplicates count</strong> (<code>1, 0, 0, 1, 1, 1, …</code> is completely different from <code>{0, 1}</code>!).</li>
  <li><strong>Starting index — ALWAYS check <code>n = 0</code> vs <code>n = 1</code>!</strong> Some problems start at <code>a<sub>0</sub></code> (just like arrays in JS/Java/Python), while others start at <code>a<sub>1</sub></code> (like 1-based numbering in many exam questions). Always read the first index stated in the problem before plugging in!</li>
  <li><strong>Strings (Rosen 2.4):</strong> A <strong>string</strong> is simply a <em>finite sequence</em> of characters written side by side without commas, e.g., <code>abcd</code> has length <code>4</code>. The <strong>empty string</strong> (written <code>λ</code>, read <em>"lambda"</em>) has length <code>0</code>.</li>
</ul>

<p><strong>Finding a general formula from the first few terms — and one crucial warning:</strong> Many exercises give you 5 or 6 terms (say <code>2, 5, 10, 17, 26, …</code>) and ask for a formula for <code>a<sub>n</sub></code>. Follow this systematic 4-step pattern-spotting workflow instead of staring randomly:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Check consecutive differences</span><span class="lz-d">Compute <code>a<sub>k+1</sub> − a<sub>k</sub></code>. If constant (= <code>d</code>), it is an <strong>arithmetic progression</strong>. If the <em>differences of differences</em> (2nd differences) are constant, the formula is quadratic (like <code>n² + c</code>)!</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Check consecutive ratios</span><span class="lz-d">Compute <code>a<sub>k+1</sub> / a<sub>k</sub></code> (when terms are non-zero). If constant (= <code>r</code>), it is a <strong>geometric progression</strong>! Watch for alternating signs (<code>r &lt; 0</code>, e.g. <code>r = −2</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Compare against classic templates</span><span class="lz-d">Check <code>n²</code> (<code>1, 4, 9, 16, 25</code>), <code>n³</code> (<code>1, 8, 27, 64</code>), <code>2<sup>n</sup></code> (<code>1, 2, 4, 8, 16</code>), <code>n!</code> (<code>1, 2, 6, 24, 120</code>), or shifted versions like <code>n² + 1</code> or <code>2<sup>n</sup> − 1</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Look for alternating or block rules</span><span class="lz-d">Signs flipping every step ⇒ factor <code>(−1)<sup>n</sup></code> or <code>(−1)<sup>n+1</sup></code>. Repeating runs of length <code>1, 2, 3, …</code> (like <code>1, 0, 0, 1, 1, 1, 0, 0, 0, 0, …</code> on real FE!) ⇒ use triangular numbers <code>T(k) = k(k + 1) / 2</code> to locate which block <code>n</code> falls in!</span></div>
</div>

<p><strong>"What if…?" — Can two different formulas share the exact same first 4 terms?</strong> YES! Rosen 2.4 emphasizes an essential mathematical truth: <em>a finite list of initial terms NEVER uniquely determines a sequence</em>. For example, <code>1, 2, 4, 8, …</code> matches <code>a<sub>n</sub> = 2<sup>n−1</sup></code> (giving <code>16</code> next), yet the polynomial <code>b<sub>n</sub> = (n³ − 3n² + 8n) / 6</code> ALSO produces <code>1, 2, 4, 8</code> for <code>n = 1, 2, 3, 4</code> — and then outputs <code>15</code> at <code>n = 5</code>! That is why exams ask for a <em>simple</em> rule or specify the pattern explicitly (and why mathematicians created the <strong>OEIS</strong> — Online Encyclopedia of Integer Sequences — to look up real sequences from their opening terms).</p>

<h3>2. Arithmetic progressions and geometric progressions</h3>
<p>Two sequence families dominate both MAD101 exams and computer science: <strong>arithmetic progressions</strong> (adding a fixed step every time) and <strong>geometric progressions</strong> (multiplying by a fixed factor every time).</p>

<div class="formula"><span class="lbl">Arithmetic &amp; Geometric Progressions (Rosen 2.4)</span><strong>Arithmetic progression (AP):</strong> &nbsp; a, a + d, a + 2d, …, a + nd, …<br>&nbsp;&nbsp; 0-indexed: a<sub>n</sub> = a + n·d &nbsp;(n ≥ 0) &nbsp;|&nbsp; 1-indexed: a<sub>n</sub> = a<sub>1</sub> + (n − 1)·d &nbsp;(n ≥ 1)<br><strong>Geometric progression (GP):</strong> &nbsp; a, a·r, a·r², …, a·r<sup>n</sup>, …<br>&nbsp;&nbsp; 0-indexed: a<sub>n</sub> = a · r<sup>n</sup> &nbsp;(n ≥ 0) &nbsp;|&nbsp; 1-indexed: a<sub>n</sub> = a<sub>1</sub> · r<sup>n−1</sup> &nbsp;(n ≥ 1)</div>

<p>Unpacking the symbols and conditions:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Initial term (a or a<sub>1</sub>)</span><span class="v">The starting value of the sequence (<code>a<sub>0</sub></code> in Rosen's 0-based definition, or <code>a<sub>1</sub></code> in 1-based indexing).</span></div>
  <div class="kv"><span class="k">Common difference (d)</span><span class="v">The constant added at every step in an AP: <code>d = a<sub>k+1</sub> − a<sub>k</sub></code> for ALL <code>k</code>. Can be positive, negative (decreasing AP), or zero (constant sequence).</span></div>
  <div class="kv"><span class="k">Common ratio (r)</span><span class="v">The constant multiplied at every step in a GP: <code>r = a<sub>k+1</sub> / a<sub>k</sub></code> for ALL <code>k</code> (requires <code>a ≠ 0</code> to divide). Can be negative (alternating signs) or a fraction (<code>|r| &lt; 1</code> shrinks toward 0).</span></div>
  <div class="kv"><span class="k">Neither AP nor GP</span><span class="v">Sequences like <code>1, 1/3, 1/5, 1/7, …</code> (denominators are AP, NOT the terms themselves!) or <code>2, 5, 10, 17, …</code> fail both tests.</span></div>
</div>

<p><strong>Everyday FPTU &amp; software analogies:</strong></p>
<ul>
  <li><strong>Arithmetic progression (linear growth):</strong> You put aside <code>200,000 VND</code> every week from your dorm allowance starting with <code>500,000 VND</code> already saved: <code>500k, 700k, 900k, 1,100k, …</code> (<code>a = 500k, d = 200k</code>). In code, a fixed-interval polling timer (check API status every <code>5</code> seconds: <code>0s, 5s, 10s, 15s, …</code>) or memory addresses of consecutive <code>int32</code> elements in an array (<code>base, base + 4, base + 8, …</code>) is an arithmetic progression!</li>
  <li><strong>Geometric progression (exponential growth or decay):</strong> When a Spring Boot or Node.js microservice calls an external payment API and gets a timeout, engineers use <strong>exponential backoff</strong>: wait <code>1s, 2s, 4s, 8s, 16s, …</code> (<code>a = 1, r = 2</code>) so retries do not hammer a struggling server! Conversely, radioactive decay or a cache hit probability decaying by <code>1/2</code> each hop is a geometric progression with <code>|r| &lt; 1</code>.</li>
</ul>

<p><strong>"What if…?" — Change <code>d</code> or <code>r</code> slightly:</strong></p>
<ul>
  <li>If <code>d &lt; 0</code> (e.g., <code>14, 9, 4, −1, −6, …</code> with <code>d = −5</code>), it is STILL a perfectly valid arithmetic progression — students often forget an AP can decrease!</li>
  <li>If <code>r = −1</code> (e.g., <code>2, −2, 2, −2, …</code>), it IS a geometric progression (constant ratio <code>−1</code>), NOT an arithmetic progression (differences alternate <code>−4, +4, −4, +4</code>!).</li>
  <li>If <code>1, 1/3, 1/5, 1/7, …</code> appears on an exam (exact style of real MAD101 FE!), check the differences: <code>1/3 − 1 = −2/3</code>, while <code>1/5 − 1/3 = −2/15 ≠ −2/3</code>. Even though the <em>denominators</em> form an AP, the fractions themselves are <strong>NEITHER AP NOR GP</strong>!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Mixing up 0-indexed vs 1-indexed formulas, or mistaking reciprocal-AP for AP!</strong> (1) Rosen writes <code>a<sub>n</sub> = a + nd</code> starting at <code>n = 0</code>, so the <strong>1st term</strong> is <code>a<sub>0</sub></code> and the <strong>10th term</strong> is <code>a<sub>9</sub> = a + 9d</code> (NOT <code>a + 10d</code>!). If a question starts at <code>a<sub>1</sub></code>, then the <code>n</code>-th term is <code>a<sub>1</sub> + (n − 1)d</code>. Always check what <code>a<sub>0</sub></code> or <code>a<sub>1</sub></code> equals before calculating! (2) Seeing <code>1, 1/3, 1/5, 1/7</code> and picking "arithmetic progression" because the denominators step by <code>+2</code> is a classic FE trap — always subtract the actual terms!</p></div>

<h3>3. Summation notation (Σ), index shifting, linearity and double summations</h3>
<p>Writing <code>a<sub>1</sub> + a<sub>2</sub> + … + a<sub>100</sub></code> gets messy fast, especially when two loops are nested inside each other. Mathematicians compress sums using the capital Greek letter <strong>Σ</strong> (read aloud: <em>"sigma"</em> — the Greek equivalent of <strong>S</strong> for <strong>Sum</strong>, meaning <em>"add everything up"</em>).</p>

<div class="formula"><span class="lbl">Summation Notation, Linearity &amp; Index Shifting (Rosen 2.4)</span><strong>Definition:</strong> &nbsp; Σ<sub>j=m</sub><sup>n</sup> a<sub>j</sub> = a<sub>m</sub> + a<sub>m+1</sub> + … + a<sub>n</sub> &nbsp;&nbsp; (number of terms = <strong>n − m + 1</strong> when m ≤ n; equals 0 if m &gt; n)<br><strong>Set-indexed sum:</strong> &nbsp; Σ<sub>s∈S</sub> f(s) = sum of f(s) over EVERY distinct element s in finite set S<br><strong>Linearity:</strong> &nbsp; Σ<sub>k=m</sub><sup>n</sup> (c·a<sub>k</sub> + b<sub>k</sub>) = c · Σ<sub>k=m</sub><sup>n</sup> a<sub>k</sub> + Σ<sub>k=m</sub><sup>n</sup> b<sub>k</sub> &nbsp;&nbsp; (constant c pulls outside!)<br><strong>Splitting:</strong> &nbsp; Σ<sub>k=m</sub><sup>n</sup> a<sub>k</sub> = Σ<sub>k=1</sub><sup>n</sup> a<sub>k</sub> − Σ<sub>k=1</sub><sup>m−1</sup> a<sub>k</sub> &nbsp;&nbsp; (for 1 &lt; m ≤ n)<br><strong>Index shift (k = j − s):</strong> &nbsp; Σ<sub>j=m</sub><sup>n</sup> f(j) = Σ<sub>k=m−s</sub><sup>n−s</sup> f(k + s)</div>

<p>Read the anatomy of a Σ expression from bottom to top — it is a 1-to-1 translation of a Python <code>for</code> loop:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Upper limit (n)</span><span class="lz-v">The LAST value of the loop variable (<strong>INCLUSIVE!</strong> Unlike Python's <code>range(m, n)</code> which stops at <code>n − 1</code>, math Σ includes <code>n</code>, so Python needs <code>range(m, n + 1)</code>!).</span></div>
  <div class="lz-layer"><span class="lz-k">Σ symbol</span><span class="lz-v">Pronounced <em>"sigma"</em> — acts like <code>total = 0; total += …</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Summand a<sub>j</sub></span><span class="lz-v">The expression added at each step. The index <code>j</code> is a <strong>dummy variable</strong>: <code>Σ<sub>j=1</sub><sup>5</sup> j²</code> and <code>Σ<sub>k=1</sub><sup>5</sup> k²</code> are 100% identical!</span></div>
  <div class="lz-layer"><span class="lz-k">Lower limit (j = m)</span><span class="lz-v">The STARTING value of the loop variable. Does NOT have to be <code>0</code> or <code>1</code> — watch out when <code>m = 2</code> or <code>m = 10</code>!</span></div>
  <div class="lz-layer"><span class="lz-k">Term count</span><span class="lz-v">Always <strong><code>n − m + 1</code></strong> terms (NOT <code>n − m</code>!). Example: from <code>10</code> to <code>50</code> inclusive has <code>50 − 10 + 1 = 41</code> terms!</span></div>
</div>

<p><strong>How to do index shifting without EVER making a sign error:</strong> Suppose you see <code>Σ<sub>j=4</sub><sup>10</sup> (j − 3)²</code> and want the lower limit to start at <code>1</code> so you can use a standard formula:</p>
<ol>
  <li><strong>Define the new variable:</strong> Set <code>k = j − 3</code> (so <code>j = k + 3</code>).</li>
  <li><strong>Update BOTH limits:</strong> When <code>j = 4 ⇒ k = 4 − 3 = 1</code>. When <code>j = 10 ⇒ k = 10 − 3 = 7</code>.</li>
  <li><strong>Substitute inside:</strong> <code>(j − 3)²</code> becomes <code>k²</code>, giving <code>Σ<sub>k=1</sub><sup>7</sup> k²</code>.</li>
  <li><strong>2-second sanity check:</strong> Compare the FIRST term (original at <code>j = 4</code>: <code>(4 − 3)² = 1²</code>; new at <code>k = 1</code>: <code>1²</code>) and LAST term (original at <code>j = 10</code>: <code>7²</code>; new at <code>k = 7</code>: <code>7²</code>). Exact match!</li>
</ol>
<p><em>Golden mnemonic:</em> shifting the limits <strong>DOWN</strong> by <code>s</code> shifts the variable inside the summand <strong>UP</strong> by <code>s</code> (replacing <code>j</code> with <code>k + s</code>) — the two opposite shifts cancel so the actual terms added stay identical!</p>

<p><strong>Double summations (<code>Σ Σ</code>) — two nested <code>for</code> loops!</strong> Always evaluate from the <strong>INSIDE OUT</strong>: hold the outer variable constant while summing the inner loop completely, then sum the result over the outer variable!</p>
<ul>
  <li><strong>Case A — Dependent limits (triangular loop, VERY common on FE!):</strong> For <code>Σ<sub>i=1</sub><sup>n</sup> Σ<sub>j=i</sub><sup>n</sup> f(i, j)</code>, the inner lower limit <code>j = i</code> DEPENDS on <code>i</code>! You CANNOT separate the two sums. Instead, compute the inner sum as a function of <code>i</code> first! For example, <code>Σ<sub>j=i</sub><sup>6</sup> 3</code> adds the constant <code>3</code> exactly <code>6 − i + 1 = 7 − i</code> times, giving <code>3(7 − i)</code>; then sum over <code>i = 1..6</code>!</li>
  <li><strong>Case B — Independent limits with a product (separable, VERY common on PT1!):</strong> When the inner limits do NOT depend on <code>i</code> AND the summand factors as <code>g(i) · h(j)</code>, you can pull <code>g(i)</code> completely out of the inner sum:
  <br><code>Σ<sub>i∈S</sub> Σ<sub>j∈T</sub> g(i) · h(j) = (Σ<sub>i∈S</sub> g(i)) · (Σ<sub>j∈T</sub> h(j))</code>!
  <br>Instead of computing <code>|S| × |T|</code> products and adding them, you compute TWO tiny sums and multiply ONCE!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Three deadly Σ mistakes on PT1 &amp; FE!</strong> (1) <strong>Off-by-one term count:</strong> <code>Σ<sub>k=10</sub><sup>50</sup> 1</code> has <code>50 − 10 + 1 = 41</code> terms, NOT <code>50 − 10 = 40</code>! Likewise, when splitting <code>Σ<sub>k=10</sub><sup>50</sup></code>, subtract <code>Σ<sub>k=1</sub><sup>9</sup></code> (stopping at <strong><code>m − 1 = 9</code></strong>, NOT <code>10</code> — otherwise you accidentally throw away the <code>k = 10</code> term!). (2) <strong>Ignoring a dependent inner bound:</strong> In <code>Σ<sub>i=1</sub><sup>6</sup> Σ<sub>j=i</sub><sup>6</sup> 4</code>, replacing <code>j = i</code> with <code>j = 1</code> gives <code>6 × 6 × 4 = 144</code> instead of the true <code>21 × 4 = 84</code>! (3) <strong>Factoring a sum instead of a product:</strong> <code>Σ<sub>i=1</sub><sup>3</sup> Σ<sub>j=1</sub><sup>3</sup> (i + j)</code> is NOT <code>(Σ i) + (Σ j)</code>! Pull out a constant factor ONLY when terms are <em>multiplied</em>, never when added!</p></div>

<h3>4. Special summation closed forms (Rosen Table 2) and infinite geometric series</h3>
<p>Computing <code>1 + 2 + … + 1000</code> by adding one term at a time takes <code>O(n)</code> work. A <strong>closed form</strong> replaces the entire Σ with a short algebraic formula you can evaluate in <code>O(1)</code> time — just a few multiplications and divisions!</p>

<div class="formula"><span class="lbl">Core Closed-Form Summations (Rosen 2.4 Theorem 1 &amp; Table 2)</span><strong>(1) Constant:</strong> &nbsp; Σ<sub>k=m</sub><sup>n</sup> c = c · (n − m + 1) &nbsp;&nbsp; (special case m = 1: Σ<sub>k=1</sub><sup>n</sup> c = c · n)<br><strong>(2) First n integers:</strong> &nbsp; Σ<sub>k=1</sub><sup>n</sup> k = n(n + 1) / 2<br><strong>(3) Sum of squares:</strong> &nbsp; Σ<sub>k=1</sub><sup>n</sup> k² = n(n + 1)(2n + 1) / 6<br><strong>(4) Sum of cubes:</strong> &nbsp; Σ<sub>k=1</sub><sup>n</sup> k³ = [ n(n + 1) / 2 ]² = n²(n + 1)² / 4<br><strong>(5) Finite geometric (r ≠ 1):</strong> &nbsp; Σ<sub>k=0</sub><sup>n</sup> a · r<sup>k</sup> = (a · r<sup>n+1</sup> − a) / (r − 1) = a(1 − r<sup>n+1</sup>) / (1 − r) &nbsp;&nbsp; [if r = 1: a(n + 1)]<br><strong>(6) Infinite geometric (|r| &lt; 1 ONLY):</strong> &nbsp; Σ<sub>k=0</sub><sup>∞</sup> a · r<sup>k</sup> = a / (1 − r) &nbsp;&nbsp; [general start k = m: (a · r<sup>m</sup>) / (1 − r)]<br><strong>(7) Weighted infinite (|x| &lt; 1 ONLY):</strong> &nbsp; Σ<sub>k=1</sub><sup>∞</sup> k · x<sup>k−1</sup> = 1 / (1 − x)²</div>

<p><strong>DO NOT memorize blindly — understand WHY every formula has its shape!</strong></p>
<ul>
  <li><strong>Why <code>Σ<sub>k=1</sub><sup>n</sup> k = n(n + 1) / 2</code> (classic pairing trick):</strong> Write the sum forwards and backwards underneath each other, then add columns:
  <br><code>S = 1 + 2 + 3 + … + (n − 1) + n</code>
  <br><code>S = n + (n − 1) + (n − 2) + … + 2 + 1</code>
  <br>Every single column sums to <code>n + 1</code>, and there are <code>n</code> columns, so <code>2S = n(n + 1) ⇒ S = n(n + 1) / 2</code>!
  <br><em>Instant corollaries (tested on FE!):</em>
  <br>– Sum of the first <code>n</code> <strong>even</strong> positive integers: <code>2 + 4 + … + 2n = 2 · Σ<sub>k=1</sub><sup>n</sup> k =</code> <strong><code>n(n + 1)</code></strong>!
  <br>– Sum of the first <code>n</code> <strong>odd</strong> positive integers: <code>1 + 3 + … + (2n − 1) = 2 · n(n + 1)/2 − n =</code> <strong><code>n²</code></strong>!
  <br>– Sum of ANY finite arithmetic progression with <code>N</code> terms: <strong><code>N · (first + last) / 2</code></strong> (same pairing logic!).</li>

  <li><strong>Why <code>Σ<sub>k=1</sub><sup>n</sup> k² = n(n + 1)(2n + 1) / 6</code> (telescoping trick):</strong> Notice the identity <code>(k + 1)³ − k³ = 3k² + 3k + 1</code>. Sum BOTH sides from <code>k = 1</code> to <code>n</code>! On the left side, consecutive cubes cancel each other like a collapsing telescope (<code>2³ − 1³ + 3³ − 2³ + … + (n + 1)³ − n³</code>), leaving ONLY <code>(n + 1)³ − 1</code>! On the right side, you get <code>3(Σ k²) + 3(Σ k) + n</code>. Plugging in <code>Σ k = n(n + 1)/2</code> and solving for <code>Σ k²</code> gives <code>n(n + 1)(2n + 1) / 6</code>! (In <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-2-quy-nap">Lesson 5.2</a>, you will also prove <code>Σ k²</code> and <code>Σ k³</code> cleanly by mathematical induction!)</li>

  <li><strong>Why <code>Σ<sub>k=0</sub><sup>n</sup> a · r<sup>k</sup> = (a · r<sup>n+1</sup> − a) / (r − 1)</code> (multiply-by-<code>r</code> and subtract):</strong>
  <br>Let <code>S = a + ar + ar² + … + ar<sup>n</sup></code>.
  <br>Multiply both sides by <code>r</code>: <code>r·S = ar + ar² + … + ar<sup>n</sup> + ar<sup>n+1</sup></code>.
  <br>Subtract the first line from the second — EVERY middle term cancels! Only the last term minus the first survives:
  <br><code>(r − 1)·S = a·r<sup>n+1</sup> − a ⇒ S = (a·r<sup>n+1</sup> − a) / (r − 1)</code> (valid whenever <code>r ≠ 1</code>, because we cannot divide by <code>0</code>!).
  <br><em>Binary computer science gem:</em> Setting <code>a = 1, r = 2</code> gives <strong><code>1 + 2 + 4 + … + 2<sup>n</sup> = 2<sup>n+1</sup> − 1</code></strong>! That is literally why an 8-bit unsigned integer (<code>1 + 2 + 4 + … + 128 = 2⁸ − 1</code>) has maximum value <code>255</code>, and a 32-bit unsigned integer maxes out at <code>2³² − 1 = 4,294,967,295</code>!</li>

  <li><strong>Why infinite geometric sum <code>Σ<sub>k=0</sub><sup>∞</sup> a · r<sup>k</sup> = a / (1 − r)</code> REQUIRES <code>|r| &lt; 1</code>:</strong> Imagine a 1-meter pizza strip. First you eat <code>1/2</code> meter, then half of what remains (<code>1/4</code>), then <code>1/8</code>, then <code>1/16</code>, … After <code>N</code> bites, the total eaten is <code>1 − (1/2)<sup>N</sup></code>. Because <code>|r| &lt; 1</code>, as <code>n → ∞</code> the leftover piece <code>r<sup>n+1</sup> → 0</code>, so the finite formula <code>a(1 − r<sup>n+1</sup>) / (1 − r)</code> converges smoothly to <strong><code>a / (1 − r)</code></strong>!
  <br><strong>"What if <code>|r| ≥ 1</code>?"</strong> Then <code>r<sup>n+1</sup></code> does NOT shrink to <code>0</code> — the series <strong>diverges</strong> (blows up or oscillates forever). NEVER blindly plug <code>r = 2</code> into <code>1 / (1 − r)</code>: you would get the absurd claim <code>1 + 2 + 4 + 8 + … = −1</code>!</li>
</ul>

<p><strong>4-step master workflow to evaluate ANY summation on an exam:</strong></p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Check structure</span><span class="lz-d">Single sum or double sum? If double sum, check whether inner bounds depend on the outer index. If independent AND product <code>g(i)·h(j)</code>, factor immediately!</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Normalize the lower limit</span><span class="lz-d">Closed forms for <code>k, k², k³</code> start at <code>k = 1</code>; geometric starts at <code>k = 0</code>. If your sum starts elsewhere (like <code>k = 10</code> or <code>k = 1</code> for infinite GP), shift the index, split <code>S(n) − S(m − 1)</code>, or use <code>first_term / (1 − r)</code>!</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Apply linearity &amp; Table 2</span><span class="lz-d">Pull constants outside, split sums of terms, verify condition (<code>r ≠ 1</code> for finite GP; <code>|r| &lt; 1</code> for infinite GP), and substitute closed forms.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Plug in small <code>n</code> to self-check</span><span class="lz-d">For symbolic formulas (like "sum of first <code>n</code> multiples of 4"), test <code>n = 1</code> and <code>n = 2</code> by hand — catches 99% of algebra mistakes in 5 seconds!</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Forgetting that an infinite geometric series starts at <code>k = 1</code> instead of <code>k = 0</code>, or forgetting the <code>+1</code> in <code>r<sup>n+1</sup></code>!</strong> (1) Look closely at <code>Σ<sub>k=1</sub><sup>∞</sup> 3 · (1/4)<sup>k</sup></code>: the FIRST term is at <code>k = 1</code>, which is <code>3 · (1/4) = 3/4</code> — NOT <code>3</code>! Using <code>first_term / (1 − r) = (3/4) / (3/4) = 1</code> is right; using <code>3 / (3/4) = 4</code> is wrong by the missing <code>k = 0</code> term (<code>3</code>)! (2) In <code>Σ<sub>k=0</sub><sup>n</sup> r<sup>k</sup></code>, there are <code>n + 1</code> terms, so the numerator has <strong><code>r<sup>n+1</sup></code></strong> (NOT <code>r<sup>n</sup></code>!). Always verify at <code>n = 1</code>: <code>1 + r = (r² − 1) / (r − 1)</code>!</p></div>

<h3>5. Connecting Σ directly to nested loops in code (your bridge to Chapter 3 Big-O)</h3>
<p>Why does a software engineering student at FPTU need Σ notation? Because <strong>every <code>for</code> loop in TypeScript, Java, or Python IS a summation</strong>! Counting exact operations inside nested loops is literally evaluating a double summation — and real MAD101 Final Exams test this exact bridge!</p>

<table>
  <thead>
    <tr><th>Loop pattern (1-indexed pseudocode)</th><th>Exact summation</th><th>Closed form</th><th>Growth (Ch. 3 preview)</th></tr>
  </thead>
  <tbody>
    <tr><td><code>for i := 1 to n: op</code></td><td><code>Σ<sub>i=1</sub><sup>n</sup> 1</code></td><td><code>n</code></td><td><code>Θ(n)</code></td></tr>
    <tr><td><code>for i := 1 to n: for j := 1 to n: op</code></td><td><code>Σ<sub>i=1</sub><sup>n</sup> Σ<sub>j=1</sub><sup>n</sup> 1</code></td><td><code>n²</code></td><td><code>Θ(n²)</code></td></tr>
    <tr><td><code>for i := 1 to n: for j := i to n: op</code></td><td><code>Σ<sub>i=1</sub><sup>n</sup> (n − i + 1)</code></td><td><code>n(n + 1) / 2</code></td><td><code>Θ(n²)</code></td></tr>
    <tr><td><code>for i := 1 to n: for j := i to 3i: op</code></td><td><code>Σ<sub>i=1</sub><sup>n</sup> (2i + 1)</code></td><td><code>n² + 2n</code></td><td><code>Θ(n²)</code></td></tr>
    <tr><td><code>for i := 1 to n: for j := 1 to i: for k := 1 to j: op</code></td><td><code>Σ<sub>i=1</sub><sup>n</sup> i(i + 1) / 2</code></td><td><code>n(n + 1)(n + 2) / 6</code></td><td><code>Θ(n³)</code></td></tr>
    <tr><td>Dynamic array doubling: <code>1 + 2 + 4 + … + 2<sup>m</sup></code></td><td><code>Σ<sub>k=0</sub><sup>m</sup> 2<sup>k</sup></code></td><td><code>2<sup>m+1</sup> − 1</code></td><td><code>Θ(N)</code> total for <code>N = 2<sup>m</sup></code> items (amortized <code>O(1)</code>/push!)</td></tr>
  </tbody>
</table>

<p>Look at that last row — it is one of the coolest moments in computer science! When Java's <code>ArrayList</code> or Python's <code>list</code> runs out of capacity, it allocates a new array of <strong>double</strong> the size and copies all old elements over. Copying <code>1 + 2 + 4 + 8 + … + 2<sup>m</sup></code> elements sounds expensive — until you apply the geometric closed form: <code>Σ<sub>k=0</sub><sup>m</sup> 2<sup>k</sup> = 2<sup>m+1</sup> − 1 &lt; 2N</code>! So across <code>N</code> appends, total copies are fewer than <code>2N</code>, averaging less than <code>2</code> copies per append (amortized <code>O(1)</code>)! By contrast, if a developer grew the array by a constant arithmetic step <code>+10</code> each time, copies would follow an <strong>arithmetic sum</strong> <code>10 + 20 + 30 + … + N ≈ N² / 20</code> — catastrophically slow <code>Θ(N²)</code>!</p>

<h3>✍ Worked examples by hand</h3>

<p><strong>Example 1 (Basic → FE style — Classifying AP/GP, finding general terms, and block-pattern sequences):</strong><br>
<strong>(1A)</strong> Classify each sequence as AP, GP, or neither, and find the general term (and <code>a<sub>15</sub></code> for the AP, <code>a<sub>6</sub></code> for the GP, both 0-indexed):<br>
<code>(i) 7, 11, 15, 19, 23, …</code> &nbsp;·&nbsp; <code>(ii) 3, −6, 12, −24, 48, …</code> &nbsp;·&nbsp; <code>(iii) 1, 1/3, 1/5, 1/7, 1/9, …</code> &nbsp;·&nbsp; <code>(iv) 2, 5, 10, 17, 26, …</code><br>
<strong>(1B — FE style)</strong> Let <code>a<sub>1</sub>, a<sub>2</sub>, …</code> be the sequence <code>1, 0, 0, 1, 1, 1, 0, 0, 0, 0, …</code> where block <code>k</code> has length <code>k</code> and alternates <code>1, 0, 1, 0, …</code> (odd blocks = <code>1</code>, even blocks = <code>0</code>). Find <code>a<sub>50</sub></code> and <code>a<sub>150</sub></code>.</p>
<ul>
  <li><em>Pattern recognition:</em> Exam keywords <em>"arithmetic progression"</em> / <em>"geometric progression"</em> → test constant difference <code>a<sub>k+1</sub> − a<sub>k</sub></code> and constant ratio <code>a<sub>k+1</sub> / a<sub>k</sub></code>. For block-length sequences → use triangular numbers <code>T(k) = 1 + 2 + … + k = k(k + 1) / 2</code>!</li>
  <li><em>Step-by-step (1A):</em>
    <br>– <code>(i)</code> Differences: <code>11 − 7 = 4</code>, <code>15 − 11 = 4</code>, <code>19 − 15 = 4</code>, <code>23 − 19 = 4</code> → <strong>AP</strong> with <code>a = 7, d = 4</code>. Formula (0-indexed): <code>a<sub>n</sub> = 7 + 4n</code> ⇒ <code>a<sub>15</sub> = 7 + 4 · 15 =</code> <strong><code>67</code></strong>.
    <br>– <code>(ii)</code> Ratios: <code>−6 / 3 = −2</code>, <code>12 / (−6) = −2</code>, <code>−24 / 12 = −2</code>, <code>48 / (−24) = −2</code> → <strong>GP</strong> with <code>a = 3, r = −2</code>. Formula (0-indexed): <code>a<sub>n</sub> = 3 · (−2)<sup>n</sup></code> ⇒ <code>a<sub>6</sub> = 3 · (−2)⁶ = 3 · 64 =</code> <strong><code>192</code></strong>.
    <br>– <code>(iii)</code> Differences: <code>1/3 − 1 = −2/3</code> vs <code>1/5 − 1/3 = −2/15</code> (not AP). Ratios: <code>1/3</code> vs <code>(1/5)/(1/3) = 3/5</code> (not GP) → <strong>Neither AP nor GP</strong> (formula <code>1 / (2n + 1)</code> for <code>n ≥ 0</code>).
    <br>– <code>(iv)</code> 1st differences: <code>3, 5, 7, 9</code> (not constant); 2nd differences: <code>2, 2, 2</code> (constant ⇒ quadratic!). Notice <code>2 = 1² + 1, 5 = 2² + 1, 10 = 3² + 1, 17 = 4² + 1, 26 = 5² + 1</code> → <strong>Neither AP nor GP</strong>, general term <strong><code>a<sub>n</sub> = n² + 1</code></strong> (for <code>n ≥ 1</code>).</li>
  <li><em>Step-by-step (1B):</em> Block <code>k</code> ends at index <code>T(k) = k(k + 1) / 2</code>!
    <br>– For <code>n = 50</code>: test <code>k = 9 ⇒ T(9) = 9 · 10 / 2 = 45</code>; <code>k = 10 ⇒ T(10) = 10 · 11 / 2 = 55</code>. Since <code>45 &lt; 50 ≤ 55</code>, index <code>50</code> sits inside <strong>block <code>k = 10</code></strong> (even) ⇒ <strong><code>a<sub>50</sub> = 0</code></strong>!
    <br>– For <code>n = 150</code>: test <code>k = 16 ⇒ T(16) = 16 · 17 / 2 = 136</code>; <code>k = 17 ⇒ T(17) = 17 · 18 / 2 = 153</code>. Since <code>136 &lt; 150 ≤ 153</code>, index <code>150</code> sits inside <strong>block <code>k = 17</code></strong> (odd) ⇒ <strong><code>a<sub>150</sub> = 1</code></strong>!
    <br>→ Conclusion: <strong><code>a<sub>50</sub> = 0</code> and <code>a<sub>150</sub> = 1</code></strong>.</li>
</ul>
<pre><code class="language-python">from fractions import Fraction

print("=== Example 1A: Classifying AP, GP, or Neither ===")
seqs = {
    "(i)   7, 11, 15, 19, 23": [Fraction(7), Fraction(11), Fraction(15), Fraction(19), Fraction(23)],
    "(ii)  3, -6, 12, -24, 48": [Fraction(3), Fraction(-6), Fraction(12), Fraction(-24), Fraction(48)],
    "(iii) 1, 1/3, 1/5, 1/7, 1/9": [Fraction(1, 1), Fraction(1, 3), Fraction(1, 5), Fraction(1, 7), Fraction(1, 9)],
    "(iv)  2, 5, 10, 17, 26": [Fraction(2), Fraction(5), Fraction(10), Fraction(17), Fraction(26)],
}

for label, s in seqs.items():
    diffs = [s[i + 1] - s[i] for i in range(len(s) - 1)]
    ratios = [s[i + 1] / s[i] for i in range(len(s) - 1)]
    is_ap = len(set(diffs)) == 1
    is_gp = len(set(ratios)) == 1
    kind = "AP (d = " + str(diffs[0]) + ")" if is_ap else ("GP (r = " + str(ratios[0]) + ")" if is_gp else "Neither AP nor GP")
    print(label, "-&gt;", kind)
    if is_ap:
        a0, d = s[0], diffs[0]
        print("      0-indexed: a_n =", a0, "+", d, "* n  |  a_15 (0-idx) =", a0 + 15 * d)
    elif is_gp:
        a0, r = s[0], ratios[0]
        print("      0-indexed: a_n =", a0, "* (", r, ")^n  |  a_6 (0-idx) =", a0 * (r ** 6))
    elif label.startswith("(iv)"):
        check_formula = [n * n + 1 for n in range(1, 6)]
        print("      Formula a_n = n^2 + 1 (n &gt;= 1):", check_formula, "matches =", (check_formula == [int(x) for x in s]))

print()
print("=== Example 1B: Block-pattern sequence (FE style) ===")
# Sequence: 1, 0, 0, 1, 1, 1, 0, 0, 0, 0, ... (block k has k copies; odd k -&gt; 1, even k -&gt; 0)
terms = []
k = 1
while len(terms) &lt; 200:
    val = 1 if k % 2 == 1 else 0
    terms.extend([val] * k)
    k += 1

for idx in [50, 150]:
    # Find smallest block k such that k*(k+1)//2 &gt;= idx
    blk = 1
    while blk * (blk + 1) // 2 &lt; idx:
        blk += 1
    tri_prev = (blk - 1) * blk // 2
    tri_curr = blk * (blk + 1) // 2
    val_formula = 1 if blk % 2 == 1 else 0
    val_direct = terms[idx - 1]
    assert val_formula == val_direct
    print(f"n = {idx}: T({blk - 1}) = {tri_prev} &lt; {idx} &lt;= {tri_curr} = T({blk}) -&gt; block k = {blk} ({'odd' if blk % 2 == 1 else 'even'}) -&gt; a_{idx} = {val_direct}")</code></pre>
<div class="out">=== Example 1A: Classifying AP, GP, or Neither ===
(i)   7, 11, 15, 19, 23 -&gt; AP (d = 4)
      0-indexed: a_n = 7 + 4 * n  |  a_15 (0-idx) = 67
(ii)  3, -6, 12, -24, 48 -&gt; GP (r = -2)
      0-indexed: a_n = 3 * ( -2 )^n  |  a_6 (0-idx) = 192
(iii) 1, 1/3, 1/5, 1/7, 1/9 -&gt; Neither AP nor GP
(iv)  2, 5, 10, 17, 26 -&gt; Neither AP nor GP
      Formula a_n = n^2 + 1 (n &gt;= 1): [2, 5, 10, 17, 26] matches = True

=== Example 1B: Block-pattern sequence (FE style) ===
n = 50: T(9) = 45 &lt; 50 &lt;= 55 = T(10) -&gt; block k = 10 (even) -&gt; a_50 = 0
n = 150: T(16) = 136 &lt; 150 &lt;= 153 = T(17) -&gt; block k = 17 (odd) -&gt; a_150 = 1</div>

<p><strong>Example 2 (Intermediate — Non-1 lower limits, linearity, Table 2 closed forms, and index shifting):</strong><br>
<strong>(2A)</strong> Compute <code>Σ<sub>k=10</sub><sup>50</sup> (3k − 2)</code> by BOTH the arithmetic-sum formula and the splitting method.<br>
<strong>(2B)</strong> Compute <code>Σ<sub>k=1</sub><sup>12</sup> (2k² − k + 4)</code> using Rosen Table 2 closed forms.<br>
<strong>(2C)</strong> Rewrite <code>Σ<sub>j=4</sub><sup>10</sup> (j − 3)²</code> so the lower limit starts at <code>k = 1</code>, then evaluate.</p>
<ul>
  <li><em>Pattern recognition:</em> Linear summand <code>3k − 2</code> ⇒ arithmetic progression! Polynomial in <code>k, k²</code> ⇒ split by linearity and apply Table 2! Expression <code>(j − 3)²</code> starting at <code>j = 4</code> ⇒ index shift <code>k = j − 3</code>!</li>
  <li><em>Step-by-step (2A):</em>
    <br>– <em>Method 1 (AP formula):</em> Number of terms <code>N = 50 − 10 + 1 = 41</code> (watch that <code>+1</code>!). First term (<code>k = 10</code>): <code>3(10) − 2 = 28</code>. Last term (<code>k = 50</code>): <code>3(50) − 2 = 148</code>.
    <br>– Sum = <code>N · (first + last) / 2 = 41 · (28 + 148) / 2 = 41 · 176 / 2 = 41 · 88 =</code> <strong><code>3608</code></strong>.
    <br>– <em>Method 2 (Split <code>S(50) − S(9)</code>):</em> <code>S(n) = 3 · n(n + 1)/2 − 2n</code>. So <code>S(50) = 3 · 1275 − 100 = 3725</code>, and <code>S(9) = 3 · 45 − 18 = 117</code> (stop at <code>9</code>, NOT <code>10</code>!). Difference = <code>3725 − 117 =</code> <strong><code>3608</code></strong>!</li>
  <li><em>Step-by-step (2B):</em> By linearity, <code>2 · Σ<sub>k=1</sub><sup>12</sup> k² − Σ<sub>k=1</sub><sup>12</sup> k + Σ<sub>k=1</sub><sup>12</sup> 4</code>.
    <br>– <code>Σ<sub>k=1</sub><sup>12</sup> k² = 12 · 13 · 25 / 6 = 2 · 13 · 25 = 650</code>.
    <br>– <code>Σ<sub>k=1</sub><sup>12</sup> k = 12 · 13 / 2 = 78</code>.
    <br>– <code>Σ<sub>k=1</sub><sup>12</sup> 4 = 4 · 12 = 48</code>.
    <br>– Combine: <code>2(650) − 78 + 48 = 1300 − 78 + 48 =</code> <strong><code>1270</code></strong>!</li>
  <li><em>Step-by-step (2C):</em> Set <code>k = j − 3</code> (so <code>j = k + 3</code>). Limits: <code>j = 4 ⇒ k = 1</code>; <code>j = 10 ⇒ k = 7</code>.
    <br>– Shifted sum: <code>Σ<sub>k=1</sub><sup>7</sup> k² = 7 · 8 · 15 / 6 = 7 · 4 · 5 =</code> <strong><code>140</code></strong>!</li>
</ul>
<pre><code class="language-python">print("=== Example 2A: Arithmetic sum with lower limit m = 10 to n = 50 ===")
# S = sum_{k=10}^{50} (3k - 2)
s_direct = sum(3 * k - 2 for k in range(10, 51))
num_terms = 50 - 10 + 1
first_term = 3 * 10 - 2
last_term = 3 * 50 - 2
s_ap_formula = num_terms * (first_term + last_term) // 2

# Also verify by splitting: sum_{1}^{50} - sum_{1}^{9}
def sum_lin(n):
    return 3 * (n * (n + 1) // 2) - 2 * n

s_split = sum_lin(50) - sum_lin(9)
assert s_direct == s_ap_formula == s_split
print(f"Number of terms = 50 - 10 + 1 = {num_terms}")
print(f"First term (k=10) = {first_term}, Last term (k=50) = {last_term}")
print(f"AP formula: {num_terms} * ({first_term} + {last_term}) / 2 = {s_ap_formula}")
print(f"Split method: S(50) - S(9) = {sum_lin(50)} - {sum_lin(9)} = {s_split}")
print(f"Direct Python sum = {s_direct}")

print()
print("=== Example 2B: Polynomial sum using Table 2 closed forms ===")
# sum_{k=1}^{12} (2k^2 - k + 4)
n = 12
sum_k2 = n * (n + 1) * (2 * n + 1) // 6
sum_k1 = n * (n + 1) // 2
sum_c = 4 * n
total_formula = 2 * sum_k2 - sum_k1 + sum_c
total_direct = sum(2 * k * k - k + 4 for k in range(1, n + 1))
assert total_formula == total_direct
print(f"sum(k^2, 1..12) = {sum_k2}, sum(k, 1..12) = {sum_k1}, sum(4, 1..12) = {sum_c}")
print(f"Formula: 2*{sum_k2} - {sum_k1} + {sum_c} = {total_formula}")
print(f"Direct Python sum = {total_direct}")

print()
print("=== Example 2C: Index shifting sum_{j=4}^{10} (j - 3)^2 ===")
orig = sum((j - 3) ** 2 for j in range(4, 11))
shifted = sum(k ** 2 for k in range(1, 8))
closed = 7 * 8 * 15 // 6
assert orig == shifted == closed
print(f"Original sum (j=4..10): {orig}")
print(f"Shifted sum (k=1..7, k=j-3): {shifted}")
print(f"Closed form 7*8*15/6 = {closed}")</code></pre>
<div class="out">=== Example 2A: Arithmetic sum with lower limit m = 10 to n = 50 ===
Number of terms = 50 - 10 + 1 = 41
First term (k=10) = 28, Last term (k=50) = 148
AP formula: 41 * (28 + 148) / 2 = 3608
Split method: S(50) - S(9) = 3725 - 117 = 3608
Direct Python sum = 3608

=== Example 2B: Polynomial sum using Table 2 closed forms ===
sum(k^2, 1..12) = 650, sum(k, 1..12) = 78, sum(4, 1..12) = 48
Formula: 2*650 - 78 + 48 = 1270
Direct Python sum = 1270

=== Example 2C: Index shifting sum_{j=4}^{10} (j - 3)^2 ===
Original sum (j=4..10): 140
Shifted sum (k=1..7, k=j-3): 140
Closed form 7*8*15/6 = 140</div>

<p><strong>Example 3 (Intermediate → Advanced — Finite &amp; infinite geometric series and telescoping sums):</strong><br>
<strong>(3A)</strong> Compute the finite geometric sums <code>(i) Σ<sub>k=0</sub><sup>8</sup> 3 · 2<sup>k</sup></code> and <code>(ii) Σ<sub>k=2</sub><sup>7</sup> 5 · (1/2)<sup>k</sup></code> (exact fraction and 4 decimal places).<br>
<strong>(3B)</strong> Compute the infinite sums <code>(i) Σ<sub>k=0</sub><sup>∞</sup> 4 · (1/3)<sup>k</sup></code>, <code>(ii) Σ<sub>k=1</sub><sup>∞</sup> (2/5)<sup>k</sup></code>, and <code>(iii) Σ<sub>k=1</sub><sup>∞</sup> k · (1/2)<sup>k−1</sup></code>.<br>
<strong>(3C)</strong> Evaluate the telescoping sum <code>Σ<sub>k=1</sub><sup>99</sup> (1/k − 1/(k + 1))</code>.</p>
<ul>
  <li><em>Pattern recognition:</em> Constant base raised to index <code>k</code> ⇒ geometric! Check <code>|r| &lt; 1</code> BEFORE applying any infinite formula, and ALWAYS verify the first term at the lower limit! Difference of consecutive terms <code>f(k) − f(k + 1)</code> ⇒ telescoping!</li>
  <li><em>Step-by-step (3A):</em>
    <br>– <code>(i)</code> <code>a = 3, r = 2 ≠ 1</code>, starts at <code>k = 0</code> to <code>n = 8</code> (<code>9</code> terms): <code>3 · (2⁹ − 1) / (2 − 1) = 3 · (512 − 1) = 3 · 511 =</code> <strong><code>1533</code></strong>.
    <br>– <code>(ii)</code> Starts at <code>k = 2</code> to <code>7</code> ⇒ number of terms <code>N = 7 − 2 + 1 = 6</code>, first term <code>t<sub>first</sub> = 5 · (1/2)² = 5/4</code>, ratio <code>r = 1/2</code>:
    <br>&nbsp;&nbsp;<code>S = (5/4) · (1 − (1/2)⁶) / (1 − 1/2) = (5/4) · (63/64) / (1/2) = (5/4) · (63/64) · 2 =</code> <strong><code>315/128 ≈ 2.4609</code></strong>!</li>
  <li><em>Step-by-step (3B):</em>
    <br>– <code>(i)</code> <code>|r| = 1/3 &lt; 1</code> (converges!), starts at <code>k = 0</code> so first term = <code>4</code>: <code>4 / (1 − 1/3) = 4 / (2/3) =</code> <strong><code>6</code></strong> (<code>6.0000</code>).
    <br>– <code>(ii)</code> <code>|r| = 2/5 &lt; 1</code> (converges!), starts at <strong><code>k = 1</code></strong> so first term = <code>(2/5)¹ = 2/5</code> (NOT <code>1</code>!): <code>(2/5) / (1 − 2/5) = (2/5) / (3/5) =</code> <strong><code>2/3 ≈ 0.6667</code></strong>!
    <br>– <code>(iii)</code> Matches Rosen Table 2 formula <code>Σ<sub>k=1</sub><sup>∞</sup> k · x<sup>k−1</sup> = 1 / (1 − x)²</code> with <code>x = 1/2</code> (<code>|1/2| &lt; 1</code>): <code>1 / (1 − 1/2)² = 1 / (1/4) =</code> <strong><code>4</code></strong> (<code>4.0000</code>).</li>
  <li><em>Step-by-step (3C):</em> Expand the first few and last terms: <code>(1/1 − 1/2) + (1/2 − 1/3) + (1/3 − 1/4) + … + (1/99 − 1/100)</code>. Every inner fraction cancels its neighbor, leaving <code>1 − 1/100 =</code> <strong><code>99/100 = 0.9900</code></strong>!</li>
</ul>
<pre><code class="language-python">from fractions import Fraction

print("=== Example 3A: Finite geometric sums ===")
# (i) sum_{k=0}^{8} 3 * 2^k
s1_direct = sum(3 * (2 ** k) for k in range(0, 9))
s1_formula = 3 * (2 ** 9 - 1) // (2 - 1)
assert s1_direct == s1_formula
print(f"(i)  sum_{{k=0}}^8 3 * 2^k: formula = {s1_formula}, direct = {s1_direct}")

# (ii) sum_{k=2}^{7} 5 * (1/2)^k
r = Fraction(1, 2)
s2_direct = sum(5 * (r ** k) for k in range(2, 8))
# Shift or use first term a_first = 5*(1/2)^2 = 5/4, number of terms = 7 - 2 + 1 = 6
a_first = Fraction(5, 4)
s2_formula = a_first * (1 - r ** 6) / (1 - r)
assert s2_direct == s2_formula
print(f"(ii) sum_{{k=2}}^7 5 * (1/2)^k: exact = {s2_formula} = {float(s2_formula):.4f}, direct = {s2_direct}")

print()
print("=== Example 3B: Infinite geometric series (|r| &lt; 1) ===")
# (i) sum_{k=0}^{inf} 4 * (1/3)^k = 4 / (1 - 1/3) = 6
inf1_exact = Fraction(4, 1) / (1 - Fraction(1, 3))
inf1_partial = sum(4 * (1 / 3) ** k for k in range(0, 40))
print(f"(i)  sum_{{k=0}}^inf 4 * (1/3)^k: exact = {inf1_exact} = {float(inf1_exact):.4f}, partial(N=40) = {inf1_partial:.4f}")

# (ii) sum_{k=1}^{inf} (2/5)^k  (NOTE lower limit k = 1, NOT k = 0!)
inf2_exact = Fraction(2, 5) / (1 - Fraction(2, 5))
inf2_partial = sum((2 / 5) ** k for k in range(1, 40))
print(f"(ii) sum_{{k=1}}^inf (2/5)^k: exact = {inf2_exact} = {float(inf2_exact):.4f}, partial(N=40) = {inf2_partial:.4f}")

# (iii) sum_{k=1}^{inf} k * (1/2)^(k-1) = 1 / (1 - 1/2)^2 = 4 (Rosen Table 2)
inf3_exact = Fraction(1, 1) / ((1 - Fraction(1, 2)) ** 2)
inf3_partial = sum(k * (0.5 ** (k - 1)) for k in range(1, 60))
print(f"(iii) sum_{{k=1}}^inf k * (1/2)^(k-1): exact = {inf3_exact} = {float(inf3_exact):.4f}, partial(N=60) = {inf3_partial:.4f}")

print()
print("=== Example 3C: Telescoping sum sum_{k=1}^{99} (1/k - 1/(k+1)) ===")
tele_direct = sum(Fraction(1, k) - Fraction(1, k + 1) for k in range(1, 100))
tele_formula = Fraction(1, 1) - Fraction(1, 100)
assert tele_direct == tele_formula
print(f"Exact = {tele_formula} = {float(tele_formula):.4f}, direct = {tele_direct}")</code></pre>
<div class="out">=== Example 3A: Finite geometric sums ===
(i)  sum_{k=0}^8 3 * 2^k: formula = 1533, direct = 1533
(ii) sum_{k=2}^7 5 * (1/2)^k: exact = 315/128 = 2.4609, direct = 315/128

=== Example 3B: Infinite geometric series (|r| &lt; 1) ===
(i)  sum_{k=0}^inf 4 * (1/3)^k: exact = 6 = 6.0000, partial(N=40) = 6.0000
(ii) sum_{k=1}^inf (2/5)^k: exact = 2/3 = 0.6667, partial(N=40) = 0.6667
(iii) sum_{k=1}^inf k * (1/2)^(k-1): exact = 4 = 4.0000, partial(N=60) = 4.0000

=== Example 3C: Telescoping sum sum_{k=1}^{99} (1/k - 1/(k+1)) ===
Exact = 99/100 = 0.9900, direct = 99/100</div>

<p><strong>Example 4 (FE &amp; PT1 Exam level — Double summations and counting nested-loop operations):</strong><br>
<strong>(4A — FE style)</strong> Evaluate BOTH dependent double summations: <code>(i) Σ<sub>i=1</sub><sup>6</sup> Σ<sub>j=i</sub><sup>6</sup> 3</code> and <code>(ii) Σ<sub>i=1</sub><sup>4</sup> Σ<sub>j=1</sub><sup>i</sup> (i + j)</code>.<br>
<strong>(4B — PT1 style)</strong> Let <code>S = {1, 3, 4, 6}</code> and <code>T = {2, 5, 7}</code>. Find <code>Σ<sub>i∈S</sub> Σ<sub>j∈T</sub> (i + 1) · j</code>.<br>
<strong>(4C — FE Big-O bridge)</strong> Find an exact closed form (in terms of <code>n</code>) for the number of times <code>ops := ops + 1</code> executes in: <code>for i := 1 to n: for j := i to 3i: ops := ops + 1</code>, and evaluate at <code>n = 20</code>.</p>
<ul>
  <li><em>Step-by-step (4A):</em>
    <br>– <code>(i)</code> Inner sum <code>Σ<sub>j=i</sub><sup>6</sup> 3</code> adds <code>3</code> for <code>6 − i + 1 = 7 − i</code> values of <code>j</code>. Summing over <code>i = 1..6</code> gives <code>3 · (6 + 5 + 4 + 3 + 2 + 1) = 3 · (6 · 7 / 2) = 3 · 21 =</code> <strong><code>63</code></strong>!
    <br>– <code>(ii)</code> Evaluate inner sum <code>Σ<sub>j=1</sub><sup>i</sup> (i + j)</code> holding <code>i</code> fixed:
    <br>&nbsp;&nbsp;<code>i = 1</code>: <code>(1 + 1) = 2</code>.
    <br>&nbsp;&nbsp;<code>i = 2</code>: <code>(2 + 1) + (2 + 2) = 3 + 4 = 7</code>.
    <br>&nbsp;&nbsp;<code>i = 3</code>: <code>(3 + 1) + (3 + 2) + (3 + 3) = 4 + 5 + 6 = 15</code>.
    <br>&nbsp;&nbsp;<code>i = 4</code>: <code>(4 + 1) + (4 + 2) + (4 + 3) + (4 + 4) = 5 + 6 + 7 + 8 = 26</code>.
    <br>&nbsp;&nbsp;Total = <code>2 + 7 + 15 + 26 =</code> <strong><code>50</code></strong>! (Algebraic check: inner sum = <code>i² + i(i + 1)/2 = (3i² + i)/2</code>, summing over <code>1..4</code> gives <code>(3·30 + 10)/2 = 100/2 = 50</code>!)</li>
  <li><em>Step-by-step (4B):</em> Independent sets <code>S, T</code> AND summand is a product <code>(i + 1) · j</code> ⇒ factor!
    <br>– <code>Σ<sub>i∈S</sub> (i + 1) = (1 + 1) + (3 + 1) + (4 + 1) + (6 + 1) = 2 + 4 + 5 + 7 = 18</code>.
    <br>– <code>Σ<sub>j∈T</sub> j = 2 + 5 + 7 = 14</code>.
    <br>– Product = <code>18 · 14 =</code> <strong><code>252</code></strong>! (Saves computing 12 individual products!)</li>
  <li><em>Step-by-step (4C):</em> For each fixed <code>i</code>, <code>j</code> runs from <code>i</code> to <code>3i</code> inclusive ⇒ exact number of inner iterations is <code>3i − i + 1 = 2i + 1</code>.
    <br>– Total ops = <code>Σ<sub>i=1</sub><sup>n</sup> (2i + 1) = 2 · Σ<sub>i=1</sub><sup>n</sup> i + Σ<sub>i=1</sub><sup>n</sup> 1 = 2 · n(n + 1)/2 + n = n(n + 1) + n =</code> <strong><code>n² + 2n</code></strong>!
    <br>– At <code>n = 20</code>: <code>20² + 2(20) = 400 + 40 =</code> <strong><code>440</code></strong> iterations!</li>
</ul>
<pre><code class="language-python">print("=== Example 4A: Dependent (triangular) double summations ===")
# (i) sum_{i=1}^{6} sum_{j=i}^{6} 3
d1_direct = sum(3 for i in range(1, 7) for j in range(i, 7))
d1_formula = 3 * (6 * 7 // 2)
assert d1_direct == d1_formula
print(f"(i)  sum_{{i=1}}^6 sum_{{j=i}}^6 3: formula = 3 * 21 = {d1_formula}, direct = {d1_direct}")

# (ii) sum_{i=1}^{4} sum_{j=1}^{i} (i + j)
d2_direct = sum(i + j for i in range(1, 5) for j in range(1, i + 1))
row_sums = [sum(i + j for j in range(1, i + 1)) for i in range(1, 5)]
# Inner sum for fixed i: i*i + i*(i+1)/2 = (3*i^2 + i)/2
d2_formula = sum((3 * i * i + i) // 2 for i in range(1, 5))
assert d2_direct == d2_formula
print(f"(ii) sum_{{i=1}}^4 sum_{{j=1}}^i (i + j): row sums = {row_sums}, total = {d2_direct}")

print()
print("=== Example 4B: Separable double sum over explicit sets (PT1 style) ===")
S = [1, 3, 4, 6]
T = [2, 5, 7]
set_direct = sum((i + 1) * j for i in S for j in T)
sum_i = sum(i + 1 for i in S)
sum_j = sum(j for j in T)
set_factored = sum_i * sum_j
assert set_direct == set_factored
print(f"sum_{{i in S}} (i + 1) = {sum_i}, sum_{{j in T}} j = {sum_j}")
print(f"Factored product = {sum_i} * {sum_j} = {set_factored}, direct = {set_direct}")

print()
print("=== Example 4C: Counting nested-loop iterations (bridge to Big-O) ===")
# for i := 1 to n: for j := i to 3*i: ops += 1
for n in [1, 5, 10, 20]:
    ops = 0
    for i in range(1, n + 1):
        for j in range(i, 3 * i + 1):
            ops += 1
    formula = n * n + 2 * n
    assert ops == formula
    print(f"n = {n:2d}: actual loop ops = {ops:4d}, closed form n^2 + 2n = {formula:4d}")</code></pre>
<div class="out">=== Example 4A: Dependent (triangular) double summations ===
(i)  sum_{i=1}^6 sum_{j=i}^6 3: formula = 3 * 21 = 63, direct = 63
(ii) sum_{i=1}^4 sum_{j=1}^i (i + j): row sums = [2, 7, 15, 26], total = 50

=== Example 4B: Separable double sum over explicit sets (PT1 style) ===
sum_{i in S} (i + 1) = 18, sum_{j in T} j = 14
Factored product = 18 * 14 = 252, direct = 252

=== Example 4C: Counting nested-loop iterations (bridge to Big-O) ===
n =  1: actual loop ops =    3, closed form n^2 + 2n =    3
n =  5: actual loop ops =   35, closed form n^2 + 2n =   35
n = 10: actual loop ops =  120, closed form n^2 + 2n =  120
n = 20: actual loop ops =  440, closed form n^2 + 2n =  440</div>

<h3>🐍 Check it with Python</h3>
<p>Save the script below as <code>sequences_summations_lab.py</code> and run it in your terminal — it verifies every Rosen Table 2 closed form across multiple values of <code>n</code>, visualizes convergence (<code>|r| &lt; 1</code>) versus divergence (<code>|r| &gt; 1</code>) with a text bar chart, and shows how a harmless-looking triangular loop <code>n(n + 1)/2</code> explodes into over a billion operations when input grows!</p>
<pre><code class="language-bash">python3 sequences_summations_lab.py   # macOS / Linux
py sequences_summations_lab.py        # Windows</code></pre>
<pre><code class="language-python">from fractions import Fraction

print("=== 1. Verifying Rosen Table 2 closed forms across multiple n ===")
print(f"{'n':&gt;4} | {'sum(k)':&gt;8} | {'sum(k^2)':&gt;10} | {'sum(k^3)':&gt;12} | {'sum(2^k,0..n)':&gt;14} | {'all_match':&gt;9}")
print("-" * 72)

for n in [1, 5, 10, 25, 50, 100]:
    s1_loop = sum(k for k in range(1, n + 1))
    s1_form = n * (n + 1) // 2

    s2_loop = sum(k * k for k in range(1, n + 1))
    s2_form = n * (n + 1) * (2 * n + 1) // 6

    s3_loop = sum(k ** 3 for k in range(1, n + 1))
    s3_form = (n * (n + 1) // 2) ** 2

    sg_loop = sum(2 ** k for k in range(0, n + 1))
    sg_form = 2 ** (n + 1) - 1

    ok = (s1_loop == s1_form) and (s2_loop == s2_form) and (s3_loop == s3_form) and (sg_loop == sg_form)
    assert ok
    sg_display = str(sg_form) if len(str(sg_form)) &lt;= 14 else f"2^{n + 1}-1"
    print(f"{n:4d} | {s1_form:8d} | {s2_form:10d} | {s3_form:12d} | {sg_display:&gt;14} | {str(ok):&gt;9}")

# Also verify fractional geometric sum with exact Fraction for r = 1/3
r = Fraction(1, 3)
geo_frac_ok = all(
    sum(r ** k for k in range(0, n + 1)) == (1 - r ** (n + 1)) / (1 - r)
    for n in [0, 1, 5, 10, 20]
)
print("Exact Fraction check for sum_{k=0}^n (1/3)^k on n in {0,1,5,10,20}:", geo_frac_ok)

print()
print("=== 2. Convergence vs Divergence of geometric series ===")
print("Convergent (r = 0.5): sum_{k=0}^N (0.5)^k -&gt; limit = 1/(1 - 0.5) = 2.0000")
partial = 0.0
for N in range(0, 9):
    partial += 0.5 ** N
    bars = "#" * int(round(partial * 20))
    print(f"  N = {N}: S_N = {partial:.4f} | {bars}")

print("Divergent (r = 1.5): sum_{k=0}^N (1.5)^k grows without bound!")
partial_div = 0.0
for N in [0, 2, 4, 8, 12]:
    partial_div = sum(1.5 ** k for k in range(0, N + 1))
    print(f"  N = {N:2d}: S_N = {partial_div:10.4f}")

print()
print("=== 3. Counting nested-loop ops: quadratic blowup simulation ===")
# Suppose a backend handler checks all pairs (i, j) with 1 &lt;= i &lt;= j &lt;= n
print(f"{'n (items)':&gt;10} | {'Exact ops n(n+1)/2':&gt;20} | {'Ratio vs n=100':&gt;15}")
print("-" * 52)
base = 100 * 101 // 2
for n in [10, 100, 1000, 10000, 50000]:
    ops = n * (n + 1) // 2
    ratio = ops / base
    print(f"{n:10d} | {ops:20d} | {ratio:14.2f}x")</code></pre>
<div class="out">=== 1. Verifying Rosen Table 2 closed forms across multiple n ===
   n |   sum(k) |   sum(k^2) |     sum(k^3) |  sum(2^k,0..n) | all_match
------------------------------------------------------------------------
   1 |        1 |          1 |            1 |              3 |      True
   5 |       15 |         55 |          225 |             63 |      True
  10 |       55 |        385 |         3025 |           2047 |      True
  25 |      325 |       5525 |       105625 |       67108863 |      True
  50 |     1275 |      42925 |      1625625 |         2^51-1 |      True
 100 |     5050 |     338350 |     25502500 |        2^101-1 |      True
Exact Fraction check for sum_{k=0}^n (1/3)^k on n in {0,1,5,10,20}: True

=== 2. Convergence vs Divergence of geometric series ===
Convergent (r = 0.5): sum_{k=0}^N (0.5)^k -&gt; limit = 1/(1 - 0.5) = 2.0000
  N = 0: S_N = 1.0000 | ####################
  N = 1: S_N = 1.5000 | ##############################
  N = 2: S_N = 1.7500 | ###################################
  N = 3: S_N = 1.8750 | ######################################
  N = 4: S_N = 1.9375 | #######################################
  N = 5: S_N = 1.9688 | #######################################
  N = 6: S_N = 1.9844 | ########################################
  N = 7: S_N = 1.9922 | ########################################
  N = 8: S_N = 1.9961 | ########################################
Divergent (r = 1.5): sum_{k=0}^N (1.5)^k grows without bound!
  N =  0: S_N =     1.0000
  N =  2: S_N =     4.7500
  N =  4: S_N =    13.1875
  N =  8: S_N =    74.8867
  N = 12: S_N =   387.2390

=== 3. Counting nested-loop ops: quadratic blowup simulation ===
 n (items) |   Exact ops n(n+1)/2 |  Ratio vs n=100
----------------------------------------------------
        10 |                   55 |           0.01x
       100 |                 5050 |           1.00x
      1000 |               500500 |          99.11x
     10000 |             50005000 |        9901.98x
     50000 |           1250025000 |      247529.70x</div>

<h3>🎯 What the exam asks</h3>
<p>Across real FPTU MAD101 Progress Test 1 and Final Exam papers, Section 2.4 (Sequences &amp; Summations) reliably shows up in <strong>five classic formats</strong>:</p>
<ul>
  <li><strong>Identifying an AP or GP:</strong> <em>"Which of the following sequences is an arithmetic progression?"</em> — mixes one real AP (sometimes decreasing with <code>d &lt; 0</code>!) alongside a GP, an alternating sequence, and a reciprocal trap like <code>1, 1/3, 1/5, …</code>.</li>
  <li><strong>Block-pattern term lookup:</strong> <em>"Let a<sub>1</sub>, a<sub>2</sub>, … be the sequence 1, 0, 0, 1, 1, 1, 0, 0, 0, 0, … Find a<sub>N</sub>."</em> — solved in 15 seconds using triangular numbers <code>T(k) = k(k + 1) / 2</code>!</li>
  <li><strong>Symbolic closed form:</strong> <em>"A formula for the sum of the first n even positive integers / multiples of k is ___"</em> — test <code>n = 1</code> and <code>n = 2</code> to eliminate wrong distractors instantly!</li>
  <li><strong>Dependent (triangular) double summation:</strong> <em>"Find the double summation Σ<sub>i=1</sub><sup>m</sup> Σ<sub>j=i</sub><sup>m</sup> c"</em> — traps students who treat the inner loop as <code>j = 1..m</code> instead of <code>j = i..m</code>!</li>
  <li><strong>Double summation over explicit sets:</strong> <em>"Let S = {…} and S* = {…}. The value of Σ<sub>i∈S</sub> Σ<sub>j∈S*</sub> g(i)h(j) is ___"</em> — factors cleanly into <code>(Σ g(i)) · (Σ h(j))</code>!</li>
</ul>

<p><strong>6 FPTU-style practice MCQs (every answer &amp; distractor verified by Python):</strong></p>
<ol>
  <li><strong>Which of the following sequences is an arithmetic progression?</strong><br>
  <code>(i) 2, −2, 2, −2, 2, …</code> &nbsp;·&nbsp; <code>(ii) 4, 12, 36, 108, …</code> &nbsp;·&nbsp; <code>(iii) 14, 9, 4, −1, −6, …</code> &nbsp;·&nbsp; <code>(iv) 1, 1/2, 1/3, 1/4, 1/5, …</code><br>
  A. <code>(i)</code> &nbsp;|&nbsp; B. <code>(ii)</code> &nbsp;|&nbsp; C. <code>(iii)</code> &nbsp;|&nbsp; D. <code>(iv)</code><br>
  <strong>Answer: C (<code>(iii)</code>).</strong> <em>Solution:</em> In <code>(iii)</code>, every consecutive difference is identical: <code>9 − 14 = 4 − 9 = −1 − 4 = −6 − (−1) = −5</code>, so it is an AP with <code>a = 14, d = −5</code>. <em>Why the traps tempt students:</em> <code>(i)</code> is a GP with <code>r = −1</code>; <code>(ii)</code> is a GP with <code>r = 3</code>; <code>(iv)</code> is the harmonic sequence — its <em>denominators</em> form an AP, NOT its terms (<code>1/2 − 1 = −1/2 ≠ 1/3 − 1/2 = −1/6</code>)!</li>

  <li><strong>Let <code>a<sub>1</sub>, a<sub>2</sub>, …</code> be the sequence <code>0, 1, 1, 0, 0, 0, 1, 1, 1, 1, …</code> (block <code>k</code> has length <code>k</code>, alternating <code>0, 1, 0, 1, …</code> starting with <code>0</code>). Find <code>a<sub>60</sub></code> and <code>a<sub>125</sub></code>.</strong><br>
  A. <code>0</code> and <code>0</code> &nbsp;|&nbsp; B. <code>0</code> and <code>1</code> &nbsp;|&nbsp; C. <code>1</code> and <code>0</code> &nbsp;|&nbsp; D. <code>1</code> and <code>1</code><br>
  <strong>Answer: B (<code>0</code> and <code>1</code>).</strong> <em>Solution:</em> Block <code>k</code> ends at <code>T(k) = k(k + 1) / 2</code> (odd <code>k</code> ⇒ value <code>0</code>; even <code>k</code> ⇒ value <code>1</code>). For <code>n = 60</code>: <code>T(10) = 55 &lt; 60 ≤ 66 = T(11)</code> ⇒ block <code>11</code> (odd) ⇒ <strong><code>a<sub>60</sub> = 0</code></strong>. For <code>n = 125</code>: <code>T(15) = 120 &lt; 125 ≤ 136 = T(16)</code> ⇒ block <code>16</code> (even) ⇒ <strong><code>a<sub>125</sub> = 1</code></strong>! <em>Why C is a trap:</em> Mixing up which parity maps to <code>0</code> vs <code>1</code> (unlike Example 1B which started with <code>1</code>, THIS sequence starts with <code>0</code>!).</li>

  <li><strong>A closed-form formula for the sum of the first <code>n</code> positive multiples of 4 (<code>4 + 8 + 12 + … + 4n</code>) is:</strong><br>
  A. <code>2n(n + 1)</code> &nbsp;|&nbsp; B. <code>4n²</code> &nbsp;|&nbsp; C. <code>2n(n − 1)</code> &nbsp;|&nbsp; D. <code>4n(n + 1)</code><br>
  <strong>Answer: A (<code>2n(n + 1)</code>).</strong> <em>Solution:</em> Pull out the factor <code>4</code>: <code>Σ<sub>k=1</sub><sup>n</sup> 4k = 4 · n(n + 1) / 2 =</code> <strong><code>2n(n + 1)</code></strong>. Quick test at <code>n = 2</code>: actual sum <code>4 + 8 = 12</code>; Option A gives <code>2(2)(3) = 12</code>! <em>Why B, C, D fail at <code>n = 2</code>:</em> B gives <code>16</code>, C gives <code>4</code>, D forgets to divide by <code>2</code> and gives <code>24</code>!</li>

  <li><strong>Compute the double summation <code>Σ<sub>i=1</sub><sup>6</sup> Σ<sub>j=i</sub><sup>6</sup> 4</code>.</strong><br>
  A. <code>144</code> &nbsp;|&nbsp; B. <code>60</code> &nbsp;|&nbsp; C. <code>48</code> &nbsp;|&nbsp; D. <code>84</code><br>
  <strong>Answer: D (<code>84</code>).</strong> <em>Solution:</em> Inner sum adds <code>4</code> exactly <code>6 − i + 1 = 7 − i</code> times. Summing over <code>i = 1..6</code> gives <code>4 · (6 + 5 + 4 + 3 + 2 + 1) = 4 · (6 · 7 / 2) = 4 · 21 =</code> <strong><code>84</code></strong>! <em>Why A &amp; B are classic traps:</em> A (<code>144 = 6 × 6 × 4</code>) forgets the inner lower bound is <code>j = i</code> and uses <code>j = 1</code>; B (<code>60 = 15 × 4</code>) drops the diagonal <code>j = i</code> (using <code>j &gt; i</code> instead of <code>j ≥ i</code>)!</li>

  <li><strong>Let <code>S = {1, 4, 6}</code> and <code>T = {2, 3, 5}</code>. Compute <code>Σ<sub>i∈S</sub> Σ<sub>j∈T</sub> (2i − 1) · j</code>.</strong><br>
  A. <code>220</code> &nbsp;|&nbsp; B. <code>190</code> &nbsp;|&nbsp; C. <code>29</code> &nbsp;|&nbsp; D. <code>180</code><br>
  <strong>Answer: B (<code>190</code>).</strong> <em>Solution:</em> The summand is a product over independent sets, so factor it: <code>(Σ<sub>i∈S</sub> (2i − 1)) · (Σ<sub>j∈T</sub> j)</code>. First factor: <code>(2·1 − 1) + (2·4 − 1) + (2·6 − 1) = 1 + 7 + 11 = 19</code>. Second factor: <code>2 + 3 + 5 = 10</code>. Product: <code>19 · 10 =</code> <strong><code>190</code></strong>! <em>Why A &amp; C are traps:</em> A (<code>220 = 22 · 10</code>) drops the <code>− 1</code> inside <code>(2i − 1)</code>; C (<code>29 = 19 + 10</code>) adds the two factors instead of multiplying!</li>

  <li><strong>Compute the infinite geometric series <code>Σ<sub>k=1</sub><sup>∞</sup> 3 · (1/4)<sup>k</sup></code>.</strong><br>
  A. <code>4</code> &nbsp;|&nbsp; B. <code>0.6000</code> &nbsp;|&nbsp; C. <code>1</code> &nbsp;|&nbsp; D. Diverges (no finite sum)<br>
  <strong>Answer: C (<code>1</code>).</strong> <em>Solution:</em> Ratio <code>r = 1/4</code> satisfies <code>|r| &lt; 1</code>, so it converges! Check the lower limit: it starts at <strong><code>k = 1</code></strong> (NOT <code>k = 0</code>!), so the first term is <code>3 · (1/4)¹ = 3/4</code>. Therefore <code>S = (first term) / (1 − r) = (3/4) / (1 − 1/4) = (3/4) / (3/4) =</code> <strong><code>1</code></strong>! <em>Why A &amp; B are lethal traps:</em> A (<code>4 = 3 / (3/4)</code>) forgets <code>k</code> starts at <code>1</code> and plugs <code>a = 3</code> (which includes the nonexistent <code>k = 0</code> term!); B (<code>3/5 = 0.6000</code>) writes <code>1 + r</code> in the denominator instead of <code>1 − r</code>!</li>
</ol>

<p><strong>Exam speed tips &amp; self-checks:</strong></p>
<ul>
  <li><strong>Plug in <code>n = 1</code> and <code>n = 2</code> for ANY formula question:</strong> In 5 seconds you eliminate almost all wrong distractors without doing a single line of algebra.</li>
  <li><strong>Memorize small triangular numbers <code>T(k) = k(k + 1)/2</code>:</strong> <code>T(5) = 15, T(10) = 55, T(14) = 105, T(15) = 120, T(20) = 210</code> — turns block-sequence FE questions into instant mental math!</li>
  <li><strong>Check lower limit BEFORE touching a formula:</strong> Circle <code>k = 0</code> vs <code>k = 1</code> vs <code>k = m</code> on scratch paper! That single circle prevents the #1 off-by-one mistake on both finite and infinite sums.</li>
  <li><strong>Estimate magnitude to catch sign errors:</strong> For <code>Σ<sub>k=1</sub><sup>∞</sup> 3·(1/4)<sup>k</sup></code>, the first term is <code>0.75</code> and the second is <code>0.1875</code> (sum so far <code>0.9375</code>), so the infinite sum MUST be slightly above <code>0.9375</code> — immediately confirming <code>1</code> and ruling out <code>4</code> and <code>0.6000</code>!</li>
</ul>

<h3>How it works at a real company</h3>
<ul>
  <li><strong>Prefix sums turn <code>O(n)</code> range queries into <code>O(1)</code>:</strong> Remember our splitting rule <code>Σ<sub>k=m</sub><sup>n</sup> a<sub>k</sub> = S(n) − S(m − 1)</code>? In backend analytics and coding interviews, precomputing the <strong>prefix sum array</strong> <code>prefix[i] = Σ<sub>k=0</sub><sup>i−1</sup> a<sub>k</sub></code> lets you answer ANY range revenue/traffic sum <code>[L, R]</code> in <strong><code>O(1)</code></strong> time via <code>prefix[R + 1] − prefix[L]</code>! Learn all interview patterns for this in <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-2-prefix-sum">DSA Interview · 1.2 Prefix Sums &amp; Difference Arrays</a>.</li>
  <li><strong>Exponential backoff in Node.js / Spring Boot microservices:</strong> Libraries like Spring Retry (<code>ExponentialBackOffPolicy</code>), AWS SDK, and BullMQ job queues schedule retry delays as a geometric progression <code>base · 2<sup>k</sup></code> (plus random jitter) — ALWAYS capped at a max delay (e.g., 30 seconds) so a finite geometric sum never explodes into hours!</li>
  <li><strong>Financial compounding, pagination totals &amp; PostgreSQL window functions:</strong> Compound interest is a geometric progression <code>P · (1 + r)<sup>n</sup></code>; monthly installment schedules and SQL <code>SUM(...) OVER (ORDER BY date)</code> running totals are literally partial sums of sequences.</li>
  <li><strong>Reading Σ in Machine Learning &amp; AI:</strong> Every loss function (MSE, cross-entropy), dot product, and softmax normalization is written with Σ notation — if you want to bridge from MAD101 straight into reading AI papers, check <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-1-1-ky-hieu">Math for ML · 1.1 Reading Math Notation (Σ, Π, ∈, ∀)</a>.</li>
  <li><strong>Attacker's angle / real-world bug patterns (hypothetical scenarios on <code>cuongthai.com</code>, hypothetical numbers):</strong>
    (1) <em>Quadratic DoS (Algorithmic Complexity Denial of Service) from an innocent triangular loop:</em> Suppose an endpoint on <code>cuongthai.com</code> checks duplicate tags or pairs of submitted items with a nested loop <code>for i in 0..n-1: for j in i..n-1</code> (exact ops = <code>n(n + 1)/2</code>). In local dev with <code>n = 100</code> items, <code>5,050</code> ops finishes in under 1 millisecond. In production, an attacker sends a single JSON payload with <code>n = 50,000</code> items — as our Python simulation just proved, ops jump <strong><code>247,529.70×</code></strong> to <strong><code>1,250,025,000</code></strong> iterations, freezing the single-threaded Node.js event loop for every user! <strong>Defense:</strong> Replace the nested loop with a <code>Set</code> / hash map (<code>O(n)</code>) AND enforce strict input size limits at the API gateway.
    (2) <em>Uncapped geometric retry storm:</em> Retrying failed webhook calls with <code>delay = 2<sup>k</sup></code> seconds and forgetting a max-attempt cap or max-delay cap creates runaway queue buildup or multi-day stalled workers.</li>
  <li><strong>Cross-course map on cuongthai.com:</strong> Next, practice all Chapter 2 topics together in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-7-lab">Lesson 2.7 (Chapter 2 Exercises &amp; Milestone 2)</a>, then use today's Σ tools in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-4-do-phuc-tap">Lesson 3.4 (Algorithm Complexity)</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-2-quy-nap">Lesson 5.2 (Mathematical Induction)</a>, and <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-4-he-thuc-truy-hoi">Lesson 6.4 (Recurrence Relations)</a>. For deeper coding practice, explore <a href="/courses/python/learn?lessonSlug=py-1-4-vong-lap">Python · 1.4 Loops &amp; Comprehensions</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-0-1-big-o">DSA Interview · 0.1 Practical Big-O</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-2-prefix-sum">DSA Interview · 1.2 Prefix Sums</a>, <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-1-1-ky-hieu">Math for ML · 1.1 Notation</a>, and Academy courses <a href="/academy/courses/data-structures-and-algorithms">CSD201</a> and <a href="/academy/courses/statistics-and-probability">MAS291</a> (where infinite geometric series power the geometric probability distribution!).</li>
</ul>

<div class="callout warn"><strong>★ Advanced / outside MAD101 syllabus (NOT on exams):</strong> Two famous series that appear right beyond Rosen 2.4 in algorithm analysis: (1) <strong>The Harmonic Series <code>H<sub>n</sub> = Σ<sub>k=1</sub><sup>n</sup> 1/k = 1 + 1/2 + 1/3 + … + 1/n</code>:</strong> Even though the terms <code>1/k → 0</code>, the infinite harmonic series <strong>DIVERGES</strong>! (Grouping terms shows <code>1/3 + 1/4 ≥ 1/2</code>, <code>1/5 + … + 1/8 ≥ 1/2</code>, infinitely many halves!) More precisely, <code>H<sub>n</sub> ≈ ln(n) + γ</code> (where <code>γ ≈ 0.5772</code> is the Euler–Mascheroni constant), which is why QuickSort's average-case comparisons and the Coupon Collector problem both have <code>Θ(n log n)</code> behavior! (2) <strong>Faulhaber's formulas:</strong> Beyond <code>Σk</code>, <code>Σk²</code>, and <code>Σk³</code>, <code>Σ<sub>k=1</sub><sup>n</sup> k<sup>p</sup></code> is ALWAYS a polynomial in <code>n</code> of degree <code>p + 1</code> with leading term <code>n<sup>p+1</sup> / (p + 1)</code> — which tells you instantly in Chapter 3 that <code>Σ<sub>k=1</sub><sup>n</sup> k<sup>p</sup></code> is always <code>Θ(n<sup>p+1</sup>)</code>!</div>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"You have a loop <code>for (let i = 0; i &lt; n; i++) for (let j = i; j &lt; n; j++)</code>. Does the inner loop starting at <code>i</code> instead of <code>0</code> change the Big-O complexity?"</strong><br>
  <em>Short answer:</em> No! The exact number of iterations drops by roughly half — from <code>n²</code> to <code>Σ<sub>i=0</sub><sup>n−1</sup> (n − i) = n(n + 1) / 2</code> — which is a nice constant-factor speedup (~2× faster), but because Big-O ignores constant factors, BOTH loops are still <strong><code>Θ(n²)</code></strong>!</li>
  <li><strong>"Why is appending to a dynamic array (Java <code>ArrayList</code> / JS <code>Array</code>) amortized <code>O(1)</code> when resizing copies the entire array?"</strong><br>
  <em>Short answer:</em> Because the capacity <strong>doubles</strong> (geometric progression <code>1, 2, 4, …, 2<sup>m</sup></code>). By the geometric sum closed form, total copies across <code>N = 2<sup>m</sup></code> insertions are <code>Σ<sub>k=0</sub><sup>m</sup> 2<sup>k</sup> = 2<sup>m+1</sup> − 1 &lt; 2N</code>, so the average work per insertion is <code>&lt; 2</code> copies = amortized <code>O(1)</code>. Growing by a fixed constant instead would create an arithmetic sum of <code>Θ(N²)</code> total copies!</li>
  <li><strong>"How can you compute the sum of any subarray <code>nums[L..R]</code> in <code>O(1)</code> time when the array does not change?"</strong><br>
  <em>Short answer:</em> Precompute a prefix sum array <code>P[k] = Σ<sub>i=0</sub><sup>k−1</sup> nums[i]</code> in <code>O(n)</code> once. Then by the summation splitting identity, any range sum is simply <code>P[R + 1] − P[L]</code> in <code>O(1)</code>!</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Solve on paper first (4 min):</strong> Given the 0-indexed arithmetic progression with <code>a<sub>0</sub> = 5</code> and <code>d = 4</code>, compute <code>a<sub>10</sub></code> and the sum <code>Σ<sub>k=0</sub><sup>10</sup> (5 + 4k)</code> (remember how many terms go from <code>0</code> to <code>10</code>!).</li>
    <li><strong>Solve on paper first (4 min):</strong> Shift the index of <code>Σ<sub>j=5</sub><sup>14</sup> (j − 4)²</code> so it starts at <code>k = 1</code>, then evaluate it with the <code>Σk²</code> closed form.</li>
    <li><strong>Solve on paper first (4 min):</strong> Compute the finite geometric sum <code>Σ<sub>k=0</sub><sup>6</sup> 2 · 3<sup>k</sup></code> AND the infinite geometric sum <code>Σ<sub>k=0</sub><sup>∞</sup> 6 · (1/4)<sup>k</sup></code>.</li>
    <li><strong>Solve on paper + check all 4 steps in Python (5 min):</strong> Evaluate the triangular double summation <code>Σ<sub>i=1</sub><sup>5</sup> Σ<sub>j=i</sub><sup>5</sup> (2i + 1)</code> by hand, then write a 10-line Python script using <code>sum()</code> and <code>Fraction</code> to verify all four answers!</li>
  </ol>
  <p><strong>Done when:</strong> Your paper answers and Python output match every single number: Step 1 gives <strong><code>a<sub>10</sub> = 45</code></strong> and <strong><code>sum = 275</code></strong> (11 terms!); Step 2 shifts to <code>Σ<sub>k=1</sub><sup>10</sup> k² =</code> <strong><code>385</code></strong>; Step 3 gives finite GP = <strong><code>2186</code></strong> and infinite GP = <strong><code>8</code></strong>; Step 4 gives <strong><code>85</code></strong> (row sums <code>15 + 20 + 21 + 18 + 11 = 85</code>).</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Sequence ({a<sub>n</sub>})</span><span class="v">A function from a consecutive subset of ℤ (usually {0, 1, 2, …} or {1, 2, 3, …}) to a set; order matters and duplicates count.</span></div>
  <div class="kv"><span class="k">Arithmetic Progression (AP)</span><span class="v">Sequence with constant difference d = a<sub>k+1</sub> − a<sub>k</sub>: a<sub>n</sub> = a + nd (0-indexed) or a<sub>1</sub> + (n − 1)d (1-indexed).</span></div>
  <div class="kv"><span class="k">Geometric Progression (GP)</span><span class="v">Sequence with constant ratio r = a<sub>k+1</sub> / a<sub>k</sub>: a<sub>n</sub> = a · r<sup>n</sup> (0-indexed) or a<sub>1</sub> · r<sup>n−1</sup> (1-indexed).</span></div>
  <div class="kv"><span class="k">Summation (Σ<sub>j=m</sub><sup>n</sup> a<sub>j</sub>)</span><span class="v">Read "sigma"; adds a<sub>m</sub> + a<sub>m+1</sub> + … + a<sub>n</sub> (exactly n − m + 1 terms when m ≤ n).</span></div>
  <div class="kv"><span class="k">Index Shifting</span><span class="v">Replacing j with k + s moves both summation limits down by s without changing the terms added.</span></div>
  <div class="kv"><span class="k">Closed Form</span><span class="v">An explicit O(1) algebraic formula (like n(n + 1)/2) replacing a Σ with no ellipsis or loop.</span></div>
  <div class="kv"><span class="k">Double Summation (Σ Σ)</span><span class="v">Two nested sums evaluated inside-out; factors into (Σ g(i))·(Σ h(j)) ONLY when bounds are independent and terms multiply.</span></div>
  <div class="kv"><span class="k">Infinite Geometric Series</span><span class="v">Σ<sub>k=0</sub><sup>∞</sup> a · r<sup>k</sup> = a / (1 − r), valid ONLY when |r| &lt; 1; if |r| ≥ 1, the series diverges.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>A sequence is an integer-indexed function:</strong> Check whether indexing starts at <code>0</code> or <code>1</code>, test constant differences (AP) and constant ratios (GP), and remember reciprocal sequences like <code>1, 1/3, 1/5, …</code> are NEITHER AP nor GP.</li>
  <li><strong>Count terms carefully:</strong> <code>Σ<sub>k=m</sub><sup>n</sup></code> contains <strong><code>n − m + 1</code></strong> terms (inclusive!). Splitting at <code>m</code> means <code>S(n) − S(m − 1)</code>, NOT <code>S(n) − S(m)</code>!</li>
  <li><strong>Know Rosen Table 2 cold (and why each works):</strong> <code>Σk = n(n + 1)/2</code>, <code>Σk² = n(n + 1)(2n + 1)/6</code>, <code>Σk³ = [n(n + 1)/2]²</code>, finite GP <code>Σ<sub>k=0</sub><sup>n</sup> ar<sup>k</sup> = (ar<sup>n+1</sup> − a)/(r − 1)</code> (<code>r ≠ 1</code>), and <code>Σ<sub>k=0</sub><sup>n</sup> 2<sup>k</sup> = 2<sup>n+1</sup> − 1</code>.</li>
  <li><strong>Infinite geometric series converges ONLY when <code>|r| &lt; 1</code>:</strong> Always write <code>(first term) / (1 − r)</code> so you never get burned when the lower limit starts at <code>k = 1</code> instead of <code>k = 0</code>!</li>
  <li><strong>Double summations mirror nested loops:</strong> Evaluate inside-out for dependent bounds (like <code>j = i..n</code>); factor into a product of two single sums ONLY when limits are independent and the summand is <code>g(i) · h(j)</code>.</li>
  <li><strong>Triangular numbers &amp; nested-loop counts win exam points:</strong> Memorize <code>T(k) = k(k + 1)/2</code> for block-pattern FE questions, and translate every nested <code>for</code> loop into a Σ to get exact operation counts before Chapter 3 Big-O!</li>
</ul>

<a class="link-card" href="https://docs.python.org/3/library/functions.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Official Python 3 Docs — Built-in Functions (sum, range)</span><span class="lc-sub">Reference for sum() and range(m, n + 1) — the exact Python translation of Σ notation.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/itertools.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Official Python 3 Docs — itertools (accumulate, count, islice)</span><span class="lc-sub">Build prefix sums (accumulate) and inspect infinite sequences lazily using Python's standard library.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science (Sums &amp; Asymptotics)</span><span class="lc-sub">MIT lecture notes covering closed-form summations, perturbation method, harmonic numbers, and loop analysis.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">MAD101 Exam Room — Real PT1 &amp; FE practice tests</span><span class="lc-sub">Timed English MCQs featuring AP identification, block-pattern sequences, double summations, and loop-count questions.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-7-lab">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next lesson: 2.7 — Chapter 2 Exercises &amp; Project Milestone 2</span><span class="lc-sub">Put sets, functions, and summations together in exam-level exercises and build Module 2 of your discrete-toolkit.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAD101 · Chương 2 · Bài 2.6 · Rosen 2.4 · FLM 2.4 (Buổi 9–14)</span>
<h2>Dãy và tổng: cấp số cộng, cấp số nhân, ký hiệu Σ và công thức đóng</h2>
<p class="lead">Ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-5-ham">Bài 2.5</a>, bạn đã học khái niệm hàm số. Một <strong>dãy (sequence)</strong> thực chất chỉ là một hàm có miền xác định là một tập số nguyên liên tiếp — giống hệt một mảng đánh chỉ số <code>0, 1, 2, …</code> trong lập trình — còn một <strong>tổng (summation)</strong> viết bằng chữ cái Hy Lạp <strong>Σ</strong> (đọc là <em>"xích-ma"</em>, nghĩa là <em>"cộng hết lại"</em>) chính là phiên bản toán học của vòng lặp <code>for</code> cộng dồn. Trong khi video tóm tắt ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-2-2-ham-day">Bài 2.2</a> mới điểm nhanh vài công thức, bài này đi trọn vẹn từ con số 0 tới tốc độ thi Final Exam cho <strong>Kenneth Rosen mục 2.4</strong> (<em>Sequences and Summations</em> — <strong>FLM mục 2.4, Buổi 9–14, CLO2</strong>). Lưu ý đúng syllabus FLM FPTU: phần <em>hệ thức truy hồi (recurrence relations)</em> trong Rosen 2.4 được tách sang <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-4-he-thuc-truy-hoi">Bài 6.4</a>, và định nghĩa đệ quy học ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-4-dinh-nghia-de-quy">Bài 5.4</a>. Sau bài này là bài tập tổng hợp Chương 2 ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-7-lab">Bài 2.7</a>, và mọi công thức Σ hôm nay sẽ được dùng trực tiếp để đếm số phép toán vòng lặp ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-4-do-phuc-tap">Bài 3.4</a>.</p>

<h3>1. Dãy là gì? Số hạng tổng quát và cách tìm công thức từ vài số hạng đầu</h3>
<p>Trong lập trình hằng ngày, mảng <code>a[0], a[1], a[2], …</code> lưu một danh sách có thứ tự được đánh chỉ số bằng số nguyên. Trong toán rời rạc, đối tượng giống hệt đó gọi là <strong>dãy (sequence)</strong>:</p>

<div class="formula"><span class="lbl">Định nghĩa dãy số (Rosen 2.4)</span>Một dãy là một hàm số &nbsp; f : S → A &nbsp; với miền S ⊆ ℤ thường là {0, 1, 2, …} hoặc {1, 2, 3, …}.<br>Ký hiệu: &nbsp; a<sub>n</sub> = f(n) &nbsp; là <strong>số hạng thứ n (n-th term)</strong> tại chỉ số n, còn &nbsp; {a<sub>n</sub>} &nbsp; ký hiệu cả dãy.</div>

<p>Giải nghĩa từng ký hiệu để nhìn là đọc được ngay:</p>
<ul>
  <li><strong><code>a<sub>n</sub></code></strong> (đọc thành lời: <em>"a chỉ số n"</em> hoặc <em>"a n"</em>): giá trị nằm tại vị trí <code>n</code>. Cứ coi <code>a<sub>n</sub></code> giống hệt <code>a[n]</code> trong JavaScript, Java hay Python!</li>
  <li><strong><code>{a<sub>n</sub>}</code></strong> (đọc thành lời: <em>"dãy a n"</em>): sách Rosen dùng dấu ngoặc nhọn cho dãy — ĐỪNG nhầm với tập hợp! Trong <strong>tập hợp (set)</strong>, thứ tự không quan trọng và phần tử trùng tự gộp (<code>{1, 0, 0} = {0, 1}</code>). Trong <strong>dãy (sequence)</strong>, <strong>thứ tự có ý nghĩa và phần tử lặp lại VẪN tính riêng</strong> (<code>1, 0, 0, 1, 1, 1, …</code> khác hoàn toàn tập <code>{0, 1}</code>!).</li>
  <li><strong>Chỉ số bắt đầu — LUÔN soi kỹ <code>n = 0</code> hay <code>n = 1</code>!</strong> Có bài đánh số từ <code>a<sub>0</sub></code> (như mảng 0-indexed trong JS/Java/Python), có bài đánh số từ <code>a<sub>1</sub></code> (như nhiều câu đề thi FE). Trước khi thay số, phải đọc xem đề bắt đầu từ chỉ số mấy!</li>
  <li><strong>Chuỗi ký tự (string — Rosen 2.4):</strong> Một <strong>chuỗi</strong> đơn giản là một <em>dãy hữu hạn</em> các ký tự viết liền nhau không có dấu phẩy, ví dụ <code>abcd</code> có độ dài <code>4</code>. <strong>Chuỗi rỗng (empty string)</strong> ký hiệu là <code>λ</code> (đọc là <em>"lam-đa"</em>) có độ dài <code>0</code>.</li>
</ul>

<p><strong>Tìm số hạng tổng quát từ vài số hạng đầu — quy trình 4 bước và một lưu ý quan trọng:</strong> Nhiều bài cho 5–6 số đầu (như <code>2, 5, 10, 17, 26, …</code>) và hỏi công thức <code>a<sub>n</sub></code>. Đừng đoán mò — đi theo đúng 4 bước kiểm tra sau:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Thử lấy hiệu liên tiếp</span><span class="lz-d">Tính <code>a<sub>k+1</sub> − a<sub>k</sub></code>. Nếu ra hằng số (= <code>d</code>), đó là <strong>cấp số cộng</strong>. Nếu hiệu bậc 1 chưa bằng nhau nhưng <em>hiệu của hiệu</em> (sai phân bậc 2) bằng nhau, công thức có dạng bậc hai (như <code>n² + c</code>)!</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Thử lấy thương liên tiếp</span><span class="lz-d">Tính <code>a<sub>k+1</sub> / a<sub>k</sub></code> (khi các số hạng khác 0). Nếu ra hằng số (= <code>r</code>), đó là <strong>cấp số nhân</strong>! Chú ý dấu đổi xen kẽ (<code>r &lt; 0</code>, ví dụ <code>r = −2</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đối chiếu các khuôn kinh điển</span><span class="lz-d">So với <code>n²</code> (<code>1, 4, 9, 16, 25</code>), <code>n³</code> (<code>1, 8, 27, 64</code>), <code>2<sup>n</sup></code> (<code>1, 2, 4, 8, 16</code>), <code>n!</code> (<code>1, 2, 6, 24, 120</code>), hoặc bản cộng/trừ thêm hằng số như <code>n² + 1</code>, <code>2<sup>n</sup> − 1</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Soi quy luật đổi dấu hoặc chia khối</span><span class="lz-d">Dấu xen kẽ <code>+, −, +, −</code> ⇒ nhân <code>(−1)<sup>n</sup></code> hoặc <code>(−1)<sup>n+1</sup></code>. Các cụm lặp độ dài <code>1, 2, 3, …</code> (như <code>1, 0, 0, 1, 1, 1, 0, 0, 0, 0, …</code> rất hay ra ở FE!) ⇒ dùng số tam giác <code>T(k) = k(k + 1) / 2</code> để biết vị trí <code>n</code> rơi vào khối nào!</span></div>
</div>

<p><strong>"Nếu… thì sao?" — Liệu hai công thức khác nhau có thể cùng cho 4 số đầu giống hệt nhau?</strong> CÓ! Rosen 2.4 nhấn mạnh một sự thật toán học quan trọng: <em>chỉ vài số hạng đầu KHÔNG BAO GIỜ xác định duy nhất một dãy</em>. Ví dụ dãy <code>1, 2, 4, 8, …</code> khớp <code>a<sub>n</sub> = 2<sup>n−1</sup></code> (số tiếp theo là <code>16</code>), nhưng đa thức <code>b<sub>n</sub> = (n³ − 3n² + 8n) / 6</code> CŨNG cho đúng <code>1, 2, 4, 8</code> tại <code>n = 1, 2, 3, 4</code> — rồi lại nhảy ra <code>15</code> ở <code>n = 5</code>! Vì thế đề thi luôn hỏi quy luật <em>đơn giản nhất</em> hoặc mô tả rõ quy tắc sinh (và ngoài đời có hẳn trang tra cứu <strong>OEIS</strong> — Online Encyclopedia of Integer Sequences — để tra các dãy số nguyên nổi tiếng từ vài số hạng đầu).</p>

<h3>2. Cấp số cộng (arithmetic progression) và cấp số nhân (geometric progression)</h3>
<p>Hai họ dãy quan trọng nhất cả trong đề thi MAD101 lẫn trong khoa học máy tính là <strong>cấp số cộng</strong> (mỗi bước cộng thêm một khoảng cố định) và <strong>cấp số nhân</strong> (mỗi bước nhân thêm một tỉ số cố định).</p>

<div class="formula"><span class="lbl">Cấp số cộng &amp; Cấp số nhân (Rosen 2.4)</span><strong>Cấp số cộng (Arithmetic Progression — AP):</strong> &nbsp; a, a + d, a + 2d, …, a + nd, …<br>&nbsp;&nbsp; Đánh số từ 0: a<sub>n</sub> = a + n·d &nbsp;(n ≥ 0) &nbsp;|&nbsp; Đánh số từ 1: a<sub>n</sub> = a<sub>1</sub> + (n − 1)·d &nbsp;(n ≥ 1)<br><strong>Cấp số nhân (Geometric Progression — GP):</strong> &nbsp; a, a·r, a·r², …, a·r<sup>n</sup>, …<br>&nbsp;&nbsp; Đánh số từ 0: a<sub>n</sub> = a · r<sup>n</sup> &nbsp;(n ≥ 0) &nbsp;|&nbsp; Đánh số từ 1: a<sub>n</sub> = a<sub>1</sub> · r<sup>n−1</sup> &nbsp;(n ≥ 1)</div>

<p>Giải nghĩa từng ký hiệu và điều kiện áp dụng:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Initial term — số hạng đầu (a hoặc a<sub>1</sub>)</span><span class="v">Giá trị khởi đầu của dãy (<code>a<sub>0</sub></code> theo quy ước đánh số từ 0 của Rosen, hoặc <code>a<sub>1</sub></code> khi đề đánh số từ 1).</span></div>
  <div class="kv"><span class="k">Common difference — công sai (d)</span><span class="v">Hằng số cộng thêm ở MỌI bước trong cấp số cộng: <code>d = a<sub>k+1</sub> − a<sub>k</sub></code>. Có thể dương, âm (dãy giảm), hoặc bằng 0 (dãy hằng).</span></div>
  <div class="kv"><span class="k">Common ratio — công bội (r)</span><span class="v">Hằng số nhân thêm ở MỌI bước trong cấp số nhân: <code>r = a<sub>k+1</sub> / a<sub>k</sub></code> (cần <code>a ≠ 0</code> mới chia được). Có thể âm (đổi dấu xen kẽ) hoặc phân số (<code>|r| &lt; 1</code> nhỏ dần về 0).</span></div>
  <div class="kv"><span class="k">Không phải AP cũng không phải GP</span><span class="v">Ví dụ <code>1, 1/3, 1/5, 1/7, …</code> (chỉ <em>mẫu số</em> lập thành cấp số cộng, KHÔNG phải cả phân số!) hay <code>2, 5, 10, 17, …</code> đều trượt cả hai phép thử.</span></div>
</div>

<p><strong>Liên tưởng đời thường ở FPTU và trong code đi làm:</strong></p>
<ul>
  <li><strong>Cấp số cộng (tăng tuyến tính):</strong> Bạn đang có <code>500.000 đ</code> và mỗi tuần ở ký túc xá tiết kiệm thêm đúng <code>200.000 đ</code>: <code>500k, 700k, 900k, 1.100k, …</code> (<code>a = 500k, d = 200k</code>). Trong lập trình, hẹn giờ hỏi trạng thái API mỗi <code>5</code> giây (<code>0s, 5s, 10s, 15s, …</code>) hay địa chỉ ô nhớ của các phần tử <code>int32</code> liên tiếp trong mảng (<code>base, base + 4, base + 8, …</code>) chính là cấp số cộng!</li>
  <li><strong>Cấp số nhân (tăng/giảm theo hàm mũ):</strong> Khi dịch vụ Node.js hoặc Spring Boot gọi API thanh toán bị timeout, lập trình viên dùng chiến lược <strong>exponential backoff (chờ lùi hàm mũ)</strong>: thử lại sau <code>1s, 2s, 4s, 8s, 16s, …</code> (<code>a = 1, r = 2</code>) để tránh dội bom request làm sập luôn server đối tác! Ngược lại, một đại lượng giảm đi một nửa sau mỗi bước (<code>r = 1/2</code>) là cấp số nhân giảm có <code>|r| &lt; 1</code>.</li>
</ul>

<p><strong>"Nếu… thì sao?" — Đổi dấu của <code>d</code> hoặc <code>r</code>:</strong></p>
<ul>
  <li>Nếu <code>d &lt; 0</code> (ví dụ <code>14, 9, 4, −1, −6, …</code> với <code>d = −5</code>), đó VẪN là một cấp số cộng hợp lệ — nhiều bạn quên mất cấp số cộng có thể <em>giảm dần</em>!</li>
  <li>Nếu <code>r = −1</code> (ví dụ <code>2, −2, 2, −2, …</code>), đó LÀ cấp số nhân (tỉ số không đổi bằng <code>−1</code>), KHÔNG phải cấp số cộng (hiệu nhảy qua lại <code>−4, +4, −4, +4</code>!).</li>
  <li>Nếu đề cho <code>1, 1/3, 1/5, 1/7, …</code> (đúng kiểu bẫy đề thi FE MAD101 thật!), hãy trừ trực tiếp hai số hạng kề nhau: <code>1/3 − 1 = −2/3</code>, còn <code>1/5 − 1/3 = −2/15 ≠ −2/3</code>. Dù <em>mẫu số</em> cách đều nhau <code>+2</code>, bản thân các phân số <strong>KHÔNG phải cấp số cộng, cũng KHÔNG phải cấp số nhân</strong>!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nhầm công thức đánh số từ 0 với từ 1, hoặc thấy mẫu số tăng đều mà khoanh ngay cấp số cộng!</strong> (1) Sách Rosen viết <code>a<sub>n</sub> = a + nd</code> bắt đầu từ <code>n = 0</code>, nên <strong>số hạng đầu tiên</strong> là <code>a<sub>0</sub></code> và <strong>số hạng thứ 10</strong> là <code>a<sub>9</sub> = a + 9d</code> (KHÔNG phải <code>a + 10d</code>!). Còn nếu đề bắt đầu từ <code>a<sub>1</sub></code> thì số hạng thứ <code>n</code> là <code>a<sub>1</sub> + (n − 1)d</code>. Luôn nhìn chỉ số mở đầu trước khi bấm máy! (2) Gặp dãy <code>1, 1/3, 1/5, 1/7</code> mà vội chọn "arithmetic progression" vì thấy mẫu số cộng 2 là bẫy kinh điển của FE — phải trừ giá trị thật của hai số hạng liên tiếp!</p></div>

<h3>3. Ký hiệu Σ, đổi chỉ số, tính tuyến tính và tổng lồng nhau</h3>
<p>Viết <code>a<sub>1</sub> + a<sub>2</sub> + … + a<sub>100</sub></code> vừa dài vừa dễ nhầm, nhất là khi có hai vòng lặp lồng nhau. Toán học gói gọn phép cộng dồn bằng chữ cái Hy Lạp viết hoa <strong>Σ</strong> (đọc là <em>"xích-ma"</em> — chữ <strong>S</strong> viết tắt của <strong>Sum</strong>, hiểu nôm na là <em>"cộng hết lại"</em>).</p>

<div class="formula"><span class="lbl">Ký hiệu Σ, tính tuyến tính &amp; đổi chỉ số (Rosen 2.4)</span><strong>Định nghĩa:</strong> &nbsp; Σ<sub>j=m</sub><sup>n</sup> a<sub>j</sub> = a<sub>m</sub> + a<sub>m+1</sub> + … + a<sub>n</sub> &nbsp;&nbsp; (số số hạng = <strong>n − m + 1</strong> khi m ≤ n; bằng 0 nếu m &gt; n)<br><strong>Tổng theo tập hợp:</strong> &nbsp; Σ<sub>s∈S</sub> f(s) = cộng f(s) trên MỌI phần tử phân biệt s thuộc tập hữu hạn S<br><strong>Tính tuyến tính (linearity):</strong> &nbsp; Σ<sub>k=m</sub><sup>n</sup> (c·a<sub>k</sub> + b<sub>k</sub>) = c · Σ<sub>k=m</sub><sup>n</sup> a<sub>k</sub> + Σ<sub>k=m</sub><sup>n</sup> b<sub>k</sub> &nbsp;&nbsp; (hằng số c rút ra ngoài được!)<br><strong>Tách tổng (splitting):</strong> &nbsp; Σ<sub>k=m</sub><sup>n</sup> a<sub>k</sub> = Σ<sub>k=1</sub><sup>n</sup> a<sub>k</sub> − Σ<sub>k=1</sub><sup>m−1</sup> a<sub>k</sub> &nbsp;&nbsp; (với 1 &lt; m ≤ n)<br><strong>Đổi chỉ số (index shifting, đặt k = j − s):</strong> &nbsp; Σ<sub>j=m</sub><sup>n</sup> f(j) = Σ<sub>k=m−s</sub><sup>n−s</sup> f(k + s)</div>

<p>Mổ xẻ cấu tạo của một biểu thức Σ từ trên xuống dưới — nó khớp 1-đối-1 với vòng lặp <code>for</code> trong Python:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Cận trên (upper limit, n)</span><span class="lz-v">Giá trị CUỐI CÙNG của biến chạy (<strong>LẤY CẢ ĐẦU MÚT n!</strong> Khác với <code>range(m, n)</code> trong Python dừng ở <code>n − 1</code>, ký hiệu Σ toán học lấy tới tận <code>n</code>, nên viết sang Python phải là <code>range(m, n + 1)</code>!).</span></div>
  <div class="lz-layer"><span class="lz-k">Ký hiệu Σ</span><span class="lz-v">Đọc là <em>"xích-ma"</em> — đóng vai trò như <code>total = 0; total += …</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Số hạng tổng quát a<sub>j</sub></span><span class="lz-v">Biểu thức được cộng ở mỗi bước. Chỉ số <code>j</code> là <strong>biến giả (dummy variable)</strong>: <code>Σ<sub>j=1</sub><sup>5</sup> j²</code> và <code>Σ<sub>k=1</sub><sup>5</sup> k²</code> giống nhau 100%!</span></div>
  <div class="lz-layer"><span class="lz-k">Cận dưới (lower limit, j = m)</span><span class="lz-v">Giá trị BẮT ĐẦU của biến chạy. KHÔNG nhất thiết là <code>0</code> hay <code>1</code> — coi chừng đề cho <code>m = 2</code> hoặc <code>m = 10</code>!</span></div>
  <div class="lz-layer"><span class="lz-k">Số lượng số hạng</span><span class="lz-v">Luôn là <strong><code>n − m + 1</code></strong> số hạng (KHÔNG phải <code>n − m</code>!). Ví dụ chạy từ <code>10</code> tới <code>50</code> có <code>50 − 10 + 1 = 41</code> số hạng!</span></div>
</div>

<p><strong>Cách đổi chỉ số (index shifting) không BAO GIỜ nhầm dấu:</strong> Giả sử gặp <code>Σ<sub>j=4</sub><sup>10</sup> (j − 3)²</code> và bạn muốn đưa cận dưới về <code>1</code> để áp công thức bảng:</p>
<ol>
  <li><strong>Đặt biến mới:</strong> Đặt <code>k = j − 3</code> (suy ra <code>j = k + 3</code>).</li>
  <li><strong>Đổi CẢ HAI cận:</strong> Khi <code>j = 4 ⇒ k = 4 − 3 = 1</code>. Khi <code>j = 10 ⇒ k = 10 − 3 = 7</code>.</li>
  <li><strong>Thế vào biểu thức bên trong:</strong> <code>(j − 3)²</code> trở thành <code>k²</code>, ta được <code>Σ<sub>k=1</sub><sup>7</sup> k²</code>.</li>
  <li><strong>Kiểm tra 2 giây:</strong> So sánh số hạng ĐẦU TIÊN (gốc tại <code>j = 4</code> là <code>(4 − 3)² = 1²</code>; mới tại <code>k = 1</code> là <code>1²</code>) và số hạng CUỐI CÙNG (gốc tại <code>j = 10</code> là <code>7²</code>; mới tại <code>k = 7</code> là <code>7²</code>). Khớp tuyệt đối!</li>
</ol>
<p><em>Mẹo nhớ vàng:</em> đẩy hai cận <strong>GIẢM đi <code>s</code></strong> thì đẩy biến bên trong <strong>TĂNG thêm <code>s</code></strong> (thay <code>j</code> bằng <code>k + s</code>) — hai phép dịch ngược chiều bù trừ nhau để đúng các số hạng được cộng không hề thay đổi!</p>

<p><strong>Tổng lồng nhau (double summation — <code>Σ Σ</code>) = hai vòng lặp <code>for</code> lồng nhau!</strong> Quy tắc bất di bất dịch là tính <strong>TỪ TRONG RA NGOÀI</strong>: giữ biến vòng ngoài cố định như một hằng số, tính trọn tổng bên trong trước, rồi mới cộng theo vòng ngoài!</p>
<ul>
  <li><strong>Trường hợp A — Cận phụ thuộc (vòng lặp tam giác, RẤT hay ra ở FE!):</strong> Trong <code>Σ<sub>i=1</sub><sup>n</sup> Σ<sub>j=i</sub><sup>n</sup> f(i, j)</code>, cận dưới bên trong <code>j = i</code> PHỤ THUỘC vào <code>i</code>! KHÔNG được tách thành tích hai tổng. Thay vào đó, tính tổng trong theo <code>i</code> trước! Ví dụ <code>Σ<sub>j=i</sub><sup>6</sup> 3</code> cộng hằng số <code>3</code> đúng <code>6 − i + 1 = 7 − i</code> lần, ra <code>3(7 − i)</code>; sau đó mới lấy tổng theo <code>i = 1..6</code>!</li>
  <li><strong>Trường hợp B — Cận độc lập và biểu thức dạng tích (tách được, RẤT hay ra ở PT1!):</strong> Khi cận vòng trong KHÔNG dính gì tới <code>i</code> VÀ biểu thức có dạng tích <code>g(i) · h(j)</code>, ta rút gọn <code>g(i)</code> ra ngoài tổng trong:
  <br><code>Σ<sub>i∈S</sub> Σ<sub>j∈T</sub> g(i) · h(j) = (Σ<sub>i∈S</sub> g(i)) · (Σ<sub>j∈T</sub> h(j))</code>!
  <br>Thay vì tính <code>|S| × |T|</code> phép nhân rồi cộng dài dằng dặc, bạn chỉ tính HAI tổng nhỏ xíu rồi nhân MỘT lần!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Ba lỗi Σ chết người trong PT1 &amp; FE!</strong> (1) <strong>Đếm thiếu 1 số hạng (off-by-one):</strong> <code>Σ<sub>k=10</sub><sup>50</sup> 1</code> có <code>50 − 10 + 1 = 41</code> số hạng, KHÔNG phải <code>50 − 10 = 40</code>! Tương tự, khi tách <code>Σ<sub>k=10</sub><sup>50</sup></code> phải trừ đi <code>Σ<sub>k=1</sub><sup>9</sup></code> (dừng ở <strong><code>m − 1 = 9</code></strong>, KHÔNG phải <code>10</code> — nếu trừ tới 10 là bạn xoá mất chính số hạng <code>k = 10</code>!). (2) <strong>Bỏ quên cận phụ thuộc <code>j = i</code>:</strong> Ở <code>Σ<sub>i=1</sub><sup>6</sup> Σ<sub>j=i</sub><sup>6</sup> 4</code>, nhầm thành <code>j = 1</code> sẽ ra <code>6 × 6 × 4 = 144</code> thay vì đáp án đúng <code>21 × 4 = 84</code>! (3) <strong>Tách sai phép cộng thành tổng riêng:</strong> <code>Σ<sub>i=1</sub><sup>3</sup> Σ<sub>j=1</sub><sup>3</sup> (i + j)</code> KHÔNG bằng <code>(Σ i) + (Σ j)</code>! Chỉ được rút nhân tử ra ngoài khi là phép <em>NHÂN</em>, tuyệt đối không phải phép cộng!</p></div>

<h3>4. Công thức tổng đặc biệt (Rosen Table 2) và tổng vô hạn cấp số nhân</h3>
<p>Cộng từng số <code>1 + 2 + … + 1000</code> tốn thời gian <code>O(n)</code>. Một <strong>công thức đóng (closed form)</strong> thay thế cả ký hiệu Σ bằng một biểu thức đại số ngắn gọn tính trong <code>O(1)</code> — chỉ vài phép nhân chia là ra ngay kết quả!</p>

<div class="formula"><span class="lbl">Bảng công thức đóng cốt lõi (Rosen 2.4 Định lý 1 &amp; Bảng 2)</span><strong>(1) Tổng hằng số:</strong> &nbsp; Σ<sub>k=m</sub><sup>n</sup> c = c · (n − m + 1) &nbsp;&nbsp; (trường hợp riêng m = 1: Σ<sub>k=1</sub><sup>n</sup> c = c · n)<br><strong>(2) Tổng n số nguyên dương đầu:</strong> &nbsp; Σ<sub>k=1</sub><sup>n</sup> k = n(n + 1) / 2<br><strong>(3) Tổng bình phương:</strong> &nbsp; Σ<sub>k=1</sub><sup>n</sup> k² = n(n + 1)(2n + 1) / 6<br><strong>(4) Tổng lập phương:</strong> &nbsp; Σ<sub>k=1</sub><sup>n</sup> k³ = [ n(n + 1) / 2 ]² = n²(n + 1)² / 4<br><strong>(5) Cấp số nhân hữu hạn (r ≠ 1):</strong> &nbsp; Σ<sub>k=0</sub><sup>n</sup> a · r<sup>k</sup> = (a · r<sup>n+1</sup> − a) / (r − 1) = a(1 − r<sup>n+1</sup>) / (1 − r) &nbsp;&nbsp; [nếu r = 1: a(n + 1)]<br><strong>(6) Cấp số nhân vô hạn (CHỈ khi |r| &lt; 1):</strong> &nbsp; Σ<sub>k=0</sub><sup>∞</sup> a · r<sup>k</sup> = a / (1 − r) &nbsp;&nbsp; [tổng quát bắt đầu k = m: (a · r<sup>m</sup>) / (1 − r)]<br><strong>(7) Tổng vô hạn có trọng số (CHỈ khi |x| &lt; 1):</strong> &nbsp; Σ<sub>k=1</sub><sup>∞</sup> k · x<sup>k−1</sup> = 1 / (1 − x)²</div>

<p><strong>ĐỪNG học vẹt — hãy hiểu VÌ SAO từng công thức có đúng hình dáng đó!</strong></p>
<ul>
  <li><strong>Vì sao <code>Σ<sub>k=1</sub><sup>n</sup> k = n(n + 1) / 2</code> (mẹo ghép cặp xuôi–ngược):</strong> Viết tổng một dòng xuôi và một dòng ngược ngay bên dưới, rồi cộng theo từng cột:
  <br><code>S = 1 + 2 + 3 + … + (n − 1) + n</code>
  <br><code>S = n + (n − 1) + (n − 2) + … + 2 + 1</code>
  <br>Mỗi cột đều có tổng bằng đúng <code>n + 1</code>, có tất cả <code>n</code> cột ⇒ <code>2S = n(n + 1) ⇒ S = n(n + 1) / 2</code>!
  <br><em>Ba hệ quả ăn điểm ngay (có trong đề FE!):</em>
  <br>– Tổng <code>n</code> số <strong>chẵn</strong> dương đầu tiên: <code>2 + 4 + … + 2n = 2 · Σ<sub>k=1</sub><sup>n</sup> k =</code> <strong><code>n(n + 1)</code></strong>!
  <br>– Tổng <code>n</code> số <strong>lẻ</strong> dương đầu tiên: <code>1 + 3 + … + (2n − 1) = 2 · n(n + 1)/2 − n =</code> <strong><code>n²</code></strong>!
  <br>– Tổng MỌI cấp số cộng hữu hạn gồm <code>N</code> số hạng: <strong><code>N · (số đầu + số cuối) / 2</code></strong> (cùng đúng mẹo ghép cặp!).</li>

  <li><strong>Vì sao <code>Σ<sub>k=1</sub><sup>n</sup> k² = n(n + 1)(2n + 1) / 6</code> (mẹo tổng rút gọn — telescoping):</strong> Xét hằng đẳng thức <code>(k + 1)³ − k³ = 3k² + 3k + 1</code>. Lấy tổng CẢ HAI vế từ <code>k = 1</code> tới <code>n</code>! Ở vế trái, các lập phương kề nhau triệt tiêu sạch như ống nhòm xếp gọn (<code>2³ − 1³ + 3³ − 2³ + … + (n + 1)³ − n³</code>), chỉ còn trơ lại <code>(n + 1)³ − 1</code>! Vế phải là <code>3(Σ k²) + 3(Σ k) + n</code>. Thế <code>Σ k = n(n + 1)/2</code> rồi rút <code>Σ k²</code> ra là được ngay <code>n(n + 1)(2n + 1) / 6</code>! (Ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-2-quy-nap">Bài 5.2</a>, bạn sẽ chứng minh lại <code>Σ k²</code> và <code>Σ k³</code> thật gọn bằng quy nạp toán học!)</li>

  <li><strong>Vì sao <code>Σ<sub>k=0</sub><sup>n</sup> a · r<sup>k</sup> = (a · r<sup>n+1</sup> − a) / (r − 1)</code> (mẹo nhân thêm <code>r</code> rồi trừ):</strong>
  <br>Đặt <code>S = a + ar + ar² + … + ar<sup>n</sup></code>.
  <br>Nhân hai vế với <code>r</code>: <code>r·S = ar + ar² + … + ar<sup>n</sup> + ar<sup>n+1</sup></code>.
  <br>Lấy dòng dưới trừ dòng trên — MỌI số hạng ở giữa đều triệt tiêu sạch sẽ! Chỉ còn số cuối trừ số đầu:
  <br><code>(r − 1)·S = a·r<sup>n+1</sup> − a ⇒ S = (a·r<sup>n+1</sup> − a) / (r − 1)</code> (điều kiện bắt buộc <code>r ≠ 1</code> để không chia cho 0!).
  <br><em>Viên ngọc nhị phân trong lập trình:</em> Thay <code>a = 1, r = 2</code> ta có <strong><code>1 + 2 + 4 + … + 2<sup>n</sup> = 2<sup>n+1</sup> − 1</code></strong>! Đó chính là lý do số nguyên không dấu 8-bit (<code>1 + 2 + 4 + … + 128 = 2⁸ − 1</code>) có giá trị lớn nhất là <code>255</code>, còn số nguyên không dấu 32-bit dừng ở <code>2³² − 1 = 4,294,967,295</code>!</li>

  <li><strong>Vì sao tổng vô hạn <code>Σ<sub>k=0</sub><sup>∞</sup> a · r<sup>k</sup> = a / (1 − r)</code> BẮT BUỘC phải có <code>|r| &lt; 1</code>:</strong> Hãy tưởng tượng một thanh bánh pizza dài đúng 1 mét. Lần đầu bạn ăn <code>1/2</code> mét, lần sau ăn nửa phần còn lại (<code>1/4</code>), rồi <code>1/8</code>, rồi <code>1/16</code>, … Sau <code>N</code> miếng, tổng phần đã ăn là <code>1 − (1/2)<sup>N</sup></code>. Nhờ <code>|r| &lt; 1</code> (đọc: <em>"giá trị tuyệt đối của r nhỏ hơn 1"</em>), khi <code>n → ∞</code> thì mẩu bánh thừa <code>r<sup>n+1</sup> → 0</code>, nên công thức hữu hạn <code>a(1 − r<sup>n+1</sup>) / (1 − r)</code> hội tụ êm về <strong><code>a / (1 − r)</code></strong>!
  <br><strong>"Nếu <code>|r| ≥ 1</code> thì sao?"</strong> Khi đó <code>r<sup>n+1</sup></code> KHÔNG tiến về 0 — chuỗi <strong>phân kỳ (diverges)</strong> (bùng nổ ra vô cực hoặc dao động mãi). ĐỪNG BAO GIỜ thay bừa <code>r = 2</code> vào <code>1 / (1 − r)</code> kẻo ra kết quả vô lý <code>1 + 2 + 4 + 8 + … = −1</code>!</li>
</ul>

<p><strong>Quy trình 4 bước giải MỌI bài tính tổng trong phòng thi:</strong></p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Nhận diện cấu trúc</span><span class="lz-d">Tổng đơn hay tổng lồng nhau? Nếu tổng lồng, kiểm cận trong có phụ thuộc biến ngoài không. Nếu độc lập VÀ dạng tích <code>g(i)·h(j)</code>, tách thành tích hai tổng ngay!</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chuẩn hoá cận dưới</span><span class="lz-d">Công thức <code>k, k², k³</code> bắt đầu ở <code>k = 1</code>; cấp số nhân bắt đầu ở <code>k = 0</code>. Nếu tổng bắt đầu chỗ khác (như <code>k = 10</code> hay <code>k = 1</code> ở cấp số nhân vô hạn), đổi chỉ số, tách <code>S(n) − S(m − 1)</code>, hoặc nhớ công thức <code>số_hạng_đầu / (1 − r)</code>!</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Dùng tuyến tính &amp; Bảng 2</span><span class="lz-d">Rút hằng số ra ngoài, tách tổng, kiểm tra điều kiện áp dụng (<code>r ≠ 1</code> cho hữu hạn; <code>|r| &lt; 1</code> cho vô hạn), rồi thay công thức đóng.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Thử <code>n</code> nhỏ để tự kiểm</span><span class="lz-d">Với bài hỏi công thức theo <code>n</code> (như tổng <code>n</code> bội dương đầu của 4), thử tay ngay <code>n = 1</code> và <code>n = 2</code> — bắt được gần hết lỗi tính toán trong 5 giây!</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Quên rằng tổng vô hạn bắt đầu từ <code>k = 1</code> (không phải <code>k = 0</code>), hoặc quên số mũ <code>n + 1</code> trong <code>r<sup>n+1</sup></code>!</strong> (1) Soi kỹ <code>Σ<sub>k=1</sub><sup>∞</sup> 3 · (1/4)<sup>k</sup></code>: số hạng ĐẦU TIÊN ứng với <code>k = 1</code> là <code>3 · (1/4) = 3/4</code> — KHÔNG phải <code>3</code>! Dùng <code>số_hạng_đầu / (1 − r) = (3/4) / (3/4) = 1</code> mới đúng; thay nhầm <code>3 / (3/4) = 4</code> là đã cộng thừa số hạng <code>k = 0</code> (bằng <code>3</code>) vốn không có trong đề! (2) Ở <code>Σ<sub>k=0</sub><sup>n</sup> r<sup>k</sup></code> có <code>n + 1</code> số hạng nên tử số phải là <strong><code>r<sup>n+1</sup></code></strong> (KHÔNG phải <code>r<sup>n</sup></code>!). Luôn thử nhanh <code>n = 1</code>: <code>1 + r = (r² − 1) / (r − 1)</code>!</p></div>

<h3>5. Liên hệ trực tiếp: đếm vòng lặp lồng trong code (cầu nối sang Chương 3 Big-O)</h3>
<p>Vì sao sinh viên Kỹ thuật phần mềm FPTU phải rành ký hiệu Σ? Vì <strong>mỗi vòng lặp <code>for</code> trong TypeScript, Java hay Python CHÍNH LÀ một ký hiệu Σ</strong>! Đếm chính xác số lần chạy lệnh bên trong vòng lặp lồng nhau thực chất là đi tính một tổng lồng — và đề Final Exam MAD101 ra thẳng dạng câu này!</p>

<table>
  <thead>
    <tr><th>Khuôn vòng lặp (mã giả đánh số từ 1)</th><th>Tổng Σ chính xác</th><th>Công thức đóng</th><th>Tốc độ tăng (nhá hàng Ch. 3)</th></tr>
  </thead>
  <tbody>
    <tr><td><code>for i := 1 to n: op</code></td><td><code>Σ<sub>i=1</sub><sup>n</sup> 1</code></td><td><code>n</code></td><td><code>Θ(n)</code></td></tr>
    <tr><td><code>for i := 1 to n: for j := 1 to n: op</code></td><td><code>Σ<sub>i=1</sub><sup>n</sup> Σ<sub>j=1</sub><sup>n</sup> 1</code></td><td><code>n²</code></td><td><code>Θ(n²)</code></td></tr>
    <tr><td><code>for i := 1 to n: for j := i to n: op</code></td><td><code>Σ<sub>i=1</sub><sup>n</sup> (n − i + 1)</code></td><td><code>n(n + 1) / 2</code></td><td><code>Θ(n²)</code></td></tr>
    <tr><td><code>for i := 1 to n: for j := i to 3i: op</code></td><td><code>Σ<sub>i=1</sub><sup>n</sup> (2i + 1)</code></td><td><code>n² + 2n</code></td><td><code>Θ(n²)</code></td></tr>
    <tr><td><code>for i := 1 to n: for j := 1 to i: for k := 1 to j: op</code></td><td><code>Σ<sub>i=1</sub><sup>n</sup> i(i + 1) / 2</code></td><td><code>n(n + 1)(n + 2) / 6</code></td><td><code>Θ(n³)</code></td></tr>
    <tr><td>Nới mảng động gấp đôi: <code>1 + 2 + 4 + … + 2<sup>m</sup></code></td><td><code>Σ<sub>k=0</sub><sup>m</sup> 2<sup>k</sup></code></td><td><code>2<sup>m+1</sup> − 1</code></td><td>Tổng <code>Θ(N)</code> cho <code>N = 2<sup>m</sup></code> phần tử (trung bình <code>O(1)</code>/lần thêm!)</td></tr>
  </tbody>
</table>

<p>Nhìn dòng cuối cùng — đó là một trong những ứng dụng đẹp nhất của toán rời rạc trong lập trình! Khi <code>ArrayList</code> trong Java hay <code>list</code> trong Python hết chỗ, nó cấp một mảng mới to <strong>gấp đôi</strong> rồi chép toàn bộ phần tử cũ sang. Chép <code>1 + 2 + 4 + 8 + … + 2<sup>m</sup></code> phần tử nghe có vẻ rất tốn — cho tới khi bạn áp công thức tổng cấp số nhân: <code>Σ<sub>k=0</sub><sup>m</sup> 2<sup>k</sup> = 2<sup>m+1</sup> − 1 &lt; 2N</code>! Tức là qua <code>N</code> lần thêm phần tử, tổng số lần chép chưa tới <code>2N</code>, trung bình dưới <code>2</code> phép chép mỗi lần thêm (độ phức tạp khấu hao — amortized <code>O(1)</code>)! Ngược lại, nếu một lập trình viên nới mảng kiểu cấp số cộng mỗi lần <code>+10</code> ô, số lần chép sẽ là tổng <strong>cấp số cộng</strong> <code>10 + 20 + 30 + … + N ≈ N² / 20</code> — chậm thê thảm <code>Θ(N²)</code>!</p>

<h3>✍ Ví dụ tính tay</h3>

<p><strong>Ví dụ 1 (Cơ bản → kiểu đề FE — Phân loại cấp số cộng/nhân, tìm số hạng tổng quát và dãy chia khối):</strong><br>
<strong>(1A)</strong> Phân loại từng dãy sau là cấp số cộng (AP), cấp số nhân (GP), hay không thuộc loại nào; tìm số hạng tổng quát (và tính <code>a<sub>15</sub></code> cho AP, <code>a<sub>6</sub></code> cho GP, đều đánh số từ 0):<br>
<code>(i) 7, 11, 15, 19, 23, …</code> &nbsp;·&nbsp; <code>(ii) 3, −6, 12, −24, 48, …</code> &nbsp;·&nbsp; <code>(iii) 1, 1/3, 1/5, 1/7, 1/9, …</code> &nbsp;·&nbsp; <code>(iv) 2, 5, 10, 17, 26, …</code><br>
<strong>(1B — kiểu đề FE)</strong> Cho dãy <code>a<sub>1</sub>, a<sub>2</sub>, …</code> là <code>1, 0, 0, 1, 1, 1, 0, 0, 0, 0, …</code> (khối thứ <code>k</code> có độ dài <code>k</code>, giá trị xen kẽ <code>1, 0, 1, 0, …</code>: khối lẻ là <code>1</code>, khối chẵn là <code>0</code>). Tìm <code>a<sub>50</sub></code> và <code>a<sub>150</sub></code>.</p>
<ul>
  <li><em>Nhận diện dạng:</em> Từ khoá đề tiếng Anh <em>"arithmetic progression"</em> (cấp số cộng) / <em>"geometric progression"</em> (cấp số nhân) → kiểm hiệu <code>a<sub>k+1</sub> − a<sub>k</sub></code> và thương <code>a<sub>k+1</sub> / a<sub>k</sub></code>. Với dãy chia khối độ dài <code>1, 2, 3, …</code> → dùng số tam giác <code>T(k) = 1 + 2 + … + k = k(k + 1) / 2</code>!</li>
  <li><em>Giải từng bước (1A):</em>
    <br>– <code>(i)</code> Các hiệu liên tiếp: <code>11 − 7 = 4</code>, <code>15 − 11 = 4</code>, <code>19 − 15 = 4</code>, <code>23 − 19 = 4</code> → <strong>Cấp số cộng (AP)</strong> với <code>a = 7, d = 4</code>. Đánh số từ 0: <code>a<sub>n</sub> = 7 + 4n</code> ⇒ <code>a<sub>15</sub> = 7 + 4 · 15 =</code> <strong><code>67</code></strong>.
    <br>– <code>(ii)</code> Các thương liên tiếp: <code>−6 / 3 = −2</code>, <code>12 / (−6) = −2</code>, <code>−24 / 12 = −2</code>, <code>48 / (−24) = −2</code> → <strong>Cấp số nhân (GP)</strong> với <code>a = 3, r = −2</code>. Đánh số từ 0: <code>a<sub>n</sub> = 3 · (−2)<sup>n</sup></code> ⇒ <code>a<sub>6</sub> = 3 · (−2)⁶ = 3 · 64 =</code> <strong><code>192</code></strong>.
    <br>– <code>(iii)</code> Hiệu: <code>1/3 − 1 = −2/3</code> khác <code>1/5 − 1/3 = −2/15</code> (không phải AP). Thương: <code>1/3</code> khác <code>(1/5)/(1/3) = 3/5</code> (không phải GP) → <strong>Không phải AP cũng không phải GP</strong> (công thức <code>1 / (2n + 1)</code> với <code>n ≥ 0</code>).
    <br>– <code>(iv)</code> Hiệu bậc 1: <code>3, 5, 7, 9</code> (chưa đều); hiệu bậc 2: <code>2, 2, 2</code> (đều ⇒ bậc hai!). Nhìn thấy ngay <code>2 = 1² + 1, 5 = 2² + 1, 10 = 3² + 1, 17 = 4² + 1, 26 = 5² + 1</code> → <strong>Không phải AP hay GP</strong>, công thức tổng quát <strong><code>a<sub>n</sub> = n² + 1</code></strong> (với <code>n ≥ 1</code>).</li>
  <li><em>Giải từng bước (1B):</em> Hết khối thứ <code>k</code> là chạm tới chỉ số <code>T(k) = k(k + 1) / 2</code>!
    <br>– Với <code>n = 50</code>: thử <code>k = 9 ⇒ T(9) = 9 · 10 / 2 = 45</code>; <code>k = 10 ⇒ T(10) = 10 · 11 / 2 = 55</code>. Vì <code>45 &lt; 50 ≤ 55</code>, vị trí <code>50</code> nằm gọn trong <strong>khối <code>k = 10</code></strong> (chẵn) ⇒ <strong><code>a<sub>50</sub> = 0</code></strong>!
    <br>– Với <code>n = 150</code>: thử <code>k = 16 ⇒ T(16) = 16 · 17 / 2 = 136</code>; <code>k = 17 ⇒ T(17) = 17 · 18 / 2 = 153</code>. Vì <code>136 &lt; 150 ≤ 153</code>, vị trí <code>150</code> nằm trong <strong>khối <code>k = 17</code></strong> (lẻ) ⇒ <strong><code>a<sub>150</sub> = 1</code></strong>!
    <br>→ Kết luận: <strong><code>a<sub>50</sub> = 0</code> và <code>a<sub>150</sub> = 1</code></strong>.</li>
</ul>
<pre><code class="language-python">from fractions import Fraction

print("=== Example 1A: Classifying AP, GP, or Neither ===")
seqs = {
    "(i)   7, 11, 15, 19, 23": [Fraction(7), Fraction(11), Fraction(15), Fraction(19), Fraction(23)],
    "(ii)  3, -6, 12, -24, 48": [Fraction(3), Fraction(-6), Fraction(12), Fraction(-24), Fraction(48)],
    "(iii) 1, 1/3, 1/5, 1/7, 1/9": [Fraction(1, 1), Fraction(1, 3), Fraction(1, 5), Fraction(1, 7), Fraction(1, 9)],
    "(iv)  2, 5, 10, 17, 26": [Fraction(2), Fraction(5), Fraction(10), Fraction(17), Fraction(26)],
}

for label, s in seqs.items():
    diffs = [s[i + 1] - s[i] for i in range(len(s) - 1)]
    ratios = [s[i + 1] / s[i] for i in range(len(s) - 1)]
    is_ap = len(set(diffs)) == 1
    is_gp = len(set(ratios)) == 1
    kind = "AP (d = " + str(diffs[0]) + ")" if is_ap else ("GP (r = " + str(ratios[0]) + ")" if is_gp else "Neither AP nor GP")
    print(label, "-&gt;", kind)
    if is_ap:
        a0, d = s[0], diffs[0]
        print("      0-indexed: a_n =", a0, "+", d, "* n  |  a_15 (0-idx) =", a0 + 15 * d)
    elif is_gp:
        a0, r = s[0], ratios[0]
        print("      0-indexed: a_n =", a0, "* (", r, ")^n  |  a_6 (0-idx) =", a0 * (r ** 6))
    elif label.startswith("(iv)"):
        check_formula = [n * n + 1 for n in range(1, 6)]
        print("      Formula a_n = n^2 + 1 (n &gt;= 1):", check_formula, "matches =", (check_formula == [int(x) for x in s]))

print()
print("=== Example 1B: Block-pattern sequence (FE style) ===")
# Dãy: 1, 0, 0, 1, 1, 1, 0, 0, 0, 0, ... (khối k dài k; k lẻ -&gt; 1, k chẵn -&gt; 0)
terms = []
k = 1
while len(terms) &lt; 200:
    val = 1 if k % 2 == 1 else 0
    terms.extend([val] * k)
    k += 1

for idx in [50, 150]:
    # Tìm khối k nhỏ nhất sao cho k*(k+1)//2 &gt;= idx
    blk = 1
    while blk * (blk + 1) // 2 &lt; idx:
        blk += 1
    tri_prev = (blk - 1) * blk // 2
    tri_curr = blk * (blk + 1) // 2
    val_formula = 1 if blk % 2 == 1 else 0
    val_direct = terms[idx - 1]
    assert val_formula == val_direct
    print(f"n = {idx}: T({blk - 1}) = {tri_prev} &lt; {idx} &lt;= {tri_curr} = T({blk}) -&gt; block k = {blk} ({'odd' if blk % 2 == 1 else 'even'}) -&gt; a_{idx} = {val_direct}")</code></pre>
<div class="out">=== Example 1A: Classifying AP, GP, or Neither ===
(i)   7, 11, 15, 19, 23 -&gt; AP (d = 4)
      0-indexed: a_n = 7 + 4 * n  |  a_15 (0-idx) = 67
(ii)  3, -6, 12, -24, 48 -&gt; GP (r = -2)
      0-indexed: a_n = 3 * ( -2 )^n  |  a_6 (0-idx) = 192
(iii) 1, 1/3, 1/5, 1/7, 1/9 -&gt; Neither AP nor GP
(iv)  2, 5, 10, 17, 26 -&gt; Neither AP nor GP
      Formula a_n = n^2 + 1 (n &gt;= 1): [2, 5, 10, 17, 26] matches = True

=== Example 1B: Block-pattern sequence (FE style) ===
n = 50: T(9) = 45 &lt; 50 &lt;= 55 = T(10) -&gt; block k = 10 (even) -&gt; a_50 = 0
n = 150: T(16) = 136 &lt; 150 &lt;= 153 = T(17) -&gt; block k = 17 (odd) -&gt; a_150 = 1</div>

<p><strong>Ví dụ 2 (Trung bình — Cận dưới khác 1, tính tuyến tính, công thức đóng Bảng 2 và đổi chỉ số):</strong><br>
<strong>(2A)</strong> Tính <code>Σ<sub>k=10</sub><sup>50</sup> (3k − 2)</code> bằng CẢ HAI cách: công thức tổng cấp số cộng và cách tách tổng.<br>
<strong>(2B)</strong> Tính <code>Σ<sub>k=1</sub><sup>12</sup> (2k² − k + 4)</code> bằng bảng công thức đóng Rosen Bảng 2.<br>
<strong>(2C)</strong> Đổi chỉ số cho <code>Σ<sub>j=4</sub><sup>10</sup> (j − 3)²</code> để cận dưới bắt đầu từ <code>k = 1</code>, rồi tính giá trị.</p>
<ul>
  <li><em>Nhận diện dạng:</em> Biểu thức bậc nhất <code>3k − 2</code> ⇒ cấp số cộng! Đa thức theo <code>k, k²</code> ⇒ tách tuyến tính rồi dùng Bảng 2! Gặp <code>(j − 3)²</code> chạy từ <code>j = 4</code> ⇒ đặt <code>k = j − 3</code> để đổi chỉ số!</li>
  <li><em>Giải từng bước (2A):</em>
    <br>– <em>Cách 1 (Tổng cấp số cộng):</em> Số số hạng <code>N = 50 − 10 + 1 = 41</code> (coi chừng quên <code>+1</code>!). Số đầu (<code>k = 10</code>): <code>3(10) − 2 = 28</code>. Số cuối (<code>k = 50</code>): <code>3(50) − 2 = 148</code>.
    <br>– Tổng = <code>N · (số đầu + số cuối) / 2 = 41 · (28 + 148) / 2 = 41 · 176 / 2 = 41 · 88 =</code> <strong><code>3608</code></strong>.
    <br>– <em>Cách 2 (Tách <code>S(50) − S(9)</code>):</em> Đặt <code>S(n) = 3 · n(n + 1)/2 − 2n</code>. Ta có <code>S(50) = 3 · 1275 − 100 = 3725</code>, và <code>S(9) = 3 · 45 − 18 = 117</code> (dừng ở <code>9</code>, KHÔNG phải <code>10</code>!). Hiệu = <code>3725 − 117 =</code> <strong><code>3608</code></strong>!</li>
  <li><em>Giải từng bước (2B):</em> Nhờ tính tuyến tính, tách thành <code>2 · Σ<sub>k=1</sub><sup>12</sup> k² − Σ<sub>k=1</sub><sup>12</sup> k + Σ<sub>k=1</sub><sup>12</sup> 4</code>.
    <br>– <code>Σ<sub>k=1</sub><sup>12</sup> k² = 12 · 13 · 25 / 6 = 2 · 13 · 25 = 650</code>.
    <br>– <code>Σ<sub>k=1</sub><sup>12</sup> k = 12 · 13 / 2 = 78</code>.
    <br>– <code>Σ<sub>k=1</sub><sup>12</sup> 4 = 4 · 12 = 48</code>.
    <br>– Ghép lại: <code>2(650) − 78 + 48 = 1300 − 78 + 48 =</code> <strong><code>1270</code></strong>!</li>
  <li><em>Giải từng bước (2C):</em> Đặt <code>k = j − 3</code> (suy ra <code>j = k + 3</code>). Đổi cận: <code>j = 4 ⇒ k = 1</code>; <code>j = 10 ⇒ k = 7</code>.
    <br>– Tổng sau khi đổi: <code>Σ<sub>k=1</sub><sup>7</sup> k² = 7 · 8 · 15 / 6 = 7 · 4 · 5 =</code> <strong><code>140</code></strong>!</li>
</ul>
<pre><code class="language-python">print("=== Example 2A: Arithmetic sum with lower limit m = 10 to n = 50 ===")
# Tính S = sum_{k=10}^{50} (3k - 2)
s_direct = sum(3 * k - 2 for k in range(10, 51))
num_terms = 50 - 10 + 1
first_term = 3 * 10 - 2
last_term = 3 * 50 - 2
s_ap_formula = num_terms * (first_term + last_term) // 2

# Kiểm thêm bằng cách tách tổng: sum_{1}^{50} - sum_{1}^{9}
def sum_lin(n):
    return 3 * (n * (n + 1) // 2) - 2 * n

s_split = sum_lin(50) - sum_lin(9)
assert s_direct == s_ap_formula == s_split
print(f"Number of terms = 50 - 10 + 1 = {num_terms}")
print(f"First term (k=10) = {first_term}, Last term (k=50) = {last_term}")
print(f"AP formula: {num_terms} * ({first_term} + {last_term}) / 2 = {s_ap_formula}")
print(f"Split method: S(50) - S(9) = {sum_lin(50)} - {sum_lin(9)} = {s_split}")
print(f"Direct Python sum = {s_direct}")

print()
print("=== Example 2B: Polynomial sum using Table 2 closed forms ===")
# Tính sum_{k=1}^{12} (2k^2 - k + 4)
n = 12
sum_k2 = n * (n + 1) * (2 * n + 1) // 6
sum_k1 = n * (n + 1) // 2
sum_c = 4 * n
total_formula = 2 * sum_k2 - sum_k1 + sum_c
total_direct = sum(2 * k * k - k + 4 for k in range(1, n + 1))
assert total_formula == total_direct
print(f"sum(k^2, 1..12) = {sum_k2}, sum(k, 1..12) = {sum_k1}, sum(4, 1..12) = {sum_c}")
print(f"Formula: 2*{sum_k2} - {sum_k1} + {sum_c} = {total_formula}")
print(f"Direct Python sum = {total_direct}")

print()
print("=== Example 2C: Index shifting sum_{j=4}^{10} (j - 3)^2 ===")
orig = sum((j - 3) ** 2 for j in range(4, 11))
shifted = sum(k ** 2 for k in range(1, 8))
closed = 7 * 8 * 15 // 6
assert orig == shifted == closed
print(f"Original sum (j=4..10): {orig}")
print(f"Shifted sum (k=1..7, k=j-3): {shifted}")
print(f"Closed form 7*8*15/6 = {closed}")</code></pre>
<div class="out">=== Example 2A: Arithmetic sum with lower limit m = 10 to n = 50 ===
Number of terms = 50 - 10 + 1 = 41
First term (k=10) = 28, Last term (k=50) = 148
AP formula: 41 * (28 + 148) / 2 = 3608
Split method: S(50) - S(9) = 3725 - 117 = 3608
Direct Python sum = 3608

=== Example 2B: Polynomial sum using Table 2 closed forms ===
sum(k^2, 1..12) = 650, sum(k, 1..12) = 78, sum(4, 1..12) = 48
Formula: 2*650 - 78 + 48 = 1270
Direct Python sum = 1270

=== Example 2C: Index shifting sum_{j=4}^{10} (j - 3)^2 ===
Original sum (j=4..10): 140
Shifted sum (k=1..7, k=j-3): 140
Closed form 7*8*15/6 = 140</div>

<p><strong>Ví dụ 3 (Trung bình → Nâng cao — Tổng cấp số nhân hữu hạn, vô hạn và tổng rút gọn):</strong><br>
<strong>(3A)</strong> Tính hai tổng cấp số nhân hữu hạn: <code>(i) Σ<sub>k=0</sub><sup>8</sup> 3 · 2<sup>k</sup></code> và <code>(ii) Σ<sub>k=2</sub><sup>7</sup> 5 · (1/2)<sup>k</sup></code> (phân số đúng và làm tròn 4 chữ số thập phân).<br>
<strong>(3B)</strong> Tính các tổng vô hạn: <code>(i) Σ<sub>k=0</sub><sup>∞</sup> 4 · (1/3)<sup>k</sup></code>, <code>(ii) Σ<sub>k=1</sub><sup>∞</sup> (2/5)<sup>k</sup></code>, và <code>(iii) Σ<sub>k=1</sub><sup>∞</sup> k · (1/2)<sup>k−1</sup></code>.<br>
<strong>(3C)</strong> Tính tổng rút gọn (telescoping sum) <code>Σ<sub>k=1</sub><sup>99</sup> (1/k − 1/(k + 1))</code>.</p>
<ul>
  <li><em>Nhận diện dạng:</em> Cơ số cố định mũ chỉ số <code>k</code> ⇒ cấp số nhân! Phải kiểm <code>|r| &lt; 1</code> TRƯỚC KHI dùng công thức vô hạn, và LUÔN kiểm số hạng đầu ứng với cận dưới! Hiệu hai số hạng kề nhau <code>f(k) − f(k + 1)</code> ⇒ tổng rút gọn (triệt tiêu liên tiếp)!</li>
  <li><em>Giải từng bước (3A):</em>
    <br>– <code>(i)</code> <code>a = 3, r = 2 ≠ 1</code>, chạy từ <code>k = 0</code> tới <code>n = 8</code> (<code>9</code> số hạng): <code>3 · (2⁹ − 1) / (2 − 1) = 3 · (512 − 1) = 3 · 511 =</code> <strong><code>1533</code></strong>.
    <br>– <code>(ii)</code> Chạy từ <code>k = 2</code> tới <code>7</code> ⇒ số số hạng <code>N = 7 − 2 + 1 = 6</code>, số hạng đầu <code>t<sub>đầu</sub> = 5 · (1/2)² = 5/4</code>, công bội <code>r = 1/2</code>:
    <br>&nbsp;&nbsp;<code>S = (5/4) · (1 − (1/2)⁶) / (1 − 1/2) = (5/4) · (63/64) / (1/2) = (5/4) · (63/64) · 2 =</code> <strong><code>315/128 ≈ 2.4609</code></strong>!</li>
  <li><em>Giải từng bước (3B):</em>
    <br>– <code>(i)</code> <code>|r| = 1/3 &lt; 1</code> (hội tụ!), bắt đầu từ <code>k = 0</code> nên số hạng đầu là <code>4</code>: <code>4 / (1 − 1/3) = 4 / (2/3) =</code> <strong><code>6</code></strong> (<code>6.0000</code>).
    <br>– <code>(ii)</code> <code>|r| = 2/5 &lt; 1</code> (hội tụ!), bắt đầu từ <strong><code>k = 1</code></strong> nên số hạng đầu là <code>(2/5)¹ = 2/5</code> (KHÔNG phải <code>1</code>!): <code>(2/5) / (1 − 2/5) = (2/5) / (3/5) =</code> <strong><code>2/3 ≈ 0.6667</code></strong>!
    <br>– <code>(iii)</code> Đúng khuôn Rosen Bảng 2 <code>Σ<sub>k=1</sub><sup>∞</sup> k · x<sup>k−1</sup> = 1 / (1 − x)²</code> với <code>x = 1/2</code> (<code>|1/2| &lt; 1</code>): <code>1 / (1 − 1/2)² = 1 / (1/4) =</code> <strong><code>4</code></strong> (<code>4.0000</code>).</li>
  <li><em>Giải từng bước (3C):</em> Khai triển vài số đầu và cuối: <code>(1/1 − 1/2) + (1/2 − 1/3) + (1/3 − 1/4) + … + (1/99 − 1/100)</code>. Mọi phân số ở giữa triệt tiêu hết, chỉ còn <code>1 − 1/100 =</code> <strong><code>99/100 = 0.9900</code></strong>!</li>
</ul>
<pre><code class="language-python">from fractions import Fraction

print("=== Example 3A: Finite geometric sums ===")
# (i) sum_{k=0}^{8} 3 * 2^k
s1_direct = sum(3 * (2 ** k) for k in range(0, 9))
s1_formula = 3 * (2 ** 9 - 1) // (2 - 1)
assert s1_direct == s1_formula
print(f"(i)  sum_{{k=0}}^8 3 * 2^k: formula = {s1_formula}, direct = {s1_direct}")

# (ii) sum_{k=2}^{7} 5 * (1/2)^k
r = Fraction(1, 2)
s2_direct = sum(5 * (r ** k) for k in range(2, 8))
# Số hạng đầu a_first = 5*(1/2)^2 = 5/4, số số hạng = 7 - 2 + 1 = 6
a_first = Fraction(5, 4)
s2_formula = a_first * (1 - r ** 6) / (1 - r)
assert s2_direct == s2_formula
print(f"(ii) sum_{{k=2}}^7 5 * (1/2)^k: exact = {s2_formula} = {float(s2_formula):.4f}, direct = {s2_direct}")

print()
print("=== Example 3B: Infinite geometric series (|r| &lt; 1) ===")
# (i) sum_{k=0}^{inf} 4 * (1/3)^k = 4 / (1 - 1/3) = 6
inf1_exact = Fraction(4, 1) / (1 - Fraction(1, 3))
inf1_partial = sum(4 * (1 / 3) ** k for k in range(0, 40))
print(f"(i)  sum_{{k=0}}^inf 4 * (1/3)^k: exact = {inf1_exact} = {float(inf1_exact):.4f}, partial(N=40) = {inf1_partial:.4f}")

# (ii) sum_{k=1}^{inf} (2/5)^k  (CHÚ Ý cận dưới k = 1, KHÔNG phải k = 0!)
inf2_exact = Fraction(2, 5) / (1 - Fraction(2, 5))
inf2_partial = sum((2 / 5) ** k for k in range(1, 40))
print(f"(ii) sum_{{k=1}}^inf (2/5)^k: exact = {inf2_exact} = {float(inf2_exact):.4f}, partial(N=40) = {inf2_partial:.4f}")

# (iii) sum_{k=1}^{inf} k * (1/2)^(k-1) = 1 / (1 - 1/2)^2 = 4 (Rosen Bảng 2)
inf3_exact = Fraction(1, 1) / ((1 - Fraction(1, 2)) ** 2)
inf3_partial = sum(k * (0.5 ** (k - 1)) for k in range(1, 60))
print(f"(iii) sum_{{k=1}}^inf k * (1/2)^(k-1): exact = {inf3_exact} = {float(inf3_exact):.4f}, partial(N=60) = {inf3_partial:.4f}")

print()
print("=== Example 3C: Telescoping sum sum_{k=1}^{99} (1/k - 1/(k+1)) ===")
tele_direct = sum(Fraction(1, k) - Fraction(1, k + 1) for k in range(1, 100))
tele_formula = Fraction(1, 1) - Fraction(1, 100)
assert tele_direct == tele_formula
print(f"Exact = {tele_formula} = {float(tele_formula):.4f}, direct = {tele_direct}")</code></pre>
<div class="out">=== Example 3A: Finite geometric sums ===
(i)  sum_{k=0}^8 3 * 2^k: formula = 1533, direct = 1533
(ii) sum_{k=2}^7 5 * (1/2)^k: exact = 315/128 = 2.4609, direct = 315/128

=== Example 3B: Infinite geometric series (|r| &lt; 1) ===
(i)  sum_{k=0}^inf 4 * (1/3)^k: exact = 6 = 6.0000, partial(N=40) = 6.0000
(ii) sum_{k=1}^inf (2/5)^k: exact = 2/3 = 0.6667, partial(N=40) = 0.6667
(iii) sum_{k=1}^inf k * (1/2)^(k-1): exact = 4 = 4.0000, partial(N=60) = 4.0000

=== Example 3C: Telescoping sum sum_{k=1}^{99} (1/k - 1/(k+1)) ===
Exact = 99/100 = 0.9900, direct = 99/100</div>

<p><strong>Ví dụ 4 (Ngang đề FE &amp; PT1 — Tổng lồng nhau và đếm số vòng lặp lồng):</strong><br>
<strong>(4A — kiểu đề FE)</strong> Tính HAI tổng lồng có cận phụ thuộc: <code>(i) Σ<sub>i=1</sub><sup>6</sup> Σ<sub>j=i</sub><sup>6</sup> 3</code> và <code>(ii) Σ<sub>i=1</sub><sup>4</sup> Σ<sub>j=1</sub><sup>i</sup> (i + j)</code>.<br>
<strong>(4B — kiểu đề PT1)</strong> Cho <code>S = {1, 3, 4, 6}</code> và <code>T = {2, 5, 7}</code>. Tính <code>Σ<sub>i∈S</sub> Σ<sub>j∈T</sub> (i + 1) · j</code>.<br>
<strong>(4C — cầu nối Big-O đề FE)</strong> Tìm công thức đóng chính xác theo <code>n</code> cho số lần lệnh <code>ops := ops + 1</code> chạy trong đoạn mã giả: <code>for i := 1 to n: for j := i to 3i: ops := ops + 1</code>, rồi tính tại <code>n = 20</code>.</p>
<ul>
  <li><em>Giải từng bước (4A):</em>
    <br>– <code>(i)</code> Tổng trong <code>Σ<sub>j=i</sub><sup>6</sup> 3</code> cộng hằng số <code>3</code> đúng <code>6 − i + 1 = 7 − i</code> lần. Lấy tổng theo <code>i = 1..6</code> ta được <code>3 · (6 + 5 + 4 + 3 + 2 + 1) = 3 · (6 · 7 / 2) = 3 · 21 =</code> <strong><code>63</code></strong>!
    <br>– <code>(ii)</code> Tính tổng trong <code>Σ<sub>j=1</sub><sup>i</sup> (i + j)</code> với từng giá trị <code>i</code> cố định:
    <br>&nbsp;&nbsp;<code>i = 1</code>: <code>(1 + 1) = 2</code>.
    <br>&nbsp;&nbsp;<code>i = 2</code>: <code>(2 + 1) + (2 + 2) = 3 + 4 = 7</code>.
    <br>&nbsp;&nbsp;<code>i = 3</code>: <code>(3 + 1) + (3 + 2) + (3 + 3) = 4 + 5 + 6 = 15</code>.
    <br>&nbsp;&nbsp;<code>i = 4</code>: <code>(4 + 1) + (4 + 2) + (4 + 3) + (4 + 4) = 5 + 6 + 7 + 8 = 26</code>.
    <br>&nbsp;&nbsp;Tổng cộng = <code>2 + 7 + 15 + 26 =</code> <strong><code>50</code></strong>! (Kiểm bằng đại số: tổng trong = <code>i² + i(i + 1)/2 = (3i² + i)/2</code>, cộng từ <code>1..4</code> được <code>(3·30 + 10)/2 = 100/2 = 50</code>!)</li>
  <li><em>Giải từng bước (4B):</em> Hai tập <code>S, T</code> độc lập VÀ biểu thức là tích <code>(i + 1) · j</code> ⇒ tách thành tích hai tổng đơn!
    <br>– <code>Σ<sub>i∈S</sub> (i + 1) = (1 + 1) + (3 + 1) + (4 + 1) + (6 + 1) = 2 + 4 + 5 + 7 = 18</code>.
    <br>– <code>Σ<sub>j∈T</sub> j = 2 + 5 + 7 = 14</code>.
    <br>– Tích = <code>18 · 14 =</code> <strong><code>252</code></strong>! (Khỏi phải tính tới 12 phép nhân rời!)</li>
  <li><em>Giải từng bước (4C):</em> Với mỗi <code>i</code> cố định, <code>j</code> chạy từ <code>i</code> tới <code>3i</code> (lấy cả hai đầu) ⇒ số lượt vòng trong chính xác là <code>3i − i + 1 = 2i + 1</code>.
    <br>– Tổng số lượt = <code>Σ<sub>i=1</sub><sup>n</sup> (2i + 1) = 2 · Σ<sub>i=1</sub><sup>n</sup> i + Σ<sub>i=1</sub><sup>n</sup> 1 = 2 · n(n + 1)/2 + n = n(n + 1) + n =</code> <strong><code>n² + 2n</code></strong>!
    <br>– Tại <code>n = 20</code>: <code>20² + 2(20) = 400 + 40 =</code> <strong><code>440</code></strong> lượt chạy!</li>
</ul>
<pre><code class="language-python">print("=== Example 4A: Dependent (triangular) double summations ===")
# (i) sum_{i=1}^{6} sum_{j=i}^{6} 3
d1_direct = sum(3 for i in range(1, 7) for j in range(i, 7))
d1_formula = 3 * (6 * 7 // 2)
assert d1_direct == d1_formula
print(f"(i)  sum_{{i=1}}^6 sum_{{j=i}}^6 3: formula = 3 * 21 = {d1_formula}, direct = {d1_direct}")

# (ii) sum_{i=1}^{4} sum_{j=1}^{i} (i + j)
d2_direct = sum(i + j for i in range(1, 5) for j in range(1, i + 1))
row_sums = [sum(i + j for j in range(1, i + 1)) for i in range(1, 5)]
# Tổng trong với i cố định: i*i + i*(i+1)/2 = (3*i^2 + i)/2
d2_formula = sum((3 * i * i + i) // 2 for i in range(1, 5))
assert d2_direct == d2_formula
print(f"(ii) sum_{{i=1}}^4 sum_{{j=1}}^i (i + j): row sums = {row_sums}, total = {d2_direct}")

print()
print("=== Example 4B: Separable double sum over explicit sets (PT1 style) ===")
S = [1, 3, 4, 6]
T = [2, 5, 7]
set_direct = sum((i + 1) * j for i in S for j in T)
sum_i = sum(i + 1 for i in S)
sum_j = sum(j for j in T)
set_factored = sum_i * sum_j
assert set_direct == set_factored
print(f"sum_{{i in S}} (i + 1) = {sum_i}, sum_{{j in T}} j = {sum_j}")
print(f"Factored product = {sum_i} * {sum_j} = {set_factored}, direct = {set_direct}")

print()
print("=== Example 4C: Counting nested-loop iterations (bridge to Big-O) ===")
# for i := 1 to n: for j := i to 3*i: ops += 1
for n in [1, 5, 10, 20]:
    ops = 0
    for i in range(1, n + 1):
        for j in range(i, 3 * i + 1):
            ops += 1
    formula = n * n + 2 * n
    assert ops == formula
    print(f"n = {n:2d}: actual loop ops = {ops:4d}, closed form n^2 + 2n = {formula:4d}")</code></pre>
<div class="out">=== Example 4A: Dependent (triangular) double summations ===
(i)  sum_{i=1}^6 sum_{j=i}^6 3: formula = 3 * 21 = 63, direct = 63
(ii) sum_{i=1}^4 sum_{j=1}^i (i + j): row sums = [2, 7, 15, 26], total = 50

=== Example 4B: Separable double sum over explicit sets (PT1 style) ===
sum_{i in S} (i + 1) = 18, sum_{j in T} j = 14
Factored product = 18 * 14 = 252, direct = 252

=== Example 4C: Counting nested-loop iterations (bridge to Big-O) ===
n =  1: actual loop ops =    3, closed form n^2 + 2n =    3
n =  5: actual loop ops =   35, closed form n^2 + 2n =   35
n = 10: actual loop ops =  120, closed form n^2 + 2n =  120
n = 20: actual loop ops =  440, closed form n^2 + 2n =  440</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Lưu chương trình dưới đây thành tệp <code>sequences_summations_lab.py</code> rồi tự chạy trên máy — chương trình vừa kiểm toàn bộ công thức đóng Bảng 2 với nhiều giá trị <code>n</code>, vừa vẽ biểu đồ cột bằng ký tự để bạn <strong>nhìn tận mắt</strong> tổng cấp số nhân hội tụ khi <code>|r| &lt; 1</code> và bùng nổ khi <code>|r| &gt; 1</code>, vừa mô phỏng một vòng lặp tam giác <code>n(n + 1)/2</code> phình lên hơn một tỉ phép toán khi dữ liệu tăng!</p>
<pre><code class="language-bash">python3 sequences_summations_lab.py   # macOS / Linux
py sequences_summations_lab.py        # Windows</code></pre>
<pre><code class="language-python">from fractions import Fraction

print("=== 1. Verifying Rosen Table 2 closed forms across multiple n ===")
print(f"{'n':&gt;4} | {'sum(k)':&gt;8} | {'sum(k^2)':&gt;10} | {'sum(k^3)':&gt;12} | {'sum(2^k,0..n)':&gt;14} | {'all_match':&gt;9}")
print("-" * 72)

for n in [1, 5, 10, 25, 50, 100]:
    s1_loop = sum(k for k in range(1, n + 1))
    s1_form = n * (n + 1) // 2

    s2_loop = sum(k * k for k in range(1, n + 1))
    s2_form = n * (n + 1) * (2 * n + 1) // 6

    s3_loop = sum(k ** 3 for k in range(1, n + 1))
    s3_form = (n * (n + 1) // 2) ** 2

    sg_loop = sum(2 ** k for k in range(0, n + 1))
    sg_form = 2 ** (n + 1) - 1

    ok = (s1_loop == s1_form) and (s2_loop == s2_form) and (s3_loop == s3_form) and (sg_loop == sg_form)
    assert ok
    sg_display = str(sg_form) if len(str(sg_form)) &lt;= 14 else f"2^{n + 1}-1"
    print(f"{n:4d} | {s1_form:8d} | {s2_form:10d} | {s3_form:12d} | {sg_display:&gt;14} | {str(ok):&gt;9}")

# Kiểm chính xác bằng phân số Fraction cho tổng cấp số nhân r = 1/3
r = Fraction(1, 3)
geo_frac_ok = all(
    sum(r ** k for k in range(0, n + 1)) == (1 - r ** (n + 1)) / (1 - r)
    for n in [0, 1, 5, 10, 20]
)
print("Exact Fraction check for sum_{k=0}^n (1/3)^k on n in {0,1,5,10,20}:", geo_frac_ok)

print()
print("=== 2. Convergence vs Divergence of geometric series ===")
print("Convergent (r = 0.5): sum_{k=0}^N (0.5)^k -&gt; limit = 1/(1 - 0.5) = 2.0000")
partial = 0.0
for N in range(0, 9):
    partial += 0.5 ** N
    bars = "#" * int(round(partial * 20))
    print(f"  N = {N}: S_N = {partial:.4f} | {bars}")

print("Divergent (r = 1.5): sum_{k=0}^N (1.5)^k grows without bound!")
partial_div = 0.0
for N in [0, 2, 4, 8, 12]:
    partial_div = sum(1.5 ** k for k in range(0, N + 1))
    print(f"  N = {N:2d}: S_N = {partial_div:10.4f}")

print()
print("=== 3. Counting nested-loop ops: quadratic blowup simulation ===")
# Giả sử một endpoint backend duyệt mọi cặp (i, j) với 1 &lt;= i &lt;= j &lt;= n
print(f"{'n (items)':&gt;10} | {'Exact ops n(n+1)/2':&gt;20} | {'Ratio vs n=100':&gt;15}")
print("-" * 52)
base = 100 * 101 // 2
for n in [10, 100, 1000, 10000, 50000]:
    ops = n * (n + 1) // 2
    ratio = ops / base
    print(f"{n:10d} | {ops:20d} | {ratio:14.2f}x")</code></pre>
<div class="out">=== 1. Verifying Rosen Table 2 closed forms across multiple n ===
   n |   sum(k) |   sum(k^2) |     sum(k^3) |  sum(2^k,0..n) | all_match
------------------------------------------------------------------------
   1 |        1 |          1 |            1 |              3 |      True
   5 |       15 |         55 |          225 |             63 |      True
  10 |       55 |        385 |         3025 |           2047 |      True
  25 |      325 |       5525 |       105625 |       67108863 |      True
  50 |     1275 |      42925 |      1625625 |         2^51-1 |      True
 100 |     5050 |     338350 |     25502500 |        2^101-1 |      True
Exact Fraction check for sum_{k=0}^n (1/3)^k on n in {0,1,5,10,20}: True

=== 2. Convergence vs Divergence of geometric series ===
Convergent (r = 0.5): sum_{k=0}^N (0.5)^k -&gt; limit = 1/(1 - 0.5) = 2.0000
  N = 0: S_N = 1.0000 | ####################
  N = 1: S_N = 1.5000 | ##############################
  N = 2: S_N = 1.7500 | ###################################
  N = 3: S_N = 1.8750 | ######################################
  N = 4: S_N = 1.9375 | #######################################
  N = 5: S_N = 1.9688 | #######################################
  N = 6: S_N = 1.9844 | ########################################
  N = 7: S_N = 1.9922 | ########################################
  N = 8: S_N = 1.9961 | ########################################
Divergent (r = 1.5): sum_{k=0}^N (1.5)^k grows without bound!
  N =  0: S_N =     1.0000
  N =  2: S_N =     4.7500
  N =  4: S_N =    13.1875
  N =  8: S_N =    74.8867
  N = 12: S_N =   387.2390

=== 3. Counting nested-loop ops: quadratic blowup simulation ===
 n (items) |   Exact ops n(n+1)/2 |  Ratio vs n=100
----------------------------------------------------
        10 |                   55 |           0.01x
       100 |                 5050 |           1.00x
      1000 |               500500 |          99.11x
     10000 |             50005000 |        9901.98x
     50000 |           1250025000 |      247529.70x</div>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Qua các bộ đề thật Progress Test 1 và Final Exam MAD101 của FPTU, mục 2.4 (Dãy và tổng) thường xuyên ra theo <strong>5 dạng kinh điển</strong>:</p>
<ul>
  <li><strong>Nhận diện cấp số cộng / cấp số nhân:</strong> Đề tiếng Anh hỏi <em>"Which of the following sequences is an arithmetic progression?"</em> — trộn một cấp số cộng thật (đôi khi giảm dần <code>d &lt; 0</code>!) chung với cấp số nhân, dãy đổi dấu và bẫy phân số <code>1, 1/3, 1/5, …</code>.</li>
  <li><strong>Tìm số hạng <code>a<sub>N</sub></code> của dãy chia khối:</strong> <em>"Let a<sub>1</sub>, a<sub>2</sub>, … be the sequence 1, 0, 0, 1, 1, 1, 0, 0, 0, 0, … Find a<sub>N</sub>."</em> — xử lý trong 15 giây bằng số tam giác <code>T(k) = k(k + 1) / 2</code>!</li>
  <li><strong>Công thức đóng theo <code>n</code>:</strong> <em>"A formula for the sum of the first n even positive integers / multiples of k is ___"</em> — thử ngay <code>n = 1</code> và <code>n = 2</code> là loại sạch đáp án nhiễu!</li>
  <li><strong>Tổng lồng cận phụ thuộc (tam giác):</strong> <em>"Find the double summation Σ<sub>i=1</sub><sup>m</sup> Σ<sub>j=i</sub><sup>m</sup> c"</em> — gài bẫy ai quên cận dưới <code>j = i</code> mà đi nhân <code>m × m × c</code>!</li>
  <li><strong>Tổng lồng trên hai tập cho sẵn:</strong> <em>"Let S = {…} and S* = {…}. The value of Σ<sub>i∈S</sub> Σ<sub>j∈S*</sub> g(i)h(j) is ___"</em> — tách ngay thành tích <code>(Σ g(i)) · (Σ h(j))</code>!</li>
</ul>

<p><strong>6 câu trắc nghiệm luyện tập đúng kiểu đề FPTU (mọi đáp số &amp; phương án nhiễu đã kiểm bằng Python):</strong></p>
<ol>
  <li><strong>Which of the following sequences is an arithmetic progression? <em>(Dãy nào sau đây là cấp số cộng?)</em></strong><br>
  <code>(i) 2, −2, 2, −2, 2, …</code> &nbsp;·&nbsp; <code>(ii) 4, 12, 36, 108, …</code> &nbsp;·&nbsp; <code>(iii) 14, 9, 4, −1, −6, …</code> &nbsp;·&nbsp; <code>(iv) 1, 1/2, 1/3, 1/4, 1/5, …</code><br>
  A. <code>(i)</code> &nbsp;|&nbsp; B. <code>(ii)</code> &nbsp;|&nbsp; C. <code>(iii)</code> &nbsp;|&nbsp; D. <code>(iv)</code><br>
  <strong>Đáp án: C (<code>(iii)</code>).</strong> <em>Lời giải:</em> Ở <code>(iii)</code>, mọi hiệu liên tiếp đều bằng nhau: <code>9 − 14 = 4 − 9 = −1 − 4 = −6 − (−1) = −5</code> ⇒ cấp số cộng với <code>a = 14, d = −5</code>. <em>Vì sao các phương án nhiễu hấp dẫn mà sai:</em> <code>(i)</code> là cấp số nhân với <code>r = −1</code>; <code>(ii)</code> là cấp số nhân với <code>r = 3</code>; <code>(iv)</code> là dãy điều hoà — chỉ <em>mẫu số</em> cộng 1 chứ hai phân số kề nhau trừ nhau không bằng nhau (<code>1/2 − 1 = −1/2 ≠ 1/3 − 1/2 = −1/6</code>)!</li>

  <li><strong>Let <code>a<sub>1</sub>, a<sub>2</sub>, …</code> be the sequence <code>0, 1, 1, 0, 0, 0, 1, 1, 1, 1, …</code> (block <code>k</code> has length <code>k</code>, alternating <code>0, 1, 0, 1, …</code> starting with <code>0</code>). Find <code>a<sub>60</sub></code> and <code>a<sub>125</sub></code>. <em>(Khối k dài k, xen kẽ 0, 1 bắt đầu từ 0; tìm a<sub>60</sub> và a<sub>125</sub>.)</em></strong><br>
  A. <code>0</code> và <code>0</code> &nbsp;|&nbsp; B. <code>0</code> và <code>1</code> &nbsp;|&nbsp; C. <code>1</code> và <code>0</code> &nbsp;|&nbsp; D. <code>1</code> và <code>1</code><br>
  <strong>Đáp án: B (<code>0</code> và <code>1</code>).</strong> <em>Lời giải:</em> Hết khối <code>k</code> tới chỉ số <code>T(k) = k(k + 1) / 2</code> (khối <code>k</code> lẻ ⇒ giá trị <code>0</code>; khối <code>k</code> chẵn ⇒ giá trị <code>1</code>). Với <code>n = 60</code>: <code>T(10) = 55 &lt; 60 ≤ 66 = T(11)</code> ⇒ khối <code>11</code> (lẻ) ⇒ <strong><code>a<sub>60</sub> = 0</code></strong>. Với <code>n = 125</code>: <code>T(15) = 120 &lt; 125 ≤ 136 = T(16)</code> ⇒ khối <code>16</code> (chẵn) ⇒ <strong><code>a<sub>125</sub> = 1</code></strong>! <em>Vì sao C là bẫy:</em> Nhớ máy móc từ Ví dụ 1B (bắt đầu bằng <code>1</code>) mà không đọc kỹ câu này bắt đầu bằng <code>0</code>!</li>

  <li><strong>A closed-form formula for the sum of the first <code>n</code> positive multiples of 4 (<code>4 + 8 + 12 + … + 4n</code>) is: <em>(Công thức đóng cho tổng n bội dương đầu tiên của 4 là:)</em></strong><br>
  A. <code>2n(n + 1)</code> &nbsp;|&nbsp; B. <code>4n²</code> &nbsp;|&nbsp; C. <code>2n(n − 1)</code> &nbsp;|&nbsp; D. <code>4n(n + 1)</code><br>
  <strong>Đáp án: A (<code>2n(n + 1)</code>).</strong> <em>Lời giải:</em> Rút <code>4</code> ra ngoài: <code>Σ<sub>k=1</sub><sup>n</sup> 4k = 4 · n(n + 1) / 2 =</code> <strong><code>2n(n + 1)</code></strong>. Thử nhanh <code>n = 2</code>: tổng thật là <code>4 + 8 = 12</code>; đáp án A cho <code>2(2)(3) = 12</code>! <em>Vì sao B, C, D sai ngay ở <code>n = 2</code>:</em> B ra <code>16</code>, C ra <code>4</code>, D quên chia <code>2</code> nên ra <code>24</code>!</li>

  <li><strong>Compute the double summation <code>Σ<sub>i=1</sub><sup>6</sup> Σ<sub>j=i</sub><sup>6</sup> 4</code>. <em>(Tính tổng lồng nhau sau.)</em></strong><br>
  A. <code>144</code> &nbsp;|&nbsp; B. <code>60</code> &nbsp;|&nbsp; C. <code>48</code> &nbsp;|&nbsp; D. <code>84</code><br>
  <strong>Đáp án: D (<code>84</code>).</strong> <em>Lời giải:</em> Tổng trong cộng hằng số <code>4</code> đúng <code>6 − i + 1 = 7 − i</code> lần. Cộng theo <code>i = 1..6</code> được <code>4 · (6 + 5 + 4 + 3 + 2 + 1) = 4 · (6 · 7 / 2) = 4 · 21 =</code> <strong><code>84</code></strong>! <em>Vì sao A &amp; B là bẫy kinh điển:</em> A (<code>144 = 6 × 6 × 4</code>) quên cận dưới vòng trong là <code>j = i</code> mà tính như <code>j = 1</code>; B (<code>60 = 15 × 4</code>) bỏ mất đường chéo <code>j = i</code> (đếm theo <code>j &gt; i</code> thay vì <code>j ≥ i</code>)!</li>

  <li><strong>Let <code>S = {1, 4, 6}</code> and <code>T = {2, 3, 5}</code>. Compute <code>Σ<sub>i∈S</sub> Σ<sub>j∈T</sub> (2i − 1) · j</code>.</strong><br>
  A. <code>220</code> &nbsp;|&nbsp; B. <code>190</code> &nbsp;|&nbsp; C. <code>29</code> &nbsp;|&nbsp; D. <code>180</code><br>
  <strong>Đáp án: B (<code>190</code>).</strong> <em>Lời giải:</em> Biểu thức dạng tích trên hai tập độc lập nên tách thành <code>(Σ<sub>i∈S</sub> (2i − 1)) · (Σ<sub>j∈T</sub> j)</code>. Thừa số 1: <code>(2·1 − 1) + (2·4 − 1) + (2·6 − 1) = 1 + 7 + 11 = 19</code>. Thừa số 2: <code>2 + 3 + 5 = 10</code>. Nhân lại: <code>19 · 10 =</code> <strong><code>190</code></strong>! <em>Vì sao A &amp; C là bẫy:</em> A (<code>220 = 22 · 10</code>) quên trừ <code>1</code> trong <code>(2i − 1)</code>; C (<code>29 = 19 + 10</code>) đem cộng hai tổng thay vì nhân!</li>

  <li><strong>Compute the infinite geometric series <code>Σ<sub>k=1</sub><sup>∞</sup> 3 · (1/4)<sup>k</sup></code>. <em>(Tính tổng cấp số nhân vô hạn sau.)</em></strong><br>
  A. <code>4</code> &nbsp;|&nbsp; B. <code>0.6000</code> &nbsp;|&nbsp; C. <code>1</code> &nbsp;|&nbsp; D. Phân kỳ (không có tổng hữu hạn)<br>
  <strong>Đáp án: C (<code>1</code>).</strong> <em>Lời giải:</em> Công bội <code>r = 1/4</code> thoả <code>|r| &lt; 1</code> nên chuỗi hội tụ! Soi cận dưới: bắt đầu từ <strong><code>k = 1</code></strong> (KHÔNG phải <code>k = 0</code>!), nên số hạng đầu là <code>3 · (1/4)¹ = 3/4</code>. Suy ra <code>S = (số hạng đầu) / (1 − r) = (3/4) / (1 − 1/4) = (3/4) / (3/4) =</code> <strong><code>1</code></strong>! <em>Vì sao A &amp; B là bẫy chết người:</em> A (<code>4 = 3 / (3/4)</code>) quên <code>k</code> bắt đầu từ <code>1</code> mà lấy nhầm <code>a = 3</code> (tự cộng thêm số hạng <code>k = 0</code> không tồn tại!); B (<code>3/5 = 0.6000</code>) viết nhầm mẫu <code>1 + r</code> thay vì <code>1 − r</code>!</li>
</ol>

<p><strong>Mẹo làm nhanh &amp; cách tự kiểm đáp số trong phòng thi:</strong></p>
<ul>
  <li><strong>Gặp câu hỏi công thức theo <code>n</code> ⇒ thử ngay <code>n = 1</code> và <code>n = 2</code>:</strong> Chỉ 5 giây là gạch được gần như toàn bộ phương án nhiễu mà không cần biến đổi đại số.</li>
  <li><strong>Thuộc lòng vài mốc số tam giác <code>T(k) = k(k + 1)/2</code>:</strong> <code>T(5) = 15, T(10) = 55, T(14) = 105, T(15) = 120, T(20) = 210</code> — biến câu dãy chia khối ở FE thành phép nhẩm trong đầu!</li>
  <li><strong>Khoanh tròn cận dưới TRƯỚC KHI áp công thức:</strong> Soi <code>k = 0</code> hay <code>k = 1</code> hay <code>k = m</code> trên nháp — một vòng khoanh đó chặn đứng lỗi lệch 1 số hạng ở cả tổng hữu hạn lẫn vô hạn.</li>
  <li><strong>Ước lượng độ lớn để bắt lỗi dấu:</strong> Với <code>Σ<sub>k=1</sub><sup>∞</sup> 3·(1/4)<sup>k</sup></code>, số hạng đầu là <code>0.75</code> và số thứ hai là <code>0.1875</code> (cộng hai số đã được <code>0.9375</code>), nên tổng vô hạn BẮT BUỘC nhỉnh hơn <code>0.9375</code> một chút ⇒ chốt ngay <code>1</code>, loại thẳng <code>4</code> và <code>0.6000</code>!</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Mảng tổng tiền tố (prefix sum) biến truy vấn tổng đoạn <code>O(n)</code> thành <code>O(1)</code>:</strong> Nhớ luật tách tổng <code>Σ<sub>k=m</sub><sup>n</sup> a<sub>k</sub> = S(n) − S(m − 1)</code> chứ? Trong backend thống kê và phỏng vấn lập trình, tính sẵn mảng cộng dồn <code>prefix[i] = Σ<sub>k=0</sub><sup>i−1</sup> a<sub>k</sub></code> cho phép trả lời tổng doanh thu / lượt truy cập của BẤT KỲ đoạn ngày <code>[L, R]</code> nào chỉ trong <strong><code>O(1)</code></strong> bằng <code>prefix[R + 1] − prefix[L]</code>! Học sâu toàn bộ dạng bài phỏng vấn của kỹ thuật này ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-2-prefix-sum">DSA Interview · Bài 1.2 Tổng tiền tố và hiệu mảng</a>.</li>
  <li><strong>Chờ lùi hàm mũ (exponential backoff) trong microservice Node.js / Spring Boot:</strong> Thư viện như Spring Retry (<code>ExponentialBackOffPolicy</code>), AWS SDK hay hàng đợi BullMQ lên lịch thử lại theo cấp số nhân <code>base · 2<sup>k</sup></code> (cộng thêm nhiễu ngẫu nhiên — jitter) — và LUÔN đặt trần thời gian chờ tối đa (ví dụ 30 giây) để tổng cấp số nhân không phình ra nhiều giờ!</li>
  <li><strong>Lãi kép tài chính, tổng phân trang và SQL window function:</strong> Lãi kép là cấp số nhân <code>P · (1 + r)<sup>n</sup></code>; lịch trả góp hằng tháng hay truy vấn PostgreSQL <code>SUM(...) OVER (ORDER BY date)</code> tính tổng luỹ kế chính là các tổng riêng của một dãy số.</li>
  <li><strong>Đọc ký hiệu Σ trong Machine Learning &amp; AI:</strong> Mọi hàm mất mát (MSE, cross-entropy), tích vô hướng và hàm softmax đều viết bằng Σ — muốn nối thẳng từ MAD101 sang đọc tài liệu AI/ML, xem <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-1-1-ky-hieu">Math for ML · Bài 1.1 Đọc ký hiệu toán học (Σ, Π, ∈, ∀)</a>.</li>
  <li><strong>Góc kẻ xấu / lỗi production thật hay gặp (tình huống giả định trên <code>cuongthai.com</code>, số giả định):</strong>
    (1) <em>Tấn công làm treo dịch vụ theo độ phức tạp bậc hai (Algorithmic Complexity DoS) từ một vòng lặp tam giác tưởng vô hại:</em> Giả sử một API trên <code>cuongthai.com</code> kiểm tra cặp thẻ trùng bằng hai vòng lặp lồng <code>for i in 0..n-1: for j in i..n-1</code> (đúng <code>n(n + 1)/2</code> phép toán). Lúc dev trên máy với <code>n = 100</code> mục, <code>5,050</code> phép toán chạy chưa tới 1 mili-giây nên tưởng rất nhanh. Lên production, kẻ xấu gửi một JSON payload chứa <code>n = 50,000</code> mục — như chương trình Python trên vừa đo thật, số phép toán nhảy vọt <strong><code>247,529.70×</code></strong> lên <strong><code>1,250,025,000</code></strong> vòng lặp, làm treo cứng luồng đơn (event loop) của Node.js với mọi người dùng khác! <strong>Cách phòng:</strong> Đổi vòng lặp lồng sang dùng <code>Set</code> / hash map (<code>O(n)</code>) VÀ chặn kích thước payload đầu vào ngay ở tầng API gateway.
    (2) <em>Bão thử lại cấp số nhân không đặt trần (uncapped geometric retry):</em> Thử lại webhook lỗi với thời gian chờ <code>2<sup>k</sup></code> giây mà quên giới hạn số lần thử hoặc trần thời gian sẽ tạo hàng đợi phình to hoặc worker treo kéo dài nhiều ngày.</li>
  <li><strong>Bản đồ liên kết chéo trên cuongthai.com:</strong> Bước tiếp theo, luyện tổng hợp cả Chương 2 ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-7-lab">Bài 2.7 (Bài tập chương 2 &amp; Mốc dự án 2)</a>, rồi mang công cụ Σ hôm nay sang <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-4-do-phuc-tap">Bài 3.4 (Độ phức tạp thuật toán)</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-2-quy-nap">Bài 5.2 (Quy nạp toán học)</a> và <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-4-he-thuc-truy-hoi">Bài 6.4 (Hệ thức truy hồi)</a>. Muốn đào sâu lập trình và ứng dụng, xem <a href="/courses/python/learn?lessonSlug=py-1-4-vong-lap">Python · Bài 1.4 Vòng lặp &amp; Comprehension</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-0-1-big-o">DSA Interview · Bài 0.1 Big-O dùng được</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-2-prefix-sum">DSA Interview · Bài 1.2 Tổng tiền tố</a>, <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-1-1-ky-hieu">Math for ML · Bài 1.1 Đọc ký hiệu</a>, cùng hai môn Academy học sau là <a href="/academy/courses/data-structures-and-algorithms">CSD201</a> và <a href="/academy/courses/statistics-and-probability">MAS291</a> (nơi tổng cấp số nhân vô hạn dùng trực tiếp trong phân phối hình học!).</li>
</ul>

<div class="callout warn"><strong>★ Nâng cao / ngoài giáo trình MAD101 (KHÔNG thi):</strong> Hai chuỗi nổi tiếng nằm ngay ngoài Rosen 2.4 và gặp rất nhiều khi phân tích thuật toán nâng cao: (1) <strong>Chuỗi điều hoà (Harmonic Series) <code>H<sub>n</sub> = Σ<sub>k=1</sub><sup>n</sup> 1/k = 1 + 1/2 + 1/3 + … + 1/n</code>:</strong> Dù từng số hạng <code>1/k → 0</code>, tổng vô hạn của chuỗi điều hoà vẫn <strong>PHÂN KỲ</strong>! (Nhóm lại sẽ thấy <code>1/3 + 1/4 ≥ 1/2</code>, <code>1/5 + … + 1/8 ≥ 1/2</code>, cộng vô hạn lần <code>1/2</code>!) Chính xác hơn, <code>H<sub>n</sub> ≈ ln(n) + γ</code> (với <code>γ ≈ 0.5772</code> là hằng số Euler–Mascheroni), lý giải vì sao số phép so sánh trung bình của QuickSort và bài toán sưu tập phiếu thưởng đều tăng theo <code>Θ(n log n)</code>! (2) <strong>Công thức Faulhaber:</strong> Mở rộng cho bậc bất kỳ <code>p</code>, tổng <code>Σ<sub>k=1</sub><sup>n</sup> k<sup>p</sup></code> LUÔN là một đa thức theo <code>n</code> bậc <code>p + 1</code> với số hạng đầu <code>n<sup>p+1</sup> / (p + 1)</code> — giúp bạn nhìn phát biết ngay ở Chương 3 rằng <code>Σ<sub>k=1</sub><sup>n</sup> k<sup>p</sup></code> luôn là <code>Θ(n<sup>p+1</sup>)</code>!</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Trong code có vòng lặp <code>for (let i = 0; i &lt; n; i++) for (let j = i; j &lt; n; j++)</code>. Việc vòng trong bắt đầu từ <code>i</code> thay vì <code>0</code> có làm giảm độ phức tạp Big-O không?"</strong><br>
  <em>Trả lời ngắn:</em> Không! Số lượt lặp chính xác giảm gần một nửa — từ <code>n²</code> xuống <code>Σ<sub>i=0</sub><sup>n−1</sup> (n − i) = n(n + 1) / 2</code> — nhanh hơn thực tế khoảng 2 lần, nhưng vì Big-O bỏ qua hệ số hằng, CẢ HAI vẫn đều là <strong><code>Θ(n²)</code></strong>!</li>
  <li><strong>"Tại sao thêm phần tử vào mảng động (<code>ArrayList</code> của Java / <code>Array</code> của JS) có độ phức tạp trung bình là <code>O(1)</code> dù mỗi lần nới mảng phải chép lại toàn bộ?"</strong><br>
  <em>Trả lời ngắn:</em> Vì dung lượng tăng <strong>gấp đôi</strong> theo cấp số nhân (<code>1, 2, 4, …, 2<sup>m</sup></code>). Theo công thức tổng cấp số nhân, tổng số phần tử phải chép qua <code>N = 2<sup>m</sup></code> lần thêm là <code>Σ<sub>k=0</sub><sup>m</sup> 2<sup>k</sup> = 2<sup>m+1</sup> − 1 &lt; 2N</code>, chia đều ra dưới <code>2</code> phép chép cho mỗi lần thêm ⇒ amortized <code>O(1)</code>. Nếu tăng cộng thêm hằng số thì tổng lần chép thành cấp số cộng <code>Θ(N²)</code>!</li>
  <li><strong>"Làm sao tính tổng của bất kỳ đoạn con <code>nums[L..R]</code> nào trong <code>O(1)</code> khi mảng không đổi?"</strong><br>
  <em>Trả lời ngắn:</em> Tính trước một mảng tổng tiền tố <code>P[k] = Σ<sub>i=0</sub><sup>k−1</sup> nums[i]</code> trong <code>O(n)</code> một lần duy nhất. Nhờ đẳng thức tách tổng, mọi truy vấn đoạn chỉ cần trả về <code>P[R + 1] − P[L]</code> trong <code>O(1)</code>!</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Tính tay trên giấy trước (4 phút):</strong> Cho cấp số cộng đánh số từ 0 có <code>a<sub>0</sub> = 5</code> và <code>d = 4</code>. Tính <code>a<sub>10</sub></code> và tổng <code>Σ<sub>k=0</sub><sup>10</sup> (5 + 4k)</code> (nhớ đếm đúng số số hạng từ <code>0</code> tới <code>10</code>!).</li>
    <li><strong>Tính tay trên giấy trước (4 phút):</strong> Đổi chỉ số cho tổng <code>Σ<sub>j=5</sub><sup>14</sup> (j − 4)²</code> về dạng bắt đầu từ <code>k = 1</code>, rồi tính bằng công thức <code>Σk²</code>.</li>
    <li><strong>Tính tay trên giấy trước (4 phút):</strong> Tính tổng cấp số nhân hữu hạn <code>Σ<sub>k=0</sub><sup>6</sup> 2 · 3<sup>k</sup></code> VÀ tổng cấp số nhân vô hạn <code>Σ<sub>k=0</sub><sup>∞</sup> 6 · (1/4)<sup>k</sup></code>.</li>
    <li><strong>Tính tay + viết Python kiểm cả 4 bước (5 phút):</strong> Tính tổng lồng tam giác <code>Σ<sub>i=1</sub><sup>5</sup> Σ<sub>j=i</sub><sup>5</sup> (2i + 1)</code> trên giấy, sau đó viết một script Python 10 dòng dùng <code>sum()</code> và <code>Fraction</code> để kiểm lại toàn bộ bốn đáp số!</li>
  </ol>
  <p><strong>Đạt khi:</strong> Đáp số tính tay và output Python của bạn khớp từng con số: Bước 1 ra <strong><code>a<sub>10</sub> = 45</code></strong> và <strong><code>tổng = 275</code></strong> (11 số hạng!); Bước 2 đổi thành <code>Σ<sub>k=1</sub><sup>10</sup> k² =</code> <strong><code>385</code></strong>; Bước 3 ra tổng hữu hạn = <strong><code>2186</code></strong> và tổng vô hạn = <strong><code>8</code></strong>; Bước 4 ra <strong><code>85</code></strong> (tổng từng dòng <code>15 + 20 + 21 + 18 + 11 = 85</code>).</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Sequence (dãy số, {a<sub>n</sub>})</span><span class="v">Hàm từ một tập số nguyên liên tiếp (thường {0, 1, 2, …} hoặc {1, 2, 3, …}) vào một tập khác; thứ tự và số lần lặp đều có ý nghĩa.</span></div>
  <div class="kv"><span class="k">Arithmetic Progression (cấp số cộng — AP)</span><span class="v">Dãy có công sai không đổi d = a<sub>k+1</sub> − a<sub>k</sub>: a<sub>n</sub> = a + nd (từ 0) hoặc a<sub>1</sub> + (n − 1)d (từ 1).</span></div>
  <div class="kv"><span class="k">Geometric Progression (cấp số nhân — GP)</span><span class="v">Dãy có công bội không đổi r = a<sub>k+1</sub> / a<sub>k</sub>: a<sub>n</sub> = a · r<sup>n</sup> (từ 0) hoặc a<sub>1</sub> · r<sup>n−1</sup> (từ 1).</span></div>
  <div class="kv"><span class="k">Summation (tổng, Σ<sub>j=m</sub><sup>n</sup> a<sub>j</sub>)</span><span class="v">Đọc "xích-ma"; cộng a<sub>m</sub> + a<sub>m+1</sub> + … + a<sub>n</sub> (đúng n − m + 1 số hạng khi m ≤ n).</span></div>
  <div class="kv"><span class="k">Index Shifting (đổi chỉ số)</span><span class="v">Đặt k = j − s giúp dịch cả hai cận giảm đi s và thay j bằng k + s mà không đổi giá trị tổng.</span></div>
  <div class="kv"><span class="k">Closed Form (công thức đóng)</span><span class="v">Biểu thức đại số O(1) (như n(n + 1)/2) thay cho Σ mà không còn dấu "…" hay vòng lặp.</span></div>
  <div class="kv"><span class="k">Double Summation (tổng lồng nhau, Σ Σ)</span><span class="v">Hai tổng lồng nhau tính từ trong ra ngoài; chỉ tách thành (Σ g(i))·(Σ h(j)) khi cận độc lập và biểu thức dạng tích.</span></div>
  <div class="kv"><span class="k">Infinite Geometric Series (chuỗi hình học vô hạn)</span><span class="v">Σ<sub>k=0</sub><sup>∞</sup> a · r<sup>k</sup> = a / (1 − r), CHỈ đúng khi |r| &lt; 1; nếu |r| ≥ 1 thì phân kỳ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Dãy là hàm đánh chỉ số nguyên:</strong> Luôn kiểm chỉ số bắt đầu <code>0</code> hay <code>1</code>, thử hiệu liên tiếp (cấp số cộng) và thương liên tiếp (cấp số nhân), và nhớ các dãy phân số như <code>1, 1/3, 1/5, …</code> KHÔNG phải AP cũng KHÔNG phải GP.</li>
  <li><strong>Đếm đúng số số hạng:</strong> <code>Σ<sub>k=m</sub><sup>n</sup></code> có <strong><code>n − m + 1</code></strong> số hạng (tính cả hai đầu!). Tách tổng từ <code>m</code> phải lấy <code>S(n) − S(m − 1)</code>, KHÔNG phải <code>S(n) − S(m)</code>!</li>
  <li><strong>Nắm chắc Rosen Bảng 2 (và hiểu vì sao đúng):</strong> <code>Σk = n(n + 1)/2</code>, <code>Σk² = n(n + 1)(2n + 1)/6</code>, <code>Σk³ = [n(n + 1)/2]²</code>, cấp số nhân hữu hạn <code>Σ<sub>k=0</sub><sup>n</sup> ar<sup>k</sup> = (ar<sup>n+1</sup> − a)/(r − 1)</code> (<code>r ≠ 1</code>), và <code>Σ<sub>k=0</sub><sup>n</sup> 2<sup>k</sup> = 2<sup>n+1</sup> − 1</code>.</li>
  <li><strong>Tổng cấp số nhân vô hạn CHỈ hội tụ khi <code>|r| &lt; 1</code>:</strong> Luôn nhớ dạng <code>(số hạng đầu) / (1 − r)</code> để không bao giờ sập bẫy khi cận dưới bắt đầu từ <code>k = 1</code> thay vì <code>k = 0</code>!</li>
  <li><strong>Tổng lồng nhau chính là vòng lặp lồng:</strong> Cận phụ thuộc (như <code>j = i..n</code>) phải tính từ trong ra ngoài; chỉ tách thành tích hai tổng đơn khi cận độc lập và biểu thức có dạng tích <code>g(i) · h(j)</code>.</li>
  <li><strong>Số tam giác &amp; đếm vòng lặp giúp ăn chắc điểm thi:</strong> Thuộc vài mốc <code>T(k) = k(k + 1)/2</code> để xử gọn câu dãy chia khối ở FE, và dịch mọi vòng lặp <code>for</code> sang Σ để chuẩn bị thẳng cho Big-O ở Chương 3!</li>
</ul>

<a class="link-card" href="https://docs.python.org/3/library/functions.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Python 3 — Hàm tích hợp (sum, range)</span><span class="lc-sub">Tra cứu sum() và range(m, n + 1) — cách dịch trực tiếp ký hiệu Σ sang Python chuẩn.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/itertools.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Python 3 — Thư viện itertools (accumulate, count, islice)</span><span class="lc-sub">Tạo mảng tổng tiền tố (accumulate) và duyệt dãy vô hạn bằng thư viện chuẩn Python.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science (Tổng &amp; Tiệm cận)</span><span class="lc-sub">Giáo trình MIT miễn phí về công thức đóng cho tổng, phương pháp nhiễu loạn, số điều hoà và phân tích vòng lặp.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAD101 — Luyện đề PT1 &amp; FE thật</span><span class="lc-sub">Luyện trắc nghiệm tiếng Anh có tính giờ với dạng nhận diện cấp số cộng, dãy chia khối, tổng lồng nhau và đếm vòng lặp.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-7-lab">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo: 2.7 — Bài tập chương 2 &amp; Mốc dự án 2</span><span class="lc-sub">Tổng hợp tập hợp, hàm số và dãy/tổng qua bài tập ngang đề thi và hoàn thiện Mô-đun 2 của dự án discrete-toolkit.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.7 — 🧪 Exercises 2: Sets, Functions & Sequences + 🛠 Project Milestone 2|||2.7 — 🧪 Bài tập chương 2: Tập hợp, Hàm & Dãy + 🛠 Mốc dự án 2",
      slug: "mad101-d2-7-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Bài tập tổng hợp Chương 2 (7 bài kiểu Assignment A1 & PT1/FE có gợi ý 3 bậc, rubric thang 10, lời giải từng bước + Python kiểm) và Mốc dự án 2 cho thư viện discrete-toolkit.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAD101 · Chapter 2 · Lab 2.7 · Rosen 2.1–2.4 · FLM 2.1–2.4 (Sessions 9–14)</span>
<h2>Chapter 2 Lab &amp; Project Milestone 2: From Sets, Functions and Sums to Your Own Toolkit</h2>
<p class="lead">Reading definitions feels easy until an Assignment A1 sheet or Progress Test 1 mixes bit strings, inclusion–exclusion, piecewise bijections, floor/ceiling packaging, and double summations in the same 30-minute sitting. This lab pulls together all four Chapter 2 lessons — <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-3-tap-hop-di-sau">2.3 Sets</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-4-phep-toan-tap-hop">2.4 Set Operations</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-5-ham">2.5 Functions</a>, and <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-6-day-va-tong">2.6 Sequences &amp; Summations</a> (<strong>Rosen 2.1–2.4 · FLM 2.1–2.4 · CLO2</strong>) — through seven exam-grade exercises with three-tier hints, a 10-point FLM rubric, full hand + Python solutions, and <strong>Project Milestone 2</strong> for your <code>discrete-toolkit</code> repository.</p>

<p><strong>How to use this lab effectively:</strong> Solve Exercises 1–7 on paper <em>first</em> — no peeking at the reference solutions — then run the starter Python script to check your calculations. If you get stuck, read one hint tier at a time. Finally, complete Milestone 2 on the capstone topic you registered in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d0-5-bat-dau-tai-day">Lesson 0.5</a>, take the <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-8-quiz">Chapter 2 Quiz (Lesson 2.8)</a>, and remember the real FPTU exam schedule: jump directly to <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">Lesson 6.2 (Basic Counting Principles)</a> before Progress Test 1!</p>

<h3>1. Chapter 2 map &amp; choosing the right tool (before picking up a pen)</h3>
<p>Every Chapter 2 problem on FPTU assignments and exams belongs to one of four tightly linked building blocks — and harder problems combine two or three of them in a single scenario:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">2.3 · Sets, Power Sets, Cartesian Products &amp; Bit Strings (Rosen 2.1–2.2)</div><div class="lz-nsub">Deduplicate elements first (<code>{1, 1, 2} = {1, 2}</code>), separate element membership <code>∈</code> from subset <code>⊆</code>, count subsets via <code>|P(A)| = 2<sup>n</sup></code>, pairs via <code>|A × B| = |A| · |B|</code>, and encode subsets of an ordered universe <code>U</code> as bit strings.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">2.4 · Set Operations, Identities &amp; Inclusion–Exclusion (Rosen 2.2)</div><div class="lz-nsub">Combine subsets by bitwise OR / AND / NOT / XOR, prove identities via membership tables, Table 1 laws, or double inclusion, and count overlapping finite sets with <code>+ singles − pairs + triple</code> (using <code>lcm</code> for divisibility!).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">2.5 · Functions, Bijections, Inverses, Composition, Floor &amp; Ceiling (Rosen 2.3)</div><div class="lz-nsub">Always check the domain (<code>ℤ</code> vs <code>ℝ</code> vs <code>ℕ = {0, 1, 2, …}</code>), evaluate <code>(f ∘ g)(x) = f(g(x))</code> right-to-left, invert bijections only, and use <code>⌈N / k⌉</code> for required containers vs <code>⌊T / F⌋</code> for complete frames.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">2.6 · Sequences, Progressions &amp; Summations (Rosen 2.4)</div><div class="lz-nsub">Check constant differences (AP) vs constant ratios (GP), count terms carefully (<code>n − m + 1</code>), shift indices, verify <code>|r| &lt; 1</code> before infinite geometric sums, and collapse inner loops first in double summations.</div></div></div>
</div>

<div class="formula"><span class="lbl">Chapter 2 Quick-Reference Sheet (Rosen 2.1–2.4)</span><strong>Sets &amp; Products:</strong> &nbsp; |P(A)| = 2<sup>|A|</sup> &nbsp;·&nbsp; |A × B| = |A| · |B| &nbsp;·&nbsp; A − B = A ∩ Bᶜ<br><strong>Inclusion–Exclusion:</strong> &nbsp; |A ∪ B| = |A| + |B| − |A ∩ B| &nbsp;·&nbsp; |A ∪ B ∪ C| = |A| + |B| + |C| − |A ∩ B| − |A ∩ C| − |B ∩ C| + |A ∩ B ∩ C|<br><strong>Functions &amp; Packaging:</strong> &nbsp; (f ∘ g)(x) = f(g(x)) &nbsp;·&nbsp; containers = ⌈N / k⌉ &nbsp;·&nbsp; complete units = ⌊(R · T) / F⌋<br><strong>Closed-Form Sums:</strong> &nbsp; Σ<sub>k=1..n</sub> k = n(n + 1) / 2 &nbsp;·&nbsp; Σ<sub>k=1..n</sub> k<sup>2</sup> = n(n + 1)(2n + 1) / 6 &nbsp;·&nbsp; Σ<sub>k=0..n</sub> a·r<sup>k</sup> = a(r<sup>n+1</sup> − 1) / (r − 1) (r ≠ 1)<br><strong>Infinite Series (|r| &lt; 1):</strong> &nbsp; Σ<sub>k=0..∞</sub> a·r<sup>k</sup> = a / (1 − r) &nbsp;·&nbsp; Σ<sub>k=m..∞</sub> a·r<sup>k</sup> = (a · r<sup>m</sup>) / (1 − r) &nbsp;·&nbsp; Σ<sub>k=1..∞</sub> k·r<sup>k−1</sup> = 1 / (1 − r)<sup>2</sup></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — The four fastest ways to drop points on Chapter 2 assignments and PT1/FE.</strong> (1) <em>Skipping deduplication &amp; mixing <code>∈</code> with <code>⊆</code>:</em> in <code>A = {∅, {1, 2}, 2}</code>, the set <code>{1, 2}</code> is an <strong>element</strong> (<code>{1, 2} ∈ A</code>), NOT a subset (<code>1 ∉ A</code>). (2) <em>Multiplying divisors instead of taking <code>lcm</code>:</em> numbers divisible by both <code>6</code> and <code>10</code> are multiples of <code>lcm(6, 10) = 30</code>, NOT <code>60</code>! (3) <em>Ignoring the domain/codomain:</em> <code>ℕ = {0, 1, 2, …}</code> in Rosen includes <code>0</code>, and <code>1 / (x<sup>2</sup> − 5)</code> IS a valid function on <code>ℤ → ℝ</code> because <code>√5 ∉ ℤ</code>. (4) <em>Off-by-one counts &amp; wrong lower limit:</em> <code>Σ<sub>k=5..30</sub></code> has <code>30 − 5 + 1 = 26</code> terms (not 25), and <code>Σ<sub>k=1..∞</sub> a·r<sup>k</sup></code> starts at <code>a·r</code>, NOT <code>a</code>!</p></div>

<h3>2. Seven Chapter 2 exercises (Assignment A1 &amp; PT1/FE style)</h3>
<p>In the official MAD101 syllabus (FLM sylID 13144), <strong>Assignment 1</strong> covers FLM Chapters 1, 2, and 5 (at least 5 exercises per chapter), where your take-home write-up counts for <strong>at most 50%</strong> and your in-class explanation / verification counts for <strong>at least 50%</strong>. Treat the seven exercises below exactly like a real Assignment A1 submission: write every algebraic step cleanly so you can defend it at the whiteboard without notes.</p>

<ol>
  <li><strong>[Exercise 1 · Basic · Rosen 2.1 · FLM 2.1 — Sets, Power Sets &amp; Cartesian Products]</strong><br>
  Let <code>A = {∅, {∅}, {1, 1, 2}, 2}</code>, <code>C = {a, b}</code>, and <code>D = {1, 2, 3}</code>.
  <ul>
    <li><strong>(a)</strong> Find <code>|A|</code>, <code>|P(A)|</code>, the number of proper subsets of <code>A</code>, and the number of non-empty proper subsets of <code>A</code>.</li>
    <li><strong>(b)</strong> Determine whether each of the six statements is True or False (explain each in one sentence): (i) <code>∅ ∈ A</code>, (ii) <code>∅ ⊆ A</code>, (iii) <code>{∅} ∈ A</code>, (iv) <code>{∅} ⊆ A</code>, (v) <code>{1, 2} ⊆ A</code>, (vi) <code>{{1, 2}, 2} ⊆ A</code>.</li>
    <li><strong>(c)</strong> Compute and compare <code>|P(C) × P(D)|</code> and <code>|P(C × D)|</code>.</li>
    <li><strong>(d)</strong> Suppose two finite sets <code>M</code> and <code>N</code> satisfy <code>|N| = |M| + 1</code> and <code>|M × N| = 132</code>. Find <code>|M|</code>, <code>|N|</code>, and <code>|P(M)|</code>.</li>
  </ul>
  </li>

  <li><strong>[Exercise 2 · Basic–Medium · Rosen 2.2 · FLM 2.2 — Bit Strings, Set Operations &amp; Identities]</strong><br>
  Let the ordered universal set be <code>U = {0, 1, 2, 3, 4, 5, 6, 7, 8, 9}</code> (notice: indexed starting at <code>0</code>!). Subsets <code>P</code> and <code>Q</code> are represented by the 10-bit strings <code>P = 1011010010</code> and <code>Q = 0110110100</code>.
  <ul>
    <li><strong>(a)</strong> Compute both the 10-bit string AND the explicit roster set for <code>P ∪ Q</code>, <code>P ∩ Q</code>, <code>P − Q</code>, <code>P ⊕ Q</code>, and <code>Pᶜ</code>.</li>
    <li><strong>(b)</strong> Construct one subset <code>R ⊆ U</code> with <code>|R| = 3</code> such that <code>R</code> and <code>P</code> are <strong>disjoint</strong>, yet <code>R</code> is <strong>NOT</strong> the complement of <code>P</code>.</li>
    <li><strong>(c)</strong> Prove the identity <code>(A − B) ∪ (A ∩ B) = A</code> step by step using Rosen 2.2 Table 1 laws (state the law name on every line).</li>
    <li><strong>(d)</strong> Disprove the claim <code>(A ∪ B) − C = A ∪ (B − C)</code> using a membership table AND give a concrete counterexample with small sets <code>A, B, C</code>.</li>
  </ul>
  </li>

  <li><strong>[Exercise 3 · Medium · Rosen 2.2 · FLM 2.2 — Inclusion–Exclusion &amp; 3-Set Venn Regions]</strong><br>
  <ul>
    <li><strong>(a)</strong> How many positive integers in <code>{1, 2, …, 420}</code> are divisible by <code>6</code>, <code>10</code>, or <code>15</code>? Show every term in the 3-set inclusion–exclusion formula.</li>
    <li><strong>(b)</strong> In a hypothetical survey of <code>150</code> FPTU Software Engineering students, <code>82</code> practice Node.js (<code>N</code>), <code>68</code> practice Spring Boot (<code>S</code>), and <code>54</code> practice PostgreSQL (<code>P</code>). Moreover, <code>26</code> practice both Node.js and Spring Boot, <code>22</code> practice both Node.js and PostgreSQL, <code>18</code> practice both Spring Boot and PostgreSQL, and <code>9</code> practice all three. Find: (i) how many practice at least one of the three, (ii) how many practice none of the three, (iii) how many practice <em>only</em> Node.js, and (iv) how many practice <em>exactly two</em> of the three technologies. Check that all 8 disjoint Venn regions sum to <code>150</code>.</li>
  </ul>
  </li>

  <li><strong>[Exercise 4 · Medium–Hard · Rosen 2.3 · FLM 2.3 — Functions, Bijections, Inverses &amp; Floor/Ceiling]</strong><br>
  <ul>
    <li><strong>(a)</strong> Which ONE of the following four rules defines a valid function (recall FLM excludes partial functions)? Explain why the other three fail:<br>
    (i) <code>f : ℝ → ℝ, f(x) = √(x − 1)</code> &nbsp;·&nbsp; (ii) <code>f : ℤ → ℝ, f(x) = 1 / (x<sup>2</sup> − 5)</code> &nbsp;·&nbsp; (iii) <code>f : ℝ → ℝ, f(x) = 1 / (x<sup>2</sup> − 5)</code> &nbsp;·&nbsp; (iv) <code>f : ℝ → ℝ, f(x) = ±√(x<sup>2</sup> + 1)</code>.</li>
    <li><strong>(b)</strong> Let <code>ℕ = {0, 1, 2, …}</code> (Rosen convention). Consider <code>h : ℤ → ℕ</code> defined by <code>h(n) = −2n</code> if <code>n ≤ 0</code>, and <code>h(n) = 2n − 1</code> if <code>n &gt; 0</code>. Determine whether <code>h</code> is one-to-one, onto, and/or bijective. How does the conclusion change if the second branch becomes <code>2n + 1</code>?</li>
    <li><strong>(c)</strong> Let <code>ℝ<sub>+</sub> = {x ∈ ℝ | x &gt; 0}</code> and <code>g : ℝ<sub>+</sub> → ℝ<sub>+</sub></code> with <code>g(x) = x<sup>2</sup> + 6x</code>. Find the explicit formula for <code>g<sup>−1</sup>(y)</code> and evaluate <code>g<sup>−1</sup>(16)</code>.</li>
    <li><strong>(d)</strong> Given <code>f(x) = ⌊x / 2⌋</code> and <code>g(x) = ⌈x / 3⌉</code>, compute <code>(f ∘ g)(2025)</code>, <code>(g ∘ f)(2025)</code>, and <code>⌈⌊−3.4⌋ / 3⌉</code>. Then solve two packaging questions: (1) how many <code>64</code>-byte packets are required to transmit a <code>1500</code>-byte file? (2) how many <em>complete</em> <code>8,000</code>-bit frames can be transmitted in <code>15</code> seconds over a <code>410,000</code>-bit/second link?</li>
  </ul>
  </li>

  <li><strong>[Exercise 5 · Medium–Hard · Rosen 2.4 · FLM 2.4 — Sequences, Closed Forms, Infinite &amp; Double Sums]</strong><br>
  <ul>
    <li><strong>(a)</strong> Identify the progression <code>7, 11, 15, 19, …</code> (indexed from <code>n = 1</code>), find <code>a<sub>20</sub></code>, and compute <code>Σ<sub>k=5..30</sub> (4k − 3)</code> using closed-form formulas (no adding 26 numbers by hand!).</li>
    <li><strong>(b)</strong> Compute the finite geometric sum <code>Σ<sub>k=2..9</sub> 3 · 2<sup>k</sup></code>, and then compute two infinite sums after checking convergence (<code>|r| &lt; 1</code>): <code>Σ<sub>k=1..∞</sub> 5 · (1 / 4)<sup>k</sup></code> and <code>Σ<sub>k=1..∞</sub> k · (1 / 3)<sup>k−1</sup></code> (give both exact fraction and 4-decimal rounding).</li>
    <li><strong>(c)</strong> Compute two double summations: the triangular sum <code>Σ<sub>i=1..8</sub> Σ<sub>j=i..8</sub> (2i − 1)</code>, and the set-indexed sum <code>Σ<sub>i∈S</sub> Σ<sub>j∈T</sub> (i + 1) · j</code> where <code>S = {1, 2, 4, 5}</code> and <code>T = {3, 6, 9}</code>.</li>
  </ul>
  </li>

  <li><strong>[Exercise 6 · Synthesis · Full English Exam/Assignment Prompt · Rosen 2.1 + 2.2 + 2.3 + 2.4]</strong><br>
  <em>Read the entire specification in English, just like a real MAD101 Assignment / Final Exam scenario (hypothetical backend scenario for <code>cuongthai.com</code>):</em><br>
  An API gateway manages an ordered universal set of eight permissions <code>U = {p0, p1, p2, p3, p4, p5, p6, p7}</code>. Two service roles, <code>R<sub>1</sub></code> and <code>R<sub>2</sub></code>, are stored as 8-bit strings: <code>R<sub>1</sub> = 11010100</code> and <code>R<sub>2</sub> = 10110010</code>.
  <ul>
    <li><strong>(1)</strong> Using bitwise operations, determine the bit string and explicit elements of <code>R<sub>1</sub> ∩ R<sub>2</sub></code> and <code>R<sub>1</sub> ⊕ R<sub>2</sub></code>, and compute the cardinality of the power set <code>|P(R<sub>1</sub> ∩ R<sub>2</sub>)|</code>.</li>
    <li><strong>(2)</strong> Requests are sharded across seven cache buckets indexed by <code>ℤ<sub>7</sub> = {0, 1, 2, 3, 4, 5, 6}</code> using the mapping <code>h : ℤ<sub>7</sub> → ℤ<sub>7</sub></code> defined by <code>h(k) = (3k + 2) mod 7</code>. Determine whether <code>h</code> is a bijection, and if so, find <code>h<sup>−1</sup>(4)</code>.</li>
    <li><strong>(3)</strong> An audit worker processes at most <code>25</code> log entries per batch. What is the minimum number of batches required to process <code>312</code> log entries?</li>
    <li><strong>(4)</strong> A conflict-checker inspects every unordered pair of distinct firewall rules using the nested pseudocode loop <code>for i := 1 to n</code>, <code>for j := i + 1 to n</code>, <code>check(i, j)</code>. Express the exact total number of calls to <code>check(i, j)</code> as a summation, derive its closed form in terms of <code>n</code>, and evaluate it for <code>n = 40</code>.</li>
  </ul>
  </li>

  <li><strong>[Exercise 7 · Advanced Synthesis · FE / ABET a2 Level · Rosen 2.1 + 2.3 + 2.4]</strong><br>
  <ul>
    <li><strong>(a)</strong> Consider the integer sequence <code>a<sub>1</sub>, a<sub>2</sub>, a<sub>3</sub>, …</code> built in blocks where block <code>k</code> (<code>k = 1, 2, 3, …</code>) has length <code>k</code> and every term in block <code>k</code> equals <code>k mod 3</code> — so the sequence begins <code>1, 2, 2, 0, 0, 0, 1, 1, 1, 1, …</code>. Using triangular numbers <code>T(m) = Σ<sub>i=1..m</sub> i = m(m + 1) / 2</code>, find the exact values of <code>a<sub>100</sub></code> and <code>a<sub>250</sub></code>.</li>
    <li><strong>(b)</strong> Let <code>X = {∅, {∅}, {1, 2}, {2, 1}, 3}</code> and <code>Y = {a, {b, b}, c, a}</code>. First determine <code>|X|</code> and <code>|Y|</code> carefully. Then compute: (i) the total number of functions from <code>Y</code> to <code>X</code>, (ii) the number of one-to-one functions from <code>Y</code> to <code>X</code>, and (iii) the number of one-to-one functions from <code>X</code> to <code>Y</code> (explain why!).</li>
  </ul>
  </li>
</ol>

<p><strong>Starter Python verification template (save as <code>01-khoi-dau-lab2.py</code> and run on your machine):</strong> Use this clean standard-library skeleton to verify your own hand answers after writing them on paper. Run it in your terminal with <code>python3 01-khoi-dau-lab2.py</code> (macOS/Linux) or <code>py 01-khoi-dau-lab2.py</code> (Windows):</p>

<pre><code class="language-python">import math


def bit_encode(universe, subset):
    bits = []
    for item in universe:
        bits.append("1" if item in subset else "0")
    return "".join(bits)


def bit_decode(universe, bitstring):
    return [item for item, b in zip(universe, bitstring) if b == "1"]


def inclusion_exclusion_3(a, b, c, ab, ac, bc, abc):
    return a + b + c - ab - ac - bc + abc


def classify_function(domain, codomain, mapping):
    outputs = [mapping[x] for x in domain]
    is_one_to_one = len(set(outputs)) == len(domain)
    is_onto = set(outputs) == set(codomain)
    return is_one_to_one, is_onto, (is_one_to_one and is_onto)


# Quick self-test on a tiny sanity example before checking your exercises
U_demo = [0, 1, 2, 3]
bits_demo = bit_encode(U_demo, {0, 2, 3})
assert bits_demo == "1011"
assert bit_decode(U_demo, bits_demo) == [0, 2, 3]
assert inclusion_exclusion_3(10, 12, 8, 4, 3, 2, 1) == 22

demo_map = {0: 1, 1: 2, 2: 0}
inj, surj, bij = classify_function({0, 1, 2}, {0, 1, 2}, demo_map)
assert (inj, surj, bij) == (True, True, True)

print("Starter check passed!")
print(f"Demo bit_encode({{0, 2, 3}}) = {bits_demo}")
print(f"Demo inclusion_exclusion_3   = {inclusion_exclusion_3(10, 12, 8, 4, 3, 2, 1)}")
print(f"Demo classify_function       = one-to-one:{inj}, onto:{surj}, bijection:{bij}")
print(f"Demo ceil(100 / 8)           = {math.ceil(100 / 8)}")</code></pre>
<div class="out">Starter check passed!
Demo bit_encode({0, 2, 3}) = 1011
Demo inclusion_exclusion_3   = 22
Demo classify_function       = one-to-one:True, onto:True, bijection:True
Demo ceil(100 / 8)           = 13</div>

<h3>3. Three-tier hints (read one tier at a time when stuck)</h3>
<p>Do not jump straight to the solutions! Read <strong>Tier 1</strong> first to get moving; only read <strong>Tier 2</strong> or <strong>Tier 3</strong> if you are still blocked on a specific exercise.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tier 1 · Direction</span><span class="lz-v"><strong>Ex 1:</strong> Collapse duplicates inside nested braces first, then count top-level commas. <strong>Ex 2:</strong> Align bit indices with <code>0..9</code>; rewrite <code>A − B</code> as <code>A ∩ Bᶜ</code> before applying Table 1. <strong>Ex 3:</strong> Draw 3 circles and label the triple intersection FIRST. <strong>Ex 4:</strong> Test whether any denominator hits 0 in the <em>given</em> domain; complete the square for <code>g(x)</code>. <strong>Ex 5:</strong> Count terms via <code>n − m + 1</code> and collapse the inner sum first. <strong>Ex 6–7:</strong> Break into independent sub-tasks; for block sequences, locate which cumulative triangular sum <code>T(m)</code> brackets the target index.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 2 · Formula &amp; Trap</span><span class="lz-v"><strong>Ex 1(c):</strong> <code>|P(C) × P(D)| = 2<sup>|C|+|D|</sup></code> whereas <code>|P(C × D)| = 2<sup>|C|·|D|</sup></code>. <strong>Ex 3(a):</strong> Check <code>lcm(6, 10)</code>, <code>lcm(6, 15)</code>, <code>lcm(10, 15)</code>, and <code>lcm(6, 10, 15)</code> — surprise: all four equal <code>30</code>! <strong>Ex 4(c):</strong> <code>x<sup>2</sup> + 6x = (x + 3)<sup>2</sup> − 9</code>, pick the positive square root because <code>x &gt; 0</code>. <strong>Ex 5(b):</strong> The first infinite sum starts at <code>k = 1</code>, so its first term is <code>5 · (1/4) = 5/4</code>, NOT <code>5</code>! <strong>Ex 7(b):</strong> Remember <code>{1, 2} = {2, 1}</code> and <code>{b, b} = {b}</code>, so <code>|X| = 4</code> and <code>|Y| = 3</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 3 · Near-Solution Skeleton</span><span class="lz-v"><strong>Ex 2(c):</strong> <code>(A − B) ∪ (A ∩ B) = (A ∩ Bᶜ) ∪ (A ∩ B)</code> (Difference) <code>= A ∩ (Bᶜ ∪ B)</code> (Distributive) <code>= A ∩ U</code> (Complement) <code>= A</code> (Identity). <strong>Ex 2(d):</strong> Test row <code>(A, B, C) = (1, 0, 1)</code> → <code>LHS = 0</code>, <code>RHS = 1</code>! <strong>Ex 5(c):</strong> Inner sum <code>Σ<sub>j=i..8</sub> (2i − 1) = (9 − i)(2i − 1) = −2i<sup>2</sup> + 19i − 9</code>, then apply <code>Σi<sup>2</sup></code> and <code>Σi</code>. <strong>Ex 7(a):</strong> Compute <code>T(13) = 91</code>, <code>T(14) = 105</code> for position <code>100</code>; compute <code>T(21) = 231</code>, <code>T(22) = 253</code> for position <code>250</code>.</span></div>
</div>

<h3>4. Grading rubric (10-point scale, aligned with FLM rules)</h3>
<p>Chapter 2 is assessed in <strong>Assignment 1</strong> (FLM Chapters 1, 2, and 5) and <strong>Progress Test 1</strong>. Remember the MAD101 syllabus rule for Assignments: <strong>take-home work is at most 50% (5.0 pts)</strong> and <strong>in-class explanation / verification is at least 50% (5.0 pts)</strong>. Use this rubric to self-grade your Chapter 2 exercises honestly before submitting:</p>

<table>
  <thead>
    <tr><th>Component</th><th>Criterion</th><th>Max pts</th><th>What earns full marks</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Part A · At-home (≤ 50%)</strong></td><td>Ex 1–3: Sets, bit strings, identities &amp; inclusion–exclusion</td><td>2.0</td><td>All deduplications exact; Table 1 law named on every step; counterexample verified; all 8 Venn regions sum to <code>150</code>.</td></tr>
    <tr><td><strong>Part A · At-home (≤ 50%)</strong></td><td>Ex 4–5: Functions, inverses, floor/ceiling &amp; closed-form sums</td><td>2.0</td><td>Domain checked explicitly; exact algebraic inverse; <code>|r| &lt; 1</code> checked; closed-form steps shown (not raw calculator totals).</td></tr>
    <tr><td><strong>Part A · At-home (≤ 50%)</strong></td><td>Ex 6–7: English synthesis &amp; Python verification script</td><td>1.0</td><td>Correct decoding of English keywords; Python verification runs cleanly with zero errors and matches hand answers.</td></tr>
    <tr><td><strong>Part B · In-class (≥ 50%)</strong></td><td>Live whiteboard walkthrough of 1–2 selected exercises</td><td>3.0</td><td>Re-derives solution without notes, explains WHY a law/formula applies, and catches intentional trap variations.</td></tr>
    <tr><td><strong>Part B · In-class (≥ 50%)</strong></td><td>Live Q&amp;A ("what if we change the domain / bound / set?")</td><td>2.0</td><td>Adapts smoothly when the lecturer alters <code>ℤ → ℝ</code>, changes <code>k = 1</code> to <code>k = 0</code>, or swaps <code>f ∘ g</code> with <code>g ∘ f</code>.</td></tr>
    <tr><td><strong>Total</strong></td><td><strong>Assignment Chapter 2 Lab Score</strong></td><td><strong>10.0</strong></td><td><strong>≥ 8.0 means you are PT1-ready for CLO2!</strong></td></tr>
  </tbody>
</table>

<h3>✅ Reference solutions (read only after attempting)</h3>
<p>Every calculation below has been independently verified by Python 3 standard library scripts — check your paper answers line by line and circle any trap that caught you.</p>

<p><strong>Solution to Exercise 1 (Rosen 2.1):</strong></p>
<ul>
  <li><strong>(a)</strong> Collapse duplicates inside <code>{1, 1, 2} = {1, 2}</code>, so <code>A = {∅, {∅}, {1, 2}, 2}</code> has four distinct elements: <strong><code>|A| = 4</code></strong>. Therefore <strong><code>|P(A)| = 2<sup>4</sup> = 16</code></strong>, proper subsets = <code>16 − 1 =</code> <strong><code>15</code></strong>, non-empty proper subsets = <code>16 − 2 =</code> <strong><code>14</code></strong>.</li>
  <li><strong>(b)</strong> (i) <code>∅ ∈ A</code> is <strong>True</strong> (<code>∅</code> is listed as the first element of <code>A</code>). (ii) <code>∅ ⊆ A</code> is <strong>True</strong> (Theorem 1: empty set is a subset of every set). (iii) <code>{∅} ∈ A</code> is <strong>True</strong> (listed as the second element). (iv) <code>{∅} ⊆ A</code> is <strong>True</strong> (its only member <code>∅</code> belongs to <code>A</code>). (v) <code>{1, 2} ⊆ A</code> is <strong>False</strong> (<code>1 ∉ A</code> — <code>{1, 2}</code> is an <em>element</em> of <code>A</code>, not a subset!). (vi) <code>{{1, 2}, 2} ⊆ A</code> is <strong>True</strong> (both <code>{1, 2} ∈ A</code> and <code>2 ∈ A</code>).</li>
  <li><strong>(c)</strong> With <code>|C| = 2, |D| = 3</code>: <code>|P(C) × P(D)| = 2<sup>2</sup> · 2<sup>3</sup> = 4 · 8 =</code> <strong><code>32</code></strong>, whereas <code>|P(C × D)| = 2<sup>|C|·|D|</sup> = 2<sup>6</sup> =</code> <strong><code>64</code></strong>. Notice <code>|P(C × D)|</code> is twice as large!</li>
  <li><strong>(d)</strong> Let <code>n = |M| ≥ 0</code>. Then <code>n(n + 1) = 132</code>. Since <code>11 × 12 = 132</code>, we get <strong><code>|M| = 11</code></strong>, <strong><code>|N| = 12</code></strong>, and <strong><code>|P(M)| = 2<sup>11</sup> = 2048</code></strong>.</li>
</ul>

<p><strong>Solution to Exercise 2 (Rosen 2.2):</strong></p>
<ul>
  <li><strong>(a)</strong> Align positions <code>0, 1, 2, 3, 4, 5, 6, 7, 8, 9</code> with <code>P = 1011010010</code> (<code>{0, 2, 3, 5, 8}</code>) and <code>Q = 0110110100</code> (<code>{1, 2, 4, 5, 7}</code>):<br>
  <code>P ∪ Q</code> (OR) = <strong><code>1111110110</code></strong> → <strong><code>{0, 1, 2, 3, 4, 5, 7, 8}</code></strong>.<br>
  <code>P ∩ Q</code> (AND) = <strong><code>0010010000</code></strong> → <strong><code>{2, 5}</code></strong>.<br>
  <code>P − Q</code> (AND-NOT) = <strong><code>1001000010</code></strong> → <strong><code>{0, 3, 8}</code></strong>.<br>
  <code>P ⊕ Q</code> (XOR) = <strong><code>1101100110</code></strong> → <strong><code>{0, 1, 3, 4, 7, 8}</code></strong>.<br>
  <code>Pᶜ</code> (NOT) = <strong><code>0100101101</code></strong> → <strong><code>{1, 4, 6, 7, 9}</code></strong>.</li>
  <li><strong>(b)</strong> Any 3-element proper subset of <code>Pᶜ = {1, 4, 6, 7, 9}</code> works — for example <strong><code>R = {1, 6, 9}</code></strong>. Check: <code>R ∩ P = ∅</code> (disjoint) AND <code>R ≠ Pᶜ</code> (missing <code>4</code> and <code>7</code>).</li>
  <li><strong>(c)</strong> Algebraic proof using Rosen 2.2 Table 1:<br>
  <code>(A − B) ∪ (A ∩ B)</code><br>
  <code>= (A ∩ Bᶜ) ∪ (A ∩ B)</code> &nbsp; <em>(Difference identity)</em><br>
  <code>= A ∩ (Bᶜ ∪ B)</code> &nbsp; <em>(Distributive law)</em><br>
  <code>= A ∩ U</code> &nbsp; <em>(Complement law)</em><br>
  <code>= A</code> &nbsp; <em>(Identity law)</em>. <strong>Q.E.D.</strong></li>
  <li><strong>(d)</strong> In the 8-row membership table for <code>(A, B, C)</code>, look at rows <code>(1, 0, 1)</code> and <code>(1, 1, 1)</code>: on row <code>(1, 0, 1)</code>, <code>A ∪ B = 1</code> so <code>LHS = (A ∪ B) − C = 1 − 1 = 0</code>, whereas <code>B − C = 0</code> so <code>RHS = A ∪ (B − C) = 1 ∪ 0 = 1</code>! Because <code>0 ≠ 1</code>, the claim is <strong>False</strong>. Concrete counterexample: <strong><code>A = {1}, B = {2}, C = {1}</code></strong> gives <code>(A ∪ B) − C = {2}</code> while <code>A ∪ (B − C) = {1, 2}</code>.</li>
</ul>

<p><strong>Solution to Exercise 3 (Rosen 2.2):</strong></p>
<ul>
  <li><strong>(a)</strong> Let <code>D<sub>k</sub></code> be multiples of <code>k</code> in <code>{1, …, 420}</code>. Singles: <code>|D<sub>6</sub>| = ⌊420/6⌋ = 70</code>, <code>|D<sub>10</sub>| = ⌊420/10⌋ = 42</code>, <code>|D<sub>15</sub>| = ⌊420/15⌋ = 28</code>. Pairwise &amp; triple overlaps: <code>lcm(6, 10) = lcm(6, 15) = lcm(10, 15) = lcm(6, 10, 15) = 30</code>, and <code>|D<sub>30</sub>| = ⌊420/30⌋ = 14</code>! Plugging into 3-set inclusion–exclusion:<br>
  <code>|D<sub>6</sub> ∪ D<sub>10</sub> ∪ D<sub>15</sub>| = 70 + 42 + 28 − 14 − 14 − 14 + 14 =</code> <strong><code>112</code></strong>.</li>
  <li><strong>(b)</strong> (i) At least one: <code>|N ∪ S ∪ P| = 82 + 68 + 54 − 26 − 22 − 18 + 9 =</code> <strong><code>147</code></strong>. (ii) None: <code>150 − 147 =</code> <strong><code>3</code></strong>. (iii) Compute pairwise-only lenses first: <code>NS-only = 26 − 9 = 17</code>, <code>NP-only = 22 − 9 = 13</code>, <code>SP-only = 18 − 9 = 9</code>. Hence <em>Node.js only</em> = <code>82 − 17 − 13 − 9 =</code> <strong><code>43</code></strong> (also <code>Spring only = 68 − 17 − 9 − 9 = 33</code>, <code>PG only = 54 − 13 − 9 − 9 = 23</code>). (iv) <em>Exactly two</em> = <code>17 + 13 + 9 =</code> <strong><code>39</code></strong>. Sum check of all 8 Venn regions: <code>43 + 33 + 23 + 17 + 13 + 9 + 9 + 3 = 150</code>!</li>
</ul>

<pre><code class="language-python">import itertools
import math

# --- Exercise 1: Sets, Power Sets, Cartesian Products ---
empty = frozenset()
A = {empty, frozenset({empty}), frozenset({1, 2}), 2}
assert len(A) == 4
power_size = 2 ** len(A)
proper_subsets = power_size - 1
nonempty_proper = power_size - 2

checks_ex1 = [
    ("empty in A", empty in A),
    ("empty subset A", empty.issubset(A)),
    ("{empty} in A", frozenset({empty}) in A),
    ("{empty} subset A", {empty}.issubset(A)),
    ("{1, 2} subset A", {1, 2}.issubset(A)),
    ("{{1, 2}, 2} subset A", {frozenset({1, 2}), 2}.issubset(A)),
]

C = {"a", "b"}
D = {1, 2, 3}
card_PC_x_PD = (2 ** len(C)) * (2 ** len(D))
card_P_CxD = 2 ** (len(C) * len(D))

# Solve |M| * (|M| + 1) = 132
m_sol = [n for n in range(1, 50) if n * (n + 1) == 132][0]
n_sol = m_sol + 1
pm_size = 2 ** m_sol

print("=== Exercise 1 ===")
print(f"|A| = {len(A)}, |P(A)| = {power_size}, proper = {proper_subsets}, non-empty proper = {nonempty_proper}")
for label, val in checks_ex1:
    print(f"  {label:22s}: {val}")
print(f"|P(C) x P(D)| = {card_PC_x_PD}, |P(C x D)| = {card_P_CxD}")
print(f"|M| = {m_sol}, |N| = {n_sol}, |P(M)| = {pm_size}")

# --- Exercise 2: Bit Strings, Set Operations &amp; Set Identities ---
U = list(range(10))
p_bits = "1011010010"
q_bits = "0110110100"
p_int = int(p_bits, 2)
q_int = int(q_bits, 2)
mask = (1 &lt;&lt; len(U)) - 1


def fmt(val):
    s = f"{val:010b}"
    elems = [U[i] for i, ch in enumerate(s) if ch == "1"]
    return s, elems


u_bits, u_set = fmt(p_int | q_int)
i_bits, i_set = fmt(p_int &amp; q_int)
d_bits, d_set = fmt(p_int &amp; (~q_int &amp; mask))
x_bits, x_set = fmt(p_int ^ q_int)
c_bits, c_set = fmt(~p_int &amp; mask)

P_set = set(fmt(p_int)[1])
P_comp = set(c_set)
R_set = {1, 6, 9}
assert P_set.isdisjoint(R_set) and R_set != P_comp

# Membership table check
id1_ok = all(((a and not b) or (a and b)) == a for a, b in itertools.product([0, 1], repeat=2))
fail_rows = []
for a, b, c in itertools.product([0, 1], repeat=3):
    lhs = int((a or b) and not c)
    rhs = int(a or (b and not c))
    if lhs != rhs:
        fail_rows.append((a, b, c, lhs, rhs))

print("=== Exercise 2 ===")
print(f"P union Q = {u_bits} -&gt; {u_set}")
print(f"P inter Q = {i_bits} -&gt; {i_set}")
print(f"P - Q     = {d_bits} -&gt; {d_set}")
print(f"P xor Q   = {x_bits} -&gt; {x_set}")
print(f"P^c       = {c_bits} -&gt; {c_set}")
print(f"R = {sorted(R_set)} disjoint from P: {P_set.isdisjoint(R_set)}, R != P^c: {R_set != P_comp}")
print(f"(A - B) union (A inter B) = A (all 4 rows): {id1_ok}")
print(f"(A union B) - C = A union (B - C) fails at (A,B,C,LHS,RHS): {fail_rows}")

# --- Exercise 3: Inclusion-Exclusion (Divisibility + 3-Set Survey) ---
N_lim = 420
d6, d10, d15 = N_lim // 6, N_lim // 10, N_lim // 15
l6_10 = math.lcm(6, 10)
l6_15 = math.lcm(6, 15)
l10_15 = math.lcm(10, 15)
l6_10_15 = math.lcm(6, 10, 15)
ie_div = (
    d6 + d10 + d15
    - (N_lim // l6_10) - (N_lim // l6_15) - (N_lim // l10_15)
    + (N_lim // l6_10_15)
)
brute_div = sum(1 for x in range(1, N_lim + 1) if x % 6 == 0 or x % 10 == 0 or x % 15 == 0)
assert ie_div == brute_div

total_sv = 150
n_node, n_spring, n_pg = 82, 68, 54
n_ns, n_np, n_sp = 26, 22, 18
n_all3 = 9
union3 = n_node + n_spring + n_pg - n_ns - n_np - n_sp + n_all3
none3 = total_sv - union3
ns_only = n_ns - n_all3
np_only = n_np - n_all3
sp_only = n_sp - n_all3
node_only = n_node - ns_only - np_only - n_all3
spring_only = n_spring - ns_only - sp_only - n_all3
pg_only = n_pg - np_only - sp_only - n_all3
exactly_two = ns_only + np_only + sp_only
assert node_only + spring_only + pg_only + ns_only + np_only + sp_only + n_all3 + none3 == total_sv

print("=== Exercise 3 ===")
print(f"3a) |D6|={d6}, |D10|={d10}, |D15|={d15}, all pairwise/triple lcm={l6_10_15} -&gt; count={ie_div} (brute={brute_div})")
print(f"3b) |N union S union P| = {union3}, none = {none3}")
print(f"    Node only = {node_only}, Spring only = {spring_only}, PG only = {pg_only}")
print(f"    Exactly two = {ns_only} + {np_only} + {sp_only} = {exactly_two}, sum of 8 Venn regions = {total_sv}")</code></pre>
<div class="out">=== Exercise 1 ===
|A| = 4, |P(A)| = 16, proper = 15, non-empty proper = 14
  empty in A            : True
  empty subset A        : True
  {empty} in A          : True
  {empty} subset A      : True
  {1, 2} subset A       : False
  {{1, 2}, 2} subset A  : True
|P(C) x P(D)| = 32, |P(C x D)| = 64
|M| = 11, |N| = 12, |P(M)| = 2048
=== Exercise 2 ===
P union Q = 1111110110 -&gt; [0, 1, 2, 3, 4, 5, 7, 8]
P inter Q = 0010010000 -&gt; [2, 5]
P - Q     = 1001000010 -&gt; [0, 3, 8]
P xor Q   = 1101100110 -&gt; [0, 1, 3, 4, 7, 8]
P^c       = 0100101101 -&gt; [1, 4, 6, 7, 9]
R = [1, 6, 9] disjoint from P: True, R != P^c: True
(A - B) union (A inter B) = A (all 4 rows): True
(A union B) - C = A union (B - C) fails at (A,B,C,LHS,RHS): [(1, 0, 1, 0, 1), (1, 1, 1, 0, 1)]
=== Exercise 3 ===
3a) |D6|=70, |D10|=42, |D15|=28, all pairwise/triple lcm=30 -&gt; count=112 (brute=112)
3b) |N union S union P| = 147, none = 3
    Node only = 43, Spring only = 33, PG only = 23
    Exactly two = 17 + 13 + 9 = 39, sum of 8 Venn regions = 150</div>

<p><strong>Solution to Exercise 4 (Rosen 2.3):</strong></p>
<ul>
  <li><strong>(a)</strong> Only <strong>(ii) <code>f : ℤ → ℝ, f(x) = 1 / (x<sup>2</sup> − 5)</code></strong> is a valid function! Because <code>x<sup>2</sup> = 5</code> has NO integer solution (<code>±√5 ∉ ℤ</code>), every integer maps to a unique finite real number. By contrast, (i) is undefined for <code>x &lt; 1</code>, (iii) divides by zero at <code>x = ±√5 ∈ ℝ</code>, and (iv) assigns TWO outputs (<code>+</code> and <code>−</code>) to every <code>x</code>.</li>
  <li><strong>(b)</strong> Branch <code>n ≤ 0</code> outputs <code>0, 2, 4, 6, …</code> (every even natural number exactly once); branch <code>n &gt; 0</code> outputs <code>1, 3, 5, 7, …</code> (every odd natural number exactly once). Even and odd numbers never collide, and together they cover ALL of <code>ℕ = {0, 1, 2, …}</code> ⇒ <code>h</code> is <strong>bijective (both one-to-one and onto)</strong>! If the second branch changes to <code>2n + 1</code> (like the real FE question!), <code>n ≥ 1</code> outputs <code>3, 5, 7, …</code> — missing <code>1</code>, so it becomes <strong>one-to-one but NOT onto</strong>.</li>
  <li><strong>(c)</strong> Solve <code>y = x<sup>2</sup> + 6x</code> for <code>x &gt; 0</code>: add <code>9</code> to both sides → <code>y + 9 = x<sup>2</sup> + 6x + 9 = (x + 3)<sup>2</sup></code> → <code>x + 3 = √(y + 9)</code> (positive root because <code>x + 3 &gt; 3 &gt; 0</code>) → <strong><code>g<sup>−1</sup>(y) = √(y + 9) − 3</code></strong>. At <code>y = 16</code>: <code>g<sup>−1</sup>(16) = √25 − 3 = 5 − 3 =</code> <strong><code>2</code></strong> (check: <code>g(2) = 4 + 12 = 16</code>).</li>
  <li><strong>(d)</strong> Remember right-to-left evaluation:<br>
  <code>(f ∘ g)(2025) = f(⌈2025 / 3⌉) = f(675) = ⌊675 / 2⌋ =</code> <strong><code>337</code></strong>.<br>
  <code>(g ∘ f)(2025) = g(⌊2025 / 2⌋) = g(1012) = ⌈1012 / 3⌉ = ⌈337.3333…⌉ =</code> <strong><code>338</code></strong> (proving <code>f ∘ g ≠ g ∘ f</code>!).<br>
  Negative floor/ceiling: <code>⌊−3.4⌋ = −4</code> (NOT <code>−3</code>!), so <code>⌈⌊−3.4⌋ / 3⌉ = ⌈−4 / 3⌉ = ⌈−1.3333…⌉ =</code> <strong><code>−1</code></strong>.<br>
  Packaging: (1) packets = <code>⌈1500 / 64⌉ = ⌈23.4375⌉ =</code> <strong><code>24</code> packets</strong>; (2) total bits = <code>410,000 × 15 = 6,150,000</code>, so complete frames = <code>⌊6,150,000 / 8,000⌋ = ⌊768.75⌋ =</code> <strong><code>768</code> complete frames</strong>.</li>
</ul>

<p><strong>Solution to Exercise 5 (Rosen 2.4):</strong></p>
<ul>
  <li><strong>(a)</strong> Consecutive differences are constant: <code>11 − 7 = 15 − 11 = 19 − 15 = 4</code> ⇒ <strong>arithmetic progression</strong> with <code>a<sub>1</sub> = 7, d = 4</code>, so <code>a<sub>n</sub> = 7 + (n − 1) · 4 = 4n + 3</code>, and <code>a<sub>20</sub> = 4(20) + 3 =</code> <strong><code>83</code></strong>.<br>
  For <code>Σ<sub>k=5..30</sub> (4k − 3)</code>: number of terms <code>N = 30 − 5 + 1 = 26</code>, first term = <code>4(5) − 3 = 17</code>, last term = <code>4(30) − 3 = 117</code> → sum = <code>26 · (17 + 117) / 2 = 26 · 67 =</code> <strong><code>1742</code></strong>.</li>
  <li><strong>(b)</strong> Finite GP: <code>Σ<sub>k=2..9</sub> 3 · 2<sup>k</sup> = 3 · 2<sup>2</sup> · Σ<sub>j=0..7</sub> 2<sup>j</sup> = 12 · (2<sup>8</sup> − 1) / (2 − 1) = 12 · 255 =</code> <strong><code>3060</code></strong>.<br>
  Infinite GP 1: <code>r = 1 / 4</code> satisfies <code>|r| &lt; 1</code> (converges). Lower limit is <code>k = 1</code>, so first term is <code>5 · (1/4) = 5/4</code> → sum = <code>(5 / 4) / (1 − 1 / 4) = (5 / 4) / (3 / 4) =</code> <strong><code>5 / 3 ≈ 1.6667</code></strong>.<br>
  Infinite series 2: <code>r = 1 / 3</code> satisfies <code>|r| &lt; 1</code> (converges). By Rosen Table 2, <code>Σ<sub>k=1..∞</sub> k · r<sup>k−1</sup> = 1 / (1 − r)<sup>2</sup> = 1 / (2 / 3)<sup>2</sup> =</code> <strong><code>9 / 4 = 2.2500</code></strong>.</li>
  <li><strong>(c)</strong> Triangular double sum: for fixed <code>i</code>, <code>j</code> runs from <code>i</code> to <code>8</code>, giving <code>8 − i + 1 = 9 − i</code> identical copies of <code>(2i − 1)</code>:<br>
  <code>Σ<sub>i=1..8</sub> (9 − i)(2i − 1) = Σ<sub>i=1..8</sub> (−2i<sup>2</sup> + 19i − 9) = −2 · (8·9·17 / 6) + 19 · (8·9 / 2) − 9 · 8 = −2(204) + 19(36) − 72 = −408 + 684 − 72 =</code> <strong><code>204</code></strong>.<br>
  Separable sum: because <code>S</code> and <code>T</code> are independent, factor into a product of two single sums: <code>(Σ<sub>i∈S</sub> (i + 1)) · (Σ<sub>j∈T</sub> j) = (2 + 3 + 5 + 6) · (3 + 6 + 9) = 16 · 18 =</code> <strong><code>288</code></strong>.</li>
</ul>

<pre><code class="language-python">from fractions import Fraction
import math

# --- Exercise 4: Functions, Bijections, Inverses, Floor &amp; Ceiling ---
denoms_zero_on_Z = [x for x in range(-100, 101) if x * x - 5 == 0]
assert len(denoms_zero_on_Z) == 0


def h(n):
    return -2 * n if n &lt;= 0 else 2 * n - 1


sample_z = list(range(-5, 6))
sample_out = [h(n) for n in sample_z]
assert len(set(sample_out)) == len(sample_z)
assert sorted(sample_out) == list(range(11))


def g(x):
    return x * x + 6 * x


def g_inv(y):
    return math.sqrt(y + 9) - 3


inv_16 = g_inv(16)
assert abs(g(inv_16) - 16) &lt; 1e-12
for test_y in [0.5, 7.0, 16.0, 40.0]:
    assert abs(g(g_inv(test_y)) - test_y) &lt; 1e-12


def f_floor(x):
    return math.floor(x / 2)


def g_ceil(x):
    return math.ceil(x / 3)


fg_2025 = f_floor(g_ceil(2025))
gf_2025 = g_ceil(f_floor(2025))
neg_floor = math.floor(-3.4)
neg_ceil = math.ceil(-3.4)
neg_nested = math.ceil(math.floor(-3.4) / 3)
packets = math.ceil(1500 / 64)
frames = math.floor((410000 * 15) / 8000)

print("=== Exercise 4 ===")
print(f"4a) Integer roots of x^2 - 5 = 0: {denoms_zero_on_Z} -&gt; f: Z -&gt; R is a valid function")
print(f"4b) h([-5..5]) = {sample_out} -&gt; sorted = {sorted(sample_out)} (bijection Z -&gt; N)")
print(f"4c) g^-1(16) = {inv_16:.4f}, g(g^-1(16)) = {g(inv_16):.4f}")
print(f"4d) (f o g)(2025) = {fg_2025}, (g o f)(2025) = {gf_2025}")
print(f"    floor(-3.4) = {neg_floor}, ceil(-3.4) = {neg_ceil}, ceil(floor(-3.4)/3) = {neg_nested}")
print(f"    Packets for 1500B (64B each) = {packets}, Full frames (410000 bps * 15s / 8000b) = {frames}")

# --- Exercise 5: Sequences, AP/GP, Summations, Infinite &amp; Double Sums ---
a_20 = 7 + (20 - 1) * 4
sum_5a_brute = sum(4 * k - 3 for k in range(5, 31))
sum_5a_closed = 26 * (17 + 117) // 2
assert sum_5a_brute == sum_5a_closed

sum_5b_brute = sum(3 * (2 ** k) for k in range(2, 10))
sum_5b_closed = 12 * (2 ** 8 - 1)
assert sum_5b_brute == sum_5b_closed

inf_1_exact = Fraction(5, 4) / (1 - Fraction(1, 4))
inf_1_partial = sum(5 * (0.25 ** k) for k in range(1, 40))
inf_2_exact = Fraction(1, 1) / ((1 - Fraction(1, 3)) ** 2)
inf_2_partial = sum(k * ((1 / 3) ** (k - 1)) for k in range(1, 60))

dbl_tri_brute = sum(2 * i - 1 for i in range(1, 9) for j in range(i, 9))
dbl_tri_closed = -2 * (8 * 9 * 17 // 6) + 19 * (8 * 9 // 2) - 9 * 8
assert dbl_tri_brute == dbl_tri_closed

S_set = {1, 2, 4, 5}
T_set = {3, 6, 9}
dbl_sep_brute = sum((i + 1) * j for i in S_set for j in T_set)
dbl_sep_factored = sum(i + 1 for i in S_set) * sum(j for j in T_set)
assert dbl_sep_brute == dbl_sep_factored

print("=== Exercise 5 ===")
print(f"5a) a_20 = {a_20}, sum(4k - 3, k=5..30) = {sum_5a_closed} (brute={sum_5a_brute})")
print(f"5b) sum(3 * 2^k, k=2..9) = {sum_5b_closed} (brute={sum_5b_brute})")
print(f"    sum(5*(1/4)^k, k=1..inf) = {inf_1_exact} = {float(inf_1_exact):.4f} (partial={inf_1_partial:.4f})")
print(f"    sum(k*(1/3)^(k-1), k=1..inf) = {inf_2_exact} = {float(inf_2_exact):.4f} (partial={inf_2_partial:.4f})")
print(f"5c) Triangular double sum = {dbl_tri_closed} (brute={dbl_tri_brute})")
print(f"    Separable double sum  = {sum(i + 1 for i in S_set)} * {sum(j for j in T_set)} = {dbl_sep_factored} (brute={dbl_sep_brute})")</code></pre>
<div class="out">=== Exercise 4 ===
4a) Integer roots of x^2 - 5 = 0: [] -&gt; f: Z -&gt; R is a valid function
4b) h([-5..5]) = [10, 8, 6, 4, 2, 0, 1, 3, 5, 7, 9] -&gt; sorted = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10] (bijection Z -&gt; N)
4c) g^-1(16) = 2.0000, g(g^-1(16)) = 16.0000
4d) (f o g)(2025) = 337, (g o f)(2025) = 338
    floor(-3.4) = -4, ceil(-3.4) = -3, ceil(floor(-3.4)/3) = -1
    Packets for 1500B (64B each) = 24, Full frames (410000 bps * 15s / 8000b) = 768
=== Exercise 5 ===
5a) a_20 = 83, sum(4k - 3, k=5..30) = 1742 (brute=1742)
5b) sum(3 * 2^k, k=2..9) = 3060 (brute=3060)
    sum(5*(1/4)^k, k=1..inf) = 5/3 = 1.6667 (partial=1.6667)
    sum(k*(1/3)^(k-1), k=1..inf) = 9/4 = 2.2500 (partial=2.2500)
5c) Triangular double sum = 204 (brute=204)
    Separable double sum  = 16 * 18 = 288 (brute=288)</div>

<p><strong>Solution to Exercise 6 (Synthesis — Rosen 2.1–2.4):</strong></p>
<ul>
  <li><strong>(1)</strong> Bitwise AND: <code>11010100 AND 10110010 =</code> <strong><code>10010000</code></strong> → <strong><code>R<sub>1</sub> ∩ R<sub>2</sub> = {p0, p3}</code></strong> (size 2), so <strong><code>|P(R<sub>1</sub> ∩ R<sub>2</sub>)| = 2<sup>2</sup> = 4</code></strong>. Bitwise XOR: <code>11010100 XOR 10110010 =</code> <strong><code>01100110</code></strong> → <strong><code>R<sub>1</sub> ⊕ R<sub>2</sub> = {p1, p2, p5, p6}</code></strong> (size 4).</li>
  <li><strong>(2)</strong> Evaluate <code>h(k) = (3k + 2) mod 7</code> for all 7 inputs: <code>0 → 2, 1 → 5, 2 → 1, 3 → 4, 4 → 0, 5 → 3, 6 → 6</code>. All 7 outputs are distinct and cover all of <code>ℤ<sub>7</sub></code> ⇒ <code>h</code> is a <strong>bijection</strong>, and <strong><code>h<sup>−1</sup>(4) = 3</code></strong>.</li>
  <li><strong>(3)</strong> Minimum batches = <code>⌈312 / 25⌉ = ⌈12.48⌉ =</code> <strong><code>13</code> batches</strong> (12 full batches handle 300 entries, plus 1 final batch for the remaining 12 entries).</li>
  <li><strong>(4)</strong> For each <code>i</code> from <code>1</code> to <code>n − 1</code> (when <code>i = n</code>, the inner loop <code>j = n + 1..n</code> runs 0 times), <code>j</code> runs from <code>i + 1</code> to <code>n</code>, giving <code>n − i</code> checks:<br>
  <code>Total = Σ<sub>i=1..n−1</sub> (n − i) = (n − 1) + (n − 2) + … + 1 =</code> <strong><code>n(n − 1) / 2</code></strong>.<br>
  At <code>n = 40</code>: <code>40 × 39 / 2 =</code> <strong><code>780</code> checks</strong>.</li>
</ul>

<p><strong>Solution to Exercise 7 (Advanced Synthesis — Rosen 2.1, 2.3, 2.4):</strong></p>
<ul>
  <li><strong>(a)</strong> Block <code>k</code> ends at cumulative position <code>T(k) = k(k + 1) / 2</code>.<br>
  For <code>a<sub>100</sub></code>: check <code>T(13) = 13 · 14 / 2 = 91</code> and <code>T(14) = 14 · 15 / 2 = 105</code>. Because <code>91 &lt; 100 ≤ 105</code>, position <code>100</code> lies inside block <code>k = 14</code> ⇒ <code>a<sub>100</sub> = 14 mod 3 =</code> <strong><code>2</code></strong>.<br>
  For <code>a<sub>250</sub></code>: check <code>T(21) = 21 · 22 / 2 = 231</code> and <code>T(22) = 22 · 23 / 2 = 253</code>. Because <code>231 &lt; 250 ≤ 253</code>, position <code>250</code> lies inside block <code>k = 22</code> ⇒ <code>a<sub>250</sub> = 22 mod 3 =</code> <strong><code>1</code></strong>.</li>
  <li><strong>(b)</strong> Deduplicate carefully: <code>{1, 2} = {2, 1}</code> collapses in <code>X</code> → <code>X = {∅, {∅}, {1, 2}, 3}</code> ⇒ <strong><code>|X| = 4</code></strong>. Similarly <code>{b, b} = {b}</code> and the duplicate <code>a</code> collapse in <code>Y</code> → <code>Y = {a, {b}, c}</code> ⇒ <strong><code>|Y| = 3</code></strong>.<br>
  (i) Total functions <code>Y → X</code>: each of the 3 inputs in <code>Y</code> has 4 choices in <code>X</code> ⇒ <code>4<sup>3</sup> =</code> <strong><code>64</code></strong>.<br>
  (ii) One-to-one functions <code>Y → X</code>: <code>P(4, 3) = 4 × 3 × 2 =</code> <strong><code>24</code></strong>.<br>
  (iii) One-to-one functions <code>X → Y</code>: <strong><code>0</code></strong> — because <code>|X| = 4 &gt; 3 = |Y|</code>, by the pigeonhole intuition you cannot assign 4 distinct inputs to 4 distinct outputs when only 3 outputs exist!</li>
</ul>

<pre><code class="language-python">import math

# --- Exercise 6: Synthesis (API Gateway Audit - Full English Prompt) ---
U_perm = [f"p{i}" for i in range(8)]
r1_bits = "11010100"
r2_bits = "10110010"
r1_int = int(r1_bits, 2)
r2_int = int(r2_bits, 2)

inter_int = r1_int &amp; r2_int
xor_int = r1_int ^ r2_int
inter_bits = f"{inter_int:08b}"
xor_bits = f"{xor_int:08b}"
inter_perms = [U_perm[i] for i, b in enumerate(inter_bits) if b == "1"]
xor_perms = [U_perm[i] for i, b in enumerate(xor_bits) if b == "1"]
power_inter = 2 ** len(inter_perms)

z7 = list(range(7))
h_map = {k: (3 * k + 2) % 7 for k in z7}
is_bij = len(set(h_map.values())) == len(z7)
h_inv = {v: k for k, v in h_map.items()}
assert is_bij and h_inv[4] == 3

batches = math.ceil(312 / 25)

n_rules = 40
checks_brute = sum(1 for i in range(1, n_rules + 1) for j in range(i + 1, n_rules + 1))
checks_closed = n_rules * (n_rules - 1) // 2
assert checks_brute == checks_closed

print("=== Exercise 6 ===")
print(f"6.1) R1 inter R2 = {inter_bits} -&gt; {inter_perms}, |P(R1 inter R2)| = {power_inter}")
print(f"     R1 xor R2   = {xor_bits} -&gt; {xor_perms}, |R1 xor R2| = {len(xor_perms)}")
print(f"6.2) h(k) = (3k + 2) mod 7 -&gt; {h_map}")
print(f"     bijection = {is_bij}, h^-1(4) = {h_inv[4]}")
print(f"6.3) Batches ceil(312 / 25) = {batches}")
print(f"6.4) Pair checks for n=40: formula = {checks_closed}, brute = {checks_brute}")

# --- Exercise 7: Advanced Synthesis (Block Sequence + Deduplicated Cardinality) ---
seq = []
for k in range(1, 25):
    seq.extend([k % 3] * k)


def find_block_term(pos):
    m = 1
    while m * (m + 1) // 2 &lt; pos:
        m += 1
    return m, m % 3


m100, a100 = find_block_term(100)
m250, a250 = find_block_term(250)
assert a100 == seq[99] and a250 == seq[249]

X = {frozenset(), frozenset({frozenset()}), frozenset({1, 2}), frozenset({2, 1}), 3}
Y = {"a", frozenset({"b", "b"}), "c", "a"}
len_x, len_y = len(X), len(Y)
total_funcs_Y_to_X = len_x ** len_y
inj_Y_to_X = math.perm(len_x, len_y)
inj_X_to_Y = 0
assert len_x == 4 and len_y == 3

print("=== Exercise 7 ===")
print(f"7a) First 10 terms: {seq[:10]}")
print(f"    a_100: T(13)=91 &lt; 100 &lt;= 105=T(14) -&gt; block k={m100} -&gt; a_100 = {a100}")
print(f"    a_250: T(21)=231 &lt; 250 &lt;= 253=T(22) -&gt; block k={m250} -&gt; a_250 = {a250}")
print(f"7b) |X| = {len_x}, |Y| = {len_y}")
print(f"    Total functions Y -&gt; X = {total_funcs_Y_to_X}")
print(f"    One-to-one Y -&gt; X      = {inj_Y_to_X}")
print(f"    One-to-one X -&gt; Y      = {inj_X_to_Y} (|X| &gt; |Y|)")</code></pre>
<div class="out">=== Exercise 6 ===
6.1) R1 inter R2 = 10010000 -&gt; ['p0', 'p3'], |P(R1 inter R2)| = 4
     R1 xor R2   = 01100110 -&gt; ['p1', 'p2', 'p5', 'p6'], |R1 xor R2| = 4
6.2) h(k) = (3k + 2) mod 7 -&gt; {0: 2, 1: 5, 2: 1, 3: 4, 4: 0, 5: 3, 6: 6}
     bijection = True, h^-1(4) = 3
6.3) Batches ceil(312 / 25) = 13
6.4) Pair checks for n=40: formula = 780, brute = 780
=== Exercise 7 ===
7a) First 10 terms: [1, 2, 2, 0, 0, 0, 1, 1, 1, 1]
    a_100: T(13)=91 &lt; 100 &lt;= 105=T(14) -&gt; block k=14 -&gt; a_100 = 2
    a_250: T(21)=231 &lt; 250 &lt;= 253=T(22) -&gt; block k=22 -&gt; a_250 = 1
7b) |X| = 4, |Y| = 3
    Total functions Y -&gt; X = 64
    One-to-one Y -&gt; X      = 24
    One-to-one X -&gt; Y      = 0 (|X| &gt; |Y|)</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Why Chapter 2 bugs turn into real security incidents (hypothetical <code>cuongthai.com</code> review).</strong> Every bug you caught in Exercises 2–6 has a direct twin in production Node.js / Spring Boot / PostgreSQL code: (1) Writing <code>Role ∪ (Custom − Revoked)</code> instead of <code>(Role ∪ Custom) − Revoked</code> leaves a <code>delete</code> permission from <code>Role</code> intact even after it was revoked (the exact identity failure <code>(A ∪ B) − C ≠ A ∪ (B − C)</code> you disproved in Exercise 2d! Quick check: with <code>Role = {delete}</code>, <code>Custom = {read}</code>, <code>Revoked = {delete}</code>, the correct expression gives <code>{read}</code> while the buggy one gives <code>{delete, read}</code>). (2) Using a non-injective short-link mapping like <code>id % 1000</code> causes ID collisions so user B silently overwrites user A's link. (3) Leaving a pairwise loop <code>n(n − 1) / 2</code> (Exercise 6.4) exposed on an unpaginated API endpoint lets an attacker send a large list and trigger quadratic CPU exhaustion (preview of Chapter 3 Big-O!). Want deeper practical mastery? Continue with <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-5-bit">DSA Interview · 1.4 Bitmask</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-2-prefix-sum">1.2 Prefix Sum</a>, and <a href="/courses/postgresql">PostgreSQL</a> (or FPTU <a href="/academy/courses/introduction-to-databases">DBI202</a> and <a href="/academy/courses/data-structures-and-algorithms">CSD201</a>).</p></div>

<h3>🚀 Stretch challenges</h3>
<p><em>Optional — for students aiming for 9.5–10/10 or preparing for coding interviews (Items 2–3 are beyond the FLM exam scope):</em></p>
<ul>
  <li><strong>Challenge 1 (Nested Floor Proof — Rosen 2.3):</strong> Prove algebraically that for every real number <code>x</code> and positive integers <code>m, n</code>, <code>⌊⌊x / m⌋ / n⌋ = ⌊x / (m · n)⌋</code>. Test your understanding in Python on 100 negative and positive values.</li>
  <li><strong>Challenge 2 (Bitmask Power Set without <code>itertools</code>):</strong> Write a pure-Python function <code>power_set_bitmask(universe)</code> that loops <code>mask</code> from <code>0</code> to <code>(1 &lt;&lt; len(universe)) − 1</code> and yields every subset — proving directly why <code>|P(U)| = 2<sup>n</sup></code>!</li>
  <li><strong>Challenge 3 (★ Outside syllabus — not tested on MAD101):</strong> In Exercise 4(b), you proved <code>ℤ</code> and <code>ℕ</code> have the exact same infinite cardinality via a bijection. Can you write a formula for a bijection between <code>ℕ</code> and <code>ℕ × ℕ</code> (Cantor's pairing function <code>π(a, b) = (a + b)(a + b + 1) / 2 + b</code>) and verify in Python that it visits every grid cell <code>(a, b)</code> without skipping or repeating?</li>
</ul>

<h3>🛠 Project Milestone 2 — Add the Sets, Functions &amp; Sums module to <code>discrete-toolkit</code></h3>
<p>Now apply everything from Chapter 2 directly to the capstone project topic you registered in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d0-5-bat-dau-tai-day">Lesson 0.5</a> (and started in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-8-lab">Milestone 1</a>). Milestone 2 is a building block for <code>discrete-toolkit</code>; this repository is used for the <strong>Programming Assignment (10%)</strong> covering FLM Chapters 3, 4, 9, and 10 (where the code deliverable accounts for at most 50% of the grade and the remainder is assessed by the lecturer in class). Chapter 2 itself belongs to <strong>Progress Test 1</strong> and <strong>Assignment 1</strong>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Model a bitmask universe</span><span class="lz-d">Pick one finite universe <code>U</code> from your topic (permissions, time slots, symbols, rules) and implement <code>BitSet</code> operations.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Verify a domain mapping</span><span class="lz-d">Write <code>analyze_function</code> to check one-to-one, onto, bijection, and auto-build <code>inverse</code> on a real mapping in your topic.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Add packaging &amp; sum checks</span><span class="lz-d">Add one <code>⌈N / k⌉</code> or <code>⌊T / F⌋</code> helper and one brute-force vs closed-form sum check (e.g., <code>n(n − 1) / 2</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Assert &amp; tag commit</span><span class="lz-d">Write ≥ 6 automated <code>assert</code> tests (including one De Morgan check and one failure case), commit, and tag <code>milestone-2</code>.</span></div>
</div>

<p><strong>Required deliverables for Milestone 2:</strong></p>
<ol>
  <li>Create <code>src/sets_functions.py</code> inside your <code>discrete-toolkit</code> repository implementing <code>BitSet</code> (<code>union</code>, <code>intersect</code>, <code>diff</code>, <code>sym_diff</code>, <code>complement</code>, <code>cardinality</code>, <code>power_set_size</code>), <code>analyze_function</code>, and one floor/ceiling or closed-form summation helper tailored to your topic.</li>
  <li>Add <code>tests/test_milestone2.py</code> with at least 6 <code>assert</code> checks covering: (a) a De Morgan identity check on <code>BitSet</code>, (b) one valid bijection with verified round-trip <code>f<sup>−1</sup>(f(x)) = x</code>, (c) one intentionally broken non-injective mapping caught by your function, and (d) brute-force vs closed-form sum equality.</li>
  <li>Update <code>README.md</code> with a 5-line section explaining how Chapter 2 models your chosen topic and the exact command to run Milestone 2 tests.</li>
  <li><em>Optional stretch:</em> add an inclusion–exclusion counter across 3 categories in your topic and print all 8 disjoint Venn region counts.</li>
</ol>

<p><strong>🧭 What Milestone 2 means for each suggested topic from Lesson 0.5:</strong></p>
<table>
  <thead>
    <tr><th>Registered topic</th><th>What you build in Milestone 2</th></tr>
  </thead>
  <tbody>
    <tr><td>1. RBAC Permission Checker</td><td>Encode 8–12 app permissions as a <code>BitSet</code>; test <code>(Role ∪ Custom) − Revoked</code> vs the buggy <code>Role ∪ (Custom − Revoked)</code>; verify role-ID bijection and pair-conflict sum.</td></tr>
    <tr><td>2. Exam Timetable Scheduler</td><td>Represent each exam's enrolled students as a <code>BitSet</code>; use <code>intersect</code> to detect overlaps and <code>⌈students / room_cap⌉</code> for rooms needed.</td></tr>
    <tr><td>3. FPTU Campus Dijkstra Map</td><td>Encode open/blocked campus paths as a <code>BitSet</code>; verify bijective building-code ↔ index map and count candidate pairs <code>n(n − 1) / 2</code>.</td></tr>
    <tr><td>4. Huffman Text Compressor</td><td>Model the active alphabet as a <code>BitSet</code>; verify symbol ↔ codeword injectivity (no two symbols share one code) and compute total byte size <code>⌈total_bits / 8⌉</code>.</td></tr>
    <tr><td>5. Toy RSA Message Box</td><td>Verify modular encryption <code>E(m)</code> is a bijection on a small finite block space, construct <code>E<sup>−1</sup></code>, and compute block count <code>⌈msg_bytes / block_size⌉</code>.</td></tr>
    <tr><td>6. Password Strength &amp; Keyspace</td><td>Model character classes (lower, upper, digit, symbol) via <code>BitSet</code>; apply 3-set inclusion–exclusion on policy rules and sum keyspaces across lengths <code>L<sub>1</sub>..L<sub>2</sub></code>.</td></tr>
    <tr><td>7. Self-chosen topic</td><td>Document your chosen finite universe <code>U</code>, one key mapping to audit for bijectivity, and one floor/ceiling or summation formula in <code>README.md</code>.</td></tr>
  </tbody>
</table>

<p><strong>▶️ Minimal working example — sample topic “FPTU Library Study Room Allocator” (deliberately outside the 6 suggested topics, hypothetical data):</strong></p>
<p class="note-ct">This sample topic shows the exact architecture and test rigor expected, without spoiling any of the 6 suggested topics. Every line below was executed with Python 3 standard library only (see <a href="/courses/python/learn?lessonSlug=py-3-2-dict-set">Python · 3.2 Dict and Set</a> if you want a quick refresher on Python sets and dictionaries); the terminal output is pasted verbatim.</p>

<pre><code class="language-python">import math


class BitSet:
    """Represent a subset of an ordered finite universe as an integer bitmask."""

    def __init__(self, universe, elements=()):
        self.universe = tuple(universe)
        self.index = {item: i for i, item in enumerate(self.universe)}
        self.n = len(self.universe)
        self.full_mask = (1 &lt;&lt; self.n) - 1
        self.mask = 0
        for item in elements:
            bit_pos = self.n - 1 - self.index[item]
            self.mask |= 1 &lt;&lt; bit_pos

    @classmethod
    def from_mask(cls, universe, mask):
        obj = cls(universe)
        obj.mask = mask &amp; obj.full_mask
        return obj

    def to_bitstring(self):
        return format(self.mask, f"0{self.n}b")

    def to_list(self):
        bits = self.to_bitstring()
        return [item for item, b in zip(self.universe, bits) if b == "1"]

    def union(self, other):
        return BitSet.from_mask(self.universe, self.mask | other.mask)

    def intersect(self, other):
        return BitSet.from_mask(self.universe, self.mask &amp; other.mask)

    def diff(self, other):
        return BitSet.from_mask(self.universe, self.mask &amp; (~other.mask &amp; self.full_mask))

    def sym_diff(self, other):
        return BitSet.from_mask(self.universe, self.mask ^ other.mask)

    def complement(self):
        return BitSet.from_mask(self.universe, ~self.mask &amp; self.full_mask)

    def cardinality(self):
        return bin(self.mask).count("1")

    def power_set_size(self):
        return 1 &lt;&lt; self.cardinality()


def analyze_function(domain, codomain, func):
    mapping = {x: func(x) for x in domain}
    img = set(mapping.values())
    if not img.issubset(set(codomain)):
        raise ValueError("Output outside codomain: not a valid function")
    is_inj = len(img) == len(domain)
    is_surj = img == set(codomain)
    is_bij = is_inj and is_surj
    inv = {v: k for k, v in mapping.items()} if is_bij else None
    return {
        "one_to_one": is_inj,
        "onto": is_surj,
        "bijection": is_bij,
        "range_size": len(img),
        "inverse": inv,
    }


def min_rooms_needed(students, room_capacity):
    return math.ceil(students / room_capacity)


def pair_conflict_checks(num_bookings):
    brute = sum(1 for i in range(1, num_bookings + 1) for j in range(i + 1, num_bookings + 1))
    closed = num_bookings * (num_bookings - 1) // 2
    assert brute == closed
    return closed


# --- Sample topic: FPTU Library Study Room Allocator (hypothetical data) ---
SLOTS = ("08:00", "10:00", "12:00", "14:00", "16:00", "18:00")
room_a = BitSet(SLOTS, ["08:00", "10:00", "14:00"])
room_b = BitSet(SLOTS, ["10:00", "14:00", "16:00"])

both_busy = room_a.intersect(room_b)
either_busy = room_a.union(room_b)
free_both = either_busy.complement()
only_one = room_a.sym_diff(room_b)

assert both_busy.to_bitstring() == "010100"
assert free_both.to_list() == ["12:00", "18:00"]
assert room_a.power_set_size() == 8

# Check De Morgan identity on our BitSet implementation
assert either_busy.complement().mask == room_a.complement().intersect(room_b.complement()).mask

# Check group-to-room assignment function (bijection vs collision)
groups = ["G1", "G2", "G3", "G4"]
rooms = ["R201", "R202", "R203", "R204"]
good_assign = {"G1": "R203", "G2": "R201", "G3": "R204", "G4": "R202"}
bad_assign = {"G1": "R201", "G2": "R201", "G3": "R203", "G4": "R204"}

res_good = analyze_function(groups, rooms, lambda g: good_assign[g])
res_bad = analyze_function(groups, rooms, lambda g: bad_assign[g])
assert res_good["bijection"] is True
assert res_good["inverse"]["R203"] == "G1"
assert res_bad["one_to_one"] is False and res_bad["onto"] is False

rooms_req = min_rooms_needed(53, 6)
checks_25 = pair_conflict_checks(25)
assert rooms_req == 9 and checks_25 == 300

print("Milestone 2 module tests: ALL PASSED")
print(f"Room A busy:     {room_a.to_bitstring()} -&gt; {room_a.to_list()}")
print(f"Room B busy:     {room_b.to_bitstring()} -&gt; {room_b.to_list()}")
print(f"Both busy (AND): {both_busy.to_bitstring()} -&gt; {both_busy.to_list()}")
print(f"Only one (XOR):  {only_one.to_bitstring()} -&gt; {only_one.to_list()}")
print(f"Both free (NOR): {free_both.to_bitstring()} -&gt; {free_both.to_list()}")
print(f"Good assignment: bijection={res_good['bijection']}, owner(R203)={res_good['inverse']['R203']}")
print(f"Bad assignment:  one_to_one={res_bad['one_to_one']}, onto={res_bad['onto']}")
print(f"Rooms for 53 students (cap 6): {rooms_req}")
print(f"Pair conflict checks for 25 bookings: {checks_25}")</code></pre>
<div class="out">Milestone 2 module tests: ALL PASSED
Room A busy:     110100 -&gt; ['08:00', '10:00', '14:00']
Room B busy:     010110 -&gt; ['10:00', '14:00', '16:00']
Both busy (AND): 010100 -&gt; ['10:00', '14:00']
Only one (XOR):  100010 -&gt; ['08:00', '16:00']
Both free (NOR): 001001 -&gt; ['12:00', '18:00']
Good assignment: bijection=True, owner(R203)=G1
Bad assignment:  one_to_one=False, onto=False
Rooms for 53 students (cap 6): 9
Pair conflict checks for 25 bookings: 300</div>

<div class="callout ok"><p><strong>🎯 Done when (Milestone 2):</strong></p><ul><li><code>python3 tests/test_milestone2.py</code> exits with code <code>0</code> and prints green pass confirmation for all ≥ 6 <code>assert</code> checks (including De Morgan on <code>BitSet</code>, a bijective round-trip, a caught collision, and a closed-form sum match).</li><li>You can explain every method in <code>src/sets_functions.py</code> aloud in 2 minutes without reading the code line-by-line (good practice for live grading, since in MAD101 the code / take-home deliverable accounts for ≤ 50% and the rest is assessed by the lecturer in class).</li><li>Your Git repository has a clean commit tagged <code>milestone-2</code> and an updated <code>README.md</code>.</li></ul></div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Paper sprint 1 — Sets &amp; Products (4 min):</strong> Given <code>A = {∅, 1, 2}</code> and <code>B = {x, y}</code>, write down <code>|P(A)|</code> and <code>|A × B|</code> by hand before touching the keyboard (target: <strong>8</strong> and <strong>6</strong>).</li>
    <li><strong>Paper sprint 2 — Bitwise Operations (4 min):</strong> On <code>U = {0, 1, 2, 3, 4, 5, 6, 7}</code>, let <code>P = 10110010</code> and <code>Q = 01100110</code>. Compute <code>P ∩ Q</code> and <code>P ⊕ Q</code> as both bit strings and element sets (target: <code>00100010 → {2, 6}</code> and <code>11010100 → {0, 1, 3, 5}</code>).</li>
    <li><strong>Paper sprint 3 — Functions &amp; Ceiling (4 min):</strong> Explain why <code>f(x) = 2x + 1</code> on <code>ℤ → ℤ</code> is one-to-one but NOT onto (find one missed integer, e.g. <code>y = 4</code>), and calculate how many <code>16</code>-item pages are needed to display <code>250</code> items (target: <strong>16 pages</strong>).</li>
    <li><strong>Paper sprint 4 — Sums &amp; Python Check (5 min):</strong> Compute <code>Σ<sub>i=1..6</sub> Σ<sub>j=i..6</sub> 2</code> and <code>Σ<sub>k=0..∞</sub> 3 · (1 / 5)<sup>k</sup></code> on paper (target: <strong>42</strong> and <strong>15 / 4 = 3.7500</strong>), then run the verification script below to confirm every single number.</li>
  </ol>
  <p><strong>Done when:</strong> All four paper targets match the Python script output below (<code>ALL PASSED</code>), and you have zero off-by-one or bit-index errors.</p>
</div>

<pre><code class="language-python">from fractions import Fraction
import math

# Practice Step 1: Sets, Power Set, Cartesian Product
A = {frozenset(), 1, 2}
B = {"x", "y"}
assert len(A) == 3 and (2 ** len(A)) == 8 and (len(A) * len(B)) == 6

# Practice Step 2: Bitwise operations on U = {0..7}
U = list(range(8))
p_int = int("10110010", 2)
q_int = int("01100110", 2)
inter_s = f"{(p_int &amp; q_int):08b}"
xor_s = f"{(p_int ^ q_int):08b}"
inter_elems = [U[i] for i, b in enumerate(inter_s) if b == "1"]
xor_elems = [U[i] for i, b in enumerate(xor_s) if b == "1"]
assert inter_elems == [2, 6] and xor_elems == [0, 1, 3, 5]

# Practice Step 3: Function &amp; Ceiling
evens_hit = [x for x in range(-10, 11) if 2 * x + 1 == 4]
pages = math.ceil(250 / 16)
assert evens_hit == [] and pages == 16

# Practice Step 4: Double sum &amp; Infinite geometric sum
dbl = sum(2 for i in range(1, 7) for j in range(i, 7))
inf_geo = Fraction(3, 1) / (1 - Fraction(1, 5))
assert dbl == 42 and inf_geo == Fraction(15, 4)

print("Practice verification: ALL PASSED")
print(f"Step 1: |P(A)| = {2 ** len(A)}, |A x B| = {len(A) * len(B)}")
print(f"Step 2: P inter Q = {inter_s} -&gt; {inter_elems}; P xor Q = {xor_s} -&gt; {xor_elems}")
print(f"Step 3: 2x+1=4 integer solutions = {evens_hit}; ceil(250/16) = {pages}")
print(f"Step 4: double sum = {dbl}; infinite geometric sum = {inf_geo} = {float(inf_geo):.4f}")</code></pre>
<div class="out">Practice verification: ALL PASSED
Step 1: |P(A)| = 8, |A x B| = 6
Step 2: P inter Q = 00100010 -&gt; [2, 6]; P xor Q = 11010100 -&gt; [0, 1, 3, 5]
Step 3: 2x+1=4 integer solutions = []; ceil(250/16) = 16
Step 4: double sum = 42; infinite geometric sum = 15/4 = 3.7500</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Power set P(A)</span><span class="v">The set of all subsets of A (including ∅ and A itself), with cardinality |P(A)| = 2<sup>|A|</sup> for finite A.</span></div>
  <div class="kv"><span class="k">Cartesian product A × B</span><span class="v">The set of all ordered pairs (a, b) with a ∈ A and b ∈ B; size |A| · |B|, generally not commutative.</span></div>
  <div class="kv"><span class="k">Bit string representation</span><span class="v">Encoding a subset of an ordered finite universe U as a length-|U| binary string so ∪, ∩, −, ⊕, ᶜ become O(1) bitwise ops.</span></div>
  <div class="kv"><span class="k">Inclusion–Exclusion</span><span class="v">Alternating-sign counting rule (+ singles − pairs + triple) that corrects double-counting in overlapping finite sets.</span></div>
  <div class="kv"><span class="k">Bijection (One-to-one &amp; Onto)</span><span class="v">A perfect 1-to-1 pairing between domain and codomain — the exact condition for an inverse function f<sup>−1</sup> to exist.</span></div>
  <div class="kv"><span class="k">Function composition f ∘ g</span><span class="v">Chained application (f ∘ g)(x) = f(g(x)) evaluated right-to-left; generally f ∘ g ≠ g ∘ f.</span></div>
  <div class="kv"><span class="k">Floor ⌊x⌋ &amp; Ceiling ⌈x⌉</span><span class="v">Greatest integer ≤ x and least integer ≥ x; watch negative numbers (⌊−3.4⌋ = −4) and packaging formulas.</span></div>
  <div class="kv"><span class="k">Closed-form summation</span><span class="v">An algebraic formula replacing a Σ loop with a direct expression (e.g. n(n + 1)/2) independent of iterating n times.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Chapter 2 (Rosen 2.1–2.4 · FLM 2.1–2.4 · CLO2) forms one unified language: sets store data, bit strings compute set operations fast, functions map inputs to outputs, and summations measure loop counts.</li>
  <li>Always deduplicate sets before counting, use <code>lcm</code> (never blind multiplication) in divisibility inclusion–exclusion, and check the domain/codomain before judging any function.</li>
  <li>For every summation, count exact terms with <code>n − m + 1</code>, collapse the inner sum first in double sums, and verify <code>|r| &lt; 1</code> plus the exact starting index before applying infinite geometric formulas.</li>
  <li>Every hand calculation in MAD101 can be double-checked in seconds with Python 3 standard library (<code>math</code>, <code>itertools</code>, <code>fractions</code>) — build the habit of solving on paper first and checking with code second.</li>
  <li>Completing Project Milestone 2 adds a tested <code>sets_functions.py</code> module (with <code>BitSet</code>, <code>analyze_function</code>, and closed-form sum checks) as a building block in your <code>discrete-toolkit</code> repository.</li>
  <li><strong>Next steps for Progress Test 1:</strong> finish the <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-8-quiz">Chapter 2 Quiz (Lesson 2.8)</a>, then jump immediately to <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">Lesson 6.2 (Basic Counting Principles)</a> before Session 18!</li>
</ul>

<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-8-quiz">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Next: Lesson 2.8 — Chapter 2 Quiz (8 exam-style questions)</span><span class="lc-sub">Timed 12-minute check across Rosen 2.1–2.4 right after finishing this lab.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">PT1 Roadmap: Lesson 6.2 — Basic Counting Principles (FLM 5.1)</span><span class="lc-sub">Progress Test 1 (Session 18) tests Chapter 1, Chapter 2, and Basic Counting — jump here right after Quiz 2.8!</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">MAD101 Exam Room — Real PT1 &amp; FE Practice</span><span class="lc-sub">Practice timed English multiple-choice questions on sets, functions, and summations under real test conditions.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/stdtypes.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Python 3 Official Docs — Built-in Types (set, frozenset, bitwise int)</span><span class="lc-sub">Reference for Python set operations, frozensets, and integer bitwise operators used in Milestone 2.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/math.html" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Python 3 Official Docs — math module</span><span class="lc-sub">Official specification for math.floor, math.ceil, math.lcm, and math.perm used to verify Chapter 2 answers.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Free MIT problem sets and lecture notes on sets, bijections, and asymptotic sums to push even further.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAD101 · Chương 2 · Bài thực hành 2.7 · Rosen 2.1–2.4 · FLM 2.1–2.4 (Buổi 9–14)</span>
<h2>Bài tập Chương 2 &amp; Mốc dự án 2: Từ Tập hợp, Hàm và Tổng đến Mô-đun Thư viện Tự viết</h2>
<p class="lead">Đọc định nghĩa thì thấy êm ru, nhưng tới lúc cầm tờ đề Assignment A1 hay Progress Test 1 trộn chung chuỗi bit, bao hàm – loại trừ, song ánh từng mảnh, hàm sàn/trần và tổng lồng nhau trong cùng 30 phút thì rất dễ rối tay. Bài thực hành này tổng hợp trọn vẹn cả bốn bài dạy của Chương 2 — <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-3-tap-hop-di-sau">2.3 Tập hợp</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-4-phep-toan-tap-hop">2.4 Phép toán tập hợp</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-5-ham">2.5 Hàm số</a> và <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-6-day-va-tong">2.6 Dãy &amp; Tổng</a> (<strong>Rosen 2.1–2.4 · FLM 2.1–2.4 · CLO2</strong>) — qua 7 bài tập ngang đề thi kèm gợi ý 3 bậc, bảng chấm điểm (rubric) thang 10 chuẩn FLM, lời giải tính tay + Python kiểm, và <strong>Mốc dự án 2</strong> cho kho mã nguồn <code>discrete-toolkit</code> của bạn.</p>

<p><strong>Cách học bài này để nhớ thật:</strong> Tự làm Bài 1–7 ra giấy <em>trước</em> — chưa mở phần lời giải tham khảo — rồi chạy tệp Python khởi đầu để kiểm số. Chỗ nào kẹt mới đọc từng bậc gợi ý một. Sau đó hoàn thành Mốc dự án 2 trên đúng đề tài bạn đã đăng ký ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d0-5-bat-dau-tai-day">Bài 0.5</a>, làm tiếp <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-8-quiz">Quiz Chương 2 (Bài 2.8)</a>, và nhớ đúng lịch thi FPTU: nhảy thẳng sang <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">Bài 6.2 (Nguyên lý đếm cơ bản)</a> trước Progress Test 1!</p>

<h3>1. Bản đồ Chương 2 &amp; Cách chọn công cụ (trước khi đặt bút)</h3>
<p>Mọi câu hỏi Chương 2 trong Assignment và đề thi FPTU đều rơi vào bốn mảnh ghép nối liền nhau dưới đây — những câu khó nhất chỉ đơn giản là ghép hai hoặc ba mảnh lại trong cùng một bài toán:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">2.3 · Tập hợp, Tập luỹ thừa, Tích Descartes &amp; Chuỗi bit (Rosen 2.1–2.2)</div><div class="lz-nsub">Gộp phần tử trùng trước tiên (<code>{1, 1, 2} = {1, 2}</code>), tách bạch thuộc <code>∈</code> với tập con <code>⊆</code>, đếm tập con bằng <code>|P(A)| = 2<sup>n</sup></code>, đếm cặp bằng <code>|A × B| = |A| · |B|</code>, và mã hoá tập con trên vũ trụ có thứ tự <code>U</code> thành chuỗi bit.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">2.4 · Phép toán tập hợp, Đẳng thức &amp; Bao hàm – loại trừ (Rosen 2.2)</div><div class="lz-nsub">Tính hợp/giao/hiệu/XOR bằng phép toán bit, chứng minh đẳng thức bằng bảng thành viên, bảng luật Table 1 hoặc hai chiều <code>⊆</code>, và đếm tập giao nhau theo dấu đan xen <code>+ đơn − cặp + ba</code> (nhớ dùng <code>lcm</code> cho bài chia hết!).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">2.5 · Hàm số, Song ánh, Hàm ngược, Hợp thành, Sàn &amp; Trần (Rosen 2.3)</div><div class="lz-nsub">Luôn nhìn miền xác định/đối miền trước (<code>ℤ</code> khác <code>ℝ</code>, và <code>ℕ = {0, 1, 2, …}</code>), tính <code>(f ∘ g)(x) = f(g(x))</code> từ PHẢI sang TRÁI, chỉ đảo ngược được song ánh, dùng <code>⌈N / k⌉</code> cho số gói/trang và <code>⌊T / F⌋</code> cho số khung nguyên vẹn.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">2.6 · Dãy, Cấp số &amp; Tổng Σ (Rosen 2.4)</div><div class="lz-nsub">Kiểm hiệu không đổi (cấp số cộng) hay tỉ số không đổi (cấp số nhân), đếm số hạng bằng <code>n − m + 1</code>, đổi chỉ số, kiểm điều kiện <code>|r| &lt; 1</code> trước khi tính tổng vô hạn, và thu gọn vòng lặp trong trước khi tính tổng lồng nhau.</div></div></div>
</div>

<div class="formula"><span class="lbl">Bảng công thức tra nhanh Chương 2 (Rosen 2.1–2.4)</span><strong>Tập hợp &amp; Tích:</strong> &nbsp; |P(A)| = 2<sup>|A|</sup> &nbsp;·&nbsp; |A × B| = |A| · |B| &nbsp;·&nbsp; A − B = A ∩ Bᶜ<br><strong>Bao hàm – loại trừ:</strong> &nbsp; |A ∪ B| = |A| + |B| − |A ∩ B| &nbsp;·&nbsp; |A ∪ B ∪ C| = |A| + |B| + |C| − |A ∩ B| − |A ∩ C| − |B ∩ C| + |A ∩ B ∩ C|<br><strong>Hàm &amp; Đóng gói:</strong> &nbsp; (f ∘ g)(x) = f(g(x)) &nbsp;·&nbsp; số gói/trang = ⌈N / k⌉ &nbsp;·&nbsp; số khung nguyên vẹn = ⌊(R · T) / F⌋<br><strong>Tổng dạng đóng:</strong> &nbsp; Σ<sub>k=1..n</sub> k = n(n + 1) / 2 &nbsp;·&nbsp; Σ<sub>k=1..n</sub> k<sup>2</sup> = n(n + 1)(2n + 1) / 6 &nbsp;·&nbsp; Σ<sub>k=0..n</sub> a·r<sup>k</sup> = a(r<sup>n+1</sup> − 1) / (r − 1) (r ≠ 1)<br><strong>Tổng vô hạn (|r| &lt; 1):</strong> &nbsp; Σ<sub>k=0..∞</sub> a·r<sup>k</sup> = a / (1 − r) &nbsp;·&nbsp; Σ<sub>k=m..∞</sub> a·r<sup>k</sup> = (a · r<sup>m</sup>) / (1 − r) &nbsp;·&nbsp; Σ<sub>k=1..∞</sub> k·r<sup>k−1</sup> = 1 / (1 − r)<sup>2</sup></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bốn lỗi mất điểm nhanh nhất ở bài tập Chương 2 và đề PT1/FE.</strong> (1) <em>Quên gộp phần tử trùng và nhầm <code>∈</code> với <code>⊆</code>:</em> trong <code>A = {∅, {1, 2}, 2}</code>, tập <code>{1, 2}</code> là một <strong>phần tử</strong> (<code>{1, 2} ∈ A</code>), KHÔNG phải tập con (vì <code>1 ∉ A</code>). (2) <em>Nhân bừa hai số chia thay vì lấy bội chung nhỏ nhất <code>lcm</code>:</em> số vừa chia hết cho <code>6</code> vừa chia hết cho <code>10</code> là bội của <code>lcm(6, 10) = 30</code>, KHÔNG phải <code>60</code>! (3) <em>Quên nhìn miền/đối miền:</em> theo Rosen thì <code>ℕ = {0, 1, 2, …}</code> có số <code>0</code>, và <code>1 / (x<sup>2</sup> − 5)</code> LÀ một hàm hợp lệ trên <code>ℤ → ℝ</code> vì <code>√5 ∉ ℤ</code>. (4) <em>Lệch 1 số hạng và nhầm cận dưới tổng vô hạn:</em> <code>Σ<sub>k=5..30</sub></code> có <code>30 − 5 + 1 = 26</code> số hạng (không phải 25), còn <code>Σ<sub>k=1..∞</sub> a·r<sup>k</sup></code> có số hạng đầu là <code>a·r</code>, KHÔNG phải <code>a</code>!</p></div>

<h3>2. Bộ 7 bài tập Chương 2 (kiểu Assignment A1 &amp; đề thi PT1/FE)</h3>
<p>Theo syllabus chính thức của MAD101 (FLM sylID 13144), <strong>Assignment 1</strong> bao phủ FLM Chương 1, 2 và 5 (tối thiểu 5 bài/chương), trong đó phần nộp làm ở nhà chiếm <strong>tối đa 50% điểm</strong> và phần trình bày/vấn đáp trực tiếp trên lớp chiếm <strong>ít nhất 50% điểm</strong>. Hãy làm 7 bài dưới đây như một tờ bài tập nộp thật: ghi rõ từng bước biến đổi để lên bảng giải thích được mà không cần nhìn phao.</p>

<ol>
  <li><strong>[Bài 1 · Cơ bản · Rosen 2.1 · FLM 2.1 — Tập hợp, Tập luỹ thừa &amp; Tích Descartes]</strong><br>
  Cho <code>A = {∅, {∅}, {1, 1, 2}, 2}</code>, <code>C = {a, b}</code> và <code>D = {1, 2, 3}</code>.
  <ul>
    <li><strong>(a)</strong> Tìm lực lượng <code>|A|</code>, lực lượng tập luỹ thừa <code>|P(A)|</code>, số tập con thực sự của <code>A</code> và số tập con thực sự khác rỗng của <code>A</code>.</li>
    <li><strong>(b)</strong> Xác định Đúng/Sai cho từng phát biểu sau (mỗi câu giải thích đúng 1 dòng): (i) <code>∅ ∈ A</code>, (ii) <code>∅ ⊆ A</code>, (iii) <code>{∅} ∈ A</code>, (iv) <code>{∅} ⊆ A</code>, (v) <code>{1, 2} ⊆ A</code>, (vi) <code>{{1, 2}, 2} ⊆ A</code>.</li>
    <li><strong>(c)</strong> Tính và so sánh <code>|P(C) × P(D)|</code> với <code>|P(C × D)|</code>.</li>
    <li><strong>(d)</strong> Giả sử hai tập hữu hạn <code>M</code> và <code>N</code> thoả mãn <code>|N| = |M| + 1</code> và <code>|M × N| = 132</code>. Tìm <code>|M|</code>, <code>|N|</code> và <code>|P(M)|</code>.</li>
  </ul>
  </li>

  <li><strong>[Bài 2 · Cơ bản–Trung bình · Rosen 2.2 · FLM 2.2 — Chuỗi bit, Phép toán tập hợp &amp; Đẳng thức]</strong><br>
  Cho tập vũ trụ có thứ tự <code>U = {0, 1, 2, 3, 4, 5, 6, 7, 8, 9}</code> (chú ý: đánh số bắt đầu từ <code>0</code> giống bẫy đề FE!). Hai tập con <code>P</code> và <code>Q</code> được biểu diễn bởi hai chuỗi 10 bit: <code>P = 1011010010</code> và <code>Q = 0110110100</code>.
  <ul>
    <li><strong>(a)</strong> Tìm cả chuỗi 10 bit LẪN tập hợp liệt kê tường minh của <code>P ∪ Q</code>, <code>P ∩ Q</code>, <code>P − Q</code>, <code>P ⊕ Q</code> và <code>Pᶜ</code>.</li>
    <li><strong>(b)</strong> Hãy chỉ ra một tập con <code>R ⊆ U</code> có đúng <code>|R| = 3</code> phần tử sao cho <code>R</code> và <code>P</code> <strong>rời nhau (disjoint)</strong> nhưng <code>R</code> <strong>KHÔNG</strong> phải là phần bù của <code>P</code>.</li>
    <li><strong>(c)</strong> Chứng minh đẳng thức <code>(A − B) ∪ (A ∩ B) = A</code> từng bước bằng bảng luật Rosen 2.2 Table 1 (ghi rõ tên luật ở mỗi dòng).</li>
    <li><strong>(d)</strong> Bác bỏ khẳng định <code>(A ∪ B) − C = A ∪ (B − C)</code> bằng bảng thành viên (membership table) VÀ đưa ra một phản ví dụ cụ thể với các tập nhỏ <code>A, B, C</code>.</li>
  </ul>
  </li>

  <li><strong>[Bài 3 · Trung bình · Rosen 2.2 · FLM 2.2 — Nguyên lý bao hàm – loại trừ &amp; 8 miền Venn]</strong><br>
  <ul>
    <li><strong>(a)</strong> Có bao nhiêu số nguyên dương trong <code>{1, 2, …, 420}</code> chia hết cho <code>6</code>, <code>10</code> hoặc <code>15</code>? Viết rõ từng số hạng trong công thức bao hàm – loại trừ 3 tập.</li>
    <li><strong>(b)</strong> Trong một khảo sát giả định với <code>150</code> sinh viên Kỹ thuật phần mềm FPTU, có <code>82</code> bạn luyện Node.js (<code>N</code>), <code>68</code> bạn luyện Spring Boot (<code>S</code>) và <code>54</code> bạn luyện PostgreSQL (<code>P</code>). Biết có <code>26</code> bạn luyện cả Node.js lẫn Spring Boot, <code>22</code> bạn luyện cả Node.js lẫn PostgreSQL, <code>18</code> bạn luyện cả Spring Boot lẫn PostgreSQL, và <code>9</code> bạn luyện cả ba. Tính: (i) số bạn luyện ít nhất một công nghệ, (ii) số bạn không luyện công nghệ nào, (iii) số bạn <em>chỉ</em> luyện Node.js, và (iv) số bạn luyện <em>đúng hai</em> công nghệ. Tự kiểm lại tổng đủ 8 miền Venn rời nhau phải bằng <code>150</code>.</li>
  </ul>
  </li>

  <li><strong>[Bài 4 · Trung bình–Khá · Rosen 2.3 · FLM 2.3 — Hàm số, Song ánh, Hàm ngược &amp; Sàn/Trần]</strong><br>
  <ul>
    <li><strong>(a)</strong> Chỉ ĐÚNG MỘT quy tắc trong bốn quy tắc sau là hàm hợp lệ (nhớ rằng FLM bỏ hàm bộ phận — partial functions). Giải thích vì sao ba quy tắc kia hỏng:<br>
    (i) <code>f : ℝ → ℝ, f(x) = √(x − 1)</code> &nbsp;·&nbsp; (ii) <code>f : ℤ → ℝ, f(x) = 1 / (x<sup>2</sup> − 5)</code> &nbsp;·&nbsp; (iii) <code>f : ℝ → ℝ, f(x) = 1 / (x<sup>2</sup> − 5)</code> &nbsp;·&nbsp; (iv) <code>f : ℝ → ℝ, f(x) = ±√(x<sup>2</sup> + 1)</code>.</li>
    <li><strong>(b)</strong> Với quy ước Rosen <code>ℕ = {0, 1, 2, …}</code>, xét hàm <code>h : ℤ → ℕ</code> xác định bởi <code>h(n) = −2n</code> nếu <code>n ≤ 0</code> và <code>h(n) = 2n − 1</code> nếu <code>n &gt; 0</code>. Hỏi <code>h</code> có đơn ánh (one-to-one), toàn ánh (onto), song ánh (bijective) không? Nếu đổi nhánh thứ hai thành <code>2n + 1</code> thì kết luận thay đổi ra sao?</li>
    <li><strong>(c)</strong> Cho <code>ℝ<sub>+</sub> = {x ∈ ℝ | x &gt; 0}</code> và hàm <code>g : ℝ<sub>+</sub> → ℝ<sub>+</sub></code> với <code>g(x) = x<sup>2</sup> + 6x</code>. Tìm công thức tường minh của hàm ngược <code>g<sup>−1</sup>(y)</code> và tính <code>g<sup>−1</sup>(16)</code>.</li>
    <li><strong>(d)</strong> Cho <code>f(x) = ⌊x / 2⌋</code> và <code>g(x) = ⌈x / 3⌉</code>, tính <code>(f ∘ g)(2025)</code>, <code>(g ∘ f)(2025)</code> và <code>⌈⌊−3.4⌋ / 3⌉</code>. Sau đó giải hai bài đóng gói dữ liệu: (1) cần tối thiểu bao nhiêu gói tin <code>64</code> byte để gửi tệp <code>1500</code> byte? (2) một đường truyền tốc độ <code>410,000</code> bit/giây truyền được tối đa bao nhiêu khung <em>nguyên vẹn</em> <code>8,000</code> bit trong <code>15</code> giây?</li>
  </ul>
  </li>

  <li><strong>[Bài 5 · Trung bình–Khá · Rosen 2.4 · FLM 2.4 — Dãy, Công thức đóng, Tổng vô hạn &amp; Tổng lồng nhau]</strong><br>
  <ul>
    <li><strong>(a)</strong> Nhận diện dãy <code>7, 11, 15, 19, …</code> (đánh số từ <code>n = 1</code>), tìm số hạng <code>a<sub>20</sub></code>, và tính tổng <code>Σ<sub>k=5..30</sub> (4k − 3)</code> bằng công thức đóng (không bấm cộng tay 26 số!).</li>
    <li><strong>(b)</strong> Tính tổng cấp số nhân hữu hạn <code>Σ<sub>k=2..9</sub> 3 · 2<sup>k</sup></code>, rồi kiểm điều kiện hội tụ (<code>|r| &lt; 1</code>) và tính hai tổng vô hạn: <code>Σ<sub>k=1..∞</sub> 5 · (1 / 4)<sup>k</sup></code> và <code>Σ<sub>k=1..∞</sub> k · (1 / 3)<sup>k−1</sup></code> (ghi cả phân số tối giản lẫn số thập phân làm tròn 4 chữ số).</li>
    <li><strong>(c)</strong> Tính hai tổng lồng nhau: tổng tam giác <code>Σ<sub>i=1..8</sub> Σ<sub>j=i..8</sub> (2i − 1)</code> và tổng trên hai tập độc lập <code>Σ<sub>i∈S</sub> Σ<sub>j∈T</sub> (i + 1) · j</code> với <code>S = {1, 2, 4, 5}</code> và <code>T = {3, 6, 9}</code>.</li>
  </ul>
  </li>

  <li><strong>[Bài 6 · Tổng hợp · Đề đọc dài TIẾNG ANH chuẩn Assignment/FE · Rosen 2.1 + 2.2 + 2.3 + 2.4]</strong><br>
  <em>Tập đọc thẳng đề tiếng Anh dài như đi thi thật (tình huống backend giả định cho <code>cuongthai.com</code> — bảng giải mã từ khoá đặt ngay bên dưới):</em><br>
  An API gateway manages an ordered universal set of eight permissions <code>U = {p0, p1, p2, p3, p4, p5, p6, p7}</code>. Two service roles, <code>R<sub>1</sub></code> and <code>R<sub>2</sub></code>, are stored as 8-bit strings: <code>R<sub>1</sub> = 11010100</code> and <code>R<sub>2</sub> = 10110010</code>.
  <ul>
    <li><strong>(1)</strong> Using bitwise operations, determine the bit string and explicit elements of <code>R<sub>1</sub> ∩ R<sub>2</sub></code> and <code>R<sub>1</sub> ⊕ R<sub>2</sub></code>, and compute the cardinality of the power set <code>|P(R<sub>1</sub> ∩ R<sub>2</sub>)|</code>.</li>
    <li><strong>(2)</strong> Requests are sharded across seven cache buckets indexed by <code>ℤ<sub>7</sub> = {0, 1, 2, 3, 4, 5, 6}</code> using the mapping <code>h : ℤ<sub>7</sub> → ℤ<sub>7</sub></code> defined by <code>h(k) = (3k + 2) mod 7</code>. Determine whether <code>h</code> is a bijection, and if so, find <code>h<sup>−1</sup>(4)</code>.</li>
    <li><strong>(3)</strong> An audit worker processes at most <code>25</code> log entries per batch. What is the minimum number of batches required to process <code>312</code> log entries?</li>
    <li><strong>(4)</strong> A conflict-checker inspects every unordered pair of distinct firewall rules using the nested pseudocode loop <code>for i := 1 to n</code>, <code>for j := i + 1 to n</code>, <code>check(i, j)</code>. Express the exact total number of calls to <code>check(i, j)</code> as a summation, derive its closed form in terms of <code>n</code>, and evaluate it for <code>n = 40</code>.</li>
  </ul>
  </li>

  <li><strong>[Bài 7 · Tổng hợp nâng cao · Mức câu khó FE / ABET a2 · Rosen 2.1 + 2.3 + 2.4]</strong><br>
  <ul>
    <li><strong>(a)</strong> Xét dãy số nguyên <code>a<sub>1</sub>, a<sub>2</sub>, a<sub>3</sub>, …</code> chia thành các khối sao cho khối thứ <code>k</code> (<code>k = 1, 2, 3, …</code>) có độ dài <code>k</code> và mọi phần tử trong khối thứ <code>k</code> đều bằng <code>k mod 3</code> — dãy mở đầu là <code>1, 2, 2, 0, 0, 0, 1, 1, 1, 1, …</code>. Dùng tổng số tam giác <code>T(m) = Σ<sub>i=1..m</sub> i = m(m + 1) / 2</code> để tìm chính xác <code>a<sub>100</sub></code> và <code>a<sub>250</sub></code>.</li>
    <li><strong>(b)</strong> Cho <code>X = {∅, {∅}, {1, 2}, {2, 1}, 3}</code> và <code>Y = {a, {b, b}, c, a}</code>. Hãy xác định cẩn thận <code>|X|</code> và <code>|Y|</code> trước, rồi tính: (i) tổng số hàm từ <code>Y</code> vào <code>X</code>, (ii) số đơn ánh (one-to-one functions) từ <code>Y</code> vào <code>X</code>, và (iii) số đơn ánh từ <code>X</code> vào <code>Y</code> (giải thích vì sao!).</li>
  </ul>
  </li>
</ol>

<p><strong>Bảng giải mã từ khoá tiếng Anh trong Bài 6 (mẹo đọc đề thi nhanh cho người yếu tiếng Anh):</strong></p>
<table>
  <thead>
    <tr><th>Cụm tiếng Anh trong Bài 6</th><th>Nghĩa toán học chính xác</th><th>Áp công cụ nào ngay lập tức?</th></tr>
  </thead>
  <tbody>
    <tr><td><code>ordered universal set</code> / <code>8-bit strings</code></td><td>Tập vũ trụ có thứ tự / chuỗi 8 bit</td><td>Xếp thẳng hàng 8 vị trí <code>p0..p7</code>, dùng AND / XOR từng bit</td></tr>
    <tr><td><code>cardinality of the power set</code></td><td>Lực lượng tập luỹ thừa <code>|P(…)|</code></td><td>Đếm số bit <code>1</code> được <code>k</code>, kết quả là <code>2<sup>k</sup></code></td></tr>
    <tr><td><code>mapping … bijection … h<sup>−1</sup>(4)</code></td><td>Ánh xạ … song ánh … nghịch đảo tại 4</td><td>Tính bảng 7 giá trị <code>k = 0..6</code>, tìm <code>k</code> sao cho <code>h(k) = 4</code></td></tr>
    <tr><td><code>at most 25 … minimum number of batches</code></td><td>Tối đa 25 mục/lô … cần tối thiểu bao nhiêu lô</td><td>Hàm trần <code>⌈312 / 25⌉</code> (dư dù 1 mục vẫn thêm 1 lô!)</td></tr>
    <tr><td><code>unordered pair of distinct … closed form</code></td><td>Cặp không thứ tự hai phần tử khác nhau … công thức đóng</td><td>Tổng tam giác <code>Σ<sub>i=1..n−1</sub> (n − i) = n(n − 1) / 2</code></td></tr>
  </tbody>
</table>

<p><strong>Mã Python khởi đầu để tự kiểm bài (lưu thành tệp <code>01-khoi-dau-lab2.py</code>):</strong> Sau khi tính tay xong trên giấy, dùng bộ hàm thư viện chuẩn gọn nhẹ dưới đây để kiểm lại từng đáp số. Mở terminal chạy <code>python3 01-khoi-dau-lab2.py</code> (macOS/Linux) hoặc <code>py 01-khoi-dau-lab2.py</code> (Windows):</p>

<pre><code class="language-python">import math


def bit_encode(universe, subset):
    bits = []
    for item in universe:
        bits.append("1" if item in subset else "0")
    return "".join(bits)


def bit_decode(universe, bitstring):
    return [item for item, b in zip(universe, bitstring) if b == "1"]


def inclusion_exclusion_3(a, b, c, ab, ac, bc, abc):
    return a + b + c - ab - ac - bc + abc


def classify_function(domain, codomain, mapping):
    outputs = [mapping[x] for x in domain]
    is_one_to_one = len(set(outputs)) == len(domain)
    is_onto = set(outputs) == set(codomain)
    return is_one_to_one, is_onto, (is_one_to_one and is_onto)


# Tự kiểm nhanh trên ví dụ nhỏ trước khi kiểm 7 bài tập của bạn
U_demo = [0, 1, 2, 3]
bits_demo = bit_encode(U_demo, {0, 2, 3})
assert bits_demo == "1011"
assert bit_decode(U_demo, bits_demo) == [0, 2, 3]
assert inclusion_exclusion_3(10, 12, 8, 4, 3, 2, 1) == 22

demo_map = {0: 1, 1: 2, 2: 0}
inj, surj, bij = classify_function({0, 1, 2}, {0, 1, 2}, demo_map)
assert (inj, surj, bij) == (True, True, True)

print("Starter check passed!")
print(f"Demo bit_encode({{0, 2, 3}}) = {bits_demo}")
print(f"Demo inclusion_exclusion_3   = {inclusion_exclusion_3(10, 12, 8, 4, 3, 2, 1)}")
print(f"Demo classify_function       = one-to-one:{inj}, onto:{surj}, bijection:{bij}")
print(f"Demo ceil(100 / 8)           = {math.ceil(100 / 8)}")</code></pre>
<div class="out">Starter check passed!
Demo bit_encode({0, 2, 3}) = 1011
Demo inclusion_exclusion_3   = 22
Demo classify_function       = one-to-one:True, onto:True, bijection:True
Demo ceil(100 / 8)           = 13</div>

<h3>3. Gợi ý theo 3 bậc (chỉ xem khi thật sự kẹt)</h3>
<p>Đừng lướt thẳng xuống lời giải! Hãy đọc <strong>Bậc 1</strong> trước để có hướng đi; chỉ đọc sang <strong>Bậc 2</strong> hoặc <strong>Bậc 3</strong> khi vẫn bí ở một câu cụ thể.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Bậc 1 · Hướng nghĩ</span><span class="lz-v"><strong>Bài 1:</strong> Gộp phần tử trùng trong từng cặp ngoặc nhọn trước rồi mới đếm dấu phẩy cấp ngoài cùng. <strong>Bài 2:</strong> Xếp thẳng hàng chỉ số <code>0..9</code>; luôn đổi <code>A − B</code> thành <code>A ∩ Bᶜ</code> trước khi dùng Table 1. <strong>Bài 3:</strong> Vẽ 3 vòng tròn Venn và điền lõi giao ba <code>N ∩ S ∩ P</code> ĐẦU TIÊN. <strong>Bài 4:</strong> Thử xem mẫu có bằng 0 trên <em>đúng miền đã cho</em> không; ghép bình phương đủ cho <code>g(x)</code>. <strong>Bài 5:</strong> Đếm số hạng bằng <code>n − m + 1</code> và tính tổng trong trước. <strong>Bài 6–7:</strong> Tách từng ý độc lập; với dãy chia khối, kẹp vị trí mục tiêu giữa hai số tam giác <code>T(m)</code> liên tiếp.</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 2 · Công thức &amp; Bẫy</span><span class="lz-v"><strong>Bài 1(c):</strong> <code>|P(C) × P(D)| = 2<sup>|C|+|D|</sup></code> còn <code>|P(C × D)| = 2<sup>|C|·|D|</sup></code>. <strong>Bài 3(a):</strong> Kiểm cả bốn số <code>lcm(6, 10)</code>, <code>lcm(6, 15)</code>, <code>lcm(10, 15)</code> và <code>lcm(6, 10, 15)</code> — bất ngờ là cả bốn đều bằng <code>30</code>! <strong>Bài 4(c):</strong> <code>x<sup>2</sup> + 6x = (x + 3)<sup>2</sup> − 9</code>, lấy căn dương vì <code>x &gt; 0</code>. <strong>Bài 5(b):</strong> Tổng vô hạn thứ nhất bắt đầu từ <code>k = 1</code>, nên số hạng đầu là <code>5 · (1/4) = 5/4</code>, KHÔNG phải <code>5</code>! <strong>Bài 7(b):</strong> Nhớ <code>{1, 2} = {2, 1}</code> và <code>{b, b} = {b}</code>, nên <code>|X| = 4</code> và <code>|Y| = 3</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 3 · Khung sát lời giải</span><span class="lz-v"><strong>Bài 2(c):</strong> <code>(A − B) ∪ (A ∩ B) = (A ∩ Bᶜ) ∪ (A ∩ B)</code> (Hiệu) <code>= A ∩ (Bᶜ ∪ B)</code> (Phân phối) <code>= A ∩ U</code> (Phần bù) <code>= A</code> (Đồng nhất). <strong>Bài 2(d):</strong> Thử dòng <code>(A, B, C) = (1, 0, 1)</code> → <code>VT = 0</code>, <code>VP = 1</code>! <strong>Bài 5(c):</strong> Tổng trong <code>Σ<sub>j=i..8</sub> (2i − 1) = (9 − i)(2i − 1) = −2i<sup>2</sup> + 19i − 9</code>, rồi thay công thức <code>Σi<sup>2</sup></code> và <code>Σi</code>. <strong>Bài 7(a):</strong> Tính <code>T(13) = 91</code>, <code>T(14) = 105</code> cho vị trí <code>100</code>; tính <code>T(21) = 231</code>, <code>T(22) = 253</code> cho vị trí <code>250</code>.</span></div>
</div>

<h3>4. Bảng tiêu chí chấm điểm — Rubric (thang 10, đúng quy chế FLM)</h3>
<p>Chương 2 thuộc phạm vi đánh giá của <strong>Assignment 1</strong> (FLM Chương 1, 2, 5) và <strong>Progress Test 1</strong>. Nhớ quy chế Assignment của syllabus MAD101: <strong>phần làm ở nhà chiếm tối đa 50% (5.0 điểm)</strong> và <strong>phần đánh giá/trình bày trên lớp chiếm ít nhất 50% (5.0 điểm)</strong>. Hãy tự chấm thẳng tay 7 bài tập Chương 2 theo bảng dưới trước khi nộp bài:</p>

<table>
  <thead>
    <tr><th>Hạng mục</th><th>Tiêu chí đánh giá</th><th>Điểm tối đa</th><th>Mức đạt điểm trọn vẹn</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Phần A · Ở nhà (≤ 50%)</strong></td><td>Bài 1–3: Tập hợp, chuỗi bit, đẳng thức &amp; bao hàm – loại trừ</td><td>2.0</td><td>Gộp trùng chính xác; ghi đủ tên luật Table 1 từng dòng; có phản ví dụ đúng; đủ 8 miền Venn cộng đúng <code>150</code>.</td></tr>
    <tr><td><strong>Phần A · Ở nhà (≤ 50%)</strong></td><td>Bài 4–5: Hàm số, hàm ngược, sàn/trần &amp; tổng dạng đóng</td><td>2.0</td><td>Kiểm miền rõ ràng; biến đổi hàm ngược đúng dấu căn; kiểm <code>|r| &lt; 1</code>; giải bằng công thức đóng (không cộng tay).</td></tr>
    <tr><td><strong>Phần A · Ở nhà (≤ 50%)</strong></td><td>Bài 6–7: Đề tiếng Anh tổng hợp &amp; tệp Python tự kiểm</td><td>1.0</td><td>Giải mã đúng mọi từ khoá tiếng Anh; script Python chạy sạch không lỗi và khớp từng đáp số tính tay.</td></tr>
    <tr><td><strong>Phần B · Trên lớp (≥ 50%)</strong></td><td>Lên bảng giải trực tiếp 1–2 bài giảng viên chỉ định</td><td>3.0</td><td>Tự viết lại chuỗi biến đổi không nhìn phao, giải thích được VÌ SAO dùng công thức đó, không dính bẫy.</td></tr>
    <tr><td><strong>Phần B · Trên lớp (≥ 50%)</strong></td><td>Vấn đáp biến thể ("nếu đổi miền / đổi cận / đổi thứ tự thì sao?")</td><td>2.0</td><td>Phản xạ chuẩn khi thầy đổi <code>ℤ → ℝ</code>, đổi <code>k = 1</code> thành <code>k = 0</code>, hay đảo <code>f ∘ g</code> thành <code>g ∘ f</code>.</td></tr>
    <tr><td><strong>Tổng cộng</strong></td><td><strong>Điểm Bài tập Chương 2</strong></td><td><strong>10.0</strong></td><td><strong>Đạt ≥ 8.0 là bạn đủ lực vượt êm CLO2 trong PT1!</strong></td></tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Mọi phép tính dưới đây đều đã được kiểm độc lập bằng Python 3 thư viện chuẩn — hãy so từng dòng với bài làm trên giấy và khoanh đỏ bất kỳ chiếc bẫy nào từng khiến bạn trượt.</p>

<p><strong>Lời giải Bài 1 (Rosen 2.1):</strong></p>
<ul>
  <li><strong>(a)</strong> Gộp phần tử lặp trong <code>{1, 1, 2} = {1, 2}</code>, ta có <code>A = {∅, {∅}, {1, 2}, 2}</code> gồm bốn phần tử phân biệt: <strong><code>|A| = 4</code></strong>. Suy ra <strong><code>|P(A)| = 2<sup>4</sup> = 16</code></strong>, số tập con thực sự = <code>16 − 1 =</code> <strong><code>15</code></strong>, số tập con thực sự khác rỗng = <code>16 − 2 =</code> <strong><code>14</code></strong>.</li>
  <li><strong>(b)</strong> (i) <code>∅ ∈ A</code> là <strong>Đúng</strong> (<code>∅</code> nằm ngay vị trí đầu tiên của <code>A</code>). (ii) <code>∅ ⊆ A</code> là <strong>Đúng</strong> (Định lý 1: tập rỗng là tập con của mọi tập). (iii) <code>{∅} ∈ A</code> là <strong>Đúng</strong> (là phần tử thứ hai của <code>A</code>). (iv) <code>{∅} ⊆ A</code> là <strong>Đúng</strong> (phần tử duy nhất <code>∅</code> của nó thuộc <code>A</code>). (v) <code>{1, 2} ⊆ A</code> là <strong>Sai</strong> (vì <code>1 ∉ A</code> — <code>{1, 2}</code> là một <em>phần tử</em> của <code>A</code>, không phải tập con!). (vi) <code>{{1, 2}, 2} ⊆ A</code> là <strong>Đúng</strong> (vì cả <code>{1, 2} ∈ A</code> và <code>2 ∈ A</code>).</li>
  <li><strong>(c)</strong> Với <code>|C| = 2, |D| = 3</code>: <code>|P(C) × P(D)| = 2<sup>2</sup> · 2<sup>3</sup> = 4 · 8 =</code> <strong><code>32</code></strong>, trong khi <code>|P(C × D)| = 2<sup>|C|·|D|</sup> = 2<sup>6</sup> =</code> <strong><code>64</code></strong>. Thấy ngay <code>|P(C × D)|</code> lớn gấp đôi!</li>
  <li><strong>(d)</strong> Đặt <code>n = |M| ≥ 0</code>. Ta có <code>n(n + 1) = 132</code>. Vì <code>11 × 12 = 132</code> nên <strong><code>|M| = 11</code></strong>, <strong><code>|N| = 12</code></strong> và <strong><code>|P(M)| = 2<sup>11</sup> = 2048</code></strong>.</li>
</ul>

<p><strong>Lời giải Bài 2 (Rosen 2.2):</strong></p>
<ul>
  <li><strong>(a)</strong> Xếp thẳng vị trí <code>0, 1, 2, 3, 4, 5, 6, 7, 8, 9</code> với <code>P = 1011010010</code> (<code>{0, 2, 3, 5, 8}</code>) và <code>Q = 0110110100</code> (<code>{1, 2, 4, 5, 7}</code>):<br>
  <code>P ∪ Q</code> (OR) = <strong><code>1111110110</code></strong> → <strong><code>{0, 1, 2, 3, 4, 5, 7, 8}</code></strong>.<br>
  <code>P ∩ Q</code> (AND) = <strong><code>0010010000</code></strong> → <strong><code>{2, 5}</code></strong>.<br>
  <code>P − Q</code> (AND-NOT) = <strong><code>1001000010</code></strong> → <strong><code>{0, 3, 8}</code></strong>.<br>
  <code>P ⊕ Q</code> (XOR) = <strong><code>1101100110</code></strong> → <strong><code>{0, 1, 3, 4, 7, 8}</code></strong>.<br>
  <code>Pᶜ</code> (NOT) = <strong><code>0100101101</code></strong> → <strong><code>{1, 4, 6, 7, 9}</code></strong>.</li>
  <li><strong>(b)</strong> Mọi tập con thực sự 3 phần tử của <code>Pᶜ = {1, 4, 6, 7, 9}</code> đều hợp lệ — ví dụ <strong><code>R = {1, 6, 9}</code></strong>. Kiểm đủ hai điều kiện: <code>R ∩ P = ∅</code> (rời nhau) VÀ <code>R ≠ Pᶜ</code> (thiếu <code>4</code> và <code>7</code>).</li>
  <li><strong>(c)</strong> Biến đổi đại số theo Rosen 2.2 Table 1:<br>
  <code>(A − B) ∪ (A ∩ B)</code><br>
  <code>= (A ∩ Bᶜ) ∪ (A ∩ B)</code> &nbsp; <em>(Đẳng thức phép hiệu — Difference identity)</em><br>
  <code>= A ∩ (Bᶜ ∪ B)</code> &nbsp; <em>(Luật phân phối — Distributive law)</em><br>
  <code>= A ∩ U</code> &nbsp; <em>(Luật phần bù — Complement law)</em><br>
  <code>= A</code> &nbsp; <em>(Luật đồng nhất — Identity law)</em>. <strong>Điều phải chứng minh.</strong></li>
  <li><strong>(d)</strong> Trong bảng thành viên 8 dòng của <code>(A, B, C)</code>, kiểm hai dòng <code>(1, 0, 1)</code> và <code>(1, 1, 1)</code>: tại dòng <code>(1, 0, 1)</code>, <code>A ∪ B = 1</code> nên vế trái <code>(A ∪ B) − C = 1 − 1 = 0</code>, còn <code>B − C = 0</code> nên vế phải <code>A ∪ (B − C) = 1 ∪ 0 = 1</code>! Do <code>0 ≠ 1</code>, đẳng thức <strong>Sai</strong>. Phản ví dụ cụ thể: <strong><code>A = {1}, B = {2}, C = {1}</code></strong> cho vế trái <code>(A ∪ B) − C = {2}</code> còn vế phải <code>A ∪ (B − C) = {1, 2}</code>.</li>
</ul>

<p><strong>Lời giải Bài 3 (Rosen 2.2):</strong></p>
<ul>
  <li><strong>(a)</strong> Gọi <code>D<sub>k</sub></code> là tập các bội của <code>k</code> trong <code>{1, …, 420}</code>. Tập đơn: <code>|D<sub>6</sub>| = ⌊420/6⌋ = 70</code>, <code>|D<sub>10</sub>| = ⌊420/10⌋ = 42</code>, <code>|D<sub>15</sub>| = ⌊420/15⌋ = 28</code>. Giao cặp và giao ba: <code>lcm(6, 10) = lcm(6, 15) = lcm(10, 15) = lcm(6, 10, 15) = 30</code>, nên cả bốn phần giao đều có kích thước <code>|D<sub>30</sub>| = ⌊420/30⌋ = 14</code>! Thay vào công thức 3 tập:<br>
  <code>|D<sub>6</sub> ∪ D<sub>10</sub> ∪ D<sub>15</sub>| = 70 + 42 + 28 − 14 − 14 − 14 + 14 =</code> <strong><code>112</code></strong>.</li>
  <li><strong>(b)</strong> (i) Luyện ít nhất một công nghệ: <code>|N ∪ S ∪ P| = 82 + 68 + 54 − 26 − 22 − 18 + 9 =</code> <strong><code>147</code></strong>. (ii) Không luyện công nghệ nào: <code>150 − 147 =</code> <strong><code>3</code></strong>. (iii) Tính 3 miền giao đúng 2 tập trước: <code>chỉ N&amp;S = 26 − 9 = 17</code>, <code>chỉ N&amp;P = 22 − 9 = 13</code>, <code>chỉ S&amp;P = 18 − 9 = 9</code>. Suy ra <em>chỉ Node.js</em> = <code>82 − 17 − 13 − 9 =</code> <strong><code>43</code></strong> (tương tự <code>chỉ Spring = 68 − 17 − 9 − 9 = 33</code>, <code>chỉ PG = 54 − 13 − 9 − 9 = 23</code>). (iv) <em>Đúng hai công nghệ</em> = <code>17 + 13 + 9 =</code> <strong><code>39</code></strong>. Tự kiểm tổng cả 8 miền Venn: <code>43 + 33 + 23 + 17 + 13 + 9 + 9 + 3 = 150</code> khớp tuyệt đối!</li>
</ul>

<pre><code class="language-python">import itertools
import math

# --- Kiểm Bài 1: Tập hợp, Tập luỹ thừa, Tích Descartes ---
empty = frozenset()
A = {empty, frozenset({empty}), frozenset({1, 2}), 2}
assert len(A) == 4
power_size = 2 ** len(A)
proper_subsets = power_size - 1
nonempty_proper = power_size - 2

checks_ex1 = [
    ("empty in A", empty in A),
    ("empty subset A", empty.issubset(A)),
    ("{empty} in A", frozenset({empty}) in A),
    ("{empty} subset A", {empty}.issubset(A)),
    ("{1, 2} subset A", {1, 2}.issubset(A)),
    ("{{1, 2}, 2} subset A", {frozenset({1, 2}), 2}.issubset(A)),
]

C = {"a", "b"}
D = {1, 2, 3}
card_PC_x_PD = (2 ** len(C)) * (2 ** len(D))
card_P_CxD = 2 ** (len(C) * len(D))

# Giải |M| * (|M| + 1) = 132
m_sol = [n for n in range(1, 50) if n * (n + 1) == 132][0]
n_sol = m_sol + 1
pm_size = 2 ** m_sol

print("=== Exercise 1 ===")
print(f"|A| = {len(A)}, |P(A)| = {power_size}, proper = {proper_subsets}, non-empty proper = {nonempty_proper}")
for label, val in checks_ex1:
    print(f"  {label:22s}: {val}")
print(f"|P(C) x P(D)| = {card_PC_x_PD}, |P(C x D)| = {card_P_CxD}")
print(f"|M| = {m_sol}, |N| = {n_sol}, |P(M)| = {pm_size}")

# --- Kiểm Bài 2: Chuỗi bit, Phép toán tập hợp &amp; Đẳng thức ---
U = list(range(10))
p_bits = "1011010010"
q_bits = "0110110100"
p_int = int(p_bits, 2)
q_int = int(q_bits, 2)
mask = (1 &lt;&lt; len(U)) - 1


def fmt(val):
    s = f"{val:010b}"
    elems = [U[i] for i, ch in enumerate(s) if ch == "1"]
    return s, elems


u_bits, u_set = fmt(p_int | q_int)
i_bits, i_set = fmt(p_int &amp; q_int)
d_bits, d_set = fmt(p_int &amp; (~q_int &amp; mask))
x_bits, x_set = fmt(p_int ^ q_int)
c_bits, c_set = fmt(~p_int &amp; mask)

P_set = set(fmt(p_int)[1])
P_comp = set(c_set)
R_set = {1, 6, 9}
assert P_set.isdisjoint(R_set) and R_set != P_comp

# Kiểm bằng bảng thành viên
id1_ok = all(((a and not b) or (a and b)) == a for a, b in itertools.product([0, 1], repeat=2))
fail_rows = []
for a, b, c in itertools.product([0, 1], repeat=3):
    lhs = int((a or b) and not c)
    rhs = int(a or (b and not c))
    if lhs != rhs:
        fail_rows.append((a, b, c, lhs, rhs))

print("=== Exercise 2 ===")
print(f"P union Q = {u_bits} -&gt; {u_set}")
print(f"P inter Q = {i_bits} -&gt; {i_set}")
print(f"P - Q     = {d_bits} -&gt; {d_set}")
print(f"P xor Q   = {x_bits} -&gt; {x_set}")
print(f"P^c       = {c_bits} -&gt; {c_set}")
print(f"R = {sorted(R_set)} disjoint from P: {P_set.isdisjoint(R_set)}, R != P^c: {R_set != P_comp}")
print(f"(A - B) union (A inter B) = A (all 4 rows): {id1_ok}")
print(f"(A union B) - C = A union (B - C) fails at (A,B,C,LHS,RHS): {fail_rows}")

# --- Kiểm Bài 3: Bao hàm - loại trừ (Chia hết + Khảo sát 3 tập) ---
N_lim = 420
d6, d10, d15 = N_lim // 6, N_lim // 10, N_lim // 15
l6_10 = math.lcm(6, 10)
l6_15 = math.lcm(6, 15)
l10_15 = math.lcm(10, 15)
l6_10_15 = math.lcm(6, 10, 15)
ie_div = (
    d6 + d10 + d15
    - (N_lim // l6_10) - (N_lim // l6_15) - (N_lim // l10_15)
    + (N_lim // l6_10_15)
)
brute_div = sum(1 for x in range(1, N_lim + 1) if x % 6 == 0 or x % 10 == 0 or x % 15 == 0)
assert ie_div == brute_div

total_sv = 150
n_node, n_spring, n_pg = 82, 68, 54
n_ns, n_np, n_sp = 26, 22, 18
n_all3 = 9
union3 = n_node + n_spring + n_pg - n_ns - n_np - n_sp + n_all3
none3 = total_sv - union3
ns_only = n_ns - n_all3
np_only = n_np - n_all3
sp_only = n_sp - n_all3
node_only = n_node - ns_only - np_only - n_all3
spring_only = n_spring - ns_only - sp_only - n_all3
pg_only = n_pg - np_only - sp_only - n_all3
exactly_two = ns_only + np_only + sp_only
assert node_only + spring_only + pg_only + ns_only + np_only + sp_only + n_all3 + none3 == total_sv

print("=== Exercise 3 ===")
print(f"3a) |D6|={d6}, |D10|={d10}, |D15|={d15}, all pairwise/triple lcm={l6_10_15} -&gt; count={ie_div} (brute={brute_div})")
print(f"3b) |N union S union P| = {union3}, none = {none3}")
print(f"    Node only = {node_only}, Spring only = {spring_only}, PG only = {pg_only}")
print(f"    Exactly two = {ns_only} + {np_only} + {sp_only} = {exactly_two}, sum of 8 Venn regions = {total_sv}")</code></pre>
<div class="out">=== Exercise 1 ===
|A| = 4, |P(A)| = 16, proper = 15, non-empty proper = 14
  empty in A            : True
  empty subset A        : True
  {empty} in A          : True
  {empty} subset A      : True
  {1, 2} subset A       : False
  {{1, 2}, 2} subset A  : True
|P(C) x P(D)| = 32, |P(C x D)| = 64
|M| = 11, |N| = 12, |P(M)| = 2048
=== Exercise 2 ===
P union Q = 1111110110 -&gt; [0, 1, 2, 3, 4, 5, 7, 8]
P inter Q = 0010010000 -&gt; [2, 5]
P - Q     = 1001000010 -&gt; [0, 3, 8]
P xor Q   = 1101100110 -&gt; [0, 1, 3, 4, 7, 8]
P^c       = 0100101101 -&gt; [1, 4, 6, 7, 9]
R = [1, 6, 9] disjoint from P: True, R != P^c: True
(A - B) union (A inter B) = A (all 4 rows): True
(A union B) - C = A union (B - C) fails at (A,B,C,LHS,RHS): [(1, 0, 1, 0, 1), (1, 1, 1, 0, 1)]
=== Exercise 3 ===
3a) |D6|=70, |D10|=42, |D15|=28, all pairwise/triple lcm=30 -&gt; count=112 (brute=112)
3b) |N union S union P| = 147, none = 3
    Node only = 43, Spring only = 33, PG only = 23
    Exactly two = 17 + 13 + 9 = 39, sum of 8 Venn regions = 150</div>

<p><strong>Lời giải Bài 4 (Rosen 2.3):</strong></p>
<ul>
  <li><strong>(a)</strong> Chỉ có <strong>(ii) <code>f : ℤ → ℝ, f(x) = 1 / (x<sup>2</sup> − 5)</code></strong> là hàm hợp lệ! Vì phương trình <code>x<sup>2</sup> = 5</code> KHÔNG có nghiệm nguyên (<code>±√5 ∉ ℤ</code>), nên mẫu không bao giờ bằng 0 trên <code>ℤ</code>. Ngược lại, (i) vô nghĩa khi <code>x &lt; 1</code>, (iii) chia cho 0 tại <code>x = ±√5 ∈ ℝ</code>, còn (iv) gán HAI ảnh (<code>+</code> và <code>−</code>) cho mỗi <code>x</code>.</li>
  <li><strong>(b)</strong> Nhánh <code>n ≤ 0</code> cho dãy số tự nhiên chẵn <code>0, 2, 4, 6, …</code> (mỗi số đúng một lần); nhánh <code>n &gt; 0</code> cho dãy số tự nhiên lẻ <code>1, 3, 5, 7, …</code> (mỗi số đúng một lần). Hai nhánh không bao giờ đụng nhau và phủ kín toàn bộ <code>ℕ = {0, 1, 2, …}</code> ⇒ <code>h</code> là <strong>song ánh (vừa đơn ánh vừa toàn ánh)</strong>! Nếu đổi nhánh thứ hai thành <code>2n + 1</code> (đúng kiểu câu đề FE thật!), nhánh <code>n ≥ 1</code> chỉ cho <code>3, 5, 7, …</code> — bỏ sót số <code>1</code>, nên trở thành <strong>đơn ánh nhưng KHÔNG toàn ánh</strong>.</li>
  <li><strong>(c)</strong> Giải <code>y = x<sup>2</sup> + 6x</code> với <code>x &gt; 0</code>: cộng <code>9</code> hai vế → <code>y + 9 = x<sup>2</sup> + 6x + 9 = (x + 3)<sup>2</sup></code> → <code>x + 3 = √(y + 9)</code> (lấy căn dương vì <code>x + 3 &gt; 3 &gt; 0</code>) → <strong><code>g<sup>−1</sup>(y) = √(y + 9) − 3</code></strong>. Tại <code>y = 16</code>: <code>g<sup>−1</sup>(16) = √25 − 3 = 5 − 3 =</code> <strong><code>2</code></strong> (tự kiểm: <code>g(2) = 4 + 12 = 16</code>).</li>
  <li><strong>(d)</strong> Luôn tính hợp thành từ PHẢI sang TRÁI:<br>
  <code>(f ∘ g)(2025) = f(⌈2025 / 3⌉) = f(675) = ⌊675 / 2⌋ =</code> <strong><code>337</code></strong>.<br>
  <code>(g ∘ f)(2025) = g(⌊2025 / 2⌋) = g(1012) = ⌈1012 / 3⌉ = ⌈337.3333…⌉ =</code> <strong><code>338</code></strong> (thấy rõ <code>f ∘ g ≠ g ∘ f</code>!).<br>
  Bẫy số âm: <code>⌊−3.4⌋ = −4</code> (KHÔNG phải <code>−3</code>!), suy ra <code>⌈⌊−3.4⌋ / 3⌉ = ⌈−4 / 3⌉ = ⌈−1.3333…⌉ =</code> <strong><code>−1</code></strong>.<br>
  Đóng gói dữ liệu: (1) số gói tin = <code>⌈1500 / 64⌉ = ⌈23.4375⌉ =</code> <strong><code>24</code> gói tin</strong>; (2) tổng bit truyền được = <code>410,000 × 15 = 6,150,000</code>, nên số khung nguyên vẹn = <code>⌊6,150,000 / 8,000⌋ = ⌊768.75⌋ =</code> <strong><code>768</code> khung</strong>.</li>
</ul>

<p><strong>Lời giải Bài 5 (Rosen 2.4):</strong></p>
<ul>
  <li><strong>(a)</strong> Hiệu hai số hạng kề nhau không đổi: <code>11 − 7 = 15 − 11 = 19 − 15 = 4</code> ⇒ <strong>cấp số cộng</strong> với <code>a<sub>1</sub> = 7, d = 4</code>, nên <code>a<sub>n</sub> = 7 + (n − 1) · 4 = 4n + 3</code>, suy ra <code>a<sub>20</sub> = 4(20) + 3 =</code> <strong><code>83</code></strong>.<br>
  Với tổng <code>Σ<sub>k=5..30</sub> (4k − 3)</code>: số số hạng <code>N = 30 − 5 + 1 = 26</code>, số hạng đầu = <code>4(5) − 3 = 17</code>, số hạng cuối = <code>4(30) − 3 = 117</code> → tổng = <code>26 · (17 + 117) / 2 = 26 · 67 =</code> <strong><code>1742</code></strong>.</li>
  <li><strong>(b)</strong> Cấp số nhân hữu hạn: <code>Σ<sub>k=2..9</sub> 3 · 2<sup>k</sup> = 3 · 2<sup>2</sup> · Σ<sub>j=0..7</sub> 2<sup>j</sup> = 12 · (2<sup>8</sup> − 1) / (2 − 1) = 12 · 255 =</code> <strong><code>3060</code></strong>.<br>
  Tổng vô hạn 1: <code>r = 1 / 4</code> thoả <code>|r| &lt; 1</code> (hội tụ). Cận dưới là <code>k = 1</code> nên số hạng đầu là <code>5 · (1/4) = 5/4</code> → tổng = <code>(5 / 4) / (1 − 1 / 4) = (5 / 4) / (3 / 4) =</code> <strong><code>5 / 3 ≈ 1.6667</code></strong>.<br>
  Tổng vô hạn 2: <code>r = 1 / 3</code> thoả <code>|r| &lt; 1</code> (hội tụ). Theo Rosen Table 2: <code>Σ<sub>k=1..∞</sub> k · r<sup>k−1</sup> = 1 / (1 − r)<sup>2</sup> = 1 / (2 / 3)<sup>2</sup> =</code> <strong><code>9 / 4 = 2.2500</code></strong>.</li>
  <li><strong>(c)</strong> Tổng lồng tam giác: cố định <code>i</code>, biến <code>j</code> chạy từ <code>i</code> tới <code>8</code> cho đúng <code>8 − i + 1 = 9 − i</code> số hạng đều bằng <code>(2i − 1)</code>:<br>
  <code>Σ<sub>i=1..8</sub> (9 − i)(2i − 1) = Σ<sub>i=1..8</sub> (−2i<sup>2</sup> + 19i − 9) = −2 · (8·9·17 / 6) + 19 · (8·9 / 2) − 9 · 8 = −2(204) + 19(36) − 72 = −408 + 684 − 72 =</code> <strong><code>204</code></strong>.<br>
  Tổng tách tích trên hai tập độc lập: <code>(Σ<sub>i∈S</sub> (i + 1)) · (Σ<sub>j∈T</sub> j) = (2 + 3 + 5 + 6) · (3 + 6 + 9) = 16 · 18 =</code> <strong><code>288</code></strong>.</li>
</ul>

<pre><code class="language-python">from fractions import Fraction
import math

# --- Kiểm Bài 4: Hàm số, Song ánh, Hàm ngược, Sàn &amp; Trần ---
denoms_zero_on_Z = [x for x in range(-100, 101) if x * x - 5 == 0]
assert len(denoms_zero_on_Z) == 0


def h(n):
    return -2 * n if n &lt;= 0 else 2 * n - 1


sample_z = list(range(-5, 6))
sample_out = [h(n) for n in sample_z]
assert len(set(sample_out)) == len(sample_z)
assert sorted(sample_out) == list(range(11))


def g(x):
    return x * x + 6 * x


def g_inv(y):
    return math.sqrt(y + 9) - 3


inv_16 = g_inv(16)
assert abs(g(inv_16) - 16) &lt; 1e-12
for test_y in [0.5, 7.0, 16.0, 40.0]:
    assert abs(g(g_inv(test_y)) - test_y) &lt; 1e-12


def f_floor(x):
    return math.floor(x / 2)


def g_ceil(x):
    return math.ceil(x / 3)


fg_2025 = f_floor(g_ceil(2025))
gf_2025 = g_ceil(f_floor(2025))
neg_floor = math.floor(-3.4)
neg_ceil = math.ceil(-3.4)
neg_nested = math.ceil(math.floor(-3.4) / 3)
packets = math.ceil(1500 / 64)
frames = math.floor((410000 * 15) / 8000)

print("=== Exercise 4 ===")
print(f"4a) Integer roots of x^2 - 5 = 0: {denoms_zero_on_Z} -&gt; f: Z -&gt; R is a valid function")
print(f"4b) h([-5..5]) = {sample_out} -&gt; sorted = {sorted(sample_out)} (bijection Z -&gt; N)")
print(f"4c) g^-1(16) = {inv_16:.4f}, g(g^-1(16)) = {g(inv_16):.4f}")
print(f"4d) (f o g)(2025) = {fg_2025}, (g o f)(2025) = {gf_2025}")
print(f"    floor(-3.4) = {neg_floor}, ceil(-3.4) = {neg_ceil}, ceil(floor(-3.4)/3) = {neg_nested}")
print(f"    Packets for 1500B (64B each) = {packets}, Full frames (410000 bps * 15s / 8000b) = {frames}")

# --- Kiểm Bài 5: Dãy, Cấp số, Tổng vô hạn &amp; Tổng lồng nhau ---
a_20 = 7 + (20 - 1) * 4
sum_5a_brute = sum(4 * k - 3 for k in range(5, 31))
sum_5a_closed = 26 * (17 + 117) // 2
assert sum_5a_brute == sum_5a_closed

sum_5b_brute = sum(3 * (2 ** k) for k in range(2, 10))
sum_5b_closed = 12 * (2 ** 8 - 1)
assert sum_5b_brute == sum_5b_closed

inf_1_exact = Fraction(5, 4) / (1 - Fraction(1, 4))
inf_1_partial = sum(5 * (0.25 ** k) for k in range(1, 40))
inf_2_exact = Fraction(1, 1) / ((1 - Fraction(1, 3)) ** 2)
inf_2_partial = sum(k * ((1 / 3) ** (k - 1)) for k in range(1, 60))

dbl_tri_brute = sum(2 * i - 1 for i in range(1, 9) for j in range(i, 9))
dbl_tri_closed = -2 * (8 * 9 * 17 // 6) + 19 * (8 * 9 // 2) - 9 * 8
assert dbl_tri_brute == dbl_tri_closed

S_set = {1, 2, 4, 5}
T_set = {3, 6, 9}
dbl_sep_brute = sum((i + 1) * j for i in S_set for j in T_set)
dbl_sep_factored = sum(i + 1 for i in S_set) * sum(j for j in T_set)
assert dbl_sep_brute == dbl_sep_factored

print("=== Exercise 5 ===")
print(f"5a) a_20 = {a_20}, sum(4k - 3, k=5..30) = {sum_5a_closed} (brute={sum_5a_brute})")
print(f"5b) sum(3 * 2^k, k=2..9) = {sum_5b_closed} (brute={sum_5b_brute})")
print(f"    sum(5*(1/4)^k, k=1..inf) = {inf_1_exact} = {float(inf_1_exact):.4f} (partial={inf_1_partial:.4f})")
print(f"    sum(k*(1/3)^(k-1), k=1..inf) = {inf_2_exact} = {float(inf_2_exact):.4f} (partial={inf_2_partial:.4f})")
print(f"5c) Triangular double sum = {dbl_tri_closed} (brute={dbl_tri_brute})")
print(f"    Separable double sum  = {sum(i + 1 for i in S_set)} * {sum(j for j in T_set)} = {dbl_sep_factored} (brute={dbl_sep_brute})")</code></pre>
<div class="out">=== Exercise 4 ===
4a) Integer roots of x^2 - 5 = 0: [] -&gt; f: Z -&gt; R is a valid function
4b) h([-5..5]) = [10, 8, 6, 4, 2, 0, 1, 3, 5, 7, 9] -&gt; sorted = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10] (bijection Z -&gt; N)
4c) g^-1(16) = 2.0000, g(g^-1(16)) = 16.0000
4d) (f o g)(2025) = 337, (g o f)(2025) = 338
    floor(-3.4) = -4, ceil(-3.4) = -3, ceil(floor(-3.4)/3) = -1
    Packets for 1500B (64B each) = 24, Full frames (410000 bps * 15s / 8000b) = 768
=== Exercise 5 ===
5a) a_20 = 83, sum(4k - 3, k=5..30) = 1742 (brute=1742)
5b) sum(3 * 2^k, k=2..9) = 3060 (brute=3060)
    sum(5*(1/4)^k, k=1..inf) = 5/3 = 1.6667 (partial=1.6667)
    sum(k*(1/3)^(k-1), k=1..inf) = 9/4 = 2.2500 (partial=2.2500)
5c) Triangular double sum = 204 (brute=204)
    Separable double sum  = 16 * 18 = 288 (brute=288)</div>

<p><strong>Lời giải Bài 6 (Tổng hợp — Rosen 2.1–2.4):</strong></p>
<ul>
  <li><strong>(1)</strong> Phép AND theo bit: <code>11010100 AND 10110010 =</code> <strong><code>10010000</code></strong> → <strong><code>R<sub>1</sub> ∩ R<sub>2</sub> = {p0, p3}</code></strong> (2 phần tử), nên <strong><code>|P(R<sub>1</sub> ∩ R<sub>2</sub>)| = 2<sup>2</sup> = 4</code></strong>. Phép XOR theo bit: <code>11010100 XOR 10110010 =</code> <strong><code>01100110</code></strong> → <strong><code>R<sub>1</sub> ⊕ R<sub>2</sub> = {p1, p2, p5, p6}</code></strong> (4 phần tử).</li>
  <li><strong>(2)</strong> Tính bảng giá trị <code>h(k) = (3k + 2) mod 7</code> cho đủ 7 đầu vào: <code>0 → 2, 1 → 5, 2 → 1, 3 → 4, 4 → 0, 5 → 3, 6 → 6</code>. Cả 7 đầu ra đều phân biệt và phủ kín <code>ℤ<sub>7</sub></code> ⇒ <code>h</code> là <strong>song ánh (bijection)</strong>, và <strong><code>h<sup>−1</sup>(4) = 3</code></strong>.</li>
  <li><strong>(3)</strong> Số lô tối thiểu = <code>⌈312 / 25⌉ = ⌈12.48⌉ =</code> <strong><code>13</code> lô</strong> (12 lô đầy xử lý 300 bản ghi, cộng 1 lô cuối cho 12 bản ghi còn dư).</li>
  <li><strong>(4)</strong> Với mỗi <code>i</code> từ <code>1</code> đến <code>n − 1</code> (khi <code>i = n</code>, vòng trong <code>j = n + 1..n</code> chạy 0 lần), <code>j</code> chạy từ <code>i + 1</code> đến <code>n</code> gồm <code>n − i</code> lượt kiểm:<br>
  <code>Tổng = Σ<sub>i=1..n−1</sub> (n − i) = (n − 1) + (n − 2) + … + 1 =</code> <strong><code>n(n − 1) / 2</code></strong>.<br>
  Với <code>n = 40</code>: <code>40 × 39 / 2 =</code> <strong><code>780</code> lượt kiểm</strong>.</li>
</ul>

<p><strong>Lời giải Bài 7 (Tổng hợp nâng cao — Rosen 2.1, 2.3, 2.4):</strong></p>
<ul>
  <li><strong>(a)</strong> Khối thứ <code>k</code> kết thúc đúng tại vị trí cộng dồn <code>T(k) = k(k + 1) / 2</code>.<br>
  Tìm <code>a<sub>100</sub></code>: tính <code>T(13) = 13 · 14 / 2 = 91</code> và <code>T(14) = 14 · 15 / 2 = 105</code>. Vì <code>91 &lt; 100 ≤ 105</code>, vị trí <code>100</code> nằm trong khối <code>k = 14</code> ⇒ <code>a<sub>100</sub> = 14 mod 3 =</code> <strong><code>2</code></strong>.<br>
  Tìm <code>a<sub>250</sub></code>: tính <code>T(21) = 21 · 22 / 2 = 231</code> và <code>T(22) = 22 · 23 / 2 = 253</code>. Vì <code>231 &lt; 250 ≤ 253</code>, vị trí <code>250</code> nằm trong khối <code>k = 22</code> ⇒ <code>a<sub>250</sub> = 22 mod 3 =</code> <strong><code>1</code></strong>.</li>
  <li><strong>(b)</strong> Gộp phần tử lặp cẩn thận: <code>{1, 2} = {2, 1}</code> gộp làm một trong <code>X</code> → <code>X = {∅, {∅}, {1, 2}, 3}</code> ⇒ <strong><code>|X| = 4</code></strong>. Tương tự <code>{b, b} = {b}</code> và phần tử <code>a</code> lặp gộp trong <code>Y</code> → <code>Y = {a, {b}, c}</code> ⇒ <strong><code>|Y| = 3</code></strong>.<br>
  (i) Tổng số hàm <code>Y → X</code>: mỗi trong 3 phần tử của <code>Y</code> có 4 lựa chọn ảnh trong <code>X</code> ⇒ <code>4<sup>3</sup> =</code> <strong><code>64</code></strong>.<br>
  (ii) Số đơn ánh <code>Y → X</code>: <code>P(4, 3) = 4 × 3 × 2 =</code> <strong><code>24</code></strong>.<br>
  (iii) Số đơn ánh <code>X → Y</code>: <strong><code>0</code></strong> — vì <code>|X| = 4 &gt; 3 = |Y|</code>, không thể gán 4 đầu vào khác nhau tới 4 đầu ra khác nhau khi chỉ có đúng 3 đầu ra!</li>
</ul>

<pre><code class="language-python">import math

# --- Kiểm Bài 6: Tổng hợp đề tiếng Anh (API Gateway Audit) ---
U_perm = [f"p{i}" for i in range(8)]
r1_bits = "11010100"
r2_bits = "10110010"
r1_int = int(r1_bits, 2)
r2_int = int(r2_bits, 2)

inter_int = r1_int &amp; r2_int
xor_int = r1_int ^ r2_int
inter_bits = f"{inter_int:08b}"
xor_bits = f"{xor_int:08b}"
inter_perms = [U_perm[i] for i, b in enumerate(inter_bits) if b == "1"]
xor_perms = [U_perm[i] for i, b in enumerate(xor_bits) if b == "1"]
power_inter = 2 ** len(inter_perms)

z7 = list(range(7))
h_map = {k: (3 * k + 2) % 7 for k in z7}
is_bij = len(set(h_map.values())) == len(z7)
h_inv = {v: k for k, v in h_map.items()}
assert is_bij and h_inv[4] == 3

batches = math.ceil(312 / 25)

n_rules = 40
checks_brute = sum(1 for i in range(1, n_rules + 1) for j in range(i + 1, n_rules + 1))
checks_closed = n_rules * (n_rules - 1) // 2
assert checks_brute == checks_closed

print("=== Exercise 6 ===")
print(f"6.1) R1 inter R2 = {inter_bits} -&gt; {inter_perms}, |P(R1 inter R2)| = {power_inter}")
print(f"     R1 xor R2   = {xor_bits} -&gt; {xor_perms}, |R1 xor R2| = {len(xor_perms)}")
print(f"6.2) h(k) = (3k + 2) mod 7 -&gt; {h_map}")
print(f"     bijection = {is_bij}, h^-1(4) = {h_inv[4]}")
print(f"6.3) Batches ceil(312 / 25) = {batches}")
print(f"6.4) Pair checks for n=40: formula = {checks_closed}, brute = {checks_brute}")

# --- Kiểm Bài 7: Tổng hợp nâng cao (Dãy chia khối + Gộp tập đếm hàm) ---
seq = []
for k in range(1, 25):
    seq.extend([k % 3] * k)


def find_block_term(pos):
    m = 1
    while m * (m + 1) // 2 &lt; pos:
        m += 1
    return m, m % 3


m100, a100 = find_block_term(100)
m250, a250 = find_block_term(250)
assert a100 == seq[99] and a250 == seq[249]

X = {frozenset(), frozenset({frozenset()}), frozenset({1, 2}), frozenset({2, 1}), 3}
Y = {"a", frozenset({"b", "b"}), "c", "a"}
len_x, len_y = len(X), len(Y)
total_funcs_Y_to_X = len_x ** len_y
inj_Y_to_X = math.perm(len_x, len_y)
inj_X_to_Y = 0
assert len_x == 4 and len_y == 3

print("=== Exercise 7 ===")
print(f"7a) First 10 terms: {seq[:10]}")
print(f"    a_100: T(13)=91 &lt; 100 &lt;= 105=T(14) -&gt; block k={m100} -&gt; a_100 = {a100}")
print(f"    a_250: T(21)=231 &lt; 250 &lt;= 253=T(22) -&gt; block k={m250} -&gt; a_250 = {a250}")
print(f"7b) |X| = {len_x}, |Y| = {len_y}")
print(f"    Total functions Y -&gt; X = {total_funcs_Y_to_X}")
print(f"    One-to-one Y -&gt; X      = {inj_Y_to_X}")
print(f"    One-to-one X -&gt; Y      = {inj_X_to_Y} (|X| &gt; |Y|)")</code></pre>
<div class="out">=== Exercise 6 ===
6.1) R1 inter R2 = 10010000 -&gt; ['p0', 'p3'], |P(R1 inter R2)| = 4
     R1 xor R2   = 01100110 -&gt; ['p1', 'p2', 'p5', 'p6'], |R1 xor R2| = 4
6.2) h(k) = (3k + 2) mod 7 -&gt; {0: 2, 1: 5, 2: 1, 3: 4, 4: 0, 5: 3, 6: 6}
     bijection = True, h^-1(4) = 3
6.3) Batches ceil(312 / 25) = 13
6.4) Pair checks for n=40: formula = 780, brute = 780
=== Exercise 7 ===
7a) First 10 terms: [1, 2, 2, 0, 0, 0, 1, 1, 1, 1]
    a_100: T(13)=91 &lt; 100 &lt;= 105=T(14) -&gt; block k=14 -&gt; a_100 = 2
    a_250: T(21)=231 &lt; 250 &lt;= 253=T(22) -&gt; block k=22 -&gt; a_250 = 1
7b) |X| = 4, |Y| = 3
    Total functions Y -&gt; X = 64
    One-to-one Y -&gt; X      = 24
    One-to-one X -&gt; Y      = 0 (|X| &gt; |Y|)</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Vì sao lỗi Chương 2 thành sự cố bảo mật thật khi đi làm (tình huống rà soát giả định trên <code>cuongthai.com</code>).</strong> Mỗi chiếc bẫy bạn vừa bắt ở Bài 2–6 đều có bản sao ngoài đời trong code Node.js / Spring Boot / PostgreSQL: (1) Viết <code>Role ∪ (Custom − Revoked)</code> thay vì <code>(Role ∪ Custom) − Revoked</code> thì quyền <code>delete</code> của <code>Role</code> vẫn còn dù đã bị thu hồi (đúng lỗi đẳng thức <code>(A ∪ B) − C ≠ A ∪ (B − C)</code> bạn vừa bác bỏ ở Bài 2d! Ví dụ nhỏ để kiểm: với <code>Role = {delete}</code>, <code>Custom = {read}</code>, <code>Revoked = {delete}</code>, cách đúng cho <code>{read}</code> còn cách sai cho <code>{delete, read}</code>). (2) Dùng hàm rút gọn link không đơn ánh kiểu <code>id % 1000</code> gây va chạm khoá, làm bài của người B âm thầm ghi đè link người A. (3) Để hở vòng lặp đôi <code>n(n − 1) / 2</code> (Bài 6.4) trên một API không phân trang cho phép kẻ xấu gửi danh sách lớn để đốt CPU theo bình phương (mở đường sang Big-O Chương 3!). Muốn học sâu cho thực chiến và phỏng vấn, xem tiếp <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-5-bit">DSA Interview · 1.4 Thao tác bit</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-2-prefix-sum">1.2 Tổng tiền tố</a> và <a href="/courses/postgresql">PostgreSQL</a> (hoặc môn FPTU <a href="/academy/courses/introduction-to-databases">DBI202</a> và <a href="/academy/courses/data-structures-and-algorithms">CSD201</a>).</p></div>

<h3>🚀 Thử thách thêm</h3>
<p><em>Tuỳ chọn — dành cho bạn muốn nhắm điểm 9.5–10 hoặc luyện phỏng vấn thuật toán (Thử thách 2–3 nằm ngoài phạm vi thi FLM):</em></p>
<ul>
  <li><strong>Thử thách 1 (Chứng minh sàn lồng nhau — Rosen 2.3):</strong> Chứng minh bằng đại số rằng với mọi số thực <code>x</code> và hai số nguyên dương <code>m, n</code>, ta luôn có <code>⌊⌊x / m⌋ / n⌋ = ⌊x / (m · n)⌋</code>. Chạy Python kiểm thử trên 100 giá trị âm và dương.</li>
  <li><strong>Thử thách 2 (Sinh tập luỹ thừa bằng bitmask không cần <code>itertools</code>):</strong> Tự viết hàm <code>power_set_bitmask(universe)</code> duyệt <code>mask</code> từ <code>0</code> tới <code>(1 &lt;&lt; len(universe)) − 1</code> để sinh đủ mọi tập con — thấy tận mắt vì sao <code>|P(U)| = 2<sup>n</sup></code>!</li>
  <li><strong>Thử thách 3 (★ Ngoài giáo trình — không thi MAD101):</strong> Ở Bài 4(b), bạn đã chứng minh <code>ℤ</code> và <code>ℕ</code> cùng lực lượng vô hạn nhờ một song ánh. Thử cài hàm ghép cặp Cantor <code>π(a, b) = (a + b)(a + b + 1) / 2 + b</code> ánh xạ song ánh <code>ℕ × ℕ → ℕ</code> rồi kiểm bằng Python xem nó có phủ kín lưới <code>(a, b)</code> mà không trùng và không sót ô nào không!</li>
</ul>

<h3>🛠 Mốc dự án 2 — Thêm mô-đun Tập hợp, Hàm &amp; Tổng vào <code>discrete-toolkit</code></h3>
<p>Giờ là lúc áp toàn bộ kiến thức Chương 2 vào đúng đề tài dự án xuyên suốt bạn đã đăng ký ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d0-5-bat-dau-tai-day">Bài 0.5</a> (và khởi chạy ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-8-lab">Mốc dự án 1</a>). Mốc 2 là gạch xây cho <code>discrete-toolkit</code>; kho mã này dùng cho <strong>Programming Assignment (10%)</strong> ở Chương 3, 4, 9, 10 (trong đó sản phẩm mã chỉ chiếm ≤ 50% điểm, phần còn lại do giảng viên đánh giá trên lớp). Chương 2 thuộc <strong>Progress Test 1</strong> và <strong>Assignment 1</strong>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Mô hình hoá vũ trụ bitmask</span><span class="lz-d">Chọn một tập vũ trụ hữu hạn <code>U</code> trong đề tài của bạn (quyền, ca học, ký tự, luật) và cài lớp <code>BitSet</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Kiểm chứng ánh xạ của đề tài</span><span class="lz-d">Viết <code>analyze_function</code> kiểm đơn ánh, toàn ánh, song ánh và tự dựng hàm ngược <code>inverse</code> cho một ánh xạ thật.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Thêm hàm sàn/trần &amp; tổng đóng</span><span class="lz-d">Thêm một hàm đóng gói <code>⌈N / k⌉</code> hoặc <code>⌊T / F⌋</code> và một phép đối chiếu vét cạn vs công thức đóng (vd <code>n(n − 1) / 2</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Viết test assert &amp; gắn tag</span><span class="lz-d">Viết tối thiểu 6 lệnh <code>assert</code> (có kiểm De Morgan và một ca lỗi va chạm), commit rồi gắn tag <code>milestone-2</code>.</span></div>
</div>

<p><strong>Yêu cầu bắt buộc của Mốc dự án 2:</strong></p>
<ol>
  <li>Tạo tệp <code>src/sets_functions.py</code> trong kho mã nguồn <code>discrete-toolkit</code>, cài đặt lớp <code>BitSet</code> (<code>union</code>, <code>intersect</code>, <code>diff</code>, <code>sym_diff</code>, <code>complement</code>, <code>cardinality</code>, <code>power_set_size</code>), hàm <code>analyze_function</code>, và một hàm sàn/trần hoặc kiểm công thức tổng đóng gắn với đề tài của bạn.</li>
  <li>Tạo tệp <code>tests/test_milestone2.py</code> gồm ít nhất 6 câu kiểm <code>assert</code> bao phủ đủ: (a) kiểm luật De Morgan trên <code>BitSet</code>, (b) một song ánh hợp lệ kiểm khứ hồi <code>f<sup>−1</sup>(f(x)) = x</code>, (c) một ánh xạ cố tình sai (không đơn ánh) bị hàm của bạn bắt được, và (d) so khớp tổng vét cạn với công thức đóng.</li>
  <li>Cập nhật <code>README.md</code> thêm một đoạn ngắn 5 dòng giải thích Chương 2 mô hình hoá phần nào của đề tài và lệnh chạy test Mốc 2.</li>
  <li><em>Nâng cao tuỳ chọn:</em> thêm hàm đếm bao hàm – loại trừ 3 tập trên dữ liệu giả định của đề tài và in đủ 8 miền Venn rời nhau.</li>
</ol>

<p><strong>🧭 Mốc dự án 2 nghĩa là gì với từng đề tài gợi ý ở Bài 0.5:</strong></p>
<table>
  <thead>
    <tr><th>Đề tài đã đăng ký</th><th>Phần bạn xây ở Mốc dự án 2</th></tr>
  </thead>
  <tbody>
    <tr><td>1. Bộ kiểm luật phân quyền RBAC</td><td>Mã hoá 8–12 quyền ứng dụng bằng <code>BitSet</code>; test <code>(Role ∪ Custom) − Revoked</code> vs dạng sai <code>Role ∪ (Custom − Revoked)</code>; kiểm song ánh mã vai trò và tổng kiểm cặp xung đột.</td></tr>
    <tr><td>2. Công cụ lập lịch thi tô màu đồ thị</td><td>Biểu diễn danh sách sinh viên thi từng môn bằng <code>BitSet</code>; dùng <code>intersect</code> phát hiện trùng giờ thi và <code>⌈số_SV / sức_chứa⌉</code> tính số phòng thi.</td></tr>
    <tr><td>3. Bản đồ ký túc xá FPTU (Dijkstra)</td><td>Dùng <code>BitSet</code> đánh dấu tuyến đường mở/chặn; kiểm song ánh mã toà nhà ↔ chỉ số đỉnh và đếm tổng số cặp đường tiềm năng <code>n(n − 1) / 2</code>.</td></tr>
    <tr><td>4. Công cụ nén văn bản Huffman</td><td>Dùng <code>BitSet</code> biểu diễn tập ký tự xuất hiện; kiểm đơn ánh bảng mã ký tự ↔ từ mã (không hai ký tự chung mã) và tính kích thước byte <code>⌈tổng_bit / 8⌉</code>.</td></tr>
    <tr><td>5. Hộp thư mã hoá RSA đồ chơi</td><td>Kiểm hàm mã hoá <code>E(m)</code> là song ánh trên miền khối nhỏ hữu hạn, dựng hàm giải mã <code>E<sup>−1</sup></code> và tính số khối tin <code>⌈byte_tin / cỡ_khối⌉</code>.</td></tr>
    <tr><td>6. Phân tích độ mạnh mật khẩu</td><td>Mô hình hoá nhóm ký tự (thường, hoa, số, đặc biệt) bằng <code>BitSet</code>; áp bao hàm – loại trừ 3 tập cho chính sách mật khẩu và tính tổng không gian khoá theo độ dài <code>L<sub>1</sub>..L<sub>2</sub></code>.</td></tr>
    <tr><td>7. Đề tài tự chọn</td><td>Ghi rõ trong <code>README.md</code> tập vũ trụ <code>U</code> bạn chọn, một ánh xạ then chốt cần kiểm song ánh, và một công thức sàn/trần hoặc tổng đóng của đề tài.</td></tr>
  </tbody>
</table>

<p><strong>▶️ Ví dụ tối thiểu chạy được — đề tài mẫu “Quản lý đặt phòng học nhóm thư viện FPTU” (cố ý nằm ngoài 6 đề tài gợi ý, số liệu giả định):</strong></p>
<p class="note-ct">Đề tài mẫu cho thấy rõ kiến trúc mô-đun và cách viết bộ test chuẩn mà không làm lộ đáp án của 6 đề tài gợi ý. Toàn bộ mã dưới đây chạy thật bằng thư viện chuẩn Python 3 (nếu cần ôn nhanh <code>set</code> và <code>dict</code> trong Python, xem <a href="/courses/python/learn?lessonSlug=py-3-2-dict-set">Python · 3.2 Dict và set</a>); kết quả terminal được dán nguyên văn.</p>

<pre><code class="language-python">import math


class BitSet:
    """Biểu diễn tập con của một tập vũ trụ hữu hạn có thứ tự bằng mặt nạ bit."""

    def __init__(self, universe, elements=()):
        self.universe = tuple(universe)
        self.index = {item: i for i, item in enumerate(self.universe)}
        self.n = len(self.universe)
        self.full_mask = (1 &lt;&lt; self.n) - 1
        self.mask = 0
        for item in elements:
            bit_pos = self.n - 1 - self.index[item]
            self.mask |= 1 &lt;&lt; bit_pos

    @classmethod
    def from_mask(cls, universe, mask):
        obj = cls(universe)
        obj.mask = mask &amp; obj.full_mask
        return obj

    def to_bitstring(self):
        return format(self.mask, f"0{self.n}b")

    def to_list(self):
        bits = self.to_bitstring()
        return [item for item, b in zip(self.universe, bits) if b == "1"]

    def union(self, other):
        return BitSet.from_mask(self.universe, self.mask | other.mask)

    def intersect(self, other):
        return BitSet.from_mask(self.universe, self.mask &amp; other.mask)

    def diff(self, other):
        return BitSet.from_mask(self.universe, self.mask &amp; (~other.mask &amp; self.full_mask))

    def sym_diff(self, other):
        return BitSet.from_mask(self.universe, self.mask ^ other.mask)

    def complement(self):
        return BitSet.from_mask(self.universe, ~self.mask &amp; self.full_mask)

    def cardinality(self):
        return bin(self.mask).count("1")

    def power_set_size(self):
        return 1 &lt;&lt; self.cardinality()


def analyze_function(domain, codomain, func):
    mapping = {x: func(x) for x in domain}
    img = set(mapping.values())
    if not img.issubset(set(codomain)):
        raise ValueError("Output outside codomain: not a valid function")
    is_inj = len(img) == len(domain)
    is_surj = img == set(codomain)
    is_bij = is_inj and is_surj
    inv = {v: k for k, v in mapping.items()} if is_bij else None
    return {
        "one_to_one": is_inj,
        "onto": is_surj,
        "bijection": is_bij,
        "range_size": len(img),
        "inverse": inv,
    }


def min_rooms_needed(students, room_capacity):
    return math.ceil(students / room_capacity)


def pair_conflict_checks(num_bookings):
    brute = sum(1 for i in range(1, num_bookings + 1) for j in range(i + 1, num_bookings + 1))
    closed = num_bookings * (num_bookings - 1) // 2
    assert brute == closed
    return closed


# --- Đề tài mẫu: Phân bổ phòng học nhóm thư viện FPTU (số liệu giả định) ---
SLOTS = ("08:00", "10:00", "12:00", "14:00", "16:00", "18:00")
room_a = BitSet(SLOTS, ["08:00", "10:00", "14:00"])
room_b = BitSet(SLOTS, ["10:00", "14:00", "16:00"])

both_busy = room_a.intersect(room_b)
either_busy = room_a.union(room_b)
free_both = either_busy.complement()
only_one = room_a.sym_diff(room_b)

assert both_busy.to_bitstring() == "010100"
assert free_both.to_list() == ["12:00", "18:00"]
assert room_a.power_set_size() == 8

# Kiểm luật De Morgan ngay trên lớp BitSet tự viết
assert either_busy.complement().mask == room_a.complement().intersect(room_b.complement()).mask

# Kiểm ánh xạ phân phòng cho nhóm (song ánh chuẩn vs lỗi xếp trùng phòng)
groups = ["G1", "G2", "G3", "G4"]
rooms = ["R201", "R202", "R203", "R204"]
good_assign = {"G1": "R203", "G2": "R201", "G3": "R204", "G4": "R202"}
bad_assign = {"G1": "R201", "G2": "R201", "G3": "R203", "G4": "R204"}

res_good = analyze_function(groups, rooms, lambda g: good_assign[g])
res_bad = analyze_function(groups, rooms, lambda g: bad_assign[g])
assert res_good["bijection"] is True
assert res_good["inverse"]["R203"] == "G1"
assert res_bad["one_to_one"] is False and res_bad["onto"] is False

rooms_req = min_rooms_needed(53, 6)
checks_25 = pair_conflict_checks(25)
assert rooms_req == 9 and checks_25 == 300

print("Milestone 2 module tests: ALL PASSED")
print(f"Room A busy:     {room_a.to_bitstring()} -&gt; {room_a.to_list()}")
print(f"Room B busy:     {room_b.to_bitstring()} -&gt; {room_b.to_list()}")
print(f"Both busy (AND): {both_busy.to_bitstring()} -&gt; {both_busy.to_list()}")
print(f"Only one (XOR):  {only_one.to_bitstring()} -&gt; {only_one.to_list()}")
print(f"Both free (NOR): {free_both.to_bitstring()} -&gt; {free_both.to_list()}")
print(f"Good assignment: bijection={res_good['bijection']}, owner(R203)={res_good['inverse']['R203']}")
print(f"Bad assignment:  one_to_one={res_bad['one_to_one']}, onto={res_bad['onto']}")
print(f"Rooms for 53 students (cap 6): {rooms_req}")
print(f"Pair conflict checks for 25 bookings: {checks_25}")</code></pre>
<div class="out">Milestone 2 module tests: ALL PASSED
Room A busy:     110100 -&gt; ['08:00', '10:00', '14:00']
Room B busy:     010110 -&gt; ['10:00', '14:00', '16:00']
Both busy (AND): 010100 -&gt; ['10:00', '14:00']
Only one (XOR):  100010 -&gt; ['08:00', '16:00']
Both free (NOR): 001001 -&gt; ['12:00', '18:00']
Good assignment: bijection=True, owner(R203)=G1
Bad assignment:  one_to_one=False, onto=False
Rooms for 53 students (cap 6): 9
Pair conflict checks for 25 bookings: 300</div>

<div class="callout ok"><p><strong>🎯 Đạt khi (Mốc dự án 2):</strong></p><ul><li>Lệnh <code>python3 tests/test_milestone2.py</code> thoát với mã <code>0</code> và vượt toàn bộ ≥ 6 lệnh <code>assert</code> (có kiểm De Morgan trên <code>BitSet</code>, song ánh khứ hồi, bắt được ca va chạm và đối chiếu tổng công thức đóng).</li><li>Bạn tự giải thích trôi chảy từng hàm trong <code>src/sets_functions.py</code> trong 2 phút mà không cần đọc từng dòng code (rèn sẵn phản xạ vấn đáp trên lớp, vì trong MAD101 sản phẩm mã / phần ở nhà chỉ chiếm ≤ 50% điểm, phần còn lại do giảng viên đánh giá trên lớp).</li><li>Kho Git có commit gọn gàng gắn tag <code>milestone-2</code> cùng <code>README.md</code> đã cập nhật.</li></ul></div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Chạy nước rút 1 — Tập hợp &amp; Tích (4 phút):</strong> Cho <code>A = {∅, 1, 2}</code> và <code>B = {x, y}</code>, tự tính tay <code>|P(A)|</code> và <code>|A × B|</code> trên giấy trước khi chạm bàn phím (đáp số đối chiếu: <strong>8</strong> và <strong>6</strong>).</li>
    <li><strong>Chạy nước rút 2 — Phép toán bit (4 phút):</strong> Trên <code>U = {0, 1, 2, 3, 4, 5, 6, 7}</code>, cho <code>P = 10110010</code> và <code>Q = 01100110</code>. Tính cả chuỗi bit lẫn tập phần tử của <code>P ∩ Q</code> và <code>P ⊕ Q</code> (đáp số: <code>00100010 → {2, 6}</code> và <code>11010100 → {0, 1, 3, 5}</code>).</li>
    <li><strong>Chạy nước rút 3 — Hàm &amp; Hàm trần (4 phút):</strong> Giải thích vì sao <code>f(x) = 2x + 1</code> trên <code>ℤ → ℤ</code> đơn ánh nhưng KHÔNG toàn ánh (chỉ ra một số nguyên bị sót, vd <code>y = 4</code>), rồi tính cần tối thiểu bao nhiêu trang (mỗi trang <code>16</code> mục) để hiển thị <code>250</code> mục (đáp số: <strong>16 trang</strong>).</li>
    <li><strong>Chạy nước rút 4 — Tổng &amp; Kiểm Python (5 phút):</strong> Tính tay <code>Σ<sub>i=1..6</sub> Σ<sub>j=i..6</sub> 2</code> và <code>Σ<sub>k=0..∞</sub> 3 · (1 / 5)<sup>k</sup></code> (đáp số: <strong>42</strong> và <strong>15 / 4 = 3.7500</strong>), rồi chạy đoạn Python bên dưới để xác nhận từng con số.</li>
  </ol>
  <p><strong>Đạt khi:</strong> cả bốn đáp số tính tay trùng khít với đầu ra <code>ALL PASSED</code> của đoạn mã kiểm bên dưới mà không mắc lỗi lệch 1 hay lệch chỉ số bit.</p>
</div>

<pre><code class="language-python">from fractions import Fraction
import math

# Bước 1: Tập hợp, Tập luỹ thừa, Tích Descartes
A = {frozenset(), 1, 2}
B = {"x", "y"}
assert len(A) == 3 and (2 ** len(A)) == 8 and (len(A) * len(B)) == 6

# Bước 2: Phép toán bit trên U = {0..7}
U = list(range(8))
p_int = int("10110010", 2)
q_int = int("01100110", 2)
inter_s = f"{(p_int &amp; q_int):08b}"
xor_s = f"{(p_int ^ q_int):08b}"
inter_elems = [U[i] for i, b in enumerate(inter_s) if b == "1"]
xor_elems = [U[i] for i, b in enumerate(xor_s) if b == "1"]
assert inter_elems == [2, 6] and xor_elems == [0, 1, 3, 5]

# Bước 3: Hàm số &amp; Hàm trần
evens_hit = [x for x in range(-10, 11) if 2 * x + 1 == 4]
pages = math.ceil(250 / 16)
assert evens_hit == [] and pages == 16

# Bước 4: Tổng lồng nhau &amp; Tổng cấp số nhân vô hạn
dbl = sum(2 for i in range(1, 7) for j in range(i, 7))
inf_geo = Fraction(3, 1) / (1 - Fraction(1, 5))
assert dbl == 42 and inf_geo == Fraction(15, 4)

print("Practice verification: ALL PASSED")
print(f"Step 1: |P(A)| = {2 ** len(A)}, |A x B| = {len(A) * len(B)}")
print(f"Step 2: P inter Q = {inter_s} -&gt; {inter_elems}; P xor Q = {xor_s} -&gt; {xor_elems}")
print(f"Step 3: 2x+1=4 integer solutions = {evens_hit}; ceil(250/16) = {pages}")
print(f"Step 4: double sum = {dbl}; infinite geometric sum = {inf_geo} = {float(inf_geo):.4f}")</code></pre>
<div class="out">Practice verification: ALL PASSED
Step 1: |P(A)| = 8, |A x B| = 6
Step 2: P inter Q = 00100010 -&gt; [2, 6]; P xor Q = 11010100 -&gt; [0, 1, 3, 5]
Step 3: 2x+1=4 integer solutions = []; ceil(250/16) = 16
Step 4: double sum = 42; infinite geometric sum = 15/4 = 3.7500</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Power set P(A) (Tập luỹ thừa)</span><span class="v">Tập chứa mọi tập con của A (gồm cả ∅ và chính A), với lực lượng |P(A)| = 2<sup>|A|</sup> khi A hữu hạn.</span></div>
  <div class="kv"><span class="k">Cartesian product A × B (Tích Descartes)</span><span class="v">Tập mọi cặp có thứ tự (a, b) với a ∈ A, b ∈ B; kích thước |A| · |B|, nhìn chung không giao hoán.</span></div>
  <div class="kv"><span class="k">Bit string representation (Biểu diễn chuỗi bit)</span><span class="v">Mã hoá tập con của vũ trụ hữu hạn có thứ tự U bằng chuỗi bit dài |U| để biến ∪, ∩, −, ⊕, ᶜ thành phép toán bit O(1).</span></div>
  <div class="kv"><span class="k">Inclusion–Exclusion (Bao hàm – loại trừ)</span><span class="v">Nguyên lý đếm dấu đan xen (+ đơn − cặp + ba) loại bỏ phần bị đếm trùng khi các tập hữu hạn giao nhau.</span></div>
  <div class="kv"><span class="k">Bijection (Song ánh)</span><span class="v">Hàm vừa đơn ánh vừa toàn ánh — ghép cặp 1–1 trọn vẹn và là điều kiện cần-đủ để tồn tại hàm ngược f<sup>−1</sup>.</span></div>
  <div class="kv"><span class="k">Function composition f ∘ g (Hàm hợp thành)</span><span class="v">Ghép hai hàm theo thứ tự (f ∘ g)(x) = f(g(x)) tính từ phải sang trái; nói chung f ∘ g ≠ g ∘ f.</span></div>
  <div class="kv"><span class="k">Floor ⌊x⌋ &amp; Ceiling ⌈x⌉ (Hàm sàn &amp; Hàm trần)</span><span class="v">Số nguyên lớn nhất ≤ x và nhỏ nhất ≥ x; cẩn thận số âm (⌊−3.4⌋ = −4) và bài toán gói/khung dữ liệu.</span></div>
  <div class="kv"><span class="k">Closed-form summation (Tổng dạng đóng)</span><span class="v">Biểu thức đại số thay thế vòng lặp Σ bằng công thức tính thẳng (vd n(n + 1)/2) không cần cộng từng số hạng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Chương 2 (Rosen 2.1–2.4 · FLM 2.1–2.4 · CLO2) ghép thành một ngôn ngữ thống nhất: tập hợp tổ chức dữ liệu, chuỗi bit tính nhanh phép toán tập, hàm ánh xạ đầu vào–đầu ra, và tổng Σ đo số vòng lặp.</li>
  <li>Luôn gộp phần tử trùng trước khi đếm, dùng <code>lcm</code> (không nhân bừa) trong bài chia hết bao hàm – loại trừ, và kiểm kỹ miền/đối miền trước khi kết luận về hàm.</li>
  <li>Với mọi tổng Σ, đếm số số hạng bằng <code>n − m + 1</code>, thu gọn tổng trong trước ở tổng lồng nhau, và kiểm đủ điều kiện <code>|r| &lt; 1</code> lẫn cận bắt đầu trước khi dùng công thức tổng vô hạn.</li>
  <li>Mọi phép tính tay trong MAD101 đều kiểm lại được trong vài giây bằng Python 3 thư viện chuẩn (<code>math</code>, <code>itertools</code>, <code>fractions</code>) — hãy rèn thói quen tính giấy trước, kiểm code sau.</li>
  <li>Hoàn thành Mốc dự án 2 bổ sung mô-đun <code>sets_functions.py</code> đã kiểm bằng <code>assert</code> (gồm <code>BitSet</code>, <code>analyze_function</code> và kiểm tổng dạng đóng) làm gạch xây cho kho <code>discrete-toolkit</code>.</li>
  <li><strong>Bước tiếp theo cho Progress Test 1:</strong> làm ngay <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-8-quiz">Quiz Chương 2 (Bài 2.8)</a>, rồi nhảy thẳng sang <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">Bài 6.2 (Nguyên lý đếm cơ bản)</a> trước Buổi 18!</li>
</ul>

<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-8-quiz">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Tiếp theo: Bài 2.8 — Kiểm tra Chương 2 (8 câu chuẩn đề thi)</span><span class="lc-sub">Bài quiz bấm giờ 12 phút rà toàn bộ Rosen 2.1–2.4 ngay sau khi xong bài lab này.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">Lộ trình PT1: Bài 6.2 — Nguyên lý đếm cơ bản (FLM 5.1)</span><span class="lc-sub">Progress Test 1 (Buổi 18) thi Chương 1, Chương 2 và Đếm cơ bản — xong Quiz 2.8 nhớ nhảy thẳng sang bài này!</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAD101 — Luyện đề PT1 &amp; FE thật</span><span class="lc-sub">Luyện đề trắc nghiệm tiếng Anh có bấm giờ về tập hợp, hàm số và tổng để quen tốc độ phòng thi.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/stdtypes.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Python 3 — Kiểu dữ liệu dựng sẵn (set, frozenset, phép toán bit)</span><span class="lc-sub">Tra cứu chính thức về set, frozenset và toán tử bit trên số nguyên dùng trong Mốc dự án 2.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/math.html" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Python 3 — Thư viện math</span><span class="lc-sub">Đặc tả chính thức của math.floor, math.ceil, math.lcm và math.perm dùng để kiểm đáp số Chương 2.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Bộ bài giảng và bài tập miễn phí của MIT về tập hợp, song ánh và tổng để đào sâu thêm.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.8 — Chapter 2 quiz|||2.8 — Kiểm tra Chương 2",
      slug: "mad101-d2-8-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu trắc nghiệm kiểu PT1/FE phủ trọn Chương 2: tập hợp, tập luỹ thừa, chuỗi bit, bao hàm – loại trừ, đẳng thức tập hợp, hàm số, hợp thành, sàn/trần, cấp số nhân vô hạn và tổng lồng nhau.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAD101 · Chapter 2 · Quiz 2.8 · Rosen 2.1–2.4 · FLM 2.1–2.4 (Sessions 9–14)</span>
<h2>Check what stuck across sets, functions, sequences and summations</h2>
<p class="lead">Eight PT1/FE-style multiple-choice questions covering all of Chapter 2 (CLO2) in 12 minutes. Questions follow the exact order of Lessons 2.3 through 2.6 — work them out on paper first, and avoid running Python until after you submit.</p>
<div class="callout ok"><strong>Target: ≥ 7/8.</strong> Every distractor is the exact numerical result of a real exam slip (forgetting to deduplicate, 1-indexed bit strings, multiplying instead of taking <code>lcm</code>, ignoring the domain ℤ → ℤ, reversing <code>f ∘ g</code>, truncating negative floors, or skipping the <code>k = 1</code> lower limit). Once you pass this quiz, jump straight to <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">Lesson 6.2 (Basic Counting Principles)</a> before Progress Test 1 at Session 18 — per the FPTU FLM syllabus, PT1 covers Chapter 1, Chapter 2, and Basic Counting.</div>

<h3>Self-check before you start</h3>
<ul>
  <li>I can deduplicate sets, distinguish ∅ from {∅}, and compute |P(A)| = 2<sup>|A|</sup> and |A × B| = |A| · |B| without confusing multiplication with addition (Lesson 2.3).</li>
  <li>I can encode and decode subsets as bit strings on an ordered universal set U starting at 0 or 1, and apply bitwise OR, AND, NOT, AND-NOT, and XOR for set operations (Lessons 2.3–2.4).</li>
  <li>I can apply inclusion–exclusion with <code>lcm(a, b)</code> for divisibility counts and spot false set identities (such as mixing ∩/∪ or assuming set difference is associative) using a counterexample or membership table (Lesson 2.4).</li>
  <li>I can classify one-to-one (injective), onto (surjective), and bijective functions carefully by checking the stated domain and codomain (ℤ vs. ℕ vs. ℝ), where ℕ = {0, 1, 2, …} by Rosen's convention (Lesson 2.5).</li>
  <li>I can evaluate function composition (f ∘ g)(x) = f(g(x)) from right to left and compute floor ⌊x⌋ and ceiling ⌈x⌉ accurately on negative numbers (Lesson 2.5).</li>
  <li>I can compute finite and infinite geometric sums (checking |r| &lt; 1 and the true starting index k = m) and double summations with dependent bounds using the term count n − m + 1 (Lesson 2.6).</li>
</ul>

<h3>Chapter 2 map at a glance</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Lesson 2.3 · Q1–Q2</span>
    <span class="lz-t">Sets, power sets &amp; bit strings</span>
    <span class="lz-d">Deduplicate elements first, separate ∅ from {∅}, count |P(A)| = 2<sup>n</sup> and |A × B| = |A| · |B|, and read bit positions carefully from the first element of U.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 2.4 · Q2–Q4</span>
    <span class="lz-t">Set operations &amp; inclusion–exclusion</span>
    <span class="lz-d">Compute A − B via A ∩ B<sup>c</sup>, use lcm(a, b) for shared multiples in |A ∪ B| = |A| + |B| − |A ∩ B|, and verify identities with a 1-element counterexample or membership table.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 2.5 · Q5–Q6</span>
    <span class="lz-t">Functions, composition &amp; floor/ceiling</span>
    <span class="lz-d">Check domain and codomain before judging injectivity/surjectivity, run f ∘ g from right to left, and always round ⌊x⌋ downward toward −∞ on negative inputs.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 2.6 · Q7–Q8</span>
    <span class="lz-t">Sequences &amp; summations</span>
    <span class="lz-d">Read the lower limit carefully: use the actual first term a · r<sup>m</sup> in infinite geometric series when k starts at m, and count (n − m + 1) terms inside nested Σ loops.</span>
  </div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — The five fastest ways to lose points on Chapter 2 quizzes.</strong> (1) Treating a linear formula like f(n) = 2n − 3 as automatically bijective without noticing the codomain is ℤ, not ℝ; (2) computing ⌊−4.5⌋ as −4 instead of −5; (3) reading (f ∘ g)(x) left to right as g(f(x)); (4) subtracting ⌊N / (a · b)⌋ instead of ⌊N / lcm(a, b)⌋ when a and b share a factor; and (5) plugging the coefficient a directly into a / (1 − r) even though the sum starts at k = 1 instead of k = 0. Pause for 5 seconds on every question to check these five details before locking in your answer.</p></div>

<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-7-lab">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Lesson 2.7 — Chapter 2 Exercises &amp; Project Milestone 2</span><span class="lc-sub">Score below 7/8? Revisit the 7 worked Assignment-style problems, 3-tier hints, and Python checks before retaking this quiz.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next before PT1: Lesson 6.2 — Basic Counting Principles</span><span class="lc-sub">Follow the real FPTU FLM schedule (Sessions 15–16): learn product, sum, subtraction and division rules before Progress Test 1 (Session 18).</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101&amp;kind=PT">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">MAD101 Exam Room — Practice real PT1 &amp; FE sets</span><span class="lc-sub">Test yourself under timed exam conditions (15 questions / 30 min for PT1) with real FPTU question styles.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Free MIT lecture notes and problem sets covering sets, functions, bijections, and summation techniques in depth.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAD101 · Chương 2 · Kiểm tra 2.8 · Rosen 2.1–2.4 · FLM 2.1–2.4 (Buổi 9–14)</span>
<h2>Kiểm tra độ chắc tay toàn Chương 2: tập hợp, hàm, dãy và tổng</h2>
<p class="lead">Tám câu trắc nghiệm kiểu đề PT1/FE thật phủ trọn Chương 2 (CLO2) trong 12 phút. Các câu xếp đúng thứ tự từ Bài 2.3 đến Bài 2.6 — hãy tính tay trên giấy trước, chỉ mở Python kiểm lại sau khi đã nộp bài.</p>
<div class="callout ok"><strong>Mục tiêu: đạt ≥ 7/8 câu.</strong> Mỗi phương án nhiễu đều là đáp số thật của một lỗi hay gặp trong phòng thi (quên gộp phần tử trùng, đếm vị trí chuỗi bit từ 1 thay vì 0, lấy tích thay vì <code>lcm</code>, quên kiểm tra miền ℤ → ℤ, tính ngược thứ tự <code>f ∘ g</code>, cắt phần thập phân số âm khi tính hàm sàn, hoặc quên cận dưới <code>k = 1</code>). Làm vững bài này xong, bạn chuyển ngay sang <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">Bài 6.2 — Nguyên lý đếm cơ bản</a> trước khi thi Progress Test 1 ở Buổi 18 (theo đúng lịch FLM FPTU: PT1 gồm Chương 1, Chương 2 và Đếm cơ bản).</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
  <li>Tôi làm được việc gộp phần tử trùng, phân biệt ∅ với {∅}, và tính đúng |P(A)| = 2<sup>|A|</sup> cùng |A × B| = |A| · |B| mà không nhầm phép nhân với phép cộng (Bài 2.3).</li>
  <li>Tôi làm được việc mã hoá/giải mã tập con bằng chuỗi bit (bit string) trên tập vũ trụ U có thứ tự bắt đầu từ 0 hoặc 1, và thực hiện các phép toán bit OR, AND, NOT, AND-NOT, XOR (Bài 2.3–2.4).</li>
  <li>Tôi làm được bài đếm bao hàm – loại trừ (inclusion–exclusion) với <code>lcm(a, b)</code> cho bài chia hết và phát hiện đẳng thức tập hợp sai (như trộn ∩/∪ hay ngộ nhận phép hiệu có tính kết hợp) bằng phản ví dụ hoặc bảng thành viên (Bài 2.4).</li>
  <li>Tôi làm được việc phân loại đơn ánh (one-to-one), toàn ánh (onto), song ánh (bijection) dựa chặt vào miền xác định và đối miền đề cho (ℤ khác ℕ khác ℝ; theo Rosen thì ℕ = {0, 1, 2, …}) (Bài 2.5).</li>
  <li>Tôi làm được việc tính hàm hợp thành (f ∘ g)(x) = f(g(x)) đúng chiều từ phải sang trái và tính hàm sàn ⌊x⌋, hàm trần ⌈x⌉ không bị dính bẫy số âm (Bài 2.5).</li>
  <li>Tôi làm được bài tổng cấp số nhân hữu hạn/vô hạn (nhớ kiểm điều kiện |r| &lt; 1 và số hạng đầu thực sự tại k = m) cùng tổng lồng nhau có cận phụ thuộc bằng công thức đếm n − m + 1 số hạng (Bài 2.6).</li>
</ul>

<h3>Ôn nhanh mạch Chương 2</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Bài 2.3 · Câu 1–2</span>
    <span class="lz-t">Tập hợp, tập luỹ thừa &amp; chuỗi bit</span>
    <span class="lz-d">Luôn gộp phần tử trùng trước tiên, tách bạch ∅ với {∅}, tính |P(A)| = 2<sup>n</sup>, |A × B| = |A| · |B|, và đọc đúng chỉ số bit từ phần tử đầu tiên của U.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 2.4 · Câu 2–4</span>
    <span class="lz-t">Phép toán tập &amp; bao hàm – loại trừ</span>
    <span class="lz-d">Tính A − B bằng A ∩ B<sup>c</sup>, dùng BCNN lcm(a, b) cho phần giao bội chung trong |A ∪ B| = |A| + |B| − |A ∩ B|, và kiểm đẳng thức bằng phản ví dụ 1 phần tử hoặc bảng thành viên.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 2.5 · Câu 5–6</span>
    <span class="lz-t">Hàm số, hợp thành &amp; sàn/trần</span>
    <span class="lz-d">Soi miền xác định và đối miền trước khi kết luận đơn/toàn ánh, chạy f ∘ g từ phải sang trái, và luôn kéo ⌊x⌋ xuống về phía −∞ với số âm.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 2.6 · Câu 7–8</span>
    <span class="lz-t">Dãy số &amp; tổng ký hiệu Σ</span>
    <span class="lz-d">Đọc kỹ cận dưới: thay đúng số hạng đầu a · r<sup>m</sup> vào công thức tổng cấp số nhân vô hạn khi k chạy từ m, và đếm đủ (n − m + 1) số hạng trong tổng lồng nhau.</span>
  </div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Năm lỗi mất điểm nhanh nhất trong bài kiểm tra Chương 2.</strong> (1) Thấy công thức bậc nhất kiểu f(n) = 2n − 3 là chọn ngay song ánh mà quên mất đối miền là ℤ chứ không phải ℝ; (2) tính nhầm ⌊−4.5⌋ thành −4 thay vì −5; (3) đọc (f ∘ g)(x) từ trái sang phải thành g(f(x)); (4) trừ ⌊N / (a · b)⌋ thay vì ⌊N / lcm(a, b)⌋ khi a và b có ước chung lớn hơn 1; và (5) thay thẳng hệ số a vào a / (1 − r) dù tổng bắt đầu từ k = 1 chứ không phải k = 0. Dừng lại 5 giây soát đúng 5 điểm này trước khi chốt đáp án ở mỗi câu.</p></div>

<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-7-lab">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Bài 2.7 — Bài tập Chương 2 &amp; Mốc dự án 2</span><span class="lc-sub">Làm dưới 7/8 câu? Xem lại 7 bài tập kiểu Assignment có gợi ý 3 bậc và mã Python kiểm chứng trước khi làm lại quiz.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-2-quy-tac-dem">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Học tiếp trước PT1: Bài 6.2 — Nguyên lý đếm cơ bản</span><span class="lc-sub">Bám đúng lịch FLM FPTU (Buổi 15–16): học quy tắc nhân, cộng, trừ, chia trước khi bước vào Progress Test 1 (Buổi 18).</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101&amp;kind=PT">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAD101 — Luyện đề PT1 &amp; FE thật</span><span class="lc-sub">Bấm giờ làm thử đúng áp lực phòng thi (15 câu / 30 phút cho PT1) với bộ câu hỏi theo dạng đề thật của FPTU.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Bài giảng và bộ bài tập tiếng Anh miễn phí của MIT về tập hợp, hàm số, song ánh và kỹ thuật tính tổng.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "Let A = {∅, {∅}, 2, 2, {1, 1}} and B = {x, y, z}. What are the cardinalities |P(A)| and |A × B|, respectively?|||Cho A = {∅, {∅}, 2, 2, {1, 1}} và B = {x, y, z}. Lực lượng (bản số) |P(A)| và |A × B| lần lượt bằng bao nhiêu?",
            "options": [
              "32 and 15|||32 và 15",
              "8 and 9|||8 và 9",
              "16 and 12|||16 và 12",
              "16 and 7|||16 và 7"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is correct. First deduplicate A: 2 appears twice and {1, 1} = {1}, while ∅ and {∅} are two distinct elements (an empty box vs. a box containing an empty box). Thus A = {∅, {∅}, 2, {1}}, so |A| = 4 and |B| = 3. Therefore |P(A)| = 2⁴ = 16 and |A × B| = |A| · |B| = 4 · 3 = 12. Option A (32 and 15) is the classic trap of forgetting to deduplicate 2, 2 (counting |A| = 5); option B (8 and 9) merges ∅ and {∅} into one element; option D (16 and 7) adds |A| + |B| instead of multiplying.|||C đúng. Trước hết gộp phần tử trùng trong A: số 2 lặp hai lần chỉ tính một, {1, 1} = {1}, còn ∅ và {∅} là hai phần tử khác nhau (chiếc hộp rỗng khác với chiếc hộp chứa hộp rỗng). Do đó A = {∅, {∅}, 2, {1}} có |A| = 4 và |B| = 3. Suy ra |P(A)| = 2⁴ = 16 và |A × B| = |A| · |B| = 4 · 3 = 12. Phương án A (32 và 15) sai vì quên gộp hai số 2 trùng nhau nên đếm nhầm |A| = 5; phương án B (8 và 9) sai vì gom ∅ với {∅} làm một; phương án D (16 và 7) sai vì cộng |A| + |B| thay vì nhân."
          },
          {
            "question": "Let the ordered universal set be U = {0, 1, 2, 3, 4, 5, 6, 7, 8}. Subset A has bit string 101101110 and subset B has bit string 011001101. What is the difference set A − B?|||Cho tập vũ trụ có thứ tự U = {0, 1, 2, 3, 4, 5, 6, 7, 8}. Tập con A có chuỗi bit 101101110 và tập con B có chuỗi bit 011001101. Tập hiệu A − B là tập nào?",
            "options": [
              "{0, 3, 7}|||{0, 3, 7}",
              "{1, 4, 8}|||{1, 4, 8}",
              "{2, 5, 6}|||{2, 5, 6}",
              "{0, 1, 3, 7, 8}|||{0, 1, 3, 7, 8}"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is correct. For A − B = A ∩ Bᶜ, keep positions where A has bit 1 AND B has bit 0. Comparing 101101110 (A) and 011001101 (B) bit by bit gives 100100010. Since U starts at 0 (indices 0 through 8), the 1-bits sit at positions 0, 3, and 7, giving A − B = {0, 3, 7}. Option B ({1, 4, 8}) is the most tempting trap: numbering positions from 1 instead of 0; option C ({2, 5, 6}) computes A ∩ B (bitwise AND); option D ({0, 1, 3, 7, 8}) computes the symmetric difference A ⊕ B (bitwise XOR).|||A đúng. Để tìm A − B = A ∩ Bᶜ, giữ các vị trí mà bit của A bằng 1 VÀ bit của B bằng 0. So từng bit giữa 101101110 (A) và 011001101 (B) ta được chuỗi bit 100100010. Vì tập vũ trụ U bắt đầu từ 0 (chỉ số từ 0 đến 8), các bit 1 nằm ở vị trí 0, 3 và 7 nên A − B = {0, 3, 7}. Phương án B ({1, 4, 8}) là bẫy hay dính nhất do đánh số vị trí từ 1 thay vì 0; phương án C ({2, 5, 6}) tính nhầm sang giao A ∩ B (phép AND); phương án D ({0, 1, 3, 7, 8}) tính nhầm sang hiệu đối xứng A ⊕ B (phép XOR)."
          },
          {
            "question": "How many positive integers not exceeding 250 are divisible by 4 or 6?|||Có bao nhiêu số nguyên dương không vượt quá 250 chia hết cho 4 hoặc 6?",
            "options": [
              "63|||63",
              "93|||93",
              "103|||103",
              "83|||83"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is correct. Let A be the multiples of 4 and B the multiples of 6 in {1, …, 250}. Then |A| = ⌊250 / 4⌋ = 62 and |B| = ⌊250 / 6⌋ = 41. Numbers divisible by both 4 and 6 are multiples of lcm(4, 6) = 12 (not 4 × 6 = 24), so |A ∩ B| = ⌊250 / 12⌋ = 20. By inclusion–exclusion, |A ∪ B| = 62 + 41 − 20 = 83. Option B (93) is the classic trap of multiplying 4 × 6 = 24 and subtracting ⌊250 / 24⌋ = 10; option C (103) forgets to subtract the overlap; option A (63) subtracts 2 · 20 (counting numbers divisible by strictly one of 4 or 6).|||D đúng. Gọi A là tập các bội của 4 và B là tập các bội của 6 trong {1, …, 250}. Ta có |A| = ⌊250 / 4⌋ = 62 và |B| = ⌊250 / 6⌋ = 41. Số chia hết cho cả 4 và 6 là bội của BCNN lcm(4, 6) = 12 (KHÔNG phải 4 × 6 = 24), nên |A ∩ B| = ⌊250 / 12⌋ = 20. Theo nguyên lý bao hàm – loại trừ: |A ∪ B| = 62 + 41 − 20 = 83. Phương án B (93) là bẫy phổ biến nhất vì lấy 4 × 6 = 24 rồi trừ ⌊250 / 24⌋ = 10; phương án C (103) quên trừ phần giao; phương án A (63) trừ tới 2 · 20 (tính nhầm sang hiệu đối xứng — chỉ chia hết cho đúng một số)."
          },
          {
            "question": "Let A, B, and C be arbitrary subsets of a universal set U (where Xᶜ denotes the complement of X). Which of the following set identities is FALSE in general?|||Cho A, B, C là các tập con bất kỳ của tập vũ trụ U (với Xᶜ ký hiệu phần bù của X). Đẳng thức tập hợp nào sau đây SAI trong trường hợp tổng quát?",
            "options": [
              "(A ∪ B)ᶜ = Aᶜ ∩ Bᶜ|||(A ∪ B)ᶜ = Aᶜ ∩ Bᶜ",
              "A − (B − C) = (A − B) − C|||A − (B − C) = (A − B) − C",
              "(A − B) − C = A − (B ∪ C)|||(A − B) − C = A − (B ∪ C)",
              "A ∪ (A ∩ B) = A|||A ∪ (A ∩ B) = A"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is correct (this identity is FALSE). Set difference is NOT associative. Take the counterexample A = B = C = {1}: LHS = {1} − ({1} − {1}) = {1} − ∅ = {1}, while RHS = ({1} − {1}) − {1} = ∅ − {1} = ∅, so LHS ≠ RHS. Options A (De Morgan's law), C (removing B then removing C equals removing B ∪ C, since (A ∩ Bᶜ) ∩ Cᶜ = A ∩ (B ∪ C)ᶜ), and D (Absorption law) are all valid set identities. Option C often tempts learners who mistake it for the false one because its symbol flips from − to ∪ inside the parentheses.|||B đúng (đây là đẳng thức SAI). Phép hiệu tập hợp KHÔNG có tính kết hợp. Thử phản ví dụ A = B = C = {1}: vế trái = {1} − ({1} − {1}) = {1} − ∅ = {1}, trong khi vế phải = ({1} − {1}) − {1} = ∅ − {1} = ∅, hai vế khác nhau. Các phương án A (luật De Morgan), C (bỏ B rồi bỏ tiếp C đúng bằng bỏ B ∪ C vì (A ∩ Bᶜ) ∩ Cᶜ = A ∩ (B ∪ C)ᶜ) và D (luật hấp thụ) đều là đẳng thức đúng. Phương án C hay bị chọn nhầm vì thấy dấu − đổi thành ∪ trong ngoặc nhưng thực ra đó chính là hệ quả trực tiếp của De Morgan."
          },
          {
            "question": "Let f: ℤ → ℤ be the function defined by f(n) = 2n − 3. Which statement is TRUE?|||Cho hàm f: ℤ → ℤ xác định bởi f(n) = 2n − 3. Phát biểu nào sau đây ĐÚNG?",
            "options": [
              "f is one-to-one, but not onto|||f là đơn ánh, nhưng không phải toàn ánh",
              "f is both one-to-one and onto (bijective)|||f vừa đơn ánh vừa toàn ánh (song ánh)",
              "f is onto, but not one-to-one|||f là toàn ánh, nhưng không phải đơn ánh",
              "f is neither one-to-one nor onto|||f không phải đơn ánh cũng không phải toàn ánh"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is correct. First check one-to-one (injective): if f(a) = f(b), then 2a − 3 = 2b − 3, so a = b — hence f is one-to-one. Next check onto (surjective) on codomain ℤ: for every integer n, 2n − 3 is always odd, so no even integer in ℤ (for example y = 0, which would require n = 1.5 ∉ ℤ) has a preimage — hence f is NOT onto. Option B is the biggest exam trap: f(x) = 2x − 3 IS bijective on ℝ → ℝ, so students who overlook the domain/codomain ℤ → ℤ pick B immediately.|||A đúng. Kiểm tra đơn ánh (one-to-one): giả sử f(a) = f(b) ⇒ 2a − 3 = 2b − 3 ⇒ a = b, vậy f là đơn ánh. Kiểm tra toàn ánh (onto) trên đối miền ℤ: với mọi số nguyên n, biểu thức 2n − 3 luôn là số lẻ nên không có số nguyên chẵn nào (chẳng hạn y = 0 đòi hỏi n = 1.5 ∉ ℤ) có tiền ảnh trong ℤ — vậy f KHÔNG phải toàn ánh. Phương án B là bẫy lớn nhất của đề thi: trên ℝ → ℝ thì hàm bậc nhất 2x − 3 đúng là song ánh, nhưng đổi miền/đối miền sang ℤ → ℤ thì kết luận đổi ngay."
          },
          {
            "question": "Let f: ℝ → ℤ be f(x) = ⌊x / 2⌋ and g: ℤ → ℤ be g(n) = 3n + 6. What is the value of (f ∘ g)(−5)?|||Cho f: ℝ → ℤ với f(x) = ⌊x / 2⌋ và g: ℤ → ℤ với g(n) = 3n + 6. Giá trị của (f ∘ g)(−5) bằng bao nhiêu?",
            "options": [
              "0|||0",
              "−4|||−4",
              "−5|||−5",
              "−3|||−3"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is correct. Function composition (f ∘ g)(x) = f(g(x)) runs from RIGHT to LEFT: apply g first, then f. Step 1: g(−5) = 3(−5) + 6 = −9. Step 2: f(−9) = ⌊−9 / 2⌋ = ⌊−4.5⌋ = −5, because the floor rounds DOWN toward −∞ (the largest integer ≤ −4.5 is −5). Option B (−4) is the classic negative-floor trap of truncating −4.5 toward 0; option D (−3) reverses the order and computes (g ∘ f)(−5) = g(⌊−2.5⌋) = g(−3) = −3; option A (0) makes both mistakes at once (reversing order and truncating −2.5 to −2).|||C đúng. Hợp thành hàm (f ∘ g)(x) = f(g(x)) chạy từ PHẢI sang TRÁI: tính g trước, rồi mới đưa kết quả vào f. Bước 1: g(−5) = 3(−5) + 6 = −9. Bước 2: f(−9) = ⌊−9 / 2⌋ = ⌊−4.5⌋ = −5, vì hàm sàn làm tròn XUỐNG về phía −∞ (số nguyên lớn nhất ≤ −4.5 là −5). Phương án B (−4) là bẫy cắt phần thập phân hướng về 0 của số âm; phương án D (−3) tính ngược thứ tự sang (g ∘ f)(−5) = g(⌊−2.5⌋) = g(−3) = −3; phương án A (0) dính cả hai lỗi cùng lúc."
          },
          {
            "question": "Evaluate the infinite geometric series Σ(k = 1 to ∞) 12 · (1/3)ᵏ.|||Tính giá trị của tổng cấp số nhân vô hạn Σ(k = 1 tới ∞) 12 · (1/3)ᵏ.",
            "options": [
              "3|||3",
              "6|||6",
              "9|||9",
              "18|||18"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is correct. Here the common ratio is r = 1/3, and |r| = 1/3 < 1 so the series converges. Crucially, the index starts at k = 1 (not k = 0!), so the first term is a₁ = 12 · (1/3)¹ = 4. Using the infinite geometric sum formula (first term) / (1 − r) = 4 / (1 − 1/3) = 4 / (2/3) = 6. Option D (18) is the most common trap: plugging 12 directly into a / (1 − r) = 12 / (2/3) = 18 as if k started at 0; options C (9) and A (3) use 1 + r instead of 1 − r in the denominator (with k = 0 and k = 1, respectively).|||B đúng. Công bội r = 1/3 thoả |r| < 1 nên tổng hội tụ. Điểm mấu chốt là chỉ số bắt đầu từ k = 1 (KHÔNG phải k = 0!), nên số hạng đầu tiên là a₁ = 12 · (1/3)¹ = 4. Áp dụng công thức tổng vô hạn (số hạng đầu) / (1 − r) = 4 / (1 − 1/3) = 4 / (2/3) = 6. Phương án D (18) là bẫy hay dính nhất vì thay thẳng 12 vào a / (1 − r) = 12 / (2/3) = 18 như thể k bắt đầu từ 0; phương án C (9) và A (3) thay nhầm mẫu 1 + r thay vì 1 − r (lần lượt với k = 0 và k = 1)."
          },
          {
            "question": "Evaluate the double summation Σ(i = 1 to 4) Σ(j = i to 4) (2i + 1).|||Tính giá trị của tổng lồng nhau Σ(i = 1 tới 4) Σ(j = i tới 4) (2i + 1).",
            "options": [
              "26|||26",
              "70|||70",
              "96|||96",
              "50|||50"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is correct. For each fixed i, the inner expression (2i + 1) does not depend on j, and j runs from i to 4, giving (4 − i + 1) = 5 − i terms. Evaluating term by term: i = 1 gives 4 · 3 = 12; i = 2 gives 3 · 5 = 15; i = 3 gives 2 · 7 = 14; i = 4 gives 1 · 9 = 9. Adding them up: 12 + 15 + 14 + 9 = 50. Option A (26) is the classic off-by-one trap of counting (4 − i) terms instead of (4 − i + 1); option B (70) reverses the triangle to j = 1..i (giving 1·3 + 2·5 + 3·7 + 4·9); option C (96) ignores the lower limit j = i and sums over the full 4 × 4 rectangle j = 1..4.|||D đúng. Với mỗi i cố định, biểu thức trong là hằng số (2i + 1) không phụ thuộc j, còn j chạy từ i đến 4 nên có (4 − i + 1) = 5 − i số hạng. Tính từng giá trị i: i = 1 cho 4 · 3 = 12; i = 2 cho 3 · 5 = 15; i = 3 cho 2 · 7 = 14; i = 4 cho 1 · 9 = 9. Cộng lại: 12 + 15 + 14 + 9 = 50. Phương án A (26) là bẫy đếm thiếu 1 số hạng do lấy (4 − i) thay vì (4 − i + 1); phương án B (70) nhầm cận thành j = 1..i (cho 1·3 + 2·5 + 3·7 + 4·9); phương án C (96) bỏ qua cận dưới j = i và cộng cả hình chữ nhật j = 1..4."
          }
        ]
      },
    },
  ],
};
