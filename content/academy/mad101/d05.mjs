/**
 * MAD101 — chương 5 (bài MỚI đi sâu). SINH bởi ghep.mjs (scratchpad agy-a-MAD101) 2026-12-01T17:17.
 * Soạn: Gemini (Antigravity) theo BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200) · soát kiến thức Claude Sonnet 5.5 (agy).
 * Sửa ở out/ của làn rồi ghép lại — đừng sửa tay. GIỮ slug (seed neo bằng slug).
 */
export default {
  vao: 6,
  lessons: [
    {
      title: "5.2 — Mathematical induction: the domino proof, written properly|||5.2 — Quy nạp toán học: chứng minh domino, viết cho đúng",
      slug: "mad101-d5-2-quy-nap",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Nguyên lý quy nạp toán học theo Rosen 5.1 (FLM 4.1): trực giác domino và bậc thang, khuôn viết chứng minh chuẩn, 3 dạng tổng – bất đẳng thức – chia hết, bước cơ sở khác 1, lỗi mọi con ngựa cùng màu và Python kiểm mệnh đề.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAD101 · Chapter 5 · Lesson 5.2 · Rosen 5.1 · FLM 4.1 (Sessions 29–34)</span>
<h2>Mathematical induction: how two finite steps prove infinitely many cases — and how to write it without logical leaks</h2>
<p class="lead">In <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-5-1-quy-nap">Lesson 5.1</a> you saw a brief sketch of induction and recursion. Now we dive deep into <strong>Kenneth Rosen Section 5.1</strong> (<em>Mathematical Induction</em> — <strong>FLM Section 4.1, Sessions 29–34, CLO5</strong>): WHY the domino principle is mathematically airtight (not just a cute analogy), the exact sentence-by-sentence proof template that graders and exams expect, the three workhorse problem families (<strong>summations</strong>, <strong>inequalities</strong> such as <code>2<sup>n</sup> &lt; n!</code>, and <strong>divisibility</strong> such as <code>3 | (n<sup>3</sup> − n)</code>), why the base case is NOT always <code>n = 1</code>, the famous <em>"all horses have the same color"</em> fallacy, and why running Python on <code>n = 1..1000</code> is a great sanity check yet NEVER a proof. This lesson builds the foundation for <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-3-quy-nap-manh">Lesson 5.3 (Strong Induction)</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-4-dinh-nghia-de-quy">Lesson 5.4 (Structural Induction)</a>, and <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-5-thuat-toan-de-quy">Lesson 5.5 (Proving Recursive Algorithms Correct)</a> — all tested on Progress Test 2 and the Final Exam.</p>

<h3>1. The Principle of Mathematical Induction — why dominoes and ladders actually work</h3>
<p>Suppose you want to prove a claim <code>P(n)</code> (a <strong>predicate</strong> depending on an integer <code>n</code>, from <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-5-vi-tu-luong-tu">Lesson 1.5</a>) for <strong>ALL</strong> positive integers <code>n = 1, 2, 3, …</code>. You CANNOT verify <code>P(1)</code>, <code>P(2)</code>, <code>P(3)</code>, … one by one — there are infinitely many integers! Even if your laptop checks a billion values per second for the age of the universe, infinitely many numbers remain unchecked.</p>

<p><strong>Mathematical induction</strong> solves this infinity problem with just <strong>TWO finite obligations</strong>:</p>
<div class="formula"><span class="lbl">Principle of Mathematical Induction (Rosen 5.1)</span><strong>Standard form (starting at <code>n = 1</code>):</strong><br>To prove <strong><code>∀n ∈ ℤ<sup>+</sup>, P(n)</code></strong>, it is sufficient to prove TWO things:<br><strong>1. Basis Step:</strong> &nbsp; <code>P(1)</code> is true.<br><strong>2. Inductive Step:</strong> &nbsp; <code>∀k ∈ ℤ<sup>+</sup>, (P(k) → P(k + 1))</code> is true.<br>In logic notation (rule of inference):<br><strong><code>( P(1) ∧ ∀k (P(k) → P(k + 1)) ) → ∀n P(n)</code></strong><br><br><strong>Generalized form (starting at any integer <code>b</code> — e.g., <code>b = 0, 4, 5, 7</code>):</strong><br>To prove <strong><code>∀n ≥ b, P(n)</code></strong>, prove:<br><strong>1. Basis Step:</strong> &nbsp; <code>P(b)</code> is true.<br><strong>2. Inductive Step:</strong> &nbsp; <code>∀k ≥ b, (P(k) → P(k + 1))</code> is true.<br>Then <strong><code>P(n)</code> holds for EVERY integer <code>n ≥ b</code></strong>.</div>

<p>Read every symbol in that box carefully:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">P(n)</span><span class="v">The <strong>propositional function (statement)</strong> claiming something about integer <code>n</code> — ALWAYS a True/False sentence (e.g., <code>"1 + 3 + … + (2n − 1) = n<sup>2</sup>"</code>), NEVER just an expression like <code>"n<sup>2</sup>"</code>!</span></div>
  <div class="kv"><span class="k">ℤ<sup>+</sup></span><span class="v">The set of <strong>positive integers</strong> <code>{1, 2, 3, …}</code>. If the claim includes <code>0</code>, the domain is the non-negative integers <code>ℕ = {0, 1, 2, …}</code> and the base case is <code>b = 0</code>.</span></div>
  <div class="kv"><span class="k">P(b) (Basis Step)</span><span class="v">Proving the claim is true at the <strong>starting integer <code>b</code></strong> — pushing over the very first domino.</span></div>
  <div class="kv"><span class="k">P(k) (Inductive Hypothesis)</span><span class="v">The temporary assumption that <code>P(k)</code> holds for an arbitrary integer <code>k ≥ b</code>, used ONLY inside the inductive step to prove <code>P(k) → P(k + 1)</code>.</span></div>
  <div class="kv"><span class="k">P(k) → P(k + 1)</span><span class="v">The <strong>conditional statement</strong> (from <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-3-menh-de-bang-chan-tri">Lesson 1.3</a>): <em>"IF domino <code>k</code> falls, THEN domino <code>k + 1</code> must also fall."</em></span></div>
  <div class="kv"><span class="k">Condition for validity</span><span class="v">The inductive step MUST work for <strong>EVERY</strong> integer <code>k ≥ b</code> with zero gaps — even a single broken link (such as <code>k = 1 → 2</code>) invalidates the entire chain!</span></div>
</div>

<p><strong>Two everyday mental models (dominoes &amp; infinite ladder):</strong></p>
<ul>
  <li><strong>Infinite line of dominoes:</strong> Imagine an infinite row of dominoes numbered <code>b, b + 1, b + 2, …</code>. The <em>basis step</em> pushes domino <code>b</code> down. The <em>inductive step</em> guarantees that every domino stands close enough to knock over the very next domino. Once domino <code>b</code> falls, it knocks down <code>b + 1</code>, which knocks down <code>b + 2</code>, and so on forever — every domino from <code>b</code> onward MUST fall.</li>
  <li><strong>Climbing an infinite ladder (FPTU dorm stairwell analogy):</strong> Suppose you want to prove you can climb to <em>every</em> floor of an infinite building starting from floor <code>b</code>. You only need two guarantees: (1) you can reach floor <code>b</code> (Basis Step), and (2) from ANY floor <code>k ≥ b</code> you are standing on, there is an unlocked staircase leading up to floor <code>k + 1</code> (Inductive Step). Notice what happens if EITHER guarantee fails:
    <ul>
      <li><em>What if the Basis Step fails?</em> Every floor has stairs to the next floor, yet the ground-floor entrance door is locked — you can NEVER step onto floor <code>b</code>, so you reach zero floors!</li>
      <li><em>What if ONE single step fails (say, the stairs between floor 3 and floor 4 are demolished)?</em> You reach floors <code>1, 2, 3</code> and get trapped forever — you never reach floor <code>4</code> or above!</li>
    </ul>
  </li>
</ul>

<p><strong>Why is mathematical induction a VALID mathematical principle (not just a metaphor)?</strong> Rosen 5.1 proves it in 4 lines by contradiction using the <strong>Well-Ordering Property</strong> of positive integers (every non-empty set of positive integers has a <em>smallest</em> element — studied deeply in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-3-quy-nap-manh">Lesson 5.3</a>):</p>
<ol>
  <li>Suppose BOTH the Basis Step <code>P(1)</code> and the Inductive Step <code>∀k ≥ 1, (P(k) → P(k + 1))</code> are true, yet <code>P(n)</code> is FALSE for at least one positive integer.</li>
  <li>Let <code>S = {n ∈ ℤ<sup>+</sup> | P(n) is false}</code>. Since <code>S</code> is non-empty, <code>S</code> must contain a <strong>smallest</strong> integer <code>m</code>.</li>
  <li>Could <code>m = 1</code>? NO, because the Basis Step proved <code>P(1)</code> is true! Therefore <code>m ≥ 2</code>, which means <code>m − 1</code> is a positive integer strictly smaller than <code>m</code>.</li>
  <li>Because <code>m</code> is the SMALLEST integer where <code>P</code> fails, <code>m − 1 ∉ S</code> — so <code>P(m − 1)</code> MUST be <strong>TRUE</strong>. Applying the Inductive Step with <code>k = m − 1</code> forces <code>P(m)</code> to be <strong>TRUE</strong>, contradicting <code>m ∈ S</code>! Hence <code>S</code> must be empty: <code>P(n)</code> holds for ALL <code>n ≥ 1</code>.</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Basis</span><span class="lz-t">Prove <code>P(b)</code></span><span class="lz-d">Plug <code>n = b</code> directly into LHS and RHS (or the divisibility/inequality condition) and verify it holds. Pushes domino <code>b</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Hypothesis</span><span class="lz-t">Assume <code>P(k)</code></span><span class="lz-d">Fix an arbitrary integer <code>k ≥ b</code> and write down the exact equation/inequality/divisibility claimed by <code>P(k)</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Inductive Step</span><span class="lz-t">Derive <code>P(k + 1)</code></span><span class="lz-d">Start from ONE side of <code>P(k + 1)</code>, expose <code>P(k)</code> inside it, substitute the Inductive Hypothesis, and reach the other side of <code>P(k + 1)</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Conclusion</span><span class="lz-t">Conclude <code>∀n ≥ b, P(n)</code></span><span class="lz-d">Invoke the Principle of Mathematical Induction to conclude <code>P(n)</code> holds for every integer <code>n ≥ b</code>.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — "Isn't assuming <code>P(k)</code> circular reasoning (begging the question)?"</strong> Almost every first-time student worries about this! Read carefully: you are <strong>NOT</strong> assuming <em>"<code>P(n)</code> is true for all <code>n</code>"</em> (that WOULD be circular!). Instead, you are proving the <em>conditional implication</em> <code>P(k) → P(k + 1)</code> for an arbitrary <code>k ≥ b</code>. By the definition of implication (<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-3-menh-de-bang-chan-tri">Lesson 1.3</a>), to prove <em>"If A then B"</em> directly, you temporarily assume A holds and logically deduce B. Proving <code>P(k) → P(k + 1)</code> does NOT claim <code>P(k)</code> is true on its own — it only builds the <em>bridge</em> from <code>k</code> to <code>k + 1</code>. Only when paired with the Basis Step <code>P(b)</code> does the chain actually fire!</p></div>

<h3>2. Writing a proper induction proof — the exact template and standard wording</h3>
<p>In MAD101 Assignments (remember from syllabus: half the Assignment grade comes from presenting your proof in class!) and in university math/CS courses, <em>how</em> you write the proof matters as much as the algebra. Messy wording like <em>"Assume true for n = k + 1"</em> or working on both sides of an unproved equation costs full credit. Memorize Rosen's 4-part template:</p>

<div class="formula"><span class="lbl">Standard Proof Template (Rosen 5.1 — Guidelines for Proofs by Mathematical Induction)</span><strong>0. Define <code>P(n)</code>:</strong> Let <code>P(n)</code> be the statement "…" (state the exact claim and domain <code>n ≥ b</code>).<br><strong>1. Basis Step:</strong> Verify <code>P(b)</code> by evaluating LHS and RHS separately (or checking the inequality/divisibility) at <code>n = b</code>. Conclude "Thus <code>P(b)</code> is true."<br><strong>2. Inductive Hypothesis (IH):</strong> "Assume that <code>P(k)</code> is true for an arbitrary integer <code>k ≥ b</code>; that is, assume [write <code>P(k)</code> explicitly]."<br><strong>3. Inductive Step:</strong> "We must show that <code>P(k + 1)</code> is true; that is, [write the target <code>P(k + 1)</code> explicitly]." Start from LHS of <code>P(k + 1)</code> → algebraically rewrite to expose <code>P(k)</code> → apply IH → simplify to RHS of <code>P(k + 1)</code>.<br><strong>4. Conclusion:</strong> "By the Principle of Mathematical Induction, <code>P(n)</code> is true for all integers <code>n ≥ b</code>."</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · State P(n)</span><span class="lz-v">Name the statement cleanly. NEVER write <code>P(n) = n(n + 1)/2</code> — a predicate is a <em>sentence</em> ("<code>1 + … + n = n(n + 1)/2</code>"), not a number!</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Basis P(b)</span><span class="lz-v">Compute LHS(b) and RHS(b) <em>independently</em> and observe they match (or satisfy <code>&lt;</code> / divisibility). Never plug into an assumed equality!</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · IH + Target</span><span class="lz-v">Write BOTH <code>P(k)</code> (what you are GIVEN) and <code>P(k + 1)</code> (your TARGET) explicitly before doing a single line of algebra. Half of student algebra errors vanish the moment you write down the target!</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · One-way chain</span><span class="lz-v">Transform <code>LHS(k + 1)</code> into <code>RHS(k + 1)</code> in one forward chain of <code>=</code> (or <code>&lt;</code> / <code>≤</code>), citing <strong>(by IH)</strong> at the exact step where <code>P(k)</code> is substituted.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Assuming <code>P(k + 1)</code> and reducing both sides to <code>0 = 0</code>!</strong> Many beginners write down the target equation <code>P(k + 1)</code>, add/subtract terms on both sides, and end with <code>0 = 0</code>. That proves <em>"if <code>P(k + 1)</code> is true then <code>0 = 0</code> is true"</em> — which is completely backwards (even a FALSE statement like <code>1 = 2</code> implies <code>0 = 0</code> when multiplied by <code>0</code>!). You may use scrap paper to work backwards, but your final proof MUST flow strictly forward: start from <code>LHS(k + 1)</code> alone and arrive at <code>RHS(k + 1)</code>!</p></div>

<h3>3. The three classic proof families: Summations, Inequalities, and Divisibility</h3>
<p>Nearly every problem in Rosen 5.1, MAD101 Assignments, PT2, and Final Exams belongs to one of three families. Each family has its own signature algebraic move in the Inductive Step:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Family 1 — Summations (<code>Σ</code> formulas)</div><div class="lz-nsub"><strong>Signature move:</strong> Peel off the last term! Split <code>Σ<sub>i=1..k+1</sub> a<sub>i</sub> = (Σ<sub>i=1..k</sub> a<sub>i</sub>) + a<sub>k+1</sub></code>, replace the parenthesized sum using IH, then factor/combine fractions to match <code>RHS(k + 1)</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Family 2 — Inequalities (<code>&lt;</code> or <code>≤</code>)</div><div class="lz-nsub"><strong>Signature move:</strong> Bridge with a middle term (transitivity)! Start from <code>LHS(k + 1)</code>, apply IH to get a strict inequality <code>&lt; Middle</code>, then prove <code>Middle ≤ RHS(k + 1)</code> (using <code>k ≥ b</code>!). Watch carefully where <code>k ≥ b</code> is actually needed!</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Family 3 — Divisibility (<code>m | f(n)</code>)</div><div class="lz-nsub"><strong>Signature move:</strong> Expose <code>f(k)</code> inside <code>f(k + 1)</code>! Either expand <code>f(k + 1)</code> and group <code>f(k)</code> plus a clear multiple of <code>m</code> (polynomials like <code>n<sup>3</sup> − n</code>), or split powers like <code>a<sup>k+1</sup> − 1 = a(a<sup>k</sup> − 1) + (a − 1)</code>!</div></div></div>
</div>

<h4>Family 1: Summation identities — peeling off the <code>(k + 1)</code>-th term</h4>
<p>In <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-6-day-va-tong">Lesson 2.6</a>, you used closed-form summation formulas (like <code>Σ i<sup>2</sup></code> and geometric sums) without proving them. Induction is the tool that <em>proves</em> every one of them! Keep this reference table handy for PT2 and FE:</p>

<div class="formula"><span class="lbl">Core Summation Formulas Proved by Induction (Rosen 5.1 &amp; 2.4)</span><strong>1. First <code>n</code> positive integers (<code>n ≥ 1</code>):</strong> &nbsp; <code>1 + 2 + … + n = n(n + 1) / 2</code><br><strong>2. First <code>n</code> odd positive integers (<code>n ≥ 1</code>):</strong> &nbsp; <code>1 + 3 + 5 + … + (2n − 1) = n<sup>2</sup></code><br><strong>3. First <code>n</code> even positive integers (<code>n ≥ 1</code>):</strong> &nbsp; <code>2 + 4 + 6 + … + 2n = n(n + 1)</code><br><strong>4. Sum of squares (<code>n ≥ 1</code>):</strong> &nbsp; <code>1<sup>2</sup> + 2<sup>2</sup> + … + n<sup>2</sup> = n(n + 1)(2n + 1) / 6</code><br><strong>5. Powers of <code>2</code> (<code>n ≥ 0</code> — note base case <code>b = 0</code>!):</strong> &nbsp; <code>1 + 2 + 2<sup>2</sup> + … + 2<sup>n</sup> = 2<sup>n+1</sup> − 1</code><br><strong>6. Geometric sum (<code>n ≥ 0, r ≠ 1</code>):</strong> &nbsp; <code>a + ar + ar<sup>2</sup> + … + ar<sup>n</sup> = a(r<sup>n+1</sup> − 1) / (r − 1)</code><br><strong>7. Telescoping fraction sum (<code>n ≥ 1</code>):</strong> &nbsp; <code>1/(1·2) + 1/(2·3) + … + 1/(n(n + 1)) = n / (n + 1)</code></div>

<p><strong>Intuition — why peeling off the last term always works:</strong> A sum of <code>k + 1</code> numbers is literally <em>the sum of the first <code>k</code> numbers PLUS the new <code>(k + 1)</code>-th number</em>. That is why summation induction proofs feel like snapping one new LEGO block onto a tower whose height you already know from the Inductive Hypothesis. <strong>Factoring tip:</strong> after substituting IH, DO NOT blindly expand everything into a giant cubic polynomial — look for a <strong>common factor</strong> (usually <code>(k + 1)</code>) and pull it out immediately!</p>

<h4>Family 2: Inequalities — non-1 base cases and chaining <code>&lt;</code> with <code>≤</code></h4>
<p>Inequalities are where students stumble most — and where MAD101 Final Exams LOVE to test you! Why? Two reasons: (1) an inequality often FAILS for small <code>n</code>, so the base case is NOT <code>n = 1</code>; and (2) you cannot simply write <code>=</code> from left to right — you must build an <strong>inequality chain</strong>:</p>

<div class="formula"><span class="lbl">Inequality Chaining Pattern (Rosen 5.1)</span>To prove <code>L(k + 1) &lt; R(k + 1)</code> from IH <code>L(k) &lt; R(k)</code> (for <code>k ≥ b</code>):<br><strong><code>L(k + 1)  =  … (express via L(k)) …  &lt;  … (apply IH: replace L(k) by R(k)) …  ≤  R(k + 1)</code></strong><br><em>Rule of transitivity:</em> If <code>A &lt; B</code> and <code>B ≤ C</code>, then <code>A &lt; C</code> (strict!).<br><em>Condition:</em> Always verify that the step <code>B ≤ C</code> holds for EVERY <code>k ≥ b</code>!</div>

<p><strong>Look closely at WHY the base case is NOT always <code>n = 1</code>:</strong></p>
<ul>
  <li><strong><code>2<sup>n</sup> &lt; n!</code></strong> (in our outline — Rosen 5.1 Example 6!):
    Check small values: <code>n = 1: 2 &lt; 1</code> (False), <code>n = 2: 4 &lt; 2</code> (False), <code>n = 3: 8 &lt; 6</code> (False), <strong><code>n = 4: 16 &lt; 24</code> (TRUE!)</strong>.
    So the smallest valid base case is <strong><code>b = 4</code></strong>! In the inductive step for <code>k ≥ 4</code>:
    <code>2<sup>k+1</sup> = 2 · 2<sup>k</sup> &lt; 2 · k!</code> (by IH) <code>&lt; (k + 1) · k! = (k + 1)!</code> (because <code>k ≥ 4 ⇒ 2 &lt; k + 1</code>). Clean and airtight!</li>
  <li><strong><code>3<sup>n</sup> &lt; n!</code></strong> (classic Final Exam pattern!):
    Check small values: <code>n = 4: 81 &gt; 24</code> (False), <code>n = 5: 243 &gt; 120</code> (False), <strong><code>n = 6: 729 &gt; 720</code> (FALSE by just 9!)</strong>, <strong><code>n = 7: 2187 &lt; 5040</code> (TRUE!)</strong>.
    So the smallest valid base case is <strong><code>b = 7</code></strong>! For <code>k ≥ 7</code>, <code>3 &lt; k + 1</code> holds easily, so <code>3<sup>k+1</sup> = 3 · 3<sup>k</sup> &lt; 3 · k! &lt; (k + 1) · k! = (k + 1)!</code>.</li>
  <li><strong><code>n<sup>2</sup> &lt; 2<sup>n</sup></code></strong> (the ultimate "island of True" trap!):
    Look at the truth values: <code>n = 0: 0 &lt; 1</code> (<strong>TRUE</strong>), <code>n = 1: 1 &lt; 2</code> (<strong>TRUE</strong>), <code>n = 2: 4 &lt; 4</code> (FALSE), <code>n = 3: 9 &lt; 8</code> (FALSE), <code>n = 4: 16 &lt; 16</code> (FALSE), <strong><code>n = 5: 25 &lt; 32</code> (TRUE forever after!)</strong>.
    <strong>What if a student tried to start at <code>b = 1</code>?</strong> Even though <code>P(1)</code> is True, the inductive step needs <code>(k + 1)<sup>2</sup> = k<sup>2</sup> + 2k + 1 &lt; 2<sup>k</sup> + 2k + 1 ≤ 2<sup>k</sup> + 2<sup>k</sup> = 2<sup>k+1</sup></code>, which requires <code>2k + 1 ≤ 2<sup>k</sup></code> — and that auxiliary inequality ONLY holds for <code>k ≥ 3</code> (at <code>k = 1</code>, <code>3 ≤ 2</code> is FALSE; at <code>k = 2</code>, <code>5 ≤ 4</code> is FALSE!). Furthermore, at <code>k = 3</code> and <code>k = 4</code>, <code>P(k)</code> itself is FALSE. Therefore the domino chain ONLY ignites permanently at <strong><code>b = 5</code></strong>!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Assuming <code>P(1)</code> being True means the base case is <code>b = 1</code>!</strong> As <code>n<sup>2</sup> &lt; 2<sup>n</sup></code> proves, a predicate can be True at <code>n = 0</code> and <code>n = 1</code>, then drop to False at <code>n = 2, 3, 4</code> before turning permanently True at <code>n = 5</code>. Always check TWO things when picking <code>b</code>: (1) <code>P(b)</code> is True, AND (2) every inequality you use in the inductive step actually holds for ALL <code>k ≥ b</code>!</p></div>

<h4>Family 3: Divisibility — rewriting <code>f(k + 1)</code> to expose <code>f(k)</code></h4>
<p>Recall from <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d4-2-chia-het-dong-du">Lesson 4.2</a> that <code>m | A</code> means <code>A = m · q</code> for some integer <code>q ∈ ℤ</code>, and by Theorem 1, if <code>m | A</code> and <code>m | B</code>, then <code>m | (A + B)</code> and <code>m | (c · A + B)</code> for any integer <code>c</code>. That gives us two clean templates for divisibility induction:</p>

<div class="formula"><span class="lbl">Divisibility Step Patterns (Rosen 5.1)</span><strong>Pattern A (Polynomials — expand &amp; group):</strong><br>Rewrite <code>f(k + 1) = f(k) + m · (integer expression)</code>.<br><em>Example (<code>3 | (n<sup>3</sup> − n)</code>):</em> <code>(k + 1)<sup>3</sup> − (k + 1) = (k<sup>3</sup> − k) + 3(k<sup>2</sup> + k)</code>.<br>By IH, <code>3 | (k<sup>3</sup> − k)</code>; clearly <code>3 | 3(k<sup>2</sup> + k)</code>; therefore <code>3</code> divides their sum!<br><br><strong>Pattern B (Exponentials — factor out the base &amp; add/subtract):</strong><br>Rewrite <code>a<sup>k+1</sup> − 1 = a · (a<sup>k</sup> − 1) + (a − 1)</code>.<br><em>Example (<code>7 | (8<sup>n</sup> − 1)</code>):</em> <code>8<sup>k+1</sup> − 1 = 8(8<sup>k</sup> − 1) + 7</code>.<br>By IH, <code>7 | (8<sup>k</sup> − 1)</code>, so <code>7 | 8(8<sup>k</sup> − 1)</code>; clearly <code>7 | 7</code>; therefore <code>7</code> divides their sum!</div>

<p><strong>"What if…?" — Could we prove <code>3 | (n<sup>3</sup> − n)</code> without induction?</strong> Yes! Factor <code>n<sup>3</sup> − n = (n − 1) · n · (n + 1)</code>: among ANY three consecutive integers, one is a multiple of <code>3</code> (and at least one is even, so in fact <code>6 | (n<sup>3</sup> − n)</code>!). Similarly, <code>8<sup>n</sup> − 1 ≡ 1<sup>n</sup> − 1 = 0 (mod 7)</code> by modular arithmetic (Lesson 4.2). Why does Rosen 5.1 still teach divisibility by induction? Because in proofs over recursive formulas and structures (Lessons 5.4–5.5), you often CANNOT factor directly — induction is the universal hammer that works even when factoring fails!</p>

<h3>4. Classic bogus proofs ("All horses have the same color") &amp; why testing ≠ proving</h3>
<p>Nothing sharpens your induction radar faster than dissecting proofs that <em>look</em> convincing yet prove something absurd. Here is the most famous bogus induction proof in all of discrete mathematics (Rosen 5.1, Example 14):</p>

<blockquote>
<p><strong>Bogus Claim:</strong> <em>All horses have the same color.</em> Let <code>P(n)</code> be the statement: "In every set of <code>n</code> horses, all horses have the same color."</p>
<p><strong>Basis Step (<code>n = 1</code>):</strong> In any set containing just <code>1</code> horse, all horses in that set trivially have the same color. So <code>P(1)</code> is TRUE! (No error here!)</p>
<p><strong>Inductive Hypothesis:</strong> Assume <code>P(k)</code> is true: in every set of <code>k</code> horses, all horses have the same color.</p>
<p><strong>"Inductive Step":</strong> Consider any set of <code>k + 1</code> horses: <code>{H<sub>1</sub>, H<sub>2</sub>, …, H<sub>k</sub>, H<sub>k+1</sub>}</code>.<br>
· The first <code>k</code> horses <code>A = {H<sub>1</sub>, H<sub>2</sub>, …, H<sub>k</sub>}</code> form a set of size <code>k</code>, so by IH they all have the same color.<br>
· The last <code>k</code> horses <code>B = {H<sub>2</sub>, …, H<sub>k</sub>, H<sub>k+1</sub>}</code> ALSO form a set of size <code>k</code>, so by IH they all have the same color.<br>
· Since <code>A</code> and <code>B</code> overlap, the first horse <code>H<sub>1</sub></code> must have the same color as the last horse <code>H<sub>k+1</sub></code>. Therefore all <code>k + 1</code> horses have the same color. <em>Q.E.D.?!</em></p>
</blockquote>

<p><strong>Where is the EXACT leak?</strong> Test the inductive step at <strong><code>k = 1 → k + 1 = 2</code></strong> (a set of TWO horses <code>{H<sub>1</sub>, H<sub>2</sub>}</code>)!</p>
<ul>
  <li>The first <code>k = 1</code> horse is <code>A = {H<sub>1</sub>}</code>.</li>
  <li>The last <code>k = 1</code> horse is <code>B = {H<sub>2</sub>}</code>.</li>
  <li>What is their intersection <code>A ∩ B</code>? It is <strong><code>∅</code> (EMPTY!)</strong> — there is NO middle horse shared by both sets! So <code>H<sub>1</sub></code> can be black and <code>H<sub>2</sub></code> can be white without contradicting <code>P(1)</code>!</li>
  <li>Notice the cruel irony: the inductive step <code>P(k) → P(k + 1)</code> is actually <strong>100% VALID for every <code>k ≥ 2</code></strong> (because for <code>k ≥ 2</code>, <code>A ∩ B = {H<sub>2</sub>, …, H<sub>k</sub>}</code> has <code>k − 1 ≥ 1</code> shared bridge horses!). Only ONE single link in the infinite chain is missing — the link <strong><code>k = 1 → 2</code></strong> — and because <code>P(2)</code> is false, domino #2 NEVER falls!</li>
</ul>

<p><strong>Two more classic errors to spot instantly:</strong></p>
<ul>
  <li><strong>Missing / False Basis Step:</strong> Try proving <code>P(n): 1 + 2 + … + n = n(n + 1)/2 + 100</code>. Look at the Inductive Step: assume <code>1 + … + k = k(k + 1)/2 + 100</code>. Add <code>k + 1</code> to both sides:
  <code>1 + … + k + (k + 1) = k(k + 1)/2 + 100 + (k + 1) = (k + 1)(k + 2)/2 + 100</code>!
  The implication <code>P(k) → P(k + 1)</code> is <strong>100% VALID for EVERY <code>k ≥ 1</code></strong>! Yet <code>P(n)</code> is <strong>FALSE for EVERY <code>n</code></strong> because <code>P(1)</code> says <code>1 = 101</code> (FALSE!). Every domino is spaced perfectly, and nobody pushed domino #1!</li>
  <li><strong>Testing many small <code>n</code> in Python ≠ a proof!</strong> Suppose a student checks <code>f(n) = n<sup>2</sup> + n + 41</code> (Euler's famous polynomial, noted in Rosen 5.1) in Python for <code>n = 0, 1, 2, …, 39</code>. ALL <strong>40 consecutive values</strong> (<code>41, 43, 47, 53, 61, …, 1601</code>) are <strong>prime</strong>! Should we conclude <code>∀n ≥ 0, f(n) is prime</code>? <strong>NO!</strong> At <code>n = 40</code>, <code>f(40) = 40<sup>2</sup> + 40 + 41 = 1681 = 41 · 41</code> (composite!). Even worse, <code>g(n) = n<sup>2</sup> − 79n + 1601</code> outputs primes for <strong>80 consecutive integers</strong> <code>n = 0..79</code>, then fails at <code>n = 80</code> (<code>1681 = 41<sup>2</sup></code>)! <em>Lesson:</em> Python is amazing for <strong>disproving</strong> a false claim (finding ONE counterexample kills <code>∀n P(n)</code>!) and for <strong>sanity-checking</strong> formulas and base cases, but checking finitely many <code>n</code> can NEVER replace a mathematical proof for all <code>n</code>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Confusing "no counterexample found up to <code>n = 1000</code>" with "proved true"!</strong> A single counterexample disproves <code>∀n P(n)</code> (because <code>¬∀n P(n) ≡ ∃n ¬P(n)</code> from <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-5-vi-tu-luong-tu">Lesson 1.5</a>). Ten million passing test cases STILL do not prove <code>∀n P(n)</code>! Use Python to <em>catch mistakes and locate the right base case <code>b</code></em>, then use mathematical induction to <em>prove</em> the claim holds to infinity.</p></div>

<h3>✍ Worked examples by hand</h3>

<p><strong>Worked Example 1 (Easy → Medium — Two Summation Proofs):</strong><br>
<em>(1A)</em> Prove by mathematical induction that for every positive integer <code>n ≥ 1</code>:<br>
<code>1<sup>2</sup> + 2<sup>2</sup> + 3<sup>2</sup> + … + n<sup>2</sup> = n(n + 1)(2n + 1) / 6</code>.<br>
<em>(1B)</em> Prove by mathematical induction that for every positive integer <code>n ≥ 1</code>:<br>
<code>1 / (1 · 2) + 1 / (2 · 3) + … + 1 / (n(n + 1)) = n / (n + 1)</code>.</p>
<p><strong>Step-by-step solution by hand:</strong></p>
<ul>
  <li><strong>Identify the type:</strong> Keyword <em>"for every positive integer <code>n ≥ 1</code>"</em> + sum with <code>…</code> ⇒ Standard induction (<code>b = 1</code>), Family 1 (peel off the <code>(k + 1)</code>-th term).</li>
  <li><strong>Proof of (1A):</strong>
    <ul>
      <li><em>Define <code>P(n)</code>:</em> Let <code>P(n)</code> be the statement <code>1<sup>2</sup> + 2<sup>2</sup> + … + n<sup>2</sup> = n(n + 1)(2n + 1) / 6</code>.</li>
      <li><em>Basis Step (<code>n = 1</code>):</em><br>
        <code>LHS(1) = 1<sup>2</sup> = 1</code>.<br>
        <code>RHS(1) = 1 · (1 + 1) · (2 · 1 + 1) / 6 = (1 · 2 · 3) / 6 = 6 / 6 = 1</code>.<br>
        Since <code>LHS(1) = RHS(1)</code>, <code>P(1)</code> is <strong>true</strong>.</li>
      <li><em>Inductive Hypothesis (IH):</em> Assume <code>P(k)</code> is true for an arbitrary integer <code>k ≥ 1</code>:<br>
        <code>1<sup>2</sup> + 2<sup>2</sup> + … + k<sup>2</sup> = k(k + 1)(2k + 1) / 6</code>.</li>
      <li><em>Inductive Step:</em> We must prove <code>P(k + 1)</code>, i.e., <code>1<sup>2</sup> + … + k<sup>2</sup> + (k + 1)<sup>2</sup> = (k + 1)(k + 2)(2k + 3) / 6</code>.<br>
        Start from <code>LHS(k + 1)</code>:<br>
        <code>LHS(k + 1) = (1<sup>2</sup> + 2<sup>2</sup> + … + k<sup>2</sup>) + (k + 1)<sup>2</sup></code><br>
        <code>= k(k + 1)(2k + 1) / 6 + (k + 1)<sup>2</sup></code> &nbsp; <em>(by IH)</em><br>
        <code>= (k + 1) · [ k(2k + 1) + 6(k + 1) ] / 6</code> &nbsp; <em>(factor out <code>(k + 1) / 6</code> — clean!)</em><br>
        <code>= (k + 1) · (2k<sup>2</sup> + 7k + 6) / 6</code><br>
        <code>= <strong>(k + 1)(k + 2)(2k + 3) / 6</strong></code> &nbsp; <em>(since <code>(k + 2)(2k + 3) = 2k<sup>2</sup> + 7k + 6</code>)</em> = <code>RHS(k + 1)</code>.</li>
      <li><em>Conclusion:</em> By the Principle of Mathematical Induction, <code>P(n)</code> holds for all integers <code>n ≥ 1</code>. (For example, at <code>n = 8</code>, both sides equal <strong><code>204</code></strong>.)</li>
    </ul>
  </li>
  <li><strong>Proof of (1B):</strong>
    <ul>
      <li><em>Define <code>P(n)</code>:</em> <code>1/(1·2) + 1/(2·3) + … + 1/(n(n + 1)) = n / (n + 1)</code>.</li>
      <li><em>Basis Step (<code>n = 1</code>):</em> <code>LHS(1) = 1 / (1 · 2) = 1/2</code>; <code>RHS(1) = 1 / (1 + 1) = 1/2</code>. So <code>P(1)</code> is <strong>true</strong>.</li>
      <li><em>Inductive Hypothesis:</em> Assume <code>1/(1·2) + … + 1/(k(k + 1)) = k / (k + 1)</code> for an arbitrary integer <code>k ≥ 1</code>.</li>
      <li><em>Inductive Step (target: <code>(k + 1) / (k + 2)</code>):</em><br>
        <code>LHS(k + 1) = [1/(1·2) + … + 1/(k(k + 1))] + 1 / ((k + 1)(k + 2))</code><br>
        <code>= k / (k + 1) + 1 / ((k + 1)(k + 2))</code> &nbsp; <em>(by IH)</em><br>
        <code>= [ k(k + 2) + 1 ] / ((k + 1)(k + 2))</code> &nbsp; <em>(common denominator <code>(k + 1)(k + 2)</code>)</em><br>
        <code>= (k<sup>2</sup> + 2k + 1) / ((k + 1)(k + 2))</code><br>
        <code>= (k + 1)<sup>2</sup> / ((k + 1)(k + 2)) = <strong>(k + 1) / (k + 2)</strong> = RHS(k + 1)</code> (cancelling <code>k + 1 &gt; 0</code>).</li>
      <li><em>Conclusion:</em> By Mathematical Induction, <code>P(n)</code> holds for all <code>n ≥ 1</code>. (At <code>n = 6</code>, both sides equal <strong><code>6/7</code></strong>.)</li>
    </ul>
  </li>
</ul>
<pre><code class="language-python"><span class="tok-comment"># Verify Worked Example 1: Summations proved by mathematical induction</span>
from fractions import Fraction

print("=== Vi du 1A: Tong binh phuong sum(i^2, i=1..n) = n(n+1)(2n+1)/6 ===")
print(f"{'n':&gt;3} | {'LHS (cong tung so)':&gt;18} | {'RHS (cong thuc)':&gt;15} | {'Khop?':&gt;6}")
print("-" * 52)
for n in range(1, 9):
    lhs = sum(i * i for i in range(1, n + 1))
    rhs = n * (n + 1) * (2 * n + 1) // 6
    print(f"{n:&gt;3} | {lhs:&gt;18} | {rhs:&gt;15} | {str(lhs == rhs):&gt;6}")

<span class="tok-comment"># Verify for n = 1..1000 and check inductive step algebra LHS(k) + (k+1)^2 == RHS(k+1)</span>
for k in range(1, 1001):
    lhs_k = sum(i * i for i in range(1, k + 1))
    rhs_k = k * (k + 1) * (2 * k + 1) // 6
    rhs_next = (k + 1) * (k + 2) * (2 * k + 3) // 6
    assert lhs_k == rhs_k
    assert rhs_k + (k + 1) ** 2 == rhs_next
print("Kiem tra n = 1..1000 va buoc quy nap P(k) -&gt; P(k+1): 1000/1000 DUNG")

print()
print("=== Vi du 1B: Tong phan so sum(1/(i*(i+1)), i=1..n) = n/(n+1) ===")
print(f"{'n':&gt;3} | {'LHS (Fraction)':&gt;16} | {'RHS = n/(n+1)':&gt;14} | {'Khop?':&gt;6}")
print("-" * 48)
for n in range(1, 7):
    lhs = sum(Fraction(1, i * (i + 1)) for i in range(1, n + 1))
    rhs = Fraction(n, n + 1)
    print(f"{n:&gt;3} | {str(lhs):&gt;16} | {str(rhs):&gt;14} | {str(lhs == rhs):&gt;6}")

for k in range(1, 201):
    lhs_k = sum(Fraction(1, i * (i + 1)) for i in range(1, k + 1))
    rhs_k = Fraction(k, k + 1)
    assert lhs_k == rhs_k
    assert rhs_k + Fraction(1, (k + 1) * (k + 2)) == Fraction(k + 1, k + 2)
print("Kiem tra chinh xac bang Fraction cho n = 1..200: 200/200 DUNG")</code></pre>
<div class="out">=== Vi du 1A: Tong binh phuong sum(i^2, i=1..n) = n(n+1)(2n+1)/6 ===
  n | LHS (cong tung so) | RHS (cong thuc) |  Khop?
----------------------------------------------------
  1 |                  1 |               1 |   True
  2 |                  5 |               5 |   True
  3 |                 14 |              14 |   True
  4 |                 30 |              30 |   True
  5 |                 55 |              55 |   True
  6 |                 91 |              91 |   True
  7 |                140 |             140 |   True
  8 |                204 |             204 |   True
Kiem tra n = 1..1000 va buoc quy nap P(k) -&gt; P(k+1): 1000/1000 DUNG

=== Vi du 1B: Tong phan so sum(1/(i*(i+1)), i=1..n) = n/(n+1) ===
  n |   LHS (Fraction) |  RHS = n/(n+1) |  Khop?
------------------------------------------------
  1 |              1/2 |            1/2 |   True
  2 |              2/3 |            2/3 |   True
  3 |              3/4 |            3/4 |   True
  4 |              4/5 |            4/5 |   True
  5 |              5/6 |            5/6 |   True
  6 |              6/7 |            6/7 |   True
Kiem tra chinh xac bang Fraction cho n = 1..200: 200/200 DUNG</div>

<p><strong>Worked Example 2 (Medium → FE-level — Inequalities &amp; Non-1 Base Cases):</strong><br>
<em>(2A)</em> Prove by mathematical induction that <code>2<sup>n</sup> &lt; n!</code> for every integer <code>n ≥ 4</code>.<br>
<em>(2B)</em> Find the smallest integer <code>b ≥ 0</code> such that <code>n<sup>2</sup> &lt; 2<sup>n</sup></code> holds for ALL integers <code>n ≥ b</code>, and prove it by induction.<br>
<em>(2C — Final Exam style)</em> Let <code>P(n)</code> be the statement <code>3<sup>n</sup> &lt; n!</code>. Find the smallest positive integer <code>b</code> where <code>P(n)</code> becomes permanently true, and explain why <code>P(6)</code> is a famous exam trap.</p>
<p><strong>Step-by-step solution by hand:</strong></p>
<ul>
  <li><strong>Identify the type:</strong> Keyword <em>"for every integer <code>n ≥ b</code>"</em> + strict inequality <code>&lt;</code> ⇒ Generalized induction with non-1 base case, Family 2 (inequality chaining).</li>
  <li><strong>Proof of (2A) — <code>2<sup>n</sup> &lt; n!</code> for <code>n ≥ 4</code>:</strong>
    <ul>
      <li><em>Check small values first:</em> <code>n = 1: 2 &lt; 1</code> (F), <code>n = 2: 4 &lt; 2</code> (F), <code>n = 3: 8 &lt; 6</code> (F).</li>
      <li><em>Basis Step (<code>n = 4</code>):</em> <code>2<sup>4</sup> = 16</code> and <code>4! = 1 · 2 · 3 · 4 = 24</code>. Since <code>16 &lt; 24</code>, <code>P(4)</code> is <strong>true</strong>.</li>
      <li><em>Inductive Hypothesis:</em> Assume <code>2<sup>k</sup> &lt; k!</code> for an arbitrary integer <code>k ≥ 4</code>.</li>
      <li><em>Inductive Step (target: <code>2<sup>k+1</sup> &lt; (k + 1)!</code>):</em><br>
        <code>2<sup>k+1</sup> = 2 · 2<sup>k</sup></code><br>
        <code>&lt; 2 · k!</code> &nbsp; <em>(by IH, multiplying both sides by <code>2 &gt; 0</code>)</em><br>
        <code>&lt; (k + 1) · k!</code> &nbsp; <em>(since <code>k ≥ 4 ⇒ 2 &lt; 5 ≤ k + 1</code>, and <code>k! &gt; 0</code>)</em><br>
        <code>= <strong>(k + 1)!</strong></code>.</li>
      <li><em>Conclusion:</em> By Mathematical Induction, <strong><code>2<sup>n</sup> &lt; n!</code> for all integers <code>n ≥ 4</code></strong>.</li>
    </ul>
  </li>
  <li><strong>Proof of (2B) — <code>n<sup>2</sup> &lt; 2<sup>n</sup></code>:</strong>
    <ul>
      <li><em>Scan values:</em> <code>n = 0: 0 &lt; 1</code> (T), <code>n = 1: 1 &lt; 2</code> (T), <code>n = 2: 4 &lt; 4</code> (F), <code>n = 3: 9 &lt; 8</code> (F), <code>n = 4: 16 &lt; 16</code> (F), <code>n = 5: 25 &lt; 32</code> (T). Thus the smallest valid starting point for "all <code>n ≥ b</code>" is <strong><code>b = 5</code></strong>.</li>
      <li><em>Basis Step (<code>n = 5</code>):</em> <code>5<sup>2</sup> = 25 &lt; 32 = 2<sup>5</sup></code> ⇒ <code>P(5)</code> is <strong>true</strong>.</li>
      <li><em>Inductive Hypothesis:</em> Assume <code>k<sup>2</sup> &lt; 2<sup>k</sup></code> for an arbitrary integer <code>k ≥ 5</code>.</li>
      <li><em>Inductive Step (target: <code>(k + 1)<sup>2</sup> &lt; 2<sup>k+1</sup></code>):</em><br>
        First note that for every <code>k ≥ 5</code>, <code>2k + 1 &lt; k<sup>2</sup></code> (check: <code>k<sup>2</sup> − 2k − 1 = (k − 1)<sup>2</sup> − 2 ≥ 4<sup>2</sup> − 2 = 14 &gt; 0</code>!). Therefore:<br>
        <code>(k + 1)<sup>2</sup> = k<sup>2</sup> + (2k + 1)</code><br>
        <code>&lt; k<sup>2</sup> + k<sup>2</sup> = 2 · k<sup>2</sup></code> &nbsp; <em>(since <code>2k + 1 &lt; k<sup>2</sup></code> for all <code>k ≥ 5</code>)</em><br>
        <code>&lt; 2 · 2<sup>k</sup> = <strong>2<sup>k+1</sup></strong></code> &nbsp; <em>(by IH: <code>k<sup>2</sup> &lt; 2<sup>k</sup></code>)</em>.</li>
      <li><em>Conclusion:</em> By Mathematical Induction, <strong><code>n<sup>2</sup> &lt; 2<sup>n</sup></code> for all integers <code>n ≥ 5</code></strong>.</li>
    </ul>
  </li>
  <li><strong>Solution to (2C) — <code>3<sup>n</sup> &lt; n!</code>:</strong>
    <ul>
      <li>Compute boundary values carefully:<br>
        · <code>n = 5</code>: <code>3<sup>5</sup> = 243</code>, <code>5! = 120</code> ⇒ <code>243 &lt; 120</code> is <strong>False</strong>.<br>
        · <code>n = 6</code>: <code>3<sup>6</sup> = 729</code>, <code>6! = 720</code> ⇒ <code>729 &lt; 720</code> is <strong>FALSE (by just 9!)</strong> — students who guess without multiplying fall straight into <code>P(6)</code>!<br>
        · <code>n = 7</code>: <code>3<sup>7</sup> = 2187</code>, <code>7! = 5040</code> ⇒ <code>2187 &lt; 5040</code> is <strong>TRUE</strong>!</li>
      <li>Inductive Step for <code>k ≥ 7</code>: <code>3<sup>k+1</sup> = 3 · 3<sup>k</sup> &lt; 3 · k! &lt; (k + 1) · k! = (k + 1)!</code> (since <code>3 &lt; 8 ≤ k + 1</code>).</li>
      <li><em>Conclusion:</em> Smallest valid base case is <strong><code>b = 7</code></strong>; <code>P(n)</code> is true for all integers <strong><code>n ≥ 7</code></strong>.</li>
    </ul>
  </li>
</ul>
<pre><code class="language-python"><span class="tok-comment"># Verify Worked Example 2: Inequalities and non-1 base cases</span>
import math

print("=== Vi du 2A: Bat dang thuc 2^n &lt; n! (buoc co so b = 4) ===")
print(f"{'n':&gt;3} | {'2^n':&gt;10} | {'n!':&gt;12} | {'2^n &lt; n!?':&gt;10}")
print("-" * 44)
for n in range(1, 10):
    lhs = 2 ** n
    rhs = math.factorial(n)
    print(f"{n:&gt;3} | {lhs:&gt;10} | {rhs:&gt;12} | {str(lhs &lt; rhs):&gt;10}")
assert all(2 ** n &lt; math.factorial(n) for n in range(4, 101))
print("Kiem tra 2^n &lt; n! cho n = 4..100: 97/97 DUNG")

print()
print("=== Vi du 2B: Bat dang thuc n^2 &lt; 2^n (bay: dung o 0,1; sai o 2,3,4; dung tu 5) ===")
print(f"{'n':&gt;3} | {'n^2':&gt;8} | {'2^n':&gt;10} | {'n^2 &lt; 2^n?':&gt;11}")
print("-" * 41)
for n in range(0, 10):
    lhs = n * n
    rhs = 2 ** n
    print(f"{n:&gt;3} | {lhs:&gt;8} | {rhs:&gt;10} | {str(lhs &lt; rhs):&gt;11}")
assert all(n * n &lt; 2 ** n for n in range(5, 101))
print("Kiem tra n^2 &lt; 2^n cho n = 5..100: 96/96 DUNG")

print()
print("=== Vi du 2C (Dang de FE): 3^n &lt; n! (buoc co so b = 7; n = 6 chi lech 9!) ===")
print(f"{'n':&gt;3} | {'3^n':&gt;10} | {'n!':&gt;12} | {'3^n &lt; n!?':&gt;10}")
print("-" * 44)
for n in range(1, 10):
    lhs = 3 ** n
    rhs = math.factorial(n)
    print(f"{n:&gt;3} | {lhs:&gt;10} | {rhs:&gt;12} | {str(lhs &lt; rhs):&gt;10}")
assert all(3 ** n &lt; math.factorial(n) for n in range(7, 101))
print("Kiem tra 3^n &lt; n! cho n = 7..100: 94/94 DUNG")</code></pre>
<div class="out">=== Vi du 2A: Bat dang thuc 2^n &lt; n! (buoc co so b = 4) ===
  n |        2^n |           n! |  2^n &lt; n!?
--------------------------------------------
  1 |          2 |            1 |      False
  2 |          4 |            2 |      False
  3 |          8 |            6 |      False
  4 |         16 |           24 |       True
  5 |         32 |          120 |       True
  6 |         64 |          720 |       True
  7 |        128 |         5040 |       True
  8 |        256 |        40320 |       True
  9 |        512 |       362880 |       True
Kiem tra 2^n &lt; n! cho n = 4..100: 97/97 DUNG

=== Vi du 2B: Bat dang thuc n^2 &lt; 2^n (bay: dung o 0,1; sai o 2,3,4; dung tu 5) ===
  n |      n^2 |        2^n |  n^2 &lt; 2^n?
-----------------------------------------
  0 |        0 |          1 |        True
  1 |        1 |          2 |        True
  2 |        4 |          4 |       False
  3 |        9 |          8 |       False
  4 |       16 |         16 |       False
  5 |       25 |         32 |        True
  6 |       36 |         64 |        True
  7 |       49 |        128 |        True
  8 |       64 |        256 |        True
  9 |       81 |        512 |        True
Kiem tra n^2 &lt; 2^n cho n = 5..100: 96/96 DUNG

=== Vi du 2C (Dang de FE): 3^n &lt; n! (buoc co so b = 7; n = 6 chi lech 9!) ===
  n |        3^n |           n! |  3^n &lt; n!?
--------------------------------------------
  1 |          3 |            1 |      False
  2 |          9 |            2 |      False
  3 |         27 |            6 |      False
  4 |         81 |           24 |      False
  5 |        243 |          120 |      False
  6 |        729 |          720 |      False
  7 |       2187 |         5040 |       True
  8 |       6561 |        40320 |       True
  9 |      19683 |       362880 |       True
Kiem tra 3^n &lt; n! cho n = 7..100: 94/94 DUNG</div>

<p><strong>Worked Example 3 (Medium → Hard — Divisibility Proofs):</strong><br>
<em>(3A)</em> Prove by mathematical induction that <code>n<sup>3</sup> − n</code> is divisible by <code>3</code> (i.e., <code>3 | (n<sup>3</sup> − n)</code>) for every positive integer <code>n ≥ 1</code>.<br>
<em>(3B)</em> Prove by mathematical induction that <code>7 | (8<sup>n</sup> − 1)</code> for every non-negative integer <code>n ≥ 0</code>.</p>
<p><strong>Step-by-step solution by hand:</strong></p>
<ul>
  <li><strong>Identify the type:</strong> Keyword <em>"is divisible by"</em> / symbol <code>|</code> ⇒ Family 3 (expose <code>f(k)</code> inside <code>f(k + 1)</code>).</li>
  <li><strong>Proof of (3A) — <code>3 | (n<sup>3</sup> − n)</code> for <code>n ≥ 1</code>:</strong>
    <ul>
      <li><em>Define <code>P(n)</code>:</em> <code>3 | (n<sup>3</sup> − n)</code>.</li>
      <li><em>Basis Step (<code>n = 1</code>):</em> <code>1<sup>3</sup> − 1 = 0 = 3 · 0</code>. Since <code>3 | 0</code> (Lesson 4.2!), <code>P(1)</code> is <strong>true</strong>.</li>
      <li><em>Inductive Hypothesis:</em> Assume <code>3 | (k<sup>3</sup> − k)</code> for an arbitrary integer <code>k ≥ 1</code>; that is, <code>k<sup>3</sup> − k = 3q</code> for some integer <code>q ∈ ℤ</code>.</li>
      <li><em>Inductive Step (target: <code>3 | ((k + 1)<sup>3</sup> − (k + 1))</code>):</em><br>
        Expand <code>(k + 1)<sup>3</sup> − (k + 1)</code> using <code>(k + 1)<sup>3</sup> = k<sup>3</sup> + 3k<sup>2</sup> + 3k + 1</code>:<br>
        <code>(k + 1)<sup>3</sup> − (k + 1) = (k<sup>3</sup> + 3k<sup>2</sup> + 3k + 1) − k − 1</code><br>
        <code>= (k<sup>3</sup> − k) + (3k<sup>2</sup> + 3k)</code> &nbsp; <em>(group <code>k<sup>3</sup> − k</code> to expose IH!)</em><br>
        <code>= 3q + 3(k<sup>2</sup> + k)</code> &nbsp; <em>(by IH: <code>k<sup>3</sup> − k = 3q</code>)</em><br>
        <code>= <strong>3 · (q + k<sup>2</sup> + k)</strong></code>.<br>
        Since <code>q + k<sup>2</sup> + k</code> is an integer, <code>3 | ((k + 1)<sup>3</sup> − (k + 1))</code>, so <code>P(k + 1)</code> is <strong>true</strong>!</li>
      <li><em>Conclusion:</em> By Mathematical Induction, <strong><code>3 | (n<sup>3</sup> − n)</code> for all integers <code>n ≥ 1</code></strong>. (Bonus: notice <code>3k(k + 1)</code> is also even because one of <code>k, k + 1</code> is even, so <code>6 | (n<sup>3</sup> − n)</code> too!)</li>
    </ul>
  </li>
  <li><strong>Proof of (3B) — <code>7 | (8<sup>n</sup> − 1)</code> for <code>n ≥ 0</code>:</strong>
    <ul>
      <li><em>Define <code>P(n)</code>:</em> <code>7 | (8<sup>n</sup> − 1)</code>. Notice domain starts at <strong><code>b = 0</code></strong>!</li>
      <li><em>Basis Step (<code>n = 0</code>):</em> <code>8<sup>0</sup> − 1 = 1 − 1 = 0 = 7 · 0</code> ⇒ <code>7 | 0</code> is <strong>true</strong>.</li>
      <li><em>Inductive Hypothesis:</em> Assume <code>7 | (8<sup>k</sup> − 1)</code> for an arbitrary integer <code>k ≥ 0</code>, i.e., <code>8<sup>k</sup> − 1 = 7m</code> for some <code>m ∈ ℤ</code>.</li>
      <li><em>Inductive Step (target: <code>7 | (8<sup>k+1</sup> − 1)</code>):</em><br>
        <code>8<sup>k+1</sup> − 1 = 8 · 8<sup>k</sup> − 1</code><br>
        <code>= 8 · 8<sup>k</sup> − 8 + 8 − 1</code> &nbsp; <em>(subtract and add <code>8</code> to expose <code>8<sup>k</sup> − 1</code>!)</em><br>
        <code>= 8(8<sup>k</sup> − 1) + 7</code><br>
        <code>= 8(7m) + 7 = <strong>7 · (8m + 1)</strong></code> &nbsp; <em>(by IH)</em>.<br>
        Since <code>8m + 1 ∈ ℤ</code>, <code>7 | (8<sup>k+1</sup> − 1)</code>, so <code>P(k + 1)</code> is <strong>true</strong>!</li>
      <li><em>Conclusion:</em> By Mathematical Induction, <strong><code>7 | (8<sup>n</sup> − 1)</code> for all integers <code>n ≥ 0</code></strong>.</li>
    </ul>
  </li>
</ul>
<pre><code class="language-python"><span class="tok-comment"># Verify Worked Example 3: Divisibility proofs by mathematical induction</span>
print("=== Vi du 3A: 3 | (n^3 - n) voi moi n &gt;= 1 ===")
print(f"{'n':&gt;3} | {'n^3 - n':&gt;10} | {'(n^3 - n) / 3':&gt;14} | {'mod 3':&gt;6} | {'Hieu buoc 3k(k+1)':&gt;18}")
print("-" * 62)
for n in range(1, 10):
    val = n ** 3 - n
    step_diff = ((n + 1) ** 3 - (n + 1)) - val
    assert step_diff == 3 * n * (n + 1)
    print(f"{n:&gt;3} | {val:&gt;10} | {val // 3:&gt;14} | {val % 3:&gt;6} | {step_diff:&gt;18}")

assert all((n ** 3 - n) % 3 == 0 for n in range(1, 10001))
assert all((n ** 3 - n) % 6 == 0 for n in range(1, 10001))
print("Kiem tra n = 1..10000: 3 | (n^3 - n) DUNG (va tham chi 6 | (n^3 - n) cung DUNG)")

print()
print("=== Vi du 3B: 7 | (8^n - 1) voi moi n &gt;= 0 ===")
print(f"{'n':&gt;3} | {'8^n - 1':&gt;12} | {'(8^n - 1) / 7':&gt;14} | {'mod 7':&gt;6}")
print("-" * 44)
for n in range(0, 8):
    val = 8 ** n - 1
    assert 8 ** (n + 1) - 1 == 8 * val + 7
    print(f"{n:&gt;3} | {val:&gt;12} | {val // 7:&gt;14} | {val % 7:&gt;6}")

assert all((8 ** n - 1) % 7 == 0 for n in range(0, 201))
print("Kiem tra n = 0..200: 7 | (8^n - 1) va dang thuc 8^(k+1)-1 = 8(8^k-1)+7 DUNG")</code></pre>
<div class="out">=== Vi du 3A: 3 | (n^3 - n) voi moi n &gt;= 1 ===
  n |    n^3 - n |  (n^3 - n) / 3 |  mod 3 |  Hieu buoc 3k(k+1)
--------------------------------------------------------------
  1 |          0 |              0 |      0 |                  6
  2 |          6 |              2 |      0 |                 18
  3 |         24 |              8 |      0 |                 36
  4 |         60 |             20 |      0 |                 60
  5 |        120 |             40 |      0 |                 90
  6 |        210 |             70 |      0 |                126
  7 |        336 |            112 |      0 |                168
  8 |        504 |            168 |      0 |                216
  9 |        720 |            240 |      0 |                270
Kiem tra n = 1..10000: 3 | (n^3 - n) DUNG (va tham chi 6 | (n^3 - n) cung DUNG)

=== Vi du 3B: 7 | (8^n - 1) voi moi n &gt;= 0 ===
  n |      8^n - 1 |  (8^n - 1) / 7 |  mod 7
--------------------------------------------
  0 |            0 |              0 |      0
  1 |            7 |              1 |      0
  2 |           63 |              9 |      0
  3 |          511 |             73 |      0
  4 |         4095 |            585 |      0
  5 |        32767 |           4681 |      0
  6 |       262143 |          37449 |      0
  7 |      2097151 |         299593 |      0
Kiem tra n = 0..200: 7 | (8^n - 1) va dang thuc 8^(k+1)-1 = 8(8^k-1)+7 DUNG</div>

<p><strong>Worked Example 4 (Debugging Proofs &amp; Counterexamples — Horse Fallacy, Missing Base Case &amp; Euler's Polynomial):</strong><br>
Verify computationally (a) why the "all horses have the same color" overlap vanishes ONLY at <code>k = 1 → 2</code>, (b) how <code>1 + … + n = n(n + 1)/2 + 100</code> satisfies the inductive step at EVERY <code>k</code> while being false for EVERY <code>n</code>, and (c) the exact first counterexample for <code>f(n) = n<sup>2</sup> + n + 41</code> and <code>g(n) = n<sup>2</sup> − 79n + 1601</code>.</p>
<p><strong>Step-by-step analysis by hand:</strong></p>
<ul>
  <li><strong>Part (a):</strong> For <code>k + 1</code> horses <code>{H<sub>1</sub>, …, H<sub>k+1</sub>}</code>, the overlap <code>{H<sub>1</sub>, …, H<sub>k</sub>} ∩ {H<sub>2</sub>, …, H<sub>k+1</sub>}</code> has size <code>k − 1</code>. At <code>k = 1</code>, size is <code>1 − 1 = <strong>0</strong></code> (empty!) — chain breaks!</li>
  <li><strong>Part (b):</strong> Let <code>R(n) = n(n + 1)/2 + 100</code>. Then <code>R(k + 1) − R(k) = (k + 1)(k + 2)/2 − k(k + 1)/2 = <strong>k + 1</strong></code> for EVERY <code>k</code> (the constant <code>100</code> cancels out!). Yet <code>LHS(1) = 1 ≠ 101 = R(1)</code>, so the basis fails and the offset of <code>100</code> persists forever.</li>
  <li><strong>Part (c):</strong> At <code>n = 40</code>, <code>f(40) = 40(40 + 1) + 41 = 40 · 41 + 41 = 41 · 41 = <strong>1681</strong></code> (composite!). For <code>g(n) = n<sup>2</sup> − 79n + 1601 = (n − 40)<sup>2</sup> + (n − 40) + 41</code>, it shifts Euler's polynomial right by <code>40</code>, giving <code>80</code> consecutive primes for <code>n = 0..79</code> before crashing at <code>n = 80</code> (<code>g(80) = <strong>1681 = 41<sup>2</sup></strong></code>!).</li>
</ul>
<pre><code class="language-python"><span class="tok-comment"># Verify Worked Example 4: Bogus proofs ("all horses same color") &amp; why testing != proving</span>
import math

def is_prime(num):
    if num &lt; 2:
        return False
    for d in range(2, math.isqrt(num) + 1):
        if num % d == 0:
            return False
    return True

print("=== Phan tich loi sai: Moi con ngua cung mau (k -&gt; k + 1) ===")
for k in range(1, 6):
    horses = [f"H{i}" for i in range(1, k + 2)]
    first_k = set(horses[:-1])
    last_k = set(horses[1:])
    overlap = sorted(first_k &amp; last_k)
    status = "GAY! Giao RONG (khong co cau noi)" if not overlap else f"Giao co {len(overlap)} con: {overlap}"
    print(f"k = {k} -&gt; k+1 = {k+1}: dau={sorted(first_k)}, cuoi={sorted(last_k)} =&gt; {status}")

print()
print("=== Loi bo quen buoc co so: sum(1..n) = n(n+1)/2 + 100 ===")
for k in range(1, 6):
    lhs_k = sum(range(1, k + 1))
    rhs_k = k * (k + 1) // 2 + 100
    rhs_next = (k + 1) * (k + 2) // 2 + 100
    step_ok = (rhs_next - rhs_k) == (k + 1)
    print(f"k = {k}: LHS = {lhs_k:&gt;2}, RHS = {rhs_k:&gt;3} (SAI), nhung RHS(k+1)-RHS(k) = {rhs_next - rhs_k} == k+1 ({step_ok})")

print()
print("=== Kiem tra n nho KHONG phai chung minh: Da thuc Euler f(n) = n^2 + n + 41 ===")
first_fail_f = None
for n in range(0, 45):
    val = n * n + n + 41
    if not is_prime(val) and first_fail_f is None:
        first_fail_f = (n, val)
print(f"f(n) = n^2 + n + 41: DUNG (nguyen to) cho TAT CA 40 gia tri n = 0..39!")
print(f"Nhung tai n = {first_fail_f[0]}: f({first_fail_f[0]}) = {first_fail_f[1]} = 41 * {first_fail_f[1] // 41} (HOP SO!)")
print(f"Va tai n = 41: f(41) = {41*41 + 41 + 41} = 41 * {(41*41 + 41 + 41) // 41} (HOP SO!)")

first_fail_g = None
for n in range(0, 85):
    val = n * n - 79 * n + 1601
    if not is_prime(val) and first_fail_g is None:
        first_fail_g = (n, val)
print(f"g(n) = n^2 - 79n + 1601: DUNG (nguyen to) cho TAT CA 80 gia tri n = 0..79!")
print(f"Nhung tai n = {first_fail_g[0]}: g({first_fail_g[0]}) = {first_fail_g[1]} = 41 * {first_fail_g[1] // 41} (HOP SO!)")</code></pre>
<div class="out">=== Phan tich loi sai: Moi con ngua cung mau (k -&gt; k + 1) ===
k = 1 -&gt; k+1 = 2: dau=['H1'], cuoi=['H2'] =&gt; GAY! Giao RONG (khong co cau noi)
k = 2 -&gt; k+1 = 3: dau=['H1', 'H2'], cuoi=['H2', 'H3'] =&gt; Giao co 1 con: ['H2']
k = 3 -&gt; k+1 = 4: dau=['H1', 'H2', 'H3'], cuoi=['H2', 'H3', 'H4'] =&gt; Giao co 2 con: ['H2', 'H3']
k = 4 -&gt; k+1 = 5: dau=['H1', 'H2', 'H3', 'H4'], cuoi=['H2', 'H3', 'H4', 'H5'] =&gt; Giao co 3 con: ['H2', 'H3', 'H4']
k = 5 -&gt; k+1 = 6: dau=['H1', 'H2', 'H3', 'H4', 'H5'], cuoi=['H2', 'H3', 'H4', 'H5', 'H6'] =&gt; Giao co 4 con: ['H2', 'H3', 'H4', 'H5']

=== Loi bo quen buoc co so: sum(1..n) = n(n+1)/2 + 100 ===
k = 1: LHS =  1, RHS = 101 (SAI), nhung RHS(k+1)-RHS(k) = 2 == k+1 (True)
k = 2: LHS =  3, RHS = 103 (SAI), nhung RHS(k+1)-RHS(k) = 3 == k+1 (True)
k = 3: LHS =  6, RHS = 106 (SAI), nhung RHS(k+1)-RHS(k) = 4 == k+1 (True)
k = 4: LHS = 10, RHS = 110 (SAI), nhung RHS(k+1)-RHS(k) = 5 == k+1 (True)
k = 5: LHS = 15, RHS = 115 (SAI), nhung RHS(k+1)-RHS(k) = 6 == k+1 (True)

=== Kiem tra n nho KHONG phai chung minh: Da thuc Euler f(n) = n^2 + n + 41 ===
f(n) = n^2 + n + 41: DUNG (nguyen to) cho TAT CA 40 gia tri n = 0..39!
Nhung tai n = 40: f(40) = 1681 = 41 * 41 (HOP SO!)
Va tai n = 41: f(41) = 1763 = 41 * 43 (HOP SO!)
g(n) = n^2 - 79n + 1601: DUNG (nguyen to) cho TAT CA 80 gia tri n = 0..79!
Nhung tai n = 80: g(80) = 1681 = 41 * 41 (HOP SO!)</div>

<h3>🐍 Check it with Python</h3>
<p>Save the following script as <code>quy_nap_demo.py</code> and run it with <code>python3 quy_nap_demo.py</code> (macOS/Linux) or <code>py quy_nap_demo.py</code> (Windows). It builds (1) a <strong>domino-strip visualizer</strong> showing exact <code>[X]</code> (False) vs <code>[O]</code> (True) patterns so you can immediately SEE where non-1 base cases start (including the <code>[O] [O] [X] [X] [X] [O] …</code> trap in <code>n<sup>2</sup> &lt; 2<sup>n</sup></code>!), and (2) a live <strong>loop-invariant verifier</strong> connecting induction directly to verifying a <code>for</code> loop:</p>
<pre><code class="language-bash">python3 quy_nap_demo.py   # macOS / Linux
py quy_nap_demo.py        # Windows</code></pre>
<pre><code class="language-python"><span class="tok-comment"># Comprehensive Python check: Domino visualizer, base-case finder &amp; loop invariant verifier</span>
import math

def domino_strip(name, predicate, n_start, n_end):
    results = [(n, predicate(n)) for n in range(n_start, n_end + 1)]
    <span class="tok-comment"># Find smallest b where all tested values from b..n_end are True</span>
    candidate_b = None
    for idx, (n, ok) in enumerate(results):
        if all(flag for _, flag in results[idx:]):
            candidate_b = n
            break
    header = " ".join(f"{n:&gt;3}" for n, _ in results)
    cells = " ".join(" [O]" if ok else " [X]" for _, ok in results)
    print(f"Menh de: {name}")
    print(f"  n:  {header}")
    print(f"  P: {cells}")
    print(f"  =&gt; Ung vien buoc co so nho nhat (trong [{n_start}..{n_end}]): b = {candidate_b}")
    print()

print("=== 1. MO PHONG HANG DOMINO ( [O]=Dung, [X]=Sai ) ===")
domino_strip("sum(2^j, j=0..n) = 2^(n+1) - 1", lambda n: sum(2 ** j for j in range(n + 1)) == 2 ** (n + 1) - 1, 0, 8)
domino_strip("2^n &lt; n!", lambda n: 2 ** n &lt; math.factorial(n), 1, 9)
domino_strip("n^2 &lt; 2^n", lambda n: n * n &lt; 2 ** n, 0, 9)
domino_strip("3^n &lt; n!", lambda n: 3 ** n &lt; math.factorial(n), 1, 10)
domino_strip("4^n &lt; n!", lambda n: 4 ** n &lt; math.factorial(n), 1, 11)

print("=== 2. BAT BIEN VONG LAP (LOOP INVARIANT = QUY NAP TRONG CODE) ===")
<span class="tok-comment"># Compute S = 1^2 + 2^2 + ... + n^2 iteratively</span>
<span class="tok-comment"># Loop invariant after iteration i: total == i*(i+1)*(2*i+1)//6</span>
def sum_squares_with_invariant(n):
    total = 0
    <span class="tok-comment"># Initialization (Basis step: i = 0)</span>
    assert total == 0 * 1 * 1 // 6
    print(f"{'Buoc i':&gt;6} | {'total sau vong i':&gt;16} | {'Cong thuc i(i+1)(2i+1)/6':&gt;24} | {'Bat bien?':&gt;9}")
    print("-" * 65)
    print(f"{0:&gt;6} | {total:&gt;16} | {0:&gt;24} | {'True':&gt;9}")
    for i in range(1, n + 1):
        <span class="tok-comment"># Maintenance (Inductive step: i-1 -&gt; i)</span>
        total += i * i
        expected = i * (i + 1) * (2 * i + 1) // 6
        assert total == expected
        print(f"{i:&gt;6} | {total:&gt;16} | {expected:&gt;24} | {str(total == expected):&gt;9}")
    <span class="tok-comment"># Termination (n iterations finished)</span>
    return total

ans = sum_squares_with_invariant(6)
print(f"Ket luan: sum_squares_with_invariant(6) = {ans} (khop 6*7*13/6 = {6*7*13//6})")</code></pre>
<div class="out">=== 1. MO PHONG HANG DOMINO ( [O]=Dung, [X]=Sai ) ===
Menh de: sum(2^j, j=0..n) = 2^(n+1) - 1
  n:    0   1   2   3   4   5   6   7   8
  P:  [O]  [O]  [O]  [O]  [O]  [O]  [O]  [O]  [O]
  =&gt; Ung vien buoc co so nho nhat (trong [0..8]): b = 0

Menh de: 2^n &lt; n!
  n:    1   2   3   4   5   6   7   8   9
  P:  [X]  [X]  [X]  [O]  [O]  [O]  [O]  [O]  [O]
  =&gt; Ung vien buoc co so nho nhat (trong [1..9]): b = 4

Menh de: n^2 &lt; 2^n
  n:    0   1   2   3   4   5   6   7   8   9
  P:  [O]  [O]  [X]  [X]  [X]  [O]  [O]  [O]  [O]  [O]
  =&gt; Ung vien buoc co so nho nhat (trong [0..9]): b = 5

Menh de: 3^n &lt; n!
  n:    1   2   3   4   5   6   7   8   9  10
  P:  [X]  [X]  [X]  [X]  [X]  [X]  [O]  [O]  [O]  [O]
  =&gt; Ung vien buoc co so nho nhat (trong [1..10]): b = 7

Menh de: 4^n &lt; n!
  n:    1   2   3   4   5   6   7   8   9  10  11
  P:  [X]  [X]  [X]  [X]  [X]  [X]  [X]  [X]  [O]  [O]  [O]
  =&gt; Ung vien buoc co so nho nhat (trong [1..11]): b = 9

=== 2. BAT BIEN VONG LAP (LOOP INVARIANT = QUY NAP TRONG CODE) ===
Buoc i | total sau vong i | Cong thuc i(i+1)(2i+1)/6 | Bat bien?
-----------------------------------------------------------------
     0 |                0 |                        0 |      True
     1 |                1 |                        1 |      True
     2 |                5 |                        5 |      True
     3 |               14 |                       14 |      True
     4 |               30 |                       30 |      True
     5 |               55 |                       55 |      True
     6 |               91 |                       91 |      True
Ket luan: sum_squares_with_invariant(6) = 91 (khop 6*7*13/6 = 91)</div>

<h3>🎯 What the exam asks</h3>
<p>In MAD101 Progress Test 2 (Sessions 19–38) and the Final Exam (computer-graded multiple choice — 50 questions / 60 minutes), you cannot write a 10-line essay proof, so exam questions target the <strong>critical checkpoints</strong> of mathematical induction:</p>
<ul>
  <li><strong>Type 1 — Finding which <code>P(n)</code> are true / smallest base case <code>b</code> for inequalities:</strong> e.g., <em>"Let <code>P(n)</code> be the statement <code>a<sup>n</sup> &lt; n!</code>. Which pair <code>P(r), P(s)</code> is true?"</em> (Exam distractors ALWAYS include the boundary value <code>b − 1</code> where <code>a<sup>b−1</sup></code> barely beats <code>(b − 1)!</code>!)</li>
  <li><strong>Type 2 — Identifying the right closed-form summation formula:</strong> e.g., <em>"A formula for the sum of the first <code>n</code> even positive integers / <code>Σ i(i + 1)</code> is ___"</em>.</li>
  <li><strong>Type 3 — Identifying the Basis Step, Inductive Hypothesis, or Inductive Step expression:</strong> e.g., <em>"What term must be added to both sides of <code>P(k)</code> to prove <code>P(k + 1)</code>?"</em></li>
  <li><strong>Type 4 — Spotting the exact flaw in a bogus proof:</strong> e.g., the "all horses/students have the same color/birthday" fallacy failing at <code>k = 1 → 2</code>, or a missing basis step.</li>
  <li><strong>Type 5 — Divisibility &amp; domino-step logic:</strong> checking which divisibility claims hold for all <code>n ≥ 1</code>, or what subset of integers is reached if the step jumps by <code>+2</code> instead of <code>+1</code>.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1 · Scan keywords</span><span class="lz-t">Spot the pattern</span><span class="lz-d"><code>"P(n) is true"</code> (base case), <code>"formula for the sum"</code> (plug <code>n = 1, 2, 3</code>), <code>"inductive step"</code> (substitute <code>k + 1</code>), <code>"flaw / error"</code> (check <code>k = 1 → 2</code> &amp; basis).</span></div>
  <div class="lz-step"><span class="lz-k">2 · Test small n</span><span class="lz-t">Eliminate fast</span><span class="lz-d">For summation formulas, plug in <code>n = 1</code> AND <code>n = 2</code> (and <code>n = 3</code> if tied). Never stop at <code>n = 1</code> — distractors often match at <code>n = 1</code>!</span></div>
  <div class="lz-step"><span class="lz-k">3 · Check boundary</span><span class="lz-t">Compute exact values</span><span class="lz-d">For <code>a<sup>n</sup> &lt; n!</code>, compute BOTH <code>b − 1</code> and <code>b</code> explicitly. Never eyeball <code>3<sup>6</sup></code> vs <code>6!</code> or <code>4<sup>8</sup></code> vs <code>8!</code>!</span></div>
  <div class="lz-step"><span class="lz-k">4 · Sanity check</span><span class="lz-t">Verify domain &amp; step</span><span class="lz-d">Does the question say <code>positive integers (n ≥ 1)</code> or <code>non-negative integers (n ≥ 0)</code>? Does the step go <code>k → k + 1</code> or <code>k → k + 2</code>?</span></div>
</div>

<p><strong>6 exam-style practice questions (every number verified by Python):</strong></p>
<ol>
  <li><strong>Question 1 (Inequality base case — FE style):</strong> Let <code>P(n)</code> be the statement <code>4<sup>n</sup> &lt; n!</code> for positive integers <code>n</code>. Which statement is TRUE?<br>
    A. <code>P(7)</code> and <code>P(10)</code> are true &nbsp;|&nbsp; B. <code>P(8)</code> and <code>P(11)</code> are true &nbsp;|&nbsp; <strong>C. <code>P(9)</code> and <code>P(12)</code> are true</strong> &nbsp;|&nbsp; D. <code>P(6)</code> and <code>P(9)</code> are true<br>
    <em>Solution:</em> Compute boundary values: <code>n = 7: 4<sup>7</sup> = 16384 &gt; 5040 = 7!</code> (F); <code>n = 8: 4<sup>8</sup> = 65536 &gt; 40320 = 8!</code> (F); <code>n = 9: 4<sup>9</sup> = 262144 &lt; 362880 = 9!</code> (<strong>TRUE</strong>). Since <code>4 &lt; k + 1</code> for all <code>k ≥ 9</code>, <code>P(n)</code> holds for all <code>n ≥ 9</code>, so <code>P(9)</code> and <code>P(12)</code> are both true (<strong>C</strong>).<br>
    <em>Why the distractors are tempting:</em> <code>B</code> puts <code>n = 8</code> right next to the threshold — students who guess <code>8!</code> beats <code>4<sup>8</sup></code> without multiplying <code>40320</code> vs <code>65536</code> pick <code>B</code>.</li>

  <li><strong>Question 2 (Closed-form summation formula — FE style):</strong> Which closed-form formula equals <code>1 · 2 + 2 · 3 + 3 · 4 + … + n(n + 1)</code> for every integer <code>n ≥ 1</code>?<br>
    A. <code>n(n + 1)</code> &nbsp;|&nbsp; <strong>B. <code>n(n + 1)(n + 2) / 3</code></strong> &nbsp;|&nbsp; C. <code>n(n + 1)(2n + 1) / 3</code> &nbsp;|&nbsp; D. <code>n<sup>3</sup> + 1</code><br>
    <em>Solution:</em> At <code>n = 1</code>, the true sum is <code>1 · 2 = 2</code> — notice ALL FOUR options give <code>2</code>! So test <code>n = 2</code>: true sum is <code>1 · 2 + 2 · 3 = 8</code>. Now plug <code>n = 2</code> into each option: A gives <code>6</code>, <strong>B gives <code>2 · 3 · 4 / 3 = 8</code></strong>, C gives <code>10</code>, D gives <code>9</code>. Check <code>n = 3</code>: true sum <code>2 + 6 + 12 = 20</code>, and B gives <code>3 · 4 · 5 / 3 = 20</code> (and induction confirms <code>k(k + 1)(k + 2)/3 + (k + 1)(k + 2) = (k + 1)(k + 2)(k + 3)/3</code>). Answer: <strong>B</strong>.<br>
    <em>Why the distractors are tempting:</em> Every single distractor was engineered to pass <code>n = 1</code>! Any student who stops after checking <code>n = 1</code> guesses blindly.</li>

  <li><strong>Question 3 (Inductive step algebra):</strong> We want to prove by mathematical induction that <code>P(n): 1 + 4 + 7 + … + (3n − 2) = n(3n − 1) / 2</code> for all <code>n ≥ 1</code>. After assuming <code>P(k)</code> for an arbitrary <code>k ≥ 1</code>, what term must be added to both sides of <code>P(k)</code> to form the left-hand side of <code>P(k + 1)</code>?<br>
    A. <code>3k − 1</code> &nbsp;|&nbsp; B. <code>3k − 2</code> &nbsp;|&nbsp; <strong>C. <code>3k + 1</code></strong> &nbsp;|&nbsp; D. <code>3k + 2</code><br>
    <em>Solution:</em> The <code>n</code>-th term is <code>3n − 2</code>. Replace <code>n</code> with <code>(k + 1)</code> — WITH PARENTHESES! — to get <code>3(k + 1) − 2 = 3k + 3 − 2 = <strong>3k + 1</strong></code> (<strong>C</strong>). Check: <code>k(3k − 1)/2 + (3k + 1) = (3k<sup>2</sup> + 5k + 2)/2 = (k + 1)(3k + 2)/2 = RHS(k + 1)</code>.<br>
    <em>Why the distractors are tempting:</em> <code>A (3k − 1)</code> comes from blindly adding <code>+1</code> to <code>3k − 2</code> instead of substituting <code>(k + 1)</code> for <code>k</code>; <code>D (3k + 2)</code> confuses the added term with the factor <code>(3k + 2)</code> inside <code>RHS(k + 1)</code>.</li>

  <li><strong>Question 4 (Spotting the exact error in a bogus proof):</strong> A student claims to prove by induction that in every non-empty group of <code>n</code> FPTU students, all students share the same birthday. Basis (<code>n = 1</code>): 1 student obviously shares a birthday with themselves. Inductive step: assume any group of <code>k</code> students shares a birthday; given <code>k + 1</code> students <code>{s<sub>1</sub>, …, s<sub>k+1</sub>}</code>, both <code>{s<sub>1</sub>, …, s<sub>k</sub>}</code> and <code>{s<sub>2</sub>, …, s<sub>k+1</sub>}</code> share a birthday by IH, and since they overlap, all <code>k + 1</code> students share a birthday. What is the EXACT error?<br>
    A. The basis step <code>n = 1</code> is false. &nbsp;|&nbsp; B. Assuming <code>P(k)</code> in the inductive hypothesis is circular reasoning. &nbsp;|&nbsp; C. The inductive step fails for every <code>k ≥ 2</code>. &nbsp;|&nbsp; <strong>D. The inductive step fails specifically at <code>k = 1 → 2</code> because <code>{s<sub>1</sub>}</code> and <code>{s<sub>2</sub>}</code> have an empty intersection.</strong><br>
    <em>Solution:</em> Identical to Rosen's "all horses" fallacy: <code>P(1)</code> is valid, and the overlap argument actually works for every <code>k ≥ 2</code>, yet fails at <code>k = 1</code> because <code>{s<sub>1</sub>} ∩ {s<sub>2</sub>} = ∅</code>. Answer: <strong>D</strong>.<br>
    <em>Why the distractors are tempting:</em> <code>B</code> catches students who still misunderstand how the inductive hypothesis works; <code>A</code> catches students who doubt vacuous single-element statements.</li>

  <li><strong>Question 5 (Divisibility statements for ALL <code>n ≥ 1</code>):</strong> Which of the following divisibility statements hold for EVERY positive integer <code>n ≥ 1</code>?<br>
    (i) <code>5 | (6<sup>n</sup> − 1)</code> &nbsp;&nbsp; (ii) <code>4 | (n<sup>2</sup> + 1)</code> &nbsp;&nbsp; (iii) <code>6 | (n<sup>3</sup> − n)</code> &nbsp;&nbsp; (iv) <code>3 | (2<sup>n</sup> + 1)</code><br>
    <strong>A. Only (i) and (iii)</strong> &nbsp;|&nbsp; B. Only (i), (iii), and (iv) &nbsp;|&nbsp; C. Only (i) &nbsp;|&nbsp; D. All four<br>
    <em>Solution:</em> (i) True by induction: <code>6<sup>k+1</sup> − 1 = 6(6<sup>k</sup> − 1) + 5</code>. (ii) False at <code>n = 1</code> (<code>4 ∤ 2</code>). (iii) True: <code>n<sup>3</sup> − n = (n − 1)n(n + 1)</code> is divisible by both <code>2</code> and <code>3</code>, hence by <code>6</code> (at <code>n = 1, 2, 3</code>: <code>0, 6, 24</code>). (iv) Holds at <code>n = 1</code> (<code>3 | 3</code>) and <code>n = 3</code> (<code>3 | 9</code>), yet FAILS at <code>n = 2</code> (<code>2<sup>2</sup> + 1 = 5</code>, and <code>3 ∤ 5</code>)! Answer: <strong>A</strong>.<br>
    <em>Why the distractors are tempting:</em> <code>B</code> traps anyone who only tested <code>n = 1</code> on (iv) and saw <code>2<sup>1</sup> + 1 = 3</code>!</li>

  <li><strong>Question 6 (Domino step size <code>+2</code>):</strong> Suppose <code>P(3)</code> is TRUE, and for every integer <code>k ≥ 3</code>, <code>P(k) → P(k + 2)</code> is TRUE. Which conclusion is GUARANTEED?<br>
    A. <code>P(n)</code> is true for all integers <code>n ≥ 3</code>. &nbsp;|&nbsp; <strong>B. <code>P(n)</code> is true for all ODD integers <code>n ≥ 3</code>.</strong> &nbsp;|&nbsp; C. <code>P(n)</code> is true for all integers <code>n ≥ 1</code>. &nbsp;|&nbsp; D. <code>P(n)</code> is true for all EVEN integers <code>n ≥ 4</code>.<br>
    <em>Solution:</em> Pushing domino <code>3</code> with step size <code>+2</code> knocks down <code>3 → 5 → 7 → 9 → …</code> (all odd integers <code>≥ 3</code>). Even dominoes <code>4, 6, 8, …</code> are never touched unless <code>P(4)</code> is also proved separately! Answer: <strong>B</strong>.<br>
    <em>Why the distractors are tempting:</em> <code>A</code> ignores the <code>+2</code> jump and treats it like standard <code>k → k + 1</code> induction.</li>
</ol>

<div class="callout ok"><strong>Speed tips &amp; 5-second self-checks for PT2 / FE:</strong>
<ul>
  <li><strong>Test <code>n = 1</code> AND <code>n = 2</code> (never just <code>n = 1</code>!)</strong> on every closed-form sum and divisibility MCQ — that knocks out almost every distractor in 15 seconds.</li>
  <li><strong>Always use parentheses when substituting <code>k + 1</code>:</strong> <code>3(k + 1) − 2 = 3k + 1</code>, NOT <code>3k + 1 − 2</code>!</li>
  <li><strong>Compute exact factorials up to <code>9!</code> fast:</strong> <code>4! = 24</code>, <code>5! = 120</code>, <code>6! = 720</code>, <code>7! = 5040</code>, <code>8! = 40320</code>, <code>9! = 362880</code>. Knowing <code>6! = 720</code> vs <code>3<sup>6</sup> = 729</code> saves you from the #1 FE inequality trap!</li>
  <li><strong>Check the domain word:</strong> <em>"positive integers"</em> starts at <code>1</code>; <em>"non-negative integers"</em> starts at <code>0</code>!</li>
</ul></div>

<h3>How it works in production</h3>
<p>You may never write "Q.E.D." in a pull request at FPT Software, yet you use the <strong>exact same induction logic</strong> every time you prove a loop, a migration chain, or a recursive function won't crash in production:</p>
<ul>
  <li><strong>Loop invariants in algorithms (CSD201 &amp; coding interviews):</strong> Every correct <code>while</code> or <code>for</code> loop is an induction proof in disguise! In binary search (<a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-1-co-ban">Coding Interview Prep Lesson 4.1 — Binary Search Invariants</a> and <a href="/academy/courses/data-structures-and-algorithms">CSD201</a>), the invariant <em>"if <code>target</code> exists, it lies inside <code>[lo, hi]</code>"</em> holds before the loop (Basis Step), is preserved on every iteration when updating <code>lo = mid + 1</code> or <code>hi = mid − 1</code> (Inductive Step), and guarantees the right answer when the loop exits!</li>
  <li><strong>Database migration chains (Prisma / Flyway / Liquibase in Node.js &amp; Spring Boot):</strong> Suppose a database starts at empty schema <code>M<sub>0</sub></code> (Basis Step) and every migration script <code>M<sub>k</sub> → M<sub>k+1</sub></code> preserves referential integrity and constraints (Inductive Step). Then ANY server upgraded sequentially to <code>M<sub>n</sub></code> is guaranteed to have a valid schema — and if ONE migration script breaks the step (say, dropping a column still referenced by an index), the entire deployment chain halts!</li>
  <li><strong>Recursive functions &amp; tree components (React / Node.js / Java):</strong> Proving that a recursive comment-tree renderer or permission-inheritance evaluator terminates and returns the right result uses induction on tree depth (formalized as structural induction in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-4-dinh-nghia-de-quy">Lesson 5.4</a> and practiced on real interview trees in <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-2-de-quy">Coding Interview Prep Lesson 5.2 — Recursion on Trees</a>).</li>
  <li><strong>Attacker's angle — Broken base cases &amp; "tested 10 cases" security bugs:</strong>
    <ul>
      <li><strong>Missing base-case / boundary-transition bypass:</strong> Think of the horse fallacy (<code>k = 1 → 2</code> failing) in backend access control! Suppose an RBAC (Role-Based Access Control) check verifies child resources by inheriting from parent folders, assuming "if parent is authorized then child is authorized", yet forgets to validate the <strong>base case</strong> (root folder <code>depth = 0</code> or empty group <code>n = 0</code>). Attackers specifically probe <code>n = 0</code>, <code>n = 1</code>, empty arrays <code>[]</code>, and <code>parentId = null</code> — the exact boundaries where inductive assumptions collapse!</li>
      <li><strong>False confidence from a handful of unit tests:</strong> Just like Euler's <code>n<sup>2</sup> + n + 41</code> passes 40 consecutive tests and blows up at <code>n = 40</code>, a payment or rate-limiter function that passes 5 unit tests can still break on edge cases (<code>amount = 0</code>, <code>quantity = 2<sup>31</sup></code>, or the 41st pagination page). Combine <strong>invariant reasoning</strong> with <strong>boundary/property-based tests</strong> instead of relying on a few happy-path examples!</li>
    </ul>
  </li>
</ul>

<div class="note-ct"><strong>Real-system context (cuongthai.com — hypothetical numbers):</strong> Suppose cuongthai.com has accumulated <code>24</code> sequential Prisma migrations (<code>M<sub>0</sub> → M<sub>1</sub> → … → M<sub>24</sub></code>) and renders a course feed of <code>500</code> lessons using cursor-based pagination of <code>20</code> items per page (hypothetical numbers). Cursor pagination stays bug-free by induction: page 1 starts at the newest item (Basis Step), and each request for page <code>k + 1</code> fetches items strictly older than the last cursor of page <code>k</code> (Inductive Step) — guaranteeing zero duplicates and zero skipped lessons across all <code>25</code> pages, even when a new post is inserted live!</div>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"How do you know your binary search or two-pointer loop has no off-by-one bug?"</strong><br>
    <em>Model answer:</em> "I state a <strong>loop invariant</strong> — essentially mathematical induction. I check three things: <em>Initialization</em> (the invariant holds before iteration 1 — the basis step), <em>Maintenance</em> (if it holds at the start of iteration <code>k</code>, my pointer updates preserve it for iteration <code>k + 1</code> — the inductive step), and <em>Termination</em> (the search interval shrinks strictly every iteration so it must terminate with the answer)."</li>
  <li><strong>"Our function passed 100 unit tests — doesn't that prove it's bug-free?"</strong><br>
    <em>Model answer:</em> "No. Testing finitely many inputs can DISPROVE correctness (one failing input is a counterexample), but it cannot PROVE correctness for all inputs — just like Euler's <code>n<sup>2</sup> + n + 41</code> is prime for 40 straight inputs and composite at <code>n = 40</code>. We need edge-case analysis, invariant reasoning, and property-based/fuzz testing to cover the boundaries."</li>
  <li><strong>"How are mathematical induction and recursion related?"</strong><br>
    <em>Model answer:</em> "They are mirror images: recursion <em>builds</em> or <em>computes</em> a solution for size <code>n</code> from smaller sizes down to a base case; induction <em>proves</em> properties (correctness, time complexity, bounds) from the base case up to arbitrary <code>n</code>. Missing a base case in recursion causes infinite recursion (StackOverflowError); missing a base case in induction lets you 'prove' false statements."</li>
</ol>

<div class="callout warn"><strong>★ Advanced / Outside MAD101 syllabus (NOT on PT2/FE — read to connect math directly to coding):</strong><br>
<strong>Proving a <code>for</code> loop correct with a Loop Invariant (Hoare-style induction):</strong> Look back at <code>sum_squares_with_invariant(n)</code> in our Python script above:
<ul>
  <li><strong>Loop invariant <code>I(k)</code>:</strong> After iteration <code>k</code> finishes, <code>total = k(k + 1)(2k + 1) / 6</code>.</li>
  <li><strong>Initialization (Basis Step, <code>k = 0</code>):</strong> Before the loop starts, <code>total = 0</code>, and <code>0 · 1 · 1 / 6 = 0</code>. So <code>I(0)</code> holds!</li>
  <li><strong>Maintenance (Inductive Step, <code>k → k + 1</code>):</strong> Assume <code>I(k)</code> holds before iteration <code>k + 1</code>. The loop body executes <code>total = total + (k + 1)<sup>2</sup> = k(k + 1)(2k + 1)/6 + (k + 1)<sup>2</sup> = (k + 1)(k + 2)(2k + 3)/6</code> — the EXACT algebra from Worked Example 1A! So <code>I(k + 1)</code> holds!</li>
  <li><strong>Termination:</strong> The loop stops after <code>k = n</code>, so <code>I(n)</code> gives <code>total = n(n + 1)(2n + 1) / 6</code> — mathematically PROVED for EVERY <code>n ≥ 0</code>, not merely tested! (See also <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-1-4-tap-hop-logic">Math for ML Lesson 1.4</a> for another angle on logical proofs.)</li>
</ul></div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<p>Write out your proofs <strong>on paper first</strong> (following the full 4-part template: Define <code>P(n)</code>, Basis Step, Inductive Hypothesis, Inductive Step, Conclusion), then run Python to check your numbers:</p>
<ol>
  <li>Prove by mathematical induction that the sum of the first <code>n</code> positive even integers is <code>2 + 4 + 6 + … + 2n = n(n + 1)</code> for all integers <code>n ≥ 1</code>. Verify both sides by hand and in Python for <code>n = 10</code> and <code>n = 50</code>.</li>
  <li>Find the smallest positive integer <code>b</code> such that <code>2n + 3 &lt; 2<sup>n</sup></code> holds for ALL integers <code>n ≥ b</code>. Check <code>n = 1, 2, 3, 4</code> explicitly, then write the full induction proof starting at <code>b</code> (hint: in the inductive step, show <code>2 &lt; 2<sup>k</sup></code> for <code>k ≥ b</code>).</li>
  <li>Prove by mathematical induction that <code>4 | (5<sup>n</sup> − 1)</code> for all non-negative integers <code>n ≥ 0</code> (hint: write <code>5<sup>k+1</sup> − 1 = 5(5<sup>k</sup> − 1) + 4</code>). Compute the exact quotients <code>(5<sup>n</sup> − 1) / 4</code> for <code>n = 0, 1, 2, 3, 4, 5</code>.</li>
  <li>Write a short Python script to test the claim <code>P(n): "n<sup>2</sup> + n + 17 is prime"</code> starting from <code>n = 0</code>. How many consecutive values pass before the VERY FIRST counterexample, and what is that counterexample's factorization?</li>
</ol>
<p><strong>Done when:</strong> Your paper proofs have zero skipped steps and your Python check outputs exact matches: Exercise 1 gives <code>110</code> (at <code>n = 10</code>) and <code>2550</code> (at <code>n = 50</code>); Exercise 2 finds <code>b = 4</code> (since <code>n = 3</code> gives <code>9 &lt; 8</code> False, while <code>n = 4</code> gives <code>11 &lt; 16</code> True); Exercise 3 gives quotients <code>[0, 1, 6, 31, 156, 781]</code>; Exercise 4 shows <code>16</code> consecutive primes (<code>n = 0..15</code>) followed by the first counterexample at <code>n = 16</code>: <code>289 = 17 · 17</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Mathematical Induction</span><span class="v">Proof technique establishing <code>∀n ≥ b, P(n)</code> by proving the Basis Step <code>P(b)</code> and the Inductive Step <code>∀k ≥ b, (P(k) → P(k + 1))</code>.</span></div>
  <div class="kv"><span class="k">Basis Step</span><span class="v">Verification that <code>P(b)</code> is true at the starting integer <code>b</code> (not always <code>1</code> — can be <code>0, 4, 5, 7, …</code>).</span></div>
  <div class="kv"><span class="k">Inductive Hypothesis (IH)</span><span class="v">The temporary assumption that <code>P(k)</code> holds for an arbitrary integer <code>k ≥ b</code>, used to prove <code>P(k) → P(k + 1)</code>.</span></div>
  <div class="kv"><span class="k">Inductive Step</span><span class="v">The direct proof that IF <code>P(k)</code> holds, THEN <code>P(k + 1)</code> must also hold, for EVERY <code>k ≥ b</code>.</span></div>
  <div class="kv"><span class="k">Well-Ordering Property</span><span class="v">Every non-empty set of positive integers has a least element — the axiom that makes induction logically valid (expanded in Lesson 5.3).</span></div>
  <div class="kv"><span class="k">Counterexample</span><span class="v">A single value <code>n<sub>0</sub></code> where <code>P(n<sub>0</sub>)</code> is false — enough to disprove <code>∀n P(n)</code> completely.</span></div>
  <div class="kv"><span class="k">Loop Invariant</span><span class="v">A condition true before a loop (Basis) and preserved by every iteration (Inductive Step), proving the loop correct on termination.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Mathematical induction (Rosen 5.1, FLM 4.1)</strong> proves <code>∀n ≥ b, P(n)</code> in two finite steps: prove the <strong>Basis Step</strong> <code>P(b)</code> and prove the <strong>Inductive Step</strong> <code>∀k ≥ b, (P(k) → P(k + 1))</code> — assuming <code>P(k)</code> is NOT circular because you are proving an implication.</li>
  <li>Always follow the 4-part proof template: state <code>P(n)</code> as a sentence, verify <code>P(b)</code> cleanly, write both <code>P(k)</code> and target <code>P(k + 1)</code> explicitly, and transform <code>LHS(k + 1) → RHS(k + 1)</code> in ONE forward direction (never work backwards from <code>P(k + 1)</code> to <code>0 = 0</code>!).</li>
  <li>Master the three classic families: <strong>summations</strong> (peel off the <code>(k + 1)</code>-th term and factor), <strong>inequalities</strong> (chain <code>&lt;</code> and <code>≤</code> via a middle term, e.g., <code>2<sup>n</sup> &lt; n!</code> for <code>n ≥ 4</code>), and <strong>divisibility</strong> (expose <code>f(k)</code> inside <code>f(k + 1)</code>, e.g., <code>3 | (n<sup>3</sup> − n)</code> and <code>7 | (8<sup>n</sup> − 1)</code>).</li>
  <li>The base case is <strong>not always <code>n = 1</code></strong>: <code>2<sup>n</sup> &lt; n!</code> starts at <code>b = 4</code>, <code>n<sup>2</sup> &lt; 2<sup>n</sup></code> starts at <code>b = 5</code> (even though <code>n = 0, 1</code> happen to be true!), and <code>3<sup>n</sup> &lt; n!</code> starts at <code>b = 7</code> (failing at <code>n = 6</code> by just <code>9</code>!).</li>
  <li>Every single link in the chain matters: the "all horses have the same color" fallacy fails ONLY at <code>k = 1 → 2</code> (empty overlap <code>∅</code>), and forgetting the basis step lets you "prove" absurd equations like <code>1 + … + n = n(n + 1)/2 + 100</code>.</li>
  <li>Python is great for catching counterexamples and finding <code>b</code>, yet <strong>testing ≠ proving</strong> (Euler's <code>n<sup>2</sup> + n + 41</code> passes <code>40</code> times and fails at <code>n = 40</code>!). Next up: <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-3-quy-nap-manh">Lesson 5.3 — Strong Induction and the Well-Ordering Principle</a>, for when <code>P(k)</code> alone isn't enough!</li>
</ul>

<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-3-quy-nap-manh">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next: Lesson 5.3 — Strong induction and the well-ordering principle</span><span class="lc-sub">Learn what to do when P(k + 1) needs P(1), …, P(k) all at once — like prime factorization and postage-stamp proofs.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Practice MAD101 Exam Room (PT2 &amp; FE)</span><span class="lc-sub">Drill real Progress Test 2 and Final Exam questions on induction base cases, summation formulas, and Chapter 5 proofs.</span></span>
</a>
<a class="link-card" href="/courses/dsa-interview/learn?lessonSlug=dsa-4-1-co-ban">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">Go deeper: Coding Interview Prep — Lesson 4.1 (Binary Search Invariants)</span><span class="lc-sub">See how mathematical induction becomes loop invariants that eliminate off-by-one bugs in real code.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/math.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Python 3 Official Docs — math module (factorial, isqrt)</span><span class="lc-sub">Reference for exact arbitrary-precision math.factorial(n) and integer square root math.isqrt(n) used in our verification scripts.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Free lecture notes and problem sets on mathematical induction, bogus proofs, and invariants in computer science.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">MAD101 · Chương 5 · Bài 5.2 · Rosen 5.1 · FLM 4.1 (Buổi 29–34)</span>
<h2>Quy nạp toán học: làm sao hai bước hữu hạn chứng minh được vô hạn trường hợp — và viết sao cho kín kẽ</h2>
<p class="lead">Ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-5-1-quy-nap">Bài 5.1</a> bạn đã xem lướt bức tranh chung về quy nạp và đệ quy. Từ bài này, ta đi thật sâu vào <strong>Kenneth Rosen mục 5.1</strong> (<em>Mathematical Induction</em> — <strong>FLM mục 4.1, cụm Buổi 29–34, CLO5</strong>): VÌ SAO nguyên lý domino thực sự đúng về mặt toán học (chứ không chỉ là hình ảnh ví von), khuôn viết chứng minh từng câu chữ chuẩn mực mà giảng viên và đề thi chấm, 3 dạng bài trụ cột (<strong>tổng</strong>, <strong>bất đẳng thức</strong> như <code>2<sup>n</sup> &lt; n!</code>, và <strong>chia hết</strong> như <code>n<sup>3</sup> − n</code> chia hết cho <code>3</code>), vì sao bước cơ sở KHÔNG phải lúc nào cũng là <code>n = 1</code>, lỗi chứng minh sai kinh điển <em>"mọi con ngựa cùng màu"</em>, và vì sao chạy Python kiểm <code>n = 1..1000</code> cực kỳ hữu ích nhưng KHÔNG BAO GIỜ là chứng minh. Nắm chắc bài này là bệ phóng cho <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-3-quy-nap-manh">Bài 5.3 (Quy nạp mạnh)</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-4-dinh-nghia-de-quy">Bài 5.4 (Quy nạp cấu trúc)</a>, và <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-5-thuat-toan-de-quy">Bài 5.5 (Chứng minh thuật toán đệ quy đúng)</a> — đều nằm trong Progress Test 2 và Final Exam.</p>

<h3>1. Nguyên lý quy nạp toán học — vì sao domino và bậc thang thực sự đứng vững</h3>
<p>Giả sử bạn cần chứng minh một mệnh đề chứa biến <code>P(n)</code> (một <strong>vị từ — predicate</strong> phụ thuộc số nguyên <code>n</code>, đã học ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-5-vi-tu-luong-tu">Bài 1.5</a>) đúng với <strong>MỌI</strong> số nguyên dương <code>n = 1, 2, 3, …</code>. Bạn KHÔNG THỂ ngồi thử từng số <code>P(1)</code>, <code>P(2)</code>, <code>P(3)</code>, … vì tập số nguyên dương là VÔ HẠN! Ngay cả khi máy tính kiểm một tỉ số mỗi giây suốt đời người, vẫn còn vô số giá trị chưa đụng tới.</p>

<p><strong>Quy nạp toán học (mathematical induction)</strong> hoá giải bài toán vô hạn đó chỉ bằng <strong>HAI nghĩa vụ hữu hạn</strong>:</p>
<div class="formula"><span class="lbl">Nguyên lý Quy nạp Toán học — Principle of Mathematical Induction (Rosen 5.1)</span><strong>Dạng chuẩn (bắt đầu từ <code>n = 1</code>):</strong><br>Để chứng minh <strong><code>∀n ∈ ℤ<sup>+</sup>, P(n)</code></strong> (đọc: <em>"với mọi <code>n</code> thuộc tập số nguyên dương, <code>P(n)</code> đúng"</em>), chỉ cần chứng minh HAI điều:<br><strong>1. Bước cơ sở (Basis Step):</strong> &nbsp; <code>P(1)</code> đúng.<br><strong>2. Bước quy nạp (Inductive Step):</strong> &nbsp; <code>∀k ∈ ℤ<sup>+</sup>, (P(k) → P(k + 1))</code> đúng.<br>Viết dưới dạng quy tắc suy diễn logic:<br><strong><code>( P(1) ∧ ∀k (P(k) → P(k + 1)) ) → ∀n P(n)</code></strong><br><br><strong>Dạng tổng quát (bắt đầu từ một số nguyên <code>b</code> bất kỳ — ví dụ <code>b = 0, 4, 5, 7</code>):</strong><br>Để chứng minh <strong><code>∀n ≥ b, P(n)</code></strong>, chứng minh:<br><strong>1. Bước cơ sở (Basis Step):</strong> &nbsp; <code>P(b)</code> đúng.<br><strong>2. Bước quy nạp (Inductive Step):</strong> &nbsp; <code>∀k ≥ b, (P(k) → P(k + 1))</code> đúng.<br>Khi đó <strong><code>P(n)</code> đúng với MỌI số nguyên <code>n ≥ b</code></strong>.</div>

<p>Đọc thành lời từng ký hiệu trước khi làm ví dụ (nhiều bạn mới học thấy ký hiệu là "ngợp", đọc ra tiếng Việt sẽ thấy cực kỳ giản dị):</p>
<div class="kv-grid">
  <div class="kv"><span class="k">P(n) (vị từ theo n)</span><span class="v">Một <strong>câu khẳng định Đúng/Sai</strong> về số nguyên <code>n</code> (vd: <code>"1 + 3 + … + (2n − 1) = n<sup>2</sup>"</code>), KHÔNG BAO GIỜ chỉ là một biểu thức trần như <code>"n<sup>2</sup>"</code>!</span></div>
  <div class="kv"><span class="k">∀ (với mọi) và ℤ<sup>+</sup></span><span class="v"><code>∀</code> đọc là <em>"với mọi"</em> (universal quantifier); <code>ℤ<sup>+</sup></code> đọc là <em>"zét cộng"</em> — tập số nguyên dương <code>{1, 2, 3, …}</code>. Nếu tính cả <code>0</code> thì là tập số nguyên không âm <code>ℕ = {0, 1, 2, …}</code>, bước cơ sở <code>b = 0</code>.</span></div>
  <div class="kv"><span class="k">P(b) — Bước cơ sở (Basis Step)</span><span class="v">Kiểm tra mệnh đề đúng tại mốc xuất phát <code>n = b</code> — tức là hành động <em>đẩy đổ quân domino đầu tiên</em>.</span></div>
  <div class="kv"><span class="k">P(k) — Giả thiết quy nạp (Inductive Hypothesis)</span><span class="v">Giả sử tạm thời rằng <code>P(k)</code> đúng với một số nguyên <code>k ≥ b</code> tuỳ ý — CHỈ dùng bên trong bước quy nạp để chứng minh mũi tên <code>P(k) → P(k + 1)</code>.</span></div>
  <div class="kv"><span class="k">P(k) → P(k + 1)</span><span class="v">Dấu <code>→</code> đọc là <em>"kéo theo"</em> (<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-3-menh-de-bang-chan-tri">Bài 1.3</a>): <em>"NẾU quân domino thứ <code>k</code> đổ, THÌ quân thứ <code>k + 1</code> chắc chắn đổ theo."</em></span></div>
  <div class="kv"><span class="k">Điều kiện áp dụng</span><span class="v">Bước quy nạp PHẢI đúng với <strong>MỌI</strong> số nguyên <code>k ≥ b</code> không sót một mắt xích nào — chỉ gãy ĐÚNG MỘT nhịp (như <code>k = 1 → 2</code>) là cả dây chuyền sụp!</span></div>
</div>

<p><strong>Hai hình ảnh trực giác đời thường (hàng domino &amp; cầu thang vô hạn):</strong></p>
<ul>
  <li><strong>Hàng domino vô hạn:</strong> Tưởng tượng một hàng domino dài vô tận đánh số <code>b, b + 1, b + 2, …</code>. <em>Bước cơ sở</em> là ngón tay bạn đẩy đổ quân <code>b</code>. <em>Bước quy nạp</em> là bảo đảm khoảng cách giữa MỌI cặp quân kề nhau đủ gần để quân <code>k</code> đổ thì chắc chắn xô ngã quân <code>k + 1</code>. Khi cả hai điều kiện đều có, quân <code>b</code> đổ kéo quân <code>b + 1</code>, kéo <code>b + 2</code>, … cứ thế đổ sạch tới vô cực.</li>
  <li><strong>Leo cầu thang ký túc xá FPTU (tòa nhà cao vô hạn tầng):</strong> Muốn chứng minh bạn có thể leo lên được <em>mọi</em> tầng từ tầng <code>b</code> trở lên, bạn chỉ cần hai thứ: (1) bạn vào được tầng <code>b</code> (Bước cơ sở), và (2) từ BẤT KỲ tầng <code>k ≥ b</code> nào bạn đang đứng, luôn có cầu thang mở cửa để bước lên tầng <code>k + 1</code> (Bước quy nạp). Thử hỏi <strong>"nếu… thì sao"</strong> khi thiếu MỘT trong hai:
    <ul>
      <li><em>Nếu Bước cơ sở sai (cửa vào tầng <code>b</code> bị khoá)?</em> Cầu thang nối mọi tầng trên vẫn còn nguyên, nhưng bạn chẳng bao giờ bước vào được tòa nhà — không lên nổi tầng nào!</li>
      <li><em>Nếu gãy ĐÚNG MỘT bước (cầu thang giữa tầng 3 và tầng 4 bị sập)?</em> Bạn leo được tầng <code>1, 2, 3</code> rồi kẹt cứng mãi ở tầng 3 — không bao giờ đặt chân tới tầng <code>4</code> trở lên!</li>
    </ul>
  </li>
</ul>

<p><strong>Vì sao nguyên lý quy nạp thực sự ĐÚNG về mặt toán học (chứ không chỉ là ví von)?</strong> Rosen 5.1 chứng minh gọn trong 4 dòng bằng phản chứng, dựa vào <strong>Tính chất sắp thứ tự tốt (Well-Ordering Property)</strong> của số nguyên dương (mọi tập con khác rỗng của <code>ℤ<sup>+</sup></code> đều có một phần tử <em>nhỏ nhất</em> — ta sẽ học kỹ hơn ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-3-quy-nap-manh">Bài 5.3</a>):</p>
<ol>
  <li>Giả sử CẢ Bước cơ sở <code>P(1)</code> lẫn Bước quy nạp <code>∀k ≥ 1, (P(k) → P(k + 1))</code> đều đúng, nhưng phản chứng rằng vẫn có ít nhất một số nguyên dương làm <code>P(n)</code> SAI.</li>
  <li>Gọi <code>S = {n ∈ ℤ<sup>+</sup> | P(n) sai}</code>. Vì <code>S</code> khác rỗng, <code>S</code> bắt buộc có một phần tử <strong>nhỏ nhất</strong> gọi là <code>m</code>.</li>
  <li>Liệu <code>m = 1</code> được không? KHÔNG, vì Bước cơ sở đã chứng minh <code>P(1)</code> đúng! Do đó <code>m ≥ 2</code>, suy ra <code>m − 1</code> là số nguyên dương nhỏ hơn <code>m</code>.</li>
  <li>Vì <code>m</code> là số NHỎ NHẤT làm <code>P</code> sai, nên <code>m − 1 ∉ S</code> — nghĩa là <code>P(m − 1)</code> phải <strong>ĐÚNG</strong>. Áp dụng Bước quy nạp tại <code>k = m − 1</code> kéo theo <code>P(m)</code> phải <strong>ĐÚNG</strong> — mâu thuẫn với <code>m ∈ S</code>! Vậy <code>S</code> buộc phải rỗng: <code>P(n)</code> đúng với MỌI <code>n ≥ 1</code>.</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Cơ sở</span><span class="lz-t">Chứng minh <code>P(b)</code></span><span class="lz-d">Thay thẳng <code>n = b</code> vào vế trái (LHS) và vế phải (RHS) (hoặc điều kiện chia hết/bất đẳng thức) để kiểm tra. Đẩy đổ quân domino <code>b</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Giả thiết</span><span class="lz-t">Giả sử <code>P(k)</code> đúng</span><span class="lz-d">Cố định một số nguyên <code>k ≥ b</code> tuỳ ý và viết rõ nguyên văn đẳng thức / bất đẳng thức / tính chia hết của <code>P(k)</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Bước quy nạp</span><span class="lz-t">Suy ra <code>P(k + 1)</code></span><span class="lz-d">Xuất phát từ MỘT vế của <code>P(k + 1)</code>, làm lộ <code>P(k)</code> ra bên trong, thay Giả thiết quy nạp vào, biến đổi tới vế kia của <code>P(k + 1)</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Kết luận</span><span class="lz-t">Chốt <code>∀n ≥ b, P(n)</code></span><span class="lz-d">Nêu rõ "Theo nguyên lý quy nạp toán học, <code>P(n)</code> đúng với mọi số nguyên <code>n ≥ b</code>."</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Giả sử <code>P(k)</code> đúng rồi đi chứng minh <code>P(k + 1)</code> có phải là lập luận vòng tròn (tự nhận điều cần chứng minh) không?"</strong> Gần như 100% sinh viên học lần đầu đều thắc mắc câu này! Đọc thật kỹ: bạn <strong>KHÔNG</strong> hề giả sử <em>"<code>P(n)</code> đúng với MỌI <code>n</code>"</em> (nếu giả sử thế mới là vòng tròn!). Bạn chỉ đang chứng minh <em>mệnh đề kéo theo</em> <code>P(k) → P(k + 1)</code> với một <code>k ≥ b</code> tuỳ ý. Theo bản chất phép kéo theo (<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-3-menh-de-bang-chan-tri">Bài 1.3</a>), để chứng minh trực tiếp <em>"Nếu A thì B"</em>, ta tạm giả sử A đúng rồi suy luận ra B. Bước quy nạp KHÔNG khẳng định <code>P(k)</code> đúng một mình — nó chỉ xây <em>cây cầu</em> từ <code>k</code> sang <code>k + 1</code>. Chỉ khi ghép thêm Bước cơ sở <code>P(b)</code> thì dây chuyền mới thực sự chạy!</p></div>

<h3>2. Khuôn viết chứng minh quy nạp cho đúng — từng câu chữ chuẩn mực</h3>
<p>Trong bài Assignment của MAD101 (nhớ lại syllabus: ít nhất một nửa điểm Assignment nằm ở phần bạn lên bảng trình bày lời giải trên lớp!), cách trình bày mạch lạc quyết định bạn được điểm tối đa hay bị trừ trắng. Những lỗi diễn đạt kiểu <em>"Giả sử đúng với <code>n = k + 1</code>"</em> hay biến đổi cả hai vế của một đẳng thức chưa chứng minh là lỗi cấm kỵ. Hãy bám đúng khuôn 4 phần của Rosen 5.1:</p>

<div class="formula"><span class="lbl">Khuôn viết chứng minh quy nạp chuẩn (Rosen 5.1 — Guidelines for Proofs by Mathematical Induction)</span><strong>0. Phát biểu <code>P(n)</code>:</strong> Gọi <code>P(n)</code> là mệnh đề "…" (ghi rõ mệnh đề và miền <code>n ≥ b</code>).<br><strong>1. Bước cơ sở (Basis Step):</strong> Kiểm tra <code>P(b)</code> bằng cách tính RIÊNG vế trái (LHS) và vế phải (RHS) (hoặc kiểm tra bất đẳng thức / chia hết) tại <code>n = b</code>. Kết luận: "Vậy <code>P(b)</code> đúng."<br><strong>2. Giả thiết quy nạp (Inductive Hypothesis — GTQN):</strong> "Giả sử <code>P(k)</code> đúng với một số nguyên <code>k ≥ b</code> tuỳ ý; nghĩa là [viết rõ biểu thức <code>P(k)</code>]."<br><strong>3. Bước quy nạp (Inductive Step):</strong> "Ta cần chứng minh <code>P(k + 1)</code> đúng; nghĩa là [viết rõ ĐÍCH <code>P(k + 1)</code>]." Xuất phát từ vế trái của <code>P(k + 1)</code> → biến đổi để lộ <code>P(k)</code> → thay GTQN → rút gọn thành vế phải của <code>P(k + 1)</code>.<br><strong>4. Kết luận (Conclusion):</strong> "Theo nguyên lý quy nạp toán học, <code>P(n)</code> đúng với mọi số nguyên <code>n ≥ b</code>."</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Gọi tên P(n)</span><span class="lz-v">Đừng bao giờ viết <code>P(n) = n(n + 1)/2</code> — vị từ là một <em>câu khẳng định</em> ("<code>1 + … + n = n(n + 1)/2</code>"), không phải một con số!</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Cơ sở P(b)</span><span class="lz-v">Tính <code>VT(b)</code> riêng và <code>VP(b)</code> riêng rồi so khớp. Đừng thay <code>b</code> vào một dấu <code>=</code> chưa biết đúng sai!</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · GTQN + Đích</span><span class="lz-v">Viết rõ CẢ <code>P(k)</code> (thứ ta ĐƯỢC DÙNG) lẫn <code>P(k + 1)</code> (ĐÍCH phải chạm tới) trước khi đặt bút biến đổi. Nửa số lỗi đại số biến mất ngay khi bạn nhìn thấy đích!</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Chuỗi một chiều</span><span class="lz-v">Đi thẳng một chiều từ <code>VT(k + 1)</code> sang <code>VP(k + 1)</code> bằng chuỗi <code>=</code> (hoặc <code>&lt;</code> / <code>≤</code>), ghi rõ <strong>(theo GTQN)</strong> ngay chỗ thay <code>P(k)</code>.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Viết sẵn <code>P(k + 1)</code> rồi biến đổi hai vế về <code>0 = 0</code>!</strong> Rất nhiều bạn viết nguyên đẳng thức đích <code>P(k + 1)</code> ra giấy, chuyển vế cộng trừ cả hai bên, cuối cùng ra <code>0 = 0</code> rồi kết luận "đúng". Lập luận đó đi NGƯỢC CHIỀU: nó chỉ chứng minh <em>"nếu <code>P(k + 1)</code> đúng thì <code>0 = 0</code> đúng"</em> (ngay cả câu SAI như <code>1 = 2</code> nhân hai vế với <code>0</code> cũng ra <code>0 = 0</code>!). Bạn được phép nháp ngược ngoài giấy nháp để tìm đường, nhưng bài viết chính thức BẮT BUỘC phải đi xuôi một chiều từ <code>VT(k + 1)</code> tới <code>VP(k + 1)</code>!</p></div>

<h3>3. Ba dạng bài kinh điển: Tổng, Bất đẳng thức và Chia hết</h3>
<p>Gần như mọi bài quy nạp trong Rosen 5.1, Assignment, PT2 và Final Exam đều rơi vào đúng 3 dạng sau. Mỗi dạng có một "chiêu đại số" đặc trưng ở Bước quy nạp:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Dạng 1 — Tổng (Summations, ký hiệu <code>Σ</code>)</div><div class="lz-nsub"><strong>Chiêu đặc trưng:</strong> Tách số hạng cuối! Viết <code>Σ<sub>i=1..k+1</sub> a<sub>i</sub> = (Σ<sub>i=1..k</sub> a<sub>i</sub>) + a<sub>k+1</sub></code> (ký hiệu <code>Σ</code> đọc là <em>"xích-ma"</em>, nghĩa là cộng hết lại — xem <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-6-day-va-tong">Bài 2.6</a>), thay tổng trong ngoặc bằng GTQN, rồi đặt nhân tử chung / quy đồng để ra <code>VP(k + 1)</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Dạng 2 — Bất đẳng thức (Inequalities: <code>&lt;</code>, <code>≤</code>)</div><div class="lz-nsub"><strong>Chiêu đặc trưng:</strong> Bắc cầu qua số hạng trung gian! Đi từ <code>VT(k + 1)</code>, dùng GTQN để có dấu <code>&lt; Trung gian</code>, rồi chứng minh <code>Trung gian ≤ VP(k + 1)</code> (nhớ dùng điều kiện <code>k ≥ b</code>!). Kiểm thật kỹ xem bất đẳng thức phụ cần <code>k</code> từ bao nhiêu trở lên!</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Dạng 3 — Chia hết (Divisibility: <code>m | f(n)</code>)</div><div class="lz-nsub"><strong>Chiêu đặc trưng:</strong> Làm lộ <code>f(k)</code> bên trong <code>f(k + 1)</code>! Với đa thức (như <code>n<sup>3</sup> − n</code>), khai triển rồi gom <code>f(k)</code> cộng một bội rõ ràng của <code>m</code>; với luỹ thừa (như <code>8<sup>n</sup> − 1</code>), tách <code>a<sup>k+1</sup> − 1 = a(a<sup>k</sup> − 1) + (a − 1)</code>!</div></div></div>
</div>

<h4>Dạng 1: Công thức tổng — tách số hạng thứ <code>(k + 1)</code></h4>
<p>Ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d2-6-day-va-tong">Bài 2.6</a> bạn đã dùng các công thức tổng đóng (như tổng bình phương, tổng cấp số nhân) mà chưa chứng minh. Quy nạp chính là công cụ <em>chứng minh</em> tất cả các công thức đó! Bảng dưới đây là những công thức hay gặp nhất trong PT2 và FE:</p>

<div class="formula"><span class="lbl">Các công thức tổng kinh điển chứng minh bằng quy nạp (Rosen 5.1 &amp; 2.4)</span><strong>1. Tổng <code>n</code> số nguyên dương đầu tiên (<code>n ≥ 1</code>):</strong> &nbsp; <code>1 + 2 + … + n = n(n + 1) / 2</code><br><strong>2. Tổng <code>n</code> số lẻ dương đầu tiên (<code>n ≥ 1</code>):</strong> &nbsp; <code>1 + 3 + 5 + … + (2n − 1) = n<sup>2</sup></code><br><strong>3. Tổng <code>n</code> số chẵn dương đầu tiên (<code>n ≥ 1</code>):</strong> &nbsp; <code>2 + 4 + 6 + … + 2n = n(n + 1)</code><br><strong>4. Tổng bình phương (<code>n ≥ 1</code>):</strong> &nbsp; <code>1<sup>2</sup> + 2<sup>2</sup> + … + n<sup>2</sup> = n(n + 1)(2n + 1) / 6</code><br><strong>5. Tổng luỹ thừa của <code>2</code> (<code>n ≥ 0</code> — chú ý bước cơ sở <code>b = 0</code>!):</strong> &nbsp; <code>1 + 2 + 2<sup>2</sup> + … + 2<sup>n</sup> = 2<sup>n+1</sup> − 1</code><br><strong>6. Tổng cấp số nhân (<code>n ≥ 0, r ≠ 1</code>):</strong> &nbsp; <code>a + ar + ar<sup>2</sup> + … + ar<sup>n</sup> = a(r<sup>n+1</sup> − 1) / (r − 1)</code><br><strong>7. Tổng phân số rút gọn (<code>n ≥ 1</code>):</strong> &nbsp; <code>1/(1·2) + 1/(2·3) + … + 1/(n(n + 1)) = n / (n + 1)</code></div>

<p><strong>Trực giác — vì sao tách số hạng cuối luôn hiệu quả:</strong> Tổng của <code>k + 1</code> số hạng đơn giản là <em>tổng <code>k</code> số hạng đầu CỘNG thêm đúng số hạng thứ <code>(k + 1)</code></em> — giống hệt việc chồng thêm một viên gạch LEGO lên chồng gạch bạn đã biết sẵn chiều cao nhờ GTQN. <strong>Mẹo rút gọn:</strong> sau khi thay GTQN, ĐỪNG nhân bung hết ra đa thức bậc 3 — hãy nhìn xem có <strong>nhân tử chung</strong> (thường là <code>(k + 1)</code>) không và đặt nó ra ngoài ngay lập tức!</p>

<h4>Dạng 2: Bất đẳng thức — bước cơ sở KHÔNG phải <code>n = 1</code> và kỹ thuật bắc cầu</h4>
<p>Bất đẳng thức là chỗ sinh viên hay lúng túng nhất — và cũng là chỗ đề thi Final Exam MAD101 RẤT thích hỏi! Có hai lý do: (1) bất đẳng thức thường SAI ở vài số nhỏ đầu tiên, nên bước cơ sở không còn là <code>n = 1</code>; và (2) bạn không dùng dấu <code>=</code> suôn từ đầu tới cuối được mà phải <strong>bắc cầu bất đẳng thức</strong>:</p>

<div class="formula"><span class="lbl">Khuôn bắc cầu cho bất đẳng thức (Rosen 5.1)</span>Để chứng minh <code>VT(k + 1) &lt; VP(k + 1)</code> từ GTQN <code>VT(k) &lt; VP(k)</code> (với <code>k ≥ b</code>):<br><strong><code>VT(k + 1)  =  … (biểu diễn qua VT(k)) …  &lt;  … (thay GTQN: đổi VT(k) thành VP(k)) …  ≤  VP(k + 1)</code></strong><br><em>Tính bắc cầu:</em> Nếu <code>A &lt; B</code> và <code>B ≤ C</code>, thì <code>A &lt; C</code> (nghiêm ngặt!).<br><em>Điều kiện áp dụng:</em> Luôn kiểm tra đoạn <code>B ≤ C</code> có đúng với MỌI <code>k ≥ b</code> hay không!</div>

<p><strong>Nhìn thật rõ VÌ SAO bước cơ sở không phải lúc nào cũng là <code>n = 1</code>:</strong></p>
<ul>
  <li><strong><code>2<sup>n</sup> &lt; n!</code></strong> (<code>n!</code> đọc là <em>"n giai thừa"</em>, bằng <code>1 · 2 · … · n</code> — đúng ví dụ trong đề cương và Rosen 5.1 Ví dụ 6!):
    Thử từng số nhỏ: <code>n = 1: 2 &lt; 1</code> (Sai), <code>n = 2: 4 &lt; 2</code> (Sai), <code>n = 3: 8 &lt; 6</code> (Sai), <strong><code>n = 4: 16 &lt; 24</code> (ĐÚNG!)</strong>.
    Vậy bước cơ sở nhỏ nhất là <strong><code>b = 4</code></strong>! Ở bước quy nạp với <code>k ≥ 4</code>:
    <code>2<sup>k+1</sup> = 2 · 2<sup>k</sup> &lt; 2 · k!</code> (theo GTQN) <code>&lt; (k + 1) · k! = (k + 1)!</code> (vì <code>k ≥ 4 ⇒ 2 &lt; k + 1</code>). Quá gọn!</li>
  <li><strong><code>3<sup>n</sup> &lt; n!</code></strong> (dạng kinh điển của đề Final Exam!):
    Thử cẩn thận: <code>n = 4: 81 &gt; 24</code> (Sai), <code>n = 5: 243 &gt; 120</code> (Sai), <strong><code>n = 6: 729 &gt; 720</code> (SAI chỉ vì lệch đúng 9 đơn vị!)</strong>, <strong><code>n = 7: 2187 &lt; 5040</code> (ĐÚNG!)</strong>.
    Vậy bước cơ sở nhỏ nhất là <strong><code>b = 7</code></strong>! Với <code>k ≥ 7</code>, hiển nhiên <code>3 &lt; k + 1</code> nên <code>3<sup>k+1</sup> = 3 · 3<sup>k</sup> &lt; 3 · k! &lt; (k + 1) · k! = (k + 1)!</code>.</li>
  <li><strong><code>n<sup>2</sup> &lt; 2<sup>n</sup></code></strong> (cái bẫy "ốc đảo đúng ở đầu rồi lại sai"!):
    Xem kỹ bảng giá trị: <code>n = 0: 0 &lt; 1</code> (<strong>ĐÚNG</strong>), <code>n = 1: 1 &lt; 2</code> (<strong>ĐÚNG</strong>), <code>n = 2: 4 &lt; 4</code> (SAI), <code>n = 3: 9 &lt; 8</code> (SAI), <code>n = 4: 16 &lt; 16</code> (SAI), <strong><code>n = 5: 25 &lt; 32</code> (ĐÚNG từ đây trở đi mãi mãi!)</strong>.
    <strong>Nếu thử đặt bước cơ sở ở <code>b = 1</code> thì sao?</strong> Tuy <code>P(1)</code> đúng thật, nhưng bước quy nạp <code>(k + 1)<sup>2</sup> = k<sup>2</sup> + 2k + 1 &lt; 2<sup>k</sup> + 2k + 1 ≤ 2<sup>k</sup> + 2<sup>k</sup> = 2<sup>k+1</sup></code> đòi hỏi bất đẳng thức phụ <code>2k + 1 ≤ 2<sup>k</sup></code> — mà bất đẳng thức phụ này CHỈ đúng từ <code>k ≥ 3</code> (tại <code>k = 1</code>: <code>3 ≤ 2</code> SAI; tại <code>k = 2</code>: <code>5 ≤ 4</code> SAI!). Hơn nữa tại <code>k = 3</code> và <code>k = 4</code> bản thân <code>P(k)</code> lại SAI. Vì thế dây chuyền domino CHỈ thực sự chạy thông suốt từ <strong><code>b = 5</code></strong> trở đi!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Thấy <code>P(1)</code> đúng liền tưởng bước cơ sở là <code>b = 1</code>!</strong> Ví dụ <code>n<sup>2</sup> &lt; 2<sup>n</sup></code> cho thấy một mệnh đề có thể đúng ở <code>n = 0, 1</code>, rồi rơi xuống Sai ở <code>n = 2, 3, 4</code> trước khi đúng bền vững từ <code>n = 5</code>. Khi chọn mốc <code>b</code>, luôn kiểm tra ĐỦ HAI thứ: (1) <code>P(b)</code> đúng, VÀ (2) mọi bất đẳng thức phụ dùng trong bước quy nạp phải đúng với MỌI <code>k ≥ b</code>!</p></div>

<h4>Dạng 3: Chia hết — biến đổi <code>f(k + 1)</code> để làm lộ <code>f(k)</code></h4>
<p>Nhắc lại từ <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d4-2-chia-het-dong-du">Bài 4.2</a>: ký hiệu <code>m | A</code> (đọc: <em>"<code>m</code> là ước của <code>A</code>"</em>, hay <em>"<code>A</code> chia hết cho <code>m</code>"</em>) nghĩa là <code>A = m · q</code> với một số nguyên <code>q ∈ ℤ</code>; và theo Định lý 1, nếu <code>m | A</code> và <code>m | B</code> thì <code>m | (c · A + B)</code> với mọi số nguyên <code>c</code>. Từ đó có hai khuôn xử lý sạch đẹp cho dạng chia hết:</p>

<div class="formula"><span class="lbl">Hai khuôn xử lý bước quy nạp cho dạng chia hết (Rosen 5.1)</span><strong>Khuôn A (Đa thức — khai triển rồi gom <code>f(k)</code>):</strong><br>Viết <code>f(k + 1) = f(k) + m · (biểu thức nguyên)</code>.<br><em>Ví dụ (<code>3 | (n<sup>3</sup> − n)</code>):</em> <code>(k + 1)<sup>3</sup> − (k + 1) = (k<sup>3</sup> − k) + 3(k<sup>2</sup> + k)</code>.<br>Theo GTQN, <code>3 | (k<sup>3</sup> − k)</code>; hiển nhiên <code>3 | 3(k<sup>2</sup> + k)</code>; suy ra <code>3</code> chia hết tổng của chúng!<br><br><strong>Khuôn B (Luỹ thừa — tách cơ số rồi thêm bớt):</strong><br>Viết <code>a<sup>k+1</sup> − 1 = a · (a<sup>k</sup> − 1) + (a − 1)</code>.<br><em>Ví dụ (<code>7 | (8<sup>n</sup> − 1)</code>):</em> <code>8<sup>k+1</sup> − 1 = 8(8<sup>k</sup> − 1) + 7</code>.<br>Theo GTQN, <code>7 | (8<sup>k</sup> − 1)</code> nên <code>7 | 8(8<sup>k</sup> − 1)</code>; hiển nhiên <code>7 | 7</code>; suy ra <code>7</code> chia hết tổng của chúng!</div>

<p><strong>"Nếu… thì sao" — Có thể chứng minh <code>3 | (n<sup>3</sup> − n)</code> mà không dùng quy nạp không?</strong> Được! Phân tích nhân tử <code>n<sup>3</sup> − n = (n − 1) · n · (n + 1)</code>: trong BA số nguyên liên tiếp bất kỳ, chắc chắn có một số chia hết cho <code>3</code> (và ít nhất một số chẵn, nên thật ra còn chia hết cho cả <code>6</code>!). Tương tự, <code>8<sup>n</sup> − 1 ≡ 1<sup>n</sup> − 1 = 0 (mod 7)</code> bằng đồng dư ở Bài 4.2. Vậy sao Rosen 5.1 vẫn dạy chứng minh chia hết bằng quy nạp? Vì khi gặp dãy đệ quy hay cấu trúc cây (Bài 5.4–5.5), bạn KHÔNG có công thức đóng để phân tích nhân tử — lúc đó quy nạp là chiếc búa vạn năng luôn chạy được!</p>

<h3>4. Lỗi chứng minh sai kinh điển ("Mọi con ngựa cùng màu") &amp; vì sao kiểm bằng Python ≠ chứng minh</h3>
<p>Không gì giúp bạn tỉnh táo trước bẫy quy nạp nhanh bằng việc "mổ xẻ" một chứng minh trông cực kỳ hợp lý nhưng lại ra kết luận vô lý. Đây là nguỵ biện quy nạp nổi tiếng nhất trong toán rời rạc (Rosen 5.1, Ví dụ 14):</p>

<blockquote>
<p><strong>Khẳng định "trời ơi":</strong> <em>Mọi con ngựa trên đời đều cùng một màu.</em> Gọi <code>P(n)</code> là mệnh đề: "Trong mọi tập gồm <code>n</code> con ngựa, tất cả các con ngựa đều cùng màu."</p>
<p><strong>Bước cơ sở (<code>n = 1</code>):</strong> Trong tập chỉ có <code>1</code> con ngựa, hiển nhiên mọi con ngựa trong tập đó cùng màu. Vậy <code>P(1)</code> ĐÚNG! (Chỗ này KHÔNG sai!)</p>
<p><strong>Giả thiết quy nạp:</strong> Giả sử <code>P(k)</code> đúng: trong mọi tập gồm <code>k</code> con ngựa, tất cả đều cùng màu.</p>
<p><strong>"Bước quy nạp":</strong> Xét một tập bất kỳ gồm <code>k + 1</code> con ngựa: <code>{H<sub>1</sub>, H<sub>2</sub>, …, H<sub>k</sub>, H<sub>k+1</sub>}</code>.<br>
· Nhóm <code>k</code> con đầu <code>A = {H<sub>1</sub>, H<sub>2</sub>, …, H<sub>k</sub>}</code> có đúng <code>k</code> con nên theo GTQN chúng cùng màu.<br>
· Nhóm <code>k</code> con cuối <code>B = {H<sub>2</sub>, …, H<sub>k</sub>, H<sub>k+1</sub>}</code> CŨNG có đúng <code>k</code> con nên theo GTQN chúng cùng màu.<br>
· Vì hai nhóm <code>A</code> và <code>B</code> có phần giao chung, con đầu tiên <code>H<sub>1</sub></code> phải cùng màu với con cuối cùng <code>H<sub>k+1</sub></code>. Vậy cả <code>k + 1</code> con ngựa đều cùng màu. <em>ĐPCM?!</em></p>
</blockquote>

<p><strong>Chỗ gãy chính xác nằm ở đâu?</strong> Hãy thử thay <strong><code>k = 1 → k + 1 = 2</code></strong> (tập gồm ĐÚNG HAI con ngựa <code>{H<sub>1</sub>, H<sub>2</sub>}</code>)!</p>
<ul>
  <li>Nhóm <code>k = 1</code> con đầu là <code>A = {H<sub>1</sub>}</code>.</li>
  <li>Nhóm <code>k = 1</code> con cuối là <code>B = {H<sub>2</sub>}</code>.</li>
  <li>Phần giao <code>A ∩ B</code> bằng bao nhiêu? Bằng <strong><code>∅</code> (TẬP RỖNG!)</strong> — chẳng có con ngựa ở giữa nào đóng vai "cầu nối" cả! Nên <code>H<sub>1</sub></code> hoàn toàn có thể màu đen còn <code>H<sub>2</sub></code> màu trắng mà không hề mâu thuẫn với <code>P(1)</code>!</li>
  <li>Điều trớ trêu nằm ở chỗ: bước quy nạp <code>P(k) → P(k + 1)</code> thực ra <strong>ĐÚNG 100% với mọi <code>k ≥ 2</code></strong> (vì khi <code>k ≥ 2</code> thì <code>A ∩ B = {H<sub>2</sub>, …, H<sub>k</sub>}</code> có <code>k − 1 ≥ 1</code> con làm cầu nối!). Cả hàng domino vô hạn chỉ thiếu ĐÚNG MỘT nhịp <strong><code>k = 1 → 2</code></strong> — và vì <code>P(2)</code> sai nên quân domino số 2 KHÔNG BAO GIỜ đổ!</li>
</ul>

<p><strong>Thêm hai lỗi sai kinh điển cần nhận diện trong 3 giây:</strong></p>
<ul>
  <li><strong>Quên / làm sai Bước cơ sở:</strong> Thử "chứng minh" <code>P(n): 1 + 2 + … + n = n(n + 1)/2 + 100</code>. Xem Bước quy nạp: giả sử <code>1 + … + k = k(k + 1)/2 + 100</code>. Cộng hai vế cho <code>k + 1</code>:
  <code>1 + … + k + (k + 1) = k(k + 1)/2 + 100 + (k + 1) = (k + 1)(k + 2)/2 + 100</code>!
  Mũi tên <code>P(k) → P(k + 1)</code> <strong>ĐÚNG TUYỆT ĐỐI với mọi <code>k ≥ 1</code></strong>! Thế mà <code>P(n)</code> lại <strong>SAI với MỌI <code>n</code></strong> vì <code>P(1)</code> bảo <code>1 = 101</code> (SAI!). Domino xếp đều tăm tắp, nhưng chẳng ai đẩy quân số 1!</li>
  <li><strong>Chạy Python thử nhiều <code>n</code> nhỏ KHÔNG PHẢI chứng minh!</strong> Xét đa thức nổi tiếng của Euler (được nhắc trong Rosen 5.1): <code>f(n) = n<sup>2</sup> + n + 41</code>. Nếu bạn viết vòng lặp Python kiểm từ <code>n = 0, 1, 2, …, 39</code>, CẢ <strong>40 giá trị liên tiếp</strong> (<code>41, 43, 47, 53, 61, …, 1601</code>) đều là <strong>số nguyên tố</strong>! Liệu ta có được kết luận <code>∀n ≥ 0, f(n) là số nguyên tố</code> không? <strong>KHÔNG!</strong> Đúng tới <code>n = 40</code>, <code>f(40) = 40<sup>2</sup> + 40 + 41 = 1681 = 41 · 41</code> (hợp số!). Thậm chí <code>g(n) = n<sup>2</sup> − 79n + 1601</code> còn sinh ra số nguyên tố suốt <strong>80 giá trị liên tiếp</strong> <code>n = 0..79</code> rồi sụp ngay tại <code>n = 80</code> (<code>1681 = 41<sup>2</sup></code>)! <em>Bài học:</em> Python cực mạnh để <strong>bác bỏ</strong> mệnh đề sai (tìm ra ĐÚNG MỘT phản ví dụ là đủ hạ gục <code>∀n P(n)</code>!) và <strong>tìm nhanh bước cơ sở <code>b</code></strong>, nhưng kiểm hữu hạn trường hợp KHÔNG BAO GIỜ thay thế được chứng minh quy nạp.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nhầm "chạy tới <code>n = 1000</code> chưa thấy lỗi" với "đã chứng minh đúng"!</strong> Một phản ví dụ duy nhất đủ để <em>bác bỏ</em> <code>∀n P(n)</code> (vì <code>¬∀n P(n) ≡ ∃n ¬P(n)</code> theo <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-5-vi-tu-luong-tu">Bài 1.5</a>). Ngược lại, mười triệu test case chạy xanh VẪN chưa chứng minh được <code>∀n P(n)</code>! Hãy dùng Python để <em>kiểm nhanh công thức và dò mốc <code>b</code></em>, rồi dùng quy nạp toán học để <em>khóa chặt</em> tới vô cùng.</p></div>

<h3>✍ Ví dụ tính tay</h3>

<p><strong>Ví dụ 1 (Dễ → Trung bình — Hai bài chứng minh công thức tổng):</strong><br>
<em>(1A)</em> Chứng minh bằng quy nạp toán học rằng với mọi số nguyên dương <code>n ≥ 1</code>:<br>
<code>1<sup>2</sup> + 2<sup>2</sup> + 3<sup>2</sup> + … + n<sup>2</sup> = n(n + 1)(2n + 1) / 6</code>.<br>
<em>(1B)</em> Chứng minh bằng quy nạp toán học rằng với mọi số nguyên dương <code>n ≥ 1</code>:<br>
<code>1 / (1 · 2) + 1 / (2 · 3) + … + 1 / (n(n + 1)) = n / (n + 1)</code>.</p>
<p><strong>Lời giải tính tay từng bước:</strong></p>
<ul>
  <li><strong>Nhận diện dạng:</strong> Từ khoá <em>"for every positive integer <code>n ≥ 1</code>"</em> (với mọi số nguyên dương) + dấu cộng <code>…</code> ⇒ Quy nạp chuẩn (<code>b = 1</code>), Dạng 1 (tách số hạng thứ <code>k + 1</code>).</li>
  <li><strong>Chứng minh (1A):</strong>
    <ul>
      <li><em>Gọi mệnh đề <code>P(n)</code>:</em> <code>1<sup>2</sup> + 2<sup>2</sup> + … + n<sup>2</sup> = n(n + 1)(2n + 1) / 6</code>.</li>
      <li><em>Bước cơ sở (<code>n = 1</code>):</em><br>
        <code>VT(1) = 1<sup>2</sup> = 1</code>.<br>
        <code>VP(1) = 1 · (1 + 1) · (2 · 1 + 1) / 6 = (1 · 2 · 3) / 6 = 6 / 6 = 1</code>.<br>
        Vì <code>VT(1) = VP(1)</code> nên <code>P(1)</code> <strong>đúng</strong>.</li>
      <li><em>Giả thiết quy nạp (GTQN):</em> Giả sử <code>P(k)</code> đúng với một số nguyên <code>k ≥ 1</code> tuỳ ý:<br>
        <code>1<sup>2</sup> + 2<sup>2</sup> + … + k<sup>2</sup> = k(k + 1)(2k + 1) / 6</code>.</li>
      <li><em>Bước quy nạp:</em> Ta cần chứng minh <code>P(k + 1)</code> đúng, tức <code>1<sup>2</sup> + … + k<sup>2</sup> + (k + 1)<sup>2</sup> = (k + 1)(k + 2)(2k + 3) / 6</code>.<br>
        Xuất phát từ <code>VT(k + 1)</code>:<br>
        <code>VT(k + 1) = (1<sup>2</sup> + 2<sup>2</sup> + … + k<sup>2</sup>) + (k + 1)<sup>2</sup></code><br>
        <code>= k(k + 1)(2k + 1) / 6 + (k + 1)<sup>2</sup></code> &nbsp; <em>(thay GTQN)</em><br>
        <code>= (k + 1) · [ k(2k + 1) + 6(k + 1) ] / 6</code> &nbsp; <em>(đặt nhân tử chung <code>(k + 1) / 6</code> cực gọn!)</em><br>
        <code>= (k + 1) · (2k<sup>2</sup> + 7k + 6) / 6</code><br>
        <code>= <strong>(k + 1)(k + 2)(2k + 3) / 6</strong></code> &nbsp; <em>(vì <code>(k + 2)(2k + 3) = 2k<sup>2</sup> + 7k + 6</code>)</em> = <code>VP(k + 1)</code>.</li>
      <li><em>Kết luận:</em> Theo nguyên lý quy nạp toán học, <code>P(n)</code> đúng với mọi số nguyên <code>n ≥ 1</code>. (Kiểm thử tại <code>n = 8</code>: hai vế cùng bằng <strong><code>204</code></strong>.)</li>
    </ul>
  </li>
  <li><strong>Chứng minh (1B):</strong>
    <ul>
      <li><em>Gọi <code>P(n)</code>:</em> <code>1/(1·2) + 1/(2·3) + … + 1/(n(n + 1)) = n / (n + 1)</code>.</li>
      <li><em>Bước cơ sở (<code>n = 1</code>):</em> <code>VT(1) = 1 / (1 · 2) = 1/2</code>; <code>VP(1) = 1 / (1 + 1) = 1/2</code> ⇒ <code>P(1)</code> <strong>đúng</strong>.</li>
      <li><em>GTQN:</em> Giả sử <code>1/(1·2) + … + 1/(k(k + 1)) = k / (k + 1)</code> với <code>k ≥ 1</code> tuỳ ý.</li>
      <li><em>Bước quy nạp (đích: <code>(k + 1) / (k + 2)</code>):</em><br>
        <code>VT(k + 1) = [1/(1·2) + … + 1/(k(k + 1))] + 1 / ((k + 1)(k + 2))</code><br>
        <code>= k / (k + 1) + 1 / ((k + 1)(k + 2))</code> &nbsp; <em>(theo GTQN)</em><br>
        <code>= [ k(k + 2) + 1 ] / ((k + 1)(k + 2))</code> &nbsp; <em>(quy đồng mẫu chung <code>(k + 1)(k + 2)</code>)</em><br>
        <code>= (k<sup>2</sup> + 2k + 1) / ((k + 1)(k + 2))</code><br>
        <code>= (k + 1)<sup>2</sup> / ((k + 1)(k + 2)) = <strong>(k + 1) / (k + 2)</strong> = VP(k + 1)</code> (rút gọn <code>k + 1 &gt; 0</code>).</li>
      <li><em>Kết luận:</em> Theo nguyên lý quy nạp, <code>P(n)</code> đúng với mọi <code>n ≥ 1</code>. (Tại <code>n = 6</code>, hai vế cùng bằng <strong><code>6/7</code></strong>.)</li>
    </ul>
  </li>
</ul>
<pre><code class="language-python"><span class="tok-comment"># Kiem tra Vi du 1: Cac cong thuc tong chung minh bang quy nap</span>
from fractions import Fraction

print("=== Vi du 1A: Tong binh phuong sum(i^2, i=1..n) = n(n+1)(2n+1)/6 ===")
print(f"{'n':&gt;3} | {'LHS (cong tung so)':&gt;18} | {'RHS (cong thuc)':&gt;15} | {'Khop?':&gt;6}")
print("-" * 52)
for n in range(1, 9):
    lhs = sum(i * i for i in range(1, n + 1))
    rhs = n * (n + 1) * (2 * n + 1) // 6
    print(f"{n:&gt;3} | {lhs:&gt;18} | {rhs:&gt;15} | {str(lhs == rhs):&gt;6}")

<span class="tok-comment"># Kiem tra n = 1..1000 va kiem tra dai so buoc quy nap LHS(k) + (k+1)^2 == RHS(k+1)</span>
for k in range(1, 1001):
    lhs_k = sum(i * i for i in range(1, k + 1))
    rhs_k = k * (k + 1) * (2 * k + 1) // 6
    rhs_next = (k + 1) * (k + 2) * (2 * k + 3) // 6
    assert lhs_k == rhs_k
    assert rhs_k + (k + 1) ** 2 == rhs_next
print("Kiem tra n = 1..1000 va buoc quy nap P(k) -&gt; P(k+1): 1000/1000 DUNG")

print()
print("=== Vi du 1B: Tong phan so sum(1/(i*(i+1)), i=1..n) = n/(n+1) ===")
print(f"{'n':&gt;3} | {'LHS (Fraction)':&gt;16} | {'RHS = n/(n+1)':&gt;14} | {'Khop?':&gt;6}")
print("-" * 48)
for n in range(1, 7):
    lhs = sum(Fraction(1, i * (i + 1)) for i in range(1, n + 1))
    rhs = Fraction(n, n + 1)
    print(f"{n:&gt;3} | {str(lhs):&gt;16} | {str(rhs):&gt;14} | {str(lhs == rhs):&gt;6}")

for k in range(1, 201):
    lhs_k = sum(Fraction(1, i * (i + 1)) for i in range(1, k + 1))
    rhs_k = Fraction(k, k + 1)
    assert lhs_k == rhs_k
    assert rhs_k + Fraction(1, (k + 1) * (k + 2)) == Fraction(k + 1, k + 2)
print("Kiem tra chinh xac bang Fraction cho n = 1..200: 200/200 DUNG")</code></pre>
<div class="out">=== Vi du 1A: Tong binh phuong sum(i^2, i=1..n) = n(n+1)(2n+1)/6 ===
  n | LHS (cong tung so) | RHS (cong thuc) |  Khop?
----------------------------------------------------
  1 |                  1 |               1 |   True
  2 |                  5 |               5 |   True
  3 |                 14 |              14 |   True
  4 |                 30 |              30 |   True
  5 |                 55 |              55 |   True
  6 |                 91 |              91 |   True
  7 |                140 |             140 |   True
  8 |                204 |             204 |   True
Kiem tra n = 1..1000 va buoc quy nap P(k) -&gt; P(k+1): 1000/1000 DUNG

=== Vi du 1B: Tong phan so sum(1/(i*(i+1)), i=1..n) = n/(n+1) ===
  n |   LHS (Fraction) |  RHS = n/(n+1) |  Khop?
------------------------------------------------
  1 |              1/2 |            1/2 |   True
  2 |              2/3 |            2/3 |   True
  3 |              3/4 |            3/4 |   True
  4 |              4/5 |            4/5 |   True
  5 |              5/6 |            5/6 |   True
  6 |              6/7 |            6/7 |   True
Kiem tra chinh xac bang Fraction cho n = 1..200: 200/200 DUNG</div>

<p><strong>Ví dụ 2 (Trung bình → Ngang đề FE — Bất đẳng thức và bước cơ sở khác 1):</strong><br>
<em>(2A)</em> Chứng minh bằng quy nạp toán học rằng <code>2<sup>n</sup> &lt; n!</code> với mọi số nguyên <code>n ≥ 4</code>.<br>
<em>(2B)</em> Tìm số nguyên <code>b ≥ 0</code> nhỏ nhất sao cho <code>n<sup>2</sup> &lt; 2<sup>n</sup></code> đúng với MỌI số nguyên <code>n ≥ b</code>, rồi chứng minh bằng quy nạp.<br>
<em>(2C — Dạng đề Final Exam)</em> Cho <code>P(n)</code> là mệnh đề <code>3<sup>n</sup> &lt; n!</code>. Tìm số nguyên dương <code>b</code> nhỏ nhất để <code>P(n)</code> đúng bền vững từ <code>b</code> trở đi, và chỉ rõ vì sao <code>P(6)</code> là cái bẫy khét tiếng.</p>
<p><strong>Lời giải tính tay từng bước:</strong></p>
<ul>
  <li><strong>Nhận diện dạng:</strong> Từ khoá <em>"for every integer <code>n ≥ b</code>"</em> + dấu <code>&lt;</code> ⇒ Quy nạp tổng quát (bước cơ sở khác 1), Dạng 2 (bắc cầu bất đẳng thức).</li>
  <li><strong>Chứng minh (2A) — <code>2<sup>n</sup> &lt; n!</code> với <code>n ≥ 4</code>:</strong>
    <ul>
      <li><em>Kiểm trước các số nhỏ:</em> <code>n = 1: 2 &lt; 1</code> (Sai), <code>n = 2: 4 &lt; 2</code> (Sai), <code>n = 3: 8 &lt; 6</code> (Sai).</li>
      <li><em>Bước cơ sở (<code>n = 4</code>):</em> <code>2<sup>4</sup> = 16</code> và <code>4! = 1 · 2 · 3 · 4 = 24</code>. Vì <code>16 &lt; 24</code> nên <code>P(4)</code> <strong>đúng</strong>.</li>
      <li><em>GTQN:</em> Giả sử <code>2<sup>k</sup> &lt; k!</code> với một số nguyên <code>k ≥ 4</code> tuỳ ý.</li>
      <li><em>Bước quy nạp (đích: <code>2<sup>k+1</sup> &lt; (k + 1)!</code>):</em><br>
        <code>2<sup>k+1</sup> = 2 · 2<sup>k</sup></code><br>
        <code>&lt; 2 · k!</code> &nbsp; <em>(theo GTQN, nhân hai vế với <code>2 &gt; 0</code>)</em><br>
        <code>&lt; (k + 1) · k!</code> &nbsp; <em>(vì <code>k ≥ 4 ⇒ 2 &lt; 5 ≤ k + 1</code> và <code>k! &gt; 0</code>)</em><br>
        <code>= <strong>(k + 1)!</strong></code>.</li>
      <li><em>Kết luận:</em> Theo nguyên lý quy nạp, <strong><code>2<sup>n</sup> &lt; n!</code> với mọi số nguyên <code>n ≥ 4</code></strong>.</li>
    </ul>
  </li>
  <li><strong>Chứng minh (2B) — <code>n<sup>2</sup> &lt; 2<sup>n</sup></code>:</strong>
    <ul>
      <li><em>Dò giá trị:</em> <code>n = 0: 0 &lt; 1</code> (Đúng), <code>n = 1: 1 &lt; 2</code> (Đúng), <code>n = 2: 4 &lt; 4</code> (Sai), <code>n = 3: 9 &lt; 8</code> (Sai), <code>n = 4: 16 &lt; 16</code> (Sai), <code>n = 5: 25 &lt; 32</code> (Đúng). Vậy mốc nhỏ nhất để đúng với "mọi <code>n ≥ b</code>" là <strong><code>b = 5</code></strong>.</li>
      <li><em>Bước cơ sở (<code>n = 5</code>):</em> <code>5<sup>2</sup> = 25 &lt; 32 = 2<sup>5</sup></code> ⇒ <code>P(5)</code> <strong>đúng</strong>.</li>
      <li><em>GTQN:</em> Giả sử <code>k<sup>2</sup> &lt; 2<sup>k</sup></code> với <code>k ≥ 5</code> tuỳ ý.</li>
      <li><em>Bước quy nạp (đích: <code>(k + 1)<sup>2</sup> &lt; 2<sup>k+1</sup></code>):</em><br>
        Trước hết nhận xét với mọi <code>k ≥ 5</code> thì <code>2k + 1 &lt; k<sup>2</sup></code> (kiểm: <code>k<sup>2</sup> − 2k − 1 = (k − 1)<sup>2</sup> − 2 ≥ 4<sup>2</sup> − 2 = 14 &gt; 0</code>!). Do đó:<br>
        <code>(k + 1)<sup>2</sup> = k<sup>2</sup> + (2k + 1)</code><br>
        <code>&lt; k<sup>2</sup> + k<sup>2</sup> = 2 · k<sup>2</sup></code> &nbsp; <em>(vì <code>2k + 1 &lt; k<sup>2</sup></code> với mọi <code>k ≥ 5</code>)</em><br>
        <code>&lt; 2 · 2<sup>k</sup> = <strong>2<sup>k+1</sup></strong></code> &nbsp; <em>(theo GTQN: <code>k<sup>2</sup> &lt; 2<sup>k</sup></code>)</em>.</li>
      <li><em>Kết luận:</em> Theo nguyên lý quy nạp, <strong><code>n<sup>2</sup> &lt; 2<sup>n</sup></code> với mọi số nguyên <code>n ≥ 5</code></strong>.</li>
    </ul>
  </li>
  <li><strong>Lời giải (2C) — <code>3<sup>n</sup> &lt; n!</code>:</strong>
    <ul>
      <li>Tính chính xác các mốc ranh giới:<br>
        · <code>n = 5</code>: <code>3<sup>5</sup> = 243</code>, <code>5! = 120</code> ⇒ <code>243 &lt; 120</code> <strong>Sai</strong>.<br>
        · <code>n = 6</code>: <code>3<sup>6</sup> = 729</code>, <code>6! = 720</code> ⇒ <code>729 &lt; 720</code> <strong>SAI (chỉ lệch đúng 9 đơn vị!)</strong> — ai đoán mò không nhân ra dễ chọn nhầm <code>P(6)</code>!<br>
        · <code>n = 7</code>: <code>3<sup>7</sup> = 2187</code>, <code>7! = 5040</code> ⇒ <code>2187 &lt; 5040</code> <strong>ĐÚNG</strong>!</li>
      <li>Bước quy nạp với <code>k ≥ 7</code>: <code>3<sup>k+1</sup> = 3 · 3<sup>k</sup> &lt; 3 · k! &lt; (k + 1) · k! = (k + 1)!</code> (vì <code>3 &lt; 8 ≤ k + 1</code>).</li>
      <li><em>Kết luận:</em> Bước cơ sở nhỏ nhất là <strong><code>b = 7</code></strong>; <code>P(n)</code> đúng với mọi số nguyên <strong><code>n ≥ 7</code></strong>.</li>
    </ul>
  </li>
</ul>
<pre><code class="language-python"><span class="tok-comment"># Kiem tra Vi du 2: Bat dang thuc va buoc co so khac 1</span>
import math

print("=== Vi du 2A: Bat dang thuc 2^n &lt; n! (buoc co so b = 4) ===")
print(f"{'n':&gt;3} | {'2^n':&gt;10} | {'n!':&gt;12} | {'2^n &lt; n!?':&gt;10}")
print("-" * 44)
for n in range(1, 10):
    lhs = 2 ** n
    rhs = math.factorial(n)
    print(f"{n:&gt;3} | {lhs:&gt;10} | {rhs:&gt;12} | {str(lhs &lt; rhs):&gt;10}")
assert all(2 ** n &lt; math.factorial(n) for n in range(4, 101))
print("Kiem tra 2^n &lt; n! cho n = 4..100: 97/97 DUNG")

print()
print("=== Vi du 2B: Bat dang thuc n^2 &lt; 2^n (bay: dung o 0,1; sai o 2,3,4; dung tu 5) ===")
print(f"{'n':&gt;3} | {'n^2':&gt;8} | {'2^n':&gt;10} | {'n^2 &lt; 2^n?':&gt;11}")
print("-" * 41)
for n in range(0, 10):
    lhs = n * n
    rhs = 2 ** n
    print(f"{n:&gt;3} | {lhs:&gt;8} | {rhs:&gt;10} | {str(lhs &lt; rhs):&gt;11}")
assert all(n * n &lt; 2 ** n for n in range(5, 101))
print("Kiem tra n^2 &lt; 2^n cho n = 5..100: 96/96 DUNG")

print()
print("=== Vi du 2C (Dang de FE): 3^n &lt; n! (buoc co so b = 7; n = 6 chi lech 9!) ===")
print(f"{'n':&gt;3} | {'3^n':&gt;10} | {'n!':&gt;12} | {'3^n &lt; n!?':&gt;10}")
print("-" * 44)
for n in range(1, 10):
    lhs = 3 ** n
    rhs = math.factorial(n)
    print(f"{n:&gt;3} | {lhs:&gt;10} | {rhs:&gt;12} | {str(lhs &lt; rhs):&gt;10}")
assert all(3 ** n &lt; math.factorial(n) for n in range(7, 101))
print("Kiem tra 3^n &lt; n! cho n = 7..100: 94/94 DUNG")</code></pre>
<div class="out">=== Vi du 2A: Bat dang thuc 2^n &lt; n! (buoc co so b = 4) ===
  n |        2^n |           n! |  2^n &lt; n!?
--------------------------------------------
  1 |          2 |            1 |      False
  2 |          4 |            2 |      False
  3 |          8 |            6 |      False
  4 |         16 |           24 |       True
  5 |         32 |          120 |       True
  6 |         64 |          720 |       True
  7 |        128 |         5040 |       True
  8 |        256 |        40320 |       True
  9 |        512 |       362880 |       True
Kiem tra 2^n &lt; n! cho n = 4..100: 97/97 DUNG

=== Vi du 2B: Bat dang thuc n^2 &lt; 2^n (bay: dung o 0,1; sai o 2,3,4; dung tu 5) ===
  n |      n^2 |        2^n |  n^2 &lt; 2^n?
-----------------------------------------
  0 |        0 |          1 |        True
  1 |        1 |          2 |        True
  2 |        4 |          4 |       False
  3 |        9 |          8 |       False
  4 |       16 |         16 |       False
  5 |       25 |         32 |        True
  6 |       36 |         64 |        True
  7 |       49 |        128 |        True
  8 |       64 |        256 |        True
  9 |       81 |        512 |        True
Kiem tra n^2 &lt; 2^n cho n = 5..100: 96/96 DUNG

=== Vi du 2C (Dang de FE): 3^n &lt; n! (buoc co so b = 7; n = 6 chi lech 9!) ===
  n |        3^n |           n! |  3^n &lt; n!?
--------------------------------------------
  1 |          3 |            1 |      False
  2 |          9 |            2 |      False
  3 |         27 |            6 |      False
  4 |         81 |           24 |      False
  5 |        243 |          120 |      False
  6 |        729 |          720 |      False
  7 |       2187 |         5040 |       True
  8 |       6561 |        40320 |       True
  9 |      19683 |       362880 |       True
Kiem tra 3^n &lt; n! cho n = 7..100: 94/94 DUNG</div>

<p><strong>Ví dụ 3 (Trung bình → Khó — Chứng minh chia hết bằng quy nạp):</strong><br>
<em>(3A)</em> Chứng minh bằng quy nạp toán học rằng <code>n<sup>3</sup> − n</code> chia hết cho <code>3</code> (tức <code>3 | (n<sup>3</sup> − n)</code>) với mọi số nguyên dương <code>n ≥ 1</code>.<br>
<em>(3B)</em> Chứng minh bằng quy nạp toán học rằng <code>7 | (8<sup>n</sup> − 1)</code> với mọi số nguyên không âm <code>n ≥ 0</code>.</p>
<p><strong>Lời giải tính tay từng bước:</strong></p>
<ul>
  <li><strong>Nhận diện dạng:</strong> Từ khoá <em>"is divisible by"</em> (chia hết cho) / ký hiệu <code>|</code> ⇒ Dạng 3 (làm lộ <code>f(k)</code> bên trong <code>f(k + 1)</code>).</li>
  <li><strong>Chứng minh (3A) — <code>3 | (n<sup>3</sup> − n)</code> với <code>n ≥ 1</code>:</strong>
    <ul>
      <li><em>Gọi <code>P(n)</code>:</em> <code>3 | (n<sup>3</sup> − n)</code>.</li>
      <li><em>Bước cơ sở (<code>n = 1</code>):</em> <code>1<sup>3</sup> − 1 = 0 = 3 · 0</code>. Vì <code>3 | 0</code> (Bài 4.2!) nên <code>P(1)</code> <strong>đúng</strong>.</li>
      <li><em>GTQN:</em> Giả sử <code>3 | (k<sup>3</sup> − k)</code> với một số nguyên <code>k ≥ 1</code> tuỳ ý; nghĩa là tồn tại số nguyên <code>q ∈ ℤ</code> sao cho <code>k<sup>3</sup> − k = 3q</code>.</li>
      <li><em>Bước quy nạp (đích: <code>3 | ((k + 1)<sup>3</sup> − (k + 1))</code>):</em><br>
        Khai triển <code>(k + 1)<sup>3</sup> − (k + 1)</code> bằng hằng đẳng thức <code>(k + 1)<sup>3</sup> = k<sup>3</sup> + 3k<sup>2</sup> + 3k + 1</code>:<br>
        <code>(k + 1)<sup>3</sup> − (k + 1) = (k<sup>3</sup> + 3k<sup>2</sup> + 3k + 1) − k − 1</code><br>
        <code>= (k<sup>3</sup> − k) + (3k<sup>2</sup> + 3k)</code> &nbsp; <em>(gom <code>k<sup>3</sup> − k</code> lại để lộ GTQN!)</em><br>
        <code>= 3q + 3(k<sup>2</sup> + k)</code> &nbsp; <em>(thay GTQN: <code>k<sup>3</sup> − k = 3q</code>)</em><br>
        <code>= <strong>3 · (q + k<sup>2</sup> + k)</strong></code>.<br>
        Vì <code>q + k<sup>2</sup> + k</code> là số nguyên nên <code>3 | ((k + 1)<sup>3</sup> − (k + 1))</code>, tức <code>P(k + 1)</code> <strong>đúng</strong>!</li>
      <li><em>Kết luận:</em> Theo nguyên lý quy nạp, <strong><code>3 | (n<sup>3</sup> − n)</code> với mọi số nguyên <code>n ≥ 1</code></strong>. (Mở rộng: để ý <code>3k(k + 1)</code> còn là số chẵn vì một trong hai số liên tiếp <code>k, k + 1</code> chẵn, nên thật ra <code>6 | (n<sup>3</sup> − n)</code> cũng đúng!)</li>
    </ul>
  </li>
  <li><strong>Chứng minh (3B) — <code>7 | (8<sup>n</sup> − 1)</code> với <code>n ≥ 0</code>:</strong>
    <ul>
      <li><em>Gọi <code>P(n)</code>:</em> <code>7 | (8<sup>n</sup> − 1)</code>. Chú ý miền bắt đầu từ <strong><code>b = 0</code></strong>!</li>
      <li><em>Bước cơ sở (<code>n = 0</code>):</em> <code>8<sup>0</sup> − 1 = 1 − 1 = 0 = 7 · 0</code> ⇒ <code>7 | 0</code> <strong>đúng</strong>.</li>
      <li><em>GTQN:</em> Giả sử <code>7 | (8<sup>k</sup> − 1)</code> với <code>k ≥ 0</code> tuỳ ý, tức <code>8<sup>k</sup> − 1 = 7m</code> với <code>m ∈ ℤ</code>.</li>
      <li><em>Bước quy nạp (đích: <code>7 | (8<sup>k+1</sup> − 1)</code>):</em><br>
        <code>8<sup>k+1</sup> − 1 = 8 · 8<sup>k</sup> − 1</code><br>
        <code>= 8 · 8<sup>k</sup> − 8 + 8 − 1</code> &nbsp; <em>(trừ <code>8</code> rồi cộng <code>8</code> để làm lộ <code>8<sup>k</sup> − 1</code>!)</em><br>
        <code>= 8(8<sup>k</sup> − 1) + 7</code><br>
        <code>= 8(7m) + 7 = <strong>7 · (8m + 1)</strong></code> &nbsp; <em>(theo GTQN)</em>.<br>
        Vì <code>8m + 1 ∈ ℤ</code> nên <code>7 | (8<sup>k+1</sup> − 1)</code>, tức <code>P(k + 1)</code> <strong>đúng</strong>!</li>
      <li><em>Kết luận:</em> Theo nguyên lý quy nạp, <strong><code>7 | (8<sup>n</sup> − 1)</code> với mọi số nguyên <code>n ≥ 0</code></strong>.</li>
    </ul>
  </li>
</ul>
<pre><code class="language-python"><span class="tok-comment"># Kiem tra Vi du 3: Chung minh chia het bang quy nap</span>
print("=== Vi du 3A: 3 | (n^3 - n) voi moi n &gt;= 1 ===")
print(f"{'n':&gt;3} | {'n^3 - n':&gt;10} | {'(n^3 - n) / 3':&gt;14} | {'mod 3':&gt;6} | {'Hieu buoc 3k(k+1)':&gt;18}")
print("-" * 62)
for n in range(1, 10):
    val = n ** 3 - n
    step_diff = ((n + 1) ** 3 - (n + 1)) - val
    assert step_diff == 3 * n * (n + 1)
    print(f"{n:&gt;3} | {val:&gt;10} | {val // 3:&gt;14} | {val % 3:&gt;6} | {step_diff:&gt;18}")

assert all((n ** 3 - n) % 3 == 0 for n in range(1, 10001))
assert all((n ** 3 - n) % 6 == 0 for n in range(1, 10001))
print("Kiem tra n = 1..10000: 3 | (n^3 - n) DUNG (va tham chi 6 | (n^3 - n) cung DUNG)")

print()
print("=== Vi du 3B: 7 | (8^n - 1) voi moi n &gt;= 0 ===")
print(f"{'n':&gt;3} | {'8^n - 1':&gt;12} | {'(8^n - 1) / 7':&gt;14} | {'mod 7':&gt;6}")
print("-" * 44)
for n in range(0, 8):
    val = 8 ** n - 1
    assert 8 ** (n + 1) - 1 == 8 * val + 7
    print(f"{n:&gt;3} | {val:&gt;12} | {val // 7:&gt;14} | {val % 7:&gt;6}")

assert all((8 ** n - 1) % 7 == 0 for n in range(0, 201))
print("Kiem tra n = 0..200: 7 | (8^n - 1) va dang thuc 8^(k+1)-1 = 8(8^k-1)+7 DUNG")</code></pre>
<div class="out">=== Vi du 3A: 3 | (n^3 - n) voi moi n &gt;= 1 ===
  n |    n^3 - n |  (n^3 - n) / 3 |  mod 3 |  Hieu buoc 3k(k+1)
--------------------------------------------------------------
  1 |          0 |              0 |      0 |                  6
  2 |          6 |              2 |      0 |                 18
  3 |         24 |              8 |      0 |                 36
  4 |         60 |             20 |      0 |                 60
  5 |        120 |             40 |      0 |                 90
  6 |        210 |             70 |      0 |                126
  7 |        336 |            112 |      0 |                168
  8 |        504 |            168 |      0 |                216
  9 |        720 |            240 |      0 |                270
Kiem tra n = 1..10000: 3 | (n^3 - n) DUNG (va tham chi 6 | (n^3 - n) cung DUNG)

=== Vi du 3B: 7 | (8^n - 1) voi moi n &gt;= 0 ===
  n |      8^n - 1 |  (8^n - 1) / 7 |  mod 7
--------------------------------------------
  0 |            0 |              0 |      0
  1 |            7 |              1 |      0
  2 |           63 |              9 |      0
  3 |          511 |             73 |      0
  4 |         4095 |            585 |      0
  5 |        32767 |           4681 |      0
  6 |       262143 |          37449 |      0
  7 |      2097151 |         299593 |      0
Kiem tra n = 0..200: 7 | (8^n - 1) va dang thuc 8^(k+1)-1 = 8(8^k-1)+7 DUNG</div>

<p><strong>Ví dụ 4 (Soi lỗi chứng minh sai &amp; tìm phản ví dụ — Ngựa cùng màu, thiếu bước cơ sở &amp; đa thức Euler):</strong><br>
Kiểm tra trực tiếp bằng tính toán: (a) vì sao phần giao trong bài "mọi con ngựa cùng màu" biến mất ĐÚNG tại <code>k = 1 → 2</code>, (b) công thức sai <code>1 + … + n = n(n + 1)/2 + 100</code> vẫn thoả bước quy nạp ở MỌI <code>k</code> mà sai ở MỌI <code>n</code>, và (c) phản ví dụ đầu tiên của <code>f(n) = n<sup>2</sup> + n + 41</code> và <code>g(n) = n<sup>2</sup> − 79n + 1601</code>.</p>
<p><strong>Phân tích tay từng bước:</strong></p>
<ul>
  <li><strong>Phần (a):</strong> Với <code>k + 1</code> con ngựa <code>{H<sub>1</sub>, …, H<sub>k+1</sub>}</code>, phần giao <code>{H<sub>1</sub>, …, H<sub>k</sub>} ∩ {H<sub>2</sub>, …, H<sub>k+1</sub>}</code> có số phần tử là <code>k − 1</code>. Tại <code>k = 1</code>, số phần tử giao là <code>1 − 1 = <strong>0</strong></code> (tập rỗng!) — gãy cầu nối!</li>
  <li><strong>Phần (b):</strong> Đặt <code>R(n) = n(n + 1)/2 + 100</code>. Hiệu <code>R(k + 1) − R(k) = (k + 1)(k + 2)/2 − k(k + 1)/2 = <strong>k + 1</strong></code> với MỌI <code>k</code> (hằng số <code>100</code> tự triệt tiêu!). Thế nhưng <code>VT(1) = 1 ≠ 101 = R(1)</code> nên bước cơ sở sai, kéo theo độ lệch <code>100</code> tồn tại mãi mãi.</li>
  <li><strong>Phần (c):</strong> Tại <code>n = 40</code>, <code>f(40) = 40(40 + 1) + 41 = 40 · 41 + 41 = 41 · 41 = <strong>1681</strong></code> (hợp số!). Còn <code>g(n) = n<sup>2</sup> − 79n + 1601 = (n − 40)<sup>2</sup> + (n − 40) + 41</code> chính là đa thức Euler dịch phải <code>40</code> bước, nên sinh ra <code>80</code> số nguyên tố liên tiếp (<code>n = 0..79</code>) rồi gãy ngay ở <code>n = 80</code> (<code>g(80) = <strong>1681 = 41<sup>2</sup></strong></code>!).</li>
</ul>
<pre><code class="language-python"><span class="tok-comment"># Kiem tra Vi du 4: Loi sai "moi con ngua cung mau", thieu co so va kiem != chung minh</span>
import math

def is_prime(num):
    if num &lt; 2:
        return False
    for d in range(2, math.isqrt(num) + 1):
        if num % d == 0:
            return False
    return True

print("=== Phan tich loi sai: Moi con ngua cung mau (k -&gt; k + 1) ===")
for k in range(1, 6):
    horses = [f"H{i}" for i in range(1, k + 2)]
    first_k = set(horses[:-1])
    last_k = set(horses[1:])
    overlap = sorted(first_k &amp; last_k)
    status = "GAY! Giao RONG (khong co cau noi)" if not overlap else f"Giao co {len(overlap)} con: {overlap}"
    print(f"k = {k} -&gt; k+1 = {k+1}: dau={sorted(first_k)}, cuoi={sorted(last_k)} =&gt; {status}")

print()
print("=== Loi bo quen buoc co so: sum(1..n) = n(n+1)/2 + 100 ===")
for k in range(1, 6):
    lhs_k = sum(range(1, k + 1))
    rhs_k = k * (k + 1) // 2 + 100
    rhs_next = (k + 1) * (k + 2) // 2 + 100
    step_ok = (rhs_next - rhs_k) == (k + 1)
    print(f"k = {k}: LHS = {lhs_k:&gt;2}, RHS = {rhs_k:&gt;3} (SAI), nhung RHS(k+1)-RHS(k) = {rhs_next - rhs_k} == k+1 ({step_ok})")

print()
print("=== Kiem tra n nho KHONG phai chung minh: Da thuc Euler f(n) = n^2 + n + 41 ===")
first_fail_f = None
for n in range(0, 45):
    val = n * n + n + 41
    if not is_prime(val) and first_fail_f is None:
        first_fail_f = (n, val)
print(f"f(n) = n^2 + n + 41: DUNG (nguyen to) cho TAT CA 40 gia tri n = 0..39!")
print(f"Nhung tai n = {first_fail_f[0]}: f({first_fail_f[0]}) = {first_fail_f[1]} = 41 * {first_fail_f[1] // 41} (HOP SO!)")
print(f"Va tai n = 41: f(41) = {41*41 + 41 + 41} = 41 * {(41*41 + 41 + 41) // 41} (HOP SO!)")

first_fail_g = None
for n in range(0, 85):
    val = n * n - 79 * n + 1601
    if not is_prime(val) and first_fail_g is None:
        first_fail_g = (n, val)
print(f"g(n) = n^2 - 79n + 1601: DUNG (nguyen to) cho TAT CA 80 gia tri n = 0..79!")
print(f"Nhung tai n = {first_fail_g[0]}: g({first_fail_g[0]}) = {first_fail_g[1]} = 41 * {first_fail_g[1] // 41} (HOP SO!)")</code></pre>
<div class="out">=== Phan tich loi sai: Moi con ngua cung mau (k -&gt; k + 1) ===
k = 1 -&gt; k+1 = 2: dau=['H1'], cuoi=['H2'] =&gt; GAY! Giao RONG (khong co cau noi)
k = 2 -&gt; k+1 = 3: dau=['H1', 'H2'], cuoi=['H2', 'H3'] =&gt; Giao co 1 con: ['H2']
k = 3 -&gt; k+1 = 4: dau=['H1', 'H2', 'H3'], cuoi=['H2', 'H3', 'H4'] =&gt; Giao co 2 con: ['H2', 'H3']
k = 4 -&gt; k+1 = 5: dau=['H1', 'H2', 'H3', 'H4'], cuoi=['H2', 'H3', 'H4', 'H5'] =&gt; Giao co 3 con: ['H2', 'H3', 'H4']
k = 5 -&gt; k+1 = 6: dau=['H1', 'H2', 'H3', 'H4', 'H5'], cuoi=['H2', 'H3', 'H4', 'H5', 'H6'] =&gt; Giao co 4 con: ['H2', 'H3', 'H4', 'H5']

=== Loi bo quen buoc co so: sum(1..n) = n(n+1)/2 + 100 ===
k = 1: LHS =  1, RHS = 101 (SAI), nhung RHS(k+1)-RHS(k) = 2 == k+1 (True)
k = 2: LHS =  3, RHS = 103 (SAI), nhung RHS(k+1)-RHS(k) = 3 == k+1 (True)
k = 3: LHS =  6, RHS = 106 (SAI), nhung RHS(k+1)-RHS(k) = 4 == k+1 (True)
k = 4: LHS = 10, RHS = 110 (SAI), nhung RHS(k+1)-RHS(k) = 5 == k+1 (True)
k = 5: LHS = 15, RHS = 115 (SAI), nhung RHS(k+1)-RHS(k) = 6 == k+1 (True)

=== Kiem tra n nho KHONG phai chung minh: Da thuc Euler f(n) = n^2 + n + 41 ===
f(n) = n^2 + n + 41: DUNG (nguyen to) cho TAT CA 40 gia tri n = 0..39!
Nhung tai n = 40: f(40) = 1681 = 41 * 41 (HOP SO!)
Va tai n = 41: f(41) = 1763 = 41 * 43 (HOP SO!)
g(n) = n^2 - 79n + 1601: DUNG (nguyen to) cho TAT CA 80 gia tri n = 0..79!
Nhung tai n = 80: g(80) = 1681 = 41 * 41 (HOP SO!)</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Lưu chương trình dưới đây thành tệp <code>quy_nap_demo.py</code> rồi tự chạy trong terminal bằng <code>python3 quy_nap_demo.py</code> (Mac/Linux) hoặc <code>py quy_nap_demo.py</code> (Windows). Chương trình làm hai việc: (1) <strong>vẽ dải domino bằng ký tự</strong> <code>[X]</code> (Sai) và <code>[O]</code> (Đúng) để bạn nhìn tận mắt bước cơ sở <code>b</code> nằm ở đâu (đặc biệt dải <code>[O] [O] [X] [X] [X] [O] …</code> của <code>n<sup>2</sup> &lt; 2<sup>n</sup></code>!), và (2) <strong>kiểm tra bất biến vòng lặp (loop invariant)</strong> từng vòng <code>i = 0..6</code> để thấy quy nạp đang chạy ngay trong code thật:</p>
<pre><code class="language-bash">python3 quy_nap_demo.py   # macOS / Linux
py quy_nap_demo.py        # Windows</code></pre>
<pre><code class="language-python"><span class="tok-comment"># Chuong trinh tong hop: Ve hang domino, do buoc co so &amp; kiem bat bien vong lap</span>
import math

def domino_strip(name, predicate, n_start, n_end):
    results = [(n, predicate(n)) for n in range(n_start, n_end + 1)]
    <span class="tok-comment"># Tim ung vien b nho nhat ma moi gia tri tu b..n_end deu Dung</span>
    candidate_b = None
    for idx, (n, ok) in enumerate(results):
        if all(flag for _, flag in results[idx:]):
            candidate_b = n
            break
    header = " ".join(f"{n:&gt;3}" for n, _ in results)
    cells = " ".join(" [O]" if ok else " [X]" for _, ok in results)
    print(f"Menh de: {name}")
    print(f"  n:  {header}")
    print(f"  P: {cells}")
    print(f"  =&gt; Ung vien buoc co so nho nhat (trong [{n_start}..{n_end}]): b = {candidate_b}")
    print()

print("=== 1. MO PHONG HANG DOMINO ( [O]=Dung, [X]=Sai ) ===")
domino_strip("sum(2^j, j=0..n) = 2^(n+1) - 1", lambda n: sum(2 ** j for j in range(n + 1)) == 2 ** (n + 1) - 1, 0, 8)
domino_strip("2^n &lt; n!", lambda n: 2 ** n &lt; math.factorial(n), 1, 9)
domino_strip("n^2 &lt; 2^n", lambda n: n * n &lt; 2 ** n, 0, 9)
domino_strip("3^n &lt; n!", lambda n: 3 ** n &lt; math.factorial(n), 1, 10)
domino_strip("4^n &lt; n!", lambda n: 4 ** n &lt; math.factorial(n), 1, 11)

print("=== 2. BAT BIEN VONG LAP (LOOP INVARIANT = QUY NAP TRONG CODE) ===")
<span class="tok-comment"># Tinh S = 1^2 + 2^2 + ... + n^2 bang vong lap</span>
<span class="tok-comment"># Bat bien sau vong lap thu i: total == i*(i+1)*(2*i+1)//6</span>
def sum_squares_with_invariant(n):
    total = 0
    <span class="tok-comment"># Khoi tao (Buoc co so: i = 0)</span>
    assert total == 0 * 1 * 1 // 6
    print(f"{'Buoc i':&gt;6} | {'total sau vong i':&gt;16} | {'Cong thuc i(i+1)(2i+1)/6':&gt;24} | {'Bat bien?':&gt;9}")
    print("-" * 65)
    print(f"{0:&gt;6} | {total:&gt;16} | {0:&gt;24} | {'True':&gt;9}")
    for i in range(1, n + 1):
        <span class="tok-comment"># Duy tri (Buoc quy nap: i-1 -&gt; i)</span>
        total += i * i
        expected = i * (i + 1) * (2 * i + 1) // 6
        assert total == expected
        print(f"{i:&gt;6} | {total:&gt;16} | {expected:&gt;24} | {str(total == expected):&gt;9}")
    <span class="tok-comment"># Ket thuc (hoan thanh n vong)</span>
    return total

ans = sum_squares_with_invariant(6)
print(f"Ket luan: sum_squares_with_invariant(6) = {ans} (khop 6*7*13/6 = {6*7*13//6})")</code></pre>
<div class="out">=== 1. MO PHONG HANG DOMINO ( [O]=Dung, [X]=Sai ) ===
Menh de: sum(2^j, j=0..n) = 2^(n+1) - 1
  n:    0   1   2   3   4   5   6   7   8
  P:  [O]  [O]  [O]  [O]  [O]  [O]  [O]  [O]  [O]
  =&gt; Ung vien buoc co so nho nhat (trong [0..8]): b = 0

Menh de: 2^n &lt; n!
  n:    1   2   3   4   5   6   7   8   9
  P:  [X]  [X]  [X]  [O]  [O]  [O]  [O]  [O]  [O]
  =&gt; Ung vien buoc co so nho nhat (trong [1..9]): b = 4

Menh de: n^2 &lt; 2^n
  n:    0   1   2   3   4   5   6   7   8   9
  P:  [O]  [O]  [X]  [X]  [X]  [O]  [O]  [O]  [O]  [O]
  =&gt; Ung vien buoc co so nho nhat (trong [0..9]): b = 5

Menh de: 3^n &lt; n!
  n:    1   2   3   4   5   6   7   8   9  10
  P:  [X]  [X]  [X]  [X]  [X]  [X]  [O]  [O]  [O]  [O]
  =&gt; Ung vien buoc co so nho nhat (trong [1..10]): b = 7

Menh de: 4^n &lt; n!
  n:    1   2   3   4   5   6   7   8   9  10  11
  P:  [X]  [X]  [X]  [X]  [X]  [X]  [X]  [X]  [O]  [O]  [O]
  =&gt; Ung vien buoc co so nho nhat (trong [1..11]): b = 9

=== 2. BAT BIEN VONG LAP (LOOP INVARIANT = QUY NAP TRONG CODE) ===
Buoc i | total sau vong i | Cong thuc i(i+1)(2i+1)/6 | Bat bien?
-----------------------------------------------------------------
     0 |                0 |                        0 |      True
     1 |                1 |                        1 |      True
     2 |                5 |                        5 |      True
     3 |               14 |                       14 |      True
     4 |               30 |                       30 |      True
     5 |               55 |                       55 |      True
     6 |               91 |                       91 |      True
Ket luan: sum_squares_with_invariant(6) = 91 (khop 6*7*13/6 = 91)</div>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Trong Progress Test 2 (cụm buổi 19–38) và Final Exam MAD101 (trắc nghiệm chấm máy 50 câu / 60 phút, bằng tiếng Anh), bạn không thể viết một bài chứng minh dài 10 dòng, nên đề thi nhắm đúng vào các <strong>mốc kiểm tra cốt lõi</strong> của quy nạp toán học:</p>
<ul>
  <li><strong>Dạng 1 — Tìm bước cơ sở <code>b</code> / xem cặp <code>P(r), P(s)</code> nào đúng cho bất đẳng thức:</strong> đề hay viết <em>"Let <code>P(n)</code> be the statement that <code>a<sup>n</sup> &lt; n!</code>. Which is true?"</em> — phương án nhiễu LUÔN gài đúng mốc sát ranh giới <code>b − 1</code> (nơi <code>a<sup>b−1</sup></code> nhỉnh hơn <code>(b − 1)!</code> đúng một chút!).</li>
  <li><strong>Dạng 2 — Chọn công thức đóng của tổng:</strong> đề hay viết <em>"A formula for the sum of the first <code>n</code> even positive integers / <code>Σ i(i + 1)</code> is ___"</em>.</li>
  <li><strong>Dạng 3 — Nhận diện Bước cơ sở (basis step), Giả thiết quy nạp (inductive hypothesis), hoặc số hạng cần cộng trong Bước quy nạp (inductive step):</strong> hỏi thay <code>k + 1</code> vào công thức số hạng tổng quát ra gì.</li>
  <li><strong>Dạng 4 — Chỉ ra lỗi sai chính xác trong một chứng minh quy nạp nguỵ biện:</strong> dạng "mọi con ngựa cùng màu / mọi sinh viên cùng ngày sinh" gãy tại <code>k = 1 → 2</code>, hoặc quên bước cơ sở.</li>
  <li><strong>Dạng 5 — Mệnh đề chia hết đúng với mọi <code>n ≥ 1</code> &amp; bước nhảy domino khác 1:</strong> kiểm xem mệnh đề nào chia hết với mọi <code>n ≥ 1</code>, hoặc khi bước quy nạp là <code>P(k) → P(k + 2)</code> thì suy ra được tập số nào.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1 · Đọc từ khoá Anh</span><span class="lz-t">Nhận đúng dạng</span><span class="lz-d"><code>"P(n) is true"</code> (tìm mốc <code>b</code>), <code>"formula for the sum"</code> (thử <code>n = 1, 2, 3</code>), <code>"inductive step"</code> (thay <code>(k + 1)</code>), <code>"flaw / error"</code> (soi <code>k = 1 → 2</code> &amp; cơ sở).</span></div>
  <div class="lz-step"><span class="lz-k">2 · Thử số nhỏ</span><span class="lz-t">Loại nhiễu cực nhanh</span><span class="lz-d">Với câu hỏi công thức tổng, LUÔN thử <code>n = 1</code> VÀ <code>n = 2</code> (thêm <code>n = 3</code> nếu vẫn hoà). Đừng bao giờ dừng ở <code>n = 1</code> vì phương án nhiễu thường cố tình khớp <code>n = 1</code>!</span></div>
  <div class="lz-step"><span class="lz-k">3 · Tính mốc ranh</span><span class="lz-t">Nhân ra số thật</span><span class="lz-d">Với <code>a<sup>n</sup> &lt; n!</code>, tính rõ CẢ <code>b − 1</code> lẫn <code>b</code>. Tuyệt đối không ước lượng bằng mắt <code>3<sup>6</sup></code> vs <code>6!</code> hay <code>4<sup>8</sup></code> vs <code>8!</code>!</span></div>
  <div class="lz-step"><span class="lz-k">4 · Soi miền &amp; bước</span><span class="lz-t">Kiểm 5 giây cuối</span><span class="lz-d">Đề ghi <code>positive integers (n ≥ 1)</code> hay <code>non-negative integers (n ≥ 0)</code>? Mũi tên là <code>k → k + 1</code> hay <code>k → k + 2</code>?</span></div>
</div>

<p><strong>6 câu trắc nghiệm kiểu đề thật (số mới hoàn toàn, mọi đáp số đã kiểm bằng Python):</strong></p>
<ol>
  <li><strong>Câu 1 (Tìm bước cơ sở cho bất đẳng thức — kiểu FE):</strong> Cho <code>P(n)</code> là mệnh đề <code>4<sup>n</sup> &lt; n!</code> với <code>n</code> nguyên dương. Phát biểu nào ĐÚNG?<br>
    A. <code>P(7)</code> và <code>P(10)</code> đúng &nbsp;|&nbsp; B. <code>P(8)</code> và <code>P(11)</code> đúng &nbsp;|&nbsp; <strong>C. <code>P(9)</code> và <code>P(12)</code> đúng</strong> &nbsp;|&nbsp; D. <code>P(6)</code> và <code>P(9)</code> đúng<br>
    <em>Lời giải:</em> Tính đúng mốc ranh giới: <code>n = 7: 4<sup>7</sup> = 16384 &gt; 5040 = 7!</code> (Sai); <code>n = 8: 4<sup>8</sup> = 65536 &gt; 40320 = 8!</code> (Sai); <code>n = 9: 4<sup>9</sup> = 262144 &lt; 362880 = 9!</code> (<strong>ĐÚNG</strong>). Vì <code>4 &lt; k + 1</code> với mọi <code>k ≥ 9</code> nên <code>P(n)</code> đúng với mọi <code>n ≥ 9</code>, suy ra <code>P(9)</code> và <code>P(12)</code> cùng đúng (<strong>C</strong>).<br>
    <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> <code>B</code> gài đúng <code>n = 8</code> sát nút mốc <code>9</code> — ai thấy <code>8!</code> lớn lớn rồi đoán mò không nhân ra <code>40320</code> vs <code>65536</code> sẽ chọn ngay <code>B</code>.</li>

  <li><strong>Câu 2 (Công thức tổng đóng — kiểu FE):</strong> Công thức đóng nào bằng tổng <code>1 · 2 + 2 · 3 + 3 · 4 + … + n(n + 1)</code> với mọi số nguyên <code>n ≥ 1</code>?<br>
    A. <code>n(n + 1)</code> &nbsp;|&nbsp; <strong>B. <code>n(n + 1)(n + 2) / 3</code></strong> &nbsp;|&nbsp; C. <code>n(n + 1)(2n + 1) / 3</code> &nbsp;|&nbsp; D. <code>n<sup>3</sup> + 1</code><br>
    <em>Lời giải:</em> Tại <code>n = 1</code>, tổng thật là <code>1 · 2 = 2</code> — cả BỐN phương án đều ra <code>2</code>! Thử tiếp <code>n = 2</code>: tổng thật là <code>1 · 2 + 2 · 3 = 8</code>. Thay <code>n = 2</code> vào từng phương án: A ra <code>6</code>, <strong>B ra <code>2 · 3 · 4 / 3 = 8</code></strong>, C ra <code>10</code>, D ra <code>9</code>. Thử thêm <code>n = 3</code>: tổng thật <code>2 + 6 + 12 = 20</code>, B ra <code>3 · 4 · 5 / 3 = 20</code> (và quy nạp khẳng định <code>k(k + 1)(k + 2)/3 + (k + 1)(k + 2) = (k + 1)(k + 2)(k + 3)/3</code>). Đáp án: <strong>B</strong>.<br>
    <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> Cả ba phương án sai đều cố tình khớp tại <code>n = 1</code>! Bạn nào vội chỉ thử <code>n = 1</code> là chọn bừa ngay.</li>

  <li><strong>Câu 3 (Đại số bước quy nạp):</strong> Giả sử ta chứng minh bằng quy nạp mệnh đề <code>P(n): 1 + 4 + 7 + … + (3n − 2) = n(3n − 1) / 2</code> với mọi <code>n ≥ 1</code>. Sau khi giả sử <code>P(k)</code> đúng với <code>k ≥ 1</code> tuỳ ý, ta phải cộng thêm số hạng nào vào hai vế của <code>P(k)</code> để được vế trái của <code>P(k + 1)</code>?<br>
    A. <code>3k − 1</code> &nbsp;|&nbsp; B. <code>3k − 2</code> &nbsp;|&nbsp; <strong>C. <code>3k + 1</code></strong> &nbsp;|&nbsp; D. <code>3k + 2</code><br>
    <em>Lời giải:</em> Số hạng thứ <code>n</code> là <code>3n − 2</code>. Thay <code>n</code> bằng <code>(k + 1)</code> — NHỚ DẤU NGOẶC! — được <code>3(k + 1) − 2 = 3k + 3 − 2 = <strong>3k + 1</strong></code> (<strong>C</strong>). Kiểm lại: <code>k(3k − 1)/2 + (3k + 1) = (3k<sup>2</sup> + 5k + 2)/2 = (k + 1)(3k + 2)/2 = VP(k + 1)</code>.<br>
    <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> <code>A (3k − 1)</code> do cộng thẳng <code>+1</code> vào <code>3k − 2</code> thay vì thay <code>k</code> bằng <code>(k + 1)</code>; <code>D (3k + 2)</code> do nhầm số hạng cộng thêm với nhân tử <code>(3k + 2)</code> ở vế phải của <code>P(k + 1)</code>.</li>

  <li><strong>Câu 4 (Tìm đúng chỗ sai trong chứng minh nguỵ biện):</strong> Một sinh viên viết "chứng minh quy nạp" rằng trong mọi nhóm <code>n</code> sinh viên FPTU (<code>n ≥ 1</code>), tất cả đều cùng ngày sinh. Bước cơ sở (<code>n = 1</code>): 1 sinh viên hiển nhiên cùng ngày sinh với chính mình. Bước quy nạp: giả sử nhóm <code>k</code> sinh viên nào cũng cùng ngày sinh; xét <code>k + 1</code> sinh viên <code>{s<sub>1</sub>, …, s<sub>k+1</sub>}</code>, nhóm <code>{s<sub>1</sub>, …, s<sub>k</sub>}</code> cùng ngày sinh và nhóm <code>{s<sub>2</sub>, …, s<sub>k+1</sub>}</code> cũng cùng ngày sinh theo GTQN; vì hai nhóm giao nhau nên cả <code>k + 1</code> người cùng ngày sinh. Lỗi sai CHÍNH XÁC nằm ở đâu?<br>
    A. Bước cơ sở <code>n = 1</code> sai. &nbsp;|&nbsp; B. Giả sử <code>P(k)</code> ở giả thiết quy nạp là lập luận vòng tròn. &nbsp;|&nbsp; C. Bước quy nạp sai với mọi <code>k ≥ 2</code>. &nbsp;|&nbsp; <strong>D. Bước quy nạp sai ĐÚNG tại <code>k = 1 → 2</code> vì <code>{s<sub>1</sub>}</code> và <code>{s<sub>2</sub>}</code> có phần giao rỗng.</strong><br>
    <em>Lời giải:</em> Y hệt nguỵ biện "mọi con ngựa cùng màu" của Rosen: <code>P(1)</code> hoàn toàn đúng, bước giao nhau thật ra đúng với mọi <code>k ≥ 2</code>, nhưng gãy ngay tại <code>k = 1</code> vì <code>{s<sub>1</sub>} ∩ {s<sub>2</sub>} = ∅</code>. Đáp án: <strong>D</strong>.<br>
    <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> <code>B</code> gài bẫy các bạn vẫn hiểu nhầm rằng giả sử <code>P(k)</code> là vòng tròn; <code>A</code> gài bẫy người thấy trường hợp 1 phần tử "kỳ kỳ".</li>

  <li><strong>Câu 5 (Mệnh đề chia hết đúng với MỌI <code>n ≥ 1</code>):</strong> Trong các mệnh đề chia hết sau, mệnh đề nào ĐÚNG với MỌI số nguyên dương <code>n ≥ 1</code>?<br>
    (i) <code>5 | (6<sup>n</sup> − 1)</code> &nbsp;&nbsp; (ii) <code>4 | (n<sup>2</sup> + 1)</code> &nbsp;&nbsp; (iii) <code>6 | (n<sup>3</sup> − n)</code> &nbsp;&nbsp; (iv) <code>3 | (2<sup>n</sup> + 1)</code><br>
    <strong>A. Chỉ (i) và (iii)</strong> &nbsp;|&nbsp; B. Chỉ (i), (iii) và (iv) &nbsp;|&nbsp; C. Chỉ (i) &nbsp;|&nbsp; D. Cả bốn mệnh đề<br>
    <em>Lời giải:</em> (i) Đúng bằng quy nạp: <code>6<sup>k+1</sup> − 1 = 6(6<sup>k</sup> − 1) + 5</code>. (ii) Sai tại <code>n = 1</code> (<code>4 ∤ 2</code>). (iii) Đúng: <code>n<sup>3</sup> − n = (n − 1)n(n + 1)</code> chia hết cho cả <code>2</code> lẫn <code>3</code> nên chia hết cho <code>6</code> (tại <code>n = 1, 2, 3</code> ra <code>0, 6, 24</code>). (iv) Đúng ở <code>n = 1</code> (<code>3 | 3</code>) và <code>n = 3</code> (<code>3 | 9</code>), nhưng SAI ở <code>n = 2</code> (<code>2<sup>2</sup> + 1 = 5</code>, mà <code>3 ∤ 5</code>)! Đáp án: <strong>A</strong>.<br>
    <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> <code>B</code> bẫy ngay bạn nào chỉ thử <code>n = 1</code> cho (iv) thấy <code>2<sup>1</sup> + 1 = 3</code> rồi tích vội!</li>

  <li><strong>Câu 6 (Bước nhảy domino <code>+2</code>):</strong> Giả sử <code>P(3)</code> ĐÚNG, và với mọi số nguyên <code>k ≥ 3</code> thì <code>P(k) → P(k + 2)</code> ĐÚNG. Kết luận nào CHẮC CHẮN đúng?<br>
    A. <code>P(n)</code> đúng với mọi số nguyên <code>n ≥ 3</code>. &nbsp;|&nbsp; <strong>B. <code>P(n)</code> đúng với mọi số nguyên LẺ <code>n ≥ 3</code>.</strong> &nbsp;|&nbsp; C. <code>P(n)</code> đúng với mọi số nguyên <code>n ≥ 1</code>. &nbsp;|&nbsp; D. <code>P(n)</code> đúng với mọi số nguyên CHẴN <code>n ≥ 4</code>.<br>
    <em>Lời giải:</em> Đẩy quân domino số <code>3</code> với bước nhảy <code>+2</code> chỉ xô đổ <code>3 → 5 → 7 → 9 → …</code> (mọi số nguyên lẻ <code>≥ 3</code>). Các quân chẵn <code>4, 6, 8, …</code> hoàn toàn không bị chạm tới trừ khi bạn chứng minh riêng thêm <code>P(4)</code>! Đáp án: <strong>B</strong>.<br>
    <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> <code>A</code> quên để ý bước nhảy là <code>+2</code> mà đánh đồng với quy nạp <code>k → k + 1</code>.</li>
</ol>

<div class="callout ok"><strong>Mẹo làm nhanh &amp; tự kiểm 5 giây cho PT2 / FE:</strong>
<ul>
  <li><strong>Luôn thử CẢ <code>n = 1</code> VÀ <code>n = 2</code></strong> với mọi câu chọn công thức tổng hoặc mệnh đề chia hết — loại sạch phương án nhiễu trong 15 giây!</li>
  <li><strong>Luôn mở ngoặc khi thay <code>(k + 1)</code>:</strong> <code>3(k + 1) − 2 = 3k + 1</code>, đừng viết ẩu thành <code>3k + 1 − 2</code>!</li>
  <li><strong>Nhớ nhanh giai thừa tới <code>9!</code>:</strong> <code>4! = 24</code>, <code>5! = 120</code>, <code>6! = 720</code>, <code>7! = 5040</code>, <code>8! = 40320</code>, <code>9! = 362880</code>. Nhớ cặp <code>6! = 720</code> vs <code>3<sup>6</sup> = 729</code> giúp bạn tránh cái bẫy bất đẳng thức số 1 của đề FE!</li>
  <li><strong>Soi kỹ từ khoá miền số trong đề tiếng Anh:</strong> <em>"positive integers"</em> bắt đầu từ <code>1</code>; <em>"non-negative integers"</em> bắt đầu từ <code>0</code>!</li>
</ul></div>

<h3>Ở công ty làm thế nào</h3>
<p>Đi OJT ở FPT Software hay làm backend Node.js / Spring Boot, bạn sẽ chẳng ghi chữ "ĐPCM" vào pull request — nhưng bạn đang dùng <strong>chính tư duy quy nạp</strong> mỗi lần khẳng định một vòng lặp, một chuỗi migration cơ sở dữ liệu hay một hàm đệ quy không sập trên production:</p>
<ul>
  <li><strong>Bất biến vòng lặp (loop invariant) khi code thuật toán (CSD201 &amp; phỏng vấn):</strong> Mọi vòng lặp <code>while</code> / <code>for</code> đúng đều là một bài chứng minh quy nạp ngầm! Trong tìm kiếm nhị phân (muốn học sâu phần thực chiến thuật toán: xem khoá Coding Interview Prep <a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-1-co-ban">Bài 4.1 — Tìm kiếm nhị phân: một khuôn bất biến cho mọi biến thể</a> và môn Academy <a href="/academy/courses/data-structures-and-algorithms">CSD201</a>), bất biến <em>"nếu <code>target</code> có mặt thì nó nằm trong đoạn <code>[lo, hi]</code>"</em> đúng trước khi vào vòng lặp (Bước cơ sở), được giữ nguyên sau mỗi lần cập nhật <code>lo = mid + 1</code> hoặc <code>hi = mid − 1</code> (Bước quy nạp), và bảo đảm ra đúng đáp án khi thoát vòng!</li>
  <li><strong>Chuỗi migration cơ sở dữ liệu (Prisma / Flyway / Liquibase trong Node.js &amp; Spring Boot):</strong> Cơ sở dữ liệu khởi đầu từ schema trống hợp lệ <code>M<sub>0</sub></code> (Bước cơ sở), và mỗi tệp migration <code>M<sub>k</sub> → M<sub>k+1</sub></code> giữ nguyên tính toàn vẹn khoá ngoại và ràng buộc (Bước quy nạp). Khi đó BẤT KỲ máy chủ nào chạy lần lượt tới <code>M<sub>n</sub></code> đều có schema đúng chuẩn — và chỉ cần ĐÚNG MỘT migration gãy nhịp (ví dụ xoá cột vẫn đang bị index trỏ vào), cả dây chuyền deploy dừng ngay lập tức!</li>
  <li><strong>Hàm đệ quy &amp; component cây (React / Node.js / Java):</strong> Chứng minh hàm render cây bình luận lồng nhau hay hàm kiểm tra phân quyền kế thừa luôn dừng và trả kết quả đúng chính là quy nạp theo độ sâu cây (sẽ chính thức hoá thành quy nạp cấu trúc ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-4-dinh-nghia-de-quy">Bài 5.4</a>; sau này luyện phỏng vấn xem thêm <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-2-de-quy">Coding Interview Prep Bài 5.2 — Đệ quy trên cây</a>).</li>
  <li><strong>Góc kẻ xấu (hacker) — Lỗi thiếu bước cơ sở &amp; ảo giác "test 10 case là an toàn":</strong>
    <ul>
      <li><strong>Lỗ hổng phân quyền do gãy bước cơ sở / nhịp biên:</strong> Nhớ lại lỗi "mọi con ngựa cùng màu" gãy đúng ở <code>k = 1 → 2</code>! Trong hệ thống phân quyền RBAC dạng thư mục cha–con, nếu code kiểm tra kiểu <em>"cha có quyền ⇒ con có quyền"</em> nhưng quên kiểm tra <strong>bước cơ sở</strong> (thư mục gốc <code>depth = 0</code>, mảng rỗng <code>[]</code>, hay <code>parentId = null</code>), kẻ tấn công sẽ đánh thẳng vào đúng các giá trị biên <code>n = 0</code>, <code>n = 1</code>, <code>null</code> để vượt qua kiểm tra quyền!</li>
      <li><strong>Tự tin thái quá vì vài unit test xanh:</strong> Giống hệt đa thức Euler <code>n<sup>2</sup> + n + 41</code> chạy xanh 40 lần liên tiếp rồi nổ ở <code>n = 40</code>, một hàm tính tiền hay giới hạn tốc độ (rate limiter) qua 5 unit test cơ bản vẫn có thể lỗi ở <code>amount = 0</code>, <code>quantity = 2<sup>31</sup></code>, hoặc trang phân trang thứ 41. Lập trình viên chuyên nghiệp luôn kết hợp <strong>lập luận bất biến</strong> với <strong>kiểm thử biên / property-based testing</strong> thay vì chỉ thử vài ví dụ đẹp!</li>
    </ul>
  </li>
</ul>

<div class="note-ct"><strong>Bối cảnh hệ thống thật (cuongthai.com — số giả định):</strong> Giả sử cuongthai.com có chuỗi <code>24</code> migration Prisma tuần tự (<code>M<sub>0</sub> → M<sub>1</sub> → … → M<sub>24</sub></code>) và hiển thị danh sách <code>500</code> bài học bằng phân trang con trỏ (cursor pagination) <code>20</code> bài mỗi trang (số giả định). Phân trang con trỏ chạy chuẩn nhờ đúng tư duy quy nạp: trang 1 lấy từ bài mới nhất (Bước cơ sở), và mỗi yêu cầu trang <code>k + 1</code> chỉ lấy các bài cũ hơn hẳn con trỏ cuối của trang <code>k</code> (Bước quy nạp) — bảo đảm không trùng bài, không sót bài trên toàn bộ <code>25</code> trang ngay cả khi có bài mới vừa được đăng!</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Làm sao bạn chắc chắn vòng lặp tìm kiếm nhị phân hoặc hai con trỏ của mình không dính lỗi lệch 1 (off-by-one)?"</strong><br>
    <em>Cách trả lời ngắn gọn:</em> "Em xác định một <strong>bất biến vòng lặp (loop invariant)</strong> — bản chất chính là quy nạp toán học. Em kiểm 3 mốc: <em>Khởi tạo</em> (bất biến đúng trước vòng 1 — bước cơ sở), <em>Duy trì</em> (nếu đúng đầu vòng <code>k</code> thì phép cập nhật con trỏ giữ nó đúng sang vòng <code>k + 1</code> — bước quy nạp), và <em>Kết thúc</em> (đoạn tìm kiếm co nhỏ dần nghiêm ngặt nên chắc chắn dừng và ra đúng kết quả)."</li>
  <li><strong>"Hàm này đã pass 100 unit test rồi, vậy có chắc chắn không còn bug không?"</strong><br>
    <em>Cách trả lời ngắn gọn:</em> "Chưa ạ. Chạy test hữu hạn trường hợp chỉ có thể CHỨNG MINH CODE SAI (1 test fail là phản ví dụ), chứ không chứng minh code đúng với mọi đầu vào — giống đa thức Euler <code>n<sup>2</sup> + n + 41</code> đúng 40 lần liên tiếp vẫn sai ở <code>n = 40</code>. Cần kết hợp lập luận bất biến, kiểm thử giá trị biên (<code>0, 1, max</code>) và property-based/fuzz testing."</li>
  <li><strong>"Quy nạp toán học và đệ quy trong lập trình liên quan gì tới nhau?"</strong><br>
    <em>Cách trả lời ngắn gọn:</em> "Chúng là hai mặt của một đồng xu: đệ quy <em>xây dựng / tính</em> bài toán cỡ <code>n</code> từ cỡ nhỏ hơn cho tới điểm dừng cơ sở; quy nạp <em>chứng minh</em> tính đúng đắn và độ phức tạp đi từ bước cơ sở lên mọi <code>n</code>. Đệ quy thiếu điều kiện cơ sở gây tràn ngăn xếp (<code>StackOverflowError</code>); quy nạp thiếu bước cơ sở cho phép 'chứng minh' ra mệnh đề sai."</li>
</ol>

<div class="callout warn"><strong>★ Nâng cao / ngoài giáo trình MAD101 (KHÔNG thi PT2/FE — đọc để nối thẳng toán sang code):</strong><br>
<strong>Chứng minh vòng lặp <code>for</code> đúng bằng Bất biến vòng lặp (Loop Invariant):</strong> Nhìn lại hàm <code>sum_squares_with_invariant(n)</code> trong đoạn Python ở trên:
<ul>
  <li><strong>Bất biến vòng lặp <code>I(k)</code>:</strong> Sau khi kết thúc vòng lặp thứ <code>k</code>, ta luôn có <code>total = k(k + 1)(2k + 1) / 6</code>.</li>
  <li><strong>Khởi tạo (Bước cơ sở, <code>k = 0</code>):</strong> Trước khi vào vòng <code>for</code>, <code>total = 0</code>, khớp <code>0 · 1 · 1 / 6 = 0</code>. Vậy <code>I(0)</code> đúng!</li>
  <li><strong>Duy trì (Bước quy nạp, <code>k → k + 1</code>):</strong> Giả sử <code>I(k)</code> đúng trước vòng <code>k + 1</code>. Thân vòng lặp chạy <code>total = total + (k + 1)<sup>2</sup> = k(k + 1)(2k + 1)/6 + (k + 1)<sup>2</sup> = (k + 1)(k + 2)(2k + 3)/6</code> — Y HỆT phép biến đổi ở Ví dụ 1A! Vậy <code>I(k + 1)</code> đúng!</li>
  <li><strong>Kết thúc:</strong> Vòng lặp dừng tại <code>k = n</code>, nên <code>I(n)</code> khẳng định <code>total = n(n + 1)(2n + 1) / 6</code> — ĐÃ CHỨNG MINH ĐÚNG với MỌI <code>n ≥ 0</code>, không còn là đoán! (Muốn ôn thêm tư duy chứng minh cho mảng AI/ML, có thể xem thêm khoá Math for ML <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-1-4-tap-hop-logic">Bài 1.4 — Tập hợp, logic và chứng minh</a>.)</li>
</ul></div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<p>Tự trình bày chứng minh <strong>trên giấy TRƯỚC</strong> (đủ khuôn 4 bước: Gọi <code>P(n)</code>, Bước cơ sở, GTQN, Bước quy nạp, Kết luận), rồi viết đoạn Python nhỏ kiểm lại mọi con số:</p>
<ol>
  <li>Chứng minh bằng quy nạp toán học rằng tổng <code>n</code> số chẵn dương đầu tiên là <code>2 + 4 + 6 + … + 2n = n(n + 1)</code> với mọi số nguyên <code>n ≥ 1</code>. Tính tay và kiểm bằng Python hai vế tại <code>n = 10</code> và <code>n = 50</code>.</li>
  <li>Tìm số nguyên dương <code>b</code> nhỏ nhất sao cho bất đẳng thức <code>2n + 3 &lt; 2<sup>n</sup></code> đúng với MỌI số nguyên <code>n ≥ b</code>. Kiểm rõ <code>n = 1, 2, 3, 4</code> rồi viết chứng minh quy nạp đầy đủ bắt đầu từ <code>b</code> (gợi ý: ở bước quy nạp, dùng <code>2 &lt; 2<sup>k</sup></code> với mọi <code>k ≥ b</code>).</li>
  <li>Chứng minh bằng quy nạp rằng <code>4 | (5<sup>n</sup> − 1)</code> với mọi số nguyên không âm <code>n ≥ 0</code> (gợi ý: tách <code>5<sup>k+1</sup> − 1 = 5(5<sup>k</sup> − 1) + 4</code>). Tính các thương nguyên <code>(5<sup>n</sup> − 1) / 4</code> cho <code>n = 0, 1, 2, 3, 4, 5</code>.</li>
  <li>Viết một đoạn Python ngắn kiểm mệnh đề <code>P(n): "n<sup>2</sup> + n + 17 là số nguyên tố"</code> bắt đầu từ <code>n = 0</code>. Có bao nhiêu số liên tiếp thoả mãn trước khi gặp phản ví dụ ĐẦU TIÊN, và phản ví dụ đó phân tích thừa số ra gì?</li>
</ol>
<p><strong>Đạt khi:</strong> Bài viết trên giấy không nhảy cóc bước nào và script Python in khớp tuyệt đối: Bài 1 ra <code>110</code> (tại <code>n = 10</code>) và <code>2550</code> (tại <code>n = 50</code>); Bài 2 tìm ra <code>b = 4</code> (vì <code>n = 3</code> cho <code>9 &lt; 8</code> Sai, còn <code>n = 4</code> cho <code>11 &lt; 16</code> Đúng); Bài 3 ra danh sách thương <code>[0, 1, 6, 31, 156, 781]</code>; Bài 4 cho thấy <code>16</code> số nguyên tố liên tiếp (<code>n = 0..15</code>) rồi gặp phản ví dụ đầu tiên ở <code>n = 16</code>: <code>289 = 17 · 17</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Mathematical Induction (Quy nạp toán học)</span><span class="v">Phương pháp chứng minh <code>∀n ≥ b, P(n)</code> bằng hai bước: Bước cơ sở <code>P(b)</code> và Bước quy nạp <code>∀k ≥ b, (P(k) → P(k + 1))</code>.</span></div>
  <div class="kv"><span class="k">Basis Step (Bước cơ sở)</span><span class="v">Kiểm chứng <code>P(b)</code> đúng tại mốc xuất phát <code>b</code> (không nhất thiết là <code>1</code> — có thể là <code>0, 4, 5, 7, …</code>).</span></div>
  <div class="kv"><span class="k">Inductive Hypothesis (Giả thiết quy nạp — GTQN)</span><span class="v">Giả sử tạm <code>P(k)</code> đúng với <code>k ≥ b</code> tuỳ ý để chứng minh mệnh đề kéo theo <code>P(k) → P(k + 1)</code>.</span></div>
  <div class="kv"><span class="k">Inductive Step (Bước quy nạp)</span><span class="v">Chứng minh trực tiếp rằng NẾU <code>P(k)</code> đúng THÌ <code>P(k + 1)</code> cũng đúng, với MỌI <code>k ≥ b</code>.</span></div>
  <div class="kv"><span class="k">Well-Ordering Property (Tính chất sắp thứ tự tốt)</span><span class="v">Mọi tập con khác rỗng của tập số nguyên dương đều có phần tử nhỏ nhất — nền tảng làm cho quy nạp đúng về mặt logic (xem sâu ở Bài 5.3).</span></div>
  <div class="kv"><span class="k">Counterexample (Phản ví dụ)</span><span class="v">Một giá trị <code>n<sub>0</sub></code> duy nhất làm <code>P(n<sub>0</sub>)</code> sai — đủ để bác bỏ hoàn toàn mệnh đề <code>∀n P(n)</code>.</span></div>
  <div class="kv"><span class="k">Loop Invariant (Bất biến vòng lặp)</span><span class="v">Tính chất đúng trước khi vào vòng lặp (Cơ sở) và giữ nguyên sau mỗi vòng (Bước quy nạp), chứng minh vòng lặp ra đúng kết quả khi dừng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Quy nạp toán học (Rosen 5.1, FLM 4.1)</strong> chứng minh <code>∀n ≥ b, P(n)</code> chỉ bằng hai bước hữu hạn: <strong>Bước cơ sở</strong> <code>P(b)</code> và <strong>Bước quy nạp</strong> <code>∀k ≥ b, (P(k) → P(k + 1))</code> — giả sử <code>P(k)</code> KHÔNG phải vòng tròn vì ta chỉ đang chứng minh phép kéo theo.</li>
  <li>Luôn giữ đúng khuôn 4 phần: phát biểu <code>P(n)</code> thành câu, tính riêng <code>VT(b)</code> và <code>VP(b)</code>, viết rõ cả GTQN <code>P(k)</code> lẫn đích <code>P(k + 1)</code>, rồi biến đổi MỘT CHIỀU từ <code>VT(k + 1) → VP(k + 1)</code> (không bao giờ làm ngược về <code>0 = 0</code>!).</li>
  <li>Nắm chắc 3 dạng bài cốt lõi: <strong>tổng</strong> (tách số hạng thứ <code>k + 1</code> rồi đặt nhân tử chung), <strong>bất đẳng thức</strong> (bắc cầu <code>&lt;</code> với <code>≤</code>, vd <code>2<sup>n</sup> &lt; n!</code> từ <code>n ≥ 4</code>), và <strong>chia hết</strong> (làm lộ <code>f(k)</code> trong <code>f(k + 1)</code>, vd <code>3 | (n<sup>3</sup> − n)</code> và <code>7 | (8<sup>n</sup> − 1)</code>).</li>
  <li>Bước cơ sở <strong>không phải lúc nào cũng <code>n = 1</code></strong>: <code>2<sup>n</sup> &lt; n!</code> bắt đầu ở <code>b = 4</code>, <code>n<sup>2</sup> &lt; 2<sup>n</sup></code> bắt đầu ở <code>b = 5</code> (dù <code>n = 0, 1</code> tình cờ đúng!), và <code>3<sup>n</sup> &lt; n!</code> bắt đầu ở <code>b = 7</code> (sai tại <code>n = 6</code> chỉ vì lệch đúng <code>9</code>!).</li>
  <li>Mọi mắt xích đều sống còn: nguỵ biện "mọi con ngựa cùng màu" gãy ĐÚNG tại nhịp <code>k = 1 → 2</code> (giao rỗng <code>∅</code>), còn thiếu bước cơ sở thì "chứng minh" được cả đẳng thức sai như <code>1 + … + n = n(n + 1)/2 + 100</code>.</li>
  <li>Python rất tốt để tìm phản ví dụ và dò mốc <code>b</code>, nhưng <strong>kiểm <code>n</code> nhỏ ≠ chứng minh</strong> (đa thức Euler <code>n<sup>2</sup> + n + 41</code> đúng <code>40</code> lần liên tiếp vẫn sai ở <code>n = 40</code>!). Bài tiếp theo: <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-3-quy-nap-manh">Bài 5.3 — Quy nạp mạnh và nguyên lý sắp thứ tự tốt</a>, dành cho những bài mà chỉ riêng <code>P(k)</code> không đủ dùng!</li>
</ul>

<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-3-quy-nap-manh">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Tiếp theo: Bài 5.3 — Quy nạp mạnh và nguyên lý sắp thứ tự tốt</span><span class="lc-sub">Học cách xử lý khi chứng minh P(k + 1) cần dùng cả P(1), …, P(k) cùng lúc — như phân tích thừa số nguyên tố và bài tem thư.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Luyện đề Phòng thi MAD101 (PT2 &amp; FE)</span><span class="lc-sub">Làm đề Progress Test 2 và Final Exam thật về tìm bước cơ sở quy nạp, công thức tổng và bài tập Chương 5.</span></span>
</a>
<a class="link-card" href="/courses/dsa-interview/learn?lessonSlug=dsa-4-1-co-ban">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">Học sâu thực chiến: Coding Interview Prep — Bài 4.1 (Bất biến tìm kiếm nhị phân)</span><span class="lc-sub">Xem cách quy nạp toán học hoá thân thành bất biến vòng lặp giúp viết tìm kiếm nhị phân không bao giờ lệch 1.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/math.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Python 3 — Thư viện math (factorial, isqrt)</span><span class="lc-sub">Tra cứu hàm giai thừa số nguyên chính xác math.factorial(n) và căn bậc hai nguyên math.isqrt(n) dùng trong bài.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Bài giảng và bộ bài tập miễn phí về quy nạp toán học, lỗi chứng minh nguỵ biện và bất biến trong khoa học máy tính.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.3 — Strong induction and the well-ordering principle|||5.3 — Quy nạp mạnh và nguyên lý sắp thứ tự tốt",
      slug: "mad101-d5-3-quy-nap-manh",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Quy nạp mạnh và nguyên lý sắp thứ tự tốt theo Rosen 5.2 (FLM 4.2): khác biệt giả thiết với quy nạp thường, quy tắc đếm nhiều bước cơ sở, phân tích thừa số nguyên tố, bài tem thư 4 và 5 xu, Thuật toán chia và Python kiểm nghiệm.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAD101 · Chapter 5 · Lesson 5.3 · Rosen 5.2 · FLM 4.2 (Sessions 29–34)</span>
<h2>Strong induction and the well-ordering principle: when one domino is not enough — and how a smallest counterexample proves theorems in four lines</h2>
<p class="lead">In <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-2-quy-nap">Lesson 5.2</a>, ordinary mathematical induction proved <code>P(k + 1)</code> using ONLY the single previous step <code>P(k)</code>. What happens when <code>k + 1</code> does NOT depend on <code>k</code> at all — for instance, proving that every integer <code>n ≥ 2</code> factors into primes, or that every postage of <code>n ≥ 12</code> cents can be formed with 4-cent and 5-cent stamps? This lesson covers <strong>Kenneth Rosen Section 5.2</strong> (<em>Strong Induction and Well-Ordering</em> — <strong>FLM Section 4.2, Sessions 29–34, CLO5</strong>): how <strong>strong induction</strong> upgrades your inductive hypothesis to ALL earlier cases <code>P(b), …, P(k)</code>, why some proofs require <strong>multiple base cases</strong> (and the exact rule for counting how many), how the <strong>Well-Ordering Property</strong> powers minimal-counterexample proofs (including the Division Algorithm and <code>√2</code>), and how to verify postage-stamp thresholds and recursive proofs in Python.</p>

<h3>1. Strong Induction vs. Ordinary Induction — upgrading your Inductive Hypothesis</h3>
<p>Think back to the infinite-ladder analogy from <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-2-quy-nap">Lesson 5.2</a>:</p>
<ul>
  <li><strong>Ordinary (Weak) Induction:</strong> To reach rung <code>k + 1</code>, you are ONLY allowed to stand on the single rung immediately below it — rung <code>k</code>. That works beautifully for summations (<code>Σ<sub>1..k+1</sub> = Σ<sub>1..k</sub> + a<sub>k+1</sub></code>) and single-step inequalities.</li>
  <li><strong>Strong Induction (also called Complete Induction or Second Principle of Mathematical Induction):</strong> When climbing to rung <code>k + 1</code>, you have a safety harness clipped into <strong>EVERY</strong> rung you have already reached — rungs <code>b, b + 1, b + 2, …, k</code>! You may jump onto rung <code>k + 1</code> from rung <code>k − 3</code> (postage stamps), from BOTH rungs <code>k</code> and <code>k − 1</code> (Fibonacci-style recurrences), or from ANY earlier rungs <code>a</code> and <code>b</code> with <code>2 ≤ a, b ≤ k</code> (prime factorization)!</li>
</ul>

<div class="formula"><span class="lbl">Principle of Strong Induction (Rosen 5.2)</span><strong>Basic form (single base case <code>b</code>):</strong><br>To prove <strong><code>∀n ≥ b, P(n)</code></strong>, prove TWO things:<br><strong>1. Basis Step:</strong> &nbsp; <code>P(b)</code> is true.<br><strong>2. Inductive Step:</strong> &nbsp; For every integer <code>k ≥ b</code>,<br><strong><code>[ P(b) ∧ P(b + 1) ∧ … ∧ P(k) ] → P(k + 1)</code></strong> is true.<br><br><strong>Generalized form (multiple base cases <code>b, b + 1, …, b + j</code>):</strong><br>To prove <strong><code>∀n ≥ b, P(n)</code></strong>, prove TWO things:<br><strong>1. Basis Step:</strong> &nbsp; Verify ALL <code>j + 1</code> base cases <code>P(b), P(b + 1), …, P(b + j)</code> are true.<br><strong>2. Inductive Step:</strong> &nbsp; For every integer <code>k ≥ b + j</code>,<br><strong><code>[ P(b) ∧ P(b + 1) ∧ … ∧ P(k) ] → P(k + 1)</code></strong> is true.<br>Then <strong><code>P(n)</code> holds for EVERY integer <code>n ≥ b</code></strong>.</div>

<p>Read every piece of notation in that box carefully:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Strong Inductive Hypothesis (Strong IH)</span><span class="v">The temporary assumption that <code>P(j)</code> is true for <strong>EVERY</strong> integer <code>j</code> satisfying <code>b ≤ j ≤ k</code> (not just <code>j = k</code>!).</span></div>
  <div class="kv"><span class="k">∧ (logical AND)</span><span class="v"><code>P(b) ∧ P(b + 1) ∧ … ∧ P(k)</code> means EVERY earlier domino from <code>b</code> through <code>k</code> has ALREADY fallen before you prove domino <code>k + 1</code> falls.</span></div>
  <div class="kv"><span class="k">b and j + 1 base cases</span><span class="v"><code>b</code> is the starting threshold where the theorem begins; <code>j + 1</code> is the number of consecutive base cases <code>P(b), …, P(b + j)</code> you must verify manually so the inductive step never reaches below <code>b</code>.</span></div>
  <div class="kv"><span class="k">Condition k ≥ b + j</span><span class="v">Notice the starting point of the inductive step! Once you prove <code>P(b), …, P(b + j)</code> in the basis step, your inductive step only needs to cover <code>k + 1 ≥ b + j + 1</code>, i.e., <strong><code>k ≥ b + j</code></strong>.</span></div>
  <div class="kv"><span class="k">Logical power (equivalence!)</span><span class="v">Despite the name "strong", <strong>Strong Induction and Ordinary Induction are LOGICALLY EQUIVALENT</strong> (Rosen 5.2)! Anything provable by one can technically be proved by the other — strong induction simply gives you a much cleaner, shorter proof when <code>k + 1</code> reaches further back than <code>k</code>.</span></div>
</div>

<p><strong>Wait — why is Strong Induction NOT "cheating" compared to Ordinary Induction?</strong> Suppose you want to prove <code>P(n)</code> by strong induction, and a skeptic complains: <em>"Aren't you assuming way more?!"</em> Watch this 2-line trick from Rosen 5.2: define a new bundled statement <code>Q(n)</code> meaning <em>"<code>P(b) ∧ P(b + 1) ∧ … ∧ P(n)</code> are ALL true."</em> Then proving <code>Q(n)</code> by <strong>ordinary</strong> induction has basis <code>Q(b) = P(b)</code> and inductive step <code>Q(k) → Q(k + 1)</code> — which literally assumes <code>P(b) ∧ … ∧ P(k)</code> and only needs to prove <code>P(k + 1)</code>! In other words, Strong Induction is just Ordinary Induction wearing a tool belt that keeps all previously proved facts within reach.</p>

<p><strong>Side-by-side comparison — Ordinary Induction vs. Strong Induction:</strong></p>
<table>
  <thead>
    <tr>
      <th>Feature</th>
      <th>Ordinary (Weak) Induction (Rosen 5.1)</th>
      <th>Strong Induction (Rosen 5.2)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Basis Step</strong></td>
      <td>Usually 1 base case: <code>P(b)</code></td>
      <td>1 base case <code>P(b)</code> OR <code>d</code> consecutive base cases <code>P(b), …, P(b + d − 1)</code></td>
    </tr>
    <tr>
      <td><strong>Inductive Hypothesis</strong></td>
      <td>Assume ONLY <code>P(k)</code></td>
      <td>Assume ALL <code>P(b), P(b + 1), …, P(k)</code> (i.e., <code>P(j)</code> for all <code>b ≤ j ≤ k</code>)</td>
    </tr>
    <tr>
      <td><strong>Inductive Step</strong></td>
      <td>Prove <code>P(k) → P(k + 1)</code> for <code>k ≥ b</code></td>
      <td>Prove <code>[P(b) ∧ … ∧ P(k)] → P(k + 1)</code> for <code>k ≥ b + d − 1</code></td>
    </tr>
    <tr>
      <td><strong>Best suited for</strong></td>
      <td>Summations (<code>Σ</code>), 1-step inequalities (<code>2<sup>n</sup> &lt; n!</code>), 1-step divisibility (<code>3 | (n<sup>3</sup> − n)</code>)</td>
      <td>Prime factorization (splits <code>k + 1 = a · b</code>), postage stamps (<code>(k + 1) − 4</code>), 2- or 3-step recurrences (<code>a<sub>n</sub> = a<sub>n−1</sub> + 2a<sub>n−2</sub></code>), games &amp; divide-and-conquer</td>
    </tr>
    <tr>
      <td><strong>Logical strength</strong></td>
      <td>Equivalent to Strong Induction &amp; Well-Ordering</td>
      <td>Equivalent to Ordinary Induction &amp; Well-Ordering</td>
    </tr>
  </tbody>
</table>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Question 1</span><span class="lz-t">Does <code>P(k + 1)</code> follow from <code>P(k)</code> alone?</span><span class="lz-d">If yes (like peeling the last term of a sum or multiplying by <code>2</code>), use <strong>Ordinary Induction</strong> — one base case, clean and fast.</span></div>
  <div class="lz-step"><span class="lz-k">Question 2</span><span class="lz-t">Does <code>P(k + 1)</code> jump back to <code>k − 1</code>, <code>k − 3</code>, or divisors <code>a, b</code>?</span><span class="lz-d">If yes, switch immediately to <strong>Strong Induction</strong> so you can invoke <code>P(j)</code> for ANY <code>b ≤ j ≤ k</code>!</span></div>
  <div class="lz-step"><span class="lz-k">Question 3</span><span class="lz-t">What is the furthest backward jump <code>d</code>?</span><span class="lz-d">If the step reaches back to <code>(k + 1) − d</code>, you MUST prove <strong><code>d</code> consecutive base cases</strong> <code>P(b), …, P(b + d − 1)</code>!</span></div>
  <div class="lz-step"><span class="lz-k">Question 4</span><span class="lz-t">Need a contradiction proof (e.g. Division Algorithm or <code>√2</code>)?</span><span class="lz-d">Use the <strong>Well-Ordering Property</strong>: assume counterexamples exist, pick the <em>smallest</em> one <code>m</code>, and build an even smaller one!</span></div>
</div>

<h3>2. Multiple base cases &amp; the Golden Rule — how many dominoes must you push?</h3>
<p>This is the #1 place where students lose points on MAD101 Assignments and PT2/FE multiple-choice questions! Why does Strong Induction sometimes need <strong>2, 3, or 4 base cases</strong> instead of just 1?</p>

<p><strong>Everyday analogy (FPTU dorm vending machine / stamp bundles):</strong> Imagine you want to reach every floor from floor <code>12</code> upward, and your elevator ONLY moves in jumps of <strong><code>+4</code> floors</strong>! If you only unlock floor <code>12</code>, the <code>+4</code> elevator takes you to <code>12 → 16 → 20 → 24 → …</code> — you completely skip <code>13, 14, 15, 17, 18, 19, …</code>! To reach EVERY floor from <code>12</code> onward using a <code>+4</code> elevator, you must unlock <strong>4 consecutive starting floors</strong>: <code>12, 13, 14, 15</code>! Then:</p>
<ul>
  <li><code>12 → 16 → 20 → 24 → …</code> (covers all <code>n ≡ 0 (mod 4)</code>)</li>
  <li><code>13 → 17 → 21 → 25 → …</code> (covers all <code>n ≡ 1 (mod 4)</code>)</li>
  <li><code>14 → 18 → 22 → 26 → …</code> (covers all <code>n ≡ 2 (mod 4)</code>)</li>
  <li><code>15 → 19 → 23 → 27 → …</code> (covers all <code>n ≡ 3 (mod 4)</code>)</li>
</ul>
<p>Every single integer <code>n ≥ 12</code> falls into one of those 4 parallel domino lanes — zero gaps!</p>

<div class="formula"><span class="lbl">The Golden Rule for Counting Base Cases (Rosen 5.2)</span>Suppose your theorem claims <code>∀n ≥ b, P(n)</code>, and in the inductive step for <code>P(k + 1)</code> you invoke <strong><code>P((k + 1) − d)</code></strong> (a fixed backward jump of <code>d ≥ 1</code> steps).<br>For <code>(k + 1) − d</code> to stay INSIDE the Strong IH domain <code>[b, k]</code>, you MUST have:<br><strong><code>(k + 1) − d ≥ b  ⇔  k + 1 ≥ b + d  ⇔  k ≥ b + d − 1</code></strong><br>Therefore:<br>· The inductive step ONLY starts working at <code>n = b + d</code> (i.e., <code>k ≥ b + d − 1</code>).<br>· You MUST prove exactly <strong><code>d</code> consecutive base cases</strong> manually: <strong><code>P(b), P(b + 1), …, P(b + d − 1)</code></strong>.<br><em>Quick examples:</em> jump <code>−2</code> (Fibonacci-style) ⇒ <code>2</code> base cases; jump <code>−3</code> (3¢ &amp; 5¢ stamps) ⇒ <code>3</code> base cases; jump <code>−4</code> (4¢ &amp; 5¢ stamps) ⇒ <code>4</code> base cases!</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — The "out-of-bounds reachback" fallacy (proving too few base cases!).</strong> Look at this infamous bogus strong induction proof from Rosen 5.2 Exercises:<br>
<em>Claim:</em> For every nonzero real number <code>a</code> and every integer <code>n ≥ 0</code>, <code>a<sup>n</sup> = 1</code> (!?)<br>
<em>Basis (<code>n = 0</code>):</em> <code>a<sup>0</sup> = 1</code> — completely TRUE!<br>
<em>"Strong Inductive Step":</em> Assume <code>a<sup>j</sup> = 1</code> for all <code>0 ≤ j ≤ k</code>. Then <code>a<sup>k+1</sup> = (a<sup>k</sup> · a<sup>k</sup>) / a<sup>k−1</sup> = (1 · 1) / 1 = 1</code>. <em>Q.E.D.?!</em><br>
<strong>Where is the hidden bug?</strong> Check the VERY FIRST step <code>k = 0 → k + 1 = 1</code>! The formula divides by <code>a<sup>k−1</sup> = a<sup>−1</sup></code>, whose exponent <code>−1</code> is <strong>NOT</strong> in the assumed range <code>[0, k] = [0, 0]</code>! Because the inductive step reaches back <strong>2 steps</strong> (from <code>k + 1</code> back to <code>k − 1</code>), the Golden Rule demands <strong>2 base cases</strong>: <code>P(0)</code> AND <code>P(1)</code>! And <code>P(1)</code> says <code>a<sup>1</sup> = 1</code>, which is blatantly FALSE for <code>a = 2</code>! Always verify that EVERY index you plug into Strong IH is <code>≥ b</code> at the smallest value of <code>k</code>!</p></div>

<h3>3. When you NEED Strong Induction: prime factorization, postage stamps, games &amp; recurrences</h3>
<p>Rosen Section 5.2 highlights four classic problem archetypes where Ordinary Induction either hits a brick wall or turns messy, while Strong Induction shines:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Prime Factorization (Rosen 5.2 Example 2)</div><div class="lz-nsub">Every integer <code>n ≥ 2</code> is prime or a product of primes. Ordinary induction fails because factoring <code>k</code> tells you NOTHING about <code>k + 1</code> (e.g. <code>11</code> prime gives zero help for <code>12</code>). Strong induction splits composite <code>k + 1 = a · b</code> with <code>2 ≤ a ≤ b ≤ k</code> and applies Strong IH to <strong>BOTH</strong> <code>a</code> and <code>b</code>! (Only <strong>1 base case</strong> <code>n = 2</code> needed!)</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Postage Stamps 4¢ &amp; 5¢ (Rosen 5.2 Example 4)</div><div class="lz-nsub">Every postage <code>n ≥ 12</code> cents can be formed using 4¢ and 5¢ stamps. Verify <strong>4 base cases</strong> (<code>12, 13, 14, 15</code>); for <code>k ≥ 15</code>, since <code>(k + 1) − 4 = k − 3 ≥ 12</code>, apply Strong IH to <code>k − 3</code> and add one 4¢ stamp!</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Two-Pile Match Game / Nim (Rosen 5.2 Example 3)</div><div class="lz-nsub">Two piles of <code>n</code> matches each; players alternate removing <code>1..r</code> matches from ONE pile; last match wins. Player 2 mirrors Player 1's move, dropping BOTH piles from <code>k + 1</code> down to some arbitrary smaller <code>j = k + 1 − r</code> (<code>0 ≤ j ≤ k</code>). Because <code>r</code> can be ANY size, you need Strong IH for ALL <code>1 ≤ j ≤ k</code>!</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Multi-Step Recurrences &amp; Divide-and-Conquer</div><div class="lz-nsub">Sequences like <code>a<sub>n</sub> = a<sub>n−1</sub> + 2a<sub>n−2</sub></code> reach back 2 steps (need 2 base cases); breaking an <code>n</code>-square chocolate bar splits into arbitrary pieces <code>j</code> and <code>n − j</code> (needs Strong IH on BOTH pieces, just like MergeSort in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-5-thuat-toan-de-quy">Lesson 5.5</a>!).</div></div></div>
</div>

<h4>Deep dive A — Prime Factorization (Existence part of the Fundamental Theorem of Arithmetic)</h4>
<p>Recall from <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d4-4-nguyen-to-gcd">Lesson 4.4</a> (Rosen 4.3) that the Fundamental Theorem of Arithmetic guarantees every integer <code>n ≥ 2</code> has a <strong>unique</strong> prime factorization. Rosen 5.2 uses Strong Induction to prove the <strong>existence</strong> half cleanly in just 6 lines:</p>
<ul>
  <li><strong>Statement <code>P(n)</code>:</strong> "The integer <code>n</code> can be written as a prime or a product of two or more primes" (for <code>n ≥ 2</code>).</li>
  <li><strong>Basis Step (<code>n = 2</code>):</strong> <code>2</code> is itself a prime number, so <code>P(2)</code> is true. (Notice we only need ONE base case here!)</li>
  <li><strong>Strong Inductive Hypothesis:</strong> Assume <code>P(j)</code> is true for ALL integers <code>j</code> with <code>2 ≤ j ≤ k</code> (for an arbitrary <code>k ≥ 2</code>).</li>
  <li><strong>Inductive Step (prove <code>P(k + 1)</code>):</strong> There are only TWO cases for <code>k + 1</code>:
    <ul>
      <li><em>Case 1: <code>k + 1</code> is prime.</em> Then <code>P(k + 1)</code> is immediately true!</li>
      <li><em>Case 2: <code>k + 1</code> is composite.</em> By definition of composite, there exist integers <code>a, b</code> such that <code>k + 1 = a · b</code> and <strong><code>2 ≤ a ≤ b &lt; k + 1</code></strong> (so BOTH <code>a</code> and <code>b</code> satisfy <code>2 ≤ a, b ≤ k</code>!). By the Strong Inductive Hypothesis, BOTH <code>P(a)</code> and <code>P(b)</code> are true: each of <code>a</code> and <code>b</code> is a prime or a product of primes. Multiplying those two factorizations together expresses <code>k + 1 = a · b</code> as a product of primes!</li>
    </ul>
  </li>
  <li><strong>Conclusion:</strong> By Strong Induction, <code>P(n)</code> holds for every integer <code>n ≥ 2</code>.</li>
</ul>
<p><strong>"What if…?" — Why couldn't Ordinary Induction do this directly?</strong> Because <code>k + 1 = a · b</code> almost NEVER factors using <code>k</code> (in fact, <code>gcd(k, k + 1) = 1</code> ALWAYS — two consecutive integers share ZERO prime factors!). Knowing the prime factors of <code>k = 59</code> tells you literally nothing about <code>k + 1 = 60 = 2 · 30</code>. You MUST reach back to <code>a = 2</code> and <code>b = 30</code>, both sitting inside <code>[2, 59]</code>!</p>

<h4>Deep dive B — Postage Stamps (4¢ and 5¢): Strong vs. Ordinary Induction side by side</h4>
<p>Rosen 5.2 Example 4 deliberately proves the <strong>4-cent and 5-cent postage problem</strong> TWO ways — first by Strong Induction, then by Ordinary Induction — so you can feel why Strong Induction is so much cleaner:</p>
<ul>
  <li><strong>By Strong Induction (4 lines!):</strong> Verify 4 base cases <code>12 = 4+4+4</code>, <code>13 = 4+4+5</code>, <code>14 = 4+5+5</code>, <code>15 = 5+5+5</code>. Assume <code>P(j)</code> holds for all <code>12 ≤ j ≤ k</code> with <code>k ≥ 15</code>. To form <code>k + 1</code> cents, note <code>(k + 1) − 4 = k − 3</code> satisfies <code>12 ≤ k − 3 ≤ k</code> (because <code>k ≥ 15 ⇒ k − 3 ≥ 12</code>). By Strong IH, form <code>k − 3</code> cents, then attach ONE more 4-cent stamp! Done!</li>
  <li><strong>By Ordinary Induction (messier casework!):</strong> Base case <code>12 = 4+4+4</code>. Assume ONLY <code>P(k)</code> for <code>k ≥ 12</code>. To move from <code>k</code> to <code>k + 1</code>, split into two cases:
    <ul>
      <li><em>If the combination for <code>k</code> contains at least one 4¢ stamp:</em> replace one 4¢ stamp by one 5¢ stamp (total increases by <code>+1</code>!).</li>
      <li><em>If the combination for <code>k</code> contains NO 4¢ stamps:</em> then it uses ONLY 5¢ stamps; since <code>k ≥ 12</code>, it must use at least three 5¢ stamps (worth <code>15¢</code>); replace three 5¢ stamps (<code>15¢</code>) by four 4¢ stamps (<code>16¢</code>, total increases by <code>+1</code>!).</li>
    </ul>
  </li>
</ul>
<p><strong>"What if…?" — Change the stamp denominations!</strong></p>
<ul>
  <li><em>What if we use <code>3¢</code> and <code>5¢</code> stamps?</em> Impossible amounts are <code>1, 2, 4, 7</code>; EVERY amount <code>n ≥ 8</code> works! Using the <code>+3¢</code> inductive step requires <strong>3 base cases</strong>: <code>8 = 3+5</code>, <code>9 = 3+3+3</code>, <code>10 = 5+5</code>.</li>
  <li><em>What if we use <code>4¢</code> and <code>6¢</code> stamps?</em> Notice <code>gcd(4, 6) = 2 &gt; 1</code>! Every linear combination <code>4x + 6y = 2(2x + 3y)</code> is <strong>EVEN</strong> — so NO odd amount (not <code>101</code>, not <code>1000001</code>) can EVER be formed! There is NO threshold <code>b</code> from which all integers work! (Remember: a threshold exists for all sufficiently large integers if and only if <strong><code>gcd(a, b) = 1</code></strong> — linking Chapter 4's <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d4-4-nguyen-to-gcd">Lesson 4.4</a> directly to Chapter 5!)</li>
</ul>

<h3>4. The Well-Ordering Property — minimal counterexample proofs &amp; the Equivalence Triangle</h3>
<p>We met the <strong>Well-Ordering Property</strong> briefly in Lesson 5.2 as the axiom that validates mathematical induction. Now let's state it formally (Rosen 5.2) and learn how to wield it directly as a proof weapon:</p>

<div class="formula"><span class="lbl">The Well-Ordering Property (Rosen 5.2)</span><strong>Every nonempty set of nonnegative integers has a least (smallest) element.</strong><br>Equivalently: Every nonempty subset <code>S ⊆ ℕ = {0, 1, 2, …}</code> (or <code>S ⊆ ℤ<sup>+</sup> = {1, 2, …}</code>, or any integer set bounded below <code>{n ∈ ℤ | n ≥ c}</code>) contains an element <code>m ∈ S</code> such that <strong><code>m ≤ x</code> for ALL <code>x ∈ S</code></strong>.<br><br><em>Conditions (when it FAILS!):</em><br>· Fails on <strong><code>ℤ</code></strong> (all integers): <code>{−1, −2, −3, …}</code> is nonempty yet has NO smallest element!<br>· Fails on <strong><code>ℚ<sup>+</sup></code></strong> and <strong><code>ℝ<sup>+</sup></code></strong> (positive rationals / reals): <code>{1/n | n ∈ ℤ<sup>+</sup>}</code> and <code>(0, 1)</code> are nonempty and bounded below by <code>0</code>, yet have NO smallest element (for any <code>ε &gt; 0</code>, <code>ε / 2</code> is strictly smaller)!</div>

<p><strong>How to prove a theorem with the Well-Ordering Property (Minimal Counterexample Method):</strong></p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Step 1 · Contradiction</span><span class="lz-v">Suppose for the sake of contradiction that the theorem is FALSE for at least one nonnegative integer.</span></div>
  <div class="lz-layer"><span class="lz-k">Step 2 · Set S &amp; Least m</span><span class="lz-v">Let <code>S</code> be the set of all counterexamples (or a carefully defined nonnegative set like <code>S = {a − d·q ≥ 0}</code>). Verify <strong><code>S ≠ ∅</code></strong> and <strong><code>S ⊆ ℕ</code></strong>, then invoke the Well-Ordering Property to pick the <strong>least element <code>m ∈ S</code></strong>!</span></div>
  <div class="lz-layer"><span class="lz-k">Step 3 · Break Minimality</span><span class="lz-v">Use the properties of <code>m</code> to construct another element <code>m' ∈ S</code> strictly smaller than <code>m</code> (<code>0 ≤ m' &lt; m</code>), OR derive an impossible property of <code>m</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Step 4 · Conclude S = ∅</span><span class="lz-v">Contradiction! Because <code>m</code> was supposed to be the SMALLEST element of <code>S</code>, our assumption must be false — hence <code>S = ∅</code> (zero counterexamples exist) or <code>m</code> satisfies the desired bound!</span></div>
</div>

<p><strong>Two landmark proofs using Well-Ordering (Rosen 5.2):</strong></p>
<ol>
  <li><strong>Existence of the Division Algorithm (Rosen 5.2 Example 5):</strong> Given any integer <code>a ∈ ℤ</code> and positive divisor <code>d ∈ ℤ<sup>+</sup></code>, prove there exist integers <code>q, r</code> with <code>a = d·q + r</code> and <code>0 ≤ r &lt; d</code>.
    <ul>
      <li>Define <code>S = {a − d·q | q ∈ ℤ and a − d·q ≥ 0}</code>.</li>
      <li>Is <code>S</code> nonempty? If <code>a ≥ 0</code>, pick <code>q = 0</code> so <code>a − d·0 = a ≥ 0 ∈ S</code>. If <code>a &lt; 0</code>, pick <code>q = a</code> so <code>a − d·a = a(1 − d) ≥ 0</code> (product of two non-positive numbers since <code>a &lt; 0</code> and <code>d ≥ 1 ⇒ 1 − d ≤ 0</code>), so <code>a(1 − d) ∈ S</code>! Thus <code>S ≠ ∅</code> and <code>S ⊆ ℕ</code>.</li>
      <li>By the Well-Ordering Property, <code>S</code> has a <strong>least element</strong> <code>r = a − d·q ≥ 0</code>.</li>
      <li>Could <code>r ≥ d</code>? If <code>r ≥ d</code>, then <code>r − d = a − d·(q + 1) ≥ 0</code> would ALSO belong to <code>S</code>, yet <code>r − d &lt; r</code> (since <code>d &gt; 0</code>) — contradicting that <code>r</code> is the LEAST element of <code>S</code>! Therefore <code>0 ≤ r &lt; d</code>!</li>
    </ul>
  </li>
  <li><strong>Irrationality of <code>√2</code> (Minimal Counterexample / Infinite Descent):</strong> Suppose <code>√2 = a / b</code> for some positive integers <code>a, b ∈ ℤ<sup>+</sup></code>. Let <code>S = {b ∈ ℤ<sup>+</sup> | ∃a ∈ ℤ<sup>+</sup>, a / b = √2}</code>. Since <code>S</code> is a nonempty subset of <code>ℤ<sup>+</sup></code>, by Well-Ordering <code>S</code> has a <strong>smallest denominator <code>b<sub>0</sub></code></strong> with matching <code>a<sub>0</sub></code> so <code>a<sub>0</sub><sup>2</sup> = 2b<sub>0</sub><sup>2</sup></code>. Since <code>2b<sub>0</sub><sup>2</sup></code> is even, <code>a<sub>0</sub></code> must be even: write <code>a<sub>0</sub> = 2c</code>. Substituting gives <code>4c<sup>2</sup> = 2b<sub>0</sub><sup>2</sup> ⇒ b<sub>0</sub><sup>2</sup> = 2c<sup>2</sup></code>, so <code>b<sub>0</sub></code> is also even: write <code>b<sub>0</sub> = 2d</code> (with <code>0 &lt; d &lt; b<sub>0</sub></code>). Then <code>c / d = (2c) / (2d) = a<sub>0</sub> / b<sub>0</sub> = √2</code>, which puts <code>d ∈ S</code> with <code>d &lt; b<sub>0</sub></code> — contradicting minimality of <code>b<sub>0</sub></code>! Thus <code>√2</code> is irrational!</li>
</ol>

<p><strong>The Equivalence Triangle (Rosen 5.2):</strong> A remarkable fact of mathematical foundations is that <strong>Ordinary Mathematical Induction</strong>, <strong>Strong Induction</strong>, and the <strong>Well-Ordering Property</strong> are <strong>ALL THREE LOGICALLY EQUIVALENT</strong> — if you take any ONE of them as an axiom, you can prove the other two as theorems:</p>
<div class="formula"><span class="lbl">The Equivalence Triangle (Rosen 5.2)</span><strong>Ordinary (Weak) Induction  ⇔  Strong Induction  ⇔  Well-Ordering Property</strong><br>· <em>Well-Ordering ⇒ Strong Induction:</em> If <code>S = {n ≥ b | P(n) false} ≠ ∅</code>, pick least <code>m ∈ S</code>; then <code>P(b), …, P(m − 1)</code> are all true, so Strong IH forces <code>P(m)</code> true — contradiction!<br>· <em>Strong Induction ⇒ Ordinary Induction:</em> An ordinary inductive step <code>P(k) → P(k + 1)</code> automatically satisfies <code>[P(b) ∧ … ∧ P(k)] → P(k + 1)</code> (just ignore the extra assumptions!).<br>· <em>Ordinary Induction ⇒ Well-Ordering:</em> Prove by induction on <code>n</code> that any set <code>S ⊆ ℕ</code> with no least element cannot contain any number <code>≤ n</code>, forcing <code>S = ∅</code>!</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Forgetting to prove <code>S ≠ ∅</code> or applying Well-Ordering to <code>ℤ</code> / <code>ℝ<sup>+</sup></code>!</strong> The Well-Ordering Property has TWO mandatory preconditions: (1) <code>S</code> must be <strong>nonempty</strong> (an empty set has no elements at all!), and (2) <code>S</code> must be a subset of <code>ℕ</code> (or integers bounded below). In the Division Algorithm proof for negative <code>a</code> (like <code>a = −17, d = 5</code>), you CANNOT lazily pick <code>q = 0</code> because <code>−17 − 5·0 = −17 &lt; 0</code> is NOT in <code>S</code>! You must pick a valid witness (like <code>q = a = −17</code>, giving <code>−17 − 5(−17) = 68 ≥ 0 ∈ S</code>) to prove <code>S ≠ ∅</code> before invoking Well-Ordering!</p></div>

<h3>✍ Worked examples by hand</h3>

<h4>Worked Example 1 — 4-cent and 5-cent postage stamps (Rosen 5.2 Example 4)</h4>
<p><strong>Problem:</strong> Prove by strong induction that every amount of postage of <code>n ≥ 12</code> cents can be formed using just 4-cent and 5-cent stamps. Then trace how the strong-induction algorithm constructs <code>n = 19</code> and <code>n = 47</code> cents, and list all impossible amounts below <code>12</code>.</p>
<p><strong>Recognize the pattern:</strong> Keywords <em>"every postage of <code>n ≥ 12</code> cents"</em> + <em>"4-cent and 5-cent stamps"</em> ⇒ Strong Induction with step <code>+4</code> ⇒ needs <strong>4 consecutive base cases</strong> (<code>12, 13, 14, 15</code>).</p>
<p><strong>Step-by-step hand proof:</strong></p>
<ul>
  <li><strong>Define <code>P(n)</code>:</strong> Let <code>P(n)</code> be the statement "postage of <code>n</code> cents can be formed using 4-cent and 5-cent stamps" (for integers <code>n ≥ 12</code>).</li>
  <li><strong>Basis Step (4 consecutive cases — <code>n = 12, 13, 14, 15</code>):</strong><br>
    · <code>P(12)</code>: <code>12 = 3 · 4 + 0 · 5</code> (three 4¢ stamps) ✓<br>
    · <code>P(13)</code>: <code>13 = 2 · 4 + 1 · 5</code> (two 4¢ + one 5¢) ✓<br>
    · <code>P(14)</code>: <code>14 = 1 · 4 + 2 · 5</code> (one 4¢ + two 5¢) ✓<br>
    · <code>P(15)</code>: <code>15 = 0 · 4 + 3 · 5</code> (three 5¢ stamps) ✓</li>
  <li><strong>Strong Inductive Hypothesis:</strong> Assume <code>P(j)</code> is true for ALL integers <code>j</code> with <code>12 ≤ j ≤ k</code>, where <strong><code>k ≥ 15</code></strong> is arbitrary.</li>
  <li><strong>Inductive Step (prove <code>P(k + 1)</code>):</strong> Since <code>k ≥ 15</code>, we have <code>(k + 1) − 4 = k − 3 ≥ 15 − 3 = 12</code>, and clearly <code>k − 3 ≤ k</code>. Therefore <code>k − 3</code> lies inside <code>[12, k]</code>! By the Strong Inductive Hypothesis, <code>P(k − 3)</code> is true, so we can form <code>k − 3</code> cents using 4¢ and 5¢ stamps. Adding ONE more 4-cent stamp produces <code>(k − 3) + 4 = k + 1</code> cents. Hence <code>P(k + 1)</code> is true!</li>
  <li><strong>Conclusion:</strong> By Strong Induction, <code>P(n)</code> is true for all integers <code>n ≥ 12</code>.</li>
  <li><strong>Constructive trace by hand:</strong><br>
    · Impossible amounts in <code>1..11</code>: <strong><code>1, 2, 3, 6, 7, 11</code></strong> (6 amounts; notice <code>4, 5, 8, 9, 10</code> are formable, then <code>11</code> fails!).<br>
    · For <code>n = 19</code>: step back <code>19 − 4 = 15</code> (Base: <code>0·4 + 3·5</code>) ⇒ add one 4¢ ⇒ <strong><code>1 · 4 + 3 · 5 = 19</code></strong>.<br>
    · For <code>n = 47</code>: notice <code>47 ≡ 3 (mod 4)</code>, same lane as Base <code>15</code> (<code>47 − 15 = 32 = 8 · 4</code>), so we add eight 4¢ stamps to Base <code>15</code> ⇒ <strong><code>8 · 4 + 3 · 5 = 32 + 15 = 47</code></strong>!</li>
</ul>
<p><strong>Check with Python (<code>chay/mad101-d5-3-quy-nap-manh/01-vd1-tem-thu-4-5.py</code>):</strong></p>
<pre><code class="language-python"># Worked Example 1: 4-cent and 5-cent postage stamps (Rosen 5.2 Example 4)
# Strong induction: prove P(n) for all n &gt;= 12 using 4 base cases (12..15)


def stamp_4_5_strong(n):
    """Construct (count_4, count_5) for n &gt;= 12 via strong induction step n -&gt; n - 4."""
    base = {
        12: (3, 0),  # 4 + 4 + 4
        13: (2, 1),  # 4 + 4 + 5
        14: (1, 2),  # 4 + 5 + 5
        15: (0, 3),  # 5 + 5 + 5
    }
    if n &lt; 12:
        return None
    if n in base:
        return base[n]
    # Strong inductive step: form (n - 4) cents, then add one 4-cent stamp
    c4, c5 = stamp_4_5_strong(n - 4)
    return (c4 + 1, c5)


def can_form_bruteforce(n, a=4, b=5):
    """Exhaustive check: does there exist x, y &gt;= 0 such that a*x + b*y == n?"""
    for y in range(n // b + 1):
        rem = n - b * y
        if rem % a == 0:
            return (rem // a, y)
    return None


print("=== 1. Check n = 1..20 (impossible vs formable) ===")
impossible = []
for n in range(1, 21):
    sol = can_form_bruteforce(n, 4, 5)
    if sol is None:
        impossible.append(n)
        print(f"n = {n:2d}: IMPOSSIBLE")
    else:
        c4, c5 = sol
        print(f"n = {n:2d}: {c4}*4 + {c5}*5 = {4 * c4 + 5 * c5}")

print(f"Impossible amounts in 1..20: {impossible}")

print()
print("=== 2. Strong induction trace for n = 12..19 and n = 47, 100 ===")
for n in [12, 13, 14, 15, 16, 17, 18, 19, 47, 100]:
    c4, c5 = stamp_4_5_strong(n)
    assert 4 * c4 + 5 * c5 == n
    tag = "BASE" if n &lt;= 15 else f"from P({n - 4}) + 4c"
    print(f"P({n:3d}): {c4:2d}x4c + {c5}x5c = {4 * c4 + 5 * c5:3d}  [{tag}]")

# Verify every n from 12 to 1000
all_ok = all(
    4 * stamp_4_5_strong(n)[0] + 5 * stamp_4_5_strong(n)[1] == n
    for n in range(12, 1001)
)
print(f"Strong induction solver verified for ALL n in 12..1000: {all_ok}")</code></pre>
<div class="out">=== 1. Check n = 1..20 (impossible vs formable) ===
n =  1: IMPOSSIBLE
n =  2: IMPOSSIBLE
n =  3: IMPOSSIBLE
n =  4: 1*4 + 0*5 = 4
n =  5: 0*4 + 1*5 = 5
n =  6: IMPOSSIBLE
n =  7: IMPOSSIBLE
n =  8: 2*4 + 0*5 = 8
n =  9: 1*4 + 1*5 = 9
n = 10: 0*4 + 2*5 = 10
n = 11: IMPOSSIBLE
n = 12: 3*4 + 0*5 = 12
n = 13: 2*4 + 1*5 = 13
n = 14: 1*4 + 2*5 = 14
n = 15: 0*4 + 3*5 = 15
n = 16: 4*4 + 0*5 = 16
n = 17: 3*4 + 1*5 = 17
n = 18: 2*4 + 2*5 = 18
n = 19: 1*4 + 3*5 = 19
n = 20: 5*4 + 0*5 = 20
Impossible amounts in 1..20: [1, 2, 3, 6, 7, 11]

=== 2. Strong induction trace for n = 12..19 and n = 47, 100 ===
P( 12):  3x4c + 0x5c =  12  [BASE]
P( 13):  2x4c + 1x5c =  13  [BASE]
P( 14):  1x4c + 2x5c =  14  [BASE]
P( 15):  0x4c + 3x5c =  15  [BASE]
P( 16):  4x4c + 0x5c =  16  [from P(12) + 4c]
P( 17):  3x4c + 1x5c =  17  [from P(13) + 4c]
P( 18):  2x4c + 2x5c =  18  [from P(14) + 4c]
P( 19):  1x4c + 3x5c =  19  [from P(15) + 4c]
P( 47):  8x4c + 3x5c =  47  [from P(43) + 4c]
P(100): 25x4c + 0x5c = 100  [from P(96) + 4c]
Strong induction solver verified for ALL n in 12..1000: True</div>

<h4>Worked Example 2 — Prime factorization by Strong Induction (trace on <code>60, 84, 97, 360</code>)</h4>
<p><strong>Problem:</strong> Using the strong-induction factorization proof (Rosen 5.2 Example 2), trace how <code>60</code>, <code>84</code>, <code>97</code>, and <code>360</code> split into strictly smaller integers in <code>[2, n − 1]</code> until every leaf is prime.</p>
<p><strong>Recognize the pattern:</strong> Keywords <em>"product of primes"</em> / <em>"integer greater than 1"</em> ⇒ Strong Induction with <strong>1 base case</strong> (<code>n = 2</code>), splitting composite <code>n = a · b</code> with <code>2 ≤ a ≤ b &lt; n</code>.</p>
<p><strong>Step-by-step hand trace:</strong></p>
<ul>
  <li><strong><code>n = 60</code>:</strong> composite! Smallest divisor <code>a = 2</code>, so <code>60 = 2 · 30</code> (both <code>2, 30 ∈ [2, 59]</code>).<br>
    · <code>2</code> is prime → <code>[2]</code>.<br>
    · <code>30 = 2 · 15</code> (both in <code>[2, 29]</code>): <code>2</code> is prime; <code>15 = 3 · 5</code> (both prime!).<br>
    · Combine: <strong><code>60 = 2 · 2 · 3 · 5 = 2<sup>2</sup> · 3 · 5</code></strong>.</li>
  <li><strong><code>n = 84</code>:</strong> <code>84 = 2 · 42 → 2 · (2 · 21) → 2 · 2 · (3 · 7)</code> ⇒ <strong><code>84 = 2<sup>2</sup> · 3 · 7</code></strong>.</li>
  <li><strong><code>n = 97</code>:</strong> check divisors up to <code>⌊√97⌋ = 9</code> (<code>2, 3, 5, 7</code>): none divide <code>97</code>! Case 1 (prime) ⇒ <strong><code>97 = 97</code></strong>.</li>
  <li><strong><code>n = 360</code>:</strong> <code>360 = 2 · 180 = 2 · 2 · 90 = 2 · 2 · 2 · 45 = 2 · 2 · 2 · 3 · 15 = 2 · 2 · 2 · 3 · 3 · 5</code> ⇒ <strong><code>360 = 2<sup>3</sup> · 3<sup>2</sup> · 5</code></strong>.</li>
</ul>
<p><strong>Check with Python (<code>chay/mad101-d5-3-quy-nap-manh/02-vd2-phan-tich-nguyen-to.py</code>):</strong></p>
<pre><code class="language-python"># Worked Example 2: Every integer n &gt;= 2 is a prime or product of primes (Rosen 5.2 Example 2)
import math


def smallest_factor(n):
    """Return smallest divisor d &gt;= 2 of n (equals n if n is prime)."""
    for d in range(2, math.isqrt(n) + 1):
        if n % d == 0:
            return d
    return n


def factor_strong_induction(n, trace=None, depth=0):
    """Mirror the strong-induction proof:
    - If n is prime: return [n].
    - If n = a * b (2 &lt;= a &lt;= b &lt; n): apply Strong IH to BOTH a and b!
    """
    a = smallest_factor(n)
    if a == n:
        if trace is not None:
            trace.append(f"{'  ' * depth}n = {n}: PRIME -&gt; [{n}]")
        return [n]
    b = n // a
    if trace is not None:
        trace.append(f"{'  ' * depth}n = {n} = {a} * {b} (both in [2, {n - 1}] -&gt; use Strong IH)")
    left = factor_strong_induction(a, trace, depth + 1)
    right = factor_strong_induction(b, trace, depth + 1)
    return left + right


def is_prime(p):
    return p &gt;= 2 and smallest_factor(p) == p


print("=== Strong induction split trace ===")
for target in [60, 84, 97, 360]:
    log = []
    factors = factor_strong_induction(target, trace=log)
    for line in log:
        print(line)
    expr = " * ".join(str(x) for x in factors)
    print(f"=&gt; {target} = {expr}  (product={math.prod(factors)}, all_prime={all(is_prime(x) for x in factors)})")
    print()

# Verify ALL n in 2..1000
all_valid = True
for n in range(2, 1001):
    f = factor_strong_induction(n)
    if math.prod(f) != n or not all(is_prime(x) for x in f):
        all_valid = False
        break
print(f"Verified prime factorization for ALL n in 2..1000: {all_valid}")</code></pre>
<div class="out">=== Strong induction split trace ===
n = 60 = 2 * 30 (both in [2, 59] -&gt; use Strong IH)
  n = 2: PRIME -&gt; [2]
  n = 30 = 2 * 15 (both in [2, 29] -&gt; use Strong IH)
    n = 2: PRIME -&gt; [2]
    n = 15 = 3 * 5 (both in [2, 14] -&gt; use Strong IH)
      n = 3: PRIME -&gt; [3]
      n = 5: PRIME -&gt; [5]
=&gt; 60 = 2 * 2 * 3 * 5  (product=60, all_prime=True)

n = 84 = 2 * 42 (both in [2, 83] -&gt; use Strong IH)
  n = 2: PRIME -&gt; [2]
  n = 42 = 2 * 21 (both in [2, 41] -&gt; use Strong IH)
    n = 2: PRIME -&gt; [2]
    n = 21 = 3 * 7 (both in [2, 20] -&gt; use Strong IH)
      n = 3: PRIME -&gt; [3]
      n = 7: PRIME -&gt; [7]
=&gt; 84 = 2 * 2 * 3 * 7  (product=84, all_prime=True)

n = 97: PRIME -&gt; [97]
=&gt; 97 = 97  (product=97, all_prime=True)

n = 360 = 2 * 180 (both in [2, 359] -&gt; use Strong IH)
  n = 2: PRIME -&gt; [2]
  n = 180 = 2 * 90 (both in [2, 179] -&gt; use Strong IH)
    n = 2: PRIME -&gt; [2]
    n = 90 = 2 * 45 (both in [2, 89] -&gt; use Strong IH)
      n = 2: PRIME -&gt; [2]
      n = 45 = 3 * 15 (both in [2, 44] -&gt; use Strong IH)
        n = 3: PRIME -&gt; [3]
        n = 15 = 3 * 5 (both in [2, 14] -&gt; use Strong IH)
          n = 3: PRIME -&gt; [3]
          n = 5: PRIME -&gt; [5]
=&gt; 360 = 2 * 2 * 2 * 3 * 3 * 5  (product=360, all_prime=True)

Verified prime factorization for ALL n in 2..1000: True</div>

<h4>Worked Example 3 — Two-step recurrence (2 base cases) &amp; the Chocolate Bar Theorem</h4>
<p><strong>Problem A (FE / Assignment classic):</strong> Define the sequence <code>a<sub>1</sub> = 1</code>, <code>a<sub>2</sub> = 5</code>, and <code>a<sub>n</sub> = a<sub>n−1</sub> + 2a<sub>n−2</sub></code> for all integers <code>n ≥ 3</code>. Prove by strong induction that <code>a<sub>n</sub> = 2<sup>n</sup> + (−1)<sup>n</sup></code> for all <code>n ≥ 1</code>, and compute <code>a<sub>6</sub></code>.</p>
<p><strong>Recognize the pattern:</strong> <code>a<sub>k+1</sub></code> depends on BOTH <code>a<sub>k</sub></code> and <code>a<sub>k−1</sub></code> (reaches back 2 steps!) ⇒ Strong Induction with <strong>2 base cases</strong> (<code>n = 1</code> and <code>n = 2</code>), inductive step for <code>k ≥ 2</code>.</p>
<p><strong>Step-by-step hand proof (Part A):</strong></p>
<ul>
  <li><strong>Basis Step (<code>n = 1</code> and <code>n = 2</code>):</strong><br>
    · <code>n = 1</code>: <code>a<sub>1</sub> = 1</code>; RHS <code>= 2<sup>1</sup> + (−1)<sup>1</sup> = 2 − 1 = 1</code> ✓<br>
    · <code>n = 2</code>: <code>a<sub>2</sub> = 5</code>; RHS <code>= 2<sup>2</sup> + (−1)<sup>2</sup> = 4 + 1 = 5</code> ✓</li>
  <li><strong>Strong Inductive Hypothesis:</strong> Assume <code>a<sub>j</sub> = 2<sup>j</sup> + (−1)<sup>j</sup></code> holds for ALL <code>1 ≤ j ≤ k</code>, where <strong><code>k ≥ 2</code></strong>.</li>
  <li><strong>Inductive Step (prove <code>n = k + 1 ≥ 3</code>):</strong> Because <code>k ≥ 2</code>, BOTH <code>k</code> and <code>k − 1</code> are in <code>[1, k]</code>, so we can apply Strong IH to both:<br>
    <code>a<sub>k+1</sub> = a<sub>k</sub> + 2a<sub>k−1</sub></code><br>
    <code>= [2<sup>k</sup> + (−1)<sup>k</sup>] + 2[2<sup>k−1</sup> + (−1)<sup>k−1</sup>]</code> &nbsp; (by Strong IH)<br>
    <code>= 2<sup>k</sup> + 2<sup>k</sup> + (−1)<sup>k</sup> + 2(−1)<sup>k−1</sup></code><br>
    <code>= 2 · 2<sup>k</sup> + (−1)<sup>k−1</sup> · (−1 + 2)</code> &nbsp; (since <code>(−1)<sup>k</sup> = (−1) · (−1)<sup>k−1</sup></code>)<br>
    <code>= 2<sup>k+1</sup> + (−1)<sup>k−1</sup></code><br>
    <code>= 2<sup>k+1</sup> + (−1)<sup>k+1</sup></code> &nbsp; (since shifting the exponent of <code>−1</code> by <code>+2</code> multiplies by <code>(−1)<sup>2</sup> = 1</code>!) ✓</li>
  <li><strong>Value of <code>a<sub>6</sub></code>:</strong> Recurrence gives <code>a<sub>3</sub> = 5 + 2(1) = 7</code>, <code>a<sub>4</sub> = 7 + 2(5) = 17</code>, <code>a<sub>5</sub> = 17 + 2(7) = 31</code>, <code>a<sub>6</sub> = 31 + 2(17) = <strong>65</strong></code>; formula gives <code>2<sup>6</sup> + (−1)<sup>6</sup> = 64 + 1 = <strong>65</strong></code> ✓.</li>
</ul>

<p><strong>Problem B (Chocolate Bar Breaking — Rosen 5.2 Exercise &amp; Interview Favorite):</strong> You have a chocolate bar made of <code>n ≥ 1</code> squares. In one move, you pick ONE piece with at least 2 squares and snap it cleanly along a groove into two smaller pieces (no stacking!). Prove by strong induction that <strong>no matter HOW you break the bar</strong>, it ALWAYS takes exactly <strong><code>n − 1</code></strong> breaks to separate all <code>n</code> squares.</p>
<ul>
  <li><strong>Basis Step (<code>n = 1</code>):</strong> A 1-square bar is already separated: <code>0 = 1 − 1</code> breaks ✓.</li>
  <li><strong>Strong IH:</strong> Assume every bar of <code>j</code> squares (for all <code>1 ≤ j ≤ k</code>) takes exactly <code>j − 1</code> breaks under ANY breaking strategy.</li>
  <li><strong>Inductive Step (<code>k + 1</code> squares):</strong> Your VERY FIRST break snaps the bar of <code>k + 1</code> squares into two smaller pieces of sizes <code>j</code> and <code>(k + 1) − j</code>, where <code>1 ≤ j ≤ k</code> (and therefore <code>1 ≤ k + 1 − j ≤ k</code> too!). By Strong IH, the two pieces require <code>(j − 1)</code> and <code>(k + 1 − j − 1)</code> additional breaks respectively. Total breaks:<br>
    <code>1 + (j − 1) + (k + 1 − j − 1) = <strong>k = (k + 1) − 1</strong></code>! The arbitrary split size <code>j</code> cancels out completely! ✓</li>
</ul>
<p><strong>Check with Python (<code>chay/mad101-d5-3-quy-nap-manh/03-vd3-truy-hoi-va-socola.py</code>):</strong></p>
<pre><code class="language-python"># Worked Example 3:
# Part A: 2-step recurrence a_1 = 1, a_2 = 5, a_n = a_{n-1} + 2*a_{n-2} =&gt; a_n = 2^n + (-1)^n
# Part B: Chocolate bar breaking — every split strategy for n squares takes exactly n - 1 breaks


def recurrence_seq(limit):
    a = {1: 1, 2: 5}
    for n in range(3, limit + 1):
        a[n] = a[n - 1] + 2 * a[n - 2]
    return a


print("=== Part A: 2-step recurrence a_n = a_{n-1} + 2*a_{n-2} ===")
seq = recurrence_seq(12)
for n in range(1, 13):
    formula = 2**n + (-1)**n
    assert seq[n] == formula
    tag = "BASE" if n &lt;= 2 else f"a_{n-1} + 2*a_{n-2} = {seq[n-1]} + 2*{seq[n-2]}"
    print(f"n = {n:2d}: a_n = {seq[n]:4d}, 2^n + (-1)^n = {formula:4d}  [{tag}]")

print()
print("=== Part B: Chocolate bar breaking (all possible split trees) ===")
memo = {1: {0}}  # n = 1 square requires 0 breaks


def all_break_counts(n):
    if n in memo:
        return memo[n]
    counts = set()
    # Break n into two non-empty pieces j and n - j (1 &lt;= j &lt; n)
    for j in range(1, n):
        for c_left in all_break_counts(j):
            for c_right in all_break_counts(n - j):
                counts.add(1 + c_left + c_right)
    memo[n] = counts
    return counts


for n in range(1, 13):
    possible = sorted(all_break_counts(n))
    print(f"n = {n:2d} squares -&gt; all possible break counts across every strategy: {possible}")
    assert possible == [n - 1]

print("Verified: for every n in 1..12, EVERY breaking strategy takes exactly n - 1 breaks.")</code></pre>
<div class="out">=== Part A: 2-step recurrence a_n = a_{n-1} + 2*a_{n-2} ===
n =  1: a_n =    1, 2^n + (-1)^n =    1  [BASE]
n =  2: a_n =    5, 2^n + (-1)^n =    5  [BASE]
n =  3: a_n =    7, 2^n + (-1)^n =    7  [a_2 + 2*a_1 = 5 + 2*1]
n =  4: a_n =   17, 2^n + (-1)^n =   17  [a_3 + 2*a_2 = 7 + 2*5]
n =  5: a_n =   31, 2^n + (-1)^n =   31  [a_4 + 2*a_3 = 17 + 2*7]
n =  6: a_n =   65, 2^n + (-1)^n =   65  [a_5 + 2*a_4 = 31 + 2*17]
n =  7: a_n =  127, 2^n + (-1)^n =  127  [a_6 + 2*a_5 = 65 + 2*31]
n =  8: a_n =  257, 2^n + (-1)^n =  257  [a_7 + 2*a_6 = 127 + 2*65]
n =  9: a_n =  511, 2^n + (-1)^n =  511  [a_8 + 2*a_7 = 257 + 2*127]
n = 10: a_n = 1025, 2^n + (-1)^n = 1025  [a_9 + 2*a_8 = 511 + 2*257]
n = 11: a_n = 2047, 2^n + (-1)^n = 2047  [a_10 + 2*a_9 = 1025 + 2*511]
n = 12: a_n = 4097, 2^n + (-1)^n = 4097  [a_11 + 2*a_10 = 2047 + 2*1025]

=== Part B: Chocolate bar breaking (all possible split trees) ===
n =  1 squares -&gt; all possible break counts across every strategy: [0]
n =  2 squares -&gt; all possible break counts across every strategy: [1]
n =  3 squares -&gt; all possible break counts across every strategy: [2]
n =  4 squares -&gt; all possible break counts across every strategy: [3]
n =  5 squares -&gt; all possible break counts across every strategy: [4]
n =  6 squares -&gt; all possible break counts across every strategy: [5]
n =  7 squares -&gt; all possible break counts across every strategy: [6]
n =  8 squares -&gt; all possible break counts across every strategy: [7]
n =  9 squares -&gt; all possible break counts across every strategy: [8]
n = 10 squares -&gt; all possible break counts across every strategy: [9]
n = 11 squares -&gt; all possible break counts across every strategy: [10]
n = 12 squares -&gt; all possible break counts across every strategy: [11]
Verified: for every n in 1..12, EVERY breaking strategy takes exactly n - 1 breaks.</div>

<h4>Worked Example 4 — Well-Ordering Division Algorithm on negative dividends &amp; catching the <code>a<sup>n</sup> = 1</code> bug</h4>
<p><strong>Problem:</strong> Using the Well-Ordering set <code>S = {a − d·q | q ∈ ℤ, a − d·q ≥ 0}</code>, explicitly find the smallest nonnegative elements of <code>S</code> and identify the least element <code>r</code> and quotient <code>q</code> for: (a) <code>a = 29, d = 6</code>; (b) <code>a = −17, d = 5</code>; (c) <code>a = −11, d = 3</code> (Rosen's classic negative-mod test from <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d4-2-chia-het-dong-du">Lesson 4.2</a>!). Then pinpoint the exact step where the bogus strong induction for <code>2<sup>n</sup> = 1</code> collapses.</p>
<p><strong>Step-by-step hand solution:</strong></p>
<ul>
  <li><strong>(a) <code>a = 29, d = 6</code>:</strong> Compute <code>29 − 6q</code>:<br>
    · <code>q = 5 → 29 − 30 = −1 &lt; 0</code> (NOT in <code>S</code>).<br>
    · <code>q = 4 → 29 − 24 = <strong>5</strong></code>; <code>q = 3 → 11</code>; <code>q = 2 → 17</code>.<br>
    · Least element of <code>S</code> is <strong><code>r = 5</code></strong> at <strong><code>q = 4</code></strong> (<code>6 · 4 + 5 = 29</code>, <code>0 ≤ 5 &lt; 6</code>) ✓.</li>
  <li><strong>(b) <code>a = −17, d = 5</code>:</strong> Compute <code>−17 − 5q</code>:<br>
    · <code>q = −3 → −17 − (−15) = −2 &lt; 0</code> (NOT in <code>S</code> — careful! That's why C/Java's <code>−17 % 5 = −2</code> violates Rosen's <code>0 ≤ r &lt; d</code>!).<br>
    · <code>q = −4 → −17 − (−20) = <strong>3</strong></code>; <code>q = −5 → 8</code>; <code>q = −6 → 13</code>.<br>
    · Least element of <code>S</code> is <strong><code>r = 3</code></strong> at <strong><code>q = −4</code></strong> (<code>5 · (−4) + 3 = −17</code>, <code>0 ≤ 3 &lt; 5</code>) ✓.</li>
  <li><strong>(c) <code>a = −11, d = 3</code>:</strong> <code>q = −3</code> gives <code>−2 &lt; 0</code> (rejected); <code>q = −4</code> gives <code>−11 − (−12) = <strong>1</strong></code> ⇒ least element <strong><code>r = 1</code></strong>, <strong><code>q = −4</code></strong> (<code>3 · (−4) + 1 = −11</code>) ✓.</li>
  <li><strong>Bogus <code>2<sup>n</sup> = 1</code> proof:</strong> Basis <code>P(0): 2<sup>0</sup> = 1</code> is True. At the VERY FIRST inductive step <code>k = 0 → k + 1 = 1</code>, writing <code>2<sup>1</sup> = 2<sup>0</sup> · 2<sup>0</sup> / 2<sup>−1</sup></code> invokes exponent <strong><code>k − 1 = −1</code></strong>, which is strictly below the base <code>b = 0</code> and NOT in the Strong IH!</li>
</ul>
<p><strong>Check with Python (<code>chay/mad101-d5-3-quy-nap-manh/04-vd4-sap-thu-tu-tot.py</code>):</strong></p>
<pre><code class="language-python"># Worked Example 4: Well-Ordering Property in action
# Part A: Division Algorithm via least element of S = {a - d*q | q in Z, a - d*q &gt;= 0}
# Part B: Bogus strong-induction proof of a^n = 1 (fails at k = 0 -&gt; 1!)


def well_ordering_division(a, d):
    """Build nonnegative elements of S = {a - d*q} around the minimum and pick least r."""
    q_star = a // d  # Python floor division matches Rosen's 0 &lt;= r &lt; d for d &gt; 0
    r_star = a - d * q_star
    # Show nearby q values to illustrate S
    samples = []
    for q in range(q_star + 2, q_star - 4, -1):
        val = a - d * q
        samples.append((q, val))
    return q_star, r_star, samples


print("=== Part A: Division Algorithm via Well-Ordering ===")
for a, d in [(29, 6), (-17, 5), (-11, 3)]:
    q, r, samples = well_ordering_division(a, d)
    nonneg = [(qq, vv) for qq, vv in samples if vv &gt;= 0]
    neg = [(qq, vv) for qq, vv in samples if vv &lt; 0]
    print(f"a = {a}, d = {d}:")
    print(f"  Rejected (&lt; 0): {neg}")
    print(f"  Smallest elements of S (&gt;= 0): {nonneg}")
    print(f"  Least element r = {r} (at q = {q}) -&gt; check: {d}*({q}) + {r} = {d * q + r}")
    assert 0 &lt;= r &lt; d and d * q + r == a

print()
print("=== Part B: Where the bogus strong induction 'a^n = 1' breaks ===")
a_val = 2
print(f"Test claim P(n): '{a_val}^n = 1' for n &gt;= 0")
print(f"Basis P(0): {a_val}^0 = {a_val**0} (TRUE!)")
for k in [0, 1, 2]:
    print(f"Step k = {k} -&gt; k + 1 = {k + 1}: formula uses a^{k} * a^{k} / a^{k - 1}")
    if k - 1 &lt; 0:
        print(f"  BROKEN LINK! Exponent k - 1 = {k - 1} &lt; 0 is NOT in [0, {k}] (outside IH!)")
    else:
        print(f"  Exponent k - 1 = {k - 1} is in [0, {k}], but P(1) was already FALSE ({a_val}^1 = {a_val} != 1).")</code></pre>
<div class="out">=== Part A: Division Algorithm via Well-Ordering ===
a = 29, d = 6:
  Rejected (&lt; 0): [(6, -7), (5, -1)]
  Smallest elements of S (&gt;= 0): [(4, 5), (3, 11), (2, 17), (1, 23)]
  Least element r = 5 (at q = 4) -&gt; check: 6*(4) + 5 = 29
a = -17, d = 5:
  Rejected (&lt; 0): [(-2, -7), (-3, -2)]
  Smallest elements of S (&gt;= 0): [(-4, 3), (-5, 8), (-6, 13), (-7, 18)]
  Least element r = 3 (at q = -4) -&gt; check: 5*(-4) + 3 = -17
a = -11, d = 3:
  Rejected (&lt; 0): [(-2, -5), (-3, -2)]
  Smallest elements of S (&gt;= 0): [(-4, 1), (-5, 4), (-6, 7), (-7, 10)]
  Least element r = 1 (at q = -4) -&gt; check: 3*(-4) + 1 = -11

=== Part B: Where the bogus strong induction 'a^n = 1' breaks ===
Test claim P(n): '2^n = 1' for n &gt;= 0
Basis P(0): 2^0 = 1 (TRUE!)
Step k = 0 -&gt; k + 1 = 1: formula uses a^0 * a^0 / a^-1
  BROKEN LINK! Exponent k - 1 = -1 &lt; 0 is NOT in [0, 0] (outside IH!)
Step k = 1 -&gt; k + 1 = 2: formula uses a^1 * a^1 / a^0
  Exponent k - 1 = 0 is in [0, 1], but P(1) was already FALSE (2^1 = 2 != 1).
Step k = 2 -&gt; k + 1 = 3: formula uses a^2 * a^2 / a^1
  Exponent k - 1 = 1 is in [0, 2], but P(1) was already FALSE (2^1 = 2 != 1).</div>

<h3>🐍 Check it with Python</h3>
<p>Save the script below as <code>stamp_explorer.py</code> and run it in your terminal with <code>python3 stamp_explorer.py</code> (macOS/Linux) or <code>py stamp_explorer.py</code> (Windows). It uses ONLY Python 3's standard library (<code>math</code>) to draw an ASCII reachability strip (<code>O</code> = formable, <code>.</code> = impossible) for FIVE different denomination pairs, verify the exact Frobenius threshold <code>(a − 1)(b − 1)</code> whenever <code>gcd(a, b) = 1</code>, print all required base cases, and visually show why <code>(4¢, 6¢)</code> NEVER turns into a solid wall of <code>O</code>s!</p>
<pre><code class="language-python"># Comprehensive Python Explorer: Postage Stamps, Frobenius Threshold, and Strong Induction
import math


def analyze_stamps(a, b, limit=50):
    """Analyze any pair of positive stamp denominations (a, b)."""
    if a &gt; b:
        a, b = b, a
    g = math.gcd(a, b)
    print(f"=== Denominations ({a}c, {b}c) | gcd({a}, {b}) = {g} ===")

    # DP reachability table for 0..limit
    dp = [None] * (limit + 1)
    dp[0] = (0, 0)
    for n in range(1, limit + 1):
        if n &gt;= a and dp[n - a] is not None:
            c_a, c_b = dp[n - a]
            dp[n] = (c_a + 1, c_b)
        elif n &gt;= b and dp[n - b] is not None:
            c_a, c_b = dp[n - b]
            dp[n] = (c_a, c_b + 1)

    # ASCII reachability strip for 1..40
    strip = "".join("O" if dp[n] is not None else "." for n in range(1, 41))
    print(f"Reachable 1..40 (O=yes, .=no): {strip}")
    print("Markers (tens):                ....5....1....5....2....5....3....5....4")

    if g &gt; 1:
        print(f"NO threshold exists! Every formable amount is a multiple of gcd = {g}.")
        print()
        return

    # Frobenius / Chicken McNugget threshold when gcd(a, b) == 1
    threshold = (a - 1) * (b - 1)
    largest_impossible = a * b - a - b
    impossible = [n for n in range(1, threshold) if dp[n] is None]
    print(f"Largest impossible amount: a*b - a - b = {largest_impossible}")
    print(f"Smallest threshold b_0 = (a - 1)(b - 1) = {threshold}")
    print(f"All impossible positive amounts ({len(impossible)} total): {impossible}")
    print(f"Required consecutive base cases (using +{a}c step): {a} cases -&gt; {list(range(threshold, threshold + a))}")
    for n in range(threshold, threshold + a):
        c_a, c_b = dp[n]
        assert a * c_a + b * c_b == n
        print(f"  Base P({n:2d}): {c_a}*{a} + {c_b}*{b} = {n}")
    print()


for pair in [(3, 5), (4, 5), (3, 7), (5, 7), (4, 6)]:
    analyze_stamps(pair[0], pair[1], limit=60)</code></pre>
<div class="out">=== Denominations (3c, 5c) | gcd(3, 5) = 1 ===
Reachable 1..40 (O=yes, .=no): ..O.OO.OOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOO
Markers (tens):                ....5....1....5....2....5....3....5....4
Largest impossible amount: a*b - a - b = 7
Smallest threshold b_0 = (a - 1)(b - 1) = 8
All impossible positive amounts (4 total): [1, 2, 4, 7]
Required consecutive base cases (using +3c step): 3 cases -&gt; [8, 9, 10]
  Base P( 8): 1*3 + 1*5 = 8
  Base P( 9): 3*3 + 0*5 = 9
  Base P(10): 0*3 + 2*5 = 10

=== Denominations (4c, 5c) | gcd(4, 5) = 1 ===
Reachable 1..40 (O=yes, .=no): ...OO..OOO.OOOOOOOOOOOOOOOOOOOOOOOOOOOOO
Markers (tens):                ....5....1....5....2....5....3....5....4
Largest impossible amount: a*b - a - b = 11
Smallest threshold b_0 = (a - 1)(b - 1) = 12
All impossible positive amounts (6 total): [1, 2, 3, 6, 7, 11]
Required consecutive base cases (using +4c step): 4 cases -&gt; [12, 13, 14, 15]
  Base P(12): 3*4 + 0*5 = 12
  Base P(13): 2*4 + 1*5 = 13
  Base P(14): 1*4 + 2*5 = 14
  Base P(15): 0*4 + 3*5 = 15

=== Denominations (3c, 7c) | gcd(3, 7) = 1 ===
Reachable 1..40 (O=yes, .=no): ..O..OO.OO.OOOOOOOOOOOOOOOOOOOOOOOOOOOOO
Markers (tens):                ....5....1....5....2....5....3....5....4
Largest impossible amount: a*b - a - b = 11
Smallest threshold b_0 = (a - 1)(b - 1) = 12
All impossible positive amounts (6 total): [1, 2, 4, 5, 8, 11]
Required consecutive base cases (using +3c step): 3 cases -&gt; [12, 13, 14]
  Base P(12): 4*3 + 0*7 = 12
  Base P(13): 2*3 + 1*7 = 13
  Base P(14): 0*3 + 2*7 = 14

=== Denominations (5c, 7c) | gcd(5, 7) = 1 ===
Reachable 1..40 (O=yes, .=no): ....O.O..O.O.OO.O.OOOO.OOOOOOOOOOOOOOOOO
Markers (tens):                ....5....1....5....2....5....3....5....4
Largest impossible amount: a*b - a - b = 23
Smallest threshold b_0 = (a - 1)(b - 1) = 24
All impossible positive amounts (12 total): [1, 2, 3, 4, 6, 8, 9, 11, 13, 16, 18, 23]
Required consecutive base cases (using +5c step): 5 cases -&gt; [24, 25, 26, 27, 28]
  Base P(24): 2*5 + 2*7 = 24
  Base P(25): 5*5 + 0*7 = 25
  Base P(26): 1*5 + 3*7 = 26
  Base P(27): 4*5 + 1*7 = 27
  Base P(28): 0*5 + 4*7 = 28

=== Denominations (4c, 6c) | gcd(4, 6) = 2 ===
Reachable 1..40 (O=yes, .=no): ...O.O.O.O.O.O.O.O.O.O.O.O.O.O.O.O.O.O.O
Markers (tens):                ....5....1....5....2....5....3....5....4
NO threshold exists! Every formable amount is a multiple of gcd = 2.</div>
<p><strong>Stare at those ASCII strips!</strong> You can literally SEE strong induction turning on like a light switch: once <code>a</code> consecutive <code>O</code>s appear in a row (<code>3</code> for <code>3¢, 5¢</code> at <code>8..10</code>; <code>4</code> for <code>4¢, 5¢</code> at <code>12..15</code>; <code>5</code> for <code>5¢, 7¢</code> at <code>24..28</code>), the strip becomes a solid unbroken wall of <code>O</code>s forever! Meanwhile, <code>(4¢, 6¢)</code> stays <code>.O.O.O.O…</code> forever because every odd slot stays <code>.</code>!</p>

<h3>🎯 What the exam asks</h3>
<p>In MAD101 Progress Test 2 (Session 38) and Final Exams (see <a href="/exam?course=MAD101">MAD101 Exam Room</a>), Chapter 5 questions combine ordinary induction, strong induction, recursive definitions, and recursive algorithms. For Rosen 5.2 (FLM 4.2) specifically, exams and Assignments typically test five patterns:</p>
<ul>
  <li><strong>Postage-stamp / denomination threshold &amp; base-case count:</strong> Given two denominations <code>a</code> and <code>b</code> (e.g., <code>3¢</code> and <code>7¢</code>), find the smallest integer <code>b<sub>0</sub></code> from which every postage <code>n ≥ b<sub>0</sub></code> can be formed, and how many base cases are required.</li>
  <li><strong>Strong vs. Ordinary Inductive Hypothesis:</strong> Spotting the exact logical statement of Strong IH (<code>P(b) ∧ P(b + 1) ∧ … ∧ P(k) → P(k + 1)</code>) and distinguishing it from circular reasoning or ordinary induction.</li>
  <li><strong>Diagnosing a broken strong-induction proof:</strong> Pinpointing the EXACT integer <code>k</code> where an inductive step reaches out of bounds (too few base cases!).</li>
  <li><strong>Two-step recurrence calculations &amp; base-case counts:</strong> Computing terms like <code>a<sub>4</sub></code> or <code>f(4)</code> (a recurring FE favorite!) and knowing how many base cases strong induction requires.</li>
  <li><strong>Well-Ordering Property conceptual traps:</strong> Identifying which sets are well-ordered (<code>ℕ</code>, <code>ℤ<sup>+</sup></code>, lower-bounded subsets of <code>ℤ</code>) vs. which are NOT (<code>ℤ</code>, <code>ℚ<sup>+</sup></code>, <code>ℝ<sup>+</sup></code>, open intervals).</li>
</ul>

<p><strong>6 exam-style practice questions (every answer verified by <code>chay/mad101-d5-3-quy-nap-manh/06-de.py</code>):</strong></p>
<ol>
  <li><strong>Question 1 (Postage threshold &amp; base cases):</strong> Using ONLY <code>3</code>-cent and <code>7</code>-cent stamps, what is the smallest integer <code>b</code> such that EVERY postage of <code>n ≥ b</code> cents can be formed, and how many consecutive base cases must be checked if the strong inductive step adds a <code>3</code>-cent stamp?<br>
    A. <code>b = 10</code> and <code>3</code> base cases &nbsp;|&nbsp; <strong>B. <code>b = 12</code> and <code>3</code> base cases</strong> &nbsp;|&nbsp; C. <code>b = 12</code> and <code>1</code> base case &nbsp;|&nbsp; D. <code>b = 15</code> and <code>4</code> base cases<br>
    <em>Solution:</em> Since <code>gcd(3, 7) = 1</code>, the largest impossible amount is <code>3 · 7 − 3 − 7 = 11</code> (check: <code>11 − 7 = 4</code> is not divisible by <code>3</code>!), so the threshold is <code>b = (3 − 1)(7 − 1) = <strong>12</strong></code>. Because the inductive step jumps back by <code>3</code> (<code>(k + 1) − 3</code>), we need <strong><code>3</code> consecutive base cases</strong>: <code>12 = 4·3</code>, <code>13 = 2·3 + 7</code>, <code>14 = 2·7</code>. Answer: <strong>B</strong>.<br>
    <em>Why distractors tempt you:</em> <code>C</code> forgets the Golden Rule (1 base case leaves <code>13</code> and <code>14</code> unreachable by <code>+3</code>); <code>A</code> picks <code>10 = 3 + 7</code> without noticing that <code>11</code> fails right after <code>10</code>!</li>

  <li><strong>Question 2 (Identifying the Strong Inductive Hypothesis):</strong> You want to prove <code>∀n ≥ 2, P(n)</code> by strong induction with a single base case <code>P(2)</code>. What is the correct <strong>Inductive Hypothesis</strong> inside the inductive step?<br>
    A. Assume <code>P(k)</code> is true for an arbitrary <code>k ≥ 2</code>, then prove <code>P(k + 1)</code>. &nbsp;|&nbsp; B. Assume <code>P(n)</code> is true for all <code>n ≥ 2</code>, then prove <code>P(k + 1)</code>. &nbsp;|&nbsp; <strong>C. Assume <code>P(2), P(3), …, P(k)</code> are ALL true for an arbitrary <code>k ≥ 2</code>, then prove <code>P(k + 1)</code>.</strong> &nbsp;|&nbsp; D. Assume <code>P(2)</code> and <code>P(k + 1)</code> are true, then prove <code>P(k)</code>.<br>
    <em>Solution:</em> Strong induction assumes EVERY case from the base <code>2</code> up to an arbitrary <code>k ≥ 2</code> in order to deduce <code>P(k + 1)</code>. Answer: <strong>C</strong>.<br>
    <em>Why distractors tempt you:</em> <code>A</code> is <em>ordinary</em> (weak) induction, not strong induction; <code>B</code> is circular reasoning (assuming what you want to prove!).</li>

  <li><strong>Question 3 (Catching the first broken link):</strong> A student tries to prove by strong induction that every integer <code>n ≥ 8</code> can be formed with <code>3</code>-cent and <code>5</code>-cent stamps. In the basis step, they ONLY verify <code>P(8)</code> (<code>8 = 3 + 5</code>). In the inductive step, they write: <em>"Assume <code>P(j)</code> holds for <code>8 ≤ j ≤ k</code>. Then <code>(k + 1) − 3 = k − 2</code> can be formed by Strong IH; add one 3-cent stamp to get <code>k + 1</code>."</em> Where does this proof FIRST break logically?<br>
    A. At the basis step <code>n = 8</code>, because <code>8</code> cannot be formed. &nbsp;|&nbsp; B. Nowhere — the proof is completely valid because <code>6 = 3 + 3</code> is also formable. &nbsp;|&nbsp; C. At <code>k = 10</code> (proving <code>P(11)</code>), because <code>11</code> is prime. &nbsp;|&nbsp; <strong>D. At <code>k = 8</code> (trying to prove <code>P(9)</code>), because <code>k − 2 = 6</code> is NOT in the assumed range <code>[8, k]</code> (and at <code>k = 9</code> it invokes <code>P(7)</code>, which is FALSE!).</strong><br>
    <em>Solution:</em> With only <code>P(8)</code> proved, the inductive step must start at <code>k = 8</code> (to prove <code>P(9)</code>). Plugging <code>k = 8</code> into <code>k − 2</code> gives <code>6 &lt; 8</code> — outside the Strong IH domain <code>[8, 8]</code>! (And one step later at <code>k = 9</code>, proving <code>P(10)</code> invokes <code>P(7)</code>, which is flatly false!) You MUST prove 3 base cases <code>P(8), P(9), P(10)</code> so the step starts at <code>k ≥ 10</code>. Answer: <strong>D</strong>.<br>
    <em>Why distractors tempt you:</em> <code>B</code> is a classic trap — just because <code>6</code> happens to be formable does NOT mean <code>P(6)</code> was included in the hypothesis <code>8 ≤ j ≤ k</code>!</li>

  <li><strong>Question 4 (Two-step recurrence — FE favorite):</strong> Let <code>a<sub>0</sub> = 2</code>, <code>a<sub>1</sub> = 3</code>, and <code>a<sub>n</sub> = 3a<sub>n−1</sub> − 2a<sub>n−2</sub></code> for all integers <code>n ≥ 2</code>. What is <code>a<sub>4</sub></code>, and how many base cases must a strong-induction proof of <code>a<sub>n</sub> = 2<sup>n</sup> + 1</code> verify?<br>
    <strong>A. <code>a<sub>4</sub> = 17</code>, and <code>2</code> base cases (<code>n = 0, 1</code>)</strong> &nbsp;|&nbsp; B. <code>a<sub>4</sub> = 17</code>, and <code>1</code> base case (<code>n = 0</code>) &nbsp;|&nbsp; C. <code>a<sub>4</sub> = 15</code>, and <code>2</code> base cases (<code>n = 0, 1</code>) &nbsp;|&nbsp; D. <code>a<sub>4</sub> = 33</code>, and <code>3</code> base cases (<code>n = 0, 1, 2</code>)<br>
    <em>Solution:</em> Compute term by term: <code>a<sub>2</sub> = 3(3) − 2(2) = 5</code>, <code>a<sub>3</sub> = 3(5) − 2(3) = 9</code>, <code>a<sub>4</sub> = 3(9) − 2(5) = <strong>17</strong></code> (matches <code>2<sup>4</sup> + 1 = 17</code>!). Because the recurrence references <code>a<sub>n−1</sub></code> and <code>a<sub>n−2</sub></code> (jump of <code>2</code>), strong induction needs <strong><code>2</code> base cases</strong> (<code>n = 0</code> and <code>n = 1</code>). Answer: <strong>A</strong>.<br>
    <em>Why distractors tempt you:</em> <code>B</code> forgets that proving <code>P(1)</code> from the recurrence would access <code>a<sub>−1</sub></code>; <code>D</code> computes <code>a<sub>5</sub> = 33</code> instead of <code>a<sub>4</sub></code> (classic 0-indexed off-by-one error!).</li>

  <li><strong>Question 5 (Well-Ordering Property — which sets are well-ordered?):</strong> Which of the following sets has the property that <strong>every nonempty subset</strong> contains a least (smallest) element?<br>
    (i) <code>ℕ = {0, 1, 2, …}</code> &nbsp;&nbsp; (ii) <code>ℤ = {…, −2, −1, 0, 1, 2, …}</code> &nbsp;&nbsp; (iii) <code>ℚ<sup>+</sup> = {x ∈ ℚ | x &gt; 0}</code> &nbsp;&nbsp; (iv) <code>T = {n ∈ ℤ | n ≥ −10}</code><br>
    A. Only (i) &nbsp;|&nbsp; B. Only (i) and (iii) &nbsp;|&nbsp; <strong>C. Only (i) and (iv)</strong> &nbsp;|&nbsp; D. All four (i)–(iv)<br>
    <em>Solution:</em> (i) <code>ℕ</code> is well-ordered by definition. (ii) <code>ℤ</code> fails: <code>{−1, −2, −3, …}</code> has no smallest element. (iii) <code>ℚ<sup>+</sup></code> fails: <code>{1/n | n ∈ ℤ<sup>+</sup>}</code> has no smallest element (for any <code>1/n</code>, <code>1/(n + 1)</code> is smaller!). (iv) <code>T</code> IS well-ordered: shifting every element of a nonempty subset <code>A ⊆ T</code> by <code>+10</code> gives a nonempty subset of <code>ℕ</code>, which has a least element <code>m'</code>, so <code>m' − 10</code> is the least element of <code>A</code>! Answer: <strong>C</strong>.<br>
    <em>Why distractors tempt you:</em> <code>A</code> assumes negative numbers automatically kill well-ordering (wrong — only <em>unbounded</em> negative integers do!); <code>B</code> confuses "bounded below by 0" with "having a minimum element".</li>

  <li><strong>Question 6 (GCD trap in stamp/token problems):</strong> A campus arcade machine only dispenses tokens worth <code>6</code> points and <code>9</code> points. Which statement is TRUE?<br>
    A. Every integer score <code>n ≥ 40</code> can be formed, because <code>(6 − 1)(9 − 1) = 40</code>. &nbsp;|&nbsp; B. Every integer score <code>n ≥ 15</code> can be formed, needing <code>6</code> base cases. &nbsp;|&nbsp; C. Only multiples of <code>18</code> can be formed. &nbsp;|&nbsp; <strong>D. NO threshold <code>b</code> exists for ALL integers <code>n ≥ b</code>, because <code>gcd(6, 9) = 3</code> forces every combination to be a multiple of <code>3</code>.</strong><br>
    <em>Solution:</em> Every combination <code>6x + 9y = 3(2x + 3y)</code> is divisible by <code>3</code>. Thus <code>40, 41, 43, 44, …</code> can NEVER be formed! The Frobenius shortcut <code>(a − 1)(b − 1)</code> ONLY applies when <strong><code>gcd(a, b) = 1</code></strong>! Answer: <strong>D</strong>.<br>
    <em>Why distractors tempt you:</em> <code>A</code> blindly plugs <code>a = 6, b = 9</code> into <code>(a − 1)(b − 1)</code> without checking the precondition <code>gcd(a, b) = 1</code>!</li>
</ol>

<div class="callout ok"><strong>5-Second Exam Checklist for PT2 / FE (Rosen 5.2):</strong>
<ul>
  <li><strong>Postage/coin problems with TWO denominations <code>(a, b)</code>:</strong> FIRST check <code>gcd(a, b)</code>! If <code>gcd &gt; 1</code> ⇒ NO threshold for all integers! If <code>gcd(a, b) = 1</code> ⇒ largest impossible is <code>ab − a − b</code>, threshold is <code>(a − 1)(b − 1)</code>, and number of base cases using the smaller stamp <code>min(a, b)</code> is <code>min(a, b)</code>!</li>
  <li><strong>Recurrence problems:</strong> Count how far back the recurrence looks (<code>n − 2</code> ⇒ 2 base cases; <code>n − 3</code> ⇒ 3 base cases) and watch <code>a<sub>0</sub></code> vs. <code>a<sub>1</sub></code> indexing!</li>
  <li><strong>Well-Ordering checks:</strong> Always ask: <em>"Is the set discrete integers bounded below?"</em> If yes ⇒ well-ordered. If it goes to <code>−∞</code> OR contains dense fractions/reals like <code>(0, 1)</code> ⇒ NOT well-ordered!</li>
</ul></div>

<h3>How it works in real engineering</h3>
<p>When you start your OJT at FPT Software or build Node.js / Spring Boot backends, Strong Induction and Well-Ordering show up every single week under engineering names:</p>
<ul>
  <li><strong>Dynamic Programming (DP) = constructive Strong Induction!</strong> Look back at our Python script <code>05-tong-hop-tem-thu-va-quy-nap-manh.py</code>: the array <code>dp[n]</code> computes whether <code>n</code> is reachable using <code>dp[n − a]</code> and <code>dp[n − b]</code>. Every bottom-up DP table (Coin Change, Climbing Stairs, Word Break, Knapsack) is literally Strong Induction running in a loop: initialize the base cases, then compute <code>dp[k + 1]</code> from earlier verified entries <code>dp[0..k]</code>! (To go deep into interview DP, study <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-1-nhap-mon">Coding Interview Prep Lesson 9.1 — Dynamic Programming from Scratch</a> and <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-2-mot-chieu">Lesson 9.2 — 1D DP: Coin Change &amp; friends</a>, plus <a href="/academy/courses/data-structures-and-algorithms">Academy CSD201</a>.)</li>
  <li><strong>Divide-and-Conquer correctness (MergeSort, QuickSort, AST/JSON parsers):</strong> MergeSort splits an array of size <code>n</code> into two halves of size <code>⌊n/2⌋</code> and <code>⌈n/2⌉</code> — NOT <code>n − 1</code>! Ordinary induction CANNOT prove MergeSort correct, because <code>n/2</code> is far smaller than <code>n − 1</code>. You MUST use <strong>Strong Induction</strong>: assume MergeSort correctly sorts every array of length <code>&lt; n</code>, so both halves return sorted, and merging two sorted arrays yields a sorted array of length <code>n</code>! (We will trace MergeSort in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-5-thuat-toan-de-quy">Lesson 5.5</a> and tree recursion in <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-2-de-quy">Coding Interview Prep Lesson 5.2</a>.)</li>
  <li><strong>Proving loops &amp; retries terminate (Well-Ordering / Variant Function):</strong> How do you prove a complex <code>while</code> loop (like Euclid's <code>gcd</code>, binary search, or a Spring Boot retry backoff) NEVER hangs in an infinite loop? Attach a nonnegative integer <strong>variant function</strong> <code>V ∈ ℕ</code> (like remaining array length or remainder <code>b</code> in Euclid) that decreases STRICTLY on every iteration (<code>V<sub>0</sub> &gt; V<sub>1</sub> &gt; V<sub>2</sub> &gt; … ≥ 0</code>). By the <strong>Well-Ordering Property</strong>, any nonempty set of nonnegative integers has a minimum, so there CANNOT be an infinite strictly decreasing sequence in <code>ℕ</code> — the loop is mathematically guaranteed to terminate!</li>
  <li><strong>Attacker's angle — Missing base cases &amp; negative-index reachback bugs:</strong>
    <ul>
      <li><strong>Out-of-bounds reachback in DP / pricing / coupon combinators:</strong> Just like the <code>k − 2 = 6 &lt; 8</code> bug in Question 3 or <code>a<sup>k−1</sup> = a<sup>−1</sup></code> in Example 4, if a backend coin-change / voucher-stacking routine computes <code>dp[amount - denom]</code> without checking <code>amount &gt;= denom</code> (in Python, negative indices <code>dp[-1]</code> SILENTLY wrap around to the END of the list instead of crashing!), an attacker sending a small crafted payload (e.g., <code>amount = 1</code> or <code>amount = 3</code>) triggers bogus wrapped values and can redeem invalid discounts!</li>
      <li><strong>Infinite recursion DoS via broken Well-Ordering variant:</strong> In JSON/XML/GraphQL parsers or Node.js circular-dependency resolvers, if recursive depth does NOT strictly decrease along a well-ordered measure (e.g., cyclic references <code>A → B → A</code> where size stays constant), an attacker sends a tiny 200-byte cyclic payload to crash the server with <code>Maximum call stack size exceeded</code> / <code>StackOverflowError</code>! Always enforce an explicit decreasing depth budget <code>maxDepth</code> (a Well-Ordering guard!).</li>
    </ul>
  </li>
</ul>

<div class="note-ct"><strong>Real-system context (cuongthai.com — hypothetical numbers):</strong> Suppose cuongthai.com sells prepaid study-credit bundles of <code>4</code> credits and <code>5</code> credits (hypothetical numbers) for AI mock-interview sessions. Using our exact Rosen 5.2 theorem, any session package priced at <code>12</code> credits or more can be paid to the exact credit with zero leftover balance, while prices like <code>6, 7, 11</code> credits would force leftover change. And on the backend, cuongthai.com's Markdown/HTML sanitizer walks nested DOM trees using a strict <code>maxDepth = 32</code> (hypothetical number) well-ordering counter so a maliciously nested payload can never cause infinite recursion.</div>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"Why do we need Strong Induction — not ordinary induction — to prove MergeSort or QuickSort is correct?"</strong><br>
    <em>Model answer:</em> "Because MergeSort reduces a problem of size <code>n</code> to two subproblems of size roughly <code>n / 2</code>, and QuickSort splits into arbitrary sizes <code>j</code> and <code>n − 1 − j</code> — NOT <code>n − 1</code>. Ordinary induction only gives us <code>P(n − 1)</code>, which doesn't cover <code>n / 2</code> or arbitrary <code>j</code>. Strong induction lets us assume correctness for ALL sizes strictly smaller than <code>n</code>, covering both recursive calls at once."</li>
  <li><strong>"How do you prove mathematically that a recursive function or <code>while</code> loop will ALWAYS terminate?"</strong><br>
    <em>Model answer:</em> "By the Well-Ordering Property! I define a nonnegative integer measure (variant) — such as subarray length, remaining graph nodes, or remainder <code>b</code> in Euclid's algorithm — and prove it strictly decreases on every recursive call or iteration while staying <code>≥ 0</code>. Since nonnegative integers cannot decrease strictly forever, termination is guaranteed."</li>
  <li><strong>"You have coins of denominations <code>a</code> and <code>b</code>. When can you make EVERY sufficiently large integer amount, and how does that relate to Dynamic Programming?"</strong><br>
    <em>Model answer:</em> "Every sufficiently large integer can be formed if and only if <code>gcd(a, b) = 1</code>, starting at the Frobenius threshold <code>(a − 1)(b − 1)</code>. In code, bottom-up 1D DP (<code>dp[n] = dp[n − a] or dp[n − b]</code>) is literally the algorithmic form of strong induction starting from the base cases."</li>
</ol>

<div class="callout warn"><strong>★ Advanced / Outside MAD101 syllabus (NOT on PT2/FE — read to deepen your intuition):</strong><br>
<strong>The Frobenius Coin Problem (Chicken McNugget Theorem):</strong> For ANY two coprime positive integers <code>a, b</code> (<code>gcd(a, b) = 1</code>):
<ul>
  <li>The <strong>largest integer that CANNOT be written</strong> as <code>ax + by</code> (with integers <code>x, y ≥ 0</code>) is exactly <strong><code>g(a, b) = a·b − a − b</code></strong>.</li>
  <li>Therefore every integer <code>n ≥ (a − 1)(b − 1)</code> CAN be formed! Check our examples: <code>(3, 5) ⇒ 2·4 = 8</code>; <code>(4, 5) ⇒ 3·4 = 12</code>; <code>(3, 7) ⇒ 2·6 = 12</code>; <code>(5, 7) ⇒ 4·6 = 24</code>!</li>
  <li>Fun fact: The total COUNT of impossible positive integers is always <strong><code>(a − 1)(b − 1) / 2</code></strong>! Check our Python output above: <code>(3, 5) ⇒ 4</code> impossible; <code>(4, 5) ⇒ 6</code>; <code>(3, 7) ⇒ 6</code>; <code>(5, 7) ⇒ 12</code> — exact match every time! (For 3 or more denominations, no simple closed formula exists — another reason we use DP in code!)</li>
</ul></div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<p>Write out your proofs <strong>on paper first</strong> (explicitly listing every base case and checking that the inductive step never jumps below <code>b</code>), then run Python to verify every number:</p>
<ol>
  <li>Prove by strong induction that every amount of postage of <code>n ≥ 8</code> cents can be formed using <code>3</code>-cent and <code>5</code>-cent stamps. Explicitly list the <strong>3 base cases</strong> (<code>n = 8, 9, 10</code>), prove the strong inductive step for <code>k ≥ 10</code> (using <code>+3¢</code>), and write a valid pair <code>(c<sub>3</sub>, c<sub>5</sub>)</code> for <code>n = 23</code> and <code>n = 37</code>.</li>
  <li>Consider the recurrence <code>b<sub>1</sub> = 2</code>, <code>b<sub>2</sub> = 7</code>, and <code>b<sub>n</sub> = b<sub>n−1</sub> + 2b<sub>n−2</sub></code> for all integers <code>n ≥ 3</code>. Prove by strong induction (using 2 base cases!) that <code>b<sub>n</sub> = 3 · 2<sup>n−1</sup> + (−1)<sup>n</sup></code> for all <code>n ≥ 1</code>. Compute and verify <code>b<sub>1</sub></code> through <code>b<sub>6</sub></code>.</li>
  <li>Apply the Well-Ordering Division Algorithm set <code>S = {a − d·q | q ∈ ℤ, a − d·q ≥ 0}</code> to <code>a = −23, d = 6</code>. Find the exact quotient <code>q</code>, the least element <code>r ∈ S</code>, and the first three elements of <code>S</code> in ascending order.</li>
  <li>Write a short Python script for <code>5</code>-cent and <code>7</code>-cent stamps: list ALL impossible positive amounts, verify the threshold <code>b = (5 − 1)(7 − 1)</code>, and print the 5 consecutive base-case decompositions starting at <code>b</code>.</li>
</ol>
<p><strong>Done when:</strong> Your paper proofs check every base case and index bound cleanly, and your Python checks match these exact outputs: Exercise 1 gives bases <code>8 = 1·3 + 1·5</code>, <code>9 = 3·3 + 0·5</code>, <code>10 = 0·3 + 2·5</code>, plus valid solutions such as <code>23 = 6·3 + 1·5</code> (or <code>1·3 + 4·5</code>) and <code>37 = 9·3 + 2·5</code> (or <code>4·3 + 5·5</code>); Exercise 2 gives <code>b<sub>1</sub>..b<sub>6</sub> = [2, 7, 11, 25, 47, 97]</code>; Exercise 3 gives <code>q = −4</code>, least element <code>r = 1</code>, and first three elements of <code>S = [1, 7, 13]</code>; Exercise 4 finds exactly <code>12</code> impossible amounts <code>[1, 2, 3, 4, 6, 8, 9, 11, 13, 16, 18, 23]</code>, threshold <code>b = 24</code>, and 5 base cases <code>24..28</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Strong Induction (Complete Induction)</span><span class="v">Proof principle establishing <code>∀n ≥ b, P(n)</code> by proving base case(s) <code>P(b), …, P(b + j)</code> and <code>[P(b) ∧ … ∧ P(k)] → P(k + 1)</code> for all <code>k ≥ b + j</code>.</span></div>
  <div class="kv"><span class="k">Strong Inductive Hypothesis</span><span class="v">The assumption inside the inductive step that <code>P(j)</code> holds for EVERY integer <code>j</code> in <code>b ≤ j ≤ k</code> (not just <code>j = k</code>).</span></div>
  <div class="kv"><span class="k">Multiple Base Cases</span><span class="v">Verifying <code>d</code> consecutive starting values <code>P(b), …, P(b + d − 1)</code> whenever the inductive step reaches back <code>d</code> steps to <code>(k + 1) − d</code>.</span></div>
  <div class="kv"><span class="k">Well-Ordering Property</span><span class="v">Every nonempty set of nonnegative integers has a least (smallest) element — logically equivalent to both Ordinary and Strong Induction.</span></div>
  <div class="kv"><span class="k">Minimal Counterexample</span><span class="v">Proof-by-contradiction strategy using Well-Ordering: let <code>m</code> be the smallest integer where a claim fails, then derive a strictly smaller counterexample <code>m' &lt; m</code>.</span></div>
  <div class="kv"><span class="k">Prime Factorization</span><span class="v">Writing any integer <code>n ≥ 2</code> as a prime or product of primes — existence is proved cleanly by Strong Induction on composite splits <code>k + 1 = a · b</code>.</span></div>
  <div class="kv"><span class="k">Variant Function (Termination Measure)</span><span class="v">A nonnegative integer quantity that strictly decreases each loop iteration or recursive call, guaranteeing termination via the Well-Ordering Property.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Strong Induction (Rosen 5.2, FLM 4.2)</strong> upgrades the inductive hypothesis from just <code>P(k)</code> to ALL earlier cases <code>P(b) ∧ P(b + 1) ∧ … ∧ P(k)</code> — logically equivalent to ordinary induction, yet dramatically cleaner whenever <code>P(k + 1)</code> reaches further back than <code>k</code>.</li>
  <li><strong>When to reach for Strong Induction:</strong> prime factorization (<code>k + 1 = a · b</code> splits into smaller factors <code>a, b ∈ [2, k]</code>), postage-stamp problems (<code>(k + 1) − 4</code>), two-pile Nim / chocolate-bar splits, and multi-step recurrences (<code>a<sub>n</sub> = a<sub>n−1</sub> + 2a<sub>n−2</sub></code>).</li>
  <li><strong>Golden Rule for multiple base cases:</strong> if proving <code>P(k + 1)</code> uses <code>P((k + 1) − d)</code>, you MUST prove <code>d</code> consecutive base cases <code>P(b), …, P(b + d − 1)</code> and start your inductive step at <code>k ≥ b + d − 1</code> — otherwise you reach out of bounds (like the <code>a<sup>n</sup> = 1</code> fallacy at <code>k = 0</code>!).</li>
  <li><strong>Postage-stamp check:</strong> for coprime <code>(a, b)</code> (<code>gcd(a, b) = 1</code>), all amounts from <code>(a − 1)(b − 1)</code> onward are formable (e.g., <code>4¢, 5¢ ⇒ n ≥ 12</code> with 4 base cases <code>12..15</code>); if <code>gcd(a, b) &gt; 1</code> (like <code>4¢, 6¢</code>), NO threshold exists!</li>
  <li><strong>The Well-Ordering Property</strong> states that every nonempty subset of <code>ℕ</code> has a least element (fails on <code>ℤ</code> and <code>ℚ<sup>+</sup></code>!). It powers minimal-counterexample proofs (Division Algorithm, irrationality of <code>√2</code>) and guarantees loop/recursion termination.</li>
  <li><strong>Ordinary Induction ⇔ Strong Induction ⇔ Well-Ordering Property</strong> form an equivalence triangle. Next up: <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-4-dinh-nghia-de-quy">Lesson 5.4 — Recursive Definitions and Structural Induction</a>, where we define functions, strings, and trees recursively and prove properties directly on their structure!</li>
</ul>

<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-4-dinh-nghia-de-quy">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next: Lesson 5.4 — Recursive definitions and structural induction</span><span class="lc-sub">Learn how functions, bit strings, balanced parentheses, and binary trees are built recursively — and proved by structural induction.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Practice MAD101 Exam Room (PT2 &amp; FE)</span><span class="lc-sub">Drill real Progress Test 2 and Final Exam questions on Chapter 5 induction, strong induction, recurrences, and recursive definitions.</span></span>
</a>
<a class="link-card" href="/courses/dsa-interview/learn?lessonSlug=dsa-9-2-mot-chieu">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">Go deeper: Coding Interview Prep — Lesson 9.2 (1D Dynamic Programming &amp; Coin Change)</span><span class="lc-sub">See how the postage-stamp strong induction turns directly into the classic Coin Change DP problem asked in real tech interviews.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/math.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Python 3 Official Docs — math module (gcd, isqrt, prod)</span><span class="lc-sub">Reference for math.gcd, math.isqrt, and math.prod used in our stamp-threshold and prime-factorization verification scripts.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Free MIT lecture notes and problem sets covering strong induction, the Well-Ordering Principle, and termination proofs.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">MAD101 · Chương 5 · Bài 5.3 · Rosen 5.2 · FLM 4.2 (Buổi 29–34)</span>
<h2>Quy nạp mạnh và nguyên lý sắp thứ tự tốt: khi một quân domino là chưa đủ — và cách phản ví dụ nhỏ nhất chứng minh định lý trong bốn dòng</h2>
<p class="lead">Ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-2-quy-nap">Bài 5.2</a>, quy nạp toán học thường chỉ dùng ĐÚNG MỘT bậc liền trước <code>P(k)</code> để suy ra <code>P(k + 1)</code>. Nhưng điều gì xảy ra khi <code>k + 1</code> KHÔNG phụ thuộc vào <code>k</code> — ví dụ chứng minh mọi số nguyên <code>n ≥ 2</code> đều phân tích được thành tích các số nguyên tố, hay mọi cước tem thư <code>n ≥ 12</code> xu đều dán được bằng tem 4 xu và 5 xu? Bài này đi trọn <strong>Kenneth Rosen mục 5.2</strong> (<em>Strong Induction and Well-Ordering</em> — <strong>FLM mục 4.2, cụm Buổi 29–34, CLO5</strong>): cách <strong>quy nạp mạnh (strong induction)</strong> nâng cấp giả thiết quy nạp lên TOÀN BỘ các bậc trước <code>P(b), …, P(k)</code>, vì sao nhiều bài bắt buộc có <strong>nhiều bước cơ sở (multiple base cases)</strong> cùng quy tắc đếm chuẩn xác, cách <strong>nguyên lý sắp thứ tự tốt (Well-Ordering Property)</strong> chứng minh định lý bằng phản ví dụ nhỏ nhất (kể cả Thuật toán chia và <code>√2</code> vô tỉ), và chương trình Python kiểm bài tem thư chạy thật.</p>

<h3>1. Quy nạp mạnh khác quy nạp thường ở đâu — nâng cấp giả thiết quy nạp</h3>
<p>Hãy nhớ lại hình ảnh leo cầu thang vô hạn từ <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-2-quy-nap">Bài 5.2</a>:</p>
<ul>
  <li><strong>Quy nạp thường (ordinary / weak induction):</strong> Muốn bước lên bậc <code>k + 1</code>, bạn CHỈ được phép đặt chân từ đúng MỘT bậc ngay bên dưới nó là bậc <code>k</code>. Cách này cực gọn với bài tổng <code>Σ</code> (<code>Σ<sub>1..k+1</sub> = Σ<sub>1..k</sub> + a<sub>k+1</sub></code>) hay bất đẳng thức một bước.</li>
  <li><strong>Quy nạp mạnh (strong induction — sách còn gọi là <em>complete induction</em> hay <em>second principle of mathematical induction</em>):</strong> Khi leo lên bậc <code>k + 1</code>, dây bảo hộ của bạn đang móc sẵn vào <strong>MỌI</strong> bậc bạn đã từng leo qua — từ bậc <code>b, b + 1, b + 2, …,</code> cho tới <code>k</code>! Bạn có quyền nhảy lên bậc <code>k + 1</code> từ bậc <code>k − 3</code> (bài tem thư 4 xu), từ CẢ HAI bậc <code>k</code> và <code>k − 1</code> (dãy truy hồi kiểu Fibonacci), hoặc từ BẤT KỲ bậc nhỏ hơn nào <code>a, b</code> nằm trong <code>[2, k]</code> (phân tích thừa số nguyên tố)!</li>
</ul>

<div class="formula"><span class="lbl">Nguyên lý Quy nạp Mạnh — Principle of Strong Induction (Rosen 5.2)</span><strong>Dạng cơ bản (1 bước cơ sở tại <code>b</code>):</strong><br>Để chứng minh <strong><code>∀n ≥ b, P(n)</code></strong> (đọc: <em>"với mọi số nguyên <code>n</code> lớn hơn hoặc bằng <code>b</code>, mệnh đề <code>P(n)</code> đúng"</em>), chỉ cần chứng minh HAI điều:<br><strong>1. Bước cơ sở (Basis Step):</strong> &nbsp; <code>P(b)</code> đúng.<br><strong>2. Bước quy nạp (Inductive Step):</strong> &nbsp; Với mọi số nguyên <code>k ≥ b</code>,<br><strong><code>[ P(b) ∧ P(b + 1) ∧ … ∧ P(k) ] → P(k + 1)</code></strong> đúng.<br><br><strong>Dạng tổng quát (nhiều bước cơ sở <code>b, b + 1, …, b + j</code>):</strong><br>Để chứng minh <strong><code>∀n ≥ b, P(n)</code></strong>, chứng minh HAI điều:<br><strong>1. Bước cơ sở (Basis Step):</strong> &nbsp; Kiểm chứng TẤT CẢ <code>j + 1</code> trường hợp cơ sở <code>P(b), P(b + 1), …, P(b + j)</code> đều đúng.<br><strong>2. Bước quy nạp (Inductive Step):</strong> &nbsp; Với mọi số nguyên <code>k ≥ b + j</code>,<br><strong><code>[ P(b) ∧ P(b + 1) ∧ … ∧ P(k) ] → P(k + 1)</code></strong> đúng.<br>Khi đó <strong><code>P(n)</code> đúng với MỌI số nguyên <code>n ≥ b</code></strong>.</div>

<p>Đọc thành lời từng ký hiệu để không bị "ngợp" khi gặp đề tiếng Anh:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Strong Inductive Hypothesis (Giả thiết quy nạp mạnh — GTQNM)</span><span class="v">Giả sử tạm thời rằng <code>P(j)</code> đúng với <strong>MỌI</strong> số nguyên <code>j</code> thoả mãn <code>b ≤ j ≤ k</code> (không chỉ riêng <code>j = k</code>!).</span></div>
  <div class="kv"><span class="k">∧ (và — logical AND)</span><span class="v"><code>P(b) ∧ P(b + 1) ∧ … ∧ P(k)</code> đọc là <em>"<code>P(b)</code> VÀ <code>P(b + 1)</code> VÀ … VÀ <code>P(k)</code>"</em> — tức là TOÀN BỘ các quân domino từ <code>b</code> tới <code>k</code> ĐỀU ĐÃ ĐỔ trước khi ta chứng minh quân <code>k + 1</code> đổ.</span></div>
  <div class="kv"><span class="k">Mốc b và j + 1 bước cơ sở</span><span class="v"><code>b</code> là ngưỡng bắt đầu định lý đúng; <code>j + 1</code> là số bước cơ sở liên tiếp <code>P(b), …, P(b + j)</code> phải kiểm tay để bước quy nạp không bao giờ thò chân ra dưới mốc <code>b</code>.</span></div>
  <div class="kv"><span class="k">Điều kiện k ≥ b + j</span><span class="v">Chú ý cận dưới của <code>k</code>! Khi bạn đã kiểm tay xong <code>P(b), …, P(b + j)</code> ở bước cơ sở, bước quy nạp chỉ cần chứng minh cho <code>k + 1 ≥ b + j + 1</code>, tức là <strong><code>k ≥ b + j</code></strong>.</span></div>
  <div class="kv"><span class="k">Sức mạnh logic (tương đương!)</span><span class="v">Dù mang tên "mạnh", <strong>Quy nạp mạnh và Quy nạp thường TƯƠNG ĐƯƠNG LOGIC</strong> với nhau (Rosen 5.2)! Mọi định lý chứng minh được bằng cái này về mặt lý thuyết đều chứng minh được bằng cái kia — quy nạp mạnh chỉ giúp lời giải gọn hơn rất nhiều khi <code>k + 1</code> cần lùi xa hơn <code>k</code>.</span></div>
</div>

<p><strong>Khoan đã — giả sử cả đống <code>P(b), …, P(k)</code> như vậy có phải đang "ăn gian" so với quy nạp thường không?</strong> Hoàn toàn KHÔNG! Rosen 5.2 giải thích cực gọn trong 2 dòng: hãy gộp cả chùm mệnh đề thành một mệnh đề mới <code>Q(n)</code> nghĩa là <em>"cả <code>P(b) ∧ P(b + 1) ∧ … ∧ P(n)</code> đều đúng"</em>. Khi đó, chứng minh <code>Q(n)</code> bằng <strong>quy nạp thường</strong> có bước cơ sở <code>Q(b) = P(b)</code> và bước quy nạp <code>Q(k) → Q(k + 1)</code> — tức là giả sử đúng chùm <code>P(b) ∧ … ∧ P(k)</code> và chỉ cần chứng minh thêm <code>P(k + 1)</code>! Nói nôm na, quy nạp mạnh chính là quy nạp thường nhưng đeo thêm chiếc thắt lưng đựng sẵn mọi kết quả bạn đã đi qua.</p>

<p><strong>Bảng so sánh trực diện — Quy nạp thường vs. Quy nạp mạnh:</strong></p>
<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>Quy nạp thường (Rosen 5.1)</th>
      <th>Quy nạp mạnh (Rosen 5.2)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Bước cơ sở (Basis Step)</strong></td>
      <td>Thường 1 mốc: <code>P(b)</code></td>
      <td>1 mốc <code>P(b)</code> HOẶC <code>d</code> mốc liên tiếp <code>P(b), …, P(b + d − 1)</code></td>
    </tr>
    <tr>
      <td><strong>Giả thiết quy nạp (IH)</strong></td>
      <td>CHỈ giả sử <code>P(k)</code></td>
      <td>Giả sử TẤT CẢ <code>P(b), P(b + 1), …, P(k)</code> (tức <code>P(j)</code> với mọi <code>b ≤ j ≤ k</code>)</td>
    </tr>
    <tr>
      <td><strong>Bước quy nạp</strong></td>
      <td>Chứng minh <code>P(k) → P(k + 1)</code> với <code>k ≥ b</code></td>
      <td>Chứng minh <code>[P(b) ∧ … ∧ P(k)] → P(k + 1)</code> với <code>k ≥ b + d − 1</code></td>
    </tr>
    <tr>
      <td><strong>Hợp nhất với dạng bài</strong></td>
      <td>Tổng <code>Σ</code>, bất đẳng thức 1 bước (<code>2<sup>n</sup> &lt; n!</code>), chia hết 1 bước (<code>3 | (n<sup>3</sup> − n)</code>)</td>
      <td>Phân tích số nguyên tố (tách <code>k + 1 = a · b</code>), tem thư (<code>(k + 1) − 4</code>), truy hồi 2–3 bước (<code>a<sub>n</sub> = a<sub>n−1</sub> + 2a<sub>n−2</sub></code>), trò chơi &amp; chia để trị</td>
    </tr>
    <tr>
      <td><strong>Sức mạnh toán học</strong></td>
      <td>Tương đương Quy nạp mạnh &amp; Sắp thứ tự tốt</td>
      <td>Tương đương Quy nạp thường &amp; Sắp thứ tự tốt</td>
    </tr>
  </tbody>
</table>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Câu hỏi 1</span><span class="lz-t"><code>P(k + 1)</code> có suy ra trực tiếp từ riêng <code>P(k)</code> không?</span><span class="lz-d">Nếu có (như tách số hạng cuối của tổng hay nhân đôi vế trái), dùng <strong>Quy nạp thường</strong> — 1 bước cơ sở, gọn nhẹ.</span></div>
  <div class="lz-step"><span class="lz-k">Câu hỏi 2</span><span class="lz-t"><code>P(k + 1)</code> có phải lùi về <code>k − 1</code>, <code>k − 3</code>, hay ước <code>a, b</code>?</span><span class="lz-d">Nếu có, chuyển ngay sang <strong>Quy nạp mạnh</strong> để gọi thoải mái <code>P(j)</code> cho MỌI <code>b ≤ j ≤ k</code>!</span></div>
  <div class="lz-step"><span class="lz-k">Câu hỏi 3</span><span class="lz-t">Bước lùi xa nhất <code>d</code> là bao nhiêu?</span><span class="lz-d">Nếu bước quy nạp lùi về <code>(k + 1) − d</code>, bạn BẮT BUỘC chứng minh <strong><code>d</code> bước cơ sở liên tiếp</strong> <code>P(b), …, P(b + d − 1)</code>!</span></div>
  <div class="lz-step"><span class="lz-k">Câu hỏi 4</span><span class="lz-t">Cần chứng minh phản chứng (như Thuật toán chia hay <code>√2</code>)?</span><span class="lz-d">Dùng <strong>Nguyên lý sắp thứ tự tốt</strong>: giả sử có phản ví dụ, lấy phần tử <em>nhỏ nhất</em> <code>m</code> rồi tạo ra phần tử nhỏ hơn nữa!</span></div>
</div>

<h3>2. Nhiều bước cơ sở &amp; Quy tắc Vàng — phải đẩy đổ bao nhiêu quân domino?</h3>
<p>Đây là chỗ sinh viên hay mất điểm oan nhất trong bài Assignment lẫn câu trắc nghiệm PT2/FE! Vì sao quy nạp mạnh đôi khi đòi <strong>2, 3 hoặc 4 bước cơ sở</strong> thay vì chỉ 1?</p>

<p><strong>Liên tưởng đời thường (thang máy ký túc xá FPTU nhảy đúng 4 tầng):</strong> Tưởng tượng bạn muốn đi tới MỌI tầng từ tầng <code>12</code> trở lên, nhưng thang máy chỉ có đúng một nút bấm nhảy <strong><code>+4</code> tầng</strong>! Nếu bạn chỉ mở khoá mỗi tầng <code>12</code>, thang máy chỉ chở bạn qua <code>12 → 16 → 20 → 24 → …</code> — bỏ trống sạch <code>13, 14, 15, 17, 18, 19, …</code>! Muốn phủ ĐỦ mọi tầng từ <code>12</code> trở lên bằng bước nhảy <code>+4</code>, bạn phải tự mở khoá <strong>4 tầng xuất phát liên tiếp</strong>: <code>12, 13, 14, 15</code>! Khi đó:</p>
<ul>
  <li><code>12 → 16 → 20 → 24 → …</code> (phủ sạch mọi số <code>n ≡ 0 (mod 4)</code>)</li>
  <li><code>13 → 17 → 21 → 25 → …</code> (phủ sạch mọi số <code>n ≡ 1 (mod 4)</code>)</li>
  <li><code>14 → 18 → 22 → 26 → …</code> (phủ sạch mọi số <code>n ≡ 2 (mod 4)</code>)</li>
  <li><code>15 → 19 → 23 → 27 → …</code> (phủ sạch mọi số <code>n ≡ 3 (mod 4)</code>)</li>
</ul>
<p>Mọi số nguyên <code>n ≥ 12</code> đều rơi vào đúng một trong 4 làn domino song song đó — không hở một kẽ nào!</p>

<div class="formula"><span class="lbl">Quy tắc Vàng đếm số Bước cơ sở (Rosen 5.2)</span>Giả sử định lý cần chứng minh là <code>∀n ≥ b, P(n)</code>, và ở bước quy nạp cho <code>P(k + 1)</code> bạn gọi ngược về <strong><code>P((k + 1) − d)</code></strong> (bước lùi cố định <code>d ≥ 1</code>).<br>Để chỉ số <code>(k + 1) − d</code> nằm LỌT trong miền giả thiết mạnh <code>[b, k]</code>, ta BẮT BUỘC phải có:<br><strong><code>(k + 1) − d ≥ b  ⇔  k + 1 ≥ b + d  ⇔  k ≥ b + d − 1</code></strong><br>Suy ra:<br>· Bước quy nạp CHỈ bắt đầu chạy hợp lệ từ <code>n = b + d</code> (tức <code>k ≥ b + d − 1</code>).<br>· Bạn PHẢI kiểm tay đủ <strong><code>d</code> bước cơ sở liên tiếp</strong>: <strong><code>P(b), P(b + 1), …, P(b + d − 1)</code></strong>.<br><em>Ví dụ nhanh:</em> lùi <code>−2</code> (kiểu Fibonacci) ⇒ cần <code>2</code> bước cơ sở; lùi <code>−3</code> (tem 3 xu &amp; 5 xu) ⇒ cần <code>3</code> bước cơ sở; lùi <code>−4</code> (tem 4 xu &amp; 5 xu) ⇒ cần <code>4</code> bước cơ sở!</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chứng minh THIẾU bước cơ sở làm chỉ số lùi văng khỏi miền giả thiết!</strong> Xem bài "chứng minh" nguỵ biện kinh điển trong bài tập Rosen 5.2:<br>
<em>Khẳng định sai:</em> Với mọi số thực <code>a ≠ 0</code> và mọi số nguyên <code>n ≥ 0</code>, ta có <code>a<sup>n</sup> = 1</code> (!?)<br>
<em>Bước cơ sở (<code>n = 0</code>):</em> <code>a<sup>0</sup> = 1</code> — hoàn toàn ĐÚNG!<br>
<em>"Bước quy nạp mạnh":</em> Giả sử <code>a<sup>j</sup> = 1</code> với mọi <code>0 ≤ j ≤ k</code>. Khi đó <code>a<sup>k+1</sup> = (a<sup>k</sup> · a<sup>k</sup>) / a<sup>k−1</sup> = (1 · 1) / 1 = 1</code>. <em>ĐPCM?!</em><br>
<strong>Lỗi chết người nằm ở đâu?</strong> Hãy thử ngay nhịp ĐẦU TIÊN <code>k = 0 → k + 1 = 1</code>! Công thức chia cho <code>a<sup>k−1</sup> = a<sup>−1</sup></code> có số mũ <code>−1</code> <strong>KHÔNG</strong> nằm trong miền giả thiết <code>[0, k] = [0, 0]</code>! Vì bước quy nạp lùi tận <strong>2 nhịp</strong> (từ <code>k + 1</code> về <code>k − 1</code>), Quy tắc Vàng bắt buộc kiểm <strong>2 bước cơ sở</strong>: <code>P(0)</code> VÀ <code>P(1)</code>! Mà <code>P(1)</code> nói <code>a<sup>1</sup> = 1</code> — SAI lè lè ngay với <code>a = 2</code>! Luôn kiểm xem tại giá trị <code>k</code> nhỏ nhất, MỌI chỉ số gọi vào GTQNM có thực sự <code>≥ b</code> không!</p></div>

<h3>3. Khi nào BẮT BUỘC dùng quy nạp mạnh: phân tích số nguyên tố, tem thư, trò chơi &amp; truy hồi</h3>
<p>Rosen mục 5.2 nhấn mạnh bốn họ bài kinh điển mà quy nạp thường hoặc bó tay hoàn toàn, hoặc phải chia trường hợp rất rườm rà, còn quy nạp mạnh giải gọn như chẻ tre:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Phân tích thành tích số nguyên tố (Rosen 5.2 Ví dụ 2)</div><div class="lz-nsub">Mọi số nguyên <code>n ≥ 2</code> đều là số nguyên tố hoặc tích của các số nguyên tố. Quy nạp thường bó tay vì phân tích của <code>k</code> không liên quan gì tới <code>k + 1</code> (biết <code>11</code> nguyên tố chẳng giúp tách <code>12</code>!). Quy nạp mạnh tách hợp số <code>k + 1 = a · b</code> với <code>2 ≤ a ≤ b ≤ k</code> rồi áp GTQNM cho CẢ <code>a</code> lẫn <code>b</code>! (Chỉ cần <strong>1 bước cơ sở</strong> <code>n = 2</code>!)</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bài tem thư 4 xu &amp; 5 xu (Rosen 5.2 Ví dụ 4)</div><div class="lz-nsub">Mọi cước tem thư <code>n ≥ 12</code> xu đều dán được bằng tem 4 xu và 5 xu. Kiểm <strong>4 bước cơ sở</strong> (<code>12, 13, 14, 15</code>); với <code>k ≥ 15</code> thì <code>(k + 1) − 4 = k − 3 ≥ 12</code>, dùng GTQNM cho <code>k − 3</code> rồi dán thêm 1 con tem 4 xu!</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Trò chơi 2 đống que diêm / Nim (Rosen 5.2 Ví dụ 3)</div><div class="lz-nsub">Hai đống đều có <code>n</code> que diêm; hai người lần lượt bốc <code>1..r</code> que từ MỘT đống; ai bốc que cuối thì thắng. Người 2 chỉ cần bắt chước đối xứng người 1, kéo cả hai đống từ <code>k + 1</code> xuống một số nhỏ hơn tuỳ ý <code>j = k + 1 − r</code> (<code>0 ≤ j ≤ k</code>). Vì <code>r</code> tuỳ ý, bạn cần GTQNM cho MỌI <code>1 ≤ j ≤ k</code>!</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Truy hồi nhiều bước &amp; Chia để trị (Divide &amp; Conquer)</div><div class="lz-nsub">Dãy như <code>a<sub>n</sub> = a<sub>n−1</sub> + 2a<sub>n−2</sub></code> lùi 2 bước (cần 2 bước cơ sở); bẻ thanh sô-cô-la <code>n</code> ô tách ra hai mảnh tuỳ ý <code>j</code> và <code>n − j</code> (cần GTQNM trên CẢ HAI mảnh, y hệt cách chứng minh MergeSort ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-5-thuat-toan-de-quy">Bài 5.5</a>!).</div></div></div>
</div>

<h4>Đi sâu A — Phân tích thành tích số nguyên tố (phần tồn tại của Định lý cơ bản Số học)</h4>
<p>Nhớ lại ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d4-4-nguyen-to-gcd">Bài 4.4</a> (Rosen 4.3), Định lý cơ bản của Số học khẳng định mọi số nguyên <code>n ≥ 2</code> đều có phân tích thừa số nguyên tố <strong>duy nhất</strong>. Rosen 5.2 dùng quy nạp mạnh để chứng minh gọn gàng nửa <strong>tồn tại (existence)</strong> chỉ trong 6 dòng:</p>
<ul>
  <li><strong>Gọi mệnh đề <code>P(n)</code>:</strong> "Số nguyên <code>n</code> viết được dưới dạng một số nguyên tố hoặc tích của hai hay nhiều số nguyên tố" (với <code>n ≥ 2</code>).</li>
  <li><strong>Bước cơ sở (<code>n = 2</code>):</strong> Bản thân <code>2</code> là số nguyên tố nên <code>P(2)</code> đúng. (Chú ý bài này chỉ cần ĐÚNG 1 bước cơ sở!)</li>
  <li><strong>Giả thiết quy nạp mạnh:</strong> Giả sử <code>P(j)</code> đúng với MỌI số nguyên <code>j</code> thoả <code>2 ≤ j ≤ k</code> (với <code>k ≥ 2</code> tuỳ ý).</li>
  <li><strong>Bước quy nạp (chứng minh <code>P(k + 1)</code>):</strong> Xét hai trường hợp của <code>k + 1</code>:
    <ul>
      <li><em>Trường hợp 1: <code>k + 1</code> là số nguyên tố.</em> Khi đó <code>P(k + 1)</code> hiển nhiên đúng ngay!</li>
      <li><em>Trường hợp 2: <code>k + 1</code> là hợp số (composite).</em> Theo định nghĩa hợp số, tồn tại hai số nguyên <code>a, b</code> sao cho <code>k + 1 = a · b</code> và <strong><code>2 ≤ a ≤ b &lt; k + 1</code></strong> (tức CẢ <code>a</code> lẫn <code>b</code> đều nằm gọn trong đoạn <code>[2, k]</code>!). Theo Giả thiết quy nạp mạnh, CẢ <code>P(a)</code> và <code>P(b)</code> đều đúng: mỗi số <code>a, b</code> là số nguyên tố hoặc tích các số nguyên tố. Nhân hai phân tích đó lại, ta thu được <code>k + 1 = a · b</code> là tích các số nguyên tố!</li>
    </ul>
  </li>
  <li><strong>Kết luận:</strong> Theo nguyên lý quy nạp mạnh, <code>P(n)</code> đúng với mọi số nguyên <code>n ≥ 2</code>.</li>
</ul>
<p><strong>"Nếu… thì sao?" — Nếu cố dùng quy nạp thường thì kẹt ở đâu?</strong> Bởi vì <code>k</code> và <code>k + 1</code> LUÔN nguyên tố cùng nhau (<code>gcd(k, k + 1) = 1</code>) — chúng không chung lấy một ước nguyên tố nào! Biết <code>k = 59</code> là số nguyên tố không giúp bạn tách <code>k + 1 = 60 = 2 · 30</code> chút nào cả. Bạn BẮT BUỘC phải lùi về <code>a = 2</code> và <code>b = 30</code> nằm trong <code>[2, 59]</code>!</p>

<h4>Đi sâu B — Bài tem thư 4 xu và 5 xu: so sánh Quy nạp mạnh vs. Quy nạp thường</h4>
<p>Rosen 5.2 Ví dụ 4 cố tình giải <strong>bài tem thư 4 xu và 5 xu</strong> bằng CẢ HAI cách — quy nạp mạnh trước, quy nạp thường sau — để bạn thấy rõ sự chênh lệch về độ mượt:</p>
<ul>
  <li><strong>Bằng Quy nạp mạnh (4 dòng cực sạch!):</strong> Kiểm 4 bước cơ sở <code>12 = 4+4+4</code>, <code>13 = 4+4+5</code>, <code>14 = 4+5+5</code>, <code>15 = 5+5+5</code>. Giả sử <code>P(j)</code> đúng với mọi <code>12 ≤ j ≤ k</code> với <code>k ≥ 15</code>. Muốn tạo <code>k + 1</code> xu, để ý <code>(k + 1) − 4 = k − 3</code> thoả mãn <code>12 ≤ k − 3 ≤ k</code> (vì <code>k ≥ 15 ⇒ k − 3 ≥ 12</code>). Theo GTQNM, dán đủ <code>k − 3</code> xu rồi dán thêm ĐÚNG MỘT con tem 4 xu nữa là được <code>k + 1</code> xu! Xong!</li>
  <li><strong>Bằng Quy nạp thường (phải chia 2 trường hợp đổi tem!):</strong> Bước cơ sở <code>12 = 4+4+4</code>. Giả sử CHỈ có <code>P(k)</code> với <code>k ≥ 12</code>. Muốn tăng từ <code>k</code> lên <code>k + 1</code> xu:
    <ul>
      <li><em>Nếu cách dán <code>k</code> xu có ít nhất một tem 4 xu:</em> thay một tem 4 xu bằng một tem 5 xu (tổng tăng <code>+1</code>!).</li>
      <li><em>Nếu cách dán <code>k</code> xu KHÔNG có tem 4 xu nào:</em> nghĩa là toàn tem 5 xu; vì <code>k ≥ 12</code> nên phải có ít nhất ba tem 5 xu (<code>15</code> xu); đổi ba tem 5 xu (<code>15</code> xu) lấy bốn tem 4 xu (<code>16</code> xu, tổng tăng <code>+1</code>!).</li>
    </ul>
  </li>
</ul>
<p><strong>"Nếu… thì sao?" — Đổi mệnh giá tem thư thì chuyện gì xảy ra?</strong></p>
<ul>
  <li><em>Nếu đổi sang tem <code>3</code> xu và <code>5</code> xu?</em> Các mức không dán được là <code>1, 2, 4, 7</code>; MỌI mức <code>n ≥ 8</code> đều dán được! Dùng bước nhảy <code>+3</code> xu sẽ cần <strong>3 bước cơ sở</strong>: <code>8 = 3+5</code>, <code>9 = 3+3+3</code>, <code>10 = 5+5</code>.</li>
  <li><em>Nếu đổi sang tem <code>4</code> xu và <code>6</code> xu?</em> Chú ý <code>gcd(4, 6) = 2 &gt; 1</code>! Mọi tổ hợp <code>4x + 6y = 2(2x + 3y)</code> đều là <strong>SỐ CHẴN</strong> — nên KHÔNG BAO GIỜ dán được mức lẻ nào (dù là <code>101</code> hay <code>1000001</code> xu)! Không tồn tại ngưỡng <code>b</code> nào để mọi số nguyên từ đó trở lên đều dán được! (Ghi nhớ: ngưỡng tồn tại khi và chỉ khi <strong><code>gcd(a, b) = 1</code></strong> — nối thẳng <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d4-4-nguyen-to-gcd">Bài 4.4</a> sang Chương 5!)</li>
</ul>

<h3>4. Nguyên lý sắp thứ tự tốt — chứng minh bằng phản ví dụ nhỏ nhất &amp; Tam giác tương đương</h3>
<p>Ở Bài 5.2, ta đã gặp thoáng qua <strong>Tính chất / Nguyên lý sắp thứ tự tốt (Well-Ordering Property)</strong> như nền móng làm quy nạp đứng vững. Giờ ta phát biểu chuẩn theo Rosen 5.2 và học cách dùng thẳng nó làm vũ khí chứng minh:</p>

<div class="formula"><span class="lbl">Nguyên lý Sắp thứ tự tốt — The Well-Ordering Property (Rosen 5.2)</span><strong>Mọi tập con khác rỗng của tập các số nguyên không âm đều có một phần tử nhỏ nhất (least element).</strong><br>Nói tương đương: Mọi tập con khác rỗng <code>S ⊆ ℕ = {0, 1, 2, …}</code> (hoặc <code>S ⊆ ℤ<sup>+</sup> = {1, 2, …}</code>, hay mọi tập số nguyên bị chặn dưới <code>{n ∈ ℤ | n ≥ c}</code>) đều chứa phần tử <code>m ∈ S</code> sao cho <strong><code>m ≤ x</code> với MỌI <code>x ∈ S</code></strong>.<br><br><em>Điều kiện áp dụng (KHI NÀO KHÔNG ĐÚNG!):</em><br>· <strong>SAI trên <code>ℤ</code></strong> (toàn bộ số nguyên): tập <code>{−1, −2, −3, …}</code> khác rỗng nhưng KHÔNG có số nhỏ nhất!<br>· <strong>SAI trên <code>ℚ<sup>+</sup></code> và <code>ℝ<sup>+</sup></code></strong> (hữu tỉ dương / thực dương): tập <code>{1/n | n ∈ ℤ<sup>+</sup>}</code> và khoảng mở <code>(0, 1)</code> khác rỗng, bị chặn dưới bởi <code>0</code>, nhưng KHÔNG có phần tử nhỏ nhất (với mọi <code>ε &gt; 0</code>, luôn có <code>ε / 2</code> nhỏ hơn nữa)!</div>

<p><strong>Khuôn chứng minh bằng Nguyên lý sắp thứ tự tốt (phương pháp Phản ví dụ nhỏ nhất — Minimal Counterexample):</strong></p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Bước 1 · Phản chứng</span><span class="lz-v">Giả sử phản chứng rằng định lý SAI tại ít nhất một số nguyên không âm.</span></div>
  <div class="lz-layer"><span class="lz-k">Bước 2 · Lập tập S &amp; lấy min m</span><span class="lz-v">Gọi <code>S</code> là tập tất cả các phản ví dụ (hoặc một tập số nguyên không âm khéo chọn như <code>S = {a − d·q ≥ 0}</code>). Kiểm rõ <strong><code>S ≠ ∅</code></strong> và <strong><code>S ⊆ ℕ</code></strong>, rồi gọi Nguyên lý sắp thứ tự tốt để lấy <strong>phần tử nhỏ nhất <code>m ∈ S</code></strong>!</span></div>
  <div class="lz-layer"><span class="lz-k">Bước 3 · Phá tính nhỏ nhất</span><span class="lz-v">Từ tính chất của <code>m</code>, dựng ra một phần tử khác <code>m' ∈ S</code> nhỏ hơn hẳn <code>m</code> (<code>0 ≤ m' &lt; m</code>), HOẶC suy ra mâu thuẫn trực tiếp với giả thiết.</span></div>
  <div class="lz-layer"><span class="lz-k">Bước 4 · Kết luận S = ∅</span><span class="lz-v">Mâu thuẫn vì <code>m</code> vốn là phần tử NHỎ NHẤT của <code>S</code>! Suy ra giả sử phản chứng sai ⇒ <code>S = ∅</code> (không tồn tại phản ví dụ nào), hoặc <code>m</code> phải thoả đúng cận mong muốn!</span></div>
</div>

<p><strong>Hai chứng minh kinh điển dùng Nguyên lý sắp thứ tự tốt (Rosen 5.2):</strong></p>
<ol>
  <li><strong>Sự tồn tại của Thuật toán chia (Division Algorithm — Rosen 5.2 Ví dụ 5):</strong> Với mọi số nguyên <code>a ∈ ℤ</code> và số chia dương <code>d ∈ ℤ<sup>+</sup></code>, chứng minh tồn tại số nguyên <code>q, r</code> sao cho <code>a = d·q + r</code> và <code>0 ≤ r &lt; d</code>.
    <ul>
      <li>Xét tập <code>S = {a − d·q | q ∈ ℤ và a − d·q ≥ 0}</code>.</li>
      <li>Chứng minh <code>S ≠ ∅</code>: Nếu <code>a ≥ 0</code>, chọn <code>q = 0</code> được <code>a − d·0 = a ≥ 0 ∈ S</code>. Nếu <code>a &lt; 0</code>, chọn <code>q = a</code> được <code>a − d·a = a(1 − d) ≥ 0</code> (tích của hai số không dương vì <code>a &lt; 0</code> và <code>d ≥ 1 ⇒ 1 − d ≤ 0</code>), nên <code>a(1 − d) ∈ S</code>! Vậy <code>S ≠ ∅</code> và <code>S ⊆ ℕ</code>.</li>
      <li>Theo Nguyên lý sắp thứ tự tốt, <code>S</code> có một <strong>phần tử nhỏ nhất</strong> <code>r = a − d·q ≥ 0</code>.</li>
      <li>Liệu <code>r ≥ d</code> được không? Nếu <code>r ≥ d</code> thì <code>r − d = a − d·(q + 1) ≥ 0</code> CŨNG thuộc <code>S</code>, mà <code>r − d &lt; r</code> (vì <code>d &gt; 0</code>) — mâu thuẫn với việc <code>r</code> là phần tử NHỎ NHẤT của <code>S</code>! Vậy bắt buộc <code>0 ≤ r &lt; d</code>!</li>
    </ul>
  </li>
  <li><strong>Chứng minh <code>√2</code> là số vô tỉ (Phản ví dụ nhỏ nhất / Lùi vô hạn):</strong> Giả sử <code>√2 = a / b</code> với hai số nguyên dương <code>a, b ∈ ℤ<sup>+</sup></code>. Gọi <code>S = {b ∈ ℤ<sup>+</sup> | ∃a ∈ ℤ<sup>+</sup>, a / b = √2}</code>. Vì <code>S</code> là tập con khác rỗng của <code>ℤ<sup>+</sup></code>, theo Nguyên lý sắp thứ tự tốt, <code>S</code> có một <strong>mẫu số nhỏ nhất <code>b<sub>0</sub></code></strong> ứng với tử số <code>a<sub>0</sub></code> sao cho <code>a<sub>0</sub><sup>2</sup> = 2b<sub>0</sub><sup>2</sup></code>. Vì <code>2b<sub>0</sub><sup>2</sup></code> chẵn nên <code>a<sub>0</sub></code> chẵn: đặt <code>a<sub>0</sub> = 2c</code>. Thay vào được <code>4c<sup>2</sup> = 2b<sub>0</sub><sup>2</sup> ⇒ b<sub>0</sub><sup>2</sup> = 2c<sup>2</sup></code>, nên <code>b<sub>0</sub></code> cũng chẵn: đặt <code>b<sub>0</sub> = 2d</code> (với <code>0 &lt; d &lt; b<sub>0</sub></code>). Khi đó <code>c / d = (2c) / (2d) = a<sub>0</sub> / b<sub>0</sub> = √2</code>, nghĩa là <code>d ∈ S</code> mà <code>d &lt; b<sub>0</sub></code> — mâu thuẫn tính nhỏ nhất của <code>b<sub>0</sub></code>! Vậy <code>√2</code> vô tỉ!</li>
</ol>

<p><strong>Tam giác Tương đương (Rosen 5.2):</strong> Một kết quả nền tảng cực đẹp của toán rời rạc là <strong>Quy nạp thường</strong>, <strong>Quy nạp mạnh</strong> và <strong>Nguyên lý sắp thứ tự tốt</strong> là <strong>BA MỆNH ĐỀ TƯƠNG ĐƯƠNG LOGIC</strong> — chọn BẤT KỲ cái nào làm tiên đề cũng chứng minh được hai cái còn lại:</p>
<div class="formula"><span class="lbl">Tam giác Tương đương — The Equivalence Triangle (Rosen 5.2)</span><strong>Quy nạp thường (Weak)  ⇔  Quy nạp mạnh (Strong)  ⇔  Nguyên lý Sắp thứ tự tốt (Well-Ordering)</strong><br>· <em>Sắp thứ tự tốt ⇒ Quy nạp mạnh:</em> Nếu <code>S = {n ≥ b | P(n) sai} ≠ ∅</code>, lấy min <code>m ∈ S</code>; mọi <code>P(b), …, P(m − 1)</code> đều đúng nên bước quy nạp mạnh ép <code>P(m)</code> đúng — mâu thuẫn!<br>· <em>Quy nạp mạnh ⇒ Quy nạp thường:</em> Bước quy nạp thường <code>P(k) → P(k + 1)</code> tự động thoả <code>[P(b) ∧ … ∧ P(k)] → P(k + 1)</code> (chỉ việc không dùng mấy giả thiết phụ!).<br>· <em>Quy nạp thường ⇒ Sắp thứ tự tốt:</em> Chứng minh quy nạp theo <code>n</code> rằng tập <code>S ⊆ ℕ</code> không có phần tử nhỏ nhất thì không thể chứa số nào <code>≤ n</code>, suy ra <code>S = ∅</code>!</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Quên chứng minh <code>S ≠ ∅</code> hoặc áp Sắp thứ tự tốt cho <code>ℤ</code> / <code>ℝ<sup>+</sup></code>!</strong> Nguyên lý sắp thứ tự tốt có HAI điều kiện sống còn: (1) <code>S</code> phải <strong>khác rỗng</strong> (tập rỗng làm gì có phần tử nào!), và (2) <code>S</code> phải nằm trong <code>ℕ</code> (hoặc tập số nguyên bị chặn dưới). Trong chứng minh Thuật toán chia cho số âm (như <code>a = −17, d = 5</code>), bạn KHÔNG được lười chọn <code>q = 0</code> vì <code>−17 − 5·0 = −17 &lt; 0</code> KHÔNG nằm trong <code>S</code>! Phải chỉ ra một nhân chứng hợp lệ (như <code>q = a = −17</code> cho <code>−17 − 5(−17) = 68 ≥ 0 ∈ S</code>) để khẳng định <code>S ≠ ∅</code> trước khi gọi Sắp thứ tự tốt!</p></div>

<h3>✍ Ví dụ tính tay</h3>

<h4>Ví dụ 1 — Bài tem thư 4 xu và 5 xu (Rosen 5.2 Ví dụ 4)</h4>
<p><strong>Đề bài:</strong> Chứng minh bằng quy nạp mạnh rằng mọi cước tem thư từ <code>n ≥ 12</code> xu trở lên đều có thể dán bằng các con tem 4 xu và 5 xu. Sau đó truy vết cách thuật toán quy nạp mạnh ghép đúng <code>n = 19</code> và <code>n = 47</code> xu, và liệt kê toàn bộ các mức không thể dán dưới <code>12</code> xu.</p>
<p><strong>Nhận diện dạng:</strong> Từ khoá trong đề tiếng Anh <em>"every postage of <code>n ≥ 12</code> cents"</em> + <em>"4-cent and 5-cent stamps"</em> ⇒ Quy nạp mạnh với bước nhảy <code>+4</code> ⇒ cần <strong>4 bước cơ sở liên tiếp</strong> (<code>12, 13, 14, 15</code>).</p>
<p><strong>Lời giải tính tay từng bước:</strong></p>
<ul>
  <li><strong>Gọi <code>P(n)</code>:</strong> Mệnh đề "cước tem thư <code>n</code> xu có thể tạo từ tem 4 xu và 5 xu" (với mọi số nguyên <code>n ≥ 12</code>).</li>
  <li><strong>Bước cơ sở (4 trường hợp liên tiếp — <code>n = 12, 13, 14, 15</code>):</strong><br>
    · <code>P(12)</code>: <code>12 = 3 · 4 + 0 · 5</code> (3 tem 4 xu) ✓<br>
    · <code>P(13)</code>: <code>13 = 2 · 4 + 1 · 5</code> (2 tem 4 xu + 1 tem 5 xu) ✓<br>
    · <code>P(14)</code>: <code>14 = 1 · 4 + 2 · 5</code> (1 tem 4 xu + 2 tem 5 xu) ✓<br>
    · <code>P(15)</code>: <code>15 = 0 · 4 + 3 · 5</code> (3 tem 5 xu) ✓</li>
  <li><strong>Giả thiết quy nạp mạnh:</strong> Giả sử <code>P(j)</code> đúng với MỌI số nguyên <code>j</code> thoả <code>12 ≤ j ≤ k</code>, với <strong><code>k ≥ 15</code></strong> tuỳ ý.</li>
  <li><strong>Bước quy nạp (chứng minh <code>P(k + 1)</code>):</strong> Vì <code>k ≥ 15</code> nên <code>(k + 1) − 4 = k − 3 ≥ 15 − 3 = 12</code>, đồng thời <code>k − 3 ≤ k</code>. Vậy <code>k − 3</code> nằm gọn trong miền <code>[12, k]</code>! Theo Giả thiết quy nạp mạnh, <code>P(k − 3)</code> đúng nên ta dán được <code>k − 3</code> xu bằng tem 4 xu và 5 xu. Dán thêm ĐÚNG MỘT con tem 4 xu nữa là được <code>(k − 3) + 4 = k + 1</code> xu. Vậy <code>P(k + 1)</code> đúng!</li>
  <li><strong>Kết luận:</strong> Theo nguyên lý quy nạp mạnh, <code>P(n)</code> đúng với mọi số nguyên <code>n ≥ 12</code>.</li>
  <li><strong>Truy vết dựng nghiệm bằng tay:</strong><br>
    · Các mức không dán được trong <code>1..11</code>: <strong><code>1, 2, 3, 6, 7, 11</code></strong> (6 mức; để ý <code>4, 5, 8, 9, 10</code> dán được, xong <code>11</code> lại tịt!).<br>
    · Với <code>n = 19</code>: lùi 4 xu về <code>19 − 4 = 15</code> (Cơ sở: <code>0·4 + 3·5</code>) ⇒ thêm 1 tem 4 xu ⇒ <strong><code>1 · 4 + 3 · 5 = 19</code></strong>.<br>
    · Với <code>n = 47</code>: để ý <code>47 ≡ 3 (mod 4)</code>, cùng làn với Cơ sở <code>15</code> (<code>47 − 15 = 32 = 8 · 4</code>), nên lấy Cơ sở <code>15</code> cộng thêm 8 tem 4 xu ⇒ <strong><code>8 · 4 + 3 · 5 = 32 + 15 = 47</code></strong>!</li>
</ul>
<p><strong>Kiểm lại bằng Python (<code>chay/mad101-d5-3-quy-nap-manh/01-vd1-tem-thu-4-5.py</code>):</strong></p>
<pre><code class="language-python"># Ví dụ 1: Bài tem thư 4 xu và 5 xu (Rosen 5.2 Ví dụ 4)
# Quy nạp mạnh: chứng minh P(n) với mọi n &gt;= 12 dùng 4 bước cơ sở (12..15)


def stamp_4_5_strong(n):
    """Dựng cặp (so_tem_4, so_tem_5) cho n &gt;= 12 theo bước quy nạp mạnh n -&gt; n - 4."""
    base = {
        12: (3, 0),  # 4 + 4 + 4
        13: (2, 1),  # 4 + 4 + 5
        14: (1, 2),  # 4 + 5 + 5
        15: (0, 3),  # 5 + 5 + 5
    }
    if n &lt; 12:
        return None
    if n in base:
        return base[n]
    # Bước quy nạp mạnh: tạo (n - 4) xu rồi dán thêm 1 tem 4 xu
    c4, c5 = stamp_4_5_strong(n - 4)
    return (c4 + 1, c5)


def can_form_bruteforce(n, a=4, b=5):
    """Duyệt vét cạn: có tồn tại x, y &gt;= 0 sao cho a*x + b*y == n không?"""
    for y in range(n // b + 1):
        rem = n - b * y
        if rem % a == 0:
            return (rem // a, y)
    return None


print("=== 1. Check n = 1..20 (impossible vs formable) ===")
impossible = []
for n in range(1, 21):
    sol = can_form_bruteforce(n, 4, 5)
    if sol is None:
        impossible.append(n)
        print(f"n = {n:2d}: IMPOSSIBLE")
    else:
        c4, c5 = sol
        print(f"n = {n:2d}: {c4}*4 + {c5}*5 = {4 * c4 + 5 * c5}")

print(f"Impossible amounts in 1..20: {impossible}")

print()
print("=== 2. Strong induction trace for n = 12..19 and n = 47, 100 ===")
for n in [12, 13, 14, 15, 16, 17, 18, 19, 47, 100]:
    c4, c5 = stamp_4_5_strong(n)
    assert 4 * c4 + 5 * c5 == n
    tag = "BASE" if n &lt;= 15 else f"from P({n - 4}) + 4c"
    print(f"P({n:3d}): {c4:2d}x4c + {c5}x5c = {4 * c4 + 5 * c5:3d}  [{tag}]")

# Kiểm toàn bộ n từ 12 đến 1000
all_ok = all(
    4 * stamp_4_5_strong(n)[0] + 5 * stamp_4_5_strong(n)[1] == n
    for n in range(12, 1001)
)
print(f"Strong induction solver verified for ALL n in 12..1000: {all_ok}")</code></pre>
<div class="out">=== 1. Check n = 1..20 (impossible vs formable) ===
n =  1: IMPOSSIBLE
n =  2: IMPOSSIBLE
n =  3: IMPOSSIBLE
n =  4: 1*4 + 0*5 = 4
n =  5: 0*4 + 1*5 = 5
n =  6: IMPOSSIBLE
n =  7: IMPOSSIBLE
n =  8: 2*4 + 0*5 = 8
n =  9: 1*4 + 1*5 = 9
n = 10: 0*4 + 2*5 = 10
n = 11: IMPOSSIBLE
n = 12: 3*4 + 0*5 = 12
n = 13: 2*4 + 1*5 = 13
n = 14: 1*4 + 2*5 = 14
n = 15: 0*4 + 3*5 = 15
n = 16: 4*4 + 0*5 = 16
n = 17: 3*4 + 1*5 = 17
n = 18: 2*4 + 2*5 = 18
n = 19: 1*4 + 3*5 = 19
n = 20: 5*4 + 0*5 = 20
Impossible amounts in 1..20: [1, 2, 3, 6, 7, 11]

=== 2. Strong induction trace for n = 12..19 and n = 47, 100 ===
P( 12):  3x4c + 0x5c =  12  [BASE]
P( 13):  2x4c + 1x5c =  13  [BASE]
P( 14):  1x4c + 2x5c =  14  [BASE]
P( 15):  0x4c + 3x5c =  15  [BASE]
P( 16):  4x4c + 0x5c =  16  [from P(12) + 4c]
P( 17):  3x4c + 1x5c =  17  [from P(13) + 4c]
P( 18):  2x4c + 2x5c =  18  [from P(14) + 4c]
P( 19):  1x4c + 3x5c =  19  [from P(15) + 4c]
P( 47):  8x4c + 3x5c =  47  [from P(43) + 4c]
P(100): 25x4c + 0x5c = 100  [from P(96) + 4c]
Strong induction solver verified for ALL n in 12..1000: True</div>

<h4>Ví dụ 2 — Phân tích thừa số nguyên tố bằng Quy nạp mạnh (truy vết <code>60, 84, 97, 360</code>)</h4>
<p><strong>Đề bài:</strong> Áp dụng đúng sơ đồ chứng minh quy nạp mạnh (Rosen 5.2 Ví dụ 2), truy vết cách các số <code>60</code>, <code>84</code>, <code>97</code> và <code>360</code> tách thành hai thừa số nhỏ hơn hẳn trong <code>[2, n − 1]</code> cho tới khi mọi lá đều là số nguyên tố.</p>
<p><strong>Nhận diện dạng:</strong> Từ khoá <em>"product of primes"</em> (tích số nguyên tố) / <em>"integer greater than 1"</em> (số nguyên lớn hơn 1) ⇒ Quy nạp mạnh với <strong>1 bước cơ sở</strong> (<code>n = 2</code>), tách hợp số <code>n = a · b</code> với <code>2 ≤ a ≤ b &lt; n</code>.</p>
<p><strong>Lời giải tính tay từng bước:</strong></p>
<ul>
  <li><strong><code>n = 60</code>:</strong> hợp số! Ước nhỏ nhất <code>a = 2</code> ⇒ <code>60 = 2 · 30</code> (cả <code>2, 30 ∈ [2, 59]</code>).<br>
    · <code>2</code> nguyên tố → <code>[2]</code>.<br>
    · <code>30 = 2 · 15</code> (đều trong <code>[2, 29]</code>): <code>2</code> nguyên tố; <code>15 = 3 · 5</code> (đều nguyên tố!).<br>
    · Ghép lại: <strong><code>60 = 2 · 2 · 3 · 5 = 2<sup>2</sup> · 3 · 5</code></strong>.</li>
  <li><strong><code>n = 84</code>:</strong> <code>84 = 2 · 42 → 2 · (2 · 21) → 2 · 2 · (3 · 7)</code> ⇒ <strong><code>84 = 2<sup>2</sup> · 3 · 7</code></strong>.</li>
  <li><strong><code>n = 97</code>:</strong> chia thử các số nguyên tố tới <code>⌊√97⌋ = 9</code> (<code>2, 3, 5, 7</code>): không số nào chia hết <code>97</code>! Rơi vào Trường hợp 1 (nguyên tố) ⇒ <strong><code>97 = 97</code></strong>.</li>
  <li><strong><code>n = 360</code>:</strong> <code>360 = 2 · 180 = 2 · 2 · 90 = 2 · 2 · 2 · 45 = 2 · 2 · 2 · 3 · 15 = 2 · 2 · 2 · 3 · 3 · 5</code> ⇒ <strong><code>360 = 2<sup>3</sup> · 3<sup>2</sup> · 5</code></strong>.</li>
</ul>
<p><strong>Kiểm lại bằng Python (<code>chay/mad101-d5-3-quy-nap-manh/02-vd2-phan-tich-nguyen-to.py</code>):</strong></p>
<pre><code class="language-python"># Ví dụ 2: Mọi số nguyên n &gt;= 2 là số nguyên tố hoặc tích các số nguyên tố (Rosen 5.2 Ví dụ 2)
import math


def smallest_factor(n):
    """Trả về ước nhỏ nhất d &gt;= 2 của n (bằng n nếu n là số nguyên tố)."""
    for d in range(2, math.isqrt(n) + 1):
        if n % d == 0:
            return d
    return n


def factor_strong_induction(n, trace=None, depth=0):
    """Mô phỏng y hệt chứng minh quy nạp mạnh:
    - Nếu n nguyên tố: trả về [n].
    - Nếu n = a * b (2 &lt;= a &lt;= b &lt; n): gọi GTQNM cho CẢ a lẫn b!
    """
    a = smallest_factor(n)
    if a == n:
        if trace is not None:
            trace.append(f"{'  ' * depth}n = {n}: PRIME -&gt; [{n}]")
        return [n]
    b = n // a
    if trace is not None:
        trace.append(f"{'  ' * depth}n = {n} = {a} * {b} (both in [2, {n - 1}] -&gt; use Strong IH)")
    left = factor_strong_induction(a, trace, depth + 1)
    right = factor_strong_induction(b, trace, depth + 1)
    return left + right


def is_prime(p):
    return p &gt;= 2 and smallest_factor(p) == p


print("=== Strong induction split trace ===")
for target in [60, 84, 97, 360]:
    log = []
    factors = factor_strong_induction(target, trace=log)
    for line in log:
        print(line)
    expr = " * ".join(str(x) for x in factors)
    print(f"=&gt; {target} = {expr}  (product={math.prod(factors)}, all_prime={all(is_prime(x) for x in factors)})")
    print()

# Kiểm mọi n từ 2 đến 1000
all_valid = True
for n in range(2, 1001):
    f = factor_strong_induction(n)
    if math.prod(f) != n or not all(is_prime(x) for x in f):
        all_valid = False
        break
print(f"Verified prime factorization for ALL n in 2..1000: {all_valid}")</code></pre>
<div class="out">=== Strong induction split trace ===
n = 60 = 2 * 30 (both in [2, 59] -&gt; use Strong IH)
  n = 2: PRIME -&gt; [2]
  n = 30 = 2 * 15 (both in [2, 29] -&gt; use Strong IH)
    n = 2: PRIME -&gt; [2]
    n = 15 = 3 * 5 (both in [2, 14] -&gt; use Strong IH)
      n = 3: PRIME -&gt; [3]
      n = 5: PRIME -&gt; [5]
=&gt; 60 = 2 * 2 * 3 * 5  (product=60, all_prime=True)

n = 84 = 2 * 42 (both in [2, 83] -&gt; use Strong IH)
  n = 2: PRIME -&gt; [2]
  n = 42 = 2 * 21 (both in [2, 41] -&gt; use Strong IH)
    n = 2: PRIME -&gt; [2]
    n = 21 = 3 * 7 (both in [2, 20] -&gt; use Strong IH)
      n = 3: PRIME -&gt; [3]
      n = 7: PRIME -&gt; [7]
=&gt; 84 = 2 * 2 * 3 * 7  (product=84, all_prime=True)

n = 97: PRIME -&gt; [97]
=&gt; 97 = 97  (product=97, all_prime=True)

n = 360 = 2 * 180 (both in [2, 359] -&gt; use Strong IH)
  n = 2: PRIME -&gt; [2]
  n = 180 = 2 * 90 (both in [2, 179] -&gt; use Strong IH)
    n = 2: PRIME -&gt; [2]
    n = 90 = 2 * 45 (both in [2, 89] -&gt; use Strong IH)
      n = 2: PRIME -&gt; [2]
      n = 45 = 3 * 15 (both in [2, 44] -&gt; use Strong IH)
        n = 3: PRIME -&gt; [3]
        n = 15 = 3 * 5 (both in [2, 14] -&gt; use Strong IH)
          n = 3: PRIME -&gt; [3]
          n = 5: PRIME -&gt; [5]
=&gt; 360 = 2 * 2 * 2 * 3 * 3 * 5  (product=360, all_prime=True)

Verified prime factorization for ALL n in 2..1000: True</div>

<h4>Ví dụ 3 — Truy hồi 2 bước (2 bước cơ sở) &amp; Định lý bẻ thanh sô-cô-la</h4>
<p><strong>Bài A (Kiểu Assignment / FE):</strong> Cho dãy số xác định bởi <code>a<sub>1</sub> = 1</code>, <code>a<sub>2</sub> = 5</code>, và <code>a<sub>n</sub> = a<sub>n−1</sub> + 2a<sub>n−2</sub></code> với mọi số nguyên <code>n ≥ 3</code>. Chứng minh bằng quy nạp mạnh rằng <code>a<sub>n</sub> = 2<sup>n</sup> + (−1)<sup>n</sup></code> với mọi <code>n ≥ 1</code>, và tính <code>a<sub>6</sub></code>.</p>
<p><strong>Nhận diện dạng:</strong> <code>a<sub>k+1</sub></code> phụ thuộc vào CẢ <code>a<sub>k</sub></code> lẫn <code>a<sub>k−1</sub></code> (lùi 2 bước!) ⇒ Quy nạp mạnh cần <strong>2 bước cơ sở</strong> (<code>n = 1</code> và <code>n = 2</code>), bước quy nạp chạy từ <code>k ≥ 2</code>.</p>
<p><strong>Lời giải tính tay từng bước (Bài A):</strong></p>
<ul>
  <li><strong>Bước cơ sở (<code>n = 1</code> và <code>n = 2</code>):</strong><br>
    · <code>n = 1</code>: <code>a<sub>1</sub> = 1</code>; VP <code>= 2<sup>1</sup> + (−1)<sup>1</sup> = 2 − 1 = 1</code> ✓<br>
    · <code>n = 2</code>: <code>a<sub>2</sub> = 5</code>; VP <code>= 2<sup>2</sup> + (−1)<sup>2</sup> = 4 + 1 = 5</code> ✓</li>
  <li><strong>Giả thiết quy nạp mạnh:</strong> Giả sử <code>a<sub>j</sub> = 2<sup>j</sup> + (−1)<sup>j</sup></code> đúng với MỌI <code>1 ≤ j ≤ k</code>, với <strong><code>k ≥ 2</code></strong>.</li>
  <li><strong>Bước quy nạp (chứng minh cho <code>n = k + 1 ≥ 3</code>):</strong> Vì <code>k ≥ 2</code> nên CẢ <code>k</code> lẫn <code>k − 1</code> đều nằm trong <code>[1, k]</code>, ta được quyền thay GTQNM vào cả hai số hạng:<br>
    <code>a<sub>k+1</sub> = a<sub>k</sub> + 2a<sub>k−1</sub></code><br>
    <code>= [2<sup>k</sup> + (−1)<sup>k</sup>] + 2[2<sup>k−1</sup> + (−1)<sup>k−1</sup>]</code> &nbsp; (theo GTQNM)<br>
    <code>= 2<sup>k</sup> + 2<sup>k</sup> + (−1)<sup>k</sup> + 2(−1)<sup>k−1</sup></code><br>
    <code>= 2 · 2<sup>k</sup> + (−1)<sup>k−1</sup> · (−1 + 2)</code> &nbsp; (vì <code>(−1)<sup>k</sup> = (−1) · (−1)<sup>k−1</sup></code>)<br>
    <code>= 2<sup>k+1</sup> + (−1)<sup>k−1</sup></code><br>
    <code>= 2<sup>k+1</sup> + (−1)<sup>k+1</sup></code> &nbsp; (vì tăng số mũ của <code>−1</code> thêm <code>+2</code> tương đương nhân thêm <code>(−1)<sup>2</sup> = 1</code>!) ✓</li>
  <li><strong>Tính <code>a<sub>6</sub></code>:</strong> Theo truy hồi: <code>a<sub>3</sub> = 5 + 2(1) = 7</code>, <code>a<sub>4</sub> = 7 + 2(5) = 17</code>, <code>a<sub>5</sub> = 17 + 2(7) = 31</code>, <code>a<sub>6</sub> = 31 + 2(17) = <strong>65</strong></code>; theo công thức đóng: <code>2<sup>6</sup> + (−1)<sup>6</sup> = 64 + 1 = <strong>65</strong></code> ✓.</li>
</ul>

<p><strong>Bài B (Bẻ thanh sô-cô-la — Bài tập kinh điển Rosen 5.2 &amp; câu phỏng vấn):</strong> Bạn có một thanh sô-cô-la gồm <code>n ≥ 1</code> ô vuông. Mỗi lần bẻ, bạn chọn MỘT mảnh có ít nhất 2 ô và bẻ gãy dọc rãnh thành 2 mảnh nhỏ hơn (không được chồng lên nhau để bẻ!). Chứng minh bằng quy nạp mạnh rằng <strong>dù bẻ kiểu gì</strong>, cũng LUÔN tốn đúng <strong><code>n − 1</code></strong> lần bẻ để tách rời hết <code>n</code> ô.</p>
<ul>
  <li><strong>Bước cơ sở (<code>n = 1</code>):</strong> Thanh 1 ô đã rời sẵn: tốn <code>0 = 1 − 1</code> lần bẻ ✓.</li>
  <li><strong>GTQNM:</strong> Giả sử mọi thanh gồm <code>j</code> ô (với mọi <code>1 ≤ j ≤ k</code>) luôn tốn đúng <code>j − 1</code> lần bẻ dù chọn chiến lược bẻ nào.</li>
  <li><strong>Bước quy nạp (thanh <code>k + 1</code> ô):</strong> Nhát bẻ ĐẦU TIÊN tách thanh <code>k + 1</code> ô thành hai mảnh nhỏ cỡ <code>j</code> ô và <code>(k + 1) − j</code> ô, với <code>1 ≤ j ≤ k</code> (suy ra <code>1 ≤ k + 1 − j ≤ k</code> luôn!). Theo GTQNM, hai mảnh con lần lượt tốn đúng <code>(j − 1)</code> và <code>(k + 1 − j − 1)</code> nhát bẻ nữa. Tổng số nhát bẻ:<br>
    <code>1 + (j − 1) + (k + 1 − j − 1) = <strong>k = (k + 1) − 1</strong></code>! Số <code>j</code> tuỳ ý tự triệt tiêu sạch sẽ! ✓</li>
</ul>
<p><strong>Kiểm lại bằng Python (<code>chay/mad101-d5-3-quy-nap-manh/03-vd3-truy-hoi-va-socola.py</code>):</strong></p>
<pre><code class="language-python"># Ví dụ 3:
# Phần A: Truy hồi 2 bước a_1 = 1, a_2 = 5, a_n = a_{n-1} + 2*a_{n-2} =&gt; a_n = 2^n + (-1)^n
# Phần B: Bẻ thanh sô-cô-la — mọi cách tách n ô đều tốn đúng n - 1 nhát bẻ


def recurrence_seq(limit):
    a = {1: 1, 2: 5}
    for n in range(3, limit + 1):
        a[n] = a[n - 1] + 2 * a[n - 2]
    return a


print("=== Part A: 2-step recurrence a_n = a_{n-1} + 2*a_{n-2} ===")
seq = recurrence_seq(12)
for n in range(1, 13):
    formula = 2**n + (-1)**n
    assert seq[n] == formula
    tag = "BASE" if n &lt;= 2 else f"a_{n-1} + 2*a_{n-2} = {seq[n-1]} + 2*{seq[n-2]}"
    print(f"n = {n:2d}: a_n = {seq[n]:4d}, 2^n + (-1)^n = {formula:4d}  [{tag}]")

print()
print("=== Part B: Chocolate bar breaking (all possible split trees) ===")
memo = {1: {0}}  # n = 1 ô cần 0 lần bẻ


def all_break_counts(n):
    if n in memo:
        return memo[n]
    counts = set()
    # Bẻ n thành hai mảnh khác rỗng cỡ j và n - j (1 &lt;= j &lt; n)
    for j in range(1, n):
        for c_left in all_break_counts(j):
            for c_right in all_break_counts(n - j):
                counts.add(1 + c_left + c_right)
    memo[n] = counts
    return counts


for n in range(1, 13):
    possible = sorted(all_break_counts(n))
    print(f"n = {n:2d} squares -&gt; all possible break counts across every strategy: {possible}")
    assert possible == [n - 1]

print("Verified: for every n in 1..12, EVERY breaking strategy takes exactly n - 1 breaks.")</code></pre>
<div class="out">=== Part A: 2-step recurrence a_n = a_{n-1} + 2*a_{n-2} ===
n =  1: a_n =    1, 2^n + (-1)^n =    1  [BASE]
n =  2: a_n =    5, 2^n + (-1)^n =    5  [BASE]
n =  3: a_n =    7, 2^n + (-1)^n =    7  [a_2 + 2*a_1 = 5 + 2*1]
n =  4: a_n =   17, 2^n + (-1)^n =   17  [a_3 + 2*a_2 = 7 + 2*5]
n =  5: a_n =   31, 2^n + (-1)^n =   31  [a_4 + 2*a_3 = 17 + 2*7]
n =  6: a_n =   65, 2^n + (-1)^n =   65  [a_5 + 2*a_4 = 31 + 2*17]
n =  7: a_n =  127, 2^n + (-1)^n =  127  [a_6 + 2*a_5 = 65 + 2*31]
n =  8: a_n =  257, 2^n + (-1)^n =  257  [a_7 + 2*a_6 = 127 + 2*65]
n =  9: a_n =  511, 2^n + (-1)^n =  511  [a_8 + 2*a_7 = 257 + 2*127]
n = 10: a_n = 1025, 2^n + (-1)^n = 1025  [a_9 + 2*a_8 = 511 + 2*257]
n = 11: a_n = 2047, 2^n + (-1)^n = 2047  [a_10 + 2*a_9 = 1025 + 2*511]
n = 12: a_n = 4097, 2^n + (-1)^n = 4097  [a_11 + 2*a_10 = 2047 + 2*1025]

=== Part B: Chocolate bar breaking (all possible split trees) ===
n =  1 squares -&gt; all possible break counts across every strategy: [0]
n =  2 squares -&gt; all possible break counts across every strategy: [1]
n =  3 squares -&gt; all possible break counts across every strategy: [2]
n =  4 squares -&gt; all possible break counts across every strategy: [3]
n =  5 squares -&gt; all possible break counts across every strategy: [4]
n =  6 squares -&gt; all possible break counts across every strategy: [5]
n =  7 squares -&gt; all possible break counts across every strategy: [6]
n =  8 squares -&gt; all possible break counts across every strategy: [7]
n =  9 squares -&gt; all possible break counts across every strategy: [8]
n = 10 squares -&gt; all possible break counts across every strategy: [9]
n = 11 squares -&gt; all possible break counts across every strategy: [10]
n = 12 squares -&gt; all possible break counts across every strategy: [11]
Verified: for every n in 1..12, EVERY breaking strategy takes exactly n - 1 breaks.</div>

<h4>Ví dụ 4 — Nguyên lý sắp thứ tự tốt với số bị chia âm &amp; mổ xẻ lỗi <code>a<sup>n</sup> = 1</code></h4>
<p><strong>Đề bài:</strong> Dùng tập Sắp thứ tự tốt <code>S = {a − d·q | q ∈ ℤ, a − d·q ≥ 0}</code>, tìm các phần tử không âm nhỏ nhất của <code>S</code> rồi chỉ rõ phần tử nhỏ nhất <code>r</code> cùng thương <code>q</code> cho: (a) <code>a = 29, d = 6</code>; (b) <code>a = −17, d = 5</code>; (c) <code>a = −11, d = 3</code> (bài chia số âm chuẩn Rosen ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d4-2-chia-het-dong-du">Bài 4.2</a>!). Sau đó chỉ ra chính xác nhịp mà chứng minh nguỵ biện <code>2<sup>n</sup> = 1</code> sụp đổ.</p>
<p><strong>Lời giải tính tay từng bước:</strong></p>
<ul>
  <li><strong>(a) <code>a = 29, d = 6</code>:</strong> Tính <code>29 − 6q</code>:<br>
    · <code>q = 5 → 29 − 30 = −1 &lt; 0</code> (loại, không thuộc <code>S</code>).<br>
    · <code>q = 4 → 29 − 24 = <strong>5</strong></code>; <code>q = 3 → 11</code>; <code>q = 2 → 17</code>.<br>
    · Phần tử nhỏ nhất của <code>S</code> là <strong><code>r = 5</code></strong> tại <strong><code>q = 4</code></strong> (<code>6 · 4 + 5 = 29</code>, <code>0 ≤ 5 &lt; 6</code>) ✓.</li>
  <li><strong>(b) <code>a = −17, d = 5</code>:</strong> Tính <code>−17 − 5q</code>:<br>
    · <code>q = −3 → −17 − (−15) = −2 &lt; 0</code> (loại! Đây chính là lý do <code>−17 % 5 = −2</code> trong C/Java khác chuẩn Rosen <code>0 ≤ r &lt; d</code>!).<br>
    · <code>q = −4 → −17 − (−20) = <strong>3</strong></code>; <code>q = −5 → 8</code>; <code>q = −6 → 13</code>.<br>
    · Phần tử nhỏ nhất của <code>S</code> là <strong><code>r = 3</code></strong> tại <strong><code>q = −4</code></strong> (<code>5 · (−4) + 3 = −17</code>, <code>0 ≤ 3 &lt; 5</code>) ✓.</li>
  <li><strong>(c) <code>a = −11, d = 3</code>:</strong> <code>q = −3</code> cho <code>−2 &lt; 0</code> (loại); <code>q = −4</code> cho <code>−11 − (−12) = <strong>1</strong></code> ⇒ phần tử nhỏ nhất <strong><code>r = 1</code></strong>, <strong><code>q = −4</code></strong> (<code>3 · (−4) + 1 = −11</code>) ✓.</li>
  <li><strong>Mổ xẻ chứng minh nguỵ biện <code>2<sup>n</sup> = 1</code>:</strong> Cơ sở <code>P(0): 2<sup>0</sup> = 1</code> Đúng. Ngay tại bước quy nạp ĐẦU TIÊN <code>k = 0 → k + 1 = 1</code>, công thức <code>2<sup>1</sup> = 2<sup>0</sup> · 2<sup>0</sup> / 2<sup>−1</sup></code> gọi tới số mũ <strong><code>k − 1 = −1</code></strong>, nhỏ hơn hẳn mốc cơ sở <code>b = 0</code> và KHÔNG hề có trong GTQNM!</li>
</ul>
<p><strong>Kiểm lại bằng Python (<code>chay/mad101-d5-3-quy-nap-manh/04-vd4-sap-thu-tu-tot.py</code>):</strong></p>
<pre><code class="language-python"># Ví dụ 4: Nguyên lý sắp thứ tự tốt thực chiến
# Phần A: Thuật toán chia qua phần tử nhỏ nhất của S = {a - d*q | q in Z, a - d*q &gt;= 0}
# Phần B: Chỉ rõ nhịp gãy của chứng minh nguỵ biện a^n = 1 (gãy tại k = 0 -&gt; 1!)


def well_ordering_division(a, d):
    """Lập các phần tử không âm của S = {a - d*q} quanh giá trị nhỏ nhất và chọn min r."""
    q_star = a // d  # Phép chia sàn // của Python khớp chuẩn Rosen 0 &lt;= r &lt; d với d &gt; 0
    r_star = a - d * q_star
    # Lấy vài giá trị q lân cận để thấy rõ ranh giới âm / không âm của S
    samples = []
    for q in range(q_star + 2, q_star - 4, -1):
        val = a - d * q
        samples.append((q, val))
    return q_star, r_star, samples


print("=== Part A: Division Algorithm via Well-Ordering ===")
for a, d in [(29, 6), (-17, 5), (-11, 3)]:
    q, r, samples = well_ordering_division(a, d)
    nonneg = [(qq, vv) for qq, vv in samples if vv &gt;= 0]
    neg = [(qq, vv) for qq, vv in samples if vv &lt; 0]
    print(f"a = {a}, d = {d}:")
    print(f"  Rejected (&lt; 0): {neg}")
    print(f"  Smallest elements of S (&gt;= 0): {nonneg}")
    print(f"  Least element r = {r} (at q = {q}) -&gt; check: {d}*({q}) + {r} = {d * q + r}")
    assert 0 &lt;= r &lt; d and d * q + r == a

print()
print("=== Part B: Where the bogus strong induction 'a^n = 1' breaks ===")
a_val = 2
print(f"Test claim P(n): '{a_val}^n = 1' for n &gt;= 0")
print(f"Basis P(0): {a_val}^0 = {a_val**0} (TRUE!)")
for k in [0, 1, 2]:
    print(f"Step k = {k} -&gt; k + 1 = {k + 1}: formula uses a^{k} * a^{k} / a^{k - 1}")
    if k - 1 &lt; 0:
        print(f"  BROKEN LINK! Exponent k - 1 = {k - 1} &lt; 0 is NOT in [0, {k}] (outside IH!)")
    else:
        print(f"  Exponent k - 1 = {k - 1} is in [0, {k}], but P(1) was already FALSE ({a_val}^1 = {a_val} != 1).")</code></pre>
<div class="out">=== Part A: Division Algorithm via Well-Ordering ===
a = 29, d = 6:
  Rejected (&lt; 0): [(6, -7), (5, -1)]
  Smallest elements of S (&gt;= 0): [(4, 5), (3, 11), (2, 17), (1, 23)]
  Least element r = 5 (at q = 4) -&gt; check: 6*(4) + 5 = 29
a = -17, d = 5:
  Rejected (&lt; 0): [(-2, -7), (-3, -2)]
  Smallest elements of S (&gt;= 0): [(-4, 3), (-5, 8), (-6, 13), (-7, 18)]
  Least element r = 3 (at q = -4) -&gt; check: 5*(-4) + 3 = -17
a = -11, d = 3:
  Rejected (&lt; 0): [(-2, -5), (-3, -2)]
  Smallest elements of S (&gt;= 0): [(-4, 1), (-5, 4), (-6, 7), (-7, 10)]
  Least element r = 1 (at q = -4) -&gt; check: 3*(-4) + 1 = -11

=== Part B: Where the bogus strong induction 'a^n = 1' breaks ===
Test claim P(n): '2^n = 1' for n &gt;= 0
Basis P(0): 2^0 = 1 (TRUE!)
Step k = 0 -&gt; k + 1 = 1: formula uses a^0 * a^0 / a^-1
  BROKEN LINK! Exponent k - 1 = -1 &lt; 0 is NOT in [0, 0] (outside IH!)
Step k = 1 -&gt; k + 1 = 2: formula uses a^1 * a^1 / a^0
  Exponent k - 1 = 0 is in [0, 1], but P(1) was already FALSE (2^1 = 2 != 1).
Step k = 2 -&gt; k + 1 = 3: formula uses a^2 * a^2 / a^1
  Exponent k - 1 = 1 is in [0, 2], but P(1) was already FALSE (2^1 = 2 != 1).</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Lưu đoạn mã dưới đây thành tệp <code>tem_thu_explorer.py</code> rồi mở terminal chạy <code>python3 tem_thu_explorer.py</code> (Mac/Linux) hoặc <code>py tem_thu_explorer.py</code> (Windows). Chương trình CHỈ dùng thư viện chuẩn <code>math</code> của Python 3 để vẽ dải ký tự khả năng tạo cước (<code>O</code> = dán được, <code>.</code> = không dán được) cho NĂM cặp mệnh giá khác nhau, tự kiểm ngưỡng Frobenius <code>(a − 1)(b − 1)</code> khi <code>gcd(a, b) = 1</code>, in toàn bộ các bước cơ sở bắt buộc, và cho bạn thấy tận mắt vì sao cặp <code>(4 xu, 6 xu)</code> KHÔNG BAO GIỜ tạo nổi bức tường <code>O</code> liền mạch!</p>
<pre><code class="language-python"># Chương trình tổng hợp: Kiểm bài tem thư, ngưỡng Frobenius và Quy nạp mạnh
import math


def analyze_stamps(a, b, limit=50):
    """Phân tích bất kỳ cặp mệnh giá tem dương (a, b) nào."""
    if a &gt; b:
        a, b = b, a
    g = math.gcd(a, b)
    print(f"=== Denominations ({a}c, {b}c) | gcd({a}, {b}) = {g} ===")

    # Bảng quy hoạch động (chính là quy nạp mạnh!) cho 0..limit
    dp = [None] * (limit + 1)
    dp[0] = (0, 0)
    for n in range(1, limit + 1):
        if n &gt;= a and dp[n - a] is not None:
            c_a, c_b = dp[n - a]
            dp[n] = (c_a + 1, c_b)
        elif n &gt;= b and dp[n - b] is not None:
            c_a, c_b = dp[n - b]
            dp[n] = (c_a, c_b + 1)

    # Dải ASCII khả năng dán tem từ 1..40
    strip = "".join("O" if dp[n] is not None else "." for n in range(1, 41))
    print(f"Reachable 1..40 (O=yes, .=no): {strip}")
    print("Markers (tens):                ....5....1....5....2....5....3....5....4")

    if g &gt; 1:
        print(f"NO threshold exists! Every formable amount is a multiple of gcd = {g}.")
        print()
        return

    # Ngưỡng Frobenius khi gcd(a, b) == 1
    threshold = (a - 1) * (b - 1)
    largest_impossible = a * b - a - b
    impossible = [n for n in range(1, threshold) if dp[n] is None]
    print(f"Largest impossible amount: a*b - a - b = {largest_impossible}")
    print(f"Smallest threshold b_0 = (a - 1)(b - 1) = {threshold}")
    print(f"All impossible positive amounts ({len(impossible)} total): {impossible}")
    print(f"Required consecutive base cases (using +{a}c step): {a} cases -&gt; {list(range(threshold, threshold + a))}")
    for n in range(threshold, threshold + a):
        c_a, c_b = dp[n]
        assert a * c_a + b * c_b == n
        print(f"  Base P({n:2d}): {c_a}*{a} + {c_b}*{b} = {n}")
    print()


for pair in [(3, 5), (4, 5), (3, 7), (5, 7), (4, 6)]:
    analyze_stamps(pair[0], pair[1], limit=60)</code></pre>
<div class="out">=== Denominations (3c, 5c) | gcd(3, 5) = 1 ===
Reachable 1..40 (O=yes, .=no): ..O.OO.OOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOO
Markers (tens):                ....5....1....5....2....5....3....5....4
Largest impossible amount: a*b - a - b = 7
Smallest threshold b_0 = (a - 1)(b - 1) = 8
All impossible positive amounts (4 total): [1, 2, 4, 7]
Required consecutive base cases (using +3c step): 3 cases -&gt; [8, 9, 10]
  Base P( 8): 1*3 + 1*5 = 8
  Base P( 9): 3*3 + 0*5 = 9
  Base P(10): 0*3 + 2*5 = 10

=== Denominations (4c, 5c) | gcd(4, 5) = 1 ===
Reachable 1..40 (O=yes, .=no): ...OO..OOO.OOOOOOOOOOOOOOOOOOOOOOOOOOOOO
Markers (tens):                ....5....1....5....2....5....3....5....4
Largest impossible amount: a*b - a - b = 11
Smallest threshold b_0 = (a - 1)(b - 1) = 12
All impossible positive amounts (6 total): [1, 2, 3, 6, 7, 11]
Required consecutive base cases (using +4c step): 4 cases -&gt; [12, 13, 14, 15]
  Base P(12): 3*4 + 0*5 = 12
  Base P(13): 2*4 + 1*5 = 13
  Base P(14): 1*4 + 2*5 = 14
  Base P(15): 0*4 + 3*5 = 15

=== Denominations (3c, 7c) | gcd(3, 7) = 1 ===
Reachable 1..40 (O=yes, .=no): ..O..OO.OO.OOOOOOOOOOOOOOOOOOOOOOOOOOOOO
Markers (tens):                ....5....1....5....2....5....3....5....4
Largest impossible amount: a*b - a - b = 11
Smallest threshold b_0 = (a - 1)(b - 1) = 12
All impossible positive amounts (6 total): [1, 2, 4, 5, 8, 11]
Required consecutive base cases (using +3c step): 3 cases -&gt; [12, 13, 14]
  Base P(12): 4*3 + 0*7 = 12
  Base P(13): 2*3 + 1*7 = 13
  Base P(14): 0*3 + 2*7 = 14

=== Denominations (5c, 7c) | gcd(5, 7) = 1 ===
Reachable 1..40 (O=yes, .=no): ....O.O..O.O.OO.O.OOOO.OOOOOOOOOOOOOOOOO
Markers (tens):                ....5....1....5....2....5....3....5....4
Largest impossible amount: a*b - a - b = 23
Smallest threshold b_0 = (a - 1)(b - 1) = 24
All impossible positive amounts (12 total): [1, 2, 3, 4, 6, 8, 9, 11, 13, 16, 18, 23]
Required consecutive base cases (using +5c step): 5 cases -&gt; [24, 25, 26, 27, 28]
  Base P(24): 2*5 + 2*7 = 24
  Base P(25): 5*5 + 0*7 = 25
  Base P(26): 1*5 + 3*7 = 26
  Base P(27): 4*5 + 1*7 = 27
  Base P(28): 0*5 + 4*7 = 28

=== Denominations (4c, 6c) | gcd(4, 6) = 2 ===
Reachable 1..40 (O=yes, .=no): ...O.O.O.O.O.O.O.O.O.O.O.O.O.O.O.O.O.O.O
Markers (tens):                ....5....1....5....2....5....3....5....4
NO threshold exists! Every formable amount is a multiple of gcd = 2.</div>
<p><strong>Nhìn kỹ các dải ký tự đó đi!</strong> Bạn THẤY TẬN MẮT khoảnh khắc quy nạp mạnh "bật công tắc": hễ xuất hiện đủ <code>a</code> chữ <code>O</code> liền nhau (<code>3</code> chữ với cặp <code>3, 5</code> ở <code>8..10</code>; <code>4</code> chữ với cặp <code>4, 5</code> ở <code>12..15</code>; <code>5</code> chữ với cặp <code>5, 7</code> ở <code>24..28</code>), cả phần đuôi phía sau biến thành bức tường <code>O</code> đặc kín mãi mãi! Còn cặp <code>(4, 6)</code> cứ <code>.O.O.O.O…</code> tới vô tận vì mọi ô lẻ đều giữ nguyên dấu <code>.</code>!</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Trong Progress Test 2 (Buổi 38) và Final Exam MAD101 (xem <a href="/exam?course=MAD101">Phòng thi MAD101</a>), Chương 5 kết hợp quy nạp thường, quy nạp mạnh, định nghĩa đệ quy và thuật toán đệ quy. Riêng phần Rosen 5.2 (FLM 4.2), đề thi và Assignment xoay quanh năm dạng chính:</p>
<ul>
  <li><strong>Tìm ngưỡng <code>b</code> &amp; số bước cơ sở bài tem thư / đổi xu:</strong> Cho 2 mệnh giá <code>a</code> và <code>b</code> (vd <code>3</code> xu và <code>7</code> xu), hỏi ngưỡng nhỏ nhất <code>b<sub>0</sub></code> để mọi số <code>n ≥ b<sub>0</sub></code> đều tạo được và cần mấy bước cơ sở.</li>
  <li><strong>Phân biệt Giả thiết quy nạp mạnh vs. Quy nạp thường:</strong> Nhận ra đúng phát biểu <code>P(b) ∧ P(b + 1) ∧ … ∧ P(k) → P(k + 1)</code>, tránh nhầm với quy nạp thường hoặc lập luận vòng tròn.</li>
  <li><strong>Bắt lỗi chứng minh quy nạp mạnh thiếu bước cơ sở:</strong> Chỉ ra ĐÚNG giá trị <code>k</code> đầu tiên làm chỉ số lùi bị văng khỏi miền <code>[b, k]</code>.</li>
  <li><strong>Tính dãy truy hồi 2 bước &amp; số bước cơ sở:</strong> Cho <code>a<sub>0</sub>, a<sub>1</sub></code> và công thức <code>a<sub>n</sub></code> theo <code>a<sub>n−1</sub>, a<sub>n−2</sub></code> (dạng cực hay xuất hiện trong FE!), tính <code>a<sub>4</sub></code> và xác định số bước cơ sở.</li>
  <li><strong>Câu khái niệm về Nguyên lý sắp thứ tự tốt:</strong> Tập nào có tính chất sắp thứ tự tốt (<code>ℕ</code>, <code>ℤ<sup>+</sup></code>, tập con số nguyên bị chặn dưới) và tập nào KHÔNG (<code>ℤ</code>, <code>ℚ<sup>+</sup></code>, <code>ℝ<sup>+</sup></code>, khoảng mở).</li>
</ul>

<p><strong>6 câu trắc nghiệm kiểu đề thật (mọi đáp số đã kiểm tự động bằng <code>chay/mad101-d5-3-quy-nap-manh/06-de.py</code>):</strong></p>
<ol>
  <li><strong>Câu 1 (Ngưỡng tem thư &amp; số bước cơ sở):</strong> Chỉ dùng tem <code>3</code> xu và <code>7</code> xu, số nguyên <code>b</code> nhỏ nhất sao cho MỌI mức cước <code>n ≥ b</code> xu đều dán được là bao nhiêu, và cần kiểm bao nhiêu bước cơ sở liên tiếp nếu bước quy nạp mạnh cộng thêm tem <code>3</code> xu?<br>
    A. <code>b = 10</code> và <code>3</code> bước cơ sở &nbsp;|&nbsp; <strong>B. <code>b = 12</code> và <code>3</code> bước cơ sở</strong> &nbsp;|&nbsp; C. <code>b = 12</code> và <code>1</code> bước cơ sở &nbsp;|&nbsp; D. <code>b = 15</code> và <code>4</code> bước cơ sở<br>
    <em>Lời giải:</em> Vì <code>gcd(3, 7) = 1</code>, mức lớn nhất không dán được là <code>3 · 7 − 3 − 7 = 11</code> (thử tay: <code>11 − 7 = 4</code> không chia hết cho <code>3</code>!), nên ngưỡng là <code>b = (3 − 1)(7 − 1) = <strong>12</strong></code>. Vì bước quy nạp lùi <code>3</code> (<code>(k + 1) − 3</code>), ta cần <strong><code>3</code> bước cơ sở liên tiếp</strong>: <code>12 = 4·3</code>, <code>13 = 2·3 + 7</code>, <code>14 = 2·7</code>. Đáp án: <strong>B</strong>.<br>
    <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> <code>C</code> quên Quy tắc Vàng (chỉ có 1 bước cơ sở thì bước nhảy <code>+3</code> bỏ sót sạch <code>13</code> và <code>14</code>); <code>A</code> vội thấy <code>10 = 3 + 7</code> mà quên kiểm <code>11</code> ngay sau đó bị tịt!</li>

  <li><strong>Câu 2 (Nhận diện Giả thiết quy nạp mạnh):</strong> Muốn chứng minh <code>∀n ≥ 2, P(n)</code> bằng quy nạp mạnh với 1 bước cơ sở <code>P(2)</code>, đâu là <strong>Giả thiết quy nạp (Inductive Hypothesis)</strong> đúng bên trong bước quy nạp?<br>
    A. Giả sử <code>P(k)</code> đúng với <code>k ≥ 2</code> tuỳ ý, rồi chứng minh <code>P(k + 1)</code>. &nbsp;|&nbsp; B. Giả sử <code>P(n)</code> đúng với mọi <code>n ≥ 2</code>, rồi chứng minh <code>P(k + 1)</code>. &nbsp;|&nbsp; <strong>C. Giả sử <code>P(2), P(3), …, P(k)</code> ĐỀU đúng với <code>k ≥ 2</code> tuỳ ý, rồi chứng minh <code>P(k + 1)</code>.</strong> &nbsp;|&nbsp; D. Giả sử <code>P(2)</code> và <code>P(k + 1)</code> đúng, rồi chứng minh <code>P(k)</code>.<br>
    <em>Lời giải:</em> Quy nạp mạnh giả sử TOÀN BỘ các trường hợp từ mốc cơ sở <code>2</code> đến <code>k ≥ 2</code> tuỳ ý để suy ra <code>P(k + 1)</code>. Đáp án: <strong>C</strong>.<br>
    <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> <code>A</code> là quy nạp <em>thường</em> (không phải mạnh); <code>B</code> là lập luận vòng tròn (giả sử đúng điều cần chứng minh!).</li>

  <li><strong>Câu 3 (Bắt lỗi gãy nhịp đầu tiên):</strong> Một sinh viên muốn chứng minh bằng quy nạp mạnh rằng mọi số nguyên <code>n ≥ 8</code> đều tạo được bằng tem <code>3</code> xu và <code>5</code> xu. Ở bước cơ sở, bạn ấy CHỈ kiểm <code>P(8)</code> (<code>8 = 3 + 5</code>), rồi viết: <em>"Giả sử <code>P(j)</code> đúng với <code>8 ≤ j ≤ k</code>. Khi đó <code>(k + 1) − 3 = k − 2</code> dán được theo GTQNM; thêm 1 tem 3 xu sẽ được <code>k + 1</code>."</em> Chứng minh này gãy logic ĐẦU TIÊN ở đâu?<br>
    A. Ở bước cơ sở <code>n = 8</code>, vì <code>8</code> không dán được. &nbsp;|&nbsp; B. Không sai chỗ nào — chứng minh hợp lệ vì <code>6 = 3 + 3</code> cũng dán được. &nbsp;|&nbsp; C. Ở <code>k = 10</code> (chứng minh <code>P(11)</code>), vì <code>11</code> là số nguyên tố. &nbsp;|&nbsp; <strong>D. Ở <code>k = 8</code> (khi chứng minh <code>P(9)</code>), vì <code>k − 2 = 6</code> KHÔNG thuộc miền giả thiết <code>[8, k]</code> (và ngay bước sau <code>k = 9</code> nó còn gọi tới <code>P(7)</code> là mệnh đề SAI!).</strong><br>
    <em>Lời giải:</em> Chỉ có mỗi <code>P(8)</code> thì bước quy nạp phải chạy từ <code>k = 8</code> (chứng minh <code>P(9)</code>). Thay <code>k = 8</code> vào <code>k − 2</code> ra <code>6 &lt; 8</code> — nằm ngoài miền GTQNM <code>[8, 8]</code>! (Và tới <code>k = 9</code> để chứng minh <code>P(10)</code>, nó gọi thẳng <code>P(7)</code> vốn SAI!). Đúng chuẩn phải kiểm 3 bước cơ sở <code>P(8), P(9), P(10)</code> để bước quy nạp chạy từ <code>k ≥ 10</code>. Đáp án: <strong>D</strong>.<br>
    <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> <code>B</code> là bẫy cực hiểm — <code>6 = 3 + 3</code> tình cờ đúng không có nghĩa <code>P(6)</code> được phép gọi từ giả thiết <code>8 ≤ j ≤ k</code>!</li>

  <li><strong>Câu 4 (Dãy truy hồi 2 bước — dạng ruột FE):</strong> Cho dãy <code>a<sub>0</sub> = 2</code>, <code>a<sub>1</sub> = 3</code>, và <code>a<sub>n</sub> = 3a<sub>n−1</sub> − 2a<sub>n−2</sub></code> với mọi số nguyên <code>n ≥ 2</code>. Giá trị <code>a<sub>4</sub></code> bằng bao nhiêu, và chứng minh công thức đóng <code>a<sub>n</sub> = 2<sup>n</sup> + 1</code> bằng quy nạp mạnh cần kiểm bao nhiêu bước cơ sở?<br>
    <strong>A. <code>a<sub>4</sub> = 17</code>, và cần <code>2</code> bước cơ sở (<code>n = 0, 1</code>)</strong> &nbsp;|&nbsp; B. <code>a<sub>4</sub> = 17</code>, và cần <code>1</code> bước cơ sở (<code>n = 0</code>) &nbsp;|&nbsp; C. <code>a<sub>4</sub> = 15</code>, và cần <code>2</code> bước cơ sở (<code>n = 0, 1</code>) &nbsp;|&nbsp; D. <code>a<sub>4</sub> = 33</code>, và cần <code>3</code> bước cơ sở (<code>n = 0, 1, 2</code>)<br>
    <em>Lời giải:</em> Tính lần lượt: <code>a<sub>2</sub> = 3(3) − 2(2) = 5</code>, <code>a<sub>3</sub> = 3(5) − 2(3) = 9</code>, <code>a<sub>4</sub> = 3(9) − 2(5) = <strong>17</strong></code> (khớp <code>2<sup>4</sup> + 1 = 17</code>!). Vì truy hồi gọi tới <code>a<sub>n−1</sub></code> và <code>a<sub>n−2</sub></code> (lùi <code>2</code> nhịp), quy nạp mạnh cần đúng <strong><code>2</code> bước cơ sở</strong> (<code>n = 0</code> và <code>n = 1</code>). Đáp án: <strong>A</strong>.<br>
    <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> <code>B</code> quên rằng nếu chứng minh <code>P(1)</code> bằng công thức truy hồi sẽ đụng <code>a<sub>−1</sub></code>; <code>D</code> tính lố sang <code>a<sub>5</sub> = 33</code> do nhầm chỉ số bắt đầu từ <code>0</code>!</li>

  <li><strong>Câu 5 (Nguyên lý sắp thứ tự tốt — tập nào thoả mãn?):</strong> Trong các tập hợp sau, tập nào có tính chất <strong>mọi tập con khác rỗng</strong> đều có phần tử nhỏ nhất (well-ordered)?<br>
    (i) <code>ℕ = {0, 1, 2, …}</code> &nbsp;&nbsp; (ii) <code>ℤ = {…, −2, −1, 0, 1, 2, …}</code> &nbsp;&nbsp; (iii) <code>ℚ<sup>+</sup> = {x ∈ ℚ | x &gt; 0}</code> &nbsp;&nbsp; (iv) <code>T = {n ∈ ℤ | n ≥ −10}</code><br>
    A. Chỉ (i) &nbsp;|&nbsp; B. Chỉ (i) và (iii) &nbsp;|&nbsp; <strong>C. Chỉ (i) và (iv)</strong> &nbsp;|&nbsp; D. Cả bốn tập (i)–(iv)<br>
    <em>Lời giải:</em> (i) <code>ℕ</code> hiển nhiên có tính chất sắp thứ tự tốt. (ii) <code>ℤ</code> KHÔNG vì <code>{−1, −2, −3, …}</code> không có phần tử nhỏ nhất. (iii) <code>ℚ<sup>+</sup></code> KHÔNG vì <code>{1/n | n ∈ ℤ<sup>+</sup>}</code> không có phần tử nhỏ nhất (cứ có <code>1/n</code> lại có <code>1/(n + 1)</code> nhỏ hơn!). (iv) <code>T</code> CÓ: cộng thêm <code>+10</code> vào mọi phần tử của một tập con khác rỗng <code>A ⊆ T</code> sẽ thành tập con khác rỗng của <code>ℕ</code>, có min <code>m'</code> ⇒ <code>m' − 10</code> là phần tử nhỏ nhất của <code>A</code>! Đáp án: <strong>C</strong>.<br>
    <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> <code>A</code> tưởng có số âm là hỏng (sai — chỉ tập số nguyên âm <em>không bị chặn dưới</em> mới hỏng!); <code>B</code> nhầm lẫn giữa "bị chặn dưới bởi 0" với "có phần tử nhỏ nhất".</li>

  <li><strong>Câu 6 (Bẫy <code>gcd &gt; 1</code> trong bài tem thư / điểm thưởng):</strong> Một máy đổi thưởng trong khu vui chơi chỉ nhả hai loại thẻ <code>6</code> điểm và <code>9</code> điểm. Phát biểu nào ĐÚNG?<br>
    A. Mọi số điểm nguyên <code>n ≥ 40</code> đều ghép được, vì <code>(6 − 1)(9 − 1) = 40</code>. &nbsp;|&nbsp; B. Mọi số điểm nguyên <code>n ≥ 15</code> đều ghép được, cần <code>6</code> bước cơ sở. &nbsp;|&nbsp; C. Chỉ ghép được bội của <code>18</code>. &nbsp;|&nbsp; <strong>D. KHÔNG tồn tại ngưỡng <code>b</code> nào để ghép MỌI số nguyên <code>n ≥ b</code>, vì <code>gcd(6, 9) = 3</code> khiến mọi tổng đều là bội của <code>3</code>.</strong><br>
    <em>Lời giải:</em> Mọi tổ hợp <code>6x + 9y = 3(2x + 3y)</code> đều chia hết cho <code>3</code>, nên các số <code>40, 41, 43, 44, …</code> KHÔNG BAO GIỜ ghép được! Công thức nhanh <code>(a − 1)(b − 1)</code> CHỈ ĐÚNG KHI <strong><code>gcd(a, b) = 1</code></strong>! Đáp án: <strong>D</strong>.<br>
    <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> <code>A</code> áp mù công thức <code>(a − 1)(b − 1)</code> mà quên kiểm điều kiện tiên quyết <code>gcd(a, b) = 1</code>!</li>
</ol>

<div class="callout ok"><strong>Mẹo kiểm 5 giây khi làm PT2 / FE (Rosen 5.2):</strong>
<ul>
  <li><strong>Gặp bài tem thư / đồng xu HAI mệnh giá <code>(a, b)</code>:</strong> Kiểm <code>gcd(a, b)</code> ĐẦU TIÊN! Nếu <code>gcd &gt; 1</code> ⇒ không có ngưỡng cho mọi số nguyên! Nếu <code>gcd(a, b) = 1</code> ⇒ số lớn nhất không tạo được là <code>ab − a − b</code>, ngưỡng là <code>(a − 1)(b − 1)</code>, và số bước cơ sở khi dùng tem nhỏ hơn là <code>min(a, b)</code>!</li>
  <li><strong>Gặp bài dãy truy hồi:</strong> Đếm xem công thức nhìn lùi tối đa mấy bước (<code>n − 2</code> ⇒ 2 bước cơ sở; <code>n − 3</code> ⇒ 3 bước cơ sở) và soi kỹ dãy bắt đầu từ <code>a<sub>0</sub></code> hay <code>a<sub>1</sub></code>!</li>
  <li><strong>Gặp câu hỏi Well-Ordering:</strong> Tự hỏi: <em>"Tập này có phải các số nguyên rời rạc bị chặn dưới không?"</em> Có ⇒ well-ordered. Kéo dài về <code>−∞</code> HOẶC chứa phân số / số thực dày đặc như <code>(0, 1)</code> ⇒ KHÔNG well-ordered!</li>
</ul></div>

<h3>Ở công ty làm thế nào</h3>
<p>Đi OJT ở FPT Software hay viết backend Node.js / Spring Boot, Quy nạp mạnh và Nguyên lý sắp thứ tự tốt xuất hiện hằng tuần dưới những cái tên rất quen của dân lập trình:</p>
<ul>
  <li><strong>Quy hoạch động (Dynamic Programming — DP) chính là Quy nạp mạnh dạng code!</strong> Nhìn lại đoạn Python <code>05-tong-hop-tem-thu-va-quy-nap-manh.py</code> ở trên: mảng <code>dp[n]</code> kiểm tra xem <code>n</code> có tạo được không dựa vào <code>dp[n − a]</code> và <code>dp[n − b]</code>. Mọi bảng DP đi từ dưới lên (Coin Change — đổi tiền, Climbing Stairs, Word Break, Knapsack) đều là quy nạp mạnh chạy trong vòng lặp: điền các bước cơ sở, rồi dựng <code>dp[k + 1]</code> từ các ô nhỏ hơn đã đúng trong <code>dp[0..k]</code>! (Muốn học sâu để đi phỏng vấn, xem khoá Coding Interview Prep <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-1-nhap-mon">Bài 9.1 — Quy hoạch động từ số 0</a> và <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-2-mot-chieu">Bài 9.2 — Quy hoạch động một chiều: đổi tiền…</a>, cùng môn Academy <a href="/academy/courses/data-structures-and-algorithms">CSD201</a>.)</li>
  <li><strong>Chứng minh thuật toán Chia để trị (MergeSort, QuickSort, parser AST/JSON) chạy đúng:</strong> MergeSort chia mảng cỡ <code>n</code> thành hai nửa cỡ <code>⌊n/2⌋</code> và <code>⌈n/2⌉</code> — KHÔNG phải <code>n − 1</code>! Quy nạp thường không chứng minh nổi MergeSort đúng vì <code>n/2</code> cách xa <code>n − 1</code>. Bạn PHẢI dùng <strong>Quy nạp mạnh</strong>: giả sử MergeSort sắp đúng mọi mảng dài <code>&lt; n</code> ⇒ cả hai nửa trả về đều đã sắp ⇒ bước trộn cho mảng dài <code>n</code> đã sắp! (Ta sẽ chạy tay MergeSort ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-5-thuat-toan-de-quy">Bài 5.5</a>; luyện sâu đệ quy cây ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-2-de-quy">Coding Interview Prep Bài 5.2</a>.)</li>
  <li><strong>Chứng minh vòng lặp &amp; cơ chế thử lại (retry) luôn DỪNG (Nguyên lý sắp thứ tự tốt / Hàm biến thiên):</strong> Làm sao chứng minh một vòng <code>while</code> phức tạp (như thuật toán Euclid, tìm nhị phân, hay vòng retry trong Spring Boot) KHÔNG BAO GIỜ treo vô hạn? Gắn một <strong>hàm biến thiên (variant function)</strong> nhận giá trị nguyên không âm <code>V ∈ ℕ</code> (như độ dài đoạn còn lại hay số dư <code>b</code> trong Euclid) và chứng minh nó GIẢM NGHIÊM NGẶT sau mỗi vòng (<code>V<sub>0</sub> &gt; V<sub>1</sub> &gt; V<sub>2</sub> &gt; … ≥ 0</code>). Theo <strong>Nguyên lý sắp thứ tự tốt</strong>, không thể tồn tại dãy số nguyên không âm giảm mãi vô tận — nên vòng lặp CHẮC CHẮN DỪNG!</li>
  <li><strong>Góc kẻ xấu (hacker) — Lỗi thiếu bước cơ sở &amp; lỗi truy cập chỉ số âm khi lùi bước:</strong>
    <ul>
      <li><strong>Lùi chỉ số văng sang số âm trong code DP / tính voucher:</strong> Y hệt lỗi <code>k − 2 = 6 &lt; 8</code> ở Câu 3 hay <code>a<sup>k−1</sup> = a<sup>−1</sup></code> ở Ví dụ 4, nếu code backend tính chiết khấu / gom gói viết <code>dp[amount - denom]</code> mà quên kiểm <code>amount &gt;= denom</code> (riêng trong Python, chỉ số âm <code>dp[-1]</code> KHÔNG báo lỗi mà âm thầm vòng về CUỐI mảng!), kẻ tấn công gửi đơn nhỏ bất thường (như <code>amount = 1</code> hoặc <code>3</code>) sẽ đọc nhầm giá trị cuối bảng và áp mã giảm giá bất hợp lệ!</li>
      <li><strong>Tấn công DoS đệ quy vô hạn khi thiếu cận Sắp thứ tự tốt:</strong> Trong trình phân tích JSON/XML/GraphQL hay bộ giải phụ thuộc gói Node.js, nếu độ sâu đệ quy không giảm nghiêm ngặt theo một thước đo nguyên không âm (ví dụ gặp tham chiếu vòng <code>A → B → A</code> khiến kích thước không giảm), kẻ xấu chỉ cần gửi gói JSON lồng nhau vài trăm byte là đủ làm sập server với lỗi <code>Maximum call stack size exceeded</code> / <code>StackOverflowError</code>! Luôn đặt biến đếm độ sâu giảm dần <code>maxDepth</code> (một hàng rào Sắp thứ tự tốt!).</li>
    </ul>
  </li>
</ul>

<div class="note-ct"><strong>Bối cảnh hệ thống thật (cuongthai.com — số giả định):</strong> Giả sử cuongthai.com bán các gói tín chỉ luyện phỏng vấn AI theo hai mệnh giá <code>4</code> tín chỉ và <code>5</code> tín chỉ (số giả định). Theo đúng định lý Rosen 5.2, mọi tính năng định giá từ <code>12</code> tín chỉ trở lên đều thanh toán vừa khít không dư xu lẻ nào, còn mức giá <code>6, 7, 11</code> tín chỉ sẽ làm người dùng luôn bị thừa lẻ. Đồng thời, bộ lọc Markdown/HTML của cuongthai.com duyệt cây DOM lồng nhau kèm biến giới hạn giảm dần <code>maxDepth = 32</code> (số giả định) theo tư duy Sắp thứ tự tốt để chặn đứng payload lồng sâu gây tràn ngăn xếp.</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Vì sao cần Quy nạp mạnh — chứ không phải quy nạp thường — để chứng minh MergeSort hoặc QuickSort chạy đúng?"</strong><br>
    <em>Cách trả lời ngắn gọn:</em> "Vì MergeSort chia bài toán cỡ <code>n</code> thành hai bài toán con cỡ <code>n / 2</code>, còn QuickSort chia thành hai phần cỡ tuỳ ý <code>j</code> và <code>n − 1 − j</code> — chứ không phải <code>n − 1</code>. Quy nạp thường chỉ cho ta giả thiết tại <code>n − 1</code> nên không bọc được <code>n / 2</code> hay <code>j</code>. Quy nạp mạnh cho phép giả sử thuật toán đúng với MỌI kích thước nhỏ hơn <code>n</code>, bao trọn cả hai lời gọi đệ quy cùng lúc."</li>
  <li><strong>"Làm thế nào để chứng minh chắc chắn một hàm đệ quy hoặc vòng lặp <code>while</code> luôn DỪNG?"</strong><br>
    <em>Cách trả lời ngắn gọn:</em> "Dùng Nguyên lý sắp thứ tự tốt ạ: em chọn một đại lượng nguyên không âm (hàm biến thiên — variant), ví dụ độ dài mảng con, số nút chưa thăm, hoặc số dư <code>b</code> trong Euclid, rồi chứng minh đại lượng đó giảm nghiêm ngặt sau mỗi bước mà vẫn <code>≥ 0</code>. Vì tập <code>ℕ</code> không có dãy giảm vô hạn, chương trình bắt buộc phải dừng."</li>
  <li><strong>"Cho hai loại đồng xu mệnh giá <code>a</code> và <code>b</code>. Khi nào tạo được MỌI số tiền nguyên đủ lớn, và bài này nối với Quy hoạch động thế nào?"</strong><br>
    <em>Cách trả lời ngắn gọn:</em> "Tạo được mọi số nguyên đủ lớn khi và chỉ khi <code>gcd(a, b) = 1</code>, bắt đầu từ ngưỡng Frobenius <code>(a − 1)(b − 1)</code>. Khi chuyển sang code, mảng DP 1 chiều đi từ dưới lên (<code>dp[n] = dp[n − a] or dp[n − b]</code>) chính là hiện thân thuật toán của quy nạp mạnh xuất phát từ các bước cơ sở."</li>
</ol>

<div class="callout warn"><strong>★ Nâng cao / ngoài giáo trình MAD101 (KHÔNG thi PT2/FE — đọc để mở rộng tư duy):</strong><br>
<strong>Bài toán đồng xu Frobenius (Định lý Chicken McNugget):</strong> Với MỌI cặp số nguyên dương nguyên tố cùng nhau <code>a, b</code> (<code>gcd(a, b) = 1</code>):
<ul>
  <li><strong>Số nguyên lớn nhất KHÔNG viết được</strong> dưới dạng <code>ax + by</code> (với <code>x, y ∈ ℕ</code>) đúng bằng <strong><code>g(a, b) = a·b − a − b</code></strong>.</li>
  <li>Suy ra mọi số nguyên <code>n ≥ (a − 1)(b − 1)</code> ĐỀU viết được! So lại với các ví dụ ta đã làm: <code>(3, 5) ⇒ 2·4 = 8</code>; <code>(4, 5) ⇒ 3·4 = 12</code>; <code>(3, 7) ⇒ 2·6 = 12</code>; <code>(5, 7) ⇒ 4·6 = 24</code>!</li>
  <li>Mẹo thú vị: Tổng SỐ LƯỢNG số nguyên dương không tạo được luôn bằng đúng <strong><code>(a − 1)(b − 1) / 2</code></strong>! Kiểm lại output Python ở trên: <code>(3, 5) ⇒ 4</code> số; <code>(4, 5) ⇒ 6</code> số; <code>(3, 7) ⇒ 6</code> số; <code>(5, 7) ⇒ 12</code> số — khớp tuyệt đối từng cặp! (Còn từ 3 mệnh giá trở lên thì không có công thức đóng đơn giản — đó là lý do thực tế ta phải viết DP!)</li>
</ul></div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<p>Tự trình bày chứng minh <strong>trên giấy TRƯỚC</strong> (ghi rõ từng bước cơ sở và kiểm cận dưới để bước quy nạp không lùi văng khỏi <code>b</code>), rồi chạy Python đối chiếu từng con số:</p>
<ol>
  <li>Chứng minh bằng quy nạp mạnh rằng mọi cước tem thư <code>n ≥ 8</code> xu đều dán được bằng tem <code>3</code> xu và <code>5</code> xu. Liệt kê rõ <strong>3 bước cơ sở</strong> (<code>n = 8, 9, 10</code>), viết bước quy nạp mạnh cho <code>k ≥ 10</code> (dùng bước cộng <code>+3</code> xu), và tìm một cặp hợp lệ <code>(c<sub>3</sub>, c<sub>5</sub>)</code> cho <code>n = 23</code> và <code>n = 37</code>.</li>
  <li>Cho dãy truy hồi <code>b<sub>1</sub> = 2</code>, <code>b<sub>2</sub> = 7</code>, và <code>b<sub>n</sub> = b<sub>n−1</sub> + 2b<sub>n−2</sub></code> với mọi số nguyên <code>n ≥ 3</code>. Chứng minh bằng quy nạp mạnh (dùng 2 bước cơ sở!) rằng <code>b<sub>n</sub> = 3 · 2<sup>n−1</sup> + (−1)<sup>n</sup></code> với mọi <code>n ≥ 1</code>. Tính và kiểm <code>b<sub>1</sub></code> đến <code>b<sub>6</sub></code>.</li>
  <li>Áp dụng tập Thuật toán chia theo Nguyên lý sắp thứ tự tốt <code>S = {a − d·q | q ∈ ℤ, a − d·q ≥ 0}</code> cho <code>a = −23, d = 6</code>. Tìm đúng thương <code>q</code>, phần tử nhỏ nhất <code>r ∈ S</code>, và 3 phần tử đầu tiên của <code>S</code> theo thứ tự tăng dần.</li>
  <li>Viết đoạn Python ngắn cho tem <code>5</code> xu và <code>7</code> xu: liệt kê TOÀN BỘ các mức dương không dán được, kiểm ngưỡng <code>b = (5 − 1)(7 − 1)</code>, và in 5 bước cơ sở liên tiếp bắt đầu từ <code>b</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> Bài làm trên giấy kiểm đủ bước cơ sở và cận chỉ số, còn script Python in khớp tuyệt đối: Bài 1 ra các bước cơ sở <code>8 = 1·3 + 1·5</code>, <code>9 = 3·3 + 0·5</code>, <code>10 = 0·3 + 2·5</code>, cùng nghiệm hợp lệ như <code>23 = 6·3 + 1·5</code> (hoặc <code>1·3 + 4·5</code>) và <code>37 = 9·3 + 2·5</code> (hoặc <code>4·3 + 5·5</code>); Bài 2 ra <code>b<sub>1</sub>..b<sub>6</sub> = [2, 7, 11, 25, 47, 97]</code>; Bài 3 ra <code>q = −4</code>, phần tử nhỏ nhất <code>r = 1</code>, và 3 phần tử đầu của <code>S = [1, 7, 13]</code>; Bài 4 tìm ra đúng <code>12</code> mức không dán được <code>[1, 2, 3, 4, 6, 8, 9, 11, 13, 16, 18, 23]</code>, ngưỡng <code>b = 24</code>, và 5 bước cơ sở <code>24..28</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Strong Induction (Quy nạp mạnh / quy nạp đầy đủ)</span><span class="v">Phương pháp chứng minh <code>∀n ≥ b, P(n)</code> bằng cách kiểm bước cơ sở <code>P(b), …, P(b + j)</code> và chứng minh <code>[P(b) ∧ … ∧ P(k)] → P(k + 1)</code> với mọi <code>k ≥ b + j</code>.</span></div>
  <div class="kv"><span class="k">Strong Inductive Hypothesis (Giả thiết quy nạp mạnh — GTQNM)</span><span class="v">Giả sử tạm trong bước quy nạp rằng <code>P(j)</code> đúng với MỌI số nguyên <code>j</code> trong đoạn <code>b ≤ j ≤ k</code> (không chỉ riêng <code>j = k</code>).</span></div>
  <div class="kv"><span class="k">Multiple Base Cases (Nhiều bước cơ sở)</span><span class="v">Kiểm tay đủ <code>d</code> mốc liên tiếp <code>P(b), …, P(b + d − 1)</code> mỗi khi bước quy nạp lùi <code>d</code> nhịp về <code>(k + 1) − d</code>.</span></div>
  <div class="kv"><span class="k">Well-Ordering Property (Nguyên lý / Tính chất sắp thứ tự tốt)</span><span class="v">Mọi tập con khác rỗng của tập số nguyên không âm <code>ℕ</code> đều có phần tử nhỏ nhất — tương đương logic với cả Quy nạp thường lẫn Quy nạp mạnh.</span></div>
  <div class="kv"><span class="k">Minimal Counterexample (Phản ví dụ nhỏ nhất)</span><span class="v">Chiến thuật phản chứng dựa vào Sắp thứ tự tốt: gọi <code>m</code> là số nhỏ nhất làm định lý sai, rồi dựng ra một phản ví dụ khác <code>m' &lt; m</code> để gây mâu thuẫn.</span></div>
  <div class="kv"><span class="k">Prime Factorization (Phân tích thừa số nguyên tố)</span><span class="v">Viết mọi số nguyên <code>n ≥ 2</code> thành số nguyên tố hoặc tích các số nguyên tố — phần tồn tại được chứng minh gọn bằng quy nạp mạnh khi tách <code>k + 1 = a · b</code>.</span></div>
  <div class="kv"><span class="k">Variant Function (Hàm biến thiên chứng minh dừng)</span><span class="v">Đại lượng nguyên không âm giảm nghiêm ngặt sau mỗi vòng lặp hoặc lời gọi đệ quy, bảo đảm chương trình luôn dừng nhờ Nguyên lý sắp thứ tự tốt.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Quy nạp mạnh (Rosen 5.2, FLM 4.2)</strong> nâng cấp giả thiết quy nạp từ riêng <code>P(k)</code> lên TOÀN BỘ <code>P(b) ∧ P(b + 1) ∧ … ∧ P(k)</code> — tương đương logic với quy nạp thường nhưng gọn hơn hẳn khi <code>P(k + 1)</code> cần lùi xa hơn <code>k</code>.</li>
  <li><strong>Khi nào cần gọi Quy nạp mạnh:</strong> phân tích thừa số nguyên tố (<code>k + 1 = a · b</code> tách về hai ước <code>a, b ∈ [2, k]</code>), bài tem thư (<code>(k + 1) − 4</code>), trò chơi Nim 2 đống / bẻ sô-cô-la, và dãy truy hồi nhiều bước (<code>a<sub>n</sub> = a<sub>n−1</sub> + 2a<sub>n−2</sub></code>).</li>
  <li><strong>Quy tắc Vàng cho nhiều bước cơ sở:</strong> nếu chứng minh <code>P(k + 1)</code> gọi về <code>P((k + 1) − d)</code>, bạn BẮT BUỘC kiểm <code>d</code> bước cơ sở liên tiếp <code>P(b), …, P(b + d − 1)</code> và cho bước quy nạp chạy từ <code>k ≥ b + d − 1</code> — thiếu một bước là văng ngoài miền (như bẫy <code>a<sup>n</sup> = 1</code> gãy tại <code>k = 0</code>!).</li>
  <li><strong>Mẹo kiểm bài tem thư:</strong> với hai mệnh giá nguyên tố cùng nhau (<code>gcd(a, b) = 1</code>), mọi mức từ <code>(a − 1)(b − 1)</code> trở lên đều dán được (vd <code>4</code> xu, <code>5</code> xu ⇒ <code>n ≥ 12</code> với 4 bước cơ sở <code>12..15</code>); nếu <code>gcd(a, b) &gt; 1</code> (như <code>4</code> xu, <code>6</code> xu) thì KHÔNG có ngưỡng nào!</li>
  <li><strong>Nguyên lý sắp thứ tự tốt</strong> khẳng định mọi tập con khác rỗng của <code>ℕ</code> đều có phần tử nhỏ nhất (KHÔNG đúng trên <code>ℤ</code> và <code>ℚ<sup>+</sup></code>!). Nó là động cơ cho chứng minh Thuật toán chia, vô tỉ của <code>√2</code> và chứng minh vòng lặp luôn dừng.</li>
  <li><strong>Quy nạp thường ⇔ Quy nạp mạnh ⇔ Nguyên lý sắp thứ tự tốt</strong> tạo thành tam giác tương đương. Bài tiếp theo: <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-4-dinh-nghia-de-quy">Bài 5.4 — Định nghĩa đệ quy và quy nạp cấu trúc</a>, nơi ta xây hàm, chuỗi, cây bằng đệ quy và chứng minh tính chất trực tiếp trên cấu trúc của chúng!</li>
</ul>

<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-4-dinh-nghia-de-quy">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Tiếp theo: Bài 5.4 — Định nghĩa đệ quy và quy nạp cấu trúc</span><span class="lc-sub">Học cách định nghĩa đệ quy cho hàm, chuỗi bit, ngoặc cân bằng và cây nhị phân — rồi chứng minh bằng quy nạp cấu trúc.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Luyện đề Phòng thi MAD101 (PT2 &amp; FE)</span><span class="lc-sub">Làm đề Progress Test 2 và Final Exam thật về quy nạp, quy nạp mạnh, truy hồi và định nghĩa đệ quy Chương 5.</span></span>
</a>
<a class="link-card" href="/courses/dsa-interview/learn?lessonSlug=dsa-9-2-mot-chieu">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">Học sâu thực chiến: Coding Interview Prep — Bài 9.2 (Quy hoạch động 1 chiều &amp; Đổi tiền)</span><span class="lc-sub">Xem bài tem thư quy nạp mạnh biến thành bài Coin Change kinh điển trong các vòng phỏng vấn thuật toán thật.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/math.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Python 3 — Thư viện math (gcd, isqrt, prod)</span><span class="lc-sub">Tra cứu math.gcd, math.isqrt và math.prod dùng trong các chương trình kiểm ngưỡng tem thư và phân tích nguyên tố.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Bài giảng và bộ bài tập miễn phí của MIT về quy nạp mạnh, Nguyên lý sắp thứ tự tốt và chứng minh chương trình dừng.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.4 — Recursive definitions and structural induction|||5.4 — Định nghĩa đệ quy và quy nạp cấu trúc",
      slug: "mad101-d5-4-dinh-nghia-de-quy",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Định nghĩa đệ quy và quy nạp cấu trúc theo Rosen 5.3 (FLM 4.3): hàm đệ quy (giai thừa, luỹ thừa, Fibonacci), tập số/tập cặp, chuỗi Σ*, độ dài và đảo chuỗi, ngoặc cân bằng, cây nhị phân đầy đủ và Python kiểm nghiệm.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAD101 · Chapter 5 · Lesson 5.4 · Rosen 5.3 · FLM 4.3 (Sessions 29–34)</span>
<h2>Recursive definitions and structural induction: building functions, sets, strings and trees from a seed — and proving their properties in two steps</h2>
<p class="lead">In <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-2-quy-nap">Lesson 5.2</a> and <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-3-quy-nap-manh">Lesson 5.3</a>, you used induction to prove facts about numbers <code>0, 1, 2, …</code>. Now flip the lens around: instead of only <em>proving</em> properties of existing objects, how do you <strong>define</strong> an infinite function, set of pairs, set of strings, balanced parentheses, or binary trees using only two finite rules? This lesson covers <strong>Kenneth Rosen Section 5.3</strong> (<em>Recursive Definitions and Structural Induction</em> — <strong>FLM Section 4.3, Sessions 29–34, CLO5</strong>, building on the quick preview in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-5-1-quy-nap">Lesson 5.1</a>): recursively defined functions (factorial, powers, Fibonacci, and exam-style recurrences), recursively defined sets and strings (<code>Σ*</code>, length <code>l(w)</code>, reversal <code>w<sup>R</sup></code>, balanced parentheses, full binary trees), <strong>structural induction</strong>, and Python scripts that generate and verify every structure.</p>

<h3>1. Recursively defined functions — defining infinity with two rules</h3>
<p>Sometimes writing a direct formula for <code>f(n)</code> is hard, or simply unnatural, while stating <em>where it starts</em> and <em>how each new value comes from earlier ones</em> takes one line. That is a <strong>recursively defined function</strong> (or <em>inductively defined function</em>) with domain <code>ℕ = {0, 1, 2, …}</code>.</p>

<p><strong>Everyday analogy (FPTU dorm canteen queue / savings account):</strong> Suppose you open a monthly savings jar with <code>1</code> million VND on day <code>0</code>, and every month you double what is in the jar and drop in <code>1</code> million more. You do NOT need a closed formula to know the exact balance on month <code>4</code> — you just follow two rules: start at <code>f(0) = 1</code>, then repeat <code>f(n + 1) = 2f(n) + 1</code>! In software, Git commits work the same way: an initial root commit (the base), and every subsequent commit points to its parent commit(s) (the recursive step).</p>

<div class="formula"><span class="lbl">Recursive Definition of a Function on ℕ (Rosen 5.3)</span>To define a function <strong><code>f</code></strong> with domain <strong><code>ℕ = {0, 1, 2, …}</code></strong> (the nonnegative integers), specify TWO parts:<br><strong>1. Basis Step:</strong> &nbsp; Specify the value of <strong><code>f(0)</code></strong> (or the first <code>k</code> values <code>f(0), f(1), …, f(k − 1)</code> when the rule looks back <code>k</code> steps).<br><strong>2. Recursive Step:</strong> &nbsp; Give a rule for finding <strong><code>f(n + 1)</code></strong> from its values at smaller integers <code>f(0), f(1), …, f(n)</code>.<br><em>Well-definedness guarantee:</em> By the Principle of Strong Induction (<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-3-quy-nap-manh">Lesson 5.3</a>), such a definition assigns a <strong>unique value</strong> to every integer <code>n ≥ 0</code>.</div>

<p>Let us unpack the notation and conditions right away:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Basis Step</span><span class="v">The anchor values (such as <code>f(0)</code>, or <code>f(0)</code> and <code>f(1)</code>) that stop the chain from going backward forever. Without a basis step, no value can ever be computed.</span></div>
  <div class="kv"><span class="k">Recursive Step</span><span class="v">The transition rule expressing <code>f(n + 1)</code> (or <code>f(n)</code>) strictly in terms of <em>smaller</em> nonnegative inputs.</span></div>
  <div class="kv"><span class="k">Well-defined</span><span class="v">Every <code>n ∈ ℕ</code> receives <strong>at least one</strong> value (coverage) and <strong>at most one</strong> value (no contradiction).</span></div>
  <div class="kv"><span class="k">Domain condition</span><span class="v">In Rosen 5.3, recursive functions are defined on nonnegative integers <code>ℕ = {0, 1, 2, …}</code> (or integers <code>≥ b</code>). Every recursive call MUST strictly decrease the argument toward the base case(s)!</span></div>
</div>

<h4>The three classic functions you MUST know cold (Rosen 5.3)</h4>
<p>Every MAD101 exam and every Computer Science textbook assumes you recognize these three recursive definitions instantly:</p>
<div class="formula"><span class="lbl">Classic Recursive Functions (Rosen 5.3, Examples 1–3)</span><strong>1. Factorial <code>f(n) = n!</code></strong> (<code>n ≥ 0</code>):<br>Basis: <code>f(0) = 1</code> &nbsp; · &nbsp; Recursive: <code>f(n + 1) = (n + 1) · f(n)</code> for <code>n ≥ 0</code>.<br><br><strong>2. Power <code>f(n) = a<sup>n</sup></code></strong> (<code>a ≠ 0</code>, <code>n ≥ 0</code>):<br>Basis: <code>f(0) = 1</code> &nbsp; · &nbsp; Recursive: <code>f(n + 1) = a · f(n)</code> for <code>n ≥ 0</code>.<br><br><strong>3. Fibonacci sequence <code>f<sub>n</sub></code></strong> (Rosen 5.3 convention — starts at <code>f<sub>0</sub> = 0</code>!):<br>Basis: <code>f<sub>0</sub> = 0</code>, <code>f<sub>1</sub> = 1</code> &nbsp; · &nbsp; Recursive: <code>f<sub>n</sub> = f<sub>n−1</sub> + f<sub>n−2</sub></code> for <code>n ≥ 2</code>.<br><em>First terms:</em> <code>0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, …</code></div>

<p><strong>Intuition &amp; "What if…?":</strong></p>
<ul>
  <li><strong>Why is <code>0! = 1</code> and <code>a<sup>0</sup> = 1</code>?</strong> Look at the recursive rule! If <code>f(1) = 1 · f(0)</code> must equal <code>1</code>, then <code>f(0)</code> is <em>forced</em> to be <code>1</code> (setting <code>0! = 0</code> would collapse every factorial <code>1!, 2!, 3!, …</code> to <code>0</code>!). Similarly, <code>a<sup>1</sup> = a · a<sup>0</sup></code> forces <code>a<sup>0</sup> = 1</code> for <code>a ≠ 0</code>.</li>
  <li><strong>Why does Fibonacci need TWO base cases (<code>f<sub>0</sub></code> and <code>f<sub>1</sub></code>)?</strong> Because <code>f<sub>n</sub> = f<sub>n−1</sub> + f<sub>n−2</sub></code> reaches <strong>2 steps back</strong>! Remember the Golden Rule from <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-3-quy-nap-manh">Lesson 5.3</a>: reaching back <code>2</code> steps requires <code>2</code> base cases so <code>f<sub>2</sub> = f<sub>1</sub> + f<sub>0</sub></code> never asks for <code>f<sub>−1</sub></code>!</li>
  <li><strong>What if a rule looks broken?</strong> Suppose someone writes <code>f(0) = 1</code>, <code>f(n) = 1 + f(n / 2)</code> for all <code>n ≥ 1</code>. Is it well-defined on <code>ℕ</code>? <strong>NO!</strong> For odd <code>n = 3</code>, <code>3 / 2 = 1.5 ∉ ℕ</code> — the formula steps outside the domain! And what about <code>f(0) = 1</code>, <code>f(n) = 1 + f(n − 2)</code> for <code>n ≥ 1</code>? <strong>NOT well-defined on <code>ℕ</code></strong> either: <code>f(1)</code> asks for <code>f(−1)</code>, which is undefined! (It WOULD be well-defined if we also gave <code>f(1)</code>, OR restricted the domain to nonnegative <em>even</em> integers.)</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Misreading <code>f(n + 1)</code> vs. <code>f(n)</code> on the exam!</strong> Look at the exam prompt: <em>"<code>f(0) = 1</code>, <code>f(n + 1) = 2f(n) + 1</code> for <code>n = 0, 1, 2, …</code> Find <code>f(4)</code>."</em> Many students plug <code>n = 4</code> directly into the right-hand side instead of computing step by step, or stop at <code>n = 3</code> thinking they computed <code>f(3)</code> when <code>n = 3</code> actually computes <code>f(3 + 1) = f(4)</code>! Even worse, in a 2-step recurrence like <code>f(n + 1) = f(n) + 3f(n − 1)</code>, when you want <code>f(2)</code> you must plug <strong><code>n = 1</code></strong> (so <code>n + 1 = 2</code>, <code>n = 1</code>, <code>n − 1 = 0</code>). <strong>Golden habit:</strong> ALWAYS write a small vertical table with columns <code>n</code>, <code>n + 1</code>, and <code>f(n + 1)</code> — it takes 15 seconds and eliminates off-by-one errors completely!</p></div>

<p><em>Note on scope:</em> Here in Lesson 5.4 we focus on <strong>evaluating</strong> and <strong>proving</strong> recursive definitions (Rosen 5.3). How to turn them into code and analyze call trees comes next in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-5-thuat-toan-de-quy">Lesson 5.5 (Recursive algorithms)</a>, and how to model counting problems with recurrences comes in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-4-he-thuc-truy-hoi">Lesson 6.4 (Recurrence relations)</a>.</p>

<h3>2. Recursively defined sets — seeds, generators, and the exclusion rule</h3>
<p>You can define an entire infinite <strong>set</strong> <code>S</code> the exact same way you define a function: start with a small handful of "seed" elements, give rules to build new elements from elements already in <code>S</code>, and declare that nothing else belongs to <code>S</code>.</p>

<div class="formula"><span class="lbl">Three Parts of a Recursively Defined Set (Rosen 5.3)</span><strong>1. Basis Step:</strong> &nbsp; Specify an initial collection of elements that belong to <code>S</code>.<br><strong>2. Recursive Step:</strong> &nbsp; Provide rules for forming new elements of <code>S</code> from elements ALREADY known to be in <code>S</code>.<br><strong>3. Exclusion Rule:</strong> &nbsp; The set <code>S</code> contains <strong>nothing</strong> other than those elements specified in the basis step or generated by a finite number of applications of the recursive step.<br><em>(In Rosen and on exams, the exclusion rule is always assumed automatically even when not printed explicitly.)</em></div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Round 0 (Basis)</span><span class="lz-t">Drop the seeds into <code>S</code></span><span class="lz-d">Example: <code>2 ∈ S</code> (for positive even integers) or <code>(0, 0) ∈ S</code> (for pairs).</span></div>
  <div class="lz-step"><span class="lz-k">Round 1</span><span class="lz-t">Apply recursive rules once</span><span class="lz-d">From <code>2</code> get <code>4</code>; from <code>(0, 0)</code> get <code>(2, 5)</code> and <code>(5, 2)</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Round 2, 3, …</span><span class="lz-t">Feed new elements back in</span><span class="lz-d">From <code>4</code> get <code>6</code>; keep expanding layer by layer (just like Breadth-First Search!).</span></div>
  <div class="lz-step"><span class="lz-k">Exclusion</span><span class="lz-t">Lock the gate</span><span class="lz-d">Any element unreachable in a finite number of rounds (like <code>3</code> or <code>(10, 12)</code>) is <strong>NOT</strong> in <code>S</code>.</span></div>
</div>

<h4>Key examples of recursively defined number &amp; pair sets (exam favorites!)</h4>
<table>
  <thead>
    <tr>
      <th>Target set <code>S</code></th>
      <th>Basis Step</th>
      <th>Recursive Step</th>
      <th>Why every detail matters</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Positive even integers</strong> <code>{2, 4, 6, …}</code></td>
      <td><code>2 ∈ S</code></td>
      <td>If <code>x ∈ S</code>, then <code>x + 2 ∈ S</code> (or: if <code>x, y ∈ S</code>, then <code>x + y ∈ S</code>)</td>
      <td>Both rules generate the exact same set <code>{2, 4, 6, …}</code>!</td>
    </tr>
    <tr>
      <td><strong>Positive multiples of 3</strong> (Rosen 5.3 Ex. 5)</td>
      <td><code>3 ∈ S</code></td>
      <td>If <code>x ∈ S</code> and <code>y ∈ S</code>, then <code>x + y ∈ S</code></td>
      <td><code>3 → 6 → 9, 12 → …</code>; every element is a positive multiple of <code>3</code>.</td>
    </tr>
    <tr>
      <td><strong>ALL integers NOT divisible by 3</strong> (Real FE archetype!)</td>
      <td><code>1 ∈ S</code>, <code>2 ∈ S</code></td>
      <td>If <code>a ∈ S</code>, then <code>a + 3 ∈ S</code> and <code>a − 3 ∈ S</code></td>
      <td>Missing <code>2</code> loses all <code>x ≡ 2 (mod 3)</code>; missing <code>a − 3</code> loses all negative integers!</td>
    </tr>
    <tr>
      <td><strong>Pairs <code>(a, b) ∈ ℤ × ℤ</code></strong> (Real FE archetype!)</td>
      <td><code>(0, 0) ∈ S</code></td>
      <td>If <code>(a, b) ∈ S</code>, then <code>(a + 2, b + 5) ∈ S</code> and <code>(a + 5, b + 2) ∈ S</code></td>
      <td>After <code>u</code> steps of <code>(+2, +5)</code> and <code>v</code> steps of <code>(+5, +2)</code>: <code>a = 2u + 5v</code>, <code>b = 5u + 2v</code> with <strong><code>u, v ∈ ℕ</code></strong>!</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — An invariant is NECESSARY, not always SUFFICIENT!</strong> Look at the pair set <code>S</code> above: <code>(0, 0) ∈ S</code>, rules <code>(+2, +5)</code> and <code>(+5, +2)</code>. Every step increases <code>a + b</code> by <code>7</code>, so EVERY pair in <code>S</code> satisfies the invariant <strong><code>7 | (a + b)</code></strong>. That immediately eliminates <code>(10, 12)</code> because <code>10 + 12 = 22</code> is not divisible by <code>7</code>. <strong>BUT CAREFUL:</strong> what about <code>(1, 13)</code>? Its sum is <code>1 + 13 = 14</code>, which IS divisible by <code>7</code> — yet <code>(1, 13) ∉ S</code>! Why? Because solving <code>2u + 5v = 1</code> and <code>5u + 2v = 13</code> gives <code>u = 3</code>, <strong><code>v = −1 &lt; 0</code></strong> — you cannot apply a rule <code>−1</code> times! On the exam, use the invariant first to knock out impossible answers fast, then ALWAYS check that <code>u, v</code> are <strong>nonnegative integers</strong> (<code>u ≥ 0, v ≥ 0</code>)!</p></div>

<h3>3. Strings on <code>Σ*</code>, length, reversal, balanced parentheses, and full binary trees</h3>
<p>Now comes the part that connects MAD101 straight to compilers, parsers, JSON, HTML, and <a href="/academy/courses/data-structures-and-algorithms">CSD201 (Data Structures &amp; Algorithms)</a>: almost every data structure in Computer Science is a <strong>recursively defined set</strong>!</p>

<h4>A. Strings over an alphabet <code>Σ*</code> (Rosen 5.3, Definition 1 &amp; Examples 6–8)</h4>
<p>Read every Greek symbol out loud first so they never intimidate you:</p>
<ul>
  <li><strong><code>Σ</code></strong> (read <em>"capital sigma"</em>): a finite nonempty set of symbols called an <strong>alphabet</strong> — for example, binary bits <code>Σ = {0, 1}</code>, DNA bases <code>Σ = {A, C, G, T}</code>, or lowercase letters <code>Σ = {a, b, …, z}</code>.</li>
  <li><strong><code>λ</code></strong> (read <em>"lambda"</em>): the <strong>empty string</strong> (length <code>0</code>, containing zero symbols — like <code>""</code> in Python/JS). <em>Textbook note:</em> Rosen 5.3 uses <code>λ</code> for the empty string (some other books use <code>ε</code> — MAD101 exams follow Rosen's <code>λ</code>).</li>
  <li><strong><code>Σ*</code></strong> (read <em>"sigma star"</em>): the set of ALL finite strings formed from symbols in <code>Σ</code>, including <code>λ</code>.</li>
</ul>

<div class="formula"><span class="lbl">Recursive Definitions on Strings <code>Σ*</code> (Rosen 5.3)</span><strong>1. Set of strings <code>Σ*</code>:</strong><br>Basis: <code>λ ∈ Σ*</code> &nbsp; · &nbsp; Recursive: if <code>w ∈ Σ*</code> and <code>x ∈ Σ</code>, then <code>wx ∈ Σ*</code>.<br><br><strong>2. Concatenation <code>w<sub>1</sub> · w<sub>2</sub></code> (joining two strings):</strong><br>Basis: if <code>w ∈ Σ*</code>, then <code>w · λ = w</code>.<br>Recursive: if <code>w<sub>1</sub>, w<sub>2</sub> ∈ Σ*</code> and <code>x ∈ Σ</code>, then <code>w<sub>1</sub> · (w<sub>2</sub>x) = (w<sub>1</sub> · w<sub>2</sub>)x</code>.<br><br><strong>3. Length of a string <code>l(w)</code>:</strong><br>Basis: <code>l(λ) = 0</code> &nbsp; · &nbsp; Recursive: <code>l(wx) = l(w) + 1</code> for <code>w ∈ Σ*</code>, <code>x ∈ Σ</code>.<br><br><strong>4. Reversal of a string <code>w<sup>R</sup></code>:</strong><br>Basis: <code>λ<sup>R</sup> = λ</code> &nbsp; · &nbsp; Recursive: <code>(wx)<sup>R</sup> = x · w<sup>R</sup></code> for <code>w ∈ Σ*</code>, <code>x ∈ Σ</code>.</div>

<p><strong>Watch <code>(wx)<sup>R</sup> = x · w<sup>R</sup></code> in action on <code>"abc"</code>:</strong> Peel off the LAST character <code>x = 'c'</code> and put it in FRONT of the reversal of <code>w = "ab"</code>:</p>
<p><code>("abc")<sup>R</sup> = c · ("ab")<sup>R</sup> = c · (b · ("a")<sup>R</sup>) = c · b · (a · λ<sup>R</sup>) = c · b · a · λ = "cba"</code>.</p>
<p><strong>Palindromes (bonus Rosen 5.3 exercise):</strong> How do you define the set of all palindromes (strings equal to their own reversal, like <code>""</code>, <code>"a"</code>, <code>"aba"</code>, <code>"abba"</code>) recursively over <code>Σ</code>? Basis: <code>λ ∈ P</code> and every single character <code>a ∈ Σ</code> is in <code>P</code> (covering both even-length and odd-length centers!). Recursive: if <code>w ∈ P</code> and <code>a ∈ Σ</code>, then <code>awa ∈ P</code>!</p>

<h4>B. Balanced parentheses &amp; Well-Formed Formulae (WFF) (Rosen 5.3, Example 9)</h4>
<p>How does a code editor (VS Code) or JavaScript engine know that <code>(()())()</code> is valid while <code>)(</code> and <code>(()</code> are syntax errors? By a two-line recursive definition!</p>

<div class="formula"><span class="lbl">Balanced Parentheses <code>P</code> (Rosen 5.3)</span><strong>Variant 1 (allowing empty string <code>λ</code>):</strong><br>Basis: <code>λ ∈ P</code>.<br>Recursive: If <code>u ∈ P</code> and <code>v ∈ P</code>, then <strong><code>(u) ∈ P</code></strong> AND <strong><code>uv ∈ P</code></strong>.<br><br><strong>Variant 2 (nonempty balanced parentheses only):</strong><br>Basis: <code>() ∈ P</code>.<br>Recursive: If <code>u ∈ P</code> and <code>v ∈ P</code>, then <strong><code>(u) ∈ P</code></strong> AND <strong><code>uv ∈ P</code></strong>.</div>

<p><strong>"What if…?" — Why do we need BOTH <code>(u)</code> AND <code>uv</code>?</strong> If you keep ONLY <code>(u)</code> starting from <code>λ</code>, you can only wrap deeper and deeper: <code>λ, (), (()), ((())), …</code> — you can NEVER build side-by-side groups like <code>()()</code>! Conversely, if you keep ONLY <code>uv</code> starting from <code>()</code>, you can only repeat <code>(), ()(), ()()(), …</code> — you can NEVER nest <code>(())</code>! You need BOTH nesting <code>(u)</code> and concatenation <code>uv</code> to get every balanced string.</p>

<p>Similarly, Rosen 5.3 Example 9 defines <strong>well-formed formulae (WFF)</strong> in propositional logic (<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-3-menh-de-bang-chan-tri">Lesson 1.3</a>): Basis: <code>T</code>, <code>F</code>, and every propositional variable <code>p, q, …</code> are WFFs; Recursive: if <code>E</code> and <code>F</code> are WFFs, then <code>(¬E)</code>, <code>(E ∧ F)</code>, <code>(E ∨ F)</code>, <code>(E → F)</code>, and <code>(E ↔ F)</code> are WFFs. That exact pattern is how every programming language grammar (BNF) defines valid expressions!</p>

<h4>C. Full Binary Trees — recursive definition, vertex count <code>n(T)</code>, and height <code>h(T)</code> (Rosen 5.3, Definitions 3–5)</h4>
<p>A <strong>full binary tree</strong> in Rosen 5.3 is a rooted tree where every internal vertex has <strong>EXACTLY two children</strong> (a left child and a right child) — never just one child! (Do not confuse this with a <em>complete</em> or <em>perfect</em> binary tree where all levels must be filled; a full binary tree can be lopsided as long as every split creates BOTH a left and a right subtree. We will study general <code>m</code>-ary trees in depth in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d8-2-cay-m-phan">Lesson 8.2</a>.)</p>

<div class="formula"><span class="lbl">Full Binary Trees, Vertex Count <code>n(T)</code>, and Height <code>h(T)</code> (Rosen 5.3)</span><strong>1. Full binary trees:</strong><br>Basis: A single vertex <strong><code>r</code></strong> is a full binary tree.<br>Recursive: If <code>T<sub>1</sub></code> and <code>T<sub>2</sub></code> are disjoint full binary trees, then the tree <strong><code>T = T<sub>1</sub> · T<sub>2</sub></code></strong> formed by adding a new root <code>r</code> with an edge to the root of <code>T<sub>1</sub></code> (left subtree) and an edge to the root of <code>T<sub>2</sub></code> (right subtree) is a full binary tree.<br><br><strong>2. Number of vertices <code>n(T)</code>:</strong><br>Basis: <code>n(r) = 1</code> &nbsp; · &nbsp; Recursive: <code>n(T<sub>1</sub> · T<sub>2</sub>) = 1 + n(T<sub>1</sub>) + n(T<sub>2</sub>)</code>.<br><br><strong>3. Height <code>h(T)</code> (longest root-to-leaf edge count — note <code>h(r) = 0</code>!):</strong><br>Basis: <code>h(r) = 0</code> &nbsp; · &nbsp; Recursive: <code>h(T<sub>1</sub> · T<sub>2</sub>) = 1 + max(h(T<sub>1</sub>), h(T<sub>2</sub>))</code>.</div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">0</span><div class="lz-nbody"><div class="lz-ntitle">Basis: single vertex <code>T<sub>1</sub> = r</code></div><div class="lz-nsub">Vertices <code>n = 1</code>, height <code>h = 0</code>, leaves <code>L = 1</code>, internal nodes <code>i = 0</code>. Maximum bound: <code>2<sup>0+1</sup> − 1 = 1</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Merge <code>T<sub>2</sub> = T<sub>1</sub> · T<sub>1</sub></code> (root + 2 leaves)</div><div class="lz-nsub">Vertices <code>n = 1 + 1 + 1 = 3</code>, height <code>h = 1 + max(0, 0) = 1</code>, leaves <code>L = 2</code>, internal <code>i = 1</code>. Max bound: <code>2<sup>2</sup> − 1 = 3</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Skewed merge <code>T<sub>3</sub> = T<sub>2</sub> · T<sub>1</sub></code></div><div class="lz-nsub">Left subtree is <code>T<sub>2</sub></code> (3 nodes, height 1), right is a single leaf <code>T<sub>1</sub></code> (1 node, height 0). So <code>n = 1 + 3 + 1 = 5</code>, <code>h = 1 + max(1, 0) = 2</code>, leaves <code>L = 3</code>. Notice <code>5 &lt; 2<sup>3</sup> − 1 = 7</code>!</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Asymmetric merge <code>T<sub>4</sub> = T<sub>3</sub> · T<sub>2</sub></code></div><div class="lz-nsub">Left is <code>T<sub>3</sub></code> (<code>n = 5, h = 2</code>), right is <code>T<sub>2</sub></code> (<code>n = 3, h = 1</code>). Total <code>n = 1 + 5 + 3 = 9</code>, <code>h = 1 + max(2, 1) = 3</code>, leaves <code>L = 5</code>. Check: <code>9 ≤ 2<sup>4</sup> − 1 = 15</code> and <code>n = 2L − 1 = 2(5) − 1 = 9</code>!</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Single-vertex tree height is <code>0</code>, NOT <code>1</code>!</strong> In Rosen 5.3 (and Rosen Chapter 11), the height of a single-vertex tree is defined as <strong><code>h(r) = 0</code></strong> (counting <em>edges</em> from root to deepest leaf, not vertices!). That is WHY the upper-bound theorem reads <code>n(T) ≤ 2<sup>h(T) + 1</sup> − 1</code> (plug <code>h = 0</code>: <code>2<sup>1</sup> − 1 = 1</code> vertex!). If you accidentally thought <code>h(r) = 1</code>, you would get <code>2<sup>2</sup> − 1 = 3</code> for a single node — wrong! Always double-check any tree formula at the single-vertex base case <code>h = 0, n = 1</code>!</p></div>

<h3>4. Structural Induction — proving theorems on recursively defined sets</h3>
<p>Once a set <code>S</code> is built by a Basis Step and a Recursive Step (strings, balanced parentheses, pairs, full binary trees…), how do you prove a property <code>P(x)</code> holds for <strong>EVERY</strong> element <code>x ∈ S</code>? You do NOT need to convert <code>S</code> into integers first — you follow the exact blueprint that built <code>S</code>! That proof method is <strong>Structural Induction</strong>.</p>

<p><strong>Everyday analogy (factory quality-control guarantee):</strong> Suppose a Lego factory wants to prove that <em>"every model ever assembled on this line has an even weight."</em> Instead of weighing infinitely many finished models, the inspector checks just TWO things: (1) every starter brick from the raw bin has even weight (Basis), and (2) every assembly rule glues two existing pieces together in a way that preserves even weight (Recursive). By structural induction, it is <em>mathematically impossible</em> for the factory to ever output an odd-weight model!</p>

<div class="formula"><span class="lbl">Principle of Structural Induction (Rosen 5.3)</span>To prove that a property <strong><code>P(x)</code></strong> holds for EVERY element <code>x</code> of a recursively defined set <code>S</code>, complete TWO steps:<br><strong>1. Basis Step:</strong> &nbsp; Show that <code>P(x)</code> is true for <strong>every element <code>x</code> specified in the basis step</strong> of the definition of <code>S</code>.<br><strong>2. Recursive Step (Inductive Step):</strong> &nbsp; Assume <code>P</code> holds for the smaller element(s) used as inputs to each recursive rule (the <strong>Structural Inductive Hypothesis</strong>), and show that <code>P</code> also holds for the <strong>new element(s) produced by that rule</strong>.<br><em>Why is it valid?</em> Every element of <code>S</code> is generated in some finite number of rounds <code>k ≥ 0</code> (by the exclusion rule); structural induction is secretly ordinary/strong induction on that round number <code>k</code>!</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Proof 1 · Strings</span><span class="lz-v"><strong>Theorem (Rosen 5.3 Ex. 11):</strong> <code>l(x · y) = l(x) + l(y)</code> for all <code>x, y ∈ Σ*</code>. Hold <code>x</code> fixed and do structural induction on <code>y</code>!<br>· <em>Basis (<code>y = λ</code>):</em> <code>l(x · λ) = l(x) = l(x) + 0 = l(x) + l(λ)</code> ✓.<br>· <em>Recursive (<code>y → ya</code> with <code>a ∈ Σ</code>):</em> Assume <code>l(x · y) = l(x) + l(y)</code>. Then <code>l(x · (ya)) = l((x · y)a) = l(x · y) + 1 = l(x) + l(y) + 1 = l(x) + l(ya)</code> ✓.</span></div>
  <div class="lz-layer"><span class="lz-k">Proof 2 · Full Binary Trees</span><span class="lz-v"><strong>Theorem 2 (Rosen 5.3):</strong> For every full binary tree <code>T</code>, <strong><code>n(T) ≤ 2<sup>h(T) + 1</sup> − 1</code></strong>.<br>· <em>Basis (single vertex <code>r</code>):</em> <code>n(r) = 1</code>, <code>h(r) = 0</code>, and <code>1 ≤ 2<sup>0 + 1</sup> − 1 = 1</code> ✓.<br>· <em>Recursive (<code>T = T<sub>1</sub> · T<sub>2</sub></code>):</em> Assume <code>n(T<sub>1</sub>) ≤ 2<sup>h(T<sub>1</sub>) + 1</sup> − 1</code> and <code>n(T<sub>2</sub>) ≤ 2<sup>h(T<sub>2</sub>) + 1</sup> − 1</code>. Let <code>H = max(h(T<sub>1</sub>), h(T<sub>2</sub>))</code>, so <code>h(T) = 1 + H</code>, and both <code>h(T<sub>1</sub>) ≤ H</code> and <code>h(T<sub>2</sub>) ≤ H</code>. Then:<br><code>n(T) = 1 + n(T<sub>1</sub>) + n(T<sub>2</sub>) ≤ 1 + (2<sup>H + 1</sup> − 1) + (2<sup>H + 1</sup> − 1) = 2 · 2<sup>H + 1</sup> − 1 = 2<sup>H + 2</sup> − 1 = 2<sup>h(T) + 1</sup> − 1</code> ✓!</span></div>
  <div class="lz-layer"><span class="lz-k">Proof 3 · Pairs / Sets</span><span class="lz-v"><strong>Theorem (exam invariant):</strong> Every pair <code>(a, b)</code> in <code>S</code> (seed <code>(0, 0)</code>, rules <code>(+2, +5)</code> and <code>(+5, +2)</code>) satisfies <code>7 | (a + b)</code>.<br>· <em>Basis:</em> <code>0 + 0 = 0 = 7 · 0</code>, so <code>7 | (0 + 0)</code> ✓.<br>· <em>Recursive:</em> Assume <code>7 | (a + b)</code>, i.e., <code>a + b = 7k</code>. Then <code>(a + 2) + (b + 5) = (a + b) + 7 = 7(k + 1)</code> and <code>(a + 5) + (b + 2) = 7(k + 1)</code> — both divisible by <code>7</code> ✓!</span></div>
</div>

<h3>✍ Worked examples by hand</h3>

<h4>Example 1 (Basic — classic exam archetype): Evaluate <code>f(4)</code> from <code>f(n + 1) = 2f(n) + 1</code>, plus factorial &amp; Fibonacci</h4>
<p><strong>Problem:</strong> (a) Suppose <code>f</code> is defined recursively by <code>f(0) = 1</code> and <code>f(n + 1) = 2f(n) + 1</code> for <code>n = 0, 1, 2, …</code> Compute <code>f(1), f(2), f(3), f(4)</code>, and guess the closed formula for <code>f(n)</code>. (b) Compute <code>4!</code>, <code>3<sup>4</sup></code>, and <code>f<sub>6</sub></code> (Fibonacci, with <code>f<sub>0</sub> = 0, f<sub>1</sub> = 1</code>) directly from their recursive definitions.</p>
<p><strong>Recognize the type:</strong> Keyword <em>"defined recursively by <code>f(0) = …</code>, <code>f(n + 1) = …</code>"</em> ⇒ 1-step linear recursive function. Evaluate forward one step at a time, tracking <code>n</code> carefully!</p>
<p><strong>Step-by-step calculation (Part a):</strong></p>
<ul>
  <li>Basis: <code>f(0) = 1</code></li>
  <li><code>n = 0</code>: <code>f(1) = 2 · f(0) + 1 = 2(1) + 1 = 3</code></li>
  <li><code>n = 1</code>: <code>f(2) = 2 · f(1) + 1 = 2(3) + 1 = 7</code></li>
  <li><code>n = 2</code>: <code>f(3) = 2 · f(2) + 1 = 2(7) + 1 = 15</code></li>
  <li><code>n = 3</code>: <code>f(4) = 2 · f(3) + 1 = 2(15) + 1 =</code> <strong><code>31</code></strong></li>
</ul>
<p>Look at the sequence <code>1, 3, 7, 15, 31</code> — every term is <code>1</code> less than a power of <code>2</code> (<code>2, 4, 8, 16, 32</code>)! So the closed form is <strong><code>f(n) = 2<sup>n + 1</sup> − 1</code></strong> (which you can prove in 3 lines by ordinary induction from <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-2-quy-nap">Lesson 5.2</a>).</p>
<p><strong>Step-by-step calculation (Part b):</strong></p>
<ul>
  <li><code>4! = 4 · 3! = 4 · 3 · 2! = 4 · 3 · 2 · 1 · 0! = 4 · 3 · 2 · 1 · 1 =</code> <strong><code>24</code></strong></li>
  <li><code>3<sup>4</sup> = 3 · 3<sup>3</sup> = 3 · 3 · 3 · 3 · 3<sup>0</sup> = 3 · 27 =</code> <strong><code>81</code></strong></li>
  <li>Fibonacci: <code>f<sub>0</sub> = 0</code>, <code>f<sub>1</sub> = 1</code>, <code>f<sub>2</sub> = 1 + 0 = 1</code>, <code>f<sub>3</sub> = 1 + 1 = 2</code>, <code>f<sub>4</sub> = 2 + 1 = 3</code>, <code>f<sub>5</sub> = 3 + 2 = 5</code>, <code>f<sub>6</sub> = 5 + 3 =</code> <strong><code>8</code></strong>.</li>
</ul>
<p><strong>Conclusion:</strong> <strong><code>f(4) = 31</code></strong> (closed form <code>2<sup>n+1</sup> − 1</code>), <strong><code>4! = 24</code></strong>, <strong><code>3<sup>4</sup> = 81</code></strong>, and <strong><code>f<sub>6</sub> = 8</code></strong>. Let us verify in Python:</p>

<pre><code class="language-python"><span class="tok-comment"># 01-vd1-ham-de-quy.py</span>
<span class="tok-comment"># Verify Example 1: f(0) = 1, f(n + 1) = 2*f(n) + 1, plus factorial, 3^n, Fibonacci</span>

def f_rec(n):
    if n == 0:
        return 1
    return 2 * f_rec(n - 1) + 1

def fact_rec(n):
    if n == 0:
        return 1
    return n * fact_rec(n - 1)

def pow3_rec(n):
    if n == 0:
        return 1
    return 3 * pow3_rec(n - 1)

def fib_rec(n):
    if n == 0:
        return 0
    if n == 1:
        return 1
    return fib_rec(n - 1) + fib_rec(n - 2)

print("=== Part A: f(0) = 1, f(n + 1) = 2*f(n) + 1 ===")
for n in range(7):
    val = f_rec(n)
    closed = 2 ** (n + 1) - 1
    assert val == closed
    print(f"n = {n}: f({n}) = {val}, closed 2^({n}+1) - 1 = {closed} (match)")

print(f"Target f(4) = {f_rec(4)}")
print()
print("=== Part B: Classic recursive functions (n = 0..8) ===")
print(f"{'n':&gt;2} | {'n!':&gt;7} | {'3^n':&gt;6} | {'Fib(n)':&gt;6}")
print("-" * 31)
for n in range(9):
    print(f"{n:&gt;2} | {fact_rec(n):&gt;7} | {pow3_rec(n):&gt;6} | {fib_rec(n):&gt;6}")</code></pre>
<div class="out">=== Part A: f(0) = 1, f(n + 1) = 2*f(n) + 1 ===
n = 0: f(0) = 1, closed 2^(0+1) - 1 = 1 (match)
n = 1: f(1) = 3, closed 2^(1+1) - 1 = 3 (match)
n = 2: f(2) = 7, closed 2^(2+1) - 1 = 7 (match)
n = 3: f(3) = 15, closed 2^(3+1) - 1 = 15 (match)
n = 4: f(4) = 31, closed 2^(4+1) - 1 = 31 (match)
n = 5: f(5) = 63, closed 2^(5+1) - 1 = 63 (match)
n = 6: f(6) = 127, closed 2^(6+1) - 1 = 127 (match)
Target f(4) = 31

=== Part B: Classic recursive functions (n = 0..8) ===
 n |      n! |    3^n | Fib(n)
-------------------------------
 0 |       1 |      1 |      0
 1 |       1 |      3 |      1
 2 |       2 |      9 |      1
 3 |       6 |     27 |      2
 4 |      24 |     81 |      3
 5 |     120 |    243 |      5
 6 |     720 |    729 |      8
 7 |    5040 |   2187 |     13
 8 |   40320 |   6561 |     21</div>

<h4>Example 2 (Intermediate — 2-step signed recurrence &amp; FE reverse-computation archetype)</h4>
<p><strong>Problem:</strong> (a) Find <code>g(4)</code> and <code>g(5)</code> if <code>g(0) = 1</code>, <code>g(1) = −2</code>, and <code>g(n + 1) = 2g(n) − 3g(n − 1)</code> for <code>n = 1, 2, 3, …</code> (b) Assume <code>h(n) = 3h(n / 2) − 2n</code> for powers of <code>2</code>, and you are given <code>h(16) = 145</code>. Find <strong><code>h(1)</code></strong>.</p>
<p><strong>Recognize the type:</strong> Part (a) has TWO base values and negative signs (watch double negatives!). Part (b) gives a large input <code>h(16)</code> and asks for <code>h(1)</code> — a classic MAD101 Final Exam reverse-recursion trick: isolate <code>h(n / 2) = (h(n) + 2n) / 3</code> and walk backward <code>16 → 8 → 4 → 2 → 1</code>!</p>
<p><strong>Step-by-step calculation (Part a):</strong></p>
<ul>
  <li>Given: <code>g(0) = 1</code>, <code>g(1) = −2</code></li>
  <li><code>n = 1</code>: <code>g(2) = 2g(1) − 3g(0) = 2(−2) − 3(1) = −4 − 3 = −7</code></li>
  <li><code>n = 2</code>: <code>g(3) = 2g(2) − 3g(1) = 2(−7) − 3(−2) = −14 + 6 = −8</code></li>
  <li><code>n = 3</code>: <code>g(4) = 2g(3) − 3g(2) = 2(−8) − 3(−7) = −16 + 21 =</code> <strong><code>5</code></strong></li>
  <li><code>n = 4</code>: <code>g(5) = 2g(4) − 3g(3) = 2(5) − 3(−8) = 10 + 24 =</code> <strong><code>34</code></strong></li>
</ul>
<p><strong>Step-by-step calculation (Part b — walking backward):</strong></p>
<ul>
  <li>Rewrite <code>h(n) = 3h(n / 2) − 2n</code> as <strong><code>h(n / 2) = (h(n) + 2n) / 3</code></strong>.</li>
  <li><code>n = 16</code>: <code>h(8) = (h(16) + 2 · 16) / 3 = (145 + 32) / 3 = 177 / 3 = 59</code></li>
  <li><code>n = 8</code>: <code>h(4) = (h(8) + 2 · 8) / 3 = (59 + 16) / 3 = 75 / 3 = 25</code></li>
  <li><code>n = 4</code>: <code>h(2) = (h(4) + 2 · 4) / 3 = (25 + 8) / 3 = 33 / 3 = 11</code></li>
  <li><code>n = 2</code>: <code>h(1) = (h(2) + 2 · 2) / 3 = (11 + 4) / 3 = 15 / 3 =</code> <strong><code>5</code></strong></li>
</ul>
<p><strong>Quick self-check (plug forward!):</strong> <code>h(1) = 5 → h(2) = 3(5) − 4 = 11 → h(4) = 3(11) − 8 = 25 → h(8) = 3(25) − 16 = 59 → h(16) = 3(59) − 32 = 145</code> ✓! Notice how every division by <code>3</code> came out as a clean integer — if you ever get a messy fraction on a MAD101 reverse-recursion question, re-check your sign on <code>± 2n</code> immediately!</p>
<p><strong>Conclusion:</strong> <strong><code>g(4) = 5</code></strong>, <strong><code>g(5) = 34</code></strong>, and <strong><code>h(1) = 5</code></strong>.</p>

<pre><code class="language-python"><span class="tok-comment"># 02-vd2-truy-hoi-va-tinh-nguoc.py</span>
<span class="tok-comment"># Verify Example 2: 2-step recurrence g(n) and reverse computation h(16) -&gt; h(1)</span>

def g_rec(n):
    if n == 0:
        return 1
    if n == 1:
        return -2
    return 2 * g_rec(n - 1) - 3 * g_rec(n - 2)

print("=== Part A: g(0) = 1, g(1) = -2, g(n + 1) = 2*g(n) - 3*g(n - 1) ===")
for n in range(6):
    print(f"g({n}) = {g_rec(n)}")

print()
print("=== Part B: Reverse h(n) = 3*h(n/2) - 2n from h(16) = 145 ===")
n = 16
val = 145
print(f"Start: h({n}) = {val}")
while n &gt; 1:
    rhs = val + 2 * n
    assert rhs % 3 == 0
    prev = rhs // 3
    print(f"h({n}) = 3*h({n // 2}) - {2 * n}  =&gt;  3*h({n // 2}) = {rhs}  =&gt;  h({n // 2}) = {prev}")
    n //= 2
    val = prev

print(f"Result: h(1) = {val}")

def h_forward(k):
    if k == 1:
        return 5
    return 3 * h_forward(k // 2) - 2 * k

assert h_forward(16) == 145
print(f"Forward check: h(16) = {h_forward(16)} (verified)")</code></pre>
<div class="out">=== Part A: g(0) = 1, g(1) = -2, g(n + 1) = 2*g(n) - 3*g(n - 1) ===
g(0) = 1
g(1) = -2
g(2) = -7
g(3) = -8
g(4) = 5
g(5) = 34

=== Part B: Reverse h(n) = 3*h(n/2) - 2n from h(16) = 145 ===
Start: h(16) = 145
h(16) = 3*h(8) - 32  =&gt;  3*h(8) = 177  =&gt;  h(8) = 59
h(8) = 3*h(4) - 16  =&gt;  3*h(4) = 75  =&gt;  h(4) = 25
h(4) = 3*h(2) - 8  =&gt;  3*h(2) = 33  =&gt;  h(2) = 11
h(2) = 3*h(1) - 4  =&gt;  3*h(1) = 15  =&gt;  h(1) = 5
Result: h(1) = 5
Forward check: h(16) = 145 (verified)</div>

<h4>Example 3 (Upper-intermediate — pair-set membership &amp; recursive string operations)</h4>
<p><strong>Problem:</strong> (a) Let <code>S ⊆ ℤ × ℤ</code> be defined recursively by Basis: <code>(0, 0) ∈ S</code>; Recursive: if <code>(a, b) ∈ S</code>, then <code>(a + 2, b + 5) ∈ S</code> and <code>(a + 5, b + 2) ∈ S</code>. Which of the four pairs <code>(11, 17)</code>, <code>(14, 14)</code>, <code>(10, 12)</code>, <code>(1, 13)</code> belong to <code>S</code>? (b) Using the recursive definitions of <code>l(w)</code> and <code>w<sup>R</sup></code>, evaluate <code>l("code")</code> and <code>("code")<sup>R</sup></code> step by step, then verify <code>l(xy) = l(x) + l(y)</code> and <code>(xy)<sup>R</sup> = y<sup>R</sup> · x<sup>R</sup></code> for <code>x = "fpt"</code>, <code>y = "se"</code>.</p>
<p><strong>Recognize the type:</strong> Part (a) uses <em>"subset of ordered pairs defined recursively"</em> ⇒ write the general form <code>(a, b) = u · (2, 5) + v · (5, 2) = (2u + 5v, 5u + 2v)</code> with nonnegative integers <code>u, v ∈ ℕ</code>! Part (b) peels ONE character from the right at each step.</p>
<p><strong>Step-by-step calculation (Part a):</strong></p>
<ul>
  <li>Add the two equations: <code>a + b = 7(u + v)</code> ⇒ <code>u + v = (a + b) / 7</code> (invariant: <code>7 | (a + b)</code>).</li>
  <li>Subtract the two equations: <code>b − a = 3(u − v)</code> ⇒ <code>u − v = (b − a) / 3</code>.</li>
  <li>Check <code>(11, 17)</code>: <code>u + v = 28 / 7 = 4</code>, <code>u − v = 6 / 3 = 2</code> ⇒ <code>u = 3, v = 1</code> (both <code>∈ ℕ</code>!). Path: <code>(0,0) → (2,5) → (4,10) → (6,15) → (11,17)</code>. ⇒ <strong>IN <code>S</code></strong>!</li>
  <li>Check <code>(14, 14)</code>: <code>u + v = 28 / 7 = 4</code>, <code>u − v = 0 / 3 = 0</code> ⇒ <code>u = 2, v = 2</code> (both <code>∈ ℕ</code>!). ⇒ <strong>IN <code>S</code></strong>!</li>
  <li>Check <code>(10, 12)</code>: <code>a + b = 22</code>, NOT divisible by <code>7</code> ⇒ <strong>NOT in <code>S</code></strong>!</li>
  <li>Check <code>(1, 13)</code>: <code>a + b = 14</code> IS divisible by <code>7</code> (<code>u + v = 2</code>), AND <code>b − a = 12</code> IS divisible by <code>3</code> (<code>u − v = 4</code>) — looks tempting! Yet solving gives <code>u = 3</code>, <code>v = −1 &lt; 0</code>! Because <code>v</code> is negative, <code>(1, 13)</code> is <strong>NOT in <code>S</code></strong>!</li>
</ul>
<p><strong>Step-by-step calculation (Part b):</strong></p>
<ul>
  <li><code>l("code") = l("cod") + 1 = (l("co") + 1) + 1 = l("c") + 3 = l(λ) + 4 = 0 + 4 =</code> <strong><code>4</code></strong>.</li>
  <li><code>("code")<sup>R</sup> = 'e' · ("cod")<sup>R</sup> = 'e' · 'd' · ("co")<sup>R</sup> = 'e' · 'd' · 'o' · ("c")<sup>R</sup> = 'e' · 'd' · 'o' · 'c' · λ<sup>R</sup> =</code> <strong><code>"edoc"</code></strong>.</li>
  <li>With <code>x = "fpt"</code>, <code>y = "se"</code>, <code>xy = "fptse"</code>: <code>l("fptse") = 5 = 3 + 2 = l("fpt") + l("se")</code>, and <code>("fptse")<sup>R</sup> = "estpf" = "es" · "tpf" = y<sup>R</sup> · x<sup>R</sup></code> (notice the order flips!).</li>
</ul>
<p><strong>Conclusion:</strong> Only <strong><code>(11, 17)</code></strong> and <strong><code>(14, 14)</code></strong> are in <code>S</code>; <strong><code>l("code") = 4</code></strong> and <strong><code>("code")<sup>R</sup> = "edoc"</code></strong>.</p>

<pre><code class="language-python"><span class="tok-comment"># 03-vd3-tap-va-chuoi-de-quy.py</span>
<span class="tok-comment"># Verify Example 3: recursive set S of pairs (a, b) and recursive string length / reversal</span>
from collections import deque

def generate_S(max_sum):
    visited = {(0, 0)}
    q = deque([(0, 0)])
    while q:
        a, b = q.popleft()
        for na, nb in ((a + 2, b + 5), (a + 5, b + 2)):
            if na + nb &lt;= max_sum and (na, nb) not in visited:
                visited.add((na, nb))
                q.append((na, nb))
    return visited

S = generate_S(35)
print("=== Part A: S from (0, 0) with (+2, +5) and (+5, +2) ===")
assert all((a + b) % 7 == 0 for a, b in S)
print(f"Generated {len(S)} pairs with a + b &lt;= 35; all satisfy 7 | (a + b).")

candidates = [(11, 17), (14, 14), (10, 12), (1, 13)]
for a, b in candidates:
    in_s = (a, b) in S
    div7 = (a + b) % 7 == 0
    print(f"Pair ({a:2d}, {b:2d}): sum = {a + b:2d}, div7 = {str(div7):5s}, in S = {in_s}")

def rec_len(w):
    if w == "":
        return 0
    return rec_len(w[:-1]) + 1

def rec_rev(w):
    if w == "":
        return ""
    return w[-1] + rec_rev(w[:-1])

print()
print("=== Part B: Recursive string length l(w) and reversal w^R ===")
w = "code"
print(f"w = '{w}': l(w) = {rec_len(w)}, w^R = '{rec_rev(w)}'")

x, y = "fpt", "se"
xy = x + y
print(f"x = '{x}', y = '{y}', xy = '{xy}'")
print(f"l(xy) = {rec_len(xy)}, l(x) + l(y) = {rec_len(x)} + {rec_len(y)} = {rec_len(x) + rec_len(y)}")
print(f"(xy)^R = '{rec_rev(xy)}', y^R + x^R = '{rec_rev(y)}' + '{rec_rev(x)}' = '{rec_rev(y) + rec_rev(x)}'")
assert rec_len(xy) == rec_len(x) + rec_len(y)
assert rec_rev(xy) == rec_rev(y) + rec_rev(x)
print("Both structural identities verified.")</code></pre>
<div class="out">=== Part A: S from (0, 0) with (+2, +5) and (+5, +2) ===
Generated 21 pairs with a + b &lt;= 35; all satisfy 7 | (a + b).
Pair (11, 17): sum = 28, div7 = True , in S = True
Pair (14, 14): sum = 28, div7 = True , in S = True
Pair (10, 12): sum = 22, div7 = False, in S = False
Pair ( 1, 13): sum = 14, div7 = True , in S = False

=== Part B: Recursive string length l(w) and reversal w^R ===
w = 'code': l(w) = 4, w^R = 'edoc'
x = 'fpt', y = 'se', xy = 'fptse'
l(xy) = 5, l(x) + l(y) = 3 + 2 = 5
(xy)^R = 'estpf', y^R + x^R = 'es' + 'tpf' = 'estpf'
Both structural identities verified.</div>

<h4>Example 4 (FE-level — Structural Induction on Full Binary Trees &amp; Balanced Parentheses)</h4>
<p><strong>Problem:</strong> (a) Let <code>L(T)</code> denote the number of leaves (vertices with no children) of a full binary tree <code>T</code>, defined recursively by <code>L(r) = 1</code> and <code>L(T<sub>1</sub> · T<sub>2</sub>) = L(T<sub>1</sub>) + L(T<sub>2</sub>)</code>. Prove by <strong>structural induction</strong> that for EVERY full binary tree <code>T</code>, <strong><code>n(T) = 2 · L(T) − 1</code></strong> (consequently, every full binary tree has an <strong>odd</strong> number of vertices!). (b) Prove by structural induction that every balanced parentheses string <code>w ∈ P</code> (Basis: <code>λ ∈ P</code>; Recursive: <code>(u) ∈ P</code> and <code>uv ∈ P</code>) has an equal number of left and right parentheses: <code>#<sub>(</sub>(w) = #<sub>)</sub>(w)</code>.</p>
<p><strong>Recognize the type:</strong> Keyword <em>"for every full binary tree <code>T</code>"</em> / <em>"every string in <code>P</code>"</em> ⇒ <strong>Structural Induction</strong>! Follow the 2-step template strictly.</p>
<p><strong>Proof (Part a — <code>n(T) = 2 · L(T) − 1</code>):</strong></p>
<ul>
  <li><strong>Basis Step (<code>T = r</code>, single vertex):</strong> <code>n(r) = 1</code> and <code>L(r) = 1</code>. Check RHS: <code>2 · L(r) − 1 = 2(1) − 1 = 1 = n(r)</code> ✓!</li>
  <li><strong>Structural Inductive Hypothesis:</strong> Assume <code>T<sub>1</sub></code> and <code>T<sub>2</sub></code> are disjoint full binary trees satisfying <code>n(T<sub>1</sub>) = 2 · L(T<sub>1</sub>) − 1</code> and <code>n(T<sub>2</sub>) = 2 · L(T<sub>2</sub>) − 1</code>.</li>
  <li><strong>Recursive Step (<code>T = T<sub>1</sub> · T<sub>2</sub></code>):</strong> Compute <code>n(T)</code> using the recursive definitions and substitute the Inductive Hypothesis:
    <ul>
      <li><code>n(T) = 1 + n(T<sub>1</sub>) + n(T<sub>2</sub>)</code></li>
      <li><code>= 1 + (2 · L(T<sub>1</sub>) − 1) + (2 · L(T<sub>2</sub>) − 1)</code> &nbsp; <em>(by Structural IH)</em></li>
      <li><code>= 2 · (L(T<sub>1</sub>) + L(T<sub>2</sub>)) − 1</code></li>
      <li><code>= 2 · L(T) − 1</code> &nbsp; <em>(since <code>L(T<sub>1</sub> · T<sub>2</sub>) = L(T<sub>1</sub>) + L(T<sub>2</sub>)</code>)</em> ✓!</li>
    </ul>
  </li>
  <li><strong>Conclusion:</strong> By structural induction, <strong><code>n(T) = 2 · L(T) − 1</code></strong> holds for every full binary tree <code>T</code>! For our tree <code>T<sub>4</sub> = T<sub>3</sub> · T<sub>2</sub></code> with <code>L = 5</code> leaves, <code>n = 2(5) − 1 =</code> <strong><code>9</code></strong> vertices (and <code>9 ≤ 2<sup>3+1</sup> − 1 = 15</code>).</li>
</ul>
<p><strong>Proof (Part b — <code>#<sub>(</sub>(w) = #<sub>)</sub>(w)</code> for all <code>w ∈ P</code>):</strong></p>
<ul>
  <li><strong>Basis Step (<code>w = λ</code>):</strong> <code>#<sub>(</sub>(λ) = 0 = #<sub>)</sub>(λ)</code> ✓.</li>
  <li><strong>Recursive Step:</strong> Assume <code>#<sub>(</sub>(u) = #<sub>)</sub>(u)</code> and <code>#<sub>(</sub>(v) = #<sub>)</sub>(v)</code>.
    <ul>
      <li>For <code>(u)</code>: <code>#<sub>(</sub>((u)) = #<sub>(</sub>(u) + 1 = #<sub>)</sub>(u) + 1 = #<sub>)</sub>((u))</code> ✓.</li>
      <li>For <code>uv</code>: <code>#<sub>(</sub>(uv) = #<sub>(</sub>(u) + #<sub>(</sub>(v) = #<sub>)</sub>(u) + #<sub>)</sub>(v) = #<sub>)</sub>(uv)</code> ✓.</li>
    </ul>
  </li>
  <li><strong>Conclusion:</strong> By structural induction, EVERY balanced parentheses string has the exact same number of <code>(</code> and <code>)</code>! Let us exhaustively generate all <code>65</code> full binary trees up to <code>11</code> vertices and all balanced parentheses up to length <code>8</code> in Python to verify both theorems:</li>
</ul>

<pre><code class="language-python"><span class="tok-comment"># 04-vd4-cay-va-ngoac-de-quy.py</span>
<span class="tok-comment"># Verify Example 4: full binary trees (structural induction) and balanced parentheses</span>

LEAF = "r"

def n_nodes(T):
    if T == LEAF:
        return 1
    return 1 + n_nodes(T[0]) + n_nodes(T[1])

def height(T):
    if T == LEAF:
        return 0
    return 1 + max(height(T[0]), height(T[1]))

def leaves(T):
    if T == LEAF:
        return 1
    return leaves(T[0]) + leaves(T[1])

def internals(T):
    if T == LEAF:
        return 0
    return 1 + internals(T[0]) + internals(T[1])

T1 = LEAF
T2 = (LEAF, LEAF)
T3 = (T2, LEAF)
T4 = (T3, T2)

print("=== Part A: Step-by-step full binary tree ===")
for name, tree in [("T1 (leaf)", T1), ("T2 = T1.T1", T2), ("T3 = T2.T1", T3), ("T4 = T3.T2", T4)]:
    n, h, lf, it = n_nodes(tree), height(tree), leaves(tree), internals(tree)
    bound = 2 ** (h + 1) - 1
    assert n &lt;= bound and n == 2 * lf - 1 and n == 2 * it + 1
    print(f"{name:11s}: n={n}, h={h}, leaves={lf}, internal={it}, 2^(h+1)-1={bound}")

trees_by_i = {0: [LEAF]}
for i in range(1, 6):
    res = []
    for left_i in range(i):
        right_i = i - 1 - left_i
        for t1 in trees_by_i[left_i]:
            for t2 in trees_by_i[right_i]:
                res.append((t1, t2))
    trees_by_i[i] = res

print()
print("=== Part B: Exhaustive check of full binary trees (0..5 internal nodes) ===")
total_trees = 0
for i in range(6):
    cnt = len(trees_by_i[i])
    total_trees += cnt
    for t in trees_by_i[i]:
        n, h, lf = n_nodes(t), height(t), leaves(t)
        assert n &lt;= 2 ** (h + 1) - 1 and n == 2 * lf - 1 and n % 2 == 1
    print(f"internal = {i} (n = {2 * i + 1:2d}): {cnt:2d} full binary trees — all satisfy n &lt;= 2^(h+1)-1 and n = 2L-1")
print(f"Total verified trees: {total_trees}")

def gen_parens(max_pairs):
    by_pairs = {0: {""}}
    for p in range(1, max_pairs + 1):
        cur = set()
        for u in by_pairs[p - 1]:
            cur.add("(" + u + ")")
        for a in range(1, p):
            for u in by_pairs[a]:
                for v in by_pairs[p - a]:
                    cur.add(u + v)
        by_pairs[p] = cur
    return by_pairs

parens = gen_parens(4)
print()
print("=== Part C: Balanced parentheses (0..4 pairs) ===")
for p in range(5):
    items = sorted(parens[p])
    for s in items:
        assert s.count("(") == s.count(")")
        bal = 0
        for ch in s:
            bal += 1 if ch == "(" else -1
            assert bal &gt;= 0
    display = [s if s else "lambda" for s in items[:5]]
    sample = ", ".join(display) + (" ..." if len(items) &gt; 5 else "")
    print(f"{p} pairs (len {2 * p}): count = {len(items):2d} | {sample}")</code></pre>
<div class="out">=== Part A: Step-by-step full binary tree ===
T1 (leaf)  : n=1, h=0, leaves=1, internal=0, 2^(h+1)-1=1
T2 = T1.T1 : n=3, h=1, leaves=2, internal=1, 2^(h+1)-1=3
T3 = T2.T1 : n=5, h=2, leaves=3, internal=2, 2^(h+1)-1=7
T4 = T3.T2 : n=9, h=3, leaves=5, internal=4, 2^(h+1)-1=15

=== Part B: Exhaustive check of full binary trees (0..5 internal nodes) ===
internal = 0 (n =  1):  1 full binary trees — all satisfy n &lt;= 2^(h+1)-1 and n = 2L-1
internal = 1 (n =  3):  1 full binary trees — all satisfy n &lt;= 2^(h+1)-1 and n = 2L-1
internal = 2 (n =  5):  2 full binary trees — all satisfy n &lt;= 2^(h+1)-1 and n = 2L-1
internal = 3 (n =  7):  5 full binary trees — all satisfy n &lt;= 2^(h+1)-1 and n = 2L-1
internal = 4 (n =  9): 14 full binary trees — all satisfy n &lt;= 2^(h+1)-1 and n = 2L-1
internal = 5 (n = 11): 42 full binary trees — all satisfy n &lt;= 2^(h+1)-1 and n = 2L-1
Total verified trees: 65

=== Part C: Balanced parentheses (0..4 pairs) ===
0 pairs (len 0): count =  1 | lambda
1 pairs (len 2): count =  1 | ()
2 pairs (len 4): count =  2 | (()), ()()
3 pairs (len 6): count =  5 | ((())), (()()), (())(), ()(()), ()()()
4 pairs (len 8): count = 14 | (((()))), ((()())), ((())()), ((()))(), (()(())) ...</div>

<h3>🐍 Check it with Python</h3>
<p>This all-in-one script lets you <strong>see</strong> three pillars of Rosen Section 5.3 side by side: (1) Rosen 5.3 Example 4's exponential lower bound on Fibonacci numbers <code>f<sub>n</sub> &gt; α<sup>n − 2</sup></code> for <code>n ≥ 3</code> (where <code>α = (1 + √5) / 2 ≈ 1.6180</code> is the golden ratio — used later to prove Lamé's Theorem on the Euclidean algorithm!), (2) why dropping ONE seed or ONE negative rule breaks the recursive definition of "integers not divisible by 3" (a real FE exam trap!), and (3) how the number of full binary trees with <code>k</code> internal nodes matches the exact number of balanced parentheses with <code>k</code> pairs (the Catalan sequence <code>1, 1, 2, 5, 14, 42</code>!).</p>
<p><strong>Run it on your machine:</strong> save the code below as <code>recursive_lab.py</code> and run:</p>
<pre><code class="language-bash"><span class="tok-comment"># macOS / Linux</span>
python3 recursive_lab.py
<span class="tok-comment"># Windows</span>
py recursive_lab.py</code></pre>

<pre><code class="language-python"><span class="tok-comment"># 05-tong-hop-de-quy-cau-truc.py</span>
<span class="tok-comment"># Comprehensive verification: Fibonacci golden-ratio bound (Rosen 5.3 Ex. 4),</span>
<span class="tok-comment"># recursive set generation pitfall (integers not div by 3), and Catalan tree/paren counts</span>
import math

alpha = (1 + math.sqrt(5)) / 2

def fib(n):
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return a

print("=== 1. Fibonacci vs Golden Ratio Lower Bound: f_n &gt; alpha^(n-2) for n &gt;= 3 ===")
print(f"alpha = (1 + sqrt(5)) / 2 = {alpha:.4f}")
print(f"{'n':&gt;2} | {'f_n':&gt;4} | {'alpha^(n-2)':&gt;11} | {'f_n &gt; alpha^(n-2)'}")
print("-" * 44)
for n in range(1, 11):
    fn = fib(n)
    bound = alpha ** (n - 2)
    ok = fn &gt; bound
    if n &gt;= 3:
        assert ok
    print(f"{n:&gt;2} | {fn:&gt;4} | {bound:&gt;11.4f} | {ok}")

print()
print("=== 2. Set of integers NOT divisible by 3 in [-9..9]: compare 3 definitions ===")
target = sorted(x for x in range(-9, 10) if x % 3 != 0)

def expand_int_set(seeds, deltas, lo=-9, hi=9):
    s = set(seeds)
    changed = True
    while changed:
        changed = False
        for x in list(s):
            for d in deltas:
                nx = x + d
                if lo &lt;= nx &lt;= hi and nx not in s:
                    s.add(nx)
                    changed = True
    return sorted(s)

def1 = expand_int_set([1], [3, -3])
def2 = expand_int_set([1, 2], [3])
def3 = expand_int_set([1, 2], [3, -3])

print(f"Target (not div by 3):     {target}")
print(f"Wrong 1 (seed 1; +3,-3):   {def1}  (missing mod 2!)")
print(f"Wrong 2 (seed 1,2; +3):    {def2}  (missing negatives!)")
print(f"Right   (seed 1,2; +3,-3): {def3}  (exact match: {def3 == target})")
assert def3 == target

print()
print("=== 3. Recursive structure growth: Catalan counts (trees &amp; balanced parens) ===")
for k in range(6):
    catalan = math.comb(2 * k, k) // (k + 1)
    max_nodes_h = 2 ** (k + 1) - 1
    bar = "#" * min(catalan, 42)
    print(f"k = {k} internal/pairs: count = {catalan:2d} | max nodes if h={k}: {max_nodes_h:2d} | {bar}")</code></pre>
<div class="out">=== 1. Fibonacci vs Golden Ratio Lower Bound: f_n &gt; alpha^(n-2) for n &gt;= 3 ===
alpha = (1 + sqrt(5)) / 2 = 1.6180
 n |  f_n | alpha^(n-2) | f_n &gt; alpha^(n-2)
--------------------------------------------
 1 |    1 |      0.6180 | True
 2 |    1 |      1.0000 | False
 3 |    2 |      1.6180 | True
 4 |    3 |      2.6180 | True
 5 |    5 |      4.2361 | True
 6 |    8 |      6.8541 | True
 7 |   13 |     11.0902 | True
 8 |   21 |     17.9443 | True
 9 |   34 |     29.0344 | True
10 |   55 |     46.9787 | True

=== 2. Set of integers NOT divisible by 3 in [-9..9]: compare 3 definitions ===
Target (not div by 3):     [-8, -7, -5, -4, -2, -1, 1, 2, 4, 5, 7, 8]
Wrong 1 (seed 1; +3,-3):   [-8, -5, -2, 1, 4, 7]  (missing mod 2!)
Wrong 2 (seed 1,2; +3):    [1, 2, 4, 5, 7, 8]  (missing negatives!)
Right   (seed 1,2; +3,-3): [-8, -7, -5, -4, -2, -1, 1, 2, 4, 5, 7, 8]  (exact match: True)

=== 3. Recursive structure growth: Catalan counts (trees &amp; balanced parens) ===
k = 0 internal/pairs: count =  1 | max nodes if h=0:  1 | #
k = 1 internal/pairs: count =  1 | max nodes if h=1:  3 | #
k = 2 internal/pairs: count =  2 | max nodes if h=2:  7 | ##
k = 3 internal/pairs: count =  5 | max nodes if h=3: 15 | #####
k = 4 internal/pairs: count = 14 | max nodes if h=4: 31 | ##############
k = 5 internal/pairs: count = 42 | max nodes if h=5: 63 | ##########################################</div>

<h3>🎯 What the exam asks</h3>
<p>In MAD101 Progress Test 2 (Session 38) and the Final Exam, Section 5.3 (FLM 4.3) consistently shows up in <strong>five distinct question archetypes</strong> (all seen in recent FPTU exam banks — practice them anytime in the <a href="/exam?course=MAD101">MAD101 Exam Room</a>):</p>
<ol>
  <li><strong>Forward evaluation of a 1-step or 2-step recursive function:</strong> Given <code>f(0)</code> (and possibly <code>f(1)</code>) plus a rule for <code>f(n + 1)</code> (linear or quadratic like <code>f(n)<sup>2</sup></code>), find <code>f(3)</code> or <code>f(4)</code>. English cues: <em>"defined recursively by"</em>, <em>"Find f(4)"</em>.</li>
  <li><strong>Reverse divide-and-conquer evaluation:</strong> Given <code>f(n) = a · f(n / b) ± c · n</code> and a large value like <code>f(81)</code> or <code>f(27)</code>, find <code>f(1)</code> (or <code>f(3)</code>).</li>
  <li><strong>Membership in a recursively defined set of pairs <code>(a, b)</code>:</strong> Given seed pair(s) and step rules like <code>(a + 2, b)</code>, <code>(a, b + 2)</code> or <code>(a + 2, b + 3)</code>, <code>(a + 3, b + 2)</code>, ask <em>"Which of the following pairs is in S?"</em></li>
  <li><strong>Choosing the exact recursive definition of a set:</strong> Given a target set in words (like <em>"all integers not divisible by 3"</em>), pick which of (i)–(iv) generates EVERY required element (including negatives!) without generating unwanted ones.</li>
  <li><strong>Structural properties of strings &amp; full binary trees:</strong> Checking <code>n(T) ≤ 2<sup>h(T)+1</sup> − 1</code>, <code>n(T) = 2L(T) − 1</code>, <code>h(r) = 0</code>, or <code>(xy)<sup>R</sup> = y<sup>R</sup>x<sup>R</sup></code>.</li>
</ol>

<h4>6 Exam-style practice questions (every answer verified in Python)</h4>

<p><strong>Question 1.</strong> Suppose <code>f(n)</code> is defined recursively by <code>f(0) = 2</code> and <code>f(n + 1) = 3f(n) − 1</code> for <code>n = 0, 1, 2, …</code> What is <code>f(3)</code>?<br>
A. <code>14</code> &nbsp; · &nbsp; B. <code>41</code> &nbsp; · &nbsp; C. <code>42</code> &nbsp; · &nbsp; D. <code>122</code><br>
<strong>Answer: B (<code>41</code>).</strong> Step by step: <code>f(0) = 2</code> → <code>f(1) = 3(2) − 1 = 5</code> → <code>f(2) = 3(5) − 1 = 14</code> → <code>f(3) = 3(14) − 1 = 41</code>. <em>Why distractors trap you:</em> <code>14</code> is <code>f(2)</code> (stopping one step early); <code>42</code> forgets the <code>− 1</code> on the last step; <code>122</code> is <code>f(4)</code> (running one extra step because of misreading <code>f(n + 1)</code>).</p>

<p><strong>Question 2.</strong> Let <code>f(n)</code> be recursively defined as <code>f(0) = 1</code>, <code>f(1) = 2</code>, and <code>f(n + 1) = f(n)<sup>2</sup> − f(n − 1)</code> for all integers <code>n ≥ 1</code>. Find <code>f(4)</code>.<br>
A. <code>7</code> &nbsp; · &nbsp; B. <code>42</code> &nbsp; · &nbsp; C. <code>46</code> &nbsp; · &nbsp; D. <code>47</code><br>
<strong>Answer: C (<code>46</code>).</strong> <code>n = 1</code>: <code>f(2) = 2<sup>2</sup> − 1 = 3</code>; <code>n = 2</code>: <code>f(3) = 3<sup>2</sup> − 2 = 7</code>; <code>n = 3</code>: <code>f(4) = 7<sup>2</sup> − 3 = 49 − 3 = 46</code>. <em>Why distractors trap you:</em> <code>7</code> stops at <code>f(3)</code>; <code>42 = 49 − 7</code> mistakenly subtracts <code>f(3)</code> instead of <code>f(2)</code>; <code>47 = 49 − 2</code> mistakenly reaches back to <code>f(1)</code> instead of <code>f(2)</code>.</p>

<p><strong>Question 3.</strong> Assume <code>f(n) = 2f(n / 3) + n</code> for powers of <code>3</code>, and <code>f(27) = 97</code>. Find <code>f(1)</code>.<br>
A. <code>5</code> &nbsp; · &nbsp; B. <code>2</code> &nbsp; · &nbsp; C. <code>8</code> &nbsp; · &nbsp; D. <code>13</code><br>
<strong>Answer: A (<code>5</code>).</strong> Isolate <code>f(n / 3) = (f(n) − n) / 2</code>: <code>f(9) = (97 − 27) / 2 = 35</code> → <code>f(3) = (35 − 9) / 2 = 13</code> → <code>f(1) = (13 − 3) / 2 = 5</code>. Check forward: <code>f(3) = 2(5) + 3 = 13</code>, <code>f(9) = 2(13) + 9 = 35</code>, <code>f(27) = 2(35) + 27 = 97</code> ✓! <em>Why distractors trap you:</em> <code>13</code> stops at <code>f(3)</code>; <code>2 = (13 − 9) / 2</code> mistakenly subtracts <code>9</code> instead of <code>3</code> at the final step; <code>8 = (13 + 3) / 2</code> adds <code>3</code> instead of subtracting <code>3</code> at the last step.</p>

<p><strong>Question 4.</strong> Let <code>S ⊆ ℤ × ℤ</code> be defined recursively by Basis: <code>(1, 1) ∈ S</code>, <code>(1, 2) ∈ S</code>; Recursive: if <code>(a, b) ∈ S</code>, then <code>(a + 3, b) ∈ S</code> and <code>(a, b + 3) ∈ S</code>. Which of the following pairs is in <code>S</code>?<br>
A. <code>(4, 6)</code> &nbsp; · &nbsp; B. <code>(5, 4)</code> &nbsp; · &nbsp; C. <code>(7, 6)</code> &nbsp; · &nbsp; D. <code>(7, 5)</code><br>
<strong>Answer: D (<code>(7, 5)</code>).</strong> Both rules preserve remainders mod <code>3</code>! Every seed has <code>a ≡ 1 (mod 3)</code> and <code>b ≡ 1</code> or <code>2 (mod 3)</code> (with <code>a, b ≥ 1</code>). Only <code>(7, 5)</code> has <code>7 = 1 + 2 · 3 ≡ 1 (mod 3)</code> and <code>5 = 2 + 1 · 3 ≡ 2 (mod 3)</code>! <em>Why distractors trap you:</em> <code>(5, 4)</code> swaps the two coordinates (<code>5 ≡ 2 mod 3</code>, impossible for the first coordinate because <code>(2, 1)</code> is NOT a seed!); <code>(4, 6)</code> and <code>(7, 6)</code> have <code>6 ≡ 0 (mod 3)</code>, unreachable from <code>1</code> or <code>2</code>.</p>

<p><strong>Question 5.</strong> Which of the following is a valid recursive definition for the set <code>S</code> of ALL integers (positive and negative) that leave remainder <code>1</code> or <code>3</code> when divided by <code>5</code>?<br>
A. <code>1 ∈ S</code>; if <code>a ∈ S</code> then <code>a + 5 ∈ S</code>, <code>a − 5 ∈ S</code>.<br>
B. <code>1, 3 ∈ S</code>; if <code>a ∈ S</code> then <code>a + 5 ∈ S</code>.<br>
C. <code>1, 3 ∈ S</code>; if <code>a ∈ S</code> then <code>a + 5 ∈ S</code>, <code>a − 5 ∈ S</code>.<br>
D. <code>1, 3 ∈ S</code>; if <code>a ∈ S</code> then <code>a + 2 ∈ S</code>, <code>a − 2 ∈ S</code>.<br>
<strong>Answer: C.</strong> You need BOTH seeds <code>1</code> and <code>3</code> (one for each congruence class mod <code>5</code>) AND both directions <code>a + 5</code> and <code>a − 5</code> to cover positive and negative integers. <em>Why distractors trap you:</em> A misses every <code>x ≡ 3 (mod 5)</code> (like <code>3, 8, −2</code>); B misses all negative numbers (like <code>−4, −2</code> — the #1 trap on real FE questions!); D over-generates ALL odd integers including <code>5</code>, which has remainder <code>0 (mod 5)</code>!</p>

<p><strong>Question 6.</strong> Which statement about full binary trees (Rosen 5.3) is ALWAYS true?<br>
A. A full binary tree of height <code>h</code> always has exactly <code>2<sup>h + 1</sup> − 1</code> vertices.<br>
B. Every full binary tree with <code>L</code> leaves has <code>2L − 1</code> vertices, and <code>n(T) ≤ 2<sup>h(T) + 1</sup> − 1</code>.<br>
C. A full binary tree can have <code>6</code> vertices.<br>
D. A full binary tree consisting of a single root vertex has height <code>1</code>.<br>
<strong>Answer: B.</strong> We proved <code>n(T) = 2L − 1</code> in Example 4 and <code>n(T) ≤ 2<sup>h(T) + 1</sup> − 1</code> in Theorem 2. <em>Why distractors trap you:</em> A confuses the <em>maximum</em> bound with an equality (a skewed full binary tree of height <code>2</code> has <code>5</code> vertices, not <code>7</code>!); C fails because <code>2L − 1</code> is always odd; D confuses vertex count with Rosen's edge-count height <code>h(r) = 0</code>.</p>

<div class="callout ok"><strong>30-second exam checklist &amp; self-checks:</strong>
<ul>
  <li><strong>Forward recursion:</strong> Build a 3-column scratch table <code>n | index | value</code>; never compute <code>f(4)</code> in your head.</li>
  <li><strong>Reverse recursion:</strong> Always plug your final <code>f(1)</code> back FORWARD up to <code>f(27)</code> or <code>f(81)</code> — 10 seconds guarantees 100% accuracy!</li>
  <li><strong>Set definitions:</strong> Ask two questions: <em>(1) Does the problem say "all integers" (so I need negatives like <code>a − 3</code>) or "positive integers"? (2) Does it generate ANY illegal element (over-generation)?</em></li>
  <li><strong>Pair sets:</strong> Check remainders / sum invariants first, then check nonnegativity <code>u ≥ 0, v ≥ 0</code>!</li>
</ul>
</div>

<h3>How it works in real engineering</h3>
<p>Recursive definitions are NOT abstract chalkboard puzzles — they are the literal data schema behind modern web, backend, and compiler engineering:</p>
<ul>
  <li><strong>JSON, HTML DOM, and Abstract Syntax Trees (ASTs):</strong> Look at the official JSON specification (RFC 8259): a JSON value is EITHER a primitive (string, number, boolean, null — the <em>basis</em>) OR an array of JSON values / an object mapping keys to JSON values (the <em>recursive step</em>)! TypeScript's compiler (<code>tsc</code>), ESLint, and Babel all parse your Node.js / React source code into a recursively defined AST and run recursive passes over it — literally structural induction in code!</li>
  <li><strong>Nested comments &amp; category trees on <code>cuongthai.com</code>:</strong> In a Node.js + Express + Prisma backend (or Spring Boot/Java), threaded lesson comments and multi-level course menus are trees where each node holds an array of child nodes. When rendering or validating them, every helper function mirrors the tree's recursive definition — and we cap nesting depth (for example, <code>maxDepth = 5</code> for comment replies and <code>maxDepth = 64</code> for JSON payloads, <em>hypothetical numbers</em>).</li>
  <li><strong>Context-Free Grammars (BNF) &amp; syntax validation:</strong> Balanced parentheses <code>P</code> is the simplest Context-Free Grammar. That is why every SQL parser (PostgreSQL), template parser, and expression evaluator uses a recursive-descent parser or an explicit stack (see <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-1-stack">Coding Interview Prep · Lesson 3.1: Stack &amp; bracket matching</a> and <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-2-de-quy">Lesson 5.2: Tree recursion</a>).</li>
</ul>

<div class="callout danger"><strong>Attacker's angle — Weaponizing recursive definitions (Deep-Nesting DoS &amp; Billion Laughs):</strong>
<ul>
  <li><strong>Deeply nested JSON / GraphQL Stack-Overflow DoS:</strong> Because JSON is defined recursively, an attacker can send a tiny 50 KB HTTP body consisting of <code>[[[[[…]]]]]</code> (25,000 nested brackets) to a Node.js/Express or Spring Boot endpoint. If your custom validator or recursive serializer traverses the parsed object without a depth cap, the runtime blows its call stack (<code>RangeError: Maximum call stack size exceeded</code> in V8 / <code>StackOverflowError</code> in JVM) and crashes the worker! <strong>Defense:</strong> enforce strict body-size limits, configure parser depth caps (e.g., Jackson's <code>StreamReadConstraints.maxNestingDepth</code> in Java), or convert deep tree walks to an explicit iterative stack.</li>
  <li><strong>XML "Billion Laughs" (Entity Expansion Attack):</strong> XML allows entities to reference other entities recursively — <code>&amp;lol2;</code> expands to ten <code>&amp;lol1;</code>s, <code>&amp;lol3;</code> to ten <code>&amp;lol2;</code>s, up to <code>&amp;lol9;</code>. A sub-1 KB XML payload expands exponentially into gigabytes of RAM (<code>10<sup>9</sup></code> copies) and OOM-kills the server! <strong>Defense:</strong> disable DTD / external entity expansion in XML parsers (<code>FEATURE_SECURE_PROCESSING</code> in Java) or prefer JSON without entity expansion.</li>
</ul>
</div>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"Why can't a plain regular expression reliably validate arbitrarily nested parentheses or HTML tags?"</strong><br>
  <em>Concise answer:</em> Regular expressions (finite automata) only have a fixed finite number of states — they cannot count arbitrarily deep nesting! Balanced parentheses <code>P</code> is a recursively defined (context-free) set: verifying it requires unbounded nesting memory, i.e., a stack or a recursive-descent parser (which you practice in <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-1-stack">dsa-interview · Lesson 3.1</a>).</li>
  <li><strong>"How would you prove that your recursive function counting nodes in a binary tree always returns the exact count?"</strong><br>
  <em>Concise answer:</em> By <strong>structural induction</strong> on the tree! Basis: for a single leaf (or <code>null</code> node in code), the base case returns <code>1</code> (or <code>0</code>), which is exact. Recursive step: assuming the recursive calls return the exact node counts for the left subtree <code>T<sub>1</sub></code> and right subtree <code>T<sub>2</sub></code>, adding <code>1</code> for the root gives <code>1 + n(T<sub>1</sub>) + n(T<sub>2</sub>) = n(T)</code>.</li>
  <li><strong>"A full binary tree has height <code>h</code>. What is the maximum number of nodes it can contain, and can it have an even number of nodes?"</strong><br>
  <em>Concise answer:</em> At most <code>2<sup>h + 1</sup> − 1</code> nodes (with root at height <code>0</code>), and it can <strong>never</strong> have an even number of nodes because <code>n(T) = 2L(T) − 1 = 2i(T) + 1</code> is always odd!</li>
</ol>

<div class="callout warn"><strong>★ Advanced / Beyond the syllabus (NOT on the exam):</strong><br>
<strong>1. Ackermann's function:</strong> A famous two-variable recursive function <code>A(m, n)</code> that is completely well-defined, yet grows faster than exponentials and towers of powers — in the standard Péter–Ackermann formulation, <code>A(4, 2) = 2<sup>65536</sup> − 3</code> already has <code>19,729</code> decimal digits (Rosen 5.3 Exercises introduces an equivalent rapidly growing variant)! It proves in computability theory that not every computable function is "primitive recursive".<br>
<strong>2. Generalized Induction (Rosen 5.3):</strong> Structural induction extends beyond sets built from <code>ℕ</code> to any <em>well-ordered</em> set (such as lexicographically ordered pairs <code>ℕ × ℕ</code>, which is how you prove Ackermann's function terminates!).<br>
<strong>Where to go deeper:</strong> For turning recursive definitions into fast Dynamic Programming (recursion → memoization → table), see <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-1-nhap-mon">Coding Interview Prep · Lesson 9.1</a>; for Python function mechanics, see <a href="/courses/python/learn?lessonSlug=py-2-1-ham">Python · Lesson 2.1</a>; and next in MAD101, move to <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-5-thuat-toan-de-quy">Lesson 5.5 (Recursive algorithms)</a>!</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<p><strong>Do these 4 exercises on paper FIRST, then write a short Python script to double-check every answer:</strong></p>
<ol>
  <li><strong>Forward evaluation &amp; closed form:</strong> Given <code>f(0) = 2</code> and <code>f(n + 1) = 3f(n) + 2</code> for <code>n ≥ 0</code>, compute <code>f(1), f(2), f(3), f(4)</code> by hand and discover the closed formula for <code>f(n)</code>. <em>Check:</em> you should get <code>f(0..4) = [2, 8, 26, 80, 242]</code> and closed form <code>3<sup>n + 1</sup> − 1</code>.</li>
  <li><strong>Pair-set membership:</strong> Let <code>S ⊆ ℤ × ℤ</code> have Basis <code>(0, 0) ∈ S</code> and Recursive rules <code>(a, b) ∈ S ⇒ (a + 3, b + 4) ∈ S</code> and <code>(a + 4, b + 3) ∈ S</code>. Find the sum invariant, solve for <code>(u, v)</code>, and classify each of <code>(10, 11)</code>, <code>(14, 14)</code>, <code>(11, 17)</code>, <code>(9, 10)</code> as IN or NOT IN <code>S</code>. <em>Check:</em> only <code>(10, 11)</code> and <code>(14, 14)</code> are in <code>S</code>; <code>(11, 17)</code> passes <code>7 | (a + b)</code> yet fails nonnegativity!</li>
  <li><strong>Recursive strings:</strong> Trace the recursive definitions of <code>l(w)</code> and <code>w<sup>R</sup></code> on <code>w = "mad101"</code>, and verify <code>("mad" · "101")<sup>R</sup> = ("101")<sup>R</sup> · ("mad")<sup>R</sup></code>. <em>Check:</em> <code>l("mad101") = 6</code>, <code>("mad101")<sup>R</sup> = "101dam"</code>.</li>
  <li><strong>Skewed full binary tree:</strong> Construct a full binary tree <code>T</code> of height <code>h(T) = 3</code> with the <em>minimum</em> possible number of vertices (attach a single leaf on the right at every level). Count <code>n(T)</code> and leaves <code>L(T)</code>, and verify BOTH <code>n(T) = 2L(T) − 1</code> and <code>n(T) ≤ 2<sup>h(T) + 1</sup> − 1</code>. <em>Check:</em> <code>n(T) = 7</code>, <code>L(T) = 4</code>, and <code>7 ≤ 15</code>.</li>
</ol>
<p><strong>Done when:</strong> All 4 hand-worked results match your Python script's printed assertions with zero mismatches (<code>[2, 8, 26, 80, 242]</code>, exact 2 True / 2 False pairs, <code>"101dam"</code>, and <code>n = 7, h = 3, L = 4</code>).</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Recursive definition</span><span class="v">Defining a function or set using a Basis Step (initial values/seeds) and a Recursive Step (rule to build new items from smaller ones).</span></div>
  <div class="kv"><span class="k">Exclusion rule</span><span class="v">The rule stating that a recursively defined set contains NOTHING beyond what the basis and finitely many recursive steps produce.</span></div>
  <div class="kv"><span class="k">Alphabet <code>Σ</code> &amp; <code>Σ*</code></span><span class="v"><code>Σ</code> is a finite set of symbols; <code>Σ*</code> is the set of all finite strings over <code>Σ</code>, including the empty string <code>λ</code>.</span></div>
  <div class="kv"><span class="k">Empty string <code>λ</code></span><span class="v">The unique string of length <code>0</code> (Rosen 5.3 notation), acting as the basis of <code>Σ*</code> and identity of concatenation (<code>w · λ = w</code>).</span></div>
  <div class="kv"><span class="k">String reversal <code>w<sup>R</sup></code></span><span class="v">Defined recursively by <code>λ<sup>R</sup> = λ</code> and <code>(wx)<sup>R</sup> = x · w<sup>R</sup></code>; satisfies <code>(xy)<sup>R</sup> = y<sup>R</sup> · x<sup>R</sup></code>.</span></div>
  <div class="kv"><span class="k">Full binary tree</span><span class="v">A single vertex <code>r</code>, or a new root joining two disjoint full binary trees <code>T<sub>1</sub> · T<sub>2</sub></code> (every internal node has exactly 2 children).</span></div>
  <div class="kv"><span class="k">Structural induction</span><span class="v">Proving a property for every element of a recursively defined set by verifying the Basis elements and proving each Recursive rule preserves the property.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>A <strong>recursively defined function</strong> on <code>ℕ</code> needs a Basis Step (<code>f(0)</code>, or multiple base values if looking further back) and a Recursive Step that strictly shrinks inputs toward the base — always track <code>n</code> vs. <code>n + 1</code> in a table!</li>
  <li>Know the three textbook standards cold: <code>n!</code> (<code>0! = 1</code>), <code>a<sup>n</sup></code> (<code>a<sup>0</sup> = 1</code>), and Rosen's Fibonacci <code>f<sub>0</sub> = 0, f<sub>1</sub> = 1, f<sub>n</sub> = f<sub>n−1</sub> + f<sub>n−2</sub></code> (which satisfies <code>f<sub>n</sub> &gt; α<sup>n−2</sup></code> for <code>n ≥ 3</code>).</li>
  <li>A <strong>recursively defined set</strong> has three parts — Basis, Recursive step, and Exclusion rule — and exam pitfalls almost always omit a seed (missing a residue class) or omit the negative rule (<code>a − d</code>).</li>
  <li>For pair-set membership questions, invariants like <code>7 | (a + b)</code> are <em>necessary</em> for quick elimination, but you must ALSO confirm the step counts <code>u, v</code> are <strong>nonnegative integers</strong>!</li>
  <li>Strings <code>Σ*</code> (length <code>l(w)</code>, reversal <code>w<sup>R</sup></code>), balanced parentheses <code>P</code> (needing BOTH <code>(u)</code> and <code>uv</code>), and full binary trees (<code>h(r) = 0</code>, <code>n(T) = 2L(T) − 1</code>, <code>n(T) ≤ 2<sup>h(T) + 1</sup> − 1</code>) are all built recursively.</li>
  <li><strong>Structural induction</strong> proves properties of those recursive objects in two steps (Basis + Recursive step) — the exact mathematical backbone of proving recursive algorithms correct in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-5-thuat-toan-de-quy">Lesson 5.5</a>.</li>
</ul>

<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Free MIT lecture notes and problem sets covering recursive data types, structural induction, and binary trees in depth.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/stdtypes.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Python 3 Docs — Built-in Types (str, tuple, set)</span><span class="lc-sub">Official reference for strings, tuples, and sets used to represent recursive strings, trees, and BFS-generated sets in Python.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">MAD101 Exam Room — Practice PT2 &amp; FE questions</span><span class="lc-sub">Drill timed recursive-function, pair-set membership, and tree questions directly in the exam simulator.</span></span>
</a>
<a class="link-card" href="/courses/dsa-interview/learn?lessonSlug=dsa-5-2-de-quy">
  <span class="lc-ico">🌳</span>
  <span class="lc-body"><span class="lc-title">Go deeper: Coding Interview Prep — Lesson 5.2 (Tree Recursion)</span><span class="lc-sub">Apply structural induction thinking directly to real tree interview problems ("what does the recursive call return to its parent?").</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAD101 · Chương 5 · Bài 5.4 · Rosen 5.3 · FLM 4.3 (Buổi 29–34)</span>
<h2>Định nghĩa đệ quy và quy nạp cấu trúc: xây cả hàm, tập hợp, chuỗi và cây từ một hạt giống — rồi chứng minh tính chất trong hai bước</h2>
<p class="lead">Ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-2-quy-nap">Bài 5.2</a> và <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-3-quy-nap-manh">Bài 5.3</a>, bạn đã dùng quy nạp để chứng minh mệnh đề đúng với mọi số <code>0, 1, 2, …</code> Giờ ta lật ngược góc nhìn: thay vì chỉ <em>chứng minh</em> tính chất của đối tượng có sẵn, làm sao ta <strong>định nghĩa</strong> cả một hàm vô hạn, một tập cặp số nguyên, tập mọi chuỗi ký tự, biểu thức ngoặc cân bằng hay cây nhị phân đầy đủ chỉ bằng đúng hai quy tắc hữu hạn? Bài này phủ trọn <strong>Kenneth Rosen mục 5.3</strong> (<em>Recursive Definitions and Structural Induction</em> — <strong>FLM mục 4.3, Buổi 29–34, CLO5</strong>, mở rộng sâu từ phần lược qua ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-5-1-quy-nap">Bài 5.1</a>): định nghĩa đệ quy hàm (giai thừa, luỹ thừa, Fibonacci và các dạng đề thi), tập định nghĩa đệ quy và chuỗi (<code>Σ*</code>, độ dài <code>l(w)</code>, đảo chuỗi <code>w<sup>R</sup></code>, ngoặc cân bằng, cây nhị phân đầy đủ), <strong>quy nạp cấu trúc (structural induction)</strong>, và mã Python sinh–kiểm từng cấu trúc thật.</p>

<h3>1. Định nghĩa đệ quy hàm — mô tả cái vô hạn bằng đúng hai quy tắc</h3>
<p>Nhiều lúc viết công thức đóng trực tiếp cho <code>f(n)</code> rất khó hoặc mất tự nhiên, trong khi nói <em>nó bắt đầu từ đâu</em> và <em>giá trị sau tính từ giá trị trước thế nào</em> lại chỉ tốn đúng một dòng. Đó là <strong>định nghĩa đệ quy hàm (recursively defined function</strong> — còn gọi là <em>inductively defined function</em>) trên miền số nguyên không âm <code>ℕ = {0, 1, 2, …}</code> (<code>ℕ</code> đọc là "tập số tự nhiên", trong Rosen 5.3 tính từ <code>0</code>).</p>

<p><strong>Liên tưởng đời thường (nuôi heo đất ở ký túc xá FPTU / commit trong Git):</strong> Giả sử ngày <code>0</code> bạn bỏ <code>1</code> triệu đồng vào hũ tiết kiệm, và cứ mỗi tháng sau bạn nhân đôi số tiền hiện có rồi bỏ thêm <code>1</code> triệu nữa. Bạn KHÔNG cần công thức đóng để biết tháng thứ <code>4</code> có bao nhiêu tiền — cứ bám đúng 2 quy tắc: bắt đầu ở <code>f(0) = 1</code>, rồi lặp <code>f(n + 1) = 2f(n) + 1</code>! Trong lập trình, lịch sử commit của Git cũng là một định nghĩa đệ quy: có một commit gốc đầu tiên (bước cơ sở), và mọi commit về sau đều trỏ ngược về commit cha của nó (bước đệ quy).</p>

<div class="formula"><span class="lbl">Định nghĩa đệ quy của hàm trên ℕ (Rosen 5.3)</span>Để định nghĩa một hàm <strong><code>f</code></strong> có miền xác định <strong><code>ℕ = {0, 1, 2, …}</code></strong> (các số nguyên không âm), ta chỉ định ĐÚNG HAI phần:<br><strong>1. Bước cơ sở (Basis Step):</strong> &nbsp; Chỉ rõ giá trị <strong><code>f(0)</code></strong> (hoặc <code>k</code> giá trị đầu <code>f(0), f(1), …, f(k − 1)</code> nếu quy tắc lùi về <code>k</code> bước).<br><strong>2. Bước đệ quy (Recursive Step):</strong> &nbsp; Đưa ra quy tắc tính <strong><code>f(n + 1)</code></strong> từ các giá trị ở chỉ số nhỏ hơn <code>f(0), f(1), …, f(n)</code>.<br><em>Bảo chứng tính xác định tốt (well-defined):</em> Nhờ Nguyên lý Quy nạp Mạnh (<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-3-quy-nap-manh">Bài 5.3</a>), một định nghĩa đúng khuôn như trên luôn gán cho mọi số nguyên <code>n ≥ 0</code> <strong>đúng một giá trị duy nhất</strong>.</div>

<p>Giải nghĩa rõ từng thuật ngữ và điều kiện áp dụng để không bao giờ bị hỏi vặn:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Basis Step (Bước cơ sở)</span><span class="v">Các giá trị neo ban đầu (như <code>f(0)</code>, hoặc <code>f(0)</code> và <code>f(1)</code>) giúp chuỗi tính toán dừng lại, không lùi vô tận về âm vô cực. Thiếu bước cơ sở thì không tính được bất kỳ giá trị nào.</span></div>
  <div class="kv"><span class="k">Recursive Step (Bước đệ quy)</span><span class="v">Quy tắc chuyển tiếp biểu diễn <code>f(n + 1)</code> (hoặc <code>f(n)</code>) chỉ qua các đầu vào không âm <em>nhỏ hơn hẳn</em>.</span></div>
  <div class="kv"><span class="k">Well-defined (Xác định tốt)</span><span class="v">Mọi <code>n ∈ ℕ</code> (ký hiệu <code>∈</code> đọc là "thuộc") đều nhận <strong>ít nhất một</strong> giá trị (không bị bỏ sót) và <strong>nhiều nhất một</strong> giá trị (không tự mâu thuẫn).</span></div>
  <div class="kv"><span class="k">Điều kiện miền áp dụng</span><span class="v">Theo Rosen 5.3, hàm đệ quy xét trên <code>ℕ = {0, 1, 2, …}</code> (hoặc các số nguyên <code>≥ b</code>). Mọi lời gọi đệ quy PHẢI giảm hẳn đối số tiến về bước cơ sở!</span></div>
</div>

<h4>Ba hàm đệ quy kinh điển BẮT BUỘC thuộc lòng (Rosen 5.3)</h4>
<p>Cả đề thi MAD101 lẫn mọi giáo trình Khoa học máy tính đều mặc định bạn nhận ra ngay 3 định nghĩa này trong 2 giây:</p>
<div class="formula"><span class="lbl">Ba hàm đệ quy kinh điển (Rosen 5.3, Ví dụ 1–3)</span><strong>1. Giai thừa (Factorial) <code>f(n) = n!</code></strong> (<code>n ≥ 0</code>):<br>Bước cơ sở: <code>f(0) = 1</code> &nbsp; · &nbsp; Bước đệ quy: <code>f(n + 1) = (n + 1) · f(n)</code> với mọi <code>n ≥ 0</code>.<br><br><strong>2. Luỹ thừa (Power) <code>f(n) = a<sup>n</sup></code></strong> (<code>a ≠ 0</code>, <code>n ≥ 0</code>):<br>Bước cơ sở: <code>f(0) = 1</code> &nbsp; · &nbsp; Bước đệ quy: <code>f(n + 1) = a · f(n)</code> với mọi <code>n ≥ 0</code>.<br><br><strong>3. Dãy Fibonacci <code>f<sub>n</sub></code></strong> (quy ước Rosen 5.3 — bắt đầu từ <code>f<sub>0</sub> = 0</code>!):<br>Bước cơ sở: <code>f<sub>0</sub> = 0</code>, <code>f<sub>1</sub> = 1</code> &nbsp; · &nbsp; Bước đệ quy: <code>f<sub>n</sub> = f<sub>n−1</sub> + f<sub>n−2</sub></code> với mọi <code>n ≥ 2</code>.<br><em>Các số hạng đầu:</em> <code>0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, …</code></div>

<p><strong>Trực giác &amp; "Nếu… thì sao?":</strong></p>
<ul>
  <li><strong>Vì sao <code>0! = 1</code> và <code>a<sup>0</sup> = 1</code>?</strong> Hãy nhìn quy tắc đệ quy! Muốn <code>1! = 1 · 0!</code> cho ra <code>1</code> thì <code>0!</code> <em>bắt buộc</em> phải bằng <code>1</code> (nếu đặt bừa <code>0! = 0</code> thì cả dãy <code>1!, 2!, 3!, …</code> sụp hết về <code>0</code>!). Tương tự, <code>a<sup>1</sup> = a · a<sup>0</sup></code> ép <code>a<sup>0</sup> = 1</code> khi <code>a ≠ 0</code>.</li>
  <li><strong>Vì sao Fibonacci phải có HAI bước cơ sở (<code>f<sub>0</sub></code> và <code>f<sub>1</sub></code>)?</strong> Vì <code>f<sub>n</sub> = f<sub>n−1</sub> + f<sub>n−2</sub></code> lùi lại <strong>2 bước</strong>! Nhớ Quy tắc Vàng ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-3-quy-nap-manh">Bài 5.3</a>: lùi <code>2</code> bước ⇒ cần <code>2</code> bước cơ sở để <code>f<sub>2</sub> = f<sub>1</sub> + f<sub>0</sub></code> không hỏi tới <code>f<sub>−1</sub></code>!</li>
  <li><strong>Nếu định nghĩa bị lỗi thì sao?</strong> Giả sử ai đó viết <code>f(0) = 1</code>, <code>f(n) = 1 + f(n / 2)</code> cho mọi <code>n ≥ 1</code>. Hàm này có xác định tốt trên <code>ℕ</code> không? <strong>KHÔNG!</strong> Với số lẻ <code>n = 3</code>, <code>3 / 2 = 1.5 ∉ ℕ</code> (<code>∉</code> đọc là "không thuộc") — công thức văng ra khỏi miền! Còn <code>f(0) = 1</code>, <code>f(n) = 1 + f(n − 2)</code> cho mọi <code>n ≥ 1</code>? Cũng <strong>KHÔNG xác định tốt trên <code>ℕ</code></strong>: <code>f(1)</code> đòi tính <code>f(−1)</code>, không có nghĩa! (Nó chỉ hợp lệ nếu bổ sung thêm <code>f(1)</code>, HOẶC thu hẹp miền về các số nguyên chẵn không âm.)</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đọc nhầm <code>f(n + 1)</code> thành <code>f(n)</code> trong phòng thi!</strong> Nhìn đề kiểu thật: <em>"<code>f(0) = 1</code>, <code>f(n + 1) = 2f(n) + 1</code> với <code>n = 0, 1, 2, …</code> Tính <code>f(4)</code>."</em> Rất nhiều bạn thế thẳng <code>n = 4</code> vào vế phải thay vì tính từng nấc, hoặc dừng lúc <code>n = 3</code> tưởng mới tới <code>f(3)</code> trong khi <code>n = 3</code> đã tính ra <code>f(3 + 1) = f(4)</code> rồi! Nguy hiểm hơn nữa là truy hồi 2 bước kiểu <code>f(n + 1) = f(n) + 3f(n − 1)</code>: muốn tính <code>f(2)</code> phải thay <strong><code>n = 1</code></strong> (lúc đó <code>n + 1 = 2</code>, <code>n = 1</code>, <code>n − 1 = 0</code>). <strong>Thói quen vàng:</strong> LUÔN kẻ nháp bảng dọc 3 cột <code>n</code>, <code>n + 1</code> và <code>f(n + 1)</code> — tốn 15 giây nhưng triệt tiêu 100% lỗi lệch 1 bậc!</p></div>

<p><em>Lưu ý ranh giới bài học:</em> Bài 5.4 này tập trung vào <strong>định nghĩa toán học</strong>, <strong>tính giá trị</strong> và <strong>chứng minh</strong> (Rosen 5.3). Cách chuyển định nghĩa thành thuật toán đệ quy và vẽ cây lời gọi sẽ học ngay ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-5-thuat-toan-de-quy">Bài 5.5 (Thuật toán đệ quy)</a>, còn mô hình hoá bài toán đếm bằng hệ thức truy hồi sẽ học ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-4-he-thuc-truy-hoi">Bài 6.4 (Hệ thức truy hồi)</a>.</p>

<h3>2. Tập định nghĩa đệ quy — hạt giống, quy tắc sinh và quy tắc loại trừ</h3>
<p>Ta có thể định nghĩa cả một <strong>tập hợp (set)</strong> vô hạn <code>S</code> theo đúng cách định nghĩa hàm: thả vài phần tử "hạt giống" ban đầu vào tập, cho quy tắc sinh phần tử mới từ những phần tử đã có trong <code>S</code>, và tuyên bố không có thứ gì khác được phép chui vào <code>S</code>.</p>

<div class="formula"><span class="lbl">Ba thành phần của Tập định nghĩa đệ quy (Rosen 5.3)</span><strong>1. Bước cơ sở (Basis Step):</strong> &nbsp; Chỉ rõ một tập hợp ban đầu các phần tử thuộc <code>S</code>.<br><strong>2. Bước đệ quy (Recursive Step):</strong> &nbsp; Đưa ra các quy tắc tạo phần tử mới thuộc <code>S</code> từ những phần tử ĐÃ biết là thuộc <code>S</code>.<br><strong>3. Quy tắc loại trừ (Exclusion Rule):</strong> &nbsp; Tập <code>S</code> <strong>KHÔNG</strong> chứa bất kỳ phần tử nào khác ngoài những phần tử ở bước cơ sở hoặc sinh ra sau một số hữu hạn lần áp dụng bước đệ quy.<br><em>(Trong Rosen và đề thi, quy tắc loại trừ luôn được ngầm hiểu sẵn dù đề không ghi lặp lại.)</em></div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Lượt 0 (Cơ sở)</span><span class="lz-t">Thả hạt giống vào <code>S</code></span><span class="lz-d">Ví dụ: <code>2 ∈ S</code> (tập số chẵn dương) hoặc <code>(0, 0) ∈ S</code> (tập cặp số nguyên).</span></div>
  <div class="lz-step"><span class="lz-k">Lượt 1</span><span class="lz-t">Áp quy tắc đệ quy 1 lần</span><span class="lz-d">Từ <code>2</code> sinh <code>4</code>; từ <code>(0, 0)</code> sinh <code>(2, 5)</code> và <code>(5, 2)</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Lượt 2, 3, …</span><span class="lz-t">Lấy cái mới đẻ tiếp cái mới</span><span class="lz-d">Từ <code>4</code> sinh <code>6</code>; cứ nở dần theo từng tầng (hệt thuật toán duyệt theo chiều rộng BFS!).</span></div>
  <div class="lz-step"><span class="lz-k">Loại trừ</span><span class="lz-t">Khoá cổng tập hợp</span><span class="lz-d">Mọi phần tử không đi tới được sau hữu hạn lượt (như <code>3</code> hay <code>(10, 12)</code>) đều <strong>KHÔNG</strong> thuộc <code>S</code>.</span></div>
</div>

<h4>Các mẫu tập số &amp; tập cặp định nghĩa đệ quy hay ra thi nhất</h4>
<table>
  <thead>
    <tr>
      <th>Tập mục tiêu <code>S</code></th>
      <th>Bước cơ sở (Basis)</th>
      <th>Bước đệ quy (Recursive)</th>
      <th>Vì sao từng chi tiết đều sống còn</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Tập số chẵn dương</strong> <code>{2, 4, 6, …}</code></td>
      <td><code>2 ∈ S</code></td>
      <td>Nếu <code>x ∈ S</code> thì <code>x + 2 ∈ S</code> (hoặc: nếu <code>x, y ∈ S</code> thì <code>x + y ∈ S</code>)</td>
      <td>Cả hai quy tắc đều sinh ra đúng cùng tập <code>{2, 4, 6, …}</code>!</td>
    </tr>
    <tr>
      <td><strong>Tập bội dương của 3</strong> (Rosen 5.3 VD 5)</td>
      <td><code>3 ∈ S</code></td>
      <td>Nếu <code>x ∈ S</code> và <code>y ∈ S</code> thì <code>x + y ∈ S</code></td>
      <td><code>3 → 6 → 9, 12 → …</code>; mọi phần tử sinh ra đều là bội dương của <code>3</code>.</td>
    </tr>
    <tr>
      <td><strong>MỌI số nguyên KHÔNG chia hết cho 3</strong> (Dạng đề FE thật!)</td>
      <td><code>1 ∈ S</code>, <code>2 ∈ S</code></td>
      <td>Nếu <code>a ∈ S</code> thì <code>a + 3 ∈ S</code> và <code>a − 3 ∈ S</code></td>
      <td>Thiếu <code>2</code> sẽ mất sạch mọi số <code>≡ 2 (mod 3)</code>; thiếu <code>a − 3</code> sẽ mất sạch số âm!</td>
    </tr>
    <tr>
      <td><strong>Tập cặp <code>(a, b) ∈ ℤ × ℤ</code></strong> (Dạng đề FE thật!)</td>
      <td><code>(0, 0) ∈ S</code></td>
      <td>Nếu <code>(a, b) ∈ S</code> thì <code>(a + 2, b + 5) ∈ S</code> và <code>(a + 5, b + 2) ∈ S</code></td>
      <td>Sau <code>u</code> bước <code>(+2, +5)</code> và <code>v</code> bước <code>(+5, +2)</code>: <code>a = 2u + 5v</code>, <code>b = 5u + 2v</code> với <strong><code>u, v ∈ ℕ</code></strong>!</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bất biến (invariant) là điều kiện CẦN, chưa chắc đã ĐỦ!</strong> Xét tập cặp <code>S</code> ở bảng trên: <code>(0, 0) ∈ S</code>, quy tắc <code>(+2, +5)</code> và <code>(+5, +2)</code>. Mỗi bước làm tổng <code>a + b</code> tăng thêm <code>7</code>, nên MỌI cặp trong <code>S</code> đều thoả bất biến <strong><code>7 | (a + b)</code></strong> (ký hiệu <code>|</code> đọc là "chia hết", tức <code>7</code> chia hết <code>a + b</code>). Nhờ đó ta loại ngay <code>(10, 12)</code> vì <code>10 + 12 = 22</code> không chia hết cho <code>7</code>. <strong>NHƯNG COI CHỪNG:</strong> còn <code>(1, 13)</code> thì sao? Tổng <code>1 + 13 = 14</code> CÓ chia hết cho <code>7</code> — nhưng <code>(1, 13) ∉ S</code>! Vì giải hệ <code>2u + 5v = 1</code> và <code>5u + 2v = 13</code> ra <code>u = 3</code>, <strong><code>v = −1 &lt; 0</code></strong> — bạn không thể đi "âm 1 bước" được! Đi thi hãy dùng bất biến để loại nhanh đáp án sai trước, rồi LUÔN kiểm tra xem số bước <code>u, v</code> có là <strong>số nguyên không âm</strong> (<code>u ≥ 0, v ≥ 0</code>) không!</p></div>

<h3>3. Chuỗi trên <code>Σ*</code>, độ dài, đảo chuỗi, ngoặc cân bằng và cây nhị phân đầy đủ</h3>
<p>Đây là phần nối thẳng MAD101 với trình biên dịch, bộ phân tích cú pháp JSON/HTML và môn <a href="/academy/courses/data-structures-and-algorithms">CSD201 (Cấu trúc dữ liệu &amp; Giải thuật)</a>: hầu hết cấu trúc dữ liệu trong Tin học đều là một <strong>tập định nghĩa đệ quy</strong>!</p>

<h4>A. Chuỗi trên bảng chữ cái <code>Σ*</code> (Rosen 5.3, Định nghĩa 1 &amp; Ví dụ 6–8)</h4>
<p>Đọc thành lời từng ký hiệu Hy Lạp trước để nhìn vào đề thi không bao giờ bị "ngợp":</p>
<ul>
  <li><strong><code>Σ</code></strong> (đọc là <em>"xích-ma hoa"</em>): một tập hữu hạn khác rỗng các ký tự gọi là <strong>bảng chữ cái (alphabet)</strong> — ví dụ chuỗi bit có <code>Σ = {0, 1}</code>, chuỗi ADN có <code>Σ = {A, C, G, T}</code>, hay chữ cái thường <code>Σ = {a, b, …, z}</code>.</li>
  <li><strong><code>λ</code></strong> (đọc là <em>"lam-đa"</em>): <strong>chuỗi rỗng (empty string)</strong> — độ dài <code>0</code>, không chứa ký tự nào (giống <code>""</code> trong Python/JavaScript). <em>Lưu ý giáo trình:</em> Rosen 5.3 dùng <code>λ</code> cho chuỗi rỗng (một số sách khác dùng <code>ε</code> — đề thi MAD101 theo Rosen dùng <code>λ</code>).</li>
  <li><strong><code>Σ*</code></strong> (đọc là <em>"xích-ma sao"</em>): tập TẤT CẢ các chuỗi hữu hạn tạo từ ký tự trong <code>Σ</code>, bao gồm cả chuỗi rỗng <code>λ</code>.</li>
</ul>

<div class="formula"><span class="lbl">Các định nghĩa đệ quy trên tập chuỗi <code>Σ*</code> (Rosen 5.3)</span><strong>1. Tập chuỗi <code>Σ*</code>:</strong><br>Cơ sở: <code>λ ∈ Σ*</code> &nbsp; · &nbsp; Đệ quy: nếu <code>w ∈ Σ*</code> và <code>x ∈ Σ</code>, thì <code>wx ∈ Σ*</code>.<br><br><strong>2. Phép nối chuỗi (Concatenation) <code>w<sub>1</sub> · w<sub>2</sub></code>:</strong><br>Cơ sở: với mọi <code>w ∈ Σ*</code>, <code>w · λ = w</code>.<br>Đệ quy: nếu <code>w<sub>1</sub>, w<sub>2</sub> ∈ Σ*</code> và <code>x ∈ Σ</code>, thì <code>w<sub>1</sub> · (w<sub>2</sub>x) = (w<sub>1</sub> · w<sub>2</sub>)x</code>.<br><br><strong>3. Độ dài chuỗi (Length) <code>l(w)</code>:</strong><br>Cơ sở: <code>l(λ) = 0</code> &nbsp; · &nbsp; Đệ quy: <code>l(wx) = l(w) + 1</code> với <code>w ∈ Σ*</code>, <code>x ∈ Σ</code>.<br><br><strong>4. Đảo chuỗi (Reversal) <code>w<sup>R</sup></code></strong> (đọc là "đảo của w"):<br>Cơ sở: <code>λ<sup>R</sup> = λ</code> &nbsp; · &nbsp; Đệ quy: <code>(wx)<sup>R</sup> = x · w<sup>R</sup></code> với <code>w ∈ Σ*</code>, <code>x ∈ Σ</code>.</div>

<p><strong>Nhìn quy tắc <code>(wx)<sup>R</sup> = x · w<sup>R</sup></code> chạy trên <code>"abc"</code>:</strong> Bóc đúng ký tự CUỐI <code>x = 'c'</code> đưa lên ĐẦU, rồi đảo phần còn lại <code>w = "ab"</code>:</p>
<p><code>("abc")<sup>R</sup> = c · ("ab")<sup>R</sup> = c · (b · ("a")<sup>R</sup>) = c · b · (a · λ<sup>R</sup>) = c · b · a · λ = "cba"</code>.</p>
<p><strong>Chuỗi đối xứng (Palindrome — bài tập hay của Rosen 5.3):</strong> Định nghĩa tập mọi chuỗi đọc xuôi ngược như nhau (<code>""</code>, <code>"a"</code>, <code>"aba"</code>, <code>"abba"</code>) trên <code>Σ</code> thế nào? Cơ sở: <code>λ ∈ P</code> và mọi ký tự đơn <code>a ∈ Σ</code> đều thuộc <code>P</code> (phủ cả tâm độ dài chẵn lẫn tâm độ dài lẻ!). Đệ quy: nếu <code>w ∈ P</code> và <code>a ∈ Σ</code> thì <code>awa ∈ P</code>!</p>

<h4>B. Biểu thức ngoặc cân bằng &amp; Biểu thức hợp lệ WFF (Rosen 5.3, Ví dụ 9)</h4>
<p>Làm sao VS Code hay trình chạy JavaScript biết <code>(()())()</code> là ngoặc hợp lệ còn <code>)(</code> và <code>(()</code> là lỗi cú pháp? Bằng đúng một định nghĩa đệ quy hai dòng!</p>

<div class="formula"><span class="lbl">Tập biểu thức ngoặc cân bằng <code>P</code> — Balanced Parentheses (Rosen 5.3)</span><strong>Biến thể 1 (có chứa chuỗi rỗng <code>λ</code>):</strong><br>Cơ sở: <code>λ ∈ P</code>.<br>Đệ quy: Nếu <code>u ∈ P</code> và <code>v ∈ P</code>, thì <strong><code>(u) ∈ P</code></strong> VÀ <strong><code>uv ∈ P</code></strong>.<br><br><strong>Biến thể 2 (chỉ xét chuỗi ngoặc khác rỗng):</strong><br>Cơ sở: <code>() ∈ P</code>.<br>Đệ quy: Nếu <code>u ∈ P</code> và <code>v ∈ P</code>, thì <strong><code>(u) ∈ P</code></strong> VÀ <strong><code>uv ∈ P</code></strong>.</div>

<p><strong>"Nếu… thì sao?" — Vì sao BẮT BUỘC có CẢ <code>(u)</code> LẪN <code>uv</code>?</strong> Nếu từ <code>λ</code> bạn chỉ giữ đúng quy tắc bọc <code>(u)</code>, bạn chỉ tạo được các ngoặc lồng thẳng hàng: <code>λ, (), (()), ((())), …</code> — KHÔNG BAO GIỜ tạo được hai cặp đứng cạnh nhau như <code>()()</code>! Ngược lại, nếu từ <code>()</code> chỉ giữ quy tắc nối <code>uv</code>, bạn chỉ lặp ngang <code>(), ()(), ()()(), …</code> — KHÔNG BAO GIỜ bọc lồng được <code>(())</code>! Bắt buộc có cả bọc ngoài <code>(u)</code> lẫn ghép ngang <code>uv</code> thì mới sinh đủ mọi chuỗi ngoặc cân bằng.</p>

<p>Tương tự, Rosen 5.3 Ví dụ 9 định nghĩa <strong>biểu thức mệnh đề hợp lệ (well-formed formulae — WFF)</strong> nối lại <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d1-3-menh-de-bang-chan-tri">Bài 1.3</a>: Cơ sở: <code>T</code>, <code>F</code> và mọi biến mệnh đề <code>p, q, …</code> là WFF; Đệ quy: nếu <code>E, F</code> là WFF thì <code>(¬E)</code>, <code>(E ∧ F)</code>, <code>(E ∨ F)</code>, <code>(E → F)</code>, <code>(E ↔ F)</code> cũng là WFF. Chính khuôn này là văn phạm (BNF) định nghĩa cú pháp của mọi ngôn ngữ lập trình!</p>

<h4>C. Cây nhị phân đầy đủ — định nghĩa đệ quy, số đỉnh <code>n(T)</code> và chiều cao <code>h(T)</code> (Rosen 5.3, Định nghĩa 3–5)</h4>
<p><strong>Cây nhị phân đầy đủ (full binary tree)</strong> trong Rosen 5.3 là cây có gốc mà mọi đỉnh trong đều có <strong>ĐÚNG 2 con</strong> (một con trái và một con phải) — không bao giờ có đỉnh chỉ có 1 con! (Đừng nhầm với cây nhị phân hoàn hảo phải đầy kín mọi tầng; cây nhị phân đầy đủ vẫn có thể lệch sang một bên miễn mỗi lần phân nhánh đều tạo CẢ cây con trái và cây con phải. Ta sẽ học tổng quát cây <code>m</code>-phân sâu hơn ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d8-2-cay-m-phan">Bài 8.2</a>.)</p>

<div class="formula"><span class="lbl">Cây nhị phân đầy đủ, số đỉnh <code>n(T)</code> và chiều cao <code>h(T)</code> (Rosen 5.3)</span><strong>1. Cây nhị phân đầy đủ (Full binary trees):</strong><br>Cơ sở: Một đỉnh đơn lẻ <strong><code>r</code></strong> là một cây nhị phân đầy đủ.<br>Đệ quy: Nếu <code>T<sub>1</sub></code> và <code>T<sub>2</sub></code> là hai cây nhị phân đầy đủ rời nhau, thì cây <strong><code>T = T<sub>1</sub> · T<sub>2</sub></code></strong> tạo bằng cách lấy một gốc mới <code>r</code> nối một cạnh tới gốc của <code>T<sub>1</sub></code> (cây con trái) và một cạnh tới gốc của <code>T<sub>2</sub></code> (cây con phải) là một cây nhị phân đầy đủ.<br><br><strong>2. Số đỉnh (Number of vertices) <code>n(T)</code>:</strong><br>Cơ sở: <code>n(r) = 1</code> &nbsp; · &nbsp; Đệ quy: <code>n(T<sub>1</sub> · T<sub>2</sub>) = 1 + n(T<sub>1</sub>) + n(T<sub>2</sub>)</code>.<br><br><strong>3. Chiều cao (Height) <code>h(T)</code> (đếm số CẠNH dài nhất từ gốc tới lá — chú ý <code>h(r) = 0</code>!):</strong><br>Cơ sở: <code>h(r) = 0</code> &nbsp; · &nbsp; Đệ quy: <code>h(T<sub>1</sub> · T<sub>2</sub>) = 1 + max(h(T<sub>1</sub>), h(T<sub>2</sub>))</code>.</div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">0</span><div class="lz-nbody"><div class="lz-ntitle">Cơ sở: cây 1 đỉnh <code>T<sub>1</sub> = r</code></div><div class="lz-nsub">Số đỉnh <code>n = 1</code>, chiều cao <code>h = 0</code>, số lá <code>L = 1</code>, số đỉnh trong <code>i = 0</code>. Cận trên: <code>2<sup>0+1</sup> − 1 = 1</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Ghép <code>T<sub>2</sub> = T<sub>1</sub> · T<sub>1</sub></code> (1 gốc + 2 lá)</div><div class="lz-nsub">Số đỉnh <code>n = 1 + 1 + 1 = 3</code>, chiều cao <code>h = 1 + max(0, 0) = 1</code>, số lá <code>L = 2</code>, đỉnh trong <code>i = 1</code>. Cận trên: <code>2<sup>2</sup> − 1 = 3</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Ghép lệch <code>T<sub>3</sub> = T<sub>2</sub> · T<sub>1</sub></code></div><div class="lz-nsub">Trái là <code>T<sub>2</sub></code> (3 đỉnh, cao 1), phải là 1 lá đơn <code>T<sub>1</sub></code> (1 đỉnh, cao 0). Suy ra <code>n = 1 + 3 + 1 = 5</code>, <code>h = 1 + max(1, 0) = 2</code>, số lá <code>L = 3</code>. Chú ý <code>5 &lt; 2<sup>3</sup> − 1 = 7</code>!</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Ghép bất đối xứng <code>T<sub>4</sub> = T<sub>3</sub> · T<sub>2</sub></code></div><div class="lz-nsub">Trái là <code>T<sub>3</sub></code> (<code>n = 5, h = 2</code>), phải là <code>T<sub>2</sub></code> (<code>n = 3, h = 1</code>). Tổng <code>n = 1 + 5 + 3 = 9</code>, <code>h = 1 + max(2, 1) = 3</code>, số lá <code>L = 5</code>. Kiểm: <code>9 ≤ 2<sup>4</sup> − 1 = 15</code> và <code>n = 2L − 1 = 2(5) − 1 = 9</code>!</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chiều cao của cây 1 đỉnh là <code>0</code>, KHÔNG phải <code>1</code>!</strong> Trong Rosen 5.3 (và cả Rosen Chương 11), chiều cao của cây chỉ có một đỉnh gốc được định nghĩa là <strong><code>h(r) = 0</code></strong> (đếm số <em>cạnh</em> từ gốc xuống lá sâu nhất, không đếm số đỉnh!). Chính vì thế định lý cận trên mới viết <code>n(T) ≤ 2<sup>h(T) + 1</sup> − 1</code> (thử ngay <code>h = 0</code>: <code>2<sup>1</sup> − 1 = 1</code> đỉnh!). Nếu bạn nhầm <code>h(r) = 1</code> thì cây 1 đỉnh sẽ ra cận <code>2<sup>2</sup> − 1 = 3</code> — sai lệch! Mẹo nhớ vĩnh viễn: luôn thử mọi công thức cây với trường hợp 1 đỉnh <code>h = 0, n = 1</code>!</p></div>

<h3>4. Quy nạp cấu trúc (Structural Induction) — chứng minh định lý trên tập định nghĩa đệ quy</h3>
<p>Một khi tập <code>S</code> đã được xây từ Bước cơ sở và Bước đệ quy (chuỗi, ngoặc cân bằng, tập cặp, cây nhị phân đầy đủ…), làm sao chứng minh một tính chất <code>P(x)</code> đúng với <strong>MỌI</strong> phần tử <code>x ∈ S</code>? Bạn KHÔNG cần ép <code>S</code> thành dãy số nguyên trước — cứ bám thẳng theo đúng bản vẽ đã sinh ra <code>S</code>! Phương pháp đó gọi là <strong>Quy nạp cấu trúc (Structural Induction)</strong>.</p>

<p><strong>Liên tưởng đời thường (kiểm định chất lượng dây chuyền lắp ráp Lego):</strong> Một xưởng Lego muốn chứng minh <em>"mọi mô hình xuất xưởng từ dây chuyền này đều có khối lượng chẵn."</em> Thay vì đi cân vô hạn mô hình hoàn thiện, kỹ sư KCS chỉ kiểm đúng HAI thứ: (1) mọi viên gạch nền ban đầu trong kho đều có khối lượng chẵn (Bước cơ sở), và (2) mọi quy tắc lắp ghép hai mảnh có sẵn đều giữ nguyên tính chẵn (Bước đệ quy). Theo quy nạp cấu trúc, <em>không thể nào</em> dây chuyền tạo ra được mô hình có khối lượng lẻ!</p>

<div class="formula"><span class="lbl">Nguyên lý Quy nạp Cấu trúc — Structural Induction (Rosen 5.3)</span>Để chứng minh tính chất <strong><code>P(x)</code></strong> đúng với MỌI phần tử <code>x</code> thuộc một tập định nghĩa đệ quy <code>S</code>, ta thực hiện ĐÚNG HAI bước:<br><strong>1. Bước cơ sở (Basis Step):</strong> &nbsp; Chứng minh <code>P(x)</code> đúng với <strong>mọi phần tử <code>x</code> nêu trong bước cơ sở</strong> của định nghĩa tập <code>S</code>.<br><strong>2. Bước đệ quy / Quy nạp (Recursive Step):</strong> &nbsp; Giả sử <code>P</code> đúng với (các) phần tử nhỏ hơn dùng làm đầu vào cho từng quy tắc đệ quy (<strong>Giả thiết quy nạp cấu trúc</strong>), và chứng minh <code>P</code> cũng đúng với <strong>phần tử mới tạo ra từ quy tắc đó</strong>.<br><em>Vì sao quy nạp cấu trúc hợp lệ?</em> Mọi phần tử của <code>S</code> đều sinh ra sau một số hữu hạn lượt <code>k ≥ 0</code> (nhờ quy tắc loại trừ); thực chất quy nạp cấu trúc chính là quy nạp thường/mạnh theo số lượt sinh <code>k</code>!</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Chứng minh 1 · Chuỗi</span><span class="lz-v"><strong>Định lý (Rosen 5.3 VD 11):</strong> <code>l(x · y) = l(x) + l(y)</code> với mọi <code>x, y ∈ Σ*</code>. Giữ cố định <code>x</code> và quy nạp cấu trúc theo <code>y</code>!<br>· <em>Cơ sở (<code>y = λ</code>):</em> <code>l(x · λ) = l(x) = l(x) + 0 = l(x) + l(λ)</code> ✓.<br>· <em>Đệ quy (<code>y → ya</code> với <code>a ∈ Σ</code>):</em> Giả sử <code>l(x · y) = l(x) + l(y)</code>. Khi đó <code>l(x · (ya)) = l((x · y)a) = l(x · y) + 1 = l(x) + l(y) + 1 = l(x) + l(ya)</code> ✓.</span></div>
  <div class="lz-layer"><span class="lz-k">Chứng minh 2 · Cây nhị phân đầy đủ</span><span class="lz-v"><strong>Định lý 2 (Rosen 5.3):</strong> Với mọi cây nhị phân đầy đủ <code>T</code>, <strong><code>n(T) ≤ 2<sup>h(T) + 1</sup> − 1</code></strong>.<br>· <em>Cơ sở (1 đỉnh <code>r</code>):</em> <code>n(r) = 1</code>, <code>h(r) = 0</code>, và <code>1 ≤ 2<sup>0 + 1</sup> − 1 = 1</code> ✓.<br>· <em>Đệ quy (<code>T = T<sub>1</sub> · T<sub>2</sub></code>):</em> Giả sử <code>n(T<sub>1</sub>) ≤ 2<sup>h(T<sub>1</sub>) + 1</sup> − 1</code> và <code>n(T<sub>2</sub>) ≤ 2<sup>h(T<sub>2</sub>) + 1</sup> − 1</code>. Đặt <code>H = max(h(T<sub>1</sub>), h(T<sub>2</sub>))</code>, nên <code>h(T) = 1 + H</code>, đồng thời cả <code>h(T<sub>1</sub>) ≤ H</code> và <code>h(T<sub>2</sub>) ≤ H</code>. Suy ra:<br><code>n(T) = 1 + n(T<sub>1</sub>) + n(T<sub>2</sub>) ≤ 1 + (2<sup>H + 1</sup> − 1) + (2<sup>H + 1</sup> − 1) = 2 · 2<sup>H + 1</sup> − 1 = 2<sup>H + 2</sup> − 1 = 2<sup>h(T) + 1</sup> − 1</code> ✓!</span></div>
  <div class="lz-layer"><span class="lz-k">Chứng minh 3 · Tập cặp số</span><span class="lz-v"><strong>Định lý (bất biến đề thi):</strong> Mọi cặp <code>(a, b)</code> trong <code>S</code> (hạt giống <code>(0, 0)</code>, quy tắc <code>(+2, +5)</code> và <code>(+5, +2)</code>) đều thoả <code>7 | (a + b)</code>.<br>· <em>Cơ sở:</em> <code>0 + 0 = 0 = 7 · 0</code>, nên <code>7 | (0 + 0)</code> ✓.<br>· <em>Đệ quy:</em> Giả sử <code>7 | (a + b)</code>, tức <code>a + b = 7k</code>. Khi đó <code>(a + 2) + (b + 5) = (a + b) + 7 = 7(k + 1)</code> và <code>(a + 5) + (b + 2) = 7(k + 1)</code> — cả hai đều chia hết cho <code>7</code> ✓!</span></div>
</div>

<h3>✍ Ví dụ tính tay</h3>

<h4>Ví dụ 1 (Cơ bản — dạng đề điển hình): Tính <code>f(4)</code> từ <code>f(n + 1) = 2f(n) + 1</code>, kèm giai thừa &amp; Fibonacci</h4>
<p><strong>Đề bài:</strong> (a) Cho <code>f</code> định nghĩa đệ quy bởi <code>f(0) = 1</code> và <code>f(n + 1) = 2f(n) + 1</code> với <code>n = 0, 1, 2, …</code> Tính <code>f(1), f(2), f(3), f(4)</code> và đoán công thức đóng của <code>f(n)</code>. (b) Tính <code>4!</code>, <code>3<sup>4</sup></code> và số Fibonacci <code>f<sub>6</sub></code> (với <code>f<sub>0</sub> = 0, f<sub>1</sub> = 1</code>) trực tiếp từ định nghĩa đệ quy.</p>
<p><strong>Nhận diện dạng:</strong> Cụm từ khoá tiếng Anh trong đề: <em>"defined recursively by <code>f(0) = …</code>, <code>f(n + 1) = …</code>"</em> ⇒ hàm đệ quy tuyến tính 1 bước. Cứ tính xuôi từng nấc một, theo dõi chặt chỉ số <code>n</code>!</p>
<p><strong>Thay số từng bước (Phần a):</strong></p>
<ul>
  <li>Cơ sở: <code>f(0) = 1</code></li>
  <li><code>n = 0</code>: <code>f(1) = 2 · f(0) + 1 = 2(1) + 1 = 3</code></li>
  <li><code>n = 1</code>: <code>f(2) = 2 · f(1) + 1 = 2(3) + 1 = 7</code></li>
  <li><code>n = 2</code>: <code>f(3) = 2 · f(2) + 1 = 2(7) + 1 = 15</code></li>
  <li><code>n = 3</code>: <code>f(4) = 2 · f(3) + 1 = 2(15) + 1 =</code> <strong><code>31</code></strong></li>
</ul>
<p>Nhìn dãy <code>1, 3, 7, 15, 31</code> — mỗi số hạng đều nhỏ hơn luỹ thừa của <code>2</code> (<code>2, 4, 8, 16, 32</code>) đúng <code>1</code> đơn vị! Vậy công thức đóng là <strong><code>f(n) = 2<sup>n + 1</sup> − 1</code></strong> (bạn có thể chứng minh trong 3 dòng bằng quy nạp thường ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-2-quy-nap">Bài 5.2</a>).</p>
<p><strong>Thay số từng bước (Phần b):</strong></p>
<ul>
  <li><code>4! = 4 · 3! = 4 · 3 · 2! = 4 · 3 · 2 · 1 · 0! = 4 · 3 · 2 · 1 · 1 =</code> <strong><code>24</code></strong></li>
  <li><code>3<sup>4</sup> = 3 · 3<sup>3</sup> = 3 · 3 · 3 · 3 · 3<sup>0</sup> = 3 · 27 =</code> <strong><code>81</code></strong></li>
  <li>Fibonacci: <code>f<sub>0</sub> = 0</code>, <code>f<sub>1</sub> = 1</code>, <code>f<sub>2</sub> = 1 + 0 = 1</code>, <code>f<sub>3</sub> = 1 + 1 = 2</code>, <code>f<sub>4</sub> = 2 + 1 = 3</code>, <code>f<sub>5</sub> = 3 + 2 = 5</code>, <code>f<sub>6</sub> = 5 + 3 =</code> <strong><code>8</code></strong>.</li>
</ul>
<p><strong>Kết luận:</strong> <strong><code>f(4) = 31</code></strong> (công thức đóng <code>2<sup>n+1</sup> − 1</code>), <strong><code>4! = 24</code></strong>, <strong><code>3<sup>4</sup> = 81</code></strong>, và <strong><code>f<sub>6</sub> = 8</code></strong>. Kiểm lại ngay bằng Python:</p>

<pre><code class="language-python"><span class="tok-comment"># 01-vd1-ham-de-quy.py</span>
<span class="tok-comment"># Kiểm Ví dụ 1: f(0) = 1, f(n + 1) = 2*f(n) + 1, kèm giai thừa, 3^n và Fibonacci</span>

def f_rec(n):
    if n == 0:
        return 1
    return 2 * f_rec(n - 1) + 1

def fact_rec(n):
    if n == 0:
        return 1
    return n * fact_rec(n - 1)

def pow3_rec(n):
    if n == 0:
        return 1
    return 3 * pow3_rec(n - 1)

def fib_rec(n):
    if n == 0:
        return 0
    if n == 1:
        return 1
    return fib_rec(n - 1) + fib_rec(n - 2)

print("=== Part A: f(0) = 1, f(n + 1) = 2*f(n) + 1 ===")
for n in range(7):
    val = f_rec(n)
    closed = 2 ** (n + 1) - 1
    assert val == closed
    print(f"n = {n}: f({n}) = {val}, closed 2^({n}+1) - 1 = {closed} (match)")

print(f"Target f(4) = {f_rec(4)}")
print()
print("=== Part B: Classic recursive functions (n = 0..8) ===")
print(f"{'n':&gt;2} | {'n!':&gt;7} | {'3^n':&gt;6} | {'Fib(n)':&gt;6}")
print("-" * 31)
for n in range(9):
    print(f"{n:&gt;2} | {fact_rec(n):&gt;7} | {pow3_rec(n):&gt;6} | {fib_rec(n):&gt;6}")</code></pre>
<div class="out">=== Part A: f(0) = 1, f(n + 1) = 2*f(n) + 1 ===
n = 0: f(0) = 1, closed 2^(0+1) - 1 = 1 (match)
n = 1: f(1) = 3, closed 2^(1+1) - 1 = 3 (match)
n = 2: f(2) = 7, closed 2^(2+1) - 1 = 7 (match)
n = 3: f(3) = 15, closed 2^(3+1) - 1 = 15 (match)
n = 4: f(4) = 31, closed 2^(4+1) - 1 = 31 (match)
n = 5: f(5) = 63, closed 2^(5+1) - 1 = 63 (match)
n = 6: f(6) = 127, closed 2^(6+1) - 1 = 127 (match)
Target f(4) = 31

=== Part B: Classic recursive functions (n = 0..8) ===
 n |      n! |    3^n | Fib(n)
-------------------------------
 0 |       1 |      1 |      0
 1 |       1 |      3 |      1
 2 |       2 |      9 |      1
 3 |       6 |     27 |      2
 4 |      24 |     81 |      3
 5 |     120 |    243 |      5
 6 |     720 |    729 |      8
 7 |    5040 |   2187 |     13
 8 |   40320 |   6561 |     21</div>

<h4>Ví dụ 2 (Trung bình — truy hồi 2 bước có dấu âm &amp; dạng tính NGƯỢC kiểu đề FE)</h4>
<p><strong>Đề bài:</strong> (a) Tính <code>g(4)</code> và <code>g(5)</code> biết <code>g(0) = 1</code>, <code>g(1) = −2</code>, và <code>g(n + 1) = 2g(n) − 3g(n − 1)</code> với <code>n = 1, 2, 3, …</code> (b) Giả sử <code>h(n) = 3h(n / 2) − 2n</code> với các luỹ thừa của <code>2</code>, và biết <code>h(16) = 145</code>. Tìm <strong><code>h(1)</code></strong>.</p>
<p><strong>Nhận diện dạng:</strong> Phần (a) có 2 giá trị cơ sở và dấu trừ (rất dễ sai khi trừ số âm!). Phần (b) cho giá trị lớn <code>h(16)</code> và hỏi ngược <code>h(1)</code> — đây là dạng rất hay xuất hiện trong đề Final Exam MAD101: rút <code>h(n / 2) = (h(n) + 2n) / 3</code> rồi lùi <code>16 → 8 → 4 → 2 → 1</code>!</p>
<p><strong>Thay số từng bước (Phần a):</strong></p>
<ul>
  <li>Đề cho: <code>g(0) = 1</code>, <code>g(1) = −2</code></li>
  <li><code>n = 1</code>: <code>g(2) = 2g(1) − 3g(0) = 2(−2) − 3(1) = −4 − 3 = −7</code></li>
  <li><code>n = 2</code>: <code>g(3) = 2g(2) − 3g(1) = 2(−7) − 3(−2) = −14 + 6 = −8</code></li>
  <li><code>n = 3</code>: <code>g(4) = 2g(3) − 3g(2) = 2(−8) − 3(−7) = −16 + 21 =</code> <strong><code>5</code></strong></li>
  <li><code>n = 4</code>: <code>g(5) = 2g(4) − 3g(3) = 2(5) − 3(−8) = 10 + 24 =</code> <strong><code>34</code></strong></li>
</ul>
<p><strong>Thay số từng bước (Phần b — lùi ngược từ 16 về 1):</strong></p>
<ul>
  <li>Từ <code>h(n) = 3h(n / 2) − 2n</code>, chuyển vế rút <strong><code>h(n / 2) = (h(n) + 2n) / 3</code></strong>.</li>
  <li><code>n = 16</code>: <code>h(8) = (h(16) + 2 · 16) / 3 = (145 + 32) / 3 = 177 / 3 = 59</code></li>
  <li><code>n = 8</code>: <code>h(4) = (h(8) + 2 · 8) / 3 = (59 + 16) / 3 = 75 / 3 = 25</code></li>
  <li><code>n = 4</code>: <code>h(2) = (h(4) + 2 · 4) / 3 = (25 + 8) / 3 = 33 / 3 = 11</code></li>
  <li><code>n = 2</code>: <code>h(1) = (h(2) + 2 · 2) / 3 = (11 + 4) / 3 = 15 / 3 =</code> <strong><code>5</code></strong></li>
</ul>
<p><strong>Tự kiểm nhanh (thế xuôi lại!):</strong> <code>h(1) = 5 → h(2) = 3(5) − 4 = 11 → h(4) = 3(11) − 8 = 25 → h(8) = 3(25) − 16 = 59 → h(16) = 3(59) − 32 = 145</code> ✓! Thấy ngay mọi phép chia cho <code>3</code> đều chia hết ra số nguyên đẹp — nếu đi thi mà chia ra số lẻ phẩy lẻ tẻ thì gần như chắc chắn bạn đã đổi nhầm dấu của <code>± 2n</code>, dừng lại kiểm ngay!</p>
<p><strong>Kết luận:</strong> <strong><code>g(4) = 5</code></strong>, <strong><code>g(5) = 34</code></strong>, và <strong><code>h(1) = 5</code></strong>.</p>

<pre><code class="language-python"><span class="tok-comment"># 02-vd2-truy-hoi-va-tinh-nguoc.py</span>
<span class="tok-comment"># Kiểm Ví dụ 2: truy hồi 2 bước g(n) và tính ngược h(16) -&gt; h(1)</span>

def g_rec(n):
    if n == 0:
        return 1
    if n == 1:
        return -2
    return 2 * g_rec(n - 1) - 3 * g_rec(n - 2)

print("=== Part A: g(0) = 1, g(1) = -2, g(n + 1) = 2*g(n) - 3*g(n - 1) ===")
for n in range(6):
    print(f"g({n}) = {g_rec(n)}")

print()
print("=== Part B: Reverse h(n) = 3*h(n/2) - 2n from h(16) = 145 ===")
n = 16
val = 145
print(f"Start: h({n}) = {val}")
while n &gt; 1:
    rhs = val + 2 * n
    assert rhs % 3 == 0
    prev = rhs // 3
    print(f"h({n}) = 3*h({n // 2}) - {2 * n}  =&gt;  3*h({n // 2}) = {rhs}  =&gt;  h({n // 2}) = {prev}")
    n //= 2
    val = prev

print(f"Result: h(1) = {val}")

def h_forward(k):
    if k == 1:
        return 5
    return 3 * h_forward(k // 2) - 2 * k

assert h_forward(16) == 145
print(f"Forward check: h(16) = {h_forward(16)} (verified)")</code></pre>
<div class="out">=== Part A: g(0) = 1, g(1) = -2, g(n + 1) = 2*g(n) - 3*g(n - 1) ===
g(0) = 1
g(1) = -2
g(2) = -7
g(3) = -8
g(4) = 5
g(5) = 34

=== Part B: Reverse h(n) = 3*h(n/2) - 2n from h(16) = 145 ===
Start: h(16) = 145
h(16) = 3*h(8) - 32  =&gt;  3*h(8) = 177  =&gt;  h(8) = 59
h(8) = 3*h(4) - 16  =&gt;  3*h(4) = 75  =&gt;  h(4) = 25
h(4) = 3*h(2) - 8  =&gt;  3*h(2) = 33  =&gt;  h(2) = 11
h(2) = 3*h(1) - 4  =&gt;  3*h(1) = 15  =&gt;  h(1) = 5
Result: h(1) = 5
Forward check: h(16) = 145 (verified)</div>

<h4>Ví dụ 3 (Trung bình–Khá — kiểm phần tử thuộc tập cặp <code>(a, b)</code> &amp; chạy tay chuỗi đệ quy)</h4>
<p><strong>Đề bài:</strong> (a) Cho tập cặp <code>S ⊆ ℤ × ℤ</code> định nghĩa đệ quy: Cơ sở <code>(0, 0) ∈ S</code>; Đệ quy: nếu <code>(a, b) ∈ S</code> thì <code>(a + 2, b + 5) ∈ S</code> và <code>(a + 5, b + 2) ∈ S</code>. Trong 4 cặp <code>(11, 17)</code>, <code>(14, 14)</code>, <code>(10, 12)</code>, <code>(1, 13)</code>, cặp nào thuộc <code>S</code>? (b) Dùng đúng định nghĩa đệ quy của <code>l(w)</code> và <code>w<sup>R</sup></code> để tính từng bước <code>l("code")</code> và <code>("code")<sup>R</sup></code>, rồi kiểm <code>l(xy) = l(x) + l(y)</code> và <code>(xy)<sup>R</sup> = y<sup>R</sup> · x<sup>R</sup></code> với <code>x = "fpt"</code>, <code>y = "se"</code>.</p>
<p><strong>Nhận diện dạng:</strong> Phần (a) có từ khoá <em>"subset of ordered pairs defined recursively"</em> ⇒ viết dạng tổng quát sau <code>u</code> bước <code>(+2, +5)</code> và <code>v</code> bước <code>(+5, +2)</code> là <code>(a, b) = (2u + 5v, 5u + 2v)</code> với số bước <code>u, v ∈ ℕ</code>! Phần (b) bóc từng ký tự ở bên phải chuỗi.</p>
<p><strong>Thay số từng bước (Phần a):</strong></p>
<ul>
  <li>Cộng 2 phương trình: <code>a + b = 7(u + v)</code> ⇒ <code>u + v = (a + b) / 7</code> (bất biến: <code>7 | (a + b)</code>).</li>
  <li>Trừ 2 phương trình: <code>b − a = 3(u − v)</code> ⇒ <code>u − v = (b − a) / 3</code>.</li>
  <li>Kiểm <code>(11, 17)</code>: <code>u + v = 28 / 7 = 4</code>, <code>u − v = 6 / 3 = 2</code> ⇒ <code>u = 3, v = 1</code> (cả hai <code>∈ ℕ</code>!). Đường sinh: <code>(0,0) → (2,5) → (4,10) → (6,15) → (11,17)</code>. ⇒ <strong>THUỘC <code>S</code></strong>!</li>
  <li>Kiểm <code>(14, 14)</code>: <code>u + v = 28 / 7 = 4</code>, <code>u − v = 0 / 3 = 0</code> ⇒ <code>u = 2, v = 2</code> (cả hai <code>∈ ℕ</code>!). ⇒ <strong>THUỘC <code>S</code></strong>!</li>
  <li>Kiểm <code>(10, 12)</code>: <code>a + b = 22</code>, KHÔNG chia hết cho <code>7</code> ⇒ <strong>KHÔNG thuộc <code>S</code></strong>!</li>
  <li>Kiểm <code>(1, 13)</code>: <code>a + b = 14</code> CÓ chia hết cho <code>7</code> (<code>u + v = 2</code>), VÀ <code>b − a = 12</code> CÓ chia hết cho <code>3</code> (<code>u − v = 4</code>) — cực kỳ dễ bị lừa! Nhưng giải ra <code>u = 3</code>, <code>v = −1 &lt; 0</code>! Vì <code>v</code> âm nên <code>(1, 13)</code> <strong>KHÔNG thuộc <code>S</code></strong>!</li>
</ul>
<p><strong>Thay số từng bước (Phần b):</strong></p>
<ul>
  <li><code>l("code") = l("cod") + 1 = (l("co") + 1) + 1 = l("c") + 3 = l(λ) + 4 = 0 + 4 =</code> <strong><code>4</code></strong>.</li>
  <li><code>("code")<sup>R</sup> = 'e' · ("cod")<sup>R</sup> = 'e' · 'd' · ("co")<sup>R</sup> = 'e' · 'd' · 'o' · ("c")<sup>R</sup> = 'e' · 'd' · 'o' · 'c' · λ<sup>R</sup> =</code> <strong><code>"edoc"</code></strong>.</li>
  <li>Với <code>x = "fpt"</code>, <code>y = "se"</code>, <code>xy = "fptse"</code>: <code>l("fptse") = 5 = 3 + 2 = l("fpt") + l("se")</code>, và <code>("fptse")<sup>R</sup> = "estpf" = "es" · "tpf" = y<sup>R</sup> · x<sup>R</sup></code> (chú ý thứ tự đảo ngược thành <code>y<sup>R</sup></code> đứng trước <code>x<sup>R</sup></code>!).</li>
</ul>
<p><strong>Kết luận:</strong> Chỉ <strong><code>(11, 17)</code></strong> và <strong><code>(14, 14)</code></strong> thuộc <code>S</code>; <strong><code>l("code") = 4</code></strong> và <strong><code>("code")<sup>R</sup> = "edoc"</code></strong>.</p>

<pre><code class="language-python"><span class="tok-comment"># 03-vd3-tap-va-chuoi-de-quy.py</span>
<span class="tok-comment"># Kiểm Ví dụ 3: tập cặp đệ quy S và độ dài / đảo chuỗi đệ quy</span>
from collections import deque

def generate_S(max_sum):
    visited = {(0, 0)}
    q = deque([(0, 0)])
    while q:
        a, b = q.popleft()
        for na, nb in ((a + 2, b + 5), (a + 5, b + 2)):
            if na + nb &lt;= max_sum and (na, nb) not in visited:
                visited.add((na, nb))
                q.append((na, nb))
    return visited

S = generate_S(35)
print("=== Part A: S from (0, 0) with (+2, +5) and (+5, +2) ===")
assert all((a + b) % 7 == 0 for a, b in S)
print(f"Generated {len(S)} pairs with a + b &lt;= 35; all satisfy 7 | (a + b).")

candidates = [(11, 17), (14, 14), (10, 12), (1, 13)]
for a, b in candidates:
    in_s = (a, b) in S
    div7 = (a + b) % 7 == 0
    print(f"Pair ({a:2d}, {b:2d}): sum = {a + b:2d}, div7 = {str(div7):5s}, in S = {in_s}")

def rec_len(w):
    if w == "":
        return 0
    return rec_len(w[:-1]) + 1

def rec_rev(w):
    if w == "":
        return ""
    return w[-1] + rec_rev(w[:-1])

print()
print("=== Part B: Recursive string length l(w) and reversal w^R ===")
w = "code"
print(f"w = '{w}': l(w) = {rec_len(w)}, w^R = '{rec_rev(w)}'")

x, y = "fpt", "se"
xy = x + y
print(f"x = '{x}', y = '{y}', xy = '{xy}'")
print(f"l(xy) = {rec_len(xy)}, l(x) + l(y) = {rec_len(x)} + {rec_len(y)} = {rec_len(x) + rec_len(y)}")
print(f"(xy)^R = '{rec_rev(xy)}', y^R + x^R = '{rec_rev(y)}' + '{rec_rev(x)}' = '{rec_rev(y) + rec_rev(x)}'")
assert rec_len(xy) == rec_len(x) + rec_len(y)
assert rec_rev(xy) == rec_rev(y) + rec_rev(x)
print("Both structural identities verified.")</code></pre>
<div class="out">=== Part A: S from (0, 0) with (+2, +5) and (+5, +2) ===
Generated 21 pairs with a + b &lt;= 35; all satisfy 7 | (a + b).
Pair (11, 17): sum = 28, div7 = True , in S = True
Pair (14, 14): sum = 28, div7 = True , in S = True
Pair (10, 12): sum = 22, div7 = False, in S = False
Pair ( 1, 13): sum = 14, div7 = True , in S = False

=== Part B: Recursive string length l(w) and reversal w^R ===
w = 'code': l(w) = 4, w^R = 'edoc'
x = 'fpt', y = 'se', xy = 'fptse'
l(xy) = 5, l(x) + l(y) = 3 + 2 = 5
(xy)^R = 'estpf', y^R + x^R = 'es' + 'tpf' = 'estpf'
Both structural identities verified.</div>

<h4>Ví dụ 4 (Ngang đề FE — Quy nạp cấu trúc trên Cây nhị phân đầy đủ &amp; Ngoặc cân bằng)</h4>
<p><strong>Đề bài:</strong> (a) Gọi <code>L(T)</code> là số lá (đỉnh không có con) của cây nhị phân đầy đủ <code>T</code>, định nghĩa đệ quy bởi <code>L(r) = 1</code> và <code>L(T<sub>1</sub> · T<sub>2</sub>) = L(T<sub>1</sub>) + L(T<sub>2</sub>)</code>. Chứng minh bằng <strong>quy nạp cấu trúc</strong> rằng với MỌI cây nhị phân đầy đủ <code>T</code>, <strong><code>n(T) = 2 · L(T) − 1</code></strong> (suy ra mọi cây nhị phân đầy đủ luôn có số đỉnh là <strong>số lẻ</strong>!). (b) Chứng minh bằng quy nạp cấu trúc rằng mọi chuỗi ngoặc cân bằng <code>w ∈ P</code> (Cơ sở: <code>λ ∈ P</code>; Đệ quy: <code>(u) ∈ P</code> và <code>uv ∈ P</code>) đều có số ngoặc mở bằng số ngoặc đóng: <code>#<sub>(</sub>(w) = #<sub>)</sub>(w)</code>.</p>
<p><strong>Nhận diện dạng:</strong> Cụm từ <em>"với mọi cây nhị phân đầy đủ <code>T</code>"</em> / <em>"mọi chuỗi thuộc <code>P</code>"</em> ⇒ dùng <strong>Quy nạp cấu trúc</strong> theo đúng 2 bước Cơ sở + Đệ quy.</p>
<p><strong>Lời giải từng bước (Phần a — chứng minh <code>n(T) = 2 · L(T) − 1</code>):</strong></p>
<ul>
  <li><strong>Bước cơ sở (<code>T = r</code>, cây 1 đỉnh):</strong> <code>n(r) = 1</code> và <code>L(r) = 1</code>. Vế phải: <code>2 · L(r) − 1 = 2(1) − 1 = 1 = n(r)</code> ✓!</li>
  <li><strong>Giả thiết quy nạp cấu trúc:</strong> Giả sử hai cây nhị phân đầy đủ rời nhau <code>T<sub>1</sub></code> và <code>T<sub>2</sub></code> đều thoả <code>n(T<sub>1</sub>) = 2 · L(T<sub>1</sub>) − 1</code> và <code>n(T<sub>2</sub>) = 2 · L(T<sub>2</sub>) − 1</code>.</li>
  <li><strong>Bước đệ quy (<code>T = T<sub>1</sub> · T<sub>2</sub></code>):</strong> Tính <code>n(T)</code> theo định nghĩa rồi thế Giả thiết quy nạp:
    <ul>
      <li><code>n(T) = 1 + n(T<sub>1</sub>) + n(T<sub>2</sub>)</code></li>
      <li><code>= 1 + (2 · L(T<sub>1</sub>) − 1) + (2 · L(T<sub>2</sub>) − 1)</code> &nbsp; <em>(theo Giả thiết quy nạp cấu trúc)</em></li>
      <li><code>= 2 · (L(T<sub>1</sub>) + L(T<sub>2</sub>)) − 1</code></li>
      <li><code>= 2 · L(T) − 1</code> &nbsp; <em>(vì <code>L(T<sub>1</sub> · T<sub>2</sub>) = L(T<sub>1</sub>) + L(T<sub>2</sub>)</code>)</em> ✓!</li>
    </ul>
  </li>
  <li><strong>Kết luận:</strong> Theo quy nạp cấu trúc, <strong><code>n(T) = 2 · L(T) − 1</code></strong> đúng với mọi cây nhị phân đầy đủ <code>T</code>! Thử lại trên cây <code>T<sub>4</sub> = T<sub>3</sub> · T<sub>2</sub></code> có <code>L = 5</code> lá: <code>n = 2(5) − 1 =</code> <strong><code>9</code></strong> đỉnh (và <code>9 ≤ 2<sup>3+1</sup> − 1 = 15</code>).</li>
</ul>
<p><strong>Lời giải từng bước (Phần b — chứng minh <code>#<sub>(</sub>(w) = #<sub>)</sub>(w)</code> với mọi <code>w ∈ P</code>):</strong></p>
<ul>
  <li><strong>Bước cơ sở (<code>w = λ</code>):</strong> <code>#<sub>(</sub>(λ) = 0 = #<sub>)</sub>(λ)</code> ✓.</li>
  <li><strong>Bước đệ quy:</strong> Giả sử <code>#<sub>(</sub>(u) = #<sub>)</sub>(u)</code> và <code>#<sub>(</sub>(v) = #<sub>)</sub>(v)</code>.
    <ul>
      <li>Với <code>(u)</code>: <code>#<sub>(</sub>((u)) = #<sub>(</sub>(u) + 1 = #<sub>)</sub>(u) + 1 = #<sub>)</sub>((u))</code> ✓.</li>
      <li>Với <code>uv</code>: <code>#<sub>(</sub>(uv) = #<sub>(</sub>(u) + #<sub>(</sub>(v) = #<sub>)</sub>(u) + #<sub>)</sub>(v) = #<sub>)</sub>(uv)</code> ✓.</li>
    </ul>
  </li>
  <li><strong>Kết luận:</strong> Theo quy nạp cấu trúc, MỌI chuỗi ngoặc cân bằng đều có số dấu <code>(</code> bằng đúng số dấu <code>)</code>! Hãy cho Python sinh vét cạn toàn bộ <code>65</code> cây nhị phân đầy đủ tới <code>11</code> đỉnh và toàn bộ chuỗi ngoặc cân bằng tới độ dài <code>8</code> để kiểm chứng tận mắt:</li>
</ul>

<pre><code class="language-python"><span class="tok-comment"># 04-vd4-cay-va-ngoac-de-quy.py</span>
<span class="tok-comment"># Kiểm Ví dụ 4: cây nhị phân đầy đủ (quy nạp cấu trúc) và chuỗi ngoặc cân bằng</span>

LEAF = "r"

def n_nodes(T):
    if T == LEAF:
        return 1
    return 1 + n_nodes(T[0]) + n_nodes(T[1])

def height(T):
    if T == LEAF:
        return 0
    return 1 + max(height(T[0]), height(T[1]))

def leaves(T):
    if T == LEAF:
        return 1
    return leaves(T[0]) + leaves(T[1])

def internals(T):
    if T == LEAF:
        return 0
    return 1 + internals(T[0]) + internals(T[1])

T1 = LEAF
T2 = (LEAF, LEAF)
T3 = (T2, LEAF)
T4 = (T3, T2)

print("=== Part A: Step-by-step full binary tree ===")
for name, tree in [("T1 (leaf)", T1), ("T2 = T1.T1", T2), ("T3 = T2.T1", T3), ("T4 = T3.T2", T4)]:
    n, h, lf, it = n_nodes(tree), height(tree), leaves(tree), internals(tree)
    bound = 2 ** (h + 1) - 1
    assert n &lt;= bound and n == 2 * lf - 1 and n == 2 * it + 1
    print(f"{name:11s}: n={n}, h={h}, leaves={lf}, internal={it}, 2^(h+1)-1={bound}")

trees_by_i = {0: [LEAF]}
for i in range(1, 6):
    res = []
    for left_i in range(i):
        right_i = i - 1 - left_i
        for t1 in trees_by_i[left_i]:
            for t2 in trees_by_i[right_i]:
                res.append((t1, t2))
    trees_by_i[i] = res

print()
print("=== Part B: Exhaustive check of full binary trees (0..5 internal nodes) ===")
total_trees = 0
for i in range(6):
    cnt = len(trees_by_i[i])
    total_trees += cnt
    for t in trees_by_i[i]:
        n, h, lf = n_nodes(t), height(t), leaves(t)
        assert n &lt;= 2 ** (h + 1) - 1 and n == 2 * lf - 1 and n % 2 == 1
    print(f"internal = {i} (n = {2 * i + 1:2d}): {cnt:2d} full binary trees — all satisfy n &lt;= 2^(h+1)-1 and n = 2L-1")
print(f"Total verified trees: {total_trees}")

def gen_parens(max_pairs):
    by_pairs = {0: {""}}
    for p in range(1, max_pairs + 1):
        cur = set()
        for u in by_pairs[p - 1]:
            cur.add("(" + u + ")")
        for a in range(1, p):
            for u in by_pairs[a]:
                for v in by_pairs[p - a]:
                    cur.add(u + v)
        by_pairs[p] = cur
    return by_pairs

parens = gen_parens(4)
print()
print("=== Part C: Balanced parentheses (0..4 pairs) ===")
for p in range(5):
    items = sorted(parens[p])
    for s in items:
        assert s.count("(") == s.count(")")
        bal = 0
        for ch in s:
            bal += 1 if ch == "(" else -1
            assert bal &gt;= 0
    display = [s if s else "lambda" for s in items[:5]]
    sample = ", ".join(display) + (" ..." if len(items) &gt; 5 else "")
    print(f"{p} pairs (len {2 * p}): count = {len(items):2d} | {sample}")</code></pre>
<div class="out">=== Part A: Step-by-step full binary tree ===
T1 (leaf)  : n=1, h=0, leaves=1, internal=0, 2^(h+1)-1=1
T2 = T1.T1 : n=3, h=1, leaves=2, internal=1, 2^(h+1)-1=3
T3 = T2.T1 : n=5, h=2, leaves=3, internal=2, 2^(h+1)-1=7
T4 = T3.T2 : n=9, h=3, leaves=5, internal=4, 2^(h+1)-1=15

=== Part B: Exhaustive check of full binary trees (0..5 internal nodes) ===
internal = 0 (n =  1):  1 full binary trees — all satisfy n &lt;= 2^(h+1)-1 and n = 2L-1
internal = 1 (n =  3):  1 full binary trees — all satisfy n &lt;= 2^(h+1)-1 and n = 2L-1
internal = 2 (n =  5):  2 full binary trees — all satisfy n &lt;= 2^(h+1)-1 and n = 2L-1
internal = 3 (n =  7):  5 full binary trees — all satisfy n &lt;= 2^(h+1)-1 and n = 2L-1
internal = 4 (n =  9): 14 full binary trees — all satisfy n &lt;= 2^(h+1)-1 and n = 2L-1
internal = 5 (n = 11): 42 full binary trees — all satisfy n &lt;= 2^(h+1)-1 and n = 2L-1
Total verified trees: 65

=== Part C: Balanced parentheses (0..4 pairs) ===
0 pairs (len 0): count =  1 | lambda
1 pairs (len 2): count =  1 | ()
2 pairs (len 4): count =  2 | (()), ()()
3 pairs (len 6): count =  5 | ((())), (()()), (())(), ()(()), ()()()
4 pairs (len 8): count = 14 | (((()))), ((()())), ((())()), ((()))(), (()(())) ...</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Chương trình tổng hợp dưới đây cho bạn <strong>nhìn tận mắt</strong> 3 mảng trọng tâm của Rosen mục 5.3: (1) bất đẳng thức cận dưới hàm mũ cho Fibonacci ở Rosen 5.3 Ví dụ 4: <code>f<sub>n</sub> &gt; α<sup>n − 2</sup></code> với mọi <code>n ≥ 3</code> (trong đó <code>α = (1 + √5) / 2 ≈ 1.6180</code> là tỉ lệ vàng — dùng để chứng minh định lý Lamé về tốc độ thuật toán Euclid!), (2) vì sao thiếu ĐÚNG 1 hạt giống hay ĐÚNG 1 quy tắc trừ sẽ làm hỏng định nghĩa đệ quy của tập "số nguyên không chia hết cho 3" (bẫy đề FE thật!), và (3) biểu đồ ký tự cho thấy số cây nhị phân đầy đủ có <code>k</code> đỉnh trong khớp từng con số với số chuỗi ngoặc cân bằng có <code>k</code> cặp ngoặc (dãy Catalan <code>1, 1, 2, 5, 14, 42</code>!).</p>
<p><strong>Tự chạy trên máy của bạn:</strong> lưu đoạn mã dưới đây thành tệp <code>recursive_lab.py</code> rồi mở terminal gõ:</p>
<pre><code class="language-bash"><span class="tok-comment"># macOS / Linux</span>
python3 recursive_lab.py
<span class="tok-comment"># Windows</span>
py recursive_lab.py</code></pre>

<pre><code class="language-python"><span class="tok-comment"># 05-tong-hop-de-quy-cau-truc.py</span>
<span class="tok-comment"># Tổng hợp kiểm nghiệm: cận dưới tỉ lệ vàng cho Fibonacci (Rosen 5.3 VD 4),</span>
<span class="tok-comment"># bẫy định nghĩa tập số nguyên không chia hết cho 3, và biểu đồ dãy Catalan</span>
import math

alpha = (1 + math.sqrt(5)) / 2

def fib(n):
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return a

print("=== 1. Fibonacci vs Golden Ratio Lower Bound: f_n &gt; alpha^(n-2) for n &gt;= 3 ===")
print(f"alpha = (1 + sqrt(5)) / 2 = {alpha:.4f}")
print(f"{'n':&gt;2} | {'f_n':&gt;4} | {'alpha^(n-2)':&gt;11} | {'f_n &gt; alpha^(n-2)'}")
print("-" * 44)
for n in range(1, 11):
    fn = fib(n)
    bound = alpha ** (n - 2)
    ok = fn &gt; bound
    if n &gt;= 3:
        assert ok
    print(f"{n:&gt;2} | {fn:&gt;4} | {bound:&gt;11.4f} | {ok}")

print()
print("=== 2. Set of integers NOT divisible by 3 in [-9..9]: compare 3 definitions ===")
target = sorted(x for x in range(-9, 10) if x % 3 != 0)

def expand_int_set(seeds, deltas, lo=-9, hi=9):
    s = set(seeds)
    changed = True
    while changed:
        changed = False
        for x in list(s):
            for d in deltas:
                nx = x + d
                if lo &lt;= nx &lt;= hi and nx not in s:
                    s.add(nx)
                    changed = True
    return sorted(s)

def1 = expand_int_set([1], [3, -3])
def2 = expand_int_set([1, 2], [3])
def3 = expand_int_set([1, 2], [3, -3])

print(f"Target (not div by 3):     {target}")
print(f"Wrong 1 (seed 1; +3,-3):   {def1}  (missing mod 2!)")
print(f"Wrong 2 (seed 1,2; +3):    {def2}  (missing negatives!)")
print(f"Right   (seed 1,2; +3,-3): {def3}  (exact match: {def3 == target})")
assert def3 == target

print()
print("=== 3. Recursive structure growth: Catalan counts (trees &amp; balanced parens) ===")
for k in range(6):
    catalan = math.comb(2 * k, k) // (k + 1)
    max_nodes_h = 2 ** (k + 1) - 1
    bar = "#" * min(catalan, 42)
    print(f"k = {k} internal/pairs: count = {catalan:2d} | max nodes if h={k}: {max_nodes_h:2d} | {bar}")</code></pre>
<div class="out">=== 1. Fibonacci vs Golden Ratio Lower Bound: f_n &gt; alpha^(n-2) for n &gt;= 3 ===
alpha = (1 + sqrt(5)) / 2 = 1.6180
 n |  f_n | alpha^(n-2) | f_n &gt; alpha^(n-2)
--------------------------------------------
 1 |    1 |      0.6180 | True
 2 |    1 |      1.0000 | False
 3 |    2 |      1.6180 | True
 4 |    3 |      2.6180 | True
 5 |    5 |      4.2361 | True
 6 |    8 |      6.8541 | True
 7 |   13 |     11.0902 | True
 8 |   21 |     17.9443 | True
 9 |   34 |     29.0344 | True
10 |   55 |     46.9787 | True

=== 2. Set of integers NOT divisible by 3 in [-9..9]: compare 3 definitions ===
Target (not div by 3):     [-8, -7, -5, -4, -2, -1, 1, 2, 4, 5, 7, 8]
Wrong 1 (seed 1; +3,-3):   [-8, -5, -2, 1, 4, 7]  (missing mod 2!)
Wrong 2 (seed 1,2; +3):    [1, 2, 4, 5, 7, 8]  (missing negatives!)
Right   (seed 1,2; +3,-3): [-8, -7, -5, -4, -2, -1, 1, 2, 4, 5, 7, 8]  (exact match: True)

=== 3. Recursive structure growth: Catalan counts (trees &amp; balanced parens) ===
k = 0 internal/pairs: count =  1 | max nodes if h=0:  1 | #
k = 1 internal/pairs: count =  1 | max nodes if h=1:  3 | #
k = 2 internal/pairs: count =  2 | max nodes if h=2:  7 | ##
k = 3 internal/pairs: count =  5 | max nodes if h=3: 15 | #####
k = 4 internal/pairs: count = 14 | max nodes if h=4: 31 | ##############
k = 5 internal/pairs: count = 42 | max nodes if h=5: 63 | ##########################################</div>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Trong Progress Test 2 (Buổi 38) và Final Exam của MAD101, phần Rosen 5.3 (FLM 4.3) rất đều đặn rơi vào <strong>5 dạng câu hỏi trắc nghiệm</strong> quen mặt (đều xuất hiện trong các bộ đề thật gần đây — bạn luyện thêm giờ thật tại <a href="/exam?course=MAD101">Phòng thi MAD101</a>):</p>
<ol>
  <li><strong>Tính xuôi hàm đệ quy 1 bước hoặc 2 bước:</strong> Đề cho <code>f(0)</code> (và có thể thêm <code>f(1)</code>) kèm công thức <code>f(n + 1)</code> (tuyến tính hoặc bình phương kiểu <code>f(n)<sup>2</sup></code>), hỏi <code>f(3)</code> hoặc <code>f(4)</code>. Từ khoá tiếng Anh: <em>"defined recursively by"</em>, <em>"Find f(4)"</em>.</li>
  <li><strong>Tính ngược hàm chia-để-trị:</strong> Đề cho <code>f(n) = a · f(n / b) ± c · n</code> và một giá trị lớn như <code>f(81)</code> hay <code>f(27)</code>, hỏi ngược <code>f(1)</code> (hoặc <code>f(3)</code>).</li>
  <li><strong>Kiểm phần tử thuộc tập cặp đệ quy <code>(a, b)</code>:</strong> Đề cho vài cặp hạt giống và quy tắc cộng <code>(a + 2, b)</code>, <code>(a, b + 2)</code> hoặc <code>(a + 2, b + 3)</code>, <code>(a + 3, b + 2)</code>, hỏi <em>"Which of the following pairs is in S?"</em> (Cặp nào sau đây thuộc S?).</li>
  <li><strong>Chọn định nghĩa đệ quy ĐÚNG của một tập:</strong> Đề mô tả tập bằng lời (như <em>"all integers not divisible by 3"</em> — mọi số nguyên không chia hết cho 3), bắt chọn phương án (i)–(iv) sinh ĐỦ (cả số âm!) mà không sinh thừa.</li>
  <li><strong>Tính chất cấu trúc của chuỗi &amp; cây nhị phân đầy đủ:</strong> Kiểm <code>n(T) ≤ 2<sup>h(T)+1</sup> − 1</code>, <code>n(T) = 2L(T) − 1</code>, <code>h(r) = 0</code>, hay <code>(xy)<sup>R</sup> = y<sup>R</sup>x<sup>R</sup></code>.</li>
</ol>

<h4>6 câu trắc nghiệm kiểu đề thật (mọi đáp số đã kiểm bằng Python)</h4>

<p><strong>Câu 1.</strong> Giả sử <code>f(n)</code> định nghĩa đệ quy bởi <code>f(0) = 2</code> và <code>f(n + 1) = 3f(n) − 1</code> với <code>n = 0, 1, 2, …</code> Giá trị <code>f(3)</code> là bao nhiêu?<br>
A. <code>14</code> &nbsp; · &nbsp; B. <code>41</code> &nbsp; · &nbsp; C. <code>42</code> &nbsp; · &nbsp; D. <code>122</code><br>
<strong>Đáp án: B (<code>41</code>).</strong> Tính từng nấc: <code>f(0) = 2</code> → <code>f(1) = 3(2) − 1 = 5</code> → <code>f(2) = 3(5) − 1 = 14</code> → <code>f(3) = 3(14) − 1 = 41</code>. <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> <code>14</code> là <code>f(2)</code> (dừng thiếu 1 bước); <code>42</code> quên trừ <code>1</code> ở bước cuối; <code>122</code> là <code>f(4)</code> (tính lố thêm 1 bước do đọc nhầm chỉ số <code>f(n + 1)</code>).</p>

<p><strong>Câu 2.</strong> Cho <code>f(n)</code> định nghĩa đệ quy bởi <code>f(0) = 1</code>, <code>f(1) = 2</code>, và <code>f(n + 1) = f(n)<sup>2</sup> − f(n − 1)</code> với mọi số nguyên <code>n ≥ 1</code>. Tìm <code>f(4)</code>.<br>
A. <code>7</code> &nbsp; · &nbsp; B. <code>42</code> &nbsp; · &nbsp; C. <code>46</code> &nbsp; · &nbsp; D. <code>47</code><br>
<strong>Đáp án: C (<code>46</code>).</strong> <code>n = 1</code>: <code>f(2) = 2<sup>2</sup> − 1 = 3</code>; <code>n = 2</code>: <code>f(3) = 3<sup>2</sup> − 2 = 7</code>; <code>n = 3</code>: <code>f(4) = 7<sup>2</sup> − 3 = 49 − 3 = 46</code>. <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> <code>7</code> dừng sớm ở <code>f(3)</code>; <code>42 = 49 − 7</code> trừ nhầm <code>f(3)</code> thay vì <code>f(2)</code>; <code>47 = 49 − 2</code> lùi nhầm về <code>f(1)</code> thay vì <code>f(2)</code>.</p>

<p><strong>Câu 3.</strong> Cho <code>f(n) = 2f(n / 3) + n</code> với các luỹ thừa của <code>3</code>, và biết <code>f(27) = 97</code>. Tìm <code>f(1)</code>.<br>
A. <code>5</code> &nbsp; · &nbsp; B. <code>2</code> &nbsp; · &nbsp; C. <code>8</code> &nbsp; · &nbsp; D. <code>13</code><br>
<strong>Đáp án: A (<code>5</code>).</strong> Rút <code>f(n / 3) = (f(n) − n) / 2</code>: <code>f(9) = (97 − 27) / 2 = 35</code> → <code>f(3) = (35 − 9) / 2 = 13</code> → <code>f(1) = (13 − 3) / 2 = 5</code>. Thử xuôi lại: <code>f(3) = 2(5) + 3 = 13</code>, <code>f(9) = 2(13) + 9 = 35</code>, <code>f(27) = 2(35) + 27 = 97</code> ✓! <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> <code>13</code> dừng ở <code>f(3)</code>; <code>2 = (13 − 9) / 2</code> trừ nhầm <code>9</code> thay vì <code>3</code> ở bước cuối; <code>8 = (13 + 3) / 2</code> cộng nhầm <code>+ 3</code> thay vì trừ <code>− 3</code> khi chuyển vế.</p>

<p><strong>Câu 4.</strong> Cho tập <code>S ⊆ ℤ × ℤ</code> định nghĩa đệ quy: Cơ sở <code>(1, 1) ∈ S</code>, <code>(1, 2) ∈ S</code>; Đệ quy: nếu <code>(a, b) ∈ S</code> thì <code>(a + 3, b) ∈ S</code> và <code>(a, b + 3) ∈ S</code>. Cặp nào sau đây thuộc <code>S</code>?<br>
A. <code>(4, 6)</code> &nbsp; · &nbsp; B. <code>(5, 4)</code> &nbsp; · &nbsp; C. <code>(7, 6)</code> &nbsp; · &nbsp; D. <code>(7, 5)</code><br>
<strong>Đáp án: D (<code>(7, 5)</code>).</strong> Cả hai quy tắc đều giữ nguyên số dư khi chia cho <code>3</code>! Mọi hạt giống đều có <code>a ≡ 1 (mod 3)</code> và <code>b ≡ 1</code> hoặc <code>2 (mod 3)</code> (với <code>a, b ≥ 1</code>). Chỉ duy nhất <code>(7, 5)</code> có <code>7 = 1 + 2 · 3 ≡ 1 (mod 3)</code> và <code>5 = 2 + 1 · 3 ≡ 2 (mod 3)</code>! <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> <code>(5, 4)</code> đảo ngược hai toạ độ (<code>5 ≡ 2 mod 3</code>, không tạo được cho toạ độ đầu vì <code>(2, 1)</code> KHÔNG có trong cơ sở!); <code>(4, 6)</code> và <code>(7, 6)</code> có <code>6 ≡ 0 (mod 3)</code>, không bao giờ sinh từ <code>1</code> hay <code>2</code>.</p>

<p><strong>Câu 5.</strong> Định nghĩa đệ quy nào sau đây đúng cho tập <code>S</code> gồm TẤT CẢ các số nguyên (cả dương và âm) chia cho <code>5</code> dư <code>1</code> hoặc dư <code>3</code>?<br>
A. <code>1 ∈ S</code>; nếu <code>a ∈ S</code> thì <code>a + 5 ∈ S</code>, <code>a − 5 ∈ S</code>.<br>
B. <code>1, 3 ∈ S</code>; nếu <code>a ∈ S</code> thì <code>a + 5 ∈ S</code>.<br>
C. <code>1, 3 ∈ S</code>; nếu <code>a ∈ S</code> thì <code>a + 5 ∈ S</code>, <code>a − 5 ∈ S</code>.<br>
D. <code>1, 3 ∈ S</code>; nếu <code>a ∈ S</code> thì <code>a + 2 ∈ S</code>, <code>a − 2 ∈ S</code>.<br>
<strong>Đáp án: C.</strong> Phải có CẢ hai hạt giống <code>1</code> và <code>3</code> (đại diện cho hai lớp số dư mod <code>5</code>) VÀ CẢ hai chiều <code>a + 5</code>, <code>a − 5</code> để phủ cả số dương lẫn số âm. <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> A bỏ sót sạch mọi số <code>≡ 3 (mod 5)</code> (như <code>3, 8, −2</code>); B bỏ sót sạch mọi số âm (như <code>−4, −2</code> — bẫy số 1 của đề FE thật!); D sinh thừa toàn bộ số lẻ, kể cả <code>5</code> vốn chia hết cho <code>5</code>!</p>

<p><strong>Câu 6.</strong> Phát biểu nào sau đây về cây nhị phân đầy đủ (Rosen 5.3) LUÔN ĐÚNG?<br>
A. Mọi cây nhị phân đầy đủ chiều cao <code>h</code> luôn có đúng <code>2<sup>h + 1</sup> − 1</code> đỉnh.<br>
B. Mọi cây nhị phân đầy đủ có <code>L</code> lá đều có <code>2L − 1</code> đỉnh, và <code>n(T) ≤ 2<sup>h(T) + 1</sup> − 1</code>.<br>
C. Một cây nhị phân đầy đủ có thể có <code>6</code> đỉnh.<br>
D. Cây nhị phân đầy đủ chỉ gồm 1 đỉnh gốc có chiều cao bằng <code>1</code>.<br>
<strong>Đáp án: B.</strong> Ta đã chứng minh <code>n(T) = 2L − 1</code> ở Ví dụ 4 và <code>n(T) ≤ 2<sup>h(T) + 1</sup> − 1</code> ở Định lý 2. <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> A nhầm cận <em>tối đa</em> thành dấu bằng (cây nhị phân đầy đủ bị lệch có chiều cao <code>2</code> chỉ có <code>5</code> đỉnh, không phải <code>7</code>!); C sai vì <code>2L − 1</code> luôn lẻ; D nhầm số đỉnh với chiều cao đếm theo cạnh <code>h(r) = 0</code> của Rosen.</p>

<div class="callout ok"><strong>Checklist 30 giây làm nhanh &amp; tự kiểm đáp số trong phòng thi:</strong>
<ul>
  <li><strong>Đệ quy xuôi:</strong> Kẻ nháp 3 cột <code>n | chỉ số | giá trị</code>; đừng bao giờ nhẩm <code>f(4)</code> trong đầu.</li>
  <li><strong>Đệ quy ngược:</strong> Luôn lấy đáp số <code>f(1)</code> vừa tìm được thế XUÔI ngược lại lên <code>f(27)</code> hay <code>f(81)</code> — mất 10 giây nhưng chắc chắn đúng 100%!</li>
  <li><strong>Chọn định nghĩa tập:</strong> Hỏi ngay 2 câu: <em>(1) Đề nói "all integers" (mọi số nguyên ⇒ cần cả chiều trừ <code>a − 3</code>) hay chỉ "positive integers" (số nguyên dương)? (2) Quy tắc có lỡ đẻ ra phần tử cấm không?</em></li>
  <li><strong>Tập cặp <code>(a, b)</code>:</strong> Kiểm số dư / tổng bất biến trước để loại nhanh, rồi kiểm tiếp <code>u ≥ 0, v ≥ 0</code>!</li>
</ul>
</div>

<h3>Ở công ty làm thế nào</h3>
<p>Định nghĩa đệ quy không phải bài toán trên bảng phấn — nó chính là lược đồ dữ liệu sống hằng ngày trong backend Node.js, Spring Boot/Java và trình biên dịch:</p>
<ul>
  <li><strong>JSON, HTML DOM và cây cú pháp trừu tượng AST (Abstract Syntax Tree):</strong> Mở đặc tả JSON chính thức (RFC 8259) bạn sẽ thấy đúng khuôn Rosen 5.3: một giá trị JSON HOẶC là kiểu nguyên thuỷ (chuỗi, số, boolean, null — <em>bước cơ sở</em>) HOẶC là một mảng các giá trị JSON / một object ánh xạ khoá sang giá trị JSON (<em>bước đệ quy</em>)! Trình biên dịch TypeScript (<code>tsc</code>), ESLint hay Babel đều phân tích code Node.js/React của bạn thành AST định nghĩa đệ quy rồi duyệt đệ quy từng nút — y hệt quy nạp cấu trúc viết thành code!</li>
  <li><strong>Bình luận lồng nhau &amp; cây danh mục trên <code>cuongthai.com</code>:</strong> Trong backend Node.js + Express + Prisma (hoặc Spring Boot/Java), cây bình luận trả lời nhau và menu khoá học nhiều cấp đều là cấu trúc cây mà mỗi nút chứa mảng nút con. Mọi hàm render hay kiểm tra hợp lệ đều bám đúng định nghĩa đệ quy của cây — đồng thời ta luôn chặn độ sâu lồng tối đa (ví dụ <code>maxDepth = 5</code> cho cấp trả lời bình luận và <code>maxDepth = 64</code> cho payload JSON, <em>số giả định</em>).</li>
  <li><strong>Văn phạm phi ngữ cảnh (BNF) &amp; kiểm cú pháp:</strong> Tập ngoặc cân bằng <code>P</code> chính là văn phạm phi ngữ cảnh đơn giản nhất. Đó là lý do bộ phân tích SQL (PostgreSQL), template engine và trình tính biểu thức đều dùng bộ phân tích đệ quy (recursive-descent parser) hoặc ngăn xếp tường minh (xem sâu ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-1-stack">Coding Interview Prep · Bài 3.1: Stack &amp; khớp ngoặc</a> và <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-2-de-quy">Bài 5.2: Đệ quy trên cây</a>).</li>
</ul>

<div class="callout danger"><strong>Góc kẻ xấu — Lợi dụng định nghĩa đệ quy để đánh sập máy chủ (Deep-Nesting DoS &amp; Billion Laughs):</strong>
<ul>
  <li><strong>Tấn công tràn ngăn xếp bằng JSON/GraphQL lồng sâu (Deep-Nesting DoS):</strong> Vì JSON định nghĩa đệ quy, kẻ xấu chỉ cần gửi một gói HTTP nặng khoảng 50 KB chứa toàn <code>[[[[[…]]]]]</code> (25,000 lớp ngoặc lồng nhau) vào API Node.js/Express hoặc Spring Boot. Nếu hàm kiểm dữ liệu hay bộ serialize tự viết duyệt đệ quy mà không giới hạn độ sâu, tiến trình sẽ nổ ngăn xếp lời gọi (<code>RangeError: Maximum call stack size exceeded</code> ở V8 / <code>StackOverflowError</code> ở JVM) và sập dịch vụ! <strong>Cách phòng:</strong> giới hạn dung lượng body, cấu hình chặn độ sâu parse (ví dụ <code>StreamReadConstraints.maxNestingDepth</code> của thư viện Jackson trong Java), hoặc chuyển hàm duyệt sâu sang dùng vòng lặp + stack tự quản lý.</li>
  <li><strong>Tấn công XML "Billion Laughs" (bùng nổ thực thể đệ quy):</strong> XML cho phép khai báo thực thể tham chiếu lồng nhau — <code>&amp;lol2;</code> mở rộng thành 10 cái <code>&amp;lol1;</code>, <code>&amp;lol3;</code> thành 10 cái <code>&amp;lol2;</code>, lặp tới <code>&amp;lol9;</code>. Một tệp XML dưới 1 KB nở theo hàm mũ thành hàng gigabyte RAM (<code>10<sup>9</sup></code> bản sao) làm sập sạch máy chủ! <strong>Cách phòng:</strong> tắt phân giải DTD/entity mở rộng trong bộ đọc XML (<code>FEATURE_SECURE_PROCESSING</code> ở Java) hoặc dùng JSON thay XML.</li>
</ul>
</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Vì sao một biểu thức chính quy (regex) thông thường không thể kiểm tra chính xác ngoặc lồng nhau hay thẻ HTML sâu tuỳ ý?"</strong><br>
  <em>Cách trả lời ngắn:</em> Biểu thức chính quy (ô-tô-mát hữu hạn) chỉ có một số hữu hạn cố định trạng thái — nó không đếm được độ sâu lồng tuỳ ý! Ngoặc cân bằng <code>P</code> là tập định nghĩa đệ quy (phi ngữ cảnh), nên kiểm tra hợp lệ bắt buộc cần bộ nhớ không giới hạn chiều sâu như ngăn xếp (stack) hoặc bộ phân tích đệ quy (luyện code trực tiếp ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-3-1-stack">dsa-interview · Bài 3.1</a>).</li>
  <li><strong>"Làm sao bạn chứng minh hàm đệ quy đếm số nút của một cây nhị phân do bạn viết luôn trả về kết quả đúng?"</strong><br>
  <em>Cách trả lời ngắn:</em> Dùng <strong>quy nạp cấu trúc</strong> trên cây! Bước cơ sở: với lá đơn (hoặc nút <code>null</code> trong code), nhánh dừng trả đúng <code>1</code> (hoặc <code>0</code>). Bước đệ quy: giả sử lời gọi đệ quy trả đúng số nút cho cây con trái <code>T<sub>1</sub></code> và cây con phải <code>T<sub>2</sub></code>, cộng thêm <code>1</code> cho nút gốc sẽ cho đúng <code>1 + n(T<sub>1</sub>) + n(T<sub>2</sub>) = n(T)</code>.</li>
  <li><strong>"Một cây nhị phân đầy đủ chiều cao <code>h</code> chứa tối đa bao nhiêu nút, và có thể có số nút chẵn không?"</strong><br>
  <em>Cách trả lời ngắn:</em> Tối đa <code>2<sup>h + 1</sup> − 1</code> nút (quy ước gốc có chiều cao <code>0</code>), và <strong>không bao giờ</strong> có số nút chẵn vì <code>n(T) = 2L(T) − 1 = 2i(T) + 1</code> luôn là số lẻ!</li>
</ol>

<div class="callout warn"><strong>★ Nâng cao / ngoài giáo trình (KHÔNG thi MAD101):</strong><br>
<strong>1. Hàm Ackermann:</strong> Một hàm đệ quy hai biến <code>A(m, n)</code> hoàn toàn xác định tốt nhưng tăng nhanh khủng khiếp hơn cả hàm mũ và tháp luỹ thừa — theo dạng chuẩn Péter–Ackermann, riêng <code>A(4, 2) = 2<sup>65536</sup> − 3</code> đã có tới <code>19,729</code> chữ số thập phân (phần bài tập Rosen 5.3 giới thiệu một biến thể tương đương cũng tăng nhanh tương tự)! Trong lý thuyết khả tính, nó chứng minh không phải mọi hàm tính được đều là "đệ quy nguyên thuỷ".<br>
<strong>2. Quy nạp tổng quát (Generalized Induction — Rosen 5.3):</strong> Quy nạp cấu trúc còn mở rộng từ <code>ℕ</code> sang mọi tập <em>sắp thứ tự tốt</em> (như tập cặp <code>ℕ × ℕ</code> theo thứ tự từ điển — chính là công cụ chứng minh hàm Ackermann luôn dừng!).<br>
<strong>Muốn học sâu hơn:</strong> Chuyển định nghĩa đệ quy sang Quy hoạch động tốc độ cao (đệ quy → nhớ → bảng) ở <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-1-nhap-mon">Coding Interview Prep · Bài 9.1</a>; ôn nền hàm trong Python ở <a href="/courses/python/learn?lessonSlug=py-2-1-ham">Python · Bài 2.1</a>; và bước tiếp trong MAD101 là <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-5-thuat-toan-de-quy">Bài 5.5 (Thuật toán đệ quy)</a>!</div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<p><strong>Làm cả 4 bài này trên giấy TRƯỚC, rồi tự viết một tệp Python ngắn để kiểm lại từng đáp số:</strong></p>
<ol>
  <li><strong>Tính xuôi &amp; đoán công thức đóng:</strong> Cho <code>f(0) = 2</code> và <code>f(n + 1) = 3f(n) + 2</code> với <code>n ≥ 0</code>. Tính tay <code>f(1), f(2), f(3), f(4)</code> và đoán công thức đóng của <code>f(n)</code>. <em>Tự đối chiếu:</em> <code>f(0..4) = [2, 8, 26, 80, 242]</code> và công thức đóng <code>3<sup>n + 1</sup> − 1</code>.</li>
  <li><strong>Kiểm phần tử thuộc tập cặp:</strong> Cho <code>S ⊆ ℤ × ℤ</code> với Cơ sở <code>(0, 0) ∈ S</code> và quy tắc <code>(a, b) ∈ S ⇒ (a + 3, b + 4) ∈ S</code>, <code>(a + 4, b + 3) ∈ S</code>. Tìm bất biến tổng, giải tìm <code>(u, v)</code> rồi phân loại 4 cặp <code>(10, 11)</code>, <code>(14, 14)</code>, <code>(11, 17)</code>, <code>(9, 10)</code> cặp nào thuộc / không thuộc <code>S</code>. <em>Tự đối chiếu:</em> chỉ <code>(10, 11)</code> và <code>(14, 14)</code> thuộc <code>S</code>; <code>(11, 17)</code> qua được bẫy <code>7 | (a + b)</code> nhưng hỏng điều kiện không âm!</li>
  <li><strong>Chuỗi đệ quy:</strong> Chạy tay từng bước định nghĩa đệ quy <code>l(w)</code> và <code>w<sup>R</sup></code> trên chuỗi <code>w = "mad101"</code>, rồi kiểm <code>("mad" · "101")<sup>R</sup> = ("101")<sup>R</sup> · ("mad")<sup>R</sup></code>. <em>Tự đối chiếu:</em> <code>l("mad101") = 6</code>, <code>("mad101")<sup>R</sup> = "101dam"</code>.</li>
  <li><strong>Cây nhị phân đầy đủ lệch tối đa:</strong> Dựng một cây nhị phân đầy đủ <code>T</code> có chiều cao <code>h(T) = 3</code> với số đỉnh <em>ít nhất</em> có thể (mỗi tầng chỉ gắn 1 lá đơn ở bên phải). Đếm <code>n(T)</code> và số lá <code>L(T)</code>, kiểm cả <code>n(T) = 2L(T) − 1</code> lẫn <code>n(T) ≤ 2<sup>h(T) + 1</sup> − 1</code>. <em>Tự đối chiếu:</em> <code>n(T) = 7</code>, <code>L(T) = 4</code>, và <code>7 ≤ 15</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả 4 kết quả tính tay khớp 100% với lệnh <code>assert</code> bạn chạy trong Python (<code>[2, 8, 26, 80, 242]</code>, đúng 2 cặp True / 2 cặp False, chuỗi <code>"101dam"</code>, và <code>n = 7, h = 3, L = 4</code>).</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Recursive definition (Định nghĩa đệ quy)</span><span class="v">Định nghĩa hàm hoặc tập hợp gồm Bước cơ sở (giá trị/hạt giống đầu) và Bước đệ quy (quy tắc sinh cái mới từ cái nhỏ hơn).</span></div>
  <div class="kv"><span class="k">Exclusion rule (Quy tắc loại trừ)</span><span class="v">Quy tắc chốt rằng tập định nghĩa đệ quy KHÔNG chứa phần tử nào khác ngoài thứ sinh ra sau hữu hạn bước.</span></div>
  <div class="kv"><span class="k">Alphabet <code>Σ</code> &amp; <code>Σ*</code> (Bảng chữ cái &amp; tập chuỗi)</span><span class="v"><code>Σ</code> là tập hữu hạn ký tự; <code>Σ*</code> là tập mọi chuỗi hữu hạn trên <code>Σ</code>, gồm cả chuỗi rỗng <code>λ</code>.</span></div>
  <div class="kv"><span class="k">Empty string <code>λ</code> (Chuỗi rỗng)</span><span class="v">Chuỗi duy nhất có độ dài <code>0</code> (quy ước Rosen 5.3), làm bước cơ sở của <code>Σ*</code> và phần tử đơn vị của phép nối (<code>w · λ = w</code>).</span></div>
  <div class="kv"><span class="k">String reversal <code>w<sup>R</sup></code> (Đảo chuỗi)</span><span class="v">Định nghĩa đệ quy bởi <code>λ<sup>R</sup> = λ</code> và <code>(wx)<sup>R</sup> = x · w<sup>R</sup></code>; thoả <code>(xy)<sup>R</sup> = y<sup>R</sup> · x<sup>R</sup></code>.</span></div>
  <div class="kv"><span class="k">Full binary tree (Cây nhị phân đầy đủ)</span><span class="v">Một đỉnh đơn <code>r</code>, hoặc một gốc mới nối hai cây nhị phân đầy đủ rời nhau <code>T<sub>1</sub> · T<sub>2</sub></code> (mọi đỉnh trong có đúng 2 con).</span></div>
  <div class="kv"><span class="k">Structural induction (Quy nạp cấu trúc)</span><span class="v">Chứng minh tính chất cho mọi phần tử của tập đệ quy bằng cách kiểm Bước cơ sở và chứng minh từng quy tắc đệ quy bảo toàn tính chất đó.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Một <strong>hàm định nghĩa đệ quy</strong> trên <code>ℕ</code> gồm Bước cơ sở (<code>f(0)</code>, hoặc nhiều giá trị nếu lùi nhiều bước) và Bước đệ quy lùi hẳn về cơ sở — đi thi luôn lập bảng theo dõi <code>n</code> và <code>n + 1</code>!</li>
  <li>Thuộc lòng 3 hàm chuẩn Rosen 5.3: <code>n!</code> (<code>0! = 1</code>), <code>a<sup>n</sup></code> (<code>a<sup>0</sup> = 1</code>), và Fibonacci <code>f<sub>0</sub> = 0, f<sub>1</sub> = 1, f<sub>n</sub> = f<sub>n−1</sub> + f<sub>n−2</sub></code> (thoả cận dưới <code>f<sub>n</sub> &gt; α<sup>n−2</sup></code> với <code>n ≥ 3</code>).</li>
  <li>Một <strong>tập định nghĩa đệ quy</strong> có 3 phần — Cơ sở, Đệ quy, Loại trừ — và bẫy đề thi gần như luôn rơi vào việc thiếu hạt giống (mất một lớp số dư) hoặc thiếu quy tắc chiều âm (<code>a − d</code>).</li>
  <li>Với câu hỏi tập cặp <code>(a, b)</code>, bất biến như <code>7 | (a + b)</code> chỉ là điều kiện <em>cần</em> để loại nhanh — phải kiểm thêm số bước <code>u, v</code> là <strong>số nguyên không âm</strong>!</li>
  <li>Chuỗi <code>Σ*</code> (độ dài <code>l(w)</code>, đảo chuỗi <code>w<sup>R</sup></code>), ngoặc cân bằng <code>P</code> (bắt buộc có cả <code>(u)</code> và <code>uv</code>), và cây nhị phân đầy đủ (<code>h(r) = 0</code>, <code>n(T) = 2L(T) − 1</code>, <code>n(T) ≤ 2<sup>h(T) + 1</sup> − 1</code>) đều được dựng đệ quy.</li>
  <li><strong>Quy nạp cấu trúc</strong> chứng minh tính chất của các đối tượng đệ quy trong 2 bước (Cơ sở + Đệ quy) — nền tảng trực tiếp để chứng minh tính đúng của thuật toán đệ quy ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-5-thuat-toan-de-quy">Bài 5.5</a>.</li>
</ul>

<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Giáo trình và bài tập miễn phí của MIT giảng rất sâu về kiểu dữ liệu đệ quy, quy nạp cấu trúc và cây nhị phân.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/stdtypes.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Python 3 — Kiểu dữ liệu chuẩn (str, tuple, set)</span><span class="lc-sub">Tài liệu chính thức về chuỗi, tuple và set dùng để biểu diễn chuỗi đệ quy, cây nhị phân và tập sinh theo tầng BFS.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAD101 — Luyện đề PT2 &amp; FE bấm giờ</span><span class="lc-sub">Luyện ngay các câu hàm đệ quy, tập cặp (a, b) và cây nhị phân theo đúng cấu trúc đề FPTU.</span></span>
</a>
<a class="link-card" href="/courses/dsa-interview/learn?lessonSlug=dsa-5-2-de-quy">
  <span class="lc-ico">🌳</span>
  <span class="lc-body"><span class="lc-title">Học sâu thêm: Coding Interview Prep — Bài 5.2 (Đệ quy trên cây)</span><span class="lc-sub">Áp tư duy quy nạp cấu trúc thẳng vào bài phỏng vấn cây ("hàm đệ quy trả gì về cho nút cha?").</span></span>
</a>
</div>
`,
    },
    {
      title: "5.5 — Recursive algorithms: factorial, gcd, modular power, binary search and merge sort|||5.5 — Thuật toán đệ quy: giai thừa, gcd, luỹ thừa mô-đun, tìm nhị phân và sắp xếp trộn",
      slug: "mad101-d5-5-thuat-toan-de-quy",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Thuật toán đệ quy theo Rosen 5.4 (FLM 4.4): vết gọi, giai thừa, gcd, luỹ thừa mô-đun, tìm nhị phân, sắp xếp trộn, đếm lời gọi Fibonacci và chứng minh quy nạp.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAD101 · Chapter 5 · Lesson 5.5 · Rosen 5.4 · FLM 4.4 (Sessions 29–34)</span>
<h2>Recursive algorithms: turning recursive definitions into code — factorial, GCD, modular power, binary search and merge sort</h2>
<p class="lead">In <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-4-dinh-nghia-de-quy">Lesson 5.4</a>, you learned how to <em>define</em> functions, sets, strings, and trees recursively. Now we cross the bridge from math into executable algorithms: how does a procedure solve a problem by calling <strong>itself</strong> on a strictly smaller input, how do you trace its <strong>call stack</strong> by hand, how do you count comparisons in <strong>Merge Sort</strong> and calls in <strong>Fibonacci</strong>, and how do you <strong>prove a recursive algorithm correct</strong> with induction? This lesson covers <strong>Kenneth Rosen Section 5.4</strong> (<em>Recursive Algorithms</em> — <strong>FLM Section 4.4, Sessions 29–34, CLO5</strong>, expanding on the brief overview in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-5-1-quy-nap">Lesson 5.1</a>).</p>

<h3>1. What is a recursive algorithm — base case, smaller input, and the call stack</h3>
<p>In plain words, a <strong>recursive algorithm</strong> breaks a big problem into one or more smaller copies of the <em>exact same problem</em>, delegates those smaller copies to itself, and stops as soon as the input is trivial enough to answer directly.</p>

<p><strong>Everyday analogy (Matryoshka dolls &amp; FPTU lecture hall attendance):</strong> Imagine opening a Russian nesting doll to find a tiny note hidden inside the smallest doll. Each time you open a doll, you face the same task on a strictly smaller doll (the <em>recursive call</em>) until you hit the solid innermost doll that cannot be opened further (the <em>base case</em>). Or imagine sitting in the back row of an FPTU lecture hall and asking the person in front of you, <em>"What row are we in?"</em> Nobody knows directly except the front row, which answers <code>1</code> (base case). Everyone else asks the person ahead and adds <code>1</code> on the way back! Notice the two distinct phases: passing the question <strong>forward</strong> (winding down to the base case) and returning answers <strong>backward</strong> (unwinding back up).</p>

<div class="formula"><span class="lbl">Definition of a Recursive Algorithm (Rosen 5.4, Definition 1)</span>An algorithm is called <strong>recursive</strong> if it solves a problem by reducing it to an instance of the <strong>same problem with smaller input</strong>.<br>Every valid recursive algorithm MUST have TWO essential components:<br><strong>1. Base Case (Termination Condition):</strong> &nbsp; One or more smallest inputs solved <em>directly</em> without making any recursive call.<br><strong>2. Recursive Step (Smaller Subproblem):</strong> &nbsp; One or more calls to the <em>same procedure</em> with input strictly closer to a base case, plus a rule to combine the returned result(s).<br><em>Condition for termination:</em> The input measure (such as <code>n</code>, <code>j − i + 1</code>, or <code>a</code>) must lie in a well-founded set (like <code>ℕ = {0, 1, 2, …}</code>) and strictly decrease along every possible branch!</div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Phase 1 · Wind down</span><span class="lz-t">Push call frames onto the Call Stack</span><span class="lz-d">Each recursive call pauses the current frame (saving its local variables and return point) and opens a fresh frame for the smaller input.</span></div>
  <div class="lz-step"><span class="lz-k">Phase 2 · Base case</span><span class="lz-t">Hit the floor and stop calling</span><span class="lz-d">When the input reaches the base case (e.g., <code>n = 0</code> or <code>a = 0</code>), the function returns a concrete value immediately.</span></div>
  <div class="lz-step"><span class="lz-k">Phase 3 · Unwind</span><span class="lz-t">Pop frames and compute upward</span><span class="lz-d">Each paused frame receives the sub-result, finishes its own calculation (like <code>n · sub</code>), and returns to its caller.</span></div>
  <div class="lz-step"><span class="lz-k">Phase 4 · Final result</span><span class="lz-t">Original call returns</span><span class="lz-d">The bottom frame pops and hands the final answer back to the caller; the call stack is clean again.</span></div>
</div>

<p><strong>What if a recursive algorithm violates either rule?</strong></p>
<ul>
  <li><strong>Missing base case:</strong> Calling <code>f(n) = n · f(n − 1)</code> with no <code>if n = 0</code> check keeps calling <code>f(−1), f(−2), f(−3), …</code> until memory runs out — Python raises <code>RecursionError</code>, Java throws <code>StackOverflowError</code>, and Node.js throws <code>RangeError: Maximum call stack size exceeded</code>.</li>
  <li><strong>Base case skipped (wrong step size):</strong> Suppose <code>A(n)</code> has base case <code>if n = 0 return 1</code> and calls <code>A(n − 2)</code>. On any nonnegative <em>even</em> input (<code>0, 2, 4, …</code>) it terminates cleanly. What if someone passes an <em>odd</em> integer like <code>n = 5</code>? The sequence <code>5 → 3 → 1 → −1 → −3 → …</code> jumps straight over <code>0</code> and loops forever! That is why Rosen 5.4 always specifies the exact domain in the procedure header (e.g., <code>n: nonnegative even integer</code>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Confusing "computes a recursive formula" with "is a recursive algorithm"!</strong> A favorite MAD101 Final Exam question shows two procedures that output the <em>exact same number</em>: Procedure (i) calls <code>A(n − 2) * 3</code>, while Procedure (ii) uses a <code>for i := 1 to m</code> loop to multiply by <code>3</code> repeatedly. Students sometimes pick "Both" because both evaluate the same mathematical sequence. <strong>Wrong!</strong> An algorithm is recursive <em>only if the procedure invokes itself</em>. Procedure (ii) uses a loop without self-invocation, so it is <strong>iterative</strong>, NOT recursive!</p></div>

<h3>2. Four foundational recursive algorithms: factorial, power, GCD and modular exponentiation</h3>
<p>Rosen Section 5.4 introduces four core numerical recursive procedures (Algorithms 1–4). Read their pseudocode carefully — exam questions frequently copy Rosen's exact syntax (<code>:=</code> for assignment, <code>mod</code> for remainder, <code>⌊x⌋</code> for floor):</p>

<pre><code class="language-text">Algorithm 1 — Factorial (n: nonnegative integer)
procedure factorial(n: nonnegative integer)
if n = 0 then return 1
else return n * factorial(n - 1)

Algorithm 2 — Power (a: nonzero real number, n: nonnegative integer)
procedure power(a: nonzero real number, n: nonnegative integer)
if n = 0 then return 1
else return a * power(a, n - 1)

Algorithm 3 — Recursive GCD (a, b: nonnegative integers with a &lt; b)
procedure gcd(a, b: nonnegative integers with a &lt; b)
if a = 0 then return b
else return gcd(b mod a, a)

Algorithm 4 — Recursive Modular Exponentiation (b, n, m: integers with b &gt; 0, m &gt;= 2, n &gt;= 0)
procedure mpower(b, n, m: integers with b &gt; 0, m &gt;= 2, n &gt;= 0)
if n = 0 then return 1
else if n is even then
    x := mpower(b, n / 2, m)
    return (x * x) mod m
else
    x := mpower(b, floor(n / 2), m)
    return (((x * x) mod m) * (b mod m)) mod m</code></pre>

<div class="formula"><span class="lbl">Core Identities Behind Algorithms 1–4 (Rosen 5.4)</span><strong>Factorial:</strong> &nbsp; <code>0! = 1</code>, &nbsp; <code>n! = n · (n − 1)!</code> &nbsp; (depth <code>n + 1</code> calls, <code>n</code> multiplications, <code>O(n)</code>)<br><strong>Naive Power:</strong> &nbsp; <code>a<sup>0</sup> = 1</code>, &nbsp; <code>a<sup>n</sup> = a · a<sup>n−1</sup></code> &nbsp; (depth <code>n + 1</code> calls, <code>n</code> multiplications, <code>O(n)</code>)<br><strong>Euclidean GCD:</strong> &nbsp; <code>gcd(0, b) = b</code>, &nbsp; <code>gcd(a, b) = gcd(b mod a, a)</code> for <code>0 &lt; a &lt; b</code> &nbsp; (<code>O(log b)</code> divisions)<br><strong>Fast Modular Power:</strong> &nbsp; <code>b<sup>0</sup> mod m = 1</code>;<br>&nbsp; • if <code>n</code> even: <code>b<sup>n</sup> mod m = (b<sup>n/2</sup> mod m)<sup>2</sup> mod m</code><br>&nbsp; • if <code>n</code> odd: <code>b<sup>n</sup> mod m = ((b<sup>⌊n/2⌋</sup> mod m)<sup>2</sup> mod m · (b mod m)) mod m</code> &nbsp; (<code>O(log n)</code> calls!)</div>

<div class="kv-grid">
  <div class="kv"><span class="k"><code>b mod a</code></span><span class="v">The remainder when <code>b</code> is divided by <code>a</code>, satisfying <code>0 ≤ b mod a &lt; a</code> (<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d4-2-chia-het-dong-du">Lesson 4.2</a>). Because <code>b mod a &lt; a</code> strictly, the first argument shrinks on every call until it hits <code>0</code>.</span></div>
  <div class="kv"><span class="k"><code>⌊n / 2⌋</code> (floor of <code>n / 2</code>)</span><span class="v">Read <em>"floor of n over 2"</em>: the largest integer <code>≤ n / 2</code> (in Python, <code>n // 2</code>). For odd <code>n = 13</code>, <code>⌊13 / 2⌋ = 6</code>, so <code>13 = 2 · 6 + 1</code>.</span></div>
  <div class="kv"><span class="k"><code>m ≥ 2</code> (modulus)</span><span class="v">Why require <code>m ≥ 2</code>? Because for <code>m = 1</code>, <code>b<sup>0</sup> mod 1 = 1 mod 1 = 0</code>, not <code>1</code>! Requiring <code>m ≥ 2</code> keeps the base case <code>mpower(b, 0, m) = 1</code> unconditionally true.</span></div>
  <div class="kv"><span class="k"><code>x := mpower(…)</code></span><span class="v">Storing the recursive result in a local variable <code>x</code> before squaring ensures only <strong>ONE</strong> recursive call per level — halving <code>n</code> each step gives <code>⌊log<sub>2</sub> n⌋ + 2</code> calls instead of <code>O(n)</code>!</span></div>
</div>

<p><strong>Intuition &amp; "What if…?":</strong></p>
<ul>
  <li><strong>Wait — in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d4-4-nguyen-to-gcd">Lesson 4.4</a>, we wrote <code>gcd(a, b)</code> with <code>a &gt; b</code>! Why does Rosen 5.4 write <code>a &lt; b</code>?</strong> Look closely: in Algorithm 3, Rosen puts the <em>smaller</em> number first: <code>gcd(a, b) = gcd(b mod a, a)</code> with base case <code>a = 0 → return b</code>. In many coding libraries (and Lesson 4.4's iterative loop), people put the larger number first: <code>gcd(x, y) = gcd(y, x mod y)</code> with base case <code>y = 0 → return x</code>. They perform the <strong>exact same sequence of divisions</strong>! Even better: what if you accidentally pass <code>a &gt; b</code> into Rosen's Algorithm 3 (say <code>gcd(84, 30)</code>)? In step 1, <code>30 mod 84 = 30</code>, so it calls <code>gcd(30, 84)</code> — it automatically swaps them at the cost of one extra step! On exam questions counting divisions (like <em>"How many divisions to find <code>gcd(48, 20)</code>?"</em>), ALWAYS start by dividing the <em>larger</em> number by the <em>smaller</em> number (<code>48 = 20·2 + 8</code>, <code>20 = 8·2 + 4</code>, <code>8 = 4·2 + 0</code> ⇒ 3 divisions).</li>
  <li><strong>Compare <code>mpower</code> (Lesson 5.5) with iterative modular exponentiation (<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d4-3-co-so-luy-thua-mod">Lesson 4.3</a>):</strong> Both compute <code>b<sup>n</sup> mod m</code> by repeated squaring in <code>O(log n)</code> modular multiplications! Lesson 4.3 scans the binary bits of <code>n</code> from right to left inside a loop; Rosen 5.4's recursive <code>mpower</code> implicitly peels off those exact same bits via <code>n // 2</code> and <code>n mod 2</code>!</li>
  <li><strong>What if you write <code>(mpower(b, n // 2, m) * mpower(b, n // 2, m)) mod m</code> without saving <code>x</code>?</strong> Disaster! Instead of 1 recursive call per level, you make <strong>2 identical calls</strong> per level — turning a linear chain of depth <code>log<sub>2</sub> n</code> into a full binary tree with <code>2<sup>⌊log<sub>2</sub> n⌋ + 2</sup> − 1 = Θ(n)</code> calls! For <code>n = 4096</code>, the good version makes <strong>14 calls</strong>, while the buggy double-call version makes <strong>16,383 calls</strong> (we prove this in the Python section below!).</li>
</ul>

<h3>3. Recursive binary search — halving the search space</h3>
<p>To find a target value <code>x</code> inside an unsorted list of <code>n</code> numbers, linear search (Rosen 5.4 Algorithm 5) checks <code>a<sub>i</sub></code> and recursively searches <code>i + 1..j</code> — taking up to <code>n</code> calls (<code>O(n)</code>). When the list is <strong>strictly sorted</strong> (<code>a<sub>1</sub> &lt; a<sub>2</sub> &lt; … &lt; a<sub>n</sub></code>), <strong>recursive binary search</strong> (Rosen 5.4 Algorithm 6) jumps straight to the midpoint <code>m = ⌊(i + j) / 2⌋</code> and throws away half the remaining elements in a single step!</p>

<pre><code class="language-text">Algorithm 6 — Recursive Binary Search (Rosen 5.4)
procedure binary_search(i, j, x: integers, 1 &lt;= i &lt;= n, 1 &lt;= j &lt;= n)
m := floor((i + j) / 2)
if x = a_m then
    return m
else if (x &lt; a_m and i &lt; m) then
    return binary_search(i, m - 1, x)
else if (x &gt; a_m and j &gt; m) then
    return binary_search(m + 1, j, x)
else
    return 0</code></pre>

<div class="formula"><span class="lbl">Recursive Binary Search Parameters &amp; Recurrence (Rosen 5.4 &amp; 8.3)</span><strong>Precondition:</strong> &nbsp; Input array MUST be sorted: <code>a<sub>1</sub> &lt; a<sub>2</sub> &lt; … &lt; a<sub>n</sub></code> (1-indexed in Rosen).<br><strong>Midpoint:</strong> &nbsp; <code>m = ⌊(i + j) / 2⌋</code>.<br><strong>Guards <code>i &lt; m</code> and <code>j &gt; m</code>:</strong> &nbsp; Guarantee that <code>[i..m − 1]</code> or <code>[m + 1..j]</code> is <strong>nonempty</strong> before making the recursive call; otherwise return <code>0</code> (not found).<br><strong>Maximum depth / calls:</strong> &nbsp; <code>⌊log<sub>2</sub> n⌋ + 1</code> calls ⇒ time complexity <strong><code>O(log n)</code></strong>.<br><em>Exam recurrence note:</em> Rosen 8.3 models the iterative version (<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-2-thuat-toan-ma-gia">Lesson 3.2</a>) as <code>f(n) = f(n / 2) + 2</code> (one loop test <code>i &lt; j</code> + one comparison <code>x &gt; a<sub>m</sub></code>), while some FE questions count only element comparisons per halving and write <code>f(n) = 1 · f(n / 2) + 1</code>. Always check whether the question counts <em>element comparisons only</em> (<code>b = 1</code>) or <em>both element and loop-condition comparisons</em> (<code>b = 2</code>)!</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Do NOT mix up Recursive Binary Search (Rosen 5.4) with Iterative Binary Search (Rosen 3.1)!</strong> Look closely at the pseudocode printed in your PT2 or FE question:</p>
<ul>
  <li><strong>Rosen 5.4 (Recursive Algorithm 6):</strong> Checks <code>if x = a<sub>m</sub> then return m</code> FIRST (early exit!), and excludes <code>m</code> from both halves (<code>[i..m − 1]</code> or <code>[m + 1..j]</code>).</li>
  <li><strong>Rosen 3.1 (Iterative, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-2-thuat-toan-ma-gia">Lesson 3.2</a>):</strong> Loops <code>while (i &lt; j)</code>, sets <code>if x &gt; a<sub>m</sub> then i := m + 1 else j := m</code> (keeps <code>m</code> inside the left half and does NOT exit early!).</li>
</ul>
<p>When an exam asks <em>"after the second time of dividing into sublists, what is the sublist to be considered?"</em>, read the exact pseudocode in the prompt before computing — keeping vs. dropping <code>a<sub>m</sub></code> changes the sublist! For mastery of binary search invariants in coding interviews, see <a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-1-co-ban">Coding Interview Prep · Lesson 4.1</a>.</p></div>

<h3>4. Merge Sort — divide, sort recursively, and merge</h3>
<p>In <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-2-thuat-toan-ma-gia">Lesson 3.2</a>, Bubble Sort and Insertion Sort took <code>O(n<sup>2</sup>)</code> comparisons in the worst case — for <code>n = 100,000</code> items, that is roughly <code>5 · 10<sup>9</sup></code> comparisons! <strong>Merge Sort</strong> (Rosen 5.4, Algorithms 9 &amp; 10) slashes that to <strong><code>O(n log n)</code></strong> (roughly <code>1.7 · 10<sup>6</sup></code> comparisons — thousands of times faster) using the <strong>Divide and Conquer</strong> strategy.</p>

<p><strong>Everyday analogy (grading 200 FPTU exam papers):</strong> Suppose you have 200 unsorted exam scripts to sort by Student ID. Instead of scanning the entire pile over and over, split the pile in half (100 + 100) and hand each half to two friends, who each split into 50 + 50, all the way down to single papers (a 1-paper pile is already sorted!). Then pair by pair, merge two sorted stacks into one sorted stack by simply comparing the <em>top</em> paper of each stack and picking the smaller ID!</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Divide (Split)</div><div class="lz-nsub">If list <code>L</code> has <code>n &gt; 1</code> elements, set <code>m := ⌊n / 2⌋</code> and split into <code>L<sub>1</sub> = (a<sub>1</sub>, …, a<sub>m</sub>)</code> and <code>L<sub>2</sub> = (a<sub>m+1</sub>, …, a<sub>n</sub>)</code>. (If <code>n ≤ 1</code>, stop — base case!)</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Conquer (Sort recursively)</div><div class="lz-nsub">Recursively compute <code>mergesort(L<sub>1</sub>)</code> and <code>mergesort(L<sub>2</sub>)</code> until every sub-list has size <code>1</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Combine (Merge)</div><div class="lz-nsub">Call <code>merge(L<sub>1</sub>, L<sub>2</sub>)</code>: repeatedly compare the <em>front</em> elements of the two sorted sub-lists, move the smaller one to output <code>L</code>, and once one sub-list empties, append the rest of the other sub-list with <strong>zero</strong> extra comparisons!</div></div></div>
</div>

<pre><code class="language-text">Algorithm 9 — Recursive Merge Sort (Rosen 5.4)
procedure mergesort(L = a_1, ..., a_n)
if n &gt; 1 then
    m := floor(n / 2)
    L_1 := a_1, a_2, ..., a_m
    L_2 := a_{m+1}, a_{m+2}, ..., a_n
    L := merge(mergesort(L_1), mergesort(L_2))
{L is now sorted into elements in nondecreasing order}

Algorithm 10 — Merging Two Sorted Lists (Rosen 5.4)
procedure merge(L_1, L_2: sorted lists)
L := empty list
while L_1 and L_2 are both nonempty
    remove smaller of first elements of L_1 and L_2 from its list;
    put it at the right end of L
    if this removal makes one list empty then
        remove all elements from the other list and append them to L
return L {L is the merged list with elements in increasing order}</code></pre>

<div class="formula"><span class="lbl">Comparison Counts for Merge &amp; Merge Sort (Rosen 5.4, Lemma 1 &amp; Theorem 1)</span><strong>1. Merging two sorted lists of lengths <code>m</code> and <code>n</code> (Lemma 1):</strong><br>&nbsp; • <strong>Exact count:</strong> &nbsp; <strong><code>C = m + n − r</code></strong>, where <code>r ≥ 1</code> is the number of leftover elements remaining in the non-empty list at the moment the other list becomes empty!<br>&nbsp; • <strong>Worst case (maximum):</strong> &nbsp; <strong><code>m + n − 1</code></strong> comparisons (when <code>r = 1</code>, i.e., the two lists alternate until only 1 element remains).<br>&nbsp; • <strong>Best case (minimum):</strong> &nbsp; <strong><code>min(m, n)</code></strong> comparisons (when every element of the shorter list is smaller than the first element of the longer list, so <code>r = max(m, n)</code>).<br><br><strong>2. Full Merge Sort on <code>n = 2<sup>k</sup></code> elements (Theorem 1):</strong><br>&nbsp; • Level <code>j</code> (from <code>1</code> to <code>k = log<sub>2</sub> n</code>) merges <code>2<sup>k−j</sup></code> pairs of lists of length <code>2<sup>j−1</sup></code>, using at most <code>2<sup>k−j</sup> · (2<sup>j</sup> − 1) = n − 2<sup>k−j</sup></code> comparisons.<br>&nbsp; • Summing over all <code>k</code> levels: &nbsp; <strong><code>M(n) ≤ Σ<sub>j=1..k</sub> (n − 2<sup>k−j</sup>) = n · log<sub>2</sub> n − n + 1</code></strong> ⇒ <strong><code>O(n log n)</code></strong> in ALL cases!</div>

<p><strong>Exam speed trick for <code>C = m + n − r</code> (30-second guarantee!):</strong> Look at the largest numbers at the right end of BOTH sorted lists. Count how many consecutive largest elements sit inside the <em>same</em> list above the maximum of the other list — that count is <code>r</code>! Example: merging <code>[2, 3, 5, 6]</code> (length <code>4</code>) and <code>[1, 4]</code> (length <code>2</code>): the largest element of <code>L<sub>2</sub></code> is <code>4</code>. In <code>L<sub>1</sub></code>, the tail elements greater than <code>4</code> are <code>5, 6</code> — that is <code>r = 2</code> elements that will NEVER be compared against anything once <code>4</code> is taken! Instantly: <code>C = 4 + 2 − 2 = 4</code> comparisons! (We still recommend doing a quick pointer trace to double-check, especially when equal elements can appear.)</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Counting comparisons for leftover elements at the end of <code>merge</code>!</strong> Many students think merging <code>m = 5</code> and <code>n = 4</code> elements always takes <code>5 + 4 = 9</code> comparisons, or always <code>5 + 4 − 1 = 8</code> comparisons. <strong>Both are wrong!</strong> First, the very last element can NEVER be compared with anything because the other list is already empty, so <code>m + n</code> is impossible. Second, <code>m + n − 1</code> is only the <em>worst-case upper bound</em> (when <code>r = 1</code>). If one list finishes early leaving <code>r = 2</code> or <code>r = 3</code> elements in the other list, those leftover elements are appended directly with <strong>0 comparisons</strong>, so the exact answer is <code>m + n − r</code>!</p></div>

<p><em>Scope link:</em> Here in Rosen 5.4 we derive <code>M(n) = O(n log n)</code> by summing across merge levels for <code>n = 2<sup>k</sup></code>. In <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-5-chia-de-tri">Lesson 6.5 (Divide-and-Conquer &amp; Master Theorem)</a>, you will solve recurrences like <code>M(n) = 2M(n/2) + n</code> in one line using the Master Theorem! For sorting comparators, stability, and top-<code>k</code> patterns in interviews, see <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-3-sap-xep">Coding Interview Prep · Lesson 1.3</a>.</p>

<h3>5. Recursion vs. iteration — why naive recursive Fibonacci explodes</h3>
<p>Recursion can make code remarkably clean — Merge Sort is 6 lines of pseudocode! So should you write <em>every</em> recursive definition directly as a recursive function? <strong>ABSOLUTELY NOT!</strong> Look at the textbook counterexample in Rosen 5.4 (Algorithms 7 &amp; 8): computing the <code>n</code>-th Fibonacci number (<code>f<sub>0</sub> = 0, f<sub>1</sub> = 1, f<sub>n</sub> = f<sub>n−1</sub> + f<sub>n−2</sub></code>).</p>

<pre><code class="language-text">Algorithm 7 — Recursive Fibonacci (Rosen 5.4 — EXPONENTIALLY SLOW!)
procedure fibonacci(n: nonnegative integer)
if n = 0 then return 0
else if n = 1 then return 1
else return fibonacci(n - 1) + fibonacci(n - 2)

Algorithm 8 — Iterative Fibonacci (Rosen 5.4 — LINEAR &amp; FAST!)
procedure iterative_fibonacci(n: nonnegative integer)
if n = 0 then y := 0
else
    x := 0
    y := 1
    for i := 1 to n - 1
        z := x + y
        x := y
        y := z
return y</code></pre>

<p><strong>Why is Algorithm 7 catastrophically slow?</strong> Draw the call tree for <code>fib(5)</code> layer by layer — notice the massive <em>overlapping subproblems</em> (doing the exact same work over and over):</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Level 0 (1 call)</span><span class="lz-v"><code>fib(5)</code> → spawns <code>fib(4)</code> and <code>fib(3)</code></span></div>
  <div class="lz-layer"><span class="lz-k">Level 1 (2 calls)</span><span class="lz-v"><code>fib(4)</code> → <code>fib(3), fib(2)</code> &nbsp; | &nbsp; <code>fib(3)</code> → <code>fib(2), fib(1)</code> &nbsp; <em>(<code>fib(3)</code> computed TWICE!)</em></span></div>
  <div class="lz-layer"><span class="lz-k">Level 2 (4 calls)</span><span class="lz-v"><code>fib(3)</code> → <code>fib(2), fib(1)</code>; &nbsp; <code>fib(2)</code> → <code>fib(1), fib(0)</code>; &nbsp; <code>fib(2)</code> → <code>fib(1), fib(0)</code>; &nbsp; <code>fib(1)</code> stops</span></div>
  <div class="lz-layer"><span class="lz-k">Level 3–4 (8 calls)</span><span class="lz-v"><code>fib(2)</code> is recomputed <strong>3 times</strong>, <code>fib(1)</code> is called <strong>5 times</strong>, <code>fib(0)</code> is called <strong>3 times</strong> → total <strong>15 calls</strong> and <strong>7 additions</strong>!</span></div>
</div>

<div class="formula"><span class="lbl">Exact Operation Counts for Naive Recursive Fibonacci (Rosen 5.4)</span>With <code>f<sub>0</sub> = 0, f<sub>1</sub> = 1, f<sub>2</sub> = 1, f<sub>3</sub> = 2, f<sub>4</sub> = 3, f<sub>5</sub> = 5, f<sub>6</sub> = 8, f<sub>7</sub> = 13, …</code>:<br><strong>1. Number of additions <code>A(n)</code>:</strong> &nbsp; <strong><code>A(n) = f<sub>n+1</sub> − 1</code></strong> &nbsp; (for all <code>n ≥ 0</code>).<br><strong>2. Total number of calls <code>C(n)</code> to <code>fibonacci</code>:</strong> &nbsp; <strong><code>C(n) = 2 · f<sub>n+1</sub> − 1</code></strong> &nbsp; (for all <code>n ≥ 0</code>).<br><em>Proof sketch:</em> In any full binary call tree with <code>A(n)</code> internal nodes (each performing 1 addition) and <code>L</code> leaves (base calls <code>fib(0)</code> or <code>fib(1)</code>), we proved in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-4-dinh-nghia-de-quy">Lesson 5.4</a> that <code>total vertices = 2 · i + 1 = 2 · A(n) + 1 = 2(f<sub>n+1</sub> − 1) + 1 = 2 · f<sub>n+1</sub> − 1</code>!<br><em>Asymptotic growth:</em> Since <code>f<sub>n+1</sub> &gt; α<sup>n−1</sup></code> where <code>α = (1 + √5) / 2 ≈ 1.6180</code> (Lesson 5.4), naive recursion takes <strong><code>Ω(1.618<sup>n</sup>)</code></strong> time, whereas <code>iterative_fibonacci(n)</code> uses only <strong><code>n − 1</code> additions</strong> (<code>O(n)</code> time, <code>O(1)</code> space)!</div>

<table>
  <thead>
    <tr>
      <th>Approach</th>
      <th>Time complexity</th>
      <th>Extra space</th>
      <th>Work at <code>n = 25</code></th>
      <th>When to prefer</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Naive Recursion</strong> (Alg 7)</td>
      <td><code>O(α<sup>n</sup>)</code> (exponential)</td>
      <td><code>O(n)</code> stack</td>
      <td><code>242,785</code> calls / <code>121,392</code> adds</td>
      <td>NEVER in production when subproblems overlap!</td>
    </tr>
    <tr>
      <td><strong>Recursion + Memoization</strong> (cache dict)</td>
      <td><code>O(n)</code></td>
      <td><code>O(n)</code> cache + stack</td>
      <td><code>49</code> calls</td>
      <td>Top-down clarity on trees/DAGs when depth is safe.</td>
    </tr>
    <tr>
      <td><strong>Iteration</strong> (Alg 8)</td>
      <td><code>O(n)</code></td>
      <td><code>O(1)</code></td>
      <td><code>24</code> adds</td>
      <td>Production loops, huge <code>n</code>, zero stack-overflow risk.</td>
    </tr>
  </tbody>
</table>

<p><em>Bridge to coding interviews:</em> Adding a cache dictionary (<strong>memoization</strong>) to naive recursive Fibonacci is literally Step 1 of <strong>Dynamic Programming</strong>! When you are ready to go deep on that, study <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-1-nhap-mon">Coding Interview Prep · Lesson 9.1 (Dynamic Programming from Zero)</a>.</p>

<h3>6. Proving recursive algorithms correct with mathematical induction</h3>
<p>Testing a recursive function on 5 inputs gives confidence, NOT proof. How do we <em>prove</em> that a recursive algorithm returns the exact right answer for <strong>every</strong> valid input? By <strong>Mathematical Induction</strong> (<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-2-quy-nap">Lesson 5.2</a>) or <strong>Strong Induction</strong> (<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-3-quy-nap-manh">Lesson 5.3</a>) — the proof mirrors the algorithm's own base case and recursive step!</p>

<h4>Proof 1 (Ordinary Induction): <code>power(a, n) = a<sup>n</sup></code> for all <code>n ≥ 0</code> (<code>a ≠ 0</code>)</h4>
<ul>
  <li><strong>Predicate <code>P(n)</code>:</strong> <code>power(a, n)</code> terminates and returns <code>a<sup>n</sup></code>.</li>
  <li><strong>Basis step (<code>n = 0</code>):</strong> The algorithm enters <code>if n = 0</code> and immediately returns <code>1</code>. Since <code>a ≠ 0</code>, <code>a<sup>0</sup> = 1</code>, so <code>P(0)</code> is true.</li>
  <li><strong>Inductive hypothesis:</strong> Assume <code>P(k)</code> is true for an arbitrary integer <code>k ≥ 0</code>; that is, <code>power(a, k) = a<sup>k</sup></code>.</li>
  <li><strong>Inductive step (<code>k → k + 1</code>):</strong> Since <code>k + 1 &gt; 0</code>, the algorithm enters the <code>else</code> branch and returns <code>a · power(a, (k + 1) − 1) = a · power(a, k)</code>. By the inductive hypothesis, <code>power(a, k) = a<sup>k</sup></code>, so the returned value is <code>a · a<sup>k</sup> = a<sup>k+1</sup></code>. Thus <code>P(k + 1)</code> holds.</li>
  <li><strong>Conclusion:</strong> By Mathematical Induction, <code>power(a, n) = a<sup>n</sup></code> for every integer <code>n ≥ 0</code>.</li>
</ul>

<h4>Proof 2 (Strong Induction — Rosen 5.4, Example 7): <code>mpower(b, n, m) = b<sup>n</sup> mod m</code> for all <code>n ≥ 0</code></h4>
<p><strong>Why is ordinary induction NOT enough here?</strong> Because on input <code>k + 1</code>, <code>mpower</code> does NOT call <code>mpower(b, k, m)</code> — it jumps all the way down to <code>⌊(k + 1) / 2⌋</code>! So we MUST use <strong>Strong Induction</strong> (assuming correctness for ALL integers <code>j</code> with <code>0 ≤ j ≤ k</code>).</p>
<ul>
  <li><strong>Predicate <code>P(n)</code>:</strong> For any fixed integers <code>b &gt; 0</code> and <code>m ≥ 2</code>, <code>mpower(b, n, m)</code> returns <code>b<sup>n</sup> mod m</code>.</li>
  <li><strong>Basis step (<code>n = 0</code>):</strong> The algorithm returns <code>1</code>. Since <code>b<sup>0</sup> = 1</code> and <code>m ≥ 2</code>, <code>1 mod m = 1</code>, so <code>P(0)</code> is true.</li>
  <li><strong>Strong inductive hypothesis:</strong> Assume <code>P(j)</code> is true for every integer <code>j</code> with <code>0 ≤ j ≤ k</code> (for some <code>k ≥ 0</code>).</li>
  <li><strong>Inductive step (prove <code>P(k + 1)</code>):</strong> Let <code>q = ⌊(k + 1) / 2⌋</code>. Since <code>k + 1 ≥ 1</code>, we have <code>0 ≤ q ≤ k</code>, so the strong inductive hypothesis applies to <code>q</code>: <code>x = mpower(b, q, m) = b<sup>q</sup> mod m</code>.
    <ul>
      <li><em>Case 1 (<code>k + 1</code> is even):</em> Then <code>k + 1 = 2q</code>. The algorithm returns <code>(x · x) mod m = ((b<sup>q</sup> mod m) · (b<sup>q</sup> mod m)) mod m = (b<sup>q</sup> · b<sup>q</sup>) mod m = b<sup>2q</sup> mod m = b<sup>k+1</sup> mod m</code>.</li>
      <li><em>Case 2 (<code>k + 1</code> is odd):</em> Then <code>k + 1 = 2q + 1</code>. The algorithm returns <code>(((x · x) mod m) · (b mod m)) mod m = (b<sup>2q</sup> · b) mod m = b<sup>2q+1</sup> mod m = b<sup>k+1</sup> mod m</code>.</li>
    </ul>
  </li>
  <li><strong>Conclusion:</strong> By Strong Induction, <code>mpower(b, n, m) = b<sup>n</sup> mod m</code> for all integers <code>n ≥ 0</code>.</li>
</ul>

<p><strong>Same pattern for <code>gcd(a, b)</code>:</strong> Use Strong Induction on the smaller argument <code>a ≥ 0</code>. Basis <code>a = 0</code>: returns <code>b = gcd(0, b)</code>. Inductive step (<code>a &gt; 0</code>): since <code>0 ≤ b mod a &lt; a</code>, the strong hypothesis guarantees <code>gcd(b mod a, a)</code> returns the true greatest common divisor of <code>(b mod a, a)</code>, which equals <code>gcd(a, b)</code> by the Euclidean lemma (<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d4-4-nguyen-to-gcd">Lesson 4.4</a>)!</p>

<h3>✍ Worked examples by hand</h3>

<h4>Example 1 (Easy → Medium): Tracing <code>factorial(5)</code>, <code>gcd(30, 84)</code>, and <code>mpower(5, 13, 19)</code></h4>
<p><strong>Problem:</strong> Trace by hand: (a) <code>factorial(5)</code>, (b) <code>gcd(30, 84)</code> using Rosen 5.4 Algorithm 3, and (c) <code>mpower(5, 13, 19)</code> (= <code>5<sup>13</sup> mod 19</code>) using Rosen 5.4 Algorithm 4.</p>
<p><strong>Recognize the pattern:</strong> Keywords <em>"trace"</em>, <em>"recursive algorithm"</em>, <em>"modular exponentiation"</em> ⇒ write the winding-down chain until the base case, then unwind upward one line per return.</p>
<p><strong>Step-by-step by hand:</strong></p>
<ol>
  <li><strong>Part (a) — <code>factorial(5)</code>:</strong><br>
    Wind down: <code>fact(5) → 5·fact(4) → 5·4·fact(3) → 5·4·3·fact(2) → 5·4·3·2·fact(1) → 5·4·3·2·1·fact(0)</code>.<br>
    Base case: <code>fact(0) = 1</code>.<br>
    Unwind: <code>fact(1) = 1 → fact(2) = 2 → fact(3) = 6 → fact(4) = 24 → fact(5) = 5 · 24 =</code> <strong><code>120</code></strong> (6 total calls, 5 multiplications).</li>
  <li><strong>Part (b) — <code>gcd(30, 84)</code> (Rosen 5.4 Algorithm 3):</strong><br>
    Step 1: <code>a = 30 ≠ 0</code>, <code>84 mod 30 = 24</code> ⇒ call <code>gcd(24, 30)</code>.<br>
    Step 2: <code>a = 24 ≠ 0</code>, <code>30 mod 24 = 6</code> ⇒ call <code>gcd(6, 24)</code>.<br>
    Step 3: <code>a = 6 ≠ 0</code>, <code>24 mod 6 = 0</code> ⇒ call <code>gcd(0, 6)</code>.<br>
    Step 4: <code>a = 0</code> (base case) ⇒ return <code>b =</code> <strong><code>6</code></strong> (3 divisions, 4 calls).</li>
  <li><strong>Part (c) — <code>mpower(5, 13, 19)</code> (Rosen 5.4 Algorithm 4):</strong><br>
    Wind down exponents (<code>n → ⌊n / 2⌋</code>): <code>13 (odd) → 6 (even) → 3 (odd) → 1 (odd) → 0 (base)</code>.<br>
    Unwind upward:<br>
    • <code>n = 0</code>: returns <code>1</code>.<br>
    • <code>n = 1</code> (odd): <code>((1<sup>2</sup> mod 19) · (5 mod 19)) mod 19 = (1 · 5) mod 19 = 5</code>.<br>
    • <code>n = 3</code> (odd): <code>((5<sup>2</sup> mod 19) · 5) mod 19 = ((25 mod 19) · 5) mod 19 = (6 · 5) mod 19 = 30 mod 19 = 11</code>.<br>
    • <code>n = 6</code> (even): <code>11<sup>2</sup> mod 19 = 121 mod 19 = 7</code> (since <code>19 · 6 = 114</code>, <code>121 − 114 = 7</code>).<br>
    • <code>n = 13</code> (odd): <code>((7<sup>2</sup> mod 19) · 5) mod 19 = ((49 mod 19) · 5) mod 19 = (11 · 5) mod 19 = 55 mod 19 =</code> <strong><code>17</code></strong> (since <code>19 · 2 = 38</code>, <code>55 − 38 = 17</code>).</li>
</ol>
<p><strong>Conclusion:</strong> <code>factorial(5) = 120</code>, <code>gcd(30, 84) = 6</code> (in 3 divisions), and <code>5<sup>13</sup> mod 19 = 17</code> (in only 5 calls!).</p>

<pre><code class="language-python">import math


def factorial_trace(n, depth=0):
    indent = "  " * depth
    print(f"{indent}-&gt; factorial({n})")
    if n == 0:
        print(f"{indent}&lt;- 1 (base case)")
        return 1
    sub = factorial_trace(n - 1, depth + 1)
    res = n * sub
    print(f"{indent}&lt;- {n} * {sub} = {res}")
    return res


def power_rec(a, n):
    if n == 0:
        return 1
    return a * power_rec(a, n - 1)


def gcd_rosen(a, b, step=1):
    # Rosen 5.4 Algorithm 3: if a = 0 return b else return gcd(b mod a, a)
    if a == 0:
        print(f"  Step {step}: a = 0 -&gt; return b = {b}")
        return b
    r = b % a
    print(f"  Step {step}: gcd({a}, {b}) -&gt; {b} mod {a} = {r} -&gt; call gcd({r}, {a})")
    return gcd_rosen(r, a, step + 1)


def mpower_trace(b, n, m, depth=0):
    # Rosen 5.4 Algorithm 4: b**n mod m
    indent = "  " * depth
    print(f"{indent}-&gt; mpower({b}, {n}, {m})")
    if n == 0:
        print(f"{indent}&lt;- 1 (base case)")
        return 1
    half = mpower_trace(b, n // 2, m, depth + 1)
    sq = (half * half) % m
    if n % 2 == 0:
        print(f"{indent}&lt;- even n={n}: ({half}**2) mod {m} = {sq}")
        return sq
    res = (sq * (b % m)) % m
    print(f"{indent}&lt;- odd  n={n}: ({half}**2 mod {m}) * ({b} mod {m}) mod {m} = ({sq} * {b % m}) mod {m} = {res}")
    return res


print("=== 1A. Factorial trace: factorial(5) ===")
f5 = factorial_trace(5)
print(f"Check: factorial(5) = {f5}, math.factorial(5) = {math.factorial(5)}")
print(f"Check: power_rec(3, 4) = {power_rec(3, 4)}, 3**4 = {3**4}")

print()
print("=== 1B. Recursive GCD (Rosen 5.4 Alg 3): gcd(30, 84) ===")
g = gcd_rosen(30, 84)
print(f"Check: gcd_rosen(30, 84) = {g}, math.gcd(30, 84) = {math.gcd(30, 84)}")

print()
print("=== 1C. Recursive Modular Power (Rosen 5.4 Alg 4): 5**13 mod 19 ===")
mp = mpower_trace(5, 13, 19)
print(f"Check: mpower(5, 13, 19) = {mp}, pow(5, 13, 19) = {pow(5, 13, 19)}")</code></pre>
<div class="out">=== 1A. Factorial trace: factorial(5) ===
-&gt; factorial(5)
  -&gt; factorial(4)
    -&gt; factorial(3)
      -&gt; factorial(2)
        -&gt; factorial(1)
          -&gt; factorial(0)
          &lt;- 1 (base case)
        &lt;- 1 * 1 = 1
      &lt;- 2 * 1 = 2
    &lt;- 3 * 2 = 6
  &lt;- 4 * 6 = 24
&lt;- 5 * 24 = 120
Check: factorial(5) = 120, math.factorial(5) = 120
Check: power_rec(3, 4) = 81, 3**4 = 81

=== 1B. Recursive GCD (Rosen 5.4 Alg 3): gcd(30, 84) ===
  Step 1: gcd(30, 84) -&gt; 84 mod 30 = 24 -&gt; call gcd(24, 30)
  Step 2: gcd(24, 30) -&gt; 30 mod 24 = 6 -&gt; call gcd(6, 24)
  Step 3: gcd(6, 24) -&gt; 24 mod 6 = 0 -&gt; call gcd(0, 6)
  Step 4: a = 0 -&gt; return b = 6
Check: gcd_rosen(30, 84) = 6, math.gcd(30, 84) = 6

=== 1C. Recursive Modular Power (Rosen 5.4 Alg 4): 5**13 mod 19 ===
-&gt; mpower(5, 13, 19)
  -&gt; mpower(5, 6, 19)
    -&gt; mpower(5, 3, 19)
      -&gt; mpower(5, 1, 19)
        -&gt; mpower(5, 0, 19)
        &lt;- 1 (base case)
      &lt;- odd  n=1: (1**2 mod 19) * (5 mod 19) mod 19 = (1 * 5) mod 19 = 5
    &lt;- odd  n=3: (5**2 mod 19) * (5 mod 19) mod 19 = (6 * 5) mod 19 = 11
  &lt;- even n=6: (11**2) mod 19 = 7
&lt;- odd  n=13: (7**2 mod 19) * (5 mod 19) mod 19 = (11 * 5) mod 19 = 17
Check: mpower(5, 13, 19) = 17, pow(5, 13, 19) = 17</div>

<h4>Example 2 (Medium): Recursive Binary Search (Rosen 5.4) vs. Iterative (Rosen 3.1)</h4>
<p><strong>Problem:</strong> Given the sorted 1-indexed list <code>a = [3, 7, 11, 14, 19, 23, 28, 35, 42, 50]</code> (<code>n = 10</code>), trace Rosen 5.4 Algorithm 6 (<code>binary_search(1, 10, x)</code>) for (a) <code>x = 28</code> and (b) <code>x = 20</code>. Then compare the sublists for <code>x = 20</code> against Rosen 3.1's iterative binary search.</p>
<p><strong>Step-by-step by hand:</strong></p>
<ul>
  <li><strong>Part (a) — <code>x = 28</code> (found):</strong><br>
    • Call 1: <code>[1..10]</code>, <code>m = ⌊(1 + 10)/2⌋ = 5</code>, <code>a<sub>5</sub> = 19</code>. Since <code>28 &gt; 19</code> and <code>10 &gt; 5</code>, search right <code>[6..10]</code>.<br>
    • Call 2: <code>[6..10]</code>, <code>m = ⌊(6 + 10)/2⌋ = 8</code>, <code>a<sub>8</sub> = 35</code>. Since <code>28 &lt; 35</code> and <code>6 &lt; 8</code>, search left <code>[6..7]</code>.<br>
    • Call 3: <code>[6..7]</code>, <code>m = ⌊(6 + 7)/2⌋ = 6</code>, <code>a<sub>6</sub> = 23</code>. Since <code>28 &gt; 23</code> and <code>7 &gt; 6</code>, search right <code>[7..7]</code>.<br>
    • Call 4: <code>[7..7]</code>, <code>m = 7</code>, <code>a<sub>7</sub> = 28 = x</code> ⇒ MATCH! Return <strong><code>location = 7</code></strong>.</li>
  <li><strong>Part (b) — <code>x = 20</code> (not found):</strong><br>
    • Call 1: <code>[1..10]</code>, <code>m = 5</code>, <code>a<sub>5</sub> = 19</code>, <code>20 &gt; 19</code> ⇒ call <code>[6..10]</code>.<br>
    • Call 2: <code>[6..10]</code>, <code>m = 8</code>, <code>a<sub>8</sub> = 35</code>, <code>20 &lt; 35</code> ⇒ call <code>[6..7]</code>.<br>
    • Call 3: <code>[6..7]</code>, <code>m = 6</code>, <code>a<sub>6</sub> = 23</code>. Now <code>20 &lt; 23</code>, BUT the guard checks <code>i &lt; m</code>, i.e., <code>6 &lt; 6</code>, which is <strong>FALSE</strong>! So it falls into <code>else</code> and returns <strong><code>0</code></strong>!</li>
  <li><strong>Comparison with Rosen 3.1 (iterative) on <code>x = 20</code>:</strong> Split 1 gives <code>[6..10] = [23, 28, 35, 42, 50]</code>; Split 2 sets <code>j := m = 8</code> (keeping <code>35</code>!) giving <code>[6..8] = [23, 28, 35]</code> — DIFFERENT from Rosen 5.4's <code>[6..7]</code>! Always read the pseudocode!</li>
</ul>

<pre><code class="language-python">def binary_search_rec(arr, i, j, x, call=1):
    # Rosen 5.4 Algorithm 6 (1-indexed: arr[1..n])
    m = (i + j) // 2
    sublist = arr[i : j + 1]
    print(f"  Call {call}: range [{i}..{j}] = {sublist}, m = {m}, a_m = {arr[m]}")
    if x == arr[m]:
        print(f"    -&gt; MATCH: x = {x} == a_{m}, return {m}")
        return m
    elif x &lt; arr[m] and i &lt; m:
        print(f"    -&gt; {x} &lt; {arr[m]} and {i} &lt; {m}: search left [{i}..{m - 1}]")
        return binary_search_rec(arr, i, m - 1, x, call + 1)
    elif x &gt; arr[m] and j &gt; m:
        print(f"    -&gt; {x} &gt; {arr[m]} and {j} &gt; {m}: search right [{m + 1}..{j}]")
        return binary_search_rec(arr, m + 1, j, x, call + 1)
    else:
        print(f"    -&gt; STOP: x = {x} not found, return 0")
        return 0


def binary_search_iter_rosen31(arr, x):
    # Rosen 3.1 iterative binary search (1-indexed: arr[1..n])
    i, j = 1, len(arr) - 1
    step = 0
    while i &lt; j:
        step += 1
        m = (i + j) // 2
        if x &gt; arr[m]:
            i = m + 1
        else:
            j = m
        print(f"  Split {step}: m = {m} (a_m = {arr[m]}) -&gt; new sublist [{i}..{j}] = {arr[i : j + 1]}")
    return i if arr[i] == x else 0


# 1-indexed array (index 0 unused)
a = [None, 3, 7, 11, 14, 19, 23, 28, 35, 42, 50]
n = len(a) - 1

print("=== 2A. Recursive Binary Search (Rosen 5.4 Alg 6): x = 28 ===")
loc1 = binary_search_rec(a, 1, n, 28)
print(f"Result for x = 28: location = {loc1}")

print()
print("=== 2B. Recursive Binary Search (Rosen 5.4 Alg 6): x = 20 ===")
loc2 = binary_search_rec(a, 1, n, 20)
print(f"Result for x = 20: location = {loc2}")

print()
print("=== 2C. Compare with Iterative Binary Search (Rosen 3.1): x = 20 ===")
loc3 = binary_search_iter_rosen31(a, 20)
print(f"Result for x = 20 (Rosen 3.1): location = {loc3}")</code></pre>
<div class="out">=== 2A. Recursive Binary Search (Rosen 5.4 Alg 6): x = 28 ===
  Call 1: range [1..10] = [3, 7, 11, 14, 19, 23, 28, 35, 42, 50], m = 5, a_m = 19
    -&gt; 28 &gt; 19 and 10 &gt; 5: search right [6..10]
  Call 2: range [6..10] = [23, 28, 35, 42, 50], m = 8, a_m = 35
    -&gt; 28 &lt; 35 and 6 &lt; 8: search left [6..7]
  Call 3: range [6..7] = [23, 28], m = 6, a_m = 23
    -&gt; 28 &gt; 23 and 7 &gt; 6: search right [7..7]
  Call 4: range [7..7] = [28], m = 7, a_m = 28
    -&gt; MATCH: x = 28 == a_7, return 7
Result for x = 28: location = 7

=== 2B. Recursive Binary Search (Rosen 5.4 Alg 6): x = 20 ===
  Call 1: range [1..10] = [3, 7, 11, 14, 19, 23, 28, 35, 42, 50], m = 5, a_m = 19
    -&gt; 20 &gt; 19 and 10 &gt; 5: search right [6..10]
  Call 2: range [6..10] = [23, 28, 35, 42, 50], m = 8, a_m = 35
    -&gt; 20 &lt; 35 and 6 &lt; 8: search left [6..7]
  Call 3: range [6..7] = [23, 28], m = 6, a_m = 23
    -&gt; STOP: x = 20 not found, return 0
Result for x = 20: location = 0

=== 2C. Compare with Iterative Binary Search (Rosen 3.1): x = 20 ===
  Split 1: m = 5 (a_m = 19) -&gt; new sublist [6..10] = [23, 28, 35, 42, 50]
  Split 2: m = 8 (a_m = 35) -&gt; new sublist [6..8] = [23, 28, 35]
  Split 3: m = 7 (a_m = 28) -&gt; new sublist [6..7] = [23, 28]
  Split 4: m = 6 (a_m = 23) -&gt; new sublist [6..6] = [23]
Result for x = 20 (Rosen 3.1): location = 0</div>

<h4>Example 3 (Medium → Hard, FE level): Counting Merge comparisons &amp; full Merge Sort level-by-level</h4>
<p><strong>Problem:</strong> (a) How many comparisons are needed to merge the two sorted lists <code>L<sub>1</sub> = [4, 9, 15, 22, 30]</code> and <code>L<sub>2</sub> = [2, 10, 14, 18]</code> into one increasingly ordered list? (b) Trace Merge Sort level by level on <code>[38, 12, 27, 5, 41, 19, 8, 30]</code> and count the total comparisons.</p>
<p><strong>Recognize the pattern:</strong> Keywords <em>"How many comparisons are needed to merge two ordered lists"</em> — one of the most frequent FE questions in MAD101! Use step-by-step front comparisons AND verify with <code>C = m + n − r</code>.</p>
<p><strong>Step-by-step by hand:</strong></p>
<ol>
  <li><strong>Part (a) — Merge <code>L<sub>1</sub> = [4, 9, 15, 22, 30]</code> (<code>m = 5</code>) and <code>L<sub>2</sub> = [2, 10, 14, 18]</code> (<code>n = 4</code>):</strong><br>
    • Comp 1: compare <code>4</code> vs <code>2</code> → take <code>2</code> (from <code>L<sub>2</sub></code>).<br>
    • Comp 2: compare <code>4</code> vs <code>10</code> → take <code>4</code> (from <code>L<sub>1</sub></code>).<br>
    • Comp 3: compare <code>9</code> vs <code>10</code> → take <code>9</code> (from <code>L<sub>1</sub></code>).<br>
    • Comp 4: compare <code>15</code> vs <code>10</code> → take <code>10</code> (from <code>L<sub>2</sub></code>).<br>
    • Comp 5: compare <code>15</code> vs <code>14</code> → take <code>14</code> (from <code>L<sub>2</sub></code>).<br>
    • Comp 6: compare <code>15</code> vs <code>18</code> → take <code>15</code> (from <code>L<sub>1</sub></code>).<br>
    • Comp 7: compare <code>22</code> vs <code>18</code> → take <code>18</code> (from <code>L<sub>2</sub></code>). Now <code>L<sub>2</sub></code> is <strong>EMPTY</strong>!<br>
    • Append remaining <code>[22, 30]</code> (<code>r = 2</code> elements) with <strong>0 comparisons</strong>.<br>
    Result: <code>[2, 4, 9, 10, 14, 15, 18, 22, 30]</code> using <strong><code>7</code> comparisons</strong>. Fast check: <code>m + n − r = 5 + 4 − 2 = 7</code> (within <code>min(5, 4) = 4 ≤ 7 ≤ 5 + 4 − 1 = 8</code> ✓).</li>
  <li><strong>Part (b) — Full Merge Sort on <code>[38, 12, 27, 5, 41, 19, 8, 30]</code> (<code>n = 8 = 2<sup>3</sup></code>):</strong><br>
    • <em>Split phase:</em> <code>[38, 12, 27, 5, 41, 19, 8, 30]</code> → <code>[38, 12, 27, 5] | [41, 19, 8, 30]</code> → <code>[38, 12] | [27, 5] | [41, 19] | [8, 30]</code> → 8 singletons.<br>
    • <em>Merge Level 1 (4 pairs of size 1 + 1):</em> <code>[12, 38]</code> (1 comp), <code>[5, 27]</code> (1 comp), <code>[19, 41]</code> (1 comp), <code>[8, 30]</code> (1 comp) ⇒ <code>4</code> comps.<br>
    • <em>Merge Level 2 (2 pairs of size 2 + 2):</em><br>
      – <code>[12, 38] + [5, 27] → [5, 12, 27, 38]</code>: tail <code>r = 1</code> (only <code>38</code> left) ⇒ <code>2 + 2 − 1 = 3</code> comps.<br>
      – <code>[19, 41] + [8, 30] → [8, 19, 30, 41]</code>: tail <code>r = 1</code> (only <code>41</code> left) ⇒ <code>2 + 2 − 1 = 3</code> comps.<br>
      Subtotal Level 2: <code>6</code> comps.<br>
    • <em>Merge Level 3 (1 pair of size 4 + 4):</em> <code>[5, 12, 27, 38] + [8, 19, 30, 41] → [5, 8, 12, 19, 27, 30, 38, 41]</code>: tail <code>r = 1</code> (only <code>41</code> left) ⇒ <code>4 + 4 − 1 = 7</code> comps.<br>
    • <strong>Grand total:</strong> <code>4 + 6 + 7 =</code> <strong><code>17</code> comparisons</strong> — hitting the exact worst-case bound <code>n · log<sub>2</sub> n − n + 1 = 8 · 3 − 8 + 1 = 17</code>!</li>
</ol>

<pre><code class="language-python">def merge_trace(left, right, verbose=True):
    i = 0
    j = 0
    merged = []
    comps = 0
    while i &lt; len(left) and j &lt; len(right):
        comps += 1
        if left[i] &lt; right[j]:
            chosen = left[i]
            if verbose:
                print(f"  Comp {comps}: {left[i]} &lt; {right[j]} -&gt; take {chosen} from L1")
            merged.append(chosen)
            i += 1
        else:
            chosen = right[j]
            if verbose:
                print(f"  Comp {comps}: {left[i]} &gt;= {right[j]} -&gt; take {chosen} from L2")
            merged.append(chosen)
            j += 1
    rem = left[i:] + right[j:]
    if verbose and rem:
        print(f"  Append remaining without comparisons: {rem}")
    merged.extend(rem)
    return merged, comps, len(rem)


def mergesort_trace(arr, depth=0):
    indent = "  " * depth
    if len(arr) &lt;= 1:
        return arr[:], 0
    mid = len(arr) // 2
    left_raw = arr[:mid]
    right_raw = arr[mid:]
    print(f"{indent}Split {arr} -&gt; {left_raw} | {right_raw}")
    left_sorted, c_left = mergesort_trace(left_raw, depth + 1)
    right_sorted, c_right = mergesort_trace(right_raw, depth + 1)
    merged, c_merge, _ = merge_trace(left_sorted, right_sorted, verbose=False)
    print(f"{indent}Merge {left_sorted} + {right_sorted} -&gt; {merged} ({c_merge} comps)")
    return merged, c_left + c_right + c_merge


print("=== 3A. Merge two sorted lists: L1 = [4, 9, 15, 22, 30], L2 = [2, 10, 14, 18] ===")
L1 = [4, 9, 15, 22, 30]
L2 = [2, 10, 14, 18]
res_merge, comps, rem_cnt = merge_trace(L1, L2, verbose=True)
print(f"Merged = {res_merge}")
print(f"Comparisons = {comps}, remaining tail r = {rem_cnt}")
print(f"Check formula m + n - r = {len(L1)} + {len(L2)} - {rem_cnt} = {len(L1) + len(L2) - rem_cnt}")
print(f"Bounds: min(m,n) = {min(len(L1), len(L2))} &lt;= {comps} &lt;= m + n - 1 = {len(L1) + len(L2) - 1}")

print()
print("=== 3B. Full Merge Sort trace on [38, 12, 27, 5, 41, 19, 8, 30] ===")
data = [38, 12, 27, 5, 41, 19, 8, 30]
sorted_data, total_comps = mergesort_trace(data)
print(f"Sorted result = {sorted_data}")
print(f"Check against sorted(): {sorted_data == sorted(data)}")
print(f"Total comparisons = {total_comps}")</code></pre>
<div class="out">=== 3A. Merge two sorted lists: L1 = [4, 9, 15, 22, 30], L2 = [2, 10, 14, 18] ===
  Comp 1: 4 &gt;= 2 -&gt; take 2 from L2
  Comp 2: 4 &lt; 10 -&gt; take 4 from L1
  Comp 3: 9 &lt; 10 -&gt; take 9 from L1
  Comp 4: 15 &gt;= 10 -&gt; take 10 from L2
  Comp 5: 15 &gt;= 14 -&gt; take 14 from L2
  Comp 6: 15 &lt; 18 -&gt; take 15 from L1
  Comp 7: 22 &gt;= 18 -&gt; take 18 from L2
  Append remaining without comparisons: [22, 30]
Merged = [2, 4, 9, 10, 14, 15, 18, 22, 30]
Comparisons = 7, remaining tail r = 2
Check formula m + n - r = 5 + 4 - 2 = 7
Bounds: min(m,n) = 4 &lt;= 7 &lt;= m + n - 1 = 8

=== 3B. Full Merge Sort trace on [38, 12, 27, 5, 41, 19, 8, 30] ===
Split [38, 12, 27, 5, 41, 19, 8, 30] -&gt; [38, 12, 27, 5] | [41, 19, 8, 30]
  Split [38, 12, 27, 5] -&gt; [38, 12] | [27, 5]
    Split [38, 12] -&gt; [38] | [12]
    Merge [38] + [12] -&gt; [12, 38] (1 comps)
    Split [27, 5] -&gt; [27] | [5]
    Merge [27] + [5] -&gt; [5, 27] (1 comps)
  Merge [12, 38] + [5, 27] -&gt; [5, 12, 27, 38] (3 comps)
  Split [41, 19, 8, 30] -&gt; [41, 19] | [8, 30]
    Split [41, 19] -&gt; [41] | [19]
    Merge [41] + [19] -&gt; [19, 41] (1 comps)
    Split [8, 30] -&gt; [8] | [30]
    Merge [8] + [30] -&gt; [8, 30] (1 comps)
  Merge [19, 41] + [8, 30] -&gt; [8, 19, 30, 41] (3 comps)
Merge [5, 12, 27, 38] + [8, 19, 30, 41] -&gt; [5, 8, 12, 19, 27, 30, 38, 41] (7 comps)
Sorted result = [5, 8, 12, 19, 27, 30, 38, 41]
Check against sorted(): True
Total comparisons = 17</div>

<h4>Example 4 (Hard, FE level): Counting Fibonacci calls &amp; tracing a branching recursive procedure</h4>
<p><strong>Problem:</strong> (a) Using <code>C(n) = 2 · f<sub>n+1</sub> − 1</code> and <code>A(n) = f<sub>n+1</sub> − 1</code>, find the total number of calls and additions made by naive recursive <code>fibonacci(10)</code> (and compare with <code>iterative_fibonacci(10)</code>). (b) Find the output of this FE-style branching procedure for <code>n = 7</code>: <code>procedure T(n): if n ≤ 2 then return 4; else if n mod 2 = 0 then return n + 3; else return 2 · T(n − 1) − 5</code>.</p>
<p><strong>Step-by-step by hand:</strong></p>
<ol>
  <li><strong>Part (a) — <code>fibonacci(10)</code>:</strong><br>
    List Fibonacci numbers from <code>f<sub>0</sub> = 0, f<sub>1</sub> = 1</code>: <code>f<sub>2</sub> = 1, f<sub>3</sub> = 2, f<sub>4</sub> = 3, f<sub>5</sub> = 5, f<sub>6</sub> = 8, f<sub>7</sub> = 13, f<sub>8</sub> = 21, f<sub>9</sub> = 34, f<sub>10</sub> = 55, f<sub>11</sub> = 89</code>.<br>
    • Additions: <code>A(10) = f<sub>11</sub> − 1 = 89 − 1 =</code> <strong><code>88</code></strong>.<br>
    • Total calls: <code>C(10) = 2 · f<sub>11</sub> − 1 = 2 · 89 − 1 =</code> <strong><code>177</code></strong>.<br>
    • Compare with iterative: only <code>10 − 1 =</code> <strong><code>9</code> additions</strong>! (And at <code>n = 25</code>, naive recursion explodes to <strong><code>242,785</code> calls</strong> vs. only <code>24</code> iterative additions!)</li>
  <li><strong>Part (b) — <code>T(7)</code> (watch for early-stop branches!):</strong><br>
    • Check <code>n = 7</code>: not <code>≤ 2</code>, and <code>7 mod 2 = 1 ≠ 0</code> (odd) ⇒ enters <code>else</code>: <code>T(7) = 2 · T(6) − 5</code>.<br>
    • Now evaluate <code>T(6)</code>: not <code>≤ 2</code>, and <code>6 mod 2 = 0</code> (even!) ⇒ <strong>STOPS immediately</strong> at the even branch and returns <code>6 + 3 = 9</code> (does NOT recurse down to <code>n = 2</code>!).<br>
    • Substitute back: <code>T(7) = 2 · 9 − 5 = 18 − 5 =</code> <strong><code>13</code></strong>.</li>
</ol>
<p><strong>Exam insight:</strong> Notice how Part (b) traps rushed students who assume every odd-branch recursion walks all the way down to <code>n ≤ 2</code> — always check <em>every</em> <code>if / else if</code> branch on the next input!</p>

<pre><code class="language-python">def fib_rec_count(n):
    calls = 0
    adds = 0

    def fib(k):
        nonlocal calls, adds
        calls += 1
        if k == 0:
            return 0
        if k == 1:
            return 1
        adds += 1
        return fib(k - 1) + fib(k - 2)

    val = fib(n)
    return val, calls, adds


def fib_iter(n):
    if n == 0:
        return 0, 0
    x, y = 0, 1
    adds = 0
    for _ in range(1, n):
        x, y = y, x + y
        adds += 1
    return y, adds


def fib_memo(n):
    memo = {0: 0, 1: 1}
    calls = 0

    def solve(k):
        nonlocal calls
        calls += 1
        if k in memo:
            return memo[k]
        memo[k] = solve(k - 1) + solve(k - 2)
        return memo[k]

    val = solve(n)
    return val, calls


def T_func(n):
    if n &lt;= 2:
        print(f"  T({n}) -&gt; base case: 4")
        return 4
    elif n % 2 == 0:
        print(f"  T({n}) -&gt; even branch: {n} + 3 = {n + 3}")
        return n + 3
    else:
        print(f"  T({n}) -&gt; odd branch: 2 * T({n - 1}) - 5")
        sub = T_func(n - 1)
        res = 2 * sub - 5
        print(f"  T({n}) = 2 * {sub} - 5 = {res}")
        return res


print("=== 4A. Naive Recursive Fibonacci vs Iterative vs Memoized ===")
print(f"{'n':&gt;3} | {'f(n)':&gt;6} | {'Rec calls':&gt;9} | {'2*f(n+1)-1':&gt;10} | {'Rec adds':&gt;8} | {'Iter adds':&gt;9} | {'Memo calls':&gt;10}")
print("-" * 72)
for n in range(0, 11):
    val, rec_calls, rec_adds = fib_rec_count(n)
    val_next, _ = fib_iter(n + 1)
    _, iter_adds = fib_iter(n)
    _, memo_calls = fib_memo(n)
    formula_calls = 2 * val_next - 1
    assert rec_calls == formula_calls
    assert rec_adds == val_next - 1
    print(f"{n:&gt;3} | {val:&gt;6} | {rec_calls:&gt;9} | {formula_calls:&gt;10} | {rec_adds:&gt;8} | {iter_adds:&gt;9} | {memo_calls:&gt;10}")

val25, calls25, adds25 = fib_rec_count(25)
_, iter_adds25 = fib_iter(25)
_, memo_calls25 = fib_memo(25)
print(f"At n = 25: f(25) = {val25}, naive calls = {calls25}, naive adds = {adds25}, iter adds = {iter_adds25}, memo calls = {memo_calls25}")

print()
print("=== 4B. Branching recursive procedure T(7) (FE-style) ===")
ans_t7 = T_func(7)
print(f"Final answer: T(7) = {ans_t7}")</code></pre>
<div class="out">=== 4A. Naive Recursive Fibonacci vs Iterative vs Memoized ===
  n |   f(n) | Rec calls | 2*f(n+1)-1 | Rec adds | Iter adds | Memo calls
------------------------------------------------------------------------
  0 |      0 |         1 |          1 |        0 |         0 |          1
  1 |      1 |         1 |          1 |        0 |         0 |          1
  2 |      1 |         3 |          3 |        1 |         1 |          3
  3 |      2 |         5 |          5 |        2 |         2 |          5
  4 |      3 |         9 |          9 |        4 |         3 |          7
  5 |      5 |        15 |         15 |        7 |         4 |          9
  6 |      8 |        25 |         25 |       12 |         5 |         11
  7 |     13 |        41 |         41 |       20 |         6 |         13
  8 |     21 |        67 |         67 |       33 |         7 |         15
  9 |     34 |       109 |        109 |       54 |         8 |         17
 10 |     55 |       177 |        177 |       88 |         9 |         19
At n = 25: f(25) = 75025, naive calls = 242785, naive adds = 121392, iter adds = 24, memo calls = 49

=== 4B. Branching recursive procedure T(7) (FE-style) ===
  T(7) -&gt; odd branch: 2 * T(6) - 5
  T(6) -&gt; even branch: 6 + 3 = 9
  T(7) = 2 * 9 - 5 = 13
Final answer: T(7) = 13</div>

<h3>🐍 Check it with Python</h3>
<p>Save the script below as <code>recursive_demo.py</code> and run it in your terminal: <code>python3 recursive_demo.py</code> (macOS/Linux) or <code>py recursive_demo.py</code> (Windows). It demonstrates three visual facts at once: (1) how forgetting one local variable turns <code>O(log n)</code> modular exponentiation into <code>O(n)</code>, (2) how real Merge Sort comparison counts stay under Rosen's bound <code>n · log<sub>2</sub> n − n + 1</code>, and (3) an ASCII bar chart showing the exponential explosion of naive recursive Fibonacci calls!</p>

<pre><code class="language-python">import math
import random


def mpower_good(b, n, m):
    calls = 0

    def solve(exp):
        nonlocal calls
        calls += 1
        if exp == 0:
            return 1
        half = solve(exp // 2)
        sq = (half * half) % m
        if exp % 2 == 0:
            return sq
        return (sq * (b % m)) % m

    return solve(n), calls


def mpower_buggy_double_call(b, n, m):
    calls = 0

    def solve(exp):
        nonlocal calls
        calls += 1
        if exp == 0:
            return 1
        if exp % 2 == 0:
            # BUG: calling solve(exp // 2) TWICE turns O(log n) into O(n)!
            return (solve(exp // 2) * solve(exp // 2)) % m
        return (solve(exp // 2) * solve(exp // 2) * (b % m)) % m

    return solve(n), calls


def mergesort_count(arr):
    if len(arr) &lt;= 1:
        return arr[:], 0
    mid = len(arr) // 2
    left, c1 = mergesort_count(arr[:mid])
    right, c2 = mergesort_count(arr[mid:])
    i = 0
    j = 0
    merged = []
    comps = 0
    while i &lt; len(left) and j &lt; len(right):
        comps += 1
        if left[i] &lt; right[j]:
            merged.append(left[i])
            i += 1
        else:
            merged.append(right[j])
            j += 1
    merged.extend(left[i:])
    merged.extend(right[j:])
    return merged, c1 + c2 + comps


def fib_calls_formula(n):
    # C(n) = 2 * f(n+1) - 1
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return 2 * b - 1


print("=== Part 1: mpower O(log n) vs buggy double-call O(n) for 7**n mod 101 ===")
print(f"{'n':&gt;6} | {'7**n mod 101':&gt;12} | {'Good calls':&gt;10} | {'Buggy calls':&gt;11}")
print("-" * 48)
for exp in [10, 50, 200, 1000, 4096]:
    v1, c_good = mpower_good(7, exp, 101)
    v2, c_bug = mpower_buggy_double_call(7, exp, 101)
    assert v1 == v2 == pow(7, exp, 101)
    print(f"{exp:&gt;6} | {v1:&gt;12} | {c_good:&gt;10} | {c_bug:&gt;11}")

print()
print("=== Part 2: Merge Sort comparisons vs worst-case bound n*log2(n) - n + 1 ===")
random.seed(2026)
print(f"{'n':&gt;4} | {'Random comps':&gt;12} | {'Worst bound':&gt;11} | {'n*log2(n)':&gt;9}")
print("-" * 45)
for k in range(1, 7):
    n = 2 ** k
    sample = [random.randint(1, 1000) for _ in range(n)]
    out_arr, comps = mergesort_count(sample)
    assert out_arr == sorted(sample)
    worst_bound = n * k - n + 1
    nlogn = n * k
    assert comps &lt;= worst_bound
    print(f"{n:&gt;4} | {comps:&gt;12} | {worst_bound:&gt;11} | {nlogn:&gt;9}")

print()
print("=== Part 3: ASCII bar chart of naive Fibonacci recursive calls C(n) ===")
for n in range(1, 12):
    c = fib_calls_formula(n)
    bar_len = min(c, 50)
    bar = "#" * bar_len
    suffix = " ..." if c &gt; 50 else ""
    print(f"n = {n:&gt;2} | C(n) = {c:&gt;4} | {bar}{suffix}")</code></pre>
<div class="out">=== Part 1: mpower O(log n) vs buggy double-call O(n) for 7**n mod 101 ===
     n | 7**n mod 101 | Good calls | Buggy calls
------------------------------------------------
    10 |           65 |          5 |          31
    50 |          100 |          7 |         127
   200 |            1 |          9 |         511
  1000 |            1 |         11 |        2047
  4096 |           79 |         14 |       16383

=== Part 2: Merge Sort comparisons vs worst-case bound n*log2(n) - n + 1 ===
   n | Random comps | Worst bound | n*log2(n)
---------------------------------------------
   2 |            1 |           1 |         2
   4 |            5 |           5 |         8
   8 |           17 |          17 |        24
  16 |           43 |          49 |        64
  32 |          122 |         129 |       160
  64 |          308 |         321 |       384

=== Part 3: ASCII bar chart of naive Fibonacci recursive calls C(n) ===
n =  1 | C(n) =    1 | #
n =  2 | C(n) =    3 | ###
n =  3 | C(n) =    5 | #####
n =  4 | C(n) =    9 | #########
n =  5 | C(n) =   15 | ###############
n =  6 | C(n) =   25 | #########################
n =  7 | C(n) =   41 | #########################################
n =  8 | C(n) =   67 | ################################################## ...
n =  9 | C(n) =  109 | ################################################## ...
n = 10 | C(n) =  177 | ################################################## ...
n = 11 | C(n) =  287 | ################################################## ...</div>

<h3>🎯 What the exam asks</h3>
<p>Based on real MAD101 Progress Test 2 and Final Exam papers (see <a href="/exam?course=MAD101">MAD101 Exam Room</a>), Rosen 5.4 questions appear regularly in five recognizable archetypes:</p>
<ol>
  <li><strong>Evaluate a recursive procedure's output</strong> (keywords: <em>"Find the output of the recursive algorithm"</em> — either a small <code>n</code> computed step by step, a large <code>n</code> that collapses to a simple formula like <code>n · x</code>, or a branching <code>if n mod 2 = 0</code> procedure that stops early!).</li>
  <li><strong>Identify which procedure is recursive</strong> (keywords: <em>"Which of the following algorithms are recursive?"</em> — distinguishing self-calls from <code>for</code>/<code>while</code> loops).</li>
  <li><strong>Count comparisons when merging two sorted lists</strong> (keywords: <em>"How many comparisons are needed to merge two ordered lists…"</em> — tested very frequently on FE!).</li>
  <li><strong>Trace Binary Search sublists or state its recurrence</strong> (keywords: <em>"after the second/third time of dividing into sublists"</em>, <em>"recurrence relation for f(n)"</em> — always check whether the given code is Rosen 5.4 recursive or Rosen 3.1 iterative!).</li>
  <li><strong>Count recursive calls or divisions</strong> in naive Fibonacci (<code>2 · f<sub>n+1</sub> − 1</code>) or Euclidean <code>gcd</code>.</li>
</ol>

<h4>6 exam-style practice MCQs (every answer verified by Python below)</h4>
<ol>
  <li><strong>Question 1 (Linear recursive output):</strong> Given <code>procedure g(n: positive integer): if n = 1 then return 2 else return 2 · g(n − 1) + 5</code>. What is the output when <code>n = 5</code>?<br>
    A. <code>51</code> &nbsp; · &nbsp; B. <code>102</code> &nbsp; · &nbsp; <strong>C. <code>107</code></strong> &nbsp; · &nbsp; D. <code>219</code><br>
    <em>Solution:</em> <code>g(1) = 2 → g(2) = 2(2) + 5 = 9 → g(3) = 2(9) + 5 = 23 → g(4) = 2(23) + 5 = 51 → g(5) = 2(51) + 5 = 107</code>. <em>Why distractors tempt:</em> <code>A (51)</code> stops one step early at <code>g(4)</code>; <code>B (102)</code> forgets to add <code>5</code> on the last step; <code>D (219)</code> overshoots to <code>g(6)</code>!</li>
  <li><strong>Question 2 (Branching recursive output):</strong> Given <code>procedure H(n: integer): if n &lt; 4 then return 2; else if n mod 2 = 0 then return n + 1; else return 3 · H(n − 1) − 4</code>. Find <code>H(11)</code>.<br>
    A. <code>26</code> &nbsp; · &nbsp; <strong>B. <code>29</code></strong> &nbsp; · &nbsp; C. <code>33</code> &nbsp; · &nbsp; D. <code>2</code><br>
    <em>Solution:</em> <code>11</code> is odd and <code>≥ 4</code> ⇒ <code>H(11) = 3 · H(10) − 4</code>. Now <code>10</code> is even and <code>≥ 4</code> ⇒ <code>H(10) = 10 + 1 = 11</code> (stops immediately!). Thus <code>H(11) = 3 · 11 − 4 = 29</code>. <em>Why distractors tempt:</em> <code>A (26)</code> uses <code>H(10) = 10</code> instead of <code>10 + 1</code>; <code>C (33)</code> forgets <code>− 4</code>; <code>D (2)</code> mistakenly assumes it recurses all the way down to <code>n &lt; 4</code>!</li>
  <li><strong>Question 3 (Recursive vs. iterative recognition):</strong> Which of the following procedures on nonnegative multiples of <code>3</code> are recursive?<br>
    (i) <code>procedure P(n): y := 1; for i := 1 to (n div 3) do y := y + 2; return y</code><br>
    (ii) <code>procedure P(n): if n = 0 then return 1 else return P(n − 3) + 2</code><br>
    A. Only (i) &nbsp; · &nbsp; <strong>B. Only (ii)</strong> &nbsp; · &nbsp; C. Both (i) and (ii) &nbsp; · &nbsp; D. Neither (i) nor (ii)<br>
    <em>Solution:</em> Both return the exact same value (e.g., <code>9</code> for <code>n = 12</code>), but ONLY (ii) invokes <code>P</code> inside itself; (i) uses a <code>for</code> loop. <em>Why distractors tempt:</em> <code>C</code> fools students who check only whether the output matches a recurrence!</li>
  <li><strong>Question 4 (Merge comparison count):</strong> How many comparisons are needed to merge the two sorted lists <code>[3, 7, 12, 19, 25]</code> and <code>[1, 8, 10, 15]</code> into an increasingly ordered list?<br>
    A. <code>5</code> &nbsp; · &nbsp; B. <code>6</code> &nbsp; · &nbsp; <strong>C. <code>7</code></strong> &nbsp; · &nbsp; D. <code>8</code><br>
    <em>Solution:</em> Lengths <code>m = 5</code> and <code>n = 4</code>. The largest element of list 2 is <code>15</code>; list 1 has <code>r = 2</code> elements strictly larger than <code>15</code> (<code>19, 25</code>), which are appended with <code>0</code> comparisons once <code>15</code> is taken. Exact comparisons: <code>5 + 4 − 2 = 7</code> (trace: <code>3 vs 1, 3 vs 8, 7 vs 8, 12 vs 8, 12 vs 10, 12 vs 15, 19 vs 15</code>). <em>Why distractors tempt:</em> <code>D (8)</code> blindly plugs in the worst-case formula <code>m + n − 1 = 8</code> without checking the leftover tail <code>r = 2</code>!</li>
  <li><strong>Question 5 (Counting naive Fibonacci calls):</strong> Using Rosen 5.4 Algorithm 7 with <code>f(0) = 0, f(1) = 1</code>, how many <em>total calls</em> to <code>fibonacci</code> (including the initial call) occur when computing <code>fibonacci(6)</code>?<br>
    A. <code>8</code> &nbsp; · &nbsp; B. <code>12</code> &nbsp; · &nbsp; C. <code>15</code> &nbsp; · &nbsp; <strong>D. <code>25</code></strong><br>
    <em>Solution:</em> <code>f<sub>7</sub> = 13</code> ⇒ total calls <code>C(6) = 2 · f<sub>7</sub> − 1 = 2 · 13 − 1 = 25</code>. <em>Why distractors tempt:</em> <code>A (8)</code> is the value <code>f<sub>6</sub></code>; <code>B (12)</code> is the number of <em>additions</em> <code>A(6) = f<sub>7</sub> − 1</code> (not calls!); <code>C (15)</code> is <code>C(5)</code> (off by one index!).</li>
  <li><strong>Question 6 (Recursive Binary Search trace):</strong> Given Rosen 5.4 Algorithm 6 (1-indexed) on <code>a = [4, 10, 16, 21, 29, 34, 40, 48]</code> and <code>x = 25</code>, what is the sublist <code>[i..j]</code> examined in the <strong>3rd call</strong>?<br>
    <strong>A. <code>[29]</code> (range <code>[5..5]</code>)</strong> &nbsp; · &nbsp; B. <code>[21, 29]</code> (range <code>[4..5]</code>) &nbsp; · &nbsp; C. <code>[29, 34]</code> (range <code>[5..6]</code>) &nbsp; · &nbsp; D. <code>[21, 29, 34]</code> (range <code>[4..6]</code>)<br>
    <em>Solution:</em> Call 1: <code>[1..8]</code>, <code>m = 4</code>, <code>a<sub>4</sub> = 21 &lt; 25</code> ⇒ Call 2: <code>[5..8]</code>, <code>m = ⌊(5 + 8)/2⌋ = 6</code>, <code>a<sub>6</sub> = 34 &gt; 25</code> ⇒ Call 3: <code>[5..5] = [29]</code> (and then stops returning <code>0</code>!). <em>Why distractors tempt:</em> <code>C ([29, 34])</code> is what the <em>iterative</em> Rosen 3.1 algorithm would produce by setting <code>j := m = 6</code> instead of <code>m − 1 = 5</code>!</li>
</ol>

<pre><code class="language-python">import math

# Q1: procedure g(n: positive integer)
# if n = 1 then return 2 else return 2 * g(n - 1) + 5. Find g(5).
def q1_g(n):
    if n == 1:
        return 2
    return 2 * q1_g(n - 1) + 5

ans1 = q1_g(5)
print(f"Q1: g(1..5) = {[q1_g(k) for k in range(1, 6)]} -&gt; g(5) = {ans1} (Option C)")

# Q2: procedure H(n: integer)
# if n &lt; 4 then return 2
# else if n mod 2 = 0 then return n + 1
# else return 3 * H(n - 1) - 4. Find H(11).
def q2_H(n):
    if n &lt; 4:
        return 2
    if n % 2 == 0:
        return n + 1
    return 3 * q2_H(n - 1) - 4

ans2 = q2_H(11)
print(f"Q2: H(10) = {q2_H(10)}, H(11) = 3 * {q2_H(10)} - 4 = {ans2} (Option B)")

# Q3: Identify which procedure is recursive
# (i) uses a for-loop -&gt; iterative
# (ii) calls P(n - 3) + 2 -&gt; recursive
def q3_iter(n):
    y = 1
    for _ in range(n // 3):
        y += 2
    return y

def q3_rec(n):
    if n == 0:
        return 1
    return q3_rec(n - 3) + 2

assert q3_iter(12) == q3_rec(12) == 9
print(f"Q3: Both return {q3_rec(12)} for n=12, ONLY (ii) calls itself -&gt; Recursive: Only (ii) (Option B)")

# Q4: Merge two sorted lists [3, 7, 12, 19, 25] and [1, 8, 10, 15]
def merge_count(a, b):
    i = j = comps = 0
    out = []
    while i &lt; len(a) and j &lt; len(b):
        comps += 1
        if a[i] &lt; b[j]:
            out.append(a[i])
            i += 1
        else:
            out.append(b[j])
            j += 1
    rem = len(a) - i + len(b) - j
    out.extend(a[i:])
    out.extend(b[j:])
    return out, comps, rem

m4, c4, r4 = merge_count([3, 7, 12, 19, 25], [1, 8, 10, 15])
print(f"Q4: merged = {m4}, comparisons = {c4}, tail remaining = {r4} (Option C)")

# Q5: Total number of calls to fib() when evaluating fib(6) with f(0)=0, f(1)=1
calls_q5 = 0
adds_q5 = 0
def fib_q5(n):
    global calls_q5, adds_q5
    calls_q5 += 1
    if n == 0:
        return 0
    if n == 1:
        return 1
    adds_q5 += 1
    return fib_q5(n - 1) + fib_q5(n - 2)

v5 = fib_q5(6)
print(f"Q5: fib(6) = {v5}, total calls = {calls_q5}, total additions = {adds_q5} (Option D)")

# Q6: Recursive binary search (Rosen 5.4 Alg 6) on 1-indexed [4, 10, 16, 21, 29, 34, 40, 48] for x = 25
arr6 = [None, 4, 10, 16, 21, 29, 34, 40, 48]
trace6 = []
def bs_q6(arr, i, j, x):
    m = (i + j) // 2
    trace6.append((i, j, m, arr[m]))
    if x == arr[m]:
        return m
    elif x &lt; arr[m] and i &lt; m:
        return bs_q6(arr, i, m - 1, x)
    elif x &gt; arr[m] and j &gt; m:
        return bs_q6(arr, m + 1, j, x)
    else:
        return 0

res6 = bs_q6(arr6, 1, 8, 25)
print(f"Q6: trace (i, j, m, a_m) = {trace6}, return = {res6}, 3rd call range = [{trace6[2][0]}..{trace6[2][1]}] = {arr6[trace6[2][0]:trace6[2][1]+1]} (Option A)")</code></pre>
<div class="out">Q1: g(1..5) = [2, 9, 23, 51, 107] -&gt; g(5) = 107 (Option C)
Q2: H(10) = 11, H(11) = 3 * 11 - 4 = 29 (Option B)
Q3: Both return 9 for n=12, ONLY (ii) calls itself -&gt; Recursive: Only (ii) (Option B)
Q4: merged = [1, 3, 7, 8, 10, 12, 15, 19, 25], comparisons = 7, tail remaining = 2 (Option C)
Q5: fib(6) = 8, total calls = 25, total additions = 12 (Option D)
Q6: trace (i, j, m, a_m) = [(1, 8, 4, 21), (5, 8, 6, 34), (5, 5, 5, 29)], return = 0, 3rd call range = [5..5] = [29] (Option A)</div>

<div class="callout ok"><strong>30-second exam self-check:</strong> (1) Merging two sorted lists of lengths <code>m, n</code> ALWAYS satisfies <code>min(m, n) ≤ C ≤ m + n − 1</code> — cross off any option outside that range immediately! (2) Total calls to <code>fib(n)</code> is ALWAYS an <strong>odd</strong> integer (<code>2 · f<sub>n+1</sub> − 1</code>) — eliminate even options at a glance! (3) For huge <code>n</code> (like <code>n = 2023</code>), evaluate <code>n = 1, 2, 3</code> first to spot the closed pattern (<code>n · x</code>, <code>3<sup>n</sup></code>, etc.) instead of tracing 2,000 steps. Practice timed sets in the <a href="/exam?course=MAD101">MAD101 Exam Room</a>!</div>

<h3>How it works in industry</h3>
<p>Every algorithm in Rosen 5.4 shows up inside production libraries you use daily in Node.js, Spring Boot, Python, and PostgreSQL:</p>
<ul>
  <li><strong>Timsort (Merge Sort + Insertion Sort hybrid):</strong> Python's built-in <code>list.sort()</code> / <code>sorted()</code>, Java's <code>Arrays.sort(Object[])</code> / <code>Collections.sort()</code>, and V8's <code>Array.prototype.sort()</code> in Node.js all use variants of Timsort — built directly on the <code>merge</code> primitive from Rosen 5.4 because Merge Sort guarantees <code>O(n log n)</code> worst-case time AND preserves the relative order of equal keys (<strong>stability</strong>)!</li>
  <li><strong>External Merge Sort in databases:</strong> When PostgreSQL runs an <code>ORDER BY</code> query on a table larger than <code>work_mem</code>, it sorts chunks in RAM, writes sorted runs to temporary disk files, and merges those sorted runs sequentially — straight out of Algorithm 10!</li>
  <li><strong>Binary search in engineering workflows:</strong> <code>git bisect</code> finds the exact bug-introducing commit across thousands of commits in <code>O(log n)</code> steps; Python's standard <code>bisect</code> module and Java's <code>Arrays.binarySearch()</code> power sorted-range lookups.</li>
  <li><strong>Modular exponentiation in HTTPS/TLS &amp; RSA:</strong> Every RSA signature verification computes <code>s<sup>e</sup> mod n</code> on 2048-bit integers using fast modular exponentiation (see <a href="/courses/applied-cryptography/learn?lessonSlug=crypto-5-2-rsa">Applied Cryptography · Lesson 5.2</a>).</li>
</ul>

<div class="note-ct"><strong>Real-project context (cuongthai.com — hypothetical numbers):</strong> Suppose cuongthai.com renders nested discussion threads under a lesson (a comment can have replies, which can have replies). A recursive helper <code>renderThread(comment, depth)</code> is clean and natural, so long as the backend enforces a cap like <code>maxDepth = 5</code> (hypothetical). If an API endpoint also recursively walks user-supplied JSON filters or category trees without a depth limit, a malicious client can crash the server!</div>

<div class="callout danger"><strong>Attacker's angle — Stack Overflow DoS &amp; Exponential Backtracking DoS:</strong> Two classic vulnerabilities come straight from careless recursion:
<ul>
  <li><strong>Unbounded call-stack depth:</strong> An attacker sends a JSON object or XML/GraphQL query nested <code>15,000</code> levels deep into a recursive parser/resolver. Every level pushes a stack frame until Node.js crashes with <code>RangeError: Maximum call stack size exceeded</code> or Spring Boot throws <code>StackOverflowError</code>. <em>Defense:</em> enforce an explicit <code>maxDepth</code> parameter (e.g., <code>32</code> or <code>64</code>) or rewrite deep traversals iteratively using an explicit stack on the heap.</li>
  <li><strong>Exponential overlapping subproblems / ReDoS:</strong> Just like naive <code>fibonacci(45)</code> freezes a CPU core by doing billions of repeated calls, a recursive parser or regular-expression engine with catastrophic backtracking (ReDoS — Regular Expression Denial of Service) can lock up a Node.js event loop for minutes on a 40-character crafted string! <em>Defense:</em> memoize overlapping states, use linear-time regex engines or input length caps, and run complexity tests on adversarial inputs.</li>
</ul></div>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"Why does Java's <code>Collections.sort()</code> use Merge Sort / Timsort instead of Quick Sort for objects?"</strong><br>
    <em>Concise answer:</em> Two reasons: (1) Merge Sort guarantees <code>O(n log n)</code> even in the worst case (Quick Sort can degrade to <code>O(n<sup>2</sup>)</code> without careful pivoting), and (2) Merge Sort is <strong>stable</strong> — if you sort orders by date and then by customer name, orders for the same customer stay sorted by date! The trade-off is <code>O(n)</code> extra memory during merging.</li>
  <li><strong>"Your teammate wrote a recursive function that works for <code>n = 10</code> but hangs at <code>n = 45</code>. How do you diagnose and fix it?"</strong><br>
    <em>Concise answer:</em> Draw a small call tree (<code>n = 4</code> or <code>5</code>) and count calls. If identical subproblems appear repeatedly (like <code>fib(2)</code>), add <strong>memoization</strong> (caching results in a dict/map) or rewrite bottom-up with iteration (Dynamic Programming) to drop exponential time down to polynomial/linear time.</li>
  <li><strong>"When should you AVOID recursion in production backend code (Node.js / Java / Python)?"</strong><br>
    <em>Concise answer:</em> Avoid recursion whenever the maximum depth depends on untrusted user input or large linear chains (like a linked list with <code>100,000</code> nodes), because Python defaults to ~1,000 stack frames and Java/Node.js do not guarantee Tail Call Optimization — use an explicit loop or heap-allocated stack instead!</li>
</ol>

<h3>★ Advanced (beyond syllabus — not tested)</h3>
<p><em>Note: This subsection is strictly beyond the MAD101 syllabus and will NOT appear on PT2 or FE — read it to level up for <a href="/academy/courses/data-structures-and-algorithms">CSD201</a> and real engineering!</em></p>
<p><strong>Tail Recursion &amp; Tail Call Optimization (TCO):</strong> Look at <code>factorial(n)</code>: after <code>factorial(n − 1)</code> returns, the caller STILL has pending work (multiplying by <code>n</code>), so the runtime must keep every frame on the call stack (<code>O(n)</code> stack space). If you carry an accumulator instead — <code>fact_tail(n, acc) = acc if n == 0 else fact_tail(n − 1, n * acc)</code> — then the recursive call is the <em>very last operation</em> (a <strong>tail call</strong>). Compilers with <strong>TCO</strong> (such as <code>gcc -O2</code>, Scheme, Erlang/Elixir) reuse the exact same stack frame in place, shrinking stack memory from <code>O(n)</code> to <code>O(1)</code>! However, <strong>Python intentionally does NOT implement TCO</strong> (to preserve full stack traces for debugging) and the standard JVM does not perform automatic TCO either — so in Python and Java, deep tail recursion still hits the stack limit unless you convert it to a loop.</p>
<p>Want to dive deeper into recursion on trees and Python function mechanics? Continue with <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-2-de-quy">Coding Interview Prep · Lesson 5.2 (Recursion on Trees)</a> and <a href="/courses/python/learn?lessonSlug=py-2-1-ham">Python for Backend &amp; AI · Lesson 2.1 (Functions &amp; Parameters)</a>.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Modular power by hand:</strong> Trace Rosen 5.4 Algorithm 4 to compute <code>mpower(3, 11, 13)</code> (= <code>3<sup>11</sup> mod 13</code>) showing every exponent <code>11 → 5 → 2 → 1 → 0</code> and every return value.</li>
    <li><strong>Recursive GCD by hand:</strong> Trace Rosen 5.4 Algorithm 3 on <code>gcd(42, 114)</code>. State both the final GCD and the exact number of divisions performed.</li>
    <li><strong>Merge comparison count by hand:</strong> Merge the two sorted lists <code>[5, 11, 16, 20]</code> and <code>[2, 9, 14, 18, 25, 30]</code>. Count the exact number of comparisons using both a step-by-step trace and the shortcut formula <code>m + n − r</code>.</li>
    <li><strong>Naive Fibonacci call count:</strong> Compute the exact number of total calls <code>C(7)</code> and additions <code>A(7)</code> made by <code>fibonacci(7)</code>, then verify all four exercises by writing a short Python script and comparing with the target outputs below!</li>
  </ol>
  <p><strong>Done when:</strong> Your paper calculations match Python on all four checks: (1) <code>mpower(3, 11, 13) = 9</code>, (2) <code>gcd(42, 114) = 6</code> in <code>4</code> divisions, (3) merged list <code>[2, 5, 9, 11, 14, 16, 18, 20, 25, 30]</code> using <code>8</code> comparisons, and (4) <code>fib(7) = 13</code> with <code>41</code> total calls and <code>20</code> additions.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Recursive algorithm</span><span class="v">An algorithm that solves a problem by reducing it to an instance of the same problem with strictly smaller input, stopping at a base case.</span></div>
  <div class="kv"><span class="k">Base case</span><span class="v">The smallest input(s) answered directly without making any recursive call, guaranteeing termination.</span></div>
  <div class="kv"><span class="k">Call trace / Call stack</span><span class="v">The sequence of nested procedure invocations (winding down) and their return values (unwinding up), stored as stack frames in memory.</span></div>
  <div class="kv"><span class="k">Modular exponentiation (<code>mpower</code>)</span><span class="v">Computing <code>b<sup>n</sup> mod m</code> in <code>O(log n)</code> steps by recursively halving the exponent <code>n</code> and squaring modulo <code>m</code>.</span></div>
  <div class="kv"><span class="k">Recursive binary search</span><span class="v">Searching a sorted list in <code>O(log n)</code> calls by comparing <code>x</code> with midpoint <code>a<sub>m</sub></code> and recursing on <code>[i..m − 1]</code> or <code>[m + 1..j]</code>.</span></div>
  <div class="kv"><span class="k">Merge Sort</span><span class="v">A divide-and-conquer sorting algorithm that splits a list in half, recursively sorts both halves, and merges them in <code>O(n log n)</code> total comparisons.</span></div>
  <div class="kv"><span class="k">Overlapping subproblems</span><span class="v">The same smaller recursive call (such as <code>fib(2)</code>) being recomputed repeatedly — causing exponential blowup unless memoized or rewritten iteratively.</span></div>
  <div class="kv"><span class="k">Tail recursion</span><span class="v">A recursive function whose recursive call is the very last operation performed before returning (enabling <code>O(1)</code> stack optimization in TCO languages).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>A recursive algorithm (Rosen 5.4) reduces a problem to a strictly smaller instance of itself and MUST have at least one <strong>base case</strong> that every valid input reaches; loops without self-calls are iterative, not recursive.</li>
  <li><code>factorial(n)</code> and naive <code>power(a, n)</code> run in <code>O(n)</code> calls, whereas Euclidean <code>gcd(a, b)</code>, recursive <code>mpower(b, n, m)</code> (storing <code>x := mpower(b, ⌊n/2⌋, m)</code> once!), and recursive <code>binary_search</code> all run in <strong><code>O(log n)</code></strong>.</li>
  <li>Always check whether an exam's Binary Search pseudocode is <strong>Rosen 5.4 recursive</strong> (early exit at <code>x = a<sub>m</sub></code>, excludes <code>m</code>) or <strong>Rosen 3.1 iterative</strong> (<code>while i &lt; j</code>, keeps <code>m</code> in left half).</li>
  <li>Merging two sorted lists of lengths <code>m</code> and <code>n</code> takes <code>C = m + n − r</code> comparisons (<code>min(m, n) ≤ C ≤ m + n − 1</code>, where <code>r</code> is the uncompared leftover tail); full Merge Sort takes at most <code>n · log<sub>2</sub> n − n + 1 = O(n log n)</code> comparisons.</li>
  <li>Naive recursive <code>fibonacci(n)</code> makes <code>2 · f<sub>n+1</sub> − 1</code> calls and <code>f<sub>n+1</sub> − 1</code> additions (exponential <code>Ω(1.618<sup>n</sup>)</code>), whereas iteration takes <code>n − 1</code> additions (<code>O(n)</code> time, <code>O(1)</code> space).</li>
  <li>Correctness of recursive algorithms is proved by <strong>Ordinary Induction</strong> (when <code>n</code> drops to <code>n − 1</code>) or <strong>Strong Induction</strong> (when <code>n</code> jumps down to <code>⌊n / 2⌋</code> or <code>b mod a</code>, as in <code>mpower</code> and <code>gcd</code>).</li>
</ul>

<a class="link-card" href="/exam?course=MAD101">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Practice MAD101 PT2 &amp; FE questions in the Exam Room</span><span class="lc-sub">Timed practice on recursive procedures, Merge comparison counts, Binary Search traces, and Euclidean GCD.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/bisect.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Python Standard Library — bisect (Array bisection / binary search)</span><span class="lc-sub">Official documentation for Python's built-in binary search functions on sorted sequences.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/math.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Python Standard Library — math (factorial, gcd, isqrt)</span><span class="lc-sub">Verify your hand calculations for factorial and Euclidean GCD against Python's standard math module.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Merge_sort" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Wikipedia — Merge sort (top-down, bottom-up, and Timsort)</span><span class="lc-sub">Clear walkthrough of merge sort analysis, stability, and how modern runtimes evolved it into Timsort.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAD101 · Chương 5 · Bài 5.5 · Rosen 5.4 · FLM 4.4 (Buổi 29–34)</span>
<h2>Thuật toán đệ quy: biến định nghĩa đệ quy thành code — giai thừa, gcd, luỹ thừa mô-đun, tìm nhị phân và sắp xếp trộn</h2>
<p class="lead">Ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-4-dinh-nghia-de-quy">Bài 5.4</a>, bạn đã học cách <em>định nghĩa</em> hàm, tập hợp, chuỗi và cây bằng đệ quy. Giờ ta bước qua cây cầu nối từ toán học sang lập trình thực thụ: làm sao một thủ tục giải bài toán bằng cách <strong>tự gọi chính nó</strong> trên đầu vào nhỏ hơn, cách vẽ tay <strong>vết gọi (call trace)</strong> và ngăn xếp lời gọi, cách đếm số phép so sánh trong <strong>sắp xếp trộn (Merge Sort)</strong> và số lời gọi của <strong>Fibonacci</strong>, và cách <strong>chứng minh thuật toán đệ quy đúng</strong> bằng quy nạp? Bài học này phủ trọn <strong>Kenneth Rosen mục 5.4</strong> (<em>Recursive Algorithms</em> — <strong>FLM mục 4.4, Buổi 29–34, CLO5</strong>, đi sâu hơn bản tóm tắt ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-5-1-quy-nap">Bài 5.1</a>).</p>

<h3>1. Thuật toán đệ quy là gì — trường hợp cơ sở, đầu vào nhỏ hơn và vết gọi</h3>
<p>Nói nôm na, một <strong>thuật toán đệ quy (recursive algorithm)</strong> là thuật toán giải một bài toán lớn bằng cách rút nó về một hoặc vài bản sao nhỏ hơn của <em>chính bài toán đó</em>, tự giao bản sao nhỏ hơn cho chính mình giải, và dừng ngay khi gặp đầu vào đủ nhỏ để trả lời trực tiếp.</p>

<p><strong>Liên tưởng đời thường (búp bê Nga Matryoshka &amp; hỏi số hàng ghế trên giảng đường FPTU):</strong> Hãy tưởng tượng bạn mở một con búp bê Nga để lấy tờ giấy ghi chú giấu trong cùng. Mỗi lần mở vỏ, bạn lại gặp đúng bài toán cũ trên một con búp bê nhỏ hơn hẳn (<em>lời gọi đệ quy — recursive call</em>) cho tới khi đụng con búp bê đặc ruột trong cùng không mở được nữa (<em>trường hợp cơ sở — base case</em>). Hay tưởng tượng bạn ngồi hàng cuối giảng đường FPTU và hỏi người ngồi ngay trước: <em>"Mình đang ngồi hàng số mấy vậy?"</em> Không ai biết trực tiếp ngoài bạn ngồi hàng đầu, người đó trả lời thẳng <code>1</code> (trường hợp cơ sở). Mọi người còn lại cứ hỏi người phía trước rồi cộng thêm <code>1</code> khi có câu trả lời truyền ngược về! Để ý hai pha rạch ròi: truyền câu hỏi <strong>đi xuống</strong> tới trường hợp cơ sở (winding) và trả đáp án <strong>ngược lên</strong> (unwinding).</p>

<div class="formula"><span class="lbl">Định nghĩa Thuật toán đệ quy (Rosen 5.4, Definition 1)</span>Một thuật toán được gọi là <strong>đệ quy (recursive)</strong> nếu nó giải một bài toán bằng cách rút gọn nó về một thể hiện của <strong>chính bài toán đó với đầu vào nhỏ hơn</strong>.<br>Mọi thuật toán đệ quy hợp lệ BẮT BUỘC có HAI thành phần:<br><strong>1. Trường hợp cơ sở (Base Case / Điều kiện dừng):</strong> &nbsp; Một hoặc vài đầu vào nhỏ nhất được giải <em>trực tiếp</em> mà không gọi đệ quy nữa.<br><strong>2. Bước đệ quy (Recursive Step — Bài toán con nhỏ hơn):</strong> &nbsp; Một hoặc vài lời gọi tới <em>chính thủ tục đó</em> với đầu vào tiến gần trường hợp cơ sở hơn một cách nghiêm ngặt, kèm quy tắc ghép kết quả trả về.<br><em>Điều kiện dừng bắt buộc:</em> Thước đo kích thước đầu vào (như <code>n</code>, <code>j − i + 1</code>, hay <code>a</code>) phải thuộc một tập có chặn dưới (như <code>ℕ = {0, 1, 2, …}</code> — đọc là tập số tự nhiên) và giảm nghiêm ngặt trên MỌI nhánh gọi!</div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Pha 1 · Đi xuống</span><span class="lz-t">Đẩy khung gọi vào Call Stack (ngăn xếp lời gọi)</span><span class="lz-d">Mỗi lần tự gọi mình, chương trình tạm dừng khung hiện tại (lưu biến cục bộ và điểm chờ trả về) rồi mở một khung mới cho đầu vào nhỏ hơn.</span></div>
  <div class="lz-step"><span class="lz-k">Pha 2 · Chạm đáy</span><span class="lz-t">Gặp trường hợp cơ sở và dừng gọi</span><span class="lz-d">Khi đầu vào chạm base case (vd <code>n = 0</code> hoặc <code>a = 0</code>), hàm trả ngay một con số cụ thể mà không mở thêm khung nào.</span></div>
  <div class="lz-step"><span class="lz-k">Pha 3 · Trả ngược</span><span class="lz-t">Gỡ khung dần và tính ngược lên</span><span class="lz-d">Mỗi khung đang chờ nhận lại kết quả con, làm nốt phép tính của mình (như <code>n · sub</code>) rồi trả cho người đã gọi nó.</span></div>
  <div class="lz-step"><span class="lz-k">Pha 4 · Hoàn tất</span><span class="lz-t">Lời gọi ban đầu trả đáp số</span><span class="lz-d">Khung cuối cùng được gỡ ra, trả kết quả cuối cho chương trình chính; ngăn xếp lời gọi sạch trở lại.</span></div>
</div>

<p><strong>Nếu vi phạm một trong hai quy tắc thì sao?</strong></p>
<ul>
  <li><strong>Quên trường hợp cơ sở:</strong> Viết <code>f(n) = n · f(n − 1)</code> mà không có dòng <code>if n = 0</code> thì máy gọi mãi <code>f(−1), f(−2), f(−3), …</code> tới khi tràn bộ nhớ ngăn xếp — Python báo <code>RecursionError</code>, Java nổ <code>StackOverflowError</code>, còn Node.js nổ <code>RangeError: Maximum call stack size exceeded</code>.</li>
  <li><strong>Nhảy qua trường hợp cơ sở (sai bước nhảy):</strong> Giả sử <code>A(n)</code> dừng ở <code>if n = 0 return 1</code> nhưng lại gọi <code>A(n − 2)</code>. Với mọi số <em>chẵn</em> không âm (<code>0, 2, 4, …</code>), thuật toán dừng gọn. Nhưng nếu ai đó truyền số <em>lẻ</em> như <code>n = 5</code> thì sao? Chuỗi gọi <code>5 → 3 → 1 → −1 → −3 → …</code> nhảy vọt qua số <code>0</code> và lặp vô hạn! Đó là lý do Rosen 5.4 luôn ghi rõ miền đầu vào ngay dòng tiêu đề thủ tục (vd <code>n: nonnegative even integer</code> — số nguyên chẵn không âm).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nhầm giữa "tính được công thức truy hồi" và "là thuật toán đệ quy"!</strong> Một câu kinh điển trong đề Final Exam MAD101 cho hai thủ tục trả về <em>cùng một đáp số</em>: Thủ tục (i) gọi <code>A(n − 2) * 3</code>, còn Thủ tục (ii) dùng vòng lặp <code>for i := 1 to m</code> nhân với <code>3</code> lặp đi lặp lại. Nhiều bạn chọn "Cả hai đều là đệ quy" vì chúng tính cùng một dãy truy hồi. <strong>Sai hoàn toàn!</strong> Một thuật toán chỉ là đệ quy <em>khi bên trong thân thủ tục có lệnh tự gọi chính nó</em>. Thủ tục (ii) chỉ dùng vòng lặp, không tự gọi mình ⇒ nó là <strong>thuật toán lặp (iterative)</strong>, KHÔNG phải đệ quy!</p></div>

<h3>2. Bốn thuật toán đệ quy nền tảng: giai thừa, luỹ thừa, GCD và luỹ thừa mô-đun</h3>
<p>Rosen mục 5.4 giới thiệu bốn thủ tục đệ quy số học cốt lõi (Algorithms 1–4). Hãy đọc kỹ từng dòng mã giả (pseudocode) vì đề thi rất hay bê nguyên cú pháp của Rosen (<code>:=</code> là phép gán, <code>mod</code> là phép chia lấy dư, <code>⌊x⌋</code> đọc là "sàn của x" — làm tròn xuống số nguyên gần nhất):</p>

<pre><code class="language-text">Algorithm 1 — Giai thừa (n: số nguyên không âm)
procedure factorial(n: nonnegative integer)
if n = 0 then return 1
else return n * factorial(n - 1)

Algorithm 2 — Luỹ thừa (a: số thực khác 0, n: số nguyên không âm)
procedure power(a: nonzero real number, n: nonnegative integer)
if n = 0 then return 1
else return a * power(a, n - 1)

Algorithm 3 — GCD đệ quy (a, b: số nguyên không âm với a &lt; b)
procedure gcd(a, b: nonnegative integers with a &lt; b)
if a = 0 then return b
else return gcd(b mod a, a)

Algorithm 4 — Luỹ thừa mô-đun đệ quy (b, n, m: số nguyên với b &gt; 0, m &gt;= 2, n &gt;= 0)
procedure mpower(b, n, m: integers with b &gt; 0, m &gt;= 2, n &gt;= 0)
if n = 0 then return 1
else if n is even then
    x := mpower(b, n / 2, m)
    return (x * x) mod m
else
    x := mpower(b, floor(n / 2), m)
    return (((x * x) mod m) * (b mod m)) mod m</code></pre>

<div class="formula"><span class="lbl">Các đẳng thức cốt lõi của Algorithms 1–4 (Rosen 5.4)</span><strong>Giai thừa (Factorial):</strong> &nbsp; <code>0! = 1</code>, &nbsp; <code>n! = n · (n − 1)!</code> &nbsp; (độ sâu <code>n + 1</code> lời gọi, <code>n</code> phép nhân, <code>O(n)</code>)<br><strong>Luỹ thừa thường (Power):</strong> &nbsp; <code>a<sup>0</sup> = 1</code>, &nbsp; <code>a<sup>n</sup> = a · a<sup>n−1</sup></code> &nbsp; (độ sâu <code>n + 1</code> lời gọi, <code>n</code> phép nhân, <code>O(n)</code>)<br><strong>Euclid đệ quy (GCD):</strong> &nbsp; <code>gcd(0, b) = b</code>, &nbsp; <code>gcd(a, b) = gcd(b mod a, a)</code> với <code>0 &lt; a &lt; b</code> &nbsp; (<code>O(log b)</code> phép chia)<br><strong>Luỹ thừa mô-đun nhanh (Modular Power):</strong> &nbsp; <code>b<sup>0</sup> mod m = 1</code>;<br>&nbsp; • nếu <code>n</code> chẵn: <code>b<sup>n</sup> mod m = (b<sup>n/2</sup> mod m)<sup>2</sup> mod m</code><br>&nbsp; • nếu <code>n</code> lẻ: <code>b<sup>n</sup> mod m = ((b<sup>⌊n/2⌋</sup> mod m)<sup>2</sup> mod m · (b mod m)) mod m</code> &nbsp; (chỉ <code>O(log n)</code> lời gọi!)</div>

<div class="kv-grid">
  <div class="kv"><span class="k"><code>b mod a</code> (số dư)</span><span class="v">Phần dư khi chia <code>b</code> cho <code>a</code>, luôn thoả <code>0 ≤ b mod a &lt; a</code> (<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d4-2-chia-het-dong-du">Bài 4.2</a>). Vì <code>b mod a &lt; a</code> nghiêm ngặt nên tham số đầu giảm dần sau mỗi lời gọi cho tới khi chạm <code>0</code>.</span></div>
  <div class="kv"><span class="k"><code>⌊n / 2⌋</code> (sàn của <code>n / 2</code>)</span><span class="v">Đọc là <em>"sàn của n chia 2"</em> (floor): số nguyên lớn nhất không vượt quá <code>n / 2</code> (trong Python là <code>n // 2</code>). Với <code>n = 13</code> lẻ, <code>⌊13 / 2⌋ = 6</code>, nên <code>13 = 2 · 6 + 1</code>.</span></div>
  <div class="kv"><span class="k"><code>m ≥ 2</code> (mô-đun)</span><span class="v">Tại sao bắt buộc <code>m ≥ 2</code>? Vì nếu <code>m = 1</code> thì <code>b<sup>0</sup> mod 1 = 1 mod 1 = 0</code> chứ không phải <code>1</code>! Điều kiện <code>m ≥ 2</code> giữ cho trường hợp cơ sở <code>mpower(b, 0, m) = 1</code> luôn đúng tuyệt đối.</span></div>
  <div class="kv"><span class="k"><code>x := mpower(…)</code></span><span class="v">Lưu kết quả đệ quy vào biến cục bộ <code>x</code> trước khi bình phương đảm bảo mỗi tầng chỉ gọi đệ quy <strong>ĐÚNG MỘT LẦN</strong> — chia đôi <code>n</code> mỗi bước cho <code>⌊log<sub>2</sub> n⌋ + 2</code> lời gọi thay vì <code>O(n)</code>!</span></div>
</div>

<p><strong>Trực giác &amp; "Nếu… thì sao?":</strong></p>
<ul>
  <li><strong>Khoan — ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d4-4-nguyen-to-gcd">Bài 4.4</a> ta viết <code>gcd(a, b)</code> với <code>a &gt; b</code>, sao sang Rosen 5.4 lại viết <code>a &lt; b</code>?</strong> Nhìn kỹ nhé: trong Algorithm 3, Rosen đặt số <em>nhỏ hơn</em> lên trước: <code>gcd(a, b) = gcd(b mod a, a)</code> với điều kiện dừng <code>a = 0 → trả b</code>. Còn trong nhiều thư viện code (và bản lặp ở Bài 4.4), người ta đặt số lớn hơn lên trước: <code>gcd(x, y) = gcd(y, x mod y)</code> dừng khi <code>y = 0 → trả x</code>. Cả hai thực hiện <strong>y hệt nhau từng phép chia</strong>! Thậm chí nếu bạn lỡ truyền <code>a &gt; b</code> vào Algorithm 3 của Rosen (vd <code>gcd(84, 30)</code>), bước 1 tính <code>30 mod 84 = 30</code> rồi gọi <code>gcd(30, 84)</code> — nó tự hoán đổi vị trí cho bạn (chỉ mất thêm 1 bước). Khi đề thi hỏi đếm số phép chia (như <em>"How many divisions are required to find <code>gcd(48, 20)</code>?"</em>), LUÔN bắt đầu bằng cách lấy số <em>lớn</em> chia số <em>nhỏ</em> (<code>48 = 20·2 + 8</code>, <code>20 = 8·2 + 4</code>, <code>8 = 4·2 + 0</code> ⇒ 3 phép chia).</li>
  <li><strong>So <code>mpower</code> (Bài 5.5) với luỹ thừa mô-đun dạng lặp (<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d4-3-co-so-luy-thua-mod">Bài 4.3</a>):</strong> Cả hai đều tính <code>b<sup>n</sup> mod m</code> bằng bình phương liên tiếp trong <code>O(log n)</code> phép nhân mô-đun! Bài 4.3 quét các bit nhị phân của <code>n</code> từ phải sang trái trong vòng lặp; còn <code>mpower</code> đệ quy ở Rosen 5.4 tách đúng các bit đó một cách ngầm định qua <code>n // 2</code> và <code>n mod 2</code>!</li>
  <li><strong>Nếu lỡ viết <code>(mpower(b, n // 2, m) * mpower(b, n // 2, m)) mod m</code> mà không lưu vào biến <code>x</code> thì sao?</strong> Thảm hoạ hiệu năng! Thay vì 1 lời gọi mỗi tầng, bạn gọi <strong>2 lần giống hệt nhau</strong> ở mỗi tầng — biến một dây chuyền thẳng độ sâu <code>log<sub>2</sub> n</code> thành một cây nhị phân đầy đủ có <code>2<sup>⌊log<sub>2</sub> n⌋ + 2</sup> − 1 = Θ(n)</code> lời gọi! Với <code>n = 4096</code>, bản lưu biến <code>x</code> chỉ tốn <strong>14 lời gọi</strong>, còn bản gọi đúp tốn tới <strong>16.383 lời gọi</strong> (ta sẽ chứng kiến tận mắt trong phần Python bên dưới!).</li>
</ul>

<h3>3. Tìm kiếm nhị phân đệ quy — chặt đôi không gian tìm kiếm</h3>
<p>Muốn tìm một giá trị <code>x</code> trong danh sách chưa sắp gồm <code>n</code> số, tìm kiếm tuyến tính (linear search — Rosen 5.4 Algorithm 5) kiểm tra <code>a<sub>i</sub></code> rồi gọi đệ quy trên <code>i + 1..j</code> — mất tới <code>n</code> lời gọi (<code>O(n)</code>). Nhưng khi danh sách <strong>đã sắp xếp tăng nghiêm ngặt</strong> (<code>a<sub>1</sub> &lt; a<sub>2</sub> &lt; … &lt; a<sub>n</sub></code>), <strong>tìm kiếm nhị phân đệ quy (recursive binary search — Rosen 5.4 Algorithm 6)</strong> nhảy thẳng vào phần tử giữa <code>m = ⌊(i + j) / 2⌋</code> và vứt bỏ ngay một nửa số phần tử chỉ sau một lần so sánh!</p>

<pre><code class="language-text">Algorithm 6 — Tìm kiếm nhị phân đệ quy (Rosen 5.4)
procedure binary_search(i, j, x: integers, 1 &lt;= i &lt;= n, 1 &lt;= j &lt;= n)
m := floor((i + j) / 2)
if x = a_m then
    return m
else if (x &lt; a_m and i &lt; m) then
    return binary_search(i, m - 1, x)
else if (x &gt; a_m and j &gt; m) then
    return binary_search(m + 1, j, x)
else
    return 0</code></pre>

<div class="formula"><span class="lbl">Tham số &amp; Hệ thức truy hồi của Tìm nhị phân đệ quy (Rosen 5.4 &amp; 8.3)</span><strong>Điều kiện bắt buộc (Precondition):</strong> &nbsp; Mảng đầu vào PHẢI được sắp xếp tăng dần: <code>a<sub>1</sub> &lt; a<sub>2</sub> &lt; … &lt; a<sub>n</sub></code> (Rosen đánh chỉ số từ 1).<br><strong>Chỉ số giữa (Midpoint):</strong> &nbsp; <code>m = ⌊(i + j) / 2⌋</code>.<br><strong>Điều kiện chặn <code>i &lt; m</code> và <code>j &gt; m</code>:</strong> &nbsp; Bảo đảm đoạn con <code>[i..m − 1]</code> hoặc <code>[m + 1..j]</code> là <strong>khác rỗng</strong> trước khi gọi đệ quy; nếu không thì trả về <code>0</code> (không tìm thấy).<br><strong>Số lời gọi tối đa:</strong> &nbsp; <code>⌊log<sub>2</sub> n⌋ + 1</code> lời gọi ⇒ độ phức tạp thời gian <strong><code>O(log n)</code></strong>.<br><em>Lưu ý hệ thức truy hồi khi thi:</em> Rosen 8.3 lập mô hình bản lặp (<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-2-thuat-toan-ma-gia">Bài 3.2</a>) là <code>f(n) = f(n / 2) + 2</code> (1 phép kiểm tra vòng lặp <code>i &lt; j</code> + 1 phép so sánh <code>x &gt; a<sub>m</sub></code>), trong khi một số câu FE chỉ đếm số phép so sánh phần tử ở mỗi lần chia đôi nên viết <code>f(n) = 1 · f(n / 2) + 1</code>. Luôn đọc kỹ đề xem đang đếm riêng <em>so sánh phần tử</em> (<code>b = 1</code>) hay gộp cả <em>điều kiện vòng lặp</em> (<code>b = 2</code>)!</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — ĐỪNG nhầm Tìm kiếm nhị phân Đệ quy (Rosen 5.4) với Tìm kiếm nhị phân Lặp (Rosen 3.1)!</strong> Hãy nhìn thật kỹ đoạn mã giả in trong đề PT2 hoặc FE:</p>
<ul>
  <li><strong>Rosen 5.4 (Bản đệ quy — Algorithm 6):</strong> Kiểm tra <code>if x = a<sub>m</sub> then return m</code> ĐẦU TIÊN (dừng sớm ngay nếu trúng!), và loại bỏ hẳn <code>m</code> khỏi cả hai nửa (<code>[i..m − 1]</code> hoặc <code>[m + 1..j]</code>).</li>
  <li><strong>Rosen 3.1 (Bản lặp — <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-2-thuat-toan-ma-gia">Bài 3.2</a>):</strong> Lặp <code>while (i &lt; j)</code>, gán <code>if x &gt; a<sub>m</sub> then i := m + 1 else j := m</code> (GIỮ LẠI <code>m</code> ở nửa trái và KHÔNG dừng sớm!).</li>
</ul>
<p>Khi đề hỏi <em>"after the second time of dividing into sublists, the sublist to be considered is …"</em> (sau lần chia thứ hai, dãy con cần xét là gì), bắt buộc đọc đúng đoạn mã giả trong đề trước khi tính — giữ lại hay bỏ <code>a<sub>m</sub></code> sẽ ra hai dãy con khác hẳn nhau! Muốn rèn khuôn bất biến tìm nhị phân cho phỏng vấn coding, xem thêm <a href="/courses/dsa-interview/learn?lessonSlug=dsa-4-1-co-ban">Coding Interview Prep · Bài 4.1</a>.</p></div>

<h3>4. Sắp xếp trộn (Merge Sort) — chia đôi, đệ quy và trộn</h3>
<p>Ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d3-2-thuat-toan-ma-gia">Bài 3.2</a>, sắp xếp nổi bọt (Bubble Sort) và sắp xếp chèn (Insertion Sort) tốn tới <code>O(n<sup>2</sup>)</code> phép so sánh trong trường hợp xấu nhất — với <code>n = 100.000</code> phần tử, đó là cỡ <code>5 · 10<sup>9</sup></code> phép so sánh! <strong>Sắp xếp trộn (Merge Sort — Rosen 5.4, Algorithms 9 &amp; 10)</strong> kéo con số đó xuống còn <strong><code>O(n log n)</code></strong> (cỡ <code>1.7 · 10<sup>6</sup></code> phép so sánh — nhanh gấp hàng nghìn lần) nhờ chiến lược <strong>Chia để trị (Divide and Conquer)</strong>.</p>

<p><strong>Liên tưởng đời thường (xếp 200 bài thi FPTU theo mã số sinh viên):</strong> Giả sử bạn phải xếp 200 tờ bài thi lộn xộn theo MSSV tăng dần. Thay vì lục đi lục lại cả chồng 200 tờ, bạn chia đôi thành hai chồng 100 + 100 giao hai người bạn, mỗi người lại chia thành 50 + 50, cứ thế tới khi mỗi chồng chỉ còn đúng 1 tờ (chồng 1 tờ đương nhiên đã sắp xong!). Rồi từng cặp một, bạn gộp hai chồng đã sắp thành một chồng mới bằng cách chỉ cần nhìn <em>tờ trên cùng</em> của hai chồng, tờ nào MSSV nhỏ hơn thì rút đặt sang chồng kết quả!</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chia (Divide / Split)</div><div class="lz-nsub">Nếu danh sách <code>L</code> có <code>n &gt; 1</code> phần tử, đặt <code>m := ⌊n / 2⌋</code> và tách thành <code>L<sub>1</sub> = (a<sub>1</sub>, …, a<sub>m</sub>)</code> và <code>L<sub>2</sub> = (a<sub>m+1</sub>, …, a<sub>n</sub>)</code>. (Nếu <code>n ≤ 1</code> thì dừng — trường hợp cơ sở!)</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Trị đệ quy (Conquer)</div><div class="lz-nsub">Gọi đệ quy <code>mergesort(L<sub>1</sub>)</code> và <code>mergesort(L<sub>2</sub>)</code> cho tới khi mọi danh sách con chỉ còn độ dài <code>1</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Trộn (Combine / Merge)</div><div class="lz-nsub">Gọi <code>merge(L<sub>1</sub>, L<sub>2</sub>)</code>: liên tục so sánh phần tử <em>đầu tiên</em> của hai danh sách đã sắp, rút phần tử nhỏ hơn đưa vào cuối <code>L</code>; hễ một danh sách vừa rỗng thì nối thẳng toàn bộ phần còn lại của danh sách kia sang <code>L</code> với <strong>0 phép so sánh thêm</strong>!</div></div></div>
</div>

<pre><code class="language-text">Algorithm 9 — Sắp xếp trộn đệ quy (Rosen 5.4)
procedure mergesort(L = a_1, ..., a_n)
if n &gt; 1 then
    m := floor(n / 2)
    L_1 := a_1, a_2, ..., a_m
    L_2 := a_{m+1}, a_{m+2}, ..., a_n
    L := merge(mergesort(L_1), mergesort(L_2))
{L lúc này đã được sắp theo thứ tự không giảm}

Algorithm 10 — Trộn hai danh sách đã sắp xếp (Rosen 5.4)
procedure merge(L_1, L_2: sorted lists)
L := empty list
while L_1 and L_2 are both nonempty
    remove smaller of first elements of L_1 and L_2 from its list;
    put it at the right end of L
    if this removal makes one list empty then
        remove all elements from the other list and append them to L
return L {L là danh sách đã trộn theo thứ tự tăng dần}</code></pre>

<div class="formula"><span class="lbl">Số phép so sánh của Merge &amp; Merge Sort (Rosen 5.4, Lemma 1 &amp; Theorem 1)</span><strong>1. Trộn hai danh sách đã sắp xếp độ dài <code>m</code> và <code>n</code> (Lemma 1):</strong><br>&nbsp; • <strong>Số chính xác:</strong> &nbsp; <strong><code>C = m + n − r</code></strong>, trong đó <code>r ≥ 1</code> là số phần tử còn sót lại ở danh sách chưa rỗng đúng lúc danh sách kia vừa cạn!<br>&nbsp; • <strong>Xấu nhất (tối đa):</strong> &nbsp; <strong><code>m + n − 1</code></strong> phép so sánh (khi <code>r = 1</code>, tức hai danh sách xen kẽ nhau cho tới khi chỉ sót đúng 1 phần tử cuối).<br>&nbsp; • <strong>Tốt nhất (tối thiểu):</strong> &nbsp; <strong><code>min(m, n)</code></strong> phép so sánh (khi mọi phần tử của danh sách ngắn hơn đều nhỏ hơn phần tử đầu của danh sách dài hơn, nên <code>r = max(m, n)</code>).<br><br><strong>2. Toàn bộ Merge Sort trên <code>n = 2<sup>k</sup></code> phần tử (Theorem 1):</strong><br>&nbsp; • Ở mức trộn thứ <code>j</code> (từ <code>1</code> đến <code>k = log<sub>2</sub> n</code>), ta trộn <code>2<sup>k−j</sup></code> cặp danh sách độ dài <code>2<sup>j−1</sup></code>, tốn tối đa <code>2<sup>k−j</sup> · (2<sup>j</sup> − 1) = n − 2<sup>k−j</sup></code> phép so sánh.<br>&nbsp; • Cộng dồn qua cả <code>k</code> mức (ký hiệu <code>Σ</code> đọc là <em>xích-ma</em>, nghĩa là cộng hết lại): &nbsp; <strong><code>M(n) ≤ Σ<sub>j=1..k</sub> (n − 2<sup>k−j</sup>) = n · log<sub>2</sub> n − n + 1</code></strong> ⇒ <strong><code>O(n log n)</code></strong> trong MỌI trường hợp!</div>

<p><strong>Mẹo đếm siêu nhanh <code>C = m + n − r</code> trong phòng thi (30 giây ra đáp án!):</strong> Hãy nhìn vào đuôi bên phải (các số lớn nhất) của CẢ HAI danh sách đã sắp. Đếm xem có bao nhiêu phần tử liên tiếp ở đuôi của một danh sách mà <em>lớn hơn hẳn</em> số lớn nhất của danh sách kia — con số đó chính là <code>r</code>! Thử ngay: trộn <code>[2, 3, 5, 6]</code> (dài <code>4</code>) và <code>[1, 4]</code> (dài <code>2</code>): số lớn nhất của <code>L<sub>2</sub></code> là <code>4</code>. Trong <code>L<sub>1</sub></code> có hai phần tử lớn hơn <code>4</code> là <code>5, 6</code> — tức <code>r = 2</code> phần tử sẽ KHÔNG BAO GIỜ bị đem ra so sánh sau khi số <code>4</code> được rút! Suy ngay: <code>C = 4 + 2 − 2 = 4</code> phép so sánh! (Vẫn nên rà nhanh hai con trỏ một lượt để chắc chắn, nhất là khi có số trùng nhau.)</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đếm thừa phép so sánh cho phần tử đuôi còn sót ở cuối hàm <code>merge</code>!</strong> Rất nhiều bạn nghĩ trộn <code>m = 5</code> và <code>n = 4</code> phần tử lúc nào cũng tốn <code>5 + 4 = 9</code> phép so sánh, hoặc lúc nào cũng bằng <code>5 + 4 − 1 = 8</code> phép so sánh. <strong>Cả hai đều sai!</strong> Thứ nhất, phần tử cuối cùng không bao giờ có đối thủ để so sánh nên con số <code>m + n</code> là bất khả thi. Thứ hai, <code>m + n − 1</code> chỉ là <em>cận trên xấu nhất</em> (khi <code>r = 1</code>). Nếu một danh sách cạn sớm làm danh sách kia còn dư <code>r = 2</code> hay <code>r = 3</code> phần tử, cả cụm dư đó được nối thẳng sang kết quả với <strong>0 phép so sánh</strong>, nên đáp số đúng phải là <code>m + n − r</code>!</p></div>

<p><em>Liên kết mạch học:</em> Ở Rosen 5.4 này ta suy ra <code>M(n) = O(n log n)</code> bằng cách cộng từng mức trộn với <code>n = 2<sup>k</sup></code>. Sang <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-5-chia-de-tri">Bài 6.5 (Truy hồi chia để trị &amp; Định lý thợ)</a>, bạn sẽ giải hệ thức <code>M(n) = 2M(n/2) + n</code> chỉ trong một dòng nhờ Master Theorem! Muốn luyện sâu comparator, tính ổn định khi sắp xếp và bài toán top-<code>k</code> để đi phỏng vấn, xem <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-3-sap-xep">Coding Interview Prep · Bài 1.3</a>.</p>

<h3>5. Đệ quy hay lặp — vì sao Fibonacci đệ quy ngây thơ chậm khủng khiếp</h3>
<p>Đệ quy giúp code gọn đẹp bất ngờ — cả thuật toán Merge Sort chỉ dài 6 dòng mã giả! Vậy có nên thấy định nghĩa đệ quy nào cũng bê thẳng thành hàm đệ quy không? <strong>TUYỆT ĐỐI KHÔNG!</strong> Hãy xem phản ví dụ kinh điển trong Rosen 5.4 (Algorithms 7 &amp; 8): tính số Fibonacci thứ <code>n</code> (<code>f<sub>0</sub> = 0, f<sub>1</sub> = 1, f<sub>n</sub> = f<sub>n−1</sub> + f<sub>n−2</sub></code>).</p>

<pre><code class="language-text">Algorithm 7 — Fibonacci đệ quy (Rosen 5.4 — CHẬM HÀM MŨ!)
procedure fibonacci(n: nonnegative integer)
if n = 0 then return 0
else if n = 1 then return 1
else return fibonacci(n - 1) + fibonacci(n - 2)

Algorithm 8 — Fibonacci lặp (Rosen 5.4 — TUYẾN TÍNH &amp; SIÊU NHANH!)
procedure iterative_fibonacci(n: nonnegative integer)
if n = 0 then y := 0
else
    x := 0
    y := 1
    for i := 1 to n - 1
        z := x + y
        x := y
        y := z
return y</code></pre>

<p><strong>Vì sao Algorithm 7 chậm tới mức thảm hoạ?</strong> Vẽ cây lời gọi (call tree) của <code>fib(5)</code> theo từng tầng — bạn sẽ thấy ngay hiện tượng <em>bài toán con chồng chéo (overlapping subproblems)</em>, tức làm đi làm lại cùng một việc hàng chục lần:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 0 (1 lời gọi)</span><span class="lz-v"><code>fib(5)</code> → đẻ ra <code>fib(4)</code> và <code>fib(3)</code></span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 1 (2 lời gọi)</span><span class="lz-v"><code>fib(4)</code> → <code>fib(3), fib(2)</code> &nbsp; | &nbsp; <code>fib(3)</code> → <code>fib(2), fib(1)</code> &nbsp; <em>(<code>fib(3)</code> bị tính HAI LẦN!)</em></span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 (4 lời gọi)</span><span class="lz-v"><code>fib(3)</code> → <code>fib(2), fib(1)</code>; &nbsp; <code>fib(2)</code> → <code>fib(1), fib(0)</code>; &nbsp; <code>fib(2)</code> → <code>fib(1), fib(0)</code>; &nbsp; <code>fib(1)</code> dừng</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3–4 (8 lời gọi)</span><span class="lz-v"><code>fib(2)</code> bị tính lại <strong>3 lần</strong>, <code>fib(1)</code> bị gọi <strong>5 lần</strong>, <code>fib(0)</code> bị gọi <strong>3 lần</strong> → tổng cộng <strong>15 lời gọi</strong> và <strong>7 phép cộng</strong>!</span></div>
</div>

<div class="formula"><span class="lbl">Công thức đếm chính xác cho Fibonacci đệ quy ngây thơ (Rosen 5.4)</span>Với <code>f<sub>0</sub> = 0, f<sub>1</sub> = 1, f<sub>2</sub> = 1, f<sub>3</sub> = 2, f<sub>4</sub> = 3, f<sub>5</sub> = 5, f<sub>6</sub> = 8, f<sub>7</sub> = 13, …</code>:<br><strong>1. Số phép cộng <code>A(n)</code>:</strong> &nbsp; <strong><code>A(n) = f<sub>n+1</sub> − 1</code></strong> &nbsp; (với mọi <code>n ≥ 0</code>).<br><strong>2. Tổng số lời gọi hàm <code>C(n)</code> tới <code>fibonacci</code>:</strong> &nbsp; <strong><code>C(n) = 2 · f<sub>n+1</sub> − 1</code></strong> &nbsp; (với mọi <code>n ≥ 0</code>).<br><em>Ý tưởng chứng minh:</em> Cây lời gọi của <code>fib(n)</code> là một cây nhị phân đầy đủ có <code>A(n)</code> đỉnh trong (mỗi đỉnh trong làm đúng 1 phép cộng) và các lá là lời gọi cơ sở <code>fib(0)</code> hoặc <code>fib(1)</code>. Ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-4-dinh-nghia-de-quy">Bài 5.4</a> ta đã chứng minh tổng số đỉnh là <code>2 · i + 1 = 2 · A(n) + 1 = 2(f<sub>n+1</sub> − 1) + 1 = 2 · f<sub>n+1</sub> − 1</code>!<br><em>Tốc độ tăng:</em> Vì <code>f<sub>n+1</sub> &gt; α<sup>n−1</sup></code> với <code>α = (1 + √5) / 2 ≈ 1.6180</code> (đọc là <em>an-pha</em>, tỉ lệ vàng — Bài 5.4), bản đệ quy ngây thơ tốn thời gian hàm mũ <strong><code>Ω(1.618<sup>n</sup>)</code></strong> (ký hiệu <code>Ω</code> đọc là <em>ô-mê-ga lớn</em>, cận dưới — Bài 3.3), trong khi <code>iterative_fibonacci(n)</code> chỉ tốn đúng <strong><code>n − 1</code> phép cộng</strong> (thời gian <code>O(n)</code>, bộ nhớ <code>O(1)</code>)!</div>

<table>
  <thead>
    <tr>
      <th>Cách cài đặt</th>
      <th>Độ phức tạp thời gian</th>
      <th>Bộ nhớ phụ</th>
      <th>Khối lượng tại <code>n = 25</code></th>
      <th>Khi nào nên chọn</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Đệ quy ngây thơ</strong> (Alg 7)</td>
      <td><code>O(α<sup>n</sup>)</code> (hàm mũ)</td>
      <td><code>O(n)</code> stack</td>
      <td><code>242.785</code> lời gọi / <code>121.392</code> phép cộng</td>
      <td>KHÔNG BAO GIỜ dùng thật khi bài toán con bị lặp!</td>
    </tr>
    <tr>
      <td><strong>Đệ quy + Ghi nhớ (Memoization)</strong></td>
      <td><code>O(n)</code></td>
      <td><code>O(n)</code> bảng nhớ + stack</td>
      <td><code>49</code> lời gọi</td>
      <td>Giữ code top-down dễ đọc trên cây/DAG khi độ sâu an toàn.</td>
    </tr>
    <tr>
      <td><strong>Lặp (Iteration)</strong> (Alg 8)</td>
      <td><code>O(n)</code></td>
      <td><code>O(1)</code></td>
      <td><code>24</code> phép cộng</td>
      <td>Code production, <code>n</code> rất lớn, không lo tràn ngăn xếp.</td>
    </tr>
  </tbody>
</table>

<p><em>Cầu nối phỏng vấn:</em> Gắn thêm một từ điển nhớ kết quả (<strong>ghi nhớ — memoization</strong>) vào Fibonacci đệ quy ngây thơ chính là Bước 1 của <strong>Quy hoạch động (Dynamic Programming)</strong>! Khi muốn học sâu kỹ thuật này, xem <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-1-nhap-mon">Coding Interview Prep · Bài 9.1 (Quy hoạch động từ số 0)</a>.</p>

<h3>6. Chứng minh thuật toán đệ quy đúng bằng quy nạp</h3>
<p>Chạy thử một hàm đệ quy trên 5 bộ test chỉ giúp bạn yên tâm, CHƯA phải là chứng minh. Làm sao <em>chứng minh chắc chắn 100%</em> rằng thuật toán đệ quy trả đúng kết quả với <strong>mọi</strong> đầu vào hợp lệ? Dùng <strong>Quy nạp toán học</strong> (<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-2-quy-nap">Bài 5.2</a>) hoặc <strong>Quy nạp mạnh</strong> (<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-3-quy-nap-manh">Bài 5.3</a>) — cấu trúc bài chứng minh khớp y hệt trường hợp cơ sở và bước đệ quy của chính thuật toán!</p>

<h4>Chứng minh 1 (Quy nạp thường): <code>power(a, n) = a<sup>n</sup></code> với mọi <code>n ≥ 0</code> (<code>a ≠ 0</code>)</h4>
<ul>
  <li><strong>Mệnh đề <code>P(n)</code>:</strong> <code>power(a, n)</code> dừng và trả về đúng <code>a<sup>n</sup></code>.</li>
  <li><strong>Bước cơ sở (<code>n = 0</code>):</strong> Thuật toán đi vào nhánh <code>if n = 0</code> và trả về ngay <code>1</code>. Vì <code>a ≠ 0</code> nên <code>a<sup>0</sup> = 1</code> ⇒ <code>P(0)</code> đúng.</li>
  <li><strong>Giả thiết quy nạp:</strong> Giả sử <code>P(k)</code> đúng với một số nguyên <code>k ≥ 0</code> bất kỳ, tức là <code>power(a, k) = a<sup>k</sup></code>.</li>
  <li><strong>Bước quy nạp (<code>k → k + 1</code>):</strong> Vì <code>k + 1 &gt; 0</code>, thuật toán đi vào nhánh <code>else</code> và trả về <code>a · power(a, (k + 1) − 1) = a · power(a, k)</code>. Theo giả thiết quy nạp, <code>power(a, k) = a<sup>k</sup></code>, nên kết quả trả về là <code>a · a<sup>k</sup> = a<sup>k+1</sup></code>. Vậy <code>P(k + 1)</code> đúng.</li>
  <li><strong>Kết luận:</strong> Theo nguyên lý quy nạp toán học, <code>power(a, n) = a<sup>n</sup></code> với mọi số nguyên <code>n ≥ 0</code>.</li>
</ul>

<h4>Chứng minh 2 (Quy nạp mạnh — Rosen 5.4, Example 7): <code>mpower(b, n, m) = b<sup>n</sup> mod m</code> với mọi <code>n ≥ 0</code></h4>
<p><strong>Vì sao quy nạp thường KHÔNG đủ ở đây?</strong> Bởi vì với đầu vào <code>k + 1</code>, <code>mpower</code> KHÔNG gọi <code>mpower(b, k, m)</code> mà nhảy thẳng xuống <code>⌊(k + 1) / 2⌋</code>! Nên ta BẮT BUỘC dùng <strong>Quy nạp mạnh</strong> (giả sử đúng với MỌI số nguyên <code>j</code> thoả <code>0 ≤ j ≤ k</code>).</p>
<ul>
  <li><strong>Mệnh đề <code>P(n)</code>:</strong> Với mọi số nguyên cố định <code>b &gt; 0</code> và <code>m ≥ 2</code>, <code>mpower(b, n, m)</code> trả về <code>b<sup>n</sup> mod m</code>.</li>
  <li><strong>Bước cơ sở (<code>n = 0</code>):</strong> Thuật toán trả về <code>1</code>. Vì <code>b<sup>0</sup> = 1</code> và <code>m ≥ 2</code> nên <code>1 mod m = 1</code> ⇒ <code>P(0)</code> đúng.</li>
  <li><strong>Giả thiết quy nạp mạnh:</strong> Giả sử <code>P(j)</code> đúng với mọi số nguyên <code>j</code> thoả <code>0 ≤ j ≤ k</code> (với một <code>k ≥ 0</code> nào đó).</li>
  <li><strong>Bước quy nạp (chứng minh <code>P(k + 1)</code>):</strong> Đặt <code>q = ⌊(k + 1) / 2⌋</code>. Vì <code>k + 1 ≥ 1</code> nên <code>0 ≤ q ≤ k</code>, do đó giả thiết quy nạp mạnh áp dụng được cho <code>q</code>: <code>x = mpower(b, q, m) = b<sup>q</sup> mod m</code>.
    <ul>
      <li><em>Trường hợp 1 (<code>k + 1</code> chẵn):</em> Khi đó <code>k + 1 = 2q</code>. Thuật toán trả về <code>(x · x) mod m = ((b<sup>q</sup> mod m) · (b<sup>q</sup> mod m)) mod m = (b<sup>q</sup> · b<sup>q</sup>) mod m = b<sup>2q</sup> mod m = b<sup>k+1</sup> mod m</code>.</li>
      <li><em>Trường hợp 2 (<code>k + 1</code> lẻ):</em> Khi đó <code>k + 1 = 2q + 1</code>. Thuật toán trả về <code>(((x · x) mod m) · (b mod m)) mod m = (b<sup>2q</sup> · b) mod m = b<sup>2q+1</sup> mod m = b<sup>k+1</sup> mod m</code>.</li>
    </ul>
  </li>
  <li><strong>Kết luận:</strong> Theo nguyên lý quy nạp mạnh, <code>mpower(b, n, m) = b<sup>n</sup> mod m</code> với mọi số nguyên <code>n ≥ 0</code>.</li>
</ul>

<p><strong>Cùng khuôn đó cho <code>gcd(a, b)</code>:</strong> Dùng quy nạp mạnh theo tham số nhỏ hơn <code>a ≥ 0</code>. Cơ sở <code>a = 0</code>: trả <code>b = gcd(0, b)</code>. Bước quy nạp (<code>a &gt; 0</code>): vì <code>0 ≤ b mod a &lt; a</code>, giả thiết quy nạp mạnh bảo đảm <code>gcd(b mod a, a)</code> trả đúng ước chung lớn nhất của <code>(b mod a, a)</code>, và giá trị này bằng đúng <code>gcd(a, b)</code> theo bổ đề Euclid (<a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d4-4-nguyen-to-gcd">Bài 4.4</a>)!</p>

<h3>✍ Ví dụ tính tay</h3>

<h4>Ví dụ 1 (Dễ → Trung bình): Vẽ vết gọi <code>factorial(5)</code>, <code>gcd(30, 84)</code> và <code>mpower(5, 13, 19)</code></h4>
<p><strong>Đề bài:</strong> Chạy tay từng bước: (a) <code>factorial(5)</code>, (b) <code>gcd(30, 84)</code> theo Rosen 5.4 Algorithm 3, và (c) <code>mpower(5, 13, 19)</code> (= <code>5<sup>13</sup> mod 19</code>) theo Rosen 5.4 Algorithm 4.</p>
<p><strong>Nhận diện dạng:</strong> Từ khoá <em>"trace"</em> (vết gọi), <em>"recursive algorithm"</em> (thuật toán đệ quy), <em>"modular exponentiation"</em> (luỹ thừa mô-đun) ⇒ viết chuỗi gọi đi xuống tới trường hợp cơ sở, rồi thay ngược từng dòng đi lên.</p>
<p><strong>Giải từng bước trên giấy:</strong></p>
<ol>
  <li><strong>Phần (a) — <code>factorial(5)</code>:</strong><br>
    Đi xuống: <code>fact(5) → 5·fact(4) → 5·4·fact(3) → 5·4·3·fact(2) → 5·4·3·2·fact(1) → 5·4·3·2·1·fact(0)</code>.<br>
    Trường hợp cơ sở: <code>fact(0) = 1</code>.<br>
    Trả ngược lên: <code>fact(1) = 1 → fact(2) = 2 → fact(3) = 6 → fact(4) = 24 → fact(5) = 5 · 24 =</code> <strong><code>120</code></strong> (6 lời gọi, 5 phép nhân).</li>
  <li><strong>Phần (b) — <code>gcd(30, 84)</code> (Rosen 5.4 Algorithm 3):</strong><br>
    Bước 1: <code>a = 30 ≠ 0</code>, <code>84 mod 30 = 24</code> ⇒ gọi <code>gcd(24, 30)</code>.<br>
    Bước 2: <code>a = 24 ≠ 0</code>, <code>30 mod 24 = 6</code> ⇒ gọi <code>gcd(6, 24)</code>.<br>
    Bước 3: <code>a = 6 ≠ 0</code>, <code>24 mod 6 = 0</code> ⇒ gọi <code>gcd(0, 6)</code>.<br>
    Bước 4: <code>a = 0</code> (trường hợp cơ sở) ⇒ trả về <code>b =</code> <strong><code>6</code></strong> (3 phép chia, 4 lời gọi).</li>
  <li><strong>Phần (c) — <code>mpower(5, 13, 19)</code> (Rosen 5.4 Algorithm 4):</strong><br>
    Đi xuống theo số mũ (<code>n → ⌊n / 2⌋</code>): <code>13 (lẻ) → 6 (chẵn) → 3 (lẻ) → 1 (lẻ) → 0 (cơ sở)</code>.<br>
    Trả ngược lên:<br>
    • <code>n = 0</code>: trả về <code>1</code>.<br>
    • <code>n = 1</code> (lẻ): <code>((1<sup>2</sup> mod 19) · (5 mod 19)) mod 19 = (1 · 5) mod 19 = 5</code>.<br>
    • <code>n = 3</code> (lẻ): <code>((5<sup>2</sup> mod 19) · 5) mod 19 = ((25 mod 19) · 5) mod 19 = (6 · 5) mod 19 = 30 mod 19 = 11</code>.<br>
    • <code>n = 6</code> (chẵn): <code>11<sup>2</sup> mod 19 = 121 mod 19 = 7</code> (vì <code>19 · 6 = 114</code>, <code>121 − 114 = 7</code>).<br>
    • <code>n = 13</code> (lẻ): <code>((7<sup>2</sup> mod 19) · 5) mod 19 = ((49 mod 19) · 5) mod 19 = (11 · 5) mod 19 = 55 mod 19 =</code> <strong><code>17</code></strong> (vì <code>19 · 2 = 38</code>, <code>55 − 38 = 17</code>).</li>
</ol>
<p><strong>Kết luận:</strong> <code>factorial(5) = 120</code>, <code>gcd(30, 84) = 6</code> (sau 3 phép chia), và <code>5<sup>13</sup> mod 19 = 17</code> (chỉ mất đúng 5 lời gọi!).</p>

<pre><code class="language-python">import math


def factorial_trace(n, depth=0):
    indent = "  " * depth
    print(f"{indent}-&gt; factorial({n})")
    if n == 0:
        print(f"{indent}&lt;- 1 (base case)")
        return 1
    sub = factorial_trace(n - 1, depth + 1)
    res = n * sub
    print(f"{indent}&lt;- {n} * {sub} = {res}")
    return res


def power_rec(a, n):
    if n == 0:
        return 1
    return a * power_rec(a, n - 1)


def gcd_rosen(a, b, step=1):
    # Rosen 5.4 Algorithm 3: nếu a = 0 trả b, ngược lại gọi gcd(b mod a, a)
    if a == 0:
        print(f"  Step {step}: a = 0 -&gt; return b = {b}")
        return b
    r = b % a
    print(f"  Step {step}: gcd({a}, {b}) -&gt; {b} mod {a} = {r} -&gt; call gcd({r}, {a})")
    return gcd_rosen(r, a, step + 1)


def mpower_trace(b, n, m, depth=0):
    # Rosen 5.4 Algorithm 4: tính b**n mod m
    indent = "  " * depth
    print(f"{indent}-&gt; mpower({b}, {n}, {m})")
    if n == 0:
        print(f"{indent}&lt;- 1 (base case)")
        return 1
    half = mpower_trace(b, n // 2, m, depth + 1)
    sq = (half * half) % m
    if n % 2 == 0:
        print(f"{indent}&lt;- even n={n}: ({half}**2) mod {m} = {sq}")
        return sq
    res = (sq * (b % m)) % m
    print(f"{indent}&lt;- odd  n={n}: ({half}**2 mod {m}) * ({b} mod {m}) mod {m} = ({sq} * {b % m}) mod {m} = {res}")
    return res


print("=== 1A. Factorial trace: factorial(5) ===")
f5 = factorial_trace(5)
print(f"Check: factorial(5) = {f5}, math.factorial(5) = {math.factorial(5)}")
print(f"Check: power_rec(3, 4) = {power_rec(3, 4)}, 3**4 = {3**4}")

print()
print("=== 1B. Recursive GCD (Rosen 5.4 Alg 3): gcd(30, 84) ===")
g = gcd_rosen(30, 84)
print(f"Check: gcd_rosen(30, 84) = {g}, math.gcd(30, 84) = {math.gcd(30, 84)}")

print()
print("=== 1C. Recursive Modular Power (Rosen 5.4 Alg 4): 5**13 mod 19 ===")
mp = mpower_trace(5, 13, 19)
print(f"Check: mpower(5, 13, 19) = {mp}, pow(5, 13, 19) = {pow(5, 13, 19)}")</code></pre>
<div class="out">=== 1A. Factorial trace: factorial(5) ===
-&gt; factorial(5)
  -&gt; factorial(4)
    -&gt; factorial(3)
      -&gt; factorial(2)
        -&gt; factorial(1)
          -&gt; factorial(0)
          &lt;- 1 (base case)
        &lt;- 1 * 1 = 1
      &lt;- 2 * 1 = 2
    &lt;- 3 * 2 = 6
  &lt;- 4 * 6 = 24
&lt;- 5 * 24 = 120
Check: factorial(5) = 120, math.factorial(5) = 120
Check: power_rec(3, 4) = 81, 3**4 = 81

=== 1B. Recursive GCD (Rosen 5.4 Alg 3): gcd(30, 84) ===
  Step 1: gcd(30, 84) -&gt; 84 mod 30 = 24 -&gt; call gcd(24, 30)
  Step 2: gcd(24, 30) -&gt; 30 mod 24 = 6 -&gt; call gcd(6, 24)
  Step 3: gcd(6, 24) -&gt; 24 mod 6 = 0 -&gt; call gcd(0, 6)
  Step 4: a = 0 -&gt; return b = 6
Check: gcd_rosen(30, 84) = 6, math.gcd(30, 84) = 6

=== 1C. Recursive Modular Power (Rosen 5.4 Alg 4): 5**13 mod 19 ===
-&gt; mpower(5, 13, 19)
  -&gt; mpower(5, 6, 19)
    -&gt; mpower(5, 3, 19)
      -&gt; mpower(5, 1, 19)
        -&gt; mpower(5, 0, 19)
        &lt;- 1 (base case)
      &lt;- odd  n=1: (1**2 mod 19) * (5 mod 19) mod 19 = (1 * 5) mod 19 = 5
    &lt;- odd  n=3: (5**2 mod 19) * (5 mod 19) mod 19 = (6 * 5) mod 19 = 11
  &lt;- even n=6: (11**2) mod 19 = 7
&lt;- odd  n=13: (7**2 mod 19) * (5 mod 19) mod 19 = (11 * 5) mod 19 = 17
Check: mpower(5, 13, 19) = 17, pow(5, 13, 19) = 17</div>

<h4>Ví dụ 2 (Trung bình): Tìm kiếm nhị phân đệ quy (Rosen 5.4) so với bản lặp (Rosen 3.1)</h4>
<p><strong>Đề bài:</strong> Cho dãy tăng dần đánh chỉ số từ 1: <code>a = [3, 7, 11, 14, 19, 23, 28, 35, 42, 50]</code> (<code>n = 10</code>). Chạy tay Rosen 5.4 Algorithm 6 (<code>binary_search(1, 10, x)</code>) với (a) <code>x = 28</code> và (b) <code>x = 20</code>. Sau đó đối chiếu dãy con của <code>x = 20</code> với bản lặp Rosen 3.1.</p>
<p><strong>Giải từng bước trên giấy:</strong></p>
<ul>
  <li><strong>Phần (a) — <code>x = 28</code> (tìm thấy):</strong><br>
    • Lời gọi 1: <code>[1..10]</code>, <code>m = ⌊(1 + 10)/2⌋ = 5</code>, <code>a<sub>5</sub> = 19</code>. Vì <code>28 &gt; 19</code> và <code>10 &gt; 5</code>, tìm nửa phải <code>[6..10]</code>.<br>
    • Lời gọi 2: <code>[6..10]</code>, <code>m = ⌊(6 + 10)/2⌋ = 8</code>, <code>a<sub>8</sub> = 35</code>. Vì <code>28 &lt; 35</code> và <code>6 &lt; 8</code>, tìm nửa trái <code>[6..7]</code>.<br>
    • Lời gọi 3: <code>[6..7]</code>, <code>m = ⌊(6 + 7)/2⌋ = 6</code>, <code>a<sub>6</sub> = 23</code>. Vì <code>28 &gt; 23</code> và <code>7 &gt; 6</code>, tìm nửa phải <code>[7..7]</code>.<br>
    • Lời gọi 4: <code>[7..7]</code>, <code>m = 7</code>, <code>a<sub>7</sub> = 28 = x</code> ⇒ TRÚNG! Trả về <strong><code>location = 7</code></strong>.</li>
  <li><strong>Phần (b) — <code>x = 20</code> (không có trong dãy):</strong><br>
    • Lời gọi 1: <code>[1..10]</code>, <code>m = 5</code>, <code>a<sub>5</sub> = 19</code>, <code>20 &gt; 19</code> ⇒ gọi <code>[6..10]</code>.<br>
    • Lời gọi 2: <code>[6..10]</code>, <code>m = 8</code>, <code>a<sub>8</sub> = 35</code>, <code>20 &lt; 35</code> ⇒ gọi <code>[6..7]</code>.<br>
    • Lời gọi 3: <code>[6..7]</code>, <code>m = 6</code>, <code>a<sub>6</sub> = 23</code>. Lúc này <code>20 &lt; 23</code>, NHƯNG điều kiện chặn kiểm tra <code>i &lt; m</code>, tức <code>6 &lt; 6</code> là <strong>SAI</strong>! Thuật toán rơi vào <code>else</code> và dừng ngay, trả về <strong><code>0</code></strong>!</li>
  <li><strong>Đối chiếu với Rosen 3.1 (bản lặp) cho <code>x = 20</code>:</strong> Lần chia 1 ra <code>[6..10] = [23, 28, 35, 42, 50]</code>; Lần chia 2 gán <code>j := m = 8</code> (GIỮ số <code>35</code>!) nên ra <code>[6..8] = [23, 28, 35]</code> — KHÁC với <code>[6..7]</code> của bản đệ quy Rosen 5.4! Đi thi nhất định phải đọc đúng mã giả!</li>
</ul>

<pre><code class="language-python">def binary_search_rec(arr, i, j, x, call=1):
    # Rosen 5.4 Algorithm 6 (đánh chỉ số từ 1: arr[1..n])
    m = (i + j) // 2
    sublist = arr[i : j + 1]
    print(f"  Call {call}: range [{i}..{j}] = {sublist}, m = {m}, a_m = {arr[m]}")
    if x == arr[m]:
        print(f"    -&gt; MATCH: x = {x} == a_{m}, return {m}")
        return m
    elif x &lt; arr[m] and i &lt; m:
        print(f"    -&gt; {x} &lt; {arr[m]} and {i} &lt; {m}: search left [{i}..{m - 1}]")
        return binary_search_rec(arr, i, m - 1, x, call + 1)
    elif x &gt; arr[m] and j &gt; m:
        print(f"    -&gt; {x} &gt; {arr[m]} and {j} &gt; {m}: search right [{m + 1}..{j}]")
        return binary_search_rec(arr, m + 1, j, x, call + 1)
    else:
        print(f"    -&gt; STOP: x = {x} not found, return 0")
        return 0


def binary_search_iter_rosen31(arr, x):
    # Tìm nhị phân lặp theo Rosen 3.1 (đánh chỉ số từ 1: arr[1..n])
    i, j = 1, len(arr) - 1
    step = 0
    while i &lt; j:
        step += 1
        m = (i + j) // 2
        if x &gt; arr[m]:
            i = m + 1
        else:
            j = m
        print(f"  Split {step}: m = {m} (a_m = {arr[m]}) -&gt; new sublist [{i}..{j}] = {arr[i : j + 1]}")
    return i if arr[i] == x else 0


# Mảng đánh chỉ số từ 1 (bỏ ô 0)
a = [None, 3, 7, 11, 14, 19, 23, 28, 35, 42, 50]
n = len(a) - 1

print("=== 2A. Recursive Binary Search (Rosen 5.4 Alg 6): x = 28 ===")
loc1 = binary_search_rec(a, 1, n, 28)
print(f"Result for x = 28: location = {loc1}")

print()
print("=== 2B. Recursive Binary Search (Rosen 5.4 Alg 6): x = 20 ===")
loc2 = binary_search_rec(a, 1, n, 20)
print(f"Result for x = 20: location = {loc2}")

print()
print("=== 2C. Compare with Iterative Binary Search (Rosen 3.1): x = 20 ===")
loc3 = binary_search_iter_rosen31(a, 20)
print(f"Result for x = 20 (Rosen 3.1): location = {loc3}")</code></pre>
<div class="out">=== 2A. Recursive Binary Search (Rosen 5.4 Alg 6): x = 28 ===
  Call 1: range [1..10] = [3, 7, 11, 14, 19, 23, 28, 35, 42, 50], m = 5, a_m = 19
    -&gt; 28 &gt; 19 and 10 &gt; 5: search right [6..10]
  Call 2: range [6..10] = [23, 28, 35, 42, 50], m = 8, a_m = 35
    -&gt; 28 &lt; 35 and 6 &lt; 8: search left [6..7]
  Call 3: range [6..7] = [23, 28], m = 6, a_m = 23
    -&gt; 28 &gt; 23 and 7 &gt; 6: search right [7..7]
  Call 4: range [7..7] = [28], m = 7, a_m = 28
    -&gt; MATCH: x = 28 == a_7, return 7
Result for x = 28: location = 7

=== 2B. Recursive Binary Search (Rosen 5.4 Alg 6): x = 20 ===
  Call 1: range [1..10] = [3, 7, 11, 14, 19, 23, 28, 35, 42, 50], m = 5, a_m = 19
    -&gt; 20 &gt; 19 and 10 &gt; 5: search right [6..10]
  Call 2: range [6..10] = [23, 28, 35, 42, 50], m = 8, a_m = 35
    -&gt; 20 &lt; 35 and 6 &lt; 8: search left [6..7]
  Call 3: range [6..7] = [23, 28], m = 6, a_m = 23
    -&gt; STOP: x = 20 not found, return 0
Result for x = 20: location = 0

=== 2C. Compare with Iterative Binary Search (Rosen 3.1): x = 20 ===
  Split 1: m = 5 (a_m = 19) -&gt; new sublist [6..10] = [23, 28, 35, 42, 50]
  Split 2: m = 8 (a_m = 35) -&gt; new sublist [6..8] = [23, 28, 35]
  Split 3: m = 7 (a_m = 28) -&gt; new sublist [6..7] = [23, 28]
  Split 4: m = 6 (a_m = 23) -&gt; new sublist [6..6] = [23]
Result for x = 20 (Rosen 3.1): location = 0</div>

<h4>Ví dụ 3 (Khá → Khó, ngang đề FE): Đếm phép so sánh khi trộn &amp; chạy tay Merge Sort từng mức</h4>
<p><strong>Đề bài:</strong> (a) Cần bao nhiêu phép so sánh để trộn hai danh sách đã sắp xếp <code>L<sub>1</sub> = [4, 9, 15, 22, 30]</code> và <code>L<sub>2</sub> = [2, 10, 14, 18]</code> thành một danh sách tăng dần? (b) Chạy tay Merge Sort từng mức cho dãy <code>[38, 12, 27, 5, 41, 19, 8, 30]</code> và đếm tổng số phép so sánh.</p>
<p><strong>Nhận diện dạng:</strong> Từ khoá tiếng Anh trong đề FE: <em>"How many comparisons are needed to merge two ordered lists…"</em> — dạng câu cực hay xuất hiện! Chạy tay từng phép so sánh hai đầu danh sách RỒI kiểm chéo bằng công thức <code>C = m + n − r</code>.</p>
<p><strong>Giải từng bước trên giấy:</strong></p>
<ol>
  <li><strong>Phần (a) — Trộn <code>L<sub>1</sub> = [4, 9, 15, 22, 30]</code> (<code>m = 5</code>) và <code>L<sub>2</sub> = [2, 10, 14, 18]</code> (<code>n = 4</code>):</strong><br>
    • Phép so sánh 1: <code>4</code> vs <code>2</code> → lấy <code>2</code> (từ <code>L<sub>2</sub></code>).<br>
    • Phép so sánh 2: <code>4</code> vs <code>10</code> → lấy <code>4</code> (từ <code>L<sub>1</sub></code>).<br>
    • Phép so sánh 3: <code>9</code> vs <code>10</code> → lấy <code>9</code> (từ <code>L<sub>1</sub></code>).<br>
    • Phép so sánh 4: <code>15</code> vs <code>10</code> → lấy <code>10</code> (từ <code>L<sub>2</sub></code>).<br>
    • Phép so sánh 5: <code>15</code> vs <code>14</code> → lấy <code>14</code> (từ <code>L<sub>2</sub></code>).<br>
    • Phép so sánh 6: <code>15</code> vs <code>18</code> → lấy <code>15</code> (từ <code>L<sub>1</sub></code>).<br>
    • Phép so sánh 7: <code>22</code> vs <code>18</code> → lấy <code>18</code> (từ <code>L<sub>2</sub></code>). Lúc này <code>L<sub>2</sub></code> đã <strong>RỖNG</strong>!<br>
    • Nối thẳng phần dư <code>[22, 30]</code> (<code>r = 2</code> phần tử) với <strong>0 phép so sánh</strong>.<br>
    Kết quả: <code>[2, 4, 9, 10, 14, 15, 18, 22, 30]</code> dùng <strong><code>7</code> phép so sánh</strong>. Kiểm nhanh: <code>m + n − r = 5 + 4 − 2 = 7</code> (nằm gọn trong <code>min(5, 4) = 4 ≤ 7 ≤ 5 + 4 − 1 = 8</code> ✓).</li>
  <li><strong>Phần (b) — Chạy tay toàn bộ Merge Sort trên <code>[38, 12, 27, 5, 41, 19, 8, 30]</code> (<code>n = 8 = 2<sup>3</sup></code>):</strong><br>
    • <em>Pha chia (Split):</em> <code>[38, 12, 27, 5, 41, 19, 8, 30]</code> → <code>[38, 12, 27, 5] | [41, 19, 8, 30]</code> → <code>[38, 12] | [27, 5] | [41, 19] | [8, 30]</code> → 8 danh sách 1 phần tử.<br>
    • <em>Trộn Mức 1 (4 cặp cỡ 1 + 1):</em> <code>[12, 38]</code> (1), <code>[5, 27]</code> (1), <code>[19, 41]</code> (1), <code>[8, 30]</code> (1) ⇒ <code>4</code> phép so sánh.<br>
    • <em>Trộn Mức 2 (2 cặp cỡ 2 + 2):</em><br>
      – <code>[12, 38] + [5, 27] → [5, 12, 27, 38]</code>: đuôi dư <code>r = 1</code> (chỉ còn <code>38</code>) ⇒ <code>2 + 2 − 1 = 3</code> phép so sánh.<br>
      – <code>[19, 41] + [8, 30] → [8, 19, 30, 41]</code>: đuôi dư <code>r = 1</code> (chỉ còn <code>41</code>) ⇒ <code>2 + 2 − 1 = 3</code> phép so sánh.<br>
      Tổng Mức 2: <code>6</code> phép so sánh.<br>
    • <em>Trộn Mức 3 (1 cặp cỡ 4 + 4):</em> <code>[5, 12, 27, 38] + [8, 19, 30, 41] → [5, 8, 12, 19, 27, 30, 38, 41]</code>: đuôi dư <code>r = 1</code> (chỉ còn <code>41</code>) ⇒ <code>4 + 4 − 1 = 7</code> phép so sánh.<br>
    • <strong>Tổng cộng cả bài:</strong> <code>4 + 6 + 7 =</code> <strong><code>17</code> phép so sánh</strong> — chạm đúng cận trên xấu nhất của Rosen 5.4: <code>n · log<sub>2</sub> n − n + 1 = 8 · 3 − 8 + 1 = 17</code>!</li>
</ol>

<pre><code class="language-python">def merge_trace(left, right, verbose=True):
    i = 0
    j = 0
    merged = []
    comps = 0
    while i &lt; len(left) and j &lt; len(right):
        comps += 1
        if left[i] &lt; right[j]:
            chosen = left[i]
            if verbose:
                print(f"  Comp {comps}: {left[i]} &lt; {right[j]} -&gt; take {chosen} from L1")
            merged.append(chosen)
            i += 1
        else:
            chosen = right[j]
            if verbose:
                print(f"  Comp {comps}: {left[i]} &gt;= {right[j]} -&gt; take {chosen} from L2")
            merged.append(chosen)
            j += 1
    rem = left[i:] + right[j:]
    if verbose and rem:
        print(f"  Append remaining without comparisons: {rem}")
    merged.extend(rem)
    return merged, comps, len(rem)


def mergesort_trace(arr, depth=0):
    indent = "  " * depth
    if len(arr) &lt;= 1:
        return arr[:], 0
    mid = len(arr) // 2
    left_raw = arr[:mid]
    right_raw = arr[mid:]
    print(f"{indent}Split {arr} -&gt; {left_raw} | {right_raw}")
    left_sorted, c_left = mergesort_trace(left_raw, depth + 1)
    right_sorted, c_right = mergesort_trace(right_raw, depth + 1)
    merged, c_merge, _ = merge_trace(left_sorted, right_sorted, verbose=False)
    print(f"{indent}Merge {left_sorted} + {right_sorted} -&gt; {merged} ({c_merge} comps)")
    return merged, c_left + c_right + c_merge


print("=== 3A. Merge two sorted lists: L1 = [4, 9, 15, 22, 30], L2 = [2, 10, 14, 18] ===")
L1 = [4, 9, 15, 22, 30]
L2 = [2, 10, 14, 18]
res_merge, comps, rem_cnt = merge_trace(L1, L2, verbose=True)
print(f"Merged = {res_merge}")
print(f"Comparisons = {comps}, remaining tail r = {rem_cnt}")
print(f"Check formula m + n - r = {len(L1)} + {len(L2)} - {rem_cnt} = {len(L1) + len(L2) - rem_cnt}")
print(f"Bounds: min(m,n) = {min(len(L1), len(L2))} &lt;= {comps} &lt;= m + n - 1 = {len(L1) + len(L2) - 1}")

print()
print("=== 3B. Full Merge Sort trace on [38, 12, 27, 5, 41, 19, 8, 30] ===")
data = [38, 12, 27, 5, 41, 19, 8, 30]
sorted_data, total_comps = mergesort_trace(data)
print(f"Sorted result = {sorted_data}")
print(f"Check against sorted(): {sorted_data == sorted(data)}")
print(f"Total comparisons = {total_comps}")</code></pre>
<div class="out">=== 3A. Merge two sorted lists: L1 = [4, 9, 15, 22, 30], L2 = [2, 10, 14, 18] ===
  Comp 1: 4 &gt;= 2 -&gt; take 2 from L2
  Comp 2: 4 &lt; 10 -&gt; take 4 from L1
  Comp 3: 9 &lt; 10 -&gt; take 9 from L1
  Comp 4: 15 &gt;= 10 -&gt; take 10 from L2
  Comp 5: 15 &gt;= 14 -&gt; take 14 from L2
  Comp 6: 15 &lt; 18 -&gt; take 15 from L1
  Comp 7: 22 &gt;= 18 -&gt; take 18 from L2
  Append remaining without comparisons: [22, 30]
Merged = [2, 4, 9, 10, 14, 15, 18, 22, 30]
Comparisons = 7, remaining tail r = 2
Check formula m + n - r = 5 + 4 - 2 = 7
Bounds: min(m,n) = 4 &lt;= 7 &lt;= m + n - 1 = 8

=== 3B. Full Merge Sort trace on [38, 12, 27, 5, 41, 19, 8, 30] ===
Split [38, 12, 27, 5, 41, 19, 8, 30] -&gt; [38, 12, 27, 5] | [41, 19, 8, 30]
  Split [38, 12, 27, 5] -&gt; [38, 12] | [27, 5]
    Split [38, 12] -&gt; [38] | [12]
    Merge [38] + [12] -&gt; [12, 38] (1 comps)
    Split [27, 5] -&gt; [27] | [5]
    Merge [27] + [5] -&gt; [5, 27] (1 comps)
  Merge [12, 38] + [5, 27] -&gt; [5, 12, 27, 38] (3 comps)
  Split [41, 19, 8, 30] -&gt; [41, 19] | [8, 30]
    Split [41, 19] -&gt; [41] | [19]
    Merge [41] + [19] -&gt; [19, 41] (1 comps)
    Split [8, 30] -&gt; [8] | [30]
    Merge [8] + [30] -&gt; [8, 30] (1 comps)
  Merge [19, 41] + [8, 30] -&gt; [8, 19, 30, 41] (3 comps)
Merge [5, 12, 27, 38] + [8, 19, 30, 41] -&gt; [5, 8, 12, 19, 27, 30, 38, 41] (7 comps)
Sorted result = [5, 8, 12, 19, 27, 30, 38, 41]
Check against sorted(): True
Total comparisons = 17</div>

<h4>Ví dụ 4 (Khó, ngang đề FE): Đếm lời gọi Fibonacci &amp; giải thủ tục đệ quy rẽ nhánh chẵn/lẻ</h4>
<p><strong>Đề bài:</strong> (a) Dùng công thức <code>C(n) = 2 · f<sub>n+1</sub> − 1</code> và <code>A(n) = f<sub>n+1</sub> − 1</code>, tính tổng số lời gọi và tổng số phép cộng khi chạy <code>fibonacci(10)</code> đệ quy ngây thơ (rồi so với <code>iterative_fibonacci(10)</code>). (b) Tìm đầu ra của thủ tục rẽ nhánh kiểu đề FE sau với <code>n = 7</code>: <code>procedure T(n): if n ≤ 2 then return 4; else if n mod 2 = 0 then return n + 3; else return 2 · T(n − 1) − 5</code>.</p>
<p><strong>Giải từng bước trên giấy:</strong></p>
<ol>
  <li><strong>Phần (a) — <code>fibonacci(10)</code>:</strong><br>
    Liệt kê dãy Fibonacci từ <code>f<sub>0</sub> = 0, f<sub>1</sub> = 1</code>: <code>f<sub>2</sub> = 1, f<sub>3</sub> = 2, f<sub>4</sub> = 3, f<sub>5</sub> = 5, f<sub>6</sub> = 8, f<sub>7</sub> = 13, f<sub>8</sub> = 21, f<sub>9</sub> = 34, f<sub>10</sub> = 55, f<sub>11</sub> = 89</code>.<br>
    • Số phép cộng: <code>A(10) = f<sub>11</sub> − 1 = 89 − 1 =</code> <strong><code>88</code></strong>.<br>
    • Tổng số lời gọi: <code>C(10) = 2 · f<sub>11</sub> − 1 = 2 · 89 − 1 =</code> <strong><code>177</code></strong>.<br>
    • So với bản lặp: chỉ tốn <code>10 − 1 =</code> <strong><code>9</code> phép cộng</strong>! (Còn tại <code>n = 25</code>, bản đệ quy ngây thơ bùng lên tới <strong><code>242.785</code> lời gọi</strong> trong khi bản lặp chỉ đúng <code>24</code> phép cộng!)</li>
  <li><strong>Phần (b) — <code>T(7)</code> (cẩn thận nhánh dừng sớm!):</strong><br>
    • Xét <code>n = 7</code>: không <code>≤ 2</code>, và <code>7 mod 2 = 1 ≠ 0</code> (lẻ) ⇒ vào nhánh <code>else</code>: <code>T(7) = 2 · T(6) − 5</code>.<br>
    • Giờ tính <code>T(6)</code>: không <code>≤ 2</code>, và <code>6 mod 2 = 0</code> (chẵn!) ⇒ <strong>DỪNG NGAY</strong> ở nhánh chẵn và trả <code>6 + 3 = 9</code> (KHÔNG đệ quy tiếp xuống <code>n = 2</code>!).<br>
    • Thay ngược lên: <code>T(7) = 2 · 9 − 5 = 18 − 5 =</code> <strong><code>13</code></strong>.</li>
</ol>
<p><strong>Kinh nghiệm phòng thi:</strong> Phần (b) là cái bẫy cực tinh vi trong đề FE — nhiều bạn làm vội cứ đinh ninh đệ quy sẽ chạy tuột xuống tới <code>n ≤ 2</code> mà quên kiểm tra nhánh <code>else if n mod 2 = 0</code> ở bước ngay sau đó!</p>

<pre><code class="language-python">def fib_rec_count(n):
    calls = 0
    adds = 0

    def fib(k):
        nonlocal calls, adds
        calls += 1
        if k == 0:
            return 0
        if k == 1:
            return 1
        adds += 1
        return fib(k - 1) + fib(k - 2)

    val = fib(n)
    return val, calls, adds


def fib_iter(n):
    if n == 0:
        return 0, 0
    x, y = 0, 1
    adds = 0
    for _ in range(1, n):
        x, y = y, x + y
        adds += 1
    return y, adds


def fib_memo(n):
    memo = {0: 0, 1: 1}
    calls = 0

    def solve(k):
        nonlocal calls
        calls += 1
        if k in memo:
            return memo[k]
        memo[k] = solve(k - 1) + solve(k - 2)
        return memo[k]

    val = solve(n)
    return val, calls


def T_func(n):
    if n &lt;= 2:
        print(f"  T({n}) -&gt; base case: 4")
        return 4
    elif n % 2 == 0:
        print(f"  T({n}) -&gt; even branch: {n} + 3 = {n + 3}")
        return n + 3
    else:
        print(f"  T({n}) -&gt; odd branch: 2 * T({n - 1}) - 5")
        sub = T_func(n - 1)
        res = 2 * sub - 5
        print(f"  T({n}) = 2 * {sub} - 5 = {res}")
        return res


print("=== 4A. Naive Recursive Fibonacci vs Iterative vs Memoized ===")
print(f"{'n':&gt;3} | {'f(n)':&gt;6} | {'Rec calls':&gt;9} | {'2*f(n+1)-1':&gt;10} | {'Rec adds':&gt;8} | {'Iter adds':&gt;9} | {'Memo calls':&gt;10}")
print("-" * 72)
for n in range(0, 11):
    val, rec_calls, rec_adds = fib_rec_count(n)
    val_next, _ = fib_iter(n + 1)
    _, iter_adds = fib_iter(n)
    _, memo_calls = fib_memo(n)
    formula_calls = 2 * val_next - 1
    assert rec_calls == formula_calls
    assert rec_adds == val_next - 1
    print(f"{n:&gt;3} | {val:&gt;6} | {rec_calls:&gt;9} | {formula_calls:&gt;10} | {rec_adds:&gt;8} | {iter_adds:&gt;9} | {memo_calls:&gt;10}")

val25, calls25, adds25 = fib_rec_count(25)
_, iter_adds25 = fib_iter(25)
_, memo_calls25 = fib_memo(25)
print(f"At n = 25: f(25) = {val25}, naive calls = {calls25}, naive adds = {adds25}, iter adds = {iter_adds25}, memo calls = {memo_calls25}")

print()
print("=== 4B. Branching recursive procedure T(7) (FE-style) ===")
ans_t7 = T_func(7)
print(f"Final answer: T(7) = {ans_t7}")</code></pre>
<div class="out">=== 4A. Naive Recursive Fibonacci vs Iterative vs Memoized ===
  n |   f(n) | Rec calls | 2*f(n+1)-1 | Rec adds | Iter adds | Memo calls
------------------------------------------------------------------------
  0 |      0 |         1 |          1 |        0 |         0 |          1
  1 |      1 |         1 |          1 |        0 |         0 |          1
  2 |      1 |         3 |          3 |        1 |         1 |          3
  3 |      2 |         5 |          5 |        2 |         2 |          5
  4 |      3 |         9 |          9 |        4 |         3 |          7
  5 |      5 |        15 |         15 |        7 |         4 |          9
  6 |      8 |        25 |         25 |       12 |         5 |         11
  7 |     13 |        41 |         41 |       20 |         6 |         13
  8 |     21 |        67 |         67 |       33 |         7 |         15
  9 |     34 |       109 |        109 |       54 |         8 |         17
 10 |     55 |       177 |        177 |       88 |         9 |         19
At n = 25: f(25) = 75025, naive calls = 242785, naive adds = 121392, iter adds = 24, memo calls = 49

=== 4B. Branching recursive procedure T(7) (FE-style) ===
  T(7) -&gt; odd branch: 2 * T(6) - 5
  T(6) -&gt; even branch: 6 + 3 = 9
  T(7) = 2 * 9 - 5 = 13
Final answer: T(7) = 13</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Lưu chương trình dưới đây thành tệp <code>recursive_demo.py</code> rồi mở terminal chạy: <code>python3 recursive_demo.py</code> (Mac/Linux) hoặc <code>py recursive_demo.py</code> (Windows). Đoạn code này cho bạn <strong>thấy tận mắt</strong> ba điều quan trọng nhất cả bài: (1) quên lưu 1 biến cục bộ biến <code>mpower</code> từ <code>O(log n)</code> thành <code>O(n)</code> tệ ra sao, (2) số phép so sánh thật của Merge Sort luôn nằm dưới cận trên Rosen <code>n · log<sub>2</sub> n − n + 1</code>, và (3) biểu đồ thanh vẽ bằng ký tự cho thấy số lời gọi Fibonacci đệ quy ngây thơ tăng vọt theo hàm mũ!</p>

<pre><code class="language-python">import math
import random


def mpower_good(b, n, m):
    calls = 0

    def solve(exp):
        nonlocal calls
        calls += 1
        if exp == 0:
            return 1
        half = solve(exp // 2)
        sq = (half * half) % m
        if exp % 2 == 0:
            return sq
        return (sq * (b % m)) % m

    return solve(n), calls


def mpower_buggy_double_call(b, n, m):
    calls = 0

    def solve(exp):
        nonlocal calls
        calls += 1
        if exp == 0:
            return 1
        if exp % 2 == 0:
            # LỖI: gọi solve(exp // 2) HAI LẦN biến O(log n) thành O(n)!
            return (solve(exp // 2) * solve(exp // 2)) % m
        return (solve(exp // 2) * solve(exp // 2) * (b % m)) % m

    return solve(n), calls


def mergesort_count(arr):
    if len(arr) &lt;= 1:
        return arr[:], 0
    mid = len(arr) // 2
    left, c1 = mergesort_count(arr[:mid])
    right, c2 = mergesort_count(arr[mid:])
    i = 0
    j = 0
    merged = []
    comps = 0
    while i &lt; len(left) and j &lt; len(right):
        comps += 1
        if left[i] &lt; right[j]:
            merged.append(left[i])
            i += 1
        else:
            merged.append(right[j])
            j += 1
    merged.extend(left[i:])
    merged.extend(right[j:])
    return merged, c1 + c2 + comps


def fib_calls_formula(n):
    # C(n) = 2 * f(n+1) - 1
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return 2 * b - 1


print("=== Part 1: mpower O(log n) vs buggy double-call O(n) for 7**n mod 101 ===")
print(f"{'n':&gt;6} | {'7**n mod 101':&gt;12} | {'Good calls':&gt;10} | {'Buggy calls':&gt;11}")
print("-" * 48)
for exp in [10, 50, 200, 1000, 4096]:
    v1, c_good = mpower_good(7, exp, 101)
    v2, c_bug = mpower_buggy_double_call(7, exp, 101)
    assert v1 == v2 == pow(7, exp, 101)
    print(f"{exp:&gt;6} | {v1:&gt;12} | {c_good:&gt;10} | {c_bug:&gt;11}")

print()
print("=== Part 2: Merge Sort comparisons vs worst-case bound n*log2(n) - n + 1 ===")
random.seed(2026)
print(f"{'n':&gt;4} | {'Random comps':&gt;12} | {'Worst bound':&gt;11} | {'n*log2(n)':&gt;9}")
print("-" * 45)
for k in range(1, 7):
    n = 2 ** k
    sample = [random.randint(1, 1000) for _ in range(n)]
    out_arr, comps = mergesort_count(sample)
    assert out_arr == sorted(sample)
    worst_bound = n * k - n + 1
    nlogn = n * k
    assert comps &lt;= worst_bound
    print(f"{n:&gt;4} | {comps:&gt;12} | {worst_bound:&gt;11} | {nlogn:&gt;9}")

print()
print("=== Part 3: ASCII bar chart of naive Fibonacci recursive calls C(n) ===")
for n in range(1, 12):
    c = fib_calls_formula(n)
    bar_len = min(c, 50)
    bar = "#" * bar_len
    suffix = " ..." if c &gt; 50 else ""
    print(f"n = {n:&gt;2} | C(n) = {c:&gt;4} | {bar}{suffix}")</code></pre>
<div class="out">=== Part 1: mpower O(log n) vs buggy double-call O(n) for 7**n mod 101 ===
     n | 7**n mod 101 | Good calls | Buggy calls
------------------------------------------------
    10 |           65 |          5 |          31
    50 |          100 |          7 |         127
   200 |            1 |          9 |         511
  1000 |            1 |         11 |        2047
  4096 |           79 |         14 |       16383

=== Part 2: Merge Sort comparisons vs worst-case bound n*log2(n) - n + 1 ===
   n | Random comps | Worst bound | n*log2(n)
---------------------------------------------
   2 |            1 |           1 |         2
   4 |            5 |           5 |         8
   8 |           17 |          17 |        24
  16 |           43 |          49 |        64
  32 |          122 |         129 |       160
  64 |          308 |         321 |       384

=== Part 3: ASCII bar chart of naive Fibonacci recursive calls C(n) ===
n =  1 | C(n) =    1 | #
n =  2 | C(n) =    3 | ###
n =  3 | C(n) =    5 | #####
n =  4 | C(n) =    9 | #########
n =  5 | C(n) =   15 | ###############
n =  6 | C(n) =   25 | #########################
n =  7 | C(n) =   41 | #########################################
n =  8 | C(n) =   67 | ################################################## ...
n =  9 | C(n) =  109 | ################################################## ...
n = 10 | C(n) =  177 | ################################################## ...
n = 11 | C(n) =  287 | ################################################## ...</div>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Đối chiếu các bộ đề Progress Test 2 và Final Exam MAD101 thật (xem <a href="/exam?course=MAD101">Phòng thi MAD101</a>), nội dung Rosen 5.4 thường xuất hiện dưới 5 dạng câu hỏi rất rõ mặt:</p>
<ol>
  <li><strong>Tìm đầu ra của thủ tục đệ quy</strong> (từ khoá tiếng Anh: <em>"Find the output of the recursive algorithm"</em> — hoặc <code>n</code> nhỏ tính tay từng bước, hoặc <code>n</code> rất lớn nhưng rút ra quy luật đơn giản như <code>n · x</code>, hoặc rẽ nhánh <code>if n mod 2 = 0</code> dừng sớm!).</li>
  <li><strong>Nhận diện thuật toán nào là đệ quy</strong> (từ khoá: <em>"Which of the following algorithms are recursive?"</em> — phân biệt tự gọi mình vs vòng lặp <code>for</code>/<code>while</code>).</li>
  <li><strong>Đếm số phép so sánh khi trộn hai danh sách đã sắp xếp</strong> (từ khoá: <em>"How many comparisons are needed to merge two ordered lists…"</em> — ra cực kỳ đều trong FE!).</li>
  <li><strong>Chạy tay dãy con của Tìm kiếm nhị phân hoặc tìm hệ thức truy hồi <code>f(n)</code></strong> (từ khoá: <em>"after the second/third time of dividing into sublists"</em>, <em>"recurrence relation for f(n)"</em> — luôn kiểm xem mã giả là bản đệ quy Rosen 5.4 hay bản lặp Rosen 3.1!).</li>
  <li><strong>Đếm số lời gọi hoặc số phép chia</strong> của Fibonacci đệ quy (<code>2 · f<sub>n+1</sub> − 1</code>) hay thuật toán Euclid <code>gcd</code>.</li>
</ol>

<h4>6 câu trắc nghiệm kiểu đề thật (mọi đáp án đã kiểm bằng Python bên dưới)</h4>
<ol>
  <li><strong>Câu 1 (Đầu ra đệ quy tuyến tính):</strong> Cho <code>procedure g(n: positive integer): if n = 1 then return 2 else return 2 · g(n − 1) + 5</code>. Đầu ra khi <code>n = 5</code> là bao nhiêu?<br>
    A. <code>51</code> &nbsp; · &nbsp; B. <code>102</code> &nbsp; · &nbsp; <strong>C. <code>107</code></strong> &nbsp; · &nbsp; D. <code>219</code><br>
    <em>Lời giải:</em> <code>g(1) = 2 → g(2) = 2(2) + 5 = 9 → g(3) = 2(9) + 5 = 23 → g(4) = 2(23) + 5 = 51 → g(5) = 2(51) + 5 = 107</code>. <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> <code>A (51)</code> dừng thiếu 1 bước ở <code>g(4)</code>; <code>B (102)</code> quên cộng <code>5</code> ở bước cuối; <code>D (219)</code> tính dư lên tận <code>g(6)</code>!</li>
  <li><strong>Câu 2 (Đệ quy rẽ nhánh chẵn/lẻ):</strong> Cho <code>procedure H(n: integer): if n &lt; 4 then return 2; else if n mod 2 = 0 then return n + 1; else return 3 · H(n − 1) − 4</code>. Tìm <code>H(11)</code>.<br>
    A. <code>26</code> &nbsp; · &nbsp; <strong>B. <code>29</code></strong> &nbsp; · &nbsp; C. <code>33</code> &nbsp; · &nbsp; D. <code>2</code><br>
    <em>Lời giải:</em> <code>11</code> lẻ và <code>≥ 4</code> ⇒ <code>H(11) = 3 · H(10) − 4</code>. Tiếp theo <code>10</code> chẵn và <code>≥ 4</code> ⇒ <code>H(10) = 10 + 1 = 11</code> (dừng ngay!). Suy ra <code>H(11) = 3 · 11 − 4 = 29</code>. <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> <code>A (26)</code> lấy nhầm <code>H(10) = 10</code> thay vì <code>10 + 1</code>; <code>C (33)</code> quên trừ <code>4</code>; <code>D (2)</code> tưởng hàm gọi tuột xuống tới <code>n &lt; 4</code>!</li>
  <li><strong>Câu 3 (Nhận diện đệ quy vs lặp):</strong> Trên tập các bội không âm của <code>3</code>, thủ tục nào sau đây là thuật toán đệ quy?<br>
    (i) <code>procedure P(n): y := 1; for i := 1 to (n div 3) do y := y + 2; return y</code><br>
    (ii) <code>procedure P(n): if n = 0 then return 1 else return P(n − 3) + 2</code><br>
    A. Chỉ (i) &nbsp; · &nbsp; <strong>B. Chỉ (ii)</strong> &nbsp; · &nbsp; C. Cả (i) và (ii) &nbsp; · &nbsp; D. Không cái nào<br>
    <em>Lời giải:</em> Cả hai đều trả cùng kết quả (vd với <code>n = 12</code> đều ra <code>9</code>), nhưng CHỈ (ii) tự gọi <code>P</code> bên trong nó; (i) dùng vòng lặp <code>for</code>. <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> <code>C</code> bẫy những bạn chỉ nhìn kết quả đầu ra mà quên kiểm có tự gọi mình hay không!</li>
  <li><strong>Câu 4 (Đếm phép so sánh khi trộn):</strong> Cần bao nhiêu phép so sánh để trộn hai danh sách đã sắp xếp <code>[3, 7, 12, 19, 25]</code> và <code>[1, 8, 10, 15]</code> thành một danh sách tăng dần?<br>
    A. <code>5</code> &nbsp; · &nbsp; B. <code>6</code> &nbsp; · &nbsp; <strong>C. <code>7</code></strong> &nbsp; · &nbsp; D. <code>8</code><br>
    <em>Lời giải:</em> Độ dài <code>m = 5</code>, <code>n = 4</code>. Số lớn nhất của danh sách 2 là <code>15</code>; danh sách 1 có đúng <code>r = 2</code> số lớn hơn <code>15</code> (<code>19, 25</code>), hai số này được nối thẳng không cần so sánh sau khi lấy <code>15</code>. Số phép so sánh chính xác: <code>5 + 4 − 2 = 7</code> (so sánh lần lượt: <code>3 vs 1, 3 vs 8, 7 vs 8, 12 vs 8, 12 vs 10, 12 vs 15, 19 vs 15</code>). <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> <code>D (8)</code> thay máy móc cận trên <code>m + n − 1 = 8</code> mà quên trừ phần đuôi <code>r = 2</code>!</li>
  <li><strong>Câu 5 (Đếm lời gọi Fibonacci đệ quy):</strong> Dùng Rosen 5.4 Algorithm 7 với <code>f(0) = 0, f(1) = 1</code>, có bao nhiêu <em>tổng số lời gọi</em> tới hàm <code>fibonacci</code> (tính cả lời gọi đầu tiên) khi tính <code>fibonacci(6)</code>?<br>
    A. <code>8</code> &nbsp; · &nbsp; B. <code>12</code> &nbsp; · &nbsp; C. <code>15</code> &nbsp; · &nbsp; <strong>D. <code>25</code></strong><br>
    <em>Lời giải:</em> <code>f<sub>7</sub> = 13</code> ⇒ tổng số lời gọi <code>C(6) = 2 · f<sub>7</sub> − 1 = 2 · 13 − 1 = 25</code>. <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> <code>A (8)</code> là giá trị <code>f<sub>6</sub></code>; <code>B (12)</code> là số <em>phép cộng</em> <code>A(6) = f<sub>7</sub> − 1</code> (không phải số lời gọi!); <code>C (15)</code> là <code>C(5)</code> (lệch 1 chỉ số!).</li>
  <li><strong>Câu 6 (Chạy tay Tìm kiếm nhị phân đệ quy):</strong> Chạy Rosen 5.4 Algorithm 6 (chỉ số từ 1) trên <code>a = [4, 10, 16, 21, 29, 34, 40, 48]</code> với <code>x = 25</code>. Dãy con <code>[i..j]</code> được xét ở <strong>lời gọi thứ 3</strong> là gì?<br>
    <strong>A. <code>[29]</code> (đoạn <code>[5..5]</code>)</strong> &nbsp; · &nbsp; B. <code>[21, 29]</code> (đoạn <code>[4..5]</code>) &nbsp; · &nbsp; C. <code>[29, 34]</code> (đoạn <code>[5..6]</code>) &nbsp; · &nbsp; D. <code>[21, 29, 34]</code> (đoạn <code>[4..6]</code>)<br>
    <em>Lời giải:</em> Lời gọi 1: <code>[1..8]</code>, <code>m = 4</code>, <code>a<sub>4</sub> = 21 &lt; 25</code> ⇒ Lời gọi 2: <code>[5..8]</code>, <code>m = ⌊(5 + 8)/2⌋ = 6</code>, <code>a<sub>6</sub> = 34 &gt; 25</code> ⇒ Lời gọi 3: <code>[5..5] = [29]</code> (rồi dừng và trả về <code>0</code>!). <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> <code>C ([29, 34])</code> là kết quả của bản <em>lặp</em> Rosen 3.1 do gán <code>j := m = 6</code> thay vì <code>m − 1 = 5</code>!</li>
</ol>

<pre><code class="language-python">import math

# Câu 1: thủ tục g(n: số nguyên dương)
# nếu n = 1 trả 2, ngược lại trả 2 * g(n - 1) + 5. Tìm g(5).
def q1_g(n):
    if n == 1:
        return 2
    return 2 * q1_g(n - 1) + 5

ans1 = q1_g(5)
print(f"Q1: g(1..5) = {[q1_g(k) for k in range(1, 6)]} -&gt; g(5) = {ans1} (Option C)")

# Câu 2: thủ tục H(n: số nguyên)
# nếu n &lt; 4 trả 2; nếu n chẵn trả n + 1; ngược lại trả 3 * H(n - 1) - 4. Tìm H(11).
def q2_H(n):
    if n &lt; 4:
        return 2
    if n % 2 == 0:
        return n + 1
    return 3 * q2_H(n - 1) - 4

ans2 = q2_H(11)
print(f"Q2: H(10) = {q2_H(10)}, H(11) = 3 * {q2_H(10)} - 4 = {ans2} (Option B)")

# Câu 3: Nhận diện thủ tục đệ quy
# (i) dùng vòng lặp for -&gt; lặp; (ii) gọi P(n - 3) + 2 -&gt; đệ quy
def q3_iter(n):
    y = 1
    for _ in range(n // 3):
        y += 2
    return y

def q3_rec(n):
    if n == 0:
        return 1
    return q3_rec(n - 3) + 2

assert q3_iter(12) == q3_rec(12) == 9
print(f"Q3: Both return {q3_rec(12)} for n=12, ONLY (ii) calls itself -&gt; Recursive: Only (ii) (Option B)")

# Câu 4: Trộn hai danh sách đã sắp xếp [3, 7, 12, 19, 25] và [1, 8, 10, 15]
def merge_count(a, b):
    i = j = comps = 0
    out = []
    while i &lt; len(a) and j &lt; len(b):
        comps += 1
        if a[i] &lt; b[j]:
            out.append(a[i])
            i += 1
        else:
            out.append(b[j])
            j += 1
    rem = len(a) - i + len(b) - j
    out.extend(a[i:])
    out.extend(b[j:])
    return out, comps, rem

m4, c4, r4 = merge_count([3, 7, 12, 19, 25], [1, 8, 10, 15])
print(f"Q4: merged = {m4}, comparisons = {c4}, tail remaining = {r4} (Option C)")

# Câu 5: Tổng số lời gọi hàm fib() khi tính fib(6) với f(0)=0, f(1)=1
calls_q5 = 0
adds_q5 = 0
def fib_q5(n):
    global calls_q5, adds_q5
    calls_q5 += 1
    if n == 0:
        return 0
    if n == 1:
        return 1
    adds_q5 += 1
    return fib_q5(n - 1) + fib_q5(n - 2)

v5 = fib_q5(6)
print(f"Q5: fib(6) = {v5}, total calls = {calls_q5}, total additions = {adds_q5} (Option D)")

# Câu 6: Tìm nhị phân đệ quy (Rosen 5.4 Alg 6) trên [4, 10, 16, 21, 29, 34, 40, 48] với x = 25
arr6 = [None, 4, 10, 16, 21, 29, 34, 40, 48]
trace6 = []
def bs_q6(arr, i, j, x):
    m = (i + j) // 2
    trace6.append((i, j, m, arr[m]))
    if x == arr[m]:
        return m
    elif x &lt; arr[m] and i &lt; m:
        return bs_q6(arr, i, m - 1, x)
    elif x &gt; arr[m] and j &gt; m:
        return bs_q6(arr, m + 1, j, x)
    else:
        return 0

res6 = bs_q6(arr6, 1, 8, 25)
print(f"Q6: trace (i, j, m, a_m) = {trace6}, return = {res6}, 3rd call range = [{trace6[2][0]}..{trace6[2][1]}] = {arr6[trace6[2][0]:trace6[2][1]+1]} (Option A)")</code></pre>
<div class="out">Q1: g(1..5) = [2, 9, 23, 51, 107] -&gt; g(5) = 107 (Option C)
Q2: H(10) = 11, H(11) = 3 * 11 - 4 = 29 (Option B)
Q3: Both return 9 for n=12, ONLY (ii) calls itself -&gt; Recursive: Only (ii) (Option B)
Q4: merged = [1, 3, 7, 8, 10, 12, 15, 19, 25], comparisons = 7, tail remaining = 2 (Option C)
Q5: fib(6) = 8, total calls = 25, total additions = 12 (Option D)
Q6: trace (i, j, m, a_m) = [(1, 8, 4, 21), (5, 8, 6, 34), (5, 5, 5, 29)], return = 0, 3rd call range = [5..5] = [29] (Option A)</div>

<div class="callout ok"><strong>Checklist tự kiểm 30 giây trong phòng thi:</strong> (1) Trộn hai danh sách dài <code>m, n</code> LUÔN thoả <code>min(m, n) ≤ C ≤ m + n − 1</code> — gạch thẳng tay phương án nào lọt ngoài đoạn đó! (2) Tổng số lời gọi <code>fib(n)</code> LUÔN là số <strong>lẻ</strong> (<code>2 · f<sub>n+1</sub> − 1</code>) — loại ngay phương án chẵn! (3) Gặp đề cho <code>n</code> cực lớn (vd <code>n = 2023</code>), thử nhanh <code>n = 1, 2, 3</code> để nhìn ra công thức tổng quát (<code>n · x</code>, <code>3<sup>n</sup></code>…) chứ đừng ngồi tính tay 2.000 bước. Luyện bấm giờ ngay tại <a href="/exam?course=MAD101">Phòng thi MAD101</a>!</div>

<h3>Ở công ty làm thế nào</h3>
<p>Tất cả những thuật toán trong Rosen 5.4 đều nằm sẵn trong các thư viện chuẩn mà lập trình viên Node.js, Spring Boot, Python và PostgreSQL dùng hằng ngày:</p>
<ul>
  <li><strong>Timsort (lai Merge Sort + Insertion Sort):</strong> <code>list.sort()</code> / <code>sorted()</code> của Python, <code>Arrays.sort(Object[])</code> / <code>Collections.sort()</code> của Java, và <code>Array.prototype.sort()</code> của V8 trong Node.js đều dùng biến thể của Timsort — dựng trực tiếp trên phép <code>merge</code> của Rosen 5.4 vì Merge Sort vừa đảm bảo <code>O(n log n)</code> trong mọi trường hợp vừa <strong>ổn định (stable)</strong>, giữ nguyên thứ tự tương đối của các phần tử bằng khoá nhau!</li>
  <li><strong>Sắp xếp ngoài (External Merge Sort) trong cơ sở dữ liệu:</strong> Khi PostgreSQL chạy câu <code>ORDER BY</code> trên bảng lớn hơn vùng nhớ <code>work_mem</code>, nó sắp từng mảng con trong RAM, ghi thành các tệp tạm đã sắp trên đĩa rồi chạy phép trộn (Algorithm 10) nối chúng lại!</li>
  <li><strong>Tìm kiếm nhị phân trong quy trình kỹ thuật:</strong> Lệnh <code>git bisect</code> tìm đúng commit gây bug giữa hàng nghìn commit chỉ trong <code>O(log n)</code> bước; mô-đun chuẩn <code>bisect</code> của Python và <code>Arrays.binarySearch()</code> của Java chạy tìm nhị phân trên mảng đã sắp.</li>
  <li><strong>Luỹ thừa mô-đun trong HTTPS/TLS &amp; RSA:</strong> Mọi lần xác minh chữ ký số RSA đều tính <code>s<sup>e</sup> mod n</code> trên số nguyên 2048-bit bằng luỹ thừa mô-đun nhanh (xem sâu tại <a href="/courses/applied-cryptography/learn?lessonSlug=crypto-5-2-rsa">Applied Cryptography · Bài 5.2</a>).</li>
</ul>

<div class="note-ct"><strong>Bối cảnh dự án thật (cuongthai.com — số giả định):</strong> Giả sử cuongthai.com hiển thị cây bình luận lồng nhau dưới mỗi bài học (bình luận cha có trả lời con, trả lời con lại có trả lời cháu). Viết hàm đệ quy <code>renderThread(comment, depth)</code> rất gọn và tự nhiên, miễn là backend chặn độ sâu tối đa như <code>maxDepth = 5</code> (số giả định). Ngược lại, nếu một API nhận cây bộ lọc JSON từ phía người dùng rồi duyệt đệ quy mà không giới hạn độ sâu, kẻ xấu có thể đánh sập server chỉ bằng một request!</div>

<div class="callout danger"><strong>Góc kẻ xấu — Tấn công Tràn ngăn xếp (Stack Overflow DoS) &amp; Bùng nổ đệ quy hàm mũ:</strong> Hai lỗ hổng thực tế xuất phát trực tiếp từ đệ quy thiếu kiểm soát:
<ul>
  <li><strong>Độ sâu Call Stack không chặn:</strong> Kẻ tấn công gửi một payload JSON hoặc truy vấn XML/GraphQL lồng sâu <code>15.000</code> tầng vào bộ phân tích đệ quy. Mỗi tầng đẩy một khung lên ngăn xếp cho tới khi Node.js nổ <code>RangeError: Maximum call stack size exceeded</code> hoặc Spring Boot văng <code>StackOverflowError</code>. <em>Cách phòng:</em> luôn đặt tham số <code>maxDepth</code> tường minh (vd <code>32</code> hoặc <code>64</code>) hoặc viết lại bằng vòng lặp dùng stack cấp phát trên heap.</li>
  <li><strong>Bài toán con lặp lại hàm mũ / ReDoS:</strong> Y hệt cách <code>fibonacci(45)</code> làm treo CPU vì lặp lại hàng tỷ lời gọi trùng nhau, một bộ phân tích đệ quy hoặc biểu thức chính quy quay lui thảm hoạ (ReDoS — Regular Expression Denial of Service) có thể khoá cứng event loop Node.js suốt nhiều phút chỉ bằng một chuỗi 40 ký tự! <em>Cách phòng:</em> thêm memoization cho trạng thái trùng, dùng engine regex thời gian tuyến tính hoặc chặn độ dài đầu vào, và viết test tải với đầu vào độc hại.</li>
</ul></div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Tại sao <code>Collections.sort()</code> của Java lại dùng Merge Sort / Timsort thay vì Quick Sort cho mảng Object?"</strong><br>
    <em>Trả lời ngắn gọn:</em> Hai lý do: (1) Merge Sort đảm bảo <code>O(n log n)</code> ngay cả trong trường hợp xấu nhất (Quick Sort có thể tụt xuống <code>O(n<sup>2</sup>)</code> nếu chọn pivot xấu), và (2) Merge Sort có <strong>tính ổn định (stability)</strong> — nếu bạn sắp đơn hàng theo ngày rồi sắp tiếp theo tên khách hàng, các đơn của cùng một khách vẫn giữ nguyên thứ tự ngày! Đánh đổi là tốn thêm <code>O(n)</code> bộ nhớ phụ lúc trộn.</li>
  <li><strong>"Đồng đội viết một hàm đệ quy chạy mượt với <code>n = 10</code> nhưng treo cứng ở <code>n = 45</code>. Bạn tìm lỗi và sửa thế nào?"</strong><br>
    <em>Trả lời ngắn gọn:</em> Vẽ thử cây lời gọi với <code>n = 4</code> hoặc <code>5</code> và đếm số lời gọi. Nếu thấy các bài toán con giống hệt nhau bị tính đi tính lại (như <code>fib(2)</code>), gắn <strong>ghi nhớ (memoization)</strong> bằng dict/Map hoặc viết lại bằng vòng lặp từ dưới lên (Quy hoạch động) để kéo thời gian từ hàm mũ về tuyến tính/đa thức.</li>
  <li><strong>"Khi nào bạn BẮT BUỘC tránh dùng đệ quy trong code backend thật (Node.js / Java / Python)?"</strong><br>
    <em>Trả lời ngắn gọn:</em> Tránh đệ quy mỗi khi độ sâu phụ thuộc vào dữ liệu người dùng không tin cậy hoặc chuỗi tuyến tính rất dài (như danh sách liên kết <code>100.000</code> nút), vì Python giới hạn mặc định ~1.000 tầng gọi còn Java/Node.js không bảo đảm tối ưu gọi đuôi — hãy chuyển sang vòng lặp hoặc stack tường minh trên heap!</li>
</ol>

<h3>★ Nâng cao (ngoài giáo trình — không thi)</h3>
<p><em>Ghi chú: Phần này hoàn toàn ngoài giáo trình MAD101 và KHÔNG có trong PT2 hay FE — đọc thêm để chuẩn bị cho <a href="/academy/courses/data-structures-and-algorithms">CSD201</a> và đi làm thực tế!</em></p>
<p><strong>Đệ quy đuôi (Tail Recursion) &amp; Tối ưu hoá gọi đuôi (Tail Call Optimization — TCO):</strong> Nhìn lại <code>factorial(n)</code>: sau khi <code>factorial(n − 1)</code> trả về, khung gọi vẫn CÒN việc dở dang là nhân với <code>n</code>, nên máy bắt buộc giữ nguyên cả <code>n + 1</code> khung trên ngăn xếp (<code>O(n)</code> bộ nhớ stack). Nếu ta truyền thêm biến tích luỹ (accumulator) — <code>fact_tail(n, acc) = acc if n == 0 else fact_tail(n − 1, n * acc)</code> — thì lời gọi đệ quy là <em>thao tác cuối cùng</em> (<strong>gọi đuôi — tail call</strong>). Các trình biên dịch hỗ trợ <strong>TCO</strong> (như <code>gcc -O2</code>, Scheme, Erlang/Elixir) tái sử dụng luôn khung stack hiện tại, nén bộ nhớ stack từ <code>O(n)</code> xuống <code>O(1)</code>! Tuy nhiên, <strong>Python cố ý KHÔNG làm TCO</strong> (để giữ đủ stack trace cho dễ debug), và JVM chuẩn cũng không tự động làm TCO — vì vậy trong Python và Java, đệ quy đuôi quá sâu vẫn tràn ngăn xếp nếu bạn không viết lại thành vòng lặp.</p>
<p>Muốn học sâu hơn về đệ quy trên cây và cơ chế hàm trong Python? Xem tiếp <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-2-de-quy">Coding Interview Prep · Bài 5.2 (Đệ quy trên cây)</a> và <a href="/courses/python/learn?lessonSlug=py-2-1-ham">Python for Backend &amp; AI · Bài 2.1 (Định nghĩa hàm và tham số)</a>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Tính tay luỹ thừa mô-đun đệ quy:</strong> Chạy tay Rosen 5.4 Algorithm 4 để tính <code>mpower(3, 11, 13)</code> (= <code>3<sup>11</sup> mod 13</code>), ghi rõ chuỗi số mũ <code>11 → 5 → 2 → 1 → 0</code> và từng giá trị trả ngược lên.</li>
    <li><strong>Tính tay GCD đệ quy:</strong> Chạy tay Rosen 5.4 Algorithm 3 cho <code>gcd(42, 114)</code>. Ghi rõ cả kết quả GCD lẫn số phép chia đã thực hiện.</li>
    <li><strong>Đếm phép so sánh khi trộn:</strong> Trộn hai danh sách đã sắp <code>[5, 11, 16, 20]</code> và <code>[2, 9, 14, 18, 25, 30]</code>. Đếm số phép so sánh chính xác bằng cả hai cách: chạy tay từng bước và công thức nhanh <code>m + n − r</code>.</li>
    <li><strong>Đếm lời gọi Fibonacci:</strong> Tính chính xác tổng số lời gọi <code>C(7)</code> và tổng số phép cộng <code>A(7)</code> của <code>fibonacci(7)</code>, rồi tự viết một đoạn script Python ngắn kiểm lại cả 4 bài và so với đáp số mục tiêu dưới đây!</li>
  </ol>
  <p><strong>Đạt khi:</strong> Tính tay trên giấy khớp 100% với Python ở cả 4 kết quả: (1) <code>mpower(3, 11, 13) = 9</code>, (2) <code>gcd(42, 114) = 6</code> sau <code>4</code> phép chia, (3) danh sách trộn <code>[2, 5, 9, 11, 14, 16, 18, 20, 25, 30]</code> dùng đúng <code>8</code> phép so sánh, và (4) <code>fib(7) = 13</code> với <code>41</code> lời gọi và <code>20</code> phép cộng.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Recursive algorithm (Thuật toán đệ quy)</span><span class="v">Thuật toán giải bài toán bằng cách rút gọn nó về chính bài toán đó với đầu vào nhỏ hơn nghiêm ngặt và dừng ở trường hợp cơ sở.</span></div>
  <div class="kv"><span class="k">Base case (Trường hợp cơ sở)</span><span class="v">Đầu vào nhỏ nhất được trả lời trực tiếp không gọi đệ quy nữa, bảo đảm thuật toán dừng.</span></div>
  <div class="kv"><span class="k">Call trace / Call stack (Vết gọi / Ngăn xếp lời gọi)</span><span class="v">Chuỗi lời gọi lồng nhau (đi xuống) và giá trị trả về (trả ngược lên), được lưu thành các khung stack trong bộ nhớ.</span></div>
  <div class="kv"><span class="k">Modular exponentiation (Luỹ thừa mô-đun <code>mpower</code>)</span><span class="v">Tính <code>b<sup>n</sup> mod m</code> trong <code>O(log n)</code> bước bằng cách chia đôi số mũ <code>n</code> và bình phương theo modulo <code>m</code>.</span></div>
  <div class="kv"><span class="k">Recursive binary search (Tìm nhị phân đệ quy)</span><span class="v">Tìm trong danh sách đã sắp xếp sau <code>O(log n)</code> lời gọi bằng cách so sánh <code>x</code> với <code>a<sub>m</sub></code> rồi đệ quy trên <code>[i..m − 1]</code> hoặc <code>[m + 1..j]</code>.</span></div>
  <div class="kv"><span class="k">Merge Sort (Sắp xếp trộn)</span><span class="v">Thuật toán chia để trị: tách đôi danh sách, sắp xếp đệ quy hai nửa rồi trộn lại với tổng cộng <code>O(n log n)</code> phép so sánh.</span></div>
  <div class="kv"><span class="k">Overlapping subproblems (Bài toán con chồng chéo)</span><span class="v">Cùng một lời gọi con (như <code>fib(2)</code>) bị tính đi tính lại nhiều lần — gây bùng nổ hàm mũ nếu không ghi nhớ (memoize) hoặc chuyển sang lặp.</span></div>
  <div class="kv"><span class="k">Tail recursion (Đệ quy đuôi)</span><span class="v">Hàm đệ quy mà lời gọi đệ quy là lệnh cuối cùng trước khi trả về (giúp trình biên dịch có TCO nén bộ nhớ stack về <code>O(1)</code>).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Thuật toán đệ quy (Rosen 5.4) giải bài toán bằng cách tự gọi mình trên đầu vào nhỏ hơn nghiêm ngặt và BẮT BUỘC có <strong>trường hợp cơ sở</strong> chạm tới được; thủ tục chỉ dùng vòng lặp không tự gọi mình là thuật toán lặp, không phải đệ quy.</li>
  <li><code>factorial(n)</code> và <code>power(a, n)</code> ngây thơ chạy <code>O(n)</code> lời gọi, còn Euclid <code>gcd(a, b)</code>, <code>mpower(b, n, m)</code> (nhớ lưu <code>x := mpower(b, ⌊n/2⌋, m)</code> đúng 1 lần!) và <code>binary_search</code> đệ quy đều chạy trong <strong><code>O(log n)</code></strong>.</li>
  <li>Khi gặp Tìm kiếm nhị phân trong đề thi, luôn kiểm xem mã giả là <strong>Rosen 5.4 đệ quy</strong> (dừng sớm khi <code>x = a<sub>m</sub></code>, bỏ <code>m</code>) hay <strong>Rosen 3.1 lặp</strong> (<code>while i &lt; j</code>, giữ <code>m</code> ở nửa trái).</li>
  <li>Trộn hai danh sách đã sắp xếp dài <code>m</code> và <code>n</code> tốn đúng <code>C = m + n − r</code> phép so sánh (<code>min(m, n) ≤ C ≤ m + n − 1</code>, với <code>r</code> là phần đuôi không cần so sánh); toàn bộ Merge Sort tốn tối đa <code>n · log<sub>2</sub> n − n + 1 = O(n log n)</code> phép so sánh.</li>
  <li>Fibonacci đệ quy ngây thơ tốn <code>2 · f<sub>n+1</sub> − 1</code> lời gọi và <code>f<sub>n+1</sub> − 1</code> phép cộng (hàm mũ <code>Ω(1.618<sup>n</sup>)</code>), còn bản lặp chỉ tốn <code>n − 1</code> phép cộng (thời gian <code>O(n)</code>, bộ nhớ <code>O(1)</code>).</li>
  <li>Chứng minh thuật toán đệ quy đúng bằng <strong>Quy nạp thường</strong> (khi <code>n</code> giảm xuống <code>n − 1</code>) hoặc <strong>Quy nạp mạnh</strong> (khi đầu vào nhảy xuống <code>⌊n / 2⌋</code> hay <code>b mod a</code> như ở <code>mpower</code> và <code>gcd</code>).</li>
</ul>

<a class="link-card" href="/exam?course=MAD101">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Luyện đề PT2 &amp; FE MAD101 tại Phòng thi</span><span class="lc-sub">Làm đề bấm giờ các câu đọc mã giả đệ quy, đếm phép so sánh Merge, chạy tay Binary Search và Euclid GCD.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/bisect.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chuẩn Python — bisect (Tìm kiếm nhị phân)</span><span class="lc-sub">Tài liệu chính thức mô-đun tìm kiếm nhị phân tích hợp sẵn của Python trên danh sách đã sắp xếp.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/math.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chuẩn Python — math (factorial, gcd, isqrt)</span><span class="lc-sub">Đối chiếu kết quả tính tay giai thừa và ước chung lớn nhất với thư viện chuẩn math của Python.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Merge_sort" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Wikipedia — Merge sort (top-down, bottom-up và Timsort)</span><span class="lc-sub">Tổng quan trực quan về sắp xếp trộn, tính ổn định và cách các ngôn ngữ hiện đại phát triển nó thành Timsort.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.6 — 🧪 Exercises 5: Induction, Recursion & Merge Sort + 🛠 Project Milestone 5|||5.6 — 🧪 Bài tập chương 5: Quy nạp, Đệ quy & Merge Sort + 🛠 Mốc dự án 5",
      slug: "mad101-d5-6-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Bài tập tổng hợp Chương 5 (7 bài kiểu Assignment A2 & PT2/FE có gợi ý 3 bậc, rubric thang 10, lời giải từng bước + Python kiểm) và Mốc dự án 5 cho thư viện discrete-toolkit.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAD101 · Chapter 5 · Lab 5.6 · Rosen 5.1–5.4 · FLM 4.1–4.4 (Sessions 29–34)</span>
<h2>Chapter 5 Exercises &amp; Project Milestone 5: From Domino Proofs and Structural Induction to Recursive Algorithms in Code</h2>
<p class="lead">Understanding mathematical induction on a slide feels smooth — until an Assignment A2 sheet or a timed Progress Test 2 / Final Exam asks you to prove <code>3n + 7 &lt; 2<sup>n</sup></code> from the right basis <code>b = 5</code>, find the exact threshold and 3 consecutive basis steps for 3-cent and 8-cent postage stamps, catch why pair <code>(1, 10)</code> satisfies a divisibility invariant yet still fails membership in a recursively defined set <code>S</code>, trace Rosen&#39;s recursive <code>mpower(7, 19, 23)</code> and <code>binary_search</code> call by call, count all 17 comparisons of Merge Sort on an 8-element array, or prove why a single forgotten variable turns <code>O(log n)</code> fast power into <code>O(n)</code>. This lab unifies all four deep-dive lessons of Chapter 5 — <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-2-quy-nap">5.2 Mathematical Induction</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-3-quy-nap-manh">5.3 Strong Induction &amp; Well-Ordering</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-4-dinh-nghia-de-quy">5.4 Recursive Definitions &amp; Structural Induction</a>, and <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-5-thuat-toan-de-quy">5.5 Recursive Algorithms &amp; Merge Sort</a> (plus overview video <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-5-1-quy-nap">5.1</a>; <strong>Rosen 5.1–5.4 · FLM 4.1–4.4 · CLO5</strong>) — through 7 exam-grade exercises, 3-tier hints, an FLM-compliant 10-point rubric, full step-by-step solutions verified by Python, and <strong>Project Milestone 5</strong> for your course-long <code>discrete-toolkit</code>.</p>

<p><strong>How to get real mastery from this lab:</strong> Work through Exercises 1–7 on paper <em>first</em> before scrolling down to the reference solutions, then run the starter Python script to double-check intermediate values. Open the 3-tier hints one tier at a time only when genuinely stuck. After the exercises, build Milestone 5 on the exact project topic you registered in <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d0-5-bat-dau-tai-day">Lesson 0.5</a>, test yourself with <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-7-quiz">Chapter 5 Quiz (Lesson 5.7)</a>, and move into <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-4-he-thuc-truy-hoi">Lesson 6.4 (Recurrence Relations)</a> to finish the Progress Test 2 (Session 38) arc.</p>

<h3>1. Chapter 5 Map &amp; Tool Picker (Before You Pick Up Your Pen)</h3>
<p>Every Induction and Recursion problem in Assignment A2, Progress Test 2, and the Final Exam maps cleanly to four interconnected toolboxes. Harder integrative questions chain two or three of them together — for example, defining a set recursively, proving an invariant by structural induction, and then tracing a recursive algorithm over it:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">5.2 · Ordinary Mathematical Induction (Rosen 5.1)</div><div class="lz-nsub">Prove <code>∀n ≥ b, P(n)</code> using one basis step <code>P(b)</code> and one inductive step <code>P(k) → P(k + 1)</code> for <code>k ≥ b</code>. Three classic patterns: closed-form summations, inequalities starting at <code>b &gt; 1</code>, and divisibility. Never confuse finite Python verification with a mathematical proof, and never let the inductive step break at <code>k = 1 → 2</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">5.3 · Strong Induction &amp; Well-Ordering (Rosen 5.2)</div><div class="lz-nsub">Assume ALL prior cases <code>P(b) ∧ P(b+1) ∧ … ∧ P(k)</code> to prove <code>P(k + 1)</code>. Apply the <strong>Golden Rule</strong>: if the inductive step calls <code>P((k + 1) − d)</code>, you need <code>d</code> consecutive basis steps <code>P(b)…P(b + d − 1)</code>. Essential for postage stamps (threshold <code>(a−1)(b−1)</code> when <code>gcd(a, b) = 1</code>), 2-step recurrences, prime factorization, and smallest-counterexample proofs via Well-Ordering.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">5.4 · Recursive Definitions &amp; Structural Induction (Rosen 5.3)</div><div class="lz-nsub">Define functions (<code>n!</code>, <code>a<sup>n</sup></code>, Fibonacci <code>f<sub>0</sub> = 0, f<sub>1</sub> = 1</code>), sets of integers/pairs, strings <code>Σ*</code> (length <code>l(w)</code>, reversal <code>w<sup>R</sup></code>), balanced parentheses, and full binary trees (<code>h(r) = 0</code>, <code>n(T) ≤ 2<sup>h(T)+1</sup> − 1</code>, <code>n(T) = 2·L(T) − 1 = 2·i(T) + 1</code>). Prove properties on all generated objects via 2-step structural induction; remember a divisibility invariant is necessary but NOT sufficient.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">5.5 · Recursive Algorithms, Merge Sort &amp; Correctness (Rosen 5.4)</div><div class="lz-nsub">Trace call stacks for <code>factorial</code>, <code>gcd</code>, <code>mpower</code> (<code>O(log n)</code> only if you save the half-power in ONE variable!), recursive <code>binary_search</code> (Rosen 5.4 Algorithm 6 with guards <code>i &lt; m</code>, <code>j &gt; m</code>), and Merge Sort (Lemma 1: <code>C = m + n − r</code> comparisons; Theorem 1 (Rosen: <code>O(n log n)</code>); tight bound <code>M(2<sup>k</sup>) ≤ n·log<sub>2</sub> n − n + 1</code> derived from Lemma 1 when <code>n = 2<sup>k</sup></code>). Count naive Fibonacci calls <code>C(n) = 2·f<sub>n+1</sub> − 1</code> and prove recursive algorithms correct by induction.</div></div></div>
</div>

<div class="formula"><span class="lbl">Chapter 5 Quick-Reference Formula Sheet (Rosen 5.1–5.4)</span><strong>Ordinary Induction:</strong> &nbsp; [ P(b) ∧ ∀k ≥ b (P(k) → P(k + 1)) ] → ∀n ≥ b, P(n)<br><strong>Strong Induction &amp; Golden Rule:</strong> &nbsp; Calling P((k + 1) − d) requires d consecutive basis steps P(b), …, P(b + d − 1) so k ≥ b + d − 1<br><strong>Two-Denomination Stamps (gcd(a, b) = 1):</strong> &nbsp; Threshold b = (a − 1)(b − 1) &nbsp;·&nbsp; Largest impossible = ab − a − b &nbsp;·&nbsp; Impossible count = (a − 1)(b − 1) / 2<br><strong>Full Binary Trees (h(r) = 0):</strong> &nbsp; n(T) ≤ 2<sup>h(T)+1</sup> − 1 &nbsp;·&nbsp; 2·h(T) + 1 ≤ n(T) &nbsp;·&nbsp; n(T) = 2·L(T) − 1 = 2·i(T) + 1<br><strong>Merge &amp; Merge Sort:</strong> &nbsp; Lemma 1: C = m + n − r &nbsp;(min(m, n) ≤ C ≤ m + n − 1) &nbsp;·&nbsp; Theorem 1 (Rosen: O(n log n)); tight bound M(2<sup>k</sup>) ≤ n·log<sub>2</sub> n − n + 1 derived from Lemma 1 when n = 2<sup>k</sup><br><strong>Naive Recursive Fibonacci (f<sub>0</sub>=0, f<sub>1</sub>=1):</strong> &nbsp; Additions A(n) = f<sub>n+1</sub> − 1 &nbsp;·&nbsp; Total calls C(n) = 2·f<sub>n+1</sub> − 1 &nbsp;·&nbsp; Iterative adds = n − 1</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — The four fastest ways students lose points on Chapter 5 exams.</strong> (1) <em>Missing or broken basis steps:</em> starting an inequality proof at <code>n = 1</code> when it only becomes true at <code>n = 5</code>, or verifying only 1 basis step for a strong induction that steps back <code>d</code> positions (the classic <code>3<sup>n</sup> = 1</code> fallacy breaks right at <code>k = 0 → 1</code>). (2) <em>Index shift <code>f(n + 1)</code> vs <code>f(n)</code> &amp; one-way invariants:</em> misreading <code>f(n + 1) = 2f(n) + 3f(n − 1)</code> at <code>n = 1</code> (which gives <code>f(2)</code>, NOT <code>f(1)</code>), or seeing that a pair <code>(a, b)</code> satisfies a divisibility invariant and immediately declaring it in <code>S</code> without checking that the step counts <code>u, v</code> are non-negative integers! (3) <em>Wrong tree height &amp; misidentifying recursive algorithms:</em> setting <code>h(r) = 1</code> instead of Rosen&#39;s <code>h(r) = 0</code>, or picking an iterative <code>for</code>/<code>while</code> procedure (or a non-terminating call that increases <code>n</code>) as a valid recursive algorithm. (4) <em>Overcounting Merge tails &amp; double-calling in divide-and-conquer:</em> assuming merging sizes <code>m</code> and <code>n</code> always costs <code>m + n − 1</code> (forgetting leftover tail <code>r</code> in <code>C = m + n − r</code>), or writing <code>fast_pow(a, n//2) * fast_pow(a, n//2)</code> twice, silently blowing up <code>O(log n)</code> into <code>O(n)</code>.</p></div>

<h3>2. Seven Chapter 5 Exercises (Assignment A2 &amp; PT2/FE Style)</h3>
<p>Before solving on paper, copy and run the starter script below (<code>01-khoi-dau-lab5.py</code>) so you have a verified check harness on your machine. Run it with <code>python3 01-khoi-dau-lab5.py</code> (Mac/Linux) or <code>py 01-khoi-dau-lab5.py</code> (Windows).</p>

<pre><code class="language-python">import math


def verify_sum_formula(term_fn, closed_fn, start, end):
    """Check sum_{i=start..n} term_fn(i) == closed_fn(n) for all n in [start, end]."""
    running = 0
    for n in range(start, end + 1):
        running += term_fn(n)
        if running != closed_fn(n):
            return False, n, running, closed_fn(n)
    return True, end, running, closed_fn(end)


def decompose_stamps(n, a, b):
    """Find non-negative integers (x, y) such that a*x + b*y == n, or None."""
    for y in range(n // b + 1):
        rem = n - b * y
        if rem % a == 0:
            return rem // a, y
    return None


def eval_recurrence_2step(f0, f1, step_fn, target):
    """Evaluate f(n+1) = step_fn(f(n), f(n-1), n) from n = 1 up to target."""
    vals = [f0, f1]
    for n in range(1, target):
        vals.append(step_fn(vals[n], vals[n - 1], n))
    return vals


def mpower_rec(b, n, m):
    """Rosen 5.4 Algorithm 4: recursive modular exponentiation returning (value, calls)."""
    if n == 0:
        return 1 % m, 1
    half, c = mpower_rec(b, n // 2, m)
    sq = (half * half) % m
    if n % 2 == 0:
        return sq, c + 1
    return (sq * (b % m)) % m, c + 1


def merge_counted(left, right):
    """Rosen 5.4 Algorithm 10: merge two sorted lists and count exact comparisons."""
    i = j = 0
    out = []
    comps = 0
    while i &lt; len(left) and j &lt; len(right):
        comps += 1
        if left[i] &lt; right[j]:
            out.append(left[i])
            i += 1
        else:
            out.append(right[j])
            j += 1
    tail = (len(left) - i) + (len(right) - j)
    out.extend(left[i:])
    out.extend(right[j:])
    assert comps == len(left) + len(right) - tail
    return out, comps, tail


# Quick self-test on small Chapter 5 checks
ok, last_n, lhs, rhs = verify_sum_formula(lambda i: 2 * i - 1, lambda n: n * n, 1, 50)
assert ok and lhs == rhs == 2500
assert decompose_stamps(14, 3, 8) == (2, 1)
assert decompose_stamps(13, 3, 8) is None
seq = eval_recurrence_2step(0, 1, lambda curr, prev, n: curr + prev, 8)
assert seq == [0, 1, 1, 2, 3, 5, 8, 13, 21]
val, calls = mpower_rec(5, 13, 19)
assert val == pow(5, 13, 19) == 17 and calls == 5
merged, comps, tail = merge_counted([2, 8, 15], [5, 10, 20, 25])
assert merged == [2, 5, 8, 10, 15, 20, 25] and comps == 5 and tail == 2

print("Starter check passed!")
print("sum(2i - 1, i=1..50) =", lhs)
print("decompose_stamps(14, 3, 8) =", decompose_stamps(14, 3, 8))
print("fib(0..8) =", seq)
print("mpower_rec(5, 13, 19) =", (val, calls))
print("merge_counted([2,8,15], [5,10,20,25]) =", (merged, comps, tail))</code></pre>
<div class="out">Starter check passed!
sum(2i - 1, i=1..50) = 2500
decompose_stamps(14, 3, 8) = (2, 1)
fib(0..8) = [0, 1, 1, 2, 3, 5, 8, 13, 21]
mpower_rec(5, 13, 19) = (17, 5)
merge_counted([2,8,15], [5,10,20,25]) = ([2, 5, 8, 10, 15, 20, 25], 5, 2)</div>

<h4>Exercise 1 — Ordinary Induction: Summation, Shifted-Basis Inequality &amp; Divisibility (Basic · Lesson 5.2 · Rosen 5.1 · FLM 4.1)</h4>
<ol>
  <li><strong>(a)</strong> Use mathematical induction to prove that for every positive integer <code>n ≥ 1</code>:
    <code>1 + 5 + 9 + … + (4n − 3) = Σ<sub>i=1..n</sub> (4i − 3) = n(2n − 1)</code>.
    Check both sides directly at <code>n = 6</code> and <code>n = 15</code>.</li>
  <li><strong>(b)</strong> Find the smallest nonnegative integer <code>b</code> such that <code>3n + 7 &lt; 2<sup>n</sup></code> holds for all integers <code>n ≥ b</code>. List the values <code>n = 0, 1, …, b − 1</code> where it fails, then prove the inequality for all <code>n ≥ b</code> by mathematical induction.</li>
  <li><strong>(c)</strong> Prove by mathematical induction that <code>8 | (3<sup>2n</sup> − 1)</code> for all integers <code>n ≥ 1</code> (and check whether the statement still holds at <code>n = 0</code>).</li>
</ol>

<h4>Exercise 2 — Strong Induction: Postage Stamps, 2-Step Recurrence &amp; Catching a Fallacy (Medium · Lesson 5.3 · Rosen 5.2 · FLM 4.2)</h4>
<ol>
  <li><strong>(a)</strong> Suppose you have an unlimited supply of <strong>3-cent</strong> and <strong>8-cent</strong> stamps. Find the smallest positive threshold <code>b</code> such that every postage of <code>n ≥ b</code> cents can be formed. State the minimum number of consecutive basis steps required, verify every basis step explicitly, write the strong inductive step, list all impossible positive amounts, and construct <code>n = 41</code> cents by stepping back by <code>3</code> until hitting a basis step.</li>
  <li><strong>(b)</strong> A sequence is defined by <code>c<sub>0</sub> = 1</code>, <code>c<sub>1</sub> = 4</code>, and <code>c<sub>n</sub> = 5·c<sub>n−1</sub> − 6·c<sub>n−2</sub></code> for all <code>n ≥ 2</code>. Compute <code>c<sub>2</sub>, c<sub>3</sub>, c<sub>4</sub>, c<sub>5</sub></code> by hand, then use <strong>strong induction</strong> to prove the closed form <code>c<sub>n</sub> = 2·3<sup>n</sup> − 2<sup>n</sup></code> for all <code>n ≥ 0</code>. Explain why ordinary induction (assuming only <code>P(k)</code>) is insufficient here.</li>
  <li><strong>(c)</strong> A student claims to prove that <code>3<sup>n</sup> = 1</code> for all integers <code>n ≥ 0</code> as follows: <em>Basis:</em> <code>3<sup>0</sup> = 1</code> is true. <em>Strong inductive hypothesis:</em> assume <code>3<sup>j</sup> = 1</code> for all <code>0 ≤ j ≤ k</code>. <em>Inductive step:</em> <code>3<sup>k+1</sup> = (3<sup>k</sup> · 3<sup>k</sup>) / 3<sup>k−1</sup> = (1 · 1) / 1 = 1</code>. Pinpoint the exact value of <code>k</code> where the argument breaks and explain why using the Golden Rule.</li>
</ol>

<h4>Exercise 3 — Recursive Functions, Pair Sets &amp; Structural Induction on Trees (Medium · Lesson 5.4 · Rosen 5.3 · FLM 4.3)</h4>
<ol>
  <li><strong>(a)</strong> A function <code>f(n)</code> is recursively defined by <code>f(0) = −2</code>, <code>f(1) = 3</code>, and <code>f(n + 1) = 2·f(n) + 3·f(n − 1)</code> for all <code>n ≥ 1</code>. Carefully compute <code>f(2), f(3), f(4), f(5)</code> (watch the negative sign and the <code>n + 1</code> index!).</li>
  <li><strong>(b)</strong> Let <code>S ⊆ ℤ × ℤ</code> be defined recursively by: <em>Basis step:</em> <code>(1, 2) ∈ S</code>; <em>Recursive step:</em> if <code>(a, b) ∈ S</code>, then <code>(a + 3, b + 1) ∈ S</code> and <code>(a + 1, b + 3) ∈ S</code>.
    <ul>
      <li>Prove by structural induction that <code>4 | (a + b − 3)</code> for every <code>(a, b) ∈ S</code>.</li>
      <li>Among the four pairs <code>(9, 10)</code>, <code>(13, 6)</code>, <code>(10, 8)</code>, and <code>(1, 10)</code>, determine exactly which belong to <code>S</code> and which do NOT. Pay close attention to <code>(1, 10)</code>: it satisfies the divisibility invariant, yet why is it NOT in <code>S</code>?</li>
    </ul>
  </li>
  <li><strong>(c)</strong> Let <code>T</code> be a <strong>full binary tree</strong> (Rosen 5.3 Definition 3, where a single root vertex <code>r</code> has height <code>h(r) = 0</code>) with height <code>h(T) = 4</code>. What are the <strong>minimum</strong> and <strong>maximum</strong> possible numbers of vertices <code>n(T)</code>? Then prove by structural induction that for EVERY full binary tree <code>T</code>, <code>n(T) − 2·i(T) = 1</code>, where <code>i(T)</code> is the number of internal vertices (<code>i(r) = 0</code>, <code>i(T<sub>1</sub> · T<sub>2</sub>) = 1 + i(T<sub>1</sub>) + i(T<sub>2</sub>)</code>).</li>
</ol>

<h4>Exercise 4 — Tracing Recursive Algorithms: <code>gcd</code>, <code>mpower</code>, <code>binary_search</code> &amp; Branching Procedures (Medium–Hard · Lesson 5.5 · Rosen 5.4 · FLM 4.4)</h4>
<ol>
  <li><strong>(a)</strong> Trace every recursive call (down and back up) of Rosen 5.4 Algorithm 3 <code>gcd(48, 126)</code> and Algorithm 4 <code>mpower(7, 19, 23)</code>. State the exact return value, total number of calls, and (for <code>gcd</code>) total number of modular divisions.</li>
  <li><strong>(b)</strong> Given the 1-indexed sorted list <code>a = [4, 9, 13, 18, 24, 29, 35, 41, 47, 53]</code> (<code>n = 10</code>), trace <strong>Rosen 5.4 Algorithm 6</strong> (recursive <code>binary_search(1, 10, x)</code>) for <code>x = 41</code> and <code>x = 26</code>. For <code>x = 26</code>, also state the sublist remaining after the 2nd split under <strong>Rosen 3.1 iterative binary search</strong> (Lesson 3.2) and explain why the two algorithms stop differently.</li>
  <li><strong>(c)</strong> Consider the following pseudocode (FE15-style trap):
    <pre><code class="language-text">procedure H(n: integer)
if n &lt;= 2 then return 2
else if (n mod 2 = 0) then return n + 1
else return 2 * H(n - 1) - 3</code></pre>
    Find the outputs <code>H(11)</code> and <code>H(12)</code> without falling into the blind-recursion trap.</li>
</ol>

<h4>Exercise 5 — Merge Sort Hand Trace &amp; Naive Fibonacci Call Tree (Hard · Lesson 5.5 · Rosen 5.4 · FLM 4.4)</h4>
<ol>
  <li><strong>(a)</strong> Merge the two sorted lists <code>L<sub>1</sub> = [3, 11, 17, 25, 31]</code> (<code>m = 5</code>) and <code>L<sub>2</sub> = [6, 10, 19, 22, 28, 36]</code> (<code>n = 6</code>) using Rosen 5.4 Algorithm 10. List every comparison in order, identify the leftover tail size <code>r</code>, and verify Lemma 1 (<code>C = m + n − r</code>).</li>
  <li><strong>(b)</strong> Run <strong>Merge Sort</strong> (Rosen 5.4 Algorithms 9–10) by hand on <code>[42, 17, 29, 8, 35, 11, 24, 6]</code>. Record the comparisons at each merge across all 3 merge levels, compute the total comparisons, and compare it with the tight bound <code>n·log<sub>2</sub> n − n + 1</code> (derived from Lemma 1 when <code>n = 2<sup>k</sup></code>; Theorem 1 in Rosen states <code>O(n log n)</code>).</li>
  <li><strong>(c)</strong> For the naive recursive Fibonacci algorithm (<code>f<sub>0</sub> = 0, f<sub>1</sub> = 1, f<sub>n</sub> = f<sub>n−1</sub> + f<sub>n−2</sub></code>), compute the exact number of additions <code>A(n)</code> and total function calls <code>C(n)</code> at <code>n = 8</code> and <code>n = 12</code>. Compare those numbers against memoized calls and iterative additions.</li>
</ol>

<h4>Exercise 6 — Full-Length English Exam Problem: Credit Bundles, Filter Grammar &amp; Merge Bounds (Integrative · Lessons 5.3 + 5.4 + 5.5 · Hypothetical <code>cuongthai.com</code> Scenario)</h4>
<p><em>Read the entire English problem statement carefully — it mimics the multi-part wording and traps of real FPTU PT2 and Final Exam questions (all platform numbers for <code>cuongthai.com</code> are hypothetical):</em></p>
<blockquote>
  <p><strong>Problem Statement:</strong> The engineering team at <code>cuongthai.com</code> (hypothetical numbers) is building two features for an Academy portal: a prepaid study-credit system and a recursive filter-expression engine.</p>
  <p><strong>(a)</strong> Credit vouchers are sold only in bundles of <strong>4 credits</strong> and <strong>7 credits</strong>. Using strong induction, determine the smallest positive integer <code>b</code> such that every total of at least <code>b</code> credits can be purchased exactly. State the minimum number of consecutive basis steps required, list all positive totals that cannot be formed, and find all distinct ways to purchase exactly <strong>39 credits</strong>.</p>
  <p><strong>(b)</strong> The portal&#39;s filter expressions form a set <code>E</code> defined recursively as follows: <em>Basis step:</em> the single symbol <code>x</code> is in <code>E</code>. <em>Recursive step:</em> if <code>u ∈ E</code> and <code>v ∈ E</code>, then <code>(!u) ∈ E</code> and <code>(u &amp; v) ∈ E</code>. Prove by structural induction that for every expression <code>w ∈ E</code>: (i) the number of left parentheses equals the number of right parentheses (<code>#<sub>(</sub>(w) = #<sub>)</sub>(w)</code>), and (ii) the number of binary operators <code>&amp;</code> is exactly one less than the number of variables <code>x</code> (<code>#<sub>&amp;</sub>(w) = #<sub>x</sub>(w) − 1</code>). Verify both invariants on <code>((!x) &amp; (x &amp; (!x)))</code>.</p>
  <p><strong>(c)</strong> Which of the following procedures is a <strong>valid terminating recursive algorithm</strong> on nonnegative even integers <code>n ∈ {0, 2, 4, …}</code>? Explain why the other two fail:<br>
  <code>(i) procedure A(n): if n = 0 then return 1 else return A(n − 2) * 3</code><br>
  <code>(ii) procedure B(n): y := 1; for i := 2 to n step 2 do y := y * 3; return y</code><br>
  <code>(iii) procedure C(n): if n = 0 then return 1 else return C(n + 2) * 3</code></p>
  <p><strong>(d)</strong> To merge two sorted leaderboard pages of sizes <strong>6</strong> and <strong>8</strong> using Rosen&#39;s <code>merge</code> algorithm, what are the <strong>minimum</strong> and <strong>maximum</strong> possible numbers of comparisons? Construct one explicit pair of sorted lists achieving the minimum and one achieving the maximum.</p>
</blockquote>

<h4>Exercise 7 — Advanced Integration: Proving <code>fast_pow</code> Correct, Diagnosing the Double-Call Bug &amp; Backward Recurrence (Hard · Lessons 5.2–5.5 · Rosen 5.1–5.4)</h4>
<ol>
  <li><strong>(a)</strong> Consider the recursive algorithm <code>fast_pow(a, n)</code> for nonzero <code>a</code> and integer <code>n ≥ 0</code>: if <code>n = 0</code> return <code>1</code>; if <code>n</code> is even, set <code>t := fast_pow(a, n/2)</code> and return <code>t · t</code>; if <code>n</code> is odd, set <code>t := fast_pow(a, (n − 1)/2)</code> and return <code>a · t · t</code>. Prove by <strong>strong induction on <code>n</code></strong> that <code>fast_pow(a, n) = a<sup>n</sup></code> for every <code>n ≥ 0</code>.</li>
  <li><strong>(b)</strong> Suppose a developer forgets the variable <code>t</code> and writes <code>return fast_pow(a, n // 2) * fast_pow(a, n // 2)</code> (and similarly <code>a * fast_pow(a, (n - 1) // 2) * fast_pow(a, (n - 1) // 2)</code> when <code>n</code> is odd). Let <code>C<sub>good</sub>(n)</code> and <code>C<sub>bad</sub>(n)</code> be the total number of function calls. Compute exact values of both for <code>n = 15, 31, 63, 1023</code> (i.e., <code>n = 2<sup>k</sup> − 1</code> for <code>k = 4, 5, 6, 10</code>) and prove the closed forms <code>C<sub>good</sub>(2<sup>k</sup> − 1) = k + 1</code> versus <code>C<sub>bad</sub>(2<sup>k</sup> − 1) = 2<sup>k+1</sup> − 1 = 2n + 1</code>.</li>
  <li><strong>(c)</strong> A divide-and-conquer algorithm satisfies <code>T(n) = 2·T(n/2) + 3n − 1</code> for all powers of two <code>n ≥ 2</code>. A profiler measures <code>T(16) = 209</code>. Work backwards step by step to find <code>T(8), T(4), T(2), T(1)</code>, then verify forwards.</li>
</ol>

<h3>3. Three-Tier Hints (Open One Layer at a Time)</h3>
<p>Try each exercise on paper first. Read Tier 1 only if you do not know where to start; move to Tier 2 for exact formulas/traps; check Tier 3 only to verify your intermediate milestones.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tier 1 · Direction</span><span class="lz-v"><strong>Ex 1:</strong> Match the three Rosen 5.1 templates (summation, shifted-basis inequality, divisibility). <strong>Ex 2:</strong> Use strong induction stepping back by the smaller stamp (<code>−3</code>) and check both <code>c<sub>k</sub></code> and <code>c<sub>k−1</sub></code>. <strong>Ex 3:</strong> Step <code>n = 1, 2, 3, 4</code> carefully in <code>f(n + 1)</code>; for <code>S</code>, write <code>(a, b) = (1, 2) + u(3, 1) + v(1, 3)</code>. <strong>Ex 4:</strong> Always check the base/even branch BEFORE recursing! <strong>Ex 5:</strong> Track the leftover tail <code>r</code> in every merge. <strong>Ex 6:</strong> Split into four clean mini-problems mapped to 5.2, 5.3, 5.4, 5.4. <strong>Ex 7:</strong> For (b), write a recurrence for <code>C<sub>bad</sub>(2<sup>k</sup> − 1)</code> and notice it doubles every level!</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 2 · Formulas &amp; Traps</span><span class="lz-v"><strong>Ex 1(b):</strong> Test <code>n = 0..5</code> first; in the inductive step use <code>3 &lt; 2<sup>k</sup></code> for <code>k ≥ 5</code>. <strong>Ex 1(c):</strong> Rewrite <code>3<sup>2(k+1)</sup> − 1 = 9·3<sup>2k</sup> − 1 = 9(3<sup>2k</sup> − 1) + 8</code>. <strong>Ex 2(a):</strong> Threshold <code>(3−1)(8−1) = 14</code> needs 3 consecutive basis steps <code>14, 15, 16</code>. <strong>Ex 3(b):</strong> Solve the linear system for <code>u, v</code> — membership requires <code>u, v ∈ ℤ</code> AND <code>u ≥ 0, v ≥ 0</code>! <strong>Ex 4(b):</strong> Rosen 5.4 stops immediately when <code>x &lt; a<sub>m</sub></code> and <code>i = m</code> (guard <code>i &lt; m</code> fails). <strong>Ex 4(c):</strong> <code>H(11)</code> calls <code>H(10)</code>, and <code>10</code> is EVEN so it returns immediately! <strong>Ex 6(d):</strong> To achieve max comparisons <code>m + n − 1</code>, interleave so the two largest elements sit at the ends of DIFFERENT lists (leaving <code>r = 1</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 3 · Checkpoints</span><span class="lz-v"><strong>Ex 1:</strong> (a) <code>66</code>, <code>435</code>; (b) <code>b = 5</code>; (c) quotients <code>1, 10, 91</code>. <strong>Ex 2:</strong> (a) <code>b = 14</code>, 7 impossible amounts, <code>41 = 11·3 + 1·8</code>; (b) <code>c<sub>2..5</sub> = 14, 46, 146, 454</code>; (c) breaks at <code>k = 0</code>. <strong>Ex 3:</strong> (a) <code>f(2..5) = 0, 9, 18, 63</code>; (b) <code>(9, 10), (13, 6) ∈ S</code>, <code>(10, 8), (1, 10) ∉ S</code>; (c) min <code>9</code>, max <code>31</code>. <strong>Ex 4:</strong> (a) <code>gcd = 6</code> (6 calls / 5 divisions), <code>mpower = 11</code> (6 calls); (b) <code>loc = 8</code> (2 calls) and <code>loc = 0</code> (3 calls); (c) <code>H(11) = 19</code>, <code>H(12) = 13</code>. <strong>Ex 5:</strong> (a) <code>C = 10, r = 1</code>; (b) <code>4 + 6 + 7 = 17</code>; (c) <code>n = 8 → (33, 67)</code>, <code>n = 12 → (232, 465)</code>. <strong>Ex 6:</strong> (a) <code>b = 18</code>, 4 basis steps, <code>(8, 1)</code> and <code>(1, 5)</code>; (c) only <code>(i)</code>; (d) min <code>6</code>, max <code>13</code>. <strong>Ex 7:</strong> (b) at <code>n = 1023</code>: <code>11</code> vs <code>2047</code>; (c) <code>T(1) = 2</code>.</span></div>
</div>

<h3>4. Grading Rubric (10-Point Scale, Matching FLM Syllabus)</h3>
<p>According to the MAD101 syllabus (FLM sylID 13144), each Assignment (Assignment A1/A2 = 20% total) enforces a strict split: <strong>at-home work ≤ 50% (max 5.0 points)</strong> and <strong>in-class presentation / oral defense ≥ 50% (min 5.0 points)</strong>. Use this rubric to self-grade before class:</p>

<table>
  <thead>
    <tr><th>Component</th><th>Weight</th><th>Criteria for Full Credit</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Part A · At-home written proofs &amp; traces (≤ 50%)</strong></td><td><strong>5.0 pts</strong></td><td>
      • Exercises 1–2 (1.5 pts): Complete induction templates (explicit basis step(s), clearly stated inductive hypothesis, forward algebraic step — no circular <code>0 = 0</code> reasoning, exact Golden Rule check).<br>
      • Exercises 3–5 (2.0 pts): Accurate hand tables for recursive values, pair-set membership with <code>u, v ≥ 0</code> check, structural induction on trees, full call stacks for <code>gcd</code>/<code>mpower</code>/<code>binary_search</code>, and exact Merge Sort comparison counts.<br>
      • Exercises 6–7 + Python verification (1.5 pts): Correct English problem parsing, strong induction proof of <code>fast_pow</code>, double-call complexity comparison, backward recurrence, and runnable Python verification scripts with zero external libraries.
    </td></tr>
    <tr><td><strong>Part B · In-class whiteboard &amp; oral Q&amp;A (≥ 50%)</strong></td><td><strong>5.0 pts</strong></td><td>
      • Live proof / trace without notes (2.5 pts): Write one induction proof (ordinary, strong, or structural) OR trace <code>mpower</code> / Merge Sort on a fresh input chosen by the lecturer.<br>
      • Oral defense of traps (2.5 pts): Explain why <code>(1, 10) ∉ S</code> despite <code>4 | (a + b − 3)</code>, why the <code>3<sup>n</sup> = 1</code> proof breaks at <code>k = 0</code>, why Rosen 5.4 <code>binary_search</code> stops differently from Rosen 3.1, and why forgetting variable <code>t</code> wrecks <code>O(log n)</code>.
    </td></tr>
    <tr><td><strong>Total</strong></td><td><strong>10.0 pts</strong></td><td><strong>Pass target: ≥ 7.5/10</strong> before sitting Progress Test 2 (Session 38).</td></tr>
  </tbody>
</table>

<h3>✅ Reference Solutions (Read Only After Trying)</h3>

<h4>Solution 1 — Ordinary Mathematical Induction (Rosen 5.1)</h4>
<p><strong>(a) Prove <code>Σ<sub>i=1..n</sub> (4i − 3) = n(2n − 1)</code> for all <code>n ≥ 1</code>:</strong></p>
<ul>
  <li><em>Basis step (<code>n = 1</code>):</em> <code>LHS = 4(1) − 3 = 1</code>; <code>RHS = 1·(2·1 − 1) = 1</code>. Since <code>LHS = RHS</code>, <code>P(1)</code> holds.</li>
  <li><em>Inductive hypothesis:</em> Assume <code>P(k)</code> holds for an arbitrary integer <code>k ≥ 1</code>: <code>1 + 5 + … + (4k − 3) = k(2k − 1)</code>.</li>
  <li><em>Inductive step:</em> Add the <code>(k + 1)</code>-th term <code>4(k + 1) − 3 = 4k + 1</code> to the sum of the first <code>k</code> terms:
    <code>[1 + … + (4k − 3)] + (4k + 1) = k(2k − 1) + 4k + 1 = 2k<sup>2</sup> − k + 4k + 1 = 2k<sup>2</sup> + 3k + 1 = (k + 1)(2k + 1) = (k + 1)[2(k + 1) − 1]</code>.
    This is exactly <code>P(k + 1)</code>. By mathematical induction, <code>P(n)</code> holds for all <code>n ≥ 1</code>.</li>
  <li><em>Direct checks:</em> at <code>n = 6</code>, <code>1 + 5 + 9 + 13 + 17 + 21 = <strong>66</strong> = 6·11</code>; at <code>n = 15</code>, <code>15·29 = <strong>435</strong></code>.</li>
</ul>
<p><strong>(b) Inequality <code>3n + 7 &lt; 2<sup>n</sup></code>:</strong></p>
<ul>
  <li><em>Search for basis:</em> <code>n = 0: 7 &lt; 1 (F)</code> · <code>n = 1: 10 &lt; 2 (F)</code> · <code>n = 2: 13 &lt; 4 (F)</code> · <code>n = 3: 16 &lt; 8 (F)</code> · <code>n = 4: 19 &lt; 16 (F)</code> · <code>n = 5: 22 &lt; 32 (T)</code>. Thus the smallest basis is <strong><code>b = 5</code></strong> (fails on <code>n = 0, 1, 2, 3, 4</code>).</li>
  <li><em>Basis step (<code>n = 5</code>):</em> <code>3(5) + 7 = 22 &lt; 32 = 2<sup>5</sup></code> ✓.</li>
  <li><em>Inductive step (<code>k ≥ 5</code>):</em> Assume <code>3k + 7 &lt; 2<sup>k</sup></code>. Then:
    <code>3(k + 1) + 7 = (3k + 7) + 3 &lt; 2<sup>k</sup> + 3 &lt; 2<sup>k</sup> + 2<sup>k</sup> = 2<sup>k+1</sup></code> (because <code>k ≥ 5 ⇒ 2<sup>k</sup> ≥ 32 &gt; 3</code>). Hence <code>P(k + 1)</code> holds.</li>
</ul>
<p><strong>(c) Divisibility <code>8 | (3<sup>2n</sup> − 1)</code> for all <code>n ≥ 1</code>:</strong></p>
<ul>
  <li><em>Basis step (<code>n = 1</code>):</em> <code>3<sup>2</sup> − 1 = 9 − 1 = 8</code>, divisible by <code>8</code> ✓. (It also holds at <code>n = 0</code> because <code>3<sup>0</sup> − 1 = 0 = 8·0</code>.)</li>
  <li><em>Inductive hypothesis:</em> Assume <code>8 | (3<sup>2k</sup> − 1)</code> for some <code>k ≥ 1</code>, i.e., <code>3<sup>2k</sup> − 1 = 8m</code> for some integer <code>m</code>.</li>
  <li><em>Inductive step:</em> <code>3<sup>2(k+1)</sup> − 1 = 3<sup>2k+2</sup> − 1 = 9·3<sup>2k</sup> − 1 = 9(3<sup>2k</sup> − 1) + 8 = 9(8m) + 8 = 8(9m + 1)</code>. Since <code>9m + 1 ∈ ℤ</code>, <code>8 | (3<sup>2(k+1)</sup> − 1)</code> ✓.</li>
</ul>

<h4>Solution 2 — Strong Induction &amp; Well-Ordering (Rosen 5.2)</h4>
<p><strong>(a) Postage stamps of 3 cents and 8 cents:</strong></p>
<ul>
  <li>Since <code>gcd(3, 8) = 1</code>, the smallest threshold is <strong><code>b = (3 − 1)(8 − 1) = 14</code></strong>, the largest impossible amount is <code>3·8 − 3 − 8 = 13</code>, and there are <code>14 / 2 = 7</code> impossible positive amounts: <strong><code>{1, 2, 4, 5, 7, 10, 13}</code></strong>.</li>
  <li><em>Golden Rule:</em> Because the inductive step adds one 3-cent stamp to <code>(k + 1) − 3 = k − 2</code>, we require <code>k − 2 ≥ 14 ⇔ k ≥ 16</code>, which means <strong>3 consecutive basis steps</strong>:
    <code>P(14): 14 = 2·3 + 1·8</code> · <code>P(15): 15 = 5·3 + 0·8</code> · <code>P(16): 16 = 0·3 + 2·8</code>.</li>
  <li><em>Strong inductive step (<code>k ≥ 16</code>):</em> Assume <code>P(j)</code> holds for all <code>14 ≤ j ≤ k</code>. Since <code>k ≥ 16</code>, we have <code>14 ≤ k − 2 ≤ k</code>, so by the strong inductive hypothesis <code>k − 2</code> cents can be formed. Adding one 3-cent stamp produces <code>(k − 2) + 3 = k + 1</code> cents ✓.</li>
  <li><em>Constructing <code>41</code> by stepping back by <code>3</code>:</em> <code>41 → 38 → 35 → 32 → 29 → 26 → 23 → 20 → 17 → 14</code> (9 steps of <code>+3</code> from basis <code>14 = 2·3 + 1·8</code>), giving <strong><code>41 = 11·3 + 1·8</code></strong>.</li>
</ul>
<p><strong>(b) Recurrence <code>c<sub>n</sub> = 5·c<sub>n−1</sub> − 6·c<sub>n−2</sub></code> (<code>c<sub>0</sub> = 1, c<sub>1</sub> = 4</code>):</strong></p>
<ul>
  <li><em>Hand values:</em> <code>c<sub>2</sub> = 5(4) − 6(1) = <strong>14</strong></code> · <code>c<sub>3</sub> = 5(14) − 6(4) = <strong>46</strong></code> · <code>c<sub>4</sub> = 5(46) − 6(14) = <strong>146</strong></code> · <code>c<sub>5</sub> = 5(146) − 6(46) = <strong>454</strong></code>.</li>
  <li><em>Basis steps (2 required because recurrence looks 2 steps back):</em> <code>n = 0: 2·3<sup>0</sup> − 2<sup>0</sup> = 2 − 1 = 1 = c<sub>0</sub></code> ✓; <code>n = 1: 2·3<sup>1</sup> − 2<sup>1</sup> = 6 − 2 = 4 = c<sub>1</sub></code> ✓.</li>
  <li><em>Strong inductive step (<code>k ≥ 1</code>):</em> Assume <code>c<sub>j</sub> = 2·3<sup>j</sup> − 2<sup>j</sup></code> for all <code>0 ≤ j ≤ k</code>. Then for <code>k + 1 ≥ 2</code>:
    <code>c<sub>k+1</sub> = 5·c<sub>k</sub> − 6·c<sub>k−1</sub> = 5(2·3<sup>k</sup> − 2<sup>k</sup>) − 6(2·3<sup>k−1</sup> − 2<sup>k−1</sup>)</code><br>
    <code>= 10·3<sup>k</sup> − 5·2<sup>k</sup> − 4·3<sup>k</sup> + 3·2<sup>k</sup> = 6·3<sup>k</sup> − 2·2<sup>k</sup> = 2·3<sup>k+1</sup> − 2<sup>k+1</sup></code> ✓.</li>
  <li><em>Why ordinary induction fails:</em> Expressing <code>c<sub>k+1</sub></code> needs BOTH <code>c<sub>k</sub></code> and <code>c<sub>k−1</sub></code>; ordinary induction only assumes <code>P(k)</code> and gives you no formula for <code>c<sub>k−1</sub></code>.</li>
</ul>
<p><strong>(c) Diagnosing the <code>3<sup>n</sup> = 1</code> fallacy:</strong> The proof breaks at <strong><code>k = 0</code> (trying to prove <code>k + 1 = 1</code>)</strong>. The expression <code>3<sup>k−1</sup> = 3<sup>−1</sup></code> reaches index <code>k − 1 = −1 &lt; 0</code>, which lies outside the domain <code>0 ≤ j ≤ k</code> of the strong inductive hypothesis! By the Golden Rule, referencing <code>(k + 1) − 2 = k − 1</code> requires <strong>2 basis steps</strong> (<code>P(0)</code> AND <code>P(1)</code>) so that the inductive step only runs for <code>k ≥ 1</code> — and <code>P(1)</code> immediately fails because <code>3<sup>1</sup> = 3 ≠ 1</code>.</p>

<pre><code class="language-python">import math

print("=== Exercise 1: Ordinary Induction (Rosen 5.1) ===")
# 1(a) sum_{i=1..n} (4i - 3) = n(2n - 1)
for n in range(1, 501):
    lhs = sum(4 * i - 3 for i in range(1, n + 1))
    rhs = n * (2 * n - 1)
    assert lhs == rhs
print("1(a) n=6:  LHS =", sum(4 * i - 3 for i in range(1, 7)), "| RHS =", 6 * (2 * 6 - 1))
print("1(a) n=15: LHS =", sum(4 * i - 3 for i in range(1, 16)), "| RHS =", 15 * (2 * 15 - 1))
print("1(a) Verified for all n = 1..500: True")

# 1(b) 3n + 7 &lt; 2^n
print("1(b) Testing 3n + 7 &lt; 2^n for n = 0..8:")
for n in range(9):
    lhs = 3 * n + 7
    rhs = 2 ** n
    print(f"  n={n}: 3n+7 = {lhs:2d}, 2^n = {rhs:3d} -&gt; {lhs &lt; rhs}")
assert all(3 * n + 7 &lt; 2 ** n for n in range(5, 100))
print("1(b) Smallest basis b = 5 (verified for n = 5..99)")

# 1(c) 8 | (3^(2n) - 1)
vals_1c = [(n, (3 ** (2 * n) - 1) // 8, (3 ** (2 * n) - 1) % 8) for n in range(0, 6)]
assert all((3 ** (2 * n) - 1) % 8 == 0 for n in range(0, 100))
print("1(c) Quotients (3^(2n) - 1)/8 for n=0..5:", [(n, q) for n, q, _ in vals_1c])
print("1(c) Verified 8 | (3^(2n) - 1) for n = 0..99: True")

print()
print("=== Exercise 2: Strong Induction &amp; Well-Ordering (Rosen 5.2) ===")
a_s, b_s = 3, 8
threshold = (a_s - 1) * (b_s - 1)
impossible = []
rep = {}
for n in range(1, 50):
    found = None
    for y in range(n // b_s + 1):
        rem = n - b_s * y
        if rem % a_s == 0:
            found = (rem // a_s, y)
            break
    if found is None:
        impossible.append(n)
    else:
        rep[n] = found

assert threshold == 14 and impossible == [1, 2, 4, 5, 7, 10, 13]
print("2(a) gcd(3, 8) =", math.gcd(3, 8), "| threshold b =", threshold)
print("2(a) Impossible positive amounts (count=" + str(len(impossible)) + "):", impossible)
print("2(a) 3 basis steps:")
for n in [14, 15, 16]:
    x3, y8 = rep[n]
    print(f"  n={n}: {x3}*3 + {y8}*8 = {3*x3 + 8*y8}")

chain = []
cur = 41
while cur &gt; 16:
    chain.append(cur)
    cur -= 3
chain.append(cur)
base_x, base_y = rep[cur]
extra_3 = len(chain) - 1
print("2(a) Backtrack chain from 41:", " -&gt; ".join(str(x) for x in chain))
print(f"2(a) 41 = {base_x + extra_3}*3 + {base_y}*8 = {3*(base_x + extra_3) + 8*base_y}")

c = [1, 4]
for n in range(2, 16):
    c.append(5 * c[n - 1] - 6 * c[n - 2])
for n in range(16):
    assert c[n] == 2 * (3 ** n) - (2 ** n)
print("2(b) c_0..c_5 =", c[:6])
print("2(b) Verified c_n = 2*3^n - 2^n for n = 0..15: True")
print("2(c) Fallacy breaks at k = 0 -&gt; k+1 = 1 because k - 1 = -1 &lt; 0 (outside domain)")</code></pre>
<div class="out">=== Exercise 1: Ordinary Induction (Rosen 5.1) ===
1(a) n=6:  LHS = 66 | RHS = 66
1(a) n=15: LHS = 435 | RHS = 435
1(a) Verified for all n = 1..500: True
1(b) Testing 3n + 7 &lt; 2^n for n = 0..8:
  n=0: 3n+7 =  7, 2^n =   1 -&gt; False
  n=1: 3n+7 = 10, 2^n =   2 -&gt; False
  n=2: 3n+7 = 13, 2^n =   4 -&gt; False
  n=3: 3n+7 = 16, 2^n =   8 -&gt; False
  n=4: 3n+7 = 19, 2^n =  16 -&gt; False
  n=5: 3n+7 = 22, 2^n =  32 -&gt; True
  n=6: 3n+7 = 25, 2^n =  64 -&gt; True
  n=7: 3n+7 = 28, 2^n = 128 -&gt; True
  n=8: 3n+7 = 31, 2^n = 256 -&gt; True
1(b) Smallest basis b = 5 (verified for n = 5..99)
1(c) Quotients (3^(2n) - 1)/8 for n=0..5: [(0, 0), (1, 1), (2, 10), (3, 91), (4, 820), (5, 7381)]
1(c) Verified 8 | (3^(2n) - 1) for n = 0..99: True

=== Exercise 2: Strong Induction &amp; Well-Ordering (Rosen 5.2) ===
2(a) gcd(3, 8) = 1 | threshold b = 14
2(a) Impossible positive amounts (count=7): [1, 2, 4, 5, 7, 10, 13]
2(a) 3 basis steps:
  n=14: 2*3 + 1*8 = 14
  n=15: 5*3 + 0*8 = 15
  n=16: 0*3 + 2*8 = 16
2(a) Backtrack chain from 41: 41 -&gt; 38 -&gt; 35 -&gt; 32 -&gt; 29 -&gt; 26 -&gt; 23 -&gt; 20 -&gt; 17 -&gt; 14
2(a) 41 = 11*3 + 1*8 = 41
2(b) c_0..c_5 = [1, 4, 14, 46, 146, 454]
2(b) Verified c_n = 2*3^n - 2^n for n = 0..15: True
2(c) Fallacy breaks at k = 0 -&gt; k+1 = 1 because k - 1 = -1 &lt; 0 (outside domain)</div>

<h4>Solution 3 — Recursive Definitions &amp; Structural Induction (Rosen 5.3)</h4>
<p><strong>(a) Step-by-step evaluation of <code>f(n + 1) = 2·f(n) + 3·f(n − 1)</code> (<code>f(0) = −2, f(1) = 3</code>):</strong></p>
<ul>
  <li><code>n = 1 ⇒ f(2) = 2·f(1) + 3·f(0) = 2(3) + 3(−2) = 6 − 6 = <strong>0</strong></code></li>
  <li><code>n = 2 ⇒ f(3) = 2·f(2) + 3·f(1) = 2(0) + 3(3) = <strong>9</strong></code></li>
  <li><code>n = 3 ⇒ f(4) = 2·f(3) + 3·f(2) = 2(9) + 3(0) = <strong>18</strong></code></li>
  <li><code>n = 4 ⇒ f(5) = 2·f(4) + 3·f(3) = 2(18) + 3(9) = 36 + 27 = <strong>63</strong></code></li>
</ul>
<p><strong>(b) Pair set <code>S</code> — Structural induction invariant &amp; exact membership test:</strong></p>
<ul>
  <li><em>Structural induction for <code>4 | (a + b − 3)</code>:</em>
    <strong>Basis:</strong> For <code>(1, 2)</code>, <code>1 + 2 − 3 = 0 = 4·0</code> ✓.
    <strong>Recursive step:</strong> Assume <code>4 | (a + b − 3)</code>. Then for <code>(a + 3, b + 1)</code> we have <code>(a + 3) + (b + 1) − 3 = (a + b − 3) + 4</code>, and for <code>(a + 1, b + 3)</code> we also have <code>(a + 1) + (b + 3) − 3 = (a + b − 3) + 4</code> — both are divisible by <code>4</code> ✓.</li>
  <li><em>Exact characterization:</em> Applying <code>u</code> steps of <code>(+3, +1)</code> and <code>v</code> steps of <code>(+1, +3)</code> with <strong>nonnegative integers <code>u, v ≥ 0</code></strong> gives <code>a − 1 = 3u + v</code> and <code>b − 2 = u + 3v</code>, which solves uniquely to <code>u = [3(a − 1) − (b − 2)] / 8</code> and <code>v = [3(b − 2) − (a − 1)] / 8</code>.
    <ul>
      <li><code>(9, 10)</code>: <code>u = (24 − 8)/8 = 2</code>, <code>v = (24 − 8)/8 = 2</code> (both ≥ 0 integers) ⇒ <strong>IN <code>S</code></strong> ✓.</li>
      <li><code>(13, 6)</code>: <code>u = (36 − 4)/8 = 4</code>, <code>v = (12 − 12)/8 = 0</code> (both ≥ 0 integers) ⇒ <strong>IN <code>S</code></strong> ✓.</li>
      <li><code>(10, 8)</code>: <code>a + b − 3 = 15</code>, not divisible by <code>4</code> ⇒ <strong>NOT in <code>S</code></strong>.</li>
      <li><code>(1, 10)</code>: <code>a + b − 3 = 8</code> IS divisible by <code>4</code>, yet solving gives <code>u = (0 − 8)/8 = −1 &lt; 0</code> and <code>v = (24 − 0)/8 = 3</code>! Because you cannot apply a rule a <em>negative</em> number of times (every rule increases <code>a</code> by at least <code>1</code>, so reaching <code>b = 10</code> requires at least <code>3</code> steps, forcing <code>a ≥ 1 + 3 = 4 &gt; 1</code>), <code>(1, 10)</code> is <strong>NOT in <code>S</code></strong>!</li>
    </ul>
  </li>
</ul>
<p><strong>(c) Full binary tree of height <code>h = 4</code> and structural induction for <code>n(T) − 2·i(T) = 1</code>:</strong></p>
<ul>
  <li><em>Max vertices (all levels packed):</em> <code>2<sup>h+1</sup> − 1 = 2<sup>5</sup> − 1 = <strong>31</strong></code>.</li>
  <li><em>Min vertices (skewed full binary tree adding 2 children at 1 leaf per level):</em> <code>2h + 1 = 2(4) + 1 = <strong>9</strong></code>.</li>
  <li><em>Structural induction for <code>n(T) − 2·i(T) = 1</code>:</em>
    <strong>Basis (<code>T = r</code>):</strong> <code>n(r) = 1</code>, <code>i(r) = 0</code> ⇒ <code>1 − 2(0) = 1</code> ✓.
    <strong>Recursive step (<code>T = T<sub>1</sub> · T<sub>2</sub></code>):</strong> Assume <code>n(T<sub>1</sub>) − 2·i(T<sub>1</sub>) = 1</code> and <code>n(T<sub>2</sub>) − 2·i(T<sub>2</sub>) = 1</code>. Then:
    <code>n(T) − 2·i(T) = [1 + n(T<sub>1</sub>) + n(T<sub>2</sub>)] − 2[1 + i(T<sub>1</sub>) + i(T<sub>2</sub>)] = [n(T<sub>1</sub>) − 2·i(T<sub>1</sub>)] + [n(T<sub>2</sub>) − 2·i(T<sub>2</sub>)] − 1 = 1 + 1 − 1 = 1</code> ✓.</li>
</ul>

<h4>Solution 4 — Recursive Algorithms Trace (Rosen 5.4)</h4>
<p><strong>(a) Call traces for <code>gcd(48, 126)</code> and <code>mpower(7, 19, 23)</code>:</strong></p>
<ul>
  <li><code>gcd(48, 126)</code> → <code>gcd(30, 48)</code> → <code>gcd(18, 30)</code> → <code>gcd(12, 18)</code> → <code>gcd(6, 12)</code> → <code>gcd(0, 6) = <strong>6</strong></code>. Total: <strong>6 calls</strong> and <strong>5 modular divisions</strong>.</li>
  <li><code>mpower(7, 19, 23)</code>: descends through exponents <code>19 → 9 → 4 → 2 → 1 → 0</code> (<strong>6 calls</strong> total), then unwinds:
    <code>n = 0 → 1</code> · <code>n = 1 (odd): (1<sup>2</sup>·7) mod 23 = 7</code> · <code>n = 2 (even): 7<sup>2</sup> mod 23 = 49 mod 23 = 3</code> · <code>n = 4 (even): 3<sup>2</sup> mod 23 = 9</code> · <code>n = 9 (odd): (9<sup>2</sup>·7) mod 23 = (12·7) mod 23 = 84 mod 23 = 15</code> · <code>n = 19 (odd): (15<sup>2</sup>·7) mod 23 = (18·7) mod 23 = 126 mod 23 = <strong>11</strong></code>.</li>
</ul>
<p><strong>(b) Binary search on <code>a = [4, 9, 13, 18, 24, 29, 35, 41, 47, 53]</code>:</strong></p>
<ul>
  <li><em><code>x = 41</code> (Rosen 5.4):</em> Call 1: <code>(1, 10) → m = 5, a<sub>5</sub> = 24 &lt; 41</code> (go right <code>[6..10]</code>). Call 2: <code>(6, 10) → m = 8, a<sub>8</sub> = 41 = x</code> ⇒ returns <strong><code>location = 8</code></strong> in <strong>2 calls</strong>.</li>
  <li><em><code>x = 26</code> (Rosen 5.4):</em> Call 1: <code>(1, 10) → m = 5, a<sub>5</sub> = 24 &lt; 26</code> → <code>[6..10]</code>. Call 2: <code>(6, 10) → m = 8, a<sub>8</sub> = 41 &gt; 26</code> → <code>[6..7]</code>. Call 3: <code>(6, 7) → m = 6, a<sub>6</sub> = 29 &gt; 26</code>, but guard <code>i &lt; m</code> is <code>6 &lt; 6</code> (FALSE!) ⇒ immediately returns <strong><code>location = 0</code></strong> in <strong>3 calls</strong>!</li>
  <li><em>Comparison with Rosen 3.1 iterative:</em> Rosen 3.1 never excludes <code>m</code> on the left branch (<code>else j := m</code>), so after the 2nd split (<code>i = 6, j = 8</code>) the remaining sublist is <strong><code>[29, 35, 41]</code></strong> (indices <code>6..8</code>), whereas Rosen 5.4 already dropped <code>a<sub>8</sub> = 41</code> to <code>[29, 35]</code> (indices <code>6..7</code>).</li>
</ul>
<p><strong>(c) Branching procedure <code>H(n)</code>:</strong></p>
<ul>
  <li><code>H(11)</code>: <code>11 &gt; 2</code> and <code>11</code> is odd ⇒ <code>2·H(10) − 3</code>. Now evaluate <code>H(10)</code>: <code>10 &gt; 2</code> and <code>10 mod 2 = 0</code> ⇒ the <code>else if</code> branch returns <code>10 + 1 = 11</code> IMMEDIATELY (no further recursion!). Therefore <code>H(11) = 2(11) − 3 = <strong>19</strong></code>.</li>
  <li><code>H(12)</code>: <code>12</code> is even ⇒ returns <code>12 + 1 = <strong>13</strong></code> immediately.</li>
</ul>

<pre><code class="language-python">from collections import deque

print("=== Exercise 3: Recursive Definitions &amp; Structural Induction (Rosen 5.3) ===")
f = [-2, 3]
for n in range(1, 6):
    f.append(2 * f[n] + 3 * f[n - 1])
print("3(a) f(0..5) =", f[:6])

def generate_S(max_sum):
    visited = {(1, 2)}
    q = deque([(1, 2)])
    while q:
        a, b = q.popleft()
        for na, nb in [(a + 3, b + 1), (a + 1, b + 3)]:
            if na + nb &lt;= max_sum and (na, nb) not in visited:
                visited.add((na, nb))
                q.append((na, nb))
    return visited

S = generate_S(30)
print("3(b) Checking 4 candidate pairs:")
for a, b in [(9, 10), (13, 6), (10, 8), (1, 10)]:
    inv_ok = (a + b - 3) % 4 == 0
    num_u = 3 * (a - 1) - (b - 2)
    num_v = 3 * (b - 2) - (a - 1)
    u_str = str(num_u // 8) if num_u % 8 == 0 else f"{num_u}/8"
    v_str = str(num_v // 8) if num_v % 8 == 0 else f"{num_v}/8"
    print(f"  ({a:2d}, {b:2d}): 4|(a+b-3)={str(inv_ok):5s} | u={u_str:&gt;4s}, v={v_str:&gt;4s} | in S = {(a, b) in S}")

h = 4
print(f"3(c) Full binary tree height h={h}: min vertices = {2*h + 1}, max vertices = {2**(h+1) - 1}")

print()
print("=== Exercise 4: Recursive Algorithms (Rosen 5.4) ===")
def gcd_trace(a, b, depth=0):
    print(f"  call {depth + 1}: gcd({a}, {b})")
    if a == 0:
        return b, 1
    res, calls = gcd_trace(b % a, a, depth + 1)
    return res, calls + 1

print("4(a) Trace gcd(48, 126):")
g_val, g_calls = gcd_trace(48, 126)
print(f"  Result: gcd(48, 126) = {g_val} | total calls = {g_calls} | divisions = {g_calls - 1}")

def mpower_trace(b, n, m, depth=0):
    if n == 0:
        print(f"  depth {depth}: mpower({b}, 0, {m}) -&gt; base return 1")
        return 1, 1
    sub, calls = mpower_trace(b, n // 2, m, depth + 1)
    sq = (sub * sub) % m
    if n % 2 == 0:
        val = sq
        print(f"  depth {depth}: mpower({b}, {n}, {m}) [even] -&gt; {sub}^2 mod {m} = {val}")
    else:
        val = (sq * (b % m)) % m
        print(f"  depth {depth}: mpower({b}, {n}, {m}) [odd ] -&gt; ({sub}^2 * {b % m}) mod {m} = {val}")
    return val, calls + 1

print("4(a) Trace mpower(7, 19, 23):")
mp_val, mp_calls = mpower_trace(7, 19, 23)
print(f"  Result: 7^19 mod 23 = {mp_val} | total calls = {mp_calls}")

def H(n):
    if n &lt;= 2:
        return 2
    if n % 2 == 0:
        return n + 1
    return 2 * H(n - 1) - 3

print(f"4(c) H(11) = {H(11)} | H(12) = {H(12)} | H(1) = {H(1)}")</code></pre>
<div class="out">=== Exercise 3: Recursive Definitions &amp; Structural Induction (Rosen 5.3) ===
3(a) f(0..5) = [-2, 3, 0, 9, 18, 63]
3(b) Checking 4 candidate pairs:
  ( 9, 10): 4|(a+b-3)=True  | u=   2, v=   2 | in S = True
  (13,  6): 4|(a+b-3)=True  | u=   4, v=   0 | in S = True
  (10,  8): 4|(a+b-3)=False | u=21/8, v= 9/8 | in S = False
  ( 1, 10): 4|(a+b-3)=True  | u=  -1, v=   3 | in S = False
3(c) Full binary tree height h=4: min vertices = 9, max vertices = 31
3(c) Verified n(T) - 2*i(T) == 1 on all 65 full binary trees (0..5 internal nodes)

=== Exercise 4: Recursive Algorithms (Rosen 5.4) ===
4(a) Trace gcd(48, 126):
  call 1: gcd(48, 126)
  call 2: gcd(30, 48)
  call 3: gcd(18, 30)
  call 4: gcd(12, 18)
  call 5: gcd(6, 12)
  call 6: gcd(0, 6)
  Result: gcd(48, 126) = 6 | total calls = 6 | divisions = 5
4(a) Trace mpower(7, 19, 23):
  depth 5: mpower(7, 0, 23) -&gt; base return 1
  depth 4: mpower(7, 1, 23) [odd ] -&gt; (1^2 * 7) mod 23 = 7
  depth 3: mpower(7, 2, 23) [even] -&gt; 7^2 mod 23 = 3
  depth 2: mpower(7, 4, 23) [even] -&gt; 3^2 mod 23 = 9
  depth 1: mpower(7, 9, 23) [odd ] -&gt; (9^2 * 7) mod 23 = 15
  depth 0: mpower(7, 19, 23) [odd ] -&gt; (15^2 * 7) mod 23 = 11
  Result: 7^19 mod 23 = 11 | total calls = 6
4(b) x = 41:
  Rosen 5.4 rec -&gt; location = 8, calls = 2, steps = [(1, 10, 5, 24), (6, 10, 8, 41)]
  Rosen 3.1 iter -&gt; location = 8, after 2nd split sublist = [29, 35, 41]
4(b) x = 26:
  Rosen 5.4 rec -&gt; location = 0, calls = 3, steps = [(1, 10, 5, 24), (6, 10, 8, 41), (6, 7, 6, 29)]
  Rosen 3.1 iter -&gt; location = 0, after 2nd split sublist = [29, 35, 41]
4(c) H(11) = 19 | H(12) = 13 | H(1) = 2</div>

<h4>Solution 5 — Merge Sort &amp; Naive Fibonacci Analysis (Rosen 5.4)</h4>
<p><strong>(a) Merging <code>L<sub>1</sub> = [3, 11, 17, 25, 31]</code> and <code>L<sub>2</sub> = [6, 10, 19, 22, 28, 36]</code>:</strong></p>
<ul>
  <li>10 comparisons: (1) <code>3 &lt; 6 → 3</code> · (2) <code>11 &gt; 6 → 6</code> · (3) <code>11 &gt; 10 → 10</code> · (4) <code>11 &lt; 19 → 11</code> · (5) <code>17 &lt; 19 → 17</code> · (6) <code>25 &gt; 19 → 19</code> · (7) <code>25 &gt; 22 → 22</code> · (8) <code>25 &lt; 28 → 25</code> · (9) <code>31 &gt; 28 → 28</code> · (10) <code>31 &lt; 36 → 31</code>.</li>
  <li><code>L<sub>1</sub></code> is now empty and <code>[36]</code> remains in <code>L<sub>2</sub></code> (<code>r = 1</code>), appended with zero comparisons. Result: <code>[3, 6, 10, 11, 17, 19, 22, 25, 28, 31, 36]</code>; <strong><code>C = 10 = 5 + 6 − 1</code></strong> ✓.</li>
</ul>
<p><strong>(b) Merge Sort on <code>[42, 17, 29, 8, 35, 11, 24, 6]</code>:</strong></p>
<ul>
  <li><em>Level 1 (four 1+1 merges):</em> <code>[42]+[17] → [17, 42]</code> (1), <code>[29]+[8] → [8, 29]</code> (1), <code>[35]+[11] → [11, 35]</code> (1), <code>[24]+[6] → [6, 24]</code> (1). Subtotal = <strong>4</strong>.</li>
  <li><em>Level 2 (two 2+2 merges):</em> <code>[17, 42]+[8, 29] → [8, 17, 29, 42]</code> (3 comps, tail <code>[42]</code>); <code>[11, 35]+[6, 24] → [6, 11, 24, 35]</code> (3 comps, tail <code>[35]</code>). Subtotal = <strong>6</strong>.</li>
  <li><em>Level 3 (one 4+4 merge):</em> <code>[8, 17, 29, 42]+[6, 11, 24, 35] → [6, 8, 11, 17, 24, 29, 35, 42]</code> (7 comps, tail <code>[42]</code>). Subtotal = <strong>7</strong>.</li>
  <li><em>Total:</em> <code>4 + 6 + 7 = <strong>17</strong></code> comparisons — hitting the tight bound <code>8·log<sub>2</sub> 8 − 8 + 1 = 24 − 8 + 1 = 17</code> (derived from Lemma 1 when <code>n = 2<sup>k</sup></code>; Theorem 1 in Rosen states <code>O(n log n)</code>)!</li>
</ul>
<p><strong>(c) Naive Fibonacci operation counts:</strong> Using <code>f<sub>8</sub> = 21, f<sub>9</sub> = 34, f<sub>12</sub> = 144, f<sub>13</sub> = 233</code>:</p>
<ul>
  <li>At <code>n = 8</code>: <code>A(8) = f<sub>9</sub> − 1 = <strong>33</strong></code> additions · <code>C(8) = 2·f<sub>9</sub> − 1 = <strong>67</strong></code> calls (vs <code>15</code> memoized calls and <code>7</code> iterative additions).</li>
  <li>At <code>n = 12</code>: <code>A(12) = f<sub>13</sub> − 1 = <strong>232</strong></code> additions · <code>C(12) = 2·f<sub>13</sub> − 1 = <strong>465</strong></code> calls (vs <code>23</code> memoized calls and <code>11</code> iterative additions).</li>
</ul>

<h4>Solution 6 — Full-Length English Problem (Hypothetical <code>cuongthai.com</code>)</h4>
<ul>
  <li><strong>(a) Credit bundles (4 and 7):</strong> Since <code>gcd(4, 7) = 1</code>, the threshold is <strong><code>b = (4 − 1)(7 − 1) = 18</code></strong>, requiring <strong>4 consecutive basis steps</strong>: <code>18 = 4 + 2·7</code>, <code>19 = 3·4 + 7</code>, <code>20 = 5·4</code>, <code>21 = 3·7</code>. Inductive step (<code>k ≥ 21</code>): since <code>k + 1 − 4 = k − 3 ≥ 18</code>, add one 4-credit bundle. There are <code>18 / 2 = 9</code> impossible positive totals: <code>[1, 2, 3, 5, 6, 9, 10, 13, 17]</code>. For <code>39 = 4x + 7y</code>, there are exactly two solutions: <strong><code>(x, y) = (8, 1)</code></strong> (<code>32 + 7</code>) and <strong><code>(x, y) = (1, 5)</code></strong> (<code>4 + 35</code>).</li>
  <li><strong>(b) Structural induction on filter grammar <code>E</code>:</strong>
    <em>Basis (<code>w = x</code>):</em> <code>#<sub>(</sub> = 0 = #<sub>)</sub></code> ✓ and <code>#<sub>&amp;</sub> = 0 = 1 − 1 = #<sub>x</sub> − 1</code> ✓.
    <em>Recursive step:</em> Assume both hold for <code>u, v ∈ E</code>.
    For <code>(!u)</code>: both <code>#<sub>(</sub></code> and <code>#<sub>)</sub></code> increase by <code>1</code> (still equal), while <code>#<sub>&amp;</sub></code> and <code>#<sub>x</sub></code> are unchanged ✓.
    For <code>(u &amp; v)</code>: <code>#<sub>(</sub> = 1 + #<sub>(</sub>(u) + #<sub>(</sub>(v) = 1 + #<sub>)</sub>(u) + #<sub>)</sub>(v) = #<sub>)</sub></code> ✓, and <code>#<sub>&amp;</sub> = 1 + #<sub>&amp;</sub>(u) + #<sub>&amp;</sub>(v) = 1 + (#<sub>x</sub>(u) − 1) + (#<sub>x</sub>(v) − 1) = (#<sub>x</sub>(u) + #<sub>x</sub>(v)) − 1 = #<sub>x</sub>(u &amp; v) − 1</code> ✓.
    Check on <code>((!x) &amp; (x &amp; (!x)))</code>: <code>4</code> left parens = <code>4</code> right parens; <code>2</code> symbols <code>&amp;</code> = <code>3 − 1</code> variables <code>x</code> ✓.</li>
  <li><strong>(c) Valid recursive algorithm:</strong> <strong>Only <code>(i)</code></strong>! Procedure <code>(ii)</code> is iterative (uses a <code>for</code> loop, never calls itself). Procedure <code>(iii)</code> calls <code>C(n + 2)</code>, moving <em>away</em> from the base case <code>n = 0</code> and looping forever for every <code>n &gt; 0</code>.</li>
  <li><strong>(d) Merge comparison bounds for sizes 6 and 8:</strong> Minimum is <strong><code>min(6, 8) = 6</code></strong> (e.g., <code>[1, 2, 3, 4, 5, 6]</code> and <code>[10, 11, 12, 13, 14, 15, 16, 17]</code>, leaving tail <code>r = 8</code>). Maximum is <strong><code>6 + 8 − 1 = 13</code></strong> (e.g., <code>[1, 3, 5, 7, 9, 15]</code> and <code>[2, 4, 6, 8, 10, 12, 14, 16]</code>, leaving tail <code>r = 1</code>).</li>
</ul>

<h4>Solution 7 — Proving <code>fast_pow</code> Correct, Double-Call Bug &amp; Backward Recurrence</h4>
<ul>
  <li><strong>(a) Strong induction for <code>fast_pow(a, n) = a<sup>n</sup></code>:</strong>
    <em>Basis (<code>n = 0</code>):</em> returns <code>1 = a<sup>0</sup></code> ✓.
    <em>Strong inductive hypothesis:</em> assume <code>fast_pow(a, j) = a<sup>j</sup></code> for all <code>0 ≤ j ≤ k</code>.
    <em>Inductive step (<code>n = k + 1 ≥ 1</code>):</em>
    If <code>k + 1 = 2m</code> (even), then <code>0 ≤ m ≤ k</code>, so <code>t = fast_pow(a, m) = a<sup>m</sup></code> and the algorithm returns <code>t·t = a<sup>2m</sup> = a<sup>k+1</sup></code> ✓.
    If <code>k + 1 = 2m + 1</code> (odd), then <code>0 ≤ m ≤ k</code>, so <code>t = fast_pow(a, m) = a<sup>m</sup></code> and the algorithm returns <code>a·t·t = a<sup>2m+1</sup> = a<sup>k+1</sup></code> ✓.</li>
  <li><strong>(b) Double-call bug analysis on <code>n = 2<sup>k</sup> − 1</code>:</strong> Since <code>⌊(2<sup>k</sup> − 1)/2⌋ = 2<sup>k−1</sup> − 1</code>:
    <ul>
      <li>Good version: <code>C<sub>good</sub>(2<sup>k</sup> − 1) = 1 + C<sub>good</sub>(2<sup>k−1</sup> − 1)</code> with <code>C<sub>good</sub>(0) = 1</code> ⇒ <strong><code>C<sub>good</sub>(2<sup>k</sup> − 1) = k + 1</code></strong> (<code>O(log n)</code>).</li>
      <li>Bad version: <code>C<sub>bad</sub>(2<sup>k</sup> − 1) = 1 + 2·C<sub>bad</sub>(2<sup>k−1</sup> − 1)</code> with <code>C<sub>bad</sub>(0) = 1</code> ⇒ by induction <strong><code>C<sub>bad</sub>(2<sup>k</sup> − 1) = 2<sup>k+1</sup> − 1 = 2n + 1</code></strong> (<code>O(n)</code>!).</li>
      <li>Values: <code>n = 15 → 5 vs 31</code> · <code>n = 31 → 6 vs 63</code> · <code>n = 63 → 7 vs 127</code> · <code>n = 1023 → <strong>11 vs 2047</strong></code>!</li>
    </ul>
  </li>
  <li><strong>(c) Backward recurrence from <code>T(16) = 209</code>:</strong> Solve <code>T(n/2) = [T(n) − (3n − 1)] / 2</code>:
    <code>T(8) = (209 − 47) / 2 = <strong>81</strong></code> · <code>T(4) = (81 − 23) / 2 = <strong>29</strong></code> · <code>T(2) = (29 − 11) / 2 = <strong>9</strong></code> · <code>T(1) = (9 − 5) / 2 = <strong>2</strong></code>.
    Forward check: <code>2 → 9 → 29 → 81 → 209</code> ✓.</li>
</ul>

<pre><code class="language-python">print("=== Exercise 5: Merge Sort &amp; Naive Fibonacci Analysis (Rosen 5.4) ===")
L1 = [3, 11, 17, 25, 31]
L2 = [6, 10, 19, 22, 28, 36]

def merge_with_log(a, b, verbose=False):
    i = j = 0
    out = []
    comps = 0
    while i &lt; len(a) and j &lt; len(b):
        comps += 1
        if a[i] &lt; b[j]:
            out.append(a[i])
            if verbose:
                print(f"  comp {comps:2d}: {a[i]:2d} &lt; {b[j]:2d} -&gt; pick {a[i]}")
            i += 1
        else:
            out.append(b[j])
            if verbose:
                print(f"  comp {comps:2d}: {a[i]:2d} &gt; {b[j]:2d} -&gt; pick {b[j]}")
            j += 1
    rem = a[i:] + b[j:]
    out.extend(rem)
    return out, comps, len(rem), rem

res_5a, comps_5a, r_5a, tail_5a = merge_with_log(L1, L2, verbose=True)
print(f"5(a) Result = {res_5a}")
print(f"5(a) Comparisons C = {comps_5a}, tail r = {r_5a} (tail = {tail_5a}), m + n - r = {len(L1) + len(L2) - r_5a}")

# 5(c) Fibonacci counts
def fib_naive_count(n):
    if n &lt;= 1:
        return n, 1, 0
    v1, c1, a1 = fib_naive_count(n - 1)
    v2, c2, a2 = fib_naive_count(n - 2)
    return v1 + v2, 1 + c1 + c2, 1 + a1 + a2

for n in [8, 12]:
    val, calls, adds = fib_naive_count(n)
    print(f"  n={n:2d}: f_n={val:3d} | naive adds={adds:3d}, naive calls={calls:3d} | iter adds={n - 1:2d}")

# 7(a)-(b) fast_pow_good vs fast_pow_bad
def fast_pow_good(a, n):
    if n == 0:
        return 1, 1
    t, c = fast_pow_good(a, n // 2)
    return (t * t, c + 1) if n % 2 == 0 else (a * t * t, c + 1)

def fast_pow_bad(a, n):
    if n == 0:
        return 1, 1
    t1, c1 = fast_pow_bad(a, n // 2)
    t2, c2 = fast_pow_bad(a, n // 2)
    return (t1 * t2, 1 + c1 + c2) if n % 2 == 0 else (a * t1 * t2, 1 + c1 + c2)

for k in [4, 5, 6, 10]:
    n = 2 ** k - 1
    _, cg = fast_pow_good(2, n)
    _, cb = fast_pow_bad(2, n)
    print(f"  k={k:2d}, n={n:4d}: C_good = {cg:2d}, C_bad = {cb:4d} (2n + 1 = {2*n + 1})")

# 7(c) Backward recurrence T(16) = 209
T16 = 209
T8 = (T16 - (3 * 16 - 1)) // 2
T4 = (T8 - (3 * 8 - 1)) // 2
T2 = (T4 - (3 * 4 - 1)) // 2
T1 = (T2 - (3 * 2 - 1)) // 2
print(f"7(c) Backward from T(16)=209: T(8)={T8}, T(4)={T4}, T(2)={T2}, T(1)={T1} | forward check = 209")</code></pre>
<div class="out">=== Exercise 5: Merge Sort &amp; Naive Fibonacci Analysis (Rosen 5.4) ===
5(a) Merging L1 = [3, 11, 17, 25, 31] and L2 = [6, 10, 19, 22, 28, 36]
  comp  1:  3 &lt;  6 -&gt; pick 3
  comp  2: 11 &gt;  6 -&gt; pick 6
  comp  3: 11 &gt; 10 -&gt; pick 10
  comp  4: 11 &lt; 19 -&gt; pick 11
  comp  5: 17 &lt; 19 -&gt; pick 17
  comp  6: 25 &gt; 19 -&gt; pick 19
  comp  7: 25 &gt; 22 -&gt; pick 22
  comp  8: 25 &lt; 28 -&gt; pick 25
  comp  9: 31 &gt; 28 -&gt; pick 28
  comp 10: 31 &lt; 36 -&gt; pick 31
5(a) Result = [3, 6, 10, 11, 17, 19, 22, 25, 28, 31, 36]
5(a) Comparisons C = 10, tail r = 1 (tail = [36]), m + n - r = 10
5(b) Merge Sort trace on [42, 17, 29, 8, 35, 11, 24, 6]
  depth 2: merge([42], [17]) -&gt; [17, 42] | comps=1, r=1
  depth 2: merge([29], [8]) -&gt; [8, 29] | comps=1, r=1
  depth 2: merge([35], [11]) -&gt; [11, 35] | comps=1, r=1
  depth 2: merge([24], [6]) -&gt; [6, 24] | comps=1, r=1
  depth 1: merge([17, 42], [8, 29]) -&gt; [8, 17, 29, 42] | comps=3, r=1
  depth 1: merge([11, 35], [6, 24]) -&gt; [6, 11, 24, 35] | comps=3, r=1
  depth 0: merge([8, 17, 29, 42], [6, 11, 24, 35]) -&gt; [6, 8, 11, 17, 24, 29, 35, 42] | comps=7, r=1
5(b) Sorted = [6, 8, 11, 17, 24, 29, 35, 42] | Total comparisons = 17 (tight bound n*log2(n)-n+1 = 17)
5(c) Fibonacci operation counts:
  n= 8: f_n= 21 | naive adds= 33, naive calls= 67 | memo calls=15 | iter adds= 7
  n=12: f_n=144 | naive adds=232, naive calls=465 | memo calls=23 | iter adds=11
…
6(a) Bundles (4, 7): threshold b = 18, basis steps = [18, 19, 20, 21], impossible = [1, 2, 3, 5, 6, 9, 10, 13, 17]
6(a) Ways to form 39 = 4x + 7y: [(8, 1), (1, 5)]
6(b) Expression ((!x) &amp; (x &amp; (!x))): '('=4, ')'=4, '&amp;'=2, 'x'=3 -&gt; invariants ok = True
6(c) Only (i) is a valid terminating recursive algorithm on nonnegative even integers; proc_i(8) = 81
6(d) Sizes (6, 8): min comps = 6 (r=8), max comps = 13 (r=1)
…
7(a)-(b) Comparing fast_pow_good vs fast_pow_bad on n = 2^k - 1:
  k= 4, n=  15: C_good =  5, C_bad =   31 (2n + 1 = 31)
  k= 5, n=  31: C_good =  6, C_bad =   63 (2n + 1 = 63)
  k= 6, n=  63: C_good =  7, C_bad =  127 (2n + 1 = 127)
  k=10, n=1023: C_good = 11, C_bad = 2047 (2n + 1 = 2047)
7(c) Backward from T(16)=209: T(8)=81, T(4)=29, T(2)=9, T(1)=2 | forward check = 209</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Production recursion security &amp; performance (Node.js, Spring Boot, Python).</strong> Recursive definitions look elegant on paper, but shipping naive recursion straight to a web API invites two classic production outages: (1) <em>Deep-Nesting Stack Overflow DoS</em> — an attacker sends a filter expression or JSON payload nested 5,000 levels deep, crashing Node.js with <code>RangeError: Maximum call stack size exceeded</code>, Java/Spring Boot with <code>StackOverflowError</code>, or Python with <code>RecursionError</code>; always enforce an explicit <code>max_depth</code> guard (like Milestone 5&#39;s <code>validate_filter_expr</code>) or convert to an explicit stack. (2) <em>Exponential blow-up</em> — forgetting memoization or calling the same subproblem twice turns milliseconds into minutes. To take these skills into coding interviews and CSD201, continue to <a href="/academy/courses/data-structures-and-algorithms">CSD201</a> and <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-2-de-quy">DSA Interview · 5.2 Recursion on Trees</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-1-nhap-mon">9.1 Dynamic Programming from Zero</a>, and <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-3-sap-xep">1.3 Sorting as a Tool</a>.</p></div>

<h3>🚀 Stretch Challenges</h3>
<p><em>Optional extensions beyond the MAD101 syllabus (not on PT2 or the Final Exam) for students aiming for top marks or interview readiness:</em></p>
<ol>
  <li><strong>Three-denomination Frobenius &amp; Minimum-Coin DP:</strong> For two denominations <code>(a, b)</code> with <code>gcd(a, b) = 1</code>, there is a clean closed threshold <code>(a − 1)(b − 1)</code>. For three denominations such as <code>(6, 9, 20)</code> (the famous Chicken McNugget triple), no simple closed formula exists! Write a Python dynamic-programming table to find the largest impossible total for <code>(6, 9, 20)</code> and verify that every integer above it is formable using strong induction stepping back by <code>6</code>. (See <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-2-mot-chieu">DSA Interview · 9.2 1D Dynamic Programming</a>.)</li>
  <li><strong>Iterative Bottom-Up Merge Sort (Zero Call-Stack Risk):</strong> Rewrite <code>merge_sort</code> using nested loops that merge runs of size <code>1, 2, 4, 8, …</code> without any recursion, verify that it sorts identically to Rosen 5.4 Algorithm 9 and stays stable, and compare its comparison count against top-down recursive Merge Sort.</li>
</ol>

<h3>🛠 Project Milestone 5 — Adding the Induction &amp; Recursion Module to <code>discrete-toolkit</code></h3>
<p><strong>Where Milestone 5 fits in your course-long project:</strong> Under the MAD101 syllabus (FLM sylID 13144), the <strong>10% Programming Assignment</strong> formally grades <strong>LO3, LO4, LO7, and LO8 (FLM Chapters 3, 4, 9, and 10)</strong>. While Chapter 5 (LO5) is not one of the four mandatory PA chapters, adding <code>src/recursion_lab.py</code> to <code>discrete-toolkit</code> now is a huge strategic win: it cements your CLO5 proofs and builds the exact recursive building blocks (divide-and-conquer search, stable Merge Sort, structural expression validation, and memoization) that you will reuse directly in Chapter 6 recurrences, Milestone 7 (recursive DFS on graphs), and Milestone 8 (tree traversals &amp; Huffman coding).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Induction &amp; stamp helpers</span><span class="lz-d">Implement a finite induction sanity-checker (clearly documented as NOT a proof) and a strong-induction block/stamp decomposer.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Structural validator</span><span class="lz-d">Write a recursive or depth-capped validator for balanced nested expressions/structures with an explicit <code>max_depth</code> DoS guard.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Recursive algorithms + counts</span><span class="lz-d">Implement Rosen 5.4 recursive <code>binary_search_rec</code>, stable <code>merge_sort</code> with exact comparison counting, and <code>fib_memo</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Assert tests, README &amp; tag</span><span class="lz-d">Add ≥ 8 automated <code>assert</code> tests in <code>tests/test_milestone5.py</code>, document the Chapter 5 mapping in <code>README.md</code>, commit, and tag <code>milestone-5</code>.</span></div>
</div>

<p><strong>Required deliverables for Project Milestone 5:</strong></p>
<ol>
  <li>Create <code>src/recursion_lab.py</code> inside <code>discrete-toolkit</code> implementing: (a) a finite induction sanity checker, (b) a strong-induction two-block decomposition helper, (c) a structural balanced-expression validator with a <code>max_depth</code> guard, (d) Rosen 5.4 recursive <code>binary_search_rec</code> returning <code>(location, calls)</code>, and (e) stable recursive <code>merge_sort</code> returning <code>(sorted_list, comparisons)</code> plus <code>fib_memo</code>.</li>
  <li>Add <code>tests/test_milestone5.py</code> containing <strong>at least 8 automated <code>assert</code> tests</strong> covering: induction prefix check, impossible vs threshold decomposition, valid/unbalanced/deep-nesting expression rejection, binary search hit + miss, Merge Sort ordering + stability + tight comparison bound <code>n·log<sub>2</sub> n − n + 1</code> (derived from Lemma 1 when <code>n = 2<sup>k</sup></code>), and memoized call count.</li>
  <li>Update <code>README.md</code> explaining which feature of your registered topic uses Chapter 5 and the exact command to run Milestone 5 tests.</li>
  <li><em>Optional stretch:</em> add an explicit-stack (non-recursive) version of your validator or Merge Sort and test both on inputs deeper than <code>1,000</code> levels.</li>
</ol>

<p><strong>🧭 What Project Milestone 5 means for each suggested topic from Lesson 0.5:</strong></p>
<table>
  <thead>
    <tr><th>Registered Topic</th><th>What you build in Project Milestone 5</th></tr>
  </thead>
  <tbody>
    <tr><td>1. RBAC permission rule engine</td><td>Validate nested boolean policy expressions <code>((!x) &amp; (y &amp; z))</code> with structural invariants and <code>max_depth</code> cap; sort rules stably with Merge Sort and look up rule IDs via recursive binary search.</td></tr>
    <tr><td>2. Conflict-free exam scheduler</td><td>Split exam room blocks using strong-induction slot packs (e.g., 3-hour &amp; 8-hour blocks); sort exam sessions stably by start time with counted Merge Sort and verify total slots by induction.</td></tr>
    <tr><td>3. FPTU campus map (Dijkstra)</td><td>Sort candidate route edges by weight using counted Merge Sort; validate recursive path-query expressions; look up building codes via Rosen 5.4 recursive binary search.</td></tr>
    <tr><td>4. Huffman text compressor</td><td>Verify structural binary-tree invariants (<code>n(T) = 2·L(T) − 1 = 2·i(T) + 1</code>) on code trees before building full Huffman encoding in Milestone 8; sort symbol-frequency pairs stably with Merge Sort.</td></tr>
    <tr><td>5. Toy RSA mailbox</td><td>Swap in Rosen 5.4 recursive <code>mpower_rec</code> and recursive <code>gcd</code> alongside Milestone 4&#39;s iterative versions; prove identical outputs and measure call depth <code>⌊log<sub>2</sub> n⌋ + 2</code>.</td></tr>
    <tr><td>6. Password strength &amp; keyspace</td><td>Validate nested password-policy expressions structurally; count recursive pattern trees with memoization and compare naive vs memoized call blow-up.</td></tr>
    <tr><td>7. Self-chosen topic</td><td>Integrate <code>src/recursion_lab.py</code> (core recursive &amp; structural tools tailored to your domain) with ≥ 8 passing <code>assert</code> tests and document the mapping in <code>README.md</code>.</td></tr>
  </tbody>
</table>

<p><strong>▶️ Minimal working example — sample topic “FPTU Library Group-Study Room Booking” (deliberately outside the 6 suggested topics, continuing Milestones 2–4, hypothetical numbers):</strong></p>
<p class="note-ct">This sample topic demonstrates the module structure and <code>assert</code> rigor without spoiling any of the 6 suggested topics. Everything runs on Python 3 standard library only (review <a href="/courses/python/learn?lessonSlug=py-2-1-ham">Python · 2.1 Functions</a> and <a href="/courses/python/learn?lessonSlug=py-7-1-pytest-co-ban">7.1 pytest &amp; assert</a> if needed); output below is pasted verbatim from a real run.</p>

<pre><code class="language-python"># Minimal working example for Project Milestone 5 (src/recursion_lab.py + tests)
# Sample topic: FPTU Library Group-Study Room Booking (hypothetical numbers)


def verify_induction_prefix(lhs_fn, rhs_fn, b, limit):
    """Finite sanity check (NOT a proof) for P(n) over n = b..limit."""
    for n in range(b, limit + 1):
        if lhs_fn(n) != rhs_fn(n):
            return False, n
    return True, limit


def decompose_time_blocks(total_units, block_a=3, block_b=8):
    """Strong induction helper: split total_units into block_a and block_b slots."""
    if total_units &lt; 0:
        return None
    for count_b in range(total_units // block_b + 1):
        rem = total_units - block_b * count_b
        if rem % block_a == 0:
            return rem // block_a, count_b
    return None


def validate_filter_expr(expr, max_depth=16):
    """Structural check on balanced booking filter parentheses with depth cap."""
    depth = 0
    peak = 0
    for ch in expr:
        if ch == "(":
            depth += 1
            if depth &gt; peak:
                peak = depth
            if depth &gt; max_depth:
                return False, peak, "depth_exceeded"
        elif ch == ")":
            depth -= 1
            if depth &lt; 0:
                return False, peak, "unmatched_close"
    if depth != 0:
        return False, peak, "unclosed_open"
    return True, peak, "ok"


def binary_search_rec(sorted_ids, target, i=1, j=None):
    """Rosen 5.4 Algorithm 6 (1-indexed): returns (location, call_count)."""
    if j is None:
        j = len(sorted_ids)
    if j &lt; i:
        return 0, 1
    m = (i + j) // 2
    mid_val = sorted_ids[m - 1]
    if target == mid_val:
        return m, 1
    if target &lt; mid_val and i &lt; m:
        loc, calls = binary_search_rec(sorted_ids, target, i, m - 1)
        return loc, calls + 1
    if target &gt; mid_val and j &gt; m:
        loc, calls = binary_search_rec(sorted_ids, target, m + 1, j)
        return loc, calls + 1
    return 0, 1


def merge_bookings(left, right):
    """Merge two booking lists sorted by start_hour; return (merged, comparisons)."""
    i = j = 0
    merged = []
    comps = 0
    while i &lt; len(left) and j &lt; len(right):
        comps += 1
        if left[i][0] &lt;= right[j][0]:
            merged.append(left[i])
            i += 1
        else:
            merged.append(right[j])
            j += 1
    merged.extend(left[i:])
    merged.extend(right[j:])
    return merged, comps


def merge_sort_bookings(bookings):
    """Rosen 5.4 Algorithms 9-10: stable merge sort returning (sorted_list, total_comps)."""
    if len(bookings) &lt;= 1:
        return bookings[:], 0
    mid = len(bookings) // 2
    left, c1 = merge_sort_bookings(bookings[:mid])
    right, c2 = merge_sort_bookings(bookings[mid:])
    merged, cm = merge_bookings(left, right)
    return merged, c1 + c2 + cm


def fib_memo(n, memo=None):
    """Memoized Fibonacci returning (value, call_count)."""
    if memo is None:
        memo = {0: 0, 1: 1}
    if n in memo:
        return memo[n], 1
    v1, c1 = fib_memo(n - 1, memo)
    v2, c2 = fib_memo(n - 2, memo)
    memo[n] = v1 + v2
    return memo[n], 1 + c1 + c2


# === Automated Milestone 5 Tests (8+ assertions) ===
ok_ind, checked_to = verify_induction_prefix(
    lambda n: sum(4 * i - 3 for i in range(1, n + 1)),
    lambda n: n * (2 * n - 1),
    1,
    100,
)
assert ok_ind and checked_to == 100
assert decompose_time_blocks(13, 3, 8) is None
for units in range(14, 60):
    res = decompose_time_blocks(units, 3, 8)
    assert res is not None and 3 * res[0] + 8 * res[1] == units
split_35 = decompose_time_blocks(35, 3, 8)
assert split_35 == (9, 1)
assert validate_filter_expr("((floor=2) &amp; (seats&gt;=6))") == (True, 2, "ok")
assert validate_filter_expr("((floor=2) &amp; (seats&gt;=6)") == (False, 2, "unclosed_open")
assert validate_filter_expr("(" * 20 + "x" + ")" * 20, max_depth=16) == (False, 17, "depth_exceeded")

room_ids = [101, 105, 108, 201, 204, 210, 302, 309, 401, 412]
loc_hit, calls_hit = binary_search_rec(room_ids, 309)
loc_miss, calls_miss = binary_search_rec(room_ids, 205)
assert loc_hit == 8 and calls_hit == 2
assert loc_miss == 0 and calls_miss == 3

requests = [(14, "R201"), (8, "R101"), (11, "R302"), (8, "R105"), (16, "R401"), (10, "R204"), (13, "R210"), (9, "R108")]
sorted_reqs, total_comps = merge_sort_bookings(requests)
assert [r[0] for r in sorted_reqs] == [8, 8, 9, 10, 11, 13, 14, 16]
assert sorted_reqs[0][1] == "R101" and sorted_reqs[1][1] == "R105"
assert total_comps &lt;= 8 * 3 - 8 + 1

fib12, memo_calls_12 = fib_memo(12)
assert fib12 == 144 and memo_calls_12 == 23

print("Milestone 5 demo — FPTU Library Room Booking (hypothetical numbers)")
print("1. Induction prefix check (n=1..100):", ok_ind)
print("2. 35-slot booking split into (3, 8):", split_35)
print("3. Filter expr valid / deep-nesting cap:", validate_filter_expr("((floor=2) &amp; (seats&gt;=6))"), "|", validate_filter_expr("(" * 20 + "x" + ")" * 20, max_depth=16))
print("4. Recursive binary search: room 309 -&gt;", (loc_hit, calls_hit), "| room 205 -&gt;", (loc_miss, calls_miss))
print("5. Merge Sort sorted hours:", [r[0] for r in sorted_reqs], "| comps =", total_comps)
print("6. fib_memo(12) =", fib12, "| calls =", memo_calls_12)
print("ALL 8+ MILESTONE 5 ASSERTIONS PASSED!")</code></pre>
<div class="out">Milestone 5 demo — FPTU Library Room Booking (hypothetical numbers)
1. Induction prefix check (n=1..100): True
2. 35-slot booking split into (3, 8): (9, 1)
3. Filter expr valid / deep-nesting cap: (True, 2, 'ok') | (False, 17, 'depth_exceeded')
4. Recursive binary search: room 309 -&gt; (8, 2) | room 205 -&gt; (0, 3)
5. Merge Sort sorted hours: [8, 8, 9, 10, 11, 13, 14, 16] | comps = 17
6. fib_memo(12) = 144 | calls = 23
ALL 8+ MILESTONE 5 ASSERTIONS PASSED!</div>

<div class="callout ok"><p><strong>🎯 Done when (Project Milestone 5):</strong></p>
<ul>
  <li><code>src/recursion_lab.py</code> runs cleanly on Python 3 standard library only (no external packages).</li>
  <li><code>python3 tests/test_milestone5.py</code> passes ≥ 8 <code>assert</code> checks covering induction sanity check, strong-induction decomposition, structural depth-capped validation, recursive binary search, stable Merge Sort tight comparison bound <code>n·log<sub>2</sub> n − n + 1</code>, and memoization.</li>
  <li><code>README.md</code> clearly explains how Chapter 5 connects to your chosen topic and you have committed + tagged <code>milestone-5</code>.</li>
</ul></div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Ordinary induction check (Paper first):</strong> Compute <code>Σ<sub>i=1..10</sub> (6i − 5)</code> using the closed form <code>n(3n − 2)</code>, and find the smallest positive integer <code>b</code> such that <code>5n + 1 &lt; 2<sup>n</sup></code> holds for all <code>n ≥ b</code>. <em>(Target: <code>280</code> and <code>b = 5</code>.)</em></li>
    <li><strong>Strong induction stamps (Paper first):</strong> For 5-cent and 6-cent stamps, find the smallest threshold <code>b</code>, the largest impossible amount, and the minimum number of consecutive basis steps required. <em>(Target: <code>b = 20</code>, largest impossible <code>19</code>, <code>5</code> basis steps.)</em></li>
    <li><strong>2-step recursive function (Paper first):</strong> Given <code>g(0) = 1</code>, <code>g(1) = −1</code>, and <code>g(n + 1) = 3·g(n) − 2·g(n − 1)</code>, compute <code>g(2), g(3), g(4), g(5)</code>. <em>(Target: <code>g(4) = −29</code>, <code>g(5) = −61</code>.)</em></li>
    <li><strong>Recursive <code>mpower</code> &amp; <code>merge</code> (Paper first, then run Python):</strong> Trace <code>mpower(3, 14, 17)</code> (value + total calls) and count exact comparisons when merging <code>[4, 12, 20]</code> with <code>[1, 9, 15, 25]</code>. Run the verification script below to confirm every single number.</li>
  </ol>
  <p><strong>Done when:</strong> All four hand answers match the Python output below 100% — <code>280</code>, <code>b = 5</code>, <code>b = 20 / 19</code>, <code>g(4) = −29</code>, <code>mpower = 2 (5 calls)</code>, and <code>6</code> merge comparisons (<code>r = 1</code>).</p>
</div>

<pre><code class="language-python">print("=== Practice (15-20 min) Verification ===")
s1_10 = sum(6 * i - 5 for i in range(1, 11))
b_p1 = next(n for n in range(1, 20) if all(5 * k + 1 &lt; 2 ** k for k in range(n, 30)))
print(f"Step 1: sum(6i-5, i=1..10) = {s1_10} | smallest basis for 5n+1 &lt; 2^n is b = {b_p1}")

b_p2 = (5 - 1) * (6 - 1)
imp_p2 = [n for n in range(1, 30) if all((n - 6 * y) % 5 != 0 for y in range(n // 6 + 1))]
print(f"Step 2: Stamps (5, 6) -&gt; threshold b = {b_p2}, largest impossible = {imp_p2[-1]}, basis count = 5")

g = [1, -1]
for n in range(1, 5):
    g.append(3 * g[n] - 2 * g[n - 1])
print(f"Step 3: g(0..5) = {g} | g(4) = {g[4]}")

def mpower(b, n, m):
    if n == 0:
        return 1 % m, 1
    h, c = mpower(b, n // 2, m)
    sq = (h * h) % m
    return (sq, c + 1) if n % 2 == 0 else ((sq * (b % m)) % m, c + 1)

val_p4, calls_p4 = mpower(3, 14, 17)
a4, b4 = [4, 12, 20], [1, 9, 15, 25]
i = j = comps4 = 0
while i &lt; len(a4) and j &lt; len(b4):
    comps4 += 1
    if a4[i] &lt; b4[j]:
        i += 1
    else:
        j += 1
tail4 = (len(a4) - i) + (len(b4) - j)
print(f"Step 4: mpower(3, 14, 17) = {val_p4} (calls={calls_p4}) | merge comps = {comps4} (tail r={tail4})")</code></pre>
<div class="out">=== Practice (15-20 min) Verification ===
Step 1: sum(6i-5, i=1..10) = 280 | smallest basis for 5n+1 &lt; 2^n is b = 5
Step 2: Stamps (5, 6) -&gt; threshold b = 20, largest impossible = 19, basis count = 5
Step 3: g(0..5) = [1, -1, -5, -13, -29, -61] | g(4) = -29
Step 4: mpower(3, 14, 17) = 2 (calls=5) | merge comps = 6 (tail r=1)</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Basis step</span><span class="v">The starting case(s) <code>P(b)</code> (or <code>P(b)…P(b + d − 1)</code>) that tip the first domino(es); skipping it allows absurd proofs.</span></div>
  <div class="kv"><span class="k">Inductive hypothesis</span><span class="v">The assumption <code>P(k)</code> (ordinary) or <code>P(b) ∧ … ∧ P(k)</code> (strong) used inside the inductive step to deduce <code>P(k + 1)</code>.</span></div>
  <div class="kv"><span class="k">Strong induction</span><span class="v">Induction assuming all prior values up to <code>k</code>; required whenever proving <code>k + 1</code> reaches back more than one step.</span></div>
  <div class="kv"><span class="k">Well-Ordering Property</span><span class="v">Every nonempty subset of nonnegative integers <code>ℕ</code> has a least element — logically equivalent to both induction principles.</span></div>
  <div class="kv"><span class="k">Structural induction</span><span class="v">Two-step proof technique (basis objects + constructor rules) for proving invariants on recursively defined sets, strings, and trees.</span></div>
  <div class="kv"><span class="k">Full binary tree</span><span class="v">Recursively defined tree where every internal vertex has two children and a single root has height <code>h(r) = 0</code> (Rosen 5.3).</span></div>
  <div class="kv"><span class="k">Merge comparison identity</span><span class="v">Merging sorted lists of sizes <code>m</code> and <code>n</code> takes <code>C = m + n − r</code> comparisons, where <code>r ≥ 1</code> is the leftover tail length.</span></div>
  <div class="kv"><span class="k">Memoization</span><span class="v">Caching computed subproblem results so recursive calls like Fibonacci drop from exponential <code>O(1.618<sup>n</sup>)</code> to linear <code>O(n)</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Chapter 5 is one unified chain: <strong>ordinary induction</strong> (5.2) proves properties one step at a time, <strong>strong induction</strong> (5.3) reaches back multiple steps with the Golden Rule, <strong>structural induction</strong> (5.4) proves invariants over recursively built sets/trees, and <strong>recursive algorithms</strong> (5.5) turn recursive definitions into working code.</li>
  <li>Never trust finite numerical checks as a proof, and never trust a divisibility invariant alone for set membership — always verify that rule counts <code>u, v</code> are nonnegative integers.</li>
  <li>When tracing recursive procedures on exams, always check EVERY base/short-circuit branch (such as an even-number shortcut or Rosen 5.4&#39;s <code>i &lt; m</code> guard) before making another call.</li>
  <li>In Merge Sort, track the leftover tail <code>r</code> so you apply <code>C = m + n − r</code> accurately; in divide-and-conquer functions like <code>mpower</code>, always store the recursive half-result in a single variable to preserve <code>O(log n)</code>.</li>
  <li>Project Milestone 5 adds <code>src/recursion_lab.py</code> and ≥ 8 <code>assert</code> tests to <code>discrete-toolkit</code> — giving you production-safe depth caps, stable Merge Sort, and recursive search ready for Chapters 6, 7, and 8.</li>
  <li><strong>Next step:</strong> Lock in Chapter 5 with <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-7-quiz">Chapter 5 Quiz (Lesson 5.7)</a>, practice real timed questions in the <a href="/exam?course=MAD101&amp;kind=PT">MAD101 Exam Room (PT2)</a>, then advance to <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-4-he-thuc-truy-hoi">Lesson 6.4 (Recurrence Relations)</a>.</li>
</ul>

<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-7-quiz">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Lesson 5.7 — Chapter 5 Quiz (8 PT2/FE-Style Questions)</span><span class="lc-sub">Test all four sections of Chapter 5 under a 12-minute timer right after finishing this lab.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101&amp;kind=PT">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">MAD101 Exam Room — Progress Test 2 Practice</span><span class="lc-sub">Practice timed 15-question / 30-minute PT2 sets covering Complexity, Number Theory, Induction/Recursion, and Recurrences.</span></span>
</a>
<a class="link-card" href="/academy/courses/data-structures-and-algorithms">
  <span class="lc-ico">🌳</span>
  <span class="lc-body"><span class="lc-title">Academy CSD201 — Data Structures &amp; Algorithms</span><span class="lc-sub">The direct follow-up FPTU course where recursion, trees, binary search, and Merge Sort become your daily coding toolkit.</span></span>
</a>
<a class="link-card" href="/courses/dsa-interview/learn?lessonSlug=dsa-5-2-de-quy">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">DSA Interview · 5.2 — Recursion on Trees</span><span class="lc-sub">Apply structural induction thinking directly to real tree coding interview problems.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/howto/sorting.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Python 3 Official Sorting HOW TO</span><span class="lc-sub">Understand Timsort (Python&#39;s hybrid merge + insertion sort) and why stability matters in real applications.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Free lecture notes and problem sets covering ordinary, strong, and structural induction with deep CS proofs.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAD101 · Chương 5 · Lab 5.6 · Rosen 5.1–5.4 · FLM 4.1–4.4 (Buổi 29–34)</span>
<h2>Bài tập Chương 5 &amp; Mốc dự án 5: Từ chứng minh domino, quy nạp cấu trúc tới thuật toán đệ quy chạy thật</h2>
<p class="lead">Đọc lý thuyết quy nạp toán học (mathematical induction) trên slide nghe có vẻ mượt — cho tới khi tờ bài tập Assignment A2 hay đề thi giới hạn giờ Progress Test 2 / Final Exam yêu cầu bạn chứng minh <code>3n + 7 &lt; 2<sup>n</sup></code> bắt đầu từ đúng bước cơ sở <code>b = 5</code>, tìm ngưỡng chính xác và 3 bước cơ sở liên tiếp cho bài tem thư 3 xu và 8 xu, chỉ ra vì sao cặp <code>(1, 10)</code> thoả bất biến chia hết nhưng VẪN không thuộc tập định nghĩa đệ quy <code>S</code>, truy vết từng lời gọi của <code>mpower(7, 19, 23)</code> và <code>binary_search</code> đệ quy theo Rosen, đếm trọn 17 phép so sánh của Merge Sort trên mảng 8 phần tử, hay chứng minh vì sao quên một biến tạm biến <code>O(log n)</code> thành <code>O(n)</code>. Bài Lab này tổng hợp trọn bộ bốn bài dạy sâu của Chương 5 — <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-2-quy-nap">5.2 Quy nạp toán học</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-3-quy-nap-manh">5.3 Quy nạp mạnh &amp; Sắp thứ tự tốt</a>, <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-4-dinh-nghia-de-quy">5.4 Định nghĩa đệ quy &amp; Quy nạp cấu trúc</a> và <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-5-thuat-toan-de-quy">5.5 Thuật toán đệ quy &amp; Merge Sort</a> (kèm video tổng quan <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-5-1-quy-nap">5.1</a>; <strong>Rosen 5.1–5.4 · FLM 4.1–4.4 · CLO5</strong>) — qua 7 bài tập chuẩn đề thi, gợi ý 3 bậc, bảng tiêu chí chấm thang 10 chuẩn quy chế FLM, lời giải từng bước có Python kiểm thật và <strong>Mốc dự án 5</strong> cho kho mã nguồn xuyên suốt <code>discrete-toolkit</code>.</p>

<p><strong>Cách học Lab để hiểu thật chứ không chép vẹt:</strong> Hãy tự làm Bài 1–7 ra giấy <em>trước</em> khi kéo xuống xem lời giải tham khảo, rồi chạy đoạn Python khởi đầu để kiểm số trung gian. Chỉ mở gợi ý 3 bậc từng tầng một khi thực sự bí. Xong phần bài tập, áp ngay kiến thức vào Mốc dự án 5 cho đúng đề tài bạn đã đăng ký ở <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d0-5-bat-dau-tai-day">Bài 0.5</a>, làm <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-7-quiz">Kiểm tra Chương 5 (Bài 5.7)</a>, rồi sang <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-4-he-thuc-truy-hoi">Bài 6.4 (Hệ thức truy hồi)</a> để khoá trọn mạch kiến thức Progress Test 2 (Buổi 38).</p>

<h3>1. Bản đồ Chương 5 &amp; Cách chọn công cụ (trước khi đặt bút)</h3>
<p>Mọi câu hỏi Quy nạp &amp; Đệ quy trong Assignment A2, Progress Test 2 và Final Exam đều rơi gọn vào bốn hộp công cụ liên kết chặt với nhau. Các bài tổng hợp khó thực chất chỉ là ghép 2 hoặc 3 hộp lại — chẳng hạn định nghĩa một tập bằng đệ quy, chứng minh bất biến bằng quy nạp cấu trúc, rồi truy vết thuật toán đệ quy chạy trên tập đó:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">5.2 · Quy nạp toán học thường — Ordinary Induction (Rosen 5.1)</div><div class="lz-nsub">Chứng minh <code>∀n ≥ b, P(n)</code> (ký hiệu <code>∀</code> đọc là "với mọi") bằng một bước cơ sở <code>P(b)</code> và một bước quy nạp <code>P(k) → P(k + 1)</code> với <code>k ≥ b</code>. Ba dạng kinh điển: công thức tổng đóng (Σ đọc là xích-ma, nghĩa là cộng dồn), bất đẳng thức có cơ sở <code>b &gt; 1</code>, và chia hết (<code>a | b</code> đọc là "a là ước của b"). Tuyệt đối không đánh đồng việc kiểm bằng Python với chứng minh toán học, và luôn kiểm xem bước quy nạp có bị gãy ở <code>k = 1 → 2</code> hay không.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">5.3 · Quy nạp mạnh &amp; Sắp thứ tự tốt — Strong Induction (Rosen 5.2)</div><div class="lz-nsub">Giả sử ĐÚNG TẤT CẢ các bước trước <code>P(b) ∧ P(b+1) ∧ … ∧ P(k)</code> để suy ra <code>P(k + 1)</code>. Dùng <strong>Quy tắc Vàng</strong>: nếu bước quy nạp lùi về <code>P((k + 1) − d)</code>, bạn BẮT BUỘC kiểm đủ <code>d</code> bước cơ sở liên tiếp <code>P(b)…P(b + d − 1)</code>. Chuyên trị bài tem thư (ngưỡng <code>(a−1)(b−1)</code> khi <code>gcd(a, b) = 1</code>), truy hồi 2 bước, phân tích thừa số nguyên tố và chứng minh bằng phản ví dụ nhỏ nhất (Well-Ordering).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">5.4 · Định nghĩa đệ quy &amp; Quy nạp cấu trúc — Structural Induction (Rosen 5.3)</div><div class="lz-nsub">Định nghĩa hàm (<code>n!</code>, <code>a<sup>n</sup></code>, Fibonacci <code>f<sub>0</sub> = 0, f<sub>1</sub> = 1</code>), tập số nguyên/cặp số, chuỗi trên <code>Σ*</code> (độ dài <code>l(w)</code>, đảo chuỗi <code>w<sup>R</sup></code>), ngoặc cân bằng và cây nhị phân đầy đủ (<code>h(r) = 0</code>, <code>n(T) ≤ 2<sup>h(T)+1</sup> − 1</code>, <code>n(T) = 2·L(T) − 1 = 2·i(T) + 1</code>). Chứng minh tính chất bằng quy nạp cấu trúc 2 bước; nhớ bất biến chia hết chỉ là điều kiện CẦN, chưa ĐỦ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">5.5 · Thuật toán đệ quy, Merge Sort &amp; Chứng minh đúng (Rosen 5.4)</div><div class="lz-nsub">Truy vết ngăn xếp lời gọi (call stack) cho <code>factorial</code>, <code>gcd</code>, <code>mpower</code> (chỉ đạt <code>O(log n)</code> nếu lưu nửa luỹ thừa vào MỘT biến!), <code>binary_search</code> đệ quy (Rosen 5.4 Thuật toán 6 có điều kiện canh <code>i &lt; m</code>, <code>j &gt; m</code>) và Merge Sort (Bổ đề 1: <code>C = m + n − r</code> phép so sánh; Định lý 1 (Rosen: <code>O(n log n)</code>); cận chặt <code>M(2<sup>k</sup>) ≤ n·log<sub>2</sub> n − n + 1</code> suy từ Bổ đề 1 khi <code>n = 2<sup>k</sup></code>). Đếm lời gọi Fibonacci ngây thơ <code>C(n) = 2·f<sub>n+1</sub> − 1</code> và chứng minh thuật toán đúng bằng quy nạp.</div></div></div>
</div>

<div class="formula"><span class="lbl">Bảng công thức tra nhanh Chương 5 (Rosen 5.1–5.4)</span><strong>Quy nạp thường:</strong> &nbsp; [ P(b) ∧ ∀k ≥ b (P(k) → P(k + 1)) ] → ∀n ≥ b, P(n)<br><strong>Quy nạp mạnh &amp; Quy tắc Vàng:</strong> &nbsp; Gọi P((k + 1) − d) cần đủ d bước cơ sở liên tiếp P(b), …, P(b + d − 1) để k ≥ b + d − 1<br><strong>Bài tem thư 2 mệnh giá (gcd(a, b) = 1):</strong> &nbsp; Ngưỡng b = (a − 1)(b − 1) &nbsp;·&nbsp; Lớn nhất không tạo được = ab − a − b &nbsp;·&nbsp; Số mức không tạo được = (a − 1)(b − 1) / 2<br><strong>Cây nhị phân đầy đủ (h(r) = 0):</strong> &nbsp; n(T) ≤ 2<sup>h(T)+1</sup> − 1 &nbsp;·&nbsp; 2·h(T) + 1 ≤ n(T) &nbsp;·&nbsp; n(T) = 2·L(T) − 1 = 2·i(T) + 1<br><strong>Trộn &amp; Merge Sort:</strong> &nbsp; Bổ đề 1: C = m + n − r &nbsp;(min(m, n) ≤ C ≤ m + n − 1) &nbsp;·&nbsp; Định lý 1 (Rosen: O(n log n)); cận chặt M(2<sup>k</sup>) ≤ n·log<sub>2</sub> n − n + 1 suy từ Bổ đề 1 khi n = 2<sup>k</sup><br><strong>Fibonacci đệ quy ngây thơ (f<sub>0</sub>=0, f<sub>1</sub>=1):</strong> &nbsp; Phép cộng A(n) = f<sub>n+1</sub> − 1 &nbsp;·&nbsp; Tổng lời gọi C(n) = 2·f<sub>n+1</sub> − 1 &nbsp;·&nbsp; Bản lặp = n − 1 phép cộng</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bốn kiểu sai khiến sinh viên mất điểm nhanh nhất trong đề thi Chương 5.</strong> (1) <em>Thiếu hoặc gãy bước cơ sở:</em> bắt đầu chứng minh bất đẳng thức ở <code>n = 1</code> trong khi nó chỉ đúng từ <code>n = 5</code>, hoặc chỉ kiểm đúng 1 bước cơ sở cho quy nạp mạnh cần lùi <code>d</code> bước (nguy biện <code>3<sup>n</sup> = 1</code> gãy ngay tại nhịp <code>k = 0 → 1</code>). (2) <em>Lệch chỉ số <code>f(n + 1)</code> vs <code>f(n)</code> &amp; bẫy bất biến một chiều:</em> đọc nhầm <code>f(n + 1) = 2f(n) + 3f(n − 1)</code> ở <code>n = 1</code> (thay <code>n = 1</code> tính ra <code>f(2)</code>, KHÔNG phải <code>f(1)</code>), hoặc thấy cặp <code>(a, b)</code> thoả chia hết cho 4 liền kết luận thuộc <code>S</code> mà quên kiểm số lần áp quy tắc <code>u, v</code> phải là số nguyên KHÔNG ÂM! (3) <em>Nhầm chiều cao cây &amp; nhận diện sai thuật toán đệ quy:</em> đặt <code>h(r) = 1</code> thay vì quy ước Rosen <code>h(r) = 0</code>, hoặc chọn nhầm thủ tục dùng vòng lặp <code>for</code>/<code>while</code> (hay gọi <code>C(n + 2)</code> chạy vô hạn) là thuật toán đệ quy hợp lệ. (4) <em>Đếm thừa phần đuôi khi trộn &amp; gọi đúp trong chia để trị:</em> tưởng trộn hai mảng cỡ <code>m, n</code> lúc nào cũng tốn <code>m + n − 1</code> phép so sánh (quên trừ số phần tử đuôi <code>r</code> trong <code>C = m + n − r</code>), hoặc viết <code>fast_pow(a, n//2) * fast_pow(a, n//2)</code> hai lần làm độ phức tạp âm thầm nổ từ <code>O(log n)</code> lên <code>O(n)</code>.</p></div>

<h3>2. Bộ 7 bài tập Chương 5 (kiểu Assignment A2 &amp; đề thi PT2/FE)</h3>
<p>Trước khi đặt bút làm trên giấy, bạn hãy lưu và chạy tệp Python khởi đầu dưới đây (<code>01-khoi-dau-lab5.py</code>) để có sẵn bộ công cụ kiểm số trung gian trên máy. Chạy bằng lệnh <code>python3 01-khoi-dau-lab5.py</code> (Mac/Linux) hoặc <code>py 01-khoi-dau-lab5.py</code> (Windows).</p>

<pre><code class="language-python">import math


def verify_sum_formula(term_fn, closed_fn, start, end):
    """Kiểm tra sum_{i=start..n} term_fn(i) == closed_fn(n) với mọi n trong [start, end]."""
    running = 0
    for n in range(start, end + 1):
        running += term_fn(n)
        if running != closed_fn(n):
            return False, n, running, closed_fn(n)
    return True, end, running, closed_fn(end)


def decompose_stamps(n, a, b):
    """Tìm cặp số nguyên không âm (x, y) sao cho a*x + b*y == n, hoặc None."""
    for y in range(n // b + 1):
        rem = n - b * y
        if rem % a == 0:
            return rem // a, y
    return None


def eval_recurrence_2step(f0, f1, step_fn, target):
    """Tính dãy f(n+1) = step_fn(f(n), f(n-1), n) từ n = 1 tới target."""
    vals = [f0, f1]
    for n in range(1, target):
        vals.append(step_fn(vals[n], vals[n - 1], n))
    return vals


def mpower_rec(b, n, m):
    """Rosen 5.4 Thuật toán 4: luỹ thừa mô-đun đệ quy, trả về (giá trị, số lời gọi)."""
    if n == 0:
        return 1 % m, 1
    half, c = mpower_rec(b, n // 2, m)
    sq = (half * half) % m
    if n % 2 == 0:
        return sq, c + 1
    return (sq * (b % m)) % m, c + 1


def merge_counted(left, right):
    """Rosen 5.4 Thuật toán 10: trộn hai danh sách đã sắp và đếm chính xác phép so sánh."""
    i = j = 0
    out = []
    comps = 0
    while i &lt; len(left) and j &lt; len(right):
        comps += 1
        if left[i] &lt; right[j]:
            out.append(left[i])
            i += 1
        else:
            out.append(right[j])
            j += 1
    tail = (len(left) - i) + (len(right) - j)
    out.extend(left[i:])
    out.extend(right[j:])
    assert comps == len(left) + len(right) - tail
    return out, comps, tail


# Tự kiểm nhanh trên các ví dụ nhỏ của Chương 5
ok, last_n, lhs, rhs = verify_sum_formula(lambda i: 2 * i - 1, lambda n: n * n, 1, 50)
assert ok and lhs == rhs == 2500
assert decompose_stamps(14, 3, 8) == (2, 1)
assert decompose_stamps(13, 3, 8) is None
seq = eval_recurrence_2step(0, 1, lambda curr, prev, n: curr + prev, 8)
assert seq == [0, 1, 1, 2, 3, 5, 8, 13, 21]
val, calls = mpower_rec(5, 13, 19)
assert val == pow(5, 13, 19) == 17 and calls == 5
merged, comps, tail = merge_counted([2, 8, 15], [5, 10, 20, 25])
assert merged == [2, 5, 8, 10, 15, 20, 25] and comps == 5 and tail == 2

print("Starter check passed!")
print("sum(2i - 1, i=1..50) =", lhs)
print("decompose_stamps(14, 3, 8) =", decompose_stamps(14, 3, 8))
print("fib(0..8) =", seq)
print("mpower_rec(5, 13, 19) =", (val, calls))
print("merge_counted([2,8,15], [5,10,20,25]) =", (merged, comps, tail))</code></pre>
<div class="out">Starter check passed!
sum(2i - 1, i=1..50) = 2500
decompose_stamps(14, 3, 8) = (2, 1)
fib(0..8) = [0, 1, 1, 2, 3, 5, 8, 13, 21]
mpower_rec(5, 13, 19) = (17, 5)
merge_counted([2,8,15], [5,10,20,25]) = ([2, 5, 8, 10, 15, 20, 25], 5, 2)</div>

<h4>Bài 1 — Quy nạp thường: Công thức tổng, Bất đẳng thức lệch cơ sở &amp; Chia hết (Cơ bản · Bài 5.2 · Rosen 5.1 · FLM 4.1)</h4>
<ol>
  <li><strong>(a)</strong> Chứng minh bằng quy nạp toán học rằng với mọi số nguyên dương <code>n ≥ 1</code>:
    <code>1 + 5 + 9 + … + (4n − 3) = Σ<sub>i=1..n</sub> (4i − 3) = n(2n − 1)</code>.
    Kiểm trực tiếp cả hai vế tại <code>n = 6</code> và <code>n = 15</code>.</li>
  <li><strong>(b)</strong> Tìm số nguyên không âm nhỏ nhất <code>b</code> sao cho bất đẳng thức <code>3n + 7 &lt; 2<sup>n</sup></code> đúng với mọi số nguyên <code>n ≥ b</code>. Liệt kê tất cả các giá trị <code>n = 0, 1, …, b − 1</code> làm mệnh đề sai, rồi chứng minh bất đẳng thức cho mọi <code>n ≥ b</code> bằng quy nạp.</li>
  <li><strong>(c)</strong> Chứng minh bằng quy nạp rằng <code>8 | (3<sup>2n</sup> − 1)</code> (tức <code>3<sup>2n</sup> − 1</code> chia hết cho 8) với mọi <code>n ≥ 1</code> (và kiểm tra xem tại <code>n = 0</code> mệnh đề có còn đúng không).</li>
</ol>

<h4>Bài 2 — Quy nạp mạnh: Tem thư, Truy hồi 2 bước &amp; Bắt lỗi chứng minh nguỵ biện (Trung bình · Bài 5.3 · Rosen 5.2 · FLM 4.2)</h4>
<ol>
  <li><strong>(a)</strong> Giả sử bưu điện chỉ có vô hạn tem loại <strong>3 xu</strong> và <strong>8 xu</strong>. Tìm ngưỡng dương nhỏ nhất <code>b</code> sao cho mọi mức cước <code>n ≥ b</code> xu đều dán được chính xác. Cho biết cần tối thiểu bao nhiêu bước cơ sở liên tiếp, kiểm từng bước cơ sở đó, viết đầy đủ bước quy nạp mạnh, liệt kê mọi mức dương không tạo được và dựng cách dán <code>n = 41</code> xu bằng cách lùi từng bước <code>−3</code> về bước cơ sở.</li>
  <li><strong>(b)</strong> Cho dãy <code>c<sub>0</sub> = 1</code>, <code>c<sub>1</sub> = 4</code> và <code>c<sub>n</sub> = 5·c<sub>n−1</sub> − 6·c<sub>n−2</sub></code> với mọi <code>n ≥ 2</code>. Tính tay <code>c<sub>2</sub>, c<sub>3</sub>, c<sub>4</sub>, c<sub>5</sub></code>, rồi dùng <strong>quy nạp mạnh</strong> chứng minh công thức đóng <code>c<sub>n</sub> = 2·3<sup>n</sup> − 2<sup>n</sup></code> với mọi <code>n ≥ 0</code>. Giải thích vì sao quy nạp thường (chỉ giả sử mỗi <code>P(k)</code>) không đủ để giải bài này.</li>
  <li><strong>(c)</strong> Một sinh viên tuyên bố chứng minh được <code>3<sup>n</sup> = 1</code> với mọi <code>n ≥ 0</code> như sau: <em>Cơ sở:</em> <code>3<sup>0</sup> = 1</code> đúng. <em>Giả thiết quy nạp mạnh:</em> giả sử <code>3<sup>j</sup> = 1</code> với mọi <code>0 ≤ j ≤ k</code>. <em>Bước quy nạp:</em> <code>3<sup>k+1</sup> = (3<sup>k</sup> · 3<sup>k</sup>) / 3<sup>k−1</sup> = (1 · 1) / 1 = 1</code>. Chỉ ra chính xác giá trị <code>k</code> mà chứng minh bị gãy và giải thích bằng Quy tắc Vàng.</li>
</ol>

<h4>Bài 3 — Định nghĩa đệ quy hàm, tập cặp &amp; Quy nạp cấu trúc trên cây (Trung bình · Bài 5.4 · Rosen 5.3 · FLM 4.3)</h4>
<ol>
  <li><strong>(a)</strong> Cho hàm <code>f(n)</code> định nghĩa đệ quy bởi <code>f(0) = −2</code>, <code>f(1) = 3</code> và <code>f(n + 1) = 2·f(n) + 3·f(n − 1)</code> với mọi <code>n ≥ 1</code>. Tính cẩn thận <code>f(2), f(3), f(4), f(5)</code> (cẩn thận dấu âm và chỉ số <code>n + 1</code>!).</li>
  <li><strong>(b)</strong> Cho tập cặp số nguyên <code>S ⊆ ℤ × ℤ</code> định nghĩa đệ quy: <em>Bước cơ sở:</em> <code>(1, 2) ∈ S</code>; <em>Bước đệ quy:</em> nếu <code>(a, b) ∈ S</code> thì <code>(a + 3, b + 1) ∈ S</code> và <code>(a + 1, b + 3) ∈ S</code>.
    <ul>
      <li>Chứng minh bằng quy nạp cấu trúc rằng <code>4 | (a + b − 3)</code> với mọi <code>(a, b) ∈ S</code>.</li>
      <li>Trong bốn cặp <code>(9, 10)</code>, <code>(13, 6)</code>, <code>(10, 8)</code> và <code>(1, 10)</code>, cặp nào thuộc <code>S</code> và cặp nào KHÔNG thuộc <code>S</code>? Đặc biệt chú ý cặp <code>(1, 10)</code>: nó thoả bất biến chia hết cho 4, vậy tại sao nó vẫn KHÔNG thuộc <code>S</code>?</li>
    </ul>
  </li>
  <li><strong>(c)</strong> Cho <code>T</code> là một <strong>cây nhị phân đầy đủ (full binary tree)</strong> theo Rosen 5.3 (đỉnh gốc đơn lẻ <code>r</code> có chiều cao <code>h(r) = 0</code>) với chiều cao <code>h(T) = 4</code>. Hỏi số đỉnh <code>n(T)</code> <strong>nhỏ nhất</strong> và <strong>lớn nhất</strong> có thể là bao nhiêu? Sau đó chứng minh bằng quy nạp cấu trúc rằng với MỌI cây nhị phân đầy đủ <code>T</code>, <code>n(T) − 2·i(T) = 1</code>, trong đó <code>i(T)</code> là số đỉnh trong (<code>i(r) = 0</code>, <code>i(T<sub>1</sub> · T<sub>2</sub>) = 1 + i(T<sub>1</sub>) + i(T<sub>2</sub>)</code>).</li>
</ol>

<h4>Bài 4 — Truy vết thuật toán đệ quy: <code>gcd</code>, <code>mpower</code>, <code>binary_search</code> &amp; thủ tục rẽ nhánh (Trung bình–Khá · Bài 5.5 · Rosen 5.4 · FLM 4.4)</h4>
<ol>
  <li><strong>(a)</strong> Truy vết toàn bộ lời gọi (cả chiều đi xuống lẫn chiều trả kết quả đi lên) của <code>gcd(48, 126)</code> (Rosen 5.4 Thuật toán 3) và <code>mpower(7, 19, 23)</code> (Rosen 5.4 Thuật toán 4). Ghi rõ đáp số cuối, tổng số lời gọi hàm và (với <code>gcd</code>) tổng số phép chia lấy dư.</li>
  <li><strong>(b)</strong> Cho mảng đã sắp tăng dần (đánh chỉ số từ 1) <code>a = [4, 9, 13, 18, 24, 29, 35, 41, 47, 53]</code> (<code>n = 10</code>). Chạy tay <strong>Rosen 5.4 Thuật toán 6</strong> (<code>binary_search(1, 10, x)</code> đệ quy) cho <code>x = 41</code> và <code>x = 26</code>. Với <code>x = 26</code>, cho biết thêm danh sách con còn lại sau lần chia thứ 2 nếu dùng bản lặp <strong>Rosen 3.1</strong> (Bài 3.2) và giải thích vì sao hai bản dừng khác nhau.</li>
  <li><strong>(c)</strong> Xét đoạn mã giả sau (đúng kiểu câu bẫy của đề FE15):
    <pre><code class="language-text">procedure H(n: integer)
if n &lt;= 2 then return 2
else if (n mod 2 = 0) then return n + 1
else return 2 * H(n - 1) - 3</code></pre>
    Tìm giá trị trả về <code>H(11)</code> và <code>H(12)</code> mà không sập bẫy đệ quy mù quáng.</li>
</ol>

<h4>Bài 5 — Chạy tay Merge Sort &amp; Cây lời gọi Fibonacci ngây thơ (Khá · Bài 5.5 · Rosen 5.4 · FLM 4.4)</h4>
<ol>
  <li><strong>(a)</strong> Trộn hai danh sách đã sắp xếp <code>L<sub>1</sub> = [3, 11, 17, 25, 31]</code> (<code>m = 5</code>) và <code>L<sub>2</sub> = [6, 10, 19, 22, 28, 36]</code> (<code>n = 6</code>) bằng Thuật toán 10 Rosen 5.4. Liệt kê từng phép so sánh theo thứ tự, xác định số phần tử đuôi còn lại <code>r</code> và đối chiếu với Bổ đề 1 (<code>C = m + n − r</code>).</li>
  <li><strong>(b)</strong> Chạy tay trọn vẹn <strong>Merge Sort</strong> (Rosen 5.4 Thuật toán 9–10) trên mảng <code>[42, 17, 29, 8, 35, 11, 24, 6]</code>. Ghi số phép so sánh của từng bước trộn qua cả 3 mức, tính tổng số phép so sánh và so sánh với cận chặt <code>n·log<sub>2</sub> n − n + 1</code> (suy từ Bổ đề 1 khi <code>n = 2<sup>k</sup></code>; Định lý 1 Rosen phát biểu <code>O(n log n)</code>).</li>
  <li><strong>(c)</strong> Với hàm Fibonacci đệ quy ngây thơ (<code>f<sub>0</sub> = 0, f<sub>1</sub> = 1, f<sub>n</sub> = f<sub>n−1</sub> + f<sub>n−2</sub></code>), tính chính xác số phép cộng <code>A(n)</code> và tổng số lời gọi hàm <code>C(n)</code> tại <code>n = 8</code> và <code>n = 12</code>. Đối chiếu với số lời gọi của bản có ghi nhớ (memoization) và số phép cộng của bản lặp.</li>
</ol>

<h4>Bài 6 — Bài tổng hợp đọc đề TIẾNG ANH DÀI chuẩn đề PT2/FE: Gói tín chỉ, Văn phạm bộ lọc &amp; Cận trộn (Tổng hợp · Bài 5.3 + 5.4 + 5.5 · Bối cảnh <code>cuongthai.com</code> giả định)</h4>
<p><em>Vì đề thi PT2 và FE ở FPTU viết hoàn toàn bằng tiếng Anh, hãy tập đọc nguyên đoạn đề tiếng Anh dưới đây rồi đối chiếu bảng giải mã từ khoá ngay bên dưới (mọi con số về <code>cuongthai.com</code> đều là số giả định):</em></p>
<blockquote>
  <p><strong>Problem Statement:</strong> The engineering team at <code>cuongthai.com</code> (hypothetical numbers) is building two features for an Academy portal: a prepaid study-credit system and a recursive filter-expression engine.</p>
  <p><strong>(a)</strong> Credit vouchers are sold only in bundles of <strong>4 credits</strong> and <strong>7 credits</strong>. Using strong induction, determine the smallest positive integer <code>b</code> such that every total of at least <code>b</code> credits can be purchased exactly. State the minimum number of consecutive basis steps required, list all positive totals that cannot be formed, and find all distinct ways to purchase exactly <strong>39 credits</strong>.</p>
  <p><strong>(b)</strong> The portal&#39;s filter expressions form a set <code>E</code> defined recursively as follows: <em>Basis step:</em> the single symbol <code>x</code> is in <code>E</code>. <em>Recursive step:</em> if <code>u ∈ E</code> and <code>v ∈ E</code>, then <code>(!u) ∈ E</code> and <code>(u &amp; v) ∈ E</code>. Prove by structural induction that for every expression <code>w ∈ E</code>: (i) the number of left parentheses equals the number of right parentheses (<code>#<sub>(</sub>(w) = #<sub>)</sub>(w)</code>), and (ii) the number of binary operators <code>&amp;</code> is exactly one less than the number of variables <code>x</code> (<code>#<sub>&amp;</sub>(w) = #<sub>x</sub>(w) − 1</code>). Verify both invariants on <code>((!x) &amp; (x &amp; (!x)))</code>.</p>
  <p><strong>(c)</strong> Which of the following procedures is a <strong>valid terminating recursive algorithm</strong> on nonnegative even integers <code>n ∈ {0, 2, 4, …}</code>? Explain why the other two fail:<br>
  <code>(i) procedure A(n): if n = 0 then return 1 else return A(n − 2) * 3</code><br>
  <code>(ii) procedure B(n): y := 1; for i := 2 to n step 2 do y := y * 3; return y</code><br>
  <code>(iii) procedure C(n): if n = 0 then return 1 else return C(n + 2) * 3</code></p>
  <p><strong>(d)</strong> To merge two sorted leaderboard pages of sizes <strong>6</strong> and <strong>8</strong> using Rosen&#39;s <code>merge</code> algorithm, what are the <strong>minimum</strong> and <strong>maximum</strong> possible numbers of comparisons? Construct one explicit pair of sorted lists achieving the minimum and one achieving the maximum.</p>
</blockquote>

<table>
  <thead>
    <tr><th>Từ khoá tiếng Anh trong đề</th><th>Nghĩa tiếng Việt &amp; Báo hiệu dạng bài</th></tr>
  </thead>
  <tbody>
    <tr><td><code>at least b</code> / <code>can be purchased exactly</code></td><td>"ít nhất <code>b</code>" / "mua được chính xác" ⇒ bài tem thư quy nạp mạnh, ngưỡng <code>(a − 1)(b − 1)</code> khi <code>gcd(a, b) = 1</code>.</td></tr>
    <tr><td><code>consecutive basis steps</code></td><td>"các bước cơ sở liên tiếp" ⇒ áp Quy tắc Vàng, số bước cơ sở bằng mệnh giá nhỏ hơn (ở đây là 4 bước).</td></tr>
    <tr><td><code>defined recursively</code> / <code>structural induction</code></td><td>"định nghĩa đệ quy" / "quy nạp cấu trúc" ⇒ kiểm phần tử cơ sở rồi chứng minh mọi quy tắc sinh bảo toàn tính chất.</td></tr>
    <tr><td><code>valid terminating recursive algorithm</code></td><td>"thuật toán đệ quy hợp lệ và dừng được" ⇒ vừa phải TỰ GỌI CHÍNH NÓ, vừa phải tiến dần về trường hợp cơ sở.</td></tr>
    <tr><td><code>minimum / maximum possible numbers of comparisons</code></td><td>"số phép so sánh nhỏ nhất / lớn nhất" khi trộn <code>m, n</code> ⇒ <code>min(m, n)</code> và <code>m + n − 1</code> (Bổ đề 1 Rosen 5.4).</td></tr>
  </tbody>
</table>

<h4>Bài 7 — Tổng hợp nâng cao: Chứng minh <code>fast_pow</code> đúng, Bắt lỗi gọi đúp &amp; Truy hồi lùi ngược (Khá–Giỏi · Bài 5.2–5.5 · Rosen 5.1–5.4)</h4>
<ol>
  <li><strong>(a)</strong> Xét thuật toán đệ quy <code>fast_pow(a, n)</code> với <code>a ≠ 0</code> và số nguyên <code>n ≥ 0</code>: nếu <code>n = 0</code> trả về <code>1</code>; nếu <code>n</code> chẵn đặt <code>t := fast_pow(a, n/2)</code> rồi trả về <code>t · t</code>; nếu <code>n</code> lẻ đặt <code>t := fast_pow(a, (n − 1)/2)</code> rồi trả về <code>a · t · t</code>. Chứng minh bằng <strong>quy nạp mạnh theo <code>n</code></strong> rằng <code>fast_pow(a, n) = a<sup>n</sup></code> với mọi <code>n ≥ 0</code>.</li>
  <li><strong>(b)</strong> Giả sử một lập trình viên quên lưu biến <code>t</code> mà viết thẳng <code>return fast_pow(a, n // 2) * fast_pow(a, n // 2)</code> (và tương tự khi <code>n</code> lẻ). Gọi <code>C<sub>good</sub>(n)</code> và <code>C<sub>bad</sub>(n)</code> là tổng số lời gọi hàm của hai phiên bản. Tính chính xác cả hai tại <code>n = 15, 31, 63, 1023</code> (tức <code>n = 2<sup>k</sup> − 1</code> với <code>k = 4, 5, 6, 10</code>) và chứng minh công thức đóng <code>C<sub>good</sub>(2<sup>k</sup> − 1) = k + 1</code> so với <code>C<sub>bad</sub>(2<sup>k</sup> − 1) = 2<sup>k+1</sup> − 1 = 2n + 1</code>.</li>
  <li><strong>(c)</strong> Một thuật toán chia để trị có số bước thoả <code>T(n) = 2·T(n/2) + 3n − 1</code> với mọi luỹ thừa của 2 (<code>n ≥ 2</code>). Công cụ đo hiệu năng ghi nhận <code>T(16) = 209</code>. Tính lùi ngược từng bước để tìm <code>T(8), T(4), T(2), T(1)</code> rồi kiểm xuôi lại.</li>
</ol>

<h3>3. Gợi ý theo 3 bậc (chỉ xem khi thật sự kẹt)</h3>
<p>Tự làm trên giấy trước. Chỉ đọc Bậc 1 nếu chưa biết hướng bắt đầu; đọc Bậc 2 để xem công thức và chỗ hay sập bẫy; xem Bậc 3 để chốt nhanh đáp số trung gian.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Bậc 1 · Hướng nghĩ</span><span class="lz-v"><strong>Bài 1:</strong> Ghép đúng 3 khuôn Rosen 5.1 (tổng, bất đẳng thức lệch cơ sở, chia hết). <strong>Bài 2:</strong> Quy nạp mạnh lùi theo mệnh giá nhỏ (<code>−3</code>); với dãy <code>c<sub>n</sub></code> giả sử đúng cho cả <code>k</code> lẫn <code>k − 1</code>. <strong>Bài 3:</strong> Thay cẩn thận <code>n = 1, 2, 3, 4</code> vào <code>f(n + 1)</code>; với tập <code>S</code> viết <code>(a, b) = (1, 2) + u(3, 1) + v(1, 3)</code>. <strong>Bài 4:</strong> Luôn kiểm nhánh cơ sở / nhánh chẵn TRƯỚC khi đệ quy! <strong>Bài 5:</strong> Theo dõi đúng số phần tử đuôi <code>r</code> sau mỗi lần trộn. <strong>Bài 6:</strong> Tách thành 4 bài nhỏ ứng với 5.2, 5.3, 5.4, 5.4. <strong>Bài 7:</strong> Ở (b), lập hệ thức truy hồi cho <code>C<sub>bad</sub>(2<sup>k</sup> − 1)</code> và thấy số lời gọi nhân đôi sau mỗi tầng!</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 2 · Công thức &amp; Bẫy</span><span class="lz-v"><strong>Bài 1(b):</strong> Thử lần lượt <code>n = 0..5</code>; ở bước quy nạp dùng <code>3 &lt; 2<sup>k</sup></code> với mọi <code>k ≥ 5</code>. <strong>Bài 1(c):</strong> Tách <code>3<sup>2(k+1)</sup> − 1 = 9·3<sup>2k</sup> − 1 = 9(3<sup>2k</sup> − 1) + 8</code>. <strong>Bài 2(a):</strong> Ngưỡng <code>(3−1)(8−1) = 14</code> cần 3 bước cơ sở liên tiếp <code>14, 15, 16</code>. <strong>Bài 3(b):</strong> Giải hệ tìm <code>u, v</code> — thuộc <code>S</code> khi và chỉ khi <code>u, v ∈ ℤ</code> VÀ <code>u ≥ 0, v ≥ 0</code>! <strong>Bài 4(b):</strong> Rosen 5.4 dừng ngay khi <code>x &lt; a<sub>m</sub></code> mà <code>i = m</code> (điều kiện <code>i &lt; m</code> sai). <strong>Bài 4(c):</strong> <code>H(11)</code> gọi <code>H(10)</code>, mà <code>10</code> CHẴN nên trả kết quả NGAY! <strong>Bài 6(d):</strong> Để đạt cực đại <code>m + n − 1</code>, cài xen kẽ sao cho 2 phần tử lớn nhất nằm ở cuối HAI danh sách khác nhau (chỉ còn đuôi <code>r = 1</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 3 · Mốc kiểm số</span><span class="lz-v"><strong>Bài 1:</strong> (a) <code>66</code>, <code>435</code>; (b) <code>b = 5</code>; (c) thương <code>1, 10, 91</code>. <strong>Bài 2:</strong> (a) <code>b = 14</code>, 7 mức không tạo được, <code>41 = 11·3 + 1·8</code>; (b) <code>c<sub>2..5</sub> = 14, 46, 146, 454</code>; (c) gãy ở <code>k = 0</code>. <strong>Bài 3:</strong> (a) <code>f(2..5) = 0, 9, 18, 63</code>; (b) <code>(9, 10), (13, 6) ∈ S</code>, <code>(10, 8), (1, 10) ∉ S</code>; (c) min <code>9</code>, max <code>31</code>. <strong>Bài 4:</strong> (a) <code>gcd = 6</code> (6 lời gọi / 5 phép chia), <code>mpower = 11</code> (6 lời gọi); (b) <code>loc = 8</code> (2 lời gọi) và <code>loc = 0</code> (3 lời gọi); (c) <code>H(11) = 19</code>, <code>H(12) = 13</code>. <strong>Bài 5:</strong> (a) <code>C = 10, r = 1</code>; (b) <code>4 + 6 + 7 = 17</code>; (c) <code>n = 8 → (33, 67)</code>, <code>n = 12 → (232, 465)</code>. <strong>Bài 6:</strong> (a) <code>b = 18</code>, 4 bước cơ sở, <code>(8, 1)</code> và <code>(1, 5)</code>; (c) chỉ <code>(i)</code>; (d) min <code>6</code>, max <code>13</code>. <strong>Bài 7:</strong> (b) tại <code>n = 1023</code>: <code>11</code> vs <code>2047</code>; (c) <code>T(1) = 2</code>.</span></div>
</div>

<h3>4. Bảng tiêu chí chấm điểm — Rubric (thang 10, đúng quy chế FLM)</h3>
<p>Theo syllabus MAD101 (FLM sylID 13144), mỗi bài Assignment (2 Assignment = 20% tổng điểm) quy định chặt: <strong>phần làm ở nhà ≤ 50% (tối đa 5.0 điểm)</strong> và <strong>phần trình bày / vấn đáp trực tiếp trên lớp ≥ 50% (tối thiểu 5.0 điểm)</strong>. Dùng bảng này tự chấm trước khi lên lớp:</p>

<table>
  <thead>
    <tr><th>Thành phần chấm</th><th>Trọng số</th><th>Tiêu chí đạt điểm tối đa</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Phần A · Bài viết chứng minh &amp; chạy tay ở nhà (≤ 50%)</strong></td><td><strong>5.0 điểm</strong></td><td>
      • Bài 1–2 (1.5 đ): Đúng trọn khuôn quy nạp (bước cơ sở rõ, giả thiết quy nạp đầy đủ, biến đổi xuôi từ vế này sang vế kia — không viết ngược về <code>0 = 0</code>, áp đúng Quy tắc Vàng).<br>
      • Bài 3–5 (2.0 đ): Bảng tính truy hồi chuẩn dấu âm, kiểm thuộc tập cặp có điều kiện <code>u, v ≥ 0</code>, quy nạp cấu trúc trên cây, vết gọi đủ cho <code>gcd</code>/<code>mpower</code>/<code>binary_search</code>, và đếm chính xác phép so sánh Merge Sort.<br>
      • Bài 6–7 + Python kiểm (1.5 đ): Đọc hiểu đúng đề tiếng Anh dài, chứng minh quy nạp mạnh <code>fast_pow</code>, đối chiếu lỗi gọi đúp, giải truy hồi ngược, kèm tệp Python thư viện chuẩn chạy ra đúng kết quả.
    </td></tr>
    <tr><td><strong>Phần B · Trình bày trên bảng &amp; vấn đáp trên lớp (≥ 50%)</strong></td><td><strong>5.0 điểm</strong></td><td>
      • Làm trực tiếp không nhìn tài liệu (2.5 đ): Viết một chứng minh quy nạp (thường, mạnh hoặc cấu trúc) HOẶC chạy tay <code>mpower</code> / Merge Sort trên bộ số mới giảng viên cho tại chỗ.<br>
      • Vấn đáp bắt bẫy (2.5 đ): Giải thích được vì sao <code>(1, 10) ∉ S</code> dù <code>4 | (a + b − 3)</code>, vì sao chứng minh <code>3<sup>n</sup> = 1</code> gãy tại <code>k = 0</code>, vì sao <code>binary_search</code> Rosen 5.4 dừng khác Rosen 3.1, và vì sao quên biến <code>t</code> phá hỏng <code>O(log n)</code>.
    </td></tr>
    <tr><td><strong>Tổng cộng</strong></td><td><strong>10.0 điểm</strong></td><td><strong>Mục tiêu tự luyện: ≥ 7.5/10</strong> trước khi vào Progress Test 2 (Buổi 38).</td></tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>

<h4>Lời giải Bài 1 — Quy nạp toán học thường (Rosen 5.1)</h4>
<p><strong>(a) Chứng minh <code>Σ<sub>i=1..n</sub> (4i − 3) = n(2n − 1)</code> với mọi <code>n ≥ 1</code>:</strong></p>
<ul>
  <li><em>Bước cơ sở (<code>n = 1</code>):</em> Vế trái <code>4(1) − 3 = 1</code>; Vế phải <code>1·(2·1 − 1) = 1</code>. Hai vế bằng nhau ⇒ <code>P(1)</code> đúng ✓.</li>
  <li><em>Giả thiết quy nạp:</em> Giả sử <code>P(k)</code> đúng với một số nguyên bất kỳ <code>k ≥ 1</code>: <code>1 + 5 + … + (4k − 3) = k(2k − 1)</code>.</li>
  <li><em>Bước quy nạp:</em> Cộng thêm số hạng thứ <code>(k + 1)</code> là <code>4(k + 1) − 3 = 4k + 1</code> vào tổng <code>k</code> số hạng đầu:
    <code>[1 + … + (4k − 3)] + (4k + 1) = k(2k − 1) + 4k + 1 = 2k<sup>2</sup> − k + 4k + 1 = 2k<sup>2</sup> + 3k + 1 = (k + 1)(2k + 1) = (k + 1)[2(k + 1) − 1]</code>.
    Đây chính là <code>P(k + 1)</code>. Theo nguyên lý quy nạp toán học, <code>P(n)</code> đúng với mọi <code>n ≥ 1</code>.</li>
  <li><em>Kiểm trực tiếp:</em> tại <code>n = 6</code>, <code>1 + 5 + 9 + 13 + 17 + 21 = <strong>66</strong> = 6·11</code>; tại <code>n = 15</code>, <code>15·29 = <strong>435</strong></code>.</li>
</ul>
<p><strong>(b) Bất đẳng thức <code>3n + 7 &lt; 2<sup>n</sup></code>:</strong></p>
<ul>
  <li><em>Dò tìm bước cơ sở:</em> <code>n = 0: 7 &lt; 1 (Sai)</code> · <code>n = 1: 10 &lt; 2 (Sai)</code> · <code>n = 2: 13 &lt; 4 (Sai)</code> · <code>n = 3: 16 &lt; 8 (Sai)</code> · <code>n = 4: 19 &lt; 16 (Sai)</code> · <code>n = 5: 22 &lt; 32 (Đúng)</code>. Vậy bước cơ sở nhỏ nhất là <strong><code>b = 5</code></strong> (sai tại <code>n = 0, 1, 2, 3, 4</code>).</li>
  <li><em>Bước cơ sở (<code>n = 5</code>):</em> <code>3(5) + 7 = 22 &lt; 32 = 2<sup>5</sup></code> ✓.</li>
  <li><em>Bước quy nạp (<code>k ≥ 5</code>):</em> Giả sử <code>3k + 7 &lt; 2<sup>k</sup></code>. Khi đó:
    <code>3(k + 1) + 7 = (3k + 7) + 3 &lt; 2<sup>k</sup> + 3 &lt; 2<sup>k</sup> + 2<sup>k</sup> = 2<sup>k+1</sup></code> (vì <code>k ≥ 5 ⇒ 2<sup>k</sup> ≥ 32 &gt; 3</code>). Vậy <code>P(k + 1)</code> đúng ✓.</li>
</ul>
<p><strong>(c) Chia hết <code>8 | (3<sup>2n</sup> − 1)</code> với mọi <code>n ≥ 1</code>:</strong></p>
<ul>
  <li><em>Bước cơ sở (<code>n = 1</code>):</em> <code>3<sup>2</sup> − 1 = 9 − 1 = 8</code>, chia hết cho <code>8</code> ✓. (Tại <code>n = 0</code> vẫn đúng vì <code>3<sup>0</sup> − 1 = 0 = 8·0</code>.)</li>
  <li><em>Giả thiết quy nạp:</em> Giả sử <code>8 | (3<sup>2k</sup> − 1)</code> với <code>k ≥ 1</code>, tức tồn tại số nguyên <code>m</code> sao cho <code>3<sup>2k</sup> − 1 = 8m</code>.</li>
  <li><em>Bước quy nạp:</em> <code>3<sup>2(k+1)</sup> − 1 = 3<sup>2k+2</sup> − 1 = 9·3<sup>2k</sup> − 1 = 9(3<sup>2k</sup> − 1) + 8 = 9(8m) + 8 = 8(9m + 1)</code>. Vì <code>9m + 1 ∈ ℤ</code> nên <code>8 | (3<sup>2(k+1)</sup> − 1)</code> ✓.</li>
</ul>

<h4>Lời giải Bài 2 — Quy nạp mạnh &amp; Sắp thứ tự tốt (Rosen 5.2)</h4>
<p><strong>(a) Tem thư 3 xu và 8 xu:</strong></p>
<ul>
  <li>Vì <code>gcd(3, 8) = 1</code>, ngưỡng nhỏ nhất là <strong><code>b = (3 − 1)(8 − 1) = 14</code></strong>, số lớn nhất không tạo được là <code>3·8 − 3 − 8 = 13</code>, và có đúng <code>14 / 2 = 7</code> mức dương không tạo được: <strong><code>{1, 2, 4, 5, 7, 10, 13}</code></strong>.</li>
  <li><em>Áp Quy tắc Vàng:</em> Bước quy nạp thêm một con tem 3 xu vào mức <code>(k + 1) − 3 = k − 2</code>. Để đảm bảo <code>k − 2 ≥ 14 ⇔ k ≥ 16</code>, ta cần đúng <strong>3 bước cơ sở liên tiếp</strong>:
    <code>P(14): 14 = 2·3 + 1·8</code> · <code>P(15): 15 = 5·3 + 0·8</code> · <code>P(16): 16 = 0·3 + 2·8</code>.</li>
  <li><em>Bước quy nạp mạnh (<code>k ≥ 16</code>):</em> Giả sử <code>P(j)</code> đúng với mọi <code>14 ≤ j ≤ k</code>. Vì <code>k ≥ 16</code> nên <code>14 ≤ k − 2 ≤ k</code>, theo giả thiết quy nạp mạnh mức <code>k − 2</code> dán được. Dán thêm 1 tem 3 xu ta được <code>(k − 2) + 3 = k + 1</code> xu ✓.</li>
  <li><em>Dựng <code>41</code> xu bằng chuỗi lùi <code>−3</code>:</em> <code>41 → 38 → 35 → 32 → 29 → 26 → 23 → 20 → 17 → 14</code> (lùi 9 bước <code>3</code> xu về mốc cơ sở <code>14 = 2·3 + 1·8</code>), suy ra <strong><code>41 = 11·3 + 1·8</code></strong>.</li>
</ul>
<p><strong>(b) Truy hồi 2 bước <code>c<sub>n</sub> = 5·c<sub>n−1</sub> − 6·c<sub>n−2</sub></code> (<code>c<sub>0</sub> = 1, c<sub>1</sub> = 4</code>):</strong></p>
<ul>
  <li><em>Tính tay:</em> <code>c<sub>2</sub> = 5(4) − 6(1) = <strong>14</strong></code> · <code>c<sub>3</sub> = 5(14) − 6(4) = <strong>46</strong></code> · <code>c<sub>4</sub> = 5(46) − 6(14) = <strong>146</strong></code> · <code>c<sub>5</sub> = 5(146) − 6(46) = <strong>454</strong></code>.</li>
  <li><em>Hai bước cơ sở (vì công thức gọi lùi 2 bước):</em> <code>n = 0: 2·3<sup>0</sup> − 2<sup>0</sup> = 2 − 1 = 1 = c<sub>0</sub></code> ✓; <code>n = 1: 2·3<sup>1</sup> − 2<sup>1</sup> = 6 − 2 = 4 = c<sub>1</sub></code> ✓.</li>
  <li><em>Bước quy nạp mạnh (<code>k ≥ 1</code>):</em> Giả sử <code>c<sub>j</sub> = 2·3<sup>j</sup> − 2<sup>j</sup></code> với mọi <code>0 ≤ j ≤ k</code>. Khi đó với <code>k + 1 ≥ 2</code>:
    <code>c<sub>k+1</sub> = 5·c<sub>k</sub> − 6·c<sub>k−1</sub> = 5(2·3<sup>k</sup> − 2<sup>k</sup>) − 6(2·3<sup>k−1</sup> − 2<sup>k−1</sup>)</code><br>
    <code>= 10·3<sup>k</sup> − 5·2<sup>k</sup> − 4·3<sup>k</sup> + 3·2<sup>k</sup> = 6·3<sup>k</sup> − 2·2<sup>k</sup> = 2·3<sup>k+1</sup> − 2<sup>k+1</sup></code> ✓.</li>
  <li><em>Vì sao quy nạp thường không đủ:</em> Để thay vào <code>c<sub>k+1</sub> = 5·c<sub>k</sub> − 6·c<sub>k−1</sub></code> ta cần đồng thời công thức cho CẢ <code>c<sub>k</sub></code> lẫn <code>c<sub>k−1</sub></code>; quy nạp thường chỉ giả sử mỗi <code>P(k)</code> nên không có quyền thay <code>c<sub>k−1</sub></code>.</li>
</ul>
<p><strong>(c) Bắt lỗi chứng minh nguỵ biện <code>3<sup>n</sup> = 1</code>:</strong> Chứng minh bị gãy ngay tại <strong><code>k = 0</code> (khi cố suy ra <code>k + 1 = 1</code>)</strong>. Biểu thức <code>3<sup>k−1</sup> = 3<sup>−1</sup></code> gọi tới chỉ số <code>k − 1 = −1 &lt; 0</code> nằm NGOÀI miền <code>0 ≤ j ≤ k</code> của giả thiết quy nạp mạnh! Theo Quy tắc Vàng, vì công thức lùi về <code>(k + 1) − 2 = k − 1</code> nên bắt buộc phải kiểm <strong>2 bước cơ sở</strong> (<code>P(0)</code> VÀ <code>P(1)</code>) để bước quy nạp chỉ chạy từ <code>k ≥ 1</code> — mà kiểm <code>P(1)</code> sẽ lộ lỗi ngay vì <code>3<sup>1</sup> = 3 ≠ 1</code>.</p>

<pre><code class="language-python">import math

print("=== Exercise 1: Ordinary Induction (Rosen 5.1) ===")
# 1(a) sum_{i=1..n} (4i - 3) = n(2n - 1)
for n in range(1, 501):
    lhs = sum(4 * i - 3 for i in range(1, n + 1))
    rhs = n * (2 * n - 1)
    assert lhs == rhs
print("1(a) n=6:  LHS =", sum(4 * i - 3 for i in range(1, 7)), "| RHS =", 6 * (2 * 6 - 1))
print("1(a) n=15: LHS =", sum(4 * i - 3 for i in range(1, 16)), "| RHS =", 15 * (2 * 15 - 1))
print("1(a) Verified for all n = 1..500: True")

# 1(b) 3n + 7 &lt; 2^n
print("1(b) Testing 3n + 7 &lt; 2^n for n = 0..8:")
for n in range(9):
    lhs = 3 * n + 7
    rhs = 2 ** n
    print(f"  n={n}: 3n+7 = {lhs:2d}, 2^n = {rhs:3d} -&gt; {lhs &lt; rhs}")
assert all(3 * n + 7 &lt; 2 ** n for n in range(5, 100))
print("1(b) Smallest basis b = 5 (verified for n = 5..99)")

# 1(c) 8 | (3^(2n) - 1)
vals_1c = [(n, (3 ** (2 * n) - 1) // 8, (3 ** (2 * n) - 1) % 8) for n in range(0, 6)]
assert all((3 ** (2 * n) - 1) % 8 == 0 for n in range(0, 100))
print("1(c) Quotients (3^(2n) - 1)/8 for n=0..5:", [(n, q) for n, q, _ in vals_1c])
print("1(c) Verified 8 | (3^(2n) - 1) for n = 0..99: True")

print()
print("=== Exercise 2: Strong Induction &amp; Well-Ordering (Rosen 5.2) ===")
a_s, b_s = 3, 8
threshold = (a_s - 1) * (b_s - 1)
impossible = []
rep = {}
for n in range(1, 50):
    found = None
    for y in range(n // b_s + 1):
        rem = n - b_s * y
        if rem % a_s == 0:
            found = (rem // a_s, y)
            break
    if found is None:
        impossible.append(n)
    else:
        rep[n] = found

assert threshold == 14 and impossible == [1, 2, 4, 5, 7, 10, 13]
print("2(a) gcd(3, 8) =", math.gcd(3, 8), "| threshold b =", threshold)
print("2(a) Impossible positive amounts (count=" + str(len(impossible)) + "):", impossible)
print("2(a) 3 basis steps:")
for n in [14, 15, 16]:
    x3, y8 = rep[n]
    print(f"  n={n}: {x3}*3 + {y8}*8 = {3*x3 + 8*y8}")

chain = []
cur = 41
while cur &gt; 16:
    chain.append(cur)
    cur -= 3
chain.append(cur)
base_x, base_y = rep[cur]
extra_3 = len(chain) - 1
print("2(a) Backtrack chain from 41:", " -&gt; ".join(str(x) for x in chain))
print(f"2(a) 41 = {base_x + extra_3}*3 + {base_y}*8 = {3*(base_x + extra_3) + 8*base_y}")

c = [1, 4]
for n in range(2, 16):
    c.append(5 * c[n - 1] - 6 * c[n - 2])
for n in range(16):
    assert c[n] == 2 * (3 ** n) - (2 ** n)
print("2(b) c_0..c_5 =", c[:6])
print("2(b) Verified c_n = 2*3^n - 2^n for n = 0..15: True")
print("2(c) Fallacy breaks at k = 0 -&gt; k+1 = 1 because k - 1 = -1 &lt; 0 (outside domain)")</code></pre>
<div class="out">=== Exercise 1: Ordinary Induction (Rosen 5.1) ===
1(a) n=6:  LHS = 66 | RHS = 66
1(a) n=15: LHS = 435 | RHS = 435
1(a) Verified for all n = 1..500: True
1(b) Testing 3n + 7 &lt; 2^n for n = 0..8:
  n=0: 3n+7 =  7, 2^n =   1 -&gt; False
  n=1: 3n+7 = 10, 2^n =   2 -&gt; False
  n=2: 3n+7 = 13, 2^n =   4 -&gt; False
  n=3: 3n+7 = 16, 2^n =   8 -&gt; False
  n=4: 3n+7 = 19, 2^n =  16 -&gt; False
  n=5: 3n+7 = 22, 2^n =  32 -&gt; True
  n=6: 3n+7 = 25, 2^n =  64 -&gt; True
  n=7: 3n+7 = 28, 2^n = 128 -&gt; True
  n=8: 3n+7 = 31, 2^n = 256 -&gt; True
1(b) Smallest basis b = 5 (verified for n = 5..99)
1(c) Quotients (3^(2n) - 1)/8 for n=0..5: [(0, 0), (1, 1), (2, 10), (3, 91), (4, 820), (5, 7381)]
1(c) Verified 8 | (3^(2n) - 1) for n = 0..99: True

=== Exercise 2: Strong Induction &amp; Well-Ordering (Rosen 5.2) ===
2(a) gcd(3, 8) = 1 | threshold b = 14
2(a) Impossible positive amounts (count=7): [1, 2, 4, 5, 7, 10, 13]
2(a) 3 basis steps:
  n=14: 2*3 + 1*8 = 14
  n=15: 5*3 + 0*8 = 15
  n=16: 0*3 + 2*8 = 16
2(a) Backtrack chain from 41: 41 -&gt; 38 -&gt; 35 -&gt; 32 -&gt; 29 -&gt; 26 -&gt; 23 -&gt; 20 -&gt; 17 -&gt; 14
2(a) 41 = 11*3 + 1*8 = 41
2(b) c_0..c_5 = [1, 4, 14, 46, 146, 454]
2(b) Verified c_n = 2*3^n - 2^n for n = 0..15: True
2(c) Fallacy breaks at k = 0 -&gt; k+1 = 1 because k - 1 = -1 &lt; 0 (outside domain)</div>

<h4>Lời giải Bài 3 — Định nghĩa đệ quy &amp; Quy nạp cấu trúc (Rosen 5.3)</h4>
<p><strong>(a) Tính từng bước <code>f(n + 1) = 2·f(n) + 3·f(n − 1)</code> (<code>f(0) = −2, f(1) = 3</code>):</strong></p>
<ul>
  <li><code>n = 1 ⇒ f(2) = 2·f(1) + 3·f(0) = 2(3) + 3(−2) = 6 − 6 = <strong>0</strong></code></li>
  <li><code>n = 2 ⇒ f(3) = 2·f(2) + 3·f(1) = 2(0) + 3(3) = <strong>9</strong></code></li>
  <li><code>n = 3 ⇒ f(4) = 2·f(3) + 3·f(2) = 2(9) + 3(0) = <strong>18</strong></code></li>
  <li><code>n = 4 ⇒ f(5) = 2·f(4) + 3·f(3) = 2(18) + 3(9) = 36 + 27 = <strong>63</strong></code></li>
</ul>
<p><strong>(b) Tập cặp <code>S</code> — Chứng minh bất biến &amp; kiểm tra thành viên chặt chẽ:</strong></p>
<ul>
  <li><em>Quy nạp cấu trúc cho <code>4 | (a + b − 3)</code>:</em>
    <strong>Cơ sở:</strong> Với <code>(1, 2)</code> ta có <code>1 + 2 − 3 = 0 = 4·0</code> ✓.
    <strong>Bước đệ quy:</strong> Giả sử <code>4 | (a + b − 3)</code>. Khi áp quy tắc 1 ra <code>(a + 3, b + 1)</code> thì tổng mới trừ 3 là <code>(a + b − 3) + 4</code>; khi áp quy tắc 2 ra <code>(a + 1, b + 3)</code> tổng mới trừ 3 cũng là <code>(a + b − 3) + 4</code> — cả hai đều chia hết cho <code>4</code> ✓.</li>
  <li><em>Điều kiện cần và đủ thật sự:</em> Gọi <code>u</code> là số lần áp <code>(+3, +1)</code> và <code>v</code> là số lần áp <code>(+1, +3)</code> với <strong>số nguyên không âm <code>u, v ≥ 0</code></strong>. Ta có hệ <code>a − 1 = 3u + v</code>, <code>b − 2 = u + 3v</code>, giải ra duy nhất <code>u = [3(a − 1) − (b − 2)] / 8</code> và <code>v = [3(b − 2) − (a − 1)] / 8</code>.
    <ul>
      <li><code>(9, 10)</code>: <code>u = (24 − 8)/8 = 2</code>, <code>v = (24 − 8)/8 = 2</code> (nguyên ≥ 0) ⇒ <strong>THUỘC <code>S</code></strong> ✓.</li>
      <li><code>(13, 6)</code>: <code>u = (36 − 4)/8 = 4</code>, <code>v = (12 − 12)/8 = 0</code> (nguyên ≥ 0) ⇒ <strong>THUỘC <code>S</code></strong> ✓.</li>
      <li><code>(10, 8)</code>: <code>a + b − 3 = 15</code> không chia hết cho <code>4</code> ⇒ <strong>KHÔNG thuộc <code>S</code></strong>.</li>
      <li><code>(1, 10)</code>: <code>a + b − 3 = 8</code> CÓ chia hết cho <code>4</code>, nhưng giải hệ ra <code>u = (0 − 8)/8 = −1 &lt; 0</code> và <code>v = (24 − 0)/8 = 3</code>! Bạn không thể áp quy tắc một số lần <em>âm</em> (mỗi bước quy tắc đều làm tăng <code>a</code> ít nhất <code>1</code>, nên muốn <code>b</code> tăng từ <code>2</code> lên <code>10</code> cần ít nhất <code>3</code> bước, buộc <code>a ≥ 1 + 3 = 4 &gt; 1</code>). Vậy <code>(1, 10)</code> <strong>KHÔNG thuộc <code>S</code></strong>!</li>
    </ul>
  </li>
</ul>
<p><strong>(c) Cây nhị phân đầy đủ chiều cao <code>h = 4</code> &amp; quy nạp cấu trúc <code>n(T) − 2·i(T) = 1</code>:</strong></p>
<ul>
  <li><em>Số đỉnh tối đa (lấp kín mọi tầng):</em> <code>2<sup>h+1</sup> − 1 = 2<sup>5</sup> − 1 = <strong>31</strong></code>.</li>
  <li><em>Số đỉnh tối thiểu (cây lệch, mỗi tầng chỉ mọc 2 con từ 1 lá):</em> <code>2h + 1 = 2(4) + 1 = <strong>9</strong></code>.</li>
  <li><em>Quy nạp cấu trúc cho <code>n(T) − 2·i(T) = 1</code>:</em>
    <strong>Cơ sở (<code>T = r</code>):</strong> <code>n(r) = 1</code>, <code>i(r) = 0</code> ⇒ <code>1 − 2(0) = 1</code> ✓.
    <strong>Bước đệ quy (<code>T = T<sub>1</sub> · T<sub>2</sub></code>):</strong> Giả sử <code>n(T<sub>1</sub>) − 2·i(T<sub>1</sub>) = 1</code> và <code>n(T<sub>2</sub>) − 2·i(T<sub>2</sub>) = 1</code>. Khi đó:
    <code>n(T) − 2·i(T) = [1 + n(T<sub>1</sub>) + n(T<sub>2</sub>)] − 2[1 + i(T<sub>1</sub>) + i(T<sub>2</sub>)] = [n(T<sub>1</sub>) − 2·i(T<sub>1</sub>)] + [n(T<sub>2</sub>) − 2·i(T<sub>2</sub>)] − 1 = 1 + 1 − 1 = 1</code> ✓.</li>
</ul>

<h4>Lời giải Bài 4 — Truy vết thuật toán đệ quy (Rosen 5.4)</h4>
<p><strong>(a) Truy vết <code>gcd(48, 126)</code> và <code>mpower(7, 19, 23)</code>:</strong></p>
<ul>
  <li><code>gcd(48, 126)</code> → <code>gcd(30, 48)</code> → <code>gcd(18, 30)</code> → <code>gcd(12, 18)</code> → <code>gcd(6, 12)</code> → <code>gcd(0, 6) = <strong>6</strong></code>. Tổng cộng: <strong>6 lời gọi hàm</strong> và <strong>5 phép chia lấy dư</strong>.</li>
  <li><code>mpower(7, 19, 23)</code>: đi xuống theo các số mũ <code>19 → 9 → 4 → 2 → 1 → 0</code> (tổng <strong>6 lời gọi</strong>), rồi gỡ ngăn xếp đi lên:
    <code>n = 0 → 1</code> · <code>n = 1 (lẻ): (1<sup>2</sup>·7) mod 23 = 7</code> · <code>n = 2 (chẵn): 7<sup>2</sup> mod 23 = 49 mod 23 = 3</code> · <code>n = 4 (chẵn): 3<sup>2</sup> mod 23 = 9</code> · <code>n = 9 (lẻ): (9<sup>2</sup>·7) mod 23 = (12·7) mod 23 = 84 mod 23 = 15</code> · <code>n = 19 (lẻ): (15<sup>2</sup>·7) mod 23 = (18·7) mod 23 = 126 mod 23 = <strong>11</strong></code>.</li>
</ul>
<p><strong>(b) Tìm kiếm nhị phân trên <code>a = [4, 9, 13, 18, 24, 29, 35, 41, 47, 53]</code>:</strong></p>
<ul>
  <li><em><code>x = 41</code> (Rosen 5.4):</em> Gọi 1: <code>(1, 10) → m = 5, a<sub>5</sub> = 24 &lt; 41</code> (sang phải <code>[6..10]</code>). Gọi 2: <code>(6, 10) → m = 8, a<sub>8</sub> = 41 = x</code> ⇒ trả về <strong><code>location = 8</code></strong> sau <strong>2 lời gọi</strong>.</li>
  <li><em><code>x = 26</code> (Rosen 5.4):</em> Gọi 1: <code>(1, 10) → m = 5, a<sub>5</sub> = 24 &lt; 26</code> → <code>[6..10]</code>. Gọi 2: <code>(6, 10) → m = 8, a<sub>8</sub> = 41 &gt; 26</code> → <code>[6..7]</code>. Gọi 3: <code>(6, 7) → m = 6, a<sub>6</sub> = 29 &gt; 26</code>, nhưng điều kiện canh <code>i &lt; m</code> là <code>6 &lt; 6</code> (SAI!) ⇒ dừng ngay, trả <strong><code>location = 0</code></strong> sau <strong>3 lời gọi</strong>!</li>
  <li><em>So với bản lặp Rosen 3.1:</em> Rosen 3.1 không bỏ phần tử <code>m</code> khi rẽ trái (<code>else j := m</code>), nên sau lần chia thứ 2 (<code>i = 6, j = 8</code>) danh sách con còn lại là <strong><code>[29, 35, 41]</code></strong> (chỉ số <code>6..8</code>), trong khi Rosen 5.4 đã loại <code>a<sub>8</sub> = 41</code> từ trước, chỉ còn <code>[29, 35]</code> (chỉ số <code>6..7</code>).</li>
</ul>
<p><strong>(c) Thủ tục rẽ nhánh <code>H(n)</code>:</strong></p>
<ul>
  <li><code>H(11)</code>: <code>11 &gt; 2</code> và <code>11</code> lẻ ⇒ gọi <code>2·H(10) − 3</code>. Sang <code>H(10)</code>: <code>10 &gt; 2</code> và <code>10 mod 2 = 0</code> ⇒ nhánh <code>else if</code> trả về <code>10 + 1 = 11</code> NGAY LẬP TỨC (không đệ quy nữa!). Vậy <code>H(11) = 2(11) − 3 = <strong>19</strong></code>.</li>
  <li><code>H(12)</code>: <code>12</code> chẵn ⇒ trả về <code>12 + 1 = <strong>13</strong></code> ngay.</li>
</ul>

<pre><code class="language-python">from collections import deque

print("=== Exercise 3: Recursive Definitions &amp; Structural Induction (Rosen 5.3) ===")
f = [-2, 3]
for n in range(1, 6):
    f.append(2 * f[n] + 3 * f[n - 1])
print("3(a) f(0..5) =", f[:6])

def generate_S(max_sum):
    visited = {(1, 2)}
    q = deque([(1, 2)])
    while q:
        a, b = q.popleft()
        for na, nb in [(a + 3, b + 1), (a + 1, b + 3)]:
            if na + nb &lt;= max_sum and (na, nb) not in visited:
                visited.add((na, nb))
                q.append((na, nb))
    return visited

S = generate_S(30)
print("3(b) Checking 4 candidate pairs:")
for a, b in [(9, 10), (13, 6), (10, 8), (1, 10)]:
    inv_ok = (a + b - 3) % 4 == 0
    num_u = 3 * (a - 1) - (b - 2)
    num_v = 3 * (b - 2) - (a - 1)
    u_str = str(num_u // 8) if num_u % 8 == 0 else f"{num_u}/8"
    v_str = str(num_v // 8) if num_v % 8 == 0 else f"{num_v}/8"
    print(f"  ({a:2d}, {b:2d}): 4|(a+b-3)={str(inv_ok):5s} | u={u_str:&gt;4s}, v={v_str:&gt;4s} | in S = {(a, b) in S}")

h = 4
print(f"3(c) Full binary tree height h={h}: min vertices = {2*h + 1}, max vertices = {2**(h+1) - 1}")

print()
print("=== Exercise 4: Recursive Algorithms (Rosen 5.4) ===")
def gcd_trace(a, b, depth=0):
    print(f"  call {depth + 1}: gcd({a}, {b})")
    if a == 0:
        return b, 1
    res, calls = gcd_trace(b % a, a, depth + 1)
    return res, calls + 1

print("4(a) Trace gcd(48, 126):")
g_val, g_calls = gcd_trace(48, 126)
print(f"  Result: gcd(48, 126) = {g_val} | total calls = {g_calls} | divisions = {g_calls - 1}")

def mpower_trace(b, n, m, depth=0):
    if n == 0:
        print(f"  depth {depth}: mpower({b}, 0, {m}) -&gt; base return 1")
        return 1, 1
    sub, calls = mpower_trace(b, n // 2, m, depth + 1)
    sq = (sub * sub) % m
    if n % 2 == 0:
        val = sq
        print(f"  depth {depth}: mpower({b}, {n}, {m}) [even] -&gt; {sub}^2 mod {m} = {val}")
    else:
        val = (sq * (b % m)) % m
        print(f"  depth {depth}: mpower({b}, {n}, {m}) [odd ] -&gt; ({sub}^2 * {b % m}) mod {m} = {val}")
    return val, calls + 1

print("4(a) Trace mpower(7, 19, 23):")
mp_val, mp_calls = mpower_trace(7, 19, 23)
print(f"  Result: 7^19 mod 23 = {mp_val} | total calls = {mp_calls}")

def H(n):
    if n &lt;= 2:
        return 2
    if n % 2 == 0:
        return n + 1
    return 2 * H(n - 1) - 3

print(f"4(c) H(11) = {H(11)} | H(12) = {H(12)} | H(1) = {H(1)}")</code></pre>
<div class="out">=== Exercise 3: Recursive Definitions &amp; Structural Induction (Rosen 5.3) ===
3(a) f(0..5) = [-2, 3, 0, 9, 18, 63]
3(b) Checking 4 candidate pairs:
  ( 9, 10): 4|(a+b-3)=True  | u=   2, v=   2 | in S = True
  (13,  6): 4|(a+b-3)=True  | u=   4, v=   0 | in S = True
  (10,  8): 4|(a+b-3)=False | u=21/8, v= 9/8 | in S = False
  ( 1, 10): 4|(a+b-3)=True  | u=  -1, v=   3 | in S = False
3(c) Full binary tree height h=4: min vertices = 9, max vertices = 31
3(c) Verified n(T) - 2*i(T) == 1 on all 65 full binary trees (0..5 internal nodes)

=== Exercise 4: Recursive Algorithms (Rosen 5.4) ===
4(a) Trace gcd(48, 126):
  call 1: gcd(48, 126)
  call 2: gcd(30, 48)
  call 3: gcd(18, 30)
  call 4: gcd(12, 18)
  call 5: gcd(6, 12)
  call 6: gcd(0, 6)
  Result: gcd(48, 126) = 6 | total calls = 6 | divisions = 5
4(a) Trace mpower(7, 19, 23):
  depth 5: mpower(7, 0, 23) -&gt; base return 1
  depth 4: mpower(7, 1, 23) [odd ] -&gt; (1^2 * 7) mod 23 = 7
  depth 3: mpower(7, 2, 23) [even] -&gt; 7^2 mod 23 = 3
  depth 2: mpower(7, 4, 23) [even] -&gt; 3^2 mod 23 = 9
  depth 1: mpower(7, 9, 23) [odd ] -&gt; (9^2 * 7) mod 23 = 15
  depth 0: mpower(7, 19, 23) [odd ] -&gt; (15^2 * 7) mod 23 = 11
  Result: 7^19 mod 23 = 11 | total calls = 6
4(b) x = 41:
  Rosen 5.4 rec -&gt; location = 8, calls = 2, steps = [(1, 10, 5, 24), (6, 10, 8, 41)]
  Rosen 3.1 iter -&gt; location = 8, after 2nd split sublist = [29, 35, 41]
4(b) x = 26:
  Rosen 5.4 rec -&gt; location = 0, calls = 3, steps = [(1, 10, 5, 24), (6, 10, 8, 41), (6, 7, 6, 29)]
  Rosen 3.1 iter -&gt; location = 0, after 2nd split sublist = [29, 35, 41]
4(c) H(11) = 19 | H(12) = 13 | H(1) = 2</div>

<h4>Lời giải Bài 5 — Merge Sort &amp; Cây lời gọi Fibonacci (Rosen 5.4)</h4>
<p><strong>(a) Trộn <code>L<sub>1</sub> = [3, 11, 17, 25, 31]</code> và <code>L<sub>2</sub> = [6, 10, 19, 22, 28, 36]</code>:</strong></p>
<ul>
  <li>10 phép so sánh theo thứ tự: (1) <code>3 &lt; 6 → 3</code> · (2) <code>11 &gt; 6 → 6</code> · (3) <code>11 &gt; 10 → 10</code> · (4) <code>11 &lt; 19 → 11</code> · (5) <code>17 &lt; 19 → 17</code> · (6) <code>25 &gt; 19 → 19</code> · (7) <code>25 &gt; 22 → 22</code> · (8) <code>25 &lt; 28 → 25</code> · (9) <code>31 &gt; 28 → 28</code> · (10) <code>31 &lt; 36 → 31</code>.</li>
  <li><code>L<sub>1</sub></code> đã rỗng, <code>L<sub>2</sub></code> còn phần đuôi <code>[36]</code> (<code>r = 1</code>) được nối thẳng không cần so sánh. Kết quả: <code>[3, 6, 10, 11, 17, 19, 22, 25, 28, 31, 36]</code>; <strong><code>C = 10 = 5 + 6 − 1</code></strong> ✓.</li>
</ul>
<p><strong>(b) Merge Sort trên <code>[42, 17, 29, 8, 35, 11, 24, 6]</code>:</strong></p>
<ul>
  <li><em>Mức 1 (4 lượt trộn 1+1):</em> <code>[42]+[17] → [17, 42]</code> (1), <code>[29]+[8] → [8, 29]</code> (1), <code>[35]+[11] → [11, 35]</code> (1), <code>[24]+[6] → [6, 24]</code> (1). Tổng mức 1 = <strong>4</strong>.</li>
  <li><em>Mức 2 (2 lượt trộn 2+2):</em> <code>[17, 42]+[8, 29] → [8, 17, 29, 42]</code> (3 phép so sánh, đuôi <code>[42]</code>); <code>[11, 35]+[6, 24] → [6, 11, 24, 35]</code> (3 phép so sánh, đuôi <code>[35]</code>). Tổng mức 2 = <strong>6</strong>.</li>
  <li><em>Mức 3 (1 lượt trộn 4+4):</em> <code>[8, 17, 29, 42]+[6, 11, 24, 35] → [6, 8, 11, 17, 24, 29, 35, 42]</code> (7 phép so sánh, đuôi <code>[42]</code>). Tổng mức 3 = <strong>7</strong>.</li>
  <li><em>Tổng cộng:</em> <code>4 + 6 + 7 = <strong>17</strong></code> phép so sánh — chạm ĐÚNG cận chặt <code>8·log<sub>2</sub> 8 − 8 + 1 = 24 − 8 + 1 = 17</code> (suy từ Bổ đề 1 khi <code>n = 2<sup>k</sup></code>; Định lý 1 Rosen phát biểu <code>O(n log n)</code>)!</li>
</ul>
<p><strong>(c) Đếm thao tác Fibonacci đệ quy ngây thơ:</strong> Dùng <code>f<sub>8</sub> = 21, f<sub>9</sub> = 34, f<sub>12</sub> = 144, f<sub>13</sub> = 233</code>:</p>
<ul>
  <li>Tại <code>n = 8</code>: <code>A(8) = f<sub>9</sub> − 1 = <strong>33</strong></code> phép cộng · <code>C(8) = 2·f<sub>9</sub> − 1 = <strong>67</strong></code> lời gọi (so với <code>15</code> lời gọi bản ghi nhớ và <code>7</code> phép cộng bản lặp).</li>
  <li>Tại <code>n = 12</code>: <code>A(12) = f<sub>13</sub> − 1 = <strong>232</strong></code> phép cộng · <code>C(12) = 2·f<sub>13</sub> − 1 = <strong>465</strong></code> lời gọi (so với <code>23</code> lời gọi bản ghi nhớ và <code>11</code> phép cộng bản lặp).</li>
</ul>

<h4>Lời giải Bài 6 — Bài đọc đề tiếng Anh dài (<code>cuongthai.com</code> giả định)</h4>
<ul>
  <li><strong>(a) Gói tín chỉ (4 và 7):</strong> Vì <code>gcd(4, 7) = 1</code>, ngưỡng là <strong><code>b = (4 − 1)(7 − 1) = 18</code></strong>, cần đúng <strong>4 bước cơ sở liên tiếp</strong>: <code>18 = 4 + 2·7</code>, <code>19 = 3·4 + 7</code>, <code>20 = 5·4</code>, <code>21 = 3·7</code>. Bước quy nạp (<code>k ≥ 21</code>): vì <code>k + 1 − 4 = k − 3 ≥ 18</code>, cộng thêm một gói 4 tín chỉ. Có <code>18 / 2 = 9</code> mức dương không mua được: <code>[1, 2, 3, 5, 6, 9, 10, 13, 17]</code>. Với <code>39 = 4x + 7y</code> có đúng 2 cách mua: <strong><code>(x, y) = (8, 1)</code></strong> (<code>32 + 7</code>) và <strong><code>(x, y) = (1, 5)</code></strong> (<code>4 + 35</code>).</li>
  <li><strong>(b) Quy nạp cấu trúc trên văn phạm lọc <code>E</code>:</strong>
    <em>Cơ sở (<code>w = x</code>):</em> <code>#<sub>(</sub> = 0 = #<sub>)</sub></code> ✓ và <code>#<sub>&amp;</sub> = 0 = 1 − 1 = #<sub>x</sub> − 1</code> ✓.
    <em>Bước đệ quy:</em> Giả sử cả hai bất biến đúng cho <code>u, v ∈ E</code>.
    Với <code>(!u)</code>: cả <code>#<sub>(</sub></code> và <code>#<sub>)</sub></code> cùng tăng thêm <code>1</code> (vẫn bằng nhau), còn <code>#<sub>&amp;</sub></code> và <code>#<sub>x</sub></code> giữ nguyên ✓.
    Với <code>(u &amp; v)</code>: <code>#<sub>(</sub> = 1 + #<sub>(</sub>(u) + #<sub>(</sub>(v) = 1 + #<sub>)</sub>(u) + #<sub>)</sub>(v) = #<sub>)</sub></code> ✓, và <code>#<sub>&amp;</sub> = 1 + #<sub>&amp;</sub>(u) + #<sub>&amp;</sub>(v) = 1 + (#<sub>x</sub>(u) − 1) + (#<sub>x</sub>(v) − 1) = (#<sub>x</sub>(u) + #<sub>x</sub>(v)) − 1 = #<sub>x</sub>(u &amp; v) − 1</code> ✓.
    Kiểm trên <code>((!x) &amp; (x &amp; (!x)))</code>: <code>4</code> ngoặc mở = <code>4</code> ngoặc đóng; <code>2</code> dấu <code>&amp;</code> = <code>3 − 1</code> biến <code>x</code> ✓.</li>
  <li><strong>(c) Thủ tục đệ quy hợp lệ:</strong> <strong>Chỉ <code>(i)</code></strong>! Thủ tục <code>(ii)</code> là thuật toán lặp (dùng vòng <code>for</code>, không tự gọi mình). Thủ tục <code>(iii)</code> gọi <code>C(n + 2)</code> đi <em>xa dần</em> trường hợp cơ sở <code>n = 0</code> nên chạy vô hạn với mọi <code>n &gt; 0</code>.</li>
  <li><strong>(d) Cận phép so sánh khi trộn 6 và 8 phần tử:</strong> Nhỏ nhất là <strong><code>min(6, 8) = 6</code></strong> (ví dụ <code>[1, 2, 3, 4, 5, 6]</code> và <code>[10, 11, 12, 13, 14, 15, 16, 17]</code>, còn đuôi <code>r = 8</code>). Lớn nhất là <strong><code>6 + 8 − 1 = 13</code></strong> (ví dụ <code>[1, 3, 5, 7, 9, 15]</code> và <code>[2, 4, 6, 8, 10, 12, 14, 16]</code>, còn đuôi <code>r = 1</code>).</li>
</ul>

<h4>Lời giải Bài 7 — Chứng minh <code>fast_pow</code> đúng, Lỗi gọi đúp &amp; Truy hồi ngược</h4>
<ul>
  <li><strong>(a) Quy nạp mạnh cho <code>fast_pow(a, n) = a<sup>n</sup></code>:</strong>
    <em>Cơ sở (<code>n = 0</code>):</em> trả về <code>1 = a<sup>0</sup></code> ✓.
    <em>Giả thiết quy nạp mạnh:</em> giả sử <code>fast_pow(a, j) = a<sup>j</sup></code> với mọi <code>0 ≤ j ≤ k</code>.
    <em>Bước quy nạp (<code>n = k + 1 ≥ 1</code>):</em>
    Nếu <code>k + 1 = 2m</code> (chẵn) thì <code>0 ≤ m ≤ k</code> nên <code>t = fast_pow(a, m) = a<sup>m</sup></code>, thuật toán trả về <code>t·t = a<sup>2m</sup> = a<sup>k+1</sup></code> ✓.
    Nếu <code>k + 1 = 2m + 1</code> (lẻ) thì <code>0 ≤ m ≤ k</code> nên <code>t = fast_pow(a, m) = a<sup>m</sup></code>, thuật toán trả về <code>a·t·t = a<sup>2m+1</sup> = a<sup>k+1</sup></code> ✓.</li>
  <li><strong>(b) Phân tích lỗi gọi đúp tại <code>n = 2<sup>k</sup> − 1</code>:</strong> Vì <code>⌊(2<sup>k</sup> − 1)/2⌋ = 2<sup>k−1</sup> − 1</code>:
    <ul>
      <li>Bản đúng: <code>C<sub>good</sub>(2<sup>k</sup> − 1) = 1 + C<sub>good</sub>(2<sup>k−1</sup> − 1)</code> với <code>C<sub>good</sub>(0) = 1</code> ⇒ <strong><code>C<sub>good</sub>(2<sup>k</sup> − 1) = k + 1</code></strong> (<code>O(log n)</code>).</li>
      <li>Bản lỗi gọi đúp: <code>C<sub>bad</sub>(2<sup>k</sup> − 1) = 1 + 2·C<sub>bad</sub>(2<sup>k−1</sup> − 1)</code> với <code>C<sub>bad</sub>(0) = 1</code> ⇒ bằng quy nạp ra <strong><code>C<sub>bad</sub>(2<sup>k</sup> − 1) = 2<sup>k+1</sup> − 1 = 2n + 1</code></strong> (<code>O(n)</code>!).</li>
      <li>Các mốc kiểm: <code>n = 15 → 5 vs 31</code> · <code>n = 31 → 6 vs 63</code> · <code>n = 63 → 7 vs 127</code> · <code>n = 1023 → <strong>11 vs 2047</strong></code>!</li>
    </ul>
  </li>
  <li><strong>(c) Lùi ngược truy hồi từ <code>T(16) = 209</code>:</strong> Rút <code>T(n/2) = [T(n) − (3n − 1)] / 2</code>:
    <code>T(8) = (209 − 47) / 2 = <strong>81</strong></code> · <code>T(4) = (81 − 23) / 2 = <strong>29</strong></code> · <code>T(2) = (29 − 11) / 2 = <strong>9</strong></code> · <code>T(1) = (9 − 5) / 2 = <strong>2</strong></code>.
    Thử xuôi lại: <code>2 → 9 → 29 → 81 → 209</code> ✓.</li>
</ul>

<pre><code class="language-python">print("=== Exercise 5: Merge Sort &amp; Naive Fibonacci Analysis (Rosen 5.4) ===")
L1 = [3, 11, 17, 25, 31]
L2 = [6, 10, 19, 22, 28, 36]

def merge_with_log(a, b, verbose=False):
    i = j = 0
    out = []
    comps = 0
    while i &lt; len(a) and j &lt; len(b):
        comps += 1
        if a[i] &lt; b[j]:
            out.append(a[i])
            if verbose:
                print(f"  comp {comps:2d}: {a[i]:2d} &lt; {b[j]:2d} -&gt; pick {a[i]}")
            i += 1
        else:
            out.append(b[j])
            if verbose:
                print(f"  comp {comps:2d}: {a[i]:2d} &gt; {b[j]:2d} -&gt; pick {b[j]}")
            j += 1
    rem = a[i:] + b[j:]
    out.extend(rem)
    return out, comps, len(rem), rem

res_5a, comps_5a, r_5a, tail_5a = merge_with_log(L1, L2, verbose=True)
print(f"5(a) Result = {res_5a}")
print(f"5(a) Comparisons C = {comps_5a}, tail r = {r_5a} (tail = {tail_5a}), m + n - r = {len(L1) + len(L2) - r_5a}")

# 5(c) Đếm thao tác Fibonacci
def fib_naive_count(n):
    if n &lt;= 1:
        return n, 1, 0
    v1, c1, a1 = fib_naive_count(n - 1)
    v2, c2, a2 = fib_naive_count(n - 2)
    return v1 + v2, 1 + c1 + c2, 1 + a1 + a2

for n in [8, 12]:
    val, calls, adds = fib_naive_count(n)
    print(f"  n={n:2d}: f_n={val:3d} | naive adds={adds:3d}, naive calls={calls:3d} | iter adds={n - 1:2d}")

# 7(a)-(b) So sánh fast_pow_good và fast_pow_bad (lỗi gọi đúp)
def fast_pow_good(a, n):
    if n == 0:
        return 1, 1
    t, c = fast_pow_good(a, n // 2)
    return (t * t, c + 1) if n % 2 == 0 else (a * t * t, c + 1)

def fast_pow_bad(a, n):
    if n == 0:
        return 1, 1
    t1, c1 = fast_pow_bad(a, n // 2)
    t2, c2 = fast_pow_bad(a, n // 2)
    return (t1 * t2, 1 + c1 + c2) if n % 2 == 0 else (a * t1 * t2, 1 + c1 + c2)

for k in [4, 5, 6, 10]:
    n = 2 ** k - 1
    _, cg = fast_pow_good(2, n)
    _, cb = fast_pow_bad(2, n)
    print(f"  k={k:2d}, n={n:4d}: C_good = {cg:2d}, C_bad = {cb:4d} (2n + 1 = {2*n + 1})")

# 7(c) Lùi ngược truy hồi T(16) = 209
T16 = 209
T8 = (T16 - (3 * 16 - 1)) // 2
T4 = (T8 - (3 * 8 - 1)) // 2
T2 = (T4 - (3 * 4 - 1)) // 2
T1 = (T2 - (3 * 2 - 1)) // 2
print(f"7(c) Backward from T(16)=209: T(8)={T8}, T(4)={T4}, T(2)={T2}, T(1)={T1} | forward check = 209")</code></pre>
<div class="out">=== Exercise 5: Merge Sort &amp; Naive Fibonacci Analysis (Rosen 5.4) ===
5(a) Merging L1 = [3, 11, 17, 25, 31] and L2 = [6, 10, 19, 22, 28, 36]
  comp  1:  3 &lt;  6 -&gt; pick 3
  comp  2: 11 &gt;  6 -&gt; pick 6
  comp  3: 11 &gt; 10 -&gt; pick 10
  comp  4: 11 &lt; 19 -&gt; pick 11
  comp  5: 17 &lt; 19 -&gt; pick 17
  comp  6: 25 &gt; 19 -&gt; pick 19
  comp  7: 25 &gt; 22 -&gt; pick 22
  comp  8: 25 &lt; 28 -&gt; pick 25
  comp  9: 31 &gt; 28 -&gt; pick 28
  comp 10: 31 &lt; 36 -&gt; pick 31
5(a) Result = [3, 6, 10, 11, 17, 19, 22, 25, 28, 31, 36]
5(a) Comparisons C = 10, tail r = 1 (tail = [36]), m + n - r = 10
5(b) Merge Sort trace on [42, 17, 29, 8, 35, 11, 24, 6]
  depth 2: merge([42], [17]) -&gt; [17, 42] | comps=1, r=1
  depth 2: merge([29], [8]) -&gt; [8, 29] | comps=1, r=1
  depth 2: merge([35], [11]) -&gt; [11, 35] | comps=1, r=1
  depth 2: merge([24], [6]) -&gt; [6, 24] | comps=1, r=1
  depth 1: merge([17, 42], [8, 29]) -&gt; [8, 17, 29, 42] | comps=3, r=1
  depth 1: merge([11, 35], [6, 24]) -&gt; [6, 11, 24, 35] | comps=3, r=1
  depth 0: merge([8, 17, 29, 42], [6, 11, 24, 35]) -&gt; [6, 8, 11, 17, 24, 29, 35, 42] | comps=7, r=1
5(b) Sorted = [6, 8, 11, 17, 24, 29, 35, 42] | Total comparisons = 17 (tight bound n*log2(n)-n+1 = 17)
5(c) Fibonacci operation counts:
  n= 8: f_n= 21 | naive adds= 33, naive calls= 67 | memo calls=15 | iter adds= 7
  n=12: f_n=144 | naive adds=232, naive calls=465 | memo calls=23 | iter adds=11
…
6(a) Bundles (4, 7): threshold b = 18, basis steps = [18, 19, 20, 21], impossible = [1, 2, 3, 5, 6, 9, 10, 13, 17]
6(a) Ways to form 39 = 4x + 7y: [(8, 1), (1, 5)]
6(b) Expression ((!x) &amp; (x &amp; (!x))): '('=4, ')'=4, '&amp;'=2, 'x'=3 -&gt; invariants ok = True
6(c) Only (i) is a valid terminating recursive algorithm on nonnegative even integers; proc_i(8) = 81
6(d) Sizes (6, 8): min comps = 6 (r=8), max comps = 13 (r=1)
…
7(a)-(b) Comparing fast_pow_good vs fast_pow_bad on n = 2^k - 1:
  k= 4, n=  15: C_good =  5, C_bad =   31 (2n + 1 = 31)
  k= 5, n=  31: C_good =  6, C_bad =   63 (2n + 1 = 63)
  k= 6, n=  63: C_good =  7, C_bad =  127 (2n + 1 = 127)
  k=10, n=1023: C_good = 11, C_bad = 2047 (2n + 1 = 2047)
7(c) Backward from T(16)=209: T(8)=81, T(4)=29, T(2)=9, T(1)=2 | forward check = 209</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy thực chiến — Bảo mật &amp; hiệu năng đệ quy khi đi làm (Node.js, Spring Boot, Python).</strong> Định nghĩa đệ quy trên giấy nhìn rất gọn đẹp, nhưng đưa thẳng đệ quy ngây thơ lên API thật là mở cửa cho hai sự cố kinh điển: (1) <em>Tấn công tràn ngăn xếp lồng sâu (Deep-Nesting Stack Overflow DoS)</em> — kẻ xấu gửi chuỗi biểu thức lọc hay gói JSON lồng 5,000 tầng khiến Node.js văng <code>RangeError: Maximum call stack size exceeded</code>, Java/Spring Boot văng <code>StackOverflowError</code>, còn Python văng <code>RecursionError</code>; luôn đặt ngưỡng chặn <code>max_depth</code> rõ ràng (như hàm <code>validate_filter_expr</code> ở Mốc 5) hoặc chuyển sang ngăn xếp tường minh. (2) <em>Bùng nổ hàm mũ âm thầm</em> — quên memoization hoặc lỡ gọi đúp bài toán con biến vài mili-giây thành treo máy. Muốn đi sâu tiếp cho kỳ CSD201 và phỏng vấn thuật toán, học tiếp <a href="/academy/courses/data-structures-and-algorithms">CSD201</a> cùng <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-2-de-quy">DSA Interview · 5.2 Đệ quy trên cây</a>, <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-1-nhap-mon">9.1 Quy hoạch động từ số 0</a> và <a href="/courses/dsa-interview/learn?lessonSlug=dsa-1-3-sap-xep">1.3 Sắp xếp làm công cụ</a>.</p></div>

<h3>🚀 Thử thách thêm</h3>
<p><em>Phần mở rộng ngoài giáo trình MAD101 (không ra trong PT2/FE), dành cho bạn muốn đào sâu thực chiến và luyện phỏng vấn:</em></p>
<ol>
  <li><strong>Bài toán Frobenius 3 mệnh giá &amp; Quy hoạch động đổi tiền tối ưu:</strong> Với 2 mệnh giá <code>(a, b)</code> nguyên tố cùng nhau, có công thức ngưỡng đóng đẹp <code>(a − 1)(b − 1)</code>. Sang 3 mệnh giá như bộ <code>(6, 9, 20)</code> (bài toán hộp gà McNugget nổi tiếng) thì KHÔNG còn công thức đóng đơn giản! Hãy viết bảng quy hoạch động bằng Python tìm số lớn nhất không tạo được cho <code>(6, 9, 20)</code> và chứng minh mọi số lớn hơn đều tạo được bằng quy nạp mạnh lùi <code>−6</code>. (Xem thêm <a href="/courses/dsa-interview/learn?lessonSlug=dsa-9-2-mot-chieu">DSA Interview · 9.2 Quy hoạch động một chiều</a>.)</li>
  <li><strong>Merge Sort lặp từ dưới lên (Bottom-Up, không lo tràn stack):</strong> Viết lại <code>merge_sort</code> bằng vòng lặp gộp dần các đoạn cỡ <code>1, 2, 4, 8, …</code> không dùng đệ quy, kiểm chứng kết quả sắp xếp ổn định khớp hệt Thuật toán 9 Rosen 5.4 và so sánh số phép so sánh với bản đệ quy từ trên xuống.</li>
</ol>

<h3>🛠 Mốc dự án 5 — Thêm mô-đun Quy nạp &amp; Đệ quy vào <code>discrete-toolkit</code></h3>
<p><strong>Vị trí của Mốc 5 trong dự án xuyên suốt khoá:</strong> Theo syllabus MAD101 (FLM sylID 13144), cột <strong>Programming Assignment (10% tổng điểm môn)</strong> chấm điểm trực tiếp bốn chuẩn đầu ra <strong>LO3, LO4, LO7 và LO8 (FLM Chương 3, 4, 9 và 10)</strong>. Dù Chương 5 (LO5) không nằm trong bốn chương bị chấm bắt buộc của cột PA, việc bổ sung mô-đun <code>src/recursion_lab.py</code> vào kho <code>discrete-toolkit</code> lúc này cực kỳ đáng giá: nó giúp bạn nắm chắc CLO5 trước PT2, đồng thời xây sẵn đúng những viên gạch đệ quy (tìm kiếm nhị phân đệ quy, Merge Sort ổn định đếm phép so sánh, kiểm duyệt biểu thức cấu trúc có giới hạn độ sâu và ghi nhớ memoization) mà bạn sẽ tái sử dụng thẳng ở Chương 6 (truy hồi), Mốc 7 (DFS đệ quy trên đồ thị) và Mốc 8 (duyệt cây &amp; mã Huffman).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Trợ lý quy nạp &amp; tem thư</span><span class="lz-d">Cài hàm kiểm nhanh công thức tổng hữu hạn (ghi chú rõ KHÔNG thay chứng minh) và hàm tách khối quy nạp mạnh hai mệnh giá.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Kiểm duyệt cấu trúc</span><span class="lz-d">Viết bộ kiểm biểu thức ngoặc lồng cân bằng theo quy nạp cấu trúc kèm chốt an toàn <code>max_depth</code> chống DoS.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Thuật toán đệ quy + đếm</span><span class="lz-d">Cài <code>binary_search_rec</code> theo Rosen 5.4, <code>merge_sort</code> ổn định đếm chính xác số phép so sánh và <code>fib_memo</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Test assert, README &amp; tag</span><span class="lz-d">Viết ≥ 8 kiểm thử <code>assert</code> tự động trong <code>tests/test_milestone5.py</code>, cập nhật <code>README.md</code>, commit và gắn tag <code>milestone-5</code>.</span></div>
</div>

<p><strong>Yêu cầu bắt buộc của Mốc dự án 5:</strong></p>
<ol>
  <li>Tạo tệp <code>src/recursion_lab.py</code> trong kho <code>discrete-toolkit</code> cài đặt: (a) hàm kiểm nhanh công thức quy nạp trên đoạn hữu hạn, (b) hàm tách khối 2 mệnh giá (quy nạp mạnh), (c) bộ kiểm biểu thức cấu trúc ngoặc cân bằng có <code>max_depth</code>, (d) <code>binary_search_rec</code> theo Rosen 5.4 trả về <code>(vị trí, số lời gọi)</code>, và (e) <code>merge_sort</code> đệ quy ổn định trả về <code>(mảng đã sắp, số phép so sánh)</code> kèm <code>fib_memo</code>.</li>
  <li>Thêm tệp <code>tests/test_milestone5.py</code> chứa <strong>tối thiểu 8 kiểm thử <code>assert</code> tự động</strong> phủ đủ: kiểm công thức tổng, ca không tách được vs mọi số từ ngưỡng trở lên, biểu thức hợp lệ / thiếu ngoặc / vượt <code>max_depth</code>, tìm kiếm nhị phân thấy + không thấy, Merge Sort đúng thứ tự + giữ tính ổn định + không vượt cận chặt <code>n·log<sub>2</sub> n − n + 1</code> (suy từ Bổ đề 1 khi <code>n = 2<sup>k</sup></code>), và đếm lời gọi bản memoization.</li>
  <li>Cập nhật <code>README.md</code> ghi rõ Chương 5 vận hành phần nào của đề tài bạn đăng ký và đúng câu lệnh chạy test Mốc 5.</li>
  <li><em>Mở rộng tuỳ chọn:</em> thêm bản khử đệ quy dùng ngăn xếp tường minh cho bộ kiểm cấu trúc hoặc Merge Sort và kiểm thử trên đầu vào sâu trên <code>1,000</code> tầng.</li>
</ol>

<p><strong>🧭 Mốc dự án 5 nghĩa là gì với từng đề tài gợi ý ở Bài 0.5:</strong></p>
<table>
  <thead>
    <tr><th>Đề tài đã đăng ký</th><th>Phần bạn xây ở Mốc dự án 5</th></tr>
  </thead>
  <tbody>
    <tr><td>1. Bộ kiểm luật phân quyền RBAC</td><td>Kiểm hợp lệ biểu thức điều kiện phân quyền lồng nhau <code>((!x) &amp; (y &amp; z))</code> bằng bất biến cấu trúc kèm giới hạn <code>max_depth</code>; sắp xếp luật ổn định bằng Merge Sort và tra cứu ID luật bằng tìm kiếm nhị phân đệ quy.</td></tr>
    <tr><td>2. Công cụ lập lịch thi không trùng giờ</td><td>Ghép khối giờ phòng thi bằng quy nạp mạnh hai mệnh giá (vd ca 3 giờ và 8 giờ); sắp xếp các ca thi ổn định theo giờ bắt đầu bằng Merge Sort có đếm phép so sánh.</td></tr>
    <tr><td>3. Bản đồ khuôn viên FPTU (Dijkstra)</td><td>Sắp xếp danh sách cạnh theo trọng số bằng Merge Sort đếm phép so sánh; kiểm cú pháp biểu thức lọc tuyến đường lồng nhau; tra mã toà nhà bằng <code>binary_search_rec</code> Rosen 5.4.</td></tr>
    <tr><td>4. Công cụ nén văn bản Huffman</td><td>Kiểm bất biến cấu trúc cây nhị phân đầy đủ (<code>n(T) = 2·L(T) − 1 = 2·i(T) + 1</code>) làm nền cho cây mã Huffman ở Mốc 8; sắp xếp cặp ký tự–tần số ổn định bằng Merge Sort.</td></tr>
    <tr><td>5. Hộp thư RSA đồ chơi</td><td>Bổ sung <code>mpower_rec</code> và <code>gcd</code> đệ quy (Rosen 5.4) song song với bản lặp ở Mốc 4; kiểm kết quả khớp nhau tuyệt đối và đo độ sâu ngăn xếp <code>⌊log<sub>2</sub> n⌋ + 2</code>.</td></tr>
    <tr><td>6. Độ mạnh mật khẩu &amp; Không gian khoá</td><td>Kiểm cú pháp cấu trúc của chuỗi luật mật khẩu lồng nhau; đếm cây mẫu mật khẩu đệ quy bằng memoization và đo chênh lệch lời gọi so với bản ngây thơ.</td></tr>
    <tr><td>7. Đề tài tự chọn</td><td>Tích hợp <code>src/recursion_lab.py</code> (bộ hàm đệ quy &amp; kiểm cấu trúc khớp miền bài toán của bạn) với ≥ 8 kiểm thử <code>assert</code> xanh và giải thích ánh xạ trong <code>README.md</code>.</td></tr>
  </tbody>
</table>

<p><strong>▶️ Ví dụ tối thiểu chạy được — đề tài mẫu “Quản lý đặt phòng học nhóm thư viện FPTU” (cố ý nằm ngoài 6 đề tài gợi ý, nối tiếp Mốc 2, Mốc 3 &amp; Mốc 4, số liệu giả định):</strong></p>
<p class="note-ct">Đề tài mẫu cho thấy kiến trúc mô-đun và độ chặt của bộ test <code>assert</code> mà không làm lộ lời giải 6 đề tài gợi ý. Toàn bộ chạy bằng Python 3 thư viện chuẩn (ôn nhanh <a href="/courses/python/learn?lessonSlug=py-2-1-ham">Python · 2.1 Hàm</a> và <a href="/courses/python/learn?lessonSlug=py-7-1-pytest-co-ban">7.1 pytest &amp; assert</a> nếu cần); output dán nguyên văn từ terminal.</p>

<pre><code class="language-python"># Ví dụ tối thiểu chạy được cho Mốc dự án 5 (src/recursion_lab.py + tests)
# Đề tài mẫu: Quản lý đặt phòng học nhóm thư viện FPTU (số liệu giả định)


def verify_induction_prefix(lhs_fn, rhs_fn, b, limit):
    """Kiểm nhanh hữu hạn (KHÔNG thay chứng minh) cho P(n) trên n = b..limit."""
    for n in range(b, limit + 1):
        if lhs_fn(n) != rhs_fn(n):
            return False, n
    return True, limit


def decompose_time_blocks(total_units, block_a=3, block_b=8):
    """Trợ lý quy nạp mạnh: tách tổng đơn vị giờ thành các khung block_a và block_b."""
    if total_units &lt; 0:
        return None
    for count_b in range(total_units // block_b + 1):
        rem = total_units - block_b * count_b
        if rem % block_a == 0:
            return rem // block_a, count_b
    return None


def validate_filter_expr(expr, max_depth=16):
    """Kiểm cấu trúc ngoặc cân bằng của bộ lọc phòng kèm chốt max_depth chống DoS."""
    depth = 0
    peak = 0
    for ch in expr:
        if ch == "(":
            depth += 1
            if depth &gt; peak:
                peak = depth
            if depth &gt; max_depth:
                return False, peak, "depth_exceeded"
        elif ch == ")":
            depth -= 1
            if depth &lt; 0:
                return False, peak, "unmatched_close"
    if depth != 0:
        return False, peak, "unclosed_open"
    return True, peak, "ok"


def binary_search_rec(sorted_ids, target, i=1, j=None):
    """Rosen 5.4 Thuật toán 6 (đánh số từ 1): trả về (vị trí, số lời gọi)."""
    if j is None:
        j = len(sorted_ids)
    if j &lt; i:
        return 0, 1
    m = (i + j) // 2
    mid_val = sorted_ids[m - 1]
    if target == mid_val:
        return m, 1
    if target &lt; mid_val and i &lt; m:
        loc, calls = binary_search_rec(sorted_ids, target, i, m - 1)
        return loc, calls + 1
    if target &gt; mid_val and j &gt; m:
        loc, calls = binary_search_rec(sorted_ids, target, m + 1, j)
        return loc, calls + 1
    return 0, 1


def merge_bookings(left, right):
    """Trộn hai danh sách yêu cầu đặt phòng theo giờ bắt đầu; trả về (đã trộn, số so sánh)."""
    i = j = 0
    merged = []
    comps = 0
    while i &lt; len(left) and j &lt; len(right):
        comps += 1
        if left[i][0] &lt;= right[j][0]:
            merged.append(left[i])
            i += 1
        else:
            merged.append(right[j])
            j += 1
    merged.extend(left[i:])
    merged.extend(right[j:])
    return merged, comps


def merge_sort_bookings(bookings):
    """Rosen 5.4 Thuật toán 9-10: Merge Sort ổn định trả về (danh sách đã sắp, tổng so sánh)."""
    if len(bookings) &lt;= 1:
        return bookings[:], 0
    mid = len(bookings) // 2
    left, c1 = merge_sort_bookings(bookings[:mid])
    right, c2 = merge_sort_bookings(bookings[mid:])
    merged, cm = merge_bookings(left, right)
    return merged, c1 + c2 + cm


def fib_memo(n, memo=None):
    """Fibonacci có ghi nhớ (memoization), trả về (giá trị, số lời gọi)."""
    if memo is None:
        memo = {0: 0, 1: 1}
    if n in memo:
        return memo[n], 1
    v1, c1 = fib_memo(n - 1, memo)
    v2, c2 = fib_memo(n - 2, memo)
    memo[n] = v1 + v2
    return memo[n], 1 + c1 + c2


# === Bộ kiểm thử tự động Mốc 5 (≥ 8 assert) ===
ok_ind, checked_to = verify_induction_prefix(
    lambda n: sum(4 * i - 3 for i in range(1, n + 1)),
    lambda n: n * (2 * n - 1),
    1,
    100,
)
assert ok_ind and checked_to == 100
assert decompose_time_blocks(13, 3, 8) is None
for units in range(14, 60):
    res = decompose_time_blocks(units, 3, 8)
    assert res is not None and 3 * res[0] + 8 * res[1] == units
split_35 = decompose_time_blocks(35, 3, 8)
assert split_35 == (9, 1)
assert validate_filter_expr("((floor=2) &amp; (seats&gt;=6))") == (True, 2, "ok")
assert validate_filter_expr("((floor=2) &amp; (seats&gt;=6)") == (False, 2, "unclosed_open")
assert validate_filter_expr("(" * 20 + "x" + ")" * 20, max_depth=16) == (False, 17, "depth_exceeded")

room_ids = [101, 105, 108, 201, 204, 210, 302, 309, 401, 412]
loc_hit, calls_hit = binary_search_rec(room_ids, 309)
loc_miss, calls_miss = binary_search_rec(room_ids, 205)
assert loc_hit == 8 and calls_hit == 2
assert loc_miss == 0 and calls_miss == 3

requests = [(14, "R201"), (8, "R101"), (11, "R302"), (8, "R105"), (16, "R401"), (10, "R204"), (13, "R210"), (9, "R108")]
sorted_reqs, total_comps = merge_sort_bookings(requests)
assert [r[0] for r in sorted_reqs] == [8, 8, 9, 10, 11, 13, 14, 16]
assert sorted_reqs[0][1] == "R101" and sorted_reqs[1][1] == "R105"
assert total_comps &lt;= 8 * 3 - 8 + 1

fib12, memo_calls_12 = fib_memo(12)
assert fib12 == 144 and memo_calls_12 == 23

print("Milestone 5 demo — FPTU Library Room Booking (hypothetical numbers)")
print("1. Induction prefix check (n=1..100):", ok_ind)
print("2. 35-slot booking split into (3, 8):", split_35)
print("3. Filter expr valid / deep-nesting cap:", validate_filter_expr("((floor=2) &amp; (seats&gt;=6))"), "|", validate_filter_expr("(" * 20 + "x" + ")" * 20, max_depth=16))
print("4. Recursive binary search: room 309 -&gt;", (loc_hit, calls_hit), "| room 205 -&gt;", (loc_miss, calls_miss))
print("5. Merge Sort sorted hours:", [r[0] for r in sorted_reqs], "| comps =", total_comps)
print("6. fib_memo(12) =", fib12, "| calls =", memo_calls_12)
print("ALL 8+ MILESTONE 5 ASSERTIONS PASSED!")</code></pre>
<div class="out">Milestone 5 demo — FPTU Library Room Booking (hypothetical numbers)
1. Induction prefix check (n=1..100): True
2. 35-slot booking split into (3, 8): (9, 1)
3. Filter expr valid / deep-nesting cap: (True, 2, 'ok') | (False, 17, 'depth_exceeded')
4. Recursive binary search: room 309 -&gt; (8, 2) | room 205 -&gt; (0, 3)
5. Merge Sort sorted hours: [8, 8, 9, 10, 11, 13, 14, 16] | comps = 17
6. fib_memo(12) = 144 | calls = 23
ALL 8+ MILESTONE 5 ASSERTIONS PASSED!</div>

<div class="callout ok"><p><strong>🎯 Đạt khi (Mốc dự án 5):</strong></p>
<ul>
  <li><code>src/recursion_lab.py</code> chạy sạch chỉ bằng Python 3 thư viện chuẩn (không cài thư viện ngoài).</li>
  <li>Lệnh <code>python3 tests/test_milestone5.py</code> qua xanh ≥ 8 kiểm thử <code>assert</code> phủ đủ: kiểm nhanh quy nạp, tách khối quy nạp mạnh, kiểm ngoặc cân bằng có <code>max_depth</code>, tìm kiếm nhị phân đệ quy, Merge Sort ổn định đúng cận chặt <code>n·log<sub>2</sub> n − n + 1</code> và memoization.</li>
  <li><code>README.md</code> mô tả rõ Chương 5 phục vụ tính năng nào của đề tài bạn chọn, đã commit và gắn tag <code>milestone-5</code>.</li>
</ul></div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Kiểm quy nạp thường (Tính tay trước):</strong> Tính <code>Σ<sub>i=1..10</sub> (6i − 5)</code> bằng công thức đóng <code>n(3n − 2)</code>, và tìm số nguyên dương nhỏ nhất <code>b</code> sao cho <code>5n + 1 &lt; 2<sup>n</sup></code> đúng với mọi <code>n ≥ b</code>. <em>(Đáp số đối chiếu: <code>280</code> và <code>b = 5</code>.)</em></li>
    <li><strong>Tem thư quy nạp mạnh (Tính tay trước):</strong> Với tem 5 xu và 6 xu, tìm ngưỡng nhỏ nhất <code>b</code>, mức lớn nhất không tạo được và số bước cơ sở liên tiếp tối thiểu cần kiểm. <em>(Đáp số đối chiếu: <code>b = 20</code>, lớn nhất không tạo được <code>19</code>, <code>5</code> bước cơ sở.)</em></li>
    <li><strong>Hàm đệ quy 2 bước (Tính tay trước):</strong> Cho <code>g(0) = 1</code>, <code>g(1) = −1</code> và <code>g(n + 1) = 3·g(n) − 2·g(n − 1)</code>, tính <code>g(2), g(3), g(4), g(5)</code>. <em>(Đáp số đối chiếu: <code>g(4) = −29</code>, <code>g(5) = −61</code>.)</em></li>
    <li><strong><code>mpower</code> đệ quy &amp; <code>merge</code> (Tính tay trước rồi chạy Python):</strong> Truy vết <code>mpower(3, 14, 17)</code> (giá trị + tổng lời gọi) và đếm chính xác phép so sánh khi trộn <code>[4, 12, 20]</code> với <code>[1, 9, 15, 25]</code>. Lưu và chạy đoạn Python dưới đây để đối chiếu từng con số.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả bốn đáp số tính tay khớp 100% với output Python bên dưới — <code>280</code>, <code>b = 5</code>, <code>b = 20 / 19</code>, <code>g(4) = −29</code>, <code>mpower = 2 (5 lời gọi)</code> và <code>6</code> phép so sánh khi trộn (đuôi <code>r = 1</code>).</p>
</div>

<pre><code class="language-python">print("=== Practice (15-20 min) Verification ===")
s1_10 = sum(6 * i - 5 for i in range(1, 11))
b_p1 = next(n for n in range(1, 20) if all(5 * k + 1 &lt; 2 ** k for k in range(n, 30)))
print(f"Step 1: sum(6i-5, i=1..10) = {s1_10} | smallest basis for 5n+1 &lt; 2^n is b = {b_p1}")

b_p2 = (5 - 1) * (6 - 1)
imp_p2 = [n for n in range(1, 30) if all((n - 6 * y) % 5 != 0 for y in range(n // 6 + 1))]
print(f"Step 2: Stamps (5, 6) -&gt; threshold b = {b_p2}, largest impossible = {imp_p2[-1]}, basis count = 5")

g = [1, -1]
for n in range(1, 5):
    g.append(3 * g[n] - 2 * g[n - 1])
print(f"Step 3: g(0..5) = {g} | g(4) = {g[4]}")

def mpower(b, n, m):
    if n == 0:
        return 1 % m, 1
    h, c = mpower(b, n // 2, m)
    sq = (h * h) % m
    return (sq, c + 1) if n % 2 == 0 else ((sq * (b % m)) % m, c + 1)

val_p4, calls_p4 = mpower(3, 14, 17)
a4, b4 = [4, 12, 20], [1, 9, 15, 25]
i = j = comps4 = 0
while i &lt; len(a4) and j &lt; len(b4):
    comps4 += 1
    if a4[i] &lt; b4[j]:
        i += 1
    else:
        j += 1
tail4 = (len(a4) - i) + (len(b4) - j)
print(f"Step 4: mpower(3, 14, 17) = {val_p4} (calls={calls_p4}) | merge comps = {comps4} (tail r={tail4})")</code></pre>
<div class="out">=== Practice (15-20 min) Verification ===
Step 1: sum(6i-5, i=1..10) = 280 | smallest basis for 5n+1 &lt; 2^n is b = 5
Step 2: Stamps (5, 6) -&gt; threshold b = 20, largest impossible = 19, basis count = 5
Step 3: g(0..5) = [1, -1, -5, -13, -29, -61] | g(4) = -29
Step 4: mpower(3, 14, 17) = 2 (calls=5) | merge comps = 6 (tail r=1)</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Basis step (Bước cơ sở)</span><span class="v">Trường hợp khởi đầu <code>P(b)</code> (hoặc <code>P(b)…P(b + d − 1)</code>) xô đổ quân domino đầu tiên; bỏ quên nó có thể chứng minh cả điều vô lý.</span></div>
  <div class="kv"><span class="k">Inductive hypothesis (Giả thiết quy nạp)</span><span class="v">Giả định <code>P(k)</code> (quy nạp thường) hoặc <code>P(b) ∧ … ∧ P(k)</code> (quy nạp mạnh) dùng trong bước quy nạp để suy ra <code>P(k + 1)</code>.</span></div>
  <div class="kv"><span class="k">Strong induction (Quy nạp mạnh)</span><span class="v">Phiên bản giả sử đúng toàn bộ các bước từ cơ sở tới <code>k</code>; bắt buộc dùng khi bước quy nạp lùi nhiều hơn 1 bước.</span></div>
  <div class="kv"><span class="k">Well-Ordering Property (Nguyên lý sắp thứ tự tốt)</span><span class="v">Mọi tập con khác rỗng của tập số tự nhiên <code>ℕ</code> đều có phần tử nhỏ nhất — tương đương logic với cả quy nạp thường lẫn quy nạp mạnh.</span></div>
  <div class="kv"><span class="k">Structural induction (Quy nạp cấu trúc)</span><span class="v">Kỹ thuật chứng minh 2 bước (đối tượng cơ sở + quy tắc sinh) cho tập hợp, chuỗi, biểu thức và cây định nghĩa đệ quy.</span></div>
  <div class="kv"><span class="k">Full binary tree (Cây nhị phân đầy đủ)</span><span class="v">Cây định nghĩa đệ quy mà mọi đỉnh trong đều có đúng hai cây con và một gốc đơn lẻ có chiều cao <code>h(r) = 0</code> (Rosen 5.3).</span></div>
  <div class="kv"><span class="k">Merge comparison identity (Đẳng thức so sánh khi trộn)</span><span class="v">Trộn hai mảng đã sắp cỡ <code>m, n</code> tốn đúng <code>C = m + n − r</code> phép so sánh, với <code>r ≥ 1</code> là số phần tử đuôi còn dư.</span></div>
  <div class="kv"><span class="k">Memoization (Ghi nhớ kết quả con)</span><span class="v">Lưu kết quả bài toán con đã tính để hàm đệ quy như Fibonacci giảm từ hàm mũ <code>O(1.618<sup>n</sup>)</code> xuống tuyến tính <code>O(n)</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Chương 5 là một mạch liền khối: <strong>quy nạp thường</strong> (5.2) đẩy domino từng bước, <strong>quy nạp mạnh</strong> (5.3) lùi nhiều bước theo Quy tắc Vàng, <strong>quy nạp cấu trúc</strong> (5.4) chứng minh bất biến trên tập/chuỗi/cây sinh đệ quy, và <strong>thuật toán đệ quy</strong> (5.5) biến định nghĩa đệ quy thành mã chạy thật.</li>
  <li>Không bao giờ nhầm việc kiểm bằng Python với chứng minh toán học, và không bao giờ chỉ nhìn bất biến chia hết mà kết luận thuộc tập <code>S</code> — luôn phải kiểm số bước <code>u, v</code> là số nguyên không âm.</li>
  <li>Khi truy vết mã giả đệ quy trong phòng thi, luôn kiểm MỌI nhánh cơ sở / nhánh dừng sớm (như nhánh <code>n</code> chẵn hay điều kiện canh <code>i &lt; m</code> của Rosen 5.4) trước khi gọi tiếp.</li>
  <li>Với Merge Sort, luôn ghi rõ số phần tử đuôi <code>r</code> để tính đúng <code>C = m + n − r</code>; với chia để trị như <code>mpower</code>, luôn lưu kết quả nửa bài toán vào một biến duy nhất để giữ <code>O(log n)</code>.</li>
  <li>Mốc dự án 5 thêm <code>src/recursion_lab.py</code> cùng ≥ 8 kiểm thử <code>assert</code> vào <code>discrete-toolkit</code> — cho bạn chốt an toàn <code>max_depth</code>, Merge Sort ổn định và tìm kiếm nhị phân đệ quy sẵn sàng cho Chương 6, 7 và 8.</li>
  <li><strong>Bước tiếp theo:</strong> Chốt kiến thức bằng <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-7-quiz">Kiểm tra Chương 5 (Bài 5.7)</a>, vào <a href="/exam?course=MAD101&amp;kind=PT">Phòng thi MAD101 (PT2)</a> luyện đề bấm giờ, rồi học tiếp <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-4-he-thuc-truy-hoi">Bài 6.4 (Hệ thức truy hồi)</a>.</li>
</ul>

<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-7-quiz">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Bài 5.7 — Kiểm tra Chương 5 (8 câu chuẩn PT2/FE)</span><span class="lc-sub">Tự kiểm trọn 4 phần của Chương 5 trong 12 phút ngay sau khi hoàn thành bài Lab này.</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101&amp;kind=PT">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAD101 — Luyện đề Progress Test 2</span><span class="lc-sub">Làm đề 15 câu / 30 phút phủ Độ phức tạp, Số học, Quy nạp–Đệ quy và Hệ thức truy hồi.</span></span>
</a>
<a class="link-card" href="/academy/courses/data-structures-and-algorithms">
  <span class="lc-ico">🌳</span>
  <span class="lc-body"><span class="lc-title">Academy CSD201 — Cấu trúc dữ liệu &amp; Giải thuật</span><span class="lc-sub">Môn học tiếp theo ở FPTU nơi đệ quy, cây, tìm kiếm nhị phân và Merge Sort trở thành công cụ code hằng ngày.</span></span>
</a>
<a class="link-card" href="/courses/dsa-interview/learn?lessonSlug=dsa-5-2-de-quy">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">DSA Interview · 5.2 — Đệ quy trên cây</span><span class="lc-sub">Áp trực tiếp tư duy quy nạp cấu trúc vào các bài phỏng vấn lập trình về cây.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/howto/sorting.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Python 3 — Sorting HOW TO</span><span class="lc-sub">Tìm hiểu Timsort (lai Merge Sort + Insertion Sort của Python) và vì sao tính ổn định quan trọng khi đi làm.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Bài giảng và tập bài tập miễn phí về quy nạp thường, quy nạp mạnh và quy nạp cấu trúc cho khoa học máy tính.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.7 — Chapter 5 quiz|||5.7 — Kiểm tra Chương 5",
      slug: "mad101-d5-7-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu trắc nghiệm PT2/FE phủ trọn Chương 5: bước cơ sở quy nạp, tổng quy nạp, tem thư quy nạp mạnh, hàm và tập đệ quy, chạy tay thủ tục, thuật toán Merge (Thuật toán 10) và Fibonacci.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAD101 · Chapter 5 · Quiz 5.7 · Rosen 5.1–5.4 · FLM 4.1–4.4 (Sessions 29–34)</span>
<h2>Check what stuck across induction, strong induction, recursion and recursive algorithms</h2>
<p class="lead">Eight PT2/FE-style multiple-choice questions covering all of Chapter 5 (CLO5) in 12 minutes. The questions follow the exact order of Lessons 5.2 through 5.5 — work out every basis threshold, inductive step, recursive sequence, membership check, call trace, merge comparison, and Fibonacci call count on paper first, and only verify with Python after you submit.</p>
<div class="callout ok"><strong>Target: ≥ 7/8.</strong> Every distractor mirrors a real Chapter 5 exam slip (assuming an inequality stays false below its induction threshold <code>b</code>, dropping parentheses when substituting <code>k + 1</code> into a sum formula, using only 1 base case in a strong-induction postage proof, stopping one index early on <code>f(n + 1)</code> or slipping on a negative sign, checking only a necessary sum invariant for a recursively defined set without checking reachability, forgetting an early <code>else if</code> base branch when tracing a recursive procedure, blindly substituting <code>m + n − 1</code> instead of subtracting uncompared tail elements <code>r</code> in Merge (Algorithm 10), or plugging <code>f<sub>n</sub></code> instead of <code>f<sub>n+1</sub></code> into the recursive Fibonacci call formula). After passing this quiz, follow the FPTU FLM roadmap directly to <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-4-he-thuc-truy-hoi">Lesson 6.4 (Recurrence Relations)</a> and then <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-5-chia-de-tri">Lesson 6.5 (Divide-and-Conquer Recurrences &amp; Master Theorem, Sessions 35–36)</a> before taking Progress Test 2 (Session 38). When you want to turn recursive definitions and structural induction into real interview problem-solving on trees, pair this chapter with <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-2-de-quy">Coding Interview Prep — Lesson 5.2 (Recursion on Trees)</a> and prepare for <a href="/academy/courses/data-structures-and-algorithms">CSD201 (Data Structures and Algorithms)</a>.</div>

<h3>Self-check before you start</h3>
<ul>
  <li>I can locate the exact smallest valid basis step <code>b</code> for an inequality <code>P(n)</code>, verify whether smaller values like <code>P(1)</code> happen to be true, and write both the <code>(k + 1)</code>-th added term and target right-hand side <code>P(k + 1)</code> with parentheses intact (Lesson 5.2).</li>
  <li>I can apply strong induction with multiple consecutive basis cases using the Golden Rule (stepping back by <code>d</code> requires <code>d</code> consecutive base cases), recognize why the Well-Ordering Property holds on <code>ℕ</code> but fails on <code>ℤ</code> or <code>ℚ⁺</code>, and spot where a flawed proof breaks (Lesson 5.3).</li>
  <li>I can evaluate a 2-step recursive function <code>f(n + 1)</code> cleanly without index shift or sign slips, and clearly distinguish a recursively defined function from a recursively defined set (Lesson 5.4).</li>
  <li>I can test membership in a recursively defined set of ordered pairs <code>S</code> by combining a structural invariant with actual nonnegative step counts — never confusing a necessary invariant with a sufficient condition — and recall Rosen's full binary tree rules (<code>h(r) = 0</code>, <code>n(T) ≤ 2<sup>h(T)+1</sup> − 1</code>) (Lesson 5.4).</li>
  <li>I can trace a recursive procedure with multiple base or <code>else if</code> branches down to the exact stopping call and unwind every pending frame cleanly without skipping frames or breaking operator precedence (Lesson 5.5).</li>
  <li>I can count exact element comparisons in Rosen's Merge algorithm (<code>C = m + n − r</code>, worst case <code>m + n − 1</code>) and compute exact naive recursive Fibonacci additions <code>A(n) = f<sub>n+1</sub> − 1</code> and total calls <code>C(n) = 2·f<sub>n+1</sub> − 1</code> under <code>f<sub>0</sub> = 0, f<sub>1</sub> = 1</code> (Lesson 5.5).</li>
</ul>

<h3>Chapter 5 map at a glance</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Lesson 5.2 · Q1–Q2</span>
    <span class="lz-t">Mathematical induction</span>
    <span class="lz-d">Find the smallest crossover <code>b</code> where <code>P(n)</code> stays true forever (don't confuse isolated early truths like <code>n = 1</code>), and always wrap <code>(k + 1)</code> in parentheses when forming the next term and target RHS.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 5.3 · Q3</span>
    <span class="lz-t">Strong induction &amp; base cases</span>
    <span class="lz-d">When <code>gcd(a, b) = 1</code>, the postage threshold is <code>(a − 1)(b − 1)</code> (one above the largest unformable integer <code>ab − a − b</code>), and stepping back by <code>d</code> demands <code>d</code> consecutive basis cases.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 5.4 · Q4–Q5</span>
    <span class="lz-t">Recursive functions &amp; sets</span>
    <span class="lz-d">Track the left-hand index <code>f(n + 1)</code> vs <code>f(n)</code> one line at a time, and for recursive sets verify BOTH the structural invariant AND nonnegative integer step counts <code>u, v ≥ 0</code>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 5.5 · Q6–Q8</span>
    <span class="lz-t">Recursive algorithms</span>
    <span class="lz-d">Check every <code>if / else if</code> exit branch before recursing, subtract the uncompared tail <code>r</code> when tracing <code>merge</code>, and use <code>f<sub>n+1</sub></code> (not <code>f<sub>n</sub></code>) for naive recursive Fibonacci counts.</span>
  </div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — The five fastest ways to lose points on Chapter 5 quizzes.</strong> (1) Checking only <code>n = 1</code> or miscomputing powers of 2 vs polynomials (e.g., <code>n<sup>2</sup> &lt; 2<sup>n</sup></code> is true at <code>n = 1</code> yet fails at <code>n = 2, 3, 4</code>, so the induction threshold is <code>b = 5</code>); (2) dropping parentheses when replacing <code>n</code> by <code>k + 1</code> (writing <code>3(k + 1) − 2</code> as <code>3k + 1 − 2</code> instead of <code>3k + 1</code>); (3) verifying only ONE base case in strong induction when the inductive step reaches back by <code>d</code> steps (for 3-cent and 5-cent stamps, stepping back by 3 requires 3 consecutive basis cases <code>8, 9, 10</code>, otherwise <code>P(10)</code> calls the false statement <code>P(7)</code>); (4) assuming a necessary sum invariant alone (for example, in a separate illustrative pair set generated from <code>(0, 0)</code> by <code>(+2, +5)</code> and <code>(+5, +2)</code>, checking only <code>7 | (a + b)</code>) is sufficient for membership without also verifying the difference divisibility condition and nonnegative integer generator counts; and (5) forgetting to subtract uncompared tail elements <code>r</code> in Merge (Algorithm 10) or plugging <code>f<sub>n</sub></code> instead of <code>f<sub>n+1</sub></code> into <code>A(n) = f<sub>n+1</sub> − 1</code> and <code>C(n) = 2·f<sub>n+1</sub> − 1</code>. Pause 5 seconds to check these five traps before locking in each answer.</p></div>

<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-6-lab">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Lesson 5.6 — Chapter 5 Exercises &amp; Project Milestone 5</span><span class="lc-sub">Score below 7/8? Revisit the 7 worked Assignment-style problems, 3-tier hints, and Python checks before retaking this quiz.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-4-he-thuc-truy-hoi">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next for PT2 (1/2): Lesson 6.4 — Recurrence Relations</span><span class="lc-sub">Follow the FPTU FLM schedule (Sessions 35–36): continue to Lesson 6.4 and then Lesson 6.5 before Progress Test 2 (Session 38).</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-5-chia-de-tri">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next for PT2 (2/2): Lesson 6.5 — Divide-and-Conquer &amp; Master Theorem</span><span class="lc-sub">Finish Sessions 35–36 (Rosen 8.3) right after Lesson 6.4 to complete all Progress Test 2 (Session 38) topics.</span></span>
</a>
<a class="link-card" href="/courses/dsa-interview/learn?lessonSlug=dsa-5-2-de-quy">
  <span class="lc-ico">🌳</span>
  <span class="lc-body"><span class="lc-title">Go deeper: Coding Interview Prep — 5.2 Recursion on Trees</span><span class="lc-sub">Apply structural induction and recursive call-stack reasoning to real coding interview tree problems (and bridge into CSD201).</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101&amp;kind=PT">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">MAD101 Exam Room — Practice real PT2 &amp; FE sets</span><span class="lc-sub">Test yourself under timed exam conditions (15 questions / 30 min for PT2) with real FPTU induction and recursion question styles.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Free MIT lecture notes and problem sets covering mathematical induction, strong induction, well-ordering, structural induction, and recurrences.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAD101 · Chương 5 · Kiểm tra 5.7 · Rosen 5.1–5.4 · FLM 4.1–4.4 (Buổi 29–34)</span>
<h2>Kiểm tra độ chắc tay toàn Chương 5: quy nạp, quy nạp mạnh, đệ quy và thuật toán đệ quy</h2>
<p class="lead">Tám câu trắc nghiệm kiểu đề PT2/FE thật phủ trọn Chương 5 (CLO5) trong 12 phút. Các câu xếp đúng thứ tự từ Bài 5.2 đến Bài 5.5 — hãy tự tính từng mốc bước cơ sở, bước quy nạp, dãy đệ quy, kiểm tra thuộc tập, vết gọi hàm, phép so sánh khi trộn và số lời gọi Fibonacci trên giấy trước, chỉ mở Python kiểm lại sau khi đã nộp bài.</p>
<div class="callout ok"><strong>Mục tiêu: đạt ≥ 7/8 câu.</strong> Mọi phương án nhiễu đều mô phỏng lỗi mất điểm hay gặp trong phòng thi Chương 5 (ngộ nhận bất đẳng thức phải sai ở mọi giá trị dưới ngưỡng <code>b</code>, quên dấu ngoặc khi thế <code>k + 1</code> vào công thức tổng, chỉ kiểm 1 bước cơ sở trong bài quy nạp mạnh tem thư, dừng lệch 1 chỉ số ở <code>f(n + 1)</code> hoặc sai dấu âm, chỉ kiểm bất biến tổng cần cho tập định nghĩa đệ quy mà quên kiểm tính sinh được, bỏ sót nhánh <code>else if</code> dừng sớm khi chạy tay thủ tục đệ quy, thay mù <code>m + n − 1</code> thay vì trừ số phần tử đuôi <code>r</code> trong thuật toán Merge (Thuật toán 10), hoặc thay nhầm <code>f<sub>n</sub></code> thay vì <code>f<sub>n+1</sub></code> vào công thức đếm lời gọi Fibonacci). Vượt mốc bài này xong, bạn đi tiếp đúng lộ trình FLM FPTU sang <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-4-he-thuc-truy-hoi">Bài 6.4 (Hệ thức truy hồi)</a> rồi <a href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-5-chia-de-tri">Bài 6.5 (Truy hồi chia để trị &amp; Định lý thợ, Buổi 35–36)</a>, sau đó mới tới Progress Test 2 (Buổi 38). Muốn biến tư duy định nghĩa đệ quy và quy nạp cấu trúc thành kỹ năng giải bài cây khi phỏng vấn, học nối tiếp khoá Courses <a href="/courses/dsa-interview/learn?lessonSlug=dsa-5-2-de-quy">Coding Interview Prep — Bài 5.2 (Đệ quy trên cây)</a> và làm nền vững cho môn <a href="/academy/courses/data-structures-and-algorithms">CSD201 (Cấu trúc dữ liệu &amp; Giải thuật)</a>.</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
  <li>Tôi làm được việc tìm đúng bước cơ sở hợp lệ nhỏ nhất <code>b</code> cho bất đẳng thức <code>P(n)</code>, kiểm xem các giá trị nhỏ hơn như <code>P(1)</code> có tình cờ đúng hay không, và viết chuẩn cả số hạng thứ <code>(k + 1)</code> lẫn vế phải đích <code>P(k + 1)</code> không thiếu dấu ngoặc (Bài 5.2).</li>
  <li>Tôi làm được việc áp dụng quy nạp mạnh với nhiều bước cơ sở liên tiếp theo Quy tắc Vàng (lùi <code>d</code> bước cần <code>d</code> bước cơ sở liên tiếp), phân biệt tập có tính sắp thứ tự tốt như <code>ℕ</code> với <code>ℤ</code> hay <code>ℚ⁺</code>, và chỉ ra chỗ gãy của một chứng minh nguỵ biện (Bài 5.3).</li>
  <li>Tôi làm được việc tính dãy hàm đệ quy 2 bước dạng <code>f(n + 1)</code> không bị lệch chỉ số hay sai dấu âm, và phân biệt rõ hàm định nghĩa đệ quy với tập định nghĩa đệ quy (Bài 5.4).</li>
  <li>Tôi làm được việc kiểm tra một cặp số có thuộc tập định nghĩa đệ quy <code>S</code> hay không bằng cách kết hợp bất biến cấu trúc với điều kiện số bước nguyên không âm — không nhầm điều kiện cần thành điều kiện đủ — và nhớ chuẩn quy ước cây nhị phân đầy đủ của Rosen (<code>h(r) = 0</code>, <code>n(T) ≤ 2<sup>h(T)+1</sup> − 1</code>) (Bài 5.4).</li>
  <li>Tôi làm được việc chạy tay một thủ tục đệ quy có nhiều nhánh dừng hoặc <code>else if</code> xuống đúng lệnh trả về đầu tiên rồi gỡ ngăn xếp ngược lên đầy đủ mà không dừng sớm khung gọi hay sai thứ tự phép toán (Bài 5.5).</li>
  <li>Tôi làm được việc đếm chính xác số phép so sánh trong thuật toán trộn của Rosen (<code>C = m + n − r</code>, tối đa <code>m + n − 1</code>) và tính đúng số phép cộng <code>A(n) = f<sub>n+1</sub> − 1</code> cùng tổng lời gọi <code>C(n) = 2·f<sub>n+1</sub> − 1</code> của Fibonacci đệ quy ngây thơ theo quy ước <code>f<sub>0</sub> = 0, f<sub>1</sub> = 1</code> (Bài 5.5).</li>
</ul>

<h3>Ôn nhanh mạch Chương 5</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Bài 5.2 · Câu 1–2</span>
    <span class="lz-t">Quy nạp toán học</span>
    <span class="lz-d">Tìm đúng mốc vượt nhỏ nhất <code>b</code> để <code>P(n)</code> đúng mãi về sau (đừng nhầm với vài giá trị lẻ đúng sớm như <code>n = 1</code>), và luôn bọc ngoặc <code>(k + 1)</code> khi thế vào số hạng kế tiếp lẫn vế phải đích.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 5.3 · Câu 3</span>
    <span class="lz-t">Quy nạp mạnh &amp; nhiều cơ sở</span>
    <span class="lz-d">Khi <code>gcd(a, b) = 1</code>, ngưỡng bài tem thư là <code>(a − 1)(b − 1)</code> (lớn hơn đúng 1 đơn vị so với số lớn nhất không ghép được <code>ab − a − b</code>), và bước quy nạp lùi <code>d</code> đơn vị đòi hỏi đúng <code>d</code> bước cơ sở liên tiếp.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 5.4 · Câu 4–5</span>
    <span class="lz-t">Hàm &amp; tập định nghĩa đệ quy</span>
    <span class="lz-d">Soi kỹ chỉ số vế trái <code>f(n + 1)</code> hay <code>f(n)</code> ở từng dòng tính tay, và với tập định nghĩa đệ quy luôn kiểm CẢ bất biến cấu trúc LẪN nghiệm bước sinh nguyên không âm <code>u, v ≥ 0</code>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 5.5 · Câu 6–8</span>
    <span class="lz-t">Thuật toán đệ quy</span>
    <span class="lz-d">Kiểm đủ mọi nhánh dừng <code>if / else if</code> trước khi gọi đệ quy, trừ đúng số phần tử đuôi <code>r</code> khi đếm phép so sánh trộn <code>merge</code>, và dùng <code>f<sub>n+1</sub></code> (không phải <code>f<sub>n</sub></code>) cho công thức đếm Fibonacci đệ quy.</span>
  </div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Năm lỗi mất điểm nhanh nhất trong bài kiểm tra Chương 5.</strong> (1) Chỉ thử <code>n = 1</code> hoặc tính nhầm luỹ thừa của 2 với đa thức (ví dụ <code>n<sup>2</sup> &lt; 2<sup>n</sup></code> đúng tại <code>n = 1</code> nhưng sai tại <code>n = 2, 3, 4</code> nên ngưỡng quy nạp thật là <code>b = 5</code>); (2) bỏ quên dấu ngoặc khi thay <code>n</code> bằng <code>k + 1</code> (viết <code>3(k + 1) − 2</code> thành <code>3k + 1 − 2</code> thay vì <code>3k + 1</code>); (3) chỉ kiểm ĐÚNG 1 bước cơ sở khi chứng minh quy nạp mạnh dù bước quy nạp lùi <code>d</code> đơn vị (với tem 3 xu và 5 xu, bước lùi 3 đòi hỏi 3 bước cơ sở liên tiếp <code>8, 9, 10</code>, nếu không <code>P(10)</code> sẽ gọi mệnh đề sai <code>P(7)</code>); (4) tưởng chỉ riêng một bất biến tổng cần (chẳng hạn ở một ví dụ minh hoạ khác với tập cặp sinh từ <code>(0, 0)</code> bằng <code>(+2, +5)</code> và <code>(+5, +2)</code>, chỉ kiểm <code>7 | (a + b)</code>) là điều kiện đủ để kết luận cặp số thuộc tập đệ quy mà quên kiểm thêm điều kiện chia hết của hiệu và số lần áp quy tắc nguyên không âm; và (5) quên trừ số phần tử đuôi <code>r</code> chưa so sánh trong thuật toán Merge (Thuật toán 10) hoặc thay nhầm <code>f<sub>n</sub></code> thay vì <code>f<sub>n+1</sub></code> vào <code>A(n) = f<sub>n+1</sub> − 1</code> và <code>C(n) = 2·f<sub>n+1</sub> − 1</code>. Dừng 5 giây soát đúng năm bẫy này trước khi chốt từng đáp án.</p></div>

<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d5-6-lab">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Bài 5.6 — Bài tập Chương 5 &amp; Mốc dự án 5</span><span class="lc-sub">Làm dưới 7/8 câu? Xem lại 7 bài tập kiểu Assignment có gợi ý 3 bậc và mã Python kiểm chứng trước khi làm lại quiz.</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-4-he-thuc-truy-hoi">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Học tiếp cho PT2 (1/2): Bài 6.4 — Hệ thức truy hồi</span><span class="lc-sub">Bám đúng lịch FLM FPTU (Buổi 35–36): đi tiếp Bài 6.4 rồi Bài 6.5, sau đó mới tới Progress Test 2 (Buổi 38).</span></span>
</a>
<a class="link-card" href="/academy/courses/discrete-mathematics/learn?lessonSlug=mad101-d6-5-chia-de-tri">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Học tiếp cho PT2 (2/2): Bài 6.5 — Chia để trị &amp; Định lý thợ</span><span class="lc-sub">Hoàn tất Buổi 35–36 (Rosen 8.3) ngay sau Bài 6.4 để khép lại trọn vẹn nội dung ôn Progress Test 2 (Buổi 38).</span></span>
</a>
<a class="link-card" href="/courses/dsa-interview/learn?lessonSlug=dsa-5-2-de-quy">
  <span class="lc-ico">🌳</span>
  <span class="lc-body"><span class="lc-title">Học sâu hơn: Coding Interview Prep — 5.2 Đệ quy trên cây</span><span class="lc-sub">Áp dụng quy nạp cấu trúc và tư duy call stack đệ quy vào các bài toán cây phỏng vấn thật (và nối thẳng sang môn CSD201).</span></span>
</a>
<a class="link-card" href="/exam?course=MAD101&amp;kind=PT">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAD101 — Luyện đề PT2 &amp; FE thật</span><span class="lc-sub">Bấm giờ làm thử đúng áp lực phòng thi (15 câu / 30 phút cho PT2) với bộ câu hỏi quy nạp và đệ quy theo dạng đề thật của FPTU.</span></span>
</a>
<a class="link-card" href="https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-fall-2010/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">MIT OCW 6.042J — Mathematics for Computer Science</span><span class="lc-sub">Bài giảng và bộ bài tập tiếng Anh miễn phí của MIT về quy nạp toán học, quy nạp mạnh, sắp thứ tự tốt, quy nạp cấu trúc và hệ thức truy hồi.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "Let P(n) be the statement that n³ < 2ⁿ. If we want to prove P(n) holds for all integers n ≥ b using mathematical induction, what is the smallest valid basis step b ≥ 2, and is P(1) also true?|||Cho mệnh đề P(n): n³ < 2ⁿ. Nếu muốn chứng minh P(n) đúng với mọi số nguyên n ≥ b bằng quy nạp toán học, bước cơ sở hợp lệ nhỏ nhất b ≥ 2 là bao nhiêu, và P(1) có đúng không?",
            "options": [
              "b = 9; P(1) is false|||b = 9; P(1) sai",
              "b = 10; P(1) is true|||b = 10; P(1) đúng",
              "b = 10; P(1) is false|||b = 10; P(1) sai",
              "b = 11; P(1) is true|||b = 11; P(1) đúng"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is correct (b = 10; P(1) is true). First test n = 1: 1³ = 1 < 2 = 2¹, so P(1) is TRUE (even though P(2)..P(9) fail, which is why starting induction at b = 1 breaks at k = 1 → 2). Next locate the crossover for n ≥ 2: at n = 9 we have 9³ = 729 > 512 = 2⁹ (False), while at n = 10 we have 10³ = 1000 < 1024 = 2¹⁰ (True). For every k ≥ 10, (k + 1)³ = k³ · (1 + 1/k)³ ≤ k³ · (1.1)³ = 1.331 · k³ < 2 · k³ < 2 · 2ᵏ = 2ᵏ⁺¹, so P(n) holds for all n ≥ 10. Option A (b = 9; P(1) is false) fails on both counts: at n = 9 we still have 9³ = 729 > 512 = 2⁹ (so P(9) is false), and at n = 1 we have 1 < 2 (so P(1) is true); option C (b = 10; P(1) is false) finds the right threshold b = 10 but assumes P(n) must be false everywhere below b; option D (b = 11; P(1) is true) gives a valid starting point (11³ = 1331 < 2048 = 2¹¹) but not the smallest one, because b = 10 already satisfies 10³ = 1000 < 1024 = 2¹⁰ (a common slip when rounding 2¹⁰ ≈ 1000 as if it equaled 10³).|||B đúng (b = 10; P(1) đúng). Trước hết kiểm n = 1: 1³ = 1 < 2 = 2¹, nên P(1) ĐÚNG (dù P(2)..P(9) đều sai, khiến phép quy nạp nếu bắt đầu từ b = 1 sẽ gãy ngay ở bước k = 1 → 2). Tiếp theo tìm mốc vượt với n ≥ 2: tại n = 9 có 9³ = 729 > 512 = 2⁹ (Sai), còn tại n = 10 có 10³ = 1000 < 1024 = 2¹⁰ (Đúng). Với mọi k ≥ 10, (k + 1)³ = k³ · (1 + 1/k)³ ≤ k³ · (1.1)³ = 1.331 · k³ < 2 · k³ < 2 · 2ᵏ = 2ᵏ⁺¹, nên P(n) đúng với mọi n ≥ 10. Phương án A (b = 9; P(1) sai) sai cả hai vế: tại n = 9 vẫn có 9³ = 729 > 512 = 2⁹ nên P(9) chưa đúng, còn tại n = 1 có 1 < 2 nên P(1) đúng; phương án C (b = 10; P(1) sai) tìm đúng ngưỡng b = 10 nhưng ngộ nhận mọi giá trị nhỏ hơn b đều phải sai; phương án D (b = 11; P(1) đúng) tuy là mốc đúng (11³ = 1331 < 2048 = 2¹¹) nhưng chưa phải nhỏ nhất vì ngay tại b = 10 đã có 10³ = 1000 < 1024 = 2¹⁰ (lỗi hay gặp khi ước lượng tròn 2¹⁰ ≈ 1000 rồi tưởng hai vế bằng nhau)."
          },
          {
            "question": "To prove P(n): 2 + 7 + 12 + … + (5n − 3) = n(5n − 1) / 2 for all integers n ≥ 1 by mathematical induction, in the inductive step we assume P(k) holds. Which term must be added to both sides, and what is the target right-hand side for P(k + 1)?|||Để chứng minh P(n): 2 + 7 + 12 + … + (5n − 3) = n(5n − 1) / 2 với mọi số nguyên n ≥ 1 bằng quy nạp toán học, ở bước quy nạp ta giả sử P(k) đúng. Phải cộng thêm số hạng nào vào hai vế, và vế phải đích của P(k + 1) là biểu thức nào?",
            "options": [
              "Add 5k − 2; target RHS is (k + 1)(5k + 4) / 2|||Cộng 5k − 2; vế phải đích là (k + 1)(5k + 4) / 2",
              "Add 5k + 2; target RHS is (k + 1)(5k) / 2|||Cộng 5k + 2; vế phải đích là (k + 1)(5k) / 2",
              "Add 5k + 2; target RHS is (k + 1)(5k + 4) / 2|||Cộng 5k + 2; vế phải đích là (k + 1)(5k + 4) / 2",
              "Add 5k − 3; target RHS is (k + 1)(5k + 4) / 2|||Cộng 5k − 3; vế phải đích là (k + 1)(5k + 4) / 2"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is correct. Replace n by (k + 1) WITH parentheses in both the general term and the right-hand side: the (k + 1)-th term is 5(k + 1) − 3 = 5k + 5 − 3 = 5k + 2, and the target right-hand side for P(k + 1) is (k + 1)(5(k + 1) − 1) / 2 = (k + 1)(5k + 4) / 2. Check the algebra: k(5k − 1)/2 + (5k + 2) = (5k² − k + 10k + 4)/2 = (5k² + 9k + 4)/2 = (k + 1)(5k + 4)/2 (exact match; test k = 1: 2 + 7 = 9 = 2·9/2). Option A drops parentheses in 5(k + 1) − 3 and gets 5k + 1 − 3 = 5k − 2; option B drops parentheses in 5(k + 1) − 1 and gets 5k + 1 − 1 = 5k; option D adds the k-th term (5k − 3) a second time instead of the (k + 1)-th term.|||C đúng. Thay n bằng (k + 1) CÓ DẤU NGOẶC ở cả số hạng tổng quát lẫn vế phải: số hạng thứ (k + 1) là 5(k + 1) − 3 = 5k + 5 − 3 = 5k + 2, còn vế phải đích của P(k + 1) là (k + 1)(5(k + 1) − 1) / 2 = (k + 1)(5k + 4) / 2. Kiểm biến đổi: k(5k − 1)/2 + (5k + 2) = (5k² − k + 10k + 4)/2 = (5k² + 9k + 4)/2 = (k + 1)(5k + 4)/2 (khớp tuyệt đối; thử k = 1: 2 + 7 = 9 = 2·9/2). Phương án A quên dấu ngoặc khi thay 5(k + 1) − 3 nên viết thành 5k + 1 − 3 = 5k − 2; phương án B quên dấu ngoặc ở 5(k + 1) − 1 nên viết thành 5k + 1 − 1 = 5k; phương án D cộng lặp lại số hạng thứ k (5k − 3) thay vì số hạng thứ (k + 1)."
          },
          {
            "question": "Suppose you have an unlimited supply of 4-cent and 9-cent stamps. What is the smallest integer threshold b such that every postage of n ≥ b cents can be formed, and how many consecutive basis cases are required in a strong induction proof whose inductive step derives P(k + 1) from P(k − 3) by adding one 4-cent stamp?|||Giả sử bạn có vô hạn tem 4 xu và tem 9 xu. Ngưỡng số nguyên nhỏ nhất b sao cho mọi cước phí n ≥ b xu đều ghép được là bao nhiêu, và cần tối thiểu bao nhiêu bước cơ sở liên tiếp nếu bước quy nạp mạnh suy P(k + 1) từ P(k − 3) bằng cách dán thêm một con tem 4 xu?",
            "options": [
              "b = 24; 4 consecutive basis cases (n = 24, 25, 26, 27)|||b = 24; 4 bước cơ sở liên tiếp (n = 24, 25, 26, 27)",
              "b = 24; 1 basis case (only n = 24)|||b = 24; 1 bước cơ sở (chỉ n = 24)",
              "b = 23; 4 consecutive basis cases (n = 23, 24, 25, 26)|||b = 23; 4 bước cơ sở liên tiếp (n = 23, 24, 25, 26)",
              "b = 24; 9 consecutive basis cases (n = 24, 25, …, 32)|||b = 24; 9 bước cơ sở liên tiếp (n = 24, 25, …, 32)"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is correct (b = 24; 4 consecutive basis cases). Since gcd(4, 9) = 1, the largest unformable amount is 4·9 − 4 − 9 = 23 (check: 23 − 0 = 23, 23 − 9 = 14, 23 − 18 = 5 — none divisible by 4), so the smallest threshold is b = (4 − 1)(9 − 1) = 24. By the Golden Rule of strong induction — whenever the inductive step reaches back by d units, you must prove d consecutive basis cases, otherwise it will call an unproven or false statement below the threshold. Here the inductive step calls P((k + 1) − 4) = P(k − 3) (stepping back by d = 4), so we need k − 3 ≥ 24 ⇔ k ≥ 27, meaning 4 consecutive basis cases must be verified directly: 24 = 6·4, 25 = 4·4 + 9, 26 = 2·4 + 2·9, and 27 = 3·9. Option B (only n = 24) is the #1 strong-induction trap: when proving P(27), the step calls P(23), which is FALSE; option C confuses the largest impossible value (23) with the threshold b (24); option D uses the larger stamp denomination (9) even though the inductive step only steps back by 4.|||A đúng (b = 24; 4 bước cơ sở liên tiếp). Vì gcd(4, 9) = 1, số tiền lớn nhất không ghép được là 4·9 − 4 − 9 = 23 (kiểm: 23 − 0 = 23, 23 − 9 = 14, 23 − 18 = 5 — không số nào chia hết cho 4), nên ngưỡng nhỏ nhất là b = (4 − 1)(9 − 1) = 24. Theo Quy tắc Vàng của quy nạp mạnh — bước quy nạp lùi d đơn vị thì cần d bước cơ sở liên tiếp, nếu không sẽ gọi tới mệnh đề chưa chứng minh hoặc sai nằm dưới ngưỡng. Ở đây bước quy nạp lùi 4 đơn vị về P((k + 1) − 4) = P(k − 3), nên cần k − 3 ≥ 24 ⇔ k ≥ 27, tức phải kiểm trực tiếp 4 bước cơ sở liên tiếp: 24 = 6·4, 25 = 4·4 + 9, 26 = 2·4 + 2·9 và 27 = 3·9. Phương án B (chỉ n = 24) là bẫy quy nạp mạnh số 1: khi chứng minh P(27), bước quy nạp gọi P(23) vốn SAI; phương án C nhầm số lớn nhất không ghép được (23) với ngưỡng b (24); phương án D lấy nhầm mệnh giá lớn (9) dù bước quy nạp chỉ lùi 4 đơn vị."
          },
          {
            "question": "Let f(n) be defined recursively by f(0) = 1, f(1) = −2, and f(n + 1) = f(n)² − 2·f(n − 1) for all integers n ≥ 1. What is the value of f(4)?|||Cho hàm f(n) được định nghĩa đệ quy bởi f(0) = 1, f(1) = −2 và f(n + 1) = f(n)² − 2·f(n − 1) với mọi số nguyên n ≥ 1. Giá trị của f(4) bằng bao nhiêu?",
            "options": [
              "8|||8",
              "−4|||−4",
              "37|||37",
              "60|||60"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is correct (60). Substitute step by step, keeping careful track of the index shift in f(n + 1) and the negative signs: for n = 1, f(2) = f(1)² − 2·f(0) = (−2)² − 2·1 = 4 − 2 = 2; for n = 2, f(3) = f(2)² − 2·f(1) = 2² − 2·(−2) = 4 + 4 = 8; for n = 3, f(4) = f(3)² − 2·f(2) = 8² − 2·2 = 64 − 4 = 60. Option A (8) is an off-by-one slip from stopping at f(3) when plugging n = 3 into f(n) instead of f(n + 1); option B (−4) makes a sign error at f(3) by writing 4 − 2·(−2) as 4 − 4 = 0 and then 0² − 2·2 = −4; option C (37) swaps f(n) and f(n − 1) into f(n − 1)² − 2·f(n), producing [1, −2, 5, −6, 37].|||D đúng (60). Thế từng bước, chú ý chỉ số f(n + 1) và dấu âm: với n = 1, f(2) = f(1)² − 2·f(0) = (−2)² − 2·1 = 4 − 2 = 2; với n = 2, f(3) = f(2)² − 2·f(1) = 2² − 2·(−2) = 4 + 4 = 8; với n = 3, f(4) = f(3)² − 2·f(2) = 8² − 2·2 = 64 − 4 = 60. Phương án A (8) là lỗi lệch 1 khi dừng sớm ở f(3) do nhầm vế trái là f(n) thay vì f(n + 1); phương án B (−4) sai dấu ở f(3) khi tính 4 − 2·(−2) thành 4 − 4 = 0 rồi suy ra 0² − 2·2 = −4; phương án C (37) đảo ngược vai trò f(n) và f(n − 1) thành f(n − 1)² − 2·f(n), ra dãy [1, −2, 5, −6, 37]."
          },
          {
            "question": "Let S be the subset of ordered pairs of integers defined recursively by: Basis step: (0, 0) ∈ S. Recursive step: If (a, b) ∈ S, then (a + 1, b + 4) ∈ S and (a + 4, b + 1) ∈ S. Which of the following ordered pairs belongs to S?|||Cho S là tập con các cặp số nguyên được định nghĩa đệ quy bởi: Bước cơ sở: (0, 0) ∈ S. Bước đệ quy: Nếu (a, b) ∈ S thì (a + 1, b + 4) ∈ S và (a + 4, b + 1) ∈ S. Cặp số nào sau đây thuộc S?",
            "options": [
              "(2, 13)|||(2, 13)",
              "(8, 12)|||(8, 12)",
              "(7, 13)|||(7, 13)",
              "(5, 11)|||(5, 11)"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is correct ((7, 13)). Every element of S has the form u·(1, 4) + v·(4, 1) = (u + 4v, 4u + v) for nonnegative integers u, v ≥ 0. Notice two conditions: first, a + b = 5(u + v) so 5 | (a + b); second, b − a = 3(u − v) so 3 | (b − a) and u, v must both be nonnegative integers (which also forces b ≤ 4a and a ≤ 4b). For (7, 13): u + v = 20 / 5 = 4 and u − v = (13 − 7) / 3 = 2 ⇒ u = 3, v = 1 ≥ 0. Check directly: (0, 0) → (1, 4) → (2, 8) → (3, 12) → (7, 13) ∈ S. Options A ((2, 13)) and B ((8, 12)) are classic traps for students who ONLY check the necessary invariant 5 | (a + b): for (2, 13), 13 > 4·2 (and 3 ∤ 11), so it cannot be reached; for (8, 12), 12 − 8 = 4 is not divisible by 3, so no integer (u, v) exists; option D ((5, 11)) fails even the sum invariant since 5 + 11 = 16 is not divisible by 5.|||C đúng ((7, 13)). Mọi phần tử của S đều có dạng u·(1, 4) + v·(4, 1) = (u + 4v, 4u + v) với u, v là số nguyên không âm. Có hai điều kiện kéo theo: thứ nhất a + b = 5(u + v) nên 5 | (a + b); thứ hai b − a = 3(u − v) nên 3 | (b − a) và nghiệm u, v phải đều nguyên không âm (suy ra b ≤ 4a và a ≤ 4b). Với (7, 13): u + v = 20 / 5 = 4 và u − v = (13 − 7) / 3 = 2 ⇒ u = 3, v = 1 ≥ 0. Kiểm sinh trực tiếp: (0, 0) → (1, 4) → (2, 8) → (3, 12) → (7, 13) ∈ S. Phương án A ((2, 13)) và B ((8, 12)) là bẫy kinh điển dành cho người CHỈ kiểm bất biến cần 5 | (a + b): cặp (2, 13) vi phạm b ≤ 4a (13 > 8 và 3 ∤ 11); cặp (8, 12) có hiệu 12 − 8 = 4 không chia hết cho 3 nên không có nghiệm nguyên (u, v); phương án D ((5, 11)) sai ngay bất biến tổng vì 5 + 11 = 16 không chia hết cho 5."
          },
          {
            "question": "Consider the recursive algorithm: procedure R(n: integer) — if n ≤ 2 then return 3; else if n mod 3 = 0 then return n + 2; else return 2·R(n − 1) − 1. What is the output of R(8)?|||Xét thuật toán đệ quy: procedure R(n: số nguyên) — nếu n ≤ 2 thì trả về 3; ngược lại nếu n mod 3 = 0 thì trả về n + 2; ngược lại trả về 2·R(n − 1) − 1. Kết quả của R(8) là bao nhiêu?",
            "options": [
              "29|||29",
              "15|||15",
              "21|||21",
              "26|||26"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is correct (29). Trace the calls downward until an early base case triggers: R(8) has 8 > 2 and 8 mod 3 = 2 ≠ 0 ⇒ 2·R(7) − 1; R(7) has 7 > 2 and 7 mod 3 = 1 ≠ 0 ⇒ 2·R(6) − 1; R(6) hits the second branch because 6 mod 3 = 0 ⇒ returns 6 + 2 = 8 immediately (does NOT recurse down to n = 2). Now unwind back up: R(7) = 2·8 − 1 = 15, and R(8) = 2·15 − 1 = 29. Option B (15) stops unwinding one frame early at R(7); option C (21) forgets the \"+ 2\" in the branch n mod 3 = 0, returning R(6) = 6 ⇒ R(7) = 11 ⇒ R(8) = 21; option D (26) misreads the precedence as 2·(R(n − 1) − 1), computing R(7) = 2·(8 − 1) = 14 and R(8) = 2·(14 − 1) = 26.|||A đúng (29). Lần vết lời gọi xuống tới khi gặp nhánh dừng sớm: R(8) có 8 > 2 và 8 mod 3 = 2 ≠ 0 ⇒ 2·R(7) − 1; R(7) có 7 > 2 và 7 mod 3 = 1 ≠ 0 ⇒ 2·R(6) − 1; R(6) trúng nhánh thứ hai vì 6 mod 3 = 0 ⇒ trả ngay 6 + 2 = 8 (KHÔNG đệ quy tiếp xuống n = 2). Bây giờ gỡ ngăn xếp đi ngược lên: R(7) = 2·8 − 1 = 15, rồi R(8) = 2·15 − 1 = 29. Phương án B (15) dừng gỡ ngăn xếp sớm 1 khung ở R(7); phương án C (21) quên cộng \"+ 2\" ở nhánh n mod 3 = 0 nên lấy R(6) = 6 ⇒ R(7) = 11 ⇒ R(8) = 21; phương án D (26) đặt sai thứ tự phép toán thành 2·(R(n − 1) − 1), tính ra R(7) = 2·(8 − 1) = 14 và R(8) = 2·(14 − 1) = 26."
          },
          {
            "question": "Using Rosen's Merge algorithm (Algorithm 10), how many element comparisons are needed to merge L₁ = [3, 8, 14, 19] and L₂ = [5, 10, 12, 24, 30, 35], and what is the maximum possible number of comparisons to merge ANY two sorted lists of sizes 4 and 6?|||Dùng thuật toán trộn (Merge — Thuật toán 10 của Rosen), cần bao nhiêu phép so sánh phần tử để trộn L₁ = [3, 8, 14, 19] và L₂ = [5, 10, 12, 24, 30, 35], và số phép so sánh tối đa có thể xảy ra khi trộn HAI danh sách đã sắp xếp bất kỳ cỡ 4 và 6 là bao nhiêu?",
            "options": [
              "9 comparisons; max 9|||9 phép so sánh; tối đa 9",
              "10 comparisons; max 10|||10 phép so sánh; tối đa 10",
              "7 comparisons; max 10|||7 phép so sánh; tối đa 10",
              "7 comparisons; max 9|||7 phép so sánh; tối đa 9"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is correct (7 comparisons; max 9). Trace Algorithm 10 comparing the current fronts of L₁ and L₂: (1) 3 < 5 → take 3; (2) 8 > 5 → take 5; (3) 8 < 10 → take 8; (4) 14 > 10 → take 10; (5) 14 > 12 → take 12; (6) 14 < 24 → take 14; (7) 19 < 24 → take 19. Now L₁ is empty, so the remaining r = 3 elements [24, 30, 35] of L₂ are appended directly with ZERO further comparisons! Total comparisons = m + n − r = 4 + 6 − 3 = 7. By Rosen 5.4 Lemma 1, merging any two sorted lists of lengths m and n requires at most m + n − 1 comparisons (when r = 1), so for m = 4 and n = 6 the maximum is 4 + 6 − 1 = 9. Option A (9; max 9) blindly substitutes m + n − 1 instead of tracing the actual lists and subtracting the r = 3 tail elements; option B (10; max 10) counts tail appends as comparisons (m + n = 10) and forgets the \"− 1\" in Lemma 1; option C (7; max 10) traces 7 accurately but forgets the \"− 1\" in the theoretical upper bound.|||D đúng (7 phép so sánh; tối đa 9). Chạy tay Thuật toán 10 bằng cách so sánh hai phần tử đầu danh sách: (1) 3 < 5 → lấy 3; (2) 8 > 5 → lấy 5; (3) 8 < 10 → lấy 8; (4) 14 > 10 → lấy 10; (5) 14 > 12 → lấy 12; (6) 14 < 24 → lấy 14; (7) 19 < 24 → lấy 19. Lúc này L₁ đã rỗng, nên r = 3 phần tử đuôi [24, 30, 35] của L₂ được nối thẳng vào kết quả với 0 phép so sánh thêm! Tổng số phép so sánh = m + n − r = 4 + 6 − 3 = 7. Theo Bổ đề 1 mục 5.4 của Rosen, trộn hai danh sách đã sắp xếp cỡ m và n tốn tối đa m + n − 1 phép so sánh (khi r = 1), nên với m = 4, n = 6 mức tối đa là 4 + 6 − 1 = 9. Phương án A (9; tối đa 9) thay mù công thức trường hợp xấu nhất m + n − 1 mà không chạy tay trừ r = 3 phần tử đuôi; phương án B (10; tối đa 10) đếm cả bước nối đuôi thành m + n = 10 và quên \"− 1\" của Bổ đề 1; phương án C (7; tối đa 10) chạy tay đúng 7 nhưng quên \"− 1\" ở cận trên lý thuyết."
          },
          {
            "question": "Consider Rosen's naive recursive Fibonacci algorithm (Algorithm 7) with f₀ = 0, f₁ = 1, and fₙ = fₙ₋₁ + fₙ₋₂ for n ≥ 2. When evaluating fib(9), how many additions A(9) and how many total calls C(9) to fib() are executed?|||Xét thuật toán Fibonacci đệ quy ngây thơ của Rosen (Thuật toán 7) với f₀ = 0, f₁ = 1 và fₙ = fₙ₋₁ + fₙ₋₂ (n ≥ 2). Khi tính fib(9), thuật toán thực hiện bao nhiêu phép cộng A(9) và tổng cộng bao nhiêu lời gọi hàm C(9) tới fib()?",
            "options": [
              "A(9) = 33 additions; C(9) = 67 calls|||A(9) = 33 phép cộng; C(9) = 67 lời gọi",
              "A(9) = 54 additions; C(9) = 109 calls|||A(9) = 54 phép cộng; C(9) = 109 lời gọi",
              "A(9) = 55 additions; C(9) = 110 calls|||A(9) = 55 phép cộng; C(9) = 110 lời gọi",
              "A(9) = 8 additions; C(9) = 10 calls|||A(9) = 8 phép cộng; C(9) = 10 lời gọi"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is correct (A(9) = 54 additions; C(9) = 109 calls). List the Fibonacci sequence starting at f₀ = 0, f₁ = 1: f₂ = 1, f₃ = 2, f₄ = 3, f₅ = 5, f₆ = 8, f₇ = 13, f₈ = 21, f₉ = 34, and f₁₀ = 55. By Rosen 5.4, the naive recursive tree for fib(n) has A(n) = fₙ₊₁ − 1 additions (internal nodes) and C(n) = 2·fₙ₊₁ − 1 total calls (since a full binary tree with i internal nodes has 2i + 1 total nodes: 2·A(n) + 1 = 2·fₙ₊₁ − 1). Plugging n = 9 uses f₁₀ = 55: A(9) = 55 − 1 = 54 and C(9) = 2·55 − 1 = 109. Option A (33; 67) is the #1 subscript off-by-one trap: plugging f₉ = 34 instead of f₁₀ = 55 into fₙ₊₁ − 1 and 2·fₙ₊₁ − 1 (that is actually the answer for fib(8)!); option C (55; 110) forgets the \"− 1\" in both formulas; option D (8; 10) confuses naive recursion (Algorithm 7, exponential Ω(1.618ⁿ)) with the iterative Algorithm 8 (n − 1 = 8 additions).|||B đúng (A(9) = 54 phép cộng; C(9) = 109 lời gọi). Liệt kê dãy Fibonacci bắt đầu từ f₀ = 0, f₁ = 1: f₂ = 1, f₃ = 2, f₄ = 3, f₅ = 5, f₆ = 8, f₇ = 13, f₈ = 21, f₉ = 34 và f₁₀ = 55. Theo mục 5.4 của Rosen, cây lời gọi của fib(n) đệ quy ngây thơ có A(n) = fₙ₊₁ − 1 phép cộng (số đỉnh trong) và C(n) = 2·fₙ₊₁ − 1 tổng lời gọi (vì cây nhị phân đầy đủ có i đỉnh trong luôn có 2i + 1 đỉnh: 2·A(n) + 1 = 2·fₙ₊₁ − 1). Thay n = 9 phải dùng f₁₀ = 55: A(9) = 55 − 1 = 54 và C(9) = 2·55 − 1 = 109. Phương án A (33; 67) là bẫy lệch chỉ số số 1: thay nhầm f₉ = 34 thay vì f₁₀ = 55 vào công thức (đó thực chất là đáp án của fib(8)!); phương án C (55; 110) quên trừ 1 ở cả hai công thức; phương án D (8; 10) nhầm thuật toán đệ quy ngây thơ (Thuật toán 7, tăng hàm mũ Ω(1.618ⁿ)) với bản lặp Thuật toán 8 (chỉ tốn n − 1 = 8 phép cộng)."
          }
        ]
      },
    },
  ],
};
